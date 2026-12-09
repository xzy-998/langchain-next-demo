import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsObject, IsOptional, IsString, Length, Matches } from "class-validator";

export class McpServerInputDto {
  @ApiProperty({ description: "服务器展示名", example: "文件助手" })
  @IsString({ message: "服务器名称必须是字符串" })
  @Length(1, 60, { message: "服务器名称长度必须在 1～60 字之间" })
  name!: string;

  @ApiProperty({ description: "传输类型：stdio 本地命令或 http 远程服务", enum: ["stdio", "http"] })
  @IsIn(["stdio", "http"], { message: "transport 必须是 stdio 或 http" })
  transport!: "stdio" | "http";

  @ApiPropertyOptional({ description: "工具名标识（mcp__<key>__<tool>），缺省时从名称生成", example: "files" })
  @IsOptional()
  @IsString({ message: "工具名标识必须是字符串" })
  @Matches(/^[\w-]{1,40}$/, { message: "工具名标识只能是字母数字下划线短横线，1～40 字" })
  key?: string;

  @ApiPropertyOptional({ description: "是否启用；创建后自动连接启用的服务器" })
  @IsOptional()
  @IsBoolean({ message: "enabled 必须是布尔值" })
  enabled?: boolean;

  @ApiPropertyOptional({ description: "stdio：启动命令", example: "npx" })
  @IsOptional()
  @IsString({ message: "command 必须是字符串" })
  command?: string;

  @ApiPropertyOptional({ description: "stdio：命令参数", example: ["-y", "@modelcontextprotocol/server-filesystem", "D:/data"] })
  @IsOptional()
  @IsArray({ message: "args 必须是字符串数组" })
  @IsString({ each: true, message: "args 每项必须是字符串" })
  @ArrayMaxSize(64, { message: "args 最多 64 项" })
  args?: string[];

  @ApiPropertyOptional({ description: "stdio：子进程环境变量，按条覆盖默认环境" })
  @IsOptional()
  @IsObject({ message: "env 必须是字符串键值对象" })
  env?: Record<string, string>;

  @ApiPropertyOptional({ description: "stdio：子进程工作目录" })
  @IsOptional()
  @IsString({ message: "cwd 必须是字符串" })
  cwd?: string;

  @ApiPropertyOptional({ description: "http：服务地址", example: "http://127.0.0.1:9100/mcp" })
  @IsOptional()
  @IsString({ message: "url 必须是字符串" })
  url?: string;

  @ApiPropertyOptional({ description: "http：附加请求头" })
  @IsOptional()
  @IsObject({ message: "headers 必须是字符串键值对象" })
  headers?: Record<string, string>;
}

// 更新用同一套字段但全部可选：未提供的字段保持原值。
export class McpServerUpdateDto {
  @ApiPropertyOptional({ description: "服务器展示名" })
  @IsOptional()
  @IsString({ message: "服务器名称必须是字符串" })
  @Length(1, 60, { message: "服务器名称长度必须在 1～60 字之间" })
  name?: string;

  @ApiPropertyOptional({ description: "传输类型", enum: ["stdio", "http"] })
  @IsOptional()
  @IsIn(["stdio", "http"], { message: "transport 必须是 stdio 或 http" })
  transport?: "stdio" | "http";

  @ApiPropertyOptional({ description: "工具名标识" })
  @IsOptional()
  @IsString({ message: "工具名标识必须是字符串" })
  @Matches(/^[\w-]{1,40}$/, { message: "工具名标识只能是字母数字下划线短横线，1～40 字" })
  key?: string;

  @ApiPropertyOptional({ description: "是否启用" })
  @IsOptional()
  @IsBoolean({ message: "enabled 必须是布尔值" })
  enabled?: boolean;

  @ApiPropertyOptional({ description: "stdio：启动命令" })
  @IsOptional()
  @IsString({ message: "command 必须是字符串" })
  command?: string;

  @ApiPropertyOptional({ description: "stdio：命令参数" })
  @IsOptional()
  @IsArray({ message: "args 必须是字符串数组" })
  @IsString({ each: true, message: "args 每项必须是字符串" })
  @ArrayMaxSize(64, { message: "args 最多 64 项" })
  args?: string[];

  @ApiPropertyOptional({ description: "stdio：子进程环境变量" })
  @IsOptional()
  @IsObject({ message: "env 必须是字符串键值对象" })
  env?: Record<string, string>;

  @ApiPropertyOptional({ description: "stdio：子进程工作目录" })
  @IsOptional()
  @IsString({ message: "cwd 必须是字符串" })
  cwd?: string;

  @ApiPropertyOptional({ description: "http：服务地址" })
  @IsOptional()
  @IsString({ message: "url 必须是字符串" })
  url?: string;

  @ApiPropertyOptional({ description: "http：附加请求头" })
  @IsOptional()
  @IsObject({ message: "headers 必须是字符串键值对象" })
  headers?: Record<string, string>;
}

export class McpCallDto {
  @ApiProperty({ description: "服务器 id 或工具名标识 key", example: "3f2b8c9e-..." })
  @IsString({ message: "serverId 必须是字符串" })
  serverId!: string;

  @ApiProperty({ description: "服务器侧工具名", example: "read_file" })
  @IsString({ message: "tool 必须是字符串" })
  tool!: string;

  @ApiPropertyOptional({ description: "工具入参对象" })
  @IsOptional()
  @IsObject({ message: "arguments 必须是对象" })
  arguments?: Record<string, unknown>;
}
