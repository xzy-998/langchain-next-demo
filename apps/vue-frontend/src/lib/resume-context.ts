import type { ChatItem } from "./chat-types";

// 续接回合附带的用户指令：保留原对话历史，同时要求模型从中断点继续而非重做。
export const RESUME_CONTINUE_PROMPT = "上一回合已中断。请按照附带的中断续接上下文，从中断处继续完成任务，不要从头开始，不要重复已经完成的步骤，也不要重复已经写过的内容。";

export type ResumeSubtaskSeed = {
  id: string;
  title: string;
  role: string;
  objective: string;
  kind: "research" | "work";
  dependsOn: string[];
  status: "pending" | "running" | "completed" | "failed" | "skipped";
  output?: string;
  error?: string;
};

const MAX_CONTEXT_CHARS = 20000;
const MAX_TOOL_ROWS = 10;
const MAX_TOOLS_CHARS = 9000;
const MAX_TOOL_ARGS_CHARS = 600;
const MAX_TOOL_RESULT_CHARS = 1200;
const MAX_PLAN_CHARS = 3000;
const MAX_DISPATCH_CHARS = 3500;
const MAX_PARTIAL_CHARS = 4000;

// 压成单行并按长度截断，避免单条工具输出占满续接上下文。
function clipText(value: unknown, limit: number) {
  const text = typeof value === "string" ? value : value === undefined || value === null ? "" : JSON.stringify(value);
  const flat = text.replace(/\r\n/g, "\n").trim();
  if (!flat) return "";
  if (flat.length <= limit) return flat;
  return `${flat.slice(0, limit)}…（已截断，原长度 ${flat.length} 字符）`;
}

// 只保留长文本末尾，续写场景最需要中断处附近的上下文。
function tailClip(value: string, limit: number) {
  const text = value.trim();
  if (!text) return "";
  if (text.length <= limit) return text;
  return `…（前文已省略）\n${text.slice(-limit)}`;
}

// 工具状态转成便于模型判断是否可复用的中文说明；运行中/待确认在恢复后都视为未完成。
function toolStatusText(status: string) {
  if (status === "completed") return "已完成，可复用结果";
  if (status === "error") return "失败";
  if (status === "blocked") return "已跳过/被拦截";
  if (status === "interrupted") return "已中断，结果可能未落盘，继续前先确认现场状态";
  if (status === "running" || status === "pending") return "执行中被中断，尚未完成";
  return status || "状态未知";
}

// 计划步骤状态映射为中文，方便模型逐项对照当前停在哪一步。
function planStatusText(status: string) {
  if (status === "completed") return "已完成";
  if (status === "inProgress") return "进行中";
  return "待处理";
}

// 子任务状态映射为中文，恢复分派时据此跳过已完成项、只续跑未完成项。
function subtaskStatusText(status: string) {
  if (status === "completed") return "已完成";
  if (status === "failed") return "失败";
  if (status === "skipped") return "未执行";
  if (status === "running") return "执行中被中断";
  return "待执行";
}

// 单个工具卡转成续接上下文文本，包含动作、参数与结果/说明，供模型直接复用而无需重跑。
function formatToolBlock(tool: ChatItem): string {
  const name = tool.toolName || tool.title || "工具";
  const detail = tool.detail && typeof tool.detail === "object" ? tool.detail : {};
  const args = detail.args && typeof detail.args === "object" ? detail.args as Record<string, unknown> : undefined;
  const target = args
    ? [args.command, args.path, args.query, args.url, args.id, args.pid, args.index].find((value) => typeof value === "string" || typeof value === "number")
    : undefined;
  const targetText = target === undefined ? "" : String(target).replace(/\s+/g, " ").trim().slice(0, 80);
  const lines = [`- [${toolStatusText(tool.text)}] ${targetText ? `${name} ${targetText}` : name}`];
  if (args && Object.keys(args).length) {
    const argText = clipText(args, MAX_TOOL_ARGS_CHARS);
    if (argText) lines.push(`  参数：${argText}`);
  }
  const message = typeof detail.message === "string" ? detail.message.trim() : "";
  if (message) lines.push(`  说明：${clipText(message, 300)}`);
  const result = detail.result === undefined || detail.result === null ? "" : clipText(detail.result, MAX_TOOL_RESULT_CHARS);
  if (result) lines.push(`  结果：${result}`);
  return lines.join("\n");
}

