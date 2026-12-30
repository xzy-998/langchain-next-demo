// 内置浏览器右侧面板与桌面桥之间的数据结构：主进程只传纯数据，界面统一在此规范化。
export interface BrowserTabState {
  id: number;
  title: string;
  url: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  error?: string;
}

export interface BrowserPanelState {
  activeTabId: number | null;
  tabs: BrowserTabState[];
  title: string;
  url: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  error?: string;
}

export interface BrowserPanelEvent extends Partial<BrowserPanelState> {
  type?: "state" | "closed" | "command";
  open?: boolean;
  command?: string;
}

export interface BrowserPanelBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

// 面板空状态每次返回新对象，避免不同会话状态下共享可变数组引用。
export function createEmptyBrowserPanelState(): BrowserPanelState {
  return {
    activeTabId: null,
    tabs: [],
    title: "",
    url: "",
    loading: false,
    canGoBack: false,
    canGoForward: false,
  };
}

// 规范化单个标签页状态：过滤异常字段，保留可用错误文本与非负整数编号。
export function normalizeBrowserTabState(raw: unknown): BrowserTabState | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = Number(record.id);
  if (!Number.isFinite(id) || id < 1) return null;
  const error = typeof record.error === "string" && record.error.trim() ? record.error.trim() : undefined;
  return {
    id: Math.floor(id),
    title: typeof record.title === "string" ? record.title : "",
    url: typeof record.url === "string" ? record.url : "",
    loading: record.loading === true,
    canGoBack: record.canGoBack === true,
    canGoForward: record.canGoForward === true,
    ...(error ? { error } : {}),
  };
}

// 规范化主进程返回的完整浏览器状态；活动页面字段始终与活动标签页保持一致。
export function normalizeBrowserPanelState(raw: unknown): BrowserPanelState {
  const record = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const tabs: BrowserTabState[] = [];
  const seen = new Set<number>();
  if (Array.isArray(record.tabs)) {
    for (const entry of record.tabs) {
      const tab = normalizeBrowserTabState(entry);
      if (!tab || seen.has(tab.id)) continue;
      seen.add(tab.id);
      tabs.push(tab);
    }
  }
  const requestedId = Number(record.activeTabId);
  const requestedActive = Number.isFinite(requestedId) ? tabs.find((tab) => tab.id === Math.floor(requestedId)) : undefined;
  const active = requestedActive || tabs[0] || null;
  const activeTabId = active ? active.id : null;
  if (active) {
    const state: BrowserPanelState = {
      activeTabId,
      tabs,
      title: active.title,
      url: active.url,
      loading: active.loading,
      canGoBack: active.canGoBack,
      canGoForward: active.canGoForward,
    };
    if (active.error) state.error = active.error;
    return state;
  }
  const error = typeof record.error === "string" && record.error.trim() ? record.error.trim() : undefined;
  return {
    activeTabId: null,
    tabs,
    title: typeof record.title === "string" ? record.title : "",
    url: typeof record.url === "string" ? record.url : "",
    loading: record.loading === true,
    canGoBack: record.canGoBack === true,
    canGoForward: record.canGoForward === true,
    ...(error ? { error } : {}),
  };
}
