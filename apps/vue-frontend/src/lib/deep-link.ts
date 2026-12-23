import type { ChatItem, ChatItemKind, ChatMode, DispatchSubtaskView, ImageAttachment, PlanStep, Thread } from "./chat-types";

// 深度链接协议与长度限制：Windows 命令行上限约 32767 字符，给协议前缀与参数留出冗余。
export const DEEP_LINK_SCHEME = "code998";
export const DEEP_LINK_MAX_LINK_LENGTH = 28000;
export const DEEP_LINK_MAX_TOKEN_LENGTH = 27900;
export const DEEP_LINK_MAX_JSON_BYTES = 2_000_000;

const DEEP_LINK_VERSION = 1;
const MAX_ITEMS = 2000;
const MAX_ITEM_TEXT = 20000;
const MAX_REASONING_TEXT = 12000;
const MAX_SUMMARY_TEXT = 8000;
const MAX_PLAN_STEPS = 40;
const MAX_SUBTASKS = 30;
const MAX_ATTACHMENTS = 3;
const MAX_ATTACHMENT_TEXT = 16000;
const MAX_ATTACHMENT_TOTAL = 48000;
const MAX_ATTACHMENT_DATA_URL = 512 * 1024;
const MAX_TOOL_ARG_LENGTH = 500;
const MAX_TOOL_RESULT_LENGTH = 2000;
const MAX_SUBTASK_OUTPUT = 4000;
const MAX_DIFF_TEXT = 8000;
const TOKEN_PATTERN = /^[zp]\.[A-Za-z0-9_-]{32,}$/;
const RESERVED_ARG_KEYS = new Set(["__proto__", "prototype", "constructor"]);
const ITEM_KINDS: ChatItemKind[] = ["message", "reasoning", "plan", "tool", "compact", "system", "error", "dispatch", "diff"];
const COMPACT_ITEM_KINDS: ChatItemKind[] = ["message", "plan", "compact", "system", "error"];
const ROLES = ["user", "assistant", "system", "tool", "error"] as const;
const MODES: ChatMode[] = ["agent", "chat", "plan"];
const TOOL_STATUSES = ["completed", "blocked", "error", "interrupted"];
const SUBTASK_STATUSES: DispatchSubtaskView["status"][] = ["pending", "running", "completed", "failed", "skipped"];
const PLAN_STATUSES: PlanStep["status"][] = ["pending", "inProgress", "completed"];

export type DeepLinkEncodeResult = {
  token: string;
  mode: "full" | "compact";
  omitted: string[];
};

export type DeepLinkDecodeResult = {
  thread: Thread;
  compacted: boolean;
};

