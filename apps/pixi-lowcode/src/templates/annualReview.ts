/**
 * 2026 年度业务复盘内置模板。
 * 视觉语言：年度刊物 / 编辑排版 —— 深松绿与象牙纸底交替，
 * 衬线展示数字 + 无衬线正文，芥末黄、珊瑚与薄荷做信息强调。
 */

import { CHART_PALETTE, CHART_PALETTE_DARK, SERIF_FONT } from '@/shared/palette';
import type { Action, ButtonNode, ChartOptions, FlipCardNode, Page, Project, SceneNode } from '@/shared/types';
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

// ---------- 封面 ----------
function coverPage(): Page {
  const p = page(
    'ar-cover',
    '封面',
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
    text: '共 11 页 · 年度刊物特辑',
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
      '各位同事，下午好。2026 年公司实现全年营收 3.84 亿元，同比增长 22.6%；付费客户达到 2,860 家，续约率 94.2%，NPS 71 分，年度目标达成率 106%。本次复盘围绕增长、结构与确定性三个关键词展开，共 11 页：先看年度概览、收入与增长、业务结构、区域对比、重点项目与关键里程碑，再做 2027 增长模拟、投入优先级投票与数据口径问答准备，最后落到明年规划。',
    goal: '用开场 1 分钟建立全场基调：用四组数字讲清 2026 年的成绩，并预告 11 页议程与互动方式。',
    points: [
      '亮出四组核心数字：全年营收 3.84 亿元、付费客户 2,860 家、留存率 94.2%、NPS 71 分、目标达成率 106%。',
      '点明三个关键词——增长、结构、确定性，说明它们如何贯穿 2026 复盘与 2027 规划。',
      '交代议程：第 2–7 页复盘 2026，第 8–10 页做增长模拟、优先级投票与数据口径问答准备，第 11 页收束明年规划。',
      '说明现场互动方式：按钮、热点、滑块、投票、排序与填空题均可由现场同事参与，并提示快捷键。',
    ],
    question: '如果只能用三个词概括 2026 年，你会选哪三个？为什么？',
    answer: '增长、结构、确定性：营收与客户双增长，业务结构出现第二增长曲线，续约与交付能力提供确定性。',
    operation:
      '点击「开始回顾」或按数字键 1 进入年度概览；按数字键 2 可直接跳到第 8 页增长模拟；悬停「开始回顾」或双击可看到提示并播放提示音；点击「播放提示音」「停止提示音」演示内嵌音频；按 F 或点击「全屏演示」进入全屏；按 H 切换提示，点击画布空白处收起提示。',
    transition: '下面进入第 2 页年度概览，先看 2026 年的成绩单与目标达成情况。',
  });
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
    text: '02 / 11 · 年度概览',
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
    text: '03 / 11 · 收入与增长',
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
    text: '04 / 11 · 业务结构',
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
    text: '05 / 11 · 区域对比',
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
    text: '06 / 11 · 重点项目',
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
    text: '07 / 11 · 关键里程碑',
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
    text: '11 / 2027 OUTLOOK',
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
    label: '上一页：问答准备',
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
  interact(prevBtn, 'click', [act.goto('annual-data')]);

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
    text: '11 / 11 · 明年规划',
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
      '2027 年，我们将围绕增长、效率、组织三条主线展开：增值服务与生态合作合计占比目标 30%，客户续约率保持 95% 以上，项目平均交付周期再缩短 20%，关键岗位内部晋升 18%，核心团队保留率目标 96%。把确定性做厚，把增长做长。现场可完成快问快答，也可以启动 5 分钟冲刺计时。第 8 页的增长模拟给出了 4.42–5.18 亿元的营收区间，第 9 页的优先级投票与排序把投入方向落到了四个抓手上，第 10 页的数据口径和 Q&A 准备则为会后追问做好了铺垫。',
    goal: '收束全年复盘：用增长、效率、组织三条主线与可衡量的目标，把 2026 的确定性延续到 2027。',
    points: [
      '增长主线：增值服务与生态合作合计占比目标 30%，新签大客户 60 家。',
      '效率主线：客户续约率保持 95% 以上，项目平均交付周期再缩短 20%。',
      '组织主线：关键岗位内部晋升 18%，核心团队保留率目标 96%。',
      '现场互动：完成年度数字快问快答（答案 3.84 亿元），可启动 5 分钟冲刺倒计时。',
    ],
    question: '三条主线中，哪一条与你的岗位最直接相关？回到岗位后你准备先做哪一件事？',
    answer: '开放式回答：销售与客户成功可优先对接续约与扩容；交付团队围绕周期缩短 20%；职能团队关注关键岗位培养与保留。',
    operation:
      '完成右上角选择题并查看解析；点击计时器上的开始按钮启动 5 分钟冲刺倒计时；点击「上一页：问答准备」回看数据口径，点击「返回开篇」回到年度概览，点击「重新播放」重置全部变量回到封面；按 F 全屏，按 1 回到概览，按 2 跳到增长模拟。',
    transition: '以上是 2026 年度业务复盘的全部内容，谢谢大家；下面进入 Q&A 环节，欢迎就数据口径、目标假设与投入优先级提问。',
  });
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
    text: '08 / 11 · 增长模拟与风险应对',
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
    text: '09 / 11 · 明年投入优先级投票',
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
    correctText: '配对全部正确！四个指标口径已对齐。',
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
    text: '10 / 11 · 数据口径与问答准备',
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
    label: '下一节：明年规划',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...darkGoldBtn },
  });
  interact(prev, 'click', [act.goto('annual-vote')]);
  interact(next, 'click', [act.goto('ar-plan')]);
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
      '完成左侧连线配对并点「检查答案」（双击配对面板听提示音）；完成上方选择题查看解析；点击步骤条切换高亮步骤；对照右侧「数据来源与统计规则」表讲解四个数据域；点击三张 Q&A 翻转卡查看标准回答（双击卡片播放提示音）；点击「播放提示音 / 停止提示音」「全屏演示」；点击「重置本页」或按 R 清空练习并重建本页；按 H 显示/隐藏提示、按 F 全屏、点击空白处收起提示；按「下一节：明年规划」进入最后一页。',
    transition: '口径统一、问答备齐，下面进入最后一页——2027 年规划与收束。',
  });
  return p;
}

