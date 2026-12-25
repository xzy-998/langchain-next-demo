import { promises as fs, type Dirent } from "node:fs";
import * as path from "node:path";
import { runProcess } from "../harness/plugins/workspace";

/** 托管工作树副本的展示与统计信息。 */
export type ManagedWorktreeInfo = {
  id: string;
  branch: string;
  repositoryPath: string;
  path: string;
  sizeBytes: number;
  modifiedAt: number;
  active: boolean;
};

/** 工作树目录汇总；entries 只包含 worktrees 下的目录副本。 */
export type ManagedWorktreeStorage = {
  directory: string;
  totalBytes: number;
  count: number;
  activeCount: number;
  entries: ManagedWorktreeInfo[];
};

/** 单个工作树清理结果，保留被删除副本的原始信息便于界面提示。 */
export type ManagedWorktreeRemoval = {
  removed: ManagedWorktreeInfo;
  removedByGit: boolean;
};

const WORKTREE_ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;

// Windows 路径大小写不敏感，统一斜杠与小写后比较活动工作区。
function normalizePathKey(value: string) {
  const normalized = path.resolve(value).replace(/\\/g, "/");
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}

// 解析工作树托管根目录，目录不存在时返回规范化的目标路径供界面展示。
async function resolveWorktreeRoot(dataDirectory: string) {
  const target = path.resolve(dataDirectory, "worktrees");
  try {
    return await fs.realpath(target);
  } catch {
    return target;
  }
}

// 递归统计目录内容字节数；符号链接只计自身元数据，不跟随到托管目录之外。
async function measureDirectoryBytes(root: string) {
  let total = 0;
  const pending = [root];
  while (pending.length) {
    const directory = pending.pop()!;
    let entries: Dirent[];
    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      continue;
    }
    const filePaths: string[] = [];
    for (const entry of entries) {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory() && !entry.isSymbolicLink()) pending.push(target);
      else filePaths.push(target);
    }
    if (!filePaths.length) continue;
    const sizes = await Promise.all(filePaths.map((file) => fs.lstat(file).then((info) => info.size, () => 0)));
    total += sizes.reduce((sum, size) => sum + size, 0);
  }
  return total;
}

// 从工作树的 .git 指针与 HEAD 读取所属仓库及分支；缺失或损坏时保留空字符串而不是猜测。
async function readWorktreeGitInfo(directory: string) {
  try {
    const pointer = await fs.readFile(path.join(directory, ".git"), "utf8");
    const match = /^gitdir:\s*(.+)$/m.exec(pointer);
    if (!match) return { branch: "", repositoryPath: "" };
    const gitDir = path.resolve(directory, match[1].trim());
    const commonDir = path.dirname(path.dirname(gitDir));
    const repositoryPath = path.dirname(commonDir);
    const head = await fs.readFile(path.join(gitDir, "HEAD"), "utf8").catch(() => "");
    const branchMatch = /^ref:\s*refs\/heads\/(.+)$/m.exec(head.trim());
    const branch = branchMatch ? branchMatch[1].trim() : (head.trim() ? head.trim().slice(0, 12) : "");
    return { branch, repositoryPath };
  } catch {
    return { branch: "", repositoryPath: "" };
  }
}

/** 扫描应用数据目录下的托管工作树副本，不读取副本内部文件内容。 */
export async function readManagedWorktreeStorage(dataDirectory: string, activePaths: Iterable<string>): Promise<ManagedWorktreeStorage> {
  const directory = await resolveWorktreeRoot(dataDirectory);
  const active = new Set(Array.from(activePaths, normalizePathKey));
  let dirents;
  try {
    dirents = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { directory, totalBytes: 0, count: 0, activeCount: 0, entries: [] };
    throw error;
  }
  const entries: ManagedWorktreeInfo[] = [];
  for (const dirent of dirents) {
    if (!dirent.isDirectory() || dirent.isSymbolicLink()) continue;
    if (!WORKTREE_ID_PATTERN.test(dirent.name)) continue;
    const entryPath = path.join(directory, dirent.name);
    let stats;
    try {
      stats = await fs.lstat(entryPath);
    } catch {
      continue;
    }
    if (!stats.isDirectory() || stats.isSymbolicLink()) continue;
    const gitInfo = await readWorktreeGitInfo(entryPath);
    entries.push({
      id: dirent.name,
      branch: gitInfo.branch,
      repositoryPath: gitInfo.repositoryPath,
      path: entryPath,
      sizeBytes: await measureDirectoryBytes(entryPath),
      modifiedAt: Math.round(stats.mtimeMs),
      active: active.has(normalizePathKey(entryPath)),
    });
  }
  entries.sort((left, right) => (right.modifiedAt - left.modifiedAt) || left.id.localeCompare(right.id));
  return {
    directory,
    totalBytes: entries.reduce((sum, entry) => sum + entry.sizeBytes, 0),
    count: entries.length,
    activeCount: entries.filter((entry) => entry.active).length,
    entries,
  };
}

/** 删除单个托管工作树副本：拒绝活动副本、校验目录边界，并清理 Git 工作树登记。 */
export async function removeManagedWorktree(dataDirectory: string, id: string, activePaths: Iterable<string>): Promise<ManagedWorktreeRemoval> {
  if (!WORKTREE_ID_PATTERN.test(id)) throw new Error("工作树标识格式无效");
  const storage = await readManagedWorktreeStorage(dataDirectory, activePaths);
  const entry = storage.entries.find((item) => item.id === id);
  if (!entry) throw new Error("工作树副本不存在或已被清理");
  if (entry.active) throw new Error("该工作树正在执行任务，请先停止后再清理");
  const root = path.resolve(storage.directory);
  const target = path.resolve(entry.path);
  const relative = path.relative(root, target);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative) || path.dirname(relative) !== ".") {
    throw new Error("工作树路径超出应用工作树目录，已拒绝清理");
  }
  let removedByGit = false;
  if (entry.repositoryPath) {
    try {
      const result = await runProcess("git", ["worktree", "remove", "--force", target], entry.repositoryPath);
      removedByGit = result.exitCode === 0;
    } catch {
      // 仓库已移动或缺失时仍可清理应用托管目录副本，随后尝试 prune。
    }
  }
  const stillExists = await fs.stat(target).then(() => true, () => false);
  if (stillExists) {
    try {
      await fs.rm(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    } catch {
      // 文件占用等删除异常在下方统一校验并提示。
    }
  }
  const remains = await fs.stat(target).then(() => true, () => false);
  if (remains) throw new Error("工作树目录仍被占用，无法完整删除，请关闭占用该目录的程序后重试");
  if (entry.repositoryPath) {
    try {
      await runProcess("git", ["worktree", "prune"], entry.repositoryPath);
    } catch {
      // 非真实 Git 仓库或仓库缺失时无需处理登记清理。
    }
  }
  return { removed: entry, removedByGit };
}
