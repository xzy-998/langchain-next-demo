import { Module } from "@nestjs/common";
import { AnimeController } from "./anime.controller";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";

@Module({ controllers: [AnimeController], providers: [AnimeService, AnimeMediaService, AnimeEditService] })
export class AnimeModule {}
