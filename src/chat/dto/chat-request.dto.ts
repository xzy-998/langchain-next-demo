import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, Matches, ValidateNested } from "class-validator";

export class ChatHistoryMessageDto {
  @ApiProperty({ description: "角色", enum: ["user", "assistant", "system"] })
  @IsIn(["user", "assistant", "system"])
  role: "user" | "assistant" | "system";

  @ApiProperty({ description: "文本内容" })
  @IsString({ message: "历史内容必须是字符串" })
  content: string;
}

export class MemoryItemDto {
  @ApiPropertyOptional({ description: "记忆条目标识", example: "mm12" })
  @IsOptional()
  @IsString({ message: "记忆标识必须是字符串" })
  id?: string;

  @ApiPropertyOptional({ description: "记忆分类", enum: ["user", "feedback", "project", "reference"] })
  @IsOptional()
  @IsIn(["user", "feedback", "project", "reference"], { message: "记忆分类无效" })
  type?: "user" | "feedback" | "project" | "reference";

  @ApiPropertyOptional({ description: "一句话摘要（索引注入用）" })
  @IsOptional()
  @IsString({ message: "记忆摘要必须是字符串" })
  description?: string;

  @ApiProperty({ description: "记忆完整内容" })
  @IsString({ message: "记忆内容必须是字符串" })
  content: string;
}

export class ChatImageDto {
  @ApiProperty({ description: "图片文件名", example: "screen.png" })
  @IsString({ message: "图片名称必须是字符串" })
  @IsNotEmpty({ message: "图片名称不能为空" })
  name: string;

  @ApiProperty({ description: "图片 Data URL", example: "data:image/png;base64,iVBORw0KGgo..." })
  @IsString({ message: "图片内容必须是字符串" })
  @Matches(/^data:image\/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$/, { message: "图片格式不受支持" })
  dataUrl: string;
}

export class ChatResumeSubtaskDto {
  @ApiProperty({ description: "子任务标识" })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: "子任务标题" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: "子任务角色名" })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({ description: "子任务具体要求" })
  @IsString()
  @IsNotEmpty()
  objective: string;

  @ApiProperty({ description: "子任务类型", enum: ["research", "work"] })
  @IsIn(["research", "work"])
  kind: "research" | "work";

  @ApiProperty({ description: "依赖的子任务标识", type: [String] })
  @IsArray()
  @IsString({ each: true })
  dependsOn: string[];

  @ApiPropertyOptional({ description: "中断前状态", enum: ["pending", "running", "completed", "failed", "skipped"] })
  @IsOptional()
  @IsIn(["pending", "running", "completed", "failed", "skipped"])
  status?: "pending" | "running" | "completed" | "failed" | "skipped";

  @ApiPropertyOptional({ description: "中断前已有产出" })
  @IsOptional()
  @IsString()
  output?: string;

  @ApiPropertyOptional({ description: "中断前错误信息" })
  @IsOptional()
  @IsString()
  error?: string;
}

export class ChatRequestDto {
  @ApiProperty({ description: "用户问题", example: "请介绍一下 LangGraph" })
  @IsString({ message: "问题必须是字符串" })
  message: string;

  @ApiPropertyOptional({ description: "随消息发送的多张图片", type: [ChatImageDto] })
  @IsOptional()
  @IsArray({ message: "图片必须是数组" })
  @ValidateNested({ each: true })
  @Type(() => ChatImageDto)
  images?: ChatImageDto[];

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

