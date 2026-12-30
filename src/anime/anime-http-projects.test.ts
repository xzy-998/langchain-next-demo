import "reflect-metadata";
import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { createServer, type IncomingHttpHeaders, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import type { INestApplication } from "@nestjs/common";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFrameArchive, writeFrameArchive } from "./anime.archive";

const PNG_SIZE = "1024x1024";
const IMAGE_WIDTH = 1024;
const IMAGE_HEIGHT = 1024;
const ZERO_ID = "00000000-0000-0000-0000-000000000000";
const UUID_PATTERN = /^[0-9a-f-]{36}$/;

const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `橙猫向右行走，第 ${index + 1} 个连续姿态` }));
const makeStoryboard = (count: number, title = "小猫散步") => ({ title, consistency: "橙猫，固定机位", frames: makeFrames(count) });
const makeManifest = (count: number, overrides: Record<string, unknown> = {}) => ({
  title: "小猫散步", prompt: "橙猫向右行走", style: "水彩动画", frameCount: count, fps: 24, size: PNG_SIZE,
  consistency: "橙猫，固定机位", frames: makeFrames(count), ...overrides,
});

type StubCall = { url: string; body: string; raw: Buffer; headers: IncomingHttpHeaders };
type StubState = {
  storyboard: unknown | ((call: StubCall) => unknown);
  imageQueue: Buffer[];
  plannerError?: { status: number; message: string };
  imageError?: { status: number; message: string; match?: (call: StubCall) => boolean };
  blockPlanning: boolean;
  onPlanningBlocked?: () => void;
};

const pngFixtures: Record<string, Buffer> = {};
const allCalls: StubCall[] = [];
const planCalls: StubCall[] = [];
const imageCalls: StubCall[] = [];
const stubState: StubState = { storyboard: null, imageQueue: [], blockPlanning: false };

let app: INestApplication | undefined;
let stubServer: Server | undefined;
let tempRoot = "";
let outputRoot = "";
let base = "";
let stubBase = "";
let writerCreds: { baseUrl: string; apiKey: string; model: string };
let imageCreds: { baseUrl: string; apiKey: string; model: string };
let mainId = "";
let mainFrames: Buffer[] = [];
let readyAfterPlanId = "";
let pausedPlanId = "";
let linkedDraftId = "";
let probeCounter = 0;
let zipCounter = 0;

const ENV_KEYS = ["ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR", "ANIME_RETRY_DELAY_MS"] as const;
const previousEnv = new Map<string, string | undefined>();

function ffmpegBinary() {
  return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg";
}

function runBufferCommand(file: string, args: string[]) {
  return new Promise<{ stdout: Buffer; stderr: Buffer }>((resolve, reject) => {
    execFile(file, args, { encoding: "buffer", maxBuffer: 16 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
      if (error) reject(error); else resolve({ stdout, stderr });
    });
  });
}

function runTextCommand(file: string, args: string[]) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    execFile(file, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
      if (error) reject(error); else resolve({ stdout, stderr });
    });
  });
}

async function colorPng(color: string) {
  const { stdout } = await runBufferCommand(ffmpegBinary(), [
    "-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${PNG_SIZE}`, "-frames:v", "1", "-threads", "1",
    "-f", "image2pipe", "-vcodec", "png", "pipe:1",
  ]);
  return stdout;
}

function sleep(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  if (res.writableEnded) return;
  try {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
  } catch { /* 客户端可能已中断连接 */ }
}

async function defaultStubHandler(call: StubCall, res: ServerResponse) {
  if (call.url.endsWith("/chat/completions")) {
    if (stubState.blockPlanning) { stubState.onPlanningBlocked?.(); return; }
    if (stubState.plannerError) { sendJson(res, stubState.plannerError.status, { error: { message: stubState.plannerError.message } }); return; }
    const storyboard = typeof stubState.storyboard === "function" ? stubState.storyboard(call) : stubState.storyboard;
    sendJson(res, 200, { choices: [{ message: { content: JSON.stringify(storyboard) } }] });
    return;
  }
  if (call.url.includes("/images/")) {
    if (stubState.imageError && (!stubState.imageError.match || stubState.imageError.match(call))) {
      sendJson(res, stubState.imageError.status, { error: { message: stubState.imageError.message } });
      return;
    }
    const png = stubState.imageQueue.length > 1 ? stubState.imageQueue.shift()! : stubState.imageQueue[0];
    sendJson(res, 200, { data: [{ b64_json: png.toString("base64") }] });
    return;
  }
  sendJson(res, 404, { error: { message: `未知桩接口：${call.url}` } });
}

function resetStub() {
  allCalls.length = 0;
  planCalls.length = 0;
  imageCalls.length = 0;
  stubState.storyboard = makeStoryboard(2);
  stubState.imageQueue = [pngFixtures.red, pngFixtures.green, pngFixtures.blue, pngFixtures.yellow, pngFixtures.purple];
  delete stubState.plannerError;
  delete stubState.imageError;
  stubState.blockPlanning = false;
  delete stubState.onPlanningBlocked;
}

async function api(method: string, path: string, body?: unknown) {
  const init: RequestInit = { method };
  if (body !== undefined) {
    if (body instanceof FormData) init.body = body;
    else {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(body);
    }
  }
  return fetch(`${base}${path}`, init);
}

async function uploadFile(path: string, bytes: Buffer, filename = "backup.zip", type = "application/zip") {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(bytes)], { type }), filename);
  return api("POST", path, form);
}

async function expectJson(response: Response, status: number): Promise<any> {
  const text = await response.text();
  assert.equal(response.status, status, `期望 HTTP ${status}，实际 ${response.status}，响应：${text.slice(0, 400)}`);
  try { return JSON.parse(text); }
  catch { assert.fail(`响应不是 JSON：${text.slice(0, 200)}`); }
}

async function expectJsonError(response: Response, status: number, pattern?: RegExp) {
  const text = await response.text();
  assert.equal(response.status, status, `期望 HTTP ${status}，实际 ${response.status}，响应：${text.slice(0, 400)}`);
  let payload: { error?: unknown };
  try { payload = JSON.parse(text) as { error?: unknown }; }
  catch { assert.fail(`错误响应不是 JSON：${text.slice(0, 200)}`); }
  assert.equal(typeof payload.error, "string", `错误响应应包含 error 字符串：${text.slice(0, 200)}`);
  if (pattern) assert.match(payload.error as string, pattern);
  return payload as { error: string };
}

async function waitForProjectIdle(id: string, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const response = await api("PATCH", `/projects/${id}`, {});
    if (response.status === 200) return;
    const text = await response.text();
    if (response.status !== 409) assert.fail(`等待 ${id} 空闲返回 HTTP ${response.status}：${text.slice(0, 200)}`);
    if (Date.now() >= deadline) assert.fail(`等待 ${id} 空闲超时：${text.slice(0, 200)}`);
    await sleep(10);
  }
}

async function waitForProject(id: string, predicate: (project: any) => boolean, options: { timeoutMs?: number; allowFailed?: boolean; label?: string } = {}) {
  const deadline = Date.now() + (options.timeoutMs ?? 30000);
  let last: any;
  while (Date.now() < deadline) {
    const response = await api("GET", `/projects/${id}`);
    if (response.status !== 200) assert.fail(`轮询 ${id} 返回 HTTP ${response.status}：${(await response.text()).slice(0, 200)}`);
    last = await response.json() as any;
    if (predicate(last)) {
      // 状态在后台收尾保存前即会更新，继续等待任务锁释放，避免后续操作命中短暂 409。
      await waitForProjectIdle(id);
      return last;
    }
    if (!options.allowFailed && last.status === "failed") assert.fail(`任务 ${id} 失败：${last.error}`);
    await sleep(25);
  }
  assert.fail(`等待 ${id}（${options.label ?? "状态"}）超时，最后状态 ${last?.status}，错误 ${last?.error}`);
}

