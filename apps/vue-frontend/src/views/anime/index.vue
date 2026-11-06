<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref, watch } from "vue";
import { ArrowLeft, ArrowRight, Check, Download, Film, MagicStick, Plus, Refresh, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { useFramePlayer } from "./use-frame-player";
import { statusLabels, type ContextInput, type Project, type ProjectSummary } from "./anime-types";

// X6 及画布仅在用户进入上下文视图后加载。
const StoryContextGraph = defineAsyncComponent(() => import("./components/story-context-graph.vue"));
// 剪辑器只在首次进入时加载，离开视图保留本次未保存的时间线。
const VideoEditor = defineAsyncComponent(() => import("./components/video-editor.vue"));
const chat = useChatStore();
const apiBase = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
const form = ref({ prompt: "", style: "日系二维动画，清晰线稿，赛璐璐上色", frameCount: 120, fps: 60, size: "1536x864" });
const planner = ref({ baseUrl: chat.baseUrl, apiKey: chat.apiKey, model: chat.model });
const imageConfig = ref({ baseUrl: "https://api.openai.com/v1", apiKey: "", model: "gpt-image-2" });
const project = ref<Project | null>(null);
const projects = ref<ProjectSummary[]>([]);
const error = ref("");
const busy = ref(false);
const historyLoading = ref(false);
const capabilities = ref<{ ffmpeg: boolean; error?: string } | null>(null);
const configOpen = ref(false);
const storyboardOpen = ref(false);
const timelinePage = ref(0);
const previewFps = ref(60);
const canvas = ref<HTMLCanvasElement | null>(null);
const exportingOriginals = ref(false);
const importInput = ref<HTMLInputElement | null>(null);
const framePrompt = ref("");
const inspectorOpen = ref(false);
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
const projectDrafts = ref<Record<string, { title: string; consistency: string; frames: Project["frames"]; instruction: string }>>({});
let pollTimer: ReturnType<typeof setTimeout> | undefined;
let selectedVersion = 0;
let disposed = false;
const requests = new AbortController();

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
// 只有有效分镜才能生成，失败的分镜任务需要重新创建。
const canGenerate = computed(() => Boolean(project.value?.frames.length === project.value?.frameCount && !running.value && project.value && project.value.completedFrames < project.value.frameCount));
// 图片齐全后可使用不同高帧率再次导出。
const canExport = computed(() => Boolean(project.value && completedCount.value === project.value.frameCount && !running.value && capabilities.value?.ffmpeg));
// 图片版本递增后通知播放器丢弃解码缓存，让重绘立即出现在预览中。
const frameRevision = computed(() => project.value?.frames.reduce((sum, frame) => sum + (frame.revision || 0), 0) || 0);
const { currentFrame, playing, loading, previewError, loop, toggle, seek, stop } = useFramePlayer(canvas, projectId, completedCount, previewFps, frameUrl, frameRevision);
// 当前帧详情始终对应播放器定位，不随时间轴分页改变。
const selectedFrame = computed(() => project.value?.frames[currentFrame.value - 1]);
// 尚未生图的分镜与上下文要求分别比较服务端基线，切换任务时仅缓存实际编辑。
const projectDirty = computed(() => Boolean(project.value && ((!project.value.completedFrames && storyboardKey(project.value) !== savedStoryboard.value) || project.value.context && contextInstruction.value !== project.value.context.instruction)));

// 只比较可编辑的分镜字段，不把状态与模型配置纳入草稿内容。
function storyboardKey(value: Pick<Project, "title" | "consistency" | "frames">) { return JSON.stringify({ title: value.title, consistency: value.consistency, frames: value.frames.map(({ index, prompt }) => ({ index, prompt })) }); }

// 本次会话中按任务保留未保存分镜和独立改动，避免切换历史或刷新任务丢失输入。
function rememberProjectDraft() {
  const current = project.value;
  if (!current || running.value) return;
  if (projectDirty.value) projectDrafts.value[current.id] = { title: current.title, consistency: current.consistency, frames: current.frames.map((frame) => ({ ...frame })), instruction: contextInstruction.value };
  else delete projectDrafts.value[current.id];
}

// 只在切换帧或服务端提示词变化时同步，轮询不会覆盖正在编辑的重绘提示词。
watch([projectId, currentFrame, () => selectedFrame.value?.prompt], () => { framePrompt.value = selectedFrame.value?.prompt || ""; });
// 手动逐帧或播放跨页时，将当前原画带到可见的时间轴分组。
watch(currentFrame, (index) => { timelinePage.value = Math.floor((index - 1) / 24); });
// 切换片段或服务端要求改变时同步输入，轮询不覆盖未保存的改动。
watch([projectId, () => project.value?.context?.instruction], () => { contextInstruction.value = projectDrafts.value[projectId.value]?.instruction ?? project.value?.context?.instruction ?? ""; });
// 进入画布时停止原画播放，避免隐藏预览仍在解码和绘制。
watch(graphOpen, (value) => { if (value) stop(); });
// 进入剪辑视图后暂停隐藏的原画预览，避免同时解码两个播放器。
watch(editorOpen, (value) => { if (value) stop(); });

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

// 所有动漫请求使用同一后端入口；错误信息沿用服务端统一格式。
async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase}/api/anime/${path}`, { method, signal: requests.signal,
    headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.message || `请求失败：${response.status}`);
  return data as T;
}

// 统一构造唯一原图地址，可由浏览器缓存复用。
function frameUrl(index: number) { return `${apiBase}/api/anime/projects/${projectId.value}/frames/${index}?v=${project.value?.frames[index - 1]?.revision || 0}`; }

// 更新选中任务，并同步历史摘要；只有任务切换时重置预览参数。
function applyProject(value: Project, restoreDraft = false) {
  if (project.value?.id !== value.id) { stop(); previewFps.value = value.fps; timelinePage.value = 0; storyboardOpen.value = value.status === "ready"; inspectorOpen.value = false; continuation.value = null; }
  savedStoryboard.value = storyboardKey(value);
  const local = restoreDraft ? projectDrafts.value[value.id] : undefined;
  if (!restoreDraft) delete projectDrafts.value[value.id];
  project.value = local && !value.completedFrames && local.frames.length === value.frameCount ? { ...value, title: local.title, consistency: local.consistency, frames: local.frames.map((frame) => ({ ...frame })) } : value;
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
    } catch (cause) { if (!disposed && version === selectedVersion) error.value = cause instanceof Error ? cause.message : "进度读取失败，请刷新任务"; }
  }, 1200);
}

// 切换历史任务时丢弃旧请求结果，防止较慢响应覆盖新任务。
async function selectProject(id: string) {
  if (busy.value) return;
  rememberProjectDraft(); feedback.value = "";
  const version = ++selectedVersion;
  clearTimeout(pollTimer); stop(); error.value = ""; busy.value = true;
  try { const value = await request<Project>(`projects/${id}`); if (!disposed && version === selectedVersion) { applyProject(value, true); if (projectDirty.value) feedback.value = "已恢复此片段在本次会话中尚未保存的修改"; } }
  catch (cause) { if (!disposed && version === selectedVersion) error.value = cause instanceof Error ? cause.message : "任务读取失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 创建新片段，生成分镜前检查文字模型配置。
async function createProject() {
  if (!form.value.prompt.trim()) { error.value = "请先描述你想制作的动漫画面"; return; }
  if (!planner.value.baseUrl.trim() || !planner.value.apiKey.trim() || !planner.value.model.trim()) { configOpen.value = true; error.value = "请先填写分镜文字模型的接口地址、模型名和 API Key"; return; }
  rememberProjectDraft(); const version = ++selectedVersion;
  busy.value = true; error.value = "";
  try {
    const context = continuation.value ? { projectId: continuation.value.source.id, instruction: continuation.value.instruction } : undefined;
    const value = await request<Project>("projects", "POST", { ...form.value, planner: planner.value, ...(context ? { context } : {}) });
    if (!disposed && version === selectedVersion) applyProject(value);
  }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "创建失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 导入下载过的分镜清单为可编辑新片段，明确限制文件大小并显示 JSON 错误。
async function importStoryboard(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file || busy.value || editorBusy.value) return;
  rememberProjectDraft(); const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error("分镜清单不能超过 8 MB");
    let manifest: unknown;
    try { manifest = JSON.parse(await file.text()); } catch { throw new Error("文件不是有效的 JSON 分镜清单"); }
    const value = await request<Project>("projects/import", "POST", manifest);
    if (!disposed && version === selectedVersion) { applyProject(value); graphOpen.value = false; editorOpen.value = false; }
  } catch (cause) { if (!disposed && version === selectedVersion) { error.value = cause instanceof Error ? cause.message : "导入失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 复制前先保存当前分镜和本段要求，使新版本包含屏幕上明确编辑的内容。
async function duplicateProject() {
  if (!project.value || busy.value || running.value) return;
  const id = project.value.id;
  const storyboard = !completedCount.value ? { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt })) } : undefined;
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
  } catch (cause) { if (!disposed && version === selectedVersion) error.value = cause instanceof Error ? cause.message : "分镜复制失败"; }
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

// 生图和重绘前保存屏幕上的本段要求，避免仍按旧要求调用图片模型。
async function savePendingContext(id: string) {
  const current = project.value;
  if (!current?.context || current.id !== id || contextInstruction.value.trim() === current.context.instruction) return;
  const version = selectedVersion;
  const updated = await request<Project>(`projects/${id}/context`, "PATCH", { projectId: current.context.projectId, instruction: contextInstruction.value });
  if (!disposed && version === selectedVersion) applyContextProject(updated);
}

// 从完成的片段建立续接草稿，用户填写新动作与该节点独立的改动要求。
function prepareContinuation(id: string) {
  const source = projects.value.find((item) => item.id === id);
  if (!source || busy.value || source.completedFrames !== source.frameCount || ["planning", "generating", "exporting"].includes(source.status)) return;
  newProject();
  continuation.value = { source, instruction: "" };
  form.value = { prompt: "", style: source.style, frameCount: source.frameCount, fps: source.fps, size: source.size };
}

// 画布打开片段时回到现有制作界面，所有任务数据仍由页面统一读取。
async function openGraphProject(id: string) { if (busy.value) return; await selectProject(id); if (project.value?.id === id) graphOpen.value = false; }

// 复制画布选中的片段作为新版本，保留其上文快照与各自要求。
async function duplicateGraphProject(id: string) {
  if (busy.value) return;
  if (project.value?.id !== id) await selectProject(id);
  if (project.value?.id === id && !busy.value) { await duplicateProject(); graphOpen.value = false; }
}

// 明确重绘当前已完成帧，服务端保留原图直到新图校验成功。
async function regenerateFrame() {
  if (!project.value || busy.value || running.value || exportingOriginals.value || !completedCount.value || !framePrompt.value.trim()) return;
  if (!imageConfig.value.apiKey.trim() || !imageConfig.value.model.trim() || !imageConfig.value.baseUrl.trim()) { configOpen.value = true; error.value = "请先填写原图片模型的接口地址、模型名和 API Key"; return; }
  const id = project.value.id;
  const index = currentFrame.value;
  const payload = { ...imageConfig.value, prompt: framePrompt.value };
  const version = ++selectedVersion;
  stop(); clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = await request<Project>(`projects/${id}/frames/${index}/regenerate`, "POST", payload);
    if (!disposed && version === selectedVersion) applyProject(value);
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

// 任务操作串行执行，等待服务端响应后再恢复进度轮询。
async function runAction(action: "generate" | "pause" | "export") {
  if (!project.value || busy.value) return;
  if (action === "generate" && (!imageConfig.value.apiKey.trim() || !imageConfig.value.model.trim() || !imageConfig.value.baseUrl.trim())) { configOpen.value = true; error.value = "请先填写图片模型的接口地址、模型名和 API Key"; return; }
  const id = project.value.id;
  // 请求前捕获当前节点的分镜与配置，避免异步保存后串用其他节点或 Vue 代理对象。
  const storyboard = action === "generate" && !project.value.completedFrames ? { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt })) } : undefined;
  const body = action === "generate" ? { ...imageConfig.value } : action === "export" ? { fps: previewFps.value } : undefined;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    if (action === "generate") await savePendingContext(id);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    // 首次生图前保存屏幕上的分镜，避免编辑内容未点击保存时使用旧提示词。
    if (storyboard) await request<Project>(`projects/${id}/storyboard`, "PATCH", storyboard);
    if (disposed || version !== selectedVersion || project.value?.id !== id) return;
    const value = await request<Project>(`projects/${id}/${action}`, "POST", body);
    if (!disposed && version === selectedVersion) applyProject(value);
  } catch (cause) { if (!disposed) { error.value = cause instanceof Error ? cause.message : "操作失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 保存完整分镜，生成图片之后禁止更改参考序列。
async function saveStoryboard() {
  if (!project.value || busy.value) return;
  rememberProjectDraft();
  busy.value = true; error.value = "";
  try { applyProject(await request<Project>(`projects/${project.value.id}/storyboard`, "PATCH", { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames }), true); feedback.value = "分镜已保存，可以继续逐帧生图"; }
  catch (cause) { error.value = cause instanceof Error ? cause.message : "分镜保存失败"; }
  finally { busy.value = false; }
}

// 明确复制已配置的文字服务，不隐式猜测图片模型或切换备用接口。
function reusePlanner() { imageConfig.value.baseUrl = planner.value.baseUrl; imageConfig.value.apiKey = planner.value.apiKey; }

// 使用当前全局文字模型配置填充分镜连接，不修改全局设置。
function reuseChat() { planner.value = { baseUrl: chat.baseUrl, apiKey: chat.apiKey, model: chat.model }; }

// 清空当前视图并保留历史任务及新建参数。
function newProject() { if (busy.value || editorBusy.value) return; rememberProjectDraft(); selectedVersion++; clearTimeout(pollTimer); stop(); project.value = null; error.value = ""; feedback.value = ""; storyboardOpen.value = false; continuation.value = null; graphOpen.value = false; editorOpen.value = false; }

// 下载使用 fetch 检查错误；临时 Blob 地址在点击完成后释放。
async function download(kind: "film.mp4" | "originals.zip" | "storyboard.json" | "frame") {
  if (!project.value) return;
  exportingOriginals.value = true; error.value = "";
  try {
    const filename = kind === "frame" ? `frame-${String(currentFrame.value).padStart(4, "0")}.png` : kind;
    const response = await fetch(kind === "frame" ? frameUrl(currentFrame.value) : `${apiBase}/api/anime/projects/${project.value.id}/${kind}`, { signal: requests.signal });
    if (!response.ok) { const data = await response.json(); throw new Error(data.error || "下载失败"); }
    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
    // 下一次页面任务执行时释放下载地址，避免链接尚未被浏览器处理便被回收。
    setTimeout(() => URL.revokeObjectURL(url), 0);
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "下载失败"; }
  finally { exportingOriginals.value = false; }
}

// 初次进入读取历史和编码能力；刷新后恢复上次选中的任务。
onMounted(async () => {
  historyLoading.value = true;
  const results = await Promise.allSettled([request<ProjectSummary[]>("projects"), request<{ ffmpeg: boolean; error?: string }>("capabilities")]);
  if (disposed) return;
  if (results[1].status === "fulfilled") capabilities.value = results[1].value;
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
      <div class="header-actions"><button type="button" class="quiet-button" @click="configOpen = !configOpen">模型连接<span class="connection-dot" :class="{ connected: imageConfig.apiKey && planner.apiKey }" /></button><button type="button" class="quiet-button" :disabled="busy || editorBusy" @click="importInput?.click()">导入分镜</button><input ref="importInput" class="import-input" type="file" accept=".json,application/json" aria-label="导入 storyboard.json" @change="importStoryboard" /><button type="button" class="soft-button" :disabled="busy || editorBusy" @click="newProject"><el-icon><Plus /></el-icon>新片段</button></div>
    </header>
    <!-- 独立制作、上下文画布与按需加载的视频剪辑入口 -->
    <nav class="studio-tabs" aria-label="动漫制作视图"><button type="button" :class="{ active: !graphOpen && !editorOpen }" :aria-pressed="!graphOpen && !editorOpen" :disabled="busy || editorBusy" @click="switchView('project')">片段制作</button><button type="button" :class="{ active: graphOpen }" :aria-pressed="graphOpen" :disabled="busy || editorBusy" @click="switchView('graph')">上下文画布<span>{{ projects.filter(item => item.context).length }} 条关联</span></button><button type="button" :class="{ active: editorOpen }" :aria-pressed="editorOpen" :disabled="busy || editorBusy" @click="openVideoEditor()">视频剪辑</button></nav>
    <div v-if="error" class="notice error-notice" role="alert">{{ error }}<button v-if="project" type="button" @click="selectProject(project.id)">刷新任务</button></div>

    <p v-if="feedback" class="studio-feedback" role="status">{{ feedback }}</p>
    <!-- 明确区分分镜模型与图片模型，密钥只留在当前页面内存 -->
    <section v-if="configOpen && !editorOpen" class="connection-panel" aria-label="模型连接配置">
      <div class="connection-heading"><div><h2>连接你的创作模型</h2><p>文字模型负责分镜，图片模型负责逐帧绘制。API Key 仅供本次会话使用。</p></div><button type="button" class="quiet-button" @click="configOpen = false">收起</button></div>
      <div class="connection-columns">
        <fieldset><legend>01 / 分镜文字模型 <button type="button" class="text-button" @click="reuseChat">使用已有配置</button></legend><label>API 地址<input v-model="planner.baseUrl" placeholder="https://api.openai.com/v1" type="url" /></label><label>模型名称<input v-model="planner.model" placeholder="填写支持 JSON 输出的文字模型" /></label><label>API Key<input v-model="planner.apiKey" type="password" autocomplete="off" placeholder="sk-…" /></label></fieldset>
        <fieldset><legend>02 / 连续图片模型 <button type="button" class="text-button" @click="reusePlanner">复制分镜连接</button></legend><label>API 地址<input v-model="imageConfig.baseUrl" type="url" /></label><label>模型名称<input v-model="imageConfig.model" placeholder="gpt-image-2" /></label><label>API Key<input v-model="imageConfig.apiKey" type="password" autocomplete="off" placeholder="sk-…" /></label><p>须支持 Images 生成、多参考图编辑、PNG Base64 返回及所选尺寸。自定义 16:9 尺寸需要模型支持。</p></fieldset>
      </div>
    </section>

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
        <label class="field-label" for="anime-prompt">剧情与动作</label><textarea id="anime-prompt" v-model="form.prompt" class="story-input" maxlength="16000" placeholder="例如：黄昏的天台上，短发少女缓缓转身，风吹动发梢与白色衬衫，远处的城市灯光逐渐亮起。固定机位，动作自然连续。" />
        <p class="field-help">描述角色、场景和连续动作，分镜会随你的故事生成。</p>
        <label class="field-label" for="anime-style">画面风格</label><select id="anime-style" v-model="form.style"><option>日系二维动画，清晰线稿，赛璐璐上色</option><option>水彩手绘动画，柔和色彩与纸张质感</option><option>复古像素动画，清晰像素轮廓</option><option>三维卡通动画，柔和光影</option></select>
        <label class="field-label" for="anime-size">画幅</label><select id="anime-size" v-model="form.size"><option value="1536x864">16:9 横屏 · 1536 × 864</option><option value="864x1536">9:16 竖屏 · 864 × 1536</option><option value="1024x1024">1:1 方形 · 1024 × 1024</option><option value="1536x1024">3:2 横屏 · 1536 × 1024</option></select>
        <div class="parameter-row"><label class="field-label" for="anime-count">独立图片数量<input id="anime-count" v-model.number="form.frameCount" type="number" min="1" max="3600" step="1" /></label><label class="field-label" for="anime-fps">目标帧率 / fps<input id="anime-fps" v-model.number="form.fps" type="number" min="1" max="240" step="1" /></label></div>
        <div class="fps-presets"><button v-for="fps in [24, 30, 60, 120, 240]" :key="fps" type="button" :class="{ selected: form.fps === fps }" @click="form.fps = fps">{{ fps }}<span>fps</span></button></div>
        <div class="duration-card"><div><span>预计片段时长</span><strong>{{ Number.isFinite(Number(draftDuration)) ? draftDuration : '—' }}<small>秒</small></strong></div><p>{{ form.frameCount }} 张图片 ÷ {{ form.fps }} fps<br />更高帧率需要更多连续原画。</p></div>
        <button type="button" class="primary-button create-button" :disabled="busy || running || !form.prompt.trim() || !Number.isInteger(form.frameCount) || form.frameCount < 1 || form.frameCount > 3600 || !Number.isInteger(form.fps) || form.fps < 1 || form.fps > 240" @click="createProject"><el-icon><MagicStick /></el-icon>{{ project?.status === 'planning' ? '正在编写分镜…' : '生成逐帧分镜' }}<el-icon><ArrowRight /></el-icon></button>
        <p class="production-note">先检查分镜，再开始逐张生图。每张图片都会单独请求图片模型。</p>
      </aside>

      <!-- 中央原画预览与独立帧时间轴 -->
      <main class="preview-panel" tabindex="0" aria-label="动漫预览与原画检查" @keydown="handlePreviewKey">
        <div class="panel-heading"><span class="step-number">02</span><h2>{{ project?.title || '你的下一部动漫' }}</h2><span class="micro-label">PREVIEW</span></div>
        <div class="preview-stage" :class="{ portrait: project?.size === '864x1536' }">
          <canvas v-if="completedCount" ref="canvas" aria-label="当前动漫原画预览" />
          <div v-else class="empty-stage"><div class="frame-illustration"><span /><el-icon><Film /></el-icon><i /><b /></div><p>{{ project?.status === 'planning' ? '故事正在拆成连续的瞬间' : project?.frames.length ? '分镜已就绪，等待你的第一张原画' : '每一个故事，都从第一帧开始' }}</p><span>{{ project ? '角色、场景和动作将在这里连成画面。' : '写下一个画面，创造属于你的动漫片段。' }}</span><div class="empty-stage-tags"><span>独立原画</span><span>最高 240 fps</span><span>MP4 导出</span></div></div>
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
          <p v-if="!inspectorOpen" class="frame-caption">{{ selectedFrame.prompt }}</p>
          <template v-else><label class="field-label" for="anime-frame-prompt">当前帧画面与动作<textarea id="anime-frame-prompt" v-model="framePrompt" rows="3" maxlength="16000" :readonly="running || busy" /></label><p class="frame-hint">图片模型：{{ project?.imageModel }}。保留首帧、相邻帧与当前原图作参考，单次请求 1 张图片。重绘成功后需重新合成 MP4。</p><button type="button" class="soft-button" :disabled="running || busy || exportingOriginals || !framePrompt.trim()" @click="regenerateFrame"><el-icon><Refresh /></el-icon>{{ project?.regeneratingFrame === currentFrame ? '正在重绘当前帧…' : `重绘第 ${currentFrame} 帧` }}</button></template>
        </section>
        <div class="timeline-heading"><h3>原画时间轴<span>{{ project?.frameCount || 0 }} FRAMES</span></h3><div><button type="button" class="text-button" :disabled="timelinePage === 0" aria-label="上一组原画" @click="timelinePage--">上一组</button><button type="button" class="text-button" :disabled="!project || (timelinePage + 1) * 24 >= project.frameCount" aria-label="下一组原画" @click="timelinePage++">下一组</button></div></div>
        <div v-if="visibleFrames.length" class="frame-timeline"><button v-for="frame in visibleFrames" :key="frame.index" type="button" class="frame-tile" :class="{ active: frame.index === currentFrame, pending: frame.index > completedCount }" :disabled="frame.index > completedCount" :aria-label="`查看第 ${frame.index} 帧`" @click="seek(frame.index)"><img v-if="frame.index <= completedCount" :src="frameUrl(frame.index)" :alt="`第 ${frame.index} 帧`" loading="lazy" /><el-icon v-else><Film /></el-icon><span>{{ String(frame.index).padStart(3, '0') }}</span></button></div>
        <div v-else class="timeline-empty"><span v-for="index in 8" :key="index">{{ String(index).padStart(3, '0') }}</span></div>
        <section v-if="project" class="render-progress"><div><span class="status-badge" :data-status="project.status">{{ project.regeneratingFrame ? `正在重绘第 ${project.regeneratingFrame} 帧` : statusLabels[project.status] }}</span><span>{{ completedCount }} / {{ project.frameCount }} 原画 · {{ progress }}%</span></div><progress :value="completedCount" :max="project.frameCount" aria-label="原画生成进度" /><p v-if="project.error" class="inline-error" role="alert">{{ project.error }}</p><div class="render-actions"><button v-if="running" type="button" class="soft-button" :disabled="busy" @click="runAction('pause')"><el-icon><VideoPause /></el-icon>暂停任务</button><button v-if="canGenerate" type="button" class="primary-button" :disabled="busy" @click="runAction('generate')"><el-icon><MagicStick /></el-icon>{{ completedCount ? '继续生成缺失帧' : '开始逐帧生图' }}</button><button v-if="project.frames.length" type="button" class="quiet-button" @click="storyboardOpen = !storyboardOpen">{{ storyboardOpen ? '收起分镜' : '检查 / 编辑分镜' }}</button><button v-if="project.frames.length === project.frameCount" type="button" class="quiet-button" :disabled="busy || running" @click="duplicateProject">复制为新分镜</button><button type="button" class="quiet-button" :disabled="busy" @click="selectProject(project.id)"><el-icon><Refresh /></el-icon>刷新</button></div></section>
        <div v-if="project && completedCount === project.frameCount" class="continuation-action"><button type="button" class="soft-button" :disabled="busy || running" @click="prepareContinuation(project.id)">从这个片段续接下一段</button><button type="button" class="soft-button" :disabled="busy || running || editorBusy" @click="openVideoEditor(project.id)">加入视频剪辑</button><span>继承末帧，自定义下段改动</span></div>
        <section v-if="project && storyboardOpen" class="storyboard-editor"><div class="editor-heading"><h3>分镜与角色一致性<span v-if="projectDirty" class="draft-indicator">有未保存更改 · 切换片段会暂存</span></h3><button v-if="!completedCount" type="button" class="soft-button" :disabled="running || busy" @click="saveStoryboard">保存分镜</button></div><label>片段标题<input v-model="project.title" :readonly="Boolean(completedCount) || running || busy" /></label><label>所有帧共同遵循的视觉设定<textarea v-model="project.consistency" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label><p>每组显示 24 帧；使用时间轴的上一组 / 下一组查看。修改后先保存，再生成。</p><label v-for="frame in visibleFrames" :key="frame.index">FRAME {{ String(frame.index).padStart(4, '0') }} · {{ ((frame.index - 1) / project.fps).toFixed(3) }} 秒<textarea v-model="frame.prompt" rows="3" :readonly="Boolean(completedCount) || running || busy" /></label></section>
      </main>

      <!-- 右侧交付状态与可恢复的制作历史 -->
      <aside class="delivery-panel"><div class="panel-heading"><span class="step-number">03</span><h2>完成你的作品</h2></div><div class="delivery-card"><span class="export-icon"><el-icon><Download /></el-icon></span><h3>从原画到影片</h3><p>独立 PNG 原图按时间顺序合成。<br />保留你的每一帧创作。</p><div class="export-spec"><span>编码格式<strong>H.264 / MP4</strong></span><span>导出帧率<strong>{{ previewFps }} fps</strong></span><span>实际时长<strong>{{ project ? (project.frameCount / previewFps).toFixed(2) : '—' }} 秒</strong></span></div><button type="button" class="primary-button" :disabled="!canExport || busy || !Number.isInteger(previewFps) || previewFps < 1 || previewFps > 240" @click="runAction('export')"><el-icon><Film /></el-icon>{{ project?.status === 'exporting' ? '正在编码与校验…' : '合成 MP4' }}</button><button v-if="project?.videoReady" type="button" class="soft-button" :disabled="exportingOriginals" @click="download('film.mp4')"><el-icon><Download /></el-icon>下载影片 · {{ project.video?.fps }} fps</button><button type="button" class="quiet-button download-originals" :disabled="!completedCount || exportingOriginals || Boolean(project?.regeneratingFrame)" @click="download('originals.zip')">{{ exportingOriginals ? '正在准备下载…' : '下载原图与分镜 ZIP' }}</button><button v-if="project?.frames.length" type="button" class="text-button" :disabled="exportingOriginals" @click="download('storyboard.json')">下载 storyboard.json</button></div><p v-if="capabilities && !capabilities.ffmpeg" class="encoder-warning">未检测到 FFmpeg，暂不能导出视频。可先制作、预览和下载原图；安装后设置 ANIME_FFMPEG_PATH 并重启后端。</p><p v-else-if="capabilities?.ffmpeg" class="encoder-ready"><el-icon><Check /></el-icon>编码器已就绪</p><div class="history-heading"><h3>制作记录</h3><span>{{ projects.length }}</span></div><p v-if="historyLoading" class="muted-copy">正在读取任务…</p><p v-else-if="!projects.length" class="muted-copy">你的故事，将从这里留下记录。</p><div class="project-history"><button v-for="item in projects" :key="item.id" type="button" :class="{ active: item.id === project?.id }" :disabled="busy" @click="selectProject(item.id)"><span class="history-symbol"><el-icon><Film /></el-icon></span><span><strong>{{ item.title }}</strong><small>{{ item.completedFrames }}/{{ item.frameCount }} 帧 · {{ item.fps }} fps</small></span><i :data-status="item.status" :title="statusLabels[item.status]" /></button></div><div class="studio-footnote"><span>一帧画面，一个瞬间。</span><p>已完成的内容保存在服务端。<br />关闭页面后可从制作记录继续查看。</p></div></aside>
    </div>
  </section>
</template>

<style scoped>
.studio-feedback { margin: 15px 0 0; padding: 10px 13px; border: 1px solid color-mix(in srgb, var(--ok) 35%, var(--line)); border-radius: 7px; color: var(--ok); background: var(--bg-2); font-size: 11px; line-height: 1.8; }.draft-indicator { display: block; margin-top: 6px; color: var(--accent); font-size: 10px; font-weight: 400; }
.anime-studio { --studio-accent: var(--accent); height: 100%; overflow: auto; padding: 28px 30px 40px; background: var(--bg); color: var(--ink); }
.studio-header, .studio-brand, .header-actions, .panel-heading, .connection-heading, .timeline-heading, .transport, .render-actions, .editor-heading, .history-heading { display: flex; align-items: center; }
.studio-header { justify-content: space-between; padding-bottom: 26px; border-bottom: 1px solid var(--line); }
.studio-brand { min-width: 0; }
.studio-symbol { display: grid; place-items: center; width: 48px; height: 48px; margin-right: 15px; border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line)); border-radius: 14px; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); color: var(--accent); font-size: 26px; }
.eyebrow { margin: 0 0 6px; color: var(--muted); font-size: 10px; font-weight: 700; letter-spacing: 2.4px; }
h1 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -.6px; }
h1 > span { margin-left: 17px; color: var(--muted); font-size: 12px; font-weight: 400; letter-spacing: 0; }
.header-actions > button + button { margin-left: 12px; }
.import-input { display: none !important; }
.header-actions > input + button { margin-left: 12px; }
.studio-tabs { display: flex; margin-top: 18px; border-bottom: 1px solid var(--line); }
.studio-tabs > button { margin-right: 18px; padding: 11px 4px; border-radius: 0; border-bottom: 2px solid transparent; color: var(--muted); }
.studio-tabs > button.active { border-bottom-color: var(--accent); color: var(--accent); }
.studio-tabs span { margin-left: 9px; font-size: 10px; color: var(--muted); }
.graph-loading { padding: 50px 20px; color: var(--muted); text-align: center; }
.context-panel { display: flex; margin-top: 22px; padding: 16px; border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line)); border-radius: 10px; background: var(--bg-2); }
.context-panel > img { width: 128px; height: 96px; flex-shrink: 0; margin-right: 18px; border: 1px solid var(--line); border-radius: 7px; object-fit: contain; background: #111319; }
.context-panel > div { flex: 1; min-width: 0; }.context-panel h2 { margin: 0; font-size: 14px; }
.context-panel p { margin: 8px 0 12px; color: var(--muted); font-size: 11px; line-height: 1.8; }.context-panel label { color: var(--muted); font-size: 11px; }.context-panel textarea { margin: 7px 0 10px; }
.continuation-action { display: flex; flex-wrap: wrap; align-items: center; margin-top: 14px; }.continuation-action span { margin: 7px 0 7px 10px; color: var(--muted); font-size: 10px; }
button { display: inline-flex; align-items: center; justify-content: center; padding: 9px 13px; border: 1px solid transparent; border-radius: 8px; background: none; font-size: 12px; transition: background .15s, border-color .15s; }
button .el-icon { flex-shrink: 0; margin-right: 7px; font-size: 16px; }
button:disabled { cursor: not-allowed; opacity: .43; }
button:not(:disabled):hover { background: var(--surface-2); }
.primary-button { color: var(--bg); background: var(--accent); font-weight: 650; }
.primary-button:not(:disabled):hover { background: color-mix(in srgb, var(--accent) 85%, var(--ink)); }
.soft-button { border-color: var(--line); background: var(--surface); }
.quiet-button { color: var(--muted); }
.text-button { padding: 5px 8px; color: var(--accent); font-size: 11px; }
.connection-dot { width: 6px; height: 6px; margin-left: 8px; border-radius: 50%; background: var(--muted); }
.connection-dot.connected { background: var(--ok); }
.studio-workspace { display: grid; grid-template-columns: 286px minmax(300px, 1fr) 246px; padding-top: 28px; }
.director-panel { padding-right: 24px; border-right: 1px solid var(--line); }
.preview-panel { min-width: 0; padding: 0 26px; }
.preview-panel:focus-visible { outline: 1px solid var(--accent); outline-offset: 5px; border-radius: 6px; }
.delivery-panel { padding-left: 24px; border-left: 1px solid var(--line); }
.panel-heading { min-width: 0; margin-bottom: 23px; }
.panel-heading h2 { min-width: 0; margin: 0; overflow: hidden; font-size: 14px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.step-number { display: inline-grid; place-items: center; width: 23px; height: 23px; flex-shrink: 0; margin-right: 9px; border: 1px solid var(--line); border-radius: 6px; color: var(--accent); font: 11px monospace; }
.micro-label { margin-left: auto; padding-left: 10px; color: var(--muted); font-size: 9px; letter-spacing: 1.3px; }
.field-label, .connection-panel label, .storyboard-editor label { display: block; margin: 17px 0 8px; color: var(--muted); font-size: 11px; }
.field-label:first-of-type { margin-top: 0; }
input:not([type=checkbox]):not([type=range]), textarea, select { display: block; width: 100%; min-width: 0; padding: 10px 11px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--ink); font-size: 12px; line-height: 1.6; }
textarea { resize: vertical; }
input::placeholder, textarea::placeholder { color: var(--muted); opacity: .8; }
.story-input { min-height: 168px; }
.field-help, .production-note, .preview-note, .connection-panel p, .storyboard-editor p { color: var(--muted); font-size: 11px; line-height: 1.8; }
.field-help { margin: 9px 0 22px; }
.parameter-row { display: flex; margin-top: 17px; }
.parameter-row > label { flex: 1; width: 50%; margin: 0; }
.parameter-row > label + label { margin-left: 12px; }
.parameter-row input { margin-top: 8px; }
.fps-presets { display: flex; margin-top: 10px; }
.fps-presets button { flex: 1; padding: 7px 0; border: 1px solid var(--line); border-radius: 5px; font: 12px monospace; }
.fps-presets button + button { margin-left: 5px; }
.fps-presets button > span { margin-left: 2px; color: var(--muted); font-size: 8px; }
.fps-presets button.selected { border-color: var(--accent); color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, transparent); }
.duration-card { display: flex; align-items: center; justify-content: space-between; margin-top: 20px; padding: 14px 13px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.duration-card div > span { display: block; color: var(--muted); font-size: 10px; }
.duration-card strong { display: block; margin-top: 5px; font: 24px monospace; }
.duration-card small { margin-left: 6px; color: var(--muted); font: 10px "Microsoft YaHei", sans-serif; }
.duration-card p { margin: 0 0 0 9px; color: var(--muted); font-size: 10px; line-height: 1.9; }
.create-button { width: 100%; margin-top: 20px; padding: 12px; }
.create-button > .el-icon:last-child { margin: 0 0 0 auto; font-size: 13px; }
.production-note { margin: 10px 0 0; }
.preview-stage { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; width: 100%; aspect-ratio: 16 / 9; border: 1px solid var(--line); border-radius: 12px; background: #111319; }
.preview-stage.portrait { aspect-ratio: 16 / 12; }
.preview-stage canvas { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
.empty-stage { text-align: center; color: #d9d9e3; padding: 20px; }
.empty-stage > p { margin: 25px 0 8px; font-size: 15px; }
.empty-stage > span { color: #9293a2; font-size: 11px; }
.frame-illustration { position: relative; display: grid; place-items: center; width: 100px; height: 72px; margin: 6px auto 0; border: 1px solid #626077; border-radius: 10px; background: linear-gradient(135deg, #303043, #20212d); transform: rotate(-7deg); }
.frame-illustration .el-icon { color: #cab5f1; font-size: 32px; }
.frame-illustration > span { position: absolute; inset: 8px -10px -9px 9px; z-index: -1; border: 1px solid #474359; border-radius: 10px; transform: rotate(15deg); }
.frame-illustration > i, .frame-illustration > b { position: absolute; width: 5px; height: 5px; border: 1px solid #bca9db; transform: rotate(45deg); }
.frame-illustration > i { left: -22px; top: 16px; }.frame-illustration > b { right: -27px; bottom: 7px; width: 8px; height: 8px; }
.empty-stage-tags { display: flex; justify-content: center; margin-top: 23px; }
.empty-stage-tags > span { padding: 4px 8px; border: 1px solid #34343f; border-radius: 4px; color: #9e9aad; font-size: 9px; }
.empty-stage-tags > span + span { margin-left: 7px; }
.stage-frame-label, .stage-loading { position: absolute; bottom: 12px; padding: 6px 8px; border-radius: 5px; background: #101218c9; color: #e2e2e7; font: 10px monospace; }
.stage-frame-label { left: 12px; }.stage-loading { right: 12px; }
.transport { min-height: 57px; }
.transport-buttons { display: flex; align-items: center; }
.transport-buttons button { width: 30px; height: 32px; padding: 4px; }
.transport-buttons button .el-icon { margin: 0; font-size: 14px; }
.transport-buttons .play-button { width: 36px; height: 36px; margin: 0 3px; border: 1px solid var(--line); background: var(--surface); }
.transport-buttons .play-button .el-icon { font-size: 22px; }
.timecode { margin-left: 10px; white-space: nowrap; font: 11px monospace; }.timecode > span { color: var(--muted); }
.loop-control { display: flex; align-items: center; margin-left: auto; color: var(--muted); font-size: 10px; white-space: nowrap; }
input[type=checkbox] { accent-color: var(--accent); }
.playback-rate { display: flex; align-items: center; margin-left: 12px; color: var(--muted); font-size: 10px; white-space: nowrap; }
.playback-rate input { width: 59px !important; margin: 0 5px 0 7px; padding: 5px !important; font: 11px monospace !important; }
.scrubber { display: block; width: 100%; height: 3px; margin: 1px 0 12px; accent-color: var(--accent); }
.preview-note { margin: 0 0 28px; font-size: 10px; }
.frame-inspector { margin: -12px 0 24px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
.inspector-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; }
.inspector-heading h3 { margin: 0 8px 0 0; font-size: 11px; font-weight: 500; }
.inspector-heading h3 > span { margin-left: 6px; color: var(--accent); font: 10px monospace; }
.frame-caption { display: -webkit-box; margin: 8px 0 0; overflow: hidden; color: var(--muted); font-size: 11px; line-height: 1.8; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.frame-inspector textarea { margin-top: 7px; }
.frame-hint { margin: 10px 0; color: var(--muted); font-size: 10px; line-height: 1.8; overflow-wrap: anywhere; }
.timeline-heading { justify-content: space-between; margin-bottom: 13px; }.timeline-heading h3 { margin: 0; font-size: 12px; font-weight: 500; }.timeline-heading h3 > span { margin-left: 12px; color: var(--muted); font: 9px monospace; }
.frame-timeline { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); margin: -4px; }.frame-tile { position: relative; display: grid; place-items: center; aspect-ratio: 1.25; margin: 4px; padding: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 5px; background: var(--bg-2); }
.frame-tile img { width: 100%; height: 100%; object-fit: cover; }.frame-tile .el-icon { margin: 0; color: var(--muted); font-size: 20px; }.frame-tile > span { position: absolute; right: 3px; bottom: 3px; padding: 2px 3px; border-radius: 3px; background: #15151ccc; color: #bfbcca; font: 8px monospace; }.frame-tile.active { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }.frame-tile.pending { opacity: .5; }
.timeline-empty { display: flex; }.timeline-empty > span { display: flex; flex: 1; align-items: flex-end; justify-content: center; min-height: 53px; padding-bottom: 8px; border: 1px dashed var(--line); border-radius: 5px; color: var(--muted); font: 9px monospace; }.timeline-empty > span + span { margin-left: 7px; }
.render-progress { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--line); }.render-progress > div:first-child { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: var(--muted); }
.status-badge { color: var(--accent); font-size: 11px; }.status-badge[data-status=failed] { color: var(--danger); }.status-badge[data-status=complete] { color: var(--ok); }
progress { display: block; appearance: none; width: 100%; height: 4px; margin-top: 13px; border: 0; border-radius: 2px; background: var(--line); }progress::-webkit-progress-bar { border-radius: 2px; background: var(--line); }progress::-webkit-progress-value { border-radius: 2px; background: var(--accent); }
.render-actions { flex-wrap: wrap; margin-top: 15px; }.render-actions > button { margin: 0 7px 7px 0; }.inline-error { margin: 12px 0; color: var(--danger); font-size: 11px; line-height: 1.8; overflow-wrap: anywhere; }
.delivery-card { padding: 20px 15px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-2); }.export-icon { color: var(--accent); font-size: 23px; }.delivery-card h3 { margin: 12px 0 9px; font-size: 14px; font-weight: 600; }.delivery-card > p { margin: 0; color: var(--muted); font-size: 10px; line-height: 1.9; }.export-spec { margin: 22px 0; }.export-spec > span { display: flex; justify-content: space-between; margin-top: 11px; color: var(--muted); font-size: 10px; }.export-spec strong { margin-left: 10px; color: var(--ink); font: 10px monospace; }.delivery-card > button { width: 100%; }.delivery-card > button + button { margin-top: 8px; }.download-originals { font-size: 10px; }
.encoder-ready { display: flex; align-items: center; margin: 11px 0 28px; color: var(--ok); font-size: 10px; }.encoder-ready .el-icon { margin-right: 5px; }.encoder-warning { margin: 11px 0 28px; color: var(--warn); font-size: 10px; line-height: 1.8; overflow-wrap: anywhere; }
.history-heading { justify-content: space-between; padding-top: 24px; border-top: 1px solid var(--line); }.history-heading h3 { margin: 0; font-size: 12px; font-weight: 500; }.history-heading > span { color: var(--muted); font: 10px monospace; }.muted-copy { margin-top: 16px; color: var(--muted); font-size: 10px; line-height: 1.8; }
.project-history { margin-top: 14px; max-height: 320px; overflow: auto; }.project-history > button { display: flex; width: 100%; padding: 10px 7px; text-align: left; }.project-history > button + button { margin-top: 5px; }.project-history > button.active { border-color: var(--line); background: var(--surface); }.history-symbol { display: grid; place-items: center; flex-shrink: 0; width: 29px; height: 32px; margin-right: 9px; border: 1px solid var(--line); border-radius: 5px; color: var(--muted); }.history-symbol .el-icon { margin: 0; font-size: 15px; }.project-history button > span:nth-child(2) { min-width: 0; flex: 1; }.project-history strong { display: block; overflow: hidden; font-size: 11px; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }.project-history small { display: block; margin-top: 5px; color: var(--muted); font: 9px monospace; }.project-history i { width: 5px; height: 5px; margin-left: 7px; border-radius: 50%; background: var(--muted); }.project-history i[data-status=complete] { background: var(--ok); }.project-history i[data-status=failed] { background: var(--danger); }.project-history i[data-status=generating], .project-history i[data-status=planning] { background: var(--accent); }
.studio-footnote { margin-top: 34px; color: var(--muted); }.studio-footnote > span { font-size: 11px; }.studio-footnote > p { margin-top: 8px; font-size: 10px; line-height: 1.9; }
.notice { display: flex; align-items: center; justify-content: space-between; margin-top: 18px; padding: 11px 14px; border: 1px solid color-mix(in srgb, var(--danger) 40%, var(--line)); border-radius: 7px; background: color-mix(in srgb, var(--danger) 7%, var(--surface)); color: var(--danger); font-size: 12px; }.notice button { flex-shrink: 0; margin-left: 15px; }
.connection-panel { margin-top: 20px; padding: 20px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-2); }.connection-heading { justify-content: space-between; }.connection-heading h2 { margin: 0; font-size: 14px; }.connection-heading p { margin: 7px 0 0; }.connection-columns { display: flex; margin-top: 20px; }.connection-columns fieldset { width: 50%; min-width: 0; margin: 0; padding: 0; border: 0; }.connection-columns fieldset + fieldset { margin-left: 28px; }.connection-columns legend { font-size: 12px; }.connection-columns legend > button { margin-left: 10px; }.connection-panel label input, .storyboard-editor label input, .storyboard-editor label textarea { margin-top: 7px; }
.storyboard-editor { margin-top: 22px; padding: 18px; border: 1px solid var(--line); border-radius: 9px; background: var(--bg-2); }.editor-heading { justify-content: space-between; }.editor-heading h3 { margin: 0; font-size: 13px; }.storyboard-editor textarea[readonly], .storyboard-editor input[readonly] { color: var(--muted); }
@media (min-width: 1600px) { .anime-studio { padding-right: 45px; padding-left: 45px; }.studio-workspace { grid-template-columns: 320px minmax(300px, 1fr) 275px; }.preview-panel { padding-right: 36px; padding-left: 36px; }.preview-stage { max-height: 60vh; }.story-input { min-height: 210px; } }
@media (max-width: 1200px) { .anime-studio { padding: 22px 20px 35px; }.studio-workspace { grid-template-columns: 250px minmax(270px, 1fr); }.director-panel { padding-right: 18px; }.preview-panel { padding: 0 0 0 20px; }.delivery-panel { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; margin-top: 28px; padding: 24px 0 0; border-left: 0; border-top: 1px solid var(--line); }.delivery-panel > .panel-heading { grid-column: 1 / -1; }.delivery-card { grid-column: 1; grid-row: span 5; margin-right: 24px; }.history-heading { padding-top: 0; border-top: 0; }.encoder-ready, .encoder-warning { margin-top: 18px; }.studio-footnote { display: none; }h1 > span { display: none; }.loop-control { display: none; }.playback-rate { margin-left: auto; } }
@media (max-width: 760px) { .anime-studio { padding: 18px 14px 30px; }.studio-header { align-items: flex-start; padding-bottom: 18px; }.studio-symbol { width: 37px; height: 40px; margin-right: 9px; font-size: 21px; }h1 { font-size: 17px; }.eyebrow { font-size: 8px; letter-spacing: 1.7px; }.header-actions { align-items: flex-end; flex-direction: column; }.header-actions > button { padding: 6px 8px; font-size: 10px; }.header-actions > button + button { margin: 5px 0 0; }.studio-workspace { display: block; padding-top: 21px; }.director-panel { padding: 0 0 22px; border: 0; border-bottom: 1px solid var(--line); }.story-input { min-height: 120px; }.preview-panel { margin-top: 23px; padding: 0; }.panel-heading { margin-bottom: 17px; }.delivery-panel { display: block; }.delivery-card { margin-right: 0; }.history-heading { margin-top: 24px; }.connection-columns { display: block; }.connection-columns fieldset { width: 100%; }.connection-columns fieldset + fieldset { margin: 22px 0 0; }.connection-panel { padding: 15px; }.transport-buttons button { width: 27px; }.timecode { margin-left: 5px; font-size: 9px; }.playback-rate { font-size: 9px; }.playback-rate input { width: 49px !important; margin-left: 4px; }.empty-stage > p { margin-top: 14px; font-size: 12px; }.empty-stage > span { font-size: 9px; }.frame-illustration { width: 70px; height: 48px; }.empty-stage-tags { margin-top: 14px; }.empty-stage-tags > span { font-size: 8px; padding: 3px 5px; }.notice { line-height: 1.7; }.timeline-heading h3 > span { margin-left: 7px; font-size: 8px; }.timeline-heading .text-button { font-size: 10px; }.preview-note { font-size: 9px; } }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }
@media (max-width: 760px) {
  .studio-header { flex-wrap: wrap; }
  .studio-brand { width: 100%; }
  .header-actions { width: 100%; flex-direction: row; align-items: center; justify-content: flex-end; margin-top: 14px; }
  .header-actions > button + button, .header-actions > input + button { margin: 0 0 0 8px; }
  .context-panel { padding: 12px; }.context-panel > img { width: 64px; height: 64px; margin-right: 10px; }.context-panel h2 { font-size: 12px; }.context-panel p { font-size: 10px; }
}
</style>
