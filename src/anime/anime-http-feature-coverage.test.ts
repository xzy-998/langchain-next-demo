import "reflect-metadata";
import { strict as assert } from "node:assert";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { bootstrap } from "../main";
import { runFfmpeg } from "./anime.service";

const environmentKeys = [
  "ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR", "ANIME_RETRY_DELAY_MS", "ANIME_FFMPEG_PATH",
  "ANIME_LOCAL_DIFFUSION_DIR", "ANIME_LOCAL_PYTHON", "ANIME_LOCAL_EP", "ANIME_UPDATE_MANIFEST_URL",
  "NODE_ENV", "ANIME_PACKAGED",
] as const;

type RunningServer = { app: Awaited<ReturnType<typeof bootstrap>>; baseUrl: string };

function snapshotEnvironment() {
  return new Map<string, string | undefined>(environmentKeys.map((key) => [key, process.env[key]]));
}

function restoreEnvironment(previous: Map<string, string | undefined>) {
  for (const [key, value] of previous) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

async function startServer(root: string): Promise<RunningServer> {
  process.env.ANIME_OUTPUT_DIR = join(root, "output");
  process.env.ANIME_SETTINGS_DIR = join(root, "settings");
  process.env.ANIME_RETRY_DELAY_MS = "5";
  process.env.NODE_ENV = "test";
  delete process.env.ANIME_PACKAGED;
  delete process.env.ANIME_UPDATE_MANIFEST_URL;
  delete process.env.ANIME_LOCAL_DIFFUSION_DIR;
  delete process.env.ANIME_LOCAL_PYTHON;
  delete process.env.ANIME_LOCAL_EP;
  const app = await bootstrap({ port: 0 });
  const address = app.getHttpServer().address() as AddressInfo;
  assert.ok(address && typeof address !== "string");
  return { app, baseUrl: `http://127.0.0.1:${address.port}` };
}

async function jsonRequest(baseUrl: string, path: string, method = "GET", body?: unknown) {
  const headers: Record<string, string> = body === undefined ? {} : { "Content-Type": "application/json" };
  const response = await fetch(`${baseUrl}${path}`, {
    method, ...(Object.keys(headers).length ? { headers } : {}), ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data: any;
  try { data = text ? JSON.parse(text) : undefined; } catch { data = text; }
  return { status: response.status, headers: response.headers, data, text };
}

function assertError(result: { status: number; data: any; text?: string }, status: number, pattern?: RegExp) {
  assert.equal(result.status, status, `期望 HTTP ${status}，实际 ${result.status}：${(result.text || JSON.stringify(result.data)).slice(0, 300)}`);
  assert.equal(typeof result.data?.error, "string");
  if (pattern) assert.match(result.data.error, pattern);
}

function manifest(frameCount = 2) {
  return {
    title: "HTTP 覆盖测试", consistency: "固定角色与机位", prompt: "测试画面", style: "水彩动画",
    frameCount, fps: 4, size: "1024x1024",
    frames: Array.from({ length: frameCount }, (_, index) => ({ index: index + 1, prompt: `第 ${index + 1} 帧` })),
  };
}

test("任务中心、模板、诊断、更新与本地扩散 HTTP 路由", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-coverage-core-"));
  const previous = snapshotEnvironment();
  let server: RunningServer | undefined;
  try {
    const emptyModels = join(root, "empty-models");
    await mkdir(emptyModels, { recursive: true });
    server = await startServer(root);
    const { baseUrl } = server;

    const update = await jsonRequest(baseUrl, "/api/anime/update/check");
    assert.equal(update.status, 200);
    assert.equal(update.data.updateAvailable, false);
    assert.equal(update.data.checked, false);

    const diagnostics = await jsonRequest(baseUrl, "/api/anime/diagnostics");
    assert.equal(diagnostics.status, 200);
    assert.ok(diagnostics.data.paths.outputRoot);
    assert.equal(JSON.stringify(diagnostics.data).includes("apiKey"), false);

    const initialConfig = await jsonRequest(baseUrl, "/api/anime/tasks/config");
    assert.equal(initialConfig.status, 200);
    assert.equal(initialConfig.data.concurrency, 2);
    const updatedConfig = await jsonRequest(baseUrl, "/api/anime/tasks/config", "PUT", { concurrency: 2, pricePerFrame: 0.5, currency: "USD", maxPendingFrames: 20 });
    assert.equal(updatedConfig.status, 200);
    assert.equal(updatedConfig.data.currency, "USD");

    const imported = await jsonRequest(baseUrl, "/api/anime/projects/import", "POST", manifest(2));
    assert.equal(imported.status, 201);
    const projectId = imported.data.id;
    const tasks = await jsonRequest(baseUrl, "/api/anime/tasks?since=0");
    assert.equal(tasks.status, 200);
    assert.ok(Array.isArray(tasks.data.tasks));
    assert.ok(Array.isArray(tasks.data.events));
    assert.equal(tasks.data.config.concurrency, 2);

    const taskControl = await jsonRequest(baseUrl, `/api/anime/tasks/${projectId}`, "PATCH", { priority: "high", autoResume: true, budgetLimit: 5 });
    assert.equal(taskControl.status, 200);
    assert.equal(taskControl.data.taskControl.priority, "high");
    assert.equal(taskControl.data.taskControl.autoResume, true);
    assert.equal(taskControl.data.taskControl.budgetLimit, 5);

    const estimate = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/estimate`);
    assert.equal(estimate.status, 200);
    assert.equal(estimate.data.pendingFrames, 2);
    assert.equal(estimate.data.imageCalls, 2);
    assert.equal(estimate.data.estimatedCost, 1);
    assert.equal(estimate.data.currency, "USD");
    assert.equal(estimate.data.budgetExceeded, false);

    const templates = await jsonRequest(baseUrl, "/api/anime/templates");
    assert.equal(templates.status, 200);
    assert.ok(Array.isArray(templates.data) && templates.data.length >= 4);
    const saved = await jsonRequest(baseUrl, "/api/anime/templates", "POST", { name: "HTTP 模板", description: "测试", prompt: "海边少女", style: "水彩", frameCount: 4, fps: 8, size: "1536x864", script: "旁白：夏天。" });
    assert.equal(saved.status, 201);
    assert.ok(saved.data.id);
    const removeBuiltin = await jsonRequest(baseUrl, `/api/anime/templates/${templates.data[0].id}`, "DELETE");
    assertError(removeBuiltin, 400, /内置模板/);
    const removeCustom = await jsonRequest(baseUrl, `/api/anime/templates/${saved.data.id}`, "DELETE");
    assert.equal(removeCustom.status, 200);
    assert.equal(removeCustom.data.removed, true);
    const removeAgain = await jsonRequest(baseUrl, `/api/anime/templates/${saved.data.id}`, "DELETE");
    assertError(removeAgain, 404, /故事模板不存在/);

    process.env.ANIME_LOCAL_DIFFUSION_DIR = emptyModels;
    process.env.ANIME_LOCAL_PYTHON = process.execPath;
    const localStatus = await jsonRequest(baseUrl, "/api/anime/local-diffusion/status");
    assert.equal(localStatus.status, 200);
    assert.equal(localStatus.data.ready, false);
    assert.ok(localStatus.data.issues.length > 0);

    delete process.env.ANIME_LOCAL_DIFFUSION_DIR;
    const savedConfig = await jsonRequest(baseUrl, "/api/anime/local-diffusion/config", "PUT", { directory: emptyModels, executionProvider: "CPUExecutionProvider" });
    assert.equal(savedConfig.status, 200);
    assert.equal(savedConfig.data.configuredBy, "config");
    assert.equal(savedConfig.data.executionProvider, "CPUExecutionProvider");
    assert.equal(savedConfig.data.ready, false);
    const verified = await jsonRequest(baseUrl, "/api/anime/local-diffusion/verify", "POST", { deep: false });
    assert.equal(verified.status, 201);
    assert.equal(verified.data.configuredBy, "config");
    assert.equal(verified.data.ready, false);

    const target = { score: 80, sharpness: 70, contrast: 60, colorfulness: 50, meanLuma: 0.5, clipping: 0.01 };
    const candidate = { score: 79.5, sharpness: 66, contrast: 56, colorfulness: 46, meanLuma: 0.52, clipping: 0.015 };
    const acceptance = await jsonRequest(baseUrl, "/api/anime/local-diffusion/acceptance", "POST", { target, candidate, profile: "natural" });
    assert.equal(acceptance.status, 201);
    assert.equal(acceptance.data.accepted, true);
    const invalidAcceptance = await jsonRequest(baseUrl, "/api/anime/local-diffusion/acceptance", "POST", {});
    assertError(invalidAcceptance, 400, /验收/);

    const localCreate = await jsonRequest(baseUrl, "/api/anime/projects/local", "POST", { prompt: "测试本地扩散", style: "动画", frameCount: 1, fps: 4, size: "1024x1024" });
    assertError(localCreate, 400, /本地扩散尚未就绪/);
    const localGenerate = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/local-generate`, "POST");
    assertError(localGenerate, 400, /不是本地扩散任务/);
    const localRegenerate = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/local/regenerate`, "POST", {});
    assertError(localRegenerate, 400, /不是本地扩散任务/);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previous);
    await rm(root, { recursive: true, force: true });
  }
});

test("素材库、参考图复用、项目增强与单帧质量 HTTP 路由", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-coverage-library-"));
  const previous = snapshotEnvironment();
  let server: RunningServer | undefined;
  try {
    server = await startServer(root);
    const { baseUrl } = server;
    const pngFile = join(root, "fixture.png");
    await runFfmpeg(["-y", "-v", "error", "-f", "lavfi", "-i", "color=c=red:s=64x64", "-frames:v", "1", pngFile]);
    const pngBytes = await readFile(pngFile);

    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(pngBytes)], { type: "image/png" }), "character.png");
    const upload = await fetch(`${baseUrl}/api/anime/library/character?name=${encodeURIComponent("银发少女")}&description=${encodeURIComponent("主角设定")}&tags=${encodeURIComponent("主角,银发")}`, { method: "POST", body: form });
    assert.equal(upload.status, 201);
    const asset = await upload.json() as any;
    assert.equal(asset.kind, "character");
    assert.equal(asset.width, 64);
    assert.deepEqual(asset.tags, ["主角", "银发"]);
    const library = await jsonRequest(baseUrl, "/api/anime/library");
    assert.equal(library.status, 200);
    assert.ok(library.data.some((item: any) => item.id === asset.id));
    const libraryImage = await fetch(`${baseUrl}/api/anime/library/${asset.id}/image`);
    assert.equal(libraryImage.status, 200);
    assert.deepEqual(Buffer.from(await libraryImage.arrayBuffer()), pngBytes);

    const imported = await jsonRequest(baseUrl, "/api/anime/projects/import", "POST", manifest(2));
    assert.equal(imported.status, 201);
    const projectId = imported.data.id;
    const withReference = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/references/from-library`, "POST", { assetId: asset.id });
    assert.equal(withReference.status, 201);
    const reference = withReference.data.references[0];
    assert.equal(reference.libraryId, asset.id);
    assert.equal(reference.kind, "character");
    const referenceImage = await fetch(`${baseUrl}/api/anime/projects/${projectId}/references/${reference.id}/image`);
    assert.equal(referenceImage.status, 200);
    assert.deepEqual(Buffer.from(await referenceImage.arrayBuffer()), pngBytes);

    const removed = await jsonRequest(baseUrl, `/api/anime/library/${asset.id}`, "DELETE");
    assert.equal(removed.status, 200);
    assert.equal(removed.data.deleted, true);
    const removedImage = await jsonRequest(baseUrl, `/api/anime/library/${asset.id}/image`);
    assertError(removedImage, 404, /素材不存在/);
    const retained = await fetch(`${baseUrl}/api/anime/projects/${projectId}/references/${reference.id}/image`);
    assert.equal(retained.status, 200);
    assert.deepEqual(Buffer.from(await retained.arrayBuffer()), pngBytes);
    const missingSource = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/references/from-library`, "POST", { assetId: asset.id });
    assertError(missingSource, 404, /素材不存在/);

    const enhanced = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/enhance`, "PATCH", { enabled: true, preset: "anime", strength: 65 });
    assert.equal(enhanced.status, 200);
    assert.equal(enhanced.data.enhance.enabled, true);
    assert.equal(enhanced.data.enhance.strength, 65);
    const invalidEnhance = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/enhance`, "PATCH", { enabled: true, preset: "bad" });
    assertError(invalidEnhance, 400, /preset|增强预设/);
    const frameEnhance = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/frames/1/enhance`, "PATCH", { strength: 40, preset: "comic" });
    assert.equal(frameEnhance.status, 200);
    assert.equal(frameEnhance.data.frameEnhance["1"].strength, 40);
    assert.equal(frameEnhance.data.frameEnhance["1"].preset, "comic");
    const invalidFrameEnhance = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/frames/9/enhance`, "PATCH", { strength: 40 });
    assertError(invalidFrameEnhance, 400, /帧号无效/);
    const clearedFrameEnhance = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/frames/1/enhance`, "PATCH", {});
    assert.equal(clearedFrameEnhance.status, 200);
    assert.equal(clearedFrameEnhance.data.frameEnhance, undefined);

    const projectEnhance = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/enhance`, "POST", {});
    assertError(projectEnhance, 400, /请先生成原画/);
    const quality = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/frames/1/quality`);
    assertError(quality, 404, /该帧尚未生成/);
    const consistency = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/consistency`);
    assertError(consistency, 400, /暂无已完成原画/);
    const trainProject = await jsonRequest(baseUrl, `/api/anime/projects/${projectId}/image-enhance/train`, "POST", { baseUrl: "https://model.example/v1", apiKey: "test-key", model: "painter" });
    assertError(trainProject, 400, /请先生成原画/);
    const trainDev = await jsonRequest(baseUrl, "/api/anime/dev/image-enhance/train", "POST", { baseUrl: "https://model.example/v1", apiKey: "test-key", model: "painter" });
    assertError(trainDev, 400, /请先生成原画/);
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previous);
    await rm(root, { recursive: true, force: true });
  }
});

test("增强配置导入导出与本机语音合成 HTTP 路由", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-http-coverage-enhance-tts-"));
  const previous = snapshotEnvironment();
  let server: RunningServer | undefined;
  try {
    server = await startServer(root);
    const { baseUrl } = server;
    const info = await jsonRequest(baseUrl, "/api/anime/image-enhance");
    assert.equal(info.status, 200);
    assert.equal(info.data.available, true);
    const builtin = info.data.profiles.find((item: any) => item.builtin);
    assert.ok(builtin);
    const exported = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${builtin.id}/export`);
    assert.equal(exported.status, 200);
    assert.equal(exported.data.version, 1);
    assert.match(exported.data.cube, /LUT_3D_SIZE/);
    const renameBuiltin = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${builtin.id}`, "PATCH", { label: "禁止修改" });
    assertError(renameBuiltin, 400, /内置训练配置/);
    const removeBuiltin = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${builtin.id}`, "DELETE");
    assertError(removeBuiltin, 400, /内置训练配置/);

    const imported = await jsonRequest(baseUrl, "/api/anime/image-enhance/profiles/import", "POST", exported.data);
    assert.equal(imported.status, 201);
    assert.ok(imported.data.profile.id.startsWith("imported-"));
    assert.ok(imported.data.info.profiles.some((item: any) => item.id === imported.data.profile.id));
    const renamed = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${imported.data.profile.id}`, "PATCH", { label: "导入增强配置", description: "HTTP 导入测试" });
    assert.equal(renamed.status, 200);
    assert.ok(renamed.data.profiles.some((item: any) => item.id === imported.data.profile.id && item.label === "导入增强配置" && item.description === "HTTP 导入测试"));
    const reExported = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${imported.data.profile.id}/export`);
    assert.equal(reExported.status, 200);
    assert.equal(reExported.data.profile.label, "导入增强配置");
    const removed = await jsonRequest(baseUrl, `/api/anime/image-enhance/profiles/${imported.data.profile.id}`, "DELETE");
    assert.equal(removed.status, 200);
    assert.equal(removed.data.profiles.some((item: any) => item.id === imported.data.profile.id), false);
    const invalidImport = await jsonRequest(baseUrl, "/api/anime/image-enhance/profiles/import", "POST", {});
    assertError(invalidImport, 400, /缺少 profile 或 cube/);

    const voices = await jsonRequest(baseUrl, "/api/anime/media/tts/voices");
    assert.equal(voices.status, 200);
    assert.ok(Array.isArray(voices.data.voices));
    assert.equal(voices.data.engine, process.platform === "win32" ? "sapi" : "none");
    if (process.platform === "win32" && voices.data.voices.length) {
      const speech = await jsonRequest(baseUrl, "/api/anime/media/tts/synthesize", "POST", { text: "你好，这是语音路由测试。", name: "HTTP 配音", rate: 0 });
      assert.equal(speech.status, 201);
      assert.equal(speech.data.kind, "audio");
      assert.ok(speech.data.duration > 0);
      const content = await fetch(`${baseUrl}/api/anime/media/${speech.data.id}/content`);
      assert.equal(content.status, 200);
      assert.ok((await content.arrayBuffer()).byteLength > 0);
      const waveform = await jsonRequest(baseUrl, `/api/anime/media/${speech.data.id}/waveform`);
      assert.equal(waveform.status, 200);
      assert.ok(waveform.data.peaks.length > 0);
    }
  } finally {
    if (server) await server.app.close().catch(() => undefined);
    restoreEnvironment(previous);
    await rm(root, { recursive: true, force: true });
  }
});