function assertPng(bytes: Buffer, width = IMAGE_WIDTH, height = IMAGE_HEIGHT, label = "PNG") {
  assert.ok(bytes.length > 45, `${label} 长度不足`);
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${label} 魔数错误`);
  assert.equal(bytes.readUInt32BE(16), width, `${label} 宽度`);
  assert.equal(bytes.readUInt32BE(20), height, `${label} 高度`);
  assert.ok(bytes.includes(Buffer.from("IEND")), `${label} 缺少 IEND`);
}

async function probeVideoFile(filePath: string) {
  try {
    const result = await runTextCommand(ffmpegBinary(), [
      "-hide_banner", "-v", "info", "-i", filePath, "-map", "0:v:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats",
    ]);
    const frames = Number([...result.stdout.matchAll(/^frame=(\d+)/gm)].pop()?.[1]);
    return { frames, stdout: result.stdout, stderr: result.stderr };
  } catch (error) {
    const stderr = (error as { stderr?: string }).stderr || "";
    assert.fail(`FFmpeg 解码 ${filePath} 失败：${stderr.slice(-1200) || String(error)}`);
  }
}

async function probeBytes(bytes: Buffer, extension: string) {
  const filePath = join(tempRoot, `probe-${probeCounter++}.${extension}`);
  await writeFile(filePath, bytes);
  return { filePath, ...(await probeVideoFile(filePath)) };
}

async function buildStoredZip(entries: Array<{ name: string; bytes: Buffer }>) {
  const batch = join(tempRoot, `zip-src-${zipCounter++}`);
  await mkdir(batch, { recursive: true });
  const files: Array<{ name: string; path: string }> = [];
  for (const [index, entry] of entries.entries()) {
    const path = join(batch, `entry-${index}.bin`);
    await writeFile(path, entry.bytes);
    files.push({ name: entry.name, path });
  }
  const output = join(tempRoot, `zip-out-${zipCounter++}.zip`);
  await writeFrameArchive(output, files);
  return readFile(output);
}

before(async () => {
  for (const key of ENV_KEYS) previousEnv.set(key, process.env[key]);
  tempRoot = await mkdtemp(join(tmpdir(), "anime-http-projects-"));
  outputRoot = join(tempRoot, "output");
  process.env.ANIME_OUTPUT_DIR = outputRoot;
  process.env.ANIME_SETTINGS_DIR = join(tempRoot, "settings");
  process.env.ANIME_RETRY_DELAY_MS = "5";
  await Promise.all(Object.entries({ red: "red", green: "green", blue: "blue", yellow: "yellow", purple: "purple" }).map(async ([name, color]) => {
    pngFixtures[name] = await colorPng(color);
  }));
  stubServer = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    try { for await (const chunk of req) chunks.push(Buffer.from(chunk)); }
    catch { res.destroy(); return; }
    const raw = Buffer.concat(chunks);
    const call: StubCall = { url: req.url || "", body: raw.toString("utf8"), raw, headers: req.headers };
    allCalls.push(call);
    if (call.url.endsWith("/chat/completions")) planCalls.push(call);
    if (call.url.includes("/images/")) imageCalls.push(call);
    try { await defaultStubHandler(call, res); }
    catch (error) { sendJson(res, 500, { error: { message: error instanceof Error ? error.message : "桩服务失败" } }); }
  });
  await new Promise<void>(resolve => stubServer!.listen(0, "127.0.0.1", resolve));
  const stubAddress = stubServer.address() as AddressInfo;
  stubBase = `http://127.0.0.1:${stubAddress.port}/v1`;
  writerCreds = { baseUrl: stubBase, apiKey: "writer-key", model: "writer-model" };
  imageCreds = { baseUrl: stubBase, apiKey: "image-key", model: "image-model" };
  resetStub();
  const { bootstrap } = await import("../main");
  app = await bootstrap({ port: 0 });
  const address = app.getHttpServer().address() as AddressInfo;
  base = `http://127.0.0.1:${address.port}/api/anime`;
});

after(async () => {
  if (base) {
    try {
      const tasksRes = await api("GET", "/tasks");
      if (tasksRes.status === 200) {
        const payload = await tasksRes.json() as { tasks?: Array<{ id: string; status: string }> | Record<string, unknown> };
        const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
        for (const task of tasks) {
          if (["planning", "generating", "exporting"].includes(task.status)) {
            await api("POST", `/projects/${task.id}/pause`).catch(() => undefined);
          }
        }
      }
    } catch { /* 清理阶段忽略停止活动任务的失败 */ }
  }
  if (app) await app.close().catch(() => undefined);
  if (stubServer) {
    stubServer.closeAllConnections();
    await new Promise<void>(resolve => stubServer!.close(() => resolve()));
  }
  for (const [key, value] of previousEnv) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  if (tempRoot) await rm(tempRoot, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => undefined);
});

test("GET capabilities 与 projects 初始列表", async () => {
  const capabilities = await expectJson(await api("GET", "/capabilities"), 200);
  assert.deepEqual(capabilities, { ffmpeg: true, maxFps: 240 });
  const projects = await expectJson(await api("GET", "/projects"), 200);
  assert.deepEqual(projects, []);
});

test("POST projects 创建片段并生成完整分镜", async () => {
  resetStub();
  const created = await expectJson(await api("POST", "/projects", {
    prompt: "橙猫向右行走", style: "水彩动画", frameCount: 2, fps: 12, size: PNG_SIZE, planner: writerCreds,
  }), 201);
  assert.match(created.id, UUID_PATTERN);
  assert.equal(created.status, "planning");
  assert.equal(created.completedFrames, 0);
  assert.deepEqual(created.frames, []);
  mainId = created.id;
  const ready = await waitForProject(mainId, project => project.status === "ready");
  assert.equal(ready.title, "小猫散步");
  assert.equal(ready.consistency, "橙猫，固定机位");
  assert.deepEqual(ready.frames, makeFrames(2));
  assert.equal(ready.completedFrames, 0);
  assert.equal(ready.error, "");
  assert.equal(planCalls.length, 1);
  const planRequest = JSON.parse(planCalls[0].body) as { messages: Array<{ content: string }> };
  assert.match(planRequest.messages[1].content, /橙猫向右行走/);
  assert.match(planRequest.messages[1].content, /水彩动画/);
});

