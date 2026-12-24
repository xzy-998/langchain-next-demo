import type { TokenUsage } from "./chat-types";

// 按本地自然日聚合的用量与回合耗时：只记录数值指标，不保存会话内容或提示词。
export type DailyUsageStats = {
  date: string;
  turns: number;
  completedTurns: number;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  activeMs: number;
};

export type UsageStatsMap = Record<string, DailyUsageStats>;

export type TurnUsageRecord = {
  at?: number;
  durationMs: number;
  completed?: boolean;
  usage?: Partial<TokenUsage> | null;
};

// 展示与对比使用的派生指标：命中率为 0-100 百分比，耗时为毫秒，吞吐为每秒输出 token。
export type UsageDaySummary = DailyUsageStats & {
  cacheHitRate: number | null;
  avgTurnMs: number | null;
  outputPerSecond: number | null;
};

export type UsageMetricDelta = {
  current: number | null;
  previous: number | null;
  delta: number | null;
  deltaPercent: number | null;
};

export type UsageDayComparison = {
  hasCurrent: boolean;
  hasPrevious: boolean;
  turns: UsageMetricDelta;
  cacheHitRate: UsageMetricDelta;
  avgTurnMs: UsageMetricDelta;
  outputPerSecond: UsageMetricDelta;
};

export const USAGE_STATS_KEY = "chat-usage-daily-v1";
export const USAGE_STATS_RETENTION_DAYS = 30;

function nonNegativeInteger(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : 0;
}

function nonNegativeNumber(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
}

