import type { ModelProfile, WorkflowRole, WorkflowTemplate, WorkflowRunState, WorkflowEvent } from "../../../../src/workflows/workflow-types";
import type { Thread, ChatItem } from "./chat-types";

// 本地模型配置按需包含独立密钥；运行记录调用时不传密钥，避免凭据进入会话产物。
export function workflowConfigSnapshot(models: ModelProfile[], roles: WorkflowRole[], templates: WorkflowTemplate[], apiKeys?: Record<string, string>) {
  return {
    models: models.map(({ id, name, baseUrl, model }) => ({ id, name, baseUrl, model })),
    roles: roles.map(({ id, name, kind, modelId, instructions, tools }) => ({ id, name, kind, modelId, instructions, tools: [...tools] })),
    templates: templates.map(({ id, name, steps, maxRepairRounds, mode, maxTurns }) => ({ id, name, steps: [...steps], maxRepairRounds, ...(mode ? { mode } : {}), ...(maxTurns ? { maxTurns } : {}) })),
    ...(apiKeys ? { apiKeys: { ...apiKeys } } : {}),
  };
}

// 固定本次运行的配置快照，修改模型或角色只影响下次运行。
export function createWorkflowState(template: WorkflowTemplate, roles: WorkflowRole[], models: ModelProfile[]): WorkflowRunState {
  const snapshot = workflowConfigSnapshot(models, roles, [template]);
  return { templateName: template.name, status: "running", repairRound: 0, maxRepairRounds: template.maxRepairRounds, mode: template.mode, maxTurns: template.maxTurns, roles: snapshot.roles, steps: [...template.steps], models: snapshot.models, attempts: [] };
}

// 将后端事件应用到指定会话，切换当前聊天不会使输出串到其他会话。
export function applyWorkflowEvent(thread: Thread, event: WorkflowEvent) {
  const run = thread.workflow;
  if (!run) return;
  thread.updatedAt = Date.now();
  if (event.type === "workspace") { run.workspace = { ...event.data }; return; }
  if (event.type === "tasks") {
    run.tasks = event.data.tasks.map(task => ({ ...task, dependsOn: [...task.dependsOn], ...(task.lastReport ? { lastReport: { ...task.lastReport, issues: [...task.lastReport.issues], testCommands: [...task.lastReport.testCommands] } } : {}) }));
    return;
  }
  if (event.type === "workflow") {
    run.status = event.data.status;
    run.repairRound = event.data.repairRound;
    run.error = event.data.error;
    return;
  }
  if (event.type === "step-start") {
    run.attempts.push({ ...event.data, status: "running" });
    run.repairRound = event.data.repairRound;
    return;
  }
  const attempt = run.attempts.find((item) => item.attemptId === event.data.attemptId);
  if (!attempt) return;
  if (event.type === "step-end") {
    attempt.status = event.data.status;
    attempt.report = event.data.report;
    attempt.handoff = event.data.handoff;
    attempt.error = event.data.error;
    for (const item of thread.items.filter((item) => item.workflowAttemptId === attempt.attemptId)) item.streamId = undefined;
    return;
  }
  const agentEvent = event.data.event;
  const base = { agentName: attempt.roleName, workflowAttemptId: attempt.attemptId, createdAt: Date.now() };
  if (agentEvent.type === "message" || agentEvent.type === "reasoning") {
    const kind = agentEvent.type;
    const id = `${attempt.attemptId}-${kind}`;
    let item = thread.items.find((entry) => entry.id === id);
    if (!item) {
      item = { ...base, id, role: "assistant", kind, text: "", streamId: attempt.attemptId };
      thread.items.push(item);
    }
    item.text += agentEvent.data.delta;
  }
  if (agentEvent.type === "tool") {
    const tool = agentEvent.data;
    let item = thread.items.find((entry) => entry.id === tool.id);
    if (!item) {
      item = { ...base, id: tool.id, role: "tool", kind: "tool", title: tool.name, text: tool.status };
      thread.items.push(item);
    }
    item.text = tool.status;
    item.detail = tool.detail as ChatItem["detail"];
    if (!tool.status || tool.status === "running" || tool.status === "pending") item.finishedAt = undefined;
    else if (item.finishedAt === undefined) item.finishedAt = Date.now();
  }
}

// 追加任务带上同一会话的讨论、产物和交接，限制历史条数且不读取模型配置或凭据。
export function workflowDiscussion(thread: Thread) {
  return thread.items.filter(item => item.kind === "message" && (item.role === "user" || item.role === "assistant")).slice(-60).map(item => {
    const attempt = thread.workflow?.attempts.find(entry => entry.attemptId === item.workflowAttemptId);
    const target = attempt?.handoff ? thread.workflow?.roles.find(role => role.id === attempt.handoff!.targetRoleId) : undefined;
    return {
      roleName: item.role === "user" ? "用户" : item.agentName || "智能体",
      text: `${item.text}${attempt?.report ? `\n测试报告：${JSON.stringify(attempt.report)}` : ""}${attempt?.handoff && target ? `\n交接给 ${target.name}：${attempt.handoff.task}` : ""}`,
    };
  });
}

// 页面关闭、连接中断或删除时停止活动状态，重新打开只恢复记录，不重放工具。
export function interruptWorkflow(thread: Thread, reason: string) {
  let changed = false;
  for (const entry of thread.workflow?.gitCommands || []) if (entry.status === "running") { entry.status = "interrupted"; entry.output = reason; changed = true; }
  if (thread.workflow?.status !== "running") return changed;
  thread.workflow.status = "interrupted";
  thread.workflow.error = reason;
  for (const task of thread.workflow.tasks || []) if (task.status === "running") task.status = "interrupted";
  for (const attempt of thread.workflow.attempts) {
    if (attempt.status === "running") { attempt.status = "interrupted"; attempt.error = reason; }
  }
  for (const item of thread.items) {
    if (!item.workflowAttemptId) continue;
    if (item.streamId && item.kind === "message") item.interrupted = true;
    item.streamId = undefined;
    if (item.kind === "tool" && ["pending", "running"].includes(item.text)) { item.text = "interrupted"; item.finishedAt = item.finishedAt ?? Date.now(); }
  }
  return true;
}
