import assert from 'node:assert/strict';
import { createChatCache, type ChatCacheChanges, type ChatCacheSnapshot } from '../src/lib/chat-cache.ts';
import type { Thread } from '../src/lib/chat-types.ts';

const baseThread = { id: 'one', title: '测试会话', queued: [], items: [{ text: '消息', images: [] }] } as unknown as Thread;

function createHarness(stored: ChatCacheSnapshot | null, options?: { retentionMs?: number }) {
  const writes: ChatCacheChanges[] = [];
  let data = stored;
  let clock = 1_000_000;
  const cache = createChatCache(
    {
      async read() { return data; },
      async write(changes) {
        writes.push(structuredClone(changes));
        data = { threads: [...(data?.threads ?? []).filter((t) => !changes.deletedThreadIds.includes(t.id)), ...changes.threads], values: { ...(data?.values ?? {}), ...changes.values } };
      },
    },
    () => {},
    options ? { retentionMs: options.retentionMs, now: () => clock } : { now: () => clock },
  );
  return {
    cache,
    writes,
    advance: (ms: number) => { clock += ms; },
  };
}

// 软删除：会话进入回收站并持久化，readThreads 不再包含它。
await test('软删除进入回收站并持久化', async () => {
  const { cache, writes } = createHarness(null);
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  const trash = cache.readTrash();
  assert.equal(trash.length, 1);
  assert.equal(trash[0].id, 'one');
  assert.equal(trash[0].title, '测试会话');
  assert.equal(typeof trash[0].deletedAt, 'number');
  await cache.flush();
  assert.deepEqual(writes.at(-1)?.values['chat-trash-v1'], JSON.parse(JSON.stringify(trash)));
});

// 恢复：从回收站取回会话（不带 deletedAt），回收站清空。
await test('恢复取回会话并清空回收站', async () => {
  const { cache } = createHarness(null);
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  const restored = cache.restoreThread('one');
  assert.equal(restored?.title, '测试会话');
  assert.equal(restored?.deletedAt, undefined);
  assert.deepEqual(cache.readTrash(), []);
  assert.equal(cache.restoreThread('one'), undefined, '重复恢复拿不到会话');
});

// 过期：超过保留时长的会话不再出现在回收站，也无法恢复；读列表时惰性清理并写回。
await test('超过保留时长的回收站条目被清理', async () => {
  const { cache, writes, advance } = createHarness(null, { retentionMs: 1000 });
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  advance(1500);
  assert.deepEqual(cache.readTrash(), []);
  assert.equal(cache.restoreThread('one'), undefined);
  await cache.flush();
  assert.deepEqual(writes.at(-1)?.values['chat-trash-v1'], []);
});

// 启动清理：磁盘上已过期的回收站条目在 initialize 时被清掉并持久化。
await test('启动时清理磁盘上已过期的回收站', async () => {
  const { cache, writes } = createHarness(null, { retentionMs: 1000 });
  await cache.initialize(() => ({ threads: [], values: { 'chat-trash-v1': [{ ...JSON.parse(JSON.stringify(baseThread)), deletedAt: 200_000 }] } }));
  assert.deepEqual(cache.readTrash(), []);
  await cache.flush();
  assert.deepEqual(writes.at(-1)?.values['chat-trash-v1'], []);
});

// 保留期限默认 24 小时：23 小时后仍在，25 小时后消失。
await test('默认保留 24 小时', async () => {
  const { cache, advance } = createHarness(null);
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  advance(23 * 60 * 60 * 1000);
  assert.equal(cache.readTrash().length, 1, '23 小时后仍可恢复');
  advance(2 * 60 * 60 * 1000);
  assert.deepEqual(cache.readTrash(), [], '25 小时后自动清除');
});

// 清空回收站：一次移除全部条目并写回空列表。
await test('清空回收站并持久化', async () => {
  const { cache, writes } = createHarness(null);
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  assert.equal(cache.clearTrash(), 1);
  assert.deepEqual(cache.readTrash(), []);
  await cache.flush();
  assert.deepEqual(writes.at(-1)?.values['chat-trash-v1'], []);
  assert.equal(cache.clearTrash(), 0, '重复清空返回 0 且不产生额外变更');
});

// 回收站格式损坏：忽略坏条目，不影响其余缓存读取。
await test('回收站数据损坏时忽略坏条目', async () => {
  const { cache } = createHarness(null);
  await cache.initialize(() => ({ threads: [], values: { 'chat-trash-v1': [{ id: 'broken' }, 'junk', { ...JSON.parse(JSON.stringify(baseThread)), deletedAt: 999_000 }] } }));
  const trash = cache.readTrash();
  assert.equal(trash.length, 1);
  assert.equal(trash[0].id, 'one');
});

// 容量上限：回收站最多保留 100 条，超出时丢掉最旧的。
await test('回收站容量上限 100 条', async () => {
  const { cache } = createHarness(null);
  await cache.initialize(() => ({ threads: [], values: {} }));
  for (let index = 0; index < 105; index += 1) {
    cache.softDeleteThread({ ...baseThread, id: `thread-${index}` } as unknown as Thread);
  }
  const trash = cache.readTrash();
  assert.equal(trash.length, 100);
  assert.equal(trash[0].id, 'thread-5', '最旧的 5 条被丢弃');
  assert.equal(trash.at(-1)?.id, 'thread-104');
});

// 容量淘汰顺序：磁盘读入的回收站是最新在前（normalizeTrashEntries 降序），此时再删除会话，
// 被淘汰的必须是最旧条目，不能误删最新条目（审查发现的顺序颠倒 bug 的回归测试）。
await test('重启后追加删除时淘汰最旧条目而非最新条目', async () => {
  const entries = [];
  for (let index = 100; index >= 1; index -= 1) {
    entries.push({ ...JSON.parse(JSON.stringify(baseThread)), id: `disk-${index}`, deletedAt: index * 1000 });
  }
  const { cache } = createHarness(null);
  await cache.initialize(() => ({ threads: [], values: { 'chat-trash-v1': entries } }));
  cache.softDeleteThread({ ...baseThread, id: 'fresh' } as unknown as Thread);
  const trash = cache.readTrash();
  assert.equal(trash.length, 100);
  assert.equal(trash.at(-1)?.id, 'fresh', '最新删除的条目保留');
  assert.equal(trash.some((item) => item.id === 'disk-1'), false, '最旧条目被淘汰');
  assert.equal(trash.some((item) => item.id === 'disk-100'), true, '次新条目保留');
});

// readTrash 浅克隆隔离：修改返回条目不影响缓存内部状态。
await test('readTrash 返回的条目与缓存内部隔离', async () => {
  const { cache } = createHarness(null);
  await cache.initialize(() => ({ threads: [baseThread], values: {} }));
  cache.softDeleteThread(baseThread);
  const list = cache.readTrash();
  list[0].title = '外部篡改';
  assert.equal(cache.readTrash()[0].title, '测试会话', '外部修改不穿透');
});

async function test(name: string, fn: () => void | Promise<void>) {
  await Promise.resolve()
    .then(fn)
    .then(() => console.log('ok', name));
}
