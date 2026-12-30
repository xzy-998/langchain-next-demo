<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { ArrowLeft, Clock, Compass, EditPen, Expand, Fold, Promotion, Search } from "@element-plus/icons-vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import InjectedTitleBar from "./injected-title-bar.vue";
import ActivityRail from "./activity-rail.vue";
import InboxSidebar from "../components/chat/inbox-sidebar.vue";
import { useChatStore } from "../stores/chat";
import { useAutomationsStore } from "../stores/automations";
import { cacheReady, cacheError, retryChatCache } from "../lib/chat-cache";
import { formatSessionDuration } from "../lib/tool-display";
import { registerDeepLinkHandler } from "../router";

const RightSidebar = defineAsyncComponent(() => import("../components/chat/right-sidebar.vue"));
const CommandPalette = defineAsyncComponent(() => import("../components/chat/command-palette.vue"));
const ChatDialogs = defineAsyncComponent(() => import("../components/chat/chat-dialogs.vue"));
const MemoryManager = defineAsyncComponent(() => import("../components/chat/memory-manager.vue"));

const chat = useChatStore();
const automations = useAutomationsStore();
const route = useRoute();
const router = useRouter();

// 会话页显示当前标题，模型配置和其他独立页面显示路由标题。
const toolbarTitle = computed(() => route.name === "chat" ? chat.thread.title : route.meta.title);

// 会话用时实时时钟：仅在本回合运行中每秒刷新，空闲时直接读取已累计时长。
const sessionClock = ref(Date.now());
let sessionTimer: ReturnType<typeof setInterval> | undefined;

function stopSessionTimer() {
  if (sessionTimer) clearInterval(sessionTimer);
  sessionTimer = undefined;
}

// 顶栏会话累计用时 = 已完成回合累计 + 当前运行回合实时增量，不包含闲置时间。
const sessionElapsedMs = computed(() => {
  const base = chat.sessionActiveMs;
  if (!chat.loading) return base;
  const live = chat.activeTurnStartedAt ? Math.max(0, sessionClock.value - chat.activeTurnStartedAt) : 0;
  return base + live;
});

// 旧会话没有累计记录时显示占位符，新回合开始后自动进入计时。
const sessionElapsedText = computed(() => chat.sessionActiveMs > 0 || chat.loading ? formatSessionDuration(sessionElapsedMs.value) : "—");

const showSessionElapsed = computed(() => route.name === "chat" && (chat.thread.items.length > 0 || chat.loading));

const sessionElapsedTitle = computed(() => chat.sessionActiveMs > 0 || chat.loading
  ? "当前会话累计实际执行用时（不含闲置时间）"
  : "当前会话尚未记录用时，发送消息后开始统计");

// 切换会话或回合结束后同步计时器启停：只有正在运行时才需要每秒刷新。
watch(() => chat.loading, (loading) => {
  stopSessionTimer();
  if (!loading) return;
  sessionClock.value = Date.now();
  sessionTimer = setInterval(() => {
    sessionClock.value = Date.now();
  }, 1000);
}, { immediate: true });

// 读取失败时重新加载原始缓存；保存失败时保留当前页面并重试待保存内容。
function retryCache() {
  if (!cacheReady.value) window.location.reload();
  else void retryChatCache();
}

// 会话搜索快捷键改为打开命令面板，面板内含会话列表分组。
watch(() => chat.focusThreadSearch, () => {
  chat.togglePalette(true);
});

