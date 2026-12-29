import "reflect-metadata";
import { strict as assert } from "node:assert";
import { EventEmitter } from "node:events";
import * as nodeFsSync from "node:fs";
import * as fileSystem from "node:fs/promises";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as nodePath from "node:path";
import { dirname, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { deflateRawSync } from "node:zlib";
import { test } from "node:test";
import type { TestContext } from "node:test";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { readFrameArchive } from "./anime.archive";
import { prepareThreeFrameRuntime } from "./anime-html-renderer";
import type { AnimeProject } from "./anime.types";

const projectRoot = resolve(__dirname, "../..");

// 测试与服务端共用同一 FFmpeg 回退链：环境变量、项目内 ffmpeg-static、最后系统 PATH。
function ffmpegBinary() {
  return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg";
}

async function colorPng(color: string, size = "1024x1024"): Promise<Buffer> {
  const result = await promisify(execFile)(ffmpegBinary(), [
    "-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1",
    "-f", "image2pipe", "-vcodec", "png", "pipe:1",
  ], { encoding: "buffer", maxBuffer: 16 * 1024 * 1024, windowsHide: true }) as unknown as { stdout: Buffer };
  return Buffer.from(result.stdout);
}

// 只校验 PNG 头部、IHDR 宽高和 IEND 的服务层夹具，避免每个边界样本都调用编码器。
function fakePng(width = 1024, height = 1024, tag = "X"): Buffer {
  const bytes = Buffer.alloc(80, tag.charCodeAt(0) & 0xff);
  Buffer.from("89504e470d0a1a0a", "hex").copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12, "ascii");
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  bytes.write("IEND", 60, "ascii");
  return bytes;
}

function fakePngForSize(size: string, tag = "X"): Buffer {
  const [width, height] = size.split("x").map(Number);
  return fakePng(width, height, tag);
}

const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `测试画面，第 ${index + 1} 帧` }));
function makeManifest(count = 1, overrides: Record<string, unknown> = {}) {
  return {
    title: "测试片段", prompt: "橙猫向右行走", style: "水彩动画", frameCount: count, fps: 24, size: "1024x1024",
    consistency: "橙猫，固定机位", frames: makeFrames(count), ...overrides,
  };
}

function sleep(ms: number) {
  return new Promise<void>(done => setTimeout(done, ms));
}

async function exists(path: string): Promise<boolean> {
  return stat(path).then(() => true, () => false);
}

async function waitFor(check: () => Promise<boolean> | boolean, timeoutMs = 10000, label = "条件") {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (await check()) return;
    if (Date.now() >= deadline) assert.fail(`等待${label}超时（${timeoutMs}ms）`);
    await sleep(5);
  }
}

async function flushAsync(rounds = 6) {
  for (let index = 0; index < rounds; index++) await new Promise<void>(done => setImmediate(done));
}

function statusOf(error: unknown) {
  const candidate = error as { getStatus?: () => number; status?: number };
  return typeof candidate?.getStatus === "function" ? candidate.getStatus() : candidate.status;
}

async function expectHttp(promise: Promise<unknown>, status: number, pattern?: RegExp) {
  await assert.rejects(promise, (error: unknown) => {
    const actual = statusOf(error);
    const message = error instanceof Error ? error.message : String(error);
    assert.equal(actual, status, `期望 HTTP ${status}，实际 ${actual}：${message}`);
    if (pattern) assert.match(message, pattern);
    return true;
  });
}

const ENV_KEYS = ["ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR", "ANIME_RETRY_DELAY_MS", "ANIME_FFMPEG_PATH", "ANIME_BROWSER_PATH"] as const;
function snapshotEnv() {
  return new Map(ENV_KEYS.map(key => [key, process.env[key]]));
}
function restoreEnv(saved: Map<string, string | undefined>) {
  for (const [key, value] of saved) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

// 在临时输出根目录中直接写入一个已完成片段，供上下文、归档与导出测试使用。
async function seedProject(root: string, colorsOrCount: string[] | number, options: {
  size?: string;
  fps?: number;
  frameRenderer?: "html" | "three";
  directHtml?: boolean;
  completed?: number;
  status?: AnimeProject["status"];
  png?: Buffer | ((index: number) => Buffer);
  html?: string | ((index: number) => string);
  extra?: Partial<AnimeProject>;
} = {}) {
  const count = Array.isArray(colorsOrCount) ? colorsOrCount.length : colorsOrCount;
  const size = options.size ?? "1024x1024";
  const manifestOverrides: Record<string, unknown> = {};
  if (options.size) manifestOverrides.size = options.size;
  if (options.fps) manifestOverrides.fps = options.fps;
  if (options.frameRenderer) manifestOverrides.frameRenderer = options.frameRenderer;
  if (options.directHtml) manifestOverrides.directHtml = true;
  const service = new AnimeService(root);
  const imported = await service.importStoryboard(makeManifest(count, manifestOverrides));
  for (let index = 0; index < count; index++) {
    const stem = `frame-${String(index + 1).padStart(4, "0")}`;
    const pngBytes = typeof options.png === "function" ? options.png(index)
      : options.png ?? fakePngForSize(size, Array.isArray(colorsOrCount) ? colorsOrCount[index] || "X" : "X");
    await writeFile(join(root, imported.id, "frames", `${stem}.png`), pngBytes);
    if (options.frameRenderer || options.html || options.directHtml) {
      const html = typeof options.html === "function" ? options.html(index)
        : options.html ?? `<!doctype html><html><head></head><body>frame-${index + 1}</body></html>`;
      await writeFile(join(root, imported.id, "frames", `${stem}.html`), html);
    }
  }
  const completed = options.completed ?? count;
  const saved: AnimeProject = {
    ...imported,
    completedFrames: completed,
    status: options.status ?? (completed === count ? "complete" : "paused"),
    ...options.extra,
  };
  await writeFile(join(root, imported.id, "project.json"), JSON.stringify(saved, null, 2));
  return saved;
}

// 写入已完成原画并更新任务状态文件，供重新构造的 AnimeService 从磁盘恢复。
async function completeProjectOnDisk(root: string, project: AnimeProject, pngsByFrame: Buffer[], htmlsByFrame?: string[], extra: Partial<AnimeProject> = {}) {
  for (let index = 0; index < pngsByFrame.length; index++) {
    const stem = `frame-${String(index + 1).padStart(4, "0")}`;
    await writeFile(join(root, project.id, "frames", `${stem}.png`), pngsByFrame[index]);
    if (htmlsByFrame) await writeFile(join(root, project.id, "frames", `${stem}.html`), htmlsByFrame[index]);
  }
  const saved: AnimeProject = { ...project, completedFrames: pngsByFrame.length, status: "complete", ...extra };
  await writeFile(join(root, project.id, "project.json"), JSON.stringify(saved, null, 2));
  return saved;
}

const NodeModule = require("node:module") as { _load: (request: string, parent: any, isMain: boolean) => any };

// ============================================================================
// 1. 安装版双模式数据根（源码内嵌函数只读抽取执行，不修改生产文件）
// ============================================================================
function loadResolveDataRootSync() {
  const source = nodeFsSync.readFileSync(join(projectRoot, "apps/electron/main.js"), "utf8");
  const start = source.indexOf("function resolveDataRootSync () {");
  assert.ok(start >= 0, "apps/electron/main.js 应包含 resolveDataRootSync 实现");
  const braceStart = source.indexOf("{", start);
  let depth = 0;
  let end = -1;
  for (let index = braceStart; index < source.length; index++) {
    const char = source[index];
    if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) { end = index; break; }
    }
  }
  assert.ok(end > start, "应能定位 resolveDataRootSync 函数体结尾");
  const code = source.slice(start, end + 1);
  const factory = new Function("app", "fs", "path", "__dirname", "packaged", `return (${code});`);
  return (app: any, fs: any, path: any, dirnameValue: string, packaged: boolean) =>
    (factory(app, fs, path, dirnameValue, packaged) as () => string)();
}

function fsWith(overrides: Record<string, (...args: any[]) => any>) {
  return Object.assign(Object.create(nodeFsSync), overrides);
}

