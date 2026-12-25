import type {
  AggregateMetrics,
  TrainingCheckResult,
  TrainingSample,
  TrainingTask,
  VariantStats,
  VariantTotals,
} from "./training-types";

// 创建空累计器，统计各变体与整轮训练的客观过程指标。
export function emptyTotals(): VariantTotals {
  return {
    samples: 0,
    passed: 0,
    failed: 0,
    errors: 0,
    scoreSum: 0,
    firstTokenSum: 0,
    firstTokenCount: 0,
    durationSum: 0,
    durationMax: 0,
    durations: [],
    inputTokens: 0,
    cachedTokens: 0,
    outputTokens: 0,
    toolCalls: 0,
    toolErrors: 0,
    memorySamples: 0,
    memoryPassed: 0,
    memoryToolCalls: 0,
    compactionSamples: 0,
    compactionTriggered: 0,
    compactionSavingsSum: 0,
    compactionPassed: 0,
    dispatchSamples: 0,
    dispatchUsed: 0,
    dispatchPassed: 0,
    nextStepSum: 0,
  };
}

// 把单个样本的结果累加进统计容器；时长列表仅保留最近 300 条用于分位数估计。
export function accumulateSample(totals: VariantTotals, sample: TrainingSample) {
  totals.samples += 1;
  if (sample.status === "passed") totals.passed += 1;
  else if (sample.status === "failed") totals.failed += 1;
  else totals.errors += 1;
  totals.scoreSum += sample.score;
  if (typeof sample.firstTokenMs === "number" && Number.isFinite(sample.firstTokenMs)) {
    totals.firstTokenSum += sample.firstTokenMs;
    totals.firstTokenCount += 1;
  }
  totals.durationSum += sample.durationMs;
  totals.durationMax = Math.max(totals.durationMax, sample.durationMs);
  totals.durations.push(sample.durationMs);
  if (totals.durations.length > 300) totals.durations.shift();
  totals.inputTokens += sample.usage.input;
  totals.cachedTokens += sample.usage.cached;
  totals.outputTokens += sample.usage.output;
  totals.toolCalls += sample.toolCalls;
  totals.toolErrors += sample.toolErrors;
  totals.memoryToolCalls += sample.memoryToolCalls;
  totals.nextStepSum += sample.nextStepScore;
  if (sample.focus === "memory") {
    totals.memorySamples += 1;
    if (sample.status === "passed") totals.memoryPassed += 1;
  }
  if (sample.focus === "compaction") {
    totals.compactionSamples += 1;
    if (sample.compacted) {
      totals.compactionTriggered += 1;
      totals.compactionSavingsSum += sample.compactSavingsRate;
    }
    if (sample.status === "passed") totals.compactionPassed += 1;
  }
  if (sample.focus === "dispatch") {
    totals.dispatchSamples += 1;
    if (sample.dispatchUsed) {
      totals.dispatchUsed += 1;
      if (sample.status === "passed") totals.dispatchPassed += 1;
    }
  }
}

export function mergeTotals(target: VariantTotals, source: VariantTotals) {
  const sum = (key: keyof VariantTotals) => {
    if (key === "durations") return;
    (target as Record<string, unknown>)[key] = Number(target[key] || 0) + Number(source[key] || 0);
  };
  const keys: Array<keyof VariantTotals> = [
    "samples", "passed", "failed", "errors", "scoreSum", "firstTokenSum", "firstTokenCount", "durationSum", "durationMax",
    "inputTokens", "cachedTokens", "outputTokens", "toolCalls", "toolErrors",
    "memorySamples", "memoryPassed", "memoryToolCalls", "compactionSamples", "compactionTriggered",
    "compactionSavingsSum", "compactionPassed", "dispatchSamples", "dispatchUsed", "dispatchPassed", "nextStepSum",
  ];
  for (const key of keys) sum(key);
  target.durations = [...target.durations, ...source.durations].slice(-300);
}

function percentile(values: number[], ratio: number) {
  if (!values.length) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1));
  return sorted[index];
}

// 汇总阶段指标：成功率、质量分、缓存命中率、耗时、记忆/压缩/分派/下一步与工具调用质量。
export function summarizeTotals(totals: VariantTotals): AggregateMetrics {
  const count = totals.samples;
  const safe = (value: number) => (Number.isFinite(value) ? value : 0);
  return {
    sampleCount: count,
    passCount: totals.passed,
    failCount: totals.failed,
    errorCount: totals.errors,
    passRate: count ? safe(totals.passed / count) : 0,
    avgScore: count ? safe(totals.scoreSum / count) : 0,
    avgDurationMs: count ? Math.round(totals.durationSum / count) : 0,
    p95DurationMs: Math.round(percentile(totals.durations, 0.95)),
    avgFirstTokenMs: totals.firstTokenCount ? Math.round(totals.firstTokenSum / totals.firstTokenCount) : 0,
    inputTokens: totals.inputTokens,
    cachedTokens: totals.cachedTokens,
    outputTokens: totals.outputTokens,
    cacheHitRate: totals.inputTokens > 0 ? safe(totals.cachedTokens / totals.inputTokens) : 0,
    avgToolCalls: count ? safe(totals.toolCalls / count) : 0,
    toolErrorRate: totals.toolCalls > 0 ? safe(totals.toolErrors / totals.toolCalls) : 0,
    memorySamples: totals.memorySamples,
    memoryRecallRate: totals.memorySamples ? safe(totals.memoryPassed / totals.memorySamples) : 0,
    memoryToolCalls: totals.memoryToolCalls,
    compactionSamples: totals.compactionSamples,
    compactionTriggered: totals.compactionTriggered,
    compactionSavingsRate: totals.compactionTriggered ? safe(totals.compactionSavingsSum / totals.compactionTriggered) : 0,
    compactionPassRate: totals.compactionSamples ? safe(totals.compactionPassed / totals.compactionSamples) : 0,
    dispatchSamples: totals.dispatchSamples,
    dispatchUseRate: totals.dispatchSamples ? safe(totals.dispatchUsed / totals.dispatchSamples) : 0,
    dispatchSuccessRate: totals.dispatchUsed ? safe(totals.dispatchPassed / totals.dispatchUsed) : 0,
    nextStepScore: count ? safe(totals.nextStepSum / count) : 0,
  };
}