test("POST projects/:id/generate 生成原画并校验帧 PNG 与列表摘要", async () => {
  const generated = await expectJson(await api("POST", `/projects/${mainId}/generate`, imageCreds), 201);
  assert.equal(generated.status, "generating");
  const done = await waitForProject(mainId, project => project.status === "complete");
  assert.equal(done.error, "");
  assert.equal(done.completedFrames, 2);
  assert.equal(done.frameCount, 2);
  assert.equal(done.videoReady, false);
  assert.equal(done.imageModel, "image-model");
  assert.equal(done.imageBaseUrl, stubBase);
  assert.equal(done.imageApi, "images");
  for (const [index, expected] of [pngFixtures.red, pngFixtures.green].entries()) {
    const frameResponse = await api("GET", `/projects/${mainId}/frames/${index + 1}`);
    assert.equal(frameResponse.status, 200);
    assert.match(frameResponse.headers.get("content-type") || "", /image\/png/);
    const bytes = Buffer.from(await frameResponse.arrayBuffer());
    assertPng(bytes, IMAGE_WIDTH, IMAGE_HEIGHT, `第 ${index + 1} 帧`);
    assert.deepEqual(bytes, expected);
    mainFrames[index] = bytes;
    const disk = await readFile(join(outputRoot, mainId, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`));
    assert.deepEqual(disk, bytes);
  }
  const project = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  assert.equal(project.title, "小猫散步");
  assert.equal(project.prompt, "橙猫向右行走");
  assert.equal(project.style, "水彩动画");
  assert.equal(project.fps, 12);
  assert.equal(project.size, PNG_SIZE);
  assert.equal(project.error, "");
  assert.equal(project.videoReady, false);
  assert.equal(typeof project.createdAt, "string");
  assert.equal(typeof project.updatedAt, "string");
  assert.deepEqual(project.frames, makeFrames(2));
  const serialized = JSON.stringify(project);
  assert.equal(serialized.includes("writer-key"), false);
  assert.equal(serialized.includes("image-key"), false);
  const list = await expectJson(await api("GET", "/projects"), 200) as Array<Record<string, unknown>>;
  const summary = list.find(item => item.id === mainId);
  assert.ok(summary, "列表应包含新建片段");
  assert.equal("frames" in summary, false);
  assert.equal("consistency" in summary, false);
  assert.equal(summary.status, "complete");
  assert.equal(summary.completedFrames, 2);
  assert.equal(summary.frameCount, 2);
  assert.equal(summary.fps, 12);
  assert.equal(summary.size, PNG_SIZE);
  assert.equal(summary.videoReady, false);
});

test("PATCH projects/:id 改名、标签校验与未知编号", async () => {
  const updated = await expectJson(await api("PATCH", `/projects/${mainId}`, { title: "  黄昏天台  ", tags: ["#黄昏", "##夜景", "黄昏"] }), 200);
  assert.equal(updated.title, "黄昏天台");
  assert.deepEqual(updated.tags, ["黄昏", "夜景"]);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { title: "   " }), 400, /标题/);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { title: "x".repeat(101) }), 400);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { title: `非法${String.fromCharCode(1)}标题` }), 400, /标题/);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { tags: Array.from({ length: 13 }, (_, index) => `标签${index}`) }), 400);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { tags: ["x".repeat(21)] }), 400);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { tags: ["正常", `控制${String.fromCharCode(7)}字符`] }), 400, /标签/);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { tags: ["###"] }), 400, /标签/);
  await expectJsonError(await api("PATCH", `/projects/${mainId}`, { tags: [123] }), 400);
  await expectJsonError(await api("PATCH", "/projects/bad-id", { title: "新标题" }), 404, /任务不存在/);
  await expectJsonError(await api("PATCH", `/projects/${ZERO_ID}`, { title: "新标题" }), 404, /任务不存在/);
  const unchanged = await expectJson(await api("PATCH", `/projects/${mainId}`, {}), 200);
  assert.equal(unchanged.title, "黄昏天台");
  assert.deepEqual(unchanged.tags, ["黄昏", "夜景"]);
  const fetched = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  assert.equal(fetched.title, "黄昏天台");
  assert.deepEqual(fetched.tags, ["黄昏", "夜景"]);
});

test("PATCH storyboard、复制、导入清单与帧读取", async () => {
  const draft = await expectJson(await api("POST", "/projects/import", makeManifest(2)), 201);
  assert.match(draft.id, UUID_PATTERN);
  assert.equal(draft.status, "ready");
  assert.equal(draft.completedFrames, 0);
  assert.deepEqual(draft.frames, makeFrames(2));
  const saved = await expectJson(await api("PATCH", `/projects/${draft.id}/storyboard`, {
    title: " 新分镜 ", consistency: " 橙猫固定 ", frames: [{ index: 1, prompt: " 第一帧 " }, { index: 2, prompt: " 第二帧 " }], frameRenderer: "html",
  }), 200);
  assert.equal(saved.title, "新分镜");
  assert.equal(saved.consistency, "橙猫固定");
  assert.deepEqual(saved.frames, [{ index: 1, prompt: "第一帧" }, { index: 2, prompt: "第二帧" }]);
  assert.equal(saved.frameRenderer, "html");
  assert.equal(saved.status, "ready");
  assert.equal(saved.error, "");
  await expectJsonError(await api("PATCH", `/projects/${draft.id}/storyboard`, {
    title: "缺一致性", consistency: "", frames: [{ index: 1, prompt: "A" }, { index: 2, prompt: "B" }],
  }), 400, /分镜格式无效/);
  await expectJsonError(await api("PATCH", `/projects/${draft.id}/storyboard`, {
    title: "缺帧", consistency: "固定", frames: [{ index: 1, prompt: "A" }],
  }), 400, /分镜格式无效/);
  await expectJsonError(await api("PATCH", `/projects/${draft.id}/storyboard`, {
    title: "错序", consistency: "固定", frames: [{ index: 2, prompt: "A" }, { index: 1, prompt: "B" }],
  }), 400, /分镜格式无效/);
  await expectJsonError(await api("PATCH", `/projects/${draft.id}/storyboard`, {
    title: "渲染器", consistency: "固定", frames: [{ index: 1, prompt: "A" }, { index: 2, prompt: "B" }], frameRenderer: "canvas",
  }), 400, /原画渲染方式无效/);
  await expectJsonError(await api("PATCH", `/projects/${mainId}/storyboard`, {
    title: "锁定", consistency: "固定", frames: [{ index: 1, prompt: "A" }, { index: 2, prompt: "B" }],
  }), 409, /开始生成图片前编辑分镜/);
  const main = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  const duplicate = await expectJson(await api("POST", `/projects/${mainId}/duplicate`), 201);
  assert.match(duplicate.id, UUID_PATTERN);
  assert.notEqual(duplicate.id, mainId);
  assert.equal(duplicate.title, `${main.title} · 副本`);
  assert.equal(duplicate.status, "ready");
  assert.equal(duplicate.completedFrames, 0);
  assert.equal(duplicate.videoReady, false);
  assert.deepEqual(duplicate.frames, main.frames);
  assert.equal(duplicate.prompt, main.prompt);
  assert.equal(duplicate.style, main.style);
  assert.equal(duplicate.fps, main.fps);
  assert.equal(duplicate.size, main.size);
  assert.equal(duplicate.consistency, main.consistency);
  assert.equal(duplicate.imageModel, undefined);
  assert.equal(duplicate.imageBaseUrl, undefined);
  assert.equal(duplicate.imageApi, undefined);
  assert.equal(duplicate.tags, undefined);
  const invalidManifests: unknown[] = [
    null,
    { ...makeManifest(2), frames: makeFrames(1) },
    { ...makeManifest(2), frameCount: 3 },
    { ...makeManifest(2), size: "auto" },
    { ...makeManifest(2), fps: 0 },
    { ...makeManifest(2), fps: 241 },
    { ...makeManifest(2), prompt: " " },
    { ...makeManifest(2), style: 123 },
    { ...makeManifest(2), directHtml: false },
    { ...makeManifest(2), frameRenderer: "canvas" },
  ];
  const listBefore = await expectJson(await api("GET", "/projects"), 200) as unknown[];
  for (const manifest of invalidManifests) await expectJsonError(await api("POST", "/projects/import", manifest), 400);
  const listAfter = await expectJson(await api("GET", "/projects"), 200) as unknown[];
  assert.equal(listAfter.length, listBefore.length);
  const imported = await expectJson(await api("POST", "/projects/import", {
    ...makeManifest(2), apiKey: "leak-key", status: "complete", completedFrames: 2, videoReady: true,
    frames: makeFrames(2).map(frame => ({ ...frame, revision: 9, file: "../../private.png" })),
  }), 201);
  assert.equal(imported.status, "ready");
  assert.equal(imported.completedFrames, 0);
  assert.equal(imported.videoReady, false);
  assert.deepEqual(imported.frames, makeFrames(2));
  assert.equal(JSON.stringify(imported).includes("leak-key"), false);
  const full = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  assert.equal(full.id, mainId);
  assert.equal(full.title, "黄昏天台");
  assert.deepEqual(full.tags, ["黄昏", "夜景"]);
  assert.equal(full.status, "complete");
  assert.equal(full.completedFrames, 2);
  assert.equal(full.imageModel, "image-model");
  assert.equal(full.imageBaseUrl, stubBase);
  assert.equal(full.imageApi, "images");
  assert.deepEqual(full.frames, makeFrames(2));
  assert.equal(JSON.stringify(full).includes("image-key"), false);
  for (const [index, expected] of mainFrames.entries()) {
    const response = await api("GET", `/projects/${mainId}/frames/${index + 1}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") || "", /image\/png/);
    const bytes = Buffer.from(await response.arrayBuffer());
    assertPng(bytes);
    assert.deepEqual(bytes, expected);
  }
  await expectJsonError(await api("GET", `/projects/${mainId}/frames/0`), 404, /该帧尚未生成/);
  await expectJsonError(await api("GET", `/projects/${mainId}/frames/3`), 404, /该帧尚未生成/);
  await expectJsonError(await api("GET", `/projects/${mainId}/frames/abc`), 400);
  await expectJsonError(await api("GET", `/projects/${draft.id}/frames/1`), 404, /该帧尚未生成/);
});

test("上下文关联、校验、快照下载与参与分镜、生图及重绘", async () => {
  resetStub();
  const main = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  const snapshotBytes = mainFrames[1];
  const draft = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  const linked = await expectJson(await api("PATCH", `/projects/${draft.id}/context`, { projectId: mainId, instruction: "  保持橙猫，场景改为黄昏  " }), 200);
  assert.equal(linked.context.projectId, mainId);
  assert.equal(linked.context.title, main.title);
  assert.equal(linked.context.prompt, main.prompt);
  assert.equal(linked.context.consistency, main.consistency);
  assert.equal(linked.context.frameIndex, 2);
  assert.equal(linked.context.instruction, "保持橙猫，场景改为黄昏");
  assert.equal(linked.context.endingPrompt, main.frames[1].prompt);
  const contextImage = await api("GET", `/projects/${draft.id}/context.png`);
  assert.equal(contextImage.status, 200);
  assert.match(contextImage.headers.get("content-type") || "", /image\/png/);
  const contextBytes = Buffer.from(await contextImage.arrayBuffer());
  assertPng(contextBytes);
  assert.deepEqual(contextBytes, snapshotBytes);
  assert.deepEqual(await readFile(join(outputRoot, draft.id, "context.png")), snapshotBytes);
  const instructionUpdate = await expectJson(await api("PATCH", `/projects/${draft.id}/context`, { projectId: mainId, instruction: "  改为夜间  " }), 200);
  assert.equal(instructionUpdate.context.instruction, "改为夜间");
  assert.equal(instructionUpdate.context.projectId, mainId);
  assert.deepEqual(await readFile(join(outputRoot, draft.id, "context.png")), snapshotBytes);
  await expectJsonError(await api("GET", `/projects/${mainId}/context.png`), 404, /没有上下文参考图/);
  const draft2 = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: draft2.id, instruction: "自连" }), 400, /不能连接自身或形成循环/);
  const incomplete = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: incomplete.id, instruction: "未完成" }), 400, /请先完成上文片段的全部原画/);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: ZERO_ID, instruction: "不存在" }), 404, /上文片段不存在/);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: "bad", instruction: "格式" }), 404, /任务不存在/);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: mainId, instruction: "x".repeat(16001) }), 400);
  await expectJsonError(await api("PATCH", `/projects/${draft2.id}/context`, { projectId: mainId }), 400);
  // 循环检测：通过备份导入建立 T -> P，再尝试 P -> T
  const cycleProject = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  const cycleBackup = await buildStoredZip([
    { name: "project.json", bytes: Buffer.from(JSON.stringify({
      prompt: "循环测试", style: "", title: "循环来源", consistency: "固定机位", frameCount: 1, fps: 24, size: PNG_SIZE,
      frames: [{ index: 1, prompt: "循环帧" }],
      context: { projectId: cycleProject.id, instruction: "回环", title: "循环来源", prompt: "循环测试", consistency: "固定机位", frameIndex: 1 },
    })) },
    { name: "context.png", bytes: pngFixtures.red },
  ]);
  const cycleSource = await expectJson(await uploadFile("/projects/import-backup", cycleBackup, "cycle.zip"), 201);
  assert.equal(cycleSource.context.projectId, cycleProject.id);
  assert.equal(cycleSource.context.instruction, "回环");
  assert.equal(cycleSource.status, "ready");
  assert.equal(cycleSource.completedFrames, 0);
  await expectJsonError(await api("PATCH", `/projects/${cycleProject.id}/context`, { projectId: cycleSource.id, instruction: "闭环" }), 400, /不能连接自身或形成循环/);
  // 解除上下文
  const cleared = await expectJson(await api("DELETE", `/projects/${draft.id}/context`), 200);
  assert.equal(cleared.context, undefined);
  await expectJsonError(await api("GET", `/projects/${draft.id}/context.png`), 404, /没有上下文参考图/);
  await assert.rejects(() => stat(join(outputRoot, draft.id, "context.png")), { code: "ENOENT" });
  await expectJsonError(await api("DELETE", `/projects/${mainId}/context`), 409, /生成原画前解除上下文/);
  // 重新关联后参与逐帧生图与重绘
  await expectJson(await api("PATCH", `/projects/${draft.id}/context`, { projectId: mainId, instruction: "保持橙猫，场景改为黄昏" }), 200);
  imageCalls.length = 0;
  const generating = await expectJson(await api("POST", `/projects/${draft.id}/generate`, imageCreds), 201);
  assert.equal(generating.status, "generating");
  const draftDone = await waitForProject(draft.id, project => project.status === "complete");
  assert.equal(draftDone.error, "");
  assert.equal(draftDone.completedFrames, 1);
  assert.equal(draftDone.context.instruction, "保持橙猫，场景改为黄昏");
  assert.equal(imageCalls.length, 1);
  assert.ok(imageCalls[0].url.endsWith("/images/edits"), imageCalls[0].url);
  const imageRequest = imageCalls[0].raw;
  const imageRequestText = imageRequest.toString("utf8");
  assert.match(imageRequestText, /本段改动要求：保持橙猫，场景改为黄昏/);
  assert.match(imageRequestText, /上文片段：黄昏天台/);
  assert.match(imageRequestText, /上文剧情：橙猫向右行走/);
  assert.ok(imageRequestText.includes('filename="context.png"'), "生图请求应包含 context.png 参考图");
  assert.ok(imageRequest.includes(snapshotBytes), "生图请求应携带上文末帧原图");
  const draftFrame = await api("GET", `/projects/${draft.id}/frames/1`);
  assert.equal(draftFrame.status, 200);
  const draftFrameBytes = Buffer.from(await draftFrame.arrayBuffer());
  assertPng(draftFrameBytes);
  assert.deepEqual(draftFrameBytes, pngFixtures.red);
  imageCalls.length = 0;
  stubState.imageQueue = [pngFixtures.green];
  await expectJson(await api("POST", `/projects/${draft.id}/frames/1/regenerate`, { ...imageCreds, prompt: "重绘也衔接上文" }), 201);
  const redrawnDraft = await waitForProject(draft.id, item => item.status === "complete");
  assert.equal(redrawnDraft.frames[0].revision, 1);
  assert.equal(redrawnDraft.frames[0].prompt, "重绘也衔接上文");
  assert.equal(imageCalls.length, 1);
  const redrawText = imageCalls[0].raw.toString("utf8");
  assert.match(redrawText, /本段改动要求：保持橙猫，场景改为黄昏/);
  assert.match(redrawText, /重绘也衔接上文/);
  assert.match(redrawText, /上文片段：黄昏天台/);
  linkedDraftId = draft.id;
  // 关联后的改动要求参与新片段分镜
  resetStub();
  stubState.storyboard = makeStoryboard(1);
  const planned = await expectJson(await api("POST", "/projects", {
    prompt: "续接片段", style: "水彩动画", frameCount: 1, fps: 12, size: PNG_SIZE, planner: writerCreds,
    context: { projectId: mainId, instruction: "分镜要衔接上文" },
  }), 201);
  assert.equal(planned.status, "planning");
  assert.equal(planned.context.instruction, "分镜要衔接上文");
  const plannedDone = await waitForProject(planned.id, project => project.status === "ready");
  assert.deepEqual(plannedDone.frames, makeFrames(1));
  assert.equal(planCalls.length, 1);
  const plannedPrompt = (JSON.parse(planCalls[0].body) as { messages: Array<{ content: string }> }).messages[1].content;
  assert.match(plannedPrompt, /本段改动要求：分镜要衔接上文/);
  assert.match(plannedPrompt, /上文片段：黄昏天台/);
  assert.match(plannedPrompt, /上文剧情：橙猫向右行走/);
  const plannedContext = await api("GET", `/projects/${planned.id}/context.png`);
  assert.equal(plannedContext.status, 200);
  assert.deepEqual(Buffer.from(await plannedContext.arrayBuffer()), snapshotBytes);
});

