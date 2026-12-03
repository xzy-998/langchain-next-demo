<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, shallowRef, watch, type Component } from "vue";
import { ArrowLeft, ArrowRight, Check, Download, Film, MagicStick, Plus, Refresh, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useFramePlayer } from "./use-frame-player";
import { statusLabels, type ContextInput, type ImageApi, type Project, type ProjectSummary } from "./anime-types";
import ModelConnectionDialog from "./components/model-connection-dialog.vue";

// X6 及画布仅在用户进入上下文视图后加载。
const StoryContextGraph = defineAsyncComponent(() => import("./components/story-context-graph.vue"));
// 剪辑器只在首次进入时加载，离开视图保留本次未保存的时间线。
const VideoEditor = defineAsyncComponent(() => import("./components/video-editor.vue"));
// 生产默认走同源地址（页面由后端或打包壳直接提供）；独立部署时用 VITE_API_BASE_URL 覆盖。
const apiBase = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "");
const form = ref({ prompt: "", style: "日系二维动画，清晰线稿，赛璐璐上色", frameCount: 12, fps: 8, size: "1536x864", useThreeJs: false });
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
type SavedModelSettings = { planner: PlannerConnection; image: ModelConnection; storage?: { root: string; scope: string } };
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
const capabilities = ref<{ ffmpeg: boolean; error?: string } | null>(null);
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
// 比较可编辑的分镜与上下文要求，直接生成片段只比较上下文。
const projectDirty = computed(() => {
  const current = project.value;
  if (!current) return false;
  const storyboardDirty = !current.directHtml && !current.completedFrames && storyboardKey(current) !== savedStoryboard.value;
  return storyboardDirty || Boolean(current.context && contextInstruction.value !== current.context.instruction);
});

// 比较可编辑的分镜与渲染方式，识别需要暂存的草稿。
function storyboardKey(value: Pick<Project, "title" | "consistency" | "frames" | "frameRenderer">) { return JSON.stringify({ title: value.title, consistency: value.consistency, frameRenderer: value.frameRenderer, frames: value.frames.map(({ index, prompt }) => ({ index, prompt })) }); }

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
watch(projectId, () => { resetBatch(); }, { flush: "sync" });
// 切换片段或服务端要求改变时同步输入，轮询不覆盖未保存的改动。
watch([projectId, () => project.value?.context?.instruction], () => { contextInstruction.value = projectDrafts.value[projectId.value]?.instruction ?? project.value?.context?.instruction ?? ""; });
// 进入画布时停止原画播放，避免隐藏预览仍在解码和绘制。
watch(graphOpen, (value) => { if (value) stop(); });
// 进入剪辑视图后暂停隐藏的原画预览，避免同时解码两个播放器。
watch(editorOpen, (value) => { if (value) stop(); });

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

