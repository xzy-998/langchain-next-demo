<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, watch } from "vue";
import { ArrowLeft, EditPen, Promotion, Search } from "@element-plus/icons-vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import InjectedTitleBar from "./injected-title-bar.vue";
import ActivityRail from "./activity-rail.vue";
import InboxSidebar from "../components/chat/inbox-sidebar.vue";
import { useChatStore } from "../stores/chat";
import { useAutomationsStore } from "../stores/automations";
import { cacheReady, cacheError, retryChatCache } from "../lib/chat-cache";

const TaskInspector = defineAsyncComponent(() => import("../components/chat/task-inspector.vue"));
const CommandPalette = defineAsyncComponent(() => import("../components/chat/command-palette.vue"));
const ChatDialogs = defineAsyncComponent(() => import("../components/chat/chat-dialogs.vue"));
const MemoryManager = defineAsyncComponent(() => import("../components/chat/memory-manager.vue"));

const chat = useChatStore();
const automations = useAutomationsStore();
const route = useRoute();
const router = useRouter();

// 会话页显示当前标题，模型配置和其他独立页面显示路由标题。
const toolbarTitle = computed(() => route.name === "chat" ? chat.thread.title : route.meta.title);

// 读取失败时重新加载原始缓存；保存失败时保留当前页面并重试待保存内容。
function retryCache() {
  if (!cacheReady.value) window.location.reload();
  else void retryChatCache();
}

// 会话搜索快捷键改为打开命令面板，面板内含会话列表分组。
watch(() => chat.focusThreadSearch, () => {
  chat.togglePalette(true);
});

// 处理会话与模型配置快捷键，编辑器已处理的按键交还给编辑器。
function onKey(event: KeyboardEvent) {
  if (!cacheReady.value || event.defaultPrevented || event.isComposing) return;
  const meta = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (meta && key === "k") {
    event.preventDefault();
    chat.togglePalette();
    return;
  }
  if (chat.paletteOpen) {
    if (key === "escape") chat.togglePalette(false);
    return;
  }
  if (meta && key === ",") {
    event.preventDefault();
    void router.push("/model");
  } else if (meta && key === "\\") {
    event.preventDefault();
    void router.push("/dashboard");
  } else if (meta && key === "n" && !event.shiftKey) {
    event.preventDefault();
    chat.newThread();
    void router.push("/chat");
  } else if (meta && key === "l") {
    event.preventDefault();
    chat.focusComposer();
    void router.push("/chat");
  } else if (!meta && key === "/") {
    const target = event.target as HTMLElement | null;
    if (target?.matches("input, textarea") || target?.isContentEditable) return;
    event.preventDefault();
    chat.input = "/";
    chat.focusComposer();
    void router.push("/chat");
  }
}

// 注册键盘快捷键并维持原有自动化任务同步。
onMounted(() => {
  window.addEventListener("keydown", onKey);
  automations.start();
});

// 离开宿主时释放监听和自动化轮询。
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  automations.stop();
});
</script>

<template>
  <div class="app-shell workspace-shell" :class="{ web: !chat.isElectron }" :data-density="chat.density">
    <InjectedTitleBar v-if="chat.isElectron" />
    <!-- 缓存读取失败时暂停会话操作，避免覆盖原数据。 -->
    <el-alert v-if="cacheError" :title="cacheReady ? '会话尚未保存，请重试后再关闭' : '会话缓存读取失败'" type="error" :closable="false" show-icon>
      <p>{{ cacheError }}</p>
      <button type="button" class="chip" @click="retryCache">{{ cacheReady ? "重试保存" : "重新读取" }}</button>
    </el-alert>

    <div v-if="cacheReady" class="app-body">
      <!-- 左侧图标导航栏与会话侧栏常驻显示，任何页面和操作都不折叠隐藏。 -->
      <ActivityRail />
      <InboxSidebar />

      <!-- 悬浮顶栏与主内容。 -->
      <div class="workspace-main">
        <header class="workspace-toolbar">
          <h1 class="workspace-title" :title="String(toolbarTitle)">{{ toolbarTitle }}</h1>
          <template v-if="route.name === 'chat'">
            <!-- 常用动作直接放图标；置顶/归档/删除等在侧栏行内与右键菜单里。 -->
            <button type="button" class="workspace-icon" aria-label="查找消息" title="查找消息" @click="chat.openDialog('find')">
              <el-icon aria-hidden="true"><Search /></el-icon>
            </button>
            <button type="button" class="workspace-icon" aria-label="重命名会话" title="重命名会话" @click="chat.renameThread()">
              <el-icon aria-hidden="true"><EditPen /></el-icon>
            </button>
          </template>
          <button
            v-if="route.name === 'chat'"
            type="button"
            class="workspace-icon"
            aria-label="分享会话"
            title="导出会话 Markdown"
            @click="chat.exportThread('markdown')"
          ><el-icon aria-hidden="true"><Promotion /></el-icon></button>
          <RouterLink v-else class="workspace-icon" to="/chat" aria-label="返回聊天" title="返回聊天">
            <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
          </RouterLink>
        </header>

        <div class="workspace-content">
          <main class="content-area" :class="{ 'is-chat': route.name === 'chat' }">
            <router-view v-slot="{ Component }">
              <component :is="Component" :key="route.fullPath" />
            </router-view>
          </main>
          <TaskInspector v-if="route.name === 'chat' && chat.inspectorOpen" />
        </div>
      </div>
    </div>
    <!-- 辅助面板在首次使用时加载。 -->
    <CommandPalette v-if="cacheReady && chat.paletteOpen" />
    <ChatDialogs v-if="cacheReady && chat.dialog && chat.dialog !== 'find'" />
    <MemoryManager v-if="cacheReady" />
  </div>
</template>