test("失败分镜重试、暂停运行中任务与补帧", async () => {
  resetStub();
  stubState.plannerError = { status: 401, message: "unauthorized" };
  const failedCreated = await expectJson(await api("POST", "/projects", {
    prompt: "失败分镜", style: "水彩", frameCount: 1, fps: 12, size: PNG_SIZE, planner: writerCreds,
  }), 201);
  assert.equal(failedCreated.status, "planning");
  const failed = await waitForProject(failedCreated.id, project => project.status === "failed", { allowFailed: true });
  assert.equal(failed.error, "模型接口 chat/completions 返回 HTTP 401：unauthorized");
  assert.equal(failed.completedFrames, 0);
  assert.deepEqual(failed.frames, []);
  assert.equal(planCalls.length, 1, "鉴权失败不应自动重试");
  delete stubState.plannerError;
  stubState.storyboard = makeStoryboard(1, "重试成功分镜");
  const replanned = await expectJson(await api("POST", `/projects/${failedCreated.id}/plan`, writerCreds), 201);
  assert.equal(replanned.status, "planning");
  assert.equal(replanned.error, "");
  const ready = await waitForProject(failedCreated.id, project => project.status === "ready");
  assert.equal(ready.title, "重试成功分镜");
  assert.equal(ready.error, "");
  assert.deepEqual(ready.frames, makeFrames(1));
  assert.equal(ready.completedFrames, 0);
  assert.equal(planCalls.length, 2);
  assert.match((JSON.parse(planCalls[1].body) as { messages: Array<{ content: string }> }).messages[1].content, /失败分镜/);
  readyAfterPlanId = failedCreated.id;
  await expectJsonError(await api("POST", `/projects/${readyAfterPlanId}/plan`, writerCreds), 409, /仅可重新生成失败或暂停且尚无分镜的任务/);
  // 暂停阻塞中的分镜请求
  resetStub();
  let markArrived!: () => void;
  const arrived = new Promise<void>(resolve => { markArrived = resolve; });
  stubState.blockPlanning = true;
  stubState.onPlanningBlocked = markArrived;
  const pausingCreated = await expectJson(await api("POST", "/projects", {
    prompt: "暂停分镜", style: "水彩", frameCount: 1, fps: 12, size: PNG_SIZE, planner: writerCreds,
  }), 201);
  assert.equal(pausingCreated.status, "planning");
  pausedPlanId = pausingCreated.id;
  await Promise.race([arrived, sleep(5000).then(() => { throw new Error("等待阻塞的分镜请求超时"); })]);
  const paused = await expectJson(await api("POST", `/projects/${pausedPlanId}/pause`), 201);
  assert.equal(paused.status, "paused");
  assert.equal(paused.error, "已暂停，完成的图片已保留");
  assert.deepEqual(paused.frames, []);
  assert.equal(paused.completedFrames, 0);
  stubState.blockPlanning = false;
  delete stubState.onPlanningBlocked;
  // 失败后保留部分原画并补帧
  resetStub();
  const partial = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 2 })), 201);
  assert.equal(partial.status, "ready");
  stubState.imageQueue = [pngFixtures.red, pngFixtures.green];
  stubState.imageError = { status: 400, message: "第二帧编辑被拒绝", match: call => call.url.endsWith("/images/edits") };
  const started = await expectJson(await api("POST", `/projects/${partial.id}/generate`, imageCreds), 201);
  assert.equal(started.status, "generating");
  const failedGeneration = await waitForProject(partial.id, project => project.status === "failed", { allowFailed: true });
  assert.equal(failedGeneration.completedFrames, 1);
  assert.match(failedGeneration.error, /HTTP 400/);
  assert.equal(failedGeneration.frames.length, 2);
  assert.equal(imageCalls.length, 2);
  const firstFrame = await api("GET", `/projects/${partial.id}/frames/1`);
  assert.equal(firstFrame.status, 200);
  const firstBytes = Buffer.from(await firstFrame.arrayBuffer());
  assert.deepEqual(firstBytes, pngFixtures.red);
  await expectJsonError(await api("GET", `/projects/${partial.id}/frames/2`), 404, /该帧尚未生成/);
  await expectJsonError(await api("POST", `/projects/${partial.id}/export`, { fps: 2 }), 400, /全部独立图片生成完成后才能导出视频/);
  await expectJsonError(await api("POST", `/projects/${partial.id}/generate`, { ...imageCreds, model: "other-image" }), 400, /原生图模型/);
  delete stubState.imageError;
  stubState.imageQueue = [pngFixtures.blue];
  imageCalls.length = 0;
  const resumed = await expectJson(await api("POST", `/projects/${partial.id}/generate`, imageCreds), 201);
  assert.equal(resumed.status, "generating");
  const finished = await waitForProject(partial.id, project => project.status === "complete");
  assert.equal(finished.error, "");
  assert.equal(finished.completedFrames, 2);
  assert.equal(finished.videoReady, false);
  assert.equal(imageCalls.length, 1, "补帧只应请求缺失帧");
  assert.ok(imageCalls[0].url.endsWith("/images/edits"));
  assert.match(imageCalls[0].raw.toString("utf8"), /frame-0001\.png/);
  const frameAgain = await api("GET", `/projects/${partial.id}/frames/1`);
  assert.deepEqual(Buffer.from(await frameAgain.arrayBuffer()), firstBytes);
  const secondFrame = await api("GET", `/projects/${partial.id}/frames/2`);
  assert.equal(secondFrame.status, 200);
  const secondBytes = Buffer.from(await secondFrame.arrayBuffer());
  assertPng(secondBytes);
  assert.deepEqual(secondBytes, pngFixtures.blue);
});

