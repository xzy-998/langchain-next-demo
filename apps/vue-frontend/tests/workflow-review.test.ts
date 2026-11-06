import { deepEqual, equal, match, throws } from "node:assert/strict";
import { createChatCache, type ChatCacheSnapshot } from "../src/lib/chat-cache.ts";
import { addWorkflowReviewNote, createWorkflowReviewContext, reviewFeedbackMessage, reviewReferencePath, setWorkflowReviewNoteStatus } from "../src/lib/workflow-review.ts";
import type { WorkflowRunState } from "../../../src/workflows/workflow-types.ts";
import type { WorkspaceComparison } from "../../../src/workspaces/workspace-types.ts";
import type { Thread } from "../src/lib/chat-types.ts";

const snapshot: WorkspaceComparison = { baseBranch: "main", baseRevision: "b".repeat(40), headRevision: "a".repeat(40), mergeBase: "c".repeat(40), ahead: 1, behind: 1, commits: [], commitsTruncated: false, files: [{ path: "src/文件.ts", status: "M" }] };
const context = createWorkflowReviewContext(snapshot, "src/文件.ts");
deepEqual(context, { path: "src/文件.ts", baseBranch: "main", baseRevision: "b".repeat(40), headRevision: "a".repeat(40), mergeBase: "c".repeat(40) });
const oldLine = createWorkflowReviewContext(snapshot, "src/文件.ts", { text: "-旧代码", kind: "removed", oldLine: 7 }, "old");
equal(oldLine.side, "old"); equal(oldLine.line, 7); equal(oldLine.excerpt, "旧代码"); equal(oldLine.mergeBase, "c".repeat(40));
const newLine = createWorkflowReviewContext(snapshot, "src/文件.ts", { text: "+新代码", kind: "added", newLine: 12 }, "new");
equal(newLine.line, 12); equal(newLine.side, "new"); equal(newLine.excerpt, "新代码");
equal(createWorkflowReviewContext(snapshot, "src/文件.ts", { text: `+${"x".repeat(500)}`, kind: "added", newLine: 1 }, "new").excerpt?.length, 300);
throws(() => createWorkflowReviewContext(snapshot, "missing.txt"), /文件/);
throws(() => createWorkflowReviewContext(snapshot, "src/文件.ts", { text: "-old", kind: "removed", oldLine: 2 }, "new"), /行/);
// 重命名的旧行存在于原路径，必须保留原路径而非只记录重命名后的文件名。
const renamedOld = createWorkflowReviewContext({ ...snapshot, files: [{ path: "src/new.ts", originalPath: "src/old.ts", status: "R" }] }, "src/new.ts", { text: "-旧路径代码", kind: "removed", oldLine: 7 }, "old");
equal(renamedOld.originalPath, "src/old.ts");
equal(reviewReferencePath(renamedOld), "src/old.ts");
equal(reviewReferencePath({ ...renamedOld, side: "new" }), "src/new.ts");

