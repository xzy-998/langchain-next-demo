/**
 * 内置模板：丝绸之路：一条路，连接东西方
 * 历史课堂互动课件（9 页）。视觉语言：敦煌沙色与卷轴风——
 * 沙金 #E8D5B5 铺底、赭石 #8C4A2F 作印、青绿 #2A7F86 点睛，
 * 封面与小结用落日渐变与层叠沙丘，内容页用卷轴卡片、印章标签与古风衬线标题。
 * 页面结构：封面 → 缘起（翻转卡 + 热点）→ 核心路线图（地图热点 + 标签页）→
 * 历史时间轴（步骤条 + 可展开事件卡）→ 交流清单（表格 + 翻转卡）→
 * 人物群像（人物翻转卡 + 连线配对）→ 丝路意义（数字滚动 + 雷达图 + 打字机）→
 * 随堂检测（选择题 + 60 秒计时器 + 拖拽排序 + 动态文本与条件分支）→ 课堂小结（彩带 + 回顾）。
 */

import { SERIF_FONT } from '@/shared/palette';
import type { Action, ButtonNode, Page, Project, TextAlign, TextNode, VerticalAlign } from '@/shared/types';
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
  matching,
  notes,
  page,
  quiz,
  shape,
  sortable,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式

/** 敦煌沙色 / 卷轴风配色 */
const C = {
  sand: '#E8D5B5',
  sandLight: '#F7EFDE',
  sandPale: '#FBF4E6',
  sandDeep: '#D8C09A',
  cream: '#FBF4E4',
  creamAlt: '#F3E7D0',
  ochre: '#8C4A2F',
  ochreDark: '#6B3320',
  ochreDeep: '#3E1E13',
  ochreSoft: '#A45B3B',
  teal: '#2A7F86',
  tealDark: '#1E6268',
  tealLight: '#5BA8A8',
  tealPale: '#DCEFEC',
  sunset: '#C9662F',
  sunsetLight: '#F0A35A',
  gold: '#D9A94E',
  goldBright: '#F2C879',
  goldDeep: '#9A6A24',
  ink: '#33241A',
  body: '#4E3D2E',
  muted: '#6F5C48',
  rule: '#D9C4A0',
  track: '#E3D2B4',
  onDark: '#FBF1DC',
  onDarkSoft: '#EAD8BC',
  onDarkMuted: '#C6AA84',
} as const;

/** 内容页卡片投影 */
const cardShadow = { enabled: true, color: '#5B2E1A', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.12 };
/** 深色页卡片 / 按钮投影 */
const darkShadow = { enabled: true, color: '#1C0D07', blur: 32, offsetX: 0, offsetY: 14, opacity: 0.4 };

type Pt = [number, number];

interface TxtSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  size?: number;
  weight?: number;
  color?: string;
  serif?: boolean;
  align?: TextAlign;
  valign?: VerticalAlign;
  lh?: number;
  ls?: number;
  wrap?: boolean;
  pad?: number;
}

/** 文本节点快捷工厂：统一字号、行高、对齐与换行设置 */
function txt(id: string, name: string, spec: TxtSpec): TextNode {
  return t({
    id,
    name,
    x: spec.x,
    y: spec.y,
    width: spec.w,
    height: spec.h,
    text: spec.text,
    padding: spec.pad ?? 4,
    style: {
      ...(spec.serif ? { fontFamily: SERIF_FONT } : {}),
      fontSize: spec.size ?? 22,
      fontWeight: spec.weight ?? 400,
      color: spec.color ?? C.ink,
      align: spec.align ?? 'left',
      valign: spec.valign ?? 'top',
      lineHeight: spec.lh ?? 1.5,
      letterSpacing: spec.ls ?? 0,
      wrap: spec.wrap ?? true,
    },
  });
}

interface PanelSpec {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  fill?: string;
  fill2?: string;
  angle?: number;
  stroke?: string;
  strokeWidth?: number;
  shadow?: boolean;
  opacity?: number;
}

/** 圆角卡片底板：支持纯色 / 线性渐变与统一投影 */
function panel(spec: PanelSpec) {
  const linear = spec.fill2 !== undefined;
  return shape('roundRect', {
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    width: spec.w,
    height: spec.h,
    radius: spec.radius ?? 24,
    opacity: spec.opacity ?? 1,
    fill: linear
      ? { type: 'linear', color: spec.fill ?? C.cream, color2: spec.fill2 ?? C.creamAlt, angle: spec.angle ?? 150, opacity: 1 }
      : { type: 'solid', color: spec.fill ?? C.cream, opacity: 1 },
    stroke: { color: spec.stroke ?? C.rule, width: spec.strokeWidth ?? 2, opacity: 1 },
    ...(spec.shadow === false ? {} : { shadow: cardShadow }),
  });
}

/** 顶部栏目眉标 */
function kicker(id: string, text: string, color: string = C.ochre): TextNode {
  return txt(id, '栏目眉标', {
    x: 120, y: 66, w: 1280, h: 40, text, size: 21, weight: 700, color,
    ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
}

/** 右上角页码 */
function pageNum(id: string, current: number, dark = false): TextNode {
  const label = `0${current} / 09`;
  return txt(id, `页码 ${label}`, {
    x: 1600, y: 66, w: 200, h: 40, text: label, size: 21, weight: 600,
    color: dark ? C.onDarkMuted : C.muted, align: 'right', valign: 'middle',
    ls: 2, lh: 1.3, wrap: false,
  });
}

/** 内容页主标题（54px 衬线） */
function pageTitle(id: string, text: string, width = 1440): TextNode {
  return txt(id, '页面标题', {
    x: 120, y: 112, w: width, h: 82, text, serif: true, size: 54, weight: 800,
    color: C.ink, lh: 1.24, wrap: true,
  });
}

/** 主标题下的引导语 */
function lead(id: string, text: string, color: string = C.body): TextNode {
  return txt(id, '引导语', {
    x: 122, y: 196, w: 1580, h: 42, text, size: 21, color, lh: 1.45, wrap: false,
  });
}

/** 底部操作提示（与导航按钮同一基线） */
function footerHint(id: string, text: string, x = 360): TextNode {
  return txt(id, '操作提示', {
    x, y: 930, w: 930, h: 34, text, size: 20, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });
}

/** 底部「上一页」按钮 */
function prevNav(id: string, actions: Action[], x = 120): ButtonNode {
  const node = btn({
    id,
    name: '上一页按钮',
    x,
    y: 912,
    width: 200,
    height: 70,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 24, fontWeight: 600, radius: 35, borderColor: '#C9AE84', borderWidth: 2, paddingX: 26,
    },
  });
  interact(node, 'click', actions);
  return node;
}

/** 底部「下一环节」主按钮 */
function nextNav(id: string, label: string, actions: Action[], x = 1530, width = 270): ButtonNode {
  const node = btn({
    id,
    name: `${label}按钮`,
    x,
    y: 912,
    width,
    height: 70,
    label,
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 25, fontWeight: 700, radius: 35, borderColor: C.ochre, borderWidth: 0, paddingX: 30,
    },
  });
  interact(node, 'click', actions);
  return node;
}

interface HotspotSpec {
  id: string;
  name: string;
  cx: number;
  cy: number;
  label: string;
  tip: string;
  color: string;
  labelPosition?: 'right' | 'left' | 'top' | 'bottom';
  tipWidth?: number;
  size?: number;
}

/** 城市 / 背景热点：点击弹出说明气泡（热点自身带脉冲光环） */
function infoHotspot(spec: HotspotSpec) {
  const size = spec.size ?? 56;
  return hotspot({
    id: spec.id,
    name: spec.name,
    x: spec.cx - size / 2,
    y: spec.cy - size / 2,
    width: size,
    height: size,
    label: spec.label,
    tip: spec.tip,
    color: spec.color,
    labelColor: C.ink,
    labelPosition: spec.labelPosition ?? 'right',
    pulse: true,
    tipWidth: spec.tipWidth ?? 340,
  });
}

/** 两点之间的箭头线段（以中点为旋转中心，配合 drawLine 绘制） */
function routeArrow(id: string, name: string, a: Pt, b: Pt, color: string, strokeWidth = 5) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const midX = (a[0] + b[0]) / 2;
  const midY = (a[1] + b[1]) / 2;
  return shape('arrow', {
    id,
    name,
    x: midX - length / 2,
    y: midY - 11,
    width: length,
    height: 22,
    rotation: angle,
    fill: { type: 'none', color, color2: color, angle: 0, opacity: 1 },
    stroke: { color, width: strokeWidth, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });
}

/** 路线节点圆点 */
function waypointDot(id: string, name: string, p: Pt, diameter: number, color: string) {
  return shape('ellipse', {
    id,
    name,
    x: p[0] - diameter / 2,
    y: p[1] - diameter / 2,
    width: diameter,
    height: diameter,
    fill: { type: 'solid', color },
    stroke: { color: '#FFF7E8', width: 2.5, opacity: 0.95 },
  });
}

/** 小图标徽章（圆角底色 + 线性图标） */
function badge(id: string, name: string, x: number, y: number, size: number, iconName: string, color: string, tint: string, radius = 16) {
  return icon({
    id,
    name,
    x,
    y,
    width: size,
    height: size,
    icon: iconName,
    color,
    strokeWidth: 2.1,
    background: { type: 'solid', color: tint },
    radius,
  });
}

