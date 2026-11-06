<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { WorkflowReviewContext } from "../../../../../../src/workflows/workflow-types";
import type { BranchWorkspaceTarget, RepositoryBranches, WorkspaceComparison, WorkspaceComparisonDiff } from "../../../../../../src/workspaces/workspace-types";
import { comparisonToMarkdown, diffLines, type WorkspaceDiffLine } from "../../../lib/workspace-review";
import { createWorkflowReviewContext } from "../../../lib/workflow-review";
import { downloadBlob, safeFileName } from "../../../lib/workbench-helpers";
import { requestWorkspace } from "./workspace-api";

const props = defineProps<{ runId: string; workspace: BranchWorkspaceTarget }>();
const emit = defineEmits<{ review: [runId: string, context: WorkflowReviewContext] }>();
const branches = ref<RepositoryBranches["branches"]>([]);
const baseBranch = ref("");
const comparison = ref<WorkspaceComparison | null>(null);
const selectedPath = ref("");
const query = ref("");
const statusFilter = ref("all");
const detail = ref<WorkspaceComparisonDiff | null>(null);
const loadingBranches = ref(false);
const comparing = ref(false);
const reading = ref(false);
const error = ref("");
const detailError = ref("");
let branchesController: AbortController | undefined;
let comparisonController: AbortController | undefined;
let fileController: AbortController | undefined;
// 状态来自提交树，分别表示新增、修改、删除、重命名、复制和类型变化。
const statusLabels: Record<string, string> = { A: "新增", M: "修改", D: "删除", R: "重命名", C: "复制", T: "类型变化" };
const filters = [{ value: "all", label: "全部" }, { value: "A", label: "新增" }, { value: "M", label: "修改" }, { value: "D", label: "删除" }, { value: "R", label: "重命名" }];

// 当前列表在本地筛选，不重复查询相同提交快照。
const visibleFiles = computed(() => {
  const search = query.value.trim().toLowerCase();
  return (comparison.value?.files || []).filter(file => (statusFilter.value === "all" || file.status === statusFilter.value) && (!search || file.path.toLowerCase().includes(search) || Boolean(file.originalPath?.toLowerCase().includes(search))));
});
// 选中项始终来自当前快照，旧任务文件不会带入新任务。
const selectedFile = computed(() => comparison.value?.files.find(file => file.path === selectedPath.value));
// 提交差异沿用现有 hunk 行号与纯文本着色规则。
const lines = computed(() => detail.value ? diffLines(detail.value.content, "unstaged") : []);

// 更换基线或目标时取消所有旧比较，清除旧快照和错误，不自动猜测新基线。
function clearComparison() {
  comparisonController?.abort(); fileController?.abort();
  comparison.value = null; selectedPath.value = ""; detail.value = null;
  query.value = ""; statusFilter.value = "all"; error.value = ""; detailError.value = ""; comparing.value = false; reading.value = false;
}

// 进入此页或用户刷新时才读取本地分支，当前任务分支不作为自身比较选项。
async function loadBranches() {
  branchesController?.abort();
  const current = new AbortController(); branchesController = current; loadingBranches.value = true; error.value = "";
  try {
    const result = await requestWorkspace<RepositoryBranches>(`branches?repositoryPath=${encodeURIComponent(props.workspace.repositoryPath)}`, undefined, current.signal);
    if (current.signal.aborted || branchesController !== current) return;
    branches.value = result.branches.filter(branch => branch.name !== props.workspace.branch);
    if (baseBranch.value && !branches.value.some(branch => branch.name === baseBranch.value)) baseBranch.value = "";
  } catch (failure) { if (!current.signal.aborted) { branches.value = []; baseBranch.value = ""; error.value = failure instanceof Error ? failure.message : "读取本地分支失败"; } }
  finally { if (branchesController === current) loadingBranches.value = false; }
}