// 检查文字模型连接，按选中的方式生成各帧 HTML 并合成 MP4。
async function createProject() {
  if (!form.value.prompt.trim()) { error.value = "请先描述你想制作的动漫画面"; return; }
  if (!modelConnectionReady.value) { openModelConnectionDialog(); error.value = "请先在模型连接中完成文字接口检测"; return; }
  rememberProjectDraft(); const version = ++selectedVersion;
  busy.value = true; error.value = "";
  try {
    const context = continuation.value ? { projectId: continuation.value.source.id, instruction: continuation.value.instruction } : undefined;
    const { useThreeJs, ...draft } = form.value;
    const value = await request<Project>("projects", "POST", { ...draft, directHtml: true, frameRenderer: useThreeJs ? "three" : "html", planner: planner.value, ...(context ? { context } : {}) });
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
  form.value = { prompt: "", style: source.style, frameCount: source.frameCount, fps: source.fps, size: source.size, useThreeJs: source.frameRenderer === "three" };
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

// 单帧与批量重绘共用连接、上下文保存和轮询，批量任务额外跟踪每帧版本。
async function regenerateFrames(batch: boolean) {
  const current = project.value;
  const prompt = batch ? batchPrompt.value : framePrompt.value;
  const indices = batch ? [...batchIndices.value] : [];
  if (!current || redrawLocked.value || !completedCount.value || !prompt.trim() || (batch && !indices.length)) return;
  const config = planner.value;
  if (!modelReady(config)) { openModelConnectionDialog(); error.value = "请先填写原生图连接的接口地址、模型名和 API Key"; return; }
  const { id } = current;
  const path = batch ? "regenerate-batch" : `${currentFrame.value}/regenerate`;
  const payload = batch ? { ...config, prompt, indices } : { ...config, prompt };
  const revisions = batch ? new Map(indices.map(index => [index, current.frames[index - 1].revision || 0])) : null;
  const version = ++selectedVersion;
  stop(); clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = await request<Project>(`projects/${id}/frames/${path}`, "POST", payload);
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

// 串行执行任务操作，首次生成时提交所选渲染方式及已编辑的分镜。
async function runAction(action: "plan" | "generate" | "pause" | "export") {
  if (!project.value || busy.value) return;
  const config = planner.value;
  if (action === "generate" && !project.value.completedFrames && !modelConnectionReady.value) {
    openModelConnectionDialog();
    error.value = "请先在模型连接中完成文字接口检测";
    return;
  }
  if ((action === "plan" || action === "generate") && !modelReady(config)) {
    openModelConnectionDialog();
    error.value = action === "plan" ? "请先填写分镜模型的接口地址、模型名和 API Key" : "请先填写生图连接的接口地址、模型名和 API Key";
    return;
  }
  const id = project.value.id;
  // 请求前捕获当前节点的分镜与配置，避免异步保存后串用其他节点或 Vue 代理对象。
  const storyboard = action === "generate" && !project.value.directHtml && !project.value.completedFrames ? { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt })) } : undefined;
  // 旧图片任务已生成首帧时继续使用原图片接口，未指定方式的草稿默认使用静态 HTML。
  const frameRenderer = project.value.frameRenderer ?? (project.value.completedFrames ? undefined : "html");
  const body = action === "plan" ? { ...config } : action === "generate" ? { ...config, frameRenderer } : action === "export" ? { fps: previewFps.value } : undefined;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    // 导出同样先落盘改动要求，成功后的状态刷新不会把未保存输入静默回滚。
    if (action === "plan" || action === "generate" || action === "export") await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    // 首次生图前保存屏幕上的分镜，避免编辑内容未点击保存时使用旧提示词。
    if (storyboard) await request<Project>(`projects/${id}/storyboard`, "PATCH", storyboard);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = await request<Project>(`projects/${id}/${action}`, "POST", body);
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
  providerId.value = providerForAddress(planner.value.baseUrl);
  savedSettingsPath.value = value.storage?.root || "";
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
        try {
          const saved = await request<SavedModelSettings>("settings", "PUT", { planner: planner.value, image: savedImageSettings });
          savedSettingsPath.value = saved.storage?.root || "";
        } catch (cause) { settingsFeedback.value = cause instanceof Error ? cause.message : "模型连接保存失败"; }
      } while (settingsSaveQueued);
      settingsSavePromise = undefined;
    })();
  }
  return settingsSavePromise;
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

