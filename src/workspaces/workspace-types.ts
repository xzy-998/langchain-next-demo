// 用户明确选择仓库和本地分支；历史任务额外保存实际目录用于恢复时核对。
export type BranchWorkspaceTarget = { repositoryPath: string; branch: string; cwd?: string; createFrom?: string };
export type BranchWorkspace = BranchWorkspaceTarget & { cwd: string };
export type RepositoryBranches = { repositoryPath: string; currentBranch: string; branches: Array<{ name: string; worktreePath?: string }> };
