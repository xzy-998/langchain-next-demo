<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useEditPlayer } from "../use-edit-player";
import { outputFrames, parseSrt, subtitlesToSrt, transitionFrames as transitionFrameCount, type AudioClip, type AudioRole, type ClipKeyframe, type EditBackground, type EditClip, type EditDraft, type EditFormat, type EditPreset, type EditSummary, type InterpolationMode, type MediaAsset, type Motion, type Subtitle, type SubtitleFont, type TitleTemplate, type VideoEdit } from "../video-edit-types";
import type { ProjectSummary } from "../anime-types";

const props = defineProps<{ projects: ProjectSummary[]; apiBase: string; active: boolean; initialSourceId: string; sourceSequence: number; canEncode: boolean }>();
const emit = defineEmits<{ busy: [value: boolean]; openSource: [id: string] }>();
// 服务端回写会调整字段顺序，比较草稿时按键名排序生成稳定签名，避免误判为未保存更改。
function draftSignature(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => draftSignature(item ?? null)).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().filter((key) => record[key] !== undefined).map((key) => `${JSON.stringify(key)}:${draftSignature(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}
const draft = ref<EditDraft>({ title: "新的剪辑作品", fps: 24, size: "1536x864", clips: [], audio: [], subtitles: [] });
const assets = ref<MediaAsset[]>([]);
const mediaTab = ref<"video" | "audio" | "subtitles">("video");
const uploadInput = ref<HTMLInputElement | null>(null);
const subtitleInput = ref<HTMLInputElement | null>(null);
const uploadKind = ref<"video" | "audio">("video");
const uploadProgress = ref(-1);
const selectedAudioId = ref("");
const selectedSubtitleId = ref("");
const ttsOpen = ref(false);
const ttsText = ref("");
const ttsVoice = ref("");
const ttsRate = ref(0);
const ttsVoices = ref<string[]>([]);
const ttsEngine = ref("");
const ttsLoaded = ref(false);
const ttsBusy = ref(false);
const variantSizes = ["1536x864", "864x1536", "1024x1024", "1536x1024"];
const interpolationOptions: Array<{ value: "" | InterpolationMode; label: string }> = [{ value: "", label: "常规抽帧" }, { value: "blend", label: "补帧 · 帧混合" }, { value: "motion", label: "补帧 · 光流运动" }];
const screen = ref<HTMLDivElement | null>(null);
const screenHeight = ref(300);
const record = ref<VideoEdit | null>(null);
const summaries = ref<EditSummary[]>([]);
const baseRevision = ref(0);
const savedJson = ref(draftSignature(draft.value));
const busy = ref(false);
const initializing = ref(true);
const workspaceReady = ref(false);
const error = ref("");
const notice = ref("");
const conflict = ref(false);
const reloadPending = ref(false);
const search = ref("");
const selectedId = ref("");
const undoStack = ref<EditDraft[]>([]);
const redoStack = ref<EditDraft[]>([]);
const canvas = ref<HTMLCanvasElement | null>(null);
const timeline = ref<HTMLDivElement | null>(null);
const zoom = ref(100);
const previewRevision = ref(0);
const workspaces = ref<Record<string, { revision: number; draft: EditDraft }>>({});
const requests = new AbortController();
let pollTimer: ReturnType<typeof setTimeout> | undefined;
let disposed = false;
let hydrating = false;
let pendingSource = props.initialSourceId;
let pointerCleanup: (() => void) | undefined;
let dragging = false;
let statusVersion = 0;
let upload: XMLHttpRequest | undefined;
let screenObserver: ResizeObserver | undefined;

// 只有原画齐全且空闲的片段可加入素材轨，不要求先导出单段视频。
const sources = computed(() => props.projects.filter((item) => item.completedFrames === item.frameCount && item.completedFrames > 0 && !["planning", "generating", "exporting"].includes(item.status)));
// 搜索仅过滤当前素材列表，不重复请求服务器。
const visibleSources = computed(() => sources.value.filter((item) => item.title.toLowerCase().includes(search.value.toLowerCase())));
// 视频和音乐共用一处素材请求，切换页签只过滤已加载的明确类型。
const visibleAssets = computed(() => assets.value.filter((item) => item.kind === (mediaTab.value === "audio" ? "audio" : "video") && item.name.toLowerCase().includes(search.value.toLowerCase())));
// 用连续输出帧定位所有片段，入场叠化与前一段重叠相应帧数，避免浮点时间累加造成切点漂移。
const segments = computed(() => {
  const result: { clip: EditClip; offset: number; length: number; transitionFrames: number }[] = [];
  let cursor = 0;
  for (const [index, clip] of draft.value.clips.entries()) {
    const length = outputFrames(clip, draft.value.fps);
    const overlap = transitionFrameCount(clip, draft.value.fps, index > 0 ? result[index - 1].length : undefined);
    const offset = index === 0 ? 0 : cursor - overlap;
    result.push({ clip, offset, length, transitionFrames: overlap });
    cursor = offset + length;
  }
  return result;
});
// 总帧数决定预览、标尺、播放头与导出时长，叠化区间只计算一次。
const frameCount = computed(() => { const last = segments.value[segments.value.length - 1]; return last ? last.offset + last.length : 0; });
// 配乐轨随草稿进入专用播放器，修改会同步暂停旧音轨并重置预览。
const playbackAudio = computed(() => draft.value.audio);
// 播放器只读取草稿输出帧率，改变后停止旧时间基准。
const fps = computed(() => draft.value.fps);
// 模糊填充开关进入播放器，预览与实际导出的背景处理保持一致。
const draftBackground = computed<EditBackground>(() => draft.value.background === "blur" ? "blur" : "black");
// 预览画布直接采用输出像素尺寸，画幅切换后重新合成画面。
const outputDimensions = computed(() => { const [width, height] = draft.value.size.split("x").map(Number); return { width: width || 1536, height: height || 864 }; });
const { currentFrame, playing, loading, previewError, loop, toggle, seek, stop } = useEditPlayer(canvas, frameCount, fps, segments, assets, playbackAudio, sourceUrl, mediaUrl, previewRevision, draftBackground, outputDimensions);
// 编辑状态与最近成功保存的内容比较，撤销到保存点时自动恢复已保存提示。
const dirty = computed(() => draftSignature(draft.value) !== savedJson.value);
// 导出期间锁定当前时间线，仍可切换至其他草稿。
const exporting = computed(() => record.value?.status === "exporting");
// 保存、切换和导出发起时统一禁用修改入口。
const locked = computed(() => busy.value || initializing.value || !workspaceReady.value || exporting.value);
// 属性区仅编辑明确选中的当前片段。
const selected = computed(() => draft.value.clips.find((clip) => clip.id === selectedId.value));
// 明确区分工坊摘要与导入视频元数据，不虚构丢失素材的标题和帧数。
const selectedSource = computed(() => {
  if (selected.value?.mediaId) { const source = assets.value.find((item) => item.id === selected.value?.mediaId); return source?.kind === "video" ? { title: source.name, frameCount: source.frameCount!, hasAudio: source.hasAudio } : undefined; }
  const source = props.projects.find((item) => item.id === selected.value?.projectId); return source ? { title: source.title, frameCount: source.frameCount, hasAudio: false } : undefined;
});
// 配乐和字幕各自有独立选择，主片段选择不会串改其他轨道。
const selectedAudio = computed(() => draft.value.audio.find((item) => item.id === selectedAudioId.value));
// 属性区只读取当前字幕编号对应的文字与样式。
const selectedSubtitle = computed(() => draft.value.subtitles.find((item) => item.id === selectedSubtitleId.value));
// 多条字幕按轨道顺序同时显示，高编号轨道绘制在上层。
const activeSubtitles = computed(() => draft.value.subtitles.filter((item) => (currentFrame.value - 1) / draft.value.fps >= item.startTime && (currentFrame.value - 1) / draft.value.fps < item.endTime).sort((a, b) => (a.track ?? 0) - (b.track ?? 0)));
// 字幕字号按实际预览画面的高度缩放，支持中文、换行的纯文本、字体、粗体和描边开关。
const subtitleFontFamilies: Record<SubtitleFont, string> = { hei: '"Microsoft YaHei", "PingFang SC", sans-serif', song: 'SimSun, "Songti SC", serif', kai: 'KaiTi, "Kaiti SC", serif' };
// 每条字幕按自身位置或标题模板计算位置，与导出 drawtext 的坐标规则保持一致。
function subtitleStyleFor(caption: Subtitle) {
  const lower = caption.template === "lower-third";
  const title = caption.template === "title";
  const top = title ? "10%" : caption.position === "top" ? "10%" : caption.position === "center" ? "50%" : "auto";
  const bottom = lower ? "16%" : !title && caption.position === "bottom" ? "10%" : "auto";
  return { fontSize: `${screenHeight.value * caption.fontSize / 100}px`, color: caption.color, background: caption.background ? "#0009" : "transparent", fontFamily: subtitleFontFamilies[caption.font || "hei"], fontWeight: caption.fontWeight === "bold" ? 700 : 400, fontStyle: caption.template === "quote" ? "italic" : "normal", textAlign: lower ? "left" as const : "center" as const, textShadow: caption.outline === false ? "none" : "1px 0 1px #000, -1px 0 1px #000, 0 1px 1px #000, 0 -1px 1px #000", left: lower ? "6%" : "50%", top, bottom, transform: lower ? "none" : caption.position === "center" && !title ? "translate(-50%, -50%)" : "translateX(-50%)" };
}
// 固定画幅预览使用黑底留边，与导出按比例缩放后的画面一致。
const previewStyle = computed(() => {
  const [width, height] = draft.value.size.split("x").map(Number);
  return { aspectRatio: `${width} / ${height}`, width: `min(100%, calc(var(--preview-height) * ${width / height}))` };
});
// 时长按最终编码帧数显示，变速和拆分后即时更新。
const duration = computed(() => frameCount.value / draft.value.fps);
// 标尺最多显示约八十个刻度，长作品不会创建大量 DOM。
const ruler = computed(() => { const step = Math.max(1, Math.ceil(duration.value / 80)); return Array.from({ length: Math.ceil(duration.value / step) + 1 }, (_, index) => index * step); });
// 短片段保留空白操作区域，所有片段的可视宽度仍严格按真实时长计算。
const trackWidth = computed(() => Math.max(650, duration.value * zoom.value + 80));
// 当前导出是否仍对应屏幕上的时间线。
const currentExport = computed(() => Boolean(record.value?.video && !dirty.value && !conflict.value && record.value.exportedRevision === baseRevision.value));
// 主轨缩短后立即标出越界配乐或字幕，保留用户内容并提供定位入口。
const outOfRange = computed(() => [
  ...draft.value.audio.filter((item) => item.startTime + item.duration > duration.value + 0.001).map((item) => ({ id: item.id, kind: "audio" as const, label: `配乐「${assets.value.find((asset) => asset.id === item.mediaId)?.name || ""}」超出影片范围` })),
  ...draft.value.subtitles.filter((item) => item.endTime > duration.value + 0.001).map((item) => ({ id: item.id, kind: "subtitle" as const, label: `字幕「${item.text.slice(0, 18)}」超出影片范围` })),
]);

// 服务端错误沿用工坊协议，组件所有请求在退出页面时中止。
async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${props.apiBase}/api/anime/${path}`, { method, signal: requests.signal,
    headers: body === undefined ? {} : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.message || `请求失败：${response.status}`);
  return data as T;
}

// 显式复制业务字段，避免 structuredClone 直接处理 Vue Proxy。
function cloneClip(clip: EditClip): EditClip {
  return { ...clip, ...(clip.color ? { color: { ...clip.color } } : {}), ...(clip.keyframes ? { keyframes: clip.keyframes.map((item) => ({ ...item })) } : {}) };
}
function copyDraft(value = draft.value): EditDraft {
  return { title: value.title, fps: value.fps, size: value.size, clips: value.clips.map(cloneClip), audio: (value.audio || []).map((item) => ({ ...item })), subtitles: (value.subtitles || []).map((item) => ({ ...item })),
    ...(value.crf !== undefined ? { crf: value.crf } : {}), ...(value.preset !== undefined ? { preset: value.preset } : {}), ...(value.format !== undefined ? { format: value.format } : {}),
    ...(value.normalizeAudio ? { normalizeAudio: true } : {}), ...(value.ducking ? { ducking: true } : {}),
    ...(value.background && value.background !== "black" ? { background: value.background } : {}), ...(value.variants?.length ? { variants: [...value.variants] } : {}) };
}

// 配乐波形按素材编号缓存后端解码的峰值，失败或无音轨时不显示波形。
const waveforms = ref<Record<string, number[]>>({});
async function loadWaveform(mediaId: string) {
  if (!mediaId || waveforms.value[mediaId]) return;
  try {
    const value = await request<{ peaks: number[] }>(`media/${mediaId}/waveform`);
    if (!disposed && Array.isArray(value.peaks)) waveforms.value = { ...waveforms.value, [mediaId]: value.peaks };
  } catch { /* 波形仅作辅助显示，读取失败不影响配乐编辑。 */ }
}
// 把源区间峰值映射为 100×100 视图框内的竖线路径，循环配乐显示完整选取区间。
function waveformPath(track: AudioClip) {
  const peaks = waveforms.value[track.mediaId]; if (!peaks?.length) return "";
  const asset = assets.value.find((item) => item.id === track.mediaId); const total = asset?.duration || 1;
  const from = Math.max(0, Math.min(peaks.length - 1, Math.floor(track.sourceStart / total * peaks.length)));
  const to = Math.max(from + 1, Math.min(peaks.length, Math.ceil(track.sourceEnd / total * peaks.length)));
  const slice = peaks.slice(from, to); if (!slice.length) return "";
  const step = slice.length > 1 ? 100 / (slice.length - 1) : 0;
  return slice.map((peak, index) => { const x = (index * step).toFixed(2); const amplitude = Math.max(0.01, peak) * 46; return `M${x} ${(50 - amplitude).toFixed(1)}V${(50 + amplitude).toFixed(1)}`; }).join("");
}

// 帧地址包含源项目修改时间，重绘后不沿用旧图片缓存。
function sourceUrl(id: string, index: number) {
  const source = props.projects.find((item) => item.id === id);
  return `${props.apiBase}/api/anime/projects/${id}/frames/${index}?v=${encodeURIComponent(source?.updatedAt || "")}`;
}

// 构造不可变服务端素材地址，视频与音频均支持按范围定位。
function mediaUrl(id: string) { return `${props.apiBase}/api/anime/media/${id}/content`; }

// 本地视频使用实际封面，原画片段仍使用保存的起始原画。
function clipCover(clip: EditClip) { return clip.mediaId ? `${props.apiBase}/api/anime/media/${clip.mediaId}/thumbnail.png` : sourceUrl(clip.projectId!, clip.startFrame); }

// 明确区分两种素材来源，不猜测其他来源字段。
function clipTitle(clip: EditClip) { return clip.mediaId ? assets.value.find((item) => item.id === clip.mediaId)?.name : props.projects.find((item) => item.id === clip.projectId)?.title; }

// 上传文件由用户明确选择，转码结束后才加入素材库，失败不创建假素材。
function chooseUpload(kind: "video" | "audio") { if (locked.value || !props.canEncode) return; uploadKind.value = kind; uploadInput.value?.click(); }

