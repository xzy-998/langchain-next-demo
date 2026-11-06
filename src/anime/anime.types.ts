export type ModelCredentials = { apiKey: string; baseUrl: string; model: string };
export type AnimeFrame = { index: number; prompt: string; revision?: number };
export type Storyboard = { title: string; consistency: string; frames: AnimeFrame[] };
// 每段仅有一个上文，instruction 是该片段独立的改动要求，末帧图片另存为快照。
export type AnimeContextInput = { projectId: string; instruction: string };
export type AnimeContext = AnimeContextInput & { title: string; prompt: string; consistency: string; frameIndex: number };
// planning：分镜中；ready：待生成；generating：生图中；paused：已暂停；failed：失败；complete：图片齐全；exporting：导出中。
export type AnimeStatus = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type AnimeProject = Storyboard & {
  id: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: AnimeStatus; completedFrames: number; createdAt: string; updatedAt: string;
  error: string; videoReady: boolean; imageModel?: string; imageBaseUrl?: string;
  regeneratingFrame?: number;
  context?: AnimeContext;
  video?: { frameCount: number; fps: number; duration: number };
};
export type CreateAnimeInput = {
  prompt: string; style: string; frameCount: number; fps: number; size: string; planner: ModelCredentials;
  context?: AnimeContextInput;
};
export const animeSizes = ["1536x864", "864x1536", "1024x1024", "1536x1024"];
export type AnimeManifest = Storyboard & Pick<AnimeProject, "prompt" | "style" | "frameCount" | "fps" | "size">;

// 仅导入公开分镜字段，旧清单未导出画风时允许留空，不读取图片路径或任务状态。
export function validateAnimeManifest(value: unknown): AnimeManifest {
  const data = value as Partial<AnimeManifest> | null;
  if (!data || typeof data.prompt !== "string" || !data.prompt.trim() || data.prompt.length > 16000
    || (data.style !== undefined && (typeof data.style !== "string" || data.style.length > 1000))
    || !Number.isInteger(data.frameCount) || data.frameCount! < 1 || data.frameCount! > 3600
    || !Number.isInteger(data.fps) || data.fps! < 1 || data.fps! > 240 || !animeSizes.includes(data.size!)) {
    throw new Error("分镜清单无效：请提供画面描述、1–3600 帧、1–240 fps 和支持的尺寸");
  }
  return { ...validateStoryboard(data, data.frameCount!), prompt: data.prompt.trim(), style: data.style?.trim() || "", frameCount: data.frameCount!, fps: data.fps!, size: data.size! };
}

// 严格使用约定字段，拒绝缺帧、乱序和空提示词，避免用虚构数据补齐。
export function validateStoryboard(value: unknown, frameCount: number): Storyboard {
  const data = value as Partial<Storyboard> | null;
  if (!data || typeof data.title !== "string" || !data.title.trim() || typeof data.consistency !== "string" || !data.consistency.trim()
    || !Array.isArray(data.frames) || data.frames.length !== frameCount
    || data.frames.some((frame, index) => !frame || frame.index !== index + 1 || typeof frame.prompt !== "string" || !frame.prompt.trim())) {
    throw new Error(`分镜格式无效：必须包含标题、一致性描述和按顺序编号的 ${frameCount} 帧提示词`);
  }
  return { title: data.title.trim(), consistency: data.consistency.trim(), frames: data.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt.trim() })) };
}
