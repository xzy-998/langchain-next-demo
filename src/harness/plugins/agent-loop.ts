import { AIMessage, BaseMessage, ToolMessage } from "@langchain/core/messages";
import { randomUUID } from "node:crypto";
import { isAbortError, throwIfAborted } from "../abort";
import type { Plugin } from "../kernel";
import { accumulateToolCallChunks, createHistoryMessages, extractStreamDelta, extractUsage, parseJsonObject } from "../stream";
import type { LoopInput, MemoryPayload, PlanStep, StreamEvent, TokenUsage } from "../types";
import { createImageBatches, createUserMessage, getImageRequestError, isDeepseekOcrModel } from "../vision";
import { ModelTimeoutError, type LlmFactory } from "./llm";
import type { HookRunner } from "./hooks";
import type { SkillRegistry } from "./skills";
import type { SystemPrompt } from "./system-prompt";
import type { ApprovalGate } from "./approvals";
import { toSchema, type ToolRegistry } from "./tools";
import { approvalFingerprint, isMutatingWorkspaceTool, isPlanBlockedTool, isSimpleShellCommand, stripAgentCreditsFromGitCommand, workspaceToolPolicy, type WorkspaceService } from "./workspace";

// 长期记忆按需读取工具：消息尾部只注入记忆索引（id、分类、摘要），完整内容由模型按 id 调用本工具读取。
export const MEMORY_TOOL_NAME = "read_memory";

// 同轮可安全并行的只读工具：没有文件写入、进程消费或外部交互副作用。
const CONCURRENT_SAFE_TOOLS = new Set(["read_file", "list_files", "git_diff", MEMORY_TOOL_NAME, "read_subtask_output"]);

// 判断同一模型回复里的多个工具调用能否并行：全部为允许档只读工具，且没有工具级钩子参与顺序语义。
function canRunToolsConcurrently(
  calls: Array<{ name: string; args: Record<string, unknown> }>,
  options: { input: LoopInput; workspace?: WorkspaceService; hooks?: HookRunner },
) {
  if (calls.length < 2) return false;
  if (options.hooks?.hasToolHooks?.()) return false;
  return calls.every((call) => {
    if (!CONCURRENT_SAFE_TOOLS.has(call.name)) return false;
    if (options.input.allowedTools && !options.input.allowedTools.includes(call.name)) return false;
    if (options.input.mode === "plan" && isPlanBlockedTool(call.name)) return false;
    return workspaceToolPolicy(call.name, options.input.permission, Boolean(options.workspace?.available)) === "allow";
  });
}

type LocalTool = {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description?: string; required?: boolean }>;
  execute: (args: Record<string, unknown>) => unknown;
};

// read_memory 本回合是否可达：有工具可用，且角色工具白名单未排除它。
function memoryReachableFor(input: LoopInput, allowTools: boolean) {
  return allowTools && (!input.allowedTools || input.allowedTools.includes(MEMORY_TOOL_NAME));
}

// 全量注入记忆的 token 预算：预算内直接注入完整记忆，避免索引与 read_memory 往返；超出预算改用索引按需读取。
export const FULL_MEMORY_TOKEN_BUDGET = 6000;

