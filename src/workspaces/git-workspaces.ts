import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { runProcess } from "../harness/plugins/workspace";
import { throwIfAborted } from "../harness/abort";
import type { BranchWorkspace, BranchWorkspaceTarget, RepositoryBranches } from "./workspace-types";
import { readManagedWorktreeStorage, removeManagedWorktree, type ManagedWorktreeInfo, type ManagedWorktreeStorage } from "./worktree-storage";

type WorktreeEntry = { cwd: string; branch?: string };

// 工作区目录和会话缓存共用应用数据根目录，安装版由桌面宿主明确传入。
export function resolveWorkspaceDataDirectory() {
  return path.resolve(process.env.CHAT_DATA_DIRECTORY || path.join(process.cwd(), ".chat-data"));
}

// 托管 worktree 只创建或复用自己的目录，不切换、强占或清理用户已有工作区。
export class GitWorkspaceManager {
  private preparing = new Map<string, Promise<BranchWorkspace>>();
  private active = new Map<string, symbol>();
  constructor(private readonly dataDirectory = resolveWorkspaceDataDirectory()) {}

  // 规范真实目录，Git 查询只使用参数数组，不把分支或路径拼进 shell。
  private async git(repositoryPath: string, args: string[], signal?: AbortSignal) {
    const result = await runProcess("git", ["-c", "core.quotePath=false", ...args], repositoryPath, signal);
    if (result.exitCode !== 0) throw new Error(result.output || "Git 操作失败");
    return result.output.trim();
  }

  // 用户可以选择仓库内的目录，最终固定到 Git 返回的真实顶层目录。
  private async repository(input: string, signal?: AbortSignal) {
    if (!input.trim()) throw new Error("请填写仓库目录");
    const selected = await fs.realpath(input.trim());
    return fs.realpath(await this.git(selected, ["rev-parse", "--show-toplevel"], signal));
  }

  // 本机 Git 2.33 不支持 worktree list -z，使用其稳定的 porcelain 分行格式。
  private async worktrees(repositoryPath: string, signal?: AbortSignal): Promise<WorktreeEntry[]> {
    const output = await this.git(repositoryPath, ["worktree", "list", "--porcelain"], signal);
    return output.split(/\r?\n\r?\n/).map(block => {
      const lines = block.split(/\r?\n/);
      const location = lines.find(line => line.startsWith("worktree "));
      if (!location) throw new Error("Git 工作区列表缺少目录");
      const branch = lines.find(line => line.startsWith("branch refs/heads/"));
      return { cwd: path.resolve(location.slice(9)), ...(branch ? { branch: branch.slice(18) } : {}) };
    });
  }

  // 列出本地分支和已占用目录，界面能在启动前说明不可用原因。
  async branches(input: string, signal?: AbortSignal): Promise<RepositoryBranches> {
    const repositoryPath = await this.repository(input, signal);
    const worktrees = await this.worktrees(repositoryPath, signal);
    const names = await this.git(repositoryPath, ["for-each-ref", "--format=%(refname:short)", "refs/heads/"], signal);
    const currentBranch = await this.git(repositoryPath, ["branch", "--show-current"], signal);
    return { repositoryPath, currentBranch, branches: names.split(/\r?\n/).filter(Boolean).map(name => ({ name, ...(worktrees.find(item => item.branch === name) ? { worktreePath: worktrees.find(item => item.branch === name)!.cwd } : {}) })) };
  }

