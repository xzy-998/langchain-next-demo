<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown, Brush, Check, Close, CopyDocument, Delete, EditPen, Moon, Plus, Search, Sunny } from "@element-plus/icons-vue";
import { useAutomationsStore } from "../../stores/automations";
import { useChatStore } from "../../stores/chat";
import { cacheDirectory, chooseCacheDirectory, setCacheDirectory, retryChatCache } from "../../lib/chat-cache";
import { cleanupBackendData, estimateJsonBytes, fetchBackendDataStorage, formatStorageBytes, isOrdinaryConversation, type BackendCleanupTarget, type BackendDataStorage } from "../../lib/data-cleanup";
import {
  buildStorageSegments,
  collectOldChats,
  computeDeviceStorageBreakdown,
  fetchWorktreeStorage,
  formatStorageTime,
  removeWorktrees,
  selectWorktreesBeyondKeep,
  type DeviceStorageBreakdown,
  type DeviceStorageWorktree,
  type DeviceStorageWorktrees,
  type OldChatCandidate,
} from "../../lib/device-storage";
import type { ChatMode, Personality, ReasoningEffort } from "../../lib/chat-types";
import { PERMISSION_LEVELS, confirmFullAccess, permissionLevelOf } from "../../lib/permission-levels";
import { DEFAULT_CUSTOM_SENSITIVE_WORDS, countBuiltinSensitiveWords } from "../../lib/sensitive-words";
import { downloadBlob } from "../../lib/workbench-helpers";
import { USAGE_STATS_RETENTION_DAYS, compareUsageDays, formatPercent, formatUsageDuration, localDateKey, previousLocalDateKey, recentUsageDays, summarizeUsageDay, type UsageDaySummary, type UsageMetricDelta } from "../../lib/usage-stats";
import {
  PRESET_THEMES,
  THEME_MODE_OPTIONS,
  createCustomThemeDraft,
  isHexColor,
  normalizeHex,
  themeCssVariables,
  type ColorTheme,
  type ThemeCoreKey,
  type ThemeMode,
  type ThemeScheme,
} from "../../lib/theme";

const chat = useChatStore();
const automations = useAutomationsStore();
const router = useRouter();
const backupInput = ref<HTMLInputElement>();
const directoryError = ref("");
const activeCategory = ref("ai");
const usageNow = ref(Date.now());
const searchQuery = ref("");
const apiBaseUrl = import.meta.env.DEV ? "Vite 代理 -> http://localhost:32000" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

const modeDescriptions: Record<ChatMode, string> = {
  agent: "调用工具、读写工作区文件，按需执行命令完成需求",
  chat: "只进行对话，不调用工具、不改动文件",
  plan: "先梳理执行步骤并给出计划，确认后再动手",
};
const usageRowLabels = ["用量统计", "今日缓存命中率", "平均回合耗时", "输出速度", "导出用量统计"];
const cleanupRowLabels = [
  "数据清理", "普通会话记录", "工作流运行记录", "最近删除（回收站）", "回收站", "会话草稿", "输入历史", "用量统计",
  "长期记忆", "自定义技能", "项目分组", "自动化任务配置", "自动化执行记录", "自动化通知", "审批白名单", "服务日志",
  "会话与记录", "个人数据", "运行数据",
];
const storageRowLabels = [
  "设备存储", "聊天存储空间占用明细", "聊天", "子智能体", "已归档聊天", "共享历史记录",
  "管理工作树", "工作树副本", "管理已归档的聊天", "清理旧聊天", "刷新统计", "各文件夹的存储用量",
];
const filterRowLabels = ["敏感词过滤", "自定义敏感词", "内置敏感词库"];
// 设置分组导航：每组含若干分类，分类下列出该区的设置项名称供搜索过滤。
const navGroups = computed(() => [
  {
    label: "智能",
    items: [
      { id: "ai", label: "AI 能力", rows: ["对话模式", "自动分派", "对话强度", "快速档", "回复语气", "智能体", "长期记忆", "上下文自动压缩", "完成通知", "下一步提示"] },
      { id: "agent", label: "工作区与权限", rows: ["执行权限", "剥离 AI 署名", "工作区目录"] },
      { id: "features", label: "功能开关", rows: ["技能"] },
      { id: "filter", label: "敏感词过滤", rows: filterRowLabels },
    ],
  },
  {
    label: "应用",
    items: [
      { id: "general", label: "常规", rows: ["模型连接", "快捷键", "命令面板"] },
      { id: "appearance", label: "外观与编辑", rows: ["配色模式", "主题", "创建主题", "添加主题", "发送键", "布局密度", "Vim 编辑"] },
    ],
  },
  {
    label: "数据",
    items: [
      { id: "data", label: "数据与隐私", rows: ["本地缓存目录", "更换数据目录", "导出全部会话", "导出当前会话", "导入备份"] },
      { id: "usage", label: "用量统计", rows: usageRowLabels },
      { id: "storage", label: "设备存储", rows: storageRowLabels },
      { id: "cleanup", label: "数据清理", rows: cleanupRowLabels },
    ],
  },
]);

const visibleGroups = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return navGroups.value;
  return navGroups.value
    .map((group) => (group.label.toLowerCase().includes(query)
      ? group
      : { ...group, items: group.items.filter((item) => item.rows.some((row) => row.toLowerCase().includes(query)) || item.label.toLowerCase().includes(query)) }))
    .filter((group) => group.items.length);
});

// 搜索命中所属分类或分组名称时，整组设置项一并展示，避免导航可见但内容区为空。
const rowScopeHints = computed(() => {
  const map = new Map<string, string[]>();
  for (const group of navGroups.value) {
    for (const item of group.items) {
      // 清理项有独立的关键词过滤（标签、说明、分组），不参与设置行所属分类映射，避免同名项串组。
      if (item.id === "cleanup") continue;
      for (const row of item.rows) map.set(row, [item.label, group.label]);
    }
  }
  return map;
});

function hit(label: string) {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return true;
  if (label.toLowerCase().includes(query)) return true;
  return (rowScopeHints.value.get(label) || []).some((scope) => scope.toLowerCase().includes(query));
}

// 区块级过滤：任一设置项命中即显示整块容器。
function hitAny(labels: string[]) {
  return labels.some((label) => hit(label));
}

const aiRowLabels = ["对话模式", "自动分派", "对话强度", "快速档", "回复语气", "智能体", "长期记忆", "上下文自动压缩", "完成通知", "下一步提示"];
const agentRowLabels = ["执行权限", "剥离 AI 署名", "工作区目录"];
const generalRowLabels = ["模型连接", "快捷键", "命令面板"];

// 敏感词过滤：内置词库数量在设置页打开时计算一次，自定义词草稿随输入更新、点击保存后写入会话存储。
const builtinSensitiveCount = countBuiltinSensitiveWords();
const sensitiveWordsDraft = ref(chat.customSensitiveWords.join("\n"));

// 保存自定义敏感词：支持每行一个或用逗号分隔，保存后回填规范化词表并清理已有会话与自动记忆。
function saveSensitiveWords() {
  chat.setCustomSensitiveWords(sensitiveWordsDraft.value);
  sensitiveWordsDraft.value = chat.customSensitiveWords.join("\n");
}

// 恢复默认自定义词表：内置词库不变，只把附加词恢复为默认的「无头」。
function resetSensitiveWords() {
  chat.setCustomSensitiveWords([...DEFAULT_CUSTOM_SENSITIVE_WORDS]);
  sensitiveWordsDraft.value = chat.customSensitiveWords.join("\n");
}

// 从对话输入区迁入的设置项：模式、语气、快速档、分派与权限。改动即时生效并持久化。
const modeOptions: Array<{ value: ChatMode; label: string; hint: string }> = [
  { value: "agent", label: "智能体", hint: "调用工具、读写文件完成需求" },
  { value: "chat", label: "聊天", hint: "只对话，不调用工具" },
  { value: "plan", label: "计划", hint: "先给出执行计划再动手" },
];
const personalityOptions: Array<{ value: Personality; label: string }> = [
  { value: "none", label: "默认" },
  { value: "friendly", label: "友好" },
  { value: "pragmatic", label: "务实" },
];
// 执行权限与输入区共用三级选项；旧 automatic 档归入完全访问展示。
const permissionOptions = PERMISSION_LEVELS;
const currentPermission = computed(() => permissionLevelOf(chat.permission));

// 选择类设置的弹层引用：选中后收起弹层，开关类保持弹层方便连续调整。
const modePopRef = ref();
const permissionPopRef = ref();
const personalityPopRef = ref();
function hidePopover(ref: { value: { hide?: () => void } | undefined }) {
  ref.value?.hide?.();
}
// 切换执行权限：进入完全访问前二次确认，取消时保持原档位并留在菜单中。
async function choosePermission(value: (typeof PERMISSION_LEVELS)[number]["value"]) {
  if (value === "full" && currentPermission.value.value !== "full") {
    if (!(await confirmFullAccess())) return;
  }
  chat.setPermission(value);
  hidePopover(permissionPopRef);
}
const appearanceRowLabels = ["配色模式", "主题", "创建主题", "添加主题", "发送键", "布局密度", "Vim 编辑"];
const dataRowLabels = ["本地缓存目录", "更换数据目录", "导出全部会话", "导出当前会话", "导入备份"];

const featureItems = [
  { key: "skills", label: "技能", description: "可复用提示包，输入 $名称 触发", path: "/skills" },
] as const;

const effortOptions: Array<{ value: ReasoningEffort; label: string }> = [
  { value: "minimal", label: "极简" },
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
  { value: "xhigh", label: "极高" },
];

function onCategory(id: string) {
  activeCategory.value = id;
  if (id === "usage") usageNow.value = Date.now();
  if (id === "storage") void refreshDeviceStorage();
  if (id === "cleanup") void refreshCleanupInventory();
  document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function onImport(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) void chat.importBackupFile(file);
  (event.target as HTMLInputElement).value = "";
}

// 桌面端更换数据目录：先完成待写缓存，再由主进程搬移文件并记录选择，最后重载页面读取新目录。
async function onChangeDirectory() {
  directoryError.value = "";
  try {
    const picked = await chooseCacheDirectory();
    if (!picked) return;
    await retryChatCache();
    await setCacheDirectory(picked);
    window.location.reload();
  } catch (error) {
    directoryError.value = error instanceof Error ? error.message : "更换数据目录失败";
  }
}

// 开关 change 回调不接收返回值，必须在此直接执行设置动作，否则点击开关不会生效。
function onSwitch(action: () => void) {
  action();
}

// 主题配色编辑：配色模式预览、主题卡片与自定义颜色弹窗。
const themeColorSchemes: ThemeScheme[] = ["light", "dark"];
const themeCoreFields: Array<{ key: ThemeCoreKey; label: string; hint: string }> = [
  { key: "bg", label: "背景", hint: "页面与标题栏底色" },
  { key: "surface", label: "面板", hint: "卡片与输入框底色" },
  { key: "ink", label: "文字", hint: "正文与图标颜色" },
  { key: "accent", label: "主色", hint: "按钮、选中态与进度" },
  { key: "accent2", label: "辅助色", hint: "渐变与次级强调" },
];
const themeDialogOpen = ref(false);
const themeDialogError = ref("");
const themeDialogMode = ref<ThemeScheme>("light");
const themeDraft = ref<ColorTheme>(createCustomThemeDraft(PRESET_THEMES[0], []));

// 模式卡片预览：跟随系统时并排展示浅色与深色，其他模式展示对应方案。
function modeCardStyle(mode: ThemeMode) {
  if (mode === "system") return {};
  return themeCssVariables(chat.activeColorTheme, mode);
}

// 主题卡片胶囊预览使用主色到辅助色的渐变，区分浅色与深色方案。
function swatchBackground(theme: ColorTheme, scheme: ThemeScheme) {
  const core = theme[scheme];
  return `linear-gradient(135deg, ${core.accent} 0%, ${core.accent2} 100%)`;
}

// 卡片背景取主题浅色或当前模式对应的核心色，让网格整体更贴近主题气质。
function themeCardStyle(theme: ColorTheme) {
  const scheme = chat.resolvedScheme;
  const core = theme[scheme];
  return { "--theme-card-bg": core.bg, "--theme-card-surface": core.surface, "--theme-card-ink": core.ink, "--theme-card-accent": core.accent };
}

// 当前编辑中的主题草稿实时预览变量。
const themeDraftPreviewStyle = computed(() => themeCssVariables(themeDraft.value, themeDialogMode.value));
// 根据草稿编号是否已存在于自定义主题判断弹窗标题，区分新建与编辑。
const themeDialogTitle = computed(() => chat.customThemes.some((item) => item.id === themeDraft.value.id) ? "编辑自定义主题" : "创建自定义主题");