  @ApiPropertyOptional({ description: "多轮对话历史", type: [ChatHistoryMessageDto] })
  @IsOptional()
  @IsArray({ message: "历史必须是数组" })
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryMessageDto)
  history?: ChatHistoryMessageDto[];

  @ApiPropertyOptional({ description: "推理力度" })
  @IsOptional()
  @IsIn(["minimal", "low", "medium", "high", "xhigh", "max", "ultra"])
  effort?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "ultra";

  @ApiPropertyOptional({ description: "对话模式", enum: ["agent", "chat", "plan"] })
  @IsOptional()
  @IsIn(["agent", "chat", "plan"])
  mode?: "agent" | "chat" | "plan";

  @ApiPropertyOptional({ description: "子智能体使用的 API Key，缺省时沿用主对话配置" })
  @IsOptional()
  @IsString({ message: "子智能体 API Key 必须是字符串" })
  subApiKey?: string;

  @ApiPropertyOptional({ description: "子智能体使用的接口地址，缺省时沿用主对话配置" })
  @IsOptional()
  @IsString({ message: "子智能体 Base URL 必须是字符串" })
  subBaseUrl?: string;

  @ApiPropertyOptional({ description: "子智能体使用的模型 ID，缺省时沿用主对话模型" })
  @IsOptional()
  @IsString({ message: "子智能体模型名必须是字符串" })
  subModel?: string;

  @ApiPropertyOptional({ description: "子智能体推理力度，缺省时沿用主对话配置" })
  @IsOptional()
  @IsIn(["minimal", "low", "medium", "high", "xhigh", "max", "ultra"])
  subEffort?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "ultra";

  @ApiPropertyOptional({ description: "语气", enum: ["none", "friendly", "pragmatic"] })
  @IsOptional()
  @IsIn(["none", "friendly", "pragmatic"])
  personality?: "none" | "friendly" | "pragmatic";

  @ApiPropertyOptional({ description: "持续目标" })
  @IsOptional()
  @IsString()
  goal?: string;

  @ApiPropertyOptional({ description: "长期记忆（含 id/分类/摘要/完整内容）", type: [MemoryItemDto] })
  @IsOptional()
  @IsArray({ message: "长期记忆必须是数组" })
  @ValidateNested({ each: true })
  @Type(() => MemoryItemDto)
  memories?: MemoryItemDto[];

  @ApiPropertyOptional({ description: "压缩后的对话摘要" })
  @IsOptional()
  @IsString()
  compactedSummary?: string;

  @ApiPropertyOptional({ description: "快速档" })
  @IsOptional()
  @IsBoolean()
  fast?: boolean;

  @ApiPropertyOptional({ description: "权限模式", enum: ["request", "autoEdits", "automatic", "full"] })
  @IsOptional()
  @IsIn(["request", "autoEdits", "automatic", "full"])
  permission?: "request" | "autoEdits" | "automatic" | "full";

  @ApiPropertyOptional({ description: "提交信息剥离 AI 署名尾注，默认开启" })
  @IsOptional()
  @IsBoolean()
  stripAgentCredits?: boolean;

  @ApiPropertyOptional({ description: "线程 ID" })
  @IsOptional()
  @IsString()
  threadId?: string;

  @ApiPropertyOptional({ description: "回合 ID" })
  @IsOptional()
  @IsString()
  turnId?: string;

  @ApiPropertyOptional({ description: "中断续接上下文：中断前的计划、工具结果、部分回答等真实进度" })
  @IsOptional()
  @IsString()
  resumeContext?: string;

  @ApiPropertyOptional({ description: "中断分派回合已有子任务进度", type: [ChatResumeSubtaskDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => ChatResumeSubtaskDto)
  resumeSubtasks?: ChatResumeSubtaskDto[];
}

export class ApproveToolDto {
  @ApiProperty({ description: "工具调用 ID" })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: "是否批准执行" })
  @IsBoolean()
  allow: boolean;

  @ApiPropertyOptional({ description: "同时加入本项目总是允许白名单" })
  @IsOptional()
  @IsBoolean()
  always?: boolean;
}

export class WorkspaceWriteDto {
  @ApiProperty({ description: "相对工作区的文件路径" })
  @IsString()
  @IsNotEmpty()
  path: string;

  @ApiProperty({ description: "文件内容" })
  @IsString()
  content: string;
}

export class WorkspaceRootDto {
  @ApiProperty({ description: "要切换到的工作区绝对路径目录" })
  @IsString()
  @IsNotEmpty()
  path: string;
}

// 切换或新建分支请求体：branch 为本地分支名，由工作区服务校验合法性。
export class WorkspaceBranchDto {
  @ApiProperty({ description: "本地分支名称" })
  @IsString()
  @IsNotEmpty()
  branch: string;
}

export class WorkspaceCommandDto {
  @ApiProperty({ description: "要在工作区根目录运行的命令" })
  @IsString()
  @IsNotEmpty()
  command: string;
}

export class CompactRequestDto {
  @ApiProperty({ description: "模型服务 API Key" })
  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @ApiProperty({ description: "OpenAI 兼容接口地址" })
  @IsString()
  @IsNotEmpty()
  baseUrl: string;

  @ApiProperty({ description: "模型名称" })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty({ description: "需要压缩的历史", type: [ChatHistoryMessageDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryMessageDto)
  history: ChatHistoryMessageDto[];
}
