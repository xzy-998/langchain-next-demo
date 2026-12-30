<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Document, FolderOpened, Refresh, Search } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { WorkspaceFile } from "../../lib/workspace-host";

// 工作区文件工具页：只读浏览工作区文件列表与文本内容，支持搜索、刷新与桌面端定位。
const chat = useChatStore();
const query = ref("");
const selectedPath = ref("");
const preview = ref("");
const previewLoading = ref(false);
const previewError = ref("");
const refreshing = ref(false);
let readSeq = 0;

// 按路径与文件名过滤工作区文件，输入目录路径时同时保留其子文件。
const filteredFiles = computed(() => {
  const needle = query.value.trim().toLowerCase();
  const files = chat.workspaceFiles;
  if (!needle) return files;
  return files.filter((file) => file.path.toLowerCase().includes(needle) || file.name.toLowerCase().includes(needle));
});

// 刷新工作区状态与文件列表；当前选中文件若已不存在则清空预览。
async function refreshFiles() {
  if (refreshing.value) return;
  refreshing.value = true;
  try {
    await chat.refreshWorkspace();
  } finally {
    refreshing.value = false;
  }
  if (selectedPath.value && !chat.workspaceFiles.some((file) => !file.directory && file.path === selectedPath.value)) {
    clearSelection();
  }
}

// 清空当前文件选择与预览内容。
function clearSelection() {
  readSeq += 1;
  selectedPath.value = "";
  preview.value = "";
  previewError.value = "";
  previewLoading.value = false;
}

// 选择文件并读取文本预览；目录行转为按目录路径筛选列表。
async function selectFile(file: WorkspaceFile) {
  if (file.directory) {
    query.value = file.path;
    return;
  }
  selectedPath.value = file.path;
  const seq = readSeq + 1;
  readSeq = seq;
  previewLoading.value = true;
  previewError.value = "";
  try {
    const content = await chat.workspace.readFile(file.path);
    if (seq !== readSeq) return;
    preview.value = content;
  } catch (error) {
    if (seq !== readSeq) return;
    preview.value = "";
    previewError.value = error instanceof Error ? error.message : "读取文件失败";
  } finally {
    if (seq === readSeq) previewLoading.value = false;
  }
}

onMounted(() => {
  // 首次打开文件工具时刷新列表，确保展示最近的工作区文件。
  if (chat.workspace.available) void refreshFiles();
});
</script>

<template>
  <section class="files-panel" aria-label="工作区文件">
    <!-- 头部：工作区根目录与刷新按钮。 -->
    <header class="files-head">
      <span class="files-head-icon" aria-hidden="true"><el-icon><FolderOpened /></el-icon></span>
      <div class="files-head-meta">
        <strong>工作区文件</strong>
        <span :title="chat.workspace.cwd || '未设置工作区'">{{ chat.workspace.cwd || (chat.workspace.available ? "默认工作区" : "未设置工作区") }}</span>
      </div>
      <button
        type="button"
        class="files-refresh"
        :disabled="refreshing || !chat.workspace.available"
        aria-label="刷新文件列表"
        title="刷新文件列表"
        @click="refreshFiles"
      ><el-icon :class="{ spinning: refreshing }" aria-hidden="true"><Refresh /></el-icon></button>
    </header>

    <!-- 工作区不可用提示 -->
    <div v-if="!chat.workspace.available" class="files-empty files-empty-main">{{ chat.workspace.hint || "工作区未接入" }}</div>

    <template v-else>
      <!-- 搜索过滤：本地过滤已加载的文件列表 -->
      <label class="files-search">
        <el-icon aria-hidden="true"><Search /></el-icon>
        <input v-model="query" type="search" placeholder="搜索文件路径或名称" aria-label="搜索工作区文件" />
        <span class="files-count">{{ filteredFiles.length }} 项</span>
      </label>

      <!-- 文件列表与只读预览上下分栏 -->
      <div class="files-body">
        <div class="files-list" role="list">
          <div v-if="!filteredFiles.length" class="files-empty">{{ chat.workspaceFiles.length ? "没有匹配的文件" : "工作区没有可显示的文件" }}</div>
          <button
            v-for="file in filteredFiles"
            :key="file.path"
            type="button"
            class="files-row"
            :class="{ active: file.path === selectedPath, directory: file.directory }"
            role="listitem"
            :title="file.path"
            @click="selectFile(file)"
          >
            <el-icon aria-hidden="true"><FolderOpened v-if="file.directory" /><Document v-else /></el-icon>
            <span class="files-row-text">
              <strong>{{ file.name }}</strong>
              <em>{{ file.path }}</em>
            </span>
          </button>
        </div>

        <div class="files-preview">
          <template v-if="selectedPath">
            <header class="files-preview-head">
              <span :title="selectedPath">{{ selectedPath }}</span>
              <button type="button" class="files-reveal" title="在文件夹中显示" @click="chat.revealWorkspaceFile(selectedPath)">定位</button>
            </header>
            <div v-if="previewLoading" class="files-empty">正在读取文件…</div>
            <div v-else-if="previewError" class="files-empty files-error" role="alert">{{ previewError }}</div>
            <pre v-else class="files-code">{{ preview }}</pre>
          </template>
          <div v-else class="files-empty">选择左侧文件查看文本内容</div>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
