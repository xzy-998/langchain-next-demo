import { spawn } from "node:child_process";

export type ToolRunOptions = {
  signal?: AbortSignal;
  cwd?: string;
  timeoutMs?: number;
  env?: NodeJS.ProcessEnv;
  maxOutputBytes?: number;
};

export type ToolRunResult = { stdout: Buffer; stderr: string };

// 优先显式路径，其次环境变量 IMAGE_ENHANCE_FFMPEG，再尝试宿主已安装的 ffmpeg-static，最后回退系统 PATH。
export function resolveFfmpegPath(explicit?: string): string {
  if (explicit && explicit.trim()) return explicit.trim();
  const configured = process.env.IMAGE_ENHANCE_FFMPEG?.trim();
  if (configured) return configured;
  try {
    const bundled = require("ffmpeg-static") as string | null;
    if (bundled) return bundled;
  } catch { /* 宿主没有 ffmpeg-static 时使用系统 PATH。 */ }
  return "ffmpeg";
}

// 用参数数组启动外部程序，不经过 shell，避免路径包含空格或元字符时被解释。
export function runTool(command: string, args: string[], options: ToolRunOptions = {}): Promise<ToolRunResult> {
  return new Promise((resolveRun, rejectRun) => {
    const { signal, cwd, timeoutMs, env, maxOutputBytes = 256 * 1024 * 1024 } = options;
    if (signal?.aborted) { rejectRun(abortError(signal)); return; }
    const child = spawn(command, args, { windowsHide: true, cwd, env: env ? { ...process.env, ...env } : process.env });
    const stdoutChunks: Buffer[] = [];
    let stdoutBytes = 0;
    let stderr = "";
    let settled = false;
    const finish = (error?: Error, result?: ToolRunResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) rejectRun(error);
      else resolveRun(result!);
    };
    const onAbort = () => {
      child.kill();
      finish(abortError(signal!));
    };
    const timer = timeoutMs && timeoutMs > 0 ? setTimeout(() => {
      child.kill();
      finish(new Error(`外部命令执行超时（${timeoutMs} ms）：${command}`));
    }, timeoutMs) : undefined;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    child.stdout?.on("data", (chunk: Buffer) => {
      if (stdoutBytes + chunk.length > maxOutputBytes) {
        child.kill();
        finish(new Error(`外部命令输出超过 ${maxOutputBytes} 字节限制`));
        return;
      }
      stdoutChunks.push(chunk); stdoutBytes += chunk.length;
    });
    child.stderr?.on("data", (chunk: Buffer) => { stderr = (stderr + chunk.toString("utf8")).slice(-16000); });
    child.once("error", (error: NodeJS.ErrnoException) => {
      finish(error.code === "ENOENT" ? new Error(`找不到可执行文件：${command}`) : error);
    });
    child.once("close", (code) => {
      if (settled) return;
      if (code === 0) finish(undefined, { stdout: Buffer.concat(stdoutChunks), stderr });
      else finish(new Error(stderr.trim() ? stderr.trim().slice(-2000) : `外部命令退出码 ${code}`));
    });
  });
}

function abortError(signal: AbortSignal) {
  const reason = signal.reason;
  if (reason instanceof Error) return reason;
  return Object.assign(new Error("图像增强已取消"), { name: "AbortError" });
}

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function isPng(bytes: Buffer | Uint8Array) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (buffer.length < 45 || !buffer.subarray(0, 8).equals(pngSignature)) return false;
  if (buffer.subarray(12, 16).toString("latin1") !== "IHDR") return false;
  return buffer.indexOf(Buffer.from("IEND", "latin1")) >= 0;
}

export function pngDimensions(bytes: Buffer | Uint8Array) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (!isPng(buffer)) throw new Error("不是有效的 PNG 图片");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

export function assertPng(bytes: Buffer | Uint8Array, label: string) {
  if (!isPng(bytes)) throw new Error(`${label} 未返回有效的 PNG 图片`);
  return pngDimensions(bytes);
}

// 用 FFmpeg 把任意常见图片解码为指定尺寸的 RGB24 原始像素，供训练读取像素。
export async function decodeRgbPixels(file: string, width: number, height: number, options: { ffmpegPath?: string; signal?: AbortSignal } = {}) {
  const { stdout } = await runTool(resolveFfmpegPath(options.ffmpegPath), [
    "-v", "error", "-i", file, "-vf", `scale=${width}:${height}:flags=area`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
  ], { signal: options.signal });
  const expected = width * height * 3;
  if (stdout.length < expected) throw new Error(`图片解码尺寸不足：期望 ${expected} 字节，实际 ${stdout.length} 字节`);
  return stdout.subarray(0, expected);
}
