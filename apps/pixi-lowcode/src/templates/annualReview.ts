/**
 * 2026 年度业务复盘内置模板。
 * 视觉语言：年度刊物 / 编辑排版 —— 深松绿与象牙纸底交替，
 * 衬线展示数字 + 无衬线正文，芥末黄、珊瑚与薄荷做信息强调。
 */

import { CHART_PALETTE, CHART_PALETTE_DARK, SERIF_FONT } from '@/shared/palette';
import type { ChartOptions, Page, Project } from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  chart,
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
  quiz,
  shape,
  t,
  table,
  tabs,
  timer,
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

  interact(startBtn, 'click', [act.goto('ar-kpi')]);

  add(p, frame, disc, ring, star, dot, kicker, year, rule, title, sub, meta, startBtn);
  notes(
    p,
    '各位同事，下午好。2026 年公司实现全年营收 3.84 亿元，同比增长 22.6%；付费客户达到 2,860 家，续约率 94.2%，NPS 71 分，年度目标达成率 106%。本次复盘围绕增长、结构与确定性三个关键词展开。',
  );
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
    y: 96,
    width: 480,
    height: 32,
    text: '01 / ANNUAL SCORECARD',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'kpi-rule',
    x: 120,
    y: 140,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'kpi-title',
    x: 120,
    y: 158,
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
    y: 182,
    width: 480,
    height: 34,
    text: '2026 财年 · 合并口径 · 人民币',
    style: { fontSize: 22, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(date, 'fadeIn', { startMode: 'delay', delay: 200 });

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
    y: 938,
    width: 420,
    height: 32,
    text: '02 / 08 · 年度概览',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1120 });

  const next = btn({
    id: 'kpi-next',
    x: 1480,
    y: 922,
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

  add(p, kicker, rule, title, date, divider, targetGroup, footer, next);
  notes(
    p,
    '2026 年全年营收 3.84 亿元，同比增长 22.6%；付费客户 2,860 家，同比增长 31.4%；续约与留存率 94.2%，NPS 71 分。年度目标 3.62 亿元，实际完成 3.84 亿元，目标达成率 106%，超额完成 0.22 亿元。',
  );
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
    y: 96,
    width: 520,
    height: 32,
    text: '02 / REVENUE & GROWTH',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'rev-title',
    x: 120,
    y: 140,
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
    y: 162,
    width: 580,
    height: 36,
    text: '全年营收 3.84 亿元 · 同比 +22.6%',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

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

  add(p, kicker, title, summary, revenueChart, note);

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
    y: 938,
    width: 420,
    height: 32,
    text: '03 / 08 · 收入与增长',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000 });

  const next = btn({
    id: 'rev-next',
    x: 1500,
    y: 922,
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

  add(p, footer, next);
  notes(
    p,
    '全年营收 3.84 亿元，四个季度分别为 0.78、0.91、1.02、1.13 亿元，逐季上行。增长主要来自三方面：价格体系优化贡献约 0.21 亿元，新品贡献 0.34 亿元，大客户贡献 1.12 亿元。点击右侧详情按钮可展开各项洞察。',
  );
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
    y: 96,
    width: 460,
    height: 32,
    text: '03 / BUSINESS MIX',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'str-rule',
    x: 120,
    y: 140,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'str-title',
    x: 120,
    y: 160,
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
    y: 182,
    width: 520,
    height: 36,
    text: '四条业务线合计 3.84 亿元',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 200 });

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
  add(p, kicker, rule, title, sub, donut);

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
    y: 938,
    width: 420,
    height: 32,
    text: '04 / 08 · 业务结构',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1060 });

  const next = btn({
    id: 'str-next',
    x: 1500,
    y: 922,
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

  add(p, footnote, footer, next);
  notes(
    p,
    '从业务结构看，企业版收入 1.62 亿元，占比 42.2%；专业版 1.18 亿元，占比 30.7%；增值服务 0.68 亿元，占比 17.7%；生态合作 0.36 亿元，占比 9.4%。增值服务与生态合作合计占比 27.1%，第二增长曲线已经成型，其中增值服务收入同比增长 48.6%。',
  );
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
    y: 96,
    width: 440,
    height: 32,
    text: '04 / REGIONAL MIX',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'reg-title',
    x: 120,
    y: 140,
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
    y: 162,
    width: 560,
    height: 36,
    text: '全国五大区域合计 3.84 亿元',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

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

  const footer = t({
    id: 'reg-footer',
    x: 120,
    y: 938,
    width: 420,
    height: 32,
    text: '05 / 08 · 区域对比',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000 });

  const next = btn({
    id: 'reg-next',
    x: 1500,
    y: 922,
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

  add(
    p,
    kicker,
    title,
    summary,
    regionChart,
    note,
    calloutBg1,
    hotspotEast,
    calloutBg2,
    hotspotOverseas,
    sectionTitle,
    regionTable,
    hint,
    footer,
    next,
  );
  notes(
    p,
    '区域层面，华东依然是基本盘，营收 1.42 亿元，占比 37.0%，同比增长 18.4%；华北 0.96 亿元、华南 0.79 亿元、西部 0.41 亿元、海外 0.26 亿元。五个区域全部正增长，海外同比增长 52.4% 领跑，华南增长 27.5%。点击右侧热点可查看华东与海外的详细说明。',
  );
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
    y: 96,
    width: 420,
    height: 32,
    text: '05 / KEY PROJECTS',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const rule = shape('rect', {
    id: 'prj-rule',
    x: 120,
    y: 140,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: MARIGOLD, color2: MARIGOLD, angle: 0, opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 100, duration: 500 });

  const title = t({
    id: 'prj-title',
    x: 120,
    y: 158,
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
    y: 182,
    width: 540,
    height: 36,
    text: 'Top 5 项目合计贡献营收 1.46 亿元',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 200 });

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
    animate(chipGroup, 'riseIn', { startMode: 'delay', delay: 620 + index * 80, duration: 540 });
    add(p, chipGroup);
  });

  const footer = t({
    id: 'prj-footer',
    x: 120,
    y: 938,
    width: 420,
    height: 32,
    text: '06 / 08 · 重点项目',
    style: { fontSize: 20, color: FAINT_ON_LIGHT, letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1040 });

  const next = btn({
    id: 'prj-next',
    x: 1480,
    y: 922,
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

  add(p, kicker, rule, title, summary, projectTable, flipCard, mechanismTabs, footer, next);
  notes(
    p,
    '全年重点抓了五个项目：智能工作台 3.0 贡献 0.42 亿元，行业模板包 0.34 亿元，战略客户护航计划 0.31 亿元，专业版自助增长引擎 0.24 亿元，生态伙伴开放平台 0.15 亿元，合计贡献 1.46 亿元。项目平均交付周期缩短到 9 天，客户满意度 4.8 分，战略客户续约率 98%。右侧卡片可点击翻转，标签页可切换查看立项、复盘与回款机制。',
  );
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
    y: 96,
    width: 500,
    height: 32,
    text: '06 / MILESTONES 2026',
    style: { fontSize: 22, fontWeight: 700, color: MARIGOLD, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'ms-title',
    x: 120,
    y: 140,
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
    y: 162,
    width: 580,
    height: 36,
    text: '季度营收从 0.78 亿增至 1.13 亿元',
    style: { fontSize: 24, color: '#A8C0BA', align: 'right', valign: 'middle' },
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 160 });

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
  add(p, kicker, title, summary, timeline);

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

  const footer = t({
    id: 'ms-footer',
    x: 120,
    y: 938,
    width: 420,
    height: 32,
    text: '07 / 08 · 关键里程碑',
    style: { fontSize: 20, color: '#6F8D86', letterSpacing: 2, valign: 'middle' },
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1700 });

  const next = btn({
    id: 'ms-next',
    x: 1500,
    y: 922,
    width: 300,
    height: 60,
    label: '下一节：明年规划',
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
  interact(next, 'click', [act.goto('ar-plan')]);

  add(p, footnote, footer, next);
  notes(
    p,
    '2026 年四个季度的关键节点：一季度企业版 3.0 上线，营收 0.78 亿元；二季度行业模板包发布，营收 0.91 亿元，环比增长 16.7%；三季度大客户战略升级，年付费百万元级客户达到 46 家，营收 1.02 亿元；四季度全年目标超额达成，营收 1.13 亿元，全年 3.84 亿元，目标达成率 106%。',
  );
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
    y: 96,
    width: 420,
    height: 32,
    text: '07 / 2027 OUTLOOK',
    style: { fontSize: 22, fontWeight: 700, color: PINE, letterSpacing: 4, valign: 'middle' },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });

  const title = t({
    id: 'pl-title',
    x: 120,
    y: 140,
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
    y: 162,
    width: 480,
    height: 36,
    text: '2027 年度经营主线与关键目标',
    style: { fontSize: 24, color: MUTED_ON_LIGHT, align: 'right', valign: 'middle' },
  });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160 });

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
    y: 904,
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

  const replayBtn = btn({
    id: 'pl-replay',
    name: '重新播放',
    x: 364,
    y: 904,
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

  const footer = t({
    id: 'pl-footer',
    x: 1480,
    y: 924,
    width: 320,
    height: 32,
    text: '08 / 08 · 明年规划',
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

  add(
    p,
    kicker,
    title,
    sub,
    knowledgeQuiz,
    timerLabel,
    sprintTimer,
    closingRule,
    closing,
    backBtn,
    replayBtn,
    footer,
    confetti,
  );
  notes(
    p,
    '2027 年，我们将围绕增长、效率、组织三条主线展开：增值服务与生态合作合计占比目标 30%，客户续约率保持 95% 以上，项目平均交付周期再缩短 20%，关键岗位内部晋升 18%，核心团队保留率目标 96%。把确定性做厚，把增长做长。现场可完成快问快答，也可以启动 5 分钟冲刺计时。',
  );
  return p;
}

/** 创建「2026 年度业务复盘」内置模板项目 */
export function createAnnualReviewTemplate(): Project {
  return makeProject({
    name: '2026 年度业务复盘',
    description:
      '面向管理层与全员大会的年度经营复盘汇报：以年度刊物式排版依次呈现年度概览、收入与增长、业务结构、区域对比、重点项目、关键里程碑与明年规划。',
    templateId: 'annual-review',
    pages: [
      coverPage(),
      kpiPage(),
      revenuePage(),
      structurePage(),
      regionPage(),
      projectsPage(),
      milestonesPage(),
      planPage(),
    ],
    variables: [],
  });
}