test("单帧与批量重绘路由校验、版本递增与提示词及原图变更", async () => {
  resetStub();
  const project = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 12 })), 201);
  await expectJson(await api("POST", `/projects/${project.id}/generate`, imageCreds), 201);
  const generated = await waitForProject(project.id, item => item.status === "complete");
  assert.equal(generated.completedFrames, 2);
  const oldFirstPrompt = generated.frames[0].prompt;
  const initialFirst = Buffer.from(await (await api("GET", `/projects/${project.id}/frames/1`)).arrayBuffer());
  const initialSecond = Buffer.from(await (await api("GET", `/projects/${project.id}/frames/2`)).arrayBuffer());
  assert.deepEqual(initialFirst, pngFixtures.red);
  assert.deepEqual(initialSecond, pngFixtures.green);
  imageCalls.length = 0;
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/2/regenerate`, { ...imageCreds, model: "other-image", prompt: "换模型" }), 400, /原生图模型/);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/99/regenerate`, { ...imageCreds, prompt: "越界" }), 400, /请选择已经生成的原画重绘/);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/0/regenerate`, { ...imageCreds, prompt: "零帧" }), 400, /请选择已经生成的原画重绘/);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/abc/regenerate`, { ...imageCreds, prompt: "非数字" }), 400);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/1/regenerate`, { ...imageCreds, prompt: "   " }), 400, /当前帧提示词/);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/1/regenerate`, { ...imageCreds, prompt: "x".repeat(16001) }), 400);
  assert.equal(imageCalls.length, 0, "非法重绘参数不应发起模型请求");
  stubState.imageQueue = [pngFixtures.blue, pngFixtures.yellow, pngFixtures.purple];
  const regenerating = await expectJson(await api("POST", `/projects/${project.id}/frames/2/regenerate`, { ...imageCreds, prompt: "橙猫抬起前爪" }), 201);
  assert.equal(regenerating.status, "generating");
  assert.equal(regenerating.regeneratingFrame, 2);
  const regenerated = await waitForProject(project.id, item => item.status === "complete");
  assert.equal(regenerated.error, "");
  assert.equal(regenerated.regeneratingFrame, undefined);
  assert.equal(regenerated.frames[0].revision, undefined);
  assert.equal(regenerated.frames[0].prompt, oldFirstPrompt);
  assert.equal(regenerated.frames[1].revision, 1);
  assert.equal(regenerated.frames[1].prompt, "橙猫抬起前爪");
  assert.equal(regenerated.videoReady, false);
  assert.equal(imageCalls.length, 1);
  assert.ok(imageCalls[0].url.endsWith("/images/edits"));
  const singleRequest = imageCalls[0].raw.toString("utf8");
  assert.match(singleRequest, /橙猫抬起前爪/);
  assert.match(singleRequest, /frame-0001\.png/);
  assert.match(singleRequest, /frame-0002\.png/);
  assert.deepEqual(Buffer.from(await (await api("GET", `/projects/${project.id}/frames/1`)).arrayBuffer()), initialFirst);
  const repaintedSecond = Buffer.from(await (await api("GET", `/projects/${project.id}/frames/2`)).arrayBuffer());
  assertPng(repaintedSecond);
  assert.deepEqual(repaintedSecond, pngFixtures.blue);
  assert.notDeepEqual(repaintedSecond, initialSecond);
  imageCalls.length = 0;
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [1, 1], prompt: "重复" }), 400);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [1, 3], prompt: "越界" }), 400, /请选择已经生成的原画重绘/);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [], prompt: "空" }), 400);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [0], prompt: "零" }), 400);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: "1", prompt: "非数组" }), 400);
  await expectJsonError(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [1], prompt: "   " }), 400, /调整要求/);
  assert.equal(imageCalls.length, 0);
  stubState.imageQueue = [pngFixtures.yellow, pngFixtures.purple, pngFixtures.red];
  const batching = await expectJson(await api("POST", `/projects/${project.id}/frames/regenerate-batch`, { ...imageCreds, indices: [2, 1], prompt: "把背景改为夜晚" }), 201);
  assert.equal(batching.status, "generating");
  assert.equal(batching.regeneratingFrame, 1);
  const batched = await waitForProject(project.id, item => item.status === "complete");
  assert.equal(batched.error, "");
  assert.equal(batched.frames[0].revision, 1);
  assert.equal(batched.frames[1].revision, 2);
  assert.equal(batched.frames[0].prompt, `${oldFirstPrompt}\n本次调整：把背景改为夜晚`);
  assert.equal(batched.frames[1].prompt, "橙猫抬起前爪\n本次调整：把背景改为夜晚");
  assert.equal(imageCalls.length, 2);
  const batchPrompts = imageCalls.map(call => call.raw.toString("utf8"));
  assert.match(batchPrompts[0], /第 1 个连续姿态[\s\S]*本次调整：把背景改为夜晚/);
  assert.match(batchPrompts[1], /橙猫抬起前爪[\s\S]*本次调整：把背景改为夜晚/);
  const batchFirst = Buffer.from(await (await api("GET", `/projects/${project.id}/frames/1`)).arrayBuffer());
  const batchSecond = Buffer.from(await (await api("GET", `/projects/${project.id}/frames/2`)).arrayBuffer());
  assert.deepEqual(batchFirst, pngFixtures.yellow);
  assert.deepEqual(batchSecond, pngFixtures.purple);
  assert.notDeepEqual(batchFirst, initialFirst);
  assert.notDeepEqual(batchSecond, repaintedSecond);
});

