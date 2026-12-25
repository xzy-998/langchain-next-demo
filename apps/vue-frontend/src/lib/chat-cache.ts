import { ref } from "vue";
import type { Thread } from "./chat-types";

export type ChatCacheSnapshot = { threads: Thread[]; values: Record<string, unknown> };
export type ChatCacheChanges = ChatCacheSnapshot & { deletedThreadIds: string[] };
export type TrashedThread = Thread & { deletedAt: number };
export type ChatCacheBackend = {
  read: () => Promise<ChatCacheSnapshot | null>;
  write: (changes: ChatCacheChanges) => Promise<void>;
};
// 已删会话默认保留 24 小时，期间可在「最近删除」里恢复，超时自动清除。
export const TRASH_RETENTION_MS = 24 * 60 * 60 * 1000;
const TRASH_KEY = "chat-trash-v1";
const TRASH_MAX_ENTRIES = 100;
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
export function createChatCache(
  backend: ChatCacheBackend,
  report: (status: CacheStatus, error?: string) => void = () => {},
  options: { retentionMs?: number; now?: () => number } = {},
) {
  let threads = new Map<string, Thread>();
  let values: Record<string, unknown> = {};
  let trash: TrashedThread[] = [];
  const dirtyThreads = new Set<string>();
  const dirtyValues = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writing: Promise<void> | undefined;
  let initialized = false;
  const retentionMs = options.retentionMs ?? TRASH_RETENTION_MS;
  const now = options.now ?? Date.now;

  // 回收站条目必须是带数值 deletedAt 的完整会话；坏条目直接丢弃，不影响其余数据。
  function normalizeTrashEntries(input: unknown): TrashedThread[] {
    if (!Array.isArray(input)) return [];
    return input
      .filter((item): item is TrashedThread => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return false;
        const entry = item as Partial<TrashedThread>;
        return typeof entry.id === "string" && Boolean(entry.id) && typeof entry.title === "string" && Array.isArray(entry.items) && typeof entry.deletedAt === "number";
      })
      .sort((left, right) => right.deletedAt - left.deletedAt);
  }

  // 超过保留时长的条目按 deletedAt 过滤；有变化时标记脏并排队写回。
  function purgeExpiredTrash(): boolean {
    const usable = trash.filter((item) => now() - item.deletedAt < retentionMs);
    if (usable.length === trash.length) return false;
    trash = usable;
    writeValue(TRASH_KEY, trash);
    return true;
  }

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
  async function initialize(readLegacy: () => ChatCacheSnapshot | Promise<ChatCacheSnapshot>) {
    report("loading");
    try {
      const stored = await backend.read();
      const snapshot = stored ?? await readLegacy();
      validateSnapshot(snapshot);
      threads = new Map(snapshot.threads.map((thread) => [thread.id, thread]));
      values = snapshot.values;
      initialized = true;
      // 读入磁盘回收站并清掉已过期的条目；清理动作经 writeValue 排队写回。
      trash = normalizeTrashEntries(values[TRASH_KEY]);
      purgeExpiredTrash();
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
      if (current.some((thread) => thread.id === changedId)) threads.set(changedId, current.find((thread) => thread.id === changedId)!);
      dirtyThreads.add(changedId);
    } else {
      const next = new Map(current.map((thread) => [thread.id, thread]));
      threads.forEach((thread) => { if (!next.has(thread.id)) dirtyThreads.add(thread.id); });
      next.forEach((thread) => dirtyThreads.add(thread.id));
      threads = next;
    }
    schedule();
  }

  // 软删除：会话克隆进回收站（同 id 覆盖旧的），磁盘记录由调用方的 persistThreads 移除。
  // 不占 activeId/历史窗口等任何活动列表状态；临时会话不进回收站，由调用方自行判断。
  // 按 deletedAt 升序排好再按上限截断，保证淘汰的永远是最旧条目（磁盘读入的数组是最新在前，
  // 直接尾插截头会把最新条目误删）；克隆发生在删除瞬间，之后中断回调对原会话的修改不会进入回收站。
  function softDeleteThread(thread: Thread) {
    if (!initialized) return;
    const entry = { ...(JSON.parse(JSON.stringify(thread)) as Thread), deletedAt: now() };
    trash = [...trash.filter((item) => item.id !== thread.id), entry].sort((left, right) => left.deletedAt - right.deletedAt);
    if (trash.length > TRASH_MAX_ENTRIES) trash = trash.slice(trash.length - TRASH_MAX_ENTRIES);
    writeValue(TRASH_KEY, trash);
  }

  // 恢复会话：从回收站移出并返回完整会话（已去掉 deletedAt）；不存在或已过期返回 undefined。
  function restoreThread(id: string): Thread | undefined {
    if (!initialized) return undefined;
    purgeExpiredTrash();
    const index = trash.findIndex((item) => item.id === id);
    if (index < 0) return undefined;
    const [entry] = trash.splice(index, 1);
    const { deletedAt: _deletedAt, ...thread } = entry;
    writeValue(TRASH_KEY, trash);
    return thread as Thread;
  }

  // 清空回收站并持久化，返回清理的条目数；供设置页「最近删除」数据清理使用。
  function clearTrash(): number {
    if (!initialized) return 0;
    const count = trash.length;
    trash = [];
    if (count) writeValue(TRASH_KEY, trash);
    return count;
  }

  // 列出未过期的回收站条目，惰性清理过期项并排队写回。
  // 浅克隆隔离顶层引用即可：嵌套内容只读，避免 60 秒轮询对带大附件的回收站做全量 JSON 深拷贝。
  function readTrash(): TrashedThread[] {
    if (!initialized) return [];
    purgeExpiredTrash();
    return trash.map((item) => ({ ...item }));
  }

  // 其他聊天窗口写入后的变更应用：只更新本地内存副本，不触发写回（磁盘已是对方写入的最新状态，
  // 再写回会形成双写回环）。删除的会话从本地移除；keepLocal 中的会话（本窗口正在运行）保留本地版本，
  // 待本地下一次保存时以其内容覆盖。
  function applyRemoteChanges(payload: { threadIds?: string[]; deletedThreadIds?: string[] }, keepLocal?: Set<string>) {
    if (!initialized) return;
    void (async () => {
      try {
        for (const id of payload.deletedThreadIds || []) {
          if (threads.has(id)) {
            threads.delete(id);
            dirtyThreads.delete(id);
          }
        }
        const incoming = payload.threadIds || [];
        if (!incoming.length) return;
        const stored = await backend.read();
        for (const thread of stored?.threads || []) {
          if (!incoming.includes(thread.id) || keepLocal?.has(thread.id)) continue;
          threads.set(thread.id, thread);
          dirtyThreads.delete(thread.id);
        }
      } catch { /* 跨窗口同步失败不影响本窗口 */ }
    })();
  }

  return { initialize, readValue, writeValue, saveThreads, softDeleteThread, restoreThread, clearTrash, readTrash, flush, applyRemoteChanges, readThreads: () => [...threads.values()] };
}

