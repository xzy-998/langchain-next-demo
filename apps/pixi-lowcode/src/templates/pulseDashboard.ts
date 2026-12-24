/**
 * 内置模板：Pulse 3.0 产品更新与运营数据大屏
 * 深空指挥中心 / 运营数据大屏视觉：深蓝渐变底、霓虹青紫绿琥珀高亮、
 * 网格与扫描线装饰、等宽数字，共 9 页：
 * 封面、What's New、核心 KPI、增长分析、用户结构、版本发布与稳定性、
 * 用户之声、下阶段路线图、总结与行动号召。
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
import {
  act,
  add,
  animate,
  btn,
  chart,
  codeBlock,
  effect,
  flip,
  group,
  hotspot,
  icon,
  interact,
  makeProject,
  notes,
  page,
  progress,
  shape,
  stepper,
  t,
  table,
  tabs,
  vars,
  when,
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
    text: `${pageNo} / 09`,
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
    text: '点击进入大屏 · 共 9 页',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const footer = t({
    id: 'pd-cover-footer',
    name: '页脚说明',
    x: 110,
    y: 962,
    width: 820,
    height: 32,
    text: 'Pulse 3.0 · 虚构产品发布与运营数据汇报 · 示例数据',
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
    text: '01 / 09',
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
  animate(pulseRing, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2600 });
  animate(scanLine, 'spinLoop', { startMode: 'delay', delay: 0, duration: 16000, easing: 'linear' });

  notes(
    p,
    '【开场约 1 分钟】欢迎来到 Pulse 3.0 产品更新与运营数据大屏。先用三组大数字建立整体印象：累计用户 128 万、次月留存 68%、满意度 4.8 / 5；所有数据均为虚构示例。本模板共 9 页，从版本更新、核心 KPI、增长分析、用户结构、发布稳定性、用户之声一路讲到下阶段路线图。点击「进入大屏」开始，或使用右下角按钮按顺序讲解。右侧环形扫描线与 sparkles 粒子用于营造深空指挥中心氛围。',
  );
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

  add(p, ...cards, flipOld, flipNew);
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
  animateFooter(footer, 160);

  notes(
    p,
    "本页介绍 Pulse 3.0 的四项核心升级：智能工作流、实时协作、数据分析与移动端。逐一讲解每张更新卡时，可强调它们共同指向一个目标——减少操作步骤、缩短协作链路。下方两张翻转卡片对比旧版 2.x 的痛点与 3.0 的解法，请点击卡片翻面，引导观众说出最感兴趣的能力。页面中的版本号与量化数字均为虚构示例。",
  );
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
  add(p, defCard);

  // 页面级交互：N 键切换口径说明，点击空白处收起
  interact(p, 'keyDown', [act.toggle('pd-kpi-def', 'pop')], { key: 'n' });
  interact(p, 'backgroundClick', [act.hide('pd-kpi-def', 'fade')]);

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
  animateFooter(footer, 160);

  notes(
    p,
    '【约 3 分钟】本页用六张指标卡概览 Pulse 3.0 的运营健康度：DAU 42.6 万、MAU 128 万、付费率 8.9%、ARPU ¥46.8、NPS 62、次月留存 68%，右侧补充近 12 周 DAU 走势与拉新渠道结构。讲解时先指出 DAU 连续 12 周上升，再说明应用商店与内容种草合计贡献 65% 的新增。按 N 键可打开或收起指标口径卡，点击空白画布也会收起，方便现场回应口径疑问。以上数据均为虚构示例数据，仅用于演示。',
  );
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
        text: '4 月改版后新增 +42%',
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
    tip: '4 月智能工作流改版上线后，月度新增从 7.4 万提升至 9.8 万，环比增长 42%；新版体验带来自然流量与口碑传播双升。',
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

  add(p, areaChart, scatterChart, retentionChart, channelTable, tableNote, insight, hsArea, hsScatter);
  const footer = addFooterNav(p, 'pd-growth', { prevId: 'pd-kpi', nextId: 'pd-structure', nextHint: '下一节 · 用户结构' });

  // 入场节奏：页眉 → 两图并排 → 留存图与表格 → 解读卡 → 热点 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(areaChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1200 });
  animate(scatterChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1200 });
  animate(retentionChart, 'chartReveal', { startMode: 'withPrev', delay: 140, duration: 1100 });
  animate(channelTable, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(insight, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(hsArea, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 460 });
  animate(hsScatter, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animateFooter(footer, 160);

  notes(
    p,
    '【约 3 分钟】增长分析聚焦两个拐点：4 月改版后月度新增从 7.4 万跃升至 9.8 万，环比增长 42%，可点击图中热点查看说明；右侧散点图显示投放花费超过 18 万元后新增增速放缓，提示投放效率拐点。下方留存曲线对比 3.0 与 2.x，D30 留存从 54% 提升至 65%；渠道表格用 CAC、LTV 与 ROI 说明老带新渠道效率更高。所有数据均为虚构示例，讲解时重点带观众读「拐点」与「单位经济模型」。',
  );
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

  add(p, deviceChart, regionChart, radarChart, moduleChart, insight, hsDevice, hsRegion);
  const footer = addFooterNav(p, 'pd-structure', { prevId: 'pd-growth', nextId: 'pd-release', nextHint: '下一节 · 发布与稳定' });

  // 入场节奏：页眉 → 三张上排图表 → 下排模块与解读 → 热点 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(deviceChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1100 });
  animate(regionChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(radarChart, 'chartReveal', { startMode: 'withPrev', delay: 150, duration: 1100 });
  animate(moduleChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(insight, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(hsDevice, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 460 });
  animate(hsRegion, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animateFooter(footer, 160);

  notes(
    p,
    '【约 3 分钟】用户结构从设备、地域、模块时长与满意度四个视角展开：移动端合计占比 75%，Android 以 41% 居首；华东贡献 38.4 万活跃用户，海外增速最快。右侧雷达图展示五项满意度均在 4.5 分以上，其中性能 4.8 分领先。点击图表上的热点可查看口径说明，右下卡片同步给出图例解读。示例数据为教学示意，可按实际业务替换。',
  );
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

  add(p, rollout, ...statCards, progressCard, stageDetail);
  const footer = addFooterNav(p, 'pd-release', { prevId: 'pd-structure', nextId: 'pd-voice', nextHint: '下一节 · 用户之声' });

  // 入场节奏：页眉 → 步骤条 → 三张指标卡与数字滚动 → 发布完成度卡片 → 阶段说明 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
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

  notes(
    p,
    '【约 3 分钟】本页说明 Pulse 3.0 的四阶段灰度：10% 内部灰度、50% 定向放量、100% 全量开放、全量稳定观察。点击上方步骤卡片即可切换当前阶段，变量 pd_rollout_stage 会同步更新，右侧说明随之变化。稳定性指标显示可用性 99.98%、P95 响应 128 ms、累计升级 128 万用户，发布完成度 100%。讲解时强调回滚预案与观测窗口，数据为虚构示例。',
  );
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

  add(p, topicsChart, voiceFlip1, voiceFlip2, voiceTabs, loopCard);
  const footer = addFooterNav(p, 'pd-voice', { prevId: 'pd-release', nextId: 'pd-roadmap', nextHint: '下一节 · 下阶段路线图' });

  // 入场节奏：页眉 → 主题条形图 → 两张原声卡 → 标签页 → 改进闭环（进度填充）→ 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(topicsChart, 'chartReveal', { startMode: 'withPrev', delay: 160, duration: 1100 });
  animate(voiceFlip1, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(voiceFlip2, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(voiceTabs, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(loopCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(loopChildren[loopChildren.length - 2] as SceneNode, 'barFill', { startMode: 'withPrev', delay: 80, duration: 1000 });
  animateFooter(footer, 160);

  notes(
    p,
    '【约 2.5 分钟】用户之声先看反馈主题 Top5：工作流卡顿以 186 条居首，其次是协作延迟与数据导出。中间两张翻转卡片呈现用户原声与团队回应，点击卡片翻面即可对照阅读；右侧标签页可按好评、吐槽、建议切换更多反馈。左下改进闭环把收集、分级、修复、回访串成流程，近 30 天闭环率 92%。这些反馈与数字均为教学示意。',
  );
  return p;
}

// ---------------------------------------------------------------- 08 下阶段路线图

function buildRoadmapPage(): Page {
  const p = page(
    'pd-roadmap',
    '下阶段路线图',
    { type: 'gradient', color: C.bgDeep, color2: '#0A1832', angle: 138 },
    { type: 'blinds', duration: 660, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-roadmap');
  const header = addHeader(p, 'pd-roadmap', 'ROADMAP & OKR · 下阶段路线图', '下阶段路线图：现在、下一步与探索', '08', 1320);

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
    text: 'Q1 OKR 示例数据 · 每双周复盘一次进度',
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
  );
  const footer = addFooterNav(p, 'pd-roadmap', { prevId: 'pd-voice', nextId: 'pd-summary', nextLabel: '进入总结', nextHint: '下一节 · 总结与行动' });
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

  notes(
    p,
    '【约 3 分钟】路线图用三列看板区分现在、下一步与探索：现在推进工作流性能与 SSO，下一步安排开放 API 公测、移动端离线与多语言，探索 AI 会议纪要与行业模板市场。下方 OKR 表格拆解 Q1 关键结果，点击「展开 Q1 目标」可打开隐藏目标卡。右侧代码块展示 10 行 JavaScript 接入示例；点击「检查 API 就绪度」会等待 700 ms 后按变量分支显示结果，先用「切换 API 状态」模拟就绪或准备中。所有数据与代码均为虚构示例。',
  );
  return p;
}

// ---------------------------------------------------------------- 09 总结与行动号召

function buildSummaryPage(): Page {
  const p = page(
    'pd-summary',
    '总结与行动号召',
    { type: 'gradient', color: C.bgDeep, color2: '#0B1830', angle: 135 },
    { type: 'zoom', duration: 620, easing: 'easeInOutCubic' },
  );
  addGrid(p, 'pd-summary');
  const header = addHeader(p, 'pd-summary', 'SUMMARY & CALL TO ACTION · 总结', '总结与行动号召：让 Pulse 3.0 的价值持续放大', '09', 1400);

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
    text: 'Pulse 3.0 产品更新与运营数据大屏 · 所有数据均为虚构示例，仅用于模板演示',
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

  add(p, ...actionCards, goalsGroup, closing, subNote, replayBtn, coverBtn, hint, footer, sparkles);

  // 入场节奏：页眉 → 三个行动项 → 北极星目标与数字滚动 → 金句 → 按钮 → 页脚
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(header.title, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 540 });
  animate(header.num, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(header.rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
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

  notes(
    p,
    '【约 1.5 分钟】最后落到三个行动项：体验守门人守住可用性与响应，增长放大器围绕效率拐点冲刺 Q1 月活 160 万，生态连接者推进 100 家开放 API 接入。中间目标数字滚动展示 Q1 北极星目标，与前面 KPI 和路线图一一呼应。点击「重新播放」重置变量并从头放映，点击「回到封面」回到第 1 页。页面 sparkles 星光与示例数据说明提醒观众这是一套虚构演示模板。',
  );
  return p;
}

// ---------------------------------------------------------------- 项目导出

/** 创建「Pulse 3.0 产品更新与运营数据大屏」内置模板项目（9 页，1920×1080） */
export function createPulseDashboardTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildWhatsNewPage(),
    buildKpiPage(),
    buildGrowthPage(),
    buildStructurePage(),
    buildReleasePage(),
    buildVoicePage(),
    buildRoadmapPage(),
    buildSummaryPage(),
  ];

  return makeProject({
    name: 'Pulse 3.0 产品更新与运营数据大屏',
    description:
      '深空指挥中心风格的产品发布与运营数据汇报模板：9 页覆盖版本更新、核心 KPI、增长分析、用户结构、灰度发布、用户之声、下阶段路线图与行动号召，包含雷达图、散点图、步骤条、代码块、翻转卡片与标签页等交互组件。所有产品与数据均为虚构示例。',
    templateId: 'pulse-3-dashboard',
    pages,
    variables: vars(['pd_rollout_stage', '3'], ['pd_api_ready', 'no']),
  });
}