// 离开会话页时清理查找状态，避免隐藏的 find 对话框阻塞其他页面的 Esc 与快捷键。
watch(() => route.name, (name) => {
  if (name !== "chat" && chat.dialog === "find") chat.openDialog(null);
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

// 深度链接处理队列与清理句柄：路由、系统协议和预加载缓冲统一串行导入。
let disposeRouteDeepLink: (() => void) | null = null;
let disposeDesktopDeepLink: (() => void) | null = null;
let deepLinkTask: Promise<void> = Promise.resolve();
let deepLinkClosed = false;
let desktopDeepLinksRequested = false;
const backlogDeepLinks: string[] = [];

// 串行打开深度链接，导入或选中会话后切回聊天页并聚焦输入框。
function enqueueDeepLink(raw: string) {
  const value = String(raw || "").trim();
  if (!value || deepLinkClosed) return;
  // 缓存尚未就绪时先暂存，待读取完成后按顺序导入，避免覆盖或丢失历史会话。
  if (!cacheReady.value) {
    backlogDeepLinks.push(value);
    return;
  }
  deepLinkTask = deepLinkTask.then(async () => {
    if (deepLinkClosed) return;
    const opened = await chat.openDeepLink(value);
    if (!opened || deepLinkClosed) return;
    if (router.currentRoute.value.path !== "/chat") await router.push("/chat");
    await nextTick();
    chat.focusComposer();
  }).catch(() => {});
}

// 缓存就绪后向桌面桥领取启动期间排队的协议链接，只请求一次。
function requestDesktopDeepLinks() {
  if (desktopDeepLinksRequested || deepLinkClosed || !cacheReady.value) return;
  desktopDeepLinksRequested = true;
  const bridge = window.chatDeepLink;
  if (!bridge?.ready) return;
  void bridge.ready().then((links) => {
    if (!Array.isArray(links) || deepLinkClosed) return;
    for (const link of links) enqueueDeepLink(link);
  }).catch(() => {});
}

// 缓存从读取中恢复可用时，补处理暂存的链接并领取桌面启动链接。
watch(cacheReady, (ready) => {
  if (!ready) return;
  for (const link of backlogDeepLinks.splice(0)) enqueueDeepLink(link);
  requestDesktopDeepLinks();
});

// 注册键盘快捷键并维持原有自动化任务同步。
onMounted(() => {
  window.addEventListener("keydown", onKey);
  automations.start();
  // 接收哈希路由与桌面协议传入的深度链接；先订阅再拉取排队的启动链接，避免启动竞态丢失。
  disposeRouteDeepLink = registerDeepLinkHandler(enqueueDeepLink);
  disposeDesktopDeepLink = window.chatDeepLink?.onLink?.(enqueueDeepLink) || null;
  requestDesktopDeepLinks();
});

// 离开宿主时释放监听、深度链接订阅、计时器和自动化轮询。
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  stopSessionTimer();
  automations.stop();
  deepLinkClosed = true;
  disposeRouteDeepLink?.();
  disposeRouteDeepLink = null;
  disposeDesktopDeepLink?.();
  disposeDesktopDeepLink = null;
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
      <!-- 左侧图标导航栏与会话侧栏常驻显示；会话栏支持折叠，折叠后从主区顶栏展开。 -->
      <ActivityRail />
      <InboxSidebar v-if="!chat.sidebarCollapsed" />

      <!-- 悬浮顶栏与主内容。 -->
      <div class="workspace-main">
        <header class="workspace-toolbar">
          <button
            type="button"
            class="workspace-icon sidebar-toggle"
            :title="chat.sidebarCollapsed ? '展开会话栏' : '折叠会话栏'"
            :aria-label="chat.sidebarCollapsed ? '展开会话栏' : '折叠会话栏'"
            :aria-expanded="!chat.sidebarCollapsed"
            @click="chat.toggleSidebar()"
          >
            <el-icon aria-hidden="true"><Expand v-if="chat.sidebarCollapsed" /><Fold v-else /></el-icon>
          </button>
          <h1 class="workspace-title" :title="String(toolbarTitle)">{{ toolbarTitle }}</h1>
          <span v-if="showSessionElapsed" class="workspace-session-time" :title="sessionElapsedTitle">
            <el-icon aria-hidden="true"><Clock /></el-icon>
            <span>会话用时 {{ sessionElapsedText }}</span>
          </span>
          <template v-if="route.name === 'chat'">
            <!-- 常用动作直接放图标；置顶/归档/删除等在侧栏行内与右键菜单里。 -->
            <button v-if="chat.pluginEnabled('find')" type="button" class="workspace-icon" aria-label="查找消息" title="查找消息" @click="chat.openDialog('find')">
              <el-icon aria-hidden="true"><Search /></el-icon>
            </button>
            <button type="button" class="workspace-icon" aria-label="重命名会话" title="重命名会话" @click="chat.renameThread()">
              <el-icon aria-hidden="true"><EditPen /></el-icon>
            </button>
            <!-- 顶栏入口统一控制右侧工具栏展开与收起，打开时默认显示内置浏览器工具页。 -->
            <button
              type="button"
              class="workspace-icon"
              :class="{ on: chat.rightSidebarOpen }"
              :aria-label="chat.rightSidebarOpen ? '收起右侧工具栏' : '打开右侧工具栏'"
              :aria-pressed="chat.rightSidebarOpen"
              :title="chat.rightSidebarOpen ? '收起右侧工具栏' : '打开右侧工具栏'"
              @click="chat.toggleRightSidebar()"
            >
              <el-icon aria-hidden="true"><Compass /></el-icon>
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
          <!-- 右侧工具栏：任务、内置浏览器、内置终端与工作区文件统一在此切换。 -->
          <RightSidebar v-if="cacheReady && route.name === 'chat'" />
        </div>
      </div>
    </div>
    <!-- 辅助面板在首次使用时加载。 -->
    <CommandPalette v-if="cacheReady && chat.paletteOpen" />
    <ChatDialogs v-if="cacheReady && chat.dialog && chat.dialog !== 'find'" />
    <MemoryManager v-if="cacheReady" />
  </div>
</template>
