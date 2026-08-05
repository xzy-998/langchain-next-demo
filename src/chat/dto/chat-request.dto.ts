import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ChatRequestDto {
  @ApiProperty({ description: "用户问题", example: "请介绍一下 LangChain" })
  @IsString({ message: "问题必须是字符串" })
  @IsNotEmpty({ message: "请输入问题" })
  message: string;

  @ApiProperty({ description: "模型服务 API Key", example: "sk-xxxx" })
  @IsString({ message: "API Key 必须是字符串" })
  @IsNotEmpty({ message: "请填写 API Key" })
  apiKey: string;

  @ApiProperty({ description: "OpenAI 兼容接口地址", example: "https://api.deepseek.com" })
  @IsString({ message: "Base URL 必须是字符串" })
  @IsNotEmpty({ message: "请填写 Base URL" })
  baseUrl: string;

  @ApiProperty({ description: "模型名称", example: "deepseek-chat" })
  @IsString({ message: "模型名必须是字符串" })
  @IsNotEmpty({ message: "请填写模型名" })
  model: string;
}
