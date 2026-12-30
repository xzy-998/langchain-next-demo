// 动漫工坊与独立图像增强模块之间的唯一适配层。
// 通过动态 require 加载 src/image-enhance，模块目录被移除时本文件仍可正常编译，工坊自动退回原始出图流程。

import { animeEnhancePresets, type AnimeEnhanceConfig, type AnimeEnhanceOverride, type AnimeEnhancePreset, type AnimeEnhanceRegion } from "./anime.types";

export type ImageEnhanceModule = {
  enhanceImage(input: Buffer, options: Record<string, unknown>): Promise<{ bytes: Buffer; size: string; stages: string[]; filterGraph: string; regionApplied?: boolean }>;
  listEnhanceProfiles(root: string): Promise<Array<{ id: string; label?: string; createdAt: string; items: number; samples: number; directory: string; profileFile: string; lutFile: string; description: string; renderer?: string }>>;
  writeEnhanceDataset(options: Record<string, unknown>): Promise<{ items: Array<{ id: string; low: string; high: string }> }>;
  trainEnhanceProfile(datasetDir: string, outputDir: string, options?: Record<string, unknown>): Promise<{ id: string; label?: string; createdAt: string; items: number; samples: number; directory: string; profileFile: string; lutFile: string; description: string }>;
  removeEnhanceProfile(root: string, directory: string): Promise<void>;
  updateEnhanceProfile?(directory: string, patch: { label?: unknown; description?: unknown }): Promise<{ id: string; label?: string; createdAt: string; items: number; samples: number; directory: string; profileFile: string; lutFile: string; description: string; renderer?: string }>;
  exportEnhanceProfile?(directory: string): Promise<{ version: 1; exportedAt: string; profile: unknown; cube: string }>;
  importEnhanceProfile?(root: string, input: unknown): Promise<{ id: string; label?: string; createdAt: string; items: number; samples: number; directory: string; profileFile: string; lutFile: string; description: string; renderer?: string }>;
  scoreImageBytes(bytes: Buffer, options?: Record<string, unknown>): Promise<{ score: number; width: number; height: number; sharpness: number; contrast: number; colorfulness: number; meanLuma: number; clipping: number }>;
  listBuiltinEnhanceProfiles?(): Array<{ id: string; builtin: true; createdAt: string; items: number; samples: number; description: string; label?: string }>;
  findBuiltinEnhanceProfile?(id: string | undefined): unknown;
  registerBuiltinEnhanceProfile?(profile: Record<string, unknown>): void;
  embedBuiltinEnhanceProfile?(modelsDir: string, profile: Record<string, unknown>): Promise<{ codeFile: string; registryFile: string }>;
  autoTrainEnhanceProfile?(options: Record<string, unknown>): Promise<{ profile: { id: string; createdAt: string; items: number; samples: number; description: string; directory: string; profileFile: string; lutFile: string }; cube: string; datasetDir: string }>;
  createHtmlTeacher?(config: Record<string, unknown>): (input: Buffer, request: { input: Buffer; prompt: string; size?: string; signal?: AbortSignal }) => Promise<Buffer>;
  defaultTeacherPrompt?: string;
};

let cached: ImageEnhanceModule | null | undefined;

// 模块不存在、依赖缺失或入口异常时返回 null，不向调用方抛出加载错误。
export function loadImageEnhance(): ImageEnhanceModule | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    cached = require("../image-enhance/index") as ImageEnhanceModule;
  } catch {
    cached = null;
  }
  return cached;
}

export function imageEnhanceModuleAvailable() { return Boolean(loadImageEnhance()); }

export const animeEnhanceProfilePattern = /^[A-Za-z0-9_-]{1,80}$/;

function clampInteger(value: number, min: number, max: number) { return Math.min(max, Math.max(min, Math.round(value))); }

// 校验局部增强矩形必须在 0–1 归一化画面内，避免越界裁切或负数尺寸。
export function normalizeAnimeEnhanceRegion(value: unknown): AnimeEnhanceRegion | undefined {
  if (value === undefined || value === null) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("局部增强区域格式无效");
  const raw = value as Record<string, unknown>;
  const numbers = ["x", "y", "width", "height"].map(key => Number(raw[key]));
  if (!numbers.every(Number.isFinite)) throw new Error("局部增强区域须包含有效坐标和宽高");
  const [x, y, width, height] = numbers;
  if (x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 1.000001 || y + height > 1.000001) throw new Error("局部增强区域须位于画面范围内（0–1 归一化坐标）");
  const round = (number: number) => Math.round(number * 10000) / 10000;
  return { x: round(x), y: round(y), width: round(Math.min(width, 1 - x)), height: round(Math.min(height, 1 - y)) };
}

