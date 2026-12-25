import { ValidationPipe, type INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded, static as serveStatic } from "express";
import { AppModule } from "./app.module";
import { createServiceLogTee, resolveServiceLogFile } from "./dev-service-log";
import { UnifyExceptionFilter } from "./unify-exception.filter";

// 创建后端；桌面安装版同源提供构建页面，并由宿主选择本机随机端口。
export async function bootstrap(options: { port?: number; host?: string; frontendRoot?: string } = {}) {
  // 开发启动脚本显式开启本地日志，标准输出同时落入项目内 .chat-data/service.log。
  const stopDevLog = process.env.CHAT_DEV_STORAGE === "1" ? createServiceLogTee(resolveServiceLogFile()) : undefined;
  let app: INestApplication;
  try {
    app = await NestFactory.create(AppModule, { bodyParser: false });
  } catch (error) {
    stopDevLog?.();
    throw error;
  }
  // 正常停止开发服务时释放后台调度、网络请求和命令进程树。
  app.enableShutdownHooks();

  // 允许大体积多图片 Base64 请求，图片数量和单张大小不做业务限制。
  app.use(json({ limit: "512mb" }));
  app.use(urlencoded({ extended: true, limit: "512mb" }));
  if (options.frontendRoot) app.use(serveStatic(options.frontendRoot));
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new UnifyExceptionFilter());

  const documentOptions = new DocumentBuilder()
    .setTitle("LangGraph Nest API")
    .setDescription("DeepSeek 和 OpenAI 兼容模型接口")
    .setVersion("1.0")
    .addTag("LangGraph")
    .build();
  const document = SwaggerModule.createDocument(app, documentOptions);
  SwaggerModule.setup("api-docs", app, document);

  const port = options.port ?? Number(process.env.PORT || 32000);
  if (String(port).startsWith("517")) {
    throw new Error(`Nest 不允许使用 517 开头的端口，当前为 ${port}`);
  }
  if (options.host) await app.listen(port, options.host);
  else await app.listen(port);
  return app;
}

// 命令行开发启动保持原行为；安装版由内置子进程显式调用并接收就绪结果。
if (require.main === module) void bootstrap();
