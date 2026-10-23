import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Res } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { AnimeCredentialsDto, CreateAnimeDto, ExportAnimeDto } from "./anime.dto";
import { AnimeService } from "./anime.service";
import type { Storyboard } from "./anime.types";

@ApiTags("逐帧动漫")
@Controller("api/anime")
export class AnimeController {
  constructor(private readonly anime: AnimeService) {}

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

  // 读取当前任务完整分镜和进度。
  @Get("projects/:id")
  get(@Param("id") id: string) { return this.anime.get(id); }

  // 保存生成图片之前的分镜修改，服务端逐字段验证内容。
  @Patch("projects/:id/storyboard")
  updateStoryboard(@Param("id") id: string, @Body() body: Storyboard) { return this.anime.updateStoryboard(id, body); }

  // 按顺序生成缺失帧，不重做成功帧。
  @Post("projects/:id/generate")
  generate(@Param("id") id: string, @Body() body: AnimeCredentialsDto) { return this.anime.generate(id, body); }

  // 暂停任务并等待当前请求取消。
  @Post("projects/:id/pause")
  pause(@Param("id") id: string) { return this.anime.pause(id); }

  // 按输入帧率启动 MP4 编码和解码校验。
  @Post("projects/:id/export")
  exportVideo(@Param("id") id: string, @Body() body: ExportAnimeDto) { return this.anime.exportVideo(id, body.fps); }

  // 图片路径由任务编号和帧号确定，不暴露任意文件读取能力。
  @Get("projects/:id/frames/:index")
  async frame(@Param("id") id: string, @Param("index", ParseIntPipe) index: number, @Res() res: Response) {
    res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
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
