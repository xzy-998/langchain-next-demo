import { strict as assert } from "node:assert";
import { test } from "node:test";
import * as fileSystem from "node:fs/promises";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { writeFrameArchive } from "./anime.archive";
import type { AnimeProject, PlannerCredentials } from "./anime.types";

function statusOf(error: unknown) {
  const candidate = error as { getStatus?: () => number };
  return typeof candidate?.getStatus === "function" ? candidate.getStatus() : undefined;
}

async function rejectsHttp(promise: Promise<unknown>, status: number, pattern?: RegExp) {
  await assert.rejects(promise, (error: unknown) => {
    assert.equal(statusOf(error), status, `期望 HTTP ${status}，实际 ${statusOf(error)}：${error instanceof Error ? error.message : String(error)}`);
    if (pattern) assert.match(error instanceof Error ? error.message : String(error), pattern);
    return true;
  });
}

async function exists(path: string) {
  return stat(path).then(() => true, () => false);
}

function ffmpegBinary() {
  return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg";
}

const pngCache = new Map<string, Promise<Buffer>>();
async function colorPng(color: string, size = "1024x1024"): Promise<Buffer> {
  const key = `${color}:${size}`;
  let pending = pngCache.get(key);
  if (!pending) {
    pending = promisify(execFile)(ffmpegBinary(), [
      "-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1",
      "-f", "image2pipe", "-vcodec", "png", "pipe:1",
    ], { encoding: "buffer", maxBuffer: 16 * 1024 * 1024, windowsHide: true }).then((result) => Buffer.from(result.stdout));
    pngCache.set(key, pending);
  }
  return Buffer.from(await pending);
}

const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `小猫行走，第 ${index + 1} 帧` }));
function makeManifest(count = 3, extra: Record<string, unknown> = {}) {
  return { title: "小猫散步", prompt: "橙猫向右行走", style: "水彩动画", frameCount: count, fps: 4, size: "1024x1024", consistency: "橙猫，固定机位", frames: makeFrames(count), ...extra };
}

async function seedProject(root: string, colors: string[], options: {
  size?: string;
  fps?: number;
  frameRenderer?: "html" | "three";
  completed?: number;
  status?: AnimeProject["status"];
  extra?: Partial<AnimeProject>;
} = {}) {
  const size = options.size ?? "1024x1024";
  const manifest = makeManifest(colors.length, {
    ...(options.size ? { size: options.size } : {}),
    ...(options.fps ? { fps: options.fps } : {}),
    ...(options.frameRenderer ? { frameRenderer: options.frameRenderer } : {}),
  });
  const imported = await new AnimeService(root).importStoryboard(manifest);
  for (const [index, color] of colors.entries()) {
    const stem = `frame-${String(index + 1).padStart(4, "0")}`;
    await writeFile(join(root, imported.id, "frames", `${stem}.png`), await colorPng(color, size));
    if (options.frameRenderer) await writeFile(join(root, imported.id, "frames", `${stem}.html`), `<!doctype html><html><head></head><body>${color}-${index + 1}</body></html>`);
  }
  const defaultCompleted = options.status === "paused" || options.status === "failed" ? Math.max(0, colors.length - 1) : colors.length;
  const completed = options.completed ?? defaultCompleted;
  const saved: AnimeProject = {
    ...imported,
    completedFrames: completed,
    status: options.status ?? (completed === colors.length ? "complete" : "paused"),
    imageModel: "image-model",
    imageBaseUrl: "https://provider.example/v1",
    imageApi: "images",
    ...options.extra,
  };
  await writeFile(join(root, imported.id, "project.json"), JSON.stringify(saved, null, 2));
  return saved;
}

async function createZip(root: string, entries: Array<{ name: string; bytes: Buffer }>) {
  const stage = join(root, `stage-${randomUUID()}`);
  await mkdir(stage, { recursive: true });
  try {
    const files: Array<{ name: string; path: string }> = [];
    for (const [index, entry] of entries.entries()) {
      const path = join(stage, `${index}.bin`);
      await writeFile(path, entry.bytes);
      files.push({ name: entry.name, path });
    }
    const output = join(root, `case-${randomUUID()}.zip`);
    await writeFrameArchive(output, files);
    return output;
  } finally { await rm(stage, { recursive: true, force: true }); }
}

// 独立解析生产备份写出的无压缩 ZIP，核对条目清单与项目 JSON，不复用导入侧解析器。
function parseStoredZip(bytes: Buffer) {
  const entries = new Map<string, Buffer>();
  let offset = 0;
  while (offset + 4 <= bytes.length && bytes.readUInt32LE(offset) === 0x04034b50) {
    assert.equal(bytes.readUInt16LE(offset + 8), 0, "备份应使用无压缩存储条目");
    const size = bytes.readUInt32LE(offset + 18);
    const nameLength = bytes.readUInt16LE(offset + 26);
    const extraLength = bytes.readUInt16LE(offset + 28);
    const name = bytes.subarray(offset + 30, offset + 30 + nameLength).toString("utf8");
    const dataStart = offset + 30 + nameLength + extraLength;
    const data = bytes.subarray(dataStart, dataStart + size);
    assert.equal(data.length, size);
    entries.set(name, Buffer.from(data));
    offset = dataStart + size;
  }
  assert.equal(offset + 4 <= bytes.length && bytes.readUInt32LE(offset) === 0x02014b50, true, "应能从本地条目顺序走到中央目录");
  const end = bytes.length - 22;
  assert.equal(bytes.readUInt32LE(end), 0x06054b50, "ZIP 末尾应有中央目录结束记录");
  assert.equal(bytes.readUInt16LE(end + 10), entries.size);
  return entries;
}

function zipProjectJson(entries: Map<string, Buffer>) {
  const bytes = entries.get("project.json");
  assert.ok(bytes, "备份缺 project.json");
  return JSON.parse(bytes.toString("utf8")) as Record<string, unknown>;
}

async function tempUpload(root: string, bytes: Buffer) {
  const path = join(root, `upload-${randomUUID()}.bin`);
  await writeFile(path, bytes);
  return path;
}

function storedProjects(service: AnimeService) {
  return (service as unknown as { projects: Map<string, AnimeProject> }).projects;
}

