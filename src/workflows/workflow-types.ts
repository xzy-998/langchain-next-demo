import type { PermissionMode, StreamEvent } from "../harness/types";
import type { BranchWorkspace, BranchWorkspaceTarget } from "../workspaces/workspace-types";

export type ModelProfile = { id: string; name: string; baseUrl: string; model: string; contextWindow?: number; effort?: string };
// cc-switch 式供应商配置：每个供应商一套 Key/地址/模型列表，可整组切换用于聊天。
export type ModelProvider = {
  id: string;
  name: string;
  remark: string;
  website: string;
  apiKey: string;
  baseUrl: string;
  presetId: string;
  models: ModelProfile[];
  subModelId: string;
  subEffort: string;
};
export type WorkflowTool = "read_file" | "list_files" | "git_diff" | "git_command" | "write_file" | "run_command";
// general 按自定义职责协作；document 产出文档；execute 执行与修复；test 提交真实测试证据。
export type RoleKind = "general" | "document" | "execute" | "test";
export type WorkflowRole = { id: string; name: string; kind: RoleKind; modelId: string; instructions: string; tools: WorkflowTool[] };
// sequence 按模板顺序；dynamic 中 steps 是参与者，第一位是首次负责人。
export type WorkflowMode = "sequence" | "dynamic" | "coordinated";
export type WorkflowTemplate = { id: string; name: string; steps: string[]; maxRepairRounds: number; mode?: WorkflowMode; maxTurns?: number };
export type WorkflowHandoff = { targetRoleId: string; task: string };
export type WorkflowRequest = {
  runId: string;
  goal: string;
  models: Array<ModelProfile & { apiKey: string }>;
  roles: WorkflowRole[];
  steps: string[];
  maxRepairRounds: number;
  permission: PermissionMode;
  mode?: WorkflowMode;
  maxTurns?: number;
  history?: Array<{ roleName: string; text: string }>;
  workspace?: BranchWorkspaceTarget;
  tasks?: WorkflowTask[];
  taskContinuation?: "resume" | "extend";
  // 仅用于协调运行器恢复未解决的真实测试反馈，不由普通聊天请求生成。
  testFeedback?: TestReport;
};
export type TestReport = { passed: boolean; summary: string; issues: string[]; testCommands: string[] };
// 子任务只在明确追加或继续后重启；completed 的产物不会自动重放。
export type WorkflowTask = { id: string; title: string; description: string; assigneeId: string; dependsOn: string[]; status: "pending" | "running" | "waiting" | "completed" | "failed" | "interrupted"; result?: string; lastReport?: TestReport };
// Git 记录保存真实退出码；连接中断时保留未知结果，不虚构成功或回滚。
export type WorkflowGitEntry = { id: string; command: string; status: "running" | "completed" | "failed" | "interrupted"; output: string; exitCode?: number; createdAt: number };
// 行意见明确区分共同祖先的旧版本与任务提交的新版本，文件意见不保存虚构行号。
export type WorkflowReviewContext = { path: string; originalPath?: string; baseBranch: string; baseRevision: string; headRevision: string; mergeBase: string; line?: number; side?: "old" | "new"; excerpt?: string };
// open 待解决、resolved 已解决；仅由用户标记，模型执行和测试结果不自动改变意见状态。
export type WorkflowReviewNote = WorkflowReviewContext & { id: string; text: string; status: "open" | "resolved"; createdAt: number };
// running 运行中；waiting 等待补充；completed 已完成；failed 未通过；interrupted 已中断且不自动重放。
export type WorkflowStatus = "running" | "waiting" | "completed" | "failed" | "interrupted";
export type WorkflowEvent =
  | { type: "workspace"; data: BranchWorkspace }
  | { type: "tasks"; data: { tasks: WorkflowTask[] } }
  | { type: "workflow"; data: { status: WorkflowStatus; repairRound: number; error?: string } }
  | { type: "step-start"; data: { attemptId: string; stepIndex: number; roleId: string; roleName: string; kind: RoleKind; model: string; repairRound: number; taskId?: string; phase?: "plan" | "work" | "summary" } }
  | { type: "agent"; data: { attemptId: string; event: StreamEvent } }
  | { type: "step-end"; data: { attemptId: string; status: "completed" | "failed" | "interrupted"; report?: TestReport; handoff?: WorkflowHandoff; error?: string } };

export type WorkflowAttempt = Extract<WorkflowEvent, { type: "step-start" }>["data"] & {
  status: WorkflowStatus;
  report?: TestReport;
  error?: string;
  handoff?: WorkflowHandoff;
};
export type WorkflowRunState = {
  templateName: string;
  status: WorkflowStatus;
  repairRound: number;
  maxRepairRounds: number;
  mode?: WorkflowMode;
  maxTurns?: number;
  // 只保存无密钥的配置快照，后续修改角色不会改变已有运行记录。
  roles: WorkflowRole[];
  steps: string[];
  models: ModelProfile[];
  attempts: WorkflowAttempt[];
  workspace?: BranchWorkspaceTarget;
  tasks?: WorkflowTask[];
  gitCommands?: WorkflowGitEntry[];
  reviewNotes?: WorkflowReviewNote[];
  error?: string;
};
