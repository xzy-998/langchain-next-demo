import { deepEqual, equal, ok, rejects } from "node:assert/strict";
import { abortError } from "../abort";
import { MODEL_CALL_MAX_RETRIES, retryModelCall, retryableStream, supportsOpenAiPromptCacheKey, wrapModel } from "./llm";

type BaseLike = Parameters<typeof wrapModel>[0];

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

function httpError(status: number, message: string) {
  const error = new Error(`${status} ${message}`);
  (error as { status?: number }).status = status;
  return error;
}

// 测试用极短退避（1~2ms），只验证重试次数与顺序，不真等退避时间。
const fast = { baseDelayMs: 1, maxDelayMs: 2 };

async function main() {
  // invoke：任何类型错误都重试——429 两次后成功。
  await test("invoke 429 重试两次后成功", async () => {
    let calls = 0;
    const call = async () => {
      calls += 1;
      if (calls <= 2) throw httpError(429, "rate limited");
      return "ok";
    };
    equal(await retryModelCall(call, fast), "ok");
    equal(calls, 3);
  });

  // invoke：401 鉴权失败同样重试（用户要求全类型重试，覆盖库默认的 STATUS_NO_RETRY 分类）。
  await test("invoke 401 也重试", async () => {
    let calls = 0;
    const call = async () => {
      calls += 1;
      if (calls === 1) throw httpError(401, "bad key");
      return "done";
    };
    equal(await retryModelCall(call, fast), "done");
    equal(calls, 2);
  });

  // invoke：持续失败时正好尝试 1 + 10 次，抛最后一次错误。
  await test("invoke 重试 10 次耗尽后抛最后错误", async () => {
    let calls = 0;
    const call = async () => {
      calls += 1;
      throw httpError(500, "down");
    };
    await rejects(() => retryModelCall(call, fast), /500 down/);
    equal(calls, MODEL_CALL_MAX_RETRIES + 1);
  });

  // invoke：AbortError 名但 signal 健康属于伪中止（上游断连伪装），按断连重试；
  // 只有 signal 已置位的用户中止才 0 次重试。
  await test("invoke 伪中止重试、真中止跳过", async () => {
    let calls = 0;
    const call = async () => {
      calls += 1;
      if (calls <= 2) throw abortError();
      return "ok";
    };
    equal(await retryModelCall(call, fast), "ok");
    equal(calls, 3, "伪中止（无 signal）应继续重试");
    const controller = new AbortController();
    controller.abort();
    let abortedCalls = 0;
    await rejects(
      () =>
        retryModelCall(async () => {
          abortedCalls += 1;
          throw abortError();
        }, { ...fast, signal: controller.signal }),
    );
    equal(abortedCalls, 1, "signal 已置位的真中止立即放弃");
  });

  // invoke：退避等待期间用户中止，立即停止且不再发请求。
  await test("invoke 退避等待中被中止", async () => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 5);
    let calls = 0;
    await rejects(
      () =>
        retryModelCall(async () => {
          calls += 1;
          throw httpError(429, "limit");
        }, { baseDelayMs: 300, maxDelayMs: 300, signal: controller.signal }),
    );
    equal(calls, 1);
  });

  // stream：建流失败两次后成功，chunk 完整透传。
  await test("stream 建流失败后重试并完整透传", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      if (opens <= 2) throw httpError(429, "busy");
      return (async function* () {
        yield "a";
        yield "b";
      })();
    };
    const chunks: string[] = [];
    for await (const chunk of retryableStream(open, fast)) chunks.push(chunk as string);
    deepEqual(chunks, ["a", "b"]);
    equal(opens, 3);
  });

  // stream：已产出内容后中途报错不重试（重跑会重复输出），原样上抛。
  await test("stream 产出内容后中途报错不重试", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      return (async function* () {
        yield "a";
        throw httpError(502, "mid");
      })();
    };
    const chunks: string[] = [];
    await rejects(async () => {
      for await (const chunk of retryableStream(open, fast)) chunks.push(chunk as string);
    }, /502 mid/);
    deepEqual(chunks, ["a"]);
    equal(opens, 1);
  });

  // stream：建流持续失败时正好尝试 1 + 10 次。
  await test("stream 重试 10 次耗尽后抛最后错误", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      throw httpError(503, "unavailable");
    };
    await rejects(async () => {
      for await (const chunk of retryableStream(open, fast)) void chunk;
    }, /503 unavailable/);
    equal(opens, MODEL_CALL_MAX_RETRIES + 1);
  });

  // stream：建流阶段伪中止（AbortError 名、signal 健康）同样重试。
  await test("stream 伪中止建流失败重试", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      if (opens <= 2) throw abortError();
      return (async function* () {
        yield "a";
      })();
    };
    const chunks: string[] = [];
    for await (const chunk of retryableStream(open, fast)) chunks.push(chunk as string);
    deepEqual(chunks, ["a"]);
    equal(opens, 3);
  });

  // stream：退避等待期间中止，立即停止且不再建流。
  await test("stream 退避等待中被中止", async () => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 5);
    let opens = 0;
    const open = async () => {
      opens += 1;
      throw httpError(429, "limit");
    };
    await rejects(async () => {
      for await (const chunk of retryableStream(open, { baseDelayMs: 300, maxDelayMs: 300, signal: controller.signal })) void chunk;
    });
    equal(opens, 1);
  });

  // stream：上游建立连接或等待分片长期无响应时按超时中止并受总时限约束，不会无限挂起。
  await test("stream 等待分片超时并受总时限约束", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      return (async function* () {
        await new Promise<never>(() => {});
      })();
    };
    const started = Date.now();
    await rejects(async () => {
      for await (const chunk of retryableStream(open, { timeoutMs: 25, idleTimeoutMs: 25, totalTimeoutMs: 90, baseDelayMs: 1, maxDelayMs: 2 })) void chunk;
    }, /超时/);
    equal(opens >= 2 && opens <= 5, true, "总时限内限制挂起重试次数");
    equal(Date.now() - started < 1000, true, "超时后快速结束等待");
  });

  // stream：已经产出内容后分片间隔超时不再重试，直接上抛超时错误。
  await test("stream 产出后空闲超时不重试", async () => {
    let opens = 0;
    const open = async () => {
      opens += 1;
      return (async function* () {
        yield "a";
        await new Promise<never>(() => {});
      })();
    };
    const chunks: string[] = [];
    await rejects(async () => {
      for await (const chunk of retryableStream(open, { timeoutMs: 50, idleTimeoutMs: 25, totalTimeoutMs: 500 })) chunks.push(chunk as string);
    }, /模型响应超时/);
    deepEqual(chunks, ["a"]);
    equal(opens, 1);
  });

  // invoke：单次调用挂起时也按超时中止并受总时限约束。
  await test("invoke 挂起调用超时并受总时限约束", async () => {
    let calls = 0;
    const started = Date.now();
    await rejects(
      () => retryModelCall(async () => {
        calls += 1;
        return new Promise<never>(() => {});
      }, { timeoutMs: 25, totalTimeoutMs: 90, baseDelayMs: 1, maxDelayMs: 2 }),
      /超时/,
    );
    equal(calls >= 2 && calls <= 5, true, "总时限内限制挂起重试次数");
    equal(Date.now() - started < 1000, true, "超时后快速结束等待");
  });

  // stream：用户主动中止时把中止信号传给底层模型并立即结束，不等待超时。
  await test("stream 用户中止立即终止底层请求", async () => {
    const controller = new AbortController();
    let received: AbortSignal | undefined;
    const open = async (signal?: AbortSignal) => {
      received = signal;
      return (async function* () {
        await new Promise<never>((_, reject) => {
          const abort = () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          };
          if (signal?.aborted) abort();
          else signal?.addEventListener("abort", abort, { once: true });
        });
      })();
    };
    setTimeout(() => controller.abort(), 10);
    const started = Date.now();
    await rejects(async () => {
      for await (const chunk of retryableStream(open, { signal: controller.signal, timeoutMs: 1000, totalTimeoutMs: 2000 })) void chunk;
    });
    equal(received?.aborted, true, "底层请求收到中止信号");
    equal(Date.now() - started < 500, true, "中止后立即结束");
  });

  // wrapModel：bindTools 必须以 base 为 this 调用（裸函数调用会丢 this，
  // langchain 内部读 undefined.supportsStrictToolCalling 直接崩——分派回合曾因此全挂）。
  await test("wrapModel bindTools 保留 this 绑定", () => {
    let captured: unknown = null;
    const inner = {
      invoke: async () => ({}) as never,
      stream: async () => (async function* () {})(),
    };
    const base = {
      invoke: async () => ({}) as never,
      stream: async () => (async function* () {})(),
      bindTools(tools: unknown[]) {
        captured = this;
        void tools;
        return inner;
      },
    } as unknown as BaseLike;
    const bound = wrapModel(base).bindTools!([]);
    ok(captured === base, "bindTools 必须以 base 为 this");
    // 绑定产物也应继续包着重试层（invoke/stream 可用）。
    equal(typeof bound.invoke, "function");
    equal(typeof bound.stream, "function");
  });

  // wrapModel 可选重试上限：辅助请求传入较低上限时快速失败，不拖满全局重试预算。
  await test("wrapModel 支持覆盖重试上限", async () => {
    let calls = 0;
    const base = {
      invoke: async () => { calls += 1; throw new Error("400 bad request"); },
      stream: async () => (async function* () { calls += 1; throw new Error("400 bad request"); })(),
    } as unknown as BaseLike;
    let streamError: unknown;
    try {
      for await (const _chunk of await wrapModel(base, { maxRetries: 0 }).stream!([])) void _chunk;
    } catch (error) {
      streamError = error;
    }
    ok(streamError instanceof Error && /400 bad request/.test(streamError.message), "低重试上限时直接抛出上游错误");
    equal(calls, 1, "只尝试一次即结束，不进入全局十次重试");
  });

  // 只有官方 OpenAI 域名发送 prompt_cache_key：其他兼容网关保持原有请求体，避免不识别字段报错。
  await test("prompt_cache_key 仅对官方 OpenAI 域名启用", () => {
    equal(supportsOpenAiPromptCacheKey("https://api.openai.com/v1"), true);
    equal(supportsOpenAiPromptCacheKey("https://api.openai.com"), true);
    equal(supportsOpenAiPromptCacheKey("https://api.deepseek.com"), false);
    equal(supportsOpenAiPromptCacheKey("https://gateway.example.com/v1"), false);
    equal(supportsOpenAiPromptCacheKey("not-a-url"), false);
  });

  console.log("ok llm.retry：429/401 重试、10 次耗尽、Abort 跳过、退避中中止、建流重试、产出后不重试、bindTools this 绑定");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