// 将浏览器存储异常统一为 Error，避免 DOMException 或空错误被显示成泛化提示。
function toStorageError(error: unknown, fallback: string): Error {
  if (error instanceof Error) return error;
  const message = error && typeof error === "object" && "message" in error ? String((error as { message?: unknown }).message || "") : "";
  return new Error(message || fallback);
}

// 打开网页端 IndexedDB；仅浏览器预览使用，桌面端只走主进程文件缓存。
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
    request.onerror = () => reject(toStorageError(request.error, "会话数据库打开失败"));
    request.onblocked = () => reject(new Error("会话数据库被其他窗口占用，请关闭旧窗口后重新读取"));
  });
}

// 读取偏好对象库与初始化标记；仅初始化完成的数据库才返回映射。
function readBrowserValues(database: IDBDatabase): Promise<Record<string, unknown> | null> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["values"], "readonly");
    const request = transaction.objectStore("values").getAll();
    transaction.oncomplete = () => {
      if (!request.result.some((item) => item.key === "__initialized")) {
        resolve(null);
        return;
      }
      resolve(Object.fromEntries(request.result.filter((item) => item.key !== "__initialized").map((item) => [item.key, item.value])));
    };
    transaction.onerror = () => reject(toStorageError(request.error || transaction.error, "会话数据库读取失败"));
    transaction.onabort = () => reject(toStorageError(request.error || transaction.error, "会话数据库读取已中止"));
  });
}

