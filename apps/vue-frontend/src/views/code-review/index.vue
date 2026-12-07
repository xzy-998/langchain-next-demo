<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import type { WorkspaceComparison, WorkspaceComparisonDiff, WorkspaceDiffArea, WorkspaceFileChange, WorkspaceFileDiff } from "../../../../../src/workspaces/workspace-types";
import { diffLines, fileAreas, filterWorkspaceFiles, type WorkspaceFileFilter } from "../../lib/workspace-review";

type RepositoryReview = { cwd: string; branch: string; branches: string[]; files: WorkspaceFileChange[] };
type ReviewFile = { path: string; originalPath?: string; status: string };
const route = useRoute();
const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
const directoryDraft = ref(typeof route.query.cwd === "string" ? route.query.cwd : "");
const repository = ref<RepositoryReview | null>(null);
// changes 为未提交文件，compare 为共同祖先到当前提交的分支差异。
const mode = ref<"changes" | "compare">("changes");
const baseBranch = ref("");
const comparison = ref<WorkspaceComparison | null>(null);
const filter = ref<WorkspaceFileFilter>("all");
const comparisonFilter = ref("all");
const query = ref("");
const selectedPath = ref("");
const area = ref<WorkspaceDiffArea>("unstaged");
const detail = ref<WorkspaceFileDiff | WorkspaceComparisonDiff | null>(null);
const loading = ref(false);
const comparing = ref(false);
const reading = ref(false);
const error = ref("");
const detailError = ref("");
let inspectController: AbortController | undefined;
let comparisonController: AbortController | undefined;
let detailController: AbortController | undefined;
const areaLabels: Record<WorkspaceDiffArea, string> = { staged: "已暂存", unstaged: "未暂存", untracked: "未跟踪" };
// Git 状态只映射明确返回的状态码，未匹配的状态说明不展示。
const statusLabels: Record<string, string> = { M: "修改", A: "新增", D: "删除", R: "重命名", C: "复制", U: "冲突", T: "类型变化", "?": "未跟踪" };
const filters: Array<{ value: WorkspaceFileFilter; label: string }> = [{ value: "all", label: "全部" }, { value: "staged", label: "已暂存" }, { value: "unstaged", label: "未暂存" }, { value: "untracked", label: "未跟踪" }];
const comparisonFilters = [{ value: "all", label: "全部状态" }, { value: "M", label: "修改" }, { value: "A", label: "新增" }, { value: "D", label: "删除" }, { value: "R", label: "重命名" }, { value: "C", label: "复制" }, { value: "T", label: "类型变化" }];

// 搜索和筛选只使用当前响应，部分暂存文件可同时出现在两个区域。
const visibleFiles = computed<ReviewFile[]>(() => {
  if (mode.value === "changes") return filterWorkspaceFiles(repository.value?.files || [], filter.value, query.value).map(file => ({ path: file.path, originalPath: file.originalPath, status: fileAreas(file).map(value => areaLabels[value]).join(" · ") }));
  const search = query.value.trim().toLowerCase();
  return (comparison.value?.files || []).filter(file => (comparisonFilter.value === "all" || file.status === comparisonFilter.value) && (!search || file.path.toLowerCase().includes(search) || Boolean(file.originalPath?.toLowerCase().includes(search)))).map(file => ({ path: file.path, originalPath: file.originalPath, status: statusLabels[file.status] }));
});
// 当前文件必须仍位于可见列表，列表刷新后不保留失效的代码内容。
const selectedFile = computed(() => visibleFiles.value.find(file => file.path === selectedPath.value));
// 区域来自文件实际状态，部分暂存文件明确提供两个版本。
const areas = computed(() => {
  const file = repository.value?.files.find(item => item.path === selectedPath.value);
  return mode.value === "changes" && file ? fileAreas(file) : [];
});
// 差异按纯文本解析新旧行号；未跟踪文件的每行直接作为新增内容。
const lines = computed(() => detail.value ? diffLines(detail.value.content, mode.value === "changes" ? area.value : "unstaged") : []);

// 所有读取使用同一明确接口格式，取消信号传到后端，不解析候选错误字段。
async function requestReview<T>(endpoint: string, body: unknown, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${apiBaseUrl}/api/code-review/${endpoint}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "读取代码对比失败");
  return data as T;
}

// 切换目录、模式或文件时取消旧明细，旧响应不能覆盖当前代码内容。
function clearDetail() {
  detailController?.abort(); detailController = undefined;
  detail.value = null; detailError.value = ""; reading.value = false;
}