// 上传字节进度与服务端转码阶段分别显示，取消会断开连接并停止后端转码。
async function importMedia(event: Event) {
  const input = event.target as HTMLInputElement; const file = input.files?.[0]; input.value = "";
  if (!file || locked.value) return;
  if (!file.size || file.size > 512 * 1024 * 1024) { error.value = "单个素材须大于 0 且不超过 512 MB"; return; }
  const kind = uploadKind.value; busy.value = true; stop(); statusVersion++; error.value = ""; uploadProgress.value = 0;
  try {
    const asset = await new Promise<MediaAsset>((resolve, reject) => {
      const xhr = new XMLHttpRequest(); upload = xhr; xhr.open("POST", `${props.apiBase}/api/anime/media/${kind}?name=${encodeURIComponent(file.name)}`);
      // 仅显示浏览器实际发送的字节比例，不虚构转码百分比。
      xhr.upload.onprogress = (progress) => { if (progress.lengthComputable) uploadProgress.value = Math.round(progress.loaded / progress.total * 100); };
      xhr.onload = () => { try { const data = JSON.parse(xhr.responseText); if (xhr.status >= 200 && xhr.status < 300) resolve(data as MediaAsset); else reject(new Error(data.error || "素材导入失败")); } catch (cause) { reject(cause instanceof Error ? cause : new Error("素材响应无效")); } };
      xhr.onerror = () => reject(new Error("素材上传连接失败，请检查服务后重试")); xhr.onabort = () => reject(new Error("素材导入已取消"));
      const data = new FormData(); data.append("file", file); xhr.send(data);
    });
    if (!disposed) { assets.value = [asset, ...assets.value.filter((item) => item.id !== asset.id)]; mediaTab.value = kind; notice.value = "素材已导入并保存在服务端，点击 ＋ 加入轨道"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "素材导入失败"; }
  finally { upload = undefined; uploadProgress.value = -1; busy.value = false; }
}

// 本地视频与原画片段共用主轨操作，使用归一化后的真实帧率和帧数。
function addVideo(id: string) {
  if (locked.value || draft.value.clips.length >= 100) return;
  const asset = assets.value.find((item) => item.id === id && item.kind === "video"); if (!asset) return;
  const clip: EditClip = { id: crypto.randomUUID(), mediaId: id, sourceFps: asset.fps!, startFrame: 1, endFrame: asset.frameCount!, speed: 1, volume: 1 };
  commit({ ...copyDraft(), clips: [...draft.value.clips.map((item) => ({ ...item })), clip] }); selectClip(clip.id);
}

// 配乐与配音统一从播放头开始加入音频轨，按角色决定是否触发自动闪避。
function addAudioAsset(asset: MediaAsset, role: AudioRole) {
  if (locked.value || !frameCount.value || draft.value.audio.length >= 16) return undefined;
  const startTime = (currentFrame.value - 1) / draft.value.fps; const length = Math.min(asset.duration, duration.value - startTime);
  if (length <= 0) { error.value = "请把播放头移到影片结尾之前，再添加音频"; return undefined; }
  const track: AudioClip = { id: crypto.randomUUID(), mediaId: asset.id, startTime, sourceStart: 0, sourceEnd: asset.duration, duration: length, volume: role === "voice" ? 1 : 0.5, loop: false, fadeIn: 0, fadeOut: 0, role };
  commit({ ...copyDraft(), audio: [...draft.value.audio.map((item) => ({ ...item })), track] }); selectAudio(track.id); return track;
}
function addMusic(id: string) {
  if (locked.value) return;
  const asset = assets.value.find((item) => item.id === id && item.kind === "audio"); if (!asset) return;
  addAudioAsset(asset, "music");
}
// 展开或收起语音合成面板时读取一次系统可用音色，失败后允许再次点击重试。
function toggleTts() { ttsOpen.value = !ttsOpen.value; if (ttsOpen.value && !ttsLoaded.value) void loadVoices(); }
async function loadVoices() {
  try { const value = await request<{ voices: string[]; engine: string }>("media/tts/voices"); if (disposed) return; ttsVoices.value = value.voices || []; ttsEngine.value = value.engine || ""; ttsLoaded.value = true; if (!ttsVoice.value && ttsVoices.value.length) ttsVoice.value = ttsVoices.value[0]; if (!ttsVoices.value.length) error.value = "系统未检测到可用语音，请先在 Windows 语音设置中安装语音包"; }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "读取语音列表失败"; }
}
// 语音合成后作为配音轨加入时间线，配音角色会让配乐在导出时自动压低音量。
async function synthesizeTts() {
  if (locked.value || ttsBusy.value || !frameCount.value) return;
  const text = ttsText.value.trim();
  if (!text) { error.value = "请输入要合成的配音文字"; return; }
  if (text.length > 1000) { error.value = "配音文字不能超过 1000 字"; return; }
  ttsBusy.value = true; error.value = "";
  try {
    const asset = await request<MediaAsset>("media/tts/synthesize", "POST", { text, voice: ttsVoice.value || undefined, rate: ttsRate.value });
    if (disposed) return;
    assets.value = [asset, ...assets.value.filter((item) => item.id !== asset.id)];
    addAudioAsset(asset, "voice");
    if (!disposed) { ttsText.value = ""; mediaTab.value = "audio"; notice.value = "配音已生成并加入配音轨，可在属性中调整时间与音量"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "语音合成失败"; }
  finally { if (!disposed) ttsBusy.value = false; }
}

// 选中独立配乐轨并定位起点，原视频片段属性不再参与本次修改。
function selectAudio(id: string) { selectedId.value = ""; selectedSubtitleId.value = ""; selectedAudioId.value = id; const track = draft.value.audio.find((item) => item.id === id); if (track) seek(Math.round(track.startTime * draft.value.fps) + 1); }

// 调整源裁剪或关闭循环时收缩实际播放长度，所有改动只占一个撤销记录。
function updateAudio(value: Partial<AudioClip>) {
  const track = selectedAudio.value; if (!track || locked.value) return; const next = { ...track, ...value }; const asset = assets.value.find((item) => item.id === track.mediaId);
  if (!asset || ![next.startTime, next.sourceStart, next.sourceEnd, next.duration, next.volume, next.fadeIn, next.fadeOut].every(Number.isFinite)
    || next.sourceStart < 0 || next.sourceEnd > asset.duration + 0.001 || next.sourceStart >= next.sourceEnd) { error.value = "配乐源裁剪须位于实际音频范围内"; return; }
  if ((value.sourceStart !== undefined || value.sourceEnd !== undefined || value.loop === false) && !next.loop) { next.duration = Math.min(next.duration, next.sourceEnd - next.sourceStart); next.fadeIn = Math.min(next.fadeIn, next.duration); next.fadeOut = Math.min(next.fadeOut, next.duration); }
  if (next.startTime < 0 || next.duration <= 0 || next.startTime + next.duration > duration.value + 0.001 || !next.loop && next.duration > next.sourceEnd - next.sourceStart + 0.001
    || next.volume < 0 || next.volume > 1 || next.fadeIn < 0 || next.fadeOut < 0 || next.fadeIn > next.duration || next.fadeOut > next.duration) { error.value = "配乐不能超出影片范围；延长播放前请开启循环，淡入淡出不能长于配乐"; return; }
  commit({ ...copyDraft(), audio: draft.value.audio.map((item) => item.id === next.id ? next : { ...item }) });
}

// 字幕按轨道分别校验不重叠，不同轨道允许同一时间显示，超出新影片范围时明确提示，不静默删除用户文字。
function checkSubtitles(captions: Subtitle[]) {
  const sorted = [...captions].sort((a, b) => (a.track ?? 0) - (b.track ?? 0) || a.startTime - b.startTime);
  const trackEnds = new Map<number, number>();
  if (sorted.length > 200 || sorted.some((caption) => !Number.isFinite(caption.startTime) || !Number.isFinite(caption.endTime) || caption.startTime < 0 || caption.endTime <= caption.startTime || caption.endTime > duration.value + 0.001
    || !caption.text.trim() || caption.text.length > 1000 || !Number.isFinite(caption.fontSize) || caption.fontSize < 2 || caption.fontSize > 12
    || caption.font !== undefined && !["hei", "song", "kai"].includes(caption.font)
    || caption.fontWeight !== undefined && !["normal", "bold"].includes(caption.fontWeight)
    || caption.outline !== undefined && typeof caption.outline !== "boolean"
    || caption.track !== undefined && (!Number.isInteger(caption.track) || caption.track < 0 || caption.track > 2)
    || caption.template !== undefined && !["title", "lower-third", "quote"].includes(caption.template))) throw new Error("字幕须有文字、字号 2–12 且位于影片内，同一字幕轨时间不能重叠，最多 200 条");
  for (const caption of sorted) {
    const track = caption.track ?? 0; const last = trackEnds.get(track);
    if (last !== undefined && caption.startTime < last - 0.001) throw new Error("同一字幕轨时间不能重叠，请调整起止时间或切换字幕轨");
    trackEnds.set(track, caption.endTime);
  }
  return [...captions].sort((a, b) => a.startTime - b.startTime || (a.track ?? 0) - (b.track ?? 0));
}

// 在播放头处选择空闲字幕轨添加字幕，三条轨都占用时转为选中现有字幕，避免产生重叠文字。
function addSubtitle() {
  if (locked.value || !frameCount.value) return;
  const startTime = (currentFrame.value - 1) / draft.value.fps;
  const occupied = new Set(draft.value.subtitles.filter((item) => startTime >= item.startTime && startTime < item.endTime).map((item) => item.track ?? 0));
  const track = [0, 1, 2].find((item) => !occupied.has(item));
  if (track === undefined) { const existing = draft.value.subtitles.find((item) => startTime >= item.startTime && startTime < item.endTime); if (existing) selectSubtitle(existing.id); notice.value = "此处三条字幕轨均已有字幕，已选中现有文字"; return; }
  const next = draft.value.subtitles.filter((item) => (item.track ?? 0) === track && item.startTime > startTime).sort((a, b) => a.startTime - b.startTime)[0];
  const caption: Subtitle = { id: crypto.randomUUID(), startTime, endTime: Math.min(duration.value, startTime + 3, next?.startTime ?? duration.value), text: "输入字幕内容", fontSize: 4, color: "#ffffff", position: "bottom", background: true, track };
  try { commit({ ...copyDraft(), subtitles: checkSubtitles([...draft.value.subtitles, caption]) }); selectSubtitle(caption.id); mediaTab.value = "subtitles"; }
  catch (cause) { error.value = cause instanceof Error ? cause.message : "字幕无法添加"; }
}

// 选中字幕只影响字幕属性，播放头定位到其起点以便检查样式。
function selectSubtitle(id: string) { selectedId.value = ""; selectedAudioId.value = ""; selectedSubtitleId.value = id; const caption = draft.value.subtitles.find((item) => item.id === id); if (caption) seek(Math.round(caption.startTime * draft.value.fps) + 1); }

// 字幕文字、时间和样式共用草稿历史，输入不会被解释成 HTML。
function updateSubtitle(value: Partial<Subtitle>) {
  if (!selectedSubtitle.value || locked.value) return;
  const next = { ...selectedSubtitle.value, ...value };
  try { commit({ ...copyDraft(), subtitles: checkSubtitles(draft.value.subtitles.map((item) => item.id === next.id ? next : { ...item })) }); }
  catch (cause) { error.value = cause instanceof Error ? cause.message : "字幕修改无效"; }
}

// 导入 UTF-8 SRT 后逐条校验时间范围，失败保留原字幕和撤销历史。
async function importSubtitles(event: Event) {
  const input = event.target as HTMLInputElement; const file = input.files?.[0]; input.value = ""; if (!file || locked.value) return;
  busy.value = true; error.value = "";
  try {
    if (file.size > 1024 * 1024) throw new Error("SRT 文件不能超过 1 MB");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()); const captions = checkSubtitles([...draft.value.subtitles, ...parseSrt(text)]);
    if (!disposed) { busy.value = false; commit({ ...copyDraft(), subtitles: captions }); mediaTab.value = "subtitles"; selectSubtitle(captions[0].id); notice.value = "SRT 已导入字幕轨，可逐条修改时间和样式"; }
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "SRT 导入失败，请检查 UTF-8 编码"; }
  finally { busy.value = false; }
}

