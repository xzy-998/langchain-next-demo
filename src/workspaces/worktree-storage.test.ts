import { deepEqual, equal, ok, rejects } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile, realpath, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { GitWorkspaceManager } from "./git-workspaces";

// 使用临时 Git 仓库验证托管工作树副本统计、活动占用保护与安全删除。
async function main() {
  const root = await mkdtemp(path.join(tmpdir(), "worktree-storage-"));
  const repository = path.join(root, "项目仓库");
  const dataDirectory = path.join(root, "应用数据");
  await mkdir(repository);
  const git = (args: string[], cwd = repository) => execFileSync("git", args, { cwd, encoding: "utf8", windowsHide: true }).trim();
  try {
    git(["init", "-b", "main"]);
    git(["config", "user.name", "工作树验收"]);
    git(["config", "user.email", "worktree@example.test"]);
    await writeFile(path.join(repository, "readme.txt"), "主分支内容\n");
    git(["add", "readme.txt"]);
    git(["commit", "-m", "初始化仓库"]);
    git(["branch", "feature/storage-a"]);
    git(["branch", "feature/storage-b"]);

    const manager = new GitWorkspaceManager(dataDirectory);
    const first = await manager.prepare({ repositoryPath: repository, branch: "feature/storage-a" });
    const second = await manager.prepare({ repositoryPath: repository, branch: "feature/storage-b" });
    await writeFile(path.join(first.cwd, "draft.txt"), "工作树中的未提交草稿\n");

    const initial = await manager.worktreeStorage();
    equal(initial.directory, path.join(await realpath(dataDirectory), "worktrees"));
    equal(initial.count, 2);
    equal(initial.activeCount, 0);
    equal(initial.totalBytes, initial.entries.reduce((sum, entry) => sum + entry.sizeBytes, 0));
    const firstId = path.basename(first.cwd);
    const firstEntry = initial.entries.find((entry) => entry.id === firstId)!;
    ok(firstEntry, "应能按目录标识查到工作树副本");
    equal(firstEntry.branch, "feature/storage-a");
    equal(firstEntry.repositoryPath, await realpath(repository));
    equal(firstEntry.path, path.join(initial.directory, firstId));
    ok(firstEntry.sizeBytes > 0);
    ok(firstEntry.modifiedAt > 0);
    equal(firstEntry.active, false);

    const release = manager.acquire(first.cwd);
    const activeStorage = await manager.worktreeStorage();
    equal(activeStorage.activeCount, 1);
    equal(activeStorage.entries.find((entry) => entry.id === firstId)!.active, true);
    await rejects(manager.removeWorktree(firstId), /正在执行任务/);
    await rejects(manager.removeWorktree("../escape"), /标识/);
    await rejects(manager.removeWorktree("missing-worktree"), /不存在/);
    release();

    const removed = await manager.removeWorktree(firstId);
    equal(removed.id, firstId);
    equal(removed.branch, "feature/storage-a");
    ok(removed.sizeBytes > 0);
    equal(await stat(first.cwd).then(() => true, () => false), false, "工作树副本目录应被删除");
    const after = await manager.worktreeStorage();
    equal(after.count, 1);
    equal(after.activeCount, 0);
    equal(after.entries.some((entry) => entry.id === firstId), false);
    const listed = git(["worktree", "list", "--porcelain"]);
    ok(!listed.includes("feature/storage-a"), "Git 工作树登记应被清理");
    ok(listed.includes("feature/storage-b"), "其他工作树登记应保留");
    equal(git(["branch", "--show-current"]), "main", "主仓库分支不应被切换");
    equal(git(["status", "--porcelain"]), "", "主仓库工作区不应受影响");

    const restarted = await new GitWorkspaceManager(dataDirectory).worktreeStorage();
    equal(restarted.count, 1);
    equal(restarted.entries[0].id, path.basename(second.cwd));
    equal(restarted.entries[0].branch, "feature/storage-b");

    const emptyManager = new GitWorkspaceManager(path.join(root, "无数据目录"));
    deepEqual(await emptyManager.worktreeStorage(), {
      directory: path.join(root, "无数据目录", "worktrees"),
      totalBytes: 0,
      count: 0,
      activeCount: 0,
      entries: [],
    });
    console.log("ok 工作树副本统计、活动占用保护、Git 登记清理与主仓库隔离");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