// 色块背景使用合法十六进制值，输入未完成时保持透明避免误显示为黑色。
function colorSwatchStyle(value: string) {
  return { background: isHexColor(value) ? normalizeHex(value, "#000000") : "transparent" };
}

// 打开主题编辑弹窗：传入深拷贝，取消时不污染现有主题。
function openThemeEditor(theme: ColorTheme) {
  themeDialogError.value = "";
  themeDialogMode.value = chat.resolvedScheme;
  themeDraft.value = {
    id: theme.id,
    name: theme.name,
    description: theme.description,
    builtin: false,
    light: { ...theme.light },
    dark: { ...theme.dark },
  };
  themeDialogOpen.value = true;
}

// 创建主题：从当前生效主题取色，打开编辑器继续调整。
function openCreateTheme() {
  openThemeEditor(createCustomThemeDraft(chat.activeColorTheme, chat.customThemes));
}

// 添加主题：快速把当前主题复制为可编辑自定义主题并立即应用。
function openAddTheme() {
  chat.duplicateColorTheme(chat.activeColorTheme.id);
}

// 编辑已有自定义主题。
function editTheme(theme: ColorTheme) {
  if (theme.builtin) return;
  openThemeEditor(theme);
}

// 复制任意主题为自定义副本。
function duplicateTheme(theme: ColorTheme) {
  chat.duplicateColorTheme(theme.id);
}

// 删除自定义主题前二次确认，避免误删配色。
async function removeTheme(theme: ColorTheme) {
  if (theme.builtin) return;
  try {
    await ElMessageBox.confirm(`确定删除自定义主题「${theme.name}」？若正在使用将切回默认主题。`, "删除主题", {
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      type: "warning",
      confirmButtonClass: "el-button--danger",
    });
  } catch {
    return;
  }
  chat.deleteColorTheme(theme.id);
}

// 取色器选择颜色后同步更新草稿与预览。
function onThemeColorInput(scheme: ThemeScheme, key: ThemeCoreKey, event: Event) {
  const value = normalizeHex((event.target as HTMLInputElement).value, themeDraft.value[scheme][key]);
  themeDraft.value = { ...themeDraft.value, [scheme]: { ...themeDraft.value[scheme], [key]: value } };
  themeDialogError.value = "";
}

// 十六进制输入框失焦时规范化合法值；非法输入保留到保存时提示，避免误回退成其他颜色。
function normalizeDraftColor(scheme: ThemeScheme, key: ThemeCoreKey) {
  const raw = themeDraft.value[scheme][key];
  if (!isHexColor(raw)) return;
  const normalized = normalizeHex(raw, PRESET_THEMES[0][scheme][key]);
  if (normalized !== raw) themeDraft.value = { ...themeDraft.value, [scheme]: { ...themeDraft.value[scheme], [key]: normalized } };
}

// 校验并保存主题草稿；错误时留在弹窗内提示具体字段。
function submitThemeDraft() {
  const draft = themeDraft.value;
  const name = draft.name.trim();
  if (!name) {
    themeDialogError.value = "请输入主题名称";
    return;
  }
  if (name.length > 32) {
    themeDialogError.value = "主题名称最多 32 个字符";
    return;
  }
  for (const scheme of themeColorSchemes) {
    for (const field of themeCoreFields) {
      const value = draft[scheme][field.key];
      if (!isHexColor(value)) {
        themeDialogError.value = `${scheme === "light" ? "浅色" : "深色"}「${field.label}」需填写十六进制颜色，例如 #2563eb`;
        return;
      }
    }
  }
  const saved = chat.saveColorTheme({ ...draft, name });
  if (!saved) return;
  themeDialogOpen.value = false;
}

// 关闭设置弹层，回到会话页面。
function closeSettings() {
  void router.push("/chat");
}

// 数据清理项分组与统计类型：每项只对应一个可独立清理的数据区域。
type CleanupGroupLabel = "会话与记录" | "个人数据" | "自动化" | "运行数据";
type CleanupItem = {
  id: string;
  group: CleanupGroupLabel;
  label: string;
  description: string;
  summary: string;
  count: number;
  disabled: boolean;
  disabledReason: string;
};
type LocalCleanupStats = {
  threads: { count: number; bytes: number };
  workflowThreads: { count: number; bytes: number };
  trash: { count: number; bytes: number };
  drafts: { count: number; bytes: number };
  history: { count: number; bytes: number };
  usageStats: { count: number; bytes: number };
  memories: { count: number; bytes: number };
  skills: { count: number; bytes: number };
  projects: { count: number; assigned: number; bytes: number };
};
const cleanupGroupsOrder: CleanupGroupLabel[] = ["会话与记录", "个人数据", "自动化", "运行数据"];
const localStats = ref<LocalCleanupStats>({
  threads: { count: 0, bytes: 0 },
  workflowThreads: { count: 0, bytes: 0 },
  trash: { count: 0, bytes: 0 },
  drafts: { count: 0, bytes: 0 },
  history: { count: 0, bytes: 0 },
  usageStats: { count: 0, bytes: 0 },
  memories: { count: 0, bytes: 0 },
  skills: { count: 0, bytes: 0 },
  projects: { count: 0, assigned: 0, bytes: 0 },
});
const backendStorage = ref<BackendDataStorage | null>(null);
const backendStorageError = ref("");
const cleanupLoading = ref(false);
const cleanupBusy = ref(false);
const selectedCleanupIds = ref<string[]>([]);
const cleanupResult = ref<{ succeeded: string[]; failed: Array<{ label: string; message: string }> } | null>(null);

// 统计本地生成数据数量与估算大小；仅在打开设置、刷新或清理完成后执行，避免流式期间反复序列化会话。
function captureLocalStats() {
  const ordinary = chat.threads.filter(isOrdinaryConversation);
  const workflowThreads = chat.threads.filter((item) => Boolean(item.workflow));
  const draftList = Object.values(chat.drafts).filter((draft) => Boolean(draft.text) || draft.attachments.length > 0);
  const queuedList = chat.threads.flatMap((item) => item.queued);
  localStats.value = {
    threads: { count: ordinary.length, bytes: estimateJsonBytes(ordinary) },
    workflowThreads: { count: workflowThreads.length, bytes: estimateJsonBytes(workflowThreads) },
    trash: { count: chat.deletedThreads.length, bytes: estimateJsonBytes(chat.deletedThreads) },
    drafts: { count: draftList.length + queuedList.length, bytes: estimateJsonBytes({ drafts: chat.drafts, queued: queuedList }) },
    history: { count: chat.promptHistory.length, bytes: estimateJsonBytes(chat.promptHistory) },
    usageStats: { count: Object.keys(chat.usageStats).length, bytes: estimateJsonBytes(chat.usageStats) },
    memories: { count: chat.memories.length, bytes: estimateJsonBytes(chat.memories) },
    skills: { count: chat.customSkills.length, bytes: estimateJsonBytes(chat.customSkills) },
    projects: {
      count: chat.projects.length,
      assigned: chat.threads.filter((item) => Boolean(item.projectId)).length,
      bytes: estimateJsonBytes({ projects: chat.projects, context: chat.projectContextId }),
    },
  };
}

// 每日用量统计展示：本地日期键在打开设置或回合完成后刷新，避免跨天仍显示旧日期。
type FormattedDelta = { text: string; tone: "good" | "bad" | "flat" | "empty" };

// 把今日与昨日的指标差格式化为文案与颜色语义；耗时降低为变快，其余指标升高为变好。
function formatMetricDelta(metric: UsageMetricDelta, kind: "points" | "duration" | "rate" | "count", positiveIsGood: boolean): FormattedDelta {
  if (metric.delta === null) return { text: "暂无昨日对比", tone: "empty" };
  const delta = metric.delta;
  if (Math.abs(delta) < 0.05) return { text: "持平", tone: "flat" };
  const sign = delta > 0 ? "+" : "-";
  let text = "";
  if (kind === "points") text = `${sign}${Math.abs(delta).toFixed(1)} 个百分点`;
  else if (kind === "duration") text = `${delta > 0 ? "慢" : "快"} ${formatUsageDuration(Math.abs(delta))}`;
  else if (kind === "rate") text = `${sign}${Math.abs(delta).toFixed(1)} tokens/s`;
  else text = `${sign}${Math.round(Math.abs(delta))} 回合`;
  if (kind !== "count" && metric.deltaPercent !== null && Number.isFinite(metric.deltaPercent)) {
    text += `（${metric.deltaPercent > 0 ? "+" : ""}${metric.deltaPercent.toFixed(1)}%）`;
  }
  const good = positiveIsGood ? delta > 0 : delta < 0;
  return { text, tone: good ? "good" : "bad" };
}

function formatTokensPerSecond(value: number | null | undefined) {
  return value === null || value === undefined ? "--" : `${value.toFixed(1)} tokens/s`;
}

const usageTodayKey = computed(() => localDateKey(usageNow.value));
const usageYesterdayKey = computed(() => previousLocalDateKey(usageNow.value));
const usageToday = computed(() => summarizeUsageDay(chat.usageStats[usageTodayKey.value]));
const usageYesterday = computed(() => summarizeUsageDay(chat.usageStats[usageYesterdayKey.value]));
const usageComparison = computed(() => compareUsageDays(usageToday.value, usageYesterday.value));
const usageRows = computed(() => recentUsageDays(chat.usageStats, 7)
  .map((day) => summarizeUsageDay(day))
  .filter((day): day is UsageDaySummary => Boolean(day)));
const usageCacheDelta = computed(() => formatMetricDelta(usageComparison.value.cacheHitRate, "points", true));
const usageDurationDelta = computed(() => formatMetricDelta(usageComparison.value.avgTurnMs, "duration", false));
const usageSpeedDelta = computed(() => formatMetricDelta(usageComparison.value.outputPerSecond, "rate", true));
const usageTurnsDelta = computed(() => formatMetricDelta(usageComparison.value.turns, "count", true));

// 导出按日统计与今日/昨日对比快照，便于离线留存或与基准结果对照。
function exportUsageStats() {
  downloadBlob(`usage-stats-${usageTodayKey.value}.json`, JSON.stringify({
    exportedAt: new Date().toISOString(),
    retentionDays: USAGE_STATS_RETENTION_DAYS,
    days: chat.usageStats,
    today: usageToday.value,
    yesterday: usageYesterday.value,
  }, null, 2), "application/json");
  ElMessage.success("已导出用量统计");
}

// 运行中保护说明：普通会话或工作流正在执行时禁止清理对应类别。
const ordinaryBlockReason = computed(() => chat.threads.some((item) => isOrdinaryConversation(item) && chat.isThreadLoading(item.id)) ? "有会话正在生成，请先停止后再清理普通会话记录" : "");
const workflowBlockReason = computed(() => chat.threads.some((item) => item.workflow && (item.workflow.status === "running" || chat.isThreadLoading(item.id))) ? "有工作流正在运行，请先停止后再清理工作流运行记录" : "");
const automationBaseReason = computed(() => {
  if (automations.storageError) return `自动化调度异常：${automations.storageError}`;
  if (automations.error) return `自动化后端不可用：${automations.error}`;
  if (!automations.snapshot) return automations.loading ? "正在读取自动化数据…" : "尚未读取自动化数据";
  return "";
});
const automationActiveReason = computed(() => automationBaseReason.value || (automations.activeJobId ? "有自动化任务正在运行，请先停止后再清理" : ""));
const backendStorageReason = computed(() => backendStorageError.value ? `后端数据统计不可用：${backendStorageError.value}` : !backendStorage.value ? (cleanupLoading.value ? "正在读取后端数据统计…" : "尚未读取后端数据统计") : "");

// 生成单个清理项，并统一把运行中/后端不可用/空数据转换为禁用原因。
function cleanupItem(id: string, group: CleanupGroupLabel, label: string, description: string, summary: string, count: number, blockReason = "", emptyText = "没有可清理的数据"): CleanupItem {
  const disabledReason = blockReason || (count > 0 ? "" : emptyText);
  return { id, group, label, description, summary, count, disabled: Boolean(disabledReason), disabledReason };
}

