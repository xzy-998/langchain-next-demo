/**
 * 内置模板：丝绸之路：一条路，连接东西方
 * 历史课堂互动课件（30 页）。视觉语言：敦煌沙色与卷轴风——
 * 沙金 #E8D5B5 铺底、赭石 #8C4A2F 作印、青绿 #2A7F86 点睛，
 * 封面与小结用落日渐变与层叠沙丘，内容页用卷轴卡片、印章标签与古风衬线标题。
 * 页面结构：封面 → 缘起（翻转卡 + 热点）→ 核心路线图（地图热点 + 标签页）→
 * 张骞通西域与丝路开拓（出使历程步骤条 + 路线热点 + 驼队图示 + 翻转故事卡 + 排序 + 填空 + 计时器）→
 * 历史时间轴（步骤条 + 可展开事件卡）→ 交流清单（表格 + 翻转卡）→
 * 人物群像（人物翻转卡 + 连线配对）→ 丝路意义（数字滚动 + 雷达图 + 打字机）→
 * 随堂检测（选择题 + 60 秒计时器 + 拖拽排序 + 动态文本与条件分支）→
 * 文明互鉴与今日丝路（学习进度 + 物产配对 + 贸易量滑块与条件分支 + 选择题 + 古今对比表格 + 讨论与分层作业）→
 * 拓展研学（商旅与市井、技艺与艺术、丝路新篇三章共 19 页：驼队整装、沙鼠粮仓算术敲击、市集凑单交易、
 * 五城顺序连点、丝路生活、造纸术西传、驼队行程编程、敦煌乐舞连线、大事记排序、医学与天文、文明互鉴投票、
 * 驼铃到班列、守护遗产、限时闯关赛、丝路名片与研学复盘）→ 课堂小结（彩带 + 回顾）。
 * 全模板内置 2 张原创 SVG 图示与 2 段古风 WAV 提示音。
 */

import { SERIF_FONT } from '@/shared/palette';
import type { Action, ButtonNode, Page, Project, TextAlign, TextNode, VerticalAlign } from '@/shared/types';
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
  applyTemplateGameFeel, badge as gameBadge, pathNode,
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

/** 右上角页码（统一按“两位页码 / 30”显示） */
function pageNum(id: string, current: number, dark = false): TextNode {
  const label = `${String(current).padStart(2, '0')} / 30`;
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

/** 右上角任务/口诀提示条：初始隐藏，由按钮、快捷键或页面交互显示 */
function tipToast(id: string, name: string, text: string, x = 1240, y = 120, w = 560, h = 64) {
  return group(
    [
      shape('roundRect', {
        id: `${id}-bg`, name: `${name}底板`, x: 0, y: 0, width: w, height: h, radius: 18,
        fill: { type: 'linear', color: C.ochre, color2: C.ochreSoft, angle: 120, opacity: 0.97 },
        stroke: { color: C.goldBright, width: 1.5, opacity: 0.85 },
        shadow: darkShadow,
      }),
      icon({ id: `${id}-icon`, name: `${name}图标`, x: 16, y: (h - 32) / 2, width: 32, height: 32, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.1 }),
      txt(`${id}-text`, `${name}文字`, {
        x: 58, y: 6, w: w - 74, h: h - 12, text, size: 18, weight: 600, color: C.onDark, valign: 'middle', lh: 1.4, wrap: true,
      }),
    ],
    { id, name, x, y, width: w, height: h, visible: false },
  );
}

/** 贴近按钮或图示的小提示条：初始隐藏，由悬停、按住或快捷键显示 */
function miniTip(id: string, name: string, text: string, x: number, y: number, w: number, h = 48) {
  return group(
    [
      shape('roundRect', {
        id: `${id}-bg`, name: `${name}底板`, x: 0, y: 0, width: w, height: h, radius: 14,
        fill: { type: 'solid', color: C.ochreDeep, opacity: 0.94 },
        stroke: { color: C.goldBright, width: 1.5, opacity: 0.8 },
        shadow: { enabled: true, color: '#1C0D07', blur: 20, offsetX: 0, offsetY: 6, opacity: 0.3 },
      }),
      txt(`${id}-text`, `${name}文字`, {
        x: 14, y: 4, w: w - 28, h: h - 8, text, size: 17, weight: 600, color: C.onDark, valign: 'middle', lh: 1.35, wrap: true,
      }),
    ],
    { id, name, x, y, width: w, height: h, visible: false },
  );
}

// ---------------------------------------------------------------- 拓展研学通用卡片与提示

interface MissionCardSpec {
  id: string;
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  num: string;
  iconName: string;
  accent: string;
  tint: string;
  title: string;
  desc: string;
  pageTag: string;
  target: string;
  dark?: boolean;
  btnLabel?: string;
  btnText?: string;
}

/** 章节任务卡：序号 + 图标 + 标题 + 说明 + 页码提示 + 直达按钮（点击跳转到对应页面） */
function missionCard(spec: MissionCardSpec) {
  const id = spec.id;
  const fg = spec.dark ? C.onDark : C.ink;
  const sub = spec.dark ? C.onDarkSoft : C.body;
  const faint = spec.dark ? C.onDarkMuted : C.muted;
  const go = btn({
    id: `${id}-go`,
    name: `${spec.title} · 直达按钮`,
    x: 20,
    y: spec.h - 56,
    width: 132,
    height: 42,
    label: spec.btnLabel ?? '去挑战',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: spec.accent, hoverBackground: spec.accent, textColor: spec.btnText ?? C.onDark,
      fontSize: 19, fontWeight: 700, radius: 21, borderColor: spec.accent, borderWidth: 0, paddingX: 16,
    },
  });
  interact(go, 'click', [act.audio('asset-silk-chime', false), act.goto(spec.target)]);
  return group(
    [
      panel({
        id: `${id}-bg`, name: '任务卡底板', x: 0, y: 0, w: spec.w, h: spec.h, radius: 24,
        fill: spec.dark ? '#4A2718' : C.cream, fill2: spec.dark ? '#3B1E14' : C.creamAlt, angle: 150,
        stroke: spec.dark ? '#9A5C3B' : C.rule, shadow: !spec.dark,
      }),
      badge(`${id}-icon`, `任务图标 · ${spec.title}`, 20, 20, 46, spec.iconName, spec.accent, spec.tint, 14),
      txt(`${id}-num`, '任务序号', {
        x: spec.w - 80, y: 14, w: 58, h: 32, text: spec.num, serif: true, size: 22, weight: 700,
        color: spec.dark ? C.onDarkMuted : '#C1A77F', align: 'right', lh: 1.3, wrap: false,
      }),
      txt(`${id}-title`, '任务标题', {
        x: 78, y: 18, w: spec.w - 168, h: 44, text: spec.title, size: 26, weight: 700,
        color: fg, lh: 1.35, wrap: false,
      }),
      txt(`${id}-desc`, '任务说明', {
        x: 20, y: 74, w: spec.w - 40, h: spec.h - 140, text: spec.desc, size: 18, color: sub, lh: 1.55, wrap: true,
      }),
      txt(`${id}-tag`, '页码提示', {
        x: 164, y: spec.h - 56, w: spec.w - 184, h: 42, text: spec.pageTag, size: 16, color: faint,
        valign: 'middle', lh: 1.4, wrap: false,
      }),
      go,
    ],
    { id, name: spec.name ?? `任务卡 · ${spec.title}`, x: spec.x, y: spec.y, width: spec.w, height: spec.h },
  );
}

/** 底部操作提示（深色页使用浅色文字） */
function extHint(id: string, text: string, dark = false): TextNode {
  return txt(id, '操作提示', {
    x: 360, y: 930, w: 930, h: 34, text, size: 20, color: dark ? C.onDarkMuted : C.muted,
    valign: 'middle', lh: 1.4, wrap: false,
  });
}