// 从中断回合收集进度并生成续接上下文：计划、子任务、工具执行记录、中断前部分回答与中断原因。
// 只保留被中断回合（最后一条用户消息之后）的条目，不含更早历史。
export function buildResumeContext(items: ChatItem[], userIndex: number, errorReason?: string): string {
  if (userIndex < 0 || userIndex >= items.length) return "";
  const turnItems = items.slice(userIndex + 1);
  const reason = (errorReason || [...turnItems].reverse().find((item) => item.kind === "error")?.text || "").trim();
  const planItem = [...turnItems].reverse().find((item) => item.kind === "plan" && item.plan?.length);
  const dispatchItem = [...turnItems].reverse().find((item) => item.kind === "dispatch" && item.subtasks?.length);
  const tools = turnItems.filter((item) => item.kind === "tool");
  const assistant = turnItems.find((item) => item.kind === "message" && item.role === "assistant");
  const partial = assistant?.text.trim() || "";
  const sections: string[] = [];

  if (reason) sections.push(`中断原因：${clipText(reason, 300)}`);

  if (planItem?.plan?.length) {
    const lines = planItem.plan.slice(0, 30).map((step, index) => `${index + 1}. [${planStatusText(step.status)}] ${clipText(step.step, 240)}`);
    const text = `计划进度：\n${lines.join("\n")}`;
    sections.push(text.length > MAX_PLAN_CHARS ? `${text.slice(0, MAX_PLAN_CHARS)}…（后续计划步骤已截断）` : text);
  }

  if (dispatchItem?.subtasks?.length) {
    const lines = ["子任务进度："];
    for (const sub of dispatchItem.subtasks) {
      lines.push(`- ${sub.id}「${sub.title}」（${sub.role || "智能体"}，${sub.kind === "research" ? "只读调研" : "实施"}）：${subtaskStatusText(sub.status)}`);
      if (sub.output?.trim()) lines.push(`  已有产出：${clipText(sub.output, 700)}`);
      if (sub.error?.trim()) lines.push(`  原因：${clipText(sub.error, 240)}`);
    }
    const text = lines.join("\n");
    sections.push(text.length > MAX_DISPATCH_CHARS ? `${text.slice(0, MAX_DISPATCH_CHARS)}…（更多子任务产出已截断）` : text);
  }

  if (tools.length) {
    const selected = tools.slice(-MAX_TOOL_ROWS);
    const blocks: string[] = [];
    let used = 0;
    // 从最近一条往前纳入预算：中断点附近的结果比早期记录更关键。
    for (const tool of [...selected].reverse()) {
      const block = formatToolBlock(tool);
      if (blocks.length && used + block.length > MAX_TOOLS_CHARS) break;
      blocks.unshift(block);
      used += block.length;
    }
    const omitted = tools.length - blocks.length;
    const title = omitted > 0 ? `工具执行记录（共 ${tools.length} 次，以下为最近 ${blocks.length} 次）：` : "工具执行记录（按发生顺序）：";
    sections.push(`${title}\n${blocks.join("\n")}`);
  }

  const partialSection = partial
    ? `中断前已输出给用户的内容（已展示，不要重复；请从中断处接着输出）：\n${tailClip(partial, MAX_PARTIAL_CHARS)}`
    : "";
  const prefix = sections.join("\n\n").trim();
  if (!prefix && !partialSection) return "上一回合在产生有效进度前中断，请从原始任务开始继续执行。";
  const reserve = partialSection ? partialSection.length + 2 : 0;
  const prefixLimit = Math.max(2000, MAX_CONTEXT_CHARS - reserve);
  const clippedPrefix = prefix.length > prefixLimit ? `${prefix.slice(0, prefixLimit)}…（续接上下文过长，已截断）` : prefix;
  return [clippedPrefix, partialSection].filter(Boolean).join("\n\n");
}

// 从当前回合的分派卡提取可续跑子任务；缺少 objective（如旧数据/深度链接导入）时返回空数组，
// 由后端按续接上下文让主模型直接继续未完成工作。
export function resumeSubtasksFromItems(items: ChatItem[], userIndex: number): ResumeSubtaskSeed[] {
  if (userIndex < 0 || userIndex >= items.length) return [];
  const dispatch = [...items.slice(userIndex + 1)].reverse().find((item) => item.kind === "dispatch" && item.subtasks?.length);
  const subtasks = dispatch?.subtasks || [];
  if (subtasks.length < 2 || subtasks.length > 6) return [];
  if (subtasks.some((sub) => !sub.objective || !sub.objective.trim())) return [];
  return subtasks.map((sub) => ({
    id: sub.id,
    title: sub.title,
    role: sub.role,
    objective: sub.objective!.trim(),
    kind: sub.kind,
    dependsOn: [...sub.dependsOn],
    status: sub.status,
    ...(sub.output !== undefined ? { output: sub.output } : {}),
    ...(sub.error ? { error: sub.error } : {}),
  }));
}