test("安装版数据根：开发态、可写绿色目录、只读安装位置与写探针失败回退", async () => {
  const resolveDataRootSync = loadResolveDataRootSync();
  const root = await mkdtemp(join(tmpdir(), "anime-data-root-mode-"));
  try {
    const exe = join(root, "install", "Anime.exe");
    const installDir = dirname(exe);
    const userData = join(root, "user-data");
    const fallbackRoot = join(userData, "workbench-data");
    await mkdir(installDir, { recursive: true });

    const app = { getPath(name: string) { return name === "exe" ? exe : userData; } };

    // 开发态固定使用入口旁 .electron-data，不触碰用户数据目录。
    const devDir = join(root, "dev-app");
    assert.equal(resolveDataRootSync(app, nodeFsSync, nodePath, devDir, false), join(devDir, ".electron-data"));
    assert.equal(nodeFsSync.existsSync(join(devDir, ".electron-data")), false);

    // 安装目录可写时采用绿色模式，写探针随后删除。
    const greenRoot = join(installDir, "data", "workbench-data");
    assert.equal(resolveDataRootSync(app, nodeFsSync, nodePath, devDir, true), greenRoot);
    assert.equal(nodeFsSync.existsSync(greenRoot), true);
    assert.deepEqual(nodeFsSync.readdirSync(greenRoot), []);

    // 安装目录创建失败（只读）时沿用旧用户数据目录。
    await mkdir(fallbackRoot, { recursive: true });
    await writeFile(join(fallbackRoot, "keep.json"), "legacy");
    const readonlyExe = join(root, "install-readonly", "Anime.exe");
    const readonlyGreen = join(dirname(readonlyExe), "data", "workbench-data");
    const readonlyFs = fsWith({
      mkdirSync(...args: any[]) {
        if (resolve(String(args[0])) === resolve(readonlyGreen)) throw Object.assign(new Error("EACCES"), { code: "EACCES" });
        return nodeFsSync.mkdirSync(args[0] as any, args[1] as any);
      },
    });
    const readonlyApp = { getPath(name: string) { return name === "exe" ? readonlyExe : userData; } };
    assert.equal(resolveDataRootSync(readonlyApp, readonlyFs, nodePath, devDir, true), fallbackRoot);
    assert.equal(await readFile(join(fallbackRoot, "keep.json"), "utf8"), "legacy");
    assert.equal(nodeFsSync.existsSync(readonlyGreen), false);

    // 写探针失败同样视为不可写，回退用户数据目录。
    const probeExe = join(root, "install-probe", "Anime.exe");
    const probeGreen = join(dirname(probeExe), "data", "workbench-data");
    const probeFs = fsWith({
      writeFileSync(...args: any[]) {
        if (String(args[0]).endsWith(".write-probe")) throw Object.assign(new Error("EROFS"), { code: "EROFS" });
        return nodeFsSync.writeFileSync(args[0] as any, args[1] as any, args[2] as any);
      },
    });
    const probeApp = { getPath(name: string) { return name === "exe" ? probeExe : userData; } };
    assert.equal(resolveDataRootSync(probeApp, probeFs, nodePath, devDir, true), fallbackRoot);
    assert.equal(await readFile(join(fallbackRoot, "keep.json"), "utf8"), "legacy");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("安装版数据根：首次整体搬迁、绿色目录非空跳过与跨盘 rename 失败保留旧数据", async () => {
  const resolveDataRootSync = loadResolveDataRootSync();
  const root = await mkdtemp(join(tmpdir(), "anime-data-root-migrate-"));
  try {
    const makePaths = (name: string) => {
      const exe = join(root, name, "Anime.exe");
      const userData = join(root, `user-${name}`);
      return {
        exe,
        userData,
        greenRoot: join(dirname(exe), "data", "workbench-data"),
        fallbackRoot: join(userData, "workbench-data"),
      };
    };
    const devDir = join(root, "dev-app");

    // 首次启动：旧位置有数据、绿色目录为空 → 移除空目录并整体搬迁一次。
    const first = makePaths("install-first");
    await mkdir(join(first.fallbackRoot, "nested"), { recursive: true });
    await writeFile(join(first.fallbackRoot, "project.json"), "legacy-project");
    await writeFile(join(first.fallbackRoot, "nested", "frame.txt"), "frame-bytes");
    const firstApp = { getPath(name: string) { return name === "exe" ? first.exe : first.userData; } };
    assert.equal(resolveDataRootSync(firstApp, nodeFsSync, nodePath, devDir, true), first.greenRoot);
    assert.equal(await readFile(join(first.greenRoot, "project.json"), "utf8"), "legacy-project");
    assert.equal(await readFile(join(first.greenRoot, "nested", "frame.txt"), "utf8"), "frame-bytes");
    assert.equal(await exists(first.fallbackRoot), false);
    assert.equal(await exists(join(first.greenRoot, ".write-probe")), false);

    // 绿色目录已有内容：不再用旧位置覆盖，两份数据保持隔离。
    const second = makePaths("install-second");
    await mkdir(second.greenRoot, { recursive: true });
    await writeFile(join(second.greenRoot, "green.txt"), "green-data");
    await mkdir(second.fallbackRoot, { recursive: true });
    await writeFile(join(second.fallbackRoot, "old.txt"), "old-data");
    const secondApp = { getPath(name: string) { return name === "exe" ? second.exe : second.userData; } };
    assert.equal(resolveDataRootSync(secondApp, nodeFsSync, nodePath, devDir, true), second.greenRoot);
    assert.equal(await readFile(join(second.greenRoot, "green.txt"), "utf8"), "green-data");
    assert.equal(await exists(join(second.greenRoot, "old.txt")), false);
    assert.equal(await readFile(join(second.fallbackRoot, "old.txt"), "utf8"), "old-data");

    // 跨盘搬迁 rename 抛出 EXDEV：本次继续使用旧位置，旧数据完整无损。
    const third = makePaths("install-exdev");
    await mkdir(third.fallbackRoot, { recursive: true });
    await writeFile(join(third.fallbackRoot, "legacy.txt"), "must-remain");
    const exdevFs = fsWith({
      renameSync(from: any, to: any) {
        if (resolve(String(from)) === resolve(third.fallbackRoot) && resolve(String(to)) === resolve(third.greenRoot)) {
          throw Object.assign(new Error("EXDEV: cross-device link not permitted"), { code: "EXDEV" });
        }
        return nodeFsSync.renameSync(from, to);
      },
    });
    const thirdApp = { getPath(name: string) { return name === "exe" ? third.exe : third.userData; } };
    assert.equal(resolveDataRootSync(thirdApp, exdevFs, nodePath, devDir, true), third.fallbackRoot);
    assert.equal(await readFile(join(third.fallbackRoot, "legacy.txt"), "utf8"), "must-remain");
    assert.equal(await exists(third.greenRoot), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 2. Electron 动漫入口、内置后端握手与生命周期
// ============================================================================
class FakeChild extends EventEmitter {
  posted: unknown[] = [];
  killed = false;
  postMessage(message: unknown) { this.posted.push(message); }
  kill() { this.killed = true; }
}

class FakeWebContents extends EventEmitter {
  openHandler?: (details: unknown) => unknown;
  setWindowOpenHandler(handler: (details: unknown) => unknown) { this.openHandler = handler; return this; }
}

function createAnimeMainHarness(harnessOptions: { exe: string; userData: string; getAllWindows?: () => any[]; proxyEnv?: Record<string, string> }) {
  const mainPath = join(projectRoot, "apps/electron/anime/main.cjs");
  const app: any = new EventEmitter();
  app.quits = 0;
  app.paths = { exe: harnessOptions.exe, userData: harnessOptions.userData } as Record<string, string>;
  app.whenReady = () => Promise.resolve();
  app.getPath = (name: string) => app.paths[name];
  app.quit = () => { app.quits++; };
  const windows: any[] = [];
  class FakeBrowserWindow extends EventEmitter {
    webContents = new FakeWebContents();
    loaded: string[] = [];
    shown = false;
    destroyed = false;
    constructor(public options: any) { super(); windows.push(this); }
    static getAllWindows() {
      return harnessOptions.getAllWindows ? harnessOptions.getAllWindows() : windows.filter(window => !window.isDestroyed());
    }
    async loadURL(url: string) { this.loaded.push(url); }
    isDestroyed() { return this.destroyed; }
    show() { this.shown = true; }
  }
  const dialogs: Array<{ title: string; message: string }> = [];
  const forkCalls: any[][] = [];
  const child = new FakeChild();
  let proxyCalls = 0;
  const fakeElectron = {
    app,
    BrowserWindow: FakeBrowserWindow,
    dialog: { showErrorBox(title: string, message: string) { dialogs.push({ title, message }); } },
    utilityProcess: { fork(...args: any[]) { forkCalls.push(args); return child; } },
  };
  const originalLoad = NodeModule._load;
  NodeModule._load = function (request: string, parent: any, isMain: boolean) {
    if (request === "electron") return fakeElectron;
    if (request === "./proxy-environment.cjs" && parent?.filename && resolve(parent.filename) === resolve(mainPath)) {
      return {
        createProxyEnvironment() {
          proxyCalls++;
          return { ...(harnessOptions.proxyEnv ?? { HTTP_PROXY: "http://127.0.0.1:7890", NO_PROXY: "localhost,127.0.0.1" }) };
        },
      };
    }
    return originalLoad.apply(this, arguments as any);
  };
  try {
    delete require.cache[mainPath];
    require(mainPath);
  } finally {
    NodeModule._load = originalLoad;
    delete require.cache[mainPath];
  }
  return { app, windows, dialogs, forkCalls, child, get proxyCalls() { return proxyCalls; } };
}

test("Electron 动漫入口：传入独立安装环境、等待回环端口并限制外域导航与退出清理", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-electron-main-"));
  try {
    const exe = join(root, "install", "Anime.exe");
    const installDir = dirname(exe);
    await mkdir(installDir, { recursive: true });
    const harness = createAnimeMainHarness({ exe, userData: join(root, "user-data") });
    await flushAsync();
    assert.equal(harness.proxyCalls, 1);
    assert.equal(harness.forkCalls.length, 1);
    const [entryPath, args, forkOptions] = harness.forkCalls[0];
    assert.equal(entryPath, join(projectRoot, "apps/electron/anime/backend.cjs"));
    assert.deepEqual(args, []);
    assert.equal(forkOptions.cwd, installDir);
    assert.equal(forkOptions.serviceName, "逐帧动漫工坊 NestJS");
    assert.equal(forkOptions.env.ANIME_PACKAGED, "1");
    assert.equal(forkOptions.env.ANIME_INSTALL_DIR, installDir);
    assert.equal(forkOptions.env.HTTP_PROXY, "http://127.0.0.1:7890");
    assert.equal(forkOptions.env.NO_PROXY, "localhost,127.0.0.1");
    assert.equal(harness.windows.length, 0, "未收到 ready 前不应创建窗口");

    harness.child.emit("message", { type: "ready", port: 41234 });
    await flushAsync();
    assert.equal(harness.windows.length, 1);
    const window = harness.windows[0];
    assert.equal(window.options.title, "逐帧动漫工坊");
    assert.equal(window.options.width, 1440);
    assert.equal(window.options.height, 960);
    assert.equal(window.options.show, false);
    assert.deepEqual(window.options.webPreferences, { nodeIntegration: false, contextIsolation: true, sandbox: true });
    assert.deepEqual(window.loaded, ["http://127.0.0.1:41234"]);
    assert.equal(window.shown, true);
    assert.deepEqual(window.webContents.openHandler?.({ url: "https://example.com" }), { action: "deny" });

    const foreignNavigation = { prevented: false, preventDefault() { this.prevented = true; } };
    window.webContents.emit("will-navigate", foreignNavigation, "https://evil.example/phish");
    assert.equal(foreignNavigation.prevented, true, "外部域名导航必须被拦截");
    const otherPortNavigation = { prevented: false, preventDefault() { this.prevented = true; } };
    window.webContents.emit("will-navigate", otherPortNavigation, "http://127.0.0.1:41235/");
    assert.equal(otherPortNavigation.prevented, true, "不同端口不属于同一来源");
    const localNavigation = { prevented: false, preventDefault() { this.prevented = true; } };
    window.webContents.emit("will-navigate", localNavigation, "http://127.0.0.1:41234/projects/abc");
    assert.equal(localNavigation.prevented, false, "同一来源路径导航应放行");

    const quitEvent = { prevented: false, preventDefault() { this.prevented = true; } };
    harness.app.emit("before-quit", quitEvent);
    assert.equal(quitEvent.prevented, true);
    assert.deepEqual(harness.child.posted, [{ type: "shutdown" }]);
    harness.child.emit("exit", 0);
    await flushAsync();
    assert.equal(harness.app.quits, 1);
    assert.equal(harness.dialogs.length, 0, "正常退出不应弹出错误框");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Electron 动漫入口：退出时等待后端关闭，10 秒未退出则强制结束进程", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-electron-quit-kill-"));
  context.mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const exe = join(root, "install", "Anime.exe");
    await mkdir(dirname(exe), { recursive: true });
    const harness = createAnimeMainHarness({ exe, userData: join(root, "user-data") });
    await flushAsync();
    harness.child.emit("message", { type: "ready", port: 42000 });
    await flushAsync();

    const quitEvent = { prevented: false, preventDefault() { this.prevented = true; } };
    harness.app.emit("before-quit", quitEvent);
    assert.equal(quitEvent.prevented, true);
    assert.deepEqual(harness.child.posted, [{ type: "shutdown" }]);
    assert.equal(harness.child.killed, false);
    context.mock.timers.tick(9999);
    assert.equal(harness.child.killed, false, "未到 10 秒不应强杀");
    context.mock.timers.tick(1);
    assert.equal(harness.child.killed, true, "超时后应结束内置服务进程");
    assert.equal(harness.app.quits, 0, "强制结束仍等待 exit 事件再退出应用");
    harness.child.emit("exit", 0);
    await flushAsync();
    assert.equal(harness.app.quits, 1);
  } finally {
    context.mock.timers.reset();
    await rm(root, { recursive: true, force: true });
  }
});

test("Electron 动漫入口：启动错误与子进程异常退出只弹一次错误框，无效端口明确拒绝", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-electron-error-"));
  try {
    const exe = join(root, "install", "Anime.exe");
    await mkdir(dirname(exe), { recursive: true });
    // 模拟窗口列表非空时启动失败与异常退出同时触发，错误框只能展示一次。
    const harness = createAnimeMainHarness({ exe, userData: join(root, "user-data"), getAllWindows: () => [{ id: "existing" }] });
    await flushAsync();
    harness.child.emit("message", { type: "error", message: "启动配置无效" });
    await flushAsync();
    assert.deepEqual(harness.dialogs, [{ title: "无法启动逐帧动漫工坊", message: "启动配置无效" }]);
    assert.equal(harness.app.quits, 1);
    harness.child.emit("exit", 7);
    await flushAsync();
    assert.equal(harness.dialogs.length, 1, "后续异常退出不应重复弹窗");

    const invalid = createAnimeMainHarness({ exe, userData: join(root, "user-data-2") });
    await flushAsync();
    invalid.child.emit("message", { type: "ready", port: 0 });
    await flushAsync();
    assert.deepEqual(invalid.dialogs, [{ title: "无法启动逐帧动漫工坊", message: "内置 NestJS 返回了无效地址" }]);
    assert.equal(invalid.app.quits, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Electron 动漫入口：30 秒未收到就绪消息判定启动超时", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-electron-timeout-"));
  context.mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const exe = join(root, "install", "Anime.exe");
    await mkdir(dirname(exe), { recursive: true });
    const harness = createAnimeMainHarness({ exe, userData: join(root, "user-data") });
    await flushAsync();
    assert.equal(harness.forkCalls.length, 1);
    context.mock.timers.tick(29999);
    await flushAsync();
    assert.equal(harness.dialogs.length, 0);
    context.mock.timers.tick(1);
    await flushAsync(8);
    assert.deepEqual(harness.dialogs, [{ title: "无法启动逐帧动漫工坊", message: "内置 NestJS 启动超时" }]);
    assert.equal(harness.app.quits, 1);
  } finally {
    context.mock.timers.reset();
    await rm(root, { recursive: true, force: true });
  }
});

test("Electron 内置后端：port=0 回传实际监听端口、shutdown 释放服务并退出，启动失败回传错误", async () => {
  const backendPath = join(projectRoot, "apps/electron/anime/backend.cjs");
  const resources = await mkdtemp(join(tmpdir(), "anime-electron-backend-"));
  const savedResources = (process as any).resourcesPath;
  const hadParentPort = Object.prototype.hasOwnProperty.call(process, "parentPort");
  const savedParentPort = (process as any).parentPort;
  const savedExit = process.exit;
  const savedExitCode = process.exitCode;
  const nestMainPath = join(resources, "nest-backend", "dist", "main.js");
  try {
    (process as any).resourcesPath = resources;
    let captured: any;
    let closed = 0;
    const parentPort = Object.assign(new EventEmitter(), { posted: [] as unknown[], postMessage(message: unknown) { this.posted.push(message); } });
    (process as any).parentPort = parentPort;
    let exitCalls: number[] = [];
    (process as any).exit = (code?: number) => { exitCalls.push(code ?? 0); };

    const originalLoad = NodeModule._load;
    NodeModule._load = function (request: string, parent: any, isMain: boolean) {
      if (resolve(request) === resolve(nestMainPath)) {
        return {
          bootstrap: async (options: any) => {
            captured = options;
            return {
              close: async () => { closed++; },
              getHttpServer: () => ({ address: () => ({ port: 43210 }) }),
            };
          },
        };
      }
      return originalLoad.apply(this, arguments as any);
    };
    try { delete require.cache[backendPath]; require(backendPath); } finally {
      NodeModule._load = originalLoad;
      delete require.cache[backendPath];
    }
    await flushAsync(8);
    assert.deepEqual(captured, { frontendRoot: join(resources, "anime-frontend"), port: 0 });
    assert.deepEqual(parentPort.posted, [{ type: "ready", port: 43210 }]);

    parentPort.emit("message", { data: { type: "shutdown" } });
    await flushAsync(8);
    assert.equal(closed, 1);
    assert.deepEqual(exitCalls, [0]);

    // 启动抛错时把错误消息回传主进程并设置非零退出码。
    const failedPort = Object.assign(new EventEmitter(), { posted: [] as unknown[], postMessage(message: unknown) { this.posted.push(message); } });
    (process as any).parentPort = failedPort;
    process.exitCode = undefined;
    exitCalls = [];
    NodeModule._load = function (request: string, parent: any, isMain: boolean) {
      if (resolve(request) === resolve(nestMainPath)) {
        return { bootstrap: async () => { throw new Error("内置服务启动失败"); } };
      }
      return originalLoad.apply(this, arguments as any);
    };
    try { delete require.cache[backendPath]; require(backendPath); } finally {
      NodeModule._load = originalLoad;
      delete require.cache[backendPath];
    }
    await flushAsync(8);
    assert.deepEqual(failedPort.posted, [{ type: "error", message: "内置服务启动失败" }]);
    assert.equal(process.exitCode, 1);
  } finally {
    if (savedResources === undefined) delete (process as any).resourcesPath;
    else (process as any).resourcesPath = savedResources;
    if (hadParentPort) (process as any).parentPort = savedParentPort;
    else delete (process as any).parentPort;
    process.exit = savedExit;
    process.exitCode = savedExitCode;
    await rm(resources, { recursive: true, force: true });
  }
});

// ============================================================================
// 3. Windows 系统代理：注册表读取与代理 URL 解析分支
// ============================================================================
const proxyModulePath = join(projectRoot, "apps/electron/anime/proxy-environment.cjs");
type ProxyModule = { createProxyEnvironment: (platform?: string, environment?: Record<string, string>, readProxy?: () => string) => Record<string, string> };

function loadProxyWithExec(execImpl: (...args: any[]) => string): ProxyModule {
  const originalLoad = NodeModule._load;
  delete require.cache[proxyModulePath];
  NodeModule._load = function (request: string, parent: any, isMain: boolean) {
    if (request === "node:child_process" && parent?.filename && resolve(parent.filename) === resolve(proxyModulePath)) {
      return { execFileSync: execImpl };
    }
    return originalLoad.apply(this, arguments as any);
  };
  try {
    return require(proxyModulePath) as ProxyModule;
  } finally {
    NodeModule._load = originalLoad;
    delete require.cache[proxyModulePath];
  }
}

test("Windows 代理注册表读取：仅 ProxyEnable=0x1 时读取 ProxyServer，输出格式与异常均安全回退", () => {
  const internetSettingsKey = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";
  const calls: Array<{ file: string; args: string[]; options: any }> = [];
  const responses: Record<string, string> = {};
  let shouldThrow = false;
  const proxy = loadProxyWithExec((file, args, options) => {
    calls.push({ file, args, options });
    if (shouldThrow) throw new Error("注册表不可读");
    return responses[args[3]] ?? "";
  });

  // ProxyEnable=0x1 时按当前用户手动代理读取 ProxyServer，并保留 REG_SZ 行解析。
  responses.ProxyEnable = "\r\n    ProxyEnable    REG_DWORD    0x1\r\n";
  responses.ProxyServer = "\r\n    ProxyServer    REG_SZ    127.0.0.1:7890  \r\n";
  let environment = proxy.createProxyEnvironment("win32", {});
  assert.equal(environment.HTTP_PROXY, "http://127.0.0.1:7890/");
  assert.equal(environment.HTTPS_PROXY, "http://127.0.0.1:7890/");
  assert.equal(environment.NODE_USE_ENV_PROXY, "1");
  assert.deepEqual(calls.map(call => call.args[3]), ["ProxyEnable", "ProxyServer"]);
  assert.equal(calls[0].file, "reg.exe");
  assert.deepEqual(calls[0].args, ["query", internetSettingsKey, "/v", "ProxyEnable"]);
  assert.equal(calls[0].options.encoding, "utf8");
  assert.equal(calls[0].options.windowsHide, true);

  // ProxyEnable=0x0 或非 1 值均表示未开启手动代理，不再读取 ProxyServer。
  for (const value of ["    ProxyEnable    REG_DWORD    0x0\r\n", "    ProxyEnable    REG_DWORD    0x2\r\n", ""]) {
    calls.length = 0;
    responses.ProxyEnable = value;
    environment = proxy.createProxyEnvironment("win32", {});
    assert.deepEqual(environment, {});
    assert.deepEqual(calls.map(call => call.args[3]), ["ProxyEnable"]);
  }

  // reg.exe 抛错视为未配置代理，不影响启动。
  calls.length = 0;
  shouldThrow = true;
  assert.deepEqual(proxy.createProxyEnvironment("win32", {}), {});
  assert.equal(calls.length, 1);
  shouldThrow = false;

  // ProxyEnable 开启但 ProxyServer 缺失/为空时不注入代理环境。
  calls.length = 0;
  responses.ProxyEnable = "    ProxyEnable    REG_DWORD    0x1\r\n";
  responses.ProxyServer = "";
  assert.deepEqual(proxy.createProxyEnvironment("win32", {}), {});
  assert.deepEqual(calls.map(call => call.args[3]), ["ProxyEnable", "ProxyServer"]);
});

test("代理地址解析：仅单协议映射、协议前缀、非法地址与已有环境变量大小写合并", () => {
  delete require.cache[proxyModulePath];
  const proxy = require(proxyModulePath) as ProxyModule;
  try {
    // 仅 http= 映射时只补充 HTTP_PROXY，不凭空生成 HTTPS_PROXY。
    let result = proxy.createProxyEnvironment("win32", {}, () => "http=10.0.0.1:8080");
    assert.equal(result.HTTP_PROXY, "http://10.0.0.1:8080/");
    assert.equal(result.HTTPS_PROXY, undefined);
    assert.equal(result.NODE_USE_ENV_PROXY, "1");
    assert.equal(result.NO_PROXY, "localhost,127.0.0.1,::1");

    result = proxy.createProxyEnvironment("win32", {}, () => "https=10.0.0.2:8443");
    assert.equal(result.HTTP_PROXY, undefined);
    assert.equal(result.HTTPS_PROXY, "http://10.0.0.2:8443/");

    // 协议键大小写不敏感，值允许自带协议头并规范化 URL。
    result = proxy.createProxyEnvironment("win32", {}, () => "HTTP=HTTP://proxy.example:3128;HTTPS=https://secure.example:443");
    assert.equal(result.HTTP_PROXY, "http://proxy.example:3128/");
    assert.equal(result.HTTPS_PROXY, "https://secure.example/");

    // 单地址自带 https:// 前缀时按实际协议保留给两种代理变量。
    result = proxy.createProxyEnvironment("win32", {}, () => "https://single.example:8443");
    assert.equal(result.HTTP_PROXY, "https://single.example:8443/");
    assert.equal(result.HTTPS_PROXY, "https://single.example:8443/");

    // 仅 http= 映射且 https= 为空时只设置 HTTP_PROXY。
    result = proxy.createProxyEnvironment("win32", {}, () => "http=10.0.0.3:8080;https=");
    assert.equal(result.HTTP_PROXY, "http://10.0.0.3:8080/");
    assert.equal(result.HTTPS_PROXY, undefined);

    // 非法协议、畸形地址、多段无协议键均被忽略，不开启代理。
    for (const invalid of ["http=ftp://bad.example:21", "http=::::bad", "http=", "10.0.0.1:8080;10.0.0.2:8080", "PROXY 10.0.0.1:8080"]) {
      result = proxy.createProxyEnvironment("win32", {}, () => invalid);
      assert.deepEqual(result, {}, `非法代理配置 ${invalid} 不应注入环境变量`);
    }

    // 已有 http_proxy / HTTPS_PROXY / NO_PROXY / no_proxy 时保留原值，补齐缺失协议并合并去重旁路。
    const environment = {
      PATH: "keep",
      http_proxy: "http://lower-http:8080",
      HTTPS_PROXY: "http://upper-https:8443",
      NO_PROXY: "localhost,.internal",
      no_proxy: " .corp , internal ",
    };
    result = proxy.createProxyEnvironment("win32", environment, () => "http=10.0.0.9:8080;https=10.0.0.8:8443");
    assert.equal(result.PATH, "keep");
    assert.equal(result.http_proxy, "http://lower-http:8080");
    assert.equal(result.HTTP_PROXY, undefined, "已有小写 http_proxy 不应重复写入大写变量");
    assert.equal(result.HTTPS_PROXY, "http://upper-https:8443");
    assert.equal(result.https_proxy, undefined, "已有大写 HTTPS_PROXY 不应重复写入小写变量");
    assert.equal(result.NODE_USE_ENV_PROXY, "1");
    assert.equal(result.NO_PROXY, "localhost,.internal,.corp,internal,127.0.0.1,::1");
    assert.equal(result.no_proxy, result.NO_PROXY);
  } finally {
    delete require.cache[proxyModulePath];
  }
});

// ============================================================================
// 4. Deflate 备份与 ZIP 安全限制
// ============================================================================
function crc32(bytes: Buffer) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(entries: Array<{
  name: string; bytes?: Buffer; method?: number; rawData?: Buffer; crc?: number;
  compressedSize?: number; uncompressedSize?: number; localOffset?: number;
}>, options: { count?: number; directoryOffset?: number; directorySize?: number } = {}) {
  const chunks: Buffer[] = [];
  const centralChunks: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const content = entry.bytes ?? Buffer.alloc(0);
    const method = entry.method ?? 0;
    const compressed = entry.rawData ?? (method === 0 ? content : method === 8 ? deflateRawSync(content) : content);
    const crc = entry.crc ?? crc32(content);
    const compressedSize = entry.compressedSize ?? compressed.length;
    const uncompressedSize = entry.uncompressedSize ?? content.length;
    const actualLocalOffset = offset;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressedSize, 18);
    local.writeUInt32LE(uncompressedSize, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, name, compressed);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressedSize, 20);
    central.writeUInt32LE(uncompressedSize, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt32LE(entry.localOffset ?? actualLocalOffset, 42);
    centralChunks.push(central, name);
    offset += local.length + name.length + compressed.length;
  }
  const directory = Buffer.concat(centralChunks);
  const actualDirectoryOffset = offset;
  const directoryOffset = options.directoryOffset ?? actualDirectoryOffset;
  const directorySize = options.directorySize ?? directory.length;
  const count = options.count ?? entries.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(directoryOffset, 16);
  end.writeUInt16LE(0, 20);
  return { bytes: Buffer.concat([...chunks, directory, end]), actualDirectoryOffset };
}

