import { ref } from "vue";
import type { Thread } from "./chat-types";

export type ChatCacheSnapshot = { threads: Thread[]; values: Record<string, unknown> };
export type ChatCacheChanges = ChatCacheSnapshot & { deletedThreadIds: string[] };
export type ChatCacheBackend = {
  read: () => Promise<ChatCacheSnapshot | null>;
  write: (changes: ChatCacheChanges) => Promise<void>;
};
// loading 读取中，saved 已保存，pending 等待合并写入，saving 正在写入，error 读取或写入失败。
type CacheStatus = "loading" | "saved" | "pending" | "saving" | "error";
const legacyKeys = ["chat-threads-v2", "chat-prefs-v2", "chat-prompt-history", "chat-custom-skills", "chat-disabled-plugins", "chat-drafts-v1", "chat-theme-default-light-v1", "chat-active-thread-v1"];

// 在替换内存状态和清除旧缓存前校验页面必需字段，格式损坏时保留原始文件。
function validateSnapshot(snapshot: ChatCacheSnapshot) {
  if (!Array.isArray(snapshot.threads) || !snapshot.values || typeof snapshot.values !== "object" || Array.isArray(snapshot.values)) throw new Error("会话缓存格式无效");
  for (const thread of snapshot.threads) {
    if (!thread || typeof thread.id !== "string" || !thread.id || typeof thread.title !== "string" || !Array.isArray(thread.items) || !Array.isArray(thread.queued) || thread.items.some((item) => !item || typeof item.text !== "string")) throw new Error("会话缓存格式无效");
  }
  const drafts = snapshot.values["chat-drafts-v1"];
  if (drafts !== undefined && (!drafts || typeof drafts !== "object" || Array.isArray(drafts))) throw new Error("草稿缓存格式无效");
  for (const draft of Object.values(drafts || {})) {
    if (typeof draft !== "string" && (!draft || typeof draft.text !== "string" || !Array.isArray(draft.attachments))) throw new Error("草稿缓存格式无效");
  }
  const prefs = snapshot.values["chat-prefs-v2"];
  if (prefs !== undefined && (!prefs || typeof prefs !== "object" || Array.isArray(prefs))) throw new Error("偏好缓存格式无效");
}

// 合并短时间内的变更，仅在真正写入时复制脏会话，避免每个流式片段序列化全部历史。
export function createChatCache(backend: ChatCacheBackend, report: (status: CacheStatus, error?: string) => void = () => {}) {
  let threads = new Map<string, Thread>();
  let values: Record<string, unknown> = {};
  const dirtyThreads = new Set<string>();
  const dirtyValues = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writing: Promise<void> | undefined;
  let initialized = false;

  // 按存储介质的真实完成结果更新状态，失败内容留在待保存集合内供重试。
  async function flush(): Promise<void> {
    if (timer) clearTimeout(timer);
    timer = undefined;
    if (!initialized) throw new Error("会话缓存尚未读取成功，请重新读取后再操作");
    if (writing) { await writing; return flush(); }
    if (!dirtyThreads.size && !dirtyValues.size) return;
    const ids = [...dirtyThreads];
    const keys = [...dirtyValues];
    const changes: ChatCacheChanges = JSON.parse(JSON.stringify({
      threads: ids.filter((id) => threads.has(id)).map((id) => threads.get(id)),
      deletedThreadIds: ids.filter((id) => !threads.has(id)),
      values: Object.fromEntries(keys.map((key) => [key, values[key]])),
    }));
    dirtyThreads.clear();
    dirtyValues.clear();
    report("saving");
    writing = backend.write(changes);
    try {
      await writing;
    } catch (error) {
      ids.forEach((id) => dirtyThreads.add(id));
      keys.forEach((key) => dirtyValues.add(key));
      report("error", error instanceof Error ? error.message : "会话缓存保存失败");
      throw error;
    } finally {
      writing = undefined;
    }
    if (dirtyThreads.size || dirtyValues.size) return flush();
    report("saved");
  }

  // 使用合并窗口保存输入和流式进度；显式 flush 会取消等待并立即写入。
  function schedule() {
    report("pending");
    if (!timer) timer = setTimeout(() => { void flush().catch(() => {}); }, 300);
  }

  // 首次读取成功后才允许写入，旧数据迁移失败时不清除原始缓存。
  async function initialize(readLegacy: () => ChatCacheSnapshot) {
    report("loading");
    try {
      const stored = await backend.read();
      const snapshot = stored ?? readLegacy();
      validateSnapshot(snapshot);
      threads = new Map(snapshot.threads.map((thread) => [thread.id, thread]));
      values = snapshot.values;
      initialized = true;
      if (!stored) {
        threads.forEach((thread) => dirtyThreads.add(thread.id));
        Object.keys(values).forEach((key) => dirtyValues.add(key));
        // 即使没有历史，也写入初始化标记，避免下次重复迁移旧浏览器数据。
        if (!dirtyValues.size) { values["chat-active-thread-v1"] = ""; dirtyValues.add("chat-active-thread-v1"); }
        await flush();
      }
      report("saved");
    } catch (error) {
      initialized = false;
      report("error", error instanceof Error ? error.message : "会话缓存读取失败");
      throw error;
    }
  }

  // 读取已加载的轻量偏好，初始化阶段不再同步解析 localStorage 中的全部会话。
  function readValue<T>(key: string, fallback: T): T {
    return values[key] === undefined ? fallback : values[key] as T;
  }

  // 记录最新偏好引用，真正写入前再复制，保留写入期间到达的新修改。
  function writeValue(key: string, value: unknown) {
    if (!initialized) return;
    values[key] = value;
    dirtyValues.add(key);
    schedule();
  }

  // 管理会话时同步索引，流式更新时只标记明确发生变化的会话。
  function saveThreads(current: Thread[], changedId?: string) {
    if (!initialized) return;
    if (changedId) {
      const target = current.find((thread) => thread.id === changedId);
      if (target) threads.set(changedId, target);
      dirtyThreads.add(changedId);
    } else {
      const next = new Map(current.map((thread) => [thread.id, thread]));
      threads.forEach((thread) => { if (!next.has(thread.id)) dirtyThreads.add(thread.id); });
      next.forEach((thread) => dirtyThreads.add(thread.id));
      threads = next;
    }
    schedule();
  }

  return { initialize, readValue, writeValue, saveThreads, flush, readThreads: () => [...threads.values()] };
}

