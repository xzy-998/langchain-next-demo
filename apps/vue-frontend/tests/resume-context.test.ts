import assert from "node:assert/strict";
import { buildResumeContext, resumeSubtasksFromItems, RESUME_CONTINUE_PROMPT } from "../src/lib/resume-context.ts";
import type { ChatItem } from "../src/lib/chat-types.ts";

function makeItem(partial: Partial<ChatItem> & Pick<ChatItem, "id" | "role" | "kind">): ChatItem {
  return {
    text: "",
    createdAt: 1_000,
    ...partial,
  } as ChatItem;
}

const user = makeItem({ id: "u1", role: "user", kind: "message", text: "检查磁盘占用并清理" });
const plan = makeItem({
  id: "plan-1",
  role: "assistant",
  kind: "plan",
  text: "计划",
  plan: [
    { step: "检查 C 盘占用", status: "completed" },
    { step: "检查 D 盘占用", status: "inProgress" },
    { step: "清理缓存", status: "pending" },
  ],
});
const command = makeItem({
  id: "tool-1",
  role: "tool",
  kind: "tool",
  title: "run_command",
  toolName: "run_command",
  text: "completed",
  detail: { args: { command: "du -sh /c/*" }, result: "C 盘占用 80G" },
});
const interruptedWrite = makeItem({
  id: "tool-2",
  role: "tool",
  kind: "tool",
  title: "write_file",
  toolName: "write_file",
  text: "interrupted",
  detail: { args: { path: "D:/tmp/clean.ps1" }, message: "已中断。" },
});
const dispatch = makeItem({
  id: "dispatch-1",
  role: "assistant",
  kind: "dispatch",
  text: "任务分派",
  subtasks: [
    { id: "r1", title: "调研磁盘", role: "调研员", objective: "统计磁盘占用", kind: "research", dependsOn: [], status: "completed", output: "D 盘大文件列表" },
    { id: "w1", title: "执行清理", role: "实现者", objective: "清理临时目录", kind: "work", dependsOn: ["r1"], status: "failed", error: "已中断" },
  ],
});
const partial = makeItem({ id: "a1", role: "assistant", kind: "message", text: "已完成 C 盘检查，接下来检查 D 盘……", interrupted: true });
const errorItem = makeItem({ id: "e1", role: "error", kind: "error", text: "回复连接超时，请重试当前回合" });

const items = [user, plan, command, interruptedWrite, dispatch, partial, errorItem];
const context = buildResumeContext(items, 0);
assert.match(context, /中断原因：回复连接超时/);
assert.match(context, /计划进度：/);
assert.match(context, /\[已完成\] 检查 C 盘占用/);
assert.match(context, /\[进行中\] 检查 D 盘占用/);
assert.match(context, /\[待处理\] 清理缓存/);
assert.match(context, /\[已完成，可复用结果\] run_command du -sh \/c\/\*/);
assert.match(context, /C 盘占用 80G/);
assert.match(context, /\[已中断，结果可能未落盘/);
assert.match(context, /write_file/);
assert.match(context, /r1「调研磁盘」.*已完成/);
assert.match(context, /D 盘大文件列表/);
assert.match(context, /w1「执行清理」.*失败/);
assert.match(context, /中断前已输出给用户的内容/);
assert.match(context, /接下来检查 D 盘/);

// 只收集被中断回合：更早回合的计划/工具不进入续接上下文。
const older = makeItem({
  id: "old-tool",
  role: "tool",
  kind: "tool",
  title: "run_command",
  toolName: "run_command",
  text: "completed",
  detail: { args: { command: "echo old" }, result: "old-result" },
});
const scoped = buildResumeContext([user, older, makeItem({ id: "u2", role: "user", kind: "message", text: "新任务" }), partial], 2);
assert.equal(scoped.includes("old-result"), false);
assert.match(scoped, /接下来检查 D 盘/);

// 中断原因可由调用方传入，优先于错误卡文本。
const withReason = buildResumeContext(items, 0, "用户主动停止");
assert.match(withReason, /中断原因：用户主动停止/);

// 完全没产生进度时仍给出明确续接提示，避免空上下文。
assert.match(buildResumeContext([user], 0), /从原始任务开始继续执行/);

// 超长部分回答保留末尾中断点附近内容。
const longPartial = `${"前文".repeat(2000)}【中断处标记】`;
const longContext = buildResumeContext([user, makeItem({ id: "a2", role: "assistant", kind: "message", text: longPartial })], 0);
assert.match(longContext, /【中断处标记】/);
assert.equal(longContext.length <= 21000, true);

// 分派卡可提取续跑种子：保留 objective 与完成产出；缺 objective 时退回空数组由模型按上下文继续。
const seeds = resumeSubtasksFromItems(items, 0);
assert.equal(seeds.length, 2);
assert.equal(seeds[0].objective, "统计磁盘占用");
assert.equal(seeds[0].status, "completed");
assert.equal(seeds[0].output, "D 盘大文件列表");
assert.equal(seeds[1].status, "failed");
const noObjective = makeItem({
  id: "dispatch-2",
  role: "assistant",
  kind: "dispatch",
  text: "任务分派",
  subtasks: [
    { id: "a", title: "甲", role: "调研员", kind: "research", dependsOn: [], status: "completed" },
    { id: "b", title: "乙", role: "实现者", kind: "work", dependsOn: [], status: "pending" },
  ],
});
assert.deepEqual(resumeSubtasksFromItems([user, noObjective], 0), []);

assert.equal(typeof RESUME_CONTINUE_PROMPT, "string");
assert.match(RESUME_CONTINUE_PROMPT, /中断处继续/);

console.log("ok resume-context：计划/工具/子任务/部分回答汇总、回合范围隔离、截断与分派种子提取");
