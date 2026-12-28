/**
 * 页面无障碍文本摘要测试：覆盖动态文本插值、图片 alt、各类组件文本收集、
 * 去重、可见性过滤与长度截断。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ACCESSIBLE_DETAILS_LIMIT,
  ACCESSIBLE_SUMMARY_LIMIT,
  buildPageAccessibilitySummary,
} from '@/shared/accessibleText';
import { createNode, createPage } from '@/shared/defaults';
import type { Page, SceneNode } from '@/shared/types';

function pageWith(nodes: SceneNode[], name = '测试页'): Page {
  const page = createPage(name);
  page.nodes = nodes;
  return page;
}

test('动态文本按变量求值并去重，隐藏节点不进入摘要', () => {
  const page = pageWith(
    [
      createNode('text', { text: '欢迎 {{name}}，{{suffix|默认值}}' }),
      createNode('text', { text: '欢迎 小明，默认值' }),
      createNode('text', { text: '隐藏文本', visible: false }),
      createNode('group', {
        children: [createNode('text', { text: '分组内容 {{name}}' })],
      }),
      createNode('group', {
        visible: false,
        children: [createNode('text', { text: '隐藏分组内容' })],
      }),
    ],
    '动态页面',
  );
  const { summary, details } = buildPageAccessibilitySummary(page, { name: '小明' });
  assert.ok(summary.startsWith('动态页面：'));
  assert.ok(summary.includes('欢迎 小明，默认值'));
  assert.ok(summary.includes('分组内容 小明'));
  assert.ok(!summary.includes('隐藏文本'));
  assert.ok(!summary.includes('隐藏分组内容'));
  assert.equal(summary.split('欢迎 小明，默认值').length - 1, 1);
  assert.ok(details.includes('页面：动态页面'));
  assert.ok(details.includes('欢迎 小明，默认值'));
});

test('图片 alt 非空时加入摘要，空 alt 视为装饰跳过并支持模板插值', () => {
  const page = pageWith([
    createNode('image', { name: '装饰图', alt: '' }),
    createNode('image', { name: '实验图', alt: '实验装置 {{stage}} 示意图' }),
  ]);
  const { summary, details } = buildPageAccessibilitySummary(page, { stage: '第一阶段' });
  assert.ok(summary.includes('实验装置 第一阶段 示意图'));
  assert.ok(details.includes('实验装置 第一阶段 示意图'));
  assert.ok(!summary.includes('装饰图'));
});

test('收集按钮、选择题、翻转卡片、表格、图表、热点与步骤条文本', () => {
  const page = pageWith([
    createNode('button', { label: '开始学习' }),
    createNode('quizChoice', {
      question: '以下哪个是正确的 {{topic}}？',
      options: [
        { id: 'a', text: '选项甲', correct: true },
        { id: 'b', text: '选项乙', correct: false },
      ],
    }),
    createNode('flipCard', {
      front: { title: '正面标题', body: '正面说明', background: '#fff', color: '#000', accent: '#f00' },
      back: { title: '背面标题', body: '背面说明', background: '#fff', color: '#000', accent: '#f00' },
    }),
    createNode('table', { columns: ['名称', '数量', '备注'] }),
    createNode('chart', { title: '月度销售趋势' }),
    createNode('hotspot', { label: '点击查看实验步骤' }),
    createNode('stepper', {
      steps: [
        { id: 's1', title: '准备材料', desc: '', icon: '' },
        { id: 's2', title: '完成实验', desc: '', icon: '' },
      ],
    }),
  ]);
  const { summary } = buildPageAccessibilitySummary(page, { topic: '方法' });
  for (const expected of [
    '开始学习',
    '以下哪个是正确的 方法？',
    '选项甲',
    '选项乙',
    '正面标题',
    '正面说明',
    '背面标题',
    '背面说明',
    '名称',
    '数量',
    '备注',
    '月度销售趋势',
    '点击查看实验步骤',
    '准备材料',
    '完成实验',
  ]) {
    assert.ok(summary.includes(expected), `摘要应包含「${expected}」`);
  }
});

test('表格只读取关键表头，滑块与标签页内容可读', () => {
  const headers = ['列一', '列二', '列三', '列四', '列五', '列六', '列七', '列八', '列九', '列十'];
  const page = pageWith([
    createNode('table', { columns: headers }),
    createNode('slider', { label: '音量', value: 60, unit: '%' }),
    createNode('tabs', {
      activeIndex: 1,
      items: [
        { id: 't1', label: '标签一', title: '标题一', body: '内容一', icon: '' },
        { id: 't2', label: '标签二', title: '标题二', body: '内容二', icon: '' },
      ],
    }),
  ]);
  const { summary } = buildPageAccessibilitySummary(page, {});
  assert.ok(summary.includes('列八'));
  assert.ok(!summary.includes('列九'));
  assert.ok(summary.includes('音量：60%'));
  assert.ok(summary.includes('标签一'));
  assert.ok(summary.includes('标题二'));
  assert.ok(summary.includes('内容二'));
});

test('计数器节点按最终值输出，重复文本跨类型只保留一次', () => {
  const page = pageWith([
    createNode('text', {
      counter: { from: 0, to: 1200, decimals: 0, separator: true, prefix: '共 ', suffix: ' 项' },
      text: '原始文本',
    }),
    createNode('text', { text: '开始' }),
    createNode('button', { label: '开始' }),
  ]);
  const { summary } = buildPageAccessibilitySummary(page, {});
  assert.ok(summary.includes('共 1,200 项'));
  assert.ok(!summary.includes('原始文本'));
  assert.equal(summary.split('开始').length - 1, 1);
});

test('超长内容按摘要与详情上限截断并追加省略号', () => {
  const nodes: SceneNode[] = [];
  for (let i = 0; i < 160; i += 1) {
    nodes.push(createNode('text', { text: `第${i}条较长的演示文字内容用于测试截断边界` }));
  }
  const page = pageWith(nodes, '长页面');
  const { summary, details } = buildPageAccessibilitySummary(page, {});
  assert.ok(summary.length <= ACCESSIBLE_SUMMARY_LIMIT);
  assert.equal(summary.length, ACCESSIBLE_SUMMARY_LIMIT);
  assert.ok(summary.endsWith('…'));
  assert.ok(details.length <= ACCESSIBLE_DETAILS_LIMIT);
  assert.equal(details.length, ACCESSIBLE_DETAILS_LIMIT);
  assert.ok(details.endsWith('…'));
  assert.ok(details.length > summary.length);
});

test('运行时显隐覆盖与视图状态文本覆盖生效', () => {
  const hidden = createNode('text', { text: '答案：42' });
  const shown = createNode('text', { text: '提示' });
  const quiz = createNode('quizChoice', { question: '题干', options: [{ id: 'a', text: '甲', correct: true }] });
  const page = pageWith([hidden, shown, quiz]);
  const { summary } = buildPageAccessibilitySummary(page, {}, {
    isVisible: (node) => (node.id === hidden.id ? true : node.id === shown.id ? false : node.visible !== false),
    nodeTexts: new Map([[quiz.id, ['题干', 'A. 甲', '回答正确', '解析内容']]]),
  });
  assert.ok(summary.includes('答案：42'));
  assert.ok(!summary.includes('提示'));
  assert.ok(summary.includes('回答正确'));
  assert.ok(summary.includes('解析内容'));
});

test('空白页面给出可读占位说明', () => {
  const page = pageWith([], '空白页');
  const { summary, details } = buildPageAccessibilitySummary(page, {});
  assert.equal(summary, '空白页：本页暂无可读文字内容');
  assert.ok(details.includes('页面：空白页'));
  assert.ok(details.includes('暂无可读文字内容'));
});

test('extraSummary 以分号追加到摘要末尾并写入详情，未传时输出与旧结果逐字相同', () => {
  const page = pageWith([createNode('text', { text: '第一页内容' })], '游戏页');
  const plain = buildPageAccessibilitySummary(page, {});
  assert.deepEqual(plain, { summary: '游戏页：第一页内容', details: '页面：游戏页\n内容：第一页内容' });
  const withExtra = buildPageAccessibilitySummary(page, {}, { extraSummary: 'Lv.2，80 经验，连击 1，已完成 1/2' });
  assert.equal(withExtra.summary, '游戏页：第一页内容；Lv.2，80 经验，连击 1，已完成 1/2');
  assert.equal(withExtra.details, '页面：游戏页\n内容：第一页内容\n游戏状态：Lv.2，80 经验，连击 1，已完成 1/2');
  // 空白摘要被忽略，不影响输出
  const blank = buildPageAccessibilitySummary(page, {}, { extraSummary: '   ' });
  assert.deepEqual(blank, plain);
});

test('extraSummary 超长时截断到 60 字以内，整体摘要与详情仍受 400 / 1200 字上限约束', () => {
  const nodes: SceneNode[] = [];
  for (let i = 0; i < 80; i += 1) {
    nodes.push(createNode('text', { text: `第${i}条较长的演示文字内容用于测试截断边界` }));
  }
  const longExtra = `Lv.6，${'经'.repeat(90)}`;
  const longSummary = buildPageAccessibilitySummary(pageWith(nodes, '长页'), {}, { extraSummary: longExtra });
  assert.ok(longSummary.summary.length <= ACCESSIBLE_SUMMARY_LIMIT);
  assert.ok(longSummary.details.length <= ACCESSIBLE_DETAILS_LIMIT);
  // 短内容页可以完整看到被截断到 ≤60 字的游戏摘要
  const clamped = buildPageAccessibilitySummary(pageWith([], '空页'), {}, { extraSummary: longExtra });
  const extraPart = clamped.summary.split('；')[1] ?? '';
  assert.ok(extraPart.length > 0 && extraPart.length <= 60);
  assert.ok(clamped.summary.length <= ACCESSIBLE_SUMMARY_LIMIT);
  assert.ok(clamped.details.includes('游戏状态：'));
});