type SnapshotOptions = {
  mode: "full" | "compact";
  maxItemChars?: number;
  maxMessages?: number;
  maxSummaryChars?: number;
  maxPlanSteps?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isFiniteTime(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function addOmitted(list: string[], message: string) {
  if (!list.includes(message)) list.push(message);
}

function clipText(text: string, limit: number, omitted?: string[], label = "内容"): string {
  if (text.length <= limit) return text;
  if (omitted) addOmitted(omitted, `${label}过长已截断`);
  return `${text.slice(0, limit)}…（${label}过长已截断）`;
}

function validThreadId(value: unknown): value is string {
  return typeof value === "string" && /^[\w-]{1,120}$/.test(value);
}

// 为重复条目生成不超长且不碰撞的 id：截短基础 id 给数字后缀留出位置。
function uniqueItemId(rawId: string, usedIds: Set<string>): string {
  let id = rawId;
  let suffix = 1;
  while (usedIds.has(id) && suffix < 10000) {
    const tail = `-${suffix}`;
    id = `${rawId.slice(0, 120 - tail.length)}${tail}`;
    suffix += 1;
  }
  return id;
}

// 会话 id 不合法时按原值哈希生成合法且稳定的替代 id，保证编码出的链接可被解码。
function snapshotThreadId(rawId: unknown): string {
  if (validThreadId(rawId)) return rawId;
  const value = typeof rawId === "string" ? rawId : "";
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) hash = ((hash * 33) ^ value.charCodeAt(index)) >>> 0;
  return `dl-${hash.toString(36)}`;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunk) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function gzipBytes(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const stream = new Blob([bytes as unknown as BlobPart]).stream().pipeThrough(new CompressionStream("gzip"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    return null;
  }
}

// 解压时逐块累计字节数，超过上限立即取消读取，避免压缩炸弹撑爆内存。
async function gunzipBytesWithin(bytes: Uint8Array, maxBytes: number): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  try {
    const stream = new Blob([bytes as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip"));
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return merged;
  } catch {
    return null;
  }
}

function readLegacyAttachmentText(dataUrl: string): string {
  if (!dataUrl.startsWith("data:")) return "";
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return "";
  const header = dataUrl.slice(0, comma);
  const body = dataUrl.slice(comma + 1);
  try {
    if (header.includes(";base64")) {
      const binary = atob(body);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(body);
  } catch {
    return "";
  }
}

function snapshotTextAttachments(raw: unknown, options: SnapshotOptions, omitted: string[], itemIndex: number, hasDroppedImages: { value: boolean }): ImageAttachment[] | undefined {
  if (!Array.isArray(raw) || !raw.length) return undefined;
  if (options.mode !== "full") {
    if (raw.some((entry) => !(isRecord(entry) && (entry.kind === "text" || String(entry.type || "").startsWith("text/") || entry.type === "application/json")))) hasDroppedImages.value = true;
    addOmitted(omitted, "附件未随精简链接传输");
    return undefined;
  }
  const files: ImageAttachment[] = [];
  let budget = MAX_ATTACHMENT_TOTAL;
  let droppedImages = 0;
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const isText = entry.kind === "text" || (typeof entry.type === "string" && (entry.type.startsWith("text/") || entry.type === "application/json"));
    if (!isText) {
      droppedImages += 1;
      continue;
    }
    if (files.length >= MAX_ATTACHMENTS || budget <= 0) {
      addOmitted(omitted, "部分文本附件已省略");
      continue;
    }
    const name = typeof entry.name === "string" && entry.name.trim() ? entry.name.trim().slice(0, 120) : `附件-${files.length + 1}`;
    const type = typeof entry.type === "string" && entry.type ? entry.type.slice(0, 80) : "text/plain";
    let text = typeof entry.text === "string" ? entry.text : "";
    if (!text && typeof entry.dataUrl === "string") text = readLegacyAttachmentText(entry.dataUrl);
    if (!text) continue;
    if (text.length > MAX_ATTACHMENT_TEXT) {
      text = text.slice(0, MAX_ATTACHMENT_TEXT);
      addOmitted(omitted, "文本附件过长已截断");
    }
    if (text.length > budget) {
      text = text.slice(0, budget);
      addOmitted(omitted, "文本附件过长已截断");
    }
    budget -= text.length;
    files.push({
      id: typeof entry.id === "string" && entry.id ? entry.id.slice(0, 120) : `dl-file-${itemIndex}-${files.length}`,
      name,
      type,
      // 文本附件不带 dataUrl 编码串，接收端按 text 重建，避免链接被 URL 编码膨胀。
      dataUrl: "",
      size: text.length,
      kind: "text",
      text,
    });
  }
  if (droppedImages > 0) {
    hasDroppedImages.value = true;
    addOmitted(omitted, `图片附件未随深度链接传输（${droppedImages} 张）`);
  }
  return files.length ? files : undefined;
}

function snapshotToolDetail(raw: unknown, omitted: string[]): Record<string, unknown> | undefined {
  if (!isRecord(raw)) return undefined;
  const detail: Record<string, unknown> = {};
  if (typeof raw.message === "string" && raw.message.trim()) detail.message = clipText(raw.message, 500, omitted, "工具说明");
  if (typeof raw.path === "string" && raw.path.trim()) detail.path = raw.path.trim().slice(0, 500);
  if (isRecord(raw.args)) {
    const args: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(raw.args).slice(0, 20)) {
      if (RESERVED_ARG_KEYS.has(key) || !/^[\w.-]{1,64}$/.test(key)) continue;
      if (typeof value === "string") args[key] = value.length > MAX_TOOL_ARG_LENGTH ? `${value.slice(0, MAX_TOOL_ARG_LENGTH)}…` : value;
      else if (typeof value === "number" || typeof value === "boolean") args[key] = value;
    }
    if (Object.keys(args).length) detail.args = args;
  }
  if (typeof raw.result === "string" && raw.result.trim()) detail.result = clipText(raw.result, MAX_TOOL_RESULT_LENGTH, omitted, "工具输出");
  return Object.keys(detail).length ? detail : undefined;
}

function snapshotSubtask(raw: unknown, omitted: string[]): DispatchSubtaskView | null {
  if (!isRecord(raw)) return null;
  const status: DispatchSubtaskView["status"] = raw.status === "pending" || raw.status === "running" ? "failed" : SUBTASK_STATUSES.includes(raw.status as DispatchSubtaskView["status"]) ? raw.status as DispatchSubtaskView["status"] : "failed";
  const kind: DispatchSubtaskView["kind"] = raw.kind === "research" ? "research" : "work";
  const id = typeof raw.id === "string" && raw.id ? raw.id.slice(0, 80) : "subtask";
  const title = typeof raw.title === "string" ? raw.title.slice(0, 160) : "子任务";
  const role = typeof raw.role === "string" ? raw.role.slice(0, 80) : "";
  const dependsOn = Array.isArray(raw.dependsOn) ? raw.dependsOn.filter((entry): entry is string => typeof entry === "string").slice(0, 20).map((entry) => entry.slice(0, 80)) : [];
  const view: DispatchSubtaskView = { id, title, role, kind, dependsOn, status };
  if (typeof raw.output === "string" && raw.output.trim()) view.output = clipText(raw.output, MAX_SUBTASK_OUTPUT, omitted, "子任务输出");
  if (status === "failed" && raw.status !== "failed") view.error = typeof raw.error === "string" && raw.error ? raw.error.slice(0, 500) : "已中断";
  else if (typeof raw.error === "string" && raw.error.trim()) view.error = raw.error.slice(0, 500);
  return view;
}

function snapshotPlan(raw: unknown, maxSteps: number, omitted: string[]): PlanStep[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  if (raw.length > maxSteps) addOmitted(omitted, "计划步骤过多已截断");
  const steps: PlanStep[] = [];
  for (const entry of raw.slice(0, maxSteps)) {
    if (!isRecord(entry) || typeof entry.step !== "string") continue;
    const status: PlanStep["status"] = PLAN_STATUSES.includes(entry.status as PlanStep["status"]) ? entry.status as PlanStep["status"] : "pending";
    steps.push({ step: entry.step.slice(0, 1000), status });
  }
  return steps.length ? steps : undefined;
}

function snapshotItem(raw: ChatItem, index: number, options: SnapshotOptions, omitted: string[], usedIds: Set<string>): ChatItem | null {
  if (!raw || typeof raw !== "object") return null;
  const kind = raw.kind;
  if (!ITEM_KINDS.includes(kind)) return null;
  const role = ROLES.includes(raw.role) ? raw.role : "assistant";
  const compact = options.mode === "compact";
  if (compact && !COMPACT_ITEM_KINDS.includes(kind)) return null;
  const id = uniqueItemId(validThreadId(raw.id) ? raw.id : `dl-item-${index}`, usedIds);
  usedIds.add(id);
  const maxChars = options.maxItemChars ?? 12000;
  const labelMap: Record<string, string> = { reasoning: "思考过程", message: "消息", plan: "计划", compact: "压缩摘要", system: "系统提示", error: "错误信息" };
  const rawText = typeof raw.text === "string" ? raw.text : "";
  let text = rawText;
  if (kind === "reasoning") text = clipText(rawText, Math.min(maxChars, MAX_REASONING_TEXT), omitted, "思考过程");
  else if (["message", "compact", "system", "error"].includes(kind)) text = clipText(rawText, maxChars, omitted, labelMap[kind] || "内容");
  else if (kind === "plan") text = clipText(rawText, 500, omitted, "计划标题");
  else if (kind === "tool" || kind === "dispatch" || kind === "diff") text = clipText(rawText, kind === "tool" ? 64 : 200, omitted, "标题");

  const item: ChatItem = { id, role, kind, text };
  if (typeof raw.title === "string" && raw.title.trim()) item.title = raw.title.trim().slice(0, 200);
  if (typeof raw.toolName === "string" && raw.toolName.trim()) item.toolName = raw.toolName.trim().slice(0, 100);
  if (typeof raw.agentName === "string" && raw.agentName.trim()) item.agentName = raw.agentName.trim().slice(0, 120);
  if (isFiniteTime(raw.createdAt)) item.createdAt = raw.createdAt;
  if (raw.feedback === "up" || raw.feedback === "down") item.feedback = raw.feedback;

  if (kind === "message") {
    const streaming = Boolean(raw.streamId) && role === "assistant";
    if (raw.interrupted === true || streaming) item.interrupted = true;
    const droppedImages = { value: false };
    const images = snapshotTextAttachments(raw.images, options, omitted, index, droppedImages);
    if (images?.length) item.images = images;
    if (droppedImages.value && !text.trim()) item.text = "[图片附件未随深度链接传输]";
  } else if (kind === "tool") {
    const status = raw.text === "running" || raw.text === "pending" ? "interrupted" : (TOOL_STATUSES.includes(raw.text) ? raw.text : "interrupted");
    item.text = status;
    if (isFiniteTime(raw.finishedAt)) item.finishedAt = raw.finishedAt;
    if (!compact) {
      const detail = snapshotToolDetail(raw.detail, omitted);
      if (detail) item.detail = detail;
    }
  } else if (kind === "plan") {
    const plan = snapshotPlan(raw.plan, options.maxPlanSteps ?? MAX_PLAN_STEPS, omitted);
    if (plan) item.plan = plan;
  } else if (kind === "dispatch") {
    const subtasks: DispatchSubtaskView[] = [];
    if (Array.isArray(raw.subtasks)) {
      if (raw.subtasks.length > MAX_SUBTASKS) addOmitted(omitted, "部分子任务已省略");
      for (const entry of raw.subtasks.slice(0, MAX_SUBTASKS)) {
        const sub = snapshotSubtask(entry, omitted);
        if (sub) subtasks.push(sub);
      }
    }
    item.subtasks = subtasks;
  } else if (kind === "diff") {
    const diffFiles = Array.isArray(raw.diffFiles) ? raw.diffFiles.filter((entry): entry is string => typeof entry === "string").slice(0, 100).map((entry) => entry.slice(0, 300)) : [];
    if (diffFiles.length) item.diffFiles = diffFiles;
    item.text = clipText(rawText, MAX_DIFF_TEXT, omitted, "改动摘要");
    // 补丁与新建文件只对本机工作区有效，跨设备链接不携带撤销能力。
    if (raw.turnPreDirty === true) item.turnPreDirty = true;
    if (raw.turnRolledBack === true) item.turnRolledBack = true;
  }
  return item;
}

// 生成可传输的会话快照：剥离本机运行态、大附件与工作区补丁，并对超长过程内容做截断。
function prepareThreadSnapshot(thread: Thread, options: SnapshotOptions): { thread: Thread; omitted: string[] } {
  const omitted: string[] = [];
  const now = Date.now();
  const createdAt = isFiniteTime(thread.createdAt) ? thread.createdAt : now;
  const updatedAt = isFiniteTime(thread.updatedAt) ? Math.max(createdAt, thread.updatedAt) : createdAt;
  const maxChars = options.maxItemChars ?? 12000;
  const maxSummaryChars = options.maxSummaryChars ?? (options.mode === "full" ? MAX_SUMMARY_TEXT : 4000);
  const maxMessages = options.maxMessages;
  const usedIds = new Set<string>();
  if (options.mode === "compact" && thread.items.some((entry) => !COMPACT_ITEM_KINDS.includes(entry.kind))) {
    addOmitted(omitted, "已精简过程记录");
  }
  let items: ChatItem[] = [];
  for (let index = 0; index < thread.items.length; index += 1) {
    const item = snapshotItem(thread.items[index], index, options, omitted, usedIds);
    if (item) items.push(item);
  }
  if (thread.goal?.trim()) addOmitted(omitted, "持续目标未随链接转移");
  if (thread.workflow) addOmitted(omitted, "协作工作流运行状态未随链接转移");
  if (thread.queued?.length) addOmitted(omitted, "排队消息未随链接转移");
  if (thread.items.some((item) => item.mentions?.length)) addOmitted(omitted, "文件引用未随链接转移");
  if (thread.items.some((item) => item.skill?.name)) addOmitted(omitted, "技能引用未随链接转移");

  if (maxMessages !== undefined && items.length) {
    let count = 0;
    let start = 0;
    for (let index = items.length - 1; index >= 0; index -= 1) {
      if (items[index].kind === "message") count += 1;
      if (count > maxMessages) {
        start = index + 1;
        break;
      }
    }
    if (start > 0) {
      items = items.slice(start);
      addOmitted(omitted, `已省略较早对话，仅保留最近 ${maxMessages} 条消息`);
    }
  }
  if (items.length > MAX_ITEMS) {
    items = items.slice(-MAX_ITEMS);
    addOmitted(omitted, "会话消息过多已截断");
  }

  const summary = typeof thread.compactedSummary === "string" ? clipText(thread.compactedSummary, maxSummaryChars, omitted, "压缩摘要") : "";
  const notes = omitted.slice(0, 12);
  if (notes.length) {
    // 说明项也计入会话条目上限，避免快照超过解码端允许的条数。
    if (items.length >= MAX_ITEMS) items = items.slice(-(MAX_ITEMS - 1));
    let noteId = "dl-note";
    let suffix = 1;
    while (usedIds.has(noteId)) {
      noteId = `dl-note-${suffix}`;
      suffix += 1;
    }
    usedIds.add(noteId);
    items.unshift({ id: noteId, role: "system", kind: "system", text: `深度链接说明：${notes.join("；")}`, createdAt });
  }

  const title = typeof thread.title === "string" && thread.title.trim() ? thread.title.trim().slice(0, 120) : "深度链接会话";
  const mode = MODES.includes(thread.mode) ? thread.mode : "agent";
  const projectId = validThreadId(thread.projectId) ? thread.projectId : undefined;
  return {
    thread: {
      id: snapshotThreadId(thread.id),
      title,
      createdAt,
      updatedAt,
      archived: false,
      mode,
      goal: "",
      items,
      queued: [],
      compactedSummary: summary,
      ...(projectId ? { projectId } : {}),
    },
    omitted,
  };
}

function isTokenText(value: string): boolean {
  return value.length <= DEEP_LINK_MAX_TOKEN_LENGTH && TOKEN_PATTERN.test(value);
}

function validToken(token: string | null | undefined): token is string {
  return typeof token === "string" && isTokenText(token);
}

// 序列化载荷并压缩为 base64url 令牌；超长返回 null，由上层降级或提示。
export async function encodeDeepLinkPayload(payload: unknown, maxTokenLength = DEEP_LINK_MAX_TOKEN_LENGTH): Promise<string | null> {
  let json = "";
  try {
    json = JSON.stringify({ ...(isRecord(payload) ? payload : {}), v: DEEP_LINK_VERSION });
  } catch {
    return null;
  }
  if (!json) return null;
  const bytes = new TextEncoder().encode(json);
  if (bytes.byteLength > DEEP_LINK_MAX_JSON_BYTES) return null;
  const compressed = await gzipBytes(bytes);
  const token = compressed ? `z.${bytesToBase64Url(compressed)}` : `p.${bytesToBase64Url(bytes)}`;
  return token.length <= Math.min(maxTokenLength, DEEP_LINK_MAX_TOKEN_LENGTH) ? token : null;
}

// 从完整链接、Web 哈希链接、#/chat?dl= 片段或裸令牌中提取令牌；格式不合法返回 null。
export function parseDeepLinkToken(raw: string): string | null {
  if (typeof raw !== "string") return null;
  let text = raw.trim();
  if (!text || text.length > DEEP_LINK_MAX_LINK_LENGTH) return null;
  if ((text.startsWith("<") && text.endsWith(">")) || (text.startsWith("\"") && text.endsWith("\"")) || (text.startsWith("'") && text.endsWith("'"))) {
    text = text.slice(1, -1).trim();
  }
  if (!text) return null;
  if (isTokenText(text)) return text;
  if (/^#\/chat\?/i.test(text)) {
    const token = new URLSearchParams(text.slice(text.indexOf("?") + 1)).get("dl");
    return validToken(token) ? token : null;
  }
  try {
    const url = new URL(text);
    const protocol = url.protocol.toLowerCase();
    if (protocol === `${DEEP_LINK_SCHEME}:`) {
      if (url.hostname.toLowerCase() !== "chat") return null;
      const token = url.searchParams.get("dl");
      return validToken(token) ? token : null;
    }
    if (protocol === "http:" || protocol === "https:") {
      if (!/^#\/chat(?:\?|$)/i.test(url.hash)) return null;
      const queryIndex = url.hash.indexOf("?");
      if (queryIndex < 0) return null;
      const token = new URLSearchParams(url.hash.slice(queryIndex + 1)).get("dl");
      return validToken(token) ? token : null;
    }
  } catch {
    return null;
  }
  return null;
}

// 快速判断输入是否为深度链接文本，供输入框发送前拦截，不触发解压。
export function isDeepLinkText(raw: string): boolean {
  return parseDeepLinkToken(raw) !== null;
}

export function buildDeepLinkUrl(token: string, scheme = DEEP_LINK_SCHEME): string {
  const safeScheme = /^[a-z][a-z0-9+.-]*$/i.test(scheme) ? scheme.toLowerCase() : DEEP_LINK_SCHEME;
  return `${safeScheme}://chat?dl=${token}`;
}

export function buildWebDeepLinkUrl(token: string, origin: string, pathname: string): string {
  return `${origin}${pathname}#/chat?dl=${token}`;
}

// 按完整 → 精简 → 逐级裁剪消息的阶梯生成令牌，任一档满足链接长度即返回。
export async function encodeThreadDeepLink(thread: Thread): Promise<DeepLinkEncodeResult | null> {
  const candidates: Array<{ mode: "full" | "compact"; options: SnapshotOptions }> = [
    { mode: "full", options: { mode: "full", maxItemChars: 12000, maxSummaryChars: MAX_SUMMARY_TEXT, maxPlanSteps: MAX_PLAN_STEPS } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 12000, maxSummaryChars: 8000, maxPlanSteps: 40 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 8000, maxMessages: 60, maxSummaryChars: 4000, maxPlanSteps: 30 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 6000, maxMessages: 40, maxSummaryChars: 3000, maxPlanSteps: 20 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 4000, maxMessages: 20, maxSummaryChars: 2000, maxPlanSteps: 12 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 2500, maxMessages: 10, maxSummaryChars: 1000, maxPlanSteps: 8 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 1500, maxMessages: 4, maxSummaryChars: 500, maxPlanSteps: 4 } },
    { mode: "compact", options: { mode: "compact", maxItemChars: 1200, maxMessages: 2, maxSummaryChars: 0, maxPlanSteps: 2 } },
  ];
  for (const candidate of candidates) {
    const snapshot = prepareThreadSnapshot(thread, candidate.options);
    const token = await encodeDeepLinkPayload({ thread: snapshot.thread, compacted: candidate.mode === "compact", omitted: snapshot.omitted });
    if (token) return { token, mode: candidate.mode, omitted: snapshot.omitted };
  }
  return null;
}

function decodeAttachment(raw: unknown): ImageAttachment | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || !raw.id || raw.id.length > 120) return null;
  if (typeof raw.name !== "string" || !raw.name.trim() || raw.name.length > 200) return null;
  if (typeof raw.type !== "string" || !raw.type || raw.type.length > 100) return null;
  const size = typeof raw.size === "number" && Number.isFinite(raw.size) && raw.size >= 0 ? raw.size : 0;
  const kind = raw.kind === "text" || raw.kind === "image" ? raw.kind : undefined;
  const text = raw.text;
  if (kind === "text" || raw.kind !== "image") {
    if (typeof text !== "string" || text.length > MAX_ATTACHMENT_TEXT + 1000) return null;
    let dataUrl = "";
    try {
      dataUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
    } catch {
      // 含孤立代理项等无法进行 URI 编码的文本视为无效附件，避免解码过程抛出异常。
      return null;
    }
    if (dataUrl.length > MAX_ATTACHMENT_DATA_URL) return null;
    return { id: raw.id, name: raw.name.trim(), type: raw.type, dataUrl, size, kind: "text", text };
  }
  const dataUrl = typeof raw.dataUrl === "string" ? raw.dataUrl : "";
  if (!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(dataUrl) || dataUrl.length > MAX_ATTACHMENT_DATA_URL) return null;
  return { id: raw.id, name: raw.name.trim(), type: raw.type, dataUrl, size, kind: "image" };
}

