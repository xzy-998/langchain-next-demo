export type Frame = { index: number; prompt: string; revision?: number };
// 状态依次表示分镜中、待生成、生图中、暂停、失败、原画齐全与导出中。
export type Status = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type ContextInput = { projectId: string; instruction: string };
export type Context = ContextInput & { title: string; prompt: string; consistency: string; frameIndex: number };
export type Project = {
  id: string; title: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: Status; completedFrames: number; consistency: string; frames: Frame[]; error: string; videoReady: boolean;
  video?: { fps: number; duration: number; frameCount: number }; createdAt: string; updatedAt: string;
  imageModel?: string; imageBaseUrl?: string; regeneratingFrame?: number; context?: Context;
};
export type ProjectSummary = Omit<Project, "frames" | "consistency">;
export const statusLabels: Record<Status, string> = { planning: "正在编写分镜", ready: "分镜已就绪", generating: "正在生成原画", paused: "已暂停", failed: "需要处理", complete: "原画已完成", exporting: "正在导出 MP4" };
