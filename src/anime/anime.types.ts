// images 使用兼容图片接口，responses 调用生图工具，openrouter 使用统一图片接口。
export const animeImageApis = ["images", "responses", "openrouter"] as const;
export type AnimeImageApi = (typeof animeImageApis)[number];
export type ModelCredentials = { apiKey: string; baseUrl: string; model: string; imageApi?: AnimeImageApi };
// 分镜协议可独立选择，未填写时沿用连接原有的协议判断。
export const animePlannerApis = ["chat", "responses"] as const;
export type AnimePlannerApi = (typeof animePlannerApis)[number];
// html 使用静态 HTML，three 使用 Three.js 场景，旧图片接口任务没有此字段。
export const animeFrameRenderers = ["html", "three"] as const;
export type AnimeFrameRenderer = (typeof animeFrameRenderers)[number];
export type PlannerCredentials = ModelCredentials & { plannerApi?: AnimePlannerApi };
// mp4 使用 H.264/AAC，webm 使用 VP9/Opus；crf 越小画质越高，preset 控制编码速度。
export const animeVideoFormats = ["mp4", "webm"] as const;
export type AnimeVideoFormat = (typeof animeVideoFormats)[number];
export const animeVideoPresets = ["veryfast", "fast", "medium", "slow"] as const;
export type AnimeVideoPreset = (typeof animeVideoPresets)[number];
// 角色参考图约束人物外观，风格参考图约束画风；仅保存 PNG。
export const animeReferenceKinds = ["character", "style"] as const;
export type AnimeReferenceKind = (typeof animeReferenceKinds)[number];
export type AnimeReference = { id: string; name: string; kind: AnimeReferenceKind; libraryId?: string };
// 全局素材库类型：角色、服装、场景与画风可跨片段复用，加入片段时仍复制为本任务参考图。
export const animeLibraryKinds = ["character", "outfit", "scene", "style"] as const;
export type AnimeLibraryKind = (typeof animeLibraryKinds)[number];
export type AnimeLibraryAsset = { id: string; name: string; kind: AnimeLibraryKind; description?: string; tags?: string[]; createdAt: string; width: number; height: number };
// 图像增强由独立模块执行；预设与强度保存在任务记录中，未启用时保持原有出图流程。
export const animeEnhancePresets = ["anime", "realistic", "comic", "custom"] as const;
export type AnimeEnhancePreset = (typeof animeEnhancePresets)[number];
// 局部增强区域使用相对画面宽高的 0–1 归一化矩形。
export type AnimeEnhanceRegion = { x: number; y: number; width: number; height: number };
// 单帧覆盖只修改该帧的增强参数，未填写的字段继续沿用片段配置。
export type AnimeEnhanceOverride = { preset?: AnimeEnhancePreset; strength?: number; region?: AnimeEnhanceRegion };
// 手动批量增强逐帧记录进度与失败原因，便于从失败帧继续。
export type AnimeEnhanceJob = { total: number; completed: number; failed: Array<{ index: number; message: string }>; currentIndex?: number; startedAt: string; finishedAt?: string };
export type AnimeEnhanceConfig = {
  enabled?: boolean;
  preset?: AnimeEnhancePreset;
  strength?: number;
  teacher?: boolean;
  // 教师重绘最大轮数与目标画质分数：未达到目标分数时持续迭代重绘。
  teacherRounds?: number;
  targetScore?: number;
  profile?: string;
  teacherPrompt?: string;
  region?: AnimeEnhanceRegion;
};
export type AnimeFrame = { index: number; prompt: string; revision?: number };
export type Storyboard = { title: string; consistency: string; frames: AnimeFrame[] };
// 本地扩散参数保存在片段上：未填写的采样与超分参数由服务端使用默认值。
export type AnimeLocalDiffusionConfig = {
  steps?: number;
  cfg?: number;
  negativePrompt?: string;
  seed?: number;
  upscale?: boolean;
  upscaleBlend?: number;
  continueFromPrevious?: boolean;
  strength?: number;
};
// 任务中心优先级：高优先级先占用并发槽位，同优先级保持创建顺序。
export const animeTaskPriorities = ["low", "normal", "high"] as const;
export type AnimeTaskPriority = (typeof animeTaskPriorities)[number];
// 每个任务可设置调度优先级、重启后自动续跑和本次帧数预算上限。
export type AnimeTaskControl = {
  priority?: AnimeTaskPriority;
  autoResume?: boolean;
  budgetLimit?: number;
};
export type AnimeTaskCenterConfig = {
  concurrency: number;
  pricePerFrame: number;
  currency: string;
  maxPendingFrames?: number;
};
export type AnimeTaskEvent = {
  sequence: number;
  projectId: string;
  title: string;
  status: AnimeStatus;
  at: string;
  message: string;
};
export type AnimeTaskEstimate = {
  pendingFrames: number;
  imageCalls: number;
  planningCalls: number;
  estimatedSeconds: number;
  estimatedCost: number;
  currency: string;
  local: boolean;
  budgetLimit?: number;
  budgetExceeded: boolean;
};
export type CreateLocalAnimeInput = {
  prompt: string;
  style: string;
  frameCount: number;
  fps: number;
  size: string;
  localDiffusion?: AnimeLocalDiffusionConfig;
  enhance?: AnimeEnhanceConfig;
  series?: string;
  episode?: number;
  script?: string;
  templateId?: string;
};
// 故事制作模板：预设画面提示词、画风、时长参数与示例剧本，可另存自定义模板。
export type AnimePromptTemplate = {
  id: string;
  name: string;
  description: string;
  prompt: string;
  style: string;
  frameCount: number;
  fps: number;
  size: string;
  script?: string;
  builtin?: boolean;
  createdAt?: string;
};
export type LocalRegenerateInput = { indices?: number[]; prompt?: string; seed?: number; steps?: number; cfg?: number; negativePrompt?: string; strength?: number; continueFromPrevious?: boolean };
// 每段仅有一个上文，instruction 属于当前片段，endingPrompt 是上文末帧提示词的快照。
export type AnimeContextInput = { projectId: string; instruction: string };
export type AnimeContext = AnimeContextInput & { title: string; prompt: string; consistency: string; frameIndex: number; endingPrompt?: string; htmlReference?: true; threeHtmlReference?: true };
// planning：分镜中；ready：待生成；generating：生图中；paused：已暂停；failed：失败；complete：图片齐全；exporting：导出中。
export type AnimeStatus = "planning" | "ready" | "generating" | "paused" | "failed" | "complete" | "exporting";
export type AnimeProject = Storyboard & {
  id: string; prompt: string; style: string; frameCount: number; fps: number; size: string;
  status: AnimeStatus; completedFrames: number; createdAt: string; updatedAt: string;
  // 生成分镜时已校验的帧数，完整分镜齐备前不会写入 frames。
  plannedFrames?: number;
  error: string; videoReady: boolean; imageModel?: string; imageBaseUrl?: string; imageApi?: AnimeImageApi;
  frameRenderer?: AnimeFrameRenderer;
  // 图像增强记录在任务上，之后补帧、重绘与手动增强都沿用同一配置。
  enhance?: AnimeEnhanceConfig;
  // 单帧增强覆盖按帧号字符串保存，不改变片段默认配置。
  frameEnhance?: Record<string, AnimeEnhanceOverride>;
  // 本地扩散片段无需云端生图连接，采样与超分参数保存在这里。
  localDiffusion?: AnimeLocalDiffusionConfig;
  // 每帧实际使用的随机种子按帧号保存，重绘其他帧时保持画面风格稳定。
  localSeeds?: Record<string, number>;
  // 最近一次手动批量增强的逐帧进度与失败记录。
  enhanceJob?: AnimeEnhanceJob;
  // 全局任务中心的调度优先级、自动续跑与预算保护设置。
  taskControl?: AnimeTaskControl;
  // 直接用剧情生成各帧 HTML，原画齐全后自动合成影片。
  directHtml?: true;
  regeneratingFrame?: number;
  context?: AnimeContext;
  // 制作记录标签由用户维护，仅用于列表筛选。
  tags?: string[];
  // 系列与集数用于把同一条故事线的多个片段分组；剧本与对白随分镜请求提供给文字模型。
  series?: string;
  episode?: number;
  script?: string;
  templateId?: string;
  // 参考图在生图与重绘时随请求提供给模型，名称与类型保存在任务记录。
  references?: AnimeReference[];
  video?: { frameCount: number; fps: number; duration: number; format?: AnimeVideoFormat; crf?: number };
  // GIF 为按需导出的动图副本，重绘后与影片一起失效。
  gifReady?: boolean; gif?: { frameCount: number; fps: number; duration: number };
};
export type CreateAnimeInput = {
  prompt: string; style: string; frameCount: number; fps: number; size: string; planner: PlannerCredentials;
  directHtml?: true;
  frameRenderer?: AnimeFrameRenderer;
  enhance?: AnimeEnhanceConfig;
  context?: AnimeContextInput;
  series?: string;
  episode?: number;
  script?: string;
  templateId?: string;
};
export const animeSizes = ["1536x864", "864x1536", "1024x1024", "1536x1024"];
export type AnimeManifest = Storyboard & Pick<AnimeProject, "prompt" | "style" | "frameCount" | "fps" | "size" | "directHtml" | "frameRenderer">;