// 粗估记忆集合的 token 规模：中日韩字符按约一字一 token，其余字符按约四字符一 token，另加每条固定开销。
export function estimateMemoryTokens(items: MemoryPayload[]) {
  let total = 0;
  for (const item of items) {
    const text = `${item.description || ""}\n${item.content || ""}`;
    const cjk = (text.match(/[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/g) || []).length;
    total += Math.ceil(cjk * 1.1 + (text.length - cjk) / 4) + 12;
  }
  return total;
}

// 过滤出内容有效的记忆条目；无 id 的条目按序补确定性 id，并按 id 稳定排序以保持请求前缀一致、提升缓存命中。
function validMemories(input: LoopInput): MemoryPayload[] {
  return (input.memories || [])
    .filter((item) => Boolean(item && typeof item.content === "string" && item.content.trim()))
    .map((item, index) => (item.id ? item : { ...item, id: `m${index + 1}` }))
    .sort((left, right) => (left.id || "").localeCompare(right.id || "", undefined, { numeric: true }));
}

// 记忆注入文本：索引层只带摘要（正文按需读取），无工具回合全量注入（与旧行为一致）。
function buildMemoryExtra(items: MemoryPayload[], indexOnly: boolean) {
  if (!items.length) return "";
  if (indexOnly) {
    return [
      "以下是跨会话保留的长期记忆索引（id、分类与一句话摘要）。与当前任务相关且索引信息不足时，按 id 调用 read_memory 工具读取完整内容；不要凭摘要臆测细节，也不要复述本段：",
      ...items.map((item) => `- [${item.id || ""}] ${item.type || "project"}: ${item.description || item.content}`),
    ].join("\n");
  }
  return [
    "以下是跨会话保留的长期记忆（用户明确要求或确认过的偏好、约定与背景）。回答时主动运用，不要复述本段内容：",
    ...items.map((item) => `- ${item.type ? `${item.type}: ` : ""}${item.content}`),
  ].join("\n");
}

// 中断续接提示：把前端整理的真实进度附加到当前用户消息尾部，要求模型复用已完成结果并从中断点继续。
function buildResumeExtra(context: string) {
  const trimmed = context.trim().slice(0, 30000);
  if (!trimmed) return "";
  return [
    "【中断续接上下文】",
    "上一回合因连接中断或用户暂停尚未完成。以下是中断前已经真实发生的工作进度与执行结果，请在此基础上继续完成原始任务：",
    trimmed,
    "续接要求：",
    "1. 先对照进度判断当前停在哪一步，直接从该步骤继续，不要从头重做整个任务。",
    "2. 已完成且有结果的工具调用直接复用结果，不要重复执行相同操作（尤其是写入、编辑、命令、删除等有副作用的操作）；对状态为已中断或未完成的步骤，先确认现场状态再继续。",
    "3. 已输出给用户的文字不要重复，只补写剩余内容；如果当前应继续执行步骤而不是输出文字，请直接调用所需工具。",
    "4. 不要复述本段续接上下文。",
  ].join("\n");
}

// 子智能体结果上下文：前置分派完成后由主回合直接依据已执行的子任务产出整合最终答案。
function buildSubtaskExtra(context: string) {
  const trimmed = context.trim().slice(0, 30000);
  if (!trimmed) return "";
  return [
    "【子智能体执行结果】",
    "以下子任务已由子智能体实际执行，请直接依据这些状态与产出整合最终答案，不要重复执行子任务已经完成的工作或再次分派：",
    trimmed,
    "整合要求：",
    "1. 结论先行、分点说明；明确列出失败或未执行的部分及原因，未执行的动作不要声称已完成。",
    "2. 长产出只提供开头摘录时，需要细节可用 read_subtask_output 按 id 读取完整产出；不要复述本段内部调度信息。",
  ].join("\n");
}

// 按请求的记忆集合构造 read_memory 局部工具实例（注册表是全局的，记忆按请求传入，不能进全局表）。
function createMemoryTool(items: MemoryPayload[]): LocalTool {
  return {
    name: MEMORY_TOOL_NAME,
    description: "读取长期记忆的完整内容。消息尾部只附带记忆索引（id、分类、一句话摘要）；当某条记忆与本任务相关且索引信息不足以完成任务时，按 id 调用本工具读取完整内容。",
    parameters: {
      ids: { type: "array", required: true, description: "要读取的记忆条目 id 数组（来自记忆索引）" },
    },
    execute(args) {
      const ids = Array.isArray(args.ids) ? args.ids.filter((value): value is string => typeof value === "string" && Boolean(value.trim())) : [];
      if (!ids.length) return { error: "ids 必须是非空字符串数组。" };
      const entries: Array<Record<string, unknown>> = [];
      const missing: string[] = [];
      for (const id of ids) {
        const item = items.find((entry) => entry.id === id);
        if (item) entries.push({ id: item.id, type: item.type || "project", description: item.description || "", content: item.content });
        else missing.push(id);
      }
      return { entries, ...(missing.length ? { missing } : {}) };
    },
  };
}

// 局部工具执行：与注册表 execute 相同的防护（中止重抛、异常转错误 JSON）。
async function executeLocalTool(tool: LocalTool, args: Record<string, unknown>, signal?: AbortSignal) {
  try {
    throwIfAborted(signal);
    const result = tool.execute(args);
    throwIfAborted(signal);
    return typeof result === "string" ? result : JSON.stringify(result);
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) throw error;
    return JSON.stringify({ error: error instanceof Error ? error.message : "工具执行失败" });
  }
}

