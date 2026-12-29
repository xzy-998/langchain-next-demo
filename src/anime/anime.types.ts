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
export type AnimeReference = { id: string; name: string; kind: AnimeReferenceKind };
// 图像增强由独立模块执行；预设与强度保存在任务记录中，未启用时保持原有出图流程。
export const animeEnhancePresets = ["anime", "realistic", "comic", "custom"] as const;
export type AnimeEnhancePreset = (typeof animeEnhancePresets)[number];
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
};
export type AnimeFrame = { index: number; prompt: string; revision?: number };
export type Storyboard = { title: string; consistency: string; frames: AnimeFrame[] };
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
  // 直接用剧情生成各帧 HTML，原画齐全后自动合成影片。
  directHtml?: true;
  regeneratingFrame?: number;
  context?: AnimeContext;
  // 制作记录标签由用户维护，仅用于列表筛选。
  tags?: string[];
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
