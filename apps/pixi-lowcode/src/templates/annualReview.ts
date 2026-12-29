/**
 * 2026 年度业务复盘内置模板。
 * 视觉语言：年度刊物 / 编辑排版 —— 深松绿与象牙纸底交替，
 * 衬线展示数字 + 无衬线正文，芥末黄、珊瑚与薄荷做信息强调。
 */

import { CHART_PALETTE, CHART_PALETTE_DARK, SERIF_FONT } from '@/shared/palette';
import type { Action, ButtonNode, ChartOptions, FlipCardNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
  add,
  animate,
  btn,
  chart,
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

// ---------- 视觉常量 ----------
const PINE = '#0F2E2B';
const PINE_DEEP = '#0B2421';
const PINE_CARD = '#173E39';
const PINE_PANEL = '#12332F';
const PINE_LINE = '#2B5750';
const IVORY = '#F4F6F2';
const MARIGOLD = '#F4B740';
const CORAL = '#FF7A59';
const MINT = '#5FD3C4';
const INK = '#14211F';
const MUTED_ON_DARK = '#B7CBC6';
const MUTED_ON_LIGHT = '#4B5F5A';
const FAINT_ON_DARK = '#7FA09A';
const FAINT_ON_LIGHT = '#7A8C86';
const BORDER_LIGHT = '#DCE5E0';

// 深色页面图表统一配置（数据色按固定顺序取自深色分类色板）
const darkChartBase: Partial<ChartOptions> = {
  palette: [...CHART_PALETTE_DARK],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: 1.3,
  smooth: true,
  valuePrefix: '',
  valueSuffix: ' 亿',
  fontSize: 18,
  titleSize: 26,
  titleColor: IVORY,
  textColor: MUTED_ON_DARK,
  axisColor: '#456B65',
  gridColor: '#244842',
  barRadius: 10,
  donutInner: 0.58,
  background: PINE_PANEL,
  radius: 24,
  padding: 28,
  legendPosition: 'top',
};

// ---------- 通用交互辅助 ----------
/** 为按钮追加按住缩放反馈：pressDown 播放手动片段，pressUp 停止并复位 */
function addPressFeedback(node: ButtonNode, preset = 'pop'): void {
  const clip = animate(node, preset, { trigger: 'manual', startMode: 'delay', delay: 0 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id)]);
}

/** 为节点追加悬停提示：hoverEnter 显示提示节点，hoverLeave 收起 */
function addHoverHint(node: SceneNode, hintId: string): void {
  interact(node, 'hoverEnter', [act.show(hintId, 'fade')]);
  interact(node, 'hoverLeave', [act.hide(hintId, 'fade')]);
}

/** 深色内容页通用页脚 / 导航按钮样式 */
const darkGhostBtn: ButtonNode['style'] = {
  background: '#1A443E',
  hoverBackground: '#22554E',
  textColor: IVORY,
  fontSize: 22,
  fontWeight: 600,
  radius: 30,
  borderColor: PINE_LINE,
  borderWidth: 2,
  paddingX: 20,
};
const darkGoldBtn: ButtonNode['style'] = {
  background: MARIGOLD,
  hoverBackground: '#FFD06B',
  textColor: INK,
  fontSize: 22,
  fontWeight: 700,
  radius: 30,
  borderColor: MARIGOLD,
  borderWidth: 0,
  paddingX: 22,
};
const lightPineBtn: ButtonNode['style'] = {
  background: PINE,
  hoverBackground: '#1A4A44',
  textColor: IVORY,
  fontSize: 22,
  fontWeight: 600,
  radius: 30,
  borderColor: PINE,
  borderWidth: 0,
  paddingX: 22,
};

// ---------- 扩充页通用辅助（页脚、页码角标、标题与导航） ----------
const lightGhostBtn: ButtonNode['style'] = {
  background: '#FFFFFF',
  hoverBackground: '#E7EFEA',
  textColor: PINE,
  fontSize: 22,
  fontWeight: 600,
  radius: 30,
  borderColor: PINE,
  borderWidth: 2,
  paddingX: 20,
};

interface ExtNavSpec {
  /** 两位页码，如 '12' */
  num: string;
  /** 页脚主题名 */
  title: string;
  /** 是否深色页面 */
  dark: boolean;
  prevLabel: string;
  prevTarget: string;
  nextLabel: string;
  nextTarget: string;
}

/** 新增页统一页脚：页脚文字 + 纯页码角标「NN / 30」+ 上一页/下一页按钮（已绑定跳转与双击提示音） */
function extNav(spec: ExtNavSpec): { footer: TextNode; pageNo: TextNode; prev: ButtonNode; next: ButtonNode } {
  const footerColor = spec.dark ? '#6F8D86' : FAINT_ON_LIGHT;
  const footer = t({
    id: `ext${spec.num}-footer`,
    name: '页脚',
    x: 120,
    y: 988,
    width: 520,
    height: 32,
    text: `${spec.num} / 30 · ${spec.title}`,
    style: { fontSize: 20, color: footerColor, letterSpacing: 2, valign: 'middle' },
  });
  const pageNo = t({
    id: `ext${spec.num}-num`,
    name: `页码角标 ${spec.num} / 30`,
    x: 1080,
    y: 988,
    width: 110,
    height: 32,
    text: `${spec.num} / 30`,
    style: { fontSize: 20, color: footerColor, letterSpacing: 2, align: 'right', valign: 'middle' },
  });
  const prev = btn({
    id: `ext${spec.num}-prev`,
    name: '上一页按钮',
    x: 1220,
    y: 958,
    width: 250,
    height: 60,
    label: spec.prevLabel,
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...(spec.dark ? darkGhostBtn : lightGhostBtn) },
  });
  const next = btn({
    id: `ext${spec.num}-next`,
    name: '下一页按钮',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: spec.nextLabel,
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...(spec.dark ? darkGoldBtn : lightPineBtn) },
  });
  interact(prev, 'click', [act.goto(spec.prevTarget)]);
  interact(next, 'click', [act.goto(spec.nextTarget)]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(next);
  return { footer, pageNo, prev, next };
}

/** 新增页栏目眉标 */
function extKicker(id: string, text: string, dark: boolean): TextNode {
  return t({
    id,
    name: '栏目眉标',
    x: 120,
    y: 64,
    width: 780,
    height: 30,
    text,
    style: { fontSize: 20, fontWeight: 700, color: dark ? MARIGOLD : PINE, letterSpacing: 4, valign: 'middle' },
  });
}

/** 新增页标题 */
function extTitle(id: string, text: string, dark: boolean): TextNode {
  return t({
    id,
    name: '页面标题',
    x: 120,
    y: 100,
    width: 1180,
    height: 68,
    text,
    style: { fontFamily: SERIF_FONT, fontSize: 50, fontWeight: 700, color: dark ? IVORY : INK, lineHeight: 1.2, valign: 'middle' },
  });
}

/** 新增页导语 */
function extLead(id: string, text: string, dark: boolean): TextNode {
  return t({
    id,
    name: '页面导语',
    x: 122,
    y: 176,
    width: 1360,
    height: 32,
    text,
    style: { fontSize: 20, color: dark ? MUTED_ON_DARK : MUTED_ON_LIGHT, valign: 'middle' },
  });
}

/** 新增页右上角动态状态文本 */
function extStatus(id: string, text: string, dark: boolean, y = 124, width = 680): TextNode {
  return t({
    id,
    name: '状态动态文本',
    x: 1800 - width,
    y,
    width,
    height: 40,
    text,
    style: { fontSize: 23, fontWeight: 700, color: dark ? MARIGOLD : PINE, align: 'right', valign: 'middle' },
  });
}

/** 原有页面追加纯页码角标「NN / 30」，并淡入接续页面入场节奏 */
function addFolio(pg: Page, id: string, text: string, x: number, y: number, color: string, align: 'left' | 'center' | 'right' = 'right'): void {
  const node = t({
    id,
    name: `页码角标 ${text}`,
    x,
    y,
    width: 180,
    height: 32,
    text,
    style: { fontSize: 20, color, letterSpacing: 2, align, valign: 'middle' },
  });
  animate(node, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  pg.nodes.push(node);
}

// ---------- 封面 ----------
function coverPage(): Page {
  const p = page(
    'ar-cover',
    '年度复盘开场',
    { type: 'gradient', color: PINE_DEEP, color2: '#16403A', angle: 135 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 细边框与装饰几何
  const frame = shape('rect', {
    id: 'cv-frame',
    name: '刊面细边框',
    x: 64,
    y: 64,
    width: 1792,
    height: 952,
    fill: { type: 'none', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
    stroke: { color: MARIGOLD, width: 2, opacity: 0.45 },
  });
  animate(frame, 'fadeIn', { startMode: 'delay', delay: 0, duration: 900 });

  const disc = shape('ellipse', {
    id: 'cv-disc',
    name: '年度日轮',
    x: 1360,
    y: 312,
    width: 320,
    height: 320,
    fill: { type: 'linear', color: MARIGOLD, color2: CORAL, angle: 135, opacity: 0.95 },
    shadow: { enabled: true, color: MARIGOLD, blur: 90, offsetX: 0, offsetY: 0, opacity: 0.26 },
  });
  animate(disc, 'zoomIn', { startMode: 'delay', delay: 320, duration: 800 });

  const ring = shape('ellipse', {
    id: 'cv-ring',
    name: '轨道圆环',
    x: 1280,
    y: 232,
    width: 480,
    height: 480,
    fill: { type: 'none', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
    stroke: { color: MARIGOLD, width: 2.5, opacity: 0.75 },
  });
  animate(ring, 'fadeIn', { startMode: 'delay', delay: 260, duration: 800 });
  animate(ring, 'float', { startMode: 'delay', delay: 1100, duration: 2800 });

  const star = shape('star', {
    id: 'cv-star',
    name: '薄荷星芒',
    x: 1660,
    y: 248,
    width: 72,
    height: 72,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: MINT, color2: MINT, angle: 0, opacity: 1 },
  });
  animate(star, 'zoomIn', { startMode: 'delay', delay: 480, duration: 520 });
  animate(star, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1000 });

  const dot = shape('ellipse', {
    id: 'cv-dot',
    name: '珊瑚圆点',
    x: 1320,
    y: 724,
    width: 56,
    height: 56,
    fill: { type: 'solid', color: CORAL, color2: CORAL, angle: 0, opacity: 1 },
  });
  animate(dot, 'zoomIn', { startMode: 'delay', delay: 580, duration: 520 });
  animate(dot, 'pulseLoop', { startMode: 'delay', delay: 1200, duration: 1100 });

  // 刊头与主标题
  const kicker = t({
    id: 'cv-kicker',
    name: '刊头',
    x: 160,
    y: 140,
    width: 520,
    height: 34,
    text: 'ANNUAL REVIEW · 2026',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 6, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const year = t({
    id: 'cv-year',
    name: '年份主视觉',
    x: 150,
    y: 192,
    width: 900,
    height: 320,
    text: '2026',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 280,
      fontWeight: 700,
      color: IVORY,
      lineHeight: 1,
      letterSpacing: 2,
      valign: 'middle',
    },
  });
  animate(year, 'riseIn', { startMode: 'delay', delay: 100, duration: 700 });

  const rule = shape('rect', {
    id: 'cv-rule',
    name: '标题分割线',
    x: 160,
    y: 540,
    width: 96,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 300, duration: 500 });

  const title = t({
    id: 'cv-title',
    name: '主标题',
    x: 156,
    y: 572,
    width: 980,
    height: 134,
    text: '年度业务复盘',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 104,
      fontWeight: 700,
      color: IVORY,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 380, duration: 700 });

  const sub = t({
    id: 'cv-sub',
    name: '副标题',
    x: 160,
    y: 724,
    width: 900,
    height: 64,
    text: '增长、结构与确定性',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 42,
      fontWeight: 500,
      color: '#A8C0BA',
      letterSpacing: 6,
      valign: 'middle',
    },
  });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 520 });

  const meta = t({
    id: 'cv-meta',
    name: '汇报信息',
    x: 160,
    y: 858,
    width: 720,
    height: 36,
    text: '汇报人：经营管理部 · 2027 年 1 月',
    style: { fontSize: 24, color: '#8FA9A3', valign: 'middle' },
  });
  animate(meta, 'fadeIn', { startMode: 'delay', delay: 700 });

  const startBtn = btn({
    id: 'cv-start',
    name: '开始回顾',
    x: 160,
    y: 916,
    width: 248,
    height: 64,
    label: '开始回顾',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 26,
      fontWeight: 700,
      radius: 32,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 30,
    },
  });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 820 });

  // 封面交互：单击进入、双击播放提示音、悬停显示操作说明、按住缩放反馈
  const startPressClip = animate(startBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0 });
  interact(startBtn, 'click', [act.goto('ar-kpi')]);
  interact(startBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-cv-hint', 'pop')]);
  addHoverHint(startBtn, 'annual-cv-hint');
  interact(startBtn, 'pressDown', [act.play('cv-start', startPressClip.id)]);
  interact(startBtn, 'pressUp', [act.stop('cv-start', startPressClip.id)]);

  const count = t({
    id: 'annual-cv-count',
    name: '页数与特辑说明',
    x: 160,
    y: 794,
    width: 640,
    height: 36,
    text: '共 30 页 · 年度刊物特辑',
    style: { fontSize: 22, fontWeight: 500, color: '#8FA9A3', letterSpacing: 2, valign: 'middle' },
  });
  animate(count, 'fadeIn', { startMode: 'delay', delay: 640 });

  const hint = t({
    id: 'annual-cv-hint',
    name: '封面操作提示（初始隐藏）',
    x: 440,
    y: 980,
    width: 800,
    height: 34,
    visible: false,
    text: '小提示：双击「开始回顾」播放提示音，悬停查看说明，按 1 进入年度概览。',
    style: { fontSize: 20, color: '#8FA9A3', valign: 'middle' },
  });

  const fullBtn = btn({
    id: 'annual-cv-full',
    name: '全屏演示按钮',
    x: 1180,
    y: 908,
    width: 200,
    height: 60,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#143B36',
      hoverBackground: '#1C4E47',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 900, duration: 460 });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundBtn = btn({
    id: 'annual-cv-sound',
    name: '播放提示音按钮',
    x: 1400,
    y: 908,
    width: 200,
    height: 60,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 960, duration: 460 });
  interact(soundBtn, 'click', [act.audio('annual-audio-chime', false), act.show('annual-cv-hint', 'zoom')]);
  interact(soundBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(soundBtn);

  const stopBtn = btn({
    id: 'annual-cv-stop',
    name: '停止提示音按钮',
    x: 1620,
    y: 908,
    width: 180,
    height: 60,
    label: '停止提示音',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#143B36',
      hoverBackground: '#1C4E47',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  animate(stopBtn, 'riseIn', { startMode: 'delay', delay: 1020, duration: 460 });
  interact(stopBtn, 'click', [act.stopAudio(), act.hide('annual-cv-hint', 'fade')]);

  // 页面级交互：入场后自动提示、快捷键与空白点击收起
  interact(p, 'pageEnter', [act.wait(1000), act.show('annual-cv-hint', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('ar-kpi')], { key: '1' });
  interact(p, 'keyDown', [act.goto('annual-growth')], { key: '2' });
  interact(p, 'keyDown', [act.toggle('annual-cv-hint', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('annual-cv-hint', 'fade')]);

  add(p, frame, disc, ring, star, dot, kicker, year, rule, title, sub, meta, count, startBtn, fullBtn, soundBtn, stopBtn, hint);
  richNotes(p, {
    minutes: 3,
    opening: true,
    script:
      '各位同事，下午好。2026 年公司实现全年营收 3.84 亿元，同比增长 22.6%；付费客户达到 2,860 家，续约率 94.2%，NPS 71 分，年度目标达成率 106%。本次复盘围绕增长、结构与确定性三个关键词展开，共 30 页：先看年度概览、收入与增长、业务结构、区域对比、重点项目与关键里程碑，再做 2027 增长模拟、投入优先级投票与数据口径问答准备；随后进入三章互动闯关——沙盘开练、决策推演与方法沉淀，最后落到明年规划。',
    goal: '用开场 1 分钟建立全场基调：用四组数字讲清 2026 年的成绩，并预告 30 页议程与互动方式。',
    points: [
      '亮出四组核心数字：全年营收 3.84 亿元、付费客户 2,860 家、留存率 94.2%、NPS 71 分、目标达成率 106%。',
      '点明三个关键词——增长、结构、确定性，说明它们如何贯穿 2026 复盘与 2027 规划。',
      '交代议程：第 2–7 页复盘 2026，第 8–10 页做增长模拟、优先级投票与数据口径问答准备，第 11–29 页用三章互动闯关把数据玩明白，第 30 页收束明年规划。',
      '说明现场互动方式：按钮、热点、滑块、投票、排序与填空题均可由现场同事参与，并提示快捷键。',
    ],
    question: '如果只能用三个词概括 2026 年，你会选哪三个？为什么？',
    answer: '增长、结构、确定性：营收与客户双增长，业务结构出现第二增长曲线，续约与交付能力提供确定性。',
    operation:
      '点击「开始回顾」或按数字键 1 进入年度概览；按数字键 2 可直接跳到第 8 页增长模拟；悬停「开始回顾」或双击可看到提示并播放提示音；点击「播放提示音」「停止提示音」演示内嵌音频；按 F 或点击「全屏演示」进入全屏；按 H 切换提示，点击画布空白处收起提示。',
    transition: '下面进入第 2 页年度概览，先看 2026 年的成绩单与目标达成情况。',
  });
  addFolio(p, 'cv-num', '01 / 30', 1660, 92, '#8FA9A3');
  return p;
}

// ---------- 年度概览 ----------
function kpiPage(): Page {
  const p = page(
    'ar-kpi',
    '年度概览',
    { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'kpi-kicker',
    x: 120,
    y: 64,
    width: 480,
    height: 32,
    text: '01 / ANNUAL SCORECARD',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'kpi-rule',
    x: 120,
    y: 108,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'kpi-title',
    x: 120,
    y: 116,
    width: 1180,
    height: 80,
    text: '年度概览：主要指标全面超额达成',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: INK,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 140 });

  const date = t({
    id: 'kpi-date',
    x: 1320,
    y: 118,
    width: 480,
    height: 34,
    text: '2026 财年 · 合并口径 · 人民币',
    style: { fontSize: 22, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(date, 'fadeIn', { startMode: 'delay', delay: 200 });

  const lead = t({
    id: 'annual-kpi-lead',
    name: '页面导语',
    x: 122,
    y: 224,
    width: 900,
    height: 30,
    text: '口径：2026 财年合并报表 · 人民币 · 示例数据，点击下方「指标口径」可展开详细说明。',
    style: { fontSize: 19, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });

  const divider = shape('rect', {
    id: 'kpi-divider',
    x: 120,
    y: 264,
    width: 1680,
    height: 2,
    fill: { type: 'solid', color: '#D6E1DB', color2: '#D6E1DB', angle: 0, opacity: 1 },
  });
  animate(divider, 'wipeIn', { startMode: 'delay', delay: 220, duration: 600 });

  // 四张 KPI 卡片
  const cards = [
    {
      id: 'kpi-card-1',
      x: 120,
      label: '全年营收',
      value: '3.84 亿元',
      suffix: ' 亿元',
      to: 3.84,
      decimals: 2,
      separator: false,
      iconName: 'chartLine',
      accent: '#D4951C',
      note: '同比 +22.6%，超额完成目标',
    },
    {
      id: 'kpi-card-2',
      x: 548,
      label: '付费客户',
      value: '2,860 家',
      suffix: ' 家',
      to: 2860,
      decimals: 0,
      separator: true,
      iconName: 'users',
      accent: '#E8623D',
      note: '同比 +31.4%，客户基本盘扩大',
    },
    {
      id: 'kpi-card-3',
      x: 976,
      label: '客户留存率',
      value: '94.2%',
      suffix: '%',
      to: 94.2,
      decimals: 1,
      separator: false,
      iconName: 'refresh',
      accent: '#1E9E8A',
      note: '续约与留存保持高位',
    },
    {
      id: 'kpi-card-4',
      x: 1404,
      label: '净推荐值 NPS',
      value: '71 分',
      suffix: ' 分',
      to: 71,
      decimals: 0,
      separator: false,
      iconName: 'thumbsUp',
      accent: PINE,
      note: '较去年 +9 分，口碑持续提升',
    },
  ];

  cards.forEach((card, index) => {
    const bg = shape('roundRect', {
      id: `${card.id}-bg`,
      x: 0,
      y: 0,
      width: 396,
      height: 304,
      radius: 24,
      fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
      shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 },
    });
    const accentBar = shape('rect', {
      id: `${card.id}-bar`,
      x: 32,
      y: 32,
      width: 44,
      height: 6,
      radius: 3,
      fill: { type: 'solid', color: card.accent, color2: card.accent, angle: 0, opacity: 1 },
    });
    const cardIcon = icon({
      id: `${card.id}-icon`,
      x: 316,
      y: 26,
      width: 48,
      height: 48,
      icon: card.iconName,
      color: card.accent,
      strokeWidth: 2,
    });
    const label = t({
      id: `${card.id}-label`,
      x: 32,
      y: 76,
      width: 260,
      height: 34,
      text: card.label,
      style: { fontSize: 24, fontWeight: 500, color: MUTED_ON_LIGHT, valign: 'middle' },
    });
    const num = t({
      id: `${card.id}-num`,
      x: 30,
      y: 118,
      width: 344,
      height: 92,
      text: card.value,
      counter: {
        from: 0,
        to: card.to,
        decimals: card.decimals,
        separator: card.separator,
        prefix: '',
        suffix: card.suffix,
      },
      style: {
        fontFamily: SERIF_FONT,
        fontSize: 68,
        fontWeight: 700,
        color: INK,
        lineHeight: 1.15,
        valign: 'middle',
      },
    });
    const note = t({
      id: `${card.id}-note`,
      x: 32,
      y: 236,
      width: 340,
      height: 40,
      text: card.note,
      style: { fontSize: 21, fontWeight: 500, color: '#266A5A', valign: 'middle' },
    });
    const cardGroup = group([bg, accentBar, cardIcon, label, num, note], {
      id: card.id,
      name: `KPI：${card.label}`,
      x: card.x,
      y: 296,
      width: 396,
      height: 304,
    });
    animate(cardGroup, 'riseIn', { startMode: 'delay', delay: 300 + index * 80, duration: 600 });
    animate(num, 'counterUp', { startMode: 'delay', delay: 400 + index * 80, duration: 1600 });
    add(p, cardGroup);
  });

  // 目标达成面板
  const targetBg = shape('roundRect', {
    id: 'kpi-target-bg',
    x: 0,
    y: 0,
    width: 1680,
    height: 256,
    radius: 28,
    fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
    stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
    shadow: { enabled: true, color: PINE, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.07 },
  });
  const targetBar = shape('rect', {
    id: 'kpi-target-bar',
    x: 44,
    y: 44,
    width: 6,
    height: 64,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  const targetLabel = t({
    id: 'kpi-target-label',
    x: 64,
    y: 34,
    width: 320,
    height: 34,
    text: '年度目标达成率',
    style: { fontSize: 24, fontWeight: 500, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  const achieve = t({
    id: 'kpi-achieve',
    x: 58,
    y: 72,
    width: 420,
    height: 124,
    text: '106%',
    counter: { from: 0, to: 106, decimals: 0, separator: false, prefix: '', suffix: '%' },
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 96,
      fontWeight: 700,
      color: INK,
      lineHeight: 1.1,
      valign: 'middle',
    },
  });
  const targetAnnot = t({
    id: 'kpi-target-annot',
    x: 64,
    y: 200,
    width: 500,
    height: 34,
    text: '目标 3.62 亿元 · 实际 3.84 亿元',
    style: { fontSize: 21, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  const progressLabel = t({
    id: 'kpi-progress-label',
    x: 600,
    y: 42,
    width: 240,
    height: 34,
    text: '完成进度',
    style: { fontSize: 22, fontWeight: 600, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  const targetProgress = progress({
    id: 'kpi-progress',
    name: '目标达成进度条',
    x: 600,
    y: 104,
    width: 1040,
    height: 32,
    value: 100,
    orientation: 'horizontal',
    trackColor: '#E3EAE5',
    fillColor: MARIGOLD,
    fillColor2: CORAL,
    radius: 16,
    showLabel: true,
    labelColor: INK,
    fontSize: 28,
    labelPosition: 'right',
  });
  const targetNote = t({
    id: 'kpi-target-note',
    x: 600,
    y: 168,
    width: 800,
    height: 36,
    text: '超额完成 0.22 亿元，为 2027 年打下坚实基础。',
    style: { fontSize: 22, fontWeight: 500, color: '#266A5A', valign: 'middle' },
  });
  const badgeBg = shape('roundRect', {
    id: 'kpi-badge-bg',
    x: 1500,
    y: 40,
    width: 140,
    height: 44,
    radius: 22,
    fill: { type: 'solid', color: PINE, color2: PINE, angle: 0, opacity: 1 },
  });
  const badgeText = t({
    id: 'kpi-badge-text',
    x: 1500,
    y: 46,
    width: 140,
    height: 32,
    text: '超额 6%',
    style: { fontSize: 20, fontWeight: 700, color: MARIGOLD, align: 'center', valign: 'middle' },
  });
  const targetGroup = group(
    [
      targetBg,
      targetBar,
      targetLabel,
      achieve,
      targetAnnot,
      progressLabel,
      targetProgress,
      targetNote,
      badgeBg,
      badgeText,
    ],
    { id: 'kpi-target', name: '目标达成面板', x: 120, y: 636, width: 1680, height: 256 },
  );
  animate(targetGroup, 'riseIn', { startMode: 'delay', delay: 660, duration: 620 });
  animate(achieve, 'counterUp', { startMode: 'delay', delay: 800, duration: 1400 });
  animate(targetProgress, 'barFill', { startMode: 'delay', delay: 860, duration: 1200 });
  animate(targetNote, 'fadeIn', { startMode: 'delay', delay: 980 });
  animate(badgeBg, 'fadeIn', { startMode: 'delay', delay: 1040 });
  animate(badgeText, 'fadeIn', { startMode: 'delay', delay: 1040 });

  const footer = t({
    id: 'kpi-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '02 / 30 · 年度概览',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1120 });

  const next = btn({
    id: 'kpi-next',
    x: 1480,
    y: 958,
    width: 320,
    height: 60,
    label: '下一节：收入与增长',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1120 });
  interact(next, 'click', [act.goto('ar-revenue')]);

  // 达成率口径热点：点击弹出说明并播放提示音
  const achieveHot = hotspot({
    id: 'annual-kpi-hot',
    name: '达成率口径热点',
    x: 1400,
    y: 800,
    width: 52,
    height: 52,
    label: '达成率口径',
    tip: '达成率 = 实际营收 ÷ 年度目标 = 3.84 ÷ 3.62 ≈ 106%，四舍五入取整；目标 3.62 亿元为年初董事会批准口径。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  animate(achieveHot, 'zoomIn', { startMode: 'delay', delay: 1080, duration: 460 });
  interact(achieveHot, 'click', [act.audio('annual-audio-chime', false)]);

  // 指标口径卡（初始隐藏，点击按钮或按 H 切换）
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'annual-kpi-tip-bg',
        name: '指标口径卡底板',
        x: 0,
        y: 0,
        width: 1160,
        height: 250,
        radius: 24,
        fill: { type: 'linear', color: '#173E39', color2: '#0F2E2B', angle: 140, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
        shadow: { enabled: true, color: PINE, blur: 30, offsetX: 0, offsetY: 12, opacity: 0.24 },
      }),
      icon({ id: 'annual-kpi-tip-icon', name: '口径说明图标', x: 24, y: 22, width: 48, height: 48, icon: 'shield', color: MARIGOLD, strokeWidth: 2 }),
      t({
        id: 'annual-kpi-tip-title',
        name: '口径卡标题',
        x: 86,
        y: 24,
        width: 760,
        height: 42,
        text: '指标口径说明（管理层汇报口径）',
        style: { fontSize: 26, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'annual-kpi-tip-body',
        name: '口径卡正文',
        x: 26,
        y: 82,
        width: 1108,
        height: 150,
        text: '· 全年营收 3.84 亿元：合并报表口径、不含税，剔除内部交易；同比基数 3.13 亿元，增速 22.6%。\n· 付费客户 2,860 家：统计年度内至少 1 笔实付订单的企业账户，按统一社会信用代码去重。\n· 客户留存率 94.2%：期末活跃客户 ÷ 期初客户，包含续约与增购；战略客户续约率 98%。\n· 净推荐值 NPS 71 分：季度滚动调研，按“推荐者占比 − 贬损者占比”计算，较去年 +9 分。',
        style: { fontSize: 20, color: '#DCEAE6', lineHeight: 1.62, wrap: true },
      }),
    ],
    { id: 'annual-kpi-tip-card', name: '指标口径说明卡（初始隐藏）', x: 620, y: 610, width: 1160, height: 250, visible: false },
  );

  const tipBtn = btn({
    id: 'annual-kpi-tip-btn',
    name: '指标口径按钮',
    x: 660,
    y: 958,
    width: 210,
    height: 60,
    label: '指标口径',
    icon: 'info',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: '#E7EFEA',
      textColor: PINE,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: PINE,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 1160, duration: 480 });
  interact(tipBtn, 'click', [act.toggle('annual-kpi-tip-card', 'rise'), act.toggleVar('ar_tip_on')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-kpi-tip-card', 'zoom')]);
  addHoverHint(tipBtn, 'annual-kpi-hover-hint');
  addPressFeedback(tipBtn);

  const hoverHint = t({
    id: 'annual-kpi-hover-hint',
    name: '口径按钮悬停提示（初始隐藏）',
    x: 890,
    y: 974,
    width: 400,
    height: 32,
    visible: false,
    text: '点击切换口径卡 · 双击播放提示音',
    style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' },
  });

  interact(p, 'pageEnter', [act.setVar('ar_tip_on', 'off'), act.hide('annual-kpi-tip-card', 'none')]);
  interact(p, 'backgroundClick', [act.hide('annual-kpi-tip-card', 'fade')]);
  interact(p, 'keyDown', [act.toggle('annual-kpi-tip-card', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, kicker, rule, title, date, lead, divider, targetGroup, achieveHot, tipCard, tipBtn, hoverHint, footer, next);
  richNotes(p, {
    minutes: 4,
    script:
      '2026 年全年营收 3.84 亿元，同比增长 22.6%；付费客户 2,860 家，同比增长 31.4%；续约与留存率 94.2%，NPS 71 分。年度目标 3.62 亿元，实际完成 3.84 亿元，目标达成率 106%，超额完成 0.22 亿元。四张卡片分别对应营收、客户、留存与口碑四个维度，数字滚动结束后可以请现场同事一起复述这四个数。右下角热点解释达成率的算法：实际营收除以年度目标。',
    goal: '让听众用 1 分钟记住四组核心经营指标，并理解 106% 达成率的计算方式与口径。',
    points: [
      '全年营收 3.84 亿元，同比 +22.6%，较年度目标 3.62 亿元超额 0.22 亿元。',
      '付费客户 2,860 家，同比 +31.4%；客户留存率 94.2%，NPS 71 分（较去年 +9 分）。',
      '目标达成率 = 3.84 ÷ 3.62 ≈ 106%，四舍五入取整，目标为年初董事会批准口径。',
      '四个指标均采用合并报表口径，统计范围与去重规则可在「指标口径」卡片中查看。',
    ],
    question: '年度目标 3.62 亿元，实际完成 3.84 亿元，超额多少？达成率怎么算？',
    answer: '超额 0.22 亿元；达成率 = 3.84 ÷ 3.62 ≈ 106%。',
    operation:
      '点击「指标口径」按钮或按 H 键展开/收起口径说明卡（按钮同时演示变量 toggle）；双击按钮或点击「达成率口径」热点可播放提示音；点击画布空白处收起口径卡；按 F 进入全屏；点击「下一节」进入收入与增长。',
    transition: '看清总量之后，我们拆到季度和业务线，看看增长是怎么发生的。',
  });
  addFolio(p, 'kpi-num', '02 / 30', 1640, 62, FAINT_ON_LIGHT);
  return p;
}

// ---------- 收入与增长 ----------
function revenuePage(): Page {
  const p = page(
    'ar-revenue',
    '收入与增长',
    { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 },
    { type: 'push', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'rev-kicker',
    x: 120,
    y: 64,
    width: 520,
    height: 32,
    text: '02 / REVENUE & GROWTH',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'rev-title',
    x: 120,
    y: 96,
    width: 1100,
    height: 80,
    text: '收入与增长：四个季度逐季走高',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: IVORY,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });

  const summary = t({
    id: 'rev-summary',
    x: 1220,
    y: 112,
    width: 580,
    height: 36,
    text: '全年营收 3.84 亿元 · 同比 +22.6%',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

  const lead = t({
    id: 'annual-rev-lead',
    name: '页面导语',
    x: 122,
    y: 228,
    width: 960,
    height: 30,
    text: '示例数据：季度营收按四大业务线合并口径归集，不含税；点击右侧「详情」查看三条增长洞察。',
    style: { fontSize: 19, color: '#8FA9A3', valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });

  // 季度营收面积图
  const revenueChart = chart({
    id: 'rev-chart',
    name: '季度营收图',
    x: 120,
    y: 264,
    width: 980,
    height: 500,
    chartType: 'area',
    title: '季度营收（亿元）',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '季度营收', values: [0.78, 0.91, 1.02, 1.13], color: CHART_PALETTE_DARK[0] }],
    options: { ...darkChartBase, yMax: 1.3, legendPosition: 'bottom' },
  });
  animate(revenueChart, 'chartReveal', { startMode: 'delay', delay: 240, duration: 1200 });

  const note = t({
    id: 'rev-note',
    x: 120,
    y: 796,
    width: 820,
    height: 36,
    text: 'Q2 起连续三个季度环比正增长 · Q4 单季营收 1.13 亿元',
    style: { fontSize: 22, color: '#A8C0BA', valign: 'middle' },
  });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 900 });

  add(p, kicker, title, summary, lead, revenueChart, note);

  // 三条洞察卡片（悬停上浮，按钮切换详情）
  const insights = [
    {
      id: 'rev-card-1',
      y: 264,
      iconName: 'tag',
      color: MARIGOLD,
      title: '提价：产品价值稳步抬升',
      desc: '全年专业版客单价提升 6.8%，高配版本占比持续上升。',
      btnId: 'rev-btn-1',
      detailId: 'rev-detail-1',
    },
    {
      id: 'rev-card-2',
      y: 424,
      iconName: 'rocket',
      color: CORAL,
      title: '新品：第二曲线加速',
      desc: '智能工作台与行业模板包合计贡献营收 0.34 亿元。',
      btnId: 'rev-btn-2',
      detailId: 'rev-detail-2',
    },
    {
      id: 'rev-card-3',
      y: 584,
      iconName: 'briefcase',
      color: MINT,
      title: '大客户：战略客户压舱石',
      desc: '46 家百万级客户贡献 1.12 亿元，续约率 98%。',
      btnId: 'rev-btn-3',
      detailId: 'rev-detail-3',
    },
  ];

  const detailIds = insights.map((item) => item.detailId);
  insights.forEach((item, index) => {
    const bg = shape('roundRect', {
      id: `${item.id}-bg`,
      x: 0,
      y: 0,
      width: 660,
      height: 140,
      radius: 20,
      fill: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
      stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
    });
    const cardIcon = icon({
      id: `${item.id}-icon`,
      x: 28,
      y: 40,
      width: 60,
      height: 60,
      icon: item.iconName,
      color: item.color,
      strokeWidth: 2,
    });
    const cardTitle = t({
      id: `${item.id}-title`,
      x: 104,
      y: 22,
      width: 410,
      height: 40,
      text: item.title,
      style: { fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' },
    });
    const cardDesc = t({
      id: `${item.id}-desc`,
      x: 104,
      y: 66,
      width: 410,
      height: 68,
      text: item.desc,
      style: { fontSize: 20, color: '#A8C0BA', lineHeight: 1.32, wrap: true },
    });
    const detailBtn = btn({
      id: item.btnId,
      x: 528,
      y: 46,
      width: 104,
      height: 48,
      label: '详情',
      icon: '',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: MARIGOLD,
        hoverBackground: '#FFD06B',
        textColor: INK,
        fontSize: 20,
        fontWeight: 600,
        radius: 24,
        borderColor: MARIGOLD,
        borderWidth: 0,
        paddingX: 14,
      },
    });
    const cardGroup = group([bg, cardIcon, cardTitle, cardDesc, detailBtn], {
      id: item.id,
      name: `洞察：${item.title}`,
      x: 1140,
      y: item.y,
      width: 660,
      height: 140,
    });
    animate(cardGroup, 'riseIn', { startMode: 'delay', delay: 320 + index * 100, duration: 560 });
    animate(cardGroup, 'hoverLift');

    const others = detailIds.filter((id) => id !== item.detailId);
    interact(detailBtn, 'click', [
      ...others.map((id) => act.hide(id, 'fade')),
      act.toggle(item.detailId, 'rise'),
    ]);
    add(p, cardGroup);
  });

  // 洞察详情（默认隐藏，点击对应详情按钮切换）
  const details = [
    {
      id: 'rev-detail-1',
      text: '提价洞察：专业版客单价由 1.18 万元提升至 1.26 万元，价格体系优化全年贡献营收增量约 0.21 亿元。',
    },
    {
      id: 'rev-detail-2',
      text: '新品洞察：智能工作台与行业模板包合计贡献 0.34 亿元，占增值服务收入的 50%，成为第二增长曲线的主要来源。',
    },
    {
      id: 'rev-detail-3',
      text: '大客户洞察：年付费 100 万元以上的战略客户达到 46 家，贡献营收 1.12 亿元，占全年营收的 29.2%，续约率 98%。',
    },
  ];
  details.forEach((item) => {
    add(
      p,
      t({
        id: item.id,
        name: '洞察详情',
        x: 1140,
        y: 744,
        width: 660,
        height: 156,
        visible: false,
        text: item.text,
        padding: 24,
        radius: 20,
        background: { type: 'solid', color: '#1A443E', color2: '#1A443E', angle: 0, opacity: 1 },
        style: { fontSize: 22, color: '#DCEAE6', lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    );
  });

  const footer = t({
    id: 'rev-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '03 / 30 · 收入与增长',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000 });

  const next = btn({
    id: 'rev-next',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: '下一节：业务结构',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1040 });
  interact(next, 'click', [act.goto('ar-structure')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addHoverHint(next, 'annual-rev-next-hint');
  addPressFeedback(next);

  // 季度拆解热点：点击弹出说明并播放提示音
  const quarterHot = hotspot({
    id: 'annual-rev-hot',
    name: '季度拆解热点',
    x: 1010,
    y: 276,
    width: 50,
    height: 50,
    label: '季度拆解',
    tip: 'Q1 0.78 亿 → Q2 0.91 亿 → Q3 1.02 亿 → Q4 1.13 亿元；Q4 环比 +10.8%，四个季度连续正增长。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(quarterHot, 'zoomIn', { startMode: 'delay', delay: 980, duration: 460 });
  interact(quarterHot, 'click', [act.audio('annual-audio-chime', false)]);

  // 讲解提示（初始隐藏，点击按钮切换）
  const coach = t({
    id: 'annual-rev-coach',
    name: '讲解提示卡（初始隐藏）',
    x: 120,
    y: 840,
    width: 960,
    height: 92,
    visible: false,
    text: '讲解提示：提价贡献 0.21 亿元、新品贡献 0.34 亿元、大客户贡献 1.12 亿元，三项合计 1.67 亿元；其余 2.17 亿元来自存量客户续约与增购，是营收的基本盘。',
    padding: 14,
    radius: 18,
    background: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
    style: { fontSize: 20, color: '#DCEAE6', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const tipBtn = btn({
    id: 'annual-rev-tip-btn',
    name: '讲解提示按钮',
    x: 660,
    y: 958,
    width: 220,
    height: 60,
    label: '讲解提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1A443E',
      hoverBackground: '#22554E',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 1120, duration: 480 });
  interact(tipBtn, 'click', [act.toggle('annual-rev-coach', 'rise')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-rev-coach', 'zoom')]);
  addHoverHint(tipBtn, 'annual-rev-hover-hint');
  addPressFeedback(tipBtn);

  const hoverHint = t({
    id: 'annual-rev-hover-hint',
    name: '讲解提示按钮悬停提示（初始隐藏）',
    x: 900,
    y: 974,
    width: 380,
    height: 32,
    visible: false,
    text: '点击展开讲解提示 · 双击播提示音',
    style: { fontSize: 18, color: '#7FA09A', valign: 'middle' },
  });
  const nextHint = t({
    id: 'annual-rev-next-hint',
    name: '下一节悬停提示（初始隐藏）',
    x: 1180,
    y: 974,
    width: 290,
    height: 32,
    visible: false,
    text: '进入业务结构 · 双击播提示音',
    style: { fontSize: 18, color: '#7FA09A', align: 'right', valign: 'middle' },
  });

  interact(p, 'backgroundClick', [act.hide('annual-rev-coach', 'fade'), act.hide('annual-rev-hover-hint', 'fade'), act.hide('annual-rev-next-hint', 'fade')]);
  interact(p, 'keyDown', [act.toggle('annual-rev-coach', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, coach, tipBtn, hoverHint, nextHint, footer, next);
  richNotes(p, {
    minutes: 4,
    script:
      '全年营收 3.84 亿元，四个季度分别为 0.78、0.91、1.02、1.13 亿元，逐季上行。增长主要来自三方面：价格体系优化贡献约 0.21 亿元，新品贡献 0.34 亿元，大客户贡献 1.12 亿元。点击右侧三个「详情」按钮可展开各项洞察；点击「讲解提示」可以看到三项增量合计 1.67 亿元，其余 2.17 亿元来自存量客户的续约与增购，是营收的基本盘。',
    goal: '用季度面积图与三条洞察，讲清 3.84 亿元营收的节奏与增量来源。',
    points: [
      '四个季度营收 0.78 → 0.91 → 1.02 → 1.13 亿元，Q2 起连续三个季度环比正增长，Q2 环比 +16.7% 最快。',
      '提价：专业版客单价由 1.18 万元提升至 1.26 万元，贡献营收增量约 0.21 亿元。',
      '新品：智能工作台与行业模板包合计贡献 0.34 亿元，占增值服务收入的 50%。',
      '大客户：46 家百万级客户贡献 1.12 亿元，占全年营收 29.2%，续约率 98%。',
    ],
    question: '四个季度中，哪个季度环比增速最快？大约是多少？',
    answer: 'Q2 环比增速最快：0.91 ÷ 0.78 − 1 ≈ 16.7%（Q3 约 +12.1%，Q4 约 +10.8%）。',
    operation:
      '点击右侧任一「详情」按钮展开对应洞察（其余自动收起）；点击「讲解提示」或按 H 展开/收起讲解卡；点击图表右上「季度拆解」热点可听提示音并查看季度数据；双击「下一节」播放提示音；按 F 全屏，点击空白处收起提示。',
    transition: '知道增量从哪里来之后，我们用环形图看四条业务线的结构变化。',
  });
  addFolio(p, 'rev-num', '03 / 30', 1640, 62, '#6F8D86');
  return p;
}

// ---------- 业务结构 ----------
function structurePage(): Page {
  const p = page(
    'ar-structure',
    '业务结构',
    { type: 'gradient', color: IVORY, color2: '#E7EFE9', angle: 135 },
    { type: 'slideRight', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'str-kicker',
    x: 120,
    y: 64,
    width: 460,
    height: 32,
    text: '03 / BUSINESS MIX',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'str-rule',
    x: 120,
    y: 108,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'str-title',
    x: 120,
    y: 116,
    width: 1000,
    height: 80,
    text: '业务结构：第二增长曲线成型',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: INK,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 140 });

  const sub = t({
    id: 'str-sub',
    x: 1280,
    y: 118,
    width: 520,
    height: 36,
    text: '四条业务线合计 3.84 亿元',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 200 });

  const lead = t({
    id: 'annual-str-lead',
    name: '页面导语',
    x: 122,
    y: 230,
    width: 1100,
    height: 30,
    text: '示例数据：业务线收入按签约产品归集，四条业务线合计 3.84 亿元，增值服务与生态合作构成第二曲线。',
    style: { fontSize: 19, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });

  // 业务线营收环形图（切片颜色按浅色分类色板固定顺序）
  const donut = chart({
    id: 'str-chart',
    name: '业务线营收环形图',
    x: 120,
    y: 272,
    width: 720,
    height: 596,
    chartType: 'donut',
    title: '业务线营收构成（亿元）',
    categories: ['企业版', '专业版', '增值服务', '生态合作'],
    series: [{ name: '业务线营收', values: [1.62, 1.18, 0.68, 0.36], color: CHART_PALETTE[0] }],
    options: {
      palette: [...CHART_PALETTE],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      yMin: null,
      yMax: null,
      smooth: false,
      valuePrefix: '',
      valueSuffix: ' 亿',
      fontSize: 20,
      titleSize: 26,
      titleColor: INK,
      textColor: MUTED_ON_LIGHT,
      axisColor: '#CBD7D3',
      gridColor: '#E5EDEA',
      barRadius: 8,
      donutInner: 0.62,
      background: '#FFFFFF',
      radius: 24,
      padding: 28,
      legendPosition: 'bottom',
    },
  });
  animate(donut, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1200 });
  add(p, kicker, rule, title, sub, lead, donut);

  // 结构亮点横幅
  const highlight = group(
    [
      shape('roundRect', {
        id: 'str-hl-bg',
        x: 0,
        y: 0,
        width: 900,
        height: 112,
        radius: 22,
        fill: { type: 'solid', color: PINE, color2: PINE, angle: 0, opacity: 1 },
      }),
      shape('rect', {
        id: 'str-hl-bar',
        x: 26,
        y: 28,
        width: 6,
        height: 56,
        radius: 3,
        fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
      }),
      icon({ id: 'str-hl-icon', x: 50, y: 32, width: 48, height: 48, icon: 'sparkles', color: MARIGOLD, strokeWidth: 2 }),
      t({
        id: 'str-hl-title',
        x: 116,
        y: 18,
        width: 750,
        height: 44,
        text: '第二增长曲线：增值服务占比 17.7%',
        style: { fontSize: 30, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'str-hl-sub',
        x: 116,
        y: 66,
        width: 750,
        height: 32,
        text: '增值服务与生态合作合计占比 27.1%，第二曲线持续抬升',
        style: { fontSize: 20, color: '#A8C0BA', valign: 'middle' },
      }),
    ],
    { id: 'str-highlight', name: '结构亮点', x: 900, y: 272, width: 900, height: 112 },
  );
  animate(highlight, 'riseIn', { startMode: 'delay', delay: 340, duration: 600 });
  add(p, highlight);

  // 四条业务线列表
  const lines = [
    { name: '企业版', value: '1.62 亿元', share: '42.2%', note: '稳健基本盘', color: CHART_PALETTE[0] },
    { name: '专业版', value: '1.18 亿元', share: '30.7%', note: '核心支柱', color: CHART_PALETTE[1] },
    { name: '增值服务', value: '0.68 亿元', share: '17.7%', note: '第二曲线', color: CHART_PALETTE[2] },
    { name: '生态合作', value: '0.36 亿元', share: '9.4%', note: '生态新芽', color: CHART_PALETTE[3] },
  ];
  lines.forEach((line, index) => {
    const rowY = 404 + index * 68;
    const rowGroup = group(
      [
        shape('roundRect', {
          id: `str-row-${index + 1}-dot`,
          x: 0,
          y: 18,
          width: 8,
          height: 28,
          radius: 4,
          fill: { type: 'solid', color: line.color, color2: line.color, angle: 0, opacity: 1 },
        }),
        t({
          id: `str-row-${index + 1}-name`,
          x: 28,
          y: 8,
          width: 200,
          height: 44,
          text: line.name,
          style: { fontSize: 28, fontWeight: 600, color: INK, valign: 'middle' },
        }),
        t({
          id: `str-row-${index + 1}-value`,
          x: 260,
          y: 8,
          width: 220,
          height: 44,
          text: line.value,
          style: { fontSize: 28, fontWeight: 700, color: INK, valign: 'middle' },
        }),
        t({
          id: `str-row-${index + 1}-note`,
          x: 520,
          y: 12,
          width: 220,
          height: 36,
          text: line.note,
          style: { fontSize: 20, color: '#6B7F79', valign: 'middle' },
        }),
        t({
          id: `str-row-${index + 1}-share`,
          x: 780,
          y: 8,
          width: 120,
          height: 44,
          text: line.share,
          style: { fontSize: 28, fontWeight: 600, color: PINE, align: 'right', valign: 'middle' },
        }),
      ],
      { id: `str-row-${index + 1}`, name: `业务线：${line.name}`, x: 900, y: rowY, width: 900, height: 60 },
    );
    animate(rowGroup, 'riseIn', { startMode: 'delay', delay: 460 + index * 60, duration: 480 });
    add(p, rowGroup);
  });

  // 列表分隔线
  [466, 534, 602, 670].forEach((y, index) => {
    add(
      p,
      shape('rect', {
        id: `str-div-${index + 1}`,
        x: 900,
        y,
        width: 900,
        height: 2,
        fill: { type: 'solid', color: '#D6E1DB', color2: '#D6E1DB', angle: 0, opacity: 1 },
      }),
    );
  });

  // 三条占比进度条
  const meters = [
    {
      id: 'str-pg-1',
      x: 900,
      label: '增值服务占比',
      value: 17.7,
      color: CHART_PALETTE[2],
      color2: CHART_PALETTE[2],
    },
    {
      id: 'str-pg-2',
      x: 1210,
      label: '生态合作占比',
      value: 9.4,
      color: CHART_PALETTE[3],
      color2: CHART_PALETTE[3],
    },
    {
      id: 'str-pg-3',
      x: 1520,
      label: '新业务合计占比',
      value: 27.1,
      color: CHART_PALETTE[2],
      color2: CHART_PALETTE[3],
    },
  ];
  meters.forEach((meter, index) => {
    const meterLabel = t({
      id: `${meter.id}-label`,
      x: 0,
      y: 0,
      width: 260,
      height: 34,
      text: meter.label,
      style: { fontSize: 22, fontWeight: 600, color: INK, valign: 'middle' },
    });
    const meterBar = progress({
      id: `${meter.id}-bar`,
      name: meter.label,
      x: 0,
      y: 48,
      width: 260,
      height: 22,
      value: meter.value,
      orientation: 'horizontal',
      trackColor: '#E3EAE5',
      fillColor: meter.color,
      fillColor2: meter.color2,
      radius: 11,
      showLabel: true,
      labelColor: INK,
      fontSize: 22,
      labelPosition: 'right',
    });
    const meterGroup = group([meterLabel, meterBar], {
      id: meter.id,
      name: meter.label,
      x: meter.x,
      y: 704,
      width: 270,
      height: 88,
    });
    animate(meterGroup, 'riseIn', { startMode: 'delay', delay: 720 + index * 80, duration: 520 });
    animate(meterBar, 'barFill', { startMode: 'delay', delay: 800 + index * 80, duration: 1200 });
    add(p, meterGroup);
  });

  const footnote = t({
    id: 'str-foot',
    x: 900,
    y: 812,
    width: 900,
    height: 34,
    text: '增值服务收入 0.68 亿元，同比 +48.6%；生态合作收入 0.36 亿元，同比 +35.2%。',
    style: { fontSize: 20, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(footnote, 'fadeIn', { startMode: 'delay', delay: 1000 });

  const footer = t({
    id: 'str-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '04 / 30 · 业务结构',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1060 });

  const next = btn({
    id: 'str-next',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: '下一节：区域对比',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1100 });
  interact(next, 'click', [act.goto('ar-region')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 口径补充与热点
  const basis = t({
    id: 'annual-str-basis',
    name: '业务线归集口径',
    x: 900,
    y: 850,
    width: 780,
    height: 30,
    text: '口径：业务线收入按签约产品归集，增值服务含订阅、模板包与数据服务。',
    style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(basis, 'fadeIn', { startMode: 'delay', delay: 960 });

  const mixHot = hotspot({
    id: 'annual-str-hot',
    name: '新业务口径热点',
    x: 900,
    y: 886,
    width: 52,
    height: 52,
    label: '新业务口径',
    tip: '增值服务 = 智能工作台订阅 + 行业模板包 + 数据服务；生态合作 = 渠道分成 + 联合方案。二者合计 1.04 亿元，占 27.1%。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 340,
  });
  animate(mixHot, 'zoomIn', { startMode: 'delay', delay: 1040, duration: 460 });
  interact(mixHot, 'click', [act.audio('annual-audio-chime', false)]);

  const soundBtn = btn({
    id: 'annual-str-sound',
    name: '播放提示音按钮',
    x: 660,
    y: 958,
    width: 240,
    height: 60,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 22,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 1140, duration: 460 });
  interact(soundBtn, 'click', [act.audio('annual-audio-chime', false), act.show('annual-str-sound-tip', 'fade')]);
  interact(soundBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false), act.show('annual-str-sound-tip', 'pop')]);
  addHoverHint(soundBtn, 'annual-str-sound-tip');
  addPressFeedback(soundBtn);

  const soundTip = t({
    id: 'annual-str-sound-tip',
    name: '提示音反馈（初始隐藏）',
    x: 920,
    y: 974,
    width: 440,
    height: 32,
    visible: false,
    text: '提示音已播放 · 按 F 可进入全屏演示',
    style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' },
  });

  interact(p, 'backgroundClick', [act.hide('annual-str-sound-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, footnote, basis, mixHot, soundBtn, soundTip, footer, next);
  richNotes(p, {
    minutes: 3,
    script:
      '从业务结构看，企业版收入 1.62 亿元，占比 42.2%；专业版 1.18 亿元，占比 30.7%；增值服务 0.68 亿元，占比 17.7%；生态合作 0.36 亿元，占比 9.4%。增值服务与生态合作合计占比 27.1%，第二增长曲线已经成型，其中增值服务收入同比增长 48.6%。右侧三条进度条分别展示增值服务占比、生态合作占比与新业务合计占比，底部「新业务口径」热点解释了两类收入的归集范围。',
    goal: '让听众看懂 3.84 亿元营收的结构，理解「第二增长曲线」27.1% 占比的含金量。',
    points: [
      '企业版 1.62 亿元（42.2%）与专业版 1.18 亿元（30.7%）仍是基本盘。',
      '增值服务 0.68 亿元（17.7%，同比 +48.6%）与生态合作 0.36 亿元（9.4%，同比 +35.2%）合计 27.1%。',
      '口径：业务线收入按签约产品归集；增值服务含智能工作台订阅、行业模板包与数据服务。',
      '三条进度条对应 17.7%、9.4% 与 27.1%，用于对比不同新业务口径下的占比变化。',
    ],
    question: '增值服务与生态合作合计占比是多少？其中增速最快的是哪条线？',
    answer: '合计占比 27.1%；增值服务同比 +48.6%，是四条业务线中增速最快的。',
    operation:
      '点击环形图或右侧进度条可直接讲解；点击「新业务口径」热点查看归集范围并听提示音；点击「播放提示音」或悬停查看反馈（双击播放另一段提示音）；双击「下一节」播放提示音；按 F 全屏。',
    transition: '结构看完了，我们再把镜头拉到区域，看增长发生在哪些地方。',
  });
  addFolio(p, 'str-num', '04 / 30', 1640, 62, FAINT_ON_LIGHT);
  return p;
}

// ---------- 区域对比 ----------
function regionPage(): Page {
  const p = page(
    'ar-region',
    '区域对比',
    { type: 'gradient', color: PINE_DEEP, color2: '#133631', angle: 120 },
    { type: 'zoom', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'reg-kicker',
    x: 120,
    y: 64,
    width: 440,
    height: 32,
    text: '04 / REGIONAL MIX',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'reg-title',
    x: 120,
    y: 96,
    width: 1000,
    height: 80,
    text: '区域对比：华东稳盘，海外起势',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: IVORY,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });

  const summary = t({
    id: 'reg-summary',
    x: 1240,
    y: 112,
    width: 560,
    height: 36,
    text: '全国五大区域合计 3.84 亿元',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

  const lead = t({
    id: 'annual-reg-lead',
    name: '页面导语',
    x: 122,
    y: 228,
    width: 1000,
    height: 30,
    text: '示例数据：区域按客户签约主体归属，海外含港澳台与东南亚，按美元折算人民币。',
    style: { fontSize: 19, color: '#8FA9A3', valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });

  // 区域营收横向条形图
  const regionChart = chart({
    id: 'reg-chart',
    name: '区域营收条形图',
    x: 120,
    y: 264,
    width: 960,
    height: 500,
    chartType: 'hbar',
    title: '区域营收（亿元）',
    categories: ['华东', '华北', '华南', '西部', '海外'],
    series: [
      { name: '区域营收', values: [1.42, 0.96, 0.79, 0.41, 0.26], color: CHART_PALETTE_DARK[0] },
    ],
    options: { ...darkChartBase, yMax: 1.6, smooth: false, barRadius: 8, legendPosition: 'top' },
  });
  animate(regionChart, 'chartReveal', { startMode: 'delay', delay: 240, duration: 1200 });

  const note = t({
    id: 'reg-note',
    x: 120,
    y: 800,
    width: 920,
    height: 36,
    text: '五大区域全部实现正增长；海外同比 +52.4%，增速领跑。',
    style: { fontSize: 24, color: '#A8C0BA', valign: 'middle' },
  });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 880 });

  // 重点区域表格
  const sectionTitle = t({
    id: 'reg-sect',
    x: 1120,
    y: 262,
    width: 460,
    height: 44,
    text: '重点区域 Top 3',
    style: { fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' },
  });
  animate(sectionTitle, 'slideInRight', { startMode: 'delay', delay: 320 });

  const regionTable = table({
    id: 'reg-table',
    name: '重点区域表格',
    x: 1120,
    y: 320,
    width: 680,
    height: 216,
    columns: ['区域', '营收', '增速', '客户数'],
    rows: [
      ['华东', '1.42 亿', '+18.4%', '1,080 家'],
      ['华北', '0.96 亿', '+21.2%', '760 家'],
      ['华南', '0.79 亿', '+27.5%', '590 家'],
    ],
    columnWeights: [1.1, 1, 1, 1.1],
    style: {
      headerBg: MARIGOLD,
      headerColor: INK,
      rowBg: '#143833',
      altRowBg: '#183F3A',
      borderColor: PINE_LINE,
      borderWidth: 1,
      textColor: '#E7F1EE',
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 18,
      rowHeight: 54,
      headerHeight: 54,
      radius: 18,
      align: 'left',
    },
  });
  animate(regionTable, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });

  // 华东 / 海外热点说明卡
  const calloutBg1 = shape('roundRect', {
    id: 'reg-call-bg-1',
    x: 1120,
    y: 576,
    width: 680,
    height: 96,
    radius: 20,
    fill: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
    stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
  });
  const hotspotEast = hotspot({
    id: 'reg-hot-1',
    name: '华东热点',
    x: 1146,
    y: 596,
    width: 56,
    height: 56,
    label: '华东 · 基本盘稳固',
    tip: '华东营收 1.42 亿元，占比 37.0%，同比 +18.4%，付费客户 1,080 家，是公司最稳固的基本盘。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  animate(calloutBg1, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(hotspotEast, 'zoomIn', { startMode: 'delay', delay: 700, duration: 460 });

  const calloutBg2 = shape('roundRect', {
    id: 'reg-call-bg-2',
    x: 1120,
    y: 696,
    width: 680,
    height: 96,
    radius: 20,
    fill: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
    stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
  });
  const hotspotOverseas = hotspot({
    id: 'reg-hot-2',
    name: '海外热点',
    x: 1146,
    y: 716,
    width: 56,
    height: 56,
    label: '海外 · 第二增长极',
    tip: '海外营收 0.26 亿元，占比 6.8%，同比 +52.4%，是增速最快的区域，也是 2027 年重点投入方向。',
    color: MINT,
    labelColor: IVORY,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  animate(calloutBg2, 'riseIn', { startMode: 'delay', delay: 700, duration: 560 });
  animate(hotspotOverseas, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });

  const hint = t({
    id: 'reg-hint',
    x: 1120,
    y: 812,
    width: 680,
    height: 32,
    text: '点击热点圆点，查看区域详细说明',
    style: { fontSize: 20, color: FAINT_ON_DARK, valign: 'middle' },
  });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  interact(hotspotEast, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  interact(hotspotOverseas, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const footer = t({
    id: 'reg-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '05 / 30 · 区域对比',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000 });

  const next = btn({
    id: 'reg-next',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: '下一节：重点项目',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1000 });
  interact(next, 'click', [act.goto('ar-projects')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 区域口径卡（初始隐藏）
  const tipCard = t({
    id: 'annual-reg-tip-card',
    name: '区域口径卡（初始隐藏）',
    x: 120,
    y: 850,
    width: 960,
    height: 74,
    visible: false,
    text: '区域口径：按客户签约主体所在区域归属；海外含港澳台与东南亚，按美元折算人民币；跨区域联合项目按 50% 分摊收入，避免重复统计。',
    padding: 14,
    radius: 18,
    background: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
    style: { fontSize: 19, color: '#DCEAE6', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const tipBtn = btn({
    id: 'annual-reg-tip-btn',
    name: '区域口径按钮',
    x: 660,
    y: 958,
    width: 240,
    height: 60,
    label: '区域口径',
    icon: 'globe',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 1120, duration: 480 });
  interact(tipBtn, 'click', [act.toggle('annual-reg-tip-card', 'rise')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-reg-tip-card', 'zoom')]);
  addHoverHint(tipBtn, 'annual-reg-hover-hint');
  addPressFeedback(tipBtn);

  const hoverHint = t({
    id: 'annual-reg-hover-hint',
    name: '区域口径按钮悬停提示（初始隐藏）',
    x: 920,
    y: 974,
    width: 340,
    height: 32,
    visible: false,
    text: '点击切换区域口径 · 双击播提示音',
    style: { fontSize: 18, color: '#7FA09A', valign: 'middle' },
  });

  interact(p, 'keyDown', [act.toggle('annual-reg-tip-card', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('annual-reg-tip-card', 'fade')]);

  add(
    p,
    kicker,
    title,
    summary,
    lead,
    regionChart,
    note,
    calloutBg1,
    hotspotEast,
    calloutBg2,
    hotspotOverseas,
    sectionTitle,
    regionTable,
    hint,
    tipCard,
    tipBtn,
    hoverHint,
    footer,
    next,
  );
  richNotes(p, {
    minutes: 3,
    script:
      '区域层面，华东依然是基本盘，营收 1.42 亿元，占比 37.0%，同比增长 18.4%；华北 0.96 亿元、华南 0.79 亿元、西部 0.41 亿元、海外 0.26 亿元。五个区域全部正增长，海外同比增长 52.4% 领跑，华南增长 27.5%。点击右侧热点可查看华东与海外的详细说明；点击「区域口径」可以了解区域归属与外币折算规则：海外按美元折算人民币，跨区域联合项目按 50% 分摊收入。',
    goal: '用横向条形图与重点区域表格，讲清 3.84 亿元营收的区域分布与增长极。',
    points: [
      '华东 1.42 亿元（37.0%，同比 +18.4%，客户 1,080 家）是最稳固的基本盘。',
      '华北 0.96 亿元、华南 0.79 亿元（同比 +27.5%）、西部 0.41 亿元，五大区域全部正增长。',
      '海外 0.26 亿元（6.8%），同比 +52.4% 增速领跑，是 2027 年重点投入方向。',
      '口径：按客户签约主体所在区域归属；海外含港澳台与东南亚，按美元折算人民币。',
    ],
    question: '哪个区域增速最快？它为什么还不是公司的基本盘？',
    answer: '海外同比 +52.4% 增速最快，但营收仅 0.26 亿元、占比 6.8%，基数小；华东占 37.0%，才是基本盘。',
    operation:
      '点击或悬停右侧两个热点圆点查看华东与海外详情，双击热点可播放提示音；点击「区域口径」或按 H 展开/收起口径卡；点击画布空白处收起卡片；双击「下一节」播放提示音；按 F 全屏。',
    transition: '区域看清之后，我们进入项目层，看是哪几个抓手撑起了全年增量。',
  });
  addFolio(p, 'reg-num', '05 / 30', 1640, 62, '#6F8D86');
  return p;
}

// ---------- 重点项目 ----------
function projectsPage(): Page {
  const p = page(
    'ar-projects',
    '重点项目',
    { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 },
    { type: 'slideUp', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'prj-kicker',
    x: 120,
    y: 64,
    width: 420,
    height: 32,
    text: '05 / KEY PROJECTS',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'prj-rule',
    x: 120,
    y: 108,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'prj-title',
    x: 120,
    y: 114,
    width: 1120,
    height: 80,
    text: '重点项目：五个抓手，撑起全年增量',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: INK,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 140 });

  const summary = t({
    id: 'prj-summary',
    x: 1260,
    y: 118,
    width: 540,
    height: 36,
    text: 'Top 5 项目合计贡献营收 1.46 亿元',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 200 });

  const tipBtn = btn({
    id: 'annual-prj-tip-btn',
    name: '贡献口径按钮',
    x: 122,
    y: 228,
    width: 190,
    height: 44,
    label: '贡献口径',
    icon: 'info',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 19,
      fontWeight: 600,
      radius: 22,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 220, duration: 440 });

  const lead = t({
    id: 'annual-prj-lead',
    name: '页面导语',
    x: 334,
    y: 236,
    width: 900,
    height: 30,
    text: '示例数据：项目贡献按直接签约收入归集，跨项目复用组件按工时比例分摊。',
    style: { fontSize: 19, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 240 });

  // 重点项目明细表
  const projectTable = table({
    id: 'prj-table',
    name: '重点项目表格',
    x: 120,
    y: 288,
    width: 1140,
    height: 336,
    columns: ['项目', '业务线', '进度', '年度贡献', '状态'],
    rows: [
      ['智能工作台 3.0', '企业版', '92%', '0.42 亿元', '已上线'],
      ['行业模板包', '增值服务', '100%', '0.34 亿元', '已交付'],
      ['战略客户护航计划', '企业版', '88%', '0.31 亿元', '推进中'],
      ['专业版自助增长引擎', '专业版', '95%', '0.24 亿元', '已上线'],
      ['生态伙伴开放平台', '生态合作', '76%', '0.15 亿元', '灰度中'],
    ],
    columnWeights: [1.8, 1.1, 0.9, 1.0, 0.9],
    style: {
      headerBg: PINE,
      headerColor: IVORY,
      rowBg: '#FFFFFF',
      altRowBg: '#EDF2EE',
      borderColor: BORDER_LIGHT,
      borderWidth: 1,
      textColor: INK,
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 18,
      rowHeight: 56,
      headerHeight: 56,
      radius: 18,
      align: 'left',
    },
  });
  animate(projectTable, 'riseIn', { startMode: 'delay', delay: 260, duration: 600 });

  // 交付方法论翻转卡片
  const flipCard = flip({
    id: 'prj-flip',
    name: '交付方法论翻转卡',
    x: 1300,
    y: 288,
    width: 500,
    height: 264,
    radius: 22,
    titleSize: 28,
    bodySize: 18,
    hint: '点击翻转查看交付方法论',
    front: {
      title: '项目交付的底线',
      body: '所有重点项目按周对齐进度、风险与回款；发现延期风险，必须提前两周预警并给出补救方案。',
      background: '#FFFFFF',
      color: INK,
      accent: MARIGOLD,
    },
    back: {
      title: '四步闭环',
      body: '立项评审 → 双周复盘 → 里程碑验收 → 回款闭环。Top 5 项目全部按期交付，平均周期 9 天。',
      background: PINE,
      color: IVORY,
      accent: MARIGOLD,
    },
  });
  animate(flipCard, 'slideInRight', { startMode: 'delay', delay: 380, duration: 560 });
  interact(flipCard, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  // 三标签页：项目管理机制
  const mechanismTabs = tabs({
    id: 'prj-tabs',
    name: '项目管理机制',
    x: 1300,
    y: 574,
    width: 500,
    height: 320,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'prj-tab-1',
        label: '立项评审',
        title: '立项评审：先算清价值',
        body: '重点项目立项前统一评估客户价值、交付可行性与回款节奏，确保资源投向高确定性项目。',
        icon: 'target',
      },
      {
        id: 'prj-tab-2',
        label: '双周复盘',
        title: '双周复盘：让风险提前暴露',
        body: '每两周同步进度、风险与资源缺口，重点项目平均交付周期缩短 36%，全部按期交付。',
        icon: 'refresh',
      },
      {
        id: 'prj-tab-3',
        label: '验收回款',
        title: '验收回款：把收入变成现金',
        body: '里程碑验收与回款节点绑定，全年项目回款率保持在 93% 以上，经营现金流稳步改善。',
        icon: 'check',
      },
    ],
    style: {
      accent: PINE,
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      tabBg: '#E7EFEA',
      activeTabColor: PINE,
      tabColor: '#5A6D67',
      titleColor: INK,
      bodyColor: MUTED_ON_LIGHT,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
  });
  animate(mechanismTabs, 'slideInRight', { startMode: 'delay', delay: 480, duration: 560 });
  interact(mechanismTabs, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 两条亮点提示
  const highlightChips = [
    {
      id: 'prj-chip-1',
      x: 120,
      iconName: 'clock',
      accent: '#8A6200',
      bg: MARIGOLD,
      title: '平均交付周期 9 天',
      sub: '同比缩短 36%，重点项目全部按期交付',
    },
    {
      id: 'prj-chip-2',
      x: 704,
      iconName: 'thumbsUp',
      accent: '#C24725',
      bg: CORAL,
      title: '客户满意度 4.8 / 5',
      sub: '战略客户续约率 98%，NPS 提升至 71 分',
    },
  ];
  highlightChips.forEach((chip, index) => {
    const chipGroup = group(
      [
        shape('roundRect', {
          id: `${chip.id}-bg`,
          x: 0,
          y: 0,
          width: 560,
          height: 96,
          radius: 20,
          fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
          stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
          shadow: { enabled: true, color: PINE, blur: 20, offsetX: 0, offsetY: 8, opacity: 0.06 },
        }),
        icon({
          id: `${chip.id}-icon`,
          x: 22,
          y: 22,
          width: 52,
          height: 52,
          icon: chip.iconName,
          color: chip.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: chip.bg, color2: chip.bg, angle: 0, opacity: 0.24 },
          radius: 16,
        }),
        t({
          id: `${chip.id}-title`,
          x: 92,
          y: 16,
          width: 430,
          height: 36,
          text: chip.title,
          style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' },
        }),
        t({
          id: `${chip.id}-sub`,
          x: 92,
          y: 54,
          width: 440,
          height: 30,
          text: chip.sub,
          style: { fontSize: 19, color: MUTED_ON_LIGHT, valign: 'middle' },
        }),
      ],
      { id: chip.id, name: chip.title, x: chip.x, y: 660, width: 560, height: 96 },
    );
    animate(chipGroup, 'riseIn', { startMode: 'delay', delay: index * 80, duration: 540 });
    add(p, chipGroup);
  });

  // 项目贡献口径卡（初始隐藏）
  const tipCard = t({
    id: 'annual-prj-tip-card',
    name: '项目贡献口径卡（初始隐藏）',
    x: 120,
    y: 784,
    width: 1140,
    height: 104,
    visible: false,
    text: '项目贡献口径：按项目直接签约收入归集，跨项目复用组件按工时比例分摊；生态伙伴开放平台 0.15 亿元仅计入已确认分成部分，未确认部分不计入年度营收，避免提前确认。',
    padding: 16,
    radius: 20,
    background: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
    style: { fontSize: 20, color: '#DCEAE6', lineHeight: 1.55, wrap: true, valign: 'middle' },
  });

  interact(tipBtn, 'click', [act.toggle('annual-prj-tip-card', 'rise'), act.toggleVar('ar_tip_on')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-prj-tip-card', 'zoom')]);
  addPressFeedback(tipBtn);

  const footer = t({
    id: 'prj-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '06 / 30 · 重点项目',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1040 });

  const next = btn({
    id: 'prj-next',
    x: 1480,
    y: 958,
    width: 320,
    height: 60,
    label: '下一节：关键里程碑',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1080 });
  interact(next, 'click', [act.goto('ar-milestones')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  interact(p, 'keyDown', [act.toggle('annual-prj-tip-card', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('annual-prj-tip-card', 'fade')]);

  add(p, kicker, rule, title, summary, tipBtn, lead, projectTable, flipCard, mechanismTabs, tipCard, footer, next);
  richNotes(p, {
    minutes: 4,
    script:
      '全年重点抓了五个项目：智能工作台 3.0 贡献 0.42 亿元，行业模板包 0.34 亿元，战略客户护航计划 0.31 亿元，专业版自助增长引擎 0.24 亿元，生态伙伴开放平台 0.15 亿元，合计贡献 1.46 亿元。项目平均交付周期缩短到 9 天，客户满意度 4.8 分，战略客户续约率 98%。右侧卡片可点击翻转查看交付底线与四步闭环，标签页可切换查看立项评审、双周复盘与验收回款机制；点击「贡献口径」可查看项目收入的归集与分摊规则。',
    goal: '用 5 个重点项目说明全年增量的抓手，并讲清项目管理的三项机制与贡献口径。',
    points: [
      'Top 5 项目贡献：智能工作台 3.0（0.42 亿元）、行业模板包（0.34 亿元）、战略客户护航计划（0.31 亿元）、专业版自助增长引擎（0.24 亿元）、生态伙伴开放平台（0.15 亿元），合计 1.46 亿元。',
      '交付结果：平均交付周期 9 天，同比缩短 36%；客户满意度 4.8 / 5；回款率 93% 以上。',
      '机制：立项评审先算清价值，双周复盘让风险提前暴露，里程碑验收与回款绑定形成闭环。',
      '口径：按项目直接签约收入归集，跨项目复用组件按工时分摊；生态开放平台仅计入已确认分成。',
    ],
    question: '五个重点项目合计贡献多少营收？平均交付周期缩短了多少？',
    answer: '合计贡献 1.46 亿元；平均交付周期 9 天，同比缩短 36%。',
    operation:
      '点击右侧翻转卡片查看正反面（双击播放提示音）；点击标签页切换「立项评审 / 双周复盘 / 验收回款」；点击「贡献口径」或按 H 展开/收起口径卡，双击按钮播放提示音；双击「下一节」播放提示音；按 F 全屏，点击空白处收起提示。',
    transition: '项目是按季度推进的，接下来用一条时间轴回看 2026 的四个台阶。',
  });
  addFolio(p, 'prj-num', '06 / 30', 1640, 62, FAINT_ON_LIGHT);
  return p;
}

// ---------- 关键里程碑 ----------
function milestonesPage(): Page {
  const p = page(
    'ar-milestones',
    '关键里程碑',
    { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 },
    { type: 'wipe', duration: 620, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'ms-kicker',
    x: 120,
    y: 64,
    width: 500,
    height: 32,
    text: '06 / MILESTONES 2026',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'ms-title',
    x: 120,
    y: 96,
    width: 1100,
    height: 80,
    text: '关键里程碑：四个季度，四步台阶',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: IVORY,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });

  const summary = t({
    id: 'ms-summary',
    x: 1220,
    y: 112,
    width: 580,
    height: 36,
    text: '季度营收从 0.78 亿增至 1.13 亿元',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

  const lead = t({
    id: 'annual-ms-lead',
    name: '页面导语',
    x: 122,
    y: 204,
    width: 1000,
    height: 30,
    text: '示例数据：季度营收与目标达成率取自财务月结报表；点击下方「季度复盘提示」查看讲解要点。',
    style: { fontSize: 19, color: '#8FA9A3', valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });

  // 时间轴主线（箭头绘制动画）
  const timeline = shape('arrow', {
    id: 'ms-line',
    name: '时间轴主线',
    x: 144,
    y: 336,
    width: 1632,
    height: 28,
    fill: { type: 'none', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
    stroke: { color: MARIGOLD, width: 4, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });
  animate(timeline, 'drawLine', { startMode: 'delay', delay: 240, duration: 1400 });
  add(p, kicker, title, summary, lead, timeline);

  const quarters = [
    {
      q: 'Q1',
      date: '2026.03',
      title: '企业版 3.0 上线',
      body: '智能工作台正式发布，一季度实现营收 0.78 亿元，企业版基本盘稳固。',
      stat: '季度营收 0.78 亿元',
      accent: MINT,
    },
    {
      q: 'Q2',
      date: '2026.06',
      title: '行业模板包发布',
      body: '行业模板包正式发布并进入放量期，二季度营收 0.91 亿元，环比增长 16.7%。',
      stat: '季度营收 0.91 亿元',
      accent: MARIGOLD,
    },
    {
      q: 'Q3',
      date: '2026.09',
      title: '大客户战略升级',
      body: '年付费百万元级客户达到 46 家，三季度营收 1.02 亿元，环比增长 12.1%。',
      stat: '季度营收 1.02 亿元',
      accent: CORAL,
    },
    {
      q: 'Q4',
      date: '2026.12',
      title: '全年目标超额达成',
      body: '四季度营收 1.13 亿元，全年 3.84 亿元，年度目标达成率 106%。',
      stat: '全年达成率 106%',
      accent: IVORY,
    },
  ];

  quarters.forEach((item, index) => {
    const center = 336 + index * 416;
    const cardX = 144 + index * 416;

    // 季度标签
    const quarterLabel = t({
      id: `ms-q${index + 1}`,
      x: center - 70,
      y: 258,
      width: 140,
      height: 52,
      text: item.q,
      style: {
        fontFamily: SERIF_FONT,
        fontSize: 44,
        fontWeight: 700,
        color: item.accent,
        align: 'center',
        valign: 'middle',
      },
    });
    animate(quarterLabel, 'riseIn', { startMode: 'delay', delay: 280 + index * 60, duration: 480 });

    // 节点圆点
    const dot = shape('ellipse', {
      id: `ms-dot-${index + 1}`,
      x: center - 14,
      y: 336,
      width: 28,
      height: 28,
      fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 },
      stroke: { color: PINE_DEEP, width: 4, opacity: 1 },
    });
    animate(dot, 'zoomIn', {
      startMode: 'delay',
      delay: [520, 800, 1120, 1480][index],
      duration: 380,
    });

    // 连接到卡片的竖线
    const connector = shape('rect', {
      id: `ms-conn-${index + 1}`,
      x: center - 1,
      y: 364,
      width: 2,
      height: 56,
      radius: 1,
      fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 0.55 },
    });
    animate(connector, 'wipeIn', {
      startMode: 'delay',
      delay: [580, 860, 1140, 1460][index],
      duration: 300,
    });

    // 里程碑卡片
    const cardBg = shape('roundRect', {
      id: `ms-card-${index + 1}-bg`,
      x: 0,
      y: 0,
      width: 384,
      height: 360,
      radius: 24,
      fill: { type: 'solid', color: PINE_CARD, color2: PINE_CARD, angle: 0, opacity: 1 },
      stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
    });
    const cardBar = shape('rect', {
      id: `ms-card-${index + 1}-bar`,
      x: 28,
      y: 28,
      width: 40,
      height: 6,
      radius: 3,
      fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 },
    });
    const cardDate = t({
      id: `ms-card-${index + 1}-date`,
      x: 80,
      y: 16,
      width: 200,
      height: 32,
      text: item.date,
      style: { fontSize: 20, fontWeight: 700, color: item.accent, letterSpacing: 1, valign: 'middle' },
    });
    const cardTitle = t({
      id: `ms-card-${index + 1}-title`,
      x: 28,
      y: 62,
      width: 328,
      height: 48,
      text: item.title,
      style: {
        fontFamily: SERIF_FONT,
        fontSize: 32,
        fontWeight: 700,
        color: IVORY,
        lineHeight: 1.3,
        valign: 'middle',
      },
    });
    const cardBody = t({
      id: `ms-card-${index + 1}-body`,
      x: 28,
      y: 118,
      width: 328,
      height: 124,
      text: item.body,
      style: { fontSize: 21, color: MUTED_ON_DARK, lineHeight: 1.55, wrap: true },
    });
    const cardDivider = shape('rect', {
      id: `ms-card-${index + 1}-div`,
      x: 28,
      y: 260,
      width: 328,
      height: 2,
      fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 0.28 },
    });
    const cardStat = t({
      id: `ms-card-${index + 1}-stat`,
      x: 28,
      y: 282,
      width: 328,
      height: 44,
      text: item.stat,
      style: {
        fontFamily: SERIF_FONT,
        fontSize: 26,
        fontWeight: 700,
        color: item.accent,
        valign: 'middle',
      },
    });
    const cardGroup = group(
      [cardBg, cardBar, cardDate, cardTitle, cardBody, cardDivider, cardStat],
      {
        id: `ms-card-${index + 1}`,
        name: `${item.q} 里程碑`,
        x: cardX,
        y: 424,
        width: 384,
        height: 360,
      },
    );
    animate(cardGroup, 'riseIn', {
      startMode: 'delay',
      delay: [700, 980, 1260, 1580][index],
      duration: 600,
    });

    add(p, quarterLabel, dot, connector, cardGroup);
  });

  const footnote = t({
    id: 'ms-foot',
    x: 144,
    y: 816,
    width: 1000,
    height: 36,
    text: '四个季度逐季攀升，全年营收 3.84 亿元，为 2027 年增长奠定确定性基础。',
    style: { fontSize: 22, color: '#A8C0BA', valign: 'middle' },
  });
  animate(footnote, 'fadeIn', { startMode: 'delay', delay: 1700 });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'annual-ms-tip-bg',
        name: '季度复盘提示卡底板',
        x: 0,
        y: 0,
        width: 1040,
        height: 250,
        radius: 24,
        fill: { type: 'linear', color: '#173E39', color2: '#0F2E2B', angle: 140, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
        shadow: { enabled: true, color: '#050F0E', blur: 30, offsetX: 0, offsetY: 12, opacity: 0.45 },
      }),
      icon({ id: 'annual-ms-tip-icon', name: '复盘提示图标', x: 26, y: 24, width: 48, height: 48, icon: 'sparkles', color: MARIGOLD, strokeWidth: 2 }),
      t({
        id: 'annual-ms-tip-title',
        name: '复盘提示标题',
        x: 90,
        y: 24,
        width: 760,
        height: 42,
        text: '季度复盘提示（讲解用）',
        style: { fontSize: 26, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'annual-ms-tip-body',
        name: '复盘提示正文',
        x: 28,
        y: 86,
        width: 984,
        height: 140,
        text: 'Q1 企业版 3.0 上线打基础 → Q2 行业模板包放量 → Q3 大客户战略升级 → Q4 冲刺全年目标。四个季度营收 0.78、0.91、1.02、1.13 亿元，环比分别 +16.7%、+12.1%、+10.8%，增速趋于平稳，说明增长正从新品驱动转向结构驱动。',
        style: { fontSize: 21, color: '#DCEAE6', lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'annual-ms-tip-card', name: '季度复盘提示卡（初始隐藏）', x: 420, y: 468, width: 1040, height: 250, visible: false },
  );

  const tipBtn = btn({
    id: 'annual-ms-tip-btn',
    name: '季度复盘提示按钮',
    x: 144,
    y: 880,
    width: 230,
    height: 54,
    label: '季度复盘提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 21,
      fontWeight: 700,
      radius: 27,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 1760, duration: 480 });
  interact(tipBtn, 'click', [act.toggle('annual-ms-tip-card', 'rise')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-ms-tip-card', 'zoom')]);
  addHoverHint(tipBtn, 'annual-ms-hover-hint');
  addPressFeedback(tipBtn);

  const hoverHint = t({
    id: 'annual-ms-hover-hint',
    name: '复盘提示按钮悬停提示（初始隐藏）',
    x: 392,
    y: 892,
    width: 720,
    height: 32,
    visible: false,
    text: '点击查看季度复盘提示 · 双击播放提示音',
    style: { fontSize: 18, color: '#7FA09A', valign: 'middle' },
  });

  const footer = t({
    id: 'ms-footer',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '07 / 30 · 关键里程碑',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1700 });

  const next = btn({
    id: 'ms-next',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: '下一节：增长模拟',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(next, 'riseIn', { startMode: 'delay', delay: 1740 });
  interact(next, 'click', [act.goto('annual-growth')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  interact(p, 'keyDown', [act.toggle('annual-ms-tip-card', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('annual-ms-tip-card', 'fade')]);

  add(p, footnote, tipCard, tipBtn, hoverHint, footer, next);
  richNotes(p, {
    minutes: 3,
    script:
      '2026 年四个季度的关键节点：一季度企业版 3.0 上线，营收 0.78 亿元；二季度行业模板包发布，营收 0.91 亿元，环比增长 16.7%；三季度大客户战略升级，年付费百万元级客户达到 46 家，营收 1.02 亿元；四季度全年目标超额达成，营收 1.13 亿元，全年 3.84 亿元，目标达成率 106%。点击「季度复盘提示」可以看到四个季度的环比增速分别为 +16.7%、+12.1%、+10.8%，增速趋于平稳，说明增长正从新品驱动转向结构驱动。',
    goal: '用时间轴把 2026 年的四件大事与四个季度的营收数据对应起来，为 2027 年规划做铺垫。',
    points: [
      'Q1：企业版 3.0 上线，营收 0.78 亿元，基本盘稳固。',
      'Q2：行业模板包发布并放量，营收 0.91 亿元，环比 +16.7%。',
      'Q3：大客户战略升级，46 家百万级客户，营收 1.02 亿元，环比 +12.1%。',
      'Q4：全年目标超额达成，营收 1.13 亿元，环比 +10.8%，目标达成率 106%。',
    ],
    question: '四个季度中，环比增速是怎么变化的？这说明了什么？',
    answer: '环比分别为 +16.7%、+12.1%、+10.8%，增速趋稳；说明增长从新品发布驱动，逐步转向结构与大客户驱动。',
    operation:
      '点击「季度复盘提示」或按 H 展开/收起讲解卡（双击按钮播放提示音），点击空白处收起；点击「下一节：增长模拟」进入第 8 页，也可双击该按钮听提示音；按 F 进入全屏。',
    transition: '2026 的台阶已经走完，接下来进入第 8 页，用滑块把 2027 年的目标「调」出来。',
  });
  addFolio(p, 'ms-num', '07 / 30', 1640, 62, '#6F8D86');
  return p;
}

// ---------- 明年规划 ----------
function planPage(): Page {
  const p = page(
    'ar-plan',
    '明年规划',
    { type: 'gradient', color: IVORY, color2: '#E7EFE9', angle: 135 },
    { type: 'fade', duration: 600, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'pl-kicker',
    x: 120,
    y: 64,
    width: 420,
    height: 32,
    text: '30 / 2027 OUTLOOK',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'pl-title',
    x: 120,
    y: 96,
    width: 1000,
    height: 80,
    text: '明年规划：三条主线，稳中求进',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 56,
      fontWeight: 700,
      color: INK,
      lineHeight: 1.2,
      valign: 'middle',
    },
  });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });

  const sub = t({
    id: 'pl-sub',
    x: 1320,
    y: 112,
    width: 480,
    height: 36,
    text: '2027 年度经营主线与关键目标',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160 });

  const lead = t({
    id: 'annual-pl-lead',
    name: '页面导语',
    x: 122,
    y: 192,
    width: 1160,
    height: 30,
    text: '2027 年目标为管理层讨论稿，最终以预算委员会批准为准（示例数据）。',
    style: { fontSize: 19, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });

  // 三张目标卡片
  const goals = [
    {
      id: 'pl-goal-1',
      iconName: 'chartLine',
      accent: '#B07A0E',
      bg: MARIGOLD,
      title: '增长：做大第二曲线',
      desc: '增值服务与生态合作合计占比目标 30%，新签大客户 60 家。',
      value: 30,
      fill: MARIGOLD,
      fill2: CORAL,
    },
    {
      id: 'pl-goal-2',
      iconName: 'zap',
      accent: '#1E9E8A',
      bg: MINT,
      title: '效率：交付更快更稳',
      desc: '客户续约率保持 95% 以上，项目平均交付周期再缩短 20%。',
      value: 95,
      fill: MINT,
      fill2: '#1D8F7E',
    },
    {
      id: 'pl-goal-3',
      iconName: 'users',
      accent: '#D9532E',
      bg: CORAL,
      title: '组织：让人才成为复利',
      desc: '关键岗位内部晋升 18%，核心团队保留率目标 96%。',
      value: 96,
      fill: CORAL,
      fill2: MARIGOLD,
    },
  ];

  goals.forEach((goal, index) => {
    const goalBg = shape('roundRect', {
      id: `${goal.id}-bg`,
      x: 0,
      y: 0,
      width: 860,
      height: 168,
      radius: 22,
      fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
      shadow: { enabled: true, color: PINE, blur: 22, offsetX: 0, offsetY: 8, opacity: 0.06 },
    });
    const goalIcon = icon({
      id: `${goal.id}-icon`,
      x: 26,
      y: 32,
      width: 58,
      height: 58,
      icon: goal.iconName,
      color: goal.accent,
      strokeWidth: 2,
      background: { type: 'solid', color: goal.bg, color2: goal.bg, angle: 0, opacity: 0.2 },
      radius: 16,
    });
    const goalTitle = t({
      id: `${goal.id}-title`,
      x: 106,
      y: 22,
      width: 700,
      height: 44,
      text: goal.title,
      style: {
        fontFamily: SERIF_FONT,
        fontSize: 32,
        fontWeight: 700,
        color: INK,
        lineHeight: 1.2,
        valign: 'middle',
      },
    });
    const goalDesc = t({
      id: `${goal.id}-desc`,
      x: 106,
      y: 70,
      width: 720,
      height: 32,
      text: goal.desc,
      style: { fontSize: 21, color: MUTED_ON_LIGHT, valign: 'middle' },
    });
    const goalBar = progress({
      id: `${goal.id}-bar`,
      name: `${goal.title}目标`,
      x: 106,
      y: 116,
      width: 660,
      height: 22,
      value: goal.value,
      orientation: 'horizontal',
      trackColor: '#E3EAE5',
      fillColor: goal.fill,
      fillColor2: goal.fill2,
      radius: 11,
      showLabel: true,
      labelColor: INK,
      fontSize: 22,
      labelPosition: 'right',
    });
    const goalGroup = group([goalBg, goalIcon, goalTitle, goalDesc, goalBar], {
      id: goal.id,
      name: goal.title,
      x: 120,
      y: 236 + index * 184,
      width: 860,
      height: 168,
    });
    animate(goalGroup, 'riseIn', { startMode: 'delay', delay: 260 + index * 100, duration: 560 });
    animate(goalBar, 'barFill', { startMode: 'delay', delay: 420 + index * 100, duration: 1100 });
    add(p, goalGroup);
  });

  // 互动问答
  const knowledgeQuiz = quiz({
    id: 'pl-quiz',
    name: '年度数字快问快答',
    x: 1020,
    y: 228,
    width: 780,
    height: 500,
    prefix: '互动问答',
    question: '2026 年公司全年营收是多少？',
    options: [
      { id: 'pl-opt-1', text: '3.42 亿元', correct: false },
      { id: 'pl-opt-2', text: '3.84 亿元', correct: true },
      { id: 'pl-opt-3', text: '4.02 亿元', correct: false },
      { id: 'pl-opt-4', text: '3.60 亿元', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '2026 年全年营收 3.84 亿元，同比增长 22.6%，年度目标达成率 106%。',
    correctText: '回答正确！',
    wrongText: '再想一想，回顾一下第 2 页的关键指标。',
    variableName: '',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      optionBg: '#F2F6F3',
      optionHoverBg: '#E7EFEA',
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 20,
      questionSize: 26,
      radius: 18,
    },
  });
  animate(knowledgeQuiz, 'zoomIn', { startMode: 'delay', delay: 560, duration: 560 });

  // 2027 冲刺计时器
  const timerLabel = t({
    id: 'pl-timer-label',
    x: 1520,
    y: 736,
    width: 280,
    height: 30,
    text: '启动 2027 冲刺计时',
    style: { fontSize: 20, fontWeight: 600, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 900 });

  const sprintTimer = timer({
    id: 'pl-timer',
    name: '2027 冲刺倒计时',
    x: 1520,
    y: 770,
    width: 280,
    height: 140,
    mode: 'countdown',
    duration: 300,
    autoStart: false,
    showControls: true,
    finishedText: '2027，出发！',
    style: {
      color: INK,
      bg: '#FFFFFF',
      borderColor: BORDER_LIGHT,
      accent: MARIGOLD,
      fontSize: 36,
      radius: 20,
    },
  });
  animate(sprintTimer, 'riseIn', { startMode: 'delay', delay: 940, duration: 560 });

  // 收束金句
  const closingRule = shape('rect', {
    id: 'pl-closing-rule',
    x: 860,
    y: 776,
    width: 100,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(closingRule, 'wipeIn', { startMode: 'delay', delay: 720, duration: 500 });

  const closing = t({
    id: 'pl-closing',
    x: 360,
    y: 792,
    width: 1100,
    height: 86,
    text: '把确定性做厚，把增长做长',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 64,
      fontWeight: 700,
      color: PINE,
      lineHeight: 1.2,
      align: 'center',
      valign: 'middle',
    },
  });
  animate(closing, 'wipeIn', { startMode: 'delay', delay: 770, duration: 900 });

  const backBtn = btn({
    id: 'pl-back',
    name: '返回开篇',
    x: 120,
    y: 958,
    width: 220,
    height: 60,
    label: '返回开篇',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  animate(backBtn, 'riseIn', { startMode: 'delay', delay: 1020, duration: 500 });
  interact(backBtn, 'click', [act.goto('ar-kpi')]);
  interact(backBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const replayBtn = btn({
    id: 'pl-replay',
    name: '重新播放',
    x: 364,
    y: 958,
    width: 220,
    height: 60,
    label: '重新播放',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: '#E7EFEA',
      textColor: INK,
      fontSize: 24,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 2,
      paddingX: 22,
    },
  });
  animate(replayBtn, 'riseIn', { startMode: 'delay', delay: 1080, duration: 500 });
  interact(replayBtn, 'click', [act.restart()]);
  interact(replayBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(replayBtn);

  const prevBtn = btn({
    id: 'annual-pl-prev',
    name: '上一页按钮',
    x: 620,
    y: 958,
    width: 260,
    height: 60,
    label: '上一页：收官行动',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: '#E7EFEA',
      textColor: INK,
      fontSize: 23,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 1140, duration: 500 });
  interact(prevBtn, 'click', [act.goto('ext29')]);

  const note = t({
    id: 'annual-pl-note',
    name: '快捷键提示',
    x: 900,
    y: 974,
    width: 540,
    height: 32,
    text: '快捷键：F 全屏 · 1 返回年度概览 · H 显示/隐藏本提示',
    style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 1160 });

  const footer = t({
    id: 'pl-footer',
    x: 1480,
    y: 988,
    width: 320,
    height: 32,
    text: '30 / 30 · 明年规划',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, align: 'right', valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1080 });

  // 年度礼花：低密度、只播放一次
  const confetti = effect({
    id: 'pl-confetti',
    name: '年度礼花',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MARIGOLD, CORAL, MINT, IVORY],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('ar-kpi')], { key: '1' });
  interact(p, 'keyDown', [act.goto('annual-growth')], { key: '2' });
  interact(p, 'keyDown', [act.toggle('annual-pl-note', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('annual-pl-note', 'fade')]);

  add(
    p,
    kicker,
    title,
    sub,
    lead,
    knowledgeQuiz,
    timerLabel,
    sprintTimer,
    closingRule,
    closing,
    backBtn,
    replayBtn,
    prevBtn,
    note,
    footer,
    confetti,
  );
  richNotes(p, {
    minutes: 4,
    script:
      '2027 年，我们将围绕增长、效率、组织三条主线展开：增值服务与生态合作合计占比目标 30%，客户续约率保持 95% 以上，项目平均交付周期再缩短 20%，关键岗位内部晋升 18%，核心团队保留率目标 96%。把确定性做厚，把增长做长。现场可完成快问快答，也可以启动 5 分钟冲刺计时。第 8 页的增长模拟给出了 4.42–5.18 亿元的营收区间，第 9 页的优先级投票与排序把投入方向落到了四个抓手上，第 10 页的数据口径和 Q&A 准备则为会后追问做好了铺垫；第 11–29 页的三章互动闯关用打地鼠、拼图、配对、投票、找错与排序把数据玩了一遍，也用复盘四步法把经验沉淀成可复制的动作。',
    goal: '收束全年复盘：用增长、效率、组织三条主线与可衡量的目标，把 2026 的确定性延续到 2027。',
    points: [
      '增长主线：增值服务与生态合作合计占比目标 30%，新签大客户 60 家。',
      '效率主线：客户续约率保持 95% 以上，项目平均交付周期再缩短 20%。',
      '组织主线：关键岗位内部晋升 18%，核心团队保留率目标 96%。',
      '互动闯关：第 11–29 页完成沙盘开练、决策推演与方法沉淀三章，最后用行动清单带走三张卡片。',
    ],
    question: '三条主线中，哪一条与你的岗位最直接相关？回到岗位后你准备先做哪一件事？',
    answer: '开放式回答：销售与客户成功可优先对接续约与扩容；交付团队围绕周期缩短 20%；职能团队关注关键岗位培养与保留。',
    operation:
      '完成右上角选择题并查看解析；点击计时器上的开始按钮启动 5 分钟冲刺倒计时；点击「上一页：收官行动」回看第 29 页行动清单，点击「返回开篇」回到年度概览，点击「重新播放」重置全部变量回到封面；按 F 全屏，按 1 回到概览，按 2 跳到增长模拟。',
    transition: '以上是 2026 年度业务复盘的全部内容，谢谢大家；下面进入 Q&A 环节，欢迎就数据口径、目标假设与投入优先级提问。',
  });
  addFolio(p, 'pl-num', '30 / 30', 1640, 62, FAINT_ON_LIGHT);
  return p;
}

// ---------- 原创内嵌 SVG 图示 ----------
/** 年度增长趋势与业务版图示意：2023–2027 营收曲线 + 四条业务线占比 */
const GROWTH_ART_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520" width="900" height="520">
  <defs>
    <linearGradient id="arBgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F2E2B"/>
      <stop offset="1" stop-color="#173E39"/>
    </linearGradient>
    <linearGradient id="arAreaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F4B740" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#F4B740" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="arLineGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5FD3C4"/>
      <stop offset="0.65" stop-color="#F4B740"/>
      <stop offset="1" stop-color="#FF7A59"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="900" height="520" rx="28" fill="url(#arBgGrad)"/>
  <rect x="1.5" y="1.5" width="897" height="517" rx="27" fill="none" stroke="#2B5750" stroke-width="3"/>
  <text x="40" y="52" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="34" font-weight="700" fill="#F4F6F2">2023–2027 营收趋势与业务版图</text>
  <text x="40" y="86" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#A8C0BA">单位：亿元 · 2027 为基准情景预测（示例数据）</text>
  <rect x="630" y="26" width="230" height="44" rx="22" fill="#F4B740" fill-opacity="0.16" stroke="#F4B740" stroke-width="1.5"/>
  <text x="745" y="55" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" font-weight="700" fill="#F4B740">2026 同比 +22.6%</text>
  <line x1="84" y1="140" x2="860" y2="140" stroke="#244842" stroke-width="1.5"/>
  <line x1="84" y1="182" x2="860" y2="182" stroke="#244842" stroke-width="1.5"/>
  <line x1="84" y1="224" x2="860" y2="224" stroke="#244842" stroke-width="1.5"/>
  <line x1="84" y1="266" x2="860" y2="266" stroke="#244842" stroke-width="1.5"/>
  <line x1="84" y1="308" x2="860" y2="308" stroke="#244842" stroke-width="1.5"/>
  <line x1="84" y1="350" x2="860" y2="350" stroke="#456B65" stroke-width="2"/>
  <text x="70" y="146" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">5</text>
  <text x="70" y="188" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">4</text>
  <text x="70" y="230" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">3</text>
  <text x="70" y="272" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">2</text>
  <text x="70" y="314" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">1</text>
  <text x="70" y="356" text-anchor="end" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#6F8D86">0</text>
  <path d="M120 251 C190 250 220 238 290 233 C360 228 390 222 460 219 C530 216 560 200 630 189 C700 178 740 165 800 153 L800 350 L120 350 Z" fill="url(#arAreaGrad)"/>
  <path d="M120 251 C190 250 220 238 290 233 C360 228 390 222 460 219 C530 216 560 200 630 189 C700 178 740 165 800 153" fill="none" stroke="url(#arLineGrad)" stroke-width="4.5" stroke-linecap="round"/>
  <line x1="800" y1="153" x2="800" y2="350" stroke="#5FD3C4" stroke-width="2" stroke-dasharray="6 8" stroke-opacity="0.65"/>
  <circle cx="120" cy="251" r="8" fill="#F4B740" stroke="#0F2E2B" stroke-width="3"/>
  <circle cx="290" cy="233" r="8" fill="#F4B740" stroke="#0F2E2B" stroke-width="3"/>
  <circle cx="460" cy="219" r="8" fill="#F4B740" stroke="#0F2E2B" stroke-width="3"/>
  <circle cx="630" cy="189" r="9" fill="#FF7A59" stroke="#0F2E2B" stroke-width="3"/>
  <circle cx="800" cy="153" r="9" fill="#5FD3C4" stroke="#0F2E2B" stroke-width="3"/>
  <text x="120" y="233" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#F4F6F2">2.36</text>
  <text x="290" y="215" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#F4F6F2">2.78</text>
  <text x="460" y="201" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#F4F6F2">3.13</text>
  <text x="630" y="171" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#FFD9CE">3.84</text>
  <text x="800" y="135" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#5FD3C4">4.68</text>
  <text x="120" y="378" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" fill="#B7CBC6">2023</text>
  <text x="290" y="378" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" fill="#B7CBC6">2024</text>
  <text x="460" y="378" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" fill="#B7CBC6">2025</text>
  <text x="630" y="378" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" font-weight="700" fill="#F4F6F2">2026</text>
  <text x="800" y="378" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="19" fill="#5FD3C4">2027E</text>
  <text x="40" y="408" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="18" fill="#A8C0BA">2026 业务版图 · 四轮驱动（营收 3.84 亿元）</text>
  <rect x="36" y="418" width="198" height="82" rx="16" fill="#F4B740"/>
  <text x="54" y="452" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="26" font-weight="700" fill="#14211F">企业版</text>
  <text x="54" y="484" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#3B2F12">1.62 亿 · 42.2%</text>
  <rect x="246" y="418" width="198" height="82" rx="16" fill="#FF7A59"/>
  <text x="264" y="452" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="26" font-weight="700" fill="#14211F">专业版</text>
  <text x="264" y="484" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#3B1A10">1.18 亿 · 30.7%</text>
  <rect x="456" y="418" width="198" height="82" rx="16" fill="#5FD3C4"/>
  <text x="474" y="452" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="26" font-weight="700" fill="#14211F">增值服务</text>
  <text x="474" y="484" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#0D3631">0.68 亿 · 17.7%</text>
  <rect x="666" y="418" width="198" height="82" rx="16" fill="#2B5750"/>
  <text x="684" y="452" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="26" font-weight="700" fill="#F4F6F2">生态合作</text>
  <text x="684" y="484" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#DCEAE6">0.36 亿 · 9.4%</text>
</svg>
`;

/** 年度复盘奖杯与仪表盘示意：106% 目标达成、四组年度数字 */
const TROPHY_ART_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 500" width="480" height="500">
  <defs>
    <linearGradient id="arTrophyBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#12332F"/>
      <stop offset="1" stop-color="#0B2421"/>
    </linearGradient>
    <linearGradient id="arGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE08A"/>
      <stop offset="1" stop-color="#D4951C"/>
    </linearGradient>
    <radialGradient id="arGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F4B740" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#F4B740" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="480" height="500" rx="32" fill="url(#arTrophyBg)"/>
  <rect x="1.5" y="1.5" width="477" height="497" rx="31" fill="none" stroke="#2B5750" stroke-width="3"/>
  <circle cx="240" cy="190" r="150" fill="url(#arGlow)"/>
  <circle cx="240" cy="190" r="150" fill="none" stroke="#244842" stroke-width="18"/>
  <circle cx="240" cy="190" r="150" fill="none" stroke="url(#arGold)" stroke-width="18"/>
  <path d="M240 40 A150 150 0 0 1 296 51" fill="none" stroke="#FF7A59" stroke-width="18" stroke-linecap="round"/>
  <path d="M76 66 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#F4B740" opacity="0.95"/>
  <path d="M408 92 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5 z" fill="#5FD3C4" opacity="0.9"/>
  <path d="M394 292 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" fill="#F4B740" opacity="0.8"/>
  <path d="M82 282 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" fill="#5FD3C4" opacity="0.8"/>
  <path d="M196 104 h88 v26 a44 44 0 0 1 -88 0 z" fill="url(#arGold)"/>
  <path d="M196 112 h-22 v14 a22 22 0 0 0 22 22" fill="none" stroke="#F4B740" stroke-width="10" stroke-linecap="round"/>
  <path d="M284 112 h22 v14 a22 22 0 0 1 -22 22" fill="none" stroke="#F4B740" stroke-width="10" stroke-linecap="round"/>
  <path d="M228 136 l9 9 17 -20" fill="none" stroke="#0F2E2B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="232" y="178" width="16" height="30" rx="5" fill="#E0A22E"/>
  <rect x="206" y="206" width="68" height="14" rx="7" fill="#F4B740"/>
  <rect x="190" y="220" width="100" height="12" rx="6" fill="#C98A1C"/>
  <text x="240" y="306" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="13" letter-spacing="3" fill="#7FA09A">YEAR IN REVIEW</text>
  <text x="240" y="414" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="32" font-weight="700" fill="#F4F6F2">2026 年度复盘</text>
  <text x="240" y="452" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#A8C0BA">目标达成 106% · 营收 3.84 亿元</text>
  <text x="240" y="484" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" fill="#7FA09A">客户 2,860 家 · 留存 94.2% · NPS 71</text>
</svg>
`;

// ---------- 增长模拟与风险应对 ----------
function growthPage(): Page {
  const p = page(
    'annual-growth',
    '增长模拟与风险应对',
    { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'annual-growth-kicker',
    name: '栏目眉标',
    x: 120,
    y: 72,
    width: 560,
    height: 30,
    text: '08 / 2027 SIMULATION',
    style: { fontSize: 20, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  const title = t({
    id: 'annual-growth-title',
    name: '页面标题',
    x: 120,
    y: 104,
    width: 1100,
    height: 68,
    text: '增长模拟：把 2027 目标调出来',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 700, color: IVORY, lineHeight: 1.2, valign: 'middle' },
  });
  const summary = t({
    id: 'annual-growth-summary',
    name: '右上提示',
    x: 1300,
    y: 120,
    width: 500,
    height: 36,
    text: '拖动滑块 · 目标档位实时判断',
    style: { fontSize: 22, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  const lead = t({
    id: 'annual-growth-lead',
    name: '页面导语',
    x: 122,
    y: 180,
    width: 1100,
    height: 32,
    text: '模拟 2027 年营收增速与新业务占比，观察目标档位与风险敞口的联动（示例模型）。',
    style: { fontSize: 21, color: MUTED_ON_DARK, valign: 'middle' },
  });

  // 左上：年度增长趋势与业务版图示意图
  const art = img({
    id: 'annual-growth-art',
    name: '年度增长趋势与业务版图示意图',
    alt: '年度增长趋势与业务版图示意图：2023 至 2027 年营收从 2.36 亿元增长至预测 4.68 亿元，2026 年四大业务线分别为企业版 42.2%、专业版 30.7%、增值服务 17.7%、生态合作 9.4%',
    x: 120,
    y: 224,
    width: 520,
    height: 304,
    assetId: 'annual-asset-growth',
    fit: 'contain',
    radius: 22,
    border: { color: PINE_LINE, width: 1.5, opacity: 1 },
  });

  // 中上：增长情景模拟器
  const growSlider = slider({
    id: 'annual-growth-rate',
    name: '2027 营收增速滑块',
    x: 24,
    y: 86,
    width: 592,
    height: 100,
    label: '2027 营收增速',
    min: 15,
    max: 40,
    step: 1,
    value: 22,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'ar_growth',
    syncFromVariable: true,
    trackColor: '#244842',
    fillColor: MARIGOLD,
    thumbColor: CORAL,
    textColor: IVORY,
    fontSize: 21,
  });
  const shareSlider = slider({
    id: 'annual-growth-share',
    name: '新业务收入占比滑块',
    x: 24,
    y: 190,
    width: 592,
    height: 100,
    label: '新业务收入占比目标',
    min: 15,
    max: 45,
    step: 1,
    value: 30,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'ar_newshare',
    syncFromVariable: true,
    trackColor: '#244842',
    fillColor: MINT,
    thumbColor: MARIGOLD,
    textColor: IVORY,
    fontSize: 21,
  });
  const simPanel = group(
    [
      shape('roundRect', {
        id: 'annual-growth-panel-bg',
        name: '模拟器底板',
        x: 0,
        y: 0,
        width: 640,
        height: 304,
        radius: 24,
        fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 },
        stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
      }),
      t({
        id: 'annual-growth-panel-title',
        name: '模拟器标题',
        x: 24,
        y: 14,
        width: 420,
        height: 36,
        text: '增长情景模拟器',
        style: { fontSize: 26, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'annual-growth-panel-hint',
        name: '模拟器说明',
        x: 24,
        y: 52,
        width: 590,
        height: 28,
        text: '拖动滑块调整增速与新业务占比，点击右侧「测算档位」判定目标档位。',
        style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' },
      }),
      growSlider,
      shareSlider,
    ],
    { id: 'annual-growth-panel', name: '增长情景模拟器', x: 660, y: 224, width: 640, height: 304 },
  );

  // 右上：情景测算结果卡（动态文本 + 条件分支写入）
  const runBtn = btn({
    id: 'annual-growth-run',
    name: '测算档位按钮',
    x: 22,
    y: 244,
    width: 212,
    height: 48,
    label: '测算档位',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 20,
      fontWeight: 700,
      radius: 24,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  const resetBtn = btn({
    id: 'annual-growth-reset',
    name: '重置模拟按钮',
    x: 248,
    y: 244,
    width: 210,
    height: 48,
    label: '重置模拟',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1A443E',
      hoverBackground: '#22554E',
      textColor: IVORY,
      fontSize: 20,
      fontWeight: 600,
      radius: 24,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  const resultCard = group(
    [
      shape('roundRect', {
        id: 'annual-growth-result-bg',
        name: '结果卡底板',
        x: 0,
        y: 0,
        width: 480,
        height: 304,
        radius: 24,
        fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
        shadow: { enabled: true, color: '#050F0E', blur: 28, offsetX: 0, offsetY: 10, opacity: 0.4 },
      }),
      icon({ id: 'annual-growth-result-icon', name: '测算图标', x: 22, y: 18, width: 42, height: 42, icon: 'target', color: MARIGOLD, strokeWidth: 2 }),
      t({
        id: 'annual-growth-result-title',
        name: '结果卡标题',
        x: 74,
        y: 18,
        width: 270,
        height: 42,
        text: '情景测算（示例模型）',
        style: { fontSize: 25, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'annual-growth-result-input',
        name: '当前参数动态文本',
        x: 22,
        y: 68,
        width: 436,
        height: 36,
        text: '增速 {{ar_growth}}% · 新业务占比 {{ar_newshare}}%',
        style: { fontSize: 20, fontWeight: 700, color: MARIGOLD, valign: 'middle' },
      }),
      t({
        id: 'annual-growth-result-tier',
        name: '目标档位动态文本',
        x: 22,
        y: 110,
        width: 436,
        height: 40,
        text: '目标档位：{{ar_tier|基准档 · 承诺目标}}',
        style: { fontSize: 23, fontWeight: 700, color: IVORY, valign: 'middle' },
      }),
      t({
        id: 'annual-growth-result-rev',
        name: '营收目标动态文本',
        x: 22,
        y: 154,
        width: 436,
        height: 42,
        text: '2027 营收目标：{{ar_target_rev|4.68}} 亿元',
        style: { fontSize: 24, fontWeight: 700, color: MINT, valign: 'middle' },
      }),
      t({
        id: 'annual-growth-result-note',
        name: '新业务判断动态文本',
        x: 22,
        y: 200,
        width: 436,
        height: 30,
        text: '新业务判断：{{ar_share_note|第二曲线稳步培育}}',
        style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' },
      }),
      t({
        id: 'annual-grow-pill',
        name: '已测算标记（初始隐藏）',
        x: 350,
        y: 22,
        width: 108,
        height: 34,
        visible: false,
        text: '已测算',
        background: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
        radius: 17,
        style: { fontSize: 17, fontWeight: 700, color: INK, align: 'center', valign: 'middle' },
      }),
      runBtn,
      resetBtn,
    ],
    { id: 'annual-growth-result', name: '情景测算结果卡', x: 1320, y: 224, width: 480, height: 304 },
  );

  // 第二行：散点图 / 风险清单 / 翻转卡
  const trendChart = chart({
    id: 'annual-growth-chart',
    name: '2027 情景预测散点图',
    x: 120,
    y: 576,
    width: 520,
    height: 356,
    chartType: 'scatter',
    title: '2027 情景预测（亿元 · 示例模型）',
    categories: ['保守 15%', '基准 22%', '进取 28%', '冲刺 35%'],
    series: [
      { name: '2027 营收预测', values: [4.42, 4.68, 4.92, 5.18], color: MARIGOLD },
      { name: '新增营收贡献', values: [0.58, 0.84, 1.08, 1.34], color: MINT },
    ],
    options: {
      ...darkChartBase,
      palette: [MARIGOLD, MINT, CORAL, IVORY],
      showLegend: true,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 5.6,
      smooth: false,
      pointRadius: 8,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 16,
      titleSize: 22,
      titleColor: IVORY,
      textColor: MUTED_ON_DARK,
      axisColor: '#456B65',
      gridColor: '#244842',
      background: PINE_PANEL,
      radius: 22,
      padding: 22,
      legendPosition: 'top',
    },
  });

  const riskLabel = t({
    id: 'annual-growth-risk-label',
    name: '风险清单标题',
    x: 662,
    y: 538,
    width: 420,
    height: 32,
    text: '2027 风险清单与应对（示例数据）',
    style: { fontSize: 22, fontWeight: 700, color: IVORY, valign: 'middle' },
  });
  const riskTable = table({
    id: 'annual-risk-table',
    name: '2027 风险清单表格',
    x: 660,
    y: 576,
    width: 640,
    height: 330,
    columns: ['风险项', '影响', '概率', '应对动作'],
    rows: [
      ['大客户续约波动', '营收 −0.2 亿', '中', '续约前置 90 天，季度高层拜访'],
      ['新业务放量不足', '占比 −5%', '中', '行业模板包试点扩至 8 个行业'],
      ['交付人手缺口', '周期 +15%', '较高', '提前储备 12 名交付工程师'],
      ['海外汇率与合规', '毛利 −1.2%', '低', '本地化结算与合规审查前置'],
    ],
    columnWeights: [1.4, 1.0, 0.55, 2.05],
    style: {
      headerBg: MARIGOLD,
      headerColor: INK,
      rowBg: '#143833',
      altRowBg: '#183F3A',
      borderColor: PINE_LINE,
      borderWidth: 1,
      textColor: '#E7F1EE',
      fontSize: 17,
      headerFontSize: 18,
      paddingX: 14,
      rowHeight: 60,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
  });
  const riskNote = t({
    id: 'annual-growth-risk-note',
    name: '风险清单脚注',
    x: 662,
    y: 912,
    width: 640,
    height: 26,
    text: '风险等级按「影响 × 概率」综合评估，每季度滚动更新（示例数据）。',
    style: { fontSize: 16, color: FAINT_ON_DARK, valign: 'middle' },
  });
  const flipLabel = t({
    id: 'annual-growth-flip-label',
    name: '翻转卡标题',
    x: 1322,
    y: 538,
    width: 320,
    height: 32,
    text: '风险应对底牌',
    style: { fontSize: 22, fontWeight: 700, color: IVORY, valign: 'middle' },
  });
  const riskFlip = flip({
    id: 'annual-growth-flip',
    name: '风险应对翻转卡',
    x: 1320,
    y: 576,
    width: 480,
    height: 356,
    radius: 24,
    titleSize: 26,
    bodySize: 19,
    hint: '点击翻面看三张底牌',
    front: {
      title: '增速定在 28% 以上，最大风险是什么？',
      body: '外部看需求，内部看交付：新业务能否放量、核心团队能否跟上。点击翻面，看经营会准备的三张底牌。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '三张底牌，守住确定性',
      body: '① 46 家百万级客户续约前置，续约率 98%；\n② 新业务双引擎：行业模板包 + 数据服务；\n③ 交付弹性池 12 人，关键岗位备份率 100%。',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  const modelNote = t({
    id: 'annual-growth-model-note',
    name: '模型说明',
    x: 122,
    y: 944,
    width: 1040,
    height: 30,
    text: '模型说明：2027 营收预测 = 3.84 亿元 ×（1 + 增速）；档位按阈值自动判定，结果仅作示例测算。',
    style: { fontSize: 18, color: FAINT_ON_DARK, valign: 'middle' },
  });
  const footer = t({
    id: 'annual-growth-footer',
    name: '页脚',
    x: 120,
    y: 988,
    width: 520,
    height: 32,
    text: '08 / 30 · 增长模拟与风险应对',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  const prev = btn({
    id: 'annual-growth-prev',
    name: '上一页按钮',
    x: 1180,
    y: 958,
    width: 250,
    height: 60,
    label: '上一页：关键里程碑',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...darkGhostBtn },
  });
  const next = btn({
    id: 'annual-growth-next',
    name: '下一节按钮',
    x: 1460,
    y: 958,
    width: 340,
    height: 60,
    label: '下一节：优先级投票',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...darkGoldBtn },
  });
  interact(prev, 'click', [act.goto('ar-milestones')]);
  interact(next, 'click', [act.goto('annual-vote')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(next);

  // 测算档位：条件分支按增速阈值写入档位与目标，按新业务占比写入判断
  const runActions: Action[] = [
    act.audio('annual-audio-sparkle', false),
    act.hide('annual-grow-pill', 'fade'),
    act.branch(
      when('ar_growth', 'gte', '35'),
      [act.setVar('ar_tier', '冲刺档 · 挑战目标'), act.setVar('ar_target_rev', '5.18')],
      [
        act.branch(
          when('ar_growth', 'gte', '28'),
          [act.setVar('ar_tier', '进取档 · 进取目标'), act.setVar('ar_target_rev', '4.92')],
          [
            act.branch(
              when('ar_growth', 'gte', '22'),
              [act.setVar('ar_tier', '基准档 · 承诺目标'), act.setVar('ar_target_rev', '4.68')],
              [act.setVar('ar_tier', '保守档 · 保底目标'), act.setVar('ar_target_rev', '4.42')],
            ),
          ],
        ),
      ],
    ),
    act.branch(
      when('ar_newshare', 'gte', '33'),
      [act.setVar('ar_share_note', '第二曲线成为增长引擎')],
      [act.setVar('ar_share_note', '第二曲线稳步培育')],
    ),
    act.wait(240),
    act.show('annual-grow-pill', 'pop'),
  ];
  interact(runBtn, 'click', runActions);
  interact(runBtn, 'doubleClick', [act.audio('annual-audio-chime', false), act.show('annual-grow-pill', 'zoom')]);
  addPressFeedback(runBtn);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ar_growth', '22'),
    act.setVar('ar_newshare', '30'),
    act.setVar('ar_tier', '基准档 · 承诺目标'),
    act.setVar('ar_target_rev', '4.68'),
    act.setVar('ar_share_note', '第二曲线稳步培育'),
    act.hide('annual-grow-pill', 'fade'),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  interact(riskFlip, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  // 页面级交互：进入本页重置变量并自动亮出测算标记，离开时停止音频
  interact(p, 'pageEnter', [
    act.setVar('ar_growth', '22'),
    act.setVar('ar_newshare', '30'),
    act.setVar('ar_tier', '基准档 · 承诺目标'),
    act.setVar('ar_target_rev', '4.68'),
    act.setVar('ar_share_note', '第二曲线稳步培育'),
    act.hide('annual-grow-pill', 'fade'),
    act.wait(600),
    act.show('annual-grow-pill', 'rise'),
  ]);
  interact(p, 'pageLeave', [act.stopAudio()]);
  interact(p, 'backgroundClick', [act.hide('annual-grow-pill', 'fade')]);
  interact(p, 'keyDown', [act.toggle('annual-grow-pill', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, kicker, title, summary, lead, art, simPanel, resultCard, trendChart, riskLabel, riskTable, riskNote, flipLabel, riskFlip, modelNote, footer, prev, next);

  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 520 });
  animate(summary, 'fadeIn', { duration: 380 });
  animate(lead, 'fadeIn', { duration: 400 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(simPanel, 'riseIn', { duration: 540 });
  animate(resultCard, 'slideInRight', { duration: 560 });
  animate(trendChart, 'chartReveal', { duration: 1000 });
  animate(riskLabel, 'fadeIn', { duration: 320 });
  animate(riskTable, 'riseIn', { duration: 520 });
  animate(riskNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(flipLabel, 'fadeIn', { duration: 320 });
  animate(riskFlip, 'riseIn', { duration: 520 });
  animate(modelNote, 'fadeIn', { duration: 360 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 4,
    script:
      '进入 2027 年，我们先做一次增长情景模拟。2026 年营收 3.84 亿元，如果 2027 年增速定在 22%，按模型测算营收约 4.68 亿元；增速提到 28% 约 4.92 亿元，提到 35% 约 5.18 亿元；如果低于 22% 则进入保守档，按 15% 档位测算约 4.42 亿元。请大家拖动上方「2027 营收增速」滑块，再拖动「新业务收入占比目标」滑块，然后点击「测算档位」：系统会按增速阈值自动给出目标档位与营收目标；当新业务占比达到 33% 以上时，判断为「第二曲线成为增长引擎」。右侧散点图给出四个档位的营收预测与新增贡献，下方风险清单列出大客户续约波动、新业务放量不足、交付人手缺口与海外合规四项风险及应对；点击翻转卡片查看三张底牌。所有模型与风险数据均为示例。',
    goal: '让听众亲手调节 2027 增速与新业务占比，理解目标档位的判定逻辑，并看清高目标背后的主要风险与底牌。',
    points: [
      '四档情景：保守 15%（4.42 亿元）、基准 22%（4.68 亿元）、进取 28%（4.92 亿元）、冲刺 35%（5.18 亿元），与散点图数据一一对应。',
      '档位判定：增速 ≥35% 为冲刺档、≥28% 为进取档、≥22% 为基准档、其余为保守档；新业务占比 ≥33% 时判断为「第二曲线成为增长引擎」。',
      '风险清单：大客户续约波动、新业务放量不足、交付人手缺口、海外汇率与合规，均配有可执行的应对动作。',
      '三张底牌：大客户续约前置、新业务双引擎、交付弹性池 12 人；模型与风险数据均为示例。',
    ],
    question: '如果把 2027 增速从 22% 调到 28%，目标档位和营收目标会怎么变？最大的风险是什么？',
    answer: '档位从基准档（4.68 亿元）变为进取档（4.92 亿元）；风险主要在交付人手与新业务放量，对应应对是提前储备 12 名交付工程师与扩行业试点。',
    operation:
      '拖动两个滑块改变 ar_growth 与 ar_newshare，动态文本与结果卡实时更新；点击「测算档位」演示 wait + 嵌套 branch（按阈值写入 ar_tier、ar_target_rev、ar_share_note）并播放提示音；双击按钮听另一段提示音；点击「重置模拟」恢复默认值并停止音频；点击翻转卡片查看底牌；按 H 切换「已测算」标记、按 F 全屏、点击空白处收起标记；按「下一节」进入投票页。',
    transition: '模拟出目标区间后，我们把预算投向哪里交给现场投票——进入第 9 页明年投入优先级投票。',
  });
  addFolio(p, 'grow-num', '08 / 30', 1640, 66, '#6F8D86');
  return p;
}

// ---------- 明年投入优先级投票 ----------
function votePage(): Page {
  const p = page(
    'annual-vote',
    '明年投入优先级投票',
    { type: 'gradient', color: IVORY, color2: '#E7EFE9', angle: 135 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'annual-vote-kicker',
    name: '栏目眉标',
    x: 120,
    y: 72,
    width: 640,
    height: 30,
    text: '09 / 2027 PRIORITY VOTE',
    style: { fontSize: 20, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  const title = t({
    id: 'annual-vote-title',
    name: '页面标题',
    x: 120,
    y: 104,
    width: 900,
    height: 68,
    text: '明年投入优先级：投票定方向',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 700, color: INK, lineHeight: 1.2, valign: 'middle' },
  });
  const lead = t({
    id: 'annual-vote-lead',
    name: '页面导语',
    x: 122,
    y: 180,
    width: 860,
    height: 32,
    text: '先投票选出最该加码的方向，再看票数分布与经营会建议，最后用排序定下优先级。',
    style: { fontSize: 21, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  const status = t({
    id: 'annual-vote-status',
    name: '投票状态动态文本',
    x: 1040,
    y: 130,
    width: 760,
    height: 36,
    text: '附议 {{ar_likes}} 票 · 关注方向 {{ar_vote_focus|待选择}}',
    style: { fontSize: 19, fontWeight: 700, color: PINE, align: 'right', valign: 'middle' },
  });
  const conclusion = t({
    id: 'annual-vote-conclusion',
    name: '投票结论动态文本',
    x: 1040,
    y: 174,
    width: 760,
    height: 40,
    text: '{{ar_conclusion|投票后点击「查看投票结论」}}',
    style: { fontSize: 18, fontWeight: 600, color: '#266A5A', align: 'right', valign: 'middle' },
  });
  const welcome = t({
    id: 'annual-vote-welcome',
    name: '投票欢迎提示（初始隐藏）',
    x: 1040,
    y: 64,
    width: 760,
    height: 34,
    visible: false,
    text: '投票进行中：先选方向，再点「附议 +1 票」感受票数变化',
    style: { fontSize: 18, fontWeight: 600, color: PINE, align: 'right', valign: 'middle' },
  });

  // 左上：投票选择题
  const voteQuiz = quiz({
    id: 'annual-vote-quiz',
    name: '2027 投入方向投票',
    x: 120,
    y: 224,
    width: 700,
    height: 420,
    prefix: '',
    question: '2027 年新增预算有限，你最希望优先加码哪个方向？',
    options: [
      { id: 'annual-vote-opt-1', text: '增值服务与行业模板包', correct: true },
      { id: 'annual-vote-opt-2', text: '大客户续约与扩容', correct: false },
      { id: 'annual-vote-opt-3', text: '海外市场拓展', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_vote_pick',
    explanation: '经营会建议优先加码「增值服务与行业模板包」：2026 年该业务同比 +48.6%，战略客户续约率 98%，是确定性最高的第二增长曲线。',
    correctText: '回答正确！与经营会建议一致。',
    wrongText: '再想想：增速与毛利最稳的方向是？',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      optionBg: '#F2F6F3',
      optionHoverBg: '#E7EFEA',
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
  });
  interact(voteQuiz, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 中上：2027 目标填空
  const goalBlank = fillBlank({
    id: 'annual-vote-fill',
    name: '2027 目标填空',
    x: 840,
    y: 224,
    width: 520,
    height: 420,
    prefix: '2027 目标填空',
    question: '请补全 2027 年三项目标数字：',
    blanks: [
      { id: 'annual-blank-1', label: '新业务合计占比目标', placeholder: '如 30', answers: ['30', '30%'], width: 120 },
      { id: 'annual-blank-2', label: '项目平均交付周期缩短', placeholder: '如 20', answers: ['20', '20%'], width: 120 },
      { id: 'annual-blank-3', label: '核心团队保留率目标', placeholder: '如 96', answers: ['96', '96%'], width: 120 },
    ],
    explanation: '2027 年目标：新业务合计占比 30%，项目平均交付周期再缩短 20%，核心团队保留率 96%。',
    correctText: '三个目标全部填对！',
    wrongText: '还有空没填对，对照「30 / 20 / 96」再想想。',
    variableName: 'ar_blank_ok',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      inputBg: '#F2F6F3',
      inputBorder: '#C9D6D1',
      focusColor: PINE,
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
  });

  // 右上：票数分布与洞察面板
  const rowBars: ReturnType<typeof progress>[] = [];
  const panelChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'annual-vote-panel-bg',
      name: '洞察面板底板',
      x: 0,
      y: 0,
      width: 420,
      height: 424,
      radius: 24,
      fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
      shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 },
    }),
    t({
      id: 'annual-vote-panel-title',
      name: '票数分布标题',
      x: 22,
      y: 14,
      width: 260,
      height: 34,
      text: '票数分布（示例）',
      style: { fontSize: 22, fontWeight: 700, color: INK, valign: 'middle' },
    }),
    t({
      id: 'annual-vote-panel-hint',
      name: '票数分布提示',
      x: 250,
      y: 18,
      width: 148,
      height: 28,
      text: '点击查看洞察 ↓',
      style: { fontSize: 15, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
    }),
  ];
  const voteRows = [
    { id: 'annual-vote-row-1', name: '增值服务与行业模板包', desc: '同比 +48.6% · 战略客户续约率 98%', value: 46, color: MARIGOLD, color2: CORAL },
    { id: 'annual-vote-row-2', name: '大客户续约与扩容', desc: '46 家百万级客户 · 续约率 98%', value: 32, color: CORAL, color2: MARIGOLD },
    { id: 'annual-vote-row-3', name: '海外市场拓展', desc: '同比 +52.4% · 占比 6.8%', value: 22, color: MINT, color2: '#1D8F7E' },
  ];
  voteRows.forEach((row, index) => {
    const y = 62 + index * 76;
    const bar = progress({
      id: `${row.id}-bar`,
      name: `${row.name}票数占比`,
      x: 22,
      y: y + 52,
      width: 300,
      height: 18,
      value: row.value,
      orientation: 'horizontal',
      trackColor: '#E3EAE5',
      fillColor: row.color,
      fillColor2: row.color2,
      radius: 9,
      showLabel: true,
      labelColor: INK,
      fontSize: 17,
      labelPosition: 'right',
    });
    rowBars.push(bar);
    panelChildren.push(
      t({
        id: `${row.id}-name`,
        name: `方向名称：${row.name}`,
        x: 22,
        y,
        width: 376,
        height: 28,
        text: row.name,
        style: { fontSize: 19, fontWeight: 700, color: INK, valign: 'middle' },
      }),
      t({
        id: `${row.id}-desc`,
        name: `方向说明：${row.name}`,
        x: 22,
        y: y + 28,
        width: 376,
        height: 24,
        text: row.desc,
        style: { fontSize: 15, color: MUTED_ON_LIGHT, valign: 'middle' },
      }),
      bar,
    );
  });
  const insightBtns = [
    { id: 'annual-vote-insight-btn-1', label: '增值服务', target: 'annual-vote-insight-1', focus: '增值服务' },
    { id: 'annual-vote-insight-btn-2', label: '大客户', target: 'annual-vote-insight-2', focus: '大客户' },
    { id: 'annual-vote-insight-btn-3', label: '海外', target: 'annual-vote-insight-3', focus: '海外' },
  ];
  const insightIds = insightBtns.map((item) => item.target);
  insightBtns.forEach((item, index) => {
    const button = btn({
      id: item.id,
      name: `洞察按钮：${item.label}`,
      x: 22 + index * 128,
      y: 294,
      width: 118,
      height: 40,
      label: item.label,
      icon: '',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: PINE,
        hoverBackground: '#1A4A44',
        textColor: IVORY,
        fontSize: 17,
        fontWeight: 600,
        radius: 20,
        borderColor: PINE,
        borderWidth: 0,
        paddingX: 10,
      },
    });
    interact(button, 'click', [
      act.setVar('ar_vote_focus', item.focus),
      ...insightIds.filter((id) => id !== item.target).map((id) => act.hide(id, 'fade')),
      act.toggle(item.target, 'rise'),
      act.audio('annual-audio-chime', false),
    ]);
    addPressFeedback(button);
    panelChildren.push(button);
  });
  const insightsData = [
    { id: 'annual-vote-insight-1', text: '模板包与数据服务贡献主要增量，战略客户续约率 98%，建议优先加码。' },
    { id: 'annual-vote-insight-2', text: '46 家百万级客户续约率 98%，做深存量、扩大扩容最稳。' },
    { id: 'annual-vote-insight-3', text: '海外增速 52.4% 领跑，但基数仅 6.8%，适合小步试点。' },
  ];
  insightsData.forEach((item) => {
    panelChildren.push(
      t({
        id: item.id,
        name: '投票洞察卡（初始隐藏）',
        x: 22,
        y: 342,
        width: 376,
        height: 72,
        visible: false,
        text: item.text,
        padding: 12,
        radius: 14,
        background: { type: 'solid', color: PINE, color2: PINE, angle: 0, opacity: 1 },
        style: { fontSize: 15, color: IVORY, lineHeight: 1.45, wrap: true, valign: 'middle' },
      }),
    );
  });
  const votePanel = group(panelChildren, { id: 'annual-vote-panel', name: '票数分布与洞察面板', x: 1380, y: 224, width: 420, height: 424 });

  // 下方：优先级拖拽排序
  const sortItems = [
    { id: 'annual-vote-sort-1', text: '续约大客户' },
    { id: 'annual-vote-sort-2', text: '加码模板包' },
    { id: 'annual-vote-sort-3', text: '提升交付效率' },
    { id: 'annual-vote-sort-4', text: '试点海外市场' },
  ];
  const prioritySort = sortable({
    id: 'annual-vote-sort',
    name: '2027 投入优先级排序',
    x: 120,
    y: 664,
    width: 1680,
    height: 276,
    prompt: '请按 2027 年投入优先级，从高到低排列四个方向（拖动卡片调整顺序）',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'horizontal',
    shuffle: true,
    variableName: 'ar_vote_order',
    explanation: '先稳存量，再放大高毛利业务，同步提升交付效率，最后小步试点海外。',
    correctText: '排序正确！优先级与经营会建议一致。',
    wrongText: '顺序还不对，按「稳存量 → 高毛利 → 保交付 → 试海外」再排一次。',
    style: {
      promptColor: INK,
      itemBg: '#FFFFFF',
      itemBorder: '#C9D6D1',
      itemTextColor: INK,
      activeBg: '#FFF3D6',
      activeBorder: MARIGOLD,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: PINE,
      fontSize: 19,
      radius: 16,
    },
  });
  interact(prioritySort, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  // 底部：附议、查看结论与导航
  const likeBtn = btn({
    id: 'annual-vote-like',
    name: '附议加一票按钮',
    x: 560,
    y: 958,
    width: 220,
    height: 60,
    label: '附议 +1 票',
    icon: 'thumbsUp',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  const concludeBtn = btn({
    id: 'annual-vote-conclude',
    name: '查看投票结论按钮',
    x: 800,
    y: 958,
    width: 270,
    height: 60,
    label: '查看投票结论',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: PINE,
      hoverBackground: '#1A4A44',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 30,
      borderColor: PINE,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  const note = t({
    id: 'annual-vote-note',
    name: '投票说明',
    x: 122,
    y: 946,
    width: 430,
    height: 28,
    text: '投票与票数均为现场互动示例。',
    style: { fontSize: 17, color: FAINT_ON_LIGHT, valign: 'middle' },
  });
  const footer = t({
    id: 'annual-vote-footer',
    name: '页脚',
    x: 120,
    y: 988,
    width: 420,
    height: 32,
    text: '09 / 30 · 明年投入优先级投票',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  const prev = btn({
    id: 'annual-vote-prev',
    name: '上一页按钮',
    x: 1240,
    y: 958,
    width: 250,
    height: 60,
    label: '上一页：增长模拟',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...lightPineBtn },
  });
  const next = btn({
    id: 'annual-vote-next',
    name: '下一节按钮',
    x: 1520,
    y: 958,
    width: 280,
    height: 60,
    label: '下一节：数据口径',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...lightPineBtn },
  });
  interact(prev, 'click', [act.goto('annual-growth')]);
  interact(next, 'click', [act.goto('annual-data')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 附议 +1：累加变量，悬停显示投票提示，双击播放提示音
  interact(likeBtn, 'click', [act.addVar('ar_likes', '1')]);
  interact(likeBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false), act.show('annual-vote-welcome', 'pop')]);
  addHoverHint(likeBtn, 'annual-vote-welcome');
  addPressFeedback(likeBtn);

  // 查看投票结论：等待后按投票结果分支写入结论
  interact(concludeBtn, 'click', [
    act.wait(180),
    act.branch(
      when('ar_vote_pick', 'eq', 'correct'),
      [
        act.setVar('ar_conclusion', '与经营会建议一致：优先加码增值服务与行业模板包，延续 48.6% 高增。'),
        act.audio('annual-audio-sparkle', false),
      ],
      [
        act.branch(
          when('ar_vote_pick', 'eq', 'wrong'),
          [
            act.setVar('ar_conclusion', '你选了其他方向；经营会建议优先加码增值服务：战略客户续约率 98%、毛利更稳。'),
            act.audio('annual-audio-chime', false),
          ],
          [act.setVar('ar_conclusion', '请先在上方投票，再点击「查看我的投票结论」。')],
        ),
      ],
    ),
  ]);
  interact(concludeBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(concludeBtn);

  // 页面级交互：进入时重置投票变量并自动显示欢迎提示，空白点击收起洞察
  interact(p, 'pageEnter', [
    act.setVar('ar_vote_pick', ''),
    act.setVar('ar_vote_focus', ''),
    act.setVar('ar_likes', '0'),
    act.setVar('ar_conclusion', ''),
    act.hide('annual-vote-insight-1', 'fade'),
    act.hide('annual-vote-insight-2', 'fade'),
    act.hide('annual-vote-insight-3', 'fade'),
    act.hide('annual-vote-welcome', 'fade'),
    act.wait(500),
    act.show('annual-vote-welcome', 'rise'),
  ]);
  interact(p, 'backgroundClick', [
    act.hide('annual-vote-insight-1', 'fade'),
    act.hide('annual-vote-insight-2', 'fade'),
    act.hide('annual-vote-insight-3', 'fade'),
    act.hide('annual-vote-welcome', 'fade'),
  ]);
  interact(p, 'keyDown', [act.toggle('annual-vote-welcome', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, kicker, title, lead, status, conclusion, welcome, voteQuiz, goalBlank, votePanel, prioritySort, note, likeBtn, concludeBtn, prev, next, footer);

  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 520 });
  animate(lead, 'fadeIn', { duration: 400 });
  animate(status, 'fadeIn', { duration: 380 });
  animate(conclusion, 'fadeIn', { duration: 380 });
  animate(voteQuiz, 'slideInLeft', { duration: 560 });
  animate(goalBlank, 'riseIn', { duration: 520 });
  animate(votePanel, 'slideInRight', { duration: 560 });
  rowBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 520 + index * 100, duration: 900 });
  });
  animate(prioritySort, 'riseIn', { duration: 520 });
  animate(note, 'fadeIn', { duration: 320 });
  animate(likeBtn, 'riseIn', { duration: 360 });
  animate(concludeBtn, 'riseIn', { duration: 360 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 3,
    script:
      '接下来把视角交给现场：上方单选题请大家投票，三个方向分别是增值服务与行业模板包、大客户续约与扩容、海外市场拓展。经营会的建议是优先加码「增值服务与行业模板包」：2026 年同比 +48.6%，战略客户续约率 98%，确定性最高。点击右侧三个方向按钮查看票数分布（示例数据：46%、32%、22%）与对应洞察；点击「附议 +1 票」可以累加附议票数，动态状态会实时刷新；点「查看投票结论」会按你的选择给出反馈。随后请补全 2027 三项目标数字：新业务合计占比 30%、项目平均交付周期再缩短 20%、核心团队保留率 96%；最后把四个投入方向按优先级拖拽排序，正确顺序是续约大客户 → 加码模板包 → 提升交付效率 → 试点海外市场。',
    goal: '用一次现场投票 + 目标填空 + 优先级排序，把 2027 年的投入方向与目标数字变成团队共识。',
    points: [
      '投票方向：增值服务与行业模板包（经营会建议，2026 同比 +48.6%、战略客户续约率 98%）、大客户续约与扩容、海外市场拓展。',
      '票数分布为示例数据：46% / 32% / 22%；点击洞察按钮会用 setVariable + show/hide/toggle 展示对应解读。',
      '目标填空答案：新业务合计占比 30%、交付周期再缩短 20%、核心团队保留率 96%。',
      '优先级排序（正确顺序）：续约大客户（稳存量）→ 加码模板包（高毛利）→ 提升交付效率（保交付）→ 试点海外市场（试增长）。',
    ],
    question: '如果只能把新增预算的 60% 投给一个方向，你会投给谁？经营会为什么建议增值服务与行业模板包？',
    answer: '经营会建议增值服务与行业模板包：2026 年同比 +48.6%、战略客户续约率 98%，毛利更稳、可复制性强；海外增速虽高但基数仅 6.8%。正确答案为选项 A。',
    operation:
      '在选择题中点击选项即时判题（双击题目可播放提示音）；点击右侧三个洞察按钮切换洞察卡（同时更新 ar_vote_focus）；点击「附议 +1 票」累加 ar_likes（演示 setVariable add），悬停查看提示，按住有缩放反馈；点击「查看投票结论」演示 wait + branch 写入 ar_conclusion；填空题与拖拽排序各自点击「检查答案」；按 H 切换欢迎提示、按 F 全屏、点击空白处收起洞察卡；按「下一节」进入数据口径页。',
    transition: '投票与排序完成后，我们把数据口径和常见问答补齐，进入第 10 页数据口径与问答准备。',
  });
  addFolio(p, 'vote-num', '09 / 30', 1620, 70, FAINT_ON_LIGHT);
  return p;
}

// ---------- 数据口径与问答准备 ----------
function dataPage(): Page {
  const p = page(
    'annual-data',
    '数据口径与问答准备',
    { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 },
    { type: 'circle', duration: 600, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'annual-data-kicker',
    name: '栏目眉标',
    x: 120,
    y: 72,
    width: 560,
    height: 30,
    text: '10 / DATA & Q&A',
    style: { fontSize: 20, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  const tip = t({
    id: 'annual-data-tip',
    name: '快捷键与提示音提示（初始隐藏）',
    x: 1040,
    y: 62,
    width: 760,
    height: 34,
    visible: false,
    text: '提示：已播放提示音 · F 全屏 · R 重置本页 · H 显示/隐藏本提示',
    style: { fontSize: 18, fontWeight: 600, color: '#8FF0E4', align: 'right', valign: 'middle' },
  });
  const title = t({
    id: 'annual-data-title',
    name: '页面标题',
    x: 120,
    y: 104,
    width: 1180,
    height: 68,
    text: '数据口径与问答准备：让每个数字有出处',
    style: { fontFamily: SERIF_FONT, fontSize: 50, fontWeight: 700, color: IVORY, lineHeight: 1.2, valign: 'middle' },
  });
  const lead = t({
    id: 'annual-data-lead',
    name: '页面导语',
    x: 122,
    y: 180,
    width: 900,
    height: 32,
    text: '统一指标口径、理清数据来源、备好高频问答，汇报时才能从容应对追问。',
    style: { fontSize: 21, color: MUTED_ON_DARK, valign: 'middle' },
  });
  const status = t({
    id: 'annual-data-status',
    name: '练习状态动态文本',
    x: 1080,
    y: 180,
    width: 720,
    height: 32,
    text: '口径配对 {{ar_match|待完成}} · 快问快答 {{ar_qa_quiz|待作答}}',
    style: { fontSize: 19, fontWeight: 600, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });

  // 左上：指标与口径连线配对
  const metricMatch = matching({
    id: 'annual-data-match',
    name: '指标与统计口径连线配对',
    x: 120,
    y: 224,
    width: 600,
    height: 410,
    prompt: '连线配对：把指标与统计口径对应起来',
    leftTitle: '指标',
    rightTitle: '统计口径',
    pairs: [
      { id: 'annual-pair-1', left: '全年营收', right: '合并口径、不含税' },
      { id: 'annual-pair-2', left: '付费客户', right: '有实付订单的企业去重' },
      { id: 'annual-pair-3', left: '客户留存率', right: '期末活跃 ÷ 期初客户' },
      { id: 'annual-pair-4', left: '净推荐值 NPS', right: '推荐者减贬损者占比' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ar_match',
    explanation: '四个指标分别对应财务、CRM、客户成功与调研系统的统计口径；对外披露以财务合并口径为准。',
    correctText: '指标配对全对！四个指标口径已对齐。',
    wrongText: '还有配对不正确，对照系统来源再检查一次。',
    style: {
      promptColor: IVORY,
      textColor: '#E4EEFB',
      cardBg: PINE_CARD,
      cardBorder: PINE_LINE,
      activeColor: '#1F4A44',
      correctColor: '#34D399',
      wrongColor: '#F87171',
      accent: MARIGOLD,
      fontSize: 18,
      radius: 16,
    },
  });
  interact(metricMatch, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 中上：数据口径快问快答
  const dataQuiz = quiz({
    id: 'annual-data-quiz',
    name: '数据口径快问快答',
    x: 740,
    y: 224,
    width: 500,
    height: 410,
    prefix: '',
    question: '关于年度营收口径，下列哪项描述正确？',
    options: [
      { id: 'annual-data-opt-1', text: '合并报表口径、不含税、剔除内部交易', correct: true },
      { id: 'annual-data-opt-2', text: '含税口径、按签约金额统计', correct: false },
      { id: 'annual-data-opt-3', text: '仅统计企业版与专业版收入', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_qa_quiz',
    explanation: '对外披露的全年营收采用合并报表口径：不含税、剔除内部交易，并按四大业务线归集。',
    correctText: '答对了！正是合并报表口径。',
    wrongText: '再想想：对外披露以合并报表为准。',
    style: {
      questionColor: IVORY,
      textColor: '#E1ECFA',
      cardBg: PINE_CARD,
      cardBorder: PINE_LINE,
      optionBg: '#12332F',
      optionHoverBg: '#1A443E',
      accent: MARIGOLD,
      correctColor: '#34D399',
      wrongColor: '#F87171',
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
  });

  // 右上：数据生产流程步骤条
  const dataStepper = stepper({
    id: 'annual-data-stepper',
    name: '复盘数据生产流程步骤条',
    x: 1260,
    y: 224,
    width: 230,
    height: 410,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'ar_data_step',
    steps: [
      { id: 'annual-step-1', title: '数据采集', desc: '财务、CRM、客户成功数据按周汇聚', icon: 'database' },
      { id: 'annual-step-2', title: '清洗校验', desc: '去重、剔除内部交易、异常值复核', icon: 'refresh' },
      { id: 'annual-step-3', title: '口径复核', desc: '财务、销售与经营管理三方圆桌确认', icon: 'shield' },
      { id: 'annual-step-4', title: '汇总发布', desc: '形成复盘数据包，支撑汇报与问答', icon: 'file' },
    ],
    style: {
      accent: MARIGOLD,
      doneColor: '#34D399',
      lineColor: PINE_LINE,
      titleColor: IVORY,
      descColor: MUTED_ON_DARK,
      cardBg: '#12332F',
      borderColor: PINE_LINE,
      titleSize: 17,
      descSize: 13,
      radius: 14,
    },
  });

  // 最右：数据来源与统计规则表
  const sourceTitle = t({
    id: 'annual-data-source-title',
    name: '数据来源表标题',
    x: 0,
    y: 0,
    width: 290,
    height: 32,
    text: '数据来源与统计规则',
    style: { fontSize: 20, fontWeight: 700, color: IVORY, valign: 'middle' },
  });
  const sourceTable = table({
    id: 'annual-data-source-table',
    name: '数据来源与统计规则表',
    x: 0,
    y: 40,
    width: 290,
    height: 330,
    columns: ['指标', '来源与规则'],
    rows: [
      ['营收', '财务系统 · 合并报表'],
      ['客户', 'CRM 主数据 · 去重'],
      ['留存', '客户成功系统 · 活跃'],
      ['NPS', '季度客户调研 · 净推荐'],
    ],
    columnWeights: [0.62, 2.0],
    style: {
      headerBg: MARIGOLD,
      headerColor: INK,
      rowBg: '#143833',
      altRowBg: '#183F3A',
      borderColor: PINE_LINE,
      borderWidth: 1,
      textColor: '#E7F1EE',
      fontSize: 15,
      headerFontSize: 16,
      paddingX: 10,
      rowHeight: 70,
      headerHeight: 44,
      radius: 16,
      align: 'left',
    },
  });
  const sourceFoot = t({
    id: 'annual-data-source-foot',
    name: '数据来源表脚注',
    x: 0,
    y: 380,
    width: 290,
    height: 26,
    text: '口径以财务合并报表为准',
    style: { fontSize: 14, color: FAINT_ON_DARK, valign: 'middle' },
  });
  const sourcePanel = group([sourceTitle, sourceTable, sourceFoot], {
    id: 'annual-data-source',
    name: '数据来源与统计规则面板',
    x: 1510,
    y: 224,
    width: 290,
    height: 410,
  });

  // 第二行左：三张 Q&A 翻转卡
  const qaConfigs = [
    {
      id: 'annual-data-flip-1',
      x: 120,
      frontTitle: 'Q1 · 营收增速从哪来？',
      frontBody: '投资人常问：22.6% 的增速靠什么支撑？点击翻面，看一条可以照着讲的标准回答。',
      backTitle: '标准回答：三驾马车',
      backBody: '全年营收 3.84 亿元，同比 +22.6%：提价贡献 0.21 亿元，新品贡献 0.34 亿元，大客户贡献 1.12 亿元。',
      accent: MARIGOLD,
      backBg: MARIGOLD,
      audio: 'annual-audio-sparkle',
    },
    {
      id: 'annual-data-flip-2',
      x: 500,
      frontTitle: 'Q2 · 留存率怎么算？',
      frontBody: '口径不同，留存率的差别会很大。点击翻面，看 94.2% 的计算公式与口径边界。',
      backTitle: '标准回答：先对齐口径',
      backBody: '客户留存率 = 期末活跃客户 ÷ 期初客户，含续约与增购；留存率 94.2%，46 家战略客户续约率 98%。',
      accent: MINT,
      backBg: MINT,
      audio: 'annual-audio-chime',
    },
    {
      id: 'annual-data-flip-3',
      x: 880,
      frontTitle: 'Q3 · 明年增长靠什么？',
      frontBody: '如果被追问 2027 年的增长确定性，用哪三句话回答最稳妥？点击翻面。',
      backTitle: '标准回答：三条主线',
      backBody: '① 新业务合计占比目标 30%；② 新签大客户 60 家；③ 续约率保持 95% 以上，交付周期再缩短 20%。',
      accent: CORAL,
      backBg: CORAL,
      audio: 'annual-audio-sparkle',
    },
  ] as const;
  const qaFlips: FlipCardNode[] = qaConfigs.map((cfg) => {
    const card = flip({
      id: cfg.id,
      name: `Q&A 翻转卡：${cfg.frontTitle}`,
      x: cfg.x,
      y: 654,
      width: 360,
      height: 286,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面',
      front: {
        title: cfg.frontTitle,
        body: cfg.frontBody,
        background: PINE_CARD,
        color: IVORY,
        accent: cfg.accent,
      },
      back: {
        title: cfg.backTitle,
        body: cfg.backBody,
        background: cfg.backBg,
        color: INK,
        accent: PINE,
      },
    });
    interact(card, 'doubleClick', [act.audio(cfg.audio, false)]);
    return card;
  });

  // 第二行右：复盘仪表盘插图与操作按钮
  const dataArt = img({
    id: 'annual-data-art',
    name: '年度复盘仪表盘与奖杯示意图',
    alt: '年度复盘仪表盘与奖杯示意图：2026 年目标达成 106%，营收 3.84 亿元，付费客户 2,860 家，客户留存率 94.2%，NPS 71 分',
    x: 1270,
    y: 656,
    width: 250,
    height: 250,
    assetId: 'annual-asset-trophy',
    fit: 'contain',
    radius: 22,
  });
  const dataCaption = t({
    id: 'annual-data-caption',
    name: '仪表盘图注',
    x: 1260,
    y: 910,
    width: 270,
    height: 26,
    text: '年度复盘仪表盘 · 示例数据',
    style: { fontSize: 16, color: FAINT_ON_DARK, align: 'center', valign: 'middle' },
  });

  const soundBtn = btn({
    id: 'annual-data-sound',
    name: '播放提示音按钮',
    x: 1540,
    y: 654,
    width: 260,
    height: 56,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: MARIGOLD,
      hoverBackground: '#FFD06B',
      textColor: INK,
      fontSize: 21,
      fontWeight: 700,
      radius: 28,
      borderColor: MARIGOLD,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  const stopBtn = btn({
    id: 'annual-data-stop',
    name: '停止提示音按钮',
    x: 1540,
    y: 720,
    width: 260,
    height: 56,
    label: '停止提示音',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1A443E',
      hoverBackground: '#22554E',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 28,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  const fullBtn = btn({
    id: 'annual-data-full',
    name: '全屏演示按钮',
    x: 1540,
    y: 786,
    width: 260,
    height: 56,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1A443E',
      hoverBackground: '#22554E',
      textColor: IVORY,
      fontSize: 21,
      fontWeight: 600,
      radius: 28,
      borderColor: PINE_LINE,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  const resetBtn = btn({
    id: 'annual-data-reset',
    name: '重置本页按钮',
    x: 1540,
    y: 852,
    width: 260,
    height: 56,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#1A443E',
      hoverBackground: '#2A5F58',
      textColor: MARIGOLD,
      fontSize: 21,
      fontWeight: 700,
      radius: 28,
      borderColor: MARIGOLD,
      borderWidth: 2,
      paddingX: 20,
    },
  });

  interact(soundBtn, 'click', [act.audio('annual-audio-chime', false), act.show('annual-data-tip', 'pop')]);
  interact(soundBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false), act.show('annual-data-tip', 'zoom')]);
  addHoverHint(soundBtn, 'annual-data-tip');
  addPressFeedback(soundBtn);
  interact(stopBtn, 'click', [act.stopAudio(), act.hide('annual-data-tip', 'fade')]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ar_match', ''),
    act.setVar('ar_qa_quiz', ''),
    act.setVar('ar_data_step', '0'),
    act.setVar('ar_tip_on', 'off'),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const note = t({
    id: 'annual-data-note',
    name: '口径说明与问答原则',
    x: 122,
    y: 946,
    width: 1040,
    height: 30,
    text: '口径说明：对外披露以财务合并报表为准，内部经营分析可用管理口径但需注明差异；问答三原则：先结论、再口径、后来源。',
    style: { fontSize: 17, color: FAINT_ON_DARK, valign: 'middle' },
  });
  const footer = t({
    id: 'annual-data-footer',
    name: '页脚',
    x: 120,
    y: 988,
    width: 520,
    height: 32,
    text: '10 / 30 · 数据口径与问答准备',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  const prev = btn({
    id: 'annual-data-prev',
    name: '上一页按钮',
    x: 1220,
    y: 958,
    width: 250,
    height: 60,
    label: '上一页：优先级投票',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...darkGhostBtn },
  });
  const next = btn({
    id: 'annual-data-next',
    name: '下一节按钮',
    x: 1500,
    y: 958,
    width: 300,
    height: 60,
    label: '下一节：沙盘开练',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...darkGoldBtn },
  });
  interact(prev, 'click', [act.goto('annual-vote')]);
  interact(next, 'click', [act.goto('ext11')]);
  interact(next, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(next);

  // 页面级交互：进入后自动显示快捷键提示，F 全屏 / R 重置 / H 切换提示 / 空白收起
  interact(p, 'pageEnter', [
    act.setVar('ar_match', ''),
    act.setVar('ar_qa_quiz', ''),
    act.setVar('ar_data_step', '0'),
    act.hide('annual-data-tip', 'fade'),
    act.wait(600),
    act.show('annual-data-tip', 'rise'),
  ]);
  interact(p, 'backgroundClick', [act.hide('annual-data-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('annual-data-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [
    act.stopAudio(),
    act.setVar('ar_match', ''),
    act.setVar('ar_qa_quiz', ''),
    act.setVar('ar_data_step', '0'),
    act.resetPage(),
  ], { key: 'r' });

  add(p, kicker, tip, title, lead, status, metricMatch, dataQuiz, dataStepper, sourcePanel, ...qaFlips, dataArt, dataCaption, soundBtn, stopBtn, fullBtn, resetBtn, note, prev, next, footer);

  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 520 });
  animate(lead, 'fadeIn', { duration: 400 });
  animate(status, 'fadeIn', { duration: 400 });
  animate(metricMatch, 'slideInLeft', { duration: 560 });
  animate(dataQuiz, 'riseIn', { duration: 520 });
  animate(dataStepper, 'riseIn', { duration: 520 });
  animate(sourcePanel, 'slideInRight', { duration: 540 });
  qaFlips.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 760 + index * 90, duration: 520 });
  });
  animate(dataArt, 'zoomIn', { duration: 520 });
  animate(dataCaption, 'fadeIn', { duration: 320 });
  animate(soundBtn, 'riseIn', { duration: 360 });
  animate(stopBtn, 'riseIn', { duration: 360 });
  animate(fullBtn, 'riseIn', { duration: 360 });
  animate(resetBtn, 'riseIn', { duration: 360 });
  animate(note, 'fadeIn', { duration: 320 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 3,
    script:
      '在进入最后的明年规划之前，我们把数据口径和问答准备补齐。左侧连线配对请把四个指标与统计口径对应起来：全年营收对应合并口径、不含税；付费客户对应有实付订单的企业去重；客户留存率对应期末活跃除以期初客户；NPS 对应推荐者减贬损者占比。上方快问快答的正确答案是「合并报表口径、不含税、剔除内部交易」。表格列出了营收、客户、留存、NPS 四个数据域的数据来源与统计规则；纵向步骤条展示了从数据采集、清洗校验、口径复核到汇总发布的四步流程。下方三张翻转卡准备了三个高频追问的标准回答：营收增速的来源、留存率的算法、2027 年的增长确定性。',
    goal: '把四个核心指标的统计口径、数据来源与高频问答一次备齐，确保会后追问时口径统一、回答有据。',
    points: [
      '口径配对：全年营收 ↔ 合并口径、不含税；付费客户 ↔ 有实付订单的企业去重；留存率 ↔ 期末活跃 ÷ 期初客户；NPS ↔ 推荐者减贬损者占比。',
      '数据来源表：营收来自财务系统合并报表，客户来自 CRM 主数据，留存来自客户成功系统，NPS 来自季度客户调研。',
      '数据生产四步：数据采集 → 清洗校验 → 口径复核 → 汇总发布；口径由财务、销售与经营管理三方确认。',
      '三张 Q&A 翻转卡覆盖：营收增速从哪来、留存率怎么算、2027 年增长靠什么。',
    ],
    question: '如果有人质疑「营收 3.84 亿元含不含税、有没有内部交易」，标准回答是什么？',
    answer: '对外披露的全年营收采用合并报表口径：不含税、剔除内部交易，并按企业版、专业版、增值服务、生态合作四大业务线归集。',
    operation:
      '完成左侧连线配对并点「检查答案」（双击配对面板听提示音）；完成上方选择题查看解析；点击步骤条切换高亮步骤；对照右侧「数据来源与统计规则」表讲解四个数据域；点击三张 Q&A 翻转卡查看标准回答（双击卡片播放提示音）；点击「播放提示音 / 停止提示音」「全屏演示」；点击「重置本页」或按 R 清空练习并重建本页；按 H 显示/隐藏提示、按 F 全屏、点击空白处收起提示；按「下一节：沙盘开练」进入第 11 页互动闯关。',
    transition: '口径统一、问答备齐，下面进入第 11 页——沙盘开练，用三章互动闯关把数据玩明白。',
  });
  addFolio(p, 'data-num', '10 / 30', 700, 70, '#6F8D86', 'left');
  return p;
}

// ============================================================
// 扩充章节：第 05 章 沙盘开练（第 11–16 页）
// ============================================================

// ---------- 第 11 页 · 第 05 章章节页 沙盘开练 ----------
function sandboxChapterPage(): Page {
  const p = page('ext11', '沙盘开练', { type: 'gradient', color: PINE_DEEP, color2: '#16403A', angle: 135 });

  const kicker = extKicker('ext11-kicker', 'CHAPTER 05 / 沙盘开练', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 460 });
  const title = extTitle('ext11-title', '沙盘开练：把 2026 玩明白', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  const lead = extLead('ext11-lead', '全课共 30 页 · 约 76 分钟：三站闯关，用游戏把 2026 年的数据玩明白。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 170, duration: 400 });

  const hot = hotspot({
    id: 'ext11-hot',
    name: '闯关说明热点',
    x: 1690,
    y: 66,
    width: 56,
    height: 56,
    label: '闯关说明',
    tip: '本章共 3 站闯关：数据地鼠、季度拼图、限时快问。每一站都用真实年度数据算出一个结论，点击卡片按钮可直接进入。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 210, duration: 420 });
  interact(hot, 'click', [act.audio('annual-audio-chime', false)]);

  const tasks = [
    {
      id: 'ext11-card-1',
      x: 120,
      icon: 'target',
      accent: MARIGOLD,
      title: '第 1 站 · 数据地鼠',
      tag: '计数 · 打地鼠',
      desc: '算一算：行业模板包 4 个 + 数据服务 3 个 = ？算出得数，敲同样多的地鼠。',
      btnLabel: '开始第 1 站',
      target: 'ext12',
      delay: 240,
    },
    {
      id: 'ext11-card-2',
      x: 680,
      icon: 'layers',
      accent: MINT,
      title: '第 2 站 · 季度拼图',
      tag: '翻牌 · 解锁',
      desc: '翻开四张季度牌，解锁 0.78 → 1.13 亿元的逐季增长曲线。',
      btnLabel: '开始第 2 站',
      target: 'ext13',
      delay: 320,
    },
    {
      id: 'ext11-card-3',
      x: 1240,
      icon: 'clock',
      accent: CORAL,
      title: '第 3 站 · 限时快问',
      tag: '限时 · 判断题',
      desc: '60 秒内完成增速快问快答与关键数字填空，检验你的数字记忆。',
      btnLabel: '开始第 3 站',
      target: 'ext14',
      delay: 400,
    },
  ];
  const taskCards: SceneNode[] = tasks.map((task) => {
    const cardBtn = btn({
      id: `${task.id}-btn`,
      name: '进入关卡按钮',
      x: 30,
      y: 244,
      width: 230,
      height: 54,
      label: task.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: {
        background: task.accent,
        hoverBackground: '#FFD06B',
        textColor: INK,
        fontSize: 21,
        fontWeight: 700,
        radius: 27,
        borderColor: task.accent,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${task.id}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 320,
          radius: 26,
          fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 140, opacity: 1 },
          stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
        }),
        shape('rect', {
          id: `${task.id}-bar`,
          name: '任务强调条',
          x: 30,
          y: 28,
          width: 52,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: task.accent, color2: task.accent, angle: 0, opacity: 1 },
        }),
        icon({
          id: `${task.id}-icon`,
          name: '任务图标',
          x: 30,
          y: 52,
          width: 54,
          height: 54,
          icon: task.icon,
          color: task.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: PINE_DEEP, color2: PINE_DEEP, angle: 0, opacity: 0.5 },
          radius: 16,
        }),
        t({
          id: `${task.id}-title`,
          name: '任务标题',
          x: 100,
          y: 50,
          width: 390,
          height: 42,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' },
        }),
        t({
          id: `${task.id}-tag`,
          name: '任务类型',
          x: 100,
          y: 92,
          width: 360,
          height: 28,
          text: task.tag,
          style: { fontSize: 18, fontWeight: 600, color: task.accent, letterSpacing: 2, valign: 'middle' },
        }),
        t({
          id: `${task.id}-desc`,
          name: '任务说明',
          x: 30,
          y: 140,
          width: 460,
          height: 92,
          text: task.desc,
          style: { fontSize: 20, color: MUTED_ON_DARK, lineHeight: 1.5, wrap: true, valign: 'top' },
        }),
        cardBtn,
      ],
      { id: task.id, name: task.title, x: task.x, y: 256, width: 520, height: 320 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: task.delay, duration: 560 });
    interact(cardBtn, 'click', [act.goto(task.target)]);
    interact(cardBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    addPressFeedback(cardBtn);
    return card;
  });

  const goalPanel = group(
    [
      shape('roundRect', {
        id: 'ext11-goal-bg',
        name: '本章目标底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 292,
        radius: 26,
        fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 },
        stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
      }),
      icon({ id: 'ext11-goal-icon', name: '本章目标图标', x: 30, y: 24, width: 44, height: 44, icon: 'flag', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext11-goal-title', name: '本章目标标题', x: 86, y: 24, width: 420, height: 44, text: '沙盘目标与玩法', style: { fontSize: 26, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext11-goal-line-1', name: '目标一', x: 32, y: 86, width: 1010, height: 36, text: '① 用算式与计数，把年度增量拆成可以“玩”的数字；', style: { fontSize: 21, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext11-goal-line-2', name: '目标二', x: 32, y: 132, width: 1010, height: 36, text: '② 用拼图与限时抢答，记住 0.78 → 1.13 的季度曲线；', style: { fontSize: 21, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext11-goal-line-3', name: '目标三', x: 32, y: 178, width: 1010, height: 36, text: '③ 用配对把口径与公式挂钩，汇报时不再说混；', style: { fontSize: 21, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext11-goal-note', name: '玩法提示', x: 32, y: 234, width: 1010, height: 34, text: '玩法提示：每站完成后会点亮成就提示，可用底部「上一页 / 下一节」自由往返，也可按数字键 1 回到年度概览。', style: { fontSize: 17, color: FAINT_ON_DARK, valign: 'middle' } }),
    ],
    { id: 'ext11-goal', name: '本章目标面板', x: 120, y: 616, width: 1080, height: 292 },
  );
  animate(goalPanel, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });

  const rewardStar = shape('star', {
    id: 'ext11-reward-star',
    name: '闯关星芒',
    x: 468,
    y: 22,
    width: 56,
    height: 56,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rewardStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const rewardPanel = group(
    [
      shape('roundRect', {
        id: 'ext11-reward-bg',
        name: '闯关奖励底板',
        x: 0,
        y: 0,
        width: 560,
        height: 292,
        radius: 26,
        fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
      }),
      icon({ id: 'ext11-reward-icon', name: '奖励图标', x: 28, y: 24, width: 50, height: 50, icon: 'trophy', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext11-reward-title', name: '奖励标题', x: 92, y: 24, width: 340, height: 46, text: '沙盘三站奖励', style: { fontSize: 26, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext11-reward-1', name: '奖励一', x: 30, y: 92, width: 500, height: 34, text: '· 数据地鼠：敲对 7 只，触发彩带庆祝', style: { fontSize: 19, color: MUTED_ON_DARK, valign: 'middle' } }),
      t({ id: 'ext11-reward-2', name: '奖励二', x: 30, y: 134, width: 500, height: 34, text: '· 季度拼图：翻开四季，集齐 4 枚进度点', style: { fontSize: 19, color: MUTED_ON_DARK, valign: 'middle' } }),
      t({ id: 'ext11-reward-3', name: '奖励三', x: 30, y: 176, width: 500, height: 34, text: '· 限时快问：双题全对，点亮星光特效', style: { fontSize: 19, color: MUTED_ON_DARK, valign: 'middle' } }),
      t({ id: 'ext11-reward-note', name: '奖励说明', x: 30, y: 224, width: 500, height: 32, text: '三站均为演练互动，不计入正式考核。', style: { fontSize: 16, color: FAINT_ON_DARK, valign: 'middle' } }),
      rewardStar,
    ],
    { id: 'ext11-reward', name: '沙盘三站奖励面板', x: 1240, y: 616, width: 560, height: 292 },
  );
  animate(rewardPanel, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });

  const { footer, pageNo, prev, next } = extNav({
    num: '11',
    title: '沙盘开练',
    dark: true,
    prevLabel: '上一页：数据口径',
    prevTarget: 'annual-data',
    nextLabel: '下一站：数据地鼠',
    nextTarget: 'ext12',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 420 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 420 });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('ar-kpi')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('ext11-goal-note', 'fade')], { key: 'h' });

  add(p, kicker, title, lead, hot, ...taskCards, goalPanel, rewardPanel, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入第 5 章“沙盘开练”。前面十页我们把 2026 年的成绩单、结构、区域、项目和口径都看了一遍，接下来三站闯关，把数据真正玩起来：第 1 站“数据地鼠”，用一道加法题决定敲几只地鼠；第 2 站“季度拼图”，翻开四张季度牌，解锁 0.78 到 1.13 亿元的逐季增长；第 3 站“限时快问”，60 秒内完成增速选择题和目标数字填空。三张任务卡都可以直接点按钮进入，底部「下一站：数据地鼠」也可以开始。',
    goal: '用章节目录页交代第 5 章的三站闯关任务、目标与奖励，让听众知道接下来要动手参与什么。',
    points: [
      '第 1 站数据地鼠：行业模板包 4 个 + 数据服务 3 个 = 7，答案是几就敲几只地鼠。',
      '第 2 站季度拼图：翻开 Q1–Q4，对应营收 0.78、0.91、1.02、1.13 亿元。',
      '第 3 站限时快问：60 秒内完成 1 道增速选择题 + 3 个目标数字填空。',
      '三站均为课堂互动示例，可随时用底部上一页 / 下一节往返。',
    ],
    question: '三站闯关里，你最有信心的是哪一站？为什么？',
    answer: '开放回答。数据地鼠考口算与计数，季度拼图考记忆与结构，限时快问考公式与数字细节；可以按岗位分工挑战。',
    operation:
      '点击三张任务卡上的「开始第 1 / 2 / 3 站」按钮分别进入第 12、13、14 页；点击右上角「闯关说明」热点查看本章规则；按 H 切换底部玩法提示、按 F 全屏、按数字键 1 回到年度概览；点击「上一页：数据口径」回看第 10 页，点击「下一站：数据地鼠」开始闯关。',
    transition: '下面从第 1 站「数据地鼠」开始，先算一算：4 个模板包加 3 个数据服务，一共是多少？',
  });
  return p;
}

// ---------- 第 12 页 · 数据地鼠算术计数 ----------
function moleGamePage(): Page {
  const p = page('ext12', '数据地鼠', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext12-kicker', 'GAME 01 / MOLE MATH', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext12-title', '数据地鼠：算出答案，敲对地鼠', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext12-lead', '题面：行业模板包 4 个 + 数据服务 3 个 = ？算出得数，敲同样多的地鼠；敲多或敲少都会提示。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext12-status', '已敲击 {{ar_mole_hits}} / 7', true, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  // 题面面板
  const qIcon = icon({ id: 'ext12-q-icon', name: '题面图标', x: 26, y: 34, width: 56, height: 56, icon: 'sparkles', color: MARIGOLD, strokeWidth: 2 });
  animate(qIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const questionPanel = group(
    [
      shape('roundRect', {
        id: 'ext12-q-bg',
        name: '题面底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 124,
        radius: 24,
        fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 0.9 },
      }),
      qIcon,
      t({ id: 'ext12-q-label', name: '题面小标', x: 100, y: 16, width: 300, height: 28, text: '本关题面', style: { fontSize: 18, fontWeight: 700, color: MARIGOLD, letterSpacing: 3, valign: 'middle' } }),
      t({ id: 'ext12-q-text', name: '题面算式', x: 100, y: 44, width: 900, height: 52, text: '行业模板包 4 个 + 数据服务 3 个 = ？', style: { fontSize: 34, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext12-q-note', name: '题面提示', x: 26, y: 98, width: 1020, height: 22, text: '提示：把两个数相加，答案就是你要敲的地鼠数量（草地上一共 8 只地鼠）。', style: { fontSize: 16, color: MUTED_ON_DARK, valign: 'middle' } }),
    ],
    { id: 'ext12-question', name: '数据地鼠题面板', x: 120, y: 224, width: 1080, height: 124 },
  );
  animate(questionPanel, 'riseIn', { startMode: 'delay', delay: 240, duration: 520 });

  // 草地与 8 只地鼠
  const fieldBg = shape('roundRect', {
    id: 'ext12-field-bg',
    name: '草地底板',
    x: 120,
    y: 368,
    width: 1080,
    height: 500,
    radius: 28,
    fill: { type: 'linear', color: '#1E4A3A', color2: '#14382E', angle: 160, opacity: 1 },
    stroke: { color: PINE_LINE, width: 2, opacity: 1 },
  });
  animate(fieldBg, 'fadeIn', { startMode: 'delay', delay: 280, duration: 460 });
  const fieldTitle = t({
    id: 'ext12-field-title',
    name: '草地标题',
    x: 148,
    y: 380,
    width: 460,
    height: 28,
    text: '草地 8 只地鼠，点一只敲一只',
    style: { fontSize: 18, fontWeight: 600, color: '#9FC3B8', valign: 'middle' },
  });
  animate(fieldTitle, 'fadeIn', { startMode: 'delay', delay: 320, duration: 360 });
  add(p, kicker, title, lead, status, questionPanel, fieldBg, fieldTitle);

  for (let index = 0; index < 8; index += 1) {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const gx = 160 + col * 250;
    const gy = 404 + row * 220;
    const no = index + 1;
    const hole = shape('ellipse', { id: `ext12-hole-${no}`, name: `地鼠洞 ${no}`, x: 10, y: 132, width: 200, height: 52, fill: { type: 'solid', color: '#0B2421', color2: '#0B2421', angle: 0, opacity: 1 }, stroke: { color: PINE_LINE, width: 2, opacity: 1 } });
    const earL = shape('ellipse', { id: `ext12-ear-l-${no}`, name: '地鼠左耳', x: 34, y: 4, width: 46, height: 46, fill: { type: 'solid', color: '#8A5A2C', color2: '#8A5A2C', angle: 0, opacity: 1 } });
    const earR = shape('ellipse', { id: `ext12-ear-r-${no}`, name: '地鼠右耳', x: 140, y: 4, width: 46, height: 46, fill: { type: 'solid', color: '#8A5A2C', color2: '#8A5A2C', angle: 0, opacity: 1 } });
    const mole = btn({
      id: `ext12-mole-${no}`,
      name: `地鼠 ${no}`,
      x: 24,
      y: 12,
      width: 172,
      height: 140,
      label: `地鼠 ${no}`,
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: '#A9713A',
        hoverBackground: '#C58A4B',
        textColor: '#FFF7E8',
        fontSize: 23,
        fontWeight: 700,
        radius: 24,
        borderColor: '#6E4420',
        borderWidth: 3,
        paddingX: 14,
      },
    });
    const moleGroup = group([hole, earL, earR, mole], { id: `ext12-mole-g-${no}`, name: `地鼠组 ${no}`, x: gx, y: gy, width: 220, height: 190 });
    animate(moleGroup, 'bounceIn', { startMode: 'delay', delay: 320 + index * 60, duration: 520 });
    interact(mole, 'click', [
      act.audio('annual-audio-chime', false),
      act.addVar('ar_mole_hits', '1'),
      act.hide(moleGroup.id, 'pop'),
      act.branch(
        when('ar_mole_hits', 'eq', '7'),
        [
          act.hide('ext12-over', 'none'),
          act.show('ext12-success', 'pop'),
          act.show('ext12-confetti', 'none'),
          act.audio('annual-audio-sparkle', false),
        ],
        [
          act.branch(
            when('ar_mole_hits', 'gt', '7'),
            [act.hide('ext12-success', 'fade'), act.show('ext12-over', 'pop')],
            [],
          ),
        ],
      ),
    ]);
    interact(mole, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
    add(p, moleGroup);
  }

  // 右侧规则、计数、结果面板
  const rulePanel = group(
    [
      shape('roundRect', {
        id: 'ext12-rule-bg',
        name: '规则卡底板',
        x: 0,
        y: 0,
        width: 560,
        height: 296,
        radius: 24,
        fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 },
        stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
      }),
      icon({ id: 'ext12-rule-icon', name: '规则图标', x: 24, y: 20, width: 44, height: 44, icon: 'lightbulb', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext12-rule-title', name: '规则标题', x: 80, y: 20, width: 300, height: 44, text: '怎么玩', style: { fontSize: 25, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext12-rule-1', name: '规则一', x: 28, y: 78, width: 504, height: 34, text: '① 先读题面，算出正确答案；', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext12-rule-2', name: '规则二', x: 28, y: 120, width: 504, height: 34, text: '② 答案是几，就点击几只地鼠；', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext12-rule-3', name: '规则三', x: 28, y: 162, width: 504, height: 34, text: '③ 正好敲到 7 只触发彩带，敲多了点「重新开始」。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({
        id: 'ext12-rule-formula',
        name: '本关算式',
        x: 28,
        y: 218,
        width: 504,
        height: 52,
        text: '本关算式：4 + 3 = ？',
        padding: 10,
        radius: 14,
        background: { type: 'solid', color: '#0B2421', color2: '#0B2421', angle: 0, opacity: 1 },
        style: { fontSize: 23, fontWeight: 700, color: MARIGOLD, align: 'center', valign: 'middle' },
      }),
    ],
    { id: 'ext12-rule', name: '地鼠闯关规则卡', x: 1240, y: 224, width: 560, height: 296 },
  );
  animate(rulePanel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 540 });

  const progressCard = group(
    [
      shape('roundRect', {
        id: 'ext12-progress-bg',
        name: '计数卡底板',
        x: 0,
        y: 0,
        width: 560,
        height: 104,
        radius: 22,
        fill: { type: 'solid', color: '#1A443E', color2: '#1A443E', angle: 0, opacity: 1 },
        stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
      }),
      t({ id: 'ext12-progress-label', name: '计数标签', x: 24, y: 12, width: 240, height: 26, text: '本关计数', style: { fontSize: 17, fontWeight: 600, color: '#9FC3B8', valign: 'middle' } }),
      t({ id: 'ext12-progress-value', name: '已敲击动态文本', x: 24, y: 38, width: 512, height: 50, text: '已敲击 {{ar_mole_hits}} / 7', style: { fontSize: 32, fontWeight: 700, color: MARIGOLD, valign: 'middle' } }),
    ],
    { id: 'ext12-progress', name: '地鼠计数卡', x: 1240, y: 536, width: 560, height: 104 },
  );
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 480 });

  const successBanner = group(
    [
      shape('roundRect', {
        id: 'ext12-success-bg',
        name: '成功横幅底板',
        x: 0,
        y: 0,
        width: 560,
        height: 116,
        radius: 24,
        fill: { type: 'linear', color: '#FFD66B', color2: MARIGOLD, angle: 120, opacity: 1 },
        stroke: { color: '#FFE7B0', width: 2, opacity: 1 },
        shadow: { enabled: true, color: MARIGOLD, blur: 28, offsetX: 0, offsetY: 10, opacity: 0.32 },
      }),
      icon({ id: 'ext12-success-icon', name: '成功奖杯', x: 24, y: 28, width: 54, height: 54, icon: 'trophy', color: INK, strokeWidth: 2 }),
      t({ id: 'ext12-success-title', name: '成功标题', x: 92, y: 18, width: 440, height: 42, text: '命中目标！4 + 3 = 7', style: { fontSize: 26, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext12-success-desc', name: '成功说明', x: 92, y: 60, width: 440, height: 34, text: '正好敲了 7 只地鼠：模板包 4 + 数据服务 3。', style: { fontSize: 18, color: '#4A3A10', valign: 'middle' } }),
    ],
    { id: 'ext12-success', name: '命中目标成功横幅（初始隐藏）', x: 1240, y: 660, width: 560, height: 116, visible: false },
  );

  const overTip = t({
    id: 'ext12-over',
    name: '敲多了提示（初始隐藏）',
    x: 1240,
    y: 672,
    width: 560,
    height: 92,
    visible: false,
    text: '敲多啦！答案偏大，点「重新开始」把地鼠放回草地。',
    padding: 18,
    radius: 20,
    background: { type: 'solid', color: '#4A2018', color2: '#4A2018', angle: 0, opacity: 1 },
    style: { fontSize: 22, fontWeight: 700, color: '#FFD8CC', align: 'center', valign: 'middle', wrap: true },
  });

  const resetBtn = btn({
    id: 'ext12-reset',
    name: '重新开始按钮',
    x: 1240,
    y: 804,
    width: 220,
    height: 56,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#1A443E', hoverBackground: '#22554E', textColor: MARIGOLD, fontSize: 21, fontWeight: 700, radius: 28, borderColor: MARIGOLD, borderWidth: 2, paddingX: 16 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 420 });
  interact(resetBtn, 'click', [act.audio('annual-audio-chime', false), act.setVar('ar_mole_hits', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(resetBtn);

  const hintBtn = btn({
    id: 'ext12-hint-btn',
    name: '再看提示按钮',
    x: 1488,
    y: 804,
    width: 220,
    height: 56,
    label: '再看提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 21, fontWeight: 700, radius: 28, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 420 });
  interact(hintBtn, 'click', [act.audio('annual-audio-chime', false), act.toggle('ext12-hint', 'rise')]);
  interact(hintBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(hintBtn);

  const hintText = t({
    id: 'ext12-hint',
    name: '算式提示（初始隐藏）',
    x: 1240,
    y: 876,
    width: 560,
    height: 40,
    visible: false,
    text: '提示：4 个模板包 + 3 个数据服务 = 7 只地鼠。',
    style: { fontSize: 19, fontWeight: 600, color: MINT, valign: 'middle' },
  });

  const confetti = effect({
    id: 'ext12-confetti',
    name: '命中彩带特效',
    x: 120,
    y: 224,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [MARIGOLD, CORAL, MINT, IVORY],
    count: 56,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '12',
    title: '数据地鼠',
    dark: true,
    prevLabel: '上一页：沙盘开练',
    prevTarget: 'ext11',
    nextLabel: '下一节：季度拼图',
    nextTarget: 'ext13',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('ar_mole_hits', '0'),
    act.hide('ext12-success', 'none'),
    act.hide('ext12-over', 'none'),
    act.hide('ext12-confetti', 'none'),
    act.hide('ext12-hint', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext12-hint', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext12-hint', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('ar_mole_hits', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, rulePanel, progressCard, successBanner, overTip, resetBtn, hintBtn, hintText, confetti, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '第 1 站是“数据地鼠”。题面是：行业模板包 4 个加上数据服务 3 个，一共是多少？先请现场同事口算：4 + 3 = 7。答案是 7，就点击草地里 7 只地鼠；每敲一只，右上角的“已敲击 x / 7”会实时更新。正好敲到 7 只时，会弹出“命中目标！”横幅并触发彩带；如果不小心多点了一只，会提示“敲多啦”，点「重新开始」就能把地鼠全部放回草地重新来。这个玩法训练的是把业务抓手数量转成可计数的数字，也提醒大家：汇报里的每个结论，都应该能算得出来。',
    goal: '用打地鼠算术计数玩法，让学生把“模板包 4 + 数据服务 3 = 7”这一新增业务抓手算清楚、敲准确。',
    points: [
      '题面：行业模板包 4 个 + 数据服务 3 个 = 7；算出得数，敲同样多的地鼠。',
      '每次点击：地鼠隐藏并播放动画、变量 ar_mole_hits 累加 1、动态文本“已敲击 x / 7”实时更新。',
      '敲到 7 只时 branch 判定达标：弹出成功横幅、触发彩带并播放揭晓提示音；超过 7 只则提示重来。',
      '点「重新开始」或按 R 清空计数并重建本页，8 只地鼠全部回到草地。',
    ],
    question: '为什么说“把业务抓手数出来”对年度复盘很重要？',
    answer: '可计数的抓手才能被追踪和复盘：4 个模板包、3 个数据服务，对应 2027 年新业务占比 30% 的目标，汇报时可以说清增量从哪里来。',
    operation:
      '点击任意地鼠完成敲击（每只只能敲一次）；观察右上角“已敲击 x / 7”与右侧计数卡变化；正好敲 7 只出现成功横幅与彩带，敲多出现提示；点「重新开始」或按 R 重玩本页；点「再看提示」或按 H 切换算式提示；点击空白处收起提示；按 F 全屏；点「上一页」回到沙盘开练，点「下一节」进入季度拼图。',
    transition: '地鼠敲完，我们来到第 2 站「季度拼图」，把四季营收一张一张翻出来。',
  });
  return p;
}

// ---------- 第 13 页 · 季度拼图解锁 ----------
function quarterPuzzlePage(): Page {
  const p = page('ext13', '季度拼图', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext13-kicker', 'GAME 02 / QUARTER PUZZLE', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext13-title', '季度拼图：翻开四季的增长台阶', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext13-lead', '点击四张季度拼图卡解锁营收与关键事件，全部翻开即完成四季拼图。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext13-status', '已解锁 {{ar_puzzle_done}} / 4 个季度', false, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const boardBg = shape('roundRect', {
    id: 'ext13-board-bg',
    name: '拼图板底板',
    x: 120,
    y: 228,
    width: 1080,
    height: 524,
    radius: 28,
    fill: { type: 'solid', color: '#E9F0EB', color2: '#E9F0EB', angle: 0, opacity: 1 },
    stroke: { color: BORDER_LIGHT, width: 2, opacity: 1 },
  });
  animate(boardBg, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  add(p, kicker, title, lead, status, boardBg);

  const quarters = [
    { q: 'Q1', rev: '0.78 亿元', note: '基期', event: '企业版 3.0 上线，智能工作台发布', accent: MARIGOLD, textColor: '#8A6200', x: 150, y: 254 },
    { q: 'Q2', rev: '0.91 亿元', note: '环比 +16.7%', event: '行业模板包发布并进入放量期', accent: MINT, textColor: '#1D8F7E', x: 690, y: 254 },
    { q: 'Q3', rev: '1.02 亿元', note: '环比 +12.1%', event: '大客户战略升级，百万级客户达 46 家', accent: CORAL, textColor: '#C24725', x: 150, y: 504 },
    { q: 'Q4', rev: '1.13 亿元', note: '环比 +10.8%', event: '全年目标超额达成，达成率 106%', accent: PINE, textColor: PINE, x: 690, y: 504 },
  ];
  quarters.forEach((item, index) => {
    const no = index + 1;
    const content = group(
      [
        shape('roundRect', {
          id: `ext13-card-${no}-bg`,
          name: '季度卡底板',
          x: 0,
          y: 0,
          width: 500,
          height: 230,
          radius: 24,
          fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
          stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
          shadow: { enabled: true, color: PINE, blur: 22, offsetX: 0, offsetY: 8, opacity: 0.08 },
        }),
        shape('rect', { id: `ext13-card-${no}-bar`, name: '季度强调条', x: 26, y: 26, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 } }),
        t({ id: `ext13-card-${no}-q`, name: '季度标签', x: 26, y: 44, width: 120, height: 44, text: item.q, style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: INK, valign: 'middle' } }),
        t({ id: `ext13-card-${no}-note`, name: '环比标签', x: 150, y: 50, width: 320, height: 32, text: item.note, style: { fontSize: 19, fontWeight: 700, color: item.textColor, valign: 'middle' } }),
        t({ id: `ext13-card-${no}-rev`, name: '季度营收', x: 24, y: 94, width: 440, height: 64, text: item.rev, style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 700, color: INK, valign: 'middle' } }),
        t({ id: `ext13-card-${no}-event`, name: '季度事件', x: 26, y: 164, width: 450, height: 50, text: item.event, style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle', wrap: true } }),
      ],
      { id: `ext13-card-${no}-content`, name: `${item.q} 解锁内容（初始隐藏）`, x: 0, y: 0, width: 500, height: 230, visible: false },
    );
    const lock = btn({
      id: `ext13-lock-${no}`,
      name: `翻开 ${item.q} 按钮`,
      x: 0,
      y: 0,
      width: 500,
      height: 230,
      label: `${item.q} · 点击解锁营收`,
      icon: 'lock',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: { background: '#173E39', hoverBackground: '#22554E', textColor: IVORY, fontSize: 28, fontWeight: 700, radius: 24, borderColor: '#2B5750', borderWidth: 2, paddingX: 28 },
    });
    const card = group([content, lock], { id: `ext13-card-${no}`, name: `季度拼图 ${item.q}`, x: item.x, y: item.y, width: 500, height: 230 });
    animate(lock, 'zoomIn', { startMode: 'delay', delay: 260 + index * 90, duration: 480 });
    interact(lock, 'click', [
      act.audio('annual-audio-chime', false),
      act.hide(lock.id, 'zoom'),
      act.show(content.id, 'pop'),
      act.show(`ext13-dot-${no}`, 'pop'),
      act.addVar('ar_puzzle_done', '1'),
      act.branch(
        when('ar_puzzle_done', 'gte', '4'),
        [act.show('ext13-success', 'pop'), act.show('ext13-sparkles', 'none'), act.audio('annual-audio-sparkle', false)],
        [],
      ),
    ]);
    interact(lock, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
    add(p, card);
  });

  const dots = quarters.map((item, index) =>
    shape('ellipse', {
      id: `ext13-dot-${index + 1}`,
      name: `${item.q} 进度点（初始隐藏）`,
      x: 28 + index * 60,
      y: 76,
      width: 44,
      height: 44,
      visible: false,
      fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 },
      stroke: { color: '#FFFFFF', width: 3, opacity: 1 },
    }),
  );

  const resetBtn = btn({
    id: 'ext13-reset',
    name: '重新开始拼图按钮',
    x: 28,
    y: 410,
    width: 250,
    height: 54,
    label: '重新开始拼图',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: PINE, hoverBackground: '#1A4A44', textColor: IVORY, fontSize: 20, fontWeight: 700, radius: 27, borderColor: PINE, borderWidth: 0, paddingX: 16 },
  });
  interact(resetBtn, 'click', [act.audio('annual-audio-chime', false), act.setVar('ar_puzzle_done', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(resetBtn);

  const panelHot = hotspot({
    id: 'ext13-hot',
    name: '拼图玩法热点',
    x: 474,
    y: 18,
    width: 52,
    height: 52,
    label: '玩法',
    tip: '四张季度卡分别对应 0.78、0.91、1.02、1.13 亿元，全部翻开即可集齐四季拼图并触发星光。',
    color: MARIGOLD,
    labelColor: MUTED_ON_LIGHT,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 280,
  });
  interact(panelHot, 'click', [act.audio('annual-audio-chime', false)]);

  const panel = group(
    [
      shape('roundRect', {
        id: 'ext13-panel-bg',
        name: '拼图进度面板底板',
        x: 0,
        y: 0,
        width: 560,
        height: 524,
        radius: 26,
        fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
        stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: PINE, blur: 26, offsetX: 0, offsetY: 10, opacity: 0.08 },
      }),
      t({ id: 'ext13-panel-title', name: '进度面板标题', x: 28, y: 20, width: 300, height: 38, text: '拼图进度', style: { fontSize: 25, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext13-panel-hint', name: '进度面板提示', x: 260, y: 24, width: 200, height: 28, text: '点击左侧拼图卡解锁', style: { fontSize: 16, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' } }),
      ...dots,
      t({ id: 'ext13-panel-status', name: '解锁动态文本', x: 28, y: 136, width: 500, height: 50, text: '已解锁 {{ar_puzzle_done}} / 4 个季度', style: { fontSize: 30, fontWeight: 700, color: PINE, valign: 'middle' } }),
      t({ id: 'ext13-insight-title', name: '洞察标题', x: 28, y: 210, width: 400, height: 32, text: '四季增长洞察', style: { fontSize: 22, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({
        id: 'ext13-insight-body',
        name: '四季增长洞察正文',
        x: 28,
        y: 250,
        width: 504,
        height: 120,
        text: '0.78 → 1.13 亿元，三个季度环比分别 +16.7% / +12.1% / +10.8%；增速趋稳，说明增长正从新品驱动转向结构驱动。',
        style: { fontSize: 19, color: MUTED_ON_LIGHT, lineHeight: 1.55, wrap: true, valign: 'top' },
      }),
      resetBtn,
      panelHot,
    ],
    { id: 'ext13-panel', name: '季度拼图进度面板', x: 1240, y: 228, width: 560, height: 524 },
  );
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 540 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 400 });
  animate(panelHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });
  add(p, panel);

  const successBanner = group(
    [
      shape('roundRect', {
        id: 'ext13-success-bg',
        name: '拼图完成横幅底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 100,
        radius: 24,
        fill: { type: 'linear', color: PINE, color2: '#1A4A44', angle: 120, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
      }),
      icon({ id: 'ext13-success-icon', name: '完成图标', x: 26, y: 24, width: 52, height: 52, icon: 'star', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext13-success-title', name: '完成标题', x: 94, y: 18, width: 1200, height: 40, text: '四季拼图完成！0.78 → 1.13 亿元，逐季走高。', style: { fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext13-success-desc', name: '完成说明', x: 94, y: 58, width: 1400, height: 30, text: '四个季度全部解锁：Q1 0.78、Q2 0.91、Q3 1.02、Q4 1.13 亿元，全年 3.84 亿元。', style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' } }),
    ],
    { id: 'ext13-success', name: '四季拼图完成横幅（初始隐藏）', x: 120, y: 772, width: 1680, height: 100, visible: false },
  );
  add(p, successBanner);

  const sparkles = effect({
    id: 'ext13-sparkles',
    name: '拼图完成星光特效',
    x: 120,
    y: 224,
    width: 1680,
    height: 640,
    kind: 'sparkles',
    colors: [MARIGOLD, MINT, CORAL, IVORY],
    count: 46,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  add(p, sparkles);

  const { footer, pageNo, prev, next } = extNav({
    num: '13',
    title: '季度拼图',
    dark: false,
    prevLabel: '上一页：数据地鼠',
    prevTarget: 'ext12',
    nextLabel: '下一节：限时速算',
    nextTarget: 'ext14',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });
  add(p, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_puzzle_done', '0'),
    act.hide('ext13-success', 'none'),
    act.hide('ext13-sparkles', 'none'),
    act.hide('ext13-dot-1', 'none'),
    act.hide('ext13-dot-2', 'none'),
    act.hide('ext13-dot-3', 'none'),
    act.hide('ext13-dot-4', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('ar_puzzle_done', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '第 2 站是“季度拼图”。左侧四张带锁的卡片分别对应 2026 年的四个季度：点一下 Q1，翻开是 0.78 亿元，事件是企业版 3.0 上线；Q2 是 0.91 亿元，环比 +16.7%，行业模板包发布并进入放量期；Q3 是 1.02 亿元，环比 +12.1%，大客户战略升级、百万级客户达到 46 家；Q4 是 1.13 亿元，环比 +10.8%，全年目标超额达成，达成率 106%。每翻开一张，右侧进度点就会亮起一枚，四张全部翻开触发星光和完成横幅。请大家边翻边记：0.78 → 0.91 → 1.02 → 1.13，全年 3.84 亿元。',
    goal: '用翻牌拼图玩法，让听众记住四个季度的营收数字、环比增速与关键事件，理解全年逐季走高的增长节奏。',
    points: [
      'Q1 0.78 亿元（基期，企业版 3.0 上线）→ Q2 0.91 亿元（+16.7%，模板包放量）→ Q3 1.02 亿元（+12.1%，46 家百万级客户）→ Q4 1.13 亿元（+10.8%，达成率 106%）。',
      '每翻开一张：解锁内容卡片、点亮进度点、变量 ar_puzzle_done 加 1，顶部“已解锁 x / 4”实时更新。',
      '全部翻开时 branch 判定达标，弹出完成横幅、触发星光特效并播放揭晓提示音。',
      '点「重新开始拼图」或按 R 可将四张卡全部锁回并清零进度。',
    ],
    question: '四个季度里，环比增速最高的是哪一季？增速变化的趋势说明了什么？',
    answer: 'Q2 环比 +16.7% 最高；此后 +12.1%、+10.8% 逐季趋稳，说明增长从新品驱动逐步转向结构驱动，更需要靠续约与第二曲线保持增长。',
    operation:
      '依次点击左侧四张带锁卡片（Q1–Q4）解锁内容；观察顶部“已解锁 x / 4”与右侧四个进度点亮起；全部解锁后出现完成横幅与星光；点击「重新开始拼图」或按 R 重置本页；点击右上角「玩法」热点或双击卡片可听提示音；按 F 全屏；点「上一页」回到数据地鼠，点「下一节」进入限时速算。',
    transition: '四季拼图拼好了，接下来进入第 3 站「限时快问」——60 秒，把增速率和关键数字算清楚。',
  });
  return p;
}

// ---------- 第 14 页 · 限时增速快问快答 ----------
function speedQuizPage(): Page {
  const p = page('ext14', '限时增速快问', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext14-kicker', 'GAME 03 / SPEED QUIZ', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext14-title', '限时快问：60 秒算清增速', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext14-lead', '60 秒内完成左侧增速选择题与右侧目标填空，再点「锁定答案」校验本关成绩。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const timerLabel = t({
    id: 'ext14-timer-label',
    name: '计时器标签',
    x: 1310,
    y: 62,
    width: 190,
    height: 30,
    text: '60 秒增速抢答',
    style: { fontSize: 18, fontWeight: 600, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 180, duration: 360 });
  const clock = timer({
    id: 'ext14-timer',
    name: '60 秒倒计时',
    x: 1520,
    y: 62,
    width: 280,
    height: 124,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: IVORY, bg: '#12332F', borderColor: PINE_LINE, accent: MARIGOLD, fontSize: 36, radius: 20 },
  });
  animate(clock, 'zoomIn', { startMode: 'delay', delay: 220, duration: 460 });

  const growthQuiz = quiz({
    id: 'ext14-quiz',
    name: '增速计算选择题',
    x: 120,
    y: 224,
    width: 840,
    height: 448,
    prefix: '限时快问 · 选择题',
    question: '2026 年营收 3.84 亿元，同比增长 22.6%。2025 年营收约为多少？',
    options: [
      { id: 'ext14-opt-1', text: '3.13 亿元', correct: true },
      { id: 'ext14-opt-2', text: '3.42 亿元', correct: false },
      { id: 'ext14-opt-3', text: '3.62 亿元', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_quiz14',
    explanation: '3.84 ÷（1 + 22.6%）≈ 3.13 亿元；也可以用“增量 0.71 亿元”验算：3.84 − 0.71 = 3.13 亿元。选项 3.62 亿元是年度目标，别混淆。',
    correctText: '算对了！2025 年营收约 3.13 亿元。',
    wrongText: '再算一次：用 3.84 除以（1 + 22.6%）。',
    style: {
      questionColor: IVORY,
      textColor: '#E1ECFA',
      cardBg: PINE_CARD,
      cardBorder: PINE_LINE,
      optionBg: '#12332F',
      optionHoverBg: '#1A443E',
      accent: MARIGOLD,
      correctColor: '#34D399',
      wrongColor: '#F87171',
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
  });
  animate(growthQuiz, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 540 });
  interact(growthQuiz, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const targetBlank = fillBlank({
    id: 'ext14-fill',
    name: '2026 关键数字填空',
    x: 1000,
    y: 224,
    width: 800,
    height: 448,
    prefix: '限时快问 · 目标填空',
    question: '补全 2026 年三组关键数字：',
    blanks: [
      { id: 'ext14-blank-1', label: '全年营收（亿元）', placeholder: '如 3.84', answers: ['3.84', '3.84 亿', '3.84亿元'], width: 130 },
      { id: 'ext14-blank-2', label: '营收同比增速（%）', placeholder: '如 22.6', answers: ['22.6', '22.6%', '22.6％'], width: 130 },
      { id: 'ext14-blank-3', label: '年度目标达成率（%）', placeholder: '如 106', answers: ['106', '106%', '106％'], width: 130 },
    ],
    explanation: '2026 年营收 3.84 亿元，同比 +22.6%，年度目标 3.62 亿元，实际达成率 106%。',
    correctText: '三组关键数字全对！',
    wrongText: '还有空没填对，回到第 2 页的数字再核对一次。',
    variableName: 'ar_fill14',
    style: {
      questionColor: IVORY,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      inputBg: '#F2F6F3',
      inputBorder: '#C9D6D1',
      focusColor: PINE,
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
  });
  animate(targetBlank, 'slideInRight', { startMode: 'delay', delay: 320, duration: 540 });
  interact(targetBlank, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const verifyBtn = btn({
    id: 'ext14-verify',
    name: '锁定答案校验按钮',
    x: 580,
    y: 178,
    width: 230,
    height: 50,
    label: '锁定答案',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 25, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  interact(verifyBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.branch(
      when('ar_quiz14', 'eq', 'correct'),
      [
        act.branch(
          when('ar_fill14', 'eq', 'correct'),
          [act.show('ext14-sparkles', 'none'), act.audio('annual-audio-sparkle', false)],
          [],
        ),
      ],
      [],
    ),
  ]);
  interact(verifyBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(verifyBtn);

  const formulaHot = hotspot({
    id: 'ext14-hot',
    name: '速算技巧热点',
    x: 760,
    y: 14,
    width: 52,
    height: 52,
    label: '速算技巧',
    tip: '同比增速 =（本期 − 同期）÷ 同期；目标达成率 = 实际 ÷ 目标；环比增速 =（本季 − 上季）÷ 上季。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(formulaHot, 'click', [act.audio('annual-audio-chime', false)]);

  const formulaIcon = icon({ id: 'ext14-formula-icon', name: '公式图标', x: 28, y: 18, width: 40, height: 40, icon: 'chartLine', color: MARIGOLD, strokeWidth: 2 });
  animate(formulaIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const formulaCard = group(
    [
      shape('roundRect', {
        id: 'ext14-formula-bg',
        name: '公式卡底板',
        x: 0,
        y: 0,
        width: 840,
        height: 246,
        radius: 24,
        fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 },
        stroke: { color: PINE_LINE, width: 1.5, opacity: 1 },
      }),
      formulaIcon,
      t({ id: 'ext14-formula-title', name: '公式卡标题', x: 80, y: 18, width: 360, height: 40, text: '增速公式三步走', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext14-formula-line-1', name: '公式一', x: 28, y: 68, width: 784, height: 34, text: '① 同比增速 =（本期 − 同期）÷ 同期 =（3.84 − 3.13）÷ 3.13 ≈ 22.6%', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext14-formula-line-2', name: '公式二', x: 28, y: 106, width: 784, height: 34, text: '② 目标达成率 = 实际 ÷ 目标 = 3.84 ÷ 3.62 ≈ 106%', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext14-formula-line-3', name: '公式三', x: 28, y: 144, width: 784, height: 34, text: '③ 环比增速 =（本季 − 上季）÷ 上季 =（0.91 − 0.78）÷ 0.78 ≈ 16.7%', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({
        id: 'ext14-eval',
        name: '即时评价动态文本',
        x: 28,
        y: 186,
        width: 530,
        height: 40,
        text: "{{if(ar_quiz14 == 'correct' && ar_fill14 == 'correct', '双题全对！增速、目标与达成率全部拿下。', if(ar_quiz14 == 'wrong' || ar_fill14 == 'wrong', '还有题目没答对，回到公式再检查一次。', '完成上方两题后，这里会显示即时评价。'))}}",
        style: { fontSize: 18, fontWeight: 600, color: MINT, valign: 'middle', wrap: true },
      }),
      verifyBtn,
      formulaHot,
    ],
    { id: 'ext14-formula', name: '增速公式卡', x: 120, y: 684, width: 840, height: 246 },
  );
  animate(formulaCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 520 });
  animate(verifyBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 380 });
  animate(formulaHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 380 });

  const strategyFlip = flip({
    id: 'ext14-flip',
    name: '60 秒策略翻转卡',
    x: 1000,
    y: 684,
    width: 800,
    height: 246,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面看考场策略',
    front: {
      title: '60 秒怎么分配？',
      body: '先把会做的做完：选择题约 15 秒、填空约 20 秒、留 25 秒复算。点击翻面看时间分配与验算方法。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '先拿分，再检查',
      body: '① 选择题用估算：3.84 ÷ 1.226 ≈ 3.13；\n② 填空先填 106%，再回填 22.6%，最后用 3.84 − 0.71 = 3.13 验算。',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  animate(strategyFlip, 'slideInRight', { startMode: 'delay', delay: 460, duration: 520 });
  interact(strategyFlip, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const sparkles = effect({
    id: 'ext14-sparkles',
    name: '双题全对星光特效',
    x: 120,
    y: 210,
    width: 1680,
    height: 700,
    kind: 'sparkles',
    colors: [MARIGOLD, MINT, CORAL, IVORY],
    count: 46,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '14',
    title: '限时增速快问',
    dark: true,
    prevLabel: '上一页：季度拼图',
    prevTarget: 'ext13',
    nextLabel: '下一节：口径配对',
    nextTarget: 'ext15',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 580, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 580, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 580, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 640, duration: 400 });

  add(p, kicker, title, lead, timerLabel, clock, growthQuiz, targetBlank, formulaCard, strategyFlip, sparkles, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_quiz14', ''),
    act.setVar('ar_fill14', ''),
    act.hide('ext14-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('ar_quiz14', ''), act.setVar('ar_fill14', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '第 3 站是“限时快问”。先点右上角计时器开始 60 秒倒计时。左边选择题：2026 年营收 3.84 亿元，同比增长 22.6%，2025 年营收约是多少？正确算法是 3.84 ÷ 1.226 ≈ 3.13 亿元，也可以拿增量 0.71 亿元来验算：3.84 − 0.71 = 3.13。注意 3.62 亿元是年度目标，不要混淆。右边填空题补三组数字：全年营收 3.84 亿元、同比增速 22.6%、目标达成率 106%。做完后点「锁定答案」，两题全对会点亮星光。下方公式卡列出同比、达成率与环比三条公式，翻面卡片还给出 60 秒时间分配建议。',
    goal: '在限时情境下完成增速选择题与目标填空，会用“本期 ÷（1 + 增速）”反推基期，并准确记住 3.84 / 22.6% / 106%。',
    points: [
      '选择题答案 A（3.13 亿元）：3.84 ÷ 1.226 ≈ 3.13；3.62 亿元是年度目标，不是 2025 年营收。',
      '填空答案：3.84 亿元、22.6%、106%；也可用“3.84 − 0.71 = 3.13”交叉验算。',
      '公式：同比 =（本期 − 同期）÷ 同期；达成率 = 实际 ÷ 目标；环比 =（本季 − 上季）÷ 上季。',
      '点「锁定答案」：选择题与填空题都答对时触发星光并播放提示音；60 秒到计时器显示“时间到！”。',
    ],
    question: '如果不记得 2025 年营收，只知道 3.84 亿元和 22.6%，怎么快速算出来？',
    answer: '用 3.84 ÷（1 + 22.6%）≈ 3.84 ÷ 1.226 ≈ 3.13 亿元；估算时 3.84 ÷ 1.2 ≈ 3.2，可快速排除 3.42 与 3.62。',
    operation:
      '点击右上角计时器的开始按钮启动 60 秒倒计时；在左侧选择题中点选选项即时判题；右侧填空输入三个数字后点「检查答案」；点击「锁定答案」校验双题并触发星光；点击「60 秒策略翻转卡」查看时间分配（双击播提示音）；点击「速算技巧」热点查看公式；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '算完增速，下一站第 15 页「口径记忆配对」，把指标和它们对应的公式连起来。',
  });
  return p;
}

// ---------- 第 15 页 · 口径记忆配对 ----------
function matchMemoryPage(): Page {
  const p = page('ext15', '口径记忆配对', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext15-kicker', 'GAME 04 / MATCH & MEMORY', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext15-title', '口径配对：把指标和公式连起来', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext15-lead', '先完成左侧连线配对，再翻两张记忆卡，把四个指标的口径记牢。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext15-status', '配对状态：{{ar_match15|待完成}}', false, 124, 560);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const panelHot = hotspot({
    id: 'ext15-hot',
    name: '配对规则热点',
    x: 1700,
    y: 64,
    width: 56,
    height: 56,
    label: '配对规则',
    tip: '先点左侧指标，再点右侧公式即可配对；全部配对正确后点「检查答案」。连线支持点击模式，双击面板可播放提示音。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(panelHot, 'zoomIn', { startMode: 'delay', delay: 220, duration: 400 });
  interact(panelHot, 'click', [act.audio('annual-audio-chime', false)]);

  const metricMatch = matching({
    id: 'ext15-match',
    name: '指标与公式连线配对',
    x: 120,
    y: 224,
    width: 1000,
    height: 510,
    prompt: '连线配对：把指标与它的计算公式对应起来',
    leftTitle: '指标',
    rightTitle: '计算公式',
    pairs: [
      { id: 'ext15-pair-1', left: '营收同比增速', right: '（本期 − 同期）÷ 同期' },
      { id: 'ext15-pair-2', left: '目标达成率', right: '实际营收 ÷ 年度目标' },
      { id: 'ext15-pair-3', left: '客户留存率', right: '期末活跃 ÷ 期初客户' },
      { id: 'ext15-pair-4', left: '净推荐值 NPS', right: '推荐者占比 − 贬损者占比' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ar_match15',
    explanation: '营收同比增速 =（本期 − 同期）÷ 同期；目标达成率 = 实际 ÷ 目标；客户留存率 = 期末活跃 ÷ 期初客户；NPS = 推荐者占比 − 贬损者占比。',
    correctText: '指标配对全对！四个指标口径已经对齐。',
    wrongText: '还有配对不正确，回到“差、比、人、心”四个关键词再检查一次。',
    style: {
      promptColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      activeColor: '#E7EFEA',
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: PINE,
      fontSize: 19,
      radius: 16,
    },
  });
  animate(metricMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 560 });
  interact(metricMatch, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const memoryFlips = [
    {
      id: 'ext15-flip-1',
      y: 224,
      frontTitle: '记忆口诀：增速看“差”，达成看“比”',
      frontBody: '两个最容易混的指标：同比增速和达成率，分别该用“差”还是“比”？点击翻面。',
      backTitle: '差与比，别用反',
      backBody: '同比增速 =（本期 − 同期）÷ 同期，分子是差值；目标达成率 = 实际 ÷ 目标，分子是实际值。',
      accent: MARIGOLD,
      backBg: MARIGOLD,
      delay: 320,
    },
    {
      id: 'ext15-flip-2',
      y: 488,
      frontTitle: '留存与 NPS：一个看“人”，一个看“心”',
      frontBody: '留存率 94.2% 和 NPS 71 分分别怎么算？点击翻面看口径边界。',
      backTitle: '留存看人，NPS 看心',
      backBody: '留存率 = 期末活跃 ÷ 期初客户（含续约与增购）；NPS = 推荐者占比 − 贬损者占比，季度滚动调研。',
      accent: MINT,
      backBg: MINT,
      delay: 400,
    },
  ];
  const flipCards: FlipCardNode[] = memoryFlips.map((cfg) => {
    const card = flip({
      id: cfg.id,
      name: `记忆翻转卡：${cfg.frontTitle}`,
      x: 1160,
      y: cfg.y,
      width: 640,
      height: 244,
      radius: 24,
      titleSize: 25,
      bodySize: 18,
      hint: '点击翻面',
      front: { title: cfg.frontTitle, body: cfg.frontBody, background: PINE_CARD, color: IVORY, accent: cfg.accent },
      back: { title: cfg.backTitle, body: cfg.backBody, background: cfg.backBg, color: INK, accent: PINE },
    });
    animate(card, 'slideInRight', { startMode: 'delay', delay: cfg.delay, duration: 520 });
    interact(card, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    return card;
  });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'ext15-tip-bg',
        name: '易错点底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 172,
        radius: 22,
        fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
        stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: PINE, blur: 20, offsetX: 0, offsetY: 8, opacity: 0.06 },
      }),
      icon({ id: 'ext15-tip-icon', name: '提醒图标', x: 26, y: 22, width: 44, height: 44, icon: 'warning', color: CORAL, strokeWidth: 2 }),
      t({ id: 'ext15-tip-title', name: '易错点标题', x: 82, y: 22, width: 400, height: 42, text: '易错点提醒', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext15-tip-1', name: '易错点一', x: 30, y: 78, width: 940, height: 28, text: '① 对外披露营收用合并报表口径：不含税、剔除内部交易。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext15-tip-2', name: '易错点二', x: 30, y: 110, width: 940, height: 28, text: '② 留存率 = 期末活跃 ÷ 期初客户，含续约与增购。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext15-tip-3', name: '易错点三', x: 30, y: 142, width: 940, height: 28, text: '③ NPS 是“推荐者占比 − 贬损者占比”，不是满意度平均分。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
    ],
    { id: 'ext15-tip', name: '口径易错点提醒卡', x: 120, y: 758, width: 1000, height: 172 },
  );
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 500 });

  const soundBtn = btn({
    id: 'ext15-sound',
    name: '听口诀按钮',
    x: 436,
    y: 92,
    width: 176,
    height: 50,
    label: '听口诀',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 19, fontWeight: 700, radius: 25, borderColor: MARIGOLD, borderWidth: 0, paddingX: 14 },
  });
  interact(soundBtn, 'click', [act.audio('annual-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(soundBtn);

  const mnemonicStar = shape('star', { id: 'ext15-star', name: '口诀星芒', x: 560, y: 22, width: 44, height: 44, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(mnemonicStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const mnemonic = group(
    [
      shape('roundRect', {
        id: 'ext15-mnemonic-bg',
        name: '口诀卡底板',
        x: 0,
        y: 0,
        width: 640,
        height: 172,
        radius: 22,
        fill: { type: 'linear', color: PINE, color2: '#1A4A44', angle: 130, opacity: 1 },
        stroke: { color: MARIGOLD, width: 2, opacity: 1 },
      }),
      t({ id: 'ext15-mnemonic-title', name: '口诀标题', x: 28, y: 16, width: 300, height: 34, text: '记忆口诀', style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, valign: 'middle' } }),
      t({ id: 'ext15-mnemonic-line-1', name: '口诀一', x: 28, y: 58, width: 390, height: 38, text: '增速看差，达成看比；', style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext15-mnemonic-line-2', name: '口诀二', x: 28, y: 100, width: 390, height: 38, text: '留存看人，NPS 看心。', style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      soundBtn,
      mnemonicStar,
    ],
    { id: 'ext15-mnemonic', name: '口径记忆口诀卡', x: 1160, y: 758, width: 640, height: 172 },
  );
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 520, duration: 500 });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });

  const { footer, pageNo, prev, next } = extNav({
    num: '15',
    title: '口径记忆配对',
    dark: false,
    prevLabel: '上一页：限时速算',
    prevTarget: 'ext14',
    nextLabel: '下一节：客户旅程',
    nextTarget: 'ext16',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  add(p, kicker, title, lead, status, panelHot, metricMatch, ...flipCards, tipCard, mnemonic, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_match15', '')]);
  interact(p, 'keyDown', [act.setVar('ar_match15', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把四个核心指标和它们的公式连起来。左侧连线配对：营收同比增速对应（本期 − 同期）÷ 同期；目标达成率对应实际营收 ÷ 年度目标；客户留存率对应期末活跃 ÷ 期初客户；净推荐值 NPS 对应推荐者占比 − 贬损者占比。配完点「检查答案」。右侧两张记忆卡：第一张讲“差与比别用反”，第二张讲“留存看人、NPS 看心”。下方口诀再念一遍：增速看差，达成看比；留存看人，NPS 看心。点「听口诀」可以播放提示音。',
    goal: '通过连线配对与翻卡记忆，把四个核心指标的公式与口径边界一一对应，避免汇报时把“同比 / 环比 / 达成率 / 留存率”说混。',
    points: [
      '营收同比增速 ↔（本期 − 同期）÷ 同期；目标达成率 ↔ 实际营收 ÷ 年度目标。',
      '客户留存率 ↔ 期末活跃 ÷ 期初客户（含续约与增购）；NPS ↔ 推荐者占比 − 贬损者占比。',
      '易错点：营收对外披露为合并口径、不含税、剔除内部交易；NPS 不是满意度平均分。',
      '口诀：增速看差，达成看比；留存看人，NPS 看心。',
    ],
    question: '“留存率 94.2%”和“NPS 71 分”哪个是比率、哪个是差值？分别怎么算？',
    answer: '留存率是比率：期末活跃 ÷ 期初客户；NPS 是差值：推荐者占比 − 贬损者占比，以分数表示，本题为 71 分。',
    operation:
      '在左侧配对面板依次点击指标与公式完成四组配对，再点「检查答案」查看对错；双击配对面板或翻卡播放提示音；点击右侧两张记忆卡翻面查看口径边界；点击「听口诀」播放提示音并观看按压反馈；点击右上角「配对规则」热点查看玩法；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '口径都对齐了，接下来第 16 页我们换一个视角——沿着客户旅程，看看 2,860 家客户是怎么来的。',
  });
  return p;
}

// ---------- 第 16 页 · 客户旅程地图 ----------
function customerJourneyPage(): Page {
  const p = page('ext16', '客户旅程', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext16-kicker', 'INSIGHT / CUSTOMER JOURNEY', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext16-title', '客户旅程：2,860 家客户的来路', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext16-lead', '从线索到续约的五个站点，看看 2026 年客户基本盘是怎么长出来的。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext16-status', '当前站点：第 {{ar_journey + 1}} / 5 站', true, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const journeyStepper = stepper({
    id: 'ext16-stepper',
    name: '客户旅程五站点步骤条',
    x: 120,
    y: 232,
    width: 1680,
    height: 220,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ar_journey',
    steps: [
      { id: 'ext16-step-1', title: '线索获取', desc: '行业活动与内容获客，季度线索 1.2 万条', icon: 'search' },
      { id: 'ext16-step-2', title: '试用验证', desc: '核心功能 14 天试用，试用率 30%', icon: 'flask' },
      { id: 'ext16-step-3', title: '签约成交', desc: '新签付费客户 2,860 家，同比 +31.4%', icon: 'file' },
      { id: 'ext16-step-4', title: '交付上线', desc: '平均交付周期 9 天，重点项目按期交付', icon: 'rocket' },
      { id: 'ext16-step-5', title: '续约增购', desc: '留存率 94.2%，46 家百万级客户续约率 98%', icon: 'refresh' },
    ],
    style: {
      accent: MARIGOLD,
      doneColor: '#34D399',
      lineColor: PINE_LINE,
      titleColor: IVORY,
      descColor: MUTED_ON_DARK,
      cardBg: '#12332F',
      borderColor: PINE_LINE,
      titleSize: 18,
      descSize: 13,
      radius: 16,
    },
  });
  animate(journeyStepper, 'riseIn', { startMode: 'delay', delay: 240, duration: 540 });
  interact(journeyStepper, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 左下：客户漏斗
  const funnelRows = [
    { label: '试用客户 3,600 家 · 占线索 30.0%', value: 30, color: MARIGOLD, color2: CORAL },
    { label: '付费客户 2,860 家 · 占线索 23.8%', value: 24, color: CORAL, color2: MARIGOLD },
    { label: '续约客户 2,694 家 · 占线索 22.5%', value: 23, color: MINT, color2: '#1D8F7E' },
  ];
  const funnelBars = funnelRows.map((row, index) =>
    progress({
      id: `ext16-funnel-bar-${index + 1}`,
      name: `客户漏斗进度 ${index + 1}`,
      x: 28,
      y: 94 + index * 66,
      width: 464,
      height: 18,
      value: row.value,
      orientation: 'horizontal',
      trackColor: '#244842',
      fillColor: row.color,
      fillColor2: row.color2,
      radius: 9,
      showLabel: false,
      labelColor: IVORY,
      fontSize: 16,
      labelPosition: 'right',
    }),
  );
  const funnelCard = group(
    [
      shape('roundRect', { id: 'ext16-funnel-bg', name: '漏斗卡底板', x: 0, y: 0, width: 520, height: 300, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
      icon({ id: 'ext16-funnel-icon', name: '漏斗图标', x: 24, y: 18, width: 40, height: 40, icon: 'chartBar', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext16-funnel-title', name: '漏斗标题', x: 76, y: 18, width: 360, height: 40, text: '2026 客户漏斗（示例）', style: { fontSize: 22, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      ...funnelRows.flatMap((row, index) => [
        t({ id: `ext16-funnel-label-${index + 1}`, name: '漏斗行标签', x: 28, y: 62 + index * 66, width: 464, height: 28, text: row.label, style: { fontSize: 17, color: '#DCEAE6', valign: 'middle' } }),
        funnelBars[index],
      ]),
      t({ id: 'ext16-funnel-note', name: '漏斗脚注', x: 28, y: 264, width: 464, height: 26, text: '续约数 = 2,860 × 94.2% ≈ 2,694 家（示例数据）。', style: { fontSize: 15, color: FAINT_ON_DARK, valign: 'middle' } }),
    ],
    { id: 'ext16-funnel', name: '客户漏斗卡', x: 120, y: 480, width: 520, height: 300 },
  );
  animate(funnelCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 540 });
  funnelBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 520 + index * 110, duration: 900 });
  });

  const retentionFlip = flip({
    id: 'ext16-flip',
    name: '留存生命线翻转卡',
    x: 660,
    y: 480,
    width: 540,
    height: 300,
    radius: 24,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看留存的价值',
    front: {
      title: '为什么 94.2% 的留存率是生命线？',
      body: '续约 1 个老客的成本，大约只有新签的 1/5。点击翻面，看留存率每提升 1 个百分点值多少。',
      background: PINE_CARD,
      color: IVORY,
      accent: MINT,
    },
    back: {
      title: '留存率每 +1 个百分点',
      body: '约等于多留住 29 家同规模客户；按 13.4 万元客单价估算，约多出 390 万元续约收入。这就是“确定性”的价格。',
      background: MINT,
      color: INK,
      accent: PINE,
    },
  });
  animate(retentionFlip, 'riseIn', { startMode: 'delay', delay: 360, duration: 520 });
  interact(retentionFlip, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  // 右下：客户成功三件事
  const csHot = hotspot({
    id: 'ext16-hot',
    name: '健康分热点',
    x: 504,
    y: 18,
    width: 52,
    height: 52,
    label: '健康分',
    tip: '健康分 = 用量活跃度 40% + 工单响应 30% + 满意度 30%；低于 60 分触发客户成功介入。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(csHot, 'click', [act.audio('annual-audio-chime', false)]);
  const csStar = shape('star', { id: 'ext16-star', name: '客户成功星芒', x: 430, y: 220, width: 44, height: 44, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MINT, color2: MINT, angle: 0, opacity: 1 } });
  animate(csStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const csCard = group(
    [
      shape('roundRect', { id: 'ext16-cs-bg', name: '客户成功卡底板', x: 0, y: 0, width: 580, height: 300, radius: 24, fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 }, stroke: { color: MARIGOLD, width: 2, opacity: 1 } }),
      icon({ id: 'ext16-cs-icon', name: '客户成功图标', x: 24, y: 18, width: 44, height: 44, icon: 'thumbsUp', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext16-cs-title', name: '客户成功标题', x: 80, y: 18, width: 320, height: 44, text: '客户成功三件事', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext16-cs-1', name: '客户成功第一件事', x: 24, y: 82, width: 532, height: 54, text: '01 续约前置 90 天：提前对齐预算与决策链', padding: 12, radius: 14, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 18, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext16-cs-2', name: '客户成功第二件事', x: 24, y: 148, width: 532, height: 54, text: '02 季度高层拜访：46 家百万级客户全覆盖', padding: 12, radius: 14, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 18, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext16-cs-3', name: '客户成功第三件事', x: 24, y: 214, width: 532, height: 54, text: '03 健康分预警：用量、工单与满意度三色预警', padding: 12, radius: 14, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 18, color: '#DCEAE6', valign: 'middle' } }),
      csHot,
      csStar,
    ],
    { id: 'ext16-cs', name: '客户成功三件事卡', x: 1220, y: 480, width: 580, height: 300 },
  );
  animate(csCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 540 });

  const stepNote = t({
    id: 'ext16-note',
    name: '步骤条操作提示',
    x: 122,
    y: 800,
    width: 1100,
    height: 34,
    text: '点击顶部五个站点可切换高亮步骤，右上角动态文本会同步显示当前站点序号。',
    style: { fontSize: 18, color: FAINT_ON_DARK, valign: 'middle' },
  });
  animate(stepNote, 'fadeIn', { startMode: 'delay', delay: 480, duration: 360 });
  const tipText = t({
    id: 'ext16-tip',
    name: '客户成功口诀（初始隐藏）',
    x: 122,
    y: 842,
    width: 1300,
    height: 76,
    visible: false,
    text: '客户成功口诀：续约前置 90 天 → 季度高层拜访 → 健康分预警 → 续约与增购同步谈。',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: '#1A443E', color2: '#1A443E', angle: 0, opacity: 1 },
    style: { fontSize: 18, fontWeight: 600, color: IVORY, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const tipBtn = btn({
    id: 'ext16-tip-btn',
    name: '看口诀按钮',
    x: 1460,
    y: 850,
    width: 220,
    height: 54,
    label: '看口诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 21, fontWeight: 700, radius: 27, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 400 });
  interact(tipBtn, 'click', [act.audio('annual-audio-chime', false), act.toggle('ext16-tip', 'rise')]);
  interact(tipBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(tipBtn);

  const { footer, pageNo, prev, next } = extNav({
    num: '16',
    title: '客户旅程',
    dark: true,
    prevLabel: '上一页：口径配对',
    prevTarget: 'ext15',
    nextLabel: '下一站：决策推演',
    nextTarget: 'ext17',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  add(p, kicker, title, lead, status, journeyStepper, funnelCard, retentionFlip, csCard, stepNote, tipText, tipBtn, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_journey', '0'), act.hide('ext16-tip', 'none')]);
  interact(p, 'backgroundClick', [act.hide('ext16-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext16-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('ar_journey', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '前面看的是结果，这一页看客户是怎么来的。顶部五个站点：线索获取，季度线索 1.2 万条；试用验证，14 天试用转化率 30%，即 3,600 家试用；签约成交，付费客户 2,860 家、同比 +31.4%；交付上线，平均交付周期 9 天；续约增购，留存率 94.2%、46 家百万级客户续约率 98%。点任意站点会高亮该步骤，右上角显示当前是第几站。左下漏斗展示 30% → 23.8% → 22.5% 的转化；中间翻转卡算了一笔账：留存率每提升 1 个百分点，约多留住 29 家客户、按 13.4 万元客单价约多 390 万元续约收入；右下是三件客户成功动作和健康分热点。',
    goal: '用五站点客户旅程与客户漏斗，讲清 2,860 家付费客户从线索到续约的来路，理解留存率对营收确定性的价值。',
    points: [
      '五站点：线索获取 → 试用验证 → 签约成交 → 交付上线 → 续约增购；点击步骤条可切换并更新变量 ar_journey。',
      '漏斗数字：线索 1.2 万条 → 试用 3,600 家（30%）→ 付费 2,860 家（23.8%）→ 续约 2,694 家（22.5%）。',
      '留存率每 +1 个百分点 ≈ 多留住 29 家客户，按 13.4 万元客单价约多 390 万元续约收入。',
      '客户成功三件事：续约前置 90 天、季度高层拜访、健康分预警（用量 40% + 工单 30% + 满意度 30%）。',
    ],
    question: '为什么说“留存率每提升 1 个百分点”对营收很重要？',
    answer: '2,860 家客户的 1% 约 29 家，按 13.4 万元客单价估算约增加 390 万元续约收入，而且老客续约成本远低于新签成本。',
    operation:
      '点击顶部五个站点切换高亮并更新右上角“第 x / 5 站”；点击下方翻转卡查看留存账（双击播提示音）；点击右下角「健康分」热点查看计算方式；点击「看口诀」或按 H 切换客户成功口诀；点击空白处收起口诀；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一站。',
    transition: '客户旅程走完，接下来进入第 6 章「决策推演」——看数据怎么帮我们拍板。',
  });
  return p;
}

// ---------- 第 17 页 · 第 06 章章节页 决策推演 ----------
function decisionChapterPage(): Page {
  const p = page('ext17', '决策推演', { type: 'gradient', color: PINE_DEEP, color2: '#16403A', angle: 135 });

  const kicker = extKicker('ext17-kicker', 'CHAPTER 06 / 决策推演', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext17-title', '决策推演：用数据拍一次板', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext17-lead', '五站决策演练：投票定预算、找错校口径、排序排优先级、滑块算增长、情景做取舍。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const hot = hotspot({
    id: 'ext17-hot',
    name: '决策原则热点',
    x: 1690,
    y: 66,
    width: 56,
    height: 56,
    label: '决策原则',
    tip: '先看数据口径，再看投入优先级；所有结论都要能回到数字与客户，最后写成负责人和截止时间。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 200, duration: 400 });
  interact(hot, 'click', [act.audio('annual-audio-chime', false)]);

  const stops = [
    { no: '01', icon: 'thumbsUp', accent: MARIGOLD, title: '预算投票：让现场决定投向', desc: '三个方向各投一票，实时计票并给出经营会结论。', btnLabel: '去投票', target: 'ext18' },
    { no: '02', icon: 'search', accent: CORAL, title: '数据找错：揪出三处口径陷阱', desc: '五条报表结论里藏着三处错误，逐条揪出来。', btnLabel: '去找错', target: 'ext19' },
    { no: '03', icon: 'list', accent: MINT, title: '优先级排序：明年先做什么', desc: '五个年度动作按优先级拖拽排序，对照经营会建议。', btnLabel: '去排序', target: 'ext20' },
    { no: '04', icon: 'chartLine', accent: MARIGOLD, title: '增长拆解：营收 = 客户 × 客单价', desc: '拖动两个滑块，用公式把 3.84 亿元算出来。', btnLabel: '去拆解', target: 'ext21' },
    { no: '05', icon: 'message', accent: CORAL, title: '续约听证：客户要降价 10%', desc: '先做情景选择，再看谈判剧本与续约账本。', btnLabel: '去听证', target: 'ext22' },
  ];
  const stopCards: SceneNode[] = stops.map((stop, index) => {
    const goBtn = btn({
      id: `ext17-go-${index + 1}`,
      name: `进入第 ${index + 1} 站按钮`,
      x: 1236,
      y: 30,
      width: 176,
      height: 52,
      label: stop.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: { background: stop.accent, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 26, borderColor: stop.accent, borderWidth: 0, paddingX: 14 },
    });
    const row = group(
      [
        shape('roundRect', { id: `ext17-row-bg-${index + 1}`, name: '决策站底板', x: 0, y: 0, width: 1440, height: 112, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 140, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
        t({ id: `ext17-row-no-${index + 1}`, name: '站点编号', x: 26, y: 26, width: 90, height: 60, text: stop.no, style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 700, color: stop.accent, valign: 'middle' } }),
        icon({ id: `ext17-row-icon-${index + 1}`, name: '站点图标', x: 122, y: 30, width: 52, height: 52, icon: stop.icon, color: stop.accent, strokeWidth: 2 }),
        t({ id: `ext17-row-title-${index + 1}`, name: '站点标题', x: 194, y: 18, width: 980, height: 42, text: stop.title, style: { fontSize: 25, fontWeight: 700, color: IVORY, valign: 'middle' } }),
        t({ id: `ext17-row-desc-${index + 1}`, name: '站点说明', x: 194, y: 60, width: 980, height: 32, text: stop.desc, style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' } }),
        goBtn,
      ],
      { id: `ext17-row-${index + 1}`, name: `决策站 ${stop.no}`, x: 120, y: 232 + index * 130, width: 1440, height: 112 },
    );
    animate(row, 'riseIn', { startMode: 'delay', delay: 220 + index * 80, duration: 520 });
    interact(goBtn, 'click', [act.goto(stop.target)]);
    interact(goBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    addPressFeedback(goBtn);
    return row;
  });

  const sideStar = shape('star', { id: 'ext17-side-star', name: '决策星芒', x: 68, y: 430, width: 64, height: 64, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: INK, color2: INK, angle: 0, opacity: 0.85 } });
  animate(sideStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const sidePanel = group(
    [
      shape('roundRect', { id: 'ext17-side-bg', name: '决策三步底板', x: 0, y: 0, width: 200, height: 624, radius: 24, fill: { type: 'linear', color: MARIGOLD, color2: CORAL, angle: 150, opacity: 1 }, stroke: { color: '#FFE7B0', width: 2, opacity: 1 } }),
      icon({ id: 'ext17-side-icon', name: '决策图标', x: 68, y: 22, width: 64, height: 64, icon: 'target', color: INK, strokeWidth: 2 }),
      t({ id: 'ext17-side-1', name: '决策第一步', x: 20, y: 132, width: 160, height: 60, text: '先算清', style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: INK, align: 'center', valign: 'middle' } }),
      t({ id: 'ext17-side-2', name: '决策第二步', x: 20, y: 292, width: 160, height: 60, text: '再对比', style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: INK, align: 'center', valign: 'middle' } }),
      t({ id: 'ext17-side-3', name: '决策第三步', x: 20, y: 452, width: 160, height: 60, text: '后拍板', style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: INK, align: 'center', valign: 'middle' } }),
      sideStar,
    ],
    { id: 'ext17-side', name: '决策三步面板', x: 1600, y: 232, width: 200, height: 624 },
  );
  animate(sidePanel, 'slideInRight', { startMode: 'delay', delay: 420, duration: 540 });

  const { footer, pageNo, prev, next } = extNav({
    num: '17',
    title: '决策推演',
    dark: true,
    prevLabel: '上一页：客户旅程',
    prevTarget: 'ext16',
    nextLabel: '下一站：预算投票',
    nextTarget: 'ext18',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 400 });

  add(p, kicker, title, lead, hot, ...stopCards, sidePanel, footer, pageNo, prev, next);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入第 6 章“决策推演”。前面我们把数据看懂了，这一章练习用数据拍板。一共五站：第一站预算投票，三个方向你投哪一票，票数实时累计；第二站数据找错，五条报表结论里藏着三处口径陷阱；第三站优先级排序，把 2027 年的五个动作按优先级排一排；第四站增长拆解，拖动客户数和客单价两个滑块，把 3.84 亿元算出来；第五站续约听证，面对客户降价 10% 的要求，先做选择再看谈判剧本。每一行右侧都有「去投票 / 去找错 / 去排序 / 去拆解 / 去听证」按钮，可以直接进入对应页面。',
    goal: '交代第 6 章五站决策演练的内容与玩法，把“先算清、再对比、后拍板”的决策原则立起来。',
    points: [
      '五站顺序：预算投票（第 18 页）→ 数据找错（第 19 页）→ 优先级排序（第 20 页）→ 增长拆解（第 21 页）→ 续约听证（第 22 页）。',
      '决策原则：先算清数据口径，再对比方向与优先级，最后落成负责人、截止时间和验收标准。',
      '每一站都可以通过行内按钮直达，也可以用底部「下一站：预算投票」按顺序推进。',
    ],
    question: '在“先算清、再对比、后拍板”三步里，你认为经营会最容易跳过哪一步？',
    answer: '最容易跳过“再对比”：看到单个漂亮数字就下结论。应该把口径对齐后横向对比方向、风险与投入产出，再拍板。',
    operation:
      '点击五行右侧的「去投票 / 去找错 / 去排序 / 去拆解 / 去听证」按钮直达第 18–22 页；点击右上角「决策原则」热点查看提示；按 F 全屏；点击「上一页：客户旅程」回看第 16 页，点击「下一站：预算投票」进入第 18 页。',
    transition: '第一站从预算投票开始：2027 年新增预算有限，你会把票投给哪个方向？',
  });
  return p;
}

// ---------- 第 18 页 · 预算投票实时计票 ----------
function budgetVotePage(): Page {
  const p = page('ext18', '预算投票实时计票', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext18-kicker', 'GAME 05 / LIVE VOTE', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext18-title', '预算投票：把 2027 预算投出来', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext18-lead', '每人一票，三个方向任选其一；票数实时累计，点「公布计票结果」看经营会结论。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext18-status', '实时总票数 {{ar_b18_total}} 票', false, 124, 420);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const candidates = [
    { id: 'ext18-card-1', x: 120, accent: MARIGOLD, textColor: '#8A6200', icon: 'rocket', title: '增值服务与行业模板包', desc: '2026 同比 +48.6%，战略客户续约率 98%，确定性最高的第二曲线。', varName: 'ar_b18_a', dynId: 'ext18-count-a' },
    { id: 'ext18-card-2', x: 680, accent: CORAL, textColor: '#C24725', icon: 'users', title: '大客户续约与扩容', desc: '46 家百万级客户，续约率 98%，做深存量、扩大增购最稳。', varName: 'ar_b18_b', dynId: 'ext18-count-b' },
    { id: 'ext18-card-3', x: 1240, accent: MINT, textColor: '#1D8F7E', icon: 'globe', title: '海外市场拓展', desc: '2026 同比 +52.4%，但营收占比仅 6.8%，适合小步试点。', varName: 'ar_b18_c', dynId: 'ext18-count-c' },
  ];
  const candidateCards = candidates.map((cand, index) => {
    const voteBtn = btn({
      id: `${cand.id}-vote`,
      name: '投它一票按钮',
      x: 26,
      y: 302,
      width: 240,
      height: 52,
      label: '投它一票 +1',
      icon: 'thumbsUp',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: { background: cand.accent, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 26, borderColor: cand.accent, borderWidth: 0, paddingX: 14 },
    });
    const card = group(
      [
        shape('roundRect', { id: `${cand.id}-bg`, name: '候选方向底板', x: 0, y: 0, width: 520, height: 372, radius: 26, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 } }),
        shape('rect', { id: `${cand.id}-bar`, name: '候选强调条', x: 26, y: 24, width: 52, height: 6, radius: 3, fill: { type: 'solid', color: cand.accent, color2: cand.accent, angle: 0, opacity: 1 } }),
        icon({ id: `${cand.id}-icon`, name: '候选图标', x: 24, y: 44, width: 56, height: 56, icon: cand.icon, color: cand.textColor, strokeWidth: 2, background: { type: 'solid', color: cand.accent, color2: cand.accent, angle: 0, opacity: 0.18 }, radius: 16 }),
        t({ id: `${cand.id}-title`, name: '候选标题', x: 96, y: 42, width: 400, height: 44, text: cand.title, style: { fontSize: 26, fontWeight: 700, color: INK, valign: 'middle' } }),
        t({ id: `${cand.id}-desc`, name: '候选说明', x: 26, y: 116, width: 468, height: 80, text: cand.desc, style: { fontSize: 18, color: MUTED_ON_LIGHT, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        t({ id: `${cand.id}-label`, name: '票数标签', x: 26, y: 204, width: 200, height: 26, text: '当前票数', style: { fontSize: 16, fontWeight: 600, color: MUTED_ON_LIGHT, valign: 'middle' } }),
        t({ id: cand.dynId, name: '实时票数动态文本', x: 24, y: 228, width: 300, height: 70, text: `{{${cand.varName}}} 票`, style: { fontFamily: SERIF_FONT, fontSize: 62, fontWeight: 700, color: cand.textColor, valign: 'middle' } }),
        voteBtn,
        t({ id: `${cand.id}-hint`, name: '多次投票说明', x: 280, y: 314, width: 220, height: 28, text: '连点模拟多人投票', style: { fontSize: 14, color: FAINT_ON_LIGHT, align: 'right', valign: 'middle' } }),
      ],
      { id: cand.id, name: `候选方向：${cand.title}`, x: cand.x, y: 236, width: 520, height: 372 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 80, duration: 540 });
    const popClip = animate(card, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0 });
    interact(voteBtn, 'click', [
      act.audio('annual-audio-chime', false),
      act.addVar(cand.varName, '1'),
      act.addVar('ar_b18_total', '1'),
      act.play(card.id, popClip.id),
    ]);
    interact(voteBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
    addPressFeedback(voteBtn);
    return card;
  });

  const resultText = t({
    id: 'ext18-result',
    name: '计票结果动态文本（初始隐藏）',
    x: 28,
    y: 136,
    width: 840,
    height: 84,
    visible: false,
    text:
      "领先方向：{{if(ar_b18_a >= ar_b18_b && ar_b18_a >= ar_b18_c, '增值服务与行业模板包', if(ar_b18_b >= ar_b18_c, '大客户续约与扩容', '海外市场拓展'))}}；经营会建议：{{if(ar_b18_a >= ar_b18_b && ar_b18_a >= ar_b18_c, '优先加码增值服务（同比 +48.6%、毛利更稳、可复制）。', if(ar_b18_b >= ar_b18_c, '优先做深大客户（46 家百万级、续约率 98%）。', '小步试点海外（同比 +52.4%、基数 6.8%）。'))}}",
    style: { fontSize: 19, fontWeight: 600, color: PINE, lineHeight: 1.55, wrap: true, valign: 'top' },
  });
  const emptyTip = t({
    id: 'ext18-empty',
    name: '尚未投票提示（初始隐藏）',
    x: 28,
    y: 148,
    width: 840,
    height: 60,
    visible: false,
    text: '票箱还空着。先点上方任意方向的「投它一票 +1」，再点「公布计票结果」。',
    style: { fontSize: 19, fontWeight: 600, color: '#C24725', valign: 'middle', wrap: true },
  });

  const concludeBtn = btn({
    id: 'ext18-conclude',
    name: '公布计票结果按钮',
    x: 28,
    y: 226,
    width: 260,
    height: 54,
    label: '公布计票结果',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: PINE, hoverBackground: '#1A4A44', textColor: IVORY, fontSize: 20, fontWeight: 700, radius: 27, borderColor: PINE, borderWidth: 0, paddingX: 16 },
  });
  interact(concludeBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.wait(140),
    act.branch(
      when('ar_b18_total', 'eq', '0'),
      [act.hide('ext18-result', 'fade'), act.show('ext18-empty', 'pop')],
      [act.hide('ext18-empty', 'fade'), act.show('ext18-result', 'rise'), act.show('ext18-sparkles', 'none'), act.audio('annual-audio-sparkle', false)],
    ),
  ]);
  interact(concludeBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(concludeBtn);

  const resetBtn = btn({
    id: 'ext18-reset',
    name: '重置计票按钮',
    x: 306,
    y: 226,
    width: 220,
    height: 54,
    label: '重置计票',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#E7EFEA', textColor: PINE, fontSize: 20, fontWeight: 600, radius: 27, borderColor: PINE, borderWidth: 2, paddingX: 16 },
  });
  interact(resetBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.setVar('ar_b18_a', '0'),
    act.setVar('ar_b18_b', '0'),
    act.setVar('ar_b18_c', '0'),
    act.setVar('ar_b18_total', '0'),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const voteHot = hotspot({
    id: 'ext18-hot',
    name: '投票说明热点',
    x: 836,
    y: 16,
    width: 48,
    height: 48,
    label: '投票说明',
    tip: '票数只用于现场模拟：领先方向按票数多者判定，票数相同时按 A → B → C 顺序显示。',
    color: MARIGOLD,
    labelColor: MUTED_ON_LIGHT,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(voteHot, 'click', [act.audio('annual-audio-chime', false)]);

  const votePanel = group(
    [
      shape('roundRect', { id: 'ext18-panel-bg', name: '计票面板底板', x: 0, y: 0, width: 900, height: 290, radius: 26, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 } }),
      icon({ id: 'ext18-panel-icon', name: '计票图标', x: 24, y: 18, width: 44, height: 44, icon: 'chartPie', color: PINE, strokeWidth: 2 }),
      t({ id: 'ext18-panel-title', name: '计票面板标题', x: 80, y: 18, width: 500, height: 42, text: '计票规则与结论', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext18-panel-rule', name: '计票规则', x: 28, y: 72, width: 840, height: 56, text: '规则：每位同事 1 票，可多次点击按钮模拟多人投票；总票数实时累计，点「公布计票结果」生成经营会结论。', style: { fontSize: 17, color: MUTED_ON_LIGHT, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      resultText,
      emptyTip,
      concludeBtn,
      resetBtn,
      voteHot,
    ],
    { id: 'ext18-panel', name: '计票规则与结论面板', x: 120, y: 636, width: 900, height: 290 },
  );
  animate(votePanel, 'slideInLeft', { startMode: 'delay', delay: 320, duration: 540 });
  animate(concludeBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 380 });

  const refTable = table({
    id: 'ext18-table',
    name: '三方向 2026 参考表',
    x: 1040,
    y: 636,
    width: 760,
    height: 290,
    columns: ['方向', '2026 增速', '体量', '关键判断'],
    rows: [
      ['增值服务', '+48.6%', '营收占比 17.7%', '高毛利、可复制，第二曲线'],
      ['大客户', '续约 98%', '46 家百万级', '做深存量、扩容最稳'],
      ['海外', '+52.4%', '营收占比 6.8%', '增速领跑，基数较小'],
    ],
    columnWeights: [0.85, 1.0, 1.15, 1.9],
    style: {
      headerBg: PINE,
      headerColor: IVORY,
      rowBg: '#FFFFFF',
      altRowBg: '#EDF2EE',
      borderColor: BORDER_LIGHT,
      borderWidth: 1,
      textColor: INK,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 12,
      rowHeight: 58,
      headerHeight: 54,
      radius: 20,
      align: 'left',
    },
  });
  animate(refTable, 'riseIn', { startMode: 'delay', delay: 380, duration: 540 });

  const sparkles = effect({
    id: 'ext18-sparkles',
    name: '公布结果星光特效',
    x: 120,
    y: 220,
    width: 1680,
    height: 700,
    kind: 'sparkles',
    colors: [MARIGOLD, CORAL, MINT, IVORY],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '18',
    title: '预算投票',
    dark: false,
    prevLabel: '上一页：决策推演',
    prevTarget: 'ext17',
    nextLabel: '下一节：数据找错',
    nextTarget: 'ext19',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  add(p, kicker, title, lead, status, ...candidateCards, votePanel, refTable, sparkles, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_b18_a', '0'),
    act.setVar('ar_b18_b', '0'),
    act.setVar('ar_b18_c', '0'),
    act.setVar('ar_b18_total', '0'),
    act.hide('ext18-result', 'none'),
    act.hide('ext18-empty', 'none'),
    act.hide('ext18-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('ar_b18_a', '0'),
    act.setVar('ar_b18_b', '0'),
    act.setVar('ar_b18_c', '0'),
    act.setVar('ar_b18_total', '0'),
    act.resetPage(),
  ], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是现场投票：2027 年新增预算有限，三个方向只能选一个优先加码——增值服务与行业模板包、大客户续约与扩容、海外市场拓展。点三个方向的「投它一票 +1」，每次点击票数加 1、总票数同步累加，卡片会弹一下提示。右侧表格给出参考：增值服务 2026 同比 +48.6%、营收占比 17.7%、毛利更稳；大客户有 46 家百万级客户、续约率 98%；海外同比 +52.4% 但占比只有 6.8%。投票后点「公布计票结果」，系统会按票数给出领先方向和经营会建议；没人投票时会提醒先投票；点「重置计票」可清零重来。',
    goal: '用三方向实时计票演练“投票定方向”，理解经营会为何建议优先加码增值服务与行业模板包，并会用数据对比其他方向。',
    points: [
      '三个方向：增值服务与行业模板包、大客户续约与扩容、海外市场拓展。',
      '每次点击投票：对应计数 +1、总票数 +1、卡片弹跳反馈、票数动态文本实时刷新。',
      '点「公布计票结果」：branch 判断总票数为 0 时提示先投票，否则展示领先方向与经营会建议并触发星光。',
      '经营会建议：增值服务同比 +48.6%、毛利更稳；大客户 46 家百万级、续约率 98%；海外 +52.4% 但基数仅 6.8%。',
    ],
    question: '如果你是现场主持人，票数领先的是大客户方向，但经营会仍建议增值服务，你会怎么解释？',
    answer: '票数反映体感，决策要看数据：增值服务同比 +48.6%、毛利更稳、模式可复制；大客户是基本盘，本身已有高续约率，边际新增有限；海外基数小适合试点。',
    operation:
      '点击三个方向的「投它一票 +1」按钮模拟现场投票，观察票数动态文本与总票数变化；点击「公布计票结果」查看领先方向与经营会建议（总票数为 0 时只显示提醒）；点击「重置计票」或按 R 清零重来；点击右上角「投票说明」热点查看规则；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '票投完了，下一站第 19 页「数据找错」——五条报表结论里，藏着三处口径陷阱。',
  });
  return p;
}

// ---------- 第 19 页 · 数据找错三处口径陷阱 ----------
function dataErrorHuntPage(): Page {
  const p = page('ext19', '数据找错', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext19-kicker', 'GAME 06 / FACT CHECK', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext19-title', '数据找错：揪出三处口径陷阱', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext19-lead', '五条报表结论里只有两条口径正确。点击你认为有问题的条目，揪出全部 3 处错误。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext19-status', '已揪出 {{ar_find19}} / 3 处错误', true, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const star = shape('star', { id: 'ext19-star', name: '找错星芒', x: 1734, y: 176, width: 44, height: 44, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(star, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  add(p, kicker, title, lead, status, star);

  const claims = [
    { n: 1, y: 240, error: false, text: '① 全年营收 3.84 亿元，同比 +22.6%', fixed: '', fb: '✅ 口径正确：同比增速 =（3.84 − 3.13）÷ 3.13 ≈ 22.6%。', fbBg: '#173E39' },
    { n: 2, y: 340, error: true, text: '② 付费客户 2,860 家，含免费试用账号', fixed: '② 付费客户 2,860 家，含免费试用账号 · 已揪出', fb: '❌ 错误：付费客户只统计有实付订单的企业账户，按统一社会信用代码去重，不含免费试用。', fbBg: '#3A1F1A' },
    { n: 3, y: 440, error: true, text: '③ 客户留存率 94.2%，按新签 ÷ 期初计算', fixed: '③ 客户留存率 94.2%，按新签 ÷ 期初计算 · 已揪出', fb: '❌ 错误：留存率 = 期末活跃 ÷ 期初客户，含续约与增购，不是“新签 ÷ 期初”。', fbBg: '#3A1F1A' },
    { n: 4, y: 540, error: false, text: '④ Q4 营收 1.13 亿元，环比 +10.8%', fixed: '', fb: '✅ 口径正确：环比 =（1.13 − 1.02）÷ 1.02 ≈ 10.8%。', fbBg: '#173E39' },
    { n: 5, y: 640, error: true, text: '⑤ 华东营收 1.42 亿元，占全年 42%', fixed: '⑤ 华东营收 1.42 亿元，占全年 42% · 已揪出', fb: '❌ 错误：1.42 ÷ 3.84 ≈ 37.0%，不是 42%；占比的分母是全年营收 3.84 亿元。', fbBg: '#3A1F1A' },
  ];
  claims.forEach((claim, index) => {
    const rowBtn = btn({
      id: `ext19-row-${claim.n}`,
      name: `报表结论 ${claim.n}`,
      x: 120,
      y: claim.y,
      width: 1000,
      height: 84,
      label: claim.text,
      icon: 'search',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: { background: '#1A443E', hoverBackground: '#22554E', textColor: IVORY, fontSize: 23, fontWeight: 600, radius: 18, borderColor: PINE_LINE, borderWidth: 1.5, paddingX: 20 },
    });
    animate(rowBtn, 'slideInLeft', { startMode: 'delay', delay: 240 + index * 70, duration: 480 });
    add(p, rowBtn);
    const fb = t({
      id: `ext19-fb-${claim.n}`,
      name: `检查反馈 ${claim.n}（初始隐藏）`,
      x: 1140,
      y: claim.y,
      width: 660,
      height: 84,
      visible: false,
      text: claim.fb,
      padding: 14,
      radius: 18,
      background: { type: 'solid', color: claim.fbBg, color2: claim.fbBg, angle: 0, opacity: 1 },
      style: { fontSize: 18, fontWeight: 500, color: claim.error ? '#FFD8CC' : '#CDEFE6', lineHeight: 1.45, wrap: true, valign: 'middle' },
    });
    add(p, fb);
    if (claim.error) {
      const fixed = t({
        id: `ext19-fixed-${claim.n}`,
        name: `已揪出行 ${claim.n}（初始隐藏）`,
        x: 120,
        y: claim.y,
        width: 1000,
        height: 84,
        visible: false,
        text: claim.fixed,
        padding: 16,
        radius: 18,
        background: { type: 'solid', color: '#3A1F1A', color2: '#3A1F1A', angle: 0, opacity: 1 },
        style: { fontSize: 23, fontWeight: 700, color: '#FFB4A0', align: 'center', valign: 'middle' },
      });
      add(p, fixed);
      interact(rowBtn, 'click', [
        act.audio('annual-audio-chime', false),
        act.show(fb.id, 'pop'),
        act.hide(rowBtn.id, 'none'),
        act.show(fixed.id, 'rise'),
        act.addVar('ar_find19', '1'),
        act.branch(
          when('ar_find19', 'gte', '3'),
          [act.show('ext19-success', 'pop'), act.show('ext19-sparkles', 'none'), act.audio('annual-audio-sparkle', false)],
          [],
        ),
      ]);
    } else {
      interact(rowBtn, 'click', [act.audio('annual-audio-chime', false), act.show(fb.id, 'pop')]);
    }
    interact(rowBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  });

  const successBanner = group(
    [
      shape('roundRect', { id: 'ext19-success-bg', name: '找错成功横幅底板', x: 0, y: 0, width: 1060, height: 88, radius: 22, fill: { type: 'linear', color: '#FFD66B', color2: MARIGOLD, angle: 120, opacity: 1 }, stroke: { color: '#FFE7B0', width: 2, opacity: 1 }, shadow: { enabled: true, color: MARIGOLD, blur: 24, offsetX: 0, offsetY: 8, opacity: 0.3 } }),
      icon({ id: 'ext19-success-icon', name: '成功图标', x: 22, y: 20, width: 48, height: 48, icon: 'trophy', color: INK, strokeWidth: 2 }),
      t({ id: 'ext19-success-text', name: '成功文案', x: 86, y: 18, width: 950, height: 52, text: '全部揪出！三处陷阱分别藏在客户统计、留存公式与华东占比（应为 37.0%）。', style: { fontSize: 23, fontWeight: 700, color: INK, valign: 'middle' } }),
    ],
    { id: 'ext19-success', name: '三处错误全部揪出横幅（初始隐藏）', x: 120, y: 752, width: 1060, height: 88, visible: false },
  );
  add(p, successBanner);

  const resetBtn = btn({
    id: 'ext19-reset',
    name: '重新找错按钮',
    x: 1240,
    y: 768,
    width: 260,
    height: 56,
    label: '重新找错',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#1A443E', hoverBackground: '#22554E', textColor: MARIGOLD, fontSize: 21, fontWeight: 700, radius: 28, borderColor: MARIGOLD, borderWidth: 2, paddingX: 16 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 400 });
  interact(resetBtn, 'click', [act.audio('annual-audio-chime', false), act.setVar('ar_find19', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(resetBtn);

  const hintBtn = btn({
    id: 'ext19-hint-btn',
    name: '口径提示按钮',
    x: 1520,
    y: 768,
    width: 280,
    height: 56,
    label: '口径提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 21, fontWeight: 700, radius: 28, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  interact(hintBtn, 'click', [act.audio('annual-audio-chime', false), act.toggle('ext19-tip', 'rise')]);
  interact(hintBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(hintBtn);

  const tipText = t({
    id: 'ext19-tip',
    name: '口径提示（初始隐藏）',
    x: 120,
    y: 856,
    width: 1680,
    height: 68,
    visible: false,
    text: '口径提示：① 付费客户只算有实付订单的企业；② 留存率 = 期末活跃 ÷ 期初客户；③ 营收占比 = 区域营收 ÷ 全年营收（华东 1.42 ÷ 3.84 ≈ 37.0%）。',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: '#1A443E', color2: '#1A443E', angle: 0, opacity: 1 },
    style: { fontSize: 18, fontWeight: 600, color: IVORY, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });

  const sparkles = effect({
    id: 'ext19-sparkles',
    name: '找错完成星光特效',
    x: 120,
    y: 230,
    width: 1680,
    height: 600,
    kind: 'sparkles',
    colors: [MARIGOLD, MINT, IVORY],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '19',
    title: '数据找错',
    dark: true,
    prevLabel: '上一页：预算投票',
    prevTarget: 'ext18',
    nextLabel: '下一节：优先级排序',
    nextTarget: 'ext20',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  add(p, resetBtn, hintBtn, tipText, sparkles, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_find19', '0'),
    act.hide('ext19-fb-1', 'none'),
    act.hide('ext19-fb-2', 'none'),
    act.hide('ext19-fb-3', 'none'),
    act.hide('ext19-fb-4', 'none'),
    act.hide('ext19-fb-5', 'none'),
    act.hide('ext19-fixed-2', 'none'),
    act.hide('ext19-fixed-3', 'none'),
    act.hide('ext19-fixed-5', 'none'),
    act.hide('ext19-success', 'none'),
    act.hide('ext19-sparkles', 'none'),
    act.hide('ext19-tip', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext19-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext19-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('ar_find19', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是数据找错。左边五条报表结论，右边是检查反馈区，只有两条口径完全正确。第①条全年营收 3.84 亿元、同比 +22.6%，是对的；第②条“付费客户 2,860 家，含免费试用账号”有错，付费客户只统计有实付订单的企业、按统一社会信用代码去重；第③条“留存率按新签 ÷ 期初计算”有错，应该是期末活跃 ÷ 期初客户；第④条 Q4 营收 1.13 亿元、环比 +10.8%，是对的；第⑤条“华东占全年 42%”有错，1.42 ÷ 3.84 约等于 37.0%。点有问题的条目就会把它揪出来，右侧给出解释，右上角“已揪出 x / 3”实时累计，三处全部揪出会出现成功横幅和星光。',
    goal: '通过五条报表结论找错，辨清付费客户、留存率与区域占比三处常见口径陷阱，养成“每个数字都能复核”的习惯。',
    points: [
      '正确条目：① 全年营收 3.84 亿元、同比 +22.6%；④ Q4 营收 1.13 亿元、环比 +10.8%。',
      '错误一：付费客户只算有实付订单的企业，按统一社会信用代码去重，不含免费试用。',
      '错误二：留存率 = 期末活跃 ÷ 期初客户，含续约与增购。',
      '错误三：华东占比 = 1.42 ÷ 3.84 ≈ 37.0%，不是 42%。',
    ],
    question: '为什么“付费客户数”不能把免费试用账号算进去？',
    answer: '付费客户代表真实收入和续约基础；把免费试用算进去会虚增客户规模、拉低客单价与留存率，让后续决策失真。',
    operation:
      '依次点击左侧五条报表结论：点到错误条目会显示“已揪出”替换行与右侧解释，并累加 ar_find19；点到正确条目只显示右侧口径说明；揪出 3 处错误后出现成功横幅与星光；点「重新找错」或按 R 重置本页；点「口径提示」或按 H 切换提示，点击空白收起；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '口径校正完毕，下一站第 20 页「优先级排序」——2027 年五个动作，先做哪个？',
  });
  return p;
}

// ---------- 第 20 页 · 2027 优先级排序 ----------
function prioritySortPage(): Page {
  const p = page('ext20', '2027 优先级排序', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext20-kicker', 'GAME 07 / PRIORITY SORT', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext20-title', '优先级排序：2027 先做什么', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext20-lead', '把五个年度动作按投入优先级从高到低排列，拖动卡片调整顺序，再点「检查答案」对照经营会建议。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext20-status', '排序结果：{{ar_sort20|待检查}}', false, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const sortHot = hotspot({
    id: 'ext20-hot',
    name: '排序规则热点',
    x: 1700,
    y: 64,
    width: 56,
    height: 56,
    label: '排序规则',
    tip: '拖动卡片调整先后顺序，再点「检查答案」；先找确定性最高的动作，再考虑毛利、可复制性与增长弹性。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(sortHot, 'zoomIn', { startMode: 'delay', delay: 220, duration: 400 });
  interact(sortHot, 'click', [act.audio('annual-audio-chime', false)]);

  const sortNode = sortable({
    id: 'ext20-sort',
    name: '2027 年度动作优先级排序',
    x: 120,
    y: 232,
    width: 1180,
    height: 500,
    prompt: '请按 2027 年投入优先级，从高到低排列五个年度动作（拖动卡片调整顺序）',
    items: [
      { id: 'ext20-sort-1', text: '稳续约：46 家百万级客户续约前置' },
      { id: 'ext20-sort-2', text: '扩模板包：行业模板包复制到 8 个行业' },
      { id: 'ext20-sort-3', text: '建数据服务：数据服务产品化' },
      { id: 'ext20-sort-4', text: '提交付：交付弹性池扩至 12 人' },
      { id: 'ext20-sort-5', text: '拓海外：小步试点东南亚 2 个市场' },
    ],
    correctOrder: ['ext20-sort-1', 'ext20-sort-2', 'ext20-sort-3', 'ext20-sort-4', 'ext20-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'ar_sort20',
    explanation: '先稳存量（续约），再放大高毛利业务（模板包、数据服务），同步补交付能力，最后小步试点海外。',
    correctText: '排序正确！与经营会建议一致。',
    wrongText: '顺序还不对，按“稳存量 → 高毛利 → 保交付 → 试海外”再排一次。',
    style: {
      promptColor: INK,
      itemBg: '#FFFFFF',
      itemBorder: '#C9D6D1',
      itemTextColor: INK,
      activeBg: '#FFF3D6',
      activeBorder: MARIGOLD,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: PINE,
      fontSize: 19,
      radius: 16,
    },
  });
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 560 });
  interact(sortNode, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const ideaStar = shape('star', { id: 'ext20-star', name: '排序思路星芒', x: 398, y: 18, width: 44, height: 44, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(ideaStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const ideaCard = group(
    [
      shape('roundRect', { id: 'ext20-idea-bg', name: '排序思路底板', x: 0, y: 0, width: 460, height: 230, radius: 24, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 } }),
      icon({ id: 'ext20-idea-icon', name: '排序思路图标', x: 24, y: 18, width: 44, height: 44, icon: 'layers', color: PINE, strokeWidth: 2 }),
      t({ id: 'ext20-idea-title', name: '排序思路标题', x: 80, y: 18, width: 300, height: 44, text: '排序思路', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext20-idea-1', name: '排序思路一', x: 26, y: 78, width: 410, height: 36, text: '① 先看确定性：续约决定基本盘', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext20-idea-2', name: '排序思路二', x: 26, y: 122, width: 410, height: 36, text: '② 再看毛利与可复制：模板包、数据服务', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext20-idea-3', name: '排序思路三', x: 26, y: 166, width: 410, height: 36, text: '③ 最后看弹性：交付能力与海外试点', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      ideaStar,
    ],
    { id: 'ext20-idea', name: '排序思路卡', x: 1340, y: 232, width: 460, height: 230 },
  );
  animate(ideaCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 500 });

  const adviceFlip = flip({
    id: 'ext20-flip',
    name: '先稳还是先攻翻转卡',
    x: 1340,
    y: 482,
    width: 460,
    height: 250,
    radius: 24,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面看经营会建议',
    front: {
      title: '先稳还是先攻？',
      body: '预算有限时，2027 年应该先保续约还是先拓新？点击翻面，看经营会的排序建议。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '先稳存量，再攻曲线',
      body: '续约 46 家百万级客户 → 模板包复制 8 个行业 → 数据服务产品化 → 补 12 人交付弹性池 → 海外选 2 个市场小步试点。',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  animate(adviceFlip, 'riseIn', { startMode: 'delay', delay: 380, duration: 520 });
  interact(adviceFlip, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const resetBtn = btn({
    id: 'ext20-reset',
    name: '重置排序按钮',
    x: 1480,
    y: 812,
    width: 300,
    height: 56,
    label: '重置排序',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: PINE, hoverBackground: '#1A4A44', textColor: IVORY, fontSize: 21, fontWeight: 700, radius: 28, borderColor: PINE, borderWidth: 0, paddingX: 18 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 400 });
  interact(resetBtn, 'click', [act.audio('annual-audio-chime', false), act.setVar('ar_sort20', ''), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(resetBtn);

  const note = t({
    id: 'ext20-note',
    name: '排序提示',
    x: 122,
    y: 816,
    width: 1120,
    height: 36,
    text: '提示：先找确定性最高的动作，再考虑毛利、可复制性与增长弹性；拖动卡片后点击「检查答案」。',
    style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 480, duration: 360 });

  const { footer, pageNo, prev, next } = extNav({
    num: '20',
    title: '优先级排序',
    dark: false,
    prevLabel: '上一页：数据找错',
    prevTarget: 'ext19',
    nextLabel: '下一节：增长拆解',
    nextTarget: 'ext21',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  add(p, kicker, title, lead, status, sortHot, sortNode, ideaCard, adviceFlip, resetBtn, note, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_sort20', '')]);
  interact(p, 'keyDown', [act.setVar('ar_sort20', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是优先级排序：2027 年五个年度动作，按投入优先级从高到低排一排。正确的顺序是：第一，稳续约——46 家百万级客户续约前置；第二，扩模板包——行业模板包复制到 8 个行业；第三，建数据服务——把数据服务产品化；第四，提交付——交付弹性池扩到 12 人；第五，拓海外——小步试点东南亚 2 个市场。右侧“排序思路”提醒我们：先看确定性，再看毛利与可复制性，最后看增长弹性；翻转卡里有经营会的完整建议。把卡片拖到你认为的顺序，点「检查答案」看结果，右上角会写入排序状态。',
    goal: '通过拖拽排序把 2027 年五个年度动作排出优先级，理解“先稳存量、再攻曲线、同步保交付、最后试海外”的资源配置逻辑。',
    points: [
      '正确顺序：稳续约 → 扩模板包 → 建数据服务 → 提交付 → 拓海外。',
      '判断标准：确定性（续约）→ 毛利与可复制性（模板包、数据服务）→ 交付弹性 → 增长弹性（海外试点）。',
      '排序完成后点「检查答案」，结果写入变量 ar_sort20 并显示在右上角。',
      '点「重置排序」或按 R 可重新洗牌开始。',
    ],
    question: '为什么“拓海外”排在最后，而不是因为它增速 52.4% 最高就排第一？',
    answer: '海外增速虽高但营收占比只有 6.8%、基数小、合规与汇率不确定；先稳住占大头的续约基本盘并放大高毛利可复制业务，再小步试点海外，风险更可控。',
    operation:
      '拖动左侧五张卡片调整顺序（也可用键盘或拖动交互）；点击「检查答案」查看对错与解析（双击排序面板播提示音）；点击右侧「先稳还是先攻？」翻转卡查看经营会建议；点「重置排序」或按 R 重回初始顺序；点击右上角「排序规则」热点查看提示；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '优先级排好了，下一站第 21 页「增长拆解」——用客户数 × 客单价，亲手算出 3.84 亿元。',
  });
  return p;
}

// ---------- 第 21 页 · 增长拆解计算器 ----------
function growthCalcPage(): Page {
  const p = page('ext21', '增长拆解计算器', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext21-kicker', 'LAB / GROWTH BREAKDOWN', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext21-title', '增长拆解：营收 = 客户数 × 客单价', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext21-lead', '拖动两个滑块，亲手把 2026 年的 3.84 亿元“算”出来，再点「校验模型」看经营判断。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const hintTop = t({
    id: 'ext21-hint-top',
    name: '滑块操作提示',
    x: 1380,
    y: 124,
    width: 420,
    height: 36,
    text: '拖动滑块 · 公式实时更新',
    style: { fontSize: 20, fontWeight: 600, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(hintTop, 'fadeIn', { startMode: 'delay', delay: 200, duration: 360 });

  const custSlider = slider({
    id: 'ext21-cust',
    name: '付费客户数滑块',
    x: 28,
    y: 98,
    width: 864,
    height: 96,
    label: '付费客户数（家）',
    min: 2400,
    max: 3400,
    step: 10,
    value: 2860,
    unit: ' 家',
    decimals: 0,
    showValue: true,
    variableName: 'ar_cust21',
    syncFromVariable: true,
    trackColor: '#244842',
    fillColor: MARIGOLD,
    thumbColor: CORAL,
    textColor: IVORY,
    fontSize: 20,
  });
  const arpSlider = slider({
    id: 'ext21-arp',
    name: '平均客单价滑块',
    x: 28,
    y: 202,
    width: 864,
    height: 96,
    label: '平均客单价（万元）',
    min: 11,
    max: 15,
    step: 0.1,
    value: 13.4,
    unit: ' 万元',
    decimals: 1,
    showValue: true,
    variableName: 'ar_arp21',
    syncFromVariable: true,
    trackColor: '#244842',
    fillColor: MINT,
    thumbColor: MARIGOLD,
    textColor: IVORY,
    fontSize: 20,
  });
  const runBtn = btn({
    id: 'ext21-run',
    name: '校验模型按钮',
    x: 28,
    y: 432,
    width: 220,
    height: 56,
    label: '校验模型',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 21, fontWeight: 700, radius: 28, borderColor: MARIGOLD, borderWidth: 0, paddingX: 18 },
  });
  const resetBtn = btn({
    id: 'ext21-reset',
    name: '重置增长模型按钮',
    x: 264,
    y: 432,
    width: 200,
    height: 56,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...darkGhostBtn },
  });
  const verifiedPill = t({
    id: 'ext21-pill',
    name: '已校验标记（初始隐藏）',
    x: 686,
    y: 22,
    width: 130,
    height: 34,
    visible: false,
    text: '已校验',
    background: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
    radius: 17,
    style: { fontSize: 17, fontWeight: 700, color: INK, align: 'center', valign: 'middle' },
  });
  const modelHot = hotspot({
    id: 'ext21-hot',
    name: '模型说明热点',
    x: 846,
    y: 14,
    width: 52,
    height: 52,
    label: '模型说明',
    tip: '示例模型：营收 ≈ 付费客户数 × 平均客单价；客单价按 13.4 万元加权平均估算，结果四舍五入保留两位小数。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(modelHot, 'click', [act.audio('annual-audio-chime', false)]);

  const simPanel = group(
    [
      shape('roundRect', { id: 'ext21-panel-bg', name: '拆解器底板', x: 0, y: 0, width: 920, height: 520, radius: 26, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
      icon({ id: 'ext21-panel-icon', name: '拆解器图标', x: 28, y: 20, width: 42, height: 42, icon: 'chartLine', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext21-panel-title', name: '拆解器标题', x: 80, y: 20, width: 480, height: 42, text: '营收拆解器（示例模型）', style: { fontSize: 25, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext21-panel-hint', name: '拆解器说明', x: 28, y: 58, width: 780, height: 28, text: '拖动滑块：客户数 2,400–3,400 家，客单价 11–15 万元；下方公式实时计算。', style: { fontSize: 17, color: MUTED_ON_DARK, valign: 'middle' } }),
      custSlider,
      arpSlider,
      t({ id: 'ext21-output', name: '营收公式动态文本', x: 28, y: 302, width: 864, height: 50, text: '营收 = {{ar_cust21}} 家 × {{ar_arp21}} 万元 ≈ {{round(ar_cust21 * ar_arp21 / 10000, 2)}} 亿元', style: { fontSize: 29, fontWeight: 700, color: MARIGOLD, valign: 'middle' } }),
      t({ id: 'ext21-verdict', name: '校验判断动态文本', x: 28, y: 356, width: 864, height: 60, text: '{{ar_verdict21|点击「校验模型」生成经营判断}}', style: { fontSize: 19, fontWeight: 600, color: MINT, lineHeight: 1.45, wrap: true, valign: 'middle' } }),
      verifiedPill,
      runBtn,
      resetBtn,
      modelHot,
    ],
    { id: 'ext21-panel', name: '营收拆解器面板', x: 120, y: 228, width: 920, height: 520 },
  );
  animate(simPanel, 'riseIn', { startMode: 'delay', delay: 240, duration: 560 });
  animate(runBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 380 });
  animate(modelHot, 'zoomIn', { startMode: 'delay', delay: 540, duration: 360 });

  const formulaStar = shape('star', { id: 'ext21-fstar', name: '公式星芒', x: 682, y: 16, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(formulaStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const formulaCard = group(
    [
      shape('roundRect', { id: 'ext21-formula-bg', name: '公式卡底板', x: 0, y: 0, width: 740, height: 200, radius: 24, fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 }, stroke: { color: MARIGOLD, width: 2, opacity: 0.9 } }),
      icon({ id: 'ext21-formula-icon', name: '公式图标', x: 24, y: 18, width: 42, height: 42, icon: 'layers', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext21-formula-title', name: '公式卡标题', x: 78, y: 18, width: 420, height: 42, text: '拆解公式', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext21-formula-1', name: '公式一', x: 28, y: 72, width: 684, height: 32, text: '营收 = 付费客户数 × 平均客单价', style: { fontSize: 21, fontWeight: 700, color: MINT, valign: 'middle' } }),
      t({ id: 'ext21-formula-2', name: '公式二', x: 28, y: 110, width: 684, height: 32, text: '2026 实际：2,860 家 × 13.4 万元 ≈ 3.83 亿元（与 3.84 亿元的尾差来自取整）', style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' } }),
      t({ id: 'ext21-formula-3', name: '公式三', x: 28, y: 146, width: 684, height: 32, text: '2027 目标：4.68 亿元 = 客户数 × 客单价 ×（1 + 提价）', style: { fontSize: 18, color: MUTED_ON_DARK, valign: 'middle' } }),
      formulaStar,
    ],
    { id: 'ext21-formula', name: '拆解公式卡', x: 1060, y: 228, width: 740, height: 200 },
  );
  animate(formulaCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 520 });

  const scaleChart = chart({
    id: 'ext21-chart',
    name: '不同客户规模下的营收柱状图',
    x: 1060,
    y: 448,
    width: 740,
    height: 270,
    chartType: 'bar',
    title: '不同客户规模下的营收（亿元 · 客单价 13.4 万元）',
    categories: ['2,600 家', '2,860 家', '3,100 家'],
    series: [{ name: '营收（亿元）', values: [3.48, 3.83, 4.15], color: MARIGOLD }],
    options: {
      ...darkChartBase,
      palette: [MARIGOLD],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 4.8,
      smooth: false,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 16,
      titleSize: 20,
      titleColor: IVORY,
      textColor: MUTED_ON_DARK,
      axisColor: '#456B65',
      gridColor: '#244842',
      background: PINE_PANEL,
      radius: 22,
      padding: 20,
      legendPosition: 'top',
    },
  });
  animate(scaleChart, 'chartReveal', { startMode: 'delay', delay: 400, duration: 900 });

  const note1 = t({ id: 'ext21-note-1', name: '模型说明一', x: 122, y: 764, width: 1100, height: 32, text: '模型说明：营收按“付费客户数 × 客单价”估算，13.4 万元为加权平均客单价；结果四舍五入保留两位小数。', style: { fontSize: 17, color: FAINT_ON_DARK, valign: 'middle' } });
  animate(note1, 'fadeIn', { startMode: 'delay', delay: 480, duration: 340 });
  const note2 = t({ id: 'ext21-note-2', name: '模型说明二', x: 122, y: 802, width: 1100, height: 32, text: '拖动滑块时上方公式实时更新；点击「校验模型」会按客户规模给出对应经营判断。', style: { fontSize: 17, color: FAINT_ON_DARK, valign: 'middle' } });
  animate(note2, 'fadeIn', { startMode: 'delay', delay: 520, duration: 340 });

  const soundBtn = btn({
    id: 'ext21-sound',
    name: '播放提示音按钮',
    x: 1260,
    y: 800,
    width: 220,
    height: 54,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 27, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 380 });
  interact(soundBtn, 'click', [act.audio('annual-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(soundBtn);

  const fullBtn = btn({
    id: 'ext21-full',
    name: '全屏演示按钮',
    x: 1500,
    y: 800,
    width: 280,
    height: 54,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...darkGhostBtn, fontSize: 20, paddingX: 16 },
  });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 380 });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  interact(runBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.branch(
      when('ar_cust21', 'gte', '3000'),
      [act.setVar('ar_verdict21', '客户规模进入 3,000+ 区间：量价齐升要匹配交付能力，建议提前储备交付与客户成功人手。')],
      [
        act.branch(
          when('ar_cust21', 'gte', '2800'),
          [act.setVar('ar_verdict21', '客户规模处于 2,800–3,000 区间：稳续约、提客单价是主线，2027 年可向 4.68 亿元目标推进。')],
          [act.setVar('ar_verdict21', '客户规模低于 2,800 家：回到获客漏斗找增量，先算清线索 → 试用 → 付费的转化率。')],
        ),
      ],
    ),
    act.wait(140),
    act.show('ext21-pill', 'pop'),
  ]);
  interact(runBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(runBtn);
  interact(resetBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.setVar('ar_cust21', '2860'),
    act.setVar('ar_arp21', '13.4'),
    act.setVar('ar_verdict21', ''),
    act.hide('ext21-pill', 'none'),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const { footer, pageNo, prev, next } = extNav({
    num: '21',
    title: '增长拆解',
    dark: true,
    prevLabel: '上一页：优先级',
    prevTarget: 'ext20',
    nextLabel: '下一节：续约听证',
    nextTarget: 'ext22',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 620, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 620, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 680, duration: 400 });

  add(p, kicker, title, lead, hintTop, simPanel, formulaCard, scaleChart, note1, note2, soundBtn, fullBtn, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_cust21', '2860'),
    act.setVar('ar_arp21', '13.4'),
    act.setVar('ar_verdict21', ''),
    act.hide('ext21-pill', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('ar_cust21', '2860'),
    act.setVar('ar_arp21', '13.4'),
    act.setVar('ar_verdict21', ''),
    act.resetPage(),
  ], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们动手把 3.84 亿元拆开。营收 = 付费客户数 × 平均客单价。先看默认值：客户数 2,860 家、客单价 13.4 万元，2,860 × 13.4 万 = 38,324 万元，约 3.83 亿元，和 3.84 亿元相差 0.01 亿元，这是客单价四舍五入取一位小数带来的尾差。现在请大家拖动两个滑块：把客户数调到 3,000 家以上，或者把客单价调到 15 万元，看公式里的结果怎么变；点「校验模型」，系统会按客户规模给出经营判断。右侧柱状图给出三个客户规模下的营收：2,600 家约 3.48 亿元、2,860 家约 3.83 亿元、3,100 家约 4.15 亿元，对应 2027 年 4.68 亿元目标，还需要“客户数 + 客单价 + 提价”一起发力。',
    goal: '用滑块探究“营收 = 客户数 × 客单价”，理解 3.84 亿元的构成与 2027 年 4.68 亿元目标的达成路径，并建立敏感度意识。',
    points: [
      '公式：营收 = 付费客户数 × 平均客单价；默认 2,860 家 × 13.4 万元 ≈ 3.83 亿元（与 3.84 亿元相差 0.01 亿元为取整尾差）。',
      '三档客户规模：2,600 家 → 3.48 亿元；2,860 家 → 3.83 亿元；3,100 家 → 4.15 亿元。',
      '点「校验模型」会按客户规模 branch 写入判断：≥3,000 家需匹配交付能力；2,800–3,000 家稳续约提客单价；低于 2,800 家回到获客漏斗。',
      '模型与数据均为示例，用于理解量价关系，不替代财务预算模型。',
    ],
    question: '如果 2027 年营收目标定在 4.68 亿元，只靠涨价和只靠拉新，哪条路更现实？为什么？',
    answer: '更现实的是“客户数增长 + 客单价提升 + 提价”组合：4.68 ÷ 3.84 ≈ 1.22，对应 22% 增长；只靠客单价从 13.4 万提到 16 万以上或只靠新增 500+ 家客户，都需要交付与获客同时支撑。',
    operation:
      '拖动「付费客户数」与「平均客单价」两个滑块，观察上方营收公式实时变化；点击「校验模型」触发 branch 判断并写入 ar_verdict21，同时亮起「已校验」标记；点击「重置」或按 R 恢复 2,860 家 / 13.4 万元；点击「模型说明」热点查看假设；点击「播放提示音」或「全屏演示」；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '量价关系算清楚了，下一站第 22 页「续约听证会」——如果客户提出降价 10%，你怎么谈？',
  });
  return p;
}

// ---------- 第 22 页 · 续约听证会情景任务 ----------
function renewalHearingPage(): Page {
  const p = page('ext22', '续约听证会', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext22-kicker', 'CASE / RENEWAL HEARING', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext22-title', '情景任务：客户要降价 10%，怎么谈？', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext22-lead', '你是大客户成功经理：一家年费 120 万元的战略客户提出续约降价 10%。先做选择，再看剧本。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const sceneQuiz = quiz({
    id: 'ext22-quiz',
    name: '续约降价情景选择题',
    x: 120,
    y: 232,
    width: 900,
    height: 460,
    prefix: '情景决策',
    question: '客户提出续约降价 10%，下列哪种回应顺序最稳妥？',
    options: [
      { id: 'ext22-opt-1', text: '先问清降价诉求背后的原因，再用多年期合约与增购权益交换价格空间', correct: true },
      { id: 'ext22-opt-2', text: '直接答应降价 10%，先把续约签下来再说', correct: false },
      { id: 'ext22-opt-3', text: '拒绝降价，告诉客户这是公司统一价格', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_scene22',
    explanation: '先探询诉求（预算、对标、审批节点），再用多年期、增购模块、付款节奏等条件交换价格空间；直接降价或生硬拒绝都会伤害长期价值。',
    correctText: '选择正确：先探询、再交换，守住价格底线。',
    wrongText: '再想想：直接降价、生硬拒绝或拖延都不是最优解。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      optionBg: '#F2F6F3',
      optionHoverBg: '#E7EFEA',
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
  });
  animate(sceneQuiz, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 540 });
  interact(sceneQuiz, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const scriptFlip = flip({
    id: 'ext22-flip',
    name: '谈判剧本翻转卡',
    x: 1040,
    y: 232,
    width: 760,
    height: 252,
    radius: 24,
    titleSize: 25,
    bodySize: 17,
    hint: '点击翻面看三句话剧本',
    front: {
      title: '谈判剧本：三句话稳住场面',
      body: '① 先共情；② 再探询；③ 后交换。点击翻面，看可以直接照着说的三句话。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '三句话剧本',
      body: '① 共情：“预算收紧我们理解，先看看你们的审批节点。”\n② 探询：“对标的方案差在哪里？是价格、功能还是服务？”\n③ 交换：“签两年 + 增购数据服务，可申请相应折扣。”',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  animate(scriptFlip, 'riseIn', { startMode: 'delay', delay: 320, duration: 520 });
  interact(scriptFlip, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const limitHot = hotspot({
    id: 'ext22-hot',
    name: '审批红线热点',
    x: 684,
    y: 14,
    width: 52,
    height: 52,
    label: '审批红线',
    tip: '折扣 ≥10% 需事业部总经理审批；≥15% 需 CFO 审批；任何折扣都要写清对应权益与合同期限。',
    color: CORAL,
    labelColor: MUTED_ON_LIGHT,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(limitHot, 'click', [act.audio('annual-audio-chime', false)]);

  const threeNo = group(
    [
      shape('roundRect', { id: 'ext22-none-bg', name: '谈判三不要底板', x: 0, y: 0, width: 760, height: 194, radius: 24, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 22, offsetX: 0, offsetY: 8, opacity: 0.07 } }),
      icon({ id: 'ext22-none-icon', name: '三不要图标', x: 24, y: 18, width: 42, height: 42, icon: 'warning', color: CORAL, strokeWidth: 2 }),
      t({ id: 'ext22-none-title', name: '三不要标题', x: 78, y: 18, width: 400, height: 42, text: '谈判三不要', style: { fontSize: 23, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext22-none-1', name: '三不要一', x: 26, y: 74, width: 700, height: 30, text: '× 不要一上来就降价，先问清诉求；', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext22-none-2', name: '三不要二', x: 26, y: 110, width: 700, height: 30, text: '× 不要只谈价格，要谈价值与权益交换；', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext22-none-3', name: '三不要三', x: 26, y: 146, width: 700, height: 30, text: '× 不要承诺自己批不了的折扣。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      limitHot,
    ],
    { id: 'ext22-none', name: '谈判三不要卡', x: 1040, y: 502, width: 760, height: 194 },
  );
  animate(threeNo, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });

  const ledgerStar = shape('star', { id: 'ext22-star', name: '账本星芒', x: 1570, y: 14, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(ledgerStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const ledgerPanel = group(
    [
      shape('roundRect', { id: 'ext22-ledger-bg', name: '续约账本底板', x: 0, y: 0, width: 1680, height: 202, radius: 24, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 } }),
      shape('rect', { id: 'ext22-ledger-bar', name: '账本强调条', x: 28, y: 24, width: 6, height: 40, radius: 3, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } }),
      t({ id: 'ext22-ledger-title', name: '账本标题', x: 46, y: 18, width: 800, height: 46, text: '续约账本：价格让一步，价值要补回来', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext22-stat-1', name: '年费数字', x: 28, y: 74, width: 300, height: 48, text: '120 万元 / 年', style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext22-stat-1-sub', name: '年费说明', x: 28, y: 126, width: 300, height: 30, text: '战略客户年费', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext22-stat-2', name: '三年数字', x: 380, y: 74, width: 320, height: 48, text: '360 万元 / 3 年', style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 700, color: PINE, valign: 'middle' } }),
      t({ id: 'ext22-stat-2-sub', name: '三年说明', x: 380, y: 126, width: 320, height: 30, text: '按 3 年续约测算', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext22-stat-3', name: '降价代价数字', x: 732, y: 74, width: 320, height: 48, text: '−36 万元 / 3 年', style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 700, color: '#C24725', valign: 'middle' } }),
      t({ id: 'ext22-stat-3-sub', name: '降价代价说明', x: 732, y: 126, width: 320, height: 30, text: '降价 10% 的三年代价', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({
        id: 'ext22-feedback',
        name: '情景即时反馈动态文本',
        x: 1060,
        y: 56,
        width: 580,
        height: 110,
        text: "{{if(ar_scene22 == 'correct', '选择正确：先探询、再交换条件，守住了价格底线，也为增购留出空间。', if(ar_scene22 == 'wrong', '再想想：直接降价、生硬拒绝或拖延都不是最优解，先问清诉求再交换条件。', '完成上方情景选择后，这里会给出即时反馈。'))}}",
        style: { fontSize: 19, fontWeight: 600, color: PINE, lineHeight: 1.55, wrap: true, valign: 'top' },
      }),
      ledgerStar,
    ],
    { id: 'ext22-ledger', name: '续约账本面板', x: 120, y: 728, width: 1680, height: 202 },
  );
  animate(ledgerPanel, 'riseIn', { startMode: 'delay', delay: 440, duration: 540 });

  const { footer, pageNo, prev, next } = extNav({
    num: '22',
    title: '续约听证会',
    dark: false,
    prevLabel: '上一页：增长拆解',
    prevTarget: 'ext21',
    nextLabel: '下一站：方法沉淀',
    nextTarget: 'ext23',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  add(p, kicker, title, lead, sceneQuiz, scriptFlip, threeNo, ledgerPanel, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_scene22', '')]);
  interact(p, 'keyDown', [act.setVar('ar_scene22', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这是一个情景任务：你是一家战略客户的大客户成功经理，客户年费 120 万元，续约时提出降价 10%。先做选择：最稳妥的回应顺序是先问清降价诉求背后的原因，再用多年期合约与增购权益交换价格空间。为什么？直接答应降价会立刻损失 10% 收入，三年就是 36 万元；生硬拒绝或拖延也会伤害关系。右侧翻转卡给出三句话剧本：先共情、再探询、后交换。下方账本算得清楚：年费 120 万元，三年 360 万元，降价 10% 三年少 36 万元；上方热点说明了审批红线：≥10% 需事业部总经理审批，≥15% 需 CFO 审批。',
    goal: '在续约谈判情景中做出正确决策，理解“先探询、再交换”的谈判顺序与折扣审批红线，会用续约账本算清降价的代价。',
    points: [
      '正确顺序：先问清原因 → 再用多年期、增购权益、付款节奏交换价格空间（选项 A）。',
      '续约账本：年费 120 万元，3 年 360 万元；降价 10% 三年少 36 万元。',
      '三句话剧本：共情 → 探询 → 交换；三不要：不先降价、不只谈价格、不承诺批不了的折扣。',
      '审批红线：折扣 ≥10% 需事业部总经理审批，≥15% 需 CFO 审批。',
    ],
    question: '客户说“不降价 10% 就换供应商”，你第一句应该问什么？',
    answer: '先探询诉求：“方便说说贵司预算审批的口径，或者对标方案的差异点吗？”把“降价”还原成预算、功能、服务或审批问题，再设计交换条件。',
    operation:
      '在左侧情景选择题中选择最稳妥的回应顺序，查看即时解析与右侧动态反馈；点击「谈判剧本」翻转卡查看三句话（双击播提示音）；点击「审批红线」热点查看折扣审批规则；观察下方续约账本的三个数字；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一站。',
    transition: '五站决策演练到这里告一段落，接下来进入第 7 章「方法沉淀」，把复盘变成可复制的能力。',
  });
  return p;
}

// ---------- 第 23 页 · 第 07 章章节页 方法沉淀 ----------
function methodChapterPage(): Page {
  const p = page('ext23', '方法沉淀', { type: 'gradient', color: PINE_DEEP, color2: '#16403A', angle: 135 });

  const kicker = extKicker('ext23-kicker', 'CHAPTER 07 / 方法沉淀', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext23-title', '方法沉淀：把复盘变成组织能力', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext23-lead', '四步复盘法、跨学科视角、行业对照、30 秒电梯汇报与追问压力测试——把经验留下来。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const hot = hotspot({
    id: 'ext23-hot',
    name: '本章产出热点',
    x: 1690,
    y: 66,
    width: 56,
    height: 56,
    label: '本章产出',
    tip: '本章结束时，你会带走三样东西：一页复盘模板、一套数据口径表、一份 2027 行动清单。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 200, duration: 400 });
  interact(hot, 'click', [act.audio('annual-audio-chime', false)]);

  const stations = [
    { icon: 'refresh', accent: MARIGOLD, title: '第 1 站 · 复盘四步法', desc: '目标 → 结果 → 原因 → 规律，四步把一次复盘走完整。', btnLabel: '去复盘', target: 'ext24' },
    { icon: 'flask', accent: MINT, title: '第 2 站 · 跨学科看增长', desc: '惯性、加速度、阻力与杠杆，换一副物理眼镜看经营。', btnLabel: '看物理', target: 'ext25' },
    { icon: 'grid', accent: CORAL, title: '第 3 站 · 行业对照', desc: 'SaaS、制造、零售、教育，四个行业各自盯什么指标。', btnLabel: '看行业', target: 'ext26' },
    { icon: 'message', accent: MARIGOLD, title: '第 4 站 · 30 秒电梯汇报', desc: '用“结论—依据—请求”三段式，把一年讲成三句话。', btnLabel: '练汇报', target: 'ext27' },
    { icon: 'shield', accent: MINT, title: '第 5 站 · 追问压力测试', desc: '六个董事会式追问，先翻卡再看标准回答。', btnLabel: '去测试', target: 'ext28' },
    { icon: 'flag', accent: CORAL, title: '第 6 站 · 收官行动清单', desc: '带走三张行动卡，把复盘写成 2027 年的第一件事。', btnLabel: '去收官', target: 'ext29' },
  ];
  const stationCards: SceneNode[] = stations.map((stop, index) => {
    const goBtn = btn({
      id: `ext23-go-${index + 1}`,
      name: `进入第 ${index + 1} 站按钮`,
      x: 300,
      y: 110,
      width: 194,
      height: 46,
      label: stop.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: { background: stop.accent, hoverBackground: '#FFD06B', textColor: INK, fontSize: 18, fontWeight: 700, radius: 23, borderColor: stop.accent, borderWidth: 0, paddingX: 12 },
    });
    const card = group(
      [
        shape('roundRect', { id: `ext23-card-${index + 1}-bg`, name: '能力卡底板', x: 0, y: 0, width: 520, height: 168, radius: 22, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 140, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
        icon({ id: `ext23-card-${index + 1}-icon`, name: '能力图标', x: 24, y: 22, width: 48, height: 48, icon: stop.icon, color: stop.accent, strokeWidth: 2, background: { type: 'solid', color: PINE_DEEP, color2: PINE_DEEP, angle: 0, opacity: 0.5 }, radius: 14 }),
        t({ id: `ext23-card-${index + 1}-title`, name: '能力标题', x: 86, y: 20, width: 410, height: 40, text: stop.title, style: { fontSize: 23, fontWeight: 700, color: IVORY, valign: 'middle' } }),
        t({ id: `ext23-card-${index + 1}-desc`, name: '能力说明', x: 26, y: 68, width: 468, height: 34, text: stop.desc, style: { fontSize: 17, color: MUTED_ON_DARK, valign: 'middle' } }),
        goBtn,
      ],
      { id: `ext23-card-${index + 1}`, name: `方法站 ${index + 1}`, x: 120 + (index % 2) * 540, y: 236 + Math.floor(index / 2) * 188, width: 520, height: 168 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 220 + index * 70, duration: 520 });
    interact(goBtn, 'click', [act.goto(stop.target)]);
    interact(goBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    addPressFeedback(goBtn);
    return card;
  });

  const panelStar = shape('star', { id: 'ext23-panel-star', name: '产出星芒', x: 506, y: 22, width: 48, height: 48, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(panelStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const outputPanel = group(
    [
      shape('roundRect', { id: 'ext23-panel-bg', name: '本章产出底板', x: 0, y: 0, width: 580, height: 544, radius: 26, fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 }, stroke: { color: MARIGOLD, width: 2, opacity: 1 } }),
      icon({ id: 'ext23-panel-icon', name: '产出图标', x: 28, y: 22, width: 50, height: 50, icon: 'trophy', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext23-panel-title', name: '产出标题', x: 92, y: 22, width: 360, height: 48, text: '本章产出', style: { fontSize: 27, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext23-out-1', name: '产出一', x: 28, y: 100, width: 524, height: 66, text: '① 一页复盘模板：目标—结果—原因—行动', padding: 14, radius: 16, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 19, fontWeight: 600, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext23-out-2', name: '产出二', x: 28, y: 180, width: 524, height: 66, text: '② 一套数据口径表：四个指标与数据来源', padding: 14, radius: 16, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 19, fontWeight: 600, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext23-out-3', name: '产出三', x: 28, y: 260, width: 524, height: 66, text: '③ 一份 2027 行动清单：负责人 + 截止时间', padding: 14, radius: 16, background: { type: 'solid', color: '#173E39', color2: '#173E39', angle: 0, opacity: 1 }, style: { fontSize: 19, fontWeight: 600, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext23-panel-quote', name: '复盘金句', x: 28, y: 360, width: 524, height: 150, text: '复盘的终点不是一份报告，\n而是下一次做得更好。', style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 700, color: MARIGOLD, lineHeight: 1.5, valign: 'middle' } }),
      panelStar,
    ],
    { id: 'ext23-panel', name: '本章产出面板', x: 1220, y: 236, width: 580, height: 544 },
  );
  animate(outputPanel, 'slideInRight', { startMode: 'delay', delay: 380, duration: 540 });

  const { footer, pageNo, prev, next } = extNav({
    num: '23',
    title: '方法沉淀',
    dark: true,
    prevLabel: '上一页：续约听证',
    prevTarget: 'ext22',
    nextLabel: '下一站：复盘四步',
    nextTarget: 'ext24',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 400 });

  add(p, kicker, title, lead, hot, ...stationCards, outputPanel, footer, pageNo, prev, next);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '最后进入第 7 章“方法沉淀”。一次好的复盘不能只停留在数据上，还要把方法留下来。这一章六站：复盘四步法、跨学科看增长、行业对照、30 秒电梯汇报、追问压力测试，以及收官行动清单。本章结束你会带走三样产出：一页复盘模板，目标—结果—原因—行动；一套数据口径表，四个指标与来源；一份 2027 行动清单，写清负责人和截止时间。复盘的终点不是一份报告，而是下一次做得更好。每张能力卡右侧都有按钮，可以直接跳到对应页面。',
    goal: '交代第 7 章“方法沉淀”的六站内容与三项产出，把整场复盘从“看数据”推进到“带走可复制的方法”。',
    points: [
      '六站顺序：复盘四步法（24）→ 跨学科看增长（25）→ 行业对照（26）→ 30 秒电梯汇报（27）→ 追问压力测试（28）→ 收官行动清单（29）。',
      '三项产出：一页复盘模板、一套数据口径表、一份带负责人和截止时间的行动清单。',
      '金句：复盘的终点不是一份报告，而是下一次做得更好。',
    ],
    question: '过去一年，哪一次复盘真正改变了你的做法？它留下了什么可复制的动作？',
    answer: '开放回答。关键看是否形成了“动作 + 负责人 + 验收标准”，并在下一次复盘中回看。',
    operation:
      '点击六张能力卡中的「去复盘 / 看物理 / 看行业 / 练汇报 / 去测试 / 去收官」按钮，直达第 24–29 页；点击右上角「本章产出」热点查看三项产出；按 F 全屏；点击「上一页：续约听证」回看第 22 页，点击「下一站：复盘四步」进入第 24 页。',
    transition: '第一站先来学复盘四步法：目标、结果、原因、规律，一步都不能少。',
  });
  return p;
}

// ---------- 第 24 页 · 复盘四步法 ----------
function reviewLoopPage(): Page {
  const p = page('ext24', '复盘四步法', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext24-kicker', 'METHOD / REVIEW LOOP', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext24-title', '复盘四步法：从事实到行动', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext24-lead', '点击顶部步骤条切换四步，再切换标签页看每一步的抓手、交付物与常见坑。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext24-status', '当前步骤：第 {{ar_step24 + 1}} 步 / 4', false, 124, 440);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const loopStar = shape('star', { id: 'ext24-star', name: '复盘星芒', x: 1744, y: 70, width: 44, height: 44, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(loopStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });

  const stepNode = stepper({
    id: 'ext24-stepper',
    name: '复盘四步法步骤条',
    x: 120,
    y: 232,
    width: 1680,
    height: 210,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ar_step24',
    steps: [
      { id: 'ext24-step-1', title: '回顾目标', desc: '对照年初承诺：营收 3.62 亿元、客户 2,860 家。', icon: 'target' },
      { id: 'ext24-step-2', title: '陈述结果', desc: '摆事实：营收 3.84 亿元、达成率 106%、留存 94.2%。', icon: 'chartBar' },
      { id: 'ext24-step-3', title: '分析原因', desc: '找差距：提价 +0.21 亿、新品 +0.34 亿、大客户 +1.12 亿。', icon: 'search' },
      { id: 'ext24-step-4', title: '总结规律', desc: '沉淀动作：续约前置、模板复用、交付弹性池 12 人。', icon: 'lightbulb' },
    ],
    style: {
      accent: PINE,
      doneColor: '#1F9D6B',
      lineColor: '#CBD7D3',
      titleColor: INK,
      descColor: MUTED_ON_LIGHT,
      cardBg: '#FFFFFF',
      borderColor: BORDER_LIGHT,
      titleSize: 20,
      descSize: 15,
      radius: 16,
    },
  });
  animate(stepNode, 'riseIn', { startMode: 'delay', delay: 240, duration: 540 });
  interact(stepNode, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const loopTabs = tabs({
    id: 'ext24-tabs',
    name: '复盘四步法要点标签页',
    x: 120,
    y: 470,
    width: 1000,
    height: 420,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext24-tab-1',
        label: '目标对齐',
        title: '第一步 · 回顾目标',
        body: '回看年初承诺：营收目标 3.62 亿元、客户 2,860 家、续约率 95% 以上。目标要可量化、有基准，避免复盘变成“讲故事”。\n交付物：年度目标备忘卡。',
        icon: 'target',
      },
      {
        id: 'ext24-tab-2',
        label: '事实呈现',
        title: '第二步 · 陈述结果',
        body: '只摆事实与数据：实际营收 3.84 亿元、达成 106%、付费客户 2,860 家、续约率 94.2%、NPS 71。\n交付物：一页数据事实表（注明口径与来源）。',
        icon: 'chartBar',
      },
      {
        id: 'ext24-tab-3',
        label: '归因分析',
        title: '第三步 · 分析原因',
        body: '拆解增量与差距：提价贡献 0.21 亿元、新品 0.34 亿元、大客户 1.12 亿元；同时看到交付周期与海外基数的约束。\n交付物：归因树与关键假设。',
        icon: 'search',
      },
      {
        id: 'ext24-tab-4',
        label: '规律沉淀',
        title: '第四步 · 总结规律',
        body: '把有效动作写成可复制的机制：续约前置 90 天、模板包复用、交付弹性池 12 人、数据口径三方会签。\n交付物：行动清单 + 负责人 + 截止时间。',
        icon: 'lightbulb',
      },
    ],
    style: {
      accent: PINE,
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      tabBg: '#E7EFEA',
      activeTabColor: PINE,
      tabColor: '#5A6D67',
      titleColor: INK,
      bodyColor: MUTED_ON_LIGHT,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
  });
  animate(loopTabs, 'slideInLeft', { startMode: 'delay', delay: 300, duration: 540 });
  interact(loopTabs, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const pitfallFlips = [
    {
      id: 'ext24-flip-1',
      y: 470,
      frontTitle: '常见坑：把复盘开成“批斗会”',
      frontBody: '追责式的复盘只会让人藏问题。点击翻面，看怎么做到对事不对人。',
      backTitle: '对事不对人',
      backBody: '先对齐目标，再摆事实，最后一起找原因；用数据与流程说话，不用“态度不好”代替分析。',
      accent: CORAL,
      backBg: CORAL,
      delay: 360,
    },
    {
      id: 'ext24-flip-2',
      y: 690,
      frontTitle: '常见坑：结论落不了地',
      frontBody: '复盘报告写得漂亮，却没有负责人和截止时间，等于没复盘。点击翻面。',
      backTitle: '每条结论都要落地',
      backBody: '写清负责人、截止时间和验收标准；下次复盘的第一件事，就是回看上次的行动清单。',
      accent: MINT,
      backBg: MINT,
      delay: 420,
    },
  ];
  const pitfallCards: FlipCardNode[] = pitfallFlips.map((cfg) => {
    const card = flip({
      id: cfg.id,
      name: `复盘避坑翻转卡：${cfg.frontTitle}`,
      x: 1160,
      y: cfg.y,
      width: 640,
      height: 202,
      radius: 22,
      titleSize: 22,
      bodySize: 16,
      hint: '',
      front: { title: cfg.frontTitle, body: cfg.frontBody, background: PINE_CARD, color: IVORY, accent: cfg.accent },
      back: { title: cfg.backTitle, body: cfg.backBody, background: cfg.backBg, color: INK, accent: PINE },
    });
    animate(card, 'riseIn', { startMode: 'delay', delay: cfg.delay, duration: 500 });
    interact(card, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    return card;
  });

  const note = t({
    id: 'ext24-note',
    name: '复盘口诀',
    x: 122,
    y: 902,
    width: 1200,
    height: 30,
    text: '口诀：目标—结果—原因—规律，四步走完再写行动。',
    style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' },
  });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 480, duration: 320 });

  const { footer, pageNo, prev, next } = extNav({
    num: '24',
    title: '复盘四步法',
    dark: false,
    prevLabel: '上一页：方法沉淀',
    prevTarget: 'ext23',
    nextLabel: '下一节：跨学科',
    nextTarget: 'ext25',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  add(p, kicker, title, lead, status, loopStar, stepNode, loopTabs, ...pitfallCards, note, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_step24', '0')]);
  interact(p, 'keyDown', [act.setVar('ar_step24', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '复盘四步法，第一步回顾目标：年初承诺营收 3.62 亿元、客户 2,860 家、续约率 95% 以上；第二步陈述结果，只摆事实：实际营收 3.84 亿元、达成 106%、付费客户 2,860 家、留存 94.2%、NPS 71；第三步分析原因：提价贡献 0.21 亿元、新品 0.34 亿元、大客户 1.12 亿元，同时看到交付周期与海外基数的约束；第四步总结规律：把有效动作写成可复制的机制——续约前置 90 天、模板包复用、交付弹性池 12 人、数据口径三方会签。点顶部步骤条会高亮对应步骤并更新右上角“第 x / 4 步”；下方标签页可切换每一步的交付物；右侧两张翻转卡提醒两个常见坑：别开成批斗会、结论要落地。',
    goal: '掌握“回顾目标—陈述结果—分析原因—总结规律”四步复盘法，知道每一步的交付物与常见坑，并能把它用到自己的岗位上。',
    points: [
      '第一步 回顾目标：3.62 亿元目标、2,860 家客户、续约率 95% 以上；交付物是年度目标备忘卡。',
      '第二步 陈述结果：3.84 亿元、达成 106%、留存 94.2%、NPS 71；只摆事实，注明口径来源。',
      '第三步 分析原因：提价 0.21 亿 + 新品 0.34 亿 + 大客户 1.12 亿；交付物是归因树与关键假设。',
      '第四步 总结规律：续约前置 90 天、模板包复用、交付弹性池 12 人、口径三方会签；交付物是行动清单。',
    ],
    question: '为什么“陈述结果”这一步要只摆事实、不做评价？',
    answer: '事实与评价混在一起会引发防御与争论；先把目标与结果的对齐做扎实，后面的归因才有共同基础。',
    operation:
      '点击顶部步骤条切换四步（变量 ar_step24 实时写入，右上角显示当前步骤）；点击标签页切换「目标对齐 / 事实呈现 / 归因分析 / 规律沉淀」查看抓手与交付物；点击右侧两张翻转卡查看避坑要点（双击播提示音）；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '四步法走完，下一站第 25 页我们借物理学的四个概念，重新看一遍增长。',
  });
  return p;
}

// ---------- 第 25 页 · 跨学科：用物理思维看增长 ----------
function growthPhysicsPage(): Page {
  const p = page('ext25', '跨学科看增长', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext25-kicker', 'CROSS-DISCIPLINE / GROWTH PHYSICS', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext25-title', '跨学科：用物理思维看增长', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext25-lead', '惯性、加速度、阻力与杠杆——换一副“物理眼镜”，看清增长背后的力。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const concepts = [
    { id: 'ext25-card-1', x: 120, y: 232, icon: 'shield', accent: MINT, tag: '惯性 = m · v', title: '惯性 · 客户基本盘', body: '2,860 家付费客户与 94.2% 留存率，是营收的“惯性”：不动它，也能稳住约 3.6 亿元基本盘。' },
    { id: 'ext25-card-2', x: 660, y: 232, icon: 'zap', accent: MARIGOLD, tag: 'a = Δv / Δt', title: '加速度 · 同比增速', body: '营收从 3.13 亿元增至 3.84 亿元，同比 +22.6%，相当于给增长加了 0.71 亿元的“加速度”。' },
    { id: 'ext25-card-3', x: 120, y: 484, icon: 'warning', accent: CORAL, tag: '阻力 · 交付瓶颈', title: '阻力 · 交付瓶颈', body: '交付弹性池仅 12 人，新业务放量越快，交付、实施与回款越容易成为“阻力”。' },
    { id: 'ext25-card-4', x: 660, y: 484, icon: 'layers', accent: MINT, tag: '杠杆 · F₁·L₁ = F₂·L₂', title: '杠杆 · 模板复用', body: '一套行业模板包复制到 8 个行业：一次投入、多次复用，这就是软件业务的“杠杆”。' },
  ];
  const conceptCards: SceneNode[] = concepts.map((item, index) => {
    const card = group(
      [
        shape('roundRect', { id: `${item.id}-bg`, name: '物理概念底板', x: 0, y: 0, width: 520, height: 232, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 145, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
        shape('rect', { id: `${item.id}-bar`, name: '概念强调条', x: 26, y: 24, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 } }),
        icon({ id: `${item.id}-icon`, name: '概念图标', x: 26, y: 42, width: 50, height: 50, icon: item.icon, color: item.accent, strokeWidth: 2 }),
        t({ id: `${item.id}-title`, name: '概念标题', x: 90, y: 40, width: 404, height: 42, text: item.title, style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
        t({ id: `${item.id}-tag`, name: '物理公式标签', x: 90, y: 82, width: 404, height: 26, text: item.tag, style: { fontSize: 16, fontWeight: 600, color: item.accent, letterSpacing: 1, valign: 'middle' } }),
        t({ id: `${item.id}-body`, name: '经营类比说明', x: 26, y: 120, width: 468, height: 96, text: item.body, style: { fontSize: 18, color: MUTED_ON_DARK, lineHeight: 1.55, wrap: true, valign: 'top' } }),
      ],
      { id: item.id, name: `物理概念卡：${item.title}`, x: item.x, y: item.y, width: 520, height: 232 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 220 + index * 80, duration: 520 });
    return card;
  });

  const leverSlider = slider({
    id: 'ext25-lever',
    name: '模板复用行业数滑块',
    x: 24,
    y: 96,
    width: 552,
    height: 96,
    label: '模板复用行业数',
    min: 1,
    max: 10,
    step: 1,
    value: 4,
    unit: ' 个行业',
    decimals: 0,
    showValue: true,
    variableName: 'ar_lever25',
    syncFromVariable: true,
    trackColor: '#244842',
    fillColor: MARIGOLD,
    thumbColor: CORAL,
    textColor: IVORY,
    fontSize: 20,
  });
  const leverRunBtn = btn({
    id: 'ext25-run',
    name: '评估杠杆按钮',
    x: 26,
    y: 338,
    width: 220,
    height: 54,
    label: '评估杠杆',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 27, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  const leverResetBtn = btn({
    id: 'ext25-reset',
    name: '重置杠杆按钮',
    x: 266,
    y: 338,
    width: 180,
    height: 54,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...darkGhostBtn, fontSize: 20, paddingX: 16 },
  });
  const leverPanel = group(
    [
      shape('roundRect', { id: 'ext25-panel-bg', name: '杠杆实验底板', x: 0, y: 0, width: 600, height: 484, radius: 26, fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 }, stroke: { color: MARIGOLD, width: 2, opacity: 1 } }),
      icon({ id: 'ext25-panel-icon', name: '杠杆实验图标', x: 26, y: 18, width: 44, height: 44, icon: 'layers', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext25-panel-title', name: '杠杆实验标题', x: 82, y: 18, width: 440, height: 44, text: '杠杆实验：模板复用', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext25-panel-hint', name: '杠杆实验说明', x: 26, y: 60, width: 548, height: 28, text: '一次模板研发投入 60 万元；看复用到不同行业时，单行业成本怎么降。', style: { fontSize: 16, color: MUTED_ON_DARK, valign: 'middle' } }),
      leverSlider,
      t({ id: 'ext25-formula', name: '杠杆公式动态文本', x: 26, y: 198, width: 548, height: 44, text: '单行业成本 ≈ 60 ÷ {{ar_lever25}} = {{round(60 / ar_lever25, 1)}} 万元', style: { fontSize: 24, fontWeight: 700, color: MINT, valign: 'middle' } }),
      t({ id: 'ext25-note', name: '杠杆判断动态文本', x: 26, y: 248, width: 548, height: 68, text: '{{ar_lever_note|拖动滑块，看看复用次数的威力}}', style: { fontSize: 19, fontWeight: 600, color: IVORY, lineHeight: 1.5, wrap: true, valign: 'middle' } }),
      leverRunBtn,
      leverResetBtn,
      t({ id: 'ext25-panel-foot', name: '杠杆脚注', x: 26, y: 410, width: 548, height: 30, text: '复用行业数 ≥ 6 时，单行业成本降到 10 万元以下。', style: { fontSize: 16, color: FAINT_ON_DARK, valign: 'middle' } }),
    ],
    { id: 'ext25-panel', name: '杠杆实验面板', x: 1200, y: 232, width: 600, height: 484 },
  );
  animate(leverPanel, 'slideInRight', { startMode: 'delay', delay: 340, duration: 540 });
  animate(leverRunBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 380 });
  animate(leverResetBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 380 });

  const whyHot = hotspot({
    id: 'ext25-hot',
    name: '物理类比说明热点',
    x: 1604,
    y: 18,
    width: 52,
    height: 52,
    label: '为什么用物理类比',
    tip: '物理概念帮我们抓住经营中的“力”：惯性是基本盘，加速度是增速，阻力是瓶颈，杠杆是复用；类比用于理解逻辑，不替代财务模型。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(whyHot, 'click', [act.audio('annual-audio-chime', false)]);
  const stripStar = shape('star', { id: 'ext25-star', name: '跨学科星芒', x: 24, y: 22, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(stripStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const formulaStrip = group(
    [
      shape('roundRect', { id: 'ext25-strip-bg', name: '增长公式底板', x: 0, y: 0, width: 1680, height: 184, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
      stripStar,
      t({ id: 'ext25-strip-formula', name: '增长物理公式', x: 70, y: 26, width: 1580, height: 74, text: '增长 = 惯性（留存）× 加速度（增速）− 阻力（交付）+ 杠杆（复用）', style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: IVORY, align: 'center', valign: 'middle' } }),
      t({ id: 'ext25-strip-note', name: '物理类比脚注', x: 70, y: 114, width: 1580, height: 36, text: '物理类比只用于帮助理解经营逻辑，不替代财务模型；每个概念都要回到可测量的数字。', style: { fontSize: 18, color: FAINT_ON_DARK, align: 'center', valign: 'middle' } }),
      whyHot,
    ],
    { id: 'ext25-strip', name: '增长物理公式条', x: 120, y: 736, width: 1680, height: 184 },
  );
  animate(formulaStrip, 'riseIn', { startMode: 'delay', delay: 460, duration: 540 });

  interact(leverRunBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.branch(
      when('ar_lever25', 'gte', '6'),
      [act.setVar('ar_lever_note', '规模化复用：单行业成本降到 10 万元以下，杠杆效应显现。')],
      [act.setVar('ar_lever_note', '复用不足：单行业成本仍在 10 万元以上，先把模板打磨好、再扩行业。')],
    ),
  ]);
  interact(leverRunBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(leverRunBtn);
  interact(leverResetBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.setVar('ar_lever25', '4'),
    act.setVar('ar_lever_note', '拖动滑块，看看复用次数的威力'),
    act.resetPage(),
  ]);
  addPressFeedback(leverResetBtn);

  const { footer, pageNo, prev, next } = extNav({
    num: '25',
    title: '跨学科看增长',
    dark: true,
    prevLabel: '上一页：复盘四步',
    prevTarget: 'ext24',
    nextLabel: '下一节：行业对照',
    nextTarget: 'ext26',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 640, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 700, duration: 400 });

  add(p, kicker, title, lead, ...conceptCards, leverPanel, formulaStrip, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_lever25', '4'),
    act.setVar('ar_lever_note', '拖动滑块，看看复用次数的威力'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('ar_lever25', '4'),
    act.setVar('ar_lever_note', '拖动滑块，看看复用次数的威力'),
    act.resetPage(),
  ], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们换一副“物理眼镜”看增长。第一，惯性：2,860 家付费客户和 94.2% 留存率是营收的基本盘，不动它也能稳住约 3.6 亿元。第二，加速度：营收从 3.13 亿元到 3.84 亿元，同比 +22.6%，相当于加了 0.71 亿元的加速度。第三，阻力：交付弹性池只有 12 人，新业务放量越快，交付、实施与回款越容易成为阻力。第四，杠杆：一套行业模板包复制到 8 个行业，一次投入多次复用。请拖动右侧滑块，把复用行业数从 4 调到 6 或 8，公式里的单行业成本立刻从 15 万元降到 10 万元、7.5 万元；点「评估杠杆」会给出判断。底部公式条提醒：类比只用于理解逻辑，每个概念都要回到可测量的数字。',
    goal: '跨学科迁移物理中的惯性、加速度、阻力与杠杆四个概念，理解增长的结构与约束，并能用“杠杆实验”量化模板复用的价值。',
    points: [
      '惯性：客户基本盘与留存率；加速度：同比增速与增量；阻力：交付与实施瓶颈；杠杆：模板复用。',
      '杠杆实验：一次模板研发投入 60 万元，复用 N 个行业时单行业成本 ≈ 60 ÷ N 万元；N=4 时 15 万元，N=8 时 7.5 万元。',
      '复用行业数 ≥ 6 时，单行业成本降到 10 万元以下，杠杆效应显现。',
      '物理类比只用于帮助理解经营逻辑，不替代财务模型。',
    ],
    question: '如果“交付能力”是阻力，2027 年应该扩大阻力还是减小阻力？请举一个可执行的动作。',
    answer: '应减小阻力：如把交付弹性池扩至 12 人、把模板与组件复用率提高、提前 90 天锁定实施排期，降低新增业务的交付摩擦。',
    operation:
      '拖动右侧「模板复用行业数」滑块，观察单行业成本与经营判断动态文本变化；点击「评估杠杆」按复用行业数触发 branch 判断并播放提示音；点击「重置」或按 R 恢复为 4 个行业；点击底部「为什么用物理类比」热点查看说明；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '物理视角看完了，下一站第 26 页「行业对照」——看看不同行业的复盘都在盯什么指标。',
  });
  return p;
}

// ---------- 第 26 页 · 行业对照 ----------
function industryBenchmarkPage(): Page {
  const p = page('ext26', '行业对照', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext26-kicker', 'BENCHMARK / CROSS-INDUSTRY', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext26-title', '行业对照：四个行业各自盯什么？', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext26-lead', '切换左侧行业标签，对照核心指标、增长抓手与复盘提醒，再用迁移卡带走可借鉴的动作。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const hintTop = t({
    id: 'ext26-hint-top',
    name: '切换提示',
    x: 1180,
    y: 124,
    width: 620,
    height: 36,
    text: '点击左侧标签切换行业 · 右侧翻转卡可翻面',
    style: { fontSize: 20, fontWeight: 600, color: PINE, align: 'right', valign: 'middle' },
  });
  animate(hintTop, 'fadeIn', { startMode: 'delay', delay: 200, duration: 380 });

  const industryTabs = tabs({
    id: 'ext26-tabs',
    name: '四个行业对照标签页',
    x: 120,
    y: 232,
    width: 840,
    height: 560,
    activeIndex: 0,
    layout: 'left',
    items: [
      {
        id: 'ext26-tab-1',
        label: 'SaaS',
        title: 'SaaS · 订阅制软件',
        body: '盯：续约率（NRR / GRR）、获客成本回本周期、客户健康分。\n增长抓手：续约前置 + 增购模块 + 客单价提升。\n复盘提醒：别只看新增 ARR，净留存才是复利来源。',
        icon: 'cloud',
      },
      {
        id: 'ext26-tab-2',
        label: '制造',
        title: '制造 · 设备与产能',
        body: '盯：产能利用率、良率、交付周期、订单准时交付率。\n增长抓手：排产优化、产线效率、设备运维服务化。\n复盘提醒：先看瓶颈工序，别被平均利用率骗了。',
        icon: 'settings',
      },
      {
        id: 'ext26-tab-3',
        label: '零售',
        title: '零售 · 门店与渠道',
        body: '盯：同店增长、坪效、客单价、库存周转天数。\n增长抓手：选址模型、会员复购、爆品与连带率。\n复盘提醒：同店增长拆清“客流 × 转化 × 客单”。',
        icon: 'home',
      },
      {
        id: 'ext26-tab-4',
        label: '教育',
        title: '教育 · 课程与服务',
        body: '盯：续费率、完课率、转介绍率、师资成本占比。\n增长抓手：续报前置、课程产品化、口碑转介绍。\n复盘提醒：完课率是续费率的先行指标。',
        icon: 'graduationCap',
      },
    ],
    style: {
      accent: PINE,
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      tabBg: '#E7EFEA',
      activeTabColor: PINE,
      tabColor: '#5A6D67',
      titleColor: INK,
      bodyColor: MUTED_ON_LIGHT,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 19,
      titleSize: 26,
      tabSize: 20,
    },
  });
  animate(industryTabs, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 540 });
  interact(industryTabs, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const benchTable = table({
    id: 'ext26-table',
    name: '四个行业关键指标对照表',
    x: 1000,
    y: 232,
    width: 800,
    height: 300,
    columns: ['行业', '核心指标', '增长抓手', '复盘提醒'],
    rows: [
      ['SaaS', '续约率 / NRR', '续约前置 + 增购', '别只看新增 ARR'],
      ['制造', '产能利用率 / 良率', '排产优化 + 服务化', '先看瓶颈工序'],
      ['零售', '同店增长 / 坪效', '会员复购 + 爆品', '客流 × 转化 × 客单'],
      ['教育', '续费率 / 完课率', '续报前置 + 口碑', '完课率是先行指标'],
    ],
    columnWeights: [0.62, 1.2, 1.3, 1.35],
    style: {
      headerBg: PINE,
      headerColor: IVORY,
      rowBg: '#FFFFFF',
      altRowBg: '#EDF2EE',
      borderColor: BORDER_LIGHT,
      borderWidth: 1,
      textColor: INK,
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 10,
      rowHeight: 56,
      headerHeight: 52,
      radius: 18,
      align: 'left',
    },
  });
  animate(benchTable, 'riseIn', { startMode: 'delay', delay: 320, duration: 520 });

  const migrateFlip = flip({
    id: 'ext26-flip',
    name: '行业迁移练习翻转卡',
    x: 1000,
    y: 548,
    width: 800,
    height: 196,
    radius: 22,
    titleSize: 23,
    bodySize: 17,
    hint: '',
    front: {
      title: '迁移练习：哪个行业的打法最像我们？',
      body: '我们按年订阅收费、客户续约决定基本盘。点击翻面，看跨行业迁移清单。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '可迁移的三件事',
      body: '① 续约前置 90 天（学 SaaS）；② 会员复购与连带率（学零售）；③ 用瓶颈工序思维找交付卡点（学制造）。',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  animate(migrateFlip, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });
  interact(migrateFlip, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const migrateHot = hotspot({
    id: 'ext26-hot',
    name: '迁移提醒热点',
    x: 700,
    y: 10,
    width: 52,
    height: 52,
    label: '迁移提醒',
    tip: '跨行业借鉴要谨慎：先对齐客户与收费模式，再迁移打法，不要照搬指标定义。',
    color: CORAL,
    labelColor: MUTED_ON_LIGHT,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(migrateHot, 'click', [act.audio('annual-audio-chime', false)]);
  const migrateStar = shape('star', { id: 'ext26-star', name: '迁移星芒', x: 650, y: 16, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(migrateStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const migrateCard = group(
    [
      shape('roundRect', { id: 'ext26-migrate-bg', name: '迁移卡底板', x: 0, y: 0, width: 800, height: 148, radius: 22, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 20, offsetX: 0, offsetY: 8, opacity: 0.07 } }),
      icon({ id: 'ext26-migrate-icon', name: '迁移图标', x: 24, y: 12, width: 42, height: 42, icon: 'refresh', color: PINE, strokeWidth: 2 }),
      t({ id: 'ext26-migrate-title', name: '迁移卡标题', x: 74, y: 12, width: 520, height: 38, text: '跨行业迁移：能抄的三件事', style: { fontSize: 22, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext26-migrate-1', name: '迁移一', x: 26, y: 54, width: 748, height: 26, text: '① 续约前置 90 天：合同到期前 90 天启动续约沟通（学 SaaS）', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext26-migrate-2', name: '迁移二', x: 26, y: 82, width: 748, height: 26, text: '② 会员复购与连带率：把增购做成标准动作（学零售）', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext26-migrate-3', name: '迁移三', x: 26, y: 110, width: 748, height: 26, text: '③ 瓶颈工序思维：先补交付短板，再谈放量（学制造）', style: { fontSize: 17, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      migrateStar,
      migrateHot,
    ],
    { id: 'ext26-migrate', name: '跨行业迁移卡', x: 1000, y: 756, width: 800, height: 148 },
  );
  animate(migrateCard, 'riseIn', { startMode: 'delay', delay: 440, duration: 500 });

  const { footer, pageNo, prev, next } = extNav({
    num: '26',
    title: '行业对照',
    dark: false,
    prevLabel: '上一页：跨学科',
    prevTarget: 'ext25',
    nextLabel: '下一节：电梯汇报',
    nextTarget: 'ext27',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  add(p, kicker, title, lead, hintTop, industryTabs, benchTable, migrateFlip, migrateCard, footer, pageNo, prev, next);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做行业对照。左侧四个标签：SaaS 行业盯续约率（NRR / GRR）、获客成本回本周期和客户健康分，增长靠续约前置、增购与客单价，复盘时别只看新增 ARR；制造行业盯产能利用率、良率、交付周期与准时交付率，增长靠排产优化与设备运维服务化，复盘时要先找瓶颈工序，别被平均利用率骗了；零售行业盯同店增长、坪效、客单价与库存周转，复盘时把同店增长拆成“客流 × 转化 × 客单”；教育行业盯续费率、完课率、转介绍率与师资成本，完课率是续费率的先行指标。右侧表格可以横向对照，下面的翻转卡请大家点开：我们可以向 SaaS 学续约前置 90 天，向零售学会员复购与连带率，向制造学瓶颈工序思维。',
    goal: '通过 SaaS、制造、零售、教育四个行业的指标对照，理解不同商业模式的关键指标与增长抓手，并能把可迁移的打法带回本次复盘。',
    points: [
      'SaaS：续约率 / NRR、回本周期、健康分；抓手是续约前置 + 增购；别只看新增 ARR。',
      '制造：产能利用率、良率、交付周期；抓手是排产优化 + 服务化；先看瓶颈工序。',
      '零售：同店增长、坪效、客单价、周转天数；抓手是会员复购 + 爆品；拆清客流 × 转化 × 客单。',
      '教育：续费率、完课率、转介绍率；抓手是续报前置 + 口碑；完课率是先行指标。',
    ],
    question: '四个行业里，哪一个的“先行指标”最像我们 SaaS 的续约率？为什么？',
    answer: '教育行业的完课率：完课率低，续费率必然承压；正如 SaaS 的客户健康分低，续约率就会下降。先行指标能提前 1–2 个季度预警。',
    operation:
      '点击左侧四个行业标签（SaaS / 制造 / 零售 / 教育）切换查看核心指标、增长抓手与复盘提醒；查看右侧四行对照表；点击「迁移练习」翻转卡查看可迁移的三件事（双击播提示音）；点击「迁移提醒」热点查看跨行业借鉴注意事项；按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '行业看完了，下一站第 27 页「电梯汇报演练」——30 秒，把一年讲成三句话。',
  });
  return p;
}

// ---------- 第 27 页 · 30 秒电梯汇报演练 ----------
function elevatorPitchPage(): Page {
  const p = page('ext27', '电梯汇报演练', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext27-kicker', 'PITCH / ELEVATOR 30S', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext27-title', '电梯汇报：30 秒讲完一年', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext27-lead', '先做左侧选择题，再把右边三句话补全，最后点「校验汇报」看你的 30 秒电梯稿是否成立。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const timerLabel = t({
    id: 'ext27-timer-label',
    name: '计时器标签',
    x: 1310,
    y: 62,
    width: 190,
    height: 30,
    text: '30 秒电梯挑战',
    style: { fontSize: 18, fontWeight: 600, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 180, duration: 360 });
  const clock = timer({
    id: 'ext27-timer',
    name: '30 秒倒计时',
    x: 1520,
    y: 62,
    width: 280,
    height: 124,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '电梯到了！',
    style: { color: IVORY, bg: '#12332F', borderColor: PINE_LINE, accent: MARIGOLD, fontSize: 36, radius: 20 },
  });
  animate(clock, 'zoomIn', { startMode: 'delay', delay: 220, duration: 460 });

  const pitchQuiz = quiz({
    id: 'ext27-quiz',
    name: '电梯汇报选择题',
    x: 120,
    y: 224,
    width: 840,
    height: 448,
    prefix: '电梯汇报 · 选择题',
    question: '向董事会做 30 秒电梯汇报，第一句话最应该说什么？',
    options: [
      { id: 'ext27-opt-1', text: '先说结论：2026 年营收 3.84 亿元、达成 106%，并给出 2027 年建议', correct: true },
      { id: 'ext27-opt-2', text: '先讲背景：从三年前的三年战略规划开始讲起', correct: false },
      { id: 'ext27-opt-3', text: '先列过程：今年我们一共开了 48 次项目周会', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_pitch27',
    explanation: '电梯汇报遵循“结论—依据—请求”：第一句给结论（结果 + 达成率），第二句给依据（三个数字），第三句给请求（需要什么决策或资源）。背景与过程只在被追问时展开。',
    correctText: '正确：先给结论，再给依据，最后给请求。',
    wrongText: '再想想：30 秒里，听众最想先听到结论。',
    style: {
      questionColor: IVORY,
      textColor: '#E1ECFA',
      cardBg: PINE_CARD,
      cardBorder: PINE_LINE,
      optionBg: '#12332F',
      optionHoverBg: '#1A443E',
      accent: MARIGOLD,
      correctColor: '#34D399',
      wrongColor: '#F87171',
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
  });
  animate(pitchQuiz, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 540 });
  interact(pitchQuiz, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const pitchBlank = fillBlank({
    id: 'ext27-fill',
    name: '电梯稿三句话数字填空',
    x: 1000,
    y: 224,
    width: 800,
    height: 448,
    prefix: '电梯汇报 · 三句话补全',
    question: '补全 30 秒电梯稿里的三个数字：',
    blanks: [
      { id: 'ext27-blank-1', label: '2026 年营收（亿元）', placeholder: '如 3.84', answers: ['3.84', '3.84 亿', '3.84亿元', '3.84 亿元'], width: 130 },
      { id: 'ext27-blank-2', label: '营收同比增速（%）', placeholder: '如 22.6', answers: ['22.6', '22.6%', '22.6％'], width: 130 },
      { id: 'ext27-blank-3', label: '年度目标达成率（%）', placeholder: '如 106', answers: ['106', '106%', '106％'], width: 130 },
    ],
    explanation: '30 秒电梯稿：2026 年营收 3.84 亿元、同比 +22.6%、达成率 106%；增量来自大客户与新品；2027 年请求批准续约前置与交付弹性池两项资源。',
    correctText: '三数皆准！你的 30 秒稿有了坚实的依据。',
    wrongText: '数字还有问题，回顾第 2 页的年度成绩单。',
    variableName: 'ar_pitch_fill',
    style: {
      questionColor: IVORY,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      inputBg: '#F2F6F3',
      inputBorder: '#C9D6D1',
      focusColor: PINE,
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
  });
  animate(pitchBlank, 'slideInRight', { startMode: 'delay', delay: 320, duration: 540 });
  interact(pitchBlank, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);

  const verifyBtn = btn({
    id: 'ext27-verify',
    name: '校验汇报按钮',
    x: 580,
    y: 172,
    width: 230,
    height: 50,
    label: '校验汇报',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MARIGOLD, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 25, borderColor: MARIGOLD, borderWidth: 0, paddingX: 16 },
  });
  interact(verifyBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.branch(
      when('ar_pitch27', 'eq', 'correct'),
      [
        act.branch(
          when('ar_pitch_fill', 'eq', 'correct'),
          [act.show('ext27-sparkles', 'none'), act.audio('annual-audio-sparkle', false)],
          [],
        ),
      ],
      [],
    ),
  ]);
  interact(verifyBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
  addPressFeedback(verifyBtn);

  const pitchHot = hotspot({
    id: 'ext27-hot',
    name: '电梯汇报公式热点',
    x: 760,
    y: 12,
    width: 48,
    height: 48,
    label: '汇报公式',
    tip: '结论—依据—请求：30 秒只讲三句话，每句话一个数字；被追问时再展开背景与过程。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(pitchHot, 'click', [act.audio('annual-audio-chime', false)]);

  const pitchIcon = icon({ id: 'ext27-formula-icon', name: '汇报图标', x: 28, y: 18, width: 40, height: 40, icon: 'message', color: MARIGOLD, strokeWidth: 2 });
  animate(pitchIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const pitchCard = group(
    [
      shape('roundRect', { id: 'ext27-formula-bg', name: '电梯稿模板底板', x: 0, y: 0, width: 840, height: 246, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 150, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
      pitchIcon,
      t({ id: 'ext27-formula-title', name: '模板标题', x: 80, y: 18, width: 420, height: 40, text: '30 秒电梯稿：三句话模板', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext27-line-1', name: '电梯稿第一句', x: 28, y: 64, width: 784, height: 32, text: '① 结论：2026 年营收 3.84 亿元，达成率 106%。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext27-line-2', name: '电梯稿第二句', x: 28, y: 98, width: 784, height: 32, text: '② 依据：同比 +22.6%，大客户与新品贡献主要增量。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext27-line-3', name: '电梯稿第三句', x: 28, y: 132, width: 784, height: 32, text: '③ 请求：2027 年批准续约前置与交付弹性池两项资源。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({
        id: 'ext27-eval',
        name: '电梯稿即时评价动态文本',
        x: 28,
        y: 176,
        width: 530,
        height: 52,
        text: "{{if(ar_pitch27 == 'correct' && ar_pitch_fill == 'correct', '汇报成立！结论、依据、请求三句话都已就位。', if(ar_pitch27 == 'wrong' || ar_pitch_fill == 'wrong', '还有环节没答对：第一句先给结论，再把三个数字填准。', '完成上方两题后，这里会显示你的 30 秒稿评价。'))}}",
        style: { fontSize: 17, fontWeight: 600, color: MINT, lineHeight: 1.4, valign: 'middle', wrap: true },
      }),
      verifyBtn,
      pitchHot,
    ],
    { id: 'ext27-formula', name: '电梯稿模板卡', x: 120, y: 684, width: 840, height: 246 },
  );
  animate(pitchCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 520 });
  animate(verifyBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 380 });
  animate(pitchHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 380 });

  const endingFlip = flip({
    id: 'ext27-flip',
    name: '汇报收尾翻转卡',
    x: 1000,
    y: 684,
    width: 800,
    height: 246,
    radius: 24,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面看收尾',
    front: {
      title: '如果只剩 10 秒，怎么收尾？',
      body: '电梯门要开了，最后一句话决定对方记住什么。点击翻面。',
      background: PINE_CARD,
      color: IVORY,
      accent: MARIGOLD,
    },
    back: {
      title: '最后一句话给“请求”',
      body: '把请求说具体：需要谁、在什么时间、批准什么资源（如续约前置与交付弹性池）。\n没有请求的汇报，只是一份播报。',
      background: MARIGOLD,
      color: INK,
      accent: PINE,
    },
  });
  animate(endingFlip, 'slideInRight', { startMode: 'delay', delay: 460, duration: 520 });
  interact(endingFlip, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const sparkles = effect({
    id: 'ext27-sparkles',
    name: '汇报成立星光特效',
    x: 120,
    y: 210,
    width: 1680,
    height: 700,
    kind: 'sparkles',
    colors: [MARIGOLD, MINT, CORAL, IVORY],
    count: 46,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '27',
    title: '电梯汇报',
    dark: true,
    prevLabel: '上一页：行业对照',
    prevTarget: 'ext26',
    nextLabel: '下一节：追问测试',
    nextTarget: 'ext28',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 580, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 580, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 580, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 640, duration: 400 });

  add(p, kicker, title, lead, timerLabel, clock, pitchQuiz, pitchBlank, pitchCard, endingFlip, sparkles, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_pitch27', ''),
    act.setVar('ar_pitch_fill', ''),
    act.hide('ext27-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('ar_pitch27', ''), act.setVar('ar_pitch_fill', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页练 30 秒电梯汇报。先看左边选择题：向董事会做 30 秒电梯汇报，第一句话应该先说结论——2026 年营收 3.84 亿元、达成率 106%，并给出 2027 年建议；背景、过程和困难都留到追问时再讲。右边填空补全三句话里的三个数字：营收 3.84 亿元、同比增速 22.6%、目标达成率 106%。做完点「校验汇报」，两题都对会点亮星光。下方模板给出完整的 30 秒稿：第一句结论，第二句依据（大客户与新品贡献主要增量），第三句请求（2027 年批准续约前置与交付弹性池两项资源）。右上角计时器可以开 30 秒倒计时，试着一口气讲完；翻转卡提醒我们：没有请求的汇报，只是一份播报。',
    goal: '掌握“结论—依据—请求”的 30 秒电梯汇报结构，能在 30 秒内用三个数字讲清 2026 年成绩并给出明确的 2027 年请求。',
    points: [
      '第一句给结论（3.84 亿元、达成率 106%），不要先讲背景与过程。',
      '三个必记数字：营收 3.84 亿元、同比 +22.6%、达成率 106%。',
      '三句话结构：结论 → 依据（大客户与新品）→ 请求（续约前置与交付弹性池两项资源）。',
      '点「校验汇报」：两题全对触发星光；右上角 30 秒倒计时可练习限时表达。',
    ],
    question: '如果董事会只给你 10 秒追问“为什么值得批准这两项资源”，你怎么答？',
    answer: '“续约前置 90 天守住 94.2% 的续约率，交付弹性池 12 人避免交付成为增长阻力；两项资源对应 2027 年 4.68 亿元目标中约 60% 的续约与增购增量。”',
    operation:
      '点击右上角计时器开始 30 秒倒计时；在左侧选择题中选择第一句话的最佳说法；在右侧补充三个数字并点「检查答案」；点击「校验汇报」校验双题并触发星光；点击「汇报收尾」翻转卡看如何给请求（双击播提示音）；点击「汇报公式」热点查看要点；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一节。',
    transition: '30 秒汇报练完了，下一站第 28 页「追问压力测试」——六个董事会式追问，看看你扛不扛得住。',
  });
  return p;
}

// ---------- 第 28 页 · 追问压力测试 ----------
function pressureTestPage(): Page {
  const p = page('ext28', '追问压力测试', { type: 'solid', color: IVORY, color2: '#E7EFE9', angle: 135 });

  const kicker = extKicker('ext28-kicker', 'STRESS TEST / Q&A DRILL', false);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext28-title', '追问压力测试：六个董事会式追问', false);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext28-lead', '先自测六张追问卡：能用一句话答上来吗？再完成左下选择题，检验你的应答原则。', false);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });

  const pressureQuiz = quiz({
    id: 'ext28-quiz',
    name: '追问应答原则选择题',
    x: 120,
    y: 232,
    width: 780,
    height: 460,
    prefix: '追问应答 · 选择题',
    question: '被董事会追问“利润率为什么没跟上”，哪种应答最稳妥？',
    options: [
      { id: 'ext28-opt-1', text: '先承认差距，用数字解释成本上升原因，并给出 2027 年改善动作', correct: true },
      { id: 'ext28-opt-2', text: '把问题归因于行业普遍现象，强调竞争对手利润率也不高', correct: false },
      { id: 'ext28-opt-3', text: '承诺明年一定大幅提升利润率，具体措施会后再说', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ar_pressure28',
    explanation: '压力追问下最稳妥的是“承认差距 + 数字解释 + 给出行动”：先承认利润率未同步提升，再解释交付与客户成功团队扩充带来的短期成本上升，最后给出 2027 年的改善动作与目标。归因行业或空头承诺都会失去信任。',
    correctText: '正确：承认差距、用数字解释、给出行动。',
    wrongText: '再想想：推给行业或空头承诺，都过不了董事会这一关。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: BORDER_LIGHT,
      optionBg: '#F2F6F3',
      optionHoverBg: '#E7EFEA',
      accent: PINE,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
  });
  animate(pressureQuiz, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 520 });
  interact(pressureQuiz, 'doubleClick', [act.audio('annual-audio-chime', false)]);

  const principleHot = hotspot({
    id: 'ext28-hot',
    name: '追问应答提醒热点',
    x: 700,
    y: 14,
    width: 52,
    height: 52,
    label: '应答提醒',
    tip: '被追问时不要防御：先复述问题确认理解，再用“结论 + 数字 + 行动”三段回答；答不上来的，承诺会后给出数据与时间。',
    color: CORAL,
    labelColor: MUTED_ON_LIGHT,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(principleHot, 'click', [act.audio('annual-audio-chime', false)]);
  const principleStar = shape('star', { id: 'ext28-star', name: '应答星芒', x: 650, y: 20, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(principleStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const principleCard = group(
    [
      shape('roundRect', { id: 'ext28-principle-bg', name: '应答三原则底板', x: 0, y: 0, width: 780, height: 222, radius: 24, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE, blur: 22, offsetX: 0, offsetY: 8, opacity: 0.07 } }),
      icon({ id: 'ext28-principle-icon', name: '三原则图标', x: 24, y: 16, width: 44, height: 44, icon: 'shield', color: PINE, strokeWidth: 2 }),
      t({ id: 'ext28-principle-title', name: '三原则标题', x: 80, y: 16, width: 520, height: 42, text: '应答三原则', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext28-principle-1', name: '原则一', x: 26, y: 74, width: 720, height: 32, text: '① 用数字回答：先给结论，再给一个可验证的数据。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext28-principle-2', name: '原则二', x: 26, y: 114, width: 720, height: 32, text: '② 承认边界：不确定的地方说明假设与口径。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      t({ id: 'ext28-principle-3', name: '原则三', x: 26, y: 154, width: 720, height: 32, text: '③ 给出行动：每个风险都配一条 2027 年应对动作。', style: { fontSize: 18, color: MUTED_ON_LIGHT, valign: 'middle' } }),
      principleStar,
      principleHot,
    ],
    { id: 'ext28-principle', name: '应答三原则卡', x: 120, y: 708, width: 780, height: 222 },
  );
  animate(principleCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(principleHot, 'zoomIn', { startMode: 'delay', delay: 500, duration: 360 });

  const qaCards = [
    { q: '追问 1：22.6% 的含金量？', a: '有质量：续约率 94.2%、NPS 71，增长来自大客户增购与新品放量。', accent: MARIGOLD },
    { q: '追问 2：利润率为何没跟上？', a: '交付与客户成功团队扩充带来短期成本上升，2027 年复用以提毛利。', accent: MINT },
    { q: '追问 3：大客户集中度风险？', a: '前十大客户占比 18.4%，低于 25% 警戒线；最大单一客户占 3.2%。', accent: CORAL },
    { q: '追问 4：海外为何不加大投入？', a: '基数小且回款周期长；2027 年先做 2 个标杆市场验证再复制。', accent: MARIGOLD },
    { q: '追问 5：4.68 亿目标激进吗？', a: '+21.9% 与今年 22.6% 持平；约 60% 增量来自老客户续约与增购。', accent: MINT },
    { q: '追问 6：2027 年最大风险？', a: '交付能力与关键人才；已备弹性池 12 人与 3 个行业模板包，按季校准。', accent: CORAL },
  ];
  const qaFlips: FlipCardNode[] = qaCards.map((item, index) => {
    const card = flip({
      id: `ext28-flip-${index + 1}`,
      name: `董事会追问卡 ${index + 1}`,
      x: index % 2 === 0 ? 920 : 1360,
      y: 232 + Math.floor(index / 2) * 234,
      width: 420,
      height: 222,
      radius: 20,
      titleSize: 18,
      bodySize: 15,
      hint: '点击翻面',
      front: {
        title: item.q,
        body: '10 秒自测：用一个数字回答，再点击翻面核对参考答案。',
        background: PINE_CARD,
        color: IVORY,
        accent: item.accent,
      },
      back: {
        title: '参考答案',
        body: item.a,
        background: item.accent,
        color: INK,
        accent: PINE,
      },
    });
    animate(card, 'riseIn', { startMode: 'delay', delay: 260 + index * 60, duration: 500 });
    interact(card, 'doubleClick', [act.audio('annual-audio-chime', false)]);
    return card;
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '28',
    title: '追问压力测试',
    dark: false,
    prevLabel: '上一页：电梯汇报',
    prevTarget: 'ext27',
    nextLabel: '下一站：收官行动',
    nextTarget: 'ext29',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 640, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 640, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 700, duration: 400 });

  add(p, kicker, title, lead, pressureQuiz, principleCard, ...qaFlips, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [act.setVar('ar_pressure28', '')]);
  interact(p, 'keyDown', [act.setVar('ar_pressure28', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是追问压力测试。右边六张追问卡，每张都是一句董事会式追问，先给你 10 秒用一个数字回答，再点开核对参考答案：追问 1，22.6% 的含金量——续约率 94.2%、NPS 71，增长来自大客户增购与新品放量；追问 2，利润率为什么没跟上——交付与客户成功团队扩充带来短期成本上升，2027 年随复用率提升毛利回升；追问 3，大客户集中度——前十大客户占比 18.4%，低于 25% 警戒线；追问 4，海外为什么不加大投入——基数小、回款周期长，先做 2 个标杆市场；追问 5，4.68 亿元目标是否激进——对应 +21.9%，与今年 22.6% 基本持平，约 60% 增量来自老客户续约与增购；追问 6，最大风险——交付能力与关键人才。左下选择题提醒我们应答三原则：用数字回答、承认边界、给出行动。',
    goal: '通过六个董事会式追问的翻卡自测与应答选择题，掌握“结论 + 数字 + 行动”的应答方式，提前准备好年度复盘现场最可能被问到的硬问题。',
    points: [
      '追问 1：续约 94.2%、NPS 71，增长有质量；追问 2：短期成本上升来自交付与客户成功扩充，2027 年复用以提毛利。',
      '追问 3：前十大客户占比 18.4%（< 25% 警戒线），最大单一客户 3.2%；追问 4：海外基数小，先做 2 个标杆市场。',
      '追问 5：4.68 亿元对应 +21.9%，约 60% 增量来自续约与增购；追问 6：最大风险是交付能力与关键人才。',
      '应答三原则：用数字回答、承认边界、给出行动；不防御、不推给行业、不空头承诺。',
    ],
    question: '如果被问到一个你确实没有数据的问题，最稳妥的回答是什么？',
    answer: '先复述确认问题，说明“这个数据我现在没有，会后 X 点前把口径和数据发给您”，并当场给出已知的相关判断与下一步动作；不要现场编数字。',
    operation:
      '点击右侧六张追问卡翻面查看参考答案，翻回前先自测 10 秒（双击卡片播提示音）；在左下选择题中选择最稳妥的应答方式；点击「应答提醒」热点查看压力应答原则；按 R 重置本页、按 F 全屏；用底部按钮切换上一页 / 下一站。',
    transition: '压力测试通过，最后一站第 29 页「收官行动清单」——带走三张行动卡，把复盘变成 2027 年的第一件事。',
  });
  return p;
}

// ---------- 第 29 页 · 收官行动清单 ----------
function actionCardsPage(): Page {
  const p = page('ext29', '收官行动清单', { type: 'gradient', color: PINE_DEEP, color2: '#143B36', angle: 120 });

  const kicker = extKicker('ext29-kicker', 'ACTION / TAKEAWAYS', true);
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = extTitle('ext29-title', '收官行动清单：带走三张行动卡', true);
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const lead = extLead('ext29-lead', '点击三张行动卡上的按钮点亮它们，凑齐三张即触发彩带；最后带着你的行动，进入第 30 页明年规划。', true);
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const status = extStatus('ext29-status', '已领取 {{ar_take29}} / 3 张行动卡', true, 124, 520);
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const actionDefs = [
    { icon: 'refresh', accent: MARIGOLD, title: '行动卡 1 · 续约前置 90 天', desc: '把续约沟通前移到合同到期前 90 天，客户成功按季度回访 Top 50 客户，降低流失风险，守住 94.2% 的续约基本盘。' },
    { icon: 'layers', accent: MINT, title: '行动卡 2 · 模板包复用', desc: '把 3 个行业模板包沉淀成组件库，2027 年新增行业复用率目标 60%，一次投入、多次复用，降低交付成本。' },
    { icon: 'users', accent: CORAL, title: '行动卡 3 · 交付弹性池 12 人', desc: '建立 12 人跨部门交付弹性池，按季度滚动排期，提前锁定实施资源，避免交付成为增长的阻力。' },
  ];
  const actionCards: SceneNode[] = actionDefs.map((item, index) => {
    const n = index + 1;
    const takeBtn = btn({
      id: `ext29-take-${n}`,
      name: `领取行动卡 ${n} 按钮`,
      x: 26,
      y: 242,
      width: 240,
      height: 56,
      label: '领取行动卡',
      icon: 'check',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: { background: item.accent, hoverBackground: '#FFD06B', textColor: INK, fontSize: 20, fontWeight: 700, radius: 28, borderColor: item.accent, borderWidth: 0, paddingX: 16 },
    });
    const badge = t({
      id: `ext29-badge-${n}`,
      name: `行动卡 ${n} 已领取标记`,
      x: 398,
      y: 250,
      width: 116,
      height: 38,
      visible: false,
      text: '已领取',
      background: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
      radius: 19,
      style: { fontSize: 18, fontWeight: 700, color: INK, align: 'center', valign: 'middle' },
    });
    const card = group(
      [
        shape('roundRect', { id: `ext29-card-${n}-bg`, name: '行动卡底板', x: 0, y: 0, width: 540, height: 320, radius: 24, fill: { type: 'linear', color: PINE_CARD, color2: PINE_PANEL, angle: 145, opacity: 1 }, stroke: { color: PINE_LINE, width: 1.5, opacity: 1 } }),
        shape('rect', { id: `ext29-card-${n}-bar`, name: '行动卡强调条', x: 26, y: 24, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: item.accent, color2: item.accent, angle: 0, opacity: 1 } }),
        icon({ id: `ext29-card-${n}-icon`, name: '行动卡图标', x: 26, y: 42, width: 52, height: 52, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: PINE_DEEP, color2: PINE_DEEP, angle: 0, opacity: 0.5 }, radius: 14 }),
        t({ id: `ext29-card-${n}-title`, name: '行动卡标题', x: 92, y: 40, width: 420, height: 44, text: item.title, style: { fontSize: 23, fontWeight: 700, color: IVORY, valign: 'middle' } }),
        t({ id: `ext29-card-${n}-desc`, name: '行动卡说明', x: 26, y: 112, width: 488, height: 100, text: item.desc, style: { fontSize: 18, color: MUTED_ON_DARK, lineHeight: 1.55, wrap: true, valign: 'top' } }),
        takeBtn,
        badge,
      ],
      { id: `ext29-card-${n}`, name: `行动卡 ${n}`, x: 120 + index * 560, y: 228, width: 540, height: 320 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 80, duration: 520 });
    interact(takeBtn, 'click', [
      act.audio('annual-audio-chime', false),
      act.addVar('ar_take29', '1'),
      act.hide(`ext29-take-${n}`, 'fade'),
      act.show(`ext29-badge-${n}`, 'pop'),
      act.branch(
        when('ar_take29', 'gte', '3'),
        [
          act.show('ext29-success', 'pop'),
          act.show('ext29-confetti', 'none'),
          act.audio('annual-audio-sparkle', false),
        ],
        [],
      ),
    ]);
    interact(takeBtn, 'doubleClick', [act.audio('annual-audio-sparkle', false)]);
    addPressFeedback(takeBtn);
    return card;
  });

  const successBanner = t({
    id: 'ext29-success',
    name: '三卡集齐成功横幅（初始隐藏）',
    x: 420,
    y: 552,
    width: 960,
    height: 52,
    visible: false,
    text: '三张行动卡全部领取！带着它们进入 2027。',
    background: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
    radius: 26,
    style: { fontSize: 22, fontWeight: 700, color: INK, align: 'center', valign: 'middle' },
  });
  const summaryHot = hotspot({
    id: 'ext29-hot',
    name: '领卡玩法热点',
    x: 904,
    y: 14,
    width: 52,
    height: 52,
    label: '领卡玩法',
    tip: '依次点击三张行动卡的「领取行动卡」按钮；集齐三张后自动触发彩带并弹出完成横幅。点「重置行动卡」或按 R 可重新体验。',
    color: MARIGOLD,
    labelColor: IVORY,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(summaryHot, 'click', [act.audio('annual-audio-chime', false)]);
  const summaryStar = shape('star', { id: 'ext29-star', name: '收官星芒', x: 852, y: 20, width: 40, height: 40, sides: 5, innerRadius: 0.42, fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 } });
  animate(summaryStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1200 });
  const summaryCard = group(
    [
      shape('roundRect', { id: 'ext29-summary-bg', name: '收官总结底板', x: 0, y: 0, width: 980, height: 320, radius: 26, fill: { type: 'linear', color: '#1A443E', color2: '#0F2E2B', angle: 140, opacity: 1 }, stroke: { color: MARIGOLD, width: 2, opacity: 1 } }),
      icon({ id: 'ext29-summary-icon', name: '收官图标', x: 26, y: 18, width: 44, height: 44, icon: 'flag', color: MARIGOLD, strokeWidth: 2 }),
      t({ id: 'ext29-summary-title', name: '收官总结标题', x: 82, y: 18, width: 700, height: 44, text: '把复盘写成 2027 年的第一件事', style: { fontSize: 24, fontWeight: 700, color: IVORY, valign: 'middle' } }),
      t({ id: 'ext29-summary-1', name: '收官要点一', x: 28, y: 82, width: 920, height: 32, text: '· 复盘不是终点：把目标、结果、原因、规律写成一页纸。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext29-summary-2', name: '收官要点二', x: 28, y: 124, width: 920, height: 32, text: '· 行动要落地：每条结论都有负责人、截止时间、验收标准。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext29-summary-3', name: '收官要点三', x: 28, y: 166, width: 920, height: 32, text: '· 增长靠结构：稳续约、扩模板包、建数据服务、提交付。', style: { fontSize: 19, color: '#DCEAE6', valign: 'middle' } }),
      t({ id: 'ext29-summary-quote', name: '收官金句', x: 28, y: 226, width: 920, height: 64, text: '2027，让增长继续有据可依。', style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 700, color: MARIGOLD, valign: 'middle' } }),
      summaryStar,
      summaryHot,
    ],
    { id: 'ext29-summary', name: '收官总结卡', x: 120, y: 614, width: 980, height: 320 },
  );
  animate(summaryCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 540 });
  animate(summaryHot, 'zoomIn', { startMode: 'delay', delay: 560, duration: 360 });

  const goPlanBtn = btn({
    id: 'ext29-go',
    name: '进入明年规划按钮',
    x: 30,
    y: 142,
    width: 320,
    height: 62,
    label: '进入明年规划',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'glow',
    style: { background: PINE, hoverBackground: '#1A5A50', textColor: IVORY, fontSize: 22, fontWeight: 700, radius: 31, borderColor: PINE, borderWidth: 0, paddingX: 20 },
  });
  const resetBtn = btn({
    id: 'ext29-reset',
    name: '重置行动卡按钮',
    x: 370,
    y: 142,
    width: 240,
    height: 62,
    label: '重置行动卡',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...lightGhostBtn, fontSize: 20, paddingX: 14 },
  });
  const ctaCard = group(
    [
      shape('roundRect', { id: 'ext29-cta-bg', name: '下一步底板', x: 0, y: 0, width: 680, height: 320, radius: 26, fill: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 }, stroke: { color: BORDER_LIGHT, width: 1.5, opacity: 1 }, shadow: { enabled: true, color: PINE_DEEP, blur: 26, offsetX: 0, offsetY: 10, opacity: 0.18 } }),
      t({ id: 'ext29-cta-title', name: '下一步标题', x: 30, y: 20, width: 620, height: 40, text: '下一步：进入第 30 页 · 明年规划', style: { fontSize: 24, fontWeight: 700, color: INK, valign: 'middle' } }),
      t({ id: 'ext29-cta-desc', name: '下一步说明', x: 30, y: 68, width: 620, height: 56, text: '带着这份行动清单，去看看 2027 年的目标、三条主线与季度里程碑。', style: { fontSize: 18, color: MUTED_ON_LIGHT, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      goPlanBtn,
      resetBtn,
      t({ id: 'ext29-cta-note', name: '下一步提示', x: 30, y: 230, width: 620, height: 28, text: '点「重置行动卡」或按 R 可以重新体验领卡。', style: { fontSize: 16, color: MUTED_ON_LIGHT, valign: 'middle' } }),
    ],
    { id: 'ext29-cta', name: '下一步入口卡', x: 1120, y: 614, width: 680, height: 320 },
  );
  animate(ctaCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 540 });
  animate(goPlanBtn, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 650, duration: 380 });
  interact(goPlanBtn, 'click', [act.goto('ar-plan')]);
  interact(goPlanBtn, 'doubleClick', [act.audio('annual-audio-chime', false)]);
  addPressFeedback(goPlanBtn);
  interact(resetBtn, 'click', [
    act.audio('annual-audio-chime', false),
    act.setVar('ar_take29', '0'),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const confetti = effect({
    id: 'ext29-confetti',
    name: '集齐三卡彩带特效',
    x: 120,
    y: 200,
    width: 1680,
    height: 720,
    kind: 'confetti',
    colors: [MARIGOLD, CORAL, MINT, '#8FB4FF', IVORY],
    count: 70,
    speed: 1.1,
    size: 1.1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { footer, pageNo, prev, next } = extNav({
    num: '29',
    title: '收官行动清单',
    dark: true,
    prevLabel: '上一页：追问测试',
    prevTarget: 'ext28',
    nextLabel: '下一节：明年规划',
    nextTarget: 'ar-plan',
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 400 });

  add(p, kicker, title, lead, status, ...actionCards, successBanner, summaryCard, ctaCard, confetti, footer, pageNo, prev, next);

  interact(p, 'pageEnter', [
    act.setVar('ar_take29', '0'),
    act.hide('ext29-success', 'none'),
    act.hide('ext29-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('ar_take29', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站是收官行动清单。这一页有三张行动卡：第一张，续约前置 90 天，把续约沟通提前到合同到期前 90 天，客户成功按季度回访 Top 50 客户，守住 94.2% 的续约基本盘；第二张，模板包复用，把 3 个行业模板包沉淀成组件库，2027 年新增行业复用率目标 60%；第三张，交付弹性池 12 人，跨部门按季度滚动排期，避免交付成为增长的阻力。请大家依次点击三张卡上的「领取行动卡」，顶部会实时显示“已领取 x / 3”，集齐三张会触发彩带并弹出完成横幅。带走这三张卡，把复盘写成 2027 年的第一件事：复盘不是终点，行动要落地，增长靠结构。点「进入明年规划」或「下一节」，我们去看 2027 年的目标与节奏。',
    goal: '用“领取行动卡”的收官互动，让听众选定三项可执行的 2027 年行动（续约前置、模板包复用、交付弹性池），并把复盘自然衔接到最后一页明年规划。',
    points: [
      '行动卡 1：续约前置 90 天——合同到期前 90 天启动续约沟通，季度回访 Top 50 客户。',
      '行动卡 2：模板包复用——3 个行业模板包沉淀成组件库，2027 年新增行业复用率目标 60%。',
      '行动卡 3：交付弹性池 12 人——跨部门按季度滚动排期，提前锁定实施资源。',
      '点「领取行动卡」：ar_take29 加 1、按钮隐藏并弹出“已领取”标记；集齐 3 张触发彩带与成功横幅；点「重置行动卡」或按 R 重置。',
    ],
    question: '三张行动卡里，如果 2027 年只能先做一件，你会选哪一张？为什么？',
    answer: '开放回答。参考判断：续约前置最稳，它直接守住约 94% 的续约基本盘；模板包复用与交付弹性池则决定增长上限与交付能力，两者可在二季度后接续推进。',
    operation:
      '依次点击三张行动卡上的「领取行动卡」按钮（每点一张：变量 ar_take29 加 1、按钮隐藏、出现“已领取”标记，顶部“已领取 x / 3”同步更新）；集齐三张后自动触发彩带特效并弹出成功横幅；点击「重置行动卡」或按 R 重新体验；点击「领取行动卡」玩法热点查看说明；点击「进入明年规划」进入第 30 页（也可点底部「下一节：明年规划」）；按 F 全屏；点「上一页」回到追问压力测试。',
    transition: '三张行动卡已到手，下面进入最后一页第 30 页「明年规划」——看看 2027 年的目标、三条主线与季度里程碑。',
  });
  return p;
}

/** 创建「2026 年度业务复盘」内置模板项目 */
export function createAnnualReviewTemplate(): Project {
  const project = makeProject({
    name: '2026 年度业务复盘',
    description:
      '面向管理层与全员大会的年度经营复盘汇报：以年度刊物式排版依次呈现年度概览、收入与增长、业务结构、区域对比、重点项目、关键里程碑、增长模拟与风险应对、明年投入优先级投票、数据口径与问答准备；再以三章互动闯关（沙盘开练、决策推演、方法沉淀）带来数据地鼠、季度拼图、限时快问、口径配对、客户旅程、预算投票、数据找错、优先级排序、增长拆解、续约听证、复盘四步法、跨学科视角、行业对照、电梯汇报、追问压力测试与行动清单，最后落到明年规划，内置滑块、翻转卡、投票、填空、排序、连线、步骤条、计时器与粒子特效等多种互动。',
    templateId: 'annual-review',
    pages: [
      coverPage(),
      kpiPage(),
      revenuePage(),
      structurePage(),
      regionPage(),
      projectsPage(),
      milestonesPage(),
      growthPage(),
      votePage(),
      dataPage(),
      sandboxChapterPage(),
      moleGamePage(),
      quarterPuzzlePage(),
      speedQuizPage(),
      matchMemoryPage(),
      customerJourneyPage(),
      decisionChapterPage(),
      budgetVotePage(),
      dataErrorHuntPage(),
      prioritySortPage(),
      growthCalcPage(),
      renewalHearingPage(),
      methodChapterPage(),
      reviewLoopPage(),
      growthPhysicsPage(),
      industryBenchmarkPage(),
      elevatorPitchPage(),
      pressureTestPage(),
      actionCardsPage(),
      planPage(),
    ],
    variables: vars(
      ['ar_tip_on', 'off'],
      ['ar_growth', '22'],
      ['ar_newshare', '30'],
      ['ar_tier', '基准档 · 承诺目标'],
      ['ar_target_rev', '4.68'],
      ['ar_share_note', '第二曲线稳步培育'],
      ['ar_vote_pick', ''],
      ['ar_vote_focus', ''],
      ['ar_likes', '0'],
      ['ar_conclusion', ''],
      ['ar_vote_order', ''],
      ['ar_blank_ok', '0'],
      ['ar_match', ''],
      ['ar_qa_quiz', ''],
      ['ar_data_step', '0'],
      ['ar_mole_hits', '0'],
      ['ar_puzzle_done', '0'],
      ['ar_quiz14', ''],
      ['ar_fill14', ''],
      ['ar_match15', ''],
      ['ar_journey', '0'],
      ['ar_b18_a', '0'],
      ['ar_b18_b', '0'],
      ['ar_b18_c', '0'],
      ['ar_b18_total', '0'],
      ['ar_find19', '0'],
      ['ar_sort20', ''],
      ['ar_cust21', '2860'],
      ['ar_arp21', '13.4'],
      ['ar_verdict21', ''],
      ['ar_scene22', ''],
      ['ar_step24', '0'],
      ['ar_lever25', '4'],
      ['ar_lever_note', '拖动滑块，看看复用次数的威力'],
      ['ar_pitch27', ''],
      ['ar_pitch_fill', ''],
      ['ar_pressure28', ''],
      ['ar_take29', '0'],
    ),
    assets: [
      svgAsset({
        id: 'annual-asset-growth',
        name: '年度增长趋势与业务版图.svg',
        svg: GROWTH_ART_SVG,
        width: 900,
        height: 520,
      }),
      svgAsset({
        id: 'annual-asset-trophy',
        name: '年度复盘奖杯与仪表盘.svg',
        svg: TROPHY_ART_SVG,
        width: 480,
        height: 500,
      }),
      chimeAsset({ id: 'annual-audio-chime', name: '复盘提示音.wav', variant: 'chime' }),
      chimeAsset({ id: 'annual-audio-sparkle', name: '揭晓提示音.wav', variant: 'sparkle' }),
    ],
  });

  // 游戏化后处理：年度经营复盘官玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-ar-officer', '复盘新官', '连续 2 题首次作答正确', 'briefcase', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-ar-verify', '数据验真', '2 题以上首答正确率 80%', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 2 }),
      badge('badge-ar-structure', '结构解码', '2 题无提示全对', 'layers', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-ar-forecast', '推演能手', '累计表现分达到 300', 'chartLine', { kind: 'scoreAtLeast', points: 300 }),
      badge('badge-ar-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-ar-advisor', '经营参谋', '经验等级达到 Lv.2', 'target', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-ar-master', '年度复盘官', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-ar-1', '年度概览', 'ar-kpi'),
      pathNode('lp-ar-2', '收入增长', 'ar-revenue'),
      pathNode('lp-ar-3', '业务结构', 'ar-structure'),
      pathNode('lp-ar-4', '重点项目', 'ar-projects'),
      pathNode('lp-ar-5', '增长模拟', 'annual-growth'),
      pathNode('lp-ar-6', '沙盘闯关', 'ext11'),
      pathNode('lp-ar-7', '方法沉淀', 'ext23'),
    ],
    chapters: {
      'ar-kpi': { index: '01', total: '07', title: '开卷·概览', subtitle: '用数字看懂 2026 成绩单' },
      'ar-revenue': { index: '02', total: '07', title: '数字验真', subtitle: '收入、结构与区域对比' },
      'ar-projects': { index: '03', total: '07', title: '增量拆解', subtitle: '重点项目与关键里程碑' },
      'annual-growth': { index: '04', total: '07', title: '2027 推演', subtitle: '增长模拟与明年规划' },
      ext11: { index: '05', total: '07', title: '沙盘开练', subtitle: '三站闯关，玩懂 2026 数据' },
      ext17: { index: '06', total: '07', title: '决策推演', subtitle: '用数据做一次经营决策' },
      ext23: { index: '07', total: '07', title: '方法沉淀', subtitle: '把一次复盘变成可复制的能力' },
    },
    transitions: {
      'ar-structure': 'slideRight',
      'ar-region': 'zoom',
      'ar-milestones': 'wipe',
      'annual-vote': 'cube',
      'annual-data': 'circle',
      ext12: 'zoom',
      ext13: 'slideRight',
      ext14: 'push',
      ext15: 'flip',
      ext16: 'slideUp',
      ext18: 'slideDown',
      ext19: 'blinds',
      ext20: 'wipe',
      ext21: 'circle',
      ext22: 'cube',
      ext24: 'slideLeft',
      ext25: 'zoom',
      ext26: 'slideRight',
      ext27: 'push',
      ext28: 'flip',
      ext29: 'slideUp',
    },
    practice: ['annual-vote-quiz'],
    goalCard: {
      title: '目标：完成 2026 年度复盘',
      points: ['读懂年度成绩单', '玩转三章互动闯关', '选出 2027 优先方向'],
      minutes: 76,
      rewardPreview: '年度复盘官徽章',
    },
    hook: { text: '2026 的成绩单里，藏着哪三个确定性？', x: 1200, y: 750, width: 600, height: 64 },
  });
  return project;
}
