import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { AnimeLibraryService } from "./anime-library.service";
import { AnimeService, runFfmpeg } from "./anime.service";
import type { AnimeProject } from "./anime.types";
import type { LocalDiffusionService } from "./local-diffusion.service";

async function fixturePng(file: string, color = "red", size = "64x64") {
  await runFfmpeg(["-y", "-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", file]);
  return readFile(file);
}

function localManifest(frameCount = 2) {
  return {
    title: "本地测试片段", consistency: "固定角色与画幅", prompt: "测试画面", style: "水彩动画", frameCount, fps: 4, size: "1536x864",
    frames: Array.from({ length: frameCount }, (_, index) => ({ index: index + 1, prompt: `第 ${index + 1} 帧` })),
  };
}

test("素材库上传校验、图片读取、删除与复制为片段参考图", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-library-"));
  try {
    const library = new AnimeLibraryService(root);
    const upload = join(root, "upload.png");
    const bytes = await fixturePng(upload, "red");
    const asset = await library.add("character", "银发少女", "主角设定", "主角, 银发", { path: upload });
    assert.equal(asset.kind, "character");
    assert.equal(asset.width, 64);
    assert.equal(asset.height, 64);
    assert.deepEqual(asset.tags, ["主角", "银发"]);
    assert.equal(asset.description, "主角设定");
    assert.equal((await library.list()).length, 1);
    assert.deepEqual(await library.imageBytes(asset.id), bytes);
    assert.equal((await new AnimeLibraryService(root).list())[0].id, asset.id);

    const invalidKind = join(root, "invalid-kind.png");
    await writeFile(invalidKind, bytes);
    await assert.rejects(() => library.add("bad" as never, "坏类型", "", "", { path: invalidKind }), /素材类型/);
    const badPng = join(root, "bad.png");
    await writeFile(badPng, "not a png");
    await assert.rejects(() => library.add("style", "坏图", "", "", { path: badPng }), /有效的 PNG/);
    await assert.rejects(() => library.add("style", "", "", "", { path: join(root, "missing.png") }), /素材名称/);

    const anime = new AnimeService(root, library);
    const project = await anime.importStoryboard({
      title: "参考图导入", consistency: "银发少女", prompt: "测试画面", style: "水彩动画", frameCount: 1, fps: 4, size: "1024x1024",
      frames: [{ index: 1, prompt: "第一帧" }],
    });
    const referenced = await anime.addReferenceFromLibrary(project.id, { assetId: asset.id });
    const reference = referenced.references?.[0];
    assert.ok(reference);
    assert.equal(reference.libraryId, asset.id);
    assert.equal(reference.kind, "character");
    assert.equal(reference.name, "银发少女");
    assert.deepEqual(await readFile(await anime.referenceFile(project.id, reference.id)), bytes);
    await assert.rejects(() => anime.addReferenceFromLibrary(project.id, { assetId: "not-a-uuid" }), /选择素材库中的素材/);

    await library.remove(asset.id);
    assert.deepEqual(await library.list(), []);
    await assert.rejects(() => library.get(asset.id), /素材不存在/);
    await assert.rejects(() => anime.addReferenceFromLibrary(project.id, { assetId: asset.id }), /素材不存在/);
    assert.deepEqual(await readFile(await anime.referenceFile(project.id, reference.id)), bytes);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("原画一致性检查与本地扩散验收档位评估", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-consistency-"));
  try {
    const service = new AnimeService(root);
    const project = await service.importStoryboard(localManifest(2));
    const framesDir = join(root, project.id, "frames");
    await mkdir(framesDir, { recursive: true });
    await fixturePng(join(framesDir, "frame-0001.png"), "red");
    await fixturePng(join(framesDir, "frame-0002.png"), "red");
    const internal = service as unknown as { projects: Map<string, AnimeProject> };
    internal.projects.get(project.id)!.completedFrames = 2;
    const report = await service.consistency(project.id);
    assert.equal(report.projectId, project.id);
    assert.equal(report.frameCount, 2);
    assert.equal(report.frames.length, 2);
    assert.ok(report.consistencyScore >= 0 && report.consistencyScore <= 100);
    assert.ok(report.averageSimilarity >= 0);

    const empty = await service.importStoryboard(localManifest(1));
    await assert.rejects(() => service.consistency(empty.id), /暂无已完成原画可检查一致性/);

    const target = { score: 80, sharpness: 70, contrast: 60, colorfulness: 50, meanLuma: 0.5, clipping: 0.01 };
    const candidate = { score: 79.5, sharpness: 65, contrast: 55, colorfulness: 45, meanLuma: 0.52, clipping: 0.015 };
    const accepted = service.evaluateLocalAcceptance({ target, candidate, profile: "natural" });
    assert.equal(accepted.accepted, true);
    assert.equal(accepted.profile, "natural");
    assert.equal(accepted.rejected.length, 0);
    const rejected = service.evaluateLocalAcceptance({ target, candidate: { ...candidate, score: 10, sharpness: 10 }, profile: "vivid" });
    assert.equal(rejected.accepted, false);
    assert.ok(rejected.rejected.some((item) => item.startsWith("score")));
    assert.throws(() => service.evaluateLocalAcceptance(null), /请提供验收指标/);
    assert.throws(() => service.evaluateLocalAcceptance({ target, candidate, profile: "unknown" }), /验收档位/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("本地扩散队列暂停、继续与本地重绘状态流转", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-local-state-"));
  try {
    const rawFile = join(root, "raw.png");
    const rawPng = await fixturePng(rawFile, "green", "448x256");
    const calls: Array<{ seed?: number; prompt: string; width?: number; height?: number }> = [];
    let blockFirst = true;
    let notifyStarted!: () => void;
    const firstStarted = new Promise<void>((resolve) => { notifyStarted = resolve; });
    const local = {
      status: async () => ({ ready: true, issues: [] }),
      generate: async (options: { outFile: string; prompt: string; seed?: number; width?: number; height?: number; signal?: AbortSignal }) => {
        calls.push({ prompt: options.prompt, seed: options.seed, width: options.width, height: options.height });
        if (blockFirst) {
          blockFirst = false;
          notifyStarted();
          await new Promise<void>((_, reject) => {
            if (options.signal?.aborted) { reject(new Error("已暂停")); return; }
            options.signal?.addEventListener("abort", () => reject(new Error("已暂停")), { once: true });
          });
        }
        options.signal?.throwIfAborted?.();
        await mkdir(dirname(options.outFile), { recursive: true });
        await writeFile(options.outFile, rawPng);
        return { outputFile: options.outFile, elapsedMs: 1, logs: "" };
      },
      upscale: async () => { throw new Error("关闭超分时不应调用超分模型"); },
    } as unknown as LocalDiffusionService;
    const service = new AnimeService(root, undefined, local);
    let createdId = "";
    try {
      const created = await service.createLocal({
        prompt: "银发少女在樱花树下", style: "日系动画", frameCount: 2, fps: 4, size: "1536x864",
        localDiffusion: { steps: 2, cfg: 7, seed: 42, upscale: false, continueFromPrevious: false },
      });
      createdId = created.id;
      await firstStarted;
      const paused = await service.pause(created.id);
      assert.equal(paused.status, "paused");
      assert.equal(paused.completedFrames, 0);

      await service.generateLocal(created.id);
      await service.waitForIdle(created.id);
      const completed = await service.get(created.id);
      assert.equal(completed.status, "complete", completed.error);
      assert.equal(completed.completedFrames, 2);
      assert.equal(completed.videoReady, true);
      assert.equal(completed.localSeeds?.["1"], 42);
      assert.equal(completed.localSeeds?.["2"], 43);
      assert.equal(calls.length, 3);
      const frameBytes = await readFile(join(root, created.id, "frames", "frame-0001.png"));
      assert.equal(`${frameBytes.readUInt32BE(16)}x${frameBytes.readUInt32BE(20)}`, "1536x864");
      assert.ok((await stat(await service.videoFile(created.id))).size > 0);

      const estimate = await service.estimate(created.id);
      assert.equal(estimate.local, true);
      assert.equal(estimate.imageCalls, 0);
      assert.equal(estimate.pendingFrames, 0);
      assert.equal(estimate.estimatedCost, 0);

      await service.regenerateLocal(created.id, { indices: [1], prompt: "改为回眸", seed: 900, steps: 1 });
      await service.waitForIdle(created.id);
      const afterRegenerate = await service.get(created.id);
      assert.equal(afterRegenerate.frames[0].revision, 1);
      assert.equal(afterRegenerate.videoReady, false);
      assert.equal(calls.length, 4);
      assert.equal(calls[calls.length - 1].seed, 900);
      assert.match(calls[calls.length - 1].prompt, /改为回眸/);
      assert.ok((await stat(join(root, created.id, "frames", "history", "frame-0001-v0.png"))).size > 0);
      await assert.rejects(() => service.regenerateLocal(created.id, { indices: [9] }), /选择已经生成的原画重绘/);
    } finally {
      if (createdId) await service.pause(createdId).catch(() => undefined);
      if (createdId) await service.waitForIdle(createdId).catch(() => undefined);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
