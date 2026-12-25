import { HumanMessage } from "@langchain/core/messages";
import type { Plugin } from "../kernel";
import { extractUsage } from "../stream";
import type { HistoryMessage, TokenUsage } from "../types";
import type { LlmFactory } from "./llm";

export type CompactService = {
  run: (input: { apiKey: string; baseUrl: string; model: string; history: HistoryMessage[]; signal?: AbortSignal }) => Promise<{ summary: string; usage?: TokenUsage }>;
};

// 压缩提示词：强制按固定栏目保留精确事实、路径、命令与未完成项，避免摘要丢失后续轮次依赖的细节。
export function createCompactPrompt(history: HistoryMessage[]) {
  const transcript = history.map((item) => `${item.role}: ${item.content}`).join("\n\n");
  return [
    "请把以下对话压缩成后续轮次仍能直接使用的中文摘要。",
    "必须保留：用户目标与偏好、硬性约束、精确数字与编号、文件路径、接口/字段名、已执行命令与结果、关键结论、未完成事项与下一步。",
    "要求：使用「目标与约束」「关键事实」「已完成与结果」「未完成与下一步」四个栏目；只记录对话中真实出现的信息，不要编造或推测；去掉寒暄与重复过程；总长度尽量控制在 800 字内。",
    "",
    transcript,
  ].join("\n");
}

export const compactPlugin: Plugin = {
  name: "compact",
  description: "压缩会话上下文",
  kind: "core",
  inject: ["llm"],
  apply(ctx) {
    const llm = ctx.get<LlmFactory>("llm");
    const service: CompactService = {
      async run(input) {
        if (!input.history.length) return { summary: "" };
        const model = llm.create({ apiKey: input.apiKey, baseUrl: input.baseUrl, model: input.model, fast: true });
        const result = await model.invoke([new HumanMessage(createCompactPrompt(input.history))], input.signal ? { signal: input.signal } : undefined);
        const content = result.content;
        const summary = typeof content === "string" ? content : JSON.stringify(content);
        // 压缩调用返回的用量用于估算压缩后摘要占用的上下文。
        const usage = extractUsage(result as { usage_metadata?: Record<string, unknown> }) || undefined;
        return { summary, ...(usage ? { usage } : {}) };
      },
    };
    ctx.provide("compact", service);
  },
};