// 显式点击后固定两侧快照，列表、计数和提交记录只使用这一次请求结果。
async function loadComparison() {
  if (!baseBranch.value || loadingBranches.value || comparing.value) return;
  clearComparison();
  const current = new AbortController(); comparisonController = current; comparing.value = true;
  try {
    const result = await requestWorkspace<WorkspaceComparison>("compare", { ...props.workspace, baseBranch: baseBranch.value }, current.signal);
    if (!current.signal.aborted && comparisonController === current) comparison.value = result;
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取分支对比失败"; }
  finally { if (comparisonController === current) comparing.value = false; }
}

// 文件请求携带当前摘要的完整哈希，任何一侧分支前进后由服务端要求刷新。
async function loadFile() {
  fileController?.abort(); detail.value = null; detailError.value = ""; reading.value = false;
  const snapshot = comparison.value; const filePath = selectedPath.value;
  if (!snapshot || !filePath) return;
  const current = new AbortController(); fileController = current; reading.value = true;
  try {
    const result = await requestWorkspace<WorkspaceComparisonDiff>("compare-file", { ...props.workspace, baseBranch: snapshot.baseBranch, baseRevision: snapshot.baseRevision, headRevision: snapshot.headRevision, path: filePath }, current.signal);
    if (!current.signal.aborted && fileController === current && comparison.value === snapshot) detail.value = result;
  } catch (failure) { if (!current.signal.aborted) detailError.value = failure instanceof Error ? failure.message : "读取提交文件差异失败"; }
  finally { if (fileController === current) reading.value = false; }
}

// 文件计数始终基于完整快照，搜索不会改变状态总数。
function fileCount(status: string) { return status === "all" ? comparison.value?.files.length || 0 : comparison.value?.files.filter(file => file.status === status).length || 0; }
// 仅格式化 Git 明确返回的作者时间，不从提交说明猜测日期。
function commitTime(value: string) { return new Date(value).toLocaleString("zh-CN"); }
// 报告由用户点击后下载，不自动写入任务仓库或创建提交。
function exportReport() {
  if (comparison.value) downloadBlob(`${safeFileName(props.workspace.branch)}-分支对比.md`, comparisonToMarkdown(comparison.value, props.workspace.branch), "text/markdown;charset=utf-8");
}

// 用户选中文件或明确新旧行后，将当前提交快照交给任务反馈页，避免引用正在切换的旧差异。
function requestReview(line?: WorkspaceDiffLine, side?: "old" | "new") {
  if (!comparison.value || !selectedFile.value) return;
  if (line && (reading.value || !detail.value || detail.value.path !== selectedPath.value)) return;
  try { emit("review", props.runId, createWorkflowReviewContext(comparison.value, selectedFile.value.path, line, side)); }
  catch (failure) { detailError.value = failure instanceof Error ? failure.message : "无法引用当前审阅位置"; }
}

// 搜索和筛选后仅在原选择不可见时选择第一个结果。
watch(visibleFiles, files => { if (!files.some(file => file.path === selectedPath.value)) selectedPath.value = files[0]?.path || ""; });
// 路径或快照变化统一触发一次详情读取。
watch([selectedPath, comparison], () => { void loadFile(); });
// 基线变化同步撤销旧比较，确保列表读取失败后设置的错误不会被排队清理覆盖。
watch(baseBranch, () => clearComparison(), { flush: "sync" });
// 目标变化时同时撤销分支列表，避免不同任务共享旧仓库分支选项。
watch(() => JSON.stringify([props.runId, props.workspace.repositoryPath, props.workspace.branch, props.workspace.cwd]), () => {
  branchesController?.abort(); clearComparison(); branches.value = []; baseBranch.value = "";
  void loadBranches();
}, { immediate: true });
// 离开对比页释放全部请求，延迟响应不能回填卸载后的组件。
onBeforeUnmount(() => { branchesController?.abort(); comparisonController?.abort(); fileController?.abort(); });
</script>

<template>
  <section class="workspace-comparison" aria-label="任务分支对比">
    <!-- 用户明确选择本地基线，按需读取已提交成果 -->
    <form class="comparison-form" @submit.prevent="loadComparison"><label>基线分支<el-select v-model="baseBranch" aria-label="对比基线分支" filterable placeholder="选择本地基线分支" :disabled="loadingBranches"><el-option v-for="branch in branches" :key="branch.name" :value="branch.name" :label="branch.name" /></el-select></label><div class="comparison-actions"><button type="submit" class="rail-new" :disabled="!baseBranch || loadingBranches || comparing">{{ comparing ? '正在对比…' : comparison ? '刷新对比' : '开始对比' }}</button><button type="button" class="chip" :disabled="loadingBranches" @click="loadBranches">{{ loadingBranches ? '读取分支…' : '重新读取分支' }}</button><button type="button" class="chip" :disabled="!comparison || comparing" @click="exportReport">导出报告</button></div></form>
    <p class="comparison-hint">展示任务分支从共同祖先起的已提交改动；未提交内容可到“变更”查看。</p>
    <p v-if="!loadingBranches && !branches.length && !error" class="comparison-hint">当前仓库没有其他本地分支可比较。</p>
    <p v-if="error" role="alert" class="comparison-error">{{ error }}</p>
    <template v-if="comparison">
      <!-- 快照信息与两侧独有提交，分支更新后须主动刷新 -->
      <div class="comparison-summary"><strong>领先 {{ comparison.ahead }} 个提交</strong><span>落后 {{ comparison.behind }} 个提交</span><span>变化文件 {{ comparison.files.length }}</span><small>{{ comparison.baseBranch }} @ {{ comparison.baseRevision.slice(0, 8) }} → {{ workspace.branch }} @ {{ comparison.headRevision.slice(0, 8) }} · 共同祖先 {{ comparison.mergeBase.slice(0, 8) }}</small></div>
      <details class="comparison-commits"><summary>本分支独有提交（{{ comparison.ahead }}）</summary><p v-if="comparison.commitsTruncated" class="comparison-hint">仅展示最近 50 条提交，完整数量见上方。</p><p v-if="!comparison.commits.length" class="comparison-hint">本分支没有基线之外的独有提交。</p><ol><li v-for="commit in comparison.commits" :key="commit.hash"><code :title="commit.hash">{{ commit.hash.slice(0, 8) }}</code><strong>{{ commit.subject }}</strong><small>{{ commit.author }} · <time :datetime="commit.authoredAt">{{ commitTime(commit.authoredAt) }}</time></small></li></ol></details>
      <!-- 提交文件搜索、状态筛选及单文件纯文本差异 -->
      <nav class="comparison-filters" aria-label="提交文件状态筛选"><button v-for="filter in filters" :key="filter.value" type="button" :class="{ active: statusFilter === filter.value }" :aria-pressed="statusFilter === filter.value" @click="statusFilter = filter.value">{{ filter.label }} {{ fileCount(filter.value) }}</button></nav>
      <el-input v-model="query" aria-label="搜索已提交文件" placeholder="搜索已提交文件路径" clearable />
      <p v-if="!comparison.files.length" class="comparison-hint">相对共同祖先没有已提交的文件差异。</p><p v-else-if="!visibleFiles.length" class="comparison-hint">没有匹配的文件，请调整搜索或状态筛选。</p>
      <div v-if="visibleFiles.length" class="comparison-layout">
        <nav class="comparison-files" aria-label="已提交文件列表"><button v-for="file in visibleFiles" :key="file.path" type="button" :class="{ selected: file.path === selectedPath }" :aria-current="file.path === selectedPath ? 'true' : undefined" @click="selectedPath = file.path"><span>{{ file.path }}</span><small>{{ statusLabels[file.status] }}</small><small v-if="file.originalPath">原路径：{{ file.originalPath }}</small></button></nav>
        <section v-if="selectedFile" class="comparison-detail" aria-label="已提交文件详情">
          <header><strong>{{ selectedFile.path }}</strong><small>{{ statusLabels[selectedFile.status] }}</small><button type="button" class="chip review-file-button" @click="requestReview()">添加文件反馈</button></header>
          <p v-if="reading" class="comparison-hint" role="status">正在读取提交差异…</p><p v-if="detailError" role="alert" class="comparison-error">{{ detailError }}</p>
          <template v-if="detail"><p v-if="detail.binary" class="comparison-hint">二进制文件不提供文本预览。</p><p v-if="detail.truncated" class="comparison-hint">差异较大，仅展示前 256 KiB。</p><p v-if="!detail.binary && !detail.content" class="comparison-hint">此文件没有文本差异。</p><p v-if="!detail.binary && lines.length" class="comparison-hint">点击新旧行号添加该位置的审阅意见。</p>
            <!-- 行号按钮携带明确版本侧，代码仍按纯文本展示 -->
            <pre v-if="!detail.binary && lines.length" class="comparison-diff" aria-label="已提交文件差异"><span v-for="(line, index) in lines" :key="index" class="comparison-line" :class="line.kind"><button v-if="line.oldLine !== undefined" type="button" class="line-number review-line" :aria-label="`对旧版本第 ${line.oldLine} 行添加意见`" @click="requestReview(line, 'old')">{{ line.oldLine }}</button><span v-else class="line-number" aria-hidden="true"></span><button v-if="line.newLine !== undefined" type="button" class="line-number review-line" :aria-label="`对新版本第 ${line.newLine} 行添加意见`" @click="requestReview(line, 'new')">{{ line.newLine }}</button><span v-else class="line-number" aria-hidden="true"></span><code>{{ line.text }}</code></span></pre>
          </template>
        </section>
      </div>
    </template>
  </section>
</template>

<style scoped>
.workspace-comparison { min-width: 0; } .comparison-form label { display: block; font-size: 13px; margin-bottom: 12px; } .comparison-form :deep(.el-select) { display: block; width: 100%; margin-top: 7px; } .comparison-actions { display: flex; flex-wrap: wrap; } .comparison-actions button { margin: 0 8px 6px 0; } .comparison-hint, .comparison-error { margin: 12px 0; font-size: 12px; line-height: 1.7; } .comparison-hint { color: var(--muted); } .comparison-error { color: #cb5656; } button:disabled { opacity: .5; cursor: default; }
.comparison-summary { padding: 14px; margin: 16px 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); font-size: 13px; } .comparison-summary > strong, .comparison-summary > span { display: inline-block; margin: 0 14px 6px 0; } .comparison-summary > small { display: block; color: var(--muted); font-size: 11px; overflow-wrap: anywhere; line-height: 1.7; }
.comparison-commits { margin: 16px 0; } .comparison-commits summary { cursor: pointer; font-size: 13px; } .comparison-commits ol { padding: 0; list-style: none; max-height: 300px; overflow-y: auto; } .comparison-commits li { padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 12px; } .comparison-commits code { margin-right: 10px; color: var(--muted); } .comparison-commits strong { font-weight: 500; overflow-wrap: anywhere; } .comparison-commits li > small { display: block; margin-top: 5px; font-size: 11px; color: var(--muted); }
.comparison-filters { display: flex; flex-wrap: wrap; margin-bottom: 10px; } .comparison-filters button { margin: 0 4px 4px 0; padding: 7px 10px; border: 0; border-radius: 6px; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; } .comparison-filters button.active { background: var(--surface-2); color: var(--ink); }
.comparison-layout { display: grid; grid-template-columns: minmax(160px, 28%) minmax(0, 1fr); margin-top: 14px; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; } .comparison-files { max-height: 620px; min-width: 0; overflow: auto; border-right: 1px solid var(--line); background: var(--surface-2); } .comparison-files button { display: block; width: 100%; padding: 12px; border: 0; border-bottom: 1px solid var(--line); text-align: left; background: transparent; color: var(--ink); cursor: pointer; } .comparison-files button.selected { background: var(--surface); box-shadow: inset 3px 0 var(--ink); } .comparison-files button > span { display: block; font: 12px/1.7 monospace; overflow-wrap: anywhere; } .comparison-files small { display: block; margin-top: 4px; color: var(--muted); font-size: 10px; overflow-wrap: anywhere; }
.comparison-detail { min-width: 0; } .comparison-detail header { padding: 12px; border-bottom: 1px solid var(--line); font-size: 12px; } .comparison-detail header strong { display: block; font-family: monospace; overflow-wrap: anywhere; } .comparison-detail header small { display: block; margin-top: 5px; color: var(--muted); } .comparison-detail > p { margin: 12px; } .comparison-diff { margin: 0; padding: 8px 0; max-height: 560px; overflow: auto; font: 12px/1.7 monospace; tab-size: 2; } .comparison-line { display: flex; width: max-content; min-width: 100%; min-height: 1.7em; } .line-number { flex: 0 0 38px; box-sizing: border-box; padding-right: 8px; color: var(--muted); text-align: right; user-select: none; font-variant-numeric: tabular-nums; } .comparison-line code { padding: 0 12px; white-space: pre; font: inherit; } .comparison-line.added { background: rgba(46,160,67,.12); } .comparison-line.removed { background: rgba(248,81,73,.12); } .comparison-line.hunk { color: #658cae; background: rgba(56,139,253,.08); } .comparison-line.meta { color: var(--muted); }
@media (max-width: 1100px) { .comparison-layout { grid-template-columns: minmax(0, 1fr); } .comparison-files { max-height: 240px; border-right: 0; border-bottom: 1px solid var(--line); } }
.review-file-button { margin-top: 10px; } .review-line { border: 0; background: transparent; font: inherit; line-height: inherit; cursor: pointer; } .review-line:hover { color: var(--accent); background: var(--surface-2); } .review-line:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
</style>
