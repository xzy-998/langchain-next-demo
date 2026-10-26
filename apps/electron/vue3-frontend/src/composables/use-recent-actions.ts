const storageKey = "electron-workbench-recent-actions";

export interface recentAction {
  label: string;
  at: string;
}

function readStore(): Record<string, recentAction> {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  } catch {
    return {};
  }
}

export function useRecentActions() {
  function recordAction(projectId: string, label: string) {
    if (!projectId || !label) return;
    const store = readStore();
    store[projectId] = { label, at: new Date().toISOString() };
    localStorage.setItem(storageKey, JSON.stringify(store));
  }

  function getAction(projectId: string) {
    return readStore()[projectId] || null;
  }

  function formatAction(projectId: string) {
    const action = getAction(projectId);
    if (!action) return "";
    const time = new Date(action.at);
    const diff = Date.now() - time.getTime();
    const text = diff < 60 * 60 * 1000
      ? `${Math.max(1, Math.round(diff / 60000))} 分钟前`
      : time.toLocaleString("zh-CN", { hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
    return `${text} ${action.label}`;
  }

  return { formatAction, getAction, recordAction };
}