// 字幕可独立导出标准 SRT，浏览器处理下载后再释放本次对象地址。
function downloadSubtitles() { if (!draft.value.subtitles.length) return; const url = URL.createObjectURL(new Blob([subtitlesToSrt(draft.value.subtitles)], { type: "application/x-subrip;charset=utf-8" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "subtitles.srt"; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0); }

// 删除当前所选轨道元素，不影响其他轨道的内容。
function deleteSelection() {
  if (locked.value) return;
  if (selectedAudio.value) { commit({ ...copyDraft(), audio: draft.value.audio.filter((item) => item.id !== selectedAudioId.value).map((item) => ({ ...item })) }); selectedAudioId.value = ""; }
  else if (selectedSubtitle.value) { commit({ ...copyDraft(), subtitles: draft.value.subtitles.filter((item) => item.id !== selectedSubtitleId.value).map((item) => ({ ...item })) }); selectedSubtitleId.value = ""; }
  else deleteClip();
}

// 吸附候选时间：影片首尾、所有主轨切点和其他配乐、字幕边界。
function snapCandidates(excludeId: string) {
  const candidates = [0, duration.value];
  for (const segment of segments.value) candidates.push(segment.offset / draft.value.fps, (segment.offset + segment.length) / draft.value.fps);
  for (const track of draft.value.audio) if (track.id !== excludeId) candidates.push(track.startTime, track.startTime + track.duration);
  for (const caption of draft.value.subtitles) if (caption.id !== excludeId) candidates.push(caption.startTime, caption.endTime);
  return candidates;
}

// 拖动时在 8 像素范围内把起点或终点吸附到候选边界，再量化到输出帧并限制在影片范围内。
function snapStart(rawStart: number, length: number, excludeId: string) {
  const fps = draft.value.fps; const threshold = 8 / zoom.value;
  let best = rawStart; let bestDistance = threshold;
  for (const candidate of snapCandidates(excludeId)) {
    const startDistance = Math.abs(candidate - rawStart);
    if (startDistance < bestDistance) { bestDistance = startDistance; best = candidate; }
    const endDistance = Math.abs(candidate - (rawStart + length));
    if (endDistance < bestDistance) { bestDistance = endDistance; best = candidate - length; }
  }
  return Math.max(0, Math.min(Math.max(0, duration.value - length), Math.round(best * fps) / fps));
}

// 拖动配乐或字幕按输出帧吸附时间，结束后校验并只记录一次撤销。
function startTimedDrag(event: PointerEvent, id: string, kind: "audio" | "subtitle") {
  if (locked.value) return; event.preventDefault(); pointerCleanup?.(); stop();
  if (kind === "audio") selectAudio(id); else selectSubtitle(id);
  const item = kind === "audio" ? draft.value.audio.find((track) => track.id === id) : draft.value.subtitles.find((caption) => caption.id === id); if (!item) return;
  const original = copyDraft(); const startX = event.clientX; const start = item.startTime; const length = "duration" in item ? item.duration : item.endTime - item.startTime; dragging = true;
  // 位移按当前缩放转换为时间，吸附到相邻片段、配乐和字幕边界并量化到输出帧。
  const move = (point: PointerEvent) => { const startTime = snapStart(start + (point.clientX - startX) / zoom.value, length, id); const next = copyDraft(); if (kind === "audio") next.audio = next.audio.map((track) => track.id === id ? { ...track, startTime } : track); else next.subtitles = next.subtitles.map((caption) => caption.id === id ? { ...caption, startTime, endTime: startTime + length } : caption); draft.value = next; };
  // 字幕撞到其他字幕时恢复拖动前位置，原始文字完整保留。
  const finish = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", finish); window.removeEventListener("pointercancel", finish); try { if (kind === "subtitle") checkSubtitles(draft.value.subtitles); if (JSON.stringify(original) !== JSON.stringify(draft.value)) { undoStack.value = [...undoStack.value.slice(-49), original]; redoStack.value = []; } } catch (cause) { draft.value = original; error.value = cause instanceof Error ? cause.message : "字幕位置重叠"; } dragging = false; pointerCleanup = undefined; persistWorkspace(); };
  window.addEventListener("pointermove", move); window.addEventListener("pointerup", finish); window.addEventListener("pointercancel", finish); pointerCleanup = finish;
}

// 本地只缓存未保存时间线，不保存模型连接或密钥；服务器仍是已保存草稿的依据。
function persistWorkspace() {
  if (hydrating || initializing.value || !workspaceReady.value || dragging) return;
  const key = record.value?.id || "new";
  workspaces.value[key] = { revision: baseRevision.value, draft: copyDraft() };
  try { localStorage.setItem("anime-editor-workspaces", JSON.stringify(workspaces.value)); localStorage.setItem("anime-active-edit", key); }
  catch { notice.value = "本地缓存不可用，请及时保存草稿到服务端"; }
}

// 修改集中进入撤销记录，播放中的旧时间基准先停止。
function commit(value: EditDraft) {
  if (locked.value) return;
  error.value = "";
  if (JSON.stringify(value) === JSON.stringify(draft.value)) return;
  undoStack.value = [...undoStack.value.slice(-49), copyDraft()]; redoStack.value = []; stop(); error.value = ""; notice.value = ""; reloadPending.value = false; draft.value = value;
}

// 输出参数只在合法值提交时更新，非法输入不进入时间线；改帧率时同步钳制淡变与转场。
function changeSettings(value: Partial<Pick<EditDraft, "title" | "fps" | "size" | "crf" | "preset" | "format" | "normalizeAudio" | "ducking" | "background" | "variants">>) {
  if (value.fps !== undefined && (!Number.isInteger(value.fps) || value.fps < 1 || value.fps > 240)) { error.value = "输出帧率须为 1–240 的整数"; return; }
  const next = { ...copyDraft(), ...value };
  if (!next.normalizeAudio) delete next.normalizeAudio;
  if (!next.ducking) delete next.ducking;
  if (next.background !== "blur") delete next.background;
  if (next.variants) { next.variants = [...new Set(next.variants)].filter((item) => item !== next.size); if (!next.variants.length) delete next.variants; }
  if (next.crf === undefined) delete next.crf;
  next.clips = clampClipTransitions(clampClipFades(next.clips, next.fps), next.fps);
  commit(next);
}

// 加入完整源片段，裁剪和变速仅改变本时间线，不修改源原画。
function addSource(id: string) {
  if (locked.value) return;
  const source = sources.value.find((item) => item.id === id);
  if (!source) { error.value = "该素材尚未完成或正在处理"; return; }
  if (draft.value.clips.length >= 100) { error.value = "单个作品最多 100 个片段"; return; }
  const clip: EditClip = { id: crypto.randomUUID(), projectId: id, sourceFps: source.fps, startFrame: 1, endFrame: source.frameCount, speed: 1 };
  commit({ ...copyDraft(), clips: [...draft.value.clips.map((item) => ({ ...item })), clip] }); selectClip(clip.id); notice.value = "素材已加入主轨，可拖动两端裁剪";
}

// 选中片段时定位其首帧；点击时间线位置仍可通过标尺精确定位。
function selectClip(id: string) { selectedId.value = id; selectedAudioId.value = ""; selectedSubtitleId.value = ""; const segment = segments.value.find((item) => item.clip.id === id); if (segment) seek(segment.offset + 1); }

// 属性区修改必须落在真实源帧边界内，失败保留原裁剪范围。
function updateClip(value: Partial<EditClip>) {
  if (!selected.value || !selectedSource.value) return;
  const next = { ...selected.value, ...value };
  if (!Number.isInteger(next.startFrame) || !Number.isInteger(next.endFrame) || next.startFrame < 1 || next.endFrame < next.startFrame || next.endFrame > selectedSource.value.frameCount) { error.value = "裁剪范围须为源片段内的完整帧，结束帧不能早于起始帧"; return; }
  // 淡入淡出与导出共用同一输出时长约束，非法数值不进入时间线。
  const outputSeconds = outputFrames(next, draft.value.fps) / draft.value.fps;
  if (next.fadeIn !== undefined && (!Number.isFinite(next.fadeIn) || next.fadeIn < 0 || next.fadeIn > 2 || next.fadeIn > outputSeconds)
    || next.fadeOut !== undefined && (!Number.isFinite(next.fadeOut) || next.fadeOut < 0 || next.fadeOut > 2 || next.fadeOut > outputSeconds)) { error.value = "淡入淡出须为 0–2 秒且不超过片段时长"; return; }
  if (next.audioFadeIn !== undefined && (!Number.isFinite(next.audioFadeIn) || next.audioFadeIn < 0 || next.audioFadeIn > 2 || next.audioFadeIn > outputSeconds)
    || next.audioFadeOut !== undefined && (!Number.isFinite(next.audioFadeOut) || next.audioFadeOut < 0 || next.audioFadeOut > 2 || next.audioFadeOut > outputSeconds)) { error.value = "原声淡入淡出须为 0–2 秒且不超过片段时长"; return; }
  // 镜头运动只接受明确的预设枚举，缺省保持固定机位。
  if (next.motion !== undefined && !["zoomIn", "zoomOut", "panLeft", "panRight"].includes(next.motion)) { error.value = "镜头运动方式无效"; return; }
  if (next.interpolate !== undefined && !["blend", "motion"].includes(next.interpolate)) { error.value = "请选择支持的补帧方式"; return; }
  if (next.color) {
    const { brightness, contrast, saturation } = next.color;
    if (brightness !== undefined && (!Number.isFinite(brightness) || brightness < -0.5 || brightness > 0.5)
      || contrast !== undefined && (!Number.isFinite(contrast) || contrast < 0 || contrast > 2)
      || saturation !== undefined && (!Number.isFinite(saturation) || saturation < 0 || saturation > 2)) { error.value = "片段亮度、对比度或饱和度超出范围"; return; }
  }
  if (next.keyframes) {
    if (!Array.isArray(next.keyframes) || next.keyframes.length < 2 || next.keyframes.length > 8) { error.value = "镜头关键帧须为 2–8 个"; return; }
    if (next.keyframes.some((frame, index, list) => !Number.isFinite(frame.time) || !Number.isFinite(frame.scale) || !Number.isFinite(frame.x) || !Number.isFinite(frame.y)
      || frame.time < 0 || frame.time > outputSeconds || frame.scale < 1 || frame.scale > 2 || frame.x < 0 || frame.x > 1 || frame.y < 0 || frame.y > 1
      || index > 0 && frame.time <= list[index - 1].time)) { error.value = "镜头关键帧的时间需依次递增，缩放 1–2，位置 0–1"; return; }
  }
  // 入场转场与上一段叠化，首段不能设置，叠化帧数不能超过相邻较短片段输出时长的一半。
  if (next.transition !== undefined && next.transition !== 0) {
    const index = draft.value.clips.findIndex((clip) => clip.id === next.id);
    const previousLength = index > 0 ? outputFrames(draft.value.clips[index - 1], draft.value.fps) : 0;
    const frames = Math.round(next.transition * draft.value.fps);
    if (index <= 0 || !Number.isFinite(next.transition) || next.transition < 0 || next.transition > 2 || frames < 1 || frames > Math.floor(Math.min(previousLength, outputFrames(next, draft.value.fps)) / 2)) { error.value = "转场须为 0–2 秒且不超过相邻片段时长的一半，首段不能设置转场"; return; }
    next.transition = frames / draft.value.fps;
  }
  const clips = clampClipTransitions(clampClipFades(draft.value.clips.map((clip) => clip.id === next.id ? next : cloneClip(clip)), draft.value.fps), draft.value.fps);
  commit({ ...copyDraft(), clips });
}

// 片段调色只提交有界数值，清空输入时移除对应字段回到默认色彩。
function updateClipColor(key: "brightness" | "contrast" | "saturation", value: number) {
  if (!selected.value) return;
  const color = { ...(selected.value.color || {}) };
  if (key === "brightness" && value === 0 || key !== "brightness" && value === 1) delete color[key]; else color[key] = value;
  updateClip({ color: Object.keys(color).length ? color : undefined });
}

// 首次添加关键帧生成首尾两个基准点，后续在播放头位置插入并保持时间顺序。
function addKeyframe() {
  const clip = selected.value; if (!clip || locked.value) return;
  const total = outputFrames(clip, draft.value.fps) / draft.value.fps;
  if (total <= 0) return;
  if (!clip.keyframes?.length) { updateClip({ keyframes: [{ time: 0, scale: 1, x: 0.5, y: 0.5 }, { time: Number(total.toFixed(3)), scale: 1.15, x: 0.5, y: 0.5 }], motion: undefined }); return; }
  if (clip.keyframes.length >= 8) { error.value = "单个片段最多 8 个关键帧"; return; }
  const segment = segments.value.find((item) => item.clip.id === clip.id);
  const rawTime = segment ? Math.min(total, Math.max(0, (currentFrame.value - 1 - segment.offset) / draft.value.fps)) : total / 2;
  const time = Number(rawTime.toFixed(3));
  if (clip.keyframes.some((item) => Math.abs(item.time - time) < 0.002)) { error.value = "当前时间已有关键帧，请移动播放头后再添加"; return; }
  const last = clip.keyframes[clip.keyframes.length - 1];
  const next = [...clip.keyframes, { time, scale: last.scale, x: last.x, y: last.y }].sort((a, b) => a.time - b.time);
  updateClip({ keyframes: next, motion: undefined });
}

// 修改关键帧数值后立即保存并校验，非法值会回退到原时间线。
function updateKeyframe(index: number, key: keyof ClipKeyframe, value: number) {
  const clip = selected.value; if (!clip?.keyframes) return;
  const next = clip.keyframes.map((item, position) => position === index ? { ...item, [key]: value } : item);
  updateClip({ keyframes: next, motion: undefined });
}

// 删除关键帧；少于两个时清空关键帧恢复常规机位。
function removeKeyframe(index: number) {
  const clip = selected.value; if (!clip?.keyframes) return;
  const next = clip.keyframes.filter((_, position) => position !== index);
  updateClip({ keyframes: next.length >= 2 ? next : undefined });
}

// 预览的淡变遮罩按当前片段内的输出时间推算，叠化区间取后一段的淡变，与导出的 fade 滤镜保持一致。
const fadeOverlay = computed(() => {
  const segment = [...segments.value].reverse().find((item) => currentFrame.value > item.offset && currentFrame.value <= item.offset + item.length);
  if (!segment) return 0;
  const position = (currentFrame.value - 1 - segment.offset) / draft.value.fps;
  const total = segment.length / draft.value.fps;
  const fadeIn = segment.clip.fadeIn || 0;
  const fadeOut = segment.clip.fadeOut || 0;
  // 导出滤镜串联两个 fade 按亮度相乘，遮罩用同一乘法合成，重叠区预览与成片一致。
  const inAlpha = fadeIn > 0 && position < fadeIn ? 1 - position / fadeIn : 0;
  const outAlpha = fadeOut > 0 && position > total - fadeOut ? 1 - (total - position) / fadeOut : 0;
  return Math.min(1, Math.max(0, 1 - (1 - inAlpha) * (1 - outAlpha)));
});

// 裁剪、分割或改输出帧率会改变片段输出时长，淡变与关键帧统一钳制到新时长内，避免落进无法保存的草稿。
function clampClipFades(clips: EditClip[], fps: number) {
  return clips.map((clip) => {
    const outputSeconds = outputFrames(clip, fps) / fps;
    let keyframes = clip.keyframes;
    if (keyframes?.length) {
      const unique = new Map<number, ClipKeyframe>();
      for (const item of [...keyframes].sort((a, b) => a.time - b.time)) {
        const time = Number(Math.min(Math.max(0, item.time), outputSeconds).toFixed(3));
        unique.set(time, { ...item, time });
      }
      const list = [...unique.values()].slice(0, 8);
      keyframes = list.length >= 2 ? list : undefined;
    }
    const next: EditClip = { ...clip, fadeIn: Math.min(clip.fadeIn ?? 0, outputSeconds) || undefined, fadeOut: Math.min(clip.fadeOut ?? 0, outputSeconds) || undefined };
    if (keyframes?.length) next.keyframes = keyframes; else delete next.keyframes;
    return next;
  });
}

// 结构变化后把每段转场钳制到相邻较短输出时长的一半，首段不保留入场转场。
function clampClipTransitions(clips: EditClip[], fps: number) {
  const lengths = clips.map((clip) => outputFrames(clip, fps));
  return clips.map((clip, index) => {
    if (index === 0) return { ...clip, transition: undefined };
    const maxFrames = Math.floor(Math.min(lengths[index - 1], lengths[index]) / 2);
    const frames = Math.min(Math.round((clip.transition || 0) * fps), maxFrames);
    return { ...clip, transition: frames >= 1 ? frames / fps : undefined };
  });
}

// 在播放头位置分为两个独立片段，至少为两侧各保留一个源帧。
function splitClip() {
  if (locked.value || draft.value.clips.length >= 100) return;
  const segment = segments.value.find((item) => currentFrame.value > item.offset && currentFrame.value <= item.offset + item.length);
  if (!segment) return;
  const clip = segment.clip;
  const cut = clip.startFrame + Math.round((currentFrame.value - 1 - segment.offset) * clip.sourceFps * clip.speed / draft.value.fps);
  if (cut <= clip.startFrame || cut > clip.endFrame) { notice.value = "请把播放头移到片段内部，两侧至少保留一个源帧"; return; }
  const right = { ...clip, id: crypto.randomUUID(), startFrame: cut };
  const clips = draft.value.clips.flatMap((item) => item.id === clip.id ? [{ ...clip, endFrame: cut - 1 }, right] : [{ ...item }]);
  commit({ ...copyDraft(), clips: clampClipTransitions(clampClipFades(clips, draft.value.fps), draft.value.fps) }); selectedId.value = right.id; selectedAudioId.value = ""; selectedSubtitleId.value = ""; notice.value = "已在播放头分割";
}

// 连续主轨删除后自动衔接后续片段，不产生空白区间；后续片段转场按新相邻时长重新钳制。
function deleteClip() {
  if (!selected.value) return;
  const index = draft.value.clips.findIndex((item) => item.id === selectedId.value);
  const clips = clampClipTransitions(draft.value.clips.filter((item) => item.id !== selectedId.value).map((clip) => ({ ...clip })), draft.value.fps);
  commit({ ...copyDraft(), clips }); selectedId.value = clips[Math.min(index, clips.length - 1)]?.id || "";
}

// 复制当前裁剪与速度作为紧邻片段，保留同一素材引用与镜头运动。
function duplicateClip() {
  if (!selected.value || draft.value.clips.length >= 100) return;
  const copy = { ...selected.value, id: crypto.randomUUID() };
  const clips = clampClipTransitions(draft.value.clips.flatMap((item) => item.id === selectedId.value ? [{ ...item }, copy] : [{ ...item }]), draft.value.fps);
  commit({ ...copyDraft(), clips }); selectedId.value = copy.id;
}

// 鼠标拖动和键盘移动均使用同一排序入口，移动后重新钳制入场转场。
function moveClip(id: string, target: number) {
  const clips = draft.value.clips.map((clip) => ({ ...clip })); const index = clips.findIndex((clip) => clip.id === id);
  if (index < 0 || target < 0 || target >= clips.length || index === target) return;
  const [clip] = clips.splice(index, 1); clips.splice(target, 0, clip);
  commit({ ...copyDraft(), clips: clampClipTransitions(clips, draft.value.fps) }); selectedId.value = id;
}

// Shift+方向键按输出帧微调选中配乐或字幕（Alt 一次 10 帧），沿用属性面板的边界与重叠校验。
function nudgeSelection(direction: -1 | 1, frames: number) {
  if (locked.value) return;
  const delta = direction * frames / draft.value.fps;
  if (selectedAudio.value) updateAudio({ startTime: Number((selectedAudio.value.startTime + delta).toFixed(4)) });
  else if (selectedSubtitle.value) updateSubtitle({ startTime: Number((selectedSubtitle.value.startTime + delta).toFixed(4)), endTime: Number((selectedSubtitle.value.endTime + delta).toFixed(4)) });
}

// 已完成的工坊片段按上下文依赖排序：父片段在前，其余分支和独立片段按创建时间排列。
function storyOrder(items: ProjectSummary[]) {
  const byId = new Map(items.map((item) => [item.id, item])); const ordered: ProjectSummary[] = []; const visited = new Set<string>();
  const visit = (item: ProjectSummary) => {
    if (visited.has(item.id)) return; visited.add(item.id);
    const parentId = item.context?.projectId;
    if (parentId && byId.has(parentId)) visit(byId.get(parentId)!);
    ordered.push(item);
  };
  const sorted = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const item of sorted) if (!item.context?.projectId || !byId.has(item.context.projectId)) visit(item);
  for (const item of sorted) visit(item);
  return ordered;
}

// 一键成片把整条故事线按顺序加入主轨并选中首段，原时间线保留在撤销历史中。
function assembleStory() {
  if (locked.value) return;
  const chain = storyOrder(sources.value);
  if (!chain.length) { error.value = "没有已完成的工坊片段可用于成片"; return; }
  if (chain.length > 100) { error.value = "单个作品最多 100 个片段，请精简片段数量"; return; }
  const clips: EditClip[] = chain.map((source) => ({ id: crypto.randomUUID(), projectId: source.id, sourceFps: source.fps, startFrame: 1, endFrame: source.frameCount, speed: 1 }));
  commit({ ...copyDraft(), clips }); selectedId.value = clips[0].id; selectedAudioId.value = ""; selectedSubtitleId.value = "";
  notice.value = `已按故事顺序加入 ${clips.length} 个片段，可用撤销恢复原时间线`;
}

// 撤销或重做只恢复时间线业务内容，不回退服务端保存版本与导出状态。
function travelHistory(redo = false) {
  // 拖拽进行中不撤销：恢复旧状态会被拖拽的 move 继续改写，undo/redo 栈会错乱。
  if (locked.value || dragging) return;
  const from = redo ? redoStack : undoStack; const to = redo ? undoStack : redoStack; const previous = from.value.pop();
  if (!previous) return;
  const current = copyDraft(); to.value.push(current); stop(); error.value = ""; notice.value = redo ? "已重做" : "已撤销"; draft.value = previous;
  const restoredAudio = previous.audio.find((item) => !current.audio.some((entry) => entry.id === item.id));
  const restoredSubtitle = previous.subtitles.find((item) => !current.subtitles.some((entry) => entry.id === item.id));
  const restoredClip = previous.clips.find((item) => !current.clips.some((entry) => entry.id === item.id));
  // 恢复删除的元素时选中它，三个轨道始终只保留一个属性面板。
  if (restoredAudio) selectAudio(restoredAudio.id);
  else if (restoredSubtitle) selectSubtitle(restoredSubtitle.id);
  else if (restoredClip) selectClip(restoredClip.id);
  else {
    if (!previous.clips.some((item) => item.id === selectedId.value)) selectedId.value = "";
    if (!previous.audio.some((item) => item.id === selectedAudioId.value)) selectedAudioId.value = "";
    if (!previous.subtitles.some((item) => item.id === selectedSubtitleId.value)) selectedSubtitleId.value = "";
    if (!selectedId.value && !selectedAudioId.value && !selectedSubtitleId.value) selectedId.value = previous.clips[0]?.id || "";
  }
}

// 拖柄以源帧为最小步长；整次拖动只记一个撤销点，并在退出时移除全局监听。
function startTrim(event: PointerEvent, id: string, edge: "start" | "end") {
  if (locked.value) return;
  event.preventDefault(); event.stopPropagation(); pointerCleanup?.(); stop(); selectedId.value = id; selectedAudioId.value = ""; selectedSubtitleId.value = "";
  const clip = draft.value.clips.find((item) => item.id === id); const source = clip?.mediaId ? assets.value.find((item) => item.id === clip.mediaId) : props.projects.find((item) => item.id === clip?.projectId);
  if (!clip || !source) return;
  const original = copyDraft(); const startX = event.clientX; const before = { ...clip }; dragging = true;
  // 将屏幕位移转换为源帧，速度越快相同像素代表越多源帧。
  const move = (next: PointerEvent) => {
    const delta = Math.round((next.clientX - startX) / zoom.value * before.sourceFps * before.speed);
    const updated = edge === "start" ? { ...before, startFrame: Math.max(1, Math.min(before.endFrame, before.startFrame + delta)) }
      : { ...before, endFrame: Math.min(source.frameCount!, Math.max(before.startFrame, before.endFrame + delta)) };
    draft.value = { ...copyDraft(), clips: draft.value.clips.map((item) => item.id === id ? updated : { ...item }) };
  };
  // 无实际范围变化不产生空撤销记录。
  const finish = () => {
    window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", finish); window.removeEventListener("pointercancel", finish);
    // 裁剪可能缩短片段，落定前把淡变钳制到新的输出时长、转场钳制到相邻较短时长，避免落进无法保存的草稿。
    draft.value = { ...copyDraft(), clips: clampClipTransitions(clampClipFades(draft.value.clips, draft.value.fps), draft.value.fps) };
    if (JSON.stringify(original) !== JSON.stringify(draft.value)) { undoStack.value = [...undoStack.value.slice(-49), original]; redoStack.value = []; }
    dragging = false; pointerCleanup = undefined; persistWorkspace();
  };
  window.addEventListener("pointermove", move); window.addEventListener("pointerup", finish); window.addEventListener("pointercancel", finish); pointerCleanup = finish;
}

// 拖动标尺按输出帧定位，拖到范围外会限制在时间线首尾。
function scrub(event: PointerEvent) {
  if (!frameCount.value) return;
  event.preventDefault(); pointerCleanup?.();
  const element = event.currentTarget as HTMLElement;
  const locate = (point: PointerEvent) => seek(Math.round((point.clientX - element.getBoundingClientRect().left) / zoom.value * draft.value.fps) + 1);
  const finish = () => { window.removeEventListener("pointermove", locate); window.removeEventListener("pointerup", finish); window.removeEventListener("pointercancel", finish); pointerCleanup = undefined; };
  locate(event); window.addEventListener("pointermove", locate); window.addEventListener("pointerup", finish); window.addEventListener("pointercancel", finish); pointerCleanup = finish;
}

// 原生拖放区分素材加入与主轨排序，不把外部文件地址当成素材来源。
function dropClip(event: DragEvent, target?: number) {
  event.preventDefault(); if (locked.value || !event.dataTransfer) return;
  const sourceId = event.dataTransfer.getData("application/x-anime-project"); const clipId = event.dataTransfer.getData("application/x-anime-clip");
  const mediaId = event.dataTransfer.getData("application/x-anime-media");
  if (mediaId) addVideo(mediaId);
  else if (sourceId) addSource(sourceId);
  else if (clipId) moveClip(clipId, target ?? draft.value.clips.length - 1);
}

// 配乐拖放只接受已导入的音频素材编号。
function dropMusic(event: DragEvent) { event.preventDefault(); const id = event.dataTransfer?.getData("application/x-anime-media"); if (id) addMusic(id); }

// 时间线适配仅调整缩放，不改变任何时间和裁剪数据。
function fitTimeline() { if (timeline.value && duration.value) zoom.value = Math.max(20, Math.min(600, (timeline.value.clientWidth - 100) / duration.value)); }

// 每次字段提交后显示实际接受的业务值，重复非法输入也不会让控件与草稿出现两套数值。
function restoreField(event: Event, value: string | number | boolean) {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.type === "checkbox") input.checked = Boolean(value);
  else if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement || input instanceof HTMLSelectElement) input.value = String(value);
}

