// 用户明确选择仓库和本地分支；历史任务额外保存实际目录用于恢复时核对。
export type BranchWorkspaceTarget = { repositoryPath: string; branch: string; cwd?: string; createFrom?: string };
export type BranchWorkspace = BranchWorkspaceTarget & { cwd: string };
export type RepositoryBranches = { repositoryPath: string; currentBranch: string; branches: Array<{ name: string; worktreePath?: string }> };

// 文件路径保持 Git 返回的原值，索引和工作树状态分别用于部分暂存审阅。
export type WorkspaceFileChange = { path: string; originalPath?: string; indexStatus: string; worktreeStatus: string };
export type WorkspaceDiffArea = "staged" | "unstaged" | "untracked";
export type WorkspaceIndexAction = "stage" | "unstage";
export type WorkspaceFileDiff = { path: string; area: WorkspaceDiffArea; content: string; binary: boolean; truncated: boolean };

// 分支比较固定到提交快照，计数为两侧独有提交，文件范围为共同祖先到任务分支。
export type WorkspaceComparisonFile = { path: string; status: string; originalPath?: string };
export type WorkspaceComparisonCommit = { hash: string; subject: string; author: string; authoredAt: string };
export type WorkspaceComparison = { baseBranch: string; baseRevision: string; headRevision: string; mergeBase: string; ahead: number; behind: number; commits: WorkspaceComparisonCommit[]; commitsTruncated: boolean; files: WorkspaceComparisonFile[] };
export type WorkspaceComparisonDiff = Pick<WorkspaceFileDiff, "path" | "content" | "binary" | "truncated">;
