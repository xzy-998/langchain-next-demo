import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildFilterGraph, resolveEnhanceValues } from "./presets";
import { assertPng, pngDimensions, resolveFfmpegPath, runTool } from "./process";
import { createOpenAiImageEditor, runExternalEnhancer } from "./providers";
import { defaultTeacherPrompt, type ImageEnhanceOptions, type ImageEnhanceResult } from "./types";
import { loadEnhanceProfile } from "./train-profile";
import { scoreImageBytes } from "./quality";
import { findBuiltinEnhanceProfile } from "./builtin";
import { renderPainterlyStyle } from "./painterly";

const png = (bytes: Buffer | Uint8Array) => {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (!buffer.length) throw new Error("输入图片为空");
  return buffer;
};

type ResolvedLut = { file?: string; cube?: string; sharpen?: number; denoise?: number; renderer?: "painterly" };

// 解析 profile 参数：内置配置、训练目录、profile.json 或直接 .cube 文件。
async function resolveLut(profile: string | undefined): Promise<ResolvedLut | undefined> {
  if (!profile || !profile.trim()) return undefined;
  const reference = profile.trim().replace(/^builtin:/, "");
  const builtin = findBuiltinEnhanceProfile(reference) || findBuiltinEnhanceProfile(profile.trim());
  if (builtin) return { cube: builtin.cube, sharpen: builtin.sharpen, denoise: builtin.denoise, ...(builtin.renderer ? { renderer: builtin.renderer } : {}) };
  const loaded = await loadEnhanceProfile(profile);
  return loaded?.lutFile ? { file: loaded.lutFile, sharpen: loaded.profile?.sharpen, denoise: loaded.profile?.denoise, ...(loaded.profile?.renderer ? { renderer: loaded.profile.renderer } : {}) } : undefined;
}

