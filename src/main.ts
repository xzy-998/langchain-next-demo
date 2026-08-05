import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { UnifyExceptionFilter } from "./unify-exception.filter";

// 创建 Nest 应用并挂载全局配置
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new UnifyExceptionFilter());

  const options = new DocumentBuilder()
    .setTitle("LangChain Nest API")
    .setDescription("DeepSeek 和 OpenAI 兼容模型接口")
    .setVersion("1.0")
    .addTag("LangChain")
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup("api-docs", app, document);

  await app.listen(process.env.PORT || 32000);
}

bootstrap();