// 校验并规范化增强配置；字段非法时抛出可读错误，避免异常参数进入任务记录。
export function normalizeAnimeEnhanceConfig(value: unknown): AnimeEnhanceConfig {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("图像增强配置格式无效");
  const raw = value as Record<string, unknown>;
  const result: AnimeEnhanceConfig = {
    enabled: raw.enabled === true,
    preset: raw.preset === undefined ? "anime" : raw.preset as AnimeEnhancePreset,
    strength: raw.strength === undefined ? 70 : Math.round(Number(raw.strength)),
    teacher: raw.teacher === true,
    teacherRounds: raw.teacherRounds === undefined ? 1 : Math.round(Number(raw.teacherRounds)),
    targetScore: raw.targetScore === undefined ? 80 : Math.round(Number(raw.targetScore)),
  };
  if (!animeEnhancePresets.includes(result.preset as AnimeEnhancePreset)) throw new Error("请选择支持的图像增强预设");
  if (typeof raw.strength !== "undefined" && (!Number.isFinite(Number(raw.strength)) || Number(raw.strength) < 0 || Number(raw.strength) > 100)) throw new Error("图像增强强度须为 0–100");
  if (typeof raw.teacherRounds !== "undefined" && (!Number.isFinite(Number(raw.teacherRounds)) || !Number.isInteger(Number(raw.teacherRounds)) || Number(raw.teacherRounds) < 1 || Number(raw.teacherRounds) > 8)) throw new Error("教师重绘轮数须为 1–8 的整数");
  if (typeof raw.targetScore !== "undefined" && (!Number.isFinite(Number(raw.targetScore)) || Number(raw.targetScore) < 0 || Number(raw.targetScore) > 100)) throw new Error("目标画质分数须为 0–100");
  if (raw.profile !== undefined && raw.profile !== "") {
    if (typeof raw.profile !== "string" || !animeEnhanceProfilePattern.test(raw.profile)) throw new Error("图像增强配置编号无效");
    result.profile = raw.profile;
  }
  if (raw.teacherPrompt !== undefined) {
    if (typeof raw.teacherPrompt !== "string" || raw.teacherPrompt.length > 2000) throw new Error("图像增强模型提示词不能超过 2000 字");
    const prompt = raw.teacherPrompt.trim();
    if (prompt) result.teacherPrompt = prompt;
  }
  const region = normalizeAnimeEnhanceRegion(raw.region);
  if (region) result.region = region;
  return result;
}

// 单帧覆盖只接受显式填写的字段，空对象返回 undefined 表示清除覆盖。
export function normalizeAnimeEnhanceOverride(value: unknown): AnimeEnhanceOverride | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("单帧增强覆盖格式无效");
  const raw = value as Record<string, unknown>;
  const result: AnimeEnhanceOverride = {};
  if (raw.preset !== undefined) {
    if (!animeEnhancePresets.includes(raw.preset as AnimeEnhancePreset)) throw new Error("请选择支持的图像增强预设");
    result.preset = raw.preset as AnimeEnhancePreset;
  }
  if (raw.strength !== undefined && raw.strength !== "") {
    const strength = Number(raw.strength);
    if (!Number.isFinite(strength) || strength < 0 || strength > 100) throw new Error("图像增强强度须为 0–100");
    result.strength = Math.round(strength);
  }
  const region = normalizeAnimeEnhanceRegion(raw.region);
  if (region) result.region = region;
  return Object.keys(result).length ? result : undefined;
}

// 构建传给独立模块的教师提示词：保持构图与元素，对齐内置画风参考的厚涂质感与成片光影。
export function buildAnimeTeacherPrompt(style: string, consistency: string, custom?: string) {
  if (custom?.trim()) return custom.trim();
  const parts = ["以原画为基础重绘为高精度日系动画电影成片插画：保持主体位置、动作、姿态、构图、镜头、角色外观、服装与全部场景元素不变，不得缺失或改变主体。画风对齐内置画风参考：柔和厚涂与细腻赛璐璐结合，细腻发丝分层、服装材质与云层层次，柔和明暗过渡与体积光影，逆光轮廓光与柔光泛光，夕阳暖橙粉与冷蓝对比通透，水洼与地面反射，细微胶片颗粒；不要扁平简笔画、粗黑描边或低幼卡通画风，不要文字、水印、分格或拼贴。可使用 HTML 内联 canvas 载入原画（<img src=\"__INPUT_IMAGE__\">）同步完成厚涂笔触、光影与调色，或用内联 SVG 高密度重绘。"];
  if (style.trim()) parts.push(`画风：${style.trim()}。`);
  if (consistency.trim()) parts.push(`固定设定：${consistency.trim()}`);
  return parts.join("");
}

// 解析项目记录中的增强配置；旧任务没有该字段视为不启用。
export function parseAnimeEnhanceConfig(value: unknown): AnimeEnhanceConfig | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  try { return normalizeAnimeEnhanceConfig(value); }
  catch { return undefined; }
}

export { clampInteger };
