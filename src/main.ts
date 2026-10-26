import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded } from "express";
import { AppModule } from "./app.module";
import { UnifyExceptionFilter } from "./unify-exception.filter";

// 创建 Nest 应用并挂载全局配置
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  // 允许大体积多图片 Base64 请求，图片数量和单张大小不做业务限制。
  app.use(json({ limit: "512mb" }));
  app.use(urlencoded({ extended: true, limit: "512mb" }));
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new UnifyExceptionFilter());

  const options = new DocumentBuilder()
    .setTitle("LangGraph Nest API")
    .setDescription("DeepSeek 和 OpenAI 兼容模型接口")
    .setVersion("1.0")
    .addTag("LangGraph")
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup("api-docs", app, document);

  const port = Number(process.env.PORT || 32000);
  if (String(port).startsWith("517")) {
    throw new Error(`Nest 不允许使用 517 开头的端口，当前为 ${port}`);
  }
  await app.listen(port);
}

bootstrap();
