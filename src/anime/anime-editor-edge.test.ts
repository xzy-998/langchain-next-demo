import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import { createHash, randomUUID } from "node:crypto";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import type { AnimeEdit } from "./anime-edit.types";

// 测试与后端共用 FFmpeg 回退链：环境变量、项目内 ffmpeg-static、系统 PATH。
function ffmpegBinary() { return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg"; }

// 服务层统一把参数错误映射为 Nest HTTP 异常，这里同时核对状态码与提示信息。
type HttpErrorLike = { getStatus?: () => number; status?: number; message?: string };
async function expectHttp(fn: () => Promise<unknown>, status: number, pattern?: RegExp) {
  await assert.rejects(fn, (error: unknown) => {
    const candidate = error as HttpErrorLike;
    const actual = typeof candidate.getStatus === "function" ? candidate.getStatus() : candidate.status;
    assert.equal(actual, status, `期望 HTTP ${status}，实际 ${actual}：${candidate.message || String(error)}`);
    if (pattern) assert.match(candidate.message || "", pattern);
    return true;
  });
}

async function ffmpegBinaryOutput(args: string[], maxBuffer = 32 * 1024 * 1024): Promise<Buffer> {
  const result = await promisify(execFile)(ffmpegBinary(), args, { encoding: "buffer", maxBuffer, windowsHide: true }) as unknown as { stdout: Buffer };
  return result.stdout;
}
async function ffmpegText(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return await promisify(execFile)(ffmpegBinary(), args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, windowsHide: true }) as unknown as { stdout: string; stderr: string };
}

// 用 FFmpeg 生成纯色或测试图案 PNG 作为工坊原画夹具。
async function solidPng(color: string, size = "1024x1024"): Promise<Buffer> {
  return ffmpegBinaryOutput(["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], 16 * 1024 * 1024);
}
async function patternPng(size = "1024x1024"): Promise<Buffer> {
  return ffmpegBinaryOutput(["-v", "error", "-f", "lavfi", "-i", `testsrc2=size=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], 16 * 1024 * 1024);
}

// 写入带已完成原画的来源片段；写完后须重新构造 AnimeService 以加载磁盘状态。
async function seedProject(root: string, service: AnimeService, colors: string[], options: { fps?: number; size?: string; status?: "complete" | "partial"; pattern?: boolean } = {}) {
  const size = options.size || "1024x1024";
  const source = await service.importStoryboard({
    title: "夹具片段", prompt: "夹具画面", style: "纯色", frameCount: colors.length, fps: options.fps ?? 2, size, consistency: "固定机位",
    frames: colors.map((_, index) => ({ index: index + 1, prompt: `第 ${index + 1} 帧` })),
  });
  const pattern = options.pattern ? await patternPng(size) : undefined;
  for (const [index, color] of colors.entries()) {
    const bytes = pattern ?? await solidPng(color, size);
    await writeFile(join(root, source.id, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`), bytes);
  }
  const completedFrames = options.status === "partial" ? Math.max(0, colors.length - 1) : colors.length;
  await writeFile(join(root, source.id, "project.json"), JSON.stringify({ ...source, completedFrames, status: options.status === "partial" ? "paused" : "complete" }));
  return { id: source.id, frameCount: colors.length, size, fps: options.fps ?? 2 };
}

// 生成本地有声视频并通过 AnimeMediaService 归一化导入。
async function importTestVideo(media: AnimeMediaService, root: string, seconds: number) {
  const path = join(root, `fixture-video-${randomUUID()}.mp4`);
  const args = ["-v", "error", "-f", "lavfi", "-i", `color=c=black:s=320x240:r=12:d=${seconds}`, "-f", "lavfi", "-i", `sine=frequency=330:duration=${seconds}`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path];
  await promisify(execFile)(ffmpegBinary(), args, { windowsHide: true });
  return media.importFile("video", { path }, "夹具视频.mp4");
}
async function importTestAudio(media: AnimeMediaService, root: string, seconds: number) {
  const path = join(root, `fixture-audio-${randomUUID()}.wav`);
  await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `sine=frequency=220:duration=${seconds}`, path], { windowsHide: true });
  return media.importFile("audio", { path }, "夹具配乐.wav");
}

// 读取实际磁盘成品的流信息、解码帧数、采样帧与音频样本。
async function probeStreams(file: string) {
  return (await ffmpegText(["-hide_banner", "-i", file, "-f", "null", "-"])).stderr;
}
async function countDecodedFrames(file: string) {
  const { stdout } = await ffmpegText(["-v", "error", "-i", file, "-map", "0:v:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats"]);
  const matches = [...stdout.matchAll(/^frame=(\d+)/gm)];
  assert.ok(matches.length > 0, "FFmpeg 未输出可解析的解码帧数");
  return Number(matches[matches.length - 1][1]);
}
async function decodeFrames(file: string, width: number, height: number): Promise<Buffer> {
  return ffmpegBinaryOutput(["-v", "error", "-i", file, "-vf", `scale=${width}:${height}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], width * height * 3 * 512 + 4096);
}
function splitFrames(buffer: Buffer, frameSize: number) {
  const frames: Buffer[] = [];
  for (let offset = 0; offset < buffer.length; offset += frameSize) frames.push(buffer.subarray(offset, offset + frameSize));
  return frames;
}
async function decodeAudioPcm(file: string): Promise<Buffer> {
  return ffmpegBinaryOutput(["-v", "error", "-i", file, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], 8 * 1024 * 1024);
}
function hasAudioSignal(pcm: Buffer) {
  for (let index = 0; index + 1 < pcm.length; index += 2) if (Math.abs(pcm.readInt16LE(index)) > 10) return true;
  return false;
}
async function regionRgb(file: string, crop: string): Promise<Buffer> {
  return ffmpegBinaryOutput(["-v", "error", "-i", file, "-vf", `${crop},scale=1:1:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], 64 * 1024);
}
function meanBrightness(frame: Buffer, index: number) {
  const offset = index * 3;
  return (frame[offset] + frame[offset + 1] + frame[offset + 2]) / 3;
}
function meanAbsoluteDifference(left: Buffer, right: Buffer) {
  assert.equal(left.length, right.length, "比较的两帧尺寸应一致");
  let total = 0;
  for (let index = 0; index < left.length; index++) total += Math.abs(left[index] - right[index]);
  return total / left.length;
}

function draftPayload(edit: AnimeEdit) {
  return {
    title: edit.title, fps: edit.fps, size: edit.size, clips: edit.clips, audio: edit.audio || [], subtitles: edit.subtitles || [],
    ...(edit.crf !== undefined ? { crf: edit.crf } : {}), ...(edit.preset !== undefined ? { preset: edit.preset } : {}), ...(edit.format !== undefined ? { format: edit.format } : {}),
    ...(edit.normalizeAudio !== undefined ? { normalizeAudio: edit.normalizeAudio } : {}), ...(edit.ducking !== undefined ? { ducking: edit.ducking } : {}),
  };
}

