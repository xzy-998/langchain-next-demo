import { BadGatewayException, BadRequestException, Injectable } from "@nestjs/common";
import { mkdirSync, readFileSync, renameSync, statSync, truncateSync, unlinkSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { createHarness, type HarnessContext } from "../harness/kernel";
import { backendProfile } from "../harness/profile";
import { createChatGraph, normalizeBaseUrl, type LlmFactory } from "../harness/plugins/llm";
import { FULL_MEMORY_TOKEN_BUDGET, estimateMemoryTokens, type AgentLoop } from "../harness/plugins/agent-loop";
import { OPTIMIZED_STRATEGY, withGuidance } from "../harness/strategy-profile";
import type { LoopInput, MemoryPayload } from "../harness/types";
import type { CompactService } from "../harness/plugins/compact";
import type { StreamEvent } from "../harness/types";
import { createHistoryMessages } from "../harness/stream";
import { createImageBatches, createUserMessage, getImageRequestError } from "../harness/vision";
import type { ApprovalGate } from "../harness/plugins/approvals";
import { createWorkspaceService, type WorkspaceService } from "../harness/plugins/workspace";
import { ChatRequestDto, CompactRequestDto } from "./dto/chat-request.dto";
import { WorkspaceRollbackDto } from "../workspaces/workspace-request.dto";
import { runDispatch, dispatchToolDefinition, readSubtaskToolDefinition, type DispatchEvent } from "./dispatch-runner";
import { createDispatchPlanner } from "./dispatch-planner";
import type { ToolRegistry } from "../harness/plugins/tools";
import { ModelTestRequestDto, ModelsRequestDto } from "./dto/models-request.dto";
import { runWorkflow, validateWorkflow } from "../workflows/workflow-runner";
import type { WorkflowRequest, WorkflowEvent } from "../workflows/workflow-types";
import { GitWorkspaceManager } from "../workspaces/git-workspaces";
import { abortError } from "../harness/abort";
import { createWorkspaceHarness } from "../workspaces/workspace-host";
import type { BranchWorkspaceTarget, WorkspaceDiffArea, WorkspaceIndexAction } from "../workspaces/workspace-types";
import { listWorkspaceChanges, readWorkspaceFileDiff, updateWorkspaceIndex } from "../workspaces/workspace-review";
import { readWorkspaceComparison, readWorkspaceComparisonFile } from "../workspaces/workspace-comparison";


@Injectable()
export class ChatService {
  private readonly ctx: HarnessContext;
  private readonly workspaces = new GitWorkspaceManager();
  // 进行中的聊天回合计数：切换工作区必须等所有回合结束，避免同回合工具换目录执行。
  private activeTurns = 0;
  // work 子任务的全局写闸门：分派回合的写类子任务跨回合、跨会话串行执行。
  private workGate: Promise<void> = Promise.resolve();

  constructor() {
    this.ctx = createHarness(backendProfile);
    this.restoreApprovalAllowlist();
  }

  // 运行数据目录与 Electron 主进程保持一致，清理接口只触碰明确文件。
  private dataDirectory() {
    return path.resolve(process.env.CHAT_DATA_DIRECTORY || ".chat-data");
  }

  private approvalAllowlistFile() {
    return path.join(this.dataDirectory(), "approval-allowlist.json");
  }

  private serviceLogFile() {
    return path.join(this.dataDirectory(), "service.log");
  }

  // 「本项目总是允许」白名单持久化在 .chat-data/approval-allowlist.json，按工作区目录分组；
  // 启动时只把当前工作区分组恢复进审批门，切换工作区（setRoot）时重载。
  private restoreApprovalAllowlist() {
    const gate = this.ctx.get<ApprovalGate>("approvals");
    const cwd = this.ctx.get<WorkspaceService>("workspace").cwd;
    gate.addAlwaysAllowed(this.readApprovalAllowlist(cwd));
  }

  // 读指定工作区的白名单分组；文件缺失或损坏时返回空数组。
  private readApprovalAllowlist(cwd: string) {
    try {
      const raw = JSON.parse(readFileSync(this.approvalAllowlistFile(), "utf8")) as Record<string, unknown>;
      const items = raw[cwd];
      return Array.isArray(items) ? items.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  // 批准选「总是允许」时把操作指纹追加写入当前工作区分组；临时文件 + rename 保证原子性，
  // 损坏时按当前分组重建而非整份覆盖，避免抹掉其他工作区的白名单。
  private persistApprovalAlways(cwd: string, fingerprint: string) {
    try {
      const dir = this.dataDirectory();
      mkdirSync(dir, { recursive: true });
      const file = this.approvalAllowlistFile();
      const all = (() => {
        try {
          return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
        } catch {
          // 文件缺失或半截 JSON：保留其他分组无从谈起，按空对象重建（当前分组会重新写入）。
          return {} as Record<string, unknown>;
        }
      })();
      const items = Array.isArray(all[cwd]) ? (all[cwd] as unknown[]).filter((item): item is string => typeof item === "string") : [];
      if (!items.includes(fingerprint)) items.push(fingerprint);
      all[cwd] = items;
      const tmp = `${file}.tmp`;
      writeFileSync(tmp, JSON.stringify(all, null, 2), "utf8");
      renameSync(tmp, file);
    } catch {
      // 持久化失败仅影响重启后的记忆，本次会话白名单仍生效。
    }
  }

  // 统计持久化审批白名单的有效条目数与涉及工作区数，损坏文件按空统计处理。
  private approvalAllowlistSummary() {
    try {
      const raw = JSON.parse(readFileSync(this.approvalAllowlistFile(), "utf8")) as unknown;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { count: 0, workspaces: 0 };
      let count = 0;
      let workspaces = 0;
      for (const items of Object.values(raw as Record<string, unknown>)) {
        if (!Array.isArray(items)) continue;
        const valid = items.filter((item): item is string => typeof item === "string" && item.length > 0);
        if (valid.length) {
          count += valid.length;
          workspaces += 1;
        }
      }
      return { count, workspaces };
    } catch {
      return { count: 0, workspaces: 0 };
    }
  }

  // 读取单个运行数据文件大小；文件不存在或不是普通文件时按 0 处理。
  private fileSize(file: string) {
    try {
      const stat = statSync(file);
      return stat.isFile() ? stat.size : 0;
    } catch {
      return 0;
    }
  }

  // 返回设置页数据清理与设备存储所需的轻量统计，不扫描工作区或暴露用户文件内容。
  dataStorage() {
    const allowlist = this.approvalAllowlistSummary();
    const directory = this.dataDirectory();
    let log = { exists: false, sizeBytes: 0 };
    try {
      const stat = statSync(this.serviceLogFile());
      if (stat.isFile()) log = { exists: true, sizeBytes: stat.size };
    } catch {
      // 日志文件在未启动桌面服务时可能不存在，按空日志处理。
    }
    // 其他运行数据仅统计明确的本地配置与日志文件，不重复计入会话缓存或工作树副本。
    const otherBytes = [
      this.serviceLogFile(),
      this.approvalAllowlistFile(),
      path.join(directory, "automations.json"),
      path.join(directory, "automations.lock"),
      path.join(directory, "workspace-root.json"),
      path.join(directory, "secret.key"),
    ].reduce((sum, file) => sum + this.fileSize(file), 0);
    return {
      approvalAllowlist: { ...allowlist, sizeBytes: this.fileSize(this.approvalAllowlistFile()) },
      serviceLog: log,
      otherBytes,
      dataDirectory: directory,
    };
  }

  // 统计应用数据目录下托管的工作树副本，供设置页设备存储展示与清理。
  async worktreeStorage() {
    return this.workspaces.worktreeStorage();
  }

  // 逐个清理选中的工作树副本并返回每项结果和最新统计，非法标识与活动副本按单项失败返回。
  async removeWorktrees(input: { ids?: unknown }) {
    const requested = input?.ids;
    if (!Array.isArray(requested) || !requested.length) throw new BadRequestException("请选择要清理的工作树副本");
    if (requested.some((id) => typeof id !== "string")) throw new BadRequestException("工作树标识格式无效");
    const ids = [...new Set(requested as string[])];
    if (ids.length > 100) throw new BadRequestException("一次最多清理 100 个工作树副本");
    const results: Array<{ id: string; ok: boolean; removedBytes: number; message: string }> = [];
    for (const id of ids) {
      try {
        const removed = await this.workspaces.removeWorktree(id);
        results.push({ id, ok: true, removedBytes: removed.sizeBytes, message: removed.branch ? `已清理工作树副本 ${removed.branch}` : "已清理工作树副本" });
      } catch (error) {
        results.push({ id, ok: false, removedBytes: 0, message: error instanceof Error ? error.message : "清理工作树副本失败" });
      }
    }
    return { results, storage: await this.worktreeStorage() };
  }

  // 分项清理后端运行数据：仅接受明确白名单项，逐项返回清理结果和最新统计。
  cleanupData(input: { targets?: unknown }) {
    const requested = input?.targets;
    if (!Array.isArray(requested) || !requested.length) throw new BadRequestException("请选择要清理的数据项");
    if (requested.some((target) => typeof target !== "string")) throw new BadRequestException("数据清理项格式无效");
    const allowed = new Set(["approvals", "serviceLog"]);
    const targets = [...new Set(requested as string[])];
    if (targets.some((target) => !allowed.has(target))) throw new BadRequestException("包含不支持的数据清理项");
    const results: Array<{ target: string; ok: boolean; removed: number; message: string }> = [];
    for (const target of targets) {
      if (target === "approvals") {
        try {
          const summary = this.approvalAllowlistSummary();
          // 用 unlinkSync 而非 rmSync：Windows + 非 ASCII 数据目录下 Node 的 rmSync 会静默不删除文件。
          try {
            unlinkSync(this.approvalAllowlistFile());
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
          }
          this.ctx.get<ApprovalGate>("approvals").resetAlwaysAllowed();
          results.push({ target, ok: true, removed: summary.count, message: summary.count ? `已清除 ${summary.workspaces} 个工作区的 ${summary.count} 条白名单` : "审批白名单已为空" });
        } catch (error) {
          results.push({ target, ok: false, removed: 0, message: error instanceof Error ? error.message : "清理审批白名单失败" });
        }
        continue;
      }
      try {
        let removed = 0;
        const file = this.serviceLogFile();
        try {
          const stat = statSync(file);
          if (stat.isFile()) {
            removed = stat.size;
            if (removed > 0) truncateSync(file, 0);
          }
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        }
        results.push({ target, ok: true, removed, message: removed ? `已清空服务日志（释放 ${removed} 字节）` : "服务日志不存在或已为空" });
      } catch (error) {
        results.push({ target, ok: false, removed: 0, message: error instanceof Error ? error.message : "清理服务日志失败" });
      }
    }
    return { results, storage: this.dataStorage() };
  }

  // 切换工作区后重载审批白名单：清掉旧目录的指纹，注入新目录的分组。
  reloadApprovalAllowlist() {
    const gate = this.ctx.get<ApprovalGate>("approvals");
    gate.resetAlwaysAllowed();
    const cwd = this.ctx.get<WorkspaceService>("workspace").cwd;
    gate.addAlwaysAllowed(this.readApprovalAllowlist(cwd));
  }

  // 排队即占槽，授予时检查中止：等待期间被中断的等待者不把闸门握在手里，
  // 授予到达时直接放行下一个并拒绝本等待者，队列不断、也不会双写工作区。
  private acquireWorkGate(signal?: AbortSignal): Promise<() => void> {
    const previous = this.workGate;
    let release!: () => void;
    this.workGate = new Promise<void>((resolve) => { release = resolve; });
    return previous.then(() => {
      if (signal?.aborted) {
        release();
        throw abortError();
      }
      return release;
    });
  }

  // 分支任务使用独立宿主，避免全局工作目录变化使其他会话的文件和命令串用。
  async *streamWorkflow(body: WorkflowRequest, signal?: AbortSignal): AsyncGenerator<WorkflowEvent> {
    let context: HarnessContext | undefined;
    let release: (() => void) | undefined;
    try {
      const invalid = validateWorkflow(body);
      if (invalid) throw new Error(invalid);
      if (body.workspace) {
        const workspace = await this.workspaces.prepare(body.workspace, signal);
        release = this.workspaces.acquire(workspace.cwd);
        context = createWorkspaceHarness(this.ctx, workspace.cwd);
        yield { type: "workspace", data: workspace };
      }
      yield* runWorkflow((context || this.ctx).get<AgentLoop>("agentLoop"), body, signal);
    } catch (error) {
      yield { type: "workflow", data: { status: signal?.aborted ? "interrupted" : "failed", repairRound: 0, error: error instanceof Error ? error.message : "协作工作区准备失败" } };
    } finally {
      context?.dispose();
      release?.();
    }
  }

  // 分支列表显示已有占用，不触发 fetch、创建分支或目录切换。
  async repositoryBranches(repositoryPath: string) {
    try { return await this.workspaces.branches(repositoryPath); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取分支失败"); }
  }

  // 用户确认目标后准备托管目录，已有工作区只校验，不自动恢复或覆盖文件。
  async prepareBranchWorkspace(target: BranchWorkspaceTarget) {
    try { return await this.workspaces.prepare(target); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "准备工作区失败"); }
  }

  // 手动 Git 入口执行完整参数，共用工作区占用锁并保留实际非零退出码。
  async runBranchGit(target: BranchWorkspaceTarget, command: string, signal?: AbortSignal) {
    let release: (() => void) | undefined;
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      release = this.workspaces.acquire(workspace.cwd);
      return { ...await createWorkspaceService(workspace.cwd).gitCommand(command, signal), workspace };
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Git 命令执行失败"); }
    finally { release?.(); }
  }

  // 变更审阅分别返回未暂存、已暂存和未跟踪文件，不能遗漏新建代码文件。
  async branchChanges(target: BranchWorkspaceTarget) {
    try {
      const workspace = await this.workspaces.prepare(target);
      const service = createWorkspaceService(workspace.cwd);
      const values: string[] = [];
      for (const command of ["status --short", "diff --no-ext-diff", "diff --cached --no-ext-diff", "ls-files --others --exclude-standard"]) {
        const result = await service.gitCommand(command);
        if (result.exitCode !== 0) throw new Error(result.output || "读取变更失败");
        values.push(result.output);
      }
      return { workspace, status: values[0], unstaged: values[1], staged: values[2], untracked: values[3] };
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取变更失败"); }
  }

  // 文件列表按任务目录读取，保留索引与工作树的独立状态供部分暂存审阅。
  async branchFiles(target: BranchWorkspaceTarget, signal?: AbortSignal) {
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      return { workspace, files: await listWorkspaceChanges(workspace.cwd, signal) };
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取文件列表失败"); }
  }

  // 详情只读取选中文件及明确区域，不把其他文件差异混入当前审阅。
  async branchFileDiff(target: BranchWorkspaceTarget, filePath: string, area: WorkspaceDiffArea, signal?: AbortSignal) {
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      return await readWorkspaceFileDiff(workspace.cwd, filePath, area, signal);
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取文件差异失败"); }
  }

  // 索引修改与智能体、手动 Git 共用占用锁，操作结束或取消时总会释放。
  async updateBranchIndex(target: BranchWorkspaceTarget, filePath: string, action: WorkspaceIndexAction, signal?: AbortSignal) {
    let release: (() => void) | undefined;
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      release = this.workspaces.acquire(workspace.cwd);
      return { ...await updateWorkspaceIndex(workspace.cwd, filePath, action, signal), workspace };
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "更新暂存区失败"); }
    finally { release?.(); }
  }

  // 已提交成果按明确基线进行只读比较，目录和历史分支仍由原工作区管理器核对。
  async branchComparison(target: BranchWorkspaceTarget, baseBranch: string, signal?: AbortSignal) {
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      return { workspace, ...await readWorkspaceComparison(workspace.cwd, baseBranch, signal) };
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取分支对比失败"); }
  }

  // 文件明细携带摘要的完整提交快照，过期时拒绝混用更新后的分支内容。
  async branchComparisonFile(target: BranchWorkspaceTarget, baseBranch: string, filePath: string, snapshot: { baseRevision: string; headRevision: string }, signal?: AbortSignal) {
    try {
      const workspace = await this.workspaces.prepare(target, signal);
      return await readWorkspaceComparisonFile(workspace.cwd, baseBranch, filePath, snapshot, signal);
    } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取提交文件差异失败"); }
  }

  listPlugins() {
    return {
      kernel: "harness",
      motto: "一切皆插件",
      plugins: this.ctx.listPlugins(),
    };
  }

  async chat(body: ChatRequestDto) {
    if (!body.message.trim() && !body.images?.length) throw new BadRequestException("请输入问题或添加图片");
    const imageRequestError = getImageRequestError(body);
    if (imageRequestError) throw new BadRequestException(imageRequestError);

    try {
      const llm = this.ctx.get<LlmFactory>("llm");
      const model = llm.create(body);
      const graph = createChatGraph(model);
      const batches = createImageBatches(body);
      const history = createHistoryMessages(body.history);
      const answers: string[] = [];

      for (const [index, batch] of batches.entries()) {
        const result = await graph.invoke({
          messages: [...history, createUserMessage(batch)],
        });
        const content = result.messages.at(-1)?.content;
        const answer = typeof content === "string" ? content : JSON.stringify(content);
        answers.push(batches.length > 1 ? `图片 ${index + 1}：\n${answer}` : answer);
      }

      return { answer: answers.join("\n\n") };
    } catch (error) {
      console.error("LangGraph 请求失败:", error);
      throw new BadGatewayException("模型请求失败，请检查 Base URL、模型名、Key 和网络配置");
    }
  }

  // 根据训练循环生成的最优策略解析运行期记忆注入方式：全量注入仅在 token 预算内生效，超预算自动退回索引按需读取。
  private strategyMemoryMode(memories?: MemoryPayload[]): LoopInput["memoryMode"] {
    const mode = OPTIMIZED_STRATEGY.memoryMode;
    if (mode === "full") {
      const tokens = estimateMemoryTokens((memories || []) as MemoryPayload[]);
      return tokens > FULL_MEMORY_TOKEN_BUDGET ? "index" : "full";
    }
    return mode;
  }

  streamChat(body: ChatRequestDto, signal?: AbortSignal): AsyncGenerator<StreamEvent> {
    const guidance = withGuidance(undefined, OPTIMIZED_STRATEGY.answerGuidance);
    const memoryMode = this.strategyMemoryMode(body.memories as MemoryPayload[] | undefined);
    const input: LoopInput = {
      ...body,
      ...(guidance ? { roleInstruction: guidance } : {}),
      ...(memoryMode ? { memoryMode } : {}),
    };
    return this.trackActive(this.ctx.get<AgentLoop>("agentLoop").run(input, signal));
  }

  // 统计进行中的回合数（普通回合与分派回合共用）：切换工作区时拒绝带未决审批或进行中回合的切换。
  private async *trackActive<T>(events: AsyncGenerator<T>): AsyncGenerator<T> {
    this.activeTurns += 1;
    try {
      yield* events;
    } finally {
      this.activeTurns -= 1;
    }
  }

  // 自动分派：前置规划先判断是否拆分并执行子智能体，主回合依据汇总结果整合最终答案。
  streamDispatch(body: ChatRequestDto, signal?: AbortSignal): AsyncGenerator<DispatchEvent> {
    this.ensureDispatchTool();
    const planner = createDispatchPlanner(this.ctx.get<LlmFactory>("llm"), OPTIMIZED_STRATEGY.plannerHint);
    const guidance = withGuidance(undefined, OPTIMIZED_STRATEGY.answerGuidance);
    const memoryMode = this.strategyMemoryMode(body.memories as MemoryPayload[] | undefined);
    return this.trackActive(runDispatch(this.ctx.get<AgentLoop>("agentLoop"), body, {
      acquireWork: (gateSignal) => this.acquireWorkGate(gateSignal),
      planner,
      ...(guidance ? { roleSuffix: guidance } : {}),
      ...(memoryMode ? { memoryMode } : {}),
    }, signal));
  }

  // 分派工具注册进全局工具表，available 随回合上下文开关（仅分派主回合可见）。
  private dispatchToolRegistered = false;
  private ensureDispatchTool() {
    if (this.dispatchToolRegistered) return;
    this.ctx.get<ToolRegistry>("tools").register(dispatchToolDefinition);
    this.ctx.get<ToolRegistry>("tools").register(readSubtaskToolDefinition);
    this.dispatchToolRegistered = true;
  }

  async compact(body: CompactRequestDto) {
    if (!body.history?.length) throw new BadRequestException("没有可压缩的对话");
    try {
      const result = await this.ctx.get<CompactService>("compact").run(body);
      return { summary: result.summary, ...(result.usage ? { usage: result.usage } : {}) };
    } catch (error) {
      console.error("压缩上下文失败:", error);
      throw new BadGatewayException("压缩失败，请检查模型配置");
    }
  }

  async workspace() {
    const service = this.ctx.get<WorkspaceService>("workspace");
    return { available: service.available, cwd: service.cwd, hint: service.hint, branch: await service.gitBranch() };
  }

  // 回合进行中或存在待确认操作时拒绝改变工作区状态，避免模型上下文与执行目录/分支不一致。
  private ensureWorkspaceIdle(action: string) {
    if (this.activeTurns > 0) throw new BadRequestException(`有回复正在进行，请等当前回合结束后再${action}`);
    if (this.ctx.get<ApprovalGate>("approvals").pendingCount() > 0) throw new BadRequestException(`有等待确认的操作，请先批准或跳过后再${action}`);
  }

  // 当前工作区的本地分支列表，供输入框底部切换/新建分支弹层使用。
  async workspaceBranches() {
    try { return await this.requireWorkspace().listBranches(); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "读取本地分支失败"); }
  }

  // 切换当前工作区的 Git 分支；回合结束且无待确认操作时才允许。
  async switchWorkspaceBranch(branch: string) {
    this.ensureWorkspaceIdle("切换分支");
    try { return await this.requireWorkspace().switchBranch(branch); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "切换分支失败"); }
  }

  // 以当前所在分支为基线创建并切换到新分支；守卫与切换分支一致。
  async createWorkspaceBranch(branch: string) {
    this.ensureWorkspaceIdle("创建分支");
    try { return await this.requireWorkspace().createBranch(branch); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "创建分支失败"); }
  }

  // 用户在宿主界面选择目录后切换工作区根；后续工具读写与命令都以新目录为根。
  setWorkspaceRoot(input: string) {
    // 回合进行中或存在待确认操作时拒绝切换：工具的执行目录必须与模型上下文中的工作目录一致。
    this.ensureWorkspaceIdle("切换工作区");
    const service = this.ctx.get<WorkspaceService>("workspace");
    try {
      service.setRoot(input);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "切换工作区失败");
    }
    // 白名单按工作区目录分组：切换后清掉旧目录指纹并注入新目录的分组。
    this.reloadApprovalAllowlist();
    return this.workspace();
  }

  private requireWorkspace() {
    const service = this.ctx.get<WorkspaceService>("workspace");
    if (!service.available) throw new BadRequestException(service.hint || "工作区未接入");
    return service;
  }

  async listWorkspaceFiles(query = "") {
    return { files: await this.requireWorkspace().listFiles(query) };
  }

  async readWorkspaceFile(filePath: string) {
    if (!filePath.trim()) throw new BadRequestException("缺少 path");
    try {
      return { path: filePath, content: await this.requireWorkspace().readFile(filePath) };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "读取失败");
    }
  }

  async writeWorkspaceFile(filePath: string, content: string) {
    if (!filePath.trim()) throw new BadRequestException("缺少 path");
    try {
      await this.requireWorkspace().writeFile(filePath, content);
      return { ok: true, path: filePath };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "写入失败");
    }
  }

  async runWorkspaceCommand(command: string) {
    if (!command.trim()) throw new BadRequestException("缺少 command");
    try {
      return await this.requireWorkspace().runCommand(command);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "命令执行失败");
    }
  }

  async workspaceDiff(base?: string) {
    try {
      return { diff: await this.requireWorkspace().gitDiff(base) };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "读取 diff 失败");
    }
  }

  async workspaceTurnPatch() {
    try {
      return await this.requireWorkspace().captureTurnPatch();
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "采集回合改动失败");
    }
  }

  workspaceRollback(body: WorkspaceRollbackDto) {
    try {
      return this.requireWorkspace().rollbackTurnPatch(body.patch, body.newFiles || []);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "回滚回合改动失败");
    }
  }

  approveTool(id: string, allow: boolean, always?: boolean) {
    const gate = this.ctx.get<ApprovalGate>("approvals");
    // 选「总是允许」时先取登记的指纹再结算等待项，随后写入白名单文件。
    const fingerprint = always && allow ? gate.fingerprintOf(id) : undefined;
    const ok = gate.resolve(id, allow, always);
    if (!ok) throw new BadRequestException("没有等待确认的操作");
    if (fingerprint) this.persistApprovalAlways(this.ctx.get<WorkspaceService>("workspace").cwd, fingerprint);
    return { ok: true };
  }

  // 获取模型列表：根地址自动补 /v1；其它自定义路径失败时再试补 /v1，并回传生效地址。
  async getModels(body: ModelsRequestDto) {
    const rawBaseUrl = body.baseUrl.trim().replace(/\/+$/, "");
    const baseUrl = normalizeBaseUrl(body.baseUrl);
    const apiKey = body.apiKey.trim();
    // 模型列表接口按 API Key 鉴权并限时 30 秒，避免上游无响应时一直挂起。
    const fetchModels = async (url: string): Promise<string[] | null> => {
      try {
        const response = await fetch(url, {
          method: "GET",
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(30000),
        });
        if (!response.ok) return null;
        const data = (await response.json()) as { data?: Array<{ id?: string }> };
        return (data.data || []).map((item) => item.id).filter((id): id is string => Boolean(id));
      } catch {
        return null;
      }
    };
    const direct = await fetchModels(`${baseUrl}/models`);
    if (direct) return baseUrl === rawBaseUrl ? { models: direct } : { models: direct, baseUrl };
    const v1Base = baseUrl.endsWith("/v1") ? "" : `${baseUrl}/v1`;
    if (v1Base) {
      const fallback = await fetchModels(`${v1Base}/models`);
      if (fallback) return { models: fallback, baseUrl: v1Base };
    }
    console.error("模型列表请求失败:", baseUrl);
    throw new BadGatewayException("模型列表请求失败，请检查网络、Base URL 和 API Key");
  }

  // 连接测试用与聊天完全相同的请求路径（baseURL + /chat/completions），
  // 把上游真实错误透传给界面；自定义路径失败而补 /v1 正常时回传生效地址供界面自动回填。
  async testModelConnection(body: ModelTestRequestDto) {
    const baseUrl = normalizeBaseUrl(body.baseUrl);
    const model = body.model.trim();
    const apiKey = body.apiKey.trim();
    const timeoutMs = body.timeoutMs ?? 60000;
    const started = Date.now();
    const call = async (url: string, timeout: number) => {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: "user", content: "连接测试，请只回复ok" }], max_tokens: 16, stream: false }),
        signal: AbortSignal.timeout(timeout),
      });
      const text = await response.text();
      return { status: response.status, text };
    };
    const toError = (text: string, fallback: string) => {
      const trimmed = text.replace(/\s+/g, " ").trim().slice(0, 240);
      return trimmed || fallback;
    };
    try {
      const first = await call(`${baseUrl}/chat/completions`, timeoutMs);
      if (first.status >= 200 && first.status < 300) {
        const content = this.readReplyContent(first.text);
        return { ok: true, latencyMs: Date.now() - started, reply: content, hint: undefined as string | undefined };
      }
      // 鉴权失败说明密钥问题，与路径无关，不再尝试 /v1。
      if (first.status === 401 || first.status === 403) {
        return { ok: false, status: first.status, latencyMs: Date.now() - started, error: toError(first.text, `HTTP ${first.status}`) };
      }
      if (baseUrl.endsWith("/v1")) {
        return { ok: false, status: first.status, latencyMs: Date.now() - started, error: toError(first.text, `HTTP ${first.status}`) };
      }
      const v1Base = `${baseUrl}/v1`;
      const second = await call(`${v1Base}/chat/completions`, timeoutMs);
      if (second.status >= 200 && second.status < 300) {
        const content = this.readReplyContent(second.text);
        return { ok: true, baseUrl: v1Base, latencyMs: Date.now() - started, reply: content, hint: `当前地址聊天不通（HTTP ${first.status}），已自动改用 ${v1Base}` };
      }
      return { ok: false, status: second.status, latencyMs: Date.now() - started, error: toError(second.text, `HTTP ${second.status}`) };
    } catch (error) {
      const aborted = error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
      if (aborted) return { ok: false, latencyMs: Date.now() - started, error: `连接测试超时（${Math.round(timeoutMs / 1000)} 秒无响应）`, timeout: true };
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, latencyMs: Date.now() - started, error: `无法连接：${message}` };
    }
  }

  private readReplyContent(text: string) {
    try {
      const data = JSON.parse(text) as { choices?: Array<{ message?: { content?: string } }> };
      return data.choices?.[0]?.message?.content || "";
    } catch {
      return "";
    }
  }
}
