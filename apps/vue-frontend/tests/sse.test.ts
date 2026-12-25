import assert from "node:assert/strict";
import { createConnectionError, isTransientConnectionError, readSse, requestChatStream, SseConnectionError } from "../src/lib/sse.ts";

const encoder = new TextEncoder();

function responseWith(chunks: string[]) {
  return new Response(new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  }));
}

const events: Array<[string, unknown]> = [];
await readSse(responseWith(["event: done\ndata: {\"answer\":\"ok\"}\n\n"]), (event, data) => {
  events.push([event, data]);
});
assert.deepEqual(events, [["done", { answer: "ok" }]]);

// 网络错误转换为可识别连接中断，保留原始 cause 供排查。
const networkError = new TypeError("network error");
assert.throws(
  () => { throw createConnectionError(networkError, "回复连接中断"); },
  (error: unknown) => error instanceof SseConnectionError && error.message === "回复连接中断" && error.cause === networkError,
);
const abortError = Object.assign(new Error("aborted"), { name: "AbortError" });
assert.equal(createConnectionError(abortError, "回复连接中断"), abortError);
assert.equal(isTransientConnectionError(new SseConnectionError("连接中断")), true);
assert.equal(isTransientConnectionError(networkError), false);
assert.equal(isTransientConnectionError(new Error("模型请求失败")), false);

// 读取阶段断线归类为连接中断，业务事件的异常不能被误判为可续接断线。
const broken = new Response(new ReadableStream<Uint8Array>({
  start(controller) {
    controller.error(new TypeError("network error"));
  },
}));
await assert.rejects(readSse(broken, () => {}), (error: unknown) => (
  error instanceof SseConnectionError && error.message === "回复连接中断，已保留执行进度" && error.cause instanceof TypeError
));
await assert.rejects(
  readSse(responseWith(["event: error\ndata: {\"error\":\"模型配置错误\"}\n\n"]), () => {
    throw new Error("模型配置错误");
  }),
  (error: unknown) => error instanceof Error && !(error instanceof SseConnectionError) && error.message === "模型配置错误",
);

// 长时间无数据触发空闲超时，同样标记为连接中断以便自动续接。
const silent = new Response(new ReadableStream<Uint8Array>({ start() {} }));
await assert.rejects(readSse(silent, () => {}, 20), (error: unknown) => (
  error instanceof SseConnectionError && /连接超时/.test(error.message)
));

// 请求阶段的代理重载、断网与业务错误按是否可续接分别归类。
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = (async () => new Response("proxy unavailable", { status: 503 })) as typeof fetch;
  await assert.rejects(requestChatStream("/api/chat/dispatch", { method: "POST" }), (error: unknown) => (
    error instanceof SseConnectionError && /本机服务暂不可用（503）/.test(error.message)
  ));
  globalThis.fetch = (async () => { throw new TypeError("Failed to fetch"); }) as typeof fetch;
  await assert.rejects(requestChatStream("/api/chat/dispatch", { method: "POST" }), (error: unknown) => (
    error instanceof SseConnectionError && error.cause instanceof TypeError
  ));
  globalThis.fetch = (async () => new Response(JSON.stringify({ error: "请先填写模型配置" }), { status: 400 })) as typeof fetch;
  await assert.rejects(requestChatStream("/api/chat/dispatch", { method: "POST" }), (error: unknown) => (
    error instanceof Error && !(error instanceof SseConnectionError) && error.message === "请先填写模型配置"
  ));
  const aborted = Object.assign(new Error("aborted"), { name: "AbortError" });
  globalThis.fetch = (async () => { throw aborted; }) as typeof fetch;
  await assert.rejects(requestChatStream("/api/chat/dispatch", { method: "POST" }), (error: unknown) => error === aborted);
} finally {
  globalThis.fetch = originalFetch;
}

console.log("sse.test.ts passed（连接中断归类、业务错误透传与空闲超时）");
