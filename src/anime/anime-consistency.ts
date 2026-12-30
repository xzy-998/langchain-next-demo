import { join } from "node:path";
import { runFfmpegBuffer } from "./anime-ffmpeg";

export type ConsistencyFrame = {
  index: number;
  score: number;
  previousSimilarity?: number;
  nextSimilarity?: number;
  neighborSimilarity: number;
  luma: number;
  lumaDelta?: number;
  outlier: boolean;
  reasons: string[];
};

export type ConsistencyReport = {
  frameCount: number;
  sampleSize: number;
  threshold: number;
  averageSimilarity: number;
  consistencyScore: number;
  outliers: number[];
  frames: ConsistencyFrame[];
};

const sampleSize = 64;
const histogramBins = 32;

type FrameFeature = { luma: Float32Array; rgb: Buffer; meanLuma: number; histogram: Float32Array };

function round(value: number, digits = 1) { const factor = 10 ** digits; return Math.round(value * factor) / factor; }

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function extractFeature(rgb: Buffer): FrameFeature {
  const pixels = sampleSize * sampleSize;
  const luma = new Float32Array(pixels);
  const histogram = new Float32Array(histogramBins);
  let sum = 0;
  for (let index = 0; index < pixels; index++) {
    const offset = index * 3;
    const y = (0.2126 * rgb[offset] + 0.7152 * rgb[offset + 1] + 0.0722 * rgb[offset + 2]) / 255;
    luma[index] = y; sum += y;
    histogram[Math.min(histogramBins - 1, Math.max(0, Math.floor(y * histogramBins)))]++;
  }
  for (let bin = 0; bin < histogramBins; bin++) histogram[bin] /= pixels;
  return { luma, rgb, meanLuma: sum / pixels, histogram };
}

// 综合亮度直方图、逐像素色差和平均亮度，得到 0–100 的相邻帧相似度；同画面接近 100。
function frameSimilarity(left: FrameFeature, right: FrameFeature) {
  let histogramIntersection = 0;
  for (let bin = 0; bin < histogramBins; bin++) histogramIntersection += Math.min(left.histogram[bin], right.histogram[bin]);
  let difference = 0;
  for (let index = 0; index < left.rgb.length; index++) difference += Math.abs(left.rgb[index] - right.rgb[index]);
  const colorSimilarity = 1 - difference / (left.rgb.length * 255);
  const lumaSimilarity = 1 - Math.min(1, Math.abs(left.meanLuma - right.meanLuma));
  const combined = 0.55 * histogramIntersection + 0.35 * colorSimilarity + 0.10 * lumaSimilarity;
  return round(Math.min(100, Math.max(0, combined * 100)));
}

// 逐帧比较相邻画面，标出可能的闪烁或跳变帧；只做提示，不自动改动原画。
export function analyzeFrameFeatures(features: FrameFeature[]): ConsistencyReport {
  const count = features.length;
  if (!count) return { frameCount: 0, sampleSize, threshold: 0, averageSimilarity: 0, consistencyScore: 0, outliers: [], frames: [] };
  const similarities: number[] = [];
  for (let index = 1; index < count; index++) similarities.push(frameSimilarity(features[index - 1], features[index]));
  const medianSimilarity = similarities.length ? median(similarities) : 100;
  const threshold = Math.max(35, Math.round((medianSimilarity - 18) * 10) / 10);
  const frames: ConsistencyFrame[] = [];
  const outliers: number[] = [];
  for (let index = 0; index < count; index++) {
    const previousSimilarity = index > 0 ? similarities[index - 1] : undefined;
    const nextSimilarity = index < count - 1 ? similarities[index] : undefined;
    const available = [previousSimilarity, nextSimilarity].filter((value): value is number => value !== undefined);
    const neighborSimilarity = available.length ? available.reduce((sum, value) => sum + value, 0) / available.length : 100;
    const luma = features[index].meanLuma;
    const lumaDelta = index > 0 ? round(Math.abs(luma - features[index - 1].meanLuma), 3) : undefined;
    const reasons: string[] = [];
    // 内部帧同时检查前后两侧，单帧闪烁会造成两侧相似度同时下降；首尾帧只做明显异常兜底。
    const localMin = available.length ? Math.min(...available) : 100;
    const similarityLow = count > 1 && (index > 0 && index < count - 1
      ? localMin < Math.max(35, medianSimilarity * 0.72) && neighborSimilarity < medianSimilarity - 8
      : available[0] < Math.min(48, medianSimilarity * 0.65));
    if (similarityLow) reasons.push("与相邻帧差异较大");
    if (index > 0 && index < count - 1) {
      const neighborLuma = (features[index - 1].meanLuma + features[index + 1].meanLuma) / 2;
      if (Math.abs(luma - neighborLuma) > 0.13 && localMin < Math.max(72, medianSimilarity * 0.88)) reasons.push("亮度跳变");
    }
    const outlier = reasons.length > 0;
    if (outlier) outliers.push(index + 1);
    frames.push({
      index: index + 1, score: round(Math.min(100, Math.max(0, neighborSimilarity))),
      ...(previousSimilarity !== undefined ? { previousSimilarity } : {}),
      ...(nextSimilarity !== undefined ? { nextSimilarity } : {}),
      neighborSimilarity: round(neighborSimilarity), luma: round(luma, 3),
      ...(lumaDelta !== undefined ? { lumaDelta } : {}), outlier, reasons,
    });
  }
  const averageSimilarity = similarities.length ? similarities.reduce((sum, value) => sum + value, 0) / similarities.length : 100;
  return {
    frameCount: count, sampleSize, threshold, averageSimilarity: round(averageSimilarity), consistencyScore: round(averageSimilarity),
    outliers, frames,
  };
}

// 用一次 FFmpeg 管道把连续原画缩小为 RGB 采样，再在内存里计算一致性，避免逐帧启动进程。
export async function analyzeFrameConsistency(directory: string, frameCount: number, options: { signal?: AbortSignal } = {}): Promise<ConsistencyReport> {
  if (!Number.isInteger(frameCount) || frameCount < 1) throw new Error("没有可检查的原画帧");
  const frameBytes = sampleSize * sampleSize * 3;
  const maxOutputBytes = frameBytes * frameCount + 1024 * 1024;
  const { stdout } = await runFfmpegBuffer([
    "-v", "error", "-start_number", "1", "-i", join(directory, "frame-%04d.png"),
    "-frames:v", String(frameCount), "-vf", `scale=${sampleSize}:${sampleSize}:flags=area`,
    "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
  ], { signal: options.signal, maxOutputBytes });
  if (stdout.length < frameBytes * frameCount) throw new Error("读取原画序列失败，无法完成一致性检查");
  const features: FrameFeature[] = [];
  for (let index = 0; index < frameCount; index++) features.push(extractFeature(stdout.subarray(index * frameBytes, (index + 1) * frameBytes)));
  return analyzeFrameFeatures(features);
}