function decodePlan(raw: unknown): PlanStep[] | null {
  if (!Array.isArray(raw) || raw.length > 60) return null;
  const steps: PlanStep[] = [];
  for (const entry of raw) {
    if (!isRecord(entry) || typeof entry.step !== "string" || entry.step.length > 1200) return null;
    if (!PLAN_STATUSES.includes(entry.status as PlanStep["status"])) return null;
    steps.push({ step: entry.step, status: entry.status as PlanStep["status"] });
  }
  return steps;
}

function decodeSubtasks(raw: unknown): DispatchSubtaskView[] | null {
  if (!Array.isArray(raw) || raw.length > 40) return null;
  const subtasks: DispatchSubtaskView[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) return null;
    if (typeof entry.id !== "string" || !entry.id || entry.id.length > 120) return null;
    if (typeof entry.title !== "string" || entry.title.length > 200) return null;
    if (typeof entry.role !== "string" || entry.role.length > 120) return null;
    if (entry.kind !== "research" && entry.kind !== "work") return null;
    if (!SUBTASK_STATUSES.includes(entry.status as DispatchSubtaskView["status"])) return null;
    if (!Array.isArray(entry.dependsOn) || entry.dependsOn.length > 30 || entry.dependsOn.some((value) => typeof value !== "string" || value.length > 120)) return null;
    const view: DispatchSubtaskView = {
      id: entry.id,
      title: entry.title,
      role: entry.role,
      kind: entry.kind,
      dependsOn: entry.dependsOn as string[],
      status: entry.status as DispatchSubtaskView["status"],
    };
    if (entry.output !== undefined) {
      if (typeof entry.output !== "string" || entry.output.length > 10000) return null;
      view.output = entry.output;
    }
    if (entry.error !== undefined) {
      if (typeof entry.error !== "string" || entry.error.length > 1000) return null;
      view.error = entry.error;
    }
    subtasks.push(view);
  }
  return subtasks;
}

