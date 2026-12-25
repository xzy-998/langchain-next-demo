/**
 * 文件存储模式下的「我的模板」「我的组件」与写入队列测试：
 * 覆盖缓存初始化过滤、增删同步更新缓存并入队落盘、排队写入串行执行与失败提示。
 * 使用内存假后端，不依赖 Electron 或浏览器环境。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createPage } from '@/shared/defaults';
import {
  deleteSavedPageTemplate,
  loadSavedPageTemplates,
  parseSavedPageTemplates,
  primeSavedPageTemplates,
  resetFileBackedPageTemplates,
  savePageAsTemplate,
} from '@/lib/snippets';
import {
  deleteSavedComponent,
  loadSavedComponents,
  primeSavedComponents,
  resetFileBackedComponents,
  saveComponentTemplate,
  type SavedComponent,
} from '@/lib/componentSnippets';
import {
  flushSnippetWrites,
  notifyStorageError,
  onStorageError,
  queueSnippetWrite,
  setFileBackend,
  setSnippetWritesBlocked,
  type FileBackend,
} from '@/lib/fileBackend';

/** 创建可覆盖任意方法的文件后端替身 */
function createFakeBackend(overrides: Partial<FileBackend> = {}): FileBackend {
  return {
    kind: 'dev-file',
    info: async () => ({ directory: 'D:/pixi-data' }),
    stats: async () => ({ directory: 'D:/pixi-data', bytes: 0, projects: 0, versions: 0 }),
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
    ...overrides,
  };
}

test('页面模板文件模式：初始化过滤坏条目，增删同步缓存并入队写入文件后端', async () => {
  assert.deepEqual(parseSavedPageTemplates('{bad json'), []);
  assert.deepEqual(parseSavedPageTemplates('[{"id":""}]'), []);

  // 缺少 animations/interactions 数组或分组缺少 children 的节点会被过滤，避免实例化克隆时报错
  const baseTemplate = savePageAsTemplate('基础模板', createPage('基础页'), []);
  const missingArrays = JSON.parse(JSON.stringify(baseTemplate)) as { page: { nodes: unknown[] } };
  missingArrays.page.nodes = [{ id: 'n_bad', type: 'text', name: '坏节点', x: 0, y: 0, width: 10, height: 10 }];
  assert.deepEqual(parseSavedPageTemplates(JSON.stringify([missingArrays])), []);
  const missingChildren = JSON.parse(JSON.stringify(baseTemplate)) as { page: { nodes: unknown[] } };
  missingChildren.page.nodes = [{ id: 'g_bad', type: 'group', name: '坏分组', x: 0, y: 0, width: 10, height: 10, animations: [], interactions: [] }];
  assert.deepEqual(parseSavedPageTemplates(JSON.stringify([missingChildren])), []);

  const calls: { kind: string; count: number; ids: string[] }[] = [];
  const backend = createFakeBackend({
    writeSnippets: async (kind, list) => {
      const items = list as { id: string }[];
      calls.push({ kind, count: items.length, ids: items.map((item) => item.id) });
    },
  });
  setFileBackend(backend);
  try {
    const legacy = savePageAsTemplate('封面模板', createPage('封面'), []);
    // 初始化时混入损坏条目：应被过滤，只保留结构合法模板
    primeSavedPageTemplates([legacy, { id: '坏数据', name: '缺少页面' }]);
    const loaded = loadSavedPageTemplates();
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0].id, legacy.id);
    // 返回缓存副本：外部修改不影响内部缓存
    loaded.push({ ...legacy, id: 'tampered' });
    assert.equal(loadSavedPageTemplates().length, 1);

    const created = savePageAsTemplate('新页面模板', createPage('第二页'), []);
    assert.equal(loadSavedPageTemplates().length, 2);
    await flushSnippetWrites();
    assert.deepEqual(calls.at(-1), {
      kind: 'page-templates',
      count: 2,
      ids: [legacy.id, created.id],
    });

    deleteSavedPageTemplate(created.id);
    assert.deepEqual(
      loadSavedPageTemplates().map((item) => item.id),
      [legacy.id],
    );
    await flushSnippetWrites();
    assert.deepEqual(calls.at(-1), { kind: 'page-templates', count: 1, ids: [legacy.id] });
    assert.equal(calls.length, 2);
  } finally {
    setFileBackend(null);
    resetFileBackedPageTemplates();
    await flushSnippetWrites();
  }
});

