import { decodeRgbPixels, pngDimensions, resolveFfmpegPath } from "./process";

// 轻量画质评分：不依赖 Python 或额外模型，用 FFmpeg 解码后评估锐度、对比度、色彩、曝光与裁切。
// 分数范围 0–100，用于迭代增强循环判断是否达到目标观感，也可作为教师输出的筛选依据。
export type ImageQualityMetrics = {
  width: number;
  height: number;
  sharpness: number;
  contrast: number;
  colorfulness: number;
  meanLuma: number;
  clipping: number;
  score: number;
};

const SCORE_SAMPLE_SIZE = 192;

function clamp(value: number, min: number, max: number) { return Math.min(max, Math.max(min, value)); }

// 纯像素评分，便于测试与复用；输入应为 RGB24 原始字节。
export function analyzeRgbQuality(rgb: Buffer, width: number, height: number): ImageQualityMetrics {
  const pixels = width * height;
  const luma = new Float32Array(pixels);
  let sumLuma = 0;
  let sumR = 0, sumG = 0, sumB = 0;
  let clipping = 0;
  for (let index = 0; index < pixels; index++) {
    const offset = index * 3;
    const r = rgb[offset] / 255, g = rgb[offset + 1] / 255, b = rgb[offset + 2] / 255;
    sumR += r; sumG += g; sumB += b;
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luma[index] = y; sumLuma += y;
    if (y < 0.02 || y > 0.98) clipping++;
  }
  const meanLuma = sumLuma / pixels;
  let variance = 0;
  for (let index = 0; index < pixels; index++) variance += (luma[index] - meanLuma) ** 2;
  const contrast = Math.sqrt(variance / pixels);

  // 拉普拉斯高频能量衡量线条清晰度；只统计内部像素，避免边框干扰。
  let laplacian = 0;
  let inner = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const index = y * width + x;
      laplacian += Math.abs(4 * luma[index] - luma[index - 1] - luma[index + 1] - luma[index - width] - luma[index + width]);
      inner++;
    }
  }
  const sharpness = inner ? laplacian / inner : 0;

  const meanR = sumR / pixels, meanG = sumG / pixels, meanB = sumB / pixels;
  let rgVariance = 0, ybVariance = 0, rgMean = 0, ybMean = 0;
  for (let index = 0; index < pixels; index++) {
    const offset = index * 3;
    const r = rgb[offset] / 255, g = rgb[offset + 1] / 255, b = rgb[offset + 2] / 255;
    const rg = r - g;
    const yb = 0.5 * (r + g) - b;
    rgMean += rg; ybMean += yb;
  }
  rgMean /= pixels; ybMean /= pixels;
  for (let index = 0; index < pixels; index++) {
    const offset = index * 3;
    const r = rgb[offset] / 255, g = rgb[offset + 1] / 255, b = rgb[offset + 2] / 255;
    const rg = r - g, yb = 0.5 * (r + g) - b;
    rgVariance += (rg - rgMean) ** 2; ybVariance += (yb - ybMean) ** 2;
  }
  const colorfulness = Math.sqrt(rgVariance / pixels + ybVariance / pixels) + 0.3 * Math.sqrt(rgMean ** 2 + ybMean ** 2);
  const clippingRatio = clipping / pixels;

  // 分段映射为 0–100：线稿清晰、层次充足、色彩有度且不偏暗/过曝的画面得分更高。
  const sharpnessScore = clamp(sharpness / 0.12, 0, 1);
  const contrastScore = clamp(1 - Math.abs(contrast - 0.2) / 0.2, 0, 1);
  const colorScore = clamp(colorfulness / 0.12, 0, 1);
  const exposureScore = clamp(1 - Math.abs(meanLuma - 0.48) / 0.4, 0, 1);
  const clippingScore = clamp(1 - clippingRatio / 0.15, 0, 1);
  const score = Math.round((sharpnessScore * 35 + contrastScore * 25 + colorScore * 20 + exposureScore * 12 + clippingScore * 8) * 10) / 10;
  return {
    width, height,
    sharpness: Math.round(sharpness * 10000) / 10000,
    contrast: Math.round(contrast * 10000) / 10000,
    colorfulness: Math.round(colorfulness * 10000) / 10000,
    meanLuma: Math.round(meanLuma * 10000) / 10000,
    clipping: Math.round(clippingRatio * 10000) / 10000,
    score,
  };
}

// 解码 PNG 并评分，供增强循环与其他工具直接调用。
export async function scoreImageBytes(bytes: Buffer, options: { ffmpegPath?: string; tmpDir?: string; signal?: AbortSignal } = {}): Promise<ImageQualityMetrics> {
  const { width, height } = pngDimensions(bytes);
  const scale = Math.min(1, SCORE_SAMPLE_SIZE / Math.max(width, height));
  const sampleWidth = Math.max(16, Math.round(width * scale));
  const sampleHeight = Math.max(16, Math.round(height * scale));
  const { mkdtemp, writeFile, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const directory = await mkdtemp(join(options.tmpDir ?? tmpdir(), "image-enhance-score-"));
  try {
    const file = join(directory, "frame.png");
    await writeFile(file, bytes);
    const rgb = await decodeRgbPixels(file, sampleWidth, sampleHeight, { ffmpegPath: resolveFfmpegPath(options.ffmpegPath), signal: options.signal });
    return analyzeRgbQuality(rgb, sampleWidth, sampleHeight);
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(() => undefined);
  }
}
