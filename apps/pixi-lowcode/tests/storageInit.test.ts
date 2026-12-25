/**
 * 存储初始化（桌面端文件存储）集成测试：
 * 通过内存替身模拟 window.pixiDesktop 与 localStorage，验证 initStorage 检测文件后端、
 * 迁移旧 localStorage 中的我的模板/我的组件、更新存储信息与统计、目录选择/更换/打开，
 * 以及桌面端落盘握手注册与模板写入队列。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createPage } from '@/shared/defaults';
import {
  COMPONENT_SNIPPET_STORAGE_KEY,
  loadSavedComponents,
  saveComponentTemplate,
} from '@/lib/componentSnippets';
import {
  PAGE_TEMPLATE_STORAGE_KEY,
  deleteSavedPageTemplate,
  loadSavedPageTemplates,
  savePageAsTemplate,
} from '@/lib/snippets';
import {
  changeDataDirectory,
  chooseDataDirectory,
  flushStorageWrites,
  getStorageInfo,
  getStorageStats,
  initStorage,
  markDesktopStorageReady,
  openDataDirectory,
  registerDesktopFlush,
} from '@/lib/storage';

/** 创建内存 localStorage 替身 */
function createLocalStorage(): { storage: Record<string, unknown>; map: Map<string, string> } {
  const map = new Map<string, string>();
  const storage = {
    getItem: (key: string) => (map.has(key) ? (map.get(key) as string) : null),
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
  return { storage, map };
}

test('桌面端初始化：读取文件目录、迁移旧 localStorage 模板与组件并支持目录操作与落盘握手', async () => {
  const { storage, map } = createLocalStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });

  const dataRoot = 'D:/pixi-data-test';
  const nextRoot = 'D:/pixi-data-next';
  const files = new Map<string, unknown[]>();
  const writeCounts: Record<string, number> = { 'page-templates': 0, components: 0 };
  const stats = { directory: dataRoot, bytes: 4096, projects: 2, versions: 3 };
  const calls: string[] = [];
  let chooseResult = nextRoot;
  let onFlushCallback: (() => Promise<void> | void) | null = null;
  let disposeFlushCalled = 0;
  let readyCalled = false;
  const bridge = {
    info: async () => ({ directory: dataRoot }),
    stats: async () => stats,
    listProjects: async () => [],
    getProject: async () => null,
    putProject: async () => undefined,
    deleteProject: async () => undefined,
    listVersions: async () => [],
    putVersion: async () => undefined,
    deleteVersion: async () => undefined,
    deleteVersions: async () => undefined,
    readSnippets: async (kind: string) => (files.has(kind) ? (files.get(kind) as unknown[]) : null),
    writeSnippets: async (kind: string, list: unknown[]) => {
      writeCounts[kind] = (writeCounts[kind] ?? 0) + 1;
      files.set(kind, list);
    },
    chooseDirectory: async () => {
      calls.push('choose');
      return chooseResult;
    },
    setDirectory: async (target: string) => {
      calls.push(`set:${target}`);
      return target;
    },
    openDirectory: async () => {
      calls.push('open');
    },
    ready: async () => {
      readyCalled = true;
    },
    onFlush: (callback: () => Promise<void> | void) => {
      onFlushCallback = callback;
      return () => {
        disposeFlushCalled += 1;
      };
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: storage, pixiDesktop: { isDesktop: true, platform: 'win32', storage: bridge } },
    configurable: true,
  });

  // 先在浏览器模式下写入旧 localStorage 数据，作为首次启用文件存储时的迁移来源
  const legacyTemplate = savePageAsTemplate('旧模板', createPage('旧页面'), []);
  const legacyComponent = saveComponentTemplate({
    name: '旧组件',
    nodes: [createNode('text', { id: 'n_legacy', name: '旧文字', x: 0, y: 0, width: 100, height: 30 })],
  });
  assert.ok(map.has(PAGE_TEMPLATE_STORAGE_KEY));
  assert.ok(map.has(COMPONENT_SNIPPET_STORAGE_KEY));

  await initStorage();
  // 再次调用保持幂等，不重复初始化
  await initStorage();

  // 首次启用文件存储：两类旧数据迁移到文件并清理旧 localStorage 键
  assert.deepEqual(
    loadSavedPageTemplates().map((item) => item.id),
    [legacyTemplate.id],
  );
  assert.deepEqual(
    loadSavedComponents().map((item) => item.id),
    [legacyComponent.id],
  );
  assert.equal((files.get('page-templates') as { id: string }[]).length, 1);
  assert.equal((files.get('components') as { id: string }[]).length, 1);
  assert.equal(map.has(PAGE_TEMPLATE_STORAGE_KEY), false);
  assert.equal(map.has(COMPONENT_SNIPPET_STORAGE_KEY), false);
  assert.equal(writeCounts['page-templates'], 1);
  assert.equal(writeCounts.components, 1);

  // 存储信息与统计
  const info = getStorageInfo();
  assert.deepEqual(info, {
    kind: 'desktop',
    label: '桌面端本地文件存储',
    directory: dataRoot,
    canChangeDirectory: true,
    canOpenDirectory: true,
  });
  assert.deepEqual(await getStorageStats(), stats);

  // 目录操作：选择目录、更换目录（更新当前目录）、打开目录
  assert.equal(await chooseDataDirectory(), nextRoot);
  assert.equal(await changeDataDirectory(nextRoot), nextRoot);
  assert.equal(getStorageInfo().directory, nextRoot);
  await openDataDirectory();
  assert.deepEqual(calls, ['choose', `set:${nextRoot}`, 'open']);

  // 桌面端落盘握手注册与就绪通知
  const dispose = registerDesktopFlush(() => Promise.resolve());
  assert.equal(typeof dispose, 'function');
  assert.equal(typeof onFlushCallback, 'function');
  await (onFlushCallback as unknown as () => Promise<void>)();
  markDesktopStorageReady();
  await Promise.resolve();
  assert.equal(readyCalled, true);
  dispose?.();
  assert.equal(disposeFlushCalled, 1);

  // 文件模式下继续保存/删除模板：缓存即时更新并异步入队写回
  const created = savePageAsTemplate('新模板', createPage('新页面'), []);
  assert.equal(loadSavedPageTemplates().length, 2);
  await flushStorageWrites();
  assert.equal((files.get('page-templates') as { id: string }[]).length, 2);
  deleteSavedPageTemplate(created.id);
  await flushStorageWrites();
  assert.deepEqual(
    (files.get('page-templates') as { id: string }[]).map((item) => item.id),
    [legacyTemplate.id],
  );
});