// usage 累计整回合各次模型调用；contextTokens 记录最近一次调用的输入与输出总量，反映当前上下文占用。
type TurnProgress = { answer: string; usage?: TokenUsage; contextTokens?: number };

export type AgentLoop = {
  run: (input: LoopInput, signal?: AbortSignal) => AsyncGenerator<StreamEvent>;
};

export const agentLoopPlugin: Plugin = {
  name: "agent-loop",
  description: "默认 Agent 循环：流式输出、工具调用、计划更新",
  kind: "core",
  required: true,
  inject: ["llm", "tools", "systemPrompt"],
  apply(ctx) {
    const llm = ctx.get<LlmFactory>("llm");
    const tools = ctx.get<ToolRegistry>("tools");
    const systemPrompt = ctx.get<SystemPrompt>("systemPrompt");
    const skills = ctx.tryGet<SkillRegistry>("skills");
    const workspace = ctx.tryGet<WorkspaceService>("workspace");
    const approvals = ctx.tryGet<ApprovalGate>("approvals");
    const hooks = ctx.tryGet<HookRunner>("hooks");

    const service: AgentLoop = {
      // 执行当前回合，并保留中断前已发送的文本与用量。
      async *run(input, signal) {
        const threadId = input.threadId || "thread";
        const turnId = input.turnId || `${Date.now()}`;
        const imageError = getImageRequestError(input);
        if (imageError) {
          yield { type: "error", data: { error: imageError } };
          return;
        }
        if (!input.message.trim() && !input.images?.length) {
          yield { type: "error", data: { error: "请输入问题或添加图片" } };
          return;
        }


        // 技能与记忆只影响当前回合，追加到最后一条用户消息而不是 system：system 逐字节稳定，
        // 供应商前缀缓存不会因为某回合用了技能或记忆增删而整段失效。
        const skillExtra = skills?.promptFor(input.message.match(/\$[a-z0-9-]+/gi) || []) || "";
        // 记忆注入分两层：有 read_memory 工具的回合只注入索引（id+分类+摘要），完整内容按需读取；
        // 无工具或白名单不含 read_memory 的回合（聊天模式、DeepSeek OCR、research 子任务）全量注入。
        const allowTools = (input.mode || "chat") !== "chat" && !isDeepseekOcrModel(input.model);
        // 记忆注入策略：未显式指定时采用自适应——工具可达且记忆 token 在预算内直接全量注入（零工具往返、稳定前缀），
        // 超出预算或仅允许索引时退回索引 + read_memory；无工具回合无法按需读取，始终全量注入。
        const memoryItems = validMemories(input);
        const memoryReachable = memoryReachableFor(input, allowTools);
        const memoryIndexOnly = input.memoryMode === "index"
          || (input.memoryMode === undefined && memoryReachable && estimateMemoryTokens(memoryItems) > FULL_MEMORY_TOKEN_BUDGET);
        const memoryExtra = input.memoryMode === "off" ? "" : buildMemoryExtra(memoryItems, memoryIndexOnly);
        // 工作目录也放消息尾部：模型始终知道相对路径的基准目录，system 保持稳定。
        const workspaceLine = workspace?.available ? `当前工作目录：${workspace.cwd}。read_file、write_file、list_files 的路径相对该目录解析，run_command 与 git 命令在该目录执行。run_process_background 可后台启动长驻服务（如 dev server），配合 browser_navigate 等内置浏览器工具实际访问页面验证；跟踪输出用 process_output，验证完用 process_stop 收尾。` : "";
        // 回合开始取走上一回合结束后退出的后台进程事件：模型无需轮询 process_output，下次回合自动获知退出与输出尾部。
        const backgroundNote = workspace?.available ? workspace.drainBackgroundEvents() : "";
        const resumeExtra = input.resumeContext ? buildResumeExtra(input.resumeContext) : "";
        const subtaskExtra = input.subtaskContext ? buildSubtaskExtra(input.subtaskContext) : "";
        const tailExtra = [skillExtra, workspaceLine, backgroundNote, memoryExtra, resumeExtra, subtaskExtra].filter(Boolean).join("\n\n");
        const system = systemPrompt.build({
          mode: input.mode,
          personality: input.personality,
          goal: input.goal,
          compactedSummary: input.compactedSummary,
          extra: input.roleInstruction ? [input.roleInstruction] : [],
        });
        const history = createHistoryMessages(input.history);
        const batches = createImageBatches(input);
        const progress: TurnProgress = { answer: "" };

        try {
          for (const [index, batch] of batches.entries()) {
            throwIfAborted(signal);
            const prefix = batches.length > 1 ? `图片 ${index + 1}：\n` : "";
            if (prefix) {
              const delta = index === 0 ? prefix : `\n\n${prefix}`;
              progress.answer += delta;
              yield { type: "message", data: { delta } };
            }
            yield* runTurn(llm, tools, {
              input,
              messages: [...system, ...history, createUserMessage(batch, tailExtra)],
              signal,
              turnId,
              allowTools,
              memoryIndexOnly,
              workspace,
              approvals,
              hooks,
              progress,
            });
          }
          const { usage, contextTokens } = progress;
          const answer = progress.answer || "模型没有返回内容";
          if (usage) yield { type: "usage", data: usage };
          // 回合结束钩子（onTurnEnd）在最终事件前触发；子任务回合（turnId 带 -sub-）由钩子侧跳过。
          if (hooks) await hooks.runTurnEnd({ threadId, turnId, status: "done" });
          yield { type: "done", data: { answer, usage, ...(contextTokens !== undefined ? { contextTokens } : {}) } };
        } catch (error) {
          // 只把用户主动中止（signal 已置位）上报为 interrupted；上游伪中止（AbortError 名但
          // signal 健康，多为连接中断）落 error 分支，把真实错误交给用户而不是误导为已中断。
          if (signal?.aborted) {
            const { answer, usage, contextTokens } = progress;
            if (hooks) await hooks.runTurnEnd({ threadId, turnId, status: "interrupted" });
            yield { type: "interrupted", data: { answer, usage, ...(contextTokens !== undefined ? { contextTokens } : {}) } };
            return;
          }
          const message = error instanceof ModelTimeoutError
            ? "模型响应超时，请检查网络、Base URL 和模型配置后重试"
            : "模型请求失败，请检查 Base URL、模型名、Key 和网络配置";
          // 原始错误落到服务端日志：用户只看到固定文案，排障需要上游真实状态码与报文。
          console.error("[agent-loop] 模型回合失败：", error);
          if (hooks) await hooks.runTurnEnd({ threadId, turnId, status: "error" });
          yield { type: "error", data: { error: message } };
        }
      },
    };
    ctx.provide("agentLoop", service);
  },
};

