/**
 * 场景增量变更判断测试：
 * 覆盖无变化、几何/显隐刷新、文本与背景/结构/类型重建，以及分组、alt 与画布尺寸等边界情况。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createNode, createProject } from '../src/shared/defaults';
import { createBlankClip } from '../src/shared/animationPresets';
import { capturePageSnapshot, classifySceneChange } from '../src/lib/sceneDiff';
import type { Page, Project, TextNode } from '../src/shared/types';

/** 创建包含单个文本节点的测试项目与页面，返回两者引用 */
function makeFixture(): { project: Project; page: Page } {
  const project = createProject('场景增量测试');
  const page = project.pages[0];
  page.nodes = [
    createNode('text', { id: 'title', text: '原标题', x: 100, y: 80, width: 400, height: 60 }),
    createNode('shape', { id: 'shape', shape: 'rect', x: 50, y: 200, width: 120, height: 80 }),
  ];
  return { project, page };
}

/** 重新捕获当前页面快照并分类 */
function classify(project: Project, page: Page, prev: ReturnType<typeof capturePageSnapshot>) {
  return classifySceneChange(prev, capturePageSnapshot(page, project));
}

test('完全一致的页面返回 none', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  const next = capturePageSnapshot(page, project);
  assert.deepEqual(classifySceneChange(prev, next), { mode: 'none', changedIds: [] });
});

test('空快照视为重建', () => {
  const { project, page } = makeFixture();
  const next = capturePageSnapshot(page, project);
  assert.equal(classifySceneChange(null, next).mode, 'rebuild');
});

test('移动、旋转、缩放、透明度与显隐变化仅刷新对应节点', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  const text = page.nodes[0];
  text.x = 160;
  text.y = 120;
  text.rotation = 15;
  text.scaleX = 1.2;
  text.scaleY = 0.9;
  text.opacity = 0.5;
  assert.deepEqual(classify(project, page, prev), { mode: 'refresh', changedIds: ['title'] });

  const prevVisible = capturePageSnapshot(page, project);
  text.visible = false;
  assert.deepEqual(classify(project, page, prevVisible), { mode: 'refresh', changedIds: ['title'] });

  const prevLocked = capturePageSnapshot(page, project);
  text.locked = true;
  assert.deepEqual(classify(project, page, prevLocked), { mode: 'refresh', changedIds: ['title'] });
});

test('多个节点同时变化时按绘制顺序返回全部 changedIds', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  page.nodes[0].x += 10;
  page.nodes[1].rotation = 30;
  assert.deepEqual(classify(project, page, prev), { mode: 'refresh', changedIds: ['title', 'shape'] });
});

test('节点宽高变化触发重建，确保文本排版、形状路径与图片按新尺寸重绘', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  page.nodes[0].width = 480;
  assert.equal(classify(project, page, prev).mode, 'rebuild');

  const prevHeight = capturePageSnapshot(page, project);
  page.nodes[1].height = 160;
  assert.equal(classify(project, page, prevHeight).mode, 'rebuild');
});

test('文本内容变化触发重建', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  (page.nodes[0] as TextNode).text = '新标题';
  assert.equal(classify(project, page, prev).mode, 'rebuild');
});

test('页面背景变化触发重建', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  page.background = { ...page.background, color: '#102020' };
  assert.equal(classify(project, page, prev).mode, 'rebuild');
});

test('新增、删除与重排节点触发重建', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);

  page.nodes.push(createNode('shape', { id: 'extra', shape: 'ellipse' }));
  assert.equal(classify(project, page, prev).mode, 'rebuild');

  page.nodes.pop();
  const prevSame = capturePageSnapshot(page, project);
  page.nodes.reverse();
  assert.equal(classify(project, page, prevSame).mode, 'rebuild');

  page.nodes.reverse();
  const prevBeforeDelete = capturePageSnapshot(page, project);
  page.nodes.splice(1, 1);
  assert.equal(classify(project, page, prevBeforeDelete).mode, 'rebuild');
});

test('节点类型变化触发重建', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  page.nodes[1] = createNode('shape', { id: 'shape', shape: 'ellipse' });
  assert.equal(classify(project, page, prev).mode, 'rebuild');
});

