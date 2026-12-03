import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { AnimeService, runFfmpeg } from "./anime.service";
import { animeSizes } from "./anime.types";
import { clipOutputFrames, type AnimeAudioClip, type AnimeClip, type AnimeEdit, type AnimeEditDraft, type AnimeSubtitle } from "./anime-edit.types";
import { AnimeMediaService } from "./anime-media.service";
import { publishRename, resolveAnimeOutputRoot } from "./anime-storage";

@Injectable()
export class AnimeEditService {
  private readonly root: string;
  private readonly edits = new Map<string, AnimeEdit>();
  private readonly locks = new Set<string>();
  private readonly runs = new Map<string, { controller: AbortController; promise: Promise<void> }>();
  private creatingDrafts = 0;
  private loading?: Promise<void>;

  // 剪辑草稿及成品存入统一输出目录的 edits 子目录。
  constructor(private readonly anime: AnimeService, private readonly media: AnimeMediaService, @Optional() root?: string) {
    this.root = join(resolveAnimeOutputRoot(root), "edits");
  }

  // 按需读取持久草稿；进程重启只恢复编辑状态，不自行重启导出。
  private async load() {
    // 初始化失败时清空缓存，瞬时磁盘问题恢复后下一次请求可重试。
    if (!this.loading) this.loading = (async () => {
      await mkdir(this.root, { recursive: true });
      for (const entry of await readdir(this.root, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^[0-9a-f-]{36}$/.test(entry.name)) continue;
        try {
          const edit = JSON.parse(await readFile(join(this.root, entry.name, "edit.json"), "utf8")) as AnimeEdit;
          if (edit.id !== entry.name) continue;
          edit.audio ??= []; edit.subtitles ??= [];
          if (edit.status === "exporting") {
            edit.status = "draft"; edit.error = "服务已重启，请重新导出；上次成功文件保留";
            // 进程崩溃遗留的导出临时目录已无用途，恢复时清理，快照和中间视频不长期占用磁盘。
            for (const name of await readdir(this.directory(entry.name)).catch(() => [] as string[])) {
              if (name.startsWith("render-")) await rm(join(this.root, entry.name, name), { recursive: true, force: true }).catch(() => { /* 清理失败不阻塞草稿恢复。 */ });
            }
          }
          this.edits.set(edit.id, edit);
        } catch { /* 单个损坏草稿不阻塞其他作品。 */ }
      }
    })().catch((cause: unknown) => { this.loading = undefined; throw cause; });
    await this.loading;
  }

  // 用户只能按草稿编号读取固定目录，不能指定磁盘路径。
  private directory(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new NotFoundException("剪辑草稿不存在");
    return join(this.root, id);
  }

  // 每次保存均原子替换 JSON，调用方持有草稿锁或导出任务锁。
  private async save(edit: AnimeEdit) {
    edit.updatedAt = new Date().toISOString();
    const file = join(this.directory(edit.id), "edit.json");
    await writeFile(`${file}.tmp`, JSON.stringify(edit, null, 2));
    await rename(`${file}.tmp`, file);
  }

  // 返回快照，避免序列化过程中导出进度改变响应。
  async get(id: string) {
    await this.load(); this.directory(id);
    const edit = this.edits.get(id);
    if (!edit) throw new NotFoundException("剪辑草稿不存在");
    return structuredClone(edit);
  }

