<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { ArrowLeft, MoreFilled, Operation, Promotion } from "@element-plus/icons-vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import DesktopTitleBar from "./desktop-title-bar.vue";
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
const sidebarToggle = ref<HTMLButtonElement>();
const narrow = ref(window.innerWidth <= 760);
const mobileSidebarOpen = ref(false);

// 窄屏默认为全宽对话，独立记录抽屉状态，避免覆盖桌面侧栏偏好。
const sidebarVisible = computed(() => narrow.value ? mobileSidebarOpen.value : !chat.sidebarCollapsed);
// 会话页显示当前标题，模型配置和其他独立页面显示路由标题。
const toolbarTitle = computed(() => route.name === "chat" ? chat.thread.title : route.meta.title);

// 读取失败时重新加载原始缓存；保存失败时保留当前页面并重试待保存内容。
function retryCache() {
  if (!cacheReady.value) window.location.reload();
  else void retryChatCache();
}

// 跟随窗口宽度切换侧栏形态，恢复宽屏时关闭移动抽屉。
function updateViewport() {
  narrow.value = window.innerWidth <= 760;
  if (!narrow.value) mobileSidebarOpen.value = false;
}

// 关闭临时抽屉，取消操作时把键盘焦点还给触发按钮。
function closeMobileSidebar(restoreFocus = false) {
  if (!mobileSidebarOpen.value) return;
  mobileSidebarOpen.value = false;
  if (restoreFocus) void nextTick(() => sidebarToggle.value?.focus());
}

// 宽屏收起常驻侧栏，窄屏打开抽屉并将焦点移入侧栏。
function toggleSidebar() {
  if (!narrow.value) {
    chat.toggleSidebar();
    return;
  }
  if (mobileSidebarOpen.value) closeMobileSidebar(true);
  else {
    mobileSidebarOpen.value = true;
    void nextTick(() => document.getElementById("chat-sidebar")?.focus());
  }
}

// 会话搜索快捷键改为打开命令面板，面板内含会话列表分组。
watch(() => chat.focusThreadSearch, () => {
  if (narrow.value) mobileSidebarOpen.value = true;
  else chat.togglePalette(true);
});

// 通过快捷键切换页面时同步收起窄屏抽屉。
watch(() => route.path, () => closeMobileSidebar());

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
  if (key === "escape" && mobileSidebarOpen.value) {
    event.preventDefault();
    closeMobileSidebar(true);
    return;
  }
  if (meta && key === "[") {
    event.preventDefault();
    toggleSidebar();
  } else if (meta && key === ",") {
    event.preventDefault();
    void router.push("/model");
  } else if (meta && key === "\\") {
    event.preventDefault();
    void router.push("/dashboard");
  } else if (meta && key === "n" && !event.shiftKey) {
    event.preventDefault();
    chat.newThread();
    closeMobileSidebar();
    void router.push("/chat");
  } else if (meta && key === "l") {
    event.preventDefault();
    chat.focusComposer();
    closeMobileSidebar();
    void router.push("/chat");
  } else if (!meta && key === "/") {
    const target = event.target as HTMLElement | null;
    if (target?.matches("input, textarea") || target?.isContentEditable) return;
    event.preventDefault();
    chat.input = "/";
    chat.focusComposer();
    closeMobileSidebar();
    void router.push("/chat");
  }
}

// 注册窗口和键盘事件，并维持原有自动化任务同步。
onMounted(() => {
  window.addEventListener("resize", updateViewport);
  window.addEventListener("keydown", onKey);
  automations.start();
});

// 离开宿主时释放监听和自动化轮询。
onUnmounted(() => {
  window.removeEventListener("resize", updateViewport);
  window.removeEventListener("keydown", onKey);
  automations.stop();
});
</script>

<template>
  <div class="app-shell workspace-shell" :class="{ maximized: chat.maximized && chat.isElectron, web: !chat.isElectron }" :data-density="chat.density">
    <DesktopTitleBar v-if="chat.isElectron" />
    <!-- 缓存读取失败时暂停会话操作，避免覆盖原数据。 -->
    <el-alert v-if="cacheError" :title="cacheReady ? '会话尚未保存，请重试后再关闭' : '会话缓存读取失败'" type="error" :closable="false" show-icon>
      <p>{{ cacheError }}</p>
      <button type="button" class="chip" @click="retryCache">{{ cacheReady ? "重试保存" : "重新读取" }}</button>
    </el-alert>

    <div v-if="cacheReady" class="app-body">
      <!-- 左侧图标导航栏，窄屏隐藏改由抽屉承载页面入口。 -->
      <ActivityRail v-if="!narrow" />

      <!-- 会话侧栏：宽屏常驻，窄屏以抽屉打开。 -->
      <InboxSidebar
        v-show="sidebarVisible"
        :narrow="narrow"
        @navigate="closeMobileSidebar()"
        @dismiss="closeMobileSidebar(true)"
      />
      <button
        v-if="narrow && sidebarVisible"
        type="button"
        class="sidebar-backdrop"
        aria-label="关闭会话侧栏"
        tabindex="-1"
        @click="closeMobileSidebar(true)"
      />

      <!-- 悬浮顶栏与主内容。 -->
      <div class="workspace-main" :inert="narrow && sidebarVisible">
        <header class="workspace-toolbar">
          <h1 class="workspace-title" :title="String(toolbarTitle)">{{ toolbarTitle }}</h1>
          <el-dropdown v-if="route.name === 'chat'" trigger="click">
            <button type="button" class="workspace-icon" aria-label="会话操作" title="会话操作">
              <el-icon aria-hidden="true"><MoreFilled /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="chat.renameThread()">重命名</el-dropdown-item>
                <el-dropdown-item @click="chat.togglePin()">{{ chat.thread.pinned ? "取消置顶" : "置顶会话" }}</el-dropdown-item>
                <el-dropdown-item @click="chat.openDialog('find')">查找消息</el-dropdown-item>
                <el-dropdown-item @click="chat.forkThread()">分叉会话</el-dropdown-item>
                <el-dropdown-item @click="chat.exportThread('markdown')">导出会话</el-dropdown-item>
                <el-dropdown-item divided @click="chat.archiveThread()">归档会话</el-dropdown-item>
                <el-dropdown-item @click="chat.deleteThread()">删除会话</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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
          <button
            ref="sidebarToggle"
            type="button"
            class="workspace-icon"
            aria-controls="chat-sidebar"
            :aria-label="sidebarVisible ? '收起会话侧栏' : '打开会话侧栏'"
            :aria-expanded="sidebarVisible"
            @click="toggleSidebar"
          ><el-icon aria-hidden="true"><Operation /></el-icon></button>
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