// 所有清理项的清单：来自本地统计、自动化快照和后端运行数据统计，互不合并删除范围。
const cleanupItems = computed<CleanupItem[]>(() => {
  const stats = localStats.value;
  const jobs = automations.jobs;
  const runs = automations.runs;
  const notices = automations.notices;
  const backend = backendStorage.value;
  const jobSummary = automations.snapshot ? (jobs.length ? `${jobs.length} 个配置（${jobs.filter((item) => item.enabled).length} 个已启用） · 约 ${formatStorageBytes(estimateJsonBytes(jobs))}` : "暂无任务配置") : "等待后端读取";
  const runSummary = automations.snapshot ? (runs.length ? `${runs.length} 条执行记录 · 约 ${formatStorageBytes(estimateJsonBytes(runs))}` : "暂无执行记录") : "等待后端读取";
  const noticeSummary = automations.snapshot ? (notices.length ? `${notices.length} 条通知（${automations.unreadCount} 条未读） · 约 ${formatStorageBytes(estimateJsonBytes(notices))}` : "暂无通知") : "等待后端读取";
  return [
    cleanupItem("threads", "会话与记录", "普通会话记录",
      "删除普通会话的消息、工具输出、附件、回合改动基线与反馈记录；归档会话一并清除，不含工作流、最近删除和临时聊天。",
      stats.threads.count ? `${stats.threads.count} 个会话 · 约 ${formatStorageBytes(stats.threads.bytes)}` : "暂无普通会话",
      stats.threads.count, ordinaryBlockReason.value, "暂无普通会话"),
    cleanupItem("workflowThreads", "会话与记录", "工作流运行记录",
      "删除所有工作流运行记录、阶段产物、审阅意见与关联会话；保留工作流供应商、角色和流程模板配置。",
      stats.workflowThreads.count ? `${stats.workflowThreads.count} 条运行记录 · 约 ${formatStorageBytes(stats.workflowThreads.bytes)}` : "暂无工作流运行记录",
      stats.workflowThreads.count, workflowBlockReason.value, "暂无工作流运行记录"),
    cleanupItem("trash", "会话与记录", "最近删除（回收站）",
      "清空「最近删除」中保留的会话，清理后无法再恢复；不影响当前会话和其他记录。",
      stats.trash.count ? `${stats.trash.count} 个已删会话 · 约 ${formatStorageBytes(stats.trash.bytes)}` : "回收站为空",
      stats.trash.count, "", "回收站为空"),
    cleanupItem("drafts", "会话与记录", "会话草稿",
      "清空各会话未发送的文字、附件草稿与待发送队列，包括当前输入框内容；已发送消息和会话记录不受影响。",
      stats.drafts.count ? `${stats.drafts.count} 条草稿或排队消息 · 约 ${formatStorageBytes(stats.drafts.bytes)}` : "暂无会话草稿",
      stats.drafts.count, "", "暂无会话草稿"),
    cleanupItem("history", "会话与记录", "输入历史",
      "清空发送过的提示词历史（输入框上下键回看），不影响会话内容或草稿。",
      stats.history.count ? `${stats.history.count} 条历史记录 · 约 ${formatStorageBytes(stats.history.bytes)}` : "暂无输入历史",
      stats.history.count, "", "暂无输入历史"),
    cleanupItem("usageStats", "会话与记录", "用量统计",
      "删除按本地日期保存的缓存命中率、token 与回合耗时统计；不影响会话记录、模型设置和其他数据。",
      stats.usageStats.count ? `${stats.usageStats.count} 天统计 · 约 ${formatStorageBytes(stats.usageStats.bytes)}` : "暂无用量统计",
      stats.usageStats.count, "", "暂无用量统计"),
    cleanupItem("memories", "个人数据", "长期记忆",
      "删除所有长期记忆条目，后续对话不再引用；长期记忆开关保持原设置。",
      stats.memories.count ? `${stats.memories.count} 条记忆 · 约 ${formatStorageBytes(stats.memories.bytes)}` : "暂无长期记忆",
      stats.memories.count, "", "暂无长期记忆"),
    cleanupItem("skills", "个人数据", "自定义技能",
      "删除用户创建的自定义技能；内置技能无法删除，仍可继续使用。",
      stats.skills.count ? `${stats.skills.count} 个自定义技能 · 约 ${formatStorageBytes(stats.skills.bytes)}` : "暂无自定义技能",
      stats.skills.count, "", "暂无自定义技能"),
    cleanupItem("projects", "个人数据", "项目分组",
      "删除项目分组与当前项目上下文，项目内会话回到最近列表，会话内容保持不变。",
      stats.projects.count ? `${stats.projects.count} 个项目 · ${stats.projects.assigned} 个会话归属 · 约 ${formatStorageBytes(stats.projects.bytes)}` : "暂无项目分组",
      stats.projects.count, "", "暂无项目分组"),
    cleanupItem("automationJobs", "自动化", "自动化任务配置",
      "删除所有自动化任务配置与启用计划；执行记录和通知保留，运行中的任务需先停止。",
      jobSummary, jobs.length, automationActiveReason.value, "暂无任务配置"),
    cleanupItem("automationRuns", "自动化", "自动化执行记录",
      "删除所有自动化执行记录（输出与退出码）；任务配置和通知保留，运行中的任务需先停止。",
      runSummary, runs.length, automationActiveReason.value, "暂无执行记录"),
    cleanupItem("automationNotices", "自动化", "自动化通知",
      "删除自动化收件箱通知；任务配置和执行记录保留，运行中的任务产生的新通知仍会继续记录。",
      noticeSummary, notices.length, automationBaseReason.value, "暂无通知"),
    cleanupItem("approvals", "运行数据", "审批白名单",
      "清除各工作区「本项目总是允许」的操作指纹，之后遇到写文件或命令操作会重新询问；已执行操作不受影响。",
      !backend ? "等待后端统计" : backend.approvalAllowlist.count ? `已记住 ${backend.approvalAllowlist.count} 条操作（${backend.approvalAllowlist.workspaces} 个工作区）` : "暂无白名单记录",
      backend?.approvalAllowlist.count || 0, backendStorageReason.value, "暂无白名单记录"),
    cleanupItem("serviceLog", "运行数据", "服务日志",
      "清空后端服务输出日志（service.log）释放日志占用；正在运行的服务会继续写入新日志。",
      !backend ? "等待后端统计" : backend.serviceLog.exists && backend.serviceLog.sizeBytes > 0 ? `${formatStorageBytes(backend.serviceLog.sizeBytes)} · service.log` : "暂无服务日志",
      backend?.serviceLog.sizeBytes || 0, backendStorageReason.value, "暂无服务日志"),
  ];
});

// 按分组渲染，搜索无匹配项的组整体隐藏。
const cleanupGroups = computed(() => cleanupGroupsOrder.map((label) => ({ label, items: cleanupItems.value.filter((item) => item.group === label) })));

// 搜索过滤：输入关键词只显示匹配的清理项，搜索「数据清理」时显示全部。
function hitCleanupItem(item: CleanupItem) {
  const raw = searchQuery.value.trim();
  const query = raw.toLowerCase();
  if (!query || "数据清理".includes(query)) return true;
  return [item.label, item.description, item.group].some((text) => text.toLowerCase().includes(query));
}

const visibleCleanupItems = computed(() => cleanupItems.value.filter(hitCleanupItem));
const selectableVisibleItems = computed(() => visibleCleanupItems.value.filter((item) => !item.disabled && item.count > 0));
const selectedCleanupItems = computed(() => cleanupItems.value.filter((item) => !item.disabled && item.count > 0 && selectedCleanupIds.value.includes(item.id)));
const allVisibleSelected = computed(() => selectableVisibleItems.value.length > 0 && selectableVisibleItems.value.every((item) => selectedCleanupIds.value.includes(item.id)));

// 清理项状态变化（开始/停止运行、统计刷新）后移除已不可选的选择。
watch(cleanupItems, (items) => {
  const allowed = new Set(items.filter((item) => !item.disabled && item.count > 0).map((item) => item.id));
  selectedCleanupIds.value = selectedCleanupIds.value.filter((id) => allowed.has(id));
}, { flush: "sync" });

function isCleanupSelected(item: CleanupItem) {
  return !item.disabled && item.count > 0 && selectedCleanupIds.value.includes(item.id);
}

// 单项勾选：禁用或运行中的项目保持不可选，清理期间锁定选择。
function toggleCleanupItem(item: CleanupItem) {
  if (item.disabled || item.count <= 0 || cleanupBusy.value) return;
  selectedCleanupIds.value = selectedCleanupIds.value.includes(item.id)
    ? selectedCleanupIds.value.filter((id) => id !== item.id)
    : [...selectedCleanupIds.value, item.id];
}

// 全选/取消全选仅作用于当前搜索可见且可清理的项目。
function toggleAllCleanup() {
  if (cleanupBusy.value) return;
  const visibleIds = selectableVisibleItems.value.map((item) => item.id);
  if (!visibleIds.length) return;
  if (allVisibleSelected.value) {
    const hidden = new Set(visibleIds);
    selectedCleanupIds.value = selectedCleanupIds.value.filter((id) => !hidden.has(id));
  } else {
    selectedCleanupIds.value = [...new Set([...selectedCleanupIds.value, ...visibleIds])];
  }
}

function clearCleanupSelection() {
  if (cleanupBusy.value) return;
  selectedCleanupIds.value = [];
}

// 读取后端统计；失败时保留错误提示并禁用对应后端清理项。
async function refreshBackendStorage() {
  try {
    backendStorage.value = await fetchBackendDataStorage();
    backendStorageError.value = "";
  } catch (failure) {
    backendStorageError.value = failure instanceof Error ? failure.message : "读取后端数据统计失败";
  }
}

// 刷新本地统计、自动化快照与后端运行数据统计，供用户手动刷新和首次进入设置页使用。
async function refreshCleanupInventory() {
  if (cleanupLoading.value) return;
  cleanupLoading.value = true;
  captureLocalStats();
  await Promise.all([automations.refresh(), refreshBackendStorage()]);
  cleanupLoading.value = false;
}

// 分项执行清理：每项独立调用对应 store 或后端接口，失败不影响其他已选项目继续处理。
async function runCleanupItem(id: string) {
  switch (id) {
    case "threads": await chat.clearOrdinaryThreads(); return;
    case "workflowThreads": await chat.clearWorkflowThreads(); return;
    case "trash": await chat.clearTrashData(); return;
    case "drafts": await chat.clearDraftData(); return;
    case "history": await chat.clearPromptHistoryData(); return;
    case "usageStats": await chat.clearUsageStatsData(); return;
    case "memories": await chat.clearMemoryData(); return;
    case "skills": await chat.clearCustomSkillData(); return;
    case "projects": await chat.clearProjectData(); return;
    case "automationJobs":
      if (!(await automations.clearJobs())) throw new Error(automations.operationError || "清空自动化任务配置失败");
      return;
    case "automationRuns":
      if (!(await automations.clearRuns())) throw new Error(automations.operationError || "清空自动化执行记录失败");
      return;
    case "automationNotices":
      if (!(await automations.clearNotices())) throw new Error(automations.operationError || "清空自动化通知失败");
      return;
    case "approvals":
    case "serviceLog": {
      const targets: BackendCleanupTarget[] = [id];
      const response = await cleanupBackendData(targets);
      backendStorage.value = response.storage;
      const result = response.results[0];
      if (!result?.ok) throw new Error(result?.message || "后端数据清理失败");
      return;
    }
    default:
      throw new Error("不支持的数据清理项");
  }
}

// 批量清理确认：列出选中项目与影响范围，确认后按清单顺序逐项删除并汇总结果。
async function confirmCleanup() {
  const items = selectedCleanupItems.value.slice();
  if (!items.length || cleanupBusy.value) return;
  try {
    await ElMessageBox.confirm(
      h("div", { class: "cleanup-confirm" }, [
        h("p", `将永久删除以下 ${items.length} 项生成数据：`),
        h("ul", items.map((item) => h("li", `${item.label}（${item.summary}）`))),
        h("p", { class: "cleanup-confirm-note" }, "此操作不可恢复。设置、模型连接与 API Key、工作区文件、MCP/钩子配置及未选中的项目不会被清理。"),
      ]),
      "确认清理生成数据",
      { confirmButtonText: "永久删除", cancelButtonText: "取消", type: "warning", confirmButtonClass: "el-button--danger" },
    );
  } catch {
    return;
  }
  cleanupBusy.value = true;
  cleanupResult.value = null;
  const succeeded: string[] = [];
  const failed: Array<{ label: string; message: string }> = [];
  for (const item of items) {
    try {
      await runCleanupItem(item.id);
      succeeded.push(item.label);
    } catch (failure) {
      failed.push({ label: item.label, message: failure instanceof Error ? failure.message : "清理失败" });
    }
  }
  cleanupBusy.value = false;
  cleanupResult.value = { succeeded, failed };
  selectedCleanupIds.value = [];
  captureLocalStats();
  await Promise.allSettled([automations.refresh(), refreshBackendStorage()]);
  if (succeeded.length) ElMessage.success(`已清理 ${succeeded.length} 项生成数据`);
  if (failed.length) ElMessage.error(`${failed.length} 项清理失败，请查看结果详情`);
}

// ---------- 设备存储统计与管理 ----------
type ArchivedChatEntry = {
  id: string;
  title: string;
  updatedAt: number;
  itemCount: number;
  bytes: number;
  running: boolean;
};
type WorktreeCleanupResult = {
  succeeded: string[];
  failed: Array<{ label: string; message: string }>;
};