// 流式执行工具轮次，在共享进度中累计文本与各次请求的真实用量。
async function* runTurn(
  llm: LlmFactory,
  tools: ToolRegistry,
  options: {
    input: LoopInput;
    messages: BaseMessage[];
    signal?: AbortSignal;
    turnId: string;
    allowTools: boolean;
    memoryIndexOnly: boolean;
    workspace?: WorkspaceService;
    approvals?: ApprovalGate;
    hooks?: HookRunner;
    progress: TurnProgress;
  },
): AsyncGenerator<StreamEvent, void> {
  // read_memory 为局部工具：记忆集合按请求传入，全局注册表放不了（并发请求会互相串数据），
  // 因此每回合按需构造，schema 与注册表同形地并入本轮绑定，执行入口在本文件。
  const localTools = options.memoryIndexOnly && memoryReachableFor(options.input, options.allowTools) && validMemories(options.input).length
    ? new Map([[MEMORY_TOOL_NAME, createMemoryTool(validMemories(options.input))]])
    : new Map<string, LocalTool>();
  const registrySchemas = options.allowTools ? tools.schemas() : [];
  // 计划模式：变更类工具不绑定给模型（避免模型反复尝试被拦调用），执行侧拦截仍保留作纵深防御。
  const schemas = [...registrySchemas, ...[...localTools.values()].map(toSchema)]
    .filter((schema) => !options.input.allowedTools || options.input.allowedTools.includes(schema.function.name))
    .filter((schema) => !(options.input.mode === "plan" && isPlanBlockedTool(schema.function.name)));
  let model = llm.create(options.input);
  if (schemas.length && model.bindTools) model = model.bindTools(schemas);
  const messages = [...options.messages];

  // 工具轮次不设上限：持续执行直到模型不再调用工具或用户中止。
  let round = 0;
  for (;;) {
    throwIfAborted(options.signal);
    round += 1;
    yield { type: "progress", data: { phase: "model", round } };
    let usage: TokenUsage | undefined;
    let reasoning = "";
    let text = "";
    let reasoningAnnounced = false;
    let answerAnnounced = false;
    const pendingCalls: Array<{ id: string; name: string; args: string }> = [];
    const stream = await model.stream(messages, { signal: options.signal });
    for await (const raw of stream) {
      throwIfAborted(options.signal);
      const chunk = raw as {
        content?: unknown;
        additional_kwargs?: Record<string, unknown>;
        usage_metadata?: Record<string, unknown>;
        tool_call_chunks?: Array<{ index?: number; id?: string; name?: string; args?: string }>;
        tool_calls?: Array<{ id?: string; name?: string; args?: unknown }>;
      };
      const delta = extractStreamDelta(chunk);
      if (delta.reasoning) {
        if (!reasoningAnnounced) {
          reasoningAnnounced = true;
          yield { type: "progress", data: { phase: "reasoning", round } };
        }
        reasoning += delta.reasoning;
        yield { type: "reasoning", data: { delta: delta.reasoning } };
      }
      if (delta.text) {
        if (!answerAnnounced) {
          answerAnnounced = true;
          yield { type: "progress", data: { phase: "answering", round } };
        }
        text += delta.text;
        options.progress.answer += delta.text;
        yield { type: "message", data: { delta: delta.text } };
      }
      accumulateToolCallChunks(pendingCalls, chunk);
      const nextUsage = extractUsage(chunk);
      if (nextUsage) {
        const total = options.progress.usage || { input: 0, cached: 0, output: 0, reasoning: 0 };
        for (const key of ["input", "cached", "output", "reasoning"] as const) {
          total[key] += nextUsage[key] - (usage?.[key] || 0);
        }
        options.progress.usage = total;
        options.progress.contextTokens = Math.max(0, (nextUsage.input || 0) + (nextUsage.output || 0));
        usage = nextUsage;
      }
    }

    const calls = pendingCalls.filter((item) => item.name);
    if (!calls.length) {
      return;
    }

    messages.push(new AIMessage({
      content: text,
      additional_kwargs: reasoning ? { reasoning_content: reasoning } : {},
      tool_calls: calls.map((call) => ({
        id: call.id || `call-${call.name}`,
        name: call.name,
        args: parseJsonObject(call.args),
        type: "tool_call",
      })),
    }));

    // 同一回复里全部为只读安全工具时并行执行，缩短多文件阅读/检索的总等待；结果按原调用顺序回填。
    const parsedCalls = calls.map((call) => ({ callId: call.id || `call-${call.name}`, name: call.name, args: parseJsonObject(call.args) }));
    if (canRunToolsConcurrently(parsedCalls, options)) {
      const total = parsedCalls.length;
      yield { type: "progress", data: { phase: "parallel", round, toolTotal: total, tools: parsedCalls.map((call) => call.name), parallel: true } };
      const prepared = parsedCalls.map((call) => ({ ...call, id: randomUUID() }));
      for (const call of prepared) {
        yield { type: "tool", data: { id: call.id, name: call.name, status: "running", detail: call.args } };
      }
      const results = await Promise.all(prepared.map((call) => {
        const localTool = localTools.get(call.name);
        return localTool
          ? executeLocalTool(localTool, call.args, options.signal)
          : tools.execute(call.name, call.args, { signal: options.signal });
      }));
      for (let index = 0; index < prepared.length; index += 1) {
        const call = prepared[index];
        const result = results[index];
        const status = toolStatusFromResult(result);
        yield { type: "tool", data: { id: call.id, name: call.name, status, detail: { args: call.args, result } } };
        messages.push(new ToolMessage({ content: result, tool_call_id: call.callId }));
      }
      continue;
    }

    for (const [callIndex, call] of calls.entries()) {
      throwIfAborted(options.signal);
      const callId = call.id || `call-${call.name}`;
      const toolIndex = callIndex + 1;
      const toolTotal = calls.length;
      // 审批与界面使用独立标识，避免并行回合复用模型调用标识时互相覆盖。
      const id = randomUUID();
      const args = parseJsonObject(call.args);
      // 角色工具权限必须在执行入口校验，防止模型返回未声明的工具调用。
      if (options.input.allowedTools && !options.input.allowedTools.includes(call.name)) {
        const message = "当前角色没有此工具权限，已跳过执行。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      // 计划模式硬约束：全部变更通道直接拒绝（压过权限档与审批白名单），只放行读取类调研工具。
      if (options.input.mode === "plan" && isPlanBlockedTool(call.name)) {
        const message = "计划模式下不能执行修改操作（写文件、命令、git 变更、后台进程、MCP、任务分派、浏览器操作）。请先产出计划，由用户批准后切换到执行模式。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      const policy = workspaceToolPolicy(call.name, options.input.permission, Boolean(options.workspace?.available));
      if (policy === "unavailable") {
        const message = options.workspace?.hint || "工作区未接入，已跳过执行。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      if (policy === "confirm") {
        // 「本项目总是允许」白名单命中且是简单命令（无 shell 链接/重定向/替换）时直接放行；
        // 拼接载荷（`status && curl …`、`npm exec …` 组合）不在白名单覆盖范围，仍走逐次确认。
        const fingerprint = approvalFingerprint(call.name, args);
        const simple = !isMutatingWorkspaceTool(call.name) || isSimpleShellCommand(String(args.command || ""));
        if (options.approvals?.isAlwaysAllowed(fingerprint) && simple) {
          // 白名单放行落穿到执行。
        } else if (!options.approvals) {
          const message = "当前为请求确认权限，已跳过执行。请将权限改为 automatic 或 full。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          continue;
        } else {
        // 先注册等待项，再通知前端，避免立即批准时找不到操作。
        const approval = options.approvals.wait(id, options.signal, approvalFingerprint(call.name, args));
        void approval.catch(() => {});
        yield { type: "tool", data: { id, name: call.name, status: "pending", detail: { message: "等待确认后执行。", args } } };
        yield { type: "progress", data: { phase: "approval", round, tool: call.name, toolIndex, toolTotal } };
        let allowed = false;
        try {
          allowed = await approval;
        } catch (error) {
          const message = "已中断。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          throw error;
        }
        if (!allowed) {
          const message = "用户已跳过该操作，或等待确认超时。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          continue;
        }
        }
      }
      yield { type: "progress", data: { phase: "tool", round, tool: call.name, toolIndex, toolTotal } };
      yield { type: "tool", data: { id, name: call.name, status: "running", detail: args } };
      // 用户钩子拦截：beforeTool 配置的命令非零退出时跳过执行，输出作为拦截理由交回模型。
      const hookVerdict = options.hooks
        ? await options.hooks.runBeforeTool({ threadId: options.input.threadId || "thread", turnId: options.turnId, tool: call.name, args })
        : {};
      if (hookVerdict.blocked) {
        const message = hookVerdict.message || "工具调用被用户钩子拦截。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      // 提交/合并信息在执行前剥离 AI 署名尾注（Co-Authored-By/Generated with）；设置显式传 false 时关闭。
      if (call.name === "git_command" && options.input.stripAgentCredits !== false) {
        const cleaned = stripAgentCreditsFromGitCommand(String(args.command || ""));
        if (cleaned.stripped.length) args.command = cleaned.command;
      }
      const localTool = localTools.get(call.name);
      const result = localTool
        ? await executeLocalTool(localTool, args, options.signal)
        : await tools.execute(call.name, args, { signal: options.signal });
      const status = toolStatusFromResult(result);
      yield { type: "tool", data: { id, name: call.name, status, detail: { args, result } } };
      // afterTool 钩子仅通知不拦截；失败（异常）不影响回合。
      if (options.hooks) {
        try {
          await options.hooks.runAfterTool({ threadId: options.input.threadId || "thread", turnId: options.turnId, tool: call.name, ok: status !== "error" });
        } catch { /* 钩子异常不影响回合 */ }
      }
      if (call.name === "update_plan") {
        const parsed = parseJsonObject(result);
        const steps = Array.isArray(parsed.steps) ? parsed.steps as PlanStep[] : [];
        if (steps.length) yield { type: "plan", data: { steps, explanation: String(parsed.explanation || args.explanation || "") } };
      }
      messages.push(new ToolMessage({ content: result, tool_call_id: callId }));
    }
  }
}

// 解析工具执行结果，转换为前端需要的完成、阻断或错误状态。
function toolStatusFromResult(result: string): "completed" | "blocked" | "error" {
  if (result.includes("工作区未接入") || result.includes("已跳过") || result.includes("用户已跳过")) return "blocked";
  try {
    const parsed = JSON.parse(result) as { blocked?: boolean; error?: unknown };
    if (parsed && typeof parsed === "object") {
      if (parsed.blocked) return "blocked";
      if (parsed.error) return "error";
    }
  } catch {
    /* text result */
  }
  return "completed";
}
