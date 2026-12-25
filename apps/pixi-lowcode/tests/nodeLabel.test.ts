/**
 * 节点显示名称工具测试：覆盖自定义名称保留、默认名称按内容补充摘要、
 * 各类型兜底与空白内容回退，以及文本节点建议名称。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode } from '@/shared/defaults';
import { nodeDisplayName, suggestTextName } from '@/shared/nodeLabel';
import type { SceneNode } from '@/shared/types';

test('自定义名称原样返回，不被内容摘要替换', () => {
  const text = createNode('text', { name: '封面标题', text: '光合作用' });
  assert.equal(nodeDisplayName(text), '封面标题');
  const button = createNode('button', { name: '主按钮', label: '开始学习' });
  assert.equal(nodeDisplayName(button), '主按钮');
});

test('默认名称的文本节点显示内容摘要并截断过长文本', () => {
  const short = createNode('text', { text: '光合作用' });
  assert.equal(nodeDisplayName(short), '文本 · 光合作用');
  const long = createNode('text', { text: '把每一页内容，做成会呼吸的演示。\n第二行' });
  const label = nodeDisplayName(long);
  assert.ok(label.startsWith('文本 · 把每一页内容，做成会呼'));
  assert.ok(label.endsWith('…'));
  const empty = createNode('text', { text: '   ' });
  assert.equal(nodeDisplayName(empty), '文本');
});

test('按钮、图标、热点、图片、图表与表格按各自内容生成摘要', () => {
  const button = createNode('button', { label: '开始学习' });
  assert.equal(nodeDisplayName(button), '按钮 · 开始学习');
  const icon = createNode('icon', { icon: 'sun', name: '图标' });
  assert.ok(nodeDisplayName(icon).startsWith('图标 · '));
  assert.notEqual(nodeDisplayName(icon), '图标');
  const hotspot = createNode('hotspot', { label: '叶绿体' });
  assert.equal(nodeDisplayName(hotspot), '热点 · 叶绿体');
  const image = createNode('image', { alt: '赵爽弦图' });
  assert.equal(nodeDisplayName(image), '图片 · 赵爽弦图');
  const chart = createNode('chart', { title: '影响因素对比' });
  assert.equal(nodeDisplayName(chart), '数据图表 · 影响因素对比');
  const table = createNode('table', { columns: ['项目', '数值', '备注'] });
  assert.equal(nodeDisplayName(table), '数据表格 · 项目 / 数值');
});

test('形状保留具体默认名称，其他交互节点无内容时回退到类型名称', () => {
  const rect = createNode('shape', { shape: 'rect' });
  assert.equal(rect.name, '矩形');
  assert.equal(nodeDisplayName(rect), '矩形');
  const timer = createNode('timer');
  assert.equal(nodeDisplayName(timer), '计时器');
  const quiz = createNode('quizChoice', { question: '光合作用释放的氧气来自哪里？' });
  assert.ok(nodeDisplayName(quiz).startsWith('选择题 · 光合作用释放的氧气来自'));
  assert.ok(nodeDisplayName(quiz).endsWith('…'));
});

test('suggestTextName 压缩空白并限制长度，供模板文本命名使用', () => {
  assert.equal(suggestTextName('  光合作用  '), '光合作用');
  assert.equal(suggestTextName('第一行\n第二行'), '第一行 第二行');
  assert.equal(suggestTextName(''), '');
  const nodes: SceneNode[] = [createNode('text', { text: '示例' })];
  assert.equal(nodeDisplayName(nodes[0]), '文本 · 示例');
});