  // 草稿列表不重复传输时间线内容。
  async list() {
    await this.load();
    return [...this.edits.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(({ clips, audio, subtitles, ...edit }) => ({ ...edit, clipCount: clips.length }));
  }

  // 删除前核对已落盘的剪辑引用，同时避开正在校验和写入的草稿。
  async removeSourceProject(id: string) {
    await this.load();
    return this.anime.remove(id, () => {
      if (this.creatingDrafts || this.locks.size) throw new ConflictException("剪辑草稿正在保存，请稍后再删除片段");
      const edit = [...this.edits.values()].find(item => item.clips.some(clip => clip.projectId === id));
      if (edit) throw new ConflictException(`片段正在被剪辑草稿「${edit.title}」使用，请先从时间线移除并保存`);
    });
  }

  // 严格接受明确字段，并向原项目核验裁剪边界；不读取外来文件地址。
  private async validate(input: unknown): Promise<AnimeEditDraft> {
    const value = input as Partial<AnimeEditDraft> | null;
    if (!value || typeof value.title !== "string" || !value.title.trim() || value.title.length > 200
      || !Number.isInteger(value.fps) || value.fps! < 1 || value.fps! > 240 || !animeSizes.includes(value.size!)
      || !Array.isArray(value.clips) || value.clips.length > 100) throw new BadRequestException("请填写标题、1–240 fps、支持的画幅及最多 100 个片段");
    const ids = new Set<string>();
    const clips: AnimeClip[] = [];
    const sources = new Map<string, Awaited<ReturnType<AnimeService["get"]>>>();
    for (const clip of value.clips) {
      if (!clip || typeof clip.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(clip.id) || ids.has(clip.id)
        || (typeof clip.projectId === "string") === (typeof clip.mediaId === "string") || !Number.isInteger(clip.sourceFps) || clip.sourceFps < 1 || clip.sourceFps > 240
        || !Number.isInteger(clip.startFrame) || !Number.isInteger(clip.endFrame) || clip.startFrame < 1 || clip.endFrame < clip.startFrame
        || ![0.25, 0.5, 1, 1.5, 2, 3, 4].includes(clip.speed)
        || clip.volume !== undefined && (!Number.isFinite(clip.volume) || clip.volume < 0 || clip.volume > 1)) throw new BadRequestException("片段来源、裁剪范围、速度或音量无效");
      ids.add(clip.id);
      const outputSeconds = clipOutputFrames({ id: clip.id, sourceFps: clip.sourceFps, startFrame: clip.startFrame, endFrame: clip.endFrame, speed: clip.speed }, value.fps!) / value.fps!;
      // 淡入淡出只作用于本片段输出时长内，不能长于片段本身。
      if (clip.fadeIn !== undefined && (!Number.isFinite(clip.fadeIn) || clip.fadeIn < 0 || clip.fadeIn > 2 || clip.fadeIn > outputSeconds)
        || clip.fadeOut !== undefined && (!Number.isFinite(clip.fadeOut) || clip.fadeOut < 0 || clip.fadeOut > 2 || clip.fadeOut > outputSeconds)) throw new BadRequestException("淡入淡出须为 0–2 秒且不超过片段时长");
      if (clip.mediaId) {
        const source = await this.media.get(clip.mediaId);
        if (source.kind !== "video" || clip.sourceFps !== source.fps || clip.endFrame > source.frameCount!) throw new BadRequestException("视频来源、源帧率或裁剪范围无效");
      } else {
        if (!sources.has(clip.projectId!)) sources.set(clip.projectId!, await this.anime.get(clip.projectId!));
        const source = sources.get(clip.projectId!)!;
        if (source.completedFrames !== source.frameCount || clip.endFrame > source.frameCount) throw new BadRequestException("素材原画尚未完成或裁剪超出原片段");
      }
      clips.push({ id: clip.id, ...(clip.mediaId ? { mediaId: clip.mediaId } : { projectId: clip.projectId }), sourceFps: clip.sourceFps, startFrame: clip.startFrame, endFrame: clip.endFrame, speed: clip.speed, ...(clip.volume !== undefined ? { volume: clip.volume } : {}), ...(clip.fadeIn ? { fadeIn: clip.fadeIn } : {}), ...(clip.fadeOut ? { fadeOut: clip.fadeOut } : {}) });
    }
    const duration = clips.reduce((count, clip) => count + clipOutputFrames(clip, value.fps!), 0) / value.fps!;
    if (duration > 600) throw new BadRequestException("单个剪辑作品最长 10 分钟");
    if (value.audio !== undefined && !Array.isArray(value.audio) || value.subtitles !== undefined && !Array.isArray(value.subtitles)
      || (value.audio?.length || 0) > 16 || (value.subtitles?.length || 0) > 200) throw new BadRequestException("最多添加 16 段配乐和 200 条字幕");
    const audio: AnimeAudioClip[] = []; const subtitles: AnimeSubtitle[] = [];
    // 所有时间、音量与样式只接受有界数字或明确枚举，拒绝滤镜语法注入。
    const bounded = (item: unknown, min: number, max: number): item is number => typeof item === "number" && Number.isFinite(item) && item >= min && item <= max;
    for (const track of value.audio || []) {
      if (!track || typeof track.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(track.id) || ids.has(track.id) || typeof track.mediaId !== "string"
        || !bounded(track.startTime, 0, duration) || !bounded(track.duration, 0.001, duration) || track.startTime + track.duration > duration + 0.001
        || !bounded(track.sourceStart, 0, 600) || !bounded(track.sourceEnd, track.sourceStart + 0.001, 600) || !bounded(track.volume, 0, 1)
        || typeof track.loop !== "boolean" || !bounded(track.fadeIn, 0, track.duration) || !bounded(track.fadeOut, 0, track.duration)
        || !track.loop && track.duration > track.sourceEnd - track.sourceStart + 0.001) throw new BadRequestException("配乐时间、循环、音量或淡入淡出无效，轨道不能超出影片范围");
      const source = await this.media.get(track.mediaId);
      if (source.kind !== "audio" || track.sourceEnd > source.duration + 0.001) throw new BadRequestException("配乐裁剪超出源音频范围");
      ids.add(track.id); audio.push({ id: track.id, mediaId: track.mediaId, startTime: track.startTime, sourceStart: track.sourceStart, sourceEnd: track.sourceEnd, duration: track.duration, volume: track.volume, loop: track.loop, fadeIn: track.fadeIn, fadeOut: track.fadeOut });
    }
    for (const caption of value.subtitles || []) {
      if (!caption || typeof caption.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(caption.id) || ids.has(caption.id)
        || !bounded(caption.startTime, 0, duration) || !bounded(caption.endTime, caption.startTime + 0.001, duration + 0.001)
        || typeof caption.text !== "string" || !caption.text.trim() || caption.text.length > 1000 || caption.text.includes("\0")
        || !bounded(caption.fontSize, 2, 12) || typeof caption.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(caption.color)
        || !["top", "center", "bottom"].includes(caption.position) || typeof caption.background !== "boolean") throw new BadRequestException("字幕文字、时间或样式无效，字幕须在影片范围内");
      ids.add(caption.id); subtitles.push({ id: caption.id, startTime: caption.startTime, endTime: caption.endTime, text: caption.text, fontSize: caption.fontSize, color: caption.color, position: caption.position, background: caption.background });
    }
    subtitles.sort((a, b) => a.startTime - b.startTime);
    if (subtitles.some((caption, index) => index > 0 && caption.startTime < subtitles[index - 1].endTime - 0.001)) throw new BadRequestException("同一字幕轨的时间不能重叠");
    return { title: value.title.trim(), fps: value.fps!, size: value.size!, clips, audio, subtitles };
  }

  // 新建独立剪辑草稿，不调用模型，不复制或修改原项目。
  async create(input: unknown) {
    await this.load();
    this.creatingDrafts++;
    try {
      const draft = await this.validate(input);
      const now = new Date().toISOString();
      const edit: AnimeEdit = { ...draft, id: randomUUID(), revision: 1, createdAt: now, updatedAt: now, status: "draft", completedClips: 0, error: "" };
      await mkdir(this.directory(edit.id), { recursive: true }); await this.save(edit); this.edits.set(edit.id, edit);
      return this.get(edit.id);
    } finally { this.creatingDrafts--; }
  }

  // 乐观版本防止其他页面覆盖新草稿；落盘成功后才发布新内存状态。
  async update(id: string, input: unknown) {
    await this.get(id);
    if (this.locks.has(id) || this.runs.has(id)) throw new ConflictException("草稿正在保存或导出，请稍后操作");
    this.locks.add(id);
    try {
      const edit = this.edits.get(id)!;
      if ((input as { revision?: number } | null)?.revision !== edit.revision) throw new ConflictException("草稿版本已改变，请刷新后保存");
      const draft = await this.validate(input);
      if (JSON.stringify(draft) === JSON.stringify({ title: edit.title, fps: edit.fps, size: edit.size, clips: edit.clips, audio: edit.audio, subtitles: edit.subtitles })) return structuredClone(edit);
      const updated: AnimeEdit = { ...edit, ...draft, revision: edit.revision + 1, status: "draft", completedClips: 0, error: "" };
      await this.save(updated); this.edits.set(id, updated); return structuredClone(updated);
    } finally { this.locks.delete(id); }
  }

  // 后台导出使用本次原画快照，失败或取消保留上次通过解码校验的成品。
  async exportVideo(id: string, revision: number) {
    await this.get(id);
    if (this.locks.has(id) || this.runs.has(id)) throw new ConflictException("草稿正在保存或导出");
    const edit = this.edits.get(id)!;
    if (edit.revision !== revision) throw new ConflictException("草稿版本已改变，请刷新后导出");
    if (!edit.clips.length) throw new BadRequestException("请先把素材加入时间线");
    const controller = new AbortController();
    edit.status = "exporting"; edit.completedClips = 0; edit.error = "";
    const promise = Promise.resolve().then(async () => {
      let temporary = "";
      try {
        await this.save(edit);
        temporary = await mkdtemp(join(this.directory(id), "render-"));
        await this.anime.snapshotForEditing(edit.clips, temporary, controller.signal);
        controller.signal.throwIfAborted();
        const [width, height] = edit.size.split("x");
        const parts: string[] = [];
        let frameCount = 0;
        for (const [index, clip] of edit.clips.entries()) {
          const count = clipOutputFrames(clip, edit.fps);
          const part = join(temporary, `part-${index}.mp4`);
          // 帧率转换前延展末帧以保留极短片段，向上量化输入时间戳，与预览的向下取样保持一致。
          const input = clip.mediaId ? ["-i", await this.media.file(clip.mediaId)] : ["-framerate", String(clip.sourceFps * clip.speed), "-start_number", String(clip.startFrame), "-i", join(temporary, clip.projectId!, "frame-%04d.png")];
          const trim = clip.mediaId ? `trim=start_frame=${clip.startFrame - 1}:end_frame=${clip.endFrame},setpts=(PTS-STARTPTS)/${clip.speed}` : `trim=end_frame=${clip.endFrame - clip.startFrame + 1},setpts=PTS-STARTPTS`;
          // 片段出入场淡变在缩放补边后按输出时间烧录，预览用同一输出时长推算透明度。
          const outputSeconds = count / edit.fps;
          const fades = `${clip.fadeIn ? `,fade=t=in:st=0:d=${clip.fadeIn}` : ""}${clip.fadeOut ? `,fade=t=out:st=${Math.max(0, outputSeconds - clip.fadeOut).toFixed(3)}:d=${clip.fadeOut}` : ""}`;
          await runFfmpeg(["-y", "-v", "error", ...input,
            "-vf", `${trim},tpad=stop_mode=clone:stop_duration=1,fps=${edit.fps}:start_time=0:round=up,scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1${fades}`,
            "-frames:v", String(count), "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-video_track_timescale", String(edit.fps * 1000), part], controller.signal);
          parts.push(`file 'part-${index}.mp4'`); frameCount += count; edit.completedClips = index + 1; await this.save(edit);
        }
        const playlist = join(temporary, "parts.txt"); const joined = join(temporary, "joined.mp4"); const output = join(temporary, "edited.mp4");
        await writeFile(playlist, parts.join("\n"));
        await runFfmpeg(["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", playlist, "-c", "copy", "-movflags", "+faststart", joined], controller.signal);
        await this.finishVideo(edit, temporary, joined, output, frameCount, controller.signal);
        const decoded = await runFfmpeg(["-v", "error", "-i", output, "-map", "0:v:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats"], controller.signal);
        const actualCount = Number([...decoded.stdout.matchAll(/^frame=(\d+)/gm)].pop()?.[1]);
        const lastFrameTime = Number([...decoded.stdout.matchAll(/^out_time_us=(\d+)/gm)].pop()?.[1]) / 1000000;
        // 进度时间停在最后一帧起始点，补上一帧才是完整时长；帧数已精确相等，时长只拦截帧率错误。
        const duration = actualCount > 0 ? lastFrameTime + 1 / edit.fps : 0;
        if (actualCount !== frameCount || !Number.isFinite(duration) || Math.abs(duration - frameCount / edit.fps) > Math.max(0.05, 1.5 / edit.fps)) throw new Error("剪辑影片解码帧数或时长校验失败");
        controller.signal.throwIfAborted();
        // 替换后即视为本次交付完成，取消请求不再将成功文件误标成旧版本。
        await publishRename(output, join(this.directory(id), "edited.mp4"));
        edit.video = { frameCount, fps: edit.fps, duration }; edit.exportedRevision = edit.revision; edit.status = "complete";
      } catch (cause) {
        edit.status = controller.signal.aborted ? "draft" : "failed";
        edit.error = controller.signal.aborted ? "导出已取消，草稿与上次成品已保留" : cause instanceof Error ? cause.message : "导出失败";
      } finally {
        // 清理失败（Windows 瞬时文件锁）不改变已确定的交付状态。
        try { if (temporary) await rm(temporary, { recursive: true, force: true }); } catch { /* 残留目录可由运维检查。 */ }
        await this.save(edit);
      }
    }).finally(() => { this.runs.delete(id); });
    void promise.catch(() => { edit.status = "failed"; edit.error = "剪辑状态写入失败，请检查磁盘空间和权限"; });
    this.runs.set(id, { controller, promise });
    return this.get(id);
  }

  // 原声随源帧裁剪变速，配乐独立裁剪/循环/淡化，字幕文本文件不参与滤镜语法解析。
  private async finishVideo(edit: AnimeEdit, directory: string, joined: string, output: string, frameCount: number, signal: AbortSignal) {
    const inputs: string[] = ["-i", joined]; const filters: string[] = []; const sounds: string[] = [];
    let inputIndex = 1; let offset = 0;
    for (const clip of edit.clips) {
      const duration = clipOutputFrames(clip, edit.fps) / edit.fps;
      if (clip.mediaId && (clip.volume ?? 1) > 0 && (await this.media.get(clip.mediaId)).hasAudio) {
        inputs.push("-i", await this.media.file(clip.mediaId));
        const tempo = clip.speed < 0.5 ? "atempo=0.5,atempo=0.5" : clip.speed > 2 ? `atempo=2,atempo=${clip.speed / 2}` : `atempo=${clip.speed}`;
        const label = `a${sounds.length}`;
        // 变速前补足处理缓存，避免单帧原声被 atempo 吞空；之后再按该片段的输出时长裁切。
        filters.push(`[${inputIndex++}:a:0]atrim=start=${(clip.startFrame - 1) / clip.sourceFps}:end=${clip.endFrame / clip.sourceFps},asetpts=PTS-STARTPTS,apad=pad_dur=1,${tempo},aresample=48000,aformat=channel_layouts=stereo,volume=${clip.volume ?? 1},atrim=duration=${duration},adelay=${Math.round(offset * 48000)}S:all=1[${label}]`);
        sounds.push(`[${label}]`);
      }
      offset += duration;
    }
    for (const track of edit.audio || []) {
      if (!track.volume) continue;
      inputs.push("-i", await this.media.file(track.mediaId)); const label = `a${sounds.length}`;
      const loop = track.loop ? `,aloop=loop=-1:size=${Math.max(1, Math.round((track.sourceEnd - track.sourceStart) * 48000))}` : "";
      const fadeIn = track.fadeIn ? `,afade=t=in:st=0:d=${track.fadeIn}` : ""; const fadeOut = track.fadeOut ? `,afade=t=out:st=${track.duration - track.fadeOut}:d=${track.fadeOut}` : "";
      filters.push(`[${inputIndex++}:a:0]aresample=48000,aformat=channel_layouts=stereo,atrim=start=${track.sourceStart}:end=${track.sourceEnd},asetpts=PTS-STARTPTS${loop},atrim=duration=${track.duration},volume=${track.volume}${fadeIn}${fadeOut},adelay=${Math.round(track.startTime * 48000)}S:all=1[${label}]`);
      sounds.push(`[${label}]`);
    }
    const subtitles = edit.subtitles || [];
    if (!sounds.length && !subtitles.length) { await rename(joined, output); return; }
    if (sounds.length) filters.push(`${sounds.join("")}amix=inputs=${sounds.length}:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95:level=false:latency=true,apad,atrim=duration=${frameCount / edit.fps}[audio]`);
    if (subtitles.length) {
      const fontFile = process.env.ANIME_SUBTITLE_FONT_FILE || (process.platform === "win32" ? join(process.env.WINDIR || "C:\\Windows", "Fonts", "msyh.ttc") : "");
      if (fontFile) await copyFile(fontFile, join(directory, "subtitle-font.ttf"));
      const height = Number(edit.size.split("x")[1]); const effects: string[] = [];
      for (const [index, caption] of subtitles.entries()) {
        await writeFile(join(directory, `caption-${index}.txt`), caption.text);
        const y = caption.position === "top" ? "h*0.1" : caption.position === "center" ? "(h-text_h)/2" : "h*0.9-text_h";
        effects.push(`drawtext=${fontFile ? "fontfile=subtitle-font.ttf:" : ""}textfile=caption-${index}.txt:expansion=none:fontsize=${height * caption.fontSize / 100}:fontcolor=${caption.color}:borderw=${height / 500}:bordercolor=black:x=(w-text_w)/2:y=${y}:line_spacing=${height * caption.fontSize / 500}${caption.background ? ":box=1:boxcolor=black@0.6:boxborderw=8" : ""}:enable='gte(t,${caption.startTime})*lt(t,${caption.endTime})'`);
      }
      filters.push(`[0:v:0]${effects.join(",")}[video]`);
    }
    const graph = join(directory, "composition.txt"); await writeFile(graph, filters.join(";\n"));
    await runFfmpeg(["-y", "-v", "error", ...inputs, "-filter_complex_script", graph, "-map", subtitles.length ? "[video]" : "0:v:0", ...(sounds.length ? ["-map", "[audio]", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"] : ["-an"]),
      "-c:v", subtitles.length ? "libx264" : "copy", ...(subtitles.length ? ["-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p"] : []), "-t", String(frameCount / edit.fps), "-movflags", "+faststart", output], signal, directory);
  }

  // 取消时等待编码进程和快照清理结束，避免下一次导出并发写文件。
  async cancel(id: string) {
    await this.get(id); const run = this.runs.get(id);
    if (run) { run.controller.abort(); await run.promise; }
    return this.get(id);
  }

  // 测试按实际任务完成信号等待，不以固定延时推断结果。
  async waitForIdle(id: string) { await this.runs.get(id)?.promise; }

  // 下载上次成功成品，草稿修改不会删除旧成品。
  async videoFile(id: string) {
    const edit = await this.get(id);
    if (!edit.video || !edit.exportedRevision) throw new NotFoundException("该剪辑尚无成功导出的影片");
    return join(this.directory(id), "edited.mp4");
  }
}
