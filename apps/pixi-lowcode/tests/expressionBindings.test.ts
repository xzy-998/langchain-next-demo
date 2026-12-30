/**
 * 变量驱动视图绑定测试：
 * 覆盖图表标题/分类插值与 categoriesExpr、系列 expr 采样（含 x 循环变量与采样上限）、
 * 进度条 valueExpr 钳制与失败回退、表格/题面/热点/排序/连线/步骤条/标签页/画板/游戏壳文本插值。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_CHART_SAMPLE_POINTS,
  resolveChartCategories,
  resolveChartNode,
  resolveFillBlankNode,
  resolveHotspotNode,
  resolveMatchingNode,
  resolveNodeBindings,
  resolveNodesBindings,
  resolveProgressValue,
  resolveQuizNode,
  resolveSortableNode,
  resolveStepperNode,
  resolveTableNode,
  resolveTabsNode,
} from '@/shared/expressionBindings';
import { createNode } from '@/shared/defaults';

test('resolveChartCategories：categoriesExpr 返回 JSON 数组或逗号字符串', () => {
  const base = createNode('chart', { id: 'c', title: 't', categories: ['旧'] });
  assert.deepEqual(resolveChartCategories({ ...base, categoriesExpr: '["甲","乙","丙"]' }, {}), ['甲', '乙', '丙']);
  assert.deepEqual(resolveChartCategories({ ...base, categoriesExpr: '"一,二,三"' }, {}), ['一', '二', '三']);
  // 表达式错误或空结果时回退到原分类插值
  assert.deepEqual(resolveChartCategories({ ...base, categoriesExpr: '1 / 0', categories: ['{{a}}', 'B'] }, { a: 'A' }), ['A', 'B']);
  // 无表达式时对 categories 逐项插值
  assert.deepEqual(resolveChartCategories({ ...base, categories: ['第 {{n}} 组', '对照'] }, { n: '3' }), ['第 3 组', '对照']);
});

test('resolveChartNode：系列 expr + exprDomain 按采样点求值，循环变量 x 为横轴值', () => {
  const node = createNode('chart', {
    id: 'c1',
    title: '得分 {{score}} 的平方',
    categories: ['a', 'b'],
    series: [
      { name: '平方 {{score}}', values: [1, 2], color: '', expr: 'x * x', exprDomain: { min: 0, max: 4, steps: 5 } },
      { name: '静态', values: [3, 4], color: '' },
    ],
  });
  const resolved = resolveChartNode(node, { score: '7' });
  assert.equal(resolved.title, '得分 7 的平方');
  assert.equal(resolved.series[0].name, '平方 7');
  assert.deepEqual(resolved.series[0].values, [0, 1, 4, 9, 16]);
  assert.deepEqual(resolved.series[1].values, [3, 4]);
  // 原节点不被修改
  assert.deepEqual(node.series[0].values, [1, 2]);
  assert.equal(node.title, '得分 {{score}} 的平方');
});

test('resolveChartNode：无 exprDomain 时 expr 按分类下标求值；表达式失败回退 0', () => {
  const node = createNode('chart', {
    id: 'c2',
    title: 't',
    categories: ['a', 'b', 'c'],
    series: [
      { name: 's1', values: [], color: '', expr: 'x * 10 + 1' },
      { name: 's2', values: [1], color: '', expr: '1 / 0' },
    ],
  });
  const resolved = resolveChartNode(node, {});
  assert.deepEqual(resolved.series[0].values, [1, 11, 21]);
  assert.deepEqual(resolved.series[1].values, [0, 0, 0]);
});

test('resolveChartNode：多系列采样点总数不超过 200', () => {
  const series = Array.from({ length: 5 }, (_, i) => ({
    name: `s${i}`,
    values: [] as number[],
    color: '',
    expr: 'x + 1',
    exprDomain: { min: 0, max: 100, steps: 100 },
  }));
  const node = createNode('chart', { id: 'c3', title: 't', categories: ['a'], series });
  const resolved = resolveChartNode(node, {});
  const total = resolved.series.reduce((sum, item) => sum + item.values.length, 0);
  assert.ok(total <= MAX_CHART_SAMPLE_POINTS, `total=${total}`);
  assert.equal(total, 5 * Math.floor(MAX_CHART_SAMPLE_POINTS / 5));
});

test('resolveProgressValue：valueExpr 表达式求值并钳制 0..100，失败沿用静态值', () => {
  const node = createNode('progress', { id: 'p', value: 30, valueExpr: 'min(score, max) / max * 100' });
  assert.equal(resolveProgressValue(node, { score: '25', max: '50' }), 50);
  assert.equal(resolveProgressValue(node, { score: '80', max: '50' }), 100);
  assert.equal(resolveProgressValue({ ...node, valueExpr: 'score / 0' }, { score: '10' }), 30);
  assert.equal(resolveProgressValue({ ...node, valueExpr: '' }, {}), 30);
});

test('resolveTableNode 与各题型文本插值', () => {
  const table = createNode('table', {
    id: 't',
    columns: ['项目', '得分 {{score}}'],
    rows: [['成绩', '{{score}} 分']],
  });
  const resolvedTable = resolveTableNode(table, { score: '88' });
  assert.deepEqual(resolvedTable.columns, ['项目', '得分 88']);
  assert.deepEqual(resolvedTable.rows, [['成绩', '88 分']]);

  const quiz = createNode('quizChoice', {
    id: 'q',
    prefix: '第 {{n}} 题',
    question: '当 x={{x}} 时结果是？',
    options: [
      { id: 'o1', text: '{{x}} 的平方', correct: true, feedback: '正确：{{x}}²' },
      { id: 'o2', text: '0', correct: false },
    ],
  });
  const resolvedQuiz = resolveQuizNode(quiz, { n: '2', x: '5' });
  assert.equal(resolvedQuiz.question, '当 x=5 时结果是？');
  assert.equal(resolvedQuiz.options[0].text, '5 的平方');
  assert.equal(resolvedQuiz.options[0].feedback, '正确：5²');
  assert.equal(resolvedQuiz.options[1].text, '0');

  const fill = createNode('fillBlank', { id: 'f', prefix: '填一填 {{n}}', question: '水的化学式是 {{hint}}' });
  assert.equal(resolveFillBlankNode(fill, { n: '1', hint: 'H₂O' }).question, '水的化学式是 H₂O');

  const hotspot = createNode('hotspot', { id: 'h', label: '看 {{a}}', tip: '提示 {{b}}' });
  assert.equal(resolveHotspotNode(hotspot, { a: '这里', b: '一条' }).label, '看 这里');
  assert.equal(resolveHotspotNode(hotspot, { a: '这里', b: '一条' }).tip, '提示 一条');

  const sortable = createNode('sortable', { id: 's', prompt: '排序 {{n}}', items: [{ id: 'i1', text: '条目 {{n}}' }] });
  assert.equal(resolveSortableNode(sortable, { n: '3' }).prompt, '排序 3');
  assert.equal(resolveSortableNode(sortable, { n: '3' }).items[0].text, '条目 3');

  const matching = createNode('matching', {
    id: 'm',
    prompt: '配对 {{n}}',
    pairs: [{ id: 'p1', left: '左 {{a}}', right: '右 {{b}}' }],
  });
  const resolvedMatching = resolveMatchingNode(matching, { n: '4', a: 'A', b: 'B' });
  assert.equal(resolvedMatching.prompt, '配对 4');
  assert.equal(resolvedMatching.pairs[0].left, '左 A');

  const stepper = createNode('stepper', { id: 'st', steps: [{ id: 's1', title: '步骤 {{n}}', desc: '说明 {{a}}', icon: 'target' }] });
  assert.equal(resolveStepperNode(stepper, { n: '2', a: 'B' }).steps[0].title, '步骤 2');

  const tabs = createNode('tabs', { id: 'tb', items: [{ id: 't1', label: '{{a}}', title: '标题 {{b}}', body: '正文', icon: 'sparkles' }] });
  const resolvedTabs = resolveTabsNode(tabs, { a: '甲乙', b: '丙' });
  assert.equal(resolvedTabs.items[0].label, '甲乙');
  assert.equal(resolvedTabs.items[0].title, '标题 丙');
});

test('resolveNodesBindings 递归处理分组子节点并保留未绑定节点引用', () => {
  const group = createNode('group', {
    id: 'g',
    children: [createNode('chart', { id: 'c', title: '{{t}}', categories: ['a'], series: [{ name: 's', values: [1], color: '' }] })],
  });
  const shape = createNode('shape', { id: 'sh' });
  const nodes = resolveNodesBindings([group, shape], { t: '动态标题' });
  const groupOut = nodes[0];
  assert.equal(groupOut.type, 'group');
  if (groupOut.type === 'group') {
    const child = groupOut.children[0];
    assert.equal(child.type === 'chart' && child.title, '动态标题');
  }
  assert.equal(nodes[1], shape);
  // resolveNodeBindings 对未绑定类型原样返回
  assert.equal(resolveNodeBindings(shape, {}), shape);
});
