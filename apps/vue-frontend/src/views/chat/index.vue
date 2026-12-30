<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { WarningFilled } from "@element-plus/icons-vue";
import ChatTimeline from "../../components/chat/chat-timeline.vue";
import ChatComposer from "../../components/chat/chat-composer.vue";
import TurnActivity from "../../components/chat/turn-activity.vue";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
const router = useRouter();
// 已有消息且达到阈值时提示压缩上下文。
const showContextBanner = computed(() => chat.contextPercent >= 80 && chat.thread.items.length > 0);

// 会话页保留查找、复制、任务详情与导出的快捷键。
function isInteractiveTabTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, button, a[href], summary, [contenteditable='true'], [role='button'], [role='menuitem'], [role='tab'], [role='option'], [role='switch'], [role='checkbox']"));
}

// 弹层打开时不抢占 Tab，交还给弹层自身的键盘焦点管理。
function hasVisibleOverlay() {
  return Boolean([...document.querySelectorAll(".el-overlay, .el-message-box, .palette-overlay, .memory-dialog, .settings-overlay")].some((el) => el.getClientRects().length > 0));
}

// 会话页保留查找、复制、任务详情、导出与下一步建议 Tab 填充快捷键。
function onKey(event: KeyboardEvent) {
  if (chat.paletteOpen || event.defaultPrevented || event.isComposing) return;
  const meta = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  // 焦点不在输入控件/按钮且无弹层时，Tab 直接把下一步建议填入输入框；自定义草稿保持原生 Tab 行为。
  if (event.key === "Tab" && !meta && !event.altKey) {
    if (chat.dialog || hasVisibleOverlay() || isInteractiveTabTarget(event.target)) return;
    if (chat.applyNextStepSuggestion(event.shiftKey ? -1 : 1)) event.preventDefault();
    return;
  }
  if (meta && key === "f" && chat.pluginEnabled("find")) {
    event.preventDefault();
    chat.openDialog("find");
  } else if (key === "escape" && chat.dialog === "find") {
    event.preventDefault();
    chat.openDialog(null);
  } else if (meta && key === "o") {
    event.preventDefault();
    void chat.copyLast("full");
  } else if (meta && key === "b" && !event.shiftKey) {
    event.preventDefault();
    chat.toggleInspector();
  } else if (meta && event.shiftKey && key === "b") {
    event.preventDefault();
    void chat.toggleBrowserPanel();
  } else if (meta && (key === "`" || event.code === "Backquote")) {
    event.preventDefault();
    chat.toggleTerminal();
  } else if (meta && event.shiftKey && key === "e") {
    event.preventDefault();
    chat.exportThread("markdown");
  }
}

// 仅在会话页面注册专用快捷键。
onMounted(() => window.addEventListener("keydown", onKey));
// 切换页面时释放会话快捷键。
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <section class="chat-main" aria-label="对话">
    <!-- 旧协作会话仍可从运行记录进入，普通聊天仅显示必要的上下文提醒。 -->
    <div v-if="chat.thread.workflow" class="setup-banner">
      <strong>AI 协作运行记录</strong>
      <button type="button" class="rail-new" @click="router.push({ path: '/workflows', query: { run: chat.thread.id } })">查看协作</button>
    </div>
    <div v-else-if="showContextBanner && chat.credentialsReady" class="context-banner">
      <span class="context-banner-text">
        <el-icon aria-hidden="true"><WarningFilled /></el-icon>
        <span>
          <strong>上下文已用 {{ chat.contextPercent }}%</strong>
          <em>{{ chat.compacting ? "正在压缩上下文…" : chat.autoCompact ? "达到 85% 会自动压缩历史" : "自动压缩已关闭，建议手动压缩" }}</em>
        </span>
      </span>
      <button type="button" class="chip on" :disabled="chat.loading || chat.compacting" @click="chat.compactThread()">{{ chat.compacting ? "压缩中…" : "压缩上下文" }}</button>
    </div>

    <!-- 消息区、实时改动进度和底部输入区；终端与浏览器在右侧工具栏中展示。 -->
    <ChatTimeline />
    <!-- 移动类操作的 5 秒撤销条（归档等）。 -->
    <div v-if="chat.undoToast" class="undo-toast">
      <span>{{ chat.undoToast.text }}</span>
      <button type="button" @click="chat.undoLastAction()">撤销</button>
    </div>
    <TurnActivity />
    <ChatComposer v-if="chat.thread.workflow?.status !== 'running'" />
  </section>
</template>
