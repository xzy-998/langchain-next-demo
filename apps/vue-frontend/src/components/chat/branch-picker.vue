<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { ArrowDown, Check, Loading, Plus, Search } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
const branchOpen = ref(false);
const branches = ref<string[]>([]);
const branchCurrent = ref("");
const branchLoading = ref(false);
const branchError = ref("");
const branchActionError = ref("");
const branchBusy = ref(false);
const branchBusyText = ref("");
const branchQuery = ref("");
const branchCreating = ref(false);
const newBranchName = ref("");
const searchInputRef = ref<HTMLInputElement>();
const createInputRef = ref<HTMLInputElement>();

// 输入框底部按钮展示的当前分支名，跟随工作区刷新结果变化。
const currentBranchDisplay = computed(() => chat.workspace.branch || "");
// 分支弹层头部显示当前仓库目录名，避免多项目窗口误操作。
const repoName = computed(() => String(chat.workspace.cwd || "").split(/[\\/]/).filter(Boolean).pop() || "当前仓库");
// 分离 HEAD 时 Git 不返回当前分支名，只能切换到已有分支，不能基于当前分支新建。
const hasCurrentBranch = computed(() => Boolean(branchCurrent.value));
// 回复生成中或分支操作进行中禁用切换/新建，避免与回合上下文冲突。
const branchLocked = computed(() => chat.loading || branchBusy.value);
// 分支按钮悬浮提示：说明当前分支以及生成中不可操作的限制。
const triggerTitle = computed(() => chat.loading ? "回复进行中，结束后可切换或新建分支" : `当前分支：${currentBranchDisplay.value}（点击切换或新建）`);
// 分支列表按当前分支置顶、其余按名称排序；搜索时做不区分大小写的包含匹配。
const filteredBranches = computed(() => {
  const query = branchQuery.value.trim().toLowerCase();
  return branches.value
    .filter((name) => !query || name.toLowerCase().includes(query))
    .slice()
    .sort((left, right) => {
      if (left === branchCurrent.value) return -1;
      if (right === branchCurrent.value) return 1;
      return left.localeCompare(right, "zh-CN");
    });
});
// 搜索词不是已有分支时提供快捷新建入口，并明确新分支基于当前分支。
const quickCreateName = computed(() => {
  const name = branchQuery.value.trim();
  if (!name || !hasCurrentBranch.value) return "";
  if (branches.value.some((item) => item.toLowerCase() === name.toLowerCase())) return "";
  return name;
});

// 读取当前工作区的本地分支列表；打开弹层时刷新，保证外部 Git 改动后列表仍然准确。
async function loadBranches() {
  branchLoading.value = true;
  branchError.value = "";
  try {
    if (!chat.workspace.listBranches) throw new Error("当前工作区不支持读取本地分支");
    const result = await chat.workspace.listBranches();
    branches.value = result.branches;
    branchCurrent.value = result.current;
  } catch (error) {
    branches.value = [];
    branchCurrent.value = "";
    branchError.value = error instanceof Error ? error.message : "读取本地分支失败";
  } finally {
    branchLoading.value = false;
  }
}

// 打开弹层时重置搜索与创建状态并读出最新分支；关闭时清理临时状态。
watch(branchOpen, async (open) => {
  if (!open) {
    branchCreating.value = false;
    branchActionError.value = "";
    branchBusyText.value = "";
    return;
  }
  branchQuery.value = "";
  branchCreating.value = false;
  newBranchName.value = "";
  branchActionError.value = "";
  await loadBranches();
  await nextTick();
  searchInputRef.value?.focus();
});

// 切换分支：成功后就地刷新工作区文件与底部分支展示，失败保留弹层显示原因。
async function switchToBranch(name: string) {
  if (!name || branchLocked.value) return;
  if (name === branchCurrent.value) {
    branchOpen.value = false;
    return;
  }
  branchBusy.value = true;
  branchActionError.value = "";
  branchBusyText.value = `正在切换到 ${name}…`;
  try {
    if (!chat.workspace.switchBranch) throw new Error("当前工作区不支持切换分支");
    await chat.workspace.switchBranch(name);
    await chat.refreshWorkspace();
    branchOpen.value = false;
    chat.notify(`已切换到分支：${name}`);
  } catch (error) {
    branchActionError.value = error instanceof Error ? error.message : "切换分支失败";
  } finally {
    branchBusy.value = false;
    branchBusyText.value = "";
  }
}

