// 内置浏览器的纯数据能力：地址与搜索解析、书签历史清洗去重、站点展示辅助。
// 不依赖 Vue 或浏览器全局对象，便于在 node 环境下直接做单元测试。
export const DEFAULT_SEARCH_TEMPLATE = "https://www.bing.com/search?q=%s";
export const BROWSER_HISTORY_KEY = "chat-browser-history-v1";
export const BROWSER_BOOKMARKS_KEY = "chat-browser-bookmarks-v1";
export const BROWSER_HISTORY_LIMIT = 500;
export const BROWSER_BOOKMARK_LIMIT = 200;
const MAX_TITLE_LENGTH = 200;
const MAX_URL_LENGTH = 4096;
const PUNYCODE_TLD = "xn--[a-z0-9-]{2,59}";

export type OmniboxResult =
  | { kind: "empty" }
  | { kind: "url"; url: string }
  | { kind: "search"; query: string; url: string }
  | { kind: "unsupported"; scheme: string };

export interface BrowserHistoryEntry {
  url: string;
  title: string;
  visitedAt: number;
}

export interface BrowserBookmark {
  url: string;
  title: string;
  createdAt: number;
}

// 仅允许 http/https 且不带账号密码的网页地址，返回规范化后的完整地址。
export function normalizeHttpUrl(raw: unknown): string | null {
  const text = String(raw ?? "").trim();
  if (!text || text.length > MAX_URL_LENGTH || !/^https?:\/\//i.test(text)) return null;
  try {
    const parsed = new URL(text);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

// 用编码后的查询词构造搜索地址；模板仅接受 http/https，避免注入其他协议。
export function buildSearchUrl(query: string, template = DEFAULT_SEARCH_TEMPLATE): string {
  const safeTemplate = /^https?:\/\/[^\s]+$/i.test(template) && !/[\r\n]/.test(template)
    ? template
    : DEFAULT_SEARCH_TEMPLATE;
  const encoded = encodeURIComponent(String(query ?? "").trim());
  return safeTemplate.includes("%s") ? safeTemplate.replace(/%s/g, encoded) : `${safeTemplate}${encoded}`;
}

// 把地址栏输入解析为导航地址或搜索地址：localhost 与内网 IP 使用 http，普通域名补 https。
export function parseOmniboxInput(input: string, searchTemplate = DEFAULT_SEARCH_TEMPLATE): OmniboxResult {
  const text = String(input ?? "").trim();
  if (!text) return { kind: "empty" };
  if (/\s/.test(text)) return { kind: "search", query: text, url: buildSearchUrl(text, searchTemplate) };
  if (/^https?:\/\//i.test(text)) {
    const url = normalizeHttpUrl(text);
    if (url) return { kind: "url", url };
    return { kind: "unsupported", scheme: text.split(":")[0].toLowerCase() };
  }
  // 判断显式协议：允许“域名:端口”或“localhost:端口”继续按主机地址处理，其余协议一律拒绝。
  const schemeMatch = text.match(/^([a-z][a-z0-9+.-]*):(.*)$/i);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    const rest = schemeMatch[2];
    const hostPortStyle = /^\d{1,5}(?:[/?#]|$)/.test(rest) && (scheme.includes(".") || scheme === "localhost");
    if (!hostPortStyle) return { kind: "unsupported", scheme };
  }
  const localHost = /^(localhost|127(?:\.\d{1,3}){3}|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}|\[[0-9a-f:.]+\])(?::\d{1,5})?(?:[/?#].*)?$/i;
  if (localHost.test(text)) {
    const url = normalizeHttpUrl(`http://${text}`);
    if (url) return { kind: "url", url };
  }
  const hostPattern = new RegExp(
    `^((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:[a-z]{2,63}|${PUNYCODE_TLD})|(?:\\d{1,3}\\.){3}\\d{1,3}|localhost)(?::\\d{1,5})?(?:[/?#].*)?$`,
    "i",
  );
  if (hostPattern.test(text)) {
    const url = normalizeHttpUrl(`https://${text}`);
    if (url) return { kind: "url", url };
  }
  return { kind: "search", query: text, url: buildSearchUrl(text, searchTemplate) };
}

// 提取地址主机名供标签页与列表显示，解析失败时退回原地址。
export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

// 压缩地址展示文本：去掉协议与根路径，保留主机、路径、查询与锚点。
export function compactBrowserUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.host}${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}

// 生成条目标题：优先使用页面标题，空标题或过长时回退域名并截断。
export function browserEntryTitle(title: unknown, url: string): string {
  const cleaned = typeof title === "string" ? title.trim().slice(0, MAX_TITLE_LENGTH) : "";
  if (cleaned) return cleaned;
  return (hostnameOf(url) || url).slice(0, MAX_TITLE_LENGTH);
}

function normalizeTimestamp(value: unknown): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? Math.floor(numeric) : 0;
}

// 清洗历史记录：过滤非法地址与重复项，按访问时间倒序并限制条数。
export function normalizeBrowserHistory(raw: unknown, limit = BROWSER_HISTORY_LIMIT): BrowserHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const byUrl = new Map<string, BrowserHistoryEntry>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const url = normalizeHttpUrl(record.url);
    if (!url) continue;
    const visitedAt = normalizeTimestamp(record.visitedAt);
    const next: BrowserHistoryEntry = { url, title: browserEntryTitle(record.title, url), visitedAt };
    const existing = byUrl.get(url);
    if (!existing || visitedAt >= existing.visitedAt) byUrl.set(url, next);
  }
  return [...byUrl.values()].sort((left, right) => right.visitedAt - left.visitedAt).slice(0, Math.max(0, limit));
}

// 追加或更新一条访问记录：同地址去重后置顶，并限制历史总条数。
export function recordBrowserHistory(
  current: BrowserHistoryEntry[],
  entry: { url: string; title?: string; visitedAt?: number },
  limit = BROWSER_HISTORY_LIMIT,
): BrowserHistoryEntry[] {
  const url = normalizeHttpUrl(entry?.url);
  const base = normalizeBrowserHistory(current, limit);
  if (!url) return base;
  const visitedAt = normalizeTimestamp(entry.visitedAt) || Date.now();
  const next: BrowserHistoryEntry = { url, title: browserEntryTitle(entry.title, url), visitedAt };
  return [next, ...base.filter((item) => item.url !== url)]
    .sort((left, right) => right.visitedAt - left.visitedAt)
    .slice(0, Math.max(0, limit));
}

// 页面标题异步更新时只替换对应历史条目标题，不调整访问时间顺序。
export function updateBrowserHistoryTitle(current: BrowserHistoryEntry[], url: string, title: string): BrowserHistoryEntry[] {
  const target = normalizeHttpUrl(url);
  const cleaned = typeof title === "string" ? title.trim().slice(0, MAX_TITLE_LENGTH) : "";
  if (!target || !cleaned) return current;
  let changed = false;
  const next = current.map((item) => {
    if (item.url !== target || item.title === cleaned) return item;
    changed = true;
    return { ...item, title: cleaned };
  });
  return changed ? next : current;
}

// 清洗书签：过滤非法地址与重复项，按收藏时间倒序并限制条数。
export function normalizeBrowserBookmarks(raw: unknown, limit = BROWSER_BOOKMARK_LIMIT): BrowserBookmark[] {
  if (!Array.isArray(raw)) return [];
  const byUrl = new Map<string, BrowserBookmark>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const url = normalizeHttpUrl(record.url);
    if (!url) continue;
    const createdAt = normalizeTimestamp(record.createdAt);
    const next: BrowserBookmark = { url, title: browserEntryTitle(record.title, url), createdAt };
    const existing = byUrl.get(url);
    if (!existing || createdAt >= existing.createdAt) byUrl.set(url, next);
  }
  return [...byUrl.values()].sort((left, right) => right.createdAt - left.createdAt).slice(0, Math.max(0, limit));
}

