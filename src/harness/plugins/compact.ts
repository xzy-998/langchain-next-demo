import { HumanMessage } from "@langchain/core/messages";
import type { Plugin } from "../kernel";
import type { HistoryMessage } from "../types";
import type { LlmFactory } from "./llm";

export type CompactService = {
  run: (input: { apiKey: string; baseUrl: string; model: string; history: HistoryMessage[] }) => Promise<string>;
};

export function createCompactPrompt(history: HistoryMessage[]) {
  const transcript = history.map((item) => `${item.role}: ${item.content}`).join("\n\n");
  return `请把以下对话压缩成后续轮次仍能使用的中文摘要。保留结论、约束、文件路径、未完成事项。不要寒暄。\n\n${transcript}`;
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
        if (!input.history.length) return "";
        const model = llm.create({ apiKey: input.apiKey, baseUrl: input.baseUrl, model: input.model, fast: true });
        const result = await model.invoke([new HumanMessage(createCompactPrompt(input.history))]);
        const content = result.content;
        return typeof content === "string" ? content : JSON.stringify(content);
      },
    };
    ctx.provide("compact", service);
  },
};
