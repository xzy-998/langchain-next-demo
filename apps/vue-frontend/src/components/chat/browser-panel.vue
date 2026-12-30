<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Close,
  CircleClose,
  Compass,
  Delete,
  Plus,
  Refresh,
  Search,
  Star,
  StarFilled,
  Tickets,
  TopRight,
  WarningFilled,
} from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { BrowserTabState } from "../../lib/browser-panel";
import {
  compactBrowserUrl,
  filterBrowserEntries,
  hostnameOf,
  isBrowserBookmarked,
  parseOmniboxInput,
} from "../../lib/browser-data";

// 内置浏览器工具页：多标签、地址栏、前进后退、历史与书签；网页内容由原生视图叠加在占位区域。
const chat = useChatStore();
const viewportEl = ref<HTMLDivElement | null>(null);
const addressInputEl = ref<HTMLInputElement | null>(null);
const tabsStripEl = ref<HTMLDivElement | null>(null);
const addressInput = ref("");
const addressFocused = ref(false);
const overlay = ref<"history" | "bookmarks" | null>(null);
const historyQuery = ref("");
const bookmarksQuery = ref("");
let resizeObserver: ResizeObserver | null = null;
let boundsFrame = 0;

// 当前活动标签页：标签栏、工具栏与页面区域都以它为准。
const activeTab = computed(() => chat.activeBrowserTab);
// 当前地址是否已收藏：用于星标按钮的填充状态。
const isBookmarked = computed(() => isBrowserBookmarked(chat.browserBookmarks, activeTab.value?.url || ""));
// 新标签页起始页：活动标签页尚未打开地址且未打开历史/书签面板时显示。
const showNewTabPage = computed(() => !activeTab.value?.url && overlay.value === null);
// 加载失败卡片：错误时移除原生视图，让错误说明与重试按钮完整展示。
const showErrorCard = computed(() => Boolean(activeTab.value?.error) && overlay.value === null);
// 原生网页视图可见条件：已有地址、无错误且未被历史/书签列表遮挡。
const nativeVisible = computed(() => Boolean(activeTab.value?.url && !activeTab.value?.error && overlay.value === null));
// 新标签页快捷书签与最近历史最多各展示六条。
const startBookmarks = computed(() => chat.browserBookmarks.slice(0, 6));
const startHistory = computed(() => chat.browserHistory.slice(0, 6));
// 历史与书签列表按搜索词过滤，保持原排序。
const filteredHistory = computed(() => filterBrowserEntries(chat.browserHistory, historyQuery.value));
const filteredBookmarks = computed(() => filterBrowserEntries(chat.browserBookmarks, bookmarksQuery.value));

// 标签页显示标题：优先页面标题，缺失时退回域名，空白标签页显示新标签页。
function tabTitle(tab: BrowserTabState): string {
  const title = tab.title.trim();
  if (title) return title;
  return tab.url ? hostnameOf(tab.url) : "新标签页";
}

