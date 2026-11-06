import { runProcess } from "../harness/plugins/workspace";
import { readGit } from "./workspace-review";
import type { WorkspaceComparison, WorkspaceComparisonCommit, WorkspaceComparisonDiff, WorkspaceComparisonFile } from "./workspace-types";

const COMMIT_LIMIT = 50;
const DIFF_OPTIONS = ["--no-ext-diff", "--no-textconv", "--no-color", "--find-renames"];
type ComparisonSnapshot = Pick<WorkspaceComparison, "baseBranch" | "baseRevision" | "headRevision" | "mergeBase">;

// 先固定两侧提交，再取唯一共同祖先；已变化的快照只提示刷新，不静默换用新提交。
async function comparisonSnapshot(cwd: string, baseBranch: string, signal?: AbortSignal, expected?: Pick<ComparisonSnapshot, "baseRevision" | "headRevision">): Promise<ComparisonSnapshot> {
  const branch = baseBranch.trim();
  if (!branch) throw new Error("请选择基线分支");
  await readGit(cwd, ["check-ref-format", "--branch", branch], signal);
  const [base, head] = await Promise.all([
    readGit(cwd, ["rev-parse", "--verify", `refs/heads/${branch}^{commit}`], signal),
    readGit(cwd, ["rev-parse", "--verify", "HEAD^{commit}"], signal),
  ]);
  const baseRevision = base.content.trim(); const headRevision = head.content.trim();
  if (expected && (expected.baseRevision !== baseRevision || expected.headRevision !== headRevision)) throw new Error("分支提交已经变化，请刷新分支对比");
  const result = await runProcess("git", ["merge-base", "--all", baseRevision, headRevision], cwd, signal);
  if (result.exitCode !== 0) throw new Error(result.exitCode === 1 ? "两个分支没有共同祖先，无法比较" : result.output || "读取共同祖先失败");
  const ancestors = result.output.split(/\r?\n/).filter(Boolean);
  if (ancestors.length !== 1) throw new Error("两个分支存在多个共同祖先，暂不支持此对比");
  return { baseBranch: branch, baseRevision, headRevision, mergeBase: ancestors[0] };
}

// 从提交树读取 NUL 文件状态，重命名只按 Git 返回的原路径和目标路径关联。
async function comparisonFiles(cwd: string, snapshot: ComparisonSnapshot, signal?: AbortSignal): Promise<WorkspaceComparisonFile[]> {
  const { content } = await readGit(cwd, ["diff", ...DIFF_OPTIONS, "--name-status", "-z", snapshot.mergeBase, snapshot.headRevision, "--"], signal);
  const fields = content.split("\0"); const files: WorkspaceComparisonFile[] = [];
  for (let index = 0; index < fields.length - 1;) {
    const status = fields[index++][0];
    if (status === "R" || status === "C") {
      const originalPath = fields[index++]; files.push({ status, originalPath, path: fields[index++] });
    } else files.push({ status, path: fields[index++] });
  }
  return files;
}

// 提交计数、记录和文件都使用同一组不可变哈希，工作树或索引修改不会混入。
export async function readWorkspaceComparison(cwd: string, baseBranch: string, signal?: AbortSignal): Promise<WorkspaceComparison> {
  const snapshot = await comparisonSnapshot(cwd, baseBranch, signal);
  const [count, history, files] = await Promise.all([
    readGit(cwd, ["rev-list", "--left-right", "--count", `${snapshot.baseRevision}...${snapshot.headRevision}`], signal),
    readGit(cwd, ["log", "--encoding=UTF-8", "--no-show-signature", "-z", `--max-count=${COMMIT_LIMIT}`, "--format=%H%x00%s%x00%an%x00%aI", `${snapshot.baseRevision}..${snapshot.headRevision}`, "--"], signal),
    comparisonFiles(cwd, snapshot, signal),
  ]);
  const [behind, ahead] = count.content.trim().split(/\s+/).map(Number);
  const fields = history.content.split("\0"); const commits: WorkspaceComparisonCommit[] = [];
  for (let index = 0; index + 3 < fields.length; index += 4) commits.push({ hash: fields[index], subject: fields[index + 1], author: fields[index + 2], authoredAt: fields[index + 3] });
  return { ...snapshot, ahead, behind, files, commits, commitsTruncated: ahead > COMMIT_LIMIT };
}

// 只读提交快照中的单个文件，显式排除同名目录后代，避免重命名原路径复用时混入其他差异。
export async function readWorkspaceComparisonFile(cwd: string, baseBranch: string, filePath: string, expected: Pick<ComparisonSnapshot, "baseRevision" | "headRevision">, signal?: AbortSignal): Promise<WorkspaceComparisonDiff> {
  const snapshot = await comparisonSnapshot(cwd, baseBranch, signal, expected);
  const file = (await comparisonFiles(cwd, snapshot, signal)).find(item => item.path === filePath);
  if (!file) throw new Error("文件不在当前提交对比中，请刷新后重试");
  const paths = [file.path, ...(file.originalPath ? [file.originalPath] : [])];
  const pathspecs = [...paths.map(value => `:(top,literal)${value}`), ...paths.map(value => `:(top,literal,exclude)${value}/`)];
  // 固定空白上下文格式供行号解析，覆盖仅限当前命令，不修改仓库配置。
  const diff = await readGit(cwd, ["--no-literal-pathspecs", "-c", "diff.suppressBlankEmpty=false", "diff", ...DIFF_OPTIONS, snapshot.mergeBase, snapshot.headRevision, "--", ...pathspecs], signal, true);
  return { path: file.path, content: diff.content, truncated: diff.truncated, binary: /^Binary files .+ differ$/m.test(diff.content) };
}
