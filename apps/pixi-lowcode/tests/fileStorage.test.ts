/**
 * 本地文件存储核心与 Vite 开发中间件测试：
 * 使用临时目录验证双模式目录解析、项目与版本读写、原子写入失败保护、我的模板/组件文件、
 * 统计信息、更换数据目录搬迁，以及开发接口的完整 CRUD 与错误处理。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createPixiStore, resolveDataDirectory, type PixiStore } from '../electron/file-store.cjs';
import { createDevStorageMiddleware, STORAGE_PREFIX } from '../electron/dev-middleware.cjs';

/** 创建测试用临时目录并在回调结束后清理 */
async function withTempDir(run: (root: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(path.join(tmpdir(), 'pixi-file-store-test-'));
  try {
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

/** 构造测试项目数据 */
function makeProject(id: string, name: string, updatedAt: string, assetDataUrl = ''): Record<string, unknown> & { id: string } {
  return {
    schema: 'pixi-lowcode/v1',
    id,
    name,
    description: `${name} 描述`,
    templateId: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt,
    canvas: { width: 1920, height: 1080 },
    pages: [{ id: `page_${id}`, name: '封面', nodes: [], background: {}, transition: {} }],
    variables: [],
    assets: assetDataUrl ? [{ id: 'asset_1', kind: 'image', name: '图.svg', mime: 'image/svg+xml', dataUrl: assetDataUrl, size: 10 }] : [],
    settings: {},
  };
}

/** 构造测试历史版本记录 */
function makeVersion(id: string, projectId: string, createdAt: number, name: string): {
  id: string;
  projectId: string;
  createdAt: number;
  label: string;
  project: Record<string, unknown>;
} {
  return { id, projectId, createdAt, label: '自动保存', project: makeProject(projectId, name, '2026-01-01T00:00:00.000Z') };
}

test('resolveDataDirectory 遵循环境变量、用户目录记录、开发目录与绿色/回退双模式', async () => {
  await withTempDir(async (root) => {
    const appDir = path.join(root, 'app');
    await mkdir(appDir, { recursive: true });
    const executablePath = path.join(appDir, 'pixi-lowcode.exe');
    const userDataPath = path.join(root, 'roaming');
    const settingsFile = path.join(root, 'pixi-data-root.json');

    // 开发模式始终使用项目内 .pixi-data
    assert.equal(
      resolveDataDirectory({ packaged: false, executablePath, projectRoot: path.join(root, 'project') }),
      path.resolve(root, 'project', '.pixi-data'),
    );

    // 安装版：安装目录可写时使用程序旁 data/pixi-lowcode-data（绿色模式）
    const green = resolveDataDirectory({ packaged: true, executablePath, projectRoot: path.join(root, 'project'), userDataPath });
    assert.equal(green, path.join(appDir, 'data', 'pixi-lowcode-data'));
    assert.ok((await stat(green)).isDirectory());

    // 安装目录不可写（父路径是普通文件）时退回用户数据目录
    const blocker = path.join(root, 'readonly-blocker');
    await writeFile(blocker, 'x', 'utf8');
    const fallback = resolveDataDirectory({
      packaged: true,
      executablePath: path.join(blocker, 'pixi-lowcode.exe'),
      projectRoot: path.join(root, 'project'),
      userDataPath,
    });
    assert.equal(fallback, path.join(userDataPath, 'pixi-lowcode-data'));

    // 用户更换过目录时以记录文件为准（安装版与开发版都优先）
    const custom = path.join(root, 'custom', '我的数据');
    await mkdir(custom, { recursive: true });
    await writeFile(settingsFile, JSON.stringify({ directory: custom }), 'utf8');
    assert.equal(resolveDataDirectory({ packaged: true, executablePath, userDataPath, settingsFile }), path.resolve(custom));
    assert.equal(resolveDataDirectory({ packaged: false, projectRoot: path.join(root, 'project'), settingsFile }), path.resolve(custom));

    // 环境变量显式指定优先级最高
    const envDirectory = path.join(root, 'env-data');
    assert.equal(
      resolveDataDirectory({ packaged: true, executablePath, userDataPath, settingsFile, envDirectory }),
      path.resolve(envDirectory),
    );

    // 损坏的记录文件不会阻断目录解析
    await writeFile(settingsFile, '{broken', 'utf8');
    assert.equal(
      resolveDataDirectory({ packaged: false, projectRoot: path.join(root, 'project'), settingsFile }),
      path.resolve(root, 'project', '.pixi-data'),
    );
  });
});

test('项目与版本文件读写、删除、并发写入与损坏文件跳过', async () => {
  await withTempDir(async (root) => {
    const store = createPixiStore(root);
    assert.deepEqual(await store.listProjects(), []);
    assert.equal(await store.getProject('proj_missing'), null);

    // 含 1MB 内嵌素材的项目可完整写入并跨实例读取
    const bigDataUrl = `data:image/svg+xml;base64,${'A'.repeat(1024 * 1024)}`;
    const first = makeProject('proj_a', '项目甲', '2026-01-02T00:00:00.000Z', bigDataUrl);
    const second = makeProject('proj_b', '项目乙', '2026-01-01T00:00:00.000Z');
    await store.putProject(first);
    await store.putProject(second);
    const reopened = createPixiStore(root);
    const listed = await reopened.listProjects();
    assert.equal(listed.length, 2);
    assert.equal((await reopened.getProject('proj_a'))?.name, '项目甲');
    assert.equal(((await reopened.getProject('proj_a'))?.assets as { dataUrl: string }[])[0].dataUrl, bigDataUrl);
    assert.ok((await stat(path.join(root, 'projects', 'proj_a', 'project.json'))).size > 1024 * 1024);

    // 覆盖写入以最后一次为准
    await reopened.putProject(makeProject('proj_a', '项目甲改', '2026-01-03T00:00:00.000Z'));
    assert.equal((await store.getProject('proj_a'))?.name, '项目甲改');

    // 并发写入按队列串行，同一项目多次写入最终保持最后一次结果
    await Promise.all([
      store.putProject(makeProject('proj_a', '并发一', '2026-01-04T00:00:00.000Z')),
      store.putProject(makeProject('proj_a', '并发二', '2026-01-05T00:00:00.000Z')),
      ...Array.from({ length: 6 }, (_, index) => store.putProject(makeProject(`proj_c${index}`, `并发项目 ${index}`, '2026-01-01T00:00:00.000Z'))),
    ]);
    assert.equal((await store.getProject('proj_a'))?.name, '并发二');
    assert.equal((await store.listProjects()).length, 8);

    // 历史版本：写入、列表、单条删除与按项目清理
    await store.putVersion(makeVersion('ver_1', 'proj_a', 1, '版本一'));
    await store.putVersion(makeVersion('ver_2', 'proj_a', 2, '版本二'));
    await store.putVersion(makeVersion('ver_3', 'proj_b', 3, '版本三'));
    assert.equal((await store.listVersions('proj_a')).length, 2);
    assert.equal((await store.listVersions('proj_b')).length, 1);
    await store.deleteVersion('ver_1');
    assert.deepEqual((await store.listVersions('proj_a')).map((item) => item.id), ['ver_2']);
    await store.deleteVersions('proj_a');
    assert.deepEqual(await store.listVersions('proj_a'), []);
    assert.equal((await store.listVersions('proj_b')).length, 1);

    // 删除项目时其历史版本一并移除
    await store.putVersion(makeVersion('ver_4', 'proj_a', 4, '版本四'));
    await store.deleteProject('proj_a');
    assert.equal(await store.getProject('proj_a'), null);
    assert.deepEqual(await store.listVersions('proj_a'), []);
    assert.equal((await store.listVersions('proj_b')).length, 1);

    // 单个损坏的项目文件在列表中被跳过，读取时给出明确错误
    await mkdir(path.join(root, 'projects', 'proj_broken'), { recursive: true });
    await writeFile(path.join(root, 'projects', 'proj_broken', 'project.json'), '{broken', 'utf8');
    const listAfterCorrupt = await store.listProjects();
    assert.equal(listAfterCorrupt.some((item) => item.id === 'proj_broken'), false);
    await assert.rejects(store.getProject('proj_broken'), /数据文件损坏/);

    // 非法标识拒绝路径穿越
    await assert.rejects(store.putProject({ id: '../escape' }), /项目标识无效/);
    await assert.rejects(store.getProject('a/b'), /项目标识无效/);
    await assert.rejects(store.deleteProject('..'), /项目标识无效/);
    await assert.rejects(store.putVersion({ ...makeVersion('ver_5', 'proj_b', 5, 'x'), projectId: '../x' }), /项目标识无效/);
    await assert.rejects(store.deleteVersion('bad/id'), /版本标识无效/);
    assert.equal(await stat(path.join(root, 'projects', 'proj_b')).then(() => true), true);
  });
});

test('原子写入失败时拒绝本次写入、不残留临时文件并保留原项目文件', async () => {
  await withTempDir(async (root) => {
    const store = createPixiStore(root);
    await store.putProject(makeProject('proj_atomic', '旧数据', '2026-01-01T00:00:00.000Z'));
    const projectDir = path.join(root, 'projects', 'proj_atomic');
    const target = path.join(projectDir, 'project.json');
    const backup = path.join(projectDir, 'project.backup.json');
    await rename(target, backup);
    // 在目标位置放一个目录使 rename 原子替换失败
    await mkdir(target, { recursive: true });
    await assert.rejects(store.putProject(makeProject('proj_atomic', '新数据', '2026-01-02T00:00:00.000Z')));
    const leftovers = (await readdir(projectDir)).filter((name) => name.endsWith('.tmp'));
    assert.deepEqual(leftovers, [], '失败写入不应残留临时文件');
    await rm(target, { recursive: true, force: true });
    await rename(backup, target);
    assert.equal((await store.getProject('proj_atomic'))?.name, '旧数据');
  });
});

test('我的模板与我的组件文件读写、缺省与损坏处理及统计信息', async () => {
  await withTempDir(async (root) => {
    const store = createPixiStore(root);
    assert.equal(await store.readSnippets('page-templates'), null);
    assert.equal(await store.readSnippets('components'), null);

    const pageTemplates = [{ id: 'ptpl_1', name: '金句页', createdAt: '2026-01-01T00:00:00.000Z' }];
    const components = [{ id: 'cmp_1', name: '指标卡', createdAt: '2026-01-01T00:00:00.000Z', width: 100, height: 60, nodes: [] }];
    await store.writeSnippets('page-templates', pageTemplates);
    await store.writeSnippets('components', components);
    assert.deepEqual(await createPixiStore(root).readSnippets('page-templates'), pageTemplates);
    assert.deepEqual(await createPixiStore(root).readSnippets('components'), components);
    assert.deepEqual(await readFile(path.join(root, 'page-templates.json'), 'utf8').then((text) => JSON.parse(text)), pageTemplates);

    await assert.rejects(store.readSnippets('unknown' as 'components'), /模板类型无效/);
    await assert.rejects(store.writeSnippets('components', {} as unknown[]), /模板数据格式无效/);

    // 统计占用与数量
    await store.putProject(makeProject('proj_s1', '统计一', '2026-01-01T00:00:00.000Z'));
    await store.putProject(makeProject('proj_s2', '统计二', '2026-01-01T00:00:00.000Z'));
    await store.putVersion(makeVersion('ver_s1', 'proj_s1', 1, '版本'));
    const stats = await store.stats();
    assert.equal(stats.directory, path.resolve(root));
    assert.equal(stats.projects, 2);
    assert.equal(stats.versions, 1);
    assert.ok(stats.bytes > 0);

    // 文件损坏与格式不符时给出明确错误
    await writeFile(path.join(root, 'page-templates.json'), '{broken', 'utf8');
    await assert.rejects(store.readSnippets('page-templates'), /数据文件损坏/);
    await writeFile(path.join(root, 'component-snippets.json'), '{"not":"array"}', 'utf8');
    await assert.rejects(store.readSnippets('components'), /数据文件格式无效/);
  });
});

test('更换数据目录会搬迁全部数据并校验目标可写，失败时保持原目录', async () => {
  await withTempDir(async (root) => {
    const source = path.join(root, 'old-data');
    const store: PixiStore = createPixiStore(source);
    await store.putProject(makeProject('proj_move', '搬迁项目', '2026-01-01T00:00:00.000Z'));
    await store.putVersion(makeVersion('ver_move', 'proj_move', 1, '搬迁版本'));
    await store.writeSnippets('page-templates', [{ id: 'ptpl_move', name: '搬迁模板' }]);
    await store.writeSnippets('components', [{ id: 'cmp_move', name: '搬迁组件' }]);

    // 目标目录父路径是文件时搬迁失败，原目录与数据保持不变
    const blocker = path.join(root, 'blocker-file');
    await writeFile(blocker, 'x', 'utf8');
    await assert.rejects(store.relocate(path.join(blocker, 'target')));
    assert.equal(store.directory, path.resolve(source));
    assert.equal((await store.getProject('proj_move'))?.name, '搬迁项目');

    // 搬迁到带中文与空格的新目录（目标中已有空的 projects 目录时允许复用）
    const target = path.join(root, '新数据 目录');
    await mkdir(path.join(target, 'projects'), { recursive: true });
    const next = await store.relocate(target);
    assert.equal(next, path.resolve(target));
    assert.equal(store.directory, path.resolve(target));

    // 原目录不再保留数据，新目录可被全新实例完整读取
    assert.equal(await stat(path.join(source, 'projects')).then(() => true, () => false), false);
    assert.equal(await stat(path.join(source, 'page-templates.json')).then(() => true, () => false), false);
    const moved = createPixiStore(target);
    assert.equal((await moved.getProject('proj_move'))?.name, '搬迁项目');
    assert.deepEqual((await moved.listVersions('proj_move')).map((item) => item.id), ['ver_move']);
    assert.deepEqual(await moved.readSnippets('page-templates'), [{ id: 'ptpl_move', name: '搬迁模板' }]);
    assert.deepEqual(await moved.readSnippets('components'), [{ id: 'cmp_move', name: '搬迁组件' }]);

    // 搬迁到同一目录时保持原样
    assert.equal(await store.relocate(target), path.resolve(target));
    assert.equal((await store.getProject('proj_move'))?.name, '搬迁项目');
  });
});

test('更换数据目录拒绝别名/包含目录与冲突目标，并发搬迁同一目标只迁移一次且保留数据', async () => {
  await withTempDir(async (root) => {
    const source = path.join(root, 'data');
    const store: PixiStore = createPixiStore(source);
    await store.putProject(makeProject('proj_a', '项目甲', '2026-01-01T00:00:00.000Z'));
    await store.writeSnippets('page-templates', [{ id: 'ptpl_a', name: '模板甲' }]);

    // 同一目录的别名（Windows 大小写差异）直接返回，不触发删除或搬迁
    const alias = process.platform === 'win32' ? path.join(root, 'DATA') : source;
    assert.equal(await store.relocate(alias), path.resolve(source));
    assert.equal((await store.getProject('proj_a'))?.name, '项目甲');

    // 目标位于当前数据目录内部或包含当前数据目录时拒绝
    await assert.rejects(store.relocate(path.join(source, 'projects')), /不能选择当前数据目录内部/);
    await assert.rejects(store.relocate(path.join(source, 'nested')), /不能选择当前数据目录内部/);
    await assert.rejects(store.relocate(root), /不能选择包含当前数据目录/);

    // 目标已存在项目数据或模板文件时拒绝，避免覆盖既有数据
    const conflictProjects = path.join(root, 'conflict-projects');
    await mkdir(path.join(conflictProjects, 'projects', 'proj_old'), { recursive: true });
    await writeFile(
      path.join(conflictProjects, 'projects', 'proj_old', 'project.json'),
      JSON.stringify(makeProject('proj_old', '旧项目', '2026-01-01T00:00:00.000Z')),
      'utf8',
    );
    await assert.rejects(store.relocate(conflictProjects), /目标目录已包含项目数据/);
    const conflictFile = path.join(root, 'conflict-file');
    await mkdir(conflictFile, { recursive: true });
    await writeFile(path.join(conflictFile, 'page-templates.json'), '[]', 'utf8');
    await assert.rejects(store.relocate(conflictFile), /目标目录已包含 page-templates\.json/);
    assert.equal(store.directory, path.resolve(source));
    assert.equal((await store.getProject('proj_a'))?.name, '项目甲');

    // 并发搬迁到同一目标：第二个请求在同一目录检查处直接返回，数据只迁移一次且保持完整
    const shared = path.join(root, 'shared-target');
    const [first, second] = await Promise.all([store.relocate(shared), store.relocate(shared)]);
    assert.equal(first, path.resolve(shared));
    assert.equal(second, path.resolve(shared));
    assert.equal(store.directory, path.resolve(shared));
    assert.equal((await store.getProject('proj_a'))?.name, '项目甲');
    assert.deepEqual(await store.readSnippets('page-templates'), [{ id: 'ptpl_a', name: '模板甲' }]);
    assert.equal(await stat(path.join(source, 'projects')).then(() => true, () => false), false);
  });
});

test('搬迁中途失败时回滚已移动条目，原目录与全部数据保持可用', async () => {
  await withTempDir(async (root) => {
    const source = path.join(root, 'source');
    const store: PixiStore = createPixiStore(source);
    await store.putProject(makeProject('proj_rb', '回滚项目', '2026-01-01T00:00:00.000Z'));
    await store.writeSnippets('page-templates', [{ id: 'ptpl_rb', name: '回滚模板' }]);
    const target = path.join(root, 'target');
    const fsPromises = createRequire(import.meta.url)('node:fs/promises') as {
      rename: typeof rename;
      cp: typeof import('node:fs/promises').cp;
    };
    const originalRename = fsPromises.rename;
    const originalCp = fsPromises.cp;
    // 模拟第一阶段：项目目录已移入暂存目录，模板文件移动与复制均失败（如磁盘写满）
    fsPromises.rename = (async (from: Parameters<typeof rename>[0], to: Parameters<typeof rename>[1]) => {
      if (String(from).endsWith('page-templates.json')) throw Object.assign(new Error('模拟占用'), { code: 'EACCES' });
      return originalRename(from, to);
    }) as typeof rename;
    fsPromises.cp = (async () => {
      throw new Error('模拟磁盘已满');
    }) as typeof import('node:fs/promises').cp;
    try {
      await assert.rejects(store.relocate(target), /模拟磁盘已满/);
    } finally {
      fsPromises.rename = originalRename;
      fsPromises.cp = originalCp;
    }
    // 回滚后根目录不变，项目与模板都还在原目录，目标目录没有残留数据
    assert.equal(store.directory, path.resolve(source));
    assert.equal((await store.getProject('proj_rb'))?.name, '回滚项目');
    assert.deepEqual(await store.readSnippets('page-templates'), [{ id: 'ptpl_rb', name: '回滚模板' }]);
    assert.equal(await stat(path.join(target, 'projects')).then(() => true, () => false), false);
    assert.equal(await stat(path.join(target, 'page-templates.json')).then(() => true, () => false), false);
    const leftovers = (await readdir(target)).filter((name) => name.startsWith('.pixi-relocate-'));
    assert.deepEqual(leftovers, []);
  });
});

test('数据目录不可用（所在磁盘未挂载或路径是文件）时读取给出明确错误', async () => {
  await withTempDir(async (root) => {
    // 父目录不存在：模拟记录的数据目录位于未挂载的可移动盘/网络盘
    const unavailable = createPixiStore(path.join(root, 'not-mounted', 'data'));
    await assert.rejects(unavailable.listProjects(), /数据目录不可用：.*所在位置未找到/);
    await assert.rejects(unavailable.stats(), /数据目录不可用/);
    await assert.rejects(unavailable.readSnippets('page-templates'), /数据目录不可用/);
    await assert.rejects(unavailable.listVersions('proj_x'), /数据目录不可用/);

    // 数据目录路径是普通文件
    const blocker = path.join(root, 'blocker-file');
    await writeFile(blocker, 'x', 'utf8');
    const notDirectory = createPixiStore(blocker);
    await assert.rejects(notDirectory.listProjects(), /数据目录不可用：.*不是文件夹/);
    await assert.rejects(notDirectory.getProject('proj_x'), /不是文件夹/);

    // 全新目录（父目录存在但自身尚未创建）仍视为空数据目录
    const fresh = createPixiStore(path.join(root, 'fresh-data'));
    assert.deepEqual(await fresh.listProjects(), []);
    assert.deepEqual(await fresh.stats(), { directory: path.resolve(root, 'fresh-data'), bytes: 0, projects: 0, versions: 0 });
  });
});

test('开发存储中间件提供完整本地文件接口并正确返回错误', async () => {
  await withTempDir(async (root) => {
    const store = createPixiStore(root);
    const middleware = createDevStorageMiddleware(store);
    const server = createServer((req, res) => {
      const url = req.url || '/';
      if (url === STORAGE_PREFIX || url.startsWith(`${STORAGE_PREFIX}/`)) {
        req.url = url.slice(STORAGE_PREFIX.length) || '/';
        void middleware(req, res);
        return;
      }
      res.statusCode = 404;
      res.end();
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as AddressInfo).port;
    const base = `http://127.0.0.1:${port}${STORAGE_PREFIX}`;
    const headers = { 'X-Pixi-Storage': '1', 'Content-Type': 'application/json' };
    const post = async (route: string, body: unknown): Promise<{ status: number; data: unknown }> => {
      const response = await fetch(`${base}${route}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      const text = await response.text();
      return { status: response.status, data: text ? JSON.parse(text) : null };
    };
    /** 直接构造 HTTP 请求，用于模拟任意 Host / Origin / 请求头组合 */
    const raw = (options: { method?: string; route: string; headers?: Record<string, string>; body?: string }): Promise<{ status: number; text: string }> =>
      new Promise((resolve, reject) => {
        const req = httpRequest(
          {
            host: '127.0.0.1',
            port,
            path: `${STORAGE_PREFIX}${options.route}`,
            method: options.method ?? 'GET',
            headers: options.headers,
          },
          (res) => {
            let text = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
              text += chunk;
            });
            res.on('end', () => resolve({ status: res.statusCode ?? 0, text }));
          },
        );
        req.on('error', reject);
        if (options.body !== undefined) req.write(options.body);
        req.end();
      });
    try {
      // 目录信息
      const infoResponse = await fetch(`${base}/info`, { headers: { 'X-Pixi-Storage': '1' } });
      assert.equal(infoResponse.status, 200);
      const info = (await infoResponse.json()) as { directory: string };
      assert.equal(info.directory, path.resolve(root));

      // 项目与版本 CRUD
      assert.deepEqual((await post('/list-projects', {})).data, []);
      const project = makeProject('proj_dev', '开发接口项目', '2026-01-01T00:00:00.000Z');
      assert.equal((await post('/put-project', { project })).status, 200);
      assert.deepEqual((await post('/get-project', { id: 'proj_dev' })).data, project);
      assert.equal((await post('/get-project', { id: 'proj_none' })).data, null);
      assert.equal(((await post('/list-projects', {})).data as unknown[]).length, 1);

      const version = makeVersion('ver_dev', 'proj_dev', 10, '开发版本');
      assert.equal((await post('/put-version', { record: version })).status, 200);
      assert.deepEqual((await post('/list-versions', { projectId: 'proj_dev' })).data, [version]);
      assert.equal((await post('/delete-version', { id: 'ver_dev' })).status, 200);
      assert.deepEqual((await post('/list-versions', { projectId: 'proj_dev' })).data, []);
      await post('/put-version', { record: version });
      assert.equal((await post('/delete-versions', { projectId: 'proj_dev' })).status, 200);
      assert.deepEqual((await post('/list-versions', { projectId: 'proj_dev' })).data, []);

      // 模板与组件
      assert.equal((await post('/read-snippets', { kind: 'page-templates' })).data, null);
      const list = [{ id: 'ptpl_dev', name: '开发模板' }];
      assert.equal((await post('/write-snippets', { kind: 'page-templates', list })).status, 200);
      assert.deepEqual((await post('/read-snippets', { kind: 'page-templates' })).data, list);
      assert.equal(((await post('/stats', {})).data as { projects: number }).projects, 1);

      assert.equal((await post('/delete-project', { id: 'proj_dev' })).status, 200);
      assert.deepEqual((await post('/list-projects', {})).data, []);

      // 非法标识、未知接口、错误方法与无效请求体
      const invalidId = await post('/put-project', { project: { id: '../escape' } });
      assert.equal(invalidId.status, 500);
      assert.match((invalidId.data as { error: string }).error, /项目标识无效/);
      assert.equal((await post('/unknown', {})).status, 404);
      assert.equal((await fetch(`${base}/list-projects`, { headers: { 'X-Pixi-Storage': '1' } })).status, 404);
      const invalidJson = await fetch(`${base}/list-projects`, { method: 'POST', headers, body: '{broken' });
      assert.equal(invalidJson.status, 500);
      assert.match(((await invalidJson.json()) as { error: string }).error, /JSON/);
      const invalidBody = await post('/list-projects', [1, 2, 3]);
      assert.equal(invalidBody.status, 500);
      assert.match((invalidBody.data as { error: string }).error, /格式无效/);

      // 来源与请求形态校验：非法 Host（DNS 重绑定）、跨站 Origin、缺少自定义请求头、非 JSON 类型与预检请求
      const badHost = await raw({
        method: 'POST',
        route: '/list-projects',
        headers: { Host: 'evil.example:33090', ...headers },
        body: '{}',
      });
      assert.equal(badHost.status, 403);
      assert.match(badHost.text, /禁止访问本地存储接口/);
      const missingHeader = await raw({ route: '/info' });
      assert.equal(missingHeader.status, 403);
      assert.match(missingHeader.text, /缺少本地存储请求标识/);
      const crossOrigin = await raw({
        method: 'POST',
        route: '/list-projects',
        headers: { ...headers, Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' },
        body: '{}',
      });
      assert.equal(crossOrigin.status, 403);
      assert.match(crossOrigin.text, /禁止跨站访问本地存储接口/);
      const wrongType = await raw({
        method: 'POST',
        route: '/list-projects',
        headers: { 'X-Pixi-Storage': '1', 'Content-Type': 'text/plain', Origin: 'http://127.0.0.1:33090' },
        body: '{}',
      });
      assert.equal(wrongType.status, 415);
      assert.match(wrongType.text, /application\/json/);
      const preflight = await raw({ method: 'OPTIONS', route: '/list-projects', headers: { Origin: 'https://evil.example' } });
      assert.equal(preflight.status, 404);
      const sameOrigin = await raw({
        method: 'POST',
        route: '/list-projects',
        headers: { ...headers, Origin: `http://127.0.0.1:${port}`, 'Sec-Fetch-Site': 'same-origin' },
        body: '{}',
      });
      assert.equal(sameOrigin.status, 200);
      assert.deepEqual(JSON.parse(sameOrigin.text), []);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
