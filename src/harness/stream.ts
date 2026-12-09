import { AIMessage, BaseMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { HistoryMessage, TokenUsage } from "./types";

export function extractStreamDelta(chunk: { content?: unknown; additional_kwargs?: Record<string, unknown> }) {
  const kwargs = chunk.additional_kwargs || {};
  let reasoning = [kwargs.reasoning_content, kwargs.reasoning].filter((value): value is string => typeof value === "string" && value.length > 0).join("");
  let text = "";

  if (typeof chunk.content === "string") text = chunk.content;
  else if (Array.isArray(chunk.content)) {
    for (const part of chunk.content) {
      if (typeof part === "string") {
        text += part;
        continue;
      }
      if (!part || typeof part !== "object") continue;
      const item = part as Record<string, unknown>;
      if (item.type === "text" && typeof item.text === "string") text += item.text;
      if (item.type === "reasoning" || item.type === "thinking") {
        const value = item.reasoning || item.thinking || item.text;
        if (typeof value === "string") reasoning += value;
      }
    }
  }

  return { text, reasoning };
}

export function extractUsage(chunk: { usage_metadata?: Record<string, unknown> }): TokenUsage | null {
  const usage = chunk.usage_metadata;
  if (!usage) return null;
  const inputDetails = (usage.input_token_details || {}) as Record<string, unknown>;
  const outputDetails = (usage.output_token_details || {}) as Record<string, unknown>;
  return {
    input: Number(usage.input_tokens || 0),
    cached: Number(inputDetails.cache_read || inputDetails.cached_tokens || 0),
    output: Number(usage.output_tokens || 0),
    reasoning: Number(outputDetails.reasoning || outputDetails.reasoning_tokens || 0),
  };
}

// 优先使用原始分片，避免重复拼接 LangChain 同时提供的已解析参数。
export function accumulateToolCallChunks(
  acc: Array<{ id: string; name: string; args: string }>,
  chunk: {
    tool_call_chunks?: Array<{ index?: number; id?: string; name?: string; args?: string }>;
    tool_calls?: Array<{ id?: string; name?: string; args?: unknown }>;
  },
) {
  if (!chunk.tool_call_chunks?.length && chunk.tool_calls?.length) {
    for (const call of chunk.tool_calls) {
      acc.push({
        id: String(call.id || `call-${acc.length}`),
        name: String(call.name || ""),
        args: typeof call.args === "string" ? call.args : JSON.stringify(call.args || {}),
      });
    }
    return acc;
  }
  for (const part of chunk.tool_call_chunks || []) {
    const index = part.index ?? acc.length;
    if (!acc[index]) acc[index] = { id: "", name: "", args: "" };
    if (part.id) acc[index].id = part.id;
    if (part.name) acc[index].name += part.name;
    if (part.args) acc[index].args += part.args;
  }
  return acc;
}

export function createHistoryMessages(history: HistoryMessage[] = []): BaseMessage[] {
  // 上限对齐前端稳定窗口（chat.ts HISTORY_MAX_MESSAGES=120）：前端送来的窗口内历史必须原样通过，
  // 否则 .slice(-40) 每回合丢最旧一条，请求前缀逐回合漂移，供应商前缀缓存整体失效。
  // 仅对异常超量投递做防护截断。
  return history
    .filter((item) => item.content.trim())
    .slice(-120)
    .map((item) => {
      if (item.role === "assistant") return new AIMessage(item.content);
      if (item.role === "system") return new SystemMessage(item.content);
      return new HumanMessage(item.content);
    });
}

export function parseJsonObject(value: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function writeSse(res: { write: (chunk: string) => unknown }, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
