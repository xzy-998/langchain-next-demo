import { equal, deepEqual, match, rejects } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, writeFile, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { createWorkspaceService } from "../harness/plugins/workspace";

// 使用真实 Git 仓库验证跨分支写入，原目录的分支、索引和脏文件必须完全保留。
async function main() {
  const temporaryRoot = await mkdtemp(path.join(tmpdir(), "branch-workspace-"));
  const repository = path.join(temporaryRoot, "包含空格的项目");
  await mkdir(repository);
  // 所有 Git 操作限于本测试创建的仓库，不接触用户项目。
  const git = (args: string[], cwd = repository) => execFileSync("git", args, { cwd, encoding: "utf8", windowsHide: true }).trim();
  try {
    git(["init", "-b", "main"]);
    git(["config", "user.name", "工作区验收"]);
    git(["config", "user.email", "workspace@example.test"]);
    await writeFile(path.join(repository, "seed.txt"), "初始内容\n");
    git(["add", "seed.txt"]); git(["commit", "-m", "初始化"]);
    git(["branch", "feature/目标分支"]);
    await writeFile(path.join(repository, "staged.txt"), "保留索引\n");
    git(["add", "staged.txt"]);
    await writeFile(path.join(repository, "seed.txt"), "主目录未提交内容\n");
    const headBefore = git(["rev-parse", "HEAD"]);
    const statusBefore = git(["status", "--porcelain"]);
    const indexBefore = createHash("sha256").update(await readFile(path.join(repository, ".git/index"))).digest("hex");
    const initialService = createWorkspaceService(repository) as ReturnType<typeof createWorkspaceService> & { gitCommand: (command: string) => Promise<{ output: string; exitCode: number }> };
    equal(typeof initialService.gitCommand, "function", "工作区必须提供支持完整参数的 Git 命令入口");
    const { GitWorkspaceManager } = require(path.join(__dirname, "git-workspaces"));
    const cacheDirectory = path.join(temporaryRoot, "应用数据");
    const manager = new GitWorkspaceManager(cacheDirectory);
    const branches = await manager.branches(repository);
    equal(branches.branches.some((item: { name: string }) => item.name === "feature/目标分支"), true);
    const target = { repositoryPath: repository, branch: "feature/目标分支" };
    const [workspace, repeated] = await Promise.all([manager.prepare(target), manager.prepare(target)]);
    equal(workspace.cwd, repeated.cwd, "并发准备不能重复创建工作区");
    equal(path.relative(await realpath(cacheDirectory), workspace.cwd).startsWith(`worktrees${path.sep}`), true);
    const service = createWorkspaceService(workspace.cwd) as typeof initialService;
    await service.writeFile("notes.txt", "仅写入目标分支\n");
    equal((await service.gitCommand("add notes.txt")).exitCode, 0);
    equal((await service.gitCommand('commit -m "跨分支提交验收"')).exitCode, 0);
    match((await service.gitCommand("log -1 --format=%s")).output, /跨分支提交验收/);
    equal((await service.gitCommand("definitely-not-a-git-command")).exitCode !== 0, true);
    equal(git(["branch", "--show-current"]), "main");
    equal(git(["rev-parse", "HEAD"]), headBefore);
    equal(git(["status", "--porcelain"]), statusBefore);
    equal(createHash("sha256").update(await readFile(path.join(repository, ".git/index"))).digest("hex"), indexBefore);
    equal(await readFile(path.join(repository, "seed.txt"), "utf8"), "主目录未提交内容\n");
    equal((await new GitWorkspaceManager(cacheDirectory).prepare(workspace)).cwd, workspace.cwd, "重启后复用原工作区");
    await rejects(manager.prepare({ repositoryPath: repository, branch: "main" }), /占用|已在/);
    await rejects(manager.prepare({ repositoryPath: repository, branch: "不存在的分支" }), /不存在/);
    await rejects(manager.prepare({ repositoryPath: repository, branch: "../escape" }), /branch|分支/);
    const release = manager.acquire(workspace.cwd);
    await rejects(async () => manager.acquire(workspace.cwd), /正在|占用/);
    release();
    manager.acquire(workspace.cwd)();
    // 分支漂移只发生在本测试创建的工作区，管理器必须报错而不是偷偷切回来。
    git(["switch", "-c", "feature/另一个分支"], workspace.cwd);
    await rejects(new GitWorkspaceManager(cacheDirectory).prepare(workspace), /分支.*变|不一致/);
    deepEqual((await manager.branches(repository)).branches.map((item: { name: string }) => item.name).sort(), ["feature/另一个分支", "feature/目标分支", "main"].sort());
    const created = await manager.prepare({ repositoryPath: repository, branch: "feature/新任务", createFrom: "main" });
    equal(git(["branch", "--show-current"], created.cwd), "feature/新任务");
    equal(git(["branch", "--show-current"]), "main");
    await rejects(manager.prepare({ repositoryPath: repository, branch: "feature/错误基线", createFrom: "missing-base" }), /基线|不存在/);
    console.log("ok 真实 Git：跨分支写入与提交、重启复用、并发准备、占用/非法/漂移拒绝；原 HEAD、索引、脏文件不变");
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
