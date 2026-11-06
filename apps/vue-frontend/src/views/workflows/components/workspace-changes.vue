<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { BranchWorkspace, BranchWorkspaceTarget, WorkspaceDiffArea, WorkspaceFileChange, WorkspaceFileDiff, WorkspaceIndexAction } from "../../../../../../src/workspaces/workspace-types";
import type { WorkflowGitEntry } from "../../../../../../src/workflows/workflow-types";
import { diffLines, fileAreas, filterWorkspaceFiles, type WorkspaceFileFilter } from "../../../lib/workspace-review";
import { requestWorkspace } from "./workspace-api";

const props = defineProps<{ runId: string; workspace: BranchWorkspaceTarget; running: boolean }>();
const emit = defineEmits<{ entry: [runId: string, entry: WorkflowGitEntry] }>();
const files = ref<WorkspaceFileChange[]>([]);
const query = ref("");
const filter = ref<WorkspaceFileFilter>("all");
const selectedPath = ref("");
const area = ref<WorkspaceDiffArea>("unstaged");
const detail = ref<WorkspaceFileDiff | null>(null);
const loading = ref(false);
const reading = ref(false);
const updating = ref(false);
const error = ref("");
const detailError = ref("");
const copied = ref(false);
let listController: AbortController | undefined;
let diffController: AbortController | undefined;
let indexController: AbortController | undefined;
let pendingIndex: { runId: string; entry: WorkflowGitEntry } | undefined;
const areaLabels: Record<WorkspaceDiffArea, string> = { unstaged: "未暂存", staged: "已暂存", untracked: "新文件" };
const filters: Array<{ value: WorkspaceFileFilter; label: string }> = [{ value: "all", label: "全部" }, { value: "unstaged", label: "未暂存" }, { value: "staged", label: "已暂存" }, { value: "untracked", label: "新文件" }];
// Git 状态码只映射明确状态，不推测文件类型或变更原因。
const statusLabels: Record<string, string> = { M: "修改", A: "新增", D: "删除", R: "重命名", C: "复制", U: "冲突", T: "类型变化", "?": "新文件" };

// 文件筛选共用当前列表，不向后端重复请求搜索结果。
const visibleFiles = computed(() => filterWorkspaceFiles(files.value, filter.value, query.value));
// 所选文件必须仍在当前列表中，刷新后失效选择不会继续展示旧差异。
const selectedFile = computed(() => files.value.find(file => file.path === selectedPath.value));
// 分区按钮来自当前文件的实际索引和工作树状态。
const areas = computed(() => selectedFile.value ? fileAreas(selectedFile.value) : []);
// 按原始差异生成可着色的文本行，不使用 HTML 注入文件内容。
const lines = computed(() => detail.value ? diffLines(detail.value.content, detail.value.area) : []);

// 显示状态区域中的真实文件数量，部分暂存文件同时计入两个区域。
function fileCount(value: WorkspaceFileFilter) { return value === "all" ? files.value.length : files.value.filter(file => fileAreas(file).includes(value)).length; }

// 切换文件时优先保持当前筛选区域，否则选择该文件实际存在的第一个区域。
function selectFile(file: WorkspaceFileChange) {
  const available = fileAreas(file);
  selectedPath.value = file.path;
  area.value = filter.value !== "all" && available.includes(filter.value) ? filter.value : available[0];
}

// 读取所选文件，取消旧请求并清空旧内容，防止快速切换后回填错误文件。
async function loadDiff() {
  diffController?.abort();
  detail.value = null; detailError.value = ""; copied.value = false; reading.value = false;
  if (!selectedFile.value || !areas.value.includes(area.value)) return;
  const current = new AbortController(); diffController = current; reading.value = true;
  try {
    const result = await requestWorkspace<WorkspaceFileDiff>("file-diff", { ...props.workspace, path: selectedPath.value, area: area.value }, current.signal);
    if (!current.signal.aborted) detail.value = result;
  } catch (failure) { if (!current.signal.aborted) detailError.value = failure instanceof Error ? failure.message : "读取文件差异失败"; }
  finally { if (diffController === current) reading.value = false; }
}