// validate 基础字段、片段来源、裁剪变速、淡变转场、镜头运动与导出设置逐项边界。
test("剪辑草稿 validate：基础字段、片段来源、裁剪变速、淡变转场与运动边界", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-validate-"));
  try {
    const seeder = new AnimeService(root);
    const projectA = await seedProject(root, seeder, ["red", "green", "blue", "yellow"], { fps: 2 });
    const projectB = await seedProject(root, seeder, ["blue", "white"], { fps: 4 });
    const partial = await seedProject(root, seeder, ["red", "green", "blue"], { fps: 2, status: "partial" });
    const anime = new AnimeService(root);
    const media = new AnimeMediaService(root);
    const video = await importTestVideo(media, root, 1);
    const sound = await importTestAudio(media, root, 2);
    assert.equal(video.fps, 30); assert.equal(video.frameCount, 30); assert.equal(video.hasAudio, true);
    assert.equal(sound.kind, "audio");
    const edits = new AnimeEditService(anime, media, root);
    const baseClip = { id: "clip-a", projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 4, speed: 1 };
    const draft = (overrides: Record<string, unknown> = {}) => ({ title: "边界校验", fps: 2, size: "1024x1024", clips: [baseClip], ...overrides });
    const invalid = (input: unknown, pattern?: RegExp) => expectHttp(() => edits.create(input), 400, pattern);

    // 标题：空、纯空白、超长、前后空格清理。
    for (const input of [null, undefined, "text", {}, draft({ title: "" }), draft({ title: "   " }), draft({ title: "\n\t " }), draft({ title: "题".repeat(201) })]) await invalid(input, /标题/);
    const trimmed = await edits.create(draft({ title: "  前后空格  " }));
    assert.equal(trimmed.title, "前后空格");
    const longTitle = await edits.create(draft({ title: "题".repeat(200) }));
    assert.equal(longTitle.title.length, 200);

    // fps 1–240 整数边界。
    for (const fps of [0, 241, 1.5, "2", NaN]) await invalid(draft({ fps }), /fps/);
    assert.equal((await edits.create(draft({ fps: 1 }))).fps, 1);
    assert.equal((await edits.create(draft({ fps: 240 }))).fps, 240);

    // 画幅仅支持 animeSizes 列表。
    for (const size of ["1920x1080", "1024X1024", "", null]) await invalid(draft({ size }), /画幅/);
    for (const size of ["1536x864", "864x1536", "1024x1024", "1536x1024"]) assert.equal((await edits.create(draft({ size }))).size, size);

    // 片段数量：102 个拒绝，100 个为合法上限；空时间线允许保存但导出拒绝。
    for (const clips of ["not-array", null, {}]) await invalid(draft({ clips }), /片段/);
    const tooManyClips = Array.from({ length: 101 }, (_, index) => ({ id: `c${index}`, projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }));
    await invalid(draft({ clips: tooManyClips }), /100/);
    const maxClips = Array.from({ length: 100 }, (_, index) => ({ id: `c${index}`, projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }));
    assert.equal((await edits.create(draft({ clips: maxClips }))).clips.length, 100);
    const empty = await edits.create(draft({ clips: [] }));
    assert.deepEqual(empty.clips, []);
    await expectHttp(() => edits.exportVideo(empty.id, empty.revision), 400, /加入时间线/);

    // 片段编号格式与唯一性。
    await invalid(draft({ clips: [null] }), /片段来源/);
    for (const id of ["", "bad id", "片段", "x".repeat(65)]) await invalid(draft({ clips: [{ ...baseClip, id }] }), /片段来源/);
    await invalid(draft({ clips: [baseClip, { ...baseClip }] }), /片段来源/);

    // 来源必须且只能指定 projectId 或 mediaId 之一；源不存在返回 404。
    const { projectId: _removedProject, ...withoutProject } = baseClip;
    await invalid(draft({ clips: [{ ...withoutProject }] }), /片段来源/);
    await invalid(draft({ clips: [{ ...baseClip, mediaId: video.id }] }), /片段来源/);
    await expectHttp(() => edits.create(draft({ clips: [{ ...baseClip, projectId: "00000000-0000-4000-8000-000000000000" }] })), 404, /任务不存在/);
    await expectHttp(() => edits.create(draft({ clips: [{ ...baseClip, projectId: "../../private" }] })), 404, /任务不存在/);
    await expectHttp(() => edits.create(draft({ clips: [{ ...withoutProject, mediaId: "00000000-0000-4000-8000-000000000000" }] })), 404, /素材不存在/);
    await expectHttp(() => edits.create(draft({ clips: [{ ...withoutProject, mediaId: "../../private" }] })), 404, /素材不存在/);

    // 原画片段：源帧率范围、裁剪越界/颠倒/非整数、未完成工程。
    for (const sourceFps of [0, 241, 1.5, "2"]) await invalid(draft({ clips: [{ ...baseClip, sourceFps }] }), /片段来源/);
    for (const clip of [{ startFrame: 0 }, { endFrame: 0 }, { startFrame: 3, endFrame: 2 }, { startFrame: 1.5 }, { endFrame: 2.5 }, { endFrame: 5 }]) {
      await invalid(draft({ clips: [{ ...baseClip, ...clip }] }), /片段来源|裁剪超出/);
    }
    await invalid(draft({ clips: [{ id: "partial", projectId: partial.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 }] }), /素材原画尚未完成/);
    const projectBClip = await edits.create(draft({ clips: [{ id: "pb", projectId: projectB.id, sourceFps: 4, startFrame: 1, endFrame: 2, speed: 1 }] }));
    assert.equal(projectBClip.clips[0].projectId, projectB.id);

    // 本地视频片段：源帧率必须与归一化帧率一致，裁剪不能超过实际帧数。
    const mediaClip = (extra: Record<string, unknown> = {}) => ({ id: "media-a", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 30, speed: 1, ...extra });
    const mediaDraft = await edits.create(draft({ clips: [mediaClip()] }));
    assert.equal(mediaDraft.clips[0].mediaId, video.id);
    await invalid(draft({ clips: [mediaClip({ sourceFps: 12 })] }), /视频来源/);
    await invalid(draft({ clips: [mediaClip({ endFrame: 31 })] }), /视频来源/);
    await invalid(draft({ clips: [mediaClip({ startFrame: 0 })] }), /片段来源/);
    await invalid(draft({ clips: [mediaClip({ mediaId: sound.id, sourceFps: 30, endFrame: 2 })] }), /视频来源/);

    // 速度仅支持固定倍率列表；音量限定 0–1，0 会保留而不是被清理。
    for (const speed of [0, 5, 1.25, "1", NaN]) await invalid(draft({ clips: [{ ...baseClip, speed }] }), /速度/);
    for (const speed of [0.25, 0.5, 1, 1.5, 2, 3, 4]) assert.equal((await edits.create(draft({ clips: [{ ...baseClip, speed }] }))).clips[0].speed, speed);
    for (const volume of [-0.01, 1.01, NaN, Infinity, "0.5", null]) await invalid(draft({ clips: [{ ...baseClip, volume }] }), /音量/);
    const muted = await edits.create(draft({ clips: [{ ...baseClip, volume: 0 }] }));
    assert.equal(muted.clips[0].volume, 0); assert.equal("volume" in muted.clips[0], true);
    const fullVoice = await edits.create(draft({ clips: [{ ...baseClip, volume: 1 }] }));
    assert.equal(fullVoice.clips[0].volume, 1);

    // 淡入淡出：0–2 秒且不能超过该片段输出时长；0 被清理。
    const singleFrame = { id: "single", projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 };
    const halfSecond = await edits.create(draft({ clips: [{ ...singleFrame, fadeIn: 0.5, fadeOut: 0.5 }] }));
    assert.equal(halfSecond.clips[0].fadeIn, 0.5); assert.equal(halfSecond.clips[0].fadeOut, 0.5);
    for (const fade of [{ fadeIn: 0.51 }, { fadeOut: 0.51 }, { fadeIn: -0.01 }, { fadeIn: NaN }, { fadeIn: Infinity }, { fadeOut: 2.1 }]) {
      await invalid(draft({ clips: [{ ...singleFrame, ...fade }] }), /淡入淡出/);
    }
    const twoSecondClip = await edits.create(draft({ clips: [{ ...baseClip, fadeIn: 2, fadeOut: 2 }] }));
    assert.equal(twoSecondClip.clips[0].fadeIn, 2); assert.equal(twoSecondClip.clips[0].fadeOut, 2);
    const cleanedClip = await edits.create(draft({ clips: [{ ...baseClip, fadeIn: 0, fadeOut: 0, transition: 0 }] }));
    assert.equal("fadeIn" in cleanedClip.clips[0], false);
    assert.equal("fadeOut" in cleanedClip.clips[0], false);
    assert.equal("transition" in cleanedClip.clips[0], false);

    // 转场：首段禁止、范围 0–2 秒、按输出帧率量化为至少 1 帧、不超过相邻较短段一半。
    await invalid(draft({ clips: [{ ...baseClip, transition: 0.5 }] }), /首段/);
    await invalid(draft({ clips: [{ ...baseClip, transition: 2 }] }), /首段/);
    await invalid(draft({ clips: [{ ...baseClip, transition: -0.5 }] }), /转场须为/);
    for (const transition of [-0.1, 2.1, NaN, Infinity, "0.5"]) {
      await invalid(draft({ clips: [baseClip, { ...baseClip, id: "clip-b", transition }] }), /转场须为/);
    }
    await invalid(draft({ clips: [baseClip, { ...baseClip, id: "clip-b", transition: 0.2 }] }), /转场须为/);
    const fractionalTransition = await edits.create(draft({ clips: [baseClip, { ...baseClip, id: "clip-b", transition: 0.25 }] }));
    assert.equal(fractionalTransition.clips[1].transition, 0.25);
    const longClip = (id: string, extra: Record<string, unknown> = {}) => ({ id, projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 4, speed: 0.5, ...extra });
    const twoSecondTransition = await edits.create(draft({ clips: [longClip("long-a"), longClip("long-b", { transition: 2 })] }));
    assert.equal(twoSecondTransition.clips[1].transition, 2);
    const shortClip = { id: "short", projectId: projectA.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 };
    const edgeTransition = await edits.create(draft({ clips: [baseClip, { ...shortClip, transition: 0.5 }] }));
    assert.equal(edgeTransition.clips[1].transition, 0.5);
    await invalid(draft({ clips: [baseClip, { ...shortClip, transition: 0.75 }] }), /转场须为/);
    await invalid(draft({ clips: [baseClip, { ...baseClip, id: "clip-b", transition: 1.25 }] }), /转场须为/);

    // 镜头运动只接受四种枚举。
    for (const motion of ["spin", "zoom", "", null, 1]) await invalid(draft({ clips: [{ ...baseClip, motion }] }), /镜头运动|片段来源/);
    for (const motion of ["zoomIn", "zoomOut", "panLeft", "panRight"]) {
      const created = await edits.create(draft({ clips: [{ ...baseClip, motion }] }));
      assert.equal(created.clips[0].motion, motion);
    }

    // 导出设置：format / crf / preset / 布尔开关严格校验并清理默认值。
    for (const format of ["gif", "mkv", "", null, 1]) await invalid(draft({ format }), /格式/);
    for (const format of ["mp4", "webm"]) assert.equal((await edits.create(draft({ format }))).format, format);
    for (const crf of [13, 31, 14.5, "18", null, NaN, Infinity]) await invalid(draft({ crf }), /画质/);
    for (const crf of [14, 16, 18, 24, 30]) assert.equal((await edits.create(draft({ crf }))).crf, crf);
    for (const preset of ["ultrafast", "turbo", "", null, 1]) await invalid(draft({ preset }), /编码速度/);
    for (const preset of ["veryfast", "fast", "medium", "slow"]) assert.equal((await edits.create(draft({ preset }))).preset, preset);
    for (const key of ["normalizeAudio", "ducking"] as const) {
      for (const value of ["true", 1, 0, null]) await invalid(draft({ [key]: value }), /音频处理/);
      const enabled = await edits.create(draft({ [key]: true }));
      assert.equal(enabled[key], true);
      const disabled = await edits.create(draft({ [key]: false }));
      assert.equal(key in disabled, false, `${key}=false 应被清理`);
    }
    const plain = await edits.create(draft());
    assert.deepEqual(plain.audio, []); assert.deepEqual(plain.subtitles, []);
    for (const key of ["format", "crf", "preset", "normalizeAudio", "ducking"]) assert.equal(key in plain, false, `缺省字段 ${key} 不应写入草稿`);
    for (const key of ["volume", "fadeIn", "fadeOut", "transition", "motion"]) assert.equal(key in plain.clips[0], false, `片段缺省字段 ${key} 不应写入草稿`);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// validate 配乐轨道：数量上限、素材类型、时间范围、循环规则、音量与淡入淡出。
test("剪辑草稿 validate：配乐时间范围、循环音量与素材类型边界", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-audio-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["red", "green", "blue", "yellow"], { fps: 2 });
    const anime = new AnimeService(root);
    const media = new AnimeMediaService(root);
    const video = await importTestVideo(media, root, 1);
    const sound = await importTestAudio(media, root, 2);
    assert.ok(sound.duration > 1.9 && sound.duration <= 2.1, `配乐时长应约 2 秒，实际 ${sound.duration}`);
    const edits = new AnimeEditService(anime, media, root);
    const baseClip = { id: "clip-a", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 4, speed: 1 };
    // 影片时长 4 帧 / 2 fps = 2 秒。
    const track = (extra: Record<string, unknown> = {}) => ({
      id: "music-1", mediaId: sound.id, startTime: 0.5, sourceStart: 0, sourceEnd: 1, duration: 1, volume: 0.5, loop: false, fadeIn: 0.1, fadeOut: 0.1, ...extra,
    });
    const draft = (audio: unknown) => ({ title: "配乐校验", fps: 2, size: "1024x1024", clips: [baseClip], audio });
    const invalid = (audio: unknown, pattern?: RegExp) => expectHttp(() => edits.create(draft(audio)), 400, pattern);

    const base = await edits.create(draft([track()]));
    assert.equal(base.audio?.length, 1);
    assert.deepEqual(base.audio?.[0], { id: "music-1", mediaId: sound.id, startTime: 0.5, sourceStart: 0, sourceEnd: 1, duration: 1, volume: 0.5, loop: false, fadeIn: 0.1, fadeOut: 0.1 });

    for (const audio of [{}, "x"]) await invalid(audio, /最多添加/);
    const sixteen = Array.from({ length: 16 }, (_, index) => track({ id: `m${index}`, startTime: 0, duration: 0.5, sourceEnd: 0.5, fadeIn: 0, fadeOut: 0 }));
    assert.equal((await edits.create(draft(sixteen))).audio?.length, 16);
    await invalid([...sixteen, track({ id: "m16", startTime: 0, duration: 0.5, sourceEnd: 0.5, fadeIn: 0, fadeOut: 0 })], /最多添加/);

    await invalid([null], /配乐时间/);
    for (const id of ["", "music 1", "m".repeat(65)]) await invalid([track({ id })], /配乐时间/);
    await invalid([track(), track()], /配乐时间/);
    await invalid([track({ id: "clip-a" })], /配乐时间/);
    await invalid([track({ mediaId: 123 })], /配乐时间/);
    await expectHttp(() => edits.create(draft([track({ mediaId: "00000000-0000-4000-8000-000000000000" })])), 404, /素材不存在/);
    await expectHttp(() => edits.create(draft([track({ mediaId: "../../private" })])), 404, /素材不存在/);
    await invalid([track({ mediaId: video.id, sourceStart: 0, sourceEnd: 0.5, startTime: 0, duration: 0.5, fadeIn: 0, fadeOut: 0 })], /配乐裁剪/);

    // startTime 与总范围必须落在影片 2 秒以内。
    for (const startTime of [-0.01, 2.01, NaN, Infinity]) await invalid([track({ startTime })], /配乐时间/);
    const atEnd = await edits.create(draft([track({ startTime: 1.5, duration: 0.5, loop: false, fadeIn: 0, fadeOut: 0 })]));
    assert.equal(atEnd.audio?.[0].startTime, 1.5);
    await invalid([track({ startTime: 1.5, duration: 0.6, fadeIn: 0, fadeOut: 0 })], /配乐时间/);

    // duration 最小 0.001 秒，最大不超过影片时长。
    for (const duration of [0, -0.1, 0.0005, 2.1, NaN]) await invalid([track({ startTime: 0, duration, fadeIn: 0, fadeOut: 0 })], /配乐时间/);
    const minDuration = await edits.create(draft([track({ startTime: 0, sourceStart: 0, sourceEnd: 0.001, duration: 0.001, loop: false, fadeIn: 0, fadeOut: 0 })]));
    assert.equal(minDuration.audio?.[0].duration, 0.001);

    // sourceStart / sourceEnd 必须位于 0–600 秒且不超过归一化音频真实时长。
    for (const sourceStart of [-0.001, 600.1]) await invalid([track({ sourceStart })], /配乐时间/);
    await invalid([track({ sourceStart: 0.5, sourceEnd: 0.5 })], /配乐时间/);
    await invalid([track({ sourceStart: 0.5, sourceEnd: 0.5005 })], /配乐时间/);
    await invalid([track({ sourceStart: 599, sourceEnd: 600.5 })], /配乐时间/);
    await expectHttp(() => edits.create(draft([track({ sourceStart: 2.5, sourceEnd: 2.6, duration: 0.1, startTime: 0, loop: true, fadeIn: 0, fadeOut: 0 })])), 400, /配乐裁剪/);
    await expectHttp(() => edits.create(draft([track({ sourceStart: 0, sourceEnd: sound.duration + 0.02, duration: 0.5, startTime: 0, loop: true, fadeIn: 0, fadeOut: 0 })])), 400, /配乐裁剪/);
    const fullSource = await edits.create(draft([track({ sourceStart: 0, sourceEnd: sound.duration, duration: 0.5, startTime: 0, loop: false, fadeIn: 0, fadeOut: 0 })]));
    assert.equal(fullSource.audio?.[0].sourceEnd, sound.duration);

    // 音量 0–1；loop 必须显式布尔；淡入淡出 0 到配乐时长。
    for (const volume of [-0.01, 1.01, NaN, Infinity, "0.5", null]) await invalid([track({ volume })], /配乐时间/);
    assert.equal((await edits.create(draft([track({ volume: 0 })]))).audio?.[0].volume, 0);
    assert.equal((await edits.create(draft([track({ volume: 1 })]))).audio?.[0].volume, 1);
    const { loop: _loop, ...withoutLoop } = track();
    await invalid([withoutLoop], /配乐时间/);
    for (const loop of ["true", 1, null]) await invalid([track({ loop })], /配乐时间/);
    assert.equal((await edits.create(draft([track({ loop: true })]))).audio?.[0].loop, true);
    assert.equal((await edits.create(draft([track({ loop: false })]))).audio?.[0].loop, false);
    for (const fade of [{ fadeIn: -0.001 }, { fadeOut: -0.001 }, { fadeIn: 1.001 }, { fadeOut: 1.001 }, { fadeIn: NaN }, { fadeOut: Infinity }]) {
      await invalid([track(fade)], /配乐时间/);
    }
    const fullFade = await edits.create(draft([track({ fadeIn: 1, fadeOut: 1 })]));
    assert.equal(fullFade.audio?.[0].fadeIn, 1); assert.equal(fullFade.audio?.[0].fadeOut, 1);

    // 关闭循环时播放长度不能超过选取的源区间；开启循环可重复播放但仍受影片时长约束。
    const shortRange = { sourceStart: 0, sourceEnd: 0.5, startTime: 0, fadeIn: 0, fadeOut: 0 };
    await invalid([track({ ...shortRange, duration: 0.6, loop: false })], /配乐时间/);
    const exactRange = await edits.create(draft([track({ ...shortRange, duration: 0.5, loop: false })]));
    assert.equal(exactRange.audio?.[0].duration, 0.5);
    const looped = await edits.create(draft([track({ ...shortRange, duration: 1.5, loop: true })]));
    assert.equal(looped.audio?.[0].loop, true); assert.equal(looped.audio?.[0].duration, 1.5);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// validate 字幕：时间范围与重叠、文本、字号、颜色、位置及字体样式枚举。
test("剪辑草稿 validate：字幕时间、文本、样式枚举与重叠边界", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-subtitle-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["red", "green", "blue", "yellow"], { fps: 2 });
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const baseClip = { id: "clip-a", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 4, speed: 1 };
    const caption = (extra: Record<string, unknown> = {}) => ({
      id: "cap-1", startTime: 0, endTime: 1, text: "你好，字幕", fontSize: 5, color: "#ffffff", position: "bottom", background: false, ...extra,
    });
    const draft = (subtitles: unknown) => ({ title: "字幕校验", fps: 2, size: "1024x1024", clips: [baseClip], subtitles });
    const invalid = (subtitles: unknown, pattern?: RegExp) => expectHttp(() => edits.create(draft(subtitles)), 400, pattern);

    const base = await edits.create(draft([caption()]));
    assert.equal(base.subtitles?.length, 1);
    assert.deepEqual(base.subtitles?.[0], { id: "cap-1", startTime: 0, endTime: 1, text: "你好，字幕", fontSize: 5, color: "#ffffff", position: "bottom", background: false });

    for (const subtitles of [{}, "x"]) await invalid(subtitles, /最多添加/);
    const twoHundred = Array.from({ length: 200 }, (_, index) => caption({ id: `s${index}`, startTime: index * 0.009, endTime: index * 0.009 + 0.009 }));
    assert.equal((await edits.create(draft(twoHundred))).subtitles?.length, 200);
    await invalid([...twoHundred, caption({ id: "s200", startTime: 1.95, endTime: 1.99 })], /最多添加/);

    await invalid([null], /字幕文字/);
    for (const id of ["", "cap 1", "c".repeat(65)]) await invalid([caption({ id })], /字幕文字/);
    await invalid([caption(), caption()], /字幕文字/);
    await invalid([caption({ id: "clip-a" })], /字幕文字/);

    // 起止时间必须位于影片 2 秒内且 endTime 大于 startTime。
    for (const times of [{ startTime: -0.01 }, { startTime: 2.01 }, { endTime: 2.1 }, { startTime: 0.5, endTime: 0.5 }, { startTime: 1, endTime: 0.5 }, { startTime: 0.5, endTime: 0.5005 }, { startTime: NaN }, { endTime: NaN }]) {
      await invalid([caption(times)], /字幕文字|字幕须在影片范围/);
    }
    const fullSpan = await edits.create(draft([caption({ startTime: 0, endTime: 2 })]));
    assert.equal(fullSpan.subtitles?.[0].endTime, 2);
    // 实现允许 endTime 到 duration + 0.001 的帧边界容差。
    const tolerance = await edits.create(draft([caption({ startTime: 1.5, endTime: 2.001 })]));
    assert.equal(tolerance.subtitles?.[0].endTime, 2.001);

    // 文本长度 1–1000、禁止 NUL，允许换行与滤镜特殊字符。
    for (const text of [123, null, "", "   ", "字".repeat(1001), "你\0好"]) await invalid([caption({ text })], /字幕文字/);
    const maxText = await edits.create(draft([caption({ text: "字".repeat(1000) })]));
    assert.equal(maxText.subtitles?.[0].text.length, 1000);
    const special = await edits.create(draft([caption({ text: "100% {安全}\n第二行" })]));
    assert.equal(special.subtitles?.[0].text, "100% {安全}\n第二行");

    // 字号 2–12，位置枚举，颜色 #RRGGBB，background 必须布尔。
    for (const fontSize of [1.9, 0, 12.1, NaN, "5"]) await invalid([caption({ fontSize })], /字幕文字/);
    for (const fontSize of [2, 5.5, 12]) assert.equal((await edits.create(draft([caption({ fontSize })]))).subtitles?.[0].fontSize, fontSize);
    for (const position of ["left", "TOP", "", undefined]) await invalid([caption({ position })], /字幕文字/);
    for (const position of ["top", "center", "bottom"]) assert.equal((await edits.create(draft([caption({ position })]))).subtitles?.[0].position, position);
    for (const color of ["red", "#fff", "#ffffff00", "ffffff", null, "red:movie=bad"]) await invalid([caption({ color })], /字幕文字/);
    for (const color of ["#000000", "#AbCdEf"]) assert.equal((await edits.create(draft([caption({ color })]))).subtitles?.[0].color, color);
    const { background: _background, ...withoutBackground } = caption();
    await invalid([withoutBackground], /字幕文字/);
    for (const background of ["false", 0, null]) await invalid([caption({ background })], /字幕文字/);
    assert.equal((await edits.create(draft([caption({ background: true })]))).subtitles?.[0].background, true);

    // 字体枚举 hei/song/kai、粗细 normal/bold、描边布尔均为可选字段。
    for (const font of ["comic", "hei ", null, 1]) await invalid([caption({ font })], /字幕文字/);
    for (const font of ["hei", "song", "kai"]) assert.equal((await edits.create(draft([caption({ font })]))).subtitles?.[0].font, font);
    for (const fontWeight of ["700", "Bold", null, 1]) await invalid([caption({ fontWeight })], /字幕文字/);
    for (const fontWeight of ["normal", "bold"]) assert.equal((await edits.create(draft([caption({ fontWeight })]))).subtitles?.[0].fontWeight, fontWeight);
    for (const outline of ["false", 0, null]) await invalid([caption({ outline })], /字幕文字/);
    for (const outline of [true, false]) assert.equal((await edits.create(draft([caption({ outline })]))).subtitles?.[0].outline, outline);
    const omittedStyle = await edits.create(draft([caption()]));
    assert.equal("font" in omittedStyle.subtitles![0], false);
    assert.equal("fontWeight" in omittedStyle.subtitles![0], false);
    assert.equal("outline" in omittedStyle.subtitles![0], false);

    // 单字幕轨禁止重叠；输入顺序不影响排序，首尾相接允许。
    await invalid([caption({ id: "a", startTime: 0, endTime: 1 }), caption({ id: "b", startTime: 0.5, endTime: 1.5 })], /重叠/);
    await invalid([caption({ id: "b", startTime: 0.5, endTime: 1.5 }), caption({ id: "a", startTime: 0, endTime: 1 })], /重叠/);
    const touching = await edits.create(draft([caption({ id: "late", startTime: 1, endTime: 2 }), caption({ id: "early", startTime: 0, endTime: 1 })]));
    assert.deepEqual(touching.subtitles?.map((item) => item.id), ["early", "late"]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 剪辑标题应与其他标题字段一样拒绝控制字符，防止异常输入进入 JSON 与界面。
test("剪辑标题拒绝控制字符", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-title-"));
  try {
    const edits = new AnimeEditService(new AnimeService(root), new AnimeMediaService(root), root);
    await expectHttp(() => edits.create({ title: " \t\n ", fps: 2, size: "1024x1024", clips: [] }), 400, /标题/);
    const accepted: string[] = [];
    for (const title of ["标题\u0000", "标题\n注入"]) {
      try {
        const created = await edits.create({ title, fps: 2, size: "1024x1024", clips: [] });
        accepted.push(`${JSON.stringify(title)} -> ${JSON.stringify(created.title)}`);
      } catch { /* 期望被拒绝。 */ }
    }
    assert.deepEqual(accepted, [], `标题中的控制字符应被拒绝，但当前被接受：${accepted.join("；")}`);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 A/B：三片段叠化转场链，以及叠化与普通 concat 混合的帧数与时长。
test("剪辑导出：三片段叠化转场链与转场/普通拼接混合帧数正确", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-transition-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["red", "green", "blue", "white"], { fps: 2 });
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const clip = (id: string, frames: number, extra: Record<string, unknown> = {}) => ({
      id, projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: frames, speed: 1, ...extra,
    });

    // 每段源帧数 4、输出帧率 2 => 各 4 个输出帧；转场 0.5s=1 帧、1s=2 帧，总帧数 4+4+4-1-2=9。
    const chain = await edits.create({
      title: "三片段转场链", fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast",
      clips: [clip("a1", 4), clip("a2", 4, { transition: 0.5 }), clip("a3", 4, { transition: 1 })],
    });
    assert.equal(chain.clips[0].transition, undefined);
    assert.equal(chain.clips[1].transition, 0.5);
    assert.equal(chain.clips[2].transition, 1);
    await edits.exportVideo(chain.id, chain.revision);
    await edits.waitForIdle(chain.id);
    const chainDone = await edits.get(chain.id);
    assert.equal(chainDone.status, "complete", chainDone.error);
    assert.equal(chainDone.video?.frameCount, 9);
    assert.equal(chainDone.video?.fps, 2);
    assert.equal(chainDone.video?.format, "mp4");
    assert.equal(chainDone.video?.crf, 30);
    assert.ok(Math.abs((chainDone.video?.duration ?? 0) - 4.5) <= 0.05, `三片段总时长应约 4.5 秒，实际 ${chainDone.video?.duration}`);
    const chainFile = await edits.videoFile(chain.id);
    assert.ok(chainFile.endsWith("edited.mp4"));
    const chainBytes = await readFile(chainFile);
    assert.ok(chainBytes.length > 1000);
    assert.equal(chainBytes.subarray(4, 8).toString("ascii"), "ftyp");
    assert.equal(await countDecodedFrames(chainFile), 9);
    assert.equal((await decodeFrames(chainFile, 1, 1)).length, 9 * 3);
    const chainProbe = await probeStreams(chainFile);
    assert.match(chainProbe, /Video: h264/i);
    assert.match(chainProbe, /1024x1024/);

    // 每段 3 个输出帧：clip1+clip2 叠化 0.5s=1 帧，clip3 transition=0 走普通 concat，总帧数 3+3-1+3=8。
    const mixed = await edits.create({
      title: "混合转场拼接", fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast",
      clips: [clip("b1", 3), clip("b2", 3, { transition: 0.5 }), clip("b3", 3, { transition: 0 })],
    });
    assert.equal(mixed.clips[1].transition, 0.5);
    assert.equal(mixed.clips[2].transition, undefined, "transition=0 应按普通拼接清理");
    await edits.exportVideo(mixed.id, mixed.revision);
    await edits.waitForIdle(mixed.id);
    const mixedDone = await edits.get(mixed.id);
    assert.equal(mixedDone.status, "complete", mixedDone.error);
    assert.equal(mixedDone.video?.frameCount, 8);
    assert.equal(mixedDone.video?.fps, 2);
    assert.ok(Math.abs((mixedDone.video?.duration ?? 0) - 4) <= 0.05, `混合拼接总时长应约 4 秒，实际 ${mixedDone.video?.duration}`);
    const mixedFile = await edits.videoFile(mixed.id);
    assert.equal(await countDecodedFrames(mixedFile), 8);
    assert.equal((await decodeFrames(mixedFile, 1, 1)).length, 8 * 3);
    const mixedProbe = await probeStreams(mixedFile);
    assert.match(mixedProbe, /Video: h264/i);
    assert.match(mixedProbe, /1024x1024/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 C：四种镜头运动逐一真实解码，首末帧及与无运动结果相比确有变化。
test("剪辑导出：四种镜头运动均生效且与无运动输出不同", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-motion-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["", "", ""], { fps: 2, pattern: true });
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const clip = (extra: Record<string, unknown> = {}) => ({ id: "motion-clip", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 3, speed: 1, ...extra });
    const exportMotion = async (title: string, extra: Record<string, unknown> = {}) => {
      const created = await edits.create({ title, fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast", clips: [clip(extra)] });
      await edits.exportVideo(created.id, created.revision);
      await edits.waitForIdle(created.id);
      const done = await edits.get(created.id);
      assert.equal(done.status, "complete", `${title}: ${done.error}`);
      assert.equal(done.video?.frameCount, 3);
      const file = await edits.videoFile(created.id);
      assert.equal(await countDecodedFrames(file), 3);
      return await decodeFrames(file, 64, 64);
    };
    const frameSize = 64 * 64 * 3;
    const baseline = await exportMotion("无镜头运动");
    assert.equal(baseline.length, 3 * frameSize);
    const baselineFrames = splitFrames(baseline, frameSize);
    const baselineDrift = meanAbsoluteDifference(baselineFrames[0], baselineFrames[2]);
    assert.ok(baselineDrift < 0.5, `无镜头运动时静态原画应基本保持一致，实际均值差 ${baselineDrift}`);
    const hashes = new Set<string>();
    for (const motion of ["zoomIn", "zoomOut", "panLeft", "panRight"] as const) {
      const raw = await exportMotion(`镜头运动-${motion}`, { motion });
      assert.equal(raw.length, 3 * frameSize);
      const frames = splitFrames(raw, frameSize);
      const firstLast = meanAbsoluteDifference(frames[0], frames[2]);
      assert.ok(firstLast > baselineDrift + 2, `${motion} 首帧与末帧应因运动明显不同，实际均值差 ${firstLast}`);
      const versusBaseline = frames.map((frame, index) => meanAbsoluteDifference(frame, baselineFrames[index]));
      assert.ok(versusBaseline.some((value) => value > baselineDrift + 2), `${motion} 输出应与无镜头运动明显不同，实际 ${versusBaseline.join("/")}`);
      assert.notEqual(Buffer.compare(raw, baseline), 0, `${motion} 输出字节应与无镜头运动不同`);
      hashes.add(createHash("sha256").update(raw).digest("hex"));
    }
    assert.equal(hashes.size, 4, "四种镜头运动的画面序列应彼此不同");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 D：三种字体、粗体、关闭描边/背景、顶部/居中/底部位置与缺字体回退均可解码。
test("剪辑导出：字幕字体回退、粗细描边背景与位置烧录", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-subtitle-export-"));
  const previousWindir = process.env.WINDIR;
  const previousFont = process.env.ANIME_SUBTITLE_FONT_FILE;
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["black", "black"], { fps: 2 });
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const clip = { id: "cap-clip", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 };
    const exportCaption = async (title: string, subtitle: Record<string, unknown>) => {
      const created = await edits.create({
        title, fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast", clips: [clip],
        subtitles: [{ id: "caption", startTime: 0, endTime: 1, text: "字幕测试", fontSize: 12, color: "#ffffff", background: false, ...subtitle }],
      });
      await edits.exportVideo(created.id, created.revision);
      await edits.waitForIdle(created.id);
      const done = await edits.get(created.id);
      assert.equal(done.status, "complete", `${title}: ${done.error}`);
      assert.equal(done.video?.frameCount, 2);
      const file = await edits.videoFile(created.id);
      assert.equal(await countDecodedFrames(file), 2);
      const top = await regionRgb(file, "crop=iw:ih/4:0:0");
      const center = await regionRgb(file, "crop=iw:ih/4:0:ih*3/8");
      const bottom = await regionRgb(file, "crop=iw:ih/4:0:ih*3/4");
      assert.equal(top.length, 2 * 3); assert.equal(center.length, 2 * 3); assert.equal(bottom.length, 2 * 3);
      return { file, top, center, bottom };
    };

    // 1) 黑体 + 粗体 + 顶部 + 背景 + 默认描边。
    const hei = await exportCaption("顶部黑体粗体", { font: "hei", fontWeight: "bold", position: "top", background: true });
    for (let frame = 0; frame < 2; frame++) {
      const topMean = meanBrightness(hei.top, frame);
      const bottomMean = meanBrightness(hei.bottom, frame);
      assert.ok(topMean > 10, `顶部字幕应在顶部产生可见像素，实际均值 ${topMean}`);
      assert.ok(topMean > bottomMean + 10, `顶部字幕不应出现在底部：${topMean} vs ${bottomMean}`);
    }

    // 2) 宋体 + 居中 + 关闭描边 + 关闭背景。
    const song = await exportCaption("居中宋体无描边", { font: "song", fontWeight: "normal", position: "center", outline: false, background: false });
    for (let frame = 0; frame < 2; frame++) {
      const centerMean = meanBrightness(song.center, frame);
      const topMean = meanBrightness(song.top, frame);
      const bottomMean = meanBrightness(song.bottom, frame);
      assert.ok(centerMean > 10, `居中字幕应在画面中部产生可见像素，实际均值 ${centerMean}`);
      assert.ok(centerMean > topMean + 10 && centerMean > bottomMean + 10, `居中字幕应集中在画面中部：${centerMean}/${topMean}/${bottomMean}`);
    }
    assert.notEqual(Buffer.compare(await readFile(hei.file), await readFile(song.file)), 0, "不同字体与位置应产生不同成片");

    // 3) 楷体 + 粗体 + 关闭描边 + 底部；故意隐藏系统字体目录，只保留 ANIME_SUBTITLE_FONT_FILE 验证回退。
    const fallbackFont = process.platform === "win32"
      ? join(previousWindir || "C:\\Windows", "Fonts", "msyh.ttc")
      : (previousFont || "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc");
    if (process.platform === "win32") process.env.WINDIR = join(root, "missing-windows");
    process.env.ANIME_SUBTITLE_FONT_FILE = fallbackFont;
    let kai: Awaited<ReturnType<typeof exportCaption>>;
    try {
      kai = await exportCaption("底部楷体回退", { font: "kai", fontWeight: "bold", outline: false, background: false, position: "bottom" });
    } finally {
      if (previousWindir === undefined) delete process.env.WINDIR; else process.env.WINDIR = previousWindir;
      if (previousFont === undefined) delete process.env.ANIME_SUBTITLE_FONT_FILE; else process.env.ANIME_SUBTITLE_FONT_FILE = previousFont;
    }
    for (let frame = 0; frame < 2; frame++) {
      const bottomMean = meanBrightness(kai.bottom, frame);
      const topMean = meanBrightness(kai.top, frame);
      assert.ok(bottomMean > 10, `底部字幕应在底部产生可见像素，实际均值 ${bottomMean}`);
      assert.ok(bottomMean > topMean + 10, `底部字幕不应出现在顶部：${bottomMean} vs ${topMean}`);
    }
    assert.notEqual(Buffer.compare(await readFile(song.file), await readFile(kai.file)), 0, "不同字体与位置应产生不同成片");
  } finally {
    if (previousWindir === undefined) delete process.env.WINDIR; else process.env.WINDIR = previousWindir;
    if (previousFont === undefined) delete process.env.ANIME_SUBTITLE_FONT_FILE; else process.env.ANIME_SUBTITLE_FONT_FILE = previousFont;
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 E：响度标准化、原声闪避及两者同时开启，成片都包含真实 AAC 音频流。
test("剪辑导出：响度标准化与原声闪避单独及组合导出包含音频", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-audio-export-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["black"], { fps: 2 });
    const anime = new AnimeService(root);
    const media = new AnimeMediaService(root);
    const video = await importTestVideo(media, root, 2);
    const music = await importTestAudio(media, root, 2);
    assert.equal(video.frameCount, 60); assert.equal(video.fps, 30); assert.equal(video.hasAudio, true);
    assert.ok(music.duration > 1.9 && music.duration <= 2.1);
    const edits = new AnimeEditService(anime, media, root);
    // 60 帧 @30fps 在 2fps 输出为 4 帧、2 秒；原声与配乐同时存在。
    const base = {
      fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast",
      clips: [{ id: "voice", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 60, speed: 1, volume: 0.8 }],
      audio: [{ id: "music", mediaId: music.id, startTime: 0.2, sourceStart: 0, sourceEnd: 1, duration: 1.5, volume: 0.4, loop: true, fadeIn: 0.1, fadeOut: 0.2 }],
    };
    const variants = [
      { title: "仅响度标准化", flags: { normalizeAudio: true }, normalizeAudio: true, ducking: undefined },
      { title: "仅原声闪避", flags: { ducking: true }, normalizeAudio: undefined, ducking: true },
      { title: "响度标准化加闪避", flags: { normalizeAudio: true, ducking: true }, normalizeAudio: true, ducking: true },
    ];
    for (const variant of variants) {
      const created = await edits.create({ ...base, title: variant.title, ...variant.flags });
      assert.equal(created.normalizeAudio, variant.normalizeAudio);
      assert.equal(created.ducking, variant.ducking);
      if (variant.normalizeAudio === undefined) assert.equal("normalizeAudio" in created, false);
      if (variant.ducking === undefined) assert.equal("ducking" in created, false);
      await edits.exportVideo(created.id, created.revision);
      await edits.waitForIdle(created.id);
      const done = await edits.get(created.id);
      assert.equal(done.status, "complete", `${variant.title}: ${done.error}`);
      assert.equal(done.video?.frameCount, 4);
      assert.equal(done.video?.fps, 2);
      assert.equal(done.video?.format, "mp4");
      const file = await edits.videoFile(created.id);
      assert.ok(file.endsWith("edited.mp4"));
      assert.equal(await countDecodedFrames(file), 4);
      const probe = await probeStreams(file);
      assert.match(probe, /Video: h264/i);
      assert.match(probe, /Audio: aac/i);
      assert.match(probe, /1024x1024/);
      const pcm = await decodeAudioPcm(file);
      assert.ok(pcm.length >= 2 * 8000 * 2, `${variant.title} 应输出至少 2 秒音频，实际字节 ${pcm.length}`);
      assert.ok(hasAudioSignal(pcm), `${variant.title} 应包含真实音频样本`);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 F：WebM 使用 VP9/Opus、MP4 使用 H.264/AAC，多组画质与速度参数均按格式落盘。
test("剪辑导出：WebM 的 VP9/Opus 与 MP4 的 H.264/AAC 编码及扩展名", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-format-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["black"], { fps: 2 });
    const anime = new AnimeService(root);
    const media = new AnimeMediaService(root);
    const video = await importTestVideo(media, root, 1);
    assert.equal(video.frameCount, 30); assert.equal(video.fps, 30); assert.equal(video.hasAudio, true);
    const edits = new AnimeEditService(anime, media, root);
    const draft = (format: "mp4" | "webm", crf: number, preset: string) => ({
      title: `格式-${format}-${crf}-${preset}`, fps: 2, size: "1024x1024", format, crf, preset,
      clips: [{ id: "voice", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 30, speed: 1 }],
    });
    const exportOne = async (format: "mp4" | "webm", crf: number, preset: string) => {
      const created = await edits.create(draft(format, crf, preset));
      assert.equal(created.format, format); assert.equal(created.crf, crf); assert.equal(created.preset, preset);
      await edits.exportVideo(created.id, created.revision);
      await edits.waitForIdle(created.id);
      const done = await edits.get(created.id);
      assert.equal(done.status, "complete", `${format}-${crf}: ${done.error}`);
      assert.equal(done.video?.frameCount, 2);
      assert.equal(done.video?.fps, 2);
      assert.equal(done.video?.format, format);
      assert.equal(done.video?.crf, crf);
      assert.ok(Math.abs((done.video?.duration ?? 0) - 1) <= 0.05, `1 秒成片时长异常：${done.video?.duration}`);
      const file = await edits.videoFile(created.id);
      assert.ok(file.endsWith(format === "webm" ? "edited.webm" : "edited.mp4"));
      const bytes = await readFile(file);
      assert.ok(bytes.length > 500);
      assert.equal(await countDecodedFrames(file), 2);
      const probe = await probeStreams(file);
      assert.match(probe, /1024x1024/);
      return { file, bytes, probe };
    };

    const webmLow = await exportOne("webm", 30, "veryfast");
    assert.equal(webmLow.bytes.subarray(0, 4).toString("hex"), "1a45dfa3", "WebM 应具备 EBML 文件头");
    assert.match(webmLow.probe, /Video: vp9/i);
    assert.match(webmLow.probe, /Audio: opus/i);
    assert.match(webmLow.probe, /1024x1024/);

    const webmHigh = await exportOne("webm", 14, "slow");
    assert.equal(webmHigh.bytes.subarray(0, 4).toString("hex"), "1a45dfa3");
    assert.match(webmHigh.probe, /Video: vp9/i);
    assert.match(webmHigh.probe, /Audio: opus/i);
    assert.match(webmHigh.probe, /1024x1024/);
    assert.notEqual(Buffer.compare(webmLow.bytes, webmHigh.bytes), 0, "不同 CRF 的 WebM 输出不应完全相同");

    const mp4 = await exportOne("mp4", 14, "fast");
    assert.equal(mp4.bytes.subarray(4, 8).toString("ascii"), "ftyp", "MP4 应具备 ISO BMFF 文件头");
    assert.match(mp4.probe, /Video: h264/i);
    assert.match(mp4.probe, /Audio: aac/i);
    assert.match(mp4.probe, /1024x1024/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 草稿流程：无变化保存不增版本、旧版本 409、导出中修改与再次导出 409、取消/失败保留草稿与成品。
test("剪辑草稿：无变化保存、版本冲突、导出门禁、取消与失败保留上次成品", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-lifecycle-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["red", "blue"], { fps: 2 });
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const base = {
      title: "生命周期", fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast",
      clips: [{ id: "clip-a", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1, volume: 1 }],
    };
    const created = await edits.create(base);
    assert.equal(created.revision, 1);
    assert.equal(created.status, "draft");
    assert.equal(created.completedClips, 0);
    assert.equal(created.error, "");
    assert.deepEqual(created.audio, []); assert.deepEqual(created.subtitles, []);
    assert.equal(created.clips[0].volume, 1);
    assert.equal("fadeIn" in created.clips[0], false);

    // 完全相同的保存与仅带 false 清理字段的保存都不产生新版本。
    const diskFile = join(root, "edits", created.id, "edit.json");
    const diskBefore = await readFile(diskFile, "utf8");
    const unchanged = await edits.update(created.id, { ...base, revision: created.revision, normalizeAudio: false, ducking: false });
    assert.equal(unchanged.revision, 1);
    assert.equal(unchanged.updatedAt, created.updatedAt);
    assert.equal(await readFile(diskFile, "utf8"), diskBefore);

    // 修改标题后版本递增；携带旧 revision 的 PATCH 返回 409。
    const renamed = await edits.update(created.id, { ...base, title: "已改名", revision: created.revision });
    assert.equal(renamed.revision, 2);
    assert.equal(renamed.title, "已改名");
    assert.equal((await edits.update(created.id, { ...base, title: "已改名", revision: renamed.revision })).revision, 2);
    await expectHttp(() => edits.update(created.id, { ...base, title: "旧版本覆盖", revision: 1 }), 409, /版本|刷新/);
    await expectHttp(() => edits.update(created.id, { ...base, title: "缺少版本", revision: undefined }), 409, /版本|刷新/);
    assert.equal((await edits.get(created.id)).title, "已改名");
    assert.equal((await readFile(diskFile, "utf8")).includes("已改名"), true);

    // assignDraft 会清理关闭的可选设置。
    const withOptions = await edits.update(created.id, { ...base, title: "已改名", revision: 2, normalizeAudio: true, ducking: true, crf: 14 });
    assert.equal(withOptions.revision, 3);
    assert.equal(withOptions.normalizeAudio, true); assert.equal(withOptions.ducking, true); assert.equal(withOptions.crf, 14);
    const cleared = await edits.update(created.id, { ...draftPayload(withOptions), normalizeAudio: false, ducking: false, crf: undefined, format: undefined, preset: undefined, revision: withOptions.revision });
    assert.equal(cleared.revision, 4);
    for (const key of ["normalizeAudio", "ducking", "crf", "format", "preset"]) assert.equal(key in cleared, false, `${key} 关闭后应清理`);
    const restored = await edits.update(created.id, { ...draftPayload(cleared), crf: 30, format: "mp4", preset: "veryfast", revision: cleared.revision });
    assert.equal(restored.revision, 5);

    // 导出请求参数在更新入口按边界拒绝。
    for (const patch of [{ crf: 13 }, { crf: 31 }, { crf: 14.5 }, { format: "mkv" }, { preset: "ultrafast" }]) {
      await expectHttp(() => edits.update(created.id, { ...draftPayload(restored), ...patch, revision: restored.revision }), 400);
    }
    assert.equal((await edits.get(created.id)).revision, 5);
    // 边界 crf 14 与 30 合法且不直接触发导出。
    const crf14 = await edits.update(created.id, { ...draftPayload(restored), crf: 14, revision: 5 });
    assert.equal(crf14.revision, 6); assert.equal(crf14.crf, 14);
    const crf30 = await edits.update(created.id, { ...draftPayload(crf14), crf: 30, revision: 6 });
    assert.equal(crf30.revision, 7); assert.equal(crf30.crf, 30);

    // 导出请求的版本号不匹配返回 409，且不进入导出状态。
    await expectHttp(() => edits.exportVideo(created.id, 6), 409, /版本|刷新/);
    assert.equal((await edits.get(created.id)).status, "draft");

    // 首次成功导出 2 帧。
    await edits.exportVideo(created.id, 7);
    await edits.waitForIdle(created.id);
    const done = await edits.get(created.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.exportedRevision, 7);
    assert.equal(done.video?.frameCount, 2);
    assert.equal(done.error, "");
    const videoPath = await edits.videoFile(created.id);
    assert.ok(videoPath.endsWith("edited.mp4"));
    const previousBytes = await readFile(videoPath);
    assert.ok(previousBytes.length > 1000);

    // 修改草稿后上次成功成品仍可下载；取消导出时保留草稿与上次成品。
    const nextTitle = await edits.update(created.id, { ...draftPayload(done), title: "取消导出测试", revision: done.revision });
    assert.equal(nextTitle.revision, 8);
    assert.equal(nextTitle.exportedRevision, 7);
    assert.equal(nextTitle.status, "draft");
    let reached!: () => void; let release!: () => void;
    const entered = new Promise<void>((resolve) => { reached = resolve; });
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const originalSnapshot = anime.snapshotForEditing.bind(anime);
    const snapshotMock = mock.method(anime, "snapshotForEditing", async (...args: Parameters<typeof anime.snapshotForEditing>) => { reached(); await gate; return originalSnapshot(...args); });
    try {
      const exporting = await edits.exportVideo(created.id, nextTitle.revision);
      assert.equal(exporting.status, "exporting");
      await entered;
      await expectHttp(() => edits.update(created.id, { ...draftPayload(nextTitle), revision: nextTitle.revision }), 409, /导出|处理/);
      await expectHttp(() => edits.exportVideo(created.id, nextTitle.revision), 409, /导出|处理/);
      await expectHttp(() => edits.removeSourceProject(project.id), 409, /剪辑草稿|被剪辑/);
      const canceledPromise = edits.cancel(created.id);
      release();
      await canceledPromise;
      const canceled = await edits.get(created.id);
      assert.equal(canceled.status, "draft");
      assert.match(canceled.error, /取消/);
      assert.equal(canceled.exportedRevision, 7);
      assert.equal(canceled.video?.frameCount, 2);
      assert.deepEqual(await readFile(videoPath), previousBytes);
      assert.equal(canceled.title, "取消导出测试");
      // 空闲时再次取消不改变已完成/草稿状态。
      assert.equal((await edits.cancel(created.id)).status, "draft");
    } finally {
      release();
      await edits.waitForIdle(created.id);
      snapshotMock.mock.restore();
    }

    // 删除源原画帧后导出失败，草稿字段与上次成功成品均保留。
    await rm(join(root, project.id, "frames", "frame-0002.png"));
    await edits.exportVideo(created.id, nextTitle.revision);
    await edits.waitForIdle(created.id);
    const failed = await edits.get(created.id);
    assert.equal(failed.status, "failed");
    assert.match(failed.error, /ENOENT|no such file/i);
    assert.equal(failed.title, "取消导出测试");
    assert.equal(failed.clips.length, 1);
    assert.equal(failed.exportedRevision, 7);
    assert.equal(failed.video?.frameCount, 2);
    assert.deepEqual(await readFile(await edits.videoFile(created.id)), previousBytes);
    assert.deepEqual(await readFile(videoPath), previousBytes);
    // 失败后仍可修改并恢复为草稿状态。
    const recovered = await edits.update(created.id, { ...draftPayload(failed), title: "失败后恢复", revision: failed.revision });
    assert.equal(recovered.status, "draft");
    assert.equal(recovered.error, "");
    assert.equal(recovered.completedClips, 0);
    assert.equal(recovered.title, "失败后恢复");

    // 空时间线草稿可以保存，但导出明确拒绝。
    const emptyDraft = await edits.create({ title: "空草稿", fps: 2, size: "1024x1024", clips: [] });
    assert.deepEqual(emptyDraft.clips, []);
    await expectHttp(() => edits.exportVideo(emptyDraft.id, emptyDraft.revision), 400, /加入时间线/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 批量删除片段：混合被剪辑引用、被上下文引用、可删除、重复与不存在的编号。
test("批量删除片段逐项报告剪辑引用并删除可用项目", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-remove-"));
  try {
    const initial = new AnimeService(root);
    const used = await seedProject(root, initial, ["red"], { fps: 2 });
    const free = await initial.importStoryboard({ title: "可删除", prompt: "自由片段", style: "纯色", frameCount: 1, fps: 2, size: "1024x1024", consistency: "固定", frames: [{ index: 1, prompt: "第一帧" }] });
    const parent = await initial.importStoryboard({ title: "上文", prompt: "被引用上文", style: "纯色", frameCount: 1, fps: 2, size: "1024x1024", consistency: "固定", frames: [{ index: 1, prompt: "第一帧" }] });
    const child = await initial.importStoryboard({ title: "后续", prompt: "后续片段", style: "纯色", frameCount: 1, fps: 2, size: "1024x1024", consistency: "固定", frames: [{ index: 1, prompt: "第一帧" }] });
    await writeFile(join(root, child.id, "project.json"), JSON.stringify({ ...child, context: { projectId: parent.id, instruction: "延续上文" } }));
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const edit = await edits.create({ title: "引用保留", fps: 2, size: "1024x1024", clips: [{ id: "clip", projectId: used.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }] });
    const missing = "00000000-0000-4000-8000-000000000000";
    const result = await edits.removeProjects([used.id, parent.id, free.id, free.id, missing]);
    assert.deepEqual(result.deleted, [free.id]);
    assert.deepEqual(result.retained, []);
    assert.deepEqual(result.failed.map((item) => item.id).sort(), [used.id, parent.id, missing].sort());
    const failure = (id: string) => result.failed.find((item) => item.id === id)?.message || "";
    assert.match(failure(used.id), /剪辑草稿|被剪辑|使用/);
    assert.match(failure(parent.id), /后续片段|使用/);
    assert.match(failure(missing), /任务不存在/);
    await assert.doesNotReject(() => access(join(root, used.id, "frames", "frame-0001.png")));
    await assert.doesNotReject(() => access(join(root, parent.id, "project.json")));
    await assert.doesNotReject(() => access(join(root, child.id, "project.json")));
    await assert.rejects(() => access(join(root, free.id)), { code: "ENOENT" });
    assert.equal((await new AnimeService(root).get(used.id)).id, used.id);
    // 移除草稿引用后，原项目可再次删除。
    const emptied = await edits.update(edit.id, { ...draftPayload(edit), clips: [], revision: edit.revision });
    assert.deepEqual(await edits.removeSourceProject(used.id), { deleted: true });
    await assert.rejects(() => access(join(root, used.id)), { code: "ENOENT" });
    assert.equal(emptied.clips.length, 0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 导出组合 D：调色、关键帧、补帧、模糊背景、多字幕轨、配音闪避与多画幅版本真实导出。
test("剪辑导出：调色关键帧、模糊背景、多字幕轨、配音闪避与多画幅版本", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-editor-edge-advanced-"));
  try {
    const seeder = new AnimeService(root);
    const project = await seedProject(root, seeder, ["", ""], { fps: 2, pattern: true });
    const media = new AnimeMediaService(root);
    const audio = await importTestAudio(media, root, 1);
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, media, root);
    const baseClip = { id: "adv-clip", projectId: project.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 };
    await expectHttp(() => edits.create({ title: "非法关键帧", fps: 2, size: "1024x1024", clips: [{ ...baseClip, keyframes: [{ time: 0, scale: 1, x: 0.5, y: 0.5 }] }] }), 400, /关键帧/);
    await expectHttp(() => edits.create({ title: "非法调色", fps: 2, size: "1024x1024", clips: [{ ...baseClip, color: { brightness: 0.9 } }] }), 400, /亮度/);
    await expectHttp(() => edits.create({
      title: "同轨字幕重叠", fps: 2, size: "1024x1024", clips: [baseClip],
      subtitles: [
        { id: "s1", startTime: 0, endTime: 0.8, text: "第一条", fontSize: 4, color: "#ffffff", position: "bottom", background: true, track: 1 },
        { id: "s2", startTime: 0.5, endTime: 1, text: "第二条", fontSize: 4, color: "#ffffff", position: "bottom", background: true, track: 1 },
      ],
    }), 400, /字幕轨|重叠/);

    const musicDuration = Math.min(1, audio.duration);
    const voiceDuration = Math.min(0.5, audio.duration);
    const edit = await edits.create({
      title: "综合新功能", fps: 2, size: "1024x1024", format: "mp4", crf: 30, preset: "veryfast",
      background: "blur", variants: ["864x1536"],
      clips: [{ ...baseClip, color: { brightness: 0.1, contrast: 1.1, saturation: 1.2 },
        keyframes: [{ time: 0, scale: 1, x: 0.5, y: 0.5 }, { time: 1, scale: 1.2, x: 0.3, y: 0.3 }],
        audioFadeIn: 0.1, audioFadeOut: 0.1, noiseReduction: true, interpolate: "blend" }],
      audio: [
        { id: "music", mediaId: audio.id, startTime: 0, sourceStart: 0, sourceEnd: audio.duration, duration: musicDuration, volume: 0.5, loop: false, fadeIn: 0.1, fadeOut: 0.1, role: "music" },
        { id: "voice", mediaId: audio.id, startTime: 0, sourceStart: 0, sourceEnd: audio.duration, duration: voiceDuration, volume: 1, loop: false, fadeIn: 0, fadeOut: 0, role: "voice" },
      ],
      subtitles: [
        { id: "sub-a", startTime: 0, endTime: 1, text: "标题字幕", fontSize: 4, color: "#ffffff", position: "top", background: true, track: 0, template: "title" },
        { id: "sub-b", startTime: 0, endTime: 1, text: "左下条幅", fontSize: 4, color: "#ffeeaa", position: "bottom", background: false, track: 2, template: "lower-third" },
      ],
      ducking: true,
    });
    assert.equal(edit.background, "blur");
    assert.deepEqual(edit.variants, ["864x1536"]);
    assert.equal(edit.audio?.find((item) => item.id === "music")?.role, "music");
    assert.equal(edit.audio?.find((item) => item.id === "voice")?.role, "voice");
    assert.equal(edit.subtitles?.find((item) => item.id === "sub-a")?.template, "title");
    assert.equal(edit.subtitles?.find((item) => item.id === "sub-b")?.track, 2);

    await edits.exportVideo(edit.id, edit.revision);
    await edits.waitForIdle(edit.id);
    const done = await edits.get(edit.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.video?.frameCount, 2);
    assert.deepEqual(done.exportedVariants, ["864x1536"]);
    const mainFile = await edits.videoFile(edit.id);
    const variantFile = await edits.videoVariantFile(edit.id, "864x1536");
    assert.ok(mainFile.endsWith("edited.mp4"));
    assert.ok(variantFile.endsWith("edited-864x1536.mp4"));
    assert.equal((await decodeFrames(mainFile, 1, 1)).length, 2 * 3);
    assert.equal(await countDecodedFrames(variantFile), 2);
    assert.match(await probeStreams(variantFile), /864x1536/);
    assert.match(await probeStreams(mainFile), /Audio: aac/i);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
