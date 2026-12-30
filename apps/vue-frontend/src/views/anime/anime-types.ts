export type Frame = { index: number; prompt: string; revision?: number };
// 状态依次表示分镜中、待生成、生图中、暂停、失败、原画齐全与导出中。
export type Status = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type ContextInput = { projectId: string; instruction: string };
export type Context = ContextInput & { title: string; prompt: string; consistency: string; frameIndex: number };
// 对应兼容图片接口、Responses 生图工具和 OpenRouter 统一图片接口。
export type ImageApi = "images" | "responses" | "openrouter";
// html 为静态 HTML，three 为 Three.js 场景，旧图片任务没有渲染方式。
export type FrameRenderer = "html" | "three";
export type VideoFormat = "mp4" | "webm";
export type ReferenceKind = "character" | "style";
export type AnimeReference = { id: string; name: string; kind: ReferenceKind; libraryId?: string };
export type LibraryKind = "character" | "outfit" | "scene" | "style";
export type LibraryAsset = { id: string; name: string; kind: LibraryKind; description?: string; tags?: string[]; createdAt: string; width: number; height: number };
// 图像增强配置：预设滤镜始终可用，teacher 开启时调用当前模型重绘并按目标分数迭代。
export type EnhancePreset = "anime" | "realistic" | "comic" | "custom";
export type EnhanceRegion = { x: number; y: number; width: number; height: number };
export type EnhanceOverride = { preset?: EnhancePreset; strength?: number; region?: EnhanceRegion };
export type EnhanceJob = { total: number; completed: number; failed: Array<{ index: number; message: string }>; currentIndex?: number; startedAt: string; finishedAt?: string };
export type EnhanceConfig = {
  enabled?: boolean; preset?: EnhancePreset; strength?: number; teacher?: boolean;
  teacherRounds?: number; targetScore?: number; profile?: string; teacherPrompt?: string; region?: EnhanceRegion;
};
export type EnhancePresetInfo = { id: EnhancePreset; label: string; description: string };
export type EnhanceProfileSummary = { id: string; createdAt: string; items: number; samples: number; description: string; builtin?: boolean; label?: string };
export type ImageEnhanceInfo = { available: boolean; dev?: boolean; presets: EnhancePresetInfo[]; profiles: EnhanceProfileSummary[] };
export type EnhanceQualityMetrics = { width: number; height: number; sharpness: number; contrast: number; colorfulness: number; meanLuma: number; clipping: number; score: number };
export type FrameQuality = { current: { revision: number; metrics: EnhanceQualityMetrics }; previous?: { revision: number; metrics: EnhanceQualityMetrics } };
export type LocalDiffusionConfig = {
  steps?: number; cfg?: number; negativePrompt?: string; seed?: number; upscale?: boolean; upscaleBlend?: number; continueFromPrevious?: boolean; strength?: number;
};
export type LocalDiffusionStatus = {
  ready: boolean; directory: string; configuredBy: "env" | "config" | "detected" | "default"; executionProvider: string;
  python: { path: string; available: boolean; version?: string };
  providers: { available: boolean; list: string[]; error?: string };
  scripts: { directory: string; gen: string; upscale: string; available: boolean };
  models: Array<{ id: string; name: string; kind: "diffusion" | "upscaler"; directory: string; ready: boolean; files: Array<{ path: string; exists: boolean; expectedBytes?: number; actualBytes?: number; sizeMatch?: boolean; sha256?: string; hashMatch?: boolean }> }>;
  issues: string[]; checkedAt: string;
};
export type ConsistencyFrame = { index: number; score: number; previousSimilarity?: number; nextSimilarity?: number; neighborSimilarity: number; luma: number; lumaDelta?: number; outlier: boolean; reasons: string[] };
export type ConsistencyReport = { frameCount: number; sampleSize: number; threshold: number; averageSimilarity: number; consistencyScore: number; outliers: number[]; frames: ConsistencyFrame[]; projectId?: string; updatedAt?: string };
export type AnimePromptTemplate = { id: string; name: string; description: string; prompt: string; style: string; frameCount: number; fps: number; size: string; script?: string; builtin?: boolean; createdAt?: string };
export type Project = {
  id: string; title: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: Status; completedFrames: number; consistency: string; frames: Frame[]; error: string; videoReady: boolean;
  // 只表示分镜阶段已经校验的帧数。
  plannedFrames?: number;
  video?: { fps: number; duration: number; frameCount: number; format?: VideoFormat; crf?: number }; createdAt: string; updatedAt: string;
  // GIF 为按需导出的动图副本，重绘后与影片一起失效。
  gifReady?: boolean; gif?: { fps: number; duration: number; frameCount: number };
  imageModel?: string; imageBaseUrl?: string; imageApi?: ImageApi; frameRenderer?: FrameRenderer; regeneratingFrame?: number; context?: Context;
  // 图像增强配置与训练得到的配置编号保存在任务记录中。
  enhance?: EnhanceConfig;
  frameEnhance?: Record<string, EnhanceOverride>;
  enhanceJob?: EnhanceJob;
  localDiffusion?: LocalDiffusionConfig;
  localSeeds?: Record<string, number>;
  // 制作记录标签与项目参考图由页面维护，不影响生成状态。
  tags?: string[]; references?: AnimeReference[];
  // 系列分组、集数与剧本对白随分镜请求提供给模型。
  series?: string; episode?: number; script?: string; templateId?: string;
  // 依据剧情逐帧生成 HTML 并自动导出。
  directHtml?: true;
};
export type ProjectSummary = Omit<Project, "frames" | "consistency">;
export const statusLabels: Record<Status, string> = { planning: "正在编写分镜", ready: "待生成原画", generating: "正在生成原画", paused: "已暂停", failed: "需要处理", complete: "原画已完成", exporting: "正在导出影片" };
// 服务端保存的每帧历史版本，版本号与任务记录中的 revision 一致。
export type FrameHistoryVersion = { revision: number; current: boolean; hasHtml: boolean };
export type FrameHistory = { current: number; versions: FrameHistoryVersion[] };
// 模型请求日志摘要，不含请求体与密钥。
export type RequestLog = { time: string; endpoint: string; model: string; host: string; durationMs: number; ok: boolean; status?: number; error?: string };
// 已保存的多套模型连接配置。
export type PlannerApi = "chat" | "responses";
export type ConnectionProfile = { id: string; name: string; planner: { baseUrl: string; apiKey: string; model: string; imageApi?: ImageApi; plannerApi?: PlannerApi; imageVerified?: boolean; textVerified?: boolean } };
// 任务中心估算与调度配置。
export type TaskEstimate = { projectId?: string; pendingFrames: number; imageCalls: number; planningCalls: number; estimatedSeconds: number; estimatedCost: number; currency: string; local: boolean; budgetLimit?: number; budgetExceeded: boolean };
export type TaskPriority = "low" | "normal" | "high";
export type TaskCenterConfig = { concurrency: number; pricePerFrame: number; currency: string; maxPendingFrames?: number };
export type TaskEvent = { sequence: number; projectId: string; title: string; status: Status; at: string; message: string };
// 后台任务队列条目，包含继续生成所需的调度与估算信息。
export type TaskItem = { id: string; title: string; prompt: string; status: Status; completedFrames: number; frameCount: number; plannedFrames?: number; regeneratingFrame?: number; error: string; updatedAt: string; createdAt: string; fps: number; size: string; directHtml: boolean; frameRenderer?: FrameRenderer; framesReady: boolean; videoReady: boolean;
  priority: TaskPriority; queued: boolean; queuePosition?: number; autoResume: boolean; budgetLimit?: number; local?: boolean; estimate: TaskEstimate };
