import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, Param, Post, Put, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { AutomationsService } from "./automations.service";

// 拒绝外部网页借跨域请求创建后台命令；开发页仅允许同一本机主机名。
function assertLocalOrigin(request: Request) {
  const origin = request.headers.origin;
  let source: URL; let target: URL;
  const localNames = new Set(["localhost", "127.0.0.1", "[::1]"]);
  try { target = new URL(`${request.protocol}://${request.get("host")}`); }
  catch { throw new ForbiddenException("自动化仅允许本机应用页面访问"); }
  if (!localNames.has(target.hostname)) throw new ForbiddenException("自动化拒绝非本机主机名");
  if (!origin) return;
  try { source = new URL(origin); } catch { throw new ForbiddenException("自动化拒绝无效来源"); }
  if (!localNames.has(source.hostname) || !["http:", "https:"].includes(source.protocol)) throw new ForbiddenException("自动化拒绝外部页面跨域访问");
}

@Controller("api/automations")
export class AutomationsController {
  constructor(private readonly service: AutomationsService) {}

  // 单一快照同时提供配置、运行结果和未读通知，页面之间不用重复查询来源。
  @Get() snapshot(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertLocalOrigin(request);
    const tag = `"${this.service.engine.revisionToken()}"`;
    response.setHeader("ETag", tag); response.setHeader("Cache-Control", "no-cache");
    if (request.headers["if-none-match"] === tag) { response.status(304); return; }
    return this.service.snapshot();
  }

  // 保存并启用的命令即按用户填写的计划执行，服务端再次校验全部明确字段。
  @Post("jobs") @HttpCode(200)
  create(@Body() body: unknown, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.create(body)); }

  // 编辑仅影响指定配置，不替换已有历史或其他任务。
  @Put("jobs/:id")
  update(@Param("id") id: string, @Body() body: unknown, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.update(id, body)); }

  // 暂停会取消正在执行的同一任务，恢复后从新计划时间开始。
  @Post("jobs/:id/enabled") @HttpCode(200)
  enable(@Param("id") id: string, @Body() body: { enabled: boolean }, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.setEnabled(id, body?.enabled)); }

  // 手动运行只启动一次，不自动启用循环，也不等待长命令完成后才响应。
  @Post("jobs/:id/run") @HttpCode(200)
  run(@Param("id") id: string, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.runNow(id)); }

  // 停止按钮取消进程或检查，但保留已启用的未来计划。
  @Post("jobs/:id/stop") @HttpCode(200)
  stop(@Param("id") id: string, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(async () => { await this.service.engine.stop(id); return { ok: true }; }); }

  // 分项清空任务配置、执行记录与通知，保留未选中的其他自动化数据。
  @Delete("jobs")
  clearJobs(@Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.clearJobs()); }

  @Delete("runs")
  clearRuns(@Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.clearRuns()); }

  @Delete("notices")
  clearNotices(@Req() request: Request) { assertLocalOrigin(request); return this.service.perform(() => this.service.engine.clearNotices()); }

  // 删除保留执行结果与通知，防止丢失已发生的实际操作记录。
  @Delete("jobs/:id")
  remove(@Param("id") id: string, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(async () => { await this.service.engine.remove(id); return { ok: true }; }); }

  // 用户明确查看后标记单条或全部已读，不把后台检查当作用户已读。
  @Post("notices/:id/read") @HttpCode(200)
  read(@Param("id") id: string, @Req() request: Request) { assertLocalOrigin(request); return this.service.perform(async () => { await this.service.engine.markRead(id); return { ok: true }; }); }
}