test("影片导出 MP4/WebM、参数校验与下载文件解码", async () => {
  resetStub();
  const project = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 2 })), 201);
  await expectJson(await api("POST", `/projects/${project.id}/generate`, imageCreds), 201);
  const completed = await waitForProject(project.id, item => item.status === "complete");
  assert.equal(completed.completedFrames, 2);
  assert.equal(completed.videoReady, false);
  await expectJsonError(await api("GET", `/projects/${project.id}/film`), 404, /视频尚未导出/);
  const incomplete = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 2 })), 201);
  await expectJsonError(await api("POST", `/projects/${incomplete.id}/export`, { fps: 2 }), 400, /全部独立图片生成完成后才能导出视频/);
  const invalidBodies: unknown[] = [
    {}, { fps: 0 }, { fps: 241 }, { fps: 2.5 },
    { fps: 2, crf: 13 }, { fps: 2, crf: 31 }, { fps: 2, crf: 14.5 },
    { fps: 2, preset: "ultrafast" }, { fps: 2, format: "mkv" },
  ];
  for (const body of invalidBodies) await expectJsonError(await api("POST", `/projects/${project.id}/export`, body), 400);
  const untouched = await expectJson(await api("GET", `/projects/${project.id}`), 200);
  assert.equal(untouched.status, "complete");
  assert.equal(untouched.videoReady, false);
  const exporting = await expectJson(await api("POST", `/projects/${project.id}/export`, { fps: 2 }), 201);
  assert.equal(exporting.status, "exporting");
  const mp4 = await waitForProject(project.id, item => item.status === "complete" && item.videoReady === true);
  assert.equal(mp4.error, "");
  assert.equal(mp4.video.format, "mp4");
  assert.equal(mp4.video.crf, 18);
  assert.equal(mp4.video.frameCount, 2);
  assert.equal(mp4.video.fps, 2);
  assert.ok(Math.abs(mp4.video.duration - 1) < 0.002, `MP4 时长应为 1 秒，实际 ${mp4.video.duration}`);
  const filmMp4 = await api("GET", `/projects/${project.id}/film`);
  assert.equal(filmMp4.status, 200);
  assert.equal(filmMp4.headers.get("content-disposition"), 'attachment; filename="anime.mp4"');
  assert.match(filmMp4.headers.get("content-type") || "", /video\/mp4/);
  const mp4Bytes = Buffer.from(await filmMp4.arrayBuffer());
  assert.equal(mp4Bytes.subarray(4, 8).toString("ascii"), "ftyp");
  assert.deepEqual(await readFile(join(outputRoot, project.id, "film.mp4")), mp4Bytes);
  const legacyMp4 = await api("GET", `/projects/${project.id}/film.mp4`);
  assert.equal(legacyMp4.status, 200);
  assert.equal(legacyMp4.headers.get("content-disposition"), 'attachment; filename="anime.mp4"');
  assert.deepEqual(Buffer.from(await legacyMp4.arrayBuffer()), mp4Bytes);
  const mp4Probe = await probeBytes(mp4Bytes, "mp4");
  assert.equal(mp4Probe.frames, 2);
  assert.match(mp4Probe.stderr, /Video:\s*h264/i);
  const webmExporting = await expectJson(await api("POST", `/projects/${project.id}/export`, { fps: 2, format: "webm", crf: 24, preset: "veryfast" }), 201);
  assert.equal(webmExporting.status, "exporting");
  const webm = await waitForProject(project.id, item => item.status === "complete" && item.videoReady === true);
  assert.equal(webm.error, "");
  assert.equal(webm.video.format, "webm");
  assert.equal(webm.video.crf, 24);
  assert.equal(webm.video.frameCount, 2);
  assert.equal(webm.video.fps, 2);
  const filmWebm = await api("GET", `/projects/${project.id}/film`);
  assert.equal(filmWebm.status, 200);
  assert.equal(filmWebm.headers.get("content-disposition"), 'attachment; filename="anime.webm"');
  assert.match(filmWebm.headers.get("content-type") || "", /video\/webm/);
  const webmBytes = Buffer.from(await filmWebm.arrayBuffer());
  assert.equal(webmBytes.subarray(0, 4).toString("hex"), "1a45dfa3");
  assert.deepEqual(await readFile(join(outputRoot, project.id, "film.webm")), webmBytes);
  const legacyWebm = await api("GET", `/projects/${project.id}/film.mp4`);
  assert.equal(legacyWebm.status, 200);
  assert.equal(legacyWebm.headers.get("content-disposition"), 'attachment; filename="anime.webm"');
  assert.deepEqual(Buffer.from(await legacyWebm.arrayBuffer()), webmBytes);
  const webmProbe = await probeBytes(webmBytes, "webm");
  assert.equal(webmProbe.frames, 2);
  assert.match(webmProbe.stderr, /Video:\s*vp9/i);
  assert.doesNotMatch(webmProbe.stderr, /Video:\s*h264/i);
});

test("GIF 导出参数校验、文件魔数与解码帧数", async () => {
  resetStub();
  const project = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 8 })), 201);
  await expectJson(await api("POST", `/projects/${project.id}/generate`, imageCreds), 201);
  await waitForProject(project.id, item => item.status === "complete");
  const incomplete = await expectJson(await api("POST", "/projects/import", makeManifest(2, { fps: 8 })), 201);
  await expectJsonError(await api("POST", `/projects/${incomplete.id}/export-gif`, { fps: 8, scale: 50 }), 400, /全部独立图片生成完成后才能导出 GIF/);
  await expectJsonError(await api("GET", `/projects/${project.id}/film.gif`), 404, /GIF 尚未导出/);
  const invalidBodies: unknown[] = [
    { fps: 0, scale: 50 }, { fps: 51, scale: 50 }, { fps: 8, scale: 9 }, { fps: 8, scale: 101 },
    { fps: 8 }, { scale: 50 }, { fps: 8.5, scale: 50 }, { fps: 8, scale: 50.5 },
  ];
  for (const body of invalidBodies) await expectJsonError(await api("POST", `/projects/${project.id}/export-gif`, body), 400);
  const untouched = await expectJson(await api("GET", `/projects/${project.id}`), 200);
  assert.equal(untouched.gifReady, undefined);
  await expectJsonError(await api("GET", `/projects/${project.id}/film.gif`), 404, /GIF 尚未导出/);
  const gifProject = await expectJson(await api("POST", `/projects/${project.id}/export-gif`, { fps: 8, scale: 50 }), 201);
  assert.equal(gifProject.status, "complete");
  assert.equal(gifProject.gifReady, true);
  assert.equal(gifProject.gif.frameCount, 2);
  assert.equal(gifProject.gif.fps, 7.69);
  assert.ok(gifProject.gif.duration > 0.2 && gifProject.gif.duration < 0.32, `GIF 时长异常：${gifProject.gif.duration}`);
  const response = await api("GET", `/projects/${project.id}/film.gif`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-disposition"), 'attachment; filename="anime.gif"');
  assert.match(response.headers.get("content-type") || "", /image\/gif/);
  const gifBytes = Buffer.from(await response.arrayBuffer());
  assert.match(gifBytes.subarray(0, 6).toString("ascii"), /^GIF8[79]a$/);
  assert.deepEqual(await readFile(join(outputRoot, project.id, "film.gif")), gifBytes);
  const probe = await probeBytes(gifBytes, "gif");
  assert.equal(probe.frames, 2);
  assert.match(probe.stderr, /512x512/);
});

