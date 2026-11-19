import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded } from "express";
import type { NextFunction, Request, Response } from "express";
import { AppModule } from "./app.module";
import { UnifyExceptionFilter } from "./unify-exception.filter";

// 创建独立动漫后端并挂载全局配置
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const port = Number(process.env.PORT || 32200);
  if (String(port).startsWith("517")) {
    throw new Error(`动漫后端不允许使用 517 开头的端口，当前为 ${port}`);
  }

  // 随包后端只接受本机主机名以及动漫前端和接口文档的来源。
  const localMode = process.argv.includes("--electron-local");
  const localOrigins = localMode ? [
    `http://127.0.0.1:${port}`, `http://localhost:${port}`,
    "http://127.0.0.1:33200", "http://localhost:33200",
  ] : undefined;
  if (localOrigins) {
    app.use((request: Request, response: Response, next: NextFunction) => {
      const localHost = ["127.0.0.1", "localhost"].includes(request.hostname);
      const origin = request.get("Origin");
      if (!localHost || (origin && !localOrigins.includes(origin))) {
        response.sendStatus(403);
        return;
      }
      next();
    });
  }

  // 允许大体积多图片 Base64 请求，图片数量和单张大小不做业务限制。
  app.use(json({ limit: "512mb" }));
  app.use(urlencoded({ extended: true, limit: "512mb" }));
  app.enableCors(localOrigins ? { origin: localOrigins } : undefined);
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new UnifyExceptionFilter());

  const options = new DocumentBuilder()
    .setTitle("Anime Frame Studio API")
    .setDescription("逐帧动漫工坊后端接口")
    .setVersion("1.0")
    .addTag("Anime")
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup("api-docs", app, document);

  if (localMode) await app.listen(port, "127.0.0.1");
  else await app.listen(port);
}

bootstrap();
