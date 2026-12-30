<script setup lang="ts">
import { computed, type Component } from "vue";
import { Close, Compass, FolderOpened, List, Monitor } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { RightSidebarTool } from "../../lib/right-sidebar";
import TaskInspector from "./task-inspector.vue";
import BuiltInBrowserPanel from "./browser-panel.vue";
import TerminalPanel from "./terminal-panel.vue";
import WorkspaceFilesPanel from "./workspace-files-panel.vue";

// 右侧工具栏：统一承载任务、内置浏览器、内置终端与工作区文件，切换工具时保留终端会话与浏览器标签页。
const chat = useChatStore();

type RightSidebarToolItem = {
  id: RightSidebarTool;
  label: string;
  title: string;
  icon: Component;
};

const tools: RightSidebarToolItem[] = [
  { id: "tasks", label: "任务", title: "任务与进度 (Ctrl+B)", icon: List },
  { id: "browser", label: "浏览器", title: "内置浏览器 (Ctrl+Shift+B)", icon: Compass },
  { id: "terminal", label: "终端", title: "内置终端 (Ctrl+`)", icon: Monitor },
  { id: "files", label: "文件", title: "工作区文件", icon: FolderOpened },
];

// 待确认工具调用数量：任务工具页签上显示提醒角标。
const pendingCount = computed(() => chat.thread.items.filter((item) => item.kind === "tool" && item.text === "pending").length);
// 角标文案：超过九项时折叠为 9+，避免撑开页签。
const pendingBadge = computed(() => (pendingCount.value > 9 ? "9+" : String(pendingCount.value)));

// 选择右侧工具页：浏览器需先经主进程确保存在标签页，其余工具直接切换。
function selectTool(tool: RightSidebarTool) {
  if (chat.rightSidebarTool === tool) return;
  if (tool === "browser") {
    if (window.chatDesktop?.openBrowser) {
      void chat.openBrowserPanel().catch(() => {});
      return;
    }
    chat.openRightSidebarTool("browser");
    return;
  }
  chat.openRightSidebarTool(tool);
}
</script>

<template>
  <aside v-show="chat.rightSidebarOpen" id="right-sidebar" class="right-sidebar" aria-label="右侧工具栏">
    <!-- 顶部工具页签与收起按钮：任务、浏览器、终端、文件四选一。 -->
    <header class="right-sidebar-head">
      <div class="right-sidebar-tools" role="tablist" aria-label="右侧工具">
        <button
          v-for="tool in tools"
          :key="tool.id"
          type="button"
          role="tab"
          class="right-sidebar-tab"
          :class="{ active: chat.rightSidebarTool === tool.id }"
          :aria-selected="chat.rightSidebarTool === tool.id"
          :aria-controls="`right-sidebar-${tool.id}`"
          :title="tool.title"
          @click="selectTool(tool.id)"
        >
          <el-icon aria-hidden="true"><component :is="tool.icon" /></el-icon>
          <span>{{ tool.label }}</span>
          <i v-if="tool.id === 'tasks' && pendingCount" class="right-sidebar-badge" :title="`${pendingCount} 项待确认`">{{ pendingBadge }}</i>
          <i v-else-if="tool.id === 'browser' && chat.browserState.loading" class="right-sidebar-dot" aria-label="页面加载中"></i>
        </button>
      </div>
      <button
        type="button"
        class="right-sidebar-close"
        aria-label="收起右侧工具栏"
        title="收起右侧工具栏"
        @click="chat.closeRightSidebar()"
      ><el-icon aria-hidden="true"><Close /></el-icon></button>
    </header>

    <!-- 工具内容区：任务、浏览器与文件按当前工具挂载；终端保持挂载以保留 PTY 会话。 -->
    <div class="right-sidebar-body">
      <div v-if="chat.rightSidebarTool === 'tasks'" id="right-sidebar-tasks" class="right-sidebar-pane" role="tabpanel" aria-label="任务与进度">
        <TaskInspector embedded />
      </div>
      <div v-if="chat.rightSidebarTool === 'browser'" id="right-sidebar-browser" class="right-sidebar-pane" role="tabpanel" aria-label="内置浏览器">
        <BuiltInBrowserPanel />
      </div>
      <div v-if="chat.rightSidebarTool === 'files'" id="right-sidebar-files" class="right-sidebar-pane" role="tabpanel" aria-label="工作区文件">
        <WorkspaceFilesPanel />
      </div>
      <div v-show="chat.rightSidebarTool === 'terminal'" id="right-sidebar-terminal" class="right-sidebar-pane" role="tabpanel" aria-label="内置终端">
        <TerminalPanel />
      </div>
    </div>
  </aside>
</template>

<style scoped>
/* 右侧工具栏外壳：统一宽度、边框与背景，各工具页填满内容区。 */
.right-sidebar {
  display: flex;
  width: clamp(360px, 42%, 600px);
  flex: 0 0 clamp(360px, 42%, 600px);
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-left: 1px solid color-mix(in srgb, var(--line) 78%, transparent);
  background: var(--bg-2);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--accent-2) 8%, var(--bg-2)), var(--bg-2) 150px);
}
.right-sidebar-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  height: 40px;
  padding: 0 6px 0 8px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  background: color-mix(in srgb, var(--surface) 28%, transparent);
}
.right-sidebar-tools {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.right-sidebar-tools::-webkit-scrollbar {
  display: none;
}
.right-sidebar-tab {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  height: 28px;
  margin-right: 2px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 12px;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.right-sidebar-tab .el-icon {
  margin-right: 4px;
  font-size: 14px;
}
.right-sidebar-tab:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.right-sidebar-tab.active {
  border-color: color-mix(in srgb, var(--accent-2) 28%, var(--line));
  background: color-mix(in srgb, var(--accent-2) 10%, var(--surface));
  color: var(--ink);
  font-weight: 600;
}
.right-sidebar-tab.active .el-icon {
  color: var(--accent-2);
}
.right-sidebar-badge {
  min-width: 14px;
  height: 14px;
  margin-left: 4px;
  padding: 0 3px;
  border-radius: 999px;
  background: var(--danger);
  color: #fff;
  font-size: 9.5px;
  font-style: normal;
  line-height: 14px;
  text-align: center;
}
.right-sidebar-dot {
  width: 6px;
  height: 6px;
  margin-left: 4px;
  border-radius: 50%;
  background: var(--accent-2);
  animation: right-sidebar-pulse 1.1s ease-in-out infinite;
}
.right-sidebar-close {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  margin-left: 4px;
  place-items: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
}
.right-sidebar-close:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.right-sidebar-body {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.right-sidebar-pane {
  display: flex;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
@keyframes right-sidebar-pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1); }
}
@media (max-width: 1100px) {
  .right-sidebar {
    width: 360px;
    flex-basis: 360px;
  }
}
@media (max-width: 860px) {
  .right-sidebar {
    width: 330px;
    flex-basis: 330px;
  }
  .right-sidebar-tab {
    padding: 0 6px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .right-sidebar-dot {
    animation: none;
  }
}
</style>
