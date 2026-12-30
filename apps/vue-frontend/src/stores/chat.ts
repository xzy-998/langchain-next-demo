import { computed, nextTick, ref, watch } from "vue";
import { defineStore } from "pinia";
import { ElMessage, ElMessageBox } from "element-plus";
import { createCommandRegistry, type ChatHost } from "../harness/chat-host";
import { createHarness, type HarnessContext } from "../harness/kernel";
import { uiProfile } from "../harness/plugins";
import type { ChatItem, ChatMode, ChatProject, DispatchSubtaskView, ImageAttachment, MemoryItem, MemorySource, MemoryType, PermissionMode, Personality, PlanStep, ProviderItem, QueuedDraft, ReasoningEffort, SkillRecord, Thread, ThreadActivity, TokenUsage, UiDensity } from "../lib/chat-types";
import { MEMORY_TYPES } from "../lib/chat-types";
import { isImageAttachment, isTextAttachment } from "../lib/chat-types";
import { parseCodeBlocks, parsePlanSteps } from "../lib/markdown";
import { isTransientConnectionError, readSse, requestChatStream, SseConnectionError } from "../lib/sse";
import { getWorkspaceHost, workspaceUnavailableMessage, type WorkspaceFile } from "../lib/workspace-host";
import { downloadBlob, expandStoredUser, parseComposerMeta, safeFileName, threadToMarkdown } from "../lib/workbench-helpers";
import { applyRuntimeDataset, isElectron } from "../lib/runtime";
import { getChatCache, setRemoteKeepLocalProvider, type TrashedThread } from "../lib/chat-cache";
import { interruptWorkflow } from "../lib/workflow-state";
import { buildTurnProgressView, parseTurnProgressEvent, type TurnProgressState, type TurnProgressView } from "../lib/turn-progress";
import { pickPrimaryNextStep, suggestNextSteps, type NextStepSuggestion } from "../lib/next-steps";
import { buildThreadTitlePrompt, deriveThreadTitle, normalizeGeneratedTitle } from "../lib/thread-title";
import { DEFAULT_CUSTOM_SENSITIVE_WORDS, maskSensitiveDeep, maskSensitiveText, normalizeSensitiveWords, setCustomSensitiveWords as applySensitiveWords } from "../lib/sensitive-words";
import { maskMemorySensitive, maskPlanSteps, maskSubtasksSensitive, maskThreadSensitive } from "../lib/sensitive-content";
import { forgetPendingAutoResume, readPendingAutoResumes, rememberPendingAutoResume } from "../lib/pending-auto-resume";
import { contextPercentOf, estimateCompactedContextTokens, estimateThreadContextTokens, parseContextTokens, shouldAutoCompact } from "../lib/context-usage";
import { RESUME_CONTINUE_PROMPT, buildResumeContext, resumeSubtasksFromItems, type ResumeSubtaskSeed } from "../lib/resume-context";
import { DEEP_LINK_MAX_LINK_LENGTH, buildDeepLinkUrl, buildWebDeepLinkUrl, decodeDeepLink, encodeThreadDeepLink, isDeepLinkText } from "../lib/deep-link";
import { isOrdinaryConversation } from "../lib/data-cleanup";
import { createEmptyBrowserPanelState, normalizeBrowserPanelState, type BrowserPanelState } from "../lib/browser-panel";
import {
  BROWSER_BOOKMARKS_KEY,
  BROWSER_HISTORY_KEY,
  normalizeBrowserBookmarks,
  normalizeBrowserHistory,
  normalizeHttpUrl,
  recordBrowserHistory,
  removeBrowserBookmark as removeBrowserBookmarkEntry,
  toggleBrowserBookmark as toggleBrowserBookmarkEntry,
  updateBrowserHistoryTitle,
  type BrowserBookmark,
  type BrowserHistoryEntry,
} from "../lib/browser-data";
import type { RightSidebarTool } from "../lib/right-sidebar";
import { USAGE_STATS_KEY, normalizeUsageStats, pruneUsageStats, recordTurnUsage, type UsageStatsMap } from "../lib/usage-stats";
import {
  DEFAULT_THEME_ID,
  PRESET_THEMES,
  applyThemeToDocument,
  createCustomThemeCopy,
  normalizeCustomThemes,
  normalizeThemeDraft,
  resolveInitialThemeMode,
  resolveThemeId,
  resolveThemeScheme,
  systemPrefersDark,
  type ColorTheme,
  type ThemeMode,
  type ThemeScheme,
} from "../lib/theme";

const PREF_KEY = "chat-prefs-v2";
const HISTORY_KEY = "chat-prompt-history";
const SKILL_KEY = "chat-custom-skills";
const PLUGIN_KEY = "chat-disabled-plugins";
const DRAFT_KEY = "chat-drafts-v1";
const ACTIVE_THREAD_KEY = "chat-active-thread-v1";
const PROJECTS_KEY = "chat-projects-v1";
const PROJECT_CONTEXT_KEY = "chat-project-context-v1";
const MEMORY_KEY = "chat-memories-v1";
const maxMemories = 200;
const SIDEBAR_MIN_WIDTH = 180;
const SIDEBAR_MAX_WIDTH = 420;
const SIDEBAR_DEFAULT_WIDTH = 220;

// 记忆摘要兜底：取内容首段截断生成一行摘要（索引注入用）。
function describeMemory(content: string) {
  const firstLine = content.split(/[。！？\n]/)[0] || content;
  const trimmed = firstLine.trim().slice(0, 40);
  return firstLine.trim().length > 40 ? `${trimmed}…` : trimmed;
}

// 记忆迁移：旧条目（只有 content）补分类与摘要。返回迁移条数，只在变化时写盘。
function migrateMemoryItems(raw: unknown): { items: MemoryItem[]; migrated: number } {
  const list = Array.isArray(raw) ? raw : [];
  const items: MemoryItem[] = [];
  let migrated = 0;
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const content = typeof record.content === "string" ? record.content.trim() : "";
    if (!content) continue;
    const hasType = typeof record.type === "string" && (MEMORY_TYPES as string[]).includes(record.type);
    const type = (hasType ? record.type : "project") as MemoryType;
    const hasDescription = typeof record.description === "string" && Boolean(record.description.trim());
    const description = hasDescription ? (record.description as string).trim() : describeMemory(content);
    if (!hasType || !hasDescription) migrated += 1;
    items.push({
      id: typeof record.id === "string" && record.id ? record.id : createId(),
      type,
      description,
      content,
      createdAt: typeof record.createdAt === "number" ? record.createdAt : Date.now(),
      updatedAt: typeof record.updatedAt === "number" ? record.updatedAt : Date.now(),
      source: record.source === "auto" ? "auto" : "manual",
    });
  }
  return { items, migrated };
}
type ThreadDraft = { text: string; attachments: ImageAttachment[] };
const imageTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const maxRequestImageLength = 48 * 1024 * 1024;
const maxTextAttachmentBytes = 512 * 1024;
const largePasteChars = 1200;
const largePasteLines = 12;
const stopGraceMs = 1000;

type ThreadRun = {
  continueQueue: boolean;
  guided: QueuedDraft | null;
};

// 单轮执行选项：中断续接时复用原用户消息与助手气泡，并附带已有进度上下文供后端接续。
type TurnOptions = {
  existingUser?: ChatItem;
  existingAssistant?: ChatItem;
  resumeContext?: string;
  resumeSubtasks?: ResumeSubtaskSeed[];
  // 续接原回合未走分派（如原回合含图片且图片已全部回答）时强制保持单智能体路径。
  forceSingle?: boolean;
  // 续接原分派回合时强制保持分派路径，不受中途切换开关影响。
  forceDispatch?: boolean;
  // 续接回合固定的模式：保留原回合模式，同时服从当前计划只读与智能体总开关约束。
  modeOverride?: ChatMode;
};

function isAbortError(error: unknown) {
  return Boolean(error && typeof error === "object" && "name" in error && (error as { name?: string }).name === "AbortError");
}

type TurnRunResult = { completed: boolean; usage: TokenUsage | null; transientInterruption?: boolean };

// 把 SSE 返回的用量负载归一化为 TokenUsage，异常字段按 0 处理。
function normalizeTokenUsage(value: unknown): TokenUsage | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const pick = (key: string) => {
    const numeric = Number(record[key]);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
  };
  return { input: pick("input"), cached: pick("cached"), output: pick("output"), reasoning: pick("reasoning") };
}

// 累加多批次请求的用量（图片批次各自返回累计值，回合级统计需要相加）。
function addTokenUsage(total: TokenUsage | null, delta: TokenUsage | null): TokenUsage | null {
  if (!delta) return total;
  if (!total) return { ...delta };
  return {
    input: total.input + delta.input,
    cached: total.cached + delta.cached,
    output: total.output + delta.output,
    reasoning: total.reasoning + delta.reasoning,
  };
}

type Prefs = {
  provider: ProviderItem;
  baseUrl: string;
  apiKey?: string;
  model: string;
  contextWindow?: number;
  effort: ReasoningEffort;
  personality: Personality;
  permission: PermissionMode;
  stripAgentCredits: boolean;
  fast: boolean;
  theme: "light" | "dark";
  colorMode?: ThemeMode;
  colorThemeId?: string;
  customThemes?: ColorTheme[];
  vimMode: boolean;
  inspectorOpen: boolean;
  sendWithEnter: boolean;
  density: UiDensity;
  sidebarWidth?: number;
  sidebarCollapsed?: boolean;
  autoCompact: boolean;
  autoMemory: boolean;
  notifyOnDone: boolean;
  nextSteps?: boolean;
  // 自定义敏感词：缺省使用默认词表，显式空数组表示不再追加自定义词。
  sensitiveWords?: string[];
  dispatchMode: boolean;
  agentMode: boolean;
  features: Record<string, boolean>;
  prefVersion?: number;
};

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// 复制文本到剪贴板：优先桌面桥与异步剪贴板，受限环境回退到临时文本域选中复制。
async function writeClipboardText(text: string): Promise<boolean> {
  try {
    if (window.chatDesktop?.copyText) {
      const copied = await window.chatDesktop.copyText(text);
      if (copied) return true;
    }
  } catch {
    /* 桌面桥不可用时继续尝试页面剪贴板 */
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 页面剪贴板被拒绝时回退到 execCommand */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

// 上下文窗口归一化：只接受正数，旧配置缺省按 128000 计。
function normalizeContextWindow(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : 128000;
}

// 会话栏宽度限制在可读区间内，非法值回退到默认宽度。
function normalizeSidebarWidth(value: unknown) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return SIDEBAR_DEFAULT_WIDTH;
  return Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, Math.round(numeric)));
}

function emptyThread(extra: Partial<Thread> = {}): Thread {
  return {
    id: createId(),
    title: "新会话",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    archived: false,
    pinned: false,
    mode: "agent",
    goal: "",
    items: [],
    queued: [],
    compactedSummary: "",
    ...extra,
  };
}

function isLargePaste(text: string) {
  const value = text.replace(/\r\n/g, "\n").trim();
  if (!value) return false;
  if (value.length >= largePasteChars) return true;
  return value.split("\n").length >= largePasteLines && value.length >= 400;
}

function pasteFileName() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `paste-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.txt`;
}

function encodeTextDataUrl(text: string) {
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
}

function isTextFile(file: File) {
  if (file.type.startsWith("text/") || file.type === "application/json") return true;
  return /\.(txt|json|md|csv|log|xml|ya?ml|ts|js|vue|css|html)$/i.test(file.name);
}

function composeUserMessage(content: string, files: ImageAttachment[]) {
  const texts = files.filter(isTextAttachment);
  if (!texts.length) return content;
  const blocks = texts.map((file) => `附件 ${file.name}:\n\`\`\`\n${file.text || ""}\n\`\`\``);
  return [content.trim(), ...blocks].filter(Boolean).join("\n\n");
}

// 从应用挂载前已恢复的异步缓存读取偏好，不再同步解析浏览器中的全部会话。
function readJson<T>(key: string, fallback: T): T {
  return getChatCache().readValue(key, fallback);
}

// 把已完成回合的助手气泡移到该回合末尾，让最终回答与反馈按钮位于工具、计划和改动卡之后；
// 中断、出错或仍待确认工具的回合保持原顺序，避免影响继续生成和审批流程。
function normalizeAssistantOrder(items: ChatItem[]): ChatItem[] {
  const ordered = [...items];
  for (let start = 0; start < ordered.length; start += 1) {
    const item = ordered[start];
    if (item.kind !== "message" || item.role !== "user") continue;
    let end = start + 1;
    while (end < ordered.length) {
      const next = ordered[end];
      // 压缩摘要是一段历史的边界：不把边界之前的回复挪到摘要之后，避免恢复后顺序与压缩边界漂移。
      if ((next.kind === "message" && next.role === "user") || next.kind === "compact") break;
      end += 1;
    }
    const segment = ordered.slice(start + 1, end);
    const blocked = segment.some((entry) => entry.kind === "error" || (entry.kind === "tool" && entry.text === "pending"));
    let assistantIndex = -1;
    for (let index = segment.length - 1; index >= 0 && !blocked; index -= 1) {
      const entry = segment[index];
      if (entry.kind === "message" && entry.role === "assistant" && !entry.interrupted) { assistantIndex = index; break; }
    }
    if (assistantIndex >= 0 && assistantIndex < segment.length - 1) {
      const [assistant] = segment.splice(assistantIndex, 1);
      segment.push(assistant);
      ordered.splice(start + 1, segment.length, ...segment);
    }
    start = end - 1;
  }
  return ordered;
}

// 运行态归一化（重启读盘与回收站恢复共用）：清除流式标识、把中断的流式输出标记为已中断、
// 进行中/待确认的工具卡与子任务按中断收尾，避免恢复后残留「进行中/待确认」的可交互状态；
// 同时过滤模型产出的敏感词，state.masked 用于告知调用方需要写回缓存。
function normalizeRestoredThread(thread: Thread, state?: { masked?: boolean }): Thread {
  const normalized: Thread = {
    ...thread,
    // 自主推进轮数是运行态，重启后不自动续跑。
    goalRounds: 0,
    items: normalizeAssistantOrder(thread.items.map((item) => {
      const normalized = {
        ...item,
        streamId: undefined,
        interrupted: item.streamId && item.kind === "message" && item.role === "assistant" ? true : item.interrupted,
        text: item.kind === "tool" && ["running", "pending"].includes(item.text) ? "interrupted" : item.text,
        finishedAt: item.kind === "tool" && ["running", "pending"].includes(item.text) ? Date.now() : item.finishedAt,
      };
      // 恢复时没有存活回合，残留的「待处理/进行中」子任务按中断失败收尾。
      if (item.kind === "dispatch" && item.subtasks?.some((sub) => sub.status === "pending" || sub.status === "running")) {
        normalized.subtasks = item.subtasks.map((sub) => sub.status === "pending" || sub.status === "running" ? { ...sub, status: "failed" as const, error: sub.error || "已中断" } : sub);
      }
      return normalized;
    })),
  };
  if (maskThreadSensitive(normalized) && state) state.masked = true;
  return normalized;
}

// 合并偏好变更后异步写入，保存错误由统一缓存状态展示。
function writeJson(key: string, value: unknown) {
  getChatCache().writeValue(key, value);
}

// 旧版自动标题来自首条用户消息前 28 个字：记录迁移过的会话，待凭据就绪后用模型刷新为任务摘要标题。
const pendingLegacyTitleIds = new Set<string>();

// 迁移旧版原文截断标题为本地简短摘要，返回标题是否发生变化。
function migrateLegacyThreadTitle(thread: Thread): boolean {
  const firstUser = thread.items.find((item) => item.kind === "message" && item.role === "user" && item.text.trim());
  const source = firstUser?.text.trim() || "";
  if (!source || thread.title !== source.slice(0, 28)) return false;
  const nextTitle = maskSensitiveText(deriveThreadTitle(source));
  if (!nextTitle || nextTitle === thread.title) return false;
  thread.title = nextTitle;
  pendingLegacyTitleIds.add(thread.id);
  return true;
}

// 恢复重启前的部分回答，清除运行标识并保留可继续执行的中断状态。
function restoreCachedThreads() {
  let orderChanged = false;
  let maskedChanged = false;
  const restored = getChatCache().readThreads().map((thread) => {
    const state: { masked?: boolean } = {};
    const normalized = normalizeRestoredThread(thread, state);
    if (state.masked) maskedChanged = true;
    if (normalized.items.length !== thread.items.length || normalized.items.some((item, index) => item.id !== thread.items[index].id)) orderChanged = true;
    return normalized;
  }).sort((left, right) => right.updatedAt - left.updatedAt);
  let interrupted = orderChanged;
  let titlesChanged = false;
  for (const thread of restored) {
    interrupted = interruptWorkflow(thread, "应用已重新打开，工作流已中断；请在协作页面重新运行") || interrupted;
    titlesChanged = migrateLegacyThreadTitle(thread) || titlesChanged;
  }
  if (interrupted || titlesChanged || maskedChanged) getChatCache().saveThreads(restored);
  return restored;
}

