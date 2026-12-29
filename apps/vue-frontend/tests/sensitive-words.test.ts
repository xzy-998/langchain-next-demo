import assert from "node:assert/strict";
import { BUILTIN_SENSITIVE_WORDS_BASE64 } from "../src/lib/sensitive-words-data.ts";
import {
  DEFAULT_CUSTOM_SENSITIVE_WORDS,
  containsSensitiveWords,
  countBuiltinSensitiveWords,
  getCustomSensitiveWords,
  maskSensitiveDeep,
  maskSensitiveDeepWithChange,
  maskSensitiveText,
  normalizeSensitiveWords,
  setCustomSensitiveWords,
} from "../src/lib/sensitive-words.ts";
import { maskMemorySensitive, maskThreadSensitive } from "../src/lib/sensitive-content.ts";
import { applyWorkflowEvent, createWorkflowState } from "../src/lib/workflow-state.ts";
import type { Thread } from "../src/lib/chat-types.ts";

// 解码内置词库某类词条，测试只在运行时取样本，不在源码中写入明文敏感词。
function decodeBuiltinWords(base64: string): string[] {
  return decodeURIComponent(atob(base64)).split(",").map((item) => item.trim()).filter(Boolean);
}

// 默认自定义词：模型计划里的“无头”按字符替换为 *，未被命中的文字保持原样。
assert.deepEqual(getCustomSensitiveWords(), DEFAULT_CUSTOM_SENSITIVE_WORDS);
assert.equal(maskSensitiveText("用本机 Chrome 无头模式 + CDP 实际渲染"), "用本机 Chrome **模式 + CDP 实际渲染");
assert.equal(maskSensitiveText("plain text without any hit 12345"), "plain text without any hit 12345");
// 分片累积后整体过滤：敏感词跨片段也能完整命中。
assert.equal(maskSensitiveText("先用无" + "头模式运行"), "先用**模式运行");

// 自定义词规范化：支持换行、中英文逗号与分号，去空去重并保持顺序。
assert.deepEqual(normalizeSensitiveWords(" 甲词, 乙词\n甲词；丙词 ,， "), ["甲词", "乙词", "丙词"]);
assert.deepEqual(normalizeSensitiveWords(["乙词", " 甲词 ", "乙词"]), ["乙词", "甲词"]);

// 自定义词可即时替换：不含“无头”时不再替换，新词立即生效。
assert.deepEqual(setCustomSensitiveWords(["qx敏感甲", "qx敏感甲", " zv敏感乙 "]), ["qx敏感甲", "zv敏感乙"]);
assert.deepEqual(getCustomSensitiveWords(), ["qx敏感甲", "zv敏感乙"]);
assert.equal(maskSensitiveText("无头模式 qx敏感甲 zv敏感乙"), "无头模式 ***** *****");
assert.deepEqual(setCustomSensitiveWords(DEFAULT_CUSTOM_SENSITIVE_WORDS), ["无头"]);

// 重叠命中合并为连续替换；短英文词条只在完整单词位置命中，不误伤 JSON、ONLY 等单词。
assert.equal(maskSensitiveText("甲乙丙", ["甲乙", "乙丙"]), "***");
assert.equal(maskSensitiveText("JSON ONLY JS", ["JS"]), "JSON ONLY **");

// 命中判断：显式传入空词表时只保留内置词库，不追加默认的“无头”。
assert.equal(containsSensitiveWords("无头模式"), true);
assert.equal(containsSensitiveWords("无头模式", []), false);
assert.equal(containsSensitiveWords("plain harmless sentence", []), false);

// 内置五类词库：四类普通词条从词库运行时取中文样本验证替换结果。
for (const category of ["advertisement", "pornographic", "illegal", "politics"] as const) {
  const word = decodeBuiltinWords(BUILTIN_SENSITIVE_WORDS_BASE64[category]).find(
    (item) => item.length >= 2 && /[\u4e00-\u9fff]/.test(item) && maskSensitiveText(item) === "*".repeat(item.length),
  );
  assert.ok(word, `内置词库 ${category} 应包含可命中的中文样本`);
  assert.equal(maskSensitiveText(`前${word}后`), `前${"*".repeat(word.length)}后`);
}
// 网址类词库按点分域名匹配，大小写不敏感，并支持带协议、路径与子域名的写法。
const urlWords = decodeBuiltinWords(BUILTIN_SENSITIVE_WORDS_BASE64.url);
const domain = urlWords.find((item) => /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(item));
assert.ok(domain, "网址类词库应包含域名样本");
const maskedDomain = "*".repeat(domain.length);
assert.equal(maskSensitiveText(`start HTTPS://${domain.toUpperCase()}/Path end`), `start HTTPS://${maskedDomain}/Path end`);
assert.equal(maskSensitiveText(`sub www.${domain} end`), `sub www.${maskedDomain} end`);
assert.ok(countBuiltinSensitiveWords() > 10000);

