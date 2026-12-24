/**
 * 内置模板：光合作用：把阳光变成养分
 * 高中生物必修一互动课件，植物学手账 / 实验室标本视觉：
 * 深森林绿封面与小结、鼠尾草纸色内容页，万寿菊黄、叶绿与暖珊瑚点缀。
 */

import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type { Page, Project } from '@/shared/types';
import {
  act, add, animate, btn, chart, effect, flip, group, hotspot, icon, interact,
  makeProject, notes, page, progress, quiz, shape, t, timer, vars,
} from './helpers';

/** 模板配色：深森林绿、叶绿、万寿菊黄、鼠尾草纸与墨色文字 */
const C = {
  forest: '#14532D',
  forestDeep: '#0F3B2E',
  forestSoft: '#1B5B42',
  leaf: '#2F9E7A',
  leafDark: '#1F7A5C',
  leafLight: '#5FD3C4',
  mint: '#6FD6B6',
  marigold: '#F4B740',
  marigoldDeep: '#B07A10',
  marigoldInk: '#7A4E0B',
  coral: '#FF7A59',
  paper: '#F3F6EE',
  cream: '#FBFCF7',
  note: '#FDF3D9',
  noteLine: '#ECD9A4',
  ink: '#16211F',
  body: '#3F504B',
  muted: '#6B7E77',
  rule: '#D5E2D4',
  track: '#DCE7DA',
  onDark: '#F7FAF5',
  onDarkSoft: '#C9DDD1',
  onDarkMuted: '#A9C7B6',
} as const;

/** 内容页卡片柔和投影（与节点默认 shadow 结构一致） */
const cardShadow = { enabled: true, color: '#14532D', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.1 };

