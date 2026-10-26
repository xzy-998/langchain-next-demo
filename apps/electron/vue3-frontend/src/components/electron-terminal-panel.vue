<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { CloseBold, DocumentCopy, FullScreen, RefreshRight } from "@element-plus/icons-vue";
import baseButton from "./reference/BaseButton/index.vue";
import electronInteractiveTerminal from "./electron-interactive-terminal.vue";
import { getStoredTerminalHeight, getTerminalHeight, terminalDefaultHeight } from "../utils/terminal-panel-size";
import { diagnoseTaskLogs, findLastErrorIndex, findLogMatches } from "../utils/log-search";

const terminalHeightStorageKey = "electron-terminal-height";
interface interactiveTerminalExpose {
  restartTerminal: () => Promise<void>;
  clearScreen: () => void;
  focusTerminal: () => void;
}

const props = defineProps<{
  title: string;
  logs: string[];
  status: string;
  taskId: string;
  failed: boolean;
  cancellable: boolean;
  emptyText: string;
  project: projectProfile | null;
}>();

const emit = defineEmits<{ copy: []; clear: []; cancel: []; retry: []; }>();
const expanded = ref(false);
const activeView = ref<"terminal" | "logs">("terminal");
const panelElement = ref<HTMLElement | null>(null);
const logElement = ref<HTMLElement | null>(null);
const terminalRef = ref<interactiveTerminalExpose | null>(null);
const terminalCwd = ref("");
const dragging = ref(false);
const dragStartY = ref(0);
const dragStartHeight = ref(terminalDefaultHeight);
const panelHeight = ref(terminalDefaultHeight);
const logQuery = ref("");
const highlightIndex = ref(-1);
let resizeFrame = 0;

// 返回面板当前可用高度，用于限制拖动上限。
const availableHeight = computed(() => panelElement.value?.parentElement?.clientHeight || window.innerHeight - 48);

// 返回任务日志标签是否需要显示运行状态。
const taskRunning = computed(() => props.status === "running");

// 返回终端当前状态对应的中文标签。
const statusLabel = computed(() => ({ idle: "等待任务", running: "运行中", success: "执行成功", failed: "执行失败", cancelled: "已取消" }[props.status] || props.status));

// 返回工具栏中部说明文字。
const toolbarMeta = computed(() => {
  if (activeView.value === "terminal") {
    return `${props.project?.displayName || props.project?.name || "交互终端"} · ${terminalCwd.value || props.project?.root || ""}`.replace(/ · $/, "");
  }
  return `${props.title} · ${props.taskId} · ${statusLabel.value}`;
});

// 判断当前是否为手机宽度，该宽度下禁用拖动。
function isCompactViewport() {
  return window.matchMedia("(max-width: 760px)").matches;
}

// 将当前高度限制在允许范围内。
function clampPanelHeight() {
  if (expanded.value || isCompactViewport()) return;
  panelHeight.value = getTerminalHeight(panelHeight.value, availableHeight.value);
}

// 计算当前搜索词命中的日志行。
const logMatches = computed(() => findLogMatches(props.logs, logQuery.value));

// 仅在任务失败后解释日志，避免把运行中已自动修复的错误当作最终故障。
const errorDiagnosis = computed(() => props.status === "failed" ? diagnoseTaskLogs(props.logs) : null);

// 切换到日志视图并滚动到指定原始日志。
async function jumpToIndex(index: number) {
  highlightIndex.value = index;
  activeView.value = "logs";
  await nextTick();
  const node = logElement.value?.querySelector(`[data-log-index="${index}"]`);
  if (node instanceof HTMLElement) node.scrollIntoView({ block: "center" });
}

// 定位最近的具体错误信息。
function jumpLastError() {
  const index = findLastErrorIndex(props.logs);
  if (index < 0) return;
  void jumpToIndex(index);
}

// 将最终高度写入本地存储。
function persistHeight() {
  localStorage.setItem(terminalHeightStorageKey, String(panelHeight.value));
}

// 开始记录拖动起点和当前面板高度。
function startResize(event: PointerEvent) {
  if (isCompactViewport() || expanded.value) return;
  event.preventDefault();
  dragging.value = true;
  dragStartY.value = event.clientY;
  dragStartHeight.value = panelHeight.value;
  document.body.style.cursor = "ns-resize";
  document.body.style.userSelect = "none";
  window.addEventListener("pointermove", handleResize);
  window.addEventListener("pointerup", stopResize);
}

// 根据指针纵向位移更新终端高度。
function handleResize(event: PointerEvent) {
  if (!dragging.value) return;
  const nextHeight = getTerminalHeight(dragStartHeight.value + dragStartY.value - event.clientY, availableHeight.value);
  if (resizeFrame) cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    panelHeight.value = nextHeight;
    resizeFrame = 0;
  });
}

// 结束拖动并持久化最终高度。
function stopResize() {
  if (!dragging.value) return;
  dragging.value = false;
  document.body.style.cursor = "";
  document.body.style.userSelect = "";
  if (resizeFrame) {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
  }
  persistHeight();
  window.removeEventListener("pointermove", handleResize);
  window.removeEventListener("pointerup", stopResize);
}

// 双击拖动条恢复默认高度。
function resetHeight() {
  if (isCompactViewport() || expanded.value) return;
  panelHeight.value = getTerminalHeight(terminalDefaultHeight, availableHeight.value);
  persistHeight();
}

// 切换交互终端和任务日志两个真实视图。
function selectView(view: "terminal" | "logs") {
  activeView.value = view;
  if (view === "terminal") void nextTick(() => terminalRef.value?.focusTerminal());
}

