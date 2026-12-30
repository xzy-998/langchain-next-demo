import { BadRequestException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { runFfmpeg } from "./anime.service";
import type { AnimeMedia } from "./anime-edit.types";
import { publishRename, resolveAnimeOutputRoot } from "./anime-storage";

@Injectable()
export class AnimeMediaService {
  private readonly root: string;
  private readonly assets = new Map<string, AnimeMedia>();
  private loading?: Promise<void>;

  // 归一化后的素材存入统一输出目录的 media 子目录，刷新后可继续使用。
  constructor(@Optional() root?: string) { this.root = join(resolveAnimeOutputRoot(root), "media"); }

  // 只读取完整发布的素材元数据，导入中的临时目录不会进入素材库；失败时清空缓存以便重试。
  private async load() {
    if (!this.loading) this.loading = (async () => {
      await mkdir(this.root, { recursive: true });
      for (const entry of await readdir(this.root, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^[0-9a-f-]{36}$/.test(entry.name)) continue;
        try { const asset = JSON.parse(await readFile(join(this.root, entry.name, "asset.json"), "utf8")) as AnimeMedia; if (asset.id === entry.name) this.assets.set(asset.id, asset); }
        catch { /* 单个损坏素材不影响其他素材。 */ }
      }
    })().catch((cause: unknown) => { this.loading = undefined; throw cause; });
    await this.loading;
  }

  // 路由仅接受素材编号，所有读取均限定到固定文件名。
  private directory(id: string) { if (!/^[0-9a-f-]{36}$/.test(id)) throw new NotFoundException("素材不存在"); return join(this.root, id); }

  // 仅列元数据，不把媒体二进制读入列表响应。
  async list() { await this.load(); return [...this.assets.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((asset) => ({ ...asset })); }

  // 返回不可变素材快照，供裁剪和音频范围校验使用。
  async get(id: string) { await this.load(); this.directory(id); const asset = this.assets.get(id); if (!asset) throw new NotFoundException("素材不存在"); return { ...asset }; }

  // 对实际上传文件做解码和归一化；外来文件名不进入磁盘路径或 FFmpeg 滤镜。
  async importFile(kind: "video" | "audio", file: { path: string }, name: string, signal?: AbortSignal) {
    await this.load();
    const id = randomUUID(); const temporary = join(this.root, `import-${id}`);
    try {
      if (!["video", "audio"].includes(kind) || !file?.path || typeof name !== "string" || !name.trim() || name.length > 200) throw new BadRequestException("请选择视频或音乐文件，名称须在 200 字以内");
      const sourceStat = await stat(file.path);
      if (!sourceStat.size || sourceStat.size > 512 * 1024 * 1024) throw new BadRequestException("单个素材须大于 0 且不超过 512 MB");
      signal?.throwIfAborted(); await mkdir(temporary); const source = join(temporary, "input.bin"); await copyFile(file.path, source);
      const output = join(temporary, kind === "video" ? "media.mp4" : "media.m4a");
      const encoded = await runFfmpeg(["-y", "-hide_banner", "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", "mov,matroska,webm,avi,mpegts,mpeg,asf,flv,aac,mp3,wav,flac,ogg", "-i", source, "-t", "601", ...(kind === "video"
        ? ["-map", "0:v:0", "-map", "0:a:0?", "-vf", "fps=30,scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ac", "2", "-ar", "48000", "-af", "apad", "-shortest", "-movflags", "+faststart"]
        : ["-map", "0:a:0", "-vn", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-ar", "48000"]), "-progress", "pipe:1", "-nostats", output], signal);
      const frameCount = kind === "video" ? Number([...encoded.stdout.matchAll(/^frame=(\d+)/gm)].pop()?.[1]) : undefined;
      const decoded = await runFfmpeg(["-hide_banner", "-v", "info", "-i", output, "-map", kind === "video" ? "0:v:0" : "0:a:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats"], signal);
      const duration = kind === "video" ? frameCount! / 30 : Math.floor(Number([...decoded.stdout.matchAll(/^out_time_us=(\d+)/gm)].pop()?.[1]) / 1000) / 1000;
      if (!Number.isFinite(duration) || duration <= 0 || duration > 600 || kind === "video" && (!Number.isInteger(frameCount) || !frameCount)) throw new BadRequestException("素材无可用内容，或时长超过 10 分钟");
      const asset: AnimeMedia = { id, kind, name: name.trim(), createdAt: new Date().toISOString(), duration, hasAudio: kind === "audio" || /\bAudio: aac\b/.test(decoded.stderr) };
      if (kind === "video") {
        await runFfmpeg(["-y", "-v", "error", "-i", output, "-frames:v", "1", "-threads", "1", join(temporary, "thumbnail.png")], signal);
        const thumbnail = await readFile(join(temporary, "thumbnail.png"));
        Object.assign(asset, { fps: 30, frameCount, width: thumbnail.readUInt32BE(16), height: thumbnail.readUInt32BE(20) });
      }
      signal?.throwIfAborted(); await rm(source); await writeFile(join(temporary, "asset.json"), JSON.stringify(asset, null, 2));
      await publishRename(temporary, this.directory(id)); this.assets.set(id, asset); return { ...asset };
    } catch (cause) {
      if (cause instanceof BadRequestException) throw cause;
      throw new BadRequestException(signal?.aborted ? "素材导入已取消" : `素材无法导入：${cause instanceof Error ? cause.message : "请检查文件是否损坏或格式不受支持"}`);
    } finally {
      // 清理失败（Windows 上杀毒或索引服务短暂锁定刚写出的文件）不掩盖导入结果，也不跳过其余清理。
      try { await rm(temporary, { recursive: true, force: true }); } catch { /* 残留目录可由运维检查。 */ }
      if (file?.path) { try { await rm(file.path, { force: true }); } catch { /* 残留上传暂存可由运维检查。 */ } }
    }
  }

  // 列出 Windows 系统语音合成可用音色，供配音面板选择。
  async speechVoices() {
    if (process.platform !== "win32") return { voices: [] as string[], engine: "none" };
    const script = "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }; $s.Dispose()";
    const output = await this.runPowerShell(script, {}, 20000).catch(() => "");
    return { voices: output.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 50), engine: "sapi" };
  }

  // 调用 Windows SAPI 把文字合成为 WAV，再复用音频归一化流程写入素材库。
  async synthesizeSpeech(input: { text?: unknown; name?: unknown; voice?: unknown; rate?: unknown }) {
    await this.load();
    if (process.platform !== "win32") throw new BadRequestException("本机语音合成目前仅支持 Windows 系统语音");
    if (typeof input?.text !== "string" || !input.text.trim() || input.text.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(input.text)) {
      throw new BadRequestException("配音文字须为 1–1000 字且不包含控制字符");
    }
    if (input.voice !== undefined && (typeof input.voice !== "string" || input.voice.length > 100 || /[\u0000-\u001f\u007f]/.test(input.voice))) throw new BadRequestException("语音音色名称无效");
    if (input.name !== undefined && (typeof input.name !== "string" || input.name.length > 200)) throw new BadRequestException("配音名称不能超过 200 字");
    const rate = input.rate ?? 0;
    if (typeof rate !== "number" || !Number.isInteger(rate) || rate < -10 || rate > 10) throw new BadRequestException("语音语速须为 -10 到 10 的整数");
    const temporary = join(this.root, `tts-${randomUUID()}`);
    const wav = join(temporary, "speech.wav");
    await mkdir(temporary, { recursive: true });
    try {
      const script = "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; if ($env:ANIME_TTS_VOICE) { try { $s.SelectVoice($env:ANIME_TTS_VOICE) } catch {} }; $s.Rate = [int]$env:ANIME_TTS_RATE; $s.SetOutputToWaveFile($env:ANIME_TTS_OUTPUT); $s.Speak($env:ANIME_TTS_TEXT); $s.Dispose()";
      await this.runPowerShell(script, { ANIME_TTS_TEXT: input.text.trim(), ANIME_TTS_VOICE: typeof input.voice === "string" ? input.voice.trim() : "", ANIME_TTS_RATE: String(rate), ANIME_TTS_OUTPUT: wav }, 90000);
      const info = await stat(wav).catch(() => undefined);
      if (!info?.isFile() || info.size <= 44) throw new BadRequestException("本机语音合成未生成有效音频");
      return await this.importFile("audio", { path: wav }, typeof input.name === "string" && input.name.trim() ? input.name.trim() : `配音 ${input.text.trim().slice(0, 20)}`);
    } catch (cause) {
      if (cause instanceof BadRequestException) throw cause;
      throw new BadRequestException(`本机语音合成失败：${cause instanceof Error ? cause.message : "请检查系统语音组件"}`);
    } finally {
      await rm(temporary, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  // 执行 PowerShell 脚本并把错误摘要限制在有限长度内，避免命令输出进入日志。
  private runPowerShell(script: string, env: Record<string, string>, timeout: number): Promise<string> {
    return new Promise((resolveRun, rejectRun) => {
      execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
        env: { ...process.env, ...env }, windowsHide: true, timeout, maxBuffer: 512 * 1024,
      }, (error, stdout, stderr) => {
        if (error) { rejectRun(new Error(String(stderr || error.message || "PowerShell 调用失败").replace(/\s+/g, " ").trim().slice(0, 200))); return; }
        resolveRun(String(stdout));
      });
    });
  }

  // 固定 MP4/M4A 文件由 Express 支持 Range 预览，不接收客户端任意文件路径。
  async file(id: string) { const asset = await this.get(id); return join(this.directory(id), asset.kind === "video" ? "media.mp4" : "media.m4a"); }

  // 缩略图来自实际归一化视频的第一帧。
  async thumbnail(id: string) { if ((await this.get(id)).kind !== "video") throw new NotFoundException("音频素材没有视频封面"); return join(this.directory(id), "thumbnail.png"); }

  // 波形按固定采样桶输出 0–1 峰值并缓存；无音轨素材明确报错，不返回空波形冒充音频。
  async waveform(id: string) {
    const asset = await this.get(id);
    if (asset.kind !== "audio" && !asset.hasAudio) throw new NotFoundException("该素材没有音轨，无法生成波形");
    const directory = this.directory(id);
    const cacheFile = join(directory, "waveform.json");
    const cached = await readFile(cacheFile, "utf8").then((text) => JSON.parse(text) as { peaks?: unknown }, () => undefined);
    if (cached && Array.isArray(cached.peaks) && cached.peaks.length === waveformBuckets && cached.peaks.every((value) => typeof value === "number" && value >= 0 && value <= 1)) return { peaks: cached.peaks as number[] };
    const temporary = join(directory, `waveform-${randomUUID()}.pcm`);
    try {
      await runFfmpeg(["-y", "-v", "error", "-i", await this.file(id), "-vn", "-ac", "1", "-ar", String(waveformSampleRate), "-f", "s16le", temporary]);
      const pcm = await readFile(temporary);
      const samples = Math.floor(pcm.length / 2);
      const peaks = Array.from({ length: waveformBuckets }, (_, bucket) => {
        const start = Math.floor(samples * bucket / waveformBuckets);
        const end = Math.max(start + 1, Math.floor(samples * (bucket + 1) / waveformBuckets));
        let max = 0;
        for (let index = start; index < end && index < samples; index++) max = Math.max(max, Math.abs(pcm.readInt16LE(index * 2)));
        return Math.round(max / 32768 * 1000) / 1000;
      });
      await writeFile(`${cacheFile}.tmp`, JSON.stringify({ peaks }));
      await publishRename(`${cacheFile}.tmp`, cacheFile);
      return { peaks };
    } finally { await rm(temporary, { force: true }).catch(() => undefined); }
  }
}

// 波形以 4 kHz 单声道解码，每个桶记录区间内最大振幅，足够在时间线上绘制且缓存体积很小。
const waveformSampleRate = 4000;
const waveformBuckets = 320;