function decodeDetail(raw: unknown): Record<string, unknown> | null {
  if (!isRecord(raw)) return null;
  const detail: Record<string, unknown> = {};
  if (raw.message !== undefined) {
    if (typeof raw.message !== "string" || raw.message.length > 1000) return null;
    detail.message = raw.message;
  }
  if (raw.path !== undefined) {
    if (typeof raw.path !== "string" || raw.path.length > 600) return null;
    detail.path = raw.path;
  }
  if (raw.result !== undefined) {
    if (typeof raw.result !== "string" || raw.result.length > 4000) return null;
    detail.result = raw.result;
  }
  if (raw.args !== undefined) {
    if (!isRecord(raw.args)) return null;
    const args: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(raw.args).slice(0, 40)) {
      if (RESERVED_ARG_KEYS.has(key) || !/^[\w.-]{1,64}$/.test(key)) return null;
      if (typeof value === "string") {
        if (value.length > 2000) return null;
        args[key] = value;
      } else if (typeof value === "number" || typeof value === "boolean") args[key] = value;
      else return null;
    }
    detail.args = args;
  }
  return detail;
}

function decodeItem(raw: unknown, usedIds: Set<string>): ChatItem | null {
  if (!isRecord(raw)) return null;
  if (!validThreadId(raw.id)) return null;
  if (!ROLES.includes(raw.role as (typeof ROLES)[number])) return null;
  if (!ITEM_KINDS.includes(raw.kind as ChatItemKind)) return null;
  if (typeof raw.text !== "string" || raw.text.length > MAX_ITEM_TEXT) return null;
  const id = uniqueItemId(raw.id, usedIds);
  usedIds.add(id);
  const item: ChatItem = { id, role: raw.role as ChatItem["role"], kind: raw.kind as ChatItemKind, text: raw.text };
  if (raw.title !== undefined) {
    if (typeof raw.title !== "string" || raw.title.length > 300) return null;
    item.title = raw.title;
  }
  if (raw.toolName !== undefined) {
    if (typeof raw.toolName !== "string" || raw.toolName.length > 140) return null;
    item.toolName = raw.toolName;
  }
  if (raw.agentName !== undefined) {
    if (typeof raw.agentName !== "string" || raw.agentName.length > 160) return null;
    item.agentName = raw.agentName;
  }
  if (raw.createdAt !== undefined) {
    if (!isFiniteTime(raw.createdAt)) return null;
    item.createdAt = raw.createdAt;
  }
  if (raw.finishedAt !== undefined) {
    if (!isFiniteTime(raw.finishedAt)) return null;
    item.finishedAt = raw.finishedAt;
  }
  if (raw.interrupted !== undefined) {
    if (typeof raw.interrupted !== "boolean") return null;
    item.interrupted = raw.interrupted;
  }
  if (raw.feedback !== undefined) {
    if (raw.feedback !== "up" && raw.feedback !== "down") return null;
    item.feedback = raw.feedback;
  }
  if (raw.images !== undefined) {
    if (!Array.isArray(raw.images) || raw.images.length > 8) return null;
    const images: ImageAttachment[] = [];
    for (const entry of raw.images) {
      const decoded = decodeAttachment(entry);
      if (!decoded) return null;
      images.push(decoded);
    }
    if (images.length) item.images = images;
  }
  if (raw.plan !== undefined) {
    const plan = decodePlan(raw.plan);
    if (!plan) return null;
    item.plan = plan;
  }
  if (raw.detail !== undefined) {
    const detail = decodeDetail(raw.detail);
    if (!detail) return null;
    item.detail = detail;
  }
  if (raw.subtasks !== undefined) {
    const subtasks = decodeSubtasks(raw.subtasks);
    if (!subtasks) return null;
    item.subtasks = subtasks;
  }
  if (raw.diffFiles !== undefined) {
    if (!Array.isArray(raw.diffFiles) || raw.diffFiles.length > 120 || raw.diffFiles.some((entry) => typeof entry !== "string" || entry.length > 400)) return null;
    item.diffFiles = raw.diffFiles as string[];
  }
  if (raw.turnPreDirty !== undefined) {
    if (typeof raw.turnPreDirty !== "boolean") return null;
    item.turnPreDirty = raw.turnPreDirty;
  }
  if (raw.turnRolledBack !== undefined) {
    if (typeof raw.turnRolledBack !== "boolean") return null;
    item.turnRolledBack = raw.turnRolledBack;
  }
  return item;
}