// 列表只在进入、刷新和索引操作完成时读取，刷新后立即重新核对当前文件差异。
async function loadFiles() {
  if (updating.value) return;
  listController?.abort(); diffController?.abort();
  const current = new AbortController(); listController = current;
  loading.value = true; error.value = ""; detail.value = null; reading.value = false;
  try {
    const result = await requestWorkspace<{ workspace: BranchWorkspace; files: WorkspaceFileChange[] }>("files", props.workspace, current.signal);
    if (current.signal.aborted) return;
    files.value = result.files;
    const file = visibleFiles.value.find(item => item.path === selectedPath.value) || visibleFiles.value[0];
    if (!file) { selectedPath.value = ""; return; }
    const previousPath = selectedPath.value; const previousArea = area.value;
    if (file.path !== previousPath || !fileAreas(file).includes(area.value)) selectFile(file);
    if (previousPath === selectedPath.value && previousArea === area.value) void loadDiff();
  } catch (failure) {
    if (!current.signal.aborted) { files.value = []; selectedPath.value = ""; error.value = failure instanceof Error ? failure.message : "读取变更文件失败"; }
  } finally { if (listController === current) loading.value = false; }
}

// 只有用户主动点击才修改单个文件索引，并将实际结果写回发起操作的任务历史。
async function updateIndex(action: WorkspaceIndexAction) {
  if (!selectedFile.value || loading.value || reading.value || updating.value || props.running) return;
  const current = new AbortController(); indexController = current;
  const runId = props.runId; const filePath = selectedPath.value;
  const entry: WorkflowGitEntry = { id: crypto.randomUUID(), command: `${action === "stage" ? "add" : "restore --staged"} -- ${JSON.stringify(filePath)}`, status: "running", output: "", createdAt: Date.now() };
  pendingIndex = { runId, entry };
  emit("entry", runId, entry); updating.value = true; error.value = "";
  try {
    const result = await requestWorkspace<{ command: string; output: string; exitCode: number }>("index", { ...props.workspace, path: filePath, action }, current.signal);
    // 已兑现的响应也可能晚于任务切换，取消后不能再更新新任务的界面或历史。
    if (indexController !== current || current.signal.aborted) return;
    if (pendingIndex?.entry.id === entry.id) {
      emit("entry", runId, { ...entry, command: result.command, status: result.exitCode === 0 ? "completed" : "failed", output: result.output, exitCode: result.exitCode });
      pendingIndex = undefined;
    }
    if (result.exitCode !== 0) error.value = result.output || "Git 索引操作未通过，请查看 Git 记录";
  } catch (failure) {
    const output = current.signal.aborted ? "索引操作已中断，请刷新检查实际文件状态。" : failure instanceof Error ? failure.message : "索引操作连接失败，请检查实际状态";
    if (pendingIndex?.entry.id === entry.id) { emit("entry", runId, { ...entry, status: "interrupted", output }); pendingIndex = undefined; }
    if (!current.signal.aborted) error.value = output;
  } finally {
    if (indexController === current) {
      updating.value = false;
      if (!current.signal.aborted) {
        const operationError = error.value;
        await loadFiles();
        // 刷新期间可能已切换任务，旧操作错误只能回填给仍有效的原请求。
        if (indexController === current && !current.signal.aborted && operationError) error.value = operationError;
      }
    }
  }
}

// 卸载前同步结束待执行记录，避免 Vue 忽略卸载后异步 catch 发出的事件。
function interruptIndex() {
  indexController?.abort();
  if (pendingIndex) {
    emit("entry", pendingIndex.runId, { ...pendingIndex.entry, status: "interrupted", output: "索引操作已中断，请刷新检查实际文件状态。" });
    pendingIndex = undefined;
  }
}

// 复制后端提供的原始文本，保留空白；剪贴板不可用时显示实际失败。
async function copyDiff() {
  if (!detail.value?.content) return;
  try { await navigator.clipboard.writeText(detail.value.content); copied.value = true; }
  catch { detailError.value = "复制失败，请检查剪贴板权限"; }
}

