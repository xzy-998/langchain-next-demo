import { equal, match, throws } from "node:assert/strict";
import { abortError, isAbortError, throwIfAborted } from "./abort";
import { createHarness, type Plugin } from "./kernel";
import { accumulateToolCallChunks, createHistoryMessages, extractStreamDelta } from "./stream";
import { createCompactPrompt } from "./plugins/compact";
import { createImageBatches, getImageRequestError, getModelSettings } from "./vision";

function test(name: string, fn: () => void) {
  fn();
  console.log("ok", name);
}

test("插件卸载时撤回服务", () => {
  const greet: Plugin = {
    name: "greet",
    description: "demo",
    kind: "core",
    apply(ctx) {
      ctx.provide("greet", { hello: () => "hi" });
    },
  };
  const root = createHarness([greet]);
  equal((root.get("greet") as { hello: () => string }).hello(), "hi");
  root.children[0].dispose();
  equal(root.tryGet("greet"), undefined);
});

test("插件依赖缺失时拒绝加载", () => {
  const child: Plugin = {
    name: "needs-tools",
    description: "demo",
    kind: "tool",
    inject: ["tools"],
    apply() {},
  };
  throws(() => createHarness([child]), /依赖缺失：tools/);
});

test("事件监听随插件卸载移除", () => {
  let count = 0;
  const plugin: Plugin = {
    name: "listener",
    description: "demo",
    kind: "core",
    apply(ctx) {
      ctx.on("ping", () => {
        count += 1;
      });
    },
  };
  const root = createHarness([plugin]);
  root.emit("ping");
  root.children[0].dispose();
  root.emit("ping");
  equal(count, 1);
});

test("官方 DeepSeek 接口拒绝图片", () => {
  equal(Boolean(getImageRequestError({ baseUrl: "https://api.deepseek.com", model: "deepseek-chat", images: [{ name: "a.png", dataUrl: "data:image/png;base64,aa" }] })), true);
  equal(getImageRequestError({ baseUrl: "http://localhost:8000/v1", model: "deepseek-ai/DeepSeek-OCR", images: [{ name: "a.png", dataUrl: "x" }] }), "");
});

test("OCR 模型按图片拆批", () => {
  const batches = createImageBatches({
    message: "ocr",
    model: "deepseek-ai/DeepSeek-OCR",
    images: [
      { name: "a.png", dataUrl: "a" },
      { name: "b.png", dataUrl: "b" },
    ],
  });
  equal(batches.length, 2);
});

test("普通模型可带推理力度", () => {
  const settings = getModelSettings("deepseek-chat", { effort: "high" }) as { modelKwargs?: { reasoning_effort?: string } };
  equal(settings.modelKwargs?.reasoning_effort, "high");
});

test("快速档降低推理力度以缩短执行耗时", () => {
  const fast = getModelSettings("deepseek-chat", { effort: "high", fast: true }) as { modelKwargs?: { reasoning_effort?: string } };
  equal(fast.modelKwargs?.reasoning_effort, "low");
  const normal = getModelSettings("deepseek-chat", { effort: "high", fast: false }) as { modelKwargs?: { reasoning_effort?: string } };
  equal(normal.modelKwargs?.reasoning_effort, "high");
});

test("流式增量提取 reasoning 与文本", () => {
  const delta = extractStreamDelta({
    content: [{ type: "text", text: "hi" }],
    additional_kwargs: { reasoning_content: "think" },
  });
  equal(delta.text, "hi");
  equal(delta.reasoning, "think");
});

test("工具调用分片可拼接", () => {
  const acc: Array<{ id: string; name: string; args: string }> = [];
  accumulateToolCallChunks(acc, { tool_call_chunks: [{ index: 0, id: "1", name: "read", args: "{\"p" }] });
  accumulateToolCallChunks(acc, { tool_call_chunks: [{ index: 0, args: "ath\"}" }] });
  equal(acc[0].name, "read");
  equal(acc[0].args, "{\"path\"}");
});

test("历史窗口：后端不重复滑动截断，保留前端稳定窗口", () => {
  const history: Array<{ role: "user" | "assistant"; content: string }> = Array.from({ length: 100 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", content: `消息${index}` }));
  const messages = createHistoryMessages(history);
  // 前端稳定窗口最多送 120 条，后端上限必须覆盖它：100 条应全部保留且顺序稳定，
  // 否则 .slice(-40) 每回合丢最旧一条，供应商前缀缓存整体失效。
  equal(messages.length, 100);
  equal(messages[0].content, "消息0");
  equal(messages.at(-1)?.content, "消息99");
  const roles = messages.map((message) => message.constructor.name);
  equal(roles[0], "HumanMessage");
  equal(roles[1], "AIMessage");
  // 异常调用方超量投递时仍有防护上限。
  equal(createHistoryMessages(Array.from({ length: 500 }, (_, index) => ({ role: "user", content: `m${index}` }))).length, 120);
});

test("压缩提示包含对话原文", () => {
  const prompt = createCompactPrompt([{ role: "user", content: "hello" }]);
  match(prompt, /hello/);
});

test("识别 AbortError", () => {
  equal(isAbortError(abortError()), true);
  equal(isAbortError(new Error("no")), false);
  throws(() => throwIfAborted(AbortSignal.abort()), /Aborted/);
});