const storageLoading = ref(false);
const storageError = ref("");
const storageBusy = ref(false);
const deviceStorage = ref<DeviceStorageBreakdown | null>(null);
const worktreeStorage = ref<DeviceStorageWorktrees | null>(null);
// 分类分段与明细共用同一份字节口径，避免总览与明细数字不一致。
const storageSegments = computed(() => (deviceStorage.value ? buildStorageSegments(deviceStorage.value) : []));

// 按当前本地缓存、后端运行文件与工作树副本重算存储分类；只在刷新或清理操作后执行。
function captureDeviceStorage(backend: BackendDataStorage | null = backendStorage.value, worktrees: DeviceStorageWorktrees | null = worktreeStorage.value) {
  deviceStorage.value = computeDeviceStorageBreakdown({
    threads: chat.threads,
    shared: {
      drafts: chat.drafts,
      promptHistory: chat.promptHistory,
      usageStats: chat.usageStats,
      memories: chat.memories,
      customSkills: chat.customSkills,
      projects: chat.projects,
      deletedThreads: chat.deletedThreads,
    },
    backend,
    worktrees,
  });
}

// 并行读取后端运行统计与工作树副本并记录本地快照；任一读取失败都显示错误提示供重试。
async function refreshDeviceStorage() {
  if (storageLoading.value) return;
  storageLoading.value = true;
  storageError.value = "";
  try {
    captureLocalStats();
    const [backend, worktrees] = await Promise.all([fetchBackendDataStorage(), fetchWorktreeStorage()]);
    backendStorage.value = backend;
    backendStorageError.value = "";
    worktreeStorage.value = worktrees;
    captureDeviceStorage(backend, worktrees);
  } catch (error) {
    deviceStorage.value = null;
    storageError.value = error instanceof Error ? error.message : "无法统计存储空间用量";
  } finally {
    storageLoading.value = false;
  }
}

// 工作树副本管理：列表、按保留数量选择、批量清理与结果提示。
const worktreeDialogOpen = ref(false);
const worktreeLoading = ref(false);
const worktreeError = ref("");
const worktreeBusy = ref(false);
const worktreeKeepCount = ref(2);
const worktreeKeepOptions = [0, 1, 2, 3, 5, 10];
const worktreeSelectedIds = ref<string[]>([]);
const worktreeResult = ref<WorktreeCleanupResult | null>(null);
// 当前弹层中的工作树副本列表直接取最新统计结果。
const worktreeEntries = computed(() => worktreeStorage.value?.entries || []);
// 仅未运行的已选副本可提交清理。
const selectedWorktrees = computed(() => worktreeEntries.value.filter((entry) => !entry.active && worktreeSelectedIds.value.includes(entry.id)));
// 已选副本的估算占用合计。
const selectedWorktreeBytes = computed(() => selectedWorktrees.value.reduce((sum, entry) => sum + entry.sizeBytes, 0));

// 刷新工作树副本列表并移除已不存在或转为运行中的勾选项，成功时同步主存储分类。
async function refreshWorktreeStorage() {
  if (worktreeLoading.value) return null;
  worktreeLoading.value = true;
  worktreeError.value = "";
  try {
    const data = await fetchWorktreeStorage();
    worktreeStorage.value = data;
    const selectable = new Set(data.entries.filter((entry) => !entry.active).map((entry) => entry.id));
    worktreeSelectedIds.value = worktreeSelectedIds.value.filter((id) => selectable.has(id));
    if (backendStorage.value) captureDeviceStorage(backendStorage.value, data);
    return data;
  } catch (error) {
    worktreeError.value = error instanceof Error ? error.message : "读取工作树副本失败";
    return null;
  } finally {
    worktreeLoading.value = false;
  }
}

// 打开工作树管理弹层并读取最新列表；每次打开清空上次选择与结果。
async function openWorktreeManager() {
  worktreeSelectedIds.value = [];
  worktreeResult.value = null;
  worktreeError.value = "";
  worktreeDialogOpen.value = true;
  await refreshWorktreeStorage();
}

// 按保留数量勾选较旧且非活动的工作树，运行中的副本始终排除。
function selectWorktreesForCleanup() {
  const ids = selectWorktreesBeyondKeep(worktreeEntries.value, worktreeKeepCount.value);
  worktreeSelectedIds.value = ids;
  if (!ids.length) ElMessage.info("没有超出保留数量且可清理的工作树副本");
}

// 切换单个工作树副本的勾选状态，活动副本与清理中禁止修改。
function toggleWorktreeSelection(entry: DeviceStorageWorktree) {
  if (entry.active || worktreeBusy.value) return;
  worktreeSelectedIds.value = worktreeSelectedIds.value.includes(entry.id)
    ? worktreeSelectedIds.value.filter((id) => id !== entry.id)
    : [...worktreeSelectedIds.value, entry.id];
}

// 确认后批量清理选中的工作树副本，逐项显示成功与失败结果并刷新总览。
async function confirmRemoveWorktrees() {
  const targets = selectedWorktrees.value.slice();
  if (!targets.length || worktreeBusy.value) return;
  try {
    await ElMessageBox.confirm(
      h("div", { class: "cleanup-confirm" }, [
        h("p", `将永久删除以下 ${targets.length} 个工作树副本：`),
        h("ul", targets.map((entry) => h("li", `${entry.branch || entry.id}（${formatStorageBytes(entry.sizeBytes)}）`))),
        h("p", { class: "cleanup-confirm-note" }, "副本内未提交的改动会一并丢弃；仓库主工作区、运行中的副本与其他副本不受影响。"),
      ]),
      "确认清理工作树副本",
      { confirmButtonText: "永久清理", cancelButtonText: "取消", type: "warning", confirmButtonClass: "el-button--danger" },
    );
  } catch {
    return;
  }
  worktreeBusy.value = true;
  worktreeError.value = "";
  worktreeResult.value = null;
  try {
    const response = await removeWorktrees(targets.map((entry) => entry.id));
    worktreeStorage.value = response.storage;
    const succeeded = response.results.filter((result) => result.ok);
    const failed = response.results.filter((result) => !result.ok);
    worktreeSelectedIds.value = failed.map((result) => result.id);
    const labelOf = (id: string) => targets.find((entry) => entry.id === id)?.branch || id;
    worktreeResult.value = {
      succeeded: succeeded.map((result) => labelOf(result.id)),
      failed: failed.map((result) => ({ label: labelOf(result.id), message: result.message })),
    };
    captureDeviceStorage(backendStorage.value, response.storage);
    if (succeeded.length) ElMessage.success(`已清理 ${succeeded.length} 个工作树副本`);
    if (failed.length) ElMessage.error(`${failed.length} 个工作树副本清理失败，请查看结果详情`);
  } catch (error) {
    worktreeError.value = error instanceof Error ? error.message : "清理工作树副本失败";
  } finally {
    worktreeBusy.value = false;
  }
}

// 已归档聊天管理：快照列表、恢复与永久删除。
const archivedDialogOpen = ref(false);
const archivedEntries = ref<ArchivedChatEntry[]>([]);

// 读取已归档聊天快照，附带记录数、估算占用与运行状态供管理弹层展示。
function refreshArchivedEntries() {
  archivedEntries.value = chat.archivedThreads.map((item) => ({
    id: item.id,
    title: item.title || "未命名会话",
    updatedAt: item.updatedAt,
    itemCount: item.items.length,
    bytes: estimateJsonBytes(item),
    running: chat.isThreadLoading(item.id) || item.workflow?.status === "running",
  }));
}

// 打开已归档聊天管理弹层并刷新快照。
function openArchivedManager() {
  if (storageBusy.value) return;
  refreshArchivedEntries();
  archivedDialogOpen.value = true;
}

// 恢复已归档聊天为活动会话并刷新归档列表与存储分类。
function restoreArchivedChat(id: string) {
  if (storageBusy.value) return;
  storageBusy.value = true;
  try {
    chat.restoreThread(id);
    refreshArchivedEntries();
    captureDeviceStorage();
    ElMessage.success("已恢复并切换到该聊天");
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "恢复已归档聊天失败");
  } finally {
    storageBusy.value = false;
  }
}

// 二次确认后永久删除单个已归档聊天，并刷新归档列表与存储分类。
async function deleteArchivedChat(entry: ArchivedChatEntry) {
  if (storageBusy.value) return;
  try {
    await ElMessageBox.confirm(`将永久删除已归档聊天「${entry.title}」，不会进入最近删除，也无法恢复。`, "删除已归档聊天", {
      confirmButtonText: "永久删除",
      cancelButtonText: "取消",
      type: "warning",
      confirmButtonClass: "el-button--danger",
    });
  } catch {
    return;
  }
  storageBusy.value = true;
  try {
    const removed = await chat.deleteArchivedThread(entry.id);
    if (!removed) throw new Error("该会话已不是已归档聊天或已被清理");
    refreshArchivedEntries();
    captureDeviceStorage();
    ElMessage.success("已永久删除已归档聊天");
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "删除已归档聊天失败");
    refreshArchivedEntries();
  } finally {
    storageBusy.value = false;
  }
}

// 清理旧聊天：时间范围筛选、聊天与子智能体预览、批量永久删除。
const oldChatDialogOpen = ref(false);
const oldChatDays = ref(30);
const oldChatDayOptions = [7, 30, 90, 180, 365];
const oldChatCandidates = ref<OldChatCandidate[]>([]);
const oldChatSelectedIds = ref<string[]>([]);
const oldChatExpandedIds = ref<string[]>([]);
// 当前筛选结果的总占用，用于弹层工具栏展示。
const oldChatsBytes = computed(() => oldChatCandidates.value.reduce((sum, item) => sum + item.bytes, 0));
// 运行中的旧聊天不可勾选，也不参与全选。
const selectableOldChats = computed(() => oldChatCandidates.value.filter((item) => !item.running));
// 当前已勾选且可清理的旧聊天。
const selectedOldChats = computed(() => oldChatCandidates.value.filter((item) => !item.running && oldChatSelectedIds.value.includes(item.id)));
// 已选旧聊天的估算占用合计。
const selectedOldChatBytes = computed(() => selectedOldChats.value.reduce((sum, item) => sum + item.bytes, 0));
// 所有可清理候选是否均已勾选。
const allOldChatsSelected = computed(() => selectableOldChats.value.length > 0 && selectableOldChats.value.every((item) => oldChatSelectedIds.value.includes(item.id)));

// 按保留时间筛选旧聊天候选并保留仍然可选的勾选与展开状态。
function refreshOldChatCandidates() {
  const candidates = collectOldChats({
    threads: chat.threads,
    now: Date.now(),
    olderThanMs: oldChatDays.value * 24 * 60 * 60 * 1000,
    isRunning: (item) => chat.isThreadLoading(item.id),
  });
  oldChatCandidates.value = candidates;
  const selectable = new Set(candidates.filter((item) => !item.running).map((item) => item.id));
  oldChatSelectedIds.value = oldChatSelectedIds.value.filter((id) => selectable.has(id));
  const existing = new Set(candidates.map((item) => item.id));
  oldChatExpandedIds.value = oldChatExpandedIds.value.filter((id) => existing.has(id));
}

// 调整旧聊天时间范围后立即重新筛选当前弹层候选。
watch(oldChatDays, () => {
  if (oldChatDialogOpen.value) refreshOldChatCandidates();
});

// 打开清理旧聊天弹层并重置勾选与展开状态，随后按当前范围筛选候选。
function openOldChatManager() {
  if (storageBusy.value) return;
  oldChatSelectedIds.value = [];
  oldChatExpandedIds.value = [];
  oldChatDialogOpen.value = true;
  refreshOldChatCandidates();
}

// 切换单个旧聊天的清理勾选，运行中的会话不可选。
function toggleOldChatSelection(candidate: OldChatCandidate) {
  if (candidate.running || storageBusy.value) return;
  oldChatSelectedIds.value = oldChatSelectedIds.value.includes(candidate.id)
    ? oldChatSelectedIds.value.filter((id) => id !== candidate.id)
    : [...oldChatSelectedIds.value, candidate.id];
}

// 全选或取消全选当前可清理的旧聊天，运行中的会话不参与。
function toggleAllOldChats() {
  if (storageBusy.value) return;
  if (allOldChatsSelected.value) oldChatSelectedIds.value = [];
  else oldChatSelectedIds.value = selectableOldChats.value.map((item) => item.id);
}

// 展开或收起单个旧聊天的消息与子智能体预览。
function toggleOldChatPreview(id: string) {
  oldChatExpandedIds.value = oldChatExpandedIds.value.includes(id)
    ? oldChatExpandedIds.value.filter((item) => item !== id)
    : [...oldChatExpandedIds.value, id];
}

