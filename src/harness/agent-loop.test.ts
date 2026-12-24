import { deepEqual, equal } from "node:assert/strict";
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

  await test("同轮只读工具并行执行并发出阶段进度", async () => {
    let concurrent = 0;
    let maxConcurrent = 0;
    let arrived = 0;
    let releaseBoth!: () => void;
    const both = new Promise<void>((resolve) => { releaseBoth = resolve; });
    const toolMessages: string[] = [];
    const fakeWorkspace: Plugin = {
      name: "workspace",
      description: "fake workspace for concurrency test",
      kind: "tool",
      required: false,
      apply(ctx) {
        ctx.provide("workspace", { available: true, cwd: process.cwd(), hint: "", drainBackgroundEvents: () => "" });
      },
    };
    let round = 0;
    const scripted: Plugin = {
      name: "llm",
      description: "scripted parallel llm",
      kind: "core",
      required: true,
      apply(ctx) {
        ctx.provide("llm", {
          create() {
            return {
              bindTools() { return this; },
              async *stream(messages: Array<{ _getType?: () => string; content?: unknown }>) {
                round += 1;
                if (round === 1) {
                  yield {
                    content: "",
                    tool_calls: [
                      { id: "c1", name: "read_file", args: { path: "a.txt" } },
                      { id: "c2", name: "read_file", args: { path: "b.txt" } },
                    ],
                  };
                } else {
                  for (const message of messages) {
                    if (message._getType?.() === "tool") toolMessages.push(String(message.content));
                  }
                  yield { content: "并行读取完成" };
                }
              },
            };
          },
        });
      },
    };
    const ctx = createHarness([toolsPlugin, systemPromptPlugin, fakeWorkspace, scripted, agentLoopPlugin]);
    ctx.get<ToolRegistry>("tools").register({
      name: "read_file",
      description: "测试用并行读取",
      parameters: { path: { type: "string", required: true } },
      async execute(args) {
        concurrent += 1;
        maxConcurrent = Math.max(maxConcurrent, concurrent);
        arrived += 1;
        if (arrived === 2) releaseBoth();
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          // 必须等两个调用同时到达；若仍串行执行，第一个会在 1.5 秒后失败退出。
          await Promise.race([both, new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error("工具未并行执行")), 1500);
          })]);
        } finally {
          if (timer) clearTimeout(timer);
          concurrent -= 1;
        }
        return `内容:${String(args.path)}`;
      },
    });
    const events: StreamEvent[] = [];
    for await (const event of ctx.get<AgentLoop>("agentLoop").run({
      message: "读取两个文件",
      apiKey: "k",
      baseUrl: "http://localhost",
      model: "mock",
      mode: "agent",
      permission: "request",
    })) events.push(event);
    ctx.dispose();
    const progress = events.filter((event): event is Extract<StreamEvent, { type: "progress" }> => event.type === "progress");
    equal(progress[0]?.data.phase, "model");
    equal(progress[0]?.data.round, 1);
    const parallel = progress.find((event) => event.data.phase === "parallel");
    equal(parallel?.data.toolTotal, 2);
    equal(parallel?.data.tools?.join(","), "read_file,read_file");
    equal(progress.some((event) => event.data.phase === "model" && event.data.round === 2), true, "工具后进入第 2 轮");
    equal(progress.some((event) => event.data.phase === "answering"), true, "输出回答阶段可见");
    equal(maxConcurrent, 2, "两个只读工具同时执行");
    const toolEvents = events.filter((event): event is Extract<StreamEvent, { type: "tool" }> => event.type === "tool");
    const completed = toolEvents.filter((event) => event.data.status === "completed");
    deepEqual(completed.map((event) => (event.data.detail as { args: { path: string } }).args.path), ["a.txt", "b.txt"], "工具结果按原调用顺序回填");
    deepEqual(toolMessages.map((content) => content.includes("a.txt") ? "a" : content.includes("b.txt") ? "b" : "?"), ["a", "b"]);
    equal(events.some((event) => event.type === "done"), true);
  });

  await test("等待确认与工具执行发出明确进度阶段", async () => {
    let round = 0;
    const fakeWorkspace: Plugin = {
      name: "workspace",
      description: "fake workspace for approval progress",
      kind: "tool",
      required: false,
      apply(ctx) {
        ctx.provide("workspace", { available: true, cwd: process.cwd(), hint: "", drainBackgroundEvents: () => "" });
      },
    };
    const fakeApprovals: Plugin = {
      name: "approvals",
      description: "fake approval gate",
      kind: "core",
      required: false,
      apply(ctx) {
        ctx.provide("approvals", {
          wait: async () => true,
          resolve: () => true,
          pendingCount: () => 0,
          isAlwaysAllowed: () => false,
          fingerprintOf: () => undefined,
          addAlwaysAllowed: () => {},
          resetAlwaysAllowed: () => {},
        });
      },
    };
    const scripted: Plugin = {
      name: "llm",
      description: "scripted approval llm",
      kind: "core",
      required: true,
      apply(ctx) {
        ctx.provide("llm", {
          create() {
            return {
              bindTools() { return this; },
              async *stream() {
                round += 1;
                if (round === 1) yield { content: "", tool_calls: [{ id: "w1", name: "write_file", args: { path: "a.txt", content: "x" } }] };
                else yield { content: "写入完成" };
              },
            };
          },
        });
      },
    };
    const ctx = createHarness([toolsPlugin, systemPromptPlugin, fakeWorkspace, fakeApprovals, scripted, agentLoopPlugin]);
    ctx.get<ToolRegistry>("tools").register({
      name: "write_file",
      description: "测试用写入",
      parameters: { path: { type: "string", required: true }, content: { type: "string" } },
      execute: () => "{\"ok\":true}",
    });
    const events: StreamEvent[] = [];
    for await (const event of ctx.get<AgentLoop>("agentLoop").run({
      message: "写文件",
      apiKey: "k",
      baseUrl: "http://localhost",
      model: "mock",
      mode: "agent",
      permission: "request",
    })) events.push(event);
    ctx.dispose();
    const progress = events.filter((event): event is Extract<StreamEvent, { type: "progress" }> => event.type === "progress");
    const approval = progress.find((event) => event.data.phase === "approval");
    equal(approval?.data.tool, "write_file");
    equal(approval?.data.toolIndex, 1);
    equal(approval?.data.toolTotal, 1);
    const tool = progress.find((event) => event.data.phase === "tool");
    equal(tool?.data.tool, "write_file");
    equal(progress.some((event) => event.data.phase === "model" && event.data.round === 2), true);
    const approvalAt = events.findIndex((event) => event.type === "progress" && event.data.phase === "approval");
    const runningAt = events.findIndex((event) => event.type === "tool" && event.data.status === "running");
    equal(approvalAt < runningAt, true, "确认进度早于工具开始执行");
    equal(events.some((event) => event.type === "done"), true);
  });

  await test("工具 schema 按名称稳定排序并复用缓存", () => {
    const ctx = createHarness([toolsPlugin]);
    const tools = ctx.get<ToolRegistry>("tools");
    tools.register({ name: "z_tool", description: "z", parameters: {}, execute: () => "z" });
    tools.register({ name: "a_tool", description: "a", parameters: {}, execute: () => "a" });
    tools.register({ name: "m_tool", description: "m", parameters: {}, execute: () => "m" });
    const first = tools.schemas();
    const second = tools.schemas();
    ctx.dispose();
    deepEqual(first.map((schema) => schema.function.name), ["a_tool", "m_tool", "z_tool"]);
    equal(first[0] === second[0], true, "相同工具定义复用同一 schema 对象");
  });

  await test("续接上下文注入当前用户消息尾部且不污染 system 前缀", async () => {
    let systemPrompt = "";
    let userTail = "";
    const scripted: Plugin = {
      name: "llm",
      description: "capture resume context llm",
      kind: "core",
      required: true,
      apply(ctx) {
        ctx.provide("llm", {
          create() {
            return {
              async *stream(messages: Array<{ _getType?: () => string; content: unknown }>) {
                const system = messages.find((message) => message._getType?.() === "system");
                const human = [...messages].reverse().find((message) => message._getType?.() === "human");
                systemPrompt = String(system?.content || "");
                userTail = String(human?.content || "");
                yield { content: "已从上次中断处继续完成" };
              },
            };
          },
        });
      },
    };
    const ctx = createHarness([toolsPlugin, systemPromptPlugin, scripted, agentLoopPlugin]);
    const events: StreamEvent[] = [];
    for await (const event of ctx.get<AgentLoop>("agentLoop").run({
      message: "请从中断处继续",
      apiKey: "k",
      baseUrl: "http://localhost",
      model: "mock",
      mode: "agent",
      resumeContext: "计划进度：\n1. [已完成] 检查磁盘占用\n工具执行记录：\n- [已完成，可复用结果] 执行命令 df -h\n  结果：已检查 C/D 盘",
    })) events.push(event);
    ctx.dispose();
    equal(userTail.includes("【中断续接上下文】"), true, "续接上下文附加在用户消息中");
    equal(userTail.includes("检查磁盘占用"), true);
    equal(userTail.includes("已检查 C/D 盘"), true);
    equal(userTail.includes("不要从头重做整个任务"), true);
    equal(systemPrompt.includes("检查磁盘占用"), false, "续接内容不进 system，避免破坏前缀缓存");
    equal(events.some((event) => event.type === "done"), true);
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
