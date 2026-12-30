import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { assertPng, decodeRgbPixels, pngDimensions } from "./process";
import { defaultTeacherPrompt, type EnhanceDatasetItem, type EnhanceDatasetManifest, type EnhanceProfile, type EnhanceProfileExport, type EnhanceProfileSummary, type TeacherEnhancer } from "./types";

// 用 FFmpeg 把图片解码为小尺寸 RGB 像素，按对应像素学习教师模型的色彩与对比映射。
function clamp(value: number, min: number, max: number) { return Math.min(max, Math.max(min, value)); }

type NormalSystem = { size: number; ata: number[][]; atb: number[][] };

function createSystem(size: number): NormalSystem {
  return {
    size,
    ata: Array.from({ length: size }, () => new Array(size).fill(0)),
    atb: Array.from({ length: 3 }, () => new Array(size).fill(0)),
  };
}

function accumulate(system: NormalSystem, features: number[], target: number[]) {
  for (let row = 0; row < system.size; row++) {
    for (let column = 0; column < system.size; column++) system.ata[row][column] += features[row] * features[column];
    for (let channel = 0; channel < 3; channel++) system.atb[channel][row] += features[row] * target[channel];
  }
}

const affineFeatures = (r: number, g: number, b: number) => [r, g, b, 1];
const polynomialFeatures = (r: number, g: number, b: number) => [1, r, g, b, r * r, g * g, b * b, r * g, r * b, g * b];

// 高斯消元求解线性方程组；带岭正则与先验解，避免画面不相关的样本让色彩映射过拟合或发散。
function solve(system: NormalSystem, channel: number, prior?: number[], ridge = 0) {
  const size = system.size;
  const matrix = system.ata.map((row, index) => [
    ...row.map((value, column) => value + (index === column ? 1e-4 + ridge : 0)),
    system.atb[channel][index] + (prior ? ridge * prior[index] : 0),
  ]);
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    if (Math.abs(matrix[pivot][column]) < 1e-12) continue;
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    const divisor = matrix[column][column];
    for (let position = column; position <= size; position++) matrix[column][position] /= divisor;
    for (let row = 0; row < size; row++) {
      if (row === column) continue;
      const factor = matrix[row][column];
      if (!factor) continue;
      for (let position = column; position <= size; position++) matrix[row][position] -= factor * matrix[column][position];
    }
  }
  return matrix.map(row => row[size]);
}

// 计算灰度图的高频能量（拉普拉斯绝对值均值），用于估计教师结果相对原图的锐化需求。
function highFrequencyEnergy(rgb: Buffer, width: number, height: number) {
  const luma = (offset: number) => (0.2126 * rgb[offset] + 0.7152 * rgb[offset + 1] + 0.0722 * rgb[offset + 2]) / 255;
  let total = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const center = (y * width + x) * 3;
      const value = 4 * luma(center) - luma(center - 3) - luma(center + 3) - luma(center - width * 3) - luma(center + width * 3);
      total += Math.abs(value); count++;
    }
  }
  return count ? total / count : 0;
}

// 生成 FFmpeg lut3d 可读取的 3D LUT 文本，按 .cube 规范以 R 最快、B 最慢的顺序展开。
export function buildCubeLut(matrix: number[][], bias: number[], size = 17, polynomial?: number[][]) {
  const lines = [`TITLE "image-enhance trained profile"`, `LUT_3D_SIZE ${size}`];
  for (let blue = 0; blue < size; blue++) {
    for (let green = 0; green < size; green++) {
      for (let red = 0; red < size; red++) {
        const input = [red / (size - 1), green / (size - 1), blue / (size - 1)];
        const features = polynomial ? polynomialFeatures(input[0], input[1], input[2]) : undefined;
        const output = [0, 1, 2].map(channel => clamp(features && polynomial?.[channel]
          ? features.reduce((sum, value, index) => sum + value * (polynomial[channel][index] || 0), 0)
          : matrix[channel][0] * input[0] + matrix[channel][1] * input[1] + matrix[channel][2] * input[2] + bias[channel], 0, 1));
        lines.push(output.map(value => value.toFixed(6)).join(" "));
      }
    }
  }
  return lines.join("\n") + "\n";
}

export type EnhanceDatasetInput = {
  name?: string;
  bytes?: Buffer;
  path?: string;
};

export type WriteEnhanceDatasetOptions = {
  images: EnhanceDatasetInput[];
  teacher: TeacherEnhancer;
  outputDir: string;
  prompt?: string;
  teacherName?: string;
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
  concurrency?: number;
};

