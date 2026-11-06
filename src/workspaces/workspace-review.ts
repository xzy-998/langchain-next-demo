import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { StringDecoder } from "node:string_decoder";
import { assertInsideWorkspace, runProcess } from "../harness/plugins/workspace";
import { throwIfAborted } from "../harness/abort";
import type { WorkspaceDiffArea, WorkspaceFileChange, WorkspaceFileDiff, WorkspaceIndexAction } from "./workspace-types";

const MAX_PREVIEW = 256 * 1024;
const GIT_OPTIONS = ["--literal-pathspecs", "-c", "core.quotePath=false", "-c", "color.ui=false"];

// 只读 Git 禁止可选索引刷新，独立收集标准输出并保留 NUL、空行和末尾空白。
export async function readGit(cwd: string, args: string[], signal?: AbortSignal, allowTruncate = false) {
  return new Promise<{ content: string; truncated: boolean }>((resolve, reject) => {
    execFile("git", [...GIT_OPTIONS, ...args], { cwd, windowsHide: true, encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" }, signal, timeout: 60_000, maxBuffer: 4 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error && !(allowTruncate && error.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER")) { reject(new Error(stderr || error.message)); return; }
      const bytes = Buffer.from(stdout, "utf8");
      resolve({ content: allowTruncate ? new StringDecoder("utf8").write(bytes.subarray(0, MAX_PREVIEW)) : stdout, truncated: Boolean(error) || (allowTruncate && bytes.length > MAX_PREVIEW) });
    });
  });
}

// NUL 分隔避免中文、空格和引号路径歧义，重命名条目按 Git 的“新路径、原路径”顺序读取。
export async function listWorkspaceChanges(cwd: string, signal?: AbortSignal): Promise<WorkspaceFileChange[]> {
  const { content } = await readGit(cwd, ["status", "--porcelain=v1", "-z", "--untracked-files=all"], signal);
  const entries = content.split("\0");
  const files: WorkspaceFileChange[] = [];
  for (let index = 0; index < entries.length - 1; index++) {
    const entry = entries[index];
    const file: WorkspaceFileChange = { path: entry.slice(3), indexStatus: entry[0], worktreeStatus: entry[1] };
    if (/[RC]/.test(`${file.indexStatus}${file.worktreeStatus}`)) file.originalPath = entries[++index];
    files.push(file);
  }
  return files;
}

// 仅操作当前变更列表中的规范相对路径，同时沿用宿主的真实路径校验阻止链接越界。
async function changedFile(cwd: string, filePath: string, signal?: AbortSignal) {
  if (!filePath || filePath.includes("\0") || filePath.includes("\\") || filePath.split("/").some(part => part === ".git" || part === ".." || part === ".") || path.isAbsolute(filePath)) throw new Error("文件路径不合法");
  const target = assertInsideWorkspace(cwd, path.resolve(cwd, filePath));
  // 精确路径不能 trim，存在的符号链接还需核对真实位置；已删除文件仍可读取 Git 差异。
  const resolved = await fs.realpath(target).catch((error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return undefined; throw error; });
  if (resolved) assertInsideWorkspace(await fs.realpath(cwd), resolved);
  const files = await listWorkspaceChanges(cwd, signal);
  const file = files.find(item => item.path === filePath);
  if (!file) throw new Error("文件已不在当前变更列表中，请刷新后重试");
  return { file, files };
}

// 新文件按字节限制预览，二进制不按文本解码；已跟踪文件分别比较索引和工作树。
export async function readWorkspaceFileDiff(cwd: string, filePath: string, area: WorkspaceDiffArea, signal?: AbortSignal): Promise<WorkspaceFileDiff> {
  const { file, files } = await changedFile(cwd, filePath, signal);
  const result: WorkspaceFileDiff = { path: filePath, area, content: "", binary: false, truncated: false };
  if (area === "untracked") {
    if (file.indexStatus !== "?") throw new Error("文件不再是未跟踪文件，请刷新后重试");
    throwIfAborted(signal);
    const handle = await fs.open(path.resolve(cwd, filePath), "r");
    try {
      const stat = await handle.stat();
      if (!stat.isFile()) throw new Error("只能预览普通文件");
      const buffer = Buffer.alloc(Math.min(stat.size, MAX_PREVIEW));
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
      throwIfAborted(signal);
      const bytes = buffer.subarray(0, bytesRead);
      result.binary = bytes.includes(0);
      result.truncated = stat.size > bytesRead;
      if (!result.binary) result.content = new StringDecoder("utf8").write(bytes);
      return result;
    } finally { await handle.close(); }
  }
  if (file.indexStatus === "?" || (area === "staged" ? file.indexStatus : file.worktreeStatus) === " ") throw new Error("所选区域已没有此文件的变更，请刷新后重试");
  const originalPath = area === "staged" && file.indexStatus === "R" ? file.originalPath : undefined;
  // 原路径被其他暂存文件复用时，Git 目录匹配会混入其差异，明确拒绝混合审阅。
  if (originalPath && files.some(item => item.path !== filePath && ![" ", "?"].includes(item.indexStatus) && (item.path === originalPath || item.path.startsWith(`${originalPath}/`)))) throw new Error("重命名原路径另有暂存变更，请在 Git 中分别审阅");
  const paths = [filePath, ...(originalPath ? [originalPath] : [])];
  const diff = await readGit(cwd, ["diff", "--no-ext-diff", "--no-textconv", "--no-color", ...(area === "staged" ? ["--cached"] : []), "--", ...paths], signal, true);
  result.content = diff.content;
  result.truncated = diff.truncated;
  result.binary = /^Binary files .+ differ$/m.test(diff.content);
  return result;
}

// 暂存使用字面路径；取消暂存只还原索引，重命名同时恢复原路径，绝不覆盖磁盘文件。
export async function updateWorkspaceIndex(cwd: string, filePath: string, action: WorkspaceIndexAction, signal?: AbortSignal) {
  const { file } = await changedFile(cwd, filePath, signal);
  const paths = [filePath, ...(action === "unstage" && file.indexStatus === "R" && file.originalPath ? [file.originalPath] : [])];
  // 文件与同名目录不能共存于索引，拒绝会连带改变后代文件的操作。
  const checks = [["ls-files", "-z", "--", ...paths], ...(action === "unstage" ? [["ls-tree", "-r", "--name-only", "-z", "HEAD", "--", ...paths]] : [])];
  const related = await Promise.all(checks.map(args => readGit(cwd, args, signal)));
  if (related.some(result => result.content.split("\0").some(item => paths.some(selected => item.startsWith(`${selected}/`))))) throw new Error("所选路径与其他已跟踪文件存在目录冲突，请在 Git 中单独处理");
  // 原文件被同名目录取代时只更新已跟踪条目，不能把目录里的新文件递归加入索引。
  const args = action === "stage" ? ["add", ...(file.worktreeStatus === "D" ? ["--update"] : []), "--", ...paths] : ["restore", "--staged", "--", ...paths];
  if (action === "unstage" && [" ", "?"].includes(file.indexStatus)) throw new Error("文件没有已暂存的变更，请刷新后重试");
  const result = await runProcess("git", [...GIT_OPTIONS, ...args], cwd, signal);
  return { ...result, command: ["--literal-pathspecs", ...args.map(value => JSON.stringify(value))].join(" ") };
}
