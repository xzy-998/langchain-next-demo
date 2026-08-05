import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ModelsRequestDto {
  @ApiProperty({ description: "模型服务 API Key", example: "sk-xxxx" })
  @IsString({ message: "API Key 必须是字符串" })
  @IsNotEmpty({ message: "请填写 API Key" })
  apiKey: string;

  @ApiProperty({ description: "OpenAI 兼容接口地址", example: "https://api.deepseek.com" })
  @IsString({ message: "Base URL 必须是字符串" })
  @IsNotEmpty({ message: "请填写 Base URL" })
  baseUrl: string;
}
