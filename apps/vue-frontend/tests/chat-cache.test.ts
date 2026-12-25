import assert from 'node:assert/strict';
import { cacheDirectory, cacheReady, createChatCache, getChatCache, initializeChatCache, type ChatCacheChanges, type ChatCacheSnapshot } from '../src/lib/chat-cache.ts';
import type { Thread } from '../src/lib/chat-types.ts';

const thread = { id: 'one', title: '测试会话', queued: [], items: [{ text: '消息', images: [{ dataUrl: 'x'.repeat(6 * 1024 * 1024) }] }] } as unknown as Thread;
const writes: ChatCacheChanges[] = [];
let fail = false;
let stored: ChatCacheSnapshot | null = null;
const cache = createChatCache({
  // 用存储边界模拟容量错误，其余排队与迁移逻辑均执行真实控制器。
  async read() { return stored; },
  async write(changes) {
    if (fail) throw new Error('磁盘已满');
    writes.push(structuredClone(changes));
    stored = { threads: changes.threads, values: changes.values };
  },
});

await cache.initialize(() => ({ threads: [thread], values: { 'chat-drafts-v1': { one: '旧草稿' } } }));
assert.equal(writes[0].threads[0].items[0].images?.[0].dataUrl.length, 6 * 1024 * 1024);
assert.equal(cache.readValue<Record<string, string>>('chat-drafts-v1', {}).one, '旧草稿');
cache.writeValue('activeId', 'one');
cache.writeValue('activeId', 'two');
cache.saveThreads([thread, { id: 'two', items: [] } as unknown as Thread]);
await cache.flush();
assert.equal(writes.at(-1)?.values.activeId, 'two');
const changed = { ...thread, title: '改过的标题' };
cache.saveThreads([changed, { id: 'two', items: [] } as unknown as Thread], 'one');
await cache.flush();
assert.deepEqual(writes.at(-1)?.threads.map((item) => item.id), ['one']);
cache.saveThreads([{ id: 'two', items: [] } as unknown as Thread]);
await cache.flush();
assert.deepEqual(writes.at(-1)?.deletedThreadIds, ['one']);
fail = true;
cache.writeValue('activeId', 'latest');
await assert.rejects(cache.flush(), /磁盘已满/);
fail = false;
await cache.flush();
assert.equal(writes.at(-1)?.values.activeId, 'latest');

let release: (() => void) | undefined;
const concurrentWrites: ChatCacheChanges[] = [];
const concurrent = createChatCache({
  async read() { return { threads: [thread], values: {} }; },
  async write(changes) {
    concurrentWrites.push(changes);
    if (concurrentWrites.length === 1) await new Promise<void>((resolve) => { release = resolve; });
  },
});
await concurrent.initialize(() => { throw new Error('已有缓存不能再次导入旧数据'); });
concurrent.saveThreads([{ ...thread, title: '旧状态' }], 'one');
const saving = concurrent.flush();
concurrent.saveThreads([]);
release?.();
await saving;
assert.deepEqual(concurrentWrites[1].deletedThreadIds, ['one']);
assert.deepEqual(concurrentWrites[1].threads, []);
let unexpectedWrite = false;
const unreadable = createChatCache({
  async read() { throw new Error('缓存文件损坏'); },
  async write() { unexpectedWrite = true; },
});
await assert.rejects(unreadable.initialize(() => ({ threads: [], values: {} })), /缓存文件损坏/);
unreadable.saveThreads([thread]);
unreadable.writeValue('activeId', 'one');
await assert.rejects(unreadable.flush(), /尚未读取成功/);
assert.equal(unexpectedWrite, false, '读取失败后不能用空缓存覆盖旧数据');
const invalid = createChatCache({
  async read() { return { threads: [{ id: 'broken' } as Thread], values: {} }; },
  async write() { throw new Error('无效数据不能写回'); },
});
await assert.rejects(invalid.initialize(() => ({ threads: [], values: {} })), /会话缓存格式无效/);

// 桌面端初始化只走主进程文件缓存，不能访问浏览器 IndexedDB 或 localStorage。
const desktopThread = { id: 'desktop-one', title: '桌面会话', items: [], queued: [] } as unknown as Thread;
const desktopWrites: ChatCacheChanges[] = [];
let desktopReady = false;
let desktopFlush: (() => Promise<void>) | undefined;
const desktopBridge = {
  read: async () => ({ snapshot: { threads: [desktopThread], values: { 'chat-active-thread-v1': 'desktop-one' } } as ChatCacheSnapshot, directory: 'D:/chat-data' }),
  write: async (changes: ChatCacheChanges) => { desktopWrites.push(changes); },
  ready: async () => { desktopReady = true; },
  onFlush: (callback: () => Promise<void>) => { desktopFlush = callback; return () => {}; },
  onCacheChanged: () => () => {},
};
const savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const savedDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
const savedIndexedDB = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
const savedLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'indexedDB', { configurable: true, get() { throw new Error('桌面端不应访问 IndexedDB'); } });
Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('桌面端不应访问 localStorage'); } });
Object.defineProperty(globalThis, 'document', { configurable: true, value: { addEventListener: () => {} } });
Object.defineProperty(globalThis, 'window', { configurable: true, value: { chatCache: desktopBridge, addEventListener: () => {} } });
try {
  await initializeChatCache();
  assert.equal(cacheReady.value, true);
  assert.equal(cacheDirectory.value, 'D:/chat-data');
  assert.equal(getChatCache().readThreads()[0].id, 'desktop-one');
  assert.equal(desktopReady, true);
  assert.equal(typeof desktopFlush, 'function');
  getChatCache().saveThreads([{ ...desktopThread, title: '桌面新标题' } as Thread], 'desktop-one');
  await desktopFlush?.();
  assert.equal(desktopWrites.at(-1)?.threads[0].title, '桌面新标题');
} finally {
  for (const [key, descriptor] of [
    ['window', savedWindow],
    ['document', savedDocument],
    ['indexedDB', savedIndexedDB],
    ['localStorage', savedLocalStorage],
  ] as const) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete (globalThis as Record<string, unknown>)[key];
  }
}
console.log('chat-cache.test.ts passed（迁移、大附件、合并写入、增量保存、删除、失败重试及桌面端文件缓存免浏览器存储）');
