<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, ref, watch } from "vue";
import type { BranchWorkspaceTarget } from "../../../../../../src/workspaces/workspace-types";
import type { WorkflowGitEntry, WorkflowReviewContext } from "../../../../../../src/workflows/workflow-types";
import { requestWorkspace } from "./workspace-api";

// 文件审阅仅在用户进入变更页时加载，不阻塞任务活动页与 Git 命令入口。
const WorkspaceChanges = defineAsyncComponent(() => import("./workspace-changes.vue"));
// 已提交分支对比与未提交审阅分别按需加载，避免活动页预先查询 Git。
const WorkspaceComparison = defineAsyncComponent(() => import("./workspace-comparison.vue"));
const props = defineProps<{ runId: string; workspace: BranchWorkspaceTarget; view: "changes" | "compare" | "git"; running: boolean; entries: WorkflowGitEntry[] }>();
const emit = defineEmits<{ entry: [runId: string, entry: WorkflowGitEntry]; review: [runId: string, context: WorkflowReviewContext] }>();
const command = ref("status --short");
const executing = ref(false);
const error = ref("");
let controller: AbortController | undefined;
let workspaceKey = "";
const statusLabels = { running: "执行中", completed: "已完成", failed: "未通过", interrupted: "已中断，结果待检查" };

// 用户主动点击执行后立即保存待执行记录，最终用同一标识更新实际退出码。
async function runGit() {
  if (!command.value.trim() || executing.value || props.running) return;
  controller?.abort(); controller = new AbortController(); const current = controller;
  const runId = props.runId;
  const entry: WorkflowGitEntry = { id: crypto.randomUUID(), command: command.value.trim(), status: "running", output: "", createdAt: Date.now() };
  emit("entry", runId, entry);
  executing.value = true; error.value = "";
  try {
    const result = await requestWorkspace<{ output: string; exitCode: number }>("git", { ...props.workspace, command: entry.command }, current.signal);
    emit("entry", runId, { ...entry, status: result.exitCode === 0 ? "completed" : "failed", output: result.output, exitCode: result.exitCode });
  } catch (failure) {
    const output = current.signal.aborted ? "命令已中断，请检查实际 Git 状态后继续。" : failure instanceof Error ? failure.message : "命令连接失败，请检查实际 Git 状态";
    emit("entry", runId, { ...entry, status: "interrupted", output });
    if (!current.signal.aborted) error.value = output;
  } finally { if (controller === current) executing.value = false; }
}

// 切换目标或视图时取消当前命令，文件审阅子组件独立管理自己的请求。
watch([() => props.workspace, () => props.runId, () => props.view], () => {
  const next = JSON.stringify([props.runId, props.workspace.repositoryPath, props.workspace.branch, props.workspace.cwd]);
  if (next !== workspaceKey || props.view !== "git") { controller?.abort(); workspaceKey = next; error.value = ""; executing.value = false; }
}, { deep: true, immediate: true });

// 离开页面时取消网络请求，服务端响应关闭处理会终止对应 Git 子进程。
onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <!-- 任务自己的分支与目录，始终显示在操作上方 -->
  <section class="workspace-tools">
    <div class="target-line"><strong>{{ workspace.branch }}</strong><span>{{ workspace.cwd || workspace.repositoryPath }}</span></div>
    <p v-if="error" role="alert" class="failure-text">{{ error }}</p>
    <!-- 文件级审阅沿用同一任务的 Git 操作历史 -->
    <WorkspaceChanges v-if="view === 'changes'" :run-id="runId" :workspace="workspace" :running="running" @entry="(id, entry) => emit('entry', id, entry)" />
    <!-- 已提交成果单独与明确基线比较，保持只读 -->
    <WorkspaceComparison v-else-if="view === 'compare'" :run-id="runId" :workspace="workspace" @review="(id, context) => emit('review', id, context)" />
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
