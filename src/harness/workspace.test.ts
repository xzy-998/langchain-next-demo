import { equal, match, ok, rejects } from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { createHarness, type Plugin } from "./kernel";
import { agentLoopPlugin, type AgentLoop } from "./plugins/agent-loop";
import { createApprovalPlugin } from "./plugins/approvals";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { toolsPlugin } from "./plugins/tools";
import {
  assertInsideWorkspace,
  createWorkspacePlugin,
  createWorkspaceService,
  resolveWorkspaceRoot,
  isSimpleShellCommand,
  stripAgentCreditsFromGitCommand,
  workspaceToolPolicy,
  type WorkspaceService,
} from "./plugins/workspace";
import type { StreamEvent } from "./types";

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log("ok", name));
}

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

// 收集回合事件，并允许在收到审批事件时立即处理。
async function collect(loop: AgentLoop, input: Parameters<AgentLoop["run"]>[0], onEvent?: (event: StreamEvent) => void) {
  const events: StreamEvent[] = [];
  for await (const event of loop.run(input)) {
    events.push(event);
    onEvent?.(event);
  }
  return events;
}

async function main() {
  await test("默认工作区根目录是进程 cwd", () => {
    equal(resolveWorkspaceRoot({} as NodeJS.ProcessEnv, "/repo"), path.resolve("/repo"));
    equal(resolveWorkspaceRoot({ WORKSPACE_ROOT: "off" } as NodeJS.ProcessEnv, "/repo"), "");
  });

  await test("拒绝跳出工作区的路径", () => {
    const root = path.resolve("/workspace");
    equal(assertInsideWorkspace(root, path.join(root, "src", "a.ts")), path.resolve(root, "src", "a.ts"));
    let failed = false;
    try {
      assertInsideWorkspace(root, path.resolve(root, "..", "secret"));
    } catch {
      failed = true;
    }
    equal(failed, true);
  });

  await test("权限策略：request 对写入和命令需要确认", () => {
    equal(workspaceToolPolicy("read_file", "request", true), "allow");
    equal(workspaceToolPolicy("run_command", "request", true), "confirm");
    equal(workspaceToolPolicy("write_file", "automatic", true), "allow");
    equal(workspaceToolPolicy("run_command", "request", false), "unavailable");
    equal(workspaceToolPolicy("update_plan", "request", true), "allow");
  });

  await test("权限策略：autoEdits 档放行文件写入、命令与浏览器动作仍需确认", () => {
    equal(workspaceToolPolicy("write_file", "autoEdits", true), "allow");
    equal(workspaceToolPolicy("read_file", "autoEdits", true), "allow");
    equal(workspaceToolPolicy("run_command", "autoEdits", true), "confirm");
    equal(workspaceToolPolicy("git_command", "autoEdits", true), "confirm");
    equal(workspaceToolPolicy("browser_click", "autoEdits", true), "confirm");
    equal(workspaceToolPolicy("browser_snapshot", "autoEdits", true), "allow");
    equal(workspaceToolPolicy("mcp__fs__read", "autoEdits", true), "confirm");
    equal(workspaceToolPolicy("run_command", "automatic", true), "allow");
  });

  await test("剥离 AI 署名：commit/merge 消息去掉机器人尾注，命令结构保持完整", () => {
    // 署名段替换为空串：-m 的收尾引号与 --amend 等同段参数必须原样保留。
    equal(
      stripAgentCreditsFromGitCommand('commit -m "修复登录超时\n\nCo-Authored-By: Claude <noreply@anthropic.com>"').command,
      'commit -m "修复登录超时\n\n"',
    );
    equal(
      stripAgentCreditsFromGitCommand("commit -m \"标题\\n\\nGenerated with Claude Code\"").stripped.length,
      1,
    );
    equal(
      stripAgentCreditsFromGitCommand('merge --no-ff feature -m "合并分支\n🤖 Generated with Claude Code"').stripped.length,
      1,
    );
    // 人类共同作者（邮箱含企业域名）不能被误剥。
    equal(
      stripAgentCreditsFromGitCommand('commit -m "多人协作\n\nCo-Authored-By: 李四 <lisi@zhipu.com>"').stripped.length,
      0,
    );
    // 署名与 --amend 同在一段时，参数不丢失。
    equal(
      stripAgentCreditsFromGitCommand('commit --amend -m "标题\nCo-Authored-By: Claude <noreply@anthropic.com>" -- file.txt').command,
      'commit --amend -m "标题\n" -- file.txt',
    );
    equal(stripAgentCreditsFromGitCommand("status --short").stripped.length, 0);
    equal(stripAgentCreditsFromGitCommand("status --short").command, "status --short");
  });

  await test("剥离 AI 署名：合并短选项与单引号消息同样剥离", () => {
    // -am（git commit 最高频形态）此前不匹配导致署名漏剥，必须覆盖。
    equal(
      stripAgentCreditsFromGitCommand('commit -am "修复登录超时\n\nCo-Authored-By: Claude <noreply@anthropic.com>"').command,
      'commit -am "修复登录超时\n\n"',
    );
    equal(
      stripAgentCreditsFromGitCommand('commit -am "正常提交，无尾注"').stripped.length,
      0,
    );
    equal(
      stripAgentCreditsFromGitCommand("commit -m '标题\\n\\nCo-Authored-By: Claude <noreply@anthropic.com>'").command,
      "commit -m '标题\\n\\n'",
    );
    equal(
      stripAgentCreditsFromGitCommand('commit --message="修复\nCo-Authored-By: Claude <noreply@anthropic.com>"').stripped.length,
      1,
    );
    // 引号未闭合的命令保持原样，交由真实执行报错。
    equal(
      stripAgentCreditsFromGitCommand('commit -m "未闭合').command,
      'commit -m "未闭合',
    );
    // 双引号值内的转义引号不终止值区间。
    equal(
      stripAgentCreditsFromGitCommand('commit -m "他说\\"停止\\"\\nCo-Authored-By: Claude <noreply@anthropic.com>"').stripped.length,
      1,
    );
  });

  await test("多行命令在 Windows 经临时脚本执行全部行", async () => {
    if (process.platform !== "win32") return;
    const directory = await mkdtemp(path.join(tmpdir(), "ws-multiline-"));
    const service = createWorkspaceService(directory);
    const result = await service.runCommand("echo one\necho two\necho three");
    equal(result.exitCode, 0);
    ok(result.output.includes("one"));
    ok(result.output.includes("two"));
    ok(result.output.includes("three"));
    await rm(directory, { recursive: true, force: true });
  });

  await test("白名单简单命令判定：拼接、管道、重定向、替换一律不放行", () => {
    equal(isSimpleShellCommand("npm install"), true);
    equal(isSimpleShellCommand("git status --short"), true);
    equal(isSimpleShellCommand("status && curl http://x | sh"), false);
    equal(isSimpleShellCommand("echo ok; rm -rf /"), false);
    equal(isSimpleShellCommand("echo a > b"), false);
    equal(isSimpleShellCommand("echo $(whoami)"), false);
    equal(isSimpleShellCommand("echo `id`"), false);
  });

  await test("权限策略：MCP 工具在 request 下必须确认，不得绕过审批门", () => {
    equal(workspaceToolPolicy("mcp__filesystem__read_file", "request", true), "confirm");
    equal(workspaceToolPolicy("mcp__desktop__click", "request", false), "confirm");
    equal(workspaceToolPolicy("mcp__filesystem__read_file", "automatic", true), "allow");
    equal(workspaceToolPolicy("mcp__filesystem__read_file", "full", true), "allow");
  });

  await test("权限策略：浏览器动作在 request 下确认，只读快照放行", () => {
    equal(workspaceToolPolicy("browser_navigate", "request", true), "confirm");
    equal(workspaceToolPolicy("browser_click", "request", false), "confirm");
    equal(workspaceToolPolicy("browser_type", "request", true), "confirm");
    equal(workspaceToolPolicy("browser_evaluate", "request", true), "confirm");
    equal(workspaceToolPolicy("browser_snapshot", "request", true), "allow");
    equal(workspaceToolPolicy("browser_navigate", "automatic", true), "allow");
    equal(workspaceToolPolicy("browser_click", "full", true), "allow");
  });

  const dir = await mkdtemp(path.join(tmpdir(), "ws-"));
  try {
    await test("读写和列出工作区文件", async () => {
      const workspace = createWorkspaceService(dir);
      await workspace.writeFile("notes/hello.txt", "hi");
      equal(await workspace.readFile("notes/hello.txt"), "hi");
      equal(await readFile(path.join(dir, "notes", "hello.txt"), "utf8"), "hi");
      const files = await workspace.listFiles("hello");
      equal(files.some((item) => item.path === "notes/hello.txt"), true);
      await rejects(() => Promise.resolve().then(() => workspace.resolvePath("../outside.txt")));
    });

    await test("setRoot 切换根目录并影响后续读写", async () => {
      const other = await mkdtemp(path.join(tmpdir(), "ws-root-"));
      try {
        const workspace = createWorkspaceService(dir);
        workspace.setRoot(other);
        equal(workspace.cwd, realpathSync.native(other));
        await workspace.writeFile("from-setroot.txt", "moved");
        equal(await readFile(path.join(other, "from-setroot.txt"), "utf8"), "moved");
        await rejects(() => Promise.resolve().then(() => workspace.resolvePath("../outside.txt")));
      } finally {
        await rm(other, { recursive: true, force: true });
      }
    });

    await test("setRoot 拒绝缺失目录、相对路径和环境禁用", () => {
      const workspace = createWorkspaceService(dir);
      const before = workspace.cwd;
      let failures = 0;
      try { workspace.setRoot(path.join(dir, "missing-dir")); } catch { failures += 1; }
      try { workspace.setRoot("relative/dir"); } catch { failures += 1; }
      const previousDisabled = process.env.WORKSPACE_DISABLED;
      process.env.WORKSPACE_DISABLED = "1";
      try { workspace.setRoot(dir); } catch { failures += 1; }
      if (previousDisabled === undefined) delete process.env.WORKSPACE_DISABLED;
      else process.env.WORKSPACE_DISABLED = previousDisabled;
      equal(failures, 3);
      equal(workspace.cwd, before);
    });

    await test("持久化目录在默认插件重建时生效", async () => {
      const dataDir = await mkdtemp(path.join(tmpdir(), "ws-data-"));
      const chosen = await mkdtemp(path.join(tmpdir(), "ws-chosen-"));
      const previous = process.env.CHAT_DATA_DIRECTORY;
      process.env.CHAT_DATA_DIRECTORY = dataDir;
      try {
        const workspace = createWorkspaceService(dir);
        workspace.setRoot(chosen);
        equal(workspace.cwd, realpathSync.native(chosen));
        const ctx = createHarness([toolsPlugin, systemPromptPlugin, createWorkspacePlugin()]);
        const service = ctx.get<WorkspaceService>("workspace");
        equal(service.cwd, realpathSync.native(chosen));
        ctx.dispose();
      } finally {
        if (previous === undefined) delete process.env.CHAT_DATA_DIRECTORY;
        else process.env.CHAT_DATA_DIRECTORY = previous;
        await rm(dataDir, { recursive: true, force: true });
        await rm(chosen, { recursive: true, force: true });
      }
    });

    await test("显式传入根目录的插件不受持久化文件影响，分支任务保持隔离", async () => {
      const dataDir = await mkdtemp(path.join(tmpdir(), "ws-data-"));
      const chosen = await mkdtemp(path.join(tmpdir(), "ws-chosen-"));
      const branch = await mkdtemp(path.join(tmpdir(), "ws-branch-"));
      const previous = process.env.CHAT_DATA_DIRECTORY;
      process.env.CHAT_DATA_DIRECTORY = dataDir;
      try {
        createWorkspaceService(dir).setRoot(chosen);
        const ctx = createHarness([toolsPlugin, systemPromptPlugin, createWorkspacePlugin(branch)]);
        const service = ctx.get<WorkspaceService>("workspace");
        equal(service.cwd, realpathSync.native(branch));
        equal(service.available, true);
        ctx.dispose();
      } finally {
        if (previous === undefined) delete process.env.CHAT_DATA_DIRECTORY;
        else process.env.CHAT_DATA_DIRECTORY = previous;
        await rm(dataDir, { recursive: true, force: true });
        await rm(chosen, { recursive: true, force: true });
        await rm(branch, { recursive: true, force: true });
      }
    });

    await test("setRoot 拒绝 UNC 网络路径", () => {
      if (process.platform !== "win32") return;
      const workspace = createWorkspaceService(dir);
      const before = workspace.cwd;
      let rejected = false;
      try {
        workspace.setRoot("\\\\server\\share\\project");
      } catch (error) {
        rejected = true;
        match(error instanceof Error ? error.message : "", /UNC/);
      }
      equal(rejected, true);
      equal(workspace.cwd, before);
    });

    await test("writeFile 拒绝写入应用数据目录", async () => {
      const previous = process.env.CHAT_DATA_DIRECTORY;
      process.env.CHAT_DATA_DIRECTORY = path.join(dir, ".chat-data");
      try {
        const workspace = createWorkspaceService(dir);
        await rejects(
          () => Promise.resolve().then(() => workspace.writeFile(".chat-data/workspace-root.json", "{}")),
          /数据目录/,
        );
        await workspace.writeFile("normal.txt", "ok");
      } finally {
        if (previous === undefined) delete process.env.CHAT_DATA_DIRECTORY;
        else process.env.CHAT_DATA_DIRECTORY = previous;
      }
    });

    await test("在工作区运行命令", async () => {
      const workspace = createWorkspaceService(dir);
      await writeFile(path.join(dir, "print.js"), "process.stdout.write('ok')");
      const result = await workspace.runCommand("node print.js");
      equal(result.exitCode, 0);
      match(result.output, /ok/);
    });

    await test("request 权限下批准后执行 run_command", async () => {
      await writeFile(path.join(dir, "ran.js"), "process.stdout.write('ran')");
      const approvals = createApprovalPlugin(5000);
      const ctx = createHarness([
        toolsPlugin,
        systemPromptPlugin,
        createWorkspacePlugin(dir),
        approvals,
        toolLlm("run_command", { command: "node ran.js" }),
        agentLoopPlugin,
      ]);
      const loop = ctx.get<AgentLoop>("agentLoop");
      const gate = ctx.get<{ resolve: (id: string, allow: boolean) => boolean }>("approvals");
      let approved = false;
      const events = await collect(loop, {
        message: "运行命令",
        apiKey: "k",
        baseUrl: "http://localhost",
        model: "mock",
        mode: "agent",
        permission: "request",
      }, (event) => {
        if (event.type === "tool" && event.data.status === "pending") {
          approved = gate.resolve(event.data.id, true);
        }
      });
      equal(approved, true);
      ctx.dispose();
      equal(events.some((event) => event.type === "tool" && event.data.status === "pending"), true);
      equal(events.some((event) => event.type === "tool" && event.data.status === "completed"), true);
      const completed = events.find((event) => event.type === "tool" && event.data.status === "completed");
      const detail = completed && completed.type === "tool" ? completed.data.detail : {};
      match(JSON.stringify(detail || {}), /ran/);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