// 基于当前分支创建并立即切换到新分支，未提交改动由 Git 保留在工作区。
async function createBranch(rawName: string) {
  const name = rawName.trim();
  if (!name || branchLocked.value) return;
  if (!branchCurrent.value) {
    branchActionError.value = "当前处于分离 HEAD 状态，请先切换到已有分支再新建";
    return;
  }
  const existing = branches.value.find((item) => item.toLowerCase() === name.toLowerCase());
  if (existing) {
    branchActionError.value = `分支 ${existing} 已存在，请直接切换`;
    return;
  }
  const from = branchCurrent.value;
  branchBusy.value = true;
  branchActionError.value = "";
  branchBusyText.value = `正在基于 ${from} 创建 ${name}…`;
  try {
    if (!chat.workspace.createBranch) throw new Error("当前工作区不支持创建分支");
    await chat.workspace.createBranch(name);
    await chat.refreshWorkspace();
    branchOpen.value = false;
    branchCreating.value = false;
    newBranchName.value = "";
    chat.notify(`已基于 ${from} 创建并切换到分支：${name}`);
  } catch (error) {
    branchActionError.value = error instanceof Error ? error.message : "创建分支失败";
  } finally {
    branchBusy.value = false;
    branchBusyText.value = "";
  }
}

// 展开新建分支表单，可带入搜索框中已输入的名称。
function openCreatePanel(seed = "") {
  if (!hasCurrentBranch.value || branchLocked.value) return;
  branchCreating.value = true;
  branchActionError.value = "";
  newBranchName.value = seed || branchQuery.value.trim();
  void nextTick(() => createInputRef.value?.focus());
}

// 收起新建表单并回到搜索分支。
function cancelCreate() {
  branchCreating.value = false;
  branchActionError.value = "";
  void nextTick(() => searchInputRef.value?.focus());
}

// 搜索框回车：优先切到精确匹配或唯一匹配，只有完全无匹配时才按输入名新建。
function onSearchEnter() {
  const query = branchQuery.value.trim();
  if (!query || branchLocked.value) return;
  if (branches.value.includes(query)) {
    void switchToBranch(query);
    return;
  }
  const matches = filteredBranches.value;
  if (matches.length === 1 && matches[0].toLowerCase() === query.toLowerCase()) {
    void switchToBranch(matches[0]);
    return;
  }
  if (!matches.length && quickCreateName.value) void createBranch(query);
}
</script>