// 搜索或状态筛选改变后，仅在当前选择不可见时选择首个匹配文件。
watch(visibleFiles, value => {
  if (value.some(file => file.path === selectedPath.value)) {
    if (filter.value !== "all") area.value = filter.value;
    return;
  }
  if (value[0]) selectFile(value[0]); else selectedPath.value = "";
});
// 文件或区域变化统一由此发起详情请求，不在点击回调内重复读取。
watch([selectedPath, area], () => { void loadDiff(); });
// 任务目标改变先取消全部旧请求；历史操作使用捕获的 runId 回填，不能写入新任务。
watch(() => JSON.stringify([props.runId, props.workspace.repositoryPath, props.workspace.branch, props.workspace.cwd]), () => {
  listController?.abort(); diffController?.abort(); interruptIndex();
  indexController = undefined; files.value = []; selectedPath.value = ""; detail.value = null; error.value = ""; detailError.value = "";
  query.value = ""; filter.value = "all"; updating.value = false;
  void loadFiles();
}, { immediate: true });
// 离开变更页取消列表、差异和索引请求，服务端释放对应资源与占用锁。
onBeforeUnmount(() => { listController?.abort(); diffController?.abort(); interruptIndex(); });
</script>

<template>
  <section class="workspace-changes" aria-label="文件级变更审阅">
    <!-- 搜索与状态筛选仅作用于当前任务的文件列表 -->
    <div class="changes-toolbar"><span class="changes-title">变更文件 <strong>{{ files.length }}</strong></span><button type="button" class="chip" :disabled="loading || updating" @click="loadFiles">{{ loading ? '正在读取…' : '刷新变更' }}</button></div>
    <p v-if="error" role="alert" class="review-error">{{ error }}</p>
    <div class="changes-filters"><button v-for="option in filters" :key="option.value" type="button" :class="{ active: filter === option.value }" :aria-pressed="filter === option.value" @click="filter = option.value">{{ option.label }} <span>{{ fileCount(option.value) }}</span></button></div>
    <el-input v-model="query" aria-label="搜索变更文件" placeholder="搜索文件路径" clearable :disabled="loading" />
    <p v-if="!loading && !files.length && !error" class="review-hint">当前工作区没有未提交变更。</p>
    <p v-else-if="!loading && !visibleFiles.length && files.length" class="review-hint">没有匹配的文件，调整搜索或状态筛选后继续查看。</p>
    <!-- 文件列表与选中文件详情，窄屏自动改成上下布局 -->
    <div v-if="visibleFiles.length" class="review-layout" :aria-busy="loading || reading || updating">
      <nav class="changed-files" aria-label="变更文件列表"><button v-for="file in visibleFiles" :key="file.path" type="button" class="changed-file" :class="{ selected: file.path === selectedPath }" :aria-current="file.path === selectedPath ? 'true' : undefined" :disabled="updating || loading" @click="selectFile(file)"><span class="file-path">{{ file.path }}</span><small v-if="file.originalPath" class="original-path">原路径：{{ file.originalPath }}</small><span class="file-badges"><small v-for="fileArea in fileAreas(file)" :key="fileArea" :class="fileArea">{{ areaLabels[fileArea] }} · {{ statusLabels[fileArea === 'staged' ? file.indexStatus : file.worktreeStatus] }}</small></span></button></nav>
      <section v-if="selectedFile" class="file-review" aria-label="文件差异详情">
        <header class="file-heading"><strong>{{ selectedFile.path }}</strong><div class="file-actions"><button v-if="area !== 'staged'" type="button" class="chip" :disabled="running || updating || loading || reading" @click="updateIndex('stage')">{{ updating ? '处理中…' : '暂存文件' }}</button><button v-else type="button" class="chip" :disabled="running || updating || loading || reading" @click="updateIndex('unstage')">{{ updating ? '处理中…' : '取消暂存' }}</button><button type="button" class="chip" :disabled="!detail?.content || reading" @click="copyDiff">{{ copied ? '已复制' : '复制内容' }}</button></div></header>
        <nav class="diff-areas" aria-label="文件差异区域"><button v-for="value in areas" :key="value" type="button" :class="{ active: area === value }" :aria-pressed="area === value" :disabled="updating || loading" @click="area = value">{{ areaLabels[value] }}</button></nav>
        <p v-if="running" class="review-hint">智能体正在使用此工作区，停止协作后可修改暂存状态。</p>
        <p v-if="reading" class="review-hint" role="status">正在读取文件差异…</p>
        <p v-if="detailError" role="alert" class="review-error">{{ detailError }}</p>
        <template v-if="detail">
          <p v-if="detail.binary" class="review-hint">二进制文件不提供文本预览。</p>
          <p v-if="detail.truncated" class="review-hint">文件较大，仅展示前 256 KiB；复制内容也只包含当前预览。</p>
          <p v-if="!detail.binary && !detail.content" class="review-hint">{{ detail.area === 'untracked' ? '这是一个空文件。' : '此区域没有文本差异。' }}</p>
          <!-- 全部代码使用文本插值显示，行号与原始内容分离 -->
          <pre v-if="!detail.binary && lines.length" class="diff-content" aria-label="所选文件差异"><span v-for="(line, index) in lines" :key="index" class="diff-line" :class="line.kind"><span class="line-number" aria-hidden="true">{{ line.oldLine }}</span><span class="line-number" aria-hidden="true">{{ line.newLine }}</span><code>{{ line.text }}</code></span></pre>
        </template>
      </section>
    </div>
  </section>
