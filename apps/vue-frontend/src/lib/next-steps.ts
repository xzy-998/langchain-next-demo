import type { ChatItem, ChatMode } from "./chat-types";

export type NextStepSuggestion = {
  id: string;
  label: string;
  prompt: string;
  primary?: boolean;
};

export type NextStepInput = {
  items: ChatItem[];
  mode: ChatMode;
  workspaceAvailable?: boolean;
};

const DISPATCH_META_IDS = ["plan", "direct", "integrate"];
const MUTATING_TOOL_NAMES = new Set(["write_file", "run_command", "git_command", "run_process_background", "process_stop", "browser_navigate", "browser_click", "browser_type", "browser_evaluate"]);
const READ_ONLY_TOOL_NAMES = new Set(["read_file", "list_files", "git_diff", "read_memory", "browser_snapshot", "read_subtask_output"]);
const TEST_COMMAND_PATTERN = /(?:\b(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?test\b|\b(?:vitest|jest|pytest|mocha|playwright|cypress)\b|\bgo\s+test\b|\bcargo\s+test\b|\bdotnet\s+test\b|\bnpx\s+(?:vitest|jest|playwright)\b)/i;

function toolArgs(item: ChatItem): Record<string, unknown> {
  const detail = item.detail && typeof item.detail === "object" ? item.detail : undefined;
  const args = detail?.args;
  return args && typeof args === "object" ? args as Record<string, unknown> : {};
}

function commandOf(item: ChatItem) {
  const command = toolArgs(item).command;
  return typeof command === "string" ? command.trim() : "";
}

function isMutatingTool(item: ChatItem) {
  const name = item.toolName || "";
  return MUTATING_TOOL_NAMES.has(name) || name.startsWith("mcp__");
}

function hasNonVisualCodeBlock(text: string) {
  const withoutVisual = text.replace(/```html-render[\s\S]*?```/g, "");
  return /```[\s\S]*?```/.test(withoutVisual) || /```[\w-]*\n/.test(withoutVisual);
}

// 取默认下一步建议：优先主建议，否则取第一条；没有建议时返回 null。
export function pickPrimaryNextStep(suggestions: NextStepSuggestion[]): NextStepSuggestion | null {
  return suggestions.find((item) => item.primary) || suggestions[0] || null;
}

// 只基于本轮已完成的证据给出确定性建议：不发请求、不编造状态，刷新或切换会话结果一致。
export function suggestNextSteps(input: NextStepInput): NextStepSuggestion[] {
  const items = input.items;
  let lastUserIndex = -1;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (items[index].kind === "message" && items[index].role === "user") {
      lastUserIndex = index;
      break;
    }
  }
  if (lastUserIndex < 0) return [];
  const turn = items.slice(lastUserIndex + 1);
  if (!turn.length) return [];

  // 回合尚未正常收尾时不提示下一步：错误、中断、待确认或运行中工具的上下文不完整。
  if (turn.some((item) => item.kind === "error")) return [];
  if (turn.some((item) => item.kind === "tool" && (item.text === "running" || item.text === "pending"))) return [];
  if (turn.some((item) => item.kind === "dispatch" && item.subtasks?.some((sub) => sub.status === "running" || sub.status === "pending"))) return [];

  let assistant: ChatItem | undefined;
  for (let index = turn.length - 1; index >= 0; index -= 1) {
    if (turn[index].kind === "message" && turn[index].role === "assistant") {
      assistant = turn[index];
      break;
    }
  }
  if (!assistant || assistant.streamId || assistant.interrupted || assistant.workflowAttemptId || !assistant.text.trim()) return [];

  const suggestions: NextStepSuggestion[] = [];
  const add = (id: string, label: string, prompt: string, primary = false) => {
    if (suggestions.some((item) => item.prompt === prompt)) return;
    const nextPrimary = primary && !suggestions.some((item) => item.primary);
    suggestions.push({ id, label, prompt, ...(nextPrimary ? { primary: true } : {}) });
  };

  const tools = turn.filter((item) => item.kind === "tool");
  const failedTools = tools.filter((item) => item.text === "error" || item.text === "blocked");
  const mutatingTools = tools.filter(isMutatingTool);
  const readOnlyTools = tools.filter((item) => READ_ONLY_TOOL_NAMES.has(item.toolName || ""));
  const hasTests = tools.some((item) => item.toolName === "run_command" && TEST_COMMAND_PATTERN.test(commandOf(item)));
  const hasCodeBlock = hasNonVisualCodeBlock(assistant.text);
  const hasJsonOutput = /```json\b/i.test(assistant.text) || /^\s*[\{\[]/.test(assistant.text.trim());
  const hasRenameOutput = /重命名|已改名|改名为|rename/i.test(assistant.text);
  const planSteps = turn.some((item) => item.kind === "plan" && (item.plan?.length || 0) > 0) || /^\s*-\s*\[[ xX]\]/m.test(assistant.text);
  const dispatches = turn.filter((item) => item.kind === "dispatch" && (item.subtasks?.length || 0) > 0);
  const lastDispatch = dispatches[dispatches.length - 1];
  const realSubtasks = (lastDispatch?.subtasks || []).filter((sub) => !DISPATCH_META_IDS.includes(sub.id));
  const unfinishedSubtasks = realSubtasks.filter((sub) => sub.status === "failed" || sub.status === "skipped");

  if (input.mode === "plan") {
    if (planSteps) {
      add("plan-risk", "检查遗漏与风险", "请检查这个计划是否有遗漏步骤、风险点或需要补充的验收标准。", true);
      add("plan-refine", "细化第一步", "请把计划的第一步细化到可以直接执行的程度。");
      add("plan-order", "调整步骤顺序", "请根据依赖关系重新梳理并调整计划步骤的顺序。");
    } else {
      add("plan-make", "生成可执行计划", "请把上面的内容整理成可直接执行的步骤计划。", true);
      add("plan-risk", "检查遗漏与风险", "请检查这个计划是否有遗漏步骤、风险点或需要补充的验收标准。");
      add("plan-refine", "细化第一步", "请把计划的第一步细化到可以直接执行的程度。");
    }
    return suggestions.slice(0, 3);
  }

  if (input.mode === "chat") {
    if (hasCodeBlock) add("code-explain", "解释这段代码", "请逐行解释上面这段代码的关键逻辑和注意事项。", true);
    add("chat-deeper", "展开说明", "请把上面的回答再展开说明一下，重点解释原因和细节。", !hasCodeBlock);
    add("chat-example", "举个例子", "请结合一个具体例子说明上面的内容。");
    add("chat-checklist", "整理成清单", "请把上面的内容整理成简洁的要点清单。");
    if (hasCodeBlock) add("code-review", "检查代码问题", "请检查上面代码的边界情况和潜在问题，并给出修改建议。");
    return suggestions.slice(0, 3);
  }

  if (failedTools.length) {
    add("tool-reason", "排查失败原因", "上一步有操作失败或被拦截，请分析具体原因并给出可行的替代方案。", true);
    add("tool-retry", "换一种方式重试", "请换一种方式重试上一步操作，并说明调整了哪些地方。");
  }

  if (mutatingTools.length) {
    if (hasTests) {
      add("test-fix", "修复测试失败", "如果上面的测试仍有失败项，请直接定位原因并修复，然后重新运行测试确认。", true);
      add("test-more", "补跑相关测试", "请补充运行与本次改动相关的测试，并修复发现的问题。");
    } else {
      add("test-run", "运行测试并修复", "请为本次改动运行相关测试；如果有失败项，直接修复并重新验证。", true);
    }
    add("diff-review", "检查本回合改动", "请检查本回合修改了哪些文件，指出潜在问题并给出修复建议。");
    add("change-summary", "总结本次修改", "请总结本回合完成了哪些修改、涉及哪些文件，以及验证结果。");
  } else if (readOnlyTools.length) {
    if (input.workspaceAvailable !== false) add("read-implement", "开始实施修改", "请根据上面的分析直接开始实施修改，并完成必要验证。", true);
    add("read-summary", "总结关键发现", "请总结刚才查看的内容中的关键发现和结论。", input.workspaceAvailable === false);
    add("read-deeper", "继续深入排查", "请继续深入分析其中最值得关注的问题，并给出依据。");
  }

  if (lastDispatch && realSubtasks.length) {
    if (unfinishedSubtasks.length) {
      add("dispatch-fix", "处理未完成子任务", "上一步有子任务未完成，请分析原因并继续完成剩余工作。", !suggestions.some((item) => item.primary));
    }
    add("dispatch-summary", "汇总子任务结论", "请汇总各子任务的关键结论和相互依赖，给出清晰的最终结果。", !suggestions.some((item) => item.primary));
    add("dispatch-risk", "检查遗漏与风险", "请检查上面的整体结果是否有遗漏或风险，并给出补充建议。");
  }

  if (hasJsonOutput) {
    add("json-validate", "校验 JSON 结果", "请检查上面 JSON 的结构、字段完整性和边界情况，指出可能的问题并给出修正版本。", !suggestions.some((item) => item.primary));
    add("json-explode", "补充字段说明", "请用表格说明上面 JSON 每个字段的含义、类型和取值范围。");
  }

  if (hasRenameOutput && !mutatingTools.length) {
    add("rename-verify", "验证重命名结果", "请检查这次重命名是否遗漏了引用或旧名称，并给出可以直接执行的验证方法。", !suggestions.some((item) => item.primary));
  }

  if (hasCodeBlock) {
    add("code-explain", "解释这段代码", "请逐行解释上面这段代码的关键逻辑和注意事项。");
    add("code-review", "检查代码问题", "请检查上面代码的边界情况和潜在问题，并给出修改建议。");
  }

  if (suggestions.length < 2) {
    add("next-improve", "继续完善方案", "请继续完善上面的方案，补充遗漏的细节和可执行步骤。", !suggestions.some((item) => item.primary));
    add("next-list", "整理下一步清单", "请把上面的结果整理成清晰可执行的下一步清单。");
    add("next-check", "检查是否有遗漏", "请检查上面的回答是否遗漏了重要问题或边界情况。");
  }

  const result = suggestions.slice(0, 3);
  if (result.length && !result.some((item) => item.primary)) result[0] = { ...result[0], primary: true };
  return result;
}
