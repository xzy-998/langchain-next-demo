import assert from "node:assert/strict";
import {
  browserEntryTitle,
  buildSearchUrl,
  compactBrowserUrl,
  filterBrowserEntries,
  hostnameOf,
  isBrowserBookmarked,
  normalizeBrowserBookmarks,
  normalizeBrowserHistory,
  normalizeHttpUrl,
  parseOmniboxInput,
  recordBrowserHistory,
  removeBrowserBookmark,
  toggleBrowserBookmark,
  updateBrowserHistoryTitle,
} from "../src/lib/browser-data.ts";

// 仅允许 http/https 且拒绝带账号密码的地址。
assert.equal(normalizeHttpUrl("https://example.com/a?b=1"), "https://example.com/a?b=1");
assert.equal(normalizeHttpUrl("HTTP://LOCALHOST:33102"), "http://localhost:33102/");
assert.equal(normalizeHttpUrl("file:///C:/secret.txt"), null);
assert.equal(normalizeHttpUrl("javascript:alert(1)"), null);
assert.equal(normalizeHttpUrl("https://user:pass@example.com/"), null);
assert.equal(normalizeHttpUrl(""), null);

// 地址栏输入：协议、localhost、IP、域名补全与搜索词解析。
assert.deepEqual(parseOmniboxInput("  "), { kind: "empty" });
assert.deepEqual(parseOmniboxInput("https://example.com/a"), { kind: "url", url: "https://example.com/a" });
assert.deepEqual(parseOmniboxInput("example.com"), { kind: "url", url: "https://example.com/" });
assert.deepEqual(parseOmniboxInput("example.com:8080/a"), { kind: "url", url: "https://example.com:8080/a" });
assert.deepEqual(parseOmniboxInput("localhost:33102/path"), { kind: "url", url: "http://localhost:33102/path" });
assert.deepEqual(parseOmniboxInput("127.0.0.1:3000"), { kind: "url", url: "http://127.0.0.1:3000/" });
assert.deepEqual(parseOmniboxInput("[::1]:3000"), { kind: "url", url: "http://[::1]:3000/" });
assert.deepEqual(parseOmniboxInput("hello world"), {
  kind: "search",
  query: "hello world",
  url: "https://www.bing.com/search?q=hello%20world",
});
assert.deepEqual(parseOmniboxInput("天气"), {
  kind: "search",
  query: "天气",
  url: `https://www.bing.com/search?q=${encodeURIComponent("天气")}`,
});
assert.deepEqual(parseOmniboxInput("javascript:alert(1)"), { kind: "unsupported", scheme: "javascript" });
assert.deepEqual(parseOmniboxInput("file:///C:/secret.txt"), { kind: "unsupported", scheme: "file" });
assert.deepEqual(parseOmniboxInput("https://user:pass@example.com/"), { kind: "unsupported", scheme: "https" });

// 搜索模板仅允许 http/https，并正确编码查询词。
assert.equal(buildSearchUrl("a&b"), "https://www.bing.com/search?q=a%26b");
assert.equal(buildSearchUrl("x", "javascript:alert('%s')"), "https://www.bing.com/search?q=x");
assert.equal(buildSearchUrl("x", "https://search.example/?q=%s&lang=zh"), "https://search.example/?q=x&lang=zh");

// 地址展示辅助：主机名提取与紧凑显示。
assert.equal(hostnameOf("https://www.example.com/a/b?x=1"), "www.example.com");
assert.equal(hostnameOf("not-a-url"), "not-a-url");
assert.equal(compactBrowserUrl("https://example.com/"), "example.com");
assert.equal(compactBrowserUrl("https://example.com/a/b?x=1#top"), "example.com/a/b?x=1#top");
assert.equal(browserEntryTitle("  页面标题  ", "https://example.com/"), "页面标题");
assert.equal(browserEntryTitle("", "https://example.com/a"), "example.com");

// 历史清洗：过滤非法/重复地址，保留最新时间并按时倒序截断。
const rawHistory = [
  { url: "https://example.com/a", title: "旧标题", visitedAt: 100 },
  { url: "https://example.com/a", title: "新标题", visitedAt: 300 },
  { url: "javascript:alert(1)", title: "非法", visitedAt: 500 },
  { url: "https://example.com/b", title: "", visitedAt: 200 },
  "bad",
];
const history = normalizeBrowserHistory(rawHistory);
assert.deepEqual(history, [
  { url: "https://example.com/a", title: "新标题", visitedAt: 300 },
  { url: "https://example.com/b", title: "example.com", visitedAt: 200 },
]);
assert.equal(normalizeBrowserHistory(rawHistory, 1).length, 1);
assert.deepEqual(normalizeBrowserHistory("bad"), []);

// 追加历史去重置顶；标题更新不改变访问时间且无变化时复用原数组。
const recorded = recordBrowserHistory(history, { url: "https://example.com/b", title: "页面 B", visitedAt: 400 });
assert.deepEqual(recorded, [
  { url: "https://example.com/b", title: "页面 B", visitedAt: 400 },
  { url: "https://example.com/a", title: "新标题", visitedAt: 300 },
]);
const sameTitle = updateBrowserHistoryTitle(recorded, "https://example.com/b", "页面 B");
assert.equal(sameTitle, recorded);
const renamed = updateBrowserHistoryTitle(recorded, "https://example.com/b", "更新后的标题");
assert.notEqual(renamed, recorded);
assert.equal(renamed[0].title, "更新后的标题");
assert.equal(renamed[0].visitedAt, 400);
assert.equal(updateBrowserHistoryTitle(recorded, "https://missing.example/", "标题"), recorded);

// 书签清洗、判断、切换收藏与移除。
const bookmarks = normalizeBrowserBookmarks([
  { url: "https://example.com/a", title: "A", createdAt: 10 },
  { url: "https://example.com/a", title: "A2", createdAt: 20 },
  { url: "https://example.com/b", title: "B", createdAt: 15 },
  { url: "file:///C:/x", title: "非法", createdAt: 30 },
]);
assert.deepEqual(bookmarks, [
  { url: "https://example.com/a", title: "A2", createdAt: 20 },
  { url: "https://example.com/b", title: "B", createdAt: 15 },
]);
assert.equal(isBrowserBookmarked(bookmarks, "https://example.com/a"), true);
assert.equal(isBrowserBookmarked(bookmarks, "javascript:alert(1)"), false);
const added = toggleBrowserBookmark(bookmarks, { url: "https://example.com/c", title: "C", createdAt: 30 });
assert.equal(added[0].url, "https://example.com/c");
assert.equal(isBrowserBookmarked(added, "https://example.com/c"), true);
const removed = toggleBrowserBookmark(added, { url: "https://example.com/c" });
assert.equal(isBrowserBookmarked(removed, "https://example.com/c"), false);
assert.equal(removeBrowserBookmark(bookmarks, "https://example.com/a").length, 1);
assert.equal(toggleBrowserBookmark(bookmarks, { url: "ftp://example.com" }).length, 2);

// 列表过滤按标题与地址匹配，忽略大小写。
assert.deepEqual(filterBrowserEntries(history, "新标").map((item) => item.url), ["https://example.com/a"]);
assert.deepEqual(filterBrowserEntries(bookmarks, "EXAMPLE.COM/B").map((item) => item.url), ["https://example.com/b"]);
assert.equal(filterBrowserEntries(history, "  ").length, history.length);

console.log("ok 内置浏览器地址解析与书签历史数据");
