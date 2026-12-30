import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { constants as fsConstants } from "node:fs";
import { access, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { BadRequestException, Injectable, Optional } from "@nestjs/common";
import { resolveAnimeOutputRoot, resolveAnimeRuntimeRoot } from "./anime-storage";

// 本地模型清单描述推理脚本需要的文件、体积与校验和，用于状态检查和深度校验。
type LocalModelManifestFile = { path: string; bytes: number; sha256?: string };
type LocalModelManifestItem = { id: string; name: string; kind: "diffusion" | "upscaler"; directory: string; files: LocalModelManifestFile[] };
type LocalModelManifest = { version: number; models: LocalModelManifestItem[] };

type LocalDiffusionConfigFile = { directory?: string; python?: string; executionProvider?: string };

export type LocalDiffusionFileStatus = { path: string; exists: boolean; expectedBytes?: number; actualBytes?: number; sizeMatch?: boolean; sha256?: string; hashMatch?: boolean };
export type LocalDiffusionModelStatus = { id: string; name: string; kind: "diffusion" | "upscaler"; directory: string; ready: boolean; files: LocalDiffusionFileStatus[] };
export type LocalDiffusionStatus = {
  ready: boolean;
  directory: string;
  configuredBy: "env" | "config" | "detected" | "default";
  executionProvider: string;
  python: { path: string; available: boolean; version?: string };
  providers: { available: boolean; list: string[]; error?: string };
  scripts: { directory: string; gen: string; upscale: string; available: boolean };
  models: LocalDiffusionModelStatus[];
  issues: string[];
  checkedAt: string;
};

export type LocalDiffusionGenerationOptions = {
  prompt: string;
  negativePrompt?: string;
  steps?: number;
  cfg?: number;
  seed?: number;
  width?: number;
  height?: number;
  initImage?: string;
  strength?: number;
  outFile: string;
  executionProvider?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
};

export type LocalDiffusionUpscaleOptions = {
  inputFile: string;
  outputFile: string;
  tile?: number;
  blend?: number;
  executionProvider?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
};

type ProcessResult = { code: number; stdout: string; stderr: string; elapsedMs: number };

const defaultNegativePrompt = "lowres, bad anatomy, worst quality, low quality, blurry, watermark, text, signature, extra limbs, extra fingers, missing limbs, fused fingers, deformed, disfigured";
const defaultTimeoutMs = 20 * 60 * 1000;
const maxOutputChars = 24_000;

function appendTail(current: string, chunk: Buffer) {
  const next = current + chunk.toString("utf8");
  return next.length > maxOutputChars ? next.slice(-maxOutputChars) : next;
}

function isPng(bytes: Buffer) {
  return bytes.length > 33 && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" && bytes.subarray(12, 16).toString() === "IHDR";
}

function isExecutableFile(script: string, args: string[], options: { cwd?: string; env?: NodeJS.ProcessEnv; timeoutMs?: number; signal?: AbortSignal } = {}) {
  return new Promise<ProcessResult>((resolveRun, rejectRun) => {
    if (options.signal?.aborted) { rejectRun(new Error("已暂停")); return; }
    const startedAt = Date.now();
    const child = spawn(script, args, { cwd: options.cwd, env: options.env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let settled = false;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, options.timeoutMs ?? defaultTimeoutMs);
    const finish = (error: Error | undefined, code?: number) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
      if (error) { rejectRun(error); return; }
      resolveRun({ code: code ?? 1, stdout, stderr, elapsedMs: Date.now() - startedAt });
    };
    const onAbort = () => {
      child.kill();
      finish(new Error("已暂停"));
    };
    options.signal?.addEventListener("abort", onAbort, { once: true });
    child.stdout?.on("data", (chunk: Buffer) => { stdout = appendTail(stdout, chunk); });
    child.stderr?.on("data", (chunk: Buffer) => { stderr = appendTail(stderr, chunk); });
    child.on("error", (error) => finish(error));
    child.on("close", (code) => {
      if (timedOut) { finish(new Error("本地推理超时，请降低分辨率或减少步数后重试")); return; }
      finish(undefined, code ?? 1);
    });
  });
}

@Injectable()
export class LocalDiffusionService {
  private readonly outputRoot: string;
  private readonly configFile: string;
  private readonly bundledScripts = join(resolveAnimeRuntimeRoot(), "scripts", "local-diffusion");
  private providersCache?: { key: string; at: number; list: string[]; error?: string };

  constructor(@Optional() root?: string) {
    this.outputRoot = resolveAnimeOutputRoot(root);
    this.configFile = join(this.outputRoot, "local-diffusion", "config.json");
  }

  // 读取用户配置；环境变量优先级最高，其次是配置文件，再尝试识别项目相邻的模型缓存目录。
  private async readConfig(): Promise<{ config: LocalDiffusionConfigFile; configuredBy: LocalDiffusionStatus["configuredBy"]; directory: string }> {
    const envDirectory = process.env.ANIME_LOCAL_DIFFUSION_DIR?.trim();
    let saved: LocalDiffusionConfigFile = {};
    try {
      const value = JSON.parse(await readFile(this.configFile, "utf8")) as unknown;
      if (value && typeof value === "object" && !Array.isArray(value)) saved = value as LocalDiffusionConfigFile;
    } catch { /* 未配置或文件损坏时继续尝试自动识别。 */ }
    if (envDirectory) return { config: saved, configuredBy: "env", directory: resolve(envDirectory) };
    if (typeof saved.directory === "string" && saved.directory.trim()) return { config: saved, configuredBy: "config", directory: resolve(saved.directory.trim()) };
    const detected = await this.detectLegacyDirectory();
    if (detected) return { config: saved, configuredBy: "detected", directory: detected };
    return { config: saved, configuredBy: "default", directory: join(resolveAnimeRuntimeRoot(), "local-diffusion") };
  }

  // 兼容从项目目录上级放置的模型缓存，避免用户手动搬移大文件。
  private async detectLegacyDirectory() {
    let current = resolveAnimeRuntimeRoot();
    for (let depth = 0; depth < 5; depth++) {
      const candidate = join(dirname(current), ".anime-onnx-cache");
      const projectMarker = join(candidate, "model", "Dreamshaper8-fp16_onnx", "unet", "model.onnx");
      if (await access(projectMarker, fsConstants.F_OK).then(() => true, () => false)) return candidate;
      current = dirname(current);
      if (dirname(current) === current) break;
    }
    return undefined;
  }

  // 推理脚本优先使用环境变量指定目录，其次项目源码目录与安装包内置目录。
  private scriptDirectory() {
    const override = process.env.ANIME_LOCAL_DIFFUSION_SCRIPTS?.trim();
    if (override) return resolve(override);
    if (process.env.ANIME_PACKAGED === "1") return join(resolveAnimeRuntimeRoot(), "local-diffusion-scripts");
    return this.bundledScripts;
  }

  // Python 解释器可显式配置，默认使用缓存目录内虚拟环境，最后回退到系统命令。
  private pythonCandidates(directory: string, config: LocalDiffusionConfigFile) {
    const candidates: string[] = [];
    if (typeof config.python === "string" && config.python.trim()) candidates.push(config.python.trim());
    if (process.env.ANIME_LOCAL_PYTHON?.trim()) candidates.push(process.env.ANIME_LOCAL_PYTHON.trim());
    candidates.push(join(directory, "venv", "Scripts", "python.exe"), join(directory, "venv", "bin", "python"), "python", "python3");
    return [...new Set(candidates)];
  }

  private async findPython(directory: string, config: LocalDiffusionConfigFile) {
    for (const candidate of this.pythonCandidates(directory, config)) {
      const command = isAbsolute(candidate) || /[\\/]/.test(candidate) ? resolve(candidate) : candidate;
      try {
        const result = await isExecutableFile(command, ["--version"], { timeoutMs: 5000 });
        if (result.code === 0) return { path: command, version: (result.stdout || result.stderr).trim().split(/\r?\n/)[0] };
      } catch { /* 尝试下一个候选解释器。 */ }
    }
    return { path: this.pythonCandidates(directory, config)[0] || "python", version: undefined };
  }

  // 查询 onnxruntime 可用执行后端，结果短暂缓存避免每次刷新状态都启动 Python。
  private async checkProviders(python: string, directory: string, force = false) {
    const key = `${python}|${directory}`;
    if (!force && this.providersCache && this.providersCache.key === key && Date.now() - this.providersCache.at < 60_000) return this.providersCache;
    const script = "import onnxruntime as ort; print('|'.join(ort.get_available_providers()))";
    let result: { key: string; at: number; list: string[]; error?: string };
    try {
      const run = await isExecutableFile(python, ["-c", script], { timeoutMs: 20000, env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" } });
      if (run.code !== 0) throw new Error((run.stderr || run.stdout || "onnxruntime 检测失败").trim().split(/\r?\n/).pop() || "onnxruntime 检测失败");
      const list = run.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).pop()?.split("|").filter(Boolean) ?? [];
      result = { key, at: Date.now(), list };
    } catch (cause) {
      result = { key, at: Date.now(), list: [], error: cause instanceof Error ? cause.message.slice(0, 200) : "onnxruntime 检测失败" };
    }
    this.providersCache = result;
    return result;
  }

  // 读取内置模型清单，清单缺失时至少报告扩散主模型缺失，便于定位安装包问题。
  private async readManifest(): Promise<LocalModelManifest> {
    try {
      const value = JSON.parse(await readFile(join(this.scriptDirectory(), "models.json"), "utf8")) as LocalModelManifest;
      if (Array.isArray(value.models)) return value;
    } catch { /* 回退到内置最小清单。 */ }
    return { version: 1, models: [{ id: "dreamshaper8", name: "DreamShaper 8 fp16 ONNX", kind: "diffusion", directory: "model/Dreamshaper8-fp16_onnx",
      files: [{ path: "unet/model.onnx", bytes: 0 }, { path: "unet/weights.pb", bytes: 0 }, { path: "text_encoder/model.onnx", bytes: 0 }, { path: "vae_decoder/model.onnx", bytes: 0 }, { path: "vae_decoder/weights.pb", bytes: 0 }, { path: "tokenizer/vocab.json", bytes: 0 }, { path: "tokenizer/merges.txt", bytes: 0 }] }] };
  }

  private async fileStatus(file: string, expected?: LocalModelManifestFile, deep = false): Promise<LocalDiffusionFileStatus> {
    const info = await stat(file).catch(() => undefined);
    const exists = Boolean(info?.isFile());
    const status: LocalDiffusionFileStatus = { path: file, exists, ...(expected ? { expectedBytes: expected.bytes } : {}), ...(info ? { actualBytes: info.size } : {}) };
    if (expected && expected.bytes > 0) status.sizeMatch = info?.size === expected.bytes;
    if (deep && expected?.sha256 && info?.isFile()) {
      const hash = createHash("sha256");
      const content = await readFile(file);
      hash.update(content);
      status.sha256 = hash.digest("hex");
      status.hashMatch = status.sha256 === expected.sha256;
    }
    return status;
  }

  // 返回本地扩散是否可用、模型缺失项与 GPU 后端信息，可执行深度哈希校验。
  async status(options: { deep?: boolean; force?: boolean } = {}): Promise<LocalDiffusionStatus> {
    const { config, configuredBy, directory } = await this.readConfig();
    const scriptDirectory = this.scriptDirectory();
    const scripts = { directory: scriptDirectory, gen: join(scriptDirectory, "gen.py"), upscale: join(scriptDirectory, "upscale.py"),
      available: Boolean(await stat(join(scriptDirectory, "gen.py")).then((item) => item.isFile(), () => false)) };
    const manifest = await this.readManifest();
    const models: LocalDiffusionModelStatus[] = [];
    for (const item of manifest.models) {
      const modelDirectory = join(directory, item.directory);
      const files: LocalDiffusionFileStatus[] = [];
      for (const expected of item.files) files.push(await this.fileStatus(join(modelDirectory, expected.path), expected, options.deep));
      const ready = files.length > 0 && files.every((file) => file.exists && file.sizeMatch !== false && file.hashMatch !== false);
      models.push({ id: item.id, name: item.name, kind: item.kind, directory: modelDirectory, ready, files });
    }
    const python = await this.findPython(directory, config);
    const pythonAvailable = Boolean(python.version);
    const providers: { list: string[]; error?: string } = pythonAvailable
      ? await this.checkProviders(python.path, directory, options.force)
      : { list: [], error: "未找到可用的 Python 解释器" };
    const providerList = providers.list;
    const requestedProvider = process.env.ANIME_LOCAL_EP?.trim() || config.executionProvider || "";
    const executionProvider = requestedProvider || (providerList.includes("DmlExecutionProvider") ? "DmlExecutionProvider" : "CPUExecutionProvider");
    const issues: string[] = [];
    if (!scripts.available) issues.push(`未找到本地推理脚本：${scripts.gen}`);
    if (!pythonAvailable) issues.push("未找到可用的 Python 环境，请安装 Python 或配置虚拟环境路径");
    if (pythonAvailable && providers.error) issues.push(`onnxruntime 不可用：${providers.error}`);
    if (pythonAvailable && !providers.error && !providerList.includes("CPUExecutionProvider") && !providerList.includes("DmlExecutionProvider")) issues.push("onnxruntime 未提供 CPU 或 DirectML 执行后端");
    for (const model of models) {
      if (!model.ready) issues.push(`${model.name} 模型文件缺失或不完整：${model.directory}`);
    }
    const diffusionReady = models.some((model) => model.kind === "diffusion" && model.ready);
    if (!diffusionReady) issues.push("缺少扩散主模型，请配置模型目录或下载模型文件");
    if (pythonAvailable && !providers.error && executionProvider === "DmlExecutionProvider" && !providerList.includes("DmlExecutionProvider")) issues.push("当前 Python 环境未安装 DirectML 执行后端，将回退到 CPU");
    const ready = scripts.available && pythonAvailable && !providers.error && diffusionReady;
    return { ready, directory, configuredBy, executionProvider, python: { path: python.path, available: pythonAvailable, ...(python.version ? { version: python.version } : {}) },
      providers: { available: Boolean(pythonAvailable && !providers.error), list: providerList, ...(providers.error ? { error: providers.error } : {}) },
      scripts, models, issues, checkedAt: new Date().toISOString() };
  }

  // 保存本地模型目录、Python 路径与执行后端配置，仅接受合法路径与枚举值。
  async saveConfig(input: { directory?: unknown; python?: unknown; executionProvider?: unknown }) {
    if (typeof input.directory !== "string" || !input.directory.trim() || input.directory.length > 1000 || /[\u0000-\u001f\u007f]/.test(input.directory)) {
      throw new BadRequestException("请填写有效的本地模型目录");
    }
    const directory = resolve(input.directory.trim());
    const info = await stat(directory).catch(() => undefined);
    if (!info?.isDirectory()) throw new BadRequestException("本地模型目录不存在或不是目录");
    const config: LocalDiffusionConfigFile = { directory };
    if (input.python !== undefined) {
      if (typeof input.python !== "string" || input.python.length > 1000 || /[\u0000-\u001f\u007f]/.test(input.python)) throw new BadRequestException("Python 路径格式无效");
      if (input.python.trim()) config.python = input.python.trim();
    }
    if (input.executionProvider !== undefined) {
      if (input.executionProvider !== "DmlExecutionProvider" && input.executionProvider !== "CPUExecutionProvider") throw new BadRequestException("执行后端仅支持 DirectML 或 CPU");
      config.executionProvider = input.executionProvider;
    }
    await mkdir(dirname(this.configFile), { recursive: true });
    const temporary = `${this.configFile}.tmp`;
    await writeFile(temporary, JSON.stringify(config, null, 2));
    await rename(temporary, this.configFile);
    this.providersCache = undefined;
    return this.status({ force: true });
  }

  // 执行推理前校验脚本、模型和 Python 环境，返回可直接使用的运行上下文。
  private async ensureReady(options: { needUpscale?: boolean; executionProvider?: string; timeoutMs?: number; signal?: AbortSignal } = {}) {
    const status = await this.status({ force: true });
    if (!status.scripts.available) throw new BadRequestException(status.issues.join("；") || "本地推理脚本不可用");
    if (!status.python.available) throw new BadRequestException(status.issues.find((issue) => issue.includes("Python")) || "未找到可用的 Python 环境");
    const diffusion = status.models.find((model) => model.kind === "diffusion" && model.ready);
    if (!diffusion) throw new BadRequestException(status.issues.find((issue) => issue.includes("扩散主模型")) || "缺少扩散主模型");
    if (options.needUpscale) {
      const upscaler = status.models.find((model) => model.kind === "upscaler");
      if (!upscaler?.ready) throw new BadRequestException("缺少 Real-ESRGAN 超分模型，请先下载模型或关闭超分");
    }
    const executionProvider = options.executionProvider || status.executionProvider;
    if (executionProvider === "DmlExecutionProvider" && status.providers.available && !status.providers.list.includes("DmlExecutionProvider")) {
      throw new BadRequestException("当前 Python 环境未安装 DirectML 执行后端，请改用 CPU 或安装 onnxruntime-directml");
    }
    const { config, directory } = await this.readConfig();
    const python = await this.findPython(directory, config);
    return { status, directory, executionProvider, python: python.path, timeoutMs: options.timeoutMs ?? (Number(process.env.ANIME_LOCAL_TIMEOUT_MS) || defaultTimeoutMs) };
  }

  // 运行本地扩散推理并检查输出 PNG 有效性，失败时携带最后一段日志便于定位。
  async generate(options: LocalDiffusionGenerationOptions) {
    if (typeof options.prompt !== "string" || !options.prompt.trim() || options.prompt.length > 16000) throw new BadRequestException("本地扩散提示词不能为空且不超过 16000 字");
    const steps = options.steps ?? 24;
    if (!Number.isInteger(steps) || steps < 1 || steps > 80) throw new BadRequestException("采样步数须为 1–80 的整数");
    const cfg = options.cfg ?? 7;
    if (!Number.isFinite(cfg) || cfg < 1 || cfg > 20) throw new BadRequestException("引导系数须在 1–20 之间");
    const seed = options.seed ?? 1234;
    if (!Number.isInteger(seed) || seed < 0 || seed > 2147483647) throw new BadRequestException("随机种子须为 0–2147483647 的整数");
    const width = options.width ?? 768; const height = options.height ?? 512;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 64 || height < 64 || width > 1536 || height > 1536 || width % 64 !== 0 || height % 64 !== 0) {
      throw new BadRequestException("本地扩散尺寸须为 64–1536 且是 64 的倍数");
    }
    const strength = options.strength ?? 0.6;
    if (!Number.isFinite(strength) || strength <= 0 || strength > 1) throw new BadRequestException("重绘强度须在 0–1 之间");
    const context = await this.ensureReady({ executionProvider: options.executionProvider, timeoutMs: options.timeoutMs, signal: options.signal });
    if (options.initImage) {
      const info = await stat(options.initImage).catch(() => undefined);
      if (!info?.isFile()) throw new BadRequestException("参考原图不存在");
    }
    await mkdir(dirname(options.outFile), { recursive: true });
    const args = ["-u", join(context.status.scripts.directory, "gen.py"),
      "--prompt", options.prompt.trim(), "--negative", options.negativePrompt?.trim() || defaultNegativePrompt,
      "--steps", String(steps), "--cfg", String(cfg), "--seed", String(seed), "--width", String(width), "--height", String(height),
      "--out", options.outFile, "--ep", context.executionProvider];
    if (options.initImage) args.push("--init", options.initImage, "--strength", String(strength));
    const run = await isExecutableFile(context.python, args, {
      timeoutMs: context.timeoutMs, signal: options.signal,
      env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", ANIME_LOCAL_DIFFUSION_DIR: context.directory, ANIME_SD_MODEL_DIR: join(context.directory, "model", "Dreamshaper8-fp16_onnx") },
    });
    if (run.code !== 0) throw new Error(`本地扩散失败（退出码 ${run.code}）：${(run.stderr || run.stdout).trim().split(/\r?\n/).slice(-3).join(" ").slice(0, 300) || "未返回错误信息"}`);
    const bytes = await readFile(options.outFile).catch(() => undefined);
    if (!bytes || !isPng(bytes)) throw new Error("本地扩散未生成有效的 PNG 图片");
    return { outputFile: options.outFile, elapsedMs: run.elapsedMs, logs: run.stdout.slice(-2000) };
  }

  // 运行 Real-ESRGAN 4 倍超分，分块与混合参数经过范围校验后交给脚本处理。
  async upscale(options: LocalDiffusionUpscaleOptions) {
    const info = await stat(options.inputFile).catch(() => undefined);
    if (!info?.isFile()) throw new BadRequestException("待放大的图片不存在");
    const tile = options.tile ?? 192;
    if (!Number.isInteger(tile) || tile < 64 || tile > 512) throw new BadRequestException("超分分块大小须为 64–512 的整数");
    const blend = options.blend ?? 1;
    if (!Number.isFinite(blend) || blend < 0 || blend > 1) throw new BadRequestException("超分融合比例须在 0–1 之间");
    const context = await this.ensureReady({ needUpscale: true, executionProvider: options.executionProvider, timeoutMs: options.timeoutMs, signal: options.signal });
    await mkdir(dirname(options.outputFile), { recursive: true });
    const args = ["-u", join(context.status.scripts.directory, "upscale.py"), "--inp", options.inputFile, "--out", options.outputFile,
      "--tile", String(tile), "--ep", context.executionProvider, "--blend", String(blend)];
    const run = await isExecutableFile(context.python, args, {
      timeoutMs: context.timeoutMs, signal: options.signal,
      env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", ANIME_LOCAL_DIFFUSION_DIR: context.directory, ANIME_ESRGAN_MODEL: join(context.directory, "model", "realesrgan", "x4plus-fp16.onnx") },
    });
    if (run.code !== 0) throw new Error(`超分失败（退出码 ${run.code}）：${(run.stderr || run.stdout).trim().split(/\r?\n/).slice(-3).join(" ").slice(0, 300) || "未返回错误信息"}`);
    const bytes = await readFile(options.outputFile).catch(() => undefined);
    if (!bytes || !isPng(bytes)) throw new Error("超分未生成有效的 PNG 图片");
    return { outputFile: options.outputFile, elapsedMs: run.elapsedMs, logs: run.stdout.slice(-2000) };
  }
}
