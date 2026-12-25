import type { ChatItem } from "./chat-types";
import { GENERATED_FRONTEND_STRATEGY } from "./strategy-profile.generated.ts";

// 上下文自动压缩阈值：由开发环境训练循环按每轮评估结果写入，默认 85% 达到后触发压缩。
export const AUTO_COMPACT_THRESHOLD = GENERATED_FRONTEND_STRATEGY.autoCompactThreshold;
// 压缩后仍常驻的系统提示、工具说明与工作区上下文估算开销。
export const COMPACT_CONTEXT_OVERHEAD_TOKENS = 2000;

// 估算一段文本的 token 数：中日韩字符按接近一字一 token，其余字符按约四字符一 token。
export function estimateTextTokens(text: string): number {
  if (!text) return 0;
  const cjk = (text.match(/[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/g) || []).length;
  const rest = text.length - cjk;
  return Math.ceil(cjk * 1.1 + rest / 4);
}

// 解析后端随 done/interrupted 事件返回的上下文占用，非法值返回 null 以便回退估算。
export function parseContextTokens(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value);
}

// 估算压缩后的上下文占用：摘要输出 token 加上固定开销，且不超过压缩前的已用值。
export function estimateCompactedContextTokens(summary: string, summaryOutputTokens?: number, previousTokens?: number): number {
  const output = typeof summaryOutputTokens === "number" && Number.isFinite(summaryOutputTokens) && summaryOutputTokens > 0
    ? Math.round(summaryOutputTokens)
    : estimateTextTokens(summary);
  const estimated = output + COMPACT_CONTEXT_OVERHEAD_TOKENS;
  return previousTokens && previousTokens > 0 ? Math.min(previousTokens, estimated) : estimated;
}

// 按会话消息与最近一次压缩边界估算上下文占用：压缩项之前的历史不再计入，摘要按固定开销估算。
export function estimateThreadContextTokens(items: ChatItem[], compactedSummary = ""): number {
  let boundary = -1;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (items[index].kind === "compact") {
      boundary = index;
      break;
    }
  }
  let total = 0;
  if (boundary >= 0) {
    const summary = items[boundary].text || compactedSummary;
    if (summary) total += estimateCompactedContextTokens(summary);
  }
  for (let index = boundary + 1; index < items.length; index += 1) {
    const item = items[index];
    if (item.kind !== "message" || (item.role !== "user" && item.role !== "assistant")) continue;
    total += estimateTextTokens(item.text) + 8;
  }
  return total;
}

// 上下文占用百分比：非零 token 按四舍五入计算并限制在 0~100，空上下文为 0。
export function contextPercentOf(contextTokens: number, contextWindow: number): number {
  if (!(contextTokens > 0) || !(contextWindow > 0)) return 0;
  return Math.min(100, Math.round(contextTokens / contextWindow * 100));
}

// 是否达到自动压缩阈值：窗口有效且占用比例达到阈值时返回 true。
export function shouldAutoCompact(contextTokens: number, contextWindow: number, threshold = AUTO_COMPACT_THRESHOLD): boolean {
  if (!(contextTokens > 0) || !(contextWindow > 0)) return false;
  return contextTokens / contextWindow * 100 >= threshold;
}