// 本地日期键 YYYY-MM-DD：跨时区与夏令时都按用户当天自然日归组。
export function localDateKey(timestamp = Date.now()) {
  const value = new Date(timestamp);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

// 上一个本地自然日的日期键：通过日期运算避开夏令时导致的 24 小时偏差。
export function previousLocalDateKey(timestamp = Date.now()) {
  const value = new Date(timestamp);
  value.setHours(0, 0, 0, 0);
  value.setDate(value.getDate() - 1);
  return localDateKey(value.getTime());
}

export function emptyDailyStats(date: string): DailyUsageStats {
  return {
    date,
    turns: 0,
    completedTurns: 0,
    inputTokens: 0,
    cachedTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    activeMs: 0,
  };
}

// 校验并归一化已落盘数据：坏日期与非数值字段丢弃或归零，避免单条损坏影响整张统计表。
export function normalizeUsageStats(raw: unknown): UsageStatsMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: UsageStatsMap = {};
  for (const [date, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const record = value as Record<string, unknown>;
    const stats: DailyUsageStats = {
      date,
      turns: nonNegativeInteger(record.turns),
      completedTurns: nonNegativeInteger(record.completedTurns),
      inputTokens: nonNegativeInteger(record.inputTokens),
      cachedTokens: nonNegativeInteger(record.cachedTokens),
      outputTokens: nonNegativeInteger(record.outputTokens),
      reasoningTokens: nonNegativeInteger(record.reasoningTokens),
      activeMs: Math.round(nonNegativeNumber(record.activeMs)),
    };
    if (stats.turns || stats.inputTokens || stats.outputTokens || stats.activeMs) result[date] = stats;
  }
  return result;
}

// 记录一次实际执行的回合：普通与分派回合都在结束后调用，失败或中断也计入回合数与耗时。
export function recordTurnUsage(stats: UsageStatsMap, record: TurnUsageRecord): UsageStatsMap {
  const at = Number.isFinite(record.at) ? Number(record.at) : Date.now();
  const date = localDateKey(at);
  const base = stats[date] || emptyDailyStats(date);
  const usage = record.usage || {};
  return {
    ...stats,
    [date]: {
      date,
      turns: base.turns + 1,
      completedTurns: base.completedTurns + (record.completed ? 1 : 0),
      inputTokens: base.inputTokens + nonNegativeInteger(usage.input),
      cachedTokens: base.cachedTokens + nonNegativeInteger(usage.cached),
      outputTokens: base.outputTokens + nonNegativeInteger(usage.output),
      reasoningTokens: base.reasoningTokens + nonNegativeInteger(usage.reasoning),
      activeMs: base.activeMs + Math.max(0, Math.round(nonNegativeNumber(record.durationMs))),
    },
  };
}

// 只保留最近 N 个自然日（含今天），按日期键截断，旧数据不无限增长。
export function pruneUsageStats(stats: UsageStatsMap, now = Date.now(), retentionDays = USAGE_STATS_RETENTION_DAYS) {
  const cutoff = new Date(now);
  cutoff.setHours(0, 0, 0, 0);
  const days = Math.max(1, Math.floor(retentionDays));
  cutoff.setDate(cutoff.getDate() - (days - 1));
  const cutoffKey = localDateKey(cutoff.getTime());
  const result: UsageStatsMap = {};
  for (const [date, value] of Object.entries(stats)) {
    if (date >= cutoffKey) result[date] = value;
  }
  return result;
}

// 把单日聚合值转换为命中率、平均回合耗时与输出吞吐；无输入/无回合时返回 null 而不是 0。
export function summarizeUsageDay(day?: DailyUsageStats | null): UsageDaySummary | null {
  if (!day) return null;
  const cacheHitRate = day.inputTokens > 0 ? Math.min(100, (day.cachedTokens / day.inputTokens) * 100) : null;
  const avgTurnMs = day.turns > 0 ? day.activeMs / day.turns : null;
  const outputPerSecond = day.activeMs > 0 ? day.outputTokens / (day.activeMs / 1000) : null;
  return { ...day, cacheHitRate, avgTurnMs, outputPerSecond };
}

function metricDelta(current: number | null, previous: number | null): UsageMetricDelta {
  if (current === null || previous === null) return { current, previous, delta: null, deltaPercent: null };
  const delta = current - previous;
  const deltaPercent = previous !== 0 ? (delta / Math.abs(previous)) * 100 : null;
  return { current, previous, delta, deltaPercent };
}

// 今日与昨日对比：缺失某天数据时对应增量为 null，界面显示暂无对比而不是把缺失当 0。
export function compareUsageDays(current?: DailyUsageStats | null, previous?: DailyUsageStats | null): UsageDayComparison {
  const currentSummary = summarizeUsageDay(current);
  const previousSummary = summarizeUsageDay(previous);
  return {
    hasCurrent: Boolean(currentSummary),
    hasPrevious: Boolean(previousSummary),
    turns: metricDelta(currentSummary?.turns ?? null, previousSummary?.turns ?? null),
    cacheHitRate: metricDelta(currentSummary?.cacheHitRate ?? null, previousSummary?.cacheHitRate ?? null),
    avgTurnMs: metricDelta(currentSummary?.avgTurnMs ?? null, previousSummary?.avgTurnMs ?? null),
    outputPerSecond: metricDelta(currentSummary?.outputPerSecond ?? null, previousSummary?.outputPerSecond ?? null),
  };
}

// 最近若干天按日期倒序返回，供设置页表格展示。
export function recentUsageDays(stats: UsageStatsMap, limit = 7): DailyUsageStats[] {
  return Object.values(stats)
    .sort((left, right) => (left.date < right.date ? 1 : left.date > right.date ? -1 : 0))
    .slice(0, Math.max(0, limit));
}

// 时长展示：短于 1 分钟保留一位小数秒，长回合转分秒，便于对比平均耗时变化。
export function formatUsageDuration(ms: number | null) {
  if (ms === null || !Number.isFinite(ms)) return "--";
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}秒`;
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds ? `${minutes}分${seconds}秒` : `${minutes}分钟`;
}

// 百分比展示：固定一位小数，null 显示占位符。
export function formatPercent(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "--";
  return `${value.toFixed(1)}%`;
}