<template>
  <!-- 输入框底部的分支入口：点击打开本地分支列表，可切换或基于当前分支新建。 -->
  <span class="composer-meta-item branch-meta-item">
    <el-popover v-model:visible="branchOpen" placement="top" :width="316" trigger="click" popper-class="branch-popover">
      <template #reference>
        <button
          class="composer-branch-btn"
          type="button"
          :disabled="chat.loading"
          :title="triggerTitle"
          aria-label="切换或新建 Git 分支"
        >
          <span class="composer-branch-text">分支 {{ currentBranchDisplay }}</span>
          <el-icon class="composer-branch-caret" aria-hidden="true"><ArrowDown /></el-icon>
        </button>
      </template>
      <!-- 分支弹层：搜索过滤已有分支，底部提供基于当前分支的新建入口。 -->
      <div class="branch-pick">
        <div class="branch-pick-head">
          <strong>切换分支</strong>
          <span class="branch-pick-repo" :title="chat.workspace.cwd || ''">{{ repoName }}</span>
        </div>
        <div class="branch-pick-search">
          <el-icon aria-hidden="true"><Search /></el-icon>
          <input
            ref="searchInputRef"
            v-model="branchQuery"
            type="text"
            aria-label="搜索或输入新分支名"
            placeholder="搜索分支，或输入名称新建"
            :disabled="branchBusy"
            @keydown.enter.prevent="onSearchEnter"
            @keydown.esc.stop="branchOpen = false"
          />
        </div>
        <p v-if="branchBusyText" class="branch-pick-status">
          <el-icon class="branch-spin" aria-hidden="true"><Loading /></el-icon>{{ branchBusyText }}
        </p>
        <p v-if="branchError" class="branch-pick-error" role="alert">
          {{ branchError }}
          <button type="button" class="branch-error-retry" @click="loadBranches">重试</button>
        </p>
        <p v-else-if="branchActionError" class="branch-pick-error" role="alert">{{ branchActionError }}</p>
        <div class="branch-pick-list" role="listbox" aria-label="本地分支">
          <p v-if="branchLoading" class="branch-pick-empty">正在读取本地分支…</p>
          <template v-else-if="!branchError">
            <button
              v-for="name in filteredBranches"
              :key="name"
              type="button"
              role="option"
              :aria-selected="name === branchCurrent"
              :class="['branch-option', { current: name === branchCurrent }]"
              :disabled="branchLocked"
              :title="name === branchCurrent ? `${name}（当前分支）` : `切换到 ${name}`"
              @click="switchToBranch(name)"
            >
              <span class="branch-option-mark" aria-hidden="true">
                <el-icon v-if="name === branchCurrent"><Check /></el-icon>
              </span>
              <span class="branch-option-name">{{ name }}</span>
              <span v-if="name === branchCurrent" class="branch-option-tag">当前</span>
            </button>
            <p v-if="!filteredBranches.length && !quickCreateName" class="branch-pick-empty">
              {{ branchQuery.trim() ? "没有匹配的本地分支" : "当前仓库还没有本地分支" }}
            </p>
            <button
              v-if="quickCreateName"
              type="button"
              class="branch-quick-create"
              :disabled="branchLocked"
              :title="`基于当前分支 ${branchCurrent} 新建 ${quickCreateName}`"
              @click="createBranch(quickCreateName)"
            >
              <el-icon aria-hidden="true"><Plus /></el-icon>
              <span class="branch-quick-text">新建分支 <strong>{{ quickCreateName }}</strong></span>
              <small>基于 {{ branchCurrent }}</small>
            </button>
          </template>
        </div>
        <!-- 新建分支表单：明确以当前分支为基线并立即切换。 -->
        <div v-if="branchCreating" class="branch-create-panel">
          <div class="branch-create-title">
            <strong>新建分支</strong>
            <span class="branch-create-from">基于 {{ branchCurrent || currentBranchDisplay }}</span>
          </div>
          <input
            ref="createInputRef"
            v-model="newBranchName"
            type="text"
            aria-label="新分支名称"
            placeholder="例如 feature/my-task"
            :disabled="branchBusy"
            @keydown.enter.prevent="createBranch(newBranchName)"
            @keydown.esc.stop="cancelCreate"
          />
          <p class="branch-create-hint">从当前分支「{{ branchCurrent }}」创建并立即切换，未提交改动会保留在工作区。</p>
          <div class="branch-create-actions">
            <button type="button" class="branch-create-cancel" :disabled="branchBusy" @click="cancelCreate">取消</button>
            <button
              type="button"
              class="branch-create-submit"
              :disabled="branchLocked || !newBranchName.trim()"
              @click="createBranch(newBranchName)"
            >{{ branchBusy ? "创建中…" : "创建并切换" }}</button>
          </div>
        </div>
        <div v-else class="branch-pick-foot">
          <button
            type="button"
            class="branch-new-btn"
            :disabled="branchLocked || branchLoading || !hasCurrentBranch"
            :title="hasCurrentBranch ? `基于当前分支 ${branchCurrent} 新建并切换` : '当前处于分离 HEAD 状态，请先切换到已有分支'"
            @click="openCreatePanel()"
          >
            <el-icon aria-hidden="true"><Plus /></el-icon>
            <span>新建分支</span>
            <small v-if="hasCurrentBranch">基于 {{ branchCurrent }}</small>
            <small v-else>分离 HEAD 不可新建</small>
          </button>
        </div>
      </div>
    </el-popover>
  </span>
</template>
