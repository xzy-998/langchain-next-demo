import { BaseMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { END, MessagesAnnotation, START, StateGraph } from "@langchain/langgraph";
import { abortError, isAbortError } from "../abort";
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

// 统一上游重试策略：任何类型的报错（429 限流、401/403 鉴权、5xx、超时、断连等）都重试，
// 最多 10 次。退避 1 秒起步按指数翻倍、封顶 8 秒并带随机抖动，全程等待最长约 1 分钟。
// 不重试的只有两种情况：用户主动中止；流式已产出内容后中途报错（重跑会从头输出造成重复）。
// 库（openai SDK / langchain AsyncCaller）的内置重试已显式关闭，避免与本层叠加放大等待。
export const MODEL_CALL_MAX_RETRIES = 10;
const RETRY_BASE_DELAY_MS = 1000;
const RETRY_MAX_DELAY_MS = 8000;

type RetryOptions = { maxRetries?: number; baseDelayMs?: number; maxDelayMs?: number; signal?: AbortSignal };

function describeError(error: unknown) {
  const status = (error as { status?: number } | null | undefined)?.status ?? (error as { statusCode?: number } | null | undefined)?.statusCode;
  const message = error instanceof Error ? error.message : String(error);
  return `${status ? `HTTP ${status}：` : ""}${message.slice(0, 200)}`;
}

function retryBackoffMs(attempt: number, baseDelayMs: number, maxDelayMs: number) {
  return Math.round(Math.min(baseDelayMs * 2 ** attempt, maxDelayMs) * (0.7 + Math.random() * 0.6));
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function retryModelCall<T>(call: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const maxRetries = options.maxRetries ?? MODEL_CALL_MAX_RETRIES;
  const baseDelayMs = options.baseDelayMs ?? RETRY_BASE_DELAY_MS;
  const maxDelayMs = options.maxDelayMs ?? RETRY_MAX_DELAY_MS;
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await call();
    } catch (error) {
      // 只有用户主动中止（signal 已置位）才放弃重试；上游把连接中断包装成 AbortError 名字
      // 而 signal 健康时属于可重试的断连，按承诺继续退避重试。
      if (options.signal?.aborted || attempt >= maxRetries) throw error;
      const waitMs = retryBackoffMs(attempt, baseDelayMs, maxDelayMs);
      console.warn(`[llm] 模型请求失败，${(waitMs / 1000).toFixed(1)} 秒后重试（第 ${attempt + 1}/${maxRetries} 次）：${describeError(error)}`);
      await delay(waitMs, options.signal);
    }
  }
}

export async function* retryableStream<T>(
  open: () => Promise<AsyncIterable<T>>,
  options: RetryOptions = {},
): AsyncGenerator<T, void, undefined> {
  const maxRetries = options.maxRetries ?? MODEL_CALL_MAX_RETRIES;
  const baseDelayMs = options.baseDelayMs ?? RETRY_BASE_DELAY_MS;
  const maxDelayMs = options.maxDelayMs ?? RETRY_MAX_DELAY_MS;
  for (let attempt = 0; ; attempt += 1) {
    let emitted = false;
    try {
      for await (const chunk of await open()) {
        emitted = true;
        yield chunk;
      }
      return;
    } catch (error) {
      // 已产出内容后的中途报错不能重试：重跑会从头输出造成重复，直接上抛由回合层处理。
      // 只有 signal 已置位的用户中止放弃重试；伪中止（AbortError 名但 signal 健康）视为断连重试。
      if (emitted || options.signal?.aborted || attempt >= maxRetries) throw error;
      const waitMs = retryBackoffMs(attempt, baseDelayMs, maxDelayMs);
      console.warn(`[llm] 模型流建立失败，${(waitMs / 1000).toFixed(1)} 秒后重试（第 ${attempt + 1}/${maxRetries} 次）：${describeError(error)}`);
      await delay(waitMs, options.signal);
    }
  }
}

// 给模型包上统一重试层；导出供测试验证 bindTools 的 this 绑定。
export function wrapModel(base: GraphModel): GraphModel {
  const wrapped: GraphModel = {
    invoke: (messages) => retryModelCall(() => base.invoke(messages)),
    async stream(messages, options) {
      return retryableStream(() => base.stream(messages, options), { signal: options?.signal });
    },
  };
  // bind(self) 固定 this：裸调用会让 langchain 内部读到 undefined（supportsStrictToolCalling 报错）。
  const bindTools = base.bindTools?.bind(base);
  if (bindTools) wrapped.bindTools = (tools) => wrapModel(bindTools(tools));
  return wrapped;
}

// 归一化 Base URL：去掉尾部斜杠；只填域名没有路径时默认补 /v1，兼容漏写路径的 OpenAI 兼容网关。
export function normalizeBaseUrl(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "");
  try {
    const parsed = new URL(trimmed);
    if (!parsed.pathname.replace(/\/+$/, "")) return `${parsed.origin}/v1${parsed.search}`;
  } catch {
    // 非法地址保持原样，由后续请求或校验报错。
  }
  return trimmed;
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
      create(config) {
        const settings = getModelSettings(config.model, { effort: config.effort, fast: config.fast });
        const base = new ChatOpenAI({
          model: config.model.trim(),
          ...settings,
          streaming: true,
          streamUsage: true,
          apiKey: config.apiKey.trim(),
          maxRetries: 0,
          configuration: {
            baseURL: normalizeBaseUrl(config.baseUrl),
            defaultHeaders: { "User-Agent": "Mozilla/5.0" },
          },
        }) as unknown as GraphModel;
        return wrapModel(base);
      },
    };
    ctx.provide("llm", service);
  },
};
