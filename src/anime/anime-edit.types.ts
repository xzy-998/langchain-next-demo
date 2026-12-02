// 裁剪使用源原画的闭区间编号，sourceFps 固定该素材加入时间线时的播放帧率；淡入淡出为片段出入场秒数。
export type AnimeClip = { id: string; projectId?: string; mediaId?: string; sourceFps: number; startFrame: number; endFrame: number; speed: number; volume?: number; fadeIn?: number; fadeOut?: number };
// 配乐以秒为单位，duration 是时间线长度；循环时允许长于选取的源区间。
export type AnimeAudioClip = { id: string; mediaId: string; startTime: number; sourceStart: number; sourceEnd: number; duration: number; volume: number; loop: boolean; fadeIn: number; fadeOut: number };
// 字号使用输出画面高度的百分比，位置为顶部、居中或底部，文本始终按纯文本烧录。
export type AnimeSubtitle = { id: string; startTime: number; endTime: number; text: string; fontSize: number; color: string; position: "top" | "center" | "bottom"; background: boolean };
export type AnimeEditDraft = { title: string; fps: number; size: string; clips: AnimeClip[]; audio?: AnimeAudioClip[]; subtitles?: AnimeSubtitle[] };
export type AnimeMedia = { id: string; kind: "video" | "audio"; name: string; createdAt: string; duration: number; hasAudio: boolean; fps?: number; frameCount?: number; width?: number; height?: number };
export type AnimeEdit = AnimeEditDraft & {
  id: string; revision: number; createdAt: string; updatedAt: string;
  // draft：可编辑；exporting：导出中；complete：本版本已导出；failed：本次导出失败。
  status: "draft" | "exporting" | "complete" | "failed";
  error: string; completedClips: number; exportedRevision?: number;
  video?: { fps: number; frameCount: number; duration: number };
};

// 每段至少保留一个输出帧，预览与导出使用相同的整数帧量化规则。
export function clipOutputFrames(clip: AnimeClip, fps: number) {
  return Math.max(1, Math.round((clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed * fps));
}