// 映射预览消息角色为中文标签。
function previewRoleLabel(role: string) {
  if (role === "user") return "用户";
  if (role === "assistant") return "助手";
  if (role === "system") return "系统";
  return "记录";
}

// 映射子智能体状态为中文标签。
function previewSubagentStatus(status: string) {
  const labels: Record<string, string> = { pending: "待执行", running: "进行中", completed: "已完成", failed: "失败", skipped: "未执行" };
  return labels[status] || status || "未知";
}

// 二次确认后永久删除选中的旧聊天，跳过运行中会话并刷新列表与存储分类。
async function confirmDeleteOldChats() {
  const targets = selectedOldChats.value.slice();
  if (!targets.length || storageBusy.value) return;
  try {
    await ElMessageBox.confirm(
      h("div", { class: "cleanup-confirm" }, [
        h("p", `将永久删除以下 ${targets.length} 个旧聊天（共 ${formatStorageBytes(selectedOldChatBytes.value)}）：`),
        h("ul", targets.slice(0, 8).map((item) => h("li", `${item.title || "未命名会话"}（更新于 ${formatStorageTime(item.updatedAt)}）`))),
        ...(targets.length > 8 ? [h("p", { class: "cleanup-confirm-note" }, `另有 ${targets.length - 8} 个旧聊天未逐条列出。`)] : []),
        h("p", { class: "cleanup-confirm-note" }, "删除不会进入最近删除，无法恢复；工作区文件、工作树副本与模型设置不受影响。"),
      ]),
      "确认永久删除旧聊天",
      { confirmButtonText: "永久删除", cancelButtonText: "取消", type: "warning", confirmButtonClass: "el-button--danger" },
    );
  } catch {
    return;
  }
  storageBusy.value = true;
  try {
    const removed = await chat.deleteConversationsPermanently(targets.map((item) => item.id));
    refreshOldChatCandidates();
    refreshArchivedEntries();
    captureDeviceStorage();
    ElMessage.success(`已永久删除 ${removed} 个旧聊天`);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "删除旧聊天失败");
    refreshOldChatCandidates();
  } finally {
    storageBusy.value = false;
  }
}

// 设置页内的弹层层级：下拉/弹层优先于模态框，Esc 每次只关闭最上层。
const POPPER_SELECTOR = ".el-popper.el-popover, .el-popper.el-select__popper, .el-popper.el-dropdown__popper, .el-popper.el-picker__popper, .el-popper.el-cascader__dropdown";

function isVisibleElement(el: Element) {
  if (!el.getClientRects().length) return false;
  // 正在执行离开动画的弹层视为已关闭，避免动画期间 Esc 被重复拦截。
  if ([...el.classList].some((name) => name.endsWith("-leave-active"))) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none";
}

// 可见的任意弹层（含模态框与交互下拉）。
function hasOpenOverlay() {
  return Boolean([...document.querySelectorAll(`.el-overlay, .el-message-box, .command-palette, ${POPPER_SELECTOR}`)].some(isVisibleElement));
}

// 关闭最上层交互下拉：通过对应触发器的 aria 关联点击收起，避免 Esc 直接退出整个设置页。
function closeTopmostPopover() {
  const poppers = [...document.querySelectorAll(POPPER_SELECTOR)].filter(isVisibleElement);
  const popper = poppers[poppers.length - 1] as HTMLElement | undefined;
  if (!popper?.id) return false;
  const trigger = document.querySelector(`[aria-controls="${CSS.escape(popper.id)}"], [aria-describedby="${CSS.escape(popper.id)}"]`) as HTMLElement | null;
  if (!trigger) return false;
  trigger.click();
  return true;
}

// Esc 先关闭最上层下拉或弹层，没有弹层时退出设置，与 ChatGPT 桌面版一致。
function onEscKey(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  if (chat.paletteOpen || chat.dialog) return;
  if (closeTopmostPopover()) return;
  if (hasOpenOverlay()) return;
  closeSettings();
}
onMounted(() => {
  usageNow.value = Date.now();
  window.addEventListener("keydown", onEscKey);
  void refreshCleanupInventory();
});
// 回合结束写入新统计时刷新本地日期，保证跨天后今日/昨日对比仍指向正确日期。
watch(() => chat.usageStats, () => {
  usageNow.value = Date.now();
});
onUnmounted(() => window.removeEventListener("keydown", onEscKey));
</script>

