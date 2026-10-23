export type ModelCredentials = { apiKey: string; baseUrl: string; model: string };
export type AnimeFrame = { index: number; prompt: string };
export type Storyboard = { title: string; consistency: string; frames: AnimeFrame[] };
// planning：分镜中；ready：待生成；generating：生图中；paused：已暂停；failed：失败；complete：图片齐全；exporting：导出中。
export type AnimeStatus = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type AnimeProject = Storyboard & {
  id: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: AnimeStatus; completedFrames: number; createdAt: string; updatedAt: string;
  error: string; videoReady: boolean; imageModel?: string; imageBaseUrl?: string;
  video?: { frameCount: number; fps: number; duration: number };
};
export type CreateAnimeInput = {
  prompt: string; style: string; frameCount: number; fps: number; size: string; planner: ModelCredentials;
};
export const animeSizes = ["1536x864", "864x1536", "1024x1024", "1536x1024"];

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