// 保存响应更新当前草稿和列表，不覆盖另一个选中草稿。
function applySaved(value: VideoEdit) {
  record.value = value; baseRevision.value = value.revision; savedJson.value = draftSignature(copyDraft(value)); conflict.value = false;
  const { clips, audio, subtitles, ...summary } = value;
  summaries.value = [{ ...summary, clipCount: clips.length }, ...summaries.value.filter((item) => item.id !== value.id)];
}

// 状态刷新不能提升本地编辑基线；跨页面版本冲突保留屏幕内容，交由用户另存或明确重读。
function applyStatus(value: VideoEdit) {
  if (value.revision !== baseRevision.value) {
    conflict.value = true; if (record.value) record.value = { ...record.value, status: "draft" };
    error.value = "服务端草稿已有新版本，本地输入已保留。请另存为新剪辑，或点击重新读取放弃本地输入";
    return;
  }
  applySaved(value);
}

// 切换草稿前缓存当前输入，新响应只在本次选择仍有效时应用。
async function openEdit(id: string, discard = false) {
  if (busy.value) return;
  statusVersion++; reloadPending.value = false;
  persistWorkspace(); clearTimeout(pollTimer); stop(); busy.value = true; error.value = "";
  try {
    const value = id ? await request<VideoEdit>(`edits/${id}`) : null;
    if (disposed) return;
    hydrating = true;
    if (value) applySaved(value);
    else { record.value = null; baseRevision.value = 0; conflict.value = false; savedJson.value = draftSignature({ title: "新的剪辑作品", fps: 24, size: "1536x864", clips: [], audio: [], subtitles: [] }); }
    const local = discard ? undefined : workspaces.value[id || "new"];
    draft.value = local ? copyDraft(local.draft) : value ? copyDraft(value) : JSON.parse(savedJson.value);
    if (local) { baseRevision.value = local.revision; if (value && local.revision !== value.revision) applyStatus(value); }
    selectedId.value = draft.value.clips[0]?.id || ""; selectedAudioId.value = ""; selectedSubtitleId.value = ""; undoStack.value = []; redoStack.value = []; seek(1);
    workspaceReady.value = true;
    notice.value = local && draftSignature(local.draft) !== savedJson.value ? "已恢复本地未保存的时间线" : "";
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "草稿读取失败"; }
  finally { hydrating = false; busy.value = false; persistWorkspace(); schedulePoll(); }
}

// 读取新版本前明确保护未保存的时间线，取消按钮继续保留本机缓存与撤销历史。
function reloadEdit() { if (busy.value || exporting.value || !record.value) return; if (dirty.value) reloadPending.value = true; else void openEdit(record.value.id, true); }

// 首次保存创建独立编号；后续携带版本号原子更新，冲突时保留本地输入。
async function saveDraft(asNew = false): Promise<boolean> {
  if (locked.value || !draft.value.title.trim()) { if (!draft.value.title.trim()) error.value = "请填写剪辑作品标题"; return false; }
  if (outOfRange.value.length) { error.value = "请先调整标出的配乐或字幕范围，再保存或导出"; return false; }
  // 服务端保存时会去掉标题首尾空白，这里先对齐本地草稿，避免保存后标题差异让草稿永远显示未保存。
  if (draft.value.title !== draft.value.title.trim()) draft.value = { ...copyDraft(), title: draft.value.title.trim() };
  const snapshot = copyDraft(); const oldId = record.value?.id; const creating = asNew || !oldId;
  statusVersion++; clearTimeout(pollTimer); busy.value = true; error.value = ""; stop();
  try {
    const value = await request<VideoEdit>(creating ? "edits" : `edits/${oldId}`, creating ? "POST" : "PATCH", creating ? snapshot : { ...snapshot, revision: baseRevision.value });
    if (disposed) return false;
    applySaved(value); notice.value = "草稿已保存到服务端";
    if (creating && !asNew) delete workspaces.value["new"];
    persistWorkspace(); return true;
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "草稿保存失败"; return false; }
  finally { busy.value = false; }
}

// 导出前先保存当前时间线，后续请求固定使用该保存版本。
async function exportVideo() {
  if (locked.value || !frameCount.value || !props.canEncode) return;
  if (!await saveDraft()) return;
  const id = record.value!.id; const revision = baseRevision.value; statusVersion++; busy.value = true;
  try { const value = await request<VideoEdit>(`edits/${id}/export`, "POST", { revision }); if (!disposed && record.value?.id === id) applySaved(value); }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "导出启动失败"; }
  finally { busy.value = false; schedulePoll(); }
}

// 仅当前可见的导出任务轮询，隐藏或完成后停止，慢响应不覆盖本地时间线。
function schedulePoll() {
  clearTimeout(pollTimer);
  if (disposed || !props.active || !exporting.value) return;
  const id = record.value!.id;
  const version = statusVersion;
  pollTimer = setTimeout(async () => {
    try { const value = await request<VideoEdit>(`edits/${id}`); if (!disposed && version === statusVersion && record.value?.id === id) { applyStatus(value); schedulePoll(); } }
    catch (cause) { if (!disposed && version === statusVersion && record.value?.id === id) error.value = cause instanceof Error ? cause.message : "导出状态读取失败，请重新读取草稿"; }
  }, 1000);
}

// 用户取消后等待编码退出，保留当前草稿与上次成功导出。
async function cancelExport() {
  if (busy.value || !record.value) return;
  const id = record.value.id; statusVersion++; clearTimeout(pollTimer); busy.value = true;
  try { const value = await request<VideoEdit>(`edits/${id}/cancel`, "POST"); if (!disposed && record.value?.id === id) applyStatus(value); }
  catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "取消失败"; }
  finally { busy.value = false; schedulePoll(); }
}

// 直接使用浏览器下载已验证的成品，文件名与导出格式一致，避免把整部影片再次读入 JS 内存。
function downloadVideo() { if (!record.value?.video) return; const anchor = document.createElement("a"); anchor.href = `${props.apiBase}/api/anime/edits/${record.value.id}/film.mp4`; anchor.download = `anime-edited.${record.value.video.format === "webm" ? "webm" : "mp4"}`; anchor.click(); }
// 多画幅版本沿用同一导出任务产物，直接下载对应尺寸文件。
function downloadVariant(size: string) {
  if (!record.value?.video || !record.value.exportedVariants?.includes(size)) return;
  const anchor = document.createElement("a"); anchor.href = `${props.apiBase}/api/anime/edits/${record.value.id}/film-variant/${size}`; anchor.download = `anime-edited-${size}.${record.value.video.format === "webm" ? "webm" : "mp4"}`; anchor.click();
}

// 输入框编辑时不拦截快捷键；剪辑视图隐藏后不影响原画播放器。
function handleKey(event: KeyboardEvent) {
  if (!props.active) return;
  // 拖拽进行中不响应任何快捷键，避免撤销/分割与进行中的拖拽交错执行。
  if (dragging) return;
  // 输入中按保存快捷键先提交当前字段，文字撤销等其他组合键仍由原生输入框处理。
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") { event.preventDefault(); if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) event.target.blur(); void saveDraft(); return; }
  if (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[contenteditable=true]")) return;
  // 空格留给聚焦按钮的原生点击，避免键盘保存或切换页签时误启动播放器。
  if (event.code === "Space" && event.target instanceof HTMLElement && event.target.closest("button,a,[role=button]")) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); travelHistory(event.shiftKey); }
  else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") { event.preventDefault(); travelHistory(true); }
  else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") { event.preventDefault(); splitClip(); }
  else if (event.code === "Space") { event.preventDefault(); void toggle(); }
  else if (["Delete", "Backspace"].includes(event.key) && !locked.value) { event.preventDefault(); deleteSelection(); }
  else if (event.shiftKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); nudgeSelection(event.key === "ArrowLeft" ? -1 : 1, event.altKey ? 10 : 1); }
  else if (event.key === "ArrowLeft") { event.preventDefault(); seek(currentFrame.value - 1); }
  else if (event.key === "ArrowRight") { event.preventDefault(); seek(currentFrame.value + 1); }
}

// 有本地缓存之外的未保存编辑时仍提醒关闭，避免用户误以为已经服务端保存。
function beforeUnload(event: BeforeUnloadEvent) { if (dirty.value) { persistWorkspace(); event.preventDefault(); event.returnValue = ""; } }

