import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHtmlTeacher, vectorTeacherPrompt } from "./teacher-vector";
import { trainEnhanceProfile, writeEnhanceDataset } from "./train-profile";
import { pngDimensions } from "./process";
import type { EnhanceDatasetManifest, EnhanceProfileSummary, TeacherEnhancer } from "./types";

export type AutoTrainEnhanceOptions = {
  images: Array<{ bytes?: Buffer; path?: string; name?: string }>;
  baseUrl?: string;
  apiKey?: string;
  model: string;
  outputDir: string;
  datasetDir?: string;
  profileId: string;
  prompt?: string;
  width?: number;
  height?: number;
  samples?: number;
  maxTokens?: number;
  timeoutMs?: number;
  browserPath?: string;
  ffmpegPath?: string;
  concurrency?: number;
  signal?: AbortSignal;
  referenceImages?: Array<{ bytes: Buffer; mime?: string }>;
  // 可注入已有教师适配器，便于测试或接入其他模型协议。
  teacher?: TeacherEnhancer;
  onProgress?: (info: { stage: "teacher" | "train"; done: number; total: number }) => void;
};

export type AutoTrainEnhanceResult = {
  profile: EnhanceProfileSummary;
  cube: string;
  manifest: EnhanceDatasetManifest;
  datasetDir: string;
};

// 自动训练入口：教师模型生成高质量目标 → 保存配对数据集 → 训练色彩映射 LUT 与锐化参数。
export async function autoTrainEnhanceProfile(options: AutoTrainEnhanceOptions): Promise<AutoTrainEnhanceResult> {
  if (!options.images.length) throw new Error("训练至少需要一张原画");
  const selected = options.images.slice(0, Math.max(1, Math.min(16, Math.round(options.samples ?? 4))));
  const first = selected[0].bytes ? Buffer.from(selected[0].bytes) : await readFile(selected[0].path!);
  const dimensions = pngDimensions(first);
  const width = options.width ?? dimensions.width;
  const height = options.height ?? dimensions.height;
  const teacher = options.teacher ?? createHtmlTeacher({
    baseUrl: options.baseUrl ?? "", apiKey: options.apiKey ?? "", model: options.model,
    width, height, prompt: options.prompt, maxTokens: options.maxTokens, timeoutMs: options.timeoutMs,
    browserPath: options.browserPath, ffmpegPath: options.ffmpegPath, referenceImages: options.referenceImages,
  });
  const outputDir = resolve(options.outputDir);
  const datasetDir = resolve(options.datasetDir ?? join(outputDir, "dataset"));
  const manifest = await writeEnhanceDataset({
    images: selected, teacher, outputDir: datasetDir, prompt: options.prompt?.trim() || vectorTeacherPrompt,
    teacherName: options.model, signal: options.signal, concurrency: options.concurrency,
    onProgress: (done, total) => options.onProgress?.({ stage: "teacher", done, total }),
  });
  options.signal?.throwIfAborted();
  const profile = await trainEnhanceProfile(datasetDir, outputDir, { id: options.profileId, ffmpegPath: options.ffmpegPath, signal: options.signal });
  options.onProgress?.({ stage: "train", done: 1, total: 1 });
  const cube = await readFile(profile.lutFile, "utf8");
  return { profile, cube, manifest, datasetDir };
}