/** 进度与页码角标文本，统一右上角位置 */
function pageNum(id: string, text: string, color: string) {
  return t({
    id, x: 1620, y: 102, width: 180, height: 36, text,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'bio-cover', '封面',
    { type: 'gradient', color: C.forestDeep, color2: '#1A5A3C', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 右侧阳光与叶片装饰（先添加，位于文字下层）
  const halo = shape('ellipse', {
    id: 'cover-halo', name: '太阳光晕', x: 1240, y: 100, width: 500, height: 500,
    fill: { type: 'solid', color: C.marigold, opacity: 0.12 },
  });
  const sun = icon({
    id: 'cover-sun', name: '装饰太阳', x: 1280, y: 140, width: 420, height: 420,
    icon: 'sun', color: C.marigold, strokeWidth: 1.6,
  });
  const leafBig = icon({
    id: 'cover-leaf-a', name: '漂浮叶片 · 大', x: 1470, y: 590, width: 250, height: 250,
    icon: 'leaf', color: C.mint, strokeWidth: 1.8, rotation: 16,
  });
  const leafSmall = icon({
    id: 'cover-leaf-b', name: '漂浮叶片 · 小', x: 1170, y: 716, width: 156, height: 156,
    icon: 'leaf', color: C.leaf, strokeWidth: 2, rotation: -22,
  });

  // 左侧标题区与主按钮
  const ruleLine = shape('rect', {
    id: 'cover-rule', name: '标题引导线', x: 164, y: 268, width: 48, height: 6, radius: 3,
    fill: { type: 'solid', color: C.marigold },
  });
  const kicker = t({
    id: 'cover-kicker', x: 230, y: 246, width: 420, height: 44, text: '高中生物 · 必修一',
    style: { fontSize: 28, fontWeight: 600, color: C.marigold, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'cover-title', x: 156, y: 318, width: 1000, height: 214, text: '光合作用',
    style: { fontFamily: SERIF_FONT, fontSize: 168, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const sub = t({
    id: 'cover-sub', x: 164, y: 552, width: 780, height: 92, text: '把阳光变成养分',
    style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 700, color: C.marigold, letterSpacing: 2, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'cover-desc', x: 166, y: 668, width: 760, height: 116,
    text: '从一束光、一滴水，到一口呼吸——走进叶绿体，看植物如何把光能变成化学能，把阳光变成养分。',
    style: { fontSize: 26, fontWeight: 400, color: '#CFE3D7', lineHeight: 1.85, wrap: true },
  });
  const cta = btn({
    id: 'cover-cta', name: '开始学习按钮', x: 164, y: 828, width: 292, height: 78,
    label: '开始学习', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.marigold, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-goals')]);
  const hint = t({
    id: 'cover-hint', x: 484, y: 850, width: 360, height: 36, text: '点击开始学习 · 共 7 页',
    style: { fontSize: 20, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('cover-num', '01 / 07', C.onDarkMuted);

  add(p, halo, sun, leafBig, leafSmall, ruleLine, kicker, title, sub, desc, cta, hint, num);

  // 入场节奏与循环装饰
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 160 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 240, duration: 760 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 540, duration: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 660 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(sun, 'spinLoop', { startMode: 'delay', delay: 0, duration: 64000, easing: 'linear' });
  animate(leafBig, 'float', { startMode: 'delay', delay: 240, duration: 5600 });
  animate(leafSmall, 'sway', { startMode: 'delay', delay: 420, duration: 6200 });

  notes(p, '【开场约 1 分钟】同学们好！先看右侧这轮“太阳”和两片叶子。光合作用是地球上最重要的化学反应之一：它把光能变成化学能，也为几乎所有生物提供食物和氧气。本课共 7 页，大约 15 分钟。请一位同学说说：你见过植物在阳光下“工作”的样子吗？随后点击「开始学习」，或按键盘右方向键进入学习目标页。');
  return p;
}

// ---------------------------------------------------------------- 02 学习目标
function buildGoalsPage(): Page {
  const p = page(
    'bio-goals', '学习目标',
    { type: 'gradient', color: '#F5F8F0', color2: '#EBF2E4', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const leafDeco = icon({
    id: 'goals-leaf', name: '装饰叶片', x: 1640, y: 190, width: 150, height: 150,
    icon: 'leaf', color: '#D3E2CD', strokeWidth: 1.6, rotation: 18,
  });
  const kicker = t({
    id: 'goals-kicker', x: 120, y: 102, width: 560, height: 40, text: '学习目标 · LEARNING GOALS',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('goals-num', '02 / 07', '#7A8C85');
  const title = t({
    id: 'goals-title', x: 120, y: 150, width: 1100, height: 92, text: '这节课，我们要弄懂四件事',
    style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.forest, lineHeight: 1.2 },
  });
  const lead = t({
    id: 'goals-lead', x: 122, y: 250, width: 700, height: 40, text: '学完本课后，你将能够——',
    style: { fontSize: 24, color: '#5E7169' },
  });

  // 四条核心素养目标：图标 + 序号 + 标题 + 短句，微微错落的四列手账卡片
  const goals = [
    { icon: 'leaf', accent: C.leaf, tint: '#E2F2EA', title: '生命观念', body: '理解光合作用把光能转变成化学能，是生物圈能量流动与物质循环的起点。' },
    { icon: 'target', accent: '#C98A12', tint: '#FBF0D3', title: '科学思维', body: '通过“光照强度—光合速率”曲线，学会归纳变量关系与实验结论。' },
    { icon: 'flask', accent: C.leafDark, tint: '#E0F1EC', title: '科学探究', body: '读懂实验设计中的自变量、因变量与对照组，尝试提出可检验的假设。' },
    { icon: 'globe', accent: '#D96A45', tint: '#FDE8DF', title: '社会责任', body: '关注粮食安全与“碳达峰、碳中和”，体会光合作用与人类可持续发展的联系。' },
  ] as const;

  const cards = goals.map((g, i) => group(
    [
      shape('roundRect', { x: 0, y: 0, width: 390, height: 420, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: '#DDE7D8', width: 2 }, shadow: cardShadow }),
      icon({ x: 32, y: 36, width: 76, height: 76, icon: g.icon, color: g.accent, strokeWidth: 2, background: { type: 'solid', color: g.tint }, radius: 22 }),
      t({ x: 256, y: 42, width: 102, height: 42, text: `0${i + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#B7C9BD', align: 'right' } }),
      t({ x: 32, y: 144, width: 326, height: 52, text: g.title, style: { fontSize: 34, fontWeight: 700, color: C.forest, lineHeight: 1.3 } }),
      shape('rect', { x: 32, y: 208, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: g.accent } }),
      t({ x: 32, y: 234, width: 326, height: 152, text: g.body, style: { fontSize: 22, fontWeight: 400, color: C.body, lineHeight: 1.75, wrap: true } }),
    ],
    { id: `goal-card-${i + 1}`, name: `学习目标卡片 ${i + 1}`, x: 120 + i * 430, y: i % 2 === 0 ? 352 : 388, width: 390, height: 420 },
  ));

  const cta = btn({
    id: 'goals-cta', name: '看反应总览按钮', x: 120, y: 900, width: 300, height: 74,
    label: '看反应总览', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-overview')]);
  const hint = t({
    id: 'goals-hint', x: 488, y: 920, width: 520, height: 36, text: '点击按钮，进入光合作用反应总览',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  add(p, leafDeco, kicker, num, title, lead, ...cards, cta, hint);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7200 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 280 + i * 110, duration: 620 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 780 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });

  notes(p, '【约 1 分钟】先带学生读四条学习目标，不必逐字念，可以请四位同学各读一条。强调本课不是背方程式，而是用“场所—条件—物质变化—能量变化”的框架去理解光合作用。提醒学生重点关注第三点：后面会用一张曲线图练习读图，这也是随堂测验的考点。读完点击「看反应总览」，进入反应式拆解。');
  return p;
}

// ---------------------------------------------------------------- 03 反应总览
function buildOverviewPage(): Page {
  const p = page(
    'bio-overview', '反应总览',
    { type: 'gradient', color: '#F7FAF2', color2: '#EAF2E3', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'ov-kicker', x: 120, y: 98, width: 540, height: 40, text: '反应总览 · THE EQUATION',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('ov-num', '03 / 07', '#7A8C85');
  const title = t({
    id: 'ov-title', x: 120, y: 140, width: 1200, height: 90, text: '一个反应式，读懂光合作用',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });

  // 反应式底板
  const band = shape('roundRect', {
    id: 'eq-band', name: '反应式底板', x: 120, y: 282, width: 1680, height: 300, radius: 36,
    fill: { type: 'linear', color: C.cream, color2: '#EAF3EC', angle: 160, opacity: 1 },
    stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });

  // 反应式：6CO₂ + 6H₂O →(光能 · 叶绿体) C₆H₁₂O₆ + 6O₂
  const termStyle = { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 700, color: C.forest, align: 'center' as const, valign: 'middle' as const, lineHeight: 1.1 };
  const plusStyle = { ...termStyle, fontWeight: 500, color: '#7A8C85' };
  const subLabel = t({
    id: 'eq-sub', name: '反应条件', x: 746, y: 326, width: 250, height: 54, text: '光能 · 叶绿体',
    style: { fontSize: 24, fontWeight: 600, color: '#8A5A0B', align: 'center', valign: 'middle' },
    background: { type: 'solid', color: C.note }, padding: 8, radius: 24,
  });
  const co2 = t({ id: 'eq-co2', name: '反应物 6CO₂', x: 230, y: 384, width: 240, height: 84, text: '6CO₂', style: termStyle });
  const plus1 = t({ id: 'eq-plus1', x: 476, y: 384, width: 60, height: 84, text: '+', style: plusStyle });
  const water = t({ id: 'eq-h2o', name: '反应物 6H₂O', x: 540, y: 384, width: 240, height: 84, text: '6H₂O', style: termStyle });
  const arrow = shape('arrow', {
    id: 'eq-arrow', name: '反应箭头', x: 806, y: 419, width: 190, height: 22,
    stroke: { color: C.forest, width: 7, opacity: 1 },
    fill: { type: 'none', color: C.forest, color2: C.forest, angle: 0, opacity: 1 },
    arrowStart: false, arrowEnd: true,
  });
  const glucose = t({ id: 'eq-glucose', name: '产物 C₆H₁₂O₆', x: 1024, y: 384, width: 400, height: 84, text: 'C₆H₁₂O₆', style: termStyle });
  const plus2 = t({ id: 'eq-plus2', x: 1428, y: 384, width: 60, height: 84, text: '+', style: plusStyle });
  const oxygen = t({ id: 'eq-o2', name: '产物 6O₂', x: 1492, y: 384, width: 200, height: 84, text: '6O₂', style: termStyle });

  // 三个术语热点（点击弹出解释，同时触发弹性放大）
  const hsCo2 = hotspot({
    id: 'hs-co2', name: '热点 · CO₂ 来源', x: 326, y: 484, width: 48, height: 48,
    label: 'CO₂ 的来源', labelColor: C.forest, labelPosition: 'right', color: C.leaf, pulse: true, tipWidth: 320,
    tip: '空气中的 CO₂ 通过叶片气孔进入，在叶绿体基质中被固定，是暗反应的重要原料。',
  });
  const hsLight = hotspot({
    id: 'hs-light', name: '热点 · 条件与场所', x: 877, y: 484, width: 48, height: 48,
    label: '条件与场所', labelColor: C.forest, labelPosition: 'right', color: C.marigold, pulse: true, tipWidth: 320,
    tip: '光能在类囊体薄膜上被色素捕获；叶绿体是光合作用的场所，光能与叶绿体缺一不可。',
  });
  const hsO2 = hotspot({
    id: 'hs-o2', name: '热点 · O₂ 去向', x: 1568, y: 484, width: 48, height: 48,
    label: 'O₂ 的去向', labelColor: C.forest, labelPosition: 'right', color: C.coral, pulse: true, tipWidth: 320,
    tip: '光反应中水被分解产生 O₂，经气孔释放到空气中，供包括我们在内的生物进行呼吸作用。',
  });
  [hsCo2, hsLight, hsO2].forEach((h) => animate(h, 'pop'));

  // 左下记忆口诀便签
  const noteCard = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1000, height: 196, radius: 26, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ x: 36, y: 34, width: 56, height: 56, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE6B8' }, radius: 16 }),
      t({ x: 112, y: 28, width: 360, height: 44, text: '记忆口诀', style: { fontSize: 28, fontWeight: 700, color: C.marigoldInk, lineHeight: 1.4 } }),
      t({ x: 112, y: 86, width: 852, height: 100, text: '六份二氧化碳，六份水，光能与叶绿体齐上阵；\n造出葡萄糖，放出六份氧气。', style: { fontSize: 26, fontWeight: 400, color: '#56431D', lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'ov-note', name: '记忆口诀便签', x: 120, y: 648, width: 1000, height: 196 },
  );

  const hint = t({
    id: 'ov-hint', x: 1340, y: 664, width: 420, height: 32, text: '点击进入下一环节',
    style: { fontSize: 20, color: C.muted },
  });
  const cta = btn({
    id: 'ov-cta', name: '继续：光反应与暗反应按钮', x: 1340, y: 706, width: 460, height: 78,
    label: '继续：光反应与暗反应', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-light')]);

  add(p, kicker, num, title, band, subLabel, co2, plus1, water, arrow, glucose, plus2, oxygen, hsCo2, hsLight, hsO2, noteCard, hint, cta);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(band, 'wipeIn', { startMode: 'delay', delay: 180, duration: 760 });
  animate(co2, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(plus1, 'riseIn', { startMode: 'delay', delay: 350 });
  animate(water, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(arrow, 'drawLine', { startMode: 'delay', delay: 460, duration: 760 });
  animate(subLabel, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(glucose, 'riseIn', { startMode: 'delay', delay: 980 });
  animate(plus2, 'riseIn', { startMode: 'delay', delay: 1040 });
  animate(oxygen, 'riseIn', { startMode: 'delay', delay: 1090 });
  animate(hsCo2, 'zoomIn', { startMode: 'delay', delay: 1320 });
  animate(hsLight, 'zoomIn', { startMode: 'delay', delay: 1420 });
  animate(hsO2, 'zoomIn', { startMode: 'delay', delay: 1520 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 1360, duration: 640 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 1620 });

  notes(p, '【约 3 分钟】先不急着讲，请学生齐读反应式：6CO₂ + 6H₂O 在光能和叶绿体的作用下，生成 C₆H₁₂O₆ 和 6O₂。强调“光能 · 叶绿体”写在箭头上方，是反应条件而不是反应物。接着依次点击三个热点：CO₂ 的来源（气孔进入、基质固定）、条件与场所（光能 + 叶绿体）、O₂ 的去向（水的光解产生，供呼吸）。最后带读左下角记忆口诀，帮助学生当堂记住系数“6”。');
  return p;
}

// ---------------------------------------------------------------- 04 光反应与暗反应
function buildLightPage(): Page {
  const p = page(
    'bio-light', '光反应与暗反应',
    { type: 'gradient', color: C.paper, color2: '#E9F1E5', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'light-kicker', x: 120, y: 98, width: 560, height: 40, text: '核心过程 · TWO STAGES',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('light-num', '04 / 07', '#7A8C85');
  const title = t({
    id: 'light-title', x: 120, y: 140, width: 1340, height: 86, text: '光反应与暗反应：分工不同，目标一致',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });

  // 两张翻转卡片：正面为概念，背面为场所 / 条件 / 物质变化 / 能量变化
  const flipLight = flip({
    id: 'flip-light', name: '翻转卡片 · 光反应', x: 120, y: 268, width: 800, height: 448,
    radius: 28, titleSize: 46, bodySize: 22, hint: '点击卡片翻面',
    front: {
      title: '光反应',
      body: '类囊体薄膜上的“光能捕手”。\n点击翻面，查看场所、条件与产物。',
      background: C.forest, color: C.onDark, accent: C.marigold,
    },
    back: {
      title: '光反应 · 要点',
      body: '场所：类囊体薄膜；\n条件：光能、色素和酶；\n物质变化：水光解，释放 O₂，生成 ATP、NADPH；\n能量变化：光能 → 化学能。',
      background: C.cream, color: C.ink, accent: C.leaf,
    },
  });
  const flipDark = flip({
    id: 'flip-dark', name: '翻转卡片 · 暗反应', x: 1000, y: 268, width: 800, height: 448,
    radius: 28, titleSize: 46, bodySize: 22, hint: '点击卡片翻面',
    front: {
      title: '暗反应',
      body: '叶绿体基质里的“碳工厂”。\n点击翻面，看 CO₂ 如何变成糖。',
      background: C.marigold, color: '#1F2A1B', accent: C.forest,
    },
    back: {
      title: '暗反应 · 要点',
      body: '场所：叶绿体基质；\n条件：多种酶、ATP 和 NADPH；\n物质变化：CO₂ 的固定与 C₃ 的还原，生成糖类；\n能量变化：ATP 中活跃化学能 → 有机物中稳定化学能。',
      background: C.forestDeep, color: C.onDark, accent: C.marigold,
    },
  });

  // 三条课堂结论胶囊
  const chipLight = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 520, height: 84, radius: 42, fill: { type: 'solid', color: C.note }, stroke: { color: '#EDD9A2', width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'zap', color: '#A8720E', strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 414, height: 48, text: '光反应：生成 ATP 与 NADPH', style: { fontSize: 24, fontWeight: 600, color: '#5B3F0A', valign: 'middle' } }),
    ],
    { id: 'chip-light', name: '要点 · 光反应产物', x: 120, y: 772, width: 520, height: 84 },
  );
  const chipDark = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 500, height: 84, radius: 42, fill: { type: 'solid', color: '#E2F2EA' }, stroke: { color: '#BFE0D0', width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'refresh', color: C.leafDark, strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 396, height: 48, text: '暗反应：卡尔文循环固定 CO₂', style: { fontSize: 24, fontWeight: 600, color: C.forest, valign: 'middle' } }),
    ],
    { id: 'chip-dark', name: '要点 · 暗反应循环', x: 680, y: 772, width: 500, height: 84 },
  );
  const chipTotal = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 580, height: 84, radius: 42, fill: { type: 'solid', color: C.forest }, stroke: { color: C.forest, width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'sun', color: C.marigold, strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 466, height: 48, text: '整体：光能 → 有机物中的化学能', style: { fontSize: 24, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
    ],
    { id: 'chip-total', name: '要点 · 能量转换', x: 1220, y: 772, width: 580, height: 84 },
  );

  const cta = btn({
    id: 'light-cta', name: '继续：影响光合作用的因素按钮', x: 120, y: 902, width: 480, height: 74,
    label: '继续：影响光合作用的因素', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-factor')]);
  const hint = t({
    id: 'light-hint', x: 640, y: 922, width: 600, height: 36, text: '点击卡片翻面，再依次查看三条核心结论',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  add(p, kicker, num, title, flipLight, flipDark, chipLight, chipDark, chipTotal, cta, hint);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(flipLight, 'zoomIn', { startMode: 'delay', delay: 180, duration: 620 });
  animate(flipDark, 'zoomIn', { startMode: 'delay', delay: 280, duration: 620 });
  animate(chipLight, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(chipDark, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(chipTotal, 'riseIn', { startMode: 'delay', delay: 660, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });

  notes(p, '【约 4 分钟】这一页用两张翻转卡片对比两个阶段。先请学生猜一猜“光反应”和“暗反应”分别发生在叶绿体的哪里，再点击卡片翻面核对答案：光反应在类囊体薄膜，需要光和色素，水光解产生 O₂、ATP 和 NADPH；暗反应在叶绿体基质，需要多种酶，完成 CO₂ 的固定和 C₃ 的还原。特别澄清一个常见误区：暗反应不是“晚上才进行”，它只是不直接需要光，但离不开光反应提供的 ATP 和 NADPH。最后齐读下方三条结论，帮助学生把“光能 → 化学能”的主线串起来。');
  return p;
}

// ---------------------------------------------------------------- 05 影响因素
function buildFactorPage(): Page {
  const p = page(
    'bio-factor', '影响因素',
    { type: 'gradient', color: '#F5F8F0', color2: '#E8F1E1', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'factor-kicker', x: 120, y: 96, width: 540, height: 40, text: '科学探究 · FACTORS',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('factor-num', '05 / 07', '#7A8C85');
  const title = t({
    id: 'factor-title', x: 120, y: 136, width: 1200, height: 86, text: '哪些因素在影响光合速率？',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'factor-sub', x: 120, y: 224, width: 980, height: 40,
    text: '横轴为光照强度（lx），纵轴为相对速率；再点击右侧按钮切换其他因素。',
    style: { fontSize: 24, color: '#4E615A' },
  });

  // 左侧折线图：光合速率先升后稳，呼吸速率恒定，交点即光补偿点
  const chartNode = chart({
    id: 'factor-chart', name: '光照强度与光合速率折线图', x: 120, y: 290, width: 980, height: 592,
    chartType: 'line', title: '光照强度与光合速率（示意）',
    categories: ['0', '200', '400', '600', '800', '1000', '1200'],
    series: [
      { name: '光合速率', values: [0, 3.0, 5.4, 6.9, 7.6, 7.8, 7.8], color: CHART_PALETTE[0] },
      { name: '呼吸速率', values: [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6], color: CHART_PALETTE[1] },
    ],
    options: {
      showLegend: true, showValues: false, showGrid: true, showAxis: true,
      yMin: 0, yMax: 9, smooth: true, titleSize: 26, fontSize: 17,
      titleColor: C.forest, textColor: '#4E615A', axisColor: '#A9BFB4', gridColor: '#DDE8DA',
      background: C.cream, radius: 28, padding: 30, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右侧三个因素切换按钮
  const btnStyle = (active: boolean) => ({
    background: active ? C.forest : C.cream,
    hoverBackground: active ? '#1E6A46' : '#E8F2EA',
    textColor: active ? C.cream : C.forest,
    fontSize: 22, fontWeight: 600, radius: 30,
    borderColor: active ? C.forest : '#B9D0C4',
    borderWidth: active ? 0 : 2,
  });
  const btnLight = btn({
    id: 'btn-factor-light', name: '切换 · 光照强度', x: 1140, y: 296, width: 200, height: 60,
    label: '光照强度', icon: 'sun', hoverEffect: 'lift', style: btnStyle(true),
  });
  const btnCo2 = btn({
    id: 'btn-factor-co2', name: '切换 · CO₂ 浓度', x: 1370, y: 296, width: 200, height: 60,
    label: 'CO₂ 浓度', icon: 'cloud', hoverEffect: 'lift', style: btnStyle(false),
  });
  const btnTemp = btn({
    id: 'btn-factor-temp', name: '切换 · 温度', x: 1600, y: 296, width: 200, height: 60,
    label: '温度', icon: 'fire', hoverEffect: 'lift', style: btnStyle(false),
  });

  interact(btnLight, 'click', [act.show('factor-light', 'fade'), act.hide('factor-co2', 'fade'), act.hide('factor-temp', 'fade')]);
  interact(btnCo2, 'click', [act.show('factor-co2', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-temp', 'fade')]);
  interact(btnTemp, 'click', [act.show('factor-temp', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-co2', 'fade')]);
  [btnLight, btnCo2, btnTemp].forEach((b) => animate(b, 'pop'));

  // 三个说明面板叠放于同一位置，初始只显示光照强度
  const panelSpecs = [
    { id: 'factor-light', acc: '#C98A12', tint: '#FBF0D3', ico: 'sun', title: '光照强度', visible: true,
      body: '在一定范围内，光照越强，光反应越旺盛，光合速率越快；超过光饱和点后，受色素和酶的数量限制，速率不再上升。' },
    { id: 'factor-co2', acc: C.leaf, tint: '#E2F2EA', ico: 'cloud', title: 'CO₂ 浓度', visible: false,
      body: 'CO₂ 是暗反应的原料。浓度适当升高，CO₂ 的固定加快，光合速率提高；但浓度过高会抑制细胞呼吸，反而不利于植物生长。' },
    { id: 'factor-temp', acc: '#D96A45', tint: '#FDE8DF', ico: 'fire', title: '温度', visible: false,
      body: '温度通过影响酶的活性来影响光合作用。在最适温度附近速率最高，过低或过高都会使酶活性下降，甚至破坏叶绿体结构。' },
  ];
  const panels = panelSpecs.map((spec) => {
    const panel = group(
      [
        shape('roundRect', { x: 0, y: 0, width: 660, height: 244, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        shape('rect', { x: 24, y: 36, width: 8, height: 172, radius: 4, fill: { type: 'solid', color: spec.acc } }),
        icon({ x: 52, y: 32, width: 54, height: 54, icon: spec.ico, color: spec.acc, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 16 }),
        t({ x: 124, y: 34, width: 480, height: 48, text: spec.title, style: { fontSize: 30, fontWeight: 700, color: C.forest, lineHeight: 1.35 } }),
        t({ x: 52, y: 100, width: 560, height: 128, text: spec.body, style: { fontSize: 22, fontWeight: 400, color: C.body, lineHeight: 1.75, wrap: true } }),
      ],
      { id: spec.id, name: `影响因素 · ${spec.title}`, x: 1140, y: 382, width: 660, height: 244, visible: spec.visible },
    );
    if (spec.visible) animate(panel, 'riseIn', { startMode: 'delay', delay: 580, duration: 600 });
    return panel;
  });

  // 最适温度数字滚动与两条示意进度条
  const counterLabel = t({
    id: 'factor-counter-label', x: 1140, y: 650, width: 420, height: 34, text: '最适温度：酶活性最高时的温度',
    style: { fontSize: 22, fontWeight: 600, color: '#4E615A' },
  });
  const counter = t({
    id: 'factor-counter', name: '最适温度数字', x: 1140, y: 684, width: 330, height: 98, text: '25 ℃',
    counter: { from: 0, to: 25, decimals: 0, separator: false, prefix: '', suffix: ' ℃' },
    style: { fontFamily: SERIF_FONT, fontSize: 72, fontWeight: 800, color: C.forest, valign: 'middle', lineHeight: 1.2 },
  });
  const counterDesc = t({
    id: 'factor-counter-desc', x: 1490, y: 714, width: 310, height: 74,
    text: '温度过高或过低，都会使酶活性下降，光合速率随之降低。',
    style: { fontSize: 21, fontWeight: 400, color: '#5E7169', lineHeight: 1.6, wrap: true },
  });

  const bar1Label = t({
    id: 'factor-bar1-label', x: 1140, y: 800, width: 300, height: 30, text: '光补偿点（约 100 lx）',
    style: { fontSize: 20, fontWeight: 600, color: C.ink },
  });
  const bar1 = progress({
    id: 'factor-bar1', name: '光补偿点进度', x: 1140, y: 840, width: 250, height: 24,
    value: 15, orientation: 'horizontal', trackColor: C.track, fillColor: C.leaf, fillColor2: C.leafLight,
    radius: 12, showLabel: true, labelColor: C.forest, fontSize: 18, labelPosition: 'right',
  });
  const bar2Label = t({
    id: 'factor-bar2-label', x: 1480, y: 800, width: 320, height: 30, text: '最适温度下的酶活性（25 ℃）',
    style: { fontSize: 20, fontWeight: 600, color: C.ink },
  });
  const bar2 = progress({
    id: 'factor-bar2', name: '最适温度酶活性进度', x: 1480, y: 840, width: 250, height: 24,
    value: 92, orientation: 'horizontal', trackColor: C.track, fillColor: '#E0A22B', fillColor2: C.marigold,
    radius: 12, showLabel: true, labelColor: C.forest, fontSize: 18, labelPosition: 'right',
  });

  const cta = btn({
    id: 'factor-cta', name: '继续：随堂小测按钮', x: 120, y: 904, width: 340, height: 74,
    label: '继续：随堂小测', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-quiz')]);
  const hint = t({
    id: 'factor-hint', x: 500, y: 924, width: 660, height: 36, text: '切换按钮对比三种因素，再进入随堂小测检验理解',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  add(p, kicker, num, title, sub, chartNode, btnLight, btnCo2, btnTemp, ...panels, counterLabel, counter, counterDesc, bar1Label, bar1, bar2Label, bar2, cta, hint);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 180 });
  animate(chartNode, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1300 });
  animate(btnLight, 'riseIn', { startMode: 'delay', delay: 380, duration: 540 });
  animate(btnCo2, 'riseIn', { startMode: 'delay', delay: 450, duration: 540 });
  animate(btnTemp, 'riseIn', { startMode: 'delay', delay: 520, duration: 540 });
  animate(counterLabel, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(counter, 'counterUp', { startMode: 'delay', delay: 820, duration: 1400 });
  animate(counterDesc, 'fadeIn', { startMode: 'delay', delay: 960 });
  animate(bar1Label, 'fadeIn', { startMode: 'delay', delay: 1000 });
  animate(bar1, 'barFill', { startMode: 'delay', delay: 1040, duration: 1100 });
  animate(bar2Label, 'fadeIn', { startMode: 'delay', delay: 1080 });
  animate(bar2, 'barFill', { startMode: 'delay', delay: 1120, duration: 1100 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 1280 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1340 });

  notes(p, '【约 5 分钟】先带学生读图：横轴是光照强度，纵轴是光合速率；蓝色曲线上升到 800 lx 左右后趋于平缓，说明存在光饱和点；橙色横线是呼吸速率，两线交点就是光补偿点（光合速率 = 呼吸速率）。然后依次点击右上角三个按钮切换说明：光照强度、CO₂ 浓度、温度。每切换一个因素，就请学生用“限制因素”的思路解释曲线为什么先升后稳。最后看数字滚动出的最适温度 25 ℃ 与两条示意进度条，强调“最适”而不是“越强越好”。');
  return p;
}

// ---------------------------------------------------------------- 06 随堂测验
function buildQuizPage(): Page {
  const p = page(
    'bio-quiz', '随堂测验',
    { type: 'gradient', color: '#F7FAF2', color2: '#EDF4E7', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'quiz-kicker', x: 120, y: 98, width: 540, height: 40, text: '随堂测验 · QUICK CHECK',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('quiz-num', '06 / 07', '#7A8C85');
  const title = t({
    id: 'quiz-title', x: 120, y: 140, width: 1160, height: 86, text: '随堂小测：检一检你的理解',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const intro = t({
    id: 'quiz-intro', x: 120, y: 230, width: 960, height: 36,
    text: '作答后系统会记录你的得分；即使答错也没关系，解析会说明原因。',
    style: { fontSize: 22, color: '#4E615A' },
  });

  // 主测验题：即时反馈，记录到变量 quiz_score
  const quizNode = quiz({
    id: 'quiz-main', name: '随堂选择题', x: 120, y: 286, width: 1100, height: 604,
    prefix: '随堂测验 · 第 1 题',
    question: '下列关于光反应与暗反应的说法，正确的是哪一项？',
    options: [
      { id: 'quiz-opt-a', text: '光反应在叶绿体基质中进行，暗反应在类囊体薄膜上进行', correct: false },
      { id: 'quiz-opt-b', text: '光反应把光能转化为 ATP 和 NADPH 中的化学能，供暗反应利用', correct: true },
      { id: 'quiz-opt-c', text: '暗反应不需要光，也不消耗 ATP 和 NADPH', correct: false },
      { id: 'quiz-opt-d', text: '光反应产生的 O₂ 来自 CO₂ 的分解', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '光反应在类囊体薄膜上进行，把光能转化为 ATP 和 NADPH 中的活跃化学能；暗反应在叶绿体基质中进行，利用这些能量把 CO₂ 还原成糖类。',
    correctText: '太棒了，思路清晰！', wrongText: '再想一想光反应与暗反应的场所和能量变化。',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 24, questionSize: 34, radius: 20,
    },
  });

  // 右侧解题提示便签 + 可选倒计时 + 提示语
  const tips = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 550, height: 270, radius: 26, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ x: 34, y: 32, width: 58, height: 58, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 16 }),
      t({ x: 110, y: 38, width: 380, height: 44, text: '解题两步走', style: { fontSize: 30, fontWeight: 700, color: C.marigoldInk, lineHeight: 1.4 } }),
      t({ x: 34, y: 110, width: 482, height: 150, text: '① 先看场所：光反应在类囊体薄膜，\n　 暗反应在叶绿体基质；\n② 再看能量：光反应把光能存入 ATP 和 NADPH，\n　 供暗反应还原 CO₂。', style: { fontSize: 20, fontWeight: 400, color: '#56431D', lineHeight: 1.68, wrap: true } }),
    ],
    { id: 'quiz-tips', name: '解题提示便签', x: 1250, y: 286, width: 550, height: 270 },
  );
  const quizTimer = timer({
    id: 'quiz-timer', name: '课堂思考倒计时', x: 1250, y: 580, width: 550, height: 154,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请先独立作答',
    style: { color: C.forest, bg: C.cream, borderColor: C.rule, accent: C.leaf, fontSize: 44, radius: 24 },
  });
  const timerHint = t({
    id: 'quiz-tips-hint', x: 1250, y: 756, width: 520, height: 36, text: '点击选项即可看到即时反馈与解析。',
    style: { fontSize: 20, color: C.muted },
  });
  const leafDeco = icon({
    id: 'quiz-leaf', name: '装饰叶片', x: 1640, y: 806, width: 132, height: 132,
    icon: 'leaf', color: '#D5E3CF', strokeWidth: 1.6, rotation: 20,
  });

  const cta = btn({
    id: 'quiz-cta', name: '查看课堂小结按钮', x: 120, y: 912, width: 360, height: 74,
    label: '查看课堂小结', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-summary')]);
  const hint = t({
    id: 'quiz-hint', x: 520, y: 932, width: 680, height: 36, text: '完成作答后点击按钮，回顾本课的关键结论',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  add(p, kicker, num, title, intro, quizNode, tips, quizTimer, timerHint, leafDeco, cta, hint);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(intro, 'fadeIn', { startMode: 'delay', delay: 180 });
  animate(quizNode, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  animate(tips, 'riseIn', { startMode: 'delay', delay: 420, duration: 600 });
  animate(quizTimer, 'riseIn', { startMode: 'delay', delay: 540, duration: 600 });
  animate(timerHint, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });

  notes(p, '【约 4 分钟】请学生先独立作答，可点击右侧计时器设置 60 秒倒计时。题目考查两个核心：一是光反应与暗反应的场所和能量联系，二是 O₂ 的来源。正确答案是第二项——光反应把光能转化为 ATP 和 NADPH 中的化学能，供暗反应利用。若学生选了第四项，要提醒：光反应释放的 O₂ 来自水的光解，而不是 CO₂。答完后结合解析再追问：“暗反应不直接需要光，为什么晚上仍不能一直进行？”引导学生说出“缺少光反应提供的 ATP 和 NADPH”。');
  return p;
}

// ---------------------------------------------------------------- 07 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'bio-summary', '课堂小结',
    { type: 'gradient', color: C.forestDeep, color2: C.forest, angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 右下角装饰叶片（位于文字区之外）
  const leafA = icon({
    id: 'sum-leaf-a', name: '装饰叶片 · 大', x: 1520, y: 720, width: 280, height: 280,
    icon: 'leaf', color: '#1F6347', strokeWidth: 1.8, rotation: -14, opacity: 0.95,
  });
  const leafB = icon({
    id: 'sum-leaf-b', name: '装饰叶片 · 小', x: 1400, y: 878, width: 100, height: 100,
    icon: 'leaf', color: C.leaf, strokeWidth: 1.8, rotation: 22, opacity: 0.85,
  });

  const kicker = t({
    id: 'sum-kicker', x: 120, y: 98, width: 560, height: 40, text: '课堂小结 · TAKEAWAYS',
    style: { fontSize: 22, fontWeight: 600, color: C.marigold, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('sum-num', '07 / 07', C.onDarkMuted);
  const title = t({
    id: 'sum-title', x: 120, y: 140, width: 1360, height: 86, text: '把阳光变成养分，我们带走了什么？',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });

  // 四条小结：色条 + 图标 + 标题 + 短句，2×2 手账条目
  const items = [
    { icon: 'sun', accent: C.marigold, title: '能量起点', body: '光能被色素捕获，转化为 ATP 与 NADPH 中的化学能。' },
    { icon: 'layers', accent: C.leafLight, title: '两幕分工', body: '光反应在类囊体薄膜，暗反应在叶绿体基质，两者紧密衔接。' },
    { icon: 'chartLine', accent: C.coral, title: '速率有界', body: '光照、CO₂ 浓度与温度都会影响光合速率，存在最适条件。' },
    { icon: 'globe', accent: '#8FDDBA', title: '生命之基', body: '光合作用制造有机物、释放 O₂，是生物圈能量流动的起点。' },
  ] as const;

  const itemGroups = items.map((item, i) => group(
    [
      shape('rect', { x: 0, y: 22, width: 6, height: 120, radius: 3, fill: { type: 'solid', color: item.accent } }),
      icon({ x: 34, y: 22, width: 72, height: 72, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: C.forestSoft }, radius: 20 }),
      t({ x: 130, y: 20, width: 640, height: 44, text: item.title, style: { fontSize: 30, fontWeight: 700, color: C.onDark, lineHeight: 1.35 } }),
      t({ x: 130, y: 72, width: 664, height: 80, text: item.body, style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
    ],
    {
      id: `sum-item-${i + 1}`, name: `小结要点 ${i + 1} · ${item.title}`,
      x: i % 2 === 0 ? 120 : 990, y: i < 2 ? 298 : 482, width: 810, height: 164,
    },
  ));

  const thanks = t({
    id: 'sum-thanks', name: '致谢语', x: 120, y: 686, width: 1180, height: 56,
    text: '谢谢聆听 · 愿每一片叶子，都记得今天的光',
    style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: C.marigold, letterSpacing: 2, lineHeight: 1.35 },
  });
  const think = t({
    id: 'sum-think', name: '课后思考', x: 122, y: 752, width: 1180, height: 40,
    text: '课后思考：如果大棚里 CO₂ 浓度翻倍，光合速率会一直上升吗？',
    style: { fontSize: 22, fontWeight: 400, color: '#B7D2C3' },
  });

  const replay = btn({
    id: 'sum-replay', name: '再学一遍按钮', x: 120, y: 878, width: 280, height: 74,
    label: '再学一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.marigold, paddingX: 32 },
  });
  interact(replay, 'click', [act.goto('bio-goals')]);
  const backCover = btn({
    id: 'sum-cover', name: '回到封面按钮', x: 430, y: 878, width: 280, height: 74,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 26, fontWeight: 600, radius: 37, borderColor: C.leaf, borderWidth: 2, paddingX: 30 },
  });
  interact(backCover, 'click', [act.goto('bio-cover')]);
  const hint = t({
    id: 'sum-hint', x: 750, y: 898, width: 560, height: 36, text: '点击「再学一遍」复习目标，或回到封面重新开始',
    style: { fontSize: 20, color: '#8FB59A', valign: 'middle' },
  });

  // 庆祝彩带：进入页面自动播放一次，覆盖整页
  const confetti = effect({
    id: 'sum-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'],
    count: 40, speed: 1, size: 1, loop: false, autoPlay: true,
  });

  add(p, leafA, leafB, kicker, num, title, ...itemGroups, thanks, think, replay, backCover, hint, confetti);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  itemGroups.forEach((g, i) => animate(g, 'riseIn', { startMode: 'delay', delay: 240 + i * 100, duration: 600 }));
  animate(thanks, 'riseIn', { startMode: 'delay', delay: 720, duration: 640 });
  animate(think, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(replay, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(backCover, 'zoomIn', { startMode: 'delay', delay: 940 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1000 });
  animate(leafA, 'float', { startMode: 'delay', delay: 200, duration: 6000 });
  animate(leafB, 'sway', { startMode: 'delay', delay: 400, duration: 6800 });

  notes(p, '【约 2 分钟】对照四条小结收束全课：光合作用以光能为起点，在叶绿体里分两步完成；它的速率受光照、CO₂ 浓度和温度等因素影响，有“最适”而不是“越强越好”；最终制造有机物并释放 O₂，支撑着生物圈的能量流动。可以请学生合上笔记本，用一句话复述“光能是怎样变成化学能的”。最后布置课后思考：大棚里 CO₂ 浓度翻倍，光合速率会一直上升吗？提示从“光饱和点”和“其他限制因素”角度回答。点击「再学一遍」可回到学习目标，或点击「回到封面」重新开始。');
  return p;
}

/** 创建“光合作用：把阳光变成养分”互动课件模板项目（7 页，1920×1080） */
export function createPhotosynthesisTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildGoalsPage(),
    buildOverviewPage(),
    buildLightPage(),
    buildFactorPage(),
    buildQuizPage(),
    buildSummaryPage(),
  ];

  return makeProject({
    name: '光合作用：把阳光变成养分',
    description: '高中生物必修一互动课件：反应式拆解、光反应与暗反应对比、影响因素图表与随堂测验，适合高一课堂投影互动。',
    templateId: 'photosynthesis',
    pages,
    variables: vars(['quiz_score', '0']),
  });
}