// 深度过滤：未命中时保留原引用，命中时递归替换对象与数组中的字符串。
const unchanged = { a: "plain text", list: [1, 2, null] };
const same = maskSensitiveDeepWithChange(unchanged);
assert.equal(same.changed, false);
assert.equal(same.value, unchanged);
const changedDeep = maskSensitiveDeepWithChange({ args: { command: "node 无头.js" }, list: ["无头", 2, true] });
assert.equal(changedDeep.changed, true);
assert.deepEqual(changedDeep.value, { args: { command: "node **.js" }, list: ["**", 2, true] });
assert.deepEqual(maskSensitiveDeep({ text: "无头" }), { text: "**" });

// 会话整体过滤：模型生成的标题、摘要、回复、思考、计划、工具说明与子任务都被替换，
// 用户消息、工作区 diff 与测试命令保持原样，重复执行不再变化。
const workflow = createWorkflowState(
  { id: "flow", name: "流程", steps: ["writer"], maxRepairRounds: 1 },
  [{ id: "writer", name: "甲", kind: "document", modelId: "model", instructions: "", tools: [] }],
  [{ id: "model", name: "模型", baseUrl: "http://localhost:32000/v1", model: "configured-model" }],
);
workflow.error = "无头错误";
workflow.attempts.push({
  attemptId: "a1",
  stepIndex: 0,
  roleId: "writer",
  roleName: "甲",
  kind: "document",
  model: "configured-model",
  repairRound: 0,
  status: "failed",
  error: "无头异常",
  handoff: { targetRoleId: "writer", task: "无头交接" },
  report: { passed: false, summary: "无头报告", issues: ["无头问题", "plain issue"], testCommands: ["node test.js"] },
});
workflow.tasks = [{
  id: "task1",
  title: "无头任务",
  description: "无头描述",
  assigneeId: "writer",
  dependsOn: [],
  status: "completed",
  result: "无头结果",
  lastReport: { passed: true, summary: "无头摘要", issues: ["无头子问题"], testCommands: ["node test.js"] },
}];
const thread = {
  id: "thread1",
  title: "无头会话",
  compactedSummary: "无头摘要",
  items: [
    { id: "u1", role: "user", kind: "message", text: "请用无头模式" },
    { id: "a1", role: "assistant", kind: "message", text: "正在用无头模式处理" },
    { id: "r1", role: "assistant", kind: "reasoning", text: "无头思考" },
    { id: "p1", role: "assistant", kind: "plan", text: "无头计划", plan: [{ step: "无头步骤", status: "pending" }] },
    {
      id: "tool1",
      role: "tool",
      kind: "tool",
      title: "无头工具",
      toolName: "run_command",
      text: "completed",
      detail: { args: { command: "node 无头.js" }, result: { output: "无头输出" } },
    },
    { id: "d1", role: "assistant", kind: "diff", text: "diff 含无头但属于工作区原文" },
    {
      id: "s1",
      role: "assistant",
      kind: "dispatch",
      text: "任务分派",
      subtasks: [{ id: "sub1", role: "无头角色", title: "无头子任务", objective: "无头目标", status: "completed", output: "无头产出", error: "无头错误" }],
    },
  ],
  workflow,
} as unknown as Thread;
assert.equal(maskThreadSensitive(thread), true);
assert.equal(thread.title, "**会话");
assert.equal(thread.compactedSummary, "**摘要");
assert.equal(thread.items[0].text, "请用无头模式");
assert.equal(thread.items[1].text, "正在用**模式处理");
assert.equal(thread.items[2].text, "**思考");
assert.equal(thread.items[3].text, "**计划");
assert.equal(thread.items[3].plan?.[0].step, "**步骤");
assert.equal(thread.items[3].plan?.[0].status, "pending");
assert.equal(thread.items[4].title, "**工具");
assert.deepEqual(thread.items[4].detail, { args: { command: "node **.js" }, result: { output: "**输出" } });
assert.equal(thread.items[5].text, "diff 含无头但属于工作区原文");
const subtask = thread.items[6].subtasks?.[0];
assert.equal(subtask?.role, "**角色");
assert.equal(subtask?.title, "**子任务");
assert.equal(subtask?.objective, "**目标");
assert.equal(subtask?.output, "**产出");
assert.equal(subtask?.error, "**错误");
assert.equal(thread.workflow?.error, "**错误");
assert.equal(thread.workflow?.attempts[0].error, "**异常");
assert.equal(thread.workflow?.attempts[0].handoff?.task, "**交接");
assert.equal(thread.workflow?.attempts[0].report?.summary, "**报告");
assert.deepEqual(thread.workflow?.attempts[0].report?.issues, ["**问题", "plain issue"]);
assert.deepEqual(thread.workflow?.attempts[0].report?.testCommands, ["node test.js"]);
assert.equal(thread.workflow?.tasks?.[0].title, "**任务");
assert.equal(thread.workflow?.tasks?.[0].description, "**描述");
assert.equal(thread.workflow?.tasks?.[0].result, "**结果");
assert.equal(thread.workflow?.tasks?.[0].lastReport?.summary, "**摘要");
assert.deepEqual(thread.workflow?.tasks?.[0].lastReport?.issues, ["**子问题"]);
assert.equal(maskThreadSensitive(thread), false);

