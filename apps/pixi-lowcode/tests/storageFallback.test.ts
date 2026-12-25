/**
 * 存储回退测试：桌面端桥接初始化失败时回退到浏览器本地存储，
 * 验证初始化错误在订阅后补发提示、浏览器模式存储信息与不支持的目录操作报错。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPage } from '@/shared/defaults';
import { PAGE_TEMPLATE_STORAGE_KEY, loadSavedPageTemplates, savePageAsTemplate } from '@/lib/snippets';
import {
  chooseDataDirectory,
  getStorageInfo,
  getStorageStats,
  initStorage,
  markDesktopStorageReady,
  onStorageError,
  openDataDirectory,
  registerDesktopFlush,
} from '@/lib/storage';

test('桌面端桥接初始化失败时回退浏览器存储，并补发初始化错误提示', async () => {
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
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });

  const failingBridge = {
    info: async () => {
      throw new Error('目录不可写');
    },
    stats: async () => ({ directory: '', bytes: 0, projects: 0, versions: 0 }),
    listProjects: async () => [],
    getProject: async () => null,
    putProject: async () => undefined,
    deleteProject: async () => undefined,
    listVersions: async () => [],
    putVersion: async () => undefined,
    deleteVersion: async () => undefined,
    deleteVersions: async () => undefined,
    readSnippets: async () => null,
    writeSnippets: async () => undefined,
    chooseDirectory: async () => '',
    setDirectory: async () => '',
    openDirectory: async () => undefined,
    ready: async () => undefined,
    onFlush: () => () => undefined,
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: storage, pixiDesktop: { isDesktop: true, platform: 'win32', storage: failingBridge } },
    configurable: true,
  });

  // 旧浏览器存储中的模板在回退后仍可读取
  const legacy = savePageAsTemplate('浏览器旧模板', createPage('页面'), []);
  assert.ok(map.has(PAGE_TEMPLATE_STORAGE_KEY));

  // 初始化阶段尚无监听器：错误先缓存，订阅时补发
  await initStorage();
  const messages: string[] = [];
  const dispose = onStorageError((message) => messages.push(message));
  try {
    assert.equal(messages.length, 1);
    assert.match(messages[0], /桌面端文件存储不可用，已回退浏览器本地存储：目录不可写/);
  } finally {
    dispose();
  }

  assert.deepEqual(getStorageInfo(), {
    kind: 'browser',
    label: '浏览器本地存储（IndexedDB）',
    directory: '',
    canChangeDirectory: false,
    canOpenDirectory: false,
  });
  assert.equal(await getStorageStats(), null);
  assert.deepEqual(
    loadSavedPageTemplates().map((item) => item.id),
    [legacy.id],
  );
  assert.equal(registerDesktopFlush(() => undefined), null);
  await markDesktopStorageReady();
  await assert.rejects(() => chooseDataDirectory(), /仅桌面端支持更换数据目录/);
  await assert.rejects(() => openDataDirectory(), /仅桌面端支持打开数据目录/);
  // 回退后项目读写走 IndexedDB；Node 环境无 indexedDB 时给出明确错误
  const storageModule = await import('@/lib/storage');
  await assert.rejects(() => storageModule.listProjects(), /当前环境不支持本地项目存储/);
});