export const useChatStore = defineStore("chat", () => {
  const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
  const storedPrefs = readJson<Partial<Prefs> | null>(PREF_KEY, null);
  const defaultPrefs: Prefs = {
    provider: "custom",
    baseUrl: "",
    apiKey: "",
    model: "",
    contextWindow: 128000,
    effort: "medium",
    personality: "none",
    permission: "request",
    stripAgentCredits: true,
    fast: false,
    theme: "light",
    colorMode: "system",
    colorThemeId: DEFAULT_THEME_ID,
    customThemes: [],
    vimMode: false,
    inspectorOpen: false,
    sendWithEnter: true,
    density: "comfortable",
    sidebarWidth: SIDEBAR_DEFAULT_WIDTH,
    sidebarCollapsed: false,
    autoCompact: true,
    autoMemory: true,
    notifyOnDone: true,
    nextSteps: true,
    dispatchMode: true,
    agentMode: true,
    features: { dashboard: true, plugins: true, skills: true, codeReview: true, workflows: true, model: true },
    prefVersion: 3,
  };
  const prefs: Prefs = { ...defaultPrefs, ...(storedPrefs || {}) };

  // 设置基线迁移：旧版本一次性补齐默认功能；自动压缩在 v3 起默认开启并同步给已有配置。
  const prefVersion = Number(prefs.prefVersion) || 0;
  if (prefVersion !== 3) {
    if (prefVersion < 2) {
      prefs.autoMemory = true;
      prefs.dispatchMode = true;
      prefs.notifyOnDone = true;
      prefs.agentMode = true;
      prefs.features = { dashboard: true, plugins: true, skills: true, codeReview: true, workflows: true, model: true };
    }
    prefs.autoCompact = true;
    prefs.prefVersion = 3;
    writeJson(PREF_KEY, prefs);
  }

  // 自定义敏感词：未配置时使用默认词表；必须在恢复会话前同步给过滤模块，历史模型输出才能一并清理。
  const customSensitiveWords = ref<string[]>(normalizeSensitiveWords(prefs.sensitiveWords ?? DEFAULT_CUSTOM_SENSITIVE_WORDS));
  applySensitiveWords(customSensitiveWords.value);

  const threads = ref<Thread[]>(restoreCachedThreads());
  if (!threads.value.length) threads.value = [emptyThread()];
  const savedActiveId = readJson(ACTIVE_THREAD_KEY, "");
  const activeId = ref(threads.value.some((item) => item.id === savedActiveId) ? savedActiveId : (threads.value.find((item) => !item.archived)?.id || threads.value[0].id));
  const input = ref("");
  const attachments = ref<ImageAttachment[]>([]);
  const loadingIds = ref<string[]>([]);
  // 每个会话本轮实际开始时间：任务计时按真实运行起点计算，避免恢复旧会话或深度链接导入时把历史闲置时间算入。
  const turnStartedAtById = ref<Record<string, number>>({});
  // 每个运行中会话的最新阶段进度：由后端进度事件与分派子任务事件写入，仅保存在运行态。
  const turnProgressByThread = ref<Record<string, TurnProgressState>>({});
  const error = ref("");
  const provider = ref<ProviderItem>(prefs.provider);
  const baseUrl = ref(prefs.baseUrl);
  const apiKey = ref(prefs.apiKey || "");
  const lastModel = ref(prefs.model || "");
  const model = ref(prefs.model || "");
  const effort = ref<ReasoningEffort>(prefs.effort);
  const personality = ref<Personality>(prefs.personality);
  const permission = ref<PermissionMode>(prefs.permission);
  // 提交/合并信息剥离 AI 署名尾注；默认开启，与「提交严禁 AI 署名」的项目规则一致。
  const stripAgentCredits = ref<boolean>(prefs.stripAgentCredits ?? true);
  const fast = ref(prefs.fast);
  const vimMode = ref(prefs.vimMode);
  const vimInsert = ref(true);
  // 配色模式与主题库：旧版本仅保存浅/深色，缺失 colorMode 时沿用原明暗偏好。
  const colorMode = ref<ThemeMode>(resolveInitialThemeMode({ colorMode: storedPrefs?.colorMode, theme: storedPrefs?.theme }, storedPrefs !== null));
  const customThemes = ref<ColorTheme[]>(normalizeCustomThemes(prefs.customThemes));
  const colorThemeId = ref(resolveThemeId(prefs.colorThemeId, customThemes.value));
  const systemDark = ref(systemPrefersDark());
  const colorThemes = computed<ColorTheme[]>(() => [...PRESET_THEMES, ...customThemes.value]);
  const activeColorTheme = computed<ColorTheme>(() => colorThemes.value.find((item) => item.id === colorThemeId.value) || PRESET_THEMES[0]);
  const resolvedScheme = computed<ThemeScheme>(() => resolveThemeScheme(colorMode.value, systemDark.value));
  // 兼容只读 theme 字段：始终返回当前实际生效的明暗值，供 iframe 与导出使用。
  const theme = computed<"light" | "dark">(() => resolvedScheme.value);
  let systemThemeQuery: MediaQueryList | null = null;
  // 系统深浅色变化时更新跟随模式，显式浅色/深色模式不受影响。
  function onSystemThemeChange(event: MediaQueryListEvent | MediaQueryList) {
    systemDark.value = event.matches;
  }
  // 将当前配色主题与明暗方案写入根元素，供全局样式与原生控件即时生效。
  function applyActiveColorTheme() {
    applyThemeToDocument(activeColorTheme.value, resolvedScheme.value, colorMode.value);
  }
  watch([colorMode, resolvedScheme, activeColorTheme], applyActiveColorTheme, { immediate: true, flush: "sync" });
  // 右侧栏当前工具页：首次沿用任务侧栏持久化偏好，浏览器、终端与文件为会话内状态。
  const rightSidebarTool = ref<RightSidebarTool | null>(prefs.inspectorOpen === true ? "tasks" : null);
  const rightSidebarOpen = computed(() => rightSidebarTool.value !== null);
  const inspectorOpen = computed(() => rightSidebarTool.value === "tasks");
  const sendWithEnter = ref(prefs.sendWithEnter !== false);
  const density = ref<UiDensity>(prefs.density === "compact" ? "compact" : "comfortable");
  // 左侧会话栏宽度与折叠状态：默认收窄，边界可拖拽调宽，也支持整体折叠。
  const sidebarWidth = ref(normalizeSidebarWidth(prefs.sidebarWidth));
  const sidebarCollapsed = ref(prefs.sidebarCollapsed === true);
  const autoCompact = ref(prefs.autoCompact !== false);
  const autoMemory = ref(Boolean(prefs.autoMemory));
  const notifyOnDone = ref(Boolean(prefs.notifyOnDone));
  // 任务完成后的下一步提示：默认开启，可在设置中关闭；按 Tab 可快捷填入输入框。
  const nextSteps = ref(prefs.nextSteps !== false);
  // 分派模式：用户只下达需求，模型自行拆分子任务并分派多个智能体并行协作。
  const dispatchMode = ref(Boolean(prefs.dispatchMode));
  // 智能体总开关：关闭后回合按纯聊天执行，不调用工具、不自动分派。
  const agentMode = ref(prefs.agentMode !== false);
  // 子智能体使用的模型连接：留空表示跟随当前对话的模型与密钥。
  // 功能页面开关：全部默认开启，关闭后从侧栏「更多」菜单隐藏对应入口。
  const featureToggles = ref<Record<string, boolean>>({ dashboard: true, plugins: true, skills: true, codeReview: true, workflows: true, model: true, ...(prefs.features || {}) });
  const paletteOpen = ref(false);
  // 内置终端与内置浏览器统一作为右侧栏工具页展示，显隐由统一工具标识派生。
  const terminalOpen = computed(() => rightSidebarTool.value === "terminal");
  const browserPanelOpen = computed(() => rightSidebarTool.value === "browser");
  const browserState = ref<BrowserPanelState>(createEmptyBrowserPanelState());
  const activeBrowserTab = computed(() => {
    const state = browserState.value;
    return state.tabs.find((tab) => tab.id === state.activeTabId) || null;
  });
  // 地址栏聚焦信号：原生页面快捷键触发时递增，浏览器面板监听后聚焦输入框。
  const browserFocusAddress = ref(0);
  // 浏览器历史与书签沿用聊天缓存键值持久化，启动时统一清洗去重。
  const browserHistory = ref<BrowserHistoryEntry[]>(normalizeBrowserHistory(readJson<unknown>(BROWSER_HISTORY_KEY, [])));
  const browserBookmarks = ref<BrowserBookmark[]>(normalizeBrowserBookmarks(readJson<unknown>(BROWSER_BOOKMARKS_KEY, [])));
  let browserEventCleanup: (() => void) | null = null;
  let lastBrowserHistoryUrl = "";
  let lastBrowserHistoryLoading = false;
  const paletteQuery = ref("");
  const dialog = ref<string | null>(null);
  const findQuery = ref("");
  const findIndex = ref(0);
  const threadQuery = ref("");
  const focusThreadSearch = ref(0);
  const composerFocus = ref(0);
  // 项目用于把会话归组到侧栏的“项目”区块；上下文决定新聊天默认归属。
  const projects = ref<ChatProject[]>(readJson<ChatProject[]>(PROJECTS_KEY, []));
  const projectContextId = ref<string>(readJson<string>(PROJECT_CONTEXT_KEY, ""));
  // 长期记忆：跨会话注入到每次对话。索引（分类+一句话摘要）常驻，完整内容由模型按需读取；
  // 旧数据（只有 content）迁移为 project 分类 + 内容首行作摘要，管理器里可改分类。
  const loadedMemory = migrateMemoryItems(readJson<unknown>(MEMORY_KEY, []));
  // 自动提取的记忆来自模型输出，恢复时补做一次敏感词过滤；手动保存的记忆属于用户输入，保持原样。
  let autoMemoryMasked = false;
  for (const item of loadedMemory.items) {
    if (item.source === "auto" && maskMemorySensitive(item)) autoMemoryMasked = true;
  }
  const memories = ref<MemoryItem[]>(loadedMemory.items);
  if (loadedMemory.migrated > 0 || autoMemoryMasked) persistMemories();
  const memoryManagerOpen = ref(false);
  const memoryDraft = ref("");
  // 旧版文字草稿只迁移一次，新版同时保存附件，切换会话时互不串用。
  const savedDrafts = readJson<Record<string, string | ThreadDraft>>(DRAFT_KEY, {});
  const drafts = ref<Record<string, ThreadDraft>>(Object.fromEntries(Object.entries(savedDrafts).map(([id, draft]) => [id, typeof draft === "string" ? { text: draft, attachments: [] } : draft])));
  let restoringDraft = false;
  // 用量按会话记录：SSE 事件来自任意线程，全局单例会让切换后显示上一个会话的 token 数。
  const usageByThread = ref<Record<string, TokenUsage>>({});
  // 上下文占用按会话记录：取最近一次模型调用的输入与输出，而不是多轮累计用量。
  const contextByThread = ref<Record<string, number>>({});
  // 正在压缩上下文的会话标记，用于禁用重复点击并展示压缩中状态。
  const compactingByThread = ref<Record<string, boolean>>({});
  // 按本地自然日持久化的用量与耗时统计，重启后可用于对比今日与昨日的缓存命中率与回合速度。
  const usageStats = ref<UsageStatsMap>(pruneUsageStats(normalizeUsageStats(readJson<unknown>(USAGE_STATS_KEY, {}))));
  const usage = computed<TokenUsage | null>(() => usageByThread.value[thread.value.id] || null);
  const hostPlugins = ref<Array<{ name: string; description: string; kind: string }>>([]);
  const hostPluginsReady = ref(false);
  const disabledPlugins = ref<string[]>(readJson(PLUGIN_KEY, []));
  // 界面插件开关状态：关闭后对应交互与流式产物不再生成或展示。
  function pluginEnabled(name: string) {
    return !disabledPlugins.value.includes(name);
  }
  const customSkills = ref<SkillRecord[]>(readJson(SKILL_KEY, []));
  const promptHistory = ref<string[]>(readJson(HISTORY_KEY, []));
  const notice = ref("");
  const controllers = new Map<string, AbortController>();
  // 按会话复用进行中的压缩请求，避免自动与手动压缩并发重复调用模型。
  const compactInFlight = new Map<string, Promise<boolean>>();
  const runFlags = new Map<string, ThreadRun>();
  let stopGraceUntil = 0;
  const commands = createCommandRegistry();
  const workspace = ref(getWorkspaceHost(apiBaseUrl));
  const workspaceFiles = ref<WorkspaceFile[]>([]);
  let harness: HarnessContext | null = null;
  let pluginFibers: HarnessContext[] = [];

  const thread = computed(() => threads.value.find((item) => item.id === activeId.value) || threads.value[0]);
  const loading = computed(() => loadingIds.value.includes(thread.value.id));
  const activeTurnStartedAt = computed(() => turnStartedAtById.value[thread.value.id] || 0);
  // 当前会话已累计的实际执行用时：旧会话尚未记录时视为 0，界面显示占位说明。
  const sessionActiveMs = computed(() => Math.max(0, thread.value.activeMs || 0));
  const submitDisabled = computed(() => !input.value.trim() && attachments.value.length === 0);

  // 跨窗口同步：本窗口正在运行回合的会话保留本地版本，避免对方窗口的写入覆盖流式进度。
  setRemoteKeepLocalProvider(() => new Set(loadingIds.value));
  // 他窗口删除的会话从本地列表移除：否则本窗口的下一次保存会把已删除会话写回磁盘（僵尸复活）。
  if (typeof window !== "undefined") {
    window.chatCache?.onCacheChanged?.((payload) => {
      const deleted = payload.deletedThreadIds || [];
      if (!deleted.length) return;
      const dropped = new Set(deleted);
      const target = thread.value;
      threads.value = threads.value.filter((item) => !dropped.has(item.id));
      if (target && dropped.has(target.id)) {
        const next = threads.value[0];
        if (next) activeId.value = next.id;
      }
    });
  }

  // 普通聊天允许继续部分回答；工作流由协作页面显式重新运行，避免重复执行工具。
  function pausedTurnOf(target: Thread) {
    if (target.workflow) return null;
    const items = target.items;
    let lastUser = -1;
    for (let index = items.length - 1; index >= 0; index -= 1) {
      if (items[index].role === "user" && items[index].kind === "message") {
        lastUser = index;
        break;
      }
    }
    if (lastUser < 0) return null;
    const after = items.slice(lastUser + 1);
    const assistant = after.find((item) => item.role === "assistant" && item.kind === "message");
    if (assistant && !assistant.interrupted && assistant.text.trim()) return null;
    if (assistant?.interrupted || !assistant || after.some((item) => item.kind === "error")) {
      return { user: items[lastUser], assistant };
    }
    return null;
  }

  const pausedTurn = computed(() => pausedTurnOf(thread.value));
  const canResume = computed(() => !loading.value && pausedTurn.value !== null);
  // 下一步建议：仅在本回合正常完成、未处于错误或可续写状态时生成，与时间线展示和 Tab 快捷填入共用。
  const nextStepSuggestions = computed<NextStepSuggestion[]>(() => {
    if (!nextSteps.value || loading.value || error.value || canResume.value || thread.value.workflow) return [];
    return suggestNextSteps({
      items: thread.value.items,
      mode: thread.value.mode,
      workspaceAvailable: workspace.value.available,
    });
  });
  const visibleThreads = computed(() => {
    const query = threadQuery.value.trim().toLowerCase();
    return threads.value.filter((item) => !item.archived && !item.temporary && (!query || item.title.toLowerCase().includes(query) || item.items.some((entry) => entry.text.toLowerCase().includes(query))));
  });
  const tempThreads = computed(() => threads.value.filter((item) => item.temporary && !item.archived));
  const archivedThreads = computed(() => threads.value.filter((item) => item.archived));
  // 工作流和普通聊天共用会话列表，统计各自真实运行状态。
  const contextWindow = ref(normalizeContextWindow(prefs.contextWindow));
  // 读取指定会话的上下文占用：优先使用后端最近一次模型调用值，缺失时按消息与压缩边界估算。
  function contextTokensForThread(target: Thread): number {
    const recorded = contextByThread.value[target.id];
    if (typeof recorded === "number" && recorded >= 0) return recorded;
    return estimateThreadContextTokens(target.items, target.compactedSummary);
  }
  // 指定会话当前上下文占用百分比，供自动压缩与界面提示共用。
  function contextPercentForThread(target: Thread): number {
    return contextPercentOf(contextTokensForThread(target), contextWindow.value);
  }
  // 指定会话是否达到自动压缩阈值。
  function shouldAutoCompactThread(target: Thread): boolean {
    return shouldAutoCompact(contextTokensForThread(target), contextWindow.value);
  }
  // 读取 done/interrupted 事件中的上下文占用并写回发起会话；旧值只在成功解析时替换。
  function recordContextTokens(target: Thread, payload: Record<string, unknown>) {
    const next = parseContextTokens(payload.contextTokens);
    if (next === null) return;
    contextByThread.value = { ...contextByThread.value, [target.id]: next };
  }
  const contextTokens = computed(() => contextTokensForThread(thread.value));
  const contextUsed = computed(() => contextTokens.value);
  const contextRemaining = computed(() => Math.max(0, contextWindow.value - contextUsed.value));
  const contextPercent = computed(() => contextPercentOf(contextUsed.value, contextWindow.value));
  // 当前会话是否正在压缩上下文。
  const compacting = computed(() => Boolean(compactingByThread.value[thread.value.id]));
  const canFetchModels = computed(() => Boolean(apiKey.value.trim() && baseUrl.value.trim()));
  const credentialsReady = computed(() => Boolean(canFetchModels.value && model.value.trim()));
  function isThreadLoading(id: string) {
    return loadingIds.value.includes(id);
  }

  // 工作流的阶段执行也显示为运行中，关闭应用后状态由恢复逻辑标为中断；队列插件关闭时忽略残留排队。
  function threadActivity(item: Thread): ThreadActivity {
    if (isThreadLoading(item.id) || item.workflow?.status === "running") return "working";
    if (item.queued.length && pluginEnabled("queue")) return "queued";
    if (!item.items.length) return "empty";
    return "idle";
  }

  function markLoading(id: string) {
    if (!loadingIds.value.includes(id)) loadingIds.value = [...loadingIds.value, id];
    if (!turnProgressByThread.value[id]) {
      turnProgressByThread.value = { ...turnProgressByThread.value, [id]: { phase: "starting" } };
    }
  }

  function setTurnProgress(id: string, progress: TurnProgressState) {
    if (!loadingIds.value.includes(id)) return;
    turnProgressByThread.value = { ...turnProgressByThread.value, [id]: progress };
  }

  function clearLoading(id: string) {
    loadingIds.value = loadingIds.value.filter((item) => item !== id);
    if (id in turnStartedAtById.value) delete turnStartedAtById.value[id];
    if (id in turnProgressByThread.value) {
      const next = { ...turnProgressByThread.value };
      delete next[id];
      turnProgressByThread.value = next;
    }
    controllers.delete(id);
    runFlags.delete(id);
  }

  function wasStoppedRecently() {
    return Date.now() < stopGraceUntil;
  }

  const dashboardGroups = computed(() => {
    const groups: Record<ThreadActivity, Thread[]> = { working: [], queued: [], idle: [], empty: [] };
    for (const item of threads.value.filter((entry) => !entry.archived)) groups[threadActivity(item)].push(item);
    return groups;
  });

  const latestPlan = computed(() => (pluginEnabled("plan") ? [...thread.value.items].reverse().find((item) => item.kind === "plan") || null : null));
  const latestTools = computed(() => thread.value.items.filter((item) => item.kind === "tool").slice(-6));
  // 当前回合条目：从最后一条用户消息之后开始，避免上一回合残留工具或分派卡片干扰进度。
  function currentTurnItems(target: Thread) {
    for (let index = target.items.length - 1; index >= 0; index -= 1) {
      const item = target.items[index];
      if (item.kind === "message" && item.role === "user") return target.items.slice(index + 1);
    }
    return target.items;
  }
  const currentTurnList = computed(() => currentTurnItems(thread.value));
  const runningTools = computed(() => currentTurnList.value.filter((item) => item.kind === "tool" && (item.text === "running" || item.text === "pending")));
  // 输入框上方实时进度：本回合正在执行的工具优先取运行中，其次取待确认。
  const runningTool = computed(() => [...runningTools.value].reverse().find((item) => item.text === "running") || runningTools.value[0] || null);
  const currentTurnPlan = computed(() => (pluginEnabled("plan") ? [...currentTurnList.value].reverse().find((item) => item.kind === "plan") || null : null));
  const turnProgress = computed(() => turnProgressByThread.value[thread.value.id] || null);
  // 统一进度视图：时间线等待气泡、输入框上方进度条与任务侧栏共用同一份文案与百分比。
  const turnProgressView = computed<TurnProgressView>(() => buildTurnProgressView({
    progress: turnProgress.value,
    runningTools: runningTools.value,
    dispatch: activeDispatch.value,
    plan: currentTurnPlan.value,
    toolCount: currentTurnList.value.filter((item) => item.kind === "tool").length,
    reasoningEnabled: pluginEnabled("reasoning"),
  }));
  // 改动文件清单：来自写文件/命令类工具事件的路径参数，读取类工具不计入。
  const changedFiles = computed(() => {
    const entries = new Map<string, { path: string; tool: string; status: string }>();
    for (const item of thread.value.items) {
      if (item.kind !== "tool" || !item.title) continue;
      if (["read_file", "list_files", "git_diff"].includes(item.title)) continue;
      const args = item.detail?.args && typeof item.detail.args === "object" ? (item.detail.args as Record<string, unknown>) : undefined;
      const rawPath = args ? args.path || args.file || args.file_path || args.target : undefined;
      if (typeof rawPath !== "string" || !rawPath.trim()) continue;
      entries.set(rawPath, { path: rawPath, tool: item.title, status: item.text });
    }
    return [...entries.values()].reverse();
  });
  // 子智能体任务进度：当前回合最近一张分派卡片上的子任务列表。
  const activeDispatch = computed(() => [...currentTurnList.value].reverse().find((item) => item.kind === "dispatch" && item.subtasks?.length) || null);
  const slashQuery = computed(() => {
    const match = input.value.match(/^\/([^\s]*)$/);
    return match ? match[1] : "";
  });
  const slashOpen = computed(() => input.value.startsWith("/") && !input.value.includes("\n") && !input.value.slice(1).includes(" "));
  const mentionQuery = computed(() => {
    const match = /(^|\s)@([^\s@]*)$/.exec(input.value);
    return match ? match[2] : "";
  });
  const mentionOpen = computed(() => isElectron && (mentionQuery.value !== "" || /(^|\s)@$/.test(input.value)));
  const skillQuery = computed(() => {
    const match = /(^|\s)\$([a-z0-9-]*)$/i.exec(input.value);
    return match ? match[2] : "";
  });
  const skillOpen = computed(() => skillQuery.value !== "" || /(^|\s)\$$/.test(input.value));
  // Claude 式 # 快捷保存：整条输入以 # 开头时视为保存记忆，而不是发送消息。
  const memorySaveOpen = computed(() => /^#/.test(input.value));

  // 完整保存会话和附件；流式变更只标记指定会话，不再截断图片或重写全部历史。
  // 临时聊天只存在于内存，不写入缓存，关闭应用后自动消失。
  function persistThreads(changedId?: string) {
    const changed = changedId ? threads.value.find((item) => item.id === changedId) : undefined;
    if (changed?.temporary) return;
    getChatCache().saveThreads(threads.value.filter((item) => !item.temporary), changedId);
  }

  // 切换当前模型上下文窗口并持久化，占用百分比与剩余统计随模型配置更新。
  function setContextWindow(value: number) {
    const next = normalizeContextWindow(value);
    if (next === contextWindow.value) return;
    contextWindow.value = next;
    persistPrefs();
  }

  // 保存当前模型及密钥，明确清空模型时不在下次启动恢复旧选择。
  function persistPrefs() {
    if (model.value.trim()) lastModel.value = model.value.trim();
    writeJson(PREF_KEY, {
      provider: provider.value,
      baseUrl: baseUrl.value,
      apiKey: apiKey.value.trim(),
      model: model.value.trim(),
      contextWindow: contextWindow.value,
      effort: effort.value,
      personality: personality.value,
      permission: permission.value,
      stripAgentCredits: stripAgentCredits.value,
      fast: fast.value,
      theme: resolvedScheme.value,
      colorMode: colorMode.value,
      colorThemeId: colorThemeId.value,
      customThemes: customThemes.value,
      vimMode: vimMode.value,
      inspectorOpen: inspectorOpen.value,
      sendWithEnter: sendWithEnter.value,
      density: density.value,
      sidebarWidth: sidebarWidth.value,
      sidebarCollapsed: sidebarCollapsed.value,
      autoCompact: autoCompact.value,
      autoMemory: autoMemory.value,
      notifyOnDone: notifyOnDone.value,
      nextSteps: nextSteps.value,
      sensitiveWords: customSensitiveWords.value,
      dispatchMode: dispatchMode.value,
      agentMode: agentMode.value,
      features: featureToggles.value,
      prefVersion: 3,
    });
    applyActiveColorTheme();
    document.documentElement.dataset.density = density.value;
    applyRuntimeDataset();
  }

  // 将每个会话的文字和附件草稿交给统一异步缓存。
  function persistDrafts() {
    writeJson(DRAFT_KEY, drafts.value);
  }

  // 输入和附件变化时更新所属会话的草稿，空草稿从索引中移除。
  function captureDraft(id = activeId.value) {
    const value = input.value;
    if (value || attachments.value.length) drafts.value = { ...drafts.value, [id]: { text: value, attachments: attachments.value.slice() } };
    else {
      const next = { ...drafts.value };
      delete next[id];
      drafts.value = next;
    }
    persistDrafts();
  }

  // 同步恢复文字和附件，恢复过程中暂停草稿监听，避免上个会话的附件串入新会话。
  function restoreDraft(id: string) {
    restoringDraft = true;
    input.value = drafts.value[id]?.text || "";
    attachments.value = drafts.value[id]?.attachments.slice() || [];
    restoringDraft = false;
  }

  function focusComposer() {
    composerFocus.value += 1;
  }

  // 更新时间并只保存发生变化的会话。
  function touch(target = thread.value) {
    target.updatedAt = Date.now();
    persistThreads(target.id);
  }

  function createItem(partial: Omit<ChatItem, "id"> & { id?: string }): ChatItem {
    return { id: partial.id || createId(), createdAt: Date.now(), ...partial };
  }

  function notify(text: string) {
    notice.value = text;
    error.value = "";
    if (text) {
      ElMessage.closeAll();
      ElMessage({ message: text, duration: 1600, grouping: true });
    }
  }

  function systemNote(text: string) {
    thread.value.items.push(createItem({ role: "system", kind: "system", text }));
    touch();
  }

  function workspaceStub(feature: string) {
    systemNote(`${feature}：${workspace.value.available ? workspace.value.hint || "当前能力尚未接入。" : workspaceUnavailableMessage}`);
    dialog.value = null;
  }

  function toolDetail(payload: Record<string, unknown>) {
    const detail = payload.detail;
    if (detail && typeof detail === "object" && !Array.isArray(detail)) return detail as Record<string, unknown>;
    return Object.fromEntries(Object.entries(payload).filter(([key]) => !["id", "name", "status"].includes(key)));
  }

  // 工具进入终态时记录完成时间供汇总行计算耗时，回到运行/待确认时清除。
  function markToolFinished(item: ChatItem, status: string) {
    if (!status || status === "running" || status === "pending") {
      item.finishedAt = undefined;
      return;
    }
    if (item.finishedAt === undefined) item.finishedAt = Date.now();
  }

  async function refreshWorkspace() {
    await workspace.value.refresh?.();
    if (!workspace.value.available) {
      workspaceFiles.value = [];
      return;
    }
    try {
      workspaceFiles.value = await workspace.value.listFiles("");
    } catch {
      workspaceFiles.value = [];
    }
  }

  // 目录桥接：切换聊天工作区根目录，工具写入与命令随新目录生效。
  async function changeWorkspaceRoot(dir: string) {
    // 回合进行中切目录会让本回合剩余工具按新目录执行而模型上下文仍是旧目录，必须拒绝。
    if (loadingIds.value.length > 0) {
      notify("有回复正在进行，请等当前回合结束后再切换工作区");
      return;
    }
    if (!workspace.value.setRoot) {
      notify("当前工作区不支持切换目录");
      return;
    }
    try {
      await workspace.value.setRoot(dir);
      notify(`工作区已切换：${dir}`);
      await refreshWorkspace();
    } catch (error) {
      notify(error instanceof Error ? error.message : "切换工作区失败");
    }
  }

  // 桌面端调宿主原生目录选择框；取消选择（空串）保持不变。
  // 聊天桌面窗口注入 chatDesktop.pickDirectory；构建工作台窗口的 nsisApi.selectDirectory 作为回退。
  async function pickWorkspaceDirectory() {
    const host = window as unknown as {
      nsisApi?: { selectDirectory?: (defaultPath?: string) => Promise<string> };
    };
    if (!window.chatDesktop?.pickDirectory && !host.nsisApi?.selectDirectory) {
      notify("当前环境没有目录选择器，可用 WORKSPACE_ROOT 环境变量指定工作区");
      return;
    }
    try {
      const dir = window.chatDesktop?.pickDirectory
        ? await window.chatDesktop.pickDirectory("选择工作区目录")
        : await host.nsisApi!.selectDirectory!(workspace.value.cwd || "");
      if (dir) await changeWorkspaceRoot(dir);
    } catch (pickError) {
      notify(pickError instanceof Error ? pickError.message : "选择目录失败");
    }
  }

  // 工具卡路径点击：调宿主在系统文件管理器中显示该文件（桌面端 chatDesktop.revealFile）。
  // 非桌面环境没有该桥，提示走 AI 的 open_in_editor 工具；主进程返回的错误提示直接展示。
  async function revealWorkspaceFile(filePath: string) {
    if (!window.chatDesktop?.revealFile) {
      notify("当前环境不支持在文件管理器中显示，可让 AI 用 open_in_editor 工具打开该文件");
      return;
    }
    try {
      const message = await window.chatDesktop.revealFile(filePath);
      if (message) notify(message);
    } catch {
      notify("打开文件管理器失败");
    }
  }

  async function approveTool(id: string, allow: boolean, always?: boolean) {
    try {
      const response = await fetch(`${apiBaseUrl}/api/chat/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, allow, always: always || undefined }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "没有等待确认的操作");
      notify(always && allow ? "已批准，本项目内此类操作不再询问" : allow ? "已批准" : "已跳过");
    } catch (approveError) {
      notify(approveError instanceof Error ? approveError.message : "批准失败");
    }
  }

  async function approveLatest() {
    const pending = [...thread.value.items].reverse().find((item) => item.kind === "tool" && item.text === "pending");
    if (!pending) {
      notify("没有待确认的操作");
      return;
    }    await approveTool(pending.id, true);
  }

  async function showWorkspaceDiff() {
    if (!workspace.value.available) {
      workspaceStub("diff");
      return;
    }
    try {
      const diff = await workspace.value.gitDiff();
      const text = typeof diff === "string" ? diff : diff.map((item) => `${item.path}\n${item.patch}`).join("\n\n");
      systemNote(text.trim() || "工作区没有改动。");
    } catch (diffError) {
      notify(diffError instanceof Error ? diffError.message : "无法读取 diff");
    }
  }

  // 回合级 diff 快照：文件路径 -> 该文件段落的逐字符 hash（等长同行首的修改也能感知），
  // 附带 diff 全文；失败返回 null（当回合不出卡）。
  async function takeDiffSnapshot(target: Thread): Promise<{ files: Map<string, number>; text: string } | null> {
    if (!workspace.value.available) return null;
    try {
      const raw = await workspace.value.gitDiff();
      const rawText = typeof raw === "string" ? raw : raw.map((item) => `${item.path}\n${item.patch}`).join("\n\n");
      // 后端在无改动时返回占位文案 "(没有改动)"，快照需按空文本处理，否则基线总被误判为已有改动。
      const text = rawText.trim() === "(没有改动)" ? "" : rawText;
      const files = new Map<string, number>();
      let current = "";
      let hash = 0;
      for (const line of text.split("\n")) {
        // 兼容 git 的两种头形态：直出（quotepath 关闭）与带引号的八进制转义（兜底旧输出）。
        const plain = line.match(/^diff --git a\/(.+?) b\//);
        const quoted = line.match(/^diff --git "a\/(.+?)" "b\//);
        const match = plain || quoted;
        if (match) {
          if (current) files.set(current, hash);
          current = (plain ? match[1] : match[1].replace(/\\(\d{3})/g, (_all, code) => String.fromCharCode(parseInt(code, 8)))).replace(/"/g, "");
          hash = 0;
          continue;
        }
        if (current) for (let i = 0; i < line.length; i += 1) hash = (hash * 31 + line.charCodeAt(i)) | 0;
      }
      if (current) files.set(current, hash);
      void target;
      return { files, text };
    } catch {
      return null;
    }
  }

  // 回合结束插入 diff 卡：基线干净时回合改动即整份补丁，一次采集同时供正文展示与一键撤销；
  // 基线脏（回合前已有未提交改动）时退回哈希对比，只展示本回合变化并警示不可撤销。
  async function insertTurnDiffCard(target: Thread, baseline: { files: Map<string, number>; text: string } | null, baselineClean: boolean) {
    if (!baseline) return;
    let changed: string[] = [];
    let body = "";
    let patch = "";
    let newFiles: string[] = [];
    if (baselineClean) {
      const info = await workspace.value.captureTurnPatch?.();
      if (!info) return;
      patch = info.patch || "";
      newFiles = info.newFiles || [];
      changed = parsePatchFiles(patch);
      body = patch;
    } else {
      const after = await takeDiffSnapshot(target);
      if (!after) return;
      changed = [...after.files.entries()].filter(([file, hash]) => baseline.files.get(file) !== hash).map(([file]) => file);
      if (!changed.length) return;
      // 正文只保留本回合变更文件的段落；全文截断防止卡片与缓存膨胀。
      const sections: string[] = [];
      let current = "";
      let keep = false;
      for (const line of after.text.split("\n")) {
        if (/^diff --git /.test(line)) {
          const name = line.match(/b\/(.+?)(?:"|$)/)?.[1] || "";
          keep = changed.some((file) => name === file || name.endsWith(file));
          if (keep && current) sections.push(current);
          current = keep ? line : "";
          continue;
        }
        if (keep) current += `\n${line}`;
      }
      if (current && keep) sections.push(current);
      body = sections.join("\n") || changed.map((file) => `（${file} 的变更内容不在 diff 输出中）`).join("\n");
    }
    if (!changed.length) return;
    const truncated = body.length > 8000 ? `${body.slice(0, 8000)}\n…（diff 过长已截断）` : body;
    target.items.push(createItem({
      role: "system",
      kind: "diff",
      title: `本回合改动（${changed.length} 个文件）`,
      text: truncated,
      diffFiles: changed,
      turnPatch: patch || undefined,
      turnNewFiles: newFiles.length ? newFiles : undefined,
      turnPreDirty: baselineClean ? undefined : true,
    }));
    touch(target);
  }

  // 成功回合收尾把本轮助手气泡移到时间线末尾，最终回答与会话反馈按钮位于工具、计划和改动卡之后。
  function moveLatestAssistantToEnd(target: Thread) {
    for (let index = target.items.length - 1; index >= 0; index -= 1) {
      const item = target.items[index];
      if (item.kind !== "message" || item.role !== "assistant") continue;
      if (index === target.items.length - 1) return;
      target.items.splice(index, 1);
      target.items.push(item);
      touch(target);
      return;
    }
  }

  // 从补丁文本解析变更文件清单：按 diff --git 头取 b/ 侧路径，供卡片列表与撤销后的对比展示。
  function parsePatchFiles(patch: string): string[] {
    const files = new Set<string>();
    for (const line of patch.split("\n")) {
      const plain = line.match(/^diff --git a\/(.+?) b\/(.+?)\s*$/);
      const quoted = line.match(/^diff --git "a\/(.+?)" "b\/(.+?)"/);
      const name = plain ? plain[2] : quoted ? quoted[2].replace(/\\(\d{3})/g, (_all, code) => String.fromCharCode(parseInt(code, 8))).replace(/"/g, "") : "";
      if (name) files.add(name);
    }
    return [...files];
  }

  // 撤销本回合改动：确认后反向应用补丁、删除新建文件并清理暂存；成功后标记卡片已回滚。
  async function rollbackTurnDiff(target: Thread, item: ChatItem) {
    if (item.turnRolledBack) return;
    const patch = item.turnPatch || "";
    const newFiles = item.turnNewFiles || [];
    if (!patch && !newFiles.length) return;
    const rollback = workspace.value.rollbackTurn;
    if (!rollback) {
      notify("当前宿主不支持撤销回合改动");
      return;
    }
    const warning = "将撤销本回合 AI 的全部文件改动（反向应用补丁、删除本回合新建文件）。工作区中其他未提交改动不受影响，确认继续吗？";
    const confirmed = await ElMessageBox.confirm(warning, "撤销本回合改动", { confirmButtonText: "撤销", cancelButtonText: "取消", type: "warning" }).catch(() => false);
    if (!confirmed) return;
    try {
      await rollback.call(workspace.value, patch, newFiles);
      item.turnRolledBack = true;
      persistThreads(target.id);
      notify("已撤销本回合改动");
      await refreshWorkspace();
    } catch (error) {
      notify(error instanceof Error ? error.message : "撤销失败，请检查工作区状态");
    }
  }

  function addPromptHistory(text: string) {
    if (!text.trim()) return;
    promptHistory.value = [text, ...promptHistory.value.filter((item) => item !== text)].slice(0, 50);
    writeJson(HISTORY_KEY, promptHistory.value);
  }

  function addTextContent(name: string, text: string, type = "text/plain") {
    if (!pluginEnabled("images")) return false;
    const normalized = text.replace(/\r\n/g, "\n");
    const size = new Blob([normalized]).size;
    if (size > maxTextAttachmentBytes) {
      error.value = "文本附件超过 512KB，请拆成更小的内容再粘贴";
      return false;
    }
    attachments.value.push({
      id: createId(),
      name,
      type,
      dataUrl: encodeTextDataUrl(normalized),
      size,
      kind: "text",
      text: normalized,
    });
    return true;
  }

  function tryAttachLargePaste(text: string) {
    if (!pluginEnabled("images") || !isLargePaste(text)) return false;
    error.value = "";
    if (addTextContent(pasteFileName(), text)) {
      notify("大段文本已转为 txt 附件，放在输入框上方");
    }
    return true;
  }

  async function addFiles(files: File[]) {
    if (!files.length || !pluginEnabled("images")) return;
    const images = files.filter((file) => imageTypes.includes(file.type));
    const texts = files.filter((file) => isTextFile(file) && !imageTypes.includes(file.type));
    const rejected = files.length !== images.length + texts.length;
    if (images.length) await addImages(images);
    else error.value = "";
    for (const file of texts) {
      try {
        addTextContent(file.name, await file.text(), file.type || "text/plain");
      } catch (readError) {
        error.value = readError instanceof Error ? readError.message : "文本文件读取失败，请重新选择";
      }
    }
    if (rejected) error.value = "仅支持图片，或 txt / json / markdown 等文本文件";
  }

  async function addImages(files: File[]) {
    if (!files.length || !pluginEnabled("images")) return;
    error.value = "";
    for (const file of files) {
      if (!imageTypes.includes(file.type)) {
        error.value = "仅支持 PNG、JPEG、WebP 或 GIF 图片";
        continue;
      }
      try {
        attachments.value.push({
          id: createId(),
          name: file.name,
          type: file.type,
          dataUrl: await readImageData(file),
          size: file.size,
          kind: "image",
        });
      } catch (readError) {
        error.value = readError instanceof Error ? readError.message : "图片读取失败，请重新选择";
      }
    }
  }

  function readImageData(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("图片读取失败，请重新选择"));
      reader.readAsDataURL(file);
    });
  }

  function removeImage(id: string) {
    attachments.value = attachments.value.filter((image) => image.id !== id);
  }

  function isOfficialDeepseekApi(value: string) {
    try {
      return new URL(value).hostname.toLowerCase() === "api.deepseek.com";
    } catch {
      return false;
    }
  }

  function createImageRequestBatches(images: ImageAttachment[], modelName: string) {
    if (!images.length) return [[] as ImageAttachment[]];
    if (modelName.toLowerCase().includes("deepseek-ocr")) return images.map((image) => [image]);
    const batches: ImageAttachment[][] = [];
    let current: ImageAttachment[] = [];
    let length = 0;
    for (const image of images) {
      if (current.length && length + image.dataUrl.length > maxRequestImageLength) {
        batches.push(current);
        current = [];
        length = 0;
      }
      current.push(image);
      length += image.dataUrl.length;
    }
    if (current.length) batches.push(current);
    return batches;
  }

  async function loadHostPlugins() {
    hostPluginsReady.value = false;
    try {
      const response = await fetch(`${apiBaseUrl}/api/plugins`);
      const data = (await response.json()) as { plugins?: Array<{ name: string; description: string; kind: string }> };
      hostPlugins.value = data.plugins || [];
    } catch {
      hostPlugins.value = [];
    } finally {
      hostPluginsReady.value = true;
    }
  }

  // 稳定历史窗口：只在超过上限时把起点一次性截到保留水位，两次截断之间请求前缀逐字节稳定，
  // 供应商前缀缓存可以跨回合持续命中，而不是像 .slice(-40) 那样每回合整体失效。
  const HISTORY_MAX_MESSAGES = 120;
  const HISTORY_KEEP_MESSAGES = 80;
  // beforeId 用于续接：截取该消息之前的稳定历史，避免把中断回合的部分回答当作已完成上下文。
  function historyPayload(target: Thread, excludeId?: string, beforeId?: string) {
    const compactIndex = target.compactedSummary ? target.items.map((item) => item.kind).lastIndexOf("compact") : -1;
    const cutoff = beforeId ? target.items.findIndex((item) => item.id === beforeId) : target.items.length;
    const end = cutoff < 0 ? target.items.length : cutoff;
    const messages = target.items.slice(compactIndex + 1, end)
      .filter((item) => item.kind === "message" && (item.role === "user" || item.role === "assistant") && item.id !== excludeId);
    if (!target.historyWindow || target.historyWindow.compactAt !== compactIndex || target.historyWindow.start > messages.length) {
      target.historyWindow = { compactAt: compactIndex, start: 0 };
    }
    if (messages.length - target.historyWindow.start > HISTORY_MAX_MESSAGES) {
      target.historyWindow.start = messages.length - HISTORY_KEEP_MESSAGES;
    }
    return messages.slice(target.historyWindow.start).map((item) => ({
      role: item.role as "user" | "assistant",
      content: item.role === "user"
        ? composeUserMessage(expandStoredUser(item, customSkills.value), item.images || [])
        : item.text,
    }));
  }

  async function mentionContext(mentions?: QueuedDraft["mentions"]) {
    if (!mentions?.length || !workspace.value.available) return [];
    const chunks: string[] = [];
    for (const mention of mentions.slice(0, 6)) {
      try {
        const text = await workspace.value.readFile(mention.path);
        chunks.push(`引用文件 ${mention.path}:\n\`\`\`\n${text.slice(0, 8000)}\n\`\`\``);
      } catch {
        chunks.push(`引用文件 ${mention.path}（未能读取）`);
      }
    }
    return chunks;
  }

  // 正在生成摘要标题的会话：同一会话只并发一次，失败时保留本地简短标题。
  const titleSummarizing = new Set<string>();

  // 首次发送消息时写入本地简短标题，并异步请模型总结用户任务作为会话标题。
  function applyInitialThreadTitle(target: Thread, content: string, imageName = "") {
    if (target.title !== "新会话") return;
    const text = content.trim();
    const fallback = maskSensitiveText(deriveThreadTitle(text, imageName));
    if (!fallback) return;
    target.title = fallback;
    if (text) void autoSummarizeThreadTitle(target, text, fallback);
  }

  // 异步生成摘要标题：限制模型输出长度，用户已改名或会话已删除时放弃结果。
  async function autoSummarizeThreadTitle(target: Thread, source: string, expectedTitle: string) {
    if (target.temporary || !source.trim() || titleSummarizing.has(target.id) || !credentialsReady.value) return;
    titleSummarizing.add(target.id);
    try {
      const response = await fetch(`${apiBaseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: buildThreadTitlePrompt(source),
          apiKey: apiKey.value.trim(),
          baseUrl: baseUrl.value.trim(),
          model: model.value.trim(),
          effort: "low",
        }),
      });
      if (!response.ok) return;
      const data = await response.json() as { answer?: string };
      // 模型总结的标题属于模型输出，规范化前先过滤敏感词。
      const title = normalizeGeneratedTitle(maskSensitiveText(data.answer || ""));
      if (!title) return;
      if (target.title !== expectedTitle || !threads.value.includes(target)) return;
      target.title = title;
      touch(target);
      persistThreads(target.id);
    } catch {
      // 标题总结失败或网络异常时保留本地简短标题，不影响正常对话。
    } finally {
      titleSummarizing.delete(target.id);
    }
  }

  // 旧版截断标题迁移后，当前会话在凭据就绪时补一次模型摘要标题，其余会话在选中时处理。
  watch([activeId, credentialsReady], () => {
    const target = thread.value;
    if (!target || !credentialsReady.value || !pendingLegacyTitleIds.has(target.id)) return;
    pendingLegacyTitleIds.delete(target.id);
    const source = target.items.find((item) => item.kind === "message" && item.role === "user" && item.text.trim())?.text.trim() || "";
    if (!source || titleSummarizing.has(target.id)) return;
    void autoSummarizeThreadTitle(target, source, target.title);
  }, { immediate: true });

  // 执行一轮对话；流异常或中断时保留部分回答，并向队列报告未完成。
  async function runOneTurn(target: Thread, draft: QueuedDraft, controller: AbortController, options?: TurnOptions): Promise<TurnRunResult> {
    const parsed = parseComposerMeta(draft.content, customSkills.value);
    const userItem = options?.existingUser || createItem({
      role: "user",
      kind: "message",
      text: draft.content,
      images: draft.images,
      mentions: draft.mentions || parsed.mentions,
      skill: draft.skill || parsed.skill,
    });
    if (!options?.existingUser) {
      // 记录本回合实际路由与模式，中断续接时按原约束执行，不因中途切换设置而改变。
      userItem.turnDispatch = false;
      userItem.turnMode = agentMode.value ? target.mode : "chat";
      target.items.push(userItem);
      applyInitialThreadTitle(target, draft.content, draft.images.find(isTextAttachment)?.name || "");
      touch(target);
    }
    const history = historyPayload(target, options?.existingUser || options?.existingAssistant ? undefined : userItem.id);
    const assistant = ref(options?.existingAssistant || createItem({ role: "assistant", kind: "message", text: "", streamId: createId() })).value;
    const previousText = assistant.text;
    assistant.interrupted = false;
    assistant.streamId = assistant.streamId || createId();
    if (options?.existingAssistant && !target.items.includes(assistant)) target.items.push(assistant);
    // 续接回合沿用中断前最新计划卡，后续计划事件按新流标识原地更新而不是再叠一张。
    if (options?.existingAssistant) {
      const latestPlan = [...target.items].reverse().find((entry) => entry.kind === "plan");
      if (latestPlan) latestPlan.streamId = assistant.streamId;
    }
    const reasoning = ref(createItem({ role: "assistant", kind: "reasoning", text: "", streamId: assistant.streamId })).value;
    let hasReasoning = false;
    let interrupted = false;
    let transientInterruption = false;
    // 流式增量先写缓冲，约 40ms 批量落到响应式文本：每个 delta 都改 assistant.text 会让
    // 时间线整列表重渲染，缓冲后长回复的渲染次数从数百次降到每秒约 25 次。
    let batchAnswer = "";
    let batchReasoning = "";
    let answeredPrefix = "";
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    let lastPersistAt = 0;
    const flushStreamBuffers = () => {
      if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      // 增量原文只保存在非响应式缓冲里，整体过滤后再写入响应式文本，跨分片的敏感词也不会漏掉。
      const maskedReasoning = maskSensitiveText(batchReasoning);
      if (hasReasoning && reasoning.text !== maskedReasoning) reasoning.text = maskedReasoning;
      assistant.text = previousText + answeredPrefix + maskSensitiveText(batchAnswer);
    };
    const scheduleStreamFlush = () => {
      if (flushTimer) return;
      flushTimer = setTimeout(flushStreamBuffers, 40);
    };
    // 图片分批请求各自返回累计用量：批次内取最新值，全部批次结束后汇总为回合用量。
    let batchUsage: TokenUsage | null = null;
    let totalUsage: TokenUsage | null = null;
    try {
      const isDeepseekOcr = model.value.toLowerCase().includes("deepseek-ocr");
      const batches = createImageRequestBatches(draft.images.filter(isImageAttachment), model.value);
      const answers: string[] = [];
      const meta = parseComposerMeta(draft.content, customSkills.value);
      const mentions = draft.mentions?.length ? draft.mentions : meta.mentions;
      const skill = draft.skill || meta.skill;
      if (skill && !userItem.skill) userItem.skill = skill;
      if (mentions.length && !userItem.mentions) userItem.mentions = mentions;
      const mentionTexts = await mentionContext(mentions);
      const expanded = skill ? expandStoredUser({ text: draft.content, skill }, customSkills.value) : draft.content;
      const message = [composeUserMessage(expanded, draft.images), ...mentionTexts].filter(Boolean).join("\n\n");
      for (const [index, images] of batches.entries()) {
        if (controller.signal.aborted) {
          interrupted = true;
          break;
        }
        const response = await requestChatStream(`${apiBaseUrl}/api/chat/stream`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message,
            images: images.map(({ name, dataUrl }) => ({ name, dataUrl })),
            apiKey: apiKey.value.trim(),
            baseUrl: baseUrl.value.trim(),
            model: model.value.trim(),
            history,
            effort: effort.value,
            mode: options?.modeOverride || options?.existingUser?.turnMode || (agentMode.value ? target.mode : "chat"),
            personality: personality.value,
            goal: target.goal,
            compactedSummary: target.compactedSummary,
            memories: memories.value.map((item) => ({ id: item.id, type: item.type, description: item.description, content: item.content })),
            fast: fast.value,
            permission: permission.value,
            stripAgentCredits: stripAgentCredits.value,
            ...(options?.resumeContext ? { resumeContext: options.resumeContext } : {}),
            threadId: target.id,
            turnId: assistant.id,
          }),
        });
        let finished = false;
        await readSse(response, (event, data) => {
          const payload = data as Record<string, unknown>;
          if (event === "reasoning" && typeof payload.delta === "string" && pluginEnabled("reasoning")) {
            if (!hasReasoning) {
              target.items.push(reasoning);
              hasReasoning = true;
            }
            batchReasoning += payload.delta;
            scheduleStreamFlush();
          }
          if (event === "message" && typeof payload.delta === "string") {
            if (!target.items.includes(assistant)) target.items.push(assistant);
            batchAnswer += payload.delta;
            scheduleStreamFlush();
            // 流式期间落盘降到秒级节流，崩溃后最多丢 1 秒内容；结束/工具/计划事件照旧落盘。
            const now = Date.now();
            if (now - lastPersistAt > 1000) {
              lastPersistAt = now;
              persistThreads(target.id);
            }
          }
          if (event === "progress") {
            const next = parseTurnProgressEvent(payload);
            if (next) setTurnProgress(target.id, next);
          }
          if (event === "tool") {
            const id = String(payload.id || createId());
            const toolTitle = maskSensitiveText(String(payload.name || "工具"));
            const detail = maskSensitiveDeep(toolDetail(payload));
            let item = target.items.find((entry) => entry.id === id);
            if (!item) {
              item = createItem({ id, role: "tool", kind: "tool", title: toolTitle, toolName: String(payload.name || ""), text: String(payload.status || ""), detail });
              target.items.push(item);
              persistThreads(target.id);
            }
            item.text = String(payload.status || item.text);
            item.detail = detail;
            markToolFinished(item, item.text);
          }
          if (event === "plan" && pluginEnabled("plan")) {
            const steps = maskPlanSteps((payload.steps || []) as PlanStep[]);
            const explanation = maskSensitiveText(String(payload.explanation || "计划"));
            const existing = target.items.find((entry) => entry.kind === "plan" && entry.streamId === assistant.streamId);
            if (existing) existing.plan = steps;
            else target.items.push(createItem({ role: "assistant", kind: "plan", text: explanation, plan: steps, streamId: assistant.streamId }));
            persistThreads(target.id);
          }
          if (event === "usage") {
            usageByThread.value[target.id] = payload as unknown as TokenUsage;
            batchUsage = normalizeTokenUsage(payload);
          }
          if (event === "done") {
            finished = true;
            batchAnswer = String(payload.answer || batchAnswer);
            flushStreamBuffers();
            persistThreads(target.id);
            if (payload.usage) {
              usageByThread.value[target.id] = payload.usage as TokenUsage;
              batchUsage = normalizeTokenUsage(payload.usage);
            }
            recordContextTokens(target, payload);
          }
          if (event === "interrupted") {
            interrupted = true;
            batchAnswer = String(payload.answer || batchAnswer);
            flushStreamBuffers();
            persistThreads(target.id);
            if (payload.usage) {
              usageByThread.value[target.id] = payload.usage as TokenUsage;
              batchUsage = normalizeTokenUsage(payload.usage);
            }
            recordContextTokens(target, payload);
          }
          if (event === "error") throw new Error(String(payload.error || "流式请求失败"));
        });
        if (!finished && !interrupted && !controller.signal.aborted) throw new SseConnectionError("回复连接意外结束，已保留执行进度");
        totalUsage = addTokenUsage(totalUsage, batchUsage);
        batchUsage = null;
        flushStreamBuffers();
        const label = isDeepseekOcr ? `图片 ${index + 1}` : `图片批次 ${index + 1}`;
        const maskedAnswer = maskSensitiveText(batchAnswer);
        answers.push(batches.length > 1 ? `${label}：\n${maskedAnswer}` : maskedAnswer);
        answeredPrefix = answers.join("\n\n");
        // 每批完成后清空：下一批从零累积，避免批间流式把上一批答案重复渲染进气泡。
        batchAnswer = "";
        if (interrupted || controller.signal.aborted) {
          interrupted = true;
          break;
        }
      }
      if (interrupted || controller.signal.aborted) {
        interrupted = true;
        if (!target.items.includes(assistant)) target.items.push(assistant);
        assistant.interrupted = true;
        for (const item of target.items) {
          if (item.kind === "tool" && (item.text === "running" || item.text === "pending")) { item.text = "interrupted"; item.finishedAt = item.finishedAt ?? Date.now(); }
        }
        // 记录已完成批次的图片数到用户消息：续写时据此只重发未回答的图片。
        const answeredImages = batches.slice(0, answers.length).reduce((sum, batch) => sum + batch.length, 0);
        if (answeredImages) userItem.answeredImages = (userItem.answeredImages || 0) + answeredImages;
      } else {
        if (!target.items.includes(assistant)) target.items.push(assistant);
        assistant.text = previousText + answers.join("\n\n");
        if (!options?.existingAssistant && !assistant.text.trim()) assistant.text = "模型没有返回内容";
        const plan = parsePlanSteps(assistant.text);
        if (plan && pluginEnabled("plan") && !target.items.some((item) => item.kind === "plan" && item.streamId === assistant.streamId)) {
          target.items.push(createItem({ role: "assistant", kind: "plan", text: "计划", plan, streamId: assistant.streamId }));
        }
      }
    } catch (submitError) {
      flushStreamBuffers();
      interrupted = true;
      if (!target.items.includes(assistant)) target.items.push(assistant);
      assistant.interrupted = true;
      for (const item of target.items) {
        if (item.kind === "tool" && (item.text === "running" || item.text === "pending")) { item.text = "interrupted"; item.finishedAt = item.finishedAt ?? Date.now(); }
      }
      // 用户取消时只保留可恢复状态，其他异常追加错误原因；错误卡始终写入出错会话，
      // 全局错误条只在当前会话显示，避免后台会话的失败在其他会话上出现「重试」误撤完好回合。
      if (!isAbortError(submitError) && !controller.signal.aborted) {
        const message = maskSensitiveText(submitError instanceof Error ? submitError.message : "请求失败，请稍后重试");
        target.items.push(createItem({ role: "error", kind: "error", text: message }));
        if (target.id === thread.value.id) error.value = message;
        transientInterruption = isTransientConnectionError(submitError);
      }
    } finally {
      flushStreamBuffers();
      assistant.streamId = undefined;
      reasoning.streamId = undefined;
      if (controllers.get(target.id) === controller) controllers.delete(target.id);
      touch(target);
      persistThreads(target.id);
    }
    // 多图片批次结束后把会话用量更新为回合总和，避免界面只显示最后一批 token。
    if (totalUsage) usageByThread.value[target.id] = totalUsage;
    return { completed: !interrupted, usage: totalUsage, transientInterruption };
  }

  // 自动分派回合：拆分卡片、子任务实时产出与工具卡片并行推进，最终答案写入通用助手消息。
  async function runDispatchTurn(target: Thread, draft: QueuedDraft, controller: AbortController, options?: TurnOptions): Promise<TurnRunResult> {
    const parsed = parseComposerMeta(draft.content, customSkills.value);
    const isResume = Boolean(options?.resumeContext);
    const userItem = options?.existingUser || createItem({ role: "user", kind: "message", text: draft.content, images: draft.images, mentions: draft.mentions || parsed.mentions, skill: draft.skill || parsed.skill });
    if (!options?.existingUser) {
      // 记录本回合实际路由为分派，续接时按原路径恢复子任务而不切换到单智能体。
      userItem.turnDispatch = true;
      userItem.turnMode = agentMode.value ? target.mode : "chat";
      target.items.push(userItem);
      applyInitialThreadTitle(target, draft.content);
      touch(target);
    }
    const assistant = ref(options?.existingAssistant || createItem({ role: "assistant", kind: "message", text: "", streamId: createId() })).value;
    const previousText = assistant.text;
    assistant.interrupted = false;
    assistant.streamId = assistant.streamId || createId();
    if (options?.existingAssistant && !target.items.includes(assistant)) target.items.push(assistant);
    // 续接回合沿用中断前最新计划卡与分派卡，后续事件原地更新而不重复新增卡片。
    if (options?.existingAssistant) {
      const latestPlan = [...target.items].reverse().find((entry) => entry.kind === "plan");
      if (latestPlan) latestPlan.streamId = assistant.streamId;
    }
    const reasoning = createItem({ role: "assistant", kind: "reasoning", text: "" });
    let dispatchItem: ChatItem | undefined;
    if (isResume) {
      const userIndex = target.items.indexOf(userItem);
      for (let index = target.items.length - 1; index > userIndex; index -= 1) {
        if (target.items[index].kind === "dispatch" && target.items[index].subtasks?.length) {
          dispatchItem = target.items[index];
          break;
        }
      }
    }
    let finished = false;
    let interrupted = false;
    let transientInterruption = false;
    let batchAnswer = "";
    let batchReasoning = "";
    let hasReasoning = false;
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    let lastPersistAt = 0;
    const flushStreamBuffers = () => {
      if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      // 流式增量原文只在本地缓冲累计，整体过滤后再写入响应式文本。
      const maskedReasoning = maskSensitiveText(batchReasoning);
      if (hasReasoning && reasoning.text !== maskedReasoning) reasoning.text = maskedReasoning;
      assistant.text = previousText + maskSensitiveText(batchAnswer);
    };
    // 终态收尾：中止或失败时工具卡片与子任务卡片不能永久停在「进行中/待确认」。
    const finalizeCards = () => {
      for (const item of target.items) {
        if (item.kind === "tool" && (item.text === "running" || item.text === "pending")) { item.text = "interrupted"; item.finishedAt = item.finishedAt ?? Date.now(); }
      }
      if (dispatchItem?.subtasks) {
        for (const sub of dispatchItem.subtasks) {
          if (sub.status === "running" || sub.status === "pending") {
            sub.status = "failed";
            sub.error = sub.error || "已中断";
          }
        }
      }
    };
    const scheduleStreamFlush = () => {
      if (flushTimer) return;
      flushTimer = setTimeout(flushStreamBuffers, 40);
    };
    let finalUsage: TokenUsage | null = null;
    try {
      const expanded = draft.skill ? expandStoredUser({ text: draft.content, skill: draft.skill }, customSkills.value) : draft.content;
      const mentions = draft.mentions?.length ? draft.mentions : parsed.mentions;
      const mentionTexts = await mentionContext(mentions);
      const message = [composeUserMessage(expanded, draft.images), ...mentionTexts].filter(Boolean).join("\n\n");
      // 子智能体模型：选了模型库连接则用其配置与思考等级，否则沿用主对话模型。
      const subPayload: Record<string, string> = {};
      const { useWorkflowStore } = await import("./workflow");
      const workflowStore = useWorkflowStore();
      // 回退到当前供应商配置里的子代理模型。
      let subTarget: (typeof workflowStore.models)[number] | undefined = undefined;
      let subKey = "";
      let subEffort = "";
      if (!subTarget && workflowStore.activeProviderId) {
        const provider = workflowStore.providers.find((item) => item.id === workflowStore.activeProviderId);
        const sub = provider?.models.find((item) => item.id === provider.subModelId);
        if (provider && sub) {
          subTarget = sub;
          subKey = provider.apiKey;
          subEffort = provider.subEffort || sub.effort || "";
        }
      }
      if (subTarget && subKey) {
        subPayload.subApiKey = subKey;
        subPayload.subBaseUrl = subTarget.baseUrl;
        subPayload.subModel = subTarget.model;
        if (subEffort) subPayload.subEffort = subEffort;
      }
      const response = await requestChatStream(`${apiBaseUrl}/api/chat/dispatch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message,
          apiKey: apiKey.value.trim(),
          baseUrl: baseUrl.value.trim(),
          model: model.value.trim(),
          history: historyPayload(target, userItem.id, isResume ? userItem.id : undefined),
          effort: effort.value,
          mode: options?.modeOverride || options?.existingUser?.turnMode || (agentMode.value ? target.mode : "chat"),
          personality: personality.value,
          goal: target.goal,
          compactedSummary: target.compactedSummary,
          memories: memories.value.map((item) => ({ id: item.id, type: item.type, description: item.description, content: item.content })),
          fast: fast.value,
          permission: permission.value,
          stripAgentCredits: stripAgentCredits.value,
          ...(options?.resumeContext ? { resumeContext: options.resumeContext } : {}),
          ...(options?.resumeSubtasks?.length ? { resumeSubtasks: options.resumeSubtasks } : {}),
          ...subPayload,
          threadId: target.id,
          turnId: assistant.id,
        }),
      });
      const roleBySub = new Map<string, string>();
      const upsertDispatch = (subtasks: DispatchSubtaskView[]) => {
        if (!dispatchItem) {
          const card = createItem({ role: "assistant", kind: "dispatch", text: "任务分派", subtasks });
          // 模型可能在调用分派工具前先输出过文本（气泡已插入）：卡片插到气泡前面，
          // 保证最终整合答案始终流式渲染在分派卡下方，而不是叠在过渡文本后跑到卡上方。
          const bubbleAt = target.items.indexOf(assistant);
          if (bubbleAt >= 0) target.items.splice(bubbleAt, 0, card);
          else target.items.push(card);
          // createItem 返回原始对象，局部持有原始引用的后续变更会绕过响应式代理；
          // 从会话条目数组读回代理对象，子任务状态与输出的变更才能触发界面更新。
          dispatchItem = target.items[bubbleAt >= 0 ? bubbleAt : target.items.length - 1];
          // 分派启动且右侧栏未展开时自动打开任务工具，已展开浏览器或终端时不抢占。
          if (!rightSidebarOpen.value) rightSidebarTool.value = "tasks";
        } else {
          // 续接回合复用原分派卡，保持已完成子任务产出与卡片位置，不叠加新旧两张卡。
          dispatchItem.subtasks = subtasks;
        }
        touch(target);
      };
      await readSse(response, (event, data) => {
        const payload = data as Record<string, unknown>;
        if (event === "dispatch") {
          const subtasks = maskSubtasksSensitive((payload.subtasks || []) as DispatchSubtaskView[]);
          upsertDispatch(subtasks);
          for (const sub of subtasks) roleBySub.set(sub.id, sub.role);
        } else if (event === "subtask") {
          const sub = dispatchItem?.subtasks?.find((item) => item.id === payload.id);
          if (sub) {
            sub.status = (payload.status as DispatchSubtaskView["status"]) || sub.status;
            if (typeof payload.output === "string") sub.output = maskSensitiveText(payload.output);
            if (payload.error) sub.error = maskSensitiveText(String(payload.error));
            touch(target);
            // 子任务开始运行时若当前没有子任务级进度，立即切到子智能体阶段，避免界面停在上一层模型等待。
            const current = turnProgressByThread.value[target.id];
            const activeSub = current?.subtaskId ? dispatchItem?.subtasks?.find((item) => item.id === current.subtaskId) : undefined;
            if (sub.status === "running" && (!current?.subtaskId || activeSub?.status !== "running")) {
              setTurnProgress(target.id, { phase: "subtask", subtaskId: sub.id, agent: maskSensitiveText(sub.role), subtaskTitle: maskSensitiveText(sub.title) });
            }
          }
        } else if (event === "event") {
          const inner = (payload.event || {}) as Record<string, unknown>;
          const type = String(inner.type || "");
          const innerData = (inner.data || {}) as Record<string, unknown>;
          const subId = typeof payload.subtaskId === "string" ? payload.subtaskId : "";
          if (type === "progress") {
            const sub = subId ? dispatchItem?.subtasks?.find((item) => item.id === subId) : undefined;
            const subAgent = sub?.role || roleBySub.get(subId);
            const next = parseTurnProgressEvent(innerData, subId
              ? { subtaskId: subId, ...(subAgent ? { agent: maskSensitiveText(subAgent) } : {}), ...(sub?.title ? { subtaskTitle: maskSensitiveText(sub.title) } : {}) }
              : undefined);
            if (next) setTurnProgress(target.id, next);
          } else if (type === "message") {
            if (!subId) {
              // 无归属的文本是直连模式或整合者的最终答案，走通用流式消息。
              if (!target.items.includes(assistant)) target.items.push(assistant);
              batchAnswer += String(innerData.delta || "");
              scheduleStreamFlush();
            }
            // 带归属的子任务文本由 subtask 节流事件统一携带，这里不重复累加。
          } else if (type === "reasoning" && !subId && typeof innerData.delta === "string" && pluginEnabled("reasoning")) {
            // 分派主回合的思考流：与普通回合同款展示。
            if (!hasReasoning) {
              target.items.push(reasoning);
              hasReasoning = true;
            }
            batchReasoning += innerData.delta;
            scheduleStreamFlush();
          } else if (type === "plan" && !subId && pluginEnabled("plan")) {
            const steps = maskPlanSteps((innerData.steps || []) as PlanStep[]);
            const existing = target.items.find((entry) => entry.kind === "plan" && entry.streamId === assistant.streamId);
            if (existing) existing.plan = steps;
            else target.items.push(createItem({ role: "assistant", kind: "plan", text: maskSensitiveText(String(innerData.explanation || "计划")), plan: steps, streamId: assistant.streamId }));
            persistThreads(target.id);
          } else if (type === "tool") {
            const id = String(innerData.id || createId());
            let item = target.items.find((entry) => entry.id === id);
            if (!item) {
              const roleLabel = subId ? maskSensitiveText(roleBySub.get(subId) || subId) : "";
              const toolName = String(innerData.name || "");
              item = createItem({ id, role: "tool", kind: "tool", title: roleLabel ? `${roleLabel}·${maskSensitiveText(toolName || "工具")}` : maskSensitiveText(toolName || "工具"), toolName, text: String(innerData.status || ""), detail: maskSensitiveDeep(toolDetail(innerData)) });
              target.items.push(item);
            }
            item.text = String(innerData.status || item.text);
            item.detail = maskSensitiveDeep(toolDetail(innerData));
            markToolFinished(item, item.text);
          }
          const now = Date.now();
          if (now - lastPersistAt > 1000) {
            lastPersistAt = now;
            persistThreads(target.id);
          }
        } else if (event === "usage") {
          usageByThread.value[target.id] = payload as unknown as TokenUsage;
          finalUsage = normalizeTokenUsage(payload);
        } else if (event === "done") {
          finished = true;
          batchAnswer = String(payload.answer || batchAnswer);
          if (payload.usage) {
            usageByThread.value[target.id] = payload.usage as TokenUsage;
            finalUsage = normalizeTokenUsage(payload.usage);
          }
          recordContextTokens(target, payload);
          if (!target.items.includes(assistant)) target.items.push(assistant);
          flushStreamBuffers();
          persistThreads(target.id);
        } else if (event === "interrupted") {
          interrupted = true;
          batchAnswer = String(payload.answer || batchAnswer);
          if (payload.usage) {
            usageByThread.value[target.id] = payload.usage as TokenUsage;
            finalUsage = normalizeTokenUsage(payload.usage);
          }
          recordContextTokens(target, payload);
          if (!target.items.includes(assistant)) target.items.push(assistant);
          // 后端主动推中断（客户端连接还活着）时同样标记气泡，提供「继续」入口而不是把截断答案当完整回答。
          assistant.interrupted = true;
          flushStreamBuffers();
          persistThreads(target.id);
        } else if (event === "error") {
          throw new Error(String(payload.error || "分派执行失败"));
        }
      });
      if (!finished && !interrupted && !controller.signal.aborted) throw new SseConnectionError("分派连接意外结束，已保留执行进度");
      flushStreamBuffers();
      if (!target.items.includes(assistant) && batchAnswer.trim()) target.items.push(assistant);
    } catch (submitError) {
      flushStreamBuffers();
      interrupted = true;
      if (!target.items.includes(assistant)) target.items.push(assistant);
      assistant.interrupted = true;
      if (!isAbortError(submitError) && !controller.signal.aborted) {
        // 错误卡始终写进出错会话；全局错误条只在当前会话显示，避免跨会话误重试。
        const message = maskSensitiveText(submitError instanceof Error ? submitError.message : "请求失败，请稍后重试");
        target.items.push(createItem({ role: "error", kind: "error", text: message }));
        if (target.id === thread.value.id) error.value = message;
        transientInterruption = isTransientConnectionError(submitError);
      }
    } finally {
      flushStreamBuffers();
      finalizeCards();
      assistant.streamId = undefined;
      if (controllers.get(target.id) === controller) controllers.delete(target.id);
      touch(target);
      persistThreads(target.id);
    }
    return { completed: !interrupted, usage: finalUsage, transientInterruption };
  }

  function takeNextDraft(target: Thread) {
    // 队列插件关闭时暂停自动续发，保留已排队的草稿等待重新启用后手动继续。
    if (!pluginEnabled("queue")) return undefined;
    const flags = runFlags.get(target.id);
    if (!flags) return undefined;
    if (flags.guided) {
      const next = flags.guided;
      flags.guided = null;
      return next;
    }
    if (!flags.continueQueue) return undefined;
    const next = target.queued.shift();
    if (next) touch(target);
    return next;
  }

  // 回合结束后把当日用量与耗时写入缓存；失败或中断回合也计入耗时，便于观察真实等待时间。
  function recordUsageStats(at: number, usage: TokenUsage | null, durationMs: number, completed: boolean) {
    const next = pruneUsageStats(recordTurnUsage(usageStats.value, { at, usage, durationMs, completed }));
    usageStats.value = next;
    writeJson(USAGE_STATS_KEY, next);
  }

  // 连接中断自动续接的退避间隔：覆盖开发代理或本机服务短时重载，超过后保留手动续接入口。
  const AUTO_RESUME_DELAYS_MS = [1_500, 4_000, 8_000, 15_000];
  // 每个会话至多一个待触发的自动续接定时器。
  const autoResumeTimers = new Map<string, ReturnType<typeof setTimeout>>();
  // 按会话与用户消息记录已自动续接次数，避免同一回合无限重试。
  const autoResumeAttempts = new Map<string, number>();

  // 取消指定会话尚未触发的自动续接定时器。
  function cancelAutoResume(threadId: string) {
    const timer = autoResumeTimers.get(threadId);
    if (timer) clearTimeout(timer);
    autoResumeTimers.delete(threadId);
  }

  // 清理指定会话的自动续接计数，用户发送新消息或手动续接后重新计算次数。
  function clearAutoResumeAttempts(threadId: string) {
    const prefix = `${threadId}:`;
    for (const key of [...autoResumeAttempts.keys()]) {
      if (key.startsWith(prefix)) autoResumeAttempts.delete(key);
    }
  }

  // 连接中断后按退避间隔有限次自动续接，复用原用户消息与已完成进度。
  function scheduleAutoResume(target: Thread) {
    if (target.workflow) return;
    const paused = pausedTurnOf(target);
    if (!paused || !paused.assistant?.interrupted) return;
    if (autoResumeTimers.has(target.id)) return;
    const key = `${target.id}:${paused.user.id}`;
    const attempt = autoResumeAttempts.get(key) || 0;
    if (attempt >= AUTO_RESUME_DELAYS_MS.length) {
      forgetPendingAutoResume(target.id);
      if (target.id === thread.value.id) notify("连接多次中断，已保留执行进度；可点击「继续执行」手动续接");
      return;
    }
    const delay = AUTO_RESUME_DELAYS_MS[attempt];
    autoResumeAttempts.set(key, attempt + 1);
    // 记录待续接回合与尝试次数，页面因开发服务重启刷新后仍可继续续接。
    rememberPendingAutoResume(target.id, { userId: paused.user.id, attempts: attempt + 1 });
    if (target.id === thread.value.id) notify(`连接中断，${Math.max(1, Math.round(delay / 1000))} 秒后自动续接（第 ${attempt + 1}/${AUTO_RESUME_DELAYS_MS.length} 次）`);
    const timer = setTimeout(() => {
      autoResumeTimers.delete(target.id);
      const current = threads.value.find((item) => item.id === target.id);
      if (!current || isThreadLoading(current.id)) {
        forgetPendingAutoResume(target.id);
        return;
      }
      const nextPaused = pausedTurnOf(current);
      if (!nextPaused || nextPaused.user.id !== paused.user.id) {
        forgetPendingAutoResume(target.id);
        return;
      }
      if (!credentialsReady.value) {
        forgetPendingAutoResume(target.id);
        return;
      }
      void resumeGeneration(current, true);
    }, delay);
    autoResumeTimers.set(target.id, timer);
  }

  // 页面因开发服务重启刷新后恢复待自动续接计划；目标回合已变化或已完成的记录直接清理。
  function restorePendingAutoResumes() {
    for (const [threadId, entry] of Object.entries(readPendingAutoResumes())) {
      const target = threads.value.find((item) => item.id === threadId);
      const paused = target ? pausedTurnOf(target) : null;
      if (!target || !paused || paused.user.id !== entry.userId || !paused.assistant?.interrupted) {
        forgetPendingAutoResume(threadId);
        continue;
      }
      // 刷新前待触发的尝试可能尚未执行，恢复时沿用同一轮退避并保留总次数上限。
      autoResumeAttempts.set(`${target.id}:${paused.user.id}`, Math.max(0, entry.attempts - 1));
      scheduleAutoResume(target);
    }
  }

  // 顺序发送草稿；失败时保留未发送队列，只有用户主动引导的消息立即继续。
  async function executeDraft(target: Thread, first: QueuedDraft, options?: TurnOptions) {
    if (target.workflow?.status === "running") { error.value = "请先在 AI 协作页面停止工作流"; return; }
    // 队列、自主目标、手动恢复任何续跑路径启动时，作废待执行的定时重试，防止到点重发已完成的回合。
    cancelScheduledRetry();
    cancelAutoResume(target.id);
    if (!options?.existingUser) {
      clearAutoResumeAttempts(target.id);
      forgetPendingAutoResume(target.id);
    }
    if (isThreadLoading(target.id) && controllers.has(target.id)) {
      target.queued.push(first);
      touch(target);
      return;
    }
    // 队列插件关闭时本次回合结束后不自动续发残留队列。
    runFlags.set(target.id, { continueQueue: pluginEnabled("queue"), guided: null });
    markLoading(target.id);
    let draft: QueuedDraft | undefined = first;
    let turnOptions = options;
    let completed = false;
    let transientInterruption = false;
    try {
      while (draft) {
        // 发送前先处理上一轮结束后残留的高占用上下文，确保模型请求不会在未压缩状态下继续膨胀。
        if (!turnOptions && autoCompact.value && credentialsReady.value && shouldAutoCompactThread(target)) {
          await compactThread(target, { auto: true });
        }
        const turnStart = Date.now();
        completed = false;
        transientInterruption = false;
        let turnCompleted = false;
        let turnUsage: TokenUsage | null = null;
        const controller = new AbortController();
        controllers.set(target.id, controller);
        // 每个草稿回合开始时重置本轮计时起点与进度阶段，续写与恢复任务不沿用旧状态。
        turnStartedAtById.value = { ...turnStartedAtById.value, [target.id]: turnStart };
        setTurnProgress(target.id, { phase: "starting" });
        try {
          // 分派模式且智能体功能开启、没有图片附件时走自动分派编排；图片或纯聊天回合仍用单智能体流式。
          // 计划回合不走分派：分派子任务硬编码执行模式，会绕过计划档的只读约束。
          const useDispatch = turnOptions?.forceDispatch
            ? true
            : turnOptions?.forceSingle
              ? false
              : dispatchMode.value && agentMode.value && target.mode === "agent" && !draft.images.some(isImageAttachment);
          // 回合级 diff：开始采一次快照并判定基线是否干净；结束按基线状态选路——干净走补丁路径（正文与撤销同源），脏走哈希对比。
          const diffBaseline = await takeDiffSnapshot(target);
          const baselineClean = Boolean(diffBaseline && !diffBaseline.text.trim());
          const result = useDispatch ? await runDispatchTurn(target, draft, controller, turnOptions) : await runOneTurn(target, draft, controller, turnOptions);
          completed = result.completed;
          transientInterruption = Boolean(result.transientInterruption);
          turnCompleted = result.completed;
          turnUsage = result.usage;
          await insertTurnDiffCard(target, diffBaseline, baselineClean);
          // 只有成功完成才移动气泡；中断/失败回合保留原顺序，供继续生成时按位置截断重发。
          if (completed) moveLatestAssistantToEnd(target);
          const flags = runFlags.get(target.id);
          if (!completed && flags && !flags.guided) flags.continueQueue = false;
          turnOptions = undefined;
          draft = takeNextDraft(target);
        } finally {
          // 回合无论完成、中断还是失败，都按实际执行时长计入会话累计用时并落盘。
          const turnEnd = Date.now();
          const turnDuration = Math.max(0, turnEnd - turnStart);
          target.activeMs = Math.max(0, (target.activeMs || 0) + turnDuration);
          recordUsageStats(turnEnd, turnUsage, turnDuration, turnCompleted);
          touch(target);
          persistThreads(target.id);
        }
      }
    } finally {
      const flags = runFlags.get(target.id);
      const queueEnabled = pluginEnabled("queue");
      // 队列插件关闭时把已触发立即发送的草稿放回队首，阻止隐藏队列继续发送且不丢失消息。
      if (flags?.guided && !queueEnabled) {
        target.queued.unshift(flags.guided);
        flags.guided = null;
        touch(target);
      }
      const leftover = queueEnabled ? (flags?.guided || (flags?.continueQueue ? target.queued.shift() : undefined)) : undefined;
      if (flags) flags.guided = null;
      if (leftover) touch(target);
      clearLoading(target.id);
      // 回合结束后刷新当前 Git 分支，模型执行过切换分支等命令时底部展示及时更新。
      void workspace.value.refreshBranch?.();
      if (leftover) {
        forgetPendingAutoResume(target.id);
        await executeDraft(target, leftover);
      }
      else if (transientInterruption) scheduleAutoResume(target);
      else {
        // 回合成功、被停止或遇到非连接错误时清除待自动续接记录，避免刷新后重复续接。
        forgetPendingAutoResume(target.id);
        if (completed) clearAutoResumeAttempts(target.id);
        if (completed && shouldContinueGoal(target)) {
          // 自主目标推进：队列跑完后目标仍未完成，自动续推一轮；模型报告完成或到达轮数上限时停止。
          target.goalRounds = (target.goalRounds || 0) + 1;
          await executeDraft(target, {
            id: createId(),
            content: GOAL_CONTINUE_PROMPT,
            images: [],
            mentions: undefined,
            skill: undefined,
          });
        }
        else if (completed) {
          pingDone(target.title);
          void autoExtractMemory(target);
          if (autoCompact.value && credentialsReady.value && shouldAutoCompactThread(target)) {
            await compactThread(target, { auto: true });
          }
        }
      }
    }
  }

  // 自主目标推进：单会话最多连续续跑的轮数，防止目标不可达时无限消耗用量。
  const GOAL_MAX_ROUNDS = 10;
  // 续推固定指令：要求模型用第一行标记报告状态（目标已完成/目标受阻），便于前端可靠判定收尾。
  const GOAL_CONTINUE_PROMPT = "继续推进当前目标。若目标已全部完成，回复第一行写「目标已完成」，然后简述结果；若被阻塞无法推进，回复第一行写「目标受阻」并说明原因，然后停下等待用户。";

  // 队列跑完后是否继续自主推进：有目标、未达轮数上限、上一轮未报告完成或受阻。
  function shouldContinueGoal(target: Thread) {
    // 计划模式不自动续推：规划轮的产出是计划而非进展，自动续推只会空转规划轮次。
    if (target.mode === "plan") return false;
    if (!target.goal?.trim()) return false;
    if ((target.goalRounds || 0) >= GOAL_MAX_ROUNDS) {
      notify(`目标「${target.goal.slice(0, 20)}」已连续推进 ${GOAL_MAX_ROUNDS} 轮，暂停续跑；发送消息可继续`);
      return false;
    }
    const lastAssistant = [...target.items].reverse().find((item) => item.kind === "message" && item.role === "assistant");
    const text = lastAssistant?.text?.trim() || "";
    return !text.startsWith("目标已完成") && !text.startsWith("目标受阻");
  }

  function pingDone(title: string) {
    if (!notifyOnDone.value || typeof Notification === "undefined") return;
    if (!document.hidden) return;
    if (Notification.permission !== "granted") return;
    try {
      new Notification("对话工作台", { body: `${title || "会话"} 已回复完成` });
    } catch {
      /* ignore */
    }
  }

  function enqueueDraft(target: Thread, draft: QueuedDraft) {
    target.queued.push(draft);
    // 队列启用时新消息入队，恢复当前回合结束后的自动续发。
    const flags = runFlags.get(target.id);
    if (flags) flags.continueQueue = true;
    touch(target);
    notify(`已加入队列，当前回复结束后发送（${target.queued.length}）`);
  }

  // 发送消息：深度链接直接打开对应会话，普通消息先保护正在交接的协作会话并保留尚未发送的草稿。
  async function sendMessage(explicit?: string) {
    const pending = (explicit ?? input.value).trim();
    // 输入框发送的深度链接直接打开对应会话，不发给模型，便于把链接转发到其他会话继续任务。
    if (!explicit && !attachments.value.length && isDeepLinkText(pending)) {
      const previousInput = input.value;
      input.value = "";
      captureDraft();
      let opened = false;
      try {
        opened = await openDeepLink(pending);
      } catch {
        notify("无法打开深度链接：链接无效或已损坏");
      }
      if (!opened) {
        input.value = previousInput;
        captureDraft();
      }
      return;
    }
    if (thread.value.workflow?.status === "running") { error.value = "请先在 AI 协作页面停止工作流"; return; }
    // # 开头的输入保存为记忆而不是发送，无论来自回车还是发送按钮。
    if (!explicit && memorySaveOpen.value) {
      const content = input.value.replace(/^#\s*/, "").trim();
      input.value = "";
      // 手动 # 保存多为偏好与要求，默认记为 user 分类。
      if (content) addMemory(content, "manual", { type: "user" });
      return;
    }
    const content = (explicit ?? input.value).trim();
    if (!explicit && content.startsWith("/") && !content.includes("\n")) {
      const [name, ...rest] = content.slice(1).split(/\s+/);
      const command = commands.find(name || "");
      if (command) {
        input.value = "";
        await command.run(rest.join(" "));
        return;
      }
    }
    if (!explicit && content.startsWith("!") && content.length > 1) {
      input.value = "";
      workspaceStub(`命令 ${content.slice(1)}`);
      return;
    }
    if (!content && !attachments.value.length) return;
    if (missingCredentials()) return;
    if (isThreadLoading(thread.value.id) && !pluginEnabled("queue")) {
      notify("消息队列插件已关闭，请等待当前回复结束后再发送");
      return;
    }
    const target = thread.value;
    const meta = parseComposerMeta(content, customSkills.value);
    const draft: QueuedDraft = {
      id: createId(),
      content,
      images: pluginEnabled("images") ? attachments.value.slice() : [],
      mentions: meta.mentions,
      skill: meta.skill,
    };
    if (!explicit) {
      input.value = "";
      attachments.value = [];
      captureDraft(target.id);
    }
    error.value = "";
    notice.value = "";
    // 用户主动发消息即接管：重置自主推进计数，取消待执行的定时重试。
    target.goalRounds = 0;
    cancelScheduledRetry();
    // 打字即拒绝：还有等待确认的工具时，发送消息先逐个跳过它们，模型收到跳过结果后与输入一起处理。
    const pendingApprovals = target.items.filter((item) => item.kind === "tool" && item.text === "pending");
    for (const item of pendingApprovals) {
      item.text = "blocked";
      item.finishedAt = item.finishedAt ?? Date.now();
      void approveTool(item.id, false);
    }
    if (pendingApprovals.length) notify(`已跳过 ${pendingApprovals.length} 个待确认操作`);
    addPromptHistory(content);
    if (isThreadLoading(target.id)) {
      enqueueDraft(target, draft);
      return;
    }
    await executeDraft(target, draft);
  }

  function abortThread(id: string, options?: { continueQueue?: boolean; restoreGuided?: boolean; silent?: boolean }) {
    cancelAutoResume(id);
    clearAutoResumeAttempts(id);
    forgetPendingAutoResume(id);
    const flags = runFlags.get(id);
    // 用户停止当前回合：自主推进计数清零，目标保留，下回合完成后重新计数续推。
    const stopping = threads.value.find((item) => item.id === id);
    if (stopping) stopping.goalRounds = 0;
    if (flags) {
      flags.continueQueue = options?.continueQueue ?? false;
      if (options?.restoreGuided && flags.guided) {
        const target = threads.value.find((item) => item.id === id);
        if (target) {
          target.queued.unshift(flags.guided);
          touch(target);
        }
        flags.guided = null;
      }
    }
    controllers.get(id)?.abort();
    if (!options?.silent) stopGraceUntil = Date.now() + stopGraceMs;
  }

  function stopGeneration(id = thread.value.id) {
    if (!isThreadLoading(id)) return;
    abortThread(id, { continueQueue: false, restoreGuided: true });
  }

  function removeQueuedMessage(id: string) {
    thread.value.queued = thread.value.queued.filter((item) => item.id !== id);
    touch();
  }

  // 编辑排队消息：保留附件，更新正文与正文中解析出的引用和技能；空正文且无附件时不保存。
  function updateQueuedMessage(id: string, content: string): boolean {
    const draft = thread.value.queued.find((item) => item.id === id);
    if (!draft) return false;
    const next = content.trim();
    if (!next && !draft.images.length) return false;
    draft.content = next;
    const meta = next ? parseComposerMeta(next, customSkills.value) : null;
    draft.mentions = meta ? meta.mentions : [];
    draft.skill = meta?.skill;
    touch();
    return true;
  }

  function clearQueuedMessages() {
    thread.value.queued = [];
    touch();
  }

  function takeQueuedDraft(id?: string) {
    const target = thread.value;
    if (id) {
      const index = target.queued.findIndex((item) => item.id === id);
      if (index === -1) return undefined;
      const draft = target.queued.splice(index, 1)[0];
      touch(target);
      return draft;
    }
    const draft = target.queued.shift();
    if (draft) touch(target);
    return draft;
  }

  function composerDraft() {
    const content = input.value.trim();
    if (!content && !attachments.value.length) return undefined;
    const meta = parseComposerMeta(content, customSkills.value);
    const draft: QueuedDraft = {
      id: createId(),
      content,
      images: pluginEnabled("images") ? attachments.value.slice() : [],
      mentions: meta.mentions,
      skill: meta.skill,
    };
    input.value = "";
    attachments.value = [];
    captureDraft();
    addPromptHistory(content);
    return draft;
  }

  function missingCredentials() {
    const key = apiKey.value.trim();
    const endpoint = baseUrl.value.trim();
    const modelName = model.value.trim();
    if (pluginEnabled("images") && attachments.value.some(isImageAttachment) && isOfficialDeepseekApi(endpoint)) {
      error.value = "DeepSeek 官方 API 暂不支持图片，请改用 DeepSeek OCR（自部署）或其他视觉模型";
      return true;
    }
    if (!key || !endpoint || !modelName) {
      error.value = "请先完整填写 API Key、Base URL 和模型名";
      openModelSettings();
      return true;
    }
    return false;
  }

  async function sendNow(id?: string) {
    const queueEnabled = pluginEnabled("queue");
    if (!queueEnabled && isThreadLoading(thread.value.id)) {
      notify("消息队列插件已关闭，请等待当前回复结束后再发送");
      return;
    }
    if (!queueEnabled && id !== undefined) {
      notify("消息队列插件已关闭，请先启用插件再发送排队消息");
      return;
    }
    const target = thread.value;
    if (!id && (input.value.trim() || attachments.value.length) && missingCredentials()) return;
    // 队列插件关闭时不读取隐藏的排队草稿，只允许正常发送输入框内容。
    const draft = id ? takeQueuedDraft(id) : (composerDraft() || (queueEnabled ? takeQueuedDraft() : undefined));
    if (!draft) return;
    error.value = "";
    const flags = runFlags.get(target.id);
    if (flags && isThreadLoading(target.id)) {
      // 已有等待接管的引导草稿时不再覆盖：第二条放回队首，避免先点的那条被顶掉丢失。
      if (flags.guided) {
        target.queued.unshift(draft);
        touch(target);
        notify("已有优先发送的草稿，本条已放回队列队首");
        return;
      }
      flags.continueQueue = true;
      flags.guided = draft;
      controllers.get(target.id)?.abort();
      return;
    }
    await executeDraft(target, draft);
  }

  async function resumeGeneration(targetThread?: Thread, auto = false) {
    const target = targetThread || thread.value;
    if (isThreadLoading(target.id)) return;
    if (missingCredentials()) return;
    if (!auto) {
      cancelAutoResume(target.id);
      clearAutoResumeAttempts(target.id);
      forgetPendingAutoResume(target.id);
    }
    const paused = pausedTurnOf(target);
    if (!paused) return;
    const userIndex = target.items.findIndex((item) => item.id === paused.user.id);
    if (userIndex < 0) return;
    const lastError = [...target.items.slice(userIndex + 1)].reverse().find((item) => item.kind === "error")?.text.trim() || "";
    // 清理上一轮错误卡但保留计划、工具与分派进度，让续接上下文能读取真实执行记录。
    for (let index = target.items.length - 1; index > userIndex; index -= 1) {
      if (target.items[index].kind === "error") target.items.splice(index, 1);
    }
    for (const item of target.items.slice(userIndex + 1)) {
      if (item.streamId && item.id !== paused.assistant?.id) item.streamId = undefined;
      if (item.kind === "tool" && (item.text === "running" || item.text === "pending")) {
        item.text = "interrupted";
        item.finishedAt = item.finishedAt ?? Date.now();
      }
      if (item.kind === "dispatch" && item.subtasks) {
        for (const sub of item.subtasks) {
          if (sub.status === "running" || sub.status === "pending") {
            sub.status = "failed";
            sub.error = sub.error || "已中断";
          }
        }
      }
    }
    // 没有助手气泡（极早失败）时由本轮执行函数按现有气泡续写，保持历史中仍有原始用户消息。
    const assistant = paused.assistant || createItem({ role: "assistant", kind: "message", text: "", interrupted: false });
    if (target.id === thread.value.id) error.value = "";
    const hasImageAttachments = Boolean(paused.user.images?.some(isImageAttachment));
    const remainingImages = [
      ...(paused.user.images || []).filter((item) => !isImageAttachment(item)),
      ...(paused.user.images || []).filter(isImageAttachment).slice(paused.user.answeredImages || 0),
    ];
    // 优先沿用中断时记录的路由；当前计划档或智能体总开关关闭时服从更严格约束，旧数据按当前设置推断。
    const effectiveMode: ChatMode = !agentMode.value ? "chat" : target.mode === "plan" ? "plan" : (paused.user.turnMode || target.mode);
    const storedDispatch = paused.user.turnDispatch;
    const currentDispatch = dispatchMode.value && agentMode.value && target.mode === "agent" && !hasImageAttachments;
    const willDispatch = agentMode.value && effectiveMode === "agent" && (storedDispatch === true ? true : storedDispatch === false ? false : currentDispatch);
    const hasProgress = target.items.slice(userIndex + 1).some((item) => item.kind === "plan" || item.kind === "tool" || item.kind === "dispatch");
    const resumeContext = willDispatch || hasProgress ? buildResumeContext(target.items, userIndex, lastError) : "";
    if (willDispatch) {
      // 分派回合重发原始需求并附续接上下文；后端复用已完成子任务，只补跑未完成部分。
      await executeDraft(target, {
        id: createId(),
        content: paused.user.text,
        images: [],
        mentions: paused.user.mentions,
        skill: paused.user.skill,
      }, {
        existingUser: paused.user,
        existingAssistant: assistant,
        resumeContext,
        resumeSubtasks: resumeSubtasksFromItems(target.items, userIndex),
        forceDispatch: true,
        modeOverride: effectiveMode,
      });
      return;
    }
    await executeDraft(target, {
      id: createId(),
      content: hasProgress ? RESUME_CONTINUE_PROMPT : "请从上次中断的地方继续输出，不要重复已经写过的内容。",
      // 图片不进 history，续写必须携带未回答的图片重发；已完成批次的图片剔除，避免重复生成。
      images: remainingImages,
      mentions: paused.user.mentions,
      skill: paused.user.skill,
    }, {
      existingUser: paused.user,
      existingAssistant: assistant,
      forceSingle: true,
      modeOverride: effectiveMode,
      ...(resumeContext ? { resumeContext } : {}),
    });
  }

  function newThread(projectId = projectContextId.value || undefined) {
    captureDraft();
    // 新会话不继承上一会话的错误条与重试按钮，避免把失败状态带进全新会话。
    error.value = "";
    const created = emptyThread({ projectId: projectId || undefined });
    created.mode = thread.value.mode;
    threads.value.unshift(created);
    activeId.value = created.id;
    restoreDraft(created.id);
    persistThreads();
    focusComposer();
  }

  // 临时聊天只驻留内存：不写入缓存，重启后自动消失。
  function newTemporaryThread() {
    captureDraft();
    // 与 newThread 一致：不把上一会话的错误条带进临时会话。
    error.value = "";
    const created = emptyThread({ temporary: true, title: "临时聊天" });
    threads.value.unshift(created);
    activeId.value = created.id;
    restoreDraft(created.id);
    focusComposer();
    notify("临时聊天不会保存到历史，关闭应用后自动清除");
  }

  // 项目只影响侧栏分组和上下文提示，不改变会话数据结构。
  function persistProjects() {
    writeJson(PROJECTS_KEY, projects.value);
    writeJson(PROJECT_CONTEXT_KEY, projectContextId.value);
  }

  function createProject(name: string, folderPath?: string) {
    const trimmed = name.trim();
    if (!trimmed) return "";
    const created: ChatProject = { id: createId(), name: trimmed, createdAt: Date.now(), ...(folderPath ? { folderPath } : {}) };
    projects.value = [created, ...projects.value];
    persistProjects();
    notify(`已创建项目「${trimmed}」`);
    return created.id;
  }

  function renameProject(id: string, name: string) {
    const trimmed = name.trim();
    const item = projects.value.find((entry) => entry.id === id);
    if (!item || !trimmed) return;
    item.name = trimmed;
    persistProjects();
    notify("项目已重命名");
  }

  function deleteProject(id: string) {
    threads.value.forEach((entry) => {
      if (entry.projectId === id) {
        entry.projectId = undefined;
        persistThreads(entry.id);
      }
    });
    projects.value = projects.value.filter((entry) => entry.id !== id);
    if (projectContextId.value === id) projectContextId.value = "";
    persistProjects();
    notify("项目已删除，其中的会话回到最近列表");
  }

  function moveThread(id: string, projectId: string | null) {
    const item = threads.value.find((entry) => entry.id === id);
    if (!item) return;
    item.projectId = projectId || undefined;
    persistThreads(id);
    notify(projectId ? "会话已移入项目" : "会话已移出项目");
  }

  function setProjectContext(id = "") {
    projectContextId.value = id;
    persistProjects();
  }

  // 消息点赞点踩只记录在本会话里，便于回看时标记有用的回答。
  function setItemFeedback(itemId: string, value: "up" | "down") {
    const item = thread.value.items.find((entry) => entry.id === itemId);
    if (!item) return;
    item.feedback = item.feedback === value ? undefined : value;
    persistThreads(thread.value.id);
  }

  // ---------- 长期记忆 ----------
  // 记忆随每次对话注入系统提示；手动 # 保存、/remember 命令或自动提取写入。
  function persistMemories() {
    writeJson(MEMORY_KEY, memories.value);
  }

  // 新增记忆：content 为完整内容；type 分类（手动保存默认 user：多为偏好与要求）；
  // description 一行摘要（默认由内容生成，索引注入用）。
  function addMemory(content: string, source: MemorySource = "manual", meta?: { type?: MemoryType; description?: string }) {
    const trimmed = content.trim();
    if (!trimmed) return "";
    if (memories.value.some((item) => item.content === trimmed)) {
      // 自动提取路径静默跳过重复，只有手动保存才提示。
      if (source === "manual") notify("这条记忆已经存在");
      return "";
    }
    const item: MemoryItem = {
      id: createId(),
      type: meta?.type || "user",
      description: meta?.description?.trim() || describeMemory(trimmed),
      content: trimmed,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source,
    };
    memories.value = [item, ...memories.value];
    if (memories.value.length > maxMemories) memories.value = memories.value.slice(0, maxMemories);
    persistMemories();
    if (source === "manual") notify("已保存到长期记忆");
    return item.id;
  }

  // 更新记忆：字段 undefined 视为不改动，显式传空串视为清空（content 是记忆主体，空串忽略）。
  // 返回是否发生实际变更，供调用方准确计数与提示；无变化时不写 updatedAt、不弹提示。
  function updateMemory(id: string, patch: Partial<Pick<MemoryItem, "content" | "type" | "description">>) {
    const item = memories.value.find((entry) => entry.id === id);
    if (!item) return false;
    let changed = false;
    if (patch.content !== undefined) {
      const content = patch.content.trim();
      if (content && content !== item.content) {
        item.content = content;
        changed = true;
      }
    }
    if (patch.description !== undefined) {
      const description = patch.description.trim();
      if (description !== item.description) {
        item.description = description;
        changed = true;
      }
    }
    if (patch.type !== undefined && patch.type !== item.type && (MEMORY_TYPES as string[]).includes(patch.type)) {
      item.type = patch.type;
      changed = true;
    }
    if (changed) {
      item.updatedAt = Date.now();
      persistMemories();
      notify("记忆已更新");
    }
    return changed;
  }

  function removeMemory(id: string) {
    memories.value = memories.value.filter((entry) => entry.id !== id);
    persistMemories();
    notify("已删除记忆");
  }

  function openMemoryManager() {
    memoryManagerOpen.value = true;
  }

  // 自动记忆：回合完整结束后让模型对照已有索引提取记忆（新增或更新合并），默认开启。
  const memoryExtracting = ref(false);
  let memoryAbort: AbortController | null = null;

  async function autoExtractMemory(target: Thread) {
    // 临时会话是一次性上下文，不写入长期记忆。
    if (target.temporary) return;
    if (!autoMemory.value || !credentialsReady.value || memoryExtracting.value) return;
    const turns = target.items.filter((item) => (item.kind === "message" || item.kind === "system") && item.text.trim());
    if (!turns.length) return;
    const recent = turns.slice(-8).map((item) => ({
      role: item.role === "user" ? "user" as const : item.role === "assistant" ? "assistant" as const : "system" as const,
      content: item.text.slice(0, 1500),
    }));
    memoryExtracting.value = true;
    memoryAbort = new AbortController();
    try {
      // 把已有记忆索引一并交给模型：重复信息走 update 或跳过，避免语义重复条目堆积。
      const existingIndex = memories.value.length
        ? memories.value.map((item) => `- [${item.id}] (${item.type}) ${item.description}`).join("\n")
        : "（暂无）";
      const response = await fetch(`${apiBaseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: memoryAbort.signal,
        body: JSON.stringify({
          message: [
            "请回顾这段对话，对照已有长期记忆索引，决定需要新增、更新或跳过哪些记忆。",
            "已有记忆索引（id、分类、摘要）：",
            existingIndex,
            '只输出 JSON 数组，元素为操作对象：{"action":"add","type":"user|feedback|project|reference","description":"一句话摘要，不超过40字","content":"完整内容，一句话事实"} 或 {"action":"update","id":"已有记忆id","description":"新摘要","content":"新完整内容"}。',
            "与已有记忆含义重复或只是微小变体时用 update 合并或直接跳过，不要新增重复条目；与长期记忆无关的不要记；没有值得记住的就输出 []。不要输出其他内容。",
          ].join("\n"),
          history: recent,
          apiKey: apiKey.value.trim(),
          baseUrl: baseUrl.value.trim(),
          model: model.value.trim(),
          effort: "low",
        }),
      });
      if (!response.ok) return;
      const data = await response.json() as { answer?: string };
      const match = (data.answer || "").match(/\[[\s\S]*\]/);
      if (!match) return;
      const parsed = JSON.parse(match[0] || "[]") as unknown;
      if (!Array.isArray(parsed)) return;
      let added = 0;
      let updated = 0;
      for (const entry of parsed) {
        if (!entry || typeof entry !== "object") continue;
        const op = entry as Record<string, unknown>;
        const type = typeof op.type === "string" && (MEMORY_TYPES as string[]).includes(op.type) ? (op.type as MemoryType) : "project";
        const description = typeof op.description === "string" && op.description.trim() ? maskSensitiveText(op.description.trim()).slice(0, 60) : "";
        const content = typeof op.content === "string" ? maskSensitiveText(op.content.trim()) : "";
        if (op.action === "add" && content) {
          // 用返回值判断是否写入：命中全文去重或已达 200 条上限挤出时不计入新增。
          if (addMemory(content, "auto", { type, description: description || undefined })) added += 1;
        } else if (op.action === "update" && typeof op.id === "string") {
          const patch: Partial<Pick<MemoryItem, "content" | "type" | "description">> = {};
          if (description) patch.description = description;
          if (content) patch.content = content;
          if (Object.keys(patch).length && updateMemory(op.id, patch)) updated += 1;
        }
      }
      if (added > 0 || updated > 0) notify(`自动记忆：新增 ${added} 条，更新 ${updated} 条`);
    } catch {
      // 提取失败不影响聊天主流程，静默跳过。
    } finally {
      memoryExtracting.value = false;
      memoryAbort = null;
    }
  }

  function setAutoMemory(value?: boolean) {
    autoMemory.value = value ?? !autoMemory.value;
    persistPrefs();
    notify(autoMemory.value ? "已开启自动记忆，回合结束后自动提取" : "已关闭自动记忆");
  }

  // 保存自定义敏感词：即时生效并持久化，同时把新词表应用到已有历史会话与自动提取的长期记忆。
  function setCustomSensitiveWords(value: string | string[]) {
    const next = normalizeSensitiveWords(value);
    customSensitiveWords.value = next;
    applySensitiveWords(next);
    let threadsChanged = false;
    for (const item of threads.value) {
      if (maskThreadSensitive(item)) threadsChanged = true;
    }
    let memoriesChanged = false;
    for (const item of memories.value) {
      if (item.source === "auto" && maskMemorySensitive(item)) memoriesChanged = true;
    }
    if (memoriesChanged) persistMemories();
    if (threadsChanged) persistThreads();
    persistPrefs();
    notify(next.length ? `已保存 ${next.length} 个自定义敏感词` : "已清空自定义敏感词");
  }

  // 智能体总开关：关闭后所有回合按纯聊天执行，不调用工具也不自动分派。
  function setAgentMode(value?: boolean) {
    agentMode.value = value ?? !agentMode.value;
    persistPrefs();
    notify(agentMode.value ? "已开启智能体模式，可执行工具与自动分派" : "已关闭智能体模式，全部按纯聊天回复");
  }

  // 功能页面开关：关闭后侧栏「更多」菜单隐藏对应入口，路由仍可直接访问。
  function setFeature(name: string, value?: boolean) {
    featureToggles.value = { ...featureToggles.value, [name]: value ?? !featureToggles.value[name] };
    persistPrefs();
  }

  // 分叉会话时保存原草稿，并切换到新会话自己的输入。
  function forkThread() {
    captureDraft();
    const copy: Thread = JSON.parse(JSON.stringify(thread.value)) as Thread;
    copy.id = createId();
    // 副本按重启读盘同一套运行态收尾（清除流式标识、中断的工具卡/子任务收尾），
    // 活动工作流另由 interruptWorkflow 关停；队列是未发送意图，不随副本继承。
    const normalized = normalizeRestoredThread(copy);
    normalized.queued = [];
    // 分叉出的新会话重新统计自身执行用时。
    normalized.activeMs = 0;
    Object.assign(copy, normalized);
    interruptWorkflow(copy, "从运行记录分叉，仅保留已有产物");
    copy.title = `${thread.value.title} 副本`;
    copy.createdAt = Date.now();
    copy.archived = false;
    copy.pinned = false;
    threads.value.unshift(copy);
    activeId.value = copy.id;
    restoreDraft(copy.id);
    systemNote("已从原会话分叉。");
  }

  // 归档当前会话并恢复下一个会话的草稿。
  function archiveThread(id = thread.value.id) {
    const target = threads.value.find((item) => item.id === id);
    if (!target) return;
    captureDraft();
    abortThread(target.id, { continueQueue: false, silent: true });
    target.archived = true;
    const next = threads.value.find((item) => !item.archived && !item.temporary && item.id !== target.id);
    persistThreads(target.id);
    // 归档给 5 秒撤销窗：误归档可一键恢复原会话。
    showUndoToast(`已归档「${target.title || "会话"}」`, () => restoreThread(target.id));
    if (next) {
      activeId.value = next.id;
      restoreDraft(next.id);
    }
    else newThread();
  }

  // 5 秒撤销条：最近的移动类操作（如归档）给出短暂的反悔窗口。
  const undoToast = ref<{ text: string; action: () => void } | null>(null);
  let undoTimer: ReturnType<typeof setTimeout> | undefined;
  function showUndoToast(text: string, action: () => void) {
    undoToast.value = { text, action };
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      undoToast.value = null;
    }, 5000);
  }

  // 点击撤销条：执行反向操作并收起提示。
  function undoLastAction() {
    const action = undoToast.value?.action;
    undoToast.value = null;
    if (undoTimer) clearTimeout(undoTimer);
    action?.();
  }

  // 回收站镜像：读缓存回收站供「最近删除」展示；定时惰性清理过期条目并刷新剩余时间。
  const deletedThreads = ref<TrashedThread[]>([]);
  function refreshDeletedThreads() {
    deletedThreads.value = getChatCache().readTrash();
  }
  refreshDeletedThreads();
  setInterval(refreshDeletedThreads, 60_000);

  // 删除会话：二次确认（Enter 快捷确认）后软删除——会话进回收站保留 24 小时可恢复，
  // 活动列表立即移除并恢复新选中会话的输入；临时会话不进回收站，删除即不可恢复。
  async function deleteThread(id = thread.value.id): Promise<boolean> {
    const target = threads.value.find((item) => item.id === id);
    if (!target) return false;
    try {
      await ElMessageBox.confirm(
        target.temporary
          ? `确定删除临时会话「${target.title}」吗？临时会话不进入「最近删除」，删除后无法恢复。`
          : `确定删除会话「${target.title}」吗？删除后 24 小时内可在侧栏「最近删除」中恢复，超时将自动清除。`,
        "删除会话",
        { confirmButtonText: "删除", cancelButtonText: "取消", type: "warning", confirmButtonClass: "el-button--danger" },
      );
    } catch {
      return false;
    }
    abortThread(id, { continueQueue: false, silent: true });
    delete drafts.value[id];
    persistDrafts();
    if (!target.temporary) {
      getChatCache().softDeleteThread(target);
      refreshDeletedThreads();
    }
    threads.value = threads.value.filter((item) => item.id !== id);
    if (!threads.value.length) threads.value = [emptyThread()];
    activeId.value = threads.value.find((item) => !item.archived && !item.temporary)?.id || threads.value[0].id;
    restoreDraft(activeId.value);
    persistThreads();
    if (!target.temporary) notify("已删除，24 小时内可在侧栏「最近删除」中恢复");
    return true;
  }

  // 恢复最近删除的会话：先做与重启读盘相同的运行态归一化（清流式标识、中断卡收尾、
  // 工作流标记中断），再按更新时间插回会话列表并置为当前会话。
  function restoreDeletedThread(id: string) {
    const restored = getChatCache().restoreThread(id);
    if (!restored) return;
    const entry = normalizeRestoredThread({ ...restored, deletedAt: undefined });
    if (threads.value.some((item) => item.id === entry.id)) entry.id = `${entry.id}-restored-${Date.now()}`;
    const insertAt = threads.value.findIndex((item) => item.updatedAt < entry.updatedAt);
    if (insertAt < 0) threads.value.push(entry);
    else threads.value.splice(insertAt, 0, entry);
    interruptWorkflow(entry, "会话已恢复，之前运行中的工作流已中断；请在协作页面重新运行");
    activeId.value = entry.id;
    restoreDraft(entry.id);
    persistThreads(entry.id);
    refreshDeletedThreads();
    notify("已恢复会话");
  }

  // 侧栏行内重命名：直接改任意会话标题，不打开对话框。
  function renameThreadById(id: string, title: string) {
    const trimmed = title.trim();
    const item = threads.value.find((entry) => entry.id === id);
    if (!item || !trimmed) return;
    item.title = trimmed;
    item.updatedAt = Date.now();
    persistThreads(id);
    notify("已重命名会话");
  }

  function renameThread(title?: string) {
    if (title?.trim()) {
      thread.value.title = title.trim();
      dialog.value = null;
      persistThreads();
      return;
    }
    dialog.value = "rename";
  }

  function selectThread(id: string) {
    if (id === activeId.value) return;
    captureDraft();
    activeId.value = id;
    // 错误条属于发生时的会话：切走即清，避免重试按钮在别的会话上误触发。
    error.value = "";
    // 切到项目会话时同步上下文，新聊天默认跟随当前项目。
    const target = threads.value.find((item) => item.id === id);
    projectContextId.value = target?.projectId || "";
    persistProjects();
    restoreDraft(id);
    focusComposer();
  }

  function restoreThread(id: string) {
    const item = threads.value.find((threadItem) => threadItem.id === id);
    if (!item) return;
    captureDraft();
    item.archived = false;
    activeId.value = id;
    restoreDraft(id);
    persistThreads();
    focusComposer();
  }

  function undoLastTurn() {
    if (isThreadLoading(thread.value.id)) {
      notify("当前回复仍在生成，请先停止或等待结束后再编辑上一轮");
      return;
    }
    const items = thread.value.items;
    let lastUser = -1;
    for (let index = items.length - 1; index >= 0; index -= 1) {
      if (items[index].role === "user" && items[index].kind === "message") {
        // 自主推进的续推指令是内部固定文案，不是用户原话：撤销时跳过，回填上一条真实输入。
        if (items[index].text === GOAL_CONTINUE_PROMPT) continue;
        lastUser = index;
        break;
      }
    }
    if (lastUser === -1) return;
    const removed = items.splice(lastUser);
    const user = removed.find((item) => item.role === "user");
    if (user) {
      input.value = user.text;
      // 原消息的图片与 @文件 引用一并回填，重试或重发时不丢附件。
      attachments.value = (user.images || []).slice();
    }
    // 撤销到压缩边界之前时同步回滚摘要，否则请求会带着过期摘要、又因缺 compact 项回退全量历史。
    if (removed.some((item) => item.kind === "compact")) {
      thread.value.compactedSummary = "";
      thread.value.historyWindow = { compactAt: 0, start: 0 };
    }
    // 消息移除后旧的上下文占用已失效，交由剩余消息重新估算或下一次回合更新。
    const nextContext = { ...contextByThread.value };
    delete nextContext[thread.value.id];
    contextByThread.value = nextContext;
    persistThreads();
  }

  async function retryLast() {
    if (isThreadLoading(thread.value.id)) {
      notify("当前回复仍在生成，请稍后再重试");
      return;
    }
    cancelScheduledRetry();
    undoLastTurn();
    await sendMessage();
  }

  // 限额/失败后的定时重试：绑定触发时的会话，到点后仅当错误仍在、用户没在输入、会话空闲时自动重发。
  // 确认与状态变化提示都不清空 error：错误条保留在界面上，才能显示倒计时并供到点校验。
  const scheduledRetry = ref<{ threadId: string; at: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  function scheduleRetry(minutes: number) {
    cancelScheduledRetry();
    const threadId = thread.value.id;
    const timer = setTimeout(() => {
      scheduledRetry.value = null;
      if (thread.value.id !== threadId || isThreadLoading(threadId)) return;
      // 错误已被后续成功回合清除（队列恢复等）或用户正在输入草稿时，不自动重发。
      if (!error.value || input.value.trim()) {
        ElMessage({ message: "已跳过自动重试：会话状态已变化", duration: 1600, grouping: true });
        return;
      }
      notify("定时重试开始");
      void retryLast();
    }, minutes * 60 * 1000);
    scheduledRetry.value = { threadId, at: Date.now() + minutes * 60 * 1000, timer };
  }

  // 取消待执行的定时重试（发新消息或再次手动重试时调用）。
  function cancelScheduledRetry() {
    if (!scheduledRetry.value) return;
    clearTimeout(scheduledRetry.value.timer);
    scheduledRetry.value = null;
  }

  // 队列暂停后手动恢复：取出队首草稿继续执行，并清掉触发恢复前的错误条。
  async function resumeQueue() {
    const target = thread.value;
    if (isThreadLoading(target.id) || !target.queued.length) return;
    // 队列插件关闭时禁止通过残留队列继续发送。
    if (!pluginEnabled("queue")) { notify("消息队列插件已关闭，请先启用插件"); return; }
    // 与 executeDraft 同一守卫前移到取出之前：工作流运行中恢复会把草稿移出队列又静默丢弃。
    if (target.workflow?.status === "running") { error.value = "请先在 AI 协作页面停止工作流"; return; }
    error.value = "";
    const draft = target.queued.shift();
    if (!draft) return;
    await executeDraft(target, draft);
  }

  // 将压缩结果写回发起请求的会话并更新压缩后的上下文估算；auto 用于自动压缩（不依赖当前选中会话）。
  function compactThread(targetThread?: Thread, options?: { auto?: boolean }): Promise<boolean> {
    const target = targetThread || thread.value;
    const existing = compactInFlight.get(target.id);
    if (existing) return existing;
    if (!options?.auto && isThreadLoading(target.id)) {
      notify("请等待当前回复结束后再压缩");
      return Promise.resolve(false);
    }
    const history = historyPayload(target);
    if (!history.length) {
      if (!options?.auto) notify("没有可压缩的内容");
      return Promise.resolve(false);
    }
    const lastItem = target.items[target.items.length - 1];
    const previousSummary = target.compactedSummary;
    const previousTokens = contextTokensForThread(target);
    const task = (async (): Promise<boolean> => {
      compactingByThread.value = { ...compactingByThread.value, [target.id]: true };
      try {
        const response = await fetch(`${apiBaseUrl}/api/chat/compact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey: apiKey.value.trim(), baseUrl: baseUrl.value.trim(), model: model.value.trim(), history: previousSummary ? [{ role: "system", content: previousSummary }, ...history] : history }),
        });
        const data = (await response.json()) as { summary?: string; usage?: TokenUsage; error?: string };
        if (!response.ok) throw new Error(maskSensitiveText(data.error || "压缩失败"));
        if (!data.summary?.trim()) throw new Error("压缩未返回有效摘要");
        // 消息已撤销或其他压缩已完成时丢弃过期结果；新消息保持在摘要边界之后。
        if (!target.items.includes(lastItem) || target.compactedSummary !== previousSummary) return false;
        // 压缩摘要由模型生成，写入上下文与卡片前统一过滤。
        const summary = maskSensitiveText(data.summary);
        target.compactedSummary = summary;
        const boundary = target.items.indexOf(lastItem) + 1;
        target.items.splice(boundary, 0, createItem({ role: "system", kind: "compact", text: summary }));
        const summaryOutput = normalizeTokenUsage(data.usage)?.output || 0;
        const nextTokens = estimateCompactedContextTokens(summary, summaryOutput, previousTokens);
        contextByThread.value = { ...contextByThread.value, [target.id]: nextTokens };
        touch(target);
        if (options?.auto && target.id === thread.value.id) notify("上下文已自动压缩");
        return true;
      } catch (compactError) {
        const message = maskSensitiveText(compactError instanceof Error ? compactError.message : "压缩失败");
        if (options?.auto) {
          if (target.id === thread.value.id) notify(`自动压缩上下文失败：${message}`);
        } else if (target.id === thread.value.id) {
          error.value = message;
        } else {
          notify(`压缩上下文失败：${message}`);
        }
        return false;
      } finally {
        const next = { ...compactingByThread.value };
        delete next[target.id];
        compactingByThread.value = next;
      }
    })();
    compactInFlight.set(target.id, task);
    void task.finally(() => {
      if (compactInFlight.get(target.id) === task) compactInFlight.delete(target.id);
    });
    return task;
  }

  // 生成当前会话的深度链接地址：桌面端使用自定义协议，网页端使用当前地址的哈希路由。
  function deepLinkUrlForToken(token: string) {
    const scheme = window.chatDeepLink?.scheme;
    if (scheme) return buildDeepLinkUrl(token, scheme);
    return buildWebDeepLinkUrl(token, window.location.origin, window.location.pathname);
  }

  // 复制指定会话的深度链接；内容过长时自动精简过程记录，仍超限则提示改用导出备份。
  async function copyThreadDeepLink(id = thread.value.id) {
    const target = threads.value.find((item) => item.id === id);
    if (!target) {
      notify("会话不存在");
      return;
    }
    const encoded = await encodeThreadDeepLink(target);
    if (!encoded) {
      notify("会话内容过长，无法生成深度链接；请改用导出会话备份");
      return;
    }
    const url = deepLinkUrlForToken(encoded.token);
    if (url.length > DEEP_LINK_MAX_LINK_LENGTH) {
      notify("会话内容过长，无法生成深度链接；请改用导出会话备份");
      return;
    }
    const copied = await writeClipboardText(url);
    if (!copied) {
      notify("复制深度链接失败，请检查剪贴板权限");
      return;
    }
    notify(encoded.mode === "compact" ? "已复制深度链接（已精简过程记录以控制长度）" : "已复制深度链接，可在其他窗口或设备打开继续任务");
  }

  // 打开深度链接：本地已有同 id 会话时直接选中，否则导入快照并切换到新会话准备继续任务。
  async function openDeepLink(raw: string): Promise<boolean> {
    const decoded = await decodeDeepLink(raw);
    if (!decoded) {
      notify("无法打开深度链接：链接无效或已损坏");
      return false;
    }
    const existing = threads.value.find((item) => item.id === decoded.thread.id);
    if (existing) {
      captureDraft();
      const wasArchived = existing.archived;
      existing.archived = false;
      activeId.value = existing.id;
      error.value = "";
      projectContextId.value = existing.projectId || "";
      persistProjects();
      restoreDraft(existing.id);
      if (wasArchived) persistThreads(existing.id);
      focusComposer();
      notify(decoded.compacted ? "已打开深度链接会话（链接快照已精简）" : "已打开深度链接会话");
      return true;
    }
    const entry = normalizeRestoredThread(decoded.thread);
    if (threads.value.some((item) => item.id === entry.id)) entry.id = createId();
    entry.archived = false;
    entry.pinned = false;
    entry.temporary = false;
    entry.deletedAt = undefined;
    entry.goal = "";
    entry.goalRounds = 0;
    entry.queued = [];
    entry.historyWindow = undefined;
    // 项目只在本机存在时保留，避免未知项目导致会话在侧栏不可见。
    entry.projectId = entry.projectId && projects.value.some((project) => project.id === entry.projectId) ? entry.projectId : undefined;
    entry.updatedAt = Date.now();
    interruptWorkflow(entry, "深度链接导入的会话已中断遗留运行");
    captureDraft();
    threads.value.unshift(entry);
    activeId.value = entry.id;
    error.value = "";
    projectContextId.value = entry.projectId || "";
    persistProjects();
    restoreDraft(entry.id);
    persistThreads(entry.id);
    focusComposer();
    notify(decoded.compacted ? "已从深度链接导入精简会话，可继续任务" : "已从深度链接导入会话，可继续任务");
    return true;
  }

  async function copyLast(kind: "full" | "code" = "full") {
    const last = [...thread.value.items].reverse().find((item) => item.role === "assistant" && item.kind === "message");
    if (!last) return notify("没有可复制的回复");
    const blocks = parseCodeBlocks(last.text);
    const text = kind === "code" && blocks[0] ? blocks[0].code : last.text;
    await navigator.clipboard.writeText(text);
    notify("已复制");
  }

  async function sendPrompt(text: string) {
    input.value = text;
    await sendMessage();
  }

  function setMode(mode: ChatMode) {
    thread.value.mode = mode;
    persistThreads();
  }

  function setPermission(mode: PermissionMode) {
    permission.value = mode;
    persistPrefs();
  }

  // 切换提交信息 AI 署名剥离；改动即时生效并持久化。
  function setStripAgentCredits(value?: boolean) {
    stripAgentCredits.value = value ?? !stripAgentCredits.value;
    persistPrefs();
  }

  function setPersonality(value: Personality) {
    personality.value = value;
    persistPrefs();
  }

  function setEffort(value: ReasoningEffort) {
    effort.value = value;
    persistPrefs();
  }

  function setFast(value?: boolean) {
    fast.value = value ?? !fast.value;
    persistPrefs();
    notify(fast.value ? "已开启快速档" : "已关闭快速档");
  }

  function setDispatchMode(value?: boolean) {
    dispatchMode.value = value ?? !dispatchMode.value;
    persistPrefs();
    notify(dispatchMode.value ? "已开启自动分派：有多部分独立工作时会拆分子任务并行协作" : "已关闭分派");
  }

  function setGoal(value: string) {
    thread.value.goal = value.trim();
    thread.value.goalRounds = 0;
    persistThreads();
    notify(thread.value.goal ? `目标已设置，将自主推进直到完成（上限 ${GOAL_MAX_ROUNDS} 轮）；停止或发送消息可随时接管` : "已清除目标");
  }

  // 切换配色模式：system 跟随系统，light/dark 显式固定并立即持久化。
  function setColorMode(value: ThemeMode) {
    if (value !== "system" && value !== "light" && value !== "dark") return;
    if (colorMode.value === value) return;
    colorMode.value = value;
    persistPrefs();
  }

  // 选择主题配色方案，id 不存在时回退到默认主题。
  function setColorTheme(id: string) {
    const next = resolveThemeId(id, customThemes.value);
    if (next === colorThemeId.value) return;
    colorThemeId.value = next;
    persistPrefs();
    notify(`已切换主题：${activeColorTheme.value.name}`);
  }

  // 新建或更新自定义主题：名称去重并清洗颜色，保存后立即应用。
  function saveColorTheme(input: ColorTheme): ColorTheme | null {
    if (!input || typeof input.name !== "string" || !input.name.trim()) {
      notify("请输入主题名称");
      return null;
    }
    if (PRESET_THEMES.some((item) => item.id === input.id)) {
      notify("内置主题不可直接修改，请复制后编辑");
      return null;
    }
    const normalized = normalizeThemeDraft(input, customThemes.value);
    const exists = customThemes.value.some((item) => item.id === normalized.id);
    customThemes.value = exists
      ? customThemes.value.map((item) => item.id === normalized.id ? normalized : item)
      : [...customThemes.value, normalized];
    colorThemeId.value = normalized.id;
    persistPrefs();
    notify(exists ? `已更新主题「${normalized.name}」` : `已创建主题「${normalized.name}」`);
    return normalized;
  }

  // 复制任意主题为新的自定义主题并切换到副本，便于继续调整。
  function duplicateColorTheme(id: string): ColorTheme | null {
    const source = colorThemes.value.find((item) => item.id === id);
    if (!source) return null;
    const copy = createCustomThemeCopy(source, customThemes.value);
    customThemes.value = [...customThemes.value, copy];
    colorThemeId.value = copy.id;
    persistPrefs();
    notify(`已添加配色「${copy.name}」`);
    return copy;
  }

  // 删除自定义主题；删除当前主题时切回默认主题，内置主题不可删除。
  function deleteColorTheme(id: string): boolean {
    const target = customThemes.value.find((item) => item.id === id);
    if (!target) return false;
    customThemes.value = customThemes.value.filter((item) => item.id !== id);
    if (colorThemeId.value === id) colorThemeId.value = DEFAULT_THEME_ID;
    persistPrefs();
    notify(`已删除主题「${target.name}」`);
    return true;
  }

  // 兼容旧浅/深色切换入口：显式指定时固定对应模式，否则在浅深之间切换。
  function setTheme(value?: "light" | "dark") {
    if (value === "light" || value === "dark") {
      setColorMode(value);
      return;
    }
    setColorMode(resolvedScheme.value === "light" ? "dark" : "light");
  }

  // 展开指定右侧栏工具页；仅任务工具展开状态写入偏好，其余工具保持会话内状态。
  function openRightSidebarTool(tool: RightSidebarTool | null) {
    if (rightSidebarTool.value === tool) return;
    const wasTasks = rightSidebarTool.value === "tasks";
    rightSidebarTool.value = tool;
    if (wasTasks || tool === "tasks") persistPrefs();
  }

  // 收起右侧栏面板：只隐藏工具界面，保留终端会话与浏览器标签页。
  function closeRightSidebar() {
    openRightSidebarTool(null);
  }

  // 切换任务详情工具页：当前显示任务时收起，显示其他工具或收起时切到任务。
  function toggleInspector() {
    openRightSidebarTool(inspectorOpen.value ? null : "tasks");
  }

  function togglePalette(open?: boolean) {
    paletteOpen.value = open ?? !paletteOpen.value;
    if (!paletteOpen.value) paletteQuery.value = "";
  }

  // 切换内置终端工具页：关闭只收起当前终端，不影响其他工具页。
  function toggleTerminal(open?: boolean) {
    const next = open ?? !terminalOpen.value;
    if (next) openRightSidebarTool("terminal");
    else if (terminalOpen.value) openRightSidebarTool(null);
  }

  // 根据活动标签页状态记录浏览历史：进入新地址或加载完成时记录，标题变化时只更新标题。
  function trackBrowserHistory(state: BrowserPanelState) {
    const active = state.tabs.find((tab) => tab.id === state.activeTabId);
    if (!active?.url) {
      lastBrowserHistoryUrl = "";
      lastBrowserHistoryLoading = false;
      return;
    }
    const url = normalizeHttpUrl(active.url);
    if (!url) return;
    if (active.loading) {
      lastBrowserHistoryLoading = true;
      return;
    }
    if (active.error) {
      lastBrowserHistoryLoading = false;
      return;
    }
    const wasLoading = lastBrowserHistoryLoading;
    lastBrowserHistoryLoading = false;
    if (url !== lastBrowserHistoryUrl || wasLoading) {
      browserHistory.value = recordBrowserHistory(browserHistory.value, { url, title: active.title });
      writeJson(BROWSER_HISTORY_KEY, browserHistory.value);
      lastBrowserHistoryUrl = url;
      return;
    }
    const updated = updateBrowserHistoryTitle(browserHistory.value, url, active.title);
    if (updated !== browserHistory.value) {
      browserHistory.value = updated;
      writeJson(BROWSER_HISTORY_KEY, updated);
    }
  }

  // 合并主进程推送的浏览器完整状态，并同步标签页、地址与历史记录。
  function applyBrowserState(next: Partial<BrowserPanelState>) {
    browserState.value = normalizeBrowserPanelState(next);
    trackBrowserHistory(browserState.value);
  }

  // 订阅主进程浏览器事件：工具操作自动切到浏览器工具，快捷键聚焦地址栏，页面关闭时同步收起。
  function attachBrowserPanelEvents() {
    if (typeof window === "undefined" || browserEventCleanup) return;
    const bridge = window.chatDesktop;
    if (!bridge?.onBrowserEvent) return;
    browserEventCleanup = bridge.onBrowserEvent((event) => {
      if (!event || typeof event !== "object") return;
      if (event.type === "closed") {
        if (browserPanelOpen.value) openRightSidebarTool(null);
        browserState.value = createEmptyBrowserPanelState();
        lastBrowserHistoryUrl = "";
        lastBrowserHistoryLoading = false;
        return;
      }
      if (event.type === "command") {
        if (event.command === "focus-address") {
          openRightSidebarTool("browser");
          browserFocusAddress.value += 1;
        } else if (event.command === "toggle-tasks") {
          toggleInspector();
        } else if (event.command === "toggle-terminal") {
          toggleTerminal();
        }
        return;
      }
      if (event.type && event.type !== "state") return;
      applyBrowserState(event);
      if (event.open === true) openRightSidebarTool("browser");
    });
  }

  // 打开内置浏览器工具页：桌面桥可用时同步当前标签页状态，失败则回退为收起状态。
  async function openBrowserPanel(url?: string): Promise<boolean> {
    const bridge = window.chatDesktop;
    if (!bridge?.openBrowser) return false;
    openRightSidebarTool("browser");
    try {
      const state = await bridge.openBrowser(url);
      if (state) applyBrowserState(state);
      return true;
    } catch (error) {
      if (browserPanelOpen.value) openRightSidebarTool(null);
      throw error;
    }
  }

  // 收起内置浏览器工具页：只移除原生页面视图，保留标签页供后续工具调用继续使用。
  function closeBrowserPanel() {
    if (browserPanelOpen.value) openRightSidebarTool(null);
  }

  // 顶栏按钮切换内置浏览器工具页，网页端给出桌面版不可用提示。
  async function toggleBrowserPanel() {
    if (browserPanelOpen.value) {
      closeBrowserPanel();
      return;
    }
    try {
      const opened = await openBrowserPanel();
      if (!opened) notify("内置浏览器在桌面版可用");
    } catch {
      notify("内置浏览器打开失败");
    }
  }

  // 顶栏入口切换右侧工具栏：任意工具页展开时收起，关闭状态下默认打开内置浏览器工具页。
  async function toggleRightSidebar() {
    if (rightSidebarOpen.value) {
      closeRightSidebar();
      return;
    }
    await toggleBrowserPanel();
  }

  // 在活动标签页打开地址栏解析出的网页，失败时给出错误提示并保持当前页面。
  async function navigateBrowser(url: string): Promise<boolean> {
    const bridge = window.chatDesktop;
    if (!bridge?.navigateBrowser) {
      notify("内置浏览器在桌面版可用");
      return false;
    }
    try {
      const state = await bridge.navigateBrowser(url);
      if (state) applyBrowserState(state);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "无法打开页面");
      return false;
    }
  }

  // 新建浏览器标签页并可立即加载指定地址；失败时保留已有标签页。
  async function newBrowserTab(url?: string): Promise<boolean> {
    const bridge = window.chatDesktop;
    if (!bridge?.newBrowserTab) {
      notify("内置浏览器在桌面版可用");
      return false;
    }
    openRightSidebarTool("browser");
    try {
      const state = await bridge.newBrowserTab(url);
      if (state) applyBrowserState(state);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "新建标签页失败");
      return false;
    }
  }

  // 激活指定标签页并同步界面。
  async function activateBrowserTab(tabId: number): Promise<boolean> {
    const bridge = window.chatDesktop;
    if (!bridge?.activateBrowserTab) return false;
    try {
      const state = await bridge.activateBrowserTab(tabId);
      if (state) applyBrowserState(state);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "切换标签页失败");
      return false;
    }
  }

  // 关闭指定标签页，缺省关闭当前活动标签页。
  async function closeBrowserTab(tabId?: number): Promise<boolean> {
    const bridge = window.chatDesktop;
    if (!bridge?.closeBrowserTab) return false;
    try {
      const state = await bridge.closeBrowserTab(tabId ?? null);
      if (state) applyBrowserState(state);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "关闭标签页失败");
      return false;
    }
  }

  // 活动标签页后退一步并同步界面状态。
  async function goBackBrowserPanel(): Promise<void> {
    const bridge = window.chatDesktop;
    if (!bridge?.goBackBrowser) return;
    try {
      const state = await bridge.goBackBrowser();
      if (state) applyBrowserState(state);
    } catch (error) {
      notify(error instanceof Error ? error.message : "无法后退");
    }
  }

  // 活动标签页前进一步并同步界面状态。
  async function goForwardBrowserPanel(): Promise<void> {
    const bridge = window.chatDesktop;
    if (!bridge?.goForwardBrowser) return;
    try {
      const state = await bridge.goForwardBrowser();
      if (state) applyBrowserState(state);
    } catch (error) {
      notify(error instanceof Error ? error.message : "无法前进");
    }
  }

  // 停止活动标签页加载并同步最新状态。
  async function stopBrowserPanel(): Promise<void> {
    const bridge = window.chatDesktop;
    if (!bridge?.stopBrowser) return;
    try {
      const state = await bridge.stopBrowser();
      if (state) applyBrowserState(state);
    } catch (error) {
      notify(error instanceof Error ? error.message : "停止加载失败");
    }
  }

  // 使用系统默认浏览器打开当前网页。
  async function openExternalBrowser(url: string): Promise<void> {
    const bridge = window.chatDesktop;
    if (!bridge?.openExternalBrowser) {
      notify("当前环境不支持外部打开");
      return;
    }
    try {
      await bridge.openExternalBrowser(url);
    } catch (error) {
      notify(error instanceof Error ? error.message : "外部打开失败");
    }
  }

  // 刷新当前内置浏览器页面并同步最新加载状态。
  async function reloadBrowserPanel() {
    const bridge = window.chatDesktop;
    if (!bridge?.reloadBrowser) return;
    try {
      const state = await bridge.reloadBrowser();
      if (state) applyBrowserState(state);
    } catch (error) {
      notify(error instanceof Error ? error.message : "刷新内置浏览器失败");
    }
  }

  // 面板重新挂载时从主进程读取完整状态，避免界面标签页与原生页面不一致。
  async function syncBrowserPanelState() {
    const bridge = window.chatDesktop;
    if (!bridge?.getBrowserState) return;
    try {
      const state = await bridge.getBrowserState();
      if (state) applyBrowserState(state);
    } catch {
      // 主进程尚未创建页面或窗口正在关闭时保持当前状态即可。
    }
  }

  // 收藏或取消收藏当前网页；未传地址时使用活动标签页地址。
  function toggleBrowserBookmark(url?: string, title?: string): boolean {
    const target = normalizeHttpUrl(url || activeBrowserTab.value?.url || "");
    if (!target) return false;
    browserBookmarks.value = toggleBrowserBookmarkEntry(browserBookmarks.value, {
      url: target,
      title: title || activeBrowserTab.value?.title || "",
    });
    writeJson(BROWSER_BOOKMARKS_KEY, browserBookmarks.value);
    return true;
  }

  // 移除指定地址的书签并写回缓存。
  function removeBrowserBookmark(url: string) {
    browserBookmarks.value = removeBrowserBookmarkEntry(browserBookmarks.value, url);
    writeJson(BROWSER_BOOKMARKS_KEY, browserBookmarks.value);
  }

  // 清空浏览历史并重置最近访问跟踪状态。
  function clearBrowserHistory() {
    browserHistory.value = [];
    lastBrowserHistoryUrl = "";
    lastBrowserHistoryLoading = false;
    writeJson(BROWSER_HISTORY_KEY, []);
  }

  function setVim(value?: boolean) {
    vimMode.value = value ?? !vimMode.value;
    vimInsert.value = !vimMode.value;
    persistPrefs();
    notify(vimMode.value ? "Vim 模式已开启，Esc 进入 Normal" : "Vim 模式已关闭");
  }

  function openModelSettings() {
    dialog.value = null;
    if (window.location.hash !== "#/model") window.location.hash = "#/model";
  }

  function openDialog(name: string | null) {
    if (name === "credentials") {
      openModelSettings();
      return;
    }
    if (name === "find") {
      if (!pluginEnabled("find")) {
        notify("查找插件已关闭，请在插件页启用后再使用查找");
        return;
      }
      if (window.location.hash !== "#/chat") window.location.hash = "#/chat";
    }
    dialog.value = name;
  }

  function addSkill(skill: SkillRecord) {
    customSkills.value = [...customSkills.value.filter((item) => item.name !== skill.name), skill];
    writeJson(SKILL_KEY, customSkills.value);
  }

  function removeSkill(name: string) {
    customSkills.value = customSkills.value.filter((item) => item.name !== name);
    writeJson(SKILL_KEY, customSkills.value);
  }

  function togglePin(id = thread.value.id) {
    const item = threads.value.find((entry) => entry.id === id);
    if (!item) return;
    item.pinned = !item.pinned;
    persistThreads();
    notify(item.pinned ? "已置顶" : "已取消置顶");
  }

  function setDensity(value?: UiDensity) {
    density.value = value || (density.value === "compact" ? "comfortable" : "compact");
    persistPrefs();
  }

  // 设置会话栏宽度；拖拽过程暂缓写入偏好，松手后再统一保存。
  function setSidebarWidth(value: number, persist = true) {
    sidebarWidth.value = normalizeSidebarWidth(value);
    if (persist) persistPrefs();
  }

  // 恢复默认会话栏宽度并保存偏好。
  function resetSidebarWidth() {
    sidebarWidth.value = SIDEBAR_DEFAULT_WIDTH;
    persistPrefs();
  }

  // 折叠或展开左侧会话栏并保存偏好。
  function toggleSidebar(value?: boolean) {
    sidebarCollapsed.value = value ?? !sidebarCollapsed.value;
    persistPrefs();
  }

  function setSendWithEnter(value?: boolean) {
    sendWithEnter.value = value ?? !sendWithEnter.value;
    persistPrefs();
  }

  function setAutoCompact(value?: boolean) {
    autoCompact.value = value ?? !autoCompact.value;
    persistPrefs();
    notify(autoCompact.value ? "上下文达到 85% 时会自动压缩历史" : "已关闭自动压缩");
  }

  // 开关任务完成后的下一步提示；关闭后输入框不再显示建议文案，也不再响应 Tab 快捷填入。
  function setNextSteps(value?: boolean) {
    nextSteps.value = value ?? !nextSteps.value;
    persistPrefs();
    notify(nextSteps.value ? "已开启下一步提示，按 Tab 可快捷填入输入框" : "已关闭下一步提示");
  }

  // Tab 快捷填入/轮换下一步建议：仅当输入框为空或当前内容正是某条建议时接管，保留自定义草稿。
  function applyNextStepSuggestion(direction: 1 | -1 = 1): boolean {
    const suggestions = nextStepSuggestions.value;
    if (!suggestions.length) return false;
    const current = input.value.trim();
    let index = suggestions.findIndex((item) => item.prompt.trim() === current);
    if (current && index < 0) return false;
    if (index < 0) {
      if (direction > 0) {
        const primary = pickPrimaryNextStep(suggestions);
        index = primary ? suggestions.indexOf(primary) : 0;
      } else {
        index = suggestions.length - 1;
      }
    } else {
      index = (index + direction + suggestions.length) % suggestions.length;
    }
    const prompt = suggestions[index].prompt;
    input.value = prompt;
    focusComposer();
    void nextTick(() => {
      const el = document.querySelector<HTMLTextAreaElement>(".composer-input");
      el?.focus();
      el?.setSelectionRange(prompt.length, prompt.length);
    });
    return true;
  }

  async function setNotifyOnDone(value?: boolean) {
    notifyOnDone.value = value ?? !notifyOnDone.value;
    if (notifyOnDone.value && typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        /* ignore */
      }
    }
    persistPrefs();
    notify(notifyOnDone.value ? "后台完成时会提醒" : "已关闭完成提醒");
  }

  function exportThread(kind: "markdown" | "json" = "markdown") {
    const current = thread.value;
    const stamp = new Date().toISOString().slice(0, 10);
    const name = safeFileName(current.title);
    if (kind === "json") {
      downloadBlob(`${name}-${stamp}.json`, JSON.stringify({ thread: current }, null, 2), "application/json");
    } else {
      downloadBlob(`${name}-${stamp}.md`, threadToMarkdown(current), "text/markdown;charset=utf-8");
    }
    notify(kind === "json" ? "已导出 JSON" : "已导出 Markdown");
  }

  function exportBackup() {
    downloadBlob(
      `workbench-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify({
        threads: threads.value,
        customSkills: customSkills.value,
        promptHistory: promptHistory.value,
        prefs: {
          provider: provider.value,
          baseUrl: baseUrl.value,
          model: lastModel.value,
          effort: effort.value,
          personality: personality.value,
          permission: permission.value,
          stripAgentCredits: stripAgentCredits.value,
          fast: fast.value,
          theme: resolvedScheme.value,
          colorMode: colorMode.value,
          colorThemeId: colorThemeId.value,
          customThemes: customThemes.value,
          vimMode: vimMode.value,
          density: density.value,
          sendWithEnter: sendWithEnter.value,
        },
      }, null, 2),
      "application/json",
    );
    notify("已导出全部会话");
  }

  function importBackup(payload: { threads?: Thread[]; customSkills?: SkillRecord[] }) {
    const incoming = Array.isArray(payload.threads) ? payload.threads : [];
    if (!incoming.length) {
      notify("备份里没有会话");
      return;
    }
    const byId = new Map(threads.value.map((item) => [item.id, item]));
    for (const item of incoming) {
      if (!item?.id) continue;
      // 备份文件可能来自旧版本或手动编辑，导入前归一化并剔除运行期残留（如回收站标记）。
      const normalized = normalizeRestoredThread(item);
      // 备份可能导出自运行中的工作流：导入即中断，避免留下无法停止的僵尸运行状态锁死会话。
      interruptWorkflow(normalized, "导入的会话已中断遗留运行；请在协作页面重新运行");
      byId.set(normalized.id, normalized);
    }
    threads.value = [...byId.values()].sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0));
    if (payload.customSkills?.length) {
      const skills = new Map(customSkills.value.map((item) => [item.name, item]));
      for (const skill of payload.customSkills) skills.set(skill.name, skill);
      customSkills.value = [...skills.values()];
      writeJson(SKILL_KEY, customSkills.value);
    }
    persistThreads();
    notify(`已导入 ${incoming.length} 个会话`);
  }

  async function importBackupFile(file: File) {
    try {
      const payload = JSON.parse(await file.text()) as { threads?: Thread[]; thread?: Thread; customSkills?: SkillRecord[] };
      const threadsPayload = payload.threads || (payload.thread ? [payload.thread] : []);
      importBackup({ threads: threadsPayload, customSkills: payload.customSkills });
    } catch {
      notify("无法读取备份文件");
    }
  }

  // ---------- 生成数据清理 ----------
  // 清理动作完成后显式落盘，让设置页在显示成功前拿到真实写入结果。
  async function flushCleanupCache() {
    await getChatCache().flush();
  }

  // 永久移除指定会话及其草稿、运行态与按会话用量索引；不进入最近删除。
  function dropThreadsPermanently(ids: Set<string>) {
    const targets = threads.value.filter((item) => ids.has(item.id));
    if (!targets.length) return 0;
    threads.value = threads.value.filter((item) => !ids.has(item.id));
    const nextDrafts = { ...drafts.value };
    const nextUsage = { ...usageByThread.value };
    const nextContext = { ...contextByThread.value };
    const nextStarted = { ...turnStartedAtById.value };
    const nextProgress = { ...turnProgressByThread.value };
    for (const id of ids) {
      delete nextDrafts[id];
      delete nextUsage[id];
      delete nextContext[id];
      delete nextStarted[id];
      delete nextProgress[id];
    }
    drafts.value = nextDrafts;
    usageByThread.value = nextUsage;
    contextByThread.value = nextContext;
    turnStartedAtById.value = nextStarted;
    turnProgressByThread.value = nextProgress;
    if (!threads.value.length) threads.value = [emptyThread()];
    if (ids.has(activeId.value) || !threads.value.some((item) => item.id === activeId.value)) {
      activeId.value = threads.value.find((item) => !item.archived && !item.temporary)?.id || threads.value[0].id;
      error.value = "";
      restoreDraft(activeId.value);
    }
    persistDrafts();
    persistThreads();
    return targets.length;
  }

  // 永久删除前检查目标是否正在生成或运行工作流，避免中断执行中的任务。
  function runningPermanentTarget(ids: Set<string>) {
    return threads.value.find((item) => ids.has(item.id) && (isThreadLoading(item.id) || item.workflow?.status === "running"));
  }

  // 永久删除单个已归档聊天：仅允许处理已归档且空闲的会话，不进入回收站。
  async function deleteArchivedThread(id: string) {
    captureDraft();
    const target = threads.value.find((item) => item.id === id && item.archived);
    if (!target) return false;
    if (isThreadLoading(target.id) || target.workflow?.status === "running") throw new Error("该已归档聊天正在运行，请先停止后再删除");
    dropThreadsPermanently(new Set([id]));
    await flushCleanupCache();
    return true;
  }

  // 永久删除选中的旧聊天：运行中的会话直接拒绝，成功后刷新缓存磁盘文件。
  async function deleteConversationsPermanently(ids: string[]) {
    const unique = [...new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0))];
    if (!unique.length) return 0;
    captureDraft();
    const selected = new Set(unique);
    const blocked = runningPermanentTarget(selected);
    if (blocked) throw new Error(`会话「${blocked.title || "未命名会话"}」正在运行，请先停止后再删除`);
    const removed = dropThreadsPermanently(selected);
    if (removed) await flushCleanupCache();
    return removed;
  }

  // 清理普通会话或工作流运行记录：删除对应会话及草稿/用量，保留另一类会话与临时聊天。
  async function clearThreadsByKind(kind: "threads" | "workflowThreads") {
    captureDraft();
    const isTarget = (item: Thread) => kind === "workflowThreads" ? Boolean(item.workflow) : isOrdinaryConversation(item);
    const targets = threads.value.filter(isTarget);
    if (!targets.length) return 0;
    const blocked = targets.some((item) => isThreadLoading(item.id) || item.workflow?.status === "running");
    if (blocked) {
      throw new Error(kind === "workflowThreads" ? "有工作流正在运行，请先停止后再清理工作流运行记录" : "有会话正在生成，请先停止后再清理普通会话记录");
    }
    const removedIds = new Set(targets.map((item) => item.id));
    const activeRemoved = removedIds.has(activeId.value);
    threads.value = threads.value.filter((item) => !isTarget(item));
    const nextDrafts = { ...drafts.value };
    const nextUsage = { ...usageByThread.value };
    const nextContext = { ...contextByThread.value };
    const nextStarted = { ...turnStartedAtById.value };
    const nextProgress = { ...turnProgressByThread.value };
    for (const id of removedIds) {
      delete nextDrafts[id];
      delete nextUsage[id];
      delete nextContext[id];
      delete nextStarted[id];
      delete nextProgress[id];
    }
    drafts.value = nextDrafts;
    usageByThread.value = nextUsage;
    contextByThread.value = nextContext;
    turnStartedAtById.value = nextStarted;
    turnProgressByThread.value = nextProgress;
    if (!threads.value.length) threads.value = [emptyThread()];
    if (activeRemoved) {
      activeId.value = threads.value.find((item) => !item.archived && !item.temporary)?.id || threads.value[0].id;
      error.value = "";
      restoreDraft(activeId.value);
    }
    persistDrafts();
    persistThreads();
    await flushCleanupCache();
    return removedIds.size;
  }

  // 清空最近删除（回收站）记录并立即刷新界面镜像。
  async function clearTrashData() {
    const removed = getChatCache().clearTrash();
    refreshDeletedThreads();
    await flushCleanupCache();
    return removed;
  }

  // 清空所有会话草稿，包括当前输入框文字、待发送附件和隐藏的待发送队列；恢复过程屏蔽草稿监听避免立刻写回。
  async function clearDraftData() {
    const count = Object.keys(drafts.value).length;
    let queuedCount = 0;
    const queuedChanged: string[] = [];
    for (const target of threads.value) {
      if (!target.queued.length) continue;
      queuedCount += target.queued.length;
      target.queued = [];
      queuedChanged.push(target.id);
    }
    restoringDraft = true;
    input.value = "";
    attachments.value = [];
    restoringDraft = false;
    drafts.value = {};
    persistDrafts();
    for (const id of queuedChanged) persistThreads(id);
    await flushCleanupCache();
    return count + queuedCount;
  }

  // 清空发送历史，不影响会话本身。
  async function clearPromptHistoryData() {
    const count = promptHistory.value.length;
    promptHistory.value = [];
    writeJson(HISTORY_KEY, promptHistory.value);
    await flushCleanupCache();
    return count;
  }

  // 中止进行中的自动记忆提取并清空长期记忆条目。
  async function clearMemoryData() {
    memoryAbort?.abort();
    const count = memories.value.length;
    memories.value = [];
    persistMemories();
    await flushCleanupCache();
    return count;
  }

  // 只清空用户创建的自定义技能，内置技能由代码提供不受影响。
  async function clearCustomSkillData() {
    const count = customSkills.value.length;
    customSkills.value = [];
    writeJson(SKILL_KEY, customSkills.value);
    await flushCleanupCache();
    return count;
  }

  // 清空项目分组与上下文，解除会话归属但不删除任何会话内容。
  async function clearProjectData() {
    captureDraft();
    const count = projects.value.length;
    let threadsChanged = false;
    for (const item of threads.value) {
      if (item.projectId !== undefined) {
        item.projectId = undefined;
        threadsChanged = true;
      }
    }
    projects.value = [];
    projectContextId.value = "";
    persistProjects();
    if (threadsChanged) persistThreads();
    await flushCleanupCache();
    return count;
  }

  // 清空按日用量与速度统计，不影响会话记录、最终设置或其他生成数据。
  async function clearUsageStatsData() {
    const count = Object.keys(usageStats.value).length;
    usageStats.value = {};
    writeJson(USAGE_STATS_KEY, {});
    await flushCleanupCache();
    return count;
  }

  function togglePlugin(name: string) {
    if (disabledPlugins.value.includes(name)) {
      disabledPlugins.value = disabledPlugins.value.filter((item) => item !== name);
      // 重新启用队列插件时恢复运行中回合的自动续发；空闲会话仍由用户手动开始发送。
      if (name === "queue") {
        for (const id of loadingIds.value) {
          const flags = runFlags.get(id);
          if (flags) flags.continueQueue = true;
        }
      }
    } else {
      disabledPlugins.value = [...disabledPlugins.value, name];
      // 关闭查找插件时收起正在显示的查找栏，避免重新启用后意外弹出。
      if (name === "find" && dialog.value === "find") dialog.value = null;
      // 关闭队列插件时暂停活动回合自动续发，并把已触发的立即发送草稿放回队首避免隐藏发送或丢失。
      if (name === "queue") {
        for (const [id, flags] of runFlags) {
          flags.continueQueue = false;
          if (!flags.guided) continue;
          const target = threads.value.find((item) => item.id === id);
          if (target) {
            target.queued.unshift(flags.guided);
            touch(target);
          }
          flags.guided = null;
        }
      }
    }
    writeJson(PLUGIN_KEY, disabledPlugins.value);
    remountPlugins();
  }

  const host: ChatHost = {
    newThread,
    forkThread,
    archiveThread,
    deleteThread,
    renameThread,
    compactThread: async () => { await compactThread(); },
    copyLast,
    undoLastTurn,
    retryLast,
    // host 是普通对象不会解包 ref，用 getter 每次取最新撤销条状态。
    get undoToast() {
      return undoToast.value;
    },
    undoLastAction,
    scheduleRetry,
    // 定时重试状态与取消：错误条上显示倒计时并提供手动取消入口。
    get scheduledRetry() {
      return scheduledRetry.value;
    },
    cancelScheduledRetry,
    resumeQueue,
    setMode,
    setPermission,
    setStripAgentCredits,
    setPersonality,
    setEffort,
    setFast,
    setGoal,
    setTheme,
    setVim,
    setAutoMemory,
    setAgentMode,
    openMemoryManager,
    addMemory: (content: string) => addMemory(content),
    openDialog,
    openModelSettings,
    focusThreadSearch: () => { focusThreadSearch.value += 1; },
    notify,
    sendPrompt,
    stopGeneration,
    sendNow,
    resumeGeneration,
    addSkill,
    removeSkill,
    togglePin,
    exportThread,
    workspace: workspace.value,
    workspaceStub,
    systemNote,
    approveLatest,
    showWorkspaceDiff,
  };

  function remountPlugins() {
    pluginFibers.forEach((fiber) => fiber.dispose());
    pluginFibers = [];
    if (!harness) return;
    for (const plugin of uiProfile) {
      if (!isElectron && plugin.desktopOnly) continue;
      if (disabledPlugins.value.includes(plugin.name) && !plugin.required) continue;
      pluginFibers.push(harness.plugin(plugin));
    }
  }

  // 初始化页面能力，恢复草稿并监听后续用户数据变化。
  function boot() {
    harness = createHarness();
    harness.provide("chat", host);
    harness.provide("commands", commands);
    remountPlugins();
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
      systemDark.value = systemThemeQuery.matches;
      if (typeof systemThemeQuery.addEventListener === "function") systemThemeQuery.addEventListener("change", onSystemThemeChange);
      else if (typeof systemThemeQuery.addListener === "function") systemThemeQuery.addListener(onSystemThemeChange);
    }
    persistPrefs();
    // 监听 AI 浏览器工具活动，驱动右侧面板自动展开并同步页面状态。
    attachBrowserPanelEvents();
    restoreDraft(activeId.value);
    // 刷新前因连接中断安排的续接在页面恢复后继续执行。
    restorePendingAutoResumes();
    // 同步捕获连接编辑，关闭前由缓存层合并写入，重启无需重新填写。
    watch([provider, baseUrl, apiKey, model], () => persistPrefs(), { flush: "sync" });
    // 初次创建的空会话也进入缓存，确保草稿始终有可恢复的所属会话。
    if (!getChatCache().readThreads().length) persistThreads();
    writeJson(ACTIVE_THREAD_KEY, activeId.value);
    // 当前会话变化时保存选择结果，重启后回到上次所在会话。
    watch(activeId, (id) => writeJson(ACTIVE_THREAD_KEY, id), { flush: "sync" });
    // 同步捕获输入和附件最新状态，磁盘写入由缓存层合并处理。
    watch([input, attachments], () => {
      if (!restoringDraft) captureDraft();
    }, { deep: true, flush: "sync" });
    if (typeof window !== "undefined" && !window.chatCache) {
      // 网页离开前补捕获输入；桌面由同步监听及退出前刷新负责，避免关闭放行后重复写入。
      window.addEventListener("beforeunload", () => captureDraft());
    }
    void loadHostPlugins();
    void refreshWorkspace();
  }

  boot();

  return {
    threads,
    activeId,
    thread,
    input,
    attachments,
    loading,
    error,
    notice,
    provider,
    baseUrl,
    apiKey,
    model,
    effort,
    personality,
    permission,
    stripAgentCredits,
    fast,
    dispatchMode,
    agentMode,
    featureToggles,
    setFeature,
    vimMode,
    vimInsert,
    theme,
    colorMode,
    colorThemeId,
    customThemes,
    colorThemes,
    activeColorTheme,
    resolvedScheme,
    inspectorOpen,
    rightSidebarTool,
    rightSidebarOpen,
    openRightSidebarTool,
    closeRightSidebar,
    sendWithEnter,
    density,
    sidebarWidth,
    sidebarCollapsed,
    setSidebarWidth,
    resetSidebarWidth,
    toggleSidebar,
    autoCompact,
    notifyOnDone,
    paletteOpen,
    paletteQuery,
    dialog,
    findQuery,
    findIndex,
    threadQuery,
    focusThreadSearch,
    composerFocus,
    drafts,
    usage,
    usageStats,
    hostPlugins,
    hostPluginsReady,
    disabledPlugins,
    pluginEnabled,
    customSkills,
    promptHistory,
    commands,
    workspace,
    submitDisabled,
    pausedTurn,
    canResume,
    visibleThreads,
    archivedThreads,
    contextWindow,
    contextTokens,
    contextUsed,
    contextRemaining,
    contextPercent,
    compacting,
    setContextWindow,
    canFetchModels,
    credentialsReady,
    dashboardGroups,
    latestPlan,
    latestTools,
    runningTool,
    activeTurnStartedAt,
    sessionActiveMs,
    turnProgressView,
    changedFiles,
    activeDispatch,
    threadActivity,
    slashQuery,
    slashOpen,
    mentionOpen,
    mentionQuery,
    skillOpen,
    skillQuery,
    addImages,
    addFiles,
    tryAttachLargePaste,
    removeImage,
    isThreadLoading,
    wasStoppedRecently,
    removeQueuedMessage,
    updateQueuedMessage,
    clearQueuedMessages,
    sendNow,
    resumeGeneration,
    stopGeneration,
    sendMessage,
    sendPrompt,
    newThread,
    newTemporaryThread,
    projects,
    projectContextId,
    tempThreads,
    createProject,
    renameProject,
    deleteProject,
    moveThread,
    setProjectContext,
    setItemFeedback,
    renameThreadById,
    memories,
    memoryManagerOpen,
    memoryDraft,
    memorySaveOpen,
    memoryExtracting,
    autoMemory,
    addMemory,
    updateMemory,
    removeMemory,
    openMemoryManager,
    setAutoMemory,
    customSensitiveWords,
    setCustomSensitiveWords,
    setAgentMode,
    forkThread,
    archiveThread,
    deleteThread,
    renameThread,
    selectThread,
    restoreThread,
    restoreDeletedThread,
    deletedThreads,
    refreshDeletedThreads,
    clearOrdinaryThreads: () => clearThreadsByKind("threads"),
    clearWorkflowThreads: () => clearThreadsByKind("workflowThreads"),
    deleteArchivedThread,
    deleteConversationsPermanently,
    clearTrashData,
    clearDraftData,
    clearPromptHistoryData,
    clearMemoryData,
    clearCustomSkillData,
    clearProjectData,
    clearUsageStatsData,
    undoLastTurn,
    retryLast,
    undoToast,
    undoLastAction,
    scheduleRetry,
    scheduledRetry,
    cancelScheduledRetry,
    resumeQueue,
    compactThread,
    copyLast,
    setMode,
    setPermission,
    setStripAgentCredits,
    setPersonality,
    setEffort,
    setFast,
    setDispatchMode,
    setGoal,
    setTheme,
    setColorMode,
    setColorTheme,
    saveColorTheme,
    duplicateColorTheme,
    deleteColorTheme,
    toggleInspector,
    togglePalette,
    toggleTerminal,
    terminalOpen,
    browserPanelOpen,
    browserState,
    activeBrowserTab,
    browserFocusAddress,
    browserHistory,
    browserBookmarks,
    openBrowserPanel,
    closeBrowserPanel,
    toggleBrowserPanel,
    toggleRightSidebar,
    navigateBrowser,
    newBrowserTab,
    activateBrowserTab,
    closeBrowserTab,
    goBackBrowserPanel,
    goForwardBrowserPanel,
    stopBrowserPanel,
    openExternalBrowser,
    reloadBrowserPanel,
    syncBrowserPanelState,
    toggleBrowserBookmark,
    removeBrowserBookmark,
    clearBrowserHistory,
    setVim,
    openDialog,
    openModelSettings,
    addSkill,
    removeSkill,
    togglePin,
    setDensity,
    setSendWithEnter,
    setAutoCompact,
    setNextSteps,
    setNotifyOnDone,
    nextSteps,
    nextStepSuggestions,
    applyNextStepSuggestion,
    exportThread,
    exportBackup,
    importBackup,
    importBackupFile,
    copyThreadDeepLink,
    openDeepLink,
    focusComposer,
    togglePlugin,
    loadHostPlugins,
    systemNote,
    notify,
    workspaceStub,
    workspaceFiles,
    refreshWorkspace,
    pickWorkspaceDirectory,
    revealWorkspaceFile,
    rollbackTurnDiff,
    approveTool,
    approveLatest,
    showWorkspaceDiff,
    persistPrefs,
    isElectron,
    uiPlugins: () => harness?.listPlugins() || [],
  };
});
