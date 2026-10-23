import type { PermissionMode, StreamEvent } from "../harness/types";

export type ModelProfile = { id: string; name: string; baseUrl: string; model: string };
export type WorkflowTool = "read_file" | "list_files" | "git_diff" | "write_file" | "run_command";
// general 按自定义职责协作；document 产出文档；execute 执行与修复；test 提交真实测试证据。
export type RoleKind = "general" | "document" | "execute" | "test";
export type WorkflowRole = { id: string; name: string; kind: RoleKind; modelId: string; instructions: string; tools: WorkflowTool[] };
// sequence 按模板顺序；dynamic 中 steps 是参与者，第一位是首次负责人。
export type WorkflowMode = "sequence" | "dynamic";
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
};
export type TestReport = { passed: boolean; summary: string; issues: string[]; testCommands: string[] };
// running 运行中；waiting 等待补充；completed 已完成；failed 未通过；interrupted 已中断且不自动重放。
export type WorkflowStatus = "running" | "waiting" | "completed" | "failed" | "interrupted";
export type WorkflowEvent =
  | { type: "workflow"; data: { status: WorkflowStatus; repairRound: number; error?: string } }
  | { type: "step-start"; data: { attemptId: string; stepIndex: number; roleId: string; roleName: string; kind: RoleKind; model: string; repairRound: number } }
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
  error?: string;
};