test("备份 ZIP 脱敏条目、导入恢复原画/上下文/参考图/标签并重新编号", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-backup-edge-"));
  try {
    const source = await seedProject(root, ["red", "blue"], { frameRenderer: "html" });
    const service = new AnimeService(root);
    const draft = await service.importStoryboard(makeManifest(2));
    const refBytes = await colorPng("yellow", "64x64");
    const withReference = await service.addReference(draft.id, "style", " 赛璐璐 ", { path: await tempUpload(root, refBytes) });
    const reference = withReference.references![0];
    assert.equal(reference.name, "赛璐璐");
    await service.updateContext(draft.id, { projectId: source.id, instruction: " 把背景改为黄昏 " });
    await service.updateProject(draft.id, { tags: ["#续篇", "夜景"] });
    const draftStored = (await service.get(draft.id));
    const draftContext = draftStored.context!;
    assert.equal(draftContext.htmlReference, true);
    assert.equal(draftContext.instruction, "把背景改为黄昏");
    assert.equal(draftContext.projectId, source.id);
    assert.equal(draftContext.frameIndex, 2);
    assert.equal(draftContext.endingPrompt, makeFrames(2)[1].prompt);
    const sourceHtml = await readFile(join(root, source.id, "frames", "frame-0002.html"), "utf8");
    const sourcePng = await readFile(join(root, source.id, "frames", "frame-0002.png"));

    const sourceStored = storedProjects(service).get(source.id)!;
    Object.assign(sourceStored, { plannedFrames: 2, videoReady: true, video: { frameCount: 2, fps: 4, duration: 0.5 }, gifReady: true, gif: { frameCount: 2, fps: 4, duration: 0.5 }, error: "旧失败原因", regeneratingFrame: 2 });
    await rejectsHttp(service.backup(source.id), 409, /处理或归档/);
    sourceStored.regeneratingFrame = 0;
    const sourceBackupPath = await service.backup(source.id);
    const sourceEntries = parseStoredZip(await readFile(sourceBackupPath));
    assert.deepEqual([...sourceEntries.keys()].sort(), ["backup-manifest.json", "frames/frame-0001.html", "frames/frame-0001.png", "frames/frame-0002.html", "frames/frame-0002.png", "project.json"].sort());
    const sourceManifest = JSON.parse(sourceEntries.get("backup-manifest.json")!.toString("utf8")) as { version: number; entries: Array<{ name: string; sha256: string }> };
    assert.equal(sourceManifest.version, 1);
    assert.equal(sourceManifest.entries.length, 5);
    assert.ok(sourceManifest.entries.every((entry) => /^[0-9a-f]{64}$/.test(entry.sha256)));
    const sourceJson = zipProjectJson(sourceEntries);
    assert.equal(sourceJson.backupVersion, 1);
    assert.equal(sourceJson.status, "complete");
    assert.equal(sourceJson.error, "");
    for (const key of ["plannedFrames", "regeneratingFrame", "videoReady", "video", "gifReady", "gif"]) {
      assert.equal(Object.prototype.hasOwnProperty.call(sourceJson, key), false, `${key} 不应写入备份`);
    }
    assert.equal(sourceJson.completedFrames, 2);
    assert.equal(sourceJson.frameRenderer, "html");
    assert.deepEqual(sourceEntries.get("frames/frame-0001.png"), await colorPng("red"));
    assert.deepEqual(sourceEntries.get("frames/frame-0002.png"), await colorPng("blue"));
    assert.equal(sourceEntries.get("frames/frame-0002.html")!.toString("utf8"), sourceHtml);

    Object.assign(storedProjects(service).get(draft.id)!, { plannedFrames: 2, regeneratingFrame: 0, videoReady: true, video: { frameCount: 2, fps: 4, duration: 0.5 }, gifReady: true, gif: { frameCount: 2, fps: 4, duration: 0.5 }, error: "草稿旧错误" });
    const draftBackupPath = await service.backup(draft.id);
    const draftEntries = parseStoredZip(await readFile(draftBackupPath));
    assert.deepEqual([...draftEntries.keys()].sort(), ["backup-manifest.json", "context.png", `context-${source.id}.html`, "project.json", `references/${reference.id}.png`].sort());
    const draftJson = zipProjectJson(draftEntries);
    assert.equal(draftJson.backupVersion, 1);
    assert.equal(draftJson.status, "ready");
    assert.equal(draftJson.error, "");
    for (const key of ["plannedFrames", "regeneratingFrame", "videoReady", "video", "gifReady", "gif"]) {
      assert.equal(Object.prototype.hasOwnProperty.call(draftJson, key), false, `${key} 不应写入备份`);
    }
    assert.deepEqual(draftJson.tags, ["续篇", "夜景"]);
    assert.deepEqual(draftJson.references, [reference]);
    assert.deepEqual(draftJson.context, draftContext);
    assert.deepEqual(draftEntries.get("references/" + reference.id + ".png"), refBytes);
    assert.deepEqual(draftEntries.get("context.png"), sourcePng);
    assert.equal(draftEntries.get(`context-${source.id}.html`)!.toString("utf8"), sourceHtml);

    const draftProjectBefore = await readFile(join(root, draft.id, "project.json"), "utf8");
    const sourceProjectBefore = await readFile(join(root, source.id, "project.json"), "utf8");
    const draftImportPath = join(root, `import-draft-${randomUUID()}.zip`);
    await copyFile(draftBackupPath, draftImportPath);
    const imported = await service.importBackup({ path: draftImportPath });
    assert.notEqual(imported.id, draft.id);
    assert.equal(imported.title, draftStored.title);
    assert.equal(imported.status, "ready");
    assert.equal(imported.completedFrames, 0);
    assert.equal(imported.videoReady, false);
    assert.equal(imported.error, "");
    assert.deepEqual(imported.tags, ["续篇", "夜景"]);
    assert.deepEqual(imported.references, [reference]);
    assert.deepEqual(await readFile(join(root, imported.id, "references", `${reference.id}.png`)), refBytes);
    assert.deepEqual(imported.context, draftContext);
    assert.equal(await service.contextFile(imported.id), join(root, imported.id, "context.png"));
    assert.deepEqual(await readFile(await service.contextFile(imported.id)), sourcePng);
    assert.equal(await readFile(join(root, imported.id, `context-${source.id}.html`), "utf8"), sourceHtml);
    assert.equal(imported.context?.threeHtmlReference, undefined);
    assert.equal(await readFile(join(root, draft.id, "project.json"), "utf8"), draftProjectBefore);
    assert.deepEqual(await readFile(join(root, draft.id, "references", `${reference.id}.png`)), refBytes);
    assert.equal((await new AnimeService(root).get(imported.id)).references?.length, 1);

    const sourceImportPath = join(root, `import-source-${randomUUID()}.zip`);
    await copyFile(sourceBackupPath, sourceImportPath);
    const importedSource = await service.importBackup({ path: sourceImportPath });
    assert.notEqual(importedSource.id, source.id);
    assert.equal(importedSource.status, "complete");
    assert.equal(importedSource.completedFrames, 2);
    assert.equal(importedSource.error, "");
    assert.equal(importedSource.frameRenderer, "html");
    assert.equal(importedSource.videoReady, false);
    assert.equal(importedSource.imageModel, undefined);
    assert.deepEqual(importedSource.frames, makeFrames(2));
    assert.deepEqual(await readFile(join(root, importedSource.id, "frames", "frame-0001.png")), await colorPng("red"));
    assert.deepEqual(await readFile(join(root, importedSource.id, "frames", "frame-0002.png")), await colorPng("blue"));
    assert.equal(await readFile(join(root, importedSource.id, "frames", "frame-0002.html"), "utf8"), sourceHtml);
    assert.equal(await readFile(join(root, source.id, "project.json"), "utf8"), sourceProjectBefore);
    assert.equal(await exists(join(root, source.id, "frames", "frame-0002.png")), true);
    assert.deepEqual(await readFile(join(root, source.id, "frames", "frame-0002.png")), sourcePng);

    // 部分帧备份只打包已完成帧，导入为 paused 并提示可补帧
    const partial = await seedProject(root, ["red", "blue", "green"], { status: "paused", completed: 2 });
    const fresh = new AnimeService(root);
    assert.equal(await exists(join(root, partial.id, "frames", "frame-0003.png")), true);
    const partialBackup = await fresh.backup(partial.id);
    const partialEntries = parseStoredZip(await readFile(partialBackup));
    assert.deepEqual([...partialEntries.keys()].sort(), ["backup-manifest.json", "frames/frame-0001.png", "frames/frame-0002.png", "project.json"]);
    const partialJson = zipProjectJson(partialEntries);
    assert.equal(partialJson.status, "paused");
    assert.equal(partialJson.error, "");
    assert.equal(partialJson.completedFrames, 2);
    const partialCopy = join(root, `import-partial-${randomUUID()}.zip`);
    await copyFile(partialBackup, partialCopy);
    const importedPartial = await fresh.importBackup({ path: partialCopy });
    assert.notEqual(importedPartial.id, partial.id);
    assert.equal(importedPartial.status, "paused");
    assert.equal(importedPartial.completedFrames, 2);
    assert.match(importedPartial.error, /可继续补帧/);
    assert.deepEqual(await readFile(join(root, importedPartial.id, "frames", "frame-0001.png")), await colorPng("red"));
    assert.deepEqual(await readFile(join(root, importedPartial.id, "frames", "frame-0002.png")), await colorPng("blue"));
    assert.equal(await exists(join(root, importedPartial.id, "frames", "frame-0003.png")), false);

    // 存在缺口的非连续残留帧不导入，仅连续前缀生效；标签按实际规则裁剪、去重并截断 12 个
    const longTag = "甲".repeat(25);
    const rawTags: unknown[] = [" " + longTag + " ", "#一", "一", 42, "", "   ", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
    const residualZip = await createZip(root, [
      { name: "project.json", bytes: Buffer.from(JSON.stringify({ backupVersion: 1, ...makeManifest(3), tags: rawTags })) },
      { name: "frames/frame-0001.png", bytes: await colorPng("red") },
      { name: "frames/frame-0003.png", bytes: await colorPng("green") },
    ]);
    const importedResidual = await fresh.importBackup({ path: residualZip });
    assert.equal(importedResidual.status, "paused");
    assert.equal(importedResidual.completedFrames, 1);
    assert.match(importedResidual.error, /可继续补帧/);
    assert.equal(await exists(join(root, importedResidual.id, "frames", "frame-0001.png")), true);
    assert.equal(await exists(join(root, importedResidual.id, "frames", "frame-0002.png")), false);
    assert.equal(await exists(join(root, importedResidual.id, "frames", "frame-0003.png")), false);
    assert.deepEqual(importedResidual.tags, ["甲".repeat(20), "#一", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"]);

    // 非法上下文快照被忽略：项目编号非法或 context.png 尺寸与清单不符均不恢复上下文
    const badContextZip = await createZip(root, [
      { name: "project.json", bytes: Buffer.from(JSON.stringify({ ...makeManifest(1), context: { projectId: "../bad", instruction: "x", title: "t", prompt: "p", consistency: "c", frameIndex: 1 } })) },
      { name: "context.png", bytes: await colorPng("red") },
    ]);
    const ignoredBadContext = await fresh.importBackup({ path: badContextZip });
    assert.equal(ignoredBadContext.context, undefined);
    assert.equal(await exists(join(root, ignoredBadContext.id, "context.png")), false);
    const contextId = randomUUID();
    const wrongSizeContextZip = await createZip(root, [
      { name: "project.json", bytes: Buffer.from(JSON.stringify({ ...makeManifest(1), context: { projectId: contextId, instruction: "x", title: "t", prompt: "p", consistency: "c", frameIndex: 1 } })) },
      { name: "context.png", bytes: await colorPng("blue", "64x64") },
      { name: `context-${contextId}.html`, bytes: Buffer.from("<!doctype html><html><head></head><body>bad</body></html>") },
    ]);
    const ignoredWrongSize = await fresh.importBackup({ path: wrongSizeContextZip });
    assert.equal(ignoredWrongSize.context, undefined);
    assert.equal(await exists(join(root, ignoredWrongSize.id, "context.png")), false);
    assert.equal(await exists(join(root, ignoredWrongSize.id, `context-${contextId}.html`)), false);
    assert.deepEqual((await readdir(root)).filter((name) => name.startsWith(".import-")), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("备份导入拒绝空文件、非 ZIP、缺清单、坏 JSON、非法清单、尺寸不符与 CRC 损坏", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-backup-reject-"));
  try {
    const service = new AnimeService(root);
    const validPng = await colorPng("red", "1024x1024");
    const smallPng = await colorPng("blue", "64x64");
    const manifestBytes = (value: unknown) => Buffer.from(JSON.stringify(value));
    const assertNoImportLeftover = async () => {
      assert.deepEqual((await readdir(root)).filter((name) => name.startsWith(".import-")), []);
    };

    const empty = join(root, "empty.zip");
    await writeFile(empty, Buffer.alloc(0));
    await rejectsHttp(service.importBackup({ path: empty }), 400, /备份文件为空/);
    assert.equal(await exists(empty), false);
    await rejectsHttp(service.importBackup({ path: "" }), 400, /请选择备份/);
    await assertNoImportLeftover();

    const noZip = join(root, "not-zip.zip");
    await writeFile(noZip, Buffer.from("this is definitely not a zip archive"));
    await rejectsHttp(service.importBackup({ path: noZip }), 400, /有效的 ZIP/);
    await assertNoImportLeftover();

    const missing = await createZip(root, [{ name: "notes.txt", bytes: Buffer.from("hello") }]);
    await rejectsHttp(service.importBackup({ path: missing }), 400, /缺少 project\.json/);
    await assertNoImportLeftover();

    const badJson = await createZip(root, [{ name: "project.json", bytes: Buffer.from("{not-json") }]);
    await rejectsHttp(service.importBackup({ path: badJson }), 400, /不是有效的 JSON/);
    await assertNoImportLeftover();

    const invalidManifest = await createZip(root, [{ name: "project.json", bytes: manifestBytes({ ...makeManifest(2), frames: makeFrames(1) }) }]);
    await rejectsHttp(service.importBackup({ path: invalidManifest }), 400, /分镜/);
    await assertNoImportLeftover();

    const wrongSize = await createZip(root, [
      { name: "project.json", bytes: manifestBytes(makeManifest(1)) },
      { name: "frames/frame-0001.png", bytes: smallPng },
    ]);
    await rejectsHttp(service.importBackup({ path: wrongSize }), 400, /备份原画尺寸 64x64 与清单 1024x1024 不符/);
    await assertNoImportLeftover();

    const crcCorrupt = await createZip(root, [
      { name: "project.json", bytes: manifestBytes(makeManifest(1)) },
      { name: "frames/frame-0001.png", bytes: validPng },
    ]);
    const zipBytes = await readFile(crcCorrupt);
    const pngOffset = zipBytes.indexOf(Buffer.from("89504e470d0a1a0a", "hex"));
    assert.ok(pngOffset > 0, "应能在 ZIP 中找到存储的 PNG");
    zipBytes[pngOffset + 30] ^= 0xff;
    await writeFile(crcCorrupt, zipBytes);
    await rejectsHttp(service.importBackup({ path: crcCorrupt }), 400, /校验失败/);
    await assertNoImportLeftover();

    assert.deepEqual(await service.list(), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("连续 7 次重绘仅保留最近 5 个历史版本并清理最旧版本", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-history-limit-"));
  try {
    const colors = ["red", "green", "blue", "yellow", "purple", "orange", "cyan"];
    const outputs = await Promise.all(colors.map((color) => colorPng(color, "1024x1024")));
    const initial = await seedProject(root, ["black"]);
    const service = new AnimeService(root);
    const planner: PlannerCredentials = { baseUrl: "https://provider.example/v1", apiKey: "history-edge-secret", model: "image-model", imageApi: "images" };
    let calls = 0;
    const urls: string[] = [];
    const bodies: string[] = [];
    context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
      const index = calls++;
      urls.push(String(address));
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer history-edge-secret");
      assert.ok(init?.body instanceof FormData);
      const form = init.body as FormData;
      assert.equal(form.get("model"), "image-model");
      assert.equal(form.get("size"), "1024x1024");
      assert.equal(form.get("quality"), "medium");
      assert.equal(form.get("output_format"), "png");
      assert.equal(form.get("n"), "1");
      bodies.push(String(form.get("prompt")));
      const files = form.getAll("image[]").map((item) => item as File);
      assert.deepEqual(files.map((file) => file.name), ["frame-0001.png"]);
      assert.deepEqual(Buffer.from(await files[0].arrayBuffer()), index === 0 ? await colorPng("black") : outputs[index - 1]);
      return Response.json({ data: [{ b64_json: outputs[index].toString("base64") }] });
    });
    for (let round = 0; round < 7; round++) {
      await service.regenerate(initial.id, 1, { ...planner, prompt: `第 ${round + 1} 次重绘提示` });
      await service.waitForIdle(initial.id);
      const project = await service.get(initial.id);
      assert.equal(project.status, "complete", project.error);
      assert.equal(project.error, "");
      assert.equal(project.frames[0].revision, round + 1);
      assert.deepEqual(await readFile(join(root, initial.id, "frames", "frame-0001.png")), outputs[round]);
    }
    assert.equal(calls, 7);
    assert.deepEqual(urls, Array.from({ length: 7 }, () => "https://provider.example/v1/images/edits"));
    bodies.forEach((prompt, index) => assert.match(prompt, new RegExp(`第 ${index + 1} 次重绘提示`)));
    const history = await service.frameHistory(initial.id, 1);
    assert.equal(history.current, 7);
    assert.deepEqual(history.versions.map((item) => [item.revision, item.current, item.hasHtml]), [
      [7, true, false], [6, false, false], [5, false, false], [4, false, false], [3, false, false], [2, false, false],
    ]);
    const historyFiles = (await readdir(join(root, initial.id, "frames", "history"))).filter((name) => name.endsWith(".png") && !name.includes(".tmp")).sort();
    assert.deepEqual(historyFiles, [2, 3, 4, 5, 6].map((revision) => `frame-0001-v${revision}.png`));
    await rejectsHttp(service.historyFrameFile(initial.id, 1, 0), 404, /历史版本不存在或已清理/);
    await rejectsHttp(service.historyFrameFile(initial.id, 1, 1), 404, /历史版本不存在或已清理/);
    assert.deepEqual(await readFile(await service.historyFrameFile(initial.id, 1, 2)), outputs[1]);
    assert.deepEqual(await readFile(await service.historyFrameFile(initial.id, 1, 6)), outputs[5]);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("恢复历史版本递增版本号、清理缩略图与失效影片并校验非法版本和缺失源码", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-restore-edge-"));
  try {
    const initial = await seedProject(root, ["green"], {
      extra: {
        frames: [{ index: 1, prompt: "原始帧", revision: 1 }],
        videoReady: true,
        video: { frameCount: 1, fps: 4, duration: 0.25 },
        gifReady: true,
        gif: { frameCount: 1, fps: 4, duration: 0.25 },
      },
    });
    const historyDir = join(root, initial.id, "frames", "history");
    await mkdir(historyDir, { recursive: true });
    await writeFile(join(historyDir, "frame-0001-v0.png"), await colorPng("red"));
    const service = new AnimeService(root);
    const thumbV1 = await service.frameThumbnail(initial.id, 1);
    assert.equal(thumbV1, join(root, initial.id, "frames", "thumbs", "frame-0001-v1.png"));
    assert.equal((await readFile(thumbV1)).readUInt32BE(16), 320);
    const thumbsDir = join(root, initial.id, "frames", "thumbs");
    await writeFile(join(thumbsDir, "frame-0001-v0.png"), Buffer.from("old-v0-thumb"));

    const restored = await service.restoreFrameVersion(initial.id, 1, 0);
    assert.equal(restored.frames[0].revision, 2);
    assert.equal(restored.frames[0].prompt, "原始帧");
    assert.equal(restored.status, "complete");
    assert.equal(restored.videoReady, false);
    assert.equal(restored.video, undefined);
    assert.equal(restored.gifReady, false);
    assert.equal(restored.gif, undefined);
    assert.deepEqual(await readFile(join(root, initial.id, "frames", "frame-0001.png")), await colorPng("red"));
    assert.equal(await exists(join(historyDir, "frame-0001-v0.png")), false);
    assert.equal(await exists(join(historyDir, "frame-0001-v1.png")), true);
    assert.deepEqual(await readFile(join(historyDir, "frame-0001-v1.png")), await colorPng("green"));
    const historyAfterRestore = await service.frameHistory(initial.id, 1);
    assert.equal(historyAfterRestore.current, 2);
    assert.deepEqual(historyAfterRestore.versions.map((item) => [item.revision, item.current]), [[2, true], [1, false]]);
    assert.deepEqual((await readdir(thumbsDir)).filter((name) => name.startsWith("frame-0001-") && name.endsWith(".png")), []);

    const restoredAgain = await service.restoreFrameVersion(initial.id, 1, 1);
    assert.equal(restoredAgain.frames[0].revision, 3);
    assert.deepEqual(await readFile(join(root, initial.id, "frames", "frame-0001.png")), await colorPng("green"));
    assert.equal(await exists(join(historyDir, "frame-0001-v1.png")), false);
    assert.equal(await exists(join(historyDir, "frame-0001-v2.png")), true);
    assert.deepEqual(await readFile(join(historyDir, "frame-0001-v2.png")), await colorPng("red"));
    const historyAfterSecond = await service.frameHistory(initial.id, 1);
    assert.equal(historyAfterSecond.current, 3);
    assert.deepEqual(historyAfterSecond.versions.map((item) => [item.revision, item.current]), [[3, true], [2, false]]);

    await rejectsHttp(service.restoreFrameVersion(initial.id, 1, 3), 400, /已是当前原画/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 1, -1), 400, /历史版本号无效/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 1, 1.5), 400, /历史版本号无效/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 1, 99), 404, /历史版本不存在或已清理/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 0, 2), 400, /只能恢复已生成原画/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 2, 2), 400, /只能恢复已生成原画/);
    await rejectsHttp(service.restoreFrameVersion(initial.id, 1.5, 2), 400, /只能恢复已生成原画/);

    const htmlProject = await seedProject(root, ["red"], {
      frameRenderer: "html",
      extra: { frames: [{ index: 1, prompt: "HTML 帧", revision: 4 }] },
    });
    const htmlHistoryDir = join(root, htmlProject.id, "frames", "history");
    await mkdir(htmlHistoryDir, { recursive: true });
    await writeFile(join(htmlHistoryDir, "frame-0001-v3.png"), await colorPng("green"));
    await writeFile(join(htmlHistoryDir, "frame-0001-v1.png"), await colorPng("blue"));
    const v1Html = "<!doctype html><html><head></head><body>v1-html</body></html>";
    await writeFile(join(htmlHistoryDir, "frame-0001-v1.html"), v1Html);
    await writeFile(join(htmlHistoryDir, "frame-0001-v0.png"), await colorPng("yellow"));
    const htmlService = new AnimeService(root);
    const htmlHistory = await htmlService.frameHistory(htmlProject.id, 1);
    assert.equal(htmlHistory.current, 4);
    assert.deepEqual(htmlHistory.versions.map((item) => [item.revision, item.current, item.hasHtml]), [
      [4, true, true], [3, false, false], [1, false, true], [0, false, false],
    ]);
    await rejectsHttp(htmlService.restoreFrameVersion(htmlProject.id, 1, 3), 404, /源码文件缺失/);
    assert.deepEqual(await readFile(join(root, htmlProject.id, "frames", "frame-0001.png")), await colorPng("red"));

    const restoredHtml = await htmlService.restoreFrameVersion(htmlProject.id, 1, 1);
    assert.equal(restoredHtml.frames[0].revision, 5);
    assert.deepEqual(await readFile(join(root, htmlProject.id, "frames", "frame-0001.png")), await colorPng("blue"));
    assert.equal(await readFile(join(root, htmlProject.id, "frames", "frame-0001.html"), "utf8"), v1Html);
    assert.equal(await exists(join(htmlHistoryDir, "frame-0001-v1.png")), false);
    assert.equal(await exists(join(htmlHistoryDir, "frame-0001-v1.html")), false);
    assert.equal(await exists(join(htmlHistoryDir, "frame-0001-v4.png")), true);
    assert.equal(await exists(join(htmlHistoryDir, "frame-0001-v4.html")), true);
    const htmlHistoryAfter = await htmlService.frameHistory(htmlProject.id, 1);
    assert.deepEqual(htmlHistoryAfter.versions.map((item) => [item.revision, item.current, item.hasHtml]), [
      [5, true, true], [4, false, true], [3, false, false], [0, false, false],
    ]);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("重绘运行中或原图归档锁定期间恢复历史版本返回 409", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-restore-lock-"));
  try {
    const project = await seedProject(root, ["green"], { extra: { frames: [{ index: 1, prompt: "原始帧", revision: 1 }] } });
    const historyDir = join(root, project.id, "frames", "history");
    await mkdir(historyDir, { recursive: true });
    await writeFile(join(historyDir, "frame-0001-v0.png"), await colorPng("red"));
    const service = new AnimeService(root);
    let fetchStarted!: () => void;
    const started = new Promise<void>((resolve) => { fetchStarted = resolve; });
    const fetchMock = context.mock.method(globalThis, "fetch", (_address: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      fetchStarted();
      const signal = init?.signal;
      const abort = () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
      if (signal?.aborted) abort(); else signal?.addEventListener("abort", abort, { once: true });
    }));
    const planner: PlannerCredentials = { baseUrl: "https://provider.example/v1", apiKey: "lock-secret", model: "image-model", imageApi: "images" };
    await service.regenerate(project.id, 1, { ...planner, prompt: "运行中不可恢复" });
    await started;
    await rejectsHttp(service.restoreFrameVersion(project.id, 1, 0), 409, /处理或归档/);
    await service.pause(project.id);
    fetchMock.mock.restore();
    const paused = await service.get(project.id);
    assert.equal(paused.status, "paused");
    assert.equal(paused.frames[0].revision, 1);
    assert.deepEqual(await readFile(join(root, project.id, "frames", "frame-0001.png")), await colorPng("green"));
    assert.equal(await exists(join(historyDir, "frame-0001-v0.png")), true);

    const originalWrite = fileSystem.writeFile;
    let releaseArchive!: () => void;
    const archiveGate = new Promise<void>((resolve) => { releaseArchive = resolve; });
    let storyboardWriting!: () => void;
    const archiveStarted = new Promise<void>((resolve) => { storyboardWriting = resolve; });
    const writeMock = context.mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (String(args[0]).endsWith("storyboard.json")) { storyboardWriting(); await archiveGate; }
      return originalWrite(...args);
    });
    const archiving = service.archive(project.id);
    let archivePath = "";
    try {
      await archiveStarted;
      await rejectsHttp(service.restoreFrameVersion(project.id, 1, 0), 409, /处理或归档/);
    } finally {
      releaseArchive();
      try { archivePath = await archiving; } finally { writeMock.mock.restore(); }
    }
    assert.equal((await readFile(archivePath)).readUInt32LE(0), 0x04034b50);
    const restored = await service.restoreFrameVersion(project.id, 1, 0);
    assert.equal(restored.frames[0].revision, 2);
    assert.deepEqual(await readFile(join(root, project.id, "frames", "frame-0001.png")), await colorPng("red"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("参考图边界：数量、类型、名称、文件校验、复制、移除及随生成与重绘全部发送", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-reference-edge-"));
  try {
    const service = new AnimeService(root);
    const project = await service.importStoryboard(makeManifest(1));
    const refBytes = await colorPng("purple", "64x64");
    await rejectsHttp(service.addReference(project.id, "other" as never, "角色", { path: await tempUpload(root, refBytes) }), 400, /类型/);
    for (const name of ["", "   ", "名".repeat(41), "角" + String.fromCharCode(10) + "色", "角" + String.fromCharCode(0) + "色", "角" + String.fromCharCode(127) + "色"]) {
      await rejectsHttp(service.addReference(project.id, "character", name, { path: await tempUpload(root, refBytes) }), 400, /名称/);
    }
    await rejectsHttp(service.addReference(project.id, "character", "空文件", { path: await tempUpload(root, Buffer.alloc(0)) }), 400, /10 MB|大于 0/);
    await rejectsHttp(service.addReference(project.id, "character", "文本", { path: await tempUpload(root, Buffer.from("not a png file")) }), 400, /PNG/);
    await rejectsHttp(service.addReference(project.id, "character", "超大", { path: await tempUpload(root, Buffer.alloc(10 * 1024 * 1024 + 1)) }), 400, /10 MB/);
    await rejectsHttp(service.addReference(project.id, "character", "缺失", { path: join(root, "missing.png") }), 400, /上传失败/);
    assert.equal((await service.get(project.id)).references, undefined);
    assert.equal(await exists(join(root, project.id, "references")), false);

    const names = ["角色A", "角色B", "角色C", "角色D", "风格E", "风格F", "风格G", "名".repeat(40)];
    let current = await service.get(project.id);
    for (const [index, name] of names.entries()) {
      const kind = index < 4 ? "character" : "style";
      current = await service.addReference(project.id, kind, name, { path: await tempUpload(root, refBytes) });
      assert.equal(current.references?.length, index + 1);
      const added = current.references![current.references!.length - 1];
      assert.equal(added.name, name.trim());
      assert.equal(added.kind, kind);
      assert.deepEqual(await readFile(join(root, project.id, "references", `${added.id}.png`)), refBytes);
      assert.deepEqual(await readFile(await service.referenceFile(project.id, added.id)), refBytes);
    }
    assert.equal(current.references!.length, 8);
    const ninthUpload = await tempUpload(root, refBytes);
    await rejectsHttp(service.addReference(project.id, "character", "第九张", { path: ninthUpload }), 400, /最多添加 8 张/);
    await rm(ninthUpload, { force: true });

    const copy = await service.duplicate(project.id);
    assert.notEqual(copy.id, project.id);
    assert.deepEqual(copy.references, current.references);
    for (const reference of current.references!) {
      assert.deepEqual(await readFile(join(root, copy.id, "references", `${reference.id}.png`)), refBytes);
      assert.deepEqual(await readFile(join(root, project.id, "references", `${reference.id}.png`)), refBytes);
    }

    const generatedBytes = await colorPng("orange", "1024x1024");
    const redrawnBytes = await colorPng("cyan", "1024x1024");
    let requestCount = 0;
    const sentFiles: string[][] = [];
    const prompts: string[] = [];
    const fetchMock = context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
      assert.equal(String(address), "https://provider.example/v1/images/edits");
      assert.equal(init?.method, "POST");
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer ref-secret");
      assert.ok(init?.body instanceof FormData);
      const form = init.body as FormData;
      assert.equal(form.get("model"), "image-model");
      assert.equal(form.get("size"), "1024x1024");
      assert.equal(form.get("quality"), "medium");
      assert.equal(form.get("output_format"), "png");
      assert.equal(form.get("n"), "1");
      const files = form.getAll("image[]").map((item) => item as File);
      sentFiles.push(files.map((file) => file.name));
      prompts.push(String(form.get("prompt")));
      const expectedReferenceSize = refBytes.length;
      for (const file of files) assert.equal(file.size, file.name.startsWith("reference-") ? expectedReferenceSize : generatedBytes.length);
      assert.deepEqual(Buffer.from(await files[0].arrayBuffer()), refBytes);
      if (files.length > 8) assert.deepEqual(Buffer.from(await files[8].arrayBuffer()), generatedBytes);
      const output = requestCount++ === 0 ? generatedBytes : redrawnBytes;
      return Response.json({ data: [{ b64_json: output.toString("base64") }] });
    });
    const imageCredentials: PlannerCredentials = { baseUrl: "https://provider.example/v1", apiKey: "ref-secret", model: "image-model", imageApi: "images" };
    await service.generate(project.id, imageCredentials);
    await service.waitForIdle(project.id);
    let done = await service.get(project.id);
    assert.equal(done.status, "complete", done.error);
    assert.deepEqual(await readFile(join(root, project.id, "frames", "frame-0001.png")), generatedBytes);
    assert.deepEqual(sentFiles[0], names.map((_, index) => `reference-${index + 1}.png`));
    for (const [index, name] of names.entries()) {
      assert.ok(prompts[0].includes(`reference-${index + 1}.png 为${index < 4 ? "角色" : "风格"}参考「${name}」`));
    }
    assert.match(prompts[0], /角色\/风格参考图/);

    await service.regenerate(project.id, 1, { ...imageCredentials, prompt: "改成夜色背景" });
    await service.waitForIdle(project.id);
    done = await service.get(project.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.frames[0].revision, 1);
    assert.deepEqual(await readFile(join(root, project.id, "frames", "frame-0001.png")), redrawnBytes);
    assert.deepEqual(sentFiles[1], [...names.map((_, index) => `reference-${index + 1}.png`), "frame-0001.png"]);
    assert.match(prompts[1], /改成夜色背景/);
    assert.match(prompts[1], /角色\/风格参考图/);
    assert.equal(requestCount, 2);
    fetchMock.mock.restore();

    const removedReference = current.references![2];
    const afterRemove = await service.removeReference(project.id, removedReference.id);
    assert.equal(afterRemove.references?.length, 7);
    assert.equal(afterRemove.references!.some((item) => item.id === removedReference.id), false);
    assert.equal(await exists(join(root, project.id, "references", `${removedReference.id}.png`)), false);
    await rejectsHttp(service.referenceFile(project.id, removedReference.id), 404, /参考图不存在/);
    await rejectsHttp(service.removeReference(project.id, randomUUID()), 404, /参考图不存在/);
    for (const reference of afterRemove.references!) {
      assert.deepEqual(await readFile(await service.referenceFile(project.id, reference.id)), refBytes);
    }
    for (const reference of afterRemove.references!) await service.removeReference(project.id, reference.id);
    const cleared = await service.get(project.id);
    assert.equal(cleared.references, undefined);
    assert.deepEqual((await readdir(join(root, project.id, "references"))).filter((name) => name.endsWith(".png")), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("请求日志环形缓冲上限 200、失败记录脱敏且暂停不计入日志", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-request-log-"));
  try {
    const service = new AnimeService(root);
    let handler: (address: RequestInfo | URL, init?: RequestInit) => Promise<Response> = async () =>
      Response.json({ choices: [{ message: { content: JSON.stringify({ ok: true }) } }] });
    const fetchMock = context.mock.method(globalThis, "fetch", (address: RequestInfo | URL, init?: RequestInit) => handler(address, init));
    const planner = { baseUrl: "https://log.example/v1", apiKey: "log-secret-key", model: "writer" };
    for (let index = 0; index < 205; index++) {
      const result = await service.checkTextModel({ ...planner, model: `model-${index}` }, new AbortController().signal);
      assert.deepEqual(result, { supported: true });
    }
    const logs = service.listRequestLogs();
    assert.equal(logs.length, 200);
    assert.equal(logs[0].model, "model-204");
    assert.equal(logs[199].model, "model-5");
    assert.equal(logs.every((entry, index) => entry.model === `model-${204 - index}`), true);
    assert.deepEqual(logs.map((entry) => entry.status), Array(200).fill(200));
    assert.equal(logs[0].endpoint, "chat/completions");
    assert.equal(logs[0].host, "log.example");
    assert.equal(logs[0].ok, true);
    assert.equal(typeof logs[0].durationMs, "number");
    assert.ok(logs[0].durationMs >= 0);
    assert.equal(Number.isNaN(Date.parse(logs[0].time)), false);

    const failureSecret = "log-secret-key";
    handler = async () => Response.json({ error: { message: `denied for ${failureSecret} at 10:00` } }, { status: 401 });
    await rejectsHttp(service.checkTextModel(planner, new AbortController().signal), 400, /HTTP 401/);
    const afterFailure = service.listRequestLogs();
    assert.equal(afterFailure.length, 200);
    assert.equal(afterFailure[0].ok, false);
    assert.equal(afterFailure[0].status, 401);
    assert.equal(afterFailure[0].model, "writer");
    assert.equal(afterFailure[0].endpoint, "chat/completions");
    assert.equal(typeof afterFailure[0].durationMs, "number");
    assert.ok(afterFailure[0].durationMs >= 0);
    assert.match(afterFailure[0].error ?? "", /\[已隐藏\]/);
    assert.match(afterFailure[0].error ?? "", /denied for \[已隐藏\]/);
    assert.equal(JSON.stringify(afterFailure).includes(failureSecret), false);
    const errorFromCheck = await service.checkTextModel(planner, new AbortController().signal).catch((error: unknown) => error);
    assert.match((errorFromCheck as Error).message, /denied for \[已隐藏\]/);
    assert.equal((errorFromCheck as Error).message.includes(failureSecret), false);

    const beforeAbort = service.listRequestLogs();
    let requestStarted!: () => void;
    const started = new Promise<void>((resolve) => { requestStarted = resolve; });
    handler = (_address, init) => new Promise<Response>((_resolve, reject) => {
      requestStarted();
      const signal = init?.signal;
      const abort = () => reject(Object.assign(new Error(`aborted ${failureSecret}`), { name: "AbortError" }));
      if (signal?.aborted) abort(); else signal?.addEventListener("abort", abort, { once: true });
    });
    const controller = new AbortController();
    const running = service.continueStory("小猫继续前进", planner, controller.signal);
    await started;
    controller.abort();
    await assert.rejects(running);
    assert.deepEqual(service.listRequestLogs(), beforeAbort);
    await rejectsHttp(service.continueStory("   ", planner, new AbortController().signal), 400, /剧情/);
    assert.deepEqual(service.listRequestLogs(), beforeAbort);
    fetchMock.mock.restore();
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("重试分类覆盖可重试与不可重试状态、网络与超时且耗尽后保留最后错误", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-retry-edge-"));
  const previousDelay = process.env.ANIME_RETRY_DELAY_MS;
  process.env.ANIME_RETRY_DELAY_MS = "1";
  try {
    const service = new AnimeService(root);
    type Behavior = { kind: "status"; status: number; message: string } | { kind: "reject"; error: Error } | { kind: "sequence" };
    let behavior: Behavior = { kind: "status", status: 500, message: "init" };
    let attempts = 0;
    const fetchMock = context.mock.method(globalThis, "fetch", async () => {
      attempts++;
      if (behavior.kind === "reject") throw behavior.error;
      if (behavior.kind === "sequence") {
        if (attempts === 1) return Response.json({ error: { message: "first-failure" } }, { status: 503 });
        if (attempts === 2) return Response.json({ error: { message: "second-failure" } }, { status: 502 });
        return Response.json({ error: { message: "last-failure" } }, { status: 429 });
      }
      return Response.json({ error: { message: behavior.message } }, { status: behavior.status });
    });
    const planner = { baseUrl: "https://retry.example/v1", apiKey: "retry-secret", model: "writer" };
    const runPlanning = async () => {
      attempts = 0;
      const created = await service.create({ prompt: "重试分类测试", style: "水彩", frameCount: 1, fps: 24, size: "1024x1024", planner });
      await service.waitForIdle(created.id);
      return service.get(created.id);
    };
    for (const status of [408, 425, 429, 500, 502, 503, 504, 529]) {
      behavior = { kind: "status", status, message: `retry-${status}` };
      const project = await runPlanning();
      assert.equal(attempts, 3, `HTTP ${status} 应重试两次共三次请求`);
      assert.equal(project.status, "failed");
      assert.match(project.error, new RegExp(`HTTP ${status}`));
      assert.match(project.error, new RegExp(`retry-${status}`));
    }
    for (const status of [400, 401, 404, 409, 422]) {
      behavior = { kind: "status", status, message: `permanent-${status}` };
      const project = await runPlanning();
      assert.equal(attempts, 1, `HTTP ${status} 不应重试`);
      assert.equal(project.status, "failed");
      assert.match(project.error, new RegExp(`HTTP ${status}`));
    }
    behavior = { kind: "reject", error: new TypeError("fetch failed") };
    let project = await runPlanning();
    assert.equal(attempts, 3);
    assert.equal(project.status, "failed");
    assert.match(project.error, /fetch failed/);
    behavior = { kind: "reject", error: Object.assign(new Error("socket reset"), { cause: { code: "ECONNRESET" } }) };
    project = await runPlanning();
    assert.equal(attempts, 3);
    assert.equal(project.status, "failed");
    assert.match(project.error, /socket reset/);
    behavior = { kind: "reject", error: Object.assign(new Error("请求超时"), { name: "TimeoutError" }) };
    project = await runPlanning();
    assert.equal(attempts, 3);
    assert.equal(project.status, "failed");
    assert.match(project.error, /超时/);
    behavior = { kind: "sequence" };
    project = await runPlanning();
    assert.equal(attempts, 3);
    assert.equal(project.status, "failed");
    assert.match(project.error, /HTTP 429.*last-failure/);
    assert.equal(project.error.includes("first-failure"), false);
    assert.equal(project.error.includes("second-failure"), false);
    fetchMock.mock.restore();
  } finally {
    if (previousDelay === undefined) delete process.env.ANIME_RETRY_DELAY_MS; else process.env.ANIME_RETRY_DELAY_MS = previousDelay;
    await rm(root, { recursive: true, force: true });
  }
});

test("制作记录更新校验标题标签边界，运行与归档时拒绝写入", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-record-edge-"));
  try {
    const service = new AnimeService(root);
    const project = await service.importStoryboard(makeManifest(1));
    for (const title of ["", "   ", "标".repeat(101), "标" + String.fromCharCode(10) + "题", "标" + String.fromCharCode(0) + "题", "标" + String.fromCharCode(127) + "题", 123 as unknown as string]) {
      await rejectsHttp(service.updateProject(project.id, { title }), 400, /标题/);
    }
    const longTitle = "标".repeat(100);
    assert.equal((await service.updateProject(project.id, { title: longTitle })).title, longTitle);
    assert.equal((await service.updateProject(project.id, { title: "  黄昏天台  " })).title, "黄昏天台");
    await rejectsHttp(service.updateProject(project.id, { tags: Array.from({ length: 13 }, (_, index) => `t${index}`) }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: ["x".repeat(21)] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: ["a" + String.fromCharCode(1) + "b"] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: ["a" + String.fromCharCode(10) + "b"] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: ["a" + String.fromCharCode(127) + "b"] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: "tag" as never }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: [1 as never] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: [""] }), 400, /标签/);
    await rejectsHttp(service.updateProject(project.id, { tags: ["###"] }), 400, /标签/);

    const normalized = await service.updateProject(project.id, { tags: [" #黄昏 ", "##夜景", "黄昏", "夜景", " 夜景 "] });
    assert.deepEqual(normalized.tags, ["黄昏", "夜景"]);
    const twelve = await service.updateProject(project.id, { tags: Array.from({ length: 12 }, (_, index) => `标签${index}`) });
    assert.equal(twelve.tags?.length, 12);
    assert.equal(twelve.title, "黄昏天台");
    const cleared = await service.updateProject(project.id, { tags: [] });
    assert.deepEqual(cleared.tags, []);
    assert.equal(cleared.title, "黄昏天台");
    const persisted = await new AnimeService(root).get(project.id);
    assert.deepEqual(persisted.tags, []);
    assert.equal(persisted.title, "黄昏天台");
    const beforeNoop = await service.get(project.id);
    const noop = await service.updateProject(project.id, {});
    assert.equal(noop.updatedAt, beforeNoop.updatedAt);
    assert.equal(noop.title, beforeNoop.title);
    assert.deepEqual(noop.tags, beforeNoop.tags);

    const running = await service.importStoryboard(makeManifest(1));
    const outputPng = await colorPng("red", "1024x1024");
    let releaseFetch!: () => void;
    const fetchGate = new Promise<void>((resolve) => { releaseFetch = resolve; });
    let fetchStarted!: () => void;
    const started = new Promise<void>((resolve) => { fetchStarted = resolve; });
    const fetchMock = context.mock.method(globalThis, "fetch", async () => {
      fetchStarted();
      await fetchGate;
      return Response.json({ data: [{ b64_json: outputPng.toString("base64") }] });
    });
    await service.generate(running.id, { baseUrl: "https://provider.example/v1", apiKey: "record-secret", model: "image-model", imageApi: "images" });
    await started;
    await rejectsHttp(service.updateProject(running.id, { title: "运行中不可改" }), 409, /处理或归档/);
    await rejectsHttp(service.updateProject(running.id, { tags: ["运行中"] }), 409, /处理或归档/);
    releaseFetch();
    await service.waitForIdle(running.id);
    fetchMock.mock.restore();
    const finished = await service.get(running.id);
    assert.equal(finished.status, "complete", finished.error);
    assert.equal((await service.updateProject(running.id, { title: "完成后可改" })).title, "完成后可改");

    const archived = await seedProject(root, ["blue"]);
    const archiveService = new AnimeService(root);
    const originalWrite = fileSystem.writeFile;
    let releaseArchive!: () => void;
    const archiveGate = new Promise<void>((resolve) => { releaseArchive = resolve; });
    let storyboardWriting!: () => void;
    const archiveStarted = new Promise<void>((resolve) => { storyboardWriting = resolve; });
    const writeMock = context.mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (String(args[0]).endsWith("storyboard.json")) { storyboardWriting(); await archiveGate; }
      return originalWrite(...args);
    });
    const archiving = archiveService.archive(archived.id);
    try {
      await archiveStarted;
      await rejectsHttp(archiveService.updateProject(archived.id, { title: "归档中不可改" }), 409, /处理或归档/);
    } finally {
      releaseArchive();
      try { await archiving; } finally { writeMock.mock.restore(); }
    }
    assert.equal((await archiveService.updateProject(archived.id, { title: "归档后可改" })).title, "归档后可改");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("任务队列仅含活跃/暂停/失败任务，按更新时间倒序并截断 40 条", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-tasks-edge-"));
  try {
    const service = new AnimeService(root);
    const ids: string[] = [];
    for (let index = 0; index < 45; index++) {
      const project = await service.importStoryboard(makeManifest(1));
      ids.push(project.id);
    }
    await service.list();
    const store = storedProjects(service);
    const base = Date.parse("2026-01-01T00:00:00.000Z");
    const statuses: AnimeProject["status"][] = ["planning", "generating", "exporting", "failed", "paused"];
    for (let index = 0; index < 45; index++) {
      const stored = store.get(ids[index])!;
      stored.updatedAt = new Date(base + index * 1000).toISOString();
      if (index === 43) stored.status = "ready";
      else if (index === 44) stored.status = "complete";
      else stored.status = statuses[index % statuses.length];
    }
    const newest = store.get(ids[42])!;
    Object.assign(newest, { status: "failed", directHtml: true, videoReady: true, completedFrames: 1, title: "最新失败任务" });
    const planningEmpty = store.get(ids[41])!;
    Object.assign(planningEmpty, { status: "planning", frames: [], directHtml: undefined, videoReady: false, completedFrames: 0 });
    const tasks = await service.tasks();
    assert.equal(tasks.length, 40);
    assert.equal(tasks[0].id, ids[42]);
    assert.equal(tasks[0].status, "failed");
    assert.equal(tasks[0].title, "最新失败任务");
    assert.equal(tasks[0].framesReady, true);
    assert.equal(tasks[0].videoReady, true);
    assert.equal(tasks[0].directHtml, true);
    assert.equal(tasks[0].frameCount, 1);
    assert.equal(tasks[0].fps, 4);
    assert.equal(tasks[0].size, "1024x1024");
    assert.equal(tasks[0].plannedFrames, undefined);
    assert.equal(tasks[0].regeneratingFrame, undefined);
    assert.equal(tasks[0].error, "");
    const planningTask = tasks.find((task) => task.id === ids[41]);
    assert.ok(planningTask);
    assert.equal(planningTask?.status, "planning");
    assert.equal(planningTask?.framesReady, false);
    assert.equal(planningTask?.videoReady, false);
    assert.equal(planningTask?.directHtml, false);
    assert.equal(planningTask?.frameCount, 1);
    assert.deepEqual(tasks.map((task) => task.id), ids.slice(3, 43).reverse());
    assert.equal(tasks.some((task) => task.id === ids[0] || task.id === ids[1] || task.id === ids[2]), false);
    assert.equal(tasks.some((task) => task.id === ids[43] || task.id === ids[44]), false);
    assert.deepEqual(new Set(tasks.map((task) => task.status)), new Set(statuses));
    assert.ok(tasks.every((task) => typeof task.framesReady === "boolean" && typeof task.videoReady === "boolean" && typeof task.directHtml === "boolean"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("批量删除逐项返回成功/失败/残留状态，并保全剪辑与上下文引用", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-remove-edge-"));
  try {
    const source = await seedProject(root, ["red"], { fps: 2 });
    const sourceFrame = await readFile(join(root, source.id, "frames", "frame-0001.png"));
    const sourceBytes = await readFile(join(root, source.id, "project.json"), "utf8");
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const next = await anime.importStoryboard(makeManifest(1));
    await anime.updateContext(next.id, { projectId: source.id, instruction: "续篇要求" });
    const edit = await edits.create({ title: "引用剪辑", fps: 2, size: "1024x1024", clips: [{ id: "clip-1", projectId: source.id, sourceFps: 2, startFrame: 1, endFrame: 1, speed: 1 }] });
    const first = await edits.removeProjects([source.id, next.id, "missing-id", source.id]);
    assert.deepEqual(first.deleted, [next.id]);
    assert.deepEqual(first.retained, []);
    assert.equal(first.failed.length, 2);
    assert.equal(first.failed[0].id, source.id);
    assert.match(first.failed[0].message, /后续片段/);
    assert.equal(first.failed[1].id, "missing-id");
    assert.match(first.failed[1].message, /任务不存在/);
    assert.deepEqual(await readFile(join(root, source.id, "frames", "frame-0001.png")), sourceFrame);
    assert.equal(await exists(join(root, next.id)), false);
    assert.equal((await anime.list()).some((item) => item.id === source.id), true);

    const protectedByEdit = await edits.removeProjects([source.id]);
    assert.deepEqual(protectedByEdit.deleted, []);
    assert.deepEqual(protectedByEdit.retained, []);
    assert.equal(protectedByEdit.failed.length, 1);
    assert.equal(protectedByEdit.failed[0].id, source.id);
    assert.match(protectedByEdit.failed[0].message, /引用剪辑/);
    assert.deepEqual(await readFile(join(root, source.id, "frames", "frame-0001.png")), sourceFrame);
    assert.equal(await readFile(join(root, source.id, "project.json"), "utf8"), sourceBytes);
    assert.equal((await edits.get(edit.id)).title, "引用剪辑");

    const updatedEdit = await edits.update(edit.id, { title: edit.title, fps: edit.fps, size: edit.size, clips: [], revision: edit.revision });
    assert.equal(updatedEdit.revision, edit.revision + 1);
    const removed = await edits.removeProjects([source.id, "another-missing"]);
    assert.deepEqual(removed.deleted, [source.id]);
    assert.deepEqual(removed.retained, []);
    assert.equal(removed.failed.length, 1);
    assert.equal(removed.failed[0].id, "another-missing");
    assert.equal(await exists(join(root, source.id)), false);
    await rejectsHttp(anime.get(source.id), 404, /任务不存在/);

    const retainedProject = await anime.importStoryboard(makeManifest(1));
    const originalRm = fileSystem.rm;
    const rmMock = context.mock.method(fileSystem, "rm", async (...args: Parameters<typeof fileSystem.rm>) => {
      if (String(args[0]).includes(".deleted-")) throw Object.assign(new Error("simulated lock"), { code: "EPERM" });
      return originalRm(...args);
    });
    let retainedResult!: { deleted: string[]; failed: Array<{ id: string; message: string }>; retained: string[] };
    try {
      retainedResult = await edits.removeProjects([retainedProject.id]);
    } finally {
      rmMock.mock.restore();
    }
    assert.deepEqual(retainedResult.deleted, [retainedProject.id]);
    assert.deepEqual(retainedResult.retained, [retainedProject.id]);
    assert.deepEqual(retainedResult.failed, []);
    assert.equal((await anime.list()).some((item) => item.id === retainedProject.id), false);
    assert.equal(await exists(join(root, `.deleted-${retainedProject.id}`)), true);
    await originalRm(join(root, `.deleted-${retainedProject.id}`), { recursive: true, force: true });
    assert.deepEqual(await edits.removeProjects([]), { deleted: [], failed: [], retained: [] });
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("帧缩略图处理未生成帧、缓存复用、重绘恢复新版本与源帧缺失", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-thumb-edge-"));
  try {
    const seeded = await seedProject(root, ["red", "blue"], { completed: 1, status: "paused" });
    const service = new AnimeService(root);
    await rejectsHttp(service.frameThumbnail(seeded.id, 0), 404, /尚未生成/);
    await rejectsHttp(service.frameThumbnail(seeded.id, 2), 404, /尚未生成/);
    await rejectsHttp(service.frameThumbnail(seeded.id, 3), 404, /尚未生成/);
    await rejectsHttp(service.frameThumbnail(seeded.id, 1.5), 404, /尚未生成/);
    await rejectsHttp(service.frameFile(seeded.id, 2), 404, /尚未生成/);
    await rejectsHttp(service.frameHistory(seeded.id, 2), 404, /尚未生成/);

    const thumbV0 = await service.frameThumbnail(seeded.id, 1);
    assert.equal(thumbV0, join(root, seeded.id, "frames", "thumbs", "frame-0001-v0.png"));
    const thumbBytes = await readFile(thumbV0);
    assert.equal(thumbBytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(thumbBytes.readUInt32BE(16), 320);
    assert.equal(thumbBytes.readUInt32BE(20), 320);
    const sentinel = Buffer.from("cached-thumbnail-sentinel");
    await writeFile(thumbV0, sentinel);
    assert.equal(await service.frameThumbnail(seeded.id, 1), thumbV0);
    assert.deepEqual(await readFile(thumbV0), sentinel);
    await rm(thumbV0);
    const [parallelA, parallelB] = await Promise.all([service.frameThumbnail(seeded.id, 1), service.frameThumbnail(seeded.id, 1)]);
    assert.equal(parallelA, thumbV0);
    assert.equal(parallelB, thumbV0);
    assert.equal((await readFile(thumbV0)).readUInt32BE(16), 320);

    const green = await colorPng("green", "1024x1024");
    context.mock.method(globalThis, "fetch", async (_address: RequestInfo | URL, init?: RequestInit) => {
      const form = init?.body as FormData;
      assert.deepEqual(form.getAll("image[]").map((item) => (item as File).name), ["frame-0001.png"]);
      return Response.json({ data: [{ b64_json: green.toString("base64") }] });
    });
    const credentials: PlannerCredentials = { baseUrl: "https://provider.example/v1", apiKey: "thumb-secret", model: "image-model", imageApi: "images" };
    await service.regenerate(seeded.id, 1, { ...credentials, prompt: "换成绿色" });
    await service.waitForIdle(seeded.id);
    const redrawn = await service.get(seeded.id);
    assert.equal(redrawn.status, "paused", redrawn.error);
    assert.equal(redrawn.error, "");
    assert.equal(redrawn.frames[0].revision, 1);
    assert.deepEqual(await readFile(join(root, seeded.id, "frames", "frame-0001.png")), green);
    assert.equal(await exists(thumbV0), false);
    const thumbV1 = await service.frameThumbnail(seeded.id, 1);
    assert.equal(thumbV1, join(root, seeded.id, "frames", "thumbs", "frame-0001-v1.png"));
    assert.equal((await readFile(thumbV1)).readUInt32BE(16), 320);

    const restored = await service.restoreFrameVersion(seeded.id, 1, 0);
    assert.equal(restored.frames[0].revision, 2);
    assert.equal(await exists(thumbV1), false);
    const thumbV2 = await service.frameThumbnail(seeded.id, 1);
    assert.equal(thumbV2, join(root, seeded.id, "frames", "thumbs", "frame-0001-v2.png"));
    assert.equal((await readFile(thumbV2)).readUInt32BE(16), 320);
    assert.deepEqual(await readFile(join(root, seeded.id, "frames", "frame-0001.png")), await colorPng("red"));

    await rm(join(root, seeded.id, "frames", "frame-0001.png"));
    assert.equal(await service.frameThumbnail(seeded.id, 1), thumbV2);
    assert.equal(await exists(thumbV2), true);

    const missingSource = await seedProject(root, ["red"], { completed: 1 });
    const missingService = new AnimeService(root);
    await rm(join(root, missingSource.id, "frames", "frame-0001.png"));
    await assert.rejects(() => missingService.frameThumbnail(missingSource.id, 1), /FFmpeg|失败/);
    const missingThumbsDir = join(root, missingSource.id, "frames", "thumbs");
    assert.deepEqual(await readdir(missingThumbsDir).catch(() => [] as string[]), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});
