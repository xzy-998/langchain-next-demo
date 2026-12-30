import type { ImageQualityMetrics } from "../image-enhance/quality";

// 不同目标风格使用不同的验收档位：自然风格对色彩更克制，鲜艳与国漫风格对饱和、对比要求更高。
export const localAcceptanceProfiles = ["natural", "vivid", "comic", "soft"] as const;
export type LocalAcceptanceProfile = (typeof localAcceptanceProfiles)[number];

export type LocalAcceptanceCheck = { actual: number; required: number; passed: boolean; comparison: ">=" | "<=" };
export type LocalAcceptanceResult = {
  accepted: boolean;
  profile: LocalAcceptanceProfile;
  targetScore: number;
  thresholds: { score: number; sharpness: number; contrast: number; colorfulness: number; lumaTolerance: number; maxClipping: number };
  checks: { score: LocalAcceptanceCheck; sharpness: LocalAcceptanceCheck; contrast: LocalAcceptanceCheck; colorfulness: LocalAcceptanceCheck; exposure: LocalAcceptanceCheck; clipping: LocalAcceptanceCheck };
  rejected: string[];
};

const profileRatios: Record<LocalAcceptanceProfile, { scoreOffset: number; sharpness: number; contrast: number; colorfulness: number; lumaTolerance: number; maxClipping: number }> = {
  natural: { scoreOffset: 0.7, sharpness: 0.85, contrast: 0.85, colorfulness: 0.8, lumaTolerance: 0.12, maxClipping: 0.03 },
  vivid: { scoreOffset: 0.3, sharpness: 0.9, contrast: 0.95, colorfulness: 0.95, lumaTolerance: 0.14, maxClipping: 0.04 },
  comic: { scoreOffset: 0.5, sharpness: 0.95, contrast: 0.9, colorfulness: 0.9, lumaTolerance: 0.13, maxClipping: 0.04 },
  soft: { scoreOffset: 1.2, sharpness: 0.75, contrast: 0.7, colorfulness: 0.65, lumaTolerance: 0.15, maxClipping: 0.04 },
};

function round(value: number, digits = 4) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function validMetrics(value: unknown): value is ImageQualityMetrics {
  if (!value || typeof value !== "object") return false;
  const metrics = value as Partial<ImageQualityMetrics>;
  return ["score", "sharpness", "contrast", "colorfulness", "meanLuma", "clipping"].every((key) => Number.isFinite((metrics as Record<string, unknown>)[key]));
}

export type LocalAcceptanceOptions = {
  profile?: LocalAcceptanceProfile;
  overrides?: Partial<{ score: number; sharpness: number; contrast: number; colorfulness: number; lumaTolerance: number; maxClipping: number }>;
};

// 按目标图和候选图的画质指标逐项验收；任一项不达标即整体不通过，并返回明确原因。
export function evaluateLocalAcceptance(target: unknown, candidate: unknown, options: LocalAcceptanceOptions = {}): LocalAcceptanceResult {
  if (!validMetrics(target) || !validMetrics(candidate)) throw new Error("验收需要完整的目标图与候选图画质指标");
  if (options.profile !== undefined && !localAcceptanceProfiles.includes(options.profile)) throw new Error("不支持的验收档位");
  if (options.overrides !== undefined) {
    if (!options.overrides || typeof options.overrides !== "object" || Array.isArray(options.overrides)) throw new Error("验收阈值覆盖值格式无效");
    for (const [key, value] of Object.entries(options.overrides)) {
      if (!["score", "sharpness", "contrast", "colorfulness", "lumaTolerance", "maxClipping"].includes(key) || value === undefined) continue;
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw new Error("验收阈值覆盖值必须为非负数字");
    }
  }
  const profile = options.profile ?? "natural";
  const ratio = profileRatios[profile];
  const thresholds = {
    score: round(Math.max(0, target.score - ratio.scoreOffset), 1),
    sharpness: round(target.sharpness * ratio.sharpness),
    contrast: round(target.contrast * ratio.contrast),
    colorfulness: round(target.colorfulness * ratio.colorfulness),
    lumaTolerance: ratio.lumaTolerance,
    maxClipping: ratio.maxClipping,
    ...(options.overrides?.score !== undefined ? { score: round(options.overrides.score, 1) } : {}),
    ...(options.overrides?.sharpness !== undefined ? { sharpness: round(options.overrides.sharpness) } : {}),
    ...(options.overrides?.contrast !== undefined ? { contrast: round(options.overrides.contrast) } : {}),
    ...(options.overrides?.colorfulness !== undefined ? { colorfulness: round(options.overrides.colorfulness) } : {}),
    ...(options.overrides?.lumaTolerance !== undefined ? { lumaTolerance: round(options.overrides.lumaTolerance) } : {}),
    ...(options.overrides?.maxClipping !== undefined ? { maxClipping: round(options.overrides.maxClipping) } : {}),
  };
  const exposureDelta = round(Math.abs(candidate.meanLuma - target.meanLuma));
  const checks: LocalAcceptanceResult["checks"] = {
    score: { actual: candidate.score, required: thresholds.score, passed: candidate.score >= thresholds.score, comparison: ">=" },
    sharpness: { actual: candidate.sharpness, required: thresholds.sharpness, passed: candidate.sharpness >= thresholds.sharpness, comparison: ">=" },
    contrast: { actual: candidate.contrast, required: thresholds.contrast, passed: candidate.contrast >= thresholds.contrast, comparison: ">=" },
    colorfulness: { actual: candidate.colorfulness, required: thresholds.colorfulness, passed: candidate.colorfulness >= thresholds.colorfulness, comparison: ">=" },
    exposure: { actual: exposureDelta, required: thresholds.lumaTolerance, passed: exposureDelta <= thresholds.lumaTolerance, comparison: "<=" },
    clipping: { actual: candidate.clipping, required: thresholds.maxClipping, passed: candidate.clipping <= thresholds.maxClipping, comparison: "<=" },
  };
  const rejected = Object.entries(checks).filter(([, check]) => !check.passed).map(([name, check]) => `${name} ${check.actual} 未满足 ${check.comparison} ${check.required}`);
  return { accepted: rejected.length === 0, profile, targetScore: target.score, thresholds, checks, rejected };
}
