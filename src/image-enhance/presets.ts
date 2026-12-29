import type { ImageEnhancePreset, ImageEnhancePresetSpec, ImageEnhanceSettings, ResolvedEnhanceValues } from "./types";
import { imageEnhancePresets } from "./types";

// 各预设给出强度 100 时的滤镜目标值，按用户强度线性缩放，避免不同画面风格互相干扰。
export const presetSpecs: Record<ImageEnhancePreset, ImageEnhancePresetSpec> = {
  anime: {
    label: "动画电影",
    description: "强化线稿与赛璐璐上色，适度降噪、提饱和与对比，适合二维动画和动漫画面。",
    denoise: 0.45, sharpen: 1.0, cas: 0.5, contrast: 0.08, saturation: 0.16, vibrance: 0.22, gamma: 0.985, grain: 0,
  },
  realistic: {
    label: "自然写实",
    description: "轻度降噪与锐化，保守提升层次与肤色，适合真人漫剧和写实画面。",
    denoise: 0.35, sharpen: 0.55, cas: 0.25, contrast: 0.05, saturation: 0.08, vibrance: 0.1, gamma: 1.0, grain: 0,
  },
  comic: {
    label: "国漫质感",
    description: "提高对比、饱和度与锐度并轻微加颗粒，适合国漫、漫画分镜和动态漫。",
    denoise: 0.4, sharpen: 0.8, cas: 0.4, contrast: 0.1, saturation: 0.12, vibrance: 0.18, gamma: 0.97, grain: 1.6,
  },
  custom: {
    label: "自定义",
    description: "只使用显式提供的参数。",
    denoise: 0, sharpen: 0, cas: 0, contrast: 0, saturation: 0, vibrance: 0, gamma: 1, grain: 0,
  },
};

function clamp(value: number, min: number, max: number) { return Math.min(max, Math.max(min, value)); }
function finite(value: unknown, fallback: number) { return typeof value === "number" && Number.isFinite(value) ? value : fallback; }

// 归一化并校验增强参数，非法取值回落到预设，避免把异常滤镜参数传给 FFmpeg。
export function resolveEnhanceValues(settings: ImageEnhanceSettings = {}): ResolvedEnhanceValues {
  const preset = settings.preset && imageEnhancePresets.includes(settings.preset) ? settings.preset : "anime";
  const strength = clamp(Math.round(finite(settings.strength, 70)), 0, 100);
  const ratio = strength / 100;
  const spec = presetSpecs[preset];
  const pick = (key: keyof Omit<ImageEnhancePresetSpec, "label" | "description">) => {
    const override = settings[key];
    return typeof override === "number" && Number.isFinite(override) ? override : spec[key];
  };
  const upscaleRaw = finite(settings.upscale, 1);
  const upscale = clamp(Math.round(upscaleRaw * 4) / 4, 1, 4);
  const width = settings.width !== undefined && Number.isInteger(settings.width) && settings.width! > 0 && settings.width! <= 16384 ? settings.width : undefined;
  const height = settings.height !== undefined && Number.isInteger(settings.height) && settings.height! > 0 && settings.height! <= 16384 ? settings.height : undefined;
  return {
    preset, strength,
    denoise: clamp(pick("denoise") * ratio, 0, 3),
    sharpen: clamp(pick("sharpen") * ratio, 0, 3),
    cas: clamp(pick("cas") * ratio, 0, 1),
    contrast: clamp((preset === "custom" ? pick("contrast") : pick("contrast") * ratio) + 1, 0.2, 3),
    saturation: clamp((preset === "custom" ? pick("saturation") : pick("saturation") * ratio) + 1, 0, 3),
    vibrance: clamp((preset === "custom" ? pick("vibrance") : pick("vibrance") * ratio), -1, 1),
    gamma: clamp(1 + (pick("gamma") - 1) * ratio, 0.2, 3),
    grain: clamp(pick("grain") * ratio, 0, 20),
    upscale,
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
  };
}

const fmt = (value: number, digits = 4) => {
  const rounded = Number(value.toFixed(digits));
  return String(Number.isInteger(rounded) ? rounded : rounded).replace(/^(-?)0\./, "$1.");
};

// 按参数生成 FFmpeg 滤镜链；lutFile 为复制到工作目录相对路径的 .cube 文件。
export function buildFilterGraph(settings: ImageEnhanceSettings = {}, lutFile?: string, resolved?: ResolvedEnhanceValues): string {
  const values = resolved ?? resolveEnhanceValues(settings);
  const filters: string[] = [];
  if (values.denoise > 0.02) {
    const spatial = fmt(values.denoise * 4, 2);
    const chroma = fmt(values.denoise * 3, 2);
    filters.push(`hqdn3d=luma_spatial=${spatial}:chroma_spatial=${chroma}:luma_tmp=0:chroma_tmp=0`);
  }
  if (values.contrast !== 1 || values.saturation !== 1 || values.gamma !== 1) {
    filters.push(`eq=contrast=${fmt(values.contrast)}:saturation=${fmt(values.saturation)}:gamma=${fmt(values.gamma)}`);
  }
  if (Math.abs(values.vibrance) > 0.001) filters.push(`vibrance=intensity=${fmt(values.vibrance)}`);
  if (lutFile) filters.push(`lut3d=file=${lutFile}`);
  if (values.width && values.height) {
    filters.push(`scale=${values.width}:${values.height}:flags=lanczos:force_original_aspect_ratio=decrease`);
    filters.push(`pad=${values.width}:${values.height}:(ow-iw)/2:(oh-ih)/2:color=black`);
  } else if (values.width || values.height) {
    if (values.width) filters.push(`scale=${values.width}:-1:flags=lanczos`);
    else filters.push(`scale=-1:${values.height}:flags=lanczos`);
  } else if (values.upscale > 1.001) {
    filters.push(`scale=iw*${fmt(values.upscale, 3)}:ih*${fmt(values.upscale, 3)}:flags=lanczos`);
  }
  if (values.sharpen > 0.02) filters.push(`unsharp=5:5:${fmt(values.sharpen, 3)}:5:5:0`);
  if (values.cas > 0.02) filters.push(`cas=strength=${fmt(values.cas, 3)}`);
  if (values.grain > 0.05) filters.push(`noise=alls=${fmt(values.grain, 2)}:allf=t`);
  return filters.join(",");
}
