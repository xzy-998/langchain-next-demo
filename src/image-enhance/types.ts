// 图像增强模块的公共类型；该文件不引用任何宿主项目代码，可随整个目录迁移。

export const imageEnhancePresets = ["anime", "realistic", "comic", "custom"] as const;
export type ImageEnhancePreset = (typeof imageEnhancePresets)[number];

// 局部增强区域使用相对画面宽高的 0–1 归一化坐标，避免不同画幅下换算不一致。
export type ImageEnhanceRegion = { x: number; y: number; width: number; height: number };

// 预设以强度 100 时的目标滤镜参数描述，实际应用时按 strength 0–100 等比缩放。
export type ImageEnhancePresetSpec = {
  label: string;
  description: string;
  denoise: number;
  sharpen: number;
  cas: number;
  contrast: number;
  saturation: number;
  vibrance: number;
  gamma: number;
  grain: number;
};

// 直接可序列化、可存入任务 JSON 的增强参数。
export type ImageEnhanceSettings = {
  enabled?: boolean;
  preset?: ImageEnhancePreset;
  strength?: number;
  denoise?: number;
  sharpen?: number;
  cas?: number;
  contrast?: number;
  saturation?: number;
  vibrance?: number;
  gamma?: number;
  grain?: number;
  upscale?: number;
  width?: number;
  height?: number;
  profile?: string;
  teacherPrompt?: string;
  region?: ImageEnhanceRegion;
};

export type TeacherRequest = {
  input: Buffer;
  name?: string;
  prompt: string;
  size?: string;
  signal?: AbortSignal;
};

// 教师模型适配器：接收原图 Buffer，返回增强/重绘后的 PNG Buffer。
export type TeacherEnhancer = (input: Buffer, request: TeacherRequest) => Promise<Buffer>;

// 外部命令行增强器（Real-ESRGAN、waifu2x、自带 ONNX 推理脚本等）。
export type ExternalCommandOptions = {
  command: string;
  // 支持占位符：{input} {output} {width} {height} {scale} {preset}
  args?: string[];
  timeoutMs?: number;
  env?: Record<string, string>;
};

export type ImageEnhanceStage = "teacher" | "style" | "upscaler" | "ffmpeg";

export type ResolvedEnhanceValues = {
  preset: ImageEnhancePreset;
  strength: number;
  denoise: number;
  sharpen: number;
  cas: number;
  contrast: number;
  saturation: number;
  vibrance: number;
  gamma: number;
  grain: number;
  upscale: number;
  width?: number;
  height?: number;
};

export type ImageEnhanceOptions = ImageEnhanceSettings & {
  ffmpegPath?: string;
  browserPath?: string;
  teacher?: TeacherEnhancer;
  command?: ExternalCommandOptions;
  signal?: AbortSignal;
  tmpDir?: string;
  onStage?: (stage: ImageEnhanceStage) => void;
  // 教师重绘最大轮数（1–8）与目标画质分数（0–100）：未达标时继续把上一轮结果交给教师重绘。
  iterations?: number;
  targetScore?: number;
  onIteration?: (round: number, score: number, bestScore: number) => void;
};

export type ImageEnhanceResult = {
  bytes: Buffer;
  width: number;
  height: number;
  size: string;
  preset: ImageEnhancePreset;
  strength: number;
  stages: ImageEnhanceStage[];
  filterGraph: string;
  regionApplied?: boolean;
};

// 配对数据集条目：low 为原始画面，high 为教师模型输出。
export type EnhanceDatasetItem = {
  id: string;
  low: string;
  high: string;
  prompt?: string;
};

export type EnhanceDatasetManifest = {
  version: 1;
  createdAt: string;
  teacher: string;
  items: EnhanceDatasetItem[];
};

// 固化在代码中的训练配置：LUT 文本随源码一起分发，运行时不依赖模型接口。
export type BuiltinEnhanceProfile = {
  id: string;
  label?: string;
  description: string;
  createdAt: string;
  items: number;
  samples: number;
  lutSize: number;
  matrix: number[][];
  bias: number[];
  polynomial?: number[][];
  sharpen: number;
  denoise: number;
  renderer?: "painterly";
  cube: string;
};

// 固化在代码中的训练配置汇总。
export type BuiltinEnhanceProfileInfo = {
  id: string;
  builtin: true;
  createdAt: string;
  items: number;
  samples: number;
  description: string;
  label?: string;
  renderer?: "painterly";
};

// 训练得到的增强配置，可直接用于运行时 profile 参数。
export type EnhanceProfile = {
  version: 1;
  id: string;
  label?: string;
  createdAt: string;
  source: { dataset: string; items: number };
  lutSize: number;
  lutFile: string;
  matrix: number[][];
  bias: number[];
  polynomial?: number[][];
  sharpen: number;
  denoise: number;
  renderer?: "painterly";
  samples: number;
  description: string;
};

export type EnhanceProfileSummary = {
  id: string;
  label?: string;
  createdAt: string;
  items: number;
  samples: number;
  directory: string;
  profileFile: string;
  lutFile: string;
  description: string;
  renderer?: "painterly";
};

// 可移植的增强配置交换格式：profile.json 与 .cube 合并为单个 JSON 文件。
export type EnhanceProfileExport = {
  version: 1;
  exportedAt: string;
  profile: EnhanceProfile;
  cube: string;
};

export const defaultTeacherPrompt =
  "将这张画面重绘为商业动画电影成片插画：保持构图、角色外观、服装、姿态、镜头和全部元素不变，提升厚涂笔触与柔和明暗过渡、细腻发丝与材质、逆光轮廓光与体积光影、丰富云层与色彩通透度，画面干净精致，不要文字、水印、分格或拼贴。";
