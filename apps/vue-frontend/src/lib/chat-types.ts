import type { WorkflowRunState } from "../../../../src/workflows/workflow-types";

export type ChatMode = "agent" | "chat" | "plan";
export type Personality = "none" | "friendly" | "pragmatic";
export type ReasoningEffort = "minimal" | "low" | "medium" | "high" | "xhigh";
export type PermissionMode = "request" | "autoEdits" | "automatic" | "full";
export type ProviderItem = string;
export type ThreadActivity = "working" | "queued" | "idle" | "empty";
export type UiDensity = "comfortable" | "compact";

export type ImageAttachment = {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  size: number;
  kind?: "image" | "text";
  text?: string;
};

export function isTextAttachment(item: Pick<ImageAttachment, "kind" | "type">) {
  return item.kind === "text" || item.type === "application/json" || item.type.startsWith("text/");
}

export function isImageAttachment(item: Pick<ImageAttachment, "kind" | "type">) {
  return !isTextAttachment(item);
}

export function formatAttachmentSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) {
    const kb = size / 1024;
    return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function attachmentSummary(content: string, files: ImageAttachment[] = []) {
  const trimmed = content.trim();
  if (trimmed) return trimmed;
  const texts = files.filter(isTextAttachment);
  const images = files.filter(isImageAttachment);
  const parts: string[] = [];
  if (images.length) parts.push(`${images.length} 张图片`);
  if (texts.length) parts.push(texts.map((item) => item.name).join("、"));
  return parts.join(" · ") || "附件";
}

export type FileMention = { id: string; path: string; name: string };
export type SkillRef = { name: string; path?: string; displayName?: string };
export type PlanStep = { step: string; status: "pending" | "inProgress" | "completed" };
export type TokenUsage = { input: number; cached: number; output: number; reasoning: number };

export type ChatItemKind = "message" | "reasoning" | "plan" | "tool" | "compact" | "system" | "error" | "dispatch" | "diff";

// 自动分派卡片里的子任务视图，字段与后端 DispatchSubtask 对齐。
// 工具卡与分派子任务的状态文案：timeline、task-inspector 等处共用同一张表，避免措辞漂移。
export const TOOL_STATUS_LABELS: Record<string, string> = {
  running: "进行中",
  pending: "待确认",
  blocked: "已跳过",
  completed: "完成",
  error: "失败",
};

export const SUBTASK_STATUS_LABELS: Record<DispatchSubtaskView["status"], string> = {
  pending: "待执行",
  running: "进行中",
  completed: "已完成",
  failed: "失败",
  skipped: "未执行",
};

export type DispatchSubtaskView = {
  id: string;
  title: string;
  role: string;
  // 子任务具体要求：随分派快照落盘，中断续接时用于只重跑未完成子任务。
  objective?: string;
  kind: "research" | "work";
  dependsOn: string[];
  status: "pending" | "running" | "completed" | "failed" | "skipped";
  output?: string;
  error?: string;
};

export type ChatItem = {
  id: string;
  role: "user" | "assistant" | "system" | "tool" | "error";
  kind: ChatItemKind;
  text: string;
  title?: string;
  // 工具注册名（工具卡片用）：批准卡按它判断能否提供「本项目总是允许」。
  toolName?: string;
  // 工具结束时间：用于汇总行显示单步与整组耗时。
  finishedAt?: number;
  // 回合级 diff 卡：本回合新增变更的文件路径列表。
  diffFiles?: string[];
  // 回合补丁：回合开始基线干净时采集，撤销按钮据此回滚；基线脏时只标 turnPreDirty 警示。
  turnPatch?: string;
  turnNewFiles?: string[];
  turnRolledBack?: boolean;
  turnPreDirty?: boolean;
  images?: ImageAttachment[];
  // 多批次图片回合中断时已回答的图片数：续写只重发未回答的图片，避免整段答案重复。
  answeredImages?: number;
  // 回合开始时捕获的执行轨迹与模式：中断续接沿用原路由，避免中途切换开关或模式改变约束。
  turnDispatch?: boolean;
  turnMode?: ChatMode;
  mentions?: FileMention[];
  skill?: SkillRef;
  plan?: PlanStep[];
  detail?: Record<string, unknown>;
  streamId?: string;
  interrupted?: boolean;
  createdAt?: number;
  agentName?: string;
  workflowAttemptId?: string;
  feedback?: "up" | "down";
  // 自动分派卡片：子任务列表与实时状态。
  subtasks?: DispatchSubtaskView[];
};

export type QueuedDraft = {
  id: string;
  content: string;
  images: ImageAttachment[];
  mentions?: FileMention[];
  skill?: SkillRef;
};

export type Thread = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  archived: boolean;
  pinned?: boolean;
  mode: ChatMode;
  goal: string;
  // 自主推进已连续执行的轮数（运行态，不持久化）：防止目标未达成时无限续跑。
  goalRounds?: number;
  items: ChatItem[];
  queued: QueuedDraft[];
  compactedSummary: string;
  // 稳定历史窗口的已发送起点：避免逐回合滑动的 .slice(-40) 让供应商前缀缓存整段失效。
  historyWindow?: { compactAt: number; start: number };
  workflow?: WorkflowRunState;
  projectId?: string;
  temporary?: boolean;
  // 软删除标记：带此字段的会话位于缓存回收站，24 小时后自动清除，期间可恢复。
  deletedAt?: number;
  // 当前会话累计实际执行用时（毫秒）：只累计运行中的回合，不包含闲置时间。
  activeMs?: number;
};

export type ChatProject = {
  id: string;
  name: string;
  createdAt: number;
  // 关联的本机项目文件夹：新建项目时经系统目录选择框选取。
  folderPath?: string;
};

export type MemorySource = "manual" | "auto";

// 记忆分类：user 用户偏好与画像；feedback 对助手工作方式的反馈；project 项目约定与背景；reference 外部资源指针。
export type MemoryType = "user" | "feedback" | "project" | "reference";

export const MEMORY_TYPES: MemoryType[] = ["user", "feedback", "project", "reference"];

export type MemoryItem = {
  id: string;
  type: MemoryType;
  // 一行摘要：随索引常驻注入，模型据此判断相关性并按需读取完整内容。
  description: string;
  // 完整内容：只在 read_memory 按需读取或无工具回合全量注入。
  content: string;
  createdAt: number;
  updatedAt: number;
  source: MemorySource;
};

export type SlashCommand = {
  name: string;
  description: string;
  args?: string;
  needsWorkspace?: boolean;
  desktopOnly?: boolean;
  plugin: string;
  run: (args: string) => void | Promise<void>;
};

export type SkillRecord = {
  name: string;
  description: string;
  prompt: string;
  enabled: boolean;
};