// 变体综合目标分：正确率为主，同时权衡质量、缓存命中、速度、记忆、分派、压缩与下一步可执行性。
export function objectiveOf(totals: VariantTotals) {
  const metrics = summarizeTotals(totals);
  const speedScore = Math.max(0, Math.min(1, 1 - metrics.avgDurationMs / 180_000));
  const memoryScore = metrics.memorySamples ? metrics.memoryRecallRate : 0.5;
  const dispatchScore = metrics.dispatchSamples ? (metrics.dispatchUseRate * 0.35 + metrics.dispatchSuccessRate * 0.65) : 0.5;
  const compactionScore = metrics.compactionSamples ? (metrics.compactionSavingsRate * 0.35 + metrics.compactionPassRate * 0.65) : 0.5;
  const score = metrics.passRate * 0.34
    + metrics.avgScore * 0.16
    + metrics.cacheHitRate * 0.14
    + speedScore * 0.10
    + memoryScore * 0.08
    + dispatchScore * 0.08
    + compactionScore * 0.05
    + metrics.nextStepScore * 0.05;
  return Math.max(0, Math.min(1, score));
}

// 将累计器包装为界面展示的变体统计；首次和最近出现时间由调用方传入。
export function buildVariantStats(totals: VariantTotals, variant: VariantStats["variant"], firstSeenAt: number, lastSeenAt: number): VariantStats {
  const metrics = summarizeTotals(totals);
  return {
    variant,
    totals: { ...totals, durations: [...totals.durations] },
    objective: objectiveOf(totals),
    passRate: metrics.passRate,
    cacheHitRate: metrics.cacheHitRate,
    avgDurationMs: metrics.avgDurationMs,
    memoryRecallRate: metrics.memoryRecallRate,
    dispatchUseRate: metrics.dispatchUseRate,
    dispatchSuccessRate: metrics.dispatchSuccessRate,
    compactionSavingsRate: metrics.compactionSavingsRate,
    nextStepScore: metrics.nextStepScore,
    firstSeenAt,
    lastSeenAt,
  };
}

// 下一步建议可执行性代理分：结构、行动词、验证命令、结论先行与无未完成占位。
export function scoreNextStepQuality(answer: string) {
  const text = answer.trim();
  if (!text) return 0;
  let score = 0;
  if (text.length >= 60 && text.length <= 4000) score += 0.15;
  if (/(^|\n)\s*(?:[-*]|\d+[.、)])\s+\S/m.test(text)) score += 0.2;
  if (/建议|下一步|优先|首先|可以|需要|排查|修复|验证|检查/.test(text)) score += 0.2;
  if (/`[^`]+`|\b(?:npm|pnpm|node|curl|git|grep|test)\b/.test(text)) score += 0.2;
  if (/结论|原因|根因|已修复|根因是|直接原因/.test(text)) score += 0.15;
  if (!/TODO|待补充|暂未|无法确定/.test(text)) score += 0.1;
  return Math.max(0, Math.min(1, score));
}

// 对任务的全部检查项求值：文本检查针对最后一轮最终回答，文件检查读取隔离工作区。
export async function evaluateTaskChecks(task: TrainingTask, answer: string, directory: string, fs: typeof import("node:fs/promises"), path: typeof import("node:path")): Promise<TrainingCheckResult[]> {
  const results: TrainingCheckResult[] = [];
  for (const check of task.checks) {
    const label = check.label || check.kind;
    if (check.kind === "contains" || check.kind === "containsRegex") {
      const matches = check.patterns.map((pattern) => check.kind === "contains" ? answer.includes(pattern) : new RegExp(pattern).test(answer));
      const passed = check.mode === "all" ? matches.every(Boolean) : matches.some(Boolean);
      results.push({ label, passed, detail: passed ? "命中全部/任一要求" : `未命中：${check.patterns.filter((_, index) => !matches[index]).join("、") || "无匹配"}` });
      continue;
    }
    if (check.kind === "notContains") {
      const hit = check.patterns.find((pattern) => answer.includes(pattern));
      results.push({ label, passed: !hit, detail: hit ? `出现禁止内容：${hit}` : "未出现禁止内容" });
      continue;
    }
    const file = path.resolve(directory, check.path);
    const relative = path.relative(directory, file);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
      results.push({ label, passed: false, detail: "检查路径越界" });
      continue;
    }
    let text = "";
    try {
      text = await fs.readFile(file, "utf8");
    } catch {
      results.push({ label, passed: false, detail: `文件不存在：${check.path}` });
      continue;
    }
    if (check.kind === "fileNotContains") {
      const hit = check.patterns.find((pattern) => text.includes(pattern));
      results.push({ label, passed: !hit, detail: hit ? `文件仍包含：${hit}` : "文件不含禁止内容" });
      continue;
    }
    const matches = check.patterns.map((pattern) => check.kind === "fileContains" ? text.includes(pattern) : new RegExp(pattern).test(text));
    const passed = check.mode === "all" ? matches.every(Boolean) : matches.some(Boolean);
    results.push({ label, passed, detail: passed ? "文件检查通过" : `文件内容未满足：${check.patterns.filter((_, index) => !matches[index]).join("、")}` });
  }
  return results;
}
