import type { ChatItem, Thread } from "./chat-types";
import type { BackendDataStorage } from "./data-cleanup";

// 按 UTF-8 字节估算本地 JSON 记录大小；与清理统计使用同一估算口径。
function estimateJsonBytes(value: unknown) {
  try {
    return new TextEncoder().encode(JSON.stringify(value) ?? "").length;
  } catch {
    return 0;
  }
}

/** 后端托管工作树副本的单条信息，字段与 /api/data/worktrees 对齐。 */
export type DeviceStorageWorktree = {
  id: string;
  branch: string;
  repositoryPath: string;
  path: string;
  sizeBytes: number;
  modifiedAt: number;
  active: boolean;
};

/** 后端工作树目录统计与副本列表。 */
export type DeviceStorageWorktrees = {
  directory: string;
  totalBytes: number;
  count: number;
  activeCount: number;
  entries: DeviceStorageWorktree[];
};

/** 单个工作树副本清理结果。 */
export type DeviceStorageWorktreeRemoval = {
  id: string;
  ok: boolean;
  removedBytes: number;
  message: string;
};

/** 工作树清理接口响应：逐项结果与清理后的最新工作树统计。 */
export type DeviceStorageWorktreeRemoveResponse = {
  results: DeviceStorageWorktreeRemoval[];
  storage: DeviceStorageWorktrees;
};

export type DeviceStorageCategoryKey = "chat" | "subagent" | "archived" | "shared" | "worktree" | "other";

/** 设备存储分类的界面文案与说明，顺序即分段条与明细的展示顺序。 */
export const DEVICE_STORAGE_CATEGORIES: Array<{ key: DeviceStorageCategoryKey; label: string; description: string }> = [
  { key: "chat", label: "聊天", description: "未归档会话的消息、工具输出与附图" },
  { key: "subagent", label: "子智能体", description: "自动分派的子任务、产出与工作流运行状态" },
  { key: "archived", label: "已归档聊天", description: "归档会话的完整消息与工具记录" },
  { key: "shared", label: "共享历史记录", description: "草稿、输入历史、用量统计、记忆、技能、项目与回收站" },
  { key: "worktree", label: "工作树副本", description: "应用数据目录 worktrees 下的分支任务副本" },
  { key: "other", label: "其他", description: "服务日志、审批白名单、自动化配置与其他本地运行文件" },
];

/** 设备存储总览的分类字节数，所有分类之和等于 totalBytes。 */
export type DeviceStorageBreakdown = {
  chatBytes: number;
  subagentBytes: number;
  archivedBytes: number;
  sharedBytes: number;
  worktreeBytes: number;
  otherBytes: number;
  totalBytes: number;
  chatCount: number;
  subagentCount: number;
  archivedCount: number;
  worktreeCount: number;
};

/** 本地共享记录输入：与 store 中参与持久化的各区域对应。 */
export type DeviceStorageSharedInput = {
  drafts: Record<string, unknown>;
  promptHistory: unknown[];
  usageStats: Record<string, unknown>;
  memories: unknown[];
  customSkills: unknown[];
  projects: unknown[];
  deletedThreads: unknown[];
};

export type DeviceStorageSegment = { key: DeviceStorageCategoryKey; label: string; description: string; bytes: number; percent: number };

// 运行在 Node 测试环境时 import.meta.env 不存在，按生产默认地址处理。
const env = (import.meta as ImportMeta & { env?: { DEV?: boolean; VITE_API_BASE_URL?: string } }).env;
const apiBaseUrl = env?.DEV ? "" : (env?.VITE_API_BASE_URL || "http://localhost:32000");

