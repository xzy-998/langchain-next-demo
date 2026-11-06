import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Res, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { join, resolve } from "node:path";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { AnimeContextDto, AnimeCredentialsDto, CreateAnimeDto, ExportAnimeDto, RegenerateAnimeFrameDto } from "./anime.dto";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { createAnimeUploadStorage } from "./anime-upload.storage";
import type { Storyboard } from "./anime.types";

const uploadDirectory = join(resolve(process.env.ANIME_OUTPUT_DIR || join(process.cwd(), "output", "anime")), "media", "uploads");

@ApiTags("逐帧动漫")
@Controller("api/anime")
export class AnimeController {
  constructor(private readonly anime: AnimeService, private readonly edits: AnimeEditService, private readonly media: AnimeMediaService) {}

  // 列出服务器已完整归一化的本地视频和音乐素材。
  @Get("media")
  listMedia() { return this.media.list(); }

  // 上传采用磁盘暂存，浏览器取消连接时中止转码，所有临时文件由导入服务释放。
  @Post("media/:kind")
  @UseInterceptors(FileInterceptor("file", { storage: createAnimeUploadStorage(uploadDirectory), limits: { fileSize: 512 * 1024 * 1024, files: 1, fields: 0 } }))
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

  // 下载经实际解码检查的最近一次剪辑成品。
  @Get("edits/:id/film.mp4")
  async editVideo(@Param("id") id: string, @Res() res: Response) { res.download(await this.edits.videoFile(id), "anime-edited.mp4"); }

  // 读取编码器能力和支持的最高帧率。
  @Get("capabilities")
  capabilities() { return this.anime.capabilities(); }

  // 列出已保存的动漫制作任务摘要。
  @Get("projects")
  list() { return this.anime.list(); }

  // 创建任务并开始生成分镜，图片生成由使用者另行启动。
  @Post("projects")
  @ApiOperation({ summary: "将描述拆分为完整逐帧分镜" })
  create(@Body() body: CreateAnimeDto) { return this.anime.create(body); }

  // 导入本地完整分镜为新草稿，不触发任何付费模型调用。
  @Post("projects/import")
  importStoryboard(@Body() body: unknown) { return this.anime.importStoryboard(body); }

  // 复用已有分镜，并为新任务分配独立编号。
  @Post("projects/:id/duplicate")
  duplicate(@Param("id") id: string) { return this.anime.duplicate(id); }

  // 读取当前任务完整分镜和进度。
  @Get("projects/:id")
  get(@Param("id") id: string) { return this.anime.get(id); }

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

  // 保存生成图片之前的分镜修改，服务端逐字段验证内容。
  @Patch("projects/:id/storyboard")
  updateStoryboard(@Param("id") id: string, @Body() body: Storyboard) { return this.anime.updateStoryboard(id, body); }

  // 按顺序生成缺失帧，不重做成功帧。
  @Post("projects/:id/generate")
  generate(@Param("id") id: string, @Body() body: AnimeCredentialsDto) { return this.anime.generate(id, body); }

  // 只重绘指定帧，保持其他原画不变。
  @Post("projects/:id/frames/:index/regenerate")
  regenerate(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Body() body: RegenerateAnimeFrameDto) { return this.anime.regenerate(id, index, body); }

  // 暂停任务并等待当前请求取消。
  @Post("projects/:id/pause")
  pause(@Param("id") id: string) { return this.anime.pause(id); }

  // 按输入帧率启动 MP4 编码和解码校验。
  @Post("projects/:id/export")
  exportVideo(@Param("id") id: string, @Body() body: ExportAnimeDto) { return this.anime.exportVideo(id, body.fps); }

  // 图片路径由任务编号和帧号确定，不暴露任意文件读取能力。
  @Get("projects/:id/frames/:index")
  async frame(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, no-cache");
    res.sendFile(await this.anime.frameFile(id, index));
  }

  // 下载完整分镜清单，可与原图一起保存或再次合成。
  @Get("projects/:id/storyboard.json")
  async manifest(@Param("id") id: string, @Res() res: Response) {
    res.setHeader("Content-Disposition", 'attachment; filename="storyboard.json"');
    res.json(await this.anime.manifest(id));
  }

  // 下载已经通过逐帧解码验证的视频。
  @Get("projects/:id/film.mp4")
  async video(@Param("id") id: string, @Res() res: Response) { res.download(await this.anime.videoFile(id), "anime.mp4"); }

  // 下载全部已完成原图与分镜清单。
  @Get("projects/:id/originals.zip")
  async originals(@Param("id") id: string, @Res() res: Response) { res.download(await this.anime.archive(id), "anime-originals.zip"); }
}