/* 文件工具页填满右侧栏内容区，列表与预览上下分区，各自滚动。 */
.files-panel {
  display: flex;
  width: 100%;
  height: 100%;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--bg-2);
}
.files-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 9px 10px 8px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
}
.files-head-icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  margin-right: 8px;
  place-items: center;
  border-radius: 8px;
  background: color-mix(in srgb, var(--accent-2) 12%, var(--surface));
  color: var(--accent-2);
  font-size: 15px;
}
.files-head-meta {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}
.files-head-meta strong {
  color: var(--ink);
  font-size: 12.5px;
  font-weight: 650;
}
.files-head-meta span {
  margin-top: 1px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10.5px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.files-refresh {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  margin-left: 6px;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
}
.files-refresh:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--ink);
}
.files-refresh:disabled {
  opacity: 0.45;
}
.files-refresh .spinning {
  animation: files-spin 0.9s linear infinite;
}
.files-search {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  height: 30px;
  margin: 8px 10px 6px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--muted);
}
.files-search:focus-within {
  border-color: color-mix(in srgb, var(--accent-2) 50%, var(--line));
}
.files-search .el-icon {
  flex: 0 0 auto;
  margin-right: 5px;
  font-size: 13px;
}
.files-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: 12px;
}
.files-count {
  flex: 0 0 auto;
  margin-left: 6px;
  color: var(--muted);
  font-size: 10.5px;
  white-space: nowrap;
}
.files-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.files-list {
  flex: 0 1 42%;
  min-height: 90px;
  overflow: auto;
  padding: 0 6px 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent);
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ink) 18%, transparent) transparent;
}
.files-row {
  display: flex;
  width: 100%;
  align-items: center;
  min-width: 0;
  margin-bottom: 2px;
  padding: 5px 7px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--ink);
  text-align: left;
}
.files-row:hover {
  background: var(--surface-2);
}
.files-row.active {
  border-color: color-mix(in srgb, var(--accent-2) 30%, var(--line));
  background: color-mix(in srgb, var(--accent-2) 10%, var(--surface));
}
.files-row.directory {
  color: var(--muted);
}
.files-row .el-icon {
  flex: 0 0 auto;
  margin-right: 7px;
  color: var(--accent-2);
  font-size: 14px;
}
.files-row.directory .el-icon {
  color: var(--warn);
}
.files-row-text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}
.files-row-text strong {
  overflow: hidden;
  font-size: 12px;
  font-weight: 550;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.files-row-text em {
  margin-top: 1px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10.5px;
  font-style: normal;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.files-preview {
  display: flex;
  flex: 1 1 58%;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.files-preview-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 6px 8px 6px 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 55%, transparent);
  background: color-mix(in srgb, var(--surface) 45%, transparent);
}
.files-preview-head span {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--muted);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.files-reveal {
  flex: 0 0 auto;
  margin-left: 8px;
  padding: 2px 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--surface);
  color: var(--muted);
  font: inherit;
  font-size: 11px;
}
.files-reveal:hover {
  border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
  color: var(--ink);
}
.files-code {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 10px 12px;
  overflow: auto;
  background: color-mix(in srgb, var(--bg-2) 58%, transparent);
  color: var(--ink);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ink) 18%, transparent) transparent;
}
.files-empty {
  padding: 18px 12px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}
.files-empty-main {
  margin: auto 0;
  padding: 24px 18px;
}
.files-error {
  color: var(--danger);
}
@keyframes files-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .files-refresh .spinning {
    animation: none;
  }
}
</style>
