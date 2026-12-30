<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, shallowRef, watch, type Component } from "vue";
import { ArrowLeft, ArrowRight, Check, Download, Film, MagicStick, Plus, Refresh, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useFramePlayer } from "./use-frame-player";
import { statusLabels, type AnimePromptTemplate, type AnimeReference, type ConnectionProfile, type ConsistencyReport, type ContextInput, type EnhanceConfig, type EnhanceOverride, type EnhancePreset, type EnhanceRegion, type FrameHistory, type FrameQuality, type ImageApi, type ImageEnhanceInfo, type LibraryAsset, type LibraryKind, type LocalDiffusionStatus, type Project, type ProjectSummary, type ReferenceKind, type RequestLog, type Status, type TaskCenterConfig, type TaskEvent, type TaskItem, type TaskPriority, type VideoFormat } from "./anime-types";
import ModelConnectionDialog from "./components/model-connection-dialog.vue";

// X6 及画布仅在用户进入上下文视图后加载。
const StoryContextGraph = defineAsyncComponent(() => import("./components/story-context-graph.vue"));
// 剪辑器只在首次进入时加载，离开视图保留本次未保存的时间线。
const VideoEditor = defineAsyncComponent(() => import("./components/video-editor.vue"));
// 生产默认走同源地址（页面由后端或打包壳直接提供）；独立部署时用 VITE_API_BASE_URL 覆盖。
const apiBase = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "");
const form = ref({ prompt: "", style: "日系二维动画，清晰线稿，赛璐璐上色", frameCount: 12, fps: 8, size: "1536x864", useThreeJs: false, enhanceEnabled: true, enhancePreset: "anime" as EnhancePreset, enhanceStrength: 70, enhanceTeacher: false, enhanceRounds: 2, enhanceTarget: 80, enhanceProfile: "", series: "", episode: "" as number | "", script: "" });
// 图像增强模块状态与可用预设、已训练配置。
const enhanceInfo = ref<ImageEnhanceInfo | null>(null);
const enhanceFeedback = ref("");
const enhanceBusy = ref(false);
const defaultEnhancePresets: ImageEnhanceInfo["presets"] = [
  { id: "anime", label: "动画电影", description: "强化线稿与赛璐璐上色，提升清晰度和电影感。" },
  { id: "realistic", label: "自然写实", description: "轻度降噪、锐化与层次优化。" },
  { id: "comic", label: "国漫质感", description: "提高对比、饱和度与锐度并轻微加颗粒。" },
  { id: "custom", label: "自定义", description: "只使用显式配置的参数或训练配置。" },
];
const enhancePresets = computed(() => enhanceInfo.value?.presets?.length ? enhanceInfo.value.presets : defaultEnhancePresets);
const enhanceProfiles = computed(() => enhanceInfo.value?.profiles || []);
const enhanceAvailable = computed(() => enhanceInfo.value?.available !== false);
// 当前片段正在编辑的增强配置，保存后影响之后的生成、重绘与手动增强。
const projectEnhance = ref<EnhanceConfig>({ enabled: true, preset: "anime", strength: 70, teacher: false, teacherRounds: 2, targetScore: 80 });
const projectRegion = ref<EnhanceRegion>({ x: 0.25, y: 0.25, width: 0.5, height: 0.5 });
// 单帧增强覆盖草稿：可单独指定预设、强度或局部区域。
const frameOverride = ref<{ enabled: boolean; preset: "" | EnhancePreset; strength: number | null; regionEnabled: boolean; region: EnhanceRegion }>({
  enabled: false, preset: "", strength: null, regionEnabled: false, region: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 },
});
const frameOverrideSaving = ref(false);
// 当前帧与上一历史版本的画质指标，用于增强前后 A/B 对比。
const frameQuality = ref<FrameQuality | null>(null);
const frameQualityLoading = ref(false);
// 训练配置导入、改名与说明编辑状态。
const profileEditingId = ref("");
const profileLabelInput = ref("");
const profileDescriptionInput = ref("");
const profileBusy = ref(false);
const profileImportInput = ref<HTMLInputElement | null>(null);
// 本地扩散设置与模型状态。
const useLocalDiffusion = ref(false);
const localStatus = ref<LocalDiffusionStatus | null>(null);
const localStatusLoading = ref(false);
const localStatusError = ref("");
const localSettingsOpen = ref(false);
const localDirectoryInput = ref("");
const localPythonInput = ref("");
const localProviderInput = ref("DmlExecutionProvider");
const localSteps = ref(24);
const localCfg = ref(7);
const localSeed = ref(1234);
const localNegative = ref("");
const localUpscale = ref(true);
const localUpscaleBlend = ref(0.75);
const localContinue = ref(true);
const localStrength = ref(0.55);
// 跨项目素材库与帧间一致性检查。
const libraryAssets = ref<LibraryAsset[]>([]);
const libraryOpen = ref(false);
const libraryLoading = ref(false);
const libraryUploading = ref(false);
const libraryError = ref("");
const libraryKindFilter = ref<"" | LibraryKind>("");
const libraryUploadKind = ref<LibraryKind>("character");
const libraryName = ref("");
const libraryDescription = ref("");
const libraryTags = ref("");
const libraryInput = ref<HTMLInputElement | null>(null);
const libraryKindLabels: Record<LibraryKind, string> = { character: "角色", outfit: "服装", scene: "场景", style: "画风" };
const consistencyOpen = ref(false);
const consistencyReport = ref<ConsistencyReport | null>(null);
const consistencyLoading = ref(false);
const consistencyError = ref("");
// 开发环境自动训练入口：临时填写模型地址、Key 与模型，训练结果写入模块内置配置。
const devTrainOpen = ref(false);
const devTrainBaseUrl = ref("https://meapi.space/v1");
const devTrainApiKey = ref("");
const devTrainModel = ref("gpt-6.3-astra");
const devTrainSamples = ref(4);
const devTrainPrompt = ref("");
const devTraining = ref(false);
const devTrainFeedback = ref("");
const devTrainModelOptions = ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-sol", "gpt-6-sol", "gpt-5.6-sol"];
const storyPromptLimit = 16000;
const storyPromptInput = ref<HTMLTextAreaElement | null>(null);
const storyFocused = ref(false);
const storyComposing = ref(false);
const storySuppressedPrompt = ref("");
const storySuggestion = ref<{ source: string; text: string }>();
// idle 等待输入或已处理，loading 等待模型，error 联想失败。
const storySuggestionState = ref<"idle" | "loading" | "error">("idle");
const styleLibraryComponent = shallowRef<Component>();
const styleLibraryDialog = ref<{ open: () => void } | null>(null);
const styleLibraryLoading = ref(false);
type ModelConnection = { baseUrl: string; apiKey: string; model: string; imageApi?: ImageApi };
// chat 对应 Chat Completions；responses 对应 Responses，缺省时由后端按原连接判断。
type PlannerApi = "chat" | "responses";
type PlannerConnection = ModelConnection & { plannerApi?: PlannerApi; imageVerified?: boolean; textVerified?: boolean };
const planner = ref<PlannerConnection>({ baseUrl: "", apiKey: "", model: "", imageApi: "images" });
type SavedModelSettings = { planner: PlannerConnection; image: ModelConnection; profiles?: ConnectionProfile[]; activeProfileId?: string; storage?: { root: string; scope: string; keyProtection?: string } };
const keyProtection = ref("");
// 已保存的多套文字模型连接，便于在多个服务商之间切换。
const savedProfiles = ref<ConnectionProfile[]>([]);
const activeProfileId = ref("");
const profileName = ref("");
// 最近模型请求摘要，用于排查耗时与失败原因，不包含请求体与密钥。
const requestLogs = ref<RequestLog[]>([]);
const logsOpen = ref(false);
const logsLoading = ref(false);
// 保存主模型时保全旧配置中的图片凭据。
let savedImageSettings: ModelConnection | undefined;
// 常用 OpenAI 兼容入口只作地址预填；模型仍允许手动输入任意名称。
type ModelProvider = { id: string; label: string; baseUrl: string; models: string[] };
const modelProviders: ModelProvider[] = [
  { id: "custom", label: "自定义", baseUrl: "", models: [] },
  { id: "openai", label: "OpenAI", baseUrl: "https://api.openai.com/v1", models: ["gpt-6.1-sol", "gpt-4o-mini", "gpt-4.1-mini", "gpt-4o", "gpt-4.1"] },
  { id: "deepseek", label: "DeepSeek", baseUrl: "https://api.deepseek.com", models: ["deepseek-flash", "deepseek-v4-pro"] },
  { id: "openrouter", label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", models: [] },
  { id: "gemini", label: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", models: [] },
  { id: "qwen", label: "阿里云通义千问", baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", models: ["qwen-plus", "qwen-max", "qwen-turbo"] },
  { id: "moonshot", label: "月之暗面 Kimi", baseUrl: "https://api.moonshot.cn/v1", models: ["kimi-k2-0711-preview", "moonshot-v1-32k"] },
  { id: "zhipu", label: "智谱 GLM", baseUrl: "https://open.bigmodel.cn/api/paas/v4", models: ["glm-4-plus", "glm-4-air", "glm-4-flash"] },
  { id: "zhipu-coding", label: "智谱 GLM Coding Plan", baseUrl: "https://open.bigmodel.cn/api/v1", models: ["glm-5.3-flash"] },
  { id: "meapi", label: "meapi.space", baseUrl: "https://meapi.space/v1", models: ["gpt-6.2-sol", "gpt-6.1-sol", "gpt-6-sol"] },
];
const providerId = ref("custom");
const settingsFeedback = ref("");
const savedSettingsPath = ref("");
const imageChecking = ref(false);
const imageCheckError = ref("");
// 选择服务商时更新该入口的常见文字模型。
const selectedProvider = computed(() => modelProviders.find(item => item.id === providerId.value) || modelProviders[0]);
// 配置标记表示用于分镜和逐帧 HTML 的文字连接已通过检测。
const modelConnectionReady = computed(() => planner.value.textVerified === true && modelReady(planner.value));
// 目录、请求进度和提示对应当前模型连接。
type ModelCatalog = { models: string[]; loading: boolean; feedback: { type: "loading" | "success" | "warning" | "error"; message: string } | null };
const modelCatalog = ref<ModelCatalog>({ models: [], loading: false, feedback: null });
let settingsSaveQueued = false;
let settingsSavePromise: Promise<void> | undefined;
const project = ref<Project | null>(null);
const projects = ref<ProjectSummary[]>([]);
const error = ref("");
const busy = ref(false);
const historyLoading = ref(false);
const deletingProjectId = ref("");
const historyError = ref("");
// 加载失败的首帧封面回退为图标，避免历史列表反复请求坏图。
const coverFailures = ref(new Set<string>());
// 后台任务队列摘要与面板状态。
const taskQueue = ref<TaskItem[]>([]);
const queueOpen = ref(false);
const queueLoading = ref(false);
const queueCenter = ref({ concurrency: 2, active: 0, queued: 0 });
const taskConfig = ref<TaskCenterConfig>({ concurrency: 2, pricePerFrame: 0, currency: "CNY" });
const taskConfigOpen = ref(false);
const taskConfigSaving = ref(false);
const taskConfigDraft = ref<{ concurrency: number; pricePerFrame: number; currency: string; maxPendingFrames: number | "" }>({ concurrency: 2, pricePerFrame: 0, currency: "CNY", maxPendingFrames: "" });
const taskEvents = ref<TaskEvent[]>([]);
const notificationPermission = ref<NotificationPermission>(typeof Notification !== "undefined" ? Notification.permission : "denied");
let lastTaskEventSequence = 0;
let queueTimer: ReturnType<typeof setInterval> | undefined;
// 运行诊断与版本更新状态。
type DiagnosticsSummary = {
  generatedAt: string; version: string;
  runtime: { node: string; platform: string; arch: string; packaged: boolean; uptimeSeconds: number; memoryMB: number };
  paths: { runtimeRoot: string; outputRoot: string };
  capabilities: { ffmpeg: boolean };
  checks: Array<{ id: string; label: string; ok: boolean; hint: string }>;
  projects: { total: number; byStatus: Record<string, number>; active: number; queued: number };
  edits: { total: number; exporting: number; failed: number };
  media: { total: number; video: number; audio: number };
  localDiffusion: { ready: boolean; directory: string; executionProvider: string; python: string; modelsReady: number; modelsTotal: number; issues: string[] };
  settingsStorage?: { root: string; scope: string; keyProtection?: string };
  taskCenter?: { concurrency: number; active: number; queued: number };
  recentRequestFailures: Array<{ time: string; endpoint: string; error?: string; status?: number }>;
};
type UpdateInfo = { currentVersion: string; latestVersion?: string; updateAvailable: boolean; checked: boolean; message?: string; error?: string; notes?: string; url?: string };
const diagnosticsOpen = ref(false);
const diagnosticsLoading = ref(false);
const diagnosticsData = ref<DiagnosticsSummary | null>(null);
const diagnosticsError = ref("");
const updateInfo = ref<UpdateInfo | null>(null);
const updateChecking = ref(false);
// 故事模板库与系列分组设置。
const promptTemplates = ref<AnimePromptTemplate[]>([]);
const selectedTemplateId = ref("");
const templateBusy = ref(false);
const selectedTemplate = computed(() => promptTemplates.value.find((item) => item.id === selectedTemplateId.value));
// 当前帧的历史重绘版本与对比状态。
const frameHistory = ref<FrameHistory | null>(null);
const frameHistoryLoading = ref(false);
const frameHistoryError = ref("");
const compareRevision = ref<number | null>(null);
const compareSplit = ref(50);
// 角色或风格参考图上传状态。
const referenceKind = ref<ReferenceKind>("character");
const referenceName = ref("");
const referenceUploading = ref(false);
const referenceInput = ref<HTMLInputElement | null>(null);
// 制作记录的搜索、状态筛选与批量删除选择。
const historySearch = ref("");
const historyStatus = ref<"" | Status>("");
const historySelecting = ref(false);
const selectedHistoryIds = ref<string[]>([]);
const backupInput = ref<HTMLInputElement | null>(null);
const backupImporting = ref(false);
// 影片导出格式、画质与编码速度预设。
const exportFormat = ref<VideoFormat>("mp4");
const exportQuality = ref<"high" | "standard" | "small">("standard");
const exportPreset = ref<"veryfast" | "fast" | "medium" | "slow">("fast");
const capabilities = ref<{ ffmpeg: boolean; error?: string; enhance?: boolean } | null>(null);
const modelConnectionDialog = ref<{ open: () => void; close: () => void } | null>(null);
const storyboardOpen = ref(false);
const timelinePage = ref(0);
const previewFps = ref(8);
const canvas = ref<HTMLCanvasElement | null>(null);
const exportingOriginals = ref(false);
const importInput = ref<HTMLInputElement | null>(null);
const framePrompt = ref("");
const inspectorOpen = ref(false);
const batchOpen = ref(false);
const batchIndices = ref<number[]>([]);
const batchPrompt = ref("");
const batchFeedback = ref("");
// 提交时记住各帧的原版本，用实际替换结果显示进度和待重试帧。
const batchRevisions = ref<Map<number, number> | null>(null);
const graphOpen = ref(false);
const graphLoaded = ref(false);
const editorOpen = ref(false);
const editorLoaded = ref(false);
const editorBusy = ref(false);
const editorSourceId = ref("");
const editorSourceSequence = ref(0);
const continuation = ref<{ source: ProjectSummary; instruction: string } | null>(null);
const contextInstruction = ref("");
const feedback = ref("");
const savedStoryboard = ref("");
const projectDrafts = ref<Record<string, { title: string; consistency: string; frames: Project["frames"]; frameRenderer?: Project["frameRenderer"]; instruction: string }>>({});
let pollTimer: ReturnType<typeof setTimeout> | undefined;
let selectedVersion = 0;
let disposed = false;
const requests = new AbortController();

// 制作页的输入停下来后才能联想，组词期间和主动关闭后保留原文字。
const storyCanSuggest = computed(() => {
  const prompt = form.value.prompt;
  return modelConnectionReady.value && !graphOpen.value && !editorOpen.value && storyFocused.value && !storyComposing.value
    && Boolean(prompt.trim()) && prompt.length < storyPromptLimit && prompt !== storySuppressedPrompt.value;
});
// 只有与当前正文完全匹配、且能在字数限制内追加的联想才展示。
const visibleStorySuggestion = computed(() => {
  const suggestion = storySuggestion.value;
  const prompt = form.value.prompt;
  return storyCanSuggest.value && suggestion?.source === prompt && prompt.length + suggestion.text.length <= storyPromptLimit
    ? suggestion.text : "";
});

// 活跃任务才轮询；历史任务和空白页不持续请求。
const running = computed(() => Boolean(project.value && ["planning", "generating", "exporting"].includes(project.value.status)));
// 将独立帧数、目标帧率转换为实际时长。
const draftDuration = computed(() => (form.value.frameCount / form.value.fps).toFixed(2));
// 当前预览参数与表单分开，查看旧任务不会修改新建草稿。
const projectId = computed(() => project.value?.id || "");
// 仅已成功落盘的图片参与原画预览。
const completedCount = computed(() => project.value?.completedFrames || 0);
// 进度只计算已落盘原图，不虚构生成进度。
const progress = computed(() => project.value ? Math.round(project.value.completedFrames / project.value.frameCount * 100) : 0);
// 时间轴每页只渲染 24 帧，长序列不创建几千个图片节点。
const visibleFrames = computed(() => project.value?.frames.slice(timelinePage.value * 24, timelinePage.value * 24 + 24) || []);
// 只能选择当前组已经生成的原画，选中状态可跨组保留。
const selectableGroup = computed(() => visibleFrames.value.filter(frame => frame.index <= completedCount.value).map(frame => frame.index));
// 本组全部选中时，组操作只取消本组原画。
const batchGroupSelected = computed(() => selectableGroup.value.length > 0 && selectableGroup.value.every(index => batchIndices.value.includes(index)));
// 生成、重绘、导出、原图归档或 GIF 编码时锁定重绘输入和选择。
const redrawLocked = computed(() => running.value || busy.value || exportingOriginals.value || gifExporting.value);
// 版本未增加的帧仍待处理，暂停或失败后可用同一要求继续重绘。
const pendingBatchIndices = computed(() => {
  const current = project.value;
  const revisions = batchRevisions.value;
  if (!current || !revisions) return [];
  return [...revisions].filter(([index, revision]) => (current.frames[index - 1].revision || 0) <= revision).map(([index]) => index);
});
// 失败或暂停且没有分镜或原画的任务可原地重新生成分镜。
const canPlan = computed(() => Boolean(project.value && ["failed", "paused"].includes(project.value.status) && !project.value.frames.length && !project.value.completedFrames));
// 有完整帧序且仍缺原画时，可以开始生成或继续补帧。
const canGenerate = computed(() => Boolean(project.value?.frames.length === project.value?.frameCount && !running.value && project.value && project.value.completedFrames < project.value.frameCount));
// 图片齐全后可使用不同高帧率再次导出。
const canExport = computed(() => Boolean(project.value && completedCount.value === project.value.frameCount && !running.value && capabilities.value?.ffmpeg));
// 图片版本递增后通知播放器丢弃解码缓存，让重绘立即出现在预览中。
const frameRevision = computed(() => project.value?.frames.reduce((sum, frame) => sum + (frame.revision || 0), 0) || 0);
const { currentFrame, playing, loading, previewError, loop, toggle, seek, stop } = useFramePlayer(canvas, projectId, completedCount, previewFps, frameUrl, frameRevision);
// 当前帧详情始终对应播放器定位，不随时间轴分页改变。
const selectedFrame = computed(() => project.value?.frames[currentFrame.value - 1]);
// 切换片段或服务端配置更新后同步增强编辑区，保留本地未保存改动直到切换任务。
watch([projectId, () => project.value?.enhance], () => {
  const value = project.value?.enhance;
  if (!project.value) return;
  projectEnhance.value = value
    ? { enabled: value.enabled === true, preset: value.preset ?? "anime", strength: value.strength ?? 70, teacher: value.teacher === true, teacherRounds: value.teacherRounds ?? 1, targetScore: value.targetScore ?? 80, ...(value.profile ? { profile: value.profile } : {}), ...(value.teacherPrompt ? { teacherPrompt: value.teacherPrompt } : {}), ...(value.region ? { region: { ...value.region } } : {}) }
    : { enabled: true, preset: "anime", strength: 70, teacher: false, teacherRounds: 2, targetScore: 80 };
  if (value?.region) projectRegion.value = { ...value.region };
}, { immediate: true });
// 比较可编辑的分镜与上下文要求，直接生成片段只比较上下文。
const projectDirty = computed(() => {
  const current = project.value;
  if (!current) return false;
  const storyboardDirty = !current.directHtml && !current.completedFrames && storyboardKey(current) !== savedStoryboard.value;
  return storyboardDirty || Boolean(current.context && contextInstruction.value !== current.context.instruction);
});

// 比较可编辑的分镜与渲染方式，识别需要暂存的草稿。
function storyboardKey(value: Pick<Project, "title" | "consistency" | "frames" | "frameRenderer">) { return JSON.stringify({ title: value.title, consistency: value.consistency, frameRenderer: value.frameRenderer, frames: value.frames.map(({ index, prompt }) => ({ index, prompt })) }); }
// 按关键词和状态筛选制作记录，关键词匹配标题、剧情、标签与生图模型。
const visibleHistory = computed(() => {
  const keyword = historySearch.value.trim().toLowerCase();
  return projects.value.filter((item) => {
    if (historyStatus.value && item.status !== historyStatus.value) return false;
    if (!keyword) return true;
    return [item.title, item.prompt, item.imageModel || "", item.series || "", ...(item.tags || [])].some(text => text.toLowerCase().includes(keyword));
  });
});
// 当前筛选结果是否已全部选中，用于全选按钮文案。
const historyAllSelected = computed(() => visibleHistory.value.length > 0 && visibleHistory.value.every(item => selectedHistoryIds.value.includes(item.id)));
// 任务队列中处于运行状态的数量，显示在队列入口上。
const activeTaskCount = computed(() => taskQueue.value.filter(item => ["planning", "generating", "exporting"].includes(item.status)).length);
// 本地扩散模式状态与就绪提示。
const localReady = computed(() => localStatus.value?.ready === true);
const localStatusSummary = computed(() => {
  if (localStatusLoading.value && !localStatus.value) return "正在检测本地模型…";
  const value = localStatus.value;
  if (!value) return localStatusError.value || "尚未检测本地扩散环境";
  if (value.ready) return `已就绪 · ${value.executionProvider === "DmlExecutionProvider" ? "DirectML" : "CPU"} · ${value.python.version || "Python"}`;
  return value.issues[0] || "本地扩散未就绪";
});
const projectIsLocal = computed(() => Boolean(project.value?.localDiffusion));
const visibleLibraryAssets = computed(() => libraryAssets.value.filter((asset) => !libraryKindFilter.value || asset.kind === libraryKindFilter.value));
const consistencyOutliers = computed(() => consistencyReport.value?.outliers || []);

// 本次会话中按任务暂存分镜、渲染方式与独立改动，供切换或刷新任务时恢复。
function rememberProjectDraft() {
  const current = project.value;
  if (!current || running.value) return;
  if (projectDirty.value) projectDrafts.value[current.id] = { title: current.title, consistency: current.consistency, frames: current.directHtml ? [] : current.frames.map((frame) => ({ ...frame })), frameRenderer: current.frameRenderer, instruction: contextInstruction.value };
  else delete projectDrafts.value[current.id];
}

// 只在切换帧或服务端提示词变化时同步，轮询不会覆盖正在编辑的重绘提示词。
watch([projectId, currentFrame, () => selectedFrame.value?.prompt], () => { framePrompt.value = selectedFrame.value?.prompt || ""; });
// 手动逐帧或播放跨页时，将当前原画带到可见的时间轴分组。
watch(currentFrame, (index) => { timelinePage.value = Math.floor((index - 1) / 24); });
// 切换片段时清空批量草稿，避免将一段的选帧和调整要求用到另一段。
watch(projectId, () => { resetBatch(); consistencyReport.value = null; consistencyError.value = ""; frameQuality.value = null; }, { flush: "sync" });
// 同步当前帧的增强覆盖草稿与已保存覆盖；切换帧或服务端更新时重新读取。
watch([projectId, currentFrame, () => JSON.stringify(project.value?.frameEnhance || {})], () => {
  const override = project.value?.frameEnhance?.[String(currentFrame.value)];
  frameOverride.value = {
    enabled: Boolean(override), preset: override?.preset ?? "", strength: override?.strength ?? null,
    regionEnabled: Boolean(override?.region), region: override?.region ? { ...override.region } : { x: 0.25, y: 0.25, width: 0.5, height: 0.5 },
  };
}, { immediate: true });
// 展开详情时加载当前帧与上一历史版本的画质指标，供 A/B 对比使用。
watch([projectId, currentFrame, () => selectedFrame.value?.revision, inspectorOpen], () => {
  frameQuality.value = null;
  if (inspectorOpen.value && project.value && currentFrame.value <= project.value.completedFrames) void loadFrameQuality();
});
// 本地模式下关闭教师重绘，避免不支持的增强组合提交到本地扩散任务。
watch(useLocalDiffusion, (value) => { if (value) form.value.enhanceTeacher = false; });
// 切换片段或服务端要求改变时同步输入，轮询不覆盖未保存的改动。
watch([projectId, () => project.value?.context?.instruction], () => { contextInstruction.value = projectDrafts.value[projectId.value]?.instruction ?? project.value?.context?.instruction ?? ""; });
// 进入画布时停止原画播放，避免隐藏预览仍在解码和绘制。
watch(graphOpen, (value) => { if (value) stop(); });
// 进入剪辑视图后暂停隐藏的原画预览，避免同时解码两个播放器。
watch(editorOpen, (value) => { if (value) stop(); });
// 切换帧、重绘或展开详情时重新读取历史版本，并退出旧版本的对比状态。
watch([projectId, currentFrame, frameRevision, inspectorOpen, completedCount], () => {
  compareRevision.value = null; frameHistory.value = null; frameHistoryError.value = "";
  if (inspectorOpen.value && completedCount.value) void loadFrameHistory();
});
// 任务进入或离开运行状态时刷新队列摘要，保持头部活跃数量准确。
watch(running, () => { void loadTasks(); });

// 输入停顿后仅请求一次，正文或焦点变化时取消旧联想，避免过期建议写回。
watch([() => form.value.prompt, storyCanSuggest], ([prompt, canSuggest], _previous, onCleanup) => {
  storySuggestionState.value = "idle";
  if (!canSuggest || storySuggestion.value?.source === prompt) return;
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    storySuggestionState.value = "loading";
    try {
      const result = await request<{ suggestion: unknown }>("models/continue-story", "POST", { prompt, planner: planner.value }, controller.signal);
      if (controller.signal.aborted) return;
      if (typeof result?.suggestion === "string") storySuggestion.value = { source: prompt, text: result.suggestion };
      storySuggestionState.value = "idle";
    } catch {
      if (!controller.signal.aborted) storySuggestionState.value = "error";
    }
  }, 600);
  onCleanup(() => {
    clearTimeout(timer);
    controller.abort();
  });
});

// 离开输入区时结束本轮联想，也清理可能尚未提交的输入法状态。
function blurStoryPrompt() {
  storyFocused.value = false;
  storyComposing.value = false;
}

// 仅当联想可用时接管普通 Tab，Esc 可关闭当前联想。
function handleStoryPromptKeydown(event: KeyboardEvent) {
  if (event.isComposing || storyComposing.value) return;
  if (event.key === "Escape" && storyCanSuggest.value) storySuppressedPrompt.value = form.value.prompt;
  if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || !visibleStorySuggestion.value) return;
  event.preventDefault();
  acceptStorySuggestion();
}