// 时间线内容变化清理解码缓存，并把超出新范围的播放头移回有效帧。
watch(draft, () => { previewRevision.value++; persistWorkspace(); seek(Math.min(currentFrame.value, frameCount.value) || 1); }, { deep: true, flush: "post" });
// 配乐或恢复的草稿引用新素材时按需读取波形，已有波形不重复请求。
watch(() => draft.value.audio.map((track) => track.mediaId).join("|"), () => { for (const track of draft.value.audio) void loadWaveform(track.mediaId); }, { immediate: true });
// 源原画重绘后使所有相关片段的预览缓存失效。
watch(() => props.projects.map((item) => `${item.id}:${item.updatedAt}`).join("|"), () => { previewRevision.value++; });
// 请求期间通知父页禁用视图切换，避免未完成操作期间重新发起入口操作。
watch(busy, (value) => emit("busy", value), { flush: "sync" });
// 隐藏视图停止播放及轮询；重新进入只刷新保存状态，保留屏幕时间线。
watch(() => props.active, async (value) => {
  const version = ++statusVersion;
  if (!value) { stop(); clearTimeout(pollTimer); pointerCleanup?.(); persistWorkspace(); return; }
  if (record.value) {
    const id = record.value.id;
    try { const latest = await request<VideoEdit>(`edits/${id}`); if (!disposed && version === statusVersion && record.value?.id === id) applyStatus(latest); }
    catch (cause) { if (!disposed && version === statusVersion) error.value = cause instanceof Error ? cause.message : "状态刷新失败"; }
    if (version === statusVersion) schedulePoll();
  }
});
// 从片段或上下文节点进入时，将该素材加入当前剪辑，初次加载则延后到草稿恢复之后。
watch(() => props.sourceSequence, () => { const id = props.initialSourceId; if (!id) return; if (locked.value) pendingSource = id; else addSource(id); });
// 初始化重试或导出结束后再消费待加入素材，读取失败不会丢掉原入口的请求。
watch([locked, () => props.active], ([value, active]) => { if (!value && active && pendingSource) { const id = pendingSource; pendingSource = ""; addSource(id); } });

// 初始化失败不覆盖本机缓存，服务恢复后可显式重试读取。
async function initializeWorkspace() {
  initializing.value = true; error.value = "";
  try {
    try { const local = JSON.parse(localStorage.getItem("anime-editor-workspaces") || "{}"); if (local && typeof local === "object" && !Array.isArray(local)) workspaces.value = local; } catch { /* 损坏缓存不影响服务端草稿。 */ }
    const loaded = await Promise.all([request<EditSummary[]>("edits"), request<MediaAsset[]>("media")]); summaries.value = loaded[0]; assets.value = loaded[1];
    let active = ""; try { active = localStorage.getItem("anime-active-edit") || ""; } catch { /* 无记录时新建空白时间线。 */ }
    await openEdit(summaries.value.some((item) => item.id === active) ? active : "");
  } catch (cause) { if (!disposed) error.value = cause instanceof Error ? cause.message : "剪辑工作台加载失败"; }
  finally { initializing.value = false; persistWorkspace(); }
}

// 只在首次进入剪辑视图读取列表，优先恢复最近草稿及其本地未保存输入。
onMounted(() => {
  window.addEventListener("keydown", handleKey); window.addEventListener("beforeunload", beforeUnload);
  // 尺寸变化由真实布局通知，手机与桌面切换无需固定延时重新测量。
  screenObserver = new ResizeObserver((entries) => { if (entries[0]) screenHeight.value = entries[0].contentRect.height; });
  if (screen.value) screenObserver.observe(screen.value);
  void initializeWorkspace();
});

// 离开工坊释放播放器之外的查询、请求和拖动监听，已启动导出仍保存在服务端。
onUnmounted(() => { persistWorkspace(); disposed = true; upload?.abort(); screenObserver?.disconnect(); pointerCleanup?.(); clearTimeout(pollTimer); requests.abort(); window.removeEventListener("keydown", handleKey); window.removeEventListener("beforeunload", beforeUnload); emit("busy", false); });
</script>

