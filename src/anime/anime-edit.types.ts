// 裁剪使用源原画的闭区间编号，sourceFps 固定该素材加入时间线时的播放帧率；淡入淡出为片段出入场秒数。
// transition 为与上一片段的叠化秒数；motion 为镜头运动，缺省保持固定机位。
export const animeMotions = ["zoomIn", "zoomOut", "panLeft", "panRight"] as const;
export type AnimeMotion = (typeof animeMotions)[number];
export const animeSubtitleFonts = ["hei", "song", "kai"] as const;
export type AnimeSubtitleFont = (typeof animeSubtitleFonts)[number];
export const animeEditFormats = ["mp4", "webm"] as const;
export type AnimeEditFormat = (typeof animeEditFormats)[number];
export const animeEditPresets = ["veryfast", "fast", "medium", "slow"] as const;
export type AnimeEditPreset = (typeof animeEditPresets)[number];
// 片段级调色参数：亮度、对比度、饱和度，缺省保持原图。
export type AnimeClipColor = { brightness?: number; contrast?: number; saturation?: number };
// 字幕与配音用途：配音轨参与原声闪避，不当作配乐处理。
export const animeAudioRoles = ["music", "voice"] as const;
export type AnimeAudioRole = (typeof animeAudioRoles)[number];
export const animeTransitions = ["fade", "wipeleft", "wiperight", "slideleft", "slideright", "circleopen"] as const;
export type AnimeTransition = (typeof animeTransitions)[number];
// 画面适应方式：black 保留黑边，blur 使用放大模糊后的画面填充。
export const animeBackgrounds = ["black", "blur"] as const;
export type AnimeBackground = (typeof animeBackgrounds)[number];
// 补帧模式：blend 混合相邻帧，motion 使用光流运动补偿补帧。
export const animeInterpolationModes = ["blend", "motion"] as const;
export type AnimeInterpolationMode = (typeof animeInterpolationModes)[number];
// 字幕标题模板：title 用于片头标题，lower-third 用于左下角说明，quote 用于居中引语。
export const animeTitleTemplates = ["title", "lower-third", "quote"] as const;
export type AnimeTitleTemplate = (typeof animeTitleTemplates)[number];
// 镜头关键帧使用时间（秒）、缩放倍数与归一化中心点，至少两个关键帧可驱动推拉和平移。
export type AnimeClipKeyframe = { time: number; scale: number; x: number; y: number };
export type AnimeClip = { id: string; projectId?: string; mediaId?: string; sourceFps: number; startFrame: number; endFrame: number; speed: number; volume?: number; fadeIn?: number; fadeOut?: number; transition?: number; motion?: AnimeMotion;
  color?: AnimeClipColor; keyframes?: AnimeClipKeyframe[]; audioFadeIn?: number; audioFadeOut?: number; noiseReduction?: boolean; interpolate?: AnimeInterpolationMode };
// 配乐以秒为单位，duration 是时间线长度；循环时允许长于选取的源区间。
export type AnimeAudioClip = { id: string; mediaId: string; startTime: number; sourceStart: number; sourceEnd: number; duration: number; volume: number; loop: boolean; fadeIn: number; fadeOut: number; role?: AnimeAudioRole };
// 字号使用输出画面高度的百分比，位置为顶部、居中或底部，文本始终按纯文本烧录。
// font 缺省使用黑体，fontWeight 为粗体时加厚描边模拟，outline 缺省为 true；track 允许多条字幕轨交叉显示。
export type AnimeSubtitle = { id: string; startTime: number; endTime: number; text: string; fontSize: number; color: string; position: "top" | "center" | "bottom"; background: boolean; font?: AnimeSubtitleFont; fontWeight?: "normal" | "bold"; outline?: boolean; track?: number; template?: AnimeTitleTemplate };
// normalizeAudio 做 -16 LUFS 响度标准化；ducking 在原声与配音出现时压低配乐；variants 为额外导出的画幅尺寸。
export type AnimeEditDraft = { title: string; fps: number; size: string; clips: AnimeClip[]; audio?: AnimeAudioClip[]; subtitles?: AnimeSubtitle[]; crf?: number; preset?: AnimeEditPreset; format?: AnimeEditFormat; normalizeAudio?: boolean; ducking?: boolean; background?: AnimeBackground; variants?: string[] };
export type AnimeMedia = { id: string; kind: "video" | "audio"; name: string; createdAt: string; duration: number; hasAudio: boolean; fps?: number; frameCount?: number; width?: number; height?: number };
export type AnimeEdit = AnimeEditDraft & {
  id: string; revision: number; createdAt: string; updatedAt: string;
  // draft：可编辑；exporting：导出中；complete：本版本已导出；failed：本次导出失败。
  status: "draft" | "exporting" | "complete" | "failed";
  error: string; completedClips: number; exportedRevision?: number;
  // 最近一次导出实际生成的额外画幅尺寸，下载接口据此校验。
  exportedVariants?: string[];
  video?: { fps: number; frameCount: number; duration: number; format?: AnimeEditFormat; crf?: number };
};

// 每段至少保留一个输出帧，预览与导出使用相同的整数帧量化规则。
export function clipOutputFrames(clip: AnimeClip, fps: number) {
  return Math.max(1, Math.round((clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed * fps));
}

// 叠化帧数取整到输出帧，不超过相邻两段较短时长的一半，首段没有入场转场。
export function clipTransitionFrames(clip: AnimeClip, fps: number, previousLength?: number) {
  const length = clipOutputFrames(clip, fps);
  if (!clip.transition || previousLength === undefined) return 0;
  return Math.min(Math.max(0, Math.round(clip.transition * fps)), Math.floor(Math.min(previousLength, length) / 2));
}

// 计算每段的输出帧数、入场叠化帧数和时间线起点（以输出帧计，0 基），导出与预览共用同一排列。
export function clipTimeline(clips: AnimeClip[], fps: number) {
  const plan: { clip: AnimeClip; length: number; transitionFrames: number; offset: number }[] = [];
  let cursor = 0;
  for (const [index, clip] of clips.entries()) {
    const length = clipOutputFrames(clip, fps);
    const transitionFrames = clipTransitionFrames(clip, fps, index > 0 ? plan[index - 1].length : undefined);
    const offset = index === 0 ? 0 : cursor - transitionFrames;
    plan.push({ clip, length, transitionFrames, offset });
    cursor = offset + length;
  }
  return { plan, frameCount: cursor };
}
