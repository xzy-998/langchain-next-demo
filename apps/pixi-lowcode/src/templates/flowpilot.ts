/**
 * 内置模板：FlowPilot 产品功能演示。
 * 虚构 SaaS 产品「FlowPilot · 团队流程自动化协作平台」的发布演示模板，
 * 深色控制台 + 电光薄荷视觉，共 7 页：封面、痛点、产品界面、核心流程、数据成效、客户之声与行动号召。
 */

import { CHART_PALETTE_DARK } from '@/shared/palette';
import type { GroupNode, Page, ProgressNode, Project, SceneNode, TextNode } from '@/shared/types';
import {
  act,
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
  shape,
  t,
  table,
  tabs,
  vars,
  when,
} from './helpers';

// 视觉常量：深色控制台 + 电光薄荷，辅以万寿菊与珊瑚色
const INK = '#0B1B1F';
const INK_2 = '#10262B';
const MINT = '#5FD3C4';
const MARIGOLD = '#F4B740';
const CORAL = '#FF7A59';
const CREAM = '#EAF4F2';
const LIGHT_BG = '#F4F7F5';
const MUTED_DARK = '#9CC2BC';
const MUTED_LIGHT = '#4E625E';
const TEAL = '#1D5C54';
const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

// 产品界面页的三张流程卡片（分组构建，内部坐标为相对坐标）
interface WorkflowCardInput {
  id: string;
  x: number;
  title: string;
  desc: string;
  iconName: string;
  accent: string;
  percent: number;
  duration: string;
  hotspot?: { id: string; label: string; tip: string; color: string };
}

function workflowCard(input: WorkflowCardInput): { card: GroupNode; bar: ProgressNode } {
  const bar = progress({
    id: `${input.id}-bar`,
    name: '流程进度',
    x: 20,
    y: 150,
    width: 388,
    height: 18,
    value: input.percent,
    trackColor: '#1E4A52',
    fillColor: input.accent,
    fillColor2: MINT,
    radius: 9,
    showLabel: false,
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 428,
      height: 252,
      fill: { type: 'solid', color: '#143239' },
      stroke: { color: '#2A555B', width: 2 },
      radius: 22,
    }),
    icon({ x: 20, y: 20, width: 32, height: 32, icon: input.iconName, color: input.accent, strokeWidth: 2 }),
    t({
      x: 62,
      y: 16,
      width: 230,
      height: 42,
      text: input.title,
      style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
    }),
    t({
      x: 308,
      y: 19,
      width: 100,
      height: 34,
      text: '运行中',
      padding: 2,
      background: { type: 'solid', color: '#123B3A' },
      radius: 17,
      style: { fontSize: 18, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      x: 20,
      y: 70,
      width: 388,
      height: 30,
      text: input.desc,
      style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.3 },
    }),
    t({
      x: 20,
      y: 112,
      width: 240,
      height: 32,
      text: `完成度 ${input.percent}%`,
      style: { fontSize: 18, color: '#B8D8D3', lineHeight: 1.3 },
    }),
    bar,
    t({
      x: 20,
      y: 186,
      width: 220,
      height: 30,
      text: `平均耗时 ${input.duration}`,
      style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
    }),
  ];
  if (input.hotspot) {
    children.push(
      hotspot({
        id: input.hotspot.id,
        x: 368,
        y: 184,
        width: 40,
        height: 40,
        label: input.hotspot.label,
        tip: input.hotspot.tip,
        color: input.hotspot.color,
        labelColor: CREAM,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 280,
      }),
    );
  }
  const card = group(children, {
    id: input.id,
    name: `${input.title}卡片`,
    x: input.x,
    y: 176,
    width: 428,
    height: 252,
  });
  return { card, bar };
}

// 数据成效页的 KPI 卡片（分组构建）
interface KpiInput {
  id: string;
  x: number;
  label: string;
  text: string;
  to: number;
  decimals: number;
  prefix: string;
  suffix: string;
  note: string;
  color: string;
  color2: string;
  percent: number;
}

function kpiCard(input: KpiInput): { card: GroupNode; counter: TextNode; bar: ProgressNode } {
  const counter = t({
    id: `${input.id}-counter`,
    x: 28,
    y: 58,
    width: 224,
    height: 84,
    text: input.text,
    counter: {
      from: 0,
      to: input.to,
      decimals: input.decimals,
      separator: false,
      prefix: input.prefix,
      suffix: input.suffix,
    },
    style: { fontSize: 60, fontWeight: 800, color: input.color, lineHeight: 1.2 },
  });
  const bar = progress({
    id: `${input.id}-bar`,
    x: 28,
    y: 154,
    width: 484,
    height: 18,
    value: input.percent,
    trackColor: '#1E4A52',
    fillColor: input.color,
    fillColor2: input.color2,
    radius: 9,
    showLabel: false,
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 540,
      height: 200,
      fill: { type: 'solid', color: '#12303A' },
      stroke: { color: '#28545B', width: 2 },
      radius: 24,
    }),
    t({
      x: 28,
      y: 20,
      width: 320,
      height: 38,
      text: input.label,
      style: { fontSize: 22, fontWeight: 600, color: MUTED_DARK, lineHeight: 1.3 },
    }),
    counter,
    t({
      x: 260,
      y: 86,
      width: 252,
      height: 34,
      text: input.note,
      style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
    }),
    bar,
  ];
  const card = group(children, { id: input.id, name: input.label, x: input.x, y: 252, width: 540, height: 200 });
  return { card, counter, bar };
}

// 核心流程页的三步卡片
interface StepInput {
  id: string;
  x: number;
  num: string;
  title: string;
  body: string;
  iconName: string;
  accent: string;
  tint: string;
}

function stepCard(input: StepInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 440,
      height: 248,
      fill: { type: 'solid', color: '#FFFFFF' },
      stroke: { color: '#DCE6E3', width: 2 },
      radius: 26,
      shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.07 },
    }),
    shape('roundRect', { x: 24, y: 68, width: 64, height: 64, fill: { type: 'solid', color: input.tint }, radius: 18 }),
    icon({ x: 40, y: 84, width: 32, height: 32, icon: input.iconName, color: input.accent, strokeWidth: 2 }),
    t({
      x: 24,
      y: 20,
      width: 80,
      height: 34,
      text: input.num,
      style: { fontFamily: MONO, fontSize: 22, fontWeight: 700, color: input.accent, lineHeight: 1.3 },
    }),
    t({
      x: 104,
      y: 78,
      width: 280,
      height: 46,
      text: input.title,
      style: { fontSize: 32, fontWeight: 700, color: INK, lineHeight: 1.2 },
    }),
    t({
      x: 28,
      y: 150,
      width: 384,
      height: 78,
      text: input.body,
      style: { fontSize: 20, color: MUTED_LIGHT, lineHeight: 1.55 },
    }),
  ];
  return group(children, { id: input.id, name: input.title, x: input.x, y: 308, width: 440, height: 248 });
}

