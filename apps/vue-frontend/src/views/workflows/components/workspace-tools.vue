<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import type { BranchWorkspace, BranchWorkspaceTarget } from "../../../../../../src/workspaces/workspace-types";
import type { WorkflowGitEntry } from "../../../../../../src/workflows/workflow-types";
import { requestWorkspace } from "./workspace-api";

type WorkspaceChanges = { workspace: BranchWorkspace; status: string; unstaged: string; staged: string; untracked: string };
const props = defineProps<{ runId: string; workspace: BranchWorkspaceTarget; view: "changes" | "git"; running: boolean; entries: WorkflowGitEntry[] }>();
const emit = defineEmits<{ entry: [runId: string, entry: WorkflowGitEntry] }>();
const command = ref("status --short");
const changes = ref<WorkspaceChanges | null>(null);
const loading = ref(false);
const executing = ref(false);
const error = ref("");
let controller: AbortController | undefined;
let workspaceKey = "";
const statusLabels = { running: "执行中", completed: "已完成", failed: "未通过", interrupted: "已中断，结果待检查" };

// 变更只在用户查看或刷新时请求，按明确字段展示暂存和未跟踪状态。
async function loadChanges() {
  if (executing.value) return;
  controller?.abort(); controller = new AbortController(); const current = controller;
  loading.value = true; error.value = "";
  try {
    const result = await requestWorkspace<WorkspaceChanges>("changes", props.workspace, current.signal);
    if (!current.signal.aborted) changes.value = result;
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取变更失败"; }
  finally { if (controller === current) loading.value = false; }
}

// 用户主动点击执行后立即保存待执行记录，最终用同一标识更新实际退出码。
async function runGit() {
  if (!command.value.trim() || loading.value || executing.value || props.running) return;
  controller?.abort(); controller = new AbortController(); const current = controller;
  const runId = props.runId;
  const entry: WorkflowGitEntry = { id: crypto.randomUUID(), command: command.value.trim(), status: "running", output: "", createdAt: Date.now() };
  emit("entry", runId, entry);
  executing.value = true; error.value = "";
  try {
    const result = await requestWorkspace<{ output: string; exitCode: number }>("git", { ...props.workspace, command: entry.command }, current.signal);
    emit("entry", runId, { ...entry, status: result.exitCode === 0 ? "completed" : "failed", output: result.output, exitCode: result.exitCode });
    changes.value = null;
  } catch (failure) {
    const output = current.signal.aborted ? "命令已中断，请检查实际 Git 状态后继续。" : failure instanceof Error ? failure.message : "命令连接失败，请检查实际 Git 状态";
    emit("entry", runId, { ...entry, status: "interrupted", output });
    if (!current.signal.aborted) error.value = output;
  } finally { if (controller === current) executing.value = false; }
}

// 目标变化先取消旧请求；统一监听避免同一份变更由多个生命周期重复请求。
watch([() => props.workspace, () => props.runId, () => props.view], () => {
  const next = JSON.stringify([props.runId, props.workspace.repositoryPath, props.workspace.branch, props.workspace.cwd]);
  if (next !== workspaceKey) { controller?.abort(); workspaceKey = next; changes.value = null; error.value = ""; loading.value = false; executing.value = false; }
  if (props.view === "changes" && !changes.value && !loading.value && !executing.value) void loadChanges();
}, { deep: true, immediate: true });

// 离开页面时取消网络请求，服务端响应关闭处理会终止对应 Git 子进程。
onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <!-- 任务自己的分支与目录，始终显示在操作上方 -->
  <section class="workspace-tools">
    <div class="target-line"><strong>{{ workspace.branch }}</strong><span>{{ workspace.cwd || workspace.repositoryPath }}</span></div>
    <p v-if="error" role="alert" class="failure-text">{{ error }}</p>
    <!-- 已暂存、未暂存和新文件一起供用户审阅 -->
    <template v-if="view === 'changes'">
      <button type="button" class="chip" :disabled="loading || executing" @click="loadChanges">{{ loading ? '正在读取…' : '刷新变更' }}</button>
      <template v-if="changes">
        <p v-if="!changes.status" class="hint">当前工作区没有未提交变更。</p>
        <pre v-if="changes.status" aria-label="Git 文件状态">{{ changes.status }}</pre>
        <details v-if="changes.untracked" open><summary>新建且未跟踪的文件</summary><pre>{{ changes.untracked }}</pre></details>
        <details v-if="changes.unstaged" open><summary>未暂存的修改</summary><pre aria-label="未暂存差异">{{ changes.unstaged }}</pre></details>
        <details v-if="changes.staged" open><summary>已暂存的修改</summary><pre aria-label="已暂存差异">{{ changes.staged }}</pre></details>
      </template>
    </template>
    <!-- 完整 Git 命令及留在当前任务内的实际执行记录 -->
    <template v-else>
      <form @submit.prevent="runGit"><label>Git 命令<span class="git-input"><span>git</span><el-input v-model="command" aria-label="Git 命令参数" placeholder="status --short" :disabled="executing || running" /></span></label><div class="git-actions"><button type="submit" class="rail-new" :disabled="!command.trim() || executing || running">{{ executing ? '执行中…' : '执行命令' }}</button><button v-if="executing" type="button" class="chip" @click="controller?.abort()">停止命令</button></div></form>
      <p class="hint">支持本机 Git 的全部子命令、参数和别名。命令仅在上方工作区运行；交互式编辑器和认证需要本机配合。</p>
      <p v-if="running" class="hint">智能体正在使用此工作区，停止协作后可手动执行。</p>
      <article v-for="entry in [...entries].reverse()" :key="entry.id" class="git-entry"><header><code>git {{ entry.command }}</code><small :class="{ 'failure-text': entry.status === 'failed' }">{{ statusLabels[entry.status] }}{{ entry.exitCode === undefined ? '' : ` · 退出码 ${entry.exitCode}` }}</small></header><pre v-if="entry.output">{{ entry.output }}</pre></article>
    </template>
  </section>
</template>

<style scoped>
.workspace-tools { padding-top: 16px; min-width: 0; } .target-line { margin-bottom: 18px; font-size: 13px; } .target-line strong { margin-right: 12px; } .target-line span { color: var(--muted); overflow-wrap: anywhere; }
label { display: block; font-size: 13px; margin: 0 0 12px; } .git-input { display: flex; align-items: center; margin-top: 8px; } .git-input > span { padding-right: 12px; font-family: monospace; } .git-input :deep(.el-input) { flex: 1; min-width: 0; }
.git-actions > button { margin-right: 8px; } .hint { color: var(--muted); font-size: 12px; line-height: 1.6; } .failure-text { color: #cb5656; }
.git-entry { padding-top: 16px; margin-top: 16px; border-top: 1px solid var(--line); } .git-entry header { display: flex; flex-wrap: wrap; } .git-entry code { overflow-wrap: anywhere; margin-right: 14px; } small { font-size: 12px; color: var(--muted); }
pre { padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); white-space: pre-wrap; overflow-wrap: anywhere; max-height: 420px; overflow: auto; font-size: 12px; line-height: 1.6; }
details { margin-top: 16px; } summary { font-size: 13px; cursor: pointer; }
</style>