test("备份导入支持 Deflate 压缩条目并还原原始字节", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-zip-deflate-"));
  try {
    const service = new AnimeService(root);
    const manifestBytes = Buffer.from(JSON.stringify(makeManifest(1)));
    const frameBytes = fakePngForSize("1024x1024", "D");
    const { bytes } = buildZip([
      { name: "project.json", bytes: manifestBytes, method: 8 },
      { name: "frames/frame-0001.png", bytes: frameBytes, method: 8 },
      { name: "frames/", bytes: Buffer.alloc(0), method: 0 },
    ]);
    const zipPath = join(root, "deflate-backup.zip");
    await writeFile(zipPath, bytes);
    const imported = await service.importBackup({ path: zipPath });
    assert.equal(imported.status, "complete");
    assert.equal(imported.completedFrames, 1);
    assert.deepEqual(await readFile(join(root, imported.id, "frames", "frame-0001.png")), frameBytes);
    assert.equal(await exists(zipPath), false);
    assert.deepEqual((await readdir(root)).filter(name => name.startsWith(".import-")), []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("ZIP 安全限制与损坏样本均返回 400：条目上限、ZIP64、目录越界、本地头、压缩方式与 CRC", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-zip-reject-"));
  try {
    const service = new AnimeService(root);
    const manifest = Buffer.from(JSON.stringify(makeManifest(1)));
    const frame = fakePngForSize("1024x1024", "R");
    const validEntries = [
      { name: "project.json", bytes: manifest },
      { name: "frames/frame-0001.png", bytes: frame },
    ];
    const assertRejected = async (bytes: Buffer, pattern: RegExp, label: string) => {
      const zipPath = join(root, `case-${randomUUID()}.zip`);
      await writeFile(zipPath, bytes);
      await expectHttp(service.importBackup({ path: zipPath }), 400, pattern);
      assert.equal(await exists(zipPath), false, `${label} 被拒绝后应清理上传临时文件`);
      assert.deepEqual((await readdir(root)).filter(name => name.startsWith(".import-")), [], `${label} 不应残留导入目录`);
    };

    // 中央目录条目数超过 20000。
    await assertRejected(buildZip(validEntries, { count: 20001 }).bytes, /条目超过 20000 个/, "条目超限");

    // ZIP64 标记：目录偏移为 0xffffffff，或单个条目压缩大小为 0xffffffff。
    await assertRejected(buildZip(validEntries, { directoryOffset: 0xffffffff }).bytes, /ZIP64/, "ZIP64 目录");
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, compressedSize: 0xffffffff },
    ]).bytes, /ZIP64/, "ZIP64 条目");

    // 中央目录越界。
    await assertRejected(buildZip(validEntries, { directoryOffset: 0x00ffffff }).bytes, /目录不完整/, "目录越界");

    // 中央目录签名损坏。
    const corruptDirectory = buildZip(validEntries);
    corruptDirectory.bytes[corruptDirectory.actualDirectoryOffset] ^= 0xff;
    await assertRejected(corruptDirectory.bytes, /目录已损坏/, "目录损坏");

    // 中央目录指向的本地头不存在。
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, localOffset: 3 },
    ]).bytes, /内容已损坏/, "本地头缺失");

    // 本地数据区超出实际文件长度（读取中央目录流式边界检查）。
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, compressedSize: manifest.length + 100000 },
    ]).bytes, /内容不完整/, "数据不完整");

    // 不支持的压缩方式。
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, method: 12, rawData: manifest },
    ]).bytes, /不支持的压缩方式（12）/, "未知压缩方式");

    // Deflate 数据损坏。
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, method: 8, rawData: Buffer.from("not-deflate-data") },
    ]).bytes, /压缩数据已损坏/, "Deflate 损坏");

    // Deflate 可解压但 CRC 与内容不匹配。
    const badCrc = (crc32(manifest) ^ 0xffffffff) >>> 0;
    await assertRejected(buildZip([
      { name: "project.json", bytes: manifest, method: 8, crc: badCrc },
    ]).bytes, /校验失败/, "CRC 不匹配");

    // 解压后总体积超限在读取归档时即被拦截（使用较小上限直接验证）。
    const smallZip = buildZip([{ name: "project.json", bytes: manifest, method: 8 }]).bytes;
    assert.throws(() => readFrameArchive(smallZip, { maxTotal: 8 }), /解压后体积超过限制/);

    assert.deepEqual(await service.list(), []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 5. 上下文快照异常、运行中锁定、重新关联清理与保存失败回滚
// ============================================================================
test("上下文快照：上文末帧缺失、PNG 损坏/尺寸不符返回 400，上文运行中返回 409", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-snapshot-"));
  const savedEnv = snapshotEnv();
  let service: AnimeService | undefined;
  try {
    process.env.ANIME_RETRY_DELAY_MS = "5";
    const source = await seedProject(root, ["R"], {
      frameRenderer: "html",
      html: () => "<!doctype html><html><head></head><body>source-html</body></html>",
    });
    const firstService = new AnimeService(root);
    const target = await firstService.importStoryboard(makeManifest(1));
    service = new AnimeService(root);

    const sourceFrame = join(root, source.id, "frames", "frame-0001.png");
    await rm(sourceFrame);
    await expectHttp(service.updateContext(target.id, { projectId: source.id, instruction: "缺失末帧" }), 400, /上文末帧文件缺失/);
    assert.equal(await exists(join(root, target.id, "context.png")), false);
    assert.equal(await exists(join(root, target.id, `context-${source.id}.html`)), false);

    await writeFile(sourceFrame, Buffer.from("not-a-png"));
    await expectHttp(service.updateContext(target.id, { projectId: source.id, instruction: "损坏末帧" }), 400, /损坏或尺寸无效/);

    await writeFile(sourceFrame, fakePngForSize("64x64", "S"));
    await expectHttp(service.updateContext(target.id, { projectId: source.id, instruction: "尺寸不符" }), 400, /损坏或尺寸无效/);

    // 恢复有效末帧后可正常关联。
    await writeFile(sourceFrame, fakePngForSize("1024x1024", "S"));
    const linked = await service.updateContext(target.id, { projectId: source.id, instruction: "有效末帧" });
    assert.equal(linked.context?.projectId, source.id);
    assert.equal(linked.context?.htmlReference, true);
    assert.deepEqual(await readFile(join(root, target.id, "context.png")), fakePngForSize("1024x1024", "S"));
    // 解除关联后用全新连线验证“上文运行中”分支，避免同一上文只更新要求时跳过抓取。
    await service.clearContext(target.id);

    // 上文正在重绘（请求阻塞）时拒绝关联，暂停后可释放锁。
    await service.updateProject(source.id, { title: "运行中上文" });
    const sourceStored = (service as unknown as { projects: Map<string, AnimeProject> }).projects.get(source.id)!;
    Object.assign(sourceStored, { imageModel: "image-model", imageBaseUrl: "https://provider.example/v1", imageApi: "images" });
    let markStarted!: () => void;
    const started = new Promise<void>(resolveStarted => { markStarted = resolveStarted; });
    const rendererModule: any = require("./anime-html-renderer");
    const rendererMock: any = context.mock.method(rendererModule, "startHtmlFrameRenderer", async () => ({
      render: async () => ({ bytes: fakePngForSize("1024x1024"), html: "<html></html>" }),
      close: async () => undefined,
    }));
    const fetchMock = context.mock.method(globalThis, "fetch", (_url: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      markStarted();
      const signal = init?.signal;
      if (signal) {
        if (signal.aborted) reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        else signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })), { once: true });
      }
    }));
    try {
      await service.regenerate(source.id, 1, { apiKey: "image-key", baseUrl: "https://provider.example/v1", model: "image-model", prompt: "重绘中" });
      await Promise.race([started, sleep(5000).then(() => { throw new Error("等待阻塞的重绘请求超时"); })]);
      await expectHttp(service.updateContext(target.id, { projectId: source.id, instruction: "运行中关联" }), 409, /上文正在处理中/);
      const paused = await service.pause(source.id);
      assert.equal(paused.status, "paused");
    } finally {
      fetchMock.mock.restore();
      rendererMock.mock.restore();
    }
  } finally {
    if (service) {
      for (const project of await service.list().catch(() => [])) {
        await service.pause(project.id).catch(() => undefined);
      }
    }
    restoreEnv(savedEnv);
    await rm(root, { recursive: true, force: true });
  }
});

