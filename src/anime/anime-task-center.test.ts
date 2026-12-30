import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AnimeService } from "./anime.service";
import { AnimeDiagnosticsService } from "./anime-diagnostics.service";
import type { AnimeProject } from "./anime.types";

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

function makeManifest(frameCount = 2) {
  return {
    title: "故事模板测试片段", consistency: "蓝色短发少女，白色连衣裙，夏日校园背景，固定机位。", prompt: "少女站在夏日校园里。", style: "日系二维动画", frameCount, fps: 4, size: "1024x1024",
    frames: Array.from({ length: frameCount }, (_, index) => ({ index: index + 1, prompt: `第 ${index + 1} 帧动作` })),
  };
}

type InternalService = {
  projects: Map<string, AnimeProject>;
  start: (project: AnimeProject, operation: (signal: AbortSignal) => Promise<void>) => void;
};

const tick = () => new Promise<void>((resolve) => setImmediate(resolve));

test("任务中心按优先级使用并发槽位、取消排队任务并记录终态事件", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-task-center-"));
  try {
    const service = new AnimeService(root);
    await service.updateTaskCenterConfig({ concurrency: 1, pricePerFrame: 0.5, currency: "USD" });
    assert.equal(service.taskCenterConfig().concurrency, 1);
    const low = await service.importStoryboard(makeManifest());
    const normal = await service.importStoryboard(makeManifest());
    const high = await service.importStoryboard(makeManifest());
    await service.updateTaskControl(low.id, { priority: "low" });
    await service.updateTaskControl(normal.id, { priority: "normal", autoResume: true });
    await service.updateTaskControl(high.id, { priority: "high", budgetLimit: 5 });
    const internal = service as unknown as InternalService;
    const lowProject = internal.projects.get(low.id)!;
    const normalProject = internal.projects.get(normal.id)!;
    const highProject = internal.projects.get(high.id)!;
    for (const project of [lowProject, normalProject, highProject]) project.status = "generating";

    let releaseFirst!: () => void;
    const firstGate = new Promise<void>((resolve) => { releaseFirst = resolve; });
    const started: string[] = [];
    internal.start(lowProject, async () => { started.push("low"); await firstGate; lowProject.status = "complete"; });
    internal.start(normalProject, async () => { started.push("normal"); normalProject.status = "complete"; });
    internal.start(highProject, async () => { started.push("high"); highProject.status = "complete"; });
    await tick();
    assert.deepEqual(started, ["low"], "并发 1 时只有首个任务进入执行");

    const queuedTasks = await service.tasks();
    const highTask = queuedTasks.find((item) => item.id === high.id)!;
    const normalTask = queuedTasks.find((item) => item.id === normal.id)!;
    assert.equal(highTask.queued, true);
    assert.equal(highTask.queuePosition, 1, "高优先级任务排在队列首位");
    assert.equal(normalTask.queuePosition, 2);
    assert.equal(highTask.priority, "high");
    assert.equal(normalTask.autoResume, true);
    assert.equal(highTask.budgetLimit, 5);
    assert.equal(highTask.estimate.pendingFrames, 2);
    assert.equal(highTask.estimate.estimatedCost, 1);

    await service.pause(normal.id);
    const paused = await service.get(normal.id);
    assert.equal(paused.status, "paused");
    assert.equal(started.includes("normal"), false, "取消的排队任务不会执行实际操作");

    releaseFirst();
    await service.waitForIdle(low.id);
    await service.waitForIdle(high.id);
    assert.deepEqual(started, ["low", "high"]);
    assert.equal((await service.get(low.id)).status, "complete");
    assert.equal((await service.get(high.id)).status, "complete");
    assert.equal(service.taskCenterStatus().active, 0);
    assert.equal(service.taskCenterStatus().queued, 0);

    const events = service.taskEvents();
    assert.ok(events.some((event) => event.projectId === high.id && event.status === "complete"));
    assert.ok(events.some((event) => event.projectId === normal.id && event.status === "paused"));
    const lastSequence = events[events.length - 1].sequence;
    assert.equal(service.taskEvents(lastSequence).length, 0);

    const reloaded = new AnimeService(root);
    assert.deepEqual(reloaded.taskCenterConfig(), { concurrency: 1, pricePerFrame: 0.5, currency: "USD" });
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("任务预算保护与剩余帧估算阻止超限启动", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-task-budget-"));
  try {
    const service = new AnimeService(root);
    await service.updateTaskCenterConfig({ pricePerFrame: 2, currency: "CNY" });
    const project = await service.importStoryboard(makeManifest(3));
    await service.updateTaskControl(project.id, { budgetLimit: 1 });
    const estimate = await service.estimate(project.id);
    assert.equal(estimate.pendingFrames, 3);
    assert.equal(estimate.imageCalls, 3);
    assert.equal(estimate.estimatedCost, 6);
    assert.equal(estimate.currency, "CNY");
    assert.equal(estimate.budgetExceeded, true);
    await rejectsHttp(service.generate(project.id, { apiKey: "test-key", baseUrl: "https://provider.example/v1", model: "image-model", imageApi: "images" }), 400, /预算上限/);
    await service.updateTaskControl(project.id, { budgetLimit: 3 });
    assert.equal((await service.estimate(project.id)).budgetExceeded, false);
    await service.updateTaskControl(project.id, { budgetLimit: null });
    assert.equal((await service.get(project.id)).taskControl?.budgetLimit, undefined);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("故事模板支持内置只读、自定义保存与删除，示例数据永久可用", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-templates-"));
  try {
    const service = new AnimeService(root);
    const initial = await service.listPromptTemplates();
    assert.ok(initial.length >= 4);
    assert.ok(initial.every((item) => item.builtin === true));
    await rejectsHttp(service.removePromptTemplate(initial[0].id), 400, /内置模板/);
    await rejectsHttp(service.savePromptTemplate({ name: "", prompt: "a", style: "", frameCount: 4, fps: 4, size: "1024x1024" }), 400, /模板名称/);
    await rejectsHttp(service.savePromptTemplate({ name: "无效", prompt: "a", style: "", frameCount: 0, fps: 4, size: "1024x1024" }), 400, /无效/);
    const created = await service.savePromptTemplate({ name: "海边物语", description: "夏日海边", prompt: "少女在海边奔跑", style: "水彩", frameCount: 6, fps: 8, size: "1536x864", script: "旁白：夏天来了。" });
    assert.equal(created.builtin, undefined);
    assert.equal(created.script, "旁白：夏天来了。");
    const listed = await service.listPromptTemplates();
    assert.ok(listed.some((item) => item.id === created.id && item.name === "海边物语"));
    const reloaded = await new AnimeService(root).listPromptTemplates();
    assert.ok(reloaded.some((item) => item.id === created.id));
    assert.deepEqual(await service.removePromptTemplate(created.id), { removed: true });
    assert.equal((await service.listPromptTemplates()).some((item) => item.id === created.id), false);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("制作记录保存与清除系列、集数、剧本和模板，复制时继承故事元数据", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-story-meta-"));
  try {
    const service = new AnimeService(root);
    const project = await service.importStoryboard(makeManifest(2));
    const updated = await service.updateProject(project.id, { series: "夏日物语", episode: 2, script: "少女：今天真热。", templateId: "builtin-anime-short" });
    assert.equal(updated.series, "夏日物语");
    assert.equal(updated.episode, 2);
    assert.equal(updated.script, "少女：今天真热。");
    assert.equal(updated.templateId, "builtin-anime-short");
    const copy = await service.duplicate(project.id);
    assert.equal(copy.series, "夏日物语");
    assert.equal(copy.episode, 2);
    assert.equal(copy.script, "少女：今天真热。");
    assert.equal(copy.templateId, "builtin-anime-short");
    const cleared = await service.updateProject(project.id, { series: "", episode: null, script: "", templateId: "" });
    assert.equal(cleared.series, undefined);
    assert.equal(cleared.episode, undefined);
    assert.equal(cleared.script, undefined);
    assert.equal(cleared.templateId, undefined);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("诊断摘要汇总环境与任务状态且不包含密钥，未配置更新清单不联网", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-diagnostics-"));
  try {
    const service = new AnimeService(root);
    await service.importStoryboard(makeManifest());
    const diagnostics = new AnimeDiagnosticsService(
      service,
      { list: async () => [] } as never,
      { list: async () => [] } as never,
      { status: async () => ({ ready: false, directory: "", executionProvider: "", python: { path: "", available: false }, issues: ["未配置"] }) } as never,
    );
    const summary = await diagnostics.diagnostics();
    assert.equal(summary.projects.total, 1);
    assert.equal(summary.projects.byStatus.ready, 1);
    assert.equal(summary.localDiffusion.ready, false);
    assert.ok(summary.checks.some((check) => check.id === "output" && check.ok));
    assert.equal(JSON.stringify(summary).includes("apiKey"), false);
    const previous = process.env.ANIME_UPDATE_MANIFEST_URL;
    delete process.env.ANIME_UPDATE_MANIFEST_URL;
    try {
      const update = await diagnostics.updateCheck();
      assert.equal(update.updateAvailable, false);
      assert.equal(update.checked, false);
      assert.match(String(update.message), /未配置更新清单/);
    } finally { if (previous === undefined) delete process.env.ANIME_UPDATE_MANIFEST_URL; else process.env.ANIME_UPDATE_MANIFEST_URL = previous; }
  } finally { await rm(root, { recursive: true, force: true }); }
});
