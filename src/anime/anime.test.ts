import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import * as fileSystem from "node:fs/promises";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { validateStoryboard } from "./anime.types";
import * as ts from "typescript";
import { PassThrough } from "node:stream";
import { createAnimeUploadStorage } from "./anime-upload.storage";

// 构造少量分镜，验证模型返回的序号和完整性。
const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `小猫向右行走，第 ${index + 1} 个连续姿态` }));

// 上传中途取消必须关闭真实文件写流并清除已写入的半文件。
test("取消 multipart 上传会释放文件流和半文件", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-upload-"));
  try {
    const storage = createAnimeUploadStorage(root); const request = Object.assign(new PassThrough(), { aborted: false }); const stream = new PassThrough();
    const resumed = new Promise<void>((resolve) => stream.once("resume", resolve));
    const done = new Promise<Error | null>((resolve) => { void storage._handleFile(request as unknown as Parameters<typeof storage._handleFile>[0], { stream }, (error) => resolve(error)); });
    stream.write(Buffer.alloc(4096, 1)); await resumed; request.aborted = true; request.emit("aborted");
    assert.ok(await done); assert.equal(stream.destroyed, true); assert.deepEqual(await fileSystem.readdir(root), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// SRT 严格按时间戳读取，中文、百分号和花括号均保留为纯文字。
test("SRT 字幕导入导出保留时间和纯文本并拒绝无效格式", async () => {
  // 用已有 TypeScript 编译器加载前端纯工具，跨越前端 ESM 包边界，不增加测试框架。
  const source = await readFile(join(process.cwd(), "apps/vue-frontend/src/views/anime/video-edit-types.ts"), "utf8");
  const exports: Record<string, any> = {};
  new Function("exports", ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } }).outputText)(exports);
  const { parseSrt, subtitlesToSrt } = exports as { parseSrt: (text: string) => Array<{ id: string; startTime: number; endTime: number; text: string }>; subtitlesToSrt: (cues: unknown) => string };
  const text = "\uFEFF1\r\n00:00:00,500 --> 00:00:01,750\r\n你好 100% {文本}\r\n第二行\r\n\r\n2\r\n00:00:02,000 --> 00:00:03,000\r\n下一句\r\n";
  const cues = parseSrt(text);
  assert.equal(cues.length, 2); assert.equal(cues[0].startTime, 0.5); assert.equal(cues[0].endTime, 1.75); assert.equal(cues[0].text, "你好 100% {文本}\n第二行");
  assert.deepEqual(parseSrt(subtitlesToSrt(cues)).map(({ id, ...cue }) => cue), cues.map(({ id, ...cue }) => cue));
  for (const invalid of ["", "plain text", "1\n00:00:03,000 --> 00:00:02,000\n倒序", "1\n00:61:00,000 --> 01:02:00,000\n错误时间"]) assert.throws(() => parseSrt(invalid));
});

