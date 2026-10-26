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

const chat = useChatStore();
const route = useRoute();
const showInbox = computed(() => (route.path === "/chat" || route.path === "/dashboard") && !chat.sidebarCollapsed);
const showInspector = computed(() => route.path === "/chat" && chat.inspectorOpen);
const showInboxToggle = computed(() => route.path === "/chat" || route.path === "/dashboard");

function onKey(event: KeyboardEvent) {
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

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="app-shell" :class="{ maximized: chat.maximized && chat.isElectron, web: !chat.isElectron }" :data-density="chat.density">
    <DesktopTitleBar v-if="chat.isElectron" />
    <div class="app-body">
      <ActivityRail />
      <InboxSidebar v-if="showInbox" />
      <button
        v-else-if="showInboxToggle"
        type="button"
        class="sidebar-reveal"
        title="展开会话列表 Ctrl+["
        aria-label="展开会话列表"
        @click="chat.toggleSidebar()"
      >
        会话
      </button>
      <main class="content-area">
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="route.fullPath" />
        </router-view>
      </main>
      <TaskInspector v-if="showInspector" />
    </div>
    <StatusLine />
    <CommandPalette />
    <ChatDialogs />
  </div>
</template>
