/**
 * 回归测试：覆盖校验规范化幂等、填充类型回退、细线尺寸保留、克隆前向引用重映射、
 * 颜色工具兜底值与导出标题空白回退等修复点。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeNodes, normalizeProject } from '../src/shared/validation';
import { createNode, createPage, createProject, DEFAULT_EXPORT_OPTIONS } from '../src/shared/defaults';
import { clonePage, duplicateNode } from '../src/shared/nodeOps';
import { hexToNumber, normalizeHex } from '../src/shared/palette';
import { buildExportHtml, escapeHtml } from '../src/shared/exportHtml';
import type { GroupNode, Interaction, Page, Project, ShapeNode, TextNode } from '../src/shared/types';

/** 构造带播放动画动作的点击交互，目标节点 ID 可指向兄弟或后序节点 */
function playActionOn(nodeId: string, actionId: string): Interaction {
  return {
    id: `i_${actionId}`,
    event: 'click',
    actions: [{ id: actionId, type: 'playAnimation', nodeId }],
    condition: null,
    enabled: true,
  };
}

test('规范化对缺少颜色字段的项目幂等：默认兜底颜色在首次输出即为小写', () => {
  const raw = createProject('幂等项目');
  raw.pages[0].nodes = normalizeNodes([
    { type: 'text', id: 't1', shadow: { enabled: true } },
    { type: 'shape', id: 's1' },
  ]);
  const first = normalizeProject(raw);
  const second = normalizeProject(first);
  assert.deepEqual(second, first);
  for (const node of first.pages[0].nodes) {
    assert.equal(node.shadow.color, node.shadow.color.toLowerCase());
  }
});

test('填充类型为非法枚举时回退默认值，而不是原样保留未知字符串', () => {
  const [node] = normalizeNodes([
    { type: 'shape', id: 's_bad', fill: { type: 'hologram', color: '#FFF', color2: 'zzz', angle: 30, opacity: 0.5 } },
  ]) as ShapeNode[];
  assert.equal(node.fill.type, 'solid');
  assert.equal(node.fill.color, '#ffffff');
  assert.equal(node.fill.color2, '#5fd3c4');
  assert.equal(node.fill.angle, 30);
  assert.equal(node.fill.opacity, 0.5);
});

test('规范化保留 1~7px 的细线与细条尺寸，仅把 0 及以下钳制为 1', () => {
  const [line2, line6, zeroW] = normalizeNodes([
    { type: 'shape', id: 'l2', shape: 'line', width: 2, height: 2 },
    { type: 'shape', id: 'l6', shape: 'rect', width: 200, height: 6 },
    { type: 'shape', id: 'z0', width: 0, height: -12 },
  ]) as ShapeNode[];
  assert.equal(line2.width, 2);
  assert.equal(line2.height, 2);
  assert.equal(line6.height, 6);
  assert.equal(zeroW.width, 1);
  assert.equal(zeroW.height, 1);
});

test('复制分组时，先克隆的子节点内指向后序兄弟节点的动作重映射到副本', () => {
  const childA = createNode('text', { id: 'child-a', name: 'A', interactions: [playActionOn('child-b', 'ac-a')] });
  const childB = createNode('text', { id: 'child-b', name: 'B' });
  const group: GroupNode = {
    ...(createNode('group', { id: 'grp-1' }) as GroupNode),
    children: [childA, childB],
  };
  const copy = duplicateNode(group) as GroupNode;
  const copiedA = copy.children[0] as TextNode;
  const copiedB = copy.children[1] as TextNode;
  assert.notEqual(copiedB.id, 'child-b');
  assert.equal(copiedA.interactions[0].actions[0].type, 'playAnimation');
  const action = copiedA.interactions[0].actions[0];
  assert.equal(action.type === 'playAnimation' ? action.nodeId : '', copiedB.id);
  // 原节点保持指向原兄弟
  const originAction = (group.children[0] as TextNode).interactions[0].actions[0];
  assert.equal(originAction.type === 'playAnimation' ? originAction.nodeId : '', 'child-b');
});

test('复制页面时，跨顶层节点的前向动作引用重映射到新页面的节点', () => {
  const first = createNode('text', { id: 'p-a', name: 'A', interactions: [playActionOn('p-b', 'ac-b')] });
  const second = createNode('text', { id: 'p-b', name: 'B' });
  const page: Page = { ...createPage('原页面'), id: 'pg-1', nodes: [first, second] };
  const copy = clonePage(page);
  assert.notEqual(copy.id, 'pg-1');
  const clonedA = copy.nodes[0] as TextNode;
  const clonedB = copy.nodes[1] as TextNode;
  assert.notEqual(clonedB.id, 'p-b');
  const action = clonedA.interactions[0].actions[0];
  assert.equal(action.type === 'playAnimation' ? action.nodeId : '', clonedB.id);
  // 页面内动作的 clipId 等其它字段保持结构完整
  assert.equal(clonedA.interactions[0].actions.length, 1);
});

test('颜色工具：兜底色同样被规范化，hexToNumber 使用调用方提供的兜底数值', () => {
  assert.equal(normalizeHex('not-a-color', '#ABCDEF'), '#abcdef');
  assert.equal(normalizeHex('not-a-color', 'AABBCC'), '#aabbcc');
  assert.equal(normalizeHex('zzz', ''), '');
  assert.equal(hexToNumber('not-a-color', 0x123456), 0x123456);
  assert.equal(hexToNumber('', 0xabcdef), 0xabcdef);
  assert.equal(hexToNumber('not-a-color'), 0);
  assert.equal(hexToNumber('#ABC'), 0xaabbcc);
});

test('导出 HTML 标题为空白时依次回退到项目名称与默认标题', () => {
  const project: Project = createProject('我的演示');
  const blankTitle = buildExportHtml({
    project,
    runtimeCode: '/* runtime */',
    options: { ...DEFAULT_EXPORT_OPTIONS, title: '   ' },
  });
  assert.ok(blankTitle.includes(`<title>${escapeHtml('我的演示')}</title>`));

  const blankName: Project = { ...project, name: '   ' };
  const fallback = buildExportHtml({
    project: blankName,
    runtimeCode: '/* runtime */',
    options: { ...DEFAULT_EXPORT_OPTIONS, title: '' },
  });
  assert.ok(fallback.includes('<title>帧演演示</title>'));
});
