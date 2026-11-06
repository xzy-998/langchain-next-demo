import { BadRequestException, Body, Controller, ForbiddenException, HttpCode, Post, Req, Res } from "@nestjs/common";
import { IsIn, IsNotEmpty, IsString, Matches } from "class-validator";
import type { Request, Response } from "express";
import type { WorkspaceDiffArea } from "../workspaces/workspace-types";
import { CodeReviewService } from "./code-review.service";

export class CodeReviewDirectoryDto {
  @IsString() @IsNotEmpty() @Matches(/\S/, { message: "请输入 Git 仓库或工作目录" }) cwd: string;
}

export class CodeReviewFileDto extends CodeReviewDirectoryDto {
  @IsString() @IsNotEmpty() path: string;
  @IsIn(["staged", "unstaged", "untracked"]) area: WorkspaceDiffArea;
}

export class CodeReviewComparisonDto extends CodeReviewDirectoryDto {
  @IsString() @IsNotEmpty() baseBranch: string;
}

export class CodeReviewComparisonFileDto extends CodeReviewComparisonDto {
  @IsString() @IsNotEmpty() path: string;
  @IsString() @Matches(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/) baseRevision: string;
  @IsString() @Matches(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/) headRevision: string;
}

@Controller("api/code-review")
export class CodeReviewController {
  constructor(private readonly codeReview: CodeReviewService) {}

  // 请求主机名始终限定为本机；来源存在时再核对协议和主机名，阻止 DNS 重绑定读取代码。
  private assertLocalOrigin(request: Request) {
    const origin = request.headers.origin;
    let source: URL; let target: URL;
    const localNames = new Set(["localhost", "127.0.0.1", "[::1]"]);
    try { target = new URL(`${request.protocol}://${request.get("host")}`); }
    catch { throw new ForbiddenException("代码对比仅允许本机应用页面访问"); }
    if (!localNames.has(target.hostname)) throw new ForbiddenException("代码对比拒绝非本机主机名");
    if (!origin) return;
    try { source = new URL(origin); }
    catch { throw new ForbiddenException("代码对比拒绝无效来源"); }
    if (!localNames.has(source.hostname) || !["http:", "https:"].includes(source.protocol)) throw new ForbiddenException("代码对比拒绝外部页面跨域访问");
  }

  // 读取期间监听客户端关闭，释放 Git 子进程；失败转换为前端可展示的明确错误。
  private async read<T>(request: Request, response: Response, operation: (signal: AbortSignal) => Promise<T>) {
    this.assertLocalOrigin(request);
    const controller = new AbortController();
    // 正常结束前移除监听，只有客户端提前关闭才取消当前读取。
    const abort = () => controller.abort();
    response.once("close", abort);
    try { return await operation(controller.signal); }
    catch (failure) { throw new BadRequestException(controller.signal.aborted ? "读取已取消" : failure instanceof Error ? failure.message : "读取代码对比失败"); }
    finally { response.off("close", abort); }
  }

  @Post("inspect") @HttpCode(200)
  // 显式点击查看后读取已有仓库，接口没有任何工作区准备或写入操作。
  inspect(@Body() body: CodeReviewDirectoryDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.read(request, response, signal => this.codeReview.inspect(body.cwd, signal));
  }

  @Post("file-diff") @HttpCode(200)
  // 只接受精确文件路径与实际差异区域，不从其他字段推断版本。
  fileDiff(@Body() body: CodeReviewFileDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.read(request, response, signal => this.codeReview.fileDiff(body.cwd, body.path, body.area, signal));
  }

  @Post("compare") @HttpCode(200)
  // 读取用户明确指定的本地基线分支快照。
  compare(@Body() body: CodeReviewComparisonDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.read(request, response, signal => this.codeReview.compare(body.cwd, body.baseBranch, signal));
  }

  @Post("compare-file") @HttpCode(200)
  // 快照哈希经 DTO 校验后交给已有比较器核对有效性。
  comparisonFile(@Body() body: CodeReviewComparisonFileDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.read(request, response, signal => this.codeReview.comparisonFile(body.cwd, body.baseBranch, body.path, { baseRevision: body.baseRevision, headRevision: body.headRevision }, signal));
  }
}
