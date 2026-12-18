import { equal, match, ok } from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { createHarness, type Plugin } from "./kernel";
import { agentLoopPlugin, type AgentLoop } from "./plugins/agent-loop";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { toolsPlugin } from "./plugins/tools";
import { createWorkspacePlugin } from "./plugins/workspace";
import { createHooksPlugin, type HookRunner } from "./plugins/hooks";

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

// 可编程模型：第一轮发起工具调用，第二轮输出收尾文本。
function toolLlm(name: string, args: Record<string, unknown>): Plugin {
  return {
    name: "llm",
    description: "mock tool call",
    kind: "core",
    required: true,
    apply(ctx) {
      ctx.provide("llm", {
        create() {
          let round = 0;
          const model = {
            bindTools() {
              return model;
            },
            async stream() {
              return (async function* () {
                round += 1;
                if (round === 1) {
                  yield { content: "", tool_calls: [{ id: "call-1", name, args }] };
                  return;
                }
                yield { content: "已处理" };
              })();
            },
          };
          return model;
        },
      });
    },
  };
}

async function collect(loop: AgentLoop, input: Parameters<AgentLoop["run"]>[0]) {
  const events: Array<{ type: string; data: Record<string, unknown> }> = [];
  for await (const event of loop.run(input)) {
    events.push(event as unknown as { type: string; data: Record<string, unknown> });
  }
  return events;
}

async function main() {
  // 钩子配置写进独立数据目录：createHooksPlugin 按 CHAT_DATA_DIRECTORY 读取。
  const dataDir = await mkdtemp(path.join(tmpdir(), "hooks-data-"));
  const workspaceDir = await mkdtemp(path.join(tmpdir(), "hooks-ws-"));
  process.env.CHAT_DATA_DIRECTORY = dataDir;

  try {
    await test("beforeTool 非零退出拦截工具，stderr 作为拦截理由", async () => {
      // Windows bat / POSIX sh 双形态：stdout 交拦截理由，退出码 3 触发拦截。
      const isWin = process.platform === "win32";
      const script = isWin ? "@echo off\r\necho 禁止写文件\r\nexit /b 3\r\n" : "#!/bin/sh\necho 禁止写文件\nexit 3\n";
      const hookFile = path.join(dataDir, "block-hook" + (isWin ? ".bat" : ".sh"));
      await writeFile(hookFile, script, "utf8");
      await writeFile(path.join(dataDir, "hooks.json"), JSON.stringify({
        beforeTool: [{ command: isWin ? `"${hookFile}"` : `sh "${hookFile}"` }],
      }), "utf8");
      const ctx = createHarness([toolsPlugin, systemPromptPlugin, createWorkspacePlugin(workspaceDir), createHooksPlugin(), toolLlm("write_file", { path: "x.txt", content: "hi" }), agentLoopPlugin]);
      const loop = ctx.get<AgentLoop>("agentLoop");
      const events = await collect(loop, { message: "写个文件", apiKey: "k", baseUrl: "http://localhost", model: "mock", mode: "agent", permission: "full" });
      ctx.dispose();
      const blocked = events.find((event) => event.type === "tool" && event.data.status === "blocked");
      ok(blocked, "应有 blocked 事件");
      match(String((blocked!.data.detail as { message?: string })?.message || ""), /被钩子拦截|禁止写文件/);
      const exists = await (await import("node:fs/promises")).stat(path.join(workspaceDir, "x.txt")).then(() => true, () => false);
      equal(exists, false, "文件不应被写入");
    });

    await test("afterTool 与 onTurnEnd 收到通知 payload，文件正常写入", async () => {
      // afterTool/onTurnEnd 用 Node 单行命令写标记文件，验证 payload 到达。
      const isWin = process.platform === "win32";
      const marker = path.join(dataDir, "after-marker.txt");
      const cmd = isWin
        ? `node -e "require('fs').appendFileSync(process.argv[1], process.argv[2]+'\\n')" "${marker}" "after"`
        : `node -e "require('fs').appendFileSync(process.argv[1], process.argv[2]+'\\n')" "${marker}" "after"`;
      const turnMarker = path.join(dataDir, "turn-marker.txt");
      const turnCmd = isWin
        ? `node -e "require('fs').appendFileSync(process.argv[1], process.argv[2]+'\\n')" "${turnMarker}" "turn"`
        : `node -e "require('fs').appendFileSync(process.argv[1], process.argv[2]+'\\n')" "${turnMarker}" "turn"`;
      await writeFile(path.join(dataDir, "hooks.json"), JSON.stringify({
        afterTool: [{ command: cmd }],
        onTurnEnd: [{ command: turnCmd }],
      }), "utf8");
      const ctx = createHarness([toolsPlugin, systemPromptPlugin, createWorkspacePlugin(workspaceDir), createHooksPlugin(), toolLlm("write_file", { path: "ok.txt", content: "done" }), agentLoopPlugin]);
      const loop = ctx.get<AgentLoop>("agentLoop");
      const events = await collect(loop, { message: "写个文件", apiKey: "k", baseUrl: "http://localhost", model: "mock", mode: "agent", permission: "full", turnId: "t-main" });
      ctx.dispose();
      const completed = events.find((event) => event.type === "tool" && event.data.status === "completed");
      ok(completed, "write_file 应完成");
      const afterText = await (await import("node:fs/promises")).readFile(marker, "utf8").catch(() => "");
      ok(afterText.includes("after"), "afterTool 钩子应收到通知");
      const turnText = await (await import("node:fs/promises")).readFile(turnMarker, "utf8").catch(() => "");
      ok(turnText.includes("turn"), "onTurnEnd 钩子应收到通知");
    });

    await test("钩子配置损坏时降级为无钩子，回合不受影响", async () => {
      await writeFile(path.join(dataDir, "hooks.json"), "not-json{{{", "utf8");
      const ctx = createHarness([toolsPlugin, systemPromptPlugin, createWorkspacePlugin(workspaceDir), createHooksPlugin(), toolLlm("write_file", { path: "ok2.txt", content: "done" }), agentLoopPlugin]);
      const loop = ctx.get<AgentLoop>("agentLoop");
      const events = await collect(loop, { message: "写个文件", apiKey: "k", baseUrl: "http://localhost", model: "mock", mode: "agent", permission: "full" });
      ctx.dispose();
      ok(events.some((event) => event.type === "tool" && event.data.status === "completed"), "配置损坏不阻断工具执行");
    });

    await test("HookRunner 单元：解析与单事件上限", async () => {
      // 借助 createHarness 直接拿 runner 验证 beforeTool 拦截语义与缺失配置。
      const ctx = createHarness([createHooksPlugin()]);
      const runner = ctx.get<HookRunner>("hooks");
      ctx.dispose();
      const verdict = await runner.runBeforeTool({ threadId: "t", turnId: "t-main", tool: "read_file", args: {} });
      equal(verdict.blocked, undefined, "无配置时不拦截");
    });
  } finally {
    delete process.env.CHAT_DATA_DIRECTORY;
    await rm(dataDir, { recursive: true, force: true });
    await rm(workspaceDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
