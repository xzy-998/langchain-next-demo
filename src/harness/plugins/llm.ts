import { BaseMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { END, MessagesAnnotation, START, StateGraph } from "@langchain/langgraph";
import { abortError, isAbortError } from "../abort";
import type { Plugin } from "../kernel";
import type { LlmConfig } from "../types";
import { getModelSettings } from "../vision";

type GraphModel = {
  invoke(messages: BaseMessage[], options?: { signal?: AbortSignal }): Promise<BaseMessage>;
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
// 单次建流与流式分块各有超时上限，建流阶段重试总耗时封顶 2 分钟，避免上游挂起时无限等待。
export const MODEL_CALL_MAX_RETRIES = 10;
export const MODEL_REQUEST_TIMEOUT_MS = 60_000;
export const MODEL_STREAM_IDLE_TIMEOUT_MS = 60_000;
export const MODEL_RETRY_TOTAL_TIMEOUT_MS = 120_000;
const RETRY_BASE_DELAY_MS = 1000;
const RETRY_MAX_DELAY_MS = 8000;

type RetryOptions = {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  signal?: AbortSignal;
  timeoutMs?: number;
  idleTimeoutMs?: number;
  totalTimeoutMs?: number;
};

export class ModelTimeoutError extends Error {
  constructor(message = "模型响应超时") {
    super(message);
    this.name = "ModelTimeoutError";
  }
}

function describeError(error: unknown) {
  const status = (error as { status?: number } | null | undefined)?.status ?? (error as { statusCode?: number } | null | undefined)?.statusCode;
  const message = error instanceof Error ? error.message : String(error);
  return `${status ? `HTTP ${status}：` : ""}${message.slice(0, 200)}`;
}

function timeoutError(label: string, ms: number) {
  return new ModelTimeoutError(`${label}（${Math.max(1, Math.round(ms / 1000))} 秒无响应）`);
}

// 给异步操作加超时；超时后先通知调用方中止底层连接，再以统一的超时错误返回。
function withTimeout<T>(operation: Promise<T>, timeoutMs: number, onTimeout?: () => void, label = "模型响应超时"): Promise<T> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const ms = Math.max(1, timeoutMs);
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      onTimeout?.();
      reject(timeoutError(label, ms));
    }, ms);
    operation.then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      },
    );
  });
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
  const timeoutMs = options.timeoutMs ?? MODEL_REQUEST_TIMEOUT_MS;
  const totalTimeoutMs = options.totalTimeoutMs ?? MODEL_RETRY_TOTAL_TIMEOUT_MS;
  const startedAt = Date.now();
  for (let attempt = 0; ; attempt += 1) {
    const remaining = totalTimeoutMs - (Date.now() - startedAt);
    if (remaining <= 0) throw new ModelTimeoutError("模型请求重试超时");
    try {
      return await withTimeout(Promise.resolve().then(() => call()), Math.min(timeoutMs, remaining), undefined, "模型请求超时");
    } catch (error) {
      // 只有用户主动中止（signal 已置位）才放弃重试；上游把连接中断包装成 AbortError 名字
      // 而 signal 健康时属于可重试的断连，按承诺继续退避重试。
      if (options.signal?.aborted || attempt >= maxRetries) throw error;
      const elapsed = Date.now() - startedAt;
      if (elapsed >= totalTimeoutMs) throw error;
      const waitMs = Math.min(retryBackoffMs(attempt, baseDelayMs, maxDelayMs), Math.max(1, totalTimeoutMs - elapsed));
      console.warn(`[llm] 模型请求失败，${(waitMs / 1000).toFixed(1)} 秒后重试（第 ${attempt + 1}/${maxRetries} 次）：${describeError(error)}`);
      await delay(waitMs, options.signal);
    }
  }
}