// 请求工作树统计接口，错误响应优先展示后端返回的具体原因。
async function requestJson<T>(route: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${route}`, init);
  if (!response.ok) {
    let message = `请求失败（${response.status}）`;
    try {
      const body = await response.json() as { error?: string; message?: string };
      if (typeof body.error === "string" && body.error) message = body.error;
      else if (typeof body.message === "string" && body.message) message = body.message;
    } catch {
      // 非 JSON 错误响应保留状态码提示。
    }
    throw new Error(message);
  }
  return await response.json() as T;
}

/** 读取后端托管工作树副本的列表与占用。 */
export function fetchWorktreeStorage() {
  return requestJson<DeviceStorageWorktrees>("/api/data/worktrees", { cache: "no-store" });
}

/** 清理选中的托管工作树副本并返回逐项结果与最新统计。 */
export function removeWorktrees(ids: string[]) {
  return requestJson<DeviceStorageWorktreeRemoveResponse>("/api/data/worktrees/remove", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
}

/** 判断条目是否属于子智能体产物：分派卡、子任务产出、工作流代理消息与工具卡。 */
export function isSubagentItem(item: ChatItem) {
  return item.kind === "dispatch" || Boolean(item.subtasks?.length) || Boolean(item.agentName) || Boolean(item.workflowAttemptId);
}

// 统计子任务条目数量：分派卡按子任务数计，其余子智能体条目按一条计。
function countSubagentItems(items: ChatItem[]) {
  return items.reduce((count, item) => count + (item.subtasks?.length ? item.subtasks.length : 1), 0);
}

/** 拆分单个会话的聊天与子智能体字节数；归档与临时会话由调用方分类。 */
export function splitThreadStorage(thread: Thread): { chatBytes: number; subagentBytes: number; subagentCount: number } {
  if (thread.archived || thread.temporary) return { chatBytes: 0, subagentBytes: 0, subagentCount: 0 };
  const subagentItems = thread.items.filter(isSubagentItem);
  const chatItems = thread.items.filter((item) => !isSubagentItem(item));
  const { workflow, ...threadWithoutWorkflow } = thread;
  let subagentBytes = 0;
  if (subagentItems.length) subagentBytes += estimateJsonBytes(subagentItems);
  if (workflow) subagentBytes += estimateJsonBytes(workflow);
  const chatBytes = estimateJsonBytes({ ...threadWithoutWorkflow, items: chatItems });
  return { chatBytes, subagentBytes, subagentCount: countSubagentItems(subagentItems) };
}

/** 汇总聊天、子智能体、归档、共享记录、工作树与其他运行数据的字节分布。 */
export function computeDeviceStorageBreakdown(input: {
  threads: Thread[];
  shared: DeviceStorageSharedInput;
  backend?: BackendDataStorage | null;
  worktrees?: DeviceStorageWorktrees | null;
}): DeviceStorageBreakdown {
  let chatBytes = 0;
  let subagentBytes = 0;
  let archivedBytes = 0;
  let chatCount = 0;
  let subagentCount = 0;
  let archivedCount = 0;
  for (const thread of input.threads) {
    if (!thread || thread.temporary) continue;
    if (thread.archived) {
      archivedBytes += estimateJsonBytes(thread);
      archivedCount += 1;
      continue;
    }
    const split = splitThreadStorage(thread);
    chatBytes += split.chatBytes;
    subagentBytes += split.subagentBytes;
    subagentCount += split.subagentCount;
    chatCount += 1;
  }
  const sharedBytes = estimateJsonBytes(input.shared);
  const worktrees = input.worktrees;
  const worktreeBytes = worktrees
    ? (Array.isArray(worktrees.entries) && worktrees.entries.length
      ? worktrees.entries.reduce((sum, entry) => sum + Math.max(0, Number(entry.sizeBytes) || 0), 0)
      : Math.max(0, Number(worktrees.totalBytes) || 0))
    : 0;
  const worktreeCount = worktrees ? (Array.isArray(worktrees.entries) ? worktrees.entries.length : Number(worktrees.count) || 0) : 0;
  const backend = input.backend;
  const fallbackOther = (backend?.serviceLog?.sizeBytes || 0) + (backend?.approvalAllowlist?.sizeBytes || 0);
  const otherBytes = backend && typeof backend.otherBytes === "number" && Number.isFinite(backend.otherBytes)
    ? Math.max(0, backend.otherBytes)
    : Math.max(0, fallbackOther);
  const totalBytes = chatBytes + subagentBytes + archivedBytes + sharedBytes + worktreeBytes + otherBytes;
  return {
    chatBytes,
    subagentBytes,
    archivedBytes,
    sharedBytes,
    worktreeBytes,
    otherBytes,
    totalBytes,
    chatCount,
    subagentCount,
    archivedCount,
    worktreeCount,
  };
}

const CATEGORY_BYTES_KEY: Record<DeviceStorageCategoryKey, keyof DeviceStorageBreakdown> = {
  chat: "chatBytes",
  subagent: "subagentBytes",
  archived: "archivedBytes",
  shared: "sharedBytes",
  worktree: "worktreeBytes",
  other: "otherBytes",
};

/** 生成带占比的分类分段，供总览分段条与明细共用同一份字节口径。 */
export function buildStorageSegments(breakdown: DeviceStorageBreakdown): DeviceStorageSegment[] {
  return DEVICE_STORAGE_CATEGORIES.map((category) => {
    const bytes = Math.max(0, Number(breakdown[CATEGORY_BYTES_KEY[category.key]]) || 0);
    const percent = breakdown.totalBytes > 0 ? Math.min(100, bytes / breakdown.totalBytes * 100) : 0;
    return { ...category, bytes, percent };
  });
}

/** 旧聊天预览中的一条聊天消息。 */
export type ThreadStoragePreviewMessage = { id: string; role: "user" | "assistant" | "system" | "other"; text: string };

/** 旧聊天预览中的一个子智能体结果。 */
export type ThreadStoragePreviewSubagent = { id: string; title: string; role: string; status: string; output: string; error: string };

/** 清理旧聊天前预览聊天消息与子智能体记录。 */
export type ThreadStoragePreview = {
  messages: ThreadStoragePreviewMessage[];
  messageTotal: number;
  subagents: ThreadStoragePreviewSubagent[];
  subagentTotal: number;
};

/** 裁剪长文本预览，保留开头并标注省略。 */
function truncatePreview(text: string, limit: number) {
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

/** 构建单个会话的旧聊天预览：最近消息与子智能体状态、输出摘要。 */
export function buildThreadStoragePreview(
  thread: Thread,
  options: { maxMessages?: number; maxSubagents?: number; maxText?: number } = {},
): ThreadStoragePreview {
  const maxMessages = Math.max(1, options.maxMessages ?? 4);
  const maxSubagents = Math.max(1, options.maxSubagents ?? 20);
  const maxText = Math.max(20, options.maxText ?? 240);
  const messageItems = thread.items.filter((item) => item.kind === "message" && item.role !== "tool" && item.text.trim());
  const messages: ThreadStoragePreviewMessage[] = messageItems.slice(-maxMessages).map((item) => ({
    id: item.id,
    role: item.role === "user" || item.role === "assistant" || item.role === "system" ? item.role : "other",
    text: truncatePreview(item.text, maxText),
  }));
  const subagentList: ThreadStoragePreviewSubagent[] = [];
  for (const item of thread.items) {
    if (!Array.isArray(item.subtasks)) continue;
    for (const sub of item.subtasks) {
      subagentList.push({
        id: sub.id,
        title: sub.title,
        role: sub.role,
        status: sub.status,
        output: truncatePreview(sub.output || "", maxText),
        error: truncatePreview(sub.error || "", maxText),
      });
    }
  }
  return {
    messages,
    messageTotal: messageItems.length,
    subagents: subagentList.slice(0, maxSubagents),
    subagentTotal: subagentList.length,
  };
}

/** 超过设定时间未更新的持久化会话候选，供清理旧聊天列表展示。 */
export type OldChatCandidate = {
  id: string;
  title: string;
  updatedAt: number;
  archived: boolean;
  running: boolean;
  blockReason: string;
  messageCount: number;
  subagentCount: number;
  subagentOutputCount: number;
  bytes: number;
  preview: ThreadStoragePreview;
};

/** 收集最后更新时间早于截止时间的会话；临时会话与仍在运行的会话不可清理。 */
export function collectOldChats(input: {
  threads: Thread[];
  now: number;
  olderThanMs: number;
  isRunning?: (thread: Thread) => boolean;
}): OldChatCandidate[] {
  const cutoff = input.now - Math.max(0, input.olderThanMs);
  const candidates: OldChatCandidate[] = [];
  for (const thread of input.threads) {
    if (!thread || thread.temporary) continue;
    if (!(thread.updatedAt < cutoff)) continue;
    const loading = Boolean(input.isRunning?.(thread));
    const workflowRunning = thread.workflow?.status === "running";
    const running = loading || workflowRunning;
    const subagentItems = thread.items.filter(isSubagentItem);
    const subagentCount = countSubagentItems(subagentItems);
    const subagentOutputCount = subagentItems.reduce((count, item) => {
      if (item.subtasks?.length) return count + item.subtasks.filter((sub) => Boolean(sub.output?.trim())).length;
      return count + (item.text.trim() ? 1 : 0);
    }, 0);
    candidates.push({
      id: thread.id,
      title: thread.title,
      updatedAt: thread.updatedAt,
      archived: Boolean(thread.archived),
      running,
      blockReason: workflowRunning ? "工作流正在运行，请先停止后再清理" : (loading ? "有回复正在生成，请先停止后再清理" : ""),
      messageCount: thread.items.filter((item) => item.kind === "message").length,
      subagentCount,
      subagentOutputCount,
      bytes: estimateJsonBytes(thread),
      preview: buildThreadStoragePreview(thread),
    });
  }
  return candidates.sort((left, right) => left.updatedAt - right.updatedAt);
}

/** 按保留最近数量计算待清理工作树：运行中的副本始终排除，不进入待删除集合。 */
export function selectWorktreesBeyondKeep(entries: DeviceStorageWorktree[], keep: number) {
  const keepCount = Math.max(0, Math.floor(Number(keep) || 0));
  const sorted = [...entries].sort((left, right) => (right.modifiedAt - left.modifiedAt) || left.id.localeCompare(right.id));
  return sorted.slice(keepCount).filter((entry) => !entry.active).map((entry) => entry.id);
}

/** 以本地时间格式化存储时间戳，非法值返回占位文本。 */
export function formatStorageTime(timestamp: number) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "未知时间";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
