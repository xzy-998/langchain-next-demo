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
    equal(workspaceToolPolicy("git_command", "request", true), "confirm");
    equal(workspaceToolPolicy("git_command", "automatic", true), "allow");
    const status = await post("/api/workspaces/git", { ...a, command: "status --short" });
    equal(status.exitCode, 0); match(status.output, /only-a.txt/);
    const invalid = await post("/api/workspaces/git", { ...a, command: "unknown-git-subcommand" }); equal(invalid.exitCode !== 0, true);
    const changes = await post("/api/workspaces/changes", a); match(changes.untracked, /only-a.txt/);
    const wrong = await fetch(`${url}/api/workspaces/prepare`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, cwd: b.cwd }) }); equal(wrong.status, 400);
    equal(git(["branch", "--show-current"]), "main");
    // 输入框底部直接切换/基于当前分支新建分支：使用真实聊天工作区接口与临时仓库验证。
    git(["branch", "feature/switch"]);
    const chatService = app.get(ChatService);
    await chatService.setWorkspaceRoot(repository);
    const switchHead = git(["rev-parse", "feature/switch"]);
    const listed = await fetch(`${url}/api/workspace/branches`).then(response => response.json()) as any;
    equal(listed.current, "main");
    equal(listed.branches.includes("feature/switch"), true);
    const postRaw = (route: string, body: unknown) => fetch(`${url}${route}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    // 已被其他工作区检出的分支明确拒绝，不抢占任务分支。
    const occupied = await postRaw("/api/workspace/branches/switch", { branch: "feature/a" });
    equal(occupied.status, 400);
    match(String(((await occupied.json()) as any).error || ""), /其他工作区/);
    const switched = await post("/api/workspace/branches/switch", { branch: "feature/switch" });
    equal(switched.branch, "feature/switch");
    equal(git(["branch", "--show-current"]), "feature/switch");
    const createdBranch = await post("/api/workspace/branches/create", { branch: "feature/from-current" });
    equal(createdBranch.branch, "feature/from-current");
    equal(createdBranch.from, "feature/switch");
    equal(git(["branch", "--show-current"]), "feature/from-current");
    equal(git(["rev-parse", "HEAD"]), switchHead, "新分支必须从当前所在分支创建");
    const duplicate = await postRaw("/api/workspace/branches/create", { branch: "feature/from-current" });
    equal(duplicate.status, 400);
    match(String(((await duplicate.json()) as any).error || ""), /已存在/);
    // 回合进行中与待确认操作都阻止切换/新建，避免工具上下文与分支不一致。
    (chatService as any).activeTurns = 1;
    const busy = await postRaw("/api/workspace/branches/switch", { branch: "main" });
    equal(busy.status, 400);
    match(String(((await busy.json()) as any).error || ""), /回复正在进行/);
    (chatService as any).activeTurns = 0;
    const gate = (chatService as any).ctx.get("approvals") as ApprovalGate;
    const pending = gate.wait("workspace-branch-guard");
    const waiting = await postRaw("/api/workspace/branches/create", { branch: "feature/blocked" });
    equal(waiting.status, 400);
    match(String(((await waiting.json()) as any).error || ""), /等待确认/);
    gate.resolve("workspace-branch-guard", false);
    await pending.catch(() => {});
    console.log("ok 真实 HTTP：工作区准备、Git 全参数与非零结果、未跟踪变更、请求目录隔离和共享审批/轨迹、当前工作区分支列表/切换/基于当前分支新建与守卫");
  } finally {
    contexts.reverse().forEach(context => context.dispose());
    await app?.close();
    if (previousDataDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY; else process.env.CHAT_DATA_DIRECTORY = previousDataDirectory;
    await rm(root, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