// ================================================================ 01 封面
function buildCoverPage(): Page {
  const p = page(
    'silk-cover',
    '驼铃启程',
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
    id: 'cv-dune-far', name: '远处沙丘', x: 800, y: 700, width: 1140, height: 400,
    fill: { type: 'linear', color: '#C47A48', color2: '#A85B36', angle: 165, opacity: 0.96 },
  });
  const duneMid = shape('ellipse', {
    id: 'cv-dune-mid', name: '中层沙丘', x: 400, y: 766, width: 1540, height: 334,
    fill: { type: 'solid', color: '#8C4A2F' },
  });
  const duneLeft = shape('ellipse', {
    id: 'cv-dune-left', name: '近处沙丘 · 左', x: -20, y: 820, width: 1180, height: 280,
    fill: { type: 'solid', color: '#4A2216' },
  });
  const duneRight = shape('ellipse', {
    id: 'cv-dune-right', name: '近处沙丘 · 右', x: 1180, y: 780, width: 760, height: 320,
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
  const startPulse = animate(start, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(start, 'click', [act.audio('asset-silk-gong', false), act.next()]);
  interact(start, 'hoverEnter', [act.show('silk-cv-start-tip', 'fade')]);
  interact(start, 'hoverLeave', [act.hide('silk-cv-start-tip', 'fade')]);
  interact(start, 'pressDown', [act.show('silk-cv-start-tip', 'zoom'), act.play('cv-start', startPulse.id)]);
  interact(start, 'pressUp', [act.hide('silk-cv-start-tip', 'fade'), act.stop('cv-start', startPulse.id, true)]);
  const hint = txt('cv-hint', '操作提示', {
    x: 450, y: 740, w: 420, h: 38, text: '点击「启程」· 共 30 页', size: 20, color: C.onDarkMuted,
    valign: 'middle', lh: 1.4, wrap: false,
  });
  const num = pageNum('cv-num', 1, true);
  const cvMeta = txt('silk-cv-meta', '课程信息', {
    x: 138, y: 672, w: 700, h: 40, text: '敦煌沙色 · 卷轴风 · 共 30 页 · 含原创图示与古风提示音',
    size: 19, color: C.onDarkMuted, valign: 'middle', lh: 1.4, wrap: false,
  });
  const dblToast = tipToast('silk-cv-dbl-toast', '封面提示 · 双击标题', '古风锣声已响 · 双击「丝绸之路」标题可再次聆听，按 H 键切换本提示。');
  const startTip = miniTip('silk-cv-start-tip', '启程提示', '点击「启程」进入第 2 页：缘起 · 凿空西域', 450, 804, 460, 46);

  add(
    p, halo, sun, sunRing, duneFar, duneMid, duneLeft, duneRight,
    ...segs, ...dots, labelChangan, labelRome,
    k, rule, title, sub, desc, seal, start, hint, num, cvMeta, dblToast, startTip,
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

  interact(title, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-cv-dbl-toast', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-cv-dbl-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('silk-cv-dbl-toast', 'fade'),
    act.hide('silk-cv-start-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 1,
    opening: true,
    script: '同学们好！先看画面：落日下的沙丘上，一条金色路线从长安一路向西延伸到罗马。丝绸之路并不是一条固定的“公路”，而是连接东西方的多条陆上与海上通道的总称，也是物产、技术与文明交流的网络。本课共 30 页，大约 65 分钟。请一位同学说说：看到“丝绸之路”四个字，你最先想到什么？随后点击「启程」进入下一页。',
    goal: '用落日、沙丘与商路画面建立“丝绸之路是连接东西方的交流网络”的初步印象，激发学习兴趣。',
    points: [
      '丝绸之路不是一条固定的道路，而是陆上与海上多条通道的总称。',
      '主干线从长安出发，经河西走廊、西域、中亚与西亚，通向地中海。',
      '这条路上流动的不只有丝绸，还有物产、技术与文明。',
      '本课共 30 页，依次学习缘起、路线、张骞、时间轴、交流、人物、意义、检测、互鉴、商旅、技艺、新篇与小结。',
    ],
    question: '看到“丝绸之路”四个字，你最先想到什么？',
    answer: '引导学生说出丝绸、骆驼、沙漠、敦煌、长安、张骞等关键词，教师顺势指出这条路也是文明交流的网络。',
    operation: '点击「启程」进入下一页；鼠标移到按钮上会出现启程提示，双击「丝绸之路」标题或按 H 键可再次听到古风锣声，按 F 键进入全屏，点击空白画布收起提示。',
    transition: '带着“为什么会有这条路”的疑问，进入第 2 页「缘起：凿空西域」。',
    board: '板书：丝绸之路 = 陆上通道 + 海上通道 + 草原通道，以物产、技术与文明交流为纽带。',
  });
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
    id: 'or-deco-sun', name: '装饰落日', x: 1640, y: 20, width: 300, height: 300,
    fill: { type: 'solid', color: '#E8D2AC', opacity: 0.55 },
  });
  const decoDune = shape('ellipse', {
    id: 'or-deco-dune', name: '装饰沙丘', x: -20, y: 920, width: 720, height: 180,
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

  // 底部导航与隐藏提示
  const prev = prevNav('or-prev', [act.prev()]);
  const next = nextNav('or-next', '走上丝路', [act.next()]);
  const hint = footerHint('or-hint', '先翻看张骞卡片，再点热点了解时代背景；双击知识卡或按 H 键看补充知识');
  const extraNote = tipToast('silk-or-extra-note', '补充知识 · 持节不失', '小知识：张骞出使十三年，被匈奴扣留仍始终持汉节不失。');
  const nextTip = miniTip('silk-or-next-tip', '下一页提示', '下一站：第 3 页 核心路线图 · 先看三条丝路', 1390, 856, 410, 46);
  const bottomNote = txt('silk-or-bottom-note', '张骞出使小结', {
    x: 120, y: 858, w: 540, h: 40, text: '张骞两次出使西域，为丝绸之路的开通奠定了基础。',
    size: 17, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(
    p, decoSun, decoDune, k, num, title, leadText,
    zhangqianFlip, knowledge, ...causeCards, contextBand, takeaway, prev, next, hint,
    bottomNote, extraNote, nextTip,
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

  const orNextPulse = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(knowledge, 'doubleClick', [act.audio('asset-silk-chime', false), act.toggle('silk-or-extra-note', 'pop')]);
  interact(next, 'hoverEnter', [act.show('silk-or-next-tip', 'fade')]);
  interact(next, 'hoverLeave', [act.hide('silk-or-next-tip', 'fade')]);
  interact(next, 'pressDown', [act.play('or-next', orNextPulse.id)]);
  interact(next, 'pressUp', [act.stop('or-next', orNextPulse.id, true)]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-or-extra-note', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('silk-or-extra-note', 'fade'),
    act.hide('silk-or-next-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 3,
    script: '先翻看左侧「张骞 · 凿空之旅」卡片，了解他两次出使西域的经历与“凿空”的含义，并顺带说明“丝绸之路”一名由李希霍芬在 1877 年提出。再读右侧三条出使原因：抗击匈奴、联络诸国、了解西域，归纳出“军事安全 + 外交联盟 + 通道探索”的动机。依次点击三个热点，补充汉武帝、匈奴与西域的时代背景；双击左侧知识卡还能看到“持节不失”的补充知识。最后用底部一句话点明：张骞出使始于军事与外交，却意外打开了东西方交流的大门。',
    goal: '理解汉武帝时期开辟通往西域道路的时代背景与三重动机，认识张骞出使的历史起点。',
    points: [
      '匈奴控制河西走廊与西域，威胁汉朝边境，是汉朝经营西域必须面对的力量。',
      '汉武帝派张骞出使西域，最初目的是联络大月氏共击匈奴。',
      '“丝绸之路”一名由德国地理学家李希霍芬在 1877 年提出。',
      '张骞出使始于军事与外交，却意外打开了东西方交流的大门。',
    ],
    question: '汉武帝为什么要派张骞出使西域？请至少说出两条原因。',
    answer: '一是抗击匈奴、解除边患；二是联络大月氏等力量夹击匈奴；三是了解西域、寻找通往西域的道路、打通东西方交往的门户。',
    operation: '点击左侧翻转卡看正反面；依次点击背景带上的三个热点；双击「小知识」卡片或按 H 键可切换补充知识；鼠标移到「走上丝路」上会看到下一页提示，按住按钮会触发脉冲反馈；按 F 键全屏，点击空白画布收起提示。',
    transition: '明确了出使的缘由，接下来在地图上走一遍从长安到罗马的丝路主干道。',
    board: '板书：出使动机 = 抗击匈奴 + 联络诸国 + 了解西域。',
  });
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

  const mapTitle = txt('rt-map-title', '地图标题', {
    x: 32, y: 20, w: 580, h: 48, text: '陆上丝绸之路示意（非比例地图）', serif: true, size: 28, weight: 700,
    color: C.ochreDark, lh: 1.35, wrap: false,
  });

  const mapGroup = group(
    [
      panel({ id: 'rt-map-bg', name: '地图底板', x: 0, y: 0, w: 1060, h: 600, radius: 28, fill: '#FCF4E4', fill2: '#F2E3C8', angle: 150, stroke: '#D9C29B' }),
      shape('ellipse', { id: 'rt-map-deco-1', name: '地图装饰沙丘', x: 28, y: 470, width: 280, height: 92, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      shape('ellipse', { id: 'rt-map-deco-2', name: '地图装饰沙丘', x: 700, y: 480, width: 310, height: 96, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      mapTitle,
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
  const next = nextNav('rt-next', '走进张骞', [act.next()]);
  const hint = footerHint('rt-hint', '点击城市热点看说明，切换右侧标签比较三条丝路；双击地图标题或按 H 键看口诀');
  const cheatSheet = tipToast('silk-rt-cheat-sheet', '三条丝路口诀', '口诀：陆上走绿洲 · 海上借季风 · 草原过游牧；三条通道相互补充，织成交流网络。');
  const bottomNote = txt('silk-rt-bottom-note', '三条丝路小结', {
    x: 120, y: 864, w: 1680, h: 40, text: '三条丝路口诀：陆上走绿洲，海上借季风，草原过游牧；它们共同织成东西方交流的网络。',
    size: 19, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(p, k, num, title, leadText, mapGroup, routeTabs, prev, next, hint, bottomNote, cheatSheet);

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

  interact(mapTitle, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-rt-cheat-sheet', 'pop')]);
  interact(next, 'hoverEnter', [act.show('silk-rt-cheat-sheet', 'fade')]);
  interact(next, 'hoverLeave', [act.hide('silk-rt-cheat-sheet', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-rt-cheat-sheet', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-rt-cheat-sheet', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script: '先沿地图从长安出发，依次点击长安、敦煌、撒马尔罕、巴格达、罗马五个热点，了解各城市的朝代、地位与物产；强调这是一幅教学示意地图，城市位置与里程未按真实比例绘制。再切换右侧三个标签，比较陆上、海上与草原三条丝路的路线、贸易与特点。可以追问：为什么敦煌会成为“咽喉”？引导学生说出河西走廊西端、分南北两道、补给与佛教艺术交汇等原因。最后提醒学生：丝绸之路是多条通道组成的网络，而不是一条唯一的道路。',
    goal: '在地图上建立从长安到罗马的空间概念，理解陆上、海上与草原三条丝路共同构成交流网络。',
    points: [
      '陆上丝路以长安为起点，经河西走廊、西域、中亚、西亚到达地中海。',
      '敦煌是河西走廊西端的咽喉，商队在此补给并分南北两道。',
      '海上丝路借助季风与造船技术，宋元时期走向鼎盛。',
      '草原丝路是游牧民族常用的通道，与绿洲道、海上道相互补充。',
    ],
    question: '为什么敦煌会成为丝绸之路上的“咽喉”？',
    answer: '敦煌位于河西走廊西端，是玉门关与阳关的门户，商队在此补给休整，并由此分南北两道绕过塔克拉玛干沙漠，佛教艺术也沿此传入。',
    operation: '点击地图五个城市热点查看朝代、地位与物产；切换右侧「陆上丝路 / 海上丝路 / 草原丝路」标签比较三条路线；双击地图标题或按 H 键可显示三条丝路口诀；鼠标移到「走进张骞」也会显示口诀；按 F 键全屏，点击空白画布收起口诀。',
    transition: '路是怎么走通的？下一站进入第 4 页，跟随张骞的出使历程寻找答案。',
    board: '板书：陆上走绿洲 · 海上借季风 · 草原过游牧。',
  });
  return p;
}

// ================================================================ 04 张骞通西域
function buildZhangqianPage(): Page {
  const p = page(
    'silk-zhangqian',
    '张骞通西域与丝路开拓',
    { type: 'gradient', color: '#F7EFDD', color2: '#EAD8B7', angle: 160 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const k = kicker('silk-zq-kicker', '出使西域 · ZHANG QIAN');
  const num = pageNum('silk-zq-num', 4);
  const title = pageTitle('silk-zq-title', '张骞通西域与丝路开拓');
  const leadText = lead('silk-zq-lead', '沿出使历程读故事，点击地图热点与时间轴，完成事件排序和关键人物地名填空。');

  // 顶部：出使历程步骤条
  const expeditionStepper = stepper({
    id: 'silk-zq-stepper',
    name: '张骞出使历程步骤条',
    x: 120,
    y: 248,
    width: 1680,
    height: 136,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'silk_step2',
    steps: [
      { id: 'silk-zq-step-1', title: '前 138 年 · 初使西域', desc: '奉汉武帝之命从长安出发', icon: 'send' },
      { id: 'silk-zq-step-2', title: '被扣匈奴', desc: '扣留十余年，持节不失', icon: 'lock' },
      { id: 'silk-zq-step-3', title: '前 126 年 · 归汉复命', desc: '带回见闻，司马迁称“凿空”', icon: 'flag' },
      { id: 'silk-zq-step-4', title: '前 119 年 · 再使乌孙', desc: '副使分赴大宛、大月氏等国', icon: 'users' },
      { id: 'silk-zq-step-5', title: '前 60 年 · 西域都护', desc: '西域正式归属中央政权', icon: 'shield' },
    ],
    style: {
      accent: C.ochre, doneColor: C.teal, lineColor: '#D7BE96', titleColor: C.ink, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 19, descSize: 15, radius: 14,
    },
    shadow: cardShadow,
  });

  // 左列：出使路线热点图
  const mapPoints: Pt[] = [[66, 104], [170, 148], [268, 122], [348, 142]];
  const mapArrows = [
    routeArrow('silk-zq-route-1', '出使路线段 · 长安至匈奴', mapPoints[0], mapPoints[1], C.ochre, 4),
    routeArrow('silk-zq-route-2', '出使路线段 · 匈奴至大宛', mapPoints[1], mapPoints[2], C.ochre, 4),
    routeArrow('silk-zq-route-3', '出使路线段 · 大宛至大月氏', mapPoints[2], mapPoints[3], C.ochre, 4),
  ];
  const hsChangan = infoHotspot({
    id: 'silk-zq-hs-changan', name: '热点 · 长安起点', cx: mapPoints[0][0], cy: mapPoints[0][1], size: 38,
    label: '长安', color: '#B5402B', labelPosition: 'bottom', tipWidth: 300,
    tip: '【起点 · 前 138 年】张骞奉汉武帝之命从长安出发，带着联络大月氏共击匈奴的使命西行。',
  });
  const hsXiongnu = infoHotspot({
    id: 'silk-zq-hs-xiongnu', name: '热点 · 匈奴扣留', cx: mapPoints[1][0], cy: mapPoints[1][1], size: 38,
    label: '匈奴', color: '#D97A3A', labelPosition: 'bottom', tipWidth: 300,
    tip: '【被扣十余年】张骞途经匈奴控制区被扣留，单于令人看守并令其娶妻，但他始终持汉节不失。',
  });
  const hsDayuan = infoHotspot({
    id: 'silk-zq-hs-dayuan', name: '热点 · 大宛', cx: mapPoints[2][0], cy: mapPoints[2][1], size: 38,
    label: '大宛', color: C.teal, labelPosition: 'top', tipWidth: 300,
    tip: '【辗转抵达】张骞逃出后抵达大宛，大宛王派向导送他经康居前往大月氏。',
  });
  const hsYuezhi = infoHotspot({
    id: 'silk-zq-hs-yuezhi', name: '热点 · 大月氏', cx: mapPoints[3][0], cy: mapPoints[3][1], size: 38,
    label: '大月氏', color: '#B8841F', labelPosition: 'bottom', tipWidth: 300,
    tip: '【目的地】大月氏西迁已久、安居乐业，不愿再与匈奴为敌；张骞虽未结盟，却带回西域的详细见闻。',
  });
  const mapGroup = group(
    [
      panel({ id: 'silk-zq-map-bg', name: '出使路线底板', x: 0, y: 0, w: 405, h: 256, radius: 24, fill: '#FCF4E4', fill2: '#F2E3C8', angle: 150, stroke: '#D9C29B' }),
      txt('silk-zq-map-title', '出使路线标题', {
        x: 20, y: 10, w: 365, h: 34, text: '张骞出使路线 · 点击圆点', serif: true, size: 23, weight: 700,
        color: C.ochreDark, lh: 1.35, wrap: false,
      }),
      ...mapArrows,
      hsChangan, hsXiongnu, hsDayuan, hsYuezhi,
      txt('silk-zq-map-note', '出使路线说明', {
        x: 20, y: 216, w: 365, h: 28, text: '教学示意 · 圆点位置非真实比例', size: 16, color: C.muted,
        valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'silk-zq-map', name: '张骞出使路线热点图', x: 120, y: 398, width: 405, height: 256 },
  );

  // 左列下方：60 秒挑战计时器、提示音与驼队动画开关
  const challengeTimer = timer({
    id: 'silk-zq-timer', name: '排序挑战 60 秒倒计时', x: 120, y: 666, width: 405, height: 136,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请检查排序',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.ochre, fontSize: 44, radius: 22 },
    shadow: cardShadow,
  });
  const soundBtn = btn({
    id: 'silk-zq-sound-btn', name: '播放古风锣声按钮', x: 120, y: 808, width: 192, height: 50,
    label: '听古风锣声', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 20, fontWeight: 700, radius: 25, borderColor: C.ochre, borderWidth: 0, paddingX: 16,
    },
  });
  const caravanBtn = btn({
    id: 'silk-zq-caravan-btn', name: '驼队动画开关按钮', x: 326, y: 808, width: 199, height: 50,
    label: '驼队动画', icon: 'play', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
      fontSize: 20, fontWeight: 700, radius: 25, borderColor: C.teal, borderWidth: 0, paddingX: 16,
    },
  });
  const animState = txt('silk-zq-anim-state', '驼队动画状态', {
    x: 120, y: 860, w: 405, h: 26, text: '驼队行进：{{silk_caravan_state}}', size: 17, color: C.muted,
    valign: 'middle', lh: 1.4, wrap: false,
  });

  // 第二列：关键人物与地名填空
  const zqFill = fillBlank({
    id: 'silk-zq-fill', name: '张骞出使关键人物与地名填空', x: 545, y: 398, width: 405, height: 440,
    prefix: '关键人物与地名 · 填空',
    question: '公元前 138 年，____ 出使西域；公元前 60 年，设立 ____。',
    blanks: [
      { id: 'silk-zq-blank-1', label: '第 1 空 · 出使西域的使者是____', placeholder: '填人名', answers: ['张骞'], width: 140 },
      { id: 'silk-zq-blank-2', label: '第 2 空 · 前 60 年设立的机构是____', placeholder: '填机构', answers: ['西域都护', '西域都护府'], width: 160 },
    ],
    explanation: '公元前 138 年张骞出使西域，司马迁称其“凿空”；公元前 60 年西域都护设立，西域正式归属中央政权。',
    correctText: '全部填对！张骞与西域都护都记牢了。',
    wrongText: '还有空没填对，回到步骤条与地图里找找线索。',
    variableName: 'silk_blank',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F6EAD4', inputBorder: '#C9AE84', focusColor: C.ochre, accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 18, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  // 第三列：驼队插画与故事翻转卡
  const caravanImg = img({
    id: 'silk-zq-caravan-img', name: '丝路驼队与路线示意图',
    alt: '丝路驼队与路线示意图：长安、敦煌、撒马尔罕、罗马四座城市沿金色商路依次相连，三峰骆驼驮着丝绸在沙丘间向西行进',
    x: 970, y: 398, width: 405, height: 230, assetId: 'asset-silk-caravan', fit: 'contain', radius: 20,
    border: { color: '#FFFFFF', width: 0, opacity: 1 },
    shadow: cardShadow,
  });
  const zqFlip = flip({
    id: 'silk-zq-flip', name: '翻转卡片 · 张骞凿空西域', x: 970, y: 640, width: 405, height: 250,
    radius: 24, titleSize: 25, bodySize: 17, hint: '点击翻面',
    front: {
      title: '凿空 · 张骞的故事',
      body: '前 138 年，张骞奉命出使西域。\n被匈奴扣留十余年，持节不失。\n点击翻面，看这趟旅程的收获。',
      background: C.cream, color: C.ink, accent: C.ochre,
    },
    back: {
      title: '归汉复命 · 凿空西域',
      body: '带回西域山川、物产与城邦见闻。\n司马迁称其“凿空”，意为开通未知之路。\n此后汉与西域使者、商旅往来日频。',
      background: C.ochre, color: C.onDark, accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 第四列：大事排序
  const zqSort = sortable({
    id: 'silk-zq-sort', name: '拖拽排序 · 张骞出使与丝路开拓大事', x: 1395, y: 398, width: 405, height: 492,
    prompt: '按时间先后，把张骞出使与丝路开拓的事件排好',
    items: [
      { id: 'silk-zq-sort-1', text: '前 138 年 · 张骞初使西域' },
      { id: 'silk-zq-sort-2', text: '前 126 年 · 张骞归汉复命' },
      { id: 'silk-zq-sort-3', text: '前 119 年 · 张骞再使乌孙' },
      { id: 'silk-zq-sort-4', text: '前 60 年 · 西域都护设立' },
    ],
    correctOrder: ['silk-zq-sort-1', 'silk-zq-sort-2', 'silk-zq-sort-3', 'silk-zq-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'silk_sort2',
    explanation: '按时间：初使西域（前 138）→ 归汉复命（前 126）→ 再使乌孙（前 119）→ 西域都护（前 60）。',
    correctText: '排序正确！你已理清张骞出使的时间线。',
    wrongText: '顺序还不对，先比较四个事件的年份再调整。',
    style: {
      promptColor: C.ink, itemBg: C.cream, itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: '#F3E4C8', activeBorder: C.ochre, correctColor: '#1F8067', wrongColor: '#B3452E',
      accent: C.teal, fontSize: 18, radius: 14,
    },
    shadow: cardShadow,
  });

  const prev = prevNav('silk-zq-prev', [act.prev()]);
  const next = nextNav('silk-zq-next', '看历史长卷', [act.next()]);
  const hint = footerHint('silk-zq-hint', '先读步骤条与地图，再完成排序与填空，最后点击「看历史长卷」；按 H 键看任务提示');
  const fillHint = txt('silk-zq-fill-hint', '填空与排序提示', {
    x: 545, y: 846, w: 405, h: 40, text: '提示：排序与填空可独立作答，按 H 键看任务提示。',
    size: 16, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  // 隐藏提示与故事锦囊
  const enterTip = tipToast('silk-zq-enter-tip', '本页任务提示', '本页任务：读步骤条 → 点地图 → 排事件 → 填人物地名；双击驼队插画或按 1 键看故事锦囊。');
  const storyClose = btn({
    id: 'silk-zq-story-close', name: '收起故事按钮', x: 28, y: 210, width: 160, height: 44,
    label: '收起故事', icon: 'arrowUp', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.goldBright, hoverBackground: '#FFD995', textColor: '#3A1C12',
      fontSize: 19, fontWeight: 700, radius: 22, borderColor: C.goldBright, borderWidth: 0, paddingX: 18,
    },
  });
  const storyTip = group(
    [
      shape('roundRect', {
        id: 'silk-zq-story-tip-bg', name: '故事锦囊底板', x: 0, y: 0, width: 630, height: 272, radius: 24,
        fill: { type: 'linear', color: '#4A291A', color2: '#3A1F14', angle: 140, opacity: 0.98 },
        stroke: { color: '#B98454', width: 1.5, opacity: 0.95 },
        shadow: darkShadow,
      }),
      shape('rect', { id: 'silk-zq-story-tip-bar', name: '故事锦囊强调条', x: 26, y: 24, width: 6, height: 38, radius: 3, fill: { type: 'solid', color: C.goldBright } }),
      txt('silk-zq-story-tip-title', '故事锦囊标题', {
        x: 46, y: 18, w: 550, h: 48, text: '驼队小故事 · 持节不失', serif: true, size: 28, weight: 700,
        color: C.onDark, lh: 1.35, wrap: false,
      }),
      txt('silk-zq-story-tip-body', '故事锦囊正文', {
        x: 28, y: 74, w: 574, h: 128,
        text: '张骞在匈奴被扣十余年，娶妻生子却始终手持汉节。后来他逃出匈奴，经大宛、康居抵达大月氏；此行虽未结成同盟，却把西域的山川、物产与道路带回长安，后世称其“凿空”。',
        size: 20, color: C.onDarkSoft, lh: 1.6, wrap: true,
      }),
      storyClose,
    ],
    { id: 'silk-zq-story-tip', name: '故事锦囊 · 持节不失', x: 540, y: 420, width: 630, height: 272, visible: false },
  );
  const soundTip = miniTip('silk-zq-sound-tip', '锣声说明', '古风锣声：点击播放内嵌提示音，点空白停止', 120, 746, 405);
  const pressTip = miniTip('silk-zq-press-tip', '动画开关说明', '按住：播放驼队循环动画；松开即暂停复位', 120, 746, 405);
  const imgTip = miniTip('silk-zq-img-tip', '骆驼小知识', '小知识：骆驼耐旱耐沙，被称作“沙漠之舟”', 970, 574, 405);

  add(
    p, k, num, title, leadText, expeditionStepper,
    mapGroup, challengeTimer, soundBtn, caravanBtn, animState,
    zqFill, fillHint, caravanImg, zqFlip, zqSort,
    prev, next, hint,
    enterTip, storyTip, soundTip, pressTip, imgTip,
  );

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(expeditionStepper, 'riseIn', { startMode: 'delay', delay: 180, duration: 600 });
  animate(mapGroup, 'zoomIn', { startMode: 'delay', delay: 300, duration: 600 });
  animate(challengeTimer, 'riseIn', { startMode: 'delay', delay: 420, duration: 540 });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(caravanBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 480 });
  animate(animState, 'fadeIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(zqFill, 'riseIn', { startMode: 'delay', delay: 360, duration: 600 });
  animate(caravanImg, 'slideInRight', { startMode: 'delay', delay: 400, duration: 620 });
  animate(zqFlip, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(zqFlip, 'hoverLift', { trigger: 'hover' });
  animate(zqSort, 'slideInRight', { startMode: 'delay', delay: 460, duration: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });
  [hsChangan, hsXiongnu, hsDayuan, hsYuezhi].forEach((hs) =>
    animate(hs, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 420 }),
  );

  // 驼队循环动画与按钮脉冲使用 manual 片段，由动作播放与停止
  const caravanFloat = animate(caravanImg, 'float', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 2600 });
  const caravanPulse = animate(caravanBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });

  interact(storyClose, 'click', [act.hide('silk-zq-story-tip', 'fade')]);
  interact(soundBtn, 'click', [act.audio('asset-silk-gong', false)]);
  interact(soundBtn, 'hoverEnter', [act.show('silk-zq-sound-tip', 'fade')]);
  interact(soundBtn, 'hoverLeave', [act.hide('silk-zq-sound-tip', 'fade')]);
  interact(caravanBtn, 'click', [
    act.toggleVar('silk_caravan'),
    act.branch(
      when('silk_caravan', 'eq', 'true'),
      [
        act.setVar('silk_caravan_state', '行进中'),
        act.play('silk-zq-caravan-img', caravanFloat.id),
        act.audio('asset-silk-chime', false),
      ],
      [
        act.setVar('silk_caravan_state', '已暂停'),
        act.stop('silk-zq-caravan-img', caravanFloat.id, true),
      ],
    ),
  ]);
  interact(caravanBtn, 'pressDown', [
    act.show('silk-zq-press-tip', 'zoom'),
    act.play('silk-zq-caravan-btn', caravanPulse.id),
    act.audio('asset-silk-chime', false),
  ]);
  interact(caravanBtn, 'pressUp', [
    act.hide('silk-zq-press-tip', 'fade'),
    act.stop('silk-zq-caravan-btn', caravanPulse.id, true),
  ]);
  interact(caravanImg, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-zq-story-tip', 'pop')]);
  interact(caravanImg, 'hoverEnter', [act.show('silk-zq-img-tip', 'fade')]);
  interact(caravanImg, 'hoverLeave', [act.hide('silk-zq-img-tip', 'fade')]);

  interact(p, 'pageEnter', [
    act.setVar('silk_expedition', '0'),
    act.setVar('silk_caravan', 'false'),
    act.setVar('silk_caravan_state', '未开启'),
    act.wait(600),
    act.show('silk-zq-enter-tip', 'rise'),
  ]);
  interact(p, 'pageLeave', [act.setVar('silk_expedition', 'done')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-zq-enter-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.toggle('silk-zq-story-tip', 'pop')], { key: '1' });
  interact(p, 'backgroundClick', [
    act.hide('silk-zq-story-tip', 'fade'),
    act.hide('silk-zq-sound-tip', 'fade'),
    act.hide('silk-zq-press-tip', 'fade'),
    act.hide('silk-zq-img-tip', 'fade'),
    act.hide('silk-zq-enter-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 3,
    script: '先从上方的出使历程步骤条读起：公元前 138 年张骞奉汉武帝之命初使西域，途中被匈奴扣留十余年，却始终持节不失；公元前 126 年归汉复命，带回对西域的详细见闻，司马迁称之为“凿空”；公元前 119 年再使乌孙，副使分赴大宛、大月氏等国；公元前 60 年西域都护设立，西域正式归属中央政权，丝绸之路随之走向繁荣。接着点击左下角路线图上的四个热点，了解长安、匈奴、大宛与大月氏的经历；再双击右侧驼队插画或按数字键 1，打开“持节不失”的故事锦囊。完成后拖动右上事件卡按时间排序，并在中间填空卡中写出张骞与西域都护；可点倒计时器开展 60 秒挑战。',
    goal: '借助步骤条、地图热点与故事卡，梳理张骞两次出使西域的历程，理解“凿空”与西域都护设立的意义。',
    points: [
      '公元前 138 年张骞初使西域，历尽艰险，前后十三年。',
      '“凿空”指开通了汉朝通往西域的道路，此后使者与商旅往来日频。',
      '公元前 119 年再使乌孙，副使分赴大宛、大月氏等国。',
      '公元前 60 年西域都护设立，标志西域正式归属中央政权。',
    ],
    question: '为什么司马迁把张骞出使西域称为“凿空”？',
    answer: '因为张骞第一次打通了汉朝与西域之间的正式联系，带回了西域的山川、物产与城邦信息，让此前未知的西方世界变得清晰，为丝绸之路的开通奠定了基础。',
    operation: '点击步骤条切换节点；点击地图圆点看热点说明；双击驼队插画或按 1 键打开故事锦囊；点「听古风锣声」播放提示音，点「驼队动画」或按住它控制循环动画；右侧排序与中间填空可独立作答；按 F 键全屏、按 H 键切换任务提示，点击空白画布收起所有提示。',
    transition: '张骞的凿空只是起点，接下来沿第 5 页「历史时间轴」纵览两千年丝路。',
    board: '板书：前 138 初使 → 前 126 归汉 → 前 119 再使 → 前 60 西域都护。',
  });
  return p;
}

// ================================================================ 05 历史时间轴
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
  const num = pageNum('tl-num', 5);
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
  const hint = footerHint('tl-hint', '沿步骤条看节点，点击「展开详情」展开三张事件卡；双击标题或按 H 键看时间轴口诀');
  const tlCheat = tipToast('silk-tl-cheat-sheet', '时间轴口诀', '口诀：凿空·都护·班超·玄奘·海路·波罗·申遗；前 60 年西域都护设立，西域正式归属中央。');
  const summaryNote = txt('silk-tl-summary-note', '时间轴小结', {
    x: 120, y: 844, w: 1680, h: 48,
    text: '时间轴提示：前 60 年西域都护设立，西域正式归属中央政权；2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产。',
    size: 20, color: C.body, valign: 'middle', lh: 1.5, wrap: false,
  });

  add(p, decoRing, k, num, title, leadText, timelineStepper, ...frontCards, ...detailCards, prev, next, hint, summaryNote, tlCheat);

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

  interact(title, 'doubleClick', [act.audio('asset-silk-chime', false), act.toggle('silk-tl-cheat-sheet', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-tl-cheat-sheet', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-tl-cheat-sheet', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '沿横向时间轴快速梳理七个节点：张骞出使西域、西域都护设立、班超经营西域、玄奘西行、宋元海路、马可·波罗来华、2014 年联合申遗。请学生先观察步骤条的图标与年份，再说说哪一步标志着西域正式纳入汉朝管辖（公元前 60 年西域都护设立）。随后点击下方三张事件卡的「展开详情」，重点讲张骞、玄奘、马可·波罗三人的贡献；读完后点击「收起详情」回到摘要卡。时间轴步骤可点击，方便课堂快速定位。',
    goal: '沿时间轴把握丝绸之路两千余年的发展脉络，知道西域都护、玄奘西行、马可·波罗与联合申遗等关键节点。',
    points: [
      '公元前 60 年西域都护设立，西域正式归属中央政权。',
      '东汉班超经营西域三十余年，派甘英出使大秦。',
      '唐代玄奘西行求法，口述《大唐西域记》。',
      '2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产。',
    ],
    question: '哪一步标志着西域正式纳入汉朝管辖？它出现在哪一年？',
    answer: '公元前 60 年西域都护设立，标志着西域正式归属中央政权。',
    operation: '点击时间轴步骤条可切换节点；点击三张事件卡的「展开详情」查看详情，点「收起详情」返回；双击页面标题或按 H 键可显示时间轴口诀；按 F 键全屏，点击空白画布收起口诀。',
    transition: '了解了丝路的千年脉络，接下来看看丝绸之路上到底交换了哪些物产。',
    board: '板书：凿空（前 138）→ 都护（前 60）→ 班超（东汉）→ 玄奘（唐）→ 海路（宋元）→ 波罗（元）→ 申遗（2014）。',
  });
  return p;
}

// ================================================================ 06 交流清单
function buildExchangePage(): Page {
  const p = page(
    'silk-exchange',
    '交流清单',
    { type: 'gradient', color: '#F8F0E0', color2: '#EEDFC4', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeInOutCubic' },
  );

  const k = kicker('ex-kicker', '交流清单 · EXCHANGE');
  const num = pageNum('ex-num', 6);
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
  const hint = footerHint('ex-hint', '先读表格，再翻卡片与对照下方的“物产之外”；双击表格或按 H 键看双向交流提示');
  const exToast = tipToast('silk-ex-tip-toast', '双向交流提示', '交流不是单行道：丝绸、瓷器、茶叶、造纸术西传；香料、玻璃、良马、乐舞东来，宗教与科技也沿途传播。');
  const mnemonic = txt('silk-ex-mnemonic', '双向交流口诀', {
    x: 120, y: 864, w: 1680, h: 40, text: '记忆口诀：东去丝绸瓷器茶与纸，西来香料玻璃马和舞；宗教、艺术与科技也同行。',
    size: 19, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(p, k, num, title, leadText, exchangeTable, tableNote, beyondBand, influenceFlip, flowCard, prev, next, hint, mnemonic, exToast);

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

  interact(exchangeTable, 'doubleClick', [act.audio('asset-silk-chime', false), act.toggle('silk-ex-tip-toast', 'pop')]);
  interact(next, 'hoverEnter', [act.show('silk-ex-tip-toast', 'fade')]);
  interact(next, 'hoverLeave', [act.hide('silk-ex-tip-toast', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-ex-tip-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-ex-tip-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先读表格：东方输出以丝绸、瓷器、茶叶、造纸术为代表，西方传入包括香料、玻璃、良马与乐舞；提醒学生表格是教学归纳，真实往来常常是双向并存的。点击右侧翻转卡核对“交流不是单行道”，再看下方三个小板块：宗教东传、乐舞交融、造纸术西传。可以追问：如果没有丝绸之路，我们今天的生活会缺少什么？引导学生从饮食、服饰、艺术与书写等角度举例。',
    goal: '通过表格与翻转卡认识丝路上物产、技术与文化的双向流动，打破“丝绸只是从东方流向西方”的单向印象。',
    points: [
      '东方输出：丝绸、瓷器、茶叶与造纸术；造纸术经中亚传向欧洲。',
      '西方传入：香料、玻璃、良马与乐舞，丰富了汉唐的日常生活。',
      '物产之外，宗教、艺术与科技也沿途传播，佛教经西域传入中国。',
      '表格为教学归纳，真实往来往往双向并存。',
    ],
    question: '如果没有丝绸之路，我们今天的生活会缺少什么？',
    answer: '例如饮食中会缺少葡萄、胡萝卜与多种香料；服饰与器物中会缺少丝绸与玻璃器皿；艺术中会缺少胡旋舞、琵琶等乐舞；书写上造纸术的传播也会不同。',
    operation: '先读左侧表格与表格说明；点击右侧翻转卡查看“交流不是单行道”；双击表格或按 H 键显示双向交流提示；鼠标移到「看人物群像」也会显示提示；按 F 键全屏，点击空白画布收起提示。',
    transition: '物产与文化交流的背后，是一代代行者。接下来认识丝路上的四位人物。',
    board: '板书：东 → 西：丝绸 · 瓷器 · 茶叶 · 造纸术；西 → 东：香料 · 玻璃 · 良马 · 乐舞。',
  });
  return p;
}

// ================================================================ 07 人物群像
function buildPeoplePage(): Page {
  const p = page(
    'silk-people',
    '人物群像',
    { type: 'gradient', color: '#F7EFDE', color2: '#EBD8B6', angle: 160 },
    { type: 'flip', duration: 520, easing: 'easeInOutCubic' },
  );

  const k = kicker('pp-kicker', '人物群像 · PEOPLE');
  const num = pageNum('pp-num', 7);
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
    correctText: '驼铃连线全对！',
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
  const hint = footerHint('pp-hint', '翻开人物卡读故事，再把人物与事迹配对；双击标题或按 H 键看提示');
  const ppToast = tipToast('silk-pp-tip-toast', '人物群像提示', '先翻人物卡读故事，再把人物与主要事迹一一连线配对；配对结果会写入变量 silk_match。');
  const keywords = txt('silk-pp-keywords', '人物关键词', {
    x: 360, y: 876, w: 1120, h: 30, text: '人物关键词：张骞凿空 · 班超经营 · 玄奘求法 · 波罗行纪',
    size: 18, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(p, k, num, title, leadText, ...personCards, personMatch, prev, next, hint, keywords, ppToast);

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

  interact(title, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-pp-tip-toast', 'pop')]);
  interact(next, 'hoverEnter', [act.show('silk-pp-tip-toast', 'fade')]);
  interact(next, 'hoverLeave', [act.hide('silk-pp-tip-toast', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-pp-tip-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-pp-tip-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '请学生依次点击四张人物卡翻面，读出每个人物的时代、事迹与关键词：张骞凿空西域、班超经营西域三十余年并派甘英出使大秦、玄奘西行天竺求法并口述《大唐西域记》、马可·波罗来华游历并留下《马可·波罗行纪》。再完成右侧连线配对，把人物与主要事迹一一对应；配对结果会写入变量 silk_match，方便课堂检查。最后请两位同学各用一句话介绍一位人物，其他同学补充。',
    goal: '认识丝路上四位代表人物的时代与贡献，理解个人行动在文明交流中的作用。',
    points: [
      '张骞：两次出使西域，被称为“凿空”。',
      '班超：投笔从戎，经营西域三十余年，派甘英出使大秦。',
      '玄奘：西行天竺求法，往返十七年，口述《大唐西域记》。',
      '马可·波罗：元代来华游历十七年，留下东方行纪。',
    ],
    question: '四位人物中，谁的行动让你印象最深？为什么？',
    answer: '开放回答，引导学生结合人物所处的时代、遇到的困难与对丝路交流的贡献来说明理由。',
    operation: '依次点击四张人物卡翻面阅读；在右侧「丝路人物 / 主要事迹」配对区先点左侧人物再点右侧事迹，完成后点检查；双击页面标题或按 H 键显示提示；按 F 键全屏，点击空白画布收起提示。',
    transition: '这些行者让丝路保持活力。接下来从经济、文化、科技与外交四个维度总结丝路的意义。',
    board: '板书：张骞凿空 · 班超经营 · 玄奘求法 · 波罗行纪。',
  });
  return p;
}

// ================================================================ 08 丝路意义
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
    id: 'mn-deco-dune', name: '装饰沙丘', x: -20, y: 920, width: 700, height: 180,
    fill: { type: 'solid', color: '#E5D0AC', opacity: 0.5 },
  });

  const k = kicker('mn-kicker', '丝路意义 · WHY IT MATTERS');
  const num = pageNum('mn-num', 8);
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
  const hint = footerHint('mn-hint', '数字与雷达图均为概数或教学示意，重点在理解丝路的四重影响；按 H 键看读图口诀');
  const mnToast = tipToast('silk-mn-tip-toast', '读图提示', '读图口诀：先看峰值，再比差距，最后联系史实解释；数字与雷达图均为教学示意，不是精确统计。');
  const chartNote = txt('silk-mn-chart-note', '读图提示说明', {
    x: 780, y: 870, w: 1020, h: 36, text: '读图提示：数字与雷达图均为教学示意，重点在理解经济、文化、科技、外交四重影响。',
    size: 18, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  add(p, decoCircle, decoDune, k, num, title, leadText, ...statCards, radar, ...impactCards, quoteBand, quoteText, prev, next, hint, chartNote, mnToast);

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

  const mnNextPulse = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(statCards[0], 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-mn-tip-toast', 'pop')]);
  interact(next, 'pressDown', [act.play('mn-next', mnNextPulse.id)]);
  interact(next, 'pressUp', [act.stop('mn-next', mnNextPulse.id, true)]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-mn-tip-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-mn-tip-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script: '先看三张数字卡：丝路主干线东西跨度约 7000 公里、从张骞出使至今约 2000 余年、沿线连通数十个政权与城邦——这些数字均为概数、教学示意，不是精确统计。再看左侧雷达图，它用四维交流强度示意汉代与唐宋在经济贸易、文化交流、科技传播、外交往来上的不同侧重，同样为教学示意数据。接着读右侧四条影响卡片，归纳经济、文化、科技与外交四个层面，最后齐读底部金句。还可以补充：1877 年德国地理学家李希霍芬在《中国》中首次提出“丝绸之路”这一名称。',
    goal: '从经济贸易、文化交流、科技传播、外交往来四个维度理解丝绸之路对东西方文明的深远影响。',
    points: [
      '丝路主干线东西跨度约 7000 公里，沿线连通数十个政权与城邦（概数）。',
      '经济上沿线绿洲城市因商路而繁荣，丝绸、瓷器、香料与良马往来不绝。',
      '文化上佛教、祆教、景教与伊斯兰教沿路传播，音乐舞蹈绘画相互影响。',
      '科技上造纸术西传，印度数学与天文知识经阿拉伯传向欧洲。',
    ],
    question: '雷达图中，汉代与唐宋在哪个维度的侧重最不同？请结合史实说一说。',
    answer: '唐宋在文化交流与科技传播上的示意值更高，可从唐代玄奘西行、胡旋舞流行、宋元海路繁荣、造纸术西传等史实说明；汉代则在开辟通道与外交往来上起步更突出。强调图中数据为教学示意。',
    operation: '先看数字滚动卡片；观察左侧四维雷达图；读右侧四张影响卡；双击第一张数字卡或按 H 键显示读图口诀；按住「进入随堂检测」会触发按钮脉冲；按 F 键全屏，点击空白画布收起提示。',
    transition: '学到这里，检验一下收获吧——进入第 9 页「随堂检测」。',
    board: '板书：丝路意义 = 经济贸易 + 文化交流 + 科技传播 + 外交往来。',
  });
  return p;
}

// ================================================================ 09 随堂检测
function buildQuizPage(): Page {
  const p = page(
    'silk-quiz',
    '丝路小考',
    { type: 'gradient', color: '#F7EFDE', color2: '#ECDCBE', angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const k = kicker('qz-kicker', '丝路小考 · SILK QUIZ');
  const num = pageNum('qz-num', 9);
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
  const next = nextNav('qz-next', '看文明互鉴', [act.next()]);
  const hint = footerHint('qz-hint', '完成后点击「看文明互鉴」，继续今日丝路的学习；双击空白可收起提示，按 H 键看答题技巧');
  const qzToast = tipToast('silk-qz-tip-toast', '答题技巧提示', '答题技巧：先看题干里的时间词，再排除朝代不符的选项；排序题先找最早与最晚的事件。');
  const studyTip = txt('silk-qz-study-tip', '作答小贴士', {
    x: 1376, y: 806, w: 424, h: 86,
    text: '作答小贴士：选择题先看时间词，排序题先确定最早与最晚的事件；点「生成学习报告」会先等待 500 毫秒，再按结果分支给出反馈。',
    size: 18, color: C.muted, lh: 1.55, wrap: true,
  });

  add(p, k, num, title, leadText, quizNode, orderNode, quizTimer, reportCard, reportBtn, resetBtn, sideHint, studyTip, prev, next, hint, qzToast);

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

  const reportPulse = animate(reportBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(reportBtn, 'hoverEnter', [act.show('silk-qz-tip-toast', 'fade')]);
  interact(reportBtn, 'hoverLeave', [act.hide('silk-qz-tip-toast', 'fade')]);
  interact(reportBtn, 'pressDown', [act.play('qz-report-btn', reportPulse.id)]);
  interact(reportBtn, 'pressUp', [act.stop('qz-report-btn', reportPulse.id, true)]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-qz-tip-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-qz-tip-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script: '请学生独立完成左侧选择题与中间排序题，可点击右上角计时器开始 60 秒倒计时。选择题答案为 A：公元前 138 年张骞出使西域，司马迁称之为“凿空”，为丝绸之路开通奠定基础；若选 B、C、D，要提醒学生注意事件发生的时代。排序题正确顺序为：张骞出使西域（前 138 年）→ 西域都护设立（前 60 年）→ 玄奘西行求法（629 年）→ 马可·波罗来华（1275 年）。完成后点击「生成学习报告」，系统会先等待 500 毫秒，再用条件分支根据答题结果给出反馈；点「重置本页作答」可清空变量并重新开始。',
    goal: '检测对本课核心知识的掌握情况，能准确判断丝路开通的关键事件并梳理大事年表顺序。',
    points: [
      '丝绸之路开通的基础是张骞出使西域，司马迁称其“凿空”。',
      '大事年表顺序：张骞出使（前 138）→ 西域都护（前 60）→ 玄奘西行（629）→ 马可·波罗来华（1275）。',
      '学习报告使用 wait 等待与条件分支，按选择题结果给出不同反馈。',
      '重置本页作答会清空变量并重建本页，便于重新检测。',
    ],
    question: '为丝绸之路的开通奠定基础的是哪一事件？为什么？',
    answer: '张骞出使西域。他打通了汉朝与西域的联系，带回西域见闻，此后使者与商旅往来日益频繁，丝绸之路逐渐开通。',
    operation: '完成左侧选择题（即时判分）与中间拖拽排序；点右上角计时器开始 60 秒倒计时；点「生成学习报告」查看分支反馈；点「重置本页作答」清空变量并重置；鼠标移到「生成学习报告」或按 H 键显示答题技巧；按住按钮会触发脉冲；按 F 键全屏，点击空白画布收起提示。',
    transition: '检测完成，带着已经掌握的知识，进入第 10 页看看丝路如何走向今天。',
    board: '板书：前 138 张骞凿空 → 前 60 西域都护 → 629 玄奘西行 → 1275 波罗来华。',
  });
  return p;
}

// ================================================================ 10 文明互鉴与今日丝路
function buildCivilizationPage(): Page {
  const p = page(
    'silk-civilization',
    '文明互鉴与今日丝路',
    { type: 'gradient', color: '#F8F0DF', color2: '#EDDDBF', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const k = kicker('silk-civ-kicker', '文明互鉴 · TODAY & TOMORROW');
  const num = pageNum('silk-civ-num', 10);
  const title = pageTitle('silk-civ-title', '文明互鉴：从驼铃古道到今日丝路');
  const leadText = lead('silk-civ-lead', '拖动贸易量滑块，完成物产连线与检测，再用表格对比古今丝路，谈谈文明互鉴。');

  // 第一列：长安与罗马图示、学习进度、讨论与分层作业
  const civImage = img({
    id: 'silk-civ-image', name: '长安与罗马物产交流示意图',
    alt: '长安与罗马物产交流示意图：左侧长安城楼与右侧罗马斗兽场之间，丝绸、瓷器、造纸术西传，香料、玻璃、良马、乐舞东来，中央印章写着文明互鉴',
    x: 120, y: 246, width: 405, height: 180, assetId: 'asset-silk-cities', fit: 'contain', radius: 20,
    border: { color: '#FFFFFF', width: 0, opacity: 1 },
    shadow: cardShadow,
  });
  const imageCaption = txt('silk-civ-image-caption', '图示说明', {
    x: 120, y: 430, w: 405, h: 22, text: '长安与罗马 · 物产与技术的双向流动',
    size: 16, color: C.muted, valign: 'middle', lh: 1.35, wrap: false,
  });
  const progressNode = progress({
    id: 'silk-civ-progress', name: '本页学习进度条', x: 20, y: 54, width: 365, height: 24, value: 85,
    orientation: 'horizontal', trackColor: C.track, fillColor: C.ochre, fillColor2: C.gold, radius: 12,
    showLabel: true, labelColor: C.ink, fontSize: 16, labelPosition: 'right',
  });
  const progressCard = group(
    [
      panel({ id: 'silk-civ-progress-bg', name: '学习进度底板', x: 0, y: 0, w: 405, h: 118, radius: 22 }),
      badge('silk-civ-progress-icon', '进度图标', 20, 10, 32, 'target', C.ochre, '#F4E3D2', 10),
      txt('silk-civ-progress-title', '学习进度标题', {
        x: 60, y: 10, w: 150, h: 34, text: '学习进度', size: 22, weight: 700, color: C.ink, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('silk-civ-points', '知识打卡动态文本', {
        x: 200, y: 12, w: 185, h: 30, text: '知识打卡：{{silk_points}} 次', size: 18, weight: 600, color: C.ochreDark,
        align: 'right', valign: 'middle', lh: 1.4, wrap: false,
      }),
      progressNode,
      txt('silk-civ-progress-note', '进度说明', {
        x: 20, y: 84, w: 365, h: 26, text: '完成本页四项任务 · 进度条自动填充', size: 16, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'silk-civ-progress-card', name: '学习进度卡片', x: 120, y: 458, width: 405, height: 118 },
  );
  const pointBtn = btn({
    id: 'silk-civ-point-btn', name: '知识打卡按钮', x: 20, y: 248, width: 170, height: 44,
    label: '知识打卡 +1', icon: 'star', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 18, fontWeight: 700, radius: 22, borderColor: C.ochre, borderWidth: 0, paddingX: 14,
    },
  });
  const backBtn = btn({
    id: 'silk-civ-back-btn', name: '回到路线图按钮', x: 202, y: 248, width: 183, height: 44,
    label: '回到路线图', icon: 'back', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 18, fontWeight: 600, radius: 22, borderColor: '#C9AE84', borderWidth: 2, paddingX: 12,
    },
  });
  const discussCard = group(
    [
      panel({ id: 'silk-civ-discuss-bg', name: '讨论与作业底板', x: 0, y: 0, w: 405, h: 306, radius: 24 }),
      badge('silk-civ-discuss-icon', '讨论图标', 20, 12, 36, 'message', C.teal, C.tealPale, 11),
      txt('silk-civ-discuss-title', '讨论与作业标题', {
        x: 66, y: 12, w: 310, h: 36, text: '讨论与分层作业', size: 23, weight: 700, color: C.ink, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('silk-civ-discuss-text', '讨论题', {
        x: 20, y: 54, w: 365, h: 60, text: '讨论：如果没有丝绸之路，我们今天的生活会缺少什么？',
        size: 19, weight: 600, color: C.tealDark, lh: 1.5, wrap: true,
      }),
      txt('silk-civ-hw-title', '分层作业标题', {
        x: 20, y: 118, w: 365, h: 28, text: '分层作业', size: 19, weight: 700, color: C.ochre, lh: 1.4, wrap: false,
      }),
      txt('silk-civ-hw-1', '基础作业', {
        x: 20, y: 148, w: 365, h: 26, text: '基础：整理 3 种物产沿丝路传播的路线。', size: 17, color: C.body, lh: 1.4, wrap: false,
      }),
      txt('silk-civ-hw-2', '提升作业', {
        x: 20, y: 176, w: 365, h: 26, text: '提升：比较古代丝路与中欧班列的不同。', size: 17, color: C.body, lh: 1.4, wrap: false,
      }),
      txt('silk-civ-hw-3', '拓展作业', {
        x: 20, y: 204, w: 365, h: 26, text: '拓展：为“一带一路”写一句宣传语。', size: 17, color: C.body, lh: 1.4, wrap: false,
      }),
      pointBtn, backBtn,
    ],
    { id: 'silk-civ-discuss', name: '讨论与分层作业卡片', x: 120, y: 584, width: 405, height: 306 },
  );

  // 第二列：物产与产地配对
  const civMatch = matching({
    id: 'silk-civ-match', name: '物产与产地连线配对', x: 545, y: 246, width: 405, height: 644,
    prompt: '连一连：把物产与主要产地配对',
    leftTitle: '物产', rightTitle: '产地',
    pairs: [
      { id: 'silk-civ-pair-1', left: '丝绸', right: '中国 · 长安' },
      { id: 'silk-civ-pair-2', left: '葡萄与苜蓿', right: '西域 · 大宛' },
      { id: 'silk-civ-pair-3', left: '香料', right: '南亚与东南亚' },
      { id: 'silk-civ-pair-4', left: '玻璃器皿', right: '地中海 · 罗马' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'silk_match2',
    explanation: '丝绸产自中国；葡萄与苜蓿来自西域；香料多来自南亚与东南亚；玻璃器皿是地中海地区的特产。',
    correctText: '配对正确！物产与产地一一对应。',
    wrongText: '还有配对不对，想想它们最早来自哪里。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#F2E2C6', correctColor: '#1F8067', wrongColor: '#B3452E', accent: C.teal,
      fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  // 第三列：检测选择题与反馈按钮
  const civQuiz = quiz({
    id: 'silk-civ-quiz', name: '文明互鉴选择题 · 一带一路倡议', x: 970, y: 246, width: 405, height: 580,
    prefix: '文明互鉴 · 检测',
    question: '共建“一带一路”倡议大约在哪一年提出？',
    options: [
      { id: 'silk-civ-opt-a', text: '2013 年', correct: true },
      { id: 'silk-civ-opt-b', text: '1949 年', correct: false },
      { id: 'silk-civ-opt-c', text: '1978 年', correct: false },
      { id: 'silk-civ-opt-d', text: '2001 年', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'silk_quiz2',
    explanation: '2013 年提出共建“一带一路”倡议，秉持共商、共建、共享原则。',
    correctText: '回答正确！2013 年提出共建“一带一路”倡议。',
    wrongText: '再想一想：这一倡议提出于 21 世纪 10 年代。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 21, questionSize: 26, radius: 20,
    },
    shadow: cardShadow,
  });
  const checkBtn = btn({
    id: 'silk-civ-check-btn', name: '查看检测反馈按钮', x: 970, y: 836, width: 405, height: 46,
    label: '查看检测反馈', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
      fontSize: 20, fontWeight: 700, radius: 23, borderColor: C.teal, borderWidth: 0, paddingX: 20,
    },
  });

  // 第四列：古今对比表格与贸易量滑块卡
  const civTable = table({
    id: 'silk-civ-table', name: '古今丝路对比表格', x: 1395, y: 246, width: 405, height: 300,
    columns: ['维度', '古代丝路', '今日丝路'],
    rows: [
      ['交通', '驼队与驿站', '中欧班列·海运'],
      ['货物', '丝绸·瓷器·香料', '机电与农产品'],
      ['交流', '宗教·艺术·科技', '经贸·教育与科技'],
      ['机制', '西域都护·市舶', '共建“一带一路”'],
      ['精神', '开放包容', '共商共建共享'],
    ],
    columnWeights: [0.72, 1.32, 1.45],
    style: {
      headerBg: C.ochre, headerColor: C.onDark, rowBg: C.cream, altRowBg: C.creamAlt,
      borderColor: '#DCC6A2', borderWidth: 1.5, textColor: C.ink,
      fontSize: 15, headerFontSize: 17, paddingX: 10, rowHeight: 51, headerHeight: 44,
      radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const tradeSlider = slider({
    id: 'silk-civ-slider', name: '年度贸易量滑块', x: 20, y: 50, width: 365, height: 104,
    label: '年度贸易量', min: 0, max: 100, step: 5, value: 40, unit: '万吨', decimals: 0,
    showValue: true, variableName: 'silk_trade', syncFromVariable: true,
    trackColor: C.track, fillColor: C.ochre, thumbColor: C.gold, textColor: C.ink, fontSize: 19,
  });
  const tradeReadout = txt('silk-civ-readout', '贸易量动态读数', {
    x: 20, y: 160, w: 365, h: 30, text: '当前贸易量：{{silk_trade}} 万吨', size: 22, weight: 700, color: C.tealDark,
    valign: 'middle', lh: 1.35, wrap: false,
  });
  const tradeLevel = txt('silk-civ-trade-level', '运输方式建议动态文本', {
    x: 20, y: 196, w: 365, h: 74,
    text: '{{silk_trade_level|拖动滑块后点击「判断运输方式」，查看运输建议。}}',
    size: 18, color: C.body, lh: 1.5, wrap: true,
  });
  const tradeBtn = btn({
    id: 'silk-civ-trade-btn', name: '判断运输方式按钮', x: 20, y: 278, width: 365, height: 44,
    label: '判断运输方式', icon: 'send', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 20, fontWeight: 700, radius: 22, borderColor: C.ochre, borderWidth: 0, paddingX: 18,
    },
  });
  const tradeCard = group(
    [
      panel({ id: 'silk-civ-trade-bg', name: '贸易量模拟底板', x: 0, y: 0, w: 405, h: 332, radius: 24 }),
      txt('silk-civ-trade-title', '贸易量模拟标题', {
        x: 20, y: 12, w: 365, h: 34, text: '贸易量模拟 · 拖动滑块', size: 23, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      tradeSlider,
      tradeReadout,
      tradeLevel,
      tradeBtn,
    ],
    { id: 'silk-civ-trade-card', name: '贸易量模拟卡片', x: 1395, y: 558, width: 405, height: 332 },
  );

  const prev = prevNav('silk-civ-prev', [act.prev()]);
  const next = nextNav('silk-civ-next', '进入商旅篇', [act.next()]);
  const hint = footerHint('silk-civ-hint', '拖滑块看建议，完成连线与检测后点击「进入商旅篇」；按 H 键看提示，按 1 / 2 可跳页');

  // 隐藏提示与检测反馈
  const enterTip = tipToast('silk-civ-enter-tip', '本页任务提示', '本页任务：看图示 → 拖滑块 → 连线 → 做检测 → 填表格；按 1 / 2 可跳页，按 H 键看提示。');
  const feedbackToast = group(
    [
      shape('roundRect', {
        id: 'silk-civ-feedback-bg', name: '检测反馈底板', x: 0, y: 0, width: 560, height: 76, radius: 18,
        fill: { type: 'linear', color: C.tealDark, color2: C.teal, angle: 120, opacity: 0.97 },
        stroke: { color: C.goldBright, width: 1.5, opacity: 0.85 },
        shadow: darkShadow,
      }),
      icon({ id: 'silk-civ-feedback-icon', name: '检测反馈图标', x: 16, y: 22, width: 32, height: 32, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.1 }),
      txt('silk-civ-feedback-text', '检测反馈动态文本', {
        x: 60, y: 8, w: 484, h: 60, text: '{{civ_feedback}}', size: 19, weight: 600, color: C.onDark, valign: 'middle', lh: 1.45, wrap: true,
      }),
    ],
    { id: 'silk-civ-feedback-toast', name: '检测反馈提示条', x: 1240, y: 116, width: 560, height: 76, visible: false },
  );
  const tradeTip = miniTip('silk-civ-trade-tip', '滑块提示', '提示：先拖滑块，再点按钮按贸易量给建议', 1395, 490, 405);

  add(
    p, k, num, title, leadText,
    civImage, imageCaption, progressCard, discussCard,
    civMatch, civQuiz, checkBtn,
    civTable, tradeCard,
    prev, next, hint,
    enterTip, feedbackToast, tradeTip,
  );

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(civImage, 'zoomIn', { startMode: 'delay', delay: 180, duration: 600 });
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(progressNode, 'barFill', { startMode: 'delay', delay: 560, duration: 1200 });
  animate(discussCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(civMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 640 });
  animate(civQuiz, 'zoomIn', { startMode: 'delay', delay: 360, duration: 620 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 620, duration: 480 });
  animate(civTable, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(tradeCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 780, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  const tradePulse = animate(tradeBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(tradeBtn, 'click', [
    act.setVar('silk_trade_level', '正在判断运输方式…'),
    act.wait(300),
    act.branch(
      when('silk_trade', 'gte', '60'),
      [
        act.setVar('silk_trade_level', '贸易量较大：适合班列与海运联运，运量大、成本更低。'),
        act.audio('asset-silk-chime', false),
      ],
      [
        act.setVar('silk_trade_level', '贸易量较小：驼队或小型商队即可承担，调度更灵活。'),
        act.audio('asset-silk-gong', false),
      ],
    ),
  ]);
  interact(tradeBtn, 'hoverEnter', [act.show('silk-civ-trade-tip', 'fade')]);
  interact(tradeBtn, 'hoverLeave', [act.hide('silk-civ-trade-tip', 'fade')]);
  interact(tradeBtn, 'pressDown', [act.play('silk-civ-trade-btn', tradePulse.id)]);
  interact(tradeBtn, 'pressUp', [act.stop('silk-civ-trade-btn', tradePulse.id, true)]);

  interact(checkBtn, 'click', [
    act.hide('silk-civ-enter-tip', 'fade'),
    act.setVar('civ_feedback', '正在读取你的作答…'),
    act.wait(250),
    act.branch(
      when('silk_quiz2', 'eq', 'correct'),
      [
        act.setVar('civ_feedback', '回答正确！共建“一带一路”倡议于 2013 年提出，秉持共商、共建、共享原则。'),
        act.audio('asset-silk-chime', false),
        act.show('silk-civ-feedback-toast', 'pop'),
      ],
      [
        act.branch(
          when('silk_quiz2', 'eq', 'wrong'),
          [
            act.setVar('civ_feedback', '再想一想：倡议提出于 2013 年，可从“丝绸之路经济带”与“21 世纪海上丝绸之路”记起。'),
            act.audio('asset-silk-gong', false),
            act.show('silk-civ-feedback-toast', 'pop'),
          ],
          [
            act.setVar('civ_feedback', '还没有作答：请先完成上方选择题，再点击「查看检测反馈」。'),
            act.show('silk-civ-feedback-toast', 'rise'),
          ],
        ),
      ],
    ),
  ]);
  interact(pointBtn, 'click', [act.addVar('silk_points', '1'), act.audio('asset-silk-chime', false)]);
  interact(backBtn, 'click', [act.goto('silk-route')]);
  interact(civImage, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('silk-civ-enter-tip', 'pop')]);

  interact(p, 'pageEnter', [
    act.hide('silk-civ-feedback-toast', 'none'),
    act.setVar('silk_quiz2', ''),
    act.setVar('silk_trade', '40'),
    act.setVar('silk_trade_level', ''),
    act.setVar('civ_feedback', ''),
    act.wait(400),
    act.show('silk-civ-enter-tip', 'rise'),
  ]);
  interact(p, 'pageLeave', [act.setVar('silk_civ_done', 'yes')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.hide('silk-civ-feedback-toast', 'fade'), act.toggle('silk-civ-enter-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('silk-route')], { key: '1' });
  interact(p, 'keyDown', [act.goto('silk-summary')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('silk-civ-enter-tip', 'fade'),
    act.hide('silk-civ-feedback-toast', 'fade'),
    act.hide('silk-civ-trade-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 3,
    script: '先看左上角图示：一边是长安城楼，一边是罗马斗兽场，中间的“文明互鉴”印章提醒我们，丝绸、瓷器、造纸术西传，香料、玻璃、良马与乐舞东来。左侧学习进度条与“知识打卡”记录课堂完成度。接着拖动“年度贸易量”滑块，动态文本会实时显示数值；点击「判断运输方式」，系统用条件分支按贸易量给出班列海运或驼队的建议。中间把丝绸、葡萄与苜蓿、香料、玻璃器皿与产地一一连线；右侧选择题检测“一带一路”倡议提出的时间（2013 年），完成后点「查看检测反馈」查看分支反馈。再用右上表格对比古今丝路在交通、货物、交流、机制与精神上的不同。最后组织讨论：如果没有丝绸之路，我们今天的生活会缺少什么？并布置分层作业，需要回看路线图时点击「回到路线图」或按数字键 1，按数字键 2 可直接进入课堂小结。',
    goal: '从物产交流走向文明互鉴，认识古代丝路与今日“一带一路”的联系，并在对比、检测与讨论中形成自己的理解。',
    points: [
      '丝绸、瓷器、茶叶与造纸术西传；香料、玻璃、良马与乐舞东来，交流是双向的。',
      '拖动滑块观察贸易量变化，运输方式会随规模不同而变化。',
      '2013 年提出共建“一带一路”倡议，秉持共商、共建、共享原则。',
      '古今丝路在交通、货物、交流、机制与精神上一脉相承又各有发展。',
    ],
    question: '如果没有丝绸之路，我们今天的生活会缺少什么？',
    answer: '可以从饮食（葡萄、香料、胡萝卜等）、服饰与器物（玻璃器皿、丝绸）、艺术（胡旋舞、琵琶）以及书写（造纸术西传）等角度举例，说明交流让生活更丰富。',
    operation: '拖动滑块后点「判断运输方式」；点「知识打卡 +1」累计打卡次数；完成连线与选择题后点「查看检测反馈」；点「回到路线图」返回第 3 页；按 F 键全屏，按 H 键切换任务提示，按 1 / 2 键快速跳页，点击空白画布收起提示并停止声音。',
    transition: '带着对文明互鉴的理解，进入第 11 页「商旅与市井」，跟着一支驼队出发。',
    board: '板书：物产双向流动 + 技术西传 + 文化互鉴 = 文明因交流而多彩，因互鉴而丰富。',
  });
  return p;
}

// ================================================================ 11 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'silk-summary',
    '丝路回望',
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
    id: 'sm-deco-dune-1', name: '装饰沙丘 · 远', x: -20, y: 880, width: 1500, height: 220,
    fill: { type: 'solid', color: '#5A2B1C', opacity: 0.85 },
  });
  const decoDuneNear = shape('ellipse', {
    id: 'sm-deco-dune-2', name: '装饰沙丘 · 近', x: 900, y: 900, width: 1040, height: 200,
    fill: { type: 'solid', color: '#3A1B12', opacity: 0.9 },
  });

  const k = txt('sm-kicker', '栏目眉标', {
    x: 120, y: 66, w: 760, h: 40, text: '丝路回望 · SILK NOTES', size: 21, weight: 700,
    color: C.goldBright, ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
  const num = pageNum('sm-num', 30, true);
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
  const returnBadge = tipToast('silk-sm-return-badge', '打卡成功提示', '你已完成第 10 页文明互鉴任务，打卡成功！按 H 键可切换本提示。');
  const recap = txt('silk-sm-recap', '学习路线回顾', {
    x: 240, y: 846, w: 1440, h: 44,
    text: '学习路线回顾：缘起 → 路线 → 张骞 → 时间轴 → 交流 → 人物 → 意义 → 检测 → 互鉴 → 商旅 → 技艺 → 新篇 → 小结',
    size: 19, color: C.onDarkMuted, align: 'center', valign: 'middle', lh: 1.4, wrap: false,
  });

  add(
    p, confetti, decoSun, decoDuneFar, decoDuneNear,
    k, num, title, leadText, ...summaryCards, quote, taskBand, recap, replay, backCover, restart, hint,
    returnBadge,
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

  const replayPulse = animate(replay, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(replay, 'pressDown', [act.play('sm-replay', replayPulse.id)]);
  interact(replay, 'pressUp', [act.stop('sm-replay', replayPulse.id, true)]);
  interact(quote, 'doubleClick', [act.audio('asset-silk-gong', false)]);
  interact(p, 'pageEnter', [act.show('silk-sm-return-badge', 'pop')], { condition: when('silk_civ_done', 'eq', 'yes') });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('silk-sm-return-badge', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('silk-sm-return-badge', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '对照四张卡片收束全课：丝路是贯通东西的商路，交流是双向奔赴的，文明因互鉴而丰富，2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产，更说明它是一份活着的文化遗产。请学生合上笔记，用一句话复述“丝绸之路为什么重要”。最后布置课后小任务：任选一种物产，查一查它怎样沿丝绸之路传播，下节课分享。「再走一遍」回到第 3 页路线图，「回到封面」回到第 1 页，「重新开始」会重置变量并从封面重新放映。如果学生完成了第 10 页文明互鉴任务，进入本页还会出现打卡成功提示。',
    goal: '回顾全课四条核心收获，用一句话概括丝绸之路的历史意义，并明确课后任务。',
    points: [
      '丝路是贯通东西的商路，绿洲、草原与海洋共同织成交通网络。',
      '交流双向奔赴：物产、技术与宗教艺术相互影响。',
      '2014 年“丝绸之路：长安—天山廊道的路网”列入世界遗产。',
      '丝路精神延续至今，与“一带一路”倡议一脉相承。',
    ],
    question: '合上笔记，用一句话说说“丝绸之路为什么重要”。',
    answer: '开放答案，例如：它让东西方的物产、技术与文明彼此相遇，推动了沿线城市与文化的繁荣，也留下了今天仍在延续的交流网络。',
    operation: '「再走一遍」回到第 3 页路线图；「回到封面」返回第 1 页；「重新开始」重置变量并从封面重新放映；双击金句可听古风锣声，按住「再走一遍」会触发脉冲；按 F 键全屏，按 H 键切换打卡提示，点击空白画布收起提示。',
    transition: '课后请完成小任务：任选一种物产，查一查它沿丝路传播的故事，下节课分享。',
    board: '板书：贯通东西的商路 · 双向奔赴的交流 · 文明互鉴的走廊 · 活着的文化遗产。',
  });
  return p;
}

// ================================================================ 11 第五章 · 商旅与市井
function buildExtCh5Page(): Page {
  const p = page(
    'silk-ext-ch5',
    '章节 · 商旅与市井',
    { type: 'gradient', color: '#2E1710', color2: '#7A3D25', angle: 150 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );

  const decoSun = shape('ellipse', {
    id: 'x11-deco-sun', name: '章节装饰落日', x: 1480, y: 28, width: 360, height: 360,
    fill: { type: 'linear', color: '#F2C879', color2: '#D96B38', angle: 140, opacity: 0.24 },
  });
  const bigNum = txt('x11-big-num', '章节大序号', {
    x: 1380, y: 96, w: 420, h: 260, text: '05', serif: true, size: 190, weight: 900,
    color: C.goldBright, align: 'right', valign: 'middle', lh: 1.1, ls: 4, wrap: false,
  });
  bigNum.opacity = 0.32;

  const k = txt('x11-kicker', '栏目眉标', {
    x: 120, y: 66, w: 900, h: 40, text: '第五章 · 商旅与市井', size: 21, weight: 700,
    color: C.goldBright, ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
  const num = pageNum('x11-num', 11, true);
  const title = txt('x11-title', '页面标题', {
    x: 120, y: 112, w: 1180, h: 82, text: '驼铃响起：商队怎样穿行沙海？', serif: true, size: 54, weight: 800,
    color: C.onDark, lh: 1.24, wrap: true,
  });
  const leadText = txt('x11-lead', '引导语', {
    x: 122, y: 196, w: 1240, h: 42, text: '本章跟着一支商队出发：整装、算粮、赶集、认路，体验丝路商旅的一天。',
    size: 22, color: C.onDarkSoft, lh: 1.45, wrap: false,
  });
  const hsGuide = hotspot({
    id: 'x11-hs-guide', name: '热点 · 章节导览', x: 1574, y: 214, width: 52, height: 52,
    label: '章节导览', tip: '第五章「商旅与市井」共 5 页：第 12 页整装出发 → 第 13 页粮仓算术 → 第 14 页市集交易 → 第 15 页重走丝路 → 第 16 页丝路生活。点一点，看看商队的一天。',
    color: C.goldBright, labelColor: C.onDark, labelPosition: 'bottom', pulse: true, tipWidth: 400,
  });

  // 左列：悬念翻转卡 + 本章目标
  const flipCard = flip({
    id: 'x11-flip-guess',
    name: '翻转卡片 · 驼队最怕什么',
    x: 120,
    y: 252,
    width: 520,
    height: 360,
    radius: 26,
    titleSize: 30,
    bodySize: 20,
    hint: '点击翻面',
    front: {
      title: '猜一猜 · 驼队最怕什么？',
      body: '商队带着丝绸与瓷器走进沙漠。\n比黄金更珍贵的，是水、方向与补给。\n点击翻面，看看商旅的三件“保命符”。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '水 · 方向 · 补给',
      body: '水与粮：按日程备足水囊与干粮；\n方向：夜观星斗、日看太阳，沿绿洲与烽燧前行；\n补给：在阳关、玉门关与绿洲驿站歇脚。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: darkShadow,
  });
  const goalPanel = group(
    [
      panel({ id: 'x11-goal-bg', name: '章节目标底板', x: 0, y: 0, w: 520, h: 256, radius: 24 }),
      badge('x11-goal-icon', '章节目标图标', 20, 16, 40, 'target', C.ochre, '#F4E3D2', 12),
      txt('x11-goal-title', '章节目标标题', {
        x: 68, y: 14, w: 340, h: 40, text: '本章目标', size: 24, weight: 700, color: C.ink, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('x11-goal-1', '目标一', {
        x: 24, y: 64, w: 472, h: 34, text: '① 说出驼队穿越沙漠要做的准备；', size: 18, color: C.body, lh: 1.5, wrap: false,
      }),
      txt('x11-goal-2', '目标二', {
        x: 24, y: 98, w: 472, h: 34, text: '② 用算术与凑单解决补给与交易问题；', size: 18, color: C.body, lh: 1.5, wrap: false,
      }),
      txt('x11-goal-3', '目标三', {
        x: 24, y: 132, w: 472, h: 34, text: '③ 按顺序复述陆上丝路五座主要城市。', size: 18, color: C.body, lh: 1.5, wrap: false,
      }),
      (() => {
        const b = btn({
          id: 'x11-goal-btn', name: '查看任务清单按钮', x: 20, y: 192, width: 250, height: 48,
          label: '查看任务清单', icon: 'list', iconPosition: 'left', hoverEffect: 'lift',
          style: {
            background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
            fontSize: 19, fontWeight: 700, radius: 24, borderColor: C.ochre, borderWidth: 0, paddingX: 16,
          },
        });
        interact(b, 'click', [act.toggle('x11-tip', 'pop')]);
        return b;
      })(),
    ],
    { id: 'x11-goal', name: '本章目标卡片', x: 120, y: 628, width: 520, height: 256 },
  );

  // 右侧：四张任务卡
  const missionCards = [
    missionCard({
      id: 'x11-m1', x: 680, y: 252, w: 540, h: 236, num: '01', iconName: 'briefcase',
      accent: '#D97A3A', tint: '#FBE7D2', title: '整装出发',
      desc: '驼队要带什么？点开三张装备卡，完成行囊点验与情境判断。',
      pageTag: '第 12 页 · 驼队整装', target: 'silk-ext-caravan', dark: true,
    }),
    missionCard({
      id: 'x11-m2', x: 1240, y: 252, w: 540, h: 236, num: '02', iconName: 'target',
      accent: '#2A7F86', tint: C.tealPale, title: '粮仓算术',
      desc: '先算 2 × 3 + 1，再按结果敲击沙鼠，凑齐驼队的粮袋。',
      pageTag: '第 13 页 · 沙鼠粮仓', target: 'silk-ext-whack', dark: true,
    }),
    missionCard({
      id: 'x11-m3', x: 680, y: 506, w: 540, h: 236, num: '03', iconName: 'star',
      accent: '#C9662F', tint: '#FBE7D2', title: '市集交易',
      desc: '用 10 枚银币凑单采购西域好物，货款正好才能成交。',
      pageTag: '第 14 页 · 丝路市集', target: 'silk-ext-market', dark: true,
    }),
    missionCard({
      id: 'x11-m4', x: 1240, y: 506, w: 540, h: 236, num: '04', iconName: 'globe',
      accent: '#D9A94E', tint: '#F6E8CC', title: '重走丝路',
      desc: '打乱位置的五座城，按西行顺序依次点亮，打通商路。',
      pageTag: '第 15 页 · 路线闯关', target: 'silk-ext-route-game', dark: true, btnText: '#3A1C12',
    }),
  ];

  const archive = group(
    [
      shape('roundRect', {
        id: 'x11-archive-bg', name: '商旅小档案底板', x: 0, y: 0, width: 1100, height: 124, radius: 20,
        fill: { type: 'linear', color: '#3A1E14', color2: '#2E1710', angle: 150, opacity: 0.96 },
        stroke: { color: '#9A5C3B', width: 1.5, opacity: 0.95 },
      }),
      icon({ id: 'x11-archive-icon', name: '小档案图标', x: 20, y: 18, width: 36, height: 36, icon: 'book', color: C.goldBright, strokeWidth: 2 }),
      txt('x11-archive-text', '商旅小档案', {
        x: 66, y: 14, w: 1010, h: 96,
        text: '商旅小档案：商队常结伴而行，由数十峰骆驼与数名商旅组成，沿途依靠绿洲、驿站与关隘补给。他们把丝绸、瓷器与茶叶带向西方，把香料、玻璃与良马带回东方。',
        size: 19, color: C.onDarkSoft, valign: 'middle', lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x11-archive', name: '商旅小档案条', x: 680, y: 760, width: 1100, height: 124 },
  );

  const prev = prevNav('x11-prev', [act.prev()]);
  const next = nextNav('x11-next', '整装出发', [act.next()]);
  const hint = extHint('x11-hint', '翻卡片猜一猜，点「05」看章节导览，或用任务卡按钮直达；按 H 键看任务清单', true);
  const taskToast = tipToast('x11-tip', '本章任务清单', '本章任务：第 12 页 整装出发 → 第 13 页 粮仓算术 → 第 14 页 市集交易 → 第 15 页 路线闯关 → 第 16 页 丝路生活，完成后进入第六章「技艺与艺术」。', 680, 764, 1100, 108);

  add(
    p, decoSun, bigNum, k, num, title, leadText, hsGuide, flipCard, goalPanel,
    ...missionCards, archive, prev, next, hint, taskToast,
  );

  animate(decoSun, 'breathe', { startMode: 'delay', delay: 0, duration: 2600 });
  animate(bigNum, 'fadeIn', { startMode: 'delay', delay: 0, duration: 700 });
  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(hsGuide, 'zoomIn', { startMode: 'delay', delay: 260, duration: 520 });
  animate(flipCard, 'zoomIn', { startMode: 'delay', delay: 220, duration: 600 });
  animate(goalPanel, 'riseIn', { startMode: 'delay', delay: 340, duration: 560 });
  missionCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 60, duration: 560 }));
  animate(archive, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(title, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('x11-tip', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x11-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x11-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第五章「商旅与市井」。先请学生翻看左侧翻转卡，猜一猜驼队进沙漠最怕缺什么，再翻面归纳“水、方向、补给”三件保命符；接着读“本章目标”与右侧四张任务卡，明确本章要完成四件事：第 12 页整装出发、第 13 页粮仓算术、第 14 页市集交易、第 15 页重走丝路，最后在第 16 页走进丝路生活。可点一下金色“05”旁的热点看章节导览，或按 H 键查看任务清单。讲清商队是结伴而行的：数十峰骆驼、数名商旅，沿途依靠绿洲、驿站与关隘补给。',
    goal: '明确第五章的学习任务与章节路线，初步建立对丝路商旅日常生活的画面感与好奇心。',
    points: [
      '本章共 5 页：整装出发 → 粮仓算术 → 市集交易 → 重走丝路 → 丝路生活。',
      '驼队穿越沙漠的三件“保命符”：水与粮、方向与星象、补给与防护。',
      '商队结伴而行，由骆驼、商旅与货物组成，沿途依靠绿洲、驿站与关隘补给。',
      '商旅带来的是双向流动：丝绸、瓷器、茶叶西去，香料、玻璃、良马东来。',
    ],
    question: '如果让你跟着驼队进沙漠，行囊里最不能少的三样东西是什么？',
    answer: '水与粮、辨别方向的工具或星象知识、以及沿途绿洲与驿站的补给安排；也可补充防寒、防沙与照看货物的准备。',
    operation: '点击左侧翻转卡翻面；点击「05」旁热点看章节导览；点击右侧任务卡上的「去挑战」直达对应页面；点「查看任务清单」或按 H 键切换任务清单；按 F 键全屏；点击空白画布收起提示并停止声音。',
    transition: '先进入第 12 页「驼队出发前」，看看商队的行囊里到底装了些什么。',
    board: '板书：商旅日常 = 整装 + 算粮 + 赶集 + 认路；保命符 = 水 · 方向 · 补给。',
  });
  return p;
}

// ================================================================ 12 驼队整装
function buildExtCaravanPage(): Page {
  const p = page(
    'silk-ext-caravan',
    '驼队整装',
    { type: 'gradient', color: '#F8F0DF', color2: '#EBD9BB', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const decoDune = shape('ellipse', {
    id: 'x12-deco-dune', name: '装饰沙丘', x: 0, y: 920, width: 480, height: 140,
    fill: { type: 'solid', color: '#E3CEAA', opacity: 0.6 },
  });

  const k = kicker('x12-kicker', '商旅篇 · 驼队整装');
  const num = pageNum('x12-num', 12);
  const title = pageTitle('x12-title', '驼队出发前：行囊里要装些什么？');
  const leadText = lead('x12-lead', '先看驼队插画与翻转卡，再点开三张装备卡热点，最后完成情境选择题，帮驼队把行囊点验齐全。');

  // 左列：驼队插画 + 翻转卡
  const caravanImg = img({
    id: 'x12-image', name: '丝路驼队与路线示意图',
    alt: '丝路驼队与路线示意图：长安、敦煌、撒马尔罕、罗马四座城市沿商路相连，三峰骆驼驮着货物在沙丘间西行',
    x: 120, y: 248, width: 560, height: 322, assetId: 'asset-silk-caravan', fit: 'contain', radius: 22,
    border: { color: '#FFFFFF', width: 0, opacity: 1 },
    shadow: cardShadow,
  });
  const imageCaption = txt('x12-image-caption', '图示说明', {
    x: 120, y: 574, w: 560, h: 28, text: '丝路驼队 · 自长安西行（原创教学示意图）', size: 17, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });
  const flipCard = flip({
    id: 'x12-flip-camel',
    name: '翻转卡片 · 沙漠之舟',
    x: 120,
    y: 606,
    width: 560,
    height: 280,
    radius: 24,
    titleSize: 28,
    bodySize: 19,
    hint: '点击翻面',
    front: {
      title: '猜一猜：谁驮着货物走完全程？',
      body: '它能在缺水少食的沙漠里连续行走多日，\n还能驮着上百公斤的货物翻越沙丘。\n点击翻面，认识这位“沙漠之舟”。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '骆驼 · 沙漠之舟',
      body: '耐渴耐热，驼峰储存脂肪，一次饮水可坚持多日；\n可负重百余公斤，是商队穿越沙漠的主力。\n商人常以骆驼数量衡量商队的规模。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 中列：三张装备卡 + 热点
  const equipment = [
    {
      key: 'water',
      title: '水与粮',
      iconName: 'leaf',
      accent: C.teal,
      tint: C.tealPale,
      desc: '沙漠中绿洲与水源稀少，水囊、干粮与骆驼草料要按日程备足。',
      tip: '【水与粮】商队多在清晨与傍晚赶路，避开正午高温；水囊、干粮与草料要按每日行程计算。水源与补给点决定了商队每天走多远。',
    },
    {
      key: 'guide',
      title: '方向与星象',
      iconName: 'sun',
      accent: C.sunset,
      tint: '#FBE7D2',
      desc: '白天看太阳定方位，夜晚靠星斗辨方向，沿绿洲与烽燧前行。',
      tip: '【方向与星象】白昼借太阳、夜晚观北极星辨别方向；绿洲、关隘与烽燧也是重要路标。敦煌的玉门关与阳关，就是出西域的门户。',
    },
    {
      key: 'guard',
      title: '货物与防护',
      iconName: 'shield',
      accent: C.ochre,
      tint: '#F4E3D2',
      desc: '丝绸与瓷器分驮装载、轻拿轻放；带上火种与盾，防夜寒与沙狼。',
      tip: '【货物与防护】易碎的瓷器常用稻草或布帛包裹，丝绸装入驼袋；商队结伴而行，携带火种、水囊与简单兵器，在驿站休整补给。',
    },
  ];

  const equipmentCards = equipment.map((item, i) => {
    const id = `x12-eq-${item.key}`;
    const y = 248 + i * 186;
    return group(
      [
        panel({ id: `${id}-bg`, name: '装备卡底板', x: 0, y: 0, w: 540, h: 170, radius: 24 }),
        badge(`${id}-icon`, `装备图标 · ${item.title}`, 20, 18, 46, item.iconName, item.accent, item.tint, 14),
        txt(`${id}-title`, '装备标题', {
          x: 80, y: 18, w: 360, h: 46, text: item.title, size: 26, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`${id}-desc`, '装备说明', {
          x: 20, y: 74, w: 390, h: 84, text: item.desc, size: 18, color: C.body, lh: 1.55, wrap: true,
        }),
      ],
      { id, name: `装备卡 · ${item.title}`, x: 720, y, width: 540, height: 170 },
    );
  });
  const equipmentHotspots = equipment.map((item, i) =>
    infoHotspot({
      id: `x12-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 1216, cy: 248 + i * 186 + 118, size: 50,
      label: '细节', color: item.accent, labelPosition: 'left', tipWidth: 340, tip: item.tip,
    }),
  );

  // 右列：情境选择题 + 行囊点验按钮 + 动态文本
  const packQuiz = quiz({
    id: 'x12-quiz-pack',
    name: '情境选择题 · 出发前的准备',
    x: 1320,
    y: 248,
    width: 480,
    height: 432,
    prefix: '情境判断 · 第 12 页',
    question: '商队要穿越塔克拉玛干沙漠，出发前最该先确认什么？',
    options: [
      { id: 'x12-opt-a', text: '水源、路线与补给的日程', correct: true },
      { id: 'x12-opt-b', text: '丝绸在长安的售价', correct: false },
      { id: 'x12-opt-c', text: '罗马皇帝的名字', correct: false },
      { id: 'x12-opt-d', text: '沿途城市的城门高度', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_pack',
    explanation: '进入沙漠前，必须先确认水源、路线与每日补给；丝绸价格与沿途见闻都无法替代水与方向。',
    correctText: '判断正确！水、路线与补给是穿越沙漠的前提。',
    wrongText: '再想一想：在沙漠里，什么东西一旦缺少就无法继续前行？',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });
  const packBtn = btn({
    id: 'x12-pack-btn', name: '点验行囊按钮', x: 1320, y: 696, width: 480, height: 56,
    label: '点验行囊', icon: 'briefcase', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
      fontSize: 23, fontWeight: 700, radius: 28, borderColor: C.teal, borderWidth: 0, paddingX: 22,
    },
  });
  const packMsgPanel = group(
    [
      panel({ id: 'x12-pack-msg-bg', name: '行囊点验底板', x: 0, y: 0, w: 480, h: 122, radius: 22 }),
      icon({ id: 'x12-pack-msg-icon', name: '行囊点验图标', x: 18, y: 18, width: 34, height: 34, icon: 'lightbulb', color: C.ochre, strokeWidth: 2.1 }),
      txt('x12-pack-msg', '行囊点验动态文本', {
        x: 62, y: 12, w: 400, h: 98,
        text: '{{silk_pack_msg|点击「点验行囊」，看看驼队带齐了什么。}}',
        size: 18, color: C.body, valign: 'middle', lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x12-pack-card', name: '行囊点验卡片', x: 1320, y: 766, width: 480, height: 122 },
  );
  const sparkles = effect({
    id: 'x12-sparkles', name: '行囊点验星光', x: 1260, y: 660, width: 600, height: 220,
    kind: 'sparkles', colors: [C.goldBright, C.tealLight, C.cream], count: 22, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x12-prev', [act.prev()]);
  const next = nextNav('x12-next', '去粮仓', [act.next()]);
  const hint = footerHint('x12-hint', '点三张装备卡的「细节」热点，翻卡片看骆驼，完成选择后点「点验行囊」，按 H 键看小贴士');
  const tipToastNode = tipToast('x12-tip', '行囊小贴士', '行囊小贴士：水囊按天备足，干粮与草料分开装；白天看太阳、夜晚看星斗辨方向；易碎的瓷器要包裹好、分驮装载。');
  const packPulse = animate(packBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });

  add(
    p, decoDune, k, num, title, leadText, caravanImg, imageCaption, flipCard,
    ...equipmentCards, ...equipmentHotspots, packQuiz, packBtn, packMsgPanel, sparkles,
    prev, next, hint, tipToastNode,
  );

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(caravanImg, 'zoomIn', { startMode: 'delay', delay: 190, duration: 600 });
  animate(imageCaption, 'fadeIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  equipmentCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 80, duration: 540 }));
  equipmentHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 620 + i * 60, duration: 420 }));
  animate(packQuiz, 'slideInRight', { startMode: 'delay', delay: 260, duration: 620 });
  animate(packBtn, 'zoomIn', { startMode: 'delay', delay: 640, duration: 520 });
  animate(packMsgPanel, 'riseIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(packBtn, 'click', [
    act.setVar('silk_pack_msg', '行囊点验完毕：水囊 3 只、干粮 10 日份；丝绸与瓷器分驮装载，星象与烽燧定方向——驼队出发！'),
    act.show('x12-sparkles', 'none'),
    act.audio('asset-silk-chime', false),
  ]);
  interact(packBtn, 'hoverEnter', [act.show('x12-tip', 'fade')]);
  interact(packBtn, 'hoverLeave', [act.hide('x12-tip', 'fade')]);
  interact(packBtn, 'pressDown', [act.play('x12-pack-btn', packPulse.id)]);
  interact(packBtn, 'pressUp', [act.stop('x12-pack-btn', packPulse.id, true)]);
  interact(p, 'pageEnter', [
    act.setVar('silk_pack_msg', ''),
    act.setVar('silk_ext_quiz_pack', ''),
    act.hide('x12-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x12-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x12-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生观察左侧驼队插画：几峰骆驼驮着货物沿沙丘西行，商队沿着绿洲与城市之间的路线前进。翻看翻转卡认识“沙漠之舟”骆驼——耐渴耐热、可负重百余公斤。再依次点击中间三张装备卡的「细节」热点，读出商队穿越沙漠的三项必备：水与粮要按日程备足；方向靠白昼看太阳、夜晚观星斗，并以绿洲与烽燧为路标；货物要分驮、包裹，带上火种与防身器具。接着完成右侧情境题：出发前最该确认水源、路线与补给的日程。最后点击「点验行囊」，动态文本会列出清点结果并放出星光特效。',
    goal: '了解驼队的构成与穿越沙漠的关键准备，能用“水、方向、补给、货物防护”解释商队为什么能走远。',
    points: [
      '骆驼耐渴耐热、能负重，被称为“沙漠之舟”，是商队穿越沙漠的主力。',
      '进入沙漠前必须先确认水源、路线与补给的日程。',
      '方向依靠太阳与星斗，绿洲、关隘与烽燧是天然路标。',
      '瓷器等易碎货物需包裹分驮，商队结伴而行，携带火种并防范野兽。',
    ],
    question: '商队在沙漠里为什么常常结伴而行？',
    answer: '结伴可互相照应：有人认路、有人照料货物、遇到沙狼或伤病可协作；还能共同决定何时在绿洲休整补给，降低风险。',
    operation: '点击左侧翻转卡翻面认识骆驼；点击中间三张装备卡右侧的「细节」热点查看补充知识；完成右侧选择题即时判分；点击「点验行囊」查看动态文本与星光；悬停按钮会显示小贴士，按住按钮触发脉冲；按 F 键全屏、按 H 键切换小贴士，点击空白画布收起提示。',
    transition: '行囊已经备齐，可是驼队的粮食还堆在粮仓里——下一站去粮仓算一算，该敲几只沙鼠。',
    board: '板书：驼队行囊 = 水与粮 + 方向星象 + 货物防护；沙漠之舟 = 骆驼。',
  });
  return p;
}

// ================================================================ 13 沙鼠粮仓 · 算术敲击
function buildExtWhackPage(): Page {
  const p = page(
    'silk-ext-whack',
    '沙鼠粮仓',
    { type: 'gradient', color: '#2B150E', color2: '#6B3320', angle: 155 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const targetHits = 7;
  const decoSun = shape('ellipse', {
    id: 'x13-deco-sun', name: '月光装饰', x: 1560, y: 24, width: 300, height: 300,
    fill: { type: 'linear', color: '#F2C879', color2: '#D96B38', angle: 140, opacity: 0.22 },
  });
  const k = txt('x13-kicker', '栏目眉标', {
    x: 120, y: 66, w: 900, h: 40, text: '商旅篇 · 粮仓算术', size: 21, weight: 700,
    color: C.goldBright, ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
  const num = pageNum('x13-num', 13, true);
  const title = txt('x13-title', '页面标题', {
    x: 120, y: 112, w: 1300, h: 82, text: '沙鼠粮仓：算一算，敲几只？', serif: true, size: 54, weight: 800,
    color: C.onDark, lh: 1.24, wrap: true,
  });
  const leadText = txt('x13-lead', '引导语', {
    x: 122, y: 196, w: 1300, h: 42, text: '2 × 3 + 1 = ？结果是几，就敲击几只偷粮的沙鼠，把驼队的粮袋凑齐。',
    size: 22, color: C.onDarkSoft, lh: 1.45, wrap: false,
  });

  // 左列：题面、计数、反馈与按钮
  const questionCard = group(
    [
      panel({ id: 'x13-question-bg', name: '算式底板', x: 0, y: 0, w: 620, h: 250, radius: 24, fill: '#4A2718', fill2: '#3B1E14', angle: 145, stroke: '#9A5C3B', shadow: false }),
      badge('x13-question-icon', '算式图标', 22, 20, 46, 'target', C.goldBright, '#5E3322', 14),
      txt('x13-question-title', '算式标题', {
        x: 82, y: 18, w: 420, h: 44, text: '粮袋算式', size: 27, weight: 700, color: C.onDark, lh: 1.35, wrap: false,
      }),
      txt('x13-question-text', '算式题干', {
        x: 24, y: 80, w: 572, h: 84, text: '驼队有 3 峰骆驼，每峰驮 2 袋粮；领队骆驼再驮 1 袋。\n列式：2 × 3 + 1 = ？',
        size: 22, color: C.onDark, lh: 1.6, wrap: true,
      }),
      txt('x13-question-note', '算式说明', {
        x: 24, y: 172, w: 572, h: 60, text: '每只沙鼠搬走 1 袋粮——算出的结果，就是要敲击的沙鼠只数。',
        size: 18, color: C.onDarkSoft, lh: 1.5, wrap: true,
      }),
    ],
    { id: 'x13-question', name: '粮袋算式卡片', x: 120, y: 240, width: 620, height: 250 },
  );
  const counterCard = group(
    [
      panel({ id: 'x13-counter-bg', name: '计数底板', x: 0, y: 0, w: 620, h: 150, radius: 24, fill: '#4A2718', fill2: '#3B1E14', angle: 145, stroke: '#9A5C3B', shadow: false }),
      txt('x13-counter-label', '计数标签', {
        x: 24, y: 12, w: 572, h: 30, text: '敲击进度', size: 19, weight: 600, color: C.onDarkMuted, lh: 1.4, wrap: false,
      }),
      txt('x13-counter-text', '已敲击动态文本', {
        x: 24, y: 42, w: 572, h: 74, text: `已敲击 {{silk_whack}} / ${targetHits} 只`, size: 46, weight: 800, color: C.goldBright, valign: 'middle', lh: 1.2, wrap: false,
      }),
      txt('x13-counter-sub', '计数说明', {
        x: 24, y: 114, w: 572, h: 28, text: '目标：正好 7 只，不多不少', size: 17, color: C.onDarkMuted, lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x13-counter', name: '敲击进度卡片', x: 120, y: 506, width: 620, height: 150 },
  );
  const msgCard = group(
    [
      panel({ id: 'x13-msg-bg', name: '反馈底板', x: 0, y: 0, w: 620, h: 134, radius: 24, fill: '#2E1710', fill2: '#3A1E14', angle: 145, stroke: '#7A4A2E', shadow: false }),
      icon({ id: 'x13-msg-icon', name: '反馈图标', x: 20, y: 20, width: 34, height: 34, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2 }),
      txt('x13-msg-text', '敲击反馈动态文本', {
        x: 64, y: 14, w: 536, h: 106, text: '{{silk_whack_msg|先算一算 2 × 3 + 1 等于几，再一只一只数着敲。}}',
        size: 20, weight: 600, color: C.onDarkSoft, valign: 'middle', lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x13-msg', name: '敲击反馈卡片', x: 120, y: 672, width: 620, height: 134 },
  );

  // 右侧：粮仓盘面（3 × 3 沙鼠）
  const moles = Array.from({ length: 9 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = 60 + col * 310;
    const by = 100 + row * 176;
    const id = `x13-mole-${i + 1}`;
    return {
      id,
      burrow: shape('ellipse', {
        id: `x13-burrow-${i + 1}`, name: `沙鼠洞口 ${i + 1}`, x: bx - 12, y: by + 62, width: 224, height: 56,
        fill: { type: 'solid', color: '#1C0D07', opacity: 0.6 },
        stroke: { color: '#B98454', width: 2, opacity: 0.6 },
      }),
      button: btn({
        id, name: `沙鼠 ${i + 1}`,
        x: bx, y: by, width: 200, height: 98,
        label: '沙鼠', icon: 'star', iconPosition: 'left', hoverEffect: 'scale',
        style: {
          background: '#C98850', hoverBackground: '#E0A46A', textColor: '#3A1C12',
          fontSize: 26, fontWeight: 700, radius: 49, borderColor: '#F6DDB6', borderWidth: 2, paddingX: 22,
        },
      }),
    };
  });
  const board = group(
    [
      panel({ id: 'x13-board-bg', name: '粮仓底板', x: 0, y: 0, w: 1020, h: 660, radius: 30, fill: '#3A1E14', fill2: '#2E1710', angle: 150, stroke: '#9A5C3B', shadow: false }),
      txt('x13-board-title', '粮仓标题', {
        x: 36, y: 20, w: 560, h: 44, text: '粮仓 · 点一只敲一只', serif: true, size: 28, weight: 700, color: C.goldBright, lh: 1.35, wrap: false,
      }),
      txt('x13-board-hint', '粮仓提示', {
        x: 620, y: 22, w: 364, h: 40, text: '敲满 7 只即过关', size: 19, color: C.onDarkMuted, align: 'right', valign: 'middle', lh: 1.4, wrap: false,
      }),
      shape('ellipse', { id: 'x13-board-deco-1', name: '粮仓装饰谷堆', x: 760, y: 562, width: 220, height: 70, fill: { type: 'solid', color: '#4A2718', opacity: 0.8 } }),
      shape('ellipse', { id: 'x13-board-deco-2', name: '粮仓装饰谷堆', x: 46, y: 572, width: 200, height: 64, fill: { type: 'solid', color: '#4A2718', opacity: 0.8 } }),
      ...moles.map((m) => m.burrow),
      ...moles.map((m) => m.button),
    ],
    { id: 'x13-board', name: '沙鼠粮仓盘面', x: 780, y: 240, width: 1020, height: 660 },
  );

  // 成功横幅与彩带
  const banner = group(
    [
      shape('roundRect', {
        id: 'x13-banner-bg', name: '成功横幅底板', x: 0, y: 0, width: 860, height: 140, radius: 26,
        fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 0.98 },
        stroke: { color: '#FFF3D0', width: 3, opacity: 0.9 },
        shadow: darkShadow,
      }),
      icon({ id: 'x13-banner-icon', name: '成功横幅图标', x: 28, y: 36, width: 68, height: 68, icon: 'trophy', color: '#3E1E13', strokeWidth: 2.1, background: { type: 'solid', color: '#FBE9C8' }, radius: 18 }),
      txt('x13-banner-title', '成功横幅标题', {
        x: 116, y: 18, w: 720, h: 54, text: '粮袋凑齐！正好敲下 7 只沙鼠', size: 32, weight: 800, color: '#3E1E13', lh: 1.35, wrap: false,
      }),
      txt('x13-banner-sub', '成功横幅副标题', {
        x: 116, y: 74, w: 720, h: 42, text: '2 × 3 + 1 = 7 · 驼队的粮袋一袋不少，可以出发了！', size: 20, weight: 600, color: '#5B2E1A', lh: 1.45, wrap: false,
      }),
    ],
    { id: 'x13-banner', name: '敲满 7 只成功横幅', x: 860, y: 470, width: 860, height: 140, visible: false },
  );
  const confetti = effect({
    id: 'x13-confetti', name: '过关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const restartBtn = btn({
    id: 'x13-restart', name: '重新开始按钮', x: 120, y: 822, width: 250, height: 58,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.goldBright, hoverBackground: '#FFD995', textColor: '#3A1C12',
      fontSize: 23, fontWeight: 700, radius: 29, borderColor: C.goldBright, borderWidth: 0, paddingX: 22,
    },
  });
  const tipBtn = btn({
    id: 'x13-tip-btn', name: '解题提示按钮', x: 390, y: 822, width: 210, height: 58,
    label: '解题提示', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: '#4A2718', hoverBackground: '#603520', textColor: C.onDark,
      fontSize: 21, fontWeight: 600, radius: 29, borderColor: '#C59A6B', borderWidth: 2, paddingX: 18,
    },
  });

  const prev = prevNav('x13-prev', [act.prev()]);
  const next = nextNav('x13-next', '逛丝路市集', [act.next()]);
  const hint = extHint('x13-hint', '先算出 2 × 3 + 1，再数着敲击沙鼠；点「重新开始」可清零重来；按 H 键看解题提示', true);
  const tipToastNode = tipToast('x13-tip', '解题提示', '解题提示：2 × 3 + 1 = 7，所以要正好敲击 7 只沙鼠；每敲一只计数 +1，敲满 7 只就会弹出成功横幅。', 1240, 120, 560, 64);

  add(p, decoSun, k, num, title, leadText, questionCard, counterCard, msgCard, board, banner, confetti, restartBtn, tipBtn, prev, next, hint, tipToastNode);

  animate(decoSun, 'breathe', { startMode: 'delay', delay: 0, duration: 2600 });
  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(questionCard, 'riseIn', { startMode: 'delay', delay: 180, duration: 540 });
  animate(counterCard, 'riseIn', { startMode: 'delay', delay: 260, duration: 540 });
  animate(msgCard, 'riseIn', { startMode: 'delay', delay: 340, duration: 540 });
  animate(board, 'zoomIn', { startMode: 'delay', delay: 220, duration: 600 });
  moles.forEach((m) => animate(m.button, 'zoomIn', { startMode: 'delay', delay: 340, duration: 420 }));
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 680, duration: 480 });
  animate(tipBtn, 'fadeIn', { startMode: 'delay', delay: 720, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  // 每只沙鼠：隐藏动画 + 计数累加 + 分支判定
  moles.forEach((mole) => {
    interact(mole.button, 'click', [
      act.hide(mole.id, 'zoom'),
      act.audio('asset-silk-chime', false),
      act.branch(
        when('silk_whack', 'lt', String(targetHits)),
        [
          act.addVar('silk_whack', '1'),
          act.branch(
            when('silk_whack', 'eq', String(targetHits)),
            [
              act.setVar('silk_whack_msg', '正好 7 只！2 × 3 + 1 = 7，粮袋一袋不少，驼队可以出发了。'),
              act.show('x13-banner', 'pop'),
              act.show('x13-confetti', 'fade'),
              act.audio('asset-silk-gong', false),
            ],
            [act.setVar('silk_whack_msg', '继续数着敲：每只沙鼠搬走 1 袋粮，还没凑够 7 只。')],
          ),
        ],
        [act.setVar('silk_whack_msg', '已经敲满 7 只啦！点「重新开始」可以再挑战一次。')],
      ),
    ]);
  });
  interact(restartBtn, 'click', [
    act.setVar('silk_whack', '0'),
    act.setVar('silk_whack_msg', ''),
    act.hide('x13-banner', 'fade'),
    act.hide('x13-confetti', 'none'),
    ...moles.map((mole) => act.show(mole.id, 'pop')),
    act.audio('asset-silk-gong', false),
  ]);
  interact(tipBtn, 'click', [act.toggle('x13-tip', 'pop')]);
  interact(p, 'pageEnter', [
    act.setVar('silk_whack', '0'),
    act.setVar('silk_whack_msg', ''),
    act.hide('x13-banner', 'none'),
    act.hide('x13-confetti', 'none'),
    ...moles.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x13-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x13-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先读题：驼队有 3 峰骆驼，每峰驮 2 袋粮，领队骆驼再驮 1 袋，列式 2 × 3 + 1 = 7。每只沙鼠搬走 1 袋粮，所以要把 7 只沙鼠“敲”出来。请一位同学上台，或全班齐声报数，一只一只点击沙鼠：每敲一只，左侧“已敲击 x / 7 只”就加 1，被敲到的沙鼠会缩小消失。敲满 7 只时，系统用条件分支判定达标，弹出成功横幅并撒下彩带；如果敲过头会提示重新开始。点「重新开始」会把计数清零并把九只沙鼠全部放回洞口，可以再来一次。最后追问：如果每峰骆驼驮 3 袋，算式会变成什么？结果又会是几只？',
    goal: '在“算一算、敲一敲”的游戏中熟练计算乘加混合运算，并养成边数边核对、不多不少的严谨习惯。',
    points: [
      '先乘后加：2 × 3 + 1 = 6 + 1 = 7。',
      '结果是几就敲几只：每只沙鼠对应 1 袋粮，正好 7 只才凑齐粮袋。',
      '点击沙鼠会隐藏并让变量 silk_whack 加 1，动态文本实时显示“已敲击 x / 7 只”。',
      '达标时条件分支弹出成功横幅并播放彩带与锣声；点「重新开始」可清零重玩。',
    ],
    question: '如果驼队有 4 峰骆驼，每峰驮 2 袋，再多带 1 袋，一共要敲几只沙鼠？',
    answer: '2 × 4 + 1 = 9，要敲击 9 只沙鼠；本页只有 9 只沙鼠，正好可以再出一道新算式考考同桌。',
    operation: '点击任意沙鼠敲击，观察左侧计数与反馈；达到 7 只自动出现成功横幅与彩带；点「重新开始」清零并把沙鼠全部放回；点「解题提示」或按 H 键显示提示；按 F 键全屏；点击空白画布收起提示。',
    transition: '粮袋凑齐了，可是商队还要换些西域好物带回长安——下一站去丝路市集凑单交易。',
    board: '板书：2 × 3 + 1 = 7；敲满 7 只 · 不多不少。',
  });
  return p;
}

// ================================================================ 14 丝路市集 · 凑单交易
function buildExtMarketPage(): Page {
  const p = page(
    'silk-ext-market',
    '丝路市集',
    { type: 'gradient', color: '#F8F0DF', color2: '#EDDDBF', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x14-kicker', '商旅篇 · 市集交易');
  const num = pageNum('x14-num', 14);
  const title = pageTitle('x14-title', '丝路市集：用 10 枚银币换回西域好物');
  const leadText = lead('x14-lead', '点击商品把它们放进货单，货款恰好 10 枚银币才能成交；超支或不足都可以点「重新开始」。');

  const goods = [
    { key: 'grape', name: '葡萄', price: 2, iconName: 'leaf', bg: '#EAF2E0', hover: '#DDEBCB', text: '#2F5A1E', border: '#9DBB7A' },
    { key: 'spice', name: '香料', price: 3, iconName: 'sparkles', bg: '#FBE7D2', hover: '#F6D9BC', text: '#8A4A12', border: '#D9A06A' },
    { key: 'glass', name: '玻璃器皿', price: 4, iconName: 'layers', bg: '#DCEFEC', hover: '#C7E4DF', text: '#1E6268', border: '#7FB5B5' },
    { key: 'gem', name: '宝石', price: 5, iconName: 'star', bg: '#F6E8CC', hover: '#EFDCB5', text: '#7A5A12', border: '#D2B26A' },
    { key: 'pipa', name: '琵琶', price: 4, iconName: 'music', bg: '#F4E3D2', hover: '#EAD3BC', text: '#6B3320', border: '#C9A27F' },
    { key: 'horse', name: '良马', price: 6, iconName: 'flag', bg: '#EDE2D0', hover: '#E2D2B8', text: '#4E3D2E', border: '#BFA98A' },
  ];

  const goodsButtons = goods.map((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return btn({
      id: `x14-goods-${item.key}`, name: `商品 · ${item.name}（${item.price} 枚）`,
      x: 30 + col * 395, y: 76 + row * 160, width: 365, height: 140,
      label: `${item.name} · ${item.price} 枚`, icon: item.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: item.bg, hoverBackground: item.hover, textColor: item.text,
        fontSize: 26, fontWeight: 700, radius: 26, borderColor: item.border, borderWidth: 2, paddingX: 22,
      },
    });
  });

  const stall = group(
    [
      panel({ id: 'x14-stall-bg', name: '市集摊位底板', x: 0, y: 0, w: 820, h: 620, radius: 28, fill: '#FCF4E4', fill2: '#F2E3C8', angle: 150, stroke: '#D9C29B' }),
      txt('x14-stall-title', '摊位标题', {
        x: 32, y: 20, w: 500, h: 44, text: '市集摊位 · 点击商品加入货单', serif: true, size: 27, weight: 700, color: C.ochreDark, lh: 1.35, wrap: false,
      }),
      txt('x14-stall-hint', '摊位说明', {
        x: 520, y: 22, w: 270, h: 40, text: '单价单位为银币（示意）', size: 17, color: C.muted, align: 'right', valign: 'middle', lh: 1.4, wrap: false,
      }),
      ...goodsButtons,
      txt('x14-stall-note', '凑单小提示', {
        x: 32, y: 560, w: 756, h: 44, text: '小提示：组合不止一种——试一试 6 + 4，或者 5 + 3 + 2，只要货款正好 10 枚就行。',
        size: 19, color: C.muted, valign: 'middle', lh: 1.45, wrap: false,
      }),
    ],
    { id: 'x14-stall', name: '市集摊位盘面', x: 120, y: 244, width: 820, height: 620 },
  );

  // 右列：货单卡、成交横幅、反馈条、按钮
  const receiptCard = group(
    [
      panel({ id: 'x14-receipt-bg', name: '货单底板', x: 0, y: 0, w: 800, h: 260, radius: 24 }),
      badge('x14-receipt-icon', '货单图标', 22, 18, 42, 'file', C.ochre, '#F4E3D2', 12),
      txt('x14-receipt-title', '货单标题', {
        x: 74, y: 16, w: 400, h: 44, text: '西域货单', size: 27, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x14-receipt-total', '已选货款动态文本', {
        x: 24, y: 70, w: 752, h: 62, text: '已选货款：{{silk_market_total}} / 10 银币', size: 40, weight: 800, color: C.ochreDark, valign: 'middle', lh: 1.25, wrap: false,
      }),
      txt('x14-receipt-status', '货款状态动态文本', {
        x: 24, y: 138, w: 752, h: 42,
        text: "{{ silk_market_total == 10 ? '货款正好，可以成交！' : (silk_market_total > 10 ? '已经超支，点「重新开始」再来。' : '还差 ' + (10 - silk_market_total) + ' 枚银币') }}",
        size: 25, weight: 600, color: C.tealDark, valign: 'middle', lh: 1.4, wrap: false,
      }),
      txt('x14-receipt-note', '货单说明', {
        x: 24, y: 194, w: 752, h: 48, text: '小提示：1 匹丝绸约合 10 枚银币（教学示意，非真实物价）。', size: 17, color: C.muted, valign: 'middle', lh: 1.45, wrap: false,
      }),
    ],
    { id: 'x14-receipt', name: '西域货单卡片', x: 1000, y: 244, width: 800, height: 260 },
  );
  const banner = group(
    [
      shape('roundRect', {
        id: 'x14-banner-bg', name: '成交横幅底板', x: 0, y: 0, width: 800, height: 104, radius: 24,
        fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 0.98 },
        stroke: { color: '#FFF3D0', width: 3, opacity: 0.9 },
        shadow: cardShadow,
      }),
      icon({ id: 'x14-banner-icon', name: '成交图标', x: 22, y: 22, width: 60, height: 60, icon: 'trophy', color: '#3E1E13', strokeWidth: 2.1, background: { type: 'solid', color: '#FBE9C8' }, radius: 16 }),
      txt('x14-banner-title', '成交横幅标题', {
        x: 98, y: 14, w: 680, h: 42, text: '交易成交！货款正好 10 枚银币', size: 28, weight: 800, color: '#3E1E13', lh: 1.35, wrap: false,
      }),
      txt('x14-banner-sub', '成交横幅副标题', {
        x: 98, y: 58, w: 680, h: 34, text: '组合不止一种：6 + 4、5 + 3 + 2、4 + 4 + 2 都正确！', size: 18, weight: 600, color: '#5B2E1A', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x14-banner', name: '成交成功横幅', x: 1000, y: 518, width: 800, height: 104, visible: false },
  );
  const feedback = group(
    [
      panel({ id: 'x14-feedback-bg', name: '反馈底板', x: 0, y: 0, w: 800, h: 104, radius: 24, fill: C.tealDark, fill2: C.teal, angle: 130, stroke: C.goldBright, strokeWidth: 1.5, shadow: false }),
      icon({ id: 'x14-feedback-icon', name: '反馈图标', x: 20, y: 32, width: 38, height: 38, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.1 }),
      txt('x14-feedback-text', '成交反馈动态文本', {
        x: 72, y: 12, w: 708, h: 80, text: '{{silk_market_msg|点击左侧商品，把它们放进货单；凑到正好 10 枚银币就能成交。}}',
        size: 20, weight: 600, color: C.onDark, valign: 'middle', lh: 1.5, wrap: true,
      }),
    ],
    { id: 'x14-feedback', name: '成交反馈卡片', x: 1000, y: 636, width: 800, height: 104 },
  );
  const confetti = effect({
    id: 'x14-confetti', name: '成交彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const restartBtn = btn({
    id: 'x14-restart', name: '重新开始按钮', x: 1000, y: 756, width: 240, height: 56,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 22, fontWeight: 700, radius: 28, borderColor: C.ochre, borderWidth: 0, paddingX: 20,
    },
  });
  const tipBtn = btn({
    id: 'x14-tip-btn', name: '凑单要诀按钮', x: 1260, y: 756, width: 240, height: 56,
    label: '凑单要诀', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 21, fontWeight: 600, radius: 28, borderColor: '#C9AE84', borderWidth: 2, paddingX: 18,
    },
  });
  const noteText = txt('x14-note', '物价说明', {
    x: 1000, y: 822, w: 800, h: 28, text: '本页价格为教学示意，不代表真实历史物价。', size: 17, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
  });

  const prev = prevNav('x14-prev', [act.prev()]);
  const next = nextNav('x14-next', '重走丝路', [act.next()]);
  const hint = footerHint('x14-hint', '点商品加货款，凑到正好 10 枚即成交；点「重新开始」清零，按 H 键看凑单要诀');
  const tipToastNode = tipToast('x14-tip', '凑单要诀', '凑单要诀：先试 6 + 4，再试 5 + 3 + 2，或者 4 + 4 + 2、4 + 2 + 2 + 2……答案不止一种，只要合计正好 10 枚！', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, stall, receiptCard, banner, feedback, restartBtn, tipBtn, noteText, confetti, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(stall, 'riseIn', { startMode: 'delay', delay: 190, duration: 600 });
  goodsButtons.forEach((item, i) => animate(item, 'zoomIn', { startMode: 'delay', delay: 260 + i * 40, duration: 460 }));
  animate(receiptCard, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(feedback, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(tipBtn, 'fadeIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(noteText, 'fadeIn', { startMode: 'delay', delay: 740, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  goods.forEach((item, i) => {
    interact(goodsButtons[i], 'click', [
      act.addVar('silk_market_total', String(item.price)),
      act.audio('asset-silk-chime', false),
      act.branch(
        when('silk_market_total', 'eq', '10'),
        [
          act.setVar('silk_market_msg', `成交！加了${item.name}，货款正好 10 枚银币，把西域好物装进驼队吧。`),
          act.show('x14-banner', 'pop'),
          act.show('x14-confetti', 'fade'),
          act.audio('asset-silk-gong', false),
        ],
        [
          act.branch(
            when('silk_market_total', 'gt', '10'),
            [
              act.setVar('silk_market_msg', '超支了！点「重新开始」把货款清零，再试一种组合。'),
              act.hide('x14-banner', 'fade'),
              act.hide('x14-confetti', 'none'),
              act.audio('asset-silk-gong', false),
            ],
            [act.setVar('silk_market_msg', `已加入${item.name}，还没凑满 10 枚，继续挑选商品。`)],
          ),
        ],
      ),
    ]);
  });
  interact(restartBtn, 'click', [
    act.setVar('silk_market_total', '0'),
    act.setVar('silk_market_msg', ''),
    act.hide('x14-banner', 'fade'),
    act.hide('x14-confetti', 'none'),
    act.audio('asset-silk-chime', false),
  ]);
  interact(tipBtn, 'click', [act.toggle('x14-tip', 'pop')]);
  interact(p, 'pageEnter', [
    act.setVar('silk_market_total', '0'),
    act.setVar('silk_market_msg', ''),
    act.hide('x14-banner', 'none'),
    act.hide('x14-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x14-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x14-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '请学生替商队采购：手中有 10 枚银币，要在市集上换回西域好物。左侧摊位有六种商品及单价：葡萄 2 枚、香料 3 枚、玻璃器皿 4 枚、宝石 5 枚、琵琶 4 枚、良马 6 枚。每点一件商品，它就被放进货单，右侧“已选货款”实时累加；状态行会提示还差几枚、正好 10 枚还是已经超支。请学生多想几种组合：6 + 4、5 + 3 + 2、4 + 4 + 2 都可以成交。货款正好 10 枚时弹出成交横幅并撒彩带；超支时点「重新开始」清零重来。强调价格为教学示意，并非真实历史物价。最后可追问：如果只能买三件商品，你能凑出 10 枚吗？',
    goal: '在凑单交易的情境中练习 10 以内数的组合与分解，体会商队交易中的计算与取舍。',
    points: [
      '六种商品单价：葡萄 2、香料 3、玻璃器皿 4、宝石 5、琵琶 4、良马 6（枚银币）。',
      '货款恰好 10 枚银币才能成交，组合不唯一：6 + 4、5 + 3 + 2、4 + 4 + 2 等。',
      '动态文本实时显示已选货款与差额，条件分支判定正好、不足与超支。',
      '点「重新开始」可把货款清零，重新设计采购方案。',
    ],
    question: '只买三件商品，能凑出正好 10 枚银币吗？请举出一组。',
    answer: '能。例如玻璃器皿 4 + 琵琶 4 + 葡萄 2 = 10，或者宝石 5 + 香料 3 + 葡萄 2 = 10，答案不止一种。',
    operation: '点击左侧六种商品加入货单，观察右侧“已选货款”和状态行；货款正好 10 枚会弹出成交横幅与彩带；超支后点「重新开始」清零；点「凑单要诀」或按 H 键显示要诀；按 F 键全屏；点击空白画布收起提示。',
    transition: '货单备好了，接下来要把货物顺利运到西方——下一站按顺序点亮丝路五座城。',
    board: '板书：货款 = 单价之和；凑 10 的组合：6 + 4、5 + 3 + 2、4 + 4 + 2。',
  });
  return p;
}

// ================================================================ 15 重走丝路 · 五城顺序连点
function buildExtRouteGamePage(): Page {
  const p = page(
    'silk-ext-route-game',
    '重走丝路',
    { type: 'gradient', color: '#F7EFDD', color2: '#E6D4B0', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x15-kicker', '商旅篇 · 路线闯关');
  const num = pageNum('x15-num', 15);
  const title = pageTitle('x15-title', '重走丝路：按顺序点亮五座城');
  const leadText = lead('x15-lead', '地图上五座城的位置被打乱了。按驼队西行的先后顺序依次点击，点对点亮路标，点错会摇晃提醒。');

  const cities = [
    { key: 'changan', label: '长安', x: 500, y: 120 },
    { key: 'dunhuang', label: '敦煌', x: 830, y: 110 },
    { key: 'samarkand', label: '撒马尔罕', x: 60, y: 100 },
    { key: 'baghdad', label: '巴格达', x: 300, y: 380 },
    { key: 'rome', label: '罗马', x: 760, y: 380 },
  ] as const;
  const totalCities = cities.length;

  const cityNodes = cities.map((city, i) => {
    const cityBtn = btn({
      id: `x15-city-${city.key}`, name: `城市按钮 · ${city.label}`,
      x: city.x, y: city.y, width: 200, height: 76,
      label: city.label, icon: 'flag', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
        fontSize: 25, fontWeight: 700, radius: 38, borderColor: C.ochre, borderWidth: 2, paddingX: 18,
      },
    });
    const lit = group(
      [
        shape('roundRect', {
          id: `x15-lit-${city.key}-bg`, name: `${city.label}点亮底板`, x: 0, y: 0, width: 200, height: 76, radius: 38,
          fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 1 },
          stroke: { color: '#FFF3D0', width: 2.5, opacity: 0.95 },
          shadow: cardShadow,
        }),
        icon({ id: `x15-lit-${city.key}-icon`, name: `${city.label}点亮图标`, x: 16, y: 20, width: 36, height: 36, icon: 'check', color: '#3A1C12', strokeWidth: 2.4 }),
        txt(`x15-lit-${city.key}-text`, '点亮城市名', {
          x: 58, y: 10, w: 130, h: 56, text: city.label, size: 24, weight: 700, color: '#3A1C12', valign: 'middle', lh: 1.3, wrap: false,
        }),
      ],
      { id: `x15-lit-${city.key}`, name: `已点亮路标 · ${city.label}`, x: city.x, y: city.y, width: 200, height: 76, visible: false },
    );
    return { city, cityBtn, lit, step: i };
  });

  const board = group(
    [
      panel({ id: 'x15-board-bg', name: '商路图底板', x: 0, y: 0, w: 1060, h: 620, radius: 28, fill: '#FCF4E4', fill2: '#F2E3C8', angle: 150, stroke: '#D9C29B' }),
      shape('ellipse', { id: 'x15-board-dune-1', name: '地图装饰沙丘', x: 40, y: 470, width: 420, height: 110, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      shape('ellipse', { id: 'x15-board-dune-2', name: '地图装饰沙丘', x: 560, y: 500, width: 440, height: 100, fill: { type: 'solid', color: '#E9D6B4', opacity: 0.55 } }),
      txt('x15-board-title', '商路图标题', {
        x: 32, y: 18, w: 700, h: 44, text: '丝路商路图 · 城市位置为示意，非真实地图', serif: true, size: 26, weight: 700, color: C.ochreDark, lh: 1.35, wrap: false,
      }),
      txt('x15-board-hint', '商路图操作提示', {
        x: 780, y: 20, w: 250, h: 40, text: '点击城市 · 按顺序点亮', size: 18, color: C.muted, align: 'right', valign: 'middle', lh: 1.4, wrap: false,
      }),
      ...cityNodes.map((item) => item.cityBtn),
      ...cityNodes.map((item) => item.lit),
    ],
    { id: 'x15-board', name: '丝路商路图', x: 120, y: 244, width: 1060, height: 620 },
  );

  // 右列：进度与站点清单
  const chipNodes = cities.map((city, i) =>
    group(
      [
        shape('roundRect', {
          id: `x15-chip-${i + 1}-bg`, name: `站点 ${i + 1} 底板`, x: 0, y: 0, width: 532, height: 46, radius: 14,
          fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 },
        }),
        icon({ id: `x15-chip-${i + 1}-icon`, name: `站点 ${i + 1} 图标`, x: 14, y: 9, width: 28, height: 28, icon: 'check', color: C.teal, strokeWidth: 2.3 }),
        txt(`x15-chip-${i + 1}-text`, '站点名称', {
          x: 54, y: 4, w: 460, h: 38, text: `第 ${i + 1} 站 · ${city.label}`, size: 20, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false,
        }),
      ],
      { id: `x15-chip-${i + 1}`, name: `已点亮站点 ${i + 1} · ${city.label}`, x: 24, y: 200 + i * 54, width: 532, height: 46, visible: false },
    ),
  );

  const panelGroup = group(
    [
      panel({ id: 'x15-panel-bg', name: '进度面板底板', x: 0, y: 0, w: 580, h: 620, radius: 28 }),
      badge('x15-panel-icon', '进度图标', 22, 16, 42, 'target', C.ochre, '#F4E3D2', 12),
      txt('x15-panel-title', '进度标题', {
        x: 74, y: 14, w: 320, h: 44, text: '路线进度', size: 27, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x15-progress', '已点亮站点动态文本', {
        x: 24, y: 64, w: 532, h: 50, text: `已点亮 {{silk_route_step}} / ${totalCities} 站`, size: 32, weight: 800, color: C.ochreDark, valign: 'middle', lh: 1.3, wrap: false,
      }),
      txt('x15-note', '路线反馈动态文本', {
        x: 24, y: 118, w: 532, h: 72, text: '{{silk_route_note|按顺序点击城市：从东方起点出发，一路向西，直到地中海岸。}}',
        size: 19, color: C.body, lh: 1.5, wrap: true,
      }),
      ...chipNodes,
    ],
    { id: 'x15-panel', name: '路线进度面板', x: 1220, y: 244, width: 580, height: 620 },
  );
  const restartBtn = btn({
    id: 'x15-restart', name: '重新开始按钮', x: 1244, y: 736, width: 240, height: 54,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.ochre, borderWidth: 0, paddingX: 20,
    },
  });
  const tipBtn = btn({
    id: 'x15-tip-btn', name: '闯关提示按钮', x: 1512, y: 736, width: 240, height: 54,
    label: '闯关提示', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 20, fontWeight: 600, radius: 27, borderColor: '#C9AE84', borderWidth: 2, paddingX: 18,
    },
  });
  const panelNote = txt('x15-panel-note', '玩法说明', {
    x: 1244, y: 800, w: 532, h: 44, text: '点对一站点亮一站；点错只会摇晃提醒，不计对错', size: 17, color: C.muted, valign: 'middle', lh: 1.45, wrap: false,
  });

  const banner = group(
    [
      shape('roundRect', {
        id: 'x15-banner-bg', name: '通关横幅底板', x: 0, y: 0, width: 680, height: 150, radius: 28,
        fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 0.98 },
        stroke: { color: '#FFF3D0', width: 3, opacity: 0.9 },
        shadow: darkShadow,
      }),
      icon({ id: 'x15-banner-icon', name: '通关横幅图标', x: 26, y: 40, width: 70, height: 70, icon: 'trophy', color: '#3E1E13', strokeWidth: 2.1, background: { type: 'solid', color: '#FBE9C8' }, radius: 18 }),
      txt('x15-banner-title', '通关横幅标题', {
        x: 112, y: 22, w: 548, h: 46, text: '商路打通！五站全部点亮', size: 30, weight: 800, color: '#3E1E13', lh: 1.35, wrap: false,
      }),
      txt('x15-banner-sub', '通关横幅副标题', {
        x: 112, y: 74, w: 548, h: 56, text: '长安 → 敦煌 → 撒马尔罕 → 巴格达 → 罗马', size: 20, weight: 600, color: '#5B2E1A', lh: 1.45, wrap: true,
      }),
    ],
    { id: 'x15-banner', name: '路线通关横幅', x: 320, y: 470, width: 680, height: 150, visible: false },
  );
  const confetti = effect({
    id: 'x15-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x15-prev', [act.prev()]);
  const next = nextNav('x15-next', '走进丝路生活', [act.next()]);
  const hint = footerHint('x15-hint', '按长安→敦煌→撒马尔罕→巴格达→罗马的顺序点击城市；点「重新开始」重来，按 H 键看提示');
  const tipToastNode = tipToast('x15-tip', '闯关提示', '闯关提示：驼队从长安出发，经河西走廊到敦煌，再往西到撒马尔罕、巴格达，最后抵达地中海岸的罗马。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, board, panelGroup, restartBtn, tipBtn, panelNote, banner, confetti, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(board, 'zoomIn', { startMode: 'delay', delay: 190, duration: 600 });
  cityNodes.forEach((item, i) => animate(item.cityBtn, 'zoomIn', { startMode: 'delay', delay: 260 + i * 40, duration: 480 }));
  animate(panelGroup, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 620, duration: 480 });
  animate(tipBtn, 'fadeIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(panelNote, 'fadeIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  cityNodes.forEach((item) => {
    const shake = animate(item.cityBtn, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
    interact(item.cityBtn, 'click', [
      act.branch(
        when('silk_route_step', 'eq', String(item.step)),
        [
          act.hide(item.cityBtn.id, 'none'),
          act.show(item.lit.id, 'pop'),
          act.audio('asset-silk-chime', false),
          act.addVar('silk_route_step', '1'),
          act.show(`x15-chip-${item.step + 1}`, 'rise'),
          act.branch(
            when('silk_route_step', 'eq', String(totalCities)),
            [
              act.setVar('silk_route_note', '五站全部点亮：长安 → 敦煌 → 撒马尔罕 → 巴格达 → 罗马，商路打通！'),
              act.show('x15-banner', 'pop'),
              act.show('x15-confetti', 'fade'),
              act.audio('asset-silk-gong', false),
            ],
            [act.setVar('silk_route_note', '点对了！继续往西走，下一站是哪座城？')],
          ),
        ],
        [
          act.setVar('silk_route_note', '顺序不对哦：驼队先从东方的起点出发，再一路向西，最后到达地中海岸。'),
          act.audio('asset-silk-gong', false),
          act.play(item.cityBtn.id, shake.id),
        ],
      ),
    ]);
  });
  interact(restartBtn, 'click', [
    act.setVar('silk_route_step', '0'),
    act.setVar('silk_route_note', ''),
    act.hide('x15-banner', 'fade'),
    act.hide('x15-confetti', 'none'),
    ...chipNodes.map((chip) => act.hide(chip.id, 'none')),
    ...cityNodes.flatMap((item) => [act.hide(item.lit.id, 'none'), act.show(item.cityBtn.id, 'pop')]),
    act.audio('asset-silk-chime', false),
  ]);
  interact(tipBtn, 'click', [act.toggle('x15-tip', 'pop')]);
  interact(p, 'pageEnter', [
    act.setVar('silk_route_step', '0'),
    act.setVar('silk_route_note', ''),
    act.hide('x15-banner', 'none'),
    act.hide('x15-confetti', 'none'),
    ...chipNodes.map((chip) => act.hide(chip.id, 'none')),
    ...cityNodes.flatMap((item) => [act.hide(item.lit.id, 'none'), act.show(item.cityBtn.id, 'none')]),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x15-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x15-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '这是一次路线记忆闯关。地图上五座城的位置刻意打乱：撒马尔罕在左上、巴格达在左下、长安在中上、罗马在右下、敦煌在右上。请学生回忆陆上丝绸之路的主干道，按顺序点击：长安 → 敦煌 → 撒马尔罕 → 巴格达 → 罗马。点对一座城，原按钮消失、金色路标弹出，右侧进度“已点亮 x / 5 站”加 1，并出现对应的站点清单；点错时按钮会左右摇晃，反馈条提示顺序不对。五站全部点亮后弹出通关横幅与彩带。可请另一位同学用「重新开始」再挑战一次，并说说每一站为什么重要：长安是东方起点，敦煌是河西走廊咽喉，撒马尔罕是中亚中转站，巴格达是两河流域枢纽，罗马是地中海终点。',
    goal: '熟记陆上丝绸之路主干道的五座关键城市与先后顺序，能在地图上建立由东向西的空间路线。',
    points: [
      '主干道顺序：长安 → 敦煌 → 撒马尔罕 → 巴格达 → 罗马。',
      '长安是东方起点；敦煌是河西走廊西端的咽喉；撒马尔罕是中亚商贸中转站。',
      '巴格达是两河流域的货物集散地；罗马是地中海世界的终点。',
      '教学示意图上的位置与里程不按真实比例绘制，重点是记住先后顺序。',
    ],
    question: '为什么说敦煌是丝绸之路的“咽喉”？',
    answer: '敦煌位于河西走廊西端，玉门关、阳关分扼南北两道，商队在此补给休整后再分道绕行塔克拉玛干沙漠，是进出西域的门户。',
    operation: '按正确顺序点击五座城市；点对后路标点亮、站点清单出现；点错城市会摇晃提醒；五站全亮出现通关横幅与彩带；点「重新开始」恢复所有城市；点「闯关提示」或按 H 键看提示；按 F 键全屏；点击空白画布收起提示。',
    transition: '路线通了，商队在路上吃穿住用又会有哪些变化？下一站走进第 16 页「丝路生活」。',
    board: '板书：长安 → 敦煌 → 撒马尔罕 → 巴格达 → 罗马；起点在东，终点在地中海。',
  });
  return p;
}

// ================================================================ 16 丝路生活
function buildExtDailyPage(): Page {
  const p = page(
    'silk-ext-daily',
    '丝路生活',
    { type: 'gradient', color: '#F8F0DF', color2: '#EAD8B8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x16-kicker', '商旅篇 · 丝路生活');
  const num = pageNum('x16-num', 16);
  const title = pageTitle('x16-title', '丝路生活：衣食住行里的交流印记');
  const leadText = lead('x16-lead', '切换左侧标签看西域与中原的生活变化，点开中间四张卡片热点，再完成右侧填空。');

  // 左列：生活标签页 + 翻转卡
  const lifeTabs = tabs({
    id: 'x16-tabs',
    name: '丝路生活标签页 · 衣食乐',
    x: 120,
    y: 244,
    width: 520,
    height: 400,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'x16-tab-food',
        label: '食',
        icon: 'leaf',
        title: '食 · 舌尖上的丝路',
        body: '• 葡萄、石榴、胡桃、胡萝卜、苜蓿等经西域传入中原。\n• 胡饼（芝麻烧饼）在汉唐长安十分流行。\n• 中原的茶叶、豆腐等也沿着丝路西传。\n• 一餐饭里，藏着东西方的往来。',
      },
      {
        id: 'x16-tab-wear',
        label: '衣与用',
        icon: 'layers',
        title: '衣与用 · 穿在身上的交流',
        body: '• 西域的毛织品、香料与染料传入中原。\n• 中原的丝绸与织锦工艺传向西方，成为珍品。\n• 胡床（折叠坐具）传入后，改变了席地而坐的习惯。\n• 玻璃器皿来自地中海沿岸，被视为珍宝。',
      },
      {
        id: 'x16-tab-music',
        label: '乐与舞',
        icon: 'music',
        title: '乐与舞 · 跳起来的丝路',
        body: '• 琵琶、箜篌等乐器经西域传入中原。\n• 胡旋舞、胡腾舞在唐代长安风靡一时。\n• 粟特乐舞、印度佛教艺术与中原艺术交融。\n• 敦煌壁画里留下了乐舞交融的身影。',
      },
    ],
    style: {
      accent: C.teal, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE0C5',
      activeTabColor: C.ochreDark, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 25, tabSize: 19,
    },
    shadow: cardShadow,
  });
  const lifeFlip = flip({
    id: 'x16-flip-huchuang',
    name: '翻转卡片 · 胡床是什么',
    x: 120,
    y: 660,
    width: 520,
    height: 224,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面',
    front: {
      title: '猜一猜：胡床是什么？',
      body: '名字里带“胡”，它和丝绸之路有关。\n点击翻面，看看它给生活带来的变化。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '胡床 · 可以折叠的坐具',
      body: '胡床从西域传入，可以折叠携带。\n它改变了中原“席地而坐”的习惯，\n生活器具的交流就这样走进千家万户。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 中列：四张生活印记卡 + 热点
  const lifeCards = [
    {
      key: 'food', title: '食 · 胡饼与葡萄', iconName: 'leaf', accent: C.teal, tint: C.tealPale,
      desc: '葡萄、胡桃、胡萝卜沿丝路东来，胡饼成了长安人的日常点心。',
      tip: '【食】葡萄、石榴、胡桃、胡萝卜、苜蓿等经西域传入中原；胡饼在汉唐长安很受欢迎。中原的茶叶等也沿丝路西传。',
    },
    {
      key: 'wear', title: '衣 · 胡服与织锦', iconName: 'layers', accent: C.sunset, tint: '#FBE7D2',
      desc: '西域的毛织品与染料东来，中原的丝绸与织锦工艺西去。',
      tip: '【衣】西域的毛织品、香料与染料传入中原；中原的丝绸与织锦工艺传向西方，成为罗马等地贵族喜爱的珍品。',
    },
    {
      key: 'home', title: '住 · 胡床与地毯', iconName: 'home', accent: C.ochre, tint: '#F4E3D2',
      desc: '可折叠的胡床传入中原，改变了席地而坐的起居习惯。',
      tip: '【住】胡床是一种可折叠的坐具，从西域传入；中原还吸收了西域的地毯、琉璃等器物，生活起居更加多样。',
    },
    {
      key: 'music', title: '乐 · 琵琶与胡旋舞', iconName: 'music', accent: '#B8841F', tint: '#F6E8CC',
      desc: '琵琶、箜篌与胡旋舞风靡长安，敦煌壁画留下身影。',
      tip: '【乐】琵琶、箜篌等乐器经西域传入中原；胡旋舞来自中亚，在唐代长安非常流行，敦煌壁画中也有乐舞形象。',
    },
  ];
  const lifeCardNodes = lifeCards.map((item, i) =>
    group(
      [
        panel({ id: `x16-card-${item.key}-bg`, name: '生活印记底板', x: 0, y: 0, w: 520, h: 146, radius: 22 }),
        badge(`x16-card-${item.key}-icon`, `生活图标 · ${item.title}`, 18, 16, 44, item.iconName, item.accent, item.tint, 13),
        txt(`x16-card-${item.key}-title`, '生活印记标题', {
          x: 74, y: 14, w: 330, h: 44, text: item.title, size: 23, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`x16-card-${item.key}-desc`, '生活印记说明', {
          x: 20, y: 66, w: 366, h: 64, text: item.desc, size: 17, color: C.body, lh: 1.55, wrap: true,
        }),
      ],
      { id: `x16-life-${item.key}`, name: `生活印记卡 · ${item.title}`, x: 680, y: 244 + i * 158, width: 520, height: 146 },
    ),
  );
  const lifeHotspots = lifeCards.map((item, i) =>
    infoHotspot({
      id: `x16-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 1164, cy: 244 + i * 158 + 96, size: 46,
      label: '细节', color: item.accent, labelPosition: 'left', tipWidth: 340, tip: item.tip,
    }),
  );

  // 右列：填空 + 一句话小结
  const dailyFill = fillBlank({
    id: 'x16-fill-daily', name: '丝路生活填空', x: 1240, y: 244, width: 560, height: 466,
    prefix: '丝路生活 · 填空',
    question: '西域的葡萄、____ 与胡麻传入中原；中原的丝绸、____ 与技术传向西方；唐代长安还流行来自西域的 ____ 舞。',
    blanks: [
      { id: 'x16-blank-1', label: '第 1 空 · 一种牧草', placeholder: '填牧草名', answers: ['苜蓿'], width: 130 },
      { id: 'x16-blank-2', label: '第 2 空 · 一种烧制器皿', placeholder: '填器物', answers: ['瓷器'], width: 130 },
      { id: 'x16-blank-3', label: '第 3 空 · 唐代流行的舞蹈', placeholder: '填舞蹈', answers: ['胡旋'], width: 130 },
    ],
    explanation: '苜蓿与葡萄、胡麻等由西域传入；中原的丝绸、瓷器与造纸术等西传；胡旋舞来自中亚，在唐代长安十分流行。',
    correctText: '全部填对！丝路让生活变得丰富多彩。',
    wrongText: '还有空没填对，读一读左侧标签和中间卡片再试试。',
    variableName: 'silk_ext_fill_daily',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F6EAD4', inputBorder: '#C9AE84', focusColor: C.ochre, accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 18, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });
  const summaryCard = group(
    [
      panel({ id: 'x16-summary-bg', name: '一句话小结底板', x: 0, y: 0, w: 560, h: 150, radius: 22 }),
      badge('x16-summary-icon', '小结图标', 18, 16, 36, 'book', C.ochre, '#F4E3D2', 11),
      txt('x16-summary-title', '小结标题', {
        x: 64, y: 14, w: 400, h: 38, text: '一句话小结', size: 22, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x16-summary-text', '小结正文', {
        x: 20, y: 58, w: 520, h: 80,
        text: '丝路改变的不只是地图：一张胡饼、一把胡床、一段胡旋舞，都是文明交流留在日常生活里的印记。',
        size: 18, color: C.body, lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x16-summary', name: '一句话小结卡片', x: 1240, y: 726, width: 560, height: 150 },
  );

  const prev = prevNav('x16-prev', [act.prev()]);
  const next = nextNav('x16-next', '进入技艺篇', [act.next()]);
  const hint = footerHint('x16-hint', '切换标签看衣食乐，点卡片「细节」热点，翻卡片认识胡床，完成右侧填空；按 H 键看提示');
  const tipToastNode = tipToast('x16-tip', '生活小贴士', '生活小贴士：苜蓿是喂马的牧草，瓷器是烧制的器皿，胡旋舞来自中亚；丝路的交流就藏在一日三餐与起居坐卧里。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, lifeTabs, lifeFlip, ...lifeCardNodes, ...lifeHotspots, dailyFill, summaryCard, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(lifeTabs, 'zoomIn', { startMode: 'delay', delay: 190, duration: 600 });
  animate(lifeFlip, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  lifeCardNodes.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 320 + i * 70, duration: 540 }));
  lifeHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 600 + i * 60, duration: 420 }));
  animate(dailyFill, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(summaryCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [act.setVar('silk_ext_fill_daily', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x16-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x16-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生切换左侧三个标签：在“食”里找葡萄、胡饼与苜蓿，在“衣与用”里找毛织品、织锦与胡床，在“乐与舞”里找琵琶与胡旋舞。再翻看下方翻转卡，认识可折叠的胡床如何改变席地而坐的习惯。中间四张卡片右侧的「细节」热点可补充分说：葡萄、胡萝卜、苜蓿经西域传入，丝绸与织锦工艺西传，胡床与地毯丰富了中原起居，琵琶与胡旋舞风靡唐代长安。最后完成右侧填空：苜蓿、瓷器、胡旋；判分后读一读“一句话小结”。',
    goal: '从衣食住行与乐舞等日常生活切入，感受丝绸之路带来的双向交流，理解文明互鉴就在身边。',
    points: [
      '西域传入中原：葡萄、石榴、胡桃、胡萝卜、苜蓿、胡饼、胡床、琵琶与胡旋舞等。',
      '中原传向西方：丝绸、瓷器、织锦工艺与造纸术等。',
      '胡床是可折叠的坐具，改变了中原席地而坐的习惯。',
      '文明交流不是抽象的概念，它写在一日三餐、衣着起居与乐舞里。',
    ],
    question: '请从你今天的生活里找一找，有没有“沿丝路走来”的东西？',
    answer: '可从食物（葡萄、胡萝卜、石榴、芝麻烧饼）、乐器（琵琶）等举例；引导说明这些事物跨越千山万水才来到我们身边。',
    operation: '切换左侧“食 / 衣与用 / 乐与舞”三个标签；点击中间四张卡片右侧的「细节」热点；点击翻转卡翻面；在右侧三个空格中填写答案并提交；按 F 键全屏、按 H 键切换生活小贴士，点击空白画布收起提示。',
    transition: '物质生活之外，丝路还带来了技艺与艺术——下一站进入第六章「技艺与艺术」。',
    board: '板书：食 · 衣 · 住 · 乐 —— 一张胡饼、一把胡床、一段胡旋舞，都是丝路印记。',
  });
  return p;
}

// ================================================================ 17 第六章 · 技艺与艺术
function buildExtCh6Page(): Page {
  const p = page(
    'silk-ext-ch6',
    '章节 · 技艺与艺术',
    { type: 'gradient', color: '#F6EEDC', color2: '#E0CFB0', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x17-kicker', '第六章 · 技艺与艺术', C.tealDark);
  const num = pageNum('x17-num', 17);
  const title = pageTitle('x17-title', '技艺与艺术：一张纸怎样走到欧洲？', 1200);
  const leadText = txt('x17-lead', '引导语', {
    x: 122, y: 196, w: 1000, h: 42, text: '本章沿着“技术西传、艺术东来”的双向路线，看看丝绸之路上流动的智慧与美感。',
    size: 21, color: C.body, lh: 1.45, wrap: false,
  });
  const hsRoute = infoHotspot({
    id: 'x17-hs-route', name: '热点 · 本章路线', cx: 1156, cy: 218, size: 48,
    label: '本章路线', color: C.teal, labelPosition: 'right', tipWidth: 380,
    tip: '第六章「技艺与艺术」共 5 页：第 18 页造纸术西传 → 第 19 页驼队里的数学 → 第 20 页敦煌壁画里的乐舞 → 第 21 页大事记排序挑战 → 第 22 页医学与天文。',
  });

  // 左列：章节看点的三个标签 + 翻转卡
  const chapterTabs = tabs({
    id: 'x17-tabs',
    name: '技艺与艺术章节看点标签页',
    x: 120,
    y: 244,
    width: 520,
    height: 400,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'x17-tab-paper',
        label: '造纸术',
        icon: 'file',
        title: '造纸术 · 轻便的书写材料',
        body: '• 东汉蔡伦改进造纸术，用树皮、麻头、破布、旧渔网造纸。\n• 纸张轻便便宜，逐渐取代竹简与帛书。\n• 造纸术经中亚、西亚传入欧洲，推动了文化传播。',
      },
      {
        id: 'x17-tab-goods',
        label: '瓷器与丝绸',
        icon: 'layers',
        title: '瓷器与丝绸 · 中国的名片',
        body: '• 瓷器与丝绸是中国外销的“拳头产品”。\n• 海上丝路把瓷器运往东南亚、西亚与东非。\n• 养蚕缫丝等技术逐步外传，影响了世界。',
      },
      {
        id: 'x17-tab-art',
        label: '乐舞与信仰',
        icon: 'music',
        title: '乐舞与信仰 · 东来的艺术',
        body: '• 琵琶、箜篌等乐器与胡旋舞经西域传入中原。\n• 佛教艺术沿丝路东传，在敦煌留下壁画与彩塑。\n• 技术与艺术在丝路上双向流动、互相成就。',
      },
    ],
    style: {
      accent: C.ochre, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE0C5',
      activeTabColor: C.ochreDark, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 25, tabSize: 19,
    },
    shadow: cardShadow,
  });
  const chapterFlip = flip({
    id: 'x17-flip-paper',
    name: '翻转卡片 · 造纸术西行',
    x: 120,
    y: 660,
    width: 520,
    height: 224,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面',
    front: {
      title: '猜一猜：欧洲的造纸术从哪里来？',
      body: '它并不是欧洲人自己发明的。\n点击翻面，看一张纸的西行接力。',
      background: C.cream,
      color: C.ink,
      accent: C.teal,
    },
    back: {
      title: '纸的西行 · 千年接力',
      body: '东汉蔡伦改进造纸术 → 唐代传入中亚 →\n8 世纪巴格达出现造纸坊 → 经开罗传入欧洲。',
      background: C.tealDark,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  // 右侧：五张任务卡
  const missionCards = [
    missionCard({
      id: 'x17-m1', x: 680, y: 244, w: 540, h: 232, num: '01', iconName: 'file',
      accent: C.teal, tint: C.tealPale, title: '造纸术的旅程',
      desc: '沿步骤条看造纸术从长安一路西传到欧洲的千年接力。',
      pageTag: '第 18 页 · 造纸术西传', target: 'silk-ext-tech',
    }),
    missionCard({
      id: 'x17-m2', x: 1240, y: 244, w: 540, h: 232, num: '02', iconName: 'clock',
      accent: C.sunset, tint: '#FBE7D2', title: '驼队里的数学',
      desc: '拖滑块改日行里程，读程序预测输出，算算到敦煌要几天。',
      pageTag: '第 19 页 · 驼队行程编程', target: 'silk-ext-math',
    }),
    missionCard({
      id: 'x17-m3', x: 680, y: 488, w: 540, h: 232, num: '03', iconName: 'music',
      accent: C.ochre, tint: '#F4E3D2', title: '敦煌壁画里的乐舞',
      desc: '点开壁画热点，连一连乐器、乐舞与它们的来源。',
      pageTag: '第 20 页 · 敦煌乐舞连线', target: 'silk-ext-dunhuang',
    }),
    missionCard({
      id: 'x17-m4', x: 1240, y: 488, w: 540, h: 232, num: '04', iconName: 'list',
      accent: '#B8841F', tint: '#F6E8CC', title: '大事记排序挑战',
      desc: '拖动事件排好丝路时间线，用 60 秒计时器挑战自己。',
      pageTag: '第 21 页 · 大事记排序', target: 'silk-ext-timeline-game',
    }),
    missionCard({
      id: 'x17-m5', x: 680, y: 732, w: 1100, h: 172, num: '05', iconName: 'flask',
      accent: C.tealDark, tint: C.tealPale, title: '医学与天文：看不见的交流',
      desc: '点开知识卡、切换标签，认识医学、天文与数学沿丝路的来往。',
      pageTag: '第 22 页 · 医学与天文', target: 'silk-ext-medicine', btnLabel: '去学习',
    }),
  ];

  const prev = prevNav('x17-prev', [act.prev()]);
  const next = nextNav('x17-next', '造纸术西传', [act.next()]);
  const hint = footerHint('x17-hint', '翻卡片猜一猜，切标签看三项技艺，点「本章路线」看全章，或用任务卡直达；按 H 键看清单');
  const routeToast = tipToast('x17-tip', '本章路线清单', '本章路线：第 18 页 造纸术 → 第 19 页 驼队数学 → 第 20 页 敦煌乐舞 → 第 21 页 大事记排序 → 第 22 页 医学与天文。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, hsRoute, chapterTabs, chapterFlip, ...missionCards, prev, next, hint, routeToast);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(hsRoute, 'zoomIn', { startMode: 'delay', delay: 240, duration: 520 });
  animate(chapterTabs, 'zoomIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(chapterFlip, 'riseIn', { startMode: 'delay', delay: 340, duration: 560 });
  missionCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 60, duration: 540 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(title, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('x17-tip', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x17-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x17-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第六章「技艺与艺术」。先请学生切换左侧三个标签，说说造纸术、瓷器与丝绸、乐舞与信仰各自的故事，再翻看翻转卡猜一猜“欧洲的造纸术从哪里来”，了解造纸术经中亚、西亚、开罗传入欧洲的千年接力。接着读右侧五张任务卡，明确本章路线：第 18 页造纸术的旅程、第 19 页驼队里的数学、第 20 页敦煌壁画里的乐舞、第 21 页大事记排序挑战、第 22 页医学与天文。点标题旁的「本章路线」热点或按 H 键可随时查看全章清单。强调丝路上的交流是双向的：技术西传，艺术东来。',
    goal: '明确第六章的学习路线，初步认识造纸术、瓷器、丝绸与敦煌艺术在文明交流中的地位。',
    points: [
      '本章共 5 页：造纸术西传 → 驼队里的数学 → 敦煌乐舞 → 大事记排序 → 医学与天文。',
      '东汉蔡伦改进造纸术；纸张轻便便宜，后来经中亚、西亚传入欧洲。',
      '瓷器与丝绸是中国外销的重要商品，养蚕缫丝等技术逐步外传。',
      '乐舞与佛教艺术沿丝路东来，敦煌莫高窟是中西艺术交融的见证。',
    ],
    question: '为什么说丝绸之路上的交流不是单向的？请举两例。',
    answer: '造纸术、丝绸与瓷器从中国西传；琵琶、胡旋舞、佛教艺术从西域与古印度东传；技术西去、艺术东来，彼此影响。',
    operation: '切换左侧三个标签；点击下方翻转卡翻面；点击「本章路线」热点查看全章；点击右侧任务卡上的按钮直达对应页面；按 H 键或双击标题切换本章清单；按 F 键全屏；点击空白画布收起提示。',
    transition: '先进入第 18 页，沿着步骤条走一遍造纸术的西传旅程。',
    board: '板书：技艺与艺术 = 技术西传（造纸术、丝绸、瓷器）+ 艺术东来（琵琶、胡旋舞、佛教艺术）。',
  });
  return p;
}

// ================================================================ 18 造纸术的旅程
function buildExtTechPage(): Page {
  const p = page(
    'silk-ext-tech',
    '造纸术的旅程',
    { type: 'gradient', color: '#F7EFDE', color2: '#E6D5B7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x18-kicker', '技艺篇 · 技术西传', C.tealDark);
  const num = pageNum('x18-num', 18);
  const title = pageTitle('x18-title', '造纸术的旅程：从长安到欧洲的千年接力');
  const leadText = lead('x18-lead', '先看上方步骤条读西传路线，再完成检测题、切换标签理解造纸术，最后翻卡片总结。');

  const paperStepper = stepper({
    id: 'x18-stepper',
    name: '造纸术西传步骤条',
    x: 120,
    y: 244,
    width: 1680,
    height: 136,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'silk_ext_step',
    steps: [
      { id: 'x18-step-1', title: '东汉 · 蔡伦改进', desc: '105 年，树皮麻头等原料造纸', icon: 'file' },
      { id: 'x18-step-2', title: '唐代 · 传向中亚', desc: '造纸工匠与技艺西行', icon: 'send' },
      { id: 'x18-step-3', title: '8 世纪 · 巴格达', desc: '阿拔斯王朝出现造纸坊', icon: 'layers' },
      { id: 'x18-step-4', title: '约 10 世纪 · 开罗', desc: '纸张传入北非', icon: 'sun' },
      { id: 'x18-step-5', title: '12 世纪 · 欧洲', desc: '经西班牙传入欧洲', icon: 'globe' },
    ],
    style: {
      accent: C.teal, doneColor: C.ochre, lineColor: '#D7BE96', titleColor: C.ink, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 18, descSize: 14, radius: 14,
    },
    shadow: cardShadow,
  });

  const techQuiz = quiz({
    id: 'x18-quiz-tech',
    name: '造纸术检测题 · 改进造纸术的人物',
    x: 120,
    y: 410,
    width: 560,
    height: 470,
    prefix: '技术西传 · 检测',
    question: '东汉时期改进造纸术、使纸张便于书写和推广的是谁？',
    options: [
      { id: 'x18-opt-a', text: '蔡伦', correct: true },
      { id: 'x18-opt-b', text: '张骞', correct: false },
      { id: 'x18-opt-c', text: '毕昇', correct: false },
      { id: 'x18-opt-d', text: '玄奘', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_tech',
    explanation: '东汉蔡伦改进造纸术，用树皮、麻头、破布、旧渔网等为原料；北宋毕昇发明的是活字印刷术，不要混淆。',
    correctText: '回答正确！东汉蔡伦改进造纸术，纸从此轻便便宜。',
    wrongText: '再想一想：改进造纸术的是东汉的哪一位人物？',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.teal,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 20, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  const techTabs = tabs({
    id: 'x18-tabs',
    name: '造纸术知识标签页 · 纸前 / 改进 / 西传',
    x: 700,
    y: 410,
    width: 540,
    height: 470,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'x18-tab-before',
        label: '纸之前',
        icon: 'book',
        title: '纸之前 · 笨重的书写',
        body: '• 商周：文字刻在甲骨、青铜器上。\n• 战国秦汉：主要用竹简、木牍与帛书。\n• 竹简笨重、帛书昂贵，知识传播不易。\n• 纸的出现，让书写更轻便、更便宜。',
      },
      {
        id: 'x18-tab-cai',
        label: '蔡伦改进',
        icon: 'edit',
        title: '蔡伦 · 让纸走向大众',
        body: '• 105 年，东汉蔡伦总结前人经验改进造纸术。\n• 原料：树皮、麻头、破布、旧渔网。\n• 原料易得、成本较低，纸张质量提高。\n• 纸逐渐成为主要书写材料。',
      },
      {
        id: 'x18-tab-west',
        label: '西传影响',
        icon: 'globe',
        title: '西传 · 纸张走向世界',
        body: '• 造纸术经中亚、西亚传入北非与欧洲。\n• 纸比羊皮纸便宜得多，书籍逐渐增多。\n• 抄写与传播知识更容易，推动文化教育。\n• 造纸术是中华文明对世界的重大贡献。',
      },
    ],
    style: {
      accent: C.teal, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE0C5',
      activeTabColor: C.ochreDark, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 25, tabSize: 19,
    },
    shadow: cardShadow,
  });

  const paperFlip = flip({
    id: 'x18-flip-paper',
    name: '翻转卡片 · 纸出现之前',
    x: 1260,
    y: 410,
    width: 540,
    height: 224,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面',
    front: {
      title: '猜一猜：纸出现前，人们用什么写字？',
      body: '甲骨、青铜、竹简、帛书……\n哪一种最笨重？点击翻面看答案。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '竹简与帛书',
      body: '竹简笨重、帛书昂贵；纸轻便又便宜，\n于是逐渐取代它们，成为主要书写材料。',
      background: C.tealDark,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });
  const noteCard = group(
    [
      panel({ id: 'x18-note-bg', name: '西传卡片底板', x: 0, y: 0, w: 540, h: 230, radius: 24 }),
      badge('x18-note-icon', '西传卡片图标', 20, 16, 40, 'book', C.ochre, '#F4E3D2', 12),
      txt('x18-note-title', '西传卡片标题', {
        x: 68, y: 14, w: 400, h: 40, text: '西传卡片', size: 24, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x18-note-text', '西传卡片正文', {
        x: 20, y: 64, w: 500, h: 148,
        text: '8 世纪，造纸术传入巴格达，出现了造纸坊；约 10 世纪传到开罗，12 世纪经西班牙传入欧洲。纸比羊皮纸便宜得多，书籍因此增多，知识传播更广。',
        size: 18, color: C.body, lh: 1.6, wrap: true,
      }),
    ],
    { id: 'x18-note-card', name: '西传知识卡片', x: 1260, y: 654, width: 540, height: 230 },
  );

  const prev = prevNav('x18-prev', [act.prev()]);
  const next = nextNav('x18-next', '驼队里的数学', [act.next()]);
  const hint = footerHint('x18-hint', '点步骤条看西传路线，切换标签了解造纸术，翻卡片猜一猜，完成左侧检测；按 H 键看小知识');
  const tipToastNode = tipToast('x18-tip', '造纸小知识', '小知识：蔡伦用树皮、麻头、破布、旧渔网等容易找到的原料造纸；纸比羊皮纸便宜，推动了书籍与文化传播。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, paperStepper, techQuiz, techTabs, paperFlip, noteCard, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(paperStepper, 'riseIn', { startMode: 'delay', delay: 180, duration: 580 });
  animate(techQuiz, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(techTabs, 'slideInRight', { startMode: 'delay', delay: 260, duration: 620 });
  animate(paperFlip, 'riseIn', { startMode: 'delay', delay: 340, duration: 560 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [act.setVar('silk_ext_quiz_tech', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x18-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x18-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '请学生从左到右点击上方步骤条，读一读造纸术的西传路线：东汉蔡伦改进造纸术；唐代造纸技艺传向中亚；8 世纪巴格达出现造纸坊；约 10 世纪传到开罗；12 世纪经西班牙传入欧洲。接着切换中间三个标签：纸之前人们用甲骨、竹简、帛书书写，竹简笨重、帛书昂贵；蔡伦用树皮、麻头、破布、旧渔网等易得原料改进造纸术；西传后纸比羊皮纸便宜，书籍增多，知识传播更广。然后完成左侧检测题（答案：蔡伦；注意与北宋毕昇的活字印刷术区分）。最后翻看翻转卡，说出纸取代竹简、帛书的原因。',
    goal: '了解造纸术的改进者、主要原料与西传路线，认识这项技术对世界文化传播的贡献。',
    points: [
      '东汉蔡伦改进造纸术，原料为树皮、麻头、破布、旧渔网等，原料易得、成本较低。',
      '纸出现前主要用甲骨、青铜、竹简与帛书；竹简笨重、帛书昂贵。',
      '造纸术经中亚、西亚传入巴格达、开罗，12 世纪经西班牙传入欧洲。',
      '纸比羊皮纸便宜，书籍增多，推动了知识传播与文化教育。',
    ],
    question: '为什么纸最终取代了竹简和帛书？',
    answer: '纸比竹简轻便、比帛书便宜，原料易得、产量更高，便于书写、携带与保存，因此逐渐成为主要书写材料。',
    operation: '点击上方步骤条查看西传各站；切换中间“纸之前 / 蔡伦改进 / 西传影响”三个标签；完成左侧检测题即时判分；点击翻转卡翻面；按 F 键全屏、按 H 键切换小知识，点击空白画布收起提示。',
    transition: '一张纸的旅程要走上千年，驼队走一天又能走多远？下一站用数学和程序算一算。',
    board: '板书：蔡伦（东汉）改进造纸术 → 中亚 → 巴格达 → 开罗 → 欧洲（12 世纪）；竹简重 · 帛书贵 · 纸轻便。',
  });
  return p;
}

// ================================================================ 19 驼队里的数学
function buildExtMathPage(): Page {
  const p = page(
    'silk-ext-math',
    '驼队里的数学',
    { type: 'gradient', color: '#F4F0E2', color2: '#DCEBE6', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const decoSun = shape('ellipse', {
    id: 'x19-deco-sun', name: '装饰日轮', x: 1620, y: 40, width: 240, height: 240,
    fill: { type: 'linear', color: '#F2C879', color2: '#D96B38', angle: 140, opacity: 0.24 },
  });
  const k = kicker('x19-kicker', '技艺篇 · 跨学科 · 数学', C.tealDark);
  const num = pageNum('x19-num', 19);
  const title = pageTitle('x19-title', '驼队里的数学：一天走多远，几天到敦煌？');
  const leadText = lead('x19-lead', '拖滑块改日行里程，读一段小程序预测输出，再点「估算行程」与选择正确答案。');

  // 左列：滑块卡 + 检测题
  const sliderCard = group(
    [
      panel({ id: 'x19-slider-bg', name: '日行里程底板', x: 0, y: 0, w: 560, h: 240, radius: 24 }),
      badge('x19-slider-icon', '日行里程图标', 20, 16, 42, 'clock', C.teal, C.tealPale, 12),
      txt('x19-slider-title', '日行里程标题', {
        x: 72, y: 14, w: 400, h: 42, text: '驼队日行里程', size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      slider({
        id: 'x19-slider', name: '每日行程滑块', x: 20, y: 62, width: 520, height: 96,
        label: '每日行程', min: 20, max: 60, step: 5, value: 30, unit: '里', decimals: 0,
        showValue: true, variableName: 'silk_ext_daily', syncFromVariable: true,
        trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 19,
      }),
      txt('x19-days', '预计天数动态文本', {
        x: 20, y: 166, w: 520, h: 52, text: '到敦煌大约需要：{{ ceil(1700 / silk_ext_daily) }} 天', size: 28, weight: 800, color: C.tealDark, valign: 'middle', lh: 1.3, wrap: false,
      }),
    ],
    { id: 'x19-slider-card', name: '日行里程卡片', x: 120, y: 244, width: 560, height: 240 },
  );

  const mathQuiz = quiz({
    id: 'x19-quiz-math',
    name: '程序输出预测选择题',
    x: 120,
    y: 500,
    width: 560,
    height: 384,
    prefix: '读程序 · 预测输出',
    question: '右边程序会输出什么？（长安到敦煌约 1700 里，每天走 30 里）',
    options: [
      { id: 'x19-opt-a', text: '57', correct: true },
      { id: 'x19-opt-b', text: '56', correct: false },
      { id: 'x19-opt-c', text: '51000', correct: false },
      { id: 'x19-opt-d', text: '1700', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_math',
    explanation: '1700 ÷ 30 = 56.66…，Math.ceil 向上取整得到 57，所以程序输出 57（天）。',
    correctText: '回答正确！1700 ÷ 30 向上取整是 57。',
    wrongText: '再算一算：1700 ÷ 30 结果是 56.66…，Math.ceil 会向上取整。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#EAF1EC', optionHoverBg: '#DCEAE4', accent: C.teal,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 20, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右列：代码块 + 估算面板
  const mathCode = [
    '// 长安到敦煌约 1700 里（教学简化）',
    'const distance = 1700;',
    'const perDay = 30;',
    'const days = Math.ceil(distance / perDay);',
    'console.log(days);',
  ].join('\n');
  const codeBlockNode = codeBlock({
    id: 'x19-code',
    name: '驼队行程估算程序 · JavaScript',
    x: 720,
    y: 244,
    width: 1080,
    height: 360,
    language: 'javascript',
    filename: 'caravan.js',
    code: mathCode,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4],
    style: {
      background: '#2B2118', headerBg: '#3E3125', headerColor: '#F6E7C9', textColor: '#F4E7C9',
      lineNumberColor: '#8C7554', accent: C.gold, fontSize: 21, lineHeight: 1.65, radius: 20, padding: 22,
    },
    shadow: cardShadow,
  });

  const tipPanel = group(
    [
      panel({ id: 'x19-tip-bg', name: '估算面板底板', x: 0, y: 0, w: 1080, h: 260, radius: 24 }),
      badge('x19-tip-icon', '估算面板图标', 20, 18, 42, 'lightbulb', C.ochre, '#F4E3D2', 12),
      txt('x19-tip-title', '估算面板标题', {
        x: 72, y: 16, w: 500, h: 42, text: '估算行程 · 试一试', size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x19-note', '估算反馈动态文本', {
        x: 24, y: 70, w: 1032, h: 94, text: '{{silk_ext_math_note|拖动左侧滑块改变每日行程，再点「估算行程」，看看不同里程需要走多少天。}}',
        size: 21, color: C.body, lh: 1.6, wrap: true,
      }),
      (() => {
        const b = btn({
          id: 'x19-calc-btn', name: '估算行程按钮', x: 24, y: 178, width: 240, height: 54,
          label: '估算行程', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
          style: {
            background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
            fontSize: 22, fontWeight: 700, radius: 27, borderColor: C.teal, borderWidth: 0, paddingX: 20,
          },
        });
        interact(b, 'click', [
          act.audio('asset-silk-chime', false),
          act.branch(
            when('silk_ext_daily', 'gte', '45'),
            [act.setVar('silk_ext_math_note', '每天走 45 里以上：1700 ÷ 45 ≈ 38 天，比每天 30 里快近 20 天；但骆驼与水源很难跟上，风险变大。')],
            [
              act.branch(
                when('silk_ext_daily', 'lte', '25'),
                [act.setVar('silk_ext_math_note', '每天只走 25 里：1700 ÷ 25 = 68 天，行程拖得太长，补给压力也更大。')],
                [act.setVar('silk_ext_math_note', '每天 30～40 里：1700 ÷ 30 ≈ 57 天，是驼队兼顾体力与补给的稳健节奏。')],
              ),
            ],
          ),
          act.show('x19-sparkles', 'none'),
        ]);
        return b;
      })(),
      txt('x19-tip-small', '示意图说明', {
        x: 290, y: 186, w: 770, h: 38, text: '小知识：长安到敦煌约 1700 里（教学示意，简化计算），1 里约 0.5 千米。',
        size: 17, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x19-tip-panel', name: '估算行程面板', x: 720, y: 620, width: 1080, height: 260 },
  );
  const sparkles = effect({
    id: 'x19-sparkles', name: '估算星光', x: 700, y: 640, width: 1200, height: 220,
    kind: 'sparkles', colors: [C.goldBright, C.tealLight, C.cream], count: 20, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x19-prev', [act.prev()]);
  const next = nextNav('x19-next', '看敦煌乐舞', [act.next()]);
  const hint = footerHint('x19-hint', '拖滑块看预计天数，读程序预测输出，点「估算行程」看分支建议；按 H 键看编程小贴士');
  const tipToastNode = tipToast('x19-toast', '编程小贴士', '编程小贴士：Math.ceil(x) 表示向上取整。1700 ÷ 30 = 56.66…，向上取整就是 57 天。', 1240, 120, 560, 64);

  add(p, decoSun, k, num, title, leadText, sliderCard, mathQuiz, codeBlockNode, tipPanel, sparkles, prev, next, hint, tipToastNode);

  animate(decoSun, 'breathe', { startMode: 'delay', delay: 0, duration: 2600 });
  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(sliderCard, 'riseIn', { startMode: 'delay', delay: 180, duration: 560 });
  animate(mathQuiz, 'zoomIn', { startMode: 'delay', delay: 250, duration: 580 });
  animate(codeBlockNode, 'slideInRight', { startMode: 'delay', delay: 220, duration: 620 });
  animate(tipPanel, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [
    act.setVar('silk_ext_daily', '30'),
    act.setVar('silk_ext_math_note', ''),
    act.setVar('silk_ext_quiz_math', ''),
    act.hide('x19-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x19-toast', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x19-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '这是一页跨学科的小探究。先请学生拖动左侧滑块，把每日行程在 20 到 60 里之间调整，观察“到敦煌大约需要多少天”的实时变化（按长安到敦煌约 1700 里计算，属于教学简化）。再读右侧 JavaScript 小程序：distance = 1700，perDay = 30，days = Math.ceil(distance / perDay)，问学生程序会输出什么——1700 ÷ 30 = 56.66…，Math.ceil 向上取整得 57，所以答案是 57。然后点「估算行程」，系统按滑块数值分支给出建议：每天 45 里以上太快、25 里以下太慢、30～40 里最稳健。最后请学生说说：为什么商队不追求走得越快越好？',
    goal: '用乘除与“向上取整”解决真实的行程问题，初步读懂简单程序的含义，体会数学与历史学科的融合。',
    points: [
      '到敦煌约 1700 里（教学示意）；天数 = 总路程 ÷ 每日行程，有余数时向上取整。',
      '1700 ÷ 30 = 56.66…，向上取整为 57 天；Math.ceil 就是向上取整函数。',
      '每日行程越大天数越少，但骆驼体力、水源与补给限制了速度。',
      '商队通常选择 30～40 里的稳健节奏，兼顾效率与安全。',
    ],
    question: '如果每天走 40 里，到敦煌大约需要多少天？比每天 30 里快多少？',
    answer: '1700 ÷ 40 = 42.5，向上取整为 43 天；比每天 30 里的 57 天快约 14 天。',
    operation: '拖动左侧滑块改变每日行程，观察预计天数；读右侧程序并完成下方选择题；点「估算行程」按分支查看建议与星光；按 F 键全屏、按 H 键切换编程小贴士，点击空白画布收起提示。',
    transition: '算好了行程，再去看看丝路另一端的艺术——下一站走进敦煌壁画里的乐舞与信仰。',
    board: '板书：天数 = ⌈总路程 ÷ 每日行程⌉；1700 ÷ 30 = 56.66… → 57 天。',
  });
  return p;
}

// ================================================================ 20 敦煌壁画里的乐舞与信仰
function buildExtDunhuangPage(): Page {
  const p = page(
    'silk-ext-dunhuang',
    '敦煌壁画里的乐舞',
    { type: 'gradient', color: '#F6EEDC', color2: '#E8D3AE', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x20-kicker', '技艺篇 · 敦煌艺术');
  const num = pageNum('x20-num', 20);
  const title = pageTitle('x20-title', '敦煌壁画里的乐舞与信仰');
  const leadText = lead('x20-lead', '点开左侧壁画中的三处热点，再完成右侧连线配对，最后翻卡片看看壁画为何千年不褪色。');

  const arches = [
    { key: 'pipa', title: '琵琶', sub: '来自波斯\n经西域传入', iconName: 'music', iconColor: '#6B3320', color: C.ochre, tip: '【琵琶】源自波斯一带的乐器，经西域传入中原，成为唐代常见的弹拨乐器；敦煌壁画中常见“反弹琵琶”的乐伎形象。' },
    { key: 'dance', title: '胡旋舞', sub: '来自中亚\n粟特乐舞', iconName: 'sparkles', iconColor: '#8C4A2F', color: C.sunset, tip: '【胡旋舞】来自中亚粟特地区的旋转舞，唐代长安十分流行。白居易诗云“弦鼓一声双袖举，回雪飘飖转蓬舞”。' },
    { key: 'buddhism', title: '佛教艺术', sub: '源于古印度\n沿丝路东传', iconName: 'heart', iconColor: '#2A7F86', color: C.teal, tip: '【佛教艺术】佛教源于古印度，沿丝绸之路经西域传入中原；敦煌莫高窟保存了大量壁画与彩塑，1987 年列入《世界遗产名录》。' },
  ];
  const archGroups = arches.map((item, i) =>
    group(
      [
        shape('roundRect', {
          id: `x20-arch-${item.key}-bg`, name: `${item.title}画框底板`, x: 0, y: 0, width: 170, height: 250, radius: 18,
          fill: { type: 'linear', color: '#F6E7C9', color2: '#E3C594', angle: 160, opacity: 1 },
          stroke: { color: '#D9A94E', width: 2.5, opacity: 0.9 },
        }),
        txt(`x20-arch-${item.key}-title`, '画框标题', {
          x: 0, y: 12, w: 170, h: 40, text: item.title, size: 24, weight: 700, color: '#4E2A18', align: 'center', valign: 'middle', lh: 1.3, wrap: false,
        }),
        icon({ id: `x20-arch-${item.key}-icon`, name: `${item.title}图标`, x: 40, y: 64, width: 90, height: 90, icon: item.iconName, color: item.iconColor, strokeWidth: 1.9 }),
        txt(`x20-arch-${item.key}-sub`, '画框说明', {
          x: 8, y: 176, w: 154, h: 66, text: item.sub, size: 16, color: '#5B3A24', align: 'center', lh: 1.5, wrap: true,
        }),
      ],
      { id: `x20-arch-${item.key}`, name: `壁画单元 · ${item.title}`, x: 30 + i * 185, y: 66, width: 170, height: 250 },
    ),
  );
  const mural = group(
    [
      panel({ id: 'x20-mural-bg', name: '壁画底板', x: 0, y: 0, w: 600, h: 400, radius: 28, fill: '#7A3D25', fill2: '#4A2416', angle: 150, stroke: C.goldBright, strokeWidth: 3, shadow: true }),
      txt('x20-mural-title', '壁画标题', {
        x: 28, y: 12, w: 420, h: 44, text: '敦煌壁画里的丝路', serif: true, size: 26, weight: 700, color: C.goldBright, lh: 1.35, wrap: false,
      }),
      ...archGroups,
      txt('x20-mural-note', '壁画说明', {
        x: 28, y: 326, w: 544, h: 56, text: '敦煌莫高窟保存了大量壁画与彩塑，乐舞、飞天与供养人的形象里，藏着东西方艺术的交融。',
        size: 17, color: C.onDarkSoft, lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x20-mural', name: '敦煌壁画展板', x: 120, y: 244, width: 600, height: 400 },
  );
  const archHotspots = arches.map((item, i) =>
    infoHotspot({
      id: `x20-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 120 + 30 + i * 185 + 156, cy: 244 + 66 + 22, size: 44,
      label: '细节', color: item.color, labelPosition: 'bottom', tipWidth: 320, tip: item.tip,
    }),
  );

  const muralFlip = flip({
    id: 'x20-flip-color',
    name: '翻转卡片 · 壁画为何不褪色',
    x: 120,
    y: 660,
    width: 600,
    height: 224,
    radius: 24,
    titleSize: 26,
    bodySize: 19,
    hint: '点击翻面',
    front: {
      title: '猜一猜：敦煌壁画为什么千年不褪色？',
      body: '答案藏在颜料与气候里。\n点击翻面，看看矿物颜料的秘密。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '矿物颜料与干燥气候',
      body: '壁画多用石青、石绿、朱砂、赭石等矿物颜料，\n色彩稳定不易褪；敦煌气候干燥少雨，\n壁画与彩塑因此得以较好保存。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });

  const artMatch = matching({
    id: 'x20-match-art', name: '丝路艺术与来源连线配对', x: 780, y: 244, width: 1020, height: 430,
    prompt: '连一连：把丝路艺术与它的主要来源配对',
    leftTitle: '艺术 / 乐器', rightTitle: '主要来源',
    pairs: [
      { id: 'x20-pair-1', left: '琵琶', right: '波斯（经西域传入）' },
      { id: 'x20-pair-2', left: '胡旋舞', right: '中亚（粟特地区）' },
      { id: 'x20-pair-3', left: '佛教艺术', right: '古印度' },
      { id: 'x20-pair-4', left: '玻璃吹制', right: '地中海沿岸' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'silk_ext_match_dunhuang',
    explanation: '琵琶来自波斯，胡旋舞来自中亚粟特地区，佛教艺术源于古印度，玻璃吹制技术来自地中海沿岸；它们都沿丝绸之路传来，与中原文化交融。',
    correctText: '驼铃连线全对！丝路上的艺术交流是双向的。',
    wrongText: '还有配对不正确，想想它们分别来自哪个地区。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#F2E2C6', correctColor: '#1F8067', wrongColor: '#B3452E', accent: C.teal,
      fontSize: 19, radius: 16,
    },
    shadow: cardShadow,
  });
  const noteCard = group(
    [
      panel({ id: 'x20-note-bg', name: '敦煌遗产底板', x: 0, y: 0, w: 1020, h: 188, radius: 24 }),
      badge('x20-note-icon', '敦煌遗产图标', 20, 18, 42, 'shield', C.ochre, '#F4E3D2', 12),
      txt('x20-note-title', '敦煌遗产标题', {
        x: 72, y: 16, w: 600, h: 42, text: '敦煌 · 世界的文化遗产', size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x20-note-text', '敦煌遗产正文', {
        x: 24, y: 68, w: 972, h: 106,
        text: '莫高窟位于甘肃敦煌，保存了公元 4—14 世纪的壁画、彩塑与文献，1987 年列入《世界遗产名录》。它既是佛教艺术的宝库，也是丝绸之路上中西文化交流的见证。',
        size: 19, color: C.body, lh: 1.6, wrap: true,
      }),
    ],
    { id: 'x20-note-card', name: '敦煌遗产知识卡', x: 780, y: 696, width: 1020, height: 188 },
  );

  const prev = prevNav('x20-prev', [act.prev()]);
  const next = nextNav('x20-next', '去排大事记', [act.next()]);
  const hint = footerHint('x20-hint', '点壁画三处「细节」热点，翻卡片看矿物颜料，完成右侧连线配对；按 H 键看连线提示');
  const tipToastNode = tipToast('x20-tip', '连线提示', '连线提示：琵琶来自波斯，胡旋舞来自中亚粟特，佛教艺术源于古印度，玻璃吹制技术来自地中海沿岸。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, mural, ...archHotspots, muralFlip, artMatch, noteCard, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(mural, 'zoomIn', { startMode: 'delay', delay: 190, duration: 600 });
  archGroups.forEach((groupNode, i) => animate(groupNode, 'zoomIn', { startMode: 'delay', delay: 300 + i * 70, duration: 460 }));
  archHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 580 + i * 60, duration: 420 }));
  animate(muralFlip, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(artMatch, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [act.setVar('silk_ext_match_dunhuang', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x20-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x20-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生看左侧“敦煌壁画”展板：琵琶来自波斯，经西域传入中原；胡旋舞来自中亚粟特地区，在唐代长安风靡一时；佛教艺术源于古印度，沿丝路东传，在敦煌留下大量壁画与彩塑。依次点击三处「细节」热点补充：反弹琵琶的乐伎形象、白居易诗中的胡旋舞、莫高窟 1987 年列入《世界遗产名录》。接着完成右侧连线配对：琵琶—波斯，胡旋舞—中亚，佛教艺术—古印度，玻璃吹制—地中海沿岸；配对结果写入变量便于检查。最后翻看翻转卡，说出壁画千年不褪色的两个原因：矿物颜料稳定，敦煌气候干燥少雨。',
    goal: '认识丝绸之路上的艺术交流，知道琵琶、胡旋舞、佛教艺术与玻璃技术等由不同地区沿丝路传来并彼此交融。',
    points: [
      '琵琶来自波斯，经西域传入中原；胡旋舞来自中亚粟特地区。',
      '佛教艺术源于古印度，沿丝路东传；敦煌莫高窟保存大量壁画与彩塑，1987 年列入《世界遗产名录》。',
      '壁画多用石青、石绿、朱砂、赭石等矿物颜料，色彩稳定；敦煌气候干燥少雨，保存较好。',
      '艺术交流与物产、技术交流一样，都是双向的文明互鉴。',
    ],
    question: '为什么说敦煌是“中西艺术交融的见证”？',
    answer: '敦煌壁画中既有来自波斯、中亚的乐器与乐舞，也有源于古印度的佛教题材，还融合了中原绘画技法与服饰，说明多种文化在这里相遇、交融。',
    operation: '点击壁画三处「细节」热点查看补充知识；点击翻转卡翻面；完成右侧连线配对；点「连线提示」或按 H 键显示提示；按 F 键全屏；点击空白画布收起提示。',
    transition: '把本章学到的技术与艺术串成一条时间线——下一站接受“大事记排序”挑战。',
    board: '板书：艺术东来 = 琵琶（波斯）+ 胡旋舞（中亚）+ 佛教艺术（古印度）+ 玻璃吹制（地中海）。',
  });
  return p;
}

// ================================================================ 21 丝路大事记 · 排序挑战
function buildExtTimelineGamePage(): Page {
  const p = page(
    'silk-ext-timeline-game',
    '大事记排序挑战',
    { type: 'gradient', color: '#F7EFDE', color2: '#EAD8B6', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x21-kicker', '技艺篇 · 时间轴挑战');
  const num = pageNum('x21-num', 21);
  const title = pageTitle('x21-title', '丝路大事记：把历史事件排成一条时间线');
  const leadText = lead('x21-lead', '先看上方历史长卷，再把右侧事件拖动排序；点计时器开始 60 秒挑战，完成后用「核对答案」查看分支反馈。');

  const historyStepper = stepper({
    id: 'x21-stepper',
    name: '丝路大事记长卷步骤条',
    x: 120,
    y: 244,
    width: 1680,
    height: 136,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'silk_ext_tl_step',
    steps: [
      { id: 'x21-step-1', title: '前 138 年', desc: '张骞出使西域', icon: 'send' },
      { id: 'x21-step-2', title: '前 60 年', desc: '西域都护设立', icon: 'shield' },
      { id: 'x21-step-3', title: '105 年', desc: '蔡伦改进造纸术', icon: 'file' },
      { id: 'x21-step-4', title: '629 年', desc: '玄奘西行求法', icon: 'book' },
      { id: 'x21-step-5', title: '1275 年', desc: '马可·波罗来华', icon: 'users' },
      { id: 'x21-step-6', title: '2014 年', desc: '丝路列入世界遗产', icon: 'flag' },
    ],
    style: {
      accent: C.ochre, doneColor: C.teal, lineColor: '#D7BE96', titleColor: C.ink, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 17, descSize: 13, radius: 12,
    },
    shadow: cardShadow,
  });

  const orderTimer = timer({
    id: 'x21-timer', name: '排序挑战 60 秒倒计时', x: 120, y: 400, width: 520, height: 136,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请检查排序',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.ochre, fontSize: 44, radius: 22 },
    shadow: cardShadow,
  });

  const reportCard = group(
    [
      panel({ id: 'x21-report-bg', name: '排序反馈底板', x: 0, y: 0, w: 520, h: 228, radius: 22 }),
      badge('x21-report-icon', '排序反馈图标', 20, 18, 42, 'edit', C.ochre, '#F4E3D2', 12),
      txt('x21-report-title', '排序反馈标题', {
        x: 74, y: 16, w: 320, h: 44, text: '排序反馈', size: 26, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x21-report-text', '排序反馈动态文本', {
        x: 22, y: 68, w: 476, h: 146,
        text: '{{silk_ext_order_report|排好顺序后点「核对答案」，查看时间线反馈。}}',
        size: 19, color: C.body, lh: 1.6, wrap: true,
      }),
    ],
    { id: 'x21-report-card', name: '排序反馈卡片', x: 120, y: 552, width: 520, height: 228 },
  );
  const checkBtn = btn({
    id: 'x21-check-btn', name: '核对答案按钮', x: 120, y: 796, width: 250, height: 56,
    label: '核对答案', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 22, fontWeight: 700, radius: 28, borderColor: C.ochre, borderWidth: 0, paddingX: 20,
    },
  });
  const resetBtn = btn({
    id: 'x21-reset-btn', name: '重置本页按钮', x: 390, y: 796, width: 250, height: 56,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 21, fontWeight: 600, radius: 28, borderColor: '#C9AE84', borderWidth: 2, paddingX: 18,
    },
  });
  const sparkles = effect({
    id: 'x21-sparkles', name: '排序正确星光', x: 110, y: 540, width: 540, height: 120,
    kind: 'sparkles', colors: [C.goldBright, C.tealLight, C.cream], count: 18, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const orderSort = sortable({
    id: 'x21-sort', name: '拖拽排序 · 丝路大事年表', x: 680, y: 400, width: 1120, height: 470,
    prompt: '按时间先后，把下列事件拖成正确顺序',
    items: [
      { id: 'x21-item-dh', text: '公元前 60 年 · 西域都护设立' },
      { id: 'x21-item-mk', text: '1275 年 · 马可·波罗来华' },
      { id: 'x21-item-zq', text: '公元前 138 年 · 张骞出使西域' },
      { id: 'x21-item-cai', text: '105 年 · 蔡伦改进造纸术' },
      { id: 'x21-item-sy', text: '2014 年 · 丝路列入世界遗产' },
      { id: 'x21-item-xz', text: '629 年 · 玄奘西行求法' },
    ],
    correctOrder: ['x21-item-zq', 'x21-item-dh', 'x21-item-cai', 'x21-item-xz', 'x21-item-mk', 'x21-item-sy'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'silk_ext_sort',
    explanation: '按时间：张骞出使（前 138）→ 西域都护（前 60）→ 蔡伦改进造纸术（105）→ 玄奘西行（629）→ 马可·波罗来华（1275）→ 丝路申遗（2014）。',
    correctText: '排序正确！你已理清丝路大事的时间线。',
    wrongText: '顺序还不对，先找最早与最晚的事件，再比较相邻事件的年代。',
    style: {
      promptColor: C.ink, itemBg: C.cream, itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: '#F3E4C8', activeBorder: C.ochre, correctColor: '#1F8067', wrongColor: '#B3452E',
      accent: C.teal, fontSize: 17, radius: 12,
    },
    shadow: cardShadow,
  });

  const prev = prevNav('x21-prev', [act.prev()]);
  const next = nextNav('x21-next', '医学与天文', [act.next()]);
  const hint = footerHint('x21-hint', '在右侧拖动事件后点「检查顺序」，再点「核对答案」看分支反馈；按 H 键看排序技巧');
  const tipToastNode = tipToast('x21-tip', '排序技巧提示', '排序技巧：先找最早的事件（张骞出使，前 138 年）与最晚的事件（丝路申遗，2014 年），再比较中间事件的年代先后。', 1240, 120, 560, 64);
  const checkPulse = animate(checkBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });

  add(p, k, num, title, leadText, historyStepper, orderTimer, reportCard, checkBtn, resetBtn, sparkles, orderSort, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(historyStepper, 'riseIn', { startMode: 'delay', delay: 180, duration: 580 });
  animate(orderTimer, 'riseIn', { startMode: 'delay', delay: 260, duration: 540 });
  animate(reportCard, 'riseIn', { startMode: 'delay', delay: 340, duration: 540 });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 500, duration: 480 });
  animate(orderSort, 'slideInRight', { startMode: 'delay', delay: 220, duration: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(checkBtn, 'click', [
    act.setVar('silk_ext_order_report', '正在核对你的排序…'),
    act.wait(220),
    act.branch(
      when('silk_ext_sort', 'eq', '1'),
      [
        act.setVar('silk_ext_order_report', '排序完全正确！前 138 张骞出使 → 前 60 西域都护 → 105 蔡伦改进造纸术 → 629 玄奘西行 → 1275 马可·波罗来华 → 2014 丝路申遗。'),
        act.audio('asset-silk-chime', false),
        act.show('x21-sparkles', 'none'),
      ],
      [
        act.branch(
          when('silk_ext_sort', 'eq', '0'),
          [
            act.setVar('silk_ext_order_report', '顺序还不对：先确定最早与最晚的事件，再比较中间事件的年代先后。'),
            act.audio('asset-silk-gong', false),
          ],
          [act.setVar('silk_ext_order_report', '还没有提交排序：先在右侧拖动排好顺序，点「检查顺序」，再回来点「核对答案」。')],
        ),
      ],
    ),
  ]);
  interact(checkBtn, 'hoverEnter', [act.show('x21-tip', 'fade')]);
  interact(checkBtn, 'hoverLeave', [act.hide('x21-tip', 'fade')]);
  interact(checkBtn, 'pressDown', [act.play('x21-check-btn', checkPulse.id)]);
  interact(checkBtn, 'pressUp', [act.stop('x21-check-btn', checkPulse.id, true)]);
  interact(resetBtn, 'click', [
    act.setVar('silk_ext_sort', ''),
    act.setVar('silk_ext_order_report', ''),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('silk_ext_sort', ''),
    act.setVar('silk_ext_order_report', ''),
    act.setVar('silk_ext_tl_step', '0'),
    act.hide('x21-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x21-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x21-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生依次点击上方长卷步骤条，读一读六个时间节点：前 138 年张骞出使西域、前 60 年西域都护设立、105 年蔡伦改进造纸术、629 年玄奘西行求法、1275 年马可·波罗来华、2014 年丝路列入世界遗产。随后在右侧拖动事件排成正确顺序，点击排序卡片里的「检查顺序」，系统会把结果写入变量：答对为 1、答错为 0。完成后再点「核对答案」，程序等待 220 毫秒后按变量分支给出反馈：答对显示完整时间线并放出星光；答错提示比较年代；未提交则提醒先排序。可点「重置本页」打乱重来，也可点上方计时器进行 60 秒限时挑战。',
    goal: '按时间顺序梳理丝绸之路的重要事件，巩固“张骞出使—西域都护—造纸术改进—玄奘西行—马可·波罗来华—申遗”的时间线。',
    points: [
      '前 138 年张骞出使西域；前 60 年西域都护设立，西域正式归属中央政权。',
      '105 年蔡伦改进造纸术；629 年玄奘西行求法；1275 年马可·波罗来华。',
      '2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》。',
      '排序结果写入变量（答对 1 / 答错 0），「核对答案」用等待与条件分支给出反馈。',
    ],
    question: '在六个事件中，哪两个事件相隔时间最长？大约相隔多少年？',
    answer: '张骞出使（前 138 年）与蔡伦改进造纸术（105 年）相隔约 243 年；或张骞出使与前 60 年西域都护相隔约 78 年。引导学生比较年代时注意公元前后的计算。',
    operation: '点击上方长卷步骤条查看各时间节点；在右侧拖动事件条目调整顺序后点「检查顺序」；点「核对答案」查看分支反馈与星光；点「重置本页」重新开始；点计时器开始 60 秒倒计时；鼠标移到「核对答案」或按 H 键显示排序技巧；按住按钮触发脉冲；按 F 键全屏，点击空白画布收起提示。',
    transition: '把技术、艺术与大事串成时间线后，再去看看丝路上看不见的科学交流。',
    board: '板书：前 138 张骞 → 前 60 西域都护 → 105 蔡伦 → 629 玄奘 → 1275 马可·波罗 → 2014 申遗。',
  });
  return p;
}

// ================================================================ 22 医学与天文
function buildExtMedicinePage(): Page {
  const p = page(
    'silk-ext-medicine',
    '医学与天文',
    { type: 'gradient', color: '#F4F0E2', color2: '#DCEBE6', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x22-kicker', '技艺篇 · 科学交流', C.tealDark);
  const num = pageNum('x22-num', 22);
  const title = pageTitle('x22-title', '医学与天文：丝路上看不见的交流');
  const leadText = lead('x22-lead', '除了丝绸与瓷器，医学、天文与数学也沿丝路往来。点开左侧知识卡，切换标签，完成检测与打卡。');

  const knowledge = [
    {
      key: 'med', title: '医学 · 药香里的往来', iconName: 'heart', accent: C.teal, tint: C.tealPale,
      desc: '乳香、没药、诃子等药物经丝路传入；阿拉伯医学典籍也传入中国。',
      tip: '【医学】乳香、没药、诃子等药物随商旅传入；唐代《新修本草》等书中已收录外来药物。阿拉伯医学与中医在丝路上互相借鉴。',
    },
    {
      key: 'astro', title: '天文 · 观星与历法', iconName: 'sun', accent: C.sunset, tint: '#FBE7D2',
      desc: '元代设回回司天监，阿拉伯天文学与历法知识传入中国。',
      tip: '【天文】元代设立回回司天监，阿拉伯天文学家带来天文仪器与历法知识；郭守敬编订《授时历》，一年定为 365.2425 天，精度很高。',
    },
    {
      key: 'math', title: '数学 · 数字与算法', iconName: 'grid', accent: C.ochre, tint: '#F4E3D2',
      desc: '阿拉伯数字与历算方法沿丝路传播，便利了东西方的计算。',
      tip: '【数学】阿拉伯数字与历算方法沿丝路传播，促进了东西方计算与商业记账；数学像一支“看不见的丝路商队”。',
    },
  ];
  const knowledgeCards = knowledge.map((item, i) =>
    group(
      [
        panel({ id: `x22-card-${item.key}-bg`, name: '知识卡底板', x: 0, y: 0, w: 520, h: 196, radius: 24 }),
        badge(`x22-card-${item.key}-icon`, `知识卡图标 · ${item.title}`, 18, 16, 44, item.iconName, item.accent, item.tint, 13),
        txt(`x22-card-${item.key}-title`, '知识卡标题', {
          x: 72, y: 14, w: 340, h: 44, text: item.title, size: 23, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`x22-card-${item.key}-desc`, '知识卡说明', {
          x: 20, y: 68, w: 360, h: 104, text: item.desc, size: 17, color: C.body, lh: 1.55, wrap: true,
        }),
      ],
      { id: `x22-kn-${item.key}`, name: `知识卡 · ${item.title}`, x: 120, y: 244 + i * 212, width: 520, height: 196 },
    ),
  );
  const knowledgeHotspots = knowledge.map((item, i) =>
    infoHotspot({
      id: `x22-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 592, cy: 244 + i * 212 + 104, size: 46,
      label: '细节', color: item.accent, labelPosition: 'left', tipWidth: 340, tip: item.tip,
    }),
  );

  const medFlip = flip({
    id: 'x22-flip-med',
    name: '翻转卡片 · 医典',
    x: 680,
    y: 244,
    width: 540,
    height: 206,
    radius: 24,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面',
    front: {
      title: '猜一猜：《医典》是谁的著作？',
      body: '它曾长期被欧洲医学院用作教材。\n点击翻面，认识这位阿拉伯医学家。',
      background: C.cream,
      color: C.ink,
      accent: C.teal,
    },
    back: {
      title: '伊本·西那 · 《医典》',
      body: '阿拉伯医学家伊本·西那著《医典》，\n系统总结古希腊、波斯与阿拉伯医学，\n长期被欧洲医学院用作教材。',
      background: C.tealDark,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });
  const medQuiz = quiz({
    id: 'x22-quiz-med',
    name: '医学与天文检测题 · 回回司天监',
    x: 680,
    y: 468,
    width: 540,
    height: 416,
    prefix: '科学交流 · 检测',
    question: '元代设立了哪个机构，把阿拉伯天文学与历法引入中国？',
    options: [
      { id: 'x22-opt-a', text: '回回司天监', correct: true },
      { id: 'x22-opt-b', text: '太医院', correct: false },
      { id: 'x22-opt-c', text: '翰林院', correct: false },
      { id: 'x22-opt-d', text: '市舶司', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_med',
    explanation: '元代设回回司天监，回回天文学家带来阿拉伯天文仪器与历法知识；元代郭守敬编订《授时历》，一年定为 365.2425 天。',
    correctText: '回答正确！元代设回回司天监，引入阿拉伯天文学。',
    wrongText: '再想一想：哪个机构的名字里有“回回”与“天”的意思？',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#EAF1EC', optionHoverBg: '#DCEAE4', accent: C.teal,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 19, questionSize: 22, radius: 20,
    },
    shadow: cardShadow,
  });

  const medTabs = tabs({
    id: 'x22-tabs',
    name: '医学天文数学标签页',
    x: 1260,
    y: 244,
    width: 540,
    height: 400,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'x22-tab-med',
        label: '医学',
        icon: 'heart',
        title: '医学 · 药香里的往来',
        body: '• 乳香、没药、诃子等外来药物传入中原。\n• 阿拉伯医学家伊本·西那著《医典》。\n• 中外医学在丝路上互相借鉴、共同发展。',
      },
      {
        id: 'x22-tab-astro',
        label: '天文',
        icon: 'sun',
        title: '天文 · 观星与历法',
        body: '• 元代设回回司天监，引入阿拉伯天文仪器与历法。\n• 郭守敬编订《授时历》，一年定为 365.2425 天。\n• 天文知识服务于农业与航海。',
      },
      {
        id: 'x22-tab-math',
        label: '数学',
        icon: 'grid',
        title: '数学 · 数字与算法',
        body: '• 阿拉伯数字与历算方法沿丝路传播。\n• 便利了商业记账与天文计算。\n• 数学与商业、航海互相促进。',
      },
    ],
    style: {
      accent: C.teal, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE0C5',
      activeTabColor: C.ochreDark, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 25, tabSize: 19,
    },
    shadow: cardShadow,
  });
  const checkInCard = group(
    [
      panel({ id: 'x22-checkin-bg', name: '知识打卡底板', x: 0, y: 0, w: 540, h: 224, radius: 24 }),
      badge('x22-checkin-icon', '知识打卡图标', 18, 16, 40, 'star', C.ochre, '#F4E3D2', 12),
      txt('x22-checkin-title', '知识打卡标题', {
        x: 68, y: 14, w: 360, h: 40, text: '知识打卡', size: 24, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x22-points', '知识打卡动态文本', {
        x: 20, y: 62, w: 500, h: 48, text: '知识打卡：{{silk_points}} 次', size: 27, weight: 700, color: C.ochreDark, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('x22-checkin-note', '知识打卡说明', {
        x: 20, y: 112, w: 500, h: 38, text: '每点一次打卡 +1，记录你在本章的发现。', size: 16, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
      }),
      (() => {
        const b = btn({
          id: 'x22-point-btn', name: '知识打卡按钮', x: 20, y: 160, width: 220, height: 46,
          label: '打卡 +1', icon: 'star', iconPosition: 'left', hoverEffect: 'lift',
          style: {
            background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
            fontSize: 20, fontWeight: 700, radius: 23, borderColor: C.ochre, borderWidth: 0, paddingX: 18,
          },
        });
        interact(b, 'click', [act.addVar('silk_points', '1'), act.audio('asset-silk-chime', false)]);
        return b;
      })(),
    ],
    { id: 'x22-checkin', name: '知识打卡卡片', x: 1260, y: 660, width: 540, height: 224 },
  );

  const prev = prevNav('x22-prev', [act.prev()]);
  const next = nextNav('x22-next', '进入丝路新篇', [act.next()]);
  const hint = footerHint('x22-hint', '点知识卡的「细节」热点，切标签读医学天文数学，翻卡片猜《医典》，完成检测；按 H 键看提示');
  const tipToastNode = tipToast('x22-tip', '科学交流小知识', '小知识：乳香、没药、诃子等药物沿丝路传入；元代设回回司天监引入阿拉伯天文学；郭守敬《授时历》一年 365.2425 天。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, ...knowledgeCards, ...knowledgeHotspots, medFlip, medQuiz, medTabs, checkInCard, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  knowledgeCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 70, duration: 540 }));
  knowledgeHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 500 + i * 60, duration: 420 }));
  animate(medFlip, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(medQuiz, 'zoomIn', { startMode: 'delay', delay: 260, duration: 600 });
  animate(medTabs, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(checkInCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [act.setVar('silk_ext_quiz_med', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x22-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x22-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生点开左侧三张知识卡的「细节」热点：乳香、没药、诃子等药物沿丝路传入，阿拉伯医学典籍也传入中国；元代设回回司天监，把阿拉伯天文仪器与历法引入中国；阿拉伯数字与历算方法沿丝路传播，便利了商业记账与天文计算。再翻看翻转卡认识伊本·西那的《医典》，切换右侧“医学 / 天文 / 数学”标签梳理要点。完成中间检测题：元代设立的是回回司天监（不是太医院、翰林院或市舶司）。最后点「打卡 +1」记录本章发现，打卡次数会同步显示在动态文本里。',
    goal: '认识丝绸之路上的科学交流，了解医学、天文与数学如何沿线传播并互相促进，打破“丝路只有商品往来”的单一认识。',
    points: [
      '药物与医学：乳香、没药、诃子等沿丝路传入；阿拉伯医学家伊本·西那著《医典》。',
      '天文：元代设回回司天监，引入阿拉伯天文学与历法；郭守敬编订《授时历》，一年 365.2425 天。',
      '数学：阿拉伯数字与历算方法沿丝路传播，便利了计算与记账。',
      '科学交流与商品、艺术交流一样，是文明互鉴的重要组成部分。',
    ],
    question: '为什么说“看不见的交流”同样重要？',
    answer: '药物、历法、数字与算法的传播改善了人们的健康、农时与计算方式，影响深远；它们不像丝绸瓷器那样看得见，却深刻改变了生活。',
    operation: '点击三张知识卡的「细节」热点；点击翻转卡翻面认识《医典》；切换右侧标签；完成检测题即时判分；点「打卡 +1」累计打卡次数；按 F 键全屏、按 H 键切换小知识，点击空白画布收起提示。',
    transition: '走过千年的技艺与科学，下一站翻开“丝路新篇”，看看这条古道在今天怎样延续。',
    board: '板书：看不见的交流 = 医学（药物与《医典》）+ 天文（回回司天监、授时历）+ 数学（数字与算法）。',
  });
  return p;
}

// ================================================================ 23 第七章 · 丝路新篇
function buildExtCh7Page(): Page {
  const p = page(
    'silk-ext-ch7',
    '章节 · 丝路新篇',
    { type: 'gradient', color: '#123638', color2: '#2A7F86', angle: 155 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );

  const decoGlobe = icon({
    id: 'x23-deco-globe', name: '章节装饰地球', x: 1060, y: 112, width: 156, height: 156,
    icon: 'globe', color: C.goldBright, strokeWidth: 1.4,
  });
  decoGlobe.opacity = 0.34;

  const k = txt('x23-kicker', '栏目眉标', {
    x: 120, y: 66, w: 900, h: 40, text: '第七章 · 丝路新篇', size: 21, weight: 700,
    color: C.goldBright, ls: 4, valign: 'middle', lh: 1.3, wrap: false,
  });
  const num = pageNum('x23-num', 23, true);
  const title = txt('x23-title', '页面标题', {
    x: 120, y: 112, w: 900, h: 82, text: '丝路新篇：古老商路怎样走到今天？', serif: true, size: 54, weight: 800,
    color: C.onDark, lh: 1.24, wrap: true,
  });
  const leadText = txt('x23-lead', '引导语', {
    x: 122, y: 196, w: 1240, h: 42, text: '从申遗保护到中欧班列，从“一带一路”到文明互鉴——这条路的下一章，由我们续写。',
    size: 22, color: C.onDarkSoft, lh: 1.45, wrap: false,
  });

  const newStepper = stepper({
    id: 'x23-stepper',
    name: '丝路新篇三站步骤条',
    x: 120,
    y: 244,
    width: 1680,
    height: 116,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'silk_ext_ch7_step',
    steps: [
      { id: 'x23-step-1', title: '千年古道', desc: '汉唐至明清，丝路连接东西方', icon: 'clock' },
      { id: 'x23-step-2', title: '走向申遗', desc: '2014 年列入《世界遗产名录》', icon: 'shield' },
      { id: 'x23-step-3', title: '今日联通', desc: '“一带一路”与中欧班列续写新篇', icon: 'globe' },
    ],
    style: {
      accent: C.teal, doneColor: C.ochre, lineColor: '#D7BE96', titleColor: C.ink, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 20, descSize: 15, radius: 14,
    },
    shadow: cardShadow,
  });

  const missionCards = [
    missionCard({
      id: 'x23-m1', x: 120, y: 384, w: 540, h: 196, num: '01', iconName: 'thumbsUp',
      accent: C.teal, tint: C.tealPale, title: '文明互鉴投票',
      desc: '四个观点，一票定音：你认同哪一条丝路启示？',
      pageTag: '第 24 页 · 文明互鉴投票', target: 'silk-ext-vote',
    }),
    missionCard({
      id: 'x23-m2', x: 680, y: 384, w: 540, h: 196, num: '02', iconName: 'send',
      accent: C.sunset, tint: '#FBE7D2', title: '从驼铃到班列',
      desc: '对比古代驼队与今日中欧班列、海运与数字丝路。',
      pageTag: '第 25 页 · 从驼铃到班列', target: 'silk-ext-modern',
    }),
    missionCard({
      id: 'x23-m3', x: 1240, y: 384, w: 540, h: 196, num: '03', iconName: 'shield',
      accent: C.ochre, tint: '#F4E3D2', title: '守护丝路遗产',
      desc: '认识世界遗产，点开三处遗产地，许下守护承诺。',
      pageTag: '第 26 页 · 守护丝路遗产', target: 'silk-ext-heritage',
    }),
    missionCard({
      id: 'x23-m4', x: 120, y: 594, w: 540, h: 196, num: '04', iconName: 'trophy',
      accent: '#B8841F', tint: '#F6E8CC', title: '丝路闯关赛',
      desc: '90 秒限时挑战两道题，提交报告看分支判定。',
      pageTag: '第 27 页 · 限时闯关赛', target: 'silk-ext-gauntlet',
    }),
    missionCard({
      id: 'x23-m5', x: 680, y: 594, w: 540, h: 196, num: '05', iconName: 'edit',
      accent: C.tealDark, tint: C.tealPale, title: '丝路名片',
      desc: '选一个研学站点，填空并生成一张丝路名片。',
      pageTag: '第 28 页 · 丝路名片', target: 'silk-ext-card',
    }),
    missionCard({
      id: 'x23-m6', x: 1240, y: 594, w: 540, h: 196, num: '06', iconName: 'refresh',
      accent: C.ochreDark, tint: '#F4E3D2', title: '研学复盘',
      desc: '连线复盘关键词，点亮三问，准备走进课堂小结。',
      pageTag: '第 29 页 · 研学复盘', target: 'silk-ext-review',
    }),
  ];

  const stripText = txt('x23-strip-text', '章节完成提示', {
    x: 120, y: 814, w: 1380, h: 44, text: '点任务卡「去挑战」直达对应页面；六站全部完成后，进入第 30 页「课堂小结」收束全课。',
    size: 19, color: C.onDarkSoft, valign: 'middle', lh: 1.45, wrap: false,
  });
  const hsChapter = hotspot({
    id: 'x23-hs-chapter', name: '热点 · 本章导览', x: 1672, y: 812, width: 48, height: 48,
    label: '本章导览', tip: '第七章「丝路新篇」共 6 页：第 24 页文明互鉴投票 → 第 25 页从驼铃到班列 → 第 26 页守护丝路遗产 → 第 27 页丝路闯关赛 → 第 28 页丝路名片 → 第 29 页研学复盘，最后进入第 30 页课堂小结。',
    color: C.goldBright, labelColor: C.onDark, labelPosition: 'left', pulse: true, tipWidth: 400,
  });

  const prev = prevNav('x23-prev', [act.prev()]);
  const next = nextNav('x23-next', '文明互鉴投票', [act.next()]);
  const hint = extHint('x23-hint', '点任务卡「去挑战」直达，点「本章导览」看全章；按 H 键看提示，完成后进入第 30 页小结', true);
  const tipToastNode = tipToast('x23-tip', '本章提示', '本章提示：先投票、再对比古今丝路、守护遗产、限时闯关、制作名片、最后复盘，六站完成即可进入课堂小结。', 1240, 120, 560, 64);

  add(p, decoGlobe, k, num, title, leadText, newStepper, ...missionCards, stripText, hsChapter, prev, next, hint, tipToastNode);

  animate(decoGlobe, 'spinLoop', { startMode: 'delay', delay: 0, duration: 9000 });
  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(newStepper, 'riseIn', { startMode: 'delay', delay: 180, duration: 580 });
  missionCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 50, duration: 540 }));
  animate(stripText, 'fadeIn', { startMode: 'delay', delay: 580, duration: 520 });
  animate(hsChapter, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(title, 'doubleClick', [act.audio('asset-silk-gong', false), act.toggle('x23-tip', 'pop')]);
  interact(p, 'pageEnter', [act.setVar('silk_ext_ch7_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x23-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x23-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第七章「丝路新篇」。请学生点击上方三站步骤条：千年古道——汉唐至明清，丝路连接东西方；走向申遗——2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》；今日联通——“一带一路”倡议与中欧班列续写新篇。再读右侧六张任务卡，明确本章要完成的六个挑战：第 24 页文明互鉴投票、第 25 页从驼铃到班列、第 26 页守护丝路遗产、第 27 页丝路闯关赛、第 28 页丝路名片、第 29 页研学复盘。可点击「本章导览」热点或按 H 键查看全章清单。强调：古老的丝路没有消失，它正以遗产保护、互联互通与文明互鉴的方式延续到今天。',
    goal: '明确第七章的学习任务与路线，理解丝路从古代商路到世界遗产、再到今日互联互通的延续与发展。',
    points: [
      '本章共 6 页：投票 → 古今对比 → 守护遗产 → 限时闯关 → 丝路名片 → 研学复盘。',
      '2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，由中国、哈萨克斯坦、吉尔吉斯斯坦联合申报。',
      '2013 年提出共建“一带一路”倡议；中欧班列、港口与数字贸易让联通更便捷。',
      '丝路精神——和平合作、开放包容、互学互鉴、互利共赢——延续至今。',
    ],
    question: '古老的丝绸之路为什么在今天仍然重要？',
    answer: '丝路留下了世界遗产与文明互鉴的历史经验；“一带一路”倡议承继丝路精神，通过交通、贸易与文化交流促进沿线国家共同发展。',
    operation: '点击上方三站步骤条；点击右侧任务卡上的按钮直达对应页面；点击「本章导览」热点查看全章；按 H 键或双击标题切换本章提示；按 F 键全屏；点击空白画布收起提示。',
    transition: '先来投出你对丝路启示的一票——进入第 24 页「文明互鉴投票」。',
    board: '板书：丝路新篇 = 千年古道 → 走向申遗（2014）→ 今日联通（一带一路 · 中欧班列）。',
  });
  return p;
}

// ================================================================ 24 文明互鉴 · 课堂投票
function buildExtVotePage(): Page {
  const p = page(
    'silk-ext-vote',
    '文明互鉴投票',
    { type: 'gradient', color: '#F8F0DF', color2: '#EAD8B8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x24-kicker', '新篇篇 · 课堂投票');
  const num = pageNum('x24-num', 24);
  const title = pageTitle('x24-title', '文明互鉴：丝路留给我们最重要的启示？', 1100);
  const leadText = lead('x24-lead', '点击你认同的观点投票，可以多次投票；再点「查看投票结论」看看多数同学的选择。');

  const options = [
    { key: 'a', letter: 'A', title: '开放包容', iconName: 'globe', accent: C.teal, tint: C.tealPale, desc: '不同文明彼此敞开大门，物产、技术与思想才能相遇。', varName: 'silk_vote_a' },
    { key: 'b', letter: 'B', title: '互利共赢', iconName: 'share', accent: C.sunset, tint: '#FBE7D2', desc: '商旅往来，双方都得到需要的东西，交流才能长久。', varName: 'silk_vote_b' },
    { key: 'c', letter: 'C', title: '和平合作', iconName: 'users', accent: C.ochre, tint: '#F4E3D2', desc: '使者与商队平安往来，靠的是沿途各国的共同维护。', varName: 'silk_vote_c' },
    { key: 'd', letter: 'D', title: '互学互鉴', iconName: 'book', accent: '#B8841F', tint: '#F6E8CC', desc: '取长补短、共同进步，文明因交流而多彩。', varName: 'silk_vote_d' },
  ];

  const voteCards = options.map((item, i) => {
    const x = i % 2 === 0 ? 120 : 520;
    const y = i < 2 ? 244 : 536;
    const id = `x24-vote-${item.key}`;
    const voteBtn = btn({
      id: `${id}-btn`, name: `${item.title} · 投一票按钮`, x: 200, y: 166, width: 160, height: 50,
      label: '投一票', icon: 'thumbsUp', iconPosition: 'left', hoverEffect: 'scale',
      style: {
        background: item.accent, hoverBackground: item.accent, textColor: C.onDark,
        fontSize: 20, fontWeight: 700, radius: 25, borderColor: item.accent, borderWidth: 0, paddingX: 16,
      },
    });
    interact(voteBtn, 'click', [
      act.addVar(item.varName, '1'),
      act.addVar('silk_vote_total', '1'),
      act.setVar('silk_vote_note', ''),
      act.audio('asset-silk-chime', false),
      act.show('x24-sparkles', 'none'),
    ]);
    return group(
      [
        panel({ id: `${id}-bg`, name: '观点卡底板', x: 0, y: 0, w: 380, h: 272, radius: 24 }),
        badge(`${id}-icon`, `观点图标 · ${item.title}`, 20, 16, 44, item.iconName, item.accent, item.tint, 13),
        txt(`${id}-letter`, '观点序号', {
          x: 320, y: 18, w: 40, h: 36, text: item.letter, serif: true, size: 24, weight: 700, color: '#C1A77F', align: 'right', lh: 1.3, wrap: false,
        }),
        txt(`${id}-title`, '观点标题', {
          x: 74, y: 14, w: 240, h: 44, text: item.title, size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`${id}-desc`, '观点说明', {
          x: 20, y: 68, w: 340, h: 88, text: item.desc, size: 18, color: C.body, lh: 1.55, wrap: true,
        }),
        txt(`${id}-count`, '票数动态文本', {
          x: 20, y: 164, w: 170, h: 54, text: `{{${item.varName}}} 票`, size: 32, weight: 800, color: C.ochreDark, valign: 'middle', lh: 1.3, wrap: false,
        }),
        voteBtn,
      ],
      { id, name: `观点卡 · ${item.title}`, x, y, width: 380, height: 272 },
    );
  });

  // 右侧：结果看板
  const resultRows = options.map((item, i) => {
    const y = 118 + i * 52;
    return [
      shape('roundRect', { id: `x24-row-${item.key}-bg`, name: `结果行底板 ${item.letter}`, x: 24, y, width: 812, height: 46, radius: 14, fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 } }),
      txt(`x24-row-${item.key}-name`, '结果行名称', {
        x: 40, y, w: 460, h: 46, text: `${item.letter} · ${item.title}`, size: 21, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt(`x24-row-${item.key}-count`, '结果行票数', {
        x: 520, y, w: 300, h: 46, text: `{{${item.varName}}} 票`, size: 22, weight: 700, color: C.ochreDark, align: 'right', valign: 'middle', lh: 1.35, wrap: false,
      }),
    ];
  });

  const leaderText = "目前领先：{{ silk_vote_a + silk_vote_b + silk_vote_c + silk_vote_d == 0 ? '还没有人投票' : (silk_vote_a >= silk_vote_b && silk_vote_a >= silk_vote_c && silk_vote_a >= silk_vote_d ? 'A 开放包容' : (silk_vote_b >= silk_vote_c && silk_vote_b >= silk_vote_d ? 'B 互利共赢' : (silk_vote_c >= silk_vote_d ? 'C 和平合作' : 'D 互学互鉴'))) }}";
  const conclusionText = "{{ silk_vote_a + silk_vote_b + silk_vote_c + silk_vote_d == 0 ? '还没有人投票，先投出你的一票吧。' : (silk_vote_a >= silk_vote_b && silk_vote_a >= silk_vote_c && silk_vote_a >= silk_vote_d ? '多数同学选择「开放包容」：敞开大门，文明才能相遇。' : (silk_vote_b >= silk_vote_c && silk_vote_b >= silk_vote_d ? '多数同学选择「互利共赢」：双向流动，交流才能长久。' : (silk_vote_c >= silk_vote_d ? '多数同学选择「和平合作」：平安往来，靠各国共同维护。' : '多数同学选择「互学互鉴」：取长补短，文明因交流而多彩。'))) }}";

  const conclusion = group(
    [
      shape('roundRect', {
        id: 'x24-conclusion-bg', name: '投票结论底板', x: 0, y: 0, width: 812, height: 104, radius: 18,
        fill: { type: 'linear', color: C.tealDark, color2: C.teal, angle: 130, opacity: 0.97 },
        stroke: { color: C.goldBright, width: 1.5, opacity: 0.85 },
      }),
      icon({ id: 'x24-conclusion-icon', name: '投票结论图标', x: 16, y: 34, width: 36, height: 36, icon: 'lightbulb', color: C.goldBright, strokeWidth: 2.1 }),
      txt('x24-conclusion-text', '投票结论动态文本', {
        x: 62, y: 10, w: 734, h: 84, text: conclusionText, size: 19, weight: 600, color: C.onDark, valign: 'middle', lh: 1.5, wrap: true,
      }),
    ],
    { id: 'x24-conclusion', name: '投票结论面板', x: 24, y: 376, width: 812, height: 104, visible: false },
  );

  const concludeBtn = btn({
    id: 'x24-conclude-btn', name: '查看投票结论按钮', x: 24, y: 494, width: 300, height: 52,
    label: '查看投票结论', icon: 'chartBar', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 21, fontWeight: 700, radius: 26, borderColor: C.ochre, borderWidth: 0, paddingX: 18,
    },
  });
  const clearBtn = btn({
    id: 'x24-clear-btn', name: '清零重投按钮', x: 340, y: 494, width: 220, height: 52,
    label: '清零重投', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 20, fontWeight: 600, radius: 26, borderColor: '#C9AE84', borderWidth: 2, paddingX: 16,
    },
  });

  const board = group(
    [
      panel({ id: 'x24-board-bg', name: '投票看板底板', x: 0, y: 0, w: 860, h: 620, radius: 28 }),
      badge('x24-board-icon', '投票看板图标', 22, 16, 42, 'chartBar', C.teal, C.tealPale, 12),
      txt('x24-board-title', '投票看板标题', {
        x: 74, y: 14, w: 400, h: 44, text: '投票结果看板', size: 27, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x24-total', '总票数动态文本', {
        x: 24, y: 64, w: 812, h: 48, text: '总票数：{{ silk_vote_a + silk_vote_b + silk_vote_c + silk_vote_d }} 票', size: 27, weight: 700, color: C.ochreDark, valign: 'middle', lh: 1.35, wrap: false,
      }),
      ...resultRows.flat(),
      txt('x24-leader', '领先观点动态文本', {
        x: 24, y: 328, w: 812, h: 42, text: leaderText, size: 22, weight: 700, color: C.tealDark, valign: 'middle', lh: 1.4, wrap: false,
      }),
      conclusion,
      concludeBtn,
      clearBtn,
      txt('x24-note', '投票说明', {
        x: 24, y: 558, w: 812, h: 40, text: '{{silk_vote_note|投票为课堂互动示例：票数只保存在本次会话，不收集任何个人信息。}}',
        size: 16, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x24-board', name: '投票结果看板', x: 940, y: 244, width: 860, height: 620 },
  );
  const sparkles = effect({
    id: 'x24-sparkles', name: '投票星光', x: 930, y: 240, width: 880, height: 620,
    kind: 'sparkles', colors: [C.goldBright, C.tealLight, C.cream], count: 22, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x24-prev', [act.prev()]);
  const next = nextNav('x24-next', '从驼铃到班列', [act.next()]);
  const hint = footerHint('x24-hint', '点四张观点卡上的「投一票」累计票数，点「查看投票结论」看多数选择；按 H 键看投票说明');
  const tipToastNode = tipToast('x24-tip', '投票说明', '投票说明：四个观点没有标准答案，说出你的理由最重要；可以多次投票，点「清零重投」可重新开始。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, ...voteCards, board, sparkles, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  voteCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 70, duration: 540 }));
  animate(board, 'slideInRight', { startMode: 'delay', delay: 220, duration: 620 });
  animate(concludeBtn, 'zoomIn', { startMode: 'delay', delay: 520, duration: 480 });
  animate(clearBtn, 'fadeIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(concludeBtn, 'click', [
    act.branch(
      when('silk_vote_total', 'gt', '0'),
      [act.show('x24-conclusion', 'pop'), act.audio('asset-silk-chime', false), act.show('x24-sparkles', 'none')],
      [
        act.setVar('silk_vote_note', '还没有人投票：先点左侧观点卡上的「投一票」，再来看投票结论。'),
        act.audio('asset-silk-gong', false),
      ],
    ),
  ]);
  interact(clearBtn, 'click', [
    act.setVar('silk_vote_a', '0'),
    act.setVar('silk_vote_b', '0'),
    act.setVar('silk_vote_c', '0'),
    act.setVar('silk_vote_d', '0'),
    act.setVar('silk_vote_total', '0'),
    act.setVar('silk_vote_note', ''),
    act.hide('x24-conclusion', 'fade'),
    act.hide('x24-sparkles', 'none'),
    act.audio('asset-silk-chime', false),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('silk_vote_a', '0'),
    act.setVar('silk_vote_b', '0'),
    act.setVar('silk_vote_c', '0'),
    act.setVar('silk_vote_d', '0'),
    act.setVar('silk_vote_total', '0'),
    act.setVar('silk_vote_note', ''),
    act.hide('x24-conclusion', 'none'),
    act.hide('x24-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x24-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x24-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '组织一次课堂小投票。请学生读四张观点卡：A 开放包容、B 互利共赢、C 和平合作、D 互学互鉴，点击「投一票」为自己认同的观点投票，可以多次投票；每投一票，右侧看板的票数、总票数与“目前领先”动态文本都会更新，并放出星光。投完后点「查看投票结论」，系统在分支中判断是否已有人投票：有票则弹出结论面板，说出多数同学的选择及理由；无人投票则提示先投票。可请投票给不同观点的同学各说一句理由，再点「清零重投」重新开始。最后小结：丝路精神常被概括为和平合作、开放包容、互学互鉴、互利共赢。',
    goal: '通过课堂投票表达并倾听不同观点，理解丝路精神的内涵：开放包容、互利共赢、和平合作、互学互鉴。',
    points: [
      '选项 A 开放包容：敞开大门，物产、技术与思想才能相遇。',
      '选项 B 互利共赢：双向流动，交流才能长久。',
      '选项 C 和平合作：平安往来，靠沿途各国共同维护。',
      '选项 D 互学互鉴：取长补短，文明因交流而多彩。',
    ],
    question: '你投了哪一个观点？请结合本课的一个例子说明理由。',
    answer: '开放答案。例如投“互利共赢”：丝绸、瓷器西传，香料、玻璃东来，双方都得到所需；“互学互鉴”：造纸术西传、琵琶东传，文明彼此成就。',
    operation: '点击四张观点卡上的「投一票」累计票数；点「查看投票结论」按是否有票给出分支反馈与结论面板；点「清零重投」可把票数归零；点「投票说明」或按 H 键显示说明；按 F 键全屏；点击空白画布收起提示。',
    transition: '投完票，把目光转向今天——下一站对比驼队与中欧班列，看丝路怎样跑得更快。',
    board: '板书：丝路精神 = 和平合作 · 开放包容 · 互学互鉴 · 互利共赢。',
  });
  return p;
}

// ================================================================ 25 从驼铃到班列
function buildExtModernPage(): Page {
  const p = page(
    'silk-ext-modern',
    '从驼铃到班列',
    { type: 'gradient', color: '#F6F0E0', color2: '#E4D7BC', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x25-kicker', '新篇篇 · 古今对话');
  const num = pageNum('x25-num', 25);
  const title = pageTitle('x25-title', '从驼铃到班列：今天的丝路跑得更快');
  const leadText = lead('x25-lead', '对比古代驼队与今日丝路，点开三种现代联通方式的细节，再完成检测与表格对比。');

  const modernQuiz = quiz({
    id: 'x25-quiz-modern',
    name: '古今丝路检测题 · 中欧班列',
    x: 120,
    y: 244,
    width: 560,
    height: 640,
    prefix: '古今丝路 · 检测',
    question: '中欧班列属于哪种运输方式？它相比海运的主要特点是什么？',
    options: [
      { id: 'x25-opt-a', text: '铁路运输：速度较快、受天气影响小', correct: true },
      { id: 'x25-opt-b', text: '内河航运：运量最大、速度最慢', correct: false },
      { id: 'x25-opt-c', text: '航空运输：成本最低、适合大宗货物', correct: false },
      { id: 'x25-opt-d', text: '管道运输：适合运输汽车与家电', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_modern',
    explanation: '中欧班列是铁路集装箱货运，速度比海运快、成本比空运低，受天气影响较小，适合机电产品、农产品与日用消费品。',
    correctText: '回答正确！中欧班列是铁路运输，快而稳。',
    wrongText: '再想一想：中欧班列是在铁轨上跑的“钢铁驼队”。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const compareTable = table({
    id: 'x25-table', name: '古今丝路对比表格', x: 700, y: 244, width: 1100, height: 300,
    columns: ['维度', '古代驼队', '今日丝路'],
    rows: [
      ['运输工具', '骆驼、帆船', '中欧班列、集装箱船、飞机'],
      ['单次运量', '数十至上百公斤', '数千吨至上万个标准箱'],
      ['通行时间', '数月', '十几天至数十天'],
      ['交流内容', '丝绸、香料、宗教艺术', '商品、技术、教育、旅游'],
    ],
    columnWeights: [0.8, 1.5, 2.0],
    style: {
      headerBg: C.ochre, headerColor: C.onDark, rowBg: C.cream, altRowBg: C.creamAlt,
      borderColor: '#DCC6A2', borderWidth: 1.5, textColor: C.ink,
      fontSize: 17, headerFontSize: 18, paddingX: 14, rowHeight: 48, headerHeight: 44,
      radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const modes = [
    {
      key: 'train', title: '中欧班列', iconName: 'send', accent: C.sunset, tint: '#FBE7D2',
      desc: '铁路集装箱货运，连接中国与欧洲多座城市；比海运快，比空运便宜，受天气影响较小。',
      tip: '【中欧班列】2011 年首列中欧班列开行；如今往返于中国与欧洲多座城市，运输机电产品、农产品、日用消费品等，是“一带一路”互联互通的重要通道。',
    },
    {
      key: 'port', title: '海运港口', iconName: 'globe', accent: C.teal, tint: C.tealPale,
      desc: '巨轮载着集装箱穿行大洋，运量大、成本低，是国际货物贸易的主力。',
      tip: '【海运港口】海上丝绸之路的重要港口如泉州、广州，如今仍是繁忙的国际贸易门户；集装箱运输运量大、成本低，适合大宗货物。',
    },
    {
      key: 'digital', title: '数字丝路', iconName: 'cpu', accent: C.ochre, tint: '#F4E3D2',
      desc: '跨境电商与数字支付让商品和信息更快流动，足不出户也能“买遍全球”。',
      tip: '【数字丝路】跨境电商、数字支付与物流网络让贸易更便捷；通过手机，商品信息与资金可以在几秒钟内跨越国界。',
    },
  ];
  const modeCards = modes.map((item, i) =>
    group(
      [
        panel({ id: `x25-mode-${item.key}-bg`, name: '联通方式底板', x: 0, y: 0, w: 340, h: 290, radius: 22 }),
        badge(`x25-mode-${item.key}-icon`, `联通方式图标 · ${item.title}`, 18, 16, 42, item.iconName, item.accent, item.tint, 12),
        txt(`x25-mode-${item.key}-title`, '联通方式标题', {
          x: 68, y: 14, w: 180, h: 42, text: item.title, size: 23, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`x25-mode-${item.key}-desc`, '联通方式说明', {
          x: 18, y: 70, w: 304, h: 160, text: item.desc, size: 17, color: C.body, lh: 1.55, wrap: true,
        }),
      ],
      { id: `x25-mode-${item.key}`, name: `现代联通方式 · ${item.title}`, x: 700 + i * 380, y: 560, width: 340, height: 290 },
    ),
  );
  const modeHotspots = modes.map((item, i) =>
    infoHotspot({
      id: `x25-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 700 + i * 380 + 304, cy: 810, size: 44,
      label: '细节', color: item.accent, labelPosition: 'left', tipWidth: 330, tip: item.tip,
    }),
  );

  const prev = prevNav('x25-prev', [act.prev()]);
  const next = nextNav('x25-next', '守护丝路遗产', [act.next()]);
  const hint = footerHint('x25-hint', '看表格对比古今，点三张现代联通卡的「细节」热点，完成左侧检测；按 H 键看小知识');
  const tipToastNode = tipToast('x25-tip', '古今丝路小知识', '小知识：古代驼队运量小、耗时长；今天的中欧班列、集装箱海运与数字贸易让丝路更快捷，但互联互通的精神没有变。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, modernQuiz, compareTable, ...modeCards, ...modeHotspots, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(modernQuiz, 'zoomIn', { startMode: 'delay', delay: 190, duration: 600 });
  animate(compareTable, 'slideInRight', { startMode: 'delay', delay: 220, duration: 620 });
  modeCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 320 + i * 80, duration: 540 }));
  modeHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 560 + i * 60, duration: 420 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [act.setVar('silk_ext_quiz_modern', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x25-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x25-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生读右上方古今对比表，从运输工具、单次运量、通行时间、交流内容四个维度比较古代驼队与今日丝路：驼队单次只驮数十至上百公斤、走一趟要数月；今天的中欧班列、集装箱巨轮与飞机运量以千吨、万吨计，时间缩短到十几天甚至更短，交流内容也从丝绸、香料、宗教艺术扩展到商品、技术、教育与旅游。再点开下方三张现代联通卡片的「细节」热点：中欧班列、海运港口与数字丝路。完成左侧检测题：中欧班列属于铁路运输，速度较快、受天气影响小。最后讨论：门类变多、速度变快，但丝路“互通有无、文明互鉴”的精神没有变。',
    goal: '通过古今对比，了解中欧班列、现代港口与数字丝路等今日联通方式，体会丝路精神在当代的延续。',
    points: [
      '古代驼队运量小（数十至上百公斤）、耗时长（数月）；今日运输可达数千吨至上万个标准箱、十几天至数十天。',
      '中欧班列属于铁路运输，速度较快、受天气影响小，适合机电产品、农产品等。',
      '海运运量大、成本低；数字丝路让商品信息与资金跨越国界更快流动。',
      '交通与贸易方式在变，和平合作、开放包容、互学互鉴、互利共赢的丝路精神没有变。',
    ],
    question: '如果要把一车新鲜的苹果从中国运到欧洲，你会选择哪种运输方式？为什么？',
    answer: '可综合比较：中欧班列或冷链航空运输速度较快、能保证新鲜；海运成本低但时间较长。鼓励学生结合运量、成本、时间与货物特性说明理由。',
    operation: '阅读对比表格；点击三张现代联通卡的「细节」热点；完成左侧检测题即时判分；按 F 键全屏、按 H 键切换小知识，点击空白画布收起提示。',
    transition: '丝路在今天不仅是一张贸易网络，更是一份需要共同守护的世界遗产——下一站去守护它。',
    board: '板书：古代驼铃 → 今日班列；运量更大、时间更短、交流更广，丝路精神不变。',
  });
  return p;
}

// ================================================================ 26 守护丝路遗产
function buildExtHeritagePage(): Page {
  const p = page(
    'silk-ext-heritage',
    '守护丝路遗产',
    { type: 'gradient', color: '#F6F0E0', color2: '#E8D9BC', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x26-kicker', '新篇篇 · 遗产守护');
  const num = pageNum('x26-num', 26);
  const title = pageTitle('x26-title', '守护丝路遗产：让两千年的古道“活”下去', 1140);
  const leadText = lead('x26-lead', '认识世界遗产与保护行动，点开三处遗产地热点，完成检测题，并在右侧许下你的守护承诺。');

  const heritage = [
    {
      key: 'corridor', title: '长安—天山廊道的路网', iconName: 'flag', accent: C.ochre, tint: '#F4E3D2',
      desc: '2014 年列入《世界遗产名录》，由中国、哈萨克斯坦、吉尔吉斯斯坦联合申报。',
      tip: '【长安—天山廊道的路网】2014 年列入《世界遗产名录》，由中国、哈萨克斯坦、吉尔吉斯斯坦联合申报，共 33 处遗产点，长安、敦煌莫高窟、交河故城等都在其中。',
    },
    {
      key: 'mogao', title: '莫高窟', iconName: 'image', accent: C.teal, tint: C.tealPale,
      desc: '敦煌莫高窟保存大量壁画与彩塑，1987 年列入《世界遗产名录》。',
      tip: '【莫高窟】位于甘肃敦煌，保存了公元 4—14 世纪的壁画、彩塑与文献，1987 年列入《世界遗产名录》；窟内壁画对光线与湿度敏感，参观需预约并限制人数。',
    },
    {
      key: 'korakum', title: '扎拉夫尚—卡拉库姆廊道', iconName: 'globe', accent: C.sunset, tint: '#FBE7D2',
      desc: '2023 年列入《世界遗产名录》，由塔吉克斯坦、土库曼斯坦、乌兹别克斯坦联合申报。',
      tip: '【扎拉夫尚—卡拉库姆廊道】2023 年列入《世界遗产名录》，位于塔吉克斯坦、土库曼斯坦与乌兹别克斯坦境内，是丝绸之路中亚段的重要遗产。',
    },
  ];
  const heritageCards = heritage.map((item, i) =>
    group(
      [
        panel({ id: `x26-card-${item.key}-bg`, name: '遗产地底板', x: 0, y: 0, w: 520, h: 196, radius: 24 }),
        badge(`x26-card-${item.key}-icon`, `遗产地图标 · ${item.title}`, 18, 16, 44, item.iconName, item.accent, item.tint, 13),
        txt(`x26-card-${item.key}-title`, '遗产地标题', {
          x: 72, y: 14, w: 400, h: 44, text: item.title, size: 23, weight: 700, color: C.ink, lh: 1.35, wrap: false,
        }),
        txt(`x26-card-${item.key}-desc`, '遗产地说明', {
          x: 20, y: 68, w: 360, h: 104, text: item.desc, size: 17, color: C.body, lh: 1.55, wrap: true,
        }),
      ],
      { id: `x26-kn-${item.key}`, name: `遗产地卡 · ${item.title}`, x: 120, y: 244 + i * 212, width: 520, height: 196 },
    ),
  );
  const heritageHotspots = heritage.map((item, i) =>
    infoHotspot({
      id: `x26-hs-${item.key}`, name: `热点 · ${item.title}`, cx: 592, cy: 244 + i * 212 + 104, size: 46,
      label: '细节', color: item.accent, labelPosition: 'left', tipWidth: 340, tip: item.tip,
    }),
  );

  const heritageFlip = flip({
    id: 'x26-flip-live',
    name: '翻转卡片 · 活态保护',
    x: 680,
    y: 244,
    width: 540,
    height: 212,
    radius: 24,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面',
    front: {
      title: '猜一猜：为什么遗产要“活态”保护？',
      body: '把古迹锁起来，还是让它与今天的生活相连？\n点击翻面，看看“活态”保护的含义。',
      background: C.cream,
      color: C.ink,
      accent: C.ochre,
    },
    back: {
      title: '活态保护 · 与今天相连',
      body: '保护遗产不只是封存古迹：\n还要研究、展示与公众教育，\n让遗产“活下去”，成为今天生活的一部分。',
      background: C.ochre,
      color: C.onDark,
      accent: C.goldBright,
    },
    shadow: cardShadow,
  });
  const heritageQuiz = quiz({
    id: 'x26-quiz-heritage',
    name: '世界遗产检测题 · 长安—天山廊道',
    x: 680,
    y: 474,
    width: 540,
    height: 410,
    prefix: '遗产守护 · 检测',
    question: '2014 年列入《世界遗产名录》的“丝绸之路：长安—天山廊道的路网”由哪三个国家联合申报？',
    options: [
      { id: 'x26-opt-a', text: '中国、哈萨克斯坦、吉尔吉斯斯坦', correct: true },
      { id: 'x26-opt-b', text: '中国、印度、伊朗', correct: false },
      { id: 'x26-opt-c', text: '中国、土耳其、希腊', correct: false },
      { id: 'x26-opt-d', text: '中国、蒙古、俄罗斯', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_heritage',
    explanation: '2014 年，中国、哈萨克斯坦、吉尔吉斯斯坦联合申报的“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，共 33 处遗产点。',
    correctText: '回答正确！这是中国与中亚两国联合申报的跨国遗产。',
    wrongText: '再想一想：这条廊道横跨中国与中亚的两个邻国。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 18, questionSize: 21, radius: 20,
    },
    shadow: cardShadow,
  });

  const pledgeOptions = [
    { key: 'visit', label: '文明参观 · 不乱刻不乱画', iconName: 'eye', msg: '承诺①：文明参观——不触摸壁画彩塑、不喧哗、不乱刻乱画，拍照遵守规定。' },
    { key: 'share', label: '参与宣传 · 讲好丝路故事', iconName: 'share', msg: '承诺②：参与宣传——把丝路故事讲给家人朋友听，做一名小小讲解员。' },
    { key: 'digital', label: '支持数字化保护', iconName: 'cpu', msg: '承诺③：支持数字化保护——了解数字敦煌等成果，让更多人在线欣赏遗产。' },
  ];
  const pledgeButtons = pledgeOptions.map((item, i) => {
    const b = btn({
      id: `x26-pledge-${item.key}`, name: `守护承诺按钮 · ${item.label}`, x: 24, y: 132 + i * 68, width: 492, height: 56,
      label: item.label, icon: item.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
        fontSize: 19, fontWeight: 600, radius: 28, borderColor: '#C9AE84', borderWidth: 2, paddingX: 18,
      },
    });
    interact(b, 'click', [
      act.setVar('silk_ext_pledge_msg', item.msg),
      act.addVar('silk_ext_pledge', '1'),
      act.audio('asset-silk-chime', false),
    ]);
    return b;
  });
  const pledgePanel = group(
    [
      panel({ id: 'x26-pledge-bg', name: '守护承诺底板', x: 0, y: 0, w: 540, h: 620, radius: 28 }),
      badge('x26-pledge-icon', '守护承诺图标', 20, 16, 42, 'heart', C.ochre, '#F4E3D2', 12),
      txt('x26-pledge-title', '守护承诺标题', {
        x: 72, y: 14, w: 400, h: 42, text: '我的守护承诺', size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x26-pledge-intro', '守护承诺引导语', {
        x: 24, y: 66, w: 492, h: 50, text: '文化遗产属于每一个人。选择一项你能做到的守护行动：', size: 18, color: C.body, lh: 1.5, wrap: true,
      }),
      ...pledgeButtons,
      shape('roundRect', {
        id: 'x26-pledge-msg-bg', name: '承诺说明底板', x: 24, y: 340, width: 492, height: 124, radius: 18,
        fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 },
      }),
      txt('x26-pledge-msg', '守护承诺动态文本', {
        x: 40, y: 350, w: 460, h: 104, text: '{{silk_ext_pledge_msg|点击上方任意一条承诺，看看你能为丝路遗产做什么。}}',
        size: 18, color: C.body, valign: 'middle', lh: 1.55, wrap: true,
      }),
      txt('x26-pledge-count', '已许下承诺动态文本', {
        x: 24, y: 476, w: 492, h: 44, text: '已许下承诺：{{silk_ext_pledge}} 条', size: 25, weight: 700, color: C.ochreDark, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('x26-pledge-note', '承诺说明', {
        x: 24, y: 526, w: 492, h: 70, text: '说明：承诺只在本次课堂互动中记录，不需要填写任何个人信息。', size: 16, color: C.muted, lh: 1.5, wrap: true,
      }),
    ],
    { id: 'x26-pledge', name: '我的守护承诺面板', x: 1260, y: 244, width: 540, height: 620 },
  );

  const prev = prevNav('x26-prev', [act.prev()]);
  const next = nextNav('x26-next', '丝路闯关赛', [act.next()]);
  const hint = footerHint('x26-hint', '点三处遗产地「细节」热点，翻卡片想“活态保护”，完成检测，选一条守护承诺；按 H 键看小知识');
  const tipToastNode = tipToast('x26-tip', '遗产小知识', '遗产小知识：2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，由中国、哈萨克斯坦、吉尔吉斯斯坦联合申报，共 33 处遗产点。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, ...heritageCards, ...heritageHotspots, heritageFlip, heritageQuiz, pledgePanel, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  heritageCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 70, duration: 540 }));
  heritageHotspots.forEach((hs, i) => animate(hs, 'zoomIn', { startMode: 'delay', delay: 500 + i * 60, duration: 420 }));
  animate(heritageFlip, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(heritageQuiz, 'zoomIn', { startMode: 'delay', delay: 260, duration: 600 });
  animate(pledgePanel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [
    act.setVar('silk_ext_quiz_heritage', ''),
    act.setVar('silk_ext_pledge', '0'),
    act.setVar('silk_ext_pledge_msg', ''),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x26-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x26-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '先请学生点开左侧三处遗产地的「细节」热点：2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，由中国、哈萨克斯坦、吉尔吉斯斯坦联合申报，共 33 处遗产点；敦煌莫高窟 1987 年列入《世界遗产名录》；2023 年“扎拉夫尚—卡拉库姆廊道”也列入名录。再翻看翻转卡讨论“活态保护”：保护遗产不只是封存古迹，还要研究、展示、教育与合理利用，让它与今天的生活相连。完成中间检测题（答案：中国、哈萨克斯坦、吉尔吉斯斯坦）。最后请学生选择一条守护承诺，点击按钮许下承诺，看看动态文本与承诺计数。',
    goal: '了解丝绸之路相关的世界遗产与保护成果，树立保护文化遗产的责任意识，理解“活态保护”的含义。',
    points: [
      '2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，中国、哈萨克斯坦、吉尔吉斯斯坦联合申报，共 33 处遗产点。',
      '敦煌莫高窟 1987 年列入《世界遗产名录》；2023 年“扎拉夫尚—卡拉库姆廊道”列入名录。',
      '活态保护：在保护的前提下研究、展示与合理利用，让遗产与今天的生活相连。',
      '文明参观、参与宣传、支持数字化保护，都是我们能做到的守护行动。',
    ],
    question: '作为一名学生，你能为保护文化遗产做一件什么小事？',
    answer: '开放答案：文明参观不触摸不刻画、不在文物上涂写；向家人朋友讲丝路故事；参观时遵守拍照与预约规定；关注数字敦煌等线上展览等。',
    operation: '点击三处遗产地「细节」热点；点击翻转卡翻面；完成检测题即时判分；点击右侧三条守护承诺按钮查看说明与计数；按 F 键全屏、按 H 键切换遗产小知识，点击空白画布收起提示。',
    transition: '重温了遗产与精神，来一场限时闯关检验自己——下一站进入第 27 页「丝路闯关赛」。',
    board: '板书：2014 长安—天山廊道（中 · 哈 · 吉，33 处）· 1987 莫高窟 · 2023 扎拉夫尚—卡拉库姆廊道。',
  });
  return p;
}

// ================================================================ 27 丝路闯关赛
function buildExtGauntletPage(): Page {
  const p = page(
    'silk-ext-gauntlet',
    '丝路闯关赛',
    { type: 'gradient', color: '#F7EFDE', color2: '#E4D6B6', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x27-kicker', '新篇篇 · 限时闯关');
  const num = pageNum('x27-num', 27);
  const title = pageTitle('x27-title', '丝路闯关赛：90 秒，两道题一次过关');
  const leadText = lead('x27-lead', '点计时器开始 90 秒挑战；完成两道必答题后点「提交闯关报告」，用条件分支查看闯关结果。');

  const g1 = quiz({
    id: 'x27-quiz-g1',
    name: '闯关第 1 题 · 海上丝路港口',
    x: 120,
    y: 244,
    width: 620,
    height: 620,
    prefix: '闯关第 1 题 · 海上丝路',
    question: '宋元时期，海上丝绸之路的重要港口、被誉为“东方第一大港”的是？',
    options: [
      { id: 'x27-opt1-a', text: '泉州', correct: true },
      { id: 'x27-opt1-b', text: '长安', correct: false },
      { id: 'x27-opt1-c', text: '洛阳', correct: false },
      { id: 'x27-opt1-d', text: '开封', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_g1',
    explanation: '宋元时期，泉州港（古称刺桐）是海上丝绸之路的重要港口，被誉为“东方第一大港”，瓷器、丝绸与香料在此集散。',
    correctText: '回答正确！宋元时期泉州是“东方第一大港”。',
    wrongText: '再想一想：这座港口位于东南沿海，宋元时期闻名世界。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#EAF1EC', optionHoverBg: '#DCEAE4', accent: C.teal,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 21, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });
  const g2 = quiz({
    id: 'x27-quiz-g2',
    name: '闯关第 2 题 · 丝绸之路综合理解',
    x: 780,
    y: 244,
    width: 620,
    height: 620,
    prefix: '闯关第 2 题 · 综合理解',
    question: '下列关于丝绸之路的说法，正确的是？',
    options: [
      { id: 'x27-opt2-a', text: '丝绸之路是连接东西方的多条通道组成的交流网络', correct: true },
      { id: 'x27-opt2-b', text: '丝绸之路只有一条陆上道路', correct: false },
      { id: 'x27-opt2-c', text: '丝绸之路只用来运送丝绸', correct: false },
      { id: 'x27-opt2-d', text: '丝绸之路开通于唐朝', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'silk_ext_quiz_g2',
    explanation: '丝绸之路是陆上、海上与草原等多条通道组成的交流网络，运送物产、技术与文化；它开通于西汉（张骞通西域之后）。',
    correctText: '回答正确！丝绸之路是多条通道组成的交流网络。',
    wrongText: '再想一想：丝绸之路有几条通道？运送的只有丝绸吗？什么时候开通？',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F6EAD4', optionHoverBg: '#EFDFC2', accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const gauntletTimer = timer({
    id: 'x27-timer', name: '闯关赛 90 秒倒计时', x: 1440, y: 244, width: 360, height: 130,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！请提交',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.ochre, fontSize: 42, radius: 22 },
    shadow: cardShadow,
  });
  const banner = group(
    [
      shape('roundRect', {
        id: 'x27-banner-bg', name: '通关横幅底板', x: 0, y: 0, width: 360, height: 84, radius: 20,
        fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 0.98 },
        stroke: { color: '#FFF3D0', width: 3, opacity: 0.9 },
        shadow: cardShadow,
      }),
      icon({ id: 'x27-banner-icon', name: '通关横幅图标', x: 12, y: 16, width: 52, height: 52, icon: 'trophy', color: '#3E1E13', strokeWidth: 2.1 }),
      txt('x27-banner-title', '通关横幅标题', {
        x: 78, y: 10, w: 270, h: 32, text: '闯关成功！', size: 23, weight: 800, color: '#3E1E13', lh: 1.35, wrap: false,
      }),
      txt('x27-banner-sub', '通关横幅副标题', {
        x: 78, y: 44, w: 270, h: 28, text: '两题全对，通关！', size: 16, weight: 600, color: '#5B2E1A', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x27-banner', name: '闯关成功横幅', x: 1440, y: 386, width: 360, height: 84, visible: false },
  );
  const reportPanel = group(
    [
      panel({ id: 'x27-report-bg', name: '闯关报告底板', x: 0, y: 0, w: 360, h: 260, radius: 22 }),
      badge('x27-report-icon', '闯关报告图标', 18, 14, 34, 'edit', C.ochre, '#F4E3D2', 10),
      txt('x27-report-title', '闯关报告标题', {
        x: 60, y: 10, w: 280, h: 36, text: '闯关报告', size: 21, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x27-report-text', '闯关报告动态文本', {
        x: 18, y: 56, w: 324, h: 190,
        text: '{{silk_ext_gauntlet_report|完成两道题后，点击下方「提交闯关报告」查看结果。}}',
        size: 17, color: C.body, lh: 1.55, wrap: true,
      }),
    ],
    { id: 'x27-report', name: '闯关报告卡片', x: 1440, y: 482, width: 360, height: 260 },
  );
  const submitBtn = btn({
    id: 'x27-submit-btn', name: '提交闯关报告按钮', x: 1440, y: 754, width: 360, height: 52,
    label: '提交闯关报告', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
      fontSize: 21, fontWeight: 700, radius: 26, borderColor: C.ochre, borderWidth: 0, paddingX: 18,
    },
  });
  const restartBtn = btn({
    id: 'x27-restart-btn', name: '重新挑战按钮', x: 1440, y: 816, width: 360, height: 52,
    label: '重新挑战', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
      fontSize: 20, fontWeight: 600, radius: 26, borderColor: '#C9AE84', borderWidth: 2, paddingX: 16,
    },
  });
  const confetti = effect({
    id: 'x27-confetti', name: '闯关成功彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x27-prev', [act.prev()]);
  const next = nextNav('x27-next', '制作丝路名片', [act.next()]);
  const hint = footerHint('x27-hint', '点计时器开始 90 秒挑战，完成两题后点「提交闯关报告」看分支结果；按 H 键看闯关提示');
  const tipToastNode = tipToast('x27-tip', '闯关提示', '闯关提示：第 1 题泉州是宋元时期“东方第一大港”；第 2 题记住——丝绸之路是陆上、海上等多条通道组成的交流网络。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, g1, g2, gauntletTimer, banner, reportPanel, submitBtn, restartBtn, confetti, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(g1, 'zoomIn', { startMode: 'delay', delay: 180, duration: 600 });
  animate(g2, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(gauntletTimer, 'riseIn', { startMode: 'delay', delay: 300, duration: 540 });
  animate(reportPanel, 'riseIn', { startMode: 'delay', delay: 360, duration: 540 });
  animate(submitBtn, 'zoomIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(restartBtn, 'fadeIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(submitBtn, 'click', [
    act.setVar('silk_ext_gauntlet_report', '正在判定闯关结果…'),
    act.wait(300),
    act.branch(
      when('silk_ext_quiz_g1', 'eq', 'correct'),
      [
        act.branch(
          when('silk_ext_quiz_g2', 'eq', 'correct'),
          [
            act.setVar('silk_ext_gauntlet_report', '闯关成功！两道题全部答对，丝路新篇的通关印章属于你。'),
            act.show('x27-banner', 'pop'),
            act.show('x27-confetti', 'fade'),
            act.audio('asset-silk-gong', false),
          ],
          [
            act.setVar('silk_ext_gauntlet_report', '第 1 题答对，第 2 题再想想：丝绸之路是多条通道组成的交流网络。'),
            act.audio('asset-silk-gong', false),
          ],
        ),
      ],
      [
        act.branch(
          when('silk_ext_quiz_g2', 'eq', 'correct'),
          [
            act.setVar('silk_ext_gauntlet_report', '第 2 题答对，第 1 题再想想：宋元时期泉州是海上丝路的重要港口。'),
            act.audio('asset-silk-gong', false),
          ],
          [act.setVar('silk_ext_gauntlet_report', '还没有完全过关：先完成两道选择题，再点「提交闯关报告」。')],
        ),
      ],
    ),
  ]);
  interact(restartBtn, 'click', [
    act.setVar('silk_ext_quiz_g1', ''),
    act.setVar('silk_ext_quiz_g2', ''),
    act.setVar('silk_ext_gauntlet_report', ''),
    act.hide('x27-banner', 'fade'),
    act.hide('x27-confetti', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('silk_ext_quiz_g1', ''),
    act.setVar('silk_ext_quiz_g2', ''),
    act.setVar('silk_ext_gauntlet_report', ''),
    act.hide('x27-banner', 'none'),
    act.hide('x27-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x27-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x27-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '组织一场 90 秒限时闯关。请学生先点右上角计时器开始倒计时，再独立完成两道选择题。第 1 题考查海上丝绸之路的港口：宋元时期泉州被誉为“东方第一大港”，答案选泉州；第 2 题考查对丝路的整体理解：丝绸之路是陆上、海上与草原等多条通道组成的交流网络，运送物产、技术与文化，开通于西汉，答案选 A。两题完成后点「提交闯关报告」，系统会等待 300 毫秒，再用嵌套条件分支依次判断两题结果：全对则弹出通关横幅并撒彩带；只对一题会指出另一题的提示；未完成则提醒先作答。点「重新挑战」会清空变量并重建本页。',
    goal: '在限时情境中综合运用本课知识，检测对海上丝路港口与丝绸之路概念的掌握，体验闯关的成就感。',
    points: [
      '宋元时期，泉州是海上丝绸之路的重要港口，被誉为“东方第一大港”。',
      '丝绸之路是陆上、海上与草原等多条通道组成的交流网络，不只是运送丝绸。',
      '丝绸之路开通于西汉（张骞通西域后），不是唐朝。',
      '「提交闯关报告」使用等待与嵌套条件分支，按两题结果给出不同反馈。',
    ],
    question: '为什么说丝绸之路不是“一条路”？',
    answer: '它由陆上绿洲道、海上航道与草原通道等众多路线组成，沿线还有许多支线；运送的也不只是丝绸，还有瓷器、香料、技术与文化。',
    operation: '点右上角计时器开始或暂停 90 秒倒计时；完成左、中两道选择题即时判分；点「提交闯关报告」等待 300 毫秒后查看分支结果；全对出现通关横幅与彩带；点「重新挑战」清空变量并重置本页；按 F 键全屏、按 H 键切换闯关提示，点击空白画布收起提示。',
    transition: '通关之后，给这段丝路研学做一张专属名片——下一站进入第 28 页「丝路名片」。',
    board: '板书：泉州 = 东方第一大港；丝绸之路 = 多条通道组成的交流网络，开通于西汉。',
  });
  return p;
}

// ================================================================ 28 丝路名片
function buildExtCardPage(): Page {
  const p = page(
    'silk-ext-card',
    '丝路名片',
    { type: 'gradient', color: '#F6F0E0', color2: '#E7D8BA', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const k = kicker('x28-kicker', '新篇篇 · 跨学科实践');
  const num = pageNum('x28-num', 28);
  const title = pageTitle('x28-title', '丝路名片：为一段旅程写下你的注脚');
  const leadText = lead('x28-lead', '先读研学任务单、选择你推荐的站点生成名片，再完成右侧填空与跨学科视角提示。');

  const sites = [
    { key: 'changan', label: '长安', iconName: 'home', text: '「长安」研学名片：走进汉唐都城，读一读张骞出使与丝路起点的故事。推荐理由：这里是丝绸之路的东方起点。' },
    { key: 'dunhuang', label: '敦煌', iconName: 'sun', text: '「敦煌」研学名片：看莫高窟壁画与彩塑，听一听驼铃与乐舞的故事。推荐理由：河西走廊咽喉，中西艺术交融之地。' },
    { key: 'samarkand', label: '撒马尔罕', iconName: 'globe', text: '「撒马尔罕」研学名片：站在中亚的十字路口，看纸张与商旅怎样西去东来。推荐理由：粟特商人的商贸中心。' },
    { key: 'quanzhou', label: '泉州', iconName: 'send', text: '「泉州」研学名片：走访宋元海港，看瓷器与香料如何漂洋过海。推荐理由：海上丝绸之路的重要港口。' },
  ];

  const siteButtons = sites.map((site, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const b = btn({
      id: `x28-site-${site.key}`, name: `研学站点 · ${site.label}`, x: 24 + col * 264, y: 200 + row * 62, width: 248, height: 52,
      label: site.label, icon: site.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: '#F2E4CC', textColor: C.ochreDark,
        fontSize: 21, fontWeight: 700, radius: 26, borderColor: '#C9AE84', borderWidth: 2, paddingX: 18,
      },
    });
    interact(b, 'click', [
      act.setVar('silk_ext_card_site', site.label),
      act.setVar('silk_ext_card_text', ''),
      act.audio('asset-silk-chime', false),
    ]);
    return b;
  });

  const genActions: Action[] = [
    act.branch(when('silk_ext_card_site', 'eq', sites[0].label), [act.setVar('silk_ext_card_text', sites[0].text)], [
      act.branch(when('silk_ext_card_site', 'eq', sites[1].label), [act.setVar('silk_ext_card_text', sites[1].text)], [
        act.branch(when('silk_ext_card_site', 'eq', sites[2].label), [act.setVar('silk_ext_card_text', sites[2].text)], [
          act.branch(when('silk_ext_card_site', 'eq', sites[3].label), [act.setVar('silk_ext_card_text', sites[3].text)], [
            act.setVar('silk_ext_card_text', '还没有选择站点：请先点选上面的研学站点，再点「生成研学名片」。'),
          ]),
        ]),
      ]),
    ]),
    act.audio('asset-silk-chime', false),
    act.show('x28-sparkles', 'none'),
  ];
  const genBtn = btn({
    id: 'x28-gen-btn', name: '生成研学名片按钮', x: 24, y: 378, width: 260, height: 56,
    label: '生成研学名片', icon: 'sparkles', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.teal, hoverBackground: '#359AA0', textColor: C.onDark,
      fontSize: 21, fontWeight: 700, radius: 28, borderColor: C.teal, borderWidth: 0, paddingX: 18,
    },
  });
  interact(genBtn, 'click', genActions);

  const taskPanel = group(
    [
      panel({ id: 'x28-task-bg', name: '研学任务单底板', x: 0, y: 0, w: 560, h: 620, radius: 28 }),
      badge('x28-task-icon', '研学任务单图标', 20, 16, 42, 'edit', C.teal, C.tealPale, 12),
      txt('x28-task-title', '研学任务单标题', {
        x: 72, y: 14, w: 400, h: 42, text: '研学任务单', size: 25, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x28-task-text', '研学任务说明', {
        x: 24, y: 62, w: 512, h: 92,
        text: '任务：为学校设计一张“丝路研学名片”——① 选一个最想推荐的研学站点；② 说出一条推荐理由；③ 完成右侧填空，补全丝路小档案。',
        size: 18, color: C.body, lh: 1.6, wrap: true,
      }),
      txt('x28-site-label', '站点选择提示', {
        x: 24, y: 162, w: 300, h: 32, text: '选择推荐站点', size: 18, weight: 700, color: C.ochre, lh: 1.4, wrap: false,
      }),
      ...siteButtons,
      txt('x28-site-value', '已选站点动态文本', {
        x: 24, y: 326, w: 512, h: 42, text: '推荐站点：{{silk_ext_card_site|尚未选择}}', size: 22, weight: 700, color: C.tealDark, valign: 'middle', lh: 1.35, wrap: false,
      }),
      genBtn,
      shape('roundRect', {
        id: 'x28-card-msg-bg', name: '名片内容底板', x: 24, y: 444, width: 512, height: 144, radius: 20,
        fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 },
      }),
      txt('x28-card-text', '研学名片动态文本', {
        x: 40, y: 454, w: 480, h: 124, text: '{{silk_ext_card_text|选择站点后点「生成研学名片」，这里会出现你的推荐语。}}',
        size: 18, color: C.body, valign: 'middle', lh: 1.55, wrap: true,
      }),
      txt('x28-task-note', '任务小贴士', {
        x: 24, y: 592, w: 512, h: 24, text: '提示：点站点选中，再点「生成研学名片」。', size: 15, color: C.muted, valign: 'middle', lh: 1.4, wrap: false,
      }),
    ],
    { id: 'x28-task', name: '研学任务单', x: 120, y: 244, width: 560, height: 620 },
  );
  const sparkles = effect({
    id: 'x28-sparkles', name: '名片生成星光', x: 110, y: 420, width: 580, height: 260,
    kind: 'sparkles', colors: [C.goldBright, C.tealLight, C.cream], count: 20, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const cardFill = fillBlank({
    id: 'x28-fill-card', name: '丝路名片填空', x: 720, y: 244, width: 1080, height: 420,
    prefix: '丝路名片 · 填空',
    question: '丝路研学填空：2014 年“丝绸之路：长安—____ 廊道的路网”列入《世界遗产名录》；宋元时期，海上丝路的重要港口 ____ 被誉为“东方第一大港”。',
    blanks: [
      { id: 'x28-blank-1', label: '第 1 空 · 长安—____ 廊道', placeholder: '填山名', answers: ['天山'], width: 140 },
      { id: 'x28-blank-2', label: '第 2 空 · “东方第一大港”', placeholder: '填港口', answers: ['泉州'], width: 140 },
    ],
    explanation: '2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》；宋元时期泉州港是海上丝绸之路的重要港口，被誉为“东方第一大港”。',
    correctText: '全部填对！你已补全丝路小档案。',
    wrongText: '还有空没填对，回到第 26、27 页找找线索。',
    variableName: 'silk_ext_fill_card',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F6EAD4', inputBorder: '#C9AE84', focusColor: C.ochre, accent: C.ochre,
      correctColor: '#1F8067', wrongColor: '#B3452E', fontSize: 18, questionSize: 22, radius: 20,
    },
    shadow: cardShadow,
  });

  const lensPanel = group(
    [
      panel({ id: 'x28-lens-bg', name: '跨学科底板', x: 0, y: 0, w: 1080, h: 184, radius: 24 }),
      badge('x28-lens-icon', '跨学科图标', 20, 14, 40, 'book', C.ochre, '#F4E3D2', 12),
      txt('x28-lens-title', '跨学科标题', {
        x: 68, y: 12, w: 500, h: 40, text: '跨学科视角', size: 24, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      shape('roundRect', { id: 'x28-lens-chip-1-bg', name: '学科标签底板', x: 24, y: 64, width: 240, height: 44, radius: 22, fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 } }),
      txt('x28-lens-chip-1', '学科标签', { x: 40, y: 68, w: 208, h: 36, text: '历史 · 时间线', size: 18, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false }),
      shape('roundRect', { id: 'x28-lens-chip-2-bg', name: '学科标签底板', x: 288, y: 64, width: 240, height: 44, radius: 22, fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 } }),
      txt('x28-lens-chip-2', '学科标签', { x: 304, y: 68, w: 208, h: 36, text: '地理 · 绿洲与气候', size: 18, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false }),
      shape('roundRect', { id: 'x28-lens-chip-3-bg', name: '学科标签底板', x: 552, y: 64, width: 240, height: 44, radius: 22, fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 } }),
      txt('x28-lens-chip-3', '学科标签', { x: 568, y: 68, w: 208, h: 36, text: '语文 · 诗词与游记', size: 18, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false }),
      shape('roundRect', { id: 'x28-lens-chip-4-bg', name: '学科标签底板', x: 816, y: 64, width: 240, height: 44, radius: 22, fill: { type: 'solid', color: '#F3E7D0' }, stroke: { color: C.rule, width: 1.5, opacity: 1 } }),
      txt('x28-lens-chip-4', '学科标签', { x: 832, y: 68, w: 208, h: 36, text: '美术 · 壁画与纹样', size: 18, weight: 600, color: C.ink, valign: 'middle', lh: 1.35, wrap: false }),
      txt('x28-lens-tip', '跨学科提示', {
        x: 24, y: 122, w: 1032, h: 44, text: '提示：一张小小的名片，可以把历史、地理、语文、美术连在一起——推荐理由越具体越有说服力。',
        size: 17, color: C.muted, valign: 'middle', lh: 1.45, wrap: false,
      }),
    ],
    { id: 'x28-lens', name: '跨学科视角卡片', x: 720, y: 680, width: 1080, height: 184 },
  );
  const lensHotspot = infoHotspot({
    id: 'x28-hs-lens', name: '热点 · 跨学科提示', cx: 1752, cy: 714, size: 44,
    label: '提示', color: C.teal, labelPosition: 'left', tipWidth: 330,
    tip: '跨学科提示：研学名片可以从历史（时间线）、地理（位置与气候）、语文（诗词与游记）、美术（壁画与纹样）等角度来写。',
  });

  const prev = prevNav('x28-prev', [act.prev()]);
  const next = nextNav('x28-next', '研学复盘', [act.next()]);
  const hint = footerHint('x28-hint', '选站点后点「生成研学名片」，完成右侧填空，点「提示」热点看跨学科角度；按 H 键看小贴士');
  const tipToastNode = tipToast('x28-tip', '名片小贴士', '名片小贴士：先选站点，再点「生成研学名片」；推荐理由可以结合历史、地理、语文或美术来说，越具体越有说服力。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, taskPanel, sparkles, cardFill, lensPanel, lensHotspot, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(taskPanel, 'riseIn', { startMode: 'delay', delay: 180, duration: 600 });
  siteButtons.forEach((b, i) => animate(b, 'zoomIn', { startMode: 'delay', delay: 300 + i * 40, duration: 460 }));
  animate(genBtn, 'zoomIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(cardFill, 'slideInRight', { startMode: 'delay', delay: 220, duration: 620 });
  animate(lensPanel, 'riseIn', { startMode: 'delay', delay: 420, duration: 540 });
  animate(lensHotspot, 'zoomIn', { startMode: 'delay', delay: 580, duration: 420 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [
    act.setVar('silk_ext_card_site', ''),
    act.setVar('silk_ext_card_text', ''),
    act.setVar('silk_ext_fill_card', ''),
    act.hide('x28-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x28-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x28-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '这是一次跨学科的小实践。请学生读左侧研学任务单：为学校设计一张“丝路研学名片”。先点选一个最想推荐的站点（长安、敦煌、撒马尔罕或泉州），再点「生成研学名片」，系统用四层条件分支按所选站点写入对应的推荐语，并显示动态文本与星光；未选站点时会提示先选择。接着完成右侧填空：2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》，宋元时期泉州被誉为“东方第一大港”。最后点「提示」热点或读下方“跨学科视角”，说说可以从历史、地理、语文、美术哪些角度为名片写推荐理由。',
    goal: '综合运用本课知识完成“丝路研学名片”的跨学科实践，能用具体理由表达对一处丝路站点的推荐。',
    points: [
      '长安是丝绸之路的东方起点；敦煌是河西走廊咽喉与中西艺术交融之地；撒马尔罕是中亚商贸中心；泉州是海上丝路重要港口。',
      '2014 年“丝绸之路：长安—天山廊道的路网”列入《世界遗产名录》；宋元时期泉州被誉为“东方第一大港”。',
      '生成名片用四层条件分支按所选站点给出不同推荐语。',
      '研学名片可以融合历史、地理、语文、美术等多学科视角。',
    ],
    question: '如果只能推荐一个研学站点，你选哪里？请用一句话说出推荐理由。',
    answer: '开放答案。例如选敦煌：可以在莫高窟看壁画与彩塑，感受中西艺术交融；选泉州：可以走访宋元海港，了解海上丝路的繁荣。',
    operation: '点选“长安 / 敦煌 / 撒马尔罕 / 泉州”站点，再点「生成研学名片」查看推荐语与星光；完成右侧两个填空并提交检查；点「提示」热点查看跨学科角度；按 F 键全屏、按 H 键切换名片小贴士，点击空白画布收起提示。',
    transition: '把名片收好，最后来一次研学复盘，然后带着收获走进课堂小结。',
    board: '板书：研学名片 = 站点 + 推荐理由 + 跨学科视角；天山廊道 · 泉州港。',
  });
  return p;
}

// ================================================================ 29 研学复盘
function buildExtReviewPage(): Page {
  const p = page(
    'silk-ext-review',
    '研学复盘',
    { type: 'gradient', color: '#F6EEDC', color2: '#E4D4B4', angle: 160 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );

  const k = kicker('x29-kicker', '新篇篇 · 研学复盘');
  const num = pageNum('x29-num', 29);
  const title = pageTitle('x29-title', '研学复盘：把丝路装进脑海');
  const leadText = lead('x29-lead', '完成左侧关键词连线，翻开三张复盘卡，再点亮三个“我记住了”按钮，带着三问走进课堂小结。');

  const reviewMatch = matching({
    id: 'x29-match', name: '研学复盘连线配对', x: 120, y: 244, width: 620, height: 560,
    prompt: '复盘连线：把关键词与它的意义连起来',
    leftTitle: '关键词', rightTitle: '意义',
    pairs: [
      { id: 'x29-pair-1', left: '丝绸之路', right: '连接东西方的多条通道组成的交流网络' },
      { id: 'x29-pair-2', left: '张骞', right: '两次出使西域，被称为“凿空”' },
      { id: 'x29-pair-3', left: '造纸术', right: '经中亚、西亚传入欧洲，推动文化传播' },
      { id: 'x29-pair-4', left: '“一带一路”', right: '2013 年提出的国际合作倡议' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'silk_ext_match_review',
    explanation: '丝绸之路是交流网络；张骞两次出使西域被称“凿空”；造纸术经中亚、西亚传入欧洲；2013 年提出共建“一带一路”倡议。',
    correctText: '驼铃连线全对！四个关键词都记牢了。',
    wrongText: '还有配对不正确，回到前面几页找找线索。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#F2E2C6', correctColor: '#1F8067', wrongColor: '#B3452E', accent: C.teal,
      fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const reviewCards = [
    {
      key: 'route', frontTitle: '复盘一问：路怎么走？', frontBody: '从长安到罗马，驼队要经过哪些地方？\n点击翻面，说出主干道。',
      backTitle: '路线 · 由东向西', backBody: '长安 → 河西走廊 → 敦煌 → 西域 →\n中亚 → 西亚 → 地中海（罗马）。', backBg: C.ochre,
    },
    {
      key: 'goods', frontTitle: '复盘二问：物怎么流？', frontBody: '什么东西西传，什么东西东来？\n点击翻面，说出双向流动。',
      backTitle: '物产 · 双向流动', backBody: '西传：丝绸、瓷器、茶叶、造纸术。\n东来：香料、玻璃、良马、乐舞与宗教艺术。', backBg: C.tealDark,
    },
    {
      key: 'spirit', frontTitle: '复盘三问：精神是什么？', frontBody: '两千年后的今天，丝路留给我们什么？\n点击翻面，说出丝路精神。',
      backTitle: '精神 · 互鉴共赢', backBody: '和平合作 · 开放包容 · 互学互鉴 · 互利共赢。\n从古道申遗到“一带一路”，丝路常新。', backBg: '#8A5A1C',
    },
  ];
  const flipCards = reviewCards.map((item, i) =>
    flip({
      id: `x29-flip-${item.key}`,
      name: `复盘翻转卡 · ${item.frontTitle}`,
      x: 780 + i * 340,
      y: 244,
      width: 320,
      height: 300,
      radius: 24,
      titleSize: 24,
      bodySize: 18,
      hint: '点击翻面',
      front: { title: item.frontTitle, body: item.frontBody, background: C.cream, color: C.ink, accent: C.ochre },
      back: { title: item.backTitle, body: item.backBody, background: item.backBg, color: C.onDark, accent: C.goldBright },
      shadow: cardShadow,
    }),
  );

  const doneButtons = [
    { key: 'route', label: '我记住了①路', msg: '已点亮“路线”一问，继续复盘其余两问。' },
    { key: 'goods', label: '我记住了②物', msg: '已点亮“物产”一问，继续复盘其余两问。' },
    { key: 'spirit', label: '我记住了③精神', msg: '已点亮“精神”一问，继续复盘其余两问。' },
  ];
  const doneBtnNodes = doneButtons.map((item, i) => {
    const b = btn({
      id: `x29-done-${item.key}`, name: `${item.label}按钮`, x: 24 + i * 326, y: 134, width: 300, height: 56,
      label: item.label, icon: 'check', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.ochre, hoverBackground: C.ochreSoft, textColor: C.onDark,
        fontSize: 21, fontWeight: 700, radius: 28, borderColor: C.ochre, borderWidth: 0, paddingX: 18,
      },
    });
    interact(b, 'click', [
      act.hide(b.id, 'fade'),
      act.addVar('silk_ext_review_done', '1'),
      act.audio('asset-silk-chime', false),
      act.branch(
        when('silk_ext_review_done', 'gte', '3'),
        [
          act.setVar('silk_ext_review_msg', '三问全部点亮！带着路线、物产与精神走进课堂小结吧。'),
          act.show('x29-banner', 'pop'),
          act.show('x29-confetti', 'fade'),
          act.audio('asset-silk-gong', false),
        ],
        [act.setVar('silk_ext_review_msg', item.msg)],
      ),
    ]);
    return b;
  });

  const banner = group(
    [
      shape('roundRect', {
        id: 'x29-banner-bg', name: '复盘完成横幅底板', x: 0, y: 0, width: 972, height: 80, radius: 20,
        fill: { type: 'linear', color: '#F2C879', color2: '#D9A94E', angle: 130, opacity: 0.98 },
        stroke: { color: '#FFF3D0', width: 3, opacity: 0.9 },
        shadow: cardShadow,
      }),
      icon({ id: 'x29-banner-icon', name: '复盘完成图标', x: 16, y: 16, width: 48, height: 48, icon: 'trophy', color: '#3E1E13', strokeWidth: 2.1 }),
      txt('x29-banner-text', '复盘完成横幅文本', {
        x: 76, y: 14, w: 880, h: 52, text: '复盘完成！带着这三问，丝路就走进了你的记忆。', size: 24, weight: 800, color: '#3E1E13', valign: 'middle', lh: 1.35, wrap: false,
      }),
    ],
    { id: 'x29-banner', name: '复盘完成横幅', x: 24, y: 198, width: 972, height: 80, visible: false },
  );

  const reviewPanel = group(
    [
      panel({ id: 'x29-review-bg', name: '复盘打卡底板', x: 0, y: 0, w: 1020, h: 300, radius: 24 }),
      badge('x29-review-icon', '复盘打卡图标', 20, 14, 42, 'target', C.ochre, '#F4E3D2', 12),
      txt('x29-review-title', '复盘打卡标题', {
        x: 72, y: 12, w: 400, h: 42, text: '复盘打卡 · 点亮三问', size: 24, weight: 700, color: C.ink, lh: 1.35, wrap: false,
      }),
      txt('x29-progress', '复盘完成度动态文本', {
        x: 24, y: 62, w: 480, h: 44, text: '复盘完成度：{{silk_ext_review_done}} / 3', size: 26, weight: 800, color: C.ochreDark, valign: 'middle', lh: 1.35, wrap: false,
      }),
      txt('x29-msg', '复盘反馈动态文本', {
        x: 520, y: 56, w: 476, h: 72, text: '{{silk_ext_review_msg|每记住一问，就点亮对应按钮；三问全部点亮后有惊喜。}}',
        size: 18, color: C.body, valign: 'middle', lh: 1.5, wrap: true,
      }),
      ...doneBtnNodes,
      banner,
    ],
    { id: 'x29-review', name: '复盘打卡面板', x: 780, y: 564, width: 1020, height: 300 },
  );

  const confetti = effect({
    id: 'x29-confetti', name: '复盘完成彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.goldBright, C.tealLight, C.sunsetLight, C.cream, '#FFFFFF'],
    count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const prev = prevNav('x29-prev', [act.prev()]);
  const next = nextNav('x29-next', '进入课堂小结', [act.next()]);
  const hint = footerHint('x29-hint', '连线后翻三张复盘卡，再点亮三个“我记住了”按钮；三问全亮有彩带惊喜，最后进入课堂小结');
  const tipToastNode = tipToast('x29-tip', '复盘小贴士', '复盘小贴士：先连线，再翻三张卡片，最后点亮三问；三问全亮会弹出横幅并撒下彩带，然后点击「进入课堂小结」。', 1240, 120, 560, 64);

  add(p, k, num, title, leadText, reviewMatch, ...flipCards, reviewPanel, confetti, prev, next, hint, tipToastNode);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(leadText, 'fadeIn', { startMode: 'delay', delay: 130, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(reviewMatch, 'zoomIn', { startMode: 'delay', delay: 180, duration: 600 });
  flipCards.forEach((card, i) => animate(card, 'slideInRight', { startMode: 'delay', delay: 260 + i * 70, duration: 560 }));
  animate(reviewPanel, 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  doneBtnNodes.forEach((b, i) => animate(b, 'zoomIn', { startMode: 'delay', delay: 520 + i * 50, duration: 460 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800, duration: 520 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 520 });

  interact(p, 'pageEnter', [
    act.setVar('silk_ext_match_review', '0'),
    act.setVar('silk_ext_review_done', '0'),
    act.setVar('silk_ext_review_msg', ''),
    act.hide('x29-banner', 'none'),
    act.hide('x29-confetti', 'none'),
    ...doneBtnNodes.map((b) => act.show(b.id, 'none')),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('x29-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('x29-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script: '用三问复盘全课。先完成左侧连线：丝绸之路对应“交流网络”，张骞对应“凿空”，造纸术对应“西传入欧”，‘一带一路’对应“2013 年提出的倡议”；配对结果写入变量便于检查。再请学生依次翻开三张复盘卡，说出路线（长安 → 河西走廊 → 敦煌 → 西域 → 中亚 → 西亚 → 地中海）、物产（丝绸瓷器西传，香料玻璃东来）与精神（和平合作、开放包容、互学互鉴、互利共赢）。最后点亮三个“我记住了”按钮，每点一个计数加 1；三问全亮时条件分支弹出完成横幅并撒下彩带。完成后点击「进入课堂小结」。',
    goal: '通过连线、翻卡与打卡三问，系统复盘全课核心知识，形成可带走的丝路记忆框架。',
    points: [
      '路线：长安 → 河西走廊 → 敦煌 → 西域 → 中亚 → 西亚 → 地中海（罗马）。',
      '物产：丝绸、瓷器、茶叶、造纸术西传；香料、玻璃、良马、乐舞与宗教艺术东来。',
      '精神：和平合作、开放包容、互学互鉴、互利共赢。',
      '三问打卡用变量计数与条件分支，全亮后弹出横幅与彩带。',
    ],
    question: '合上笔记，用“路线—物产—精神”三句话复述丝绸之路。',
    answer: '例如：丝绸之路是从长安通往地中海的交流网络；丝绸、瓷器西传，香料、玻璃东来；它留下互学互鉴、互利共赢的丝路精神。',
    operation: '完成左侧连线并点「检查」；翻开三张复盘卡；依次点亮三个“我记住了”按钮，三问全亮出现完成横幅与彩带；点「进入课堂小结」进入第 30 页；按 F 键全屏、按 H 键切换复盘小贴士，点击空白画布收起提示。',
    transition: '带着三问与三张卡片，进入第 30 页「课堂小结」，用四句话收束全课。',
    board: '板书：路线（由东向西）· 物产（双向流动）· 精神（互学互鉴）。',
  });
  return p;
}

// ---------------------------------------------------------------- 内嵌 SVG 素材（原创图示）
/** 骆驼剪影：驼峰、长颈与驮包，用于丝路驼队插画 */
function camelMark(x: number, y: number, scale: number, load: boolean): string {
  const pack = load
    ? '<rect x="18" y="7" width="22" height="15" rx="4" fill="#D9A94E" stroke="#8C4A2F" stroke-width="1.6"/>'
      + '<rect x="42" y="10" width="14" height="12" rx="3" fill="#2A7F86" stroke="#1E6268" stroke-width="1.6"/>'
      + '<path d="M18 14h22M29 7v15" stroke="#8C4A2F" stroke-width="1.2" fill="none"/>'
    : '';
  return `<g transform="translate(${x} ${y}) scale(${scale})">`
    + '<ellipse cx="32" cy="28" rx="22" ry="11" fill="#6B3320"/>'
    + '<path d="M12 26 Q 16 4 26 20 Q 32 4 42 22 Z" fill="#6B3320"/>'
    + '<path d="M46 26 Q 56 22 58 12 Q 60 4 68 6 Q 74 8 72 14 Q 68 18 66 26 Q 64 36 54 38 L 46 36 Z" fill="#6B3320"/>'
    + '<path d="M67 5 L 71 0 L 74 7 Z" fill="#6B3320"/>'
    + '<rect x="16" y="30" width="5" height="24" rx="2.5" fill="#5A2A18"/>'
    + '<rect x="26" y="30" width="5" height="24" rx="2.5" fill="#5A2A18"/>'
    + '<rect x="38" y="30" width="5" height="24" rx="2.5" fill="#5A2A18"/>'
    + '<rect x="47" y="30" width="5" height="24" rx="2.5" fill="#5A2A18"/>'
    + '<path d="M10 24 Q 3 30 5 41" stroke="#5A2A18" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + pack
    + '</g>';
}

/** 牵驼人剪影 */
function camelDriverMark(x: number, y: number, scale: number): string {
  return `<g transform="translate(${x} ${y}) scale(${scale})">`
    + '<circle cx="14" cy="8" r="6" fill="#4A2416"/>'
    + '<path d="M8 16 Q 14 12 20 16 L 22 40 L 6 40 Z" fill="#4A2416"/>'
    + '<path d="M20 20 L 32 8" stroke="#4A2416" stroke-width="3" stroke-linecap="round"/>'
    + '<rect x="8" y="40" width="5" height="14" rx="2" fill="#3E1E13"/>'
    + '<rect x="15" y="40" width="5" height="14" rx="2" fill="#3E1E13"/>'
    + '</g>';
}

/** 原创 SVG 图示一：丝路驼队与路线示意图（viewBox 800×460） */
function buildCaravanSvg(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460" font-family="Microsoft YaHei, PingFang SC, sans-serif">',
    '<defs>',
    '<linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF1D9"/><stop offset="0.55" stop-color="#F3DDB4"/><stop offset="1" stop-color="#E4BE85"/></linearGradient>',
    '<linearGradient id="cvSun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCE3AE"/><stop offset="1" stop-color="#E88A3C"/></linearGradient>',
    '<linearGradient id="cvDuneMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A55"/><stop offset="1" stop-color="#B0703F"/></linearGradient>',
    '</defs>',
    '<rect width="800" height="460" fill="url(#cvSky)"/>',
    '<circle cx="596" cy="88" r="74" fill="#F0A35A" opacity="0.22"/>',
    '<circle cx="596" cy="88" r="46" fill="url(#cvSun)" stroke="#FCE3AE" stroke-width="3"/>',
    '<circle cx="596" cy="88" r="60" fill="none" stroke="#D9A94E" stroke-width="2" opacity="0.5"/>',
    '<text x="36" y="54" font-size="30" font-weight="700" fill="#5A2A18">丝绸之路 · 驼队西行</text>',
    '<text x="36" y="84" font-size="18" fill="#8A5A38">沙漠之舟 · 昼夜兼程</text>',
    // 路线（虚线）与四座城市
    '<path d="M 70 210 C 170 160, 250 142, 330 168 S 460 224, 560 190 S 680 150, 742 168" fill="none" stroke="#8C4A2F" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 9"/>',
    '<polygon points="742,168 724,157 728,177" fill="#8C4A2F"/>',
    '<circle cx="70" cy="210" r="9" fill="#B5402B" stroke="#FFF7E8" stroke-width="2.5"/>',
    '<circle cx="330" cy="168" r="8" fill="#D97A3A" stroke="#FFF7E8" stroke-width="2.5"/>',
    '<circle cx="560" cy="190" r="8" fill="#2A7F86" stroke="#FFF7E8" stroke-width="2.5"/>',
    '<circle cx="742" cy="168" r="9" fill="#7A3B2E" stroke="#FFF7E8" stroke-width="2.5"/>',
    '<text x="70" y="246" text-anchor="middle" font-size="24" font-weight="700" fill="#4E2A18">长安</text>',
    '<text x="70" y="270" text-anchor="middle" font-size="16" fill="#8A5A38">起点</text>',
    '<text x="330" y="140" text-anchor="middle" font-size="24" font-weight="700" fill="#4E2A18">敦煌</text>',
    '<text x="330" y="120" text-anchor="middle" font-size="16" fill="#8A5A38">咽喉</text>',
    '<text x="560" y="228" text-anchor="middle" font-size="24" font-weight="700" fill="#4E2A18">撒马尔罕</text>',
    '<text x="560" y="252" text-anchor="middle" font-size="16" fill="#8A5A38">中转</text>',
    '<text x="742" y="142" text-anchor="end" font-size="24" font-weight="700" fill="#4E2A18">罗马</text>',
    '<text x="742" y="122" text-anchor="end" font-size="16" fill="#8A5A38">终点</text>',
    // 层叠沙丘
    '<path d="M0 306 C 140 254, 260 274, 380 296 S 620 252, 800 300 L800 460 L0 460 Z" fill="#D9A467" opacity="0.92"/>',
    '<path d="M0 340 C 160 306, 320 322, 470 350 S 690 318, 800 346 L800 460 L0 460 Z" fill="url(#cvDuneMid)"/>',
    // 驼队与牵驼人
    camelDriverMark(398, 306, 0.92),
    camelMark(146, 288, 1.0, true),
    camelMark(244, 298, 0.86, false),
    camelMark(320, 306, 0.74, true),
    // 前景沙丘与说明
    '<path d="M0 402 C 160 374, 340 388, 520 406 S 700 386, 800 402 L800 460 L0 460 Z" fill="#8C4A2F"/>',
    '<text x="36" y="440" font-size="17" fill="#F6E7CF" opacity="0.92">教学示意 · 非真实比例地图 · 驼队自长安西行</text>',
    '</svg>',
  ].join('');
}

/** 长安与罗马物产标签（SVG 小药丸） */
function cityPill(x: number, y: number, label: string, dotColor: string): string {
  return `<rect x="${x}" y="${y}" width="120" height="28" rx="14" fill="#FFFFFF" stroke="#D9C4A0" stroke-width="1.5"/>`
    + `<circle cx="${x + 14}" cy="${y + 14}" r="5" fill="${dotColor}"/>`
    + `<text x="${x + 26}" y="${y + 20}" font-size="17" font-weight="600" fill="#4E3D2E">${label}</text>`;
}

/** 罗马斗兽场拱门 */
function colosseumArch(x: number): string {
  return `<path d="M${x} 230 V198 Q${x} 182 ${x + 18} 182 Q${x + 36} 182 ${x + 36} 198 V230 Z" fill="#6B3320"/>`;
}

/** 原创 SVG 图示二：长安与罗马物产交流示意图（viewBox 860×420） */
function buildCitiesSvg(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 420" width="860" height="420" font-family="Microsoft YaHei, PingFang SC, sans-serif">',
    '<defs>',
    '<linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCF6E6"/><stop offset="1" stop-color="#EFDDB8"/></linearGradient>',
    '<linearGradient id="ctRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A4A2C"/><stop offset="1" stop-color="#6E3320"/></linearGradient>',
    '</defs>',
    '<rect width="860" height="420" fill="url(#ctSky)"/>',
    '<circle cx="430" cy="360" r="170" fill="#E8D5B5" opacity="0.28"/>',
    '<text x="430" y="46" text-anchor="middle" font-size="28" font-weight="700" fill="#5A2A18">长安与罗马 · 丝路物产双向流动</text>',
    // 左：长安城楼
    '<ellipse cx="156" cy="234" rx="112" ry="11" fill="#D9C4A0" opacity="0.55"/>',
    '<rect x="58" y="180" width="196" height="52" rx="4" fill="#B5402B"/>',
    '<rect x="66" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<rect x="98" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<rect x="130" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<rect x="162" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<rect x="194" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<rect x="226" y="170" width="16" height="10" rx="2" fill="#B5402B"/>',
    '<path d="M138 232 V208 Q138 196 156 196 Q174 196 174 208 V232 Z" fill="#5A2416"/>',
    '<rect x="102" y="146" width="108" height="34" rx="3" fill="#A44A2F"/>',
    '<rect x="114" y="152" width="6" height="24" rx="2" fill="#7A3A22"/>',
    '<rect x="138" y="152" width="6" height="24" rx="2" fill="#7A3A22"/>',
    '<rect x="168" y="152" width="6" height="24" rx="2" fill="#7A3A22"/>',
    '<rect x="192" y="152" width="6" height="24" rx="2" fill="#7A3A22"/>',
    '<polygon points="92,148 220,148 196,116 116,116" fill="url(#ctRoof)"/>',
    '<rect x="116" y="111" width="80" height="6" rx="3" fill="#D9A94E"/>',
    '<rect x="132" y="86" width="48" height="26" rx="2" fill="#A44A2F"/>',
    '<polygon points="122,88 190,88 172,64 140,64" fill="url(#ctRoof)"/>',
    '<rect x="140" y="59" width="32" height="6" rx="3" fill="#D9A94E"/>',
    '<line x1="156" y1="60" x2="156" y2="42" stroke="#8C4A2F" stroke-width="2.5"/>',
    '<path d="M156 42 L180 49 L156 56 Z" fill="#B5402B"/>',
    '<circle cx="108" cy="188" r="5" fill="#D9A94E"/>',
    '<circle cx="204" cy="188" r="5" fill="#D9A94E"/>',
    '<text x="156" y="278" text-anchor="middle" font-size="24" font-weight="700" fill="#5A2A18">长安 · 东方起点</text>',
    cityPill(44, 300, '丝绸', '#8C4A2F'),
    cityPill(170, 300, '瓷器', '#2A7F86'),
    cityPill(44, 338, '茶叶', '#4F7A3A'),
    cityPill(170, 338, '造纸术', '#B8841F'),
    // 右：罗马斗兽场
    '<ellipse cx="704" cy="234" rx="112" ry="11" fill="#D9C4A0" opacity="0.55"/>',
    '<rect x="604" y="142" width="200" height="88" rx="10" fill="#E8C79A" stroke="#8C4A2F" stroke-width="3"/>',
    '<rect x="598" y="130" width="212" height="14" rx="6" fill="#C98D5A" stroke="#8C4A2F" stroke-width="2"/>',
    '<rect x="626" y="152" width="24" height="16" rx="6" fill="#B97845"/>',
    '<rect x="672" y="152" width="24" height="16" rx="6" fill="#B97845"/>',
    '<rect x="718" y="152" width="24" height="16" rx="6" fill="#B97845"/>',
    '<rect x="764" y="152" width="24" height="16" rx="6" fill="#B97845"/>',
    colosseumArch(620), colosseumArch(666), colosseumArch(712), colosseumArch(758),
    '<rect x="657" y="176" width="6" height="54" rx="2" fill="#C98D5A"/>',
    '<rect x="703" y="176" width="6" height="54" rx="2" fill="#C98D5A"/>',
    '<rect x="749" y="176" width="6" height="54" rx="2" fill="#C98D5A"/>',
    '<text x="704" y="278" text-anchor="middle" font-size="24" font-weight="700" fill="#5A2A18">罗马 · 地中海终点</text>',
    cityPill(560, 300, '香料', '#D97A3A'),
    cityPill(686, 300, '玻璃', '#5BA8A8'),
    cityPill(560, 338, '良马', '#8C4A2F'),
    cityPill(686, 338, '乐舞', '#B5402B'),
    // 中间：双向箭头与文明互鉴印章
    '<text x="430" y="106" text-anchor="middle" font-size="21" font-weight="700" fill="#8C4A2F">东 → 西</text>',
    '<text x="430" y="130" text-anchor="middle" font-size="17" fill="#6B3320">丝绸 · 瓷器 · 造纸术</text>',
    '<path d="M300 152 H552" stroke="#B5402B" stroke-width="6" stroke-linecap="round"/>',
    '<polygon points="552,142 572,152 552,162" fill="#B5402B"/>',
    '<circle cx="430" cy="208" r="36" fill="#B5402B" stroke="#D9A94E" stroke-width="3"/>',
    '<circle cx="430" cy="208" r="28" fill="none" stroke="#FBE9C8" stroke-width="1.5" opacity="0.6"/>',
    '<text x="430" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#FBE9C8">文明互鉴</text>',
    '<path d="M560 266 H308" stroke="#2A7F86" stroke-width="6" stroke-linecap="round"/>',
    '<polygon points="308,256 288,266 308,276" fill="#2A7F86"/>',
    '<text x="430" y="292" text-anchor="middle" font-size="16" fill="#1E6268">西 → 东：香料 · 玻璃 · 良马 · 乐舞</text>',
    '<text x="430" y="400" text-anchor="middle" font-size="17" fill="#6F5C48">教学示意图 · 物产与技术在丝绸之路上双向流动</text>',
    '</svg>',
  ].join('');
}

/** 创建“丝绸之路：一条路，连接东西方”互动课件模板项目（30 页，1920×1080） */
export function createSilkRoadTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildOriginPage(),
    buildRoutePage(),
    buildZhangqianPage(),
    buildTimelinePage(),
    buildExchangePage(),
    buildPeoplePage(),
    buildMeaningPage(),
    buildQuizPage(),
    buildCivilizationPage(),
    buildExtCh5Page(),
    buildExtCaravanPage(),
    buildExtWhackPage(),
    buildExtMarketPage(),
    buildExtRouteGamePage(),
    buildExtDailyPage(),
    buildExtCh6Page(),
    buildExtTechPage(),
    buildExtMathPage(),
    buildExtDunhuangPage(),
    buildExtTimelineGamePage(),
    buildExtMedicinePage(),
    buildExtCh7Page(),
    buildExtVotePage(),
    buildExtModernPage(),
    buildExtHeritagePage(),
    buildExtGauntletPage(),
    buildExtCardPage(),
    buildExtReviewPage(),
    buildSummaryPage(),
  ];

  const assets = [
    svgAsset({ id: 'asset-silk-caravan', name: '丝路驼队与路线示意图.svg', svg: buildCaravanSvg(), width: 800, height: 460 }),
    svgAsset({ id: 'asset-silk-cities', name: '长安与罗马物产交流示意图.svg', svg: buildCitiesSvg(), width: 860, height: 420 }),
    chimeAsset({ id: 'asset-silk-gong', name: '古风开场锣声.wav', variant: 'gong' }),
    chimeAsset({ id: 'asset-silk-chime', name: '丝路提示音.wav', variant: 'chime' }),
  ];

  const project = makeProject({
    name: '丝绸之路：一条路，连接东西方',
    description: '初中历史丝绸之路互动课件（30 页）：覆盖缘起、核心路线图、张骞通西域与丝路开拓、历史时间轴、交流清单、人物群像、丝路意义、随堂检测、文明互鉴，以及“商旅与市井”“技艺与艺术”“丝路新篇”三章拓展研学（驼队整装、沙鼠粮仓算术敲击、市集凑单交易、五城顺序连点、造纸术西传、驼队行程编程、敦煌乐舞连线、大事记排序、医学与天文、文明互鉴投票、驼铃到班列、守护遗产、限时闯关赛、丝路名片与研学复盘）；采用敦煌沙色卷轴风，内置丝路驼队与长安—罗马 SVG 图示、古风 WAV 提示音、四维对比雷达图、滑块、填空、排序、配对、代码块与条件分支，适合课堂投影互动。',
    templateId: 'silk-road',
    pages,
    variables: vars(
      ['silk_step', '0'],
      ['silk_match', ''],
      ['silk_quiz1', ''],
      ['silk_order', ''],
      ['silk_report', ''],
      ['silk_step2', '0'],
      ['silk_expedition', '0'],
      ['silk_caravan', 'false'],
      ['silk_caravan_state', '未开启'],
      ['silk_blank', '0'],
      ['silk_sort2', '0'],
      ['silk_trade', '40'],
      ['silk_trade_level', ''],
      ['silk_match2', '0'],
      ['silk_quiz2', ''],
      ['civ_feedback', ''],
      ['silk_points', '0'],
      ['silk_civ_done', 'no'],
      ['silk_pack_msg', ''],
      ['silk_whack', '0'],
      ['silk_whack_msg', ''],
      ['silk_market_total', '0'],
      ['silk_market_msg', ''],
      ['silk_route_step', '0'],
      ['silk_route_note', ''],
      ['silk_ext_quiz_pack', ''],
      ['silk_ext_fill_daily', ''],
      ['silk_ext_step', '0'],
      ['silk_ext_tl_step', '0'],
      ['silk_ext_quiz_tech', ''],
      ['silk_ext_daily', '30'],
      ['silk_ext_math_note', ''],
      ['silk_ext_quiz_math', ''],
      ['silk_ext_match_dunhuang', '0'],
      ['silk_ext_sort', ''],
      ['silk_ext_order_report', ''],
      ['silk_ext_quiz_med', ''],
      ['silk_ext_ch7_step', '0'],
      ['silk_vote_a', '0'],
      ['silk_vote_b', '0'],
      ['silk_vote_c', '0'],
      ['silk_vote_d', '0'],
      ['silk_vote_total', '0'],
      ['silk_vote_note', ''],
      ['silk_ext_quiz_modern', ''],
      ['silk_ext_quiz_heritage', ''],
      ['silk_ext_pledge', '0'],
      ['silk_ext_pledge_msg', ''],
      ['silk_ext_quiz_g1', ''],
      ['silk_ext_quiz_g2', ''],
      ['silk_ext_gauntlet_report', ''],
      ['silk_ext_card_site', ''],
      ['silk_ext_card_text', ''],
      ['silk_ext_fill_card', ''],
      ['silk_ext_match_review', '0'],
      ['silk_ext_review_done', '0'],
      ['silk_ext_review_msg', ''],
    ),
    assets,
  });

  // 游戏化后处理：丝路使者驼铃远征玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'calm',
    badges: [
      gameBadge('badge-silk-envoy', '丝路使者', '连续 2 题首次作答正确', 'flag', { kind: 'firstTryStreak', count: 2 }),
      gameBadge('badge-silk-route', '路线图通', '3 题以上首答正确率 80%', 'globe', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      gameBadge('badge-silk-zhangqian', '张骞通使', '2 题无提示全对', 'users', { kind: 'noHintPerfect', minQuestions: 2 }),
      gameBadge('badge-silk-history', '历史达人', '累计表现分达到 400', 'clock', { kind: 'scoreAtLeast', points: 400 }),
      gameBadge('badge-silk-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      gameBadge('badge-silk-civ', '文明使者', '经验等级达到 Lv.2', 'heart', { kind: 'levelAtLeast', level: 2 }),
      gameBadge('badge-silk-master', '丝路大师', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-silk-1', '缘起西域', 'silk-origin'),
      pathNode('lp-silk-2', '路线图', 'silk-route'),
      pathNode('lp-silk-3', '张骞通使', 'silk-zhangqian'),
      pathNode('lp-silk-4', '随堂检测', 'silk-quiz'),
      pathNode('lp-silk-5', '商旅与市井', 'silk-ext-ch5'),
      pathNode('lp-silk-6', '技艺与艺术', 'silk-ext-ch6'),
      pathNode('lp-silk-7', '丝路新篇', 'silk-ext-ch7'),
    ],
    chapters: {
      'silk-origin': { index: '01', total: '07', title: '凿空西域', subtitle: '张骞通西域与丝路缘起' },
      'silk-route': { index: '02', total: '07', title: '路线与交流', subtitle: '三条路线、双向物产与人物' },
      'silk-people': { index: '03', total: '07', title: '人物与意义', subtitle: '人物群像与丝路意义' },
      'silk-quiz': { index: '04', total: '07', title: '检测与互鉴', subtitle: '随堂检测与文明互鉴' },
      'silk-ext-ch5': { index: '05', total: '07', title: '商旅与市井', subtitle: '驼队、驿站与商人的日常' },
      'silk-ext-ch6': { index: '06', total: '07', title: '技艺与艺术', subtitle: '造纸、瓷器、乐舞与信仰' },
      'silk-ext-ch7': { index: '07', total: '07', title: '丝路新篇', subtitle: '从古道申遗到今日联通' },
    },
    transitions: {
      'silk-route': 'circle',
      'silk-zhangqian': 'wipe',
      'silk-timeline': 'blinds',
      'silk-exchange': 'slideUp',
      'silk-meaning': 'zoom',
      'silk-civilization': 'push',
      'silk-ext-caravan': 'slideLeft',
      'silk-ext-whack': 'zoom',
      'silk-ext-market': 'flip',
      'silk-ext-route-game': 'cube',
      'silk-ext-daily': 'blinds',
      'silk-ext-tech': 'wipe',
      'silk-ext-math': 'slideDown',
      'silk-ext-dunhuang': 'circle',
      'silk-ext-timeline-game': 'push',
      'silk-ext-medicine': 'slideUp',
      'silk-ext-vote': 'zoom',
      'silk-ext-modern': 'slideRight',
      'silk-ext-heritage': 'flip',
      'silk-ext-gauntlet': 'cube',
      'silk-ext-card': 'blinds',
      'silk-ext-review': 'fade',
    },
    goalCard: {
      title: '目标：带回丝路印记',
      points: ['排好张骞时间线', '配对丝路人物', '敲对沙鼠·凑满银币'],
      minutes: 65,
      rewardPreview: '丝路使者印章',
    },
    hook: { text: '两千年前，一匹丝绸怎样走到罗马？', x: 1020, y: 752, width: 640, height: 64 },
  });
  return project;
}