test("上下文重新关联：替换 context.png、清理旧 HTML，保存失败回滚旧快照，解除上下文清理全部快照", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-reconnect-"));
  try {
    const pngA = fakePngForSize("1024x1024", "A");
    const pngB = fakePngForSize("1024x1024", "B");
    const htmlA = "<!doctype html><html><head></head><body>A-html</body></html>";
    const htmlB = "<!doctype html><html><head></head><body>B-html</body></html>";
    const sourceA = await seedProject(root, ["A"], { frameRenderer: "html", png: pngA, html: () => htmlA, extra: { title: "上文A" } });
    const sourceB = await seedProject(root, ["B"], { frameRenderer: "html", png: pngB, html: () => htmlB, extra: { title: "上文B" } });
    const seedService = new AnimeService(root);
    const target = await seedService.importStoryboard(makeManifest(1, { frameRenderer: "html" }));
    const service = new AnimeService(root);
    const targetDir = join(root, target.id);

    // 初次关联 A：写入 context.png 与 context-<A>.html。
    const linkedA = await service.updateContext(target.id, { projectId: sourceA.id, instruction: "先接 A" });
    assert.equal(linkedA.context?.projectId, sourceA.id);
    assert.equal(linkedA.context?.htmlReference, true);
    assert.equal(linkedA.context?.threeHtmlReference, undefined);
    assert.deepEqual(await readFile(join(targetDir, "context.png")), pngA);
    assert.equal(await readFile(join(targetDir, `context-${sourceA.id}.html`), "utf8"), htmlA);

    // 同一上文只修改要求：不覆盖现有快照文件。
    const updatedInstruction = await service.updateContext(target.id, { projectId: sourceA.id, instruction: "只改要求" });
    assert.equal(updatedInstruction.context?.instruction, "只改要求");
    assert.deepEqual(await readFile(join(targetDir, "context.png")), pngA);

    // 更换上文到 B：替换 context.png、写入 B 的 HTML、删除旧 A 的 HTML。
    const linkedB = await service.updateContext(target.id, { projectId: sourceB.id, instruction: "切换到 B" });
    assert.equal(linkedB.context?.projectId, sourceB.id);
    assert.equal(linkedB.context?.instruction, "切换到 B");
    assert.deepEqual(await readFile(join(targetDir, "context.png")), pngB);
    assert.equal(await readFile(join(targetDir, `context-${sourceB.id}.html`), "utf8"), htmlB);
    assert.equal(await exists(join(targetDir, `context-${sourceA.id}.html`)), false);
    assert.equal(await exists(join(targetDir, "context.png.tmp")), false);

    // 保存 project.json 失败：恢复旧 context.png、删除新 HTML、保留旧 HTML 与内存连线。
    const projectBefore = await readFile(join(targetDir, "project.json"), "utf8");
    const originalWrite = fileSystem.writeFile;
    const writeMock = context.mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (String(args[0]).endsWith("project.json.tmp")) throw new Error("模拟保存失败");
      return originalWrite(...args);
    });
    try {
      await assert.rejects(service.updateContext(target.id, { projectId: sourceA.id, instruction: "失败回滚" }), /模拟保存失败/);
    } finally {
      writeMock.mock.restore();
    }
    const afterFailure = await service.get(target.id);
    assert.equal(afterFailure.context?.projectId, sourceB.id);
    assert.equal(afterFailure.context?.instruction, "切换到 B");
    assert.deepEqual(await readFile(join(targetDir, "context.png")), pngB);
    assert.equal(await readFile(join(targetDir, `context-${sourceB.id}.html`), "utf8"), htmlB);
    assert.equal(await exists(join(targetDir, `context-${sourceA.id}.html`)), false);
    assert.equal(await exists(join(targetDir, "context.png.tmp")), false);
    assert.equal(await readFile(join(targetDir, "project.json"), "utf8"), projectBefore);

    // 重新关联到 A 后再解除上下文：context.png 与 HTML 快照一并清理。
    await service.updateContext(target.id, { projectId: sourceA.id, instruction: "回到 A" });
    assert.equal(await exists(join(targetDir, `context-${sourceA.id}.html`)), true);
    assert.equal(await exists(join(targetDir, `context-${sourceB.id}.html`)), false);
    const cleared = await service.clearContext(target.id);
    assert.equal(cleared.context, undefined);
    assert.equal(await exists(join(targetDir, "context.png")), false);
    assert.equal(await exists(join(targetDir, `context-${sourceA.id}.html`)), false);
    const diskProject = JSON.parse(await readFile(join(targetDir, "project.json"), "utf8")) as AnimeProject;
    assert.equal(diskProject.context, undefined);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 6. Three.js 与 HTML 上下文快照在归档、备份、导入与复制中的链路
