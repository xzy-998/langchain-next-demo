import * as fs from "node:fs/promises";
import { existsSync } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { randomUUID } from "node:crypto";
import { createHarness, type HarnessContext } from "../harness/kernel";
import { backendProfile } from "../harness/profile";
import { createWorkspacePlugin } from "../harness/plugins/workspace";
import type { ToolRegistry } from "../harness/plugins/tools";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { CompactService } from "../harness/plugins/compact";
import type { LlmFactory } from "../harness/plugins/llm";
import type { SystemPrompt } from "../harness/plugins/system-prompt";
import type { HistoryMessage, LoopInput, StreamEvent, TokenUsage } from "../harness/types";
import { dispatchToolDefinition, readSubtaskToolDefinition, runDispatch, type DispatchEvent } from "../chat/dispatch-runner";
import { createDispatchPlanner } from "../chat/dispatch-planner";
import type { ChatRequestDto } from "../chat/dto/chat-request.dto";
import { TRAINING_TASKS, getTrainingTask, listTrainingTasksSummary, writeTrainingFixtures } from "./training-tasks";
import { decryptSecretTree } from "../secret-box";
import {
  accumulateSample,
  buildVariantStats,
  emptyTotals,
  evaluateTaskChecks,
  mergeTotals,
  objectiveOf,
  scoreNextStepQuality,
  summarizeTotals,
} from "./training-metrics";
import type {
  AggregateMetrics,
  AppliedStrategyProfile,
  CycleSummary,
  OptimizationEvent,
  TrainingCategory,
  TrainingCodeChange,
  TrainingFocus,
  TrainingReport,
  TrainingRunRecord,
  TrainingRunStatus,
  TrainingRuntimeCredentials,
  TrainingSample,
  TrainingSnapshot,
  TrainingStartInput,
  TrainingState,
  TrainingTask,
  TrainingVariant,
  VariantStats,
  VariantTotals,
} from "./training-types";

export const TRAINING_STATE_FILE = "training-state.json";
export const TRAINING_LOCK_FILE = "training.lock";
export const TRAINING_STOP_FILE = "stop.request";
export const TRAINING_REPORT_FILE = "optimization-report.md";
export const TRAINING_PROFILE_FILE = "best-profile.json";
export const TRAINING_CODE_CHANGES_FILE = "code-changes.json";
// 自动修正运行代码的最小评估样本数：避免用单个偶然结果改写应用策略。
const MIN_CODE_FIX_SAMPLES = 6;
export const STRATEGY_BACKEND_FILE = "src/harness/strategy-profile.generated.ts";
export const STRATEGY_FRONTEND_FILE = "apps/vue-frontend/src/lib/strategy-profile.generated.ts";
const DEFAULT_DURATION_HOURS = 12;
const DEFAULT_MAX_SAMPLES = 5000;
const MAX_VARIANTS = 4;
const SYSTEM_OVERHEAD_TOKENS = 4200;
const COMPACT_OVERHEAD_TOKENS = 2000;

export type TrainingEngineOptions = {
  directory: string;
  now?: () => number;
};

type LockInfo = { pid: number; runId: string; startedAt: number };

// 训练场默认变体：基线、全量记忆（验证记忆注入方式）、高效档（快速 + 较低压缩阈值 + 较小历史窗口）。
export function initialTrainingVariants(now = Date.now()): TrainingVariant[] {
  const variants: TrainingVariant[] = [
    {
      id: "v-baseline",
      name: "基线策略",
      memoryMode: "index",
      compactThreshold: 85,
      historyWindow: 12,
      plannerHint: "",
      answerGuidance: "none",
      fast: false,
    },
    {
      id: "v-memory-full",
      name: "全量记忆 + 清单回答",
      memoryMode: "full",
      compactThreshold: 85,
      historyWindow: 12,
      plannerHint: "",
      answerGuidance: "checklist",
      fast: false,
    },
    {
      id: "v-efficient",
      name: "高效档 + 紧凑历史",
      memoryMode: "index",
      compactThreshold: 75,
      historyWindow: 4,
      plannerHint: "",
      answerGuidance: "concise",
      fast: true,
    },
  ];
  return variants.map((variant) => ({ ...variant }));
}

