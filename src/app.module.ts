import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { join } from "node:path";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AnimeModule } from "./anime/anime.module";
import { resolveAnimeRuntimeRoot } from "./anime/anime-storage";

const runtimeRoot = resolveAnimeRuntimeRoot();

// 动漫分支根模块只注册本产品需要的服务，避免会话能力进入独立运行时。
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [join(runtimeRoot, ".env.local"), join(runtimeRoot, ".env")],
    }),
    AnimeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