test("分镜清单、原图 ZIP、备份 ZIP 与备份导入", async () => {
  resetStub();
  const main = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  const manifestResponse = await api("GET", `/projects/${mainId}/storyboard.json`);
  assert.equal(manifestResponse.status, 200);
  assert.match(manifestResponse.headers.get("content-type") || "", /application\/json/);
  assert.match(manifestResponse.headers.get("content-disposition") || "", /filename="storyboard\.json"/);
  const manifest = await manifestResponse.json() as any;
  assert.equal(manifest.prompt, main.prompt);
  assert.equal(manifest.style, main.style);
  assert.equal(manifest.title, main.title);
  assert.equal(manifest.frameCount, 2);
  assert.equal(manifest.fps, main.fps);
  assert.equal(manifest.colorMode, "color");
  assert.equal(manifest.size, PNG_SIZE);
  assert.equal(manifest.consistency, main.consistency);
  assert.equal(manifest.context, undefined);
  assert.equal(manifest.directHtml, undefined);
  assert.equal(manifest.frameRenderer, undefined);
  assert.deepEqual(manifest.frames.map((frame: any) => ({ index: frame.index, prompt: frame.prompt, file: frame.file })), [
    { index: 1, prompt: makeFrames(2)[0].prompt, file: "frames/frame-0001.png" },
    { index: 2, prompt: makeFrames(2)[1].prompt, file: "frames/frame-0002.png" },
  ]);
  const originalsResponse = await api("GET", `/projects/${mainId}/originals.zip`);
  assert.equal(originalsResponse.status, 200);
  assert.match(originalsResponse.headers.get("content-disposition") || "", /filename="anime-originals\.zip"/);
  const originalsBytes = Buffer.from(await originalsResponse.arrayBuffer());
  assert.equal(originalsBytes.readUInt32LE(0), 0x04034b50);
  assert.equal(originalsBytes.subarray(0, 2).toString("ascii"), "PK");
  const originals = readFrameArchive(originalsBytes);
  assert.deepEqual([...originals.keys()].sort(), ["frames/frame-0001.png", "frames/frame-0002.png", "storyboard.json"]);
  const archivedManifest = JSON.parse(originals.get("storyboard.json")!.toString("utf8")) as any;
  assert.deepEqual(archivedManifest.frames.map((frame: any) => frame.file), ["frames/frame-0001.png", "frames/frame-0002.png"]);
  assert.deepEqual(originals.get("frames/frame-0001.png"), mainFrames[0]);
  assert.deepEqual(originals.get("frames/frame-0002.png"), mainFrames[1]);
  assertPng(originals.get("frames/frame-0001.png")!);
  const backupResponse = await api("GET", `/projects/${mainId}/backup.zip`);
  assert.equal(backupResponse.status, 200);
  assert.match(backupResponse.headers.get("content-disposition") || "", /filename="anime-backup\.zip"/);
  const backupBytes = Buffer.from(await backupResponse.arrayBuffer());
  assert.equal(backupBytes.readUInt32LE(0), 0x04034b50);
  const backup = readFrameArchive(backupBytes);
  assert.deepEqual([...backup.keys()].sort(), ["backup-manifest.json", "frames/frame-0001.png", "frames/frame-0002.png", "project.json"]);
  const backupJsonText = backup.get("project.json")!.toString("utf8");
  const backupJson = JSON.parse(backupJsonText) as any;
  assert.equal(backupJson.backupVersion, 1);
  assert.equal(backupJson.id, mainId);
  assert.equal(backupJson.title, main.title);
  assert.deepEqual(backupJson.tags, ["黄昏", "夜景"]);
  assert.deepEqual(backupJson.frames.map((frame: any) => ({ index: frame.index, prompt: frame.prompt })), makeFrames(2));
  assert.equal(backupJson.error, "");
  for (const omitted of ["plannedFrames", "regeneratingFrame", "videoReady", "video", "gifReady", "gif"]) assert.equal(omitted in backupJson, false, `备份不应包含 ${omitted}`);
  assert.equal(backupJsonText.includes("writer-key"), false);
  assert.equal(backupJsonText.includes("image-key"), false);
  assert.deepEqual(backup.get("frames/frame-0001.png"), mainFrames[0]);
  assert.deepEqual(backup.get("frames/frame-0002.png"), mainFrames[1]);
  const emptyDraft = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  await expectJsonError(await api("GET", `/projects/${emptyDraft.id}/originals.zip`), 400, /暂无原图可下载/);
  const imported = await expectJson(await uploadFile("/projects/import-backup", backupBytes, "backup.zip"), 201);
  assert.match(imported.id, UUID_PATTERN);
  assert.notEqual(imported.id, mainId);
  assert.equal(imported.title, main.title);
  assert.equal(imported.completedFrames, 2);
  assert.equal(imported.status, "complete");
  assert.equal(imported.error, "");
  assert.equal(imported.videoReady, false);
  assert.deepEqual(imported.frames, makeFrames(2));
  assert.deepEqual(imported.tags, ["黄昏", "夜景"]);
  assert.equal(imported.imageModel, undefined);
  assert.equal(imported.imageBaseUrl, undefined);
  assert.equal(imported.imageApi, undefined);
  assert.equal(imported.context, undefined);
  assert.equal(imported.prompt, main.prompt);
  assert.equal(imported.style, main.style);
  assert.equal(imported.fps, main.fps);
  assert.equal(imported.size, main.size);
  assert.equal(imported.consistency, main.consistency);
  for (const [index, expected] of mainFrames.entries()) {
    const response = await api("GET", `/projects/${imported.id}/frames/${index + 1}`);
    assert.equal(response.status, 200);
    const bytes = Buffer.from(await response.arrayBuffer());
    assertPng(bytes);
    assert.deepEqual(bytes, expected);
  }
  await expectJsonError(await api("POST", "/projects/import-backup"), 400, /请选择备份 ZIP 文件/);
  await expectJsonError(await uploadFile("/projects/import-backup", Buffer.from("not a zip"), "bad.zip"), 400, /ZIP/);
  const missingProject = await buildStoredZip([{ name: "frames/frame-0001.png", bytes: pngFixtures.red }]);
  await expectJsonError(await uploadFile("/projects/import-backup", missingProject, "missing-project.zip"), 400, /缺少 project\.json/);
  const brokenJson = await buildStoredZip([{ name: "project.json", bytes: Buffer.from("{broken") }]);
  await expectJsonError(await uploadFile("/projects/import-backup", brokenJson, "broken-json.zip"), 400, /不是有效的 JSON/);
  const uploads = await readdir(join(outputRoot, "media", "uploads")).catch(() => [] as string[]);
  assert.deepEqual(uploads, [], "上传暂存文件应全部清理");
  const mainStill = await expectJson(await api("GET", `/projects/${mainId}`), 200);
  assert.equal(mainStill.id, mainId);
});