function sanitizeDecodedThread(raw: Record<string, unknown>): Thread | null {
  if (!validThreadId(raw.id)) return null;
  if (typeof raw.title !== "string" || !raw.title.trim() || raw.title.length > 200) return null;
  if (!isFiniteTime(raw.createdAt) || !isFiniteTime(raw.updatedAt)) return null;
  if (!Array.isArray(raw.items) || raw.items.length > MAX_ITEMS) return null;
  if (!MODES.includes(raw.mode as ChatMode)) return null;
  if (raw.compactedSummary !== undefined && (typeof raw.compactedSummary !== "string" || raw.compactedSummary.length > MAX_SUMMARY_TEXT + 500)) return null;
  let projectId: string | undefined;
  if (raw.projectId !== undefined) {
    if (!validThreadId(raw.projectId)) return null;
    projectId = raw.projectId;
  }
  const usedIds = new Set<string>();
  const items: ChatItem[] = [];
  for (const entry of raw.items) {
    const item = decodeItem(entry, usedIds);
    if (!item) return null;
    items.push(item);
  }
  return {
    id: raw.id,
    title: raw.title,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    archived: false,
    mode: raw.mode as ChatMode,
    goal: "",
    items,
    queued: [],
    compactedSummary: typeof raw.compactedSummary === "string" ? raw.compactedSummary : "",
    ...(projectId ? { projectId } : {}),
  };
}

// 解码令牌：校验长度、字符集、解压上限、JSON 结构与各字段白名单，损坏或伪造内容返回 null。
export async function decodeDeepLinkToken(token: string): Promise<DeepLinkDecodeResult | null> {
  if (!validToken(token)) return null;
  let bytes: Uint8Array | null = null;
  try {
    const body = base64UrlToBytes(token.slice(2));
    if (token.startsWith("p.")) bytes = body.byteLength <= DEEP_LINK_MAX_JSON_BYTES ? body : null;
    else bytes = await gunzipBytesWithin(body, DEEP_LINK_MAX_JSON_BYTES);
  } catch {
    bytes = null;
  }
  if (!bytes) return null;
  let text = "";
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || parsed.v !== DEEP_LINK_VERSION || !isRecord(parsed.thread)) return null;
  const thread = sanitizeDecodedThread(parsed.thread);
  if (!thread) return null;
  return { thread, compacted: parsed.compacted === true };
}

// 从用户输入或协议地址中解析并解码深度链接。
export async function decodeDeepLink(raw: string): Promise<DeepLinkDecodeResult | null> {
  const token = parseDeepLinkToken(raw);
  if (!token) return null;
  return decodeDeepLinkToken(token);
}
