export type ChatMode = "agent" | "chat" | "plan";
export type Personality = "none" | "friendly" | "pragmatic";
export type ReasoningEffort = "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "ultra";
export type PermissionMode = "request" | "automatic" | "full";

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
};

export type StreamEvent =
  | { type: "session"; data: { threadId: string; turnId: string } }
  | { type: "reasoning"; data: { delta: string } }
  | { type: "message"; data: { delta: string } }
  | { type: "tool"; data: { id: string; name: string; status: "pending" | "running" | "completed" | "error" | "blocked"; detail?: unknown } }
  | { type: "plan"; data: { steps: PlanStep[]; explanation?: string } }
  | { type: "usage"; data: TokenUsage }
  | { type: "done"; data: { answer: string; usage?: TokenUsage } }
  | { type: "interrupted"; data: { answer: string; usage?: TokenUsage } }
  | { type: "error"; data: { error: string } };

export type LlmConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  effort?: ReasoningEffort | string;
  fast?: boolean;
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
  threadId?: string;
  turnId?: string;
};

export type SessionEvent = {
  at: number;
  type: string;
  data: unknown;
};
