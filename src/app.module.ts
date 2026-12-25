import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ChatModule } from "./chat/chat.module";
import { AutomationsModule } from "./automations/automations.module";
import { CodeReviewModule } from "./code-review/code-review.module";
import { McpModule } from "./mcp/mcp.module";
import { TrainingModule } from "./training/training.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    ChatModule,
    AutomationsModule,
    CodeReviewModule,
    McpModule,
    TrainingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