// 读取会话主键列表，供单条读取失败时隔离损坏记录。
function readBrowserThreadKeys(database: IDBDatabase): Promise<IDBValidKey[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["threads"], "readonly");
    const request = transaction.objectStore("threads").getAllKeys();
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(toStorageError(request.error || transaction.error, "会话数据库读取失败"));
    transaction.onabort = () => reject(toStorageError(request.error || transaction.error, "会话数据库读取已中止"));
  });
}

// 按主键读取单个会话记录，用于整体读取失败后的逐条恢复。
function readBrowserThread(database: IDBDatabase, key: IDBValidKey): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["threads"], "readonly");
    const request = transaction.objectStore("threads").get(key);
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(toStorageError(request.error || transaction.error, "会话记录读取失败"));
    transaction.onabort = () => reject(toStorageError(request.error || transaction.error, "会话记录读取已中止"));
  });
}

// 整体读取失败时逐条恢复可读会话，跳过错损记录，避免单条损坏阻塞整个应用。
async function recoverBrowserSnapshot(database: IDBDatabase, originalError: unknown): Promise<ChatCacheSnapshot | null> {
  const values = await readBrowserValues(database);
  if (!values) return null;
  const keys = await readBrowserThreadKeys(database);
  const threads: Thread[] = [];
  let failed = 0;
  for (const key of keys) {
    try {
      const thread = await readBrowserThread(database, key);
      if (thread && typeof thread === "object" && !Array.isArray(thread)) threads.push(thread as Thread);
    } catch {
      failed += 1;
    }
  }
  if (keys.length && failed === keys.length) throw toStorageError(originalError, "会话数据库读取失败");
  if (failed) console.warn(`会话缓存有 ${failed} 条损坏记录无法读取，已跳过并保留其余会话`);
  return { threads, values };
}

// 读取浏览器对象库并整理为快照；优先一次事务读完，异常时逐条兜底恢复。
function readBrowserDatabase(database: IDBDatabase): Promise<ChatCacheSnapshot | null> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["threads", "values"], "readonly");
    const threads = transaction.objectStore("threads").getAll();
    const values = transaction.objectStore("values").getAll();
    let requestError: unknown = null;
    threads.onerror = () => { requestError = threads.error; };
    values.onerror = () => { requestError = requestError ?? values.error; };
    let settled = false;
    // 个别记录损坏会让整个 getAll 失败，此时改走逐条读取；全部不可读才向上报错。
    const recover = (fallbackError?: unknown) => {
      if (settled) return;
      settled = true;
      void recoverBrowserSnapshot(database, requestError ?? fallbackError).then(resolve, reject);
    };
    transaction.oncomplete = () => {
      if (settled) return;
      settled = true;
      if (!values.result.some((item) => item.key === "__initialized")) {
        resolve(null);
        return;
      }
      resolve({
        threads: threads.result.filter((thread): thread is Thread => Boolean(thread) && typeof thread === "object" && !Array.isArray(thread)),
        values: Object.fromEntries(values.result.filter((item) => item.key !== "__initialized").map((item) => [item.key, item.value])),
      });
    };
    transaction.onerror = () => recover(threads.error || values.error || transaction.error);
    transaction.onabort = () => recover(transaction.error || new Error("会话数据库读取已中止"));
  });
}