// 估算文本 token：中日韩字符接近一字一 token，其余按约四字符一 token。
export function estimateTrainingTokens(text: string) {
  if (!text) return 0;
  const cjk = (text.match(/[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/g) || []).length;
  const rest = text.length - cjk;
  return Math.ceil(cjk * 1.1 + rest / 4);
}

function estimateHistoryTokens(history: HistoryMessage[]) {
  return history.reduce((sum, item) => sum + estimateTrainingTokens(item.content) + 6, 0);
}

// 估算当前请求上下文占用：固定系统/工具开销 + 历史 + 当前输入 + 已附加摘要及其固定开销。
export function estimateTrainingContextTokens(history: HistoryMessage[], prompt: string, compactedSummary = "") {
  return SYSTEM_OVERHEAD_TOKENS
    + estimateHistoryTokens(history)
    + estimateTrainingTokens(prompt)
    + (compactedSummary ? estimateTrainingTokens(compactedSummary) + COMPACT_OVERHEAD_TOKENS : 0);
}

function emptyUsage(): TokenUsage {
  return { input: 0, cached: 0, output: 0, reasoning: 0 };
}

function addUsage(target: TokenUsage, delta?: TokenUsage | null) {
  if (!delta) return;
  target.input += delta.input || 0;
  target.cached += delta.cached || 0;
  target.output += delta.output || 0;
  target.reasoning += delta.reasoning || 0;
}

function cloneTotals(totals: VariantTotals): VariantTotals {
  return { ...totals, durations: [...totals.durations] };
}

export function createIdleTrainingState(variants = initialTrainingVariants()): TrainingState {
  const now = Date.now();
  return {
    version: 1,
    status: "idle",
    runId: "",
    modelLabel: "",
    durationHours: DEFAULT_DURATION_HOURS,
    maxSamples: DEFAULT_MAX_SAMPLES,
    startedAt: 0,
    updatedAt: now,
    deadlineAt: 0,
    finishedAt: 0,
    cycle: 0,
    currentCycleStartedAt: 0,
    totals: emptyTotals(),
    baselineTotals: emptyTotals(),
    variantStats: variants.map((variant) => buildVariantStats(emptyTotals(), { ...variant }, now, now)),
    recentSamples: [],
    cycles: [],
    optimizationLog: [],
    testedSignatures: variants.map((variant) => variantSignature(variant)),
    autoFixCode: true,
    codeChanges: [],
    runHistory: [],
  };
}

// 教练引擎：任务在隔离工作区执行，状态逐样本原子落盘，支持独立进程长跑与页面实时读取。
export class TrainingEngine {
  private readonly now: () => number;
  private activeController?: AbortController;
  private activePromise?: Promise<void>;
  private activeRunId = "";

  constructor(private readonly options: TrainingEngineOptions) {
    this.now = options.now || Date.now;
  }

  get directory() {
    return this.options.directory;
  }

  private statePath() {
    return path.join(this.directory, TRAINING_STATE_FILE);
  }

  private lockPath() {
    return path.join(this.directory, TRAINING_LOCK_FILE);
  }

  private stopPath() {
    return path.join(this.directory, TRAINING_STOP_FILE);
  }

  async readState(): Promise<TrainingState | null> {
    let raw: string;
    try {
      raw = await fs.readFile(this.statePath(), "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
    const parsed = JSON.parse(raw) as TrainingState;
    if (!parsed || parsed.version !== 1 || typeof parsed.status !== "string" || !parsed.totals || !Array.isArray(parsed.variantStats)) {
      throw new Error("训练状态文件结构无效");
    }
    // 兼容旧版或局部损坏的状态文件：缺失的列表与累计字段补齐默认值，避免页面读取时崩溃。
    parsed.totals = { ...emptyTotals(), ...parsed.totals };
    parsed.baselineTotals = { ...emptyTotals(), ...(parsed.baselineTotals || {}) };
    parsed.recentSamples = (Array.isArray(parsed.recentSamples) ? parsed.recentSamples : []).map((sample) => ({
      ...sample,
      checks: Array.isArray(sample.checks) ? sample.checks : [],
      usage: {
        ...(sample.usage || {}),
        input: Number(sample.usage?.input) || 0,
        cached: Number(sample.usage?.cached) || 0,
        output: Number(sample.usage?.output) || 0,
        reasoning: Number(sample.usage?.reasoning) || 0,
      },
    }));
    parsed.cycles = Array.isArray(parsed.cycles) ? parsed.cycles : [];
    parsed.optimizationLog = Array.isArray(parsed.optimizationLog) ? parsed.optimizationLog : [];
    parsed.runHistory = Array.isArray(parsed.runHistory) ? parsed.runHistory : [];
    parsed.codeChanges = Array.isArray(parsed.codeChanges) ? parsed.codeChanges : [];
    return parsed;
  }

  private async writeState(state: TrainingState) {
    await fs.mkdir(this.directory, { recursive: true });
    const payload = JSON.stringify(state, null, 2);
    let lastError: unknown;
    // Windows 文件占用或杀毒扫描可能让 rename 瞬时失败；对可恢复错误做短暂重试，避免单次保存失败终止训练。
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const temporary = `${this.statePath()}.${process.pid}.${randomUUID()}.tmp`;
      try {
        await fs.writeFile(temporary, payload, "utf8");
        await fs.rename(temporary, this.statePath());
        return;
      } catch (error) {
        lastError = error;
        await fs.rm(temporary, { force: true }).catch(() => undefined);
        const code = (error as NodeJS.ErrnoException).code;
        if (!["EPERM", "EBUSY", "EACCES"].includes(code || "") || attempt === 3) throw error;
        await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
      }
    }
    throw lastError;
  }

  private isPidAlive(pid: number) {
    if (!Number.isInteger(pid) || pid <= 0) return false;
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === "EPERM";
    }
  }

  async readLockInfo(): Promise<LockInfo | null> {
    try {
      const raw = await fs.readFile(this.lockPath(), "utf8");
      const parsed = JSON.parse(raw) as LockInfo;
      if (!parsed || !Number.isInteger(parsed.pid) || typeof parsed.runId !== "string") return null;
      return parsed;
    } catch {
      return null;
    }
  }

  // 获取目录独占锁：优先原子独占创建；活跃进程占用时拒绝启动，已退出进程遗留锁确认后回收。
  private async acquireLock(runId: string) {
    await fs.mkdir(this.directory, { recursive: true });
    const payload = JSON.stringify({ pid: process.pid, runId, startedAt: this.now() });
    let invalidSeen = 0;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      try {
        await fs.writeFile(this.lockPath(), payload, { flag: "wx" });
        return;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        const existing = await this.readLockInfo();
        if (existing) {
          if (this.isPidAlive(existing.pid)) throw new Error("已有训练任务正在运行，请先停止或等待完成");
          await fs.rm(this.lockPath(), { force: true }).catch(() => undefined);
          continue;
        }
        // 锁文件可能正处于另一进程写入的半截状态：短暂等待；确认陈旧（超过 5 秒未完成）才清理。
        invalidSeen += 1;
        await new Promise((resolve) => setTimeout(resolve, 50));
        if (invalidSeen >= 3) {
          const stat = await fs.stat(this.lockPath()).catch(() => null);
          if (!stat || Date.now() - stat.mtimeMs > 5000) {
            await fs.rm(this.lockPath(), { force: true }).catch(() => undefined);
            invalidSeen = 0;
          }
        }
      }
    }
    throw new Error("训练目录锁无法获取，请检查数据目录");
  }

  private async releaseLock(runId: string) {
    const existing = await this.readLockInfo();
    if (existing && existing.runId === runId) await fs.rm(this.lockPath(), { force: true }).catch(() => undefined);
  }

  private async stopRequested() {
    try {
      await fs.access(this.stopPath());
      return true;
    } catch {
      return false;
    }
  }

  // 请求停止当前训练；后台引擎通过 AbortController 立即取消，独立 runner 由文件监听轮询停止标记。
  async requestStop() {
    await fs.mkdir(this.directory, { recursive: true }).catch(() => undefined);
    await fs.writeFile(this.stopPath(), JSON.stringify({ requestedAt: this.now(), pid: process.pid }), "utf8").catch(() => undefined);
    this.activeController?.abort();
  }

  // 仅中止当前服务进程内启动的训练任务，不写停止文件，避免影响独立长跑进程。
  abortOwn() {
    this.activeController?.abort();
  }

  // 读取已生成的报告与最优参数文件，供页面下载或排查；文件不存在时返回空值。
  async readReportFiles() {
    const read = async (name: string) => fs.readFile(path.join(this.directory, name), "utf8").catch(() => "");
    return { markdown: await read(TRAINING_REPORT_FILE), profile: await read(TRAINING_PROFILE_FILE) };
  }

  // 构造页面快照：只包含脱敏后的模型名称、指标与样本摘要，不读取或输出任何密钥。
  async snapshot(): Promise<TrainingSnapshot> {
    const lock = await this.readLockInfo();
    const state = (await this.readState()) || createIdleTrainingState();
    return buildTrainingSnapshot(state, this.directory, lock, this.now());
  }

  // 校验前端提交的训练参数，避免超长时长与异常样本数破坏后台执行。
  private normalizeStartInput(input: TrainingStartInput) {
    if (!input || typeof input !== "object") throw new Error("训练配置无效");
    const rawApiKey = typeof input.apiKey === "string" ? input.apiKey.trim() : "";
    const baseUrl = typeof input.baseUrl === "string" ? input.baseUrl.trim() : "";
    const model = typeof input.model === "string" ? input.model.trim() : "";
    if (!rawApiKey || rawApiKey.length > 16_384) throw new Error("请提供有效的模型 API Key");
    // 开发环境模型配置可能把敏感字段保存为 secret-box 密文；在内存中逐层解密后再请求模型，不落盘。
    const apiKey = decryptTrainingSecret(rawApiKey);
    if (!model || model.length > 200) throw new Error("请选择要训练的模型");
    let parsed: URL;
    try { parsed = new URL(baseUrl); } catch { throw new Error("模型 Base URL 格式无效"); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("模型 Base URL 必须使用 HTTP 或 HTTPS");
    const durationHours = input.durationHours === undefined ? DEFAULT_DURATION_HOURS : Number(input.durationHours);
    if (!Number.isFinite(durationHours) || durationHours < 0.01 || durationHours > 72) throw new Error("训练时长必须在 0.01～72 小时之间");
    const maxSamples = input.maxSamples === undefined ? DEFAULT_MAX_SAMPLES : Number(input.maxSamples);
    if (!Number.isInteger(maxSamples) || maxSamples < 1 || maxSamples > 100000) throw new Error("样本上限必须是 1～100000 的整数");
    const maxCycles = input.maxCycles === undefined ? 0 : Number(input.maxCycles);
    if (!Number.isInteger(maxCycles) || maxCycles < 0 || maxCycles > 500) throw new Error("轮次上限必须是 0～500 的整数");
    const taskIds = Array.isArray(input.taskIds) && input.taskIds.length
      ? [...new Set(input.taskIds.filter((id): id is string => typeof id === "string"))].filter((id) => Boolean(getTrainingTask(id)))
      : TRAINING_TASKS.map((task) => task.id);
    if (!taskIds.length) throw new Error("没有可执行的训练任务");
    return {
      apiKey, baseUrl, model,
      providerName: typeof input.providerName === "string" ? input.providerName.slice(0, 80) : "",
      durationHours, maxSamples, maxCycles, taskIds,
      autoFixCode: input.autoFixCode !== false,
    };
  }

  // 恢复被中断的长跑训练：沿用原运行标识、累计指标和截止时间，只清理已退出进程遗留的锁。
  async resumeStandalone(input: TrainingStartInput, signal?: AbortSignal): Promise<TrainingSnapshot> {
    const config = this.normalizeStartInput(input);
    const previous = await this.readState();
    if (!previous || previous.status !== "running") throw new Error("没有可恢复的运行中训练");
    const lock = await this.readLockInfo();
    if (lock && this.isPidAlive(lock.pid)) throw new Error("已有训练进程正在运行，请先停止或等待完成");
    const state = previous;
    if (!state.testedSignatures) state.testedSignatures = state.variantStats.map((item) => variantSignature(item.variant));
    state.autoFixCode = state.autoFixCode !== false;
    state.modelLabel = config.model;
    state.providerName = config.providerName || state.providerName;
    state.currentVariantId = undefined;
    state.currentVariantName = undefined;
    state.currentTaskId = undefined;
    state.currentTaskTitle = undefined;
    state.lastError = undefined;
    await this.acquireLock(state.runId);
    try {
      await fs.rm(this.stopPath(), { force: true }).catch(() => undefined);
      await this.writeState(state);
    } catch (error) {
      await this.releaseLock(state.runId);
      throw error;
    }
    const taskIds = (state.taskIds?.length ? state.taskIds : config.taskIds).filter((id) => Boolean(getTrainingTask(id)));
    const tasks = (taskIds.length ? taskIds : config.taskIds).map((id) => getTrainingTask(id)!).filter(Boolean);
    const activeSignal = signal || new AbortController().signal;
    const resumeConfig = { ...config, maxSamples: state.maxSamples };
    try {
      await this.runLoop(state, resumeConfig, tasks, activeSignal);
    } catch (error) {
      state.status = "failed";
      state.lastError = sanitizeError(error, config);
      state.finishedAt = this.now();
      await this.writeState(state).catch(() => undefined);
    } finally {
      await this.releaseLock(state.runId);
    }
    return buildTrainingSnapshot(state, this.directory, null, this.now());
  }

  // 页面入口启动后台训练：立即返回初始状态，长任务在服务内异步执行并逐样本落盘。
  async start(input: TrainingStartInput): Promise<TrainingSnapshot> {
    const config = this.normalizeStartInput(input);
    if (this.activePromise) throw new Error("已有训练任务正在运行");
    const lock = await this.readLockInfo();
    if (lock && this.isPidAlive(lock.pid)) throw new Error("已有训练进程正在运行，请先停止或等待完成");
    const previous = await this.readState().catch(() => null);
    const state = this.createRunState(config, previous?.runHistory || []);
    await this.acquireLock(state.runId);
    try {
      await fs.rm(this.stopPath(), { force: true }).catch(() => undefined);
      await this.writeState(state);
    } catch (error) {
      await this.releaseLock(state.runId);
      throw error;
    }
    const controller = new AbortController();
    this.activeController = controller;
    this.activeRunId = state.runId;
    const tasks = config.taskIds.map((id) => getTrainingTask(id)!).filter(Boolean);
    this.activePromise = this.runLoop(state, config, tasks, controller.signal)
      .catch(async (error) => {
        state.status = "failed";
        state.lastError = sanitizeError(error, config);
        state.finishedAt = this.now();
        await this.writeState(state).catch(() => undefined);
      })
      .finally(async () => {
        this.activeController = undefined;
        this.activeRunId = "";
        this.activePromise = undefined;
        await this.releaseLock(state.runId);
      });
    return buildTrainingSnapshot(state, this.directory, { pid: process.pid, runId: state.runId, startedAt: state.startedAt }, this.now());
  }

  // 独立长跑入口：脚本读取开发环境加密模型配置后在当前进程执行同一引擎与任务集。
  async runStandalone(input: TrainingStartInput, signal?: AbortSignal): Promise<TrainingSnapshot> {
    const config = this.normalizeStartInput(input);
    const lock = await this.readLockInfo();
    if (lock && this.isPidAlive(lock.pid)) throw new Error("已有训练进程正在运行，请先停止或等待完成");
    const previous = await this.readState().catch(() => null);
    const state = this.createRunState(config, previous?.runHistory || []);
    await this.acquireLock(state.runId);
    try {
      await fs.rm(this.stopPath(), { force: true }).catch(() => undefined);
      await this.writeState(state);
    } catch (error) {
      await this.releaseLock(state.runId);
      throw error;
    }
    const tasks = config.taskIds.map((id) => getTrainingTask(id)!).filter(Boolean);
    const activeSignal = signal || new AbortController().signal;
    try {
      await this.runLoop(state, config, tasks, activeSignal);
    } catch (error) {
      state.status = "failed";
      state.lastError = sanitizeError(error, config);
      state.finishedAt = this.now();
      await this.writeState(state).catch(() => undefined);
    } finally {
      await this.releaseLock(state.runId);
    }
    return buildTrainingSnapshot(state, this.directory, null, this.now());
  }

  private createRunState(config: ReturnType<TrainingEngine["normalizeStartInput"]>, previousHistory: TrainingRunRecord[] = []): TrainingState {
    const now = this.now();
    const variants = initialTrainingVariants(now);
    const state: TrainingState = {
      ...createIdleTrainingState(variants),
      status: "running",
      runId: `train-${new Date(now).toISOString().replace(/[:.]/g, "-")}-${randomUUID().slice(0, 6)}`,
      modelLabel: config.model,
      providerName: config.providerName || undefined,
      durationHours: config.durationHours,
      maxSamples: config.maxSamples,
      taskIds: [...config.taskIds],
      startedAt: now,
      updatedAt: now,
      deadlineAt: now + Math.round(config.durationHours * 3_600_000),
      finishedAt: 0,
      finishedReason: undefined,
      cycle: 0,
      currentCycleStartedAt: now,
      variantStats: variants.map((variant) => buildVariantStats(emptyTotals(), { ...variant }, now, now)),
      recentSamples: [],
      cycles: [],
      optimizationLog: [],
      testedSignatures: variants.map((variant) => variantSignature(variant)),
      autoFixCode: config.autoFixCode !== false,
      codeChanges: [],
      runHistory: [...previousHistory].slice(0, 12),
    };
    return state;
  }

  private async save(state: TrainingState) {
    state.updatedAt = this.now();
    await this.writeState(state);
  }

  private recordSample(state: TrainingState, sample: TrainingSample) {
    accumulateSample(state.totals, sample);
    if (sample.variantId === "v-baseline") accumulateSample(state.baselineTotals, sample);
    let stats = state.variantStats.find((item) => item.variant.id === sample.variantId);
    if (!stats) {
      stats = buildVariantStats(emptyTotals(), { ...variantFromSample(sample) }, sample.startedAt, this.now());
      state.variantStats.push(stats);
    }
    accumulateSample(stats.totals, sample);
    const rebuilt = buildVariantStats(stats.totals, stats.variant, stats.firstSeenAt, this.now());
    Object.assign(stats, rebuilt);
    state.recentSamples.push(sample);
    if (state.recentSamples.length > 80) state.recentSamples = state.recentSamples.slice(-80);
    const best = this.pickBestVariant(state);
    if (best) state.bestVariantId = best.variant.id;
  }

  // 主循环：按变体 × 任务顺序真实调用模型并记录过程，每轮结束后根据结果生成新的自适应候选。
  private async runLoop(state: TrainingState, config: ReturnType<TrainingEngine["normalizeStartInput"]>, tasks: TrainingTask[], signal: AbortSignal) {
    let finishReason = "";
    let stoppedByRequest = false;
    let cycleSamples = 0;
    let cyclePassed = 0;
    let cycleFailures = 0;
    let cycleErrors = 0;
    let cycleTotals = emptyTotals();
    const deadline = state.deadlineAt;
    const maxCycles = config.maxCycles;
    // 轮次上限只在每轮开始前检查，避免把本轮第一份样本误判为已结束。
    const checkBoundary = async (includeCycleLimit = false) => {
      if (signal.aborted || await this.stopRequested()) { stoppedByRequest = true; return "stopped"; }
      if (this.now() >= deadline) return "completed";
      if (state.totals.samples >= config.maxSamples) return "completed";
      if (includeCycleLimit && maxCycles > 0 && state.cycle >= maxCycles) return "completed";
      return "";
    };
    const initialStop = await checkBoundary(true);
    if (initialStop) {
      state.status = initialStop === "stopped" ? "stopped" : "completed";
      state.finishedReason = initialStop === "stopped" ? "用户停止" : (state.totals.samples >= config.maxSamples ? "达到样本上限" : maxCycles > 0 && state.cycle >= maxCycles ? "达到轮次上限" : "达到训练时长");
      state.finishedAt = this.now();
      await this.finalize(state);
      return;
    }
    outer: while (true) {
      const boundary = await checkBoundary(true);
      if (boundary) {
        if (boundary === "stopped") stoppedByRequest = true;
        break;
      }
      state.cycle += 1;
      state.currentCycleStartedAt = this.now();
      cycleSamples = 0;
      cyclePassed = 0;
      cycleFailures = 0;
      cycleErrors = 0;
      cycleTotals = emptyTotals();
      const cycleStartAt = this.now();
      const orderedVariants = state.variantStats.map((item) => ({ ...item.variant }));
      // 每轮轮换变体执行顺序，避免固定顺序让靠后的变体持续复用前序变体预热的前缀缓存。
      const rotation = (state.cycle - 1) % Math.max(1, orderedVariants.length);
      const variants = orderedVariants.map((_, index) => orderedVariants[(index + rotation) % orderedVariants.length]);
      for (const variant of variants) {
        for (const task of tasks) {
          const stopNow = await checkBoundary();
          if (stopNow) {
            if (stopNow === "stopped") stoppedByRequest = true;
            break outer;
          }
          state.currentVariantId = variant.id;
          state.currentVariantName = variant.name;
          state.currentTaskId = task.id;
          state.currentTaskTitle = task.title;
          await this.save(state);
          let sample: TrainingSample;
          try {
            sample = await this.runSample(state.runId, state.cycle, config, variant, task, signal, () => {});
          } catch (error) {
            if (signal.aborted || await this.stopRequested()) {
              stoppedByRequest = true;
              break outer;
            }
            throw error;
          }
          this.recordSample(state, sample);
          accumulateSample(cycleTotals, sample);
          cycleSamples += 1;
          if (sample.status === "passed") cyclePassed += 1;
          else if (sample.status === "failed") cycleFailures += 1;
          else cycleErrors += 1;
          state.currentTaskId = undefined;
          state.currentTaskTitle = undefined;
          await this.save(state);
        }
      }
      if (cycleSamples > 0) {
        const cycleEndAt = this.now();
        const summary = this.createCycleSummary(state, state.cycle, cycleStartAt, cycleEndAt, cycleSamples, cyclePassed, cycleFailures, cycleErrors, cycleTotals);
        state.cycles.push(summary);
        if (state.cycles.length > 60) state.cycles = state.cycles.slice(-60);
        this.optimizeAfterCycle(state, state.cycle);
        if (state.autoFixCode !== false) {
          try {
            await this.syncCodeProfile(state, state.cycle);
          } catch (error) {
            // 代码修正失败只记录日志，不中断训练主循环；下一轮会重新按最新结果尝试。
            console.warn("[training] 自动修正运行代码失败：", error instanceof Error ? error.message.slice(0, 200) : "未知错误");
          }
        }
        await this.save(state);
      }
    }
    if (stoppedByRequest) {
      state.status = "stopped";
      state.finishedReason = "用户停止";
    } else {
      state.status = "completed";
      state.finishedReason = state.totals.samples >= config.maxSamples
        ? "达到样本上限"
        : maxCycles > 0 && state.cycle >= maxCycles
          ? "达到轮次上限"
          : "达到训练时长";
    }
    state.finishedAt = this.now();
    state.currentVariantId = undefined;
    state.currentVariantName = undefined;
    state.currentTaskId = undefined;
    state.currentTaskTitle = undefined;
    await this.finalize(state);
  }

  private createCycleSummary(state: TrainingState, cycle: number, startedAt: number, finishedAt: number, samples: number, passed: number, failed: number, errors: number, cycleTotals: ReturnType<typeof emptyTotals> = emptyTotals()): CycleSummary {
    const best = this.pickBestVariant(state);
    // 记录本轮增量指标快照，便于页面观察每轮变化趋势。
    const metrics = summarizeTotals(cycleTotals);
    return {
      cycle,
      startedAt,
      finishedAt,
      samples,
      passed,
      metrics: { ...metrics, sampleCount: samples, passCount: passed, failCount: failed, errorCount: errors, passRate: samples ? passed / samples : 0 },
      bestVariantId: best?.variant.id || "",
      bestVariantName: best?.variant.name || "无有效样本",
      objective: best?.objective || 0,
    };
  }

  // 选出允许作为最优的变体：样本量达到当前最大样本与 44 的较小值，避免刚加入的小样本候选因波动抢走最优与代码写入。
  private pickBestVariant(state: TrainingState): VariantStats | undefined {
    const tested = state.variantStats.filter((item) => item.totals.samples > 0);
    if (!tested.length) return undefined;
    const maxSamples = Math.max(...tested.map((item) => item.totals.samples));
    const threshold = Math.min(44, maxSamples);
    return [...tested]
      .filter((item) => item.totals.samples >= threshold)
      .sort((left, right) => right.objective - left.objective)[0];
  }

  // 自动优化：基于本轮最佳变体的过程指标定位短板，调整记忆模式、历史窗口、压缩阈值、分派提示与回答引导。
  private optimizeAfterCycle(state: TrainingState, cycle: number) {
    const best = this.pickBestVariant(state);
    if (!best) return;
    const metrics = summarizeTotals(best.totals);
    const base = best.variant;
    const next: TrainingVariant = { ...base };
    const changes: string[] = [];
    const setChange = (field: keyof TrainingVariant, value: TrainingVariant[keyof TrainingVariant], label: string) => {
      if (next[field] === value) return;
      (next as unknown as Record<string, unknown>)[field] = value;
      changes.push(label);
    };
    if (metrics.avgDurationMs > 75_000 && !next.fast) setChange("fast", true, "平均耗时偏高，启用快速档");
    if (metrics.avgDurationMs > 150_000 && next.answerGuidance === "checklist") setChange("answerGuidance", "concise", "长耗时回合改用精简引导");
    if (metrics.memorySamples > 0 && metrics.memoryRecallRate < 0.75 && next.memoryMode !== "full") setChange("memoryMode", "full", "记忆召回不足，改为全量注入");
    if (metrics.memorySamples > 0 && metrics.memoryRecallRate >= 0.95 && next.memoryMode === "full") setChange("memoryMode", "index", "全量召回稳定，改回索引按需读取以节省上下文");
    if (metrics.cacheHitRate < 0.18 && next.historyWindow < 12) setChange("historyWindow", 12, "缓存命中偏低，扩大稳定历史窗口");
    if (metrics.cacheHitRate > 0.45 && next.historyWindow > 4 && metrics.avgDurationMs < 90_000) setChange("historyWindow", 4, "缓存命中充足，缩小历史窗口减少输入");
    if (metrics.compactionTriggered > 0 && metrics.compactionSavingsRate < 0.55) {
      const lower = Math.max(60, Math.round((next.compactThreshold - 5) / 5) * 5);
      setChange("compactThreshold", lower, "压缩节省不足，提前触发阈值");
    } else if (metrics.compactionSamples > 0 && metrics.compactionPassRate < 0.8 && next.compactThreshold > 75) {
      setChange("compactThreshold", Math.max(75, next.compactThreshold - 10), "压缩后事实保留不稳定，降低提前量");
    }
    if (metrics.dispatchSamples > 0 && metrics.dispatchUseRate < 0.6) {
      const hint = "当任务同时涉及多个目录、模块或可独立验收的检查项时，必须优先拆分为相互独立的子任务，不要由主回合独自串行。";
      if (next.plannerHint !== hint) { next.plannerHint = hint; changes.push("分派使用率不足，注入更积极的拆分提示"); }
    }
    if (metrics.dispatchSamples > 0 && metrics.dispatchUseRate >= 0.95 && metrics.dispatchSuccessRate >= 0.8 && next.plannerHint) {
      next.plannerHint = "";
      changes.push("分派稳定，恢复默认规划提示避免过度拆分");
    }
    if (metrics.nextStepScore < 0.65 && next.answerGuidance !== "checklist") setChange("answerGuidance", "checklist", "下一步可执行性不足，追加动作清单引导");
    if (!changes.length) {
      if (!next.fast) setChange("fast", true, "无显著短板，尝试快速档验证速度收益");
      else if (next.answerGuidance === "none") setChange("answerGuidance", "concise", "无显著短板，尝试精简回答引导");
      else if (next.historyWindow !== 4) setChange("historyWindow", 4, "无显著短板，尝试更小历史窗口");
      else setChange("answerGuidance", "none", "无显著短板，回退回答引导保持中性");
    }
    let signature = variantSignature(next);
    const knownSignatures = new Set<string>([...(state.testedSignatures || []), ...state.variantStats.map((item) => variantSignature(item.variant))]);
    let duplicate = knownSignatures.has(signature);
    let candidateSource: TrainingVariant = next;
    if (duplicate) {
      const explored = this.exploreCandidate(base, cycle, knownSignatures);
      if (explored) {
        candidateSource = explored.variant;
        signature = variantSignature(candidateSource);
        duplicate = false;
        changes.length = 0;
        changes.push(explored.label);
      }
    }
    const log: OptimizationEvent = {
      at: this.now(),
      cycle,
      action: "保持现有变体",
      reason: duplicate ? "最优变体已覆盖本轮候选参数" : changes.join("；"),
      bestVariantId: best.variant.id,
      bestVariantName: best.variant.name,
      objective: best.objective,
      changes: [...changes],
    };
    if (!duplicate) {
      state.testedSignatures = [...knownSignatures, signature].slice(-200);
      const candidate: TrainingVariant = {
        ...candidateSource,
        id: `v-adaptive-${cycle}-${randomUUID().slice(0, 4)}`,
        name: `自适应 #${cycle}：${changes[0] || "参数微调"}`,
      };
      const existingIds = new Set(state.variantStats.map((item) => item.variant.id));
      if (existingIds.size < MAX_VARIANTS) {
        state.variantStats.push(buildVariantStats(emptyTotals(), candidate, this.now(), this.now()));
        log.action = "新增自适应变体";
        log.addedVariantId = candidate.id;
        log.addedVariantName = candidate.name;
      } else {
        const replaceable = state.variantStats
          .filter((item) => item.variant.id !== "v-baseline" && item.variant.id !== best.variant.id)
          .sort((left, right) => left.objective - right.objective)[0];
        if (replaceable) {
          log.action = `替换较弱变体「${replaceable.variant.name}」`;
          log.reason = `${log.reason}（替换：${replaceable.variant.name}）`;
          replaceable.variant = candidate;
          replaceable.totals = emptyTotals();
          Object.assign(replaceable, buildVariantStats(emptyTotals(), candidate, this.now(), this.now()));
          log.addedVariantId = candidate.id;
          log.addedVariantName = candidate.name;
        }
      }
    }
    state.optimizationLog.push(log);
    if (state.optimizationLog.length > 100) state.optimizationLog = state.optimizationLog.slice(-100);
  }

  // 当启发式候选与已有变体参数重复时，按轮次轮换探索单参数与组合参数，避免长跑训练停在原地。
  private exploreCandidate(base: TrainingVariant, cycle: number, known: Set<string>): { variant: TrainingVariant; label: string } | undefined {
    const strongHint = "当任务同时涉及多个目录、模块或可独立验收的检查项时，必须优先拆分为相互独立的子任务，不要由主回合独自串行。";
    const mutations: Array<{ label: string; short: string; apply: (variant: TrainingVariant) => void }> = [
      { label: "探索切换速度档", short: "速度档", apply: (variant) => { variant.fast = !variant.fast; } },
      { label: "探索回答引导档位", short: "回答引导", apply: (variant) => { variant.answerGuidance = variant.answerGuidance === "none" ? "checklist" : variant.answerGuidance === "checklist" ? "concise" : "none"; } },
      { label: "探索历史窗口大小", short: "历史窗口", apply: (variant) => { variant.historyWindow = variant.historyWindow === 12 ? 6 : 12; } },
      { label: "探索压缩触发阈值", short: "压缩阈值", apply: (variant) => { variant.compactThreshold = variant.compactThreshold === 85 ? 75 : variant.compactThreshold === 75 ? 90 : 85; } },
      { label: "探索记忆注入方式", short: "记忆注入", apply: (variant) => { variant.memoryMode = variant.memoryMode === "index" ? "full" : variant.memoryMode === "full" ? "index" : "off"; } },
      { label: "探索分派规划提示", short: "分派提示", apply: (variant) => { variant.plannerHint = variant.plannerHint ? "" : strongHint; } },
    ];
    const start = Math.max(0, (cycle - 1) % mutations.length);
    for (let offset = 0; offset < mutations.length; offset++) {
      const mutation = mutations[(start + offset) % mutations.length];
      const variant = { ...base };
      mutation.apply(variant);
      if (known.has(variantSignature(variant))) continue;
      return { variant, label: mutation.label };
    }
    // 单参数探索均已覆盖后，按位掩码枚举组合变更。
    const totalMasks = (1 << mutations.length) - 1;
    const maskStart = Math.max(0, (cycle - 1) % totalMasks);
    for (let offset = 0; offset < totalMasks; offset++) {
      const mask = ((maskStart + offset) % totalMasks) + 1;
      const variant = { ...base };
      const selected: string[] = [];
      for (let bit = 0; bit < mutations.length; bit++) {
        if (!(mask & (1 << bit))) continue;
        mutations[bit].apply(variant);
        selected.push(mutations[bit].short);
      }
      if (known.has(variantSignature(variant))) continue;
      return { variant, label: selected.length === 1 ? `探索${selected[0]}` : `探索参数组合：${selected.join("+")}` };
    }
    // 组合探索耗尽后，按轮次在完整参数空间内继续寻找未验证的组合。
    const memoryModes: TrainingVariant["memoryMode"][] = ["index", "full", "off"];
    const thresholds = [75, 85, 90];
    const windows = [4, 6, 12];
    const hints = ["", strongHint];
    const guidances: TrainingVariant["answerGuidance"][] = ["none", "checklist", "concise"];
    const totalSpace = memoryModes.length * thresholds.length * windows.length * hints.length * guidances.length * 2;
    const spaceStart = Math.max(0, (cycle * 13) % totalSpace);
    for (let offset = 0; offset < totalSpace; offset++) {
      let code = (spaceStart + offset) % totalSpace;
      const fast = code % 2 === 1;
      code = Math.floor(code / 2);
      const guidance = guidances[code % guidances.length];
      code = Math.floor(code / guidances.length);
      const plannerHint = hints[code % hints.length];
      code = Math.floor(code / hints.length);
      const historyWindow = windows[code % windows.length];
      code = Math.floor(code / windows.length);
      const compactThreshold = thresholds[code % thresholds.length];
      code = Math.floor(code / thresholds.length);
      const memoryMode = memoryModes[code % memoryModes.length];
      const variant: TrainingVariant = { ...base, memoryMode, compactThreshold, historyWindow, plannerHint, answerGuidance: guidance, fast };
      if (known.has(variantSignature(variant))) continue;
      return { variant, label: "探索全参数组合" };
    }
    return undefined;
  }

  // 闭环修正代码：每轮会话结束后按最佳变体更新应用运行策略生成文件，并记录前后差异与验证状态。
  private async syncCodeProfile(state: TrainingState, cycle: number) {
    const best = this.pickBestVariant(state);
    if (!best || best.totals.samples < MIN_CODE_FIX_SAMPLES) return;
    const metrics = summarizeTotals(best.totals);
    const next: AppliedStrategyProfile = {
      // 自动修正运行代码时不允许关闭长期记忆，探索变体关闭记忆时回退为按需索引。
      memoryMode: best.variant.memoryMode === "off" ? "index" : best.variant.memoryMode,
      compactThreshold: best.variant.compactThreshold,
      historyWindow: best.variant.historyWindow,
      answerGuidance: best.variant.answerGuidance,
      plannerHint: best.variant.plannerHint,
      fast: best.variant.fast,
      cycle,
      runId: state.runId,
      variantId: best.variant.id,
      variantName: best.variant.name,
      objective: Number(best.objective.toFixed(6)),
      updatedAt: this.now(),
    };
    const baselineVariant = initialTrainingVariants()[0];
    const baseline: AppliedStrategyProfile = { ...baselineVariant, cycle: 0, runId: "", variantId: "v-baseline", variantName: "初始代码基线", objective: 0, updatedAt: 0 };
    const before = state.appliedProfile;
    // 更换当前写入代码的策略前要求目标分有明确提升，避免两个策略在噪声区间内来回改写代码。
    if (before && best.variant.id !== before.variantId) {
      const incumbent = state.variantStats.find((item) => item.variant.id === before.variantId);
      const incumbentObjective = incumbent?.objective ?? before.objective;
      if (best.objective - incumbentObjective < 0.003) return;
    }
    const changes = describeStrategyChanges(before || baseline, next);
    if (!changes.length) return;
    const files = await this.writeStrategyFiles(next);
    const event: TrainingCodeChange = {
      id: randomUUID(),
      at: this.now(),
      cycle,
      session: `第 ${cycle} 轮会话（${state.runId}）`,
      analysis: `第 ${cycle} 轮会话结果：${best.variant.name} 在 ${best.totals.samples} 个样本上目标分 ${(best.objective * 100).toFixed(1)}，通过率 ${(metrics.passRate * 100).toFixed(1)}%，缓存命中 ${(metrics.cacheHitRate * 100).toFixed(1)}%，平均耗时 ${(metrics.avgDurationMs / 1000).toFixed(1)} 秒，记忆召回 ${(metrics.memoryRecallRate * 100).toFixed(1)}%，压缩节省 ${(metrics.compactionSavingsRate * 100).toFixed(1)}%，下一步可执行性 ${(metrics.nextStepScore * 100).toFixed(1)}%；按结果自动修正运行策略代码。`,
      changes,
      files,
      verified: metrics.passRate >= 0.9 && best.totals.samples >= MIN_CODE_FIX_SAMPLES,
      metrics: {
        objective: Number(best.objective.toFixed(6)),
        samples: best.totals.samples,
        passRate: metrics.passRate,
        cacheHitRate: metrics.cacheHitRate,
        avgDurationMs: metrics.avgDurationMs,
        memoryRecallRate: metrics.memoryRecallRate,
        compactionSavingsRate: metrics.compactionSavingsRate,
        compactionPassRate: metrics.compactionPassRate,
        dispatchUseRate: metrics.dispatchUseRate,
        dispatchSuccessRate: metrics.dispatchSuccessRate,
        nextStepScore: metrics.nextStepScore,
      },
      before,
      after: next,
    };
    state.appliedProfile = next;
    state.codeChanges = [...(state.codeChanges || []), event].slice(-80);
    await fs.mkdir(this.directory, { recursive: true });
    await fs.writeFile(path.join(this.directory, TRAINING_CODE_CHANGES_FILE), JSON.stringify(state.codeChanges, null, 2), "utf8").catch(() => undefined);
  }

  // 将策略写入前后端运行配置生成文件；只覆盖数据常量文件，不修改手写业务逻辑。
  private async writeStrategyFiles(profile: AppliedStrategyProfile) {
    const projectRoot = process.cwd();
    const targets: Array<{ relative: string; content: string }> = [
      { relative: STRATEGY_BACKEND_FILE, content: renderBackendStrategyProfile(profile) },
      { relative: STRATEGY_FRONTEND_FILE, content: renderFrontendStrategyProfile(profile) },
    ];
    const written: string[] = [];
    for (const target of targets) {
      const full = path.resolve(projectRoot, target.relative);
      if (!existsSync(path.dirname(full))) continue;
      const temporary = `${full}.${process.pid}.${randomUUID()}.tmp`;
      await fs.writeFile(temporary, target.content, "utf8");
      await fs.rename(temporary, full);
      written.push(target.relative);
    }
    if (!written.length) throw new Error("未找到可写入的策略代码文件");
    return written;
  }

  private async finalize(state: TrainingState) {
    const best = this.pickBestVariant(state);
    const metrics = summarizeTotals(state.totals);
    const baseline = state.variantStats.find((item) => item.variant.id === "v-baseline");
    const baselineMetrics = summarizeTotals(state.baselineTotals);
    const bestMetrics = best ? summarizeTotals(best.totals) : metrics;
    const deltas = best && baseline && baseline.totals.samples > 0 ? buildDeltas(baselineMetrics, bestMetrics) : undefined;
    const recommendations = buildRecommendations(best, metrics, baselineMetrics, bestMetrics);
    const report: TrainingReport = {
      generatedAt: this.now(),
      runId: state.runId || "no-run",
      modelLabel: state.modelLabel || "未配置模型",
      bestVariant: best?.variant || initialTrainingVariants()[0],
      baselineVariant: baseline?.variant,
      metrics,
      deltas,
      recommendations,
      markdown: "",
    };
    report.markdown = buildReportMarkdown(state, report, baselineMetrics, bestMetrics);
    state.report = report;
    const record: TrainingRunRecord = {
      runId: state.runId,
      status: state.status as TrainingRunStatus,
      startedAt: state.startedAt,
      finishedAt: state.finishedAt || undefined,
      durationHours: state.durationHours,
      modelLabel: state.modelLabel,
      providerName: state.providerName,
      samples: state.totals.samples,
      passed: state.totals.passed,
      bestVariantName: best?.variant.name,
      bestObjective: best?.objective,
      cacheHitRate: metrics.cacheHitRate,
      avgDurationMs: metrics.avgDurationMs,
      reason: state.finishedReason,
    };
    state.runHistory = [record, ...state.runHistory.filter((item) => item.runId !== state.runId)].slice(0, 12);
    await this.save(state);
    await fs.mkdir(this.directory, { recursive: true });
    await fs.writeFile(path.join(this.directory, TRAINING_REPORT_FILE), report.markdown, "utf8").catch(() => undefined);
    await fs.writeFile(path.join(this.directory, TRAINING_PROFILE_FILE), JSON.stringify({
      generatedAt: report.generatedAt,
      runId: report.runId,
      modelLabel: report.modelLabel,
      bestVariant: report.bestVariant,
      metrics: report.metrics,
      deltas: report.deltas,
      recommendations: report.recommendations,
      appliedProfile: state.appliedProfile,
      codeChanges: state.codeChanges || [],
    }, null, 2), "utf8").catch(() => undefined);
    await fs.writeFile(path.join(this.directory, TRAINING_CODE_CHANGES_FILE), JSON.stringify(state.codeChanges || [], null, 2), "utf8").catch(() => undefined);
    await fs.rm(this.stopPath(), { force: true }).catch(() => undefined);
  }

  // 执行单个样本：构造隔离工作区、按变体压缩历史、调用真实模型并收集全部过程指标。
  private async runSample(
    runId: string,
    cycle: number,
    config: ReturnType<TrainingEngine["normalizeStartInput"]>,
    variant: TrainingVariant,
    task: TrainingTask,
    outerSignal: AbortSignal,
    _onProgress: () => void,
  ): Promise<TrainingSample> {
    const sampleId = randomUUID();
    const startedAt = this.now();
    const workspaceDir = path.join(os.tmpdir(), "998-code-training-workspaces", runId, sampleId);
    const threadId = `train:${runId}:${sampleId}`;
    const prompts = task.prompts?.length ? task.prompts : [task.prompt];
    const timeoutMs = task.timeoutMs ?? 240_000;
    const controller = new AbortController();
    const onOuterAbort = () => controller.abort();
    outerSignal.addEventListener("abort", onOuterAbort, { once: true });
    const timer = setTimeout(() => controller.abort(new Error("任务执行超时")), timeoutMs);
    const toolSeen = new Set<string>();
    const meta = {
      toolCalls: 0,
      toolErrors: 0,
      memoryToolCalls: 0,
      firstTokenAt: 0,
      mainAnswer: "",
      subtasks: new Map<string, { status: string }>(),
    };
    const handleTool = (detail: Extract<StreamEvent, { type: "tool" }>["data"]): void => {
      if (!["completed", "error", "blocked"].includes(detail.status)) return;
      if (toolSeen.has(detail.id)) return;
      toolSeen.add(detail.id);
      meta.toolCalls += 1;
      if (detail.status === "error" || detail.status === "blocked") meta.toolErrors += 1;
      if (detail.name === "read_memory" && detail.status === "completed") meta.memoryToolCalls += 1;
    };
    const handleStreamEvent = (event: StreamEvent, subtaskId?: string) => {
      if (event.type === "message") {
        if (!meta.firstTokenAt) meta.firstTokenAt = this.now();
        if (!subtaskId) meta.mainAnswer += event.data.delta;
      } else if (event.type === "tool") handleTool(event.data);
    };
    const finishSample = (fields: Partial<TrainingSample> & Pick<TrainingSample, "status" | "score" | "passedChecks" | "totalChecks" | "checks" | "answerPreview" | "durationMs" | "usage" | "nextStepScore">): TrainingSample => ({
      id: sampleId,
      runId,
      cycle,
      taskId: task.id,
      taskTitle: task.title,
      category: task.category as TrainingCategory,
      focus: task.focus as TrainingFocus,
      variantId: variant.id,
      variantName: variant.name,
      startedAt,
      durationMs: fields.durationMs,
      firstTokenMs: meta.firstTokenAt ? Math.max(0, meta.firstTokenAt - startedAt) : undefined,
      status: fields.status,
      score: fields.score,
      passedChecks: fields.passedChecks,
      totalChecks: fields.totalChecks,
      checks: fields.checks,
      answerPreview: fields.answerPreview,
      usage: fields.usage,
      compactUsage: fields.compactUsage,
      turns: fields.turns || 0,
      toolCalls: meta.toolCalls,
      toolErrors: meta.toolErrors,
      memoryToolCalls: meta.memoryToolCalls,
      dispatchUsed: fields.dispatchUsed || false,
      subtaskCount: fields.subtaskCount || 0,
      subtaskCompleted: fields.subtaskCompleted || 0,
      compacted: fields.compacted || false,
      compactBeforeTokens: fields.compactBeforeTokens || 0,
      compactAfterTokens: fields.compactAfterTokens || 0,
      compactSavingsRate: fields.compactSavingsRate || 0,
      nextStepScore: fields.nextStepScore,
      error: fields.error,
    });
    // 用量与压缩状态提升到外层 try 之前，保证超时或模型错误时仍能如实累计已发生的消耗。
    const totalUsage = emptyUsage();
    const compactUsage = emptyUsage();
    let compacted = false;
    let compactBeforeTokens = 0;
    let compactAfterTokens = 0;
    let compactSavingsRate = 0;
    let turns = 0;
    try {
      await fs.mkdir(workspaceDir, { recursive: true });
      await writeTrainingFixtures(task, workspaceDir, fs, path);
      const context = createTrainingHarness(workspaceDir);
      const loop = context.get<AgentLoop>("agentLoop");
      const llm = context.get<LlmFactory>("llm");
      const compact = context.get<CompactService>("compact");
      let history: HistoryMessage[] = (task.history || []).map((item) => ({ ...item }));
      let compactedSummary = "";
      let lastAnswer = "";
      try {
        for (let turnIndex = 0; turnIndex < prompts.length; turnIndex += 1) {
          const prompt = prompts[turnIndex];
          if (!task.keepHistory) {
            const window = Math.max(1, Math.round(variant.historyWindow));
            if (history.length > window) history = history.slice(-window);
          }
          const windowSize = task.contextWindowTokens || 1_000_000;
          const threshold = Math.max(50, Math.min(99, variant.compactThreshold));
          const estimated = estimateTrainingContextTokens(history, prompt, compactedSummary);
          if (history.length > 0 && estimated >= windowSize * threshold / 100) {
            try {
              const compactedResult = await compact.run({ apiKey: config.apiKey, baseUrl: config.baseUrl, model: config.model, history, signal: controller.signal });
              addUsage(compactUsage, compactedResult.usage);
              compacted = true;
              compactBeforeTokens = estimated;
              compactedSummary = compactedResult.summary || "";
              history = [];
              compactAfterTokens = estimateTrainingContextTokens(history, prompt, compactedSummary);
              compactSavingsRate = estimated > 0 ? Math.max(0, Math.min(1, 1 - compactAfterTokens / estimated)) : 0;
            } catch (compactError) {
              if (outerSignal.aborted) throw compactError;
              if (controller.signal.aborted) throw new Error(errorReason(controller.signal) || "任务执行超时");
              // 压缩失败不阻断主回合：保留原始历史继续执行并如实记录未触发压缩。
              console.warn("[training] 上下文压缩失败，跳过本次压缩：", compactError instanceof Error ? compactError.message.slice(0, 200) : "未知错误");
            }
          }
          const roleInstruction = guidanceInstruction(variant.answerGuidance);
          let turnAnswer = "";
          if (task.useDispatch) {
            const body: ChatRequestDto = {
              apiKey: config.apiKey,
              baseUrl: config.baseUrl,
              model: config.model,
              message: prompt,
              mode: task.mode,
              permission: task.permission,
              history,
              ...(compactedSummary ? { compactedSummary } : {}),
              ...(task.memories ? { memories: task.memories as ChatRequestDto["memories"] } : {}),
              fast: variant.fast,
              threadId,
              turnId: `${sampleId}-t${turnIndex + 1}`,
            };
            const planner = createDispatchPlanner(llm, variant.plannerHint);
            let done = false;
            let doneAnswer = "";
            let doneUsage: TokenUsage | undefined;
            for await (const event of runDispatch(loop, body, { planner, roleSuffix: roleInstruction || undefined, memoryMode: variant.memoryMode }, controller.signal)) {
              if (event.type === "event") {
                handleStreamEvent(event.data, event.subtaskId);
              } else if (event.type === "dispatch") {
                for (const sub of event.data.subtasks) meta.subtasks.set(sub.id, { status: sub.status });
              } else if (event.type === "subtask") {
                meta.subtasks.set(event.data.id, { status: event.data.status });
              } else if (event.type === "usage") {
                doneUsage = event.data;
              } else if (event.type === "done") {
                done = true;
                doneAnswer = event.data.answer;
                if (event.data.usage) doneUsage = event.data.usage;
              } else if (event.type === "interrupted") {
                if (outerSignal.aborted) throw new Error("已中断");
                throw new Error(errorReason(controller.signal) || "任务执行超时");
              } else if (event.type === "error") {
                throw new Error(event.data.error || "分派执行失败");
              }
            }
            if (!done) throw new Error(controller.signal.aborted ? (errorReason(controller.signal) || "任务执行超时") : "模型未完成输出");
            turnAnswer = doneAnswer || meta.mainAnswer || "";
            addUsage(totalUsage, doneUsage);
          } else {
            const input: LoopInput = {
              apiKey: config.apiKey,
              baseUrl: config.baseUrl,
              model: config.model,
              message: prompt,
              history,
              mode: task.mode,
              permission: task.permission,
              fast: variant.fast,
              threadId,
              turnId: `${sampleId}-t${turnIndex + 1}`,
              ...(compactedSummary ? { compactedSummary } : {}),
              ...(task.memories ? { memories: task.memories, memoryMode: variant.memoryMode } : {}),
              ...(roleInstruction ? { roleInstruction } : {}),
            };
            let done = false;
            let doneAnswer = "";
            let doneUsage: TokenUsage | undefined;
            for await (const event of loop.run(input, controller.signal)) {
              handleStreamEvent(event);
              if (event.type === "usage") doneUsage = event.data;
              else if (event.type === "done") {
                done = true;
                doneAnswer = event.data.answer;
                if (event.data.usage) doneUsage = event.data.usage;
              } else if (event.type === "interrupted") {
                if (outerSignal.aborted) throw new Error("已中断");
                throw new Error(errorReason(controller.signal) || "任务执行超时");
              } else if (event.type === "error") {
                throw new Error(event.data.error || "模型请求失败");
              }
            }
            if (!done) throw new Error(controller.signal.aborted ? (errorReason(controller.signal) || "任务执行超时") : "模型未完成输出");
            turnAnswer = doneAnswer || meta.mainAnswer || "";
            addUsage(totalUsage, doneUsage);
          }
          lastAnswer = turnAnswer;
          meta.mainAnswer = "";
          history.push({ role: "user", content: prompt }, { role: "assistant", content: turnAnswer });
          turns += 1;
          if (controller.signal.aborted) {
            if (outerSignal.aborted) throw new Error("已中断");
            throw new Error(errorReason(controller.signal) || "任务执行超时");
          }
        }
        // 历史窗口只影响后续回传，不删除本样本最终评估所需的最后回答。
        const checks = await evaluateTaskChecks(task, lastAnswer, workspaceDir, fs, path);
        const passedChecks = checks.filter((item) => item.passed).length;
        const totalChecks = checks.length;
        const passed = totalChecks > 0 && passedChecks === totalChecks;
        const score = totalChecks ? passedChecks / totalChecks : 0;
        addUsage(totalUsage, compactUsage);
        const subtasks = [...meta.subtasks.values()];
        const dispatchUsed = subtasks.length > 0;
        const subtaskCount = subtasks.length;
        const subtaskCompleted = subtasks.filter((item) => item.status === "completed").length;
        return finishSample({
          status: passed ? "passed" : "failed",
          score,
          passedChecks,
          totalChecks,
          checks,
          answerPreview: lastAnswer.replace(/\s+/g, " ").trim().slice(0, 600),
          durationMs: Math.max(0, this.now() - startedAt),
          usage: totalUsage,
          ...(compactUsage.input || compactUsage.output ? { compactUsage } : {}),
          turns,
          dispatchUsed,
          subtaskCount,
          subtaskCompleted,
          compacted,
          compactBeforeTokens,
          compactAfterTokens,
          compactSavingsRate,
          nextStepScore: scoreNextStepQuality(lastAnswer),
        });
      } finally {
        context.dispose();
      }
    } catch (error) {
      if (outerSignal.aborted || error instanceof Error && error.message === "已中断") throw error;
      const message = sanitizeError(error, config);
      const isTimeout = controller.signal.aborted;
      addUsage(totalUsage, compactUsage);
      const subtasks = [...meta.subtasks.values()];
      return finishSample({
        status: "error",
        score: 0,
        passedChecks: 0,
        totalChecks: task.checks.length,
        checks: [],
        answerPreview: meta.mainAnswer.replace(/\s+/g, " ").trim().slice(0, 600),
        durationMs: Math.max(0, this.now() - startedAt),
        usage: totalUsage,
        ...(compactUsage.input || compactUsage.output ? { compactUsage } : {}),
        turns,
        dispatchUsed: subtasks.length > 0,
        subtaskCount: subtasks.length,
        subtaskCompleted: subtasks.filter((item) => item.status === "completed").length,
        compacted,
        compactBeforeTokens,
        compactAfterTokens,
        compactSavingsRate,
        error: isTimeout ? "任务执行超时" : message,
        nextStepScore: 0,
      });
    } finally {
      clearTimeout(timer);
      outerSignal.removeEventListener("abort", onOuterAbort);
      await fs.rm(workspaceDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  // 清理状态与报告文件；仅在没有活跃训练进程时允许执行。
  async reset() {
    const lock = await this.readLockInfo();
    if (lock && this.isPidAlive(lock.pid)) throw new Error("训练正在进行中，请先停止后再重置");
    if (this.activePromise) throw new Error("训练正在进行中，请先停止后再重置");
    await this.requestStop();
    for (const file of [this.statePath(), path.join(this.directory, TRAINING_REPORT_FILE), path.join(this.directory, TRAINING_PROFILE_FILE), path.join(this.directory, TRAINING_CODE_CHANGES_FILE), this.stopPath()]) {
      await fs.rm(file, { force: true }).catch(() => undefined);
    }
    return this.snapshot();
  }
}

// 解析开发环境落盘的模型密钥密文：支持多层 enc:v1 包装，找不到密钥文件或解密失败时明确报错。
function decryptTrainingSecret(value: string) {
  let current = value;
  let layers = 0;
  const directory = path.resolve(process.env.CHAT_DATA_DIRECTORY || ".chat-data");
  while (current.startsWith("enc:v1:")) {
    layers += 1;
    if (layers > 20) throw new Error("模型密钥加密层数异常，请重新保存模型配置");
    if (!existsSync(path.join(directory, "secret.key"))) throw new Error("无法解密模型密钥：未找到开发数据目录密钥文件");
    const next = decryptSecretTree({ apiKey: current }, directory).apiKey;
    if (!next) throw new Error("模型密钥无法解密，请重新保存模型配置");
    current = next;
  }
  const apiKey = current.trim();
  if (!apiKey || apiKey.length > 8192) throw new Error("解密后的模型 API Key 无效");
  return apiKey;
}

function variantFromSample(sample: TrainingSample): TrainingVariant {
  return {
    id: sample.variantId,
    name: sample.variantName,
    memoryMode: "index",
    compactThreshold: 85,
    historyWindow: 12,
    plannerHint: "",
    answerGuidance: "none",
    fast: false,
  };
}

function variantSignature(variant: TrainingVariant) {
  return JSON.stringify([variant.memoryMode, variant.compactThreshold, variant.historyWindow, variant.plannerHint, variant.answerGuidance, variant.fast]);
}

function errorReason(signal: AbortSignal) {
  const reason = signal.reason;
  if (reason instanceof Error) return reason.message;
  return typeof reason === "string" ? reason : "";
}

function guidanceInstruction(mode: TrainingVariant["answerGuidance"]) {
  if (mode === "concise") return "输出保持精炼：先给结论，总长度控制在 400 字内，只保留必要步骤与验证结果。";
  if (mode === "checklist") return "回答结尾列出可执行的下一步清单（最多 3 条），每条包含明确动作或验证命令。";
  return "";
}

// 对比策略前后字段，生成面向用户的代码修正说明。
function describeStrategyChanges(before: AppliedStrategyProfile, after: AppliedStrategyProfile) {
  const changes: string[] = [];
  if (before.memoryMode !== after.memoryMode) changes.push(`记忆注入：${before.memoryMode} → ${after.memoryMode}`);
  if (before.answerGuidance !== after.answerGuidance) changes.push(`回答引导：${before.answerGuidance} → ${after.answerGuidance}`);
  if (before.compactThreshold !== after.compactThreshold) changes.push(`压缩阈值：${before.compactThreshold}% → ${after.compactThreshold}%`);
  if (before.historyWindow !== after.historyWindow) changes.push(`历史窗口：${before.historyWindow} 条 → ${after.historyWindow} 条`);
  if (before.plannerHint !== after.plannerHint) changes.push(`分派提示：${before.plannerHint ? "加强拆分" : "默认"} → ${after.plannerHint ? "加强拆分" : "默认"}`);
  if (before.fast !== after.fast) changes.push(`速度档：${before.fast ? "快速" : "标准"} → ${after.fast ? "快速" : "标准"}`);
  return changes;
}

// 生成后端运行策略常量文件内容；使用 JSON 字符串字面量避免注入与转义问题。
function renderBackendStrategyProfile(profile: AppliedStrategyProfile) {
  return [
    "// 由开发环境训练循环根据每轮真实评估结果自动生成；请勿手工修改（可在训练场查看与重置）。",
    "export const GENERATED_STRATEGY = {",
    `  memoryMode: ${JSON.stringify(profile.memoryMode)},`,
    `  compactThreshold: ${Number(profile.compactThreshold)},`,
    `  historyWindow: ${Number(profile.historyWindow)},`,
    `  answerGuidance: ${JSON.stringify(profile.answerGuidance)},`,
    `  plannerHint: ${JSON.stringify(profile.plannerHint)},`,
    `  fast: ${Boolean(profile.fast)},`,
    `  cycle: ${Number(profile.cycle)},`,
    `  runId: ${JSON.stringify(profile.runId)},`,
    `  variantId: ${JSON.stringify(profile.variantId)},`,
    `  variantName: ${JSON.stringify(profile.variantName)},`,
    `  objective: ${Number(profile.objective)},`,
    `  updatedAt: ${Number(profile.updatedAt)},`,
    "} as const;",
    "",
  ].join("\n");
}

// 生成前端自动压缩阈值常量文件内容；前端上下文模块启动时读取该阈值。
function renderFrontendStrategyProfile(profile: AppliedStrategyProfile) {
  return [
    "// 由开发环境训练循环根据每轮真实评估结果自动生成；请勿手工修改（可在训练场查看与重置）。",
    "export const GENERATED_FRONTEND_STRATEGY = {",
    `  autoCompactThreshold: ${Number(profile.compactThreshold)},`,
    `  updatedAt: ${Number(profile.updatedAt)},`,
    `  cycle: ${Number(profile.cycle)},`,
    "} as const;",
    "",
  ].join("\n");
}

function sanitizeError(error: unknown, config?: { apiKey?: string }) {
  let message = error instanceof Error ? error.message : String(error);
  if (config?.apiKey) message = message.split(config.apiKey).join("***");
  return message.replace(/\s+/g, " ").trim().slice(0, 600) || "训练任务失败";
}

// 创建训练专用隔离插件上下文：去掉 MCP、审批与浏览器等外部副作用，只保留模型、工具、工作区和压缩能力。
function createTrainingHarness(cwd: string): HarnessContext {
  const blocked = new Set(["approvals", "hooks", "mcp", "browser-tools"]);
  const plugins = backendProfile
    .filter((plugin) => !blocked.has(plugin.name))
    .map((plugin) => (plugin.name === "workspace" ? createWorkspacePlugin(cwd, { excludeTools: ["open_in_editor", "run_process_background", "process_output", "process_stop"], quiet: true }) : plugin));
  const context = createHarness(plugins);
  context.get<SystemPrompt>("systemPrompt").add("training-sandbox", `当前处于隔离训练工作区：${cwd}。只能操作该目录内的测试文件，不要访问或修改仓库其他目录。`);
  const tools = context.get<ToolRegistry>("tools");
  tools.register(dispatchToolDefinition);
  tools.register(readSubtaskToolDefinition);
  return context;
}

function buildDeltas(baseline: AggregateMetrics, best: AggregateMetrics): TrainingReport["deltas"] {
  return [
    { label: "任务通过率", baseline: baseline.passRate * 100, best: best.passRate * 100, unit: "%", improved: best.passRate >= baseline.passRate },
    { label: "平均质量分", baseline: baseline.avgScore * 100, best: best.avgScore * 100, unit: "%", improved: best.avgScore >= baseline.avgScore },
    { label: "缓存命中率", baseline: baseline.cacheHitRate * 100, best: best.cacheHitRate * 100, unit: "%", improved: best.cacheHitRate >= baseline.cacheHitRate },
    { label: "平均耗时", baseline: baseline.avgDurationMs / 1000, best: best.avgDurationMs / 1000, unit: "秒", improved: best.avgDurationMs <= baseline.avgDurationMs },
    { label: "记忆召回率", baseline: baseline.memoryRecallRate * 100, best: best.memoryRecallRate * 100, unit: "%", improved: best.memoryRecallRate >= baseline.memoryRecallRate },
    { label: "分派使用率", baseline: baseline.dispatchUseRate * 100, best: best.dispatchUseRate * 100, unit: "%", improved: best.dispatchUseRate >= baseline.dispatchUseRate },
    { label: "压缩节省率", baseline: baseline.compactionSavingsRate * 100, best: best.compactionSavingsRate * 100, unit: "%", improved: best.compactionSavingsRate >= baseline.compactionSavingsRate },
    { label: "下一步可执行性", baseline: baseline.nextStepScore * 100, best: best.nextStepScore * 100, unit: "%", improved: best.nextStepScore >= baseline.nextStepScore },
  ];
}

function buildRecommendations(best: VariantStats | undefined, metrics: AggregateMetrics, baseline: AggregateMetrics, bestMetrics: AggregateMetrics) {
  const items: string[] = [];
  if (!best || best.totals.samples === 0) return ["本轮没有完成任何样本，无法形成有效优化建议。建议检查模型连通性、密钥和超时配置后重新训练。"];
  if (metrics.sampleCount > 0) items.push(`共完成 ${metrics.sampleCount} 个真实样本，通过率 ${(metrics.passRate * 100).toFixed(1)}%，平均耗时 ${(metrics.avgDurationMs / 1000).toFixed(1)} 秒。`);
  items.push(`综合目标分最高的变体是「${best.variant.name}」（${best.objective.toFixed(3)}）。`);
  items.push(best.variant.memoryMode === "full"
    ? `本轮全量记忆注入的召回率为 ${(bestMetrics.memoryRecallRate * 100).toFixed(1)}%，建议在记忆条目较多或需要零延迟召回的场景保留全量注入。`
    : `本轮记忆索引 + read_memory 的召回率为 ${(bestMetrics.memoryRecallRate * 100).toFixed(1)}%，索引模式减少了每轮常驻上下文，建议保持按需读取并优化摘要描述。`);
  items.push(bestMetrics.cacheHitRate >= 0.25
    ? `缓存命中率达到 ${(bestMetrics.cacheHitRate * 100).toFixed(1)}%，说明稳定前缀和历史窗口策略有效，建议保持 system 与工具清单顺序固定。`
    : `缓存命中率为 ${(bestMetrics.cacheHitRate * 100).toFixed(1)}%，建议检查供应商是否返回 cached_tokens，并保持历史窗口只从尾部扩展、避免前缀抖动。`);
  items.push(bestMetrics.compactionTriggered > 0
    ? `最优变体触发自动压缩 ${bestMetrics.compactionTriggered} 次，平均节省 ${(bestMetrics.compactionSavingsRate * 100).toFixed(1)}% 上下文，压缩后事实保留通过率 ${(bestMetrics.compactionPassRate * 100).toFixed(1)}%。`
    : "最优变体未触发自动压缩，建议在生产大上下文任务中补充长历史样本继续观察阈值。");
  if (bestMetrics.dispatchSamples > 0) {
    items.push(`复杂分派任务使用率 ${(bestMetrics.dispatchUseRate * 100).toFixed(1)}%，子任务成功整合率 ${(bestMetrics.dispatchSuccessRate * 100).toFixed(1)}%；${bestMetrics.dispatchUseRate < 0.6 ? "建议加强规划器对多模块任务的拆分提示。" : "当前分派策略已能稳定覆盖多模块调研任务。"}`);
  }
  items.push(best.variant.fast
    ? `快速档变体平均耗时 ${(bestMetrics.avgDurationMs / 1000).toFixed(1)} 秒，较基线 ${baseline.avgDurationMs ? `${(baseline.avgDurationMs / 1000).toFixed(1)} 秒` : "无基线"} ${bestMetrics.avgDurationMs <= baseline.avgDurationMs ? "下降" : "上升"}；若质量不降可保留快速档。`
    : `最优变体为标准档，平均耗时 ${(bestMetrics.avgDurationMs / 1000).toFixed(1)} 秒（基线 ${(baseline.avgDurationMs / 1000).toFixed(1)} 秒）；质量优先场景建议保持非快速档。`);
  items.push(`下一步提示可执行性得分 ${(bestMetrics.nextStepScore * 100).toFixed(1)}%；建议继续使用输入框 placeholder + Tab 轮换，并在回答结尾补充可执行动作。`);
  return items;
}

function buildReportMarkdown(state: TrainingState, report: TrainingReport, baseline: AggregateMetrics, best: AggregateMetrics) {
  const lines: string[] = [];
  lines.push(`# 开发环境训练优化报告`, "");
  lines.push(`- 运行标识：\`${report.runId}\``);
  lines.push(`- 模型：\`${report.modelLabel}\``);
  lines.push(`- 状态：${state.status === "completed" ? "已完成" : state.status === "stopped" ? "已停止" : state.status === "failed" ? "失败" : "运行中"}`);
  lines.push(`- 结束原因：${state.finishedReason || "—"}`);
  lines.push(`- 开始时间：${new Date(state.startedAt).toLocaleString()}；结束时间：${state.finishedAt ? new Date(state.finishedAt).toLocaleString() : "—"}`);
  lines.push(`- 样本数：${report.metrics.sampleCount}；通过率：${(report.metrics.passRate * 100).toFixed(1)}%；平均耗时：${(report.metrics.avgDurationMs / 1000).toFixed(1)} 秒`);
  lines.push("", "## 最优变体", "");
  const v = report.bestVariant;
  lines.push(`- 名称：${v.name}`);
  lines.push(`- 记忆模式：${v.memoryMode}；压缩阈值：${v.compactThreshold}%；历史窗口：${v.historyWindow} 条消息`);
  lines.push(`- 回答引导：${v.answerGuidance}；快速档：${v.fast ? "开启" : "关闭"}；分派提示：${v.plannerHint ? "已加强" : "默认"}`);
  lines.push("", "## 基线对比", "");
  lines.push("| 指标 | 基线 | 最优变体 | 变化 |");
  lines.push("| --- | ---: | ---: | ---: |");
  for (const delta of report.deltas || []) {
    const difference = delta.best - delta.baseline;
    const sign = difference > 0 ? "+" : "";
    const comparison = delta.unit === "秒" ? (delta.improved ? "更快" : "更慢") : (delta.improved ? "提升" : "下降");
    lines.push(`| ${delta.label} | ${delta.baseline.toFixed(2)}${delta.unit} | ${delta.best.toFixed(2)}${delta.unit} | ${sign}${difference.toFixed(2)}${delta.unit}（${comparison}） |`);
  }
  lines.push("", "## 过程指标", "");
  const m = report.metrics;
  lines.push(`- 缓存：输入 ${m.inputTokens} tokens，命中缓存 ${m.cachedTokens} tokens，命中率 ${(m.cacheHitRate * 100).toFixed(2)}%。`);
  lines.push(`- 记忆：专项样本 ${m.memorySamples} 个，召回率 ${(m.memoryRecallRate * 100).toFixed(1)}%，read_memory 调用 ${m.memoryToolCalls} 次。`);
  lines.push(`- 压缩：专项样本 ${m.compactionSamples} 个，触发 ${m.compactionTriggered} 次，平均节省 ${(m.compactionSavingsRate * 100).toFixed(1)}%，事实保留通过率 ${(m.compactionPassRate * 100).toFixed(1)}%。`);
  lines.push(`- 分派：复杂专项样本 ${m.dispatchSamples} 个，分派使用率 ${(m.dispatchUseRate * 100).toFixed(1)}%，使用后成功率 ${(m.dispatchSuccessRate * 100).toFixed(1)}%。`);
  lines.push(`- 工具：平均调用 ${m.avgToolCalls.toFixed(2)} 次/样本，工具错误率 ${(m.toolErrorRate * 100).toFixed(1)}%。`);
  lines.push(`- 下一步提示可执行性：${(m.nextStepScore * 100).toFixed(1)}%。`);
  lines.push("", "## 自动优化轨迹", "");
  const recentLogs = state.optimizationLog.slice(-8);
  if (!recentLogs.length) lines.push("- 暂无优化事件");
  for (const event of recentLogs) {
    lines.push(`- 第 ${event.cycle} 轮：${event.action}；${event.reason}`);
  }
  lines.push("", "## 代码修正循环", "");
  const codeChanges = state.codeChanges || [];
  if (!codeChanges.length) {
    lines.push("- 尚未产生代码修正（需要至少 6 个样本的变体结果，或最优策略与当前代码一致）");
  } else {
    lines.push(`- 已按每轮会话结果自动修正运行策略代码 ${codeChanges.length} 次；目标文件：\`${STRATEGY_BACKEND_FILE}\` 与 \`${STRATEGY_FRONTEND_FILE}\`。`);
    for (const event of codeChanges.slice(-12)) {
      lines.push(`- 第 ${event.cycle} 轮：${event.analysis.replace(/；按结果自动修正运行策略代码。$/, "")}；修正：${event.changes.join("；")}（${event.verified ? "已验证" : "待验证"}）`);
    }
  }
  lines.push("", "## 结论与建议", "");
  for (const item of report.recommendations) lines.push(`- ${item}`);
  const variantLines = state.variantStats.map((item) => {
    if (item.totals.samples === 0) {
      return `| ${item.variant.name} | 0 | 待验证 | 待验证 | 待验证 | 待验证 |`;
    }
    const stats = summarizeTotals(item.totals);
    return `| ${item.variant.name} | ${item.totals.samples} | ${(stats.passRate * 100).toFixed(1)}% | ${(stats.cacheHitRate * 100).toFixed(1)}% | ${(stats.avgDurationMs / 1000).toFixed(1)}s | ${(item.objective * 100).toFixed(1)} |`;
  });
  lines.push("", "## 变体评分", "", "| 变体 | 样本 | 通过率 | 缓存命中 | 平均耗时 | 目标分 |", "| --- | ---: | ---: | ---: | ---: | ---: |", ...variantLines);
  return lines.join("\n");
}

// 将落盘状态转换为前端快照：运行中的外部 runner 通过锁文件进程号判断是否仍存活。
export function buildTrainingSnapshot(state: TrainingState, directory: string, lock: LockInfo | null, now: number): TrainingSnapshot {
  const running = state.status === "running";
  const lockAlive = Boolean(lock && isProcessAlive(lock.pid));
  const finishedAt = state.finishedAt || (running ? now : 0);
  const elapsedMs = state.startedAt ? Math.max(0, (running ? now : finishedAt || state.updatedAt) - state.startedAt) : 0;
  const remainingMs = running && state.deadlineAt ? Math.max(0, state.deadlineAt - now) : 0;
  const metrics = summarizeTotals(state.totals);
  const variants = [...state.variantStats].sort((left, right) => {
    if ((left.totals.samples > 0) !== (right.totals.samples > 0)) return left.totals.samples > 0 ? -1 : 1;
    return right.objective - left.objective;
  });
  const best = variants.find((item) => item.variant.id === state.bestVariantId) || variants.find((item) => item.totals.samples > 0);
  const stage = state.status === "idle"
    ? "尚未开始"
    : state.status === "completed"
      ? "训练完成"
      : state.status === "stopped"
        ? "已停止"
        : state.status === "failed"
          ? "训练失败"
          : state.currentTaskTitle
            ? `第 ${state.cycle} 轮 · ${state.currentVariantName || "变体"} · ${state.currentTaskTitle}`
            : "准备下一轮样本";
  return {
    enabled: true,
    status: state.status,
    directory,
    runId: state.runId,
    modelLabel: state.modelLabel,
    providerName: state.providerName,
    durationHours: state.durationHours,
    maxSamples: state.maxSamples,
    startedAt: state.startedAt,
    updatedAt: state.updatedAt,
    deadlineAt: state.deadlineAt,
    finishedAt: state.finishedAt,
    finishedReason: state.finishedReason,
    lastError: state.lastError,
    elapsedMs,
    remainingMs,
    runnerAlive: running && lockAlive,
    runnerPid: lock?.pid,
    stage,
    cycle: state.cycle,
    currentVariantId: state.currentVariantId,
    currentVariantName: state.currentVariantName,
    currentTaskId: state.currentTaskId,
    currentTaskTitle: state.currentTaskTitle,
    progress: {
      samples: state.totals.samples,
      passed: state.totals.passed,
      failed: state.totals.failed,
      errors: state.totals.errors,
      passRate: metrics.passRate,
      cycles: state.cycles.length,
      maxSamples: state.maxSamples,
    },
    metrics,
    variants,
    bestVariantId: best?.variant.id,
    bestVariant: best?.variant,
    optimizationLog: state.optimizationLog,
    autoFixCode: state.autoFixCode !== false,
    codeChanges: state.codeChanges || [],
    appliedProfile: state.appliedProfile,
    strategyFiles: [STRATEGY_BACKEND_FILE, STRATEGY_FRONTEND_FILE],
    recentSamples: state.recentSamples,
    cycles: state.cycles,
    tasks: listTrainingTasksSummary(),
    report: state.report,
    runHistory: state.runHistory,
  };
}

function isProcessAlive(pid: number) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

// 判断当前是否为开发环境：生产环境明确禁用，开发启动脚本或 NODE_ENV=development 才启用。
export function isTrainingDevEnabled(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV === "production") return false;
  return env.CHAT_DEV_STORAGE === "1" || env.NODE_ENV === "development";
}

// 解析训练数据目录：默认位于项目根目录 .training-data，不触碰真实 .chat-data；可用环境变量覆盖。
export function resolveTrainingDirectory(env: NodeJS.ProcessEnv = process.env) {
  return path.resolve(env.TRAINING_DATA_DIRECTORY || path.join(process.cwd(), ".training-data"));
}