  // 同一仓库和分支的并发准备共用一个操作，避免重复创建目录或 Git 元数据。
  async prepare(target: BranchWorkspaceTarget, signal?: AbortSignal): Promise<BranchWorkspace> {
    const repositoryPath = await this.repository(target.repositoryPath, signal);
    const branch = target.branch.trim();
    if (!branch) throw new Error("请选择目标分支");
    await this.git(repositoryPath, ["check-ref-format", "--branch", branch], signal);
    const common = await this.git(repositoryPath, ["rev-parse", "--git-common-dir"], signal);
    const commonDirectory = await fs.realpath(path.resolve(repositoryPath, common));
    const identity = `${process.platform === "win32" ? commonDirectory.toLowerCase() : commonDirectory}\0${branch}`;
    const digest = createHash("sha256").update(identity).digest("hex").slice(0, 24);
    // Windows 临时目录可能使用 8.3 短名，必须先规范为真实目录再与 Git 返回的路径比较。
    await fs.mkdir(this.dataDirectory, { recursive: true });
    const cwd = path.resolve(await fs.realpath(this.dataDirectory), "worktrees", digest);
    if (target.cwd && path.resolve(target.cwd) !== cwd) throw new Error("历史任务工作目录与当前托管目录不一致，请检查应用数据位置");
    const existing = this.preparing.get(identity);
    if (existing) return existing;
    const promise = this.prepareDirectory({ repositoryPath, branch, cwd, ...(target.createFrom ? { createFrom: target.createFrom } : {}) }, signal);
    this.preparing.set(identity, promise);
    try { return await promise; }
    finally { this.preparing.delete(identity); }
  }

  // 已存在目录必须仍属于同一仓库及分支，漂移时停止，不用 checkout 自动改回。
  private async prepareDirectory(workspace: BranchWorkspace, signal?: AbortSignal) {
    const { repositoryPath, branch, cwd } = workspace;
    const prepared = { repositoryPath, branch, cwd };
    const exists = await fs.stat(cwd).then(() => true, (error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return false; throw error; });
    const entries = await this.worktrees(repositoryPath, signal);
    if (exists) {
      const entry = entries.find(item => item.cwd === cwd);
      if (!entry || entry.branch !== branch) throw new Error("目标工作区分支已变化或与仓库不一致，请检查后新建任务");
      return prepared;
    }
    const reference = await runProcess("git", ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`], repositoryPath, signal);
    if (reference.exitCode !== 0 && !workspace.createFrom) throw new Error("目标本地分支不存在，请先通过 Git 创建或获取分支");
    const occupied = entries.find(item => item.branch === branch);
    if (occupied) throw new Error(`目标分支已在其他工作区占用：${occupied.cwd}`);
    // 创建分支必须由用户明确给出基线，不能把拼写错误的分支静默创建出来。
    if (reference.exitCode !== 0) {
      const base = await runProcess("git", ["show-ref", "--verify", "--quiet", `refs/heads/${workspace.createFrom}`], repositoryPath, signal);
      if (base.exitCode !== 0) throw new Error("创建分支的基线不存在，请选择本地分支");
    }
    throwIfAborted(signal);
    await fs.mkdir(path.dirname(cwd), { recursive: true });
    await this.git(repositoryPath, reference.exitCode === 0 ? ["worktree", "add", "--", cwd, branch] : ["worktree", "add", "-b", branch, "--", cwd, workspace.createFrom!], signal);
    return prepared;
  }

  // 一个工作区同时只交给一个执行者；释放闭包可重复调用且不会解除新请求的占用。
  acquire(cwd: string) {
    if (this.active.has(cwd)) throw new Error("该分支工作区正在执行任务，请先停止当前运行");
    const token = Symbol(cwd);
    this.active.set(cwd, token);
    return () => { if (this.active.get(cwd) === token) this.active.delete(cwd); };
  }

  // 统计应用数据目录下由管理器创建的工作树副本，标记当前占用中的目录。
  async worktreeStorage(): Promise<ManagedWorktreeStorage> {
    return readManagedWorktreeStorage(this.dataDirectory, this.active.keys());
  }

  // 删除指定托管工作树副本；活动工作区与越界路径由底层校验拒绝。
  async removeWorktree(id: string): Promise<ManagedWorktreeInfo> {
    const result = await removeManagedWorktree(this.dataDirectory, id, this.active.keys());
    return result.removed;
  }
}
