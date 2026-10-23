import { BadGatewayException, BadRequestException, Injectable } from "@nestjs/common";
import { createHarness, type HarnessContext } from "../harness/kernel";
import { backendProfile } from "../harness/profile";
import { createChatGraph, normalizeBaseUrl, type LlmFactory } from "../harness/plugins/llm";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { CompactService } from "../harness/plugins/compact";
import type { SessionLog } from "../harness/plugins/session";
import { createHistoryMessages } from "../harness/stream";
import { createImageBatches, createUserMessage, getImageRequestError } from "../harness/vision";
import type { ApprovalGate } from "../harness/plugins/approvals";
import { createWorkspaceService, type WorkspaceService } from "../harness/plugins/workspace";
import { ChatRequestDto, CompactRequestDto } from "./dto/chat-request.dto";
import { ModelsRequestDto } from "./dto/models-request.dto";
import { runWorkflow, validateWorkflow } from "../workflows/workflow-runner";
import type { WorkflowRequest, WorkflowEvent } from "../workflows/workflow-types";
import { GitWorkspaceManager } from "../workspaces/git-workspaces";
import { createWorkspaceHarness } from "../workspaces/workspace-host";
import type { BranchWorkspaceTarget } from "../workspaces/workspace-types";

export { createImageBatches, createUserMessage, getImageRequestError, getModelSettings } from "../harness/vision";
export { createChatGraph } from "../harness/plugins/llm";
export { createCompactPrompt } from "../harness/plugins/compact";
export { extractStreamDelta, accumulateToolCallChunks } from "../harness/stream";

@Injectable()
export class ChatService {
  private readonly ctx: HarnessContext;
  private readonly workspaces = new GitWorkspaceManager();

  constructor() {
    this.ctx = createHarness(backendProfile);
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

  listPlugins() {
    return {
      kernel: "harness",
      motto: "一切皆插件",
      plugins: this.ctx.listPlugins(),
    };
  }

  readTurn(turnId: string) {
    return { turnId, events: this.ctx.get<SessionLog>("sessions").read(turnId) };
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

  streamChat(body: ChatRequestDto, signal?: AbortSignal) {
    return this.ctx.get<AgentLoop>("agentLoop").run(body, signal);
  }

  async compact(body: CompactRequestDto) {
    if (!body.history?.length) throw new BadRequestException("没有可压缩的对话");
    try {
      const summary = await this.ctx.get<CompactService>("compact").run(body);
      return { summary };
    } catch (error) {
      console.error("压缩上下文失败:", error);
      throw new BadGatewayException("压缩失败，请检查模型配置");
    }
  }

  workspace() {
    const service = this.ctx.get<WorkspaceService>("workspace");
    return { available: service.available, cwd: service.cwd, hint: service.hint };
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

  approveTool(id: string, allow: boolean) {
    const ok = this.ctx.get<ApprovalGate>("approvals").resolve(id, allow);
    if (!ok) throw new BadRequestException("没有等待确认的操作");
    return { ok: true };
  }

  async getModels(body: ModelsRequestDto) {
    try {
      const baseUrl = normalizeBaseUrl(body.baseUrl);
      const response = await fetch(`${baseUrl}/models`, {
        method: "GET",
        headers: { Authorization: `Bearer ${body.apiKey.trim()}` },
      });
      const data = (await response.json()) as { data?: Array<{ id?: string }> };
      if (!response.ok) throw new Error("模型列表接口返回失败");
      const models = (data.data || []).map((item) => item.id).filter((id): id is string => Boolean(id));
      return { models };
    } catch (error) {
      console.error("模型列表请求失败:", error);
      throw new BadGatewayException("模型列表请求失败，请检查网络、Base URL 和 API Key");
    }
  }
}