// 追加到正文末尾并移动光标，等用户继续编辑才发起下一次联想。
function acceptStorySuggestion() {
  const suggestion = visibleStorySuggestion.value;
  if (!suggestion) return;
  const prompt = form.value.prompt + suggestion;
  storySuppressedPrompt.value = prompt;
  form.value.prompt = prompt;
  // 等文本框同步表单值后，再把光标和滚动位置移到新增内容末尾。
  void nextTick(() => {
    const input = storyPromptInput.value;
    if (!input || input.value !== prompt) return;
    input.setSelectionRange(prompt.length, prompt.length);
    input.scrollTop = input.scrollHeight;
  });
}

// 首次点击才加载文本库，组件挂载成功后再打开弹窗。
async function openStyleLibrary() {
  if (styleLibraryLoading.value) return;
  if (!styleLibraryComponent.value) {
    styleLibraryLoading.value = true;
    try {
      styleLibraryComponent.value = (await import("./commonDialog/style-library-dialog.vue")).default;
      await nextTick();
    } catch {
      ElMessage.error("文本库加载失败，请重试");
      return;
    } finally {
      styleLibraryLoading.value = false;
    }
  }
  if (!graphOpen.value && !editorOpen.value) styleLibraryDialog.value?.open();
}

// 视图切换不销毁剪辑工作区，当前请求未结束时保持原选择。
function switchView(view: "project" | "graph" | "edit") {
  if (busy.value || editorBusy.value) return;
  graphOpen.value = view === "graph"; editorOpen.value = view === "edit";
  if (graphOpen.value) graphLoaded.value = true;
  if (editorOpen.value) editorLoaded.value = true;
}

// 从已完成片段或上下文节点直接进入剪辑，并用递增序号支持重复加入同一素材。
function openVideoEditor(id = "") {
  if (busy.value || editorBusy.value) return;
  editorSourceId.value = id; editorSourceSequence.value++; switchView("edit");
}

// 查看源片段时只切换制作视图，剪辑器中的本地时间线继续保留。
async function openEditorSource(id: string) {
  if (busy.value || editorBusy.value) return;
  await selectProject(id); if (project.value?.id === id) switchView("project");
}

// 所有动漫请求使用同一后端入口，独立联想可在正文变化时单独取消。
async function request<T>(path: string, method = "GET", body?: unknown, signal = requests.signal): Promise<T> {
  const response = await fetch(`${apiBase}/api/anime/${path}`, { method, signal,
    headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  // 非法网关等场景可能返回非 JSON 响应，解析失败时保留状态码提示而不是抛语法错误。
  const data = await response.json().catch(() => null) as (T & { error?: string; message?: string }) | null;
  if (!response.ok) throw Object.assign(new Error(data?.error || data?.message || `请求失败：${response.status}`), { status: response.status });
  if (!data) throw new Error("服务返回了无法解析的响应");
  return data as T;
}

// 统一构造唯一原图地址，可由浏览器缓存复用。
function frameUrl(index: number) { return `${apiBase}/api/anime/projects/${projectId.value}/frames/${index}?v=${project.value?.frames[index - 1]?.revision || 0}`; }

// 时间轴与封面使用后端缓存的缩略图，避免列表加载全尺寸原图。
function thumbUrl(index: number) { return `${apiBase}/api/anime/projects/${projectId.value}/frames/${index}/thumbnail.png?v=${project.value?.frames[index - 1]?.revision || 0}`; }
// 制作记录封面缩略图地址，随记录更新时间更新缓存。
function projectThumbUrl(item: ProjectSummary) { return `${apiBase}/api/anime/projects/${item.id}/frames/1/thumbnail.png?v=${encodeURIComponent(item.updatedAt)}`; }
// 缩略图生成失败时退回完整原图，保证时间轴仍可辨认。
function handleThumbError(event: Event, index: number) {
  const img = event.target as HTMLImageElement;
  if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.src = frameUrl(index); }
}
// 历史列表封面缩略图失败时先退回原图，原图也失败再保留占位图标。
function handleCoverError(event: Event, item: ProjectSummary) {
  const img = event.target as HTMLImageElement;
  if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.src = `${apiBase}/api/anime/projects/${item.id}/frames/1?v=${encodeURIComponent(item.updatedAt)}`; }
  else coverFailures.value.add(item.id);
}
// 历史版本原图地址，版本号在重绘后不再变化，可长期缓存。
function historyUrl(index: number, revision: number) { return `${apiBase}/api/anime/projects/${projectId.value}/frames/${index}/history/${revision}`; }

