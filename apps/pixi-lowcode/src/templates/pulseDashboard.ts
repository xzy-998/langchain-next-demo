/**
 * 内置模板：Pulse 3.0 产品更新与运营数据大屏
 * 深空指挥中心 / 运营数据大屏视觉：深蓝渐变底、霓虹青紫绿琥珀高亮、
 * 网格与扫描线装饰、等宽数字，共 11 页：
 * 封面、What's New、核心 KPI、增长分析、用户结构、版本发布与稳定性、
 * 用户之声、增长模拟与用户声音、下阶段路线图、现场问答与数据口径、总结与行动号召。
 * 互动加满：滑块动态文本与条件分支、图表对比、连线配对、填空、投票选择题、
 * 数据口径表格、发布迁移拖拽排序、限时问答、三张 Q&A 翻转卡、迁移代码块，
 * 以及提示音、全屏、重置、快捷键与页面级交互；内嵌原创 SVG 插画与 WAV 提示音。
 * 全部产品与数据均为虚构示例，仅用于演示与模板展示。
 */

import type {
  ButtonNode,
  ChartOptions,
  GroupNode,
  Page,
  Project,
  SceneNode,
  ShapeNode,
  TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
  add,
  animate,
  btn,
  chart,
  codeBlock,
  effect,
  fillBlank,
  flip,
  group,
  hotspot,
  icon,
  img,
  interact,
  makeProject,
  matching,
  page,
  progress,
  quiz,
  richNotes,
  shape,
  slider,
  sortable,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式

/** 深空指挥中心配色：深蓝底 + 霓虹青 / 紫 / 电光绿 / 琥珀 */
const C = {
  bgDeep: '#050A14',
  bgMid: '#081426',
  card: '#0B1B33',
  cardAlt: '#0D213C',
  cardDeep: '#09172B',
  line: '#1D3A5C',
  lineSoft: '#142C4A',
  cyan: '#22D3EE',
  cyanSoft: '#67E8F9',
  cyanInk: '#04141C',
  purple: '#8B5CF6',
  purpleSoft: '#A78BFA',
  green: '#34D399',
  greenSoft: '#6EE7B7',
  amber: '#F59E0B',
  amberSoft: '#FBBF24',
  text: '#EAF6FF',
  textSoft: '#A8C4DE',
  textMuted: '#7C9AB8',
  textFaint: '#5F7FA3',
  track: '#12304F',
  codeBg: '#050D1B',
} as const;

const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

const cardShadow = { enabled: true, color: '#020817', blur: 28, offsetX: 0, offsetY: 14, opacity: 0.44 };
const glowShadow = (color: string, opacity = 0.24) => ({
  enabled: true,
  color,
  blur: 36,
  offsetX: 0,
  offsetY: 0,
  opacity,
});

/** 深色数据图表统一选项，页面内按需覆盖 */
const DARK_CHART: Partial<ChartOptions> = {
  palette: [C.cyan, C.purpleSoft, C.green, C.amber, '#F472B6', '#60A5FA', '#FBBF24', '#A3E635'],
  showLegend: false,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 16,
  titleSize: 23,
  titleColor: C.text,
  textColor: C.textSoft,
  axisColor: '#2A4B73',
  gridColor: C.lineSoft,
  barRadius: 8,
  donutInner: 0.6,
  background: C.card,
  radius: 22,
  padding: 24,
  legendPosition: 'top',
};

/** 内容页背景网格：细线低透明度，与深空底形成指挥中心氛围 */
function addGrid(pageRef: Page, key: string): void {
  const lines: SceneNode[] = [];
  [320, 640, 960, 1280, 1600].forEach((x, index) => {
    lines.push(
      shape('rect', {
        id: `${key}-grid-v${index + 1}`,
        name: '背景纵向网格线',
        x,
        y: 0,
        width: 1.5,
        height: 1080,
        fill: { type: 'solid', color: C.cyan, opacity: 0.045 },
      }),
    );
  });
  [270, 540, 810].forEach((y, index) => {
    lines.push(
      shape('rect', {
        id: `${key}-grid-h${index + 1}`,
        name: '背景横向网格线',
        x: 0,
        y,
        width: 1920,
        height: 1.5,
        fill: { type: 'solid', color: C.cyan, opacity: 0.045 },
      }),
    );
  });
  add(pageRef, group(lines, { id: `${key}-grid`, name: '背景网格', x: 0, y: 0, width: 1920, height: 1080 }));
}

/** 卡片的深色半透明感底层：深蓝渐变 + 细描边 + 可选发光投影 */
function cardBg(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { accent?: string; radius?: number; glowColor?: string; flat?: boolean } = {},
): ShapeNode {
  return shape('roundRect', {
    id,
    name,
    x,
    y,
    width,
    height,
    radius: options.radius ?? 22,
    fill: {
      type: options.flat ? 'solid' : 'linear',
      color: options.flat ? C.card : C.cardAlt,
      color2: C.cardDeep,
      angle: 145,
      opacity: 1,
    },
    stroke: { color: options.accent ?? C.line, width: 1.5, opacity: 1 },
    shadow: options.glowColor ? glowShadow(options.glowColor, 0.2) : cardShadow,
  });
}

/** 内容页统一页眉：眉标、主标题、右上页码与分隔光带 */
function addHeader(
  pageRef: Page,
  key: string,
  kickerText: string,
  titleText: string,
  pageNo: string,
  titleWidth = 1300,
): { kicker: TextNode; title: TextNode; num: TextNode; rule: ShapeNode } {
  const kicker = t({
    id: `${key}-kicker`,
    name: '栏目眉标',
    x: 110,
    y: 60,
    width: 1200,
    height: 32,
    text: kickerText,
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: C.cyan,
      letterSpacing: 3,
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  const title = t({
    id: `${key}-title`,
    name: '页面主标题',
    x: 110,
    y: 96,
    width: titleWidth,
    height: 72,
    text: titleText,
    style: {
      fontSize: 52,
      fontWeight: 700,
      color: C.text,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const num = t({
    id: `${key}-num`,
    name: '页码',
    x: 1600,
    y: 62,
    width: 210,
    height: 36,
    text: `${pageNo} / 11`,
    style: {
      fontFamily: MONO,
      fontSize: 22,
      fontWeight: 700,
      color: C.textMuted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      lineHeight: 1.3,
      wrap: false,
    },
  });
  const rule = shape('rect', {
    id: `${key}-rule`,
    name: '页眉分隔光带',
    x: 110,
    y: 180,
    width: 1700,
    height: 2,
    fill: { type: 'linear', color: C.cyan, color2: C.bgMid, angle: 0, opacity: 0.5 },
  });
  add(pageRef, kicker, title, num, rule);
  return { kicker, title, num, rule };
}

/** 底部导航按钮：主按钮霓虹青，次按钮深蓝描边 */
function navBtn(id: string, name: string, label: string, x: number, width: number, primary: boolean, iconName: string): ButtonNode {
  return btn({
    id,
    name,
    x,
    y: 938,
    width,
    height: 64,
    label,
    icon: iconName,
    iconPosition: primary ? 'right' : 'left',
    hoverEffect: 'lift',
    style: primary
      ? {
          background: C.cyan,
          hoverBackground: C.cyanSoft,
          textColor: C.cyanInk,
          fontSize: 24,
          fontWeight: 700,
          radius: 32,
          borderColor: C.cyan,
          borderWidth: 0,
          paddingX: 24,
        }
      : {
          background: '#0E2240',
          hoverBackground: '#17375E',
          textColor: C.text,
          fontSize: 24,
          fontWeight: 600,
          radius: 32,
          borderColor: '#2A4B73',
          borderWidth: 2,
          paddingX: 22,
        },
  });
}

interface FooterOptions {
  prevId?: string;
  nextId?: string;
  nextLabel?: string;
  nextHint?: string;
  prevAction?: ReturnType<typeof act.goto> | ReturnType<typeof act.prev> | ReturnType<typeof act.first>;
  nextAction?: ReturnType<typeof act.goto> | ReturnType<typeof act.next>;
}

/** 统一页脚：左侧示例数据说明、右侧上一页 / 下一页按钮 */
function addFooterNav(
  pageRef: Page,
  key: string,
  options: FooterOptions,
): { footer: TextNode; nextHint: TextNode | null; prevBtn: ButtonNode | null; nextBtn: ButtonNode | null } {
  const footer = t({
    id: `${key}-footer`,
    name: '页脚说明',
    x: 110,
    y: 956,
    width: 780,
    height: 32,
    text: 'Pulse 3.0 · 虚构示例数据 · 产品更新与运营数据大屏',
    style: {
      fontSize: 18,
      fontWeight: 500,
      color: C.textFaint,
      letterSpacing: 1,
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  const nodes: SceneNode[] = [footer];
  let nextHint: TextNode | null = null;
  if (options.nextHint) {
    nextHint = t({
      id: `${key}-next-hint`,
      name: '下一节提示',
      x: 1090,
      y: 956,
      width: 300,
      height: 32,
      text: options.nextHint,
      style: {
        fontSize: 18,
        fontWeight: 500,
        color: C.textMuted,
        align: 'right',
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
    });
    nodes.push(nextHint);
  }
  let prevBtn: ButtonNode | null = null;
  let nextBtn: ButtonNode | null = null;
  if (options.prevAction || options.prevId) {
    prevBtn = navBtn(`${key}-prev`, '上一页按钮', '上一页', 1450, 160, false, 'arrowLeft');
    const action = options.prevAction ?? act.goto(options.prevId as string);
    interact(prevBtn, 'click', [action]);
    nodes.push(prevBtn);
  }
  if (options.nextAction || options.nextId) {
    const label = options.nextLabel ?? '下一页';
    nextBtn = navBtn(`${key}-next`, `${label}按钮`, label, 1630, 180, true, 'arrowRight');
    const action = options.nextAction ?? act.goto(options.nextId as string);
    interact(nextBtn, 'click', [action]);
    nodes.push(nextBtn);
  }
  add(pageRef, ...nodes);
  return { footer, nextHint, prevBtn, nextBtn };
}

/** 给页脚节点统一追加轻量入场片段（接续前一个入场动画） */
function animateFooter(
  footer: { footer: TextNode; nextHint: TextNode | null; prevBtn: ButtonNode | null; nextBtn: ButtonNode | null },
  delayBase = 160,
): void {
  animate(footer.footer, 'fadeIn', { startMode: 'withPrev', delay: delayBase, duration: 500 });
  if (footer.nextHint) animate(footer.nextHint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 460 });
  if (footer.prevBtn) animate(footer.prevBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 520 });
  if (footer.nextBtn) animate(footer.nextBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 520 });
}

/** 给关键节点添加按压反馈：按下播放强调片段，松开后复位 */
function addPressFeel(node: SceneNode): void {
  const clip = animate(node, 'pulse', { trigger: 'manual', duration: 240 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

/** 悬停显示提示、移出隐藏提示 */
function addHoverTip(node: SceneNode, tipId: string): void {
  interact(node, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(node, 'hoverLeave', [act.hide(tipId, 'fade')]);
}

/** 双击播放内嵌提示音 */
function addDoubleSound(node: SceneNode, assetId: string): void {
  interact(node, 'doubleClick', [act.audio(assetId, false)]);
}

/** 顶部右侧工具按钮：提示音 / 静音 */
function toolSoundBtn(id: string, name: string, label: string, x: number, width: number, primary: boolean): ButtonNode {
  return btn({
    id,
    name,
    x,
    y: 106,
    width,
    height: 54,
    label,
    icon: primary ? 'music' : 'stop',
    iconPosition: 'left',
    hoverEffect: primary ? 'glow' : 'lift',
    style: primary
      ? {
          background: '#0E2240',
          hoverBackground: '#17375E',
          textColor: C.cyanSoft,
          fontSize: 20,
          fontWeight: 600,
          radius: 27,
          borderColor: C.cyan,
          borderWidth: 2,
          paddingX: 16,
        }
      : {
          background: '#12203A',
          hoverBackground: '#1A2F52',
          textColor: C.textSoft,
          fontSize: 18,
          fontWeight: 600,
          radius: 27,
          borderColor: '#2A4B73',
          borderWidth: 2,
          paddingX: 12,
        },
  });
}

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page(
    'pd-cover',
    '封面',
    { type: 'gradient', color: C.bgDeep, color2: '#0B1830', angle: 135 },
    { type: 'circle', duration: 640, easing: 'easeInOutCubic' },
  );

  // 背景网格（无动画，位于最底层）
  const gridLines: SceneNode[] = [];
  [160, 480, 800, 1120, 1440, 1760].forEach((x, index) => {
    gridLines.push(
      shape('rect', {
        id: `pd-cover-grid-v${index + 1}`,
        name: '封面纵向网格线',
        x,
        y: 0,
        width: 1.5,
        height: 1080,
        fill: { type: 'solid', color: C.cyan, opacity: 0.055 },
      }),
    );
  });
  [270, 540, 810].forEach((y, index) => {
    gridLines.push(
      shape('rect', {
        id: `pd-cover-grid-h${index + 1}`,
        name: '封面横向网格线',
        x: 0,
        y,
        width: 1920,
        height: 1.5,
        fill: { type: 'solid', color: C.cyan, opacity: 0.055 },
      }),
    );
  });
  const grid = group(gridLines, { id: 'pd-cover-grid', name: '深空网格', x: 0, y: 0, width: 1920, height: 1080 });

  // 右侧环形扫描主视觉：光晕 + 三层同心环 + 中心核心 + 三个轨道点
  const cx = 1470;
  const cy = 470;
  const halo = shape('ellipse', {
    id: 'pd-cover-halo',
    name: '深空光晕',
    x: cx - 310,
    y: cy - 310,
    width: 620,
    height: 620,
    fill: { type: 'solid', color: C.cyan, opacity: 0.07 },
  });
  const ringOuter = shape('ellipse', {
    id: 'pd-cover-ring-outer',
    name: '外环扫描线',
    x: cx - 290,
    y: cy - 290,
    width: 580,
    height: 580,
    fill: { type: 'none' },
    stroke: { color: C.cyan, width: 2, opacity: 0.5 },
  });
  const ringMid = shape('ellipse', {
    id: 'pd-cover-ring-mid',
    name: '中环扫描线',
    x: cx - 205,
    y: cy - 205,
    width: 410,
    height: 410,
    fill: { type: 'none' },
    stroke: { color: C.purpleSoft, width: 2, opacity: 0.55 },
  });
  const ringInner = shape('ellipse', {
    id: 'pd-cover-ring-inner',
    name: '内环扫描线',
    x: cx - 128,
    y: cy - 128,
    width: 256,
    height: 256,
    fill: { type: 'none' },
    stroke: { color: C.cyan, width: 1.5, opacity: 0.55 },
  });
  const coreCircle = shape('ellipse', {
    id: 'pd-cover-core',
    name: '核心圆盘',
    x: cx - 80,
    y: cy - 80,
    width: 160,
    height: 160,
    fill: { type: 'linear', color: '#0F2B4D', color2: '#0A1B33', angle: 145, opacity: 1 },
    stroke: { color: C.cyan, width: 2, opacity: 0.85 },
    shadow: glowShadow(C.cyan, 0.32),
  });
  const coreText = t({
    id: 'pd-cover-core-text',
    name: '核心版本号',
    x: cx - 80,
    y: cy - 80,
    width: 160,
    height: 160,
    text: '3.0',
    style: {
      fontFamily: MONO,
      fontSize: 54,
      fontWeight: 700,
      color: C.cyanSoft,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.1,
      wrap: false,
    },
  });
  const orbitDot1 = shape('ellipse', { id: 'pd-cover-orbit-1', name: '轨道点 · 青', x: cx + 278, y: cy - 12, width: 22, height: 22, fill: { type: 'solid', color: C.cyan }, shadow: glowShadow(C.cyan, 0.6) });
  const orbitDot2 = shape('ellipse', { id: 'pd-cover-orbit-2', name: '轨道点 · 紫', x: cx - 214, y: cy + 112, width: 18, height: 18, fill: { type: 'solid', color: C.purpleSoft }, shadow: glowShadow(C.purple, 0.6) });
  const orbitDot3 = shape('ellipse', { id: 'pd-cover-orbit-3', name: '轨道点 · 绿', x: cx + 100, y: cy + 270, width: 16, height: 16, fill: { type: 'solid', color: C.green }, shadow: glowShadow(C.green, 0.6) });

  // 左侧标题、说明与三组数据
  const rule = shape('rect', {
    id: 'pd-cover-rule',
    name: '标题引导线',
    x: 110,
    y: 134,
    width: 48,
    height: 4,
    radius: 2,
    fill: { type: 'linear', color: C.cyan, color2: C.purple, angle: 0, opacity: 1 },
  });
  const kicker = t({
    id: 'pd-cover-kicker',
    name: '封面眉标',
    x: 110,
    y: 156,
    width: 980,
    height: 34,
    text: 'PULSE 3.0 · PRODUCT UPDATE & OPERATIONS DASHBOARD',
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: C.cyan,
      letterSpacing: 3,
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  const title = t({
    id: 'pd-cover-title',
    name: '封面主标题',
    x: 106,
    y: 200,
    width: 1040,
    height: 152,
    text: 'Pulse 3.0',
    style: {
      fontFamily: MONO,
      fontSize: 120,
      fontWeight: 700,
      color: C.text,
      letterSpacing: -2,
      valign: 'middle',
      lineHeight: 1.1,
      wrap: false,
    },
  });
  const subtitle = t({
    id: 'pd-cover-subtitle',
    name: '封面副标题',
    x: 110,
    y: 354,
    width: 1040,
    height: 78,
    text: '产品更新与运营数据大屏',
    style: {
      fontSize: 58,
      fontWeight: 700,
      color: C.cyan,
      letterSpacing: 2,
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
  });
  const desc = t({
    id: 'pd-cover-desc',
    name: '封面简介',
    x: 112,
    y: 452,
    width: 760,
    height: 98,
    text: '一屏看清 Pulse 3.0 的产品升级、增长质量与用户声音；用真实可交互的数据故事，开启下一阶段行动。',
    style: {
      fontSize: 24,
      fontWeight: 400,
      color: C.textSoft,
      lineHeight: 1.8,
      wrap: true,
    },
  });

  // 三组大数字：累计用户、次月留存、满意度
  const stat1Value = t({
    id: 'pd-cover-stat1-value',
    name: '大数字 · 累计用户',
    x: 110,
    y: 584,
    width: 270,
    height: 86,
    text: '128 万',
    counter: { from: 0, to: 128, decimals: 0, separator: false, prefix: '', suffix: ' 万' },
    style: {
      fontFamily: MONO,
      fontSize: 64,
      fontWeight: 700,
      color: C.cyan,
      valign: 'middle',
      lineHeight: 1.15,
      wrap: false,
    },
  });
  const stat1Label = t({
    id: 'pd-cover-stat1-label',
    name: '大数字说明 · 累计用户',
    x: 112,
    y: 674,
    width: 270,
    height: 32,
    text: '累计用户规模',
    style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const stat2Value = t({
    id: 'pd-cover-stat2-value',
    name: '大数字 · 次月留存',
    x: 420,
    y: 584,
    width: 240,
    height: 86,
    text: '68%',
    counter: { from: 0, to: 68, decimals: 0, separator: false, prefix: '', suffix: '%' },
    style: {
      fontFamily: MONO,
      fontSize: 64,
      fontWeight: 700,
      color: C.green,
      valign: 'middle',
      lineHeight: 1.15,
      wrap: false,
    },
  });
  const stat2Label = t({
    id: 'pd-cover-stat2-label',
    name: '大数字说明 · 次月留存',
    x: 422,
    y: 674,
    width: 240,
    height: 32,
    text: '次月留存率',
    style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const stat3Value = t({
    id: 'pd-cover-stat3-value',
    name: '大数字 · 用户满意度',
    x: 700,
    y: 584,
    width: 320,
    height: 86,
    text: '4.8 / 5',
    counter: { from: 0, to: 4.8, decimals: 1, separator: false, prefix: '', suffix: ' / 5' },
    style: {
      fontFamily: MONO,
      fontSize: 64,
      fontWeight: 700,
      color: C.amber,
      valign: 'middle',
      lineHeight: 1.15,
      wrap: false,
    },
  });
  const stat3Label = t({
    id: 'pd-cover-stat3-label',
    name: '大数字说明 · 用户满意度',
    x: 702,
    y: 674,
    width: 320,
    height: 32,
    text: '用户满意度评分',
    style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const divider1 = shape('rect', { id: 'pd-cover-divider-1', name: '数据竖分隔线', x: 394, y: 590, width: 2, height: 104, fill: { type: 'solid', color: C.line } });
  const divider2 = shape('rect', { id: 'pd-cover-divider-2', name: '数据竖分隔线', x: 674, y: 590, width: 2, height: 104, fill: { type: 'solid', color: C.line } });

  const cta = btn({
    id: 'pd-cover-cta',
    name: '进入大屏按钮',
    x: 110,
    y: 752,
    width: 300,
    height: 76,
    label: '进入大屏',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.cyan,
      hoverBackground: C.cyanSoft,
      textColor: C.cyanInk,
      fontSize: 28,
      fontWeight: 700,
      radius: 38,
      borderColor: C.cyan,
      borderWidth: 0,
      paddingX: 32,
    },
  });
  interact(cta, 'click', [act.next()]);
  const fullBtn = btn({
    id: 'pd-cover-fullscreen',
    name: '全屏演示按钮',
    x: 440,
    y: 752,
    width: 232,
    height: 76,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.text,
      fontSize: 25,
      fontWeight: 600,
      radius: 38,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 26,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  const hint = t({
    id: 'pd-cover-hint',
    name: '操作提示',
    x: 704,
    y: 774,
    width: 420,
    height: 32,
    text: '点击进入大屏 · 共 11 页 · 按 F 键全屏',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const footer = t({
    id: 'pd-cover-footer',
    name: '页脚说明',
    x: 110,
    y: 962,
    width: 820,
    height: 32,
    text: 'Pulse 3.0 · 虚构产品发布与运营数据汇报 · 示例数据 · 共 11 页',
    style: {
      fontSize: 18,
      fontWeight: 500,
      color: C.textFaint,
      letterSpacing: 1,
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  const num = t({
    id: 'pd-cover-num',
    name: '页码',
    x: 1600,
    y: 62,
    width: 210,
    height: 36,
    text: '01 / 11',
    style: {
      fontFamily: MONO,
      fontSize: 22,
      fontWeight: 700,
      color: C.textMuted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      lineHeight: 1.3,
      wrap: false,
    },
  });

  // 右下品牌插画：深空指挥中心 / 品牌标志风格（内嵌原创 SVG）
  const coverArt = img({
    id: 'pd-cover-art',
    name: '深空指挥中心品牌插画',
    alt: 'Pulse 3.0 深空指挥中心品牌插画：雷达光环与运营指标面板，展示 DAU 42.6 万、次月留存 68%、NPS 62 分与近 7 周 DAU 走势',
    x: 1250,
    y: 764,
    width: 500,
    height: 239,
    assetId: 'pulse-art-command',
    fit: 'contain',
    radius: 18,
    border: { color: C.line, width: 1.5, opacity: 1 },
    shadow: cardShadow,
  });

  // 封面提示音按钮与操作提示（双击播放另一段提示音）
  const soundBtn = btn({
    id: 'pd-cover-sound',
    name: '播放提示音按钮',
    x: 110,
    y: 852,
    width: 232,
    height: 58,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.cyanSoft,
      fontSize: 21,
      fontWeight: 600,
      radius: 29,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  const coverTip = t({
    id: 'pd-cover-tip',
    name: '封面操作提示（初始隐藏）',
    x: 366,
    y: 860,
    width: 760,
    height: 42,
    visible: false,
    text: '双击「进入大屏」或「播放提示音」可播放提示音 · 按 F 键切换全屏 · 共 11 页',
    style: { fontSize: 18, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  addHoverTip(soundBtn, 'pd-cover-tip');
  addHoverTip(cta, 'pd-cover-tip');
  addHoverTip(fullBtn, 'pd-cover-tip');
  addPressFeel(cta);
  addPressFeel(fullBtn);
  interact(cta, 'doubleClick', [act.audio('pulse-sfx-sparkle', false), act.next()]);
  interact(p, 'pageEnter', [act.wait(900), act.show('pd-cover-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-cover-tip', 'fade')]);

  // 收尾装饰：呼吸光环、旋转扫描线（放在最后，避免影响入场排布）
  const pulseRing = shape('ellipse', {
    id: 'pd-cover-pulse-ring',
    name: '呼吸光环',
    x: cx - 128,
    y: cy - 128,
    width: 256,
    height: 256,
    fill: { type: 'none' },
    stroke: { color: C.purpleSoft, width: 2, opacity: 0.65 },
  });
  const scanLine = shape('rect', {
    id: 'pd-cover-scan',
    name: '环形扫描线',
    x: cx - 290,
    y: cy - 2,
    width: 580,
    height: 4,
    radius: 2,
    fill: { type: 'linear', color: C.cyan, color2: C.purple, angle: 0, opacity: 0.85 },
    shadow: glowShadow(C.cyan, 0.55),
  });
  const sparkles = effect({
    id: 'pd-cover-sparkles',
    name: '深空星光粒子',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.cyan, C.purpleSoft, C.green, C.amber],
    count: 44,
    speed: 0.7,
    size: 0.85,
    loop: true,
    autoPlay: true,
  });

  add(
    p,
    grid,
    halo,
    ringOuter,
    ringMid,
    ringInner,
    coreCircle,
    coreText,
    orbitDot1,
    orbitDot2,
    orbitDot3,
    rule,
    kicker,
    title,
    subtitle,
    desc,
    stat1Value,
    stat1Label,
    stat2Value,
    stat2Label,
    stat3Value,
    stat3Label,
    divider1,
    divider2,
    cta,
    fullBtn,
    hint,
    footer,
    num,
    coverArt,
    soundBtn,
    coverTip,
    pulseRing,
    scanLine,
    sparkles,
  );

  // 封面入场：引导线最先，随后标题、数字与按钮按约 2.2 秒节奏展开
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(kicker, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 520 });
  animate(title, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 670 });
  animate(subtitle, 'riseIn', { startMode: 'withPrev', delay: 150, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(stat1Value, 'counterUp', { startMode: 'withPrev', delay: 200, duration: 1300 });
  animate(stat1Label, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 560 });
  animate(stat2Value, 'counterUp', { startMode: 'withPrev', delay: 100, duration: 1300 });
  animate(stat2Label, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 560 });
  animate(stat3Value, 'counterUp', { startMode: 'withPrev', delay: 100, duration: 1300 });
  animate(stat3Label, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 50, duration: 540 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 50, duration: 500 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  animate(coverArt, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 580 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 520 });
  animate(pulseRing, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2600 });
  animate(scanLine, 'spinLoop', { startMode: 'delay', delay: 0, duration: 16000, easing: 'linear' });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '欢迎来到 Pulse 3.0 产品更新与运营数据大屏。先用三组大数字建立整体印象：累计用户 128 万、次月留存 68%、满意度 4.8 / 5；所有数据均为虚构示例。本模板共 11 页，从版本更新、核心 KPI、增长分析、用户结构、发布稳定性、用户之声一路讲到增长模拟与用户声音、下阶段路线图、现场问答与数据口径，最后落到总结与行动号召。点击「进入大屏」开始，或使用右下角按钮按顺序讲解；右侧环形扫描线、sparkles 粒子与右下角「深空指挥中心」品牌插画共同营造指挥中心氛围。',
    goal: '用三组开场数字与 11 页路线图建立整体预期，让观众知道本次汇报从产品更新讲到运营增长，再进入现场问答与行动号召。',
    points: [
      '三组开场数字：累计用户 128 万、次月留存 68%、满意度 4.8 / 5，全部为虚构示例数据。',
      '全模板共 11 页，新增「增长模拟与用户声音」与「现场问答与数据口径」两页高互动内容。',
      '右侧环形扫描线、旋转光带与右下角深空指挥中心品牌插画共同构成数据大屏气质。',
      '底部「进入大屏」「全屏演示」「播放提示音」分别对应翻页、全屏与音效反馈。',
    ],
    question: '开场三组数字里，哪一个最能代表产品的长期健康度？为什么？',
    answer: '次月留存 68% 最能代表长期健康度，因为它衡量的不是一次性拉新，而是用户是否愿意留下来持续使用。',
    operation:
      '点击「进入大屏」进入第 2 页；点击「全屏演示」或按 F 键进入全屏；点击「播放提示音」可播放星光提示音，双击可播放双音铃声；悬停按钮查看底部提示，点击空白处收起；双击「进入大屏」会同时播放提示音并翻页。',
    transition: "接下来进入第 2 页 What's New，看看 Pulse 3.0 到底带来了哪四项能力升级。",
  });
  return p;
}

// ---------------------------------------------------------------- 02 What's New

function buildWhatsNewPage(): Page {
  const p = page(
    'pd-whats-new',
    "What's New",
    { type: 'gradient', color: C.bgDeep, color2: '#0A1932', angle: 140 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-whats');
  const header = addHeader(p, 'pd-whats', "WHAT'S NEW · 版本更新", 'Pulse 3.0：四大能力升级，更新不止一点点', '02', 1320);

  // 四张版本更新卡：图标 + 标题 + 说明 + 量化收益
  const updates = [
    {
      title: '智能工作流',
      icon: 'zap',
      accent: C.cyan,
      body: '可视化编排节点，支持条件分支、批量处理与失败重试，把重复操作交给自动化。',
      metric: '平均节省 42% 操作步骤',
    },
    {
      title: '实时协作',
      icon: 'users',
      accent: C.purpleSoft,
      body: '多人同时编辑同一工作区，光标与变更实时同步，评论直接关联到具体数据块。',
      metric: '协作延迟低至 120 ms',
    },
    {
      title: '数据分析',
      icon: 'chartBar',
      accent: C.green,
      body: '新增漏斗、留存与归因模板，拖拽字段即可生成看板，并支持一键分享给团队。',
      metric: '内置 18 套分析视图',
    },
    {
      title: '移动端',
      icon: 'smartphone',
      accent: C.amber,
      body: '全新移动端体验，离线草稿自动同步，关键指标推送让决策随时发生。',
      metric: '首屏打开速度提升 35%',
    },
  ] as const;

  const cards: GroupNode[] = updates.map((item, index) => {
    const cardX = 110 + index * 432;
    return group(
      [
        cardBg(`pd-whats-card-${index + 1}-bg`, '更新卡片底板', 0, 0, 402, 310, { accent: C.line, glowColor: item.accent, radius: 22 }),
        icon({
          id: `pd-whats-card-${index + 1}-icon`,
          name: `能力图标 · ${item.title}`,
          x: 24,
          y: 24,
          width: 56,
          height: 56,
          icon: item.icon,
          color: item.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: item.accent, opacity: 0.16 },
          radius: 16,
        }),
        t({
          id: `pd-whats-card-${index + 1}-title`,
          name: '能力标题',
          x: 24,
          y: 96,
          width: 354,
          height: 42,
          text: item.title,
          style: { fontSize: 30, fontWeight: 700, color: C.text, lineHeight: 1.3, valign: 'middle', wrap: false },
        }),
        shape('rect', {
          id: `pd-whats-card-${index + 1}-bar`,
          name: '标题强调短线',
          x: 24,
          y: 142,
          width: 36,
          height: 4,
          radius: 2,
          fill: { type: 'solid', color: item.accent },
        }),
        t({
          id: `pd-whats-card-${index + 1}-body`,
          name: '能力说明',
          x: 24,
          y: 158,
          width: 354,
          height: 100,
          text: item.body,
          style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.62, wrap: true },
        }),
        t({
          id: `pd-whats-card-${index + 1}-metric`,
          name: '量化收益',
          x: 24,
          y: 268,
          width: 354,
          height: 28,
          text: item.metric,
          style: { fontSize: 18, fontWeight: 600, color: item.accent, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
      ],
      { id: `pd-whats-card-${index + 1}`, name: `版本更新卡片 · ${item.title}`, x: cardX, y: 204, width: 402, height: 310 },
    );
  });

  // 两张翻转卡片：对比旧版 2.x 与 3.0 的体验差异
  const flipOld = flip({
    id: 'pd-whats-flip-old',
    name: '翻转卡片 · 旧版 vs 3.0',
    x: 110,
    y: 542,
    width: 840,
    height: 340,
    radius: 24,
    titleSize: 34,
    bodySize: 22,
    hint: '点击翻面看升级对比',
    front: {
      title: 'Pulse 2.x · 旧版体验',
      body: '导航分散，常用流程要跳转多个页面；\n协作依赖截图和转发，信息经常断层；\n数据要导出后再做二次分析。\n点击翻面，看看 3.0 如何改变。',
      background: '#0D213C',
      color: C.text,
      accent: C.amber,
    },
    back: {
      title: '升级后 · 3.0 的解法',
      body: '统一工作台：入口合一，常用动作两步完成；\n实时协作：变更同步，评论直接挂到数据块；\n数据洞察：模板开箱即用，看板一键分享；\n迁移成本：历史数据可一键导入。',
      background: '#0A2B3A',
      color: C.text,
      accent: C.cyan,
    },
    shadow: cardShadow,
  });
  const flipNew = flip({
    id: 'pd-whats-flip-new',
    name: '翻转卡片 · 3.0 关键指标',
    x: 970,
    y: 542,
    width: 840,
    height: 340,
    radius: 24,
    titleSize: 34,
    bodySize: 22,
    hint: '点击翻面看关键数字',
    front: {
      title: 'Pulse 3.0 · 核心跃迁',
      body: '从工具集合升级为一体化智能工作台，\n让数据、流程与协作在同一处发生。\n点击翻面，查看 3.0 的四组关键数字。',
      background: '#122D57',
      color: C.text,
      accent: C.cyan,
    },
    back: {
      title: '3.0 的关键数字',
      body: '平均操作步骤减少 40%；\n协作延迟降低至 120 ms；\n分析看板搭建时间缩短 60%；\n移动端首屏速度提升 35%。',
      background: '#1B1745',
      color: C.text,
      accent: C.purpleSoft,
    },
    shadow: cardShadow,
  });

  // 底部互动工具条：更新提示音、操作提示与隐藏提示语
  const soundBtn = btn({
    id: 'pd-whats-sound',
    name: '更新提示音按钮',
    x: 110,
    y: 886,
    width: 220,
    height: 50,
    label: '更新提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.cyanSoft,
      fontSize: 20,
      fontWeight: 600,
      radius: 25,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  const helpBtn = btn({
    id: 'pd-whats-help',
    name: '操作提示按钮',
    x: 346,
    y: 886,
    width: 176,
    height: 50,
    label: '操作提示',
    icon: 'help',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A2F52',
      textColor: C.text,
      fontSize: 19,
      fontWeight: 600,
      radius: 25,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 14,
    },
  });
  interact(helpBtn, 'click', [act.toggle('pd-whats-tip', 'fade')]);
  interact(helpBtn, 'doubleClick', [act.audio('pulse-sfx-sparkle', false)]);
  addPressFeel(helpBtn);
  const whatsTip = t({
    id: 'pd-whats-tip',
    name: '版本页操作提示（初始隐藏）',
    x: 540,
    y: 894,
    width: 820,
    height: 34,
    visible: false,
    text: '双击「更新提示音」或「操作提示」播放提示音 · 悬停翻转卡看提示 · 按 F 键全屏',
    style: { fontSize: 17, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  addHoverTip(soundBtn, 'pd-whats-tip');
  addHoverTip(flipOld, 'pd-whats-tip');
  addHoverTip(flipNew, 'pd-whats-tip');
  interact(p, 'pageEnter', [act.wait(500), act.show('pd-whats-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-whats-tip', 'fade')]);

  add(p, ...cards, flipOld, flipNew, soundBtn, helpBtn, whatsTip);
  const footer = addFooterNav(p, 'pd-whats', { prevId: 'pd-cover', nextId: 'pd-kpi', nextHint: '下一节 · 核心 KPI' });

  // NEW 标签脉冲循环：放在最后，不干扰入场排程
  updates.forEach((item, index) => {
    const tag = t({
      id: `pd-whats-new-${index + 1}`,
      name: 'NEW 脉冲标签',
      x: 110 + index * 432 + 316,
      y: 222,
      width: 62,
      height: 26,
      text: 'NEW',
      padding: 2,
      background: { type: 'solid', color: item.accent },
      radius: 13,
      style: {
        fontFamily: MONO,
        fontSize: 15,
        fontWeight: 700,
        color: C.cyanInk,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.2,
        wrap: false,
      },
    });
    add(p, tag);
    animate(tag, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 1600 });
  });

  // 入场节奏：标题 → 四张更新卡错峰上浮 → 两张翻转卡片 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  cards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 160 : 110, duration: 560 });
  });
  // 悬停上浮反馈（hover 触发，不参与入场排程）
  cards.forEach((card) => animate(card, 'hoverLift', { startMode: 'delay', delay: 0 }));
  animate(flipOld, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 560 });
  animate(flipNew, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(helpBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 3,
    script:
      "本页介绍 Pulse 3.0 的四项核心升级：智能工作流、实时协作、数据分析与移动端。逐一讲解每张更新卡时，可强调它们共同指向一个目标——减少操作步骤、缩短协作链路：智能工作流平均节省 42% 操作步骤，实时协作延迟低至 120 ms，数据分析内置 18 套分析视图，移动端首屏打开速度提升 35%。下方两张翻转卡片对比旧版 2.x 的痛点与 3.0 的解法，请点击卡片翻面，引导观众说出最感兴趣的能力；悬停翻转卡可在底部看到操作提示，双击「更新提示音」可播放提示音。页面中的版本号与量化数字均为虚构示例。",
    goal: '讲清 Pulse 3.0 的四项核心升级，并用翻转卡片完成旧版痛点与 3.0 解法的对照。',
    points: [
      '智能工作流：可视化编排、条件分支、批量处理与失败重试，平均节省 42% 操作步骤。',
      '实时协作：多人光标与变更实时同步，评论关联数据块，协作延迟低至 120 ms。',
      '数据分析与移动端：内置 18 套分析视图，移动端首屏速度提升 35%，离线草稿自动同步。',
      '翻转卡片：旧版 2.x 的痛点是导航分散、协作断层、导出再分析；3.0 用统一工作台、实时协作与开箱即用模板回应。',
    ],
    question: '四项升级里，哪一项最有可能直接提升次月留存？请说明理由。',
    answer: '智能工作流与实时协作最直接：它们减少重复操作和沟通往返，让用户更快获得价值，从而提升留存；数据分析与移动端则扩大了使用场景。',
    operation:
      '点击两张翻转卡片翻面查看对比；悬停卡片会显示底部操作提示；点击「更新提示音」播放星光提示音，双击播放双音铃声；点击「操作提示」可切换提示显示；按 F 键全屏，点击空白处收起提示。',
    transition: '看完能力升级，我们进入第 3 页核心 KPI，用六项指标和两张图表检验运营基本盘。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 核心 KPI

function buildKpiPage(): Page {
  const p = page(
    'pd-kpi',
    '核心 KPI',
    { type: 'gradient', color: C.bgDeep, color2: '#0B1830', angle: 135 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-kpi');
  const header = addHeader(p, 'pd-kpi', 'CORE METRICS · 核心 KPI', '核心 KPI：六项指标看运营基本盘', '03', 1160);

  // 页眉提示：按 N 键查看指标口径
  const keyIcon = icon({
    id: 'pd-kpi-key-icon',
    name: '键盘提示图标',
    x: 1288,
    y: 126,
    width: 32,
    height: 32,
    icon: 'keyboard',
    color: C.amberSoft,
    strokeWidth: 2,
  });
  const keyHint = t({
    id: 'pd-kpi-key-hint',
    name: '按键提示',
    x: 1330,
    y: 124,
    width: 480,
    height: 36,
    text: '按 N 键查看指标口径 · 点击空白收起',
    style: {
      fontSize: 20,
      fontWeight: 600,
      color: C.amberSoft,
      align: 'right',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  add(p, keyIcon, keyHint);

  // 六组指标卡：2 列 × 3 行
  const metrics = [
    { label: '日活跃用户 DAU', value: '42.6 万', to: 42.6, decimals: 1, prefix: '', suffix: ' 万', delta: '环比 +8.4%', color: C.cyan, iconName: 'user', bar: 86 },
    { label: '月活跃用户 MAU', value: '128 万', to: 128, decimals: 0, prefix: '', suffix: ' 万', delta: '环比 +6.2%', color: C.purpleSoft, iconName: 'users', bar: 92 },
    { label: '付费率', value: '8.9%', to: 8.9, decimals: 1, prefix: '', suffix: '%', delta: '+1.2 pt', color: C.green, iconName: 'heart', bar: 74 },
    { label: 'ARPU', value: '¥46.8', to: 46.8, decimals: 1, prefix: '¥', suffix: '', delta: '环比 +4.5%', color: C.amber, iconName: 'briefcase', bar: 68 },
    { label: '净推荐值 NPS', value: '62 分', to: 62, decimals: 0, prefix: '', suffix: ' 分', delta: '+9 分', color: C.cyan, iconName: 'thumbsUp', bar: 81 },
    { label: '次月留存', value: '68%', to: 68, decimals: 0, prefix: '', suffix: '%', delta: '+3.1 pt', color: C.green, iconName: 'refresh', bar: 76 },
  ] as const;

  const metricCards: GroupNode[] = metrics.map((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 110 + col * 516;
    const y = 204 + row * 230;
    const card = group(
      [
        cardBg(`pd-kpi-card-${index + 1}-bg`, '指标卡底板', 0, 0, 494, 212, { accent: C.line, radius: 22 }),
        shape('rect', {
          id: `pd-kpi-card-${index + 1}-accent`,
          name: '指标强调短线',
          x: 24,
          y: 18,
          width: 36,
          height: 4,
          radius: 2,
          fill: { type: 'solid', color: item.color },
        }),
        t({
          id: `pd-kpi-card-${index + 1}-label`,
          name: '指标名称',
          x: 24,
          y: 28,
          width: 340,
          height: 34,
          text: item.label,
          style: { fontSize: 22, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
        icon({
          id: `pd-kpi-card-${index + 1}-icon`,
          name: '指标图标',
          x: 434,
          y: 22,
          width: 36,
          height: 36,
          icon: item.iconName,
          color: item.color,
          strokeWidth: 2,
        }),
        t({
          id: `pd-kpi-card-${index + 1}-value`,
          name: '指标数字',
          x: 22,
          y: 58,
          width: 316,
          height: 82,
          text: item.value,
          counter: { from: 0, to: item.to, decimals: item.decimals, separator: false, prefix: item.prefix, suffix: item.suffix },
          style: {
            fontFamily: MONO,
            fontSize: 58,
            fontWeight: 700,
            color: item.color,
            valign: 'middle',
            lineHeight: 1.15,
            wrap: false,
          },
        }),
        t({
          id: `pd-kpi-card-${index + 1}-delta`,
          name: '环比变化',
          x: 344,
          y: 90,
          width: 126,
          height: 32,
          text: item.delta,
          style: { fontSize: 18, fontWeight: 600, color: C.greenSoft, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
        progress({
          id: `pd-kpi-card-${index + 1}-progress`,
          name: '指标小进度条',
          x: 24,
          y: 166,
          width: 446,
          height: 18,
          value: item.bar,
          orientation: 'horizontal',
          trackColor: C.track,
          fillColor: item.color,
          fillColor2: item.color,
          radius: 9,
          showLabel: true,
          labelColor: C.textSoft,
          fontSize: 16,
          labelPosition: 'right',
        }),
      ],
      { id: `pd-kpi-card-${index + 1}`, name: `核心指标 · ${item.label}`, x, y, width: 494, height: 212 },
    );
    return card;
  });

  // 右侧图表：近 12 周 DAU 折线图 + 拉新渠道横向条形图
  const dauChart = chart({
    id: 'pd-kpi-dau-chart',
    name: '近 12 周 DAU 折线图',
    x: 1140,
    y: 204,
    width: 670,
    height: 336,
    chartType: 'line',
    title: '近 12 周 DAU（万）',
    categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
    series: [
      {
        name: 'DAU',
        values: [28.4, 29.6, 30.8, 31.5, 33.2, 34.8, 35.6, 37.1, 38.4, 39.8, 41.2, 42.6],
        color: C.cyan,
      },
    ],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 20,
      yMax: 50,
      valueSuffix: ' 万',
      fontSize: 15,
      titleSize: 23,
      smooth: true,
      padding: 22,
      radius: 22,
    },
  });
  const channelChart = chart({
    id: 'pd-kpi-channel-chart',
    name: '拉新渠道横向条形图',
    x: 1140,
    y: 558,
    width: 670,
    height: 332,
    chartType: 'hbar',
    title: '拉新渠道贡献（新增用户占比 %）',
    categories: ['应用商店', '内容种草', '老带新', '搜索广告', '线下活动'],
    series: [
      {
        name: '新增占比',
        values: [38, 27, 16, 12, 7],
        color: C.purpleSoft,
      },
    ],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 45,
      valueSuffix: '%',
      smooth: false,
      fontSize: 16,
      titleSize: 22,
      padding: 22,
      radius: 22,
    },
  });

  // 隐藏的指标口径说明卡：按 N 键切换，点击空白画布收起
  const defs = [
    { term: 'DAU · 日活跃用户', desc: '当日至少完成一次关键动作的去重用户数（示例口径）。' },
    { term: 'MAU · 月活跃用户', desc: '自然月内至少活跃一次的去重用户数。' },
    { term: '付费率', desc: '当月有效付费用户数 ÷ 月活跃用户数。' },
    { term: 'ARPU', desc: '当月订阅与增值收入 ÷ 月活跃用户数。' },
    { term: 'NPS · 净推荐值', desc: '推荐者占比减去贬损者占比，范围 −100 至 +100。' },
    { term: '次月留存', desc: '上月新增用户在次月仍保持活跃的比例。' },
  ] as const;
  const defChildren: SceneNode[] = [
    shape('rect', {
      id: 'pd-kpi-def-backdrop',
      name: '口径卡遮罩',
      x: 0,
      y: 0,
      width: 1920,
      height: 1080,
      fill: { type: 'solid', color: '#020817', opacity: 0.7 },
    }),
    cardBg('pd-kpi-def-panel', '口径卡底板', 380, 250, 1160, 520, { accent: C.cyan, radius: 28, glowColor: C.cyan }),
    shape('rect', {
      id: 'pd-kpi-def-accent',
      name: '口径卡强调条',
      x: 420,
      y: 286,
      width: 56,
      height: 5,
      radius: 2.5,
      fill: { type: 'solid', color: C.cyan },
    }),
    t({
      id: 'pd-kpi-def-title',
      name: '口径卡标题',
      x: 420,
      y: 300,
      width: 720,
      height: 48,
      text: '指标口径说明',
      style: { fontSize: 34, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'pd-kpi-def-hint',
      name: '口径卡收起提示',
      x: 1120,
      y: 306,
      width: 380,
      height: 36,
      text: '按 N 键或点击空白处收起',
      style: { fontSize: 19, fontWeight: 600, color: C.amberSoft, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  ];
  defs.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = col === 0 ? 420 : 970;
    const y = 370 + row * 114;
    defChildren.push(
      t({
        id: `pd-kpi-def-term-${index + 1}`,
        name: `口径术语 · ${item.term}`,
        x,
        y,
        width: 500,
        height: 32,
        text: item.term,
        style: { fontSize: 24, fontWeight: 700, color: C.cyan, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `pd-kpi-def-desc-${index + 1}`,
        name: '口径解释',
        x,
        y: y + 36,
        width: 500,
        height: 64,
        text: item.desc,
        style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.55, wrap: true },
      }),
    );
  });
  const defCard = group(defChildren, { id: 'pd-kpi-def', name: '指标口径说明卡（初始隐藏）', x: 0, y: 0, width: 1920, height: 1080, visible: false });
  add(p, ...metricCards.slice(0, 6), dauChart, channelChart);
  const footer = addFooterNav(p, 'pd-kpi', { prevId: 'pd-whats-new', nextId: 'pd-growth', nextHint: '下一节 · 增长分析' });

  // 左下角指标提示音按钮与隐藏提示
  const soundBtn = btn({
    id: 'pd-kpi-sound',
    name: '指标提示音按钮',
    x: 110,
    y: 886,
    width: 236,
    height: 52,
    label: '指标提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.cyanSoft,
      fontSize: 20,
      fontWeight: 600,
      radius: 26,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  const kpiTip = t({
    id: 'pd-kpi-tip',
    name: '指标页操作提示（初始隐藏）',
    x: 362,
    y: 896,
    width: 760,
    height: 34,
    visible: false,
    text: '按 N 键切换指标口径卡 · 双击「指标提示音」播放提示音 · 按 F 键全屏',
    style: { fontSize: 17, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  addHoverTip(soundBtn, 'pd-kpi-tip');
  add(p, soundBtn, kpiTip, defCard);

  // 页面级交互：N 键切换口径说明，F 键全屏，进入时显示提示，点击空白处收起
  interact(p, 'keyDown', [act.toggle('pd-kpi-def', 'pop')], { key: 'n' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.wait(500), act.show('pd-kpi-tip', 'fade')]);
  interact(p, 'backgroundClick', [act.hide('pd-kpi-def', 'fade'), act.hide('pd-kpi-tip', 'fade')]);

  // 入场节奏：页眉 → 六张指标卡错峰入场（数字滚动 + 进度填充）→ 两张图表 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(keyIcon, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(keyHint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  metricCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 160 : 120, duration: 560 });
    animate(card.children[4] as TextNode, 'counterUp', { startMode: 'withPrev', delay: 80, duration: 1200 });
    animate(card.children[6] as SceneNode, 'barFill', { startMode: 'withPrev', delay: 0, duration: 1100 });
  });
  animate(dauChart, 'chartReveal', { startMode: 'withPrev', delay: 100, duration: 1100 });
  animate(channelChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 500 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 3,
    script:
      '本页用六张指标卡概览 Pulse 3.0 的运营健康度：DAU 42.6 万、MAU 128 万、付费率 8.9%、ARPU ¥46.8、NPS 62、次月留存 68%，右侧补充近 12 周 DAU 走势与拉新渠道结构。讲解时先指出 DAU 连续 12 周上升，再说明应用商店与内容种草合计贡献 65% 的新增。按 N 键可打开或收起指标口径卡，点击空白画布也会收起，方便现场回应口径疑问；按 F 键可进入全屏，点击左下角「指标提示音」播放提示音，双击可播放双音铃声并显示底部提示。以上数据均为虚构示例数据，仅用于演示。',
    goal: '用六项核心指标和两张图表讲清运营基本盘，并能随时调出口径说明回应疑问。',
    points: [
      '六项指标：DAU 42.6 万（环比 +8.4%）、MAU 128 万、付费率 8.9%、ARPU ¥46.8、NPS 62 分、次月留存 68%。',
      '近 12 周 DAU 折线从 28.4 万稳步升至 42.6 万，趋势连续向上。',
      '拉新渠道中应用商店 38%、内容种草 27%，两者合计贡献 65% 的新增。',
      '按 N 键打开指标口径卡，逐条解释 DAU、MAU、付费率、ARPU、NPS 与次月留存的算法。',
    ],
    question: 'DAU 连续 12 周上升，但付费率只提升了 1.2 个百分点，这说明什么？',
    answer: '说明活跃增长快于付费转化，下一阶段要把激活与付费引导前置，例如在新版工作流中嵌入升级提示与试用权益。',
    operation:
      '按 N 键或点击口径卡之外的空白处切换口径说明；点击「指标提示音」播放提示音，双击播放双音铃声；悬停按钮显示底部提示；按 F 键全屏。',
    transition: '指标是结果，增长从何而来？下面进入第 4 页增长分析，找一找 4 月改版的拐点。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 增长分析

function buildGrowthPage(): Page {
  const p = page(
    'pd-growth',
    '增长分析',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1930', angle: 142 },
    { type: 'slideUp', duration: 540, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-growth');
  const header = addHeader(p, 'pd-growth', 'GROWTH ANALYTICS · 增长分析', '增长分析：4 月改版成为全年增长拐点', '04', 1320);

  // 月度新增用户面积图
  const areaChart = chart({
    id: 'pd-growth-area',
    name: '月度新增用户面积图',
    x: 110,
    y: 204,
    width: 840,
    height: 340,
    chartType: 'area',
    title: '月度新增用户（万人）',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [{ name: '新增用户', values: [6.2, 6.8, 7.4, 9.8, 10.6, 11.4], color: C.cyan }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 14,
      valueSuffix: ' 万',
      fontSize: 17,
      titleSize: 24,
      smooth: true,
      padding: 26,
      radius: 22,
    },
  });

  // 投放花费 vs 新增用户散点图
  const scatterChart = chart({
    id: 'pd-growth-scatter',
    name: '投放花费与新增用户散点图',
    x: 968,
    y: 204,
    width: 842,
    height: 340,
    chartType: 'scatter',
    title: '投放花费（万元） vs 新增用户（万人）',
    categories: ['6', '9', '12', '15', '18', '21', '24', '27'],
    series: [
      {
        name: '月度投放',
        values: [1.8, 2.4, 2.9, 3.6, 4.1, 4.5, 4.7, 4.8],
        color: C.purpleSoft,
      },
    ],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: false,
      yMin: 0,
      yMax: 6,
      smooth: false,
      pointRadius: 9,
      valueSuffix: ' 万',
      fontSize: 16,
      titleSize: 22,
      padding: 24,
      radius: 22,
    },
  });

  // 留存曲线折线图
  const retentionChart = chart({
    id: 'pd-growth-retention',
    name: '新用户留存曲线折线图',
    x: 110,
    y: 562,
    width: 620,
    height: 340,
    chartType: 'line',
    title: '新用户留存曲线（%）',
    categories: ['D1', 'D7', 'D14', 'D30', 'D60', 'D90'],
    series: [
      { name: 'Pulse 3.0', values: [100, 84, 73, 65, 56, 48], color: C.cyan },
      { name: 'Pulse 2.x', values: [100, 76, 63, 54, 45, 37], color: C.purpleSoft },
    ],
    options: {
      ...DARK_CHART,
      showLegend: true,
      showValues: false,
      yMin: 0,
      yMax: 100,
      smooth: true,
      fontSize: 16,
      titleSize: 22,
      padding: 22,
      radius: 22,
      legendPosition: 'top',
    },
  });

  // 分渠道 CAC / LTV / ROI 表格
  const channelTable = table({
    id: 'pd-growth-table',
    name: '分渠道 CAC LTV ROI 表格',
    x: 750,
    y: 562,
    width: 720,
    height: 300,
    columns: ['渠道', 'CAC', 'LTV', 'LTV / CAC', 'ROI'],
    rows: [
      ['应用商店', '¥28', '¥168', '6.0', '3.2'],
      ['内容种草', '¥42', '¥210', '5.0', '2.8'],
      ['老带新', '¥15', '¥135', '9.0', '4.6'],
      ['搜索广告', '¥55', '¥198', '3.6', '1.9'],
    ],
    columnWeights: [1.6, 1, 1, 1.15, 0.9],
    style: {
      headerBg: '#0E2744',
      headerColor: C.cyan,
      rowBg: C.card,
      altRowBg: C.cardAlt,
      borderColor: C.line,
      borderWidth: 1,
      textColor: C.text,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 56,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const tableNote = t({
    id: 'pd-growth-table-note',
    name: '表格备注',
    x: 752,
    y: 874,
    width: 720,
    height: 28,
    text: 'CAC / LTV / ROI 为模拟核算，仅作教学示意。',
    style: { fontSize: 17, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 右下增长解读卡
  const insight = group(
    [
      cardBg('pd-growth-insight-bg', '增长解读卡底板', 0, 0, 320, 340, { accent: C.line, radius: 22 }),
      icon({ id: 'pd-growth-insight-icon', name: '增长解读图标', x: 262, y: 22, width: 34, height: 34, icon: 'chartLine', color: C.amber, strokeWidth: 2 }),
      t({
        id: 'pd-growth-insight-title',
        name: '增长解读标题',
        x: 24,
        y: 20,
        width: 230,
        height: 40,
        text: '增长解读',
        style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-growth-insight-dot-1', name: '解读标记点', x: 24, y: 92, width: 6, height: 42, radius: 3, fill: { type: 'solid', color: C.cyan } }),
      t({
        id: 'pd-growth-insight-1-main',
        name: '解读一 · 主句',
        x: 42,
        y: 82,
        width: 258,
        height: 30,
        text: '4 月改版后新增 +32.4%',
        style: { fontSize: 20, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-growth-insight-1-sub',
        name: '解读一 · 补充',
        x: 42,
        y: 114,
        width: 258,
        height: 28,
        text: '自然流量占比升至 54%',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-growth-insight-dot-2', name: '解读标记点', x: 24, y: 176, width: 6, height: 42, radius: 3, fill: { type: 'solid', color: C.amber } }),
      t({
        id: 'pd-growth-insight-2-main',
        name: '解读二 · 主句',
        x: 42,
        y: 166,
        width: 258,
        height: 30,
        text: '投放效率拐点 18 万元',
        style: { fontSize: 20, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-growth-insight-2-sub',
        name: '解读二 · 补充',
        x: 42,
        y: 198,
        width: 258,
        height: 28,
        text: '超过后边际新增开始递减',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-growth-insight-dot-3', name: '解读标记点', x: 24, y: 260, width: 6, height: 42, radius: 3, fill: { type: 'solid', color: C.green } }),
      t({
        id: 'pd-growth-insight-3-main',
        name: '解读三 · 主句',
        x: 42,
        y: 250,
        width: 258,
        height: 30,
        text: '次月留存稳定在 68%',
        style: { fontSize: 20, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-growth-insight-3-sub',
        name: '解读三 · 补充',
        x: 42,
        y: 282,
        width: 258,
        height: 28,
        text: 'D30 留存同比 +11 pt',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ],
    { id: 'pd-growth-insight', name: '增长解读卡片', x: 1490, y: 562, width: 320, height: 340 },
  );

  // 两个热点：4 月改版拐点 + 散点图投放效率拐点
  const hsArea = hotspot({
    id: 'pd-growth-hs-area',
    name: '热点 · 4 月改版拐点',
    x: 589,
    y: 313,
    width: 48,
    height: 48,
    label: '4 月改版后增长拐点',
    tip: '4 月智能工作流改版上线后，月度新增从 7.4 万提升至 9.8 万，环比增长 32.4%；新版体验带来自然流量与口碑传播双升。',
    color: C.amber,
    labelColor: C.card,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });
  const hsScatter = hotspot({
    id: 'pd-growth-hs-scatter',
    name: '热点 · 投放效率拐点',
    x: 1460,
    y: 314,
    width: 44,
    height: 44,
    label: '效率拐点 · 18 万',
    tip: '投放花费达到 18 万元后，新增用户增速明显放缓；继续加投的边际回报下降，建议把预算转向内容种草与老带新。',
    color: C.purpleSoft,
    labelColor: C.card,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });

  // 右上角工具按钮与隐藏提示：提示音 / 静音
  const soundBtn = toolSoundBtn('pd-growth-sound', '增长提示音按钮', '增长提示音', 1480, 220, true);
  const hushBtn = toolSoundBtn('pd-growth-hush', '增长静音按钮', '静音', 1714, 96, false);
  const growthTip = t({
    id: 'pd-growth-tip',
    name: '增长页操作提示（初始隐藏）',
    x: 110,
    y: 908,
    width: 1120,
    height: 28,
    visible: false,
    text: '提示：双击「增长提示音」播放彩铃 · 点击图中热点查看拐点说明 · 双击右下解读卡播放星光提示音 · 按 F 键全屏',
    style: { fontSize: 16, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-growth-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addDoubleSound(insight, 'pulse-sfx-sparkle');
  interact(p, 'pageEnter', [act.wait(600), act.show('pd-growth-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-growth-tip', 'fade')]);

  add(p, areaChart, scatterChart, retentionChart, channelTable, tableNote, insight, hsArea, hsScatter, soundBtn, hushBtn, growthTip);
  const footer = addFooterNav(p, 'pd-growth', { prevId: 'pd-kpi', nextId: 'pd-structure', nextHint: '下一节 · 用户结构' });

  // 入场节奏：页眉 → 两图并排 → 留存图与表格 → 解读卡 → 热点 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  animate(areaChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1200 });
  animate(scatterChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1200 });
  animate(retentionChart, 'chartReveal', { startMode: 'withPrev', delay: 140, duration: 1100 });
  animate(channelTable, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(insight, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(hsArea, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 460 });
  animate(hsScatter, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 3,
    script:
      '增长分析聚焦两个拐点：4 月改版后月度新增从 7.4 万跃升至 9.8 万，环比增长 32.4%，可点击图中热点查看说明；右侧散点图显示投放花费超过 18 万元后新增增速放缓，提示投放效率拐点。下方留存曲线对比 3.0 与 2.x，D30 留存从 54% 提升至 65%；渠道表格用 CAC、LTV 与 ROI 说明老带新渠道效率更高。所有数据均为虚构示例，讲解时重点带观众读「拐点」与「单位经济模型」。右侧热点与右下解读卡都支持悬停/双击互动，点击右下卡片可播放星光提示音，按 F 键可全屏展示。',
    goal: '通过两个拐点（产品改版与投放效率）和留存、渠道数据，讲清增长质量与单位经济模型。',
    points: [
      '产品拐点：4 月智能工作流改版后，月度新增由 7.4 万升至 9.8 万，环比增长 32.4%。',
      '投放拐点：散点图显示投放花费超过 18 万元后，新增增速放缓，边际回报递减。',
      '留存提升：D30 留存从 2.x 的 54% 提升到 3.0 的 65%，D90 从 37% 提升到 48%。',
      '渠道效率：老带新 LTV / CAC 达 9.0、ROI 4.6，显著优于搜索广告的 3.6 与 1.9。',
    ],
    question: '如果 Q1 只能再增加 10 万元投放预算，你会加投哪个渠道？为什么？',
    answer: '优先老带新与内容种草：老带新 LTV / CAC 最高、ROI 4.6；内容种草 CAC ¥42、ROI 2.8，均优于已过拐点的搜索广告。',
    operation:
      '点击两个热点查看拐点说明；悬停右下解读卡或点击「增长提示音」可显示底部提示；双击解读卡播放星光提示音；点击「静音」停止音效；按 F 键全屏，点击空白处收起提示。',
    transition: '增长之后要看用户是谁、在哪用、满不满意。下面进入第 5 页用户结构。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 用户结构

function buildStructurePage(): Page {
  const p = page(
    'pd-structure',
    '用户结构',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1830', angle: 138 },
    { type: 'slideRight', duration: 540, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-structure');
  const header = addHeader(p, 'pd-structure', 'USER STRUCTURE · 用户结构', '用户结构：移动端主导，满意度全面走高', '05', 1320);

  // 设备分布环形图
  const deviceChart = chart({
    id: 'pd-structure-device',
    name: '设备分布环形图',
    x: 110,
    y: 204,
    width: 520,
    height: 342,
    chartType: 'donut',
    title: '设备分布（万活跃设备）',
    categories: ['iOS', 'Android', '桌面端', 'Web 端'],
    series: [{ name: '活跃设备', values: [43.5, 52.5, 20.5, 11.5], color: C.cyan }],
    options: {
      ...DARK_CHART,
      palette: [C.cyan, C.purpleSoft, C.green, C.amber],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      smooth: false,
      donutInner: 0.62,
      valueSuffix: ' 万',
      fontSize: 16,
      titleSize: 22,
      padding: 20,
      radius: 22,
      legendPosition: 'bottom',
    },
  });

  // 地域分布柱状图
  const regionChart = chart({
    id: 'pd-structure-region',
    name: '地域分布柱状图',
    x: 660,
    y: 204,
    width: 570,
    height: 342,
    chartType: 'bar',
    title: '地域分布（万活跃用户）',
    categories: ['华东', '华北', '华南', '西南', '华中', '西北', '海外'],
    series: [{ name: '活跃用户', values: [38.4, 24.6, 22.8, 14.2, 12.0, 8.6, 7.4], color: C.purpleSoft }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 45,
      smooth: false,
      valueSuffix: ' 万',
      fontSize: 14,
      titleSize: 22,
      padding: 22,
      barRadius: 8,
      radius: 22,
    },
  });

  // 满意度雷达图
  const radarChart = chart({
    id: 'pd-structure-radar',
    name: '用户满意度雷达图',
    x: 1260,
    y: 204,
    width: 550,
    height: 342,
    chartType: 'radar',
    title: '用户满意度雷达（5 分制）',
    categories: ['性能', '协作', '分析', '移动端', '支持'],
    series: [{ name: 'Pulse 3.0', values: [4.8, 4.7, 4.6, 4.5, 4.6], color: C.green }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 5,
      smooth: false,
      radarShape: 'polygon',
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 16,
      titleSize: 22,
      padding: 20,
      radius: 22,
    },
  });

  // 模块使用时长横向条形图
  const moduleChart = chart({
    id: 'pd-structure-module',
    name: '模块使用时长横向条形图',
    x: 110,
    y: 562,
    width: 1040,
    height: 342,
    chartType: 'hbar',
    title: '模块使用时长（人均分钟 / 日）',
    categories: ['智能工作流', '实时协作', '数据分析', '仪表盘', '消息通知', '移动端'],
    series: [{ name: '使用时长', values: [48, 36, 29, 22, 18, 15], color: C.cyan }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 55,
      smooth: false,
      valueSuffix: ' 分',
      fontSize: 16,
      titleSize: 22,
      padding: 24,
      barRadius: 8,
      radius: 22,
    },
  });

  // 右下结构解读卡（兼作热点图例说明）
  const insight = group(
    [
      cardBg('pd-structure-insight-bg', '结构解读卡底板', 0, 0, 640, 342, { accent: C.line, radius: 22 }),
      shape('rect', { id: 'pd-structure-insight-accent', name: '解读强调条', x: 24, y: 22, width: 6, height: 36, radius: 3, fill: { type: 'solid', color: C.cyan } }),
      t({
        id: 'pd-structure-insight-title',
        name: '结构解读标题',
        x: 44,
        y: 18,
        width: 380,
        height: 42,
        text: '结构解读 · 图例说明',
        style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-structure-insight-tag',
        name: '示例数据标签',
        x: 440,
        y: 26,
        width: 172,
        height: 28,
        text: '示例数据',
        style: { align: 'right', fontSize: 18, fontWeight: 600, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-structure-insight-bar-1', name: '解读色条', x: 26, y: 96, width: 6, height: 52, radius: 3, fill: { type: 'solid', color: C.purpleSoft } }),
      t({
        id: 'pd-structure-insight-1-main',
        name: '解读一 · 主句',
        x: 48,
        y: 86,
        width: 560,
        height: 34,
        text: 'Android 占比 41%，移动端合计 75%',
        style: { fontSize: 22, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-structure-insight-1-sub',
        name: '解读一 · 补充',
        x: 48,
        y: 124,
        width: 560,
        height: 28,
        text: 'iOS 34% · 桌面端 16% · Web 端 9%',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-structure-insight-bar-2', name: '解读色条', x: 26, y: 176, width: 6, height: 52, radius: 3, fill: { type: 'solid', color: C.cyan } }),
      t({
        id: 'pd-structure-insight-2-main',
        name: '解读二 · 主句',
        x: 48,
        y: 166,
        width: 560,
        height: 34,
        text: '华东领跑，海外增速最快',
        style: { fontSize: 22, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-structure-insight-2-sub',
        name: '解读二 · 补充',
        x: 48,
        y: 204,
        width: 560,
        height: 28,
        text: '华东 38.4 万 · 海外同比 +52%',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { id: 'pd-structure-insight-bar-3', name: '解读色条', x: 26, y: 256, width: 6, height: 52, radius: 3, fill: { type: 'solid', color: C.green } }),
      t({
        id: 'pd-structure-insight-3-main',
        name: '解读三 · 主句',
        x: 48,
        y: 246,
        width: 560,
        height: 34,
        text: '智能工作流日均使用 48 分钟',
        style: { fontSize: 22, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-structure-insight-3-sub',
        name: '解读三 · 补充',
        x: 48,
        y: 284,
        width: 560,
        height: 28,
        text: '较旧版提升 22%，协作模块次之',
        style: { fontSize: 17, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ],
    { id: 'pd-structure-insight', name: '结构解读卡片', x: 1170, y: 562, width: 640, height: 342 },
  );

  // 两个热点：设备分布与地域分布
  const hsDevice = hotspot({
    id: 'pd-structure-hs-device',
    name: '热点 · Android 设备占比',
    x: 558,
    y: 278,
    width: 44,
    height: 44,
    label: 'Android 41%',
    tip: 'Android 活跃设备 52.5 万，占全部活跃设备的 41%；iOS 43.5 万占 34%，移动端合计占比达到 75%。',
    color: C.purpleSoft,
    labelColor: C.card,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const hsRegion = hotspot({
    id: 'pd-structure-hs-region',
    name: '热点 · 华东地域占比',
    x: 1156,
    y: 270,
    width: 44,
    height: 44,
    label: '华东 30%',
    tip: '华东活跃用户 38.4 万，占全部活跃用户的 30%，是 Pulse 3.0 的基本盘；海外 7.4 万，同比增长 52%，增速最快。',
    color: C.cyan,
    labelColor: C.card,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 310,
  });

  // 右上角工具按钮与隐藏提示：提示音 / 静音
  const soundBtn = toolSoundBtn('pd-structure-sound', '结构提示音按钮', '结构提示音', 1480, 220, true);
  const hushBtn = toolSoundBtn('pd-structure-hush', '结构静音按钮', '静音', 1714, 96, false);
  const structureTip = t({
    id: 'pd-structure-tip',
    name: '结构页操作提示（初始隐藏）',
    x: 110,
    y: 908,
    width: 1080,
    height: 28,
    visible: false,
    text: '提示：双击「结构提示音」播放彩铃 · 点击热点查看结构解读 · 双击右下解读卡播放星光提示音 · 按 F 键全屏',
    style: { fontSize: 16, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-structure-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addDoubleSound(insight, 'pulse-sfx-sparkle');
  interact(p, 'pageEnter', [act.wait(600), act.show('pd-structure-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-structure-tip', 'fade')]);

  add(p, deviceChart, regionChart, radarChart, moduleChart, insight, hsDevice, hsRegion, soundBtn, hushBtn, structureTip);
  const footer = addFooterNav(p, 'pd-structure', { prevId: 'pd-growth', nextId: 'pd-release', nextHint: '下一节 · 发布与稳定' });

  // 入场节奏：页眉 → 三张上排图表 → 下排模块与解读 → 热点 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  animate(deviceChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1100 });
  animate(regionChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(radarChart, 'chartReveal', { startMode: 'withPrev', delay: 150, duration: 1100 });
  animate(moduleChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(insight, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(hsDevice, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 460 });
  animate(hsRegion, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 3,
    script:
      '用户结构从设备、地域、模块时长与满意度四个视角展开：移动端合计占比 75%，Android 以 41% 居首；华东贡献 38.4 万活跃用户，海外增速最快。右侧雷达图展示五项满意度均在 4.5 分以上，其中性能 4.8 分领先。点击图表上的热点可查看口径说明，右下卡片同步给出图例解读。页面右上角可播放「结构提示音」，双击右下解读卡也会播放星光提示音，按 F 键可全屏；示例数据为教学示意，可按实际业务替换。',
    goal: '用设备、地域、模块时长与满意度四个视角描绘用户结构，并解释结构性机会。',
    points: [
      '设备结构：Android 占 41%、iOS 占 34%，移动端合计 75%，是产品体验的主战场。',
      '地域结构：华东 38.4 万领跑，华东与华北合计约 63 万；海外 7.4 万但同比增速达 52%。',
      '模块时长：智能工作流人均每日 48 分钟居首，实时协作 36 分钟次之，较旧版提升 22%。',
      '满意度：性能 4.8、协作 4.7、分析 4.6、移动端 4.5、支持 4.6，五项均在 4.5 以上。',
    ],
    question: '移动端占比已达 75%，桌面端仍有 16%，下阶段移动端最该优先补哪块能力？',
    answer: '优先补齐智能工作流与离线草稿同步：工作流是使用时长最高的模块，移动端补齐后可直接承接碎片场景；同时通知分级订阅可降低打扰。',
    operation:
      '点击设备与地域热点查看口径；点击「结构提示音」播放提示音，双击播放双音铃声；双击右下解读卡播放星光提示音；点击「静音」停止音效；按 F 键全屏，点击空白处收起提示。',
    transition: '了解用户结构后，我们进入第 6 页版本发布与稳定性，看看 Pulse 3.0 如何平稳落地。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 版本发布与稳定性

function buildReleasePage(): Page {
  const p = page(
    'pd-release',
    '版本发布与稳定性',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1A32', angle: 136 },
    { type: 'cube', duration: 680, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-release');
  const header = addHeader(p, 'pd-release', 'RELEASE & STABILITY · 发布与稳定', '版本发布与稳定性：四阶段灰度平稳落地', '06', 1320);

  // 四阶段灰度放量步骤条：clickable 写入变量 pd_rollout_stage
  const rolloutSteps = [
    { id: 'pd-release-step-1', title: '10% · 内部灰度', desc: '内部员工与种子客户先行验证', icon: 'shield' },
    { id: 'pd-release-step-2', title: '50% · 定向放量', desc: '核心付费客户与两个区域开放', icon: 'users' },
    { id: 'pd-release-step-3', title: '100% · 全量开放', desc: '全部用户可升级至 Pulse 3.0', icon: 'globe' },
    { id: 'pd-release-step-4', title: '全量 · 稳定运行', desc: '连续观测 14 天，可用性 99.98%', icon: 'check' },
  ];
  const rollout = stepper({
    id: 'pd-release-stepper',
    name: '四阶段灰度放量步骤条',
    x: 110,
    y: 204,
    width: 1700,
    height: 212,
    orientation: 'horizontal',
    activeIndex: 3,
    clickable: true,
    variableName: 'pd_rollout_stage',
    steps: rolloutSteps,
    style: {
      accent: C.cyan,
      doneColor: C.green,
      lineColor: C.line,
      titleColor: C.text,
      descColor: C.textSoft,
      cardBg: '#0D2340',
      borderColor: C.cyan,
      titleSize: 22,
      descSize: 15,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 三张稳定性指标卡
  const stats = [
    { id: 'pd-release-stat-1', label: '服务可用性（30 天）', value: '99.98%', to: 99.98, decimals: 2, suffix: '%', color: C.green, note: 'SLO 目标 99.95%', iconName: 'shield' },
    { id: 'pd-release-stat-2', label: 'P95 接口响应', value: '128 ms', to: 128, decimals: 0, suffix: ' ms', color: C.cyan, note: '目标 ≤ 150 ms', iconName: 'zap' },
    { id: 'pd-release-stat-3', label: '累计升级用户', value: '128 万', to: 128, decimals: 0, suffix: ' 万', color: C.purpleSoft, note: '覆盖 100% 月活用户', iconName: 'users' },
  ] as const;
  const statCards: GroupNode[] = stats.map((item, index) => {
    const x = 110 + index * 320;
    return group(
      [
        cardBg(`${item.id}-bg`, '稳定性指标卡底板', 0, 0, 300, 188, { accent: C.line, radius: 20 }),
        t({
          id: `${item.id}-label`,
          name: '稳定性指标名称',
          x: 22,
          y: 18,
          width: 250,
          height: 32,
          text: item.label,
          style: { fontSize: 20, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
        icon({ id: `${item.id}-icon`, name: '稳定性图标', x: 256, y: 18, width: 28, height: 28, icon: item.iconName, color: item.color, strokeWidth: 2 }),
        t({
          id: `${item.id}-value`,
          name: '稳定性指标数字',
          x: 20,
          y: 54,
          width: 264,
          height: 68,
          text: item.value,
          counter: { from: 0, to: item.to, decimals: item.decimals, separator: false, prefix: '', suffix: item.suffix },
          style: {
            fontFamily: MONO,
            fontSize: 50,
            fontWeight: 700,
            color: item.color,
            valign: 'middle',
            lineHeight: 1.15,
            wrap: false,
          },
        }),
        t({
          id: `${item.id}-note`,
          name: '稳定性指标说明',
          x: 22,
          y: 136,
          width: 256,
          height: 28,
          text: item.note,
          style: { fontSize: 17, fontWeight: 500, color: C.greenSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
      ],
      { id: item.id, name: `稳定性指标 · ${item.label}`, x, y: 436, width: 300, height: 188 },
    );
  });

  // 发布完成度卡片
  const progressCard = group(
    [
      cardBg('pd-release-progress-bg', '发布完成度卡底板', 0, 0, 940, 244, { accent: C.line, radius: 22 }),
      t({
        id: 'pd-release-progress-title',
        name: '发布完成度标题',
        x: 28,
        y: 22,
        width: 420,
        height: 38,
        text: '发布完成度',
        style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-progress-sub',
        name: '发布完成度说明',
        x: 28,
        y: 64,
        width: 400,
        height: 30,
        text: '四个灰度阶段全部完成，进入稳定观察期。',
        style: { fontSize: 18, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      t({
        id: 'pd-release-progress-value',
        name: '发布完成度数字',
        x: 26,
        y: 104,
        width: 300,
        height: 92,
        text: '100%',
        counter: { from: 0, to: 100, decimals: 0, separator: false, prefix: '', suffix: '%' },
        style: {
          fontFamily: MONO,
          fontSize: 70,
          fontWeight: 700,
          color: C.green,
          valign: 'middle',
          lineHeight: 1.1,
          wrap: false,
        },
      }),
      t({
        id: 'pd-release-progress-label',
        name: '整体进度标签',
        x: 336,
        y: 104,
        width: 240,
        height: 30,
        text: '整体进度',
        style: { fontSize: 19, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      progress({
        id: 'pd-release-progress-bar',
        name: '发布完成度进度条',
        x: 336,
        y: 142,
        width: 560,
        height: 24,
        value: 100,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.green,
        fillColor2: C.cyan,
        radius: 12,
        showLabel: true,
        labelColor: C.text,
        fontSize: 20,
        labelPosition: 'right',
      }),
      t({
        id: 'pd-release-progress-foot',
        name: '发布完成度脚注',
        x: 336,
        y: 188,
        width: 560,
        height: 30,
        text: '灰度 4 阶段 · 回滚预案 3 套 · 稳定性观测 14 天',
        style: { fontSize: 17, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ],
    { id: 'pd-release-progress', name: '发布完成度卡片', x: 110, y: 644, width: 940, height: 244 },
  );

  // 右侧动态阶段说明卡：随变量 pd_rollout_stage 变化
  const stageTitleTemplate =
    "{{if(pd_rollout_stage == '0', '阶段一 · 10% 内部灰度', if(pd_rollout_stage == '1', '阶段二 · 50% 定向放量', if(pd_rollout_stage == '2', '阶段三 · 100% 全量开放', '阶段四 · 全量稳定观察')))}}";
  const stageBodyTemplate =
    "{{if(pd_rollout_stage == '0', '范围：内部员工与 20 家种子客户。目标：验证核心链路与崩溃率，崩溃率需低于 0.1%，确认无误后进入定向放量。', if(pd_rollout_stage == '1', '范围：核心付费客户与 2 个区域。目标：压测实时协作并发，P95 响应稳定在 150 ms 内，收集一线反馈并快速修复。', if(pd_rollout_stage == '2', '范围：全部用户开放升级。目标：观察 24 小时关键指标，错误率低于 0.05%，确认客服与文档准备就绪。', '范围：全量用户稳定运行 14 天。结果：可用性 99.98%，P0 故障 0 起，完成发布并沉淀复盘。')))}}";
  const stageDetail = group(
    [
      cardBg('pd-release-detail-bg', '阶段说明卡底板', 0, 0, 740, 452, { accent: C.cyan, radius: 22, glowColor: C.cyan }),
      icon({
        id: 'pd-release-detail-icon',
        name: '阶段说明图标',
        x: 28,
        y: 24,
        width: 52,
        height: 52,
        icon: 'layers',
        color: C.cyan,
        strokeWidth: 2,
        background: { type: 'solid', color: C.cyan, opacity: 0.14 },
        radius: 14,
      }),
      t({
        id: 'pd-release-detail-title',
        name: '当前阶段标题（动态）',
        x: 96,
        y: 22,
        width: 610,
        height: 50,
        text: stageTitleTemplate,
        style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-detail-hint',
        name: '阶段切换提示',
        x: 28,
        y: 86,
        width: 684,
        height: 30,
        text: '点击上方步骤卡片切换阶段说明 · 当前阶段索引：{{pd_rollout_stage|3}}',
        style: { fontSize: 18, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
      shape('rect', { id: 'pd-release-detail-rule', name: '阶段说明分隔线', x: 28, y: 128, width: 684, height: 1.5, fill: { type: 'solid', color: C.line, opacity: 0.9 } }),
      t({
        id: 'pd-release-detail-body',
        name: '当前阶段说明（动态）',
        x: 28,
        y: 144,
        width: 684,
        height: 150,
        text: stageBodyTemplate,
        style: { fontSize: 22, fontWeight: 400, color: C.textSoft, lineHeight: 1.75, wrap: true },
      }),
      t({
        id: 'pd-release-detail-observe-label',
        name: '关键观测标题',
        x: 28,
        y: 310,
        width: 260,
        height: 28,
        text: '关键观测阈值',
        style: { fontSize: 19, fontWeight: 700, color: C.cyan, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-detail-chip-1',
        name: '观测阈值 · 崩溃率',
        x: 28,
        y: 352,
        width: 220,
        height: 52,
        text: '崩溃率 < 0.1%',
        padding: 6,
        background: { type: 'solid', color: '#102A4C' },
        radius: 14,
        style: { align: 'center', fontSize: 19, fontWeight: 600, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-detail-chip-2',
        name: '观测阈值 · P95',
        x: 258,
        y: 352,
        width: 220,
        height: 52,
        text: 'P95 < 150 ms',
        padding: 6,
        background: { type: 'solid', color: '#102A4C' },
        radius: 14,
        style: { align: 'center', fontSize: 19, fontWeight: 600, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-detail-chip-3',
        name: '观测阈值 · 错误率',
        x: 488,
        y: 352,
        width: 220,
        height: 52,
        text: '错误率 < 0.05%',
        padding: 6,
        background: { type: 'solid', color: '#102A4C' },
        radius: 14,
        style: { align: 'center', fontSize: 19, fontWeight: 600, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-release-detail-foot',
        name: '阶段说明脚注',
        x: 28,
        y: 414,
        width: 684,
        height: 26,
        text: '示例数据 · 灰度节奏可按团队实际情况调整',
        style: { fontSize: 16, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ],
    { id: 'pd-release-detail', name: '当前阶段说明卡', x: 1070, y: 436, width: 740, height: 452 },
  );

  // 右上角工具按钮与隐藏提示：提示音 / 静音
  const soundBtn = toolSoundBtn('pd-release-sound', '阶段提示音按钮', '阶段提示音', 1480, 220, true);
  const hushBtn = toolSoundBtn('pd-release-hush', '发布静音按钮', '静音', 1714, 96, false);
  const releaseTip = t({
    id: 'pd-release-tip',
    name: '发布页操作提示（初始隐藏）',
    x: 110,
    y: 900,
    width: 940,
    height: 30,
    visible: false,
    text: '提示：点击步骤卡片切换阶段说明 · 双击「阶段提示音」播放彩铃 · 双击右侧说明卡播放星光提示音 · 按 F 键全屏',
    style: { fontSize: 16, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-release-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addDoubleSound(stageDetail, 'pulse-sfx-sparkle');
  interact(p, 'pageEnter', [act.wait(600), act.show('pd-release-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-release-tip', 'fade')]);

  add(p, rollout, ...statCards, progressCard, stageDetail, soundBtn, hushBtn, releaseTip);
  const footer = addFooterNav(p, 'pd-release', { prevId: 'pd-structure', nextId: 'pd-voice', nextHint: '下一节 · 用户之声' });

  // 入场节奏：页眉 → 步骤条 → 三张指标卡与数字滚动 → 发布完成度卡片 → 阶段说明 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  animate(rollout, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 620 });
  animate(statCards[0], 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(statCards[0].children[3] as TextNode, 'counterUp', { startMode: 'withPrev', delay: 60, duration: 1400 });
  animate(statCards[1], 'riseIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(statCards[1].children[3] as TextNode, 'counterUp', { startMode: 'withPrev', delay: 60, duration: 1400 });
  animate(statCards[2], 'riseIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(statCards[2].children[3] as TextNode, 'counterUp', { startMode: 'withPrev', delay: 60, duration: 1400 });
  animate(progressCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(progressCard.children[3] as TextNode, 'counterUp', { startMode: 'withPrev', delay: 60, duration: 1200 });
  animate(progressCard.children[5] as SceneNode, 'barFill', { startMode: 'withPrev', delay: 80, duration: 1200 });
  animate(stageDetail, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 600 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 3,
    script:
      '本页说明 Pulse 3.0 的四阶段灰度：10% 内部灰度、50% 定向放量、100% 全量开放、全量稳定观察。点击上方步骤卡片即可切换当前阶段，变量 pd_rollout_stage 会同步更新，右侧说明随之变化。稳定性指标显示可用性 99.98%、P95 响应 128 ms、累计升级 128 万用户，发布完成度 100%。讲解时强调回滚预案与观测窗口：崩溃率 < 0.1%、P95 < 150 ms、错误率 < 0.05%。右上角可播放「阶段提示音」或静音，双击右侧说明卡播放星光提示音，按 F 键可全屏；数据为虚构示例。',
    goal: '说明四阶段灰度节奏、关键观测阈值与稳定性指标，建立对发布质量的信心。',
    points: [
      '灰度四阶段：10% 内部灰度 → 50% 定向放量 → 100% 全量开放 → 全量稳定观察 14 天。',
      '观测阈值：崩溃率 < 0.1%、P95 < 150 ms、错误率 < 0.05%，回滚预案 3 套。',
      '稳定性指标：可用性 99.98%（SLO 99.95%）、P95 响应 128 ms、累计升级 128 万用户。',
      '交互说明：点击步骤条可切换阶段并写入 pd_rollout_stage，右侧阶段标题与说明由动态文本实时更新。',
    ],
    question: '为什么灰度要先做 10% 内部灰度，而不是直接放量到 50%？',
    answer: '内部灰度成本最低、反馈最快，先用种子客户验证核心链路与崩溃率，确认低于阈值后再放量，可把影响面控制在最小范围。',
    operation:
      '点击步骤卡片切换阶段；点击「阶段提示音」播放提示音，双击播放双音铃声；双击右侧说明卡播放星光提示音；点击「静音」停止音效；按 F 键全屏，点击空白处收起提示。',
    transition: '稳定发布之后，更要听用户怎么说。下面进入第 7 页用户之声。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 用户之声

function buildVoicePage(): Page {
  const p = page(
    'pd-voice',
    '用户之声',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1931', angle: 140 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-voice');
  const header = addHeader(p, 'pd-voice', 'VOICE OF USER · 用户之声', '用户之声：Top5 主题与三条改进闭环', '07', 1320);

  // 左侧：反馈主题 Top5 横向条形图
  const topicsChart = chart({
    id: 'pd-voice-topics',
    name: '反馈主题 Top5 横向条形图',
    x: 110,
    y: 204,
    width: 800,
    height: 350,
    chartType: 'hbar',
    title: '反馈主题 Top5（提及量 · 条）',
    categories: ['工作流卡顿', '协作延迟', '数据导出', '移动端适配', '通知过多'],
    series: [{ name: '提及量', values: [186, 152, 118, 96, 74], color: C.cyan }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 220,
      smooth: false,
      valueSuffix: ' 条',
      fontSize: 16,
      titleSize: 22,
      padding: 24,
      barRadius: 8,
      radius: 22,
    },
  });

  // 右上：两张用户原声翻转卡片
  const voiceFlip1 = flip({
    id: 'pd-voice-flip-1',
    name: '翻转卡片 · 用户原声 01',
    x: 940,
    y: 204,
    width: 420,
    height: 264,
    radius: 22,
    titleSize: 26,
    bodySize: 19,
    hint: '点击翻面看回应',
    front: {
      title: '用户原声 · 效率团队',
      body: '“升级到 Pulse 3.0 后，\n周报整理从 2 小时\n缩短到 25 分钟。”',
      background: '#0D2240',
      color: C.text,
      accent: C.cyan,
    },
    back: {
      title: '我们的回应',
      body: '智能工作流支持批量处理，\n常用模板一键复用，\n操作步骤平均减少 40%。',
      background: '#0A2F3D',
      color: C.text,
      accent: C.green,
    },
    shadow: cardShadow,
  });
  const voiceFlip2 = flip({
    id: 'pd-voice-flip-2',
    name: '翻转卡片 · 用户原声 02',
    x: 1390,
    y: 204,
    width: 420,
    height: 264,
    radius: 22,
    titleSize: 26,
    bodySize: 19,
    hint: '点击翻面看回应',
    front: {
      title: '用户原声 · 远程协作',
      body: '“跨时区评审不用再截图，\n评论直接挂在数据块上，\n当天就能对齐结论。”',
      background: '#1A1A45',
      color: C.text,
      accent: C.purpleSoft,
    },
    back: {
      title: '我们的回应',
      body: '实时协作支持光标同步与\n变更回溯，评论关联数据块，\n评审周期平均缩短 35%。',
      background: '#122D57',
      color: C.text,
      accent: C.cyan,
    },
    shadow: cardShadow,
  });

  // 右下：好评 / 吐槽 / 建议 标签页
  const voiceTabs = tabs({
    id: 'pd-voice-tabs',
    name: '用户反馈标签页',
    x: 940,
    y: 488,
    width: 870,
    height: 400,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'pd-voice-tab-good',
        label: '好评',
        icon: 'thumbsUp',
        title: '好评：更快、更顺、更愿意推荐',
        body: '“每天都会打开，工作流终于不用来回切换了。”\n“数据看板分享给老板，一键就能看懂。”\n好评关键词：高效、清晰、上手快、协作顺手。',
      },
      {
        id: 'pd-voice-tab-bad',
        label: '吐槽',
        icon: 'warning',
        title: '吐槽：导出与通知仍需打磨',
        body: '“大数据量导出偶尔要等 30 秒。”\n“通知太频繁，希望按项目订阅。”\n已排期：导出队列优化、通知分级订阅下个版本上线。',
      },
      {
        id: 'pd-voice-tab-idea',
        label: '建议',
        icon: 'lightbulb',
        title: '建议：让开放能力更进一步',
        body: '“希望开放 API 能自定义告警 webhook。”\n“移动端想要离线草稿自动同步。”\n路线图已纳入：Q1 开放 API 公测与移动端离线模式。',
      },
    ],
    style: {
      accent: C.cyan,
      cardBg: C.card,
      cardBorder: C.line,
      tabBg: '#102A4C',
      activeTabColor: C.cyan,
      tabColor: C.textMuted,
      titleColor: C.text,
      bodyColor: C.textSoft,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 20,
      titleSize: 26,
      tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 左下：改进闭环卡片
  const loopSteps = [
    { icon: 'message', accent: C.cyan, title: '收集', desc: '多渠道汇总反馈，\n日均 1,200+ 条' },
    { icon: 'layers', accent: C.purpleSoft, title: '分级', desc: '按影响面与频率，\n标记优先级' },
    { icon: 'edit', accent: C.amber, title: '修复', desc: '双周迭代排期，\n明确负责人' },
    { icon: 'check', accent: C.green, title: '回访', desc: '上线 7 日内回访，\n确认问题关闭' },
  ] as const;
  const loopChildren: SceneNode[] = [
    cardBg('pd-voice-loop-bg', '改进闭环卡底板', 0, 0, 800, 308, { accent: C.line, radius: 22 }),
    icon({ id: 'pd-voice-loop-icon', name: '改进闭环图标', x: 732, y: 22, width: 40, height: 40, icon: 'refresh', color: C.cyan, strokeWidth: 2 }),
    t({
      id: 'pd-voice-loop-title',
      name: '改进闭环标题',
      x: 28,
      y: 22,
      width: 520,
      height: 40,
      text: '改进闭环：从声音到交付',
      style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  ];
  loopSteps.forEach((step, index) => {
    const sx = 28 + index * 193;
    loopChildren.push(
      icon({
        id: `pd-voice-loop-step-${index + 1}-icon`,
        name: `闭环图标 · ${step.title}`,
        x: sx,
        y: 84,
        width: 38,
        height: 38,
        icon: step.icon,
        color: step.accent,
        strokeWidth: 2,
        background: { type: 'solid', color: step.accent, opacity: 0.14 },
        radius: 11,
      }),
      t({
        id: `pd-voice-loop-step-${index + 1}-title`,
        name: `闭环步骤 · ${step.title}`,
        x: sx,
        y: 130,
        width: 165,
        height: 30,
        text: step.title,
        style: { fontSize: 21, fontWeight: 700, color: step.accent, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `pd-voice-loop-step-${index + 1}-desc`,
        name: '闭环步骤说明',
        x: sx,
        y: 164,
        width: 165,
        height: 56,
        text: step.desc,
        style: { fontSize: 16, fontWeight: 400, color: C.textSoft, lineHeight: 1.45, wrap: true },
      }),
    );
    if (index < 3) {
      loopChildren.push(
        icon({
          id: `pd-voice-loop-arrow-${index + 1}`,
          name: '闭环连接箭头',
          x: sx + 165,
          y: 94,
          width: 22,
          height: 22,
          icon: 'chevronRight',
          color: C.textFaint,
          strokeWidth: 2,
        }),
      );
    }
  });
  loopChildren.push(
    shape('rect', { id: 'pd-voice-loop-rule', name: '闭环分隔线', x: 28, y: 224, width: 744, height: 1.5, fill: { type: 'solid', color: C.line, opacity: 0.9 } }),
    t({
      id: 'pd-voice-loop-progress-label',
      name: '闭环率标签',
      x: 28,
      y: 236,
      width: 360,
      height: 28,
      text: '改进闭环率（近 30 天）',
      style: { fontSize: 18, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    progress({
      id: 'pd-voice-loop-progress',
      name: '改进闭环率进度条',
      x: 28,
      y: 266,
      width: 744,
      height: 20,
      value: 92,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: C.green,
      fillColor2: C.cyan,
      radius: 10,
      showLabel: true,
      labelColor: C.text,
      fontSize: 18,
      labelPosition: 'right',
    }),
    t({
      id: 'pd-voice-loop-foot',
      name: '闭环率脚注',
      x: 430,
      y: 238,
      width: 342,
      height: 24,
      text: '闭环率 = 已关闭反馈 / 已受理反馈',
      style: { fontSize: 16, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  );
  const loopCard = group(loopChildren, { id: 'pd-voice-loop', name: '改进闭环卡片', x: 110, y: 578, width: 800, height: 308 });

  // 右上角工具按钮与隐藏提示：提示音 / 静音
  const soundBtn = toolSoundBtn('pd-voice-sound', '原声提示音按钮', '原声提示音', 1480, 220, true);
  const hushBtn = toolSoundBtn('pd-voice-hush', '用户之声静音按钮', '静音', 1714, 96, false);
  const voiceTip = t({
    id: 'pd-voice-tip',
    name: '用户之声操作提示（初始隐藏）',
    x: 110,
    y: 898,
    width: 800,
    height: 30,
    visible: false,
    text: '提示：点击翻转卡看用户原声与回应 · 双击「原声提示音」播放彩铃 · 双击改进闭环播放星光提示音 · 按 F 键全屏',
    style: { fontSize: 15.5, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-voice-tip');
  addHoverTip(voiceFlip1, 'pd-voice-tip');
  addHoverTip(voiceFlip2, 'pd-voice-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addDoubleSound(loopCard, 'pulse-sfx-sparkle');
  interact(p, 'pageEnter', [act.wait(600), act.show('pd-voice-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-voice-tip', 'fade')]);

  add(p, topicsChart, voiceFlip1, voiceFlip2, voiceTabs, loopCard, soundBtn, hushBtn, voiceTip);
  const footer = addFooterNav(p, 'pd-voice', { prevId: 'pd-release', nextId: 'pd-growth-sim', nextHint: '下一节 · 增长模拟与用户声音' });

  // 入场节奏：页眉 → 主题条形图 → 两张原声卡 → 标签页 → 改进闭环（进度填充）→ 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  animate(topicsChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1100 });
  animate(voiceFlip1, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(voiceFlip2, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(voiceTabs, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(loopCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(loopChildren[loopChildren.length - 2] as SceneNode, 'barFill', { startMode: 'withPrev', delay: 80, duration: 1000 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 2.5,
    script:
      '用户之声先看反馈主题 Top5：工作流卡顿以 186 条居首，其次是协作延迟与数据导出。中间两张翻转卡片呈现用户原声与团队回应，点击卡片翻面即可对照阅读；右侧标签页可按好评、吐槽、建议切换更多反馈。左下改进闭环把收集、分级、修复、回访串成流程，近 30 天闭环率 92%。右上角可播放「原声提示音」或静音，悬停翻转卡可看底部提示，双击改进闭环卡片播放星光提示音，按 F 键全屏；这些反馈与数字均为教学示意。',
    goal: '用反馈主题、用户原声、标签页与改进闭环说明团队如何倾听并回应真实用户声音。',
    points: [
      '反馈主题 Top5：工作流卡顿 186 条、协作延迟 152 条、数据导出 118 条、移动端适配 96 条、通知过多 74 条。',
      '用户原声：效率团队周报整理从 2 小时缩短到 25 分钟；远程协作评审当天对齐结论。',
      '标签页反馈：好评集中在高效清晰，吐槽集中在导出与通知，建议集中在开放 API 与离线草稿。',
      '改进闭环：收集 → 分级 → 修复 → 回访，近 30 天改进闭环率 92%。',
    ],
    question: '反馈主题 Top1 是工作流卡顿，但建议里呼声最高的是开放 API，资源应该先投哪一边？',
    answer: '先投工作流卡顿：它提及量最高且直接影响留存；开放 API 已列入 Q1 公测计划，可在迭代节奏中并行推进。',
    operation:
      '点击两张翻转卡翻面；切换右侧「好评 / 吐槽 / 建议」标签页；点击「原声提示音」播放提示音，双击播放双音铃声；双击改进闭环播放星光提示音；按 F 键全屏，点击空白处收起提示。',
    transition: '听完用户声音，我们马上进入第 8 页增长模拟与用户声音，亲手调节参数看增长档位如何变化。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 增长模拟与用户声音

function buildGrowthSimPage(): Page {
  const p = page(
    'pd-growth-sim',
    '增长模拟与用户声音',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1930', angle: 142 },
    { type: 'flip', duration: 600, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-sim');
  const header = addHeader(p, 'pd-sim', 'GROWTH SIMULATOR · 增长模拟与用户声音', '增长模拟与用户声音：调参看增长，听见用户的选择', '08', 1400);

  // ---------- 左列上：增长参数模拟面板 ----------
  const retentionSlider = slider({
    id: 'pd-sim-slider-retention',
    name: '次月留存滑块',
    x: 20,
    y: 84,
    width: 460,
    height: 88,
    label: '次月留存',
    min: 50,
    max: 85,
    step: 1,
    value: 68,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'pd_retention',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.green,
    thumbColor: C.greenSoft,
    textColor: C.text,
    fontSize: 19,
  });
  const channelSlider = slider({
    id: 'pd-sim-slider-channel',
    name: '内容种草渠道占比滑块',
    x: 20,
    y: 176,
    width: 460,
    height: 88,
    label: '内容种草渠道占比',
    min: 10,
    max: 60,
    step: 1,
    value: 27,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'pd_channel_share',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.purpleSoft,
    thumbColor: C.purpleSoft,
    textColor: C.text,
    fontSize: 19,
  });
  const paramsText = t({
    id: 'pd-sim-params',
    name: '当前参数动态文本',
    x: 20,
    y: 270,
    width: 460,
    height: 36,
    text: '当前参数：留存 {{pd_retention}}% · 种草占比 {{pd_channel_share}}%',
    padding: 4,
    background: { type: 'solid', color: '#102A4C' },
    radius: 10,
    style: { fontSize: 19, fontWeight: 700, color: C.cyanSoft, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const tierText = t({
    id: 'pd-sim-tier',
    name: '增长档位动态文本',
    x: 20,
    y: 310,
    width: 460,
    height: 36,
    text: '增长档位：{{pd_growth_tier}} · 已评估 {{pd_sim_runs}} 次',
    padding: 4,
    background: { type: 'solid', color: '#122E52' },
    radius: 10,
    style: { fontSize: 20, fontWeight: 700, color: C.amberSoft, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const assessBtn = btn({
    id: 'pd-sim-assess',
    name: '评估增长档位按钮',
    x: 20,
    y: 354,
    width: 200,
    height: 44,
    label: '评估增长档位',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.cyan,
      hoverBackground: C.cyanSoft,
      textColor: C.cyanInk,
      fontSize: 18,
      fontWeight: 700,
      radius: 22,
      borderColor: C.cyan,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  const resetBtn = btn({
    id: 'pd-sim-reset',
    name: '重置模拟按钮',
    x: 230,
    y: 354,
    width: 100,
    height: 44,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A2F52',
      textColor: C.text,
      fontSize: 18,
      fontWeight: 600,
      radius: 22,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 10,
    },
  });
  const badgeHigh = t({
    id: 'pd-sim-badge-high',
    name: '高增长档位徽标（初始隐藏）',
    x: 340,
    y: 354,
    width: 140,
    height: 44,
    visible: false,
    text: '档位：高增长',
    padding: 4,
    background: { type: 'solid', color: '#0C3A32' },
    radius: 14,
    style: { fontSize: 15, fontWeight: 700, color: '#A7F3D0', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const badgeSteady = t({
    id: 'pd-sim-badge-steady',
    name: '稳健增长档位徽标（初始隐藏）',
    x: 340,
    y: 354,
    width: 140,
    height: 44,
    visible: false,
    text: '档位：稳健增长',
    padding: 4,
    background: { type: 'solid', color: '#1B1745' },
    radius: 14,
    style: { fontSize: 15, fontWeight: 700, color: C.purpleSoft, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const badgeBase = t({
    id: 'pd-sim-badge-base',
    name: '蓄力增长档位徽标（初始隐藏）',
    x: 340,
    y: 354,
    width: 140,
    height: 44,
    visible: false,
    text: '档位：蓄力增长',
    padding: 4,
    background: { type: 'solid', color: '#3A2A0C' },
    radius: 14,
    style: { fontSize: 15, fontWeight: 700, color: '#FDE68A', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const simHint = t({
    id: 'pd-sim-hint',
    name: '模拟操作提示（初始隐藏）',
    x: 20,
    y: 404,
    width: 460,
    height: 30,
    visible: false,
    text: '提示：拖动滑块后点击「评估增长档位」，结果会同步写入变量。',
    style: { fontSize: 15, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const simPanel = group(
    [
      cardBg('pd-sim-panel-bg', '增长模拟面板底板', 0, 0, 500, 440, { accent: C.cyan, radius: 22, glowColor: C.cyan }),
      shape('rect', { id: 'pd-sim-panel-bar', name: '模拟面板强调条', x: 24, y: 18, width: 6, height: 32, radius: 3, fill: { type: 'solid', color: C.cyan } }),
      t({
        id: 'pd-sim-panel-title',
        name: '模拟面板标题',
        x: 42,
        y: 10,
        width: 430,
        height: 36,
        text: '增长参数模拟',
        style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-sim-panel-sub',
        name: '模拟面板说明',
        x: 24,
        y: 50,
        width: 456,
        height: 28,
        text: '拖动滑块，模拟次月留存与渠道结构对增长档位的影响。',
        style: { fontSize: 16, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
      retentionSlider,
      channelSlider,
      paramsText,
      tierText,
      assessBtn,
      resetBtn,
      badgeHigh,
      badgeSteady,
      badgeBase,
      simHint,
    ],
    { id: 'pd-sim-panel', name: '增长参数模拟面板', x: 110, y: 200, width: 500, height: 440 },
  );

  // 评估按钮：先累加评估次数，等待后按留存与渠道占比走条件分支设置档位
  interact(assessBtn, 'click', [
    act.addVar('pd_sim_runs', '1'),
    act.wait(200),
    act.branch(
      when('pd_retention', 'gte', '75'),
      [
        act.branch(
          when('pd_channel_share', 'gte', '35'),
          [
            act.setVar('pd_growth_tier', '高增长'),
            act.hide('pd-sim-badge-steady', 'fade'),
            act.hide('pd-sim-badge-base', 'fade'),
            act.show('pd-sim-badge-high', 'pop'),
            act.audio('pulse-sfx-sparkle', false),
          ],
          [
            act.setVar('pd_growth_tier', '稳健增长'),
            act.hide('pd-sim-badge-high', 'fade'),
            act.hide('pd-sim-badge-base', 'fade'),
            act.show('pd-sim-badge-steady', 'pop'),
            act.audio('pulse-sfx-chime', false),
          ],
        ),
      ],
      [
        act.branch(
          when('pd_retention', 'gte', '68'),
          [
            act.setVar('pd_growth_tier', '稳健增长'),
            act.hide('pd-sim-badge-high', 'fade'),
            act.hide('pd-sim-badge-base', 'fade'),
            act.show('pd-sim-badge-steady', 'pop'),
            act.audio('pulse-sfx-chime', false),
          ],
          [
            act.setVar('pd_growth_tier', '蓄力增长'),
            act.hide('pd-sim-badge-high', 'fade'),
            act.hide('pd-sim-badge-steady', 'fade'),
            act.show('pd-sim-badge-base', 'pop'),
            act.audio('pulse-sfx-chime', false),
          ],
        ),
      ],
    ),
  ]);
  addPressFeel(assessBtn);
  addHoverTip(assessBtn, 'pd-sim-hint');
  addDoubleSound(assessBtn, 'pulse-sfx-sparkle');
  interact(resetBtn, 'click', [
    act.setVar('pd_retention', '68'),
    act.setVar('pd_channel_share', '27'),
    act.setVar('pd_growth_tier', '稳健增长'),
    act.setVar('pd_sim_runs', '0'),
    act.resetPage(),
  ]);

  // ---------- 左列下：留存档位与月活预测柱状图 ----------
  const simChart = chart({
    id: 'pd-sim-chart',
    name: '留存档位与月活预测柱状图',
    x: 110,
    y: 656,
    width: 500,
    height: 244,
    chartType: 'bar',
    title: '留存档位与 6 个月后月活预测（万人 · 示例）',
    categories: ['留存 60%', '留存 68%', '留存 75%', '留存 82%'],
    series: [{ name: '6 个月后月活', values: [142, 168, 196, 228], color: C.cyan }],
    options: {
      ...DARK_CHART,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 260,
      smooth: false,
      valueSuffix: ' 万',
      fontSize: 13,
      titleSize: 18,
      padding: 16,
      barRadius: 6,
      radius: 20,
    },
  });
  const simChartNote = t({
    id: 'pd-sim-chart-note',
    name: '留存预测图表说明',
    x: 110,
    y: 904,
    width: 500,
    height: 44,
    text: '示例预测：次月留存每提升 7 个百分点，6 个月后月活约增加 25–30 万；留存越稳，增长复利越明显。',
    style: { fontSize: 14, fontWeight: 500, color: C.textMuted, lineHeight: 1.45, wrap: true },
  });

  // ---------- 中列上：关键指标填空 ----------
  const blankNode = fillBlank({
    id: 'pd-sim-blank',
    name: '关键指标填空',
    x: 626,
    y: 200,
    width: 540,
    height: 330,
    prefix: '指标填空 · 数据核对',
    question: '关键指标填空：补全第 3 页核心数字。',
    blanks: [
      { id: 'pd-sim-blank-1', label: '次月留存（%）', placeholder: '输入数字', answers: ['68', '68%'], width: 110 },
      { id: 'pd-sim-blank-2', label: 'NPS（分）', placeholder: '输入数字', answers: ['62', '62 分'], width: 110 },
    ],
    explanation: '示例数据：次月留存 68%，NPS 62 分；口径与第 10 页一致。',
    correctText: '全部答对！两项核心数字记住了。',
    wrongText: '还有空没填对，回看第 3 页核心 KPI。',
    variableName: 'pd_metric_blank',
    style: {
      questionColor: C.text,
      textColor: '#E4EEFB',
      cardBg: C.card,
      cardBorder: C.line,
      inputBg: '#0A1628',
      inputBorder: '#2A4B73',
      focusColor: C.cyan,
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: '#F87171',
      fontSize: 18,
      questionSize: 22,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // ---------- 中列下：用户反馈与改进方向连线配对 ----------
  const matchNode = matching({
    id: 'pd-sim-match',
    name: '用户反馈与改进方向连线配对',
    x: 626,
    y: 546,
    width: 540,
    height: 390,
    prompt: '连线配对：把用户反馈与改进方向对应起来',
    leftTitle: '用户反馈',
    rightTitle: '改进方向',
    pairs: [
      { id: 'pd-sim-pair-1', left: '工作流卡顿', right: '优化批量处理队列' },
      { id: 'pd-sim-pair-2', left: '协作延迟', right: '实时同步链路降级' },
      { id: 'pd-sim-pair-3', left: '数据导出慢', right: '异步导出与断点续传' },
      { id: 'pd-sim-pair-4', left: '通知过多', right: '按项目分级订阅' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'pd_feedback_match',
    explanation: '四条反馈均已进入双周迭代：同步优化、异步导出与通知分级将在下个版本上线。',
    correctText: '配对全部正确！用户反馈已有明确改进方向。',
    wrongText: '还有配对不正确，再对照第 7 页用户之声想一想。',
    style: {
      promptColor: C.text,
      textColor: '#E4EEFB',
      cardBg: C.card,
      cardBorder: C.line,
      activeColor: '#12304F',
      correctColor: C.green,
      wrongColor: '#F87171',
      accent: C.cyan,
      fontSize: 18,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // ---------- 右列上：用户投票选择题 ----------
  const quizNode = quiz({
    id: 'pd-sim-quiz',
    name: '用户投票选择题',
    x: 1182,
    y: 200,
    width: 628,
    height: 520,
    prefix: '用户投票 · 最期待的新功能',
    question: '用户投票：哪项新功能已列入 Q1 计划？',
    options: [
      { id: 'pd-sim-quiz-opt-1', text: '开放 API 公测与文档', correct: true },
      { id: 'pd-sim-quiz-opt-2', text: '跨组织协作空间', correct: false },
      { id: 'pd-sim-quiz-opt-3', text: '会议纪要自动生成', correct: false },
      { id: 'pd-sim-quiz-opt-4', text: '行业指标模板市场', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'pd_vote_feature',
    explanation: '路线图「下一步」已排期 Q1 开放 API 公测与文档；其余三项属于探索方向，欢迎大家现场投票讨论。',
    correctText: '回答正确！开放 API 公测已列入 Q1 路线图。',
    wrongText: '看第 9 页路线图：Q1 排期开放 API 公测与文档。',
    style: {
      questionColor: C.text,
      textColor: '#E1ECFA',
      cardBg: C.card,
      cardBorder: C.line,
      optionBg: '#142640',
      optionHoverBg: '#1B3354',
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: '#F87171',
      fontSize: 20,
      questionSize: 28,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // ---------- 右列下：增长飞轮示意图（内嵌原创 SVG） ----------
  const flywheel = img({
    id: 'pd-sim-flywheel',
    name: '增长飞轮示意图',
    alt: '增长飞轮示意图：拉新、激活、留存、变现、推荐五个环节循环驱动，标注留存驱动复利与次月留存 68%',
    x: 1182,
    y: 736,
    width: 628,
    height: 201,
    assetId: 'pulse-art-flywheel',
    fit: 'contain',
    radius: 18,
    border: { color: C.line, width: 1.5, opacity: 1 },
    shadow: cardShadow,
  });

  // 页面级交互：进入时展示提示，F 全屏，1 跳转路线图，2 切换提示，点击空白处收起
  interact(p, 'pageEnter', [act.setVar('pd_growth_tier', '稳健增长'), act.wait(600), act.show('pd-sim-hint', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('pd-roadmap')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('pd-sim-hint', 'fade')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('pd-sim-hint', 'fade')]);

  add(p, simPanel, simChart, simChartNote, blankNode, matchNode, quizNode, flywheel);
  const footer = addFooterNav(p, 'pd-growth-sim', { prevId: 'pd-voice', nextId: 'pd-roadmap', nextHint: '下一节 · 下阶段路线图' });

  // 入场节奏：页眉 → 模拟面板 → 图表 → 填空与配对 → 投票 → 飞轮 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(simPanel, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 600 });
  animate(simChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(simChartNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 480 });
  animate(blankNode, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(matchNode, 'riseIn', { startMode: 'withPrev', delay: 110, duration: 560 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(flywheel, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animateFooter(footer, 160);

  richNotes(p, {
    minutes: 4,
    script:
      '本页是「增长模拟与用户声音」互动页，分三列展开。左列先拖动两个滑块：次月留存（50%–85%）与内容种草渠道占比（10%–60%），动态文本会实时显示当前参数；点击「评估增长档位」后，系统先累加评估次数并等待 200 ms，再用条件分支判断档位：留存 ≥ 75% 且种草占比 ≥ 35% 为高增长，留存 ≥ 68% 为稳健增长，否则为蓄力增长，并同步显示档位徽标与提示音。左下方柱状图展示留存 60%、68%、75%、82% 对应的 6 个月后月活预测（示例数据 142 / 168 / 196 / 228 万），说明留存是复利指标。中列上方是两项关键指标填空：次月留存 68%、NPS 62 分；下方是四条用户反馈与改进方向的连线配对：工作流卡顿对应优化批量处理队列，协作延迟对应实时同步链路降级，数据导出慢对应异步导出与断点续传，通知过多对应按项目分级订阅。右列上方是用户投票选择题：哪项新功能已列入 Q1 计划？正确答案是「开放 API 公测与文档」，其余三项属于探索方向，投票结果会写入变量 pd_vote_feature；右下角「增长飞轮」示意图把拉新、激活、留存、变现、推荐串成闭环。',
    goal: '通过滑块、条件分支、柱状图、填空、配对与投票，理解留存与渠道结构如何共同决定增长档位与增长质量。',
    points: [
      '两个滑块分别控制次月留存（默认 68%）与内容种草渠道占比（默认 27%），数值实时写入变量并显示在动态文本中。',
      '增长档位判断：留存 ≥ 75% 且种草占比 ≥ 35% 为高增长；留存 ≥ 68% 为稳健增长；低于 68% 为蓄力增长。',
      '留存复利：示例数据中留存从 60% 提升到 82%，6 个月后月活从 142 万升到 228 万，说明留存决定增长天花板。',
      '用户反馈与改进方向一一配对，四条反馈分别对应批量处理队列、同步链路降级、异步导出与通知分级订阅。',
      '投票题答案是「开放 API 公测与文档」，与第 9 页路线图「下一步」呼应；增长飞轮说明口碑会反哺拉新。',
    ],
    question: '如果次月留存保持在 68%，把内容种草占比从 27% 提高到 40%，档位会怎样变化？为什么？',
    answer: '档位仍是稳健增长：留存 68% 已达到稳健区间，但未到 75% 的高增长门槛；此时应继续优化留存，同时借助内容种草扩大高质量新增，等留存跨过 75% 后再放大投放。',
    operation:
      '拖动两个滑块观察动态文本，点击「评估增长档位」触发等待、条件分支、变量写入与提示音；点击「重置」恢复默认值并重建本页；完成填空、连线配对与投票；按 1 键跳到第 9 页路线图，按 2 键显示或隐藏提示，按 F 键全屏；点击空白处收起提示。',
    transition: '模拟完增长档位，我们进入第 9 页下阶段路线图，看看这些改进方向如何排进 Q1。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 下阶段路线图

function buildRoadmapPage(): Page {
  const p = page(
    'pd-roadmap',
    '下阶段路线图',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1832', angle: 138 },
    { type: 'blinds', duration: 660, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-roadmap');
  const header = addHeader(p, 'pd-roadmap', 'ROADMAP & OKR · 下阶段路线图', '下阶段路线图：现在、下一步与探索', '09', 1320);

  // 三列看板卡片：现在 / 下一步 / 探索
  const lanes = [
    {
      id: 'pd-road-now',
      x: 110,
      title: '现在 · NOW',
      accent: C.cyan,
      iconName: 'rocket',
      progress: 86,
      tasks: ['智能工作流性能优化（收尾）', '企业版 SSO 全量开放（本周）', '数据大屏模板扩充至 12 套'],
    },
    {
      id: 'pd-road-next',
      x: 690,
      title: '下一步 · NEXT',
      accent: C.purpleSoft,
      iconName: 'target',
      progress: 52,
      tasks: ['Q1 开放 API 公测与文档', '移动端离线模式 Beta', '多语言工作区（中 / 英 / 日）'],
    },
    {
      id: 'pd-road-explore',
      x: 1270,
      title: '探索 · EXPLORE',
      accent: C.amber,
      iconName: 'sparkles',
      progress: 24,
      tasks: ['AI 会议纪要自动生成', '跨组织协作空间', '行业指标模板市场'],
    },
  ] as const;

  const laneCards: GroupNode[] = lanes.map((lane) => {
    const children: SceneNode[] = [
      cardBg(`${lane.id}-bg`, '看板卡底板', 0, 0, 540, 268, { accent: lane.accent, radius: 22 }),
      shape('rect', { id: `${lane.id}-accent`, name: '看板强调条', x: 24, y: 24, width: 6, height: 36, radius: 3, fill: { type: 'solid', color: lane.accent } }),
      t({
        id: `${lane.id}-title`,
        name: '看板列标题',
        x: 44,
        y: 18,
        width: 380,
        height: 42,
        text: lane.title,
        style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      icon({
        id: `${lane.id}-icon`,
        name: '看板列图标',
        x: 470,
        y: 20,
        width: 44,
        height: 44,
        icon: lane.iconName,
        color: lane.accent,
        strokeWidth: 2,
        background: { type: 'solid', color: lane.accent, opacity: 0.14 },
        radius: 13,
      }),
    ];
    lane.tasks.forEach((task, index) => {
      children.push(
        shape('ellipse', {
          id: `${lane.id}-bullet-${index + 1}`,
          name: '任务标记点',
          x: 28,
          y: 84 + index * 34,
          width: 8,
          height: 8,
          fill: { type: 'solid', color: lane.accent },
        }),
        t({
          id: `${lane.id}-task-${index + 1}`,
          name: `任务 ${index + 1}`,
          x: 46,
          y: 74 + index * 34,
          width: 470,
          height: 30,
          text: task,
          style: { fontSize: 19, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
      );
    });
    children.push(
      t({
        id: `${lane.id}-progress-label`,
        name: '看板进度标签',
        x: 24,
        y: 196,
        width: 360,
        height: 26,
        text: '季度目标完成度',
        style: { fontSize: 17, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      progress({
        id: `${lane.id}-progress`,
        name: '看板进度条',
        x: 24,
        y: 226,
        width: 492,
        height: 18,
        value: lane.progress,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: lane.accent,
        fillColor2: lane.accent,
        radius: 9,
        showLabel: true,
        labelColor: C.text,
        fontSize: 16,
        labelPosition: 'right',
      }),
    );
    return group(children, { id: lane.id, name: `路线图看板 · ${lane.title}`, x: lane.x, y: 200, width: 540, height: 268 });
  });

  // 路线图热点：说明排期口径
  const hsRoadmap = hotspot({
    id: 'pd-roadmap-hs',
    name: '热点 · 排期口径',
    x: 1120,
    y: 286,
    width: 44,
    height: 44,
    label: '排期口径',
    tip: '路线图按业务影响 × 实现成本排序；每双周评审一次，根据客户反馈与数据表现动态调整优先级。',
    color: C.amber,
    labelColor: C.card,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  // OKR 表格
  const okrTable = table({
    id: 'pd-road-okr',
    name: 'Q1 OKR 表格',
    x: 110,
    y: 486,
    width: 800,
    height: 300,
    columns: ['Q1 目标', '关键结果', '当前进度', '状态'],
    rows: [
      ['O1 增长', '月新增用户达 70 万', '58 万', '82%'],
      ['O1 增长', '付费率提升至 10.5%', '8.9%', '85%'],
      ['O2 体验', 'NPS 提升至 68 分', '62 分', '91%'],
      ['O3 生态', '开放 API 接入 100 家', '34 家', '34%'],
    ],
    columnWeights: [1.1, 1.7, 1.0, 0.8],
    style: {
      headerBg: '#0E2744',
      headerColor: C.cyan,
      rowBg: C.card,
      altRowBg: C.cardAlt,
      borderColor: C.line,
      borderWidth: 1,
      textColor: C.text,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 60,
      headerHeight: 52,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const okrCaption = t({
    id: 'pd-roadmap-okr-caption',
    name: 'OKR 表格备注',
    x: 110,
    y: 794,
    width: 800,
    height: 28,
    text: 'Q1 OKR 示例数据 · 每双周复盘一次进度 · 点击「展开 Q1 目标」查看拆解',
    style: { fontSize: 16, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 展开 Q1 目标按钮 + 提示
  const q1OpenBtn = btn({
    id: 'pd-roadmap-q1-open',
    name: '展开 Q1 目标按钮',
    x: 110,
    y: 840,
    width: 280,
    height: 58,
    label: '展开 Q1 目标',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.amber,
      hoverBackground: C.amberSoft,
      textColor: '#1A1203',
      fontSize: 23,
      fontWeight: 700,
      radius: 29,
      borderColor: C.amber,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  interact(q1OpenBtn, 'click', [act.show('pd-q1-goal', 'rise')]);
  animate(q1OpenBtn, 'pulse', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });
  const q1Hint = t({
    id: 'pd-roadmap-q1-hint',
    name: '展开 Q1 目标提示',
    x: 410,
    y: 852,
    width: 480,
    height: 32,
    text: '点击展开隐藏的 Q1 目标拆解卡',
    style: { fontSize: 18, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 开放 API 接入代码块：10 行 JavaScript，带行号与高亮行
  const apiCode = [
    '// 接入 Pulse 3.0 开放 API',
    "import { PulseClient } from '@pulse/sdk';",
    '',
    'const client = new PulseClient({',
    '  apiKey: process.env.PULSE_API_KEY,',
    "  region: 'cn-east-1',",
    '});',
    '// 查询近 12 周 DAU 指标',
    "const data = await client.metrics.query({ range: '12w' });",
    "console.log('最新 DAU:', data.latest);",
  ].join('\n');
  const apiBlock = codeBlock({
    id: 'pd-roadmap-code',
    name: 'Pulse 3.0 开放 API 接入示例',
    x: 950,
    y: 486,
    width: 860,
    height: 344,
    language: 'javascript',
    filename: 'pulse-api-demo.mjs',
    code: apiCode,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [8, 9],
    style: {
      background: C.codeBg,
      headerBg: '#0B1B33',
      headerColor: C.cyanSoft,
      textColor: '#D9F1FF',
      lineNumberColor: '#4B6B8C',
      accent: C.amber,
      fontSize: 16,
      lineHeight: 1.55,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  // 检查 API 就绪度：wait 延时后按 pd_api_ready 走 branch 分支
  const apiCheckBtn = btn({
    id: 'pd-roadmap-api-check',
    name: '检查 API 就绪度按钮',
    x: 950,
    y: 842,
    width: 260,
    height: 58,
    label: '检查 API 就绪度',
    icon: 'shield',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2744',
      hoverBackground: '#163A63',
      textColor: C.text,
      fontSize: 21,
      fontWeight: 600,
      radius: 29,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  interact(apiCheckBtn, 'click', [
    act.wait(700),
    act.branch(
      when('pd_api_ready', 'truthy'),
      [act.show('pd-api-ok', 'pop'), act.hide('pd-api-pending', 'fade')],
      [act.show('pd-api-pending', 'rise'), act.hide('pd-api-ok', 'fade')],
    ),
  ]);
  animate(apiCheckBtn, 'pulse', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });

  const apiToggleBtn = btn({
    id: 'pd-roadmap-api-toggle',
    name: '切换 API 状态按钮',
    x: 1226,
    y: 842,
    width: 220,
    height: 58,
    label: '切换 API 状态',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A2F52',
      textColor: C.textSoft,
      fontSize: 20,
      fontWeight: 600,
      radius: 29,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(apiToggleBtn, 'click', [act.toggleVar('pd_api_ready')]);

  const apiStatus = t({
    id: 'pd-roadmap-api-status',
    name: 'API 当前状态',
    x: 1462,
    y: 842,
    width: 348,
    height: 58,
    text: "API 状态：{{if(pd_api_ready == 'true', '已就绪', '准备中')}}",
    padding: 10,
    background: { type: 'solid', color: '#102A4C' },
    radius: 29,
    style: {
      fontSize: 20,
      fontWeight: 600,
      color: C.text,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });

  // 隐藏提示条：branch 分支显示在代码区上方的提示
  const apiOkToast = t({
    id: 'pd-api-ok',
    name: 'API 就绪提示条（初始隐藏）',
    x: 970,
    y: 700,
    width: 820,
    height: 78,
    visible: false,
    text: 'API 沙箱已就绪：可生成密钥并联调，预计 2 分钟内完成首次调用。',
    padding: 18,
    background: { type: 'solid', color: '#0C3A32' },
    radius: 18,
    style: {
      fontSize: 21,
      fontWeight: 600,
      color: '#A7F3D0',
      align: 'left',
      valign: 'middle',
      lineHeight: 1.5,
      wrap: true,
    },
    shadow: glowShadow(C.green, 0.28),
  });
  const apiPendingToast = t({
    id: 'pd-api-pending',
    name: 'API 未就绪提示条（初始隐藏）',
    x: 970,
    y: 700,
    width: 820,
    height: 78,
    visible: false,
    text: 'API 尚未就绪：请先点击「切换 API 状态」，再重新检查。',
    padding: 18,
    background: { type: 'solid', color: '#3A2A0C' },
    radius: 18,
    style: {
      fontSize: 21,
      fontWeight: 600,
      color: '#FDE68A',
      align: 'left',
      valign: 'middle',
      lineHeight: 1.5,
      wrap: true,
    },
  });

  // 右上角工具按钮与隐藏提示：API 提示音 / 静音
  const soundBtn = toolSoundBtn('pd-roadmap-sound', '路线图提示音按钮', 'API 提示音', 1480, 220, true);
  const hushBtn = toolSoundBtn('pd-roadmap-hush', '路线图静音按钮', '静音', 1714, 96, false);
  const roadmapTip = t({
    id: 'pd-roadmap-tip',
    name: '路线图操作提示（初始隐藏）',
    x: 110,
    y: 908,
    width: 1120,
    height: 28,
    visible: false,
    text: '提示：点击「展开 Q1 目标」看隐藏目标卡 · 点击「检查 API 就绪度」看条件分支 · 双击「API 提示音」播放星光音效 · 按 F 键全屏',
    style: { fontSize: 15.5, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-sparkle', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-roadmap-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addHoverTip(hushBtn, 'pd-roadmap-tip');
  addHoverTip(q1OpenBtn, 'pd-roadmap-tip');
  addPressFeel(q1OpenBtn);
  addDoubleSound(q1OpenBtn, 'pulse-sfx-sparkle');
  addHoverTip(apiCheckBtn, 'pd-roadmap-tip');
  addPressFeel(apiCheckBtn);
  addDoubleSound(apiCheckBtn, 'pulse-sfx-chime');
  addHoverTip(apiToggleBtn, 'pd-roadmap-tip');
  addPressFeel(apiToggleBtn);
  interact(p, 'pageEnter', [act.wait(700), act.show('pd-roadmap-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('pd-api-ok', 'fade'), act.hide('pd-api-pending', 'fade'), act.hide('pd-roadmap-tip', 'fade')]);

  add(
    p,
    ...laneCards,
    hsRoadmap,
    okrTable,
    okrCaption,
    q1OpenBtn,
    q1Hint,
    apiBlock,
    apiCheckBtn,
    apiToggleBtn,
    apiStatus,
    soundBtn,
    hushBtn,
    roadmapTip,
  );
  const footer = addFooterNav(p, 'pd-roadmap', { prevId: 'pd-growth-sim', nextId: 'pd-qa', nextLabel: '进入现场问答', nextHint: '下一节 · 现场问答与数据口径' });
  add(p, apiOkToast, apiPendingToast);

  // 隐藏的 Q1 目标拆解卡：整体作为弹层分组，内含收起按钮
  const q1Goals = [
    { label: '月活用户 MAU', value: '160 万', sub: '当前 128 万', progressValue: 80, accent: C.cyan, iconName: 'users' },
    { label: '付费率', value: '10.5%', sub: '当前 8.9%', progressValue: 85, accent: C.purpleSoft, iconName: 'chartLine' },
    { label: 'API 接入', value: '100 家', sub: '当前 34 家', progressValue: 34, accent: C.green, iconName: 'link' },
    { label: '净推荐值 NPS', value: '68 分', sub: '当前 62 分', progressValue: 91, accent: C.amber, iconName: 'thumbsUp' },
  ] as const;
  const q1Children: SceneNode[] = [
    shape('roundRect', {
      id: 'pd-q1-backdrop',
      name: 'Q1 目标弹层遮罩',
      x: 0,
      y: 0,
      width: 1320,
      height: 560,
      radius: 28,
      fill: { type: 'solid', color: '#020817', opacity: 0.78 },
    }),
    shape('roundRect', {
      id: 'pd-q1-panel',
      name: 'Q1 目标面板底板',
      x: 110,
      y: 50,
      width: 1100,
      height: 460,
      radius: 28,
      fill: { type: 'linear', color: '#0F2748', color2: '#09172B', angle: 145, opacity: 1 },
      stroke: { color: C.cyan, width: 2, opacity: 1 },
      shadow: glowShadow(C.cyan, 0.3),
    }),
    shape('rect', { id: 'pd-q1-accent', name: 'Q1 面板强调条', x: 150, y: 86, width: 56, height: 5, radius: 2.5, fill: { type: 'solid', color: C.cyan } }),
    t({
      id: 'pd-q1-title',
      name: 'Q1 目标标题',
      x: 150,
      y: 100,
      width: 860,
      height: 46,
      text: 'Q1 目标拆解 · 2027 年 1—3 月',
      style: { fontSize: 34, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'pd-q1-subtitle',
      name: 'Q1 目标副标题',
      x: 150,
      y: 146,
      width: 980,
      height: 32,
      text: '从 Pulse 3.0 出发，把增长、体验与生态目标拆到可执行的季度关键结果。',
      style: { fontSize: 20, fontWeight: 400, color: C.textSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ];
  const q1CloseBtn = btn({
    id: 'pd-q1-close',
    name: '收起 Q1 目标按钮',
    x: 1040,
    y: 86,
    width: 130,
    height: 46,
    label: '收起',
    icon: 'close',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A3157',
      textColor: C.text,
      fontSize: 20,
      fontWeight: 600,
      radius: 23,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(q1CloseBtn, 'click', [act.hide('pd-q1-goal', 'fade')]);
  q1Children.push(q1CloseBtn);
  q1Goals.forEach((goal, index) => {
    const gx = 150 + index * 260;
    q1Children.push(
      shape('roundRect', {
        id: `pd-q1-goal-${index + 1}-bg`,
        name: 'Q1 目标卡底板',
        x: gx,
        y: 186,
        width: 240,
        height: 224,
        radius: 18,
        fill: { type: 'linear', color: '#102A4C', color2: '#0C1E38', angle: 145, opacity: 1 },
        stroke: { color: goal.accent, width: 1.5, opacity: 1 },
      }),
      icon({
        id: `pd-q1-goal-${index + 1}-icon`,
        name: 'Q1 目标图标',
        x: gx + 194,
        y: 204,
        width: 28,
        height: 28,
        icon: goal.iconName,
        color: goal.accent,
        strokeWidth: 2,
      }),
      t({
        id: `pd-q1-goal-${index + 1}-label`,
        name: 'Q1 目标名称',
        x: gx + 18,
        y: 202,
        width: 172,
        height: 30,
        text: goal.label,
        style: { fontSize: 18, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `pd-q1-goal-${index + 1}-value`,
        name: 'Q1 目标数值',
        x: gx + 18,
        y: 238,
        width: 204,
        height: 64,
        text: goal.value,
        style: { fontFamily: MONO, fontSize: 40, fontWeight: 700, color: goal.accent, valign: 'middle', lineHeight: 1.15, wrap: false },
      }),
      t({
        id: `pd-q1-goal-${index + 1}-sub`,
        name: 'Q1 目标当前值',
        x: gx + 18,
        y: 304,
        width: 204,
        height: 28,
        text: goal.sub,
        style: { fontSize: 16, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      progress({
        id: `pd-q1-goal-${index + 1}-progress`,
        name: 'Q1 目标进度条',
        x: gx + 18,
        y: 350,
        width: 204,
        height: 18,
        value: goal.progressValue,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: goal.accent,
        fillColor2: goal.accent,
        radius: 9,
        showLabel: true,
        labelColor: C.text,
        fontSize: 16,
        labelPosition: 'right',
      }),
    );
  });
  q1Children.push(
    t({
      id: 'pd-q1-foot',
      name: 'Q1 目标脚注',
      x: 150,
      y: 434,
      width: 860,
      height: 28,
      text: '目标为虚构示例数据 · 进度 = 当前值 ÷ 目标值',
      style: { fontSize: 17, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  );
  const q1GoalGroup = group(q1Children, { id: 'pd-q1-goal', name: 'Q1 目标拆解卡（初始隐藏）', x: 300, y: 210, width: 1320, height: 560, visible: false });
  add(p, q1GoalGroup);

  // 入场节奏：页眉 → 三列看板（进度填充）→ 热点 → OKR → 按钮 → 代码块 → API 控件 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  laneCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 150 : 140, duration: 560 });
    const laneProgress = card.children[card.children.length - 1];
    animate(laneProgress, 'barFill', { startMode: 'withPrev', delay: 0, duration: 1200 });
  });
  animate(hsRoadmap, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(okrTable, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(okrCaption, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 500 });
  animate(q1OpenBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(q1Hint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(apiBlock, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 600 });
  animate(apiCheckBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 480 });
  animate(apiToggleBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(apiStatus, 'riseIn', { startMode: 'withPrev', delay: 50, duration: 480 });
  animateFooter(footer, 100);

  richNotes(p, {
    minutes: 3,
    script:
      '路线图用三列看板区分现在、下一步与探索：现在推进工作流性能优化收尾、SSO 全量开放与数据大屏模板扩充，进度 86%；下一步安排 Q1 开放 API 公测与文档、移动端离线模式 Beta 与多语言工作区，进度 52%；探索方向包括会议纪要自动生成、跨组织协作空间与行业指标模板市场，进度 24%。鼠标移到看板右上角热点可查看排期口径：按业务影响与实现成本排序，每双周评审一次。下方 OKR 表格拆解 Q1 关键结果：月新增用户目标 70 万、当前 58 万；付费率目标 10.5%、当前 8.9%；NPS 目标 68 分、当前 62 分；开放 API 接入目标 100 家、当前 34 家。点击「展开 Q1 目标」会打开隐藏的目标拆解卡，四张目标卡分别显示 MAU、付费率、API 接入与 NPS 的进度，点击「收起」关闭。右侧代码块展示 10 行 JavaScript 接入示例，依次是引入 SDK、配置密钥与区域、查询近 12 周 DAU 并打印最新值；点击「检查 API 就绪度」会等待 700 ms 后按变量 pd_api_ready 走分支：已就绪显示绿色提示条，未就绪显示琥珀色提示条；先用「切换 API 状态」模拟就绪或准备中。右上角「API 提示音」可播放提示音，悬停按钮或操作按钮可看底部提示，按 F 键全屏。所有数据与代码均为虚构示例。',
    goal: '用三列看板、OKR 表格、隐藏目标拆解卡与开放 API 示例，讲清 Pulse 3.0 下阶段的优先级、衡量指标与接入方式。',
    points: [
      '三列看板：现在（86%）收尾工作流性能与 SSO；下一步（52%）排期 Q1 开放 API 公测、移动端离线与多语言；探索（24%）保留会议纪要、跨组织协作与行业模板市场。',
      '排期口径：按业务影响 × 实现成本排序，每双周评审一次，并根据客户反馈与数据表现动态调整优先级。',
      'Q1 OKR：月新增 70 万（58 万）、付费率 10.5%（8.9%）、NPS 68 分（62 分）、开放 API 接入 100 家（34 家），每双周复盘一次。',
      '开放 API 接入五步：引入 SDK → 配置 apiKey 与 region → 查询近 12 周 DAU → 打印最新值 → 按状态检查结果；示例为 10 行 JavaScript。',
      '条件分支演示：点击「检查 API 就绪度」先等待 700 ms，再根据 pd_api_ready 为真或假显示不同提示条；「切换 API 状态」用于切换变量真假。',
    ],
    question: '如果 Q1 只剩两周，开放 API 接入 100 家的目标还差 66 家，你会优先保哪个关键结果？为什么？',
    answer: '先保月新增用户与付费率这类直接影响现金流的增长目标，同时把开放 API 的接入目标调整为可交付的灰度范围（例如先完成 50 家重点客户联调），并在双周评审中同步风险与新的排期，避免资源分散导致三个目标都延期。',
    operation:
      '点击「展开 Q1 目标」打开隐藏目标卡，点击卡内「收起」关闭；点击「检查 API 就绪度」看等待与条件分支，点击「切换 API 状态」切换变量真假；点击右上角「API 提示音」播放提示音，双击其他操作按钮播放不同音效；点击「静音」停止播放；悬停按钮显示底部操作提示，点击空白处收起提示；按 F 键全屏。',
    transition: '路线图排期讲完，接下来进入第 10 页现场问答与数据口径，把每个数字的口径、来源和迁移步骤讲透。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 现场问答与数据口径

function buildQaPage(): Page {
  const p = page(
    'pd-qa',
    '现场问答与数据口径',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1931', angle: 140 },
    { type: 'push', duration: 560, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-qa');
  const header = addHeader(p, 'pd-qa', 'Q&A & DATA DEFINITIONS · 现场问答', '现场问答与数据口径：把每个数字讲清楚', '10', 1180);

  // 右上排序校验动态文本：随排序结果变量实时变化
  const statusText = t({
    id: 'pd-qa-status',
    name: '排序校验动态文本',
    x: 1310,
    y: 100,
    width: 500,
    height: 44,
    text: "排序校验：{{if(pd_release_order == '1', '全部正确', if(pd_release_order == '0', '顺序待调整', '待检查'))}}",
    style: { fontSize: 18, fontWeight: 600, color: C.amberSoft, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // ---------- 左列上：数据口径与来源表 ----------
  const sourceTable = table({
    id: 'pd-qa-table',
    name: '数据口径与来源表',
    x: 110,
    y: 200,
    width: 620,
    height: 258,
    columns: ['指标', '口径定义', '数据来源', '更新频率'],
    rows: [
      ['DAU', '当日完成关键动作的去重用户', '行为埋点 · 数仓', '每日'],
      ['次月留存', '上月新增用户次月仍活跃的比例', '增长看板 · 队列', '每月 3 日'],
      ['NPS', '推荐者占比减去贬损者占比', '站内满意度调研', '每季度'],
      ['可用性', '30 天成功请求 ÷ 总请求', 'APM 监控平台', '实时滚动'],
    ],
    columnWeights: [0.85, 2.1, 1.55, 0.95],
    style: {
      headerBg: '#0E2744',
      headerColor: C.cyan,
      rowBg: C.card,
      altRowBg: C.cardAlt,
      borderColor: C.line,
      borderWidth: 1,
      textColor: C.text,
      fontSize: 15,
      headerFontSize: 15,
      paddingX: 10,
      rowHeight: 46,
      headerHeight: 46,
      radius: 16,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const tableNote = t({
    id: 'pd-qa-table-note',
    name: '表格口径说明',
    x: 110,
    y: 464,
    width: 620,
    height: 30,
    text: '示例口径：正式汇报以数据团队口径文档为准，所有指标统一取自数仓 T+1 结果。',
    style: { fontSize: 15, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // ---------- 左列下：版本迁移与接入代码块 ----------
  const migrationCode = codeBlock({
    id: 'pd-qa-code',
    name: '版本迁移与接入代码块',
    x: 110,
    y: 502,
    width: 620,
    height: 362,
    language: 'javascript',
    filename: 'pulse-migrate.mjs',
    code: [
      '// Pulse 3.0 版本迁移与接入示例',
      "import { PulseClient } from '@pulse/sdk';",
      '',
      'const client = new PulseClient({ apiKey: env.PULSE_API_KEY });',
      '// 1) 导出 2.x 历史指标并映射口径',
      "const legacy = await client.legacy.export({ range: '2026' });",
      '// 2) 批量迁移看板、订阅与告警',
      "await client.migrate.run({ from: '2.x', to: '3.0' });",
      '// 3) 校验核心口径并开启开放 API 沙箱',
      "const check = await client.metrics.verify(['dau', 'retention']);",
      "console.log('迁移校验:', check.passed);",
    ].join('\n'),
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [6, 10],
    style: {
      background: C.codeBg,
      headerBg: '#0B1B33',
      headerColor: C.cyanSoft,
      textColor: '#D9F1FF',
      lineNumberColor: '#4B6B8C',
      accent: C.amber,
      fontSize: 14,
      lineHeight: 1.6,
      radius: 18,
      padding: 16,
    },
    shadow: cardShadow,
  });

  // ---------- 中列上：限时问答（倒计时 + 讨论问题） ----------
  const qaTimer = timer({
    id: 'pd-qa-timer',
    name: '90 秒限时问答倒计时',
    x: 300,
    y: 48,
    width: 238,
    height: 128,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.text, bg: '#0A1B33', borderColor: C.line, accent: C.amber, fontSize: 44, radius: 18 },
  });
  const discussCard = group(
    [
      cardBg('pd-qa-discuss-bg', '限时问答卡底板', 0, 0, 560, 220, { accent: C.amber, radius: 22, glowColor: C.amber }),
      icon({
        id: 'pd-qa-discuss-icon',
        name: '限时问答图标',
        x: 22,
        y: 12,
        width: 40,
        height: 40,
        icon: 'help',
        color: C.amber,
        strokeWidth: 2,
      }),
      t({
        id: 'pd-qa-discuss-title',
        name: '限时问答标题',
        x: 72,
        y: 12,
        width: 300,
        height: 40,
        text: '限时问答 · 90 秒',
        style: { fontSize: 25, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-qa-discuss-q',
        name: '限时问答讨论问题',
        x: 22,
        y: 56,
        width: 270,
        height: 122,
        text: '讨论问题：4 月改版后，新增用户为什么能从 7.4 万跃升到 9.8 万？请结合产品、渠道与口碑三方面作答。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.textSoft, lineHeight: 1.58, wrap: true },
      }),
      qaTimer,
      t({
        id: 'pd-qa-discuss-foot',
        name: '限时问答后续路线',
        x: 22,
        y: 188,
        width: 516,
        height: 22,
        text: '讨论后点击翻转卡核对 · 后续：口径入数据字典、双周复盘、API 接入 100 家。',
        style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ],
    { id: 'pd-qa-discuss', name: '限时问答卡', x: 754, y: 200, width: 560, height: 220 },
  );

  // ---------- 中列中下：三张 Q&A 翻转卡 ----------
  const flip1 = flip({
    id: 'pd-qa-flip-1',
    name: '翻转卡片 · 增长归因',
    x: 754,
    y: 436,
    width: 560,
    height: 212,
    radius: 20,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: 'Q1 · 增长归因',
      body: '4 月新增用户从 7.4 万升到 9.8 万，增长主要来自哪些动作？\n先小组讨论 30 秒，再点击翻面核对。',
      background: '#0D213C',
      color: C.text,
      accent: C.amber,
    },
    back: {
      title: '参考要点 · 增长归因',
      body: '① 产品：新工作台降低上手门槛，首日激活率提升；\n② 渠道：内容种草与老带新贡献主要新增；\n③ 口碑：NPS 升到 62 分，自然推荐持续放大。',
      background: '#0A2B3A',
      color: C.text,
      accent: C.green,
    },
    shadow: cardShadow,
  });
  const flip2 = flip({
    id: 'pd-qa-flip-2',
    name: '翻转卡片 · 投放拐点',
    x: 754,
    y: 660,
    width: 560,
    height: 204,
    radius: 20,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: 'Q2 · 投放拐点',
      body: '第二季度预算收紧，为什么仍建议加码内容种草与老带新？\n请用 CAC / LTV 的口径回答。',
      background: '#101F3E',
      color: C.text,
      accent: C.amber,
    },
    back: {
      title: '参考要点 · 投放拐点',
      body: '① 应用商店与搜索广告 CAC 偏高，ROI 已低于 2.0；\n② 建议把预算转向内容种草与老带新；\n③ 老带新 LTV/CAC 达 9.0，效率最高。',
      background: '#1B1745',
      color: C.text,
      accent: C.purpleSoft,
    },
    shadow: cardShadow,
  });

  // ---------- 右列上：发布与迁移步骤排序 ----------
  const sortItems = [
    { id: 'pd-qa-sort-1', text: '冻结版本与变更清单' },
    { id: 'pd-qa-sort-2', text: '备份历史数据与配置' },
    { id: 'pd-qa-sort-3', text: '灰度 10% 内部验证' },
    { id: 'pd-qa-sort-4', text: '全量迁移并校验口径' },
    { id: 'pd-qa-sort-5', text: '复盘归档与客户回访' },
  ];
  const releaseSort = sortable({
    id: 'pd-qa-sort',
    name: '发布与迁移步骤排序',
    x: 1338,
    y: 200,
    width: 472,
    height: 420,
    prompt: '发布与迁移步骤，请按正确顺序排列',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'pd_release_order',
    explanation: '顺序要点：先冻结备份，再灰度验证，最后全量迁移与复盘。',
    correctText: '排序正确！发布与迁移流程已掌握。',
    wrongText: '顺序还不对：先冻结与备份，再灰度验证与全量迁移。',
    style: {
      promptColor: C.text,
      itemBg: '#0D213C',
      itemBorder: C.line,
      itemTextColor: C.text,
      activeBg: '#12304F',
      activeBorder: C.cyan,
      correctColor: C.green,
      wrongColor: '#F87171',
      accent: C.cyan,
      fontSize: 18,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // ---------- 右列下：Q3 翻转卡 ----------
  const flip3 = flip({
    id: 'pd-qa-flip-3',
    name: '翻转卡片 · 数据口径',
    x: 1338,
    y: 636,
    width: 472,
    height: 228,
    radius: 20,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: 'Q3 · 数据口径',
      body: '同一张看板里两份周报的 DAU 不一致，应该以哪份为准？如何避免再次发生？',
      background: '#0D213C',
      color: C.text,
      accent: C.cyan,
    },
    back: {
      title: '答案：一套口径、一个来源',
      body: '① 指标口径写入数据字典并标注来源；\n② 看板只引用数仓 T+1 的统一结果；\n③ 每双周核对异常波动并同步口径变更。',
      background: '#0A2B3A',
      color: C.text,
      accent: C.cyan,
    },
    shadow: cardShadow,
  });

  // ---------- 底部按钮条：提示音 / 停音 / 全屏 / 重置 / 返回 ----------
  const soundBtn = btn({
    id: 'pd-qa-sound',
    name: '现场提示音按钮',
    x: 110,
    y: 880,
    width: 150,
    height: 52,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.cyan,
      hoverBackground: C.cyanSoft,
      textColor: C.cyanInk,
      fontSize: 20,
      fontWeight: 700,
      radius: 26,
      borderColor: C.cyan,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  const hushBtn = btn({
    id: 'pd-qa-hush',
    name: '停止音效按钮',
    x: 272,
    y: 880,
    width: 156,
    height: 52,
    label: '停止音效',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.text,
      fontSize: 19,
      fontWeight: 600,
      radius: 26,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 12,
    },
  });
  const fullBtn = btn({
    id: 'pd-qa-fullscreen',
    name: '现场全屏按钮',
    x: 440,
    y: 880,
    width: 146,
    height: 52,
    label: '全屏',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.text,
      fontSize: 19,
      fontWeight: 600,
      radius: 26,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 12,
    },
  });
  const resetBtn = btn({
    id: 'pd-qa-reset',
    name: '重置本页按钮',
    x: 598,
    y: 880,
    width: 168,
    height: 52,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.amberSoft,
      fontSize: 19,
      fontWeight: 600,
      radius: 26,
      borderColor: C.amber,
      borderWidth: 2,
      paddingX: 12,
    },
  });
  const backBtn = btn({
    id: 'pd-qa-back',
    name: '返回大屏按钮',
    x: 778,
    y: 880,
    width: 180,
    height: 52,
    label: '返回大屏',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A2F52',
      textColor: C.text,
      fontSize: 20,
      fontWeight: 600,
      radius: 26,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 14,
    },
  });
  const qaTip = t({
    id: 'pd-qa-tip',
    name: '现场问答操作提示（初始隐藏）',
    x: 974,
    y: 888,
    width: 460,
    height: 36,
    visible: false,
    text: '快捷键 F 全屏 · 1 返回大屏 · 2 显示/隐藏提示',
    style: { fontSize: 16, fontWeight: 500, color: C.amberSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 按钮交互：提示音、停止音效、全屏、重置本页、返回大屏
  interact(soundBtn, 'click', [act.audio('pulse-sfx-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-sparkle', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-qa-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  addHoverTip(hushBtn, 'pd-qa-tip');
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.fullscreen(true)]);
  addPressFeel(fullBtn);
  addHoverTip(fullBtn, 'pd-qa-tip');
  interact(resetBtn, 'click', [act.setVar('pd_release_order', ''), act.resetPage()]);
  addHoverTip(resetBtn, 'pd-qa-tip');
  interact(backBtn, 'click', [act.goto('pd-kpi')]);
  interact(backBtn, 'doubleClick', [act.audio('pulse-sfx-sparkle', false)]);
  addHoverTip(backBtn, 'pd-qa-tip');

  // 页面级交互：进入展示提示，F 全屏，1 返回大屏，2 切换提示，点击空白处收起
  interact(p, 'pageEnter', [act.wait(500), act.show('pd-qa-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('pd-kpi')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('pd-qa-tip', 'fade')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('pd-qa-tip', 'fade')]);

  add(p, sourceTable, tableNote, migrationCode, discussCard, flip1, flip2, releaseSort, flip3, soundBtn, hushBtn, fullBtn, resetBtn, backBtn, qaTip);
  const footer = addFooterNav(p, 'pd-qa', { prevId: 'pd-roadmap', nextId: 'pd-summary', nextLabel: '进入总结', nextHint: '下一节 · 总结与行动' });

  // 入场节奏：页眉 → 状态文本 → 口径表与代码 → 限时问答与翻转卡 → 排序与按钮条 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(statusText, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(sourceTable, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 480 });
  animate(migrationCode, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(discussCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(flip1, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(flip2, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(releaseSort, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(flip3, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 480 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(backBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animateFooter(footer, 100);

  richNotes(p, {
    minutes: 4,
    script:
      '本页是「现场问答与数据口径」互动页，节奏是「先看口径、再限时讨论、最后翻卡核对」。左侧上方是数据口径与来源表：DAU 口径为当日完成一次关键动作的去重用户，来源行为埋点数仓，每日更新；次月留存为上月新增用户次月仍活跃的比例，来自增长看板队列，每月 3 日更新；NPS 为推荐者占比减去贬损者占比，来自站内满意度调研，每季度更新；可用性为 30 天成功请求除以总请求，来自 APM 监控平台，实时滚动。表格下方是版本迁移与接入代码片段 pulse-migrate.mjs，依次导出 2.x 历史指标、批量迁移看板订阅与告警、校验核心口径并开启开放 API 沙箱。中列上方是 90 秒限时问答：讨论 4 月改版后新增用户为什么能从 7.4 万跃升到 9.8 万，请从产品、渠道与口碑三方面作答，倒计时结束后分享观点，再点击翻转卡核对要点。中列两张翻转卡分别对应增长归因与投放拐点，右侧还有一张数据口径翻转卡，回答两份周报 DAU 不一致时以哪份为准。右上方排序题要求把发布与迁移步骤按正确顺序排列：冻结版本与变更清单、备份历史数据与配置、灰度 10% 内部验证、全量迁移并校验口径、复盘归档与客户回访；右上的排序校验文本会根据变量实时显示「全部正确」「顺序待调整」或「待检查」。底部按钮条依次是提示音、停止音效、全屏、重置本页与返回大屏，并支持 F 全屏、1 返回大屏、2 显示或隐藏提示。',
    goal: '通过口径表、迁移代码、限时问答、翻转卡与步骤排序，掌握核心指标的统一口径，并能现场回答增长归因、投放拐点与数据一致性问题。',
    points: [
      '数据口径四要素：指标、口径定义、数据来源、更新频率；正式汇报以数据团队口径文档为准，指标统一取自数仓 T+1 结果。',
      '迁移三步走：导出 2.x 历史指标并映射口径 → 批量迁移看板、订阅与告警 → 校验核心口径并开启开放 API 沙箱。',
      '限时问答：4 月新增从 7.4 万升到 9.8 万，可从产品降低上手门槛、内容种草与老带新渠道、NPS 62 分口碑放大三方面归因。',
      '发布与迁移正确顺序：冻结版本与变更清单 → 备份历史数据与配置 → 灰度 10% 内部验证 → 全量迁移并校验口径 → 复盘归档与客户回访。',
      '讨论后的后续路线：指标口径写入数据字典、双周复盘异常波动、Q1 开放 API 接入 100 家客户。',
    ],
    question: '如果两份周报的 DAU 相差 8%，现场应该先查什么，再对外解释？',
    answer: '先核对口径与数据来源：确认是否同一统计时区、同一去重规则、是否都取自数仓 T+1 结果；再让数据团队给出差异拆解，统一口径后同步更新数据字典与看板，最后对内外说明修正后的数字。',
    operation:
      '点击「提示音」听提示音（双击播报更亮的音效），「停止音效」立即停止播放；点击「全屏」切换全屏，双击退出全屏；点击「重置本页」清空排序变量并重建本页；点击「返回大屏」跳回第 3 页核心 KPI；拖动排序后观察右上角校验文本变化；点击翻转卡查看参考答案；启动 90 秒倒计时后组织讨论；按 F 全屏、按 1 返回大屏、按 2 显示或隐藏提示，点击空白处收起提示。',
    transition: '问答与口径都对齐后，我们进入最后一页总结与行动号召，用三句话带走今天的全部内容。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 总结与行动号召

function buildSummaryPage(): Page {
  const p = page(
    'pd-summary',
    '总结与行动号召',
    { type: 'gradient', color: C.bgDeep, color2: '#0B1830', angle: 135 },
    { type: 'zoom', duration: 620, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-summary');
  const header = addHeader(p, 'pd-summary', 'SUMMARY & CALL TO ACTION · 总结', '总结与行动号召：让 Pulse 3.0 的价值持续放大', '11', 1400);

  // 三个行动项卡片
  const actions = [
    {
      id: 'pd-summary-action-1',
      index: '01',
      title: '体验守门人',
      iconName: 'shield',
      accent: C.cyan,
      body: '把 99.98% 可用性与 P95 150 ms 写进每周值班看板，问题 24 小时内完成闭环。',
      tag: '本周启动 · 体验团队',
    },
    {
      id: 'pd-summary-action-2',
      index: '02',
      title: '增长放大器',
      iconName: 'rocket',
      accent: C.purpleSoft,
      body: '围绕 18 万投放效率拐点优化渠道组合，联合产品冲刺 Q1 月活 160 万。',
      tag: 'Q1 推进 · 增长团队',
    },
    {
      id: 'pd-summary-action-3',
      index: '03',
      title: '生态连接者',
      iconName: 'share',
      accent: C.green,
      body: 'Q1 完成 100 家开放 API 接入，把 Pulse 3.0 嵌入更多伙伴的真实工作流。',
      tag: '双周迭代 · 生态团队',
    },
  ] as const;

  const actionCards: GroupNode[] = actions.map((item, index) => {
    const x = 110 + index * 580;
    return group(
      [
        cardBg(`${item.id}-bg`, '行动项卡底板', 0, 0, 540, 286, { accent: item.accent, radius: 22, glowColor: item.accent }),
        shape('rect', { id: `${item.id}-accent`, name: '行动项强调条', x: 28, y: 26, width: 6, height: 52, radius: 3, fill: { type: 'solid', color: item.accent } }),
        icon({
          id: `${item.id}-icon`,
          name: '行动项图标',
          x: 50,
          y: 26,
          width: 52,
          height: 52,
          icon: item.iconName,
          color: item.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: item.accent, opacity: 0.14 },
          radius: 15,
        }),
        t({
          id: `${item.id}-title`,
          name: '行动项标题',
          x: 118,
          y: 24,
          width: 330,
          height: 44,
          text: item.title,
          style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
        t({
          id: `${item.id}-index`,
          name: '行动项序号',
          x: 460,
          y: 28,
          width: 56,
          height: 36,
          text: item.index,
          style: { fontFamily: MONO, fontSize: 24, fontWeight: 700, color: C.textFaint, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
        shape('rect', { id: `${item.id}-rule`, name: '行动项分隔线', x: 28, y: 94, width: 484, height: 1.5, fill: { type: 'solid', color: C.line, opacity: 0.9 } }),
        t({
          id: `${item.id}-body`,
          name: '行动项正文',
          x: 28,
          y: 110,
          width: 484,
          height: 108,
          text: item.body,
          style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.65, wrap: true },
        }),
        t({
          id: `${item.id}-tag`,
          name: '行动项标签',
          x: 28,
          y: 230,
          width: 484,
          height: 34,
          text: item.tag,
          style: { fontSize: 18, fontWeight: 600, color: item.accent, valign: 'middle', lineHeight: 1.3, wrap: false },
        }),
      ],
      { id: item.id, name: `行动项 · ${item.title}`, x, y: 204, width: 540, height: 286 },
    );
  });

  // Q1 北极星目标数字条
  const goalsGroup = group(
    [
      cardBg('pd-summary-goals-bg', '北极星目标底板', 0, 0, 1700, 204, { accent: C.line, radius: 24 }),
      shape('rect', { id: 'pd-summary-goals-accent', name: '目标条强调线', x: 28, y: 28, width: 6, height: 148, radius: 3, fill: { type: 'linear', color: C.cyan, color2: C.purple, angle: 90 } }),
      t({
        id: 'pd-summary-goals-title',
        name: '北极星目标标题',
        x: 52,
        y: 26,
        width: 360,
        height: 42,
        text: 'Q1 北极星目标',
        style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: 'pd-summary-goals-sub',
        name: '北极星目标说明',
        x: 52,
        y: 82,
        width: 336,
        height: 86,
        text: '三个数字，衡量我们是否真正把价值交付给用户。',
        style: { fontSize: 20, fontWeight: 400, color: C.textSoft, lineHeight: 1.65, wrap: true },
      }),
      shape('rect', { id: 'pd-summary-goals-div-1', name: '目标竖分隔线', x: 420, y: 32, width: 2, height: 140, fill: { type: 'solid', color: C.line } }),
      shape('rect', { id: 'pd-summary-goals-div-2', name: '目标竖分隔线', x: 850, y: 40, width: 2, height: 124, fill: { type: 'solid', color: C.line } }),
      shape('rect', { id: 'pd-summary-goals-div-3', name: '目标竖分隔线', x: 1260, y: 40, width: 2, height: 124, fill: { type: 'solid', color: C.line } }),
    ],
    { id: 'pd-summary-goals', name: 'Q1 北极星目标条', x: 110, y: 514, width: 1700, height: 204 },
  );
  const goalStats = [
    { id: 'pd-summary-goal-1', x: 470, value: '160 万', to: 160, suffix: ' 万', color: C.cyan, label: 'Q1 月活用户目标', note: '当前 128 万 · 进度 80%' },
    { id: 'pd-summary-goal-2', x: 880, value: '100 家', to: 100, suffix: ' 家', color: C.green, label: '开放 API 接入目标', note: '当前 34 家 · 进度 34%' },
    { id: 'pd-summary-goal-3', x: 1290, value: '68 分', to: 68, suffix: ' 分', color: C.amber, label: 'NPS 目标', note: '当前 62 分 · 进度 91%' },
  ] as const;
  const goalValues: TextNode[] = [];
  goalStats.forEach((goal) => {
    const valueNode = t({
      id: `${goal.id}-value`,
      name: '北极星目标数字',
      x: goal.x,
      y: 26,
      width: 360,
      height: 84,
      text: goal.value,
      counter: { from: 0, to: goal.to, decimals: 0, separator: false, prefix: '', suffix: goal.suffix },
      style: { fontFamily: MONO, fontSize: 60, fontWeight: 700, color: goal.color, valign: 'middle', lineHeight: 1.12, wrap: false },
    });
    goalValues.push(valueNode);
    // 子节点坐标是相对分组原点（110, 514）的坐标，与列分隔线 420 / 850 / 1260 对齐
    valueNode.x = goal.x;
    valueNode.y = 26;
    const labelNode = t({
      id: `${goal.id}-label`,
      name: '北极星目标名称',
      x: goal.x,
      y: 120,
      width: 360,
      height: 30,
      text: goal.label,
      style: { fontSize: 21, fontWeight: 600, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false },
    });
    const noteNode = t({
      id: `${goal.id}-note`,
      name: '北极星目标当前进度',
      x: goal.x,
      y: 158,
      width: 360,
      height: 26,
      text: goal.note,
      style: { fontSize: 17, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
    });
    goalsGroup.children.push(valueNode, labelNode, noteNode);
  });
  const closing = t({
    id: 'pd-summary-closing',
    name: '收束金句',
    x: 110,
    y: 748,
    width: 1700,
    height: 64,
    text: '让每一次更新，都被看见；让每一个数字，都有下一步行动。',
    style: { fontSize: 38, fontWeight: 700, color: C.text, align: 'center', valign: 'middle', letterSpacing: 1, lineHeight: 1.35, wrap: false },
  });
  const subNote = t({
    id: 'pd-summary-subnote',
    name: '示例数据说明',
    x: 110,
    y: 816,
    width: 1700,
    height: 28,
    text: 'Pulse 3.0 产品更新与运营数据大屏 · 11 页演示覆盖版本更新、运营数据、增长模拟、现场问答与行动号召，所有数据均为虚构示例，可在编辑器中替换为真实业务数据',
    style: { fontSize: 18, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  const replayBtn = btn({
    id: 'pd-summary-replay',
    name: '重新播放按钮',
    x: 110,
    y: 938,
    width: 260,
    height: 64,
    label: '重新播放',
    icon: 'rotate',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cyan,
      hoverBackground: C.cyanSoft,
      textColor: C.cyanInk,
      fontSize: 25,
      fontWeight: 700,
      radius: 32,
      borderColor: C.cyan,
      borderWidth: 0,
      paddingX: 26,
    },
  });
  interact(replayBtn, 'click', [act.restart()]);

  const coverBtn = btn({
    id: 'pd-summary-cover',
    name: '回到封面按钮',
    x: 390,
    y: 938,
    width: 260,
    height: 64,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.text,
      fontSize: 24,
      fontWeight: 600,
      radius: 32,
      borderColor: C.amber,
      borderWidth: 2,
      paddingX: 24,
    },
  });
  interact(coverBtn, 'click', [act.first()]);

  // 通关提示音 / 静音 + 隐藏操作提示
  const soundBtn = btn({
    id: 'pd-summary-sound',
    name: '通关提示音按钮',
    x: 1340,
    y: 938,
    width: 210,
    height: 64,
    label: '通关提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E2240',
      hoverBackground: '#17375E',
      textColor: C.cyanSoft,
      fontSize: 23,
      fontWeight: 600,
      radius: 32,
      borderColor: C.cyan,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  const hushBtn = btn({
    id: 'pd-summary-hush',
    name: '总结页静音按钮',
    x: 1566,
    y: 938,
    width: 200,
    height: 64,
    label: '停止音效',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#12203A',
      hoverBackground: '#1A2F52',
      textColor: C.textSoft,
      fontSize: 22,
      fontWeight: 600,
      radius: 32,
      borderColor: '#2A4B73',
      borderWidth: 2,
      paddingX: 16,
    },
  });
  const summaryTip = t({
    id: 'pd-summary-tip',
    name: '总结页操作提示（初始隐藏）',
    x: 110,
    y: 876,
    width: 1680,
    height: 36,
    visible: false,
    text: '提示：双击「通关提示音」播放星光音效 · 点击「重新播放」重置变量并重播 · 按 F 键全屏 · 按 R 键重新播放 · 共 11 页 · 双击「回到封面」播放星光音效 · 点击空白处收起提示',
    style: { fontSize: 16, fontWeight: 500, color: C.amberSoft, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(soundBtn, 'click', [act.audio('pulse-sfx-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('pulse-sfx-sparkle', false)]);
  addPressFeel(soundBtn);
  addHoverTip(soundBtn, 'pd-summary-tip');
  interact(hushBtn, 'click', [act.stopAudio()]);
  interact(hushBtn, 'doubleClick', [act.audio('pulse-sfx-chime', false)]);
  addHoverTip(hushBtn, 'pd-summary-tip');
  addHoverTip(replayBtn, 'pd-summary-tip');
  addPressFeel(replayBtn);
  addHoverTip(coverBtn, 'pd-summary-tip');
  addPressFeel(coverBtn);
  addDoubleSound(coverBtn, 'pulse-sfx-sparkle');
  interact(p, 'pageEnter', [act.wait(1200), act.show('pd-summary-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('pd-summary-tip', 'fade')]);

  const hint = t({
    id: 'pd-summary-hint',
    name: '操作提示',
    x: 700,
    y: 954,
    width: 620,
    height: 32,
    text: '「重新播放」重置变量并从封面开始 · 「回到封面」回到第 1 页',
    style: { fontSize: 19, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const footer = t({
    id: 'pd-summary-footer',
    name: '页脚说明',
    x: 110,
    y: 1010,
    width: 800,
    height: 30,
    text: 'Pulse 3.0 · 示例数据 · 产品更新与运营数据大屏',
    style: { fontSize: 17, fontWeight: 500, color: C.textFaint, letterSpacing: 1, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 结尾星光粒子：自动播放并持续循环
  const sparkles = effect({
    id: 'pd-summary-sparkles',
    name: '总结页星光粒子',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.cyan, C.purpleSoft, C.green, C.amber],
    count: 50,
    speed: 0.8,
    size: 0.9,
    loop: true,
    autoPlay: true,
  });

  add(p, ...actionCards, goalsGroup, closing, subNote, replayBtn, coverBtn, soundBtn, hushBtn, hint, footer, sparkles, summaryTip);

  // 入场节奏：页眉 → 三个行动项 → 北极星目标与数字滚动 → 金句 → 按钮 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(hushBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 500 });
  actionCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 150 : 110, duration: 560 });
    animate(card, 'hoverLift', { startMode: 'delay', delay: 0 });
  });
  animate(goalsGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 600 });
  goalValues.forEach((valueNode, index) => {
    animate(valueNode, 'counterUp', { startMode: 'withPrev', delay: index === 0 ? 80 : 100, duration: 1400 });
  });
  animate(closing, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 600 });
  animate(subNote, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(replayBtn, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 500 });
  animate(coverBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 500 });

  richNotes(p, {
    minutes: 1.5,
    script:
      '最后落到三个行动项：体验守门人守住 99.98% 可用性与 P95 150 ms，把问题 24 小时内闭环；增长放大器围绕 18 万投放效率拐点优化渠道组合，冲刺 Q1 月活 160 万；生态连接者推进 Q1 完成 100 家开放 API 接入。中间目标数字滚动展示 Q1 北极星目标：月活 160 万、API 接入 100 家、NPS 68 分，与前面 KPI 和路线图一一呼应。点击「重新播放」会重置全部变量并从封面开始放映，点击「回到封面」回到第 1 页；右下角「通关提示音」播放提示音，双击播放星光音效，点击「停止音效」立即停止。页面 sparkles 星光与示例数据说明提醒观众这是一套虚构演示模板。',
    goal: '用三个行动项与 Q1 北极星目标收束全场，并给出重新播放、回到封面、提示音等会后演示操作。',
    points: [
      '行动项一「体验守门人」：把 99.98% 可用性与 P95 150 ms 写进每周值班看板，问题 24 小时内闭环。',
      '行动项二「增长放大器」：围绕 18 万投放效率拐点优化渠道组合，联合产品冲刺 Q1 月活 160 万。',
      '行动项三「生态连接者」：Q1 完成 100 家开放 API 接入，把 Pulse 3.0 嵌入伙伴的真实工作流。',
      'Q1 北极星目标：月活 160 万（当前 128 万）、开放 API 100 家（当前 34 家）、NPS 68 分（当前 62 分）。',
      '会后操作：重新播放会重置变量并回到封面；回到封面仅跳第 1 页；提示音、静音、F 全屏与 R 重新播放均可现场使用。',
    ],
    question: '回到团队后，三个行动项里你所在的小组本周先动哪一项？用什么数字验收？',
    answer: '体验守门人通常最先启动：本周把可用性与 P95 响应写进值班看板并建立 24 小时闭环记录，用周报中的可用性百分比与问题闭环率验收；增长与生态行动项随后按双周节奏推进。',
    operation:
      '点击「通关提示音」播放提示音（双击播放星光音效），点击「停止音效」停止播放；点击「重新播放」重置变量并从封面重播，点击「回到封面」跳到第 1 页；悬停任意按钮显示底部隐藏提示，点击空白处收起；按 F 键全屏，按 R 键重新播放。',
    transition: '整套演示到此结束，感谢观看；如需重讲，可点击「重新播放」或从封面重新开始。',
  });
  return p;
}

// ---------------------------------------------------------------- 内嵌原创素材

/** 原创插画：Pulse 3.0 深空指挥中心（880×420，深蓝底 + 品牌脉冲标志 + 运营雷达 + 信号灯） */
const PULSE_COMMAND_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="880" height="420" viewBox="0 0 880 420" font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
  <defs>
    <linearGradient id="pcmd-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#06101F"/>
      <stop offset="0.55" stop-color="#0A1931"/>
      <stop offset="1" stop-color="#0D2546"/>
    </linearGradient>
    <linearGradient id="pcmd-bar" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#8B5CF6"/>
      <stop offset="1" stop-color="#22D3EE"/>
    </linearGradient>
    <linearGradient id="pcmd-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#22D3EE"/>
      <stop offset="1" stop-color="#8B5CF6"/>
    </linearGradient>
    <radialGradient id="pcmd-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#22D3EE" stop-opacity="0.3"/>
      <stop offset="1" stop-color="#22D3EE" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pcmd-glow2" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#8B5CF6" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="1" y="1" width="878" height="418" rx="28" fill="url(#pcmd-bg)" stroke="#1D3A5C" stroke-width="2"/>
  <g stroke="#2A4B73" stroke-width="1" opacity="0.18">
    <line x1="80" y1="10" x2="80" y2="410"/>
    <line x1="160" y1="10" x2="160" y2="410"/>
    <line x1="240" y1="10" x2="240" y2="410"/>
    <line x1="320" y1="10" x2="320" y2="410"/>
    <line x1="400" y1="10" x2="400" y2="410"/>
    <line x1="480" y1="10" x2="480" y2="410"/>
    <line x1="560" y1="10" x2="560" y2="410"/>
    <line x1="640" y1="10" x2="640" y2="410"/>
    <line x1="720" y1="10" x2="720" y2="410"/>
    <line x1="800" y1="10" x2="800" y2="410"/>
    <line x1="10" y1="70" x2="870" y2="70"/>
    <line x1="10" y1="140" x2="870" y2="140"/>
    <line x1="10" y1="210" x2="870" y2="210"/>
    <line x1="10" y1="280" x2="870" y2="280"/>
    <line x1="10" y1="350" x2="870" y2="350"/>
  </g>
  <circle cx="520" cy="250" r="190" fill="url(#pcmd-glow)"/>
  <circle cx="120" cy="160" r="122" fill="url(#pcmd-glow2)"/>
  <g fill="#67E8F9" opacity="0.55">
    <circle cx="388" cy="46" r="1.6"/>
    <circle cx="648" cy="42" r="1.4"/>
    <circle cx="824" cy="62" r="1.6"/>
    <circle cx="332" cy="118" r="1.2"/>
    <circle cx="42" cy="142" r="1.4"/>
    <circle cx="616" cy="374" r="1.3"/>
  </g>
  <g>
    <rect x="28" y="22" width="264" height="34" rx="17" fill="#0E2240" stroke="#22D3EE" stroke-opacity="0.7"/>
    <circle cx="47" cy="39" r="4" fill="#34D399"/>
    <text x="60" y="44" font-size="13.5" fill="#67E8F9">Pulse 3.0 · 深空指挥中心</text>
    <text x="852" y="44" font-size="11" letter-spacing="2" fill="#5F7FA3" text-anchor="end">OPERATIONS COMMAND</text>
  </g>
  <g>
    <circle cx="120" cy="160" r="62" fill="none" stroke="#22D3EE" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="5 7"/>
    <circle cx="120" cy="160" r="48" fill="#0B1B33" stroke="url(#pcmd-ring)" stroke-width="4"/>
    <circle cx="120" cy="160" r="30" fill="#22D3EE" fill-opacity="0.12"/>
    <polyline points="92,160 106,160 113,145 121,176 129,150 135,160 148,160" fill="none" stroke="#22D3EE" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="168" cy="124" r="5" fill="#A78BFA"/>
    <circle cx="78" cy="196" r="4" fill="#34D399"/>
    <text x="198" y="152" font-size="40" font-weight="700" fill="#EAF6FF">Pulse 3.0</text>
    <text x="200" y="186" font-size="15" fill="#A8C4DE">产品更新与运营数据大屏</text>
    <text x="200" y="222" font-size="13" fill="#7C9AB8">实时协作 · 数据洞察 · 开放生态</text>
  </g>
  <g>
    <rect x="420" y="72" width="132" height="68" rx="12" fill="#0D213C" stroke="#1D3A5C"/>
    <rect x="420" y="72" width="4" height="68" rx="2" fill="#34D399"/>
    <text x="436" y="95" font-size="12" fill="#A8C4DE">可用性</text>
    <text x="436" y="125" font-size="22" font-weight="700" font-family="'Cascadia Code', Consolas, monospace" fill="#34D399">99.98%</text>
    <rect x="560" y="72" width="132" height="68" rx="12" fill="#0D213C" stroke="#1D3A5C"/>
    <rect x="560" y="72" width="4" height="68" rx="2" fill="#22D3EE"/>
    <text x="576" y="95" font-size="12" fill="#A8C4DE">P95 响应</text>
    <text x="576" y="125" font-size="22" font-weight="700" font-family="'Cascadia Code', Consolas, monospace" fill="#22D3EE">150 ms</text>
    <rect x="700" y="72" width="152" height="68" rx="12" fill="#0D213C" stroke="#1D3A5C"/>
    <rect x="700" y="72" width="4" height="68" rx="2" fill="#FBBF24"/>
    <text x="716" y="95" font-size="12" fill="#A8C4DE">月活用户</text>
    <text x="716" y="125" font-size="22" font-weight="700" font-family="'Cascadia Code', Consolas, monospace" fill="#FBBF24">128 万</text>
  </g>
  <g>
    <rect x="28" y="244" width="260" height="140" rx="14" fill="#0B1B33" stroke="#1D3A5C"/>
    <text x="44" y="270" font-size="13" fill="#A8C4DE">近 6 周新增用户（万）</text>
    <line x1="44" y1="362" x2="272" y2="362" stroke="#1D3A5C" stroke-width="1.2"/>
    <rect x="48" y="332" width="22" height="30" rx="4" fill="url(#pcmd-bar)" opacity="0.7"/>
    <rect x="86" y="318" width="22" height="44" rx="4" fill="url(#pcmd-bar)" opacity="0.76"/>
    <rect x="124" y="306" width="22" height="56" rx="4" fill="url(#pcmd-bar)" opacity="0.82"/>
    <rect x="162" y="292" width="22" height="70" rx="4" fill="url(#pcmd-bar)" opacity="0.88"/>
    <rect x="200" y="280" width="22" height="82" rx="4" fill="url(#pcmd-bar)" opacity="0.94"/>
    <rect x="238" y="266" width="22" height="96" rx="4" fill="url(#pcmd-bar)"/>
    <text x="249" y="258" font-size="11" fill="#67E8F9" text-anchor="middle">9.8</text>
    <text x="59" y="376" font-size="9.5" fill="#5F7FA3" text-anchor="middle">W1</text>
    <text x="249" y="376" font-size="9.5" fill="#5F7FA3" text-anchor="middle">W6</text>
  </g>
  <g>
    <circle cx="520" cy="250" r="92" fill="#0A1B33" fill-opacity="0.55" stroke="#22D3EE" stroke-opacity="0.5" stroke-width="1.6" stroke-dasharray="6 6"/>
    <circle cx="520" cy="250" r="64" fill="none" stroke="#2A4B73" stroke-width="1.4"/>
    <circle cx="520" cy="250" r="36" fill="none" stroke="#2A4B73" stroke-width="1.4"/>
    <line x1="428" y1="250" x2="612" y2="250" stroke="#1D3A5C" stroke-width="1.2"/>
    <line x1="520" y1="158" x2="520" y2="342" stroke="#1D3A5C" stroke-width="1.2"/>
    <path d="M520 250 L520 158 A92 92 0 0 1 606 206 Z" fill="#22D3EE" opacity="0.13"/>
    <line x1="520" y1="250" x2="606" y2="206" stroke="#67E8F9" stroke-width="2" opacity="0.85"/>
    <circle cx="520" cy="250" r="4" fill="#67E8F9"/>
    <circle cx="566" cy="218" r="5" fill="#34D399"/>
    <text x="576" y="214" font-size="12" fill="#A7F3D0">增长</text>
    <circle cx="476" cy="286" r="5" fill="#FBBF24"/>
    <text x="446" y="306" font-size="11.5" fill="#FDE68A">留存</text>
    <circle cx="498" cy="232" r="4" fill="#A78BFA"/>
    <text x="468" y="226" font-size="11.5" fill="#C4B5FD" text-anchor="end">协作</text>
    <circle cx="554" cy="284" r="4" fill="#22D3EE"/>
    <text x="562" y="296" font-size="11.5" fill="#67E8F9">性能</text>
    <text x="520" y="362" font-size="13" fill="#A8C4DE" text-anchor="middle">实时运营雷达</text>
  </g>
  <g>
    <rect x="668" y="166" width="184" height="218" rx="14" fill="#0B1B33" stroke="#1D3A5C"/>
    <text x="684" y="192" font-size="13.5" font-weight="700" fill="#67E8F9">今日信号灯</text>
    <circle cx="690" cy="216" r="4.5" fill="#34D399"/>
    <text x="702" y="221" font-size="12.5" fill="#EAF6FF">发布稳定</text>
    <circle cx="690" cy="246" r="4.5" fill="#34D399"/>
    <text x="702" y="251" font-size="12.5" fill="#EAF6FF">体验达标</text>
    <circle cx="690" cy="276" r="4.5" fill="#FBBF24"/>
    <text x="702" y="281" font-size="12.5" fill="#EAF6FF">观察留存</text>
    <line x1="684" y1="300" x2="836" y2="300" stroke="#1D3A5C" stroke-width="1.2"/>
    <text x="684" y="326" font-size="11.5" fill="#FBBF24">Q1：API 接入 100 家</text>
    <text x="684" y="348" font-size="11.5" fill="#A8C4DE">本月重点：扩模板</text>
    <rect x="684" y="360" width="152" height="8" rx="4" fill="#12304F"/>
    <rect x="684" y="360" width="108" height="8" rx="4" fill="#22D3EE"/>
  </g>
  <text x="852" y="400" font-size="11" fill="#5F7FA3" text-anchor="end">虚构示例数据 · 仅用于演示</text>
</svg>
`;

/** 原创插画：增长飞轮示意（800×256，拉新→激活→留存→变现→推荐 五环节闭环） */
const PULSE_FLYWHEEL_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="256" viewBox="0 0 800 256" font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
  <defs>
    <linearGradient id="pfw-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#07162C"/>
      <stop offset="1" stop-color="#0C2242"/>
    </linearGradient>
    <radialGradient id="pfw-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#22D3EE" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#22D3EE" stop-opacity="0"/>
    </radialGradient>
    <marker id="pfw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 Z" fill="#67E8F9"/>
    </marker>
  </defs>
  <rect x="1" y="1" width="798" height="254" rx="24" fill="url(#pfw-bg)" stroke="#1D3A5C" stroke-width="2"/>
  <circle cx="400" cy="126" r="132" fill="url(#pfw-glow)"/>
  <ellipse cx="400" cy="126" rx="320" ry="80" fill="none" stroke="#1D3A5C" stroke-width="1.2" stroke-dasharray="3 9" opacity="0.7"/>
  <g fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round" opacity="0.82">
    <path d="M135 171 A320 80 0 0 1 80 129" marker-end="url(#pfw-arrow)"/>
    <path d="M148 77 A320 80 0 0 1 291 51" marker-end="url(#pfw-arrow)"/>
    <path d="M509 51 A320 80 0 0 1 652 77" marker-end="url(#pfw-arrow)"/>
    <path d="M720 129 A320 80 0 0 1 665 171" marker-end="url(#pfw-arrow)"/>
    <path d="M488 203 A320 80 0 0 1 312 203" marker-end="url(#pfw-arrow)"/>
  </g>
  <g>
    <rect x="20" y="18" width="210" height="26" rx="13" fill="#0E2240" stroke="#22D3EE" stroke-opacity="0.7"/>
    <text x="34" y="36" font-size="12" fill="#67E8F9">增长飞轮 · GROWTH FLYWHEEL</text>
    <text x="780" y="35" font-size="12" fill="#A8C4DE" text-anchor="end">Pulse 3.0 · 留存驱动复利</text>
  </g>
  <g>
    <circle cx="212" cy="191" r="38" fill="#22D3EE" opacity="0.14"/>
    <circle cx="212" cy="191" r="31" fill="#0D213C" stroke="#22D3EE" stroke-width="2.5"/>
    <text x="212" y="198" font-size="20" font-weight="700" fill="#EAF6FF" text-anchor="middle">拉新</text>
    <text x="212" y="240" font-size="13" fill="#67E8F9" text-anchor="middle">月新增 9.8 万</text>
  </g>
  <g>
    <circle cx="96" cy="101" r="38" fill="#8B5CF6" opacity="0.15"/>
    <circle cx="96" cy="101" r="31" fill="#0D213C" stroke="#A78BFA" stroke-width="2.5"/>
    <text x="96" y="108" font-size="20" font-weight="700" fill="#EAF6FF" text-anchor="middle">激活</text>
    <text x="96" y="154" font-size="12.5" fill="#C4B5FD" text-anchor="middle">首日激活提升</text>
  </g>
  <g>
    <circle cx="400" cy="46" r="42" fill="#34D399" opacity="0.18"/>
    <circle cx="400" cy="46" r="34" fill="#0A2B3A" stroke="#34D399" stroke-width="3"/>
    <text x="400" y="54" font-size="22" font-weight="700" fill="#EAF6FF" text-anchor="middle">留存</text>
    <text x="446" y="52" font-size="13.5" fill="#A7F3D0">次月留存 68%</text>
  </g>
  <g>
    <circle cx="704" cy="101" r="38" fill="#F59E0B" opacity="0.16"/>
    <circle cx="704" cy="101" r="31" fill="#0D213C" stroke="#FBBF24" stroke-width="2.5"/>
    <text x="704" y="108" font-size="20" font-weight="700" fill="#EAF6FF" text-anchor="middle">变现</text>
    <text x="704" y="154" font-size="12.5" fill="#FDE68A" text-anchor="middle">付费率 8.9%</text>
  </g>
  <g>
    <circle cx="588" cy="191" r="38" fill="#F472B6" opacity="0.15"/>
    <circle cx="588" cy="191" r="31" fill="#0D213C" stroke="#F472B6" stroke-width="2.5"/>
    <text x="588" y="198" font-size="20" font-weight="700" fill="#EAF6FF" text-anchor="middle">推荐</text>
    <text x="588" y="240" font-size="13" fill="#FBCFE8" text-anchor="middle">NPS 62 分 · 口碑放大</text>
  </g>
  <g>
    <text x="400" y="122" font-size="25" font-weight="700" fill="#EAF6FF" text-anchor="middle">增长飞轮</text>
    <text x="400" y="146" font-size="14" fill="#FBBF24" text-anchor="middle">留存驱动复利</text>
    <text x="400" y="166" font-size="11" fill="#A8C4DE" text-anchor="middle">拉新 → 激活 → 留存 → 变现 → 推荐</text>
    <text x="400" y="248" font-size="11" fill="#5F7FA3" text-anchor="middle">虚构示例数据 · 飞轮闭环示意</text>
  </g>
</svg>
`;

// ---------------------------------------------------------------- 项目导出

/** 创建「Pulse 3.0 产品更新与运营数据大屏」内置模板项目（11 页，1920×1080） */
export function createPulseDashboardTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildWhatsNewPage(),
    buildKpiPage(),
    buildGrowthPage(),
    buildStructurePage(),
    buildReleasePage(),
    buildVoicePage(),
    buildGrowthSimPage(),
    buildRoadmapPage(),
    buildQaPage(),
    buildSummaryPage(),
  ];

  const assets = [
    svgAsset({
      id: 'pulse-art-command',
      name: 'Pulse 3.0 深空指挥中心插画',
      svg: PULSE_COMMAND_SVG,
      width: 880,
      height: 420,
    }),
    svgAsset({
      id: 'pulse-art-flywheel',
      name: '增长飞轮示意图',
      svg: PULSE_FLYWHEEL_SVG,
      width: 800,
      height: 256,
    }),
    chimeAsset({ id: 'pulse-sfx-chime', name: '提示音-双音铃声.wav', variant: 'chime' }),
    chimeAsset({ id: 'pulse-sfx-sparkle', name: '提示音-星光闪烁.wav', variant: 'sparkle' }),
  ];

  const project = makeProject({
    name: 'Pulse 3.0 产品更新与运营数据大屏',
    description:
      '深空指挥中心风格的产品发布与运营数据汇报模板：11 页覆盖版本更新、核心 KPI、增长分析、用户结构、灰度发布、用户之声、增长模拟与用户声音、下阶段路线图、现场问答与数据口径及行动号召，包含雷达图、散点图、柱状图对比、步骤条、代码块、翻转卡片、标签页、滑块、指标填空、连线配对、投票选择题、拖拽排序、限时问答与三张 Q&A 翻转卡等交互组件；内嵌原创深空指挥中心与增长飞轮 SVG 插画及 WAV 提示音，支持快捷键、全屏、重置与页面级交互。所有产品与数据均为虚构示例。',
    templateId: 'pulse-3-dashboard',
    pages,
    variables: vars(
      ['pd_rollout_stage', '3'],
      ['pd_api_ready', 'no'],
      ['pd_retention', '68'],
      ['pd_channel_share', '27'],
      ['pd_growth_tier', '稳健增长'],
      ['pd_sim_runs', '0'],
      ['pd_vote_feature', ''],
      ['pd_metric_blank', '0'],
      ['pd_feedback_match', '0'],
      ['pd_release_order', ''],
    ),
    assets,
  });

  // 游戏化后处理：Pulse 3.0 发布指挥舱玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
    badges: [
      badge('badge-pd-commander', '值班指挥官', '连续 2 题首次作答正确', 'monitor', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-pd-inspect', '数据巡检', '3 题以上首答正确率 80%', 'chartBar', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-pd-stable', '稳定发布', '2 题无提示全对', 'shield', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-pd-sim', '推演专家', '累计表现分达到 400', 'chartLine', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-pd-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-pd-qa', '问答达人', '经验等级达到 Lv.2', 'message', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-pd-release', '发布指挥', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-pd-1', '版本速览', 'pd-whats-new'),
      pathNode('lp-pd-2', '核心KPI', 'pd-kpi'),
      pathNode('lp-pd-3', '增长分析', 'pd-growth'),
      pathNode('lp-pd-4', '版本发布', 'pd-release'),
      pathNode('lp-pd-5', '增长推演', 'pd-growth-sim'),
      pathNode('lp-pd-6', '现场问答', 'pd-qa'),
    ],
    chapters: {
      'pd-whats-new': { index: '01', total: '05', title: '版本舱', subtitle: '核心升级与发布亮点' },
      'pd-kpi': { index: '02', total: '05', title: '数据舱', subtitle: '核心 KPI、增长与结构' },
      'pd-release': { index: '03', total: '05', title: '发布舱', subtitle: '版本稳定性与用户之声' },
      'pd-growth-sim': { index: '04', total: '05', title: '推演舱', subtitle: '增长模拟与路线图' },
      'pd-qa': { index: '05', total: '05', title: '问答舱', subtitle: '现场问答与总结' },
    },
    transitions: {
      'pd-growth': 'slideUp',
      'pd-structure': 'slideRight',
      'pd-voice': 'slideLeft',
      'pd-roadmap': 'blinds',
    },
    goalCard: {
      title: '目标：完成 Pulse 3.0 发布巡检',
      points: ['说出 3 个核心数据', '连对发布与增长要点', '完成现场问答任务'],
      minutes: 30,
      rewardPreview: '值班指挥官徽章',
    },
    hook: { text: '11 张图表里，哪个数字最值得先看？', x: 1230, y: 240, width: 560, height: 64 },
  });
  return project;
}
