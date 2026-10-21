import { equal } from "node:assert/strict";
import { createHarness, type Plugin } from "./kernel";
import { agentLoopPlugin, type AgentLoop } from "./plugins/agent-loop";
import { sessionPlugin } from "./plugins/session";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { toolsPlugin } from "./plugins/tools";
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
  const ctx = createHarness([sessionPlugin, toolsPlugin, systemPromptPlugin, hangingLlm(), agentLoopPlugin]);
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
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
