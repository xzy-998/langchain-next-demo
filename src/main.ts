import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { NextFunction, Request, Response } from "express";
import type { AddressInfo } from "node:net";
import { AppModule } from "./app.module";
import { UnifyExceptionFilter } from "./unify-exception.filter";

// 创建动漫后端。独立安装包由同一服务提供前端和接口，避免固定端口冲突。
export async function bootstrap(options: { frontendRoot?: string; port?: number } = {}) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    // 退出独立应用时关闭本次服务的 HTTP 连接，不等待闲置连接超时。
    forceCloseConnections: Boolean(options.frontendRoot),
  });
  const port = options.port ?? Number(process.env.PORT || 32200);
  if (String(port).startsWith("517")) {
    throw new Error(`动漫后端不允许使用 517 开头的端口，当前为 ${port}`);
  }

  // 本机防护默认对所有启动入口生效：只接受本机主机名与白名单来源，接口只监听 127.0.0.1。
  // 需要临时对局域网开放时显式传入 --public-dev；安装版经 --electron-local 保持同样防护。
  const localMode = Boolean(options.frontendRoot) || !process.argv.includes("--public-dev");
  const localOrigins = options.frontendRoot ? [] : [
    `http://127.0.0.1:${port}`, `http://localhost:${port}`, "http://127.0.0.1:33200", "http://localhost:33200",
  ];
  if (localMode) {
    // 安装版只接受本次监听地址，拒绝其他网站调用本机接口。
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
  if (options.frontendRoot) {
    // 使用 Nest 自带的 Express 解析器，兼容 Win7 内置的 Node 16。
    app.useBodyParser("json", { limit: "512mb" });
    app.useBodyParser("urlencoded", { extended: true, limit: "512mb" });
    app.useStaticAssets(options.frontendRoot);
  } else {
    const { json, urlencoded } = require("express") as typeof import("express");
    app.use(json({ limit: "512mb" }));
    app.use(urlencoded({ extended: true, limit: "512mb" }));
  }
  app.enableCors(localMode ? { origin: localOrigins } : undefined);
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new UnifyExceptionFilter());

  const swaggerOptions = new DocumentBuilder()
    .setTitle("Anime Frame Studio API")
    .setDescription("逐帧动漫工坊后端接口")
    .setVersion("1.0")
    .addTag("Anime")
    .build();
  const document = SwaggerModule.createDocument(app, swaggerOptions);
  SwaggerModule.setup("api-docs", app, document);

  if (localMode) {
    await app.listen(port, "127.0.0.1");
    if (options.frontendRoot) {
      const address = app.getHttpServer().address() as AddressInfo;
      localOrigins.push(`http://127.0.0.1:${address.port}`);
    }
  } else await app.listen(port);
  return app;
}

// 保留开发和旧工作台的直接启动入口。
if (require.main === module) void bootstrap();