// 历史记录时间显示：今天、昨天用相对前缀，更早显示月日与时分。
function formatHistoryTime(timestamp: number): string {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const now = new Date();
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  if (date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()) {
    return `今天 ${time}`;
  }
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (date.getFullYear() === yesterday.getFullYear() && date.getMonth() === yesterday.getMonth() && date.getDate() === yesterday.getDate()) {
    return `昨天 ${time}`;
  }
  return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`;
}

// 将占位区域的窗口坐标上报主进程；原生页面不可见或面板卸载时移除视图。
function pushBounds() {
  const el = viewportEl.value;
  const bridge = window.chatDesktop;
  if (!el || !bridge?.setBrowserBounds) return;
  if (!nativeVisible.value) {
    bridge.setBrowserBounds(null);
    return;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) {
    bridge.setBrowserBounds(null);
    return;
  }
  bridge.setBrowserBounds({
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  });
}

// 合并同一帧内的多次布局变化，只在下一帧上报一次区域，避免频繁 IPC。
function scheduleBounds() {
  if (boundsFrame) return;
  boundsFrame = requestAnimationFrame(() => {
    boundsFrame = 0;
    pushBounds();
  });
}

// 聚焦并全选地址栏内容，供点击和 Ctrl+L 快捷键共用；未提交的旧输入还原为当前地址。
async function focusAddress() {
  await nextTick();
  const input = addressInputEl.value;
  if (!input) return;
  addressInput.value = activeTab.value?.url || "";
  addressFocused.value = true;
  input.focus();
  input.select();
}

// 地址栏获得焦点：标记编辑态并全选当前地址，方便直接输入新地址。
function onAddressFocus() {
  addressFocused.value = true;
  addressInputEl.value?.select();
}

// 地址栏失去焦点：未提交的编辑还原为当前活动标签页地址。
function onAddressBlur() {
  addressFocused.value = false;
  addressInput.value = activeTab.value?.url || "";
}

// 取消地址栏编辑并还原当前地址。
function cancelAddressEdit() {
  addressInput.value = activeTab.value?.url || "";
  addressFocused.value = false;
  addressInputEl.value?.blur();
}

// 提交地址栏输入：解析为网页地址或搜索地址后驱动活动标签页导航。
function submitAddress() {
  const result = parseOmniboxInput(addressInput.value);
  if (result.kind === "empty") return;
  if (result.kind === "unsupported") {
    ElMessage.warning("只允许打开 http/https 网页地址");
    addressInputEl.value?.focus();
    return;
  }
  addressFocused.value = false;
  addressInput.value = result.url;
  overlay.value = null;
  void chat.navigateBrowser(result.url).then((ok) => {
    if (!ok) addressInput.value = activeTab.value?.url || "";
  });
}

// 新建标签页：当前在其它工具页或面板已收起时回到浏览器工具，再聚焦地址栏。
async function newTab(url?: string) {
  overlay.value = null;
  const ok = await chat.newBrowserTab(url);
  if (ok && !url) await focusAddress();
}

// 切换标签页，由主进程切换挂载的原生视图并回传状态。
function activateTab(tabId: number) {
  if (tabId === chat.browserState.activeTabId) return;
  void chat.activateBrowserTab(tabId);
}

// 关闭标签页：关闭最后一个标签页时主进程会补一个空白新标签页。
function closeTab(tabId: number) {
  void chat.closeBrowserTab(tabId);
}

// 标签栏横向滚轮转换为横向滚动，方便标签较多时浏览。
function onTabsWheel(event: WheelEvent) {
  const el = tabsStripEl.value;
  if (!el) return;
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  el.scrollLeft += event.deltaY;
  event.preventDefault();
}

// 后退到活动标签页上一页。
function goBack() {
  if (!activeTab.value?.canGoBack) return;
  void chat.goBackBrowserPanel();
}

// 前进到活动标签页下一页。
function goForward() {
  if (!activeTab.value?.canGoForward) return;
  void chat.goForwardBrowserPanel();
}

// 刷新或停止加载二态按钮：加载中停止，空闲且有地址时刷新，空白标签页聚焦地址栏。
function reloadOrStop() {
  if (activeTab.value?.loading) {
    void chat.stopBrowserPanel();
    return;
  }
  if (activeTab.value?.url) {
    void chat.reloadBrowserPanel();
    return;
  }
  void focusAddress();
}

// 收藏或取消收藏当前活动页面。
function toggleBookmark() {
  if (!activeTab.value?.url) return;
  chat.toggleBrowserBookmark(activeTab.value.url, activeTab.value.title);
}

// 打开或切换历史记录与书签列表；再次点击同一按钮返回页面。
function toggleOverlay(mode: "history" | "bookmarks") {
  overlay.value = overlay.value === mode ? null : mode;
  if (mode === "history") historyQuery.value = "";
  else bookmarksQuery.value = "";
}

// 关闭历史记录或书签列表，恢复活动页面或新标签页。
function closeOverlay() {
  overlay.value = null;
}

// 在活动标签页打开历史或书签中的地址。
function openEntry(url: string) {
  overlay.value = null;
  addressFocused.value = false;
  void chat.navigateBrowser(url);
}

// 在新标签页打开历史或书签中的地址。
function openEntryInNewTab(url: string) {
  overlay.value = null;
  void chat.newBrowserTab(url);
}

// 清空浏览历史记录。
function clearHistory() {
  if (!chat.browserHistory.length) return;
  chat.clearBrowserHistory();
  historyQuery.value = "";
}

// 在系统默认浏览器中打开当前活动页面。
function openExternal() {
  if (!activeTab.value?.url) return;
  void chat.openExternalBrowser(activeTab.value.url);
}

// 配置页内的浏览器快捷键：仅当焦点位于右侧栏时拦截，避免抢占聊天输入框快捷键。
function onBrowserKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing) return;
  const target = event.target as HTMLElement | null;
  if (!target?.closest?.(".right-sidebar")) return;
  const meta = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (meta && !event.altKey && key === "l") {
    event.preventDefault();
    event.stopPropagation();
    void focusAddress();
    return;
  }
  if (meta && !event.altKey && key === "t") {
    event.preventDefault();
    event.stopPropagation();
    void newTab();
    return;
  }
  if (meta && !event.altKey && key === "w") {
    event.preventDefault();
    event.stopPropagation();
    if (activeTab.value?.id !== undefined) closeTab(activeTab.value.id);
    return;
  }
  if ((meta && !event.altKey && key === "r") || event.key === "F5") {
    event.preventDefault();
    event.stopPropagation();
    if (activeTab.value?.url) void chat.reloadBrowserPanel();
    return;
  }
  if (event.altKey && !meta && event.key === "ArrowLeft") {
    event.preventDefault();
    event.stopPropagation();
    goBack();
    return;
  }
  if (event.altKey && !meta && event.key === "ArrowRight") {
    event.preventDefault();
    event.stopPropagation();
    goForward();
    return;
  }
  if (event.key === "Escape") {
    if (overlay.value) {
      event.preventDefault();
      event.stopPropagation();
      closeOverlay();
      return;
    }
    if (addressFocused.value) {
      event.preventDefault();
      event.stopPropagation();
      cancelAddressEdit();
    }
  }
}

// 活动标签页地址变化时同步地址栏文案，正在编辑时不覆盖用户输入。
watch(() => activeTab.value?.url || "", (url) => {
  if (!addressFocused.value) addressInput.value = url;
}, { immediate: true });

// 切换标签页时关闭历史/书签面板、清理搜索词，并把地址栏同步为新标签页地址。
watch(() => chat.browserState.activeTabId, async () => {
  overlay.value = null;
  historyQuery.value = "";
  bookmarksQuery.value = "";
  addressInput.value = activeTab.value?.url || "";
  await nextTick();
  tabsStripEl.value?.querySelector<HTMLElement>(".browser-tab-item.active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
});

// 原生页面可见性变化时立即上报占位区域：显示时挂载，隐藏（错误页、列表页、新标签页）时移除。
watch(nativeVisible, async () => {
  await nextTick();
  pushBounds();
});

// 主进程推送的聚焦命令到达时，把焦点移到地址栏并全选。
watch(() => chat.browserFocusAddress, () => {
  void focusAddress();
});

onMounted(async () => {
  // 挂载时先同步主进程当前标签页状态；桌面端尚无标签页时补建空白新标签页。
  await chat.syncBrowserPanelState();
  if (!chat.browserState.tabs.length && window.chatDesktop?.newBrowserTab) {
    void chat.newBrowserTab();
  }
  await nextTick();
  if (!viewportEl.value) return;
  resizeObserver = new ResizeObserver(() => scheduleBounds());
  resizeObserver.observe(viewportEl.value);
  window.addEventListener("resize", scheduleBounds);
  window.addEventListener("keydown", onBrowserKeydown, true);
  // 挂载完成后直接上报一次区域，窗口不可见时也能立即挂载原生页面视图。
  pushBounds();
});

onBeforeUnmount(() => {
  // 卸载时停止尺寸与快捷键监听，并移除原生页面视图，防止残留覆盖其他工具或界面。
  if (boundsFrame) cancelAnimationFrame(boundsFrame);
  boundsFrame = 0;
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener("resize", scheduleBounds);
  window.removeEventListener("keydown", onBrowserKeydown, true);
  window.chatDesktop?.setBrowserBounds?.(null);
});
</script>

<template>
  <aside class="browser-panel" aria-label="内置浏览器">
    <!-- 浏览器标签栏：横向标签页列表、加载态、关闭与新建标签页按钮。 -->
    <div class="browser-tabs">
      <div ref="tabsStripEl" class="browser-tabs-strip" role="tablist" aria-label="浏览器标签页" @wheel="onTabsWheel">
        <div
          v-for="tab in chat.browserState.tabs"
          :key="tab.id"
          class="browser-tab-item"
          :class="{ active: tab.id === chat.browserState.activeTabId }"
          role="presentation"
        >
          <button
            type="button"
            role="tab"
            class="browser-tab-main"
            :aria-selected="tab.id === chat.browserState.activeTabId"
            :title="tabTitle(tab)"
            @click="activateTab(tab.id)"
            @auxclick.middle.prevent="closeTab(tab.id)"
          >
            <span class="browser-tab-icon" aria-hidden="true">
              <i v-if="tab.loading" class="browser-tab-spinner"></i>
              <el-icon v-else><Compass /></el-icon>
            </span>
            <span class="browser-tab-title">{{ tabTitle(tab) }}</span>
          </button>
          <button
            type="button"
            class="browser-tab-close"
            :aria-label="`关闭标签页：${tabTitle(tab)}`"
            title="关闭标签页"
            tabindex="-1"
            @click.stop="closeTab(tab.id)"
          >
            <el-icon aria-hidden="true"><Close /></el-icon>
          </button>
        </div>
      </div>
      <button type="button" class="browser-tab-new" aria-label="新建标签页" title="新建标签页 (Ctrl+T)" @click="newTab()">
        <el-icon aria-hidden="true"><Plus /></el-icon>
      </button>
    </div>

    <!-- 地址与导航工具栏：前进后退、刷新/停止、可编辑地址栏、收藏、历史、书签与外部打开。 -->
    <div class="browser-toolbar" role="toolbar" aria-label="浏览器导航">
      <button
        type="button"
        class="browser-nav-btn"
        aria-label="后退"
        title="后退 (Alt+←)"
        :disabled="!activeTab?.canGoBack"
        @click="goBack"
      ><el-icon aria-hidden="true"><ArrowLeft /></el-icon></button>
      <button
        type="button"
        class="browser-nav-btn"
        aria-label="前进"
        title="前进 (Alt+→)"
        :disabled="!activeTab?.canGoForward"
        @click="goForward"
      ><el-icon aria-hidden="true"><ArrowRight /></el-icon></button>
      <button
        type="button"
        class="browser-nav-btn"
        :aria-label="activeTab?.loading ? '停止加载' : '刷新页面'"
        :title="activeTab?.loading ? '停止加载 (Esc)' : '刷新页面 (Ctrl+R)'"
        :disabled="!activeTab?.url && !activeTab?.loading"
        @click="reloadOrStop"
      ><el-icon aria-hidden="true"><CircleClose v-if="activeTab?.loading" /><Refresh v-else /></el-icon></button>
      <form class="browser-address" role="search" @submit.prevent="submitAddress">
        <el-icon class="browser-address-icon" aria-hidden="true"><Compass /></el-icon>
        <input
          ref="addressInputEl"
          v-model="addressInput"
          class="browser-address-input"
          type="text"
          inputmode="url"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          aria-label="地址和搜索"
          placeholder="输入网址或搜索内容"
          @focus="onAddressFocus"
          @blur="onAddressBlur"
        />
      </form>
      <button
        type="button"
        class="browser-nav-btn"
        :class="{ active: isBookmarked }"
        :aria-label="isBookmarked ? '取消收藏' : '收藏当前页'"
        :title="isBookmarked ? '取消收藏' : '收藏当前页'"
        :aria-pressed="isBookmarked"
        :disabled="!activeTab?.url"
        @click="toggleBookmark"
      ><el-icon aria-hidden="true"><StarFilled v-if="isBookmarked" /><Star v-else /></el-icon></button>
      <button
        type="button"
        class="browser-nav-btn"
        :class="{ active: overlay === 'history' }"
        aria-label="历史记录"
        title="历史记录"
        :aria-pressed="overlay === 'history'"
        @click="toggleOverlay('history')"
      ><el-icon aria-hidden="true"><Clock /></el-icon></button>
      <button
        type="button"
        class="browser-nav-btn"
        :class="{ active: overlay === 'bookmarks' }"
        aria-label="书签"
        title="书签"
        :aria-pressed="overlay === 'bookmarks'"
        @click="toggleOverlay('bookmarks')"
      ><el-icon aria-hidden="true"><Tickets /></el-icon></button>
      <button
        type="button"
        class="browser-nav-btn"
        aria-label="在系统浏览器打开"
        title="在系统浏览器打开"
        :disabled="!activeTab?.url"
        @click="openExternal"
      ><el-icon aria-hidden="true"><TopRight /></el-icon></button>
    </div>

    <!-- 加载进度条：位于工具栏下方，原生页面视图不会遮挡这条指示。 -->
    <div class="browser-progress" :class="{ active: activeTab?.loading }" aria-hidden="true"><i></i></div>

    <!-- 页面主体：原生视图覆盖占位区域；新标签页、错误页、历史与书签列表在占位区域内渲染。 -->
    <div class="browser-panel-body">
      <div ref="viewportEl" class="browser-viewport">
        <!-- 新标签页起始页：说明、收藏与最近浏览快捷入口。 -->
        <div v-if="showNewTabPage" class="browser-surface browser-start">
          <div class="browser-start-hero">
            <span class="browser-start-icon" aria-hidden="true"><el-icon><Compass /></el-icon></span>
            <strong>新标签页</strong>
            <p>在上方地址栏输入网址或搜索内容；AI 使用浏览器工具时，页面也会实时显示在这里。</p>
          </div>

          <section v-if="startBookmarks.length" class="browser-start-section">
            <h3>书签</h3>
            <div class="browser-start-grid">
              <button
                v-for="item in startBookmarks"
                :key="item.url"
                type="button"
                class="browser-start-card"
                :title="item.url"
                @click="openEntry(item.url)"
              >
                <span class="browser-start-card-icon" aria-hidden="true"><el-icon><StarFilled /></el-icon></span>
                <span class="browser-start-card-text">
                  <strong>{{ item.title }}</strong>
                  <em>{{ hostnameOf(item.url) }}</em>
                </span>
              </button>
            </div>
          </section>

          <section v-if="startHistory.length" class="browser-start-section">
            <h3>最近浏览</h3>
            <div class="browser-start-grid">
              <button
                v-for="item in startHistory"
                :key="item.url"
                type="button"
                class="browser-start-card"
                :title="item.url"
                @click="openEntry(item.url)"
              >
                <span class="browser-start-card-icon" aria-hidden="true"><el-icon><Clock /></el-icon></span>
                <span class="browser-start-card-text">
                  <strong>{{ item.title }}</strong>
                  <em>{{ compactBrowserUrl(item.url) }}</em>
                </span>
              </button>
            </div>
          </section>

          <p v-if="!startBookmarks.length && !startHistory.length" class="browser-start-empty">
            还没有浏览记录。打开网页后可点击地址栏右侧星标收藏，历史记录会按访问时间自动保存。
          </p>
        </div>

        <!-- 加载失败卡片：显示错误说明、失败地址、重试与系统浏览器打开。 -->
        <div v-else-if="showErrorCard" class="browser-surface browser-error-state">
          <div class="browser-error-card" role="alert">
            <span class="browser-error-icon" aria-hidden="true"><el-icon><WarningFilled /></el-icon></span>
            <strong>无法打开此页面</strong>
            <p class="browser-error-detail">{{ activeTab?.error }}</p>
            <p class="browser-error-url" :title="activeTab?.url">{{ activeTab?.url }}</p>
            <div class="browser-error-actions">
              <button type="button" class="browser-error-primary" @click="reloadOrStop">重试</button>
              <button type="button" class="browser-error-secondary" :disabled="!activeTab?.url" @click="openExternal">在系统浏览器打开</button>
            </div>
          </div>
        </div>

        <!-- 历史记录列表页：搜索、清空、点击打开与中键新标签打开。 -->
        <div v-else-if="overlay === 'history'" class="browser-surface browser-list-surface">
          <div class="browser-list-head">
            <button type="button" class="browser-list-back" aria-label="关闭历史记录" title="关闭" @click="closeOverlay">
              <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
            </button>
            <strong>历史记录</strong>
            <span class="browser-list-count">{{ chat.browserHistory.length }} 条</span>
            <button type="button" class="browser-list-clear" :disabled="!chat.browserHistory.length" @click="clearHistory">清空</button>
          </div>
          <label class="browser-list-search">
            <el-icon aria-hidden="true"><Search /></el-icon>
            <input v-model="historyQuery" type="search" placeholder="搜索历史记录" aria-label="搜索历史记录" />
          </label>
          <ul v-if="filteredHistory.length" class="browser-list">
            <li v-for="item in filteredHistory" :key="item.url" class="browser-list-row">
              <button
                type="button"
                class="browser-list-open"
                :title="item.url"
                @click="openEntry(item.url)"
                @auxclick.middle.prevent="openEntryInNewTab(item.url)"
              >
                <span class="browser-list-icon" aria-hidden="true"><el-icon><Clock /></el-icon></span>
                <span class="browser-list-text">
                  <strong>{{ item.title }}</strong>
                  <span>{{ compactBrowserUrl(item.url) }}</span>
                </span>
                <em class="browser-list-time">{{ formatHistoryTime(item.visitedAt) }}</em>
              </button>
            </li>
          </ul>
          <p v-else class="browser-list-empty">{{ historyQuery.trim() ? "没有匹配的历史记录" : "还没有浏览历史" }}</p>
        </div>

        <!-- 书签列表页：搜索、点击打开与逐条移除。 -->
        <div v-else-if="overlay === 'bookmarks'" class="browser-surface browser-list-surface">
          <div class="browser-list-head">
            <button type="button" class="browser-list-back" aria-label="关闭书签" title="关闭" @click="closeOverlay">
              <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
            </button>
            <strong>书签</strong>
            <span class="browser-list-count">{{ chat.browserBookmarks.length }} 个</span>
          </div>
          <label class="browser-list-search">
            <el-icon aria-hidden="true"><Search /></el-icon>
            <input v-model="bookmarksQuery" type="search" placeholder="搜索书签" aria-label="搜索书签" />
          </label>
          <ul v-if="filteredBookmarks.length" class="browser-list">
            <li v-for="item in filteredBookmarks" :key="item.url" class="browser-list-row">
              <button
                type="button"
                class="browser-list-open"
                :title="item.url"
                @click="openEntry(item.url)"
                @auxclick.middle.prevent="openEntryInNewTab(item.url)"
              >
                <span class="browser-list-icon" aria-hidden="true"><el-icon><StarFilled /></el-icon></span>
                <span class="browser-list-text">
                  <strong>{{ item.title }}</strong>
                  <span>{{ compactBrowserUrl(item.url) }}</span>
                </span>
              </button>
              <button
                type="button"
                class="browser-list-remove"
                :aria-label="`移除书签：${item.title}`"
                title="移除书签"
                @click.stop="chat.removeBrowserBookmark(item.url)"
              ><el-icon aria-hidden="true"><Delete /></el-icon></button>
            </li>
          </ul>
          <p v-else class="browser-list-empty">{{ bookmarksQuery.trim() ? "没有匹配的书签" : "还没有收藏书签" }}</p>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
/* 浏览器工具页填满右侧栏内容区：上方标签栏与工具栏，下方为原生网页占位区域。 */
.browser-panel {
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
.browser-tabs {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 6px 8px 4px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  background: color-mix(in srgb, var(--bg-2) 88%, var(--surface));
}
.browser-tabs-strip {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}
.browser-tabs-strip::-webkit-scrollbar {
  display: none;
}
.browser-tab-item {
  display: flex;
  flex: 0 1 auto;
  align-items: center;
  min-width: 64px;
  max-width: 170px;
  height: 28px;
  margin-right: 4px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--muted);
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.browser-tab-item:hover {
  background: color-mix(in srgb, var(--surface) 60%, transparent);
  color: var(--ink);
}
.browser-tab-item.active {
  border-color: var(--line);
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--ink) 8%, transparent);
}
.browser-tab-main {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  height: 100%;
  padding: 0 2px 0 7px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  text-align: left;
}
.browser-tab-icon {
  display: grid;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  margin-right: 4px;
  place-items: center;
  color: var(--accent-2);
  font-size: 12px;
}
.browser-tab-spinner {
  width: 9px;
  height: 9px;
  border: 1.5px solid color-mix(in srgb, var(--accent-2) 28%, transparent);
  border-top-color: var(--accent-2);
  border-radius: 50%;
  animation: browser-panel-spin 0.8s linear infinite;
}
.browser-tab-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-tab-close {
  display: grid;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  margin-right: 3px;
  place-items: center;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  opacity: 0.65;
}
.browser-tab-item.active .browser-tab-close,
.browser-tab-item:hover .browser-tab-close {
  opacity: 1;
}
.browser-tab-close:hover {
  background: color-mix(in srgb, var(--ink) 10%, transparent);
  color: var(--ink);
}
.browser-tab-new {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  margin-left: 2px;
  place-items: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
}
.browser-tab-new:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.browser-toolbar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 6px 8px 5px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 55%, transparent);
  background: var(--bg-2);
}
.browser-nav-btn {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  margin-right: 1px;
  place-items: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
}
.browser-nav-btn:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--ink);
}
.browser-nav-btn.active {
  background: color-mix(in srgb, var(--accent-2) 14%, var(--surface));
  color: var(--accent-2);
}
.browser-nav-btn:disabled {
  opacity: 0.38;
  cursor: default;
}
.browser-address {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  height: 28px;
  margin: 0 4px;
  padding: 0 7px;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: 8px;
  background: var(--surface);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.browser-address:focus-within {
  border-color: color-mix(in srgb, var(--accent-2) 55%, var(--line));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent-2) 14%, transparent);
}
.browser-address-icon {
  flex: 0 0 auto;
  margin-right: 5px;
  color: var(--muted);
  font-size: 13px;
}
.browser-address-input {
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
.browser-address-input::placeholder {
  color: color-mix(in srgb, var(--muted) 82%, transparent);
}
.browser-progress {
  position: relative;
  flex: 0 0 2px;
  height: 2px;
  overflow: hidden;
  background: transparent;
}
.browser-progress.active i {
  display: block;
  width: 36%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--accent-2) 20%, transparent), var(--accent-2), color-mix(in srgb, var(--accent-2) 20%, transparent));
  animation: browser-panel-progress 1.1s ease-in-out infinite;
}
.browser-panel-body {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  padding: 0 8px 8px;
}
.browser-viewport {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line), 0 8px 20px color-mix(in srgb, var(--ink) 7%, transparent);
}
.browser-surface {
  height: 100%;
  min-height: 0;
  overflow: auto;
  padding: 18px 16px;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ink) 18%, transparent) transparent;
}
.browser-start {
  display: flex;
  flex-direction: column;
}
.browser-start-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 8px 20px;
  text-align: center;
}
.browser-start-icon {
  display: grid;
  width: 44px;
  height: 44px;
  margin-bottom: 10px;
  place-items: center;
  border-radius: 14px;
  background: color-mix(in srgb, var(--accent-2) 12%, var(--surface-2));
  color: var(--accent-2);
  font-size: 22px;
}
.browser-start-hero strong {
  color: var(--ink);
  font-size: 16px;
  font-weight: 650;
}
.browser-start-hero p {
  max-width: 280px;
  margin: 7px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}
.browser-start-section {
  margin-top: 4px;
  padding-top: 14px;
  border-top: 1px solid color-mix(in srgb, var(--ink) 7%, transparent);
}
.browser-start-section h3 {
  margin: 0 0 9px;
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.browser-start-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0 -3px;
}
.browser-start-card {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0 3px 6px;
  padding: 8px;
  border: 1px solid color-mix(in srgb, var(--line) 82%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--surface-2) 55%, var(--surface));
  color: var(--ink);
  text-align: left;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.browser-start-card:hover {
  border-color: color-mix(in srgb, var(--accent-2) 38%, var(--line));
  background: var(--surface-2);
}
.browser-start-card-icon {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  margin-right: 7px;
  place-items: center;
  border-radius: 8px;
  background: color-mix(in srgb, var(--accent-2) 10%, var(--surface));
  color: var(--accent-2);
  font-size: 13px;
}
.browser-start-card-text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}
.browser-start-card-text strong {
  overflow: hidden;
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-start-card-text em {
  margin-top: 2px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10.5px;
  font-style: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-start-empty {
  margin: auto 0 0;
  padding: 18px 8px 4px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}
.browser-error-state {
  display: flex;
  align-items: center;
  justify-content: center;
}
.browser-error-card {
  display: flex;
  width: min(320px, 100%);
  flex-direction: column;
  align-items: center;
  padding: 18px 16px;
  border: 1px solid color-mix(in srgb, var(--warn) 30%, var(--line));
  border-radius: 14px;
  background: color-mix(in srgb, var(--warn) 6%, var(--surface));
  text-align: center;
}
.browser-error-icon {
  display: grid;
  width: 38px;
  height: 38px;
  margin-bottom: 9px;
  place-items: center;
  border-radius: 12px;
  background: color-mix(in srgb, var(--warn) 14%, var(--surface));
  color: var(--warn);
  font-size: 19px;
}
.browser-error-card strong {
  color: var(--ink);
  font-size: 14px;
  font-weight: 650;
}
.browser-error-detail {
  margin: 7px 0 0;
  color: var(--ink);
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.browser-error-url {
  margin: 5px 0 0;
  max-width: 100%;
  overflow: hidden;
  color: var(--muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-error-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 13px;
}
.browser-error-primary,
.browser-error-secondary {
  min-height: 28px;
  margin: 0 3px 4px;
  padding: 0 12px;
  border-radius: 8px;
  font: inherit;
  font-size: 12px;
}
.browser-error-primary {
  border: 1px solid color-mix(in srgb, var(--accent-2) 46%, var(--line));
  background: color-mix(in srgb, var(--accent-2) 14%, var(--surface));
  color: var(--ink);
}
.browser-error-secondary {
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
}
.browser-error-secondary:hover:not(:disabled) {
  color: var(--ink);
  border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
}
.browser-list-surface {
  display: flex;
  flex-direction: column;
  padding: 12px 12px 14px;
}
.browser-list-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  min-height: 30px;
  margin-bottom: 8px;
}
.browser-list-back {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  margin-right: 5px;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
}
.browser-list-back:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.browser-list-head strong {
  color: var(--ink);
  font-size: 13px;
  font-weight: 650;
}
.browser-list-count {
  margin-left: 7px;
  color: var(--muted);
  font-size: 11px;
}
.browser-list-clear {
  margin-left: auto;
  padding: 3px 9px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 11px;
}
.browser-list-clear:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--danger) 40%, var(--line));
  color: var(--danger);
}
.browser-list-clear:disabled {
  opacity: 0.45;
}
.browser-list-search {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  height: 30px;
  margin-bottom: 8px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--muted);
}
.browser-list-search:focus-within {
  border-color: color-mix(in srgb, var(--accent-2) 50%, var(--line));
}
.browser-list-search .el-icon {
  flex: 0 0 auto;
  margin-right: 5px;
  font-size: 13px;
}
.browser-list-search input {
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
.browser-list {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.browser-list-row {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-bottom: 4px;
  border-radius: 9px;
}
.browser-list-row:hover {
  background: var(--surface-2);
}
.browser-list-open {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  padding: 7px 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--ink);
  text-align: left;
}
.browser-list-icon {
  display: grid;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  margin-right: 8px;
  place-items: center;
  border-radius: 7px;
  background: color-mix(in srgb, var(--accent-2) 10%, var(--surface));
  color: var(--accent-2);
  font-size: 12px;
}
.browser-list-text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
}
.browser-list-text strong {
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-list-text span {
  margin-top: 2px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10.5px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.browser-list-time {
  flex: 0 0 auto;
  margin-left: 8px;
  color: var(--muted);
  font-size: 10.5px;
  font-style: normal;
  white-space: nowrap;
}
.browser-list-remove {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  margin-right: 3px;
  place-items: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
}
.browser-list-remove:hover {
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  color: var(--danger);
}
.browser-list-empty {
  margin: 26px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}
@keyframes browser-panel-spin {
  to { transform: rotate(360deg); }
}
@keyframes browser-panel-progress {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(310%); }
}
@media (max-width: 1100px) {
  .browser-start-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 860px) {
  .browser-start-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .browser-start-card-text em {
    display: none;
  }
  .browser-list-time {
    display: none;
  }
  .browser-surface {
    padding: 12px 10px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .browser-tab-spinner,
  .browser-progress.active i {
    animation: none;
  }
}
</style>
