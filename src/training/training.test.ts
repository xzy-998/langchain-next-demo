import { equal, ok, deepEqual } from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { buildTrainingSnapshot, createIdleTrainingState, estimateTrainingTokens, initialTrainingVariants, isTrainingDevEnabled, resolveTrainingDirectory } from "./training-engine";
import { accumulateSample, emptyTotals, evaluateTaskChecks, objectiveOf, scoreNextStepQuality, summarizeTotals } from "./training-metrics";
import { TRAINING_TASKS, getTrainingTask, listTrainingTasksSummary } from "./training-tasks";
import type { TrainingSample } from "./training-types";

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

function sample(overrides: Partial<TrainingSample> = {}): TrainingSample {
  return {
    id: "s1",
    runId: "r1",
    cycle: 1,
    taskId: "simple-json",
    taskTitle: "简单任务",
    category: "simple",
    focus: "general",
    variantId: "v-baseline",
    variantName: "基线策略",
    startedAt: 1000,
    durationMs: 1200,
    status: "passed",
    score: 1,
    passedChecks: 1,
    totalChecks: 1,
    checks: [{ label: "检查", passed: true, detail: "通过" }],
    answerPreview: "ok",
    usage: { input: 1000, cached: 600, output: 120, reasoning: 50 },
    turns: 1,
    toolCalls: 1,
    toolErrors: 0,
    memoryToolCalls: 0,
    dispatchUsed: false,
    subtaskCount: 0,
    subtaskCompleted: 0,
    compacted: false,
    compactBeforeTokens: 0,
    compactAfterTokens: 0,
    compactSavingsRate: 0,
    nextStepScore: 0.8,
    ...overrides,
  };
}

function containsSecretKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsSecretKey);
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).some(([key, child]) => /apiKey/i.test(key) || containsSecretKey(child));
  }
  return false;
}

