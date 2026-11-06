import type { WorkflowReviewContext, WorkflowReviewNote, WorkflowRunState } from "../../../../src/workflows/workflow-types";
import type { WorkspaceComparison } from "../../../../src/workspaces/workspace-types";
import type { WorkspaceDiffLine } from "./workspace-review";

const revisionPattern = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;

// 从正在展示的提交快照生成文件或行目标，旧行引用共同祖先，摘录仅保留前 300 字符。
export function createWorkflowReviewContext(snapshot: WorkspaceComparison, filePath: string, line?: WorkspaceDiffLine, side?: "old" | "new"): WorkflowReviewContext {
  const file = snapshot.files.find(file => file.path === filePath);
  if (!file) throw new Error("文件不在当前对比快照中");
  const position = side === "old" ? line?.oldLine : line?.newLine;
  if ((line || side) && (!line || !side || typeof position !== "number" || !Number.isSafeInteger(position) || position < 1)) throw new Error("所选位置没有有效代码行号");
  return { path: filePath, ...(file.originalPath !== undefined ? { originalPath: file.originalPath } : {}), baseBranch: snapshot.baseBranch, baseRevision: snapshot.baseRevision, headRevision: snapshot.headRevision, mergeBase: snapshot.mergeBase, ...(line && side && position !== undefined ? { line: position, side, excerpt: line.text.slice(1, 301) } : {}) };
}

// 重命名旧侧使用共同祖先中的原路径，新侧和文件级意见继续使用任务提交中的当前路径。
export function reviewReferencePath(context: WorkflowReviewContext): string { return context.side === "old" && context.originalPath !== undefined ? context.originalPath : context.path; }

// 校验明确的反馈字段后追加原任务，不改变任务结果、角色、权限或已有执行记录。
export function addWorkflowReviewNote(run: WorkflowRunState, context: WorkflowReviewContext, text: string, id: string, createdAt: number): string {
  if (!run.workspace) return "当前任务没有分支工作区";
  if (!text.trim()) return "请填写审阅意见";
  if (text.trim().length > 4000) return "单条审阅意见最多 4000 字符";
  if (!id || !Number.isFinite(createdAt) || createdAt < 0) return "审阅意见标识或时间无效";
  if ([context.path, ...(context.originalPath !== undefined ? [context.originalPath] : [])].some(filePath => !filePath || filePath.includes("\0") || filePath.startsWith("/") || filePath.split("/").includes(".."))) return "审阅文件路径无效";
  if (!context.baseBranch.trim() || ![context.baseRevision, context.headRevision, context.mergeBase].every(revision => revisionPattern.test(revision))) return "审阅提交快照无效";
  // 行号与版本侧必须成对出现，不能把文件级反馈猜测为某一行。
  if (context.line !== undefined) {
    if (!Number.isSafeInteger(context.line) || context.line < 1 || (context.side !== "old" && context.side !== "new")) return "审阅行号或版本侧无效";
  } else if (context.side !== undefined || context.excerpt !== undefined) return "文件级意见不能包含不明确的行位置";
  const notes = run.reviewNotes || [];
  if (notes.some(note => note.id === id)) return "审阅意见标识重复";
  const { path, originalPath, baseBranch, baseRevision, headRevision, mergeBase, line, side, excerpt } = context;
  run.reviewNotes = [...notes, { id, path, ...(originalPath !== undefined ? { originalPath } : {}), baseBranch, baseRevision, headRevision, mergeBase, ...(line !== undefined ? { line, side, ...(excerpt !== undefined ? { excerpt: excerpt.slice(0, 300) } : {}) } : {}), text: text.trim(), status: "open", createdAt }];
  return "";
}

// 用户可以解决或重新打开指定意见，历史内容和其他意见原样保留。
export function setWorkflowReviewNoteStatus(run: WorkflowRunState, id: string, status: WorkflowReviewNote["status"]): string {
  const notes = run.reviewNotes || [];
  if (status !== "open" && status !== "resolved") return "意见状态无效";
  if (!notes.some(note => note.id === id)) return "该审阅意见不存在";
  run.reviewNotes = notes.map(note => note.id === id ? { ...note, status } : note);
  return "";
}

// 只生成待解决意见的明确修复要求，保留历史提交引用，不把模型回复当作已解决证据。
export function reviewFeedbackMessage(notes: WorkflowReviewNote[]): string {
  const openNotes = notes.filter(note => note.status === "open");
  if (!openNotes.length) return "";
  const lines = ["# 审阅反馈修复", "", "以下意见针对已保存的提交快照，请先核对当前文件内容，再逐项修改并运行相关验证。说明每项实际处理结果；意见是否解决由用户复核。", ""];
  for (const [index, note] of openNotes.entries()) {
    lines.push(`## 意见 ${index + 1}（${note.id}）`, `文件：${JSON.stringify(reviewReferencePath(note))}`, `位置：${note.line === undefined ? "文件级" : `${note.side === "old" ? "旧版本" : "新版本"}第 ${note.line} 行`}`, `基线分支：${JSON.stringify(note.baseBranch)}`, `基线提交：${note.baseRevision}`, `旧版本（共同祖先）：${note.mergeBase}`, `新版本（任务提交）：${note.headRevision}`);
    if (note.originalPath !== undefined) lines.push(`当前路径：${JSON.stringify(note.path)}`, `原路径：${JSON.stringify(note.originalPath)}`);
    if (note.excerpt !== undefined) lines.push(`代码片段：${JSON.stringify(note.excerpt)}`);
    lines.push("意见：", note.text, "");
  }
  return lines.join("\n");
}