test('分组内子节点移动仅刷新子节点，分组自身变化触发重建', () => {
  const { project, page } = makeFixture();
  const group = createNode('group', {
    id: 'group',
    x: 300,
    y: 300,
    width: 500,
    height: 300,
    children: [
      createNode('text', { id: 'childText', text: '子节点', x: 20, y: 20 }),
      createNode('shape', { id: 'childShape', shape: 'rect', x: 60, y: 40 }),
    ],
  });
  page.nodes.push(group);
  const prev = capturePageSnapshot(page, project);

  group.children[0].x = 88;
  assert.deepEqual(classify(project, page, prev), { mode: 'refresh', changedIds: ['childText'] });

  const prevGroup = capturePageSnapshot(page, project);
  group.children[0].x = 99;
  group.x = 320;
  assert.deepEqual(classify(project, page, prevGroup), { mode: 'refresh', changedIds: ['group', 'childText'] });

  const prevGroupWidth = capturePageSnapshot(page, project);
  group.width = 520;
  assert.equal(classify(project, page, prevGroupWidth).mode, 'rebuild');

  const prevGroupContent = capturePageSnapshot(page, project);
  group.name = '分组改名';
  assert.equal(classify(project, page, prevGroupContent).mode, 'rebuild');
});

test('分组内子节点结构变化触发重建', () => {
  const { project, page } = makeFixture();
  const group = createNode('group', {
    id: 'group',
    children: [createNode('text', { id: 'childText', text: '子节点' })],
  });
  page.nodes.push(group);
  const prev = capturePageSnapshot(page, project);
  group.children.push(createNode('shape', { id: 'childShape', shape: 'rect' }));
  assert.equal(classify(project, page, prev).mode, 'rebuild');
});

test('图片 alt 变化不触发刷新或重建，但快照更新后可识别后续几何变化', () => {
  const { project, page } = makeFixture();
  const image = createNode('image', { id: 'pic', assetId: 'a1', alt: '旧描述', x: 200, y: 200 });
  page.nodes.push(image);
  const prev = capturePageSnapshot(page, project);

  image.alt = '新描述';
  assert.deepEqual(classify(project, page, prev), { mode: 'none', changedIds: [] });

  const updated = capturePageSnapshot(page, project);
  image.x = 260;
  assert.deepEqual(classifySceneChange(updated, capturePageSnapshot(page, project)), {
    mode: 'refresh',
    changedIds: ['pic'],
  });
});

test('图片非 alt 内容变化触发重建', () => {
  const { project, page } = makeFixture();
  const image = createNode('image', { id: 'pic', assetId: 'a1', fit: 'cover' });
  page.nodes.push(image);
  const prev = capturePageSnapshot(page, project);
  image.fit = 'contain';
  assert.equal(classify(project, page, prev).mode, 'rebuild');
});

test('仅动画片段变化时走增量刷新，几何同时变化时一并返回节点 ID', () => {
  const { project, page } = makeFixture();
  const clip = createBlankClip();
  page.nodes[0].animations = [clip];
  const prev = capturePageSnapshot(page, project);

  clip.duration = 1200;
  assert.deepEqual(classify(project, page, prev), { mode: 'refresh', changedIds: [] });

  const prevMixed = capturePageSnapshot(page, project);
  clip.delay = 200;
  page.nodes[0].x += 20;
  assert.deepEqual(classify(project, page, prevMixed), { mode: 'refresh', changedIds: ['title'] });
});

test('画布尺寸与页面切换触发重建', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);

  project.canvas = { ...project.canvas, width: 1280 };
  assert.equal(classify(project, page, prev).mode, 'rebuild');

  const project2 = createProject('另一项目');
  const page2 = project2.pages[0];
  page2.nodes = page.nodes.map((node) => node);
  assert.equal(classifySceneChange(prev, capturePageSnapshot(page2, project2)).mode, 'rebuild');
});

test('节点字段键顺序不同但内容一致时签名一致', () => {
  const { project, page } = makeFixture();
  const prev = capturePageSnapshot(page, project);
  const shape = page.nodes[1] as unknown as Record<string, unknown>;
  const reordered: Record<string, unknown> = {};
  for (const key of Object.keys(shape).reverse()) reordered[key] = shape[key];
  page.nodes[1] = reordered as unknown as Page['nodes'][number];
  assert.deepEqual(classify(project, page, prev), { mode: 'none', changedIds: [] });
});
