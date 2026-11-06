import { Injectable } from "@nestjs/common";
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { throwIfAborted } from "../harness/abort";
import { listWorkspaceChanges, readGit, readWorkspaceFileDiff } from "../workspaces/workspace-review";
import { readWorkspaceComparison, readWorkspaceComparisonFile } from "../workspaces/workspace-comparison";
import type { WorkspaceDiffArea } from "../workspaces/workspace-types";

@Injectable()
export class CodeReviewService {
  // 用户必须明确提供已有目录；统一到真实仓库顶层，子目录不能缩小或错配文件范围。
  private async repositoryDirectory(cwd: string, signal?: AbortSignal) {
    throwIfAborted(signal);
    if (!cwd.trim() || cwd.includes("\0") || !path.isAbsolute(cwd)) throw new Error("请输入已有 Git 仓库或工作目录的绝对路径");
    const directory = await fs.realpath(cwd);
    if (!(await fs.stat(directory)).isDirectory()) throw new Error("所选路径不是目录");
    const result = await readGit(directory, ["rev-parse", "--show-toplevel"], signal);
    const repository = await fs.realpath(result.content.replace(/\r?\n$/, ""));
    throwIfAborted(signal);
    return repository;
  }

  // 仅读取实际分支、本地分支列表和未提交状态，不准备工作区或切换分支。
  async inspect(cwd: string, signal?: AbortSignal) {
    const directory = await this.repositoryDirectory(cwd, signal);
    const [branch, branches, files] = await Promise.all([
      readGit(directory, ["branch", "--show-current"], signal),
      readGit(directory, ["for-each-ref", "--format=%(refname:strip=2)", "refs/heads/"], signal),
      listWorkspaceChanges(directory, signal),
    ]);
    return { cwd: directory, branch: branch.content.replace(/\r?\n$/, ""), branches: branches.content.split(/\r?\n/).filter(Boolean), files };
  }

  // 精确读取所选区域，部分暂存文件的两个版本保持独立。
  async fileDiff(cwd: string, filePath: string, area: WorkspaceDiffArea, signal?: AbortSignal) {
    return readWorkspaceFileDiff(await this.repositoryDirectory(cwd, signal), filePath, area, signal);
  }

  // 基线由用户明确选择，已有比较器固定两侧提交并计算领先、落后和共同祖先。
  async compare(cwd: string, baseBranch: string, signal?: AbortSignal) {
    return readWorkspaceComparison(await this.repositoryDirectory(cwd, signal), baseBranch, signal);
  }

  // 明细沿用摘要的提交哈希，快照过期由比较器拒绝，避免静默混入新提交。
  async comparisonFile(cwd: string, baseBranch: string, filePath: string, expected: { baseRevision: string; headRevision: string }, signal?: AbortSignal) {
    return readWorkspaceComparisonFile(await this.repositoryDirectory(cwd, signal), baseBranch, filePath, expected, signal);
  }
}
