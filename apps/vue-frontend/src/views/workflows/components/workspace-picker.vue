<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import type { BranchWorkspace, BranchWorkspaceTarget, RepositoryBranches } from "../../../../../../src/workspaces/workspace-types";
import { requestWorkspace } from "./workspace-api";

const props = defineProps<{ modelValue?: BranchWorkspaceTarget }>();
const emit = defineEmits<{ "update:modelValue": [value: BranchWorkspaceTarget | undefined] }>();
const enabled = ref(Boolean(props.modelValue));
const repositoryPath = ref(props.modelValue?.repositoryPath || "");
const branch = ref(props.modelValue?.branch || "");
const createBranch = ref(Boolean(props.modelValue?.createFrom));
const createFrom = ref(props.modelValue?.createFrom || "");
const branches = ref<RepositoryBranches["branches"]>([]);
const prepared = ref<BranchWorkspace | undefined>(props.modelValue?.cwd ? props.modelValue as BranchWorkspace : undefined);
const loading = ref(false);
const error = ref("");
let controller: AbortController | undefined;

// 只提交用户明确选择的目标；改变仓库或分支会撤销旧目录引用。
function updateTarget() {
  if (!enabled.value) { emit("update:modelValue", undefined); return; }
  const same = prepared.value?.repositoryPath === repositoryPath.value && prepared.value?.branch === branch.value;
  emit("update:modelValue", { repositoryPath: repositoryPath.value, branch: branch.value, ...(same ? { cwd: prepared.value!.cwd } : {}), ...(createBranch.value && !same ? { createFrom: createFrom.value } : {}) });
}

// 更换仓库后清空旧分支选择，不能把上一个仓库的分支静默用于新项目。
function changeRepository(value: string) {
  repositoryPath.value = value; branch.value = ""; createFrom.value = ""; branches.value = []; prepared.value = undefined; error.value = ""; updateTarget();
}

// 切换创建新分支时清空已选分支，避免把已有目标分支名当作新分支名提交。
function toggleCreateBranch() {
  branch.value = "";
  updateTarget();
}

// 用户点击时才读取分支，避免页面初始化递归扫描本地项目。
async function readBranches() {
  controller?.abort(); controller = new AbortController(); const current = controller;
  loading.value = true; error.value = "";
  try {
    const data = await requestWorkspace<RepositoryBranches>(`branches?repositoryPath=${encodeURIComponent(repositoryPath.value)}`, undefined, current.signal);
    repositoryPath.value = data.repositoryPath; branches.value = data.branches;
    if (!createBranch.value && !data.branches.some(item => item.name === branch.value)) branch.value = "";
    if (!createFrom.value) createFrom.value = data.currentBranch;
    updateTarget();
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "读取分支失败"; }
  finally { if (controller === current) loading.value = false; }
}

// 明确准备 worktree 后显示实际目录，过程中不切换原项目分支。
async function prepare() {
  controller?.abort(); controller = new AbortController(); const current = controller;
  loading.value = true; error.value = "";
  try {
    const target = { repositoryPath: repositoryPath.value, branch: branch.value, ...(createBranch.value ? { createFrom: createFrom.value } : {}), ...(prepared.value?.repositoryPath === repositoryPath.value && prepared.value.branch === branch.value ? { cwd: prepared.value.cwd } : {}) };
    prepared.value = await requestWorkspace<BranchWorkspace>("prepare", target, current.signal);
    repositoryPath.value = prepared.value.repositoryPath; branch.value = prepared.value.branch; createBranch.value = false; updateTarget();
  } catch (failure) { if (!current.signal.aborted) error.value = failure instanceof Error ? failure.message : "准备工作区失败"; }
  finally { if (controller === current) loading.value = false; }
}

// 页面离开时取消尚未完成的目录查询，不向已卸载组件写入请求结果。
onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <!-- 本次任务的仓库与目标分支 -->
  <section class="branch-picker">
    <el-checkbox v-model="enabled" aria-label="指定分支工作区" @change="updateTarget">在指定分支工作</el-checkbox>
    <div v-if="enabled" class="branch-fields">
      <label>仓库目录<el-input :model-value="repositoryPath" aria-label="协作仓库目录" placeholder="选择已有 Git 仓库的本地路径" :disabled="loading" @update:model-value="changeRepository" /></label>
      <div class="branch-row"><button type="button" class="chip" :disabled="loading || !repositoryPath.trim()" @click="readBranches">{{ loading ? '正在准备…' : '读取分支' }}</button><el-checkbox v-model="createBranch" aria-label="创建目标新分支" :disabled="loading" @change="toggleCreateBranch">创建新分支</el-checkbox></div>
      <div class="branch-row">
        <label v-if="createBranch">新分支名称<el-input v-model="branch" aria-label="目标新分支名称" placeholder="feature/你的任务" :disabled="loading" @update:model-value="updateTarget" /></label>
        <label v-else>目标分支<el-select v-model="branch" aria-label="目标分支" filterable :disabled="loading" placeholder="读取分支后选择" @change="updateTarget"><el-option v-for="item in branches" :key="item.name" :value="item.name" :label="item.name"><span>{{ item.name }}</span><small v-if="item.worktreePath" :title="item.worktreePath"> · 已有工作区</small></el-option></el-select></label>
        <label v-if="createBranch">基线分支<el-select v-model="createFrom" aria-label="新分支基线" filterable :disabled="loading" @change="updateTarget"><el-option v-for="item in branches" :key="item.name" :value="item.name" :label="item.name" /></el-select></label>
      </div>
      <button type="button" class="chip" :disabled="loading || !repositoryPath.trim() || !branch.trim() || (createBranch && !createFrom)" @click="prepare">准备独立工作区</button>
      <p v-if="prepared && prepared.repositoryPath === repositoryPath && prepared.branch === branch" class="location">{{ prepared.cwd }}</p>
      <p class="hint">原目录保持当前分支与未提交内容。其他工作区占用的分支会明确提示。</p>
      <p v-if="error" role="alert" class="failure-text">{{ error }}</p>
    </div>
  </section>
</template>

<style scoped>
.branch-picker { padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-bottom: 18px; }
.branch-fields { margin-top: 12px; } label { display: block; font-size: 13px; margin-bottom: 14px; }
label :deep(.el-input), label :deep(.el-select) { display: block; width: 100%; margin-top: 7px; }
.branch-row { display: flex; flex-wrap: wrap; align-items: center; margin-right: -16px; } .branch-row > * { margin-right: 16px; margin-bottom: 12px; }
.branch-row > label { flex: 1; min-width: 180px; } small, .hint, .location { color: var(--muted); font-size: 12px; }
.location { font-family: monospace; overflow-wrap: anywhere; } .hint { line-height: 1.6; } .failure-text { color: #cb5656; font-size: 13px; }
</style>
