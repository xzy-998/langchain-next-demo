// 源帧裁剪为闭区间；sourceFps 保留素材加入时的播放速度；fadeIn/fadeOut 为片段出入场淡变秒数。
// transition 为与上一片段的叠化秒数；motion 为镜头运动，缺省保持固定机位。
export type Motion = "zoomIn" | "zoomOut" | "panLeft" | "panRight";
export type ClipColor = { brightness?: number; contrast?: number; saturation?: number };
export type ClipKeyframe = { time: number; scale: number; x: number; y: number };
export type InterpolationMode = "blend" | "motion";
export type EditClip = { id: string; projectId?: string; mediaId?: string; sourceFps: number; startFrame: number; endFrame: number; speed: number; volume?: number; fadeIn?: number; fadeOut?: number; transition?: number; motion?: Motion;
  color?: ClipColor; keyframes?: ClipKeyframe[]; audioFadeIn?: number; audioFadeOut?: number; noiseReduction?: boolean; interpolate?: InterpolationMode };
export type AudioRole = "music" | "voice";
export type AudioClip = { id: string; mediaId: string; startTime: number; sourceStart: number; sourceEnd: number; duration: number; volume: number; loop: boolean; fadeIn: number; fadeOut: number; role?: AudioRole };
export type SubtitleFont = "hei" | "song" | "kai";
export type TitleTemplate = "title" | "lower-third" | "quote";
export type Subtitle = { id: string; startTime: number; endTime: number; text: string; fontSize: number; color: string; position: "top" | "center" | "bottom"; background: boolean; font?: SubtitleFont; fontWeight?: "normal" | "bold"; outline?: boolean; track?: number; template?: TitleTemplate };
export type MediaAsset = { id: string; kind: "video" | "audio"; name: string; createdAt: string; duration: number; hasAudio: boolean; fps?: number; frameCount?: number; width?: number; height?: number };
export type EditFormat = "mp4" | "webm";
export type EditPreset = "veryfast" | "fast" | "medium" | "slow";
export type EditBackground = "black" | "blur";
export type EditDraft = { title: string; fps: number; size: string; clips: EditClip[]; audio: AudioClip[]; subtitles: Subtitle[]; crf?: number; preset?: EditPreset; format?: EditFormat; normalizeAudio?: boolean; ducking?: boolean; background?: EditBackground; variants?: string[] };
export type VideoEdit = EditDraft & {
  id: string; revision: number; createdAt: string; updatedAt: string;
  // 草稿、导出中、当前版本已导出及本次导出失败。
  status: "draft" | "exporting" | "complete" | "failed";
  error: string; completedClips: number; exportedRevision?: number;
  exportedVariants?: string[];
  video?: { fps: number; frameCount: number; duration: number; format?: EditFormat; crf?: number };
};
export type EditSummary = Omit<VideoEdit, "clips" | "audio" | "subtitles"> & { clipCount: number };

// 与编码端保持同一整数帧量化规则，每段至少保留一帧。
export function outputFrames(clip: EditClip, fps: number) {
  return Math.max(1, Math.round((clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed * fps));
}

// 叠化帧数取整到输出帧，不超过相邻两段较短时长的一半，首段没有入场转场。
export function transitionFrames(clip: EditClip, fps: number, previousLength?: number) {
  if (!clip.transition || previousLength === undefined) return 0;
  const length = outputFrames(clip, fps);
  return Math.min(Math.max(0, Math.round(clip.transition * fps)), Math.floor(Math.min(previousLength, length) / 2));
}

// 标准 UTF-8 SRT 按完整时间码读取，文本不解释成 HTML 或 ASS 控制代码。
export function parseSrt(text: string): Subtitle[] {
  const blocks = text.replace(/^\uFEFF/, "").replace(/\r/g, "").trim().split(/\n[ \t]*\n+/);
  if (!text.trim() || blocks.length > 200) throw new Error("SRT 须包含 1–200 条字幕");
  return blocks.map((block, index) => {
    const lines = block.split("\n");
    // 首行是纯数字序号时跳过；缺序号行（Whisper 等工具导出）的时间码块同样接受。
    const offset = /^\d+$/.test(lines[0]) ? 1 : 0;
    const match = lines[offset]?.match(/^(\d{2}):([0-5]\d):([0-5]\d),(\d{3}) --> (\d{2}):([0-5]\d):([0-5]\d),(\d{3})$/);
    if (!match || !lines.slice(offset + 1).join("\n").trim()) throw new Error(`第 ${index + 1} 条 SRT 格式无效，请使用完整时间码和 UTF-8 文本`);
    const startTime = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number(match[4]) / 1000;
    const endTime = Number(match[5]) * 3600 + Number(match[6]) * 60 + Number(match[7]) + Number(match[8]) / 1000;
    if (startTime >= endTime) throw new Error(`第 ${index + 1} 条字幕的结束时间须晚于开始时间`);
    return { id: crypto.randomUUID(), startTime, endTime, text: lines.slice(offset + 1).join("\n"), fontSize: 4, color: "#ffffff", position: "bottom", background: true };
  });
}

// 导出时间保留到毫秒，文本直接写入 SRT，不携带浏览器样式或内部字段。
export function subtitlesToSrt(subtitles: Subtitle[]): string {
  // 将秒数格式化为标准小时、分钟、秒和毫秒。
  const timestamp = (seconds: number) => { const ms = Math.round(seconds * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
  return [...subtitles].sort((a, b) => a.startTime - b.startTime).map((subtitle, index) => `${index + 1}\n${timestamp(subtitle.startTime)} --> ${timestamp(subtitle.endTime)}\n${subtitle.text}\n`).join("\n");
}