// 判断地址是否已经收藏，地址非法时返回 false。
export function isBrowserBookmarked(bookmarks: BrowserBookmark[], url: string): boolean {
  const target = normalizeHttpUrl(url);
  if (!target) return false;
  return bookmarks.some((item) => item.url === target);
}

// 切换收藏状态：已收藏则移除，未收藏则新增到列表顶部并限制总数。
export function toggleBrowserBookmark(
  current: BrowserBookmark[],
  entry: { url: string; title?: string; createdAt?: number },
  limit = BROWSER_BOOKMARK_LIMIT,
): BrowserBookmark[] {
  const url = normalizeHttpUrl(entry?.url);
  const base = normalizeBrowserBookmarks(current, limit);
  if (!url) return base;
  if (base.some((item) => item.url === url)) return base.filter((item) => item.url !== url);
  const createdAt = normalizeTimestamp(entry.createdAt) || Date.now();
  const next: BrowserBookmark = { url, title: browserEntryTitle(entry.title, url), createdAt };
  return [next, ...base].sort((left, right) => right.createdAt - left.createdAt).slice(0, Math.max(0, limit));
}

// 移除指定地址的书签，列表中不存在时保持原顺序。
export function removeBrowserBookmark(current: BrowserBookmark[], url: string, limit = BROWSER_BOOKMARK_LIMIT): BrowserBookmark[] {
  const target = normalizeHttpUrl(url);
  const base = normalizeBrowserBookmarks(current, limit);
  return target ? base.filter((item) => item.url !== target) : base;
}

// 按标题或地址过滤历史与书签列表，忽略大小写与首尾空格。
export function filterBrowserEntries<T extends { title: string; url: string }>(entries: T[], query: string): T[] {
  const needle = String(query ?? "").trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((item) => item.title.toLowerCase().includes(needle) || item.url.toLowerCase().includes(needle));
}