export async function* retryableStream<T>(
  open: (signal?: AbortSignal) => Promise<AsyncIterable<T>>,
  options: RetryOptions = {},
): AsyncGenerator<T, void, undefined> {
  const maxRetries = options.maxRetries ?? MODEL_CALL_MAX_RETRIES;
  const baseDelayMs = options.baseDelayMs ?? RETRY_BASE_DELAY_MS;
  const maxDelayMs = options.maxDelayMs ?? RETRY_MAX_DELAY_MS;
  const firstTimeoutMs = options.timeoutMs ?? MODEL_REQUEST_TIMEOUT_MS;
  const idleTimeoutMs = options.idleTimeoutMs ?? MODEL_STREAM_IDLE_TIMEOUT_MS;
  const totalTimeoutMs = options.totalTimeoutMs ?? MODEL_RETRY_TOTAL_TIMEOUT_MS;
  const outerSignal = options.signal;
  const startedAt = Date.now();
  for (let attempt = 0; ; attempt += 1) {
    const attemptController = new AbortController();
    const abortAttempt = () => attemptController.abort(outerSignal?.reason);
    if (outerSignal?.aborted) abortAttempt();
    else outerSignal?.addEventListener("abort", abortAttempt, { once: true });
    let emitted = false;
    let completed = false;
    try {
      const remaining = totalTimeoutMs - (Date.now() - startedAt);
      if (remaining <= 0) throw new ModelTimeoutError("模型请求重试超时");
      // 连接与首个分片共用同一等待时限，超时后中止本次底层请求并进入重试。
      const firstDeadline = Date.now() + Math.min(firstTimeoutMs, remaining);
      const iterable = await withTimeout(
        Promise.resolve().then(() => open(attemptController.signal)),
        Math.max(1, firstDeadline - Date.now()),
        () => attemptController.abort(),
        "模型响应超时",
      );
      const iterator = iterable[Symbol.asyncIterator]();
      while (true) {
        const waitMs = emitted ? idleTimeoutMs : Math.max(1, firstDeadline - Date.now());
        const result = await withTimeout(
          Promise.resolve().then(() => iterator.next()),
          waitMs,
          () => attemptController.abort(),
          "模型响应超时",
        );
        if (result.done) {
          completed = true;
          return;
        }
        emitted = true;
        yield result.value;
      }
    } catch (error) {
      if (outerSignal?.aborted) throw abortError();
      // 已产出内容后的中途报错不能重试：重跑会从头输出造成重复，直接上抛由回合层处理。
      // 只有 signal 已置位的用户中止放弃重试；伪中止（AbortError 名但 signal 健康）视为断连重试。
      if (emitted || attempt >= maxRetries) throw error;
      const elapsed = Date.now() - startedAt;
      if (elapsed >= totalTimeoutMs) throw error;
      const waitMs = Math.min(retryBackoffMs(attempt, baseDelayMs, maxDelayMs), Math.max(1, totalTimeoutMs - elapsed));
      console.warn(`[llm] 模型流建立失败，${(waitMs / 1000).toFixed(1)} 秒后重试（第 ${attempt + 1}/${maxRetries} 次）：${describeError(error)}`);
      await delay(waitMs, outerSignal);
    } finally {
      outerSignal?.removeEventListener("abort", abortAttempt);
      if (!completed) attemptController.abort();
    }
  }
}

// 给模型包上统一重试层；导出供测试验证 bindTools 的 this 绑定。
export function wrapModel(base: GraphModel, retryOverrides: { maxRetries?: number } = {}): GraphModel {
  const wrapped: GraphModel = {
    invoke: (messages, options) => retryModelCall(() => base.invoke(messages, options), { ...retryOverrides, signal: options?.signal }),
    async stream(messages, options) {
      return retryableStream((signal) => base.stream(messages, { ...options, signal }), { ...retryOverrides, signal: options?.signal });
    },
  };
  // bind(self) 固定 this：裸调用会让 langchain 内部读到 undefined（supportsStrictToolCalling 报错）。
  const bindTools = base.bindTools?.bind(base);
  if (bindTools) wrapped.bindTools = (tools) => wrapModel(bindTools(tools), retryOverrides);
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

// 仅官方 OpenAI 接口发送 prompt_cache_key：其他兼容网关未必接受该字段，而 DeepSeek 等本身已自动前缀缓存。
export function supportsOpenAiPromptCacheKey(baseUrl: string) {
  try {
    return new URL(normalizeBaseUrl(baseUrl)).hostname.toLowerCase() === "api.openai.com";
  } catch {
    return false;
  }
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
        const threadId = config.threadId?.trim();
        const cacheFields = threadId && supportsOpenAiPromptCacheKey(config.baseUrl)
          ? { promptCacheKey: `code998:${threadId}`.slice(0, 64) }
          : {};
        const formatFields = config.responseFormat === "json_object"
          ? { modelKwargs: { response_format: { type: "json_object" } } }
          : {};
        const base = new ChatOpenAI({
          model: config.model.trim(),
          ...settings,
          ...cacheFields,
          ...formatFields,
          streaming: true,
          streamUsage: true,
          apiKey: config.apiKey.trim(),
          maxRetries: 0,
          timeout: MODEL_REQUEST_TIMEOUT_MS,
          configuration: {
            baseURL: normalizeBaseUrl(config.baseUrl),
            defaultHeaders: { "User-Agent": "Mozilla/5.0" },
          },
        }) as unknown as GraphModel;
        return wrapModel(base, typeof config.maxRetries === "number" ? { maxRetries: config.maxRetries } : {});
      },
    };
    ctx.provide("llm", service);
  },
};
