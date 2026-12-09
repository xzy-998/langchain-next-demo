import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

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

export class ModelTestRequestDto {
  @ApiProperty({ description: "模型服务 API Key", example: "sk-xxxx" })
  @IsString({ message: "API Key 必须是字符串" })
  @IsNotEmpty({ message: "请填写 API Key" })
  apiKey: string;

  @ApiProperty({ description: "OpenAI 兼容接口地址", example: "https://api.deepseek.com" })
  @IsString({ message: "Base URL 必须是字符串" })
  @IsNotEmpty({ message: "请填写 Base URL" })
  baseUrl: string;

  @ApiProperty({ description: "用于测试的模型 ID", example: "deepseek-chat" })
  @IsString({ message: "模型名必须是字符串" })
  @IsNotEmpty({ message: "请填写模型名" })
  model: string;

  @ApiPropertyOptional({ description: "客户端超时毫秒数（测试用）", example: 60000 })
  @IsOptional()
  @IsNumber({}, { message: "超时毫秒数必须是数字" })
  @Max(120000, { message: "超时上限 120 秒" })
  @Min(200, { message: "超时下限 200 毫秒" })
  timeoutMs?: number;
}