<template>
  <!-- ChatGPT 桌面版式：设置以全屏弹层呈现，盖住对话区域，右上角或 Esc 关闭后回到会话。 -->
  <div class="settings-overlay" role="dialog" aria-modal="true" aria-label="设置">
    <header class="settings-topbar">
      <span class="settings-topbar-title">设置</span>
      <button type="button" class="settings-close" title="关闭设置" aria-label="关闭设置" @click="closeSettings">
        <el-icon :size="16"><Close /></el-icon>
      </button>
    </header>

    <div class="settings-body">
      <nav class="settings-nav" aria-label="设置分类">
        <label class="settings-search">
          <el-icon aria-hidden="true"><Search /></el-icon>
          <input v-model="searchQuery" type="search" placeholder="搜索设置" aria-label="搜索设置" />
        </label>
        <template v-for="group in visibleGroups" :key="group.label">
          <p class="settings-nav-group">{{ group.label }}</p>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            :class="['settings-nav-item', { active: activeCategory === item.id }]"
            @click="onCategory(item.id)"
          >
            {{ item.label }}
          </button>
        </template>
        <p class="settings-nav-hint">{{ chat.isElectron ? "桌面端" : "网页端" }}</p>
      </nav>

      <div class="settings-content">
        <section v-show="hitAny(aiRowLabels)" id="settings-ai" class="settings-cat">
          <h2>AI 能力</h2>
          <p class="cat-intro">这里每一项都即时生效；对话模式、语气等只影响之后的发送。</p>
          <div v-show="hit('对话模式')" class="settings-row is-wrap">
            <div class="settings-row-text">
              <p class="settings-row-title">对话模式</p>
              <p class="muted">{{ modeDescriptions[chat.thread.mode] || "选择此会话的回答方式" }}</p>
            </div>
            <el-popover ref="modePopRef" placement="bottom-end" :width="260" trigger="click">
              <template #reference>
                <button type="button" class="settings-select-btn" aria-label="选择对话模式">
                  <span>{{ modeOptions.find((item) => item.value === chat.thread.mode)?.label || "智能体" }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="对话模式">
                <button
                  v-for="item in modeOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="chat.thread.mode === item.value"
                  :class="['settings-menu-item', { active: chat.thread.mode === item.value }]"
                  @click="chat.setMode(item.value); hidePopover(modePopRef)"
                >
                  <span class="settings-menu-text">
                    <strong>{{ item.label }}</strong>
                    <em>{{ item.hint }}</em>
                  </span>
                  <el-icon v-if="chat.thread.mode === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('回复语气')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">回复语气</p>
              <p class="muted">控制助手说话的风格：友好更亲切，务实更直接。</p>
            </div>
            <el-popover ref="personalityPopRef" placement="bottom-end" :width="200" trigger="click">
              <template #reference>
                <button type="button" class="settings-select-btn" aria-label="选择回复语气">
                  <span>{{ personalityOptions.find((item) => item.value === chat.personality)?.label || "默认" }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="回复语气">
                <button
                  v-for="item in personalityOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="chat.personality === item.value"
                  :class="['settings-menu-item', { active: chat.personality === item.value }]"
                  @click="chat.setPersonality(item.value); hidePopover(personalityPopRef)"
                >
                  <span class="settings-menu-text"><strong>{{ item.label }}</strong></span>
                  <el-icon v-if="chat.personality === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('对话强度')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">对话强度</p>
              <p class="muted">推理力度越高回答越深入，耗时也更长；也可在输入框右下角随时切换。</p>
            </div>
            <el-select :model-value="chat.effort" class="settings-select" aria-label="对话强度" @change="(value: ReasoningEffort) => chat.setEffort(value)">
              <el-option v-for="item in effortOptions" :key="item.value" :value="item.value" :label="item.label" />
            </el-select>
          </div>
          <div v-show="hit('快速档')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">快速档</p>
              <p class="muted">开启后优先返回简短结果，减少等待；复杂任务建议关闭。</p>
            </div>
            <el-switch :model-value="chat.fast" @change="onSwitch(() => chat.setFast())" />
          </div>
          <div v-show="hit('自动分派')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">自动分派</p>
              <p class="muted">下达需求后由模型判断任务是否适合拆分；多部分且相互独立时自动派子智能体协作，简单或强依赖任务直接完成。</p>
            </div>
            <el-switch :model-value="chat.dispatchMode" @change="onSwitch(() => chat.setDispatchMode())" />
          </div>
          <div v-show="hit('智能体')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">智能体总开关</p>
              <p class="muted">允许模型调用工具、读写工作区文件与执行命令；关闭后全部按纯聊天回复。</p>
            </div>
            <el-switch :model-value="chat.agentMode" @change="onSwitch(() => chat.setAgentMode())" />
          </div>
          <div v-show="hit('长期记忆')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">长期记忆</p>
              <p class="muted">回合结束后自动提取记忆，并在后续对话中参考。</p>
            </div>
            <el-switch :model-value="chat.autoMemory" @change="onSwitch(() => chat.setAutoMemory())" />
          </div>
          <div v-show="hit('上下文自动压缩')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">上下文自动压缩</p>
              <p class="muted">上下文达到 85% 时自动压缩历史，压缩后按摘要继续对话。</p>
            </div>
            <el-switch :model-value="chat.autoCompact" @change="onSwitch(() => chat.setAutoCompact())" />
          </div>
          <div v-show="hit('完成通知')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">完成通知</p>
              <p class="muted">回合结束后发送系统通知，由主进程处理，不额外唤醒模型。</p>
            </div>
            <el-switch :model-value="chat.notifyOnDone" @change="onSwitch(() => chat.setNotifyOnDone())" />
          </div>
          <div v-show="hit('下一步提示')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">下一步提示</p>
              <p class="muted">任务完成后把下一步建议显示为输入框提示文案；按 Tab 可默认带入，Shift+Tab 切换下一条。</p>
            </div>
            <el-switch :model-value="chat.nextSteps" @change="onSwitch(() => chat.setNextSteps())" />
          </div>
        </section>

        <section id="settings-agent" v-show="hitAny(agentRowLabels)" class="settings-cat">
          <h2>工作区与权限</h2>
          <p class="cat-intro">工具执行范围由这里的权限决定；改动只影响之后的工具调用，不会追溯已执行的动作。</p>
          <div v-show="hit('执行权限')" class="settings-row is-wrap">
            <div class="settings-row-text">
              <p class="settings-row-title">执行权限</p>
              <p class="muted">{{ currentPermission.hint }}</p>
            </div>
            <el-popover ref="permissionPopRef" placement="bottom-end" :width="292" trigger="click">
              <template #reference>
                <button type="button" :class="['settings-select-btn', `perm-${currentPermission.value}`]" aria-label="选择执行权限">
                  <span class="perm-dot" :data-tone="currentPermission.tone"></span>
                  <span>{{ currentPermission.label }}</span>
                  <el-icon aria-hidden="true"><ArrowDown /></el-icon>
                </button>
              </template>
              <div class="settings-menu" role="menu" aria-label="执行权限">
                <button
                  v-for="item in permissionOptions"
                  :key="item.value"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="currentPermission.value === item.value"
                  :class="['settings-menu-item', { active: currentPermission.value === item.value }]"
                  @click="choosePermission(item.value)"
                >
                  <span class="perm-dot" :data-tone="item.tone" aria-hidden="true"></span>
                  <span class="settings-menu-text">
                    <strong>{{ item.label }}</strong>
                    <em>{{ item.hint }}</em>
                  </span>
                  <el-icon v-if="currentPermission.value === item.value" class="settings-menu-check" aria-hidden="true"><Check /></el-icon>
                </button>
              </div>
            </el-popover>
          </div>
          <div v-show="hit('剥离 AI 署名')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">剥离 AI 署名</p>
              <p class="muted">提交与合并信息在执行前自动移除 Co-Authored-By、Generated with 等机器人尾注，保留人类署名。</p>
            </div>
            <el-switch :model-value="chat.stripAgentCredits" @change="onSwitch(() => chat.setStripAgentCredits())" />
          </div>
          <div v-show="hit('工作区目录')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">工作区目录</p>
              <p class="muted">{{ chat.workspace.available && chat.workspace.cwd ? chat.workspace.cwd : "工作区未接入；桌面端启动后可在此查看或更换目录。" }}</p>
            </div>
            <button
              v-if="chat.isElectron && chat.workspace.available"
              type="button"
              class="settings-more"
              :disabled="chat.threads.some((item) => chat.isThreadLoading(item.id))"
              @click="chat.pickWorkspaceDirectory()"
            >更换目录</button>
          </div>
        </section>

        <section id="settings-features" v-show="hitAny(featureItems.map((feature) => feature.label))" class="settings-cat">
          <h2>功能开关</h2>
          <p class="cat-intro">关闭后隐藏对应入口（活动栏图标与本页「打开」按钮），不影响已保存的数据。</p>
          <template v-for="feature in featureItems" :key="feature.key">
            <div v-show="hit(feature.label)" class="settings-row">
              <div class="settings-row-text">
                <p class="settings-row-title">{{ feature.label }}</p>
                <p class="muted">{{ feature.description }}</p>
              </div>
              <div class="settings-row-actions">
                <button v-if="chat.featureToggles[feature.key]" type="button" class="settings-more" @click="router.push(feature.path)">打开</button>
                <el-switch :model-value="chat.featureToggles[feature.key]" @change="onSwitch(() => chat.setFeature(feature.key))" />
              </div>
            </div>
          </template>
        </section>

        <section id="settings-filter" v-show="hitAny(filterRowLabels)" class="settings-cat">
          <h2>敏感词过滤</h2>
          <p class="cat-intro">模型生成的回复、思考过程、计划、标题与工具说明在展示前统一过滤，命中的字符替换为 *；已有会话与自动提取的长期记忆会同步清理，用户输入保持原样。</p>
          <div v-show="hit('内置敏感词库')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">内置敏感词库</p>
              <p class="muted">内置广告、色情、涉枪涉爆、网址与政治五类词条，随应用提供、不可编辑。</p>
            </div>
            <span class="sensitive-count">{{ builtinSensitiveCount }} 条</span>
          </div>
          <div v-show="hit('自定义敏感词')" class="settings-row sensitive-row">
            <div class="settings-row-text">
              <p class="settings-row-title">自定义敏感词</p>
              <p class="muted">每行一个词，也可用逗号分隔；保存后立即生效并清理已有会话，默认包含「无头」。</p>
              <textarea
                v-model="sensitiveWordsDraft"
                class="sensitive-input"
                rows="5"
                placeholder="每行一个敏感词，例如：无头"
                aria-label="自定义敏感词"
              ></textarea>
              <div class="sensitive-actions">
                <button type="button" class="settings-more" @click="saveSensitiveWords">保存</button>
                <button type="button" class="settings-more" @click="resetSensitiveWords">恢复默认</button>
              </div>
            </div>
          </div>
        </section>

        <section id="settings-general" v-show="hitAny(generalRowLabels)" class="settings-cat">
          <h2>常规</h2>
          <div v-show="hit('模型连接')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">模型连接</p>
              <p class="muted">厂商预设、获取模型列表与思考等级统一在「模型配置」页随时修改。</p>
            </div>
            <button type="button" class="settings-more" @click="router.push('/model')">打开</button>
          </div>
          <div v-show="hit('快捷键')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">快捷键</p>
              <p class="muted">查看全部键盘快捷键。</p>
            </div>
            <button type="button" class="settings-more" @click="chat.openDialog('keymap')">查看</button>
          </div>
          <div v-show="hit('命令面板')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">命令面板</p>
              <p class="muted">按 Ctrl+K 搜索会话、切换页面或执行常用操作。</p>
            </div>
            <button type="button" class="settings-more" @click="chat.togglePalette(true)">打开</button>
          </div>
        </section>

        <section id="settings-appearance" v-show="hitAny(appearanceRowLabels)" class="settings-cat">
          <h2>外观与编辑</h2>

          <div v-show="hit('配色模式')" class="theme-section">
            <div class="theme-section-head">
              <div>
                <p class="settings-row-title">配色模式</p>
                <p class="muted">选择始终浅色、始终深色，或跟随系统外观自动切换。</p>
              </div>
            </div>
            <div class="theme-mode-grid" role="radiogroup" aria-label="配色模式">
              <button
                v-for="mode in THEME_MODE_OPTIONS"
                :key="mode.value"
                type="button"
                role="radio"
                :aria-checked="chat.colorMode === mode.value"
                :class="['theme-mode-card', { active: chat.colorMode === mode.value }]"
                @click="chat.setColorMode(mode.value)"
              >
                <div class="theme-visual" :class="`is-${mode.value}`" :style="modeCardStyle(mode.value)">
                  <template v-if="mode.value === 'system'">
                    <span class="theme-visual-half light" :style="themeCssVariables(chat.activeColorTheme, 'light')"></span>
                    <span class="theme-visual-half dark" :style="themeCssVariables(chat.activeColorTheme, 'dark')"></span>
                  </template>
                  <template v-else>
                    <span class="theme-visual-rail"></span>
                    <span class="theme-visual-main">
                      <i class="theme-visual-line"></i>
                      <i class="theme-visual-chip"></i>
                      <i class="theme-visual-line short"></i>
                    </span>
                  </template>
                </div>
                <span class="theme-mode-meta">
                  <span class="theme-mode-name">
                    <el-icon aria-hidden="true">
                      <Monitor v-if="mode.value === 'system'" />
                      <Sunny v-else-if="mode.value === 'light'" />
                      <Moon v-else />
                    </el-icon>
                    {{ mode.label }}
                  </span>
                  <span class="theme-mode-hint">{{ mode.hint }}</span>
                </span>
                <span v-if="chat.colorMode === mode.value" class="theme-mode-check" aria-hidden="true"><el-icon><Check /></el-icon></span>
              </button>
            </div>
          </div>

          <div v-show="hitAny(['主题', '创建主题', '添加主题'])" class="theme-section">
            <div class="theme-section-head">
              <div>
                <p class="settings-row-title">主题</p>
                <p class="muted">内置与自定义配色，点击卡片立即应用；支持复制、编辑和删除自定义主题。</p>
              </div>
              <div class="theme-section-actions">
                <button type="button" class="settings-more" title="基于当前主题创建并编辑自定义配色" @click="openCreateTheme">
                  <el-icon aria-hidden="true"><Plus /></el-icon>创建主题
                </button>
                <button type="button" class="settings-more" title="将当前主题快速添加为自定义副本" @click="openAddTheme">
                  <el-icon aria-hidden="true"><Brush /></el-icon>添加主题
                </button>
              </div>
            </div>
            <div class="theme-grid">
              <div
                v-for="theme in chat.colorThemes"
                :key="theme.id"
                :class="['theme-card', { active: chat.colorThemeId === theme.id }]"
                :style="themeCardStyle(theme)"
              >
                <button
                  type="button"
                  class="theme-card-select"
                  :aria-pressed="chat.colorThemeId === theme.id"
                  :aria-label="`使用主题 ${theme.name}`"
                  @click="chat.setColorTheme(theme.id)"
                >
                  <span class="theme-card-swatches" aria-hidden="true">
                    <span class="theme-swatch" :style="{ background: swatchBackground(theme, 'light') }"><el-icon><Sunny /></el-icon></span>
                    <span class="theme-swatch is-dark" :style="{ background: swatchBackground(theme, 'dark') }"><el-icon><Moon /></el-icon></span>
                  </span>
                  <span class="theme-card-body">
                    <span class="theme-card-name">
                      <strong>{{ theme.name }}</strong>
                      <em class="theme-card-tag">{{ theme.builtin ? "内置" : "自定义" }}</em>
                    </span>
                    <span class="theme-card-desc">{{ theme.description || "自定义配色" }}</span>
                  </span>
                </button>
                <div class="theme-card-actions">
                  <button v-if="!theme.builtin" type="button" class="theme-card-icon" :title="`编辑 ${theme.name}`" :aria-label="`编辑 ${theme.name}`" @click="editTheme(theme)">
                    <el-icon aria-hidden="true"><EditPen /></el-icon>
                  </button>
                  <button type="button" class="theme-card-icon" :title="`复制 ${theme.name}`" :aria-label="`复制 ${theme.name}`" @click="duplicateTheme(theme)">
                    <el-icon aria-hidden="true"><CopyDocument /></el-icon>
                  </button>
                  <button v-if="!theme.builtin" type="button" class="theme-card-icon is-danger" :title="`删除 ${theme.name}`" :aria-label="`删除 ${theme.name}`" @click="removeTheme(theme)">
                    <el-icon aria-hidden="true"><Delete /></el-icon>
                  </button>
                </div>
                <span v-if="chat.colorThemeId === theme.id" class="theme-card-check" aria-hidden="true"><el-icon><Check /></el-icon></span>
              </div>
            </div>
          </div>

          <div v-show="hit('发送键')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">发送键</p>
              <p class="muted">{{ chat.sendWithEnter ? "按 Enter 直接发送消息" : "按 Ctrl+Enter 发送消息" }}</p>
            </div>
            <el-switch :model-value="chat.sendWithEnter" @change="onSwitch(() => chat.setSendWithEnter())" />
          </div>
          <div v-show="hit('布局密度')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">布局密度</p>
              <p class="muted">{{ chat.density === "compact" ? "紧凑布局，显示更多内容" : "舒适布局，行距更宽松" }}</p>
            </div>
            <el-switch :model-value="chat.density === 'compact'" @change="onSwitch(() => chat.setDensity())" />
          </div>
          <div v-show="hit('Vim 编辑')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">Vim 编辑</p>
              <p class="muted">输入框启用 Vim 按键习惯。</p>
            </div>
            <el-switch :model-value="chat.vimMode" @change="onSwitch(() => chat.setVim())" />
          </div>
        </section>

        <section id="settings-data" v-show="hitAny(dataRowLabels)" class="settings-cat">
          <h2>数据与隐私</h2>
          <div v-show="hit('本地缓存目录') || hit('更换数据目录')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">本地缓存目录</p>
              <p class="muted">{{ cacheDirectory ? cacheDirectory : "网页预览：会话和附件保存在当前浏览器的 IndexedDB 中。" }}</p>
            </div>
            <button v-if="chat.isElectron && cacheDirectory" v-show="hit('更换数据目录')" type="button" class="settings-more" @click="onChangeDirectory">更换</button>
          </div>
          <div v-show="hit('导出全部会话') || hit('导出当前会话') || hit('导入备份')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">备份与恢复</p>
              <p class="muted">导出不含 API Key；导入按会话 id 合并，不清空现有记录。</p>
            </div>
            <div class="settings-row-actions">
              <button type="button" class="settings-more" @click="chat.exportBackup()">导出全部</button>
              <button type="button" class="settings-more" @click="chat.exportThread('markdown')">导出当前</button>
              <button type="button" class="settings-more" @click="backupInput?.click()">导入</button>
              <input ref="backupInput" class="file-input" type="file" accept="application/json,.json" @change="onImport" />
            </div>
          </div>
          <p v-if="directoryError" class="muted">{{ directoryError }}</p>
        </section>

        <section id="settings-usage" v-show="hit('用量统计') || hitAny(usageRowLabels)" class="settings-cat">
          <div class="usage-head">
            <div>
              <h2>用量统计</h2>
              <p class="cat-intro">按本地自然日聚合每回合的 token 与耗时，最多保留 {{ USAGE_STATS_RETENTION_DAYS }} 天；只保存在本机缓存，不包含对话内容。</p>
            </div>
            <button type="button" class="settings-more" :disabled="!usageRows.length" @click="exportUsageStats">导出 JSON</button>
          </div>
          <div class="usage-compare">
            <div class="usage-card">
              <span class="usage-card-label">今日缓存命中率</span>
              <strong>{{ formatPercent(usageToday?.cacheHitRate ?? null) }}</strong>
              <span :class="['usage-delta', usageCacheDelta.tone]">{{ usageCacheDelta.text }}</span>
              <em>昨日 {{ formatPercent(usageYesterday?.cacheHitRate ?? null) }}</em>
            </div>
            <div class="usage-card">
              <span class="usage-card-label">平均回合耗时</span>
              <strong>{{ formatUsageDuration(usageToday?.avgTurnMs ?? null) }}</strong>
              <span :class="['usage-delta', usageDurationDelta.tone]">{{ usageDurationDelta.text }}</span>
              <em>昨日 {{ formatUsageDuration(usageYesterday?.avgTurnMs ?? null) }}</em>
            </div>
            <div class="usage-card">
              <span class="usage-card-label">输出速度</span>
              <strong>{{ formatTokensPerSecond(usageToday?.outputPerSecond) }}</strong>
              <span :class="['usage-delta', usageSpeedDelta.tone]">{{ usageSpeedDelta.text }}</span>
              <em>昨日 {{ formatTokensPerSecond(usageYesterday?.outputPerSecond) }}</em>
            </div>
            <div class="usage-card">
              <span class="usage-card-label">今日回合数</span>
              <strong>{{ usageToday?.turns ?? 0 }}</strong>
              <span :class="['usage-delta', usageTurnsDelta.tone]">{{ usageTurnsDelta.text }}</span>
              <em>完成 {{ usageToday?.completedTurns ?? 0 }} · 昨日 {{ usageYesterday?.turns ?? 0 }}</em>
            </div>
          </div>
          <p v-if="!usageToday && !usageYesterday" class="muted usage-empty">完成回合后，这里会按日期记录缓存命中率、回合耗时与输出速度。</p>
          <table v-if="usageRows.length" class="usage-table">
            <thead>
              <tr>
                <th>日期</th>
                <th>回合</th>
                <th>缓存命中率</th>
                <th>平均耗时</th>
                <th>输出速度</th>
                <th>输出 token</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="day in usageRows" :key="day.date">
                <td>{{ day.date }}</td>
                <td>{{ day.turns }}</td>
                <td>{{ formatPercent(day.cacheHitRate) }}</td>
                <td>{{ formatUsageDuration(day.avgTurnMs) }}</td>
                <td>{{ formatTokensPerSecond(day.outputPerSecond) }}</td>
                <td>{{ day.outputTokens.toLocaleString("zh-CN") }}</td>
              </tr>
            </tbody>
          </table>
          <p class="cleanup-footnote">口径：缓存命中率 = 缓存输入 token / 输入 token；平均耗时 = 回合端到端耗时 / 回合数（含工具执行与等待）；输出速度 = 输出 token / 回合耗时。失败或中断的回合也计入耗时与回合数。</p>
        </section>

        <section id="settings-storage" v-show="!searchQuery.trim() || hitAny(storageRowLabels)" class="settings-cat">
          <div class="storage-head">
            <div>
              <h2>设备存储</h2>
              <p class="cat-intro">查看保存在本机的聊天、子智能体产物、归档记录与工作树副本占用；统计基于打开此分类或点击刷新时的快照，临时聊天不计入磁盘占用。</p>
            </div>
            <button type="button" class="settings-more" :disabled="storageLoading || storageBusy" @click="refreshDeviceStorage">{{ storageLoading ? "统计中…" : "刷新统计" }}</button>
          </div>
          <div v-if="storageError" class="storage-error" role="alert">
            <p>无法统计存储空间用量，请尝试刷新。</p>
            <span>{{ storageError }}</span>
            <button type="button" class="settings-more" :disabled="storageLoading" @click="refreshDeviceStorage">重试</button>
          </div>
          <template v-else-if="deviceStorage">
            <div class="storage-overview">
              <div class="storage-total">
                <span>应用占用总大小</span>
                <strong>{{ formatStorageBytes(deviceStorage.totalBytes) }}</strong>
                <span class="muted">缓存目录：{{ cacheDirectory || "浏览器本地缓存（IndexedDB）" }}</span>
              </div>
              <div class="storage-bar" role="img" aria-label="设备存储分类占比">
                <span
                  v-for="segment in storageSegments"
                  :key="segment.key"
                  :class="['storage-seg', `is-${segment.key}`]"
                  :style="{ width: segment.percent + '%' }"
                  :title="`${segment.label}：${formatStorageBytes(segment.bytes)}`"
                ></span>
              </div>
              <div class="storage-legend">
                <div v-for="segment in storageSegments" :key="segment.key" class="storage-legend-item">
                  <span :class="['storage-dot', `is-${segment.key}`]"></span>
                  <span>{{ segment.label }}</span>
                  <strong>{{ formatStorageBytes(segment.bytes) }}</strong>
                </div>
              </div>
            </div>
            <div class="storage-detail">
              <h3>聊天存储空间占用明细</h3>
              <div v-for="segment in storageSegments" :key="segment.key" class="storage-detail-row">
                <div class="storage-detail-main">
                  <span :class="['storage-dot', `is-${segment.key}`]"></span>
                  <span class="storage-detail-label">{{ segment.label }}</span>
                  <span class="storage-detail-desc">{{ segment.description }}</span>
                </div>
                <span class="storage-detail-size">{{ formatStorageBytes(segment.bytes) }}</span>
              </div>
            </div>
            <div class="storage-actions">
              <div class="storage-action-card">
                <h3>管理工作树</h3>
                <p>查看应用数据目录下的分支任务副本；可保留最近若干个并清理较旧的副本。</p>
                <p class="storage-action-stats">{{ worktreeStorage ? `${worktreeStorage.count} 个工作树副本 · ${formatStorageBytes(deviceStorage.worktreeBytes)}` : "等待读取工作树" }}</p>
                <button type="button" class="settings-more" :disabled="storageLoading || storageBusy" @click="openWorktreeManager">管理工作树</button>
              </div>
              <div class="storage-action-card">
                <h3>管理已归档的聊天</h3>
                <p>恢复或永久删除单个已归档聊天；恢复后回到会话列表并成为当前会话。</p>
                <p class="storage-action-stats">{{ deviceStorage.archivedCount }} 个已归档聊天 · {{ formatStorageBytes(deviceStorage.archivedBytes) }}</p>
                <button type="button" class="settings-more" :disabled="storageBusy" @click="openArchivedManager">管理已归档聊天</button>
              </div>
              <div class="storage-action-card">
                <h3>清理旧聊天</h3>
                <p>按最后更新时间筛选旧聊天，先查看聊天内容及其子智能体产物，再选择永久删除。</p>
                <p class="storage-action-stats">支持 7 天至 1 年前未更新的会话</p>
                <button type="button" class="settings-more" :disabled="storageBusy" @click="openOldChatManager">清理旧聊天</button>
              </div>
            </div>
            <div class="storage-folders">
              <h3>各文件夹的存储用量</h3>
              <div class="storage-detail-row">
                <div class="storage-detail-main">
                  <span class="storage-detail-label">会话缓存</span>
                  <span class="storage-detail-desc">{{ cacheDirectory || "浏览器本地缓存（IndexedDB）" }}</span>
                </div>
                <span class="storage-detail-size">{{ formatStorageBytes(deviceStorage.chatBytes + deviceStorage.subagentBytes + deviceStorage.archivedBytes + deviceStorage.sharedBytes) }}</span>
              </div>
              <div class="storage-detail-row">
                <div class="storage-detail-main">
                  <span class="storage-detail-label">工作树副本</span>
                  <span class="storage-detail-desc">{{ worktreeStorage?.directory || "应用数据目录下 worktrees" }}</span>
                </div>
                <span class="storage-detail-size">{{ formatStorageBytes(deviceStorage.worktreeBytes) }}</span>
              </div>
              <div class="storage-detail-row">
                <div class="storage-detail-main">
                  <span class="storage-detail-label">后端运行数据</span>
                  <span class="storage-detail-desc">{{ backendStorage?.dataDirectory || "后端服务数据目录" }}</span>
                </div>
                <span class="storage-detail-size">{{ formatStorageBytes(deviceStorage.otherBytes) }}</span>
              </div>
            </div>
          </template>
          <p v-else class="muted storage-empty">正在读取存储统计…</p>
          <p class="cleanup-footnote">统计为本地大小估算：会话缓存按当前持久化 JSON 估算，工作树副本由后端递归统计目录内容；共享历史记录包含草稿、输入历史、用量统计、记忆、技能、项目与最近删除。</p>
        </section>

        <section id="settings-cleanup" v-show="!searchQuery.trim() || hit('数据清理') || visibleCleanupItems.length > 0" class="settings-cat">
          <div class="cleanup-head">
            <div>
              <h2>数据清理</h2>
              <p class="cat-intro">分项列出本工具生成并保存在本机的数据。每次只清理选中的区域，支持多选批量删除；设置、模型连接与 API Key、工作区文件及其他配置不会被清理。</p>
            </div>
            <button type="button" class="settings-more" :disabled="cleanupLoading || cleanupBusy" @click="refreshCleanupInventory">{{ cleanupLoading ? "刷新中…" : "刷新统计" }}</button>
          </div>
          <div class="cleanup-toolbar">
            <span class="cleanup-selected">已选 {{ selectedCleanupItems.length }} 项</span>
            <div class="cleanup-toolbar-actions">
              <button type="button" class="settings-more" :disabled="cleanupBusy || !selectableVisibleItems.length" @click="toggleAllCleanup">{{ allVisibleSelected ? "取消全选" : "全选可清理项" }}</button>
              <button type="button" class="settings-more" :disabled="cleanupBusy || !selectedCleanupItems.length" @click="clearCleanupSelection">清空选择</button>
              <button type="button" class="cleanup-delete" :disabled="cleanupBusy || !selectedCleanupItems.length" @click="confirmCleanup">{{ cleanupBusy ? "正在清理…" : `删除所选（${selectedCleanupItems.length}）` }}</button>
            </div>
          </div>
          <p v-if="backendStorageError || automations.error || automations.storageError" class="cleanup-error" role="alert">后端数据读取异常：{{ backendStorageError || automations.storageError || automations.error }}</p>
          <div v-if="cleanupResult" class="cleanup-result" role="status">
            <p v-if="cleanupResult.succeeded.length" class="cleanup-result-ok">已清理：{{ cleanupResult.succeeded.join("、") }}</p>
            <div v-if="cleanupResult.failed.length" class="cleanup-result-fail">
              <p>以下项目未清理：</p>
              <ul>
                <li v-for="failure in cleanupResult.failed" :key="failure.label">{{ failure.label }}：{{ failure.message }}</li>
              </ul>
            </div>
          </div>
          <div v-for="group in cleanupGroups" :key="group.label" v-show="group.items.some(hitCleanupItem)" class="cleanup-group">
            <p class="cleanup-group-title">{{ group.label }}</p>
            <label
              v-for="item in group.items"
              :key="item.id"
              v-show="hitCleanupItem(item)"
              :class="['cleanup-item', { disabled: item.disabled, selected: isCleanupSelected(item) }]"
            >
              <input
                type="checkbox"
                class="cleanup-check"
                :checked="isCleanupSelected(item)"
                :disabled="item.disabled || cleanupBusy"
                @change="toggleCleanupItem(item)"
              />
              <span class="cleanup-item-main">
                <span class="cleanup-item-head">
                  <strong>{{ item.label }}</strong>
                  <span class="cleanup-item-summary">{{ item.summary }}</span>
                </span>
                <span class="cleanup-item-desc">{{ item.description }}</span>
                <span v-if="item.disabledReason && item.disabledReason !== item.summary" class="cleanup-item-block">{{ item.disabledReason }}</span>
              </span>
            </label>
          </div>
          <p class="cleanup-footnote">未列入清理范围：对话与模型设置（含 API Key）、工作流供应商与角色配置、MCP 与钩子配置、工作区目标与用户工作区文件、临时聊天。</p>
        </section>

        <el-descriptions v-show="!searchQuery.trim()" class="settings-list" :column="1" border>
          <el-descriptions-item label="产品">998_code · {{ chat.isElectron ? "桌面端" : "网页端" }}</el-descriptions-item>
          <el-descriptions-item label="后端地址">{{ apiBaseUrl }}</el-descriptions-item>
          <el-descriptions-item label="会话">{{ chat.threads.length }} · 归档 {{ chat.archivedThreads.length }} · 最近删除 {{ chat.deletedThreads.length }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <el-dialog
      v-model="themeDialogOpen"
      :title="themeDialogTitle"
      width="min(780px, 94vw)"
      class="theme-dialog"
      append-to-body
      :close-on-click-modal="false"
      @closed="themeDialogError = ''"
    >
      <div class="theme-editor">
        <div class="theme-editor-preview">
          <div class="theme-editor-preview-head">
            <span class="theme-editor-label">实时预览</span>
            <div class="theme-editor-tabs" role="tablist" aria-label="预览方案">
              <button type="button" role="tab" :aria-selected="themeDialogMode === 'light'" :class="['theme-editor-tab', { active: themeDialogMode === 'light' }]" @click="themeDialogMode = 'light'">
                <el-icon aria-hidden="true"><Sunny /></el-icon>浅色
              </button>
              <button type="button" role="tab" :aria-selected="themeDialogMode === 'dark'" :class="['theme-editor-tab', { active: themeDialogMode === 'dark' }]" @click="themeDialogMode = 'dark'">
                <el-icon aria-hidden="true"><Moon /></el-icon>深色
              </button>
            </div>
          </div>
          <div class="theme-preview-window" :style="themeDraftPreviewStyle">
            <div class="theme-preview-rail">
              <span class="theme-preview-dot is-active"></span>
              <span class="theme-preview-dot"></span>
              <span class="theme-preview-dot"></span>
              <span class="theme-preview-rail-line"></span>
              <span class="theme-preview-rail-line short"></span>
            </div>
            <div class="theme-preview-stage">
              <div class="theme-preview-head">
                <span class="theme-preview-avatar"></span>
                <span class="theme-preview-title"></span>
              </div>
              <div class="theme-preview-bubble is-assistant">
                <span></span>
                <span class="short"></span>
              </div>
              <div class="theme-preview-bubble is-user"></div>
              <div class="theme-preview-card">
                <span class="theme-preview-card-dot"></span>
                <span></span>
              </div>
              <div class="theme-preview-composer">
                <span></span>
                <i></i>
              </div>
            </div>
          </div>
        </div>

        <div class="theme-editor-fields">
          <label class="theme-field">
            <span class="theme-field-label">主题名称</span>
            <input
              v-model="themeDraft.name"
              class="theme-name-input"
              type="text"
              maxlength="32"
              placeholder="例如：晨雾"
              @input="themeDialogError = ''"
            />
          </label>

          <div v-for="scheme in themeColorSchemes" :key="scheme" class="theme-editor-scheme">
            <h4 class="theme-editor-scheme-title">
              <el-icon aria-hidden="true"><Sunny v-if="scheme === 'light'" /><Moon v-else /></el-icon>
              {{ scheme === "light" ? "浅色配色" : "深色配色" }}
            </h4>
            <div class="theme-color-grid">
              <label v-for="field in themeCoreFields" :key="field.key" class="theme-color-field" :title="field.hint">
                <span class="theme-color-label">{{ field.label }}</span>
                <span class="theme-color-control">
                  <span class="theme-color-swatch" :style="colorSwatchStyle(themeDraft[scheme][field.key])">
                    <input
                      type="color"
                      class="theme-color-picker"
                      :value="themeDraft[scheme][field.key]"
                      :aria-label="`${scheme === 'light' ? '浅色' : '深色'}${field.label}`"
                      @input="onThemeColorInput(scheme, field.key, $event)"
                    />
                  </span>
                  <input
                    v-model="themeDraft[scheme][field.key]"
                    class="theme-color-hex"
                    type="text"
                    maxlength="7"
                    spellcheck="false"
                    :aria-label="`${scheme === 'light' ? '浅色' : '深色'}${field.label}十六进制值`"
                    @blur="normalizeDraftColor(scheme, field.key)"
                    @input="themeDialogError = ''"
                  />
                </span>
              </label>
            </div>
          </div>
        </div>

        <p v-if="themeDialogError" class="theme-editor-error" role="alert">{{ themeDialogError }}</p>
      </div>
      <template #footer>
        <div class="theme-dialog-footer">
          <button type="button" class="settings-more" @click="themeDialogOpen = false">取消</button>
          <button type="button" class="theme-save-btn" @click="submitThemeDraft">保存主题</button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="worktreeDialogOpen"
      title="管理工作树"
      width="min(860px, 94vw)"
      append-to-body
      :close-on-click-modal="false"
      @closed="worktreeError = ''; worktreeResult = null"
    >
      <div class="storage-dialog">
        <div class="storage-dialog-head">
          <div>
            <p>应用数据目录下由分支任务创建的工作树副本。运行中的副本始终保留，清理后无法恢复。</p>
            <p class="muted">{{ worktreeStorage?.directory || "正在读取工作树目录…" }}</p>
          </div>
          <button type="button" class="settings-more" :disabled="worktreeLoading || worktreeBusy" @click="refreshWorktreeStorage">{{ worktreeLoading ? "读取中…" : "刷新列表" }}</button>
        </div>
        <p v-if="worktreeError" class="storage-error" role="alert">{{ worktreeError }}</p>
        <div class="storage-toolbar">
          <label class="storage-inline-field">
            保留最近
            <select v-model.number="worktreeKeepCount" class="storage-select" :disabled="worktreeBusy">
              <option v-for="count in worktreeKeepOptions" :key="count" :value="count">{{ count }} 个</option>
            </select>
          </label>
          <button type="button" class="settings-more" :disabled="worktreeLoading || worktreeBusy || !worktreeEntries.length" @click="selectWorktreesForCleanup">选择较旧副本</button>
          <span class="storage-toolbar-note">已选 {{ selectedWorktrees.length }} 个 · {{ formatStorageBytes(selectedWorktreeBytes) }}</span>
          <button type="button" class="storage-danger" :disabled="worktreeBusy || !selectedWorktrees.length" @click="confirmRemoveWorktrees">{{ worktreeBusy ? "清理中…" : `清理所选（${selectedWorktrees.length}）` }}</button>
        </div>
        <div v-if="worktreeResult" class="cleanup-result" role="status">
          <p v-if="worktreeResult.succeeded.length" class="cleanup-result-ok">已清理：{{ worktreeResult.succeeded.join("、") }}</p>
          <div v-if="worktreeResult.failed.length" class="cleanup-result-fail">
            <p>以下工作树副本未清理：</p>
            <ul>
              <li v-for="failure in worktreeResult.failed" :key="failure.label">{{ failure.label }}：{{ failure.message }}</li>
            </ul>
          </div>
        </div>
        <div class="storage-list">
          <p v-if="!worktreeEntries.length" class="storage-empty">{{ worktreeLoading ? "正在读取工作树副本…" : "暂无托管工作树副本。" }}</p>
          <label
            v-for="entry in worktreeEntries"
            :key="entry.id"
            :class="['storage-item', { selected: !entry.active && worktreeSelectedIds.includes(entry.id), disabled: entry.active }]"
          >
            <input
              type="checkbox"
              :checked="!entry.active && worktreeSelectedIds.includes(entry.id)"
              :disabled="entry.active || worktreeBusy"
              @change="toggleWorktreeSelection(entry)"
            />
            <span class="storage-item-main">
              <span class="storage-item-head">
                <strong>{{ entry.branch || "未命名分支" }}</strong>
                <span v-if="entry.active" class="storage-badge is-running">运行中</span>
                <span class="storage-item-size">{{ formatStorageBytes(entry.sizeBytes) }}</span>
              </span>
              <span class="storage-item-meta">{{ entry.repositoryPath || "未知仓库" }} · 更新于 {{ formatStorageTime(entry.modifiedAt) }}</span>
              <span class="storage-item-meta">{{ entry.path }}</span>
            </span>
          </label>
        </div>
        <p class="cleanup-footnote">按数量选择时保留最近更新的副本并自动跳过运行中的副本；删除前仍会二次确认。</p>
      </div>
    </el-dialog>

    <el-dialog
      v-model="archivedDialogOpen"
      title="管理已归档的聊天"
      width="min(760px, 94vw)"
      append-to-body
      :close-on-click-modal="false"
    >
      <div class="storage-dialog">
        <p class="storage-dialog-desc">已归档聊天保留完整消息与工具记录，不计入侧栏活动会话。恢复后会切换到该聊天；删除会永久移除且不进入最近删除。</p>
        <div class="storage-list">
          <p v-if="!archivedEntries.length" class="storage-empty">暂无已归档的聊天。</p>
          <div v-for="entry in archivedEntries" :key="entry.id" class="storage-item">
            <div class="storage-item-main">
              <div class="storage-item-head">
                <strong>{{ entry.title }}</strong>
                <span v-if="entry.running" class="storage-badge is-running">运行中</span>
                <span class="storage-item-size">{{ formatStorageBytes(entry.bytes) }}</span>
              </div>
              <span class="storage-item-meta">{{ entry.itemCount }} 条记录 · 更新于 {{ formatStorageTime(entry.updatedAt) }}</span>
              <span v-if="entry.running" class="storage-item-block">正在运行，请先停止后再删除</span>
            </div>
            <div class="storage-item-actions">
              <button type="button" class="settings-more" :disabled="storageBusy || entry.running" @click="restoreArchivedChat(entry.id)">恢复</button>
              <button type="button" class="storage-danger-link" :disabled="storageBusy || entry.running" @click="deleteArchivedChat(entry)">删除</button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="oldChatDialogOpen"
      title="清理旧聊天"
      width="min(900px, 94vw)"
      append-to-body
      :close-on-click-modal="false"
    >
      <div class="storage-dialog">
        <div class="storage-toolbar">
          <label class="storage-inline-field">
            筛选最后更新早于
            <select v-model.number="oldChatDays" class="storage-select" :disabled="storageBusy">
              <option v-for="days in oldChatDayOptions" :key="days" :value="days">{{ days >= 365 ? "1 年前" : `${days} 天前` }}</option>
            </select>
          </label>
          <span class="storage-toolbar-note">找到 {{ oldChatCandidates.length }} 个旧聊天 · {{ formatStorageBytes(oldChatsBytes) }}</span>
          <button type="button" class="settings-more" :disabled="storageBusy || !selectableOldChats.length" @click="toggleAllOldChats">{{ allOldChatsSelected ? "取消全选" : "全选可清理" }}</button>
          <button type="button" class="storage-danger" :disabled="storageBusy || !selectedOldChats.length" @click="confirmDeleteOldChats">{{ storageBusy ? "正在删除…" : `永久删除所选（${selectedOldChats.length}）` }}</button>
        </div>
        <div class="storage-list storage-old-list">
          <p v-if="!oldChatCandidates.length" class="storage-empty">该时间范围内没有可清理的旧聊天。</p>
          <div v-for="candidate in oldChatCandidates" :key="candidate.id" class="storage-old-item">
            <div :class="['storage-item', { selected: !candidate.running && oldChatSelectedIds.includes(candidate.id), disabled: candidate.running }]">
              <input
                type="checkbox"
                :checked="!candidate.running && oldChatSelectedIds.includes(candidate.id)"
                :disabled="candidate.running || storageBusy"
                @change="toggleOldChatSelection(candidate)"
              />
              <span class="storage-item-main">
                <span class="storage-item-head">
                  <strong>{{ candidate.title || "未命名会话" }}</strong>
                  <span v-if="candidate.archived" class="storage-badge is-archived">已归档</span>
                  <span v-if="candidate.running" class="storage-badge is-running">运行中</span>
                  <span class="storage-item-size">{{ formatStorageBytes(candidate.bytes) }}</span>
                </span>
                <span class="storage-item-meta">{{ candidate.messageCount }} 条消息 · {{ candidate.subagentCount }} 个子智能体（{{ candidate.subagentOutputCount }} 条产出） · 更新于 {{ formatStorageTime(candidate.updatedAt) }}</span>
                <span v-if="candidate.running" class="storage-item-block">{{ candidate.blockReason }}</span>
              </span>
              <button type="button" class="settings-more storage-preview-toggle" @click="toggleOldChatPreview(candidate.id)">{{ oldChatExpandedIds.includes(candidate.id) ? "收起" : "查看" }}</button>
            </div>
            <div v-if="oldChatExpandedIds.includes(candidate.id)" class="storage-chat-preview">
              <p class="storage-preview-title">聊天内容（最近 {{ candidate.preview.messages.length }} / 共 {{ candidate.preview.messageTotal }} 条消息）</p>
              <div v-if="candidate.preview.messages.length">
                <div v-for="message in candidate.preview.messages" :key="message.id" class="storage-preview-msg">
                  <span class="storage-preview-role">{{ previewRoleLabel(message.role) }}</span>
                  <p class="storage-preview-text">{{ message.text }}</p>
                </div>
              </div>
              <p v-else class="muted">没有可预览的消息文本。</p>
              <p class="storage-preview-title">子智能体（{{ candidate.preview.subagents.length }} / 共 {{ candidate.preview.subagentTotal }} 个）</p>
              <div v-if="candidate.preview.subagents.length">
                <div v-for="subagent in candidate.preview.subagents" :key="subagent.id" class="storage-preview-subagent">
                  <div class="storage-preview-subagent-head">
                    <strong>{{ subagent.title || "子任务" }}</strong>
                    <span class="storage-badge">{{ subagent.role || "子智能体" }}</span>
                    <span class="storage-preview-status">{{ previewSubagentStatus(subagent.status) }}</span>
                  </div>
                  <p v-if="subagent.output" class="storage-preview-text">{{ subagent.output }}</p>
                  <p v-else-if="subagent.error" class="storage-preview-error">{{ subagent.error }}</p>
                  <p v-else class="muted storage-preview-text">暂无产出文本。</p>
                </div>
              </div>
              <p v-else class="muted">该聊天没有子智能体记录。</p>
            </div>
          </div>
        </div>
        <p class="cleanup-footnote">永久删除不会进入最近删除，也无法恢复；不会删除工作区文件、工作树副本或模型配置。运行中的聊天需先停止后才可选择。</p>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
/* 敏感词过滤设置：内置词条数量与自定义词编辑区，控件间距用外边距，不依赖 gap。 */
.settings-row.sensitive-row {
  display: block;
}
.sensitive-count {
  flex: 0 0 auto;
  color: var(--muted);
  font-size: 12.5px;
}
.sensitive-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: 10px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--ink) 18%, var(--line));
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  resize: vertical;
}
.sensitive-input:focus {
  border-color: color-mix(in srgb, var(--accent) 50%, var(--line));
}
.sensitive-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}
.sensitive-actions .settings-more + .settings-more {
  margin-left: 8px;
}
</style>
