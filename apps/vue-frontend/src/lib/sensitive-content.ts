import type { WorkflowRunState } from "../../../../src/workflows/workflow-types";
import type { ChatItem, DispatchSubtaskView, MemoryItem, PlanStep, Thread } from "./chat-types";
import { maskSensitiveDeepWithChange, maskSensitiveText } from "./sensitive-words.ts";

// 过滤计划步骤文字：返回新数组，未命中的步骤保持原引用。
export function maskPlanSteps(steps: PlanStep[]): PlanStep[] {
  return steps.map((step) => {
    if (!step || typeof step.step !== "string") return step;
    const next = maskSensitiveText(step.step);
    return next === step.step ? step : { ...step, step: next };
  });
}

// 过滤单个分派子任务的可展示文字：标题、角色、目标与产出均来自模型，统一替换敏感词。
export function maskSubtaskSensitive(subtask: DispatchSubtaskView): DispatchSubtaskView {
  const next: DispatchSubtaskView = { ...subtask };
  for (const key of ["role", "title", "objective", "output", "error"] as const) {
    const value = next[key];
    if (typeof value === "string" && value) next[key] = maskSensitiveText(value);
  }
  return next;
}

// 批量过滤分派子任务列表。
export function maskSubtasksSensitive(subtasks: DispatchSubtaskView[]): DispatchSubtaskView[] {
  return subtasks.map(maskSubtaskSensitive);
}

// 原地过滤工作流运行记录里的模型产出（任务拆分、测试报告、交接说明与错误信息），返回是否变化。
export function maskWorkflowSensitive(run: WorkflowRunState): boolean {
  let changed = false;
  const maskText = (value: string) => {
    const next = maskSensitiveText(value);
    if (next !== value) changed = true;
    return next;
  };
  if (typeof run.error === "string" && run.error) run.error = maskText(run.error);
  for (const attempt of run.attempts || []) {
    if (typeof attempt.error === "string" && attempt.error) attempt.error = maskText(attempt.error);
    if (attempt.handoff?.task) attempt.handoff.task = maskText(attempt.handoff.task);
    if (attempt.report?.summary) attempt.report.summary = maskText(attempt.report.summary);
    if (attempt.report?.issues?.length) {
      attempt.report.issues = attempt.report.issues.map((issue) => (issue ? maskText(issue) : issue));
    }
  }
  for (const task of run.tasks || []) {
    if (task.title) task.title = maskText(task.title);
    if (task.description) task.description = maskText(task.description);
    if (task.result) task.result = maskText(task.result);
    if (task.lastReport?.summary) task.lastReport.summary = maskText(task.lastReport.summary);
    if (task.lastReport?.issues?.length) {
      task.lastReport.issues = task.lastReport.issues.map((issue) => (issue ? maskText(issue) : issue));
    }
  }
  return changed;
}

// 原地过滤单条会话条目的模型生成文字，返回是否发生变化。
// 用户消息与代码改动卡保持原样：前者是用户输入，后者是工作区真实 diff，均不属于模型输出。
export function maskChatItemSensitive(item: ChatItem): boolean {
  let changed = false;
  const maskText = (value: string) => {
    const next = maskSensitiveText(value);
    if (next !== value) changed = true;
    return next;
  };
  const userMessage = item.kind === "message" && item.role === "user";
  if (!userMessage && item.kind !== "diff" && typeof item.text === "string" && item.text) {
    item.text = maskText(item.text);
  }
  if (typeof item.title === "string" && item.title) item.title = maskText(item.title);
  if (item.plan?.length) {
    for (const step of item.plan) {
      if (typeof step?.step === "string" && step.step) step.step = maskText(step.step);
    }
  }
  if (item.detail) {
    const masked = maskSensitiveDeepWithChange(item.detail);
    if (masked.changed) {
      item.detail = masked.value;
      changed = true;
    }
  }
  if (item.subtasks?.length) {
    for (const subtask of item.subtasks) {
      const next = maskSubtaskSensitive(subtask);
      if (next.role !== subtask.role || next.title !== subtask.title || next.objective !== subtask.objective || next.output !== subtask.output || next.error !== subtask.error) {
        Object.assign(subtask, next);
        changed = true;
      }
    }
  }
  return changed;
}

// 原地过滤整个会话的标题、压缩摘要、条目与工作流记录，返回是否需要写回缓存。
// 用户输入（消息、草稿、目标）不在此处理，只处理模型生成并展示的内容。
export function maskThreadSensitive(thread: Thread): boolean {
  let changed = false;
  if (typeof thread.title === "string" && thread.title) {
    const next = maskSensitiveText(thread.title);
    if (next !== thread.title) {
      thread.title = next;
      changed = true;
    }
  }
  if (typeof thread.compactedSummary === "string" && thread.compactedSummary) {
    const next = maskSensitiveText(thread.compactedSummary);
    if (next !== thread.compactedSummary) {
      thread.compactedSummary = next;
      changed = true;
    }
  }
  if (Array.isArray(thread.items)) {
    for (const item of thread.items) {
      if (maskChatItemSensitive(item)) changed = true;
    }
  }
  if (thread.workflow && maskWorkflowSensitive(thread.workflow)) changed = true;
  return changed;
}

// 原地过滤单条长期记忆的摘要与内容，返回是否发生变化（仅用于自动提取的记忆）。
export function maskMemorySensitive(item: MemoryItem): boolean {
  let changed = false;
  if (item.description) {
    const next = maskSensitiveText(item.description);
    if (next !== item.description) {
      item.description = next;
      changed = true;
    }
  }
  if (item.content) {
    const next = maskSensitiveText(item.content);
    if (next !== item.content) {
      item.content = next;
      changed = true;
    }
  }
  return changed;
}
