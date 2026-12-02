export type Frame = { index: number; prompt: string; revision?: number };
// 状态依次表示分镜中、待生成、生图中、暂停、失败、原画齐全与导出中。
export type Status = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type ContextInput = { projectId: string; instruction: string };
export type Context = ContextInput & { title: string; prompt: string; consistency: string; frameIndex: number };
// 对应兼容图片接口、Responses 生图工具和 OpenRouter 统一图片接口。
export type ImageApi = "images" | "responses" | "openrouter";
// html 为静态 HTML，three 为 Three.js 场景，旧图片任务没有渲染方式。
export type FrameRenderer = "html" | "three";
export type Project = {
  id: string; title: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: Status; completedFrames: number; consistency: string; frames: Frame[]; error: string; videoReady: boolean;
  // 只表示分镜阶段已经校验的帧数。
  plannedFrames?: number;
  video?: { fps: number; duration: number; frameCount: number }; createdAt: string; updatedAt: string;
  // GIF 为按需导出的动图副本，重绘后与影片一起失效。
  gifReady?: boolean; gif?: { fps: number; duration: number; frameCount: number };
  imageModel?: string; imageBaseUrl?: string; imageApi?: ImageApi; frameRenderer?: FrameRenderer; regeneratingFrame?: number; context?: Context;
  // 依据剧情逐帧生成 HTML 并自动导出。
  directHtml?: true;
};
export type ProjectSummary = Omit<Project, "frames" | "consistency">;
export const statusLabels: Record<Status, string> = { planning: "正在编写分镜", ready: "待生成原画", generating: "正在生成原画", paused: "已暂停", failed: "需要处理", complete: "原画已完成", exporting: "正在导出 MP4" };
