<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown, Check, Close, Search } from "@element-plus/icons-vue";
import { useAutomationsStore } from "../../stores/automations";
import { useChatStore } from "../../stores/chat";
import { cacheDirectory, chooseCacheDirectory, setCacheDirectory, retryChatCache } from "../../lib/chat-cache";
import { cleanupBackendData, estimateJsonBytes, fetchBackendDataStorage, formatStorageBytes, isOrdinaryConversation, type BackendCleanupTarget, type BackendDataStorage } from "../../lib/data-cleanup";
import type { ChatMode, Personality, ReasoningEffort } from "../../lib/chat-types";
import { PERMISSION_LEVELS, confirmFullAccess, permissionLevelOf } from "../../lib/permission-levels";
import { downloadBlob } from "../../lib/workbench-helpers";
import { USAGE_STATS_RETENTION_DAYS, compareUsageDays, formatPercent, formatUsageDuration, localDateKey, previousLocalDateKey, recentUsageDays, summarizeUsageDay, type UsageDaySummary, type UsageMetricDelta } from "../../lib/usage-stats";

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
// ChatGPT 式分组导航：每组含若干分类，分类下列出该区的设置项名称供搜索过滤。
const navGroups = computed(() => [
  {
    label: "智能",
    items: [
      { id: "ai", label: "AI 能力", rows: ["对话模式", "自动分派", "对话强度", "快速档", "回复语气", "智能体", "长期记忆", "上下文自动压缩", "完成通知", "下一步提示"] },
      { id: "agent", label: "工作区与权限", rows: ["执行权限", "剥离 AI 署名", "工作区目录"] },
      { id: "features", label: "功能开关", rows: ["技能"] },
    ],
  },
  {
    label: "应用",
    items: [
      { id: "general", label: "常规", rows: ["模型连接", "快捷键", "命令面板"] },
      { id: "appearance", label: "外观与编辑", rows: ["发送键", "布局密度", "主题", "Vim 编辑"] },
    ],
  },
  {
    label: "数据",
    items: [
      { id: "data", label: "数据与隐私", rows: ["本地缓存目录", "更换数据目录", "导出全部会话", "导出当前会话", "导入备份"] },
      { id: "usage", label: "用量统计", rows: usageRowLabels },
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
const appearanceRowLabels = ["发送键", "布局密度", "主题", "Vim 编辑"];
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
              <p class="muted">下达需求后由模型自动拆分子任务，多个子智能体分工协作完成。</p>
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
              <p class="muted">对话过长时自动压缩历史，保持回复质量与速度。</p>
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
              <p class="muted">任务完成后在回复下方给出下一步建议；按 Tab 可快捷填入输入框，也可单条关闭。</p>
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
          <div v-show="hit('主题')" class="settings-row">
            <div class="settings-row-text">
              <p class="settings-row-title">主题</p>
              <p class="muted">{{ chat.theme === "dark" ? "深色主题" : "浅色主题" }}</p>
            </div>
            <el-switch :model-value="chat.theme === 'dark'" @change="onSwitch(() => chat.setTheme())" />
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
  </div>
</template>