// 旧任务只在首次保存意见时增加字段，原任务状态与执行记录不能被意见操作改变。
const run: WorkflowRunState = { templateName: "协作", mode: "coordinated", status: "completed", repairRound: 0, maxRepairRounds: 2, roles: [], models: [], steps: [], attempts: [], workspace: { repositoryPath: "D:/example", branch: "feature/task", cwd: "D:/example-task" } };
equal(addWorkflowReviewNote(run, context, "   ", "empty", 1).length > 0, true);
equal(run.reviewNotes, undefined);
equal(addWorkflowReviewNote(run, { ...context, headRevision: "invalid" }, "错误快照", "invalid", 1).length > 0, true);
equal(addWorkflowReviewNote(run, { ...context, line: 0, side: "new" }, "错误行号", "invalid-line", 1).length > 0, true);
equal(addWorkflowReviewNote(run, context, "x".repeat(4001), "too-long", 1).length > 0, true);
equal(addWorkflowReviewNote(run, oldLine, "  请保留旧逻辑的校验。  ", "note-old", 2), "");
equal(addWorkflowReviewNote(run, newLine, "<script>不要作为 HTML 执行</script>，这里应补充空值处理。", "note-new", 3), "");
equal(run.reviewNotes?.[0].text, "请保留旧逻辑的校验。");
equal(run.reviewNotes?.[0].status, "open"); equal(run.reviewNotes?.[0].createdAt, 2);
equal(addWorkflowReviewNote(run, context, "重复标识", "note-old", 4).length > 0, true);
equal(run.reviewNotes?.length, 2);
equal(setWorkflowReviewNoteStatus(run, "missing", "resolved").length > 0, true);
equal(setWorkflowReviewNoteStatus(run, "note-old", "resolved"), "");
equal(run.status, "completed"); equal(run.attempts.length, 0);
let feedback = reviewFeedbackMessage(run.reviewNotes || []);
equal(feedback.includes("请保留旧逻辑的校验"), false); match(feedback, /空值处理/); match(feedback, /新版本第 12 行/); match(feedback, /先核对当前/);
match(feedback, new RegExp("c".repeat(40))); match(feedback, new RegExp("a".repeat(40))); match(feedback, new RegExp("b".repeat(40)));
equal(setWorkflowReviewNoteStatus(run, "note-old", "open"), "");
feedback = reviewFeedbackMessage(run.reviewNotes || []); match(feedback, /旧版本第 7 行/); match(feedback, /note-old/); match(feedback, /旧代码/);
equal(setWorkflowReviewNoteStatus(run, "note-old", "resolved"), ""); equal(setWorkflowReviewNoteStatus(run, "note-new", "resolved"), "");
equal(reviewFeedbackMessage(run.reviewNotes || []), "");
equal(addWorkflowReviewNote(run, renamedOld, "重命名旧行意见", "note-renamed", 5), "");
feedback = reviewFeedbackMessage(run.reviewNotes || []); match(feedback, /文件："src\/old.ts"/); match(feedback, /当前路径："src\/new.ts"/);
equal(addWorkflowReviewNote({ ...run, workspace: undefined }, context, "没有工作区", "no-workspace", 1).length > 0, true);

// 使用实际缓存合并与 JSON 写入流程模拟关闭重开，意见只恢复到原任务。
const first: Thread = { id: "first", title: "原任务", goal: "修改代码", mode: "agent", createdAt: 1, updatedAt: 1, archived: false, pinned: false, items: [], queued: [], compactedSummary: "", workflow: run };
const second: Thread = { ...first, id: "second", title: "其他任务", workflow: { ...run, reviewNotes: undefined } };
let stored: ChatCacheSnapshot | null = null;
const diskThreads = new Map<string, Thread>();
const diskValues: Record<string, unknown> = {};
const cache = createChatCache({
  // 本用例只读本轮内存快照，不接触浏览器或桌面用户数据。
  async read() { return stored; },
  // 模拟真实 JSON 落盘，确认嵌套意见不会依赖原对象引用。
  async write(changes) {
    for (const id of changes.deletedThreadIds) diskThreads.delete(id);
    for (const thread of changes.threads) diskThreads.set(thread.id, thread);
    Object.assign(diskValues, changes.values);
    stored = JSON.parse(JSON.stringify({ threads: [...diskThreads.values()], values: diskValues }));
  },
});
await cache.initialize(() => ({ threads: [first, second], values: {} }));
equal(setWorkflowReviewNoteStatus(run, "note-new", "open"), "");
cache.saveThreads([first, second], "first"); await cache.flush();
const restored = createChatCache({ async read() { return stored; }, async write() { throw new Error("已有缓存不能被重写"); } });
await restored.initialize(() => { throw new Error("已有缓存不能重新迁移"); });
deepEqual(restored.readThreads().find(thread => thread.id === "first")?.workflow?.reviewNotes, run.reviewNotes);
equal(restored.readThreads().find(thread => thread.id === "second")?.workflow?.reviewNotes, undefined);
console.log("ok 审阅上下文、新旧行引用、意见校验、解决/重开、修复反馈及任务缓存隔离");