// 更新选中任务和历史摘要，为待生成的分镜草稿恢复编辑面板。
function applyProject(value: Project, restoreDraft = false) {
  if (project.value?.id !== value.id) { stop(); previewFps.value = value.fps; timelinePage.value = 0; storyboardOpen.value = !value.directHtml && value.status === "ready"; inspectorOpen.value = false; continuation.value = null; }
  savedStoryboard.value = value.directHtml ? "" : storyboardKey(value);
  const local = restoreDraft ? projectDrafts.value[value.id] : undefined;
  if (!restoreDraft) delete projectDrafts.value[value.id];
  project.value = local && !value.directHtml && !value.completedFrames && local.frames.length === value.frameCount ? { ...value, title: local.title, consistency: local.consistency, frameRenderer: local.frameRenderer, frames: local.frames.map((frame) => ({ ...frame })) } : value;
  if (batchRevisions.value && !running.value) {
    const remaining = pendingBatchIndices.value;
    const count = batchRevisions.value.size - remaining.length;
    const ending = value.status === "failed" ? "重绘中断" : "已暂停";
    batchFeedback.value = remaining.length ? `${ending}，已重绘 ${count} 帧，剩余 ${remaining.length} 帧可重试。` : `已重绘 ${count} 帧。`;
    batchIndices.value = remaining;
    if (!remaining.length) batchPrompt.value = "";
    batchRevisions.value = null;
  }
  contextInstruction.value = local?.instruction ?? value.context?.instruction ?? "";
  const { frames, consistency, ...summary } = value;
  projects.value = [summary, ...projects.value.filter((item) => item.id !== value.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  try { localStorage.setItem("anime-active-project", value.id); } catch { /* 存储不可用不影响当前制作。 */ }
  schedulePoll();
}

// 上下文响应只更新关联数据，保留当前屏幕中尚未保存的分镜编辑。
function applyContextProject(value: Project) {
  rememberProjectDraft();
  // 明确保存的要求优先于同节点旧暂存，分镜编辑仍保留，避免之后生图把新要求覆盖回旧值。
  if (projectDrafts.value[value.id]) projectDrafts.value[value.id].instruction = value.context?.instruction || "";
  applyProject(value, true);
}

// 每次收到响应后再安排下一次查询，避免慢请求叠加。
function schedulePoll() {
  clearTimeout(pollTimer);
  if (!running.value || disposed) return;
  pollTimer = setTimeout(async () => {
    const id = project.value?.id;
    const version = selectedVersion;
    try {
      const value = await request<Project>(`projects/${id}`);
      if (!disposed && version === selectedVersion) applyProject(value);
      // 瞬时失败（后端重启、代理 502）不能冻结运行中任务的进度，继续按间隔重试。
    } catch (cause) {
      if (!disposed && version === selectedVersion) {
        error.value = cause instanceof Error ? cause.message : "进度读取失败，请刷新任务";
        schedulePoll();
      }
    }
  }, 1200);
}

// 切换历史任务时丢弃旧请求结果，防止较慢响应覆盖新任务。
async function selectProject(id: string) {
  if (busy.value) return;
  rememberProjectDraft(); feedback.value = "";
  const version = ++selectedVersion;
  clearTimeout(pollTimer); stop(); error.value = ""; busy.value = true;
  try { const value = await request<Project>(`projects/${id}`); if (!disposed && version === selectedVersion) { applyProject(value, true); if (projectDirty.value) feedback.value = "已恢复此片段在本次会话中尚未保存的修改"; } }
  catch (cause) {
    if (!disposed && version === selectedVersion) {
      error.value = cause instanceof Error ? cause.message : "任务读取失败";
      // 屏幕上仍是原任务时恢复其轮询，运行中的进度不因一次切换失败而冻结。
      schedulePoll();
    }
  }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 确认后删除指定记录。删除当前片段时切换到最近记录，并清除原预览和草稿。
async function deleteProject(item: ProjectSummary) {
  if (busy.value || editorBusy.value || exportingOriginals.value) return;
  try {
    await ElMessageBox.confirm(`删除「${item.title}」后，该片段的分镜、原画和影片将无法恢复。`, "删除片段", {
      confirmButtonText: "删除", cancelButtonText: "取消", confirmButtonType: "danger", autofocus: false, closeOnClickModal: false,
    });
  } catch { return; }
  if (disposed || busy.value || editorBusy.value || exportingOriginals.value) return;

  const active = project.value?.id === item.id;
  if (active) { selectedVersion++; clearTimeout(pollTimer); }
  busy.value = true;
  deletingProjectId.value = item.id;
  historyError.value = "";
  try {
    const result = await request<{ deleted: true; filesRetained?: boolean }>(`projects/${item.id}`, "DELETE");
    if (disposed) return;
    projects.value = projects.value.filter(record => record.id !== item.id);
    delete projectDrafts.value[item.id];
    if (continuation.value?.source.id === item.id) continuation.value = null;
    if (result.filesRetained) historyError.value = "记录已删除，部分本地文件未能清理。";
  } catch (cause) {
    if (!disposed) {
      historyError.value = cause instanceof Error ? cause.message : "删除失败，请重试";
      if (active) schedulePoll();
    }
    return;
  } finally {
    busy.value = false;
    deletingProjectId.value = "";
  }

  if (active) {
    newProject();
    delete projectDrafts.value[item.id];
    try { localStorage.removeItem("anime-active-project"); } catch { /* 存储不可用不影响删除。 */ }
    const next = projects.value[0];
    if (next) await selectProject(next.id);
  }
}

// 更新制作记录条目：当前片段走完整同步，其余只替换列表摘要。
function replaceProjectRecord(updated: Project) {
  if (project.value?.id === updated.id) { applyProject(updated); return; }
  const { frames, consistency, ...summary } = updated;
  projects.value = projects.value.map(record => record.id === updated.id ? summary : record).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// 重命名制作记录，空标题或控制字符由后端校验拒绝。
async function renameProject(item: ProjectSummary) {
  if (busy.value) return;
  let title: string;
  try {
    const result = await ElMessageBox.prompt("新的片段标题", "重命名片段", { inputValue: item.title, confirmButtonText: "保存", cancelButtonText: "取消", inputValidator: (value: string) => (Boolean(value.trim()) && value.trim().length <= 100) || "标题须为 1–100 个字符", autofocus: false });
    title = result.value.trim();
  } catch { return; }
  if (disposed || title === item.title) return;
  try {
    replaceProjectRecord(await request<Project>(`projects/${item.id}`, "PATCH", { title }));
    feedback.value = "片段标题已更新";
  } catch (cause) { if (!disposed) historyError.value = cause instanceof Error ? cause.message : "重命名失败"; }
}

// 编辑制作记录标签，支持逗号、顿号或空格分隔，服务端会去重并校验数量。
async function editTags(item: ProjectSummary) {
  if (busy.value) return;
  let raw: string;
  try {
    const result = await ElMessageBox.prompt("多个标签用逗号分隔，最多 12 个，每个不超过 20 字", "编辑标签", { inputValue: (item.tags || []).join("，"), confirmButtonText: "保存", cancelButtonText: "取消", autofocus: false });
    raw = result.value;
  } catch { return; }
  const tags = raw.split(/[,，、\s]+/).map(tag => tag.trim()).filter(Boolean);
  if (disposed) return;
  try {
    replaceProjectRecord(await request<Project>(`projects/${item.id}`, "PATCH", { tags }));
    feedback.value = tags.length ? `已保存 ${tags.length} 个标签` : "已清空标签";
  } catch (cause) { if (!disposed) historyError.value = cause instanceof Error ? cause.message : "标签保存失败"; }
}

// 切换批量管理模式，退出时清空已选记录。
function toggleHistorySelecting() {
  historySelecting.value = !historySelecting.value;
  if (!historySelecting.value) selectedHistoryIds.value = [];
}
// 切换单条制作记录的批量选中状态。
function toggleHistorySelection(id: string) {
  selectedHistoryIds.value = selectedHistoryIds.value.includes(id) ? selectedHistoryIds.value.filter(item => item !== id) : [...selectedHistoryIds.value, id];
}
// 选中或取消当前筛选结果中的全部记录，保留筛选外的选择。
function toggleHistoryAll() {
  const visible = visibleHistory.value.map(item => item.id);
  selectedHistoryIds.value = historyAllSelected.value
    ? selectedHistoryIds.value.filter(id => !visible.includes(id))
    : [...new Set([...selectedHistoryIds.value, ...visible])];
}
// 批量删除选中的制作记录，当前片段被删除时切换到剩余最近记录。
async function batchDeleteProjects() {
  if (busy.value || editorBusy.value || exportingOriginals.value || !selectedHistoryIds.value.length) return;
  const ids = [...selectedHistoryIds.value];
  try {
    await ElMessageBox.confirm(`将删除选中的 ${ids.length} 条记录及其原画、影片，且无法恢复。`, "批量删除片段", {
      confirmButtonText: "删除", cancelButtonText: "取消", confirmButtonType: "danger", autofocus: false, closeOnClickModal: false,
    });
  } catch { return; }
  if (disposed || busy.value || editorBusy.value || exportingOriginals.value) return;
  const activeId = project.value?.id || "";
  const activeDeleted = Boolean(activeId && ids.includes(activeId));
  if (activeDeleted) { selectedVersion++; clearTimeout(pollTimer); }
  let removedProjectId = "";
  let successMessage = "";
  busy.value = true; historyError.value = "";
  try {
    const result = await request<{ deleted: string[]; failed: { id: string; message: string }[]; retained: string[] }>("projects/batch-delete", "POST", { ids });
    if (disposed) { busy.value = false; return; }
    const deleted = new Set(result?.deleted || []);
    projects.value = projects.value.filter(record => !deleted.has(record.id));
    for (const id of deleted) { delete projectDrafts.value[id]; if (continuation.value?.source.id === id) continuation.value = null; }
    selectedHistoryIds.value = selectedHistoryIds.value.filter(id => !deleted.has(id));
    if (deleted.has(activeId)) removedProjectId = activeId;
    if (result?.failed?.length) historyError.value = `${result.failed.length} 条未能删除：${result.failed[0].message}`;
    else if (result?.retained?.length) historyError.value = "记录已删除，部分本地文件未能清理。";
    else { successMessage = `已删除 ${deleted.size} 条记录`; feedback.value = successMessage; }
  } catch (cause) {
    if (!disposed) historyError.value = cause instanceof Error ? cause.message : "批量删除失败";
  } finally { busy.value = false; }
  if (disposed || !removedProjectId) return;
  delete projectDrafts.value[removedProjectId];
  project.value = null;
  newProject();
  try { localStorage.removeItem("anime-active-project"); } catch { /* 存储不可用不影响删除。 */ }
  const next = projects.value[0];
  if (next) await selectProject(next.id);
  if (successMessage && !disposed) feedback.value = successMessage;
}

// 队列面板打开或仍有后台任务时每 3 秒刷新摘要，页面不可见时暂停请求。
function startQueueTimer() {
  clearInterval(queueTimer);
  if (disposed || (!queueOpen.value && !activeTaskCount.value)) return;
  queueTimer = setInterval(() => { if (!disposed && !document.hidden && (queueOpen.value || activeTaskCount.value)) void loadTasks(); }, 3000);
}
// 把任务中心配置同步到估算口径与编辑草稿。
function syncTaskConfig(config: TaskCenterConfig) {
  if (!config) return;
  taskConfig.value = config;
  if (!taskConfigOpen.value) {
    taskConfigDraft.value = { concurrency: config.concurrency, pricePerFrame: config.pricePerFrame, currency: config.currency || "CNY", maxPendingFrames: config.maxPendingFrames ?? "" };
  }
}
// 触发桌面通知与页面消息，失败不打断任务队列刷新。
function notifyTaskEvent(event: TaskEvent) {
  const label = event.status === "complete" ? "任务已完成" : event.status === "failed" ? "任务失败" : "任务已暂停";
  const body = `${label}：${event.title}${event.message ? ` · ${event.message}` : ""}`;
  if (notificationPermission.value === "granted" && typeof Notification !== "undefined") {
    try { new Notification("逐帧动漫工坊", { body }); } catch { /* 系统通知不可用时仍显示页面消息。 */ }
  }
  if (event.status === "complete" || event.status === "failed") ElMessage({ message: body, type: event.status === "complete" ? "success" : "warning", duration: 5000 });
}
// 请求浏览器桌面通知权限，只在用户主动点击后调用。
async function enableNotifications() {
  if (typeof Notification === "undefined") { error.value = "当前浏览器不支持桌面通知"; return; }
  try { notificationPermission.value = await Notification.requestPermission(); if (notificationPermission.value !== "granted") error.value = "桌面通知未获授权，可在浏览器站点设置中开启"; }
  catch { error.value = "请求桌面通知权限失败"; }
}
// 读取后台任务队列、并发占用、调度配置与最近任务事件，并触发完成/失败通知。
async function loadTasks(showSpinner = false) {
  if (showSpinner) queueLoading.value = true;
  try {
    const value = await request<{ tasks: TaskItem[]; concurrency: number; active: number; queued: number; config?: TaskCenterConfig; events?: TaskEvent[] }>("tasks");
    if (disposed) return;
    taskQueue.value = Array.isArray(value?.tasks) ? value.tasks : [];
    queueCenter.value = { concurrency: value.concurrency || taskConfig.value.concurrency || 2, active: value.active || 0, queued: value.queued || 0 };
    if (value.config) syncTaskConfig(value.config);
    const events = Array.isArray(value.events) ? value.events : [];
    if (lastTaskEventSequence === 0) lastTaskEventSequence = events.reduce((max, item) => Math.max(max, item.sequence), 0);
    else {
      const fresh = events.filter((item) => item.sequence > lastTaskEventSequence).sort((a, b) => a.sequence - b.sequence);
      if (fresh.length) { taskEvents.value = [...fresh, ...taskEvents.value].slice(0, 20); for (const event of fresh) notifyTaskEvent(event); lastTaskEventSequence = fresh[fresh.length - 1].sequence; }
    }
    startQueueTimer();
  } catch { /* 后台刷新失败保留上次结果，不打断当前制作。 */ }
  finally { if (showSpinner) queueLoading.value = false; }
}
// 切换任务队列面板，展开时立即刷新并启动定时更新。
function toggleQueue() {
  queueOpen.value = !queueOpen.value;
  if (queueOpen.value) void loadTasks(true);
  startQueueTimer();
}
// 展开或收起任务中心配置并同步当前草稿。
function toggleTaskConfig() {
  taskConfigOpen.value = !taskConfigOpen.value;
  if (taskConfigOpen.value) taskConfigDraft.value = { concurrency: taskConfig.value.concurrency, pricePerFrame: taskConfig.value.pricePerFrame, currency: taskConfig.value.currency || "CNY", maxPendingFrames: taskConfig.value.maxPendingFrames ?? "" };
}
// 保存任务中心并发与估算配置，随后刷新队列占用情况。
async function saveTaskConfig() {
  if (taskConfigSaving.value) return;
  const concurrency = Number(taskConfigDraft.value.concurrency);
  const pricePerFrame = Number(taskConfigDraft.value.pricePerFrame);
  const currency = taskConfigDraft.value.currency.trim();
  const maxPendingFrames = taskConfigDraft.value.maxPendingFrames === "" ? null : Number(taskConfigDraft.value.maxPendingFrames);
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) { error.value = "并发任务数须为 1–8 的整数"; return; }
  if (!Number.isFinite(pricePerFrame) || pricePerFrame < 0 || pricePerFrame > 10000) { error.value = "单帧估算单价须在 0–10000 之间"; return; }
  if (!currency || currency.length > 8) { error.value = "币种不能为空且不超过 8 个字符"; return; }
  if (maxPendingFrames !== null && (!Number.isInteger(maxPendingFrames) || maxPendingFrames < 1 || maxPendingFrames > 3600)) { error.value = "任务帧数保护上限须为 1–3600 的整数"; return; }
  taskConfigSaving.value = true; error.value = "";
  try {
    const saved = await request<TaskCenterConfig>("tasks/config", "PUT", { concurrency, pricePerFrame, currency, maxPendingFrames });
    if (disposed) return;
    taskConfig.value = saved; taskConfigOpen.value = false; feedback.value = "任务中心调度配置已保存";
    await loadTasks();
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "保存任务中心配置失败"; }
  finally { if (!disposed) taskConfigSaving.value = false; }
}
// 更新单个任务的优先级、自动续跑与预算上限，并刷新队列摘要。
async function updateTask(task: TaskItem, patch: { priority?: TaskPriority; autoResume?: boolean; budgetLimit?: number | null }) {
  try {
    await request<Project>(`tasks/${task.id}`, "PATCH", patch);
    if (!disposed) await loadTasks();
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "更新任务设置失败"; }
}
// 队列中暂停指定任务，当前正在查看该片段时一并同步进度。
async function pauseTask(task: TaskItem) {
  if (busy.value) return;
  busy.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${task.id}/pause`, "POST");
    if (disposed) return;
    if (project.value?.id === value.id) applyProject(value);
    await loadTasks();
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "暂停任务失败"; }
  finally { busy.value = false; }
}
// 队列中继续或重试任务：先切换到该片段，再按当前阶段分发到分镜、生成或导出。
async function resumeTask(task: TaskItem) {
  if (busy.value || editorBusy.value) return;
  if (project.value?.id !== task.id) await selectProject(task.id);
  const current = project.value;
  if (!current || current.id !== task.id) return;
  const waiting = ["failed", "paused"].includes(current.status);
  if (task.status === "planning" || (waiting && !current.frames.length && !current.completedFrames)) await runAction("plan");
  else if (task.status === "exporting" || (current.frames.length === current.frameCount && current.completedFrames === current.frameCount && !current.videoReady)) await runAction("export");
  else await runAction("generate");
  if (!disposed) await loadTasks();
}
// 从任务队列打开指定片段，必要时回到片段制作视图。
async function openQueueProject(id: string) {
  if (busy.value || editorBusy.value) return;
  if (project.value?.id !== id) await selectProject(id);
  if (project.value?.id === id && !busy.value && (graphOpen.value || editorOpen.value)) switchView("project");
}

// 读取内置与自定义故事模板，加载失败时保留空白选择不影响手动填写。
async function loadPromptTemplates() {
  try { const list = await request<AnimePromptTemplate[]>("templates"); if (!disposed && Array.isArray(list)) promptTemplates.value = list; }
  catch { /* 旧后端无模板接口时仍可手动填写片段信息。 */ }
}
// 套用故事模板到当前新片段表单，同时记录模板编号。
function applyPromptTemplate(id: string) {
  selectedTemplateId.value = id;
  const template = promptTemplates.value.find((item) => item.id === id);
  if (!template) return;
  form.value = { ...form.value, prompt: template.prompt, style: template.style, frameCount: template.frameCount, fps: template.fps, size: template.size, script: template.script || "" };
  feedback.value = `已套用模板「${template.name}」`;
}
// 把当前表单设定保存为新的自定义模板，便于后续剧集复用。
async function saveCurrentTemplate() {
  if (templateBusy.value || !form.value.prompt.trim()) return;
  let name = "";
  try {
    const answer = await ElMessageBox.prompt("输入模板名称，之后可在模板列表中直接套用当前画面与画风设定。", "保存故事模板", { inputValue: "自定义模板", confirmButtonText: "保存", cancelButtonText: "取消", inputValidator: (value) => Boolean(value && value.trim().length <= 60) || "模板名称须为 1–60 个字符", autofocus: false });
    name = String(answer.value || "").trim();
  } catch { return; }
  if (!name) return;
  templateBusy.value = true; error.value = "";
  try {
    const created = await request<AnimePromptTemplate>("templates", "POST", { name, description: form.value.style.slice(0, 500), prompt: form.value.prompt.trim(), style: form.value.style, frameCount: Number(form.value.frameCount), fps: Number(form.value.fps), size: form.value.size, ...(form.value.script.trim() ? { script: form.value.script.trim() } : {}) });
    if (disposed) return;
    promptTemplates.value = [...promptTemplates.value.filter((item) => item.id !== created.id), created];
    selectedTemplateId.value = created.id;
    feedback.value = `已保存故事模板「${created.name}」`;
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "保存模板失败"; }
  finally { if (!disposed) templateBusy.value = false; }
}
// 删除当前选中的自定义模板，内置模板保留只读。
async function removeSelectedTemplate() {
  const template = promptTemplates.value.find((item) => item.id === selectedTemplateId.value);
  if (!template || template.builtin || templateBusy.value) return;
  try { await ElMessageBox.confirm(`删除自定义模板「${template.name}」？`, "删除故事模板", { confirmButtonText: "删除", cancelButtonText: "取消", type: "warning" }); }
  catch { return; }
  templateBusy.value = true; error.value = "";
  try {
    await request<{ removed: boolean }>(`templates/${template.id}`, "DELETE");
    if (disposed) return;
    promptTemplates.value = promptTemplates.value.filter((item) => item.id !== template.id);
    selectedTemplateId.value = "";
    feedback.value = `已删除模板「${template.name}」`;
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "删除模板失败"; }
  finally { if (!disposed) templateBusy.value = false; }
}
// 把系列、集数、剧本与模板编号组装为创建任务字段，空值不发送。
function formStoryFields() {
  const series = form.value.series.trim();
  const episode = Number(form.value.episode);
  return {
    ...(series ? { series, ...(Number.isInteger(episode) && episode >= 1 && episode <= 9999 ? { episode } : {}) } : {}),
    ...(form.value.script.trim() ? { script: form.value.script.trim() } : {}),
    ...(selectedTemplateId.value ? { templateId: selectedTemplateId.value } : {}),
  };
}

// 展开或收起运行诊断面板，首次展开时读取最新诊断摘要。
function toggleDiagnostics() {
  diagnosticsOpen.value = !diagnosticsOpen.value;
  if (diagnosticsOpen.value && !diagnosticsData.value) void loadDiagnostics();
}
async function loadDiagnostics() {
  if (diagnosticsLoading.value) return;
  diagnosticsLoading.value = true; diagnosticsError.value = "";
  try { const value = await request<DiagnosticsSummary>("diagnostics"); if (!disposed) diagnosticsData.value = value; }
  catch (cause) { if (!disposed) diagnosticsError.value = cause instanceof Error ? cause.message : "读取诊断信息失败"; }
  finally { if (!disposed) diagnosticsLoading.value = false; }
}
// 检查版本更新，未配置更新清单时返回本地版本说明。
async function checkUpdate() {
  if (updateChecking.value) return;
  updateChecking.value = true; diagnosticsError.value = "";
  try { const value = await request<UpdateInfo>("update/check"); if (!disposed) updateInfo.value = value; }
  catch (cause) { if (!disposed) diagnosticsError.value = cause instanceof Error ? cause.message : "检查更新失败"; }
  finally { if (!disposed) updateChecking.value = false; }
}
// 复制诊断 JSON 便于反馈问题，内容不含密钥和提示词。
async function copyDiagnostics() {
  if (!diagnosticsData.value) return;
  try { await navigator.clipboard.writeText(JSON.stringify(diagnosticsData.value, null, 2)); feedback.value = "诊断摘要已复制到剪贴板"; }
  catch { error.value = "剪贴板不可用，请手动复制诊断内容"; }
}

// 检查文字模型连接，按选中的方式生成各帧 HTML 并合成 MP4；本地模式改为离线扩散出图。
async function createProject() {
  if (!form.value.prompt.trim()) { error.value = "请先描述你想制作的动漫画面"; return; }
  const local = useLocalDiffusion.value;
  if (local) {
    if (!localReady.value) { localSettingsOpen.value = true; error.value = `本地扩散尚未就绪：${localStatusSummary.value}`; return; }
  } else if (!modelConnectionReady.value) {
    openModelConnectionDialog(); error.value = "请先在模型连接中完成文字接口检测"; return;
  }
  rememberProjectDraft(); const version = ++selectedVersion;
  busy.value = true; error.value = "";
  try {
    let value: Project;
    if (local) {
      value = await request<Project>("projects/local", "POST", {
        prompt: form.value.prompt, style: form.value.style, frameCount: form.value.frameCount, fps: form.value.fps, size: form.value.size,
        localDiffusion: {
          steps: Math.max(1, Math.min(80, Math.round(Number(localSteps.value) || 24))), cfg: Math.max(1, Math.min(20, Number(localCfg.value) || 7)),
          seed: Math.max(0, Math.min(2147483647, Math.round(Number(localSeed.value) || 1234))), ...(localNegative.value.trim() ? { negativePrompt: localNegative.value.trim() } : {}),
          upscale: localUpscale.value, upscaleBlend: Math.max(0, Math.min(1, Number(localUpscaleBlend.value) || 0)), continueFromPrevious: localContinue.value,
          strength: Math.max(0.05, Math.min(1, Number(localStrength.value) || 0.55)),
        },
        enhance: { ...formEnhanceConfig(), teacher: false },
        ...formStoryFields(),
      });
    } else {
      const context = continuation.value ? { projectId: continuation.value.source.id, instruction: continuation.value.instruction } : undefined;
      const { useThreeJs, enhanceEnabled, enhancePreset, enhanceStrength, enhanceTeacher, enhanceRounds, enhanceTarget, enhanceProfile, series, episode, script, ...draft } = form.value;
      value = await request<Project>("projects", "POST", { ...draft, ...formStoryFields(), directHtml: true, frameRenderer: useThreeJs ? "three" : "html", enhance: formEnhanceConfig(), planner: planner.value, ...(context ? { context } : {}) });
    }
    if (!disposed && version === selectedVersion) applyProject(value);
  }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "创建失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 导入原画或分镜清单为待生成片段，明确限制文件大小并显示 JSON 错误。
async function importStoryboard(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file || busy.value || editorBusy.value) return;
  rememberProjectDraft(); const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error("清单不能超过 8 MB");
    let manifest: unknown;
    try { manifest = JSON.parse(await file.text()); } catch { throw new Error("文件不是有效的 JSON 清单"); }
    const value = await request<Project>("projects/import", "POST", manifest);
    if (!disposed && version === selectedVersion) { applyProject(value); graphOpen.value = false; editorOpen.value = false; }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "导入失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 复制前保存本段要求和可编辑的分镜、渲染方式。
async function duplicateProject() {
  if (!project.value || busy.value || running.value) return;
  const id = project.value.id;
  const storyboard = !project.value.directHtml && !completedCount.value ? { title: project.value.title, consistency: project.value.consistency, frameRenderer: project.value.frameRenderer, frames: project.value.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt })) } : undefined;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    if (storyboard) {
      const saved = await request<Project>(`projects/${id}/storyboard`, "PATCH", storyboard);
      if (!disposed && version === selectedVersion) applyProject(saved);
    }
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = await request<Project>(`projects/${id}/duplicate`, "POST");
    if (!disposed && version === selectedVersion) applyProject(value);
  } catch (cause) { if (!disposed && version === selectedVersion) error.value = cause instanceof Error ? cause.message : "片段复制失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 新片段表单中的增强配置转换为服务端字段。
function formEnhanceConfig(): EnhanceConfig {
  return {
    enabled: form.value.enhanceEnabled,
    preset: form.value.enhancePreset,
    strength: Math.min(100, Math.max(0, Math.round(Number(form.value.enhanceStrength) || 0))),
    teacher: form.value.enhanceTeacher,
    teacherRounds: Math.min(8, Math.max(1, Math.round(Number(form.value.enhanceRounds) || 1))),
    targetScore: Math.min(100, Math.max(0, Math.round(Number(form.value.enhanceTarget) || 80))),
    ...(form.value.enhanceProfile ? { profile: form.value.enhanceProfile } : {}),
  };
}

// 读取图像增强模块状态、预设与已训练配置。
async function loadEnhanceInfo() {
  try { enhanceInfo.value = await request<ImageEnhanceInfo>("image-enhance"); }
  catch { /* 旧后端或模块被移除时保留默认预设并显示不可用提示。 */ }
}

// 当前片段增强配置的有效载荷，本地片段禁用教师重绘并按需附带局部区域。
function currentEnhancePayload(): EnhanceConfig {
  return {
    ...projectEnhance.value,
    ...(projectIsLocal.value ? { teacher: false } : {}),
    ...(projectEnhance.value.region ? { region: { ...projectEnhance.value.region } } : { region: undefined }),
  };
}

// 开启或关闭当前片段的局部增强区域。
function setProjectRegionEnabled(enabled: boolean) {
  projectEnhance.value = { ...projectEnhance.value, ...(enabled ? { region: { ...projectRegion.value } } : { region: undefined }) };
}
// 更新局部增强矩形并同步到配置对象。
function updateProjectRegion(key: keyof EnhanceRegion, raw: number) {
  const value = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
  projectRegion.value = { ...projectRegion.value, [key]: value };
  if (projectEnhance.value.region) projectEnhance.value = { ...projectEnhance.value, region: { ...projectRegion.value } };
}

// 保存当前片段的图像增强配置。
async function saveEnhanceConfig() {
  if (!project.value || busy.value || running.value) return;
  busy.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${project.value.id}/enhance`, "PATCH", currentEnhancePayload());
    if (!disposed) { applyProject(value); feedback.value = "图像增强配置已保存"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "图像增强配置保存失败"; }
  finally { busy.value = false; }
}

// 对已有原画执行图像增强，可指定帧号；模型重绘时附带当前连接，本地扩散片段只使用本地预设。
async function enhanceExistingFrames(indices?: number[]) {
  const current = project.value;
  if (!current || redrawLocked.value || !completedCount.value) return;
  if (!enhanceAvailable.value) { error.value = "图像增强模块未安装或不可用"; return; }
  const teacher = projectEnhance.value.teacher && !current.localDiffusion;
  if (teacher && !modelReady(planner.value)) { openModelConnectionDialog(); error.value = "模型重绘增强需要先配置模型连接"; return; }
  const id = current.id; const version = ++selectedVersion;
  stop(); clearTimeout(pollTimer); busy.value = true; error.value = ""; enhanceFeedback.value = "";
  try {
    const enhance = { ...currentEnhancePayload(), enabled: true };
    const payload = { ...(indices?.length ? { indices } : {}), enhance, ...(teacher ? { planner: planner.value } : {}) };
    const value = await request<Project>(`projects/${id}/enhance`, "POST", payload);
    if (!disposed && version === selectedVersion) { applyProject(value); enhanceFeedback.value = indices?.length ? `正在增强第 ${indices.join("、")} 帧` : "正在增强已有原画"; }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "图像增强失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 同步当前帧增强覆盖草稿，并在服务端保存或清除。
function resetFrameOverrideDraft() {
  frameOverride.value = { enabled: false, preset: "", strength: null, regionEnabled: false, region: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 } };
}
async function saveFrameOverride() {
  const current = project.value;
  if (!current || frameOverrideSaving.value) return;
  const draft = frameOverride.value;
  const override: EnhanceOverride = {};
  if (draft.enabled) {
    if (draft.preset) override.preset = draft.preset;
    if (draft.strength !== null && draft.strength !== undefined) override.strength = Math.max(0, Math.min(100, Math.round(Number(draft.strength) || 0)));
    if (draft.regionEnabled) override.region = {
      x: Math.max(0, Math.min(1, Number(draft.region.x) || 0)), y: Math.max(0, Math.min(1, Number(draft.region.y) || 0)),
      width: Math.max(0.0001, Math.min(1, Number(draft.region.width) || 0.5)), height: Math.max(0.0001, Math.min(1, Number(draft.region.height) || 0.5)),
    };
  }
  frameOverrideSaving.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${current.id}/frames/${currentFrame.value}/enhance`, "PATCH", override);
    if (!disposed) { applyProject(value); feedback.value = Object.keys(override).length ? `第 ${currentFrame.value} 帧增强覆盖已保存` : `第 ${currentFrame.value} 帧已恢复使用片段默认增强`; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "单帧增强覆盖保存失败"; }
  finally { frameOverrideSaving.value = false; }
}

// 读取当前帧与最近历史版本的画质指标用于对比展示。
async function loadFrameQuality() {
  const current = project.value;
  const index = currentFrame.value;
  if (!current || index < 1 || index > current.completedFrames) { frameQuality.value = null; return; }
  if (frameQualityLoading.value) return;
  frameQualityLoading.value = true;
  try {
    const value = await request<FrameQuality>(`projects/${current.id}/frames/${index}/quality`);
    if (!disposed && project.value?.id === current.id && currentFrame.value === index) frameQuality.value = value;
  } catch { /* 画质指标读取失败不打断预览与编辑。 */ }
  finally { frameQualityLoading.value = false; }
}

// 开启编辑自定义增强配置的名称与说明。
function startEditEnhanceProfile(profile: ImageEnhanceInfo["profiles"][number]) {
  profileEditingId.value = profile.id; profileLabelInput.value = profile.label || ""; profileDescriptionInput.value = profile.description || "";
}
// 保存自定义增强配置名称与说明。
async function saveEnhanceProfileMeta() {
  const id = profileEditingId.value;
  if (!id || profileBusy.value) return;
  profileBusy.value = true; error.value = "";
  try {
    const info = await request<ImageEnhanceInfo>(`image-enhance/profiles/${id}`, "PATCH", { label: profileLabelInput.value.trim(), description: profileDescriptionInput.value.trim() });
    if (!disposed) { enhanceInfo.value = info; profileEditingId.value = ""; enhanceFeedback.value = "增强配置名称与说明已更新"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "增强配置更新失败"; }
  finally { profileBusy.value = false; }
}
// 导出增强配置为 JSON 文件，包含 LUT 与参数。
async function exportEnhanceProfile(id: string) {
  if (profileBusy.value) return;
  profileBusy.value = true; error.value = "";
  try {
    const data = await request<unknown>(`image-enhance/profiles/${encodeURIComponent(id)}/export`);
    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = blobUrl; anchor.download = `anime-enhance-${id}.json`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
    enhanceFeedback.value = "增强配置已导出";
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "增强配置导出失败"; }
  finally { profileBusy.value = false; }
}
// 导入外部增强配置 JSON 并刷新列表。
async function importEnhanceProfileFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0]; input.value = "";
  if (!file || profileBusy.value) return;
  profileBusy.value = true; error.value = "";
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error("增强配置 JSON 不能超过 8 MB");
    let parsed: unknown;
    try { parsed = JSON.parse(await file.text()); } catch { throw new Error("增强配置文件不是有效的 JSON"); }
    const result = await request<{ profile: { id: string; label?: string }; info: ImageEnhanceInfo }>("image-enhance/profiles/import", "POST", parsed);
    if (!disposed) { enhanceInfo.value = result.info; projectEnhance.value = { ...projectEnhance.value, enabled: true, profile: result.profile.id }; enhanceFeedback.value = `已导入增强配置：${result.profile.label || result.profile.id}`; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "增强配置导入失败"; }
  finally { profileBusy.value = false; }
}

// 调用当前模型训练增强配置，完成后自动保存到当前片段并选中。
async function trainEnhanceProfileForProject() {
  const current = project.value;
  if (!current || redrawLocked.value || enhanceBusy.value || !completedCount.value) return;
  if (!enhanceAvailable.value) { error.value = "图像增强模块未安装或不可用"; return; }
  if (!modelReady(planner.value)) { openModelConnectionDialog(); error.value = "训练需要先在模型连接中配置支持生图的模型"; return; }
  const id = current.id;
  enhanceBusy.value = true; error.value = ""; enhanceFeedback.value = "正在调用模型生成高质量目标并训练增强配置，请稍候…";
  try {
    const indices = Array.from({ length: Math.min(completedCount.value, 8) }, (_, index) => index + 1);
    const result = await request<{ profile: { id: string; description: string } }>(`projects/${id}/image-enhance/train`, "POST", { ...planner.value, indices });
    if (disposed) return;
    await loadEnhanceInfo();
    projectEnhance.value = { ...projectEnhance.value, enabled: true, profile: result.profile.id };
    if (project.value?.id === id) {
      const saved = await request<Project>(`projects/${id}/enhance`, "PATCH", projectEnhance.value);
      if (!disposed) applyProject(saved);
    }
    enhanceFeedback.value = `训练完成并已选用新配置：${result.profile.description || result.profile.id}`;
  } catch (cause) { if (!disposed) { enhanceFeedback.value = ""; error.value = cause instanceof Error ? cause.message : "训练失败"; } }
  finally { enhanceBusy.value = false; }
}

// 删除训练得到的增强配置并刷新列表。
async function removeEnhanceProfile(id: string) {
  if (busy.value || enhanceBusy.value) return;
  enhanceBusy.value = true; error.value = "";
  try {
    const value = await request<ImageEnhanceInfo>(`image-enhance/profiles/${id}`, "DELETE");
    if (!disposed) enhanceInfo.value = value;
    enhanceFeedback.value = "已删除训练配置";
    if (projectEnhance.value.profile === id) projectEnhance.value = { ...projectEnhance.value, profile: undefined };
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "删除训练配置失败"; }
  finally { enhanceBusy.value = false; }
}

// 开发环境自动训练：调用外部视觉模型生成对照画面，训练并写入模块内置配置。
async function devTrainEnhanceModel() {
  const current = project.value;
  if (!current || devTraining.value || redrawLocked.value) return;
  if (!completedCount.value) { error.value = "请先生成原画后再训练"; return; }
  const baseUrl = devTrainBaseUrl.value.trim();
  const apiKey = devTrainApiKey.value.trim();
  const model = devTrainModel.value.trim();
  if (!/^https?:\/\//.test(baseUrl) || !apiKey || !model) { error.value = "请填写模型 API 地址、Key 并选择模型"; return; }
  devTraining.value = true; error.value = ""; devTrainFeedback.value = "正在调用教师模型生成高质量对照原画并训练，可能需要数分钟，请保持页面打开…";
  try {
    const samples = Math.min(16, Math.max(1, Math.round(Number(devTrainSamples.value) || 4)));
    const payload = { baseUrl, apiKey, model, projectId: current.id, samples, ...(devTrainPrompt.value.trim() ? { prompt: devTrainPrompt.value.trim() } : {}) };
    const result = await request<{ profile: { id: string; label?: string; description: string }; codeFile: string; sourceFrames: number; model: string }>("dev/image-enhance/train", "POST", payload);
    if (disposed) return;
    await loadEnhanceInfo();
    projectEnhance.value = { ...projectEnhance.value, enabled: true, profile: result.profile.id };
    if (project.value?.id === current.id) {
      const saved = await request<Project>(`projects/${current.id}/enhance`, "PATCH", projectEnhance.value);
      if (!disposed) applyProject(saved);
    }
    devTrainApiKey.value = "";
    devTrainFeedback.value = `训练完成：已生成内置配置 ${result.profile.id}（${result.sourceFrames} 张原画）并写入 ${result.codeFile}，当前片段已选用`;
  } catch (cause) { if (!disposed) { devTrainFeedback.value = ""; error.value = cause instanceof Error ? cause.message : "自动训练失败"; } }
  finally { devTraining.value = false; }
}

// 读取当前帧保留的历史重绘版本，用于对比与恢复。
async function loadFrameHistory() {
  const current = project.value;
  const index = currentFrame.value;
  if (!current || index < 1 || index > current.completedFrames) { frameHistory.value = null; return; }
  frameHistoryLoading.value = true; frameHistoryError.value = "";
  try {
    const value = await request<FrameHistory>(`projects/${current.id}/frames/${index}/history`);
    if (!disposed && project.value?.id === current.id && currentFrame.value === index) frameHistory.value = value;
  } catch (cause) {
    if (!disposed) { frameHistory.value = null; frameHistoryError.value = cause instanceof Error ? cause.message : "历史版本读取失败"; }
  } finally { frameHistoryLoading.value = false; }
}

// 把选中的历史版本恢复为当前原画，当前版本会另存为历史版本。
async function restoreFrameVersion(revision: number) {
  const current = project.value;
  const index = currentFrame.value;
  if (!current || redrawLocked.value || !frameHistory.value) return;
  try {
    await ElMessageBox.confirm(`将第 ${index} 帧恢复为 V${revision + 1}，当前版本会保留为历史版本，已导出的影片与 GIF 需要重新生成。`, "恢复历史版本", {
      confirmButtonText: "恢复", cancelButtonText: "取消", autofocus: false,
    });
  } catch { return; }
  if (disposed || project.value?.id !== current.id) return;
  const version = ++selectedVersion; clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${current.id}/frames/${index}/restore`, "POST", { revision });
    if (!disposed && version === selectedVersion) { applyProject(value); feedback.value = `第 ${index} 帧已恢复为 V${revision + 1}，请重新合成影片`; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "恢复历史版本失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 上传角色或风格参考图，校验 PNG 与大小后刷新任务参考资料。
async function addReference(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0]; input.value = "";
  const current = project.value;
  if (!file || !current || referenceUploading.value) return;
  if (file.type && file.type !== "image/png") { error.value = "参考图须为 PNG 图片"; return; }
  if (file.size > 10 * 1024 * 1024) { error.value = "参考图不能超过 10 MB"; return; }
  const name = (referenceName.value.trim() || file.name.replace(/\.png$/i, "")).trim().slice(0, 40);
  if (!name) { error.value = "请填写参考图名称"; return; }
  referenceUploading.value = true; error.value = "";
  try {
    const payload = new FormData(); payload.append("file", file, file.name || "reference.png");
    const response = await fetch(`${apiBase}/api/anime/projects/${current.id}/references?kind=${encodeURIComponent(referenceKind.value)}&name=${encodeURIComponent(name)}`, { method: "POST", body: payload, signal: requests.signal });
    const data = await response.json().catch(() => null) as (Project & { error?: string; message?: string }) | null;
    if (!response.ok) throw new Error(data?.error || data?.message || `上传失败：${response.status}`);
    if (!disposed && data && project.value?.id === current.id) { applyContextProject(data); referenceName.value = ""; feedback.value = `参考图「${name}」已添加，之后生成与重绘会随画面一起发送`; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "参考图上传失败"; }
  finally { referenceUploading.value = false; }
}

// 移除参考图并同步任务记录，之后的生图不再引用它。
async function deleteReference(referenceId: string) {
  const current = project.value;
  if (!current || busy.value || referenceUploading.value) return;
  busy.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${current.id}/references/${referenceId}`, "DELETE");
    if (!disposed && project.value?.id === current.id) { applyContextProject(value); feedback.value = "参考图已移除"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "参考图移除失败"; }
  finally { busy.value = false; }
}

// 导入备份 ZIP 为新的独立片段，上传前检查大小上限。
async function importBackup(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0]; input.value = "";
  if (!file || busy.value || editorBusy.value) return;
  if (file.size > 1024 * 1024 * 1024) { error.value = "备份文件不能超过 1 GB"; return; }
  rememberProjectDraft(); const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; backupImporting.value = true; error.value = "";
  try {
    const payload = new FormData(); payload.append("file", file, file.name || "anime-backup.zip");
    const response = await fetch(`${apiBase}/api/anime/projects/import-backup`, { method: "POST", body: payload, signal: requests.signal });
    const data = await response.json().catch(() => null) as (Project & { error?: string; message?: string }) | null;
    if (!response.ok) throw new Error(data?.error || data?.message || `导入失败：${response.status}`);
    if (!disposed && version === selectedVersion && data) { applyProject(data); graphOpen.value = false; editorOpen.value = false; feedback.value = "备份已导入为新片段"; }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "备份导入失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; backupImporting.value = false; }
}

// 画布统一复用页面请求入口，保存后同步选中任务、历史摘要和关联线。
async function saveContext(id: string, value: ContextInput | null): Promise<boolean> {
  if (busy.value) return false;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    const updated = await request<Project>(`projects/${id}/context`, value ? "PATCH" : "DELETE", value || undefined);
    if (!disposed && version === selectedVersion) { applyContextProject(updated); feedback.value = value ? "本段关联与改动要求已保存，已有原画保留" : "上下文关联已解除"; return true; }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "上下文保存失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
  return false;
}

// 重试分镜、生成原画和重绘前保存屏幕上的本段要求，确保模型使用最新要求。
async function savePendingContext(id: string) {
  const current = project.value;
  if (!current?.context || current.id !== id || contextInstruction.value.trim() === current.context.instruction) return;
  const version = selectedVersion;
  const updated = await request<Project>(`projects/${id}/context`, "PATCH", { projectId: current.context.projectId, instruction: contextInstruction.value });
  if (!disposed && version === selectedVersion) applyContextProject(updated);
}

// 从完成的片段继承画面参数及渲染方式，用户可为后续片段调整。
function prepareContinuation(id: string) {
  const source = projects.value.find((item) => item.id === id);
  if (!source || busy.value || source.completedFrames !== source.frameCount || ["planning", "generating", "exporting"].includes(source.status)) return;
  newProject();
  continuation.value = { source, instruction: "" };
  form.value = { prompt: "", style: source.style, frameCount: source.frameCount, fps: source.fps, size: source.size, useThreeJs: source.frameRenderer === "three", enhanceEnabled: source.enhance?.enabled ?? true, enhancePreset: source.enhance?.preset ?? "anime", enhanceStrength: source.enhance?.strength ?? 70, enhanceTeacher: source.enhance?.teacher ?? false, enhanceRounds: source.enhance?.teacherRounds ?? 2, enhanceTarget: source.enhance?.targetScore ?? 80, enhanceProfile: source.enhance?.profile ?? "", series: source.series || "", episode: source.episode ? source.episode + 1 : "", script: "" };
  selectedTemplateId.value = source.templateId || "";
}

// 画布打开片段时回到现有制作界面，所有任务数据仍由页面统一读取。
async function openGraphProject(id: string) { if (busy.value) return; await selectProject(id); if (project.value?.id === id) graphOpen.value = false; }

// 复制画布选中的片段作为新版本，保留其上文快照与各自要求。
async function duplicateGraphProject(id: string) {
  if (busy.value) return;
  if (project.value?.id !== id) await selectProject(id);
  if (project.value?.id === id && !busy.value) { await duplicateProject(); graphOpen.value = false; }
}

// 退出批量模式或切换片段时清除本次选择、提示词与进度。
function resetBatch() {
  batchOpen.value = false;
  batchIndices.value = [];
  batchPrompt.value = "";
  batchFeedback.value = "";
  batchRevisions.value = null;
}

// 进入批量模式时停止播放，便于在同一组内多选。
function toggleBatch() {
  if (redrawLocked.value) return;
  if (batchOpen.value) { resetBatch(); return; }
  stop();
  batchOpen.value = true;
}

// 普通模式点击原画查看预览，批量模式点击原画切换该帧选中状态。
function clickFrame(index: number) {
  if (!batchOpen.value) { seek(index); return; }
  if (redrawLocked.value || index > completedCount.value) return;
  batchIndices.value = batchIndices.value.includes(index)
    ? batchIndices.value.filter(item => item !== index)
    : [...batchIndices.value, index];
}

// 批量选择或取消本组，保留其他分组已经选中的帧。
function toggleBatchGroup() {
  if (redrawLocked.value) return;
  batchIndices.value = batchGroupSelected.value
    ? batchIndices.value.filter(index => !selectableGroup.value.includes(index))
    : [...new Set([...batchIndices.value, ...selectableGroup.value])];
}

// 单帧与批量重绘共用连接、上下文保存和轮询，批量任务额外跟踪每帧版本；本地片段改走本地重绘。
async function regenerateFrames(batch: boolean) {
  const current = project.value;
  const prompt = batch ? batchPrompt.value : framePrompt.value;
  const indices = batch ? [...batchIndices.value] : [];
  const local = Boolean(current?.localDiffusion);
  if (!current || redrawLocked.value || !completedCount.value || (!local && !prompt.trim()) || (batch && !indices.length)) return;
  if (!local) {
    const config = planner.value;
    if (!modelReady(config)) { openModelConnectionDialog(); error.value = "请先填写原生图连接的接口地址、模型名和 API Key"; return; }
  }
  const { id } = current;
  const revisions = batch ? new Map(indices.map(index => [index, current.frames[index - 1].revision || 0])) : null;
  const version = ++selectedVersion;
  stop(); clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    let value: Project;
    if (local) {
      const payload = { ...(prompt.trim() ? { prompt } : {}), ...(batch ? { indices } : {}) };
      value = await request<Project>(`projects/${id}/local/regenerate`, "POST", payload);
    } else {
      const config = planner.value;
      const path = batch ? "regenerate-batch" : `${currentFrame.value}/regenerate`;
      const payload = batch ? { ...config, prompt, indices } : { ...config, prompt };
      value = await request<Project>(`projects/${id}/frames/${path}`, "POST", payload);
    }
    if (!disposed && version === selectedVersion) {
      if (batch) { batchRevisions.value = revisions; batchFeedback.value = ""; }
      applyProject(value);
    }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "重绘失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 播放区聚焦时支持空格和方向键，输入控件及组合键维持原有行为。
function handlePreviewKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  if (!completedCount.value || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || target.isContentEditable
    || target.closest("input, textarea, select, button, a") || ![" ", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === " ") { if (!event.repeat) void toggle(); }
  else seek(event.key === "Home" ? 1 : event.key === "End" ? completedCount.value : currentFrame.value + (event.key === "ArrowLeft" ? -1 : 1));
}

// 画质档位映射为编码器的 CRF 值，数值越低画质越高。
function qualityCrf(quality: "high" | "standard" | "small") { return quality === "high" ? 16 : quality === "small" ? 24 : 18; }

// 串行执行任务操作，首次生成时提交所选渲染方式及已编辑的分镜；本地任务跳过云端连接校验。
async function runAction(action: "plan" | "generate" | "pause" | "export") {
  if (!project.value || busy.value) return;
  const local = Boolean(project.value.localDiffusion);
  const config = planner.value;
  if (!local && action === "generate" && !project.value.completedFrames && !modelConnectionReady.value) {
    openModelConnectionDialog();
    error.value = "请先在模型连接中完成文字接口检测";
    return;
  }
  if (!local && (action === "plan" || action === "generate") && !modelReady(config)) {
    openModelConnectionDialog();
    error.value = action === "plan" ? "请先填写分镜模型的接口地址、模型名和 API Key" : "请先填写生图连接的接口地址、模型名和 API Key";
    return;
  }
  const id = project.value.id;
  // 请求前捕获当前节点的分镜与配置，避免异步保存后串用其他节点或 Vue 代理对象。
  const storyboard = action === "generate" && !local && !project.value.directHtml && !project.value.completedFrames ? { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt })) } : undefined;
  // 旧图片任务已生成首帧时继续使用原图片接口，未指定方式的草稿默认使用静态 HTML。
  const frameRenderer = project.value.frameRenderer ?? (project.value.completedFrames ? undefined : "html");
  const body = action === "plan" ? { ...config } : action === "generate" ? { ...config, frameRenderer } : action === "export" ? { fps: previewFps.value, format: exportFormat.value, crf: qualityCrf(exportQuality.value), preset: exportPreset.value } : undefined;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    // 导出同样先落盘改动要求，成功后的状态刷新不会把未保存输入静默回滚。
    if (action === "plan" || action === "generate" || action === "export") await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    // 首次生图前保存屏幕上的分镜，避免编辑内容未点击保存时使用旧提示词。
    if (storyboard) await request<Project>(`projects/${id}/storyboard`, "PATCH", storyboard);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = local && action === "generate"
      ? await request<Project>(`projects/${id}/local-generate`, "POST")
      : await request<Project>(`projects/${id}/${action}`, "POST", body);
    if (!disposed && version === selectedVersion) applyProject(value);
  } catch (cause) { if (!disposed) { error.value = cause instanceof Error ? cause.message : "操作失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 保存完整分镜与渲染方式，供之后逐帧生图和复制使用。
async function saveStoryboard() {
  if (!project.value || busy.value) return;
  rememberProjectDraft();
  busy.value = true; error.value = "";
  try { applyProject(await request<Project>(`projects/${project.value.id}/storyboard`, "PATCH", { title: project.value.title, consistency: project.value.consistency, frameRenderer: project.value.frameRenderer, frames: project.value.frames }), true); feedback.value = "分镜已保存，可以继续逐帧生图"; }
  catch (cause) { error.value = cause instanceof Error ? cause.message : "分镜保存失败"; }
  finally { busy.value = false; }
}

// 选择服务商后清空上一地址的凭据、模型和目录，避免向新服务发送旧密钥。
function handleProviderChange(id: string) {
  providerId.value = id;
  planner.value.baseUrl = selectedProvider.value.baseUrl;
  handleConnectionAddressChange();
}

// 只有连接字段齐全才可实际请求分镜或原图。
function modelReady(connection: ModelConnection) {
  return Boolean(connection.baseUrl.trim() && connection.apiKey.trim() && connection.model.trim());
}

// 识别已知的预填地址，其余地址显示为自定义服务。
function providerForAddress(address: string) {
  const baseUrl = address.trim().replace(/\/+$/, "");
  return modelProviders.find(item => item.baseUrl && item.baseUrl === baseUrl)?.id || "custom";
}

// 地址更换后清空旧凭据、模型和分镜协议，再重新获取模型。
function handleConnectionAddressChange() {
  planner.value.apiKey = "";
  planner.value.model = "";
  planner.value.imageApi = "images";
  providerId.value = providerForAddress(planner.value.baseUrl);
  delete planner.value.plannerApi;
  handleCatalogChange();
}

// 凭据改变后清空目录，旧请求的结果不会混入新列表。
function handleCatalogChange() {
  modelCatalog.value = { models: [], loading: false, feedback: null };
  handleModelConnectionChange();
}

// 模型连接变更时使此前的检测结果失效。
function handleModelConnectionChange() {
  delete planner.value.imageVerified;
  delete planner.value.textVerified;
  void saveSettings();
}

// 更换模型后重新确定生图协议，避免复用上一模型的检测结果。
function handleModelChange() {
  delete planner.value.imageApi;
  handleModelConnectionChange();
}

// 恢复当前模型连接，保存时一并保全旧配置中的图片凭据。
function applySettings(value: SavedModelSettings) {
  planner.value = { ...value.planner, imageApi: value.planner.imageApi ?? "images" };
  savedImageSettings = value.image;
  savedProfiles.value = value.profiles ? value.profiles.map(item => ({ ...item, planner: { ...item.planner } })) : [];
  activeProfileId.value = value.activeProfileId || "";
  providerId.value = providerForAddress(planner.value.baseUrl);
  savedSettingsPath.value = value.storage?.root || "";
  keyProtection.value = value.storage?.keyProtection || "";
}

// 加密保存串行提交最新输入，完成连接时等待当前队列写完。
function saveSettings() {
  // 字段不齐的中间态（如刚切换服务商后的空凭据）不落盘，避免覆盖已保存的完整连接和密钥。
  if (!modelReady(planner.value)) return;
  imageCheckError.value = "";
  settingsSaveQueued = true;
  if (!settingsSavePromise) {
    settingsSavePromise = (async () => {
      do {
        settingsSaveQueued = false;
        settingsFeedback.value = "";
        // 当前连接属于已保存配置时同步写回该配置，重新切换后仍是最近一次输入。
        const active = savedProfiles.value.find(item => item.id === activeProfileId.value);
        if (active) active.planner = { ...planner.value };
        try {
          const saved = await request<SavedModelSettings>("settings", "PUT", { planner: planner.value, image: savedImageSettings, profiles: savedProfiles.value, activeProfileId: activeProfileId.value });
          savedSettingsPath.value = saved.storage?.root || "";
          // 请求期间产生新改动时由下一轮保存回写，不用旧响应的配置列表覆盖刚新增或切换的配置。
          if (!settingsSaveQueued) {
            if (Array.isArray(saved.profiles)) savedProfiles.value = saved.profiles.map(item => ({ ...item, planner: { ...item.planner } }));
            activeProfileId.value = saved.activeProfileId || "";
          }
        } catch (cause) { settingsFeedback.value = cause instanceof Error ? cause.message : "模型连接保存失败"; }
      } while (settingsSaveQueued);
      settingsSavePromise = undefined;
    })();
  }
  return settingsSavePromise;
}

// 切换到已保存的模型配置，载入连接字段并持久化为当前连接。
function applyProfile(id: string) {
  const profile = savedProfiles.value.find(item => item.id === id);
  if (!profile || imageChecking.value) { if (!profile) activeProfileId.value = ""; return; }
  activeProfileId.value = id;
  planner.value = { ...profile.planner, imageApi: profile.planner.imageApi ?? "images" };
  providerId.value = providerForAddress(planner.value.baseUrl);
  handleCatalogChange();
  settingsFeedback.value = `已切换到配置「${profile.name}」`;
}

// 把当前连接保存为命名配置；同名配置直接更新，否则新增并选中。
async function saveProfile() {
  if (imageChecking.value) return;
  if (!modelReady(planner.value)) { settingsFeedback.value = "请先填写完整的接口地址、API Key 和模型后再保存配置"; return; }
  const name = (profileName.value.trim() || planner.value.model.trim()).slice(0, 60);
  if (!name) { settingsFeedback.value = "请填写配置名称"; return; }
  const existing = savedProfiles.value.find(item => item.name === name);
  let id: string;
  if (existing) {
    existing.planner = { ...planner.value };
    id = existing.id;
  } else {
    if (savedProfiles.value.length >= 20) { settingsFeedback.value = "最多保存 20 套配置"; return; }
    id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    savedProfiles.value = [...savedProfiles.value, { id, name, planner: { ...planner.value } }];
  }
  activeProfileId.value = id;
  profileName.value = "";
  await saveSettings();
  if (!disposed && !settingsFeedback.value) settingsFeedback.value = `模型配置「${name}」已保存`;
}

// 删除当前选中的已保存配置，仅移除配置记录，不改动正在编辑的连接。
function deleteProfile() {
  if (!activeProfileId.value || imageChecking.value) return;
  const name = savedProfiles.value.find(item => item.id === activeProfileId.value)?.name || "";
  savedProfiles.value = savedProfiles.value.filter(item => item.id !== activeProfileId.value);
  activeProfileId.value = "";
  void saveSettings();
  if (name) settingsFeedback.value = `已删除配置「${name}」`;
}

// 读取最近的模型请求摘要，用于排查耗时与失败原因，不含请求体与密钥。
async function loadRequestLogs() {
  logsLoading.value = true;
  try {
    const value = await request<{ logs: RequestLog[] }>("request-logs");
    if (!disposed) requestLogs.value = Array.isArray(value?.logs) ? value.logs : [];
  } catch (cause) { if (!disposed) settingsFeedback.value = cause instanceof Error ? cause.message : "请求日志读取失败"; }
  finally { logsLoading.value = false; }
}

// 展开或收起请求日志，展开时立即刷新一次。
function toggleRequestLogs() {
  logsOpen.value = !logsOpen.value;
  if (logsOpen.value) void loadRequestLogs();
}

// 把请求时间按本地时间显示到秒，便于对照操作。
function formatLogTime(time: string) {
  const date = new Date(time);
  return Number.isNaN(date.getTime()) ? time : date.toLocaleTimeString("zh-CN", { hour12: false });
}

// 打开弹窗时清除上次检测提示，连接设置保持可编辑。
function openModelConnectionDialog() {
  if (!imageChecking.value) imageCheckError.value = "";
  modelConnectionDialog.value?.open();
}

// 用当前连接检测文字输出，通过后保存设置，失败时显示接口原因。
async function completeModelConnection() {
  if (imageChecking.value) return;
  imageCheckError.value = "";
  if (!modelReady(planner.value)) {
    imageCheckError.value = "请填写主模型的 API 地址、API Key 和模型。";
    return;
  }
  imageChecking.value = true;
  try {
    const result = await request<{ supported: boolean }>("models/check-text", "POST", planner.value);
    if (result.supported !== true) throw new Error("连接未返回有效的文字检测结果。");
    planner.value.textVerified = true;
    await saveSettings();
    if (!settingsFeedback.value) modelConnectionDialog.value?.close();
  } catch (cause) {
    if (!disposed) {
      if (planner.value.textVerified) handleModelConnectionChange();
      imageCheckError.value = cause instanceof Error ? "文字接口检测失败。" + cause.message : "文字接口检测失败，请重试。";
    }
  } finally {
    imageChecking.value = false;
  }
}

// 当前地址填好即可获取该服务的目录，公开目录允许省略 Key。
function canLoadModels() {
  return Boolean(planner.value.baseUrl.trim());
}

// 下拉首次打开自动获取一次，之后仍可手动刷新或输入模型名。
function openModelList(open: boolean) {
  if (open && canLoadModels() && !modelCatalog.value.feedback) void loadModels();
}

// 请求当前连接的目录，响应只写回发起请求时对应的列表状态。
async function loadModels() {
  if (!canLoadModels() || imageChecking.value) return;
  const catalog = modelCatalog.value;
  if (catalog.loading) return;
  const config = planner.value;
  catalog.loading = true;
  catalog.feedback = { type: "loading", message: "正在获取模型列表，请稍候…" };
  try {
    const value = await request<{ models: string[] }>("models", "POST", { baseUrl: config.baseUrl.trim(), apiKey: config.apiKey.trim() });
    catalog.models = value.models;
    catalog.feedback = value.models.length
      ? { type: "success", message: `已获取 ${value.models.length} 个模型，请在下拉列表中选择` }
      : { type: "warning", message: "未获取到模型：接口返回空列表，可手动输入模型名" };
  } catch (cause) { catalog.feedback = { type: "error", message: cause instanceof Error ? `获取失败：${cause.message}` : "模型列表获取失败，请重试或手动输入模型名" }; }
  finally { catalog.loading = false; }
}

// 清空当前视图并保留历史任务及新建参数。
function newProject() { if (busy.value || editorBusy.value) return; rememberProjectDraft(); selectedVersion++; clearTimeout(pollTimer); stop(); project.value = null; error.value = ""; feedback.value = ""; storyboardOpen.value = false; continuation.value = null; graphOpen.value = false; editorOpen.value = false; }

// 用浏览器下载指定地址，检查响应错误后触发保存并释放临时地址。
async function downloadFrom(url: string, filename: string) {
  exportingOriginals.value = true; error.value = "";
  try {
    const response = await fetch(url, { signal: requests.signal });
    // 错误响应可能是网关的 HTML 页或空响应体，解析失败时保留状态码提示而不是抛语法错误。
    if (!response.ok) { const data = await response.json().catch(() => null) as { error?: string } | null; throw new Error(data?.error || `下载失败：${response.status}`); }
    const blobUrl = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a"); anchor.href = blobUrl; anchor.download = filename; anchor.click();
    // 下一次页面任务执行时释放下载地址，避免链接尚未被浏览器处理便被回收。
    setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "下载失败"; }
  finally { exportingOriginals.value = false; }
}

// 下载当前片段的作品产物，按影片实际格式命名。
async function download(kind: "film.gif" | "originals.zip" | "storyboard.json" | "frame" | "film") {
  if (!project.value) return;
  const filename = kind === "frame" ? `frame-${String(currentFrame.value).padStart(4, "0")}.png`
    : kind === "film.gif" ? "anime.gif"
    : kind === "film" ? (project.value.video?.format === "webm" ? "anime.webm" : "anime.mp4") : kind;
  const url = kind === "frame" ? frameUrl(currentFrame.value) : kind === "film" ? `${apiBase}/api/anime/projects/${project.value.id}/film` : `${apiBase}/api/anime/projects/${project.value.id}/${kind}`;
  await downloadFrom(url, filename);
}

// 读取本地扩散脚本、Python、执行后端与模型文件状态；深度校验会重新计算模型哈希。
async function loadLocalStatus(deep = false) {
  localStatusLoading.value = true; localStatusError.value = "";
  try {
    const value = deep
      ? await request<LocalDiffusionStatus>("local-diffusion/verify", "POST", { deep: true })
      : await request<LocalDiffusionStatus>("local-diffusion/status");
    if (disposed) return;
    localStatus.value = value;
    if (!localDirectoryInput.value) localDirectoryInput.value = value.directory;
    if (!localPythonInput.value && value.python?.path) localPythonInput.value = value.python.path;
    localProviderInput.value = value.executionProvider === "CPUExecutionProvider" ? "CPUExecutionProvider" : "DmlExecutionProvider";
  } catch (cause) {
    if (!disposed) localStatusError.value = cause instanceof Error ? cause.message : "本地扩散状态读取失败";
  } finally { localStatusLoading.value = false; }
}
// 展开本地模型设置并填入当前检测到的目录与解释器。
function openLocalSettings() {
  localSettingsOpen.value = true;
  if (localStatus.value) {
    localDirectoryInput.value = localStatus.value.directory;
    localPythonInput.value = localStatus.value.python?.path || "";
    localProviderInput.value = localStatus.value.executionProvider || "DmlExecutionProvider";
  }
}
// 保存本地模型目录、Python 路径与执行后端，并立即刷新状态。
async function saveLocalConfig() {
  if (localStatusLoading.value) return;
  if (!localDirectoryInput.value.trim()) { error.value = "请填写本地模型目录"; return; }
  localStatusLoading.value = true; localStatusError.value = "";
  try {
    const value = await request<LocalDiffusionStatus>("local-diffusion/config", "PUT", {
      directory: localDirectoryInput.value.trim(), ...(localPythonInput.value.trim() ? { python: localPythonInput.value.trim() } : {}), executionProvider: localProviderInput.value,
    });
    if (!disposed) { localStatus.value = value; localSettingsOpen.value = false; feedback.value = value.ready ? "本地扩散环境已就绪" : "配置已保存，但仍缺少必要组件"; }
  } catch (cause) { if (!disposed) localStatusError.value = cause instanceof Error ? cause.message : "本地扩散配置保存失败"; }
  finally { localStatusLoading.value = false; }
}

// 读取跨项目素材库列表。
async function loadLibrary() {
  libraryLoading.value = true; libraryError.value = "";
  try { const value = await request<LibraryAsset[]>("library"); if (!disposed) libraryAssets.value = Array.isArray(value) ? value : []; }
  catch (cause) { if (!disposed) libraryError.value = cause instanceof Error ? cause.message : "素材库读取失败"; }
  finally { libraryLoading.value = false; }
}
// 上传 PNG 到全局素材库，名称留空时使用文件名。
async function uploadLibraryAsset(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0]; input.value = "";
  if (!file || libraryUploading.value) return;
  if (file.type && file.type !== "image/png") { libraryError.value = "素材库图片须为 PNG"; return; }
  if (file.size > 10 * 1024 * 1024) { libraryError.value = "素材图片不能超过 10 MB"; return; }
  const name = (libraryName.value.trim() || file.name.replace(/\.png$/i, "")).trim().slice(0, 60);
  if (!name) { libraryError.value = "请填写素材名称"; return; }
  libraryUploading.value = true; libraryError.value = "";
  try {
    const payload = new FormData(); payload.append("file", file, file.name || "asset.png");
    const params = new URLSearchParams({ name, description: libraryDescription.value.trim(), tags: libraryTags.value.trim() });
    const response = await fetch(`${apiBase}/api/anime/library/${encodeURIComponent(libraryUploadKind.value)}?${params.toString()}`, { method: "POST", body: payload, signal: requests.signal });
    const data = await response.json().catch(() => null) as (LibraryAsset & { error?: string; message?: string }) | null;
    if (!response.ok || !data) throw new Error(data?.error || data?.message || `上传失败：${response.status}`);
    if (!disposed) { libraryAssets.value = [data, ...libraryAssets.value.filter((item) => item.id !== data.id)]; libraryName.value = ""; libraryDescription.value = ""; libraryTags.value = ""; feedback.value = `素材「${data.name}」已加入素材库`; }
  } catch (cause) { if (!disposed) libraryError.value = cause instanceof Error ? cause.message : "素材上传失败"; }
  finally { libraryUploading.value = false; }
}
// 从素材库复制图片为当前片段的参考图。
async function addLibraryReference(asset: LibraryAsset) {
  const current = project.value;
  if (!current || busy.value) return;
  busy.value = true; error.value = "";
  try {
    const value = await request<Project>(`projects/${current.id}/references/from-library`, "POST", { assetId: asset.id });
    if (!disposed && project.value?.id === current.id) { applyContextProject(value); feedback.value = `素材「${asset.name}」已加入参考图`; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "添加参考图失败"; }
  finally { busy.value = false; }
}
// 删除素材库素材，已复制到片段的参考图不受影响。
async function removeLibraryAsset(asset: LibraryAsset) {
  if (libraryUploading.value) return;
  try { await ElMessageBox.confirm(`删除素材「${asset.name}」后无法恢复，已复制到片段的参考图不受影响。`, "删除素材", { confirmButtonText: "删除", cancelButtonText: "取消", confirmButtonType: "danger", autofocus: false }); }
  catch { return; }
  try {
    await request<{ deleted: true }>(`library/${asset.id}`, "DELETE");
    if (!disposed) { libraryAssets.value = libraryAssets.value.filter((item) => item.id !== asset.id); feedback.value = `素材「${asset.name}」已删除`; }
  } catch (cause) { if (!disposed) libraryError.value = cause instanceof Error ? cause.message : "素材删除失败"; }
}

// 计算已完成原画的相邻帧相似度与闪烁/跳变异常帧。
async function loadConsistency() {
  const current = project.value;
  if (!current || consistencyLoading.value) return;
  consistencyLoading.value = true; consistencyError.value = "";
  try {
    const report = await request<ConsistencyReport>(`projects/${current.id}/consistency`);
    if (!disposed && project.value?.id === current.id) consistencyReport.value = report;
  } catch (cause) { if (!disposed) consistencyError.value = cause instanceof Error ? cause.message : "一致性检查失败"; }
  finally { consistencyLoading.value = false; }
}
function toggleConsistency() {
  consistencyOpen.value = !consistencyOpen.value;
  if (consistencyOpen.value) void loadConsistency();
}
function selectOutliers() {
  const report = consistencyReport.value;
  if (!report?.outliers.length || redrawLocked.value) return;
  batchOpen.value = true; batchIndices.value = [...report.outliers]; stop(); seek(report.outliers[0]);
  feedback.value = `已选中 ${report.outliers.length} 个异常帧，可填写共同调整要求后重绘`;
}
function locateConsistencyFrame(index: number) { seek(index); }

// 清除本机保存的模型连接加密配置与密钥文件。
async function clearSavedKeys() {
  if (imageChecking.value) return;
  try { await ElMessageBox.confirm("将删除本机保存的模型连接配置与加密密钥文件，当前输入保留在页面，确定继续吗？", "清除已保存密钥", { confirmButtonText: "清除", cancelButtonText: "取消", confirmButtonType: "danger", autofocus: false }); }
  catch { return; }
  try {
    const cleared = await request<SavedModelSettings>("settings", "DELETE");
    if (disposed) return;
    savedImageSettings = undefined;
    applySettings(cleared);
    settingsFeedback.value = "已清除本机保存的模型连接与密钥文件";
  } catch (cause) { if (!disposed) settingsFeedback.value = cause instanceof Error ? cause.message : "清除保存密钥失败"; }
}

// 下载任意制作记录的备份 ZIP，包含任务记录、原画、源码与参考图。
async function downloadBackup(item: ProjectSummary) {
  await downloadFrom(`${apiBase}/api/anime/projects/${item.id}/backup.zip`, "anime-backup.zip");
}

// GIF 参数与导出状态；动图默认 12 fps、50% 尺寸，重绘后自动失效。
const gifFps = ref(12);
const gifScale = ref(50);
const gifExporting = ref(false);
// GIF 延迟按厘秒量化，帧率上限 50，最多编码 600 帧。
const canExportGif = computed(() => Boolean(canExport.value && project.value && project.value.frameCount <= 600));

// 同步导出 GIF：请求完成时任务已带最新 gif 状态，可直接下载。
async function exportGif() {
  if (!project.value || gifExporting.value || !canExportGif.value) return;
  if (!Number.isInteger(gifFps.value) || gifFps.value < 1 || gifFps.value > 50) { error.value = "GIF 帧率须为 1–50 的整数"; return; }
  const id = project.value.id;
  const version = ++selectedVersion;
  // busy 让所有会切换任务或改版本的入口同步禁用，GIF 导出期间界面保持稳定。
  busy.value = true; gifExporting.value = true; error.value = "";
  try {
    // 先落盘未保存的改动要求，避免导出响应把屏幕输入回滚成服务器旧值。
    await savePendingContext(id);
    const value = await request<Project>(`projects/${id}/export-gif`, "POST", { fps: gifFps.value, scale: gifScale.value });
    if (!disposed && version === selectedVersion && project.value?.id === id) applyProject(value);
    if (!disposed && version === selectedVersion) feedback.value = "GIF 已生成，可直接下载";
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "GIF 导出失败"; }
  finally { busy.value = false; gifExporting.value = false; }
}

// 后台任务状态变化时自动启动或停止轮询，页面关闭队列面板也能收到任务完成通知。
watch(activeTaskCount, () => startQueueTimer());
// 初次进入读取历史、编码能力和模型连接；刷新后恢复上次选中的任务。
onMounted(async () => {
  historyLoading.value = true;
  void loadTasks();
  const results = await Promise.allSettled([request<ProjectSummary[]>("projects"), request<{ ffmpeg: boolean; error?: string; enhance?: boolean }>("capabilities"), request<SavedModelSettings>("settings"), request<ImageEnhanceInfo>("image-enhance"), request<LocalDiffusionStatus>("local-diffusion/status"), request<LibraryAsset[]>("library"), request<AnimePromptTemplate[]>("templates")]);
  if (disposed) return;
  if (results[1].status === "fulfilled") capabilities.value = results[1].value;
  if (results[2].status === "fulfilled") applySettings(results[2].value);
  else settingsFeedback.value = "已保存的模型连接读取失败，可重新填写并保存";
  if (results[3].status === "fulfilled") enhanceInfo.value = results[3].value;
  if (results[4].status === "fulfilled") {
    localStatus.value = results[4].value;
    localDirectoryInput.value = results[4].value.directory || "";
    localPythonInput.value = results[4].value.python?.path || "";
    localProviderInput.value = results[4].value.executionProvider === "CPUExecutionProvider" ? "CPUExecutionProvider" : "DmlExecutionProvider";
  } else localStatusError.value = "本地扩散状态读取失败";
  if (results[5].status === "fulfilled" && Array.isArray(results[5].value)) libraryAssets.value = results[5].value;
  if (results[6].status === "fulfilled" && Array.isArray(results[6].value)) promptTemplates.value = results[6].value;
  if (results[0].status === "fulfilled") {
    projects.value = results[0].value;
    let saved = "";
    try { saved = localStorage.getItem("anime-active-project") || ""; } catch { /* 无本地记录时展示最近任务。 */ }
    const selected = projects.value.find((item) => item.id === saved) || projects.value[0];
    if (selected) await selectProject(selected.id);
  } else error.value = "无法连接动漫服务，请确认 NestJS 后端已启动";
  historyLoading.value = false;
});

// 离开页面停止查询与本页面请求，后台任务仍可从历史中继续查看。
onUnmounted(() => { disposed = true; selectedVersion++; clearTimeout(pollTimer); clearInterval(queueTimer); requests.abort(); });
</script>

<template>
  <section class="anime-studio">
    <!-- 工坊标题与本次制作阶段 -->
    <header class="studio-header">
      <div class="studio-brand"><span class="studio-symbol"><el-icon><Film /></el-icon></span><div><p class="eyebrow">FRAME BY FRAME</p><h1>逐帧动漫工坊<span>让想象，一帧帧动起来。</span></h1></div></div>
      <div class="header-actions"><button type="button" class="quiet-button" :class="{ active: diagnosticsOpen }" @click="toggleDiagnostics">运行诊断</button><button type="button" class="quiet-button" @click="libraryOpen = !libraryOpen">素材库<span class="connection-state">{{ libraryAssets.length ? `${libraryAssets.length} 个` : '' }}</span></button><button type="button" class="quiet-button" aria-haspopup="dialog" @click="openModelConnectionDialog">模型连接<span class="connection-state" :class="modelConnectionReady ? 'ready' : 'unconfigured'">{{ modelConnectionReady ? '已配置' : '未配置' }}</span><span class="connection-dot" :class="{ connected: modelConnectionReady }" /></button><button type="button" class="quiet-button" :disabled="busy || editorBusy" @click="importInput?.click()">导入清单</button><input ref="importInput" class="import-input" type="file" accept=".json,application/json" aria-label="导入 storyboard.json" @change="importStoryboard" /><button type="button" class="quiet-button" :disabled="busy || editorBusy || backupImporting" @click="backupInput?.click()">{{ backupImporting ? '导入中…' : '导入备份' }}</button><input ref="backupInput" class="import-input" type="file" accept=".zip,application/zip" aria-label="导入备份 ZIP" @change="importBackup" /><button type="button" class="soft-button" :disabled="busy || editorBusy" @click="newProject"><el-icon><Plus /></el-icon>新片段</button></div>
    </header>
    <!-- 独立制作、上下文画布与按需加载的视频剪辑入口 -->
    <nav class="studio-tabs" aria-label="动漫制作视图"><button type="button" :class="{ active: !graphOpen && !editorOpen }" :aria-pressed="!graphOpen && !editorOpen" :disabled="busy || editorBusy" @click="switchView('project')">片段制作</button><button type="button" :class="{ active: graphOpen }" :aria-pressed="graphOpen" :disabled="busy || editorBusy" @click="switchView('graph')">上下文画布<span>{{ projects.filter(item => item.context).length }} 条关联</span></button><button type="button" :class="{ active: editorOpen }" :aria-pressed="editorOpen" :disabled="busy || editorBusy" @click="openVideoEditor()">视频剪辑</button><button type="button" class="queue-toggle" :class="{ active: queueOpen }" :aria-expanded="queueOpen" @click="toggleQueue">任务队列<span>{{ activeTaskCount ? `${activeTaskCount} 进行中` : taskQueue.length }}</span></button></nav>
    <div v-if="error" class="notice error-notice" role="alert">{{ error }}<button v-if="project" type="button" @click="selectProject(project.id)">刷新任务</button></div>

    <p v-if="feedback" class="studio-feedback" role="status">{{ feedback }}</p>
    <!-- 后台任务队列：统一查看、暂停、继续或重试运行中与待处理的片段 -->
    <section v-if="queueOpen" class="task-queue-panel" aria-label="后台任务队列">
      <div class="queue-heading"><h3>后台任务队列<span>{{ taskQueue.length }}</span></h3><div class="queue-heading-actions"><small class="queue-concurrency">{{ queueCenter.active }} / {{ queueCenter.concurrency }} 并发 · {{ queueCenter.queued }} 排队</small><button type="button" class="text-button" :disabled="queueLoading" @click="loadTasks(true)">{{ queueLoading ? '刷新中…' : '刷新' }}</button><button type="button" class="text-button" :disabled="notificationPermission === 'granted'" @click="enableNotifications">{{ notificationPermission === 'granted' ? '桌面通知已开启' : notificationPermission === 'denied' ? '桌面通知已禁用' : '开启桌面通知' }}</button><button type="button" class="text-button" @click="toggleTaskConfig">{{ taskConfigOpen ? '收起调度配置' : '调度配置' }}</button></div></div>
      <div v-if="taskConfigOpen" class="queue-config">
        <label>最大并发<input v-model.number="taskConfigDraft.concurrency" type="number" min="1" max="8" aria-label="最大并发任务数" /></label>
        <label>估算单价 / 帧<input v-model.number="taskConfigDraft.pricePerFrame" type="number" min="0" max="10000" step="0.01" aria-label="单帧估算单价" /></label>
        <label>币种<input v-model="taskConfigDraft.currency" maxlength="8" aria-label="估算币种" /></label>
        <label>单任务帧数上限<input v-model.number="taskConfigDraft.maxPendingFrames" type="number" min="1" max="3600" placeholder="不限" aria-label="单任务帧数保护上限" /></label>
        <button type="button" class="soft-button" :disabled="taskConfigSaving" @click="saveTaskConfig">{{ taskConfigSaving ? '保存中…' : '保存调度配置' }}</button>
      </div>
      <p v-if="!taskQueue.length && !queueLoading" class="muted-copy">当前没有运行中、排队、已暂停或待处理的片段。</p>
      <div v-for="task in taskQueue" :key="task.id" class="queue-row">
        <div class="queue-info">
          <strong>{{ task.title }}<span v-if="task.queued && task.queuePosition" class="queue-tag">排队第 {{ task.queuePosition }} 位</span><span v-else-if="task.priority === 'high'" class="queue-tag">高优先级</span><span v-if="task.budgetLimit !== undefined" class="queue-tag">预算 {{ task.budgetLimit }} 帧</span></strong>
          <small><span class="queue-status" :data-status="task.status">{{ statusLabels[task.status] }}</span> · {{ task.status === 'planning' ? `${task.plannedFrames || 0}/${task.frameCount} 分镜` : `${task.completedFrames}/${task.frameCount} 帧` }} · {{ task.fps }} fps</small>
          <p v-if="task.estimate" class="queue-estimate">预计剩余 {{ task.estimate.pendingFrames }} 帧 · {{ task.estimate.local ? '本地扩散出图' : `${task.estimate.imageCalls} 次模型调用${task.estimate.planningCalls ? ` + ${task.estimate.planningCalls} 次分镜` : ''}` }} · 约 {{ Math.max(1, Math.ceil(task.estimate.estimatedSeconds / 60)) }} 分钟<template v-if="task.estimate.estimatedCost > 0"> · 估算 {{ task.estimate.estimatedCost.toFixed(2) }} {{ task.estimate.currency }}</template><span v-if="task.estimate.budgetExceeded" class="queue-warning"> · 超过预算上限</span></p>
          <p v-if="task.error" class="queue-error">{{ task.error }}</p>
          <div class="queue-controls">
            <label>优先级<select aria-label="任务优先级" :value="task.priority" @change="updateTask(task, { priority: ($event.target as HTMLSelectElement).value as TaskPriority })"><option value="low">低</option><option value="normal">普通</option><option value="high">高</option></select></label>
            <label class="inline-check"><input type="checkbox" :checked="task.autoResume" aria-label="重启后自动续跑" @change="updateTask(task, { autoResume: ($event.target as HTMLInputElement).checked })" />重启后自动续跑</label>
            <label>预算上限 / 帧<input type="number" min="1" max="3600" placeholder="不限" aria-label="任务预算上限" :value="task.budgetLimit ?? ''" @change="updateTask(task, { budgetLimit: ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value) })" /></label>
          </div>
        </div>
        <div class="queue-actions">
          <button type="button" class="text-button" :disabled="busy || editorBusy" @click="openQueueProject(task.id)">查看</button>
          <button v-if="['planning', 'generating', 'exporting'].includes(task.status)" type="button" class="text-button" :disabled="busy" @click="pauseTask(task)">暂停</button>
          <button v-else type="button" class="soft-button" :disabled="busy || editorBusy" @click="resumeTask(task)">{{ task.status === 'paused' ? '继续' : '重试' }}</button>
        </div>
      </div>
    </section>
    <!-- 运行诊断与版本更新：汇总环境检查、任务占用和本地扩散状态 -->
    <section v-if="diagnosticsOpen" class="diagnostics-panel" aria-label="运行诊断">
      <div class="queue-heading"><h3>运行诊断<span v-if="diagnosticsData">v{{ diagnosticsData.version }}</span></h3><div class="queue-heading-actions"><button type="button" class="text-button" :disabled="diagnosticsLoading" @click="loadDiagnostics">{{ diagnosticsLoading ? '读取中…' : '刷新' }}</button><button type="button" class="text-button" :disabled="updateChecking" @click="checkUpdate">{{ updateChecking ? '检查中…' : '检查更新' }}</button><button type="button" class="text-button" :disabled="!diagnosticsData" @click="copyDiagnostics">复制 JSON</button></div></div>
      <p v-if="diagnosticsError" class="queue-error">{{ diagnosticsError }}</p>
      <template v-if="diagnosticsData">
        <div class="diag-grid">
          <span>运行环境<strong>{{ diagnosticsData.runtime.platform }} · {{ diagnosticsData.runtime.arch }} · Node {{ diagnosticsData.runtime.node }}</strong><small>{{ diagnosticsData.runtime.packaged ? '安装版' : '开发版' }} · 内存 {{ diagnosticsData.runtime.memoryMB }} MB · 已运行 {{ Math.floor(diagnosticsData.runtime.uptimeSeconds / 60) }} 分钟</small></span>
          <span>输出目录<strong>{{ diagnosticsData.paths.outputRoot }}</strong><small>{{ diagnosticsData.projects.total }} 个片段 · {{ diagnosticsData.edits.total }} 个剪辑 · {{ diagnosticsData.media.total }} 个媒体</small></span>
          <span>任务中心<strong>{{ diagnosticsData.projects.active }} 运行 / {{ diagnosticsData.taskCenter?.concurrency || '-' }} 并发 · {{ diagnosticsData.projects.queued }} 排队</strong><small>片段状态：{{ Object.entries(diagnosticsData.projects.byStatus).map(([key, value]) => `${key} ${value}`).join(' / ') || '暂无' }}</small></span>
          <span>本地扩散<strong>{{ diagnosticsData.localDiffusion.ready ? '就绪' : '未就绪' }} · {{ diagnosticsData.localDiffusion.modelsReady }}/{{ diagnosticsData.localDiffusion.modelsTotal }} 模型</strong><small>{{ diagnosticsData.localDiffusion.executionProvider || '' }} {{ diagnosticsData.localDiffusion.python }}</small></span>
        </div>
        <div class="diag-checks"><span v-for="check in diagnosticsData.checks" :key="check.id" class="diag-check" :class="{ ok: check.ok }">{{ check.ok ? '✓' : '!' }} {{ check.label }}：{{ check.hint }}</span></div>
        <p v-if="diagnosticsData.recentRequestFailures.length" class="queue-estimate">最近请求失败：<span v-for="(entry, index) in diagnosticsData.recentRequestFailures" :key="index">{{ index ? '；' : '' }}{{ entry.endpoint }} {{ entry.status || '' }} {{ entry.error || '' }}</span></p>
      </template>
      <p v-if="updateInfo" class="queue-estimate">{{ updateInfo.updateAvailable ? `发现新版本 ${updateInfo.latestVersion}（当前 ${updateInfo.currentVersion}）${updateInfo.notes ? `：${updateInfo.notes}` : ''}` : updateInfo.error || updateInfo.message || `当前已是最新版本 ${updateInfo.currentVersion}` }}<a v-if="updateInfo.updateAvailable && updateInfo.url" :href="updateInfo.url" target="_blank" rel="noopener"> 前往下载</a></p>
    </section>
    <!-- 模型连接按需弹出；原配置状态在页面内保持，切换视图不会丢失。 -->
    <ModelConnectionDialog ref="modelConnectionDialog">
    <section class="connection-form" aria-label="模型连接配置">
      <!-- 配置生成 HTML 所需的文字模型连接 -->
      <div class="connection-grid">
        <label>
          服务商
          <el-select v-model="providerId" class="field-control" :disabled="imageChecking" @change="handleProviderChange">
            <el-option v-for="item in modelProviders" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </label>
        <label>
          API 地址
          <el-input v-model="planner.baseUrl" aria-label="主模型 API 地址" placeholder="请填写 API 基础地址" :disabled="imageChecking" @change="handleConnectionAddressChange" />
        </label>
        <label>
          API Key
          <el-input v-model="planner.apiKey" aria-label="主模型 API Key" type="password" show-password autocomplete="off" placeholder="sk-…" :disabled="imageChecking" @change="handleCatalogChange" />
        </label>
        <!-- 模型选择与获取结果提示 -->
        <label>
          主模型
          <span class="model-row">
            <el-select v-model="planner.model" class="field-control" aria-label="主模型" filterable clearable value-on-clear="" allow-create default-first-option placeholder="选择或输入模型名" :loading="modelCatalog.loading" :disabled="imageChecking" @change="handleModelChange" @visible-change="openModelList">
              <el-option-group v-if="selectedProvider.models.length" label="常见模型">
                <el-option v-for="item in selectedProvider.models" :key="`common-${item}`" :label="item" :value="item" />
              </el-option-group>
              <el-option-group v-if="modelCatalog.models.length" label="接口返回">
                <el-option v-for="item in modelCatalog.models" :key="`planner-${item}`" :label="item" :value="item" />
              </el-option-group>
            </el-select>
            <button type="button" class="model-fetch" aria-label="获取主模型列表" :disabled="!canLoadModels() || modelCatalog.loading || imageChecking" @click="loadModels"><el-icon><Refresh /></el-icon>{{ modelCatalog.loading ? '获取中' : '获取' }}</button>
          </span>
          <small class="model-hint model-feedback" :class="modelCatalog.feedback?.type" role="status" aria-live="polite" aria-atomic="true">{{ modelCatalog.feedback?.message || '下拉时自动拉取一次；也可手动输入模型名。' }}</small>
        </label>
      </div>

      <!-- 多套模型配置与最近请求日志，便于在不同服务商间切换和排查失败原因 -->
      <div class="profile-bar">
        <el-select :model-value="activeProfileId" class="field-control" aria-label="已保存的模型配置" placeholder="选择已保存配置" :disabled="imageChecking" @change="applyProfile">
          <el-option v-for="item in savedProfiles" :key="item.id" :label="`${item.name} · ${item.planner.model}`" :value="item.id" />
        </el-select>
        <el-input v-model="profileName" aria-label="新配置名称" placeholder="配置名称（留空用模型名）" maxlength="60" :disabled="imageChecking" />
        <button type="button" class="soft-button" :disabled="imageChecking || !modelReady(planner)" @click="saveProfile">保存为配置</button>
        <button v-if="activeProfileId" type="button" class="text-button" :disabled="imageChecking" @click="deleteProfile">删除配置</button>
      </div>
      <div class="request-logs">
        <button type="button" class="text-button" :aria-expanded="logsOpen" @click="toggleRequestLogs">{{ logsOpen ? '收起请求日志' : `请求日志${requestLogs.length ? `（${requestLogs.length}）` : ''}` }}</button>
        <template v-if="logsOpen">
          <button type="button" class="text-button" :disabled="logsLoading" @click="loadRequestLogs">{{ logsLoading ? '读取中…' : '刷新日志' }}</button>
          <p v-if="!requestLogs.length && !logsLoading" class="connection-meta">暂无模型请求记录，完成一次检测或生成后会显示在这里。</p>
          <ul v-else class="log-list">
            <li v-for="(log, index) in requestLogs" :key="`${log.time}-${index}`" :class="{ failed: !log.ok }"><span>{{ formatLogTime(log.time) }}</span><span>{{ log.endpoint }}</span><span>{{ log.model || '—' }}</span><span>{{ log.durationMs }} ms</span><strong>{{ log.ok ? '成功' : `失败${log.status ? ` ${log.status}` : ''}` }}</strong><em v-if="log.error">{{ log.error }}</em></li>
          </ul>
        </template>
      </div>

      <!-- 文字验连和保存反馈 -->
      <p v-if="imageCheckError" class="connection-status" role="alert">{{ imageCheckError }}</p>
      <p v-if="settingsFeedback" class="connection-status" role="alert">{{ settingsFeedback }}</p>
      <p class="connection-meta">Key 保存在本机 AES-256-GCM 加密文件，密钥{{ keyProtection === 'dpapi' ? '由 Windows DPAPI 当前用户保护' : '独立保存且不会进入 Git' }}。<span v-if="savedSettingsPath"> 位置：{{ savedSettingsPath }}</span></p>
    </section>
    <template #footer>
      <div class="connection-footer"><span class="connection-footer-note" role="status">{{ imageChecking ? '正在检测文字接口…' : '点击完成会验证模型能否返回文字。' }}</span><button type="button" class="text-button danger-text" :disabled="imageChecking" @click="clearSavedKeys">清除已保存密钥</button><button type="button" class="soft-button" :disabled="imageChecking" @click="completeModelConnection">{{ imageChecking ? '检测中…' : '完成' }}</button></div>
    </template>
    </ModelConnectionDialog>

    <!-- 进入画布才加载 X6，节点数据直接复用当前任务列表 -->
    <Suspense v-if="graphLoaded"><StoryContextGraph v-show="graphOpen" :active="graphOpen" :projects="projects" :active-project-id="projectId" :api-base="apiBase" :busy="busy" :save-context="saveContext" @open="openGraphProject" @continue="prepareContinuation" @duplicate="duplicateGraphProject" @create="newProject" @edit="openVideoEditor" /><template #fallback><p class="graph-loading">正在加载上下文画布…</p></template></Suspense>

    <!-- 剪辑器首次进入才加载，切换视图保留当前草稿并暂停后台预览 -->
    <Suspense v-if="editorLoaded"><VideoEditor v-show="editorOpen" :active="editorOpen" :projects="projects" :api-base="apiBase" :initial-source-id="editorSourceId" :source-sequence="editorSourceSequence" :can-encode="Boolean(capabilities?.ffmpeg)" @busy="editorBusy = $event" @open-source="openEditorSource" /><template #fallback><p class="graph-loading">正在加载剪辑工作台…</p></template></Suspense>
    <!-- 跨片段复用的角色、服装、场景与画风素材库，可上传、筛选并复制为当前片段参考图 -->
    <section v-if="libraryOpen && !graphOpen && !editorOpen" class="library-panel" aria-label="全局素材库">
      <div class="library-heading"><h3>全局素材库<span>{{ libraryAssets.length }} 个素材</span></h3><div><button type="button" class="text-button" :disabled="libraryLoading" @click="loadLibrary">{{ libraryLoading ? '读取中…' : '刷新' }}</button><button type="button" class="text-button" @click="libraryOpen = false">收起</button></div></div>
      <div class="library-toolbar">
        <label>筛选<select v-model="libraryKindFilter" aria-label="筛选素材类型"><option value="">全部类型</option><option v-for="(label, kind) in libraryKindLabels" :key="kind" :value="kind">{{ label }}</option></select></label>
        <label>上传类型<select v-model="libraryUploadKind" aria-label="上传素材类型"><option v-for="(label, kind) in libraryKindLabels" :key="kind" :value="kind">{{ label }}</option></select></label>
        <label>素材名称<input v-model="libraryName" maxlength="60" placeholder="如：女主小雨" /></label>
        <label>标签<input v-model="libraryTags" maxlength="200" placeholder="逗号分隔，最多 12 个" /></label>
        <label class="library-description">素材说明<input v-model="libraryDescription" maxlength="300" placeholder="角色特征、服装细节或场景氛围" /></label>
        <button type="button" class="soft-button" :disabled="libraryUploading" @click="libraryInput?.click()">{{ libraryUploading ? '上传中…' : '上传 PNG 素材' }}</button>
        <input ref="libraryInput" class="import-input" type="file" accept="image/png,.png" aria-label="选择 PNG 素材" @change="uploadLibraryAsset" />
      </div>
      <p v-if="libraryError" class="inline-error" role="alert">{{ libraryError }}</p>
      <p v-if="!visibleLibraryAssets.length && !libraryLoading" class="frame-hint">还没有符合条件的素材，上传一张 PNG 即可在后续片段中复用。</p>
      <div class="library-grid">
        <article v-for="asset in visibleLibraryAssets" :key="asset.id" class="library-card">
          <img :src="`${apiBase}/api/anime/library/${asset.id}/image`" :alt="asset.name" loading="lazy" />
          <div><strong>{{ asset.name }}</strong><small>{{ libraryKindLabels[asset.kind] }} · {{ asset.width }}×{{ asset.height }}</small><p v-if="asset.description">{{ asset.description }}</p><span v-if="asset.tags?.length" class="library-tags"><i v-for="tag in asset.tags" :key="tag">{{ tag }}</i></span></div>
          <div class="library-actions"><button v-if="project" type="button" class="soft-button" :disabled="busy || redrawLocked || (project.references?.length || 0) >= 8" @click="addLibraryReference(asset)">加入当前片段参考</button><button type="button" class="text-button danger-text" :disabled="libraryUploading" @click="removeLibraryAsset(asset)">删除</button></div>
        </article>
      </div>
    </section>
    <!-- 续接任务的参考图与每片段改动要求，保存不会自动重做旧画面 -->
    <section v-if="!graphOpen && !editorOpen && (continuation || project?.context)" class="context-panel" aria-label="当前片段的上下文与改动"><template v-if="continuation"><img :src="`${apiBase}/api/anime/projects/${continuation.source.id}/frames/${continuation.source.frameCount}?v=${encodeURIComponent(continuation.source.updatedAt)}`" alt="上文末帧参考" /><div><h2>承接：{{ continuation.source.title }}</h2><p>新片段将使用上文末帧与角色设定。请在下方填写新剧情，并为这一段指定改动。</p><label>这个后续片段的改动要求<textarea v-model="continuation.instruction" rows="2" maxlength="16000" placeholder="例如：人物和服装保持一致，把背景改为黄昏，镜头拉近。" /></label><button type="button" class="text-button" @click="continuation = null">改为独立片段</button></div></template><template v-else-if="project?.context"><img :src="`${apiBase}/api/anime/projects/${project.id}/context.png?v=${encodeURIComponent(project.updatedAt)}`" alt="当前片段使用的上文末帧快照" /><div><h2>承接：{{ project.context.title }} · 第 {{ project.context.frameIndex }} 帧</h2><p>改动仅影响本段之后的生成与重绘，已有原画保留。整段修改可复制新版本。</p><label>本段改动要求<textarea v-model="contextInstruction" rows="2" maxlength="16000" :readonly="running || busy" /></label><button type="button" class="soft-button" :disabled="running || busy" @click="saveContext(project.id, { projectId: project.context.projectId, instruction: contextInstruction })">保存本段要求</button><button type="button" class="text-button" :disabled="busy" @click="selectProject(project.context.projectId)">查看上文片段</button></div></template></section>

    <div v-show="!graphOpen && !editorOpen" class="studio-workspace">
      <!-- 左侧剧情、画风和高帧率参数 -->
      <aside class="director-panel">
        <div class="panel-heading"><span class="step-number">01</span><h2>写下你的画面</h2><span class="micro-label">DIRECT</span></div>
        <!-- 剧情输入和可选的 AI 联想建议 -->
        <label class="field-label" for="anime-prompt">剧情与动作</label>
        <textarea
          id="anime-prompt"
          ref="storyPromptInput"
          v-model="form.prompt"
          class="story-input"
          :maxlength="storyPromptLimit"
          placeholder="例如：黄昏的天台上，短发少女缓缓转身，风吹动发梢与白色衬衫，远处的城市灯光逐渐亮起。固定机位，动作自然连续。"
          @focus="storyFocused = true"
          @blur="blurStoryPrompt"
          @compositionstart="storyComposing = true"
          @compositionend="storyComposing = false"
          @keydown="handleStoryPromptKeydown"
        />
        <div role="status">
          <button v-if="visibleStorySuggestion" type="button" class="story-suggestion" aria-label="追加 AI 联想" aria-describedby="anime-story-suggestion" @pointerdown.prevent @click="acceptStorySuggestion">
            <span class="story-suggestion-heading"><strong>AI 联想</strong><span><kbd>Tab</kbd> 追加</span></span>
            <span id="anime-story-suggestion" class="story-suggestion-text">{{ visibleStorySuggestion }}</span>
          </button>
          <p v-else-if="storySuggestionState === 'loading'" class="story-suggestion-status">AI 正在联想…</p>
          <p v-else-if="storySuggestionState === 'error'" class="story-suggestion-status">暂时无法获取 AI 联想</p>
        </div>
        <p class="field-help">可在描述中指定角色、场景、机位和动作节奏。</p>
        <div class="template-panel">
          <div class="style-field-heading"><span class="field-label">故事模板</span><span class="template-actions"><button type="button" class="text-button" :disabled="templateBusy || !form.prompt.trim()" @click="saveCurrentTemplate">{{ templateBusy ? '处理中…' : '存为模板' }}</button><button v-if="selectedTemplate && !selectedTemplate.builtin" type="button" class="text-button" :disabled="templateBusy" @click="removeSelectedTemplate">删除模板</button></span></div>
          <select :value="selectedTemplateId" aria-label="故事模板" :disabled="templateBusy" @change="applyPromptTemplate(($event.target as HTMLSelectElement).value)"><option value="">不使用模板</option><option v-for="template in promptTemplates" :key="template.id" :value="template.id">{{ template.builtin ? '内置' : '自定义' }} · {{ template.name }}</option></select>
          <p v-if="selectedTemplate?.description" class="field-help">{{ selectedTemplate.description }}</p>
        </div>
        <div class="story-meta-row"><label>系列名称<input v-model="form.series" maxlength="100" placeholder="例如：夏日物语" /></label><label>集数<input v-model.number="form.episode" type="number" min="1" max="9999" placeholder="可选" /></label></div>
        <label class="field-label" for="anime-script">剧本与对白（可选）<textarea id="anime-script" v-model="form.script" rows="2" maxlength="20000" placeholder="按场次写对白与旁白，分镜时会随画面设定一起交给文字模型" /></label>
        <!-- 通过文本库选择画面风格，选中后显示完整描述 -->
        <div class="style-field-heading">
          <span class="field-label">画面风格</span>
          <button
            type="button"
            class="text-button"
            aria-haspopup="dialog"
            :aria-describedby="form.style ? 'anime-style' : undefined"
            :aria-busy="styleLibraryLoading"
            @click="openStyleLibrary"
          >
            {{ styleLibraryLoading ? '加载中…' : '文本库' }}
          </button>
        </div>
        <p v-if="form.style" id="anime-style" class="style-description">{{ form.style }}</p>
        <component
          :is="styleLibraryComponent"
          v-if="styleLibraryComponent"
          ref="styleLibraryDialog"
          @select="form.style = $event"
        />
        <label class="field-label" for="anime-size">画幅</label><select id="anime-size" v-model="form.size"><option value="1536x864">16:9 横屏 · 1536 × 864</option><option value="864x1536">9:16 竖屏 · 864 × 1536</option><option value="1024x1024">1:1 方形 · 1024 × 1024</option><option value="1536x1024">3:2 横屏 · 1536 × 1024</option></select>
        <div class="parameter-row"><label class="field-label" for="anime-count">独立图片数量<input id="anime-count" v-model.number="form.frameCount" type="number" min="1" max="3600" step="1" /></label><label class="field-label" for="anime-fps">目标帧率 / fps<input id="anime-fps" v-model.number="form.fps" type="number" min="1" max="240" step="1" /></label></div>
        <div class="fps-presets"><button v-for="fps in [24, 30, 60, 120, 240]" :key="fps" type="button" :class="{ selected: form.fps === fps }" @click="form.fps = fps">{{ fps }}<span>fps</span></button></div>
        <div class="duration-card"><div><span>预计片段时长</span><strong>{{ Number.isFinite(Number(draftDuration)) ? draftDuration : '—' }}<small>秒</small></strong></div><p>{{ form.frameCount }} 张图片 ÷ {{ form.fps }} fps<br />更高帧率需要更多连续原画。</p></div>
        <!-- 出图方式：云端模型逐帧 HTML 或本地扩散离线出图 -->
        <div class="generation-mode" aria-label="出图方式">
          <span class="field-label">出图方式</span>
          <label class="three-render-option"><input v-model="useLocalDiffusion" type="radio" :value="false" :disabled="busy || running" />云端模型 · 逐帧生成 HTML</label>
          <label class="three-render-option"><input v-model="useLocalDiffusion" type="radio" :value="true" :disabled="busy || running" />本地扩散 · 离线生成 PNG</label>
          <p class="frame-hint">本地状态：<span :class="{ 'inline-error': localStatus && !localStatus.ready }">{{ localStatusSummary }}</span><button type="button" class="text-button" @click="openLocalSettings">{{ localSettingsOpen ? '收起设置' : '本地模型设置' }}</button><button type="button" class="text-button" :disabled="localStatusLoading" @click="loadLocalStatus(true)">{{ localStatusLoading ? '检测中…' : '校验模型' }}</button></p>
          <div v-if="localSettingsOpen" class="local-settings-card">
            <label>本地模型目录<input v-model="localDirectoryInput" placeholder="包含 model 与 venv 的目录" :disabled="localStatusLoading" /></label>
            <label>Python 路径（可选）<input v-model="localPythonInput" placeholder="留空自动检测虚拟环境或系统 Python" :disabled="localStatusLoading" /></label>
            <label>执行后端<select v-model="localProviderInput" :disabled="localStatusLoading"><option value="DmlExecutionProvider">DirectML（GPU）</option><option value="CPUExecutionProvider">CPU</option></select></label>
            <div class="enhance-actions"><button type="button" class="soft-button" :disabled="localStatusLoading" @click="saveLocalConfig">保存并检测</button><button type="button" class="text-button" :disabled="localStatusLoading" @click="loadLocalStatus(false)">刷新状态</button></div>
            <p v-if="localStatusError" class="inline-error">{{ localStatusError }}</p>
            <ul v-if="localStatus?.issues.length" class="local-issues"><li v-for="issue in localStatus.issues" :key="issue">{{ issue }}</li></ul>
          </div>
          <template v-if="useLocalDiffusion">
            <div class="enhance-grid">
              <label>采样步数<input v-model.number="localSteps" type="number" min="1" max="80" step="1" :disabled="busy || running" /></label>
              <label>引导系数<input v-model.number="localCfg" type="number" min="1" max="20" step="0.5" :disabled="busy || running" /></label>
              <label>随机种子<input v-model.number="localSeed" type="number" min="0" max="2147483647" step="1" :disabled="busy || running" /></label>
              <label>帧间重绘强度 <strong>{{ localStrength }}</strong><input v-model.number="localStrength" type="range" min="0.05" max="1" step="0.05" :disabled="busy || running" /></label>
            </div>
            <label class="three-render-option"><input v-model="localContinue" type="checkbox" :disabled="busy || running" />相邻帧图生图保持连续</label>
            <label class="three-render-option"><input v-model="localUpscale" type="checkbox" :disabled="busy || running" />Real-ESRGAN 4 倍超分</label>
            <label v-if="localUpscale">超分融合比例 <strong>{{ localUpscaleBlend }}</strong><input v-model.number="localUpscaleBlend" type="range" min="0" max="1" step="0.05" :disabled="busy || running" /></label>
            <label class="enhance-profile-field">负面提示词<input v-model="localNegative" maxlength="2000" placeholder="lowres, blurry, watermark…" :disabled="busy || running" /></label>
            <p class="frame-hint">DreamShaper 的 CLIP 文本编码器对英文提示词效果更好；本地生成不消耗云端接口额度，单帧耗时取决于显卡与步数。</p>
          </template>
        </div>
        <!-- 新片段的逐帧 HTML 渲染方式（本地扩散模式不适用） -->
        <label v-if="!useLocalDiffusion" class="three-render-option"><input v-model="form.useThreeJs" type="checkbox" :disabled="busy || running" />使用 Three.js 生成 HTML</label>
        <!-- 新片段出图时的图像增强配置，生成前可随时调整预设与强度 -->
        <div class="enhance-options" aria-label="图像增强设置">
          <label class="three-render-option"><input v-model="form.enhanceEnabled" type="checkbox" :disabled="busy || running || !enhanceAvailable" />图像增强 · 提升成片清晰度与质感</label>
          <p v-if="!enhanceAvailable" class="frame-hint">当前未安装图像增强模块，生成将保持原始画面。</p>
          <template v-if="form.enhanceEnabled && enhanceAvailable">
            <div class="enhance-grid">
              <label>增强风格
                <select v-model="form.enhancePreset" aria-label="新片段增强风格" :disabled="busy || running">
                  <option v-for="item in enhancePresets" :key="item.id" :value="item.id">{{ item.label }}</option>
                </select>
              </label>
              <label>增强强度 <strong>{{ form.enhanceStrength }}</strong>
                <input v-model.number="form.enhanceStrength" type="range" min="0" max="100" step="1" aria-label="新片段增强强度" :disabled="busy || running" />
              </label>
            </div>
            <label v-if="enhanceProfiles.length" class="enhance-profile-field">图像增强配置
              <select v-model="form.enhanceProfile" aria-label="新片段图像增强配置" :disabled="busy || running">
                <option value="">不使用增强配置</option>
                <option v-for="item in enhanceProfiles" :key="item.id" :value="item.id">{{ item.builtin ? '内置' : '训练' }} · {{ item.label || item.id }}{{ item.items ? ' · ' + item.items + ' 张配对图' : '' }}</option>
              </select>
            </label>
            <label v-if="!useLocalDiffusion" class="three-render-option"><input v-model="form.enhanceTeacher" type="checkbox" :disabled="busy || running" />模型重绘增强 · 使用当前模型逐轮提升画面</label>
            <div v-if="form.enhanceTeacher && !useLocalDiffusion" class="enhance-grid">
              <label>迭代轮数<input v-model.number="form.enhanceRounds" type="number" min="1" max="8" step="1" aria-label="新片段模型重绘轮数" :disabled="busy || running" /></label>
              <label>目标分数<input v-model.number="form.enhanceTarget" type="number" min="0" max="100" step="1" aria-label="新片段目标画质分数" :disabled="busy || running" /></label>
            </div>
          </template>
        </div>
        <button type="button" class="primary-button create-button" :disabled="busy || running || !form.prompt.trim() || !Number.isInteger(form.frameCount) || form.frameCount < 1 || form.frameCount > 3600 || !Number.isInteger(form.fps) || form.fps < 1 || form.fps > 240" @click="createProject"><el-icon><MagicStick /></el-icon>{{ useLocalDiffusion ? (busy && running ? '正在本地出图…' : '本地生成视频') : project?.directHtml && running ? '正在生成视频…' : '生成视频' }}<el-icon><ArrowRight /></el-icon></button>
        <p class="production-note">{{ useLocalDiffusion ? '使用本地扩散逐帧出图，可叠加 Real-ESRGAN 超分并自动合成 MP4。' : '逐帧生成 HTML，渲染完成后自动合成 MP4。' }}</p>
      </aside>

      <!-- 中央原画预览与独立帧时间轴 -->
      <main class="preview-panel" tabindex="0" aria-label="动漫预览与原画检查" @keydown="handlePreviewKey">
        <div class="panel-heading"><span class="step-number">02</span><h2>{{ project?.title || '你的下一部动漫' }}</h2><span class="micro-label">PREVIEW</span></div>
        <div class="preview-stage" :class="{ portrait: project?.size === '864x1536' }">
          <canvas v-if="completedCount" ref="canvas" aria-label="当前动漫原画预览" />
          <div v-else class="empty-stage"><div class="frame-illustration"><span /><el-icon><Film /></el-icon><i /><b /></div><p>{{ project?.status === 'planning' ? '正在编写分镜' : project?.status === 'generating' ? '正在生成第一帧' : project?.frames.length ? '等待生成原画' : '每一个故事，都从第一帧开始' }}</p><span>{{ project ? '角色、场景和动作将在这里连成画面。' : '写下一个画面，创造属于你的动漫片段。' }}</span><div class="empty-stage-tags"><span>独立原画</span><span>最高 240 fps</span><span>MP4 导出</span></div></div>
          <span v-if="completedCount" class="stage-frame-label">FRAME {{ String(currentFrame).padStart(4, '0') }} / {{ completedCount }}</span>
          <span v-if="loading && !playing" class="stage-loading">正在解码原画…</span>
        </div>
        <p v-if="previewError" class="inline-error" role="alert">{{ previewError }}</p>
        <div class="transport"><div class="transport-buttons"><button type="button" aria-label="上一帧" :disabled="!completedCount" @click="seek(currentFrame - 1)"><el-icon><ArrowLeft /></el-icon></button><button type="button" class="play-button" :aria-label="playing ? '暂停播放' : '播放原画'" :disabled="!completedCount" @click="toggle"><el-icon><VideoPause v-if="playing" /><VideoPlay v-else /></el-icon></button><button type="button" aria-label="下一帧" :disabled="!completedCount" @click="seek(currentFrame + 1)"><el-icon><ArrowRight /></el-icon></button></div><span class="timecode">{{ ((currentFrame - 1) / previewFps).toFixed(2) }} <span>/ {{ ((project?.frameCount || 0) / previewFps).toFixed(2) }} s</span></span><label class="loop-control"><input v-model="loop" type="checkbox" />循环预览</label><label class="playback-rate">播放帧率<input v-model.number="previewFps" type="number" min="1" max="240" step="1" aria-label="播放与导出帧率" /><span>fps</span></label></div>
        <input class="scrubber" type="range" min="1" :max="Math.max(completedCount, 1)" :value="currentFrame" :disabled="!completedCount" aria-label="定位动漫帧" @input="seek(Number(($event.target as HTMLInputElement).value))" />
        <p class="preview-note">聚焦预览区后：空格播放 / 暂停，← → 逐帧，Home / End 跳到首尾。预览受屏幕刷新率与图片解码速度影响。</p>
        <!-- 单帧检查独立于完整分镜编辑，重绘成功前保留当前原画 -->
        <section v-if="completedCount && selectedFrame" class="frame-inspector" aria-label="当前原画详情">
          <div class="inspector-heading"><h3>第 {{ currentFrame }} 帧 <span>V{{ (selectedFrame.revision || 0) + 1 }}</span></h3><div><button type="button" class="text-button" :disabled="exportingOriginals" @click="download('frame')">下载此帧</button><button type="button" class="text-button" :aria-expanded="inspectorOpen" @click="inspectorOpen = !inspectorOpen">{{ inspectorOpen ? '收起详情' : '调整 / 重绘' }}</button></div></div>
          <p v-if="!inspectorOpen && selectedFrame.prompt" class="frame-caption">{{ selectedFrame.prompt }}</p>
          <template v-if="inspectorOpen">
            <label class="field-label" for="anime-frame-prompt">当前帧画面与动作<textarea id="anime-frame-prompt" v-model="framePrompt" rows="3" maxlength="16000" placeholder="描述要调整的画面细节（本地扩散模式可留空沿用当前提示词）" :readonly="running || busy" /></label>
            <p class="frame-hint">生成模型 {{ project?.imageModel }}。重绘参考首帧、相邻帧与当前帧。重绘成功后需重新合成 MP4。</p>
            <button type="button" class="soft-button" :disabled="redrawLocked || (!project?.localDiffusion && !framePrompt.trim())" @click="regenerateFrames(false)"><el-icon><Refresh /></el-icon>{{ project?.regeneratingFrame === currentFrame ? '正在重绘当前帧…' : `重绘第 ${currentFrame} 帧` }}</button>
            <button type="button" class="soft-button" :disabled="redrawLocked || enhanceBusy || !enhanceAvailable" @click="enhanceExistingFrames([currentFrame])"><el-icon><MagicStick /></el-icon>{{ project?.regeneratingFrame === currentFrame ? '正在增强当前帧…' : `增强第 ${currentFrame} 帧` }}</button>
            <!-- 画质指标对比：展示当前版本与上一历史版本的锐度、对比度、色彩与裁切差异 -->
            <div v-if="frameQuality || frameQualityLoading" class="quality-card">
              <div class="history-toolbar"><strong>画质对比</strong><button type="button" class="text-button" :disabled="frameQualityLoading" @click="loadFrameQuality">{{ frameQualityLoading ? '分析中…' : '刷新' }}</button></div>
              <template v-if="frameQuality">
                <div class="quality-grid">
                  <span>综合评分<strong>{{ frameQuality.current.metrics.score }}<small v-if="frameQuality.previous"> · 上一版 {{ frameQuality.previous.metrics.score }}（{{ frameQuality.current.metrics.score >= frameQuality.previous.metrics.score ? '+' : '' }}{{ (frameQuality.current.metrics.score - frameQuality.previous.metrics.score).toFixed(1) }}）</small></strong></span>
                  <span>锐度<strong>{{ frameQuality.current.metrics.sharpness }}<small v-if="frameQuality.previous"> · {{ frameQuality.previous.metrics.sharpness }}</small></strong></span>
                  <span>对比度<strong>{{ frameQuality.current.metrics.contrast }}<small v-if="frameQuality.previous"> · {{ frameQuality.previous.metrics.contrast }}</small></strong></span>
                  <span>色彩<strong>{{ frameQuality.current.metrics.colorfulness }}<small v-if="frameQuality.previous"> · {{ frameQuality.previous.metrics.colorfulness }}</small></strong></span>
                  <span>平均亮度<strong>{{ frameQuality.current.metrics.meanLuma }}<small v-if="frameQuality.previous"> · {{ frameQuality.previous.metrics.meanLuma }}</small></strong></span>
                  <span>裁切比例<strong>{{ frameQuality.current.metrics.clipping }}<small v-if="frameQuality.previous"> · {{ frameQuality.previous.metrics.clipping }}</small></strong></span>
                </div>
                <p v-if="!frameQuality.previous" class="frame-hint">还没有历史版本，增强或重绘后可对比前后指标。</p>
              </template>
            </div>
            <!-- 单帧增强覆盖：只影响当前帧，可覆盖预设、强度与局部区域 -->
            <div class="frame-override">
              <div class="history-toolbar"><strong>本帧增强覆盖</strong><label class="inline-check"><input v-model="frameOverride.enabled" type="checkbox" :disabled="running || busy" />启用</label></div>
              <template v-if="frameOverride.enabled">
                <div class="enhance-grid">
                  <label>预设<select v-model="frameOverride.preset" aria-label="本帧增强预设"><option value="">沿用片段</option><option v-for="item in enhancePresets" :key="item.id" :value="item.id">{{ item.label }}</option></select></label>
                  <label>强度<input v-model.number="frameOverride.strength" type="number" min="0" max="100" step="1" placeholder="沿用片段" aria-label="本帧增强强度" /></label>
                </div>
                <label class="inline-check"><input v-model="frameOverride.regionEnabled" type="checkbox" :disabled="running || busy" />只增强局部区域</label>
                <div v-if="frameOverride.regionEnabled" class="enhance-grid">
                  <label>X<input v-model.number="frameOverride.region.x" type="number" min="0" max="1" step="0.05" /></label>
                  <label>Y<input v-model.number="frameOverride.region.y" type="number" min="0" max="1" step="0.05" /></label>
                  <label>宽度<input v-model.number="frameOverride.region.width" type="number" min="0.001" max="1" step="0.05" /></label>
                  <label>高度<input v-model.number="frameOverride.region.height" type="number" min="0.001" max="1" step="0.05" /></label>
                </div>
              </template>
              <div class="enhance-actions"><button type="button" class="soft-button" :disabled="frameOverrideSaving || running || busy" @click="saveFrameOverride">{{ frameOverrideSaving ? '保存中…' : frameOverride.enabled ? '保存本帧覆盖' : '清除本帧覆盖' }}</button><button v-if="frameOverride.enabled" type="button" class="text-button" :disabled="frameOverrideSaving" @click="resetFrameOverrideDraft">重置草稿</button></div>
            </div>
            <!-- 历史重绘版本：可逐版对比与恢复，恢复后当前版本自动保留为历史 -->
            <div class="frame-history">
              <div class="history-toolbar"><strong>历史版本</strong><button type="button" class="text-button" :disabled="frameHistoryLoading" @click="loadFrameHistory">{{ frameHistoryLoading ? '读取中…' : '刷新' }}</button></div>
              <p v-if="frameHistoryError" class="inline-error">{{ frameHistoryError }}</p>
              <p v-else-if="frameHistory && frameHistory.versions.length <= 1" class="frame-hint">重绘后会保留旧版本，最多 5 版，可在这里对比或恢复。</p>
              <div v-if="frameHistory && frameHistory.versions.length > 1" class="history-versions">
                <div v-for="version in frameHistory.versions" :key="version.revision" class="history-version" :class="{ active: version.current, comparing: compareRevision === version.revision }">
                  <img :src="version.current ? frameUrl(currentFrame) : historyUrl(currentFrame, version.revision)" :alt="`第 ${currentFrame} 帧 V${version.revision + 1}`" loading="lazy" />
                  <span>V{{ version.revision + 1 }}{{ version.current ? ' 当前' : '' }}</span>
                  <div v-if="!version.current"><button type="button" class="text-button" :disabled="redrawLocked" @click="compareRevision = compareRevision === version.revision ? null : version.revision">{{ compareRevision === version.revision ? '取消对比' : '对比' }}</button><button type="button" class="text-button" :disabled="redrawLocked || busy" @click="restoreFrameVersion(version.revision)">恢复</button></div>
                </div>
              </div>
              <div v-if="compareRevision !== null" class="history-compare">
                <div class="compare-stage">
                  <img :src="frameUrl(currentFrame)" alt="当前版本" />
                  <img class="compare-overlay" :src="historyUrl(currentFrame, compareRevision)" alt="历史版本" :style="{ clipPath: `inset(0 0 0 ${compareSplit}%)` }" />
                  <span class="compare-label left">当前 V{{ (selectedFrame.revision || 0) + 1 }}</span><span class="compare-label right">历史 V{{ compareRevision + 1 }}</span>
                </div>
                <label class="compare-slider">对比分界<input type="range" min="0" max="100" :value="compareSplit" aria-label="当前与历史版本对比分界" @input="compareSplit = Number(($event.target as HTMLInputElement).value)" /></label>
              </div>
            </div>
          </template>
        </section>
        <!-- 原画时间轴与批量重绘操作区 -->
        <div class="timeline-heading">
          <h3>原画时间轴<span>{{ project?.frameCount || 0 }} FRAMES</span></h3>
          <div>
            <button v-if="completedCount" type="button" class="text-button" :disabled="redrawLocked" :aria-expanded="batchOpen" @click="toggleBatch">{{ batchOpen ? '退出批量调整' : '批量调整' }}</button>
            <button v-if="completedCount > 1" type="button" class="text-button" :aria-expanded="consistencyOpen" @click="toggleConsistency">{{ consistencyOpen ? '收起一致性' : '一致性检查' }}</button>
            <button type="button" class="text-button" :disabled="timelinePage === 0" aria-label="上一组原画" @click="timelinePage--">上一组</button>
            <button type="button" class="text-button" :disabled="!project || (timelinePage + 1) * 24 >= project.frames.length" aria-label="下一组原画" @click="timelinePage++">下一组</button>
          </div>
        </div>
        <section v-if="batchOpen" class="batch-panel" aria-label="批量调整原画">
          <div class="batch-tools">
            <span role="status">已选 {{ batchIndices.length }} 帧</span>
            <button type="button" class="text-button" :disabled="redrawLocked || !selectableGroup.length" @click="toggleBatchGroup">{{ batchGroupSelected ? '取消本组选择' : '选择本组' }}</button>
            <button type="button" class="text-button" :disabled="redrawLocked || !batchIndices.length" @click="batchIndices = []">清空选择</button>
          </div>
          <label for="anime-batch-prompt" class="field-label">共同调整要求</label>
          <textarea id="anime-batch-prompt" v-model="batchPrompt" rows="2" maxlength="16000" placeholder="例如，把背景改为夜晚，保留各帧动作" :readonly="redrawLocked" />
          <p class="frame-hint">将要求应用到选中的帧。重绘成功后需重新合成 MP4。</p>
          <div class="batch-tools">
            <button v-if="batchRevisions" type="button" class="soft-button" :disabled="busy" @click="runAction('pause')"><el-icon aria-hidden="true"><VideoPause /></el-icon>暂停任务</button>
            <button v-else type="button" class="soft-button" :disabled="redrawLocked || !batchIndices.length || (!project?.localDiffusion && !batchPrompt.trim())" @click="regenerateFrames(true)"><el-icon aria-hidden="true"><Refresh /></el-icon>重绘所选帧</button>
            <span v-if="batchRevisions" role="status">已重绘 {{ batchRevisions.size - pendingBatchIndices.length }} / {{ batchRevisions.size }} 帧<span v-if="project?.regeneratingFrame"> · 正在重绘第 {{ project.regeneratingFrame }} 帧</span></span>
            <span v-else-if="batchFeedback" role="status">{{ batchFeedback }}</span>
          </div>
        </section>
        <div v-if="visibleFrames.length" class="frame-timeline">
          <button v-for="frame in visibleFrames" :key="frame.index" type="button" class="frame-tile"
            :class="{ active: batchOpen ? batchIndices.includes(frame.index) : frame.index === currentFrame, pending: frame.index > completedCount }"
            :disabled="frame.index > completedCount || (batchOpen && redrawLocked)"
            :aria-label="batchOpen ? `选择第 ${frame.index} 帧` : `查看第 ${frame.index} 帧`"
            :aria-pressed="batchOpen ? batchIndices.includes(frame.index) : undefined" @click="clickFrame(frame.index)">
            <img v-if="frame.index <= completedCount" :src="thumbUrl(frame.index)" :alt="`第 ${frame.index} 帧`" loading="lazy" @error="handleThumbError($event, frame.index)" />
            <el-icon v-else><Film /></el-icon>
            <span v-if="batchOpen && frame.index <= completedCount" class="batch-marker" aria-hidden="true"><el-icon v-if="batchIndices.includes(frame.index)"><Check /></el-icon></span>
            <span>{{ String(frame.index).padStart(3, '0') }}</span>
          </button>
        </div>
        <div v-else class="timeline-empty"><span v-for="index in 8" :key="index">{{ String(index).padStart(3, '0') }}</span></div>
        <!-- 分镜阶段按已校验的帧数显示进度，其他阶段沿用原画进度。 -->
        <section v-if="project" class="render-progress">
          <div>
            <span class="status-badge" :data-status="project.status">{{ project.regeneratingFrame ? `正在重绘第 ${project.regeneratingFrame} 帧` : project.status === 'complete' && project.videoReady ? '影片已就绪' : statusLabels[project.status] }}</span>
            <span v-if="project.status === 'planning'">{{ project.plannedFrames || 0 }} / {{ project.frameCount }} 分镜</span>
            <span v-else>{{ completedCount }} / {{ project.frameCount }} 原画 · {{ progress }}%<template v-if="project.frameRenderer === 'three'"> · Three.js</template><template v-if="project.localDiffusion"> · 本地扩散</template></span>
          </div>
          <progress v-if="project.status === 'planning'" :value="project.plannedFrames || 0" :max="project.frameCount" aria-label="分镜生成进度" />
          <progress v-else :value="completedCount" :max="project.frameCount" aria-label="原画生成进度" />
          <p v-if="project.error" class="inline-error" role="alert">{{ project.error }}</p>
          <!-- 旧分镜草稿可在生成首帧之前选择渲染方式 -->
          <label v-if="canGenerate && !project.directHtml && !completedCount" class="three-render-option">
            <input v-model="project.frameRenderer" type="checkbox" true-value="three" false-value="html" :disabled="busy" />使用 Three.js 生成 HTML
          </label>
          <div class="render-actions">
            <button v-if="running && !batchRevisions" type="button" class="soft-button" :disabled="busy" @click="runAction('pause')"><el-icon><VideoPause /></el-icon>暂停任务</button>
            <button v-if="canPlan" type="button" class="primary-button" :disabled="busy" @click="runAction('plan')"><el-icon><MagicStick /></el-icon>重新生成分镜</button>
            <button v-if="canGenerate" type="button" class="primary-button" :disabled="busy" @click="runAction('generate')"><el-icon><MagicStick /></el-icon>{{ completedCount ? (project.localDiffusion ? '继续本地生成' : '继续生成缺失帧') : project.localDiffusion ? '开始本地扩散' : project.directHtml ? '开始生成视频' : '开始逐帧生图' }}</button>
            <button v-if="!project.directHtml && project.frames.length" type="button" class="quiet-button" @click="storyboardOpen = !storyboardOpen">{{ storyboardOpen ? '收起分镜' : '检查 / 编辑分镜' }}</button>
            <button v-if="project.frames.length === project.frameCount" type="button" class="quiet-button" :disabled="busy || running" @click="duplicateProject">{{ project.directHtml ? '复制为新版本' : '复制为新分镜' }}</button>
            <button type="button" class="quiet-button" :disabled="busy" @click="selectProject(project.id)"><el-icon><Refresh /></el-icon>刷新</button>
          </div>
        </section>
        <!-- 帧间一致性检查：提示可能的闪烁或跳变帧，并可定位或选中异常帧批量重绘 -->
        <section v-if="consistencyOpen && project" class="consistency-panel" aria-label="帧间一致性检查">
          <div class="enhance-heading"><h3>帧间一致性检查<span v-if="consistencyReport">评分 {{ consistencyReport.consistencyScore }} · 平均相似度 {{ consistencyReport.averageSimilarity }}</span></h3><div><button type="button" class="text-button" :disabled="consistencyLoading" @click="loadConsistency">{{ consistencyLoading ? '分析中…' : '刷新' }}</button><button type="button" class="text-button" @click="consistencyOpen = false">收起</button></div></div>
          <p v-if="consistencyLoading" class="frame-hint">正在分析相邻帧的直方图、颜色与亮度差异…</p>
          <p v-else-if="consistencyError" class="inline-error" role="alert">{{ consistencyError }}</p>
          <template v-else-if="consistencyReport">
            <p v-if="consistencyOutliers.length" class="frame-hint">发现 {{ consistencyOutliers.length }} 个可能的闪烁或跳变帧（低于阈值 {{ consistencyReport.threshold }} 分）：</p>
            <p v-else class="frame-hint">未发现明显的闪烁或跳变帧，平均相似度 {{ consistencyReport.averageSimilarity }}。</p>
            <div v-if="consistencyOutliers.length" class="outlier-list">
              <span v-for="index in consistencyOutliers" :key="index" class="outlier-chip" :title="consistencyReport.frames.find((frame) => frame.index === index)?.reasons.join('、')">
                <button type="button" class="text-button" @click="locateConsistencyFrame(index)">第 {{ index }} 帧</button>
                <small>相邻相似度 {{ consistencyReport.frames.find((frame) => frame.index === index)?.neighborSimilarity ?? '—' }} 分</small>
              </span>
              <button type="button" class="soft-button" :disabled="redrawLocked" @click="selectOutliers">选中异常帧批量重绘</button>
            </div>
            <p class="frame-hint">检查只提示异常帧，不会自动改动原画；可定位异常帧后单帧重绘或批量调整。</p>
          </template>
        </section>
        <!-- 当前片段的图像增强配置：可保存、增强已有原画，并用教师模型训练专属增强配置 -->
        <section v-if="project" class="enhance-panel" aria-label="当前片段图像增强">
          <div class="enhance-heading"><h3>图像增强<span>{{ enhanceAvailable ? (projectIsLocal ? '本地滤镜与局部增强' : '画质提升模块') : '模块未安装' }}</span></h3><span v-if="enhanceFeedback" role="status">{{ enhanceFeedback }}</span></div>
          <div v-if="project.enhanceJob" class="enhance-job" role="status">
            <progress :value="project.enhanceJob.completed" :max="project.enhanceJob.total" aria-label="批量增强进度" />
            <span>增强进度 {{ project.enhanceJob.completed }} / {{ project.enhanceJob.total }}<template v-if="project.enhanceJob.currentIndex"> · 当前第 {{ project.enhanceJob.currentIndex }} 帧</template></span>
            <template v-if="project.enhanceJob.failed.length">
              <span class="inline-error">{{ project.enhanceJob.failed.length }} 帧失败</span>
              <button type="button" class="soft-button" :disabled="redrawLocked || enhanceBusy" @click="enhanceExistingFrames(project.enhanceJob.failed.map(item => item.index))">重试失败帧</button>
            </template>
          </div>
          <template v-if="enhanceAvailable">
            <div class="enhance-grid">
              <label class="enhance-toggle"><input v-model="projectEnhance.enabled" type="checkbox" :disabled="running || busy || enhanceBusy" />出图时自动增强</label>
              <label>增强风格
                <select v-model="projectEnhance.preset" aria-label="当前片段增强风格" :disabled="running || busy || enhanceBusy">
                  <option v-for="item in enhancePresets" :key="item.id" :value="item.id">{{ item.label }} · {{ item.description }}</option>
                </select>
              </label>
              <label>增强强度 <strong>{{ projectEnhance.strength }}</strong>
                <input v-model.number="projectEnhance.strength" type="range" min="0" max="100" step="1" aria-label="当前片段增强强度" :disabled="running || busy || enhanceBusy" />
              </label>
              <label>训练配置
                <select v-model="projectEnhance.profile" aria-label="当前片段训练配置" :disabled="running || busy || enhanceBusy">
                  <option :value="undefined">不使用训练配置</option>
                  <option v-for="item in enhanceProfiles" :key="item.id" :value="item.id">{{ item.builtin ? '内置' : '训练' }} · {{ item.label || item.id }}{{ item.items ? ' · ' + item.items + ' 张配对图' : '' }}</option>
                </select>
              </label>
            </div>
            <!-- 局部增强区域使用 0–1 归一化坐标，只替换指定矩形内的增强结果 -->
            <label class="enhance-toggle"><input type="checkbox" :checked="Boolean(projectEnhance.region)" :disabled="running || busy || enhanceBusy" @change="setProjectRegionEnabled(($event.target as HTMLInputElement).checked)" />仅增强局部区域</label>
            <div v-if="projectEnhance.region" class="enhance-grid">
              <label>X <strong>{{ projectRegion.x.toFixed(2) }}</strong><input type="range" min="0" max="0.95" step="0.01" :value="projectRegion.x" aria-label="局部增强 X" :disabled="running || busy || enhanceBusy" @input="updateProjectRegion('x', Number(($event.target as HTMLInputElement).value))" /></label>
              <label>Y <strong>{{ projectRegion.y.toFixed(2) }}</strong><input type="range" min="0" max="0.95" step="0.01" :value="projectRegion.y" aria-label="局部增强 Y" :disabled="running || busy || enhanceBusy" @input="updateProjectRegion('y', Number(($event.target as HTMLInputElement).value))" /></label>
              <label>宽度 <strong>{{ projectRegion.width.toFixed(2) }}</strong><input type="range" min="0.05" max="1" step="0.01" :value="projectRegion.width" aria-label="局部增强宽度" :disabled="running || busy || enhanceBusy" @input="updateProjectRegion('width', Number(($event.target as HTMLInputElement).value))" /></label>
              <label>高度 <strong>{{ projectRegion.height.toFixed(2) }}</strong><input type="range" min="0.05" max="1" step="0.01" :value="projectRegion.height" aria-label="局部增强高度" :disabled="running || busy || enhanceBusy" @input="updateProjectRegion('height', Number(($event.target as HTMLInputElement).value))" /></label>
            </div>
            <template v-if="!projectIsLocal">
              <label class="enhance-toggle"><input v-model="projectEnhance.teacher" type="checkbox" :disabled="running || busy || enhanceBusy" />模型重绘增强 · 使用当前模型逐轮提升画面</label>
              <div v-if="projectEnhance.teacher" class="enhance-grid">
                <label>迭代轮数<input v-model.number="projectEnhance.teacherRounds" type="number" min="1" max="8" step="1" aria-label="当前片段模型重绘轮数" :disabled="running || busy || enhanceBusy" /></label>
                <label>目标分数<input v-model.number="projectEnhance.targetScore" type="number" min="0" max="100" step="1" aria-label="当前片段目标画质分数" :disabled="running || busy || enhanceBusy" /></label>
              </div>
            </template>
            <p v-else class="frame-hint">本地扩散片段仅使用本地滤镜、训练配置与局部增强，不支持云端教师重绘。</p>
            <div class="enhance-actions">
              <button type="button" class="soft-button" :disabled="running || busy || enhanceBusy" @click="saveEnhanceConfig">保存增强配置</button>
              <button type="button" class="soft-button" :disabled="redrawLocked || enhanceBusy || !completedCount" @click="enhanceExistingFrames()">{{ running && project?.status === 'generating' ? '任务处理中…' : '增强已有原画' }}</button>
              <button type="button" class="soft-button" :disabled="redrawLocked || enhanceBusy || !completedCount || projectIsLocal" @click="trainEnhanceProfileForProject">{{ enhanceBusy ? '训练中…' : '训练专属增强配置' }}</button>
            </div>
            <div v-if="enhanceProfiles.length" class="enhance-profile-list">
              <span v-for="item in enhanceProfiles" :key="item.id" class="enhance-profile-chip">
                <button type="button" class="text-button" :class="{ active: projectEnhance.profile === item.id }" :title="item.description" @click="projectEnhance.profile = item.id">{{ item.builtin ? '内置' : '' }}{{ item.label || item.id }}</button>
                <button type="button" class="text-button" :disabled="profileBusy" :aria-label="`导出增强配置 ${item.id}`" @click="exportEnhanceProfile(item.id)">导出</button>
                <button v-if="!item.builtin" type="button" class="text-button" :disabled="profileBusy" @click="startEditEnhanceProfile(item)">编辑</button>
                <button v-if="!item.builtin" type="button" class="text-button danger-text" :aria-label="`删除训练配置 ${item.id}`" :disabled="enhanceBusy || profileBusy" @click="removeEnhanceProfile(item.id)">删除</button>
              </span>
            </div>
            <div class="enhance-actions">
              <button type="button" class="text-button" :disabled="profileBusy" @click="profileImportInput?.click()">导入增强配置 JSON</button>
              <input ref="profileImportInput" class="import-input" type="file" accept=".json,application/json" aria-label="导入增强配置 JSON" @change="importEnhanceProfileFile" />
            </div>
            <div v-if="profileEditingId" class="profile-edit">
              <div class="enhance-grid">
                <label>配置名称<input v-model="profileLabelInput" maxlength="60" placeholder="自定义配置名称" :disabled="profileBusy" /></label>
                <label>配置说明<textarea v-model="profileDescriptionInput" rows="2" maxlength="300" placeholder="描述适用画风或训练样本" :disabled="profileBusy" /></label>
              </div>
              <div class="enhance-actions"><button type="button" class="soft-button" :disabled="profileBusy" @click="saveEnhanceProfileMeta">{{ profileBusy ? '保存中…' : '保存名称与说明' }}</button><button type="button" class="text-button" :disabled="profileBusy" @click="profileEditingId = ''">取消</button></div>
            </div>
            <p class="frame-hint">增强会保留上一版原画为历史版本，增强后需重新合成影片与 GIF。训练专属增强配置会调用当前模型从已有原画生成高质量目标画面，并按设置逐轮提升。</p>
            <!-- 仅开发环境可见的自动训练入口：输入模型地址、Key 与模型即可训练并固化内置配置 -->
            <div v-if="enhanceInfo?.dev" class="dev-train-panel">
              <button type="button" class="text-button" :aria-expanded="devTrainOpen" @click="devTrainOpen = !devTrainOpen">{{ devTrainOpen ? '收起开发训练入口' : '开发训练入口（仅开发环境）' }}</button>
              <template v-if="devTrainOpen">
                <p class="frame-hint">使用临时模型 Key 调用视觉模型生成高质量对照原画并训练，结果写入 <code>src/image-enhance/models/</code> 随代码分发；Key 仅本次请求使用，不保存。</p>
                <div class="enhance-grid">
                  <label>API 地址<input v-model="devTrainBaseUrl" type="url" aria-label="训练模型 API 地址" placeholder="https://meapi.space/v1" :disabled="devTraining" /></label>
                  <label>API Key<input v-model="devTrainApiKey" type="password" autocomplete="off" aria-label="训练模型 API Key" placeholder="sk-…" :disabled="devTraining" /></label>
                  <label>模型
                    <input v-model="devTrainModel" list="dev-train-model-options" aria-label="训练模型" placeholder="选择或输入模型名" :disabled="devTraining" />
                    <datalist id="dev-train-model-options"><option v-for="item in devTrainModelOptions" :key="item" :value="item" /></datalist>
                  </label>
                  <label>训练样本数<input v-model.number="devTrainSamples" type="number" min="1" max="16" step="1" aria-label="训练样本数" :disabled="devTraining" /></label>
                </div>
                <label class="enhance-profile-field">训练说明（可选）
                  <textarea v-model="devTrainPrompt" rows="2" maxlength="2000" aria-label="训练说明" placeholder="留空使用默认的高质量成片重绘说明" :disabled="devTraining" />
                </label>
                <div class="enhance-actions">
                  <button type="button" class="primary-button" :disabled="devTraining || redrawLocked || !completedCount || !devTrainApiKey.trim() || !devTrainBaseUrl.trim() || !devTrainModel.trim()" @click="devTrainEnhanceModel">{{ devTraining ? '正在训练，请稍候…' : '自动训练并写入内置配置' }}</button>
                </div>
                <p v-if="devTrainFeedback" class="frame-hint" role="status">{{ devTrainFeedback }}</p>
              </template>
            </div>
          </template>
        </section>
        <!-- 角色与风格参考图随生图和重绘一起发送给模型，保持一致 -->
        <section v-if="project && (project.references?.length || project.completedFrames < project.frameCount)" class="reference-panel" aria-label="角色与风格参考图">
          <div class="reference-heading"><h3>参考图<span>{{ project.references?.length || 0 }} / 8</span></h3><span class="frame-hint">生成与重绘时随画面一起发给模型，用来保持角色与画风一致；完成后隐藏。</span></div>
          <div v-if="project.references?.length" class="reference-list">
            <div v-for="ref in project.references" :key="ref.id" class="reference-item">
              <img :src="`${apiBase}/api/anime/projects/${project.id}/references/${ref.id}/image`" :alt="`${ref.kind === 'character' ? '角色' : '风格'}参考 ${ref.name}`" loading="lazy" />
              <span>{{ ref.kind === 'character' ? '角色' : '风格' }} · {{ ref.name }}{{ ref.libraryId ? ' · 素材库' : '' }}</span>
              <button type="button" class="text-button" :disabled="busy || redrawLocked || referenceUploading" :aria-label="`移除参考图 ${ref.name}`" @click="deleteReference(ref.id)">移除</button>
            </div>
          </div>
          <div class="reference-add">
            <select v-model="referenceKind" aria-label="参考图类型" :disabled="referenceUploading || busy || redrawLocked"><option value="character">角色参考</option><option value="style">风格参考</option></select>
            <input v-model="referenceName" aria-label="参考图名称" placeholder="名称，如：女主 / 水彩画风" maxlength="40" :disabled="referenceUploading || busy || redrawLocked" />
            <button type="button" class="soft-button" :disabled="referenceUploading || busy || redrawLocked || (project.references?.length || 0) >= 8" @click="referenceInput?.click()">{{ referenceUploading ? '上传中…' : '上传 PNG 参考图' }}</button>
            <input ref="referenceInput" class="import-input" type="file" accept="image/png,.png" aria-label="选择 PNG 参考图" @change="addReference" />
            <button type="button" class="text-button" :disabled="redrawLocked" @click="libraryOpen = !libraryOpen">{{ libraryOpen ? '收起素材库' : '从素材库选择' }}</button>
          </div>
        </section>
        <div v-if="project && completedCount === project.frameCount" class="continuation-action"><button type="button" class="soft-button" :disabled="busy || running" @click="prepareContinuation(project.id)">从这个片段续接下一段</button><button type="button" class="soft-button" :disabled="busy || running || editorBusy" @click="openVideoEditor(project.id)">加入视频剪辑</button><span>继承末帧，自定义下段改动</span></div>
        <!-- 使用分镜的片段可检查和编辑已有分镜 -->
        <section v-if="project && !project.directHtml && storyboardOpen" class="storyboard-editor"><div class="editor-heading"><h3>分镜与角色一致性<span v-if="projectDirty" class="draft-indicator">有未保存更改 · 切换片段会暂存</span></h3><button v-if="!completedCount" type="button" class="soft-button" :disabled="running || busy" @click="saveStoryboard">保存分镜</button></div><label>片段标题<input v-model="project.title" :readonly="Boolean(completedCount) || running || busy" /></label><label>所有帧共同遵循的视觉设定<textarea v-model="project.consistency" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label><p>每组显示 24 帧；使用时间轴的上一组 / 下一组查看。修改后先保存，再生成。</p><label v-for="frame in visibleFrames" :key="frame.index">FRAME {{ String(frame.index).padStart(4, '0') }} · {{ ((frame.index - 1) / project.fps).toFixed(3) }} 秒<textarea v-model="frame.prompt" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label></section>
      </main>

      <!-- 右侧交付状态与可恢复的制作历史 -->
      <aside class="delivery-panel"><div class="panel-heading"><span class="step-number">03</span><h2>完成你的作品</h2></div><div class="delivery-card"><span class="export-icon"><el-icon><Download /></el-icon></span><h3>从原画到影片</h3><p>独立 PNG 原图按时间顺序合成。</p><div class="export-spec"><span>编码格式<strong>{{ exportFormat === 'webm' ? 'VP9 / WebM' : 'H.264 / MP4' }}</strong></span><span>导出帧率<strong>{{ previewFps }} fps</strong></span><span>实际时长<strong>{{ project ? (project.frameCount / previewFps).toFixed(2) : '—' }} 秒</strong></span></div><div class="export-options"><label>格式<select v-model="exportFormat" aria-label="影片导出格式" :disabled="running"><option value="mp4">MP4</option><option value="webm">WebM</option></select></label><label>画质<select v-model="exportQuality" aria-label="影片导出画质" :disabled="running"><option value="high">高画质</option><option value="standard">标准</option><option value="small">小体积</option></select></label><label>速度<select v-model="exportPreset" aria-label="影片编码速度" :disabled="running"><option value="veryfast">最快</option><option value="fast">快速</option><option value="medium">均衡</option><option value="slow">高压缩</option></select></label></div><button type="button" class="primary-button" :disabled="!canExport || busy || !Number.isInteger(previewFps) || previewFps < 1 || previewFps > 240" @click="runAction('export')"><el-icon><Film /></el-icon>{{ project?.status === 'exporting' ? '正在编码与校验…' : project?.videoReady ? '重新合成影片' : '合成影片' }}</button><button v-if="project?.videoReady" type="button" class="soft-button" :disabled="exportingOriginals" @click="download('film')"><el-icon><Download /></el-icon>下载影片 · {{ project.video?.format === 'webm' ? 'WebM' : 'MP4' }} · {{ project.video?.fps }} fps</button><div class="gif-export"><div class="gif-controls"><label>GIF 帧率<input v-model.number="gifFps" type="number" min="1" max="50" step="1" aria-label="GIF 帧率" /></label><label>GIF 尺寸<select v-model.number="gifScale" aria-label="GIF 输出尺寸"><option :value="100">100%</option><option :value="50">50%</option><option :value="25">25%</option></select></label><button type="button" class="soft-button" :title="project && project.frameCount > 600 ? '超过 600 帧的片段请导出 MP4' : ''" :disabled="!canExportGif || gifExporting || busy" @click="exportGif">{{ gifExporting ? '正在生成 GIF…' : project?.gifReady ? '重新生成 GIF' : '生成 GIF' }}</button></div><button v-if="project?.gifReady" type="button" class="quiet-button" :disabled="gifExporting || exportingOriginals" @click="download('film.gif')"><el-icon><Download /></el-icon>下载 GIF · {{ project.gif?.fps }} fps · {{ project.gif?.duration.toFixed(2) }} 秒</button><p v-if="project && project.frameCount > 600" class="gif-note">片段超过 600 帧，GIF 请导出 MP4 后自行转换。</p></div><button type="button" class="quiet-button download-originals" :disabled="!completedCount || exportingOriginals || Boolean(project?.regeneratingFrame)" @click="download('originals.zip')">{{ exportingOriginals ? '正在准备下载…' : '下载原画 ZIP' }}</button><button v-if="project?.frames.length" type="button" class="text-button" :disabled="exportingOriginals" @click="download('storyboard.json')">下载原画清单</button></div><p v-if="capabilities && !capabilities.ffmpeg" class="encoder-warning">未检测到 FFmpeg，暂不能导出视频。可先制作、预览和下载原图；安装后设置 ANIME_FFMPEG_PATH 并重启后端。</p><p v-else-if="capabilities?.ffmpeg" class="encoder-ready"><el-icon><Check /></el-icon>编码器已就绪</p><div class="history-heading"><h3>制作记录</h3><span>{{ visibleHistory.length }}/{{ projects.length }}</span></div>
        <div v-if="projects.length" class="history-tools">
          <input v-model="historySearch" class="history-search" type="search" placeholder="搜索标题、剧情或标签" aria-label="搜索制作记录" />
          <select v-model="historyStatus" aria-label="按状态筛选制作记录"><option value="">全部状态</option><option value="planning">正在编写分镜</option><option value="ready">待生成原画</option><option value="generating">正在生成原画</option><option value="paused">已暂停</option><option value="failed">需要处理</option><option value="complete">原画已完成</option><option value="exporting">正在导出影片</option></select>
          <div class="history-manage"><button type="button" class="text-button" @click="toggleHistorySelecting">{{ historySelecting ? '完成' : '批量管理' }}</button><template v-if="historySelecting"><button type="button" class="text-button" :disabled="!visibleHistory.length" @click="toggleHistoryAll">{{ historyAllSelected ? '取消全选' : '全选' }}</button><button type="button" class="text-button danger-text" :disabled="busy || editorBusy || exportingOriginals || !selectedHistoryIds.length" @click="batchDeleteProjects">删除所选（{{ selectedHistoryIds.length }}）</button></template></div>
        </div>
        <p v-if="historyLoading" class="muted-copy">正在读取任务…</p><p v-else-if="!projects.length" class="muted-copy">你的故事，将从这里留下记录。</p><p v-else-if="!visibleHistory.length" class="muted-copy">没有符合筛选条件的记录。</p>
        <!-- 制作记录的打开、改名、标签、备份和删除为独立操作。 -->
        <div v-if="projects.length" class="project-history">
          <p v-if="historyError" class="inline-error history-error" role="alert">{{ historyError }}</p>
          <div v-for="item in visibleHistory" :key="item.id" class="history-row" :class="{ active: item.id === project?.id }">
            <input v-if="historySelecting" type="checkbox" class="history-check" :checked="selectedHistoryIds.includes(item.id)" :aria-label="`选择记录 ${item.title}`" @change="toggleHistorySelection(item.id)" />
            <button type="button" class="history-select" :disabled="busy" @click="selectProject(item.id)">
              <span class="history-symbol">
                <img v-if="item.completedFrames > 0 && !coverFailures.has(item.id)" :src="projectThumbUrl(item)" :alt="`「${item.title}」首帧封面`" loading="lazy" @error="handleCoverError($event, item)" />
                <el-icon v-else><Film /></el-icon>
              </span>
              <span class="history-details"><strong>{{ item.title }}</strong><small>{{ item.series ? `${item.series}${item.episode ? ` · 第 ${item.episode} 集` : ""} · ` : "" }}{{ item.completedFrames }}/{{ item.frameCount }} 帧 · {{ item.fps }} fps</small><span v-if="item.tags?.length" class="history-tags"><i v-for="tag in item.tags" :key="tag">{{ tag }}</i></span></span>
              <i :data-status="item.status" :title="statusLabels[item.status]" />
            </button>
            <div class="history-actions">
              <button type="button" class="history-action" :disabled="busy" :aria-label="`重命名 ${item.title}`" @click="renameProject(item)">改名</button>
              <button type="button" class="history-action" :disabled="busy" :aria-label="`编辑 ${item.title} 的标签`" @click="editTags(item)">标签</button>
              <button type="button" class="history-action" :disabled="exportingOriginals" :aria-label="`下载 ${item.title} 的备份`" @click="downloadBackup(item)">备份</button>
              <button type="button" class="history-action danger-text" :disabled="busy || editorBusy || exportingOriginals" :aria-label="`删除片段 ${item.title}`" @click="deleteProject(item)">{{ deletingProjectId === item.id ? '删除中…' : '删除' }}</button>
            </div>
          </div>
        </div>
        <div class="studio-footnote"><span>一帧画面，一个瞬间。</span><p>已完成的内容保存在服务端。<br />关闭页面后可从制作记录继续查看。</p></div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.studio-feedback { margin: 15px 0 0; padding: 10px 13px; border: 1px solid color-mix(in srgb, var(--ok) 35%, var(--line)); border-radius: 7px; color: var(--ok); background: var(--bg-2); font-size: 13px; line-height: 1.8; }.draft-indicator { display: block; margin-top: 6px; color: var(--accent); font-size: 12px; font-weight: 400; }
.anime-studio { --studio-accent: var(--accent); flex: 1 1 auto; width: 100%; min-width: 0; height: 100%; overflow: auto; padding: 28px 30px 40px; background: var(--bg); color: var(--ink); }
.studio-header, .studio-brand, .header-actions, .panel-heading, .timeline-heading, .transport, .render-actions, .editor-heading, .history-heading { display: flex; align-items: center; }
.studio-header { justify-content: space-between; padding-bottom: 26px; border-bottom: 1px solid var(--line); }
.studio-brand { min-width: 0; }
.studio-symbol { display: grid; place-items: center; width: 48px; height: 48px; margin-right: 15px; border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line)); border-radius: 14px; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); color: var(--accent); font-size: 28px; }
.eyebrow { margin: 0 0 6px; color: var(--muted); font-size: 12px; font-weight: 700; letter-spacing: 2.4px; }
h1 { margin: 0; font-size: 24px; font-weight: 650; letter-spacing: -.6px; }
h1 > span { margin-left: 17px; color: var(--muted); font-size: 14px; font-weight: 400; letter-spacing: 0; }
.header-actions > button + button { margin-left: 12px; }
.import-input { display: none !important; }
.header-actions > input + button { margin-left: 12px; }
.studio-tabs { display: flex; margin-top: 18px; border-bottom: 1px solid var(--line); }
.studio-tabs > button { margin-right: 18px; padding: 11px 4px; border-radius: 0; border-bottom: 2px solid transparent; color: var(--muted); }
.studio-tabs > button.active { border-bottom-color: var(--accent); color: var(--accent); }
.studio-tabs span { margin-left: 9px; font-size: 12px; color: var(--muted); }
.graph-loading { padding: 50px 20px; color: var(--muted); text-align: center; }
.context-panel { display: flex; margin-top: 22px; padding: 16px; border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line)); border-radius: 10px; background: var(--bg-2); }
.context-panel > img { width: 128px; height: 96px; flex-shrink: 0; margin-right: 18px; border: 1px solid var(--line); border-radius: 7px; object-fit: contain; background: #111319; }
.context-panel > div { flex: 1; min-width: 0; }.context-panel h2 { margin: 0; font-size: 16px; }
.context-panel p { margin: 8px 0 12px; color: var(--muted); font-size: 13px; line-height: 1.8; }.context-panel label { color: var(--muted); font-size: 13px; }.context-panel textarea { margin: 7px 0 10px; }
.continuation-action { display: flex; flex-wrap: wrap; align-items: center; margin-top: 14px; }.continuation-action span { margin: 7px 0 7px 10px; color: var(--muted); font-size: 12px; }
button { display: inline-flex; align-items: center; justify-content: center; padding: 9px 13px; border: 1px solid transparent; border-radius: 8px; background: none; font-size: 14px; transition: background .15s, border-color .15s; }
button .el-icon { flex-shrink: 0; margin-right: 7px; font-size: 18px; }
button:disabled { cursor: not-allowed; opacity: .43; }
button:not(:disabled):hover { background: var(--surface-2); }
.primary-button { color: var(--bg); background: var(--accent); font-weight: 650; }
.primary-button:not(:disabled):hover { background: color-mix(in srgb, var(--accent) 85%, var(--ink)); }
.soft-button { border-color: var(--line); background: var(--surface); }
.quiet-button { color: var(--muted); }
.connection-state { margin-left: 7px; font-size: 12px; white-space: nowrap; }.connection-state.ready { color: var(--ok); }.connection-state.unconfigured { color: var(--warn); }
.text-button { padding: 5px 8px; color: var(--accent); font-size: 13px; }
.connection-dot { width: 6px; height: 6px; margin-left: 8px; border-radius: 50%; background: var(--muted); }
.connection-dot.connected { background: var(--ok); }
.studio-workspace { display: grid; grid-template-columns: 286px minmax(300px, 1fr) 246px; padding-top: 28px; }
.director-panel { padding-right: 24px; border-right: 1px solid var(--line); }
.preview-panel { min-width: 0; padding: 0 26px; }
.preview-panel:focus-visible { outline: 1px solid var(--accent); outline-offset: 5px; border-radius: 6px; }
.delivery-panel { padding-left: 24px; border-left: 1px solid var(--line); }
.panel-heading { min-width: 0; margin-bottom: 23px; }
.panel-heading h2 { min-width: 0; margin: 0; overflow: hidden; font-size: 16px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.step-number { display: inline-grid; place-items: center; width: 23px; height: 23px; flex-shrink: 0; margin-right: 9px; border: 1px solid var(--line); border-radius: 6px; color: var(--accent); font: 13px monospace; }
.micro-label { margin-left: auto; padding-left: 10px; color: var(--muted); font-size: 12px; letter-spacing: 1.3px; }
.field-label, .connection-form label, .storyboard-editor label { display: block; margin: 17px 0 8px; color: var(--muted); font-size: 13px; }
.field-label:first-of-type { margin-top: 0; }
.style-field-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.style-field-heading .field-label { margin: 0; }
.style-field-heading .text-button { min-height: 28px; margin-left: 8px; white-space: nowrap; }
.style-description { margin: 0; color: var(--ink); font-size: 14px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: break-word; }
input:not([type=checkbox]):not([type=range]), textarea, select { display: block; width: 100%; min-width: 0; padding: 10px 11px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--ink); font-size: 14px; line-height: 1.6; }
textarea { resize: vertical; }
input::placeholder, textarea::placeholder { color: var(--muted); opacity: .8; }
.story-input { min-height: 168px; }
.story-suggestion { display: block; width: 100%; margin-top: 8px; border-color: var(--line); background: var(--surface); text-align: left; }
.story-suggestion-heading { display: flex; align-items: center; justify-content: space-between; color: var(--accent); font-size: 12px; }
.story-suggestion-heading > span { margin-left: 8px; color: var(--ink); white-space: nowrap; }
.story-suggestion-heading kbd { padding: 1px 4px; border: 1px solid var(--line); border-radius: 3px; font-size: 11px; }
.story-suggestion-text { display: block; margin-top: 5px; color: var(--ink); font-size: 13px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: break-word; }
.story-suggestion-status { margin: 8px 0 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.field-help, .production-note, .preview-note, .connection-form p, .storyboard-editor p { color: var(--muted); font-size: 13px; line-height: 1.8; }
.field-help { margin: 9px 0 22px; }
.parameter-row { display: flex; margin-top: 17px; }
.parameter-row > label { flex: 1; width: 50%; margin: 0; }
.parameter-row > label + label { margin-left: 12px; }
.parameter-row input { margin-top: 8px; }
.fps-presets { display: flex; margin-top: 10px; }
.fps-presets button { flex: 1; padding: 7px 0; border: 1px solid var(--line); border-radius: 5px; font: 14px monospace; }
.fps-presets button + button { margin-left: 5px; }
.fps-presets button > span { margin-left: 2px; color: var(--muted); font-size: 11px; }
.fps-presets button.selected { border-color: var(--accent); color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, transparent); }
.duration-card { display: flex; align-items: center; justify-content: space-between; margin-top: 20px; padding: 14px 13px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.duration-card div > span { display: block; color: var(--muted); font-size: 12px; }
.duration-card strong { display: block; margin-top: 5px; font: 26px monospace; }
.duration-card small { margin-left: 6px; color: var(--muted); font: 12px "Microsoft YaHei", sans-serif; }
.duration-card p { margin: 0 0 0 9px; color: var(--muted); font-size: 12px; line-height: 1.9; }
.create-button { width: 100%; margin-top: 20px; padding: 12px; }
.create-button > .el-icon:last-child { margin: 0 0 0 auto; font-size: 15px; }
.production-note { margin: 10px 0 0; }
.preview-stage { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; width: 100%; aspect-ratio: 16 / 9; border: 1px solid var(--line); border-radius: 12px; background: #111319; }
.preview-stage.portrait { aspect-ratio: 16 / 12; }
.preview-stage canvas { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
.empty-stage { text-align: center; color: #d9d9e3; padding: 20px; }
.empty-stage > p { margin: 25px 0 8px; font-size: 17px; }
.empty-stage > span { color: #9293a2; font-size: 13px; }
.frame-illustration { position: relative; display: grid; place-items: center; width: 100px; height: 72px; margin: 6px auto 0; border: 1px solid #626077; border-radius: 10px; background: linear-gradient(135deg, #303043, #20212d); transform: rotate(-7deg); }
.frame-illustration .el-icon { color: #cab5f1; font-size: 34px; }
.frame-illustration > span { position: absolute; inset: 8px -10px -9px 9px; z-index: -1; border: 1px solid #474359; border-radius: 10px; transform: rotate(15deg); }
.frame-illustration > i, .frame-illustration > b { position: absolute; width: 5px; height: 5px; border: 1px solid #bca9db; transform: rotate(45deg); }
.frame-illustration > i { left: -22px; top: 16px; }.frame-illustration > b { right: -27px; bottom: 7px; width: 8px; height: 8px; }
.empty-stage-tags { display: flex; justify-content: center; margin-top: 23px; }
.empty-stage-tags > span { padding: 4px 8px; border: 1px solid #34343f; border-radius: 4px; color: #9e9aad; font-size: 12px; }
.empty-stage-tags > span + span { margin-left: 7px; }
.stage-frame-label, .stage-loading { position: absolute; bottom: 12px; padding: 6px 8px; border-radius: 5px; background: #101218c9; color: #e2e2e7; font: 12px monospace; }
.stage-frame-label { left: 12px; }.stage-loading { right: 12px; }
.transport { min-height: 57px; }
.transport-buttons { display: flex; align-items: center; }
.transport-buttons button { width: 30px; height: 32px; padding: 4px; }
.transport-buttons button .el-icon { margin: 0; font-size: 16px; }
.transport-buttons .play-button { width: 36px; height: 36px; margin: 0 3px; border: 1px solid var(--line); background: var(--surface); }
.transport-buttons .play-button .el-icon { font-size: 24px; }
.timecode { margin-left: 10px; white-space: nowrap; font: 13px monospace; }.timecode > span { color: var(--muted); }
.loop-control { display: flex; align-items: center; margin-left: auto; color: var(--muted); font-size: 12px; white-space: nowrap; }
input[type=checkbox] { accent-color: var(--accent); }
.three-render-option { display: flex; align-items: center; margin-top: 10px; min-height: 28px; color: var(--ink); font-size: 13px; }
.three-render-option input { margin: 0 8px 0 0; }
.playback-rate { display: flex; align-items: center; margin-left: 12px; color: var(--muted); font-size: 12px; white-space: nowrap; }
.playback-rate input { width: 59px !important; margin: 0 5px 0 7px; padding: 5px !important; font: 13px monospace !important; }
.scrubber { display: block; width: 100%; height: 3px; margin: 1px 0 12px; accent-color: var(--accent); }
.preview-note { margin: 0 0 28px; font-size: 12px; }
.frame-inspector { margin: -12px 0 24px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.inspector-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; }
.inspector-heading h3 { margin: 0 8px 0 0; font-size: 13px; font-weight: 500; }
.inspector-heading h3 > span { margin-left: 6px; color: var(--accent); font: 12px monospace; }
.frame-caption { display: -webkit-box; margin: 8px 0 0; overflow: hidden; color: var(--muted); font-size: 13px; line-height: 1.8; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.frame-inspector textarea { margin-top: 7px; }
.frame-hint { margin: 10px 0; color: var(--muted); font-size: 12px; line-height: 1.8; overflow-wrap: anywhere; }
.timeline-heading { justify-content: space-between; margin-bottom: 13px; }.timeline-heading h3 { margin: 0; font-size: 14px; font-weight: 500; }.timeline-heading h3 > span { margin-left: 12px; color: var(--muted); font: 12px monospace; }
.timeline-heading, .batch-tools { flex-wrap: wrap; }
.batch-panel { margin-bottom: 14px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.batch-tools { display: flex; align-items: center; color: var(--muted); font-size: 13px; }
.batch-tools > * { margin: 0 8px 4px 0; }
.frame-timeline { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); margin: -4px; }.frame-tile { position: relative; display: grid; place-items: center; aspect-ratio: 1.25; margin: 4px; padding: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 5px; background: var(--bg-2); }
.frame-tile img { width: 100%; height: 100%; object-fit: cover; }.frame-tile .el-icon { margin: 0; color: var(--muted); font-size: 22px; }.frame-tile > span { position: absolute; right: 3px; bottom: 3px; padding: 2px 3px; border-radius: 3px; background: #15151ccc; color: #bfbcca; font: 11px monospace; }.frame-tile.active { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }.frame-tile.pending { opacity: .5; }
.frame-tile > .batch-marker { display: grid; place-items: center; top: 4px; left: 4px; right: auto; bottom: auto; width: 18px; height: 18px; padding: 0; border: 1px solid var(--muted); background: var(--surface); }
.frame-tile.active > .batch-marker { border-color: var(--accent); background: var(--accent); }
.frame-tile .batch-marker .el-icon { color: var(--bg); font-size: 14px; }
.timeline-empty { display: flex; }.timeline-empty > span { display: flex; flex: 1; align-items: flex-end; justify-content: center; min-height: 53px; padding-bottom: 8px; border: 1px dashed var(--line); border-radius: 5px; color: var(--muted); font: 12px monospace; }.timeline-empty > span + span { margin-left: 7px; }
.render-progress { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--line); }.render-progress > div:first-child { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); }
.status-badge { color: var(--accent); font-size: 13px; }.status-badge[data-status=failed] { color: var(--danger); }.status-badge[data-status=complete] { color: var(--ok); }
progress { display: block; appearance: none; width: 100%; height: 4px; margin-top: 13px; border: 0; border-radius: 2px; background: var(--line); }progress::-webkit-progress-bar { border-radius: 2px; background: var(--line); }progress::-webkit-progress-value { border-radius: 2px; background: var(--accent); }
.render-actions { flex-wrap: wrap; margin-top: 15px; }.render-actions > button { margin: 0 7px 7px 0; }.inline-error { margin: 12px 0; color: var(--danger); font-size: 13px; line-height: 1.8; overflow-wrap: anywhere; }
.delivery-card { padding: 20px 15px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-2); }.export-icon { color: var(--accent); font-size: 25px; }.delivery-card h3 { margin: 12px 0 9px; font-size: 16px; font-weight: 600; }.delivery-card > p { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.9; }.export-spec { margin: 22px 0; }.export-spec > span { display: flex; justify-content: space-between; margin-top: 11px; color: var(--muted); font-size: 12px; }.export-spec strong { margin-left: 10px; color: var(--ink); font: 12px monospace; }.delivery-card > button { width: 100%; }.delivery-card > button + button { margin-top: 8px; }.download-originals { font-size: 12px; }
.encoder-ready { display: flex; align-items: center; margin: 11px 0 28px; color: var(--ok); font-size: 12px; }.encoder-ready .el-icon { margin-right: 5px; }.encoder-warning { margin: 11px 0 28px; color: var(--warn); font-size: 12px; line-height: 1.8; overflow-wrap: anywhere; }
.history-heading { justify-content: space-between; padding-top: 24px; border-top: 1px solid var(--line); }.history-heading h3 { margin: 0; font-size: 14px; font-weight: 500; }.history-heading > span { color: var(--muted); font: 12px monospace; }.muted-copy { margin-top: 16px; color: var(--muted); font-size: 12px; line-height: 1.8; }
.project-history { margin-top: 14px; max-height: 320px; overflow: auto; }
.history-row { display: flex; align-items: center; padding-right: 4px; border: 1px solid transparent; border-radius: 8px; }
.history-row + .history-row { margin-top: 5px; }
.history-row.active { border-color: var(--line); background: var(--surface); }
.history-select { flex: 1; min-width: 0; padding: 9px 6px; text-align: left; }
.history-action { flex-shrink: 0; min-height: 26px; margin-left: 3px; padding: 3px 5px; color: var(--muted); font-size: 11px; white-space: nowrap; }.danger-text { color: var(--danger); }
.history-error { margin-top: 0; }
.history-symbol { display: grid; place-items: center; flex-shrink: 0; width: 29px; height: 32px; margin-right: 9px; overflow: hidden; border: 1px solid var(--line); border-radius: 5px; color: var(--muted); }
.history-symbol .el-icon { margin: 0; font-size: 17px; }
.history-symbol img { width: 100%; height: 100%; object-fit: cover; }
.gif-export { margin-top: 8px; }.gif-controls { display: flex; align-items: flex-end; }.gif-controls > label { flex: 1; min-width: 0; margin-right: 7px; color: var(--muted); font-size: 12px; }.delivery-card .gif-controls > label input, .gif-controls > label select { width: 100%; margin-top: 6px; padding: 7px 8px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg-1, #1c1f27); color: var(--ink); font: inherit; }.gif-controls > .soft-button { flex-shrink: 0; margin-left: 0; white-space: nowrap; }.gif-note { margin: 7px 0 0; color: var(--muted); font-size: 12px; line-height: 1.7; }
.history-details { flex: 1; min-width: 0; }
.history-details strong { display: block; overflow: hidden; font-size: 13px; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
.history-details small { display: block; margin-top: 5px; color: var(--muted); font: 12px monospace; }
.history-select i { flex-shrink: 0; width: 5px; height: 5px; margin-left: 7px; border-radius: 50%; background: var(--muted); }
.history-select i[data-status=complete] { background: var(--ok); }
.history-select i[data-status=failed] { background: var(--danger); }
.history-select i[data-status=generating], .history-select i[data-status=planning] { background: var(--accent); }
.studio-footnote { margin-top: 34px; color: var(--muted); }.studio-footnote > span { font-size: 13px; }.studio-footnote > p { margin-top: 8px; font-size: 12px; line-height: 1.9; }
.notice { display: flex; align-items: center; justify-content: space-between; margin-top: 18px; padding: 11px 14px; border: 1px solid color-mix(in srgb, var(--danger) 40%, var(--line)); border-radius: 7px; background: color-mix(in srgb, var(--danger) 7%, var(--surface)); color: var(--danger); font-size: 14px; }.notice button { flex-shrink: 0; margin-left: 15px; }
.connection-form { min-width: 0; }
.connection-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 4px; }
.connection-grid label { display: block; min-width: 0; margin: 14px 20px 0 0; color: var(--ink); font-size: 13px; font-weight: 550; }
.connection-grid label:nth-child(even) { margin-right: 0; margin-left: 20px; }
.field-control { width: 100%; }
.connection-form :deep(.el-input__wrapper), .connection-form :deep(.el-select__wrapper) { min-height: 42px; border-radius: 6px; background: var(--surface-2); box-shadow: 0 0 0 1px var(--line) inset; transition: box-shadow .16s ease, background-color .16s ease; }
.connection-form :deep(.el-input__wrapper:hover), .connection-form :deep(.el-select__wrapper:hover) { box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 46%, var(--line)) inset; }
.connection-form :deep(.el-input__wrapper.is-focus), .connection-form :deep(.el-select__wrapper.is-focused) { box-shadow: 0 0 0 1px var(--accent) inset, 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent); }
.connection-form :deep(.el-input__inner), .connection-form :deep(.el-select__placeholder), .connection-form :deep(.el-select__selected-item) { color: var(--ink); }
.model-row { display: flex; align-items: stretch; }
.model-row .field-control { min-width: 0; flex: 1 1 auto; }
.model-fetch { display: inline-flex; min-width: 68px; height: 42px; flex: 0 0 auto; align-items: center; justify-content: center; margin-left: 8px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--accent) 38%, var(--line)); border-radius: 6px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); color: var(--accent); font-size: 13px; font-weight: 600; white-space: nowrap; transition: background-color .16s ease, border-color .16s ease; }
.model-fetch:hover:not(:disabled) { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
.model-fetch:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.model-fetch:disabled { opacity: .5; cursor: not-allowed; }
.model-fetch .el-icon { margin-right: 4px; }
.model-hint { display: block; min-height: 18px; margin: 7px 0 0; color: var(--muted); font-size: 12px; font-weight: 400; line-height: 1.5; }
.model-feedback { overflow-wrap: anywhere; }
.model-feedback.loading { color: var(--accent); }
.model-feedback.success { color: var(--ok); }
.model-feedback.warning { color: var(--warn); }
.model-feedback.error { color: var(--danger); }
.connection-form .connection-status { margin: 14px 0 0; padding: 8px 10px; border-radius: 6px; background: var(--surface-2); color: var(--danger); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.connection-meta { margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; line-height: 1.65; overflow-wrap: anywhere; }
.connection-footer { display: flex; align-items: center; justify-content: space-between; }
.connection-footer-note { min-width: 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.connection-footer .soft-button { min-height: 40px; flex: 0 0 auto; margin-left: 14px; padding: 0 18px; border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--line)); border-radius: 6px; background: color-mix(in srgb, var(--accent) 8%, var(--surface)); color: var(--accent); }
.connection-footer .soft-button:hover { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.connection-form label input, .connection-form label select, .storyboard-editor label input, .storyboard-editor label textarea { margin-top: 7px; }
.storyboard-editor { margin-top: 22px; padding: 18px; border: 1px solid var(--line); border-radius: 9px; background: var(--bg-2); }.editor-heading { justify-content: space-between; }.editor-heading h3 { margin: 0; font-size: 15px; }.storyboard-editor textarea[readonly], .storyboard-editor input[readonly] { color: var(--muted); }
.studio-tabs > .queue-toggle { margin-left: auto; margin-right: 0; }
.task-queue-panel { margin-top: 18px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-2); }
.queue-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }.queue-heading h3 { margin: 0; font-size: 14px; font-weight: 500; }.queue-heading h3 > span { margin-left: 8px; color: var(--muted); font: 12px monospace; }
.queue-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 0; border-top: 1px solid var(--line); }.queue-row:first-of-type { border-top: 0; }
.queue-info { flex: 1 1 auto; min-width: 0; padding-right: 12px; }.queue-info strong { display: block; overflow: hidden; font-size: 13px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }.queue-info small { display: block; margin-top: 4px; color: var(--muted); font: 12px monospace; }.queue-status { color: var(--accent); }.queue-status[data-status=failed] { color: var(--danger); }.queue-status[data-status=complete] { color: var(--ok); }
.queue-error { margin: 5px 0 0; color: var(--danger); font-size: 12px; line-height: 1.6; overflow-wrap: anywhere; }
.queue-actions { display: flex; align-items: center; flex-shrink: 0; }.queue-actions button { margin-left: 6px; padding: 5px 9px; font-size: 12px; }
.profile-bar { display: flex; align-items: center; flex-wrap: wrap; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line); }.profile-bar > * { margin: 0 8px 6px 0; }.profile-bar .field-control { flex: 1 1 160px; }.profile-bar .el-input { flex: 1 1 140px; }.profile-bar .soft-button { min-height: 40px; }
.request-logs { display: flex; flex-wrap: wrap; align-items: center; margin-top: 12px; }.request-logs > button + button { margin-left: 4px; }.request-logs .connection-meta { width: 100%; margin-top: 6px; padding-top: 0; border-top: 0; }
.log-list { width: 100%; max-height: 190px; margin: 8px 0 0; padding: 0; overflow: auto; list-style: none; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); }.log-list li { display: flex; flex-wrap: wrap; align-items: center; padding: 6px 9px; border-top: 1px solid var(--line); color: var(--muted); font: 12px monospace; }.log-list li:first-child { border-top: 0; }.log-list li > span { margin-right: 10px; }.log-list li strong { margin-left: auto; color: var(--ok); font-weight: 500; }.log-list li.failed strong { color: var(--danger); }.log-list li em { width: 100%; margin-top: 4px; color: var(--danger); font-style: normal; overflow-wrap: anywhere; }
.frame-history { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line); }.history-toolbar { display: flex; align-items: center; justify-content: space-between; }.history-toolbar strong { font-size: 13px; font-weight: 500; }
.history-versions { display: flex; flex-wrap: wrap; margin: 4px -4px 0; }.history-version { width: 92px; margin: 6px 4px 0; padding: 4px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); text-align: center; }.history-version.active { border-color: var(--muted); }.history-version.comparing { border-color: var(--accent); }.history-version img { display: block; width: 100%; aspect-ratio: 1.4; border-radius: 3px; object-fit: cover; }.history-version > span { display: block; margin-top: 4px; color: var(--muted); font: 11px monospace; }.history-version > div { display: flex; justify-content: center; }.history-version .text-button { padding: 2px 5px; font-size: 11px; }
.history-compare { margin-top: 10px; }.compare-stage { position: relative; overflow: hidden; max-width: 420px; border: 1px solid var(--line); border-radius: 7px; background: #111319; }.compare-stage img { display: block; width: 100%; height: auto; }.compare-overlay { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: fill; }.compare-label { position: absolute; top: 6px; padding: 2px 6px; border-radius: 4px; background: #000a; color: #e2e2e7; font: 11px monospace; pointer-events: none; }.compare-label.left { left: 6px; }.compare-label.right { right: 6px; }
.compare-slider { display: flex; align-items: center; max-width: 420px; margin-top: 8px; color: var(--muted); font-size: 12px; }.compare-slider input { flex: 1; min-width: 0; margin-left: 10px; accent-color: var(--accent); }
.reference-panel { margin-top: 18px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }.reference-heading { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; }.reference-heading h3 { margin: 0; font-size: 14px; font-weight: 500; }.reference-heading h3 > span { margin-left: 8px; color: var(--muted); font: 12px monospace; }.reference-heading .frame-hint { margin: 4px 0 0; }
.reference-list { display: flex; flex-wrap: wrap; margin: 4px -4px 0; }.reference-item { width: 96px; margin: 6px 4px 0; padding: 4px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); text-align: center; }.reference-item img { display: block; width: 100%; aspect-ratio: 1; border-radius: 3px; object-fit: cover; }.reference-item > span { display: block; margin-top: 4px; overflow: hidden; color: var(--ink); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }.reference-item .text-button { padding: 2px 5px; font-size: 11px; }
.reference-add { display: flex; align-items: center; flex-wrap: wrap; margin-top: 10px; }.reference-add > * { margin: 4px 7px 0 0; }.reference-add select { width: 104px; flex-shrink: 0; padding: 7px 8px; font-size: 13px; }.reference-add input:not([type=file]) { flex: 1 1 140px; width: auto; padding: 7px 9px; font-size: 13px; }.reference-add .soft-button { flex-shrink: 0; padding: 7px 11px; font-size: 13px; }
.export-options { display: flex; margin: -12px 0 16px; }.export-options > label { flex: 1; min-width: 0; margin-right: 6px; color: var(--muted); font-size: 11px; }.export-options > label:last-child { margin-right: 0; }.export-options select { width: 100%; margin-top: 4px; padding: 5px 6px; border: 1px solid var(--line); border-radius: 5px; background: var(--surface); color: var(--ink); font-size: 12px; }
.history-tools { margin-top: 12px; }.history-tools .history-search { padding: 7px 9px; font-size: 12px; }.history-tools select { margin-top: 7px; padding: 7px 9px; font-size: 12px; }.history-manage { display: flex; flex-wrap: wrap; align-items: center; margin-top: 6px; }.history-manage .text-button { padding: 4px 6px; font-size: 12px; }
.history-row { flex-wrap: wrap; }.history-check { flex-shrink: 0; margin: 0 2px 0 4px; accent-color: var(--accent); }.history-tags { display: flex; flex-wrap: wrap; margin-top: 5px; }.history-tags i { margin: 2px 4px 0 0; padding: 1px 5px; border: 1px solid var(--line); border-radius: 8px; color: var(--muted); font-style: normal; font-size: 11px; }.history-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; width: 100%; padding: 0 4px 5px; }
@media (min-width: 1600px) { .anime-studio { padding-right: 45px; padding-left: 45px; }.studio-workspace { grid-template-columns: 320px minmax(300px, 1fr) 275px; }.preview-panel { padding-right: 36px; padding-left: 36px; }.preview-stage { max-height: 60vh; }.story-input { min-height: 210px; } }
@media (max-width: 1200px) { .anime-studio { padding: 22px 20px 35px; }.studio-workspace { grid-template-columns: 250px minmax(270px, 1fr); }.director-panel { padding-right: 18px; }.preview-panel { padding: 0 0 0 20px; }.delivery-panel { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; margin-top: 28px; padding: 24px 0 0; border-left: 0; border-top: 1px solid var(--line); }.delivery-panel > .panel-heading { grid-column: 1 / -1; }.delivery-card { grid-column: 1; grid-row: span 5; margin-right: 24px; }.history-heading { padding-top: 0; border-top: 0; }.encoder-ready, .encoder-warning { margin-top: 18px; }.studio-footnote { display: none; }h1 > span { display: none; }.loop-control { display: none; }.playback-rate { margin-left: auto; } }
@media (max-width: 760px) { .anime-studio { padding: 18px 14px 30px; }.studio-header { align-items: flex-start; padding-bottom: 18px; }.studio-symbol { width: 37px; height: 40px; margin-right: 9px; font-size: 23px; }h1 { font-size: 19px; }.eyebrow { font-size: 11px; letter-spacing: 1.7px; }.header-actions { align-items: flex-end; flex-direction: column; }.header-actions > button { padding: 6px 8px; font-size: 12px; }.header-actions > button + button { margin: 5px 0 0; }.studio-workspace { display: block; padding-top: 21px; }.director-panel { padding: 0 0 22px; border: 0; border-bottom: 1px solid var(--line); }.story-input { min-height: 120px; }.preview-panel { margin-top: 23px; padding: 0; }.panel-heading { margin-bottom: 17px; }.delivery-panel { display: block; }.delivery-card { margin-right: 0; }.history-heading { margin-top: 24px; }.connection-grid { display: block; }.connection-grid label { margin: 16px 0 0; }.connection-footer { align-items: stretch; flex-direction: column; }.connection-footer .soft-button { min-height: 42px; margin: 12px 0 0; }.transport-buttons button { width: 27px; }.timecode { margin-left: 5px; font-size: 12px; }.playback-rate { font-size: 12px; }.playback-rate input { width: 49px !important; margin-left: 4px; }.empty-stage > p { margin-top: 14px; font-size: 14px; }.empty-stage > span { font-size: 12px; }.frame-illustration { width: 70px; height: 48px; }.empty-stage-tags { margin-top: 14px; }.empty-stage-tags > span { font-size: 11px; padding: 3px 5px; }.notice { line-height: 1.7; }.timeline-heading h3 > span { margin-left: 7px; font-size: 11px; }.timeline-heading .text-button { font-size: 12px; }.preview-note { font-size: 12px; } }
.enhance-options { margin: 12px 0 4px; padding: 11px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.enhance-panel { margin: 14px 0; padding: 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); }
.enhance-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; justify-content: space-between; margin-bottom: 8px; }
.enhance-heading h3 { margin: 0; font-size: 15px; }.enhance-heading h3 span { margin-left: 8px; color: var(--muted); font-size: 12px; font-weight: 400; }
.enhance-heading > span { color: var(--accent); font-size: 12px; }
.enhance-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px 12px; margin: 8px 0; }
.enhance-grid label, .enhance-profile-field { display: flex; flex-direction: column; gap: 6px; color: var(--muted); font-size: 12px; }
.enhance-grid label strong { color: var(--accent); font-weight: 600; }
.enhance-grid input[type=range] { padding: 0; accent-color: var(--accent); }
.enhance-toggle { display: flex; align-items: center; gap: 8px; margin: 8px 0; color: var(--ink); font-size: 13px; }
.enhance-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 8px; }
.enhance-profile-list { display: flex; flex-wrap: wrap; gap: 6px 10px; margin: 6px 0; }
.enhance-profile-chip { display: inline-flex; align-items: center; gap: 2px; padding: 2px 8px; border: 1px solid var(--line); border-radius: 999px; background: var(--bg-2); }
.enhance-profile-chip .text-button.active { color: var(--accent); font-weight: 600; }
.dev-train-panel { margin-top: 12px; padding: 10px 12px; border: 1px dashed color-mix(in srgb, var(--accent) 45%, var(--line)); border-radius: 8px; background: var(--bg-2); }
.dev-train-panel code { padding: 1px 4px; border-radius: 3px; background: var(--surface); font-size: 12px; }
.dev-train-panel textarea { margin-top: 4px; }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }
@media (max-width: 760px) {
  .studio-header { flex-wrap: wrap; }
  .studio-brand { width: 100%; }
  .header-actions { width: 100%; flex-direction: row; align-items: center; justify-content: flex-end; margin-top: 14px; }
  .header-actions > button + button, .header-actions > input + button { margin: 0 0 0 8px; }
  .context-panel { padding: 12px; }.context-panel > img { width: 64px; height: 64px; margin-right: 10px; }.context-panel h2 { font-size: 14px; }.context-panel p { font-size: 12px; }
}
@media (max-width: 760px) {
  .connection-grid { margin-top: 0; }
  .connection-grid label { margin-top: 14px; }
  .connection-grid label:nth-child(even) { margin-left: 0; }
  .connection-grid label:first-child { margin-top: 0; }
  .connection-footer { align-items: stretch; }
  .connection-footer .soft-button { width: 100%; }
}
@media (max-width: 380px) {
  .model-fetch { min-width: 60px; margin-left: 6px; padding: 0 8px; }
}
.library-panel, .consistency-panel { margin: 18px 0 0; padding: 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); }
.library-heading, .enhance-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.library-heading h3, .enhance-heading h3 { margin: 0; font-size: 14px; font-weight: 600; }.library-heading h3 span, .enhance-heading h3 span { margin-left: 10px; color: var(--muted); font-size: 12px; font-weight: 400; }
.library-toolbar { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; align-items: end; margin-top: 12px; }.library-toolbar label { color: var(--muted); font-size: 12px; }.library-toolbar input, .library-toolbar select { margin-top: 4px; }
.library-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; margin-top: 14px; }
.library-card { display: flex; flex-direction: column; gap: 8px; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }.library-card img { width: 100%; height: 120px; object-fit: contain; border-radius: 5px; background: #111319; }.library-card strong { display: block; font-size: 13px; }.library-card small { color: var(--muted); font-size: 11px; }.library-card p { margin: 4px 0; color: var(--muted); font-size: 12px; line-height: 1.5; }.library-tags { display: flex; flex-wrap: wrap; gap: 4px; }.library-tags i { padding: 1px 6px; border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 11px; font-style: normal; }.library-actions { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: auto; }
.generation-mode { margin-top: 14px; padding-top: 4px; border-top: 1px dashed var(--line); }.generation-mode .field-label { margin-bottom: 4px; }.generation-mode .frame-hint .text-button { margin-left: 6px; padding: 2px 4px; }
.local-settings-card { margin: 8px 0; padding: 10px; border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line)); border-radius: 8px; background: var(--bg-2); }.local-settings-card label { display: block; margin-bottom: 8px; color: var(--muted); font-size: 12px; }.local-issues { margin: 8px 0 0; padding-left: 18px; color: var(--danger); font-size: 12px; line-height: 1.7; }
.quality-card, .frame-override { margin-top: 12px; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }.quality-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; margin-top: 8px; }.quality-grid > span { display: flex; flex-direction: column; gap: 2px; color: var(--muted); font-size: 11px; }.quality-grid strong { color: var(--ink); font-size: 14px; }.quality-grid small { color: var(--muted); font-weight: 400; font-size: 11px; }
.inline-check { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 12px; font-weight: 400; }.inline-check input { margin: 0; }
.enhance-job { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0; padding: 8px 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--bg-2); font-size: 12px; }.enhance-job progress { width: 120px; accent-color: var(--accent); }
.profile-edit { margin: 8px 0; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.outlier-list { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0; }.outlier-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border: 1px solid color-mix(in srgb, var(--warn) 45%, var(--line)); border-radius: 999px; background: var(--bg-2); }.outlier-chip small { color: var(--muted); font-size: 11px; }
@media (max-width: 760px) { .library-toolbar { grid-template-columns: 1fr; } .library-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); } }
.queue-heading-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.queue-concurrency { color: var(--muted); font-size: 12px; }
.queue-config { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); align-items: end; gap: 10px; margin: 8px 0 12px; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
.queue-config label { color: var(--muted); font-size: 12px; }.queue-config input { margin-top: 4px; }
.queue-tag { margin-left: 8px; padding: 1px 6px; border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 11px; font-weight: 400; }
.queue-estimate { margin: 4px 0 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.queue-warning { color: var(--danger); }
.queue-controls { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 8px; }
.queue-controls label { color: var(--muted); font-size: 12px; }.queue-controls select, .queue-controls input[type=number] { width: 96px; padding: 4px 6px; }.queue-controls .inline-check { display: flex; align-items: center; gap: 4px; }.queue-controls .inline-check input { width: auto; margin: 0; }
.queue-row { align-items: flex-start; gap: 12px; }.queue-actions { padding-top: 8px; }

.template-panel { margin: 4px 0 12px; padding: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
.template-actions { display: flex; align-items: center; gap: 6px; }.template-panel select { margin-top: 4px; }
.story-meta-row { display: flex; gap: 10px; margin: 10px 0; }.story-meta-row label { flex: 1; min-width: 0; color: var(--muted); font-size: 12px; }.story-meta-row label:last-child { flex: 0 0 120px; }.story-meta-row input { margin-top: 4px; }

.diagnostics-panel { margin-top: 18px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-2); }
.diag-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin: 8px 0; }.diag-grid > span { display: flex; flex-direction: column; gap: 3px; padding: 9px 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--muted); font-size: 12px; }.diag-grid strong { color: var(--ink); font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }.diag-grid small { color: var(--muted); font-size: 11px; }
.diag-checks { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }.diag-check { padding: 3px 8px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); font-size: 12px; }.diag-check.ok { border-color: color-mix(in srgb, var(--ok) 45%, var(--line)); color: var(--ok); }
</style>