// 结尾 CTA 页的四个回顾要点
interface RecapInput {
  id: string;
  x: number;
  num: string;
  title: string;
  desc: string;
}

function recapItem(input: RecapInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 400,
      height: 124,
      fill: { type: 'solid', color: '#12303A' },
      stroke: { color: '#2A555B', width: 1.5 },
      radius: 20,
    }),
    t({
      x: 24,
      y: 20,
      width: 50,
      height: 34,
      text: input.num,
      style: { fontFamily: MONO, fontSize: 20, fontWeight: 700, color: MINT, lineHeight: 1.3 },
    }),
    t({
      x: 76,
      y: 18,
      width: 300,
      height: 40,
      text: input.title,
      style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
    }),
    t({
      x: 24,
      y: 70,
      width: 352,
      height: 34,
      text: input.desc,
      style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.4 },
    }),
  ];
  return group(children, { id: input.id, name: input.title, x: input.x, y: 440, width: 400, height: 124 });
}

// 第 1 页：封面
function buildCoverPage(): Page {
  const p = page(
    'fp-cover',
    '封面',
    { type: 'gradient', color: INK, color2: INK_2, angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  // 顶部品牌与发布状态
  const logo = icon({ id: 'fp-c-logo', name: '品牌图标', x: 120, y: 94, width: 56, height: 56, icon: 'sparkles', color: MINT, strokeWidth: 2 });
  const brand = t({
    id: 'fp-c-brand',
    name: '品牌名',
    x: 192,
    y: 96,
    width: 280,
    height: 54,
    text: 'FlowPilot',
    style: { fontSize: 36, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
  });
  const chip = t({
    id: 'fp-c-chip',
    name: '发布状态',
    x: 1436,
    y: 94,
    width: 364,
    height: 52,
    text: 'PRODUCT LAUNCH · 2026',
    background: { type: 'solid', color: '#143238' },
    radius: 26,
    style: { fontFamily: MONO, fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, letterSpacing: 1, wrap: false },
  });

  // 主标题区
  const kicker = t({
    id: 'fp-c-kicker',
    name: '眉标',
    x: 120,
    y: 248,
    width: 760,
    height: 44,
    text: 'FLOWPILOT · 团队流程自动化协作平台',
    style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-c-title',
    name: '主标题',
    x: 116,
    y: 296,
    width: 1020,
    height: 162,
    text: 'FlowPilot',
    style: { fontSize: 138, fontWeight: 800, color: CREAM, lineHeight: 1.1, letterSpacing: -2 },
  });
  const tagline = t({
    id: 'fp-c-tagline',
    name: '标语',
    x: 120,
    y: 472,
    width: 1020,
    height: 94,
    text: '让每一条业务流程自动向前',
    style: { fontSize: 62, fontWeight: 600, color: CREAM, lineHeight: 1.3 },
  });
  const body = t({
    id: 'fp-c-body',
    name: '简介',
    x: 120,
    y: 586,
    width: 1040,
    height: 104,
    text: '从触发、编排到交付，FlowPilot 把跨系统的重复流转交给自动化引擎，团队只需专注真正重要的决策。',
    style: { fontSize: 28, color: MUTED_DARK, lineHeight: 1.65 },
  });

  // 行动按钮
  const btnDemo = btn({
    id: 'fp-c-btn-demo',
    name: '观看功能演示',
    x: 120,
    y: 738,
    width: 300,
    height: 68,
    label: '观看功能演示',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 24, fontWeight: 700, radius: 14, paddingX: 26 },
  });
  interact(btnDemo, 'click', [act.goto('fp-problem')]);

  const btnMetrics = btn({
    id: 'fp-c-btn-metrics',
    name: '数据成效',
    x: 444,
    y: 738,
    width: 240,
    height: 68,
    label: '数据成效',
    icon: 'chartLine',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#14383F', hoverBackground: '#1B4A52', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 14, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnMetrics, 'click', [act.goto('fp-metrics')]);

  // 右侧流程链路示意卡（分组构建，内部使用相对坐标）
  const cardBg = shape('roundRect', {
    id: 'fp-c-card',
    name: '流程示意卡',
    x: 0,
    y: 0,
    width: 560,
    height: 470,
    fill: { type: 'linear', color: '#12343A', color2: '#0E2227', angle: 145 },
    stroke: { color: '#275159', width: 2 },
    radius: 32,
  });

  const rows: { key: string; y: number; icon: string; color: string; title: string; sub: string }[] = [
    { key: 'r1', y: 46, icon: 'zap', color: MARIGOLD, title: '01  触发事件', sub: '表单 · 邮件 · Webhook' },
    { key: 'r2', y: 174, icon: 'layers', color: MINT, title: '02  智能编排', sub: '条件分支 · 并行审批' },
    { key: 'r3', y: 302, icon: 'send', color: CORAL, title: '03  自动交付', sub: '回写 CRM · 生成报表' },
  ];
  const rowNodes: SceneNode[] = [];
  for (const row of rows) {
    rowNodes.push(
      shape('roundRect', { name: `链路行 ${row.key}`, x: 40, y: row.y, width: 480, height: 92, fill: { type: 'solid', color: '#16343A' }, radius: 18 }),
      icon({ x: 102, y: row.y + 20, width: 52, height: 52, icon: row.icon, color: row.color, strokeWidth: 2 }),
      t({
        x: 176,
        y: row.y + 10,
        width: 320,
        height: 42,
        text: row.title,
        style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
      }),
      t({
        x: 176,
        y: row.y + 54,
        width: 320,
        height: 32,
        text: row.sub,
        style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.3 },
      }),
    );
  }
  const arrow1 = shape('arrow', {
    id: 'fp-c-arrow1',
    name: '链路箭头一',
    x: 114,
    y: 144,
    width: 28,
    height: 24,
    rotation: 90,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 4, opacity: 0.9 },
    arrowEnd: true,
  });
  const arrow2 = shape('arrow', {
    id: 'fp-c-arrow2',
    name: '链路箭头二',
    x: 114,
    y: 272,
    width: 28,
    height: 24,
    rotation: 90,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 4, opacity: 0.9 },
    arrowEnd: true,
  });
  const pipeline = group([cardBg, ...rowNodes, arrow1, arrow2], {
    id: 'fp-c-pipeline',
    name: '流程链路示意',
    x: 1220,
    y: 250,
    width: 560,
    height: 470,
  });

  // 底部装饰流程线与页脚
  const decoLine = shape('arrow', {
    id: 'fp-c-line',
    name: '底部流程线',
    x: 120,
    y: 900,
    width: 1680,
    height: 24,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 3, opacity: 0.5 },
    arrowEnd: true,
  });
  const dot1 = shape('ellipse', { id: 'fp-c-dot1', name: '节点一', x: 480, y: 905, width: 14, height: 14, fill: { type: 'solid', color: MARIGOLD } });
  const dot2 = shape('ellipse', { id: 'fp-c-dot2', name: '节点二', x: 960, y: 905, width: 14, height: 14, fill: { type: 'solid', color: MINT } });
  const dot3 = shape('ellipse', { id: 'fp-c-dot3', name: '节点三', x: 1440, y: 905, width: 14, height: 14, fill: { type: 'solid', color: CORAL } });
  const foot = t({
    id: 'fp-c-foot',
    name: '页脚',
    x: 120,
    y: 944,
    width: 900,
    height: 34,
    text: '© 2026 FlowPilot Inc. · 产品发布会演示',
    style: { fontSize: 20, color: '#6F9893', lineHeight: 1.3 },
  });

  const sparkles = effect({
    id: 'fp-c-sparkles',
    name: '开场星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 26,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  p.nodes.push(
    sparkles,
    logo,
    brand,
    chip,
    kicker,
    title,
    tagline,
    body,
    btnDemo,
    btnMetrics,
    pipeline,
    decoLine,
    dot1,
    dot2,
    dot3,
    foot,
  );

  // 入场动效：首个片段采用 delay 0，其余按阅读顺序错峰出现
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(logo, 'fadeIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(brand, 'fadeIn', { startMode: 'delay', delay: 40, duration: 420 });
  animate(chip, 'fadeIn', { startMode: 'delay', delay: 140 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(tagline, 'riseIn', { startMode: 'delay', delay: 180 });
  animate(body, 'riseIn', { startMode: 'delay', delay: 260 });
  animate(btnDemo, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(btnMetrics, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(pipeline, 'slideInRight', { startMode: 'delay', delay: 260 });
  animate(arrow1, 'drawLine', { startMode: 'delay', delay: 640, duration: 460 });
  animate(arrow2, 'drawLine', { startMode: 'delay', delay: 780, duration: 460 });
  animate(decoLine, 'drawLine', { startMode: 'delay', delay: 460, duration: 1200 });
  animate(dot1, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1600 });
  animate(dot2, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1600 });
  animate(dot3, 'pulseLoop', { startMode: 'delay', delay: 1300, duration: 1600 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 720 });

  notes(
    p,
    '开场先抛定位：FlowPilot 是一个团队流程自动化协作平台，主张是「让每一条业务流程自动向前」。右侧卡片用三步链路预告产品逻辑——触发、编排、交付。提示听众后续会看到真实界面模拟、三步流程拆解和上线 6 个月的量化成效；底部按钮可随时跳到痛点页或直接看数据。',
  );
  return p;
}
// 第 2 页：痛点与方案（浅色对比页）
function buildProblemPage(): Page {
  const p = page(
    'fp-problem',
    '痛点与方案',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-p-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '01 · 痛点与方案',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-p-title',
    x: 120,
    y: 132,
    width: 1360,
    height: 80,
    text: '从「人追流程」到「流程自动跑」',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-p-sub',
    x: 120,
    y: 224,
    width: 1200,
    height: 44,
    text: '跨系统的审批、提醒与数据搬运，本该由系统完成。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-p-btn-next',
    x: 1520,
    y: 128,
    width: 280,
    height: 64,
    label: '查看产品界面',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-product')]);

  // 左卡：过去的人工流转
  const oldCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 780,
        height: 340,
        fill: { type: 'solid', color: '#FFFFFF' },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 28,
        shadow: { enabled: true, color: INK, blur: 32, offsetX: 0, offsetY: 14, opacity: 0.08 },
      }),
      t({
        x: 40,
        y: 36,
        width: 110,
        height: 44,
        text: '过去',
        background: { type: 'solid', color: '#FFEFE9' },
        radius: 22,
        style: { fontSize: 20, fontWeight: 700, color: '#A0472E', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        x: 40,
        y: 100,
        width: 600,
        height: 58,
        text: '人工流转',
        style: { fontSize: 40, fontWeight: 700, color: INK, lineHeight: 1.25 },
      }),
      t({
        x: 40,
        y: 176,
        width: 700,
        height: 138,
        text: '邮件与群消息来回确认，节点容易漏\n负责人出差，审批就卡在半路\n数据靠人工抄录到表格与 CRM',
        style: { fontSize: 24, color: '#3B4D49', lineHeight: 1.75 },
      }),
    ],
    { id: 'fp-p-card-old', name: '人工流转卡片', x: 120, y: 300, width: 780, height: 340 },
  );

  // 右卡：现在的自动流转
  const newCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 780,
        height: 340,
        fill: { type: 'linear', color: '#12343A', color2: INK, angle: 140 },
        stroke: { color: MINT, width: 2 },
        radius: 28,
        shadow: { enabled: true, color: INK, blur: 32, offsetX: 0, offsetY: 14, opacity: 0.16 },
      }),
      t({
        x: 40,
        y: 36,
        width: 110,
        height: 44,
        text: '现在',
        background: { type: 'solid', color: '#143D40' },
        radius: 22,
        style: { fontSize: 20, fontWeight: 700, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      icon({ x: 680, y: 28, width: 48, height: 48, icon: 'zap', color: MARIGOLD, strokeWidth: 2 }),
      t({
        x: 40,
        y: 100,
        width: 640,
        height: 58,
        text: 'FlowPilot 自动流转',
        style: { fontSize: 40, fontWeight: 700, color: CREAM, lineHeight: 1.25 },
      }),
      t({
        x: 40,
        y: 176,
        width: 700,
        height: 138,
        text: '触发后自动分派，责任人实时收到提醒\n条件分支与并行审批，7×24 小时不间断\n结果自动回写系统，全程留痕可追溯',
        style: { fontSize: 24, color: '#CFE7E3', lineHeight: 1.75 },
      }),
    ],
    { id: 'fp-p-card-new', name: '自动流转卡片', x: 1020, y: 300, width: 780, height: 340 },
  );

  // 细节切换按钮与两个默认隐藏的说明面板
  const toggleOld = btn({
    id: 'fp-p-toggle-old',
    x: 120,
    y: 664,
    width: 330,
    height: 56,
    label: '展开人工流程细节',
    icon: 'clock',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#FFF4EF', textColor: '#A0472E', fontSize: 22, fontWeight: 600, radius: 14, paddingX: 22, borderColor: '#F0C4B7', borderWidth: 2 },
  });
  interact(toggleOld, 'click', [act.toggle('fp-p-detail-old', 'slideLeft')]);
  animate(toggleOld, 'pop');

  const toggleNew = btn({
    id: 'fp-p-toggle-new',
    x: 472,
    y: 664,
    width: 330,
    height: 56,
    label: '展开自动流程细节',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EAF8F5', textColor: '#0F5F56', fontSize: 22, fontWeight: 600, radius: 14, paddingX: 22, borderColor: '#9FDAD2', borderWidth: 2 },
  });
  interact(toggleNew, 'click', [act.toggle('fp-p-detail-new', 'slideRight')]);
  animate(toggleNew, 'pop');

  const detailOld = t({
    id: 'fp-p-detail-old',
    name: '人工流程细节',
    x: 120,
    y: 740,
    width: 780,
    height: 104,
    visible: false,
    text: '人工流程的 6 个交接点：提交 → 邮件通知 → 等待回复 → 手工汇总 → Excel 回传 → 再次确认。',
    padding: 16,
    background: { type: 'solid', color: '#FFF4EF' },
    radius: 18,
    style: { fontSize: 22, color: '#6B3A2B', lineHeight: 1.5, valign: 'middle' },
  });
  const detailNew = t({
    id: 'fp-p-detail-new',
    name: '自动流程细节',
    x: 1020,
    y: 740,
    width: 780,
    height: 104,
    visible: false,
    text: '自动流程 0 次人工转交：表单触发 → 规则路由 → 并行审批 → 自动回写 CRM → 推送结果通知。',
    padding: 16,
    background: { type: 'solid', color: '#E8F7F4' },
    radius: 18,
    style: { fontSize: 22, color: '#13544D', lineHeight: 1.5, valign: 'middle' },
  });

  // 底部前后对比数据条
  const countOld = t({
    id: 'fp-p-count-old',
    x: 380,
    y: 18,
    width: 250,
    height: 60,
    text: '4.5 小时',
    counter: { from: 0, to: 4.5, decimals: 1, separator: false, prefix: '', suffix: ' 小时' },
    style: { fontSize: 46, fontWeight: 800, color: '#FF9C84', lineHeight: 1.3, valign: 'middle' },
  });
  const countNew = t({
    id: 'fp-p-count-new',
    x: 716,
    y: 14,
    width: 280,
    height: 68,
    text: '18 分钟',
    counter: { from: 0, to: 18, decimals: 0, separator: false, prefix: '', suffix: ' 分钟' },
    style: { fontSize: 54, fontWeight: 800, color: MINT, lineHeight: 1.25, valign: 'middle' },
  });
  const spark = icon({ x: 1550, y: 28, width: 40, height: 40, icon: 'sparkles', color: MARIGOLD, strokeWidth: 2 });
  const strip = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 1680,
        height: 96,
        fill: { type: 'linear', color: '#10262B', color2: INK, angle: 135 },
        radius: 24,
      }),
      t({
        x: 42,
        y: 24,
        width: 300,
        height: 48,
        text: '平均处理时长',
        style: { fontSize: 26, fontWeight: 600, color: '#B8D8D3', lineHeight: 1.3, valign: 'middle' },
      }),
      countOld,
      icon({ x: 650, y: 28, width: 40, height: 40, icon: 'arrowRight', color: MINT, strokeWidth: 2 }),
      countNew,
      t({
        x: 1160,
        y: 24,
        width: 320,
        height: 48,
        text: '效率提升 14.5 倍',
        background: { type: 'solid', color: '#16343A' },
        radius: 24,
        style: { fontSize: 24, fontWeight: 700, color: MARIGOLD, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      spark,
    ],
    { id: 'fp-p-strip', name: '前后对比数据条', x: 120, y: 868, width: 1680, height: 96 },
  );

  p.nodes.push(kicker, title, subtitle, btnNext, oldCard, newCard, toggleOld, toggleNew, detailOld, detailNew, strip);

  // 入场动效
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 180 });
  animate(oldCard, 'slideInLeft', { startMode: 'delay', delay: 280 });
  animate(newCard, 'slideInRight', { startMode: 'delay', delay: 360 });
  animate(toggleOld, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(toggleNew, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 600, duration: 520 });
  animate(countOld, 'counterUp', { startMode: 'delay', delay: 1000, duration: 1400 });
  animate(countNew, 'counterUp', { startMode: 'delay', delay: 1100, duration: 1400 });
  animate(spark, 'breathe', { startMode: 'delay', delay: 900, duration: 2400 });

  notes(
    p,
    '这一页用左右对比讲清价值落差：左边「人工流转」的痛点是节点容易漏、审批卡住、数据靠手抄；右边「FlowPilot 自动流转」从触发、并行审批到自动回写全程不需要人工转交。两个按钮可分别展开细节面板，底部数据条用 4.5 小时到 18 分钟的变化把「快」变成可感知的数字，效率提升约 14.5 倍。',
  );
  return p;
}

