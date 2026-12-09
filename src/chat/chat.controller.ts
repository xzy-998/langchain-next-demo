import { Body, Controller, Get, HttpCode, Param, Post, Put, Query, Res } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { writeSse } from "../harness/stream";
import { ChatService } from "./chat.service";
import { ApproveToolDto, ChatRequestDto, CompactRequestDto, WorkspaceCommandDto, WorkspaceRootDto, WorkspaceWriteDto } from "./dto/chat-request.dto";
import { ModelTestRequestDto, ModelsRequestDto } from "./dto/models-request.dto";
import { WorkflowRequestDto } from "../workflows/workflow-request.dto";
import { BranchWorkspaceDto, WorkspaceComparisonDto, WorkspaceComparisonFileDto, WorkspaceFileDto, WorkspaceGitDto, WorkspaceIndexDto } from "../workspaces/workspace-request.dto";

@ApiTags("LangGraph")
@Controller("api")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get("workspaces/branches")
  @ApiOperation({ summary: "读取指定仓库的本地分支及工作区占用" })
  // 仅查询用户给出的仓库，不更改当前分支或自动获取远程代码。
  repositoryBranches(@Query("repositoryPath") repositoryPath?: string) { return this.chatService.repositoryBranches(repositoryPath || ""); }

  @Post("workspaces/prepare") @HttpCode(200)
  @ApiOperation({ summary: "为目标分支准备独立工作区" })
  // 已占用分支和历史目录漂移由服务明确拒绝，不通过强制切换掩盖。
  prepareBranchWorkspace(@Body() body: BranchWorkspaceDto) { return this.chatService.prepareBranchWorkspace(body); }

  @Post("workspaces/git") @HttpCode(200)
  @ApiOperation({ summary: "在任务工作区执行完整 Git 命令" })
  // 用户主动提交的命令在指定分支目录执行，响应保留真实退出码。
  async runBranchGit(@Body() body: WorkspaceGitDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 关闭页面或取消命令时终止子进程，不让已失去界面的 Git 操作继续后台运行。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.runBranchGit(body, body.command, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workspaces/changes") @HttpCode(200)
  @ApiOperation({ summary: "读取目标分支的已暂存、未暂存及未跟踪变更" })
  // 审阅使用任务自己的目标，不读取全局默认目录的差异。
  branchChanges(@Body() body: BranchWorkspaceDto) { return this.chatService.branchChanges(body); }

  @Post("workspaces/files") @HttpCode(200)
  @ApiOperation({ summary: "按文件列出工作区变更与暂存状态" })
  // 文件列表和差异请求都响应页面取消，切换任务不遗留旧请求。
  async branchFiles(@Body() body: BranchWorkspaceDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 只在响应关闭时取消，正常完成后移除监听。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.branchFiles(body, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workspaces/file-diff") @HttpCode(200)
  @ApiOperation({ summary: "读取指定文件的暂存差异或新文件预览" })
  // 路径和区域由 DTO 明确校验，服务不猜测缺失字段。
  async branchFileDiff(@Body() body: WorkspaceFileDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 离开文件预览时中止正在读取的 Git 差异。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.branchFileDiff(body, body.path, body.area, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workspaces/index") @HttpCode(200)
  @ApiOperation({ summary: "暂存或取消暂存单个文件，保留工作树内容" })
  // 用户主动点击才修改索引，并保留真实 Git 退出码。
  async updateBranchIndex(@Body() body: WorkspaceIndexDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 页面中断时终止索引操作，客户端会提示检查实际状态。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.updateBranchIndex(body, body.path, body.action, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workspaces/compare") @HttpCode(200)
  @ApiOperation({ summary: "只读比较任务分支与本地基线，列出提交和文件快照" })
  // 页面取消或切换任务时中止当前分支比较。
  async branchComparison(@Body() body: WorkspaceComparisonDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 响应关闭后不继续收集已离开页面的提交记录。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.branchComparison(body, body.baseBranch, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workspaces/compare-file") @HttpCode(200)
  @ApiOperation({ summary: "读取固定分支快照中的单文件差异" })
  // 明细仅使用 DTO 中明确的路径和两侧提交，不从旧界面状态猜测。
  async branchComparisonFile(@Body() body: WorkspaceComparisonFileDto, @Res({ passthrough: true }) response: Response) {
    const controller = new AbortController();
    // 离开文件或变更基线时终止当前差异读取。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await this.chatService.branchComparisonFile(body, body.baseBranch, body.path, { baseRevision: body.baseRevision, headRevision: body.headRevision }, controller.signal); }
    finally { response.off("close", abort); }
  }

  @Post("workflows/run")
  @ApiOperation({ summary: "按智能体动态交接或顺序模板协作，SSE 返回执行与交接记录" })
  // 连接关闭时同时取消当前模型请求、审批等待及工作区命令。
  async workflow(@Body() body: WorkflowRequestDto, @Res() res: Response) {
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const controller = new AbortController();
    // 响应连接断开才停止，避免请求体读取结束造成误取消。
    const abort = () => controller.abort();
    res.once("close", abort);
    try {
      for await (const event of this.chatService.streamWorkflow(body, controller.signal)) {
        if (res.destroyed || res.writableEnded) break;
        writeSse(res, event.type, event.data);
      }
    } finally {
      res.off("close", abort);
      if (!res.destroyed && !res.writableEnded) res.end();
    }
  }

  @Get("plugins")
  @ApiOperation({ summary: "列出当前挂载的宿主插件" })
  listPlugins() {
    return this.chatService.listPlugins();
  }

  @Get("turns/:turnId")
  @ApiOperation({ summary: "读取一次回合的追加式轨迹" })
  readTurn(@Param("turnId") turnId: string) {
    return this.chatService.readTurn(turnId);
  }

  @Post("chat")
  @ApiOperation({ summary: "调用模型完成对话" })
  async chat(@Body() body: ChatRequestDto) {
    return this.chatService.chat(body);
  }

  @Post("chat/stream")
  @ApiOperation({ summary: "流式调用插件化 Agent 循环" })
  // 持续发送模型事件，并在客户端关闭响应连接时取消模型请求。
  async stream(@Body() body: ChatRequestDto, @Res() res: Response) {
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const controller = new AbortController();
    // 请求体读取完成也会触发 req.close，不能将它当成客户端断开。
    const abort = () => controller.abort();
    res.once("close", abort);

    try {
      for await (const event of this.chatService.streamChat(body, controller.signal)) {
        if (res.destroyed || res.writableEnded) break;
        writeSse(res, event.type, event.data);
      }
    } catch (error) {
      if (!res.destroyed && !res.writableEnded) {
        writeSse(res, "error", { error: error instanceof Error ? error.message : "流式请求失败" });
      }
    } finally {
      res.off("close", abort);
      if (!res.destroyed && !res.writableEnded) res.end();
    }
  }

  @Post("chat/compact")
  @ApiOperation({ summary: "压缩当前对话上下文" })
  async compact(@Body() body: CompactRequestDto) {
    return this.chatService.compact(body);
  }

  @Post("models")
  @ApiOperation({ summary: "获取模型列表" })
  async getModels(@Body() body: ModelsRequestDto) {
    return this.chatService.getModels(body);
  }

  @Post("models/test") @HttpCode(200)
  @ApiOperation({ summary: "连接测试：用聊天同款路径发一条最小请求并透传真实结果" })
  async testModelConnection(@Body() body: ModelTestRequestDto) {
    return this.chatService.testModelConnection(body);
  }

  @Get("workspace")
  @ApiOperation({ summary: "查看工作区是否已接入" })
  workspace() {
    return this.chatService.workspace();
  }

  @Post("workspace/root") @HttpCode(200)
  @ApiOperation({ summary: "切换聊天工作区根目录" })
  // 目录由用户在宿主界面主动选择；写入边界、命令与 git 都随新根目录生效。
  setWorkspaceRoot(@Body() body: WorkspaceRootDto) {
    return this.chatService.setWorkspaceRoot(body.path);
  }

  @Get("workspace/files")
  @ApiOperation({ summary: "列出工作区文件" })
  listWorkspaceFiles(@Query("query") query?: string) {
    return this.chatService.listWorkspaceFiles(query || "");
  }

  @Get("workspace/file")
  @ApiOperation({ summary: "读取工作区文件" })
  readWorkspaceFile(@Query("path") filePath?: string) {
    return this.chatService.readWorkspaceFile(filePath || "");
  }

  @Put("workspace/file")
  @ApiOperation({ summary: "写入工作区文件" })
  writeWorkspaceFile(@Body() body: WorkspaceWriteDto) {
    return this.chatService.writeWorkspaceFile(body.path, body.content);
  }

  @Post("workspace/command")
  @ApiOperation({ summary: "在工作区运行命令" })
  runWorkspaceCommand(@Body() body: WorkspaceCommandDto) {
    return this.chatService.runWorkspaceCommand(body.command);
  }

  @Get("workspace/diff")
  @ApiOperation({ summary: "查看工作区 git diff" })
  workspaceDiff(@Query("base") base?: string) {
    return this.chatService.workspaceDiff(base);
  }

  @Post("chat/dispatch")
  @ApiOperation({ summary: "自动分派：模型自行拆分子任务并分派多个智能体协作，SSE 返回" })
  // 与流式聊天同一取消语义：客户端断开时取消全部子任务。
  async dispatch(@Body() body: ChatRequestDto, @Res() res: Response) {
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const controller = new AbortController();
    const abort = () => controller.abort();
    res.once("close", abort);
    try {
      for await (const event of this.chatService.streamDispatch(body, controller.signal)) {
        if (res.destroyed || res.writableEnded) break;
        // 原生事件包一层 subtaskId，前端据此把工具卡片归属到对应子任务。
        if (event.type === "event") writeSse(res, "event", { ...(event.subtaskId ? { subtaskId: event.subtaskId } : {}), event: event.data });
        else writeSse(res, event.type, event.data);
      }
    } catch (error) {
      if (!res.destroyed && !res.writableEnded) writeSse(res, "error", { error: error instanceof Error ? error.message : "分派执行失败" });
    } finally {
      res.off("close", abort);
      if (!res.destroyed && !res.writableEnded) res.end();
    }
  }

  @Post("chat/approve")
  @ApiOperation({ summary: "批准或跳过等待确认的工具调用" })
  approveTool(@Body() body: ApproveToolDto) {
    return this.chatService.approveTool(body.id, body.allow);
  }
}
