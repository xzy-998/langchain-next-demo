import { strict as assert } from "node:assert";
import { test } from "node:test";
import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { AnimeSettingsService } from "./anime-settings.service";

// 测试与后端共用 FFmpeg 回退链：环境变量、项目内 ffmpeg-static、系统 PATH。
function ffmpegBinary() { return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg"; }
const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `小猫向右行走，第 ${index + 1} 个连续姿态` }));
const makeManifest = (count = 3) => ({ title: "小猫散步", prompt: "橙猫向右行走", style: "水彩动画", frameCount: count, fps: 24, size: "1024x1024", consistency: "橙猫，固定机位", frames: makeFrames(count) });

// 用 FFmpeg 生成纯色 PNG 作为原画测试输入。
async function colorPng(color: string, size = "1024x1024") {
  return (await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true })).stdout;
}

// 在测试目录写入带已完成原画的来源片段，供缩略图、版本、备份与剪辑测试复用。
async function seedProject(root: string, service: AnimeService, colors: string[], options: { fps?: number; size?: string; status?: "complete" | "partial" } = {}) {
  const size = options.size || "1024x1024";
  const source = await service.importStoryboard({ ...makeManifest(colors.length), fps: options.fps ?? 2, size });
  for (const [index, color] of colors.entries()) await writeFile(join(root, source.id, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`), await colorPng(color, size));
  const completedFrames = options.status === "partial" ? Math.max(0, colors.length - 1) : colors.length;
  await writeFile(join(root, source.id, "project.json"), JSON.stringify({ ...source, completedFrames, status: options.status === "partial" ? "paused" : "complete", imageModel: "image-model", imageBaseUrl: "https://provider.example/v1", imageApi: "images" }));
  return { id: source.id, frameCount: colors.length, size };
}

// 瞬时上游错误自动退避重试，不可重试的状态立即失败，日志不包含密钥。
test("模型瞬时错误自动重试，永久错误立即失败，请求日志已脱敏", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-retry-"));
  const previousDelay = process.env.ANIME_RETRY_DELAY_MS;
  process.env.ANIME_RETRY_DELAY_MS = "5";
  try {
    const service = new AnimeService(root);
    const planner = { baseUrl: "https://provider.example/v1", apiKey: "retry-secret", model: "writer" };
    let calls = 0;
    const mockFetch = context.mock.method(globalThis, "fetch", async () => {
      calls++;
      if (calls === 1) return Response.json({ error: { message: "service busy" } }, { status: 503 });
      if (calls === 2) return Response.json({ error: { message: "rate limited retry-secret" } }, { status: 429 });
      return Response.json({ choices: [{ message: { content: JSON.stringify({ title: "重试成功", consistency: "固定机位", frames: makeFrames(1) }) } }] });
    });
    const created = await service.create({ prompt: "小猫奔跑", style: "水彩", frameCount: 1, fps: 24, size: "1024x1024", planner });
    await service.waitForIdle(created.id);
    const project = await service.get(created.id);
    assert.equal(project.status, "ready", project.error);
    assert.equal(project.title, "重试成功");
    assert.equal(calls, 3);
    const logs = service.listRequestLogs();
    assert.equal(logs.length, 3);
    assert.equal(logs[0].ok, true);
    assert.equal(logs[2].ok, false);
    assert.equal(logs[2].status, 503);
    assert.ok(logs[1].error?.includes("[已隐藏]"));
    assert.equal(JSON.stringify(logs).includes("retry-secret"), false);
    mockFetch.mock.restore();

    // 鉴权错误不能重试，只发出一次请求。
    let authCalls = 0;
    context.mock.method(globalThis, "fetch", async () => { authCalls++; return Response.json({ error: { message: "denied" } }, { status: 401 }); });
    const rejected = await service.create({ prompt: "小猫奔跑", style: "水彩", frameCount: 1, fps: 24, size: "1024x1024", planner });
    await service.waitForIdle(rejected.id);
    assert.equal((await service.get(rejected.id)).status, "failed");
    assert.match((await service.get(rejected.id)).error, /HTTP 401/);
    assert.equal(authCalls, 1);
  } finally {
    if (previousDelay === undefined) delete process.env.ANIME_RETRY_DELAY_MS; else process.env.ANIME_RETRY_DELAY_MS = previousDelay;
    await rm(root, { recursive: true, force: true });
  }
});

// 重试等待期间暂停会立即结束等待，不发射新请求。
test("重试等待期间暂停任务立即生效", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-retry-pause-"));
  const previousDelay = process.env.ANIME_RETRY_DELAY_MS;
  process.env.ANIME_RETRY_DELAY_MS = "60000";
  try {
    const service = new AnimeService(root);
    let calls = 0;
    context.mock.method(globalThis, "fetch", async () => { calls++; return Response.json({ error: { message: "busy" } }, { status: 503 }); });
    const created = await service.create({ prompt: "小猫奔跑", style: "水彩", frameCount: 1, fps: 24, size: "1024x1024", planner: { baseUrl: "https://provider.example/v1", apiKey: "pause-secret", model: "writer" } });
    for (let wait = 0; wait < 200 && calls === 0; wait++) await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(calls, 1);
    const paused = await service.pause(created.id);
    assert.equal(paused.status, "paused");
    assert.equal(calls, 1);
  } finally {
    if (previousDelay === undefined) delete process.env.ANIME_RETRY_DELAY_MS; else process.env.ANIME_RETRY_DELAY_MS = previousDelay;
    await rm(root, { recursive: true, force: true });
  }
});

// 重绘保留历史版本，可读取、恢复并让影片失效；缩略图按版本生成小尺寸 PNG。
test("重绘保留历史版本并可恢复，帧缩略图生成缓存", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-history-"));
  try {
    const anime = new AnimeService(root);
    const source = await seedProject(root, anime, ["red", "blue"]);
    const originalFrame = await readFile(join(root, source.id, "frames", "frame-0002.png"));
    const green = await colorPng("green", "1024x1024");
    context.mock.method(globalThis, "fetch", async () => Response.json({ data: [{ b64_json: green.toString("base64") }] }));
    const service = new AnimeService(root);
    const planner = { baseUrl: "https://provider.example/v1", apiKey: "history-secret", model: "image-model", imageApi: "images" as const };
    await service.regenerate(source.id, 2, { ...planner, prompt: "改成绿色" });
    await service.waitForIdle(source.id);
    const regenerated = await service.get(source.id);
    assert.equal(regenerated.error, "");
    assert.equal(regenerated.frames[1].revision, 1);
    assert.deepEqual(await readFile(join(root, source.id, "frames", "frame-0002.png")), green);
    const history = await service.frameHistory(source.id, 2);
    assert.equal(history.current, 1);
    assert.deepEqual(history.versions.map((item) => [item.revision, item.current]), [[1, true], [0, false]]);
    assert.deepEqual(await readFile(await service.historyFrameFile(source.id, 2, 0)), originalFrame);
    await assert.rejects(() => service.historyFrameFile(source.id, 2, 1), /历史版本不存在/);
    const restored = await service.restoreFrameVersion(source.id, 2, 0);
    assert.equal(restored.frames[1].revision, 2);
    assert.deepEqual(await readFile(join(root, source.id, "frames", "frame-0002.png")), originalFrame);
    const afterRestore = await service.frameHistory(source.id, 2);
    assert.deepEqual(afterRestore.versions.map((item) => [item.revision, item.current]), [[2, true], [1, false]]);
    await assert.rejects(() => service.restoreFrameVersion(source.id, 2, 0), /历史版本不存在/);
    const thumb = await service.frameThumbnail(source.id, 2);
    const thumbBytes = await readFile(thumb);
    assert.equal(thumbBytes.readUInt32BE(16), 320);
    assert.equal(await service.frameThumbnail(source.id, 2), thumb);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 参考图随生图请求发送并带名称说明，复制片段会复制参考图，移除后不再使用。
test("项目参考图随生图发送并在复制时保留", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-reference-"));
  try {
    const anime = new AnimeService(root);
    const project = await anime.importStoryboard(makeManifest(1));
    const referenceBytes = await colorPng("purple", "64x64");
    const upload = join(root, "reference.png");
    await writeFile(upload, referenceBytes);
    await assert.rejects(() => anime.addReference(project.id, "character", "", { path: upload }), /名称/);
    await writeFile(upload, Buffer.from("not a png"));
    await assert.rejects(() => anime.addReference(project.id, "character", "少女", { path: upload }), /PNG/);
    await writeFile(upload, referenceBytes);
    const withReference = await anime.addReference(project.id, "character", "少女", { path: upload });
    assert.equal(withReference.references?.length, 1);
    assert.equal(withReference.references?.[0].kind, "character");
    assert.deepEqual(await readFile(await anime.referenceFile(project.id, withReference.references![0].id)), referenceBytes);
    const copy = await anime.duplicate(project.id);
    assert.equal(copy.references?.length, 1);
    assert.deepEqual(await readFile(await anime.referenceFile(copy.id, copy.references![0].id)), referenceBytes);

    const generated = await colorPng("orange", "1024x1024");
    let sentPrompt = ""; let sentFiles: string[] = [];
    context.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, init?: RequestInit) => {
      const form = init?.body as FormData;
      sentPrompt = String(form.get("prompt"));
      sentFiles = form.getAll("image[]").map((item) => (item as File).name);
      return Response.json({ data: [{ b64_json: generated.toString("base64") }] });
    });
    const planner = { baseUrl: "https://provider.example/v1", apiKey: "ref-secret", model: "image-model", imageApi: "images" as const };
    await anime.generate(project.id, planner);
    await anime.waitForIdle(project.id);
    const done = await anime.get(project.id);
    assert.equal(done.status, "complete", done.error);
    assert.match(sentPrompt, /reference-1\.png 为角色参考「少女」/);
    assert.deepEqual(sentFiles, ["reference-1.png"]);
    const removed = await anime.removeReference(project.id, withReference.references![0].id);
    assert.equal(removed.references, undefined);
    await assert.rejects(() => anime.referenceFile(project.id, withReference.references![0].id), /参考图不存在/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 制作记录可重命名和打标签，队列列出可继续或失败任务，批量删除逐项报告引用冲突。
test("制作记录改名、标签、任务队列与批量删除", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-records-"));
  try {
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const first = await anime.importStoryboard(makeManifest(1));
    const second = await anime.importStoryboard(makeManifest(1));
    const updated = await anime.updateProject(first.id, { title: "  黄昏天台  ", tags: ["#黄昏", "夜景", "黄昏"] });
    assert.equal(updated.title, "黄昏天台");
    assert.deepEqual(updated.tags, ["黄昏", "夜景"]);
    await assert.rejects(() => anime.updateProject(first.id, { title: "  " }), /标题/);
    await assert.rejects(() => anime.updateProject(first.id, { tags: ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"] }), /标签/);
    assert.equal((await new AnimeService(root).get(first.id)).title, "黄昏天台");

    context.mock.method(globalThis, "fetch", async () => Response.json({ error: { message: "denied" } }, { status: 403 }));
    await anime.generate(second.id, { baseUrl: "https://provider.example/v1", apiKey: "queue-secret", model: "image-model", imageApi: "images" });
    await anime.waitForIdle(second.id);
    assert.equal((await anime.get(second.id)).status, "failed");
    const tasks = await anime.tasks();
    const failedTask = tasks.find((item) => item.id === second.id);
    assert.ok(failedTask);
    assert.equal(failedTask?.status, "failed");
    assert.equal(failedTask?.framesReady, true);
    assert.match(failedTask?.error || "", /HTTP 403/);
    assert.equal(tasks.some((item) => item.id === first.id), false);

    const removed = await edits.removeProjects([first.id, second.id, "missing-id"]);
    assert.deepEqual(removed.deleted.sort(), [first.id, second.id].sort());
    assert.equal(removed.failed.length, 1);
    assert.equal(removed.failed[0].id, "missing-id");
    assert.deepEqual(await anime.list(), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 备份包可恢复为独立片段，保留原画、上下文快照、参考图与标签；损坏文件明确拒绝。
test("备份导出后可恢复为独立片段，损坏备份被拒绝", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-backup-"));
  try {
    const anime = new AnimeService(root);
    const source = await seedProject(root, anime, ["red", "blue"]);
    const restoredService = new AnimeService(root);
    const draft = await restoredService.importStoryboard(makeManifest(2));
    await restoredService.updateContext(draft.id, { projectId: source.id, instruction: "把背景改为黄昏" });
    await restoredService.updateProject(draft.id, { tags: ["续篇"] });
    const referenceBytes = await colorPng("yellow", "64x64");
    const upload = join(root, "ref.png");
    await writeFile(upload, referenceBytes);
    const referenced = await restoredService.addReference(draft.id, "style", "赛璐璐", { path: upload });
    const backup = await restoredService.backup(draft.id);
    const copyPath = join(root, "import-draft.zip");
    await copyFile(backup, copyPath);
    const imported = await restoredService.importBackup({ path: copyPath });
    assert.notEqual(imported.id, draft.id);
    assert.equal(imported.title, draft.title);
    assert.equal(imported.references?.length, 1);
    assert.equal(imported.references?.[0].name, "赛璐璐");
    assert.deepEqual(await readFile(join(root, imported.id, "references", `${referenced.references![0].id}.png`)), referenceBytes);
    assert.equal(imported.context?.instruction, "把背景改为黄昏");
    assert.equal(imported.context?.frameIndex, 2);
    assert.deepEqual(imported.tags, ["续篇"]);
    assert.equal(imported.completedFrames, 0);

    const sourceBackup = await restoredService.backup(source.id);
    const sourceCopy = join(root, "import-source.zip");
    await copyFile(sourceBackup, sourceCopy);
    const restored = await restoredService.importBackup({ path: sourceCopy });
    assert.notEqual(restored.id, source.id);
    assert.equal(restored.completedFrames, 2);
    assert.equal(restored.status, "complete");
    assert.deepEqual(await readFile(join(root, restored.id, "frames", "frame-0001.png")), await colorPng("red"));
    assert.deepEqual(await readFile(join(root, restored.id, "frames", "frame-0002.png")), await colorPng("blue"));

    const broken = join(root, "broken.zip");
    await writeFile(broken, "not a zip");
    await assert.rejects(() => restoredService.importBackup({ path: broken }), /ZIP/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 波形对音频素材输出固定桶峰值；无音轨时明确报错。
test("媒体波形输出真实峰值", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-waveform-"));
  const ffmpeg = promisify(execFile);
  try {
    const input = join(root, "tone.wav");
    await ffmpeg(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=1", input], { windowsHide: true });
    const media = new AnimeMediaService(root);
    const asset = await media.importFile("audio", { path: input }, "提示音.wav");
    const { peaks } = await media.waveform(asset.id);
    assert.equal(peaks.length, 320);
    assert.ok(peaks.some((value) => value > 0.05));
    assert.ok(peaks.every((value) => value >= 0 && value <= 1));
    const cached = await media.waveform(asset.id);
    assert.deepEqual(cached.peaks, peaks);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 剪辑新增叠化转场、镜头运动、字幕字体/粗体/描边、响度标准化与原声闪避，并支持 WebM 导出。
test("剪辑导出自定义转场、镜头运动、字幕样式、音频增强与 WebM", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-edit-extra-"));
  const ffmpeg = promisify(execFile);
  try {
    const anime = new AnimeService(root);
    const first = await seedProject(root, anime, ["red", "green", "blue"], { fps: 2 });
    const second = await seedProject(root, anime, ["green", "red", "blue"], { fps: 4 });
    const media = new AnimeMediaService(root);
    const videoInput = join(root, "voice.mp4"); const audioInput = join(root, "music.wav");
    await ffmpeg(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=12:d=1", "-f", "lavfi", "-i", "sine=frequency=330:duration=1", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", videoInput], { windowsHide: true });
    await ffmpeg(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=2", audioInput], { windowsHide: true });
    const video = await media.importFile("video", { path: videoInput }, "有声视频.mp4");
    const music = await media.importFile("audio", { path: audioInput }, "配乐.wav");
    const edits = new AnimeEditService(new AnimeService(root), media, root);
    const baseClips = [
      { id: "clip-a", projectId: first.id, sourceFps: 2, startFrame: 1, endFrame: 3, speed: 1 },
      { id: "clip-b", projectId: second.id, sourceFps: 4, startFrame: 1, endFrame: 3, speed: 1 },
    ];
    const baseDraft = { title: "增强剪辑", fps: 6, size: "1024x1024", clips: baseClips };
    for (const invalid of [
      { ...baseDraft, clips: [{ ...baseClips[0], transition: 0.5 }, baseClips[1]] },
      { ...baseDraft, clips: [baseClips[0], { ...baseClips[1], transition: 1.5 }] },
      { ...baseDraft, clips: [{ ...baseClips[0], motion: "spin" }] },
      { ...baseDraft, crf: 40 },
      { ...baseDraft, format: "gif" },
      { ...baseDraft, subtitles: [{ id: "cap", startTime: 0, endTime: 0.5, text: "你好", fontSize: 4, color: "#ffffff", position: "bottom", background: false, font: "comic" }] },
    ]) await assert.rejects(() => edits.create(invalid));
    const draft = {
      ...baseDraft, format: "mp4", crf: 20, preset: "veryfast", normalizeAudio: true, ducking: true,
      clips: [
        { ...baseClips[0], motion: "zoomIn", fadeIn: 0.2 },
        { ...baseClips[1], transition: 0.3 },
        { id: "clip-c", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 30, speed: 2, volume: 1 },
      ],
      audio: [{ id: "music-clip", mediaId: music.id, startTime: 0, sourceStart: 0, sourceEnd: 1, duration: 2, volume: 0.4, loop: true, fadeIn: 0, fadeOut: 0.2 }],
      subtitles: [{ id: "cap-one", startTime: 0.2, endTime: 1.6, text: "你好，转场", fontSize: 5, color: "#ffffff", position: "bottom", background: true, font: "song", fontWeight: "bold", outline: false }],
    };
    const created = await edits.create(draft);
    assert.equal(created.format, "mp4");
    assert.equal(created.clips[1].transition, 0.3);
    assert.equal(created.clips[0].motion, "zoomIn");
    assert.equal(created.subtitles?.[0].fontWeight, "bold");
    await edits.exportVideo(created.id, created.revision); await edits.waitForIdle(created.id);
    const done = await edits.get(created.id);
    // 叠化 2 帧后总输出帧数：clip-a 9 帧 + clip-b 5 帧（叠化 2 帧）+ clip-c 3 帧 = 15 帧。
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.video?.frameCount, 15);
    assert.equal(done.video?.format, "mp4");
    const file = await edits.videoFile(created.id);
    const audio = await ffmpeg(ffmpegBinary(), ["-v", "error", "-i", file, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    assert.ok(audio.stdout.length >= 2 * 8000 * 2, "响度标准化与闪避后仍须输出音频");
    assert.ok(audio.stdout.some((value) => value > 10), "成品须包含真实音频样本");
    const frames = await ffmpeg(ffmpegBinary(), ["-v", "error", "-i", file, "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 4096 });
    assert.equal(frames.stdout.length, 15 * 3);
    // 首帧处于淡入起点接近黑色，随后为红色首帧；推近镜头保持纯色画面中心颜色。
    assert.ok(frames.stdout[0] < 60, "淡入首帧应接近黑色");
    assert.ok(frames.stdout[3] > 200 && frames.stdout[5] < 40, "第 2 帧应为红色原画");
    assert.ok(frames.stdout[4 * 3 + 1] > 80, "第 5 帧应为绿色原画");

    // WebM 导出使用 VP9，文件名与记录格式一致。
    const webmDraft = { title: "WebM 片段", fps: 12, size: "1024x1024", format: "webm", crf: 30, preset: "veryfast", clips: [{ id: "only", projectId: first.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 }] };
    const webm = await edits.create(webmDraft);
    await edits.exportVideo(webm.id, webm.revision); await edits.waitForIdle(webm.id);
    const webmDone = await edits.get(webm.id);
    assert.equal(webmDone.status, "complete", webmDone.error);
    assert.equal(webmDone.video?.format, "webm");
    assert.equal(webmDone.video?.frameCount, 12);
    const webmFile = await edits.videoFile(webm.id);
    assert.ok(webmFile.endsWith("edited.webm"));
    const probe = await ffmpeg(ffmpegBinary(), ["-hide_banner", "-i", webmFile, "-f", "null", "-"], { encoding: "utf8", windowsHide: true }).catch((error) => ({ stderr: String(error.stderr || error) }));
    assert.match((probe as { stderr?: string }).stderr || "", /vp9/i);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 原片段 MP4 导出支持 WebM 格式和可调画质，非法参数在入口拒绝。
test("原片段导出支持 WebM 与画质参数", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-export-extra-"));
  try {
    const anime = new AnimeService(root);
    const source = await seedProject(root, anime, ["red", "blue"], { fps: 2 });
    const service = new AnimeService(root);
    await assert.rejects(() => service.exportVideo(source.id, 2, { crf: 99 }), /画质/);
    await assert.rejects(() => service.exportVideo(source.id, 2, { format: "mkv" as never }), /格式/);
    await service.exportVideo(source.id, 2, { format: "webm", crf: 30, preset: "veryfast" });
    await service.waitForIdle(source.id);
    const done = await service.get(source.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.video?.format, "webm");
    assert.equal(done.video?.frameCount, 2);
    assert.ok((await service.videoFile(source.id)).endsWith("film.webm"));
    assert.ok((await readFile(await service.videoFile(source.id))).length > 0);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 多套模型连接配置随加密设置保存，可切换当前配置并丢弃无效项。
test("多套模型连接配置加密保存与切换", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-profiles-"));
  const original = process.env.ANIME_SETTINGS_DIR;
  process.env.ANIME_SETTINGS_DIR = root;
  try {
    const settings = new AnimeSettingsService();
    const planner = { baseUrl: "https://planner.example/v1", apiKey: "main-secret-key", model: "writer", textVerified: true };
    const profiles = [
      { id: "profile-main", name: "主模型", planner },
      { id: "profile-backup", name: "备用模型", planner: { ...planner, model: "writer-lite", apiKey: "backup-secret-key" } },
      { id: "bad id", name: "无效编号", planner },
      { id: "profile-main", name: "重复编号", planner },
    ];
    const saved = await settings.save({ planner, profiles, activeProfileId: "profile-backup" });
    assert.deepEqual(saved.profiles.map((item) => item.id), ["profile-main", "profile-backup"]);
    assert.equal(saved.activeProfileId, "profile-backup");
    const restored = await new AnimeSettingsService().load();
    assert.deepEqual(restored.profiles.map((item) => item.name), ["主模型", "备用模型"]);
    assert.equal(restored.profiles[1].planner.apiKey, "backup-secret-key");
    assert.equal(restored.profiles[1].planner.textVerified, true);
    assert.equal(restored.activeProfileId, "profile-backup");
    const cleared = await settings.save({ planner, profiles, activeProfileId: "missing" });
    assert.equal(cleared.activeProfileId, undefined);
    const encrypted = await readFile(join(root, "config", "anime-model-settings.json.enc"), "utf8");
    assert.equal(encrypted.includes("main-secret-key"), false);
    assert.equal(encrypted.includes("backup-secret-key"), false);
  } finally {
    if (original === undefined) delete process.env.ANIME_SETTINGS_DIR; else process.env.ANIME_SETTINGS_DIR = original;
    await rm(root, { recursive: true, force: true });
  }
});
