import type { ModelProfile, WorkflowRole, WorkflowTemplate, WorkflowRunState, WorkflowEvent, WorkflowTask } from "../../../../src/workflows/workflow-types";
import type { Thread, ChatItem } from "./chat-types";
import { maskSensitiveDeep, maskSensitiveText } from "./sensitive-words.ts";

// 工作流流式文本的未过滤原文：按条目累计增量后再整体过滤，避免敏感词被分片拆开后漏检。
const workflowRawText = new WeakMap<ChatItem, string>();

// 模型密钥正常远小于该上限；超长或仍带加密前缀的值视为历史损坏数据，读取时清空避免继续膨胀。
export const MAX_MODEL_API_KEY_LENGTH = 8192;

// 清理读取或迁移得到的模型密钥，保留合法原值，损坏值返回空串。
export function sanitizeStoredApiKey(value: unknown): string {
  if (typeof value !== "string") return "";
  const key = value.trim();
  if (key.length > MAX_MODEL_API_KEY_LENGTH || key.startsWith("enc:v1:")) return "";
  return value;
}

// 校验待保存的模型密钥长度，供供应商保存和运行前检查拦截异常长文本。
export function isValidModelApiKey(value: unknown): boolean {
  return typeof value === "string" && value.trim().length <= MAX_MODEL_API_KEY_LENGTH;
}

// 复制并过滤任务卡片的模型生成文字，保持运行记录不引用事件对象。
function maskWorkflowTask(task: WorkflowTask): WorkflowTask {
  const lastReport = task.lastReport
    ? { ...task.lastReport, summary: maskSensitiveText(task.lastReport.summary), issues: task.lastReport.issues.map((issue) => maskSensitiveText(issue)), testCommands: [...task.lastReport.testCommands] }
    : undefined;
  return {
    ...task,
    title: maskSensitiveText(task.title),
    description: maskSensitiveText(task.description),
    ...(task.result !== undefined ? { result: maskSensitiveText(task.result) } : {}),
    ...(lastReport ? { lastReport } : {}),
    dependsOn: [...task.dependsOn],
  };
}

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
    run.tasks = event.data.tasks.map(maskWorkflowTask);
    return;
  }
  if (event.type === "workflow") {
    run.status = event.data.status;
    run.repairRound = event.data.repairRound;
    run.error = event.data.error === undefined ? undefined : maskSensitiveText(event.data.error);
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
    const report = event.data.report;
    attempt.status = event.data.status;
    attempt.report = report
      ? { ...report, summary: maskSensitiveText(report.summary), issues: report.issues.map((issue) => maskSensitiveText(issue)), testCommands: [...report.testCommands] }
      : undefined;
    attempt.handoff = event.data.handoff ? { ...event.data.handoff, task: maskSensitiveText(event.data.handoff.task) } : undefined;
    attempt.error = event.data.error === undefined ? undefined : maskSensitiveText(event.data.error);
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
      // 从数组读回元素，保证响应式代理下与后续事件查到的是同一对象标识，原文缓存才能持续命中。
      item = thread.items[thread.items.length - 1];
    }
    const raw = (workflowRawText.get(item) || "") + agentEvent.data.delta;
    workflowRawText.set(item, raw);
    item.text = maskSensitiveText(raw);
  }
  if (agentEvent.type === "tool") {
    const tool = agentEvent.data;
    let item = thread.items.find((entry) => entry.id === tool.id);
    if (!item) {
      item = { ...base, id: tool.id, role: "tool", kind: "tool", title: maskSensitiveText(tool.name), text: tool.status };
      thread.items.push(item);
    }
    item.text = tool.status;
    item.detail = maskSensitiveDeep(tool.detail) as ChatItem["detail"];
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
