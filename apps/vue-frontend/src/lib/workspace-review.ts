import type { WorkspaceComparison, WorkspaceDiffArea, WorkspaceFileChange } from "../../../../src/workspaces/workspace-types";

export type WorkspaceFileFilter = "all" | WorkspaceDiffArea;
// 行类型仅控制文本着色；行号只来自实际差异区块或新文件内容。
export type WorkspaceDiffLine = { text: string; kind: "added" | "removed" | "hunk" | "meta" | "context"; oldLine?: number; newLine?: number };

// 同一文件可同时存在工作树和索引变更，未跟踪文件单独预览。
export function fileAreas(file: WorkspaceFileChange): WorkspaceDiffArea[] {
  if (file.indexStatus === "?") return ["untracked"];
  const areas: WorkspaceDiffArea[] = [];
  if (file.worktreeStatus !== " ") areas.push("unstaged");
  if (file.indexStatus !== " ") areas.push("staged");
  return areas;
}

// 搜索只匹配接口提供的当前路径及原路径，状态筛选保留文件的实际顺序。
export function filterWorkspaceFiles(files: WorkspaceFileChange[], filter: WorkspaceFileFilter, query: string) {
  const search = query.trim().toLowerCase();
  return files.filter(file => (filter === "all" || fileAreas(file).includes(filter)) && (!search || file.path.toLowerCase().includes(search) || Boolean(file.originalPath?.toLowerCase().includes(search))));
}

// 按真实 hunk 递增新旧行号，保留代码空行和尾部空格，元信息不占用代码行号。
export function diffLines(content: string, area: WorkspaceDiffArea): WorkspaceDiffLine[] {
  if (!content) return [];
  const lines = content.split("\n");
  if (lines.at(-1) === "") lines.pop();
  let oldLine = 0;
  let newLine = 0;
  let inHunk = false;
  return lines.map((text, index) => {
    if (area === "untracked") return { text, kind: "added", newLine: index + 1 };
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(text);
    if (hunk) { oldLine = Number(hunk[1]); newLine = Number(hunk[2]); inHunk = true; return { text, kind: "hunk" }; }
    if (inHunk && text.startsWith("+")) return { text, kind: "added", newLine: newLine++ };
    if (inHunk && text.startsWith("-")) return { text, kind: "removed", oldLine: oldLine++ };
    if (inHunk && text.startsWith(" ")) return { text, kind: "context", oldLine: oldLine++, newLine: newLine++ };
    return { text, kind: "meta" };
  });
}

// 报告仅导出当前提交快照，路径和说明按字面文本写入代码块，保留特殊字符。
export function comparisonToMarkdown(comparison: WorkspaceComparison, branch: string) {
  const lines = ["# 分支对比报告", "", "## 比较范围", "", "```text", `任务分支：${JSON.stringify(branch)}`, `基线分支：${JSON.stringify(comparison.baseBranch)}`, `任务提交：${comparison.headRevision}`, `基线提交：${comparison.baseRevision}`, `共同祖先：${comparison.mergeBase}`, `领先 ${comparison.ahead} 个提交，落后 ${comparison.behind} 个提交`, "```", "", "## 提交记录", ""];
  if (comparison.commitsTruncated) lines.push("仅列出最近 50 条独有提交。", "");
  lines.push("```text", ...comparison.commits.map(commit => `${commit.hash} ${JSON.stringify(commit.subject)} · ${JSON.stringify(commit.author)} · ${commit.authoredAt}`), "```", "", `## 变化文件（${comparison.files.length}）`, "", "```text");
  for (const file of comparison.files) lines.push(`${file.status} ${file.originalPath ? `${JSON.stringify(file.originalPath)} → ` : ""}${JSON.stringify(file.path)}`);
  lines.push("```", "");
  return lines.join("\n");
}