/** 创建「2026 年度业务复盘」内置模板项目 */
export function createAnnualReviewTemplate(): Project {
  const project = makeProject({
    name: '2026 年度业务复盘',
    description:
      '面向管理层与全员大会的年度经营复盘汇报：以年度刊物式排版依次呈现年度概览、收入与增长、业务结构、区域对比、重点项目、关键里程碑、增长模拟与风险应对、明年投入优先级投票、数据口径与问答准备及明年规划，内置滑块、翻转卡、投票、填空、排序、连线与步骤条等多种互动。',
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
      pathNode('lp-ar-6', '数据口径', 'annual-data'),
    ],
    chapters: {
      'ar-kpi': { index: '01', total: '04', title: '开卷·概览', subtitle: '用数字看懂 2026 成绩单' },
      'ar-revenue': { index: '02', total: '04', title: '数字验真', subtitle: '收入、结构与区域对比' },
      'ar-projects': { index: '03', total: '04', title: '增量拆解', subtitle: '重点项目与关键里程碑' },
      'annual-growth': { index: '04', total: '04', title: '2027 推演', subtitle: '增长模拟与明年规划' },
    },
    transitions: {
      'ar-structure': 'slideRight',
      'ar-region': 'zoom',
      'ar-milestones': 'wipe',
      'annual-vote': 'cube',
      'annual-data': 'circle',
    },
    practice: ['annual-vote-quiz'],
    goalCard: {
      title: '目标：完成 2026 年度复盘',
      points: ['读懂年度成绩单', '核对数据口径', '选出 2027 优先方向'],
      minutes: 32,
      rewardPreview: '年度复盘官徽章',
    },
    hook: { text: '2026 的成绩单里，藏着哪三个确定性？', x: 1200, y: 750, width: 600, height: 64 },
  });
  return project;
}