// ============================================================================
async function seedThreeContextScenario(root: string) {
  const sourcePng = fakePngForSize("1024x1024", "3");
  const sourceHtml = `<!doctype html><html><head></head><body><script id="anime-three-scene">function createScene(THREE){ return {} }</script></body></html>`;
  const source = await seedProject(root, ["3"], {
    frameRenderer: "three", png: sourcePng, html: () => sourceHtml,
    extra: { title: "Three 上文" },
  });
  const target = await seedProject(root, ["T"], {
    frameRenderer: "three", png: fakePngForSize("1024x1024", "T"),
    html: () => `<!doctype html><html><head></head><body>target-three-frame</body></html>`,
  });
  // 用服务建立真正的上下文关联，然后回到磁盘准备目标片段已完成原画。
  const targetDraft = await new AnimeService(root).importStoryboard(makeManifest(1, { frameRenderer: "three" }));
  await new AnimeService(root).updateContext(targetDraft.id, { projectId: source.id, instruction: "延续 Three 上文" });
  const related = await new AnimeService(root).get(targetDraft.id);
  const framePng = fakePngForSize("1024x1024", "F");
  const frameHtml = `<!doctype html><html><head></head><body>three-target-frame</body></html>`;
  await writeFile(join(root, related.id, "frames", "frame-0001.png"), framePng);
  await writeFile(join(root, related.id, "frames", "frame-0001.html"), frameHtml);
  const runtimePlaceholder = Buffer.from("// frames three runtime placeholder\n", "utf8");
  await writeFile(join(root, related.id, "frames", "three-runtime.js"), runtimePlaceholder);
  await completeProjectOnDisk(root, related, [framePng], [frameHtml], { directHtml: undefined as any });
  // target 种子只用于占位，不参与后续断言，清理其目录避免干扰列表。
  await rm(join(root, target.id), { recursive: true, force: true });
  return { source, sourcePng, sourceHtml, targetId: related.id, framePng, frameHtml, runtimePlaceholder };
}

