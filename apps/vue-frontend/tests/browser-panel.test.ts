import assert from "node:assert/strict";
import { createEmptyBrowserPanelState, normalizeBrowserPanelState } from "../src/lib/browser-panel.ts";

// 空状态每次创建独立对象，避免不同面板状态共享可变数组引用。
const emptyA = createEmptyBrowserPanelState();
const emptyB = createEmptyBrowserPanelState();
assert.deepEqual(emptyA, {
  activeTabId: null,
  tabs: [],
  title: "",
  url: "",
  loading: false,
  canGoBack: false,
  canGoForward: false,
});
assert.notEqual(emptyA, emptyB);
assert.notEqual(emptyA.tabs, emptyB.tabs);

// 多标签状态规范化：保留标签列表、活动页字段与历史导航能力。
assert.deepEqual(
  normalizeBrowserPanelState({
    activeTabId: 2,
    tabs: [
      { id: 1, title: "首页", url: "https://example.com/", loading: false, canGoBack: false, canGoForward: false },
      { id: 2, title: "详情", url: "https://example.com/detail", loading: true, canGoBack: true, canGoForward: true, error: "  连接超时  " },
    ],
    title: "旧标题",
    url: "https://ignored.example/",
  }),
  {
    activeTabId: 2,
    tabs: [
      { id: 1, title: "首页", url: "https://example.com/", loading: false, canGoBack: false, canGoForward: false },
      { id: 2, title: "详情", url: "https://example.com/detail", loading: true, canGoBack: true, canGoForward: true, error: "连接超时" },
    ],
    title: "详情",
    url: "https://example.com/detail",
    loading: true,
    canGoBack: true,
    canGoForward: true,
    error: "连接超时",
  },
);

// 活动标签页缺失或无效时回退到首个有效标签页，过滤重复编号与异常标签项。
assert.deepEqual(
  normalizeBrowserPanelState({
    activeTabId: 99,
    tabs: [
      null,
      { id: 0, title: "无效" },
      { id: 3, title: "页面", url: "https://example.com/3", loading: false },
      { id: 3, title: "重复", url: "https://example.com/dup" },
    ],
  }),
  {
    activeTabId: 3,
    tabs: [{ id: 3, title: "页面", url: "https://example.com/3", loading: false, canGoBack: false, canGoForward: false }],
    title: "页面",
    url: "https://example.com/3",
    loading: false,
    canGoBack: false,
    canGoForward: false,
  },
);

// 未携带标签列表的旧版扁平状态保持兼容，异常类型回退为安全默认值。
assert.deepEqual(normalizeBrowserPanelState(null), {
  activeTabId: null,
  tabs: [],
  title: "",
  url: "",
  loading: false,
  canGoBack: false,
  canGoForward: false,
});
assert.deepEqual(
  normalizeBrowserPanelState({ title: 123, url: null, loading: "true", error: "   " }),
  {
    activeTabId: null,
    tabs: [],
    title: "",
    url: "",
    loading: false,
    canGoBack: false,
    canGoForward: false,
  },
);
assert.deepEqual(
  normalizeBrowserPanelState({ title: "页面", url: "https://example.com/", loading: true, canGoBack: true, error: "失败" }),
  {
    activeTabId: null,
    tabs: [],
    title: "页面",
    url: "https://example.com/",
    loading: true,
    canGoBack: true,
    canGoForward: false,
    error: "失败",
  },
);

console.log("ok 内置浏览器多标签状态规范化");