// 调用教师模型逐张生成高质量目标图，并保存低质/高质配对数据集与清单。
export async function writeEnhanceDataset(options: WriteEnhanceDatasetOptions): Promise<EnhanceDatasetManifest> {
  if (!options.images.length) throw new Error("配对数据集至少需要一张图片");
  const outputDir = resolve(options.outputDir);
  const lowDir = join(outputDir, "low");
  const highDir = join(outputDir, "high");
  await mkdir(lowDir, { recursive: true });
  await mkdir(highDir, { recursive: true });
  const items: EnhanceDatasetItem[] = new Array(options.images.length);
  const prompt = options.prompt?.trim() || defaultTeacherPrompt;
  const concurrency = Math.min(4, Math.max(1, Math.round(options.concurrency ?? 1)));
  let nextIndex = 0;
  let completed = 0;
  const worker = async () => {
    for (;;) {
      const index = nextIndex++;
      if (index >= options.images.length) return;
      options.signal?.throwIfAborted();
      const image = options.images[index];
      const source = image.bytes ? Buffer.from(image.bytes) : await readFile(image.path!);
      assertPng(source, "训练输入图片");
      const id = `pair-${String(index + 1).padStart(4, "0")}`;
      const lowName = `low/${id}.png`;
      const highName = `high/${id}.png`;
      await writeFile(join(outputDir, lowName), source);
      const dimensions = pngDimensions(source);
      const enhanced = await options.teacher(source, {
        input: source, name: image.name || `${id}.png`, prompt, size: `${dimensions.width}x${dimensions.height}`, signal: options.signal,
      });
      assertPng(enhanced, "教师模型");
      await writeFile(join(outputDir, highName), enhanced);
      items[index] = { id, low: lowName, high: highName, prompt };
      completed++;
      options.onProgress?.(completed, options.images.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, options.images.length) }, () => worker()));
  const manifest: EnhanceDatasetManifest = {
    version: 1, createdAt: new Date().toISOString(),
    teacher: options.teacherName?.trim() || "external", items,
  };
  await writeFile(join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  return manifest;
}

export type TrainProfileOptions = {
  id?: string;
  label?: string;
  lutSize?: number;
  sampleSize?: number;
  ffmpegPath?: string;
  signal?: AbortSignal;
  // 岭正则强度（相对采样数），越大越贴近原始色彩，避免小样本过拟合。
  ridge?: number;
};