// 自动提取的长期记忆同样过滤，摘要与内容都替换。
const memory = { id: "m1", type: "project", source: "auto", description: "无头记忆摘要", content: "用无头模式运行", createdAt: 1 };
assert.equal(maskMemorySensitive(memory as never), true);
assert.equal(memory.description, "**记忆摘要");
assert.equal(memory.content, "用**模式运行");
assert.equal(maskMemorySensitive(memory as never), false);

// 工作流事件：跨分片流式文本、工具名与说明、测试报告、交接、任务卡片与错误信息全部过滤。
const workflowThread = { id: "wf-thread", title: "流程", items: [], queued: [], workflow: createWorkflowState(
  { id: "flow", name: "流程", steps: ["writer"], maxRepairRounds: 1 },
  [{ id: "writer", name: "甲", kind: "document", modelId: "model", instructions: "", tools: [] }],
  [{ id: "model", name: "模型", baseUrl: "http://localhost:32000/v1", model: "configured-model" }],
) } as unknown as Thread;
applyWorkflowEvent(workflowThread, { type: "step-start", data: { attemptId: "attempt", stepIndex: 0, roleId: "writer", roleName: "甲", kind: "document", model: "configured-model", repairRound: 0 } });
applyWorkflowEvent(workflowThread, { type: "agent", data: { attemptId: "attempt", event: { type: "message", data: { delta: "先用无" } } } });
applyWorkflowEvent(workflowThread, { type: "agent", data: { attemptId: "attempt", event: { type: "message", data: { delta: "头模式" } } } });
assert.equal(workflowThread.items[0].text, "先用**模式");
applyWorkflowEvent(workflowThread, { type: "agent", data: { attemptId: "attempt", event: { type: "reasoning", data: { delta: "无头思考" } } } });
assert.equal(workflowThread.items[1].text, "**思考");
applyWorkflowEvent(workflowThread, { type: "agent", data: { attemptId: "attempt", event: { type: "tool", data: { id: "wf-tool", name: "无头工具", status: "running", detail: { args: { command: "无头命令" } } } } } });
const workflowTool = workflowThread.items.find((item) => item.id === "wf-tool");
assert.equal(workflowTool?.title, "**工具");
assert.deepEqual(workflowTool?.detail, { args: { command: "**命令" } });
applyWorkflowEvent(workflowThread, { type: "step-end", data: { attemptId: "attempt", status: "failed", error: "无头错误", handoff: { targetRoleId: "writer", task: "无头交接" }, report: { passed: false, summary: "无头报告", issues: ["无头问题"], testCommands: ["node test.js"] } } });
assert.equal(workflowThread.workflow?.attempts[0].error, "**错误");
assert.equal(workflowThread.workflow?.attempts[0].handoff?.task, "**交接");
assert.equal(workflowThread.workflow?.attempts[0].report?.summary, "**报告");
assert.deepEqual(workflowThread.workflow?.attempts[0].report?.issues, ["**问题"]);
assert.deepEqual(workflowThread.workflow?.attempts[0].report?.testCommands, ["node test.js"]);
applyWorkflowEvent(workflowThread, { type: "tasks", data: { tasks: [{ id: "task", title: "无头任务", description: "无头描述", assigneeId: "writer", dependsOn: [], status: "pending", result: "无头结果", lastReport: { passed: false, summary: "无头摘要", issues: ["无头问题"], testCommands: ["node test.js"] } }] } });
assert.equal(workflowThread.workflow?.tasks?.[0].title, "**任务");
assert.equal(workflowThread.workflow?.tasks?.[0].description, "**描述");
assert.equal(workflowThread.workflow?.tasks?.[0].result, "**结果");
assert.equal(workflowThread.workflow?.tasks?.[0].lastReport?.summary, "**摘要");
assert.deepEqual(workflowThread.workflow?.tasks?.[0].lastReport?.issues, ["**问题"]);
applyWorkflowEvent(workflowThread, { type: "workflow", data: { status: "failed", repairRound: 0, error: "无头失败" } });
assert.equal(workflowThread.workflow?.error, "**失败");

console.log("ok 敏感词词库过滤、自定义词、深度替换、会话与工作流历史清理");
