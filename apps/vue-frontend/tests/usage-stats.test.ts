import assert from 'node:assert/strict';
import {
  compareUsageDays,
  emptyDailyStats,
  formatPercent,
  formatUsageDuration,
  localDateKey,
  normalizeUsageStats,
  previousLocalDateKey,
  pruneUsageStats,
  recentUsageDays,
  recordTurnUsage,
  summarizeUsageDay,
} from '../src/lib/usage-stats.ts';
import type { UsageStatsMap } from '../src/lib/usage-stats.ts';

const day22 = new Date(2026, 11, 22, 23, 50).getTime();
const day23 = new Date(2026, 11, 23, 0, 10).getTime();

// 日期键按本地自然日生成，跨日与跨年由日期运算得到。
assert.equal(localDateKey(day23), '2026-12-23');
assert.equal(previousLocalDateKey(day23), '2026-12-22');
assert.equal(previousLocalDateKey(new Date(2026, 0, 1, 8, 0).getTime()), '2025-12-31');

// 同一天多次回合累加，跨天归入新日期；失败回合计入回合数但不计入完成数。
let stats: UsageStatsMap = {};
stats = recordTurnUsage(stats, {
  at: day22,
  durationMs: 2000,
  completed: true,
  usage: { input: 100, cached: 60, output: 20, reasoning: 5 },
});
stats = recordTurnUsage(stats, {
  at: day22 + 1000,
  durationMs: 3000,
  completed: false,
  usage: { input: 50, cached: 0, output: 10, reasoning: 0 },
});
stats = recordTurnUsage(stats, {
  at: day23,
  durationMs: 1500,
  completed: true,
  usage: { input: 200, cached: 150, output: 80, reasoning: 10 },
});
assert.equal(Object.keys(stats).length, 2);
assert.deepEqual(stats['2026-12-22'], {
  date: '2026-12-22',
  turns: 2,
  completedTurns: 1,
  inputTokens: 150,
  cachedTokens: 60,
  outputTokens: 30,
  reasoningTokens: 5,
  activeMs: 5000,
});
assert.equal(stats['2026-12-23'].turns, 1);
assert.equal(stats['2026-12-23'].completedTurns, 1);
assert.equal(stats['2026-12-23'].cachedTokens, 150);
assert.equal(stats['2026-12-23'].activeMs, 1500);

// 空记录与缺失用量按 0 计入，不产生非法数值。
const bare = recordTurnUsage({}, { at: day23, durationMs: -20, completed: false, usage: { input: -3, output: Number.NaN } });
assert.equal(bare['2026-12-23'].turns, 1);
assert.equal(bare['2026-12-23'].activeMs, 0);
assert.equal(bare['2026-12-23'].inputTokens, 0);
assert.equal(bare['2026-12-23'].outputTokens, 0);

// 单日派生指标：命中率、平均耗时、输出速度。
const summary = summarizeUsageDay(stats['2026-12-22']);
assert.equal(summary?.cacheHitRate, 40);
assert.equal(summary?.avgTurnMs, 2500);
assert.equal(summary?.outputPerSecond, 6);
assert.equal(summarizeUsageDay(emptyDailyStats('2026-12-21'))?.cacheHitRate, null);
assert.equal(summarizeUsageDay(emptyDailyStats('2026-12-21'))?.avgTurnMs, null);
assert.equal(summarizeUsageDay(emptyDailyStats('2026-12-21'))?.outputPerSecond, null);
assert.equal(summarizeUsageDay(undefined), null);

// 今日/昨日对比：缺失某天时增量为 null，不以 0 冒充基线。
const comparison = compareUsageDays(stats['2026-12-23'], stats['2026-12-22']);
assert.equal(comparison.hasCurrent, true);
assert.equal(comparison.hasPrevious, true);
assert.equal(comparison.turns.delta, -1);
assert.equal(comparison.cacheHitRate.current, 75);
assert.equal(comparison.cacheHitRate.previous, 40);
assert.equal(comparison.cacheHitRate.delta, 35);
assert.equal(comparison.avgTurnMs.delta, -1000);
assert.ok(comparison.outputPerSecond.delta && comparison.outputPerSecond.delta > 40);
const noYesterday = compareUsageDays(stats['2026-12-23'], undefined);
assert.equal(noYesterday.hasPrevious, false);
assert.equal(noYesterday.cacheHitRate.delta, null);
assert.equal(noYesterday.avgTurnMs.delta, null);

// 落盘数据归一化：坏日期丢弃、负值归零、无有效内容的记录不保留。
const normalized = normalizeUsageStats({
  '2026-12-23': { turns: '2', completedTurns: 99, inputTokens: -5, cachedTokens: 10.6, outputTokens: 3, activeMs: 1234.4 },
  'bad-date': { turns: 2 },
  '2026-12-22': { turns: 0, inputTokens: 0, outputTokens: 0, activeMs: 0 },
  '2026-12-21': [],
  '2026-12-20': { turns: 1, inputTokens: 10 },
});
assert.deepEqual(Object.keys(normalized).sort(), ['2026-12-20', '2026-12-23']);
assert.equal(normalized['2026-12-23'].turns, 2);
assert.equal(normalized['2026-12-23'].inputTokens, 0);
assert.equal(normalized['2026-12-23'].cachedTokens, 11);
assert.equal(normalized['2026-12-23'].activeMs, 1234);
assert.equal(normalizeUsageStats(null)['2026-12-23'], undefined);
assert.deepEqual(normalizeUsageStats('junk'), {});

// 保留 30 个自然日（含今天），更早日期被裁剪。
const pruned = pruneUsageStats(stats, day23, 30);
assert.deepEqual(Object.keys(pruned).sort(), ['2026-12-22', '2026-12-23']);
const many = {
  '2026-11-23': { ...emptyDailyStats('2026-11-23'), turns: 1 },
  '2026-11-24': { ...emptyDailyStats('2026-11-24'), turns: 1 },
  '2026-12-23': { ...emptyDailyStats('2026-12-23'), turns: 1 },
};
assert.deepEqual(Object.keys(pruneUsageStats(many, day23, 30)).sort(), ['2026-11-24', '2026-12-23']);

// 最近日期倒序返回，数量按上限截断。
const recent = recentUsageDays({ ...stats, '2026-12-21': { ...emptyDailyStats('2026-12-21'), turns: 1 } }, 2);
assert.deepEqual(recent.map((item) => item.date), ['2026-12-23', '2026-12-22']);

// 展示格式：秒/分秒、占位符与百分比一位小数。
assert.equal(formatUsageDuration(1234), '1.2秒');
assert.equal(formatUsageDuration(65200), '1分5秒');
assert.equal(formatUsageDuration(60000), '1分钟');
assert.equal(formatUsageDuration(null), '--');
assert.equal(formatPercent(62.34), '62.3%');
assert.equal(formatPercent(null), '--');

console.log('usage-stats.test.ts passed（按日聚合、裁剪、指标计算与今日/昨日对比）');