</template>

<style scoped>
.workspace-changes { min-width: 0; } .changes-toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; } .changes-title { font-size: 13px; } .changes-title strong { margin-left: 6px; color: var(--muted); }
.changes-filters { display: flex; flex-wrap: wrap; margin-bottom: 10px; } .changes-filters button, .diff-areas button { border: 0; border-radius: 6px; padding: 7px 10px; margin: 0 4px 4px 0; background: transparent; color: var(--muted); font: inherit; font-size: 12px; cursor: pointer; } .changes-filters button.active, .diff-areas button.active { color: var(--ink); background: var(--surface-2); } .changes-filters span { margin-left: 4px; font-variant-numeric: tabular-nums; }
.review-layout { display: grid; grid-template-columns: minmax(160px, 28%) minmax(0, 1fr); margin-top: 14px; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; } .changed-files { min-width: 0; max-height: 650px; overflow-y: auto; border-right: 1px solid var(--line); background: var(--surface-2); } .changed-file { display: block; width: 100%; padding: 12px; border: 0; border-bottom: 1px solid var(--line); text-align: left; background: transparent; color: var(--ink); cursor: pointer; } .changed-file.selected { background: var(--surface); box-shadow: inset 3px 0 var(--ink); } .changed-file:focus-visible { outline: 2px solid var(--ink); outline-offset: -2px; }
.file-path, .original-path { display: block; overflow-wrap: anywhere; } .file-path { font-family: monospace; font-size: 12px; line-height: 1.6; } .original-path { font-size: 11px; color: var(--muted); margin-top: 4px; } .file-badges { display: flex; flex-wrap: wrap; margin-top: 6px; } .file-badges small { margin: 2px 6px 0 0; font-size: 10px; color: var(--muted); } .file-badges .staged { color: #32835a; }
.file-review { min-width: 0; } .file-heading { padding: 12px; border-bottom: 1px solid var(--line); } .file-heading strong { display: block; margin-bottom: 10px; font-size: 12px; font-family: monospace; overflow-wrap: anywhere; } .file-actions { display: flex; flex-wrap: wrap; } .file-actions button { margin: 0 6px 4px 0; } .diff-areas { padding: 10px 12px 0; } .review-hint, .review-error { font-size: 12px; line-height: 1.7; margin: 12px 0; } .file-review > .review-hint, .file-review > .review-error { margin: 12px; } .review-hint { color: var(--muted); } .review-error { color: #cb5656; } button:disabled { cursor: default; opacity: .5; }
.diff-content { margin: 0; padding: 8px 0; max-height: 560px; overflow: auto; font: 12px/1.7 monospace; tab-size: 2; } .diff-line { display: flex; width: max-content; min-width: 100%; min-height: 1.7em; } .line-number { flex: 0 0 38px; box-sizing: border-box; padding-right: 8px; color: var(--muted); text-align: right; user-select: none; font-variant-numeric: tabular-nums; } .diff-line code { padding: 0 12px; white-space: pre; font: inherit; } .diff-line.added { background: rgba(46, 160, 67, .12); } .diff-line.removed { background: rgba(248, 81, 73, .12); } .diff-line.hunk { color: #658cae; background: rgba(56, 139, 253, .08); } .diff-line.meta { color: var(--muted); }
@media (max-width: 1100px) { .review-layout { grid-template-columns: minmax(0, 1fr); } .changed-files { max-height: 240px; border-right: 0; border-bottom: 1px solid var(--line); } }
</style>
