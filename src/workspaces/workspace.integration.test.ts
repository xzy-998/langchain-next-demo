import { equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { mkdtemp, mkdir, writeFile, readFile, access, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { ChatService } from "../chat/chat.service";
import { bootstrap } from "../main";
import { createHarness } from "../harness/kernel";
import { backendProfile } from "../harness/profile";
import { createWorkspacePlugin, workspaceToolPolicy, type WorkspaceService } from "../harness/plugins/workspace";
import type { ToolRegistry } from "../harness/plugins/tools";
import type { ApprovalGate } from "../harness/plugins/approvals";
import type { SessionLog } from "../harness/plugins/session";

// 真实 HTTP 和请求宿主隔离测试，确认 API、工具、审批及轨迹指向同一个任务工作区。
async function main() {
  equal(typeof (ChatService.prototype as any).prepareBranchWorkspace, "function", "后端必须支持指定分支的工作区准备接口");
  const root = await mkdtemp(path.join(tmpdir(), "branch-workspace-http-"));
  const previousDataDirectory = process.env.CHAT_DATA_DIRECTORY;
  process.env.CHAT_DATA_DIRECTORY = path.join(root, "cache");
  const repository = path.join(root, "repo");
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  const contexts: Array<ReturnType<typeof createHarness>> = [];
  // Git 仅访问本测试仓库，不读取或修改用户分支。
  const git = (args: string[]) => execFileSync("git", args, { cwd: repository, encoding: "utf8", windowsHide: true }).trim();
  try {
    await mkdir(repository);
    git(["init", "-b", "main"]); git(["config", "user.name", "测试"]); git(["config", "user.email", "test@example.test"]);
    await writeFile(path.join(repository, "seed.txt"), "seed"); git(["add", "."]); git(["commit", "-m", "初始化"]);
    git(["branch", "feature/a"]); git(["branch", "feature/b"]);
    app = await bootstrap({ port: 0, host: "127.0.0.1" });
    const url = await app.getUrl();
    // 所有操作均通过真实已启动 API，HTTP 失败保留服务端错误以便定位。
    const post = async (route: string, body: unknown) => {
      const response = await fetch(`${url}${route}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json(); equal(response.status, 200, JSON.stringify(data)); return data as any;
    };
    const branches = await fetch(`${url}/api/workspaces/branches?repositoryPath=${encodeURIComponent(repository)}`).then(response => response.json()) as any;
    equal(branches.branches.length, 3);
    const a = await post("/api/workspaces/prepare", { repositoryPath: repository, branch: "feature/a" });
    const b = await post("/api/workspaces/prepare", { repositoryPath: repository, branch: "feature/b" });
    const { createWorkspaceHarness }: { createWorkspaceHarness: (parent: ReturnType<typeof createHarness>, cwd: string) => ReturnType<typeof createHarness> } = require(path.join(__dirname, "workspace-host"));
    const parent = createHarness(backendProfile.map(plugin => plugin.name === "workspace" ? createWorkspacePlugin(repository) : plugin)); contexts.push(parent);
    const first = createWorkspaceHarness(parent, a.cwd); const second = createWorkspaceHarness(parent, b.cwd); contexts.push(first, second);
    await first.get<ToolRegistry>("tools").execute("write_file", { path: "only-a.txt", content: "task A" });
    await second.get<ToolRegistry>("tools").execute("write_file", { path: "only-b.txt", content: "task B" });
    equal(await readFile(path.join(a.cwd, "only-a.txt"), "utf8"), "task A");
    equal(await access(path.join(b.cwd, "only-a.txt")).then(() => true, () => false), false);
    equal(await access(path.join(repository, "only-a.txt")).then(() => true, () => false), false);
    equal(realpathSync.native(first.get<WorkspaceService>("workspace").cwd), realpathSync.native(a.cwd));
    equal(realpathSync.native(parent.get<WorkspaceService>("workspace").cwd), realpathSync.native(repository));
    equal(first.get<ApprovalGate>("approvals"), parent.get<ApprovalGate>("approvals"));
    first.get<SessionLog>("sessions").append("scoped", { type: "test/result", data: "shared trace" });
    equal(parent.get<SessionLog>("sessions").read("scoped").length, 1);
    equal(workspaceToolPolicy("git_command", "request", true), "confirm");
    equal(workspaceToolPolicy("git_command", "automatic", true), "allow");
    const status = await post("/api/workspaces/git", { ...a, command: "status --short" });
    equal(status.exitCode, 0); match(status.output, /only-a.txt/);
    const invalid = await post("/api/workspaces/git", { ...a, command: "unknown-git-subcommand" }); equal(invalid.exitCode !== 0, true);
    const changes = await post("/api/workspaces/changes", a); match(changes.untracked, /only-a.txt/);
    const wrong = await fetch(`${url}/api/workspaces/prepare`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, cwd: b.cwd }) }); equal(wrong.status, 400);
    equal(git(["branch", "--show-current"]), "main");
    console.log("ok 真实 HTTP：工作区准备、Git 全参数与非零结果、未跟踪变更、请求目录隔离和共享审批/轨迹");
  } finally {
    contexts.reverse().forEach(context => context.dispose());
    await app?.close();
    if (previousDataDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY; else process.env.CHAT_DATA_DIRECTORY = previousDataDirectory;
    await rm(root, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
