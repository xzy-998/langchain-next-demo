import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { LlmFactory } from "../harness/plugins/llm";
import { extractStreamDelta, extractUsage } from "../harness/stream";
import type { TokenUsage } from "../harness/types";
import type { ChatRequestDto } from "./dto/chat-request.dto";
import { validateSubtaskList, type DispatchSubtask } from "./dispatch-runner";

export type DispatchPlanResult = { subtasks: DispatchSubtask[]; usage: TokenUsage | null };
export type DispatchPlanner = (body: ChatRequestDto, signal?: AbortSignal) => Promise<DispatchPlanResult>;

// 前置拆分规划协议：在开始执行前判断是否拆分，只输出结构化 JSON，不调用工具。
export const DISPATCH_PLANNER_PROTOCOL = [
  "你是任务拆分规划器。只根据用户当前请求判断是否需要把任务交给多个子智能体并行或按依赖协作，不直接执行任务，也不调用任何工具。",
  "需要拆分（useSubagents=true）的情况：",
  "1. 包含多个可独立推进、可独立验收的检查、调研、搜索、统计、列清单或修改部分。",
  "2. 需要同时查看、统计、核对多个盘、目录、服务、进程、模块、文件集合或候选原因/方案。",
  "3. 大范围只读调研的中间过程不必全部留在主上下文。",
  "4. 即使部分工作需要执行命令，只要可以按对象或范围拆开，也应当拆成独立子任务分别派给子智能体。",
  "不需要拆分（useSubagents=false）的情况：",
  "1. 简单问题一两次工具调用即可回答。",
  "2. 只有一个明确修改或单一操作路径。",
  "3. 各步骤存在强先后依赖，只能串行且在共享同一上下文。",
  "4. 纯对话、解释、小段改写，不需要调用工具。",
  "拆分规则：",
  "- 子任务数量 2～6 个；只安排真实可独立完成的工作，不安排纯测试或纯汇总角色。",
  "- 每个子任务必须有一个清晰边界、输入范围、交付物与验收标准，不要重复其他子任务的工作。",
  '- kind 为 "research"：只读文件与代码调研，使用 read_file、list_files、git_diff 等只读工具，不能修改文件或执行命令，可并行（最多同时 4 个）。',
  '- kind 为 "work"：需要修改文件或执行命令的任务，拥有完整工具；多个 work 按顺序执行，可分别委派给不同子智能体。只要求查看、统计或列清单的 work 子任务必须明确不得修改、删除文件或执行清理。',
  "- 相互独立的子任务不要写 dependsOn，以便同时启动；只有确实需要消费上游产出时才写 dependsOn。",
  "- 永远不要安排一个子任务去整合其他子任务的产出，最终整合由主回合完成。",
  '输出格式一（不需要拆分）：{"useSubagents":false,"reason":"一句话原因"}',
  '输出格式二（需要拆分）：{"useSubagents":true,"subtasks":[{"id":"英文短横线标识","title":"子任务标题","role":"智能体角色名（如 探索者、调研员、实现者、审查者）","objective":"独立可验收的范围、输入、交付物与验收标准","kind":"research 或 work","dependsOn":["依赖的其他子任务 id"]}]}',
  "只输出一个合法 JSON 对象，不要输出 Markdown 代码块、解释或前后缀。",
].join("\n");

function planFromParsed(parsed: unknown): DispatchSubtask[] {
  const record = Array.isArray(parsed) || !parsed || typeof parsed !== "object" ? null : parsed as Record<string, unknown>;
  if (record?.useSubagents === false) return [];
  const list = Array.isArray(parsed) ? parsed : record?.subtasks;
  if (!Array.isArray(list)) return [];
  try {
    return validateSubtaskList(list);
  } catch {
    return [];
  }
}

// 解析规划结果：优先直接解析 JSON，其次从代码块或前后说明文字中截取 JSON 对象/数组；
// 校验不通过、明确拒绝拆分或非数组输出时一律返回空数组，退回普通主回合判断。
export function parseDispatchPlan(raw: string): DispatchSubtask[] {
  const text = raw.trim();
  if (!text) return [];
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)?.[1]?.trim();
  const sources = [fenced, text].filter((value): value is string => Boolean(value));
  for (const source of sources) {
    const variants = [source];
    const objectStart = source.indexOf("{");
    const arrayStart = source.indexOf("[");
    const starts = [objectStart, arrayStart].filter((index) => index >= 0);
    if (starts.length) {
      const start = Math.min(...starts);
      const end = source.lastIndexOf(source[start] === "{" ? "}" : "]");
      const slice = end > start ? source.slice(start, end + 1) : "";
      if (slice && slice !== source) variants.push(slice);
    }
    for (const variant of variants) {
      try {
        return planFromParsed(JSON.parse(variant));
      } catch {
        // 尝试下一个候选文本。
      }
    }
  }
  return [];
}

// 拼装规划请求上下文：带上摘要、持续目标与最近对话，仅用于判断拆分必要性，不替代主回合的完整历史。
function buildPlannerInput(body: ChatRequestDto) {
  const sections = [`用户请求：\n${body.message}`];
  const summary = body.compactedSummary?.trim().slice(0, 4000);
  if (summary) sections.push(`对话摘要：\n${summary}`);
  const goal = body.goal?.trim().slice(0, 500);
  if (goal) sections.push(`持续目标：${goal}`);
  const recent = (body.history || [])
    .filter((message) => message.content?.trim())
    .slice(-6)
    .map((message) => `${message.role === "assistant" ? "助手" : message.role === "user" ? "用户" : "系统"}：${message.content.trim().slice(0, 1200)}`);
  if (recent.length) sections.push(`最近对话：\n${recent.join("\n")}`);
  sections.push("请根据规则和以上上下文判断是否需要分派，并只输出一个 JSON 对象。");
  return sections.join("\n\n");
}

// 创建前置规划器：复用主对话的模型配置发起一次无工具 JSON 规划调用，使用流式接口以保留取消与超时重试能力。
// 训练场可通过 hint 注入拆分倾向提示，普通聊天不传时保持既有规划协议不变。
export function createDispatchPlanner(llm: LlmFactory, hint = ""): DispatchPlanner {
  return async (body, signal) => {
    const model = llm.create({
      apiKey: body.apiKey,
      baseUrl: body.baseUrl,
      model: body.model,
      effort: body.effort,
      fast: body.fast,
      threadId: body.threadId,
      responseFormat: "json_object",
      // 规划失败应快速回退主回合，不让不支持 JSON 约束或不可用的辅助请求长时间占用重试预算。
      maxRetries: 1,
    });
    const stream = await model.stream(
      [
        new SystemMessage(hint.trim() ? `${DISPATCH_PLANNER_PROTOCOL}\n${hint.trim()}` : DISPATCH_PLANNER_PROTOCOL),
        new HumanMessage(buildPlannerInput(body)),
      ],
      { signal },
    );
    let text = "";
    let usage: TokenUsage | null = null;
    for await (const raw of stream) {
      const chunk = raw as { content?: unknown; additional_kwargs?: Record<string, unknown>; usage_metadata?: Record<string, unknown> };
      const delta = extractStreamDelta(chunk);
      if (delta.text) text += delta.text;
      const next = extractUsage(chunk);
      if (next) usage = next;
    }
    return { subtasks: parseDispatchPlan(text), usage };
  };
}