// 第 3 页：产品界面模拟（深色）
function buildProductPage(): Page {
  const p = page(
    'fp-product',
    '产品界面模拟',
    { type: 'gradient', color: INK, color2: INK_2, angle: 150 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-u-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '02 · 产品界面',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-u-title',
    x: 120,
    y: 132,
    width: 1300,
    height: 80,
    text: '一个工作台，看清每一条流程',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const btnNext = btn({
    id: 'fp-u-btn-next',
    x: 1500,
    y: 136,
    width: 300,
    height: 64,
    label: '查看运行流程',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-flow')]);

  // 浏览器窗口：顶栏与内容区（分组内全部使用相对坐标）
  const barTop = shape('roundRect', { x: 0, y: 0, width: 1680, height: 64, fill: { type: 'solid', color: '#15343B' }, radius: 28 });
  const barFill = shape('rect', { x: 0, y: 32, width: 1680, height: 32, fill: { type: 'solid', color: '#15343B' }, radius: 0 });
  const bodyBg = shape('roundRect', {
    x: 0,
    y: 64,
    width: 1680,
    height: 616,
    fill: { type: 'solid', color: '#0C2025' },
    stroke: { color: '#2A5057', width: 2 },
    radius: 28,
  });
  const dot1 = shape('ellipse', { x: 40, y: 24, width: 16, height: 16, fill: { type: 'solid', color: CORAL } });
  const dot2 = shape('ellipse', { x: 68, y: 24, width: 16, height: 16, fill: { type: 'solid', color: MARIGOLD } });
  const dot3 = shape('ellipse', { x: 96, y: 24, width: 16, height: 16, fill: { type: 'solid', color: MINT } });
  const url = t({
    x: 540,
    y: 14,
    width: 600,
    height: 36,
    text: 'app.flowpilot.example/workspace',
    background: { type: 'solid', color: '#08181C' },
    radius: 18,
    style: { fontFamily: MONO, fontSize: 18, color: MUTED_DARK, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  // 侧边导航
  const hsNav = hotspot({
    id: 'fp-u-hs-nav',
    x: 32,
    y: 480,
    width: 44,
    height: 44,
    label: '模板中心',
    tip: '内置 60+ 行业流程模板，覆盖市场、财务、客服等场景，一键启用并按角色自动分派。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const sidebar = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 240, height: 568, fill: { type: 'solid', color: '#12303A' }, radius: 20 }),
      icon({ x: 20, y: 22, width: 32, height: 32, icon: 'sparkles', color: MINT, strokeWidth: 2 }),
      t({ x: 62, y: 22, width: 160, height: 36, text: 'FlowPilot', style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.2 } }),
      shape('roundRect', { x: 12, y: 84, width: 216, height: 52, fill: { type: 'solid', color: '#1B4650' }, radius: 14 }),
      icon({ x: 30, y: 98, width: 24, height: 24, icon: 'home', color: MINT, strokeWidth: 2 }),
      t({ x: 66, y: 94, width: 130, height: 32, text: '工作台', style: { fontSize: 20, fontWeight: 600, color: CREAM, lineHeight: 1.3 } }),
      icon({ x: 30, y: 158, width: 24, height: 24, icon: 'zap', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 154, width: 130, height: 32, text: '流程', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      icon({ x: 30, y: 218, width: 24, height: 24, icon: 'users', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 214, width: 130, height: 32, text: '客户', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      icon({ x: 30, y: 278, width: 24, height: 24, icon: 'chartBar', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 274, width: 130, height: 32, text: '报表', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      hsNav,
    ],
    { id: 'fp-u-sidebar', name: '侧边导航', x: 24, y: 88, width: 240, height: 568 },
  );

  // 主区标题与运行状态
  const heading = t({
    x: 288,
    y: 88,
    width: 360,
    height: 42,
    text: '工作台概览',
    style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.25 },
  });
  const sub = t({
    x: 288,
    y: 132,
    width: 360,
    height: 28,
    text: '全部流程实时状态',
    style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
  });
  const badge = t({
    x: 1404,
    y: 88,
    width: 240,
    height: 44,
    text: '● 自动化运行中',
    background: { type: 'solid', color: '#123B3A' },
    radius: 22,
    style: { fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  // 三张流程卡片（含一个进度热点）
  const c1 = workflowCard({
    id: 'fp-u-card1',
    x: 288,
    title: '新客户入驻',
    desc: '表单提交 → 资质审核 → 开通账号',
    iconName: 'user',
    accent: MARIGOLD,
    percent: 82,
    duration: '6 分钟',
    hotspot: {
      id: 'fp-u-hs-progress',
      label: '实时进度',
      tip: '每张卡片实时展示流程进度与平均耗时，卡点环节一目了然。',
      color: MINT,
    },
  });
  const c2 = workflowCard({
    id: 'fp-u-card2',
    x: 746,
    title: '合同审批',
    desc: '提交合同 → 法务并联 → 电子签章',
    iconName: 'file',
    accent: MINT,
    percent: 64,
    duration: '3 分钟',
  });
  const c3 = workflowCard({
    id: 'fp-u-card3',
    x: 1204,
    title: '月度经营报表',
    desc: '汇总数据 → 生成报表 → 邮件分发',
    iconName: 'chartBar',
    accent: CORAL,
    percent: 45,
    duration: '12 分钟',
  });

  // 运行日志条
  const hsLog = hotspot({
    id: 'fp-u-hs-log',
    x: 1296,
    y: 44,
    width: 44,
    height: 44,
    label: '实时日志',
    tip: '所有自动化步骤均写入运行日志，异常自动告警并支持断点重试。',
    color: CORAL,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 280,
  });
  const log = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1368, height: 164, fill: { type: 'solid', color: '#10282E' }, radius: 20 }),
      t({
        x: 24,
        y: 14,
        width: 1120,
        height: 140,
        text: '10:42:08  新客户入驻 · 步骤 3/4 已自动回写 CRM\n10:41:52  合同审批 · 法务节点已自动通过\n10:41:30  月度经营报表 · 已汇总 12 个数据源\n10:41:12  FlowPilot 引擎 · 今日已自动处理 1,284 个节点',
        style: { fontFamily: MONO, fontSize: 20, color: '#8FBDB7', lineHeight: 1.65 },
      }),
      hsLog,
    ],
    { id: 'fp-u-log', name: '运行日志', x: 288, y: 452, width: 1368, height: 164 },
  );

  const browser = group(
    [barTop, barFill, bodyBg, dot1, dot2, dot3, url, sidebar, heading, sub, badge, c1.card, c2.card, c3.card, log],
    { id: 'fp-u-browser', name: '浏览器窗口模拟', x: 120, y: 260, width: 1680, height: 680 },
  );

  p.nodes.push(kicker, title, btnNext, browser);

  // 入场动效：窗口淡入，内部元素依次错峰
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 160 });
  animate(browser, 'fadeIn', { startMode: 'delay', delay: 220, duration: 520 });
  animate(sidebar, 'slideInLeft', { startMode: 'delay', delay: 340, duration: 560 });
  animate(heading, 'fadeIn', { startMode: 'delay', delay: 320 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 360 });
  animate(badge, 'pulseLoop', { startMode: 'delay', delay: 700, duration: 1800 });
  animate(c1.card, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(c2.card, 'riseIn', { startMode: 'delay', delay: 480 });
  animate(c3.card, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(c1.bar, 'barFill', { startMode: 'delay', delay: 820, duration: 1100 });
  animate(c2.bar, 'barFill', { startMode: 'delay', delay: 900, duration: 1100 });
  animate(c3.bar, 'barFill', { startMode: 'delay', delay: 980, duration: 1100 });
  animate(log, 'fadeIn', { startMode: 'delay', delay: 660 });

  notes(
    p,
    '这一页模拟 FlowPilot 的真实工作台。左侧导航是工作台、流程、客户、报表四个入口；主区三张流程卡片分别展示新客户入驻、合同审批和月度经营报表的实时运行状态与进度；底部日志条滚动展示引擎自动执行的每一步。三个热点可点击查看说明：模板中心、实时进度与实时日志。强调「可视化 + 可追溯」是管理者的安全感来源。',
  );
  return p;
}
// 第 4 页：核心流程（浅色）
function buildFlowPage(): Page {
  const p = page(
    'fp-flow',
    '核心流程',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-f-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '03 · 核心流程',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-f-title',
    x: 120,
    y: 132,
    width: 1260,
    height: 80,
    text: '三步，让流程自己跑起来',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-f-sub',
    x: 120,
    y: 224,
    width: 1200,
    height: 44,
    text: '从事件触发到结果交付，每一步都可视、可控、可回溯。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-f-btn-next',
    x: 1520,
    y: 132,
    width: 280,
    height: 64,
    label: '查看数据成效',
    icon: 'chartLine',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-metrics')]);

  // 三步流程卡片
  const step1 = stepCard({
    id: 'fp-f-step1',
    x: 120,
    num: '01',
    title: '触发',
    body: '表单、邮件、Webhook 或定时任务，一键接入并建立上下文。',
    iconName: 'zap',
    accent: '#B98412',
    tint: '#FFF3D9',
  });
  const step2 = stepCard({
    id: 'fp-f-step2',
    x: 740,
    num: '02',
    title: '编排',
    body: '拖拽定义分支与并行审批，按角色自动分派，规则实时生效。',
    iconName: 'layers',
    accent: '#128C7E',
    tint: '#E2F6F2',
  });
  const step3 = stepCard({
    id: 'fp-f-step3',
    x: 1360,
    num: '03',
    title: '交付',
    body: '自动回写 CRM、生成报表并推送通知，全过程留痕可追溯。',
    iconName: 'send',
    accent: '#D95B3A',
    tint: '#FFEDE6',
  });

  // 连接箭头
  const arrow1 = shape('arrow', {
    id: 'fp-f-arrow1',
    name: '步骤箭头一',
    x: 590,
    y: 418,
    width: 120,
    height: 28,
    fill: { type: 'none' },
    stroke: { color: TEAL, width: 4, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });
  const arrow2 = shape('arrow', {
    id: 'fp-f-arrow2',
    name: '步骤箭头二',
    x: 1210,
    y: 418,
    width: 120,
    height: 28,
    fill: { type: 'none' },
    stroke: { color: TEAL, width: 4, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });

  // 步骤详情标签页
  const detail = tabs({
    id: 'fp-f-tabs',
    name: '步骤详情',
    x: 120,
    y: 618,
    width: 1680,
    height: 330,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'fp-f-tab-1',
        label: '01 触发',
        icon: 'zap',
        title: '事件接入，一秒响应',
        body: '支持表单、邮件、Webhook、定时任务与第三方应用事件，自动解析字段并建立流程上下文；每个触发源都可以单独配置校验规则与权限边界。',
      },
      {
        id: 'fp-f-tab-2',
        label: '02 编排',
        icon: 'layers',
        title: '可视化编排，规则驱动',
        body: '在画布上拖拽节点即可定义条件分支、并行审批与超时提醒；按角色自动分派责任人，规则变更无需开发即可即时生效。',
      },
      {
        id: 'fp-f-tab-3',
        label: '03 交付',
        icon: 'send',
        title: '自动交付，全程留痕',
        body: '流程完成后自动回写 CRM 与数据仓库，生成报表并推送消息；每一步执行都写入日志，异常自动告警并支持断点重试。',
      },
    ],
    style: {
      accent: TEAL,
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      tabBg: '#E8F0EE',
      activeTabColor: '#0F5F56',
      tabColor: MUTED_LIGHT,
      titleColor: INK,
      bodyColor: '#3B4D49',
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 21,
      titleSize: 28,
      tabSize: 20,
    },
  });

  p.nodes.push(kicker, title, subtitle, btnNext, step1, step2, step3, arrow1, arrow2, detail);

  // 入场动效与点击弹跳
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 200 });
  animate(step1, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(step2, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(step3, 'riseIn', { startMode: 'delay', delay: 500 });
  animate(arrow1, 'drawLine', { startMode: 'delay', delay: 470, duration: 560 });
  animate(arrow2, 'drawLine', { startMode: 'delay', delay: 650, duration: 560 });
  animate(detail, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(step1, 'pop');
  animate(step2, 'pop');
  animate(step3, 'pop');

  notes(
    p,
    '核心流程用三步讲清楚产品怎么工作：触发、编排、交付。上方三张卡片之间用箭头串联，点击任意卡片会轻微弹跳提示；下方标签页可分别查看每一步的能力细节——多源事件接入、可视化规则编排、自动回写与全程留痕。讲这一页时强调「无需开发，业务人员自己就能改规则」。',
  );
  return p;
}

// 第 5 页：数据成效（深色 + 深色图表色板）
function buildMetricsPage(): Page {
  const p = page(
    'fp-metrics',
    '数据成效',
    { type: 'gradient', color: INK, color2: INK_2, angle: 150 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-m-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '04 · 数据成效',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-m-title',
    x: 120,
    y: 132,
    width: 1300,
    height: 80,
    text: '上线 6 个月，效率被重新定义',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const btnNext = btn({
    id: 'fp-m-btn-next',
    x: 1500,
    y: 128,
    width: 300,
    height: 64,
    label: '听听客户怎么说',
    icon: 'message',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-voices')]);

  // 三个 KPI 指标卡
  const kpi1 = kpiCard({
    id: 'fp-m-kpi1',
    x: 120,
    label: '流程自动化率',
    text: '78%',
    to: 78,
    decimals: 0,
    prefix: '',
    suffix: '%',
    note: '较上线前 +41 个百分点',
    color: MINT,
    color2: '#B7F0E4',
    percent: 78,
  });
  const kpi2 = kpiCard({
    id: 'fp-m-kpi2',
    x: 690,
    label: '平均交付周期',
    text: '-62%',
    to: 62,
    decimals: 0,
    prefix: '-',
    suffix: '%',
    note: '较上线前缩短 3.2 天',
    color: MARIGOLD,
    color2: '#FFE1A3',
    percent: 62,
  });
  const kpi3 = kpiCard({
    id: 'fp-m-kpi3',
    x: 1260,
    label: '客户满意度',
    text: '4.8/5',
    to: 4.8,
    decimals: 1,
    prefix: '',
    suffix: '/5',
    note: 'NPS 提升至 71',
    color: CORAL,
    color2: '#FFC2B0',
    percent: 96,
  });

  // 柱状图：上线 6 个月交付天数变化
  const trend = chart({
    id: 'fp-m-chart',
    name: '效率变化图表',
    x: 120,
    y: 492,
    width: 920,
    height: 460,
    chartType: 'bar',
    title: '上线 6 个月效率变化（平均交付天数）',
    categories: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月'],
    series: [
      { name: '传统人工流程', values: [6.1, 5.7, 5.4, 5.0, 4.8, 4.5], color: CHART_PALETTE_DARK[0] },
      { name: 'FlowPilot 客户', values: [5.0, 4.1, 3.3, 2.8, 2.3, 2.0], color: CHART_PALETTE_DARK[1] },
    ],
    options: {
      palette: [...CHART_PALETTE_DARK],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: true,
      valuePrefix: '',
      valueSuffix: ' 天',
      fontSize: 16,
      titleSize: 24,
      titleColor: CREAM,
      textColor: '#B8D8D3',
      axisColor: '#3B666C',
      gridColor: '#1E3F45',
      barRadius: 8,
      donutInner: 0.58,
      background: '#11292F',
      radius: 24,
      padding: 28,
      legendPosition: 'top',
    },
  });

  // 团队前后对比表格
  const compare = table({
    id: 'fp-m-table',
    name: '团队前后对比',
    x: 1072,
    y: 492,
    width: 728,
    height: 300,
    columns: ['团队', '流程指标', '使用前', '使用后', '变化'],
    rows: [
      ['市场团队', '活动上线周期', '6.4 小时', '1.8 小时', '-72%'],
      ['财务团队', '报销审批时长', '3.5 天', '0.9 天', '-74%'],
      ['客服团队', '工单首响时间', '42 分钟', '9 分钟', '-79%'],
    ],
    columnWeights: [1.1, 1.55, 1.05, 1.05, 0.85],
    style: {
      headerBg: '#15373F',
      headerColor: MINT,
      rowBg: '#10262B',
      altRowBg: '#13303A',
      borderColor: '#234A52',
      borderWidth: 1,
      textColor: '#D8ECE8',
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 18,
      rowHeight: 78,
      headerHeight: 60,
      radius: 20,
      align: 'left',
    },
  });

  const insight = t({
    id: 'fp-m-insight',
    name: '阶段结论',
    x: 1072,
    y: 816,
    width: 728,
    height: 120,
    text: '上线 6 个月，3 个团队的平均交付周期从 5.2 天降至 2.0 天，自动化率稳定在 78%。',
    padding: 20,
    background: { type: 'solid', color: '#12303A' },
    radius: 20,
    style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
  });

  p.nodes.push(kicker, title, btnNext, kpi1.card, kpi2.card, kpi3.card, trend, compare, insight);

  // 入场动效
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 140 });
  animate(kpi1.card, 'riseIn', { startMode: 'delay', delay: 240 });
  animate(kpi2.card, 'riseIn', { startMode: 'delay', delay: 320 });
  animate(kpi3.card, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(kpi1.counter, 'counterUp', { startMode: 'delay', delay: 520, duration: 1500 });
  animate(kpi2.counter, 'counterUp', { startMode: 'delay', delay: 600, duration: 1500 });
  animate(kpi3.counter, 'counterUp', { startMode: 'delay', delay: 680, duration: 1500 });
  animate(kpi1.bar, 'barFill', { startMode: 'delay', delay: 640, duration: 1200 });
  animate(kpi2.bar, 'barFill', { startMode: 'delay', delay: 720, duration: 1200 });
  animate(kpi3.bar, 'barFill', { startMode: 'delay', delay: 800, duration: 1200 });
  animate(trend, 'chartReveal', { startMode: 'delay', delay: 560, duration: 1200 });
  animate(compare, 'slideInRight', { startMode: 'delay', delay: 640 });
  animate(insight, 'fadeIn', { startMode: 'delay', delay: 800 });

  notes(
    p,
    '用三个硬指标开场：流程自动化率 78%、平均交付周期下降 62%、客户满意度 4.8/5，数字会随入场滚动到目标值。左侧柱状图对比传统人工流程与 FlowPilot 客户在 6 个月内的平均交付天数，差距从 1.1 天拉大到 2.5 天；右侧表格列出市场、财务、客服三个团队的具体指标变化，说明成效并非来自单一场景。',
  );
  return p;
}
// 第 6 页：客户之声（浅色，翻转卡片）
function buildVoicesPage(): Page {
  const p = page(
    'fp-voices',
    '客户之声',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideRight', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-v-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '05 · 客户之声',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-v-title',
    x: 120,
    y: 132,
    width: 1400,
    height: 80,
    text: '他们已经把流程交给 FlowPilot',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-v-sub',
    x: 120,
    y: 224,
    width: 1300,
    height: 44,
    text: '来自制造、零售与互联网团队的 3 个落地故事，点击卡片查看成果。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnTrial = btn({
    id: 'fp-v-btn-trial',
    x: 1540,
    y: 128,
    width: 260,
    height: 64,
    label: '开始试用',
    icon: 'rocket',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnTrial, 'click', [act.setVar('fp_trial_clicked', 'yes'), act.goto('fp-cta')]);

  // 三张翻转卡片：正面是客户原声，背面是落地成果
  const card1 = flip({
    id: 'fp-v-flip1',
    name: '制造客户案例',
    x: 120,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '华东精密制造',
      body: '「审批卡在邮箱里，交期一拖再拖。」\n\n运营总监 陈磊',
      background: '#FFFFFF',
      color: INK,
      accent: TEAL,
    },
    back: {
      title: '交付周期 -68%',
      body: '上线 3 个月，采购与排产审批全面自动化，平均交付周期从 5.2 天缩短至 1.7 天。',
      background: INK,
      color: CREAM,
      accent: MINT,
    },
  });

  const card2 = flip({
    id: 'fp-v-flip2',
    name: '零售客户案例',
    x: 710,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '星野零售',
      body: '「200 家门店补货单，全靠人工汇总。」\n\n供应链负责人 林薇',
      background: '#FFFFFF',
      color: INK,
      accent: '#B98412',
    },
    back: {
      title: '补货效率 +3.4 倍',
      body: '补货单自动汇总与分派，门店缺货率下降 41%，区域经理每天节省 2.5 小时。',
      background: MARIGOLD,
      color: INK,
      accent: INK,
    },
  });

  const card3 = flip({
    id: 'fp-v-flip3',
    name: '互联网客户案例',
    x: 1300,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '云帆科技',
      body: '「客户入驻要走 9 个系统，体验太差。」\n\n客户成功副总裁 周远',
      background: '#FFFFFF',
      color: INK,
      accent: '#D95B3A',
    },
    back: {
      title: '入驻时长 18 分钟',
      body: '新客户入驻流程全自动串联，开通时长从 4.5 小时降至 18 分钟，NPS 提升 23。',
      background: CORAL,
      color: INK,
      accent: INK,
    },
  });

  const hint = t({
    id: 'fp-v-hint',
    x: 120,
    y: 820,
    width: 1100,
    height: 40,
    text: '点击任意卡片翻转，查看行业落地成果与关键数据',
    style: { fontSize: 22, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const footnote = t({
    id: 'fp-v-footnote',
    x: 120,
    y: 876,
    width: 1100,
    height: 34,
    text: '数据来源：客户实际使用统计（2026 年 1—6 月），已获授权展示。',
    style: { fontSize: 20, color: '#6B7F7B', lineHeight: 1.3 },
  });

  p.nodes.push(kicker, title, subtitle, btnTrial, card1, card2, card3, hint, footnote);

  // 入场动效：三张卡片由小变大依次出现
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnTrial, 'slideInRight', { startMode: 'delay', delay: 200 });
  animate(card1, 'zoomIn', { startMode: 'delay', delay: 300 });
  animate(card2, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(card3, 'zoomIn', { startMode: 'delay', delay: 580 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(footnote, 'fadeIn', { startMode: 'delay', delay: 800 });

  notes(
    p,
    '客户之声选制造、零售、互联网三个行业各一张翻转卡片：正面是客户原话和身份，背面是量化成果。华东精密制造交付周期缩短 68%，星野零售补货效率提升 3.4 倍，云帆科技客户入驻时长降到 18 分钟。可以现场点击卡片翻转，制造「揭秘」节奏；右上角「开始试用」会记录试用意向并进入结尾页。',
  );
  return p;
}

// 第 7 页：结尾行动号召（深色）
function buildCtaPage(): Page {
  const p = page(
    'fp-cta',
    '结尾 CTA',
    { type: 'gradient', color: INK, color2: INK_2, angle: 160 },
    { type: 'fade', duration: 500, easing: 'easeInOutCubic' },
  );

  const confetti = effect({
    id: 'fp-x-confetti',
    name: '彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  const kicker = t({
    id: 'fp-x-kicker',
    x: 120,
    y: 96,
    width: 420,
    height: 34,
    text: '06 · 立即开始',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const trialChip = t({
    id: 'fp-x-trial-chip',
    name: '试用资格提示',
    x: 1400,
    y: 100,
    width: 400,
    height: 52,
    visible: false,
    text: '试用资格已激活 · 团队版 14 天',
    background: { type: 'solid', color: '#123B3A' },
    radius: 26,
    style: { fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const title = t({
    id: 'fp-x-title',
    x: 116,
    y: 164,
    width: 1680,
    height: 136,
    text: '把重复工作交给 FlowPilot',
    style: { fontSize: 92, fontWeight: 800, color: CREAM, lineHeight: 1.2, letterSpacing: -1 },
  });
  const subtitle = t({
    id: 'fp-x-sub',
    x: 120,
    y: 324,
    width: 1200,
    height: 52,
    text: '从今天起，让每一条业务流程自动向前。',
    style: { fontSize: 34, color: '#B8D8D3', lineHeight: 1.4 },
  });

  // 四个回顾要点
  const recap1 = recapItem({ id: 'fp-x-recap1', x: 120, num: '01', title: '事件一键接入', desc: '表单、邮件、Webhook 等 60+ 应用' });
  const recap2 = recapItem({ id: 'fp-x-recap2', x: 544, num: '02', title: '可视化智能编排', desc: '分支、并行审批与超时提醒' });
  const recap3 = recapItem({ id: 'fp-x-recap3', x: 968, num: '03', title: '自动交付与回写', desc: '同步 CRM、报表与消息通知' });
  const recap4 = recapItem({ id: 'fp-x-recap4', x: 1392, num: '04', title: '全程留痕可追溯', desc: '实时日志、告警与断点重试' });

  // 三个行动按钮
  const btnRestart = btn({
    id: 'fp-x-btn-restart',
    name: '重新演示',
    x: 120,
    y: 640,
    width: 240,
    height: 72,
    label: '重新演示',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 24, fontWeight: 700, radius: 16, paddingX: 24 },
  });
  interact(btnRestart, 'click', [act.restart()]);

  const btnSite = btn({
    id: 'fp-x-btn-site',
    name: '访问官网',
    x: 384,
    y: 640,
    width: 240,
    height: 72,
    label: '访问官网',
    icon: 'globe',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnSite, 'click', [act.url('https://example.com')]);

  const btnFull = btn({
    id: 'fp-x-btn-fullscreen',
    name: '全屏演示',
    x: 648,
    y: 640,
    width: 260,
    height: 72,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnFull, 'click', [act.fullscreen()]);

  const hint = t({
    id: 'fp-x-hint',
    x: 120,
    y: 768,
    width: 1200,
    height: 40,
    text: '演示结束 · 点击「重新演示」可从头播放，或访问官网了解更多。',
    style: { fontSize: 22, color: '#8FBDB7', lineHeight: 1.4 },
  });

  // 收尾装饰线与版权
  const deco = shape('arrow', {
    id: 'fp-x-arrow',
    name: '收尾流程线',
    x: 120,
    y: 868,
    width: 1680,
    height: 24,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 3, opacity: 0.45 },
    arrowEnd: true,
  });
  const copyright = t({
    id: 'fp-x-copy',
    x: 120,
    y: 916,
    width: 1000,
    height: 34,
    text: '© 2026 FlowPilot Inc. · 让每一条业务流程自动向前',
    style: { fontSize: 20, color: '#6F9893', lineHeight: 1.3 },
  });

  p.nodes.push(confetti, kicker, trialChip, title, subtitle, recap1, recap2, recap3, recap4, btnRestart, btnSite, btnFull, hint, deco, copyright);

  // 若从客户之声页点击过「开始试用」，进入本页时弹出试用资格提示
  interact(p, 'pageEnter', [act.show('fp-x-trial-chip', 'zoom')], {
    condition: when('fp_trial_clicked', 'eq', 'yes'),
  });

  // 入场动效
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(recap1, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(recap2, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(recap3, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(recap4, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(btnRestart, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(btnSite, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(btnFull, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(deco, 'drawLine', { startMode: 'delay', delay: 500, duration: 1100 });
  animate(copyright, 'fadeIn', { startMode: 'delay', delay: 840 });

  notes(
    p,
    '收束全篇：把重复工作交给 FlowPilot。四个要点回顾产品价值——事件一键接入、可视化智能编排、自动交付回写、全程留痕可追溯。三个按钮分别是「重新演示」（从头播放）、「访问官网」（打开示例网址）与「全屏演示」（切换全屏）。若听众从客户之声页点击过「开始试用」，右上角会弹出试用资格提示；彩带特效用于营造发布会收尾氛围。',
  );
  return p;
}

/** 创建 FlowPilot 产品功能演示模板项目 */
export function createFlowPilotTemplate(): Project {
  return makeProject({
    name: 'FlowPilot 产品功能演示',
    description: '虚构 SaaS 产品 FlowPilot（团队流程自动化协作平台）的发布会演示：深色控制台与电光薄荷视觉，覆盖痛点对比、产品界面模拟、三步核心流程、量化成效、客户案例与行动号召。',
    templateId: 'flowpilot',
    pages: [buildCoverPage(), buildProblemPage(), buildProductPage(), buildFlowPage(), buildMetricsPage(), buildVoicesPage(), buildCtaPage()],
    variables: vars(['fp_trial_clicked', 'no']),
  });
}

