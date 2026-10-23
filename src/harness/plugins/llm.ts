import { BaseMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { END, MessagesAnnotation, START, StateGraph } from "@langchain/langgraph";
import type { Plugin } from "../kernel";
import type { LlmConfig } from "../types";
import { getModelSettings } from "../vision";

type GraphModel = {
  invoke(messages: BaseMessage[]): Promise<BaseMessage>;
  stream(messages: BaseMessage[], options?: { signal?: AbortSignal }): Promise<AsyncIterable<unknown>>;
  bindTools?: (tools: unknown[]) => GraphModel;
};

export type LlmFactory = {
  create: (config: LlmConfig) => GraphModel;
};

export function normalizeBaseUrl(value: string) {
  return value.trim().replace(/\/+$/, "");
}

export function createChatGraph(model: { invoke(messages: BaseMessage[]): Promise<BaseMessage> }) {
  return new StateGraph(MessagesAnnotation)
    .addNode("callModel", async (state) => ({
      messages: [await model.invoke(state.messages)],
    }))
    .addEdge(START, "callModel")
    .addEdge("callModel", END)
    .compile();
}

export const llmPlugin: Plugin = {
  name: "llm",
  description: "OpenAI 兼容模型适配器",
  kind: "core",
  required: true,
  apply(ctx) {
    const service: LlmFactory = {
      // 按当前阶段创建模型，只有明确要求 JSON 的回合才增加接口输出约束。
      create(config) {
        const settings = getModelSettings(config.model, { effort: config.effort, fast: config.fast });
        const modelKwargs = "modelKwargs" in settings ? settings.modelKwargs : undefined;
        return new ChatOpenAI({
          model: config.model.trim(),
          ...settings,
          ...(config.responseFormat ? { modelKwargs: { ...modelKwargs, response_format: { type: config.responseFormat } } } : {}),
          streaming: true,
          streamUsage: true,
          apiKey: config.apiKey.trim(),
          configuration: {
            baseURL: normalizeBaseUrl(config.baseUrl),
            defaultHeaders: { "User-Agent": "Mozilla/5.0" },
          },
        }) as unknown as GraphModel;
      },
    };
    ctx.provide("llm", service);
  },
};
