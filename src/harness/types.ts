export type ChatMode = "agent" | "chat" | "plan";
export type Personality = "none" | "friendly" | "pragmatic";
export type ReasoningEffort = "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "ultra";
// autoEdits：文件写入自动放行，执行命令与 git 变更仍逐次确认（介于询问与全自动之间的中间档）。
export type PermissionMode = "request" | "autoEdits" | "automatic" | "full";

export type TokenUsage = {
  input: number;
  cached: number;
  output: number;
  reasoning: number;
};

export type HistoryMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type PlanStep = {
  step: string;
  status: "pending" | "inProgress" | "completed";
};

export type ToolDefinition = {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description?: string; required?: boolean }>;
  execute: (args: Record<string, unknown>, exec: { signal?: AbortSignal }) => Promise<unknown> | unknown;
  // 按回合可用性过滤：返回 false 时工具不出现在本轮 schema（如内联分派工具只对分派主回合可见）。
  available?: () => boolean;
};

export type TurnProgressPhase = "model" | "reasoning" | "answering" | "tool" | "parallel" | "approval";

export type TurnProgressData = {
  phase: TurnProgressPhase;
  round?: number;
  tool?: string;
  tools?: string[];
  toolIndex?: number;
  toolTotal?: number;
  parallel?: boolean;
};

export type StreamEvent =
  | { type: "reasoning"; data: { delta: string } }
  | { type: "message"; data: { delta: string } }
  | { type: "progress"; data: TurnProgressData }
  | { type: "tool"; data: { id: string; name: string; status: "pending" | "running" | "completed" | "error" | "blocked"; detail?: unknown } }
  | { type: "plan"; data: { steps: PlanStep[]; explanation?: string } }
  | { type: "usage"; data: TokenUsage }
  | { type: "done"; data: { answer: string; usage?: TokenUsage; contextTokens?: number } }
  | { type: "interrupted"; data: { answer: string; usage?: TokenUsage; contextTokens?: number } }
  | { type: "error"; data: { error: string } };

export type LlmConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  effort?: ReasoningEffort | string;
  fast?: boolean;
  // 会话标识：官方 OpenAI 接口用作 prompt_cache_key，让同一会话的请求稳定复用同一缓存路由。
  threadId?: string;
  // 测试报告及动态交接使用 JSON 约束，普通聊天保持原有文本格式。
  responseFormat?: "json_object";
  // 单次调用重试上限覆盖：分派规划等辅助请求需要快速失败时使用，缺省沿用全局策略。
  maxRetries?: number;
};

export type LoopInput = LlmConfig & {
  message: string;
  images?: Array<{ name: string; dataUrl: string }>;
  history?: HistoryMessage[];
  mode?: ChatMode;
  personality?: Personality;
  goal?: string;
  compactedSummary?: string;
  permission?: PermissionMode;
  // 提交/合并信息剥离 AI 署名尾注（Co-Authored-By/Generated with）；缺省开启，仅前端显式传 false 时关闭。
  stripAgentCredits?: boolean;
  threadId?: string;
  turnId?: string;
  allowedTools?: string[];
  roleInstruction?: string;
  // 长期记忆：摘要索引常驻注入；完整内容由 read_memory 工具按需读取（无工具回合全量注入）。
  memories?: MemoryPayload[];
  // 记忆注入模式覆盖：index 只注入索引，full 全量注入，off 不注入；缺省沿用按工具可用性自动选择。
  memoryMode?: "index" | "full" | "off";
  // 中断续接上下文：追加到当前用户消息尾部，告知模型中断前真实进度并从中断点继续。
  resumeContext?: string;
  // 前置分派完成后的子任务状态与产出：主回合据此直接整合最终回答。
  subtaskContext?: string;
};

// 单条长期记忆载荷：id/type/description 用于索引与按需读取，content 为完整内容。
export type MemoryPayload = {
  id?: string;
  type?: string;
  description?: string;
  content: string;
};