test("Three.js 与 HTML 上下文快照进入原图 ZIP，复制保留快照与 Three.js 标记", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-archive-"));
  try {
    const scenario = await seedThreeContextScenario(root);
    const htmlSourcePng = fakePngForSize("1024x1024", "H");
    const htmlSourceHtml = "<!doctype html><html><head></head><body>html-source-frame</body></html>";
    const htmlSource = await seedProject(root, ["H"], {
      frameRenderer: "html", png: htmlSourcePng, html: () => htmlSourceHtml, extra: { title: "HTML 上文" },
    });
    const htmlTargetDraft = await new AnimeService(root).importStoryboard(makeManifest(1, { frameRenderer: "html" }));
    await new AnimeService(root).updateContext(htmlTargetDraft.id, { projectId: htmlSource.id, instruction: "延续 HTML 上文" });
    const htmlRelated = await new AnimeService(root).get(htmlTargetDraft.id);
    const htmlFramePng = fakePngForSize("1024x1024", "h");
    const htmlFrame = "<!doctype html><html><head></head><body>html-target-frame</body></html>";
    await completeProjectOnDisk(root, htmlRelated, [htmlFramePng], [htmlFrame]);

    const service = new AnimeService(root);
    const threeTarget = await service.get(scenario.targetId);
    assert.equal(threeTarget.context?.projectId, scenario.source.id);
    assert.equal(threeTarget.context?.htmlReference, true);
    assert.equal(threeTarget.context?.threeHtmlReference, true);

    // Three.js 目标片段：原图包含 context.png/context.html、根运行库与帧运行库。
    const threeArchivePath = await service.archive(threeTarget.id);
    const threeEntries = readFrameArchive(await readFile(threeArchivePath));
    for (const name of ["storyboard.json", "context.png", "context.html", "three-runtime.js", "frames/three-runtime.js", "frames/frame-0001.png", "frames/frame-0001.html"]) {
      assert.ok(threeEntries.has(name), `Three.js 原图 ZIP 缺少 ${name}，实际：${[...threeEntries.keys()].sort().join(",")}`);
    }
    assert.deepEqual(threeEntries.get("context.png"), scenario.sourcePng);
    assert.equal(threeEntries.get("context.html")!.toString("utf8"), scenario.sourceHtml);
    assert.deepEqual(threeEntries.get("frames/three-runtime.js"), scenario.runtimePlaceholder);
    assert.deepEqual(threeEntries.get("three-runtime.js"), await readFile(join(root, threeTarget.id, "three-runtime.js")));
    assert.ok(threeEntries.get("three-runtime.js")!.length > 1024, "根 three-runtime.js 应由本机 three 包生成");
    const threeManifest = JSON.parse(threeEntries.get("storyboard.json")!.toString("utf8"));
    assert.equal(threeManifest.context.threeHtmlReference, true);
    assert.equal(threeManifest.frameRenderer, "three");

    // 复制片段保留上下文快照与 Three.js 标记，不继承已生成帧。
    const copy = await service.duplicate(threeTarget.id);
    assert.equal(copy.frameRenderer, "three");
    assert.equal(copy.context?.threeHtmlReference, true);
    assert.equal(copy.context?.htmlReference, true);
    assert.equal(copy.context?.projectId, scenario.source.id);
    assert.equal(copy.completedFrames, 0);
    assert.deepEqual(await readFile(join(root, copy.id, "context.png")), scenario.sourcePng);
    assert.equal(await readFile(join(root, copy.id, `context-${scenario.source.id}.html`), "utf8"), scenario.sourceHtml);

    // HTML 目标片段：原图 ZIP 包含 context.html，但不额外加入 Three.js 运行库。
    const htmlArchivePath = await service.archive(htmlRelated.id);
    const htmlEntries = readFrameArchive(await readFile(htmlArchivePath));
    for (const name of ["storyboard.json", "context.png", "context.html", "frames/frame-0001.png", "frames/frame-0001.html"]) {
      assert.ok(htmlEntries.has(name), `HTML 原图 ZIP 缺少 ${name}，实际：${[...htmlEntries.keys()].sort().join(",")}`);
    }
    assert.equal(htmlEntries.get("context.html")!.toString("utf8"), htmlSourceHtml);
    assert.deepEqual(htmlEntries.get("context.png"), htmlSourcePng);
    assert.equal(htmlEntries.has("three-runtime.js"), false);
    assert.equal(htmlEntries.has("frames/three-runtime.js"), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Three.js 项目备份应保留 three-runtime.js 且导入后仍可归档", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-backup-three-"));
  try {
    const scenario = await seedThreeContextScenario(root);
    const service = new AnimeService(root);
    const backupPath = await service.backup(scenario.targetId);
    const entries = readFrameArchive(await readFile(backupPath));
    const problems: string[] = [];
    if (!entries.has("frames/three-runtime.js")) problems.push(`备份缺少 frames/three-runtime.js，实际条目：${[...entries.keys()].sort().join(",")}`);
    if (!entries.has("three-runtime.js")) problems.push(`备份缺少根 three-runtime.js（上下文快照依赖），实际条目：${[...entries.keys()].sort().join(",")}`);
    if (entries.has("context.png")) {
      if (!entries.get("context.png")!.equals(scenario.sourcePng)) problems.push("备份 context.png 字节与上文末帧不一致");
    } else problems.push("备份缺少 context.png");
    const contextEntry = entries.get(`context-${scenario.source.id}.html`);
    if (!contextEntry || contextEntry.toString("utf8") !== scenario.sourceHtml) problems.push("备份缺少或改写了 context HTML 快照");

    const importPath = join(root, `restore-three-${randomUUID()}.zip`);
    await writeFile(importPath, await readFile(backupPath));
    const imported = await service.importBackup({ path: importPath });
    if (imported.frameRenderer !== "three") problems.push(`导入后 frameRenderer 应为 three，实际 ${imported.frameRenderer}`);
    if (imported.context?.threeHtmlReference !== true) problems.push("导入后上下文 threeHtmlReference 标记丢失");
    if (!await exists(join(root, imported.id, "frames", "three-runtime.js"))) problems.push("导入后缺少 frames/three-runtime.js");
    if (!await exists(join(root, imported.id, "three-runtime.js"))) problems.push("导入后缺少根 three-runtime.js");
    try {
      const archivePath = await service.archive(imported.id);
      const archived = readFrameArchive(await readFile(archivePath));
      if (!archived.has("frames/three-runtime.js")) problems.push("导入后归档缺少 frames/three-runtime.js");
      if (!archived.has("three-runtime.js")) problems.push("导入后归档缺少根 three-runtime.js");
    } catch (error) {
      problems.push(`导入后调用 archive 失败：${error instanceof Error ? error.message : String(error)}`);
    }
    assert.deepEqual(problems, [], problems.join("；"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 7. 暂停正在导出（手动导出与 directHtml 自动合成）及暂停后重新导出
// ============================================================================
// 模拟 Windows 子进程收到中止信号后需要短暂时间才真正退出的时序：Node 会先触发 AbortError，
// 此时若立即删除正在被 FFmpeg 占用的临时文件会失败。延迟终止用于稳定复现该竞态。
function mockDelayedAbortSpawn(context: TestContext, delayMs = 120) {
  const childProcess: any = require("node:child_process");
  const originalSpawn = childProcess.spawn;
  const spawned: any[] = [];
  const closes = new Set<Promise<void>>();
  const spawnMock: any = context.mock.method(childProcess, "spawn", (command: string, args: string[], options: any = {}) => {
    const { signal, ...rest } = options;
    const child = originalSpawn(command, args, rest);
    spawned.push(child);
    closes.add(new Promise<void>(resolveClose => child.once("close", () => resolveClose())));
    if (signal) {
      const abort = () => {
        child.emit("error", Object.assign(new Error("The operation was aborted"), { name: "AbortError", code: "ABORT_ERR" }));
        const timer = setTimeout(() => {
          if (child.exitCode === null && child.signalCode === null) child.kill();
        }, delayMs);
        child.once("close", () => clearTimeout(timer));
      };
      if (signal.aborted) abort();
      else signal.addEventListener("abort", abort, { once: true });
    }
    return child;
  });
  return {
    waitClosed: async () => {
      await Promise.race([Promise.all([...closes]), sleep(3000)]);
    },
    restore: () => {
      spawnMock.mock.restore();
      for (const child of spawned) {
        if (child.exitCode === null && child.signalCode === null) child.kill();
      }
    },
  };
}

test("暂停手动导出：中止编码、清理 film.part.*、保留原画并可在暂停后重新导出", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-export-pause-manual-"));
  const savedEnv = snapshotEnv();
  try {
    const frameCount = 24;
    const size = "1024x1024";
    const pngBytes = await colorPng("red", size);
    await seedProject(root, frameCount, { fps: 8, size, png: pngBytes, status: "complete" });
    const service = new AnimeService(root);
    const projects = await service.list();
    assert.equal(projects.length, 1);
    const id = projects[0].id;
    const before = await service.get(id);
    assert.equal(before.completedFrames, frameCount);
    assert.equal(before.videoReady, false);

    const spawnMock = mockDelayedAbortSpawn(context);
    let paused: AnimeProject;
    try {
      const started = await service.exportVideo(id, 8, { preset: "slow", crf: 14 });
      assert.equal(started.status, "exporting");
      await waitFor(() => exists(join(root, id, "film.part.mp4")), 15000, "编码临时文件创建");
      paused = await service.pause(id);
      await spawnMock.waitClosed();
    } finally {
      spawnMock.restore();
    }
    assert.equal(paused.status, "paused");
    assert.match(paused.error, /已暂停/);
    assert.equal(paused.completedFrames, frameCount);
    assert.equal(paused.videoReady, false);
    assert.equal(paused.video, undefined);
    const directoryNames = await readdir(join(root, id));
    const problems: string[] = [];
    if (directoryNames.some(name => name.startsWith("film.part."))) {
      problems.push(`暂停后残留临时文件：${directoryNames.filter(name => name.startsWith("film.part.")).join(",")}`);
    }
    if (directoryNames.includes("film.mp4")) problems.push("暂停后不应出现 film.mp4");
    if ((await readdir(join(root, id, "frames"))).filter(name => name.endsWith(".png")).length !== frameCount) problems.push("暂停后原画数量发生变化");
    // 清理缺陷残留后继续验证重新导出链路本身可用。
    for (const name of directoryNames.filter(name => name.startsWith("film.part."))) {
      await rm(join(root, id, name), { force: true });
    }

    // 重新导出应从头编码并正常交付。
    await service.exportVideo(id, 8, { preset: "veryfast", crf: 28 });
    await service.waitForIdle(id);
    const done = await service.get(id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.videoReady, true);
    assert.equal(done.video?.frameCount, frameCount);
    assert.equal(done.video?.fps, 8);
    assert.equal(done.video?.format, "mp4");
    const filmFile = await service.videoFile(id);
    const filmBytes = await readFile(filmFile);
    assert.equal(filmBytes.subarray(4, 8).toString("ascii"), "ftyp", "重新导出的文件应具有 MP4 文件头");
    assert.ok(filmBytes.length > 1024);
    assert.deepEqual(problems, [], problems.join("；"));
  } finally {
    restoreEnv(savedEnv);
    await rm(root, { recursive: true, force: true });
  }
});

test("暂停 directHtml 自动合成：转为 paused 且不残留临时文件，重新 generate 后完成导出", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-export-pause-direct-"));
  const savedEnv = snapshotEnv();
  try {
    const frameCount = 24;
    const size = "1024x1024";
    const pngBytes = await colorPng("blue", size);
    const project = await seedProject(root, frameCount, {
      fps: 8, size, png: pngBytes, directHtml: true, frameRenderer: "html",
      extra: { imageModel: "mock-image", imageBaseUrl: "https://provider.example/v1" },
    });
    const service = new AnimeService(root);
    const credentials = { apiKey: "image-key", baseUrl: "https://provider.example/v1", model: "mock-image" };
    const spawnMock = mockDelayedAbortSpawn(context);
    let paused: AnimeProject;
    try {
      const started = await service.generate(project.id, credentials);
      assert.equal(started.directHtml, true);
      await waitFor(async () => {
        const current = await service.get(project.id);
        return current.status === "exporting" && await exists(join(root, project.id, "film.part.mp4"));
      }, 15000, "directHtml 自动合成临时文件");
      paused = await service.pause(project.id);
      await spawnMock.waitClosed();
    } finally {
      spawnMock.restore();
    }
    assert.equal(paused.status, "paused");
    assert.match(paused.error, /已暂停/);
    assert.equal(paused.directHtml, true);
    assert.equal(paused.completedFrames, frameCount);
    assert.equal(paused.videoReady, false);
    const names = await readdir(join(root, project.id));
    const problems: string[] = [];
    if (names.some(name => name.startsWith("film.part."))) {
      problems.push(`暂停后残留临时文件：${names.filter(name => name.startsWith("film.part.")).join(",")}`);
    }
    if (names.includes("film.mp4")) problems.push("暂停后不应出现 film.mp4");
    for (const name of names.filter(name => name.startsWith("film.part."))) {
      await rm(join(root, project.id, name), { force: true });
    }

    await service.generate(project.id, credentials);
    await service.waitForIdle(project.id);
    const done = await service.get(project.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.videoReady, true);
    assert.equal(done.video?.frameCount, frameCount);
    assert.equal(done.video?.fps, 8);
    const filmBytes = await readFile(await service.videoFile(project.id));
    assert.equal(filmBytes.subarray(4, 8).toString("ascii"), "ftyp");
    assert.deepEqual(problems, [], problems.join("；"));
  } finally {
    restoreEnv(savedEnv);
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 8. 智谱 Responses SSE 异常事件与非 SSE 响应脱敏
// ============================================================================
test("智谱 Responses SSE：非 SSE、无效事件、失败/不完整/错误事件与提前断开均失败并脱敏密钥", async (context: TestContext) => {
  const root = await mkdtemp(join(tmpdir(), "anime-sse-errors-"));
  const savedEnv = snapshotEnv();
  try {
    process.env.ANIME_RETRY_DELAY_MS = "5";
    const apiKey = "sk-secret-sse-key";
    const planner = { apiKey, baseUrl: "https://open.bigmodel.cn/api/v1", model: "glm-5.3", plannerApi: "responses" as const };
    const service = new AnimeService(root);
    const project = await service.importStoryboard(makeManifest(1, { frameRenderer: "html" }));
    // 用假渲染器避免为失败场景启动 Chromium；SSE 解析失败时不会进入 render。
    const rendererModule: any = require("./anime-html-renderer");
    const rendererMock: any = context.mock.method(rendererModule, "startHtmlFrameRenderer", async () => ({
      render: async () => { throw new Error("SSE 失败场景不应进入页面渲染"); },
      close: async () => undefined,
    }));

    type Scenario = { label: string; response: () => Response; expected: RegExp };
    const sse = (text: string, contentType = "text/event-stream") => new Response(text, { status: 200, headers: { "Content-Type": contentType } });
    const scenarios: Scenario[] = [
      {
        label: "非 SSE 响应",
        response: () => new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } }),
        expected: /未返回 SSE 流式响应/,
      },
      {
        label: "无效 JSON 事件",
        response: () => sse("data: {not-json}\n\n"),
        expected: /无效的流式事件/,
      },
      {
        label: "response.failed",
        response: () => sse(`event: response.failed\ndata: ${JSON.stringify({ type: "response.failed", response: { status: "failed", error: { message: `权限失败 ${apiKey}` } } })}\n\n`),
        expected: /未完成生成：权限失败 \[已隐藏\]/,
      },
      {
        label: "response.incomplete",
        response: () => sse(`data: ${JSON.stringify({ type: "response.incomplete", response: { status: "incomplete", incomplete_details: { reason: `长度限制 ${apiKey}` } } })}\n\n`),
        expected: /未完成生成：长度限制 \[已隐藏\]/,
      },
      {
        label: "error 事件",
        response: () => sse(`data: ${JSON.stringify({ type: "error", message: `上游错误 ${apiKey}` })}\n\n`),
        expected: /未完成生成：上游错误 \[已隐藏\]/,
      },
      {
        label: "未发送终态即断开",
        response: () => sse('data: {"type":"response.output_text.delta","delta":"{"}\n\n'),
        expected: /在返回完成事件前断开/,
      },
      {
        label: "response.completed 但状态为 failed",
        response: () => sse(`data: ${JSON.stringify({ type: "response.completed", response: { status: "failed", error: { message: `终态失败 ${apiKey}` } } })}\n\n`),
        expected: /未完成生成：终态失败 \[已隐藏\]/,
      },
    ];

    let current = scenarios[0];
    let fetchCalls = 0;
    const fetchMock = context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
      fetchCalls++;
      assert.equal(String(address), "https://open.bigmodel.cn/api/v1/responses");
      const headers = init?.headers as Record<string, string>;
      assert.equal(headers.Accept, "text/event-stream");
      assert.equal(headers.Authorization, `Bearer ${apiKey}`);
      const body = JSON.parse(String(init?.body));
      assert.equal(body.stream, true);
      return current.response();
    });

    try {
      for (const scenario of scenarios) {
        current = scenario;
        fetchCalls = 0;
        await service.generate(project.id, planner);
        await service.waitForIdle(project.id);
        const result = await service.get(project.id);
        assert.equal(result.status, "failed", `${scenario.label} 应使任务失败`);
        assert.match(result.error, scenario.expected, `${scenario.label} 错误信息应包含具体原因：${result.error}`);
        assert.equal(result.error.includes(apiKey), false, `${scenario.label} 错误信息不得泄漏 API Key`);
        assert.equal(fetchCalls, 1, `${scenario.label} 不应自动重试不可恢复错误`);
        assert.equal(result.completedFrames, 0);
      }
    } finally {
      fetchMock.mock.restore();
      rendererMock.mock.restore();
    }

    const projectJson = await readFile(join(root, project.id, "project.json"), "utf8");
    assert.equal(projectJson.includes(apiKey), false, "任务 JSON 不应写入 API Key");
    const logs = service.listRequestLogs();
    assert.ok(logs.length >= scenarios.length, "失败请求应写入摘要日志");
    for (const log of logs) {
      assert.equal(JSON.stringify(log).includes(apiKey), false, "请求日志不得泄漏 API Key");
    }
    assert.ok(logs.some(log => log.error && log.error.includes("[已隐藏]")), "日志错误摘要应显示脱敏标记");
  } finally {
    restoreEnv(savedEnv);
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 9. 剪辑草稿持久化：重启恢复 exporting、清理 render-* 并跳过损坏/非法目录
// ============================================================================
test("剪辑草稿重启恢复：exporting 转 draft 并提示、删除 render-* 残留、忽略损坏与非 UUID 草稿", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-edit-restart-"));
  try {
    const seedService = new AnimeEditService(new AnimeService(root), new AnimeMediaService(root), root);
    const exporting = await seedService.create({ title: "导出中作品", fps: 24, size: "1024x1024", clips: [] });
    const normal = await seedService.create({ title: "普通草稿", fps: 24, size: "1024x1024", clips: [] });
    const editDir = join(root, "edits", exporting.id);
    const exportRecord = JSON.parse(await readFile(join(editDir, "edit.json"), "utf8"));
    await writeFile(join(editDir, "edit.json"), JSON.stringify({ ...exportRecord, status: "exporting", error: "旧错误", completedClips: 2, revision: 4 }, null, 2));
    await mkdir(join(editDir, "render-old", "nested"), { recursive: true });
    await writeFile(join(editDir, "render-old", "part-0.mp4"), "partial-video");
    await mkdir(join(editDir, "render-second"), { recursive: true });
    await writeFile(join(editDir, "render-second", "part-1.mp4"), "partial-video-2");
    await writeFile(join(editDir, "keep.txt"), "keep-file");

    // 损坏 JSON 草稿。
    const corruptId = randomUUID();
    await mkdir(join(root, "edits", corruptId), { recursive: true });
    await writeFile(join(root, "edits", corruptId, "edit.json"), "{broken-json");
    // 非 UUID 目录。
    await mkdir(join(root, "edits", "not-a-uuid-dir"), { recursive: true });
    await writeFile(join(root, "edits", "not-a-uuid-dir", "edit.json"), JSON.stringify(exportRecord));
    // 目录名与 edit.id 不一致。
    const mismatchId = randomUUID();
    await mkdir(join(root, "edits", mismatchId), { recursive: true });
    await writeFile(join(root, "edits", mismatchId, "edit.json"), JSON.stringify({ ...exportRecord, id: randomUUID() }));

    const restarted = new AnimeEditService(new AnimeService(root), new AnimeMediaService(root), root);
    const list = await restarted.list();
    assert.deepEqual(new Set(list.map(item => item.id)), new Set([exporting.id, normal.id]));
    const restored = await restarted.get(exporting.id);
    assert.equal(restored.status, "draft");
    assert.equal(restored.error, "服务已重启，请重新导出；上次成功文件保留");
    assert.equal(restored.completedClips, 2);
    assert.equal(restored.revision, 4);
    assert.deepEqual(restored.audio, []);
    assert.deepEqual(restored.subtitles, []);
    const normalRestored = await restarted.get(normal.id);
    assert.equal(normalRestored.status, "draft");
    assert.equal(normalRestored.error, "");

    // render-* 目录被清理，普通文件与 edit.json 保留。
    assert.deepEqual((await readdir(editDir)).sort(), ["edit.json", "keep.txt"]);
    // 损坏、非 UUID 与编号不一致的草稿都无法读取，但不阻塞合法草稿。
    await expectHttp(restarted.get(corruptId), 404, /剪辑草稿不存在/);
    await expectHttp(restarted.get("not-a-uuid-dir"), 404, /剪辑草稿不存在/);
    await expectHttp(restarted.get(mismatchId), 404, /剪辑草稿不存在/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ============================================================================
// 10. generate 选择 frameRenderer 与未完成分镜的 HTTP 错误状态
// ============================================================================
async function httpJson(method: string, url: string, body?: unknown) {
  const init: RequestInit = { method };
  if (body !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }
  const response = await fetch(url, init);
  const text = await response.text();
  let json: any;
  try { json = text ? JSON.parse(text) : undefined; } catch { json = undefined; }
  return { response, status: response.status, json, text };
}

test("generate 的 frameRenderer 选择与非法值校验，未完成分镜拒绝映射为 400 而非 500", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-generate-http-"));
  const savedEnv = snapshotEnv();
  const stub = createServer((request, response) => {
    response.writeHead(401, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: { message: "unauthorized for test" } }));
  });
  let app: any;
  try {
    process.env.ANIME_OUTPUT_DIR = join(root, "output");
    process.env.ANIME_SETTINGS_DIR = join(root, "settings");
    process.env.ANIME_RETRY_DELAY_MS = "5";
    // 让生成任务在启动渲染器时立刻失败，避免启动真实浏览器进程。
    process.env.ANIME_BROWSER_PATH = join(root, "missing-chrome.exe");
    await new Promise<void>(resolveListen => stub.listen(0, "127.0.0.1", resolveListen));
    const stubPort = (stub.address() as { port: number }).port;
    const stubBase = `http://127.0.0.1:${stubPort}/v1`;
    const { bootstrap } = await import("../main");
    app = await bootstrap({ port: 0 });
    const address = app.getHttpServer().address() as { port: number };
    const base = `http://127.0.0.1:${address.port}/api/anime`;
    const waitIdle = async (id: string) => {
      const deadline = Date.now() + 15000;
      for (;;) {
        const result = await httpJson("PATCH", `${base}/projects/${id}`, {});
        if (result.status === 200) return;
        if (result.status !== 409) assert.fail(`等待任务 ${id} 空闲返回 ${result.status}：${result.text}`);
        if (Date.now() >= deadline) assert.fail(`等待任务 ${id} 空闲超时`);
        await sleep(10);
      }
    };

    // 导入待生成项目，非法 frameRenderer 被 DTO 校验拒绝 400 且不改变状态。
    const imported = await httpJson("POST", `${base}/projects/import`, makeManifest(1));
    assert.equal(imported.status, 201, imported.text);
    const credentials = { apiKey: "test-key", baseUrl: stubBase, model: "test-model" };
    const invalid = await httpJson("POST", `${base}/projects/${imported.json.id}/generate`, { ...credentials, frameRenderer: "canvas" });
    assert.equal(invalid.status, 400, `非法 frameRenderer 应返回 400：${invalid.text}`);
    assert.match(invalid.text, /frameRenderer/);
    const stillReady = await httpJson("GET", `${base}/projects/${imported.json.id}`);
    assert.equal(stillReady.json.status, "ready");
    assert.equal(stillReady.json.frameRenderer, undefined);

    // 无原画时 generate 可分别选择 html/three 渲染方式，任务随后因浏览器缺失失败但不影响选择。
    const withHtml = await httpJson("POST", `${base}/projects/${imported.json.id}/generate`, { ...credentials, frameRenderer: "html" });
    assert.equal(withHtml.status, 201, withHtml.text);
    assert.equal(withHtml.json.frameRenderer, "html");
    await waitIdle(imported.json.id);
    const failedHtml = await httpJson("GET", `${base}/projects/${imported.json.id}`);
    assert.equal(failedHtml.json.status, "failed");
    assert.match(failedHtml.json.error, /找不到 HTML 渲染浏览器|HTML 渲染浏览器启动失败/);

    const withThree = await httpJson("POST", `${base}/projects/${imported.json.id}/generate`, { ...credentials, frameRenderer: "three" });
    assert.equal(withThree.status, 201, withThree.text);
    assert.equal(withThree.json.frameRenderer, "three");
    await waitIdle(imported.json.id);
    const failedThree = await httpJson("GET", `${base}/projects/${imported.json.id}`);
    assert.equal(failedThree.json.status, "failed");
    assert.match(failedThree.json.error, /找不到 HTML 渲染浏览器|HTML 渲染浏览器启动失败/);

    // 分镜尚未完成（planning/failed 且 frames 为空）时 generate 应返回可读的 400/409，而不是 500。
    const unfinished = await httpJson("POST", `${base}/projects`, {
      prompt: "未完成分镜", style: "", frameCount: 1, fps: 12, size: "1024x1024",
      planner: { baseUrl: stubBase, apiKey: "test-key", model: "test-model" },
    });
    assert.equal(unfinished.status, 201, unfinished.text);
    await waitIdle(unfinished.json.id);
    const failedPlan = await httpJson("GET", `${base}/projects/${unfinished.json.id}`);
    assert.equal(failedPlan.json.status, "failed");
    assert.deepEqual(failedPlan.json.frames, []);
    const reject = await httpJson("POST", `${base}/projects/${unfinished.json.id}/generate`, credentials);
    assert.equal(reject.status, 400, `未完成分镜调用 generate 应返回 400，实际 ${reject.status}：${reject.text}`);
    assert.match(reject.text, /分镜/);
  } finally {
    if (app) await app.close().catch(() => undefined);
    stub.closeAllConnections();
    await new Promise<void>(resolveClose => stub.close(() => resolveClose()));
    restoreEnv(savedEnv);
    await rm(root, { recursive: true, force: true });
  }
});
