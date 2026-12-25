import assert from "node:assert/strict";
import {
  AUTO_COMPACT_THRESHOLD,
  COMPACT_CONTEXT_OVERHEAD_TOKENS,
  contextPercentOf,
  estimateCompactedContextTokens,
  estimateTextTokens,
  estimateThreadContextTokens,
  parseContextTokens,
  shouldAutoCompact,
} from "../src/lib/context-usage.ts";
import type { ChatItem } from "../src/lib/chat-types.ts";

function item(partial: Partial<ChatItem> & Pick<ChatItem, "id" | "role" | "kind">): ChatItem {
  return { text: "", createdAt: 1, ...partial } as ChatItem;
}

const empty: ChatItem[] = [];
assert.equal(estimateThreadContextTokens(empty), 0, "空会话上下文估算为 0");

const oldTurns = [
  item({ id: "u1", role: "user", kind: "message", text: "早期需求说明".repeat(600) }),
  item({ id: "a1", role: "assistant", kind: "message", text: "早期回答内容".repeat(600) }),
  item({ id: "c1", role: "system", kind: "compact", text: "早期对话摘要" }),
  item({ id: "u2", role: "user", kind: "message", text: "压缩后的新问题" }),
];
const compacted = estimateThreadContextTokens(oldTurns);
const fullWithoutBoundary = estimateThreadContextTokens(oldTurns.slice(0, 2));
assert.ok(compacted < fullWithoutBoundary, "压缩边界之前的历史不再计入上下文");
assert.ok(compacted >= estimateTextTokens("早期对话摘要") + COMPACT_CONTEXT_OVERHEAD_TOKENS, "摘要与系统开销计入压缩后上下文");

const previous = 90000;
const afterCompact = estimateCompactedContextTokens("简短摘要", 120, previous);
assert.equal(afterCompact, 120 + COMPACT_CONTEXT_OVERHEAD_TOKENS, "有摘要输出 token 时按输出 token 加固定开销估算");
assert.ok(afterCompact < previous, "压缩后占用明显低于压缩前");
assert.equal(estimateCompactedContextTokens("目录".repeat(4000), undefined, 1000), 1000, "压缩估算不会高于压缩前的占用");

assert.equal(parseContextTokens(1234), 1234, "接受非负数字上下文占用");
assert.equal(parseContextTokens(0), 0, "接受零占用");
assert.equal(parseContextTokens(undefined), null, "缺失字段返回 null 供回退估算");
assert.equal(parseContextTokens("120"), null, "字符串不当作合法占用");
assert.equal(parseContextTokens(-1), null, "负数不当作合法占用");
assert.equal(parseContextTokens(Number.NaN), null, "NaN 不当作合法占用");

assert.equal(contextPercentOf(0, 128000), 0, "空上下文显示 0%");
assert.equal(contextPercentOf(250000, 1000000), 25, "按窗口计算占用比例");
assert.equal(contextPercentOf(2000000, 1000000), 100, "占用比例不超过 100%");

assert.equal(shouldAutoCompact(AUTO_COMPACT_THRESHOLD - 1, 100), false, "未到阈值不触发自动压缩");
assert.equal(shouldAutoCompact(AUTO_COMPACT_THRESHOLD, 100), true, "达到训练策略阈值触发自动压缩");
assert.equal(shouldAutoCompact(AUTO_COMPACT_THRESHOLD - 0.01, 100, AUTO_COMPACT_THRESHOLD), false, "略低于阈值不触发");
assert.equal(shouldAutoCompact(0, 0), false, "无效窗口不触发");

console.log("ok context-usage：压缩边界估算、摘要占用、自动压缩阈值与事件字段解析");
