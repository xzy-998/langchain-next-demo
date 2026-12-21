import { equal } from "node:assert/strict";
import { createHarness, type Plugin } from "./kernel";
import { agentLoopPlugin, type AgentLoop } from "./plugins/agent-loop";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { toolsPlugin, type ToolRegistry } from "./plugins/tools";
import type { StreamEvent } from "./types";

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

function hangingLlm(): Plugin {
  return {
    name: "llm",
    description: "mock hanging stream",
    kind: "core",
    required: true,
    apply(ctx) {
      ctx.provide("llm", {
        create() {
          return {
            async stream(_messages: unknown, options?: { signal?: AbortSignal }) {
              return (async function* () {
                yield { content: "部分输出" };
                await new Promise<never>((_, reject) => {
                  const abort = () => {
                    const error = new Error("Aborted");
                    error.name = "AbortError";
                    reject(error);
                  };
                  if (options?.signal?.aborted) abort();
                  else options?.signal?.addEventListener("abort", abort, { once: true });
                });
              })();
            },
          };
        },
      });
    },
  };
}

function createLoop() {
  const ctx = createHarness([toolsPlugin, systemPromptPlugin, hangingLlm(), agentLoopPlugin]);
  return { ctx, loop: ctx.get<AgentLoop>("agentLoop") };
}

async function run(loop: AgentLoop, signal?: AbortSignal, onEvent?: (event: StreamEvent) => void) {
  const events: StreamEvent[] = [];
  for await (const event of loop.run({
    message: "你好",
    apiKey: "k",
    baseUrl: "http://localhost",
    model: "mock",
  }, signal)) {
    events.push(event);
    onEvent?.(event);
  }
  return events;
}

async function main() {
  await test("中断后发出 interrupted 而不是 done", async () => {
    const { ctx, loop } = createLoop();
    const controller = new AbortController();
    const events = await run(loop, controller.signal, (event) => {
      if (event.type === "message") controller.abort();
    });
    ctx.dispose();
    equal(events.some((event) => event.type === "message"), true);
    equal(events.some((event) => event.type === "interrupted"), true);
    equal(events.some((event) => event.type === "done"), false);
  });

  await test("开始前中断也发出 interrupted", async () => {
    const { ctx, loop } = createLoop();
    const events = await run(loop, AbortSignal.abort());
    ctx.dispose();
    equal(events.some((event) => event.type === "interrupted"), true);
    equal(events.some((event) => event.type === "done"), false);
  });

  await test("记忆索引注入与 read_memory 按需读取", async () => {
    let userTail = "";
    const scripted: Plugin = {
      name: "llm",
      description: "scripted memory llm",
      kind: "core",
      required: true,
      apply(ctx) {
        let round = 0;
        ctx.provide("llm", {
          create() {
            return {
              async *stream(messages: Array<{ _getType?: () => string; content: unknown }>) {
                round += 1;
                const lastUser = [...messages].reverse().find((message) => message._getType?.() === "human");
                userTail = String(lastUser?.content || "");
                if (round === 1) yield { content: "", tool_calls: [{ id: "call-m1", name: "read_memory", args: { ids: ["mm1", "mm9"] } }] };
                else yield { content: "记忆已读取" };
              },
            };
          },
        });
      },
    };
    const ctx = createHarness([toolsPlugin, systemPromptPlugin, scripted, agentLoopPlugin]);
    const loop = ctx.get<AgentLoop>("agentLoop");
    const events: StreamEvent[] = [];
    for await (const event of loop.run({
      message: "帮我看下这个偏好",
      apiKey: "k",
      baseUrl: "http://localhost",
      model: "mock",
      mode: "agent",
      memories: [
        { id: "mm1", type: "user", description: "界面偏好深色主题", content: "用户所有界面偏好深色主题，包括聊天与设置页。" },
        { id: "mm2", type: "project", description: "包管理器是 pnpm", content: "本项目包管理器固定 pnpm。" },
      ],
    }, undefined)) events.push(event);
    ctx.dispose();
    // 索引常驻：用户消息尾部带 id 与摘要，不带完整内容。
    equal(userTail.includes("[mm1] user: 界面偏好深色主题"), true, "索引注入含 id 与摘要");
    equal(userTail.includes("包括聊天与设置页"), false, "完整内容不随索引注入");
    const toolEvents = events.filter((event) => event.type === "tool") as Extract<StreamEvent, { type: "tool" }>[];
    const completed = toolEvents.find((event) => event.data.name === "read_memory" && event.data.status === "completed");
    equal(Boolean(completed), true, "read_memory 执行完成");
    const detail = completed?.data.detail as { result?: string } | undefined;
    const parsed = JSON.parse(String(detail?.result || "{}")) as { entries: Array<{ id: string; content: string }>; missing: string[] };
    equal(parsed.entries.length, 1);
    equal(parsed.entries[0].id, "mm1");
    equal(parsed.entries[0].content, "用户所有界面偏好深色主题，包括聊天与设置页。");
    equal(parsed.missing[0], "mm9", "不存在的 id 进 missing");
    equal(events.some((event) => event.type === "done"), true);
  });

  await test("工具轮次不设上限，模型持续调用时继续执行", async () => {
    let rounds = 0;
    const scripted: Plugin = {
      name: "llm",
      description: "long tool loop llm",
      kind: "core",
      required: true,
      apply(ctx) {
        ctx.provide("llm", {
          create() {
            return {
              async *stream() {
                rounds += 1;
                // 前 25 轮持续调用工具（超过原先 8/16 轮上限），第 26 轮给出最终回答。
                if (rounds <= 25) yield { content: "", tool_calls: [{ id: `call-${rounds}`, name: "noop_tool", args: { index: rounds } }] };
                else yield { content: "长任务完成" };
              },
              bindTools() {
                return this;
              },
            };
          },
        });
      },
    };
    const ctx = createHarness([toolsPlugin, systemPromptPlugin, scripted, agentLoopPlugin]);
    ctx.get<ToolRegistry>("tools").register({
      name: "noop_tool",
      description: "测试用空工具",
      parameters: {},
      execute: () => "noop-result",
    });
    const loop = ctx.get<AgentLoop>("agentLoop");
    const events: StreamEvent[] = [];
    for await (const event of loop.run({
      message: "帮我检查整个项目",
      apiKey: "k",
      baseUrl: "http://localhost",
      model: "mock",
      mode: "agent",
    }, undefined)) events.push(event);
    ctx.dispose();
    equal(rounds, 26, "持续执行到模型不再调用工具");
    const toolEvents = events.filter((event): event is Extract<StreamEvent, { type: "tool" }> => event.type === "tool");
    equal(toolEvents.filter((event) => event.data.status === "completed").length, 25, "工具调用全部执行");
    equal(events.some((event) => event.type === "error"), false, "长工具链不产生错误事件");
    const done = events.find((event) => event.type === "done") as Extract<StreamEvent, { type: "done" }> | undefined;
    equal(done?.data.answer, "长任务完成");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