test("批量删除与单个删除的校验、移除和引用保留", async () => {
  resetStub();
  const a = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  const b = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  const removed = await expectJson(await api("POST", "/projects/batch-delete", { ids: [a.id, b.id, "missing-id"] }), 201);
  assert.deepEqual(removed, { deleted: [a.id, b.id], failed: [{ id: "missing-id", message: "任务不存在" }], retained: [] });
  const list = await expectJson(await api("GET", "/projects"), 200) as Array<{ id: string }>;
  assert.equal(list.some(item => item.id === a.id || item.id === b.id), false);
  await expectJsonError(await api("GET", `/projects/${a.id}`), 404, /任务不存在/);
  await expectJsonError(await api("GET", `/projects/${b.id}`), 404, /任务不存在/);
  const referenced = await expectJson(await api("POST", "/projects/batch-delete", { ids: [mainId] }), 201);
  assert.deepEqual(referenced.deleted, []);
  assert.equal(referenced.retained.length, 0);
  assert.equal(referenced.failed.length, 1);
  assert.equal(referenced.failed[0].id, mainId);
  assert.match(referenced.failed[0].message, /后续片段/);
  assert.equal((await api("GET", `/projects/${mainId}`)).status, 200);
  const invalidBodies: unknown[] = [
    { ids: [] }, { ids: "abc" }, {}, { ids: [123] }, { ids: ["x".repeat(37)] },
    { ids: Array.from({ length: 101 }, (_, index) => `00000000-0000-0000-0000-${String(index).padStart(12, "0")}`) },
    { ids: [a.id, a.id] },
  ];
  for (const body of invalidBodies) await expectJsonError(await api("POST", "/projects/batch-delete", body), 400);
  const draft = await expectJson(await api("POST", "/projects/import", makeManifest(1)), 201);
  const deleted = await expectJson(await api("DELETE", `/projects/${draft.id}`), 200);
  assert.deepEqual(deleted, { deleted: true });
  await expectJsonError(await api("GET", `/projects/${draft.id}`), 404, /任务不存在/);
  await expectJsonError(await api("DELETE", `/projects/${draft.id}`), 404, /任务不存在/);
  await expectJsonError(await api("DELETE", `/projects/${mainId}`), 409, /后续片段/);
  assert.equal((await api("GET", `/projects/${mainId}`)).status, 200);
  await expectJsonError(await api("DELETE", "/projects/bad-id"), 404, /任务不存在/);
});

test("GET tasks 返回运行中、暂停、失败摘要并排除完成片段", async () => {
  resetStub();
  stubState.plannerError = { status: 401, message: "unauthorized" };
  const failedProject = await expectJson(await api("POST", "/projects", {
    prompt: "队列失败任务", style: "水彩", frameCount: 1, fps: 12, size: PNG_SIZE, planner: writerCreds,
  }), 201);
  const failed = await waitForProject(failedProject.id, item => item.status === "failed", { allowFailed: true });
  assert.match(failed.error, /HTTP 401/);
  delete stubState.plannerError;
  let markArrived!: () => void;
  const arrived = new Promise<void>(resolve => { markArrived = resolve; });
  stubState.blockPlanning = true;
  stubState.onPlanningBlocked = markArrived;
  const runningProject = await expectJson(await api("POST", "/projects", {
    prompt: "队列运行任务", style: "水彩", frameCount: 1, fps: 12, size: PNG_SIZE, planner: writerCreds,
  }), 201);
  assert.equal(runningProject.status, "planning");
  await Promise.race([arrived, sleep(5000).then(() => { throw new Error("等待运行中任务请求超时"); })]);
  try {
    const payload = await expectJson(await api("GET", "/tasks"), 200) as { tasks: Array<Record<string, any>> };
    assert.ok(Array.isArray(payload.tasks), `tasks 应为数组：${JSON.stringify(payload).slice(0, 300)}`);
    const requiredKeys = ["id", "title", "prompt", "status", "completedFrames", "frameCount", "error", "updatedAt", "createdAt", "fps", "size", "directHtml", "framesReady", "videoReady"];
    for (const task of payload.tasks) {
      for (const key of requiredKeys) assert.equal(key in task, true, `任务队列条目缺少 ${key}`);
      assert.equal(typeof task.directHtml, "boolean");
      assert.equal(typeof task.framesReady, "boolean");
      assert.equal(typeof task.videoReady, "boolean");
      assert.ok(["planning", "generating", "exporting", "paused", "failed"].includes(task.status), `不应出现状态 ${task.status}`);
    }
    const runningTask = payload.tasks.find(task => task.id === runningProject.id);
    assert.ok(runningTask, "运行中任务应出现在队列");
    assert.equal(runningTask.status, "planning");
    assert.equal(runningTask.completedFrames, 0);
    assert.equal(runningTask.frameCount, 1);
    assert.equal(runningTask.error, "");
    assert.equal(runningTask.directHtml, false);
    assert.equal(runningTask.framesReady, false);
    assert.equal(runningTask.videoReady, false);
    const pausedTask = payload.tasks.find(task => task.id === pausedPlanId);
    assert.ok(pausedTask, "暂停任务应出现在队列");
    assert.equal(pausedTask.status, "paused");
    assert.equal(pausedTask.error, "已暂停，完成的图片已保留");
    assert.equal(pausedTask.framesReady, false);
    assert.equal(pausedTask.directHtml, false);
    assert.equal(pausedTask.videoReady, false);
    const failedTask = payload.tasks.find(task => task.id === failedProject.id);
    assert.ok(failedTask, "失败任务应出现在队列");
    assert.equal(failedTask.status, "failed");
    assert.match(String(failedTask.error), /HTTP 401/);
    assert.equal(failedTask.framesReady, false);
    assert.equal(failedTask.directHtml, false);
    assert.equal(payload.tasks.some(task => task.id === mainId), false, "完成片段不应出现在队列");
    assert.equal(payload.tasks.some(task => task.id === readyAfterPlanId), false, "待生成片段不应出现在队列");
  } finally {
    stubState.blockPlanning = false;
    delete stubState.onPlanningBlocked;
  }
  const pausedRunning = await expectJson(await api("POST", `/projects/${runningProject.id}/pause`), 201);
  assert.equal(pausedRunning.status, "paused");
});

test("不存在或非法片段编号在各路由返回 404 或 400", async () => {
  const storyboard = { title: "无效", consistency: "固定", frames: [{ index: 1, prompt: "A" }, { index: 2, prompt: "B" }] };
  await expectJsonError(await api("GET", "/projects/bad-id"), 404, /任务不存在/);
  await expectJsonError(await api("GET", `/projects/${ZERO_ID}`), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/frames/1"), 404, /任务不存在/);
  await expectJsonError(await api("GET", `/projects/${ZERO_ID}/frames/1`), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/frames/abc"), 400);
  await expectJsonError(await api("PATCH", "/projects/bad-id", { title: "改名" }), 404, /任务不存在/);
  await expectJsonError(await api("PATCH", `/projects/${ZERO_ID}`, { title: "改名" }), 404, /任务不存在/);
  await expectJsonError(await api("PATCH", "/projects/bad-id/storyboard", storyboard), 404, /任务不存在/);
  await expectJsonError(await api("PATCH", "/projects/bad-id/context", { projectId: mainId, instruction: "x" }), 404, /任务不存在/);
  await expectJsonError(await api("DELETE", "/projects/bad-id"), 404, /任务不存在/);
  await expectJsonError(await api("DELETE", `/projects/${ZERO_ID}`), 404, /任务不存在/);
  await expectJsonError(await api("DELETE", "/projects/bad-id/context"), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/plan", writerCreds), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/generate", imageCreds), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/pause"), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/duplicate"), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/export", { fps: 2 }), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/export-gif", { fps: 8, scale: 50 }), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/frames/1/regenerate", { ...imageCreds, prompt: "重绘" }), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/frames/regenerate-batch", { ...imageCreds, indices: [1], prompt: "重绘" }), 404, /任务不存在/);
  await expectJsonError(await api("POST", "/projects/bad-id/frames/1/restore", { revision: 0 }), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/context.png"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/storyboard.json"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/originals.zip"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/backup.zip"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/film"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/film.mp4"), 404, /任务不存在/);
  await expectJsonError(await api("GET", "/projects/bad-id/film.gif"), 404, /任务不存在/);
  await expectJsonError(await api("GET", `/projects/${ZERO_ID}/film`), 404, /任务不存在/);
  await expectJsonError(await api("POST", `/projects/${ZERO_ID}/pause`), 404, /任务不存在/);
  await expectJsonError(await api("GET", `/projects/${ZERO_ID}/storyboard.json`), 404, /任务不存在/);
});