// 打开网页端 IndexedDB；桌面端首次启动迁移与网页端读写共用同一打开逻辑。
function openBrowserDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("chat-cache-v1", 1);
    // 首次创建会话和偏好两张表，后续写入在同一事务中提交。
    request.onupgradeneeded = () => {
      request.result.createObjectStore("threads", { keyPath: "id" });
      request.result.createObjectStore("values", { keyPath: "key" });
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("会话数据库被其他窗口占用，请关闭旧窗口后重新读取"));
  });
}

// 读取网页端 IndexedDB 的完整快照；无初始化标记时返回 null，视为没有可迁移的数据。
async function readBrowserSnapshot(): Promise<ChatCacheSnapshot | null> {
  const database = await openBrowserDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["threads", "values"], "readonly");
    const threads = transaction.objectStore("threads").getAll();
    const values = transaction.objectStore("values").getAll();
    transaction.oncomplete = () => resolve(values.result.some((item) => item.key === "__initialized") ? {
      threads: threads.result,
      values: Object.fromEntries(values.result.filter((item) => item.key !== "__initialized").map((item) => [item.key, item.value])),
    } : null);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("会话数据库读取已中止"));
  });
}

// 网页预览使用异步 IndexedDB 保存完整内容，与 Electron 文件缓存保持明确的介质边界。
function createBrowserBackend(): ChatCacheBackend {
  const opened = openBrowserDatabase();
  return {
    // 只有初始化标记存在时才把数据库视为已迁移的数据源。
    async read() {
      const database = await opened;
      return new Promise((resolve, reject) => {
        const transaction = database.transaction(["threads", "values"], "readonly");
        const threads = transaction.objectStore("threads").getAll();
        const values = transaction.objectStore("values").getAll();
        transaction.oncomplete = () => resolve(values.result.some((item) => item.key === "__initialized") ? {
          threads: threads.result,
          values: Object.fromEntries(values.result.filter((item) => item.key !== "__initialized").map((item) => [item.key, item.value])),
        } : null);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error || new Error("会话数据库读取已中止"));
      });
    },
    // 将会话、删除索引和偏好放入同一事务，事务失败时保留旧数据。
    async write(changes) {
      const database = await opened;
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(["threads", "values"], "readwrite");
        const threads = transaction.objectStore("threads");
        changes.threads.forEach((thread) => threads.put(thread));
        changes.deletedThreadIds.forEach((id) => threads.delete(id));
        const values = transaction.objectStore("values");
        Object.entries(changes.values).forEach(([key, value]) => values.put({ key, value }));
        values.put({ key: "__initialized", value: true });
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error || new Error("会话数据库写入已中止"));
      });
    },
  };
}

