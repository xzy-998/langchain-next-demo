import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, Res, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { AnimeContextDto, AnimeEnhanceDto, AnimeModelsDto, AnimePlannerDto, AnimeSettingsDto, BatchDeleteAnimeDto, CheckAnimeImageModelDto, ContinueAnimeStoryDto, CreateAnimeDto, DevTrainAnimeEnhanceDto, TrainAnimeEnhanceDto, EnhanceAnimeFramesDto, ExportAnimeDto, ExportGifDto, GenerateAnimeDto, RegenerateAnimeBatchDto, RegenerateAnimeFrameDto, RestoreAnimeFrameDto, UpdateAnimeProjectDto } from "./anime.dto";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { AnimeSettingsService } from "./anime-settings.service";
import { type AnimeFrameRenderer, type AnimeReferenceKind, type Storyboard } from "./anime.types";

@ApiTags("逐帧动漫")
@Controller("api/anime")
export class AnimeController {
  constructor(private readonly anime: AnimeService, private readonly edits: AnimeEditService, private readonly media: AnimeMediaService, private readonly settings: AnimeSettingsService) {}

  // 列出服务器已完整归一化的本地视频和音乐素材。
  @Get("media")
  listMedia() { return this.media.list(); }

  // 上传采用磁盘暂存，浏览器取消连接时中止转码，所有临时文件由导入服务释放。
  @Post("media/:kind")
  @UseInterceptors(FileInterceptor("file"))
  async importMedia(@Param("kind") kind: "video" | "audio", @Query("name") name: string, @UploadedFile() file: { path: string }, @Res({ passthrough: true }) res: Response) {
    if (!file) throw new BadRequestException("请选择要导入的文件");
    const controller = new AbortController();
    // 完整响应结束后的正常 close 不视为用户取消。
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.media.importFile(kind, file, name, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 不可变归一化素材可 Range 读取，供浏览器视频和配乐定位。
  @Get("media/:id/content")
  async mediaContent(@Param("id") id: string, @Res() res: Response) { res.setHeader("Cache-Control", "private, max-age=31536000, immutable"); res.sendFile(await this.media.file(id)); }

  // 素材封面只返回实际视频的首帧。
  @Get("media/:id/thumbnail.png")
  async mediaThumbnail(@Param("id") id: string, @Res() res: Response) { res.setHeader("Cache-Control", "private, max-age=31536000, immutable"); res.sendFile(await this.media.thumbnail(id)); }

  // 音频波形按需解码并缓存，配乐轨用于显示真实振幅。
  @Get("media/:id/waveform")
  waveform(@Param("id") id: string) { return this.media.waveform(id); }

  // 列出独立剪辑草稿，时间线按需读取。
  @Get("edits")
  listEdits() { return this.edits.list(); }

  // 用明确的时间线字段建立新剪辑，不请求模型。
  @Post("edits")
  createEdit(@Body() body: unknown) { return this.edits.create(body); }

  // 恢复草稿及上次导出状态。
  @Get("edits/:id")
  getEdit(@Param("id") id: string) { return this.edits.get(id); }

  // 保存前由服务端检查来源、裁剪范围和草稿版本。
  @Patch("edits/:id")
  updateEdit(@Param("id") id: string, @Body() body: unknown) { return this.edits.update(id, body); }

  // 按指定草稿版本启动独立剪辑导出。
  @Post("edits/:id/export")
  exportEdit(@Param("id") id: string, @Body() body: { revision: number }) { return this.edits.exportVideo(id, body?.revision); }

  // 取消当前导出并等待临时资源释放。
  @Post("edits/:id/cancel")
  cancelEdit(@Param("id") id: string) { return this.edits.cancel(id); }

  // 下载经实际解码检查的最近一次剪辑成品，按导出格式返回 MP4 或 WebM。
  @Get("edits/:id/film.mp4")
  async editVideo(@Param("id") id: string, @Res() res: Response) {
    const file = await this.edits.videoFile(id);
    res.download(file, file.endsWith(".webm") ? "anime-edited.webm" : "anime-edited.mp4");
  }

  // 读取编码器能力和支持的最高帧率。
  @Get("capabilities")
  capabilities() { return this.anime.capabilities(); }

  // 读取图像增强模块状态、可选预设与已训练配置。
  @Get("image-enhance")
  imageEnhanceInfo() { return this.anime.imageEnhanceInfo(); }

  // 删除训练得到的图像增强配置，仅影响之后选择该配置的增强任务。
  @Delete("image-enhance/profiles/:id")
  removeEnhanceProfile(@Param("id") id: string) { return this.anime.removeEnhanceProfile(id); }

  // 开发环境自动训练并写入内置增强配置；生产与打包环境返回 404。
  @Post("dev/image-enhance/train")
  async devTrainEnhance(@Body() body: DevTrainAnimeEnhanceDto, @Res({ passthrough: true }) res: Response) {
    if (!this.anime.devEnhanceTrainingEnabled()) throw new NotFoundException("仅开发环境支持自动训练");
    const controller = new AbortController();
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.anime.devTrainEnhance(body, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 调用当前连接的教师模型训练并写入新的图像增强配置，浏览器断开时中止模型请求。
  @Post("projects/:id/image-enhance/train")
  async trainEnhance(@Param("id") id: string, @Body() body: TrainAnimeEnhanceDto, @Res({ passthrough: true }) res: Response) {
    const controller = new AbortController();
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.anime.trainEnhance(id, body, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 读取加密保存的两类模型连接，刷新页面后无需重填密钥。
  @Get("settings")
  getSettings() { return this.settings.load(); }

  // 服务端加密后原子写入本机配置，避免 API Key 明文落盘。
  @Put("settings")
  saveSettings(@Body() body: AnimeSettingsDto) { return this.settings.save(body); }

  // 通过后端代理拉取 OpenAI 兼容模型列表，请求不落地密钥。
  @Post("models")
  @ApiOperation({ summary: "获取模型列表" })
  listModels(@Body() body: AnimeModelsDto) { return this.settings.listModels(body); }

  // 读取最近的模型请求摘要，供连接面板排查耗时和失败原因，不含请求体与密钥。
  @Get("request-logs")
  requestLogs() { return { logs: this.anime.listRequestLogs() }; }

  // 按当前配置试生成一张原图，浏览器断开时取消上游请求。
  @Post("models/check-image")
  async checkImageModel(@Body() body: CheckAnimeImageModelDto, @Res({ passthrough: true }) res: Response) {
    const controller = new AbortController();
    // 正常响应结束时无需取消已完成的检测。
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.anime.checkImageModel(body, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 检查用于分镜及逐帧 HTML 的文字接口，页面断开时终止模型请求。
  @Post("models/check-text")
  async checkTextModel(@Body() body: AnimePlannerDto, @Res({ passthrough: true }) res: Response) {
    const controller = new AbortController();
    // 正常响应结束时保留已完成的检测结果。
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.anime.checkTextModel(body, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 为当前输入返回短续写，浏览器离开或等待超时后取消模型请求。
  @Post("models/continue-story")
  async continueStory(@Body() body: ContinueAnimeStoryDto, @Res({ passthrough: true }) res: Response) {
    const controller = new AbortController();
    // 已经正常结束的响应无需取消。
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    const timeout = setTimeout(() => controller.abort(), 15000);
    res.once("close", cancel);
    try { return await this.anime.continueStory(body.prompt, body.planner, controller.signal); }
    finally { clearTimeout(timeout); res.off("close", cancel); }
  }

  // 列出已保存的动漫制作任务摘要。
  @Get("projects")
  list() { return this.anime.list(); }

  // 后台任务队列：运行中、暂停与最近失败的片段，供统一暂停、继续或重试。
  @Get("tasks")
  async tasks() { return { tasks: await this.anime.tasks() }; }

  // 新建片段按请求选择直接生成 HTML 成片或生成分镜。
  @Post("projects")
  @ApiOperation({ summary: "创建动漫片段" })
  create(@Body() body: CreateAnimeDto) { return this.anime.create(body); }

  // 导入清单为待生成草稿，不调用模型。
  @Post("projects/import")
  importStoryboard(@Body() body: unknown) { return this.anime.importStoryboard(body); }

  // 从备份 ZIP 恢复为新的独立片段，补充仍可继续生成的进度。
  @Post("projects/import-backup")
  @UseInterceptors(FileInterceptor("file"))
  importBackup(@UploadedFile() file: { path: string }) { return this.anime.importBackup(file || { path: "" }); }

  // 批量删除多个制作记录，逐个校验上下文与剪辑引用。
  @Post("projects/batch-delete")
  batchDelete(@Body() body: BatchDeleteAnimeDto) { return this.edits.removeProjects(body.ids); }

  // 复制片段设定与生成方式，并为新任务分配独立编号。
  @Post("projects/:id/duplicate")
  duplicate(@Param("id") id: string) { return this.anime.duplicate(id); }

  // 读取当前任务完整分镜和进度。
  @Get("projects/:id")
  get(@Param("id") id: string) { return this.anime.get(id); }

  // 修改制作记录标题或标签，不触发任何模型请求。
  @Patch("projects/:id")
  updateProject(@Param("id") id: string, @Body() body: UpdateAnimeProjectDto) { return this.anime.updateProject(id, body); }

  // 删除制作记录及其产物，保留所有引用该片段的作品。
  @Delete("projects/:id")
  remove(@Param("id") id: string) { return this.edits.removeSourceProject(id); }

  // 保存该片段的上文与独立改动要求，不自动请求模型。
  @Patch("projects/:id/context")
  updateContext(@Param("id") id: string, @Body() body: AnimeContextDto) { return this.anime.updateContext(id, body); }

  // 无原画的片段允许解除连线。
  @Delete("projects/:id/context")
  clearContext(@Param("id") id: string) { return this.anime.clearContext(id); }

  // 预览实际用于衔接生成的上文末帧快照。
  @Get("projects/:id/context.png")
  async contextImage(@Param("id") id: string, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, no-cache");
    res.sendFile(await this.anime.contextFile(id));
  }

  // 保存生图之前的分镜与渲染方式，由服务验证内容。
  @Patch("projects/:id/storyboard")
  updateStoryboard(@Param("id") id: string, @Body() body: Storyboard & { frameRenderer?: AnimeFrameRenderer }) { return this.anime.updateStoryboard(id, body); }

  // 用当前模型连接在原任务上重新生成尚未完成的分镜。
  @Post("projects/:id/plan")
  plan(@Param("id") id: string, @Body() body: AnimePlannerDto) { return this.anime.plan(id, body); }

  // 修改当前片段的图像增强配置，只影响之后生成、重绘或手动增强的帧。
  @Patch("projects/:id/enhance")
  updateEnhance(@Param("id") id: string, @Body() body: AnimeEnhanceDto) { return this.anime.updateEnhance(id, body); }

  // 对已有原画执行图像增强，逐帧保留历史版本并等待任务完成。
  @Post("projects/:id/enhance")
  enhanceFrames(@Param("id") id: string, @Body() body: EnhanceAnimeFramesDto) { return this.anime.enhanceFrames(id, body); }

  // 按顺序生成缺失帧，不重做成功帧。
  @Post("projects/:id/generate")
  generate(@Param("id") id: string, @Body() body: GenerateAnimeDto) { return this.anime.generate(id, body); }

  // 只重绘指定帧，保持其他原画不变。
  @Post("projects/:id/frames/:index/regenerate")
  regenerate(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Body() body: RegenerateAnimeFrameDto) { return this.anime.regenerate(id, index, body); }

  // 对选中的原画按时间顺序应用同一条调整要求。
  @Post("projects/:id/frames/regenerate-batch")
  regenerateBatch(@Param("id") id: string, @Body() body: RegenerateAnimeBatchDto) { return this.anime.regenerateBatch(id, body); }

  // 暂停任务并等待当前请求取消。
  @Post("projects/:id/pause")
  pause(@Param("id") id: string) { return this.anime.pause(id); }

  // 按输入帧率启动编码和解码校验，可指定格式与画质。
  @Post("projects/:id/export")
  exportVideo(@Param("id") id: string, @Body() body: ExportAnimeDto) { return this.anime.exportVideo(id, body.fps, { format: body.format, crf: body.crf, preset: body.preset }); }

  // 同步编码 GIF 动图，浏览器断开时中止编码请求。
  @Post("projects/:id/export-gif")
  @ApiOperation({ summary: "导出 GIF 动图" })
  async exportGif(@Param("id") id: string, @Body() body: ExportGifDto, @Res({ passthrough: true }) res: Response) {
    const controller = new AbortController();
    // 正常响应结束后的 close 不视为取消。
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once("close", cancel);
    try { return await this.anime.exportGif(id, body?.fps, body?.scale ?? 50, controller.signal); }
    finally { res.off("close", cancel); }
  }

  // 上传角色或风格参考图，临时文件由服务校验并清理。
  @Post("projects/:id/references")
  @UseInterceptors(FileInterceptor("file"))
  addReference(@Param("id") id: string, @Query("kind") kind: string, @Query("name") name: string, @UploadedFile() file: { path: string }) {
    return this.anime.addReference(id, kind as AnimeReferenceKind, name, file || { path: "" });
  }

  // 读取任务登记过的参考图原图。
  @Get("projects/:id/references/:refId/image")
  async referenceImage(@Param("id") id: string, @Param("refId") refId: string, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
    res.sendFile(await this.anime.referenceFile(id, refId));
  }

  // 移除参考图登记并清理文件。
  @Delete("projects/:id/references/:refId")
  removeReference(@Param("id") id: string, @Param("refId") refId: string) { return this.anime.removeReference(id, refId); }

  // 图片路径由任务编号和帧号确定，不暴露任意文件读取能力。
  @Get("projects/:id/frames/:index")
  async frame(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, no-cache");
    res.sendFile(await this.anime.frameFile(id, index));
  }

  // 时间轴与封面墙使用缓存的缩略图，避免加载全尺寸原图。
  @Get("projects/:id/frames/:index/thumbnail.png")
  async frameThumbnail(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, no-cache");
    res.sendFile(await this.anime.frameThumbnail(id, index));
  }

  // 列出当前帧保留的历史重绘版本。
  @Get("projects/:id/frames/:index/history")
  frameHistory(@Param("id") id: string, @Param("index", ParseIntPipe) index: number) { return this.anime.frameHistory(id, index); }

  // 读取指定历史版本的原图用于对比。
  @Get("projects/:id/frames/:index/history/:revision")
  async historyFrame(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Param("revision", ParseIntPipe) revision: number, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
    res.sendFile(await this.anime.historyFrameFile(id, index, revision));
  }

  // 把历史版本恢复为当前原画。
  @Post("projects/:id/frames/:index/restore")
  restoreFrame(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Body() body: RestoreAnimeFrameDto) { return this.anime.restoreFrameVersion(id, index, body.revision); }

  // 下载完整分镜清单，可与原图一起保存或再次合成。
  @Get("projects/:id/storyboard.json")
  async manifest(@Param("id") id: string, @Res() res: Response) {
    res.setHeader("Content-Disposition", 'attachment; filename="storyboard.json"');
    res.json(await this.anime.manifest(id));
  }

  // 下载已经通过逐帧解码验证的视频，按实际导出格式命名。
  @Get("projects/:id/film")
  async film(@Param("id") id: string, @Res() res: Response) {
    const file = await this.anime.videoFile(id);
    res.download(file, file.endsWith(".webm") ? "anime.webm" : "anime.mp4");
  }

  // 兼容旧下载地址，同样按实际导出格式命名。
  @Get("projects/:id/film.mp4")
  async video(@Param("id") id: string, @Res() res: Response) {
    const file = await this.anime.videoFile(id);
    res.download(file, file.endsWith(".webm") ? "anime.webm" : "anime.mp4");
  }

  // 下载最近一次通过解码校验的 GIF。
  @Get("projects/:id/film.gif")
  async gif(@Param("id") id: string, @Res() res: Response) { res.download(await this.anime.gifFile(id), "anime.gif"); }

  // 下载全部已完成原图与分镜清单。
  @Get("projects/:id/originals.zip")
  async originals(@Param("id") id: string, @Res() res: Response) { res.download(await this.anime.archive(id), "anime-originals.zip"); }

  // 下载可恢复制作记录的备份包，包含任务记录、原画、源码、上下文快照与参考图。
  @Get("projects/:id/backup.zip")
  async backup(@Param("id") id: string, @Res() res: Response) { res.download(await this.anime.backup(id), "anime-backup.zip"); }
}
