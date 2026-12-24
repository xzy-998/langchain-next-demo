/**
 * 内置模板：At the Airport：机场出行英语情景课
 * 旅行海报 / 登机牌视觉：海军蓝 #132B3E、珊瑚橙 #F25C3D、米白登机牌卡片与薄荷绿点缀；
 * 8 页结构：封面登机牌 → 词汇翻卡与配对 → 三幕值机对话 → 登机牌信息表 → 行程时间线与口语打卡
 * → 角色扮演挑战 → 随堂检测 → 课堂小结。中英双语标注，登机牌与数据均为教学示例。
 */

import { SERIF_FONT } from '@/shared/palette';
import type { ButtonNode, FlipCardNode, GroupNode, Page, Project, SceneNode, ShapeNode, TextNode } from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  effect,
  flip,
  group,
  hotspot,
  icon,
  interact,
  makeProject,
  matching,
  notes,
  page,
  progress,
  quiz,
  shape,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式

/** 旅行海报 / 登机牌配色：海军蓝、珊瑚橙、米白、薄荷绿 */
const C = {
  navy: '#132B3E',
  navyDeep: '#0A1C2A',
  navySoft: '#183B50',
  navyMid: '#143440',
  coral: '#F25C3D',
  coralHover: '#FF7A5C',
  coralInk: '#C9432A',
  coralSoft: '#FDE3DA',
  coralPale: '#FDE7DF',
  cream: '#F6F0E4',
  paper: '#FFFDF8',
  creamSoft: '#F1E8D8',
  mint: '#7ED9C4',
  mintDeep: '#1E8F77',
  mintSoft: '#DDF4EC',
  gold: '#F2C14E',
  goldDeep: '#A9780C',
  goldSoft: '#FBF0D2',
  ink: '#17242F',
  body: '#435466',
  muted: '#6B7D8A',
  onDark: '#F6F0E4',
  onDarkSoft: '#C8D9E3',
  onDarkMuted: '#9DB7C4',
  line: '#E4D8C2',
  lineDark: '#2C5262',
  ok: '#1F9D6B',
  err: '#D9532E',
  track: '#E6DAC6',
} as const;

const LATIN_SERIF = '"Georgia", "Times New Roman", serif';
const MONO_FONT = '"Cascadia Code", Consolas, "Courier New", monospace';