// 网页预览使用异步 IndexedDB 保存完整内容，与 Electron 文件缓存保持明确的介质边界。
function createBrowserBackend(): ChatCacheBackend {
  const opened = openBrowserDatabase();
  return {
    // 只有初始化标记存在时才把数据库视为已迁移的数据源。
    async read() {
      return readBrowserDatabase(await opened);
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

// 跨窗同步时保留本地版本的会话判定（会话层注入：本窗口正在运行回合的会话 id 集合）。
let remoteKeepLocal: (() => Set<string>) | null = null;
export function setRemoteKeepLocalProvider(provider: (() => Set<string>) | null) { remoteKeepLocal = provider; }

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

// Vite 开发服务内通过本机文件接口读写项目目录，会话浏览器页也默认落本地文件。
function createDevFileBackend(): ChatCacheBackend {
  // 统一解析本地接口 JSON 响应，把后端返回的具体原因作为异常信息展示。
  async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    const response = await fetch(url, { cache: "no-store", ...init });
    const text = await response.text();
    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      if (response.ok) throw new Error("本地会话文件响应格式无效");
    }
    if (!response.ok) {
      const detail = payload && typeof payload === "object" && "error" in payload && typeof (payload as { error?: unknown }).error === "string"
        ? (payload as { error: string }).error
        : "";
      throw new Error(detail || `本地会话文件请求失败（${response.status}）`);
    }
    return payload as T;
  }
  return {
    async read() {
      const payload = await requestJson<{ snapshot: ChatCacheSnapshot | null }>("/__dev/chat-cache/read");
      return payload?.snapshot ?? null;
    },
    async write(changes) {
      await requestJson<{ ok?: boolean }>("/__dev/chat-cache/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
    },
  };
}

// 判断是否运行在 Vite 开发服务；生产构建固定关闭，Node 单测缺少 import.meta.env 时保持原行为。
function isViteDevRuntime(): boolean {
  return Boolean(import.meta.env?.DEV);
}

// 网页端首次切到项目文件缓存时，尝试搬迁旧 IndexedDB 数据，旧库不可用时再读取本地键。
async function readDevLegacySnapshot(): Promise<ChatCacheSnapshot> {
  try {
    const database = await openBrowserDatabase();
    try {
      const snapshot = await readBrowserDatabase(database);
      if (snapshot) return snapshot;
    } finally {
      database.close();
    }
  } catch {
    // 旧浏览器数据库不存在或损坏时继续尝试旧本地键，不阻塞新文件存储初始化。
  }
  return readLegacyCache();
}

// 应用挂载前确定唯一缓存介质：桌面端走主进程文件缓存，开发网页端走项目内本地文件，生产网页端使用 IndexedDB。
export async function initializeChatCache() {
  try {
    const desktop = window.chatCache;
    const devFiles = !desktop && isViteDevRuntime();
    const backend: ChatCacheBackend = desktop ? {
      async read() {
        const result = await desktop.read();
        cacheDirectory.value = result.directory;
        return result.snapshot;
      },
      write: (changes) => desktop.write(changes),
    } : devFiles ? createDevFileBackend() : createBrowserBackend();
    cache = createChatCache(backend, (status, error = "") => {
      cacheStatus.value = status;
      cacheError.value = error;
    });
    await cache.initialize(desktop ? (): ChatCacheSnapshot => ({ threads: [], values: {} }) : devFiles ? readDevLegacySnapshot : readLegacyCache);
    cacheReady.value = true;
    if (desktop) {
      desktop.onFlush(() => cache.flush());
      // 其他聊天窗口写入后的跨窗同步：订阅点在缓存模块，具体保留策略由会话层在 onRemoteSync 提供。
      desktop.onCacheChanged?.((payload) => cache.applyRemoteChanges(payload, remoteKeepLocal?.()));
      await desktop.ready();
    } else {
      // 旧版浏览器缓存迁移提交成功后才移除旧键，避免重复存储大附件和失败时丢失原始记录。
      for (const key of legacyKeys) localStorage.removeItem(key);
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
