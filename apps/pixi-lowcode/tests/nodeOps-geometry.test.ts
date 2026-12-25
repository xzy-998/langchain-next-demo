/**
 * 纯模块单元测试：节点默认工厂、节点树操作、几何计算、格式化、配色工具、选区清洗与缩略图数据。
 * 仅覆盖可在 Node 原生测试运行器下直接加载的纯 TypeScript 模块。
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_ACCENT,
  DEFAULT_CORAL,
  DEFAULT_GOLD,
  DEFAULT_PAGE_BACKGROUND,
  DEFAULT_TEXT_COLOR,
  DEFAULT_TRANSITION,
  NODE_TYPE_LABELS,
  createNode,
  createNodeAt,
  createPage,
  createProject,
  createShapeNode,
} from '../src/shared/defaults';
import {
  cloneNodeDeep,
  clonePage,
  countNodes,
  duplicateNode,
  findNode,
  groupSelection,
  listNodeOptions,
  locateNode,
  removeNode,
  ungroupNode,
} from '../src/shared/nodeOps';
import {
  boundsFromPoints,
  clampNumber,
  computeAlign,
  computeDistribute,
  hitTestNode,
  hitTestTopLevel,
  nodeAabb,
  nodeCorners,
  rectContainsPoint,
  rectsIntersect,
  resizeNodeByHandle,
  rotatePoint,
  rotationFromPointer,
} from '../src/lib/geometry';
import type { AlignMode, Point } from '../src/lib/geometry';
import {
  formatBytes,
  formatClock,
  formatCounterValue,
  formatMs,
  formatRelativeTime,
  safeFileName,
  truncateText,
} from '../src/shared/format';
import {
  CHART_PALETTE,
  DEFAULT_FONT,
  contrastText,
  hexToNumber,
  hexToRgba,
  isDarkColor,
  mixHex,
  normalizeHex,
} from '../src/shared/palette';
import { sanitizeSelectedIds } from '../src/lib/selection';
import { pageThumb, projectThumb, thumbIsDark } from '../src/lib/thumb';
import type { PageThumb } from '../src/lib/thumb';
import type {
  AnimationClip,
  Interaction,
  NodeType,
  SceneNode,
} from '../src/shared/types';

function close(actual: number, expected: number, eps = 1e-6): void {
  assert.ok(Math.abs(actual - expected) <= eps, `期望 ${expected}，实际 ${actual}`);
}

function expectType<T extends NodeType>(node: SceneNode, type: T): Extract<SceneNode, { type: T }> {
  assert.equal(node.type, type);
  return node as Extract<SceneNode, { type: T }>;
}

function getPoint(map: Map<string, Point>, id: string): Point {
  const point = map.get(id);
  if (!point) throw new Error(`缺少节点 ${id} 的偏移`);
  return point;
}

function sampleClip(id: string): AnimationClip {
  return {
    id,
    name: '淡入',
    trigger: 'click',
    startMode: 'delay',
    delay: 0,
    duration: 300,
    easing: 'linear',
    repeat: 0,
    yoyo: false,
    enabled: true,
    keyframes: [
      { time: 0, props: { opacity: 0 } },
      { time: 1, props: { opacity: 1 } },
    ],
  };
}

function sampleInteraction(nodeId: string, pageId: string): Interaction {
  return {
    id: 'int_old',
    event: 'click',
    actions: [
      { id: 'act_old_1', type: 'gotoPage', mode: 'page', pageId },
      { id: 'act_old_2', type: 'playAnimation', nodeId },
      { id: 'act_old_3', type: 'show', nodeId, effect: 'fade' },
    ],
    condition: { variable: 'flag', operator: 'eq', value: 'on' },
    enabled: true,
  };
}

describe('defaults 节点与项目默认工厂', () => {
  test('21 种节点类型均生成唯一 ID、基础默认属性与默认名称', () => {
    const types: NodeType[] = [
      'text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress',
      'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group',
      'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching',
    ];
    const ids = new Set<string>();
    for (const type of types) {
      const node = createNode(type);
      assert.ok(node.id.startsWith('n_'));
      ids.add(node.id);
      assert.equal(node.type, type);
      assert.equal(node.name, type === 'shape' ? '矩形' : NODE_TYPE_LABELS[type]);
      assert.equal(node.x, 0);
      assert.equal(node.y, 0);
      assert.ok(node.width > 0 && node.height > 0);
      assert.equal(node.rotation, 0);
      assert.equal(node.scaleX, 1);
      assert.equal(node.scaleY, 1);
      assert.equal(node.skewX, 0);
      assert.equal(node.skewY, 0);
      assert.equal(node.opacity, 1);
      assert.equal(node.visible, true);
      assert.equal(node.locked, false);
      assert.equal(node.blendMode, 'normal');
      assert.equal(node.shadow.enabled, false);
      assert.deepEqual(node.filters, { blur: 0, brightness: 1, saturation: 1, hue: 0 });
      assert.deepEqual(node.animations, []);
      assert.deepEqual(node.interactions, []);
    }
    assert.equal(ids.size, 21);
  });

  test('文本/形状/图片/图标/按钮/图表/表格的类型特有默认值', () => {
    const text = createNode('text');
    assert.equal(text.width, 480);
    assert.equal(text.height, 84);
    assert.equal(text.text, '双击编辑文字');
    assert.equal(text.style.fontFamily, DEFAULT_FONT);
    assert.equal(text.style.fontSize, 40);
    assert.equal(text.style.fontWeight, 600);
    assert.equal(text.style.color, DEFAULT_TEXT_COLOR);
    assert.equal(text.style.lineHeight, 1.4);
    assert.equal(text.style.wrap, true);
    assert.equal(text.padding, 4);
    assert.equal(text.background.type, 'none');
    assert.equal(text.counter, null);
    assert.equal(text.radius, 12);

    const shape = createNode('shape');
    assert.equal(shape.shape, 'rect');
    assert.equal(shape.fill.type, 'solid');
    assert.equal(shape.fill.color, DEFAULT_ACCENT);
    assert.equal(shape.stroke.width, 0);
    assert.equal(shape.radius, 0);
    assert.equal(shape.sides, 6);
    assert.equal(shape.innerRadius, 0.45);

    const image = createNode('image');
    assert.equal(image.width, 440);
    assert.equal(image.height, 300);
    assert.equal(image.assetId, '');
    assert.equal(image.fit, 'cover');
    assert.equal(image.border.width, 0);
    assert.equal(image.radius, 20);

    const icon = createNode('icon');
    assert.equal(icon.icon, 'sparkles');
    assert.equal(icon.color, DEFAULT_ACCENT);
    assert.equal(icon.strokeWidth, 2);
    assert.equal(icon.background.type, 'none');
    assert.equal(icon.radius, 24);

    const button = createNode('button');
    assert.equal(button.label, '按钮文字');
    assert.equal(button.icon, '');
    assert.equal(button.iconPosition, 'left');
    assert.equal(button.hoverEffect, 'lift');
    assert.equal(button.style.background, DEFAULT_ACCENT);
    assert.equal(button.style.textColor, '#FFFFFF');
    assert.equal(button.style.fontSize, 22);
    assert.equal(button.style.radius, 14);
    assert.equal(button.width, 200);
    assert.equal(button.height, 60);

    const chart = createNode('chart');
    assert.equal(chart.chartType, 'bar');
    assert.equal(chart.title, '数据图表');
    assert.equal(chart.categories.length, 4);
    assert.equal(chart.series.length, 1);
    assert.equal(chart.series[0].name, '系列一');
    assert.deepEqual(chart.series[0].values, [42, 58, 65, 86]);
    assert.deepEqual(chart.options.palette, CHART_PALETTE);
    assert.equal(chart.options.showLegend, true);
    assert.equal(chart.options.showGrid, true);
    assert.equal(chart.options.legendPosition, 'top');
    assert.equal(chart.width, 760);
    assert.equal(chart.height, 440);

    const table = createNode('table');
    assert.deepEqual(table.columns, ['指标', '年度目标', '实际完成', '达成情况']);
    assert.equal(table.rows.length, 4);
    assert.ok(table.rows.every((row) => row.length === 4));
    assert.equal(table.rows[0][0], '新签客户');
    assert.equal(table.rows[3][3], '+7%');
    assert.equal(table.columnWeights.length, 4);
    assert.equal(table.style.headerBg, DEFAULT_ACCENT);
    assert.equal(table.style.fontSize, 18);
    assert.equal(table.width, 780);
    assert.equal(table.height, 360);
  });

  test('进度条/热点/翻转卡片/选择题/标签页/计时器/特效/分组的特有默认值', () => {
    const progress = createNode('progress');
    assert.equal(progress.value, 72);
    assert.equal(progress.orientation, 'horizontal');
    assert.equal(progress.fillColor, DEFAULT_ACCENT);
    assert.equal(progress.trackColor, '#E3EBE8');
    assert.equal(progress.showLabel, true);
    assert.equal(progress.labelPosition, 'right');
    assert.equal(progress.width, 480);
    assert.equal(progress.height, 28);

    const hotspot = createNode('hotspot');
    assert.equal(hotspot.label, '点击查看');
    assert.ok(hotspot.tip.includes('热点'));
    assert.equal(hotspot.color, DEFAULT_CORAL);
    assert.equal(hotspot.labelColor, DEFAULT_TEXT_COLOR);
    assert.equal(hotspot.pulse, true);
    assert.equal(hotspot.tipWidth, 280);
    assert.equal(hotspot.width, 56);
    assert.equal(hotspot.height, 56);

    const flip = createNode('flipCard');
    assert.equal(flip.front.title, '核心概念');
    assert.equal(flip.back.title, '解释说明');
    assert.equal(flip.front.background, '#FFFFFF');
    assert.equal(flip.back.background, DEFAULT_ACCENT);
    assert.equal(flip.radius, 22);
    assert.equal(flip.hint, '点击翻转');
    assert.equal(flip.width, 320);
    assert.equal(flip.height, 220);

    const quiz = createNode('quizChoice');
    assert.equal(quiz.prefix, '随堂练习');
    assert.equal(quiz.options.length, 4);
    assert.equal(new Set(quiz.options.map((item) => item.id)).size, 4);
    assert.ok(quiz.options.every((item) => item.id.startsWith('opt_')));
    const correct = quiz.options.filter((item) => item.correct);
    assert.equal(correct.length, 1);
    assert.equal(correct[0].text, '选项 B');
    assert.equal(quiz.multi, false);
    assert.equal(quiz.checkMode, 'instant');
    assert.equal(quiz.style.accent, DEFAULT_ACCENT);
    assert.equal(quiz.width, 780);
    assert.equal(quiz.height, 500);

    const tabs = createNode('tabs');
    assert.equal(tabs.items.length, 3);
    assert.deepEqual(tabs.items.map((item) => item.label), ['概览', '能力', '总结']);
    assert.equal(new Set(tabs.items.map((item) => item.id)).size, 3);
    assert.ok(tabs.items.every((item) => item.id.startsWith('tab_')));
    assert.equal(tabs.activeIndex, 0);
    assert.equal(tabs.layout, 'top');
    assert.equal(tabs.style.accent, DEFAULT_ACCENT);

    const timer = createNode('timer');
    assert.equal(timer.mode, 'countdown');
    assert.equal(timer.duration, 60);
    assert.equal(timer.autoStart, false);
    assert.equal(timer.showControls, true);
    assert.equal(timer.finishedText, '时间到！');
    assert.equal(timer.style.fontSize, 44);
    assert.equal(timer.style.bg, '#FFFFFF');

    const effect = createNode('effect');
    assert.equal(effect.kind, 'confetti');
    assert.equal(effect.colors.length, 5);
    assert.equal(effect.colors[0], '#F4B740');
    assert.equal(effect.count, 70);
    assert.equal(effect.speed, 1);
    assert.equal(effect.size, 1);
    assert.equal(effect.loop, false);
    assert.equal(effect.autoPlay, true);

    const group = createNode('group');
    assert.ok(Array.isArray(group.children));
    assert.equal(group.children.length, 0);
    assert.equal(group.width, 300);
    assert.equal(group.height, 200);
  });

  test('createNode 覆盖仅做一层合并，可覆盖 id，并忽略空 id', () => {
    const text = createNode('text', {
      id: 'custom_id',
      name: '标题',
      x: 12,
      style: { fontSize: 30, color: '#111111' },
    });
    assert.equal(text.id, 'custom_id');
    assert.equal(text.name, '标题');
    assert.equal(text.x, 12);
    assert.equal(text.style.fontSize, 30);
    assert.equal(text.style.color, '#111111');
    assert.equal(text.style.fontFamily, DEFAULT_FONT);
    assert.equal(text.style.fontWeight, 600);
    assert.equal(text.background.type, 'none');
    assert.equal(text.text, '双击编辑文字');

    const chart = createNode('chart', { options: { showLegend: false } });
    assert.equal(chart.options.showLegend, false);
    assert.equal(chart.options.showGrid, true);
    assert.deepEqual(chart.options.palette, CHART_PALETTE);
    assert.equal(chart.series.length, 1);

    const emptyId = createNode('text', { id: '' });
    assert.ok(emptyId.id.startsWith('n_'));
    assert.notEqual(emptyId.id, '');

    const arrow = createNode('shape', { shape: 'arrow', arrowEnd: true });
    assert.equal(arrow.shape, 'arrow');
    assert.equal(arrow.arrowEnd, true);
    assert.equal(arrow.arrowStart, false);
  });

  test('createShapeNode 各形状预设、坐标取整与填充描边合并', () => {
    const rect = createShapeNode('rect', 10.4, 20.6);
    assert.equal(rect.type, 'shape');
    assert.equal(rect.shape, 'rect');
    assert.equal(rect.x, 10);
    assert.equal(rect.y, 21);
    assert.equal(rect.width, 260);
    assert.equal(rect.height, 170);
    assert.equal(rect.radius, 0);
    assert.equal(rect.name, '矩形');
    assert.equal(rect.fill.type, 'solid');
    assert.equal(rect.fill.color, DEFAULT_ACCENT);

    const roundRect = createShapeNode('roundRect', 0, 0);
    assert.equal(roundRect.radius, 24);
    assert.equal(roundRect.name, '圆角矩形');

    const ellipse = createShapeNode('ellipse', 0, 0);
    assert.equal(ellipse.width, 200);
    assert.equal(ellipse.height, 200);
    assert.equal(ellipse.name, '椭圆');

    const triangle = createShapeNode('triangle', 0, 0);
    assert.equal(triangle.width, 200);
    assert.equal(triangle.height, 180);
    assert.equal(triangle.name, '三角形');

    const diamond = createShapeNode('diamond', 0, 0);
    assert.equal(diamond.width, 200);
    assert.equal(diamond.height, 200);
    assert.equal(diamond.name, '菱形');

    const star = createShapeNode('star', 0, 0);
    assert.equal(star.sides, 5);
    assert.equal(star.innerRadius, 0.45);
    assert.equal(star.fill.color, DEFAULT_GOLD);
    assert.equal(star.name, '星形');

    const polygon = createShapeNode('polygon', 0, 0);
    assert.equal(polygon.sides, 6);
    assert.equal(polygon.name, '多边形');

    const line = createShapeNode('line', 0, 0);
    assert.equal(line.width, 300);
    assert.equal(line.height, 24);
    assert.equal(line.fill.type, 'none');
    assert.equal(line.stroke.width, 6);
    assert.equal(line.stroke.color, DEFAULT_ACCENT);
    assert.equal(line.arrowStart, false);
    assert.equal(line.arrowEnd, false);
    assert.equal(line.name, '线条');

    const arrow = createShapeNode('arrow', 0, 0);
    assert.equal(arrow.fill.type, 'none');
    assert.equal(arrow.arrowEnd, true);
    assert.equal(arrow.name, '箭头');

    const bubble = createShapeNode('bubble', 0, 0);
    assert.equal(bubble.width, 320);
    assert.equal(bubble.height, 170);
    assert.equal(bubble.radius, 24);
    assert.equal(bubble.name, '对话气泡');

    const chevron = createShapeNode('chevron', 0, 0);
    assert.equal(chevron.width, 180);
    assert.equal(chevron.height, 120);
    assert.equal(chevron.name, '燕尾形');

    const custom = createShapeNode('rect', 0, 0, {
      width: 120,
      fill: { color: '#FF0000' },
      stroke: { width: 4 },
    });
    assert.equal(custom.width, 120);
    assert.equal(custom.fill.type, 'solid');
    assert.equal(custom.fill.color, '#FF0000');
    assert.equal(custom.fill.color2, '#5FD3C4');
    assert.equal(custom.fill.angle, 135);
    assert.equal(custom.stroke.width, 4);

    const lineCustom = createShapeNode('line', 0, 0, {
      fill: { color: '#112233', opacity: 0.5 },
      stroke: { width: 10 },
      arrowStart: true,
    });
    assert.equal(lineCustom.fill.type, 'none');
    assert.equal(lineCustom.fill.color, '#112233');
    assert.equal(lineCustom.fill.opacity, 0.5);
    assert.equal(lineCustom.stroke.width, 10);
    assert.equal(lineCustom.arrowStart, true);
    assert.equal(lineCustom.arrowEnd, false);
  });

  test('createNodeAt 取整坐标与默认尺寸，createPage 默认值与覆盖', () => {
    const at = createNodeAt('text', 10.4, 20.6);
    assert.equal(at.x, 10);
    assert.equal(at.y, 21);
    assert.equal(at.width, 480);
    assert.equal(at.height, 84);

    const atShape = createNodeAt('shape', 5, 6, { width: 100, height: 50, fill: { color: '#010203' } });
    assert.equal(atShape.x, 5);
    assert.equal(atShape.y, 6);
    assert.equal(atShape.width, 100);
    assert.equal(atShape.height, 50);
    assert.equal(atShape.fill.color, '#010203');
    assert.equal(atShape.fill.type, 'solid');

    const atChart = createNodeAt('chart', -3.6, -2.6);
    assert.equal(atChart.x, -4);
    assert.equal(atChart.y, -3);
    assert.equal(atChart.width, 760);
    assert.equal(atChart.height, 440);

    const page = createPage();
    assert.ok(page.id.startsWith('p_'));
    assert.equal(page.name, '第 1 页');
    assert.deepEqual(page.nodes, []);
    assert.deepEqual(page.background, DEFAULT_PAGE_BACKGROUND);
    assert.deepEqual(page.transition, DEFAULT_TRANSITION);
    assert.deepEqual(page.interactions, []);
    assert.equal(page.notes, '');
    assert.equal(page.autoAdvanceSec, 0);
    assert.equal(page.narration, null);

    const custom = createPage(
      '目录',
      { type: 'gradient', color: '#111111' },
      { duration: 200 },
    );
    assert.notEqual(custom.id, page.id);
    assert.equal(custom.name, '目录');
    assert.equal(custom.background.type, 'gradient');
    assert.equal(custom.background.color, '#111111');
    assert.equal(custom.background.color2, DEFAULT_PAGE_BACKGROUND.color2);
    assert.equal(custom.transition.type, 'fade');
    assert.equal(custom.transition.duration, 200);
  });

  test('createProject 生成 schema、首页默认节点与按画布宽度缩放的标题', () => {
    const project = createProject();
    assert.equal(project.schema, 'pixi-lowcode/v1');
    assert.ok(project.id.startsWith('proj_'));
    assert.equal(project.name, '未命名项目');
    assert.equal(project.description, '');
    assert.deepEqual(project.canvas, { width: 1920, height: 1080 });
    assert.equal(project.pages.length, 1);
    assert.equal(project.pages[0].name, '封面');
    assert.deepEqual(project.assets, []);
    assert.deepEqual(project.variables, []);
    assert.deepEqual(project.settings.defaultTransition, DEFAULT_TRANSITION);
    assert.equal(project.templateId, undefined);
    assert.equal(project.createdAt, project.updatedAt);
    assert.ok(Number.isFinite(Date.parse(project.createdAt)));

    const nodes = project.pages[0].nodes;
    assert.equal(nodes.length, 3);
    assert.deepEqual(nodes.map((node) => node.type), ['text', 'text', 'shape']);
    const title = expectType(nodes[0], 'text');
    assert.equal(title.name, '标题');
    assert.equal(title.text, '未命名项目');
    assert.equal(title.x, 140);
    assert.equal(title.y, 360);
    assert.equal(title.width, 1500);
    assert.equal(title.height, 120);
    assert.equal(title.style.fontSize, 72);
    assert.equal(title.style.fontWeight, 700);
    assert.equal(title.style.lineHeight, 1.25);
    const subtitle = expectType(nodes[1], 'text');
    assert.equal(subtitle.name, '副标题');
    assert.equal(subtitle.x, 140);
    assert.equal(subtitle.y, 500);
    assert.equal(subtitle.width, 1200);
    assert.equal(subtitle.height, 60);
    assert.equal(subtitle.style.fontSize, 30);
    assert.equal(subtitle.style.fontWeight, 400);
    assert.equal(subtitle.style.color, '#5B6B67');
    const accent = expectType(nodes[2], 'shape');
    assert.equal(accent.name, '装饰短线');
    assert.equal(accent.x, 140);
    assert.equal(accent.y, 640);
    assert.equal(accent.width, 96);
    assert.equal(accent.height, 8);
    assert.equal(accent.radius, 4);
    assert.equal(accent.fill.color, DEFAULT_GOLD);

    const small = createProject('课程', { width: 1280, height: 720, templateId: 'tpl-1' });
    assert.equal(small.name, '课程');
    assert.equal(small.templateId, 'tpl-1');
    assert.deepEqual(small.canvas, { width: 1280, height: 720 });
    assert.equal(small.pages[0].name, '封面');
    const smallTitle = expectType(small.pages[0].nodes[0], 'text');
    assert.equal(smallTitle.text, '课程');
    assert.equal(smallTitle.width, 1000);
    assert.equal(smallTitle.style.fontSize, 48);
    const smallSubtitle = expectType(small.pages[0].nodes[1], 'text');
    assert.equal(smallSubtitle.width, 1000);
    assert.equal(smallSubtitle.style.fontSize, 20);

    const tiny = createProject('小', { width: 400, height: 300 });
    const tinyTitle = expectType(tiny.pages[0].nodes[0], 'text');
    assert.equal(tinyTitle.width, 120);
    assert.equal(tinyTitle.style.fontSize, 22);
    const tinySubtitle = expectType(tiny.pages[0].nodes[1], 'text');
    assert.equal(tinySubtitle.style.fontSize, 9);
  });
});

describe('nodeOps 节点树操作', () => {
  test('locateNode 与 findNode 可定位顶层和嵌套分组节点', () => {
    const a = createNode('text', { name: 'A' });
    const b = createNode('shape', { name: 'B' });
    const c = createNode('text', { name: 'C' });
    const inner = createNode('group', { name: '内层', children: [c] });
    const outer = createNode('group', { name: '外层', children: [b, inner] });
    const nodes = [a, outer];

    const locA = locateNode(nodes, a.id);
    if (!locA) throw new Error('未找到 A');
    assert.strictEqual(locA.node, a);
    assert.strictEqual(locA.list, nodes);
    assert.equal(locA.index, 0);
    assert.equal(locA.parent, null);

    const locB = locateNode(nodes, b.id);
    if (!locB) throw new Error('未找到 B');
    assert.strictEqual(locB.node, b);
    assert.strictEqual(locB.list, outer.children);
    assert.equal(locB.index, 0);
    assert.strictEqual(locB.parent, outer);

    const locC = locateNode(nodes, c.id);
    if (!locC) throw new Error('未找到 C');
    assert.strictEqual(locC.node, c);
    assert.strictEqual(locC.list, inner.children);
    assert.equal(locC.index, 0);
    assert.strictEqual(locC.parent, inner);

    assert.strictEqual(findNode(nodes, b.id), b);
    assert.strictEqual(findNode(nodes, outer.id), outer);
    assert.strictEqual(findNode(nodes, inner.id), inner);
    assert.equal(findNode(nodes, 'missing'), null);
    assert.equal(locateNode(nodes, 'missing'), null);
  });

  test('duplicateNode 生成新 ID、默认偏移 28 并隔离表格与图表数组', () => {
    const table = createNode('table', { name: '表', x: 10, y: 20 });
    const tableDup = expectType(duplicateNode(table), 'table');
    assert.notEqual(tableDup.id, table.id);
    assert.ok(tableDup.id.startsWith('n_'));
    assert.equal(tableDup.x, 38);
    assert.equal(tableDup.y, 48);
    assert.notStrictEqual(tableDup.columns, table.columns);
    assert.deepEqual(tableDup.columns, table.columns);
    tableDup.columns.push('新增');
    assert.equal(table.columns.length, 4);
    assert.notStrictEqual(tableDup.rows, table.rows);
    assert.notStrictEqual(tableDup.rows[0], table.rows[0]);
    tableDup.rows[0][0] = '改动';
    assert.equal(table.rows[0][0], '新签客户');
    assert.notStrictEqual(tableDup.columnWeights, table.columnWeights);
    assert.notStrictEqual(tableDup.style, table.style);

    const custom = duplicateNode(table, 5, -10);
    assert.notEqual(custom.id, tableDup.id);
    assert.equal(custom.x, 15);
    assert.equal(custom.y, 10);

    const chart = createNode('chart');
    const chartDup = expectType(duplicateNode(chart), 'chart');
    assert.notStrictEqual(chartDup.categories, chart.categories);
    assert.notStrictEqual(chartDup.series, chart.series);
    assert.notStrictEqual(chartDup.series[0], chart.series[0]);
    assert.notStrictEqual(chartDup.series[0].values, chart.series[0].values);
    chartDup.series[0].values.push(999);
    assert.deepEqual(chart.series[0].values, [42, 58, 65, 86]);
    assert.notStrictEqual(chartDup.options, chart.options);
    assert.notStrictEqual(chartDup.options.palette, chart.options.palette);
    chartDup.options.palette[0] = '#000000';
    assert.equal(chart.options.palette[0], '#257de0');
  });

  test('cloneNodeDeep 深拷贝文本与选项，并重新生成选项 ID', () => {
    const text = createNode('text', { name: '文字' });
    text.counter = { from: 0, to: 10, decimals: 0, separator: false, prefix: '', suffix: '' };
    const textDup = expectType(duplicateNode(text), 'text');
    assert.notStrictEqual(textDup.style, text.style);
    assert.notStrictEqual(textDup.background, text.background);
    assert.notStrictEqual(textDup.counter, text.counter);
    assert.deepEqual(textDup.counter, text.counter);
    textDup.style.color = '#FFFFFF';
    assert.notEqual(text.style.color, '#FFFFFF');

    const quiz = createNode('quizChoice');
    const quizDup = expectType(duplicateNode(quiz), 'quizChoice');
    assert.notStrictEqual(quizDup.options, quiz.options);
    assert.notStrictEqual(quizDup.options[0], quiz.options[0]);
    assert.ok(quizDup.options.every((item) => item.id.startsWith('opt_')));
    for (let i = 0; i < quiz.options.length; i += 1) {
      assert.notEqual(quizDup.options[i].id, quiz.options[i].id);
      assert.equal(quizDup.options[i].text, quiz.options[i].text);
      assert.equal(quizDup.options[i].correct, quiz.options[i].correct);
    }
    assert.equal(quizDup.options.filter((item) => item.correct).length, 1);

    const tabs = createNode('tabs');
    const tabsDup = expectType(duplicateNode(tabs), 'tabs');
    assert.notStrictEqual(tabsDup.items, tabs.items);
    for (let i = 0; i < tabs.items.length; i += 1) {
      assert.notEqual(tabsDup.items[i].id, tabs.items[i].id);
      assert.ok(tabsDup.items[i].id.startsWith('tab_'));
      assert.equal(tabsDup.items[i].label, tabs.items[i].label);
    }
  });

  test('cloneNodeDeep 重映射动画与交互 ID 及动作目标引用', () => {
    const node = createNode('button', { name: '按钮' });
    node.animations = [sampleClip('clip_old')];
    node.interactions = [sampleInteraction(node.id, 'p_old')];

    const idMap = new Map<string, string>([['p_old', 'p_new']]);
    const copy = cloneNodeDeep(node, idMap, 0, 0);
    assert.equal(idMap.get(node.id), copy.id);
    assert.notEqual(copy.id, node.id);

    assert.equal(copy.animations.length, 1);
    assert.notEqual(copy.animations[0].id, 'clip_old');
    assert.ok(copy.animations[0].id.startsWith('a_'));
    assert.notStrictEqual(copy.animations[0].keyframes[0], node.animations[0].keyframes[0]);
    assert.notStrictEqual(copy.animations[0].keyframes[0].props, node.animations[0].keyframes[0].props);
    assert.deepEqual(copy.animations[0].keyframes.map((frame) => frame.time), [0, 1]);
    assert.deepEqual(copy.animations[0].keyframes[1].props, { opacity: 1 });

    assert.equal(copy.interactions.length, 1);
    const copyInteraction = copy.interactions[0];
    const oldInteraction = node.interactions[0];
    assert.notEqual(copyInteraction.id, oldInteraction.id);
    assert.ok(copyInteraction.id.startsWith('i_'));
    assert.notStrictEqual(copyInteraction.condition, oldInteraction.condition);
    assert.deepEqual(copyInteraction.condition, oldInteraction.condition);
    assert.equal(copyInteraction.enabled, true);
    assert.equal(copyInteraction.actions.length, 3);
    for (let i = 0; i < copyInteraction.actions.length; i += 1) {
      assert.notEqual(copyInteraction.actions[i].id, oldInteraction.actions[i].id);
      assert.ok(copyInteraction.actions[i].id.startsWith('ac_'));
    }

    const gotoAction = copyInteraction.actions[0];
    if (gotoAction.type !== 'gotoPage') throw new Error('动作类型不符');
    assert.equal(gotoAction.pageId, 'p_new');

    const playAction = copyInteraction.actions[1];
    if (playAction.type !== 'playAnimation') throw new Error('动作类型不符');
    assert.equal(playAction.nodeId, copy.id);

    const showAction = copyInteraction.actions[2];
    if (showAction.type !== 'show') throw new Error('动作类型不符');
    assert.equal(showAction.nodeId, copy.id);

    const oldPlay = oldInteraction.actions[1];
    if (oldPlay.type !== 'playAnimation') throw new Error('原动作类型不符');
    assert.equal(oldPlay.nodeId, node.id);
  });

  test('cloneNodeDeep 克隆分组子节点并为全部节点生成新 ID，偏移仅作用于顶层', () => {
    const childA = createNode('shape', { name: 'A', x: 10, y: 20 });
    const childB = createNode('shape', { name: 'B', x: 50, y: 60 });
    const group = createNode('group', {
      name: '组',
      x: 100,
      y: 200,
      width: 300,
      height: 200,
      children: [childA, childB],
    });
    const idMap = new Map<string, string>();
    const copyGroup = expectType(cloneNodeDeep(group, idMap, 28, 28), 'group');
    assert.notEqual(copyGroup.id, group.id);
    assert.equal(copyGroup.x, 128);
    assert.equal(copyGroup.y, 228);
    assert.equal(copyGroup.children.length, 2);
    assert.equal(copyGroup.children[0].x, 10);
    assert.equal(copyGroup.children[0].y, 20);
    assert.equal(copyGroup.children[1].x, 50);
    assert.equal(copyGroup.children[1].y, 60);
    assert.notEqual(copyGroup.children[0].id, childA.id);
    assert.notEqual(copyGroup.children[1].id, childB.id);
    assert.notStrictEqual(copyGroup.children, group.children);
    assert.notStrictEqual(copyGroup.children[0], childA);
    assert.notStrictEqual(copyGroup.children[1], childB);
    assert.equal(idMap.size, 3);
    assert.equal(idMap.get(group.id), copyGroup.id);
    assert.equal(idMap.get(childA.id), copyGroup.children[0].id);
    assert.equal(idMap.get(childB.id), copyGroup.children[1].id);
    assert.equal(new Set([copyGroup.id, copyGroup.children[0].id, copyGroup.children[1].id]).size, 3);
  });

  test('duplicateNode 对默认偏移与内部数组隔离，clonePage 重映射页面与交互引用', () => {
    const page = createPage('第一页', { type: 'gradient', color: '#111111', color2: '#222222' }, { type: 'slideLeft', duration: 600 });
    page.notes = '讲稿内容';
    page.narration = { assetId: 'audio_1', autoplay: true, loop: false };
    const n1 = createNode('text', { name: '一', x: 10, y: 20 });
    const n2 = createNode('shape', { name: '二', x: 30, y: 40 });
    const child = createNode('icon', { name: '子' });
    const group = createNode('group', { name: '组', children: [child] });
    page.nodes = [n1, n2, group];
    page.interactions = [
      {
        id: 'pi_old',
        event: 'pageEnter',
        actions: [
          { id: 'pa_old_1', type: 'gotoPage', mode: 'page', pageId: page.id },
          { id: 'pa_old_2', type: 'playAnimation', nodeId: n1.id },
        ],
        condition: null,
        enabled: true,
      },
    ];

    const copy = clonePage(page);
    assert.notEqual(copy.id, page.id);
    assert.ok(copy.id.startsWith('p_'));
    assert.equal(copy.name, '第一页 副本');
    assert.equal(copy.notes, '讲稿内容');
    assert.notStrictEqual(copy.background, page.background);
    assert.deepEqual(copy.background, page.background);
    assert.notStrictEqual(copy.transition, page.transition);
    assert.deepEqual(copy.transition, page.transition);
    assert.notStrictEqual(copy.narration, page.narration);
    assert.deepEqual(copy.narration, page.narration);
    assert.equal(copy.nodes.length, 3);
    const originalIds = new Set([n1.id, n2.id, group.id, child.id]);
    const copyIds = [copy.nodes[0].id, copy.nodes[1].id, copy.nodes[2].id];
    assert.equal(new Set(copyIds).size, 3);
    for (const id of copyIds) assert.equal(originalIds.has(id), false);
    const copyGroup = expectType(copy.nodes[2], 'group');
    assert.notEqual(copyGroup.children[0].id, child.id);
    assert.equal(originalIds.has(copyGroup.children[0].id), false);

    assert.equal(copy.interactions.length, 1);
    const copyInteraction = copy.interactions[0];
    assert.notEqual(copyInteraction.id, 'pi_old');
    assert.equal(copyInteraction.condition, null);
    const gotoAction = copyInteraction.actions[0];
    if (gotoAction.type !== 'gotoPage') throw new Error('动作类型不符');
    assert.equal(gotoAction.pageId, copy.id);
    const playAction = copyInteraction.actions[1];
    if (playAction.type !== 'playAnimation') throw new Error('动作类型不符');
    assert.equal(playAction.nodeId, copy.nodes[0].id);

    const originalGoto = page.interactions[0].actions[0];
    if (originalGoto.type !== 'gotoPage') throw new Error('原动作类型不符');
    assert.equal(originalGoto.pageId, page.id);

    const named = clonePage(page, '自定义名称');
    assert.equal(named.name, '自定义名称');
    assert.notEqual(named.id, copy.id);
  });

  test('groupSelection 少于两个选中时返回原数组，多选时按包围盒成组并插入原位置', () => {
    const n1 = createNode('shape', { name: 'n1', x: 10, y: 14, width: 100, height: 100 });
    const n2 = createNode('shape', { name: 'n2', x: 60, y: 64, width: 100, height: 100 });
    const n3 = createNode('shape', { name: 'n3', x: 400, y: 300, width: 100, height: 100 });
    const nodes = [n1, n2, n3];

    const single = groupSelection(nodes, [n1.id]);
    assert.equal(single.group, null);
    assert.strictEqual(single.nodes, nodes);
    const none = groupSelection(nodes, []);
    assert.equal(none.group, null);
    const unknown = groupSelection(nodes, ['missing-a', 'missing-b']);
    assert.equal(unknown.group, null);

    const res = groupSelection(nodes, [n1.id, n2.id]);
    if (!res.group) throw new Error('未创建分组');
    const group = res.group;
    assert.equal(res.nodes.length, 2);
    assert.strictEqual(res.nodes[0], group);
    assert.strictEqual(res.nodes[1], n3);
    assert.equal(group.type, 'group');
    assert.equal(group.x, 10);
    assert.equal(group.y, 14);
    assert.equal(group.width, 150);
    assert.equal(group.height, 150);
    assert.equal(group.children.length, 2);
    assert.equal(group.children[0].id, n1.id);
    assert.equal(group.children[0].x, 0);
    assert.equal(group.children[0].y, 0);
    assert.equal(group.children[1].id, n2.id);
    assert.equal(group.children[1].x, 50);
    assert.equal(group.children[1].y, 50);
    assert.notStrictEqual(group.children[0], n1);
    assert.equal(n1.x, 10);

    const second = groupSelection(nodes, [n1.id, n3.id]);
    if (!second.group) throw new Error('未创建第二个分组');
    assert.equal(second.group.x, 10);
    assert.equal(second.group.y, 14);
    assert.equal(second.group.width, 490);
    assert.equal(second.group.height, 386);
    assert.equal(second.nodes.length, 2);
    assert.strictEqual(second.nodes[0], n2);
    assert.strictEqual(second.nodes[1], second.group);
    assert.equal(second.group.children[1].x, 390);
    assert.equal(second.group.children[1].y, 286);
  });

  test('ungroupNode 保持无变换分组子节点绝对位置，并跳过非目标节点', () => {
    const c1 = createNode('shape', { name: 'c1', x: 10, y: 20, width: 50, height: 30 });
    const c2 = createNode('text', { name: 'c2', x: 100, y: 50, width: 80, height: 40 });
    const group = createNode('group', { name: 'g', x: 100, y: 50, width: 300, height: 200, children: [c1, c2] });
    const before = createNode('text', { name: '前' });
    const after = createNode('shape', { name: '后' });

    const result = ungroupNode([before, group, after], group.id);
    assert.equal(result.length, 4);
    assert.strictEqual(result[0], before);
    assert.strictEqual(result[3], after);
    assert.equal(result[1].id, c1.id);
    assert.equal(result[1].x, 110);
    assert.equal(result[1].y, 70);
    assert.equal(result[1].rotation, 0);
    assert.equal(result[2].id, c2.id);
    assert.equal(result[2].x, 200);
    assert.equal(result[2].y, 100);

    const text = createNode('text');
    const nodes = [text, group];
    const untouched = ungroupNode(nodes, text.id);
    assert.equal(untouched.length, 2);
    assert.strictEqual(untouched[0], text);
    assert.strictEqual(untouched[1], group);
    const missing = ungroupNode(nodes, 'missing');
    assert.equal(missing.length, 2);
    assert.strictEqual(missing[0], text);
    assert.strictEqual(missing[1], group);
  });

  test('ungroupNode 换算旋转、缩放、倾斜、透明度与可见性', () => {
    const child = createNode('shape', {
      x: 0,
      y: 0,
      width: 20,
      height: 10,
      rotation: 30,
      scaleX: 0.5,
      scaleY: 2,
      skewX: 1,
      skewY: 2,
      opacity: 0.6,
      visible: true,
    });
    const group = createNode('group', {
      x: 0,
      y: 0,
      width: 200,
      height: 100,
      rotation: 90,
      scaleX: 2,
      scaleY: 0.5,
      skewX: 10,
      skewY: 5,
      opacity: 0.5,
      visible: false,
      children: [child],
    });
    const result = ungroupNode([group], group.id);
    assert.equal(result.length, 1);
    const out = result[0];
    close(out.x, 112.5);
    close(out.y, -135);
    close(out.rotation, 120);
    close(out.scaleX, 1);
    close(out.scaleY, 1);
    close(out.skewX, 11);
    close(out.skewY, 7);
    close(out.opacity, 0.3);
    assert.equal(out.visible, false);
    assert.equal(out.id, child.id);
  });

  test('removeNode 删除顶层与嵌套节点，countNodes 与 listNodeOptions 统计扁平结构', () => {
    const a = createNode('text', { name: 'A' });
    const b = createNode('shape', { name: 'B' });
    const c = createNode('icon', { name: 'C' });
    const inner = createNode('group', { name: '内组', children: [c] });
    const outer = createNode('group', { name: '外组', children: [b, inner] });
    const nodes = [a, outer];

    assert.equal(countNodes(nodes), 5);
    assert.equal(countNodes([]), 0);
    const options = listNodeOptions(nodes);
    assert.deepEqual(options.map((item) => item.id), [a.id, outer.id, b.id, inner.id, c.id]);
    assert.deepEqual(options.map((item) => item.label), ['A', '外组', 'B', '内组', 'C']);
    assert.deepEqual(options.map((item) => item.type), ['text', 'group', 'shape', 'group', 'icon']);

    const removedTop = removeNode(nodes, a.id);
    assert.equal(removedTop.length, 1);
    assert.equal(removedTop[0].id, outer.id);
    assert.equal(removedTop[0].type, 'group');

    const removedChild = removeNode(nodes, c.id);
    assert.equal(removedChild.length, 2);
    assert.strictEqual(removedChild[0], a);
    const outerCopy = expectType(removedChild[1], 'group');
    assert.equal(outerCopy.children.length, 2);
    const innerCopy = expectType(outerCopy.children[1], 'group');
    assert.equal(innerCopy.children.length, 0);
    assert.equal(findNode(removedChild, c.id), null);
    assert.strictEqual(findNode(removedChild, b.id), b);

    const removedGroup = removeNode(nodes, inner.id);
    assert.equal(removedGroup.length, 2);
    const outerCopy2 = expectType(removedGroup[1], 'group');
    assert.equal(outerCopy2.children.length, 1);
    assert.equal(outerCopy2.children[0].id, b.id);

    const removedNone = removeNode(nodes, 'missing');
    assert.equal(removedNone.length, 2);
    assert.strictEqual(removedNone[0], a);
  });
});

describe('geometry 几何计算', () => {
  test('rotatePoint 支持 0/90/180/270 度与非原点旋转', () => {
    const origin = { x: 0, y: 0 };
    const p0 = rotatePoint({ x: 10, y: 0 }, origin, 0);
    close(p0.x, 10);
    close(p0.y, 0);
    const p90 = rotatePoint({ x: 10, y: 0 }, origin, 90);
    close(p90.x, 0);
    close(p90.y, 10);
    const p180 = rotatePoint({ x: 10, y: 0 }, origin, 180);
    close(p180.x, -10);
    close(p180.y, 0);
    const p270 = rotatePoint({ x: 10, y: 0 }, origin, 270);
    close(p270.x, 0);
    close(p270.y, -10);
    const pNeg = rotatePoint({ x: 10, y: 0 }, origin, -90);
    close(pNeg.x, 0);
    close(pNeg.y, -10);
    const pOff = rotatePoint({ x: 5, y: 5 }, { x: 5, y: 0 }, 90);
    close(pOff.x, 0);
    close(pOff.y, 0);
  });

  test('nodeCorners 顺序与 nodeAabb 旋转包围盒', () => {
    const plain = createNode('shape', { x: 10, y: 20, width: 100, height: 50 });
    const corners = nodeCorners(plain);
    assert.equal(corners.length, 4);
    close(corners[0].x, 10);
    close(corners[0].y, 20);
    close(corners[1].x, 110);
    close(corners[1].y, 20);
    close(corners[2].x, 110);
    close(corners[2].y, 70);
    close(corners[3].x, 10);
    close(corners[3].y, 70);
    assert.deepEqual(nodeAabb(plain), { x: 10, y: 20, width: 100, height: 50 });

    const rotated = createNode('shape', { x: 0, y: 0, width: 200, height: 100, rotation: 90 });
    const rc = nodeCorners(rotated);
    close(rc[0].x, 150);
    close(rc[0].y, -50);
    close(rc[1].x, 150);
    close(rc[1].y, 150);
    close(rc[2].x, 50);
    close(rc[2].y, 150);
    close(rc[3].x, 50);
    close(rc[3].y, -50);
    const box = nodeAabb(rotated);
    close(box.x, 50);
    close(box.y, -50);
    close(box.width, 100);
    close(box.height, 200);

    const diag = nodeAabb(createNode('shape', { x: 0, y: 0, width: 200, height: 100, rotation: 45 }));
    const expected = 300 / Math.SQRT2;
    close(diag.width, expected);
    close(diag.height, expected);
    close(diag.x, 100 - expected / 2);
    close(diag.y, 50 - expected / 2);
  });

  test('hitTestNode 处理包含边界、普通节点无容差与旋转命中', () => {
    const rect = createNode('shape', { x: 100, y: 100, width: 100, height: 50 });
    assert.equal(hitTestNode(rect, { x: 150, y: 125 }), true);
    assert.equal(hitTestNode(rect, { x: 100, y: 100 }), true);
    assert.equal(hitTestNode(rect, { x: 200, y: 150 }), true);
    assert.equal(hitTestNode(rect, { x: 99.9, y: 125 }), false);
    assert.equal(hitTestNode(rect, { x: 150, y: 150.1 }), false);
    assert.equal(hitTestNode(rect, { x: 50, y: 125 }, 100), false);

    const rotated = createNode('shape', { x: 0, y: 0, width: 200, height: 100, rotation: 90 });
    assert.equal(hitTestNode(rotated, { x: 100, y: 50 }), true);
    assert.equal(hitTestNode(rotated, { x: 60, y: 50 }), true);
    assert.equal(hitTestNode(rotated, { x: 40, y: 50 }), false);
    assert.equal(hitTestNode(rotated, { x: 100, y: 160 }), false);
    assert.equal(hitTestNode(rotated, { x: 145, y: -40 }), true);
    assert.equal(hitTestNode(rotated, { x: 140, y: 165 }), false);
  });

  test('hitTestNode 为线条/箭头与热点增加对应容差', () => {
    const line = createShapeNode('line', 0, 0);
    assert.equal(hitTestNode(line, { x: 150, y: -8 }), true);
    assert.equal(hitTestNode(line, { x: 150, y: -9 }), false);
    assert.equal(hitTestNode(line, { x: 308, y: 12 }), true);
    assert.equal(hitTestNode(line, { x: 309, y: 12 }), false);

    const thinArrow = createShapeNode('arrow', 0, 0, { stroke: { width: 2 } });
    assert.equal(hitTestNode(thinArrow, { x: 150, y: -4 }), true);
    assert.equal(hitTestNode(thinArrow, { x: 150, y: -5 }), false);

    const hotspot = createNode('hotspot', { x: 0, y: 0 });
    assert.equal(hitTestNode(hotspot, { x: -6, y: 0 }), true);
    assert.equal(hitTestNode(hotspot, { x: -7, y: 0 }), false);
    assert.equal(hitTestNode(hotspot, { x: 62, y: 62 }), true);
    assert.equal(hitTestNode(hotspot, { x: 63, y: 62 }), false);
  });

  test('hitTestTopLevel 按绘制顺序倒序命中并跳过隐藏与锁定节点', () => {
    const bottom = createNode('shape', { x: 0, y: 0, width: 100, height: 100 });
    const top = createNode('shape', { x: 50, y: 50, width: 100, height: 100 });
    const nodes = [bottom, top];
    assert.strictEqual(hitTestTopLevel(nodes, { x: 60, y: 60 }), top);
    assert.strictEqual(hitTestTopLevel(nodes, { x: 10, y: 10 }), bottom);
    assert.equal(hitTestTopLevel(nodes, { x: 300, y: 300 }), null);

    const lockedTop = createNode('shape', { x: 50, y: 50, width: 100, height: 100, locked: true });
    assert.strictEqual(hitTestTopLevel([bottom, lockedTop], { x: 60, y: 60 }), bottom);

    const hiddenTop = createNode('shape', { x: 50, y: 50, width: 100, height: 100, visible: false });
    assert.strictEqual(hitTestTopLevel([bottom, hiddenTop], { x: 60, y: 60 }), bottom);
    assert.equal(hitTestTopLevel([], { x: 60, y: 60 }), null);
  });

  test('resizeNodeByHandle 角与边手柄按锚点调整位置和尺寸', () => {
    const start = { x: 100, y: 100, width: 200, height: 100, rotation: 0 };

    const se = resizeNodeByHandle(start, 'se', { x: 350, y: 240 }, false);
    close(se.x, 100);
    close(se.y, 100);
    close(se.width, 250);
    close(se.height, 140);

    const e = resizeNodeByHandle(start, 'e', { x: 400, y: 300 }, false);
    close(e.x, 100);
    close(e.y, 100);
    close(e.width, 300);
    close(e.height, 100);

    const w = resizeNodeByHandle(start, 'w', { x: 20, y: 0 }, false);
    close(w.x, 20);
    close(w.y, 100);
    close(w.width, 280);
    close(w.height, 100);
    close(w.x + w.width, 300);

    const n = resizeNodeByHandle(start, 'n', { x: 0, y: 30 }, false);
    close(n.x, 100);
    close(n.y, 30);
    close(n.width, 200);
    close(n.height, 170);
    close(n.y + n.height, 200);

    const s = resizeNodeByHandle(start, 's', { x: 0, y: 260 }, false);
    close(s.x, 100);
    close(s.y, 100);
    close(s.width, 200);
    close(s.height, 160);

    const nw = resizeNodeByHandle(start, 'nw', { x: 50, y: 80 }, false);
    close(nw.x, 50);
    close(nw.y, 80);
    close(nw.width, 250);
    close(nw.height, 120);

    const sw = resizeNodeByHandle(start, 'sw', { x: 40, y: 230 }, false);
    close(sw.x, 40);
    close(sw.y, 100);
    close(sw.width, 260);
    close(sw.height, 130);
  });

  test('resizeNodeByHandle 最小尺寸限制、keepAspect 与旋转节点', () => {
    const start = { x: 100, y: 100, width: 200, height: 100, rotation: 0 };
    const clamped = resizeNodeByHandle(start, 'se', { x: 102, y: 105 }, false);
    close(clamped.x, 100);
    close(clamped.y, 100);
    close(clamped.width, 8);
    close(clamped.height, 8);

    const nwClamped = resizeNodeByHandle(start, 'nw', { x: 350, y: 250 }, false);
    close(nwClamped.width, 8);
    close(nwClamped.height, 8);
    close(nwClamped.x + nwClamped.width, 300);
    close(nwClamped.y + nwClamped.height, 200);

    const aspectWide = resizeNodeByHandle(start, 'se', { x: 350, y: 110 }, true);
    close(aspectWide.x, 100);
    close(aspectWide.y, 100);
    close(aspectWide.width, 250);
    close(aspectWide.height, 125);

    const aspectTall = resizeNodeByHandle(start, 'se', { x: 110, y: 310 }, true);
    close(aspectTall.x, 100);
    close(aspectTall.y, 100);
    close(aspectTall.width, 420);
    close(aspectTall.height, 210);

    const edgeAspect = resizeNodeByHandle(start, 'e', { x: 400, y: 300 }, true);
    close(edgeAspect.width, 300);
    close(edgeAspect.height, 100);

    const rotStart = { x: 100, y: 100, width: 200, height: 100, rotation: 90 };
    const rotSe = resizeNodeByHandle(rotStart, 'se', { x: 250, y: 250 }, false);
    close(rotSe.x, 146);
    close(rotSe.y, 146);
    close(rotSe.width, 200);
    close(rotSe.height, 8);

    const rotE = resizeNodeByHandle(rotStart, 'e', { x: 250, y: 280 }, false);
    close(rotE.x, 85);
    close(rotE.y, 115);
    close(rotE.width, 230);
    close(rotE.height, 100);
  });

  test('rotationFromPointer 角度归一化与 15 度吸附', () => {
    const node = createNode('shape', { x: 0, y: 0, width: 200, height: 200 });
    close(rotationFromPointer(node, { x: 200, y: 100 }, false), 90);
    close(rotationFromPointer(node, { x: 100, y: 200 }, false), 180);
    close(rotationFromPointer(node, { x: 0, y: 100 }, false), 270);
    close(rotationFromPointer(node, { x: 100, y: 0 }, false), 0);
    close(rotationFromPointer(node, { x: 200, y: 96 }, false), 87.70939, 1e-3);
    assert.equal(rotationFromPointer(node, { x: 200, y: 96 }, true), 90);
    assert.equal(rotationFromPointer(node, { x: 100, y: 200 }, true), 180);

    const centerNode = createNode('shape', { x: -100, y: -100, width: 200, height: 200 });
    const pointerAt = (angle: number): Point => {
      const rad = (angle * Math.PI) / 180;
      return { x: 100 * Math.cos(rad), y: 100 * Math.sin(rad) };
    };
    close(rotationFromPointer(centerNode, pointerAt(7), false), 97, 1e-9);
    assert.equal(rotationFromPointer(centerNode, pointerAt(7), true), 90);
    close(rotationFromPointer(centerNode, pointerAt(8), false), 98, 1e-9);
    assert.equal(rotationFromPointer(centerNode, pointerAt(8), true), 105);
    close(rotationFromPointer(centerNode, pointerAt(200), false), 290, 1e-9);
    assert.equal(rotationFromPointer(centerNode, pointerAt(200), true), 285);
  });

  test('computeAlign 单选以画布为基准计算六种对齐偏移', () => {
    const canvasW = 1000;
    const canvasH = 600;
    const node = createNode('shape', { x: 100, y: 50, width: 200, height: 100 });
    const align = (mode: AlignMode, nodes: SceneNode[] = [node]) => computeAlign(nodes, mode, canvasW, canvasH);

    assert.deepEqual(getPoint(align('left'), node.id), { x: -100, y: 0 });
    assert.deepEqual(getPoint(align('centerX'), node.id), { x: 300, y: 0 });
    assert.deepEqual(getPoint(align('right'), node.id), { x: 700, y: 0 });
    assert.deepEqual(getPoint(align('top'), node.id), { x: 0, y: -50 });
    assert.deepEqual(getPoint(align('centerY'), node.id), { x: 0, y: 200 });
    assert.deepEqual(getPoint(align('bottom'), node.id), { x: 0, y: 450 });
    assert.equal(align('left', []).size, 0);

    const rotated = createNode('shape', { x: 0, y: 0, width: 200, height: 100, rotation: 90 });
    const left = getPoint(computeAlign([rotated], 'left', canvasW, canvasH), rotated.id);
    close(left.x, -50);
    const top = getPoint(computeAlign([rotated], 'top', canvasW, canvasH), rotated.id);
    close(top.y, 50);
    const right = getPoint(computeAlign([rotated], 'right', canvasW, canvasH), rotated.id);
    close(right.x, 850);
  });

  test('computeAlign 多选以选区包围盒为基准计算六种对齐偏移', () => {
    const a = createNode('shape', { x: 0, y: 0, width: 100, height: 100 });
    const b = createNode('shape', { x: 300, y: 200, width: 100, height: 50 });
    const nodes = [a, b];
    const align = (mode: AlignMode) => computeAlign(nodes, mode, 1000, 600);

    assert.deepEqual(getPoint(align('left'), a.id), { x: 0, y: 0 });
    assert.deepEqual(getPoint(align('left'), b.id), { x: -300, y: 0 });
    assert.deepEqual(getPoint(align('right'), a.id), { x: 300, y: 0 });
    assert.deepEqual(getPoint(align('right'), b.id), { x: 0, y: 0 });
    assert.deepEqual(getPoint(align('centerX'), a.id), { x: 150, y: 0 });
    assert.deepEqual(getPoint(align('centerX'), b.id), { x: -150, y: 0 });
    assert.deepEqual(getPoint(align('top'), a.id), { x: 0, y: 0 });
    assert.deepEqual(getPoint(align('top'), b.id), { x: 0, y: -200 });
    assert.deepEqual(getPoint(align('bottom'), a.id), { x: 0, y: 150 });
    assert.deepEqual(getPoint(align('bottom'), b.id), { x: 0, y: 0 });
    assert.deepEqual(getPoint(align('centerY'), a.id), { x: 0, y: 75 });
    assert.deepEqual(getPoint(align('centerY'), b.id), { x: 0, y: -100 });
  });

  test('computeDistribute 水平与垂直等间距分布，少于三个节点返回空结果', () => {
    const a = createNode('shape', { x: 0, y: 0, width: 100, height: 100 });
    const b = createNode('shape', { x: 200, y: 200, width: 50, height: 50 });
    const d = createNode('shape', { x: 500, y: 500, width: 100, height: 100 });

    assert.equal(computeDistribute([a, b], 'h').size, 0);
    assert.equal(computeDistribute([], 'v').size, 0);

    // 三节点：a(0,宽100) b(200,宽50) d(500,宽100)，两端固定后 b 应移至 275
    const h = computeDistribute([d, a, b], 'h');
    assert.equal(h.size, 1);
    assert.deepEqual(getPoint(h, b.id), { x: 75, y: 0 });

    const v = computeDistribute([d, a, b], 'v');
    assert.equal(v.size, 1);
    assert.deepEqual(getPoint(v, b.id), { x: 0, y: 75 });

    // 四节点：两端 a(0,宽100) 与 d2(500,宽100)，中间 b2(220,宽50)、c2(300,宽50)，等距间隙为 100
    const d2 = createNode('shape', { x: 500, y: 0, width: 100, height: 100 });
    const four = [
      createNode('shape', { x: 0, y: 0, width: 100, height: 100 }),
      createNode('shape', { x: 220, y: 0, width: 50, height: 100 }),
      createNode('shape', { x: 300, y: 0, width: 50, height: 100 }),
      d2,
    ];
    const spread = computeDistribute(four, 'h');
    assert.equal(spread.size, 2);
    assert.deepEqual(getPoint(spread, four[1].id), { x: -20, y: 0 });
    assert.deepEqual(getPoint(spread, four[2].id), { x: 50, y: 0 });
    assert.equal(getPoint(spread, four[1].id).y, 0);
  });

  test('矩形相交/包含、两点构造矩形与 clampNumber', () => {
    const base = { x: 0, y: 0, width: 100, height: 100 };
    assert.equal(rectsIntersect(base, { x: 50, y: 50, width: 100, height: 100 }), true);
    assert.equal(rectsIntersect(base, { x: 100, y: 0, width: 50, height: 50 }), false);
    assert.equal(rectsIntersect(base, { x: 200, y: 200, width: 10, height: 10 }), false);
    assert.equal(rectsIntersect(base, { x: 10, y: 10, width: 20, height: 20 }), true);
    assert.equal(rectsIntersect(base, { x: -50, y: -50, width: 200, height: 200 }), true);

    assert.equal(rectContainsPoint(base, { x: 0, y: 0 }), true);
    assert.equal(rectContainsPoint(base, { x: 100, y: 100 }), true);
    assert.equal(rectContainsPoint(base, { x: 101, y: 50 }), false);
    assert.equal(rectContainsPoint(base, { x: 50, y: -0.1 }), false);

    assert.deepEqual(boundsFromPoints({ x: 10, y: 20 }, { x: 4, y: 30 }), { x: 4, y: 20, width: 6, height: 10 });
    assert.deepEqual(boundsFromPoints({ x: 4, y: 30 }, { x: 10, y: 20 }), { x: 4, y: 20, width: 6, height: 10 });
    assert.deepEqual(boundsFromPoints({ x: 5, y: 5 }, { x: 5, y: 5 }), { x: 5, y: 5, width: 0, height: 0 });

    assert.equal(clampNumber(5, 0, 10), 5);
    assert.equal(clampNumber(-5, 0, 10), 0);
    assert.equal(clampNumber(15, 0, 10), 10);
    assert.equal(clampNumber(0, 0, 10), 0);
    assert.equal(clampNumber(10, 0, 10), 10);
  });
});

describe('format 文本与时间格式化', () => {
  test('formatCounterValue 处理小数、千分位、前后缀与进度钳制', () => {
    const counter = (from: number, to: number, decimals: number, separator: boolean, prefix = '', suffix = '') => ({
      from, to, decimals, separator, prefix, suffix,
    });
    assert.equal(formatCounterValue(counter(1234.5, 1234.5, 2, true, '￥', ' 元'), 0.5), '￥1,234.50 元');
    assert.equal(formatCounterValue(counter(0, 2000, 0, true), 0.5), '1,000');
    assert.equal(formatCounterValue(counter(0, 2000, 0, false), 0.5), '1000');
    assert.equal(formatCounterValue(counter(0, 1000, 1, false, '', '%'), 0.5), '500.0%');
    assert.equal(formatCounterValue(counter(100, 200, 0, false), 0), '100');
    assert.equal(formatCounterValue(counter(100, 200, 0, false), 1), '200');
    assert.equal(formatCounterValue(counter(100, 200, 0, false), -2), '100');
    assert.equal(formatCounterValue(counter(100, 200, 0, false), 5), '200');
    assert.equal(formatCounterValue(counter(1234567, 1234567, 0, true), 0), '1,234,567');
    assert.equal(formatCounterValue(counter(-1234567.5, -1234567.5, 2, true), 0), '-1,234,567.50');
    assert.equal(formatCounterValue(counter(1.23456789, 1.23456789, 10, false), 0), '1.234568');
    assert.equal(formatCounterValue(counter(3.6, 3.6, -3, false), 0), '4');
    assert.equal(formatCounterValue(counter(1.239, 1.239, 2.9, false), 0), '1.24');
    assert.equal(formatCounterValue(counter(10, 20, 0, false), 0.5), '15');
  });

  test('formatClock、formatMs 与 formatBytes 的边界值', () => {
    assert.equal(formatClock(0), '00:00');
    assert.equal(formatClock(59), '00:59');
    assert.equal(formatClock(60), '01:00');
    assert.equal(formatClock(61.9), '01:01');
    assert.equal(formatClock(3599), '59:59');
    assert.equal(formatClock(3600), '01:00:00');
    assert.equal(formatClock(3661), '01:01:01');
    assert.equal(formatClock(36000), '10:00:00');
    assert.equal(formatClock(-5), '00:00');

    assert.equal(formatMs(0), '0.0s');
    assert.equal(formatMs(1500), '1.5s');
    assert.equal(formatMs(2000), '2.0s');
    assert.equal(formatMs(-100), '0.0s');

    assert.equal(formatBytes(0), '0 KB');
    assert.equal(formatBytes(-10), '0 KB');
    assert.equal(formatBytes(Number.NaN), '0 KB');
    assert.equal(formatBytes(Number.POSITIVE_INFINITY), '0 KB');
    assert.equal(formatBytes(500), '500 B');
    assert.equal(formatBytes(1023), '1023 B');
    assert.equal(formatBytes(1024), '1.0 KB');
    assert.equal(formatBytes(1536), '1.5 KB');
    assert.equal(formatBytes(1024 * 1024), '1.00 MB');
    assert.equal(formatBytes(2.5 * 1024 * 1024), '2.50 MB');
  });

  test('formatRelativeTime 使用显式 now 计算各时间档位', () => {
    const now = Date.UTC(2026, 5, 15, 12, 0, 0);
    const sec = 1000;
    const min = 60 * sec;
    const hour = 60 * min;
    const day = 24 * hour;
    const ago = (ms: number) => new Date(now - ms).toISOString();
    const localDate = (ms: number) => {
      const date = new Date(ms);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const dayOfMonth = String(date.getDate()).padStart(2, '0');
      return `${date.getFullYear()}-${month}-${dayOfMonth}`;
    };

    assert.equal(formatRelativeTime(ago(0), now), '刚刚');
    assert.equal(formatRelativeTime(ago(59 * sec), now), '刚刚');
    assert.equal(formatRelativeTime(ago(min), now), '1 分钟前');
    assert.equal(formatRelativeTime(ago(59 * min + 50 * sec), now), '59 分钟前');
    assert.equal(formatRelativeTime(ago(hour), now), '1 小时前');
    assert.equal(formatRelativeTime(ago(23 * hour + 30 * min), now), '23 小时前');
    assert.equal(formatRelativeTime(ago(day), now), '1 天前');
    assert.equal(formatRelativeTime(ago(29 * day), now), '29 天前');
    assert.equal(formatRelativeTime(ago(30 * day), now), localDate(now - 30 * day));
    assert.equal(formatRelativeTime(ago(45 * day), now), localDate(now - 45 * day));
    assert.equal(formatRelativeTime(new Date(now + 5 * min).toISOString(), now), '刚刚');
    assert.equal(formatRelativeTime('not-a-date', now), '时间未知');
    assert.equal(formatRelativeTime('', now), '时间未知');
  });

  test('safeFileName 清洗非法字符与结尾点空格，truncateText 折叠空白并截断', () => {
    const bs = String.fromCharCode(92);
    const tab = String.fromCharCode(9);
    const newline = String.fromCharCode(10);
    assert.equal(safeFileName('季度/复盘:报告*终版?'), '季度 复盘 报告 终版');
    assert.equal(safeFileName('a' + bs + 'b' + tab + 'c' + newline + 'd  '), 'a b c d');
    assert.equal(safeFileName('a|b<c>d"e:f?g*h'), 'a b c d e f g h');
    assert.equal(safeFileName('report. . .'), 'report');
    assert.equal(safeFileName('   '), '未命名演示');
    assert.equal(safeFileName('???', '备用名'), '备用名');
    assert.equal(safeFileName('...'), '未命名演示');
    assert.equal(safeFileName('  正常文件名  '), '正常文件名');
    assert.equal(safeFileName('季度报告.pdf'), '季度报告.pdf');

    assert.equal(truncateText('  你好   世界  '), '你好 世界');
    assert.equal(truncateText('一二三四五六七八九十', 5), '一二三四…');
    assert.equal(truncateText('12345', 5), '12345');
    assert.equal(truncateText('123456', 5), '1234…');
    assert.equal(truncateText('abc', 1), '…');
    assert.equal(truncateText('short'), 'short');
    assert.equal(truncateText(''), '');
    assert.equal(truncateText('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnopq…');
    assert.equal(
      truncateText('很长的一段默认十八字文本超过十八个字啊呀'),
      '很长的一段默认十八字文本超过十八个…',
    );
  });
});

describe('palette 配色工具', () => {
  test('normalizeHex 规范化 3/6 位颜色、处理缺省井号与非法兜底', () => {
    assert.equal(normalizeHex('#ABCDEF'), '#abcdef');
    assert.equal(normalizeHex('#AbC'), '#aabbcc');
    assert.equal(normalizeHex('abc'), '#aabbcc');
    assert.equal(normalizeHex('AABBCC'), '#aabbcc');
    assert.equal(normalizeHex('F0A'), '#ff00aa');
    assert.equal(normalizeHex('  #123456  '), '#123456');
    assert.equal(normalizeHex('#12345g'), '#000000');
    assert.equal(normalizeHex('#1234'), '#000000');
    assert.equal(normalizeHex('#1234567'), '#000000');
    assert.equal(normalizeHex(''), '#000000');
    assert.equal(normalizeHex('not-a-color', '#123456'), '#123456');
    assert.equal(normalizeHex('#ggg', '#fafafa'), '#fafafa');
  });

  test('hexToNumber 解析合法颜色并规范化输入，非法颜色返回默认 0', () => {
    assert.equal(hexToNumber('#ffffff'), 0xffffff);
    assert.equal(hexToNumber('#000000'), 0);
    assert.equal(hexToNumber('#ff8000'), 0xff8000);
    assert.equal(hexToNumber('f00'), 0xff0000);
    assert.equal(hexToNumber('#ABCDEF'), 0xabcdef);
    assert.equal(hexToNumber('invalid'), 0);
    assert.equal(hexToNumber(''), 0);
  });

  test('mixHex 端点与中间色，hexToRgba 构建 rgba 并钳制透明度', () => {
    assert.equal(mixHex('#000000', '#ffffff', 0), '#000000');
    assert.equal(mixHex('#000000', '#ffffff', 1), '#ffffff');
    assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
    assert.equal(mixHex('#ff0000', '#0000ff', 0.5), '#800080');
    assert.equal(mixHex('#ff0000', '#00ff00', -1), '#ff0000');
    assert.equal(mixHex('#ff0000', '#00ff00', 2), '#00ff00');
    assert.equal(mixHex('#FFF', '#000', 0.5), '#808080');

    assert.equal(hexToRgba('#ff0000', 0.5), 'rgba(255, 0, 0, 0.5)');
    assert.equal(hexToRgba('0f0', 0), 'rgba(0, 255, 0, 0)');
    assert.equal(hexToRgba('#0000ff', 2), 'rgba(0, 0, 255, 1)');
    assert.equal(hexToRgba('#0000ff', -1), 'rgba(0, 0, 255, 0)');
    assert.equal(hexToRgba('invalid', 0.5), 'rgba(0, 0, 0, 0.5)');
  });

  test('isDarkColor 与 contrastText 按相对亮度选择深/浅前景', () => {
    assert.equal(isDarkColor('#000000'), true);
    assert.equal(isDarkColor('#ffffff'), false);
    assert.equal(isDarkColor('#1D5C54'), true);
    assert.equal(isDarkColor('#F7F8F5'), false);
    assert.equal(isDarkColor('#8e8e8e'), true);
    assert.equal(isDarkColor('#8f8f8f'), false);
    assert.equal(isDarkColor('#fff'), false);

    assert.equal(contrastText('#000000'), '#F7FAF8');
    assert.equal(contrastText('#ffffff'), '#0E1B1C');
    assert.equal(contrastText('#1D5C54', '#111111', '#EEEEEE'), '#EEEEEE');
    assert.equal(contrastText('#F7F8F5', '#111111', '#EEEEEE'), '#111111');
    assert.equal(contrastText('invalid'), '#F7FAF8');
  });
});

describe('selection 与 thumb 辅助模块', () => {
  test('sanitizeSelectedIds 过滤不存在 ID 并保持顺序，支持嵌套分组节点', () => {
    const a = createNode('text', { name: 'A' });
    const b = createNode('shape', { name: 'B' });
    const c = createNode('icon', { name: 'C' });
    const inner = createNode('group', { name: '内', children: [c] });
    const outer = createNode('group', { name: '外', children: [b, inner] });
    const nodes = [a, outer];

    assert.deepEqual(sanitizeSelectedIds(nodes, []), []);
    assert.deepEqual(sanitizeSelectedIds([], [a.id]), []);
    assert.deepEqual(sanitizeSelectedIds(nodes, [c.id, 'missing', a.id, b.id]), [c.id, a.id, b.id]);
    assert.deepEqual(sanitizeSelectedIds(nodes, ['x', 'y']), []);
    assert.deepEqual(sanitizeSelectedIds(nodes, [outer.id, inner.id]), [outer.id, inner.id]);
  });

  test('pageThumb 生成背景信息与归一化节点标记', () => {
    const project = createProject('演示', { width: 1000, height: 500 });
    const page = createPage('第一页');
    const base = pageThumb(page, project);
    assert.equal(base.background, '#f7f8f5');
    assert.equal(base.background2, '#f7f8f5');
    assert.equal(base.gradient, false);
    assert.deepEqual(base.marks, []);

    page.background = { ...page.background, type: 'gradient', color: '#FF0000', color2: '#0000FF' };
    const gradient = pageThumb(page, project);
    assert.equal(gradient.gradient, true);
    assert.equal(gradient.background, '#ff0000');
    assert.equal(gradient.background2, '#0000ff');

    page.background = { ...page.background, type: 'gradient', color: '#AABBCC', color2: '' };
    const fallbackColor = pageThumb(page, project);
    assert.equal(fallbackColor.background, '#aabbcc');
    assert.equal(fallbackColor.background2, '#aabbcc');

    page.background = { ...page.background, type: 'image', color: '#112233', color2: '#445566' };
    const imageBg = pageThumb(page, project);
    assert.equal(imageBg.gradient, false);
    assert.equal(imageBg.background, '#112233');
    assert.equal(imageBg.background2, '#112233');

    const markPage = createPage('标记');
    const shapeNode = createNode('shape', { x: 100, y: 50, width: 200, height: 100, radius: 20 });
    const button = createNode('button', { x: 500, y: 250, width: 200, height: 60 });
    const hidden = createNode('text', { x: 0, y: 0, visible: false });
    const offscreen = createNode('icon', { x: -50, y: -25, width: 100, height: 100 });
    markPage.nodes = [shapeNode, button, hidden, offscreen];
    const thumb = pageThumb(markPage, project);
    assert.equal(thumb.marks.length, 3);

    const shapeMark = thumb.marks[0];
    close(shapeMark.x, 0.1);
    close(shapeMark.y, 0.1);
    close(shapeMark.w, 0.2);
    close(shapeMark.h, 0.2);
    assert.equal(shapeMark.color, DEFAULT_ACCENT);
    close(shapeMark.opacity, 1);
    close(shapeMark.radius, 0.18);

    const buttonMark = thumb.marks[1];
    close(buttonMark.x, 0.5);
    close(buttonMark.y, 0.5);
    close(buttonMark.w, 0.2);
    close(buttonMark.h, 0.12);
    assert.equal(buttonMark.color, DEFAULT_ACCENT);
    close(buttonMark.radius, 0.18);

    const iconMark = thumb.marks[2];
    close(iconMark.x, 0);
    close(iconMark.y, 0);
    close(iconMark.w, 0.1);
    close(iconMark.h, 0.2);
    assert.equal(iconMark.color, DEFAULT_ACCENT);
    assert.equal(iconMark.opacity, 0.85);
  });

  test('pageThumb 计算文本高度、分组展开、数量上限与遮罩层', () => {
    const project = createProject('演示', { width: 1000, height: 500 });
    const textPage = createPage('文本');
    const singleText = createNode('text', { x: 0, y: 0, width: 480, height: 84, opacity: 0.9 });
    textPage.nodes = [singleText];
    const singleThumb = pageThumb(textPage, project);
    assert.equal(singleThumb.marks.length, 1);
    const singleMark = singleThumb.marks[0];
    close(singleMark.x, 0);
    close(singleMark.y, 0);
    close(singleMark.w, 0.48);
    close(singleMark.h, 0.112);
    assert.equal(singleMark.color, DEFAULT_TEXT_COLOR);
    close(singleMark.opacity, 0.81);

    const newline = String.fromCharCode(10);
    textPage.nodes = [
      createNode('text', {
        x: 0,
        y: 0,
        width: 480,
        height: 84,
        text: ['第一行', '第二行', '第三行'].join(newline),
      }),
    ];
    const multiThumb = pageThumb(textPage, project);
    close(multiThumb.marks[0].h, 0.168);

    const groupPage = createPage('分组');
    groupPage.nodes = [
      createNode('group', {
        x: 0,
        y: 0,
        width: 200,
        height: 100,
        children: [
          createNode('icon', { x: 10, y: 10, width: 48, height: 48 }),
          createNode('icon', { x: 100, y: 10, width: 48, height: 48 }),
        ],
      }),
    ];
    const groupThumb = pageThumb(groupPage, project);
    assert.equal(groupThumb.marks.length, 3);
    assert.equal(groupThumb.marks[0].color, '#6B7E79');
    close(groupThumb.marks[0].opacity, 0.35);
    assert.equal(groupThumb.marks[1].color, DEFAULT_ACCENT);
    assert.equal(groupThumb.marks[2].color, DEFAULT_ACCENT);

    const manyPage = createPage('多节点');
    manyPage.nodes = Array.from({ length: 60 }, (_, index) =>
      createNode('shape', { x: index * 10, y: 0, width: 40, height: 40 }),
    );
    const capped = pageThumb(manyPage, project);
    assert.equal(capped.marks.length, 48);

    manyPage.background = { ...manyPage.background, overlayOpacity: 0.5, overlayColor: '#000000' };
    const withOverlay = pageThumb(manyPage, project);
    assert.equal(withOverlay.marks.length, 49);
    const overlay = withOverlay.marks[48];
    assert.deepEqual(overlay, { x: 0, y: 0, w: 1, h: 1, color: '#000000', radius: 0, opacity: 0.5 });
  });

  test('thumbIsDark 与 projectThumb 的基础不变量', () => {
    const darkThumb: PageThumb = { background: '#000000', background2: '#ffffff', gradient: false, marks: [] };
    assert.equal(thumbIsDark(darkThumb), true);
    assert.equal(thumbIsDark({ ...darkThumb, background: '#ffffff' }), false);
    assert.equal(thumbIsDark({ ...darkThumb, background: '#0E1B1C' }), true);
    assert.equal(thumbIsDark({ ...darkThumb, background: '#F7F8F5' }), false);

    const project = createProject('项目');
    const info = projectThumb(project);
    assert.equal(info.pageName, '封面');
    assert.deepEqual(info.thumb, pageThumb(project.pages[0], project));
    assert.equal(info.thumb.marks.length, 3);
    assert.equal(info.thumb.background, '#f7f8f5');

    const empty = projectThumb({ ...project, pages: [] });
    assert.equal(empty.pageName, '');
    assert.equal(empty.thumb.background, '#EDF2EE');
    assert.equal(empty.thumb.background2, '#EDF2EE');
    assert.equal(empty.thumb.gradient, false);
    assert.deepEqual(empty.thumb.marks, []);
  });
});