// 图像增强主入口：教师模型重绘 → 外部超分/学生模型 → 厚涂成片 → FFmpeg 本地滤镜与训练 LUT。
export async function enhanceImage(input: Buffer | Uint8Array, options: ImageEnhanceOptions = {}): Promise<ImageEnhanceResult> {
  const originalInput = png(input);
  let current = originalInput;
  const source = pngDimensions(current);
  const values = resolveEnhanceValues(options);
  const ffmpegPath = resolveFfmpegPath(options.ffmpegPath);
  const stages: ImageEnhanceResult["stages"] = [];
  const signal = options.signal;

  const teacher = options.teacher;
  if (teacher) {
    signal?.throwIfAborted();
    const targetSize = values.width && values.height ? `${values.width}x${values.height}` : `${source.width}x${source.height}`;
    const prompt = options.teacherPrompt?.trim() || defaultTeacherPrompt;
    const maxRounds = Math.min(8, Math.max(1, Math.round(options.iterations ?? 1)));
    const targetScore = Math.min(100, Math.max(0, options.targetScore ?? 100));
    let best = current;
    let bestScore = maxRounds > 1 || options.targetScore !== undefined ? await scoreImageBytes(current, { ffmpegPath, tmpDir: options.tmpDir, signal }).then(result => result.score).catch(() => 0) : 0;
    let candidate = current;
    for (let round = 1; round <= maxRounds; round++) {
      signal?.throwIfAborted();
      const enhanced = await teacher(candidate, {
        input: candidate, name: "frame.png", prompt, size: targetSize, signal,
      });
      assertPng(enhanced, "教师模型");
      candidate = enhanced;
      let score = 0;
      if (maxRounds > 1 || options.targetScore !== undefined) {
        score = await scoreImageBytes(enhanced, { ffmpegPath, tmpDir: options.tmpDir, signal }).then(result => result.score).catch(() => 0);
      }
      if (round === 1 || score > bestScore) { best = enhanced; bestScore = score; }
      options.onIteration?.(round, score, bestScore);
      if (score >= targetScore) break;
    }
    current = best;
    stages.push("teacher");
    options.onStage?.("teacher");
  }
  if (options.command?.command) {
    signal?.throwIfAborted();
    const dimensions = pngDimensions(current);
    current = await runExternalEnhancer(current, options.command, {
      width: values.width ?? Math.round(dimensions.width * values.upscale),
      height: values.height ?? Math.round(dimensions.height * values.upscale),
      scale: values.upscale, preset: values.preset, signal,
    });
    stages.push("upscaler");
    options.onStage?.("upscaler");
  }

  const lut = await resolveLut(options.profile);
  // 内置厚涂成片配置：先把当前画面交给本地无头浏览器管线完成笔触、光影与调色，再执行 FFmpeg 收尾。
  if (lut?.renderer === "painterly") {
    signal?.throwIfAborted();
    current = await renderPainterlyStyle(current, { browserPath: options.browserPath, signal });
    stages.push("style");
    options.onStage?.("style");
  }
  if (lut) {
    if (typeof lut.sharpen === "number" && lut.sharpen > 0) values.sharpen = Math.min(3, values.sharpen + lut.sharpen);
    if (typeof lut.denoise === "number" && lut.denoise > 0) values.denoise = Math.max(values.denoise, lut.denoise);
  }
  const workDirectory = await mkdtemp(join(options.tmpDir ?? tmpdir(), "image-enhance-"));
  try {
    const inputFile = "input.png";
    const outputFile = "output.png";
    await writeFile(join(workDirectory, inputFile), current);
    let lutFile: string | undefined;
    if (lut?.cube) {
      lutFile = "trained.cube";
      await writeFile(join(workDirectory, lutFile), lut.cube, "utf8");
    } else if (lut?.file) {
      lutFile = "trained.cube";
      await copyFile(lut.file, join(workDirectory, lutFile));
    }
    const filterGraph = buildFilterGraph(options, lutFile, values);
    if (filterGraph) {
      signal?.throwIfAborted();
      await runTool(ffmpegPath, [
        "-y", "-v", "error", "-i", inputFile, "-vf", filterGraph,
        "-frames:v", "1", "-threads", "1", outputFile,
      ], { cwd: workDirectory, signal, timeoutMs: 120000 });
      const output = await readFile(join(workDirectory, outputFile)).catch(() => { throw new Error("FFmpeg 图像增强未生成输出文件"); });
      assertPng(output, "FFmpeg 图像增强");
      current = output;
      stages.push("ffmpeg");
      options.onStage?.("ffmpeg");
    } else if (!stages.length) {
      stages.push("ffmpeg");
    }
    const dimensions = pngDimensions(current);
    let regionApplied = false;
    const region = normalizeRegion(options.region);
    // 局部增强只替换指定矩形内的画面，矩形外保持原始输入，方便只精修面部、服装或背景。
    if (region && stages.length) {
      const left = Math.max(0, Math.min(dimensions.width - 1, Math.round(region.x * dimensions.width)));
      const top = Math.max(0, Math.min(dimensions.height - 1, Math.round(region.y * dimensions.height)));
      const regionWidth = Math.max(1, Math.min(dimensions.width - left, Math.round(region.width * dimensions.width)));
      const regionHeight = Math.max(1, Math.min(dimensions.height - top, Math.round(region.height * dimensions.height)));
      const regionFile = "region-output.png";
      await writeFile(join(workDirectory, "region-base.png"), originalInput);
      await writeFile(join(workDirectory, "region-enhanced.png"), current);
      signal?.throwIfAborted();
      await runTool(ffmpegPath, [
        "-y", "-v", "error", "-i", "region-base.png", "-i", "region-enhanced.png",
        "-filter_complex", `[0:v]scale=${dimensions.width}:${dimensions.height}:flags=lanczos[base];[1:v]crop=${regionWidth}:${regionHeight}:${left}:${top}[enh];[base][enh]overlay=${left}:${top}:format=auto[out]`,
        "-map", "[out]", "-frames:v", "1", "-threads", "1", regionFile,
      ], { cwd: workDirectory, signal, timeoutMs: 120000 });
      const composite = await readFile(join(workDirectory, regionFile)).catch(() => { throw new Error("图像局部增强未生成输出文件"); });
      assertPng(composite, "图像局部增强");
      current = composite;
      regionApplied = true;
    }
    return {
      bytes: current, width: dimensions.width, height: dimensions.height, size: `${dimensions.width}x${dimensions.height}`,
      preset: values.preset, strength: values.strength, stages, filterGraph, ...(regionApplied ? { regionApplied: true } : {}),
    };
  } finally {
    await rm(workDirectory, { recursive: true, force: true }).catch(() => undefined);
  }
}

function normalizeRegion(region: ImageEnhanceOptions["region"]) {
  if (!region) return undefined;
  const values = [region.x, region.y, region.width, region.height];
  if (!values.every(value => typeof value === "number" && Number.isFinite(value))
    || region.x < 0 || region.y < 0 || region.width <= 0 || region.height <= 0
    || region.x + region.width > 1.000001 || region.y + region.height > 1.000001) {
    throw new Error("图像增强区域须为画面内的归一化矩形");
  }
  return {
    x: Math.min(1, Math.max(0, region.x)), y: Math.min(1, Math.max(0, region.y)),
    width: Math.min(1 - region.x, region.width), height: Math.min(1 - region.y, region.height),
  };
}

// 文件级别入口，适合命令行或其他后端直接调用。
export async function enhanceImageFile(inputPath: string, outputPath: string, options: ImageEnhanceOptions = {}) {
  const source = await readFile(inputPath);
  const result = await enhanceImage(source, options);
  await writeFile(resolve(outputPath), result.bytes);
  return result;
}

export { createOpenAiImageEditor };
