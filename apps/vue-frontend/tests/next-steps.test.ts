import assert from "node:assert/strict";
import { pickPrimaryNextStep, suggestNextSteps } from "../src/lib/next-steps.ts";
import type { ChatItem } from "../src/lib/chat-types.ts";

function makeItem(partial: Partial<ChatItem> & Pick<ChatItem, "id" | "role" | "kind">): ChatItem {
  return {
    text: "",
    createdAt: 1_000,
    ...partial,
  } as ChatItem;
}

const user = makeItem({ id: "u1", role: "user", kind: "message", text: "帮我处理这个任务" });
const assistant = (text: string, extra: Partial<ChatItem> = {}) => makeItem({ id: "a1", role: "assistant", kind: "message", text, ...extra });
const tool = (toolName: string, text: string, detail: unknown = { args: {} }) => makeItem({
  id: `tool-${toolName}-${text}`,
  role: "tool",
  kind: "tool",
  title: toolName,
  toolName,
  text,
  detail: detail as ChatItem["detail"],
});

const plan = makeItem({
  id: "plan-1",
  role: "assistant",
  kind: "plan",
  text: "计划",
  plan: [
    { step: "检查现状", status: "completed" },
    { step: "修改实现", status: "pending" },
  ],
});

// 计划模式：基于计划清单给出检查遗漏、细化步骤与调整顺序建议。
const planSteps = suggestNextSteps({ items: [user, plan, assistant("计划已生成")], mode: "plan" });
assert.deepEqual(planSteps.map((item) => item.label), ["检查遗漏与风险", "细化第一步", "调整步骤顺序"]);
assert.equal(planSteps[0].primary, true);
assert.equal(planSteps.filter((item) => item.primary).length, 1);

// 纯聊天模式：识别普通代码块并优先提供解释代码建议；html-render 交互视图不算普通代码。
const chatSteps = suggestNextSteps({
  items: [user, assistant("示例：\n```ts\nconst value = 1;\n```")],
  mode: "chat",
});
assert.deepEqual(chatSteps.map((item) => item.label), ["解释这段代码", "展开说明", "举个例子"]);
const visualOnly = suggestNextSteps({
  items: [user, assistant("```html-render\n<div>demo</div>\n```")],
  mode: "chat",
});
assert.equal(visualOnly.some((item) => item.label === "解释这段代码"), false);
assert.equal(visualOnly.length, 3);

// 智能体模式：修改并跑过测试后，优先修复测试失败，再检查改动与补跑测试。
const tested = suggestNextSteps({
  items: [
    user,
    tool("write_file", "completed", { args: { path: "src/a.ts" } }),
    tool("run_command", "completed", { args: { command: "npm test" } }),
    assistant("已修改并运行测试"),
  ],
  mode: "agent",
  workspaceAvailable: true,
});
assert.equal(tested[0].label, "修复测试失败");
assert.equal(tested.some((item) => item.label === "检查本回合改动"), true);
assert.equal(tested.length, 3);

// 智能体模式：仅做只读调研时，工作区可用则建议开始实施，不可用则转成总结发现。
const readOnly = suggestNextSteps({
  items: [
    user,
    tool("read_file", "completed", { args: { path: "src/a.ts" } }),
    assistant("已分析代码"),
  ],
  mode: "agent",
  workspaceAvailable: true,
});
assert.equal(readOnly[0].label, "开始实施修改");
assert.equal(readOnly.some((item) => item.label === "总结关键发现"), true);
const readOnlyNoWorkspace = suggestNextSteps({
  items: [user, tool("read_file", "completed", { args: { path: "src/a.ts" } }), assistant("已分析代码")],
  mode: "agent",
  workspaceAvailable: false,
});
assert.equal(readOnlyNoWorkspace.some((item) => item.label === "开始实施修改"), false);
assert.equal(readOnlyNoWorkspace[0].label, "总结关键发现");

// 工具失败时优先排查失败原因，而不是继续常规下一步。
const failed = suggestNextSteps({
  items: [user, tool("write_file", "error", { args: { path: "a.ts" }, result: "{\"error\":\"denied\"}" }), assistant("写入未完成")],
  mode: "agent",
});
assert.equal(failed[0].label, "排查失败原因");
assert.equal(failed.some((item) => item.label === "换一种方式重试"), true);

// 分派完成后给出汇总子任务与风险检查建议。
const dispatch = makeItem({
  id: "dispatch-1",
  role: "assistant",
  kind: "dispatch",
  text: "任务分派",
  subtasks: [
    { id: "r1", title: "调研", role: "调研员", objective: "调研", kind: "research", dependsOn: [], status: "completed", output: "ok" },
    { id: "w1", title: "实现", role: "实现者", objective: "实现", kind: "work", dependsOn: [], status: "completed", output: "ok" },
  ],
});
const dispatched = suggestNextSteps({
  items: [user, dispatch, assistant("整合完成")],
  mode: "agent",
  workspaceAvailable: true,
});
assert.equal(dispatched.some((item) => item.label === "汇总子任务结论"), true);
assert.equal(dispatched.some((item) => item.label === "检查遗漏与风险"), true);

// 未正常收尾的回合不出建议：错误、待确认工具、运行中工具、中断、流式与空回复都应跳过。
assert.deepEqual(suggestNextSteps({ items: [user, assistant("失败"), makeItem({ id: "e1", role: "error", kind: "error", text: "出错了" })], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [user, tool("write_file", "pending"), assistant("等待中")], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [user, tool("run_command", "running"), assistant("执行中")], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [user, assistant("部分", { interrupted: true })], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [user, assistant("生成中", { streamId: "s1" })], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [user, assistant("   ")], mode: "agent" }), []);
assert.deepEqual(suggestNextSteps({ items: [assistant("没有用户消息")], mode: "agent" }), []);

// 简单 JSON 与重命名结果也给出可执行建议，避免只落到通用兜底文案。
const jsonSteps = suggestNextSteps({
  items: [user, assistant('{"name":"demo","count":2}')],
  mode: "agent",
  workspaceAvailable: true,
});
assert.equal(jsonSteps[0].label, "校验 JSON 结果");
assert.equal(jsonSteps[0].primary, true);
const renameSteps = suggestNextSteps({
  items: [user, assistant("已完成重命名：src/a.ts → src/b.ts")],
  mode: "agent",
  workspaceAvailable: true,
});
assert.equal(renameSteps.some((item) => item.label === "验证重命名结果"), true);

// 刷新重算保持确定性：同一输入得到完全一致的建议与唯一 id。
const firstRun = suggestNextSteps({ items: [user, tool("read_file", "completed"), assistant("分析完成")], mode: "agent", workspaceAvailable: true });
const secondRun = suggestNextSteps({ items: [user, tool("read_file", "completed"), assistant("分析完成")], mode: "agent", workspaceAvailable: true });
assert.deepEqual(firstRun, secondRun);
assert.equal(new Set(firstRun.map((item) => item.id)).size, firstRun.length);

// 默认带入建议优先主建议，兼容主建议不在首位的历史分支。
assert.equal(pickPrimaryNextStep(planSteps)?.label, "检查遗漏与风险");
assert.equal(pickPrimaryNextStep([{ id: "second", label: "次选", prompt: "次选文案" }, { id: "first", label: "主选", prompt: "主选文案", primary: true }])?.label, "主选");
assert.equal(pickPrimaryNextStep([]), null);

console.log("ok next-steps：计划/聊天/智能体建议、失败优先、分派汇总、未完成回合跳过与确定性输出");