test('组件文件模式：初始化过滤坏条目，保存与删除写入组件文件', async () => {
  const calls: { kind: string; count: number; ids: string[] }[] = [];
  const backend = createFakeBackend({
    writeSnippets: async (kind, list) => {
      const items = list as { id: string }[];
      calls.push({ kind, count: items.length, ids: items.map((item) => item.id) });
    },
  });
  setFileBackend(backend);
  try {
    const legacy = saveComponentTemplate({
      name: '指标卡',
      nodes: [createNode('text', { id: 'n_metric', name: '指标', x: 10, y: 20, width: 120, height: 32 })],
    });
    const broken: SavedComponent = { ...legacy, id: 'cmp_broken', nodes: [] };
    primeSavedComponents([legacy, broken, 'not-an-object']);
    const loaded = loadSavedComponents();
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0].id, legacy.id);
    loaded.splice(0, 1);
    assert.equal(loadSavedComponents().length, 1);

    const created = saveComponentTemplate({
      name: '按钮组',
      nodes: [createNode('button', { id: 'n_btn', name: '按钮', x: 40, y: 50, width: 110, height: 40 })],
    });
    assert.equal(loadSavedComponents().length, 2);
    await flushSnippetWrites();
    assert.deepEqual(calls.at(-1), { kind: 'components', count: 2, ids: [legacy.id, created.id] });

    deleteSavedComponent(legacy.id);
    assert.deepEqual(
      loadSavedComponents().map((item) => item.id),
      [created.id],
    );
    await flushSnippetWrites();
    assert.deepEqual(calls.at(-1), { kind: 'components', count: 1, ids: [created.id] });
  } finally {
    setFileBackend(null);
    resetFileBackedComponents();
    await flushSnippetWrites();
  }
});

test('写入队列串行执行，单次失败提示监听器且不阻断后续写入，初始化错误可补发', async () => {
  const calls: string[] = [];
  let releaseFirst: () => void = () => undefined;
  const firstGate = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  const backend = createFakeBackend({
    writeSnippets: async (kind, list) => {
      const tag = `${kind}:${list.length}`;
      calls.push(`start:${tag}`);
      if (calls.length === 1) {
        await firstGate;
        throw new Error('磁盘已满');
      }
      calls.push(`end:${tag}`);
    },
  });
  setFileBackend(backend);
  // 尚无监听器时记录的错误应在订阅时补发
  notifyStorageError('初始化阶段错误');
  const messages: string[] = [];
  const dispose = onStorageError((message) => messages.push(message));
  try {
    assert.deepEqual(messages, ['初始化阶段错误']);
    const first = queueSnippetWrite('page-templates', [{ id: 'a' }]);
    const second = queueSnippetWrite('page-templates', [{ id: 'b' }, { id: 'c' }]);
    await Promise.resolve();
    // 第二次写入必须等待第一次结束（串行队列）
    assert.deepEqual(calls, ['start:page-templates:1']);
    releaseFirst();
    await Promise.all([first, second]);
    assert.deepEqual(calls, ['start:page-templates:1', 'start:page-templates:2', 'end:page-templates:2']);
    assert.equal(messages.length, 2);
    assert.match(messages[1], /保存我的模板失败：磁盘已满/);
  } finally {
    dispose();
    setFileBackend(null);
    await flushSnippetWrites();
  }
});

test('模板文件读取失败时暂停对应写入，避免空缓存覆盖原文件，解除后恢复写入', async () => {
  const calls: string[] = [];
  const backend = createFakeBackend({
    writeSnippets: async (kind) => {
      calls.push(kind);
    },
  });
  setFileBackend(backend);
  const messages: string[] = [];
  const dispose = onStorageError((message) => messages.push(message));
  try {
    setSnippetWritesBlocked('page-templates', true);
    await queueSnippetWrite('page-templates', [{ id: 'new' }]);
    assert.deepEqual(calls, []);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /保存我的模板失败：原文件读取失败/);

    // 未被暂停的组件文件仍可正常写入
    await queueSnippetWrite('components', [{ id: 'cmp' }]);
    assert.deepEqual(calls, ['components']);

    // 解除暂停后恢复正常写入
    setSnippetWritesBlocked('page-templates', false);
    await queueSnippetWrite('page-templates', [{ id: 'new' }]);
    assert.deepEqual(calls, ['components', 'page-templates']);
  } finally {
    dispose();
    setSnippetWritesBlocked('page-templates', false);
    setSnippetWritesBlocked('components', false);
    setFileBackend(null);
    await flushSnippetWrites();
  }
});
