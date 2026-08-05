import { Body, Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ChatService } from "./chat.service";
import { ChatRequestDto } from "./dto/chat-request.dto";
import { ModelsRequestDto } from "./dto/models-request.dto";

@ApiTags("LangChain")
@Controller("api")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // 接收问题并返回 LangChain 模型回答
  @Post("chat")
  @ApiOperation({ summary: "调用模型完成对话" })
  async chat(@Body() body: ChatRequestDto) {
    return this.chatService.chat(body);
  }

  // 读取 OpenAI 兼容接口提供的模型列表
  @Post("models")
  @ApiOperation({ summary: "获取模型列表" })
  async getModels(@Body() body: ModelsRequestDto) {
    return this.chatService.getModels(body);
  }
}
