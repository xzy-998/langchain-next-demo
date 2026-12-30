import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { access, copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { AnimeService, runFfmpeg, videoEncoderArgs } from "./anime.service";
import { animeSizes } from "./anime.types";
import { animeEditFormats, animeEditPresets, animeMotions, animeSubtitleFonts, animeAudioRoles, animeBackgrounds, animeInterpolationModes, animeTitleTemplates, clipOutputFrames, clipTimeline, type AnimeAudioClip, type AnimeClip, type AnimeClipKeyframe, type AnimeEdit, type AnimeEditDraft, type AnimeEditFormat, type AnimeEditPreset, type AnimeMotion, type AnimeSubtitle, type AnimeSubtitleFont } from "./anime-edit.types";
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

  // 批量删除逐个复用引用校验，单项被剪辑占用或处理中时保留该项并返回原因。
  async removeProjects(ids: string[]) {
    await this.load();
    const deleted: string[] = []; const failed: { id: string; message: string }[] = []; const retained: string[] = [];
    for (const id of [...new Set(ids)]) {
      try {
        const result = await this.removeSourceProject(id) as { deleted?: boolean; filesRetained?: boolean } | undefined;
        deleted.push(id);
        if (result?.filesRetained) retained.push(id);
      } catch (cause) { failed.push({ id, message: cause instanceof Error ? cause.message : "删除失败" }); }
    }
    return { deleted, failed, retained };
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
    if (!value || typeof value.title !== "string" || !value.title.trim() || value.title.length > 200 || /[\u0000-\u001f\u007f]/.test(value.title)
      || !Number.isInteger(value.fps) || value.fps! < 1 || value.fps! > 240 || !animeSizes.includes(value.size!)
      || !Array.isArray(value.clips) || value.clips.length > 100) throw new BadRequestException("请填写标题、1–240 fps、支持的画幅及最多 100 个片段");
    // 导出参数只接受明确枚举和范围，缺省使用 MP4、标准画质与快速编码。
    if (value.format !== undefined && !animeEditFormats.includes(value.format)) throw new BadRequestException("请选择支持的导出格式");
    if (value.crf !== undefined && (!Number.isInteger(value.crf) || value.crf < 14 || value.crf > 30)) throw new BadRequestException("画质参数须为 14–30 的整数");
    if (value.preset !== undefined && !animeEditPresets.includes(value.preset)) throw new BadRequestException("请选择支持的编码速度");
    if (value.normalizeAudio !== undefined && typeof value.normalizeAudio !== "boolean" || value.ducking !== undefined && typeof value.ducking !== "boolean") throw new BadRequestException("音频处理选项无效");
    if (value.background !== undefined && !animeBackgrounds.includes(value.background)) throw new BadRequestException("请选择支持的背景填充方式");
    let variants: string[] | undefined;
    if (value.variants !== undefined) {
      if (!Array.isArray(value.variants) || value.variants.length > 4) throw new BadRequestException("多尺寸导出最多选择 4 个额外画幅");
      const seen = new Set<string>();
      for (const item of value.variants) {
        if (typeof item !== "string" || !animeSizes.includes(item)) throw new BadRequestException("多尺寸导出包含不支持的画幅");
        if (item === value.size) throw new BadRequestException("额外导出画幅不能与主画幅相同");
        if (seen.has(item)) throw new BadRequestException("多尺寸导出画幅不能重复");
        seen.add(item);
      }
      if (seen.size) variants = [...seen];
    }
    const bounded = (item: unknown, min: number, max: number): item is number => typeof item === "number" && Number.isFinite(item) && item >= min && item <= max;
    const ids = new Set<string>();
    const clips: AnimeClip[] = [];
    const clipLengths: number[] = [];
    const sources = new Map<string, Awaited<ReturnType<AnimeService["get"]>>>();
    for (const [position, clip] of value.clips.entries()) {
      if (!clip || typeof clip.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(clip.id) || ids.has(clip.id)
        || (typeof clip.projectId === "string") === (typeof clip.mediaId === "string") || !Number.isInteger(clip.sourceFps) || clip.sourceFps < 1 || clip.sourceFps > 240
        || !Number.isInteger(clip.startFrame) || !Number.isInteger(clip.endFrame) || clip.startFrame < 1 || clip.endFrame < clip.startFrame
        || ![0.25, 0.5, 1, 1.5, 2, 3, 4].includes(clip.speed)
        || clip.volume !== undefined && (!Number.isFinite(clip.volume) || clip.volume < 0 || clip.volume > 1)
        || clip.motion !== undefined && !animeMotions.includes(clip.motion)) throw new BadRequestException("片段来源、裁剪范围、速度、音量或镜头运动无效");
      ids.add(clip.id);
      const length = clipOutputFrames({ id: clip.id, sourceFps: clip.sourceFps, startFrame: clip.startFrame, endFrame: clip.endFrame, speed: clip.speed }, value.fps!);
      const outputSeconds = length / value.fps!;
      // 淡入淡出只作用于本片段输出时长内，不能长于片段本身。
      if (clip.fadeIn !== undefined && (!Number.isFinite(clip.fadeIn) || clip.fadeIn < 0 || clip.fadeIn > 2 || clip.fadeIn > outputSeconds)
        || clip.fadeOut !== undefined && (!Number.isFinite(clip.fadeOut) || clip.fadeOut < 0 || clip.fadeOut > 2 || clip.fadeOut > outputSeconds)) throw new BadRequestException("淡入淡出须为 0–2 秒且不超过片段时长");
      let color: AnimeClip["color"];
      if (clip.color !== undefined) {
        if (!clip.color || typeof clip.color !== "object" || Array.isArray(clip.color)) throw new BadRequestException("片段调色参数无效");
        const limits: Record<"brightness" | "contrast" | "saturation", [number, number]> = { brightness: [-0.5, 0.5], contrast: [0, 2], saturation: [0, 2] };
        const normalized: NonNullable<AnimeClip["color"]> = {};
        for (const key of Object.keys(limits) as Array<keyof typeof limits>) {
          const item = (clip.color as Record<string, unknown>)[key];
          if (item === undefined) continue;
          if (!bounded(item, limits[key][0], limits[key][1])) throw new BadRequestException("片段亮度、对比度或饱和度超出范围");
          normalized[key] = item;
        }
        if (Object.keys(normalized).length) color = normalized;
      }
      let keyframes: AnimeClipKeyframe[] | undefined;
      if (clip.keyframes !== undefined) {
        if (!Array.isArray(clip.keyframes) || clip.keyframes.length < 2 || clip.keyframes.length > 8) throw new BadRequestException("镜头关键帧须为 2–8 个");
        let lastTime = -1;
        keyframes = clip.keyframes.map((frame) => {
          if (!frame || typeof frame !== "object" || !bounded(frame.time, 0, outputSeconds) || !bounded(frame.scale, 1, 2) || !bounded(frame.x, 0, 1) || !bounded(frame.y, 0, 1)) {
            throw new BadRequestException("镜头关键帧的时间、缩放或位置无效");
          }
          if (frame.time <= lastTime) throw new BadRequestException("镜头关键帧时间需依次递增");
          lastTime = frame.time;
          return { time: frame.time, scale: frame.scale, x: frame.x, y: frame.y };
        });
      }
      if ((clip.audioFadeIn !== undefined && (!bounded(clip.audioFadeIn, 0, 2) || clip.audioFadeIn > outputSeconds))
        || (clip.audioFadeOut !== undefined && (!bounded(clip.audioFadeOut, 0, 2) || clip.audioFadeOut > outputSeconds))) throw new BadRequestException("原声淡入淡出须为 0–2 秒且不超过片段时长");
      if (clip.noiseReduction !== undefined && typeof clip.noiseReduction !== "boolean") throw new BadRequestException("原声降噪选项无效");
      if (clip.interpolate !== undefined && !animeInterpolationModes.includes(clip.interpolate)) throw new BadRequestException("请选择支持的补帧方式");
      // 转场与上一片段叠化，首段不能设置，且叠化帧数不能超过相邻两段较短时长的一半。
      const transition = clip.transition;
      if (transition !== undefined && transition !== 0 && (!Number.isFinite(transition) || transition < 0 || transition > 2)) throw new BadRequestException("转场须为 0–2 秒且不超过相邻片段时长的一半");
      if (position === 0) {
        if (transition) throw new BadRequestException("首段片段不能设置入场转场");
      } else if (transition) {
        const transitionFrames = Math.round(transition * value.fps!);
        if (transitionFrames < 1 || transitionFrames > Math.floor(Math.min(clipLengths[position - 1], length) / 2)) throw new BadRequestException("转场须为 0–2 秒且不超过相邻片段时长的一半");
      }
      if (clip.mediaId) {
        const source = await this.media.get(clip.mediaId);
        if (source.kind !== "video" || clip.sourceFps !== source.fps || clip.endFrame > source.frameCount!) throw new BadRequestException("视频来源、源帧率或裁剪范围无效");
      } else {
        if (!sources.has(clip.projectId!)) sources.set(clip.projectId!, await this.anime.get(clip.projectId!));
        const source = sources.get(clip.projectId!)!;
        if (source.completedFrames !== source.frameCount || clip.endFrame > source.frameCount) throw new BadRequestException("素材原画尚未完成或裁剪超出原片段");
      }
      clips.push({ id: clip.id, ...(clip.mediaId ? { mediaId: clip.mediaId } : { projectId: clip.projectId }), sourceFps: clip.sourceFps, startFrame: clip.startFrame, endFrame: clip.endFrame, speed: clip.speed, ...(clip.volume !== undefined ? { volume: clip.volume } : {}), ...(clip.fadeIn ? { fadeIn: clip.fadeIn } : {}), ...(clip.fadeOut ? { fadeOut: clip.fadeOut } : {}), ...(transition ? { transition } : {}), ...(clip.motion ? { motion: clip.motion } : {}),
        ...(color ? { color } : {}), ...(keyframes ? { keyframes } : {}), ...(clip.audioFadeIn ? { audioFadeIn: clip.audioFadeIn } : {}), ...(clip.audioFadeOut ? { audioFadeOut: clip.audioFadeOut } : {}), ...(clip.noiseReduction ? { noiseReduction: true } : {}), ...(clip.interpolate ? { interpolate: clip.interpolate } : {}) });
      clipLengths.push(length);
    }
    const duration = clipTimeline(clips, value.fps!).frameCount / value.fps!;
    if (duration > 600) throw new BadRequestException("单个剪辑作品最长 10 分钟");
    if (value.audio !== undefined && !Array.isArray(value.audio) || value.subtitles !== undefined && !Array.isArray(value.subtitles)
      || (value.audio?.length || 0) > 16 || (value.subtitles?.length || 0) > 200) throw new BadRequestException("最多添加 16 段配乐和 200 条字幕");
    const audio: AnimeAudioClip[] = []; const subtitles: AnimeSubtitle[] = [];
    // 所有时间、音量与样式只接受有界数字或明确枚举，拒绝滤镜语法注入。
    for (const track of value.audio || []) {
      if (!track || typeof track.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(track.id) || ids.has(track.id) || typeof track.mediaId !== "string"
        || !bounded(track.startTime, 0, duration) || !bounded(track.duration, 0.001, duration) || track.startTime + track.duration > duration + 0.001
        || !bounded(track.sourceStart, 0, 600) || !bounded(track.sourceEnd, track.sourceStart + 0.001, 600) || !bounded(track.volume, 0, 1)
        || typeof track.loop !== "boolean" || !bounded(track.fadeIn, 0, track.duration) || !bounded(track.fadeOut, 0, track.duration)
        || track.role !== undefined && !animeAudioRoles.includes(track.role)
        || !track.loop && track.duration > track.sourceEnd - track.sourceStart + 0.001) throw new BadRequestException("配乐时间、循环、音量或淡入淡出无效，轨道不能超出影片范围，配音用途须为 music 或 voice");
      const source = await this.media.get(track.mediaId);
      if (source.kind !== "audio" || track.sourceEnd > source.duration + 0.001) throw new BadRequestException("配乐裁剪或配音裁剪超出源音频范围");
      ids.add(track.id); audio.push({ id: track.id, mediaId: track.mediaId, startTime: track.startTime, sourceStart: track.sourceStart, sourceEnd: track.sourceEnd, duration: track.duration, volume: track.volume, loop: track.loop, fadeIn: track.fadeIn, fadeOut: track.fadeOut, ...(track.role ? { role: track.role } : {}) });
    }
    for (const caption of value.subtitles || []) {
      if (!caption || typeof caption.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(caption.id) || ids.has(caption.id)
        || !bounded(caption.startTime, 0, duration) || !bounded(caption.endTime, caption.startTime + 0.001, duration + 0.001)
        || typeof caption.text !== "string" || !caption.text.trim() || caption.text.length > 1000 || caption.text.includes("\0")
        || !bounded(caption.fontSize, 2, 12) || typeof caption.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(caption.color)
        || !["top", "center", "bottom"].includes(caption.position) || typeof caption.background !== "boolean"
        || caption.font !== undefined && !animeSubtitleFonts.includes(caption.font)
        || caption.fontWeight !== undefined && !["normal", "bold"].includes(caption.fontWeight)
        || caption.outline !== undefined && typeof caption.outline !== "boolean"
        || caption.track !== undefined && (!Number.isInteger(caption.track) || caption.track < 0 || caption.track > 2)
        || caption.template !== undefined && !animeTitleTemplates.includes(caption.template)) throw new BadRequestException("字幕文字、时间或样式无效，字幕须在影片范围内");
      ids.add(caption.id); subtitles.push({ id: caption.id, startTime: caption.startTime, endTime: caption.endTime, text: caption.text, fontSize: caption.fontSize, color: caption.color, position: caption.position, background: caption.background, ...(caption.font ? { font: caption.font } : {}), ...(caption.fontWeight ? { fontWeight: caption.fontWeight } : {}), ...(caption.outline !== undefined ? { outline: caption.outline } : {}), ...(caption.track !== undefined ? { track: caption.track } : {}), ...(caption.template ? { template: caption.template } : {}) });
    }
    subtitles.sort((a, b) => a.startTime - b.startTime || (a.track ?? 0) - (b.track ?? 0));
    const trackEnds = new Map<number, number>();
    for (const caption of subtitles) {
      const track = caption.track ?? 0;
      const end = trackEnds.get(track);
      if (end !== undefined && caption.startTime < end - 0.001) throw new BadRequestException("同一字幕轨的时间不能重叠");
      trackEnds.set(track, caption.endTime);
    }
    return { title: value.title.trim(), fps: value.fps!, size: value.size!, clips, audio, subtitles,
      ...(value.crf !== undefined ? { crf: value.crf } : {}), ...(value.preset ? { preset: value.preset } : {}), ...(value.format ? { format: value.format } : {}),
      ...(value.normalizeAudio ? { normalizeAudio: true } : {}), ...(value.ducking ? { ducking: true } : {}),
      ...(value.background ? { background: value.background } : {}), ...(variants?.length ? { variants } : {}) };
  }

  // 只比较可编辑的草稿字段，用于识别无变化保存并清理不再存在的可选设置。
  private draftKey(source: AnimeEditDraft) {
    return JSON.stringify({ title: source.title, fps: source.fps, size: source.size, clips: source.clips, audio: source.audio || [], subtitles: source.subtitles || [],
      crf: source.crf, preset: source.preset, format: source.format, normalizeAudio: Boolean(source.normalizeAudio), ducking: Boolean(source.ducking),
      background: source.background, variants: source.variants || [] });
  }

  // 把校验后的草稿字段完整写入草稿，未启用的可选设置被移除。
  private assignDraft(target: AnimeEdit, draft: AnimeEditDraft) {
    target.title = draft.title; target.fps = draft.fps; target.size = draft.size; target.clips = draft.clips; target.audio = draft.audio || []; target.subtitles = draft.subtitles || [];
    for (const key of ["crf", "preset", "format", "normalizeAudio", "ducking", "background", "variants"] as const) delete target[key];
    Object.assign(target, { ...(draft.crf !== undefined ? { crf: draft.crf } : {}), ...(draft.preset ? { preset: draft.preset } : {}), ...(draft.format ? { format: draft.format } : {}), ...(draft.normalizeAudio ? { normalizeAudio: true } : {}), ...(draft.ducking ? { ducking: true } : {}),
      ...(draft.background ? { background: draft.background } : {}), ...(draft.variants?.length ? { variants: draft.variants } : {}) });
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
      if (this.draftKey(draft) === this.draftKey(edit)) return structuredClone(edit);
      const updated: AnimeEdit = { ...edit, revision: edit.revision + 1, status: "draft", completedClips: 0, error: "" };
      this.assignDraft(updated, draft);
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
        const format = edit.format ?? "mp4";
        const crf = edit.crf ?? 18;
        const preset = edit.preset ?? "fast";
        const extension = format === "webm" ? "webm" : "mp4";
        const { plan, frameCount } = clipTimeline(edit.clips, edit.fps);
        const variants = edit.variants ?? [];
        const parts: string[] = [];
        for (const [index, segment] of plan.entries()) {
          const clip = segment.clip;
          const count = segment.length;
          const part = join(temporary, `part-${index}.${extension}`);
          // 帧率转换前延展末帧以保留极短片段，向上量化输入时间戳，与预览的向下取样保持一致。
          const input = clip.mediaId ? ["-i", await this.media.file(clip.mediaId)] : ["-framerate", String(clip.sourceFps * clip.speed), "-start_number", String(clip.startFrame), "-i", join(temporary, clip.projectId!, "frame-%04d.png")];
          const trim = clip.mediaId ? `trim=start_frame=${clip.startFrame - 1}:end_frame=${clip.endFrame},setpts=(PTS-STARTPTS)/${clip.speed}` : `trim=end_frame=${clip.endFrame - clip.startFrame + 1},setpts=PTS-STARTPTS`;
          // 镜头关键帧或运动预设、片段调色、补帧和出入场淡变统一在每段归一化时处理。
          const outputSeconds = count / edit.fps;
          const interpolation = this.interpolationFilter(clip.interpolate, edit.fps);
          const timing = `${trim},tpad=stop_mode=clone:stop_duration=1,${interpolation}`;
          const motion = this.motionFilter(clip.motion, count, edit.fps, width, height, clip.keyframes);
          const grade = this.colorFilter(clip.color);
          const fades = `${clip.fadeIn ? `,fade=t=in:st=0:d=${clip.fadeIn}` : ""}${clip.fadeOut ? `,fade=t=out:st=${Math.max(0, outputSeconds - clip.fadeOut).toFixed(3)}:d=${clip.fadeOut}` : ""}`;
          const tail = `setsar=1${motion}${fades}`;
          const encode = [...videoEncoderArgs(format, crf, preset), ...(format === "mp4" ? ["-video_track_timescale", String(edit.fps * 1000)] : [])];
          if (edit.background === "blur") {
            // 模糊填充把放大裁切后的背景虚化，再把完整原画等比叠在中央，避免宽高比不同留下黑边。
            const graph = `[0:v]${timing},split[bgsrc][fgsrc];[bgsrc]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},boxblur=20:2[bg];[fgsrc]scale=${width}:${height}:force_original_aspect_ratio=decrease${grade}[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,${tail}[v]`;
            await runFfmpeg(["-y", "-v", "error", ...input, "-filter_complex", graph, "-map", "[v]", "-frames:v", String(count), "-an", ...encode, part], controller.signal);
          } else {
            const vf = `${timing},scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2${grade},${tail}`;
            await runFfmpeg(["-y", "-v", "error", ...input, "-vf", vf, "-frames:v", String(count), "-an", ...encode, part], controller.signal);
          }
          parts.push(`file 'part-${index}.${extension}'`); edit.completedClips = index + 1; await this.save(edit);
        }
        const joined = join(temporary, `joined.${extension}`); const output = join(temporary, `edited.${extension}`);
        if (plan.some((segment) => segment.transitionFrames > 0)) {
          // 有叠化转场时用滤镜连接全部片段：有转场的相邻段用 xfade 混合，其余直接 concat，偏移按时间线起点计算。
          const inputs = plan.flatMap((_, index) => ["-i", join(temporary, `part-${index}.${extension}`)]);
          const chains: string[] = []; let current = "[0:v]";
          for (let index = 1; index < plan.length; index++) {
            const segment = plan[index]; const label = `[v${index}]`;
            if (segment.transitionFrames > 0) chains.push(`${current}[${index}:v]xfade=transition=fade:duration=${(segment.transitionFrames / edit.fps).toFixed(6)}:offset=${(segment.offset / edit.fps).toFixed(6)}${label}`);
            else chains.push(`${current}[${index}:v]concat=n=2:v=1:a=0${label}`);
            current = label;
          }
          await runFfmpeg(["-y", "-v", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", current, "-an", ...videoEncoderArgs(format, crf, preset), ...(format === "mp4" ? ["-movflags", "+faststart"] : []), joined], controller.signal);
        } else {
          const playlist = join(temporary, "parts.txt");
          await writeFile(playlist, parts.join("\n"));
          await runFfmpeg(["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", playlist, "-c", "copy", ...(format === "mp4" ? ["-movflags", "+faststart"] : []), joined], controller.signal);
        }
        await this.finishVideo(edit, temporary, joined, output, frameCount, plan, { format, crf, preset }, controller.signal);
        const decoded = await runFfmpeg(["-v", "error", "-i", output, "-map", "0:v:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats"], controller.signal);
        const actualCount = Number([...decoded.stdout.matchAll(/^frame=(\d+)/gm)].pop()?.[1]);
        const lastFrameTime = Number([...decoded.stdout.matchAll(/^out_time_us=(\d+)/gm)].pop()?.[1]) / 1000000;
        // 进度时间停在最后一帧起始点，补上一帧才是完整时长；帧数已精确相等，时长只拦截帧率错误。
        const duration = actualCount > 0 ? lastFrameTime + 1 / edit.fps : 0;
        if (actualCount !== frameCount || !Number.isFinite(duration) || Math.abs(duration - frameCount / edit.fps) > Math.max(0.05, 1.5 / edit.fps)) throw new Error("剪辑影片解码帧数或时长校验失败");
        // 多画幅版本从主成片等比缩放补边得到，全部生成完成后再统一发布，失败时不留下半套成品。
        const variantOutputs: Array<{ size: string; temporary: string; final: string }> = [];
        for (const variant of variants) {
          controller.signal.throwIfAborted();
          const [variantWidth, variantHeight] = variant.split("x");
          const name = `edited-${variant}.${extension}`;
          const file = join(temporary, name);
          await runFfmpeg(["-y", "-v", "error", "-i", output,
            "-vf", `scale=${variantWidth}:${variantHeight}:force_original_aspect_ratio=decrease,pad=${variantWidth}:${variantHeight}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`,
            ...videoEncoderArgs(format, crf, preset), "-c:a", "copy", ...(format === "mp4" ? ["-movflags", "+faststart"] : []), file], controller.signal);
          variantOutputs.push({ size: variant, temporary: file, final: join(this.directory(id), name) });
        }
        controller.signal.throwIfAborted();
        // 替换后即视为本次交付完成，取消请求不再将成功文件误标成旧版本。
        await publishRename(output, join(this.directory(id), `edited.${extension}`));
        for (const variant of variantOutputs) await publishRename(variant.temporary, variant.final);
        edit.video = { frameCount, fps: edit.fps, duration, format, crf }; edit.exportedRevision = edit.revision;
        if (variantOutputs.length) edit.exportedVariants = variantOutputs.map((item) => item.size); else delete edit.exportedVariants;
        edit.status = "complete";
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

  // 根据画质/补帧设置选择帧率转换滤镜：补帧支持帧混合与光流运动补偿两种方向。
  private interpolationFilter(mode: AnimeClip["interpolate"], fps: number) {
    if (mode === "blend") return `minterpolate=fps=${fps}:mi_mode=blend`;
    if (mode === "motion") return `minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`;
    return `fps=${fps}:start_time=0:round=up`;
  }

  // 片段调色使用 eq 滤镜，参数均为校验过的有界数值。
  private colorFilter(color: AnimeClip["color"]) {
    if (!color) return "";
    const parts: string[] = [];
    if (color.brightness !== undefined) parts.push(`brightness=${color.brightness.toFixed(3)}`);
    if (color.contrast !== undefined) parts.push(`contrast=${color.contrast.toFixed(3)}`);
    if (color.saturation !== undefined) parts.push(`saturation=${color.saturation.toFixed(3)}`);
    return parts.length ? `,eq=${parts.join(":")}` : "";
  }

  // 把关键帧线性插值成 zoompan 表达式，支持缩放与中心点平移连续变化。
  private keyframeExpression(keyframes: AnimeClipKeyframe[], key: "scale" | "x" | "y", frames: number, fps: number) {
    const lastFrame = Math.max(0, frames - 1);
    const points: Array<{ frame: number; value: number }> = [];
    for (const keyframe of keyframes) {
      const frame = Math.min(lastFrame, Math.max(0, Math.round(keyframe.time * fps)));
      if (points.length && points[points.length - 1].frame === frame) points[points.length - 1] = { frame, value: keyframe[key] };
      else points.push({ frame, value: keyframe[key] });
    }
    if (!points.length) return "1";
    if (points[0].frame > 0) points.unshift({ frame: 0, value: points[0].value });
    if (points[points.length - 1].frame < lastFrame) points.push({ frame: lastFrame, value: points[points.length - 1].value });
    if (lastFrame === 0) return String(points[points.length - 1].value);
    let expression = String(points[points.length - 1].value);
    for (let index = points.length - 2; index >= 0; index--) {
      const start = points[index]; const end = points[index + 1];
      if (end.frame <= start.frame) continue;
      const slope = (end.value - start.value) / (end.frame - start.frame);
      expression = `if(lt(on,${end.frame}),${start.value.toFixed(5)}+${slope.toFixed(6)}*(on-${start.frame}),${expression})`;
    }
    return expression;
  }

  // 镜头运动优先使用关键帧曲线，否则按预设做推近、拉远或平移。
  private motionFilter(motion: AnimeMotion | undefined, frames: number, fps: number, width: string, height: string, keyframes?: AnimeClipKeyframe[]) {
    if (keyframes?.length) {
      const scale = this.keyframeExpression(keyframes, "scale", frames, fps);
      const x = this.keyframeExpression(keyframes, "x", frames, fps);
      const y = this.keyframeExpression(keyframes, "y", frames, fps);
      return `,zoompan=z='${scale}':x='(iw-iw/zoom)*(${x})':y='(ih-ih/zoom)*(${y})':d=1:s=${width}x${height}:fps=${fps}`;
    }
    if (!motion) return "";
    const span = Math.max(1, frames - 1);
    const zoom = motion === "zoomIn" ? `1+0.15*on/${span}` : motion === "zoomOut" ? `1.15-0.15*on/${span}` : "1.12";
    const x = motion === "panRight" ? `(iw-iw/zoom)*on/${span}` : motion === "panLeft" ? `(iw-iw/zoom)*(1-on/${span})` : "iw/2-(iw/zoom/2)";
    const y = motion === "zoomIn" || motion === "zoomOut" ? "ih/2-(ih/zoom/2)" : "(ih-ih/zoom)/2";
    return `,zoompan=z='${zoom}':x='${x}':y='${y}':d=1:s=${width}x${height}:fps=${fps}`;
  }

  // 为每条字幕按所选字体查找系统字体并复制到渲染目录，找不到时回退默认中文字体。
  private async subtitleFontResolver(directory: string) {
    const windir = process.env.WINDIR || "C:\\Windows";
    const candidates: Record<AnimeSubtitleFont, string[]> = {
      hei: process.platform === "win32" ? [join(windir, "Fonts", "msyh.ttc"), join(windir, "Fonts", "simhei.ttf")] : ["/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/System/Library/Fonts/PingFang.ttc"],
      song: process.platform === "win32" ? [join(windir, "Fonts", "simsun.ttc")] : ["/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc", "/System/Library/Fonts/Songti.ttc"],
      kai: process.platform === "win32" ? [join(windir, "Fonts", "simkai.ttf")] : ["/usr/share/fonts/truetype/arphic/ukai.ttc", "/System/Library/Fonts/Kaiti.ttc"],
    };
    const fallback = process.env.ANIME_SUBTITLE_FONT_FILE || (process.platform === "win32" ? join(windir, "Fonts", "msyh.ttc") : "");
    const resolved = new Map<AnimeSubtitleFont, string | undefined>();
    const exists = (path: string) => access(path).then(() => true, () => false);
    return async (font: AnimeSubtitleFont | undefined) => {
      const key: AnimeSubtitleFont = font && animeSubtitleFonts.includes(font) ? font : "hei";
      if (resolved.has(key)) return resolved.get(key);
      let source = "";
      for (const candidate of [...candidates[key], ...(fallback ? [fallback] : [])]) { if (candidate && await exists(candidate)) { source = candidate; break; } }
      if (!source) { resolved.set(key, undefined); return undefined; }
      const name = `subtitle-font-${key}.ttf`;
      if (!(await exists(join(directory, name)))) await copyFile(source, join(directory, name)).catch(() => undefined);
      const result = (await exists(join(directory, name))) ? name : undefined;
      resolved.set(key, result);
      return result;
    };
  }

  // 原声随源帧裁剪变速，配乐独立裁剪/循环/淡化，字幕文本文件不参与滤镜语法解析；转场后的偏移按时间线起点对齐。
  private async finishVideo(edit: AnimeEdit, directory: string, joined: string, output: string, frameCount: number, plan: ReturnType<typeof clipTimeline>["plan"], encode: { format: AnimeEditFormat; crf: number; preset: AnimeEditPreset }, signal: AbortSignal) {
    const { format, crf, preset } = encode;
    const inputs: string[] = ["-i", joined]; const filters: string[] = []; const voice: string[] = []; const music: string[] = [];
    let inputIndex = 1;
    for (const segment of plan) {
      const clip = segment.clip;
      const duration = segment.length / edit.fps;
      const offset = segment.offset / edit.fps;
      if (clip.mediaId && (clip.volume ?? 1) > 0 && (await this.media.get(clip.mediaId)).hasAudio) {
        inputs.push("-i", await this.media.file(clip.mediaId));
        const tempo = clip.speed < 0.5 ? "atempo=0.5,atempo=0.5" : clip.speed > 2 ? `atempo=2,atempo=${clip.speed / 2}` : `atempo=${clip.speed}`;
        const label = `a${voice.length}`;
        const noise = clip.noiseReduction ? ",afftdn=nf=-25" : "";
        const audioFades = `${clip.audioFadeIn ? `,afade=t=in:st=0:d=${clip.audioFadeIn}` : ""}${clip.audioFadeOut ? `,afade=t=out:st=${Math.max(0, duration - clip.audioFadeOut).toFixed(3)}:d=${clip.audioFadeOut}` : ""}`;
        // 变速前补足处理缓存，避免单帧原声被 atempo 吞空；之后再按该片段的输出时长裁切。
        filters.push(`[${inputIndex++}:a:0]atrim=start=${(clip.startFrame - 1) / clip.sourceFps}:end=${clip.endFrame / clip.sourceFps},asetpts=PTS-STARTPTS,apad=pad_dur=1,${tempo},aresample=48000,aformat=channel_layouts=stereo${noise},volume=${clip.volume ?? 1}${audioFades},atrim=duration=${duration},adelay=${Math.round(offset * 48000)}S:all=1[${label}]`);
        voice.push(`[${label}]`);
      }
    }
    let audioTrackIndex = 0;
    for (const track of edit.audio || []) {
      if (!track.volume) continue;
      inputs.push("-i", await this.media.file(track.mediaId)); const label = `b${audioTrackIndex++}`;
      const loop = track.loop ? `,aloop=loop=-1:size=${Math.max(1, Math.round((track.sourceEnd - track.sourceStart) * 48000))}` : "";
      const fadeIn = track.fadeIn ? `,afade=t=in:st=0:d=${track.fadeIn}` : ""; const fadeOut = track.fadeOut ? `,afade=t=out:st=${track.duration - track.fadeOut}:d=${track.fadeOut}` : "";
      filters.push(`[${inputIndex++}:a:0]aresample=48000,aformat=channel_layouts=stereo,atrim=start=${track.sourceStart}:end=${track.sourceEnd},asetpts=PTS-STARTPTS${loop},atrim=duration=${track.duration},volume=${track.volume}${fadeIn}${fadeOut},adelay=${Math.round(track.startTime * 48000)}S:all=1[${label}]`);
      // 配音轨并入人声侧链，配乐轨单独走配乐混音，开启闪避时由原声和配音压低配乐。
      if (track.role === "voice") voice.push(`[${label}]`); else music.push(`[${label}]`);
    }
    const subtitles = [...(edit.subtitles || [])].sort((a, b) => (a.track ?? 0) - (b.track ?? 0) || a.startTime - b.startTime);
    const hasAudio = voice.length > 0 || music.length > 0;
    if (!hasAudio && !subtitles.length) { await rename(joined, output); return; }
    if (hasAudio) {
      // 响度标准化在限幅后统一到 -16 LUFS；开启闪避时用原声压低配乐后再与原声混合。
      const finishAudio = `alimiter=limit=0.95:level=false:latency=true,apad,atrim=duration=${frameCount / edit.fps}${edit.normalizeAudio ? ",loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" : ""}`;
      if (edit.ducking && voice.length && music.length) {
        // 同一滤镜标签只能被消费一次，原声混音后拆分一路作为侧链控制配乐音量。
        filters.push(`${voice.join("")}amix=inputs=${voice.length}:duration=longest:dropout_transition=0:normalize=0[voice-mix]`);
        filters.push(`${music.join("")}amix=inputs=${music.length}:duration=longest:dropout_transition=0:normalize=0[music-mix]`);
        filters.push(`[voice-mix]asplit=2[voice-main][voice-key]`);
        filters.push(`[music-mix][voice-key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[ducked]`);
        filters.push(`[ducked][voice-main]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,${finishAudio}[audio]`);
      } else {
        const sounds = [...voice, ...music];
        filters.push(`${sounds.join("")}amix=inputs=${sounds.length}:duration=longest:dropout_transition=0:normalize=0,${finishAudio}[audio]`);
      }
    }
    if (subtitles.length) {
      const resolveFont = await this.subtitleFontResolver(directory);
      const height = Number(edit.size.split("x")[1]); const effects: string[] = [];
      for (const [index, caption] of subtitles.entries()) {
        await writeFile(join(directory, `caption-${index}.txt`), caption.text);
        const y = caption.template === "title" ? "h*0.16-text_h" : caption.template === "lower-third" ? "h*0.82-text_h"
          : caption.position === "top" ? "h*0.1" : caption.position === "center" ? "(h-text_h)/2" : "h*0.9-text_h";
        const x = caption.template === "lower-third" ? "w*0.06" : "(w-text_w)/2";
        // 描边与粗体都通过加厚字形边缘实现，关闭描边时粗体使用文字同色边缘，不改变文本内容。
        const outline = caption.outline !== false;
        const outlineWidth = outline ? Math.max(1, height / 500) : 0;
        const boldWidth = caption.fontWeight === "bold" ? Math.max(1, Math.round(height / 400)) : 0;
        const borderWidth = outlineWidth + boldWidth;
        const border = borderWidth > 0 ? `:borderw=${borderWidth}:bordercolor=${outline ? "black" : caption.color}` : "";
        const fontName = await resolveFont(caption.font);
        effects.push(`drawtext=${fontName ? `fontfile=${fontName}:` : ""}textfile=caption-${index}.txt:expansion=none:fontsize=${height * caption.fontSize / 100}:fontcolor=${caption.color}${border}:x=${x}:y=${y}:line_spacing=${height * caption.fontSize / 500}${caption.background ? ":box=1:boxcolor=black@0.6:boxborderw=8" : ""}:enable='gte(t,${caption.startTime})*lt(t,${caption.endTime})'`);
      }
      filters.push(`[0:v:0]${effects.join(",")}[video]`);
    }
    const graph = join(directory, "composition.txt"); await writeFile(graph, filters.join(";\n"));
    const audioArgs = hasAudio ? ["-map", "[audio]", "-c:a", format === "webm" ? "libopus" : "aac", "-b:a", format === "webm" ? "160k" : "192k", "-ar", "48000"] : ["-an"];
    const videoArgs = subtitles.length ? ["-map", "[video]", ...videoEncoderArgs(format, crf, preset)] : ["-map", "0:v:0", "-c:v", "copy"];
    await runFfmpeg(["-y", "-v", "error", ...inputs, "-filter_complex_script", graph, ...videoArgs, ...audioArgs, "-t", String(frameCount / edit.fps), ...(format === "mp4" ? ["-movflags", "+faststart"] : []), output], signal, directory);
  }

  // 取消时等待编码进程和快照清理结束，避免下一次导出并发写文件。
  async cancel(id: string) {
    await this.get(id); const run = this.runs.get(id);
    if (run) { run.controller.abort(); await run.promise; }
    return this.get(id);
  }

  // 测试按实际任务完成信号等待，不以固定延时推断结果。
  async waitForIdle(id: string) { await this.runs.get(id)?.promise; }

  // 下载上次成功成品，草稿修改不会删除旧成品；按导出格式选择实际文件。
  async videoFile(id: string) {
    const edit = await this.get(id);
    if (!edit.video || !edit.exportedRevision) throw new NotFoundException("该剪辑尚无成功导出的影片");
    return join(this.directory(id), `edited.${edit.video.format === "webm" ? "webm" : "mp4"}`);
  }

  // 返回最近一次导出生成的额外画幅文件，仅允许已导出且配置过的尺寸。
  async videoVariantFile(id: string, size: string) {
    const edit = await this.get(id);
    if (!edit.video || !edit.exportedRevision) throw new NotFoundException("该剪辑尚无成功导出的影片");
    if (!animeSizes.includes(size) || !edit.exportedVariants?.includes(size)) throw new NotFoundException("该画幅尚未导出");
    return join(this.directory(id), `edited-${size}.${edit.video.format === "webm" ? "webm" : "mp4"}`);
  }
}
