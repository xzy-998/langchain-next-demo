import { Body, Controller, Get, HttpCode, NotFoundException, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { isTrainingDevEnabled } from "./training-engine";
import { TrainingService } from "./training.service";

// 训练接口只接受本机回环连接与本地页面访问，拒绝局域网连接和外部站点跨域调用。
function assertLocalTrainingOrigin(request: Request) {
  const remote = request.socket?.remoteAddress || "";
  const loopback = remote === "127.0.0.1" || remote === "::1" || remote === "::ffff:127.0.0.1";
  if (!loopback) throw new NotFoundException("训练场仅允许本机回环访问");
  const origin = request.headers.origin;
  const localNames = new Set(["localhost", "127.0.0.1", "[::1]"]);
  let target: URL;
  try { target = new URL(`${request.protocol}://${request.get("host")}`); }
  catch { throw new NotFoundException("训练场仅在开发环境启用"); }
  if (!localNames.has(target.hostname)) throw new NotFoundException("训练场仅允许本机访问");
  if (!origin) return;
  let source: URL;
  try { source = new URL(origin); } catch { throw new NotFoundException("训练场拒绝无效来源"); }
  if (!localNames.has(source.hostname) || !["http:", "https:"].includes(source.protocol)) {
    throw new NotFoundException("训练场拒绝外部页面访问");
  }
}

@ApiTags("Training")
@Controller("api/training")
export class TrainingController {
  constructor(private readonly service: TrainingService) {}

  // 非开发环境统一返回 404，连同路由存在性一起隐藏。
  private guard(request: Request) {
    if (!isTrainingDevEnabled()) throw new NotFoundException("训练场仅在开发环境启用");
    assertLocalTrainingOrigin(request);
  }

  @Get("snapshot")
  @ApiOperation({ summary: "读取开发环境训练状态、指标与报告" })
  snapshot(@Req() request: Request) {
    this.guard(request);
    return this.service.snapshot();
  }

  @Post("start")
  @HttpCode(200)
  @ApiOperation({ summary: "启动开发环境模型训练与自动优化" })
  start(@Body() body: unknown, @Req() request: Request) {
    this.guard(request);
    return this.service.start(body);
  }

  @Post("stop")
  @HttpCode(200)
  @ApiOperation({ summary: "停止当前开发环境训练" })
  stop(@Req() request: Request) {
    this.guard(request);
    return this.service.stop();
  }

  @Post("reset")
  @HttpCode(200)
  @ApiOperation({ summary: "重置训练状态与报告" })
  reset(@Req() request: Request) {
    this.guard(request);
    return this.service.reset();
  }

  @Get("report")
  @ApiOperation({ summary: "读取训练报告 Markdown 与最优参数" })
  report(@Req() request: Request) {
    this.guard(request);
    return this.service.report();
  }
}
