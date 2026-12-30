import "reflect-metadata";
import { strict as assert } from "node:assert";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, request as httpRequest, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { bootstrap } from "../main";

const environmentKeys = ["ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR", "ANIME_RETRY_DELAY_MS", "ANIME_FFMPEG_PATH", "ANIME_BROWSER_PATH"] as const;
type RunningServer = { app: Awaited<ReturnType<typeof bootstrap>>; baseUrl: string; port: number };

function snapshotEnvironment() {
  return new Map<string, string | undefined>(environmentKeys.map((key) => [key, process.env[key]]));
}

function restoreEnvironment(previous: Map<string, string | undefined>) {
  for (const [key, value] of previous) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

function configureTemporaryEnvironment(root: string) {
  process.env.ANIME_OUTPUT_DIR = join(root, "output");
  process.env.ANIME_SETTINGS_DIR = join(root, "settings");
  process.env.ANIME_RETRY_DELAY_MS = "5";
}

async function startRunningServer(): Promise<RunningServer> {
  const app = await bootstrap({ port: 0 });
  const address = app.getHttpServer().address() as AddressInfo;
  assert.ok(address && typeof address !== "string");
  return { app, baseUrl: `http://127.0.0.1:${address.port}`, port: address.port };
}

async function closeHttpServer(server: Server) {
  server.closeAllConnections();
  await new Promise<void>((resolveClose) => server.close(() => resolveClose()));
}

async function readJson(response: Response): Promise<any> {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : undefined;
  } catch {
    return text;
  }
}

async function jsonRequest(baseUrl: string, path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) {
  const requestHeaders: Record<string, string> = { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers };
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    ...(Object.keys(requestHeaders).length ? { headers: requestHeaders } : {}),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = text;
  }
  return { status: response.status, headers: response.headers, data, text };
}

function assertError(result: { status: number; data: any }, status: number, pattern?: RegExp) {
  assert.equal(result.status, status, `期望 HTTP ${status}，实际 ${result.status}：${JSON.stringify(result.data)}`);
  assert.equal(typeof result.data?.error, "string", `错误响应应包含 error 字段：${JSON.stringify(result.data)}`);
  if (pattern) assert.match(result.data.error, pattern);
}

function ffmpegBinary() {
  return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg";
}

