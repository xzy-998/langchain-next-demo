import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { createServer, type IncomingHttpHeaders, type IncomingMessage, type ServerResponse } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import { bootstrap } from "../main";
import { readFrameArchive } from "./anime.archive";
import type { AnimeFrame, AnimeProject, AnimeReferenceKind } from "./anime.types";

const execFileAsync = promisify(execFile);

// 与后端共用 FFmpeg 回退链：环境变量、项目内 ffmpeg-static、系统 PATH。
function ffmpegBinary() { return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg"; }

async function execBuffer(file: string, args: string[]) {
  const result = await execFileAsync(file, args, { encoding: "buffer", maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  return Buffer.from((result as unknown as { stdout: Buffer }).stdout);
}

// 用 FFmpeg 生成真实纯色 PNG 作为原画、参考图与上游响应夹具。
function colorPng(color: string, size = "1024x1024") {
  return execBuffer(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"]);
}

// 解析 PNG 魔数与 IHDR 尺寸，用于核对原图与缩略图真实像素尺寸。
function pngSize(bytes: Buffer) {
  assert.ok(bytes.length >= 45, "PNG 文件长度不足");
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "PNG 魔数不正确");
  assert.equal(bytes.subarray(12, 16).toString("ascii"), "IHDR", "PNG 缺少 IHDR");
  assert.ok(bytes.includes(Buffer.from("IEND")), "PNG 缺少 IEND");
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// 用 FFmpeg 把图片缩成 1 像素，核对缩略图确实来自对应的原图版本。
async function firstPixel(filePath: string) {
  const bytes = await execBuffer(ffmpegBinary(), ["-v", "error", "-i", filePath, "-vf", "scale=1:1", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
  assert.equal(bytes.length, 3, "1x1 rgb24 应输出 3 字节");
  return { r: bytes[0], g: bytes[1], b: bytes[2] };
}

const png = { red: Buffer.alloc(0), green: Buffer.alloc(0), blue: Buffer.alloc(0), yellow: Buffer.alloc(0), cyan: Buffer.alloc(0) };
const smallPng = { purple: Buffer.alloc(0), orange: Buffer.alloc(0), cyan: Buffer.alloc(0) };

const ids = { basic: "", regen: "", renderer: "", batch: "", refs: "", genRefs: "", busy: "", archiveSeed: "", empty: "" };
const busyRefId = "11111111-1111-4111-8111-111111111111";
const archiveRefId = "22222222-2222-4222-8222-222222222222";

const rendererCurrentHtml = "<!doctype html><html><head><title>v2</title></head><body>当前版本第二版</body></html>";
const rendererV0Html = "<!doctype html><html><head><title>v0</title></head><body>历史版本第零版</body></html>";
const rendererSecondHtml = "<!doctype html><html><head><title>frame2</title></head><body>第二帧源码</body></html>";
const archiveHtml1 = "<!doctype html><html><head><title>archive1</title></head><body>归档第一帧</body></html>";
const archiveHtml2 = "<!doctype html><html><head><title>archive2</title></head><body>归档第二帧</body></html>";

let root = "";
let settingsDir = "";
let base = "";
let upstreamBase = "";
let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
let upstreamServer: ReturnType<typeof createServer> | undefined;

const envNames = ["ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR", "ANIME_RETRY_DELAY_MS", "ANIME_FFMPEG_PATH", "ANIME_BROWSER_PATH"];
const originalEnv: Record<string, string | undefined> = {};
function captureEnv() { for (const name of envNames) originalEnv[name] = process.env[name]; }
function restoreEnv() {
  for (const name of envNames) {
    const value = originalEnv[name];
    if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
}

type UpstreamCall = { url: string; method: string; headers: IncomingHttpHeaders; body: Buffer };
const upstreamCalls: UpstreamCall[] = [];
let upstreamResponses: Buffer[] = [];
let blockNextImage: (() => void) | null = null;

function blockNextUpstreamImage() {
  let resolve!: () => void;
  const started = new Promise<void>((done) => { resolve = done; });
  blockNextImage = resolve;
  return started;
}

async function handleUpstream(req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const body = Buffer.concat(chunks);
  const url = req.url || "";
  upstreamCalls.push({ url, method: req.method || "", headers: req.headers, body });
  const isImage = url.endsWith("/images/generations") || url.endsWith("/images/edits") || url.endsWith("/images");
  if (isImage && blockNextImage) {
    const resolve = blockNextImage;
    blockNextImage = null;
    resolve();
    req.socket.once("close", () => { if (!res.writableEnded) res.destroy(); });
    return;
  }
  res.setHeader("Content-Type", "application/json");
  if (isImage) {
    const response = upstreamResponses.shift() ?? png.red;
    res.end(JSON.stringify({ data: [{ b64_json: response.toString("base64") }] }));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: { message: `unexpected upstream request ${url}` } }));
  void req;
}

type SeedSpec = {
  frameCount: number;
  completedFrames?: number;
  title?: string;
  frameRenderer?: "html" | "three";
  pngs?: Record<number, Buffer>;
  prompts?: Record<number, string>;
  revisions?: Record<number, number>;
  currentHtml?: Record<number, string>;
  history?: Array<{ index: number; revision: number; png: Buffer; html?: string }>;
  references?: Array<{ id: string; name: string; kind: AnimeReferenceKind; bytes: Buffer }>;
  readyMedia?: boolean;
};

// 在临时输出目录写入带真实 PNG 的完整 project.json，首次请求由 AnimeService 从磁盘加载。
async function seedProject(id: string, spec: SeedSpec) {
  const directory = join(root, id);
  await mkdir(join(directory, "frames"), { recursive: true });
  for (const [key, bytes] of Object.entries(spec.pngs || {})) {
    await writeFile(join(directory, "frames", `frame-${String(Number(key)).padStart(4, "0")}.png`), bytes);
  }
  for (const [key, html] of Object.entries(spec.currentHtml || {})) {
    await writeFile(join(directory, "frames", `frame-${String(Number(key)).padStart(4, "0")}.html`), html);
  }
  if (spec.history?.length) await mkdir(join(directory, "frames", "history"), { recursive: true });
  for (const entry of spec.history || []) {
    const stem = `frame-${String(entry.index).padStart(4, "0")}-v${entry.revision}`;
    await writeFile(join(directory, "frames", "history", `${stem}.png`), entry.png);
    if (entry.html !== undefined) await writeFile(join(directory, "frames", "history", `${stem}.html`), entry.html);
  }
  if (spec.references?.length) await mkdir(join(directory, "references"), { recursive: true });
  for (const reference of spec.references || []) {
    await writeFile(join(directory, "references", `${reference.id}.png`), reference.bytes);
  }
  const completedFrames = spec.completedFrames ?? spec.frameCount;
  const frames: AnimeFrame[] = Array.from({ length: spec.frameCount }, (_, offset) => {
    const index = offset + 1;
    const revision = spec.revisions?.[index];
    return {
      index,
      prompt: spec.prompts?.[index] ?? `第 ${index} 帧原始提示词`,
      ...(revision !== undefined ? { revision } : {}),
    };
  });
  const project: AnimeProject = {
    id,
    title: spec.title ?? "测试片段",
    prompt: "橙猫在草地上行走",
    style: "水彩动画",
    consistency: "橙猫，固定机位",
    frameCount: spec.frameCount,
    fps: 2,
    size: "1024x1024",
    frames,
    status: completedFrames === 0 ? "ready" : completedFrames === spec.frameCount ? "complete" : "paused",
    completedFrames,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    error: "",
    videoReady: false,
    ...(spec.frameRenderer
      ? { frameRenderer: spec.frameRenderer }
      : { imageModel: "image-model", imageBaseUrl: upstreamBase, imageApi: "images" as const }),
    ...(spec.references?.length
      ? { references: spec.references.map(({ id: refId, name, kind }) => ({ id: refId, name, kind })) }
      : {}),
  };
  if (spec.readyMedia) {
    project.videoReady = true;
    project.gifReady = true;
    project.video = { frameCount: spec.frameCount, fps: 2, duration: 1 };
    project.gif = { frameCount: spec.frameCount, fps: 2, duration: 1 };
  }
  await writeFile(join(directory, "project.json"), JSON.stringify(project, null, 2));
  return directory;
}

async function seedAll() {
  ids.basic = randomUUID();
  await seedProject(ids.basic, { frameCount: 2, pngs: { 1: png.red, 2: png.blue } });

  ids.regen = randomUUID();
  await seedProject(ids.regen, { frameCount: 2, pngs: { 1: png.red, 2: png.blue }, readyMedia: true });

  ids.renderer = randomUUID();
  await seedProject(ids.renderer, {
    frameCount: 2,
    frameRenderer: "html",
    revisions: { 1: 2 },
    pngs: { 1: png.yellow, 2: png.blue },
    currentHtml: { 1: rendererCurrentHtml, 2: rendererSecondHtml },
    history: [
      { index: 1, revision: 0, png: png.green, html: rendererV0Html },
      { index: 1, revision: 1, png: png.cyan },
      { index: 1, revision: 2, png: png.yellow, html: rendererCurrentHtml },
    ],
    readyMedia: true,
  });

  ids.batch = randomUUID();
  await seedProject(ids.batch, { frameCount: 3, pngs: { 1: png.red, 2: png.green, 3: png.blue } });

  ids.refs = randomUUID();
  await seedProject(ids.refs, { frameCount: 1, completedFrames: 0 });

  ids.genRefs = randomUUID();
  await seedProject(ids.genRefs, { frameCount: 1, completedFrames: 0 });

  ids.busy = randomUUID();
  await seedProject(ids.busy, {
    frameCount: 1,
    pngs: { 1: png.red },
    references: [{ id: busyRefId, name: "既有角色", kind: "character", bytes: smallPng.purple }],
  });

  ids.archiveSeed = randomUUID();
  await seedProject(ids.archiveSeed, {
    frameCount: 2,
    frameRenderer: "html",
    pngs: { 1: png.red, 2: png.blue },
    currentHtml: { 1: archiveHtml1, 2: archiveHtml2 },
    history: [{ index: 1, revision: 0, png: png.green, html: "<html><body>历史版本不应进入原图包</body></html>" }],
    references: [{ id: archiveRefId, name: "归档参考", kind: "style", bytes: smallPng.orange }],
  });

  ids.empty = randomUUID();
  await seedProject(ids.empty, { frameCount: 1, completedFrames: 0 });
}

type HttpResult = { status: number; headers: Headers; bytes: Buffer; text: string; json: any };

async function http(path: string, init?: RequestInit): Promise<HttpResult> {
  const response = await fetch(`${base}${path}`, init);
  const bytes = Buffer.from(await response.arrayBuffer());
  const text = bytes.toString("utf8");
  const contentType = response.headers.get("content-type") || "";
  let json: any;
  if (contentType.includes("application/json") && text) json = JSON.parse(text);
  return { status: response.status, headers: response.headers, bytes, text, json };
}

function jsonInit(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function credentials(apiKey = "test-secret") {
  return { baseUrl: upstreamBase, apiKey, model: "image-model", imageApi: "images" };
}

function assertError(result: HttpResult, status: number, pattern?: RegExp) {
  assert.equal(result.status, status, `期望 HTTP ${status}，实际 ${result.status}：${result.text.slice(0, 300)}`);
  assert.equal(typeof result.json?.error, "string", "错误响应应包含 error 文本");
  assert.ok(result.json.error.length > 0);
  if (pattern) assert.match(result.json.error, pattern);
}

async function uploadReference(projectId: string, kind: string | undefined, name: string | undefined, bytes?: Buffer, filename = "reference.png") {
  const form = new FormData();
  if (bytes) form.append("file", new Blob([new Uint8Array(bytes)], { type: "image/png" }), filename);
  const query = new URLSearchParams();
  if (kind !== undefined) query.set("kind", kind);
  if (name !== undefined) query.set("name", name);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return http(`/projects/${projectId}/references${suffix}`, { method: "POST", body: form });
}

async function waitForProject(id: string, predicate: (project: AnimeProject) => boolean, label = "任务") {
  const deadline = Date.now() + 20000;
  let last: AnimeProject | undefined;
  while (Date.now() < deadline) {
    const response = await http(`/projects/${id}`);
    assert.equal(response.status, 200, `轮询 ${id} 返回 ${response.status}`);
    last = response.json as AnimeProject;
    if (predicate(last)) return last;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  assert.fail(`等待${label}超时，最后状态：${JSON.stringify(last && { status: last.status, regeneratingFrame: last.regeneratingFrame, error: last.error })}`);
}

function waitForIdle(id: string, label?: string) {
  return waitForProject(id, (project) => !["planning", "generating", "exporting"].includes(project.status) && project.regeneratingFrame === undefined, label);
}

async function assertMissing(path: string, message?: string) {
  await assert.rejects(() => stat(path), (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT", message);
}

function frameDiskPath(projectId: string, index: number, extension: "png" | "html" = "png") {
  return join(root, projectId, "frames", `frame-${String(index).padStart(4, "0")}.${extension}`);
}

function historyDiskPath(projectId: string, index: number, revision: number, extension: "png" | "html" = "png") {
  return join(root, projectId, "frames", "history", `frame-${String(index).padStart(4, "0")}-v${revision}.${extension}`);
}

function thumbDiskPath(projectId: string, index: number, revision: number) {
  return join(root, projectId, "frames", "thumbs", `frame-${String(index).padStart(4, "0")}-v${revision}.png`);
}

async function cleanupAll() {
  let closeError: unknown;
  if (app) {
    try { await app.close(); } catch (error) { closeError = error; }
  }
  if (upstreamServer?.listening) {
    upstreamServer.closeAllConnections?.();
    await new Promise<void>((resolve) => upstreamServer!.close(() => resolve()));
  }
  restoreEnv();
  if (root) await rm(root, { recursive: true, force: true }).catch(() => undefined);
  if (closeError) throw closeError;
}

before(async () => {
  captureEnv();
  root = await mkdtemp(join(tmpdir(), "anime-http-frames-refs-"));
  try {
    settingsDir = join(root, "settings");
    process.env.ANIME_OUTPUT_DIR = root;
    process.env.ANIME_SETTINGS_DIR = settingsDir;
    process.env.ANIME_RETRY_DELAY_MS = "5";
    const [red, green, blue, yellow, cyan, purple, orange, smallCyan] = await Promise.all([
      colorPng("red"), colorPng("green"), colorPng("blue"), colorPng("yellow"), colorPng("cyan"),
      colorPng("purple", "64x64"), colorPng("orange", "64x64"), colorPng("cyan", "64x64"),
    ]);
    Object.assign(png, { red, green, blue, yellow, cyan });
    Object.assign(smallPng, { purple, orange, cyan: smallCyan });
    upstreamServer = createServer(handleUpstream);
    await new Promise<void>((resolve) => upstreamServer!.listen(0, "127.0.0.1", resolve));
    upstreamBase = `http://127.0.0.1:${(upstreamServer.address() as AddressInfo).port}/v1`;
    await seedAll();
    app = await bootstrap({ port: 0 });
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/anime`;
  } catch (error) {
    await cleanupAll();
    throw error;
  }
});

after(async () => {
  await cleanupAll();
});

test("GET 帧原图：返回真实 PNG 字节，越界、非整数、未完成与不存在项目按约定拒绝", async () => {
  const first = await http(`/projects/${ids.basic}/frames/1`);
  assert.equal(first.status, 200);
  assert.match(first.headers.get("content-type") || "", /^image\/png/);
  assert.equal(first.headers.get("cache-control"), "private, no-cache");
  assert.deepEqual(first.bytes, png.red);
  assert.deepEqual(pngSize(first.bytes), { width: 1024, height: 1024 });

  const second = await http(`/projects/${ids.basic}/frames/2`);
  assert.equal(second.status, 200);
  assert.deepEqual(second.bytes, png.blue);
  assert.deepEqual(second.bytes, await readFile(frameDiskPath(ids.basic, 2)));

  assertError(await http(`/projects/${ids.basic}/frames/3`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/0`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/-1`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/abc`), 400);
  assertError(await http(`/projects/${ids.empty}/frames/1`), 404, /该帧尚未生成/);
  const unknown = randomUUID();
  assertError(await http(`/projects/${unknown}/frames/1`), 404, /任务不存在/);
  assertError(await http(`/projects/not-a-uuid/frames/1`), 404, /任务不存在/);
});

test("帧缩略图：首次生成 320 宽真实 PNG，二次请求命中缓存且内容来自原图", async () => {
  const thumb = await http(`/projects/${ids.basic}/frames/1/thumbnail.png`);
  assert.equal(thumb.status, 200);
  assert.match(thumb.headers.get("content-type") || "", /^image\/png/);
  assert.equal(thumb.headers.get("cache-control"), "private, no-cache");
  assert.deepEqual(pngSize(thumb.bytes), { width: 320, height: 320 });
  assert.ok(pngSize(thumb.bytes).width < pngSize(png.red).width, "缩略图宽度应小于原图");
  assert.deepEqual(pngSize(png.red), { width: 1024, height: 1024 });

  const disk = thumbDiskPath(ids.basic, 1, 0);
  assert.deepEqual(await readFile(disk), thumb.bytes);
  assert.deepEqual(await readdir(join(root, ids.basic, "frames", "thumbs")), ["frame-0001-v0.png"]);
  const pixel = await firstPixel(disk);
  assert.ok(pixel.r > 180 && pixel.g < 60 && pixel.b < 60, `缩略图应来自红色首帧，实际 ${JSON.stringify(pixel)}`);
  const before = await stat(disk);

  const cached = await http(`/projects/${ids.basic}/frames/1/thumbnail.png`);
  assert.equal(cached.status, 200);
  assert.deepEqual(cached.bytes, thumb.bytes);
  const afterStat = await stat(disk);
  assert.equal(afterStat.mtimeMs, before.mtimeMs, "二次请求不应重新生成缩略图");

  assertError(await http(`/projects/${ids.basic}/frames/3/thumbnail.png`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/abc/thumbnail.png`), 400);
  assertError(await http(`/projects/${ids.empty}/frames/1/thumbnail.png`), 404, /该帧尚未生成/);
});

test("单帧重绘：更新版本与提示词、保留历史、重建缩略图，恢复历史版本可往返", async () => {
  const originalPrompt = "第 2 帧原始提示词";
  const oldThumb = await http(`/projects/${ids.regen}/frames/2/thumbnail.png`);
  assert.equal(oldThumb.status, 200);
  const oldThumbPath = thumbDiskPath(ids.regen, 2, 0);
  assert.deepEqual(await readFile(oldThumbPath), oldThumb.bytes);
  const bluePixel = await firstPixel(oldThumbPath);
  assert.ok(bluePixel.b > 180 && bluePixel.r < 60 && bluePixel.g < 60, `初始缩略图应为蓝色，实际 ${JSON.stringify(bluePixel)}`);
  const beforeProject = await http(`/projects/${ids.regen}`);
  assert.equal(beforeProject.json.videoReady, true);
  assert.equal(beforeProject.json.gifReady, true);
  assert.equal(beforeProject.json.frames[1].prompt, originalPrompt);

  upstreamResponses = [png.green];
  const callsBefore = upstreamCalls.length;
  const regenerate = await http(`/projects/${ids.regen}/frames/2/regenerate`, jsonInit("POST", {
    ...credentials("regen-secret"), prompt: "把第二帧改成绿色",
  }));
  assert.equal(regenerate.status, 201);
  const completed = await waitForIdle(ids.regen, "单帧重绘");
  assert.equal(completed.status, "complete", completed.error);
  assert.equal(completed.error, "");
  assert.equal(completed.completedFrames, 2);
  assert.equal(completed.frames[1].revision, 1);
  assert.equal(completed.frames[1].prompt, "把第二帧改成绿色");
  assert.equal(completed.frames[0].prompt, "第 1 帧原始提示词");
  assert.equal(completed.videoReady, false);
  assert.equal(completed.gifReady, false);
  assert.equal(completed.video, undefined);
  assert.equal(completed.gif, undefined);

  assert.deepEqual(await readFile(frameDiskPath(ids.regen, 2)), png.green);
  assert.deepEqual(await readFile(frameDiskPath(ids.regen, 1)), png.red);
  assert.deepEqual((await http(`/projects/${ids.regen}/frames/2`)).bytes, png.green);

  const imageCalls = upstreamCalls.slice(callsBefore);
  assert.equal(imageCalls.length, 1);
  assert.equal(imageCalls[0].url, "/v1/images/edits");
  assert.equal(imageCalls[0].headers.authorization, "Bearer regen-secret");
  assert.match(imageCalls[0].body.toString("utf8"), /filename="frame-0001\.png"/);
  assert.match(imageCalls[0].body.toString("utf8"), /filename="frame-0002\.png"/);
  assert.match(imageCalls[0].body.toString("utf8"), /把第二帧改成绿色/);
  assert.ok(imageCalls[0].body.includes(png.red), "重绘请求应携带首帧原图字节");
  assert.ok(imageCalls[0].body.includes(png.blue), "重绘请求应携带当前帧原图字节");

  const history = await http(`/projects/${ids.regen}/frames/2/history`);
  assert.equal(history.status, 200);
  assert.deepEqual(history.json, {
    current: 1,
    versions: [
      { revision: 1, current: true, hasHtml: false },
      { revision: 0, current: false, hasHtml: false },
    ],
  });
  const previous = await http(`/projects/${ids.regen}/frames/2/history/0`);
  assert.equal(previous.status, 200);
  assert.match(previous.headers.get("content-type") || "", /^image\/png/);
  assert.equal(previous.headers.get("cache-control"), "private, max-age=31536000, immutable");
  assert.deepEqual(previous.bytes, png.blue);
  assert.deepEqual(await readFile(historyDiskPath(ids.regen, 2, 0)), png.blue);
  assertError(await http(`/projects/${ids.regen}/frames/2/history/1`), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.regen}/frames/2/history/2`), 404, /历史版本不存在或已清理/);
  assertError(await http(`/projects/${ids.regen}/frames/2/history/-1`), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.regen}/frames/2/history/abc`), 400);
  assertError(await http(`/projects/${ids.regen}/frames/3/history`), 404, /该帧尚未生成/);

  // 重绘后旧缩略图被清理，新 revision 重新生成内容不同的小尺寸 PNG。
  await assertMissing(oldThumbPath, "重绘后旧缩略图应被清理");
  const newThumb = await http(`/projects/${ids.regen}/frames/2/thumbnail.png`);
  assert.equal(newThumb.status, 200);
  assert.notDeepEqual(newThumb.bytes, oldThumb.bytes);
  assert.deepEqual(pngSize(newThumb.bytes), { width: 320, height: 320 });
  const newThumbPath = thumbDiskPath(ids.regen, 2, 1);
  assert.deepEqual(await readFile(newThumbPath), newThumb.bytes);
  const greenPixel = await firstPixel(newThumbPath);
  assert.ok(greenPixel.g > 80 && greenPixel.r < 60 && greenPixel.b < 60, `新缩略图应为绿色，实际 ${JSON.stringify(greenPixel)}`);

  // 恢复历史版本 0：当前版本 1 进入 history，目标版本文件移除，revision 增加。
  const restoreFirst = await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: 0 }));
  assert.equal(restoreFirst.status, 201);
  assert.equal(restoreFirst.json.frames[1].revision, 2);
  assert.equal(restoreFirst.json.videoReady, false);
  assert.equal(restoreFirst.json.gifReady, false);
  assert.deepEqual(await readFile(frameDiskPath(ids.regen, 2)), png.blue);
  assert.deepEqual((await http(`/projects/${ids.regen}/frames/2`)).bytes, png.blue);
  const historyAfterRestore = await http(`/projects/${ids.regen}/frames/2/history`);
  assert.deepEqual(historyAfterRestore.json, {
    current: 2,
    versions: [
      { revision: 2, current: true, hasHtml: false },
      { revision: 1, current: false, hasHtml: false },
    ],
  });
  assertError(await http(`/projects/${ids.regen}/frames/2/history/0`), 404, /历史版本不存在或已清理/);
  await assertMissing(historyDiskPath(ids.regen, 2, 0), "被恢复的历史版本文件应移除");
  assert.deepEqual(await readFile(historyDiskPath(ids.regen, 2, 1)), png.green);
  const restoredPrevious = await http(`/projects/${ids.regen}/frames/2/history/1`);
  assert.equal(restoredPrevious.status, 200);
  assert.deepEqual(restoredPrevious.bytes, png.green);

  // 再次恢复刚进入 history 的上一版，验证可继续往返恢复。
  const restoreAgain = await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: 1 }));
  assert.equal(restoreAgain.status, 201);
  assert.equal(restoreAgain.json.frames[1].revision, 3);
  assert.deepEqual(await readFile(frameDiskPath(ids.regen, 2)), png.green);
  assert.deepEqual((await http(`/projects/${ids.regen}/frames/2/history`)).json, {
    current: 3,
    versions: [
      { revision: 3, current: true, hasHtml: false },
      { revision: 2, current: false, hasHtml: false },
    ],
  });
  assert.deepEqual(await readFile(historyDiskPath(ids.regen, 2, 2)), png.blue);
  assertError(await http(`/projects/${ids.regen}/frames/2/history/1`), 404, /历史版本不存在或已清理/);

  // 非法恢复请求不改变当前版本。
  assertError(await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: 3 })), 400, /该版本已是当前原画/);
  assertError(await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: -1 })), 400);
  assertError(await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", {})), 400);
  assertError(await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: "1" })), 400);
  assertError(await http(`/projects/${ids.regen}/frames/2/restore`, jsonInit("POST", { revision: 99 })), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.regen}/frames/9/restore`, jsonInit("POST", { revision: 0 })), 400, /只能恢复已生成原画/);
  assertError(await http(`/projects/${ids.regen}/frames/abc/restore`, jsonInit("POST", { revision: 0 })), 400);
  assertError(await http(`/projects/${randomUUID()}/frames/1/restore`, jsonInit("POST", { revision: 0 })), 404, /任务不存在/);
  assert.equal((await http(`/projects/${ids.regen}`)).json.frames[1].revision, 3);
});

test("帧历史列表与历史文件：current/倒序/hasHtml 正确，当前与非法版本按实现拒绝", async () => {
  const rendererHistory = await http(`/projects/${ids.renderer}/frames/1/history`);
  assert.equal(rendererHistory.status, 200);
  assert.deepEqual(rendererHistory.json, {
    current: 2,
    versions: [
      { revision: 2, current: true, hasHtml: true },
      { revision: 1, current: false, hasHtml: false },
      { revision: 0, current: false, hasHtml: true },
    ],
  });

  const secondFrameHistory = await http(`/projects/${ids.renderer}/frames/2/history`);
  assert.equal(secondFrameHistory.status, 200);
  assert.deepEqual(secondFrameHistory.json, { current: 0, versions: [{ revision: 0, current: true, hasHtml: true }] });

  const basicHistory = await http(`/projects/${ids.basic}/frames/1/history`);
  assert.equal(basicHistory.status, 200);
  assert.deepEqual(basicHistory.json, { current: 0, versions: [{ revision: 0, current: true, hasHtml: false }] });

  assertError(await http(`/projects/${ids.empty}/frames/1/history`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/9/history`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.basic}/frames/abc/history`), 400);
  assertError(await http(`/projects/${randomUUID()}/frames/1/history`), 404, /任务不存在/);

  const v0 = await http(`/projects/${ids.renderer}/frames/1/history/0`);
  assert.equal(v0.status, 200);
  assert.match(v0.headers.get("content-type") || "", /^image\/png/);
  assert.equal(v0.headers.get("cache-control"), "private, max-age=31536000, immutable");
  assert.deepEqual(v0.bytes, png.green);
  assert.deepEqual(v0.bytes, await readFile(historyDiskPath(ids.renderer, 1, 0)));

  const v1 = await http(`/projects/${ids.renderer}/frames/1/history/1`);
  assert.equal(v1.status, 200);
  assert.deepEqual(v1.bytes, png.cyan);
  assert.deepEqual(v1.bytes, await readFile(historyDiskPath(ids.renderer, 1, 1)));

  assertError(await http(`/projects/${ids.renderer}/frames/1/history/2`), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/history/-1`), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/history/99`), 404, /历史版本不存在或已清理/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/history/abc`), 400);
  assertError(await http(`/projects/${ids.renderer}/frames/9/history/0`), 404, /该帧尚未生成/);
  assertError(await http(`/projects/${ids.renderer}/frames/2/history/0`), 404, /历史版本不存在/);
  assertError(await http(`/projects/${ids.empty}/frames/1/history/0`), 404, /该帧尚未生成/);

  // 当前版本原图与源码保持磁盘内容。
  const currentPng = await http(`/projects/${ids.renderer}/frames/1`);
  assert.deepEqual(currentPng.bytes, png.yellow);
  assert.equal(await readFile(frameDiskPath(ids.renderer, 1, "html"), "utf8"), rendererCurrentHtml);
});

test("恢复历史版本：带 frameRenderer 时 PNG/HTML 同步，缺源码 404，旧当前版本可再次恢复且影片 GIF 失效", async () => {
  const before = await http(`/projects/${ids.renderer}`);
  assert.equal(before.json.videoReady, true);
  assert.equal(before.json.gifReady, true);
  assert.ok(before.json.video);
  assert.ok(before.json.gif);

  // 历史 v1 缺少同名 HTML，无法在 HTML 渲染片段中恢复。
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: 1 })), 404, /源码文件缺失/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: 2 })), 400, /该版本已是当前原画/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: 99 })), 404, /历史版本不存在或已清理/);
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: -1 })), 400);
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", {})), 400);
  assertError(await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: "x" })), 400);
  assertError(await http(`/projects/${ids.renderer}/frames/9/restore`, jsonInit("POST", { revision: 0 })), 400, /只能恢复已生成原画/);
  assertError(await http(`/projects/${ids.renderer}/frames/abc/restore`, jsonInit("POST", { revision: 0 })), 400);
  assertError(await http(`/projects/${randomUUID()}/frames/1/restore`, jsonInit("POST", { revision: 0 })), 404, /任务不存在/);
  assert.equal((await http(`/projects/${ids.renderer}`)).json.frames[0].revision, 2);
  assert.deepEqual(await readFile(frameDiskPath(ids.renderer, 1)), png.yellow);
  assert.equal(await readFile(frameDiskPath(ids.renderer, 1, "html"), "utf8"), rendererCurrentHtml);

  const restored = await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: 0 }));
  assert.equal(restored.status, 201);
  assert.equal(restored.json.frames[0].revision, 3);
  assert.equal(restored.json.videoReady, false);
  assert.equal(restored.json.gifReady, false);
  assert.equal(restored.json.video, undefined);
  assert.equal(restored.json.gif, undefined);
  assert.deepEqual(await readFile(frameDiskPath(ids.renderer, 1)), png.green);
  assert.equal(await readFile(frameDiskPath(ids.renderer, 1, "html"), "utf8"), rendererV0Html);
  await assertMissing(historyDiskPath(ids.renderer, 1, 0), "目标历史版本 PNG 应被移除");
  await assertMissing(historyDiskPath(ids.renderer, 1, 0, "html"), "目标历史版本 HTML 应被移除");
  assert.deepEqual(await readFile(historyDiskPath(ids.renderer, 1, 2)), png.yellow);
  assert.equal(await readFile(historyDiskPath(ids.renderer, 1, 2, "html"), "utf8"), rendererCurrentHtml);
  assert.deepEqual((await http(`/projects/${ids.renderer}/frames/1/history`)).json, {
    current: 3,
    versions: [
      { revision: 3, current: true, hasHtml: true },
      { revision: 2, current: false, hasHtml: true },
      { revision: 1, current: false, hasHtml: false },
    ],
  });
  assert.deepEqual((await http(`/projects/${ids.renderer}/frames/1`)).bytes, png.green);
  assert.deepEqual((await http(`/projects/${ids.renderer}/frames/1/history/2`)).bytes, png.yellow);

  // 恢复刚进入历史的原当前版本，再次同步切换 PNG 与 HTML。
  const restoredOldCurrent = await http(`/projects/${ids.renderer}/frames/1/restore`, jsonInit("POST", { revision: 2 }));
  assert.equal(restoredOldCurrent.status, 201);
  assert.equal(restoredOldCurrent.json.frames[0].revision, 4);
  assert.deepEqual(await readFile(frameDiskPath(ids.renderer, 1)), png.yellow);
  assert.equal(await readFile(frameDiskPath(ids.renderer, 1, "html"), "utf8"), rendererCurrentHtml);
  await assertMissing(historyDiskPath(ids.renderer, 1, 2), "再次恢复后目标版本 PNG 应移除");
  await assertMissing(historyDiskPath(ids.renderer, 1, 2, "html"), "再次恢复后目标版本 HTML 应移除");
  assert.deepEqual(await readFile(historyDiskPath(ids.renderer, 1, 3)), png.green);
  assert.equal(await readFile(historyDiskPath(ids.renderer, 1, 3, "html"), "utf8"), rendererV0Html);
  assert.deepEqual((await http(`/projects/${ids.renderer}/frames/1/history`)).json, {
    current: 4,
    versions: [
      { revision: 4, current: true, hasHtml: true },
      { revision: 3, current: false, hasHtml: true },
      { revision: 1, current: false, hasHtml: false },
    ],
  });
  assertError(await http(`/projects/${ids.renderer}/frames/1/history/2`), 404, /历史版本不存在或已清理/);
});

test("批量重绘：非法 indices/提示词在入口 400，合法请求逐帧更新并保留历史", async () => {
  const baseBody = { ...credentials("batch-secret"), prompt: "加入雨滴" };
  const callsBeforeValidations = upstreamCalls.length;
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [1, 1] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [1, 99] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [0, 1] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...credentials("batch-secret"), indices: [1] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, prompt: "   ", indices: [1] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [1, "x"] })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [1], prompt: "x".repeat(16001) })), 400);

  // 单帧重绘入口同样校验帧号与提示词。
  assertError(await http(`/projects/${ids.batch}/frames/abc/regenerate`, jsonInit("POST", { ...baseBody })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/1/regenerate`, jsonInit("POST", { ...credentials("batch-secret"), prompt: "" })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/1/regenerate`, jsonInit("POST", { ...credentials("batch-secret") })), 400);
  assertError(await http(`/projects/${ids.batch}/frames/99/regenerate`, jsonInit("POST", baseBody)), 400, /请选择已经生成的原画重绘/);
  assertError(await http(`/projects/${ids.batch}/frames/1/regenerate`, jsonInit("POST", { ...baseBody, model: "other-model" })), 400, /原生图模型/);
  assert.equal(upstreamCalls.length, callsBeforeValidations, "校验失败的请求不应访问模型");

  upstreamResponses = [png.yellow, png.cyan];
  const batchThumbBefore = await http(`/projects/${ids.batch}/frames/1/thumbnail.png`);
  assert.equal(batchThumbBefore.status, 200);
  const batchThumbV0 = thumbDiskPath(ids.batch, 1, 0);
  assert.deepEqual(await readFile(batchThumbV0), batchThumbBefore.bytes);
  const callsBefore = upstreamCalls.length;
  const batch = await http(`/projects/${ids.batch}/frames/regenerate-batch`, jsonInit("POST", { ...baseBody, indices: [3, 1] }));
  assert.equal(batch.status, 201);
  const completed = await waitForIdle(ids.batch, "批量重绘");
  assert.equal(completed.status, "complete", completed.error);
  assert.equal(completed.error, "");
  assert.equal(completed.completedFrames, 3);
  assert.equal(completed.frames[0].revision, 1);
  assert.equal(completed.frames[1].revision, undefined);
  assert.equal(completed.frames[2].revision, 1);
  assert.equal(completed.frames[0].prompt, "第 1 帧原始提示词\n本次调整：加入雨滴");
  assert.equal(completed.frames[1].prompt, "第 2 帧原始提示词");
  assert.equal(completed.frames[2].prompt, "第 3 帧原始提示词\n本次调整：加入雨滴");

  assert.deepEqual(await readFile(frameDiskPath(ids.batch, 1)), png.yellow);
  assert.deepEqual(await readFile(frameDiskPath(ids.batch, 2)), png.green);
  assert.deepEqual(await readFile(frameDiskPath(ids.batch, 3)), png.cyan);
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/1`)).bytes, png.yellow);
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/2`)).bytes, png.green);
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/3`)).bytes, png.cyan);

  const calls = upstreamCalls.slice(callsBefore);
  assert.equal(calls.length, 2);
  assert.ok(calls.every((call) => call.url === "/v1/images/edits"));
  const firstText = calls[0].body.toString("utf8");
  assert.match(firstText, /第 1 帧原始提示词/);
  assert.match(firstText, /本次调整：加入雨滴/);
  assert.match(firstText, /filename="frame-0001\.png"/);
  assert.doesNotMatch(firstText, /filename="frame-0002\.png"/);
  assert.ok(calls[0].body.includes(png.red), "第一帧重绘应携带原第一帧");
  const secondText = calls[1].body.toString("utf8");
  assert.match(secondText, /第 3 帧原始提示词/);
  assert.match(secondText, /本次调整：加入雨滴/);
  assert.match(secondText, /filename="frame-0001\.png"/);
  assert.match(secondText, /filename="frame-0002\.png"/);
  assert.match(secondText, /filename="frame-0003\.png"/);
  assert.ok(calls[1].body.includes(png.yellow), "批量顺序执行时第三帧应读取已更新的第一帧");
  assert.ok(calls[1].body.includes(png.green));
  assert.ok(calls[1].body.includes(png.blue));

  assert.deepEqual((await http(`/projects/${ids.batch}/frames/1/history`)).json, {
    current: 1,
    versions: [
      { revision: 1, current: true, hasHtml: false },
      { revision: 0, current: false, hasHtml: false },
    ],
  });
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/3/history`)).json, {
    current: 1,
    versions: [
      { revision: 1, current: true, hasHtml: false },
      { revision: 0, current: false, hasHtml: false },
    ],
  });
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/2/history`)).json, { current: 0, versions: [{ revision: 0, current: true, hasHtml: false }] });
  assert.deepEqual(await readFile(historyDiskPath(ids.batch, 1, 0)), png.red);
  assert.deepEqual(await readFile(historyDiskPath(ids.batch, 3, 0)), png.blue);
  await assertMissing(historyDiskPath(ids.batch, 2, 0), "未重绘帧不应生成历史文件");
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/1/history/0`)).bytes, png.red);
  assert.deepEqual((await http(`/projects/${ids.batch}/frames/3/history/0`)).bytes, png.blue);

  // 批量重绘同样使旧缩略图失效并按新 revision 重建。
  await assertMissing(batchThumbV0, "批量重绘后旧缩略图应失效");
  const batchThumbAfter = await http(`/projects/${ids.batch}/frames/1/thumbnail.png`);
  assert.equal(batchThumbAfter.status, 200);
  assert.notDeepEqual(batchThumbAfter.bytes, batchThumbBefore.bytes);
  assert.deepEqual(pngSize(batchThumbAfter.bytes), { width: 320, height: 320 });
  const batchThumbV1 = thumbDiskPath(ids.batch, 1, 1);
  assert.deepEqual(await readFile(batchThumbV1), batchThumbAfter.bytes);
  const batchPixel = await firstPixel(batchThumbV1);
  assert.ok(batchPixel.r > 180 && batchPixel.g > 180 && batchPixel.b < 60, `批量重绘后的缩略图应为黄色，实际 ${JSON.stringify(batchPixel)}`);
});

test("参考图上传：校验类型/名称/PNG/大小与数量上限，读取、复制保留及删除清理", async () => {
  // 不合法的类型、名称、空文件与非 PNG 均在登记前拒绝。
  assertError(await uploadReference(ids.refs, "object", "少女", smallPng.purple), 400, /参考图类型须为角色或风格/);
  assertError(await uploadReference(ids.refs, undefined, "少女", smallPng.purple), 400, /参考图类型须为角色或风格/);
  assertError(await uploadReference(ids.refs, "character", "", smallPng.purple), 400, /参考图名称/);
  assertError(await uploadReference(ids.refs, "character", "   ", smallPng.purple), 400, /参考图名称/);
  assertError(await uploadReference(ids.refs, "character", "名".repeat(41), smallPng.purple), 400, /参考图名称/);
  assertError(await uploadReference(ids.refs, "character", "坏\u0001名", smallPng.purple), 400, /参考图名称/);
  assertError(await http(`/projects/${ids.refs}/references?kind=character&name=${encodeURIComponent("无文件")}`, { method: "POST" }), 400, /请选择 PNG 参考图/);
  assertError(await uploadReference(ids.refs, "character", "文本", Buffer.from("not a png")), 400, /PNG/);
  assertError(await uploadReference(ids.refs, "character", "伪装JPEG", Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(96, 0x11)])), 400, /PNG/);
  assertError(await uploadReference(ids.refs, "character", "空文件", Buffer.alloc(0)), 400, /参考图/);
  assertError(await uploadReference(ids.refs, "character", "超大文件", Buffer.alloc(10 * 1024 * 1024 + 1, 1)), 400, /10 MB/);

  const clean = await http(`/projects/${ids.refs}`);
  assert.equal(clean.status, 200);
  assert.equal(clean.json.references, undefined);
  const refsDir = join(root, ids.refs, "references");
  const initialFiles = await readdir(refsDir).catch(() => [] as string[]);
  assert.deepEqual(initialFiles, []);

  // 第一张参考图：返回项目 JSON 并登记 {id,name,kind}，图片路由返回原始上传字节。
  const firstUpload = await uploadReference(ids.refs, "character", "少女", smallPng.purple, "first.png");
  assert.equal(firstUpload.status, 201);
  assert.equal(firstUpload.json.references.length, 1);
  const firstRef = firstUpload.json.references[0];
  assert.match(firstRef.id, /^[0-9a-f-]{36}$/);
  assert.deepEqual({ name: firstRef.name, kind: firstRef.kind }, { name: "少女", kind: "character" });

  const firstImage = await http(`/projects/${ids.refs}/references/${firstRef.id}/image`);
  assert.equal(firstImage.status, 200);
  assert.match(firstImage.headers.get("content-type") || "", /^image\/png/);
  assert.equal(firstImage.headers.get("cache-control"), "private, max-age=31536000, immutable");
  assert.deepEqual(firstImage.bytes, smallPng.purple);
  assert.deepEqual(await readFile(join(refsDir, `${firstRef.id}.png`)), smallPng.purple);

  const expectedNames = ["少女", "赛璐璐", "角色三", "角色四", "角色五", "角色六", "角色七", "长".repeat(40)];
  const expectedKinds = ["character", "style", "character", "character", "character", "character", "character", "character"];
  const expectedBytes = [smallPng.purple, smallPng.orange, smallPng.cyan, smallPng.cyan, smallPng.cyan, smallPng.cyan, smallPng.cyan, smallPng.purple];
  for (let position = 1; position < 8; position++) {
    const uploaded = await uploadReference(ids.refs, expectedKinds[position], expectedNames[position], expectedBytes[position]);
    assert.equal(uploaded.status, 201, `第 ${position + 1} 张参考图上传失败：${uploaded.text}`);
    assert.equal(uploaded.json.references.length, position + 1);
  }
  const withEight = await http(`/projects/${ids.refs}`);
  assert.equal(withEight.json.references.length, 8);
  assert.deepEqual(withEight.json.references.map((item: { name: string }) => item.name), expectedNames);
  assert.deepEqual(withEight.json.references.map((item: { kind: string }) => item.kind), expectedKinds);
  assert.equal(new Set(withEight.json.references.map((item: { id: string }) => item.id)).size, 8);
  assert.deepEqual((await readdir(refsDir)).filter((name) => name.endsWith(".png")).length, 8);
  for (const reference of withEight.json.references) {
    assert.deepEqual(await readFile(join(refsDir, `${reference.id}.png`)), expectedBytes[expectedNames.indexOf(reference.name)]);
  }

  // 第 9 张超过上限。
  assertError(await uploadReference(ids.refs, "character", "第九张", smallPng.orange), 400, /最多添加 8 张参考图/);
  assert.equal((await http(`/projects/${ids.refs}`)).json.references.length, 8);

  // 未知参考图读取与删除返回 404。
  assertError(await http(`/projects/${ids.refs}/references/${randomUUID()}/image`), 404, /参考图不存在/);
  assertError(await http(`/projects/${ids.refs}/references/not-a-uuid/image`), 404, /参考图不存在/);
  assertError(await http(`/projects/${ids.refs}/references/${randomUUID()}`, { method: "DELETE" }), 404, /参考图不存在/);

  // 复制项目保留全部参考图登记与可读文件。
  const duplicated = await http(`/projects/${ids.refs}/duplicate`, { method: "POST" });
  assert.equal(duplicated.status, 201);
  const copyId = duplicated.json.id as string;
  assert.notEqual(copyId, ids.refs);
  assert.deepEqual(duplicated.json.references, withEight.json.references);
  assert.match(duplicated.json.title, /副本/);
  assert.equal(await readFile(join(root, copyId, "references", `${firstRef.id}.png`)).then((bytes) => bytes.equals(smallPng.purple)), true);
  const copyImage = await http(`/projects/${copyId}/references/${firstRef.id}/image`);
  assert.equal(copyImage.status, 200);
  assert.deepEqual(copyImage.bytes, smallPng.purple);
  assert.equal((await readdir(join(root, copyId, "references"))).filter((name) => name.endsWith(".png")).length, 8);

  // 删除第一张：项目登记与磁盘文件移除，后续读取 404；副本不受影响。
  const deletedFirst = await http(`/projects/${ids.refs}/references/${firstRef.id}`, { method: "DELETE" });
  assert.equal(deletedFirst.status, 200);
  assert.equal(deletedFirst.json.references.length, 7);
  assert.equal(deletedFirst.json.references.some((item: { id: string }) => item.id === firstRef.id), false);
  assertError(await http(`/projects/${ids.refs}/references/${firstRef.id}/image`), 404, /参考图不存在/);
  await assertMissing(join(refsDir, `${firstRef.id}.png`), "删除参考图后磁盘文件应移除");
  const copyStill = await http(`/projects/${copyId}/references/${firstRef.id}/image`);
  assert.equal(copyStill.status, 200);
  assert.deepEqual(copyStill.bytes, smallPng.purple);

  // 删除剩余全部参考图后 references 字段消失且目录清空。
  const remainingRefs = withEight.json.references.slice(1) as Array<{ id: string }>;
  for (let index = 0; index < remainingRefs.length; index++) {
    const deleted = await http(`/projects/${ids.refs}/references/${remainingRefs[index].id}`, { method: "DELETE" });
    assert.equal(deleted.status, 200);
    if (index === remainingRefs.length - 1) assert.equal(deleted.json.references, undefined);
    else assert.equal(deleted.json.references.length, remainingRefs.length - index - 1);
  }
  assert.equal((await http(`/projects/${ids.refs}`)).json.references, undefined);
  assert.deepEqual((await readdir(refsDir)).filter((name) => name.endsWith(".png")), []);
  assert.equal((await readdir(join(root, copyId, "references"))).filter((name) => name.endsWith(".png")).length, 8);
  assert.equal((await http(`/projects/${copyId}/references/${remainingRefs[6].id}/image`)).status, 200);
});

test("任务运行中上传/移除参考图与恢复历史版本返回 409，暂停后恢复可操作", async () => {
  const before = await http(`/projects/${ids.busy}`);
  assert.equal(before.json.status, "complete");
  assert.equal(before.json.references.length, 1);
  assert.equal(before.json.references[0].id, busyRefId);

  const blockStarted = blockNextUpstreamImage();
  const regenerate = await http(`/projects/${ids.busy}/frames/1/regenerate`, jsonInit("POST", { ...credentials("busy-secret"), prompt: "阻塞中的重绘" }));
  assert.equal(regenerate.status, 201);
  assert.equal(regenerate.json.status, "generating");
  assert.equal(regenerate.json.regeneratingFrame, 1);

  assertError(await uploadReference(ids.busy, "character", "冲突上传", smallPng.orange), 409, /任务正在处理/);
  assertError(await http(`/projects/${ids.busy}/references/${busyRefId}`, { method: "DELETE" }), 409, /任务正在处理/);
  assertError(await http(`/projects/${ids.busy}/frames/1/restore`, jsonInit("POST", { revision: 0 })), 409, /任务正在处理或归档/);
  assertError(await http(`/projects/${ids.busy}/frames/1/regenerate`, jsonInit("POST", { ...credentials("busy-secret"), prompt: "再次冲突" })), 409, /任务仍在处理中/);

  await Promise.race([
    blockStarted,
    new Promise((_, reject) => setTimeout(() => reject(new Error("上游图片请求未在 5 秒内到达")), 5000)),
  ]);

  const paused = await http(`/projects/${ids.busy}/pause`, { method: "POST" });
  assert.equal(paused.status, 201);
  assert.equal(paused.json.status, "paused");
  assert.match(paused.json.error || "", /已暂停/);
  assert.equal(paused.json.regeneratingFrame, undefined);
  assert.equal(paused.json.frames[0].revision, undefined);
  assert.deepEqual(await readFile(frameDiskPath(ids.busy, 1)), png.red);
  await assertMissing(historyDiskPath(ids.busy, 1, 0), "被取消的重绘不应写入历史版本");

  // 暂停后锁已释放：可以上传和删除参考图，恢复当前版本返回 400 而不是 409。
  const uploaded = await uploadReference(ids.busy, "character", "恢复后上传", smallPng.orange);
  assert.equal(uploaded.status, 201);
  assert.equal(uploaded.json.references.length, 2);
  const removed = await http(`/projects/${ids.busy}/references/${busyRefId}`, { method: "DELETE" });
  assert.equal(removed.status, 200);
  assert.equal(removed.json.references.length, 1);
  await assertMissing(join(root, ids.busy, "references", `${busyRefId}.png`));
  assertError(await http(`/projects/${ids.busy}/frames/1/restore`, jsonInit("POST", { revision: 0 })), 400, /该版本已是当前原画/);
});

test("带参考图生成与重绘：上游 multipart 包含参考图文件名、说明与原图字节", async () => {
  const first = await uploadReference(ids.genRefs, "character", "少女", smallPng.purple);
  assert.equal(first.status, 201);
  const second = await uploadReference(ids.genRefs, "style", "赛璐璐", smallPng.orange);
  assert.equal(second.status, 201);
  assert.equal(second.json.references.length, 2);

  upstreamResponses = [png.green];
  const callsBeforeGenerate = upstreamCalls.length;
  const generated = await http(`/projects/${ids.genRefs}/generate`, jsonInit("POST", credentials("generate-secret")));
  assert.equal(generated.status, 201);
  const afterGenerate = await waitForIdle(ids.genRefs, "参考图生成");
  assert.equal(afterGenerate.status, "complete", afterGenerate.error);
  assert.equal(afterGenerate.completedFrames, 1);
  assert.deepEqual(await readFile(frameDiskPath(ids.genRefs, 1)), png.green);
  const generateCalls = upstreamCalls.slice(callsBeforeGenerate);
  assert.equal(generateCalls.length, 1);
  assert.equal(generateCalls[0].url, "/v1/images/edits");
  assert.equal(generateCalls[0].headers.authorization, "Bearer generate-secret");
  const generateText = generateCalls[0].body.toString("utf8");
  assert.match(generateText, /filename="reference-1\.png"/);
  assert.match(generateText, /filename="reference-2\.png"/);
  assert.match(generateText, /reference-1\.png 为角色参考「少女」/);
  assert.match(generateText, /reference-2\.png 为风格参考「赛璐璐」/);
  assert.doesNotMatch(generateText, /filename="frame-0001\.png"/);
  assert.ok(generateCalls[0].body.includes(smallPng.purple), "生成请求应携带第一张参考图原始字节");
  assert.ok(generateCalls[0].body.includes(smallPng.orange), "生成请求应携带第二张参考图原始字节");

  upstreamResponses = [png.yellow];
  const callsBeforeRedraw = upstreamCalls.length;
  const redrawn = await http(`/projects/${ids.genRefs}/frames/1/regenerate`, jsonInit("POST", { ...credentials("redraw-secret"), prompt: "参考图重绘" }));
  assert.equal(redrawn.status, 201);
  const afterRedraw = await waitForIdle(ids.genRefs, "参考图重绘");
  assert.equal(afterRedraw.status, "complete", afterRedraw.error);
  assert.equal(afterRedraw.frames[0].revision, 1);
  assert.equal(afterRedraw.frames[0].prompt, "参考图重绘");
  assert.deepEqual(await readFile(frameDiskPath(ids.genRefs, 1)), png.yellow);
  assert.deepEqual(await readFile(historyDiskPath(ids.genRefs, 1, 0)), png.green);
  const redrawCalls = upstreamCalls.slice(callsBeforeRedraw);
  assert.equal(redrawCalls.length, 1);
  assert.equal(redrawCalls[0].url, "/v1/images/edits");
  assert.equal(redrawCalls[0].headers.authorization, "Bearer redraw-secret");
  const redrawText = redrawCalls[0].body.toString("utf8");
  assert.match(redrawText, /filename="reference-1\.png"/);
  assert.match(redrawText, /filename="reference-2\.png"/);
  assert.match(redrawText, /filename="frame-0001\.png"/);
  assert.match(redrawText, /reference-1\.png 为角色参考「少女」/);
  assert.match(redrawText, /reference-2\.png 为风格参考「赛璐璐」/);
  assert.match(redrawText, /参考图重绘/);
  assert.ok(redrawCalls[0].body.includes(smallPng.purple));
  assert.ok(redrawCalls[0].body.includes(smallPng.orange));
  assert.ok(redrawCalls[0].body.includes(png.green), "重绘请求应携带当前原图字节作为参考");
});

test("原图 ZIP：存在历史、参考图、缩略图与备份时仅打包当前原图、HTML 与分镜清单", async () => {
  // 先生成缩略图与备份，确保这些文件真实存在于任务目录中。
  const thumbnail = await http(`/projects/${ids.archiveSeed}/frames/1/thumbnail.png`);
  assert.equal(thumbnail.status, 200);
  await stat(thumbDiskPath(ids.archiveSeed, 1, 0));

  const backup = await http(`/projects/${ids.archiveSeed}/backup.zip`);
  assert.equal(backup.status, 200);
  assert.match(backup.headers.get("content-disposition") || "", /anime-backup\.zip/);
  assert.equal(backup.bytes.readUInt32LE(0), 0x04034b50);
  const backupEntries = readFrameArchive(backup.bytes);
  assert.ok(backupEntries.has("project.json"));
  assert.ok(backupEntries.has(`references/${archiveRefId}.png`));
  assert.deepEqual(backupEntries.get(`references/${archiveRefId}.png`), smallPng.orange);
  assert.ok(backupEntries.has("frames/frame-0001.png"));
  assert.ok(backupEntries.has("frames/frame-0001.html"));
  assert.ok(backupEntries.has("frames/frame-0002.png"));
  assert.ok(backupEntries.has("frames/frame-0002.html"));
  assert.ok([...backupEntries.keys()].every((name) => !name.includes("/history/") && !name.includes("/thumbs/")));
  await stat(join(root, ids.archiveSeed, "backup.zip"));
  await stat(historyDiskPath(ids.archiveSeed, 1, 0));
  await stat(historyDiskPath(ids.archiveSeed, 1, 0, "html"));

  const archive = await http(`/projects/${ids.archiveSeed}/originals.zip`);
  assert.equal(archive.status, 200);
  assert.match(archive.headers.get("content-disposition") || "", /anime-originals\.zip/);
  assert.equal(archive.bytes.readUInt32LE(0), 0x04034b50, "ZIP 应以 PK 本地文件头开始");
  const entries = readFrameArchive(archive.bytes);
  assert.deepEqual([...entries.keys()].sort(), [
    "frames/frame-0001.html",
    "frames/frame-0001.png",
    "frames/frame-0002.html",
    "frames/frame-0002.png",
    "storyboard.json",
  ]);
  for (const name of entries.keys()) {
    assert.doesNotMatch(name, /history|thumbs|references|backup|project\.json|film/i, `原图包不应包含 ${name}`);
  }
  assert.deepEqual(entries.get("frames/frame-0001.png"), png.red);
  assert.deepEqual(entries.get("frames/frame-0002.png"), png.blue);
  assert.equal(entries.get("frames/frame-0001.html")!.toString("utf8"), archiveHtml1);
  assert.equal(entries.get("frames/frame-0002.html")!.toString("utf8"), archiveHtml2);

  const manifest = JSON.parse(entries.get("storyboard.json")!.toString("utf8"));
  assert.equal(manifest.title, "测试片段");
  assert.equal(manifest.frameCount, 2);
  assert.equal(manifest.fps, 2);
  assert.equal(manifest.size, "1024x1024");
  assert.deepEqual(manifest.frames.map((frame: any) => [frame.index, frame.file, frame.htmlFile]), [
    [1, "frames/frame-0001.png", "frames/frame-0001.html"],
    [2, "frames/frame-0002.png", "frames/frame-0002.html"],
  ]);

  assertError(await http(`/projects/${ids.empty}/originals.zip`), 400, /暂无原图可下载/);
  assertError(await http(`/projects/${randomUUID()}/originals.zip`), 404, /任务不存在/);
});

test("参考图上传成功或被校验拒绝后不应在暂存目录残留临时文件", async () => {
  const uploads = join(root, "media", "uploads");
  await mkdir(uploads, { recursive: true });
  const baseline = new Set(await readdir(uploads));

  // 进入服务层 try/finally 的内容校验失败：非 PNG 会被清理。
  const invalidPng = await uploadReference(ids.empty, "character", "非PNG检查", Buffer.from("not a png"));
  assertError(invalidPng, 400, /PNG/);
  assert.deepEqual((await readdir(uploads)).filter((name) => !baseline.has(name)), []);

  // 控制器入口在调用服务前拒绝非法类型，同样应清理 Multer 已落盘的暂存文件。
  const invalidKind = await uploadReference(ids.empty, "invalid-kind", "类型检查", smallPng.purple);
  assertError(invalidKind, 400, /参考图类型须为角色或风格/);
  const residual = (await readdir(uploads)).filter((name) => !baseline.has(name));
  assert.deepEqual(residual, [], `被拒绝的参考图上传应在暂存目录清理文件，实际残留 ${residual.length} 个：${residual.join(", ")}`);
});