const shadowLight = { enabled: true, color: '#6B3B1E', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
const shadowNavy = { enabled: true, color: '#0B2230', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.16 };
const shadowDark = { enabled: true, color: '#02101A', blur: 32, offsetX: 0, offsetY: 14, opacity: 0.32 };

/** 右上角页码 */
function pageNum(id: string, text: string, color: string): TextNode {
  return t({
    id, name: `页码 ${text}`, x: 1620, y: 68, width: 180, height: 34, text,
    style: { fontSize: 20, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 2, lineHeight: 1.3, wrap: false },
  });
}

/** 左上角栏目眉标 */
function pageKicker(id: string, text: string, color: string, width = 1000): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 68, width, height: 34, text,
    style: { fontSize: 22, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 页面主标题 */
function pageTitle(id: string, text: string, color: string, width = 1340): TextNode {
  return t({
    id, name: '页面主标题', x: 120, y: 104, width, height: 74, text,
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 页面导语 */
function pageSub(id: string, text: string, color: string, width = 1400): TextNode {
  return t({
    id, name: '页面导语', x: 122, y: 180, width, height: 40, text,
    style: { fontSize: 22, fontWeight: 400, color, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
}

/** 用多条短圆角矩形模拟虚线撕口 */
function dashedRow(
  prefix: string,
  x: number,
  y: number,
  width: number,
  count: number,
  color: string,
  options: { height?: number; opacity?: number; radius?: number } = {},
): ShapeNode[] {
  const height = options.height ?? 4;
  const radius = options.radius ?? height / 2;
  const step = width / count;
  const dashWidth = Math.max(6, Math.round(step * 0.62));
  const nodes: ShapeNode[] = [];
  for (let i = 0; i < count; i += 1) {
    nodes.push(
      shape('roundRect', {
        id: `${prefix}-${i + 1}`, name: '虚线短条',
        x: Math.round(x + i * step), y, width: dashWidth, height, radius,
        fill: { type: 'solid', color, opacity: options.opacity ?? 0.9 },
      }),
    );
  }
  return nodes;
}

/** 登机牌底部条码：24 根高低错落的竖线 */
function barcodeRow(prefix: string, x: number, y: number, width: number, maxHeight: number, color: string): ShapeNode[] {
  const step = width / 24;
  const nodes: ShapeNode[] = [];
  for (let i = 0; i < 24; i += 1) {
    const barWidth = i % 5 === 1 ? Math.max(2, Math.round(step * 0.3)) : Math.round(step * 0.62);
    const barHeight = i % 4 === 1 ? Math.round(maxHeight * 0.78) : i % 4 === 3 ? Math.round(maxHeight * 0.88) : maxHeight;
    nodes.push(
      shape('rect', {
        id: `${prefix}-${i + 1}`, name: '条码竖线',
        x: Math.round(x + i * step), y: y + (maxHeight - barHeight), width: barWidth, height: barHeight,
        fill: { type: 'solid', color },
      }),
    );
  }
  return nodes;
}

type NavTone = 'coral' | 'navy' | 'light' | 'darkGhost';

const NAV_TONES: Record<NavTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
  coral: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
  navy: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, borderColor: C.navy, borderWidth: 0 },
  light: { background: '#FFFDF8', hoverBackground: '#F4E9D8', textColor: C.navy, borderColor: '#D9C9AE', borderWidth: 2 },
  darkGhost: { background: '#173A4B', hoverBackground: '#22506A', textColor: C.cream, borderColor: C.mint, borderWidth: 2 },
};

/** 底部导航按钮 */
function navBtn(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y?: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: NavTone;
  fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 66;
  const y = input.y ?? 922;
  return btn({
    id: input.id, name: input.name ?? `${input.label}按钮`, x: input.x, y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'lift',
    style: { ...NAV_TONES[input.tone ?? 'navy'], fontSize: input.fontSize ?? 23, fontWeight: 700, radius: height / 2, paddingX: 24 },
  });
}

// ---------------------------------------------------------------- 01 封面

/** 封面超大登机牌卡片（航司标志、撕口虚线、邮戳与条码） */
function buildBoardingPassCard(): GroupNode {
  const children: SceneNode[] = [];

  children.push(
    shape('roundRect', {
      id: 'cv-pass-bg', name: '登机牌卡片底板', x: 0, y: 0, width: 790, height: 780, radius: 32,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#D9C9AE', width: 2 }, shadow: shadowDark,
    }),
    shape('ellipse', {
      id: 'cv-pass-logo-bg', name: '航司标志圆形', x: 44, y: 38, width: 72, height: 72,
      fill: { type: 'solid', color: C.coral },
    }),
    icon({ id: 'cv-pass-logo-icon', name: '航司标志纸飞机', x: 61, y: 55, width: 38, height: 38, icon: 'send', color: '#FFFDF8', strokeWidth: 2.2 }),
    t({
      id: 'cv-pass-airline', name: '航司名称', x: 132, y: 26, width: 300, height: 50, text: 'SKYWAY',
      style: { fontFamily: LATIN_SERIF, fontSize: 36, fontWeight: 800, color: C.navy, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-airline-sub', name: '航司副标', x: 132, y: 78, width: 300, height: 34, text: 'AIRLINES · 国际航空',
      style: { fontSize: 20, fontWeight: 600, color: C.muted, letterSpacing: 2, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-title-en', name: '登机牌英文标题', x: 420, y: 32, width: 326, height: 42, text: 'BOARDING PASS',
      style: { fontSize: 26, fontWeight: 800, color: C.navy, letterSpacing: 2, align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-title-zh', name: '登机牌中文标题', x: 420, y: 76, width: 326, height: 34, text: '登机牌 · 请妥善保管',
      style: { fontSize: 20, fontWeight: 600, color: C.coralInk, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    shape('rect', { id: 'cv-pass-rule-1', name: '登机牌顶部分隔线', x: 44, y: 128, width: 702, height: 2, fill: { type: 'solid', color: '#D9C9AE' } }),
    t({
      id: 'cv-pass-from-label', name: '出发地标签', x: 44, y: 148, width: 240, height: 30, text: 'FROM 出发地',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-from-city', name: '出发城市', x: 44, y: 178, width: 270, height: 46, text: 'SHANGHAI',
      style: { fontFamily: LATIN_SERIF, fontSize: 30, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-from-airport', name: '出发机场', x: 44, y: 226, width: 280, height: 32, text: 'PVG · 浦东国际机场',
      style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
    icon({ id: 'cv-pass-arrow', name: '航程箭头', x: 306, y: 184, width: 42, height: 42, icon: 'arrowRight', color: C.coral, strokeWidth: 2.4 }),
    t({
      id: 'cv-pass-to-label', name: '目的地标签', x: 372, y: 148, width: 240, height: 30, text: 'TO 目的地',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-to-city', name: '目的城市', x: 372, y: 174, width: 330, height: 60, text: 'LONDON',
      style: { fontFamily: LATIN_SERIF, fontSize: 44, fontWeight: 800, color: C.coralInk, valign: 'middle', lineHeight: 1.15, wrap: false },
    }),
    t({
      id: 'cv-pass-to-airport', name: '目的机场', x: 372, y: 236, width: 320, height: 32, text: 'LHR · 希思罗机场',
      style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  );

  const fields = [
    { key: 'FLIGHT', zh: '航班号', value: 'EN-2026' },
    { key: 'GATE', zh: '登机口', value: 'B12' },
    { key: 'BOARDING', zh: '登机', value: '08:40' },
    { key: 'SEAT', zh: '座位', value: '18A' },
  ];
  fields.forEach((field, index) => {
    const x = 44 + index * 172;
    children.push(
      t({
        id: `cv-pass-field-${index + 1}-label`, name: `${field.key} 标签`, x, y: 284, width: 164, height: 30, text: `${field.key} ${field.zh}`,
        style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `cv-pass-field-${index + 1}-value`, name: `${field.key} 值`, x: x - 1, y: 316, width: 170, height: 48, text: field.value,
        style: { fontFamily: MONO_FONT, fontSize: 32, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
    );
  });

  children.push(
    shape('ellipse', { id: 'cv-pass-notch-l', name: '撕口左缺口', x: -18, y: 360, width: 36, height: 36, fill: { type: 'solid', color: '#0F2A3C' } }),
    shape('ellipse', { id: 'cv-pass-notch-r', name: '撕口右缺口', x: 772, y: 360, width: 36, height: 36, fill: { type: 'solid', color: '#0F2A3C' } }),
    ...dashedRow('cv-pass-tear', 44, 376, 702, 18, '#C2AE8F', { height: 4, opacity: 0.95 }),
  );

  const stubFields = [
    { key: 'DATE 日期', value: '24 DEC 2026', x: 44, width: 230, fontSize: 24 },
    { key: 'PASSENGER 乘客', value: 'YOU · 旅客', x: 284, width: 230, fontSize: 26 },
    { key: 'CLASS 舱位', value: 'ECONOMY', x: 524, width: 180, fontSize: 26 },
  ];
  stubFields.forEach((field, index) => {
    children.push(
      t({
        id: `cv-pass-stub-${index + 1}-label`, name: `${field.key} 标签`, x: field.x, y: 412, width: field.width, height: 30, text: field.key,
        style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `cv-pass-stub-${index + 1}-value`, name: `${field.key} 值`, x: field.x, y: 444, width: field.width, height: 42, text: field.value,
        style: { fontSize: field.fontSize, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
    );
  });

  children.push(
    t({
      id: 'cv-pass-status-label', name: '航班状态标签', x: 44, y: 510, width: 240, height: 30, text: 'STATUS 航班状态',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-status-value', name: '航班状态值', x: 44, y: 542, width: 420, height: 48, text: 'ON TIME · 准时起飞',
      style: { fontSize: 28, fontWeight: 800, color: C.mintDeep, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-route-summary', name: '航线摘要', x: 44, y: 596, width: 480, height: 36, text: 'PVG → LHR · 直飞 12h 30m',
      style: { fontSize: 20, fontWeight: 600, color: C.navy, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
    ...barcodeRow('cv-pass-bar', 44, 650, 430, 42, C.navy),
    t({
      id: 'cv-pass-code', name: '登机牌编码', x: 44, y: 700, width: 460, height: 32, text: 'SKYWAY · EN-2026 · GATE B12 · SEAT 18A',
      style: { fontFamily: MONO_FONT, fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  );

  // 邮戳印章：双圆环 + APPROVED + 小星形
  const stampChildren: SceneNode[] = [
    shape('ellipse', { id: 'cv-pass-stamp-ring-1', name: '邮戳外圈', x: 0, y: 0, width: 172, height: 172, fill: { type: 'none' }, stroke: { color: C.coral, width: 4, opacity: 0.9 } }),
    shape('ellipse', { id: 'cv-pass-stamp-ring-2', name: '邮戳内圈', x: 11, y: 11, width: 150, height: 150, fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.75 } }),
    t({
      id: 'cv-pass-stamp-approved', name: '邮戳英文', x: 16, y: 40, width: 140, height: 36, text: 'APPROVED',
      style: { fontSize: 22, fontWeight: 800, color: C.coralInk, letterSpacing: 2, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-pass-stamp-zh', name: '邮戳中文', x: 16, y: 78, width: 140, height: 30, text: '登机口已核验',
      style: { fontSize: 18, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    shape('star', { id: 'cv-pass-stamp-star', name: '邮戳星形', x: 73, y: 114, width: 26, height: 26, sides: 5, innerRadius: 0.45, fill: { type: 'solid', color: C.coralInk } }),
  ];
  children.push(group(stampChildren, {
    id: 'cv-pass-stamp', name: '邮戳印章', x: 566, y: 492, width: 172, height: 172, rotation: -10,
  }));

  return group(children, { id: 'cv-pass', name: '登机牌卡片', x: 1010, y: 150, width: 790, height: 780 });
}

function buildCoverPage(): Page {
  const p = page(
    'air-cover', '封面',
    { type: 'gradient', color: C.navyDeep, color2: '#1A3F57', angle: 135 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 底层装饰
  const haloRing = shape('ellipse', {
    id: 'cv-halo-ring', name: '背景装饰圆环', x: 1480, y: 40, width: 500, height: 500,
    fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.2 },
  });
  const mintDot = shape('ellipse', {
    id: 'cv-mint-dot', name: '薄荷装饰圆点', x: 1180, y: 944, width: 22, height: 22,
    fill: { type: 'solid', color: C.mint, opacity: 0.8 },
  });
  const coralDot = shape('ellipse', {
    id: 'cv-coral-dot', name: '珊瑚装饰圆点', x: 932, y: 172, width: 16, height: 16,
    fill: { type: 'solid', color: C.coral, opacity: 0.85 },
  });

  // 左侧标题区
  const kicker = t({
    id: 'cv-kicker', name: '封面眉标', x: 120, y: 146, width: 820, height: 40, text: 'TRAVEL ENGLISH · 情景英语',
    style: { fontSize: 24, fontWeight: 700, color: C.coral, letterSpacing: 4, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const title = t({
    id: 'cv-title', name: '英文主标题', x: 116, y: 202, width: 880, height: 124, text: 'At the Airport',
    style: { fontFamily: LATIN_SERIF, fontSize: 96, fontWeight: 800, color: C.onDark, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const passCard = buildBoardingPassCard();

  const sub = t({
    id: 'cv-sub', name: '中文副标题', x: 120, y: 338, width: 840, height: 78, text: '机场出行英语情景课',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 700, color: C.cream, letterSpacing: 2, valign: 'middle', lineHeight: 1.25, wrap: false },
  });
  const desc = t({
    id: 'cv-desc', name: '课程简介', x: 122, y: 436, width: 800, height: 120,
    text: '从值机、安检到登机，用 8 页互动情景，把机场里最常用的英文一次说清楚。',
    style: { fontSize: 26, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  const chips = [
    t({
      id: 'cv-chip-1', name: '环节标签 · 值机', x: 120, y: 588, width: 210, height: 52, text: '值机 Check-in',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
    t({
      id: 'cv-chip-2', name: '环节标签 · 安检', x: 342, y: 588, width: 220, height: 52, text: '安检 Security',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
    t({
      id: 'cv-chip-3', name: '环节标签 · 登机', x: 574, y: 588, width: 210, height: 52, text: '登机 Boarding',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
  ];

  const startBtn = btn({
    id: 'cv-start', name: '开始旅程按钮', x: 120, y: 696, width: 400, height: 78,
    label: 'Start your journey', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.coral, borderWidth: 0, paddingX: 34 },
  });
  interact(startBtn, 'click', [act.goto('air-vocab')]);

  const hint = t({
    id: 'cv-hint', name: '操作提示', x: 544, y: 716, width: 420, height: 40, text: '点击开始 · 共 8 页 · 含互动练习',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 底部航线装饰
  const routeLabel = t({
    id: 'cv-route-label', name: '航线说明', x: 120, y: 976, width: 600, height: 36, text: 'PVG → LHR · 12h 30m · 示例登机牌',
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkMuted, letterSpacing: 1, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const routeDashes = dashedRow('cv-route-dash', 760, 992, 970, 12, C.mint, { height: 4, opacity: 0.35 });
  const routePlane = icon({
    id: 'cv-route-plane', name: '航线纸飞机', x: 1744, y: 974, width: 40, height: 40, icon: 'send', color: C.mint, strokeWidth: 2,
  });

  add(p, haloRing, mintDot, coralDot, kicker, title, passCard, sub, desc, ...chips, startBtn, hint, routeLabel, ...routeDashes, routePlane);

  // 入场节奏：先标题，再登机牌，随后副标题与按钮
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 620 });
  animate(passCard, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 700 });
  animate(sub, 'riseIn', { duration: 480 });
  animate(desc, 'fadeIn', { duration: 440 });
  animate(chips[0], 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(chips[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(chips[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(startBtn, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 360 });
  animate(routePlane, 'float-x', { startMode: 'delay', delay: 2600, duration: 3400 });

  notes(p, '【开场约 1 分钟】欢迎来到「At the Airport」机场出行英语情景课。先带学生看右侧这张示例登机牌：航司 SKYWAY、航班号 EN-2026、目的地 LONDON、登机口 Gate B12、登机时间 08:40、座位 18A（信息为教学示意）。本课共 8 页，从词汇、对话到角色扮演和随堂检测，一步一步学会机场出行高频表达。请学生猜一猜 Gate 和 Boarding time 分别是什么意思，然后点击「Start your journey」进入词汇登机牌页。');
  return p;
}

// ---------------------------------------------------------------- 02 词汇登机牌

interface VocabCardSpec {
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  frontTip: string;
  icon: string;
  accent: string;
}

const VOCAB_CARDS: VocabCardSpec[] = [
  {
    word: 'boarding pass', phonetic: '/ˈbɔːdɪŋ pɑːs/', meaning: '登机牌', example: 'Please show your boarding pass.',
    frontTip: '登机凭证\n先核对航班、登机口和时间。', icon: 'tag', accent: C.coral,
  },
  {
    word: 'passport', phonetic: '/ˈpɑːspɔːt/', meaning: '护照', example: 'May I see your passport?',
    frontTip: '出国旅行的身份证明。\n值机和安检都会用到。', icon: 'book', accent: C.mint,
  },
  {
    word: 'gate', phonetic: '/ɡeɪt/', meaning: '登机口', example: 'Boarding starts at Gate B12.',
    frontTip: '登机前在这里等候与排队。\n留意电子屏和广播。', icon: 'flag', accent: C.gold,
  },
  {
    word: 'luggage', phonetic: '/ˈlʌɡɪdʒ/', meaning: '行李', example: 'How much luggage can I check in?',
    frontTip: '托运行李与随身行李。\n超重需要额外付费。', icon: 'briefcase', accent: C.coral,
  },
  {
    word: 'security check', phonetic: '/sɪˈkjʊərəti tʃek/', meaning: '安全检查', example: 'Please go through security check.',
    frontTip: '进入候机区前的安全检查。\n液体和电脑要提前取出。', icon: 'shield', accent: C.mint,
  },
  {
    word: 'departure', phonetic: '/dɪˈpɑːtʃə(r)/', meaning: '出发；离境', example: 'Departure is at 09:10.',
    frontTip: '出发 · 离境。\n机场的出发层叫 Departures。', icon: 'send', accent: C.gold,
  },
];

function buildVocabPage(): Page {
  const p = page(
    'air-vocab', '词汇登机牌',
    { type: 'gradient', color: '#FBF6EC', color2: '#F2E7D5', angle: 150 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('voc-kicker', '词汇登机牌 · WORD BOARDING PASS', C.coralInk, 900);
  const num = pageNum('voc-num', '02 / 08', C.muted);
  const title = pageTitle('voc-title', '六个高频词，翻卡记住它', C.navy);
  const sub = pageSub('voc-sub', '点击卡片翻面：正面英文，背面音标、中文释义与例句；鼠标移入卡片会轻轻上浮。右侧把英文和中文释义配对。', C.body, 1480);

  // 6 张翻转卡：3 列 × 2 行
  const cardGroups: GroupNode[] = VOCAB_CARDS.map((spec, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const flipNode: FlipCardNode = flip({
      id: `voc-flip-${index + 1}`, name: `翻转卡 · ${spec.word}`,
      x: 0, y: 0, width: 320, height: 280, radius: 22, titleSize: 26, bodySize: 18, hint: '点击翻面',
      front: {
        title: spec.word,
        body: `${spec.frontTip}`,
        background: C.paper, color: C.navy, accent: C.coral,
      },
      back: {
        title: spec.word,
        body: `${spec.phonetic}\n${spec.meaning}\n例：${spec.example}`,
        background: C.navy, color: C.cream, accent: spec.accent,
      },
      shadow: shadowLight,
    });
    const cornerIcon = icon({
      id: `voc-card-${index + 1}-icon`, name: `词汇图标 · ${spec.word}`,
      x: 20, y: 216, width: 44, height: 44, icon: spec.icon, color: C.coralInk, strokeWidth: 2.1,
      background: { type: 'solid', color: C.mintSoft }, radius: 13,
    });
    return group([flipNode, cornerIcon], {
      id: `voc-card-${index + 1}`, name: `词汇卡 · ${spec.word}`,
      x: 120 + col * 342, y: 268 + row * 304, width: 320, height: 280,
    });
  });

  // 右侧配对练习：将 4 个英文词汇与中文释义配对
  const matchNode = matching({
    id: 'voc-match', name: '词汇配对练习', x: 1152, y: 268, width: 648, height: 584,
    prompt: '把英文词汇与中文释义配对', leftTitle: 'English', rightTitle: '中文释义',
    pairs: [
      { id: 'voc-pair-1', left: 'boarding pass', right: '登机牌' },
      { id: 'voc-pair-2', left: 'passport', right: '护照' },
      { id: 'voc-pair-3', left: 'gate', right: '登机口' },
      { id: 'voc-pair-4', left: 'luggage', right: '行李' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'quiz_match',
    explanation: 'boarding pass 登机牌；passport 护照；gate 登机口；luggage 行李。',
    correctText: '配对全部正确！', wrongText: '有配对不正确，再检查一下吧。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 20, radius: 16,
    },
  });

  const prevBtn = navBtn({ id: 'voc-prev', label: '上一页', x: 120, width: 200, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.prev()]);
  const nextBtn = navBtn({ id: 'voc-next', label: '下一页：值机对话', x: 1480, width: 320, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-dialogue')]);
  const hint = t({
    id: 'voc-hint', name: '操作提示', x: 348, y: 938, width: 740, height: 38, text: '先翻转 6 张词汇卡，再完成右侧配对练习；点击卡片即可看到背面。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, ...cardGroups, matchNode, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 翻卡依次上浮 → 右侧配对面板 → 底部导航
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  cardGroups.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 500 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
    animate(card, 'hoverLift');
  });
  animate(matchNode, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 260, duration: 460 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 380 });

  notes(p, '【约 4 分钟】先让学生独立点击 6 张翻转卡片：正面读英文单词，翻到背面看音标、中文释义和例句，重点带读 boarding pass、security check 与 departure 的重音（信息为教学示例）。随后请学生完成右侧 4 组词汇配对，可以两人一组互相报英文、对方说中文。提醒学生注意 gate 和 luggage 的拼写，以及 boarding pass 是由 boarding 和 pass 组成的合成词。');
  return p;
}

// ---------------------------------------------------------------- 03 值机对话

type DialogueRole = 'staff' | 'you';

interface DialogueTurn {
  role: DialogueRole;
  line: string;
}

interface PatternSpec {
  label: string;
  tip: string;
  note: string;
  color: string;
}

/** 构建一幕对话：4 个对话气泡 + 右侧高频句型热点卡 */
function buildDialogueAct(prefix: string, groupId: string, name: string, visible: boolean, turns: DialogueTurn[], patterns: PatternSpec[]): GroupNode {
  const children: SceneNode[] = [];
  turns.forEach((turn, index) => {
    const rowY = index * 120;
    const isStaff = turn.role === 'staff';
    const bubbleX = isStaff ? 0 : 320;
    const role = t({
      id: `${prefix}-role-${index + 1}`, name: isStaff ? '工作人员角色标签' : '旅客角色标签',
      x: isStaff ? 0 : 760, y: rowY, width: 300, height: 30,
      text: isStaff ? 'STAFF · 工作人员' : 'YOU · 旅客',
      style: { fontSize: 18, fontWeight: 700, color: isStaff ? C.mint : '#FFB4A0', letterSpacing: 2, align: isStaff ? 'left' : 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    });
    const bubble = shape('bubble', {
      id: `${prefix}-bubble-${index + 1}`, name: isStaff ? `工作人员气泡 ${index + 1}` : `旅客气泡 ${index + 1}`,
      x: bubbleX, y: rowY + 30, width: 760, height: 86, radius: 24,
      fill: { type: 'solid', color: isStaff ? C.mintSoft : C.coralSoft },
      stroke: { color: isStaff ? C.mint : C.coral, width: 2, opacity: 0.95 },
      shadow: { enabled: true, color: '#04131D', blur: 16, offsetX: 0, offsetY: 6, opacity: 0.18 },
    });
    const line = t({
      id: `${prefix}-line-${index + 1}`, name: `对话文本 ${index + 1}`,
      x: bubbleX + 24, y: rowY + 36, width: 712, height: 74, text: turn.line,
      style: { fontSize: 23, fontWeight: 500, color: C.navy, lineHeight: 1.35, valign: 'middle', wrap: true },
    });
    children.push(role, bubble, line);
  });

  children.push(
    shape('roundRect', {
      id: `${prefix}-pattern-bg`, name: '高频句型卡片底板', x: 1120, y: 0, width: 560, height: 480, radius: 26,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#D9C9AE', width: 2 }, shadow: { enabled: true, color: '#04131D', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.25 },
    }),
    t({
      id: `${prefix}-pattern-title`, name: '高频句型标题', x: 1152, y: 26, width: 480, height: 40, text: '高频句型 · KEY PATTERNS',
      style: { fontSize: 26, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: `${prefix}-pattern-sub`, name: '高频句型提示', x: 1152, y: 68, width: 480, height: 34, text: '点击热点圆点，查看用法与替换说法。',
      style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  );

  patterns.forEach((pattern, index) => {
    const y = 136 + index * 118;
    children.push(
      hotspot({
        id: `${prefix}-hot-${index + 1}`, name: `高频句型热点 · ${pattern.label}`,
        x: 1152, y, width: 50, height: 50, label: pattern.label, tip: pattern.tip,
        color: pattern.color, labelColor: C.navy, labelPosition: 'right', pulse: true, tipWidth: 320,
      }),
      t({
        id: `${prefix}-pattern-note-${index + 1}`, name: '句型中文提示',
        x: 1152, y: y + 56, width: 480, height: 36, text: pattern.note,
        style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
    );
  });

  return group(children, { id: groupId, name, x: 120, y: 330, width: 1680, height: 500, visible });
}

function buildDialoguePage(): Page {
  const p = page(
    'air-dialogue', '值机对话',
    { type: 'gradient', color: '#0D2436', color2: '#1B4358', angle: 140 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('dlg-kicker', '值机对话 · AT THE CHECK-IN DESK', C.mint, 1000);
  const num = pageNum('dlg-num', '03 / 08', C.onDarkMuted);
  const title = pageTitle('dlg-title', '三幕情景对话：从值机到登机', C.onDark, 1320);
  const sub = pageSub('dlg-sub', '点击上方按钮切换 值机 / 安检 / 登机 三幕；点击右侧高频句型热点，查看用法与替换说法。', C.onDarkSoft, 1440);

  const tabSpecs = [
    { id: 'dlg-tab-1', label: '值机 Check-in', icon: 'user' },
    { id: 'dlg-tab-2', label: '安检 Security', icon: 'shield' },
    { id: 'dlg-tab-3', label: '登机 Boarding', icon: 'send' },
  ];
  const tabBtns: ButtonNode[] = tabSpecs.map((spec, index) => btn({
    id: spec.id, name: `切换对话 · ${spec.label}`, x: 120 + index * 314, y: 234, width: 290, height: 58,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#173A4C', hoverBackground: '#235069', textColor: C.cream, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.mint, borderWidth: 2, paddingX: 22 },
  }));
  const tabBars: ShapeNode[] = [0, 1, 2].map((index) => shape('roundRect', {
    id: `dlg-bar-${index + 1}`, name: `激活标签指示条 ${index + 1}`,
    x: 140 + index * 314, y: 300, width: 250, height: 6, radius: 3,
    fill: { type: 'solid', color: C.coral }, visible: index === 0,
  }));

  const act1 = buildDialogueAct(
    'dlg-a1', 'dlg-act-1', '第一幕 · 值机 Check-in', true,
    [
      { role: 'staff', line: 'Good morning. May I see your passport? ' },
      { role: 'you', line: "Here you are. I'm checking in for Flight EN-2026." },
      { role: 'staff', line: 'Thank you. Would you like a window seat or an aisle seat?' },
      { role: 'you', line: 'A window seat, please. How many bags can I check in?' },
    ],
    [
      { label: 'Could you repeat that?', tip: '礼貌请求对方重复：Could you repeat that, please? 也可以说 Could you say that again?', note: '请求对方重复 · 礼貌表达', color: C.coral },
      { label: 'Here you are.', tip: '把护照或登机牌递给对方时说 Here you are.；对方常回答 Thank you. 也可以说 Here you go.', note: '递出物品时说 · 对方答 Thank you.', color: C.mintDeep },
      { label: 'Would you like ...?', tip: '询问对方意愿：Would you like a window seat? 回答 Yes, please. / No, thank you.', note: '询问选择 · 回答 Yes, please.', color: C.goldDeep },
    ],
  );

  const act2 = buildDialogueAct(
    'dlg-a2', 'dlg-act-2', '第二幕 · 安检 Security', false,
    [
      { role: 'staff', line: 'Please put your bag on the belt and take off your coat.' },
      { role: 'you', line: 'Sure. Do I need to take out my laptop?' },
      { role: 'staff', line: 'Yes, please. Do you have any liquids in your bag?' },
      { role: 'you', line: 'Only this small bottle. Is it OK?' },
    ],
    [
      { label: 'Please take off ...', tip: '安检常用祈使句：Please take off your coat. 请脱下外套；Please take out your laptop. 请取出笔记本电脑。', note: '安检指令 · 表示“请脱下 / 取出”', color: C.coral },
      { label: 'Do you have any ...?', tip: '询问是否携带某物：Do you have any liquids? 回答 Yes, I do. / No, I don\'t.', note: '询问携带物品 · 回答 Yes, I do.', color: C.mintDeep },
      { label: 'Go ahead, please.', tip: '表示“请往前走 / 请继续”，工作人员常用来示意通过安检。', note: '示意通过 · 请往前走', color: C.goldDeep },
    ],
  );

  const act3 = buildDialogueAct(
    'dlg-a3', 'dlg-act-3', '第三幕 · 登机 Boarding', false,
    [
      { role: 'staff', line: 'May I see your boarding pass and passport?' },
      { role: 'you', line: 'Here you are. Could you tell me where Seat 18A is?' },
      { role: 'staff', line: 'Of course. Go straight and turn left. Enjoy your flight!' },
      { role: 'you', line: 'Thank you very much!' },
    ],
    [
      { label: 'May I see ...?', tip: '工作人员礼貌请求出示证件：May I see your boarding pass? 回答 Here you are.', note: '请求出示证件 · 回答 Here you are.', color: C.coral },
      { label: 'Could you tell me ...?', tip: '礼貌问路：Could you tell me where Seat 18A is? 也可以说 Where is Gate B12, please?', note: '礼貌问路 · 询问座位或登机口', color: C.mintDeep },
      { label: 'Enjoy your flight!', tip: '祝您旅途愉快！回答 Thank you! 也可以说 You too!', note: '登机祝福 · 回答 Thank you!', color: C.goldDeep },
    ],
  );

  // 三幕标签切换：显示对应幕，隐藏其余两幕并同步激活指示条
  tabBtns.forEach((tab, index) => {
    const actions = [];
    for (let i = 0; i < 3; i += 1) {
      actions.push(i === index ? act.show(`dlg-act-${i + 1}`, 'rise') : act.hide(`dlg-act-${i + 1}`, 'fade'));
      actions.push(i === index ? act.show(`dlg-bar-${i + 1}`, 'none') : act.hide(`dlg-bar-${i + 1}`, 'none'));
    }
    interact(tab, 'click', actions);
    animate(tab, 'pop');
  });

  const prevBtn = navBtn({ id: 'dlg-prev', label: '上一页：词汇', x: 120, y: 928, width: 250, icon: 'arrowLeft', tone: 'darkGhost' });
  interact(prevBtn, 'click', [act.prev()]);
  const nextBtn = navBtn({ id: 'dlg-next', label: '下一页：读懂登机牌', x: 1470, y: 928, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-info')]);
  const hint = t({
    id: 'dlg-hint', name: '操作提示', x: 420, y: 944, width: 980, height: 38, text: '切换三幕，分角色朗读对话；点击右侧热点可查看句型用法与替换说法。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, ...tabBtns, ...tabBars, act1, act2, act3, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 三幕标签 → 第一幕对话 → 底部导航
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  tabBtns.forEach((tab, index) => {
    if (index === 0) animate(tab, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 460 });
    else animate(tab, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 460 });
  });
  animate(act1, 'riseIn', { startMode: 'withPrev', delay: 170, duration: 600 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 240, duration: 460 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 380 });

  notes(p, '【约 5 分钟】本页用上方三个标签切换值机、安检、登机三幕。第一幕值机对话重点操练 May I see your passport? 与 Here you are.，并请学生注意 Could you repeat that? 的礼貌请求；第二幕安检重点听祈使句 Please take off... / Please take out...；第三幕登机重点练习 May I see your boarding pass? 与问路句型 Could you tell me where...?。每幕右侧都有三个热点，分别展示高频句型、用法说明和替换说法，建议先两人分角色朗读，再点击热点核对。可请一组学生上台，一人演旅客、一人演工作人员，把三幕连起来表演。');
  return p;
}

// ---------------------------------------------------------------- 04 信息读取

function buildInfoPage(): Page {
  const p = page(
    'air-info', '信息读取',
    { type: 'gradient', color: '#FAF4E9', color2: '#EFE2CE', angle: 150 },
    { type: 'slideLeft', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('info-kicker', '信息读取 · READ YOUR BOARDING PASS', C.coralInk, 1000);
  const num = pageNum('info-num', '04 / 08', C.muted);
  const title = pageTitle('info-title', '读懂登机牌：6 个关键信息', C.navy, 1320);
  const sub = pageSub('info-sub', '把表格和登机牌对照着读：先看航班号和目的地，再核对登机口、登机时间、座位与状态。', C.body, 1420);

  const boardTable = table({
    id: 'info-table', name: '登机牌信息表', x: 120, y: 250, width: 880, height: 434,
    columns: ['Field 信息项', 'Details 内容', '核对提示'],
    rows: [
      ['Flight 航班号', 'EN-2026', '认准航司与航班号'],
      ['Destination 目的地', 'LONDON (LHR)', '希思罗机场 · 直飞'],
      ['Gate 登机口', 'B12', '留意临时变更广播'],
      ['Boarding time 登机时间', '08:40', '提前 30 分钟到达'],
      ['Seat 座位', '18A', '靠窗 · 对号入座'],
      ['Status 状态', 'ON TIME', '准时 · 留意广播'],
    ],
    columnWeights: [1.45, 1.05, 1.35],
    style: {
      headerBg: C.navy, headerColor: C.cream, rowBg: C.paper, altRowBg: '#F6EEE0',
      borderColor: C.line, borderWidth: 1, textColor: C.ink, fontSize: 21, headerFontSize: 21,
      paddingX: 20, rowHeight: 62, headerHeight: 62, radius: 20, align: 'left',
    },
    shadow: shadowLight,
  });

  // 四个热点：分别对准航班号、登机口、登机时间、座位四行
  const hotspots = [
    {
      id: 'info-hot-1', x: 1014, y: 318, label: '数字 · 航班 EN-2026', color: C.coral,
      tip: 'Flight 是航班号，EN-2026 中的字母代表航司，数字是具体航班。值与登机牌、屏幕核对一致，避免走错柜台。',
    },
    {
      id: 'info-hot-2', x: 1014, y: 442, label: '登机口 · Gate B12', color: C.mintDeep,
      tip: 'Gate 是登机口，B12 表示 B 区 12 号登机口。登机口有时会临时变更，请以机场大屏和广播为准。',
    },
    {
      id: 'info-hot-3', x: 1014, y: 504, label: '时间 · 08:40 登机', color: C.goldDeep,
      tip: 'Boarding time 08:40 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，预留安检与步行时间。',
    },
    {
      id: 'info-hot-4', x: 1014, y: 566, label: '座位 · Seat 18A', color: C.coral,
      tip: 'Seat 是座位号，18A 表示第 18 排 A 座，通常靠窗。登机后按排号与字母对号入座即可。',
    },
  ].map((spec) => hotspot({
    id: spec.id, name: `热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 50, height: 50,
    label: spec.label, tip: spec.tip, color: spec.color, labelColor: C.navy, labelPosition: 'right', pulse: true, tipWidth: 320,
  }));

  // 右侧标签页：出行提醒
  const tipsTabs = tabs({
    id: 'info-tabs', name: '出行提醒标签页', x: 1320, y: 250, width: 480, height: 562,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'info-tab-1', label: '证件', icon: 'shield', title: '证件：护照 + 登机牌',
        body: '护照用来核对身份，登机牌记录航班、登机口与座位。两者放在随手可取的位置，值机、安检和登机都会用到。',
      },
      {
        id: 'info-tab-2', label: '时间', icon: 'clock', title: '时间：登机别卡点',
        body: 'Boarding time 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，并预留安检与步行时间。',
      },
      {
        id: 'info-tab-3', label: '登机口', icon: 'flag', title: '登机口：看清 B12',
        body: 'Gate B12 中的字母与数字都要核对。到达登机口后先看屏幕确认航班号 EN-2026，再排队出示登机牌。',
      },
    ],
    style: {
      accent: C.navy, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 20, titleSize: 25, tabSize: 20,
    },
  });

  // 左下总结条：把 6 项信息读成一句英文
  const summaryBand = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1160, height: 102, radius: 22, fill: { type: 'solid', color: C.navy }, shadow: shadowNavy }),
      icon({ id: 'info-band-icon', name: '总结条图标', x: 28, y: 29, width: 44, height: 44, icon: 'message', color: C.mint, strokeWidth: 2.1 }),
      t({
        id: 'info-band-label', name: '总结条标签', x: 90, y: 8, width: 500, height: 30, text: '一句话读登机牌',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'info-band-sentence', name: '总结条英文句', x: 90, y: 42, width: 1040, height: 44,
        text: 'Flight EN-2026 to London boards at Gate B12 at 08:40 — seat 18A.',
        style: { fontSize: 23, fontWeight: 600, color: C.cream, valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
    ],
    { id: 'info-band', name: '一句话读登机牌', x: 120, y: 712, width: 1160, height: 102 },
  );

  const footnote = t({
    id: 'info-note', name: '数据说明', x: 122, y: 824, width: 700, height: 34, text: '示例登机牌 · 航班、时间与座位信息均为教学示意。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const prevBtn = navBtn({ id: 'info-prev', label: '上一页：值机对话', x: 120, y: 918, width: 280, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-dialogue')]);
  const nextBtn = navBtn({ id: 'info-next', label: '下一页：行程时间线', x: 1470, y: 918, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-timeline')]);
  const hint = t({
    id: 'info-hint', name: '操作提示', x: 430, y: 936, width: 980, height: 38, text: '点击右侧标签查看出行提醒，点击圆点热点核对关键字段。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, boardTable, ...hotspots, tipsTabs, summaryBand, footnote, prevBtn, nextBtn, hint);

  // 热点点击时手动播放弹性动画，同时保留内置提示气泡
  hotspots.forEach((hot) => {
    animate(hot, 'pulse', { trigger: 'manual' });
    interact(hot, 'click', [act.play(hot.id)]);
  });

  // 入场节奏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(boardTable, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(hotspots[0], 'zoomIn', { startMode: 'withPrev', delay: 430, duration: 380 });
  animate(hotspots[1], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(hotspots[2], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(hotspots[3], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(tipsTabs, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(summaryBand, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 520 });
  animate(footnote, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 340 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 280, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  notes(p, '【约 4 分钟】先带学生逐行读表格：Flight EN-2026 是航班号，Destination LONDON (LHR) 是目的地，Gate B12 是登机口，Boarding time 08:40 是开始登机的时间，Seat 18A 是座位，Status ON TIME 表示准点（信息为教学示例）。然后依次点击四个热点，强调数字、登机口与时间三项最容易出错：登机口可能临时变更，Boarding time 不是起飞时间，座位要按排号和字母对号入座。最后齐读左下方英文总结句，再请学生切换右侧三个标签，用中文复述自己出行前会检查什么。');
  return p;
}

// ---------------------------------------------------------------- 05 行程时间线

function buildTimelinePage(): Page {
  const p = page(
    'air-timeline', '行程时间线',
    { type: 'gradient', color: '#0C2832', color2: '#1A464C', angle: 150 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('tl-kicker', '行程时间线 · YOUR AIRPORT JOURNEY', C.mint, 1000);
  const num = pageNum('tl-num', '05 / 08', C.onDarkMuted);
  const title = pageTitle('tl-title', '机场四步走：从值机到登机', C.onDark, 1320);
  const sub = pageSub('tl-sub', '用 First / Then / After that / Finally 把四个步骤串成一段行程；完成口语打卡，进度条会一步步前进。', C.onDarkSoft, 1450);

  const journeyStepper = stepper({
    id: 'tl-stepper', name: '机场行程步骤条', x: 120, y: 228, width: 1680, height: 196,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'tl-step-1', title: 'First · Check in', desc: '出示护照与登机牌，托运行李', icon: 'edit' },
      { id: 'tl-step-2', title: 'Then · Security', desc: '排队安检，取出电脑和液体', icon: 'shield' },
      { id: 'tl-step-3', title: 'After that · Gate', desc: '到登机口等候，留意广播', icon: 'clock' },
      { id: 'tl-step-4', title: 'Finally · Board', desc: '听到广播后排队登机', icon: 'send' },
    ],
    style: {
      accent: C.coral, doneColor: C.mint, lineColor: '#345C66', titleColor: C.onDark, descColor: '#A9C6CF',
      cardBg: '#12323D', borderColor: '#2E5762', titleSize: 21, descSize: 16, radius: 18,
    },
  });

  const stepSpecs = [
    {
      en: 'First, check in', zh: '出示护照和登机牌，办理值机并托运行李。', phrase: '值机柜台 · Check-in desk',
      icon: 'edit', accent: C.coral,
    },
    {
      en: 'Then, security', zh: '排队安检，取出电脑和液体，脱掉外套。', phrase: '安检口 · Security',
      icon: 'shield', accent: C.mint,
    },
    {
      en: 'After that, wait', zh: '在登机口等候，留意广播和屏幕信息。', phrase: '登机口 · Gate B12',
      icon: 'clock', accent: C.gold,
    },
    {
      en: 'Finally, board', zh: '听到广播后排队，出示登机牌登机。', phrase: '登机 · Boarding',
      icon: 'send', accent: '#FF9B82',
    },
  ];

  const stepCards = stepSpecs.map((spec, index) => group([
    shape('roundRect', {
      x: 0, y: 0, width: 372, height: 250, radius: 24,
      fill: { type: 'solid', color: C.navyMid }, stroke: { color: C.lineDark, width: 1.5 },
      shadow: { enabled: true, color: '#03121B', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.28 },
    }),
    t({
      id: `tl-card-${index + 1}-step`, name: `步骤编号 ${index + 1}`, x: 26, y: 16, width: 200, height: 30, text: `STEP 0${index + 1}`,
      style: { fontSize: 18, fontWeight: 700, color: C.coral, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    icon({
      id: `tl-card-${index + 1}-icon`, name: `步骤图标 ${index + 1}`, x: 292, y: 16, width: 54, height: 54,
      icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 16,
    }),
    t({
      id: `tl-card-${index + 1}-title`, name: `步骤英文 ${index + 1}`, x: 26, y: 54, width: 320, height: 44, text: spec.en,
      style: { fontSize: 30, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    shape('rect', { id: `tl-card-${index + 1}-line`, name: '步骤强调线', x: 26, y: 108, width: 48, height: 4, radius: 2, fill: { type: 'solid', color: spec.accent } }),
    t({
      id: `tl-card-${index + 1}-desc`, name: `步骤说明 ${index + 1}`, x: 26, y: 122, width: 320, height: 84, text: spec.zh,
      style: { fontSize: 20, fontWeight: 400, color: '#C3D8DF', lineHeight: 1.6, wrap: true },
    }),
    t({
      id: `tl-card-${index + 1}-phrase`, name: `场景短语 ${index + 1}`, x: 26, y: 212, width: 320, height: 32, text: spec.phrase,
      style: { fontSize: 18, fontWeight: 600, color: spec.accent, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  ], {
    id: `tl-card-${index + 1}`, name: `行程步骤卡 ${index + 1}`, x: 120 + index * 436, y: 438, width: 372, height: 250,
  }));

  const chevrons: ShapeNode[] = [0, 1, 2].map((index) => shape('chevron', {
    id: `tl-chev-${index + 1}`, name: `步骤连接箭头 ${index + 1}`,
    x: 506 + index * 436, y: 539, width: 36, height: 48,
    fill: { type: 'solid', color: C.mint, opacity: 0.85 },
  }));

  // 口语打卡面板：进度条 / 数值 / 四个顺序按钮 / 完成提示
  const tickIcons = [0, 1, 2, 3].map((index) => icon({
    id: `tl-tick-${index + 1}`, name: `口语打卡对勾 ${index + 1}`, x: 1120 + index * 44, y: 22, width: 36, height: 36,
    icon: 'check', color: '#FFFFFF', strokeWidth: 2.4, background: { type: 'solid', color: C.mintDeep }, radius: 18, visible: false,
  }));

  const progressBars = [20, 40, 60, 80, 100].map((value) => progress({
    id: `tl-pg-${value}`, name: `口语任务进度 ${value}%`, x: 460, y: 62, width: 600, height: 28,
    value, orientation: 'horizontal', trackColor: '#234754', fillColor: C.coral, fillColor2: '#FFB199',
    radius: 14, showLabel: true, labelColor: C.cream, fontSize: 22, labelPosition: 'right', visible: value === 20,
  }));

  const speakButtons = [
    { label: '打卡 1 · First, check in' },
    { label: '打卡 2 · Then, security' },
    { label: '打卡 3 · After that, gate' },
    { label: '打卡 4 · Finally, board' },
  ].map((spec, index) => btn({
    id: `tl-btn-${index + 1}`, name: `口语打卡按钮 ${index + 1}`, x: 1120, y: 84, width: 520, height: 64,
    label: spec.label, icon: 'check', iconPosition: 'left', hoverEffect: 'lift', visible: index === 0,
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 23, fontWeight: 700, radius: 32, borderColor: C.coral, borderWidth: 0, paddingX: 24 },
  }));

  const speakDone = t({
    id: 'tl-speak-done', name: '口语任务完成提示', x: 1120, y: 84, width: 520, height: 64, visible: false,
    text: '四步打卡完成！口语任务通关',
    style: { fontSize: 24, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.mint }, padding: 8, radius: 32,
  });

  // 顺序打卡：每次 addVar +20，切换进度条并显示对勾与下一步按钮
  speakButtons.forEach((button, index) => {
    const currentValue = [20, 40, 60, 80][index];
    const nextValue = [40, 60, 80, 100][index];
    const actions = [
      act.addVar('speak_done', '20'),
      act.hide(`tl-pg-${currentValue}`, 'fade'),
      act.show(`tl-pg-${nextValue}`, 'fade'),
      act.hide(`tl-btn-${index + 1}`, 'none'),
      act.show(`tl-tick-${index + 1}`, 'pop'),
    ];
    if (index < 3) actions.push(act.show(`tl-btn-${index + 2}`, 'fade'));
    else actions.push(act.show('tl-speak-done', 'pop'));
    interact(button, 'click', actions);
  });

  const progressPanel = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 1680, height: 176, radius: 24,
        fill: { type: 'solid', color: '#102E39' }, stroke: { color: C.lineDark, width: 1.5 },
      }),
      t({
        id: 'tl-progress-label', name: '进度面板标题', x: 32, y: 14, width: 480, height: 32, text: '口语任务完成度 · SPEAKING PROGRESS',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'tl-speak-value', name: '口语完成度数值', x: 32, y: 48, width: 400, height: 64, text: '{{speak_done}}%',
        style: { fontSize: 44, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'tl-speak-caption', name: '口语进度说明', x: 32, y: 116, width: 400, height: 34, text: '每步打卡 +20%，完成四步满分',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...progressBars,
      t({
        id: 'tl-progress-note', name: '进度条下方说明', x: 460, y: 112, width: 640, height: 34, text: '当前进度：{{speak_done}} / 100 · 完成全部 4 步获得口语满分',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...tickIcons,
      t({
        id: 'tl-tick-caption', name: '打卡提示', x: 1304, y: 22, width: 352, height: 36, text: '依次打卡，每步 +20%',
        style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...speakButtons,
      speakDone,
    ],
    { id: 'tl-progress', name: '口语任务打卡面板', x: 120, y: 708, width: 1680, height: 176 },
  );

  const prevBtn = navBtn({ id: 'tl-prev', label: '上一页：信息读取', x: 120, y: 922, width: 280, icon: 'arrowLeft', tone: 'darkGhost' });
  interact(prevBtn, 'click', [act.prev()]);
  const nextBtn = navBtn({ id: 'tl-next', label: '下一页：角色扮演', x: 1470, y: 922, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-roleplay')]);
  const hint = t({
    id: 'tl-hint', name: '操作提示', x: 430, y: 938, width: 1000, height: 38, text: '按顺序打卡四步口语任务，看看进度条能走到多少；打卡完成后进入角色扮演。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 每次进入本页重置口语进度变量，与初始进度条保持一致
  interact(p, 'pageEnter', [act.setVar('speak_done', '20')]);

  add(p, kicker, num, title, sub, journeyStepper, ...stepCards, ...chevrons, progressPanel, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 步骤条 → 四张步骤卡 → 连接箭头 → 打卡面板 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(journeyStepper, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(stepCards[0], 'riseIn', { duration: 500 });
  animate(stepCards[1], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(stepCards[2], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(stepCards[3], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(chevrons[0], 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(chevrons[1], 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(chevrons[2], 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(progressPanel, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 260, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  notes(p, '【约 4 分钟】先带学生看顶部步骤条，用 First、Then、After that、Finally 四个顺序词把机场流程串起来：First, check in → Then, security → After that, wait at the gate → Finally, board the plane。接着请学生逐张朗读四张步骤卡下方的英文，并用自己的话补一句细节。然后在下方口语打卡面板依次点击四个按钮，每点击一次 speak_done 变量 +20、进度条前进一段，可请四位学生各完成一步；进度到 100% 时会出现通关提示。最后让学生两人一组，用四个顺序词复述完整行程。');
  return p;
}

// ---------------------------------------------------------------- 06 角色扮演挑战

interface RoleTaskSpec {
  id: number;
  buttonLabel: string;
  zhTitle: string;
  desc: string;
  icon: string;
  tint: string;
  iconColor: string;
  btnBg: string;
  btnHover: string;
  btnText: string;
  btnBorder: string;
}

const ROLE_TASKS: RoleTaskSpec[] = [
  {
    id: 1, buttonLabel: 'Show passport', zhTitle: '出示护照', desc: '向工作人员出示护照和登机牌，说 Here you are.',
    icon: 'user', tint: C.coralSoft, iconColor: C.coralInk, btnBg: C.coral, btnHover: C.coralHover, btnText: '#FFFFFF', btnBorder: C.coral,
  },
  {
    id: 2, buttonLabel: 'Check in luggage', zhTitle: '托运行李', desc: '把行李放到传送带上，回答工作人员的问题。',
    icon: 'briefcase', tint: C.mintSoft, iconColor: C.mintDeep, btnBg: C.mintDeep, btnHover: '#27A88E', btnText: '#FFFFFF', btnBorder: C.mintDeep,
  },
  {
    id: 3, buttonLabel: 'Answer questions', zhTitle: '回答问题', desc: '听清安检与登机口的问题，并礼貌作答。',
    icon: 'message', tint: C.goldSoft, iconColor: C.goldDeep, btnBg: C.gold, btnHover: '#FFD36B', btnText: C.navy, btnBorder: C.gold,
  },
  {
    id: 4, buttonLabel: 'Board the plane', zhTitle: '登机出发', desc: '出示登机牌，找到座位，说 Enjoy your flight!',
    icon: 'send', tint: '#DCE8EF', iconColor: C.navy, btnBg: C.navy, btnHover: '#1E425B', btnText: C.cream, btnBorder: C.navy,
  },
];

function buildRoleplayPage(): Page {
  const p = page(
    'air-roleplay', '角色扮演挑战',
    { type: 'gradient', color: '#FFF6EE', color2: '#FBE3D4', angle: 150 },
    { type: 'zoom', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('rp-kicker', '角色扮演 · ROLE PLAY CHALLENGE', C.coralInk, 1000);
  const num = pageNum('rp-num', '06 / 08', C.muted);
  const title = pageTitle('rp-title', '轮到你了：4 个登机任务挑战', C.navy, 1300);
  const sub = pageSub('rp-sub', '点击任务按钮完成挑战；每完成一项，已完成数 +1。全部完成即可领取起飞徽章。', C.body, 1250);

  const countdown = timer({
    id: 'rp-timer', name: '90 秒挑战倒计时', x: 1460, y: 108, width: 340, height: 136,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.cream, bg: C.navy, borderColor: C.coral, accent: C.mint, fontSize: 40, radius: 24 },
  });
  const timerHint = t({
    id: 'rp-timer-hint', name: '计时器说明', x: 1460, y: 248, width: 340, height: 34, text: '限时 90 秒 · 点击开始计时',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 4 张任务卡
  const taskCards: GroupNode[] = ROLE_TASKS.map((task) => {
    const index = task.id - 1;
    const cardChildren: SceneNode[] = [
      shape('roundRect', {
        x: 0, y: 0, width: 390, height: 286, radius: 24,
        fill: { type: 'solid', color: '#FFFDF9' }, stroke: { color: '#EAD6C4', width: 1.5 }, shadow: shadowLight,
      }),
      icon({
        id: `rp-icon-${task.id}`, name: `任务图标 ${task.id}`, x: 24, y: 24, width: 60, height: 60,
        icon: task.icon, color: task.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: task.tint }, radius: 19,
      }),
      t({
        id: `rp-tasknum-${task.id}`, name: `任务编号 ${task.id}`, x: 104, y: 20, width: 170, height: 28, text: `TASK 0${task.id}`,
        style: { fontSize: 18, fontWeight: 700, color: C.coralInk, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: `rp-taskzh-${task.id}`, name: `任务中文小标 ${task.id}`, x: 104, y: 50, width: 170, height: 28, text: `任务${['一', '二', '三', '四'][index]}`,
        style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: `rp-title-${task.id}`, name: `任务标题 ${task.id}`, x: 28, y: 92, width: 334, height: 44, text: task.zhTitle,
        style: { fontSize: 28, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
      }),
      t({
        id: `rp-desc-${task.id}`, name: `任务说明 ${task.id}`, x: 28, y: 140, width: 334, height: 74, text: task.desc,
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true },
      }),
      btn({
        id: `rp-btn-${task.id}`, name: `完成任务按钮 ${task.id}`, x: 28, y: 218, width: 334, height: 52,
        label: task.buttonLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
        style: { background: task.btnBg, hoverBackground: task.btnHover, textColor: task.btnText, fontSize: 22, fontWeight: 700, radius: 26, borderColor: task.btnBorder, borderWidth: 0, paddingX: 20 },
      }),
      t({
        id: `rp-done-${task.id}`, name: `完成状态 ${task.id}`, x: 28, y: 218, width: 334, height: 52, visible: false,
        text: '已完成 · Done',
        style: { fontSize: 22, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
        background: { type: 'solid', color: C.mintSoft }, padding: 6, radius: 26,
      }),
      icon({
        id: `rp-check-${task.id}`, name: `打勾状态 ${task.id}`, x: 316, y: 24, width: 48, height: 48, visible: false,
        icon: 'check', color: '#FFFFFF', strokeWidth: 2.4, background: { type: 'solid', color: C.mintDeep }, radius: 24,
      }),
    ];
    return group(cardChildren, {
      id: `rp-card-${task.id}`, name: `任务卡 ${task.id} · ${task.zhTitle}`,
      x: 120 + index * 426, y: 292, width: 390, height: 286,
    });
  });

  // 进度面板：动态计数文本 + 4 段进度格 + 检查按钮
  const segmentBases: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `rp-seg-base-${index + 1}`, name: `进度格底槽 ${index + 1}`, x: 560 + index * 138, y: 56, width: 120, height: 22, radius: 11,
    fill: { type: 'solid', color: '#244856' },
  }));
  const segmentFills: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `rp-seg-${index + 1}`, name: `进度格点亮 ${index + 1}`, x: 560 + index * 138, y: 56, width: 120, height: 22, radius: 11,
    fill: { type: 'solid', color: C.mint }, visible: false,
  }));
  const checkBtn = btn({
    id: 'rp-check-btn', name: '检查完成度按钮', x: 1300, y: 42, width: 340, height: 60,
    label: '检查完成度', icon: 'check', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.mint, hoverBackground: '#9BE6D4', textColor: C.navy, fontSize: 24, fontWeight: 700, radius: 30, borderColor: C.mint, borderWidth: 0, paddingX: 26 },
  });
  // 用两个条件交互分别处理“已完成 4 项”和“尚未完成”
  interact(checkBtn, 'click', [act.show('rp-badge', 'pop'), act.hide('rp-reminder', 'none')], { condition: when('tasks_done', 'gte', '4') });
  interact(checkBtn, 'click', [act.show('rp-reminder', 'rise'), act.hide('rp-badge', 'fade')], { condition: when('tasks_done', 'lt', '4') });

  const progressPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1680, height: 148, radius: 24, fill: { type: 'solid', color: C.navy }, shadow: shadowNavy }),
      t({
        id: 'rp-progress-label', name: '挑战进度标题', x: 32, y: 14, width: 420, height: 32, text: '挑战进度 · CHALLENGE PROGRESS',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'rp-count', name: '已完成任务数', x: 32, y: 48, width: 520, height: 60, text: '已完成 {{tasks_done}} / 4',
        style: { fontSize: 36, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      ...segmentBases,
      ...segmentFills,
      t({
        id: 'rp-seg-caption', name: '进度格说明', x: 560, y: 86, width: 620, height: 34, text: '每完成一项任务，进度点亮一格；全部点亮后检查完成度。',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      checkBtn,
      t({
        id: 'rp-check-hint', name: '检查按钮提示', x: 1300, y: 106, width: 350, height: 34, text: '全部完成即可领取起飞徽章',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
    ],
    { id: 'rp-progress', name: '挑战进度面板', x: 120, y: 606, width: 1680, height: 148 },
  );

  // 底部说明、徽章与未完成提醒
  const bottomHint = t({
    id: 'rp-bottom-hint', name: '底部提示', x: 120, y: 782, width: 690, height: 76,
    text: '完成 4 项任务后，点击「检查完成度」领取起飞徽章；也可以点「重新挑战」再来一次。',
    style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
  });

  const badge = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 800, height: 86, radius: 43,
        fill: { type: 'solid', color: C.mint }, stroke: { color: C.mintDeep, width: 2 },
        shadow: { enabled: true, color: '#0B4D3E', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.25 },
      }),
      icon({ id: 'rp-badge-icon', name: '徽章纸飞机', x: 28, y: 21, width: 44, height: 44, icon: 'send', color: C.navy, strokeWidth: 2.2 }),
      shape('star', { id: 'rp-badge-star', name: '徽章星形', x: 86, y: 29, width: 28, height: 28, sides: 5, innerRadius: 0.45, fill: { type: 'solid', color: C.navy } }),
      t({
        id: 'rp-badge-text', name: '起飞徽章文案', x: 132, y: 20, width: 630, height: 48, text: 'Ready for take-off! 准备起飞！',
        style: { fontSize: 32, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
      }),
    ],
    { id: 'rp-badge', name: 'Ready for take-off 徽章', x: 840, y: 772, width: 800, height: 86, visible: false },
  );

  const reminder = t({
    id: 'rp-reminder', name: '未完成提醒', x: 840, y: 790, width: 800, height: 50, visible: false,
    text: '还有任务未完成，继续加油！',
    style: { fontSize: 24, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.coralPale }, padding: 8, radius: 25,
  });

  // 每个任务按钮：计数 +1、打勾、点亮进度格，并在全部完成后尝试立即显示徽章
  taskCards.forEach((card, index) => {
    const task = ROLE_TASKS[index];
    const button = card.children.find((child) => child.id === `rp-btn-${task.id}`) as ButtonNode;
    interact(button, 'click', [
      act.addVar('tasks_done', '1'),
      act.hide(`rp-btn-${task.id}`, 'none'),
      act.show(`rp-check-${task.id}`, 'pop'),
      act.show(`rp-done-${task.id}`, 'fade'),
      act.show(`rp-seg-${task.id}`, 'fade'),
      act.wait(120),
      act.branch(
        when('tasks_done', 'gte', '4'),
        [act.show('rp-badge', 'pop'), act.hide('rp-reminder', 'none')],
        [],
      ),
    ]);
  });

  const prevBtn = navBtn({ id: 'rp-prev', label: '上一页：时间线', x: 120, y: 920, width: 240, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.prev()]);
  const resetBtn = navBtn({ id: 'rp-reset', label: '重新挑战', x: 384, y: 920, width: 200, icon: 'refresh', tone: 'light', fontSize: 22 });
  interact(resetBtn, 'click', [act.setVar('tasks_done', '0'), act.resetPage()]);
  const nextBtn = navBtn({ id: 'rp-next', label: '下一页：随堂检测', x: 1470, y: 920, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-quiz')]);
  const navHint = t({
    id: 'rp-nav-hint', name: '底部导航提示', x: 620, y: 936, width: 800, height: 38, text: '完成挑战后点击「检查完成度」，4 项全亮即可领取徽章。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 每次进入本页重置任务计数并隐藏徽章/提醒
  interact(p, 'pageEnter', [act.setVar('tasks_done', '0'), act.hide('rp-badge', 'none'), act.hide('rp-reminder', 'none')]);

  add(p, kicker, num, title, sub, countdown, timerHint, ...taskCards, progressPanel, bottomHint, badge, reminder, prevBtn, resetBtn, nextBtn, navHint);

  // 入场节奏：标题 → 计时器 → 四张任务卡依次入场 → 进度面板 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(countdown, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(timerHint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  taskCards.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { duration: 500 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  });
  animate(progressPanel, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(bottomHint, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 380 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(navHint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  notes(p, '【约 5 分钟】本页是角色扮演挑战，右上角有 90 秒倒计时，点击开始后学生需要在限定时间内完成四项任务。四个按钮分别对应 Show passport / Check in luggage / Answer questions / Board the plane；每点击一次，tasks_done 变量 +1，卡片右上角出现打勾、按钮变成「已完成」，下方进度格点亮一格，动态文本「已完成 {{tasks_done}} / 4」同步更新。全部完成后可点击「检查完成度」，条件满足 tasks_done ≥ 4 时出现「Ready for take-off!」徽章；若未完成则出现提醒。建议两人一组：A 当旅客点击任务并说英文，B 当工作人员回应，四张卡完成后再互换角色。点击「重新挑战」可将计数清零并重玩本页。');
  return p;
}

// ---------------------------------------------------------------- 07 随堂检测

function buildQuizPage(): Page {
  const p = page(
    'air-quiz', '随堂检测',
    { type: 'gradient', color: '#F7F1E6', color2: '#EFE4D3', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('qz-kicker', '随堂检测 · QUICK CHECK', C.coralInk, 900);
  const num = pageNum('qz-num', '07 / 08', C.muted);
  const title = pageTitle('qz-title', '登机前，先过一遍英语小测', C.navy, 1300);
  const sub = pageSub('qz-sub', '限时 60 秒：独立完成两道选择题，点击选项即可看到即时反馈与解析。', C.body, 1220);

  const countdown = timer({
    id: 'qz-timer', name: '60 秒随堂检测倒计时', x: 1460, y: 108, width: 340, height: 136,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.navy, bg: C.paper, borderColor: C.line, accent: C.coralInk, fontSize: 40, radius: 24 },
  });
  const timerHint = t({
    id: 'qz-timer-hint', name: '计时器说明', x: 1460, y: 248, width: 340, height: 34, text: '60 秒倒计时 · 点击开始',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  const quizStyle = {
    questionColor: C.navy,
    textColor: C.ink,
    cardBg: C.paper,
    cardBorder: C.line,
    optionBg: '#F7EFE2',
    optionHoverBg: C.coralSoft,
    accent: C.coralInk,
    correctColor: C.ok,
    wrongColor: C.err,
    fontSize: 22,
    questionSize: 28,
    radius: 20,
  };

  const quiz1 = quiz({
    id: 'qz-q1', name: '第 1 题 · 信息读取', x: 120, y: 292, width: 820, height: 530,
    prefix: '第 1 题 · 信息读取',
    question: '你在登机牌上看到 Gate B12，它表示什么？',
    options: [
      { id: 'qz-q1-opt-a', text: '航班号 Flight', correct: false },
      { id: 'qz-q1-opt-b', text: '登机口 Gate', correct: true },
      { id: 'qz-q1-opt-c', text: '座位号 Seat', correct: false },
      { id: 'qz-q1-opt-d', text: '登机时间 Boarding time', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_q1',
    explanation: 'Gate 指登机口，B12 是登机口编号。登机前请再次核对登机口，留意临时变更广播。',
    correctText: '回答正确！Gate 就是登机口。',
    wrongText: '再想一想：Gate 和 Flight、Seat 分别指什么？',
    style: quizStyle,
    shadow: shadowLight,
  });

  const quiz2 = quiz({
    id: 'qz-q2', name: '第 2 题 · 时间核对', x: 980, y: 292, width: 820, height: 530,
    prefix: '第 2 题 · 时间核对',
    question: 'Boarding time 08:40 表示什么？',
    options: [
      { id: 'qz-q2-opt-a', text: '飞机 08:40 起飞', correct: false },
      { id: 'qz-q2-opt-b', text: '08:40 开始登机', correct: true },
      { id: 'qz-q2-opt-c', text: '08:40 到达伦敦', correct: false },
      { id: 'qz-q2-opt-d', text: '08:40 开始安检', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_q2',
    explanation: 'Boarding time 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，以免错过广播。',
    correctText: '正确！Boarding time 是开始登机的时间。',
    wrongText: '注意区分 boarding time、departure time 和 arrival time。',
    style: quizStyle,
    shadow: shadowLight,
  });

  const footnote = t({
    id: 'qz-note', name: '题目说明', x: 122, y: 836, width: 1100, height: 34, text: '题目为教学示例，考查登机牌信息与登机时间理解。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const prevBtn = navBtn({ id: 'qz-prev', label: '上一页：角色扮演', x: 120, y: 920, width: 260, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-roleplay')]);
  const resetBtn = navBtn({ id: 'qz-reset', label: '重新作答', x: 400, y: 920, width: 210, icon: 'refresh', tone: 'light', fontSize: 22 });
  interact(resetBtn, 'click', [act.resetPage()]);
  const nextBtn = navBtn({ id: 'qz-next', label: '进入课堂小结', x: 1470, y: 920, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-summary')]);
  const hint = t({
    id: 'qz-hint', name: '操作提示', x: 640, y: 936, width: 800, height: 38, text: '不确定时可以回看第 4 页的登机牌信息表，再回来作答。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, countdown, timerHint, quiz1, quiz2, footnote, prevBtn, resetBtn, nextBtn, hint);

  // 入场节奏：标题 → 计时器 → 两张题卡 → 说明与底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(countdown, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'withPrev', delay: 110, duration: 340 });
  animate(quiz1, 'riseIn', { duration: 520 });
  animate(quiz2, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(footnote, 'fadeIn', { startMode: 'withPrev', delay: 280, duration: 340 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 340 });

  notes(p, '【约 4 分钟】请学生先独立作答，可点击右上角计时器开始 60 秒倒计时。第 1 题考查登机牌字段：Gate B12 中的 Gate 是登机口，正确答案是 B；第 2 题考查时间表达：Boarding time 08:40 是开始登机的时间，不是起飞时间，正确答案也是 B。每题点击选项后会出现即时反馈与解析，必要时可回看第 4 页的信息表。两道题都完成后请学生用一句话总结登机牌上最重要的三项信息：航班号、登机口和登机时间。');
  return p;
}

// ---------------------------------------------------------------- 08 课堂小结

interface SummaryCardSpec {
  kicker: string;
  phrase: string;
  body: string;
  pattern: string;
  icon: string;
  accent: string;
  tint: string;
}

const SUMMARY_CARDS: SummaryCardSpec[] = [
  {
    kicker: '礼貌请求 · REQUEST',
    phrase: 'Could you...?',
    body: '礼貌地请别人帮忙或重复信息。\n例：Could you spell that, please?\n回答：Sure. / Of course.',
    pattern: '句型：Could you + 动词原形...?',
    icon: 'message', accent: C.coralInk, tint: C.coralSoft,
  },
  {
    kicker: '递出物品 · GIVING',
    phrase: 'Here you are.',
    body: '把护照、登机牌或行李递给对方时说。\n例：Here is your boarding pass.\n同义：Here you go.',
    pattern: '句型：Here you are. / Here is ...',
    icon: 'check', accent: C.mintDeep, tint: C.mintSoft,
  },
  {
    kicker: '礼貌询问 · CHECKING',
    phrase: 'May I see...?',
    body: '工作人员请你出示证件时的常用句。\n例：May I see your passport, please?\n回答：Here you are.',
    pattern: '句型：May I see + 名词...?',
    icon: 'eye', accent: C.goldDeep, tint: C.goldSoft,
  },
];

function buildSummaryPage(): Page {
  const p = page(
    'air-summary', '课堂小结',
    { type: 'gradient', color: '#091A27', color2: '#163B52', angle: 140 },
    { type: 'cube', duration: 620, easing: 'easeInOutCubic' },
  );

  // 庆祝彩带位于最底层，进入页面自动播放一次
  const confetti = effect({
    id: 'sum-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.cream, '#FF9B82'],
    count: 60, speed: 1, size: 1, loop: false, autoPlay: true,
  });

  const ringBig = shape('ellipse', {
    id: 'sum-ring-big', name: '背景装饰大圆环', x: 1470, y: 30, width: 400, height: 400,
    fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.18 },
  });
  const ringSmall = shape('ellipse', {
    id: 'sum-ring-small', name: '背景装饰小圆环', x: 1040, y: 960, width: 180, height: 180,
    fill: { type: 'none' }, stroke: { color: C.mint, width: 2, opacity: 0.16 },
  });

  const kicker = pageKicker('sum-kicker', '课堂小结 · WRAP-UP', C.mint, 900);
  const num = pageNum('sum-num', '08 / 08', C.onDarkMuted);
  const title = pageTitle('sum-title', '带这三句话，从容出发', C.onDark, 1340);
  const sub = pageSub('sum-sub', '三张句型速记卡，把机场最常用的礼貌表达装进口袋。', C.onDarkSoft, 1300);

  const cards: GroupNode[] = SUMMARY_CARDS.map((spec, index) => group([
    shape('roundRect', {
      x: 0, y: 0, width: 540, height: 380, radius: 26,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#E0D1B9', width: 1.5 }, shadow: shadowDark,
    }),
    icon({
      id: `sum-card-${index + 1}-icon`, name: `句型图标 ${index + 1}`, x: 32, y: 28, width: 64, height: 64,
      icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 20,
    }),
    t({
      id: `sum-card-${index + 1}-kicker`, name: `卡片眉标 ${index + 1}`, x: 112, y: 38, width: 390, height: 34, text: spec.kicker,
      style: { fontSize: 20, fontWeight: 700, color: spec.accent, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: `sum-card-${index + 1}-phrase`, name: `核心句型 ${index + 1}`, x: 30, y: 106, width: 480, height: 68, text: spec.phrase,
      style: { fontFamily: LATIN_SERIF, fontSize: 44, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    shape('rect', { id: `sum-card-${index + 1}-line`, name: '卡片强调线', x: 32, y: 184, width: 60, height: 5, radius: 2.5, fill: { type: 'solid', color: spec.accent } }),
    t({
      id: `sum-card-${index + 1}-body`, name: `句型说明 ${index + 1}`, x: 32, y: 200, width: 476, height: 124, text: spec.body,
      style: { fontSize: 21, fontWeight: 400, color: '#3F5163', lineHeight: 1.65, wrap: true },
    }),
    t({
      id: `sum-card-${index + 1}-pattern`, name: `句型公式 ${index + 1}`, x: 32, y: 334, width: 476, height: 36, text: spec.pattern,
      style: { fontSize: 19, fontWeight: 700, color: spec.accent, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], {
    id: `sum-card-${index + 1}`, name: `句型速记卡 ${index + 1}`, x: 120 + index * 570, y: 260, width: 540, height: 380,
  }));

  // 课堂活动流程与分组建议
  const flowChips = [
    '① 翻卡认词 · 6 个词汇',
    '② 三幕对话 · 跟读句型',
    '③ 角色扮演 · 4 项任务',
    '④ 随堂检测 · 2 题 + 配对',
  ].map((text, index) => t({
    id: `sum-flow-chip-${index + 1}`, name: `活动流程 ${index + 1}`, x: 32 + index * 318, y: 74, width: 300, height: 54, text,
    style: { fontSize: 20, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: '#1E4658' }, padding: 6, radius: 27,
  }));

  const flowPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1680, height: 180, radius: 26, fill: { type: 'solid', color: '#143747' }, stroke: { color: '#2B5568', width: 1.5 } }),
      t({
        id: 'sum-flow-title', name: '活动流程标题', x: 32, y: 20, width: 500, height: 32, text: '课堂活动流程 · CLASS FLOW',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      ...flowChips,
      shape('rect', { id: 'sum-flow-divider', name: '流程与分组分隔线', x: 1316, y: 24, width: 2, height: 132, fill: { type: 'solid', color: '#2B5568' } }),
      t({
        id: 'sum-group-title', name: '分组建议标题', x: 1344, y: 20, width: 310, height: 32, text: '分组建议 · GROUP WORK',
        style: { fontSize: 20, fontWeight: 700, color: C.coral, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'sum-group-body', name: '分组建议正文', x: 1344, y: 56, width: 306, height: 112,
        text: '2 人一组：A 扮演旅客，B 扮演工作人员；完成 4 项任务后互换角色，再练一轮。',
        style: { fontSize: 20, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'sum-flow', name: '课堂活动流程与分组建议', x: 120, y: 668, width: 1680, height: 180 },
  );

  const replayBtn = navBtn({ id: 'sum-replay', label: '再次练习', x: 120, y: 900, width: 260, icon: 'refresh', tone: 'coral', fontSize: 26, height: 70 });
  interact(replayBtn, 'click', [act.goto('air-roleplay')]);
  const coverBtn = navBtn({ id: 'sum-cover', label: '回到封面', x: 404, y: 900, width: 260, icon: 'home', tone: 'darkGhost', fontSize: 26, height: 70 });
  interact(coverBtn, 'click', [act.goto('air-cover')]);
  const hint = t({
    id: 'sum-hint', name: '操作提示', x: 696, y: 918, width: 860, height: 36, text: '点击「再次练习」回到角色扮演，或「回到封面」重新开始整节课。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, confetti, ringBig, ringSmall, kicker, num, title, sub, ...cards, flowPanel, replayBtn, coverBtn, hint);

  // 入场节奏：标题 → 三张句型卡依次入场 → 活动流程 → 底部按钮
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  cards.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { duration: 540 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 540 });
    animate(card, 'hoverLift');
  });
  animate(flowPanel, 'riseIn', { startMode: 'withPrev', delay: 220, duration: 540 });
  animate(replayBtn, 'riseIn', { startMode: 'withPrev', delay: 340, duration: 460 });
  animate(coverBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 340 });

  notes(p, '【约 2 分钟】用三张句型速记卡收束全课：Could you...? 用于礼貌请求，Here you are. 用于递出物品，May I see...? 是工作人员请求出示证件时的常用句。课堂活动流程建议按「翻卡认词 → 三幕对话跟读 → 角色扮演 4 项任务 → 随堂检测」推进；分组建议为 2 人一组，A 扮演旅客、B 扮演工作人员，完成 4 项任务后互换角色再练一轮。最后可请学生合上书，用这三句话编一段 4 句的机场对话并上台展示。点击「再次练习」回到第 6 页角色扮演，点击「回到封面」重新开始整节课。');
  return p;
}

/** 创建「At the Airport：机场出行英语情景课」内置模板项目（8 页，1920×1080） */
export function createEnglishAirportTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildVocabPage(),
    buildDialoguePage(),
    buildInfoPage(),
    buildTimelinePage(),
    buildRoleplayPage(),
    buildQuizPage(),
    buildSummaryPage(),
  ];

  return makeProject({
    name: 'At the Airport：机场出行英语情景课',
    description: '机场出行英语情景互动课件：登机牌视觉贯穿 8 页，覆盖词汇翻卡与配对、三幕值机对话热点、登机牌信息表、行程时间线与口语打卡、角色扮演挑战、随堂检测与课堂小结，适合中学英语情景课投影互动。',
    templateId: 'english-airport',
    pages,
    variables: vars(
      ['speak_done', '20'],
      ['tasks_done', '0'],
      ['quiz_match', ''],
      ['quiz_q1', ''],
      ['quiz_q2', ''],
    ),
  });
}