// 取消当前读取并释放请求；主动取消时给出可见状态。
function cancelReads(showMessage = false) {
  inspectController?.abort(); comparisonController?.abort();
  inspectController = undefined; comparisonController = undefined;
  loading.value = false; comparing.value = false; clearDetail();
  if (showMessage) error.value = "读取已取消，可重新查看或刷新。";
}

// 只有用户点击查看或刷新才读取目录，query.cwd 和输入变化不发起请求。
async function inspectRepository() {
  if (!directoryDraft.value.trim()) { error.value = "请输入已有 Git 仓库或工作目录的绝对路径"; return; }
  cancelReads(); repository.value = null; comparison.value = null; selectedPath.value = ""; error.value = "";
  const current = new AbortController(); inspectController = current; loading.value = true;
  try {
    const result = await requestReview<RepositoryReview>("inspect", { cwd: directoryDraft.value }, current.signal);
    if (current.signal.aborted || inspectController !== current) return;
    repository.value = result;
    if (!result.branches.includes(baseBranch.value)) baseBranch.value = "";
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取仓库失败"; }
  finally { if (inspectController === current) { loading.value = false; inspectController = undefined; } }
}

// 分支比较必须先明确选择基线，每次刷新都会清空旧快照和旧明细。
async function compareBranches() {
  if (!repository.value || !baseBranch.value) return;
  comparisonController?.abort(); clearDetail(); comparison.value = null; selectedPath.value = ""; error.value = "";
  const current = new AbortController(); comparisonController = current; comparing.value = true;
  try {
    const result = await requestReview<WorkspaceComparison>("compare", { cwd: repository.value.cwd, baseBranch: baseBranch.value }, current.signal);
    if (!current.signal.aborted && comparisonController === current) comparison.value = result;
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取分支对比失败"; }
  finally { if (comparisonController === current) { comparing.value = false; comparisonController = undefined; } }
}

// 单文件请求始终携带实际目录，提交比较还携带摘要固定的两个提交哈希。
async function loadDiff() {
  clearDetail();
  if (!repository.value || !selectedFile.value) return;
  const current = new AbortController(); detailController = current; reading.value = true;
  try {
    let result: WorkspaceFileDiff | WorkspaceComparisonDiff;
    if (mode.value === "changes") {
      if (!areas.value.includes(area.value)) return;
      result = await requestReview<WorkspaceFileDiff>("file-diff", { cwd: repository.value.cwd, path: selectedPath.value, area: area.value }, current.signal);
    } else {
      if (!comparison.value) return;
      result = await requestReview<WorkspaceComparisonDiff>("compare-file", { cwd: repository.value.cwd, path: selectedPath.value, baseBranch: comparison.value.baseBranch, baseRevision: comparison.value.baseRevision, headRevision: comparison.value.headRevision }, current.signal);
    }
    if (!current.signal.aborted && detailController === current) detail.value = result;
  } catch (failure) { if (!current.signal.aborted) detailError.value = failure instanceof Error ? failure.message : "读取文件差异失败"; }
  finally { if (detailController === current) { reading.value = false; detailController = undefined; } }
}

// 选中文件时优先沿用当前筛选区域，区域不存在时使用该文件真实提供的首个区域。
function selectFile(filePath: string) {
  selectedPath.value = filePath;
  if (mode.value === "changes") {
    const available = areas.value;
    if (filter.value !== "all" && available.includes(filter.value)) area.value = filter.value;
    else if (!available.includes(area.value) && available[0]) area.value = available[0];
  }
  void loadDiff();
}

// 用户切换部分暂存区域后重新读取对应版本，不能复用另一侧的差异。
function selectArea(value: WorkspaceDiffArea) { area.value = value; void loadDiff(); }

// 统计区域数量时保留部分暂存文件在两侧的实际归属。
function fileCount(value: WorkspaceFileFilter) { return value === "all" ? repository.value?.files.length || 0 : (repository.value?.files || []).filter(file => fileAreas(file).includes(value)).length; }

// 模式、列表或筛选变化后核对选择，只为当前实际可见的文件读取一次明细。
watch([mode, visibleFiles, filter], ([currentMode, files], [previousMode]) => {
  if (currentMode !== previousMode) { comparisonController?.abort(); comparisonController = undefined; comparing.value = false; clearDetail(); selectedPath.value = ""; }
  const selected = files.find(file => file.path === selectedPath.value);
  if (!selected) {
    if (files[0]) selectFile(files[0].path); else { selectedPath.value = ""; clearDetail(); }
  } else if (currentMode === "changes" && filter.value !== "all" && area.value !== filter.value) selectFile(selected.path);
});

// 基线变化立即作废旧提交快照，但必须再点击比较才发起请求。
watch(baseBranch, () => { comparisonController?.abort(); comparisonController = undefined; comparing.value = false; comparison.value = null; if (mode.value === "compare") { selectedPath.value = ""; clearDetail(); } }, { flush: "sync" });
// 编辑路径使旧仓库信息失效，不自动扫描用户输入的目录。
watch(directoryDraft, () => { cancelReads(); repository.value = null; comparison.value = null; selectedPath.value = ""; error.value = ""; }, { flush: "sync" });
// 自动化或导航传来的路径只预填，链接参数变化也不触发仓库读取。
watch(() => route.query.cwd, value => { directoryDraft.value = typeof value === "string" ? value : ""; });
// 离开页面时终止全部读取，释放后端 Git 进程及连接。
onBeforeUnmount(() => cancelReads());
</script>

<template>
  <section class="desk-page code-review-page">
    <!-- 独立代码对比入口与显式目录选择 -->
    <header class="page-heading">
      <p class="eyebrow">Code Review</p><h1 class="page-title">代码对比</h1>
      <p class="page-intro">选择已有 Git 仓库或工作目录，查看未提交改动与分支差异。全部操作只读。</p>
    </header>
    <form class="directory-form" @submit.prevent="inspectRepository">
      <label for="review-directory">仓库或工作目录的绝对路径</label>
      <div class="directory-input"><el-input id="review-directory" v-model="directoryDraft" placeholder="例如 D:\projects\my-repository" clearable /><button type="submit" class="chip on" :disabled="loading || !directoryDraft.trim()">{{ loading ? "正在读取…" : repository ? "刷新仓库" : "查看改动" }}</button></div>
      <p class="review-hint">链接中的目录仅预填，点击查看后才会读取；不会创建工作区、切换分支或修改暂存区。</p>
    </form>
    <p v-if="error" class="review-error" role="alert">{{ error }}</p>
    <button v-if="loading || comparing || reading" type="button" class="chip cancel-button" @click="cancelReads(true)">取消读取</button>

    <template v-if="repository">
      <!-- 真实仓库信息与对比模式 -->
      <section class="repository-summary" aria-label="当前仓库信息"><strong>当前分支：{{ repository.branch || "分离 HEAD" }}</strong><code>{{ repository.cwd }}</code></section>
      <nav class="review-tabs" aria-label="代码对比模式"><button type="button" :class="{ active: mode === 'changes' }" :aria-pressed="mode === 'changes'" @click="mode = 'changes'">未提交改动 <small>{{ repository.files.length }}</small></button><button type="button" :class="{ active: mode === 'compare' }" :aria-pressed="mode === 'compare'" @click="mode = 'compare'">分支对比</button></nav>
      <!-- 分支比较必须明确基线，展示固定提交范围及领先落后 -->
      <section v-if="mode === 'compare'" class="branch-panel">
        <label for="review-base">基线分支</label><div class="branch-input"><select id="review-base" v-model="baseBranch"><option value="" disabled>请选择本地基线分支</option><option v-for="branch in repository.branches" :key="branch" :value="branch">{{ branch }}</option></select><button type="button" class="chip on" :disabled="!baseBranch || comparing" @click="compareBranches">{{ comparing ? "正在比较…" : comparison ? "刷新对比" : "比较分支" }}</button></div>
        <p class="review-hint">文件范围为共同祖先到当前 HEAD 的已提交变化，不包含暂存、未暂存或未跟踪内容。</p>
        <div v-if="comparison" class="comparison-summary"><strong>{{ comparison.baseBranch }} → {{ repository.branch || "HEAD" }}</strong><span>领先 {{ comparison.ahead }} 个提交 · 落后 {{ comparison.behind }} 个提交</span><small>当前提交：{{ comparison.headRevision }}</small><small>基线提交：{{ comparison.baseRevision }}</small><small>共同祖先：{{ comparison.mergeBase }}</small></div>
        <details v-if="comparison" class="commit-list"><summary>当前分支独有提交（{{ comparison.ahead }}）</summary><p v-if="comparison.commitsTruncated" class="review-hint">仅展示最近 50 条提交。</p><p v-if="!comparison.commits.length" class="review-hint">当前分支没有独有提交。</p><ol><li v-for="commit in comparison.commits" :key="commit.hash"><code>{{ commit.hash.slice(0, 8) }}</code><span>{{ commit.subject }}</span><small>{{ commit.author }} · {{ commit.authoredAt }}</small></li></ol></details>
      </section>

      <!-- 共享当前响应的文件搜索、状态筛选与文件列表 -->
      <section v-if="mode === 'changes' || comparison" class="files-panel">
        <nav v-if="mode === 'changes'" class="file-filters" aria-label="未提交文件区域筛选"><button v-for="item in filters" :key="item.value" type="button" :class="{ active: filter === item.value }" :aria-pressed="filter === item.value" @click="filter = item.value">{{ item.label }} {{ fileCount(item.value) }}</button></nav>
        <div class="file-search"><el-input v-model="query" aria-label="搜索变更文件" placeholder="搜索文件路径" clearable /><select v-if="mode === 'compare'" v-model="comparisonFilter" aria-label="提交文件状态筛选"><option v-for="item in comparisonFilters" :key="item.value" :value="item.value">{{ item.label }}</option></select></div>
        <p v-if="!visibleFiles.length" class="review-hint">{{ query || (mode === 'changes' ? filter !== 'all' : comparisonFilter !== 'all') ? "没有匹配的文件，请调整搜索或筛选。" : mode === 'changes' ? "当前工作目录没有未提交改动。" : "相对共同祖先没有已提交的文件差异。" }}</p>
        <div v-else class="review-layout">
          <nav class="review-files" aria-label="变更文件列表"><button v-for="file in visibleFiles" :key="file.path" type="button" :class="{ selected: selectedPath === file.path }" :aria-current="selectedPath === file.path ? 'true' : undefined" @click="selectFile(file.path)"><span>{{ file.path }}</span><small>{{ file.status }}</small><small v-if="file.originalPath">原路径：{{ file.originalPath }}</small></button></nav>
          <!-- 新旧行号和代码均按文本插值展示，新增、删除与上下文分别着色 -->
          <section v-if="selectedFile" class="review-detail" aria-label="文件代码差异">
            <header><strong>{{ selectedFile.path }}</strong><small>{{ selectedFile.status }}</small><div v-if="areas.length" class="area-buttons" aria-label="文件差异区域"><button v-for="item in areas" :key="item" type="button" class="chip" :class="{ on: area === item }" :aria-pressed="area === item" @click="selectArea(item)">{{ areaLabels[item] }}</button></div></header>
            <p v-if="reading" class="review-hint" role="status">正在读取文件差异…</p><p v-if="detailError" class="review-error" role="alert">{{ detailError }}</p>
            <template v-if="detail"><p v-if="detail.binary" class="review-hint">二进制文件不提供文本预览。</p><p v-if="detail.truncated" class="review-hint">内容较大，仅展示前 256 KiB。</p><p v-if="!detail.binary && !detail.content" class="review-hint">此文件没有文本差异。</p><div v-if="!detail.binary && lines.length" class="diff-legend"><span>旧行号</span><span>新行号</span><span>+ 新增 / − 删除</span></div><pre v-if="!detail.binary && lines.length" class="code-diff" aria-label="代码差异文本"><span v-for="(line, index) in lines" :key="index" class="diff-line" :class="line.kind"><span class="line-number">{{ line.oldLine }}</span><span class="line-number">{{ line.newLine }}</span><code><span v-if="mode === 'changes' && area === 'untracked'" aria-hidden="true">+</span>{{ line.text }}</code></span></pre></template>
          </section>
        </div>
      </section>
    </template>
  </section>
</template>

<style scoped>
.code-review-page { min-width: 0; }
.directory-form > label, .branch-panel > label { display: block; margin-bottom: 8px; font-size: 13px; }
.directory-input, .branch-input, .file-search { display: flex; align-items: center; }
.directory-input > .el-input, .file-search > .el-input { min-width: 0; flex: 1; }
.directory-input > button, .branch-input > button { flex-shrink: 0; margin-left: 10px; }
.review-hint, .review-error { margin: 12px 0; font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.review-hint { color: var(--muted); }
.review-error { color: var(--danger); }
button:disabled { opacity: .5; cursor: default; }
.cancel-button { margin-bottom: 12px; }
.repository-summary { margin: 20px 0 16px; padding: 0; border: 0; background: none; }
.repository-summary strong, .repository-summary code { display: block; font-size: 13px; overflow-wrap: anywhere; }
.repository-summary code { margin-top: 4px; color: var(--muted); font-size: 12px; }
.review-tabs { display: flex; border-bottom: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); margin-bottom: 20px; }
.review-tabs button { padding: 10px 0; margin-right: 20px; background: transparent; border: 0; border-bottom: 2px solid transparent; color: var(--muted); font-size: 13px; cursor: pointer; }
.review-tabs button.active { color: var(--ink); border-bottom-color: var(--ink); }
.review-tabs small { margin-left: 5px; }
.branch-panel { margin-bottom: 20px; }
.branch-input select, .file-search select { max-width: 100%; padding: 9px 12px; border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent); border-radius: 10px; background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.branch-input select { flex: 1; min-width: 0; }
.file-search select { margin-left: 8px; }
.comparison-summary { margin-top: 16px; padding: 0; border: 0; background: none; }
.comparison-summary strong, .comparison-summary > span { display: inline-block; margin: 0 16px 6px 0; font-size: 13px; }
.comparison-summary small { display: block; margin-top: 4px; font: 11px/1.7 monospace; color: var(--muted); overflow-wrap: anywhere; }
.commit-list { margin-top: 16px; font-size: 13px; }
.commit-list summary { cursor: pointer; }
.commit-list ol { padding: 0; list-style: none; max-height: 280px; overflow: auto; }
.commit-list li { padding: 8px 0; border-bottom: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); overflow-wrap: anywhere; }
.commit-list code { margin-right: 10px; color: var(--muted); }
.commit-list small { display: block; margin-top: 4px; color: var(--muted); }
.file-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.file-filters button { padding: 6px 11px; border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent); border-radius: 999px; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; }
.file-filters button.active { border-color: color-mix(in srgb, var(--ink) 20%, transparent); background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
.review-layout { display: grid; grid-template-columns: minmax(170px, 27%) minmax(0, 1fr); margin-top: 14px; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 12px; overflow: hidden; }
.review-files { min-width: 0; max-height: 650px; overflow: auto; border-right: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); background: transparent; }
.review-files > button { display: block; width: 100%; padding: 10px 12px; background: transparent; border: 0; border-bottom: 1px solid color-mix(in srgb, var(--ink) 6%, transparent); color: var(--ink); text-align: left; cursor: pointer; }
.review-files > button:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); }
.review-files > button.selected { background: color-mix(in srgb, var(--ink) 7%, transparent); box-shadow: inset 2px 0 var(--ink); }
.review-files span { display: block; font: 12px/1.7 monospace; overflow-wrap: anywhere; }
.review-files small { display: block; margin-top: 4px; color: var(--muted); font-size: 11px; overflow-wrap: anywhere; }
.review-detail { min-width: 0; }
.review-detail > header { padding: 12px; border-bottom: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); }
.review-detail strong { display: block; font: 12px/1.7 monospace; overflow-wrap: anywhere; }
.review-detail header small { display: block; margin-top: 4px; color: var(--muted); font-size: 11px; }
.review-detail > p { margin: 12px; }
.area-buttons { display: flex; flex-wrap: wrap; margin-top: 10px; }
.area-buttons > button { margin: 0 7px 5px 0; }
.diff-legend { display: flex; padding: 8px 0; color: var(--muted); border-bottom: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); font-size: 10px; }
.diff-legend > span:nth-child(-n+2) { width: 52px; text-align: center; flex-shrink: 0; }
.diff-legend > span:last-child { padding-left: 12px; }
.code-diff { margin: 0; padding: 8px 0; max-height: 580px; overflow: auto; font: 12px/1.7 monospace; tab-size: 2; }
.diff-line { display: flex; min-width: 100%; width: max-content; min-height: 1.7em; }
.line-number { flex: 0 0 52px; box-sizing: border-box; padding-right: 10px; color: var(--muted); text-align: right; font-variant-numeric: tabular-nums; user-select: none; }
.diff-line code { padding: 0 12px; white-space: pre; font: inherit; }
.diff-line.added { background: color-mix(in srgb, var(--ok) 12%, transparent); }
.diff-line.removed { background: color-mix(in srgb, var(--danger) 12%, transparent); }
.diff-line.hunk { color: var(--muted); background: color-mix(in srgb, var(--ink) 6%, transparent); }
.diff-line.meta { color: var(--muted); }
@media (max-width: 960px) { .review-layout { grid-template-columns: minmax(0, 1fr); }.review-files { max-height: 230px; border-right: 0; border-bottom: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); } }
@media (max-width: 600px) { .directory-input { flex-wrap: wrap; }.directory-input > .el-input { flex-basis: 100%; }.directory-input > button { margin: 10px 0 0; }.file-search { flex-wrap: wrap; }.file-search > select { margin: 10px 0 0; }.review-tabs button { padding: 10px 0; } }
</style>