<template>
  <section class="video-editor" aria-label="视频剪辑工作台">
    <!-- 草稿选择、保存及独立 MP4 交付 -->
    <header class="edit-header"><div class="edit-heading"><span class="edit-mark">✂</span><div><h2>视频剪辑 <small>EDIT STUDIO</small></h2><p>{{ initializing ? '正在恢复工作区…' : dirty ? '有未保存更改 · 已在本机缓存' : record ? `草稿已保存 · v${baseRevision}` : '从素材库加入片段，开始讲述故事' }}</p></div></div><div class="edit-actions"><select aria-label="选择剪辑草稿" :value="record?.id || ''" :disabled="busy || initializing" @change="openEdit(($event.target as HTMLSelectElement).value)"><option value="">新建剪辑</option><option v-for="item in summaries" :key="item.id" :value="item.id">{{ item.title }} · {{ item.clipCount }} 段{{ item.status === 'exporting' ? ' · 导出中' : '' }}</option></select><button :disabled="locked || !sources.length" title="按上下文顺序把全部已完成片段加入主轨" @click="assembleStory">一键成片</button><button :disabled="locked" @click="saveDraft()">{{ busy && uploadProgress < 0 ? '正在处理…' : '保存草稿' }}</button><button :disabled="locked" @click="saveDraft(true)">另存为新剪辑</button><button v-if="record" :disabled="busy || exporting" @click="reloadEdit">重新读取</button><button class="export-button" :disabled="locked || !frameCount || !canEncode" @click="exportVideo">{{ exporting ? '正在导出…' : '导出 MP4' }}</button></div></header>
    <!-- 明确放弃未保存内容后才重新读取服务端草稿 -->
    <div v-if="reloadPending" class="edit-confirm" role="alertdialog" aria-labelledby="reload-edit-title"><div><strong id="reload-edit-title">放弃当前未保存更改？</strong><p>重新读取将恢复服务端版本。选择继续编辑会保留当前时间线。</p></div><button @click="reloadPending = false">继续编辑</button><button :disabled="busy" @click="record && openEdit(record.id, true)">放弃更改并读取</button></div>
    <div v-if="outOfRange.length" class="timeline-issues" role="status"><strong>有 {{ outOfRange.length }} 处轨道需要调整</strong><button v-for="issue in outOfRange" :key="issue.id" @click="issue.kind === 'audio' ? selectAudio(issue.id) : selectSubtitle(issue.id)">{{ issue.label }} · 点击定位</button></div>
    <p v-if="error" class="edit-error" role="alert">{{ error }}<button v-if="!workspaceReady" :disabled="initializing" @click="initializeWorkspace">重试读取</button><button @click="error = ''" aria-label="关闭剪辑错误">×</button></p><p v-if="notice" class="edit-notice" role="status">{{ notice }}</p>
    <div v-if="exporting || record?.error || record?.video" class="export-state"><template v-if="exporting"><span>正在编码与校验 · {{ record?.completedClips }} / {{ draft.clips.length }} 段</span><progress :value="record?.completedClips" :max="draft.clips.length" aria-label="剪辑导出进度" /><button :disabled="busy" @click="cancelExport">取消导出</button></template><span v-else-if="record?.error" class="edit-warning">{{ record.error }}</span><span v-else>{{ currentExport ? '当前时间线已导出' : '时间线已修改，上次成品仍保留' }}</span><button v-if="record?.video" :disabled="exporting" @click="downloadVideo">{{ currentExport ? '下载成品' : '下载上次成品' }} · {{ record.video.duration.toFixed(2) }} 秒</button><template v-if="record?.exportedVariants?.length"><button v-for="size in record.exportedVariants" :key="size" :disabled="exporting" @click="downloadVariant(size)">下载 {{ size }} 版本</button></template></div>
    <div v-if="uploadProgress >= 0" class="upload-state" role="status"><span>{{ uploadProgress < 100 ? `正在上传素材 ${uploadProgress}%` : '上传完成，正在转码和校验…' }}</span><progress :value="uploadProgress" max="100" aria-label="本地素材上传进度" /><button @click="upload?.abort()">取消导入</button></div><input ref="uploadInput" type="file" :accept="uploadKind === 'video' ? 'video/*,.mp4,.mov,.mkv,.webm' : 'audio/*,.mp3,.wav,.m4a,.flac'" class="hidden-input" aria-label="选择本地媒体文件" @change="importMedia" /><input ref="subtitleInput" type="file" accept=".srt" class="hidden-input" aria-label="选择 SRT 字幕文件" @change="importSubtitles" /><div class="editor-panels">
      <!-- 视频、配乐及字幕素材入口，上传转码成功后才进入素材库 -->
      <aside class="media-panel" aria-label="剪辑素材库">
        <div class="section-heading"><h3>素材与文字</h3><span>{{ assets.length + sources.length }} 个素材</span></div>
        <div class="media-tabs"><button :class="{ chosen: mediaTab === 'video' }" @click="mediaTab = 'video'">视频</button><button :class="{ chosen: mediaTab === 'audio' }" @click="mediaTab = 'audio'">配乐</button><button :class="{ chosen: mediaTab === 'subtitles' }" @click="mediaTab = 'subtitles'">字幕</button></div>
        <template v-if="mediaTab !== 'subtitles'"><input v-model="search" aria-label="搜索剪辑素材" placeholder="搜索素材名称" /><div class="media-import-actions"><button :disabled="locked || !canEncode" @click="chooseUpload(mediaTab === 'audio' ? 'audio' : 'video')">{{ mediaTab === 'audio' ? '导入配乐' : '导入本地视频' }}</button></div><div v-if="mediaTab === 'audio'" class="tts-panel"><button :disabled="locked" @click="toggleTts">{{ ttsOpen ? '收起语音合成' : '语音合成 · 添加配音' }}</button><template v-if="ttsOpen"><label>配音文字<textarea v-model="ttsText" rows="2" maxlength="1000" aria-label="配音文字" placeholder="输入旁白或对白，最多 1000 字" :disabled="ttsBusy || locked" /></label><label>系统音色<select v-model="ttsVoice" aria-label="配音音色" :disabled="ttsBusy || locked || !ttsVoices.length"><option v-if="!ttsVoices.length" value="">{{ ttsLoaded ? '未检测到系统音色' : '正在读取系统音色…' }}</option><option v-for="voice in ttsVoices" :key="voice" :value="voice">{{ voice }}</option></select></label><div class="trim-fields"><label>语速<input v-model.number="ttsRate" type="number" min="-10" max="10" step="1" aria-label="配音语速" :disabled="ttsBusy || locked" /></label><label>&nbsp;<button :disabled="ttsBusy || locked || !ttsText.trim() || !frameCount" @click="synthesizeTts">{{ ttsBusy ? '合成中…' : '合成并加入配音轨' }}</button></label></div><p class="panel-hint">{{ ttsEngine ? `系统语音引擎：${ttsEngine}` : '使用系统语音合成，生成后按播放头位置加入配音轨。' }}</p></template></div><p class="panel-hint">{{ mediaTab === 'audio' ? '加入配乐轨，可调整源区间、音量、循环和淡化。' : '视频导入统一为 30 fps、最长边 1920px，素材保存在服务端。' }}</p>
          <div class="media-list">
            <article v-for="asset in visibleAssets" :key="asset.id" class="media-card" :draggable="!locked" @dragstart="$event.dataTransfer?.setData('application/x-anime-media', asset.id)"><div class="media-cover" :class="{ 'audio-cover': asset.kind === 'audio' }"><img v-if="asset.kind === 'video'" :src="`${apiBase}/api/anime/media/${asset.id}/thumbnail.png`" :alt="asset.name" loading="lazy" /><b v-else>♫</b><span>{{ asset.duration.toFixed(2) }}s</span><button :disabled="locked || (asset.kind === 'audio' && !frameCount)" :aria-label="`将${asset.name}加入${asset.kind === 'video' ? '主轨' : '配乐轨'}`" @click="asset.kind === 'video' ? addVideo(asset.id) : addMusic(asset.id)">＋</button></div><strong :title="asset.name">{{ asset.name }}</strong><small>{{ asset.kind === 'video' ? `${asset.frameCount} 帧 · ${asset.fps} fps` : '音频素材' }}{{ asset.kind === 'video' && asset.hasAudio ? ' · 含原声' : '' }}</small></article>
            <template v-if="mediaTab === 'video'"><article v-for="source in visibleSources" :key="source.id" class="media-card" :draggable="!locked" @dragstart="$event.dataTransfer?.setData('application/x-anime-project', source.id)"><div class="media-cover"><img :src="sourceUrl(source.id, 1)" :alt="source.title" loading="lazy" /><span>{{ (source.frameCount / source.fps).toFixed(2) }}s</span><button :disabled="locked" :aria-label="`将${source.title}加入主轨`" @click="addSource(source.id)">＋</button></div><strong>{{ source.title }}</strong><small>工坊原画 · {{ source.frameCount }} 帧</small></article></template>
          </div><div v-if="!visibleAssets.length && (mediaTab === 'audio' || !visibleSources.length)" class="media-empty"><span>{{ mediaTab === 'audio' ? '♫' : '▧' }}</span><p>{{ search ? '没有匹配的素材' : '点击上方按钮导入本地素材' }}</p><small>单个文件最大 512 MB / 10 分钟。</small></div>
        </template>
        <template v-else><div class="subtitle-actions"><button :disabled="locked || !frameCount" @click="addSubtitle">添加字幕</button><button :disabled="locked || !frameCount" @click="subtitleInput?.click()">导入 SRT</button><button :disabled="!draft.subtitles.length" @click="downloadSubtitles">导出 SRT</button></div><p class="panel-hint">在播放头添加文字，或导入 UTF-8 SRT。字幕将烧录到最终画面。</p><div class="subtitle-list"><button v-for="caption in draft.subtitles" :key="caption.id" :class="{ chosen: caption.id === selectedSubtitleId }" @click="selectSubtitle(caption.id)"><small>{{ caption.startTime.toFixed(2) }} → {{ caption.endTime.toFixed(2) }}s</small><span>{{ caption.text }}</span></button></div><p v-if="!draft.subtitles.length" class="property-empty">还没有字幕，先在主轨加入视频或原画片段。</p></template>
      </aside>
      <!-- 统一时钟预览原画、视频原声、配乐和字幕 -->
      <main class="edit-preview"><div class="section-heading"><h3>播放器</h3><span>{{ draft.size }} · {{ draft.fps }} fps</span></div><div class="preview-box"><div ref="screen" class="edit-screen" :style="previewStyle"><canvas ref="canvas" v-show="frameCount" aria-label="剪辑画面预览" /><div v-for="caption in activeSubtitles" :key="caption.id" class="subtitle-overlay" :style="subtitleStyleFor(caption)">{{ caption.text }}</div><div v-if="fadeOverlay > 0" class="fade-overlay" :style="{ opacity: fadeOverlay }" aria-hidden="true" /><div v-if="!frameCount" class="preview-empty"><span>▷</span><h3>让片段，成为故事。</h3><p>将素材加入下方时间线，预览你的剪辑。</p></div><span v-if="loading && frameCount" class="preview-loading">正在解码…</span></div></div><p v-if="previewError" class="edit-warning" role="alert">{{ previewError }}</p><div class="edit-transport"><span class="edit-timecode">{{ ((currentFrame - 1) / draft.fps).toFixed(3) }} <i>/ {{ duration.toFixed(3) }}s</i></span><div><button :disabled="!frameCount" aria-label="剪辑上一帧" @click="seek(currentFrame - 1)">|‹</button><button class="preview-play" :disabled="!frameCount" :aria-label="playing ? '暂停剪辑预览' : '播放剪辑预览'" @click="toggle">{{ playing ? 'Ⅱ' : '▷' }}</button><button :disabled="!frameCount" aria-label="剪辑下一帧" @click="seek(currentFrame + 1)">›|</button></div><label><input v-model="loop" type="checkbox" />循环</label></div><input class="preview-scrubber" type="range" min="1" :max="Math.max(1, frameCount)" :value="currentFrame" :disabled="!frameCount" aria-label="剪辑播放位置" @input="seek(Number(($event.target as HTMLInputElement).value))" /><p class="preview-help">空格 播放 / 暂停 · ← → 逐帧 · Shift+← → 微调配乐/字幕（Alt 十帧） · Ctrl B 分割 · Ctrl Z 撤销 · Ctrl S 保存</p></main>
      <!-- 选中片段属性与整部作品输出参数 -->
      <aside class="properties-panel" aria-label="剪辑属性">
        <div class="section-heading"><h3>画面与轨道</h3><span>{{ selected || selectedAudio || selectedSubtitle ? '已选中' : '作品设置' }}</span></div>
        <label>作品名称<input aria-label="剪辑作品名称" :value="draft.title" maxlength="200" :disabled="locked" @change="changeSettings({ title: ($event.target as HTMLInputElement).value }); restoreField($event, draft.title)" /></label>
        <div class="output-settings"><label>画幅<select aria-label="剪辑输出画幅" :value="draft.size" :disabled="locked" @change="changeSettings({ size: ($event.target as HTMLSelectElement).value }); restoreField($event, draft.size)"><option value="1536x864">16:9 · 横屏</option><option value="864x1536">9:16 · 竖屏</option><option value="1024x1024">1:1 · 方形</option><option value="1536x1024">3:2 · 横屏</option></select></label><label>帧率<input aria-label="剪辑输出帧率" type="number" min="1" max="240" :value="draft.fps" :disabled="locked" @change="changeSettings({ fps: Number(($event.target as HTMLInputElement).value) }); restoreField($event, draft.fps)" /></label></div><div class="output-settings"><label>导出格式<select aria-label="剪辑导出格式" :value="draft.format || 'mp4'" :disabled="locked" @change="changeSettings({ format: ($event.target as HTMLSelectElement).value as EditFormat }); restoreField($event, draft.format || 'mp4')"><option value="mp4">MP4 · H.264</option><option value="webm">WebM · VP9</option></select></label><label>画质<select aria-label="剪辑导出画质" :value="draft.crf ?? 18" :disabled="locked" @change="changeSettings({ crf: Number(($event.target as HTMLSelectElement).value) }); restoreField($event, draft.crf ?? 18)"><option :value="16">高画质</option><option :value="18">标准</option><option :value="24">小体积</option></select></label></div><div class="output-settings"><label>编码速度<select aria-label="剪辑编码速度" :value="draft.preset || 'fast'" :disabled="locked" @change="changeSettings({ preset: ($event.target as HTMLSelectElement).value as EditPreset }); restoreField($event, draft.preset || 'fast')"><option value="veryfast">最快</option><option value="fast">快速</option><option value="medium">均衡</option><option value="slow">高压缩</option></select></label></div><div class="output-settings"><label>留边填充<select aria-label="剪辑留边填充" :value="draft.background || 'black'" :disabled="locked" @change="changeSettings({ background: ($event.target as HTMLSelectElement).value as EditBackground }); restoreField($event, draft.background || 'black')"><option value="black">黑色留边</option><option value="blur">模糊背景填充</option></select></label><div class="variant-picker"><span>附加画幅（同步导出）</span><div><label v-for="size in variantSizes.filter((item) => item !== draft.size)" :key="size" class="inline-check"><input type="checkbox" :checked="draft.variants?.includes(size) || false" :disabled="locked" @change="changeSettings({ variants: ($event.target as HTMLInputElement).checked ? [...(draft.variants || []), size] : (draft.variants || []).filter((item) => item !== size) })" />{{ size }}</label></div></div></div><label class="inline-check"><input aria-label="响度标准化" type="checkbox" :checked="Boolean(draft.normalizeAudio)" :disabled="locked" @change="changeSettings({ normalizeAudio: ($event.target as HTMLInputElement).checked }); restoreField($event, Boolean(draft.normalizeAudio))" />响度标准化到 -16 LUFS</label><label class="inline-check"><input aria-label="原声闪避" type="checkbox" :checked="Boolean(draft.ducking)" :disabled="locked" @change="changeSettings({ ducking: ($event.target as HTMLInputElement).checked }); restoreField($event, Boolean(draft.ducking))" />原声或配音出现时压低配乐</label><p class="panel-hint">等比缩放，黑色补边。输出 {{ frameCount }} 帧 / {{ duration.toFixed(3) }} 秒。</p>
        <div v-if="selected && selectedSource" class="clip-properties"><h4>{{ selectedSource.title }}</h4><small>源素材 {{ selectedSource.frameCount }} 帧 · {{ selected.sourceFps }} fps</small><div class="trim-fields"><label>起始帧<input aria-label="片段起始帧" type="number" min="1" :max="selected.endFrame" :value="selected.startFrame" :disabled="locked" @change="updateClip({ startFrame: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selected.startFrame)" /></label><label>结束帧<input aria-label="片段结束帧" type="number" :min="selected.startFrame" :max="selectedSource.frameCount" :value="selected.endFrame" :disabled="locked" @change="updateClip({ endFrame: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selected.endFrame)" /></label></div><div class="trim-fields"><label>播放速度<select aria-label="片段播放速度" :value="selected.speed" :disabled="locked" @change="updateClip({ speed: Number(($event.target as HTMLSelectElement).value) }); restoreField($event, selected.speed)"><option v-for="speed in [0.25, 0.5, 1, 1.5, 2, 3, 4]" :key="speed" :value="speed">{{ speed }}×{{ speed === 1 ? ' · 原速' : '' }}</option></select></label><label>补帧方式<select aria-label="片段补帧方式" :value="selected.interpolate || ''" :disabled="locked" @change="updateClip({ interpolate: (($event.target as HTMLSelectElement).value || undefined) as InterpolationMode | undefined }); restoreField($event, selected.interpolate || '')"><option v-for="option in interpolationOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label></div><div class="trim-fields"><label>淡入 / 秒<input aria-label="片段淡入时长" type="number" min="0" max="2" step="0.1" :value="selected.fadeIn ?? 0" :disabled="locked" @change="updateClip({ fadeIn: Number(($event.target as HTMLInputElement).value) || undefined }); restoreField($event, selected.fadeIn ?? 0)" /></label><label>淡出 / 秒<input aria-label="片段淡出时长" type="number" min="0" max="2" step="0.1" :value="selected.fadeOut ?? 0" :disabled="locked" @change="updateClip({ fadeOut: Number(($event.target as HTMLInputElement).value) || undefined }); restoreField($event, selected.fadeOut ?? 0)" /></label></div><div class="trim-fields"><label>与上一段叠化 / 秒<input aria-label="片段入场转场时长" type="number" min="0" max="2" step="0.1" :value="selected.transition ?? 0" :disabled="locked || draft.clips[0]?.id === selected.id" @change="updateClip({ transition: Number(($event.target as HTMLInputElement).value) || undefined }); restoreField($event, selected.transition ?? 0)" /></label><label>镜头运动<select aria-label="片段镜头运动" :value="selected.motion || ''" :disabled="locked" @change="updateClip({ motion: (($event.target as HTMLSelectElement).value || undefined) as Motion | undefined }); restoreField($event, selected.motion || '')"><option value="">固定机位</option><option value="zoomIn">缓推近</option><option value="zoomOut">缓拉远</option><option value="panLeft">向左平移</option><option value="panRight">向右平移</option></select></label></div><div class="trim-fields color-fields"><label>亮度 · {{ (selected.color?.brightness ?? 0).toFixed(2) }}<input aria-label="片段亮度" type="range" min="-0.5" max="0.5" step="0.05" :value="selected.color?.brightness ?? 0" :disabled="locked" @change="updateClipColor('brightness', Number(($event.target as HTMLInputElement).value)); restoreField($event, selected.color?.brightness ?? 0)" /></label><label>对比度 · {{ (selected.color?.contrast ?? 1).toFixed(2) }}<input aria-label="片段对比度" type="range" min="0" max="2" step="0.05" :value="selected.color?.contrast ?? 1" :disabled="locked" @change="updateClipColor('contrast', Number(($event.target as HTMLInputElement).value)); restoreField($event, selected.color?.contrast ?? 1)" /></label><label>饱和度 · {{ (selected.color?.saturation ?? 1).toFixed(2) }}<input aria-label="片段饱和度" type="range" min="0" max="2" step="0.05" :value="selected.color?.saturation ?? 1" :disabled="locked" @change="updateClipColor('saturation', Number(($event.target as HTMLInputElement).value)); restoreField($event, selected.color?.saturation ?? 1)" /></label></div><div class="keyframe-panel"><div class="keyframe-heading"><span>镜头关键帧</span><button :disabled="locked || (selected.keyframes?.length || 0) >= 8" @click="addKeyframe">{{ selected.keyframes?.length ? '在播放头添加关键帧' : '添加首尾关键帧' }}</button><button v-if="selected.keyframes?.length" :disabled="locked" @click="updateClip({ keyframes: undefined })">清除</button></div><p class="panel-hint">关键帧优先于镜头运动预设；缩放 1–2，水平/垂直位置 0–1。</p><div v-for="(frame, index) in selected.keyframes" :key="index" class="keyframe-row"><label>时间/秒<input aria-label="关键帧时间" type="number" min="0" step="0.05" :value="frame.time" :disabled="locked" @change="updateKeyframe(index, 'time', Number(($event.target as HTMLInputElement).value)); restoreField($event, frame.time)" /></label><label>缩放<input aria-label="关键帧缩放" type="number" min="1" max="2" step="0.05" :value="frame.scale" :disabled="locked" @change="updateKeyframe(index, 'scale', Number(($event.target as HTMLInputElement).value)); restoreField($event, frame.scale)" /></label><label>水平<input aria-label="关键帧水平位置" type="number" min="0" max="1" step="0.05" :value="frame.x" :disabled="locked" @change="updateKeyframe(index, 'x', Number(($event.target as HTMLInputElement).value)); restoreField($event, frame.x)" /></label><label>垂直<input aria-label="关键帧垂直位置" type="number" min="0" max="1" step="0.05" :value="frame.y" :disabled="locked" @change="updateKeyframe(index, 'y', Number(($event.target as HTMLInputElement).value)); restoreField($event, frame.y)" /></label><button :disabled="locked" aria-label="删除关键帧" @click="removeKeyframe(index)">删</button></div></div><p v-if="selected.transition" class="panel-hint">与上一段叠化 {{ (transitionFrameCount(selected, draft.fps) / draft.fps).toFixed(2) }} 秒，会缩短总时长。</p><label v-if="selectedSource.hasAudio">原声音量 · {{ Math.round((selected.volume ?? 1) * 100) }}%<input aria-label="视频原声音量" type="range" min="0" max="1" step="0.05" :value="selected.volume ?? 1" :disabled="locked" @change="updateClip({ volume: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selected.volume ?? 1)" /></label><div v-if="selectedSource.hasAudio" class="trim-fields"><label>原声淡入 / 秒<input aria-label="原声淡入时长" type="number" min="0" max="2" step="0.1" :value="selected.audioFadeIn ?? 0" :disabled="locked" @change="updateClip({ audioFadeIn: Number(($event.target as HTMLInputElement).value) || undefined }); restoreField($event, selected.audioFadeIn ?? 0)" /></label><label>原声淡出 / 秒<input aria-label="原声淡出时长" type="number" min="0" max="2" step="0.1" :value="selected.audioFadeOut ?? 0" :disabled="locked" @change="updateClip({ audioFadeOut: Number(($event.target as HTMLInputElement).value) || undefined }); restoreField($event, selected.audioFadeOut ?? 0)" /></label></div><label v-if="selectedSource.hasAudio" class="inline-check"><input aria-label="原声降噪" type="checkbox" :checked="Boolean(selected.noiseReduction)" :disabled="locked" @change="updateClip({ noiseReduction: ($event.target as HTMLInputElement).checked || undefined }); restoreField($event, Boolean(selected.noiseReduction))" />原声降噪（低强度频谱降噪）</label><p class="panel-hint">保留 {{ selected.endFrame - selected.startFrame + 1 }} 个源帧 → {{ (outputFrames(selected, draft.fps) / draft.fps).toFixed(3) }} 秒{{ selectedSource.hasAudio ? '，原声随裁剪和变速同步；音量 0 为静音。' : '' }}</p><div class="property-actions"><button :disabled="locked" @click="updateClip({ startFrame: 1, endFrame: selectedSource.frameCount, speed: 1 })">恢复完整片段</button><button v-if="selected.projectId" :disabled="busy" @click="emit('openSource', selected.projectId)">查看原片段</button></div></div>
        <div v-if="selectedAudio" class="clip-properties"><h4>音频 · {{ assets.find(item => item.id === selectedAudio?.mediaId)?.name }}</h4><label>音频角色<select aria-label="音频角色" :value="selectedAudio.role || 'music'" :disabled="locked" @change="updateAudio({ role: ($event.target as HTMLSelectElement).value as AudioRole }); restoreField($event, selectedAudio.role || 'music')"><option value="music">配乐</option><option value="voice">配音（自动闪避配乐）</option></select></label><div class="trim-fields"><label>时间线起点 / 秒<input aria-label="配乐时间线起点" type="number" step="0.01" min="0" :value="selectedAudio.startTime" :disabled="locked" @change="updateAudio({ startTime: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.startTime)" /></label><label>播放长度 / 秒<input aria-label="配乐播放长度" type="number" step="0.01" min="0.01" :value="selectedAudio.duration" :disabled="locked" @change="updateAudio({ duration: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.duration)" /></label></div><div class="trim-fields"><label>源起点 / 秒<input aria-label="配乐源起点" type="number" step="0.01" min="0" :value="selectedAudio.sourceStart" :disabled="locked" @change="updateAudio({ sourceStart: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.sourceStart)" /></label><label>源终点 / 秒<input aria-label="配乐源终点" type="number" step="0.01" min="0" :value="selectedAudio.sourceEnd" :disabled="locked" @change="updateAudio({ sourceEnd: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.sourceEnd)" /></label></div><label class="inline-check"><input aria-label="配乐循环" type="checkbox" :checked="selectedAudio.loop" :disabled="locked" @change="updateAudio({ loop: ($event.target as HTMLInputElement).checked }); restoreField($event, selectedAudio.loop)" />循环选中的源区间</label><label>配乐音量 · {{ Math.round(selectedAudio.volume * 100) }}%<input aria-label="配乐音量" type="range" min="0" max="1" step="0.05" :value="selectedAudio.volume" :disabled="locked" @change="updateAudio({ volume: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.volume)" /></label><div class="trim-fields"><label>淡入 / 秒<input aria-label="配乐淡入时长" type="number" step="0.1" min="0" :value="selectedAudio.fadeIn" :disabled="locked" @change="updateAudio({ fadeIn: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.fadeIn)" /></label><label>淡出 / 秒<input aria-label="配乐淡出时长" type="number" step="0.1" min="0" :value="selectedAudio.fadeOut" :disabled="locked" @change="updateAudio({ fadeOut: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedAudio.fadeOut)" /></label></div><div class="property-actions"><button :disabled="locked" @click="deleteSelection">删除配乐</button></div></div>
        <div v-if="selectedSubtitle" class="clip-properties"><h4>字幕文字</h4><label><textarea aria-label="字幕内容" rows="3" maxlength="1000" :value="selectedSubtitle.text" :disabled="locked" @change="updateSubtitle({ text: ($event.target as HTMLTextAreaElement).value }); restoreField($event, selectedSubtitle.text)" /></label><div class="trim-fields"><label>字幕轨<select aria-label="字幕轨道" :value="selectedSubtitle.track ?? 0" :disabled="locked" @change="updateSubtitle({ track: Number(($event.target as HTMLSelectElement).value) }); restoreField($event, selectedSubtitle.track ?? 0)"><option :value="0">轨 1（底层）</option><option :value="1">轨 2（中层）</option><option :value="2">轨 3（顶层）</option></select></label><label>标题模板<select aria-label="字幕标题模板" :value="selectedSubtitle.template || ''" :disabled="locked" @change="updateSubtitle({ template: (($event.target as HTMLSelectElement).value || undefined) as TitleTemplate | undefined }); restoreField($event, selectedSubtitle.template || '')"><option value="">无</option><option value="title">片头标题</option><option value="lower-third">左下条幅</option><option value="quote">引文字幕</option></select></label></div><div class="trim-fields"><label>开始 / 秒<input aria-label="字幕开始时间" type="number" min="0" step="0.01" :value="selectedSubtitle.startTime" :disabled="locked" @change="updateSubtitle({ startTime: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedSubtitle.startTime)" /></label><label>结束 / 秒<input aria-label="字幕结束时间" type="number" min="0" step="0.01" :value="selectedSubtitle.endTime" :disabled="locked" @change="updateSubtitle({ endTime: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedSubtitle.endTime)" /></label></div><label>文字位置<select aria-label="字幕位置" :value="selectedSubtitle.position" :disabled="locked" @change="updateSubtitle({ position: ($event.target as HTMLSelectElement).value as Subtitle['position'] }); restoreField($event, selectedSubtitle.position)"><option value="bottom">底部</option><option value="center">居中</option><option value="top">顶部</option></select></label><div class="trim-fields"><label>字幕字体<select aria-label="字幕字体" :value="selectedSubtitle.font || 'hei'" :disabled="locked" @change="updateSubtitle({ font: ($event.target as HTMLSelectElement).value as SubtitleFont }); restoreField($event, selectedSubtitle.font || 'hei')"><option value="hei">黑体</option><option value="song">宋体</option><option value="kai">楷体</option></select></label><label>文字粗细<select aria-label="字幕粗细" :value="selectedSubtitle.fontWeight || 'normal'" :disabled="locked" @change="updateSubtitle({ fontWeight: ($event.target as HTMLSelectElement).value as 'normal' | 'bold' }); restoreField($event, selectedSubtitle.fontWeight || 'normal')"><option value="normal">常规</option><option value="bold">粗体</option></select></label></div><label class="inline-check"><input aria-label="字幕描边" type="checkbox" :checked="selectedSubtitle.outline !== false" :disabled="locked" @change="updateSubtitle({ outline: ($event.target as HTMLInputElement).checked }); restoreField($event, selectedSubtitle.outline !== false)" />文字描边</label><div class="trim-fields"><label>字号 / 画面高度%<input aria-label="字幕字号" type="number" min="2" max="12" step="0.5" :value="selectedSubtitle.fontSize" :disabled="locked" @change="updateSubtitle({ fontSize: Number(($event.target as HTMLInputElement).value) }); restoreField($event, selectedSubtitle.fontSize)" /></label><label>文字颜色<input aria-label="字幕颜色" type="color" :value="selectedSubtitle.color" :disabled="locked" @change="updateSubtitle({ color: ($event.target as HTMLInputElement).value }); restoreField($event, selectedSubtitle.color)" /></label></div><label class="inline-check"><input aria-label="字幕背景" type="checkbox" :checked="selectedSubtitle.background" :disabled="locked" @change="updateSubtitle({ background: ($event.target as HTMLInputElement).checked }); restoreField($event, selectedSubtitle.background)" />半透明文字底色</label><p class="panel-hint">支持手动换行，文字按原样烧录。较长文字请手动换行，避免超出画幅。</p><div class="property-actions"><button :disabled="locked" @click="deleteSelection">删除字幕</button></div></div>
        <p v-if="!selected && !selectedAudio && !selectedSubtitle" class="property-empty">选择主视频、配乐或字幕轨道，编辑对应内容。</p><p v-if="!canEncode" class="edit-warning">未检测到 FFmpeg，可先编辑并保存草稿，配置编码器后再导入媒体或导出。</p>
      </aside>
    </div>
    <!-- 主视频、配乐和字幕三轨共用标尺与播放头，独立选择和编辑 -->
    <section class="timeline-panel" aria-label="剪辑时间线">
      <div class="timeline-toolbar"><div class="timeline-tools"><button :disabled="locked || !undoStack.length" aria-label="撤销剪辑" title="撤销 Ctrl Z" @click="travelHistory()">↶</button><button :disabled="locked || !redoStack.length" aria-label="重做剪辑" title="重做 Ctrl Shift Z" @click="travelHistory(true)">↷</button><span class="tool-divider" /><button :disabled="locked || !frameCount" @click="splitClip">✂ 分割</button><button :disabled="locked || !selected || draft.clips.length >= 100" @click="duplicateClip">复制</button><button :disabled="locked || (!selected && !selectedAudio && !selectedSubtitle)" @click="deleteSelection">删除</button><button :disabled="locked || !selected || draft.clips[0]?.id === selectedId" aria-label="前移片段" @click="moveClip(selectedId, draft.clips.findIndex(item => item.id === selectedId) - 1)">前移</button><button :disabled="locked || !selected || draft.clips[draft.clips.length - 1]?.id === selectedId" aria-label="后移片段" @click="moveClip(selectedId, draft.clips.findIndex(item => item.id === selectedId) + 1)">后移</button></div><div class="timeline-zoom"><span>{{ draft.clips.length }} 段 · {{ draft.audio.length }} 配乐 · {{ draft.subtitles.length }} 字幕</span><label>−<input v-model.number="zoom" type="range" min="20" max="600" step="10" aria-label="时间线缩放" />＋</label><button :disabled="!frameCount" @click="fitTimeline">适配</button></div></div>
      <div ref="timeline" class="timeline-scroll"><div class="timeline-content" :style="{ width: `${trackWidth + 76}px` }"><div class="track-area" :style="{ width: `${trackWidth}px` }">
        <div class="time-ruler" aria-label="剪辑时间标尺" @pointerdown="scrub"><span v-for="time in ruler" :key="time" :style="{ left: `${time * zoom}px` }">{{ time }}s</span></div>
        <div class="video-track" @dragover.prevent @drop="dropClip($event)"><div class="track-name">主视频轨<small>画面 / 原声</small></div><div v-for="(segment, index) in segments" :key="segment.clip.id" class="timeline-clip" :class="{ selected: segment.clip.id === selectedId }" :style="{ width: `${segment.length / draft.fps * zoom}px` }" :draggable="!locked" :data-clip-id="segment.clip.id" :aria-label="`时间线片段 ${index + 1}`" tabindex="0" @click="selectClip(segment.clip.id)" @keydown.enter="selectClip(segment.clip.id)" @dragstart="$event.dataTransfer?.setData('application/x-anime-clip', segment.clip.id)" @dragover.prevent.stop @drop.stop="dropClip($event, index)"><img :src="clipCover(segment.clip)" alt="" draggable="false" loading="lazy" /><div v-if="segment.transitionFrames" class="clip-transition" :style="{ width: `${segment.transitionFrames / segment.length * 100}%` }" aria-hidden="true" /><span v-if="segment.transitionFrames" class="transition-badge">叠化 {{ (segment.transitionFrames / draft.fps).toFixed(1) }}s</span><div class="clip-caption"><strong>{{ clipTitle(segment.clip) }}</strong><small>{{ (segment.length / draft.fps).toFixed(2) }}s · {{ segment.clip.speed }}×</small></div><button class="trim-handle trim-start" :disabled="locked" :aria-label="`裁剪片段 ${index + 1} 起点`" @pointerdown="startTrim($event, segment.clip.id, 'start')" @click.stop>❘</button><button class="trim-handle trim-end" :disabled="locked" :aria-label="`裁剪片段 ${index + 1} 终点`" @pointerdown="startTrim($event, segment.clip.id, 'end')" @click.stop>❘</button></div><div v-if="!draft.clips.length" class="track-empty">＋ 从素材库加入本地视频或工坊片段</div></div>
        <div class="secondary-track audio-track" :style="{ height: `${Math.max(1, draft.audio.length) * 38 + 8}px` }" aria-label="配乐与配音时间线" @dragover.prevent @drop="dropMusic"><div class="track-name">音频轨<small>配乐 / 配音</small></div><button v-for="(track, index) in draft.audio" :key="track.id" class="timed-clip music-clip" :class="{ selected: track.id === selectedAudioId, voice: track.role === 'voice' }" :style="{ left: `${track.startTime * zoom}px`, top: `${index * 38 + 4}px`, width: `${track.duration * zoom}px` }" :aria-label="`选择${track.role === 'voice' ? '配音' : '配乐'} ${index + 1}`" @click="selectAudio(track.id)" @pointerdown="startTimedDrag($event, track.id, 'audio')"><svg v-if="waveforms[track.mediaId]" class="clip-wave" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path :d="waveformPath(track)" vector-effect="non-scaling-stroke" /></svg><span class="music-label">{{ track.role === 'voice' ? '配音' : '♫' }} {{ assets.find(item => item.id === track.mediaId)?.name }} · {{ Math.round(track.volume * 100) }}%</span></button><span v-if="!draft.audio.length" class="track-placeholder">从配乐素材加入音乐，或使用语音合成添加配音</span></div>
        <div class="secondary-track subtitle-track" :style="{ height: `${Math.max(1, ...draft.subtitles.map((item) => (item.track ?? 0) + 1)) * 36 + 10}px` }" aria-label="字幕时间线"><div class="track-name">字幕轨<small>最多三条</small></div><button v-for="(caption, index) in draft.subtitles" :key="caption.id" class="timed-clip caption-clip" :class="{ selected: caption.id === selectedSubtitleId }" :style="{ left: `${caption.startTime * zoom}px`, top: `${(caption.track ?? 0) * 36 + 4}px`, width: `${(caption.endTime - caption.startTime) * zoom}px` }" :aria-label="`选择字幕 ${index + 1}`" @click="selectSubtitle(caption.id)" @pointerdown="startTimedDrag($event, caption.id, 'subtitle')">T{{ (caption.track ?? 0) + 1 }} {{ caption.text }}</button><span v-if="!draft.subtitles.length" class="track-placeholder">在字幕页签添加文字或导入 SRT，支持三条字幕轨同时显示</span></div>
        <div v-if="frameCount" class="playhead" :style="{ left: `${(currentFrame - 1) / draft.fps * zoom}px` }"><i /></div>
      </div></div></div><footer class="timeline-footer"><span>非破坏性剪辑 · 原声 / 配乐混音 · 叠化与运镜 · 字幕烧录</span><span>拖片段排序 · 拖两端裁剪 · 拖配乐和字幕吸附对齐 · Shift+方向键微调</span></footer>
    </section>
  </section>
</template>

<style scoped>
.edit-confirm { display: flex; flex-wrap: wrap; align-items: center; padding: 14px 18px; border-bottom: 1px solid #65533e; background: #3b3025; color: #f3d0a0; }.edit-confirm > div { flex: 1; min-width: 200px; margin: 0 12px 6px 0; }.edit-confirm strong { font-size: 14px; }.edit-confirm p { margin: 6px 0 0; font-size: 12px; line-height: 1.8; }.edit-confirm > button { margin: 3px 8px 3px 0; }.timeline-issues { padding: 10px 18px; border-bottom: 1px solid #65533e; background: #302b26; color: #edbd82; }.timeline-issues > strong { display: block; margin-bottom: 6px; font-size: 13px; }.timeline-issues > button { margin: 3px 8px 3px 0; max-width: 100%; white-space: normal; text-align: left; font-size: 12px; }
.video-editor .hidden-input { display: none !important; }.upload-state { display: flex; align-items: center; flex-wrap: wrap; padding: 12px 18px; border-bottom: 1px solid #353741; color: #6fe1ca; }.upload-state progress { width: 150px; height: 5px; margin: 0 14px; accent-color: #6fe1ca; }.upload-state button { margin-left: auto; }.media-tabs { display: flex; margin: 0 0 13px; padding-bottom: 10px; border-bottom: 1px solid var(--edit-line); }.media-tabs > button { flex: 1; min-width: 0; }.media-tabs > button + button { margin-left: 5px; }.media-tabs .chosen, .subtitle-list .chosen { border-color: var(--edit-accent); color: var(--edit-accent); }.media-import-actions { margin-top: 10px; }.media-import-actions > button { width: 100%; }.audio-cover { display: grid; place-items: center; background: linear-gradient(130deg, #24364b, #344457) !important; }.audio-cover > b { color: #a5c8fa; font-size: 31px; font-weight: 400; }.subtitle-actions { display: flex; flex-wrap: wrap; margin: -3px; }.subtitle-actions > button { margin: 3px; font-size: 12px; }.subtitle-list { max-height: 380px; margin-top: 13px; overflow: auto; }.subtitle-list > button { display: block; width: 100%; margin-bottom: 6px; padding: 9px; text-align: left; }.subtitle-list small { display: block; color: var(--edit-muted); font: 12px monospace; }.subtitle-list span { display: block; overflow: hidden; margin-top: 5px; white-space: nowrap; text-overflow: ellipsis; }.video-editor textarea { width: 100%; resize: vertical; padding: 8px; border: 1px solid var(--edit-line); border-radius: 5px; background: #17191f; color: var(--edit-text); font: inherit; line-height: 1.7; }.video-editor .inline-check { display: flex; align-items: center; margin-top: 14px; }.inline-check input { margin: 0 6px 0 0 !important; }.clip-properties > label > input[type=range] { display: block; width: 100%; margin: 12px 0; height: 4px; }.subtitle-overlay { position: absolute; z-index: 2; left: 50%; max-width: none; padding: 2px 4px; font-family: "Microsoft YaHei", sans-serif; font-weight: 400; line-height: 1.2; white-space: pre; text-align: center; text-shadow: 1px 0 1px #000, -1px 0 1px #000, 0 1px 1px #000, 0 -1px 1px #000; pointer-events: none; }.fade-overlay { position: absolute; inset: 0; z-index: 1; background: #000; pointer-events: none; }.edit-screen { overflow: hidden; }.timeline-content { display: block !important; padding-left: 76px !important; }.video-track { position: relative; }.track-name { position: absolute; left: -76px; top: 10px; width: 76px; padding: 5px 10px; color: #a8adbe; font-size: 12px; line-height: 1.8; }.track-name small { display: block; color: #737d92; font-size: 11px; }.secondary-track { position: relative; min-height: 45px; margin-top: 12px; border: 1px dashed #3d4152; background: #20232d; }.track-placeholder { display: block; padding: 15px; color: #758199; font-size: 12px; }.video-editor .music-clip { display: block; padding-top: 6px; }.clip-wave { position: absolute; left: 3px; top: 3px; width: calc(100% - 6px); height: calc(100% - 6px); color: #a5c8fa; opacity: .5; pointer-events: none; }.clip-wave path { fill: none; stroke: currentColor; stroke-width: 1; vector-effect: non-scaling-stroke; }.music-label { position: relative; }.video-editor .timed-clip { position: absolute; min-width: 1px; min-height: 0; height: 31px; padding: 7px 8px; overflow: hidden; white-space: nowrap; text-align: left; text-overflow: ellipsis; border: 1px solid #637fbb; border-radius: 4px; background: #2a3e65; color: #d4e4ff; font-size: 12px; cursor: ew-resize; touch-action: none; }.video-editor .caption-clip { top: 6px; border-color: #aa8e4f; background: #5a492a; color: #f4dfaf; }.video-editor .timed-clip.selected { border-color: #e8efff; box-shadow: inset 0 0 0 1px #e8efff; }
.video-editor { --edit-bg: #17191f; --edit-panel: #202229; --edit-line: #353741; --edit-text: #e9eaf1; --edit-muted: #9699ab; --edit-accent: #6fe1ca; margin-top: 20px; border: 1px solid var(--edit-line); border-radius: 12px; overflow: hidden; background: var(--edit-bg); color: var(--edit-text); font-size: 14px; }
.video-editor * { box-sizing: border-box; }.video-editor button { min-height: 30px; padding: 6px 10px; border: 1px solid var(--edit-line); border-radius: 5px; background: #2b2d36; color: var(--edit-text); font: inherit; cursor: pointer; }.video-editor button:hover:enabled { border-color: var(--edit-accent); color: var(--edit-accent); }.video-editor button:disabled { opacity: .4; cursor: default; }.video-editor button:focus-visible, .video-editor input:focus-visible, .video-editor select:focus-visible, .timeline-clip:focus-visible { outline: 2px solid var(--edit-accent); outline-offset: 2px; }
.video-editor input:not([type=range]):not([type=checkbox]), .video-editor select { display: block; width: 100%; min-width: 0; padding: 8px 9px; border: 1px solid var(--edit-line); border-radius: 5px; background: #17191f; color: var(--edit-text); font: inherit; }.video-editor input[type=range], .video-editor input[type=checkbox] { accent-color: var(--edit-accent); }.video-editor label { display: block; color: var(--edit-muted); font-size: 13px; }.video-editor label input, .video-editor label select { margin-top: 7px; }
.edit-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; padding: 17px 18px 9px; border-bottom: 1px solid var(--edit-line); }.edit-heading { display: flex; align-items: center; margin: 0 14px 8px 0; }.edit-mark { display: grid; place-items: center; width: 35px; height: 38px; margin-right: 11px; border: 1px solid #3b736b; border-radius: 8px; background: #233b38; color: var(--edit-accent); font-size: 24px; }.edit-heading h2 { margin: 0; font-size: 17px; font-weight: 500; }.edit-heading h2 small { margin-left: 10px; color: var(--edit-muted); font: 12px monospace; letter-spacing: 1px; }.edit-heading p { margin: 6px 0 0; color: var(--edit-muted); font-size: 12px; }.edit-actions { display: flex; align-items: center; flex-wrap: wrap; }.edit-actions > * { margin: 0 0 8px 7px; }.edit-actions select { width: auto; max-width: 170px; padding: 7px; }.edit-actions .export-button { border-color: var(--edit-accent); background: var(--edit-accent); color: #112c28; font-weight: 600; }
.edit-error { display: flex; justify-content: space-between; align-items: center; margin: 10px 14px; padding: 9px 12px; border: 1px solid #9b5960; border-radius: 5px; background: #48282d; color: #ffbdc4; line-height: 1.8; overflow-wrap: anywhere; }.edit-error button { margin-left: 10px; background: transparent; }.edit-notice { margin: 10px 18px; color: var(--edit-accent); font-size: 13px; }.edit-warning { color: #edbd82; line-height: 1.7; overflow-wrap: anywhere; }.export-state { display: flex; align-items: center; flex-wrap: wrap; padding: 10px 18px; border-bottom: 1px solid var(--edit-line); background: #252a2e; }.export-state > * { margin: 3px 14px 3px 0; }.export-state progress { width: 140px; height: 5px; accent-color: var(--edit-accent); }.export-state button:last-child { margin-left: auto; }
.editor-panels { display: grid; grid-template-columns: 230px minmax(250px, 1fr) 250px; min-height: 420px; }.section-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }.section-heading h3 { margin: 0; font-size: 14px; font-weight: 500; }.section-heading > span { margin-left: 8px; color: var(--edit-muted); font: 12px monospace; }.media-panel { min-width: 0; padding: 17px 14px; border-right: 1px solid var(--edit-line); background: var(--edit-panel); }.panel-hint { margin: 11px 0; color: var(--edit-muted); font-size: 12px; line-height: 1.8; }.media-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); max-height: 320px; overflow: auto; margin: 0 -4px; }.media-card { min-width: 0; margin: 4px 4px 12px; }.media-cover { position: relative; height: 70px; border: 1px solid var(--edit-line); border-radius: 5px; overflow: hidden; background: #111217; }.media-cover img { width: 100%; height: 100%; object-fit: cover; }.media-cover > span { position: absolute; left: 4px; bottom: 4px; padding: 2px 3px; border-radius: 3px; background: #000b; font: 12px monospace; }.media-cover > button { position: absolute; right: 4px; bottom: 4px; min-height: 23px; padding: 2px 5px; background: #212c2acb; color: var(--edit-accent); }.media-card strong { display: block; margin-top: 7px; overflow: hidden; font-size: 13px; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }.media-card small { display: block; margin-top: 4px; color: var(--edit-muted); font-size: 12px; }.media-empty { padding: 38px 12px; text-align: center; color: var(--edit-muted); }.media-empty > span { font-size: 32px; }.media-empty small { line-height: 1.8; }
.edit-preview { min-width: 0; padding: 17px 22px 12px; }.preview-box { --preview-height: 300px; display: flex; justify-content: center; align-items: center; height: var(--preview-height); background: #101115; border: 1px solid #282b33; border-radius: 6px; overflow: hidden; }.edit-screen { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; flex: none; max-width: 100%; background: #000; }.edit-screen canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-height: 300px; object-fit: contain; }.preview-empty { padding: 20px; text-align: center; color: #878b9d; }.preview-empty > span { font-size: 45px; color: #72b4a9; }.preview-empty h3 { margin: 14px 0 10px; color: #c8cbd9; font-size: 16px; font-weight: 400; }.preview-empty p { font-size: 13px; line-height: 1.8; }.preview-loading { position: absolute; bottom: 8px; right: 8px; padding: 4px 7px; border-radius: 4px; background: #000b; color: #c5cad6; font-size: 12px; }.edit-transport { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }.edit-timecode { font: 13px monospace; color: var(--edit-accent); }.edit-timecode i { color: var(--edit-muted); font-style: normal; }.edit-transport > div { display: flex; align-items: center; }.edit-transport button { border: 0; background: transparent; font-size: 16px; }.edit-transport .preview-play { min-width: 36px; font-size: 22px; }.edit-transport label { display: flex; align-items: center; font-size: 12px; }.edit-transport label input { margin: 0 5px 0 0; }.preview-scrubber { display: block; width: 100%; height: 3px; margin: 11px 0 12px; }.preview-help { margin: 0; text-align: center; color: var(--edit-muted); font-size: 12px; }
.properties-panel { min-width: 0; padding: 17px 16px; border-left: 1px solid var(--edit-line); background: var(--edit-panel); }.output-settings, .trim-fields { display: flex; margin-top: 14px; }.output-settings > label, .trim-fields > label { flex: 1; min-width: 0; }.output-settings > label:first-child { flex: 1.7; }.output-settings > label + label, .trim-fields > label + label { margin-left: 10px; }.clip-properties { margin-top: 19px; padding-top: 16px; border-top: 1px solid var(--edit-line); }.clip-properties h4 { margin: 0 0 6px; overflow-wrap: anywhere; font-size: 14px; font-weight: 500; }.clip-properties > small { color: var(--edit-muted); font: 12px monospace; }.clip-properties > label { margin-top: 14px; }.property-actions { display: flex; flex-wrap: wrap; margin-top: 14px; }.property-actions > button { margin: 0 6px 6px 0; font-size: 12px; }.property-empty { padding: 26px 4px 10px; color: var(--edit-muted); font-size: 13px; line-height: 1.9; }
.timeline-panel { border-top: 1px solid var(--edit-line); }.timeline-toolbar { display: flex; justify-content: space-between; flex-wrap: wrap; padding: 11px 14px 5px; background: #23252d; }.timeline-tools, .timeline-zoom { display: flex; align-items: center; flex-wrap: wrap; }.timeline-tools > button { margin: 0 5px 6px 0; padding: 5px 8px; font-size: 13px; }.tool-divider { height: 19px; margin: 0 9px 6px 4px; border-left: 1px solid var(--edit-line); }.timeline-zoom { margin-bottom: 6px; }.timeline-zoom > span { color: var(--edit-muted); font-size: 12px; }.timeline-zoom label { display: flex; align-items: center; margin: 0 12px; }.timeline-zoom input { width: 85px; height: 3px; margin: 0 5px !important; }.timeline-zoom button { font-size: 12px; }.timeline-scroll { width: 100%; overflow: auto; background: #191b22; }.timeline-content { display: flex; min-height: 160px; padding: 0 0 20px; }.track-label { flex: 0 0 76px; padding: 63px 12px 0; color: #a8adbe; font-size: 13px; line-height: 1.8; }.track-label small { color: #666e81; font-size: 12px; }.track-area { position: relative; flex: none; }.time-ruler { position: relative; height: 38px; border-bottom: 1px solid var(--edit-line); cursor: ew-resize; touch-action: none; }.time-ruler > span { position: absolute; top: 10px; padding-left: 5px; border-left: 1px solid #62677b; color: #9299ac; font: 12px monospace; pointer-events: none; }.video-track { display: flex; align-items: stretch; min-height: 72px; margin-top: 14px; border: 1px dashed #3d4152; background: #20232d; }.timeline-clip { position: relative; flex: none; height: 70px; overflow: hidden; border: 2px solid #4e7875; border-radius: 4px; background: #2b5c58; cursor: grab; }.clip-transition { position: absolute; top: 0; bottom: 0; left: 0; background: linear-gradient(90deg, #ffffff66, transparent); pointer-events: none; }.transition-badge { position: absolute; top: 4px; right: 12px; z-index: 2; padding: 1px 4px; border-radius: 3px; background: #000a; color: #d7e9ff; font: 10px monospace; pointer-events: none; }.timeline-clip + .timeline-clip { border-left-width: 1px; }.timeline-clip.selected { z-index: 1; border-color: var(--edit-accent); box-shadow: inset 0 0 0 1px var(--edit-accent); }.timeline-clip img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .55; pointer-events: none; }.clip-caption { position: relative; display: flex; justify-content: space-between; flex-direction: column; height: 100%; min-width: 40px; padding: 8px 13px; pointer-events: none; background: linear-gradient(0deg, #122f30dd, #14373644); white-space: nowrap; }.clip-caption strong { overflow: hidden; font-size: 13px; font-weight: 500; text-overflow: ellipsis; }.clip-caption small { font: 12px monospace; }.video-editor .trim-handle { position: absolute; top: 0; bottom: 0; width: 9px; min-height: 0; padding: 0; border: 0; border-radius: 0; opacity: 0; background: var(--edit-accent); color: #173d35; font-size: 14px; cursor: ew-resize; touch-action: none; }.trim-start { left: 0; }.trim-end { right: 0; }.timeline-clip.selected .trim-handle, .timeline-clip:hover .trim-handle { opacity: 1; }.track-empty { display: grid; place-items: center; width: 100%; padding: 15px; color: #7b849b; font-size: 13px; }.playhead { position: absolute; z-index: 3; top: 27px; bottom: 0; width: 1px; background: #f3f4ff; pointer-events: none; }.playhead i { position: absolute; top: -2px; left: -4px; width: 9px; height: 13px; border-radius: 2px 2px 4px 4px; background: #f3f4ff; }.timeline-footer { display: flex; justify-content: space-between; flex-wrap: wrap; padding: 10px 15px; border-top: 1px solid #2c303c; color: #838b9e; font-size: 12px; line-height: 1.8; }
@media (min-width: 1600px) { .editor-panels { grid-template-columns: 270px minmax(350px, 1fr) 280px; }.preview-box { --preview-height: 370px; }.edit-screen canvas { max-height: 370px; }.media-cover { height: 85px; }.media-list { max-height: 390px; } }
@media (max-width: 1150px) { .editor-panels { grid-template-columns: 190px minmax(230px, 1fr); }.properties-panel { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-left: 0; border-top: 1px solid var(--edit-line); }.properties-panel > .section-heading { grid-column: 1 / -1; }.properties-panel > label { margin-right: 18px; }.properties-panel .output-settings { margin: 0; }.properties-panel > .panel-hint { grid-column: 1; }.clip-properties { grid-column: 1 / -1; }.clip-properties .trim-fields { max-width: 350px; }.clip-properties > label { max-width: 350px; }.property-empty { padding: 0; margin: 10px 0; }.edit-preview { padding-right: 14px; padding-left: 14px; } }
@media (max-width: 720px) { .editor-panels { display: flex; flex-direction: column; }.edit-header { padding: 14px 10px 7px; }.edit-actions { margin-left: -6px; }.edit-actions > * { margin-left: 6px; font-size: 12px; }.edit-actions select { width: auto; max-width: 135px; }.edit-heading h2 { font-size: 16px; }.edit-heading h2 small { font-size: 11px; }.media-panel { order: 1; padding: 13px; border-right: 0; border-top: 1px solid var(--edit-line); }.media-list { display: flex; max-height: 145px; overflow: auto; }.media-card { flex: 0 0 108px; }.media-cover { height: 65px; }.media-panel .panel-hint { margin: 8px 0; }.media-empty { padding: 10px; }.media-empty > span { display: none; }.edit-preview { order: 0; padding: 14px 12px; }.preview-box { --preview-height: 230px; }.edit-screen canvas { max-height: 230px; }.preview-empty h3 { font-size: 14px; }.preview-empty p { font-size: 12px; }.preview-help { font-size: 11px; }.properties-panel { order: 2; display: block; padding: 14px; }.properties-panel > label { margin-right: 0; }.properties-panel .output-settings { margin-top: 13px; }.property-empty { font-size: 12px; }.clip-properties { margin-top: 13px; padding-top: 13px; }.timeline-toolbar { padding-right: 10px; padding-left: 10px; }.timeline-tools > button { padding-right: 6px; padding-left: 6px; font-size: 12px; }.tool-divider { margin-right: 6px; margin-left: 1px; }.timeline-zoom { width: 100%; justify-content: flex-end; }.timeline-footer { font-size: 11px; }.video-editor { border-radius: 8px; }.edit-timecode { font-size: 12px; } }
.tts-panel { margin: 10px 0 4px; padding: 10px; border: 1px solid var(--edit-line); border-radius: 6px; background: #1b1e25; }.tts-panel > button { width: 100%; }.tts-panel > label { margin-top: 9px; }.tts-panel .trim-fields { margin-top: 9px; }.tts-panel .trim-fields label:last-child { display: flex; align-items: flex-end; }.tts-panel .trim-fields button { width: 100%; min-height: 34px; }
.variant-picker { flex: 1.7; min-width: 0; margin-left: 10px; }.variant-picker > span { display: block; color: var(--edit-muted); font-size: 13px; }.variant-picker > div { display: flex; flex-wrap: wrap; margin-top: 5px; }.variant-picker .inline-check { margin: 4px 10px 0 0; font-size: 12px; }
.clip-properties input[type=range] { width: 100%; height: 4px; margin: 6px 0 0; }.color-fields > label { color: var(--edit-muted); font-size: 12px; }.color-fields > label + label { margin-left: 8px; }
.keyframe-panel { margin-top: 14px; padding: 10px; border: 1px solid var(--edit-line); border-radius: 6px; background: #1b1e25; }.keyframe-heading { display: flex; align-items: center; gap: 6px; }.keyframe-heading > span { margin-right: auto; color: var(--edit-text); font-size: 13px; }.keyframe-heading > button { min-height: 26px; padding: 4px 7px; font-size: 12px; }.keyframe-panel .panel-hint { margin: 7px 0; }.keyframe-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)) auto; align-items: end; gap: 5px; margin-top: 6px; }.keyframe-row > label { margin: 0; font-size: 11px; }.keyframe-row input { margin-top: 3px; padding: 5px 4px; font-size: 12px; }.keyframe-row > button { min-height: 28px; padding: 4px 6px; font-size: 11px; }
.video-editor .music-clip.voice { border-color: #c28a52; background: #5b3d28; color: #ffe2c8; }
@media (max-width: 720px) { .variant-picker { margin-left: 0; }.keyframe-row { grid-template-columns: repeat(2, minmax(0, 1fr)) auto; } }
</style>
