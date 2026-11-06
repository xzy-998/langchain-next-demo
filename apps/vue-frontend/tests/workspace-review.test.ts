import { deepEqual, equal, match } from "node:assert/strict";
import { comparisonToMarkdown, fileAreas, filterWorkspaceFiles, diffLines } from "../src/lib/workspace-review.ts";

// 部分暂存必须出现在两个区域，空白状态不能被当作修改。
const partial = { path: "src/表 单.vue", indexStatus: "M", worktreeStatus: "M" };
const added = { path: "docs/new.md", indexStatus: "?", worktreeStatus: "?" };
const staged = { path: "src/a.ts", indexStatus: "A", worktreeStatus: " " };
deepEqual(fileAreas(partial), ["unstaged", "staged"]);
deepEqual(fileAreas(added), ["untracked"]);
deepEqual(fileAreas(staged), ["staged"]);
deepEqual(filterWorkspaceFiles([partial, added, staged], "staged", "SRC/"), [partial, staged]);
deepEqual(filterWorkspaceFiles([partial, added], "all", " 表 单 "), [partial]);

// 行号跟随真实 hunk，文件头和无换行提示不能消耗代码行号。
const lines = diffLines("--- a/a.ts\n+++ b/a.ts\n@@ -3,2 +3,3 @@\n old\n-removed\n+added  \n+\n\\ No newline at end of file\n", "unstaged");
equal(lines[0].kind, "meta"); equal(lines[1].kind, "meta");
deepEqual(lines[3], { text: " old", kind: "context", oldLine: 3, newLine: 3 });
deepEqual(lines[4], { text: "-removed", kind: "removed", oldLine: 4 });
deepEqual(lines[5], { text: "+added  ", kind: "added", newLine: 4 });
deepEqual(lines[6], { text: "+", kind: "added", newLine: 5 });
equal(lines[7].kind, "meta");
deepEqual(diffLines("first\n\nlast  \n", "untracked"), [
  { text: "first", kind: "added", newLine: 1 },
  { text: "", kind: "added", newLine: 2 },
  { text: "last  ", kind: "added", newLine: 3 },
]);
deepEqual(diffLines("", "untracked"), []);

// 对比报告必须携带两侧快照和共同祖先，路径换行按字面文本导出。
const report = comparisonToMarkdown({ baseBranch: "develop", baseRevision: "b".repeat(40), headRevision: "a".repeat(40), mergeBase: "c".repeat(40), ahead: 2, behind: 1, commitsTruncated: true, commits: [{ hash: "d".repeat(40), subject: "任务提交", author: "开发者", authoredAt: "2026-10-27T12:00:00+08:00" }], files: [{ path: "src/新 文件.ts", originalPath: "src/旧 文件.ts", status: "R" }, { path: "docs/含\n换行.txt", status: "A" }] }, "feature/task");
match(report, /feature\/task/); match(report, /develop/); match(report, /领先 2/); match(report, /落后 1/);
match(report, new RegExp("b".repeat(40))); match(report, new RegExp("a".repeat(40))); match(report, new RegExp("c".repeat(40)));
match(report, /任务提交/); match(report, /src\/旧 文件.ts/); match(report, /src\/新 文件.ts/);
equal(report.includes("docs/含\\n换行.txt"), true);
equal(report.includes("docs/含\n换行.txt"), false);
match(report, /最近 50 条/);
console.log("ok 文件审阅筛选、部分暂存区域、差异行号、空白与提交快照报告");