// 由训练配对数据训练增强配置：最小二乘拟合 RGB 仿射色彩映射 + 估计锐化强度，输出 profile.json 与 .cube。
export async function trainEnhanceProfile(datasetDir: string, outputDir: string, options: TrainProfileOptions = {}): Promise<EnhanceProfileSummary> {
  const datasetRoot = resolve(datasetDir);
  const manifest = JSON.parse(await readFile(join(datasetRoot, "manifest.json"), "utf8")) as EnhanceDatasetManifest;
  if (!manifest || !Array.isArray(manifest.items) || !manifest.items.length) throw new Error("配对数据集清单为空");
  const sampleSize = clamp(Math.round(options.sampleSize ?? 128), 16, 512);
  const lutSize = clamp(Math.round(options.lutSize ?? 17), 2, 65);
  const system = createSystem(4);
  const polynomialSystem = createSystem(10);
  let samples = 0;
  let lowEnergy = 0;
  let highEnergy = 0;
  for (const item of manifest.items) {
    options.signal?.throwIfAborted();
    const lowRgb = await decodeRgbPixels(join(datasetRoot, item.low), sampleSize, sampleSize, { ffmpegPath: options.ffmpegPath, signal: options.signal });
    const highRgb = await decodeRgbPixels(join(datasetRoot, item.high), sampleSize, sampleSize, { ffmpegPath: options.ffmpegPath, signal: options.signal });
    for (let pixel = 0; pixel < sampleSize * sampleSize; pixel++) {
      const offset = pixel * 3;
      const lowPixel = [lowRgb[offset] / 255, lowRgb[offset + 1] / 255, lowRgb[offset + 2] / 255];
      const highPixel = [highRgb[offset] / 255, highRgb[offset + 1] / 255, highRgb[offset + 2] / 255];
      accumulate(system, affineFeatures(lowPixel[0], lowPixel[1], lowPixel[2]), highPixel);
      accumulate(polynomialSystem, polynomialFeatures(lowPixel[0], lowPixel[1], lowPixel[2]), highPixel);
      samples++;
    }
    lowEnergy += highFrequencyEnergy(lowRgb, sampleSize, sampleSize);
    highEnergy += highFrequencyEnergy(highRgb, sampleSize, sampleSize);
  }
  const ridge = Math.max(0, options.ridge ?? 0.05) * Math.max(1, samples);
  const affinePriors = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
  const polynomialPriors = [
    [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
  ];
  const rows = [0, 1, 2].map(channel => solve(system, channel, affinePriors[channel], ridge));
  const matrix = rows.map(row => [row[0], row[1], row[2]]);
  const bias = rows.map(row => row[3]);
  const polynomial = [0, 1, 2].map(channel => solve(polynomialSystem, channel, polynomialPriors[channel], ridge * 2));
  const ratio = lowEnergy > 1e-6 ? highEnergy / lowEnergy : 1;
  const sharpen = clamp(Math.round((ratio - 1) * 180) / 100, 0, 1.2);
  const id = options.id?.trim() || `profile-${Date.now()}`;
  const label = options.label?.trim();
  if (label && (label.length > 60 || /[\u0000-\u001f\u007f]/.test(label))) throw new Error("增强配置名称须为 1–60 个字符且不能包含控制字符");
  const outputRoot = resolve(outputDir);
  await mkdir(outputRoot, { recursive: true });
  const profile: EnhanceProfile = {
    version: 1, id, ...(label ? { label } : {}), createdAt: new Date().toISOString(),
    source: { dataset: datasetRoot, items: manifest.items.length },
    lutSize, lutFile: "profile.cube", matrix, bias, polynomial, sharpen, denoise: 0.15, samples,
    description: `教师模型 ${manifest.teacher} · ${manifest.items.length} 张配对图 · ${samples} 个采样像素`,
  };
  const profileFile = join(outputRoot, "profile.json");
  const lutFile = join(outputRoot, "profile.cube");
  await writeFile(profileFile, JSON.stringify(profile, null, 2));
  await writeFile(lutFile, buildCubeLut(matrix, bias, lutSize, polynomial));
  return { id, ...(label ? { label } : {}), createdAt: profile.createdAt, items: manifest.items.length, samples, directory: outputRoot, profileFile, lutFile, description: profile.description };
}

// 读取训练配置，支持直接传 .cube、profile.json 或其所在目录。
export async function loadEnhanceProfile(reference: string): Promise<{ profile?: EnhanceProfile; lutFile: string } | undefined> {
  const target = resolve(reference);
  if (target.toLowerCase().endsWith(".cube")) return { lutFile: target };
  const profileFile = target.toLowerCase().endsWith(".json") ? target : join(target, "profile.json");
  let raw: string;
  try { raw = await readFile(profileFile, "utf8"); }
  catch { return undefined; }
  const profile = JSON.parse(raw) as EnhanceProfile;
  if (!profile || typeof profile.lutFile !== "string") return undefined;
  const lutFile = isAbsolute(profile.lutFile) ? profile.lutFile : resolve(dirname(profileFile), profile.lutFile);
  return { profile, lutFile };
}

// 列出训练目录下的全部增强配置，供界面选择；损坏的目录直接跳过。
export async function listEnhanceProfiles(profilesRoot: string): Promise<EnhanceProfileSummary[]> {
  const root = resolve(profilesRoot);
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  const summaries: EnhanceProfileSummary[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const directory = join(root, entry.name);
    const loaded = await loadEnhanceProfile(directory).catch(() => undefined);
    if (!loaded?.profile) continue;
    summaries.push({
      id: loaded.profile.id || entry.name, ...(loaded.profile.label ? { label: loaded.profile.label } : {}), createdAt: loaded.profile.createdAt || "",
      items: loaded.profile.source?.items ?? 0, samples: loaded.profile.samples ?? 0,
      directory, profileFile: join(directory, "profile.json"), lutFile: loaded.lutFile,
      description: loaded.profile.description || "", ...(loaded.profile.renderer ? { renderer: loaded.profile.renderer } : {}),
    });
  }
  return summaries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// 删除训练目录中的指定配置目录，路径必须位于配置根目录之下。
export async function removeEnhanceProfile(profilesRoot: string, directory: string) {
  const root = resolve(profilesRoot);
  const target = resolve(directory);
  if (!target.startsWith(root) || target === root) throw new Error("配置目录不在允许范围内");
  await rm(target, { recursive: true, force: true });
}

function boundedText(value: unknown, label: string, max: number) {
  if (typeof value !== "string") throw new Error(`${label}须为文本`);
  const text = value.trim();
  if (!text || text.length > max || /[\u0000-\u001f\u007f]/.test(text)) throw new Error(`${label}须为 1–${max} 个字符且不能包含控制字符`);
  return text;
}

// 修改配置名称和说明，写入 profile.json 后返回最新摘要；不改变 LUT 内容。
export async function updateEnhanceProfile(directory: string, patch: { label?: unknown; description?: unknown }): Promise<EnhanceProfileSummary> {
  const loaded = await loadEnhanceProfile(directory);
  if (!loaded?.profile) throw new Error("增强配置不存在或已损坏");
  const profile = { ...loaded.profile };
  if (patch.label !== undefined) profile.label = boundedText(patch.label, "增强配置名称", 60);
  if (patch.description !== undefined) profile.description = boundedText(patch.description, "增强配置说明", 300);
  await writeFile(join(directory, "profile.json"), JSON.stringify(profile, null, 2));
  return {
    id: profile.id, ...(profile.label ? { label: profile.label } : {}), createdAt: profile.createdAt,
    items: profile.source?.items ?? 0, samples: profile.samples ?? 0, directory: resolve(directory),
    profileFile: join(resolve(directory), "profile.json"), lutFile: loaded.lutFile,
    description: profile.description, ...(profile.renderer ? { renderer: profile.renderer } : {}),
  };
}

// 导出单个增强配置为可移植 JSON，包含 profile.json 与 .cube 文本，方便备份和跨设备复用。
export async function exportEnhanceProfile(directory: string): Promise<EnhanceProfileExport> {
  const loaded = await loadEnhanceProfile(directory);
  if (!loaded?.profile) throw new Error("增强配置不存在或已损坏");
  const cube = await readFile(loaded.lutFile, "utf8").catch(() => { throw new Error("增强配置的 LUT 文件缺失"); });
  return { version: 1, exportedAt: new Date().toISOString(), profile: loaded.profile, cube };
}

// 校验导入文件并写入新配置目录；始终生成新编号，避免覆盖已有配置或信任外部路径。
export async function importEnhanceProfile(profilesRoot: string, input: unknown): Promise<EnhanceProfileSummary> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("增强配置导入文件格式无效");
  const payload = input as Partial<EnhanceProfileExport>;
  if (payload.version !== 1 || !payload.profile || typeof payload.profile !== "object" || typeof payload.cube !== "string") throw new Error("增强配置导入文件缺少 profile 或 cube");
  const source = payload.profile as Partial<EnhanceProfile>;
  const lutSize = Number(source.lutSize);
  if (!Number.isInteger(lutSize) || lutSize < 2 || lutSize > 65) throw new Error("增强配置 LUT 尺寸须为 2–65 的整数");
  if (!Array.isArray(source.matrix) || source.matrix.length !== 3 || source.matrix.some(row => !Array.isArray(row) || row.length !== 3 || row.some(value => typeof value !== "number" || !Number.isFinite(value)))) throw new Error("增强配置矩阵格式无效");
  if (!Array.isArray(source.bias) || source.bias.length !== 3 || source.bias.some(value => typeof value !== "number" || !Number.isFinite(value))) throw new Error("增强配置偏置格式无效");
  if (source.polynomial !== undefined && (!Array.isArray(source.polynomial) || source.polynomial.length !== 3 || source.polynomial.some(row => !Array.isArray(row) || row.length !== 10 || row.some(value => typeof value !== "number" || !Number.isFinite(value))))) throw new Error("增强配置多项式格式无效");
  if (payload.cube.length > 20 * 1024 * 1024 || !payload.cube.includes(`LUT_3D_SIZE ${lutSize}`)) throw new Error("增强配置的 LUT 内容无效");
  const sharpen = Number(source.sharpen ?? 0), denoise = Number(source.denoise ?? 0), samples = Number(source.samples ?? 0), items = Number(source.source?.items ?? 0);
  if (!Number.isFinite(sharpen) || sharpen < 0 || sharpen > 3 || !Number.isFinite(denoise) || denoise < 0 || denoise > 3) throw new Error("增强配置锐化或降噪参数无效");
  const label = source.label ? boundedText(source.label, "增强配置名称", 60) : undefined;
  const description = typeof source.description === "string" && source.description.trim() ? source.description.trim().slice(0, 300) : "导入的增强配置";
  const id = `imported-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const root = resolve(profilesRoot);
  const directory = join(root, id);
  await mkdir(directory, { recursive: true });
  const profile: EnhanceProfile = {
    version: 1, id, ...(label ? { label } : {}), createdAt: new Date().toISOString(),
    source: { dataset: "imported", items: Number.isFinite(items) ? Math.max(0, Math.round(items)) : 0 },
    lutSize, lutFile: "profile.cube", matrix: source.matrix, bias: source.bias,
    ...(source.polynomial ? { polynomial: source.polynomial } : {}), sharpen, denoise,
    ...(source.renderer === "painterly" ? { renderer: "painterly" as const } : {}),
    samples: Number.isFinite(samples) ? Math.max(0, Math.round(samples)) : 0, description,
  };
  const lutFile = join(directory, "profile.cube");
  const profileFile = join(directory, "profile.json");
  try {
    await writeFile(profileFile, JSON.stringify(profile, null, 2));
    await writeFile(lutFile, payload.cube);
  } catch (cause) {
    await rm(directory, { recursive: true, force: true }).catch(() => undefined);
    throw cause;
  }
  return { id, ...(label ? { label } : {}), createdAt: profile.createdAt, items: profile.source.items, samples: profile.samples, directory, profileFile, lutFile, description };
}