async function ffmpegBuffer(args: string[]): Promise<Buffer> {
  const result = await promisify(execFile)(ffmpegBinary(), args, { encoding: "buffer", maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  return Buffer.isBuffer(result.stdout) ? result.stdout : Buffer.from(result.stdout as string);
}

async function makeColorPng(color: string, size: string): Promise<Buffer> {
  return ffmpegBuffer(["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"]);
}

async function makeMediaFixtures(directory: string) {
  await mkdir(directory, { recursive: true });
  const videoWithAudio = join(directory, "video-with-audio.mp4");
  const videoNoAudio = join(directory, "video-no-audio.mp4");
  const audio = join(directory, "tone.wav");
  await promisify(execFile)(ffmpegBinary(), ["-y", "-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=64x64:r=12:d=1", "-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", videoWithAudio], { windowsHide: true });
  await promisify(execFile)(ffmpegBinary(), ["-y", "-v", "error", "-f", "lavfi", "-i", "color=c=red:s=64x64:r=12:d=1", "-an", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", videoNoAudio], { windowsHide: true });
  await promisify(execFile)(ffmpegBinary(), ["-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=330:duration=1", audio], { windowsHide: true });
  return { videoWithAudio, videoNoAudio, audio };
}

async function uploadMediaBytes(baseUrl: string, kind: string, name: string | undefined, bytes: Buffer, filename = "upload.bin") {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(bytes)]), filename);
  const query = name === undefined ? "" : `?name=${encodeURIComponent(name)}`;
  const response = await fetch(`${baseUrl}/api/anime/media/${kind}${query}`, { method: "POST", body: form });
  return { status: response.status, data: await readJson(response) };
}

async function uploadMediaFile(baseUrl: string, kind: string, name: string | undefined, file: string) {
  return uploadMediaBytes(baseUrl, kind, name, await readFile(file), file.split(/[\\/]/).pop() || "upload.bin");
}

async function seedEditProject(outputRoot: string, colors: string[], options: { fps?: number; size?: string; partial?: boolean } = {}) {
  const id = randomUUID();
  const fps = options.fps ?? 2;
  const size = options.size || "1024x1024";
  const directory = join(outputRoot, id);
  await mkdir(join(directory, "frames"), { recursive: true });
  if (!options.partial) {
    for (const [index, color] of colors.entries()) {
      await writeFile(join(directory, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`), await makeColorPng(color, size));
    }
  }
  const now = new Date().toISOString();
  const project = {
    id,
    title: `来源片段 ${id.slice(0, 8)}`,
    prompt: "橙猫向右行走",
    style: "水彩动画",
    consistency: "橙猫，固定机位",
    frameCount: colors.length,
    fps,
    size,
    frames: colors.map((_, index) => ({ index: index + 1, prompt: `第 ${index + 1} 帧` })),
    status: options.partial ? "paused" : "complete",
    completedFrames: options.partial ? 1 : colors.length,
    createdAt: now,
    updatedAt: now,
    error: "",
    videoReady: false,
  };
  await writeFile(join(directory, "project.json"), JSON.stringify(project, null, 2));
  return { id, frameCount: colors.length, fps, size };
}

async function waitForEditIdle(baseUrl: string, id: string, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const result = await jsonRequest(baseUrl, `/api/anime/edits/${id}`);
    assert.equal(result.status, 200);
    if (result.data.status !== "exporting") return result.data;
    if (Date.now() > deadline) throw new Error(`等待剪辑导出超时，当前状态：${JSON.stringify(result.data)}`);
    await new Promise((resolveWait) => setTimeout(resolveWait, 25));
  }
}

async function inspectMediaFile(file: string): Promise<string> {
  try {
    const result = await promisify(execFile)(ffmpegBinary(), ["-hide_banner", "-i", file, "-f", "null", "-"], { encoding: "utf8", windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    return String(result.stderr || "");
  } catch (error) {
    return String((error as { stderr?: unknown }).stderr || error);
  }
}

function rawHttpRequest(port: number, path: string, headers: Record<string, string>) {
  return new Promise<{ status: number; body: string }>((resolveRequest, rejectRequest) => {
    const request = httpRequest({ host: "127.0.0.1", port, path, method: "GET", headers, agent: false }, (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
      response.on("end", () => resolveRequest({ status: response.statusCode || 0, body: Buffer.concat(chunks).toString("utf8") }));
    });
    request.on("error", rejectRequest);
    request.end();
  });
}

// 媒体素材上传、元数据、列表持久化，以及所有非法上传的 400 与临时文件清理。
test("媒体素材 HTTP 上传、列表持久化与非法输入清理", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-media-upload-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    const fixtures = await makeMediaFixtures(join(root, "fixtures"));
    const outputRoot = join(root, "output");
    const mediaRoot = join(outputRoot, "media");
    server = await startRunningServer();
    const { baseUrl } = server;

    const initial = await jsonRequest(baseUrl, "/api/anime/media");
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.data, []);

    const videoWithAudioUpload = await uploadMediaFile(baseUrl, "video", "  有声视频.mp4  ", fixtures.videoWithAudio);
    assert.equal(videoWithAudioUpload.status, 201, JSON.stringify(videoWithAudioUpload.data));
    const videoWithAudio = videoWithAudioUpload.data;
    assert.match(videoWithAudio.id, /^[0-9a-f-]{36}$/);
    assert.equal(videoWithAudio.kind, "video");
    assert.equal(videoWithAudio.name, "有声视频.mp4");
    assert.equal(videoWithAudio.duration, 1);
    assert.equal(videoWithAudio.hasAudio, true);
    assert.equal(videoWithAudio.fps, 30);
    assert.equal(videoWithAudio.frameCount, 30);
    assert.equal(videoWithAudio.width, 64);
    assert.equal(videoWithAudio.height, 64);
    assert.equal(Number.isNaN(Date.parse(videoWithAudio.createdAt)), false);

    const videoNoAudioUpload = await uploadMediaFile(baseUrl, "video", "无声视频.mp4", fixtures.videoNoAudio);
    assert.equal(videoNoAudioUpload.status, 201, JSON.stringify(videoNoAudioUpload.data));
    const videoNoAudio = videoNoAudioUpload.data;
    assert.equal(videoNoAudio.kind, "video");
    assert.equal(videoNoAudio.name, "无声视频.mp4");
    assert.equal(videoNoAudio.duration, 1);
    assert.equal(videoNoAudio.hasAudio, false);
    assert.equal(videoNoAudio.fps, 30);
    assert.equal(videoNoAudio.frameCount, 30);
    assert.equal(videoNoAudio.width, 64);
    assert.equal(videoNoAudio.height, 64);

    const audioUpload = await uploadMediaFile(baseUrl, "audio", "  提示音.wav  ", fixtures.audio);
    assert.equal(audioUpload.status, 201, JSON.stringify(audioUpload.data));
    const audioAsset = audioUpload.data;
    assert.equal(audioAsset.kind, "audio");
    assert.equal(audioAsset.name, "提示音.wav");
    assert.equal(audioAsset.hasAudio, true);
    assert.ok(audioAsset.duration > 0.9 && audioAsset.duration <= 1.05, `音频时长应接近 1 秒，实际 ${audioAsset.duration}`);
    assert.equal("fps" in audioAsset, false);
    assert.equal("frameCount" in audioAsset, false);
    assert.equal("width" in audioAsset, false);
    assert.equal("height" in audioAsset, false);

    const uploaded = [videoWithAudio, videoNoAudio, audioAsset];
    for (const asset of uploaded) {
      const directory = join(mediaRoot, asset.id);
      const stored = JSON.parse(await readFile(join(directory, "asset.json"), "utf8"));
      assert.deepEqual(stored, asset);
      const mediaFile = await readFile(join(directory, asset.kind === "video" ? "media.mp4" : "media.m4a"));
      assert.ok(mediaFile.length > 0);
    }

    const listed = await jsonRequest(baseUrl, "/api/anime/media");
    assert.equal(listed.status, 200);
    assert.deepEqual(listed.data.map((asset: any) => asset.id).sort(), uploaded.map((asset) => asset.id).sort());
    assert.equal(listed.data.find((asset: any) => asset.id === audioAsset.id).name, "提示音.wav");

    const mediaDirectoryBefore = (await readdir(mediaRoot)).filter((name) => /^[0-9a-f-]{36}$/.test(name)).sort();
    assert.deepEqual(mediaDirectoryBefore, uploaded.map((asset) => asset.id).sort());

    const assertRejectedWithoutResidue = async (kind: string, name: string | undefined, bytes: Buffer, filename: string, pattern: RegExp) => {
      const result = await uploadMediaBytes(baseUrl, kind, name, bytes, filename);
      assertError(result, 400, pattern);
      const after = await jsonRequest(baseUrl, "/api/anime/media");
      assert.equal(after.status, 200);
      assert.equal(after.data.length, uploaded.length);
      const entries = await readdir(mediaRoot);
      assert.equal(entries.some((entry) => entry.startsWith("import-")), false, `失败导入残留目录：${entries.join(", ")}`);
      assert.deepEqual(entries.filter((entry) => /^[0-9a-f-]{36}$/.test(entry)).sort(), mediaDirectoryBefore);
      assert.deepEqual(await readdir(join(mediaRoot, "uploads")), []);
    };

    const videoBytes = await readFile(fixtures.videoNoAudio);
    const audioBytes = await readFile(fixtures.audio);
    await assertRejectedWithoutResidue("unknown", "素材.mp4", videoBytes, "video.mp4", /请选择视频或音乐文件/);
    await assertRejectedWithoutResidue("video", undefined, videoBytes, "video.mp4", /请选择视频或音乐文件/);
    await assertRejectedWithoutResidue("video", "", videoBytes, "video.mp4", /请选择视频或音乐文件/);
    await assertRejectedWithoutResidue("video", "   ", videoBytes, "video.mp4", /请选择视频或音乐文件/);
    await assertRejectedWithoutResidue("video", "a".repeat(201), videoBytes, "video.mp4", /200 字以内/);
    await assertRejectedWithoutResidue("video", "empty.mp4", Buffer.alloc(0), "empty.mp4", /大于 0 且不超过 512 MB/);
    await assertRejectedWithoutResidue("video", "broken.mp4", Buffer.from("not a media payload"), "broken.mp4", /素材无法导入/);
    const playlist = Buffer.from(`ffconcat version 1.0\nfile '${fixtures.videoWithAudio.replace(/\\/g, "/")}'\n`, "utf8");
    await assertRejectedWithoutResidue("video", "playlist.mp4", playlist, "playlist.mp4", /素材无法导入/);
    await assertRejectedWithoutResidue("audio", "broken.wav", Buffer.from("not audio"), "broken.wav", /素材无法导入/);

    const missingFile = await fetch(`${baseUrl}/api/anime/media/video?name=missing.mp4`, { method: "POST" });
    assertError({ status: missingFile.status, data: await readJson(missingFile) }, 400, /请选择要导入的文件/);
    assert.deepEqual(await readdir(join(mediaRoot, "uploads")), []);
    assert.equal((await jsonRequest(baseUrl, "/api/anime/media")).data.length, uploaded.length);

    // 关闭并重启服务，素材列表应从磁盘 asset.json 恢复。
    await server.app.close();
    server = undefined;
    server = await startRunningServer();
    const reopened = await jsonRequest(server.baseUrl, "/api/anime/media");
    assert.equal(reopened.status, 200);
    assert.deepEqual(reopened.data, listed.data);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 素材内容全量与 Range、视频缩略图、音频波形缓存及 404 行为。
test("媒体内容 Range、缩略图与波形缓存 HTTP 行为", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-media-content-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    const fixtures = await makeMediaFixtures(join(root, "fixtures"));
    const mediaRoot = join(root, "output", "media");
    server = await startRunningServer();
    const { baseUrl } = server;

    const videoUpload = await uploadMediaFile(baseUrl, "video", "有声.mp4", fixtures.videoWithAudio);
    assert.equal(videoUpload.status, 201, JSON.stringify(videoUpload.data));
    const video = videoUpload.data;
    const silentUpload = await uploadMediaFile(baseUrl, "video", "无声.mp4", fixtures.videoNoAudio);
    assert.equal(silentUpload.status, 201, JSON.stringify(silentUpload.data));
    const silentVideo = silentUpload.data;
    const audioUpload = await uploadMediaFile(baseUrl, "audio", "配乐.wav", fixtures.audio);
    assert.equal(audioUpload.status, 201, JSON.stringify(audioUpload.data));
    const audio = audioUpload.data;

    // 全量内容与磁盘文件字节一致。
    const content = await fetch(`${baseUrl}/api/anime/media/${video.id}/content`);
    assert.equal(content.status, 200);
    assert.equal(content.headers.get("content-type"), "video/mp4");
    assert.equal(content.headers.get("cache-control"), "private, max-age=31536000, immutable");
    const fullBytes = Buffer.from(await content.arrayBuffer());
    const diskBytes = await readFile(join(mediaRoot, video.id, "media.mp4"));
    assert.deepEqual(fullBytes, diskBytes);
    assert.ok(fullBytes.length > 200);

    // 头部与中段 Range 请求均返回 206 与精确字节切片。
    for (const range of [{ header: "bytes=0-99", start: 0, end: 99 }, { header: "bytes=100-149", start: 100, end: 149 }]) {
      const ranged = await fetch(`${baseUrl}/api/anime/media/${video.id}/content`, { headers: { Range: range.header } });
      assert.equal(ranged.status, 206);
      assert.equal(ranged.headers.get("content-range"), `bytes ${range.start}-${range.end}/${fullBytes.length}`);
      assert.equal(ranged.headers.get("accept-ranges"), "bytes");
      assert.equal(ranged.headers.get("content-length"), String(range.end - range.start + 1));
      const sliced = Buffer.from(await ranged.arrayBuffer());
      assert.deepEqual(sliced, fullBytes.subarray(range.start, range.end + 1));
    }

    const audioContent = await fetch(`${baseUrl}/api/anime/media/${audio.id}/content`);
    assert.equal(audioContent.status, 200);
    assert.deepEqual(Buffer.from(await audioContent.arrayBuffer()), await readFile(join(mediaRoot, audio.id, "media.m4a")));

    // 视频缩略图是有效 PNG，尺寸与素材元数据一致；音频没有缩略图。
    const thumbnail = await fetch(`${baseUrl}/api/anime/media/${video.id}/thumbnail.png`);
    assert.equal(thumbnail.status, 200);
    assert.equal(thumbnail.headers.get("cache-control"), "private, max-age=31536000, immutable");
    const thumbnailBytes = Buffer.from(await thumbnail.arrayBuffer());
    assert.equal(thumbnailBytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(thumbnailBytes.readUInt32BE(16), 64);
    assert.equal(thumbnailBytes.readUInt32BE(20), 64);
    assert.deepEqual(thumbnailBytes, await readFile(join(mediaRoot, video.id, "thumbnail.png")));

    const silentThumbnail = await fetch(`${baseUrl}/api/anime/media/${silentVideo.id}/thumbnail.png`);
    assert.equal(silentThumbnail.status, 200);
    const silentThumbnailBytes = Buffer.from(await silentThumbnail.arrayBuffer());
    assert.equal(silentThumbnailBytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(silentThumbnailBytes.readUInt32BE(16), 64);
    assert.equal(silentThumbnailBytes.readUInt32BE(20), 64);

    const audioThumbnail = await fetch(`${baseUrl}/api/anime/media/${audio.id}/thumbnail.png`);
    assertError({ status: audioThumbnail.status, data: await readJson(audioThumbnail) }, 404, /音频素材没有视频封面/);

    // 波形：320 桶、0..1、非全零，并写入 media/<id>/waveform.json 缓存。
    const waveform = await jsonRequest(baseUrl, `/api/anime/media/${audio.id}/waveform`);
    assert.equal(waveform.status, 200);
    assert.equal(Array.isArray(waveform.data.peaks), true);
    assert.equal(waveform.data.peaks.length, 320);
    assert.ok(waveform.data.peaks.every((value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1));
    assert.ok(waveform.data.peaks.some((value: number) => value > 0.02), "波形应包含真实非零峰值");
    const cachePath = join(mediaRoot, audio.id, "waveform.json");
    assert.deepEqual(JSON.parse(await readFile(cachePath, "utf8")), { peaks: waveform.data.peaks });
    assert.equal((await readdir(join(mediaRoot, audio.id))).some((name) => /^waveform-.*\.pcm$/.test(name)), false);
    const waveformAgain = await jsonRequest(baseUrl, `/api/anime/media/${audio.id}/waveform`);
    assert.equal(waveformAgain.status, 200);
    assert.deepEqual(waveformAgain.data.peaks, waveform.data.peaks);

    const videoWaveform = await jsonRequest(baseUrl, `/api/anime/media/${video.id}/waveform`);
    assert.equal(videoWaveform.status, 200);
    assert.equal(videoWaveform.data.peaks.length, 320);
    assert.ok(videoWaveform.data.peaks.some((value: number) => value > 0.02));
    assert.deepEqual(JSON.parse(await readFile(join(mediaRoot, video.id, "waveform.json"), "utf8")).peaks, videoWaveform.data.peaks);

    const silentWaveform = await jsonRequest(baseUrl, `/api/anime/media/${silentVideo.id}/waveform`);
    assertError(silentWaveform, 404, /没有音轨，无法生成波形/);
    assert.equal((await readdir(join(mediaRoot, silentVideo.id))).includes("waveform.json"), false);

    const missingId = randomUUID();
    assertError(await jsonRequest(baseUrl, `/api/anime/media/${missingId}/waveform`), 404, /素材不存在/);
    assertError(await jsonRequest(baseUrl, "/api/anime/media/not-a-uuid/waveform"), 404, /素材不存在/);
    const missingThumbnail = await fetch(`${baseUrl}/api/anime/media/${missingId}/thumbnail.png`);
    assertError({ status: missingThumbnail.status, data: await readJson(missingThumbnail) }, 404, /素材不存在/);
    const missingContent = await fetch(`${baseUrl}/api/anime/media/${missingId}/content`);
    assertError({ status: missingContent.status, data: await readJson(missingContent) }, 404, /素材不存在/);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 剪辑草稿创建、列表摘要、版本冲突、全部可选字段非法值及不存在资源行为。
test("剪辑草稿 HTTP 创建、版本控制与非法字段校验", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-edits-draft-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    const outputRoot = join(root, "output");
    const completeProject = await seedEditProject(outputRoot, ["red", "green"], { fps: 2 });
    const partialProject = await seedEditProject(outputRoot, ["blue", "yellow"], { fps: 2, partial: true });
    const fixtures = await makeMediaFixtures(join(root, "fixtures"));
    server = await startRunningServer();
    const { baseUrl } = server;

    const videoUpload = await uploadMediaFile(baseUrl, "video", "视频素材.mp4", fixtures.videoWithAudio);
    assert.equal(videoUpload.status, 201, JSON.stringify(videoUpload.data));
    const videoAsset = videoUpload.data;
    const audioUpload = await uploadMediaFile(baseUrl, "audio", "音频素材.wav", fixtures.audio);
    assert.equal(audioUpload.status, 201, JSON.stringify(audioUpload.data));
    const audioAsset = audioUpload.data;

    const baseClips = [
      { id: "clip-a", projectId: completeProject.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 },
      { id: "clip-b", projectId: completeProject.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1 },
    ];
    const baseDraft = { title: "校验草稿", fps: 4, size: "1024x1024", clips: baseClips };
    const createdResult = await jsonRequest(baseUrl, "/api/anime/edits", "POST", baseDraft);
    assert.equal(createdResult.status, 201, JSON.stringify(createdResult.data));
    const created = createdResult.data;
    assert.equal(created.revision, 1);
    assert.equal(created.status, "draft");
    assert.equal(created.completedClips, 0);
    assert.equal(created.error, "");
    assert.equal(created.title, "校验草稿");
    assert.equal(created.clips.length, 2);
    assert.deepEqual(created.audio, []);
    assert.deepEqual(created.subtitles, []);
    assert.equal("projectId" in created.clips[0], true);
    assert.equal("mediaId" in created.clips[0], false);

    const mediaDraftResult = await jsonRequest(baseUrl, "/api/anime/edits", "POST", {
      title: "仅素材来源",
      fps: 4,
      size: "1024x1024",
      clips: [{ id: "clip-media", mediaId: videoAsset.id, sourceFps: 30, startFrame: 1, endFrame: 15, speed: 1, volume: 0.5 }],
    });
    assert.equal(mediaDraftResult.status, 201, JSON.stringify(mediaDraftResult.data));
    const mediaDraft = mediaDraftResult.data;
    assert.equal(mediaDraft.clips.length, 1);
    assert.equal(mediaDraft.clips[0].mediaId, videoAsset.id);
    assert.equal("projectId" in mediaDraft.clips[0], false);
    assert.equal(mediaDraft.clips[0].volume, 0.5);

    // 列表仅返回摘要，不传输时间线数组。
    const summaries = await jsonRequest(baseUrl, "/api/anime/edits");
    assert.equal(summaries.status, 200);
    const summary = summaries.data.find((item: any) => item.id === created.id);
    assert.ok(summary);
    assert.equal(summary.clipCount, 2);
    assert.equal("clips" in summary, false);
    assert.equal("audio" in summary, false);
    assert.equal("subtitles" in summary, false);
    const mediaSummary = summaries.data.find((item: any) => item.id === mediaDraft.id);
    assert.equal(mediaSummary.clipCount, 1);

    const fetched = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`);
    assert.equal(fetched.status, 200);
    assert.deepEqual(fetched.data, created);

    // 无变化 PATCH 不增加 revision；旧版本 PATCH 409；非法 PATCH 不改变草稿。
    const noChange = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...baseDraft, revision: created.revision });
    assert.equal(noChange.status, 200);
    assert.equal(noChange.data.revision, created.revision);
    assert.equal(noChange.data.updatedAt, created.updatedAt);

    const stalePatch = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...baseDraft, title: "旧版本覆盖", revision: 0 });
    assertError(stalePatch, 409, /草稿版本已改变/);

    const invalidPatch = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", {
      ...baseDraft,
      revision: created.revision,
      clips: [{ ...baseClips[0], motion: "spin" }, baseClips[1]],
    });
    assertError(invalidPatch, 400, /片段来源、裁剪范围、速度、音量或镜头运动无效/);
    const afterInvalidPatch = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`);
    assert.equal(afterInvalidPatch.data.revision, created.revision);
    assert.equal(afterInvalidPatch.data.title, "校验草稿");

    const patched = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...baseDraft, title: "  校验草稿（更新）  ", revision: created.revision });
    assert.equal(patched.status, 200);
    const patchedEdit = patched.data;
    assert.equal(patchedEdit.revision, created.revision + 1);
    assert.equal(patchedEdit.title, "校验草稿（更新）");
    assert.equal(patchedEdit.status, "draft");

    const noChangeAfterPatch = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...baseDraft, title: "校验草稿（更新）", revision: patchedEdit.revision });
    assert.equal(noChangeAfterPatch.status, 200);
    assert.equal(noChangeAfterPatch.data.revision, patchedEdit.revision);

    const stalePatchAgain = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...baseDraft, title: "再次冲突", revision: created.revision });
    assertError(stalePatchAgain, 409, /草稿版本已改变/);

    const staleExport = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/export`, "POST", { revision: created.revision });
    assertError(staleExport, 409, /草稿版本已改变/);
    assert.equal((await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`)).data.status, "draft");

    // 准备内容合法的配乐与字幕，再逐项构造非法值。
    const audioTrack = { id: "music-track", mediaId: audioAsset.id, startTime: 0, sourceStart: 0, sourceEnd: 0.5, duration: 0.5, volume: 0.5, loop: false, fadeIn: 0, fadeOut: 0 };
    const subtitle = { id: "caption-1", startTime: 0.1, endTime: 0.8, text: "你好，世界", fontSize: 5, color: "#ffffff", position: "bottom", background: false };
    const withClip = (patch: Record<string, unknown>, index = 0) => ({
      ...baseDraft,
      clips: baseClips.map((clip, position) => (position === index ? { ...clip, ...patch } : clip)),
    });
    const withAudio = (patch: Record<string, unknown>) => ({ ...baseDraft, audio: [{ ...audioTrack, ...patch }] });
    const withSubtitle = (patch: Record<string, unknown>) => ({ ...baseDraft, subtitles: [{ ...subtitle, ...patch }] });
    const manyClips = (count: number) => Array.from({ length: count }, (_, index) => ({ id: `clip-${index}`, projectId: completeProject.id, sourceFps: 1, startFrame: 1, endFrame: 2, speed: 0.25 }));
    const manyAudio = (count: number) => Array.from({ length: count }, (_, index) => ({ ...audioTrack, id: `music-${index}` }));
    const manySubtitles = (count: number) => Array.from({ length: count }, (_, index) => ({ ...subtitle, id: `caption-${index}` }));

    const invalidCases: { name: string; body: unknown; error: RegExp }[] = [
      { name: "缺少标题", body: { fps: 4, size: "1024x1024", clips: baseClips }, error: /请填写标题、1–240 fps/ },
      { name: "空白标题", body: { ...baseDraft, title: "   " }, error: /请填写标题、1–240 fps/ },
      { name: "超长标题", body: { ...baseDraft, title: "标".repeat(201) }, error: /请填写标题、1–240 fps/ },
      { name: "fps 为 0", body: { ...baseDraft, fps: 0 }, error: /请填写标题、1–240 fps/ },
      { name: "fps 超过 240", body: { ...baseDraft, fps: 241 }, error: /请填写标题、1–240 fps/ },
      { name: "fps 非整数", body: { ...baseDraft, fps: 4.5 }, error: /请填写标题、1–240 fps/ },
      { name: "画幅不支持", body: { ...baseDraft, size: "800x600" }, error: /请填写标题、1–240 fps/ },
      { name: "缺少 clips", body: { title: "无", fps: 4, size: "1024x1024" }, error: /请填写标题、1–240 fps/ },
      { name: "clips 非数组", body: { ...baseDraft, clips: "invalid" }, error: /请填写标题、1–240 fps/ },
      { name: "clips 超过 100 段", body: { ...baseDraft, clips: manyClips(101) }, error: /请填写标题、1–240 fps/ },
      { name: "clip 为空项", body: { ...baseDraft, clips: [null, baseClips[1]] }, error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "导出格式非法", body: { ...baseDraft, format: "mkv" }, error: /选择支持的导出格式/ },
      { name: "crf 低于 14", body: { ...baseDraft, crf: 13 }, error: /画质参数须为 14–30/ },
      { name: "crf 高于 30", body: { ...baseDraft, crf: 31 }, error: /画质参数须为 14–30/ },
      { name: "crf 非整数", body: { ...baseDraft, crf: 20.5 }, error: /画质参数须为 14–30/ },
      { name: "编码速度非法", body: { ...baseDraft, preset: "ultra" }, error: /选择支持的编码速度/ },
      { name: "响度标准化非布尔", body: { ...baseDraft, normalizeAudio: "true" }, error: /音频处理选项无效/ },
      { name: "原声闪避非布尔", body: { ...baseDraft, ducking: 1 }, error: /音频处理选项无效/ },
      { name: "clip 编号重复", body: { ...baseDraft, clips: [baseClips[0], { ...baseClips[1], id: baseClips[0].id }] }, error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 同时指定两种来源", body: withClip({ mediaId: videoAsset.id }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 缺少来源", body: { ...baseDraft, clips: [{ id: "clip-none", sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }] }, error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip sourceFps 为 0", body: withClip({ sourceFps: 0 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip startFrame 为 0", body: withClip({ startFrame: 0 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip endFrame 小于 startFrame", body: withClip({ startFrame: 2, endFrame: 1 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip speed 为 0", body: withClip({ speed: 0 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip speed 不在白名单", body: withClip({ speed: 1.25 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 音量小于 0", body: withClip({ volume: -0.1 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 音量大于 1", body: withClip({ volume: 1.5 }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 镜头运动非法", body: withClip({ motion: "spin" }), error: /片段来源、裁剪范围、速度、音量或镜头运动无效/ },
      { name: "clip 淡入为负", body: withClip({ fadeIn: -0.1 }), error: /淡入淡出须为 0–2 秒/ },
      { name: "clip 淡入超过 2 秒", body: withClip({ fadeIn: 2.5 }), error: /淡入淡出须为 0–2 秒/ },
      { name: "clip 淡入超过片段时长", body: withClip({ fadeIn: 0.6 }), error: /淡入淡出须为 0–2 秒/ },
      { name: "clip 淡出超过片段时长", body: withClip({ fadeOut: 0.6 }), error: /淡入淡出须为 0–2 秒/ },
      { name: "clip 淡出超过 2 秒", body: withClip({ fadeOut: 3 }), error: /淡入淡出须为 0–2 秒/ },
      { name: "首段设置转场", body: withClip({ transition: 0.5 }), error: /首段片段不能设置入场转场/ },
      { name: "转场为负", body: withClip({ transition: -0.1 }), error: /转场须为 0–2 秒/ },
      { name: "转场超过 2 秒", body: withClip({ transition: 3 }), error: /转场须为 0–2 秒/ },
      { name: "转场超过相邻较短片段一半", body: withClip({ transition: 1.5 }, 1), error: /转场须为 0–2 秒/ },
      { name: "原画裁剪越界", body: withClip({ endFrame: 3 }), error: /素材原画尚未完成或裁剪超出原片段/ },
      { name: "原画尚未完成", body: { ...baseDraft, clips: [{ id: "clip-partial", projectId: partialProject.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }] }, error: /素材原画尚未完成或裁剪超出原片段/ },
      { name: "视频裁剪越界", body: { ...baseDraft, clips: [{ id: "clip-video", mediaId: videoAsset.id, sourceFps: 30, startFrame: 1, endFrame: 31, speed: 1 }] }, error: /视频来源、源帧率或裁剪范围无效/ },
      { name: "视频 sourceFps 不匹配", body: { ...baseDraft, clips: [{ id: "clip-video", mediaId: videoAsset.id, sourceFps: 24, startFrame: 1, endFrame: 10, speed: 1 }] }, error: /视频来源、源帧率或裁剪范围无效/ },
      { name: "音频当作视频片段", body: { ...baseDraft, clips: [{ id: "clip-audio", mediaId: audioAsset.id, sourceFps: 30, startFrame: 1, endFrame: 5, speed: 1 }] }, error: /视频来源、源帧率或裁剪范围无效/ },
      { name: "配乐非数组", body: { ...baseDraft, audio: {} }, error: /最多添加 16 段配乐和 200 条字幕/ },
      { name: "配乐超过 16 段", body: { ...baseDraft, audio: manyAudio(17) }, error: /最多添加 16 段配乐和 200 条字幕/ },
      { name: "配乐编号非法", body: withAudio({ id: "bad id" }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐编号与片段重复", body: withAudio({ id: baseClips[0].id }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐起点为负", body: withAudio({ startTime: -0.1 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐超出影片范围", body: withAudio({ startTime: 1, duration: 0.6, loop: true }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐时长过小", body: withAudio({ duration: 0 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐源起点为负", body: withAudio({ sourceStart: -0.1 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐源结束不大于开始", body: withAudio({ sourceStart: 0.4, sourceEnd: 0.4 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐源范围超过 600", body: withAudio({ sourceStart: 600, sourceEnd: 601 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐音量过大", body: withAudio({ volume: 1.2 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐循环非布尔", body: withAudio({ loop: "yes" }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐淡入超过时长", body: withAudio({ loop: true, fadeIn: 0.6 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐淡出为负", body: withAudio({ fadeOut: -0.1 }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "非循环长度超过源区间", body: withAudio({ sourceStart: 0, sourceEnd: 0.3, duration: 0.5, loop: false }), error: /配乐时间、循环、音量或淡入淡出无效/ },
      { name: "配乐引用视频", body: withAudio({ mediaId: videoAsset.id }), error: /配乐裁剪或配音裁剪超出源音频范围/ },
      { name: "配乐裁剪超出源音频", body: withAudio({ sourceEnd: 1.2 }), error: /配乐裁剪或配音裁剪超出源音频范围/ },
      { name: "字幕非数组", body: { ...baseDraft, subtitles: {} }, error: /最多添加 16 段配乐和 200 条字幕/ },
      { name: "字幕超过 200 条", body: { ...baseDraft, subtitles: manySubtitles(201) }, error: /最多添加 16 段配乐和 200 条字幕/ },
      { name: "字幕编号非法", body: withSubtitle({ id: "bad id" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕编号与片段重复", body: withSubtitle({ id: baseClips[0].id }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕起点为负", body: withSubtitle({ startTime: -0.1 }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕结束不大于开始", body: withSubtitle({ startTime: 0.5, endTime: 0.5 }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕超出影片范围", body: withSubtitle({ endTime: 1.6 }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕文字为空白", body: withSubtitle({ text: "   " }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕文字过长", body: withSubtitle({ text: "字".repeat(1001) }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕文字包含空字符", body: withSubtitle({ text: "你好\u0000世界" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕字号过小", body: withSubtitle({ fontSize: 1 }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕字号过大", body: withSubtitle({ fontSize: 13 }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕字号非数字", body: withSubtitle({ fontSize: "5" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕颜色非十六进制", body: withSubtitle({ color: "white" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕颜色简写", body: withSubtitle({ color: "#fff" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕位置非法", body: withSubtitle({ position: "left" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕底色非布尔", body: withSubtitle({ background: "yes" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕字体非法", body: withSubtitle({ font: "comic" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕字重非法", body: withSubtitle({ fontWeight: "heavy" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕描边非布尔", body: withSubtitle({ outline: "yes" }), error: /字幕文字、时间或样式无效/ },
      { name: "字幕时间重叠", body: { ...baseDraft, subtitles: [{ ...subtitle, id: "caption-1", startTime: 0.1, endTime: 0.8 }, { ...subtitle, id: "caption-2", startTime: 0.5, endTime: 1.0 }] }, error: /同一字幕轨的时间不能重叠/ },
      { name: "影片超过 10 分钟", body: { ...baseDraft, fps: 240, clips: manyClips(100) }, error: /单个剪辑作品最长 10 分钟/ },
    ];

    const editDirectoriesBeforeInvalid = (await readdir(join(outputRoot, "edits"))).filter((name) => /^[0-9a-f-]{36}$/.test(name)).sort();
    for (const invalid of invalidCases) {
      const result = await jsonRequest(baseUrl, "/api/anime/edits", "POST", invalid.body);
      assertError(result, 400, invalid.error);
    }
    const listAfterInvalid = await jsonRequest(baseUrl, "/api/anime/edits");
    assert.equal(listAfterInvalid.data.length, 2, "非法草稿不应新增记录");
    const editDirectoriesAfterInvalid = (await readdir(join(outputRoot, "edits"))).filter((name) => /^[0-9a-f-]{36}$/.test(name)).sort();
    assert.deepEqual(editDirectoriesAfterInvalid, editDirectoriesBeforeInvalid);

    // 不存在的来源与不存在的草稿编号按实现返回 404。
    assertError(await jsonRequest(baseUrl, "/api/anime/edits", "POST", { ...baseDraft, clips: [{ id: "clip-missing-media", mediaId: randomUUID(), sourceFps: 30, startFrame: 1, endFrame: 2, speed: 1 }] }), 404, /素材不存在/);
    assertError(await jsonRequest(baseUrl, "/api/anime/edits", "POST", { ...baseDraft, clips: [{ id: "clip-missing-project", projectId: randomUUID(), sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }] }), 404, /任务不存在/);
    assertError(await jsonRequest(baseUrl, "/api/anime/edits", "POST", { ...baseDraft, audio: [{ ...audioTrack, id: "music-missing", mediaId: randomUUID() }] }), 404, /素材不存在/);

    const missingId = randomUUID();
    assertError(await jsonRequest(baseUrl, `/api/anime/edits/${missingId}`), 404, /剪辑草稿不存在/);
    assertError(await jsonRequest(baseUrl, "/api/anime/edits/not-a-uuid"), 404, /剪辑草稿不存在/);
    assertError(await jsonRequest(baseUrl, `/api/anime/edits/${missingId}`, "PATCH", { ...baseDraft, revision: 1 }), 404, /剪辑草稿不存在/);
    assertError(await jsonRequest(baseUrl, `/api/anime/edits/${missingId}/export`, "POST", { revision: 1 }), 404, /剪辑草稿不存在/);
    assertError(await jsonRequest(baseUrl, `/api/anime/edits/${missingId}/cancel`, "POST", {}), 404, /剪辑草稿不存在/);
    const missingFilm = await fetch(`${baseUrl}/api/anime/edits/${missingId}/film.mp4`);
    assertError({ status: missingFilm.status, data: await readJson(missingFilm) }, 404, /剪辑草稿不存在/);
    const draftFilm = await fetch(`${baseUrl}/api/anime/edits/${created.id}/film.mp4`);
    assertError({ status: draftFilm.status, data: await readJson(draftFilm) }, 404, /尚无成功导出的影片/);

    // 空 clips 草稿允许保存，导出时明确返回 400。
    const emptyDraftResult = await jsonRequest(baseUrl, "/api/anime/edits", "POST", { title: "空草稿", fps: 4, size: "1024x1024", clips: [] });
    assert.equal(emptyDraftResult.status, 201, JSON.stringify(emptyDraftResult.data));
    assert.deepEqual(emptyDraftResult.data.clips, []);
    assertError(await jsonRequest(baseUrl, `/api/anime/edits/${emptyDraftResult.data.id}/export`, "POST", { revision: emptyDraftResult.data.revision }), 400, /请先把素材加入时间线/);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 剪辑导出 MP4（转场、运动、配乐、字幕、响度与闪避）与 WebM，下载命名、解码验证及取消行为。
test("剪辑 HTTP 导出 MP4/WebM、下载解码与取消保全", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-edits-export-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    const outputRoot = join(root, "output");
    const source = await seedEditProject(outputRoot, ["red", "green"], { fps: 2 });
    const fixtures = await makeMediaFixtures(join(root, "fixtures"));
    server = await startRunningServer();
    const { baseUrl } = server;

    const videoUpload = await uploadMediaFile(baseUrl, "video", "有声视频.mp4", fixtures.videoWithAudio);
    assert.equal(videoUpload.status, 201, JSON.stringify(videoUpload.data));
    const videoAsset = videoUpload.data;
    const audioUpload = await uploadMediaFile(baseUrl, "audio", "配乐.wav", fixtures.audio);
    assert.equal(audioUpload.status, 201, JSON.stringify(audioUpload.data));
    const audioAsset = audioUpload.data;

    const fullDraft = {
      title: "增强剪辑",
      fps: 4,
      size: "1024x1024",
      format: "mp4",
      crf: 28,
      preset: "veryfast",
      normalizeAudio: true,
      ducking: true,
      clips: [
        { id: "clip-a", projectId: source.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1, motion: "zoomIn", fadeIn: 0.25 },
        { id: "clip-b", projectId: source.id, sourceFps: 2, startFrame: 1, endFrame: 2, speed: 1, fadeOut: 0.25, transition: 0.25 },
        { id: "clip-c", mediaId: videoAsset.id, sourceFps: 30, startFrame: 1, endFrame: 15, speed: 0.5, volume: 1 },
      ],
      audio: [{ id: "music-1", mediaId: audioAsset.id, startTime: 0, sourceStart: 0, sourceEnd: 0.5, duration: 1, volume: 0.4, loop: true, fadeIn: 0.1, fadeOut: 0.2 }],
      subtitles: [
        { id: "cap-1", startTime: 0.2, endTime: 0.7, text: "你好，{测试} 100%", fontSize: 5, color: "#ffffff", position: "bottom", background: true, font: "song", fontWeight: "bold", outline: false },
        { id: "cap-2", startTime: 0.8, endTime: 1.2, text: "第二行字幕", fontSize: 4, color: "#ffee00", position: "top", background: false, font: "kai", fontWeight: "normal", outline: true },
      ],
    };

    const createdResult = await jsonRequest(baseUrl, "/api/anime/edits", "POST", fullDraft);
    assert.equal(createdResult.status, 201, JSON.stringify(createdResult.data));
    const created = createdResult.data;
    assert.equal(created.revision, 1);
    assert.equal(created.status, "draft");
    assert.equal(created.format, "mp4");
    assert.equal(created.crf, 28);
    assert.equal(created.preset, "veryfast");
    assert.equal(created.normalizeAudio, true);
    assert.equal(created.ducking, true);
    assert.equal(created.clips.length, 3);
    assert.equal(created.clips[0].projectId, source.id);
    assert.equal(created.clips[0].motion, "zoomIn");
    assert.equal(created.clips[0].fadeIn, 0.25);
    assert.equal(created.clips[1].transition, 0.25);
    assert.equal(created.clips[1].fadeOut, 0.25);
    assert.equal(created.clips[2].mediaId, videoAsset.id);
    assert.equal(created.clips[2].speed, 0.5);
    assert.equal("projectId" in created.clips[2], false);
    assert.equal(created.audio.length, 1);
    assert.equal(created.audio[0].loop, true);
    assert.equal(created.subtitles.length, 2);
    assert.deepEqual(created.subtitles.map((item: any) => [item.id, item.font, item.fontWeight, item.outline]), [["cap-1", "song", "bold", false], ["cap-2", "kai", "normal", true]]);

    const summaryList = await jsonRequest(baseUrl, "/api/anime/edits");
    const summary = summaryList.data.find((item: any) => item.id === created.id);
    assert.equal(summary.clipCount, 3);

    // MP4 导出：2 + 4（叠化 1 帧）+ 4 = 9 帧。
    const exportStart = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/export`, "POST", { revision: created.revision });
    assert.equal(exportStart.status, 201, JSON.stringify(exportStart.data));
    assert.equal(exportStart.data.status, "exporting");
    const mp4Edit = await waitForEditIdle(baseUrl, created.id);
    assert.equal(mp4Edit.status, "complete", mp4Edit.error);
    assert.equal(mp4Edit.error, "");
    assert.equal(mp4Edit.exportedRevision, created.revision);
    assert.equal(mp4Edit.completedClips, 3);
    assert.equal(mp4Edit.video.fps, 4);
    assert.equal(mp4Edit.video.frameCount, 9);
    assert.ok(Math.abs(mp4Edit.video.duration - 9 / 4) < 0.05, `MP4 时长应接近 2.25 秒，实际 ${mp4Edit.video.duration}`);
    assert.equal(mp4Edit.video.format, "mp4");
    assert.equal(mp4Edit.video.crf, 28);

    const filmResponse = await fetch(`${baseUrl}/api/anime/edits/${created.id}/film.mp4`);
    assert.equal(filmResponse.status, 200);
    assert.match(filmResponse.headers.get("content-disposition") || "", /filename="anime-edited\.mp4"/);
    assert.equal(filmResponse.headers.get("content-type"), "video/mp4");
    const mp4Bytes = Buffer.from(await filmResponse.arrayBuffer());
    assert.deepEqual(mp4Bytes, await readFile(join(outputRoot, "edits", created.id, "edited.mp4")));
    const downloadedMp4 = join(root, "download.mp4");
    await writeFile(downloadedMp4, mp4Bytes);
    const mp4Probe = await inspectMediaFile(downloadedMp4);
    assert.match(mp4Probe, /Video:.*h264/i);
    assert.match(mp4Probe, /Audio:.*aac/i);
    const mp4Frames = await ffmpegBuffer(["-v", "error", "-i", downloadedMp4, "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
    assert.equal(mp4Frames.length, 9 * 3);
    const mp4Audio = await ffmpegBuffer(["-v", "error", "-i", downloadedMp4, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"]);
    assert.ok(mp4Audio.length >= 8000);
    assert.ok(mp4Audio.some((value) => value > 10), "MP4 成品应包含真实音频样本");

    // 导出完成后读取草稿仍为完成状态，取消非导出状态不改变草稿。
    const cancelComplete = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/cancel`, "POST", {});
    assert.equal(cancelComplete.status, 201);
    assert.equal(cancelComplete.data.status, "complete");
    assert.equal(cancelComplete.data.exportedRevision, created.revision);

    // 修改草稿后 revision 递增，旧成品保留；再次导出中取消应恢复 draft 并保留上次成功成品。
    const previousMp4 = await readFile(join(outputRoot, "edits", created.id, "edited.mp4"));
    const updatedResult = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`, "PATCH", { ...fullDraft, title: "增强剪辑（已更新）", revision: created.revision });
    assert.equal(updatedResult.status, 200, JSON.stringify(updatedResult.data));
    const updated = updatedResult.data;
    assert.equal(updated.revision, created.revision + 1);
    assert.equal(updated.status, "draft");
    assert.equal(updated.exportedRevision, created.revision);
    assert.equal(updated.video.frameCount, 9);

    const cancelDraft = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/cancel`, "POST", {});
    assert.equal(cancelDraft.status, 201);
    assert.equal(cancelDraft.data.status, "draft");

    const secondExport = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/export`, "POST", { revision: updated.revision });
    assert.equal(secondExport.status, 201, JSON.stringify(secondExport.data));
    assert.equal(secondExport.data.status, "exporting");
    const canceled = await jsonRequest(baseUrl, `/api/anime/edits/${created.id}/cancel`, "POST", {});
    assert.equal(canceled.status, 201, JSON.stringify(canceled.data));
    assert.equal(canceled.data.status, "draft");
    assert.match(canceled.data.error, /导出已取消，草稿与上次成品已保留/);
    assert.equal(canceled.data.exportedRevision, created.revision);
    assert.equal(canceled.data.video.frameCount, 9);
    assert.equal((await jsonRequest(baseUrl, `/api/anime/edits/${created.id}`)).data.status, "draft");
    assert.deepEqual(await readFile(join(outputRoot, "edits", created.id, "edited.mp4")), previousMp4);
    assert.equal((await readdir(join(outputRoot, "edits", created.id))).some((name) => name.startsWith("render-")), false);
    const filmAfterCancel = await fetch(`${baseUrl}/api/anime/edits/${created.id}/film.mp4`);
    assert.equal(filmAfterCancel.status, 200);
    assert.deepEqual(Buffer.from(await filmAfterCancel.arrayBuffer()), previousMp4);

    // WebM 草稿：仅使用 mediaId 来源，导出 VP9/Opus，下载仍走 film.mp4 但按实际格式命名。
    const webmDraft = {
      title: "WebM 作品",
      fps: 4,
      size: "1024x1024",
      format: "webm",
      crf: 30,
      preset: "veryfast",
      clips: [{ id: "webm-clip", mediaId: videoAsset.id, sourceFps: 30, startFrame: 1, endFrame: 15, speed: 1, volume: 0.5 }],
      audio: [{ id: "webm-music", mediaId: audioAsset.id, startTime: 0, sourceStart: 0, sourceEnd: 0.5, duration: 0.5, volume: 0.3, loop: false, fadeIn: 0, fadeOut: 0 }],
    };
    const webmCreate = await jsonRequest(baseUrl, "/api/anime/edits", "POST", webmDraft);
    assert.equal(webmCreate.status, 201, JSON.stringify(webmCreate.data));
    const webm = webmCreate.data;
    assert.equal(webm.clips[0].mediaId, videoAsset.id);
    assert.equal(webm.format, "webm");

    const webmCancelDraft = await jsonRequest(baseUrl, `/api/anime/edits/${webm.id}/cancel`, "POST", {});
    assert.equal(webmCancelDraft.status, 201);
    assert.equal(webmCancelDraft.data.status, "draft");

    const webmFilmBefore = await fetch(`${baseUrl}/api/anime/edits/${webm.id}/film.mp4`);
    assertError({ status: webmFilmBefore.status, data: await readJson(webmFilmBefore) }, 404, /尚无成功导出的影片/);

    const webmExportStart = await jsonRequest(baseUrl, `/api/anime/edits/${webm.id}/export`, "POST", { revision: webm.revision });
    assert.equal(webmExportStart.status, 201, JSON.stringify(webmExportStart.data));
    assert.equal(webmExportStart.data.status, "exporting");
    const webmDone = await waitForEditIdle(baseUrl, webm.id);
    assert.equal(webmDone.status, "complete", webmDone.error);
    assert.equal(webmDone.exportedRevision, webm.revision);
    assert.equal(webmDone.video.format, "webm");
    assert.equal(webmDone.video.fps, 4);
    assert.equal(webmDone.video.frameCount, 2);
    assert.ok(Math.abs(webmDone.video.duration - 0.5) < 0.05, `WebM 时长应接近 0.5 秒，实际 ${webmDone.video.duration}`);
    assert.equal(webmDone.video.crf, 30);

    const webmFilm = await fetch(`${baseUrl}/api/anime/edits/${webm.id}/film.mp4`);
    assert.equal(webmFilm.status, 200);
    assert.match(webmFilm.headers.get("content-disposition") || "", /filename="anime-edited\.webm"/);
    assert.equal(webmFilm.headers.get("content-type"), "video/webm");
    const webmBytes = Buffer.from(await webmFilm.arrayBuffer());
    const webmDirectory = join(outputRoot, "edits", webm.id);
    assert.deepEqual(webmBytes, await readFile(join(webmDirectory, "edited.webm")));
    assert.equal((await readdir(webmDirectory)).includes("edited.mp4"), false);
    const downloadedWebm = join(root, "download.webm");
    await writeFile(downloadedWebm, webmBytes);
    const webmProbe = await inspectMediaFile(downloadedWebm);
    assert.match(webmProbe, /Video:.*vp9/i);
    assert.match(webmProbe, /Audio:.*opus/i);
    const webmFrames = await ffmpegBuffer(["-v", "error", "-i", downloadedWebm, "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
    assert.equal(webmFrames.length, 2 * 3);
    const webmAudio = await ffmpegBuffer(["-v", "error", "-i", downloadedWebm, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"]);
    assert.ok(webmAudio.length > 1000);
    assert.ok(webmAudio.some((value) => value > 5), "WebM 成品应包含真实音频样本");

    const cancelWebmComplete = await jsonRequest(baseUrl, `/api/anime/edits/${webm.id}/cancel`, "POST", {});
    assert.equal(cancelWebmComplete.status, 201);
    assert.equal(cancelWebmComplete.data.status, "complete");
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 模型配置加密保存、多配置规范化、超过限制的 HTTP 校验以及文件损坏恢复。
test("模型设置 HTTP 加密保存、多配置规范与损坏恢复", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-settings-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    const settingsDirectory = join(root, "settings");
    const configDirectory = join(settingsDirectory, "config");
    const settingsFile = join(configDirectory, "anime-model-settings.json.enc");
    const keyFile = join(configDirectory, "anime-model-settings.key");
    server = await startRunningServer();
    const { baseUrl } = server;

    const initial = await jsonRequest(baseUrl, "/api/anime/settings");
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.data.planner, { baseUrl: "", apiKey: "", model: "" });
    assert.deepEqual(initial.data.image, { baseUrl: "", apiKey: "", model: "" });
    assert.deepEqual(initial.data.profiles, []);
    assert.equal(initial.data.storage.scope, "custom");
    assert.equal(resolve(initial.data.storage.root), resolve(configDirectory));
    assert.equal(resolve(initial.data.storage.settingsFile), resolve(settingsFile));
    assert.equal(resolve(initial.data.storage.keyFile), resolve(keyFile));

    const fullBody = {
      planner: {
        baseUrl: " https://planner.example/v1 ",
        apiKey: " planner-secret-123 ",
        model: " writer ",
        plannerApi: "responses",
        imageApi: "openrouter",
        textVerified: true,
        imageVerified: true,
      },
      image: {
        baseUrl: " https://image.example/v1 ",
        apiKey: " image-secret-456 ",
        model: " painter ",
        imageApi: "openrouter",
      },
      profiles: [
        {
          id: "profile-main",
          name: " 主配置 ",
          planner: {
            baseUrl: "https://profile.example/v1",
            apiKey: "profile-secret-key",
            model: "profile-model",
            plannerApi: "responses",
            imageApi: "openrouter",
            textVerified: true,
            imageVerified: true,
          },
        },
        { id: "profile-main", name: "重复编号", planner: { baseUrl: "https://dup.example/v1", apiKey: "dup-secret", model: "dup" } },
        { id: "bad id", name: "非法编号空格", planner: { baseUrl: "https://x.example/v1", apiKey: "x-secret", model: "x" } },
        { id: "bad_id", name: "非法编号下划线", planner: { baseUrl: "https://x.example/v1", apiKey: "x-secret", model: "x" } },
        { id: "profile-ws", name: "   ", planner: { baseUrl: "https://x.example/v1", apiKey: "x-secret", model: "x" } },
        { id: "profile-ctl", name: "坏\u0001名", planner: { baseUrl: "https://x.example/v1", apiKey: "x-secret", model: "x" } },
        {
          id: "profile-backup",
          name: "备用模型",
          planner: { baseUrl: "https://backup.example/v1", apiKey: "backup-secret-key", model: "writer-lite", plannerApi: "chat", imageApi: "images", textVerified: false, imageVerified: false },
        },
      ],
      activeProfileId: "profile-backup",
    };

    const savedResult = await jsonRequest(baseUrl, "/api/anime/settings", "PUT", fullBody);
    assert.equal(savedResult.status, 200, JSON.stringify(savedResult.data));
    const saved = savedResult.data;
    assert.deepEqual(saved.planner, {
      baseUrl: "https://planner.example/v1",
      apiKey: "planner-secret-123",
      model: "writer",
      plannerApi: "responses",
      imageApi: "openrouter",
      textVerified: true,
      imageVerified: true,
    });
    assert.deepEqual(saved.image, {
      baseUrl: "https://image.example/v1",
      apiKey: "image-secret-456",
      model: "painter",
      imageApi: "openrouter",
    });
    assert.deepEqual(saved.profiles.map((profile: any) => profile.id), ["profile-main", "profile-backup"]);
    assert.deepEqual(saved.profiles.map((profile: any) => profile.name), ["主配置", "备用模型"]);
    assert.deepEqual(saved.profiles[0].planner, {
      baseUrl: "https://profile.example/v1",
      apiKey: "profile-secret-key",
      model: "profile-model",
      plannerApi: "responses",
      imageApi: "openrouter",
      textVerified: true,
      imageVerified: true,
    });
    assert.equal(saved.profiles[1].planner.apiKey, "backup-secret-key");
    assert.equal("textVerified" in saved.profiles[1].planner, false);
    assert.equal("imageVerified" in saved.profiles[1].planner, false);
    assert.equal(saved.activeProfileId, "profile-backup");
    assert.deepEqual(saved.storage, initial.data.storage);

    const encryptedText = await readFile(settingsFile, "utf8");
    const encrypted = JSON.parse(encryptedText);
    assert.equal(encrypted.version, 1);
    assert.equal(encrypted.algorithm, "aes-256-gcm");
    assert.match(encrypted.iv, /^[0-9a-f]{24}$/);
    assert.match(encrypted.authTag, /^[0-9a-f]{32}$/);
    assert.match(encrypted.ciphertext, /^[0-9a-f]+$/);
    for (const secret of ["planner-secret-123", "image-secret-456", "profile-secret-key", "backup-secret-key", "dup-secret", "x-secret"]) {
      assert.equal(encryptedText.includes(secret), false, `加密文件不得包含明文密钥 ${secret}`);
    }
    const keyText = (await readFile(keyFile, "utf8")).trim();
    assert.match(keyText, /^(?:[0-9a-f]{64}|dpapi:[A-Za-z0-9+/=]+)$/);
    assert.equal(encryptedText.includes(keyText), false);

    const restored = await jsonRequest(baseUrl, "/api/anime/settings");
    assert.equal(restored.status, 200);
    assert.deepEqual(restored.data, saved);

    // 篡改密文、写入损坏 JSON、替换错误密钥都返回 400，并可通过恢复文件复原。
    const tampered = { ...encrypted, ciphertext: `${encrypted.ciphertext[0] === "0" ? "1" : "0"}${encrypted.ciphertext.slice(1)}` };
    await writeFile(settingsFile, JSON.stringify(tampered));
    assertError(await jsonRequest(baseUrl, "/api/anime/settings"), 400, /模型连接配置已损坏或密钥不匹配/);
    await writeFile(settingsFile, encryptedText);
    assert.deepEqual((await jsonRequest(baseUrl, "/api/anime/settings")).data, saved);

    await writeFile(settingsFile, "not a valid encrypted settings file");
    assertError(await jsonRequest(baseUrl, "/api/anime/settings"), 400, /模型连接配置已损坏或密钥不匹配/);
    await writeFile(settingsFile, encryptedText);

    await writeFile(keyFile, "0".repeat(64));
    assertError(await jsonRequest(baseUrl, "/api/anime/settings"), 400, /模型连接配置已损坏或密钥不匹配/);
    await writeFile(keyFile, keyText);
    assert.deepEqual((await jsonRequest(baseUrl, "/api/anime/settings")).data, saved);

    // 20 套配置合法；21 套、名称超过 60 或空名称由 DTO 返回 400；空白名等由规范化丢弃。
    const profileList = (count: number) => Array.from({ length: count }, (_, index) => ({
      id: `profile-${index}`,
      name: `配置 ${index}`,
      planner: { baseUrl: "https://many.example/v1", apiKey: `many-secret-${index}`, model: `model-${index}` },
    }));
    const twenty = await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { planner: saved.planner, image: saved.image, profiles: profileList(20), activeProfileId: "profile-19" });
    assert.equal(twenty.status, 200, JSON.stringify(twenty.data));
    assert.equal(twenty.data.profiles.length, 20);
    assert.equal(twenty.data.activeProfileId, "profile-19");
    const twentyRestored = await jsonRequest(baseUrl, "/api/anime/settings");
    assert.equal(twentyRestored.data.profiles.length, 20);

    const twentyOne = await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { profiles: profileList(21), activeProfileId: "profile-20" });
    assertError(twentyOne, 400, /20/);
    assert.equal((await jsonRequest(baseUrl, "/api/anime/settings")).data.profiles.length, 20, "超过 20 套的请求不应覆盖已有配置");

    const name60 = await jsonRequest(baseUrl, "/api/anime/settings", "PUT", {
      planner: saved.planner,
      image: saved.image,
      profiles: [{ id: "profile-60", name: "a".repeat(60), planner: { baseUrl: "https://x.example/v1", apiKey: "k", model: "m" } }],
      activeProfileId: "missing",
    });
    assert.equal(name60.status, 200, JSON.stringify(name60.data));
    assert.equal(name60.data.profiles.length, 1);
    assert.equal(name60.data.profiles[0].name.length, 60);
    assert.equal("activeProfileId" in name60.data, false, "不在列表中的 activeProfileId 不应保留");

    assertError(await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { profiles: [{ id: "profile-61", name: "a".repeat(61), planner: { baseUrl: "https://x.example/v1", apiKey: "k", model: "m" } }] }), 400, /60/);
    assertError(await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { profiles: [{ id: "profile-empty", name: "", planner: { baseUrl: "https://x.example/v1", apiKey: "k", model: "m" } }] }), 400, /name/);

    const whitespaceProfile = await jsonRequest(baseUrl, "/api/anime/settings", "PUT", {
      profiles: [
        { id: "profile-ws", name: "   ", planner: { baseUrl: "https://x.example/v1", apiKey: "k", model: "m" } },
        { id: "profile-valid", name: " 保留 ", planner: { baseUrl: "https://x.example/v1", apiKey: "k", model: "m", textVerified: true } },
      ],
      activeProfileId: "profile-ws",
    });
    assert.equal(whitespaceProfile.status, 200, JSON.stringify(whitespaceProfile.data));
    assert.deepEqual(whitespaceProfile.data.profiles.map((profile: any) => [profile.id, profile.name]), [["profile-valid", "保留"]]);
    assert.equal("activeProfileId" in whitespaceProfile.data, false, "指向被丢弃配置的 activeProfileId 不应保留");
    assert.equal(whitespaceProfile.data.profiles[0].planner.textVerified, true);

    assertError(await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { profiles: [{ id: "bad-planner", name: "坏配置", planner: { plannerApi: "invalid" } }] }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { profiles: [{ id: "bad-image", name: "坏配置", planner: { imageApi: "invalid" } }] }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/settings", "PUT", { planner: { plannerApi: "invalid" } }), 400);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 模型列表代理、文字/图片检测、剧情续写与脱敏请求日志，通过真实本地 HTTP 桩服务验证。
test("模型代理、文字与图片检测、剧情续写及脱敏请求日志", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-models-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  let stub: Server | undefined;
  try {
    const png1024 = await makeColorPng("white", "1024x1024");
    const png64 = await makeColorPng("white", "64x64");
    const stubRequests: { method: string; url: string; authorization: string; body: string }[] = [];
    const stubState = { mode: "ok" };
    stub = createServer((request, response) => {
      void (async () => {
        const chunks: Buffer[] = [];
        for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        const bodyText = Buffer.concat(chunks).toString("utf8");
        stubRequests.push({ method: request.method || "", url: request.url || "", authorization: String(request.headers.authorization || ""), body: bodyText });
        const send = (status: number, payload: unknown, raw = false) => {
          response.writeHead(status, { "Content-Type": raw ? "text/plain" : "application/json" });
          response.end(raw ? String(payload) : JSON.stringify(payload));
        };
        if (request.method === "GET" && request.url === "/v1/models") {
          if (stubState.mode === "bizfail") return send(200, { success: false, code: 1001, msg: "模型列表访问受限" });
          if (stubState.mode === "shape") return send(200, { models: [{ slug: "glm-5.3" }] });
          if (stubState.mode === "httperr") return send(403, { error: { message: "权限不足 models-secret-xyz" } });
          if (stubState.mode === "empty") return send(200, { data: [] });
          if (stubState.mode === "badjson") return send(200, "not json", true);
          return send(200, { data: [{ id: "model-a" }, { id: " model-b " }, { id: "model-a" }, { id: " " }, { id: "" }] });
        }
        if (request.method === "POST" && request.url === "/v1/chat/completions") {
          const body = JSON.parse(bodyText || "{}") as { messages?: { role?: string; content?: string }[] };
          const system = String(body.messages?.[0]?.content || "");
          const prompt = String(body.messages?.[1]?.content || "");
          if (system.includes("验证文字接口")) {
            if (stubState.mode === "text401") return send(401, { error: { message: "denied text-secret-999" } });
            if (stubState.mode === "textbad") return send(200, { choices: [{ message: { content: JSON.stringify({ ok: false }) } }] });
            if (stubState.mode === "textbadjson") return send(200, { choices: [{ message: { content: "not-json" } }] });
            return send(200, { choices: [{ message: { content: JSON.stringify({ ok: true }) } }] });
          }
          if (system.includes("动画编剧助手")) {
            if (prompt.includes("长剧情")) return send(200, { choices: [{ message: { content: JSON.stringify({ suggestion: "长".repeat(161) }) } }] });
            if (prompt.includes("短剧情")) return send(200, { choices: [{ message: { content: JSON.stringify({ suggestion: "短".repeat(160) }) } }] });
            return send(200, { choices: [{ message: { content: JSON.stringify({ suggestion: "，它轻轻跳起  " }) } }] });
          }
          return send(400, { error: "unknown prompt" });
        }
        if (request.method === "POST" && request.url === "/v1/images/generations") {
          if (stubState.mode === "notpng") return send(200, { data: [{ b64_json: Buffer.from("not a png").toString("base64") }] });
          if (stubState.mode === "dims") return send(200, { data: [{ b64_json: png64.toString("base64") }] });
          if (stubState.mode === "img403") return send(403, { error: { message: "forbidden" } });
          return send(200, { data: [{ b64_json: png1024.toString("base64") }] });
        }
        send(404, { error: "not found" });
      })().catch((error) => {
        response.writeHead(500, { "Content-Type": "text/plain" });
        response.end(String(error));
      });
    });
    await new Promise<void>((resolveListen) => stub!.listen(0, "127.0.0.1", () => resolveListen()));
    const stubPort = (stub.address() as AddressInfo).port;
    const stubBase = `http://127.0.0.1:${stubPort}/v1`;

    server = await startRunningServer();
    const { baseUrl } = server;

    const initialLogs = await jsonRequest(baseUrl, "/api/anime/request-logs");
    assert.equal(initialLogs.status, 200);
    assert.deepEqual(initialLogs.data, { logs: [] });

    // 模型目录代理：OpenAI data[].id 去重，参数与上游失败映射为 HTTP 状态。
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { apiKey: "list-secret-xyz" }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: "not-a-url" }), 400, /包含协议的模型 API 地址/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: "ftp://example.com/v1" }), 400, /模型 API 地址格式无效/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: `${stubBase}?x=1` }), 400, /模型 API 地址格式无效/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, imageApi: "invalid" }), 400);

    const modelsOk = await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" });
    assert.equal(modelsOk.status, 201, JSON.stringify(modelsOk.data));
    assert.deepEqual(modelsOk.data, { models: ["model-a", "model-b"] });
    const lastModelsCall = stubRequests[stubRequests.length - 1];
    assert.equal(lastModelsCall.method, "GET");
    assert.equal(lastModelsCall.url, "/v1/models");
    assert.equal(lastModelsCall.authorization, "Bearer list-secret-xyz");

    stubState.mode = "bizfail";
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" }), 502, /模型接口返回业务错误 1001：模型列表访问受限/);
    stubState.mode = "shape";
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" }), 502, /模型接口响应格式无效：预期包含 data\[\]\.id/);
    stubState.mode = "httperr";
    const modelsHttpError = await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "models-secret-xyz" });
    assertError(modelsHttpError, 502, /模型接口返回 HTTP 403/);
    assert.match(modelsHttpError.data.error, /\[已隐藏\]/);
    assert.equal(modelsHttpError.data.error.includes("models-secret-xyz"), false);
    stubState.mode = "empty";
    const modelsEmpty = await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" });
    assert.equal(modelsEmpty.status, 201);
    assert.deepEqual(modelsEmpty.data, { models: [] });
    stubState.mode = "badjson";
    assertError(await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" }), 502, /JSON 格式无效/);
    stubState.mode = "ok";

    // 模拟抓取超时，验证 504 与中文错误信息（仅拦截桩服务地址，测试自身请求照常发送）。
    const realFetch = globalThis.fetch.bind(globalThis);
    const timeoutMock = context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).startsWith(stubBase)) throw Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
      return realFetch(input, init);
    });
    try {
      const modelsTimeout = await jsonRequest(baseUrl, "/api/anime/models", "POST", { baseUrl: stubBase, apiKey: "list-secret-xyz" });
      assertError(modelsTimeout, 504, /获取模型列表超时，请检查网络连接/);
    } finally {
      timeoutMock.mock.restore();
    }

    // 文字模型检测：DTO 必填、成功、非 {ok:true} 与上游错误脱敏。
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, model: "writer" }), 400, /apiKey/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "", model: "writer" }), 400, /apiKey/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { apiKey: "k", model: "writer" }), 400, /baseUrl/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "k" }), 400, /model/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "bad\nkey", model: "writer" }), 400, /控制字符/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "k", model: "writer", plannerApi: "invalid" }), 400);

    const checkTextOk = await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "text-key", model: "writer" });
    assert.equal(checkTextOk.status, 201, JSON.stringify(checkTextOk.data));
    assert.deepEqual(checkTextOk.data, { supported: true });
    const lastTextCall = stubRequests[stubRequests.length - 1];
    assert.equal(lastTextCall.url, "/v1/chat/completions");
    assert.equal(lastTextCall.authorization, "Bearer text-key");
    assert.match(lastTextCall.body, /"model":"writer"/);
    assert.match(lastTextCall.body, /验证文字接口/);

    stubState.mode = "textbad";
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "text-key", model: "writer" }), 400, /文字模型未返回验连结果/);
    stubState.mode = "textbadjson";
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "text-key", model: "writer" }), 400, /文字模型未返回有效的 JSON 正文/);
    stubState.mode = "text401";
    const checkTextDenied = await jsonRequest(baseUrl, "/api/anime/models/check-text", "POST", { baseUrl: stubBase, apiKey: "text-secret-999", model: "writer" });
    assertError(checkTextDenied, 400, /模型接口 chat\/completions 返回 HTTP 401/);
    assert.match(checkTextDenied.data.error, /\[已隐藏\]/);
    assert.equal(checkTextDenied.data.error.includes("text-secret-999"), false);
    stubState.mode = "ok";

    // 图片模型检测：DTO 必填、真实 PNG 成功、非 PNG/尺寸不符/上游拒绝被拒绝。
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model" }), 400, /size/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "128x128" }), 400, /size/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, model: "img-model", size: "1024x1024" }), 400, /apiKey/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", size: "1024x1024" }), 400, /model/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { apiKey: "img-key", model: "img-model", size: "1024x1024" }), 400, /baseUrl/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024", imageApi: "invalid" }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024", imageVerified: "yes" }), 400);

    const checkImageOk = await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024" });
    assert.equal(checkImageOk.status, 201, JSON.stringify(checkImageOk.data));
    assert.deepEqual(checkImageOk.data, { supported: true });
    const lastImageCall = stubRequests[stubRequests.length - 1];
    assert.equal(lastImageCall.url, "/v1/images/generations");
    assert.equal(lastImageCall.authorization, "Bearer img-key");
    const imageRequestBody = JSON.parse(lastImageCall.body);
    assert.equal(imageRequestBody.model, "img-model");
    assert.equal(imageRequestBody.size, "1024x1024");
    assert.equal(imageRequestBody.output_format, "png");
    assert.match(imageRequestBody.prompt, /蓝色圆形/);

    stubState.mode = "notpng";
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024" }), 422, /图片服务未返回有效的 PNG 原图/);
    stubState.mode = "dims";
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024" }), 422, /模型返回的图片尺寸为 64x64，需要 1024x1024/);
    stubState.mode = "img403";
    assertError(await jsonRequest(baseUrl, "/api/anime/models/check-image", "POST", { baseUrl: stubBase, apiKey: "img-key", model: "img-model", size: "1024x1024" }), 422, /HTTP 403/);
    stubState.mode = "ok";

    // 剧情续写：合法、160 字符边界、超过 160 返回空、空 prompt 与缺失 planner 400。
    const planner = { baseUrl: stubBase, apiKey: "story-key", model: "writer" };
    const continued = await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "小猫走向窗边", planner });
    assert.equal(continued.status, 201, JSON.stringify(continued.data));
    assert.deepEqual(continued.data, { suggestion: "，它轻轻跳起" });
    const continued160 = await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "短剧情", planner });
    assert.equal(continued160.status, 201);
    assert.equal(continued160.data.suggestion, "短".repeat(160));
    const continued161 = await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "长剧情", planner });
    assert.equal(continued161.status, 201);
    assert.equal(continued161.data.suggestion, "");
    assertError(await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "", planner }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "   ", planner }), 400, /请先输入剧情与动作/);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "有剧情" }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "x".repeat(16001), planner }), 400);
    assertError(await jsonRequest(baseUrl, "/api/anime/models/continue-story", "POST", { prompt: "有剧情", planner: { baseUrl: "ftp://example.com/v1", apiKey: "k", model: "m" } }), 400);

    // 请求日志只保留摘要，错误已脱敏且不包含任何 API Key。
    const logsResult = await jsonRequest(baseUrl, "/api/anime/request-logs");
    assert.equal(logsResult.status, 200);
    assert.equal(Array.isArray(logsResult.data.logs), true);
    const logs = logsResult.data.logs;
    assert.ok(logs.length >= 10, `应记录多次模型请求，实际 ${logs.length}`);
    assert.equal(logs[0].ok, true);
    assert.equal(logs[0].endpoint, "chat/completions");
    assert.equal(logs[0].model, "writer");
    assert.equal(logs[0].status, 200);
    assert.equal(logs[0].host, `127.0.0.1:${stubPort}`);
    assert.equal(typeof logs[0].durationMs, "number");
    assert.equal(Number.isNaN(Date.parse(logs[0].time)), false);
    assert.equal("body" in logs[0], false);
    const deniedLog = logs.find((entry: any) => entry.ok === false && entry.status === 401);
    assert.ok(deniedLog, "应包含上游 401 的失败日志");
    assert.equal(deniedLog.endpoint, "chat/completions");
    assert.equal(deniedLog.model, "writer");
    assert.match(deniedLog.error, /\[已隐藏\]/);
    assert.ok(logs.some((entry: any) => entry.ok === true && entry.endpoint === "images/generations" && entry.status === 200));
    const serializedLogs = JSON.stringify(logs);
    for (const secret of ["text-key", "text-secret-999", "img-key", "story-key", "list-secret-xyz", "models-secret-xyz"]) {
      assert.equal(serializedLogs.includes(secret), false, `请求日志不得包含 API Key ${secret}`);
    }
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    if (stub) await closeHttpServer(stub);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 本地安全防护、Swagger 文档与未知路由。
test("本机 Host/Origin 防护、API 文档与未知路由", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-security-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  let server: RunningServer | undefined;
  try {
    server = await startRunningServer();
    const { baseUrl, port } = server;

    const evilOrigin = await fetch(`${baseUrl}/api/anime/settings`, { headers: { Origin: "http://evil.example" } });
    assert.equal(evilOrigin.status, 403);
    const disallowedOrigin = await fetch(`${baseUrl}/api/anime/settings`, { headers: { Origin: "http://127.0.0.1:9999" } });
    assert.equal(disallowedOrigin.status, 403);
    const allowedOrigin = await fetch(`${baseUrl}/api/anime/settings`, { headers: { Origin: "http://127.0.0.1:33200" } });
    assert.equal(allowedOrigin.status, 200);
    const allowedLocalhostOrigin = await fetch(`${baseUrl}/api/anime/settings`, { headers: { Origin: "http://localhost:33200" } });
    assert.equal(allowedLocalhostOrigin.status, 200);
    const noOrigin = await fetch(`${baseUrl}/api/anime/settings`);
    assert.equal(noOrigin.status, 200);

    const evilHost = await rawHttpRequest(port, "/api/anime/settings", { Host: "evil.example" });
    assert.equal(evilHost.status, 403);
    const allowedLocalhostHost = await rawHttpRequest(port, "/api/anime/settings", { Host: `localhost:${port}` });
    assert.equal(allowedLocalhostHost.status, 200);

    const docs = await fetch(`${baseUrl}/api-docs`);
    assert.equal(docs.status, 200);
    const docsHtml = await docs.text();
    assert.match(docsHtml, /swagger/i);
    const docsJson = await jsonRequest(baseUrl, "/api-docs-json");
    assert.equal(docsJson.status, 200);
    assert.match(String(docsJson.data.openapi), /^3\./);
    assert.equal(docsJson.data.info.title, "Anime Frame Studio API");
    assert.ok(docsJson.data.paths["/api/anime/settings"]);
    assert.ok(docsJson.data.paths["/api/anime/media"]);

    const unknown = await jsonRequest(baseUrl, "/api/anime/does-not-exist");
    assert.equal(unknown.status, 404);
    assert.equal(typeof unknown.data.error, "string");
    assert.match(unknown.data.error, /Cannot GET/);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});

// 端口以 517 开头时 bootstrap 必须拒绝且不残留监听。
test("bootstrap 拒绝 517 开头的端口且不残留监听", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-port-"));
  const previousEnvironment = snapshotEnvironment();
  configureTemporaryEnvironment(root);
  try {
    await assert.rejects(() => bootstrap({ port: 51700 }), /517/);
    await assert.rejects(() => bootstrap({ port: 51799 }), /动漫后端不允许使用 517 开头的端口，当前为 51799/);
  } finally {
    restoreEnvironment(previousEnvironment);
    await rm(root, { recursive: true, force: true });
  }
});
