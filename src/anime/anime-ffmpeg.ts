import { spawn } from "node:child_process";
import { animeVideoFormats, animeVideoPresets, type AnimeVideoFormat, type AnimeVideoPreset } from "./anime.types";

const bundledFfmpegPath = require("ffmpeg-static") as string | null;

// 导出编码参数：MP4 用 H.264/AAC，WebM 用 VP9/Opus，crf 统一为 14–30。
export function videoEncoderArgs(format: AnimeVideoFormat, crf: number, preset: AnimeVideoPreset) {
  if (!animeVideoFormats.includes(format)) throw new Error(`不支持的视频格式：${format}`);
  if (!animeVideoPresets.includes(preset)) throw new Error(`不支持的编码速度：${preset}`);
  return format === "webm"
    ? ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(Math.min(48, crf + 14)), "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p"]
    : ["-c:v", "libx264", "-preset", preset, "-crf", String(crf), "-pix_fmt", "yuv420p"];
}

// 用参数数组启动 FFmpeg，捕获有限诊断输出并支持中止；优先环境变量指定路径，其次项目内依赖，最后回退系统 PATH。
export async function runFfmpeg(args: string[], signal?: AbortSignal, cwd?: string) {
  return new Promise<{ stdout: string; stderr: string }>((resolveRun, reject) => {
    const child = spawn(process.env.ANIME_FFMPEG_PATH || bundledFfmpegPath || "ffmpeg", args, { windowsHide: true, signal, cwd });
    let stdout = "";
    let stderr = "";
    let failure: Error | undefined;
    // 仅保留近期诊断，避免长序列积累全部日志。
    child.stdout.on("data", (chunk) => { stdout = (stdout + chunk).slice(-256000); });
    child.stderr.on("data", (chunk) => { stderr = (stderr + chunk).slice(-16000); });
    // 中止或启动失败时等 close 确认进程退出后再返回，调用方才能安全清理临时文件。
    child.once("error", (error: NodeJS.ErrnoException) => {
      failure = error.code === "ENOENT" ? new Error("找不到 FFmpeg，请安装 FFmpeg 或设置 ANIME_FFMPEG_PATH") : error;
      if (child.pid === undefined) reject(failure);
    });
    child.once("close", (code) => {
      if (failure) reject(failure);
      else if (code === 0) resolveRun({ stdout, stderr });
      else reject(new Error(`FFmpeg 处理失败：${stderr.slice(-2000)}`));
    });
  });
}

// 读取二进制标准输出（如原始 RGB 像素），用于一致性检查等需要真实字节的 FFmpeg 管道。
export async function runFfmpegBuffer(args: string[], options: { signal?: AbortSignal; cwd?: string; maxOutputBytes?: number } = {}) {
  const maxOutputBytes = options.maxOutputBytes ?? 128 * 1024 * 1024;
  return new Promise<{ stdout: Buffer; stderr: string }>((resolveRun, reject) => {
    const child = spawn(process.env.ANIME_FFMPEG_PATH || bundledFfmpegPath || "ffmpeg", args, { windowsHide: true, signal: options.signal, cwd: options.cwd });
    const chunks: Buffer[] = [];
    let total = 0;
    let stderr = "";
    let failure: Error | undefined;
    child.stdout.on("data", (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxOutputBytes) {
        child.kill();
        failure = new Error("FFmpeg 输出超过安全限制");
        return;
      }
      chunks.push(chunk);
    });
    child.stderr.on("data", (chunk) => { stderr = (stderr + chunk).slice(-16000); });
    child.once("error", (error: NodeJS.ErrnoException) => {
      failure = error.code === "ENOENT" ? new Error("找不到 FFmpeg，请安装 FFmpeg 或设置 ANIME_FFMPEG_PATH") : error;
      if (child.pid === undefined) reject(failure);
    });
    child.once("close", (code) => {
      if (failure) reject(failure);
      else if (code === 0) resolveRun({ stdout: Buffer.concat(chunks, total), stderr });
      else reject(new Error(`FFmpeg 处理失败：${stderr.slice(-2000)}`));
    });
  });
}