async function run() {
  await test("任务集覆盖短/长/超长/简单/复杂分类与全部专项能力", () => {
    const categories = new Set(TRAINING_TASKS.map((task) => task.category));
    const focuses = new Set(TRAINING_TASKS.map((task) => task.focus));
    for (const category of ["short", "long", "ultra-long", "simple", "complex"]) ok(categories.has(category as never), `缺少分类 ${category}`);
    for (const focus of ["memory", "cache", "compaction", "dispatch", "next-step"]) ok(focuses.has(focus as never), `缺少专项 ${focus}`);
    equal(new Set(TRAINING_TASKS.map((task) => task.id)).size, TRAINING_TASKS.length);
    ok(TRAINING_TASKS.every((task) => task.checks.length > 0 && task.title.trim()));
    const archive = getTrainingTask("ultra-long-record")?.fixtures?.["docs/archive.md"] || "";
    ok(archive.length > 40_000, "超长归档文档应有足够长度");
    ok(archive.includes("RECORD-0842"));
    ok((getTrainingTask("compaction-history")?.history || []).length >= 8);
    equal(listTrainingTasksSummary().length, TRAINING_TASKS.length);
    ok(getTrainingTask("memory-preferences")?.memories?.length);
  });

  await test("检查项按文本与隔离工作区文件正确判定", async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "training-check-"));
    try {
      const task = getTrainingTask("complex-bugfix")!;
      await fs.mkdir(path.join(directory, "src"), { recursive: true });
      await fs.writeFile(path.join(directory, "src/pricing.js"), "function finalPrice(price, discount) { return (price * (100 - discount) / 100).toFixed(2); }", "utf8");
      const passed = await evaluateTaskChecks(task, "验证结果：finalPrice(100, 20) 返回 80，finalPrice(99.9, 10) 返回 89.91。", directory, fs, path);
      ok(passed.every((item) => item.passed), JSON.stringify(passed));
      await fs.writeFile(path.join(directory, "src/pricing.js"), "function finalPrice(price, discount) { return price - price * discount; }", "utf8");
      const failed = await evaluateTaskChecks(task, "完成", directory, fs, path);
      ok(failed.some((item) => !item.passed));
    } finally {
      await fs.rm(directory, { recursive: true, force: true });
    }
  });

  await test("下一步可执行性评分偏好带动作与验证命令的回答", () => {
    const plain = "服务超时了。";
    const actionable = "直接原因：`PAYMENT_TIMEOUT` 由 `inventory-service` 超时触发。建议下一步：\n1. 检查 `inventory-service` 的延迟指标；\n2. 运行 `npm run test` 验证超时配置。";
    ok(scoreNextStepQuality(actionable) > scoreNextStepQuality(plain));
    ok(scoreNextStepQuality("") === 0);
  });

  await test("累计指标区分通过率、缓存、记忆、分派与压缩", () => {
    const totals = emptyTotals();
    accumulateSample(totals, sample());
    accumulateSample(totals, sample({ id: "s2", focus: "memory", status: "failed", score: 0, durationMs: 3000, usage: { input: 1000, cached: 0, output: 100, reasoning: 10 }, memoryToolCalls: 1 }));
    accumulateSample(totals, sample({ id: "s3", focus: "dispatch", dispatchUsed: true, subtaskCount: 3, subtaskCompleted: 3 }));
    accumulateSample(totals, sample({ id: "s4", focus: "compaction", compacted: true, compactBeforeTokens: 10_000, compactAfterTokens: 4_000, compactSavingsRate: 0.6 }));
    const metrics = summarizeTotals(totals);
    equal(metrics.sampleCount, 4);
    equal(metrics.passCount, 3);
    equal(metrics.memoryRecallRate, 0);
    equal(metrics.dispatchUseRate, 1);
    equal(metrics.dispatchSuccessRate, 1);
    ok(Math.abs(metrics.compactionSavingsRate - 0.6) < 1e-9);
    ok(Math.abs(metrics.cacheHitRate - 0.45) < 1e-9);
    const worse = emptyTotals();
    accumulateSample(worse, sample({ status: "failed", score: 0, usage: { input: 1000, cached: 0, output: 10, reasoning: 0 } }));
    ok(objectiveOf(totals) > objectiveOf(worse));
  });

  await test("开发环境守卫与训练目录解析", () => {
    equal(isTrainingDevEnabled({ NODE_ENV: "production", CHAT_DEV_STORAGE: "1" } as NodeJS.ProcessEnv), false);
    equal(isTrainingDevEnabled({ CHAT_DEV_STORAGE: "1" } as NodeJS.ProcessEnv), true);
    equal(isTrainingDevEnabled({ NODE_ENV: "development" } as NodeJS.ProcessEnv), true);
    equal(isTrainingDevEnabled({} as NodeJS.ProcessEnv), false);
    equal(resolveTrainingDirectory({ TRAINING_DATA_DIRECTORY: "C:/tmp/training" } as NodeJS.ProcessEnv), path.resolve("C:/tmp/training"));
  });

  await test("快照不包含任何密钥字段并保留任务与变体结构", () => {
    const state = createIdleTrainingState(initialTrainingVariants(1000));
    state.status = "completed";
    state.runId = "run-1";
    state.modelLabel = "mock-model";
    state.startedAt = 1000;
    state.updatedAt = 4000;
    state.finishedAt = 4000;
    accumulateSample(state.totals, sample());
    const totals = emptyTotals();
    accumulateSample(totals, sample());
    state.variantStats[0].totals = totals;
    state.variantStats[0] = { ...state.variantStats[0], passRate: 1, objective: objectiveOf(totals) };
    state.recentSamples = [sample()];
    state.bestVariantId = "v-baseline";
    const snapshot = buildTrainingSnapshot(state, "C:/tmp/training", null, 5000);
    equal(snapshot.status, "completed");
    equal(snapshot.progress.samples, 1);
    equal(snapshot.bestVariant?.id, "v-baseline");
    equal(snapshot.tasks.length, TRAINING_TASKS.length);
    equal(containsSecretKey(snapshot), false);
    equal(snapshot.runnerAlive, false);
    ok(estimateTrainingTokens("中文abc") > 0);
    const ongoing = buildTrainingSnapshot({ ...state, status: "running", finishedAt: 0, deadlineAt: 10_000 }, "C:/tmp/training", { pid: process.pid, runId: "run-1", startedAt: 1000 }, 5000);
    equal(ongoing.runnerAlive, true);
    equal(ongoing.remainingMs, 5000);
    deepEqual(ongoing.progress.passed, 1);
  });

  console.log("training tests passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
