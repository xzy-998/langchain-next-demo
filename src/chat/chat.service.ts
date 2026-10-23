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
import type { WorkspaceService } from "../harness/plugins/workspace";
import { ChatRequestDto, CompactRequestDto } from "./dto/chat-request.dto";
import { ModelsRequestDto } from "./dto/models-request.dto";
import { runWorkflow } from "../workflows/workflow-runner";
import type { WorkflowRequest } from "../workflows/workflow-types";

export { createImageBatches, createUserMessage, getImageRequestError, getModelSettings } from "../harness/vision";
export { createChatGraph } from "../harness/plugins/llm";
export { createCompactPrompt } from "../harness/plugins/compact";
export { extractStreamDelta, accumulateToolCallChunks } from "../harness/stream";

@Injectable()
export class ChatService {
  private readonly ctx: HarnessContext;

  constructor() {
    this.ctx = createHarness(backendProfile);
  }

  // 复用现有模型、工具和审批宿主，按角色配置执行协作流程。
  streamWorkflow(body: WorkflowRequest, signal?: AbortSignal) {
    return runWorkflow(this.ctx.get<AgentLoop>("agentLoop"), body, signal);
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