export const cacheReady = ref(false);
export const cacheStatus = ref<CacheStatus>("loading");
export const cacheError = ref("");
export const cacheDirectory = ref("");
let cache: ReturnType<typeof createChatCache>;

// 仅在新缓存不存在时迁移明确约定的旧键，不扫描或猜测其他来源。
function readLegacyCache(): ChatCacheSnapshot {
  const values: Record<string, unknown> = {};
  let threads: Thread[] = [];
  for (const key of legacyKeys) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    const value = JSON.parse(raw);
    if (key === "chat-threads-v2") {
      if (!Array.isArray(value)) throw new Error("旧会话缓存格式无效，请先备份原始数据");
      threads = value;
    } else values[key] = value;
  }
  return { threads, values };
}

// 合并两份旧快照：会话按 id 去重（浏览器侧覆盖同 id 旧记录），偏好按键合并（浏览器侧覆盖）。
function mergeSnapshots(base: ChatCacheSnapshot, override: ChatCacheSnapshot): ChatCacheSnapshot {
  const threads = [...base.threads];
  for (const thread of override.threads) {
    const index = threads.findIndex((item) => item.id === thread.id);
    if (index >= 0) threads[index] = thread;
    else threads.push(thread);
  }
  return { threads, values: { ...base.values, ...override.values } };
}

// 应用挂载前确定唯一缓存介质；读取失败时保留磁盘与旧缓存，交由界面重新读取。
export async function initializeChatCache() {
  try {
    const desktop = window.chatCache;
    // 桌面端首次启动：文件缓存为空时把浏览器 IndexedDB 的既有会话合并迁入文件缓存。
    let migratedFromBrowser = false;
    let readLegacy = readLegacyCache;
    if (desktop) {
      // 迁移读取失败不阻塞桌面端启动，只是本次少迁一份浏览器旧数据。
      const browserSnapshot = await readBrowserSnapshot().catch(() => null);
      if (browserSnapshot) {
        readLegacy = () => mergeSnapshots(readLegacyCache(), browserSnapshot);
        migratedFromBrowser = true;
      }
    }
    const backend: ChatCacheBackend = desktop ? {
      async read() {
        const result = await desktop.read();
        cacheDirectory.value = result.directory;
        return result.snapshot;
      },
      write: (changes) => desktop.write(changes),
    } : createBrowserBackend();
    cache = createChatCache(backend, (status, error = "") => {
      cacheStatus.value = status;
      cacheError.value = error;
    });
    await cache.initialize(readLegacy);
    cacheReady.value = true;
    // 迁移提交成功后才移除旧键，避免重复存储大附件和失败时丢失原始记录。
    for (const key of legacyKeys) localStorage.removeItem(key);
    if (desktop) {
      // 浏览器库已完成迁入文件缓存的使命，成功后清理，避免大附件重复占用空间。
      if (migratedFromBrowser) void indexedDB.deleteDatabase("chat-cache-v1");
      desktop.onFlush(() => cache.flush());
      await desktop.ready();
    }
    // 页面隐藏或刷新时尽早发起写入；桌面正常关闭另有主进程等待确认。
    window.addEventListener("pagehide", () => { void cache.flush().catch(() => {}); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) void cache.flush().catch(() => {});
    });
  } catch (error) {
    cacheReady.value = false;
    cacheStatus.value = "error";
    cacheError.value = error instanceof Error ? error.message : "会话缓存读取失败";
  }
}

// 为现有 Pinia 数据操作提供统一缓存入口，避免其他模块直接访问存储介质。
export function getChatCache() { return cache; }

// 保存失败时显式重试，错误状态由控制器负责保留与展示。
export async function retryChatCache() { await cache.flush().catch(() => {}); }

// 弹出系统目录选择框（仅桌面端），取消时返回空字符串。
export async function chooseCacheDirectory(): Promise<string> {
  const desktop = window.chatCache;
  if (!desktop?.chooseDirectory) return "";
  return (await desktop.chooseDirectory()) || "";
}

// 更换数据存储目录（仅桌面端）：主进程搬移会话文件并记录选择，成功后返回新目录。
export async function setCacheDirectory(target: string): Promise<string> {
  const desktop = window.chatCache;
  if (!desktop?.setDirectory) throw new Error("仅桌面端支持更换数据目录");
  const directory = await desktop.setDirectory(target);
  cacheDirectory.value = directory;
  return directory;
}