// ================================================================ 01 封面
function buildCoverPage(): Page {
  const p = page(
    'silk-cover',
    '封面',
    { type: 'gradient', color: '#2B150E', color2: '#7E3D24', angle: 155 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  // 落日：光晕、日轮、外圈细环
  const halo = shape('ellipse', {
    id: 'cv-sun-halo', name: '落日余晖', x: 1170, y: 66, width: 640, height: 640,
    fill: { type: 'solid', color: C.sunsetLight, opacity: 0.16 },
  });
  const sun = shape('ellipse', {
    id: 'cv-sun', name: '落日圆', x: 1320, y: 170, width: 340, height: 340,
    fill: { type: 'linear', color: '#F8D48C', color2: '#DF7638', angle: 140, opacity: 1 },
    stroke: { color: '#FCE3AE', width: 3, opacity: 0.7 },
    shadow: { enabled: true, color: '#F0A35A', blur: 90, offsetX: 0, offsetY: 0, opacity: 0.42 },
  });
  const sunRing = shape('ellipse', {
    id: 'cv-sun-ring', name: '日轮外环', x: 1284, y: 134, width: 412, height: 412,
    fill: { type: 'none' },
    stroke: { color: C.goldBright, width: 2, opacity: 0.4 },
  });

  // 层叠沙丘（后景到前景）
  const duneFar = shape('ellipse', {
    id: 'cv-dune-far', name: '远处沙丘', x: 800, y: 700, width: 1520, height: 520,
    fill: { type: 'linear', color: '#C47A48', color2: '#A85B36', angle: 165, opacity: 0.96 },
  });
  const duneMid = shape('ellipse', {
    id: 'cv-dune-mid', name: '中层沙丘', x: 400, y: 766, width: 1740, height: 560,
    fill: { type: 'solid', color: '#8C4A2F' },
  });
  const duneLeft = shape('ellipse', {
    id: 'cv-dune-left', name: '近处沙丘 · 左', x: -380, y: 828, width: 1500, height: 540,
    fill: { type: 'solid', color: '#4A2216' },
  });
  const duneRight = shape('ellipse', {
    id: 'cv-dune-right', name: '近处沙丘 · 右', x: 1240, y: 846, width: 1140, height: 460,
    fill: { type: 'solid', color: '#63301F' },
  });

  // 横贯画面的路线：分段箭头 + 节点圆点 + 两端地名
  const pts: Pt[] = [[170, 916], [600, 884], [1040, 910], [1420, 870], [1786, 890]];
  const segs = [
    routeArrow('cv-route-1', '路线段 · 长安至河西', pts[0], pts[1], C.goldBright, 5),
    routeArrow('cv-route-2', '路线段 · 河西至西域', pts[1], pts[2], C.goldBright, 5),
    routeArrow('cv-route-3', '路线段 · 西域至中亚', pts[2], pts[3], C.goldBright, 5),
    routeArrow('cv-route-4', '路线段 · 中亚至罗马', pts[3], pts[4], C.goldBright, 5),
  ];
  const dots = [
    waypointDot('cv-dot-1', '路线节点 · 长安', pts[0], 22, C.goldBright),
    waypointDot('cv-dot-2', '路线节点 · 河西', pts[1], 16, C.goldBright),
    waypointDot('cv-dot-3', '路线节点 · 西域', pts[2], 16, C.goldBright),
    waypointDot('cv-dot-4', '路线节点 · 中亚', pts[3], 16, C.goldBright),
    waypointDot('cv-dot-5', '路线节点 · 罗马', pts[4], 22, C.goldBright),
  ];
  const labelChangan = txt('cv-route-label-a', '路线标签 · 长安', {
    x: 148, y: 858, w: 96, h: 40, text: '长安', size: 22, weight: 700, color: '#FCE9C4',
    ls: 3, valign: 'middle', lh: 1.3, wrap: false,
  });
  const labelRome = txt('cv-route-label-b', '路线标签 · 罗马', {
    x: 1640, y: 836, w: 140, h: 40, text: '罗马', size: 22, weight: 700, color: '#FCE9C4',
    align: 'right', ls: 3, valign: 'middle', lh: 1.3, wrap: false,
  });

  // 标题区
  const k = txt('cv-kicker', '栏目眉标', {
    x: 140, y: 132, w: 700, h: 46, text: '历史课堂 · 互动课件', size: 26, weight: 700,
    color: C.goldBright, ls: 5, valign: 'middle', lh: 1.3, wrap: false,
  });
  const rule = shape('rect', {
    id: 'cv-rule', name: '标题引导线', x: 140, y: 190, width: 64, height: 6, radius: 3,
    fill: { type: 'solid', color: C.goldBright },
  });
  const title = txt('cv-title', '主标题 · 丝绸之路', {
    x: 128, y: 210, w: 860, h: 186, text: '丝绸之路', serif: true, size: 130, weight: 900,
    color: C.onDark, ls: 12, lh: 1.16, wrap: false,
  });
  const sub = txt('cv-sub', '副标题', {
    x: 136, y: 402, w: 800, h: 86, text: '一条路，连接东西方', serif: true, size: 54, weight: 700,
    color: C.goldBright, ls: 3, lh: 1.25, wrap: false,
  });
  const desc = txt('cv-desc', '课程简介', {
    x: 138, y: 508, w: 700, h: 156,
    text: '从长安出发，越过河西走廊与西域，走向中亚、西亚与地中海。两千多年间，商旅、使者与僧侣在这条路上往返，让物产、技术与文明彼此相遇。',
    size: 24, color: C.onDarkSoft, lh: 1.8, wrap: true,
  });

  // 印章：赭红底、金边、竖排「丝路」
  const seal = group(
    [
      shape('roundRect', {
        id: 'cv-seal-bg', name: '印章底板', x: 0, y: 0, width: 124, height: 124, radius: 16,
        fill: { type: 'solid', color: '#B5402B' },
        stroke: { color: C.goldBright, width: 3, opacity: 0.9 },
        shadow: { enabled: true, color: '#1C0D07', blur: 18, offsetX: 0, offsetY: 8, opacity: 0.35 },
      }),
      shape('roundRect', {
        id: 'cv-seal-inner', name: '印章内框', x: 9, y: 9, width: 106, height: 106, radius: 10,
        fill: { type: 'none' },
        stroke: { color: '#FBE9C8', width: 1.5, opacity: 0.55 },
      }),
      txt('cv-seal-text', '印章文字', {
        x: 14, y: 14, w: 96, h: 96, text: '丝\n路', serif: true, size: 42, weight: 800,
        color: '#FBE9C8', align: 'center', valign: 'middle', lh: 1.05, wrap: false,
      }),
    ],
    { id: 'cv-seal', name: '印章 · 丝路', x: 880, y: 512, width: 124, height: 124 },
  );

  // 启程按钮与提示
  const start = btn({
    id: 'cv-start', name: '启程按钮', x: 140, y: 720, width: 280, height: 78,
    label: '启程', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: {
      background: C.goldBright, hoverBackground: '#FFD995', textColor: '#3A1C12',
      fontSize: 30, fontWeight: 700, radius: 39, borderColor: C.goldBright, borderWidth: 0, paddingX: 32,
    },
  });
  interact(start, 'click', [act.next()]);
  const hint = txt('cv-hint', '操作提示', {
    x: 450, y: 740, w: 420, h: 38, text: '点击「启程」· 共 9 页', size: 20, color: C.onDarkMuted,
    valign: 'middle', lh: 1.4, wrap: false,
  });
  const num = pageNum('cv-num', 1, true);

  add(
    p, halo, sun, sunRing, duneFar, duneMid, duneLeft, duneRight,
    ...segs, ...dots, labelChangan, labelRome,
    k, rule, title, sub, desc, seal, start, hint, num,
  );

  // 入场：落日先亮起，路线分段绘制，其余元素按显式延时依次出现
  animate(sun, 'riseIn', { startMode: 'delay', delay: 0, duration: 900 });
  animate(sunRing, 'fadeIn', { startMode: 'delay', delay: 240, duration: 800 });
  animate(k, 'riseIn', { startMode: 'delay', delay: 160, duration: 620 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 260, duration: 600 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 300, duration: 780 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 480, duration: 620 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 620, duration: 640 });
  animate(seal, 'zoomIn', { startMode: 'delay', delay: 700, duration: 560 });
  segs.forEach((seg, i) => animate(seg, 'drawLine', { startMode: 'delay', delay: 640 + i * 260, duration: 620 }));
  dots.forEach((dot, i) => animate(dot, 'zoomIn', { startMode: 'delay', delay: 1180 + i * 250, duration: 360 }));
  animate(labelChangan, 'fadeIn', { startMode: 'delay', delay: 1240, duration: 480 });
  animate(labelRome, 'fadeIn', { startMode: 'delay', delay: 2220, duration: 480 });
  animate(start, 'zoomIn', { startMode: 'delay', delay: 760, duration: 560 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 520 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 820, duration: 520 });

  notes(
    p,
    '【开场约 1 分钟】同学们好！先看画面：落日下的沙丘上，一条金色路线从长安一路向西延伸到罗马。丝绸之路并不是一条固定的“公路”，而是连接东西方的多条陆上与海上通道的总称，也是物产、技术与文明交流的网络。本课共 9 页，大约 20 分钟。请一位同学说说：看到“丝绸之路”四个字，你最先想到什么？随后点击「启程」进入下一页。',
  );
  return p;
}

// ================================================================ 02 缘起
function buildOriginPage(): Page {
  const p = page(
    'silk-origin',
    '缘起：凿空西域',
    { type: 'gradient', color: '#F8F0DF', color2: '#EAD8B8', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  // 背景装饰：远日与沙丘剪影
  const decoSun = shape('ellipse', {
    id: 'or-deco-sun', name: '装饰落日', x: 1660, y: 20, width: 300, height: 300,
    fill: { type: 'solid', color: '#E8D2AC', opacity: 0.55 },
  });
  const decoDune = shape('ellipse', {
    id: 'or-deco-dune', name: '装饰沙丘', x: -220, y: 952, width: 760, height: 260,
    fill: { type: 'solid', color: '#E3CEAA', opacity: 0.6 },
  });

  const k = kicker('or-kicker', '缘起 · WHY THE ROAD');
  const num = pageNum('or-num', 2);
  const title = pageTitle('or-title', '为什么要开辟一条通往西域的路？');
  const leadText = lead('or-lead', '汉武帝时期，匈奴控制西域，汉朝急需了解外部世界、寻找盟友、打通通道。');

  // 左侧：张骞「凿空之旅」翻转卡
  const zhangqianFlip = flip({
    id: 'or-flip-zhangqian',
    name: '翻转卡片 · 张骞凿空之旅',
    x: 120,
    y: 256,
    width: 540,
    height: 410,
    radius: 28,
    titleSize: 36,
    bodySize: 23,
    hint: '点击翻面',
    front: {
      title: '张骞 · 凿空之旅',
      body: '公元前 138 年，张骞奉命出使西域。\n他带着联络大月氏、共击匈奴的使命，\n却在十三年后带回了一个更广阔的世界。\n点击翻面，看这趟旅程的收获。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '张骞 · 两次出使',
      body: '第一次（前 138 年）：被匈奴扣留十余年，\n后辗转抵达大宛、大月氏等地。\n第二次（前 119 年）：出使乌孙等诸国。\n此后汉与西域往来日频，丝路逐渐形成。\n司马迁称其“凿空”西域。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 左侧下方：名字由来的知识卡
  const knowledge = group(
    [
      panel({ id: 'or-knowledge-bg', name: '知识卡底板', x: 0, y: 0, w: 540, h: 156, radius: 24 }),
      badge('or-knowledge-icon', '知识卡图标', 24, 20, 42, 'book', C.tealDark, C.tealPale, 13),
      txt('or-knowledge-title', '知识卡标题', {
        x: 80, y: 18, w: 430, h: 44, text: '小知识 · 名字的由来', size: 28, weight: 700,
        color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('or-knowledge-body', '知识卡正文', {
        x: 24, y: 74, w: 492, h: 72,
        text: '1877 年，德国地理学家李希霍芬在《中国》中\n首次提出“丝绸之路”这一名称。',
        size: 20, color: C.body, lh: 1.6, wrap: true,
      }),
    ],
    { id: 'or-knowledge', name: '知识卡 · 丝绸之路名字由来', x: 120, y: 690, width: 540, height: 156 },
  );

  // 右上：三条出使原因卡
  const causes = [
    {
      key: 'military', num: '01', iconName: 'shield', accent: C.ochre, tint: '#F4E3D2', title: '抗击匈奴',
      body: '匈奴控制河西走廊，\n汉朝边境长期受到威胁。',
    },
    {
      key: 'alliance', num: '02', iconName: 'users', accent: C.teal, tint: C.tealPale, title: '联络诸国',
      body: '联合月氏、乌孙等力量，\n夹击匈奴、拓展外交。',
    },
    {
      key: 'explore', num: '03', iconName: 'globe', accent: C.sunset, tint: '#FBE7D2', title: '了解西域',
      body: '寻找通往西域的道路，\n打通东西方交往的门户。',
    },
  ] as const;

  const causeCards = causes.map((item, i) => {
    const id = `or-cause-${i + 1}`;
    return group(
      [
        panel({ id: `${id}-bg`, name: '原因卡底板', x: 0, y: 0, w: 344, h: 226, radius: 24 }),
        badge(`${id}-icon`, `原因图标 · ${item.title}`, 24, 24, 54, item.iconName, item.accent, item.tint, 16),
        txt(`${id}-num`, '原因序号', {
          x: 264, y: 28, w: 56, h: 40, text: item.num, serif: true, size: 22, weight: 700,
          color: '#C1A77F', align: 'right', lh: 1.3, wrap: false,
        }),
        txt(`${id}-title`, '原因标题', {
          x: 92, y: 26, w: 162, h: 46, text: item.title, size: 28, weight: 700,
          color: C.ink, lh: 1.35, wrap: false,
        }),
        shape('rect', {
          id: `${id}-rule`, name: '强调短线', x: 24, y: 94, width: 40, height: 5, radius: 2.5,
          fill: { type: 'solid', color: item.accent },
        }),
        txt(`${id}-body`, '原因说明', {
          x: 24, y: 112, w: 296, h: 86, text: item.body, size: 20, color: C.body, lh: 1.6, wrap: true,
        }),
      ],
      { id, name: `出使原因 ${item.num} · ${item.title}`, x: 700 + i * 368, y: 256, width: 344, height: 226 },
    );
  });

  // 右中：时代背景热点带
  const hsEmperor = infoHotspot({
    id: 'or-hs-emperor', name: '热点 · 汉武帝', cx: 36 + 50, cy: 92 + 28, size: 56,
    label: '汉武帝', color: C.ochre, labelPosition: 'right', tipWidth: 350,
    tip: '公元前 141 年即位，在位期间北击匈奴、经营边疆、派张骞出使西域，奠定了汉朝与西域往来的基础。',
  });
  const hsXiongnu = infoHotspot({
    id: 'or-hs-xiongnu', name: '热点 · 匈奴', cx: 368 + 50, cy: 92 + 28, size: 56,
    label: '匈奴', color: C.sunset, labelPosition: 'right', tipWidth: 350,
    tip: '秦汉之际控制西域与河西走廊，阻断汉朝与西域的联系，是汉朝经营西域必须面对的力量。',
  });
  const hsWest = infoHotspot({
    id: 'or-hs-west', name: '热点 · 西域', cx: 700 + 50, cy: 92 + 28, size: 56,
    label: '西域', color: C.teal, labelPosition: 'right', tipWidth: 350,
    tip: '玉门关、阳关以西的广大地区，分布着大宛、乌孙、大月氏、楼兰等众多城邦与绿洲国家。',
  });
  const contextCaptions = [
    { x: 58, accent: C.ochre, text: '北击匈奴、经营边疆，\n派张骞出使西域。' },
    { x: 390, accent: C.sunset, text: '控制西域与河西走廊，\n阻断汉通西域之路。' },
    { x: 722, accent: C.teal, text: '泛指玉门关、阳关以西，\n城邦与绿洲星罗棋布。' },
  ];
  const contextBand = group(
    [
      panel({ id: 'or-context-bg', name: '背景带底板', x: 0, y: 0, w: 1080, h: 256, radius: 26 }),
      txt('or-context-title', '背景带标题', {
        x: 28, y: 18, w: 1000, h: 48, text: '时代背景 · 点击热点，了解汉武帝的“西域考题”',
        size: 28, weight: 700, color: C.ochreDark, lh: 1.35, wrap: false,
      }),
      shape('rect', { id: 'or-context-div-1', name: '列分隔线', x: 356, y: 88, width: 2, height: 126, fill: { type: 'solid', color: C.rule, opacity: 0.9 } }),
      shape('rect', { id: 'or-context-div-2', name: '列分隔线', x: 688, y: 88, width: 2, height: 126, fill: { type: 'solid', color: C.rule, opacity: 0.9 } }),
      hsEmperor,
      hsXiongnu,
      hsWest,
      ...contextCaptions.map((item, i) =>
        txt(`or-context-cap-${i + 1}`, `背景说明 ${i + 1}`, {
          x: item.x, y: 164, w: 296, h: 72, text: item.text, size: 20, color: C.body, lh: 1.55, wrap: true,
        }),
      ),
    ],
    { id: 'or-context', name: '时代背景热点带', x: 700, y: 502, width: 1080, height: 256 },
  );

  // 右下：一句话结论
  const takeaway = group(
    [
      shape('roundRect', {
        id: 'or-takeaway-bg', name: '结论条底板', x: 0, y: 0, width: 1080, height: 72, radius: 20,
        fill: { type: 'linear', color: C.ochre, color2: C.ochreSoft, angle: 120, opacity: 1 },
        stroke: { color: C.ochreSoft, width: 0, opacity: 0 },
        shadow: { enabled: true, color: '#4A2416', blur: 22, offsetX: 0, offsetY: 8, opacity: 0.22 },
      }),
      icon({ id: 'or-takeaway-icon', name: '结论图标', x: 24, y: 17, width: 38, height: 38, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.2 }),
      txt('or-takeaway-text', '结论文字', {
        x: 78, y: 13, w: 980, h: 46,
        text: '一句话：张骞出使始于军事与外交，却意外打开了东西方交流的大门。',
        size: 22, weight: 600, color: C.onDark, valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'or-takeaway', name: '一句话结论条', x: 700, y: 774, width: 1080, height: 72 },
  );

  // 底部导航
  const prev = prevNav('or-prev', [act.prev()]);
  const next = nextNav('or-next', '走上丝路', [act.next()]);
  const hint = footerHint('or-hint', '先翻看张骞卡片，再点热点了解时代背景');

  add(
    p, decoSun, decoDune, k, num, title, leadText,
    zhangqianFlip, knowledge, ...causeCards, contextBand, takeaway, prev, next, hint,
  );

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(zhangqianFlip, 'zoomIn', { startMode: 'delay', delay: 180, duration: 620 });
  animate(zhangqianFlip, 'hoverLift', { trigger: 'hover' });
  causeCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 280 + i * 50, duration: 560 }));
  animate(knowledge, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(contextBand, 'riseIn', { startMode: 'delay', delay: 460, duration: 600 });
  animate(takeaway, 'riseIn', { startMode: 'delay', delay: 580, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });
  [hsEmperor, hsXiongnu, hsWest].forEach((hs) => animate(hs, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 }));

  notes(
    p,
    '【约 3 分钟】先翻看左侧「张骞 · 凿空之旅」卡片，了解他两次出使西域的经历与“凿空”的含义，并顺带说明“丝绸之路”一名由李希霍芬在 1877 年提出。再读右侧三条出使原因：抗击匈奴、联络诸国、了解西域，归纳出“军事安全 + 外交联盟 + 通道探索”的动机。依次点击三个热点，补充汉武帝、匈奴与西域的时代背景；最后用底部一句话点明：张骞出使始于军事与外交，却意外打开了东西方交流的大门。',
  );
  return p;
}

// ================================================================ 03 核心路线图
function buildRoutePage(): Page {
  const p = page(
    'silk-route',
    '核心路线图',
    { type: 'gradient', color: '#F7EFDD', color2: '#EAD8B7', angle: 160 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const k = kicker('rt-kicker', '核心路线 · THE ROUTE');
  const num = pageNum('rt-num', 3);
  const title = pageTitle('rt-title', '从长安到罗马：一条横贯欧亚的商路');
  const leadText = lead('rt-lead', '先在城市热点上看清主干道，再切换右侧标签，比较陆上、海上与草原三条丝路。');

  // 地图坐标（分组内相对坐标，示意布局）
  const city = {
    changan: [104, 400] as Pt,
    dunhuang: [302, 318] as Pt,
    samarkand: [520, 392] as Pt,
    baghdad: [722, 300] as Pt,
    rome: [918, 356] as Pt,
  };
  const segs = [
    routeArrow('rt-route-1', '路线段 · 长安至敦煌', city.changan, city.dunhuang, C.ochre, 5),
    routeArrow('rt-route-2', '路线段 · 敦煌至撒马尔罕', city.dunhuang, city.samarkand, C.ochre, 5),
    routeArrow('rt-route-3', '路线段 · 撒马尔罕至巴格达', city.samarkand, city.baghdad, C.ochre, 5),
    routeArrow('rt-route-4', '路线段 · 巴格达至罗马', city.baghdad, city.rome, C.ochre, 5),
  ];
  const hsChangan = infoHotspot({
    id: 'rt-hs-changan', name: '城市热点 · 长安', cx: city.changan[0], cy: city.changan[1], size: 50,
    label: '长安 · 起点', color: '#B5402B', labelPosition: 'bottom', tipWidth: 360,
    tip: '【汉 · 起点】西汉都城，丝绸之路的东方起点。丝绸、漆器与铁器从这里西行，西域的葡萄、苜蓿与良马由此东来。',
  });
  const hsDunhuang = infoHotspot({
    id: 'rt-hs-dunhuang', name: '城市热点 · 敦煌', cx: city.dunhuang[0], cy: city.dunhuang[1], size: 50,
    label: '敦煌 · 咽喉', color: '#D97A3A', labelPosition: 'top', tipWidth: 360,
    tip: '【汉唐 · 咽喉】河西走廊西端的门户，玉门关与阳关分扼南北两道。商队在此补给、休整，佛教艺术也沿此传入。',
  });
  const hsSamarkand = infoHotspot({
    id: 'rt-hs-samarkand', name: '城市热点 · 撒马尔罕', cx: city.samarkand[0], cy: city.samarkand[1], size: 50,
    label: '撒马尔罕 · 中转', color: C.teal, labelPosition: 'bottom', tipWidth: 360,
    tip: '【中亚 · 中转】粟特人的商贸中心，连接中国、波斯与印度的十字路口。纸张西传、胡商东来，都经过这里。',
  });
  const hsBaghdad = infoHotspot({
    id: 'rt-hs-baghdad', name: '城市热点 · 巴格达', cx: city.baghdad[0], cy: city.baghdad[1], size: 50,
    label: '巴格达 · 枢纽', color: '#B8841F', labelPosition: 'top', tipWidth: 360,
    tip: '【阿拔斯王朝 · 枢纽】两河流域的都会，东西方货物的集散地。中国的瓷器、纸张与印度的香料在此交汇。',
  });
  const hsRome = infoHotspot({
    id: 'rt-hs-rome', name: '城市热点 · 罗马', cx: city.rome[0], cy: city.rome[1], size: 50,
    label: '罗马 · 终点', color: '#7A3B2E', labelPosition: 'bottom', tipWidth: 360,
    tip: '【古罗马 · 终点】地中海世界的中心，中国的丝绸曾在这里被视作珍宝。香料、玻璃等西方物产也沿商路一路东传。',
  });
  const cityHotspots = [hsChangan, hsDunhuang, hsSamarkand, hsBaghdad, hsRome];

  const mapNote = txt('rt-map-note', '地图说明', {
    x: 32, y: 548, w: 996, h: 34,
    text: '注：路线为教学示意，城市位置与里程未按真实比例绘制；点击圆点查看城市说明。',
    size: 20, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  const mapGroup = group(
    [
      panel({ id: 'rt-map-bg', name: '地图底板', x: 0, y: 0, w: 1060, h: 600, radius: 28, fill: '#FCF4E4', fill2: '#F2E3C8', angle: 150, stroke: '#D9C29B' }),
      shape('ellipse', { id: 'rt-map-deco-1', name: '地图装饰沙丘', x: 28, y: 470, width: 280, height: 92, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      shape('ellipse', { id: 'rt-map-deco-2', name: '地图装饰沙丘', x: 700, y: 480, width: 310, height: 96, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      txt('rt-map-title', '地图标题', {
        x: 32, y: 20, w: 580, h: 48, text: '陆上丝绸之路示意（非比例地图）', serif: true, size: 28, weight: 700,
        color: C.ochreDark, lh: 1.35, wrap: false,
      }),
      txt('rt-map-hint', '地图操作提示', {
        x: 620, y: 22, w: 408, h: 38, text: '点击城市热点看朝代 · 地位 · 物产', size: 20, color: C.muted,
        align: 'right', valign: 'middle', lh: 1.4, wrap: false,
      }),
      ...segs,
      ...cityHotspots,
      mapNote,
    ],
    { id: 'rt-map', name: '丝路示意地图', x: 120, y: 252, width: 1060, height: 600 },
  );

  // 右侧三条路线标签页
  const routeTabs = tabs({
    id: 'rt-tabs',
    name: '三条丝绸之路标签页',
    x: 1210,
    y: 252,
    width: 590,
    height: 600,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'rt-tab-land',
        label: '陆上丝路',
        icon: 'globe',
        title: '陆上丝路：从长安到地中海',
        body: '• 主干道：长安 → 河西走廊 → 西域 → 中亚 → 西亚 → 地中海。\n• 走法：沿绿洲与水源前行，在敦煌分南北两道，绕过塔克拉玛干沙漠。\n• 贸易：丝绸、瓷器西运，香料、良马东来；使者与僧侣也走这条路。\n• 关键词：长安、敦煌、撒马尔罕、巴格达、罗马。',
      },
      {
        id: 'rt-tab-sea',
        label: '海上丝路',
        icon: 'send',
        title: '海上丝路：季风与港口连接东西',
        body: '• 主干道：东南沿海港口 → 南海 → 印度洋 → 波斯湾、红海与东非。\n• 发展：汉代开通，宋元时期走向鼎盛；广州、泉州是重要港口。\n• 贸易：瓷器、丝绸与茶叶外销，香料、珠宝与玻璃器皿输入。\n• 特点：借助季风与造船技术，运量大、航程远。',
      },
      {
        id: 'rt-tab-steppe',
        label: '草原丝路',
        icon: 'flag',
        title: '草原丝路：游牧世界上的通道',
        body: '• 主干道：华北与蒙古高原 → 欧亚草原 → 中亚 → 东欧。\n• 走法：沿草原带穿行，不必穿越沙漠绿洲，是游牧民族常用的通道。\n• 贸易：皮毛、马匹、金属器与丝绸往来频繁。\n• 特点：与绿洲道、海上道相互补充，共同织成交流网络。',
      },
    ],
    style: {
      accent: C.ochre, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE0C5',
      activeTabColor: C.ochreDark, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 26, fontSize: 21, titleSize: 28, tabSize: 20,
    },
    shadow: cardShadow,
  });

  const prev = prevNav('rt-prev', [act.prev()]);
  const next = nextNav('rt-next', '看时间轴', [act.next()]);
  const hint = footerHint('rt-hint', '点击城市热点看说明，切换右侧标签比较三条丝路');

  add(p, k, num, title, leadText, mapGroup, routeTabs, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(mapGroup, 'zoomIn', { startMode: 'delay', delay: 180, duration: 620 });
  animate(routeTabs, 'slideInRight', { startMode: 'delay', delay: 300, duration: 660 });
  segs.forEach((seg, i) => animate(seg, 'drawLine', { startMode: 'delay', delay: 720 + i * 140, duration: 560 }));
  cityHotspots.forEach((hs, i) => {
    animate(hs, 'zoomIn', { startMode: 'delay', delay: 1260 + i * 80, duration: 420 });
    animate(hs, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });
  });
  animate(mapNote, 'fadeIn', { startMode: 'delay', delay: 1240, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 780, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 4 分钟】先沿地图从长安出发，依次点击长安、敦煌、撒马尔罕、巴格达、罗马五个热点，了解各城市的朝代、地位与物产；强调这是一幅教学示意地图，城市位置与里程未按真实比例绘制。再切换右侧三个标签，比较陆上、海上与草原三条丝路的路线、贸易与特点。可以追问：为什么敦煌会成为“咽喉”？引导学生说出河西走廊西端、分南北两道、补给与佛教艺术交汇等原因。最后提醒学生：丝绸之路是多条通道组成的网络，而不是一条唯一的道路。',
  );
  return p;
}

// ================================================================ 04 历史时间轴
interface TimelineEvent {
  key: string;
  year: string;
  iconName: string;
  accent: string;
  hover: string;
  tint: string;
  title: string;
  summary: string;
  detailTitle: string;
  detail: string;
}

function buildTimelinePage(): Page {
  const p = page(
    'silk-timeline',
    '历史时间轴',
    { type: 'gradient', color: '#F8F0DF', color2: '#EDDDBF', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const decoRing = shape('ellipse', {
    id: 'tl-deco-ring', name: '装饰圆环', x: 1720, y: 44, width: 200, height: 200,
    fill: { type: 'none' }, stroke: { color: '#DEC9A6', width: 2, opacity: 0.7 },
  });

  const k = kicker('tl-kicker', '历史长卷 · TIMELINE');
  const num = pageNum('tl-num', 4);
  const title = pageTitle('tl-title', '两千年丝路：时间轴上的七个瞬间');
  const leadText = lead('tl-lead', '沿时间轴快速了解七个节点，再点击下方事件卡的「展开详情」，看关键事件的来龙去脉。');

  // 横向步骤条作为时间主轴
  const timelineStepper = stepper({
    id: 'tl-stepper',
    name: '丝路历史时间轴步骤条',
    x: 120,
    y: 250,
    width: 1680,
    height: 236,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'silk_step',
    steps: [
      { id: 'tl-step-1', title: '张骞出使', desc: '前 138 年 · 凿空西域', icon: 'send' },
      { id: 'tl-step-2', title: '西域都护', desc: '前 60 年 · 正式管辖', icon: 'shield' },
      { id: 'tl-step-3', title: '班超经营', desc: '73—102 年 · 再通商路', icon: 'flag' },
      { id: 'tl-step-4', title: '玄奘西行', desc: '629—645 年 · 求法天竺', icon: 'book' },
      { id: 'tl-step-5', title: '宋元海路', desc: '宋元时期 · 海路繁荣', icon: 'globe' },
      { id: 'tl-step-6', title: '马可·波罗', desc: '1275 年 · 来华游历', icon: 'user' },
      { id: 'tl-step-7', title: '联合申遗', desc: '2014 年 · 列入世遗', icon: 'trophy' },
    ],
    style: {
      accent: C.ochre, doneColor: C.teal, lineColor: '#D7BE96', titleColor: C.ink, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 20, descSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  const events: TimelineEvent[] = [
    {
      key: 'zhangqian',
      year: '公元前 138 年',
      iconName: 'send',
      accent: C.ochre,
      hover: C.ochreSoft,
      tint: '#F0DFCE',
      title: '张骞出使西域',
      summary: '汉武帝派张骞出使西域，联络大月氏共击匈奴。\n张骞两次出使，带回对西域的详细见闻，\n司马迁称之为“凿空”。',
      detailTitle: '张骞出使 · 事件详情',
      detail: '第一次：被匈奴扣留十余年，后抵达大宛、\n大月氏等地；第二次出使乌孙，副使分赴诸国。\n此后汉与西域使者、商旅往来日益频繁，\n丝绸之路逐渐形成并走向繁荣。',
    },
    {
      key: 'xuanzang',
      year: '629—645 年',
      iconName: 'book',
      accent: C.teal,
      hover: '#359AA0',
      tint: '#DCEFEC',
      title: '玄奘西行取经',
      summary: '唐代高僧玄奘从长安出发，西行天竺求取佛经。\n往返十七年，口述《大唐西域记》，\n记录沿途百余国的地理与风物。',
      detailTitle: '玄奘西行 · 事件详情',
      detail: '《大唐西域记》记下沿途百余国的地理与风俗，\n是研究古代中亚、南亚历史地理的珍贵文献。\n玄奘取经的故事后来成为《西游记》的创作素材。\n他的旅程也见证了唐代中印文化交流的繁盛。',
    },
    {
      key: 'marco',
      year: '1275 年',
      iconName: 'user',
      accent: C.sunset,
      hover: '#DB7A45',
      tint: '#F9E2CE',
      title: '马可·波罗来华',
      summary: '意大利旅行家马可·波罗抵达元朝上都，\n在中国游历十七年，回国后留下《行纪》，\n让欧洲对东方充满想象。',
      detailTitle: '马可·波罗来华 · 事件详情',
      detail: '行纪描绘了元大都的繁华、纸币与驿站制度，\n也记下杭州等城市的商贸景象。\n今天学界仍有人质疑他是否亲历中国，\n但它确实激发了欧洲人对东方的想象。',
    },
  ];

  const cardPositions = [
    { x: 120, y: 512 },
    { x: 690, y: 512 },
    { x: 1260, y: 512 },
  ];

  const frontCards = events.map((ev, i) => {
    const pos = cardPositions[i];
    const id = `tl-card-${i + 1}`;
    const btnId = `tl-btn-open-${i + 1}`;
    const openBtn = btn({
      id: btnId,
      name: `展开详情按钮 · ${ev.title}`,
      x: 48,
      y: 256,
      width: 190,
      height: 46,
      label: '展开详情',
      icon: 'chevronDown',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: ev.accent, hoverBackground: ev.hover, textColor: C.onDark,
        fontSize: 20, fontWeight: 600, radius: 23, borderColor: ev.accent, borderWidth: 0, paddingX: 20,
      },
    });
    interact(openBtn, 'click', [act.show(`tl-detail-${i + 1}`, 'rise')]);
    animate(openBtn, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });

    return group(
      [
        panel({ id: `${id}-bg`, name: '事件卡底板', x: 0, y: 0, w: 540, h: 320, radius: 24 }),
        shape('rect', { id: `${id}-bar`, name: '事件强调条', x: 28, y: 28, width: 6, height: 78, radius: 3, fill: { type: 'solid', color: ev.accent } }),
        txt(`${id}-year`, '事件年份', {
          x: 48, y: 22, w: 330, h: 42, text: ev.year, size: 22, weight: 700, color: ev.accent, lh: 1.4, wrap: false,
        }),
        txt(`${id}-num`, '事件序号', {
          x: 420, y: 20, w: 92, h: 44, text: `0${i + 1}`, serif: true, size: 28, weight: 700,
          color: '#C2A982', align: 'right', lh: 1.3, wrap: false,
        }),
        badge(`${id}-icon`, `事件图标 · ${ev.title}`, 48, 60, 56, ev.iconName, ev.accent, ev.tint, 16),
        txt(`${id}-title`, '事件标题', {
          x: 120, y: 62, w: 380, h: 52, text: ev.title, size: 34, weight: 700, color: C.ink, lh: 1.3, wrap: false,
        }),
        txt(`${id}-body`, '事件摘要', {
          x: 48, y: 130, w: 450, h: 110, text: ev.summary, size: 20, color: C.body, lh: 1.55, wrap: true,
        }),
        openBtn,
      ],
      { id, name: `事件卡 ${i + 1} · ${ev.title}`, x: pos.x, y: pos.y, width: 540, height: 320 },
    );
  });

  // 事件详情卡（初始隐藏，覆盖在对应事件卡上方）
  const detailCards = events.map((ev, i) => {
    const pos = cardPositions[i];
    const id = `tl-detail-${i + 1}`;
    const closeBtn = btn({
      id: `tl-btn-close-${i + 1}`,
      name: `收起详情按钮 · ${ev.title}`,
      x: 48,
      y: 256,
      width: 190,
      height: 46,
      label: '收起详情',
      icon: 'arrowUp',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: C.goldBright, hoverBackground: '#FFD995', textColor: '#3A1C12',
        fontSize: 20, fontWeight: 700, radius: 23, borderColor: C.goldBright, borderWidth: 0, paddingX: 20,
      },
    });
    interact(closeBtn, 'click', [act.hide(id, 'fade')]);
    animate(closeBtn, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });

    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`, name: '详情卡底板', x: 0, y: 0, width: 540, height: 320, radius: 24,
          fill: { type: 'linear', color: '#4A291A', color2: '#3A1F14', angle: 140, opacity: 1 },
          stroke: { color: '#B98454', width: 1.5, opacity: 0.9 },
          shadow: darkShadow,
        }),
        shape('rect', { id: `${id}-bar`, name: '详情强调条', x: 28, y: 28, width: 6, height: 96, radius: 3, fill: { type: 'solid', color: C.goldBright } }),
        txt(`${id}-title`, '详情标题', {
          x: 48, y: 24, w: 464, h: 48, text: ev.detailTitle, serif: true, size: 28, weight: 700,
          color: C.onDark, lh: 1.35, wrap: false,
        }),
        txt(`${id}-body`, '详情正文', {
          x: 48, y: 84, w: 452, h: 142, text: ev.detail, size: 20, color: C.onDarkSoft, lh: 1.65, wrap: true,
        }),
        closeBtn,
      ],
      { id, name: `事件详情 ${i + 1} · ${ev.title}`, x: pos.x, y: pos.y, width: 540, height: 320, visible: false },
    );
  });

  const prev = prevNav('tl-prev', [act.prev()]);
  const next = nextNav('tl-next', '看交流清单', [act.next()]);
  const hint = footerHint('tl-hint', '沿步骤条看节点，点击「展开详情」展开三张事件卡');

  add(p, decoRing, k, num, title, leadText, timelineStepper, ...frontCards, ...detailCards, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150 });
  animate(timelineStepper, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(frontCards[0], 'slideInLeft', { startMode: 'delay', delay: 280, duration: 600 });
  animate(frontCards[1], 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(frontCards[2], 'slideInLeft', { startMode: 'delay', delay: 400, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 3 分钟】沿横向时间轴快速梳理七个节点：张骞出使西域、西域都护设立、班超经营西域、玄奘西行、宋元海路、马可·波罗来华、2014 年联合申遗。请学生先观察步骤条的图标与年份，再说说哪一步标志着西域正式纳入汉朝管辖（公元前 60 年西域都护设立）。随后点击下方三张事件卡的「展开详情」，重点讲张骞、玄奘、马可·波罗三人的贡献；读完后点击「收起详情」回到摘要卡。时间轴步骤可点击，方便课堂快速定位。',
  );
  return p;
}

// ================================================================ 05 交流清单
function buildExchangePage(): Page {
  const p = page(
    'silk-exchange',
    '交流清单',
    { type: 'gradient', color: '#F8F0E0', color2: '#EEDFC4', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeInOutCubic' },
  );

  const k = kicker('ex-kicker', '交流清单 · EXCHANGE');
  const num = pageNum('ex-num', 5);
  const title = pageTitle('ex-title', '东来西往：丝路上交换了什么？');
  const leadText = lead('ex-lead', '看表格对比双向流动的物产，点击右侧翻转卡总结“交流不是单行道”。');

  // 交流清单表格
  const exchangeTable = table({
    id: 'ex-table',
    name: '丝路交流清单表格',
    x: 120,
    y: 252,
    width: 1060,
    height: 348,
    columns: ['类别', '代表物品', '传播方向与影响', '备注'],
    rows: [
      ['东方输出', '丝绸、瓷器', '自东向西 · 成为罗马与西亚的珍品', '丝绸最为知名'],
      ['东方输出', '茶叶、造纸术', '茶叶西传；造纸术经中亚传向欧洲', '造纸术改变书写'],
      ['西方传入', '香料、玻璃', '自西向东 · 香料用于调味与熏香', '玻璃器皿受珍视'],
      ['西方传入', '良马、乐舞', '良马改良马种；胡旋舞等流行', '良马为汉所重'],
    ],
    columnWeights: [0.95, 1.5, 3.0, 1.55],
    style: {
      headerBg: C.ochre, headerColor: C.onDark, rowBg: C.cream, altRowBg: C.creamAlt,
      borderColor: '#DCC6A2', borderWidth: 1.5, textColor: C.ink,
      fontSize: 21, headerFontSize: 22, paddingX: 18, rowHeight: 72, headerHeight: 58,
      radius: 22, align: 'left',
    },
    shadow: cardShadow,
  });
  const tableNote = txt('ex-table-note', '表格说明', {
    x: 120, y: 612, w: 1060, h: 36,
    text: '注：表格为教学归纳，物产往来往往双向并存；丝绸之路并非只有丝绸。',
    size: 20, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  // 左下：物产之外的交流
  const beyond = [
    { key: 'religion', title: '宗教东传', iconName: 'sparkles', accent: C.ochre, tint: '#F4E3D2',
      body: '佛教经西域传入中国，\n沿途石窟艺术随之兴起。' },
    { key: 'dance', title: '乐舞交融', iconName: 'music', accent: C.teal, tint: C.tealPale,
      body: '胡旋舞、琵琶等西域乐舞\n在唐代长安风靡一时。' },
    { key: 'tech', title: '科技西传', iconName: 'lightbulb', accent: C.sunset, tint: '#FBE7D2',
      body: '造纸术经中亚传入欧洲，\n改变了世界的书写方式。' },
  ] as const;

  const beyondBand = group(
    [
      panel({ id: 'ex-beyond-bg', name: '物产之外底板', x: 0, y: 0, w: 1060, h: 198, radius: 24 }),
      txt('ex-beyond-title', '物产之外标题', {
        x: 28, y: 16, w: 900, h: 44, text: '物产之外，还有些什么在旅行？',
        size: 28, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      ...beyond.flatMap((item, i) => {
        const colX = 28 + i * 348;
        return [
          badge(`ex-beyond-icon-${i + 1}`, `物产之外图标 · ${item.title}`, colX, 66, 46, item.iconName, item.accent, item.tint, 13),
          txt(`ex-beyond-head-${i + 1}`, '物产之外小标题', {
            x: colX + 60, y: 68, w: 232, h: 44, text: item.title, size: 28, weight: 700, color: item.accent, lh: 1.35, wrap: false,
          }),
          txt(`ex-beyond-body-${i + 1}`, '物产之外说明', {
            x: colX, y: 122, w: 296, h: 68, text: item.body, size: 20, color: C.body, lh: 1.55, wrap: true,
          }),
        ];
      }),
    ],
    { id: 'ex-beyond', name: '物产之外的交流', x: 120, y: 660, width: 1060, height: 198 },
  );

  // 右上：双向影响翻转卡
  const influenceFlip = flip({
    id: 'ex-flip-influence',
    name: '翻转卡片 · 双向影响',
    x: 1210,
    y: 252,
    width: 590,
    height: 280,
    radius: 26,
    titleSize: 31,
    bodySize: 20,
    hint: '点击翻面',
    front: {
      title: '双向影响 · 交流不是单行道',
      body: '丝绸之路上的物产与技术，既有东去也有西来。\n点击翻面，看看怎样概括双向影响。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '交流不是单行道',
      body: '东方输出：丝绸、瓷器、茶叶、造纸术。\n西方传入：香料、玻璃、良马、乐舞。\n物产之外，宗教、艺术与科技也沿途传播。',
      background: C.teal,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 右下：两个方向的流动
  const flowCard = group(
    [
      panel({ id: 'ex-flow-bg', name: '双向流动底板', x: 0, y: 0, w: 590, h: 304, radius: 26 }),
      txt('ex-flow-title', '双向流动标题', {
        x: 28, y: 18, w: 520, h: 44, text: '两个方向的流动', size: 28, weight: 700,
        color: C.ink, lh: 1.35, wrap: false,
      }),
      shape('roundRect', {
        id: 'ex-flow-pill-1', name: '东至西流动条', x: 28, y: 74, width: 534, height: 74, radius: 18,
        fill: { type: 'solid', color: '#F5E3D1' }, stroke: { color: '#E2C4A6', width: 1.5, opacity: 1 },
      }),
      txt('ex-flow-text-1', '东至西清单', {
        x: 46, y: 86, w: 500, h: 50, text: '东 → 西　丝绸 · 瓷器 · 茶叶 · 造纸术',
        size: 21, weight: 600, color: C.ochreDark, valign: 'middle', lh: 1.4, wrap: false,
      }),
      shape('roundRect', {
        id: 'ex-flow-pill-2', name: '西至东流动条', x: 28, y: 160, width: 534, height: 74, radius: 18,
        fill: { type: 'solid', color: C.tealPale }, stroke: { color: '#B6DCD8', width: 1.5, opacity: 1 },
      }),
      txt('ex-flow-text-2', '西至东清单', {
        x: 46, y: 172, w: 500, h: 50, text: '西 → 东　香料 · 玻璃 · 良马 · 乐舞',
        size: 21, weight: 600, color: C.tealDark, valign: 'middle', lh: 1.4, wrap: false,
      }),
      txt('ex-flow-note', '双向流动说明', {
        x: 28, y: 248, w: 534, h: 40, text: '物产之外，宗教、艺术与科技也沿着丝路旅行。',
        size: 20, color: C.body, valign: 'middle', lh: 1.5, wrap: false,
      }),
    ],
    { id: 'ex-flow', name: '两个方向的流动卡片', x: 1210, y: 550, width: 590, height: 304 },
  );

  const prev = prevNav('ex-prev', [act.prev()]);
  const next = nextNav('ex-next', '看人物群像', [act.next()]);
  const hint = footerHint('ex-hint', '先读表格，再翻卡片与对照下方的“物产之外”');

  add(p, k, num, title, leadText, exchangeTable, tableNote, beyondBand, influenceFlip, flowCard, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150 });
  animate(exchangeTable, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 640 });
  animate(tableNote, 'fadeIn', { startMode: 'delay', delay: 680, duration: 520 });
  animate(beyondBand, 'riseIn', { startMode: 'delay', delay: 540, duration: 600 });
  animate(influenceFlip, 'zoomIn', { startMode: 'delay', delay: 300, duration: 600 });
  animate(influenceFlip, 'hoverLift', { trigger: 'hover' });
  animate(flowCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 3 分钟】先读表格：东方输出以丝绸、瓷器、茶叶、造纸术为代表，西方传入包括香料、玻璃、良马与乐舞；提醒学生表格是教学归纳，真实往来常常是双向并存的。点击右侧翻转卡核对“交流不是单行道”，再看下方三个小板块：宗教东传、乐舞交融、造纸术西传。可以追问：如果没有丝绸之路，我们今天的生活会缺少什么？引导学生从饮食、服饰、艺术与书写等角度举例。',
  );
  return p;
}

// ================================================================ 06 人物群像
function buildPeoplePage(): Page {
  const p = page(
    'silk-people',
    '人物群像',
    { type: 'gradient', color: '#F7EFDE', color2: '#EBD8B6', angle: 160 },
    { type: 'flip', duration: 520, easing: 'easeInOutCubic' },
  );

  const k = kicker('pp-kicker', '人物群像 · PEOPLE');
  const num = pageNum('pp-num', 6);
  const title = pageTitle('pp-title', '丝路上的四位行者');
  const leadText = lead('pp-lead', '点击人物卡翻面读故事，再把右侧人物与主要事迹一一连线配对。');

  const people = [
    {
      key: 'zhangqian', name: '张骞', x: 120, y: 252,
      frontTitle: '张骞', frontBody: '西汉 · 凿空西域\n两次出使，历尽艰险',
      backTitle: '张骞 · 凿空西域',
      backBody: '两次出使西域，带回见闻。\n联络诸国，促成东西往来。\n被誉为“凿空”第一人。\n关键词：凿空 · 使者',
      backBg: C.ochre, accent: C.goldBright,
      delay: 180, preset: 'slideInLeft' as const,
    },
    {
      key: 'banchao', name: '班超', x: 470, y: 252,
      frontTitle: '班超', frontBody: '东汉 · 经营西域\n投笔从戎，三十余年',
      backTitle: '班超 · 经营西域',
      backBody: '投笔从戎，出使西域。\n经营三十余年，重通商路。\n派甘英出使大秦。\n关键词：经营 · 丝路',
      backBg: '#246F76', accent: C.goldBright,
      delay: 240, preset: 'slideInRight' as const,
    },
    {
      key: 'xuanzang', name: '玄奘', x: 120, y: 572,
      frontTitle: '玄奘', frontBody: '唐代 · 西行取经\n往返十七年，求法天竺',
      backTitle: '玄奘 · 西行取经',
      backBody: '西行天竺求取佛经。\n往返十七年，携经归国。\n口述《大唐西域记》。\n关键词：求法 · 交流',
      backBg: '#8A5A1C', accent: C.goldBright,
      delay: 300, preset: 'slideInLeft' as const,
    },
    {
      key: 'marco', name: '马可·波罗', x: 470, y: 572,
      frontTitle: '马可·波罗', frontBody: '元代 · 来华游历\n十七年见闻，写进行纪',
      backTitle: '马可·波罗来华',
      backBody: '元代来华，游历十七年。\n行纪描绘东方繁华。\n激发欧洲对东方的想象。\n关键词：行纪 · 见闻',
      backBg: C.ochreDark, accent: C.goldBright,
      delay: 360, preset: 'slideInRight' as const,
    },
  ];

  const personCards = people.map((person) =>
    flip({
      id: `pp-flip-${person.key}`,
      name: `人物翻转卡 · ${person.name}`,
      x: person.x,
      y: person.y,
      width: 330,
      height: 300,
      radius: 24,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻面',
      front: {
        title: person.frontTitle,
        body: person.frontBody,
        background: C.cream,
        color: C.ink,
        accent: C.ochre,
      },
      back: {
        title: person.backTitle,
        body: person.backBody,
        background: person.backBg,
        color: C.onDark,
        accent: person.accent,
      },
      shadow: cardShadow,
    }),
  );

  // 右侧连线配对：人物 ↔ 主要事迹（4 对）
  const personMatch = matching({
    id: 'pp-match',
    name: '丝路人物连线配对',
    x: 850,
    y: 252,
    width: 950,
    height: 620,
    prompt: '连一连：把左列人物与右列主要事迹配对',
    leftTitle: '丝路人物',
    rightTitle: '主要事迹',
    pairs: [
      { id: 'pp-pair-1', left: '张骞', right: '两次出使西域，被称为“凿空”' },
      { id: 'pp-pair-2', left: '班超', right: '经营西域三十余年，派甘英出使大秦' },
      { id: 'pp-pair-3', left: '玄奘', right: '西行天竺求法，口述《大唐西域记》' },
      { id: 'pp-pair-4', left: '马可·波罗', right: '元代来华游历，留下东方行纪' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'silk_match',
    explanation: '张骞凿空西域，班超经营西域，玄奘西行求法，马可·波罗来华游历——他们共同书写了丝路交流史。',
    correctText: '全部配对正确！',
    wrongText: '还有配对不正确，再结合人物时代想一想。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#F2E2C6', correctColor: '#1F8067', wrongColor: '#B3452E', accent: C.teal,
      fontSize: 20, radius: 16,
    },
    shadow: cardShadow,
  });

  const prev = prevNav('pp-prev', [act.prev()]);
  const next = nextNav('pp-next', '看丝路意义', [act.next()]);
  const hint = footerHint('pp-hint', '翻开人物卡读故事，再把人物与事迹配对');

  add(p, k, num, title, leadText, ...personCards, personMatch, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150 });
  personCards.forEach((card, i) => {
    animate(card, people[i].preset, { startMode: 'delay', delay: people[i].delay, duration: 580 });
    animate(card, 'hoverLift', { trigger: 'hover' });
  });
  animate(personMatch, 'slideInRight', { startMode: 'delay', delay: 440, duration: 680 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 3 分钟】请学生依次点击四张人物卡翻面，读出每个人物的时代、事迹与关键词：张骞凿空西域、班超经营西域三十余年并派甘英出使大秦、玄奘西行天竺求法并口述《大唐西域记》、马可·波罗来华游历并留下《马可·波罗行纪》。再完成右侧连线配对，把人物与主要事迹一一对应；配对结果会写入变量 silk_match，方便课堂检查。最后请两位同学各用一句话介绍一位人物，其他同学补充。',
  );
  return p;
}

// ================================================================ 07 丝路意义
function buildMeaningPage(): Page {
  const p = page(
    'silk-meaning',
    '丝路意义',
    { type: 'gradient', color: '#F8F0DF', color2: '#EBD8B7', angle: 160 },
    { type: 'zoom', duration: 540, easing: 'easeInOutCubic' },
  );

  const decoCircle = shape('ellipse', {
    id: 'mn-deco-circle', name: '装饰圆', x: 1580, y: 26, width: 360, height: 360,
    fill: { type: 'solid', color: '#F3DDB7', opacity: 0.55 },
  });
  const decoDune = shape('ellipse', {
    id: 'mn-deco-dune', name: '装饰沙丘', x: -140, y: 980, width: 720, height: 230,
    fill: { type: 'solid', color: '#E5D0AC', opacity: 0.5 },
  });

  const k = kicker('mn-kicker', '丝路意义 · WHY IT MATTERS');
  const num = pageNum('mn-num', 7);
  const title = pageTitle('mn-title', '一条商路，如何改变世界？');
  const leadText = lead('mn-lead', '下面的数字与雷达图均为概数或教学示意，用来帮助理解丝路的规模与影响。', C.muted);

  // 三张数字滚动卡片
  const statData = [
    {
      key: 'km', accent: C.ochre, iconName: 'globe',
      text: '约 7,000 公里',
      counter: { from: 0, to: 7000, decimals: 0, separator: true, prefix: '约 ', suffix: ' 公里' },
      label: '丝路主干线东西跨度（概数）',
      delay: 160, countDelay: 320,
    },
    {
      key: 'years', accent: C.teal, iconName: 'clock',
      text: '约 2000 余年',
      counter: { from: 0, to: 2000, decimals: 0, separator: false, prefix: '约 ', suffix: ' 余年' },
      label: '从张骞出使至今的交流史（概数）',
      delay: 220, countDelay: 380,
    },
    {
      key: 'states', accent: C.sunset, iconName: 'flag',
      text: '30+ 个',
      counter: { from: 0, to: 30, decimals: 0, separator: false, prefix: '', suffix: '+ 个' },
      label: '沿线连通的主要政权与城邦（约数）',
      delay: 280, countDelay: 440,
    },
  ] as const;

  const statCounters: TextNode[] = [];
  const statCards = statData.map((item, i) => {
    const id = `mn-stat-${i + 1}`;
    const counter = txt(`${id}-num`, `数字滚动 · ${item.label}`, {
      x: 48, y: 20, w: 468, h: 82, text: item.text, serif: true, size: 58, weight: 800,
      color: item.accent, valign: 'middle', lh: 1.2, wrap: false,
    });
    counter.counter = { ...item.counter };
    statCounters.push(counter);
    return group(
      [
        panel({ id: `${id}-bg`, name: '数字卡底板', x: 0, y: 0, w: 540, h: 164, radius: 24 }),
        shape('rect', { id: `${id}-bar`, name: '数字卡强调条', x: 24, y: 30, width: 6, height: 104, radius: 3, fill: { type: 'solid', color: item.accent } }),
        counter,
        txt(`${id}-label`, '数字说明', {
          x: 48, y: 108, w: 468, h: 38, text: item.label, size: 22, weight: 600, color: C.body, valign: 'middle', lh: 1.4, wrap: false,
        }),
      ],
      { id, name: `丝路数字卡 ${i + 1}`, x: 120 + i * 570, y: 248, width: 540, height: 164 },
    );
  });

  // 左侧：四维交流强度雷达图（教学示意数据）
  const radar = chart({
    id: 'mn-radar',
    name: '四维交流强度雷达图',
    x: 120,
    y: 436,
    width: 600,
    height: 428,
    chartType: 'radar',
    title: '四维交流强度（教学示意）',
    categories: ['经济贸易', '文化交流', '科技传播', '外交往来'],
    series: [
      { name: '汉代', values: [85, 68, 64, 82], color: C.ochre },
      { name: '唐宋', values: [74, 92, 88, 76], color: C.teal },
    ],
    options: {
      palette: [C.ochre, C.teal],
      showLegend: true, showValues: false, showGrid: true, showAxis: true,
      yMin: 0, yMax: 100, smooth: false, radarShape: 'polygon', pointRadius: 5,
      valuePrefix: '', valueSuffix: '', fontSize: 17, titleSize: 24,
      titleColor: C.ink, textColor: C.body, axisColor: '#C9B18A', gridColor: '#E3D2B4',
      background: C.cream, radius: 26, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右上：四条影响卡片
  const impacts = [
    { title: '经济贸易', iconName: 'briefcase', accent: C.ochre, tint: '#F4E3D2',
      body: '丝绸、瓷器、香料与良马往来不绝，沿线绿洲城市因商路而繁荣。' },
    { title: '文化交流', iconName: 'users', accent: C.teal, tint: C.tealPale,
      body: '佛教、祆教、景教与伊斯兰教沿路传播，音乐、舞蹈与绘画相互影响。' },
    { title: '科技传播', iconName: 'lightbulb', accent: C.sunset, tint: '#FBE7D2',
      body: '造纸术西传，丝织与冶铁技术外传，印度的数学和天文知识经阿拉伯传向欧洲。' },
    { title: '外交往来', iconName: 'flag', accent: C.goldDeep, tint: '#F6EBCB',
      body: '张骞、班超、玄奘、马可·波罗……使者、僧侣与商旅织就交往网络。' },
  ] as const;

  const impactCards = impacts.map((item, i) => {
    const id = `mn-impact-${i + 1}`;
    const x = i % 2 === 0 ? 760 : 1290;
    const y = i < 2 ? 436 : 612;
    return group(
      [
        panel({ id: `${id}-bg`, name: '影响卡底板', x: 0, y: 0, w: 510, h: 160, radius: 22 }),
        shape('rect', { id: `${id}-bar`, name: '影响卡强调条', x: 20, y: 22, width: 5, height: 116, radius: 2.5, fill: { type: 'solid', color: item.accent } }),
        badge(`${id}-icon`, `影响图标 · ${item.title}`, 40, 22, 48, item.iconName, item.accent, item.tint, 14),
        txt(`${id}-title`, '影响标题', {
          x: 100, y: 20, w: 380, h: 46, text: item.title, size: 28, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`${id}-body`, '影响说明', {
          x: 40, y: 80, w: 446, h: 74, text: item.body, size: 20, color: C.body, lh: 1.6, wrap: true,
        }),
      ],
      { id, name: `丝路影响 ${i + 1} · ${item.title}`, x, y, width: 510, height: 160 },
    );
  });

  // 右下：金句底板 + 打字机文本
  const quoteBand = group(
    [
      shape('roundRect', {
        id: 'mn-quote-band-bg', name: '金句底板', x: 0, y: 0, width: 1040, height: 74, radius: 20,
        fill: { type: 'linear', color: C.ochre, color2: C.ochreSoft, angle: 120, opacity: 1 },
        stroke: { color: C.ochreSoft, width: 0, opacity: 0 },
        shadow: { enabled: true, color: '#4A2416', blur: 22, offsetX: 0, offsetY: 8, opacity: 0.22 },
      }),
      icon({ id: 'mn-quote-icon', name: '金句图标', x: 22, y: 19, width: 36, height: 36, icon: 'sparkles', color: C.goldBright, strokeWidth: 2.2 }),
    ],
    { id: 'mn-quote-band', name: '金句底板', x: 760, y: 790, width: 1040, height: 74 },
  );
  const quoteText = txt('mn-quote', '金句 · 打字机', {
    x: 832, y: 804, w: 944, h: 46,
    text: '驼铃渐远，丝路常新——文明因交流而多彩，因互鉴而丰富。',
    serif: true, size: 28, weight: 700, color: C.onDark, valign: 'middle', ls: 1, lh: 1.4, wrap: false,
  });

  const prev = prevNav('mn-prev', [act.prev()]);
  const next = nextNav('mn-next', '进入随堂检测', [act.next()]);
  const hint = footerHint('mn-hint', '数字与雷达图均为概数或教学示意，重点在理解丝路的四重影响');

  add(p, decoCircle, decoDune, k, num, title, leadText, ...statCards, radar, ...impactCards, quoteBand, quoteText, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150 });
  statCards.forEach((card, i) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: statData[i].delay, duration: 560 });
    animate(statCounters[i], 'counterUp', { startMode: 'delay', delay: statData[i].countDelay, duration: 1400 });
  });
  animate(radar, 'chartReveal', { startMode: 'delay', delay: 360, duration: 1200 });
  impactCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 460 + i * 60, duration: 560 }));
  animate(quoteBand, 'riseIn', { startMode: 'delay', delay: 820, duration: 560 });
  animate(quoteText, 'typewriter', { startMode: 'delay', delay: 1100, duration: 1300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 1100, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 4 分钟】先看三张数字卡：丝路主干线东西跨度约 7000 公里、从张骞出使至今约 2000 余年、沿线连通数十个政权与城邦——这些数字均为概数、教学示意，不是精确统计。再看左侧雷达图，它用四维交流强度示意汉代与唐宋在经济贸易、文化交流、科技传播、外交往来上的不同侧重，同样为教学示意数据。接着读右侧四条影响卡片，归纳经济、文化、科技与外交四个层面，最后齐读底部金句。还可以补充：1877 年德国地理学家李希霍芬在《中国》中首次提出“丝绸之路”这一名称。',
  );
  return p;
}

// ================================================================ 08 随堂检测
function buildQuizPage(): Page {
  const p = page(
    'silk-quiz',
    '随堂检测',
    { type: 'gradient', color: '#F7EFDE', color2: '#ECDCBE', angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const k = kicker('qz-kicker', '随堂检测 · QUICK CHECK');
  const num = pageNum('qz-num', 8);
  const title = pageTitle('qz-title', '随堂检测：走完丝路，检验收获');
  const leadText = lead('qz-lead', '完成左侧选择题与右侧排序题，再点击「生成学习报告」汇总本页作答；计时器可辅助限时练习。');

  // 选择题：即时判分，写入变量 silk_quiz1
  const quizNode = quiz({
    id: 'qz-quiz',
    name: '随堂选择题 · 丝路开通',
    x: 120,
    y: 244,
    width: 700,
    height: 560,
    prefix: '随堂检测 · 第 1 题',
    question: '为丝绸之路的开通奠定基础的是哪一事件？',
    options: [
      { id: 'qz-opt-a', text: '张骞出使西域，凿空通道', correct: true },
      { id: 'qz-opt-b', text: '郑和七次下西洋', correct: false },
      { id: 'qz-opt-c', text: '玄奘西行天竺求法', correct: false },
      { id: 'qz-opt-d', text: '马可·波罗来华游历', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_quiz1',
    explanation: '张骞出使西域，司马迁称其“凿空”，此后丝路逐渐开通。',
    correctText: '回答正确！张骞出使西域，为丝路开通奠定基础。',
    wrongText: '再想一想：哪一事件在西汉打开了通往西域的道路？',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 22, questionSize: 28, radius: 20,
    },
    shadow: cardShadow,
  });

  // 拖拽排序：按时间排列四个历史事件，写入变量 silk_order
  const orderNode = sortable({
    id: 'qz-sortable',
    name: '拖拽排序 · 丝路大事年表',
    x: 848,
    y: 244,
    width: 500,
    height: 560,
    prompt: '按时间先后，把下列事件排成正确顺序',
    items: [
      { id: 'qz-item-dh', text: '西域都护设立（前 60 年）' },
      { id: 'qz-item-xz', text: '玄奘西行求法（629 年）' },
      { id: 'qz-item-zq', text: '张骞出使西域（前 138 年）' },
      { id: 'qz-item-mk', text: '马可·波罗来华（1275 年）' },
    ],
    correctOrder: ['qz-item-zq', 'qz-item-dh', 'qz-item-xz', 'qz-item-mk'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'silk_order',
    explanation: '按时间：张骞出使（前 138）→ 西域都护（前 60）→ 玄奘西行（629）→ 马可·波罗来华（1275）。',
    correctText: '排序正确！你已理清丝路大事的时间线。',
    wrongText: '顺序还不对，先比较四个事件的年代再调整。',
    style: {
      promptColor: C.ink, itemBg: C.cream, itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: '#F3E4C8', activeBorder: C.ochre, correctColor: '#1F8067', wrongColor: '#B3452E',
      accent: C.teal, fontSize: 20, radius: 14,
    },
    shadow: cardShadow,
  });

  // 右上：60 秒倒计时
  const quizTimer = timer({
    id: 'qz-timer',
    name: '随堂检测 60 秒倒计时',
    x: 1376,
    y: 244,
    width: 424,
    height: 146,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请检查作答',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.ochre, fontSize: 46, radius: 22 },
    shadow: cardShadow,
  });

  // 右中：学习报告卡（动态文本）
  const reportCard = group(
    [
      panel({ id: 'qz-report-bg', name: '学习报告底板', x: 0, y: 0, w: 424, h: 214, radius: 22 }),
      badge('qz-report-icon', '学习报告图标', 22, 18, 42, 'edit', C.ochre, '#F4E3D2', 12),
      txt('qz-report-title', '学习报告标题', {
        x: 74, y: 16, w: 320, h: 44, text: '学习报告', size: 28, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('qz-report-text', '动态文本 · 学习报告', {
        x: 24, y: 74, w: 376, h: 122,
        text: '{{silk_report|点击下方“生成学习报告”，查看本页作答反馈。}}',
        size: 21, color: C.body, lh: 1.65, wrap: true,
      }),
    ],
    { id: 'qz-report-card', name: '学习报告卡片', x: 1376, y: 406, width: 424, height: 214 },
  );

  // 生成报告：等待 500ms 后按答题结果分支
  const reportBtn = btn({
    id: 'qz-report-btn',
    name: '生成学习报告按钮',
    x: 1376,
    y: 632,
    width: 424,
    height: 58,
    label: '生成学习报告',
    icon: 'edit',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 24, fontWeight: 700, radius: 29, borderColor: C.ochre, borderWidth: 0, paddingX: 24,
    },
  });
  interact(reportBtn, 'click', [
    act.setVar('silk_report', '正在汇总你的作答…'),
    act.wait(500),
    act.branch(
      when('silk_quiz1', 'eq', 'correct'),
      [act.setVar('silk_report', '选择题回答正确！再完成右侧排序题，就完成本次随堂检测啦。')],
      [
        act.branch(
          when('silk_quiz1', 'eq', 'wrong'),
          [act.setVar('silk_report', '选择题还需要再想一想：张骞出使西域为丝路开通奠定了基础。')],
          [act.setVar('silk_report', '还没有作答。请先完成左侧选择题与右侧排序题，再生成报告。')],
        ),
      ],
    ),
  ]);
  animate(reportBtn, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 });

  // 重置本页作答
  const resetBtn = btn({
    id: 'qz-reset',
    name: '重置本页作答按钮',
    x: 1376,
    y: 700,
    width: 424,
    height: 52,
    label: '重置本页作答',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 21, fontWeight: 600, radius: 26, borderColor: '#C9AE84', borderWidth: 2, paddingX: 20,
    },
  });
  interact(resetBtn, 'click', [
    act.setVar('silk_quiz1', ''),
    act.setVar('silk_order', ''),
    act.setVar('silk_report', ''),
    act.resetPage(),
  ]);
  const sideHint = txt('qz-side-hint', '检测提示', {
    x: 1376, y: 762, w: 424, h: 38, text: '选择题即时判分；排序题拖动条目调整顺序。',
    size: 20, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  const prev = prevNav('qz-prev', [act.prev()]);
  const next = nextNav('qz-next', '查看课堂小结', [act.next()]);
  const hint = footerHint('qz-hint', '完成后点击「查看课堂小结」，回顾本课四条收获');

  add(p, k, num, title, leadText, quizNode, orderNode, quizTimer, reportCard, reportBtn, resetBtn, sideHint, prev, next, hint);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150 });
  animate(quizNode, 'zoomIn', { startMode: 'delay', delay: 220, duration: 640 });
  animate(orderNode, 'slideInRight', { startMode: 'delay', delay: 300, duration: 660 });
  animate(quizTimer, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(reportCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 580 });
  animate(reportBtn, 'zoomIn', { startMode: 'delay', delay: 640, duration: 540 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(sideHint, 'fadeIn', { startMode: 'delay', delay: 740, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 4 分钟】请学生独立完成左侧选择题与中间排序题，可点击右上角计时器开始 60 秒倒计时。选择题答案为 A：公元前 138 年张骞出使西域，司马迁称之为“凿空”，为丝绸之路开通奠定基础；若选 B、C、D，要提醒学生注意事件发生的时代。排序题正确顺序为：张骞出使西域（前 138 年）→ 西域都护设立（前 60 年）→ 玄奘西行求法（629 年）→ 马可·波罗来华（1275 年）。完成后点击「生成学习报告」，系统会先等待 500 毫秒，再用条件分支根据答题结果给出反馈；点「重置本页作答」可清空变量并重新开始。',
  );
  return p;
}

// ================================================================ 09 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'silk-summary',
    '课堂小结',
    { type: 'gradient', color: '#2B150E', color2: '#7A3C25', angle: 150 },
    { type: 'fade', duration: 540, easing: 'easeInOutCubic' },
  );

  // 彩带粒子（位于所有内容下层，进入页面自动播放一次）
  const confetti = effect({
    id: 'sm-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 46, speed: 1, size: 1, loop: false, autoPlay: true,
  });

  // 背景装饰：落日与沙丘
  const decoSun = shape('ellipse', {
    id: 'sm-deco-sun', name: '装饰落日', x: 1480, y: 40, width: 340, height: 340,
    fill: { type: 'linear', color: '#F2C879', color2: '#D96B38', angle: 140, opacity: 0.28 },
  });
  const decoDuneFar = shape('ellipse', {
    id: 'sm-deco-dune-1', name: '装饰沙丘 · 远', x: -260, y: 880, width: 1500, height: 430,
    fill: { type: 'solid', color: '#5A2B1C', opacity: 0.85 },
  });
  const decoDuneNear = shape('ellipse', {
    id: 'sm-deco-dune-2', name: '装饰沙丘 · 近', x: 900, y: 900, width: 1420, height: 440,
    fill: { type: 'solid', color: '#3A1B12', opacity: 0.9 },
  });

  const k = txt('sm-kicker', '栏目眉标', {
    x: 120, y: 66, w: 760, h: 40, text: '课堂小结 · TAKEAWAYS', size: 21, weight: 700,
    color: C.goldBright, ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
  const num = pageNum('sm-num', 9, true);
  const title = txt('sm-title', '页面标题', {
    x: 120, y: 112, w: 1440, h: 82, text: '一条路，连接东西方', serif: true, size: 56, weight: 800,
    color: C.onDark, lh: 1.24, wrap: false,
  });
  const leadText = txt('sm-lead', '引导语', {
    x: 122, y: 196, w: 1200, h: 42, text: '把丝路装进记忆：四句话，带走这段两千年的交流史。',
    size: 22, color: C.onDarkSoft, lh: 1.45, wrap: false,
  });

  const takeaways = [
    { iconName: 'globe', accent: C.goldBright, title: '贯通东西的商路',
      body: '从长安到罗马，绿洲、草原与海洋共同织成交通网络，物产与技术在沿线流动。' },
    { iconName: 'refresh', accent: '#6FC3BE', title: '双向奔赴的交流',
      body: '丝绸、瓷器、茶叶与造纸术西传；香料、玻璃、良马与乐舞东来，彼此丰富。' },
    { iconName: 'users', accent: '#F0A35A', title: '文明互鉴的走廊',
      body: '使者、僧侣与商旅往来不绝，宗教、艺术与科学在交流中生长出新的面貌。' },
    { iconName: 'flag', accent: '#E5C07B', title: '活着的文化遗产',
      body: '2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产，丝路精神延续至今。' },
  ] as const;

  const summaryCards = takeaways.map((item, i) => {
    const id = `sm-card-${i + 1}`;
    const x = i % 2 === 0 ? 120 : 980;
    const y = i < 2 ? 238 : 438;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`, name: '小结卡片底板', x: 0, y: 0, width: 820, height: 182, radius: 24,
          fill: { type: 'linear', color: '#4A2718', color2: '#3B1E14', angle: 145, opacity: 0.94 },
          stroke: { color: '#9A5C3B', width: 1.5, opacity: 0.95 },
          shadow: darkShadow,
        }),
        shape('rect', { id: `${id}-bar`, name: '小结强调条', x: 24, y: 24, width: 6, height: 130, radius: 3, fill: { type: 'solid', color: item.accent } }),
        icon({
          id: `${id}-icon`, name: '小结图标', x: 50, y: 28, width: 64, height: 64, icon: item.iconName,
          color: item.accent, strokeWidth: 2, background: { type: 'solid', color: '#5E3322' }, radius: 18,
        }),
        txt(`${id}-title`, '小结标题', {
          x: 134, y: 22, w: 650, h: 48, text: item.title, size: 30, weight: 700, color: C.onDark, lh: 1.4, wrap: false,
        }),
        txt(`${id}-body`, '小结正文', {
          x: 134, y: 78, w: 650, h: 86, text: item.body, size: 21, color: C.onDarkSoft, lh: 1.65, wrap: true,
        }),
      ],
      { id, name: `课堂小结卡片 ${i + 1} · ${item.title}`, x, y, width: 820, height: 182 },
    );
  });

  const quote = txt('sm-quote', '结课金句', {
    x: 120, y: 654, w: 1680, h: 58,
    text: '驼铃渐远，丝路常新——文明因交流而多彩，因互鉴而丰富。',
    serif: true, size: 36, weight: 700, color: C.goldBright, align: 'center', valign: 'middle',
    ls: 2, lh: 1.35, wrap: false,
  });

  // 课后小任务
  const taskBand = group(
    [
      shape('roundRect', {
        id: 'sm-task-bg', name: '任务条底板', x: 0, y: 0, width: 1440, height: 98, radius: 22,
        fill: { type: 'solid', color: '#4A2718', opacity: 0.9 },
        stroke: { color: '#9A5C3B', width: 1.5, opacity: 0.9 },
      }),
      icon({ id: 'sm-task-icon', name: '任务图标', x: 24, y: 27, width: 44, height: 44, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.2 }),
      txt('sm-task-text', '课后小任务', {
        x: 88, y: 16, w: 1316, h: 66,
        text: '课后小任务：任选一种物产（丝绸、瓷器、香料、玻璃或造纸术），查一查它如何沿丝绸之路传播，下节课分享。',
        size: 22, color: C.onDarkSoft, valign: 'middle', lh: 1.6, wrap: true,
      }),
    ],
    { id: 'sm-task', name: '课后小任务条', x: 240, y: 746, width: 1440, height: 98 },
  );

  const replay = btn({
    id: 'sm-replay', name: '再走一遍按钮', x: 120, y: 900, width: 280, height: 72,
    label: '再走一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.goldBright, hoverBackground: '#FFD995', textColor: '#3A1C12',
      fontSize: 27, fontWeight: 700, radius: 36, borderColor: C.goldBright, borderWidth: 0, paddingX: 28,
    },
  });
  interact(replay, 'click', [act.goto('silk-route')]);
  const backCover = btn({
    id: 'sm-cover', name: '回到封面按钮', x: 430, y: 900, width: 280, height: 72,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
      fontSize: 26, fontWeight: 700, radius: 36, borderColor: C.teal, borderWidth: 0, paddingX: 26,
    },
  });
  interact(backCover, 'click', [act.first()]);
  const restart = btn({
    id: 'sm-restart', name: '重新开始按钮', x: 740, y: 900, width: 260, height: 72,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: '#4A2718', hoverBackground: '#603520', textColor: C.onDark,
      fontSize: 24, fontWeight: 600, radius: 36, borderColor: '#C59A6B', borderWidth: 2, paddingX: 24,
    },
  });
  interact(restart, 'click', [act.restart()]);
  const hint = txt('sm-hint', '操作提示', {
    x: 1040, y: 918, w: 760, h: 36, text: '「再走一遍」回到第 3 页路线图 · 「回到封面」返回第 1 页',
    size: 20, color: C.onDarkMuted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(
    p, confetti, decoSun, decoDuneFar, decoDuneNear,
    k, num, title, leadText, ...summaryCards, quote, taskBand, replay, backCover, restart, hint,
  );

  animate(k, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80, duration: 640 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 150 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 170 });
  summaryCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 220 + i * 60, duration: 560 }));
  animate(quote, 'riseIn', { startMode: 'delay', delay: 540, duration: 620 });
  animate(taskBand, 'riseIn', { startMode: 'delay', delay: 620, duration: 580 });
  animate(replay, 'zoomIn', { startMode: 'delay', delay: 700, duration: 540 });
  animate(backCover, 'zoomIn', { startMode: 'delay', delay: 760, duration: 540 });
  animate(restart, 'zoomIn', { startMode: 'delay', delay: 820, duration: 540 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  notes(
    p,
    '【约 2 分钟】对照四张卡片收束全课：丝路是贯通东西的商路，交流是双向奔赴的，文明因互鉴而丰富，2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产，更说明它是一份活着的文化遗产。请学生合上笔记，用一句话复述“丝绸之路为什么重要”。最后布置课后小任务：任选一种物产，查一查它怎样沿丝绸之路传播，下节课分享。「再走一遍」回到第 3 页路线图，「回到封面」回到第 1 页，「重新开始」会重置变量并从封面重新放映。',
  );
  return p;
}

/** 创建“丝绸之路：一条路，连接东西方”互动课件模板项目（9 页，1920×1080） */
export function createSilkRoadTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildOriginPage(),
    buildRoutePage(),
    buildTimelinePage(),
    buildExchangePage(),
    buildPeoplePage(),
    buildMeaningPage(),
    buildQuizPage(),
    buildSummaryPage(),
  ];

  return makeProject({
    name: '丝绸之路：一条路，连接东西方',
    description: '历史课堂互动课件：9 页覆盖缘起、路线图、时间轴、交流清单、人物群像、丝路意义与随堂检测，采用敦煌沙色卷轴风，适合课堂投影互动。',
    templateId: 'silk-road',
    pages,
    variables: vars(
      ['silk_step', '0'],
      ['silk_match', ''],
      ['silk_quiz1', ''],
      ['silk_order', ''],
      ['silk_report', ''],
    ),
  });
}