// 仅导入公开清单字段，保留生成方式与明确填写的画面要求，不读取文件路径或任务状态。
export function validateAnimeManifest(value: unknown): AnimeManifest {
  const data = value as Partial<AnimeManifest> | null;
  if (!data || typeof data.prompt !== "string" || !data.prompt.trim() || data.prompt.length > 16000
    || (data.style !== undefined && (typeof data.style !== "string" || data.style.length > 1000))
    || (data.directHtml !== undefined && data.directHtml !== true)
    || (data.frameRenderer !== undefined && !animeFrameRenderers.includes(data.frameRenderer))
    || !Number.isInteger(data.frameCount) || data.frameCount! < 1 || data.frameCount! > 3600
    || !Number.isInteger(data.fps) || data.fps! < 1 || data.fps! > 240 || !animeSizes.includes(data.size!)) {
    throw new Error("分镜清单无效：请提供画面描述、1–3600 帧、1–240 fps 和支持的尺寸");
  }
  return { ...validateStoryboard(data, data.frameCount!, 1, data.directHtml), prompt: data.prompt.trim(), style: data.style?.trim() || "", frameCount: data.frameCount!, fps: data.fps!, size: data.size!,
    ...(data.directHtml ? { directHtml: true } : {}), ...(data.frameRenderer ? { frameRenderer: data.frameRenderer } : {}) };
}

// 校验完整帧序，直接生成的清单允许一致性与逐帧提示词留空。
export function validateStoryboard(value: unknown, frameCount: number, firstIndex = 1, directHtml = false): Storyboard {
  const data = value as Partial<Storyboard> | null;
  if (!data || typeof data.title !== "string" || !data.title.trim() || typeof data.consistency !== "string" || (!directHtml && !data.consistency.trim())
    || !Array.isArray(data.frames) || data.frames.length !== frameCount
    || data.frames.some((frame, index) => !frame || frame.index !== firstIndex + index || typeof frame.prompt !== "string" || (!directHtml && !frame.prompt.trim()))) {
    throw new Error(directHtml ? `原画清单无效：必须包含标题和按顺序编号的 ${frameCount} 帧` : `分镜格式无效：必须包含标题、一致性描述和按顺序编号的 ${frameCount} 帧提示词`);
  }
  return { title: data.title.trim(), consistency: data.consistency.trim(), frames: data.frames.map((frame) => ({ index: frame.index, prompt: frame.prompt.trim() })) };
}
