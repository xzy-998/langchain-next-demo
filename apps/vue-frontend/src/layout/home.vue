<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import DesktopTitleBar from "./desktop-title-bar.vue";
import ActivityRail from "./activity-rail.vue";
import StatusLine from "./status-line.vue";
import InboxSidebar from "../components/chat/inbox-sidebar.vue";
import TaskInspector from "../components/chat/task-inspector.vue";
import CommandPalette from "../components/chat/command-palette.vue";
import ChatDialogs from "../components/chat/chat-dialogs.vue";
import { useChatStore } from "../stores/chat";
import { useAutomationsStore } from "../stores/automations";
import { cacheReady, cacheError, retryChatCache } from "../lib/chat-cache";

const chat = useChatStore();
const automations = useAutomationsStore();
const route = useRoute();
// 仅会话页面按用户选择展示任务详情，其他页面保持单一内容区。
const showInspector = computed(() => route.path === "/chat" && chat.inspectorOpen);

// 读取失败时重新加载原始缓存；保存失败时保留当前页面并重试待保存内容。
function retryCache() {
  if (!cacheReady.value) window.location.reload();
  else void retryChatCache();
}

function onKey(event: KeyboardEvent) {
  // 缓存读取失败时暂停全局会话快捷键，等待用户重新读取。
  if (!cacheReady.value) return;
  const meta = event.ctrlKey || event.metaKey;
  const target = event.target as HTMLElement | null;
  const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
  if (meta && event.key.toLowerCase() === "k") {
    event.preventDefault();
    chat.togglePalette();
  }
  if (meta && event.key.toLowerCase() === "\\") {
    event.preventDefault();
    void (window.location.hash = "#/dashboard");
  }
  if (meta && event.key === ",") {
    event.preventDefault();
    void (window.location.hash = "#/settings");
  }
  if (meta && event.key.toLowerCase() === "n" && !event.shiftKey) {
    event.preventDefault();
    chat.newThread();
    void (window.location.hash = "#/chat");
  }
  if (meta && event.key.toLowerCase() === "l") {
    event.preventDefault();
    chat.focusComposer();
    void (window.location.hash = "#/chat");
  }
  if (meta && event.key === "[") {
    event.preventDefault();
    chat.toggleSidebar();
  }
  if (event.key === "Escape" && chat.paletteOpen) {
    event.preventDefault();
    chat.togglePalette(false);
  }
  if (!typing && !meta && event.key === "/") {
    event.preventDefault();
    chat.input = "/";
    chat.focusComposer();
    void (window.location.hash = "#/chat");
  }
}

// 宿主挂载后注册快捷键，并启动不阻塞首屏的唯一自动化轮询。
onMounted(() => { window.addEventListener("keydown", onKey); automations.start(); });
// 离开宿主时同时释放快捷键、自动化轮询和未完成的界面请求。
onUnmounted(() => { window.removeEventListener("keydown", onKey); automations.stop(); });
</script>

<template>
  <div class="app-shell workspace-shell" :class="{ maximized: chat.maximized && chat.isElectron, web: !chat.isElectron }" :data-density="chat.density">
    <DesktopTitleBar v-if="chat.isElectron" />
    <!-- 缓存异常提示：读取失败时不开放会话操作，避免空数据覆盖原文件。 -->
    <el-alert v-if="cacheError" :title="cacheReady ? '会话尚未保存，请重试后再关闭' : '会话缓存读取失败'" type="error" :closable="false" show-icon>
      <p>{{ cacheError }}</p>
      <button type="button" class="chip" @click="retryCache">{{ cacheReady ? "重试保存" : "重新读取" }}</button>
    </el-alert>
    <div v-if="cacheReady" class="app-body">
      <!-- 导航与最近会话共用一个侧栏，页面切换时保留会话入口。 -->
      <ActivityRail><InboxSidebar v-if="!chat.sidebarCollapsed" /></ActivityRail>
      <main class="content-area">
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="route.fullPath" />
        </router-view>
      </main>
      <TaskInspector v-if="showInspector" />
    </div>
    <StatusLine v-if="cacheReady" />
    <CommandPalette v-if="cacheReady" />
    <ChatDialogs v-if="cacheReady" />
  </div>
</template>
