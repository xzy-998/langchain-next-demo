/**
 * 启动时模板文件读取失败的保护测试：
 * 读取失败后暂停对应类型的写回，避免后续保存用空缓存覆盖原文件，同时显示错误提示。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createPage } from '@/shared/defaults';
import { loadSavedPageTemplates, savePageAsTemplate } from '@/lib/snippets';
import { saveComponentTemplate } from '@/lib/componentSnippets';
import { flushSnippetWrites, onStorageError, setFileBackend } from '@/lib/fileBackend';
import { flushStorageWrites, initStorage } from '@/lib/storage';

test('模板文件读取失败时初始化提示错误并暂停写入，其他类型仍可保存', async () => {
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

  const writes: string[] = [];
  const bridge = {
    info: async () => ({ directory: 'D:/pixi-broken-snippets' }),
    stats: async () => ({ directory: 'D:/pixi-broken-snippets', bytes: 0, projects: 0, versions: 0 }),
    listProjects: async () => [],
    getProject: async () => null,
    putProject: async () => undefined,
    deleteProject: async () => undefined,
    listVersions: async () => [],
    putVersion: async () => undefined,
    deleteVersion: async () => undefined,
    deleteVersions: async () => undefined,
    readSnippets: async (kind: string) => {
      if (kind === 'page-templates') throw new Error('数据文件损坏：page-templates.json');
      return null;
    },
    writeSnippets: async (kind: string) => {
      writes.push(kind);
    },
    chooseDirectory: async () => '',
    setDirectory: async (target: string) => target,
    openDirectory: async () => undefined,
    ready: async () => undefined,
    onFlush: () => () => undefined,
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: storage, pixiDesktop: { isDesktop: true, platform: 'win32', storage: bridge } },
    configurable: true,
  });

  await initStorage();
  const messages: string[] = [];
  const dispose = onStorageError((message) => messages.push(message));
  try {
    // 初始化阶段缓冲的错误在订阅后补发：读取失败且提示已暂停保存
    assert.equal(messages.length, 1);
    assert.match(messages[0], /读取我的模板文件失败：数据文件损坏：page-templates\.json/);
    assert.match(messages[0], /已暂停保存我的模板/);
    assert.equal(loadSavedPageTemplates().length, 0);

    // 读取失败后保存模板：内存缓存更新但不会写入文件（也不会触发覆盖提示之外的写入）
    const template = savePageAsTemplate('新模板', createPage('页面'), []);
    assert.equal(loadSavedPageTemplates().length, 1);
    assert.equal(loadSavedPageTemplates()[0].id, template.id);
    await flushSnippetWrites();
    assert.deepEqual(writes, []);
    assert.equal(messages.length, 2);
    assert.match(messages[1], /保存我的模板失败：原文件读取失败/);

    // 组件文件读取成功：保存组件正常写入
    saveComponentTemplate({
      name: '组件',
      nodes: [createNode('text', { id: 'n_c', name: '文字', x: 0, y: 0, width: 80, height: 24 })],
    });
    await flushStorageWrites();
    assert.deepEqual(writes, ['components']);
  } finally {
    dispose();
    setFileBackend(null);
    await flushSnippetWrites();
  }
});
