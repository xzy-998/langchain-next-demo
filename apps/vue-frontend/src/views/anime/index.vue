<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { ArrowLeft, ArrowRight, Check, Download, Film, MagicStick, Plus, Refresh, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { useFramePlayer } from "./use-frame-player";

type Frame = { index: number; prompt: string };
// 状态与后端协议一致：分镜中、待生成、生图中、暂停、失败、图片齐全、导出中。
type Status = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
type Project = { id: string; title: string; prompt: string; style: string; frameCount: number; fps: number; size: string; status: Status; completedFrames: number; consistency: string; frames: Frame[]; error: string; videoReady: boolean; video?: { fps: number; duration: number; frameCount: number }; createdAt: string; imageModel?: string; imageBaseUrl?: string };
type ProjectSummary = Omit<Project, "frames" | "consistency">;
const statusLabels: Record<Status, string> = { planning: "正在编写分镜", ready: "分镜已就绪", generating: "正在生成原画", paused: "已暂停", failed: "需要处理", complete: "原画已完成", exporting: "正在导出 MP4" };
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
const { currentFrame, playing, loading, previewError, loop, toggle, seek, stop } = useFramePlayer(canvas, projectId, completedCount, previewFps, frameUrl);

// 所有动漫请求使用同一后端入口；错误信息沿用服务端统一格式。
async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase}/api/anime/${path}`, { method, signal: requests.signal,
    headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.message || `请求失败：${response.status}`);
  return data as T;
}

// 统一构造唯一原图地址，可由浏览器缓存复用。
function frameUrl(index: number) { return `${apiBase}/api/anime/projects/${projectId.value}/frames/${index}`; }

// 更新选中任务，并同步历史摘要；只有任务切换时重置预览参数。
function applyProject(value: Project) {
  if (project.value?.id !== value.id) { stop(); previewFps.value = value.fps; timelinePage.value = 0; storyboardOpen.value = value.status === "ready"; }
  project.value = value;
  const { frames, consistency, ...summary } = value;
  projects.value = [summary, ...projects.value.filter((item) => item.id !== value.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  try { localStorage.setItem("anime-active-project", value.id); } catch { /* 存储不可用不影响当前制作。 */ }
  schedulePoll();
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
  const version = ++selectedVersion;
  clearTimeout(pollTimer); stop(); error.value = ""; busy.value = true;
  try { const value = await request<Project>(`projects/${id}`); if (!disposed && version === selectedVersion) applyProject(value); }
  catch (cause) { if (!disposed && version === selectedVersion) error.value = cause instanceof Error ? cause.message : "任务读取失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 创建新片段，生成分镜前检查文字模型配置。
async function createProject() {
  if (!form.value.prompt.trim()) { error.value = "请先描述你想制作的动漫画面"; return; }
  if (!planner.value.baseUrl.trim() || !planner.value.apiKey.trim() || !planner.value.model.trim()) { configOpen.value = true; error.value = "请先填写分镜文字模型的接口地址、模型名和 API Key"; return; }
  const version = ++selectedVersion;
  busy.value = true; error.value = "";
  try { const value = await request<Project>("projects", "POST", { ...form.value, planner: planner.value }); if (!disposed && version === selectedVersion) applyProject(value); }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "创建失败"; }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 任务操作串行执行，等待服务端响应后再恢复进度轮询。
async function runAction(action: "generate" | "pause" | "export") {
  if (!project.value || busy.value) return;
  if (action === "generate" && (!imageConfig.value.apiKey.trim() || !imageConfig.value.model.trim() || !imageConfig.value.baseUrl.trim())) { configOpen.value = true; error.value = "请先填写图片模型的接口地址、模型名和 API Key"; return; }
  const id = project.value.id;
  const version = ++selectedVersion;
  clearTimeout(pollTimer); busy.value = true; error.value = "";
  try {
    const body = action === "generate" ? imageConfig.value : action === "export" ? { fps: previewFps.value } : undefined;
    // 首次生图前保存屏幕上的分镜，避免编辑内容未点击保存时使用旧提示词。
    if (action === "generate" && !project.value.completedFrames) {
      await request<Project>(`projects/${id}/storyboard`, "PATCH", { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames });
    }
    const value = await request<Project>(`projects/${id}/${action}`, "POST", body);
    if (!disposed && version === selectedVersion) applyProject(value);
  } catch (cause) { if (!disposed) { error.value = cause instanceof Error ? cause.message : "操作失败"; schedulePoll(); } }
  finally { if (version === selectedVersion) busy.value = false; }
}

// 保存完整分镜，生成图片之后禁止更改参考序列。
async function saveStoryboard() {
  if (!project.value || busy.value) return;
  busy.value = true; error.value = "";
  try { applyProject(await request<Project>(`projects/${project.value.id}/storyboard`, "PATCH", { title: project.value.title, consistency: project.value.consistency, frames: project.value.frames })); }
  catch (cause) { error.value = cause instanceof Error ? cause.message : "分镜保存失败"; }
  finally { busy.value = false; }
}

// 明确复制已配置的文字服务，不隐式猜测图片模型或切换备用接口。
function reusePlanner() { imageConfig.value.baseUrl = planner.value.baseUrl; imageConfig.value.apiKey = planner.value.apiKey; }

// 使用当前全局文字模型配置填充分镜连接，不修改全局设置。
function reuseChat() { planner.value = { baseUrl: chat.baseUrl, apiKey: chat.apiKey, model: chat.model }; }

// 清空当前视图并保留历史任务及新建参数。
function newProject() { selectedVersion++; clearTimeout(pollTimer); stop(); project.value = null; error.value = ""; storyboardOpen.value = false; }

// 下载使用 fetch 检查错误；临时 Blob 地址在点击完成后释放。
async function download(kind: "film.mp4" | "originals.zip" | "storyboard.json") {
  if (!project.value) return;
  exportingOriginals.value = true; error.value = "";
  try {
    const response = await fetch(`${apiBase}/api/anime/projects/${project.value.id}/${kind}`, { signal: requests.signal });
    if (!response.ok) { const data = await response.json(); throw new Error(data.error || "下载失败"); }
    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = kind; anchor.click();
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
      <div class="header-actions"><button type="button" class="quiet-button" @click="configOpen = !configOpen">模型连接<span class="connection-dot" :class="{ connected: imageConfig.apiKey && planner.apiKey }" /></button><button type="button" class="soft-button" :disabled="busy" @click="newProject"><el-icon><Plus /></el-icon>新片段</button></div>
    </header>
    <div v-if="error" class="notice error-notice" role="alert">{{ error }}<button v-if="project" type="button" @click="selectProject(project.id)">刷新任务</button></div>

    <!-- 明确区分分镜模型与图片模型，密钥只留在当前页面内存 -->
    <section v-if="configOpen" class="connection-panel" aria-label="模型连接配置">
      <div class="connection-heading"><div><h2>连接你的创作模型</h2><p>文字模型负责分镜，图片模型负责逐帧绘制。API Key 仅供本次会话使用。</p></div><button type="button" class="quiet-button" @click="configOpen = false">收起</button></div>
      <div class="connection-columns">
        <fieldset><legend>01 / 分镜文字模型 <button type="button" class="text-button" @click="reuseChat">使用已有配置</button></legend><label>API 地址<input v-model="planner.baseUrl" placeholder="https://api.openai.com/v1" type="url" /></label><label>模型名称<input v-model="planner.model" placeholder="填写支持 JSON 输出的文字模型" /></label><label>API Key<input v-model="planner.apiKey" type="password" autocomplete="off" placeholder="sk-…" /></label></fieldset>
        <fieldset><legend>02 / 连续图片模型 <button type="button" class="text-button" @click="reusePlanner">复制分镜连接</button></legend><label>API 地址<input v-model="imageConfig.baseUrl" type="url" /></label><label>模型名称<input v-model="imageConfig.model" placeholder="gpt-image-2" /></label><label>API Key<input v-model="imageConfig.apiKey" type="password" autocomplete="off" placeholder="sk-…" /></label><p>须支持 Images 生成、多参考图编辑、PNG Base64 返回及所选尺寸。自定义 16:9 尺寸需要模型支持。</p></fieldset>
      </div>
    </section>

    <div class="studio-workspace">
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
      <main class="preview-panel">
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
        <p class="preview-note">预览受屏幕刷新率与图片解码速度影响；MP4 按设定帧率输出。循环仅用于预览。</p>
        <div class="timeline-heading"><h3>原画时间轴<span>{{ project?.frameCount || 0 }} FRAMES</span></h3><div><button type="button" class="text-button" :disabled="timelinePage === 0" aria-label="上一组原画" @click="timelinePage--">上一组</button><button type="button" class="text-button" :disabled="!project || (timelinePage + 1) * 24 >= project.frameCount" aria-label="下一组原画" @click="timelinePage++">下一组</button></div></div>
        <div v-if="visibleFrames.length" class="frame-timeline"><button v-for="frame in visibleFrames" :key="frame.index" type="button" class="frame-tile" :class="{ active: frame.index === currentFrame, pending: frame.index > completedCount }" :disabled="frame.index > completedCount" :aria-label="`查看第 ${frame.index} 帧`" @click="seek(frame.index)"><img v-if="frame.index <= completedCount" :src="frameUrl(frame.index)" :alt="`第 ${frame.index} 帧`" loading="lazy" /><el-icon v-else><Film /></el-icon><span>{{ String(frame.index).padStart(3, '0') }}</span></button></div>
        <div v-else class="timeline-empty"><span v-for="index in 8" :key="index">{{ String(index).padStart(3, '0') }}</span></div>
        <section v-if="project" class="render-progress"><div><span class="status-badge" :data-status="project.status">{{ statusLabels[project.status] }}</span><span>{{ completedCount }} / {{ project.frameCount }} 原画 · {{ progress }}%</span></div><progress :value="completedCount" :max="project.frameCount" aria-label="原画生成进度" /><p v-if="project.error" class="inline-error" role="alert">{{ project.error }}</p><div class="render-actions"><button v-if="running" type="button" class="soft-button" :disabled="busy" @click="runAction('pause')"><el-icon><VideoPause /></el-icon>暂停任务</button><button v-if="canGenerate" type="button" class="primary-button" :disabled="busy" @click="runAction('generate')"><el-icon><MagicStick /></el-icon>{{ completedCount ? '继续生成缺失帧' : '开始逐帧生图' }}</button><button v-if="project.frames.length" type="button" class="quiet-button" @click="storyboardOpen = !storyboardOpen">{{ storyboardOpen ? '收起分镜' : '检查 / 编辑分镜' }}</button><button type="button" class="quiet-button" :disabled="busy" @click="selectProject(project.id)"><el-icon><Refresh /></el-icon>刷新</button></div></section>
        <section v-if="project && storyboardOpen" class="storyboard-editor"><div class="editor-heading"><h3>分镜与角色一致性</h3><button v-if="!completedCount" type="button" class="soft-button" :disabled="running || busy" @click="saveStoryboard">保存分镜</button></div><label>片段标题<input v-model="project.title" :readonly="Boolean(completedCount) || running" /></label><label>所有帧共同遵循的视觉设定<textarea v-model="project.consistency" rows="3" :readonly="Boolean(completedCount) || running" /></label><p>每组显示 24 帧；使用时间轴的上一组 / 下一组查看。修改后先保存，再生成。</p><label v-for="frame in visibleFrames" :key="frame.index">FRAME {{ String(frame.index).padStart(4, '0') }} · {{ ((frame.index - 1) / project.fps).toFixed(3) }} 秒<textarea v-model="frame.prompt" rows="3" :readonly="Boolean(completedCount) || running" /></label></section>
      </main>

      <!-- 右侧交付状态与可恢复的制作历史 -->
      <aside class="delivery-panel"><div class="panel-heading"><span class="step-number">03</span><h2>完成你的作品</h2></div><div class="delivery-card"><span class="export-icon"><el-icon><Download /></el-icon></span><h3>从原画到影片</h3><p>独立 PNG 原图按时间顺序合成。<br />保留你的每一帧创作。</p><div class="export-spec"><span>编码格式<strong>H.264 / MP4</strong></span><span>导出帧率<strong>{{ previewFps }} fps</strong></span><span>实际时长<strong>{{ project ? (project.frameCount / previewFps).toFixed(2) : '—' }} 秒</strong></span></div><button type="button" class="primary-button" :disabled="!canExport || busy || !Number.isInteger(previewFps) || previewFps < 1 || previewFps > 240" @click="runAction('export')"><el-icon><Film /></el-icon>{{ project?.status === 'exporting' ? '正在编码与校验…' : '合成 MP4' }}</button><button v-if="project?.videoReady" type="button" class="soft-button" :disabled="exportingOriginals" @click="download('film.mp4')"><el-icon><Download /></el-icon>下载影片 · {{ project.video?.fps }} fps</button><button type="button" class="quiet-button download-originals" :disabled="!completedCount || exportingOriginals" @click="download('originals.zip')">{{ exportingOriginals ? '正在准备下载…' : '下载原图与分镜 ZIP' }}</button><button v-if="project?.frames.length" type="button" class="text-button" :disabled="exportingOriginals" @click="download('storyboard.json')">下载 storyboard.json</button></div><p v-if="capabilities && !capabilities.ffmpeg" class="encoder-warning">未检测到 FFmpeg，暂不能导出视频。可先制作、预览和下载原图；安装后设置 ANIME_FFMPEG_PATH 并重启后端。</p><p v-else-if="capabilities?.ffmpeg" class="encoder-ready"><el-icon><Check /></el-icon>编码器已就绪</p><div class="history-heading"><h3>制作记录</h3><span>{{ projects.length }}</span></div><p v-if="historyLoading" class="muted-copy">正在读取任务…</p><p v-else-if="!projects.length" class="muted-copy">你的故事，将从这里留下记录。</p><div class="project-history"><button v-for="item in projects" :key="item.id" type="button" :class="{ active: item.id === project?.id }" :disabled="busy" @click="selectProject(item.id)"><span class="history-symbol"><el-icon><Film /></el-icon></span><span><strong>{{ item.title }}</strong><small>{{ item.completedFrames }}/{{ item.frameCount }} 帧 · {{ item.fps }} fps</small></span><i :data-status="item.status" :title="statusLabels[item.status]" /></button></div><div class="studio-footnote"><span>一帧画面，一个瞬间。</span><p>已完成的内容保存在服务端。<br />关闭页面后可从制作记录继续查看。</p></div></aside>
    </div>
  </section>
</template>

<style scoped>
.anime-studio { --studio-accent: var(--accent); height: 100%; overflow: auto; padding: 28px 30px 40px; background: var(--bg); color: var(--ink); }
.studio-header, .studio-brand, .header-actions, .panel-heading, .connection-heading, .timeline-heading, .transport, .render-actions, .editor-heading, .history-heading { display: flex; align-items: center; }
.studio-header { justify-content: space-between; padding-bottom: 26px; border-bottom: 1px solid var(--line); }
.studio-brand { min-width: 0; }
.studio-symbol { display: grid; place-items: center; width: 48px; height: 48px; margin-right: 15px; border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line)); border-radius: 14px; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); color: var(--accent); font-size: 26px; }
.eyebrow { margin: 0 0 6px; color: var(--muted); font-size: 10px; font-weight: 700; letter-spacing: 2.4px; }
h1 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -.6px; }
h1 > span { margin-left: 17px; color: var(--muted); font-size: 12px; font-weight: 400; letter-spacing: 0; }
.header-actions > button + button { margin-left: 12px; }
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
</style>