// 下载使用 fetch 检查错误；临时 Blob 地址在点击完成后释放。
async function download(kind: "film.mp4" | "film.gif" | "originals.zip" | "storyboard.json" | "frame") {
  if (!project.value) return;
  exportingOriginals.value = true; error.value = "";
  try {
    const filename = kind === "frame" ? `frame-${String(currentFrame.value).padStart(4, "0")}.png` : kind === "film.gif" ? "anime.gif" : kind;
    const response = await fetch(kind === "frame" ? frameUrl(currentFrame.value) : `${apiBase}/api/anime/projects/${project.value.id}/${kind}`, { signal: requests.signal });
    // 错误响应可能是网关的 HTML 页或空响应体，解析失败时保留状态码提示而不是抛语法错误。
    if (!response.ok) { const data = await response.json().catch(() => null) as { error?: string } | null; throw new Error(data?.error || `下载失败：${response.status}`); }
    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
    // 下一次页面任务执行时释放下载地址，避免链接尚未被浏览器处理便被回收。
    setTimeout(() => URL.revokeObjectURL(url), 0);
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "下载失败"; }
  finally { exportingOriginals.value = false; }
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

// 初次进入读取历史、编码能力和模型连接；刷新后恢复上次选中的任务。
onMounted(async () => {
  historyLoading.value = true;
  const results = await Promise.allSettled([request<ProjectSummary[]>("projects"), request<{ ffmpeg: boolean; error?: string }>("capabilities"), request<SavedModelSettings>("settings")]);
  if (disposed) return;
  if (results[1].status === "fulfilled") capabilities.value = results[1].value;
  if (results[2].status === "fulfilled") applySettings(results[2].value);
  else settingsFeedback.value = "已保存的模型连接读取失败，可重新填写并保存";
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
onUnmounted(() => { disposed = true; selectedVersion++; clearTimeout(pollTimer); requests.abort(); });
</script>

<template>
  <section class="anime-studio">
    <!-- 工坊标题与本次制作阶段 -->
    <header class="studio-header">
      <div class="studio-brand"><span class="studio-symbol"><el-icon><Film /></el-icon></span><div><p class="eyebrow">FRAME BY FRAME</p><h1>逐帧动漫工坊<span>让想象，一帧帧动起来。</span></h1></div></div>
      <div class="header-actions"><button type="button" class="quiet-button" aria-haspopup="dialog" @click="openModelConnectionDialog">模型连接<span class="connection-state" :class="modelConnectionReady ? 'ready' : 'unconfigured'">{{ modelConnectionReady ? '已配置' : '未配置' }}</span><span class="connection-dot" :class="{ connected: modelConnectionReady }" /></button><button type="button" class="quiet-button" :disabled="busy || editorBusy" @click="importInput?.click()">导入清单</button><input ref="importInput" class="import-input" type="file" accept=".json,application/json" aria-label="导入 storyboard.json" @change="importStoryboard" /><button type="button" class="soft-button" :disabled="busy || editorBusy" @click="newProject"><el-icon><Plus /></el-icon>新片段</button></div>
    </header>
    <!-- 独立制作、上下文画布与按需加载的视频剪辑入口 -->
    <nav class="studio-tabs" aria-label="动漫制作视图"><button type="button" :class="{ active: !graphOpen && !editorOpen }" :aria-pressed="!graphOpen && !editorOpen" :disabled="busy || editorBusy" @click="switchView('project')">片段制作</button><button type="button" :class="{ active: graphOpen }" :aria-pressed="graphOpen" :disabled="busy || editorBusy" @click="switchView('graph')">上下文画布<span>{{ projects.filter(item => item.context).length }} 条关联</span></button><button type="button" :class="{ active: editorOpen }" :aria-pressed="editorOpen" :disabled="busy || editorBusy" @click="openVideoEditor()">视频剪辑</button></nav>
    <div v-if="error" class="notice error-notice" role="alert">{{ error }}<button v-if="project" type="button" @click="selectProject(project.id)">刷新任务</button></div>

    <p v-if="feedback" class="studio-feedback" role="status">{{ feedback }}</p>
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

      <!-- 文字验连和保存反馈 -->
      <p v-if="imageCheckError" class="connection-status" role="alert">{{ imageCheckError }}</p>
      <p v-if="settingsFeedback" class="connection-status" role="alert">{{ settingsFeedback }}</p>
      <p class="connection-meta">Key 保存在本机 AES-256-GCM 加密文件；独立密钥文件不会进入 Git。<span v-if="savedSettingsPath"> 位置：{{ savedSettingsPath }}</span></p>
    </section>
    <template #footer>
      <div class="connection-footer"><span class="connection-footer-note" role="status">{{ imageChecking ? '正在检测文字接口…' : '点击完成会验证模型能否返回文字。' }}</span><button type="button" class="soft-button" :disabled="imageChecking" @click="completeModelConnection">{{ imageChecking ? '检测中…' : '完成' }}</button></div>
    </template>
    </ModelConnectionDialog>

    <!-- 进入画布才加载 X6，节点数据直接复用当前任务列表 -->
    <Suspense v-if="graphLoaded"><StoryContextGraph v-show="graphOpen" :active="graphOpen" :projects="projects" :active-project-id="projectId" :api-base="apiBase" :busy="busy" :save-context="saveContext" @open="openGraphProject" @continue="prepareContinuation" @duplicate="duplicateGraphProject" @create="newProject" @edit="openVideoEditor" /><template #fallback><p class="graph-loading">正在加载上下文画布…</p></template></Suspense>

    <!-- 剪辑器首次进入才加载，切换视图保留当前草稿并暂停后台预览 -->
    <Suspense v-if="editorLoaded"><VideoEditor v-show="editorOpen" :active="editorOpen" :projects="projects" :api-base="apiBase" :initial-source-id="editorSourceId" :source-sequence="editorSourceSequence" :can-encode="Boolean(capabilities?.ffmpeg)" @busy="editorBusy = $event" @open-source="openEditorSource" /><template #fallback><p class="graph-loading">正在加载剪辑工作台…</p></template></Suspense>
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
        <!-- 新片段的逐帧 HTML 渲染方式 -->
        <label class="three-render-option"><input v-model="form.useThreeJs" type="checkbox" :disabled="busy || running" />使用 Three.js 生成 HTML</label>
        <button type="button" class="primary-button create-button" :disabled="busy || running || !form.prompt.trim() || !Number.isInteger(form.frameCount) || form.frameCount < 1 || form.frameCount > 3600 || !Number.isInteger(form.fps) || form.fps < 1 || form.fps > 240" @click="createProject"><el-icon><MagicStick /></el-icon>{{ project?.directHtml && running ? '正在生成视频…' : '生成视频' }}<el-icon><ArrowRight /></el-icon></button>
        <p class="production-note">逐帧生成 HTML，渲染完成后自动合成 MP4。</p>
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
          <template v-if="inspectorOpen"><label class="field-label" for="anime-frame-prompt">当前帧画面与动作<textarea id="anime-frame-prompt" v-model="framePrompt" rows="3" maxlength="16000" placeholder="描述要调整的画面细节" :readonly="running || busy" /></label><p class="frame-hint">生成模型 {{ project?.imageModel }}。重绘参考首帧、相邻帧与当前帧。重绘成功后需重新合成 MP4。</p><button type="button" class="soft-button" :disabled="redrawLocked || !framePrompt.trim()" @click="regenerateFrames(false)"><el-icon><Refresh /></el-icon>{{ project?.regeneratingFrame === currentFrame ? '正在重绘当前帧…' : `重绘第 ${currentFrame} 帧` }}</button></template>
        </section>
        <!-- 原画时间轴与批量重绘操作区 -->
        <div class="timeline-heading">
          <h3>原画时间轴<span>{{ project?.frameCount || 0 }} FRAMES</span></h3>
          <div>
            <button v-if="completedCount" type="button" class="text-button" :disabled="redrawLocked" :aria-expanded="batchOpen" @click="toggleBatch">{{ batchOpen ? '退出批量调整' : '批量调整' }}</button>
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
            <button v-else type="button" class="soft-button" :disabled="redrawLocked || !batchIndices.length || !batchPrompt.trim()" @click="regenerateFrames(true)"><el-icon aria-hidden="true"><Refresh /></el-icon>重绘所选帧</button>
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
            <img v-if="frame.index <= completedCount" :src="frameUrl(frame.index)" :alt="`第 ${frame.index} 帧`" loading="lazy" />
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
            <span v-else>{{ completedCount }} / {{ project.frameCount }} 原画 · {{ progress }}%<template v-if="project.frameRenderer === 'three'"> · Three.js</template></span>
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
            <button v-if="canGenerate" type="button" class="primary-button" :disabled="busy" @click="runAction('generate')"><el-icon><MagicStick /></el-icon>{{ completedCount ? '继续生成缺失帧' : project.directHtml ? '开始生成视频' : '开始逐帧生图' }}</button>
            <button v-if="!project.directHtml && project.frames.length" type="button" class="quiet-button" @click="storyboardOpen = !storyboardOpen">{{ storyboardOpen ? '收起分镜' : '检查 / 编辑分镜' }}</button>
            <button v-if="project.frames.length === project.frameCount" type="button" class="quiet-button" :disabled="busy || running" @click="duplicateProject">{{ project.directHtml ? '复制为新版本' : '复制为新分镜' }}</button>
            <button type="button" class="quiet-button" :disabled="busy" @click="selectProject(project.id)"><el-icon><Refresh /></el-icon>刷新</button>
          </div>
        </section>
        <div v-if="project && completedCount === project.frameCount" class="continuation-action"><button type="button" class="soft-button" :disabled="busy || running" @click="prepareContinuation(project.id)">从这个片段续接下一段</button><button type="button" class="soft-button" :disabled="busy || running || editorBusy" @click="openVideoEditor(project.id)">加入视频剪辑</button><span>继承末帧，自定义下段改动</span></div>
        <!-- 使用分镜的片段可检查和编辑已有分镜 -->
        <section v-if="project && !project.directHtml && storyboardOpen" class="storyboard-editor"><div class="editor-heading"><h3>分镜与角色一致性<span v-if="projectDirty" class="draft-indicator">有未保存更改 · 切换片段会暂存</span></h3><button v-if="!completedCount" type="button" class="soft-button" :disabled="running || busy" @click="saveStoryboard">保存分镜</button></div><label>片段标题<input v-model="project.title" :readonly="Boolean(completedCount) || running || busy" /></label><label>所有帧共同遵循的视觉设定<textarea v-model="project.consistency" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label><p>每组显示 24 帧；使用时间轴的上一组 / 下一组查看。修改后先保存，再生成。</p><label v-for="frame in visibleFrames" :key="frame.index">FRAME {{ String(frame.index).padStart(4, '0') }} · {{ ((frame.index - 1) / project.fps).toFixed(3) }} 秒<textarea v-model="frame.prompt" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label></section>
      </main>

      <!-- 右侧交付状态与可恢复的制作历史 -->
      <aside class="delivery-panel"><div class="panel-heading"><span class="step-number">03</span><h2>完成你的作品</h2></div><div class="delivery-card"><span class="export-icon"><el-icon><Download /></el-icon></span><h3>从原画到影片</h3><p>独立 PNG 原图按时间顺序合成。</p><div class="export-spec"><span>编码格式<strong>H.264 / MP4</strong></span><span>导出帧率<strong>{{ previewFps }} fps</strong></span><span>实际时长<strong>{{ project ? (project.frameCount / previewFps).toFixed(2) : '—' }} 秒</strong></span></div><button type="button" class="primary-button" :disabled="!canExport || busy || !Number.isInteger(previewFps) || previewFps < 1 || previewFps > 240" @click="runAction('export')"><el-icon><Film /></el-icon>{{ project?.status === 'exporting' ? '正在编码与校验…' : project?.videoReady ? '重新合成 MP4' : '合成 MP4' }}</button><button v-if="project?.videoReady" type="button" class="soft-button" :disabled="exportingOriginals" @click="download('film.mp4')"><el-icon><Download /></el-icon>下载影片 · {{ project.video?.fps }} fps</button><div class="gif-export"><div class="gif-controls"><label>GIF 帧率<input v-model.number="gifFps" type="number" min="1" max="50" step="1" aria-label="GIF 帧率" /></label><label>GIF 尺寸<select v-model.number="gifScale" aria-label="GIF 输出尺寸"><option :value="100">100%</option><option :value="50">50%</option><option :value="25">25%</option></select></label><button type="button" class="soft-button" :title="project && project.frameCount > 600 ? '超过 600 帧的片段请导出 MP4' : ''" :disabled="!canExportGif || gifExporting || busy" @click="exportGif">{{ gifExporting ? '正在生成 GIF…' : project?.gifReady ? '重新生成 GIF' : '生成 GIF' }}</button></div><button v-if="project?.gifReady" type="button" class="quiet-button" :disabled="gifExporting || exportingOriginals" @click="download('film.gif')"><el-icon><Download /></el-icon>下载 GIF · {{ project.gif?.fps }} fps · {{ project.gif?.duration.toFixed(2) }} 秒</button><p v-if="project && project.frameCount > 600" class="gif-note">片段超过 600 帧，GIF 请导出 MP4 后自行转换。</p></div><button type="button" class="quiet-button download-originals" :disabled="!completedCount || exportingOriginals || Boolean(project?.regeneratingFrame)" @click="download('originals.zip')">{{ exportingOriginals ? '正在准备下载…' : '下载原画 ZIP' }}</button><button v-if="project?.frames.length" type="button" class="text-button" :disabled="exportingOriginals" @click="download('storyboard.json')">下载原画清单</button></div><p v-if="capabilities && !capabilities.ffmpeg" class="encoder-warning">未检测到 FFmpeg，暂不能导出视频。可先制作、预览和下载原图；安装后设置 ANIME_FFMPEG_PATH 并重启后端。</p><p v-else-if="capabilities?.ffmpeg" class="encoder-ready"><el-icon><Check /></el-icon>编码器已就绪</p><div class="history-heading"><h3>制作记录</h3><span>{{ projects.length }}</span></div><p v-if="historyLoading" class="muted-copy">正在读取任务…</p><p v-else-if="!projects.length" class="muted-copy">你的故事，将从这里留下记录。</p>
        <!-- 制作记录的打开和删除为独立操作。 -->
        <div class="project-history">
          <p v-if="historyError" class="inline-error history-error" role="alert">{{ historyError }}</p>
          <div v-for="item in projects" :key="item.id" class="history-row" :class="{ active: item.id === project?.id }">
            <button type="button" class="history-select" :disabled="busy" @click="selectProject(item.id)">
              <span class="history-symbol">
                <img v-if="item.completedFrames > 0 && !coverFailures.has(item.id)" :src="`${apiBase}/api/anime/projects/${item.id}/frames/1?v=${encodeURIComponent(item.updatedAt)}`" :alt="`「${item.title}」首帧封面`" loading="lazy" @error="coverFailures.add(item.id)" />
                <el-icon v-else><Film /></el-icon>
              </span>
              <span class="history-details"><strong>{{ item.title }}</strong><small>{{ item.completedFrames }}/{{ item.frameCount }} 帧 · {{ item.fps }} fps</small></span>
              <i :data-status="item.status" :title="statusLabels[item.status]" />
            </button>
            <button type="button" class="history-delete" :disabled="busy || editorBusy || exportingOriginals" :aria-label="`删除片段 ${item.title}`" @click="deleteProject(item)">
              {{ deletingProjectId === item.id ? '删除中…' : '删除' }}
            </button>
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
.history-delete { flex-shrink: 0; min-height: 36px; margin-left: 3px; padding: 6px 7px; color: var(--danger); font-size: 12px; white-space: nowrap; }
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
@media (min-width: 1600px) { .anime-studio { padding-right: 45px; padding-left: 45px; }.studio-workspace { grid-template-columns: 320px minmax(300px, 1fr) 275px; }.preview-panel { padding-right: 36px; padding-left: 36px; }.preview-stage { max-height: 60vh; }.story-input { min-height: 210px; } }
@media (max-width: 1200px) { .anime-studio { padding: 22px 20px 35px; }.studio-workspace { grid-template-columns: 250px minmax(270px, 1fr); }.director-panel { padding-right: 18px; }.preview-panel { padding: 0 0 0 20px; }.delivery-panel { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; margin-top: 28px; padding: 24px 0 0; border-left: 0; border-top: 1px solid var(--line); }.delivery-panel > .panel-heading { grid-column: 1 / -1; }.delivery-card { grid-column: 1; grid-row: span 5; margin-right: 24px; }.history-heading { padding-top: 0; border-top: 0; }.encoder-ready, .encoder-warning { margin-top: 18px; }.studio-footnote { display: none; }h1 > span { display: none; }.loop-control { display: none; }.playback-rate { margin-left: auto; } }
@media (max-width: 760px) { .anime-studio { padding: 18px 14px 30px; }.studio-header { align-items: flex-start; padding-bottom: 18px; }.studio-symbol { width: 37px; height: 40px; margin-right: 9px; font-size: 23px; }h1 { font-size: 19px; }.eyebrow { font-size: 11px; letter-spacing: 1.7px; }.header-actions { align-items: flex-end; flex-direction: column; }.header-actions > button { padding: 6px 8px; font-size: 12px; }.header-actions > button + button { margin: 5px 0 0; }.studio-workspace { display: block; padding-top: 21px; }.director-panel { padding: 0 0 22px; border: 0; border-bottom: 1px solid var(--line); }.story-input { min-height: 120px; }.preview-panel { margin-top: 23px; padding: 0; }.panel-heading { margin-bottom: 17px; }.delivery-panel { display: block; }.delivery-card { margin-right: 0; }.history-heading { margin-top: 24px; }.connection-grid { display: block; }.connection-grid label { margin: 16px 0 0; }.connection-footer { align-items: stretch; flex-direction: column; }.connection-footer .soft-button { min-height: 42px; margin: 12px 0 0; }.transport-buttons button { width: 27px; }.timecode { margin-left: 5px; font-size: 12px; }.playback-rate { font-size: 12px; }.playback-rate input { width: 49px !important; margin-left: 4px; }.empty-stage > p { margin-top: 14px; font-size: 14px; }.empty-stage > span { font-size: 12px; }.frame-illustration { width: 70px; height: 48px; }.empty-stage-tags { margin-top: 14px; }.empty-stage-tags > span { font-size: 11px; padding: 3px 5px; }.notice { line-height: 1.7; }.timeline-heading h3 > span { margin-left: 7px; font-size: 11px; }.timeline-heading .text-button { font-size: 12px; }.preview-note { font-size: 12px; } }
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
</style>