// 使用本地生成的有声视频和音乐，验证媒体导入、混音及字幕真正进入成品。
test("本地媒体导入、配乐字幕校验与有声成品解码", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-media-"));
  const ffmpeg = promisify(execFile);
  const binary = process.env.ANIME_FFMPEG_PATH || "ffmpeg";
  try {
    const videoInput = join(root, "upload-video.mp4"); const audioInput = join(root, "upload-music.wav");
    await ffmpeg(binary, ["-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=12:d=2", "-f", "lavfi", "-i", "sine=frequency=440:duration=2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", videoInput], { windowsHide: true });
    await ffmpeg(binary, ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=0.5", audioInput], { windowsHide: true });
    const media = new AnimeMediaService(root);
    const video = await media.importFile("video", { path: videoInput }, "本地视频.mp4");
    const music = await media.importFile("audio", { path: audioInput }, "配乐.wav");
    assert.equal(video.fps, 30); assert.equal(video.frameCount, 60); assert.equal(video.hasAudio, true);
    assert.equal(video.width, 320); assert.equal(video.height, 240);
    const shortSoundInput = join(root, "short-sound.mp4");
    await ffmpeg(binary, ["-v", "error", "-i", await media.file(video.id), "-f", "lavfi", "-i", "sine=frequency=330:duration=0.5", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", shortSoundInput], { windowsHide: true });
    const shortSound = await media.importFile("video", { path: shortSoundInput }, "短音轨完整视频.mp4");
    assert.equal(shortSound.frameCount, 60, "原声音轨较短时不得截断源视频画面");
    assert.equal((await new AnimeMediaService(root).get(video.id)).name, "本地视频.mp4");
    assert.equal((await media.list()).length, 3);
    await fileSystem.writeFile(join(root, "bad.bin"), "not media");
    await assert.rejects(() => media.importFile("video", { path: join(root, "bad.bin") }, "bad.mp4"));
    await fileSystem.writeFile(join(root, "playlist.bin"), `ffconcat version 1.0\nfile '${await media.file(video.id)}'\n`);
    await assert.rejects(() => media.importFile("video", { path: join(root, "playlist.bin") }, "playlist.mp4"), /无法导入/);
    assert.equal((await media.list()).length, 3);
    const edits = new AnimeEditService(new AnimeService(root), media, root);
    const draft = { title: "配乐与中文字幕", fps: 12, size: "1024x1024", clips: [{ id: "local-clip", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 60, speed: 1, volume: 0.5 }],
      audio: [{ id: "music-clip", mediaId: music.id, startTime: 0, sourceStart: 0, sourceEnd: 0.4, duration: 2, volume: 0.3, loop: true, fadeIn: 0.1, fadeOut: 0.2 }],
      subtitles: [{ id: "caption-one", startTime: 0.5, endTime: 1.5, text: "你好，动漫工坊\n100% {安全文本}", fontSize: 5, color: "#ffffff", position: "bottom", background: true }] };
    for (const invalid of [{ ...draft, clips: [{ ...draft.clips[0], projectId: "bad" }] }, { ...draft, audio: [{ ...draft.audio[0], sourceEnd: 3 }] },
      { ...draft, audio: [{ ...draft.audio[0], loop: false }] }, { ...draft, audio: [{ ...draft.audio[0], fadeIn: 3 }] },
      { ...draft, subtitles: [{ ...draft.subtitles[0], endTime: 3 }] }, { ...draft, subtitles: [{ ...draft.subtitles[0], color: "red:movie=bad" }] }]) await assert.rejects(() => edits.create(invalid));
    const created = await edits.create(draft);
    await edits.exportVideo(created.id, created.revision); await edits.waitForIdle(created.id);
    const done = await edits.get(created.id); assert.equal(done.status, "complete", done.error); assert.equal(done.video?.frameCount, 24);
    const path = await edits.videoFile(created.id);
    const decodedAudio = await ffmpeg(binary, ["-v", "error", "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 * 1024 });
    assert.ok(decodedAudio.stdout.length >= 2 * 8000 * 2);
    assert.ok(decodedAudio.stdout.some((value) => value > 10), "成品必须有真实音频样本");
    const captionPixels = await ffmpeg(binary, ["-v", "error", "-i", path, "-vf", "crop=iw:ih/3:0:ih*2/3,scale=1:1", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 });
    assert.ok(captionPixels.stdout[10 * 3] > captionPixels.stdout[0] + 2, "字幕出现区间应在黑色视频上产生可见像素");
    const restored = await new AnimeEditService(new AnimeService(root), new AnimeMediaService(root), root).get(created.id);
    assert.equal(restored.audio?.length, 1); assert.equal(restored.subtitles?.[0].text, draft.subtitles[0].text);
    const previous = await readFile(path);
    // 单个高速源帧仍需保留原声，atempo 的内部缓存不能把极短音频吞成静音。
    const tinySound = await edits.create({ ...draft, fps: 24, clips: [{ ...draft.clips[0], startFrame: 4, endFrame: 4, speed: 4, volume: 1 }], audio: [], subtitles: [] });
    await edits.exportVideo(tinySound.id, tinySound.revision); await edits.waitForIdle(tinySound.id);
    assert.equal((await edits.get(tinySound.id)).status, "complete", (await edits.get(tinySound.id)).error);
    const tinySamples = await ffmpeg(binary, ["-v", "error", "-i", await edits.videoFile(tinySound.id), "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 * 1024 });
    assert.ok(tinySamples.stdout.some((value) => value > 10), "极短变速片段的原声不能被丢弃");
    await fileSystem.rm(await media.file(video.id));
    await edits.exportVideo(created.id, done.revision); await edits.waitForIdle(created.id);
    assert.equal((await edits.get(created.id)).status, "failed"); assert.deepEqual(await readFile(path), previous);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 剪辑草稿独立保存；裁剪和变速后的 MP4 必须用真实解码验证顺序、帧数与失败保全。
test("剪辑草稿校验、重启恢复、版本冲突及多片段导出保全", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-edit-"));
  const ffmpeg = promisify(execFile);
  try {
    const seed = new AnimeService(root);
    const sources = [];
    for (const [sourceIndex, size] of ["1024x1024", "864x1536"].entries()) {
      const source = await seed.importStoryboard({ ...makeManifest(), fps: sourceIndex ? 4 : 2, size });
      for (const [index, color] of ["red", "green", "blue"].entries()) {
        const image = await ffmpeg(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
        await fileSystem.writeFile(join(root, source.id, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`), image.stdout);
      }
      await fileSystem.writeFile(join(root, source.id, "project.json"), JSON.stringify({ ...source, completedFrames: 3, status: "complete" }));
      sources.push(source);
    }
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const draft = { title: "剪辑作品", fps: 6, size: "1024x1024", clips: [
      { id: "clip-a", projectId: sources[0].id, sourceFps: 2, startFrame: 2, endFrame: 3, speed: 0.5 },
      { id: "clip-b", projectId: sources[1].id, sourceFps: 4, startFrame: 1, endFrame: 2, speed: 2 },
    ] };
    const created = await edits.create(draft);
    assert.equal(created.revision, 1);
    assert.equal((await new AnimeEditService(anime, new AnimeMediaService(root), root).get(created.id)).clips.length, 2);
    for (const clip of [{ ...draft.clips[0], startFrame: 0 }, { ...draft.clips[0], endFrame: 4 }, { ...draft.clips[0], speed: 0 }, { ...draft.clips[0], projectId: "../../private" }]) {
      await assert.rejects(() => edits.update(created.id, { ...draft, revision: created.revision, clips: [clip] }));
    }
    await assert.rejects(() => edits.update(created.id, { ...draft, revision: 0 }), /版本|刷新/);
    await edits.exportVideo(created.id, created.revision); await edits.waitForIdle(created.id);
    const done = await edits.get(created.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.video?.frameCount, 14);
    assert.equal(done.video?.fps, 6);
    const video = await edits.videoFile(created.id);
    const previous = await readFile(video);
    const pixels = await ffmpeg(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-i", video, "-vf", "crop=2:2:(iw-2)/2:(ih-2)/2,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 1024, windowsHide: true });
    assert.equal(pixels.stdout.length, 14 * 3);
    assert.ok(pixels.stdout[1] > 80 && pixels.stdout[0] < 30, "首段应从绿色的第二帧开始");
    assert.ok(pixels.stdout[12 * 3] > 200, "第二段应从红色开始，画幅补边不应改变中心颜色");
    // 极短高速片段仍须保留一帧，不能在帧率转换时变成空视频。
    const tiny = await edits.create({ ...draft, fps: 1, clips: [{ ...draft.clips[0], startFrame: 1, endFrame: 1, speed: 4 }] });
    await edits.exportVideo(tiny.id, tiny.revision); await edits.waitForIdle(tiny.id);
    assert.equal((await edits.get(tiny.id)).status, "complete", (await edits.get(tiny.id)).error);
    assert.equal((await edits.get(tiny.id)).video?.frameCount, 1);
    // 非整倍速逐帧取样须与前端 floor(输出帧 * 源帧率 * 速度 / 输出帧率) 一致。
    const fractional = await edits.create({ ...draft, fps: 2, clips: [{ ...draft.clips[0], startFrame: 1, endFrame: 3, speed: 1.5 }] });
    await edits.exportVideo(fractional.id, fractional.revision); await edits.waitForIdle(fractional.id);
    assert.equal((await edits.get(fractional.id)).status, "complete");
    const sample = await ffmpeg(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-i", await edits.videoFile(fractional.id), "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 1024, windowsHide: true });
    assert.equal(sample.stdout.length, 6);
    assert.ok(sample.stdout[4] > 80 && sample.stdout[5] < 30, "第二个输出帧应为源第二帧绿色，与预览保持一致");
    const saved = await edits.update(created.id, { ...draft, title: "已编辑", revision: done.revision });
    assert.equal(saved.revision, done.revision + 1);
    assert.equal(saved.exportedRevision, done.revision);
    // 精确阻塞素材快照，验证导出期间互斥和取消，不用固定延时猜测状态。
    let reached!: () => void; let release!: () => void;
    const entered = new Promise<void>((resolve) => { reached = resolve; });
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const originalSnapshot = anime.snapshotForEditing.bind(anime);
    const snapshotMock = mock.method(anime, "snapshotForEditing", async (...args: Parameters<typeof anime.snapshotForEditing>) => { reached(); await gate; return originalSnapshot(...args); });
    try {
      await edits.exportVideo(created.id, saved.revision); await entered;
      await assert.rejects(() => edits.update(created.id, { ...draft, revision: saved.revision }), /导出|处理/);
      const canceled = edits.cancel(created.id); release(); await canceled;
      assert.equal((await edits.get(created.id)).status, "draft");
      assert.deepEqual(await readFile(await edits.videoFile(created.id)), previous);
    } finally { release(); await edits.waitForIdle(created.id); snapshotMock.mock.restore(); }
    await fileSystem.rm(join(root, sources[0].id, "frames", "frame-0002.png"));
    await edits.exportVideo(created.id, saved.revision); await edits.waitForIdle(created.id);
    assert.equal((await edits.get(created.id)).status, "failed");
    assert.deepEqual(await readFile(await edits.videoFile(created.id)), previous);
    assert.equal((await anime.get(sources[0].id)).status, "complete");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("拒绝缺帧、重复序号和空提示词的分镜", () => {
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫，固定机位", frames: makeFrames(1) }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: "走" }, { index: 1, prompt: "走" }] }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: " " }] }, 1));
});

// 构造与下载清单一致的本地分镜，不需要连接模型。
function makeManifest() {
  return { title: "小猫散步", prompt: "橙猫向右行走", style: "水彩动画", frameCount: 3, fps: 24, size: "1024x1024", consistency: "橙猫，固定机位", frames: makeFrames(3) };
}

// 导入与复制均只保存明确的分镜字段，不继承外来状态或请求模型。
test("导入清单可编辑、可重新导出，复制分镜不会继承密钥和原图状态", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-import-"));
  try {
    const service = new AnimeService(root);
    const imported = await service.importStoryboard({ ...makeManifest(), apiKey: "never-save-key", status: "complete", completedFrames: 3, videoReady: true,
      frames: makeFrames(3).map((frame) => ({ ...frame, file: "../../private.png", revision: 99 })) });
    assert.equal(imported.status, "ready");
    assert.equal(imported.completedFrames, 0);
    assert.equal(imported.videoReady, false);
    assert.deepEqual(imported.frames, makeFrames(3));
    assert.equal((await service.manifest(imported.id)).style, "水彩动画");
    const duplicate = await service.duplicate(imported.id);
    assert.notEqual(duplicate.id, imported.id);
    assert.equal(duplicate.title, "小猫散步 · 副本");
    assert.equal(duplicate.consistency, imported.consistency);
    assert.deepEqual(duplicate.frames, imported.frames);
    await service.updateStoryboard(duplicate.id, { ...duplicate, title: "新的故事" });
    assert.equal((await service.get(imported.id)).title, "小猫散步");
    const saved = await readFile(join(root, imported.id, "project.json"), "utf8");
    assert.equal(saved.includes("never-save-key"), false);
    assert.equal(saved.includes("private.png"), false);
    assert.equal((await new AnimeService(root).get(duplicate.id)).title, "新的故事");
    const legacy = { ...makeManifest(), style: undefined };
    assert.equal((await service.importStoryboard(legacy)).style, "");
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 非法清单必须在创建任务目录之前被拒绝，不猜测字段或补齐分镜。
test("导入拒绝不完整分镜、错误尺寸和非法帧率", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-invalid-import-"));
  try {
    const service = new AnimeService(root);
    for (const input of [null, { ...makeManifest(), frameCount: 4 }, { ...makeManifest(), size: "auto" }, { ...makeManifest(), fps: 0 },
      { ...makeManifest(), fps: 241 }, { ...makeManifest(), prompt: " " }, { ...makeManifest(), style: 123 }]) {
      await assert.rejects(() => service.importStoryboard(input));
    }
    assert.equal((await service.list()).length, 0);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 用真实 PNG 和本地 HTTP 服务验证单帧重绘，过程中不请求外部模型。
test("单帧重绘原子替换、刷新版本并使旧影片失效，失败和暂停保留原图", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-redraw-"));
  const fixtures: Buffer[] = [];
  for (const color of ["red", "green", "blue", "yellow"]) {
    const result = await promisify(execFile)(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  const calls: Array<{ url: string; body: string }> = [];
  let nextImage = 0;
  let mode: "ok" | "fail" | "duplicate" | "block" = "ok";
  let imageRequested!: () => void;
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    calls.push({ url: req.url || "", body: Buffer.concat(chunks).toString() });
    if (mode === "block") { imageRequested(); return; }
    res.setHeader("Content-Type", "application/json");
    if (mode === "fail") { res.writeHead(429); res.end("{}"); return; }
    res.end(JSON.stringify({ data: [{ b64_json: fixtures[mode === "duplicate" ? 0 : nextImage++].toString("base64") }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "redraw-secret", model: "image-test" };
  const service = new AnimeService(root);
  let id = "";
  try {
    const created = await service.importStoryboard(makeManifest());
    id = created.id;
    await service.generate(id, credentials); await service.waitForIdle(id);
    assert.equal((await service.get(id)).status, "complete");
    await service.exportVideo(id, 24); await service.waitForIdle(id);
    assert.equal((await service.get(id)).videoReady, true);
    const first = await readFile(await service.frameFile(id, 1));
    const oldSecond = await readFile(await service.frameFile(id, 2));
    const third = await readFile(await service.frameFile(id, 3));
    const before = calls.length;
    let allowCleanup!: () => void;
    let cleanupStarted!: () => void;
    const cleaning = new Promise<void>((resolve) => { cleanupStarted = resolve; });
    const releaseCleanup = new Promise<void>((resolve) => { allowCleanup = resolve; });
    const originalRm = fileSystem.rm;
    // 阻塞成功后的临时文件清理，验证终态快照不会残留“正在重绘”标记。
    const cleanupMock = mock.method(fileSystem, "rm", async (...args: Parameters<typeof fileSystem.rm>) => {
      if (String(args[0]).endsWith("frame-0002.png.tmp")) { cleanupStarted(); await releaseCleanup; }
      return originalRm(...args);
    });
    try {
      await service.regenerate(id, 2, { ...credentials, prompt: "橙猫抬起前爪" });
      await cleaning;
      assert.equal((await service.get(id)).regeneratingFrame, undefined);
    } finally { allowCleanup(); await service.waitForIdle(id); cleanupMock.mock.restore(); }
    const changed = await service.get(id);
    assert.equal(changed.completedFrames, 3);
    assert.equal(changed.status, "complete");
    assert.equal(changed.frames[1].prompt, "橙猫抬起前爪");
    assert.equal(changed.frames[1].revision, 1);
    assert.equal(changed.videoReady, false);
    assert.equal(changed.video, undefined);
    assert.equal(calls.length, before + 1);
    assert.equal(calls.at(-1)?.url, "/v1/images/edits");
    assert.match(calls.at(-1)!.body, /frame-0001.png/);
    assert.match(calls.at(-1)!.body, /frame-0002.png/);
    assert.deepEqual(await readFile(await service.frameFile(id, 1)), first);
    assert.deepEqual(await readFile(await service.frameFile(id, 3)), third);
    const replacement = await readFile(await service.frameFile(id, 2));
    assert.notDeepEqual(replacement, oldSecond);
    await assert.rejects(() => service.videoFile(id));
    mode = "duplicate";
    await service.regenerate(id, 2, { ...credentials, prompt: "重复图片不应生效" }); await service.waitForIdle(id);
    assert.match((await service.get(id)).error, /重复|相同/);
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    mode = "fail";
    await service.regenerate(id, 2, { ...credentials, prompt: "失败不应生效" }); await service.waitForIdle(id);
    assert.equal((await service.get(id)).frames[1].prompt, "橙猫抬起前爪");
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    mode = "block";
    const started = new Promise<void>((resolve) => { imageRequested = resolve; });
    await service.regenerate(id, 2, { ...credentials, prompt: "暂停不应生效" });
    await started;
    await assert.rejects(() => service.regenerate(id, 1, { ...credentials, prompt: "不能并行修改" }));
    await assert.rejects(() => service.archive(id), /重绘/);
    await service.pause(id);
    assert.equal((await service.get(id)).status, "paused");
    assert.equal((await service.get(id)).regeneratingFrame, undefined);
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    // 精确暂停在原子替换的异步边界，取消返回前必须恢复原图和对应提示词。
    mode = "ok"; nextImage = 1;
    let allowRename!: () => void;
    let renameStarted!: () => void;
    const replacing = new Promise<void>((resolve) => { renameStarted = resolve; });
    const releaseRename = new Promise<void>((resolve) => { allowRename = resolve; });
    const originalRename = fileSystem.rename;
    let intercept = true;
    // 仅阻塞本测试任务当前帧的第一次提交，不影响 project.json 和回滚落盘。
    const renameMock = mock.method(fileSystem, "rename", async (source: Parameters<typeof fileSystem.rename>[0], target: Parameters<typeof fileSystem.rename>[1]) => {
      if (intercept && String(source).endsWith("frame-0002.png.tmp")) { intercept = false; renameStarted(); await releaseRename; }
      return originalRename(source, target);
    });
    try {
      await service.regenerate(id, 2, { ...credentials, prompt: "替换时暂停也不应生效" });
      await replacing;
      const signal = (service as unknown as { runs: Map<string, { controller: AbortController }> }).runs.get(id)!.controller.signal;
      // 监听真实取消事件，使替换边界测试不依赖固定延时或微任务次数。
      const aborted = new Promise<void>((resolve) => signal.addEventListener("abort", () => resolve(), { once: true }));
      const pausing = service.pause(id);
      await aborted;
      allowRename();
      await pausing;
      const cancelled = await service.get(id);
      assert.equal(cancelled.status, "paused");
      assert.equal(cancelled.frames[1].prompt, "橙猫抬起前爪");
      assert.equal(cancelled.frames[1].revision, 1);
      assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    } finally { allowRename(); renameMock.mock.restore(); }
    // 反向验证归档先开始的情况，阻塞清单落盘后不允许重绘混入新图片。
    let allowArchive!: () => void;
    let archiveStarted!: () => void;
    const archivingStarted = new Promise<void>((resolve) => { archiveStarted = resolve; });
    const releaseArchive = new Promise<void>((resolve) => { allowArchive = resolve; });
    const originalWrite = fileSystem.writeFile;
    // 只控制本次原图清单写入，实际 ZIP 仍由生产归档函数完成。
    const writeMock = mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (String(args[0]).endsWith("storyboard.json")) { archiveStarted(); await releaseArchive; }
      return originalWrite(...args);
    });
    const archiving = service.archive(id);
    try {
      await archivingStarted;
      await assert.rejects(() => service.regenerate(id, 2, { ...credentials, prompt: "归档时不可重绘" }), /归档/);
    } finally { allowArchive(); await archiving; writeMock.mock.restore(); }
    await assert.rejects(() => service.regenerate(id, 0, { ...credentials, prompt: "无效帧" }));
    await assert.rejects(() => service.regenerate(id, 2, { ...credentials, model: "another-model", prompt: "更换模型" }));
    await assert.rejects(() => service.regenerate(id, 2, { ...credentials, prompt: " " }));
    const copy = await service.duplicate(id);
    assert.equal(copy.completedFrames, 0);
    assert.equal(copy.frames[1].revision, undefined);
    assert.equal(copy.imageModel, undefined);
    assert.equal((await readFile(join(root, id, "project.json"), "utf8")).includes(credentials.apiKey), false);
  } finally {
    if (id) await service.pause(id);
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await rm(root, { recursive: true, force: true });
  }
});

// 上下文连线使用真实 HTTP 和末帧快照，每个后续片段的改动要求互不覆盖。
test("上下文连线独立保存每段要求，并用于分镜、首帧编辑和重绘", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-"));
  const fixtures: Buffer[] = [];
  for (const color of ["red", "green", "blue", "yellow", "purple"]) {
    const result = await promisify(execFile)(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  const calls: Array<{ url: string; body: Buffer }> = [];
  let imageIndex = 0;
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    calls.push({ url: req.url || "", body: Buffer.concat(chunks) });
    res.setHeader("Content-Type", "application/json");
    if (req.url?.endsWith("chat/completions")) res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "后续片段", consistency: "沿用橙猫与服装", frames: makeFrames(1) }) } }] }));
    else res.end(JSON.stringify({ data: [{ b64_json: fixtures[imageIndex++].toString("base64") }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "context-secret", model: "context-images" };
  const service = new AnimeService(root);
  try {
    const source = await service.importStoryboard({ ...makeManifest(), frameCount: 1, frames: makeFrames(1) });
    await service.generate(source.id, credentials); await service.waitForIdle(source.id);
    const createInput = { prompt: "继续小猫的故事", style: "水彩动画", frameCount: 1, fps: 24, size: "1024x1024", planner: credentials };
    const first = await service.create({ ...createInput, context: { projectId: source.id, instruction: "保持角色，改成跑步" } });
    await service.waitForIdle(first.id);
    const second = await service.create({ ...createInput, context: { projectId: source.id, instruction: "镜头拉近，角色回头" } });
    await service.waitForIdle(second.id);
    const firstContext = (await service.get(first.id)).context;
    assert.equal(firstContext?.projectId, source.id);
    assert.equal(firstContext?.instruction, "保持角色，改成跑步");
    assert.equal((await service.get(second.id)).context?.instruction, "镜头拉近，角色回头");
    const plannerCalls = calls.filter((call) => call.url.endsWith("chat/completions"));
    assert.match(plannerCalls[0].body.toString(), /保持角色，改成跑步/);
    assert.match(plannerCalls[0].body.toString(), /小猫散步|橙猫向右行走/);
    assert.match(plannerCalls[0].body.toString(), /橙猫，固定机位/);
    const snapshot = await readFile(await service.contextFile(first.id));
    assert.deepEqual(snapshot, fixtures[0]);
    const beforeSave = calls.length;
    await service.updateContext(first.id, { projectId: source.id, instruction: "保持橙猫，改成跳跃" });
    assert.equal(calls.length, beforeSave);
    await service.generate(first.id, credentials); await service.waitForIdle(first.id);
    assert.equal(calls.at(-1)?.url, "/v1/images/edits");
    assert.match(calls.at(-1)!.body.toString(), /保持橙猫，改成跳跃/);
    assert.match(calls.at(-1)!.body.toString(), /context.png/);
    assert.ok(calls.at(-1)!.body.includes(snapshot));
    await service.generate(second.id, credentials); await service.waitForIdle(second.id);
    await service.updateContext(first.id, { projectId: source.id, instruction: "把背景改为黄昏，保留服装" });
    assert.equal((await service.get(second.id)).context?.instruction, "镜头拉近，角色回头");
    const copy = await service.duplicate(first.id);
    assert.equal(copy.context?.instruction, "把背景改为黄昏，保留服装");
    assert.deepEqual(await readFile(await service.contextFile(copy.id)), snapshot);
    // 上文后来重绘不会改变已复制给下文的末帧快照。
    await service.regenerate(source.id, 1, { ...credentials, prompt: "上文换一个姿态" }); await service.waitForIdle(source.id);
    assert.deepEqual(await readFile(await service.contextFile(first.id)), snapshot);
    await service.regenerate(first.id, 1, { ...credentials, prompt: "小猫在黄昏跳跃" }); await service.waitForIdle(first.id);
    assert.match(calls.at(-1)!.body.toString(), /把背景改为黄昏，保留服装/);
    assert.ok(calls.at(-1)!.body.includes(snapshot));
    const backup = await readFile(await service.archive(first.id));
    assert.ok(backup.includes(Buffer.from("context.png")));
    assert.ok(backup.includes(snapshot));
    await assert.rejects(() => service.updateContext(first.id, { projectId: second.id, instruction: "不可更换已生成片段的上文" }));
    await assert.rejects(() => service.clearContext(first.id));
    await assert.rejects(() => service.updateContext(source.id, { projectId: source.id, instruction: "不能自连" }));
    const draft = await service.importStoryboard({ ...makeManifest(), frameCount: 1, frames: makeFrames(1) });
    await service.updateContext(draft.id, { projectId: source.id, instruction: "先关联，再解除" });
    assert.equal((await service.get(draft.id)).context?.projectId, source.id);
    let allowStoryboardSave!: () => void;
    let storyboardWriting!: () => void;
    const writingStoryboard = new Promise<void>((resolve) => { storyboardWriting = resolve; });
    const releaseStoryboard = new Promise<void>((resolve) => { allowStoryboardSave = resolve; });
    const originalWrite = fileSystem.writeFile;
    let intercept = true;
    // 分镜落盘期间，其他编辑和付费请求必须被同一任务锁拒绝。
    const writeMock = mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (intercept && String(args[0]) === join(root, draft.id, "project.json.tmp")) { intercept = false; storyboardWriting(); await releaseStoryboard; }
      return originalWrite(...args);
    });
    const savingStoryboard = service.updateStoryboard(draft.id, { title: "编辑后的分镜", consistency: "保留橙猫", frames: makeFrames(1) });
    try {
      await writingStoryboard;
      await assert.rejects(() => service.updateContext(draft.id, { projectId: source.id, instruction: "分镜保存中不可写入" }), /处理|保存/);
      await assert.rejects(() => service.generate(draft.id, credentials), /处理/);
    } finally { allowStoryboardSave(); await savingStoryboard; writeMock.mock.restore(); }
    await service.clearContext(draft.id);
    assert.equal((await service.get(draft.id)).context, undefined);
    await assert.rejects(() => service.contextFile(draft.id));
    await assert.rejects(() => service.updateContext(draft.id, { projectId: copy.id, instruction: "上文原画尚未完成" }));
    await assert.rejects(() => service.updateContext(draft.id, { projectId: source.id, instruction: "x".repeat(16001) }));
    assert.equal((await new AnimeService(root).get(first.id)).context?.instruction, "把背景改为黄昏，保留服装");
    assert.equal((await readFile(join(root, first.id, "project.json"), "utf8")).includes(credentials.apiKey), false);
  } finally {
    for (const item of await service.list()) await service.pause(item.id);
    server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve()));
    await rm(root, { recursive: true, force: true });
  }
});

// 图片请求阻塞时用真实连接验证中止，重启后不自动再次调用模型。
test("暂停会取消当前生图，服务重启不自动恢复付费请求", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-pause-"));
  let requests = 0;
  let imageRequested!: () => void;
  const imageStarted = new Promise<void>((resolve) => { imageRequested = resolve; });
  const server = createServer(async (req, res) => {
    for await (const chunk of req) { /* 完整接收请求，确保中止发生在服务端已收到请求后。 */ }
    requests++;
    if (req.url?.endsWith("chat/completions")) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "暂停验证", consistency: "橙猫，固定机位", frames: makeFrames(2) }) } }] }));
    } else imageRequested();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "pause-secret", model: "test" };
  try {
    const service = new AnimeService(root);
    const created = await service.create({ prompt: "橙猫散步", frameCount: 2, fps: 240, size: "1536x864", style: "动画", planner: credentials });
    await service.waitForIdle(created.id);
    await service.generate(created.id, credentials);
    await imageStarted;
    const restored = new AnimeService(root);
    assert.equal((await restored.get(created.id)).status, "paused");
    const paused = await service.pause(created.id);
    assert.equal(paused.status, "paused");
    assert.equal(paused.completedFrames, 0);
    assert.equal(requests, 2);
    await assert.rejects(() => service.exportVideo(created.id, 240));
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    // 此目录由本测试以 mkdtemp 创建，只清理本次隔离目录。
    await rm(root, { recursive: true, force: true });
  }
});

// 通过真实本地 HTTP 服务验证请求协议、失败补帧与密钥不落盘。
test("模型失败保留原图，补帧携带首帧与上一帧，重启保留任务", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-test-"));
  const calls: Array<{ url: string; body: string }> = [];
  let failEdit = true;
  const fixtures: Buffer[] = [];
  // 已有 FFmpeg 生成真实 PNG 测试输入，便于随后验证视频实际解码结果。
  for (const color of ["red", "green", "blue"]) {
    const result = await promisify(execFile)(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1536x864`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  let imageIndex = 0;
  // 模拟文字与图片接口，后续图片附加不同元数据，避免复用同一张图。
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = Buffer.concat(chunks).toString();
    calls.push({ url: req.url || "", body });
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/v1/chat/completions") {
      res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "小猫散步", consistency: "橙猫、固定机位、彩色", frames: makeFrames(3) }) } }] }));
    } else if (req.url === "/v1/images/edits" && failEdit) {
      res.statusCode = 429;
      res.end(JSON.stringify({ error: { message: "too many requests" } }));
    } else {
      res.end(JSON.stringify({ data: [{ b64_json: fixtures[imageIndex++].toString("base64") }] }));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as { port: number };
  const credentials = { baseUrl: `http://127.0.0.1:${address.port}/v1`, apiKey: "secret-anime-test", model: "image-test" };
  try {
    const service = new AnimeService(root);
    const created = await service.create({ prompt: "橙猫向右行走", frameCount: 3, fps: 120, size: "1536x864", style: "日系动画", planner: credentials });
    await service.waitForIdle(created.id);
    assert.equal((await service.get(created.id)).status, "ready");
    await service.generate(created.id, credentials);
    await service.waitForIdle(created.id);
    const failed = await service.get(created.id);
    assert.equal(failed.status, "failed");
    assert.equal(failed.completedFrames, 1);
    failEdit = false;
    await service.generate(created.id, credentials);
    await service.waitForIdle(created.id);
    const finished = await service.get(created.id);
    assert.equal(finished.status, "complete");
    assert.equal(finished.completedFrames, 3);
    assert.equal(calls.filter((call) => call.url.endsWith("generations")).length, 1);
    const edits = calls.filter((call) => call.url.endsWith("edits"));
    assert.match(edits[edits.length - 1].body, /frame-0001.png/);
    assert.match(edits[edits.length - 1].body, /frame-0002.png/);
    assert.equal((await readFile(join(root, created.id, "project.json"), "utf8")).includes(credentials.apiKey), false);
    const restored = new AnimeService(root);
    assert.equal((await restored.get(created.id)).completedFrames, 3);
    await assert.rejects(() => service.get("../secret"));
    // 逐一实测高帧率，核对实际解码结果，而非仅比较传给编码器的参数。
    for (const fps of [60, 120, 240]) {
      await service.exportVideo(created.id, fps);
      await service.waitForIdle(created.id);
      const exported = await service.get(created.id);
      assert.equal(exported.status, "complete", exported.error);
      assert.equal(exported.video?.frameCount, 3);
      assert.equal(exported.video?.fps, fps);
      assert.ok(Math.abs(exported.video!.duration - 3 / fps) < 0.002);
      assert.ok((await readFile(await service.videoFile(created.id))).length > 0);
    }
    const archive = await service.archive(created.id);
    assert.equal((await readFile(archive)).readUInt32LE(0), 0x04034b50);
    await assert.rejects(() => service.exportVideo(created.id, 241));
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    // 仅清理本测试创建且位于系统临时目录的独立目录。
    await rm(root, { recursive: true, force: true });
  }
});
