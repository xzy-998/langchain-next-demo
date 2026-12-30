import { Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { join } from "node:path";
import { AnimeController } from "./anime.controller";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeSettingsService } from "./anime-settings.service";
import { AnimeMediaService } from "./anime-media.service";
import { AnimeLibraryService } from "./anime-library.service";
import { LocalDiffusionService } from "./local-diffusion.service";
import { AnimeDiagnosticsService } from "./anime-diagnostics.service";
import { resolveAnimeOutputRoot } from "./anime-storage";
import { createAnimeUploadStorage } from "./anime-upload.storage";

@Module({
  imports: [MulterModule.registerAsync({
    // 读取环境配置后再确定暂存路径，和素材库使用同一输出根目录。
    useFactory: () => ({
      storage: createAnimeUploadStorage(join(resolveAnimeOutputRoot(), "media", "uploads")),
      limits: { fileSize: 512 * 1024 * 1024, files: 1, fields: 0 },
    }),
  })],
  controllers: [AnimeController],
  providers: [AnimeService, AnimeMediaService, AnimeEditService, AnimeSettingsService, AnimeLibraryService, LocalDiffusionService, AnimeDiagnosticsService],
})
export class AnimeModule {}