function clearInteractiveTerminal() {
  terminalRef.value?.clearScreen();
}

function restartInteractiveTerminal() {
  void terminalRef.value?.restartTerminal();
}

function rememberTerminalCwd(session: electronTerminalSession) {
  terminalCwd.value = session.cwd;
}

watch(() => props.logs, async () => {
  await nextTick();
  if (logElement.value) logElement.value.scrollTop = logElement.value.scrollHeight;
}, { deep: true });

// 工作台按钮开始执行任务时切到任务日志，避免把交互终端里的项目命令误当成同一条输出。
watch(() => props.status, (status, previous) => {
  if (status === "running" && previous !== "running") activeView.value = "logs";
});

watch(() => props.project?.id, () => {
  terminalCwd.value = props.project?.root || "";
}, { immediate: true });

onMounted(() => {
  panelHeight.value = getStoredTerminalHeight(localStorage.getItem(terminalHeightStorageKey), availableHeight.value);
  window.addEventListener("resize", clampPanelHeight);
});

onUnmounted(() => {
  window.removeEventListener("resize", clampPanelHeight);
  window.removeEventListener("pointermove", handleResize);
  window.removeEventListener("pointerup", stopResize);
  document.body.style.cursor = "";
  document.body.style.userSelect = "";
  if (resizeFrame) cancelAnimationFrame(resizeFrame);
});
</script>

<template>
  <section
    ref="panelElement"
    :class="['electron-terminal', { expanded, dragging }]"
    :style="expanded ? undefined : { height: `${panelHeight}px` }"
  >
    <div
      class="terminal-resize-handle"
      role="separator"
      aria-orientation="horizontal"
      aria-label="调整终端高度"
      @pointerdown="startResize"
      @dblclick="resetHeight"
    />
    <header class="terminal-toolbar">
      <div class="terminal-view-switch" role="tablist" aria-label="终端视图">
        <button
          :class="['terminal-view-button', { active: activeView === 'terminal' }]"
          type="button"
          role="tab"
          :aria-selected="activeView === 'terminal'"
          @click="selectView('terminal')"
        >交互终端</button>
        <button
          :class="['terminal-view-button', { active: activeView === 'logs' }]"
          type="button"
          role="tab"
          :aria-selected="activeView === 'logs'"
          @click="selectView('logs')"
        >
          任务日志
          <span v-if="taskRunning" class="terminal-running-mark" aria-label="任务运行中"></span>
        </button>
      </div>
      <span>{{ toolbarMeta }}</span>
      <div class="terminal-actions">
        <template v-if="activeView === 'terminal'">
          <el-tooltip content="重新启动终端"><base-button text :icon="RefreshRight" aria-label="重新启动终端" :disabled="!project" @click="restartInteractiveTerminal" /></el-tooltip>
          <base-button text :disabled="!project" @click="clearInteractiveTerminal">清屏</base-button>
        </template>
        <template v-else>
          <input v-model="logQuery" class="terminal-search" placeholder="搜索日志" aria-label="搜索日志" />
          <base-button text :disabled="logs.length === 0" @click="jumpLastError">跳到错误</base-button>
          <el-tooltip v-if="failed || status === 'cancelled'" :content="status === 'cancelled' ? '从头开始' : '重新执行'"><base-button text :icon="RefreshRight" :aria-label="status === 'cancelled' ? '从头开始' : '重新执行'" @click="emit('retry')" /></el-tooltip>
          <el-tooltip v-if="status === 'running' && cancellable" content="取消当前任务"><base-button text :icon="CloseBold" aria-label="取消当前任务" @click="emit('cancel')" /></el-tooltip>
          <el-tooltip content="复制日志"><base-button text :icon="DocumentCopy" aria-label="复制日志" :disabled="logs.length === 0" @click="emit('copy')" /></el-tooltip>
          <base-button text :disabled="logs.length === 0" @click="emit('clear')">一键删除</base-button>
        </template>
        <el-tooltip :content="expanded ? '收起终端' : '展开终端'"><base-button text :icon="FullScreen" :aria-label="expanded ? '收起终端' : '展开终端'" @click="expanded = !expanded" /></el-tooltip>
      </div>
    </header>
    <div class="terminal-workspace">
      <electron-interactive-terminal
        v-if="project"
        :key="project.id"
        ref="terminalRef"
        v-show="activeView === 'terminal'"
        :project="project"
        :active="activeView === 'terminal'"
        @ready="rememberTerminalCwd"
      />
      <div v-else-if="activeView === 'terminal'" class="terminal-empty-state">
        <span>请先选择项目后再使用交互终端</span>
      </div>
      <div v-show="activeView === 'logs'" ref="logElement" class="terminal-output" aria-live="polite">
        <span v-if="logs.length === 0">{{ emptyText }}</span>
        <p
          v-for="(line, index) in logs"
          :key="`${index}-${line}`"
          :data-log-index="index"
          :class="{ 'log-hit': logMatches.some((item) => item.index === index), 'log-active': highlightIndex === index }"
        >{{ line }}</p>
        <section v-if="errorDiagnosis" class="terminal-error-guide" aria-label="任务错误说明">
          <strong>任务失败说明</strong>
          <p><b>报错原因：</b>{{ errorDiagnosis.reason }}</p>
          <p><b>解决办法：</b>{{ errorDiagnosis.solution }}</p>
          <details>
            <summary>原始错误</summary>
            <p>{{ errorDiagnosis.original }}</p>
          </details>
        </section>
      </div>
    </div>
  </section>
</template>
