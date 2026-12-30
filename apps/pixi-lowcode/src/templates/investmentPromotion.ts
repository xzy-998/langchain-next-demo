/**
 * 内置模板：智造产业园招商推介：与城市共成长
 * 面向园区招商推介与产业培训的互动演示（30 页，1920×1080）：
 * 深海军蓝 #1B2A41 与铜金 #E0A458 构成的“城市蓝图”视觉体系，
 * 以线性园区插画、数据卡片与产业地图贯穿全篇，把区位、载体、政策、服务与实战串成一条成长主线。
 *
 * 页面结构（共 30 页）：
 * 01 封面 — 智造新城主视觉、开始推介、提示音与全屏按钮；
 * 02 导读（章节 01）— 四个学习目标打卡 + 六站议程步骤条；
 * 03 城市名片 — 四张 KPI 卡、五年产值图与三个成长关键词热点；
 * 04 章节 02 城市与园区 → 05 区位交通热点寻宝 → 06 三主两新产业体系 → 07 产业链图谱配对；
 * 08 章节 03 载体空间 → 09 载体参数匹配滑块 → 10 载体对比 → 11 15 分钟生活圈；
 * 12 章节 04 政策红利 → 13 招商政策测算器 → 14 政策工具包归类 → 15 术语翻牌记忆 → 16 限时快问快答；
 * 17 章节 05 落地服务 → 18 流程连点解锁 → 19 入驻流程拖拽排序 → 20 180 天投产案例 → 21 招商谈判情景决策；
 * 22 章节 06 实战闯关 → 23 打地鼠算基金 → 24 投资回报测算 → 25 营商环境投票 → 26 数字招商规则引擎；
 * 27 章节 07 复盘与展望 → 28 未来蓝图 → 29 随堂测验 → 30 收尾与行动号召。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type {
  Action, AnimationClip, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, applyTemplateGameFeel, badge, btn, chart, codeBlock, effect, fillBlank, flip, group, hotspot, icon,
  img, interact, makeProject, matching, page, pathNode, progress, quiz, richNotes, shape, slider, sortable, stepper, t,
  table, tabs, timer, vars, when,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式

/** 模板配色：深海军蓝主色、铜金辅色、冷雾钢蓝与暖纸底色 */
const C = {
  navy: '#1B2A41',
  navyDeep: '#101B2D',
  navyMid: '#243A5A',
  navySoft: '#2E4868',
  steel: '#3F5A7C',
  blue: '#4E8FB5',
  blueLight: '#8FC3DC',
  amber: '#E0A458',
  amberDeep: '#B77A2E',
  amberInk: '#7A4A12',
  amberLight: '#F3C98B',
  sand: '#F5EBDD',
  teal: '#3E9A8F',
  green: '#2E8B6A',
  greenDeep: '#1F6B52',
  coral: '#C9523F',
  red: '#B9432F',
  paper: '#F5F2EA',
  paper2: '#ECE7DC',
  cream: '#FCFAF5',
  ink: '#16202F',
  body: '#3D4B5C',
  muted: '#6E7C8D',
  rule: '#DCE1E7',
  track: '#E4E8ED',
  note: '#FBF2E2',
  noteLine: '#EBD5B2',
  onDark: '#F7F4EC',
  onDarkSoft: '#C9D3E0',
  onDarkMuted: '#9AAABD',
} as const;

/** 内容页卡片柔和投影 */
const cardShadow = { enabled: true, color: '#1B2A41', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.12 };
/** 轻量卡片投影 */
const softShadow = { enabled: true, color: '#1B2A41', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.1 };
/** 深色页卡片投影 */
const darkShadow = { enabled: true, color: '#050B14', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.35 };

/** 暖纸渐变背景（内容页 A 型） */
const BG_PAPER = { type: 'gradient' as const, color: '#F6F3EC', color2: '#EBE6DA', angle: 155 };
/** 冷雾渐变背景（内容页 B 型） */
const BG_COOL = { type: 'gradient' as const, color: '#F2F5F8', color2: '#E6ECF2', angle: 160 };
/** 沙金渐变背景（内容页 C 型） */
const BG_SAND = { type: 'gradient' as const, color: '#F8F4EC', color2: '#EFE7D9', angle: 150 };
/** 深蓝渐变背景（章节与收尾页） */
const BG_DARK = { type: 'gradient' as const, color: '#0F1A2B', color2: '#1F3350', angle: 140 };

/** 左上栏目眉标 */
function pageKicker(id: string, text: string, color: string = C.amberDeep): TextNode {
  return t({
    id, x: 120, y: 96, width: 1080, height: 40, text,
    style: { fontSize: 22, fontWeight: 600, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 右上页码角标：统一分母 30 */
function pageNum(id: string, index: number, color: string = C.muted): TextNode {
  return t({
    id, x: 1620, y: 102, width: 180, height: 36, text: `${String(index).padStart(2, '0')} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 页脚：项目名 + 页码 + 栏目名 */
function pageFooter(id: string, index: number, label: string, color: string = C.muted): TextNode {
  return t({
    id, x: 120, y: 1002, width: 1680, height: 28,
    text: `智造产业园招商推介：与城市共成长 · ${String(index).padStart(2, '0')} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 400, color, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 深色页栏目眉标 */
function chapterKicker(id: string, text: string): TextNode {
  return t({
    id, x: 120, y: 136, width: 900, height: 44, text,
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
}

interface HeaderBundle {
  kicker: TextNode;
  num: TextNode;
  title: TextNode;
  sub: TextNode;
}

/** 内容页标准页头：眉标 + 页码 + 标题 + 副标题 */
function pageHeader(input: {
  prefix: string; index: number; kicker: string; title: string; sub: string; titleSize?: number; onDark?: boolean;
}): HeaderBundle {
  const onDark = input.onDark ?? false;
  return {
    kicker: pageKicker(`${input.prefix}-kicker`, input.kicker, onDark ? C.amber : C.amberDeep),
    num: pageNum(`${input.prefix}-num`, input.index, onDark ? C.onDarkMuted : C.muted),
    title: t({
      id: `${input.prefix}-title`, x: 120, y: 136, width: 1500, height: 86, text: input.title,
      style: { fontFamily: SERIF_FONT, fontSize: input.titleSize ?? 54, fontWeight: 800, color: onDark ? C.onDark : C.navy, lineHeight: 1.25, valign: 'middle' },
    }),
    sub: t({
      id: `${input.prefix}-sub`, x: 120, y: 222, width: 1600, height: 36, text: input.sub,
      style: { fontSize: 22, fontWeight: 400, color: onDark ? C.onDarkSoft : '#4E5B6B', valign: 'middle' },
    }),
  };
}

/** 标准页头入场动画：眉标从 0ms 开始，标题与副标题接续同拍 */
function animateHeader(h: HeaderBundle): void {
  animate(h.kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(h.num, 'fadeIn');
  animate(h.title, 'riseIn', { duration: 560 });
  animate(h.sub, 'fadeIn');
}

/** 主操作按钮（深海军蓝胶囊，上浮悬停） */
function primaryBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right', hoverEffect: 'lift',
    style: {
      background: C.navy, hoverBackground: '#29405F', textColor: C.onDark, fontSize: input.fontSize ?? 23,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.navy, paddingX: 24,
    },
  });
}

/** 次操作按钮（暖纸底、钢蓝描边） */
function ghostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#EEF2F7', textColor: C.navy, fontSize: input.fontSize ?? 21,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: '#C5D0DC', borderWidth: 2, paddingX: 20,
    },
  });
}

/** 铜金强调按钮（用于闯关重置、提示音等） */
function amberBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'lift',
    style: {
      background: C.amber, hoverBackground: '#F0B96B', textColor: '#14213A', fontSize: input.fontSize ?? 21,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.amber, paddingX: 20,
    },
  });
}

/** 深色页按钮（金线描边、深蓝底） */
function darkBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'glow',
    style: {
      background: C.navySoft, hoverBackground: '#3A5A82', textColor: C.onDark, fontSize: input.fontSize ?? 21,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: C.steel, borderWidth: 2, paddingX: 20,
    },
  });
}

/** 按压反馈手动片段：按下瞬间缩放并提亮，松开由 stopAnimation 复位 */
function pressClip(node: SceneNode, name: string): AnimationClip {
  const clip = createBlankClip();
  clip.name = name;
  clip.trigger = 'manual';
  clip.startMode = 'delay';
  clip.delay = 0;
  clip.duration = 180;
  clip.easing = 'easeOutQuad';
  clip.repeat = 0;
  clip.yoyo = false;
  clip.keyframes = [
    { time: 0, props: { scaleX: 1, scaleY: 1, brightness: 1 } },
    { time: 1, props: { scaleX: 0.95, scaleY: 0.95, brightness: 1.14 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 为按钮绑定 pressDown / pressUp 按压弹性反馈 */
function makePressable(node: SceneNode, name: string): void {
  const clip = pressClip(node, name);
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id)]);
}

/** 通用圆角卡片：自动生成底板并组装为分组节点（子节点坐标相对卡片左上角） */
interface CardOptions {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  visible?: boolean;
  shadow?: typeof cardShadow;
}

function card(
  id: string, name: string, x: number, y: number, width: number, height: number,
  children: SceneNode[], options: CardOptions = {},
): GroupNode {
  const bg = shape('roundRect', {
    id: `${id}-bg`, name: `${name}底板`, x: 0, y: 0, width, height, radius: options.radius ?? 26,
    fill: { type: 'solid', color: options.fill ?? C.cream },
    stroke: { color: options.stroke ?? C.rule, width: options.strokeWidth ?? 2 },
    shadow: options.shadow ?? cardShadow,
  });
  return group([bg, ...children], { id, name, x, y, width, height, visible: options.visible ?? true });
}

/** 初始隐藏的提示横幅：图标 + 标题 + 正文 */
function banner(input: {
  id: string; name: string; x: number; y: number; width: number; height: number;
  iconName: string; accent: string; bg: string; stroke: string;
  title: string; body: string; titleColor: string; bodyColor: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height, radius: 24, fill: { type: 'solid', color: input.bg }, stroke: { color: input.stroke, width: 2.5 }, shadow: cardShadow }),
      icon({ id: `${input.id}-icon`, name: `${input.name}图标`, x: 20, y: Math.round(input.height / 2) - 24, width: 48, height: 48, icon: input.iconName, color: input.accent, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
      t({ id: `${input.id}-title`, name: `${input.name}标题`, x: 84, y: 12, width: input.width - 106, height: 40, text: input.title, style: { fontSize: 25, fontWeight: 700, color: input.titleColor, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${input.id}-body`, name: `${input.name}正文`, x: 84, y: 54, width: input.width - 106, height: input.height - 66, text: input.body, style: { fontSize: 18, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true } }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 可切换的说明面板（含图标、标题、正文），默认叠放在同一位置 */
function infoPanel(input: {
  id: string; name: string; x: number; y: number; width: number; height: number; visible?: boolean;
  iconName: string; accent: string; tint: string; title: string; body: string;
  titleColor?: string; bodyColor?: string; stroke?: string; fill?: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height, radius: 24, fill: { type: 'solid', color: input.fill ?? C.cream }, stroke: { color: input.stroke ?? C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: `${input.id}-icon`, name: `${input.name}图标`, x: 22, y: 20, width: 46, height: 46, icon: input.iconName, color: input.accent, strokeWidth: 2.1, background: { type: 'solid', color: input.tint }, radius: 14 }),
      t({ id: `${input.id}-title`, name: `${input.name}标题`, x: 82, y: 16, width: input.width - 104, height: 40, text: input.title, style: { fontSize: 24, fontWeight: 700, color: input.titleColor ?? C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${input.id}-body`, name: `${input.name}正文`, x: 82, y: 60, width: input.width - 104, height: input.height - 74, text: input.body, style: { fontSize: 18, fontWeight: 400, color: input.bodyColor ?? C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: input.visible ?? false },
  );
}

/** 底部导航：上一页 + 继续按钮 */
function sideNav(input: { prefix: string; nextLabel: string; nextPageId: string; ctaWidth?: number; y?: number }): { prev: ButtonNode; cta: ButtonNode } {
  const y = input.y ?? 908;
  const prev = ghostBtn({ id: `${input.prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y, width: 150, height: 54, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  interact(prev, 'click', [act.prev()]);
  const cta = primaryBtn({ id: `${input.prefix}-cta`, name: `继续：${input.nextLabel}`, label: input.nextLabel, x: 286, y, width: input.ctaWidth ?? 380, height: 54, icon: 'arrowRight', iconPosition: 'right', fontSize: 23 });
  interact(cta, 'click', [act.goto(input.nextPageId)]);
  return { prev, cta };
}

/** 生成深色页章节过场（7 个章节共用版式，按章节参数化内容、图标与热点） */
interface ChapterSpec {
  prefix: string;
  index: number;
  chapterNo: string;
  kicker: string;
  title: string;
  subtitle: string;
  desc: string;
  missionTitle: string;
  missionBody: string;
  decoIcon: string;
  accIcon: string;
  highlights: { label: string; tip: string; color: string }[];
  ctaLabel: string;
  ctaTarget: string;
  skipLabel: string;
  skipTarget: string;
  hint: string;
  footerLabel: string;
  bgColor2?: string;
}

function buildChapterPage(spec: ChapterSpec): Page {
  const p = page(
    `inv-${spec.prefix}`, `${spec.chapterNo} 章节过场 · ${spec.title}`,
    { type: 'gradient', color: '#0F1A2B', color2: spec.bgColor2 ?? '#1F3350', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: `${spec.prefix}-halo`, name: '光晕装饰', x: 1130, y: 80, width: 610, height: 610,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const deco = icon({
    id: `${spec.prefix}-deco`, name: '章节主图标', x: 1290, y: 130, width: 340, height: 340,
    icon: spec.decoIcon, color: C.amber, strokeWidth: 1.5, opacity: 0.92,
  });
  const floatA = icon({
    id: `${spec.prefix}-float-a`, name: '漂浮图标 · 大', x: 1588, y: 588, width: 206, height: 206,
    icon: spec.accIcon, color: C.blueLight, strokeWidth: 1.8, rotation: 14,
  });
  const floatB = icon({
    id: `${spec.prefix}-float-b`, name: '漂浮图标 · 小', x: 1150, y: 726, width: 128, height: 128,
    icon: 'sparkles', color: C.amberLight, strokeWidth: 2, rotation: -18,
  });

  const kicker = chapterKicker(`${spec.prefix}-kicker`, spec.kicker);
  const num = pageNum(`${spec.prefix}-num`, spec.index, C.onDarkMuted);
  const bigIndex = t({
    id: `${spec.prefix}-index`, name: '章节大序号', x: 118, y: 194, width: 420, height: 200, text: spec.chapterNo, opacity: 0.3,
    style: { fontFamily: SERIF_FONT, fontSize: 188, fontWeight: 900, color: C.amber, lineHeight: 1.05 },
  });
  const title = t({
    id: `${spec.prefix}-title`, name: '章节标题', x: 120, y: 392, width: 880, height: 118, text: spec.title,
    style: { fontFamily: SERIF_FONT, fontSize: 96, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15, valign: 'middle' },
  });
  const ruleLine = shape('rect', {
    id: `${spec.prefix}-rule`, name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const subtitle = t({
    id: `${spec.prefix}-sub`, name: '章节副标题', x: 200, y: 512, width: 760, height: 54, text: spec.subtitle,
    style: { fontSize: 31, fontWeight: 600, color: C.amber, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: `${spec.prefix}-desc`, name: '章节导语', x: 124, y: 586, width: 790, height: 104, text: spec.desc,
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });

  const mission = card(
    `${spec.prefix}-mission`, '本关任务卡', 1060, 300, 740, 350,
    [
      icon({ id: `${spec.prefix}-mission-icon`, name: '章节任务图标', x: 30, y: 26, width: 56, height: 56, icon: 'target', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#31527C' }, radius: 16 }),
      t({ id: `${spec.prefix}-mission-title`, name: '章节任务标题', x: 104, y: 30, width: 560, height: 48, text: spec.missionTitle, style: { fontSize: 29, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${spec.prefix}-mission-body`, name: '章节任务正文', x: 34, y: 104, width: 672, height: 220, text: spec.missionBody, style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { fill: '#22385A', stroke: '#3F5E88', radius: 30, shadow: darkShadow },
  );

  const hotspots = spec.highlights.map((item, i) => hotspot({
    id: `${spec.prefix}-hs-${i + 1}`, name: `热点 · ${item.label}`, x: 146 + i * 266, y: 782, width: 46, height: 46,
    label: item.label, labelColor: C.onDark, labelPosition: 'right', color: item.color, pulse: true, tipWidth: 330, tip: item.tip,
  }));

  const cta = btn({
    id: `${spec.prefix}-cta`, name: `开始本关：${spec.ctaLabel}`, x: 120, y: 856, width: 430, height: 68,
    label: spec.ctaLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#F0B96B', textColor: '#14213A', fontSize: 26, fontWeight: 700, radius: 34, borderColor: C.amber, paddingX: 28 },
  });
  interact(cta, 'click', [act.goto(spec.ctaTarget)]);
  const skip = darkBtn({ id: `${spec.prefix}-skip`, name: `跳过：${spec.skipLabel}`, label: spec.skipLabel, x: 574, y: 862, width: 330, height: 56, icon: 'send', iconPosition: 'left', fontSize: 21 });
  interact(skip, 'click', [act.goto(spec.skipTarget)]);
  const hint = t({
    id: `${spec.prefix}-hint`, x: 930, y: 876, width: 760, height: 34, text: spec.hint,
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = pageFooter(`${spec.prefix}-footer`, spec.index, spec.footerLabel, C.onDarkMuted);

  add(p, halo, deco, floatA, floatB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, ...hotspots, cta, skip, hint, footer);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'spinLoop', { startMode: 'delay', delay: 0, duration: 72000, easing: 'linear' });
  animate(floatA, 'float', { startMode: 'delay', delay: 260, duration: 5600 });
  animate(floatB, 'sway', { startMode: 'delay', delay: 420, duration: 6400 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 320, duration: 640 });
  hotspots.forEach((hs, i) => animate(hs, 'pop', { startMode: 'delay', delay: 620 + i * 60 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: `进入第 ${spec.chapterNo} 章「${spec.title}」——${spec.subtitle}。${spec.desc.replace(/\n+/g, '').replace(/\s+/g, ' ')} 本页是全课 30 页 · 约 60 分钟里的章节过场：请学生先依次点击三个关键词热点（${spec.highlights.map((item) => item.label).join('、')}）回顾关键数字与要点，再点「${spec.ctaLabel}」进入本关第一页，或点「${spec.skipLabel}」直接跳转。`,
    goal: `${spec.subtitle}：${spec.desc.split('。')[0]}。`,
    points: [
      `${spec.subtitle}：${spec.desc.split('。')[0]}。`,
      ...spec.highlights.map((item) => `${item.label}：${item.tip}`),
      `本关任务：${spec.missionBody.split('\n')[0].replace(/^①\s*/, '')}`,
    ],
    question: `进入「${spec.title}」这一章之前，你最想先弄明白哪个问题？`,
    answer: `请学生结合前文内容和自己的项目经验提出问题，并说明将在本章的互动环节里逐步找到答案。`,
    operation: `点击三个关键词热点查看要点；点「${spec.ctaLabel}」继续本关，点「${spec.skipLabel}」可跳过本章内页；按 F 切换全屏。`,
    transition: `带着本章任务，下一页正式进入「${spec.title}」的具体内容。`,
  });
  return p;
}

// ---------------------------------------------------------------- 内嵌原创 SVG 资产

/** 封面主视觉：夜幕下的智造新城天际线，厂房、机械臂与数据光带 */
const SKYLINE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" width="1000" height="640">
  <defs>
    <linearGradient id="invSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0D1829"/>
      <stop offset="0.58" stop-color="#1D324F"/>
      <stop offset="1" stop-color="#2B4769"/>
    </linearGradient>
    <linearGradient id="invHall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#33527A"/>
      <stop offset="1" stop-color="#1B2F4A"/>
    </linearGradient>
    <linearGradient id="invBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#E0A458" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#E0A458" stop-opacity="0.8"/>
      <stop offset="1" stop-color="#E0A458" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="640" rx="30" fill="url(#invSky)"/>
  <g fill="#F3C98B" opacity="0.75">
    <circle cx="120" cy="96" r="2.2"/><circle cx="210" cy="150" r="1.8"/><circle cx="340" cy="80" r="2"/><circle cx="470" cy="132" r="1.6"/>
    <circle cx="590" cy="70" r="2.2"/><circle cx="866" cy="96" r="1.8"/><circle cx="930" cy="180" r="2"/><circle cx="904" cy="60" r="1.4"/>
  </g>
  <circle cx="712" cy="186" r="164" fill="#E0A458" opacity="0.12"/>
  <circle cx="712" cy="186" r="106" fill="none" stroke="#F3C98B" stroke-width="2" opacity="0.28"/>
  <circle cx="712" cy="186" r="72" fill="#F0B96B" opacity="0.92"/>
  <circle cx="712" cy="186" r="94" fill="none" stroke="#F3C98B" stroke-width="2" opacity="0.4"/>
  <g fill="#1B3049">
    <rect x="34" y="318" width="76" height="250" rx="5"/>
    <rect x="126" y="270" width="58" height="298" rx="5"/>
    <rect x="200" y="336" width="66" height="232" rx="5"/>
    <rect x="566" y="300" width="70" height="268" rx="5"/>
    <rect x="654" y="256" width="54" height="312" rx="5"/>
    <rect x="888" y="318" width="78" height="250" rx="5"/>
  </g>
  <g fill="#E0A458" opacity="0.55">
    <rect x="52" y="344" width="10" height="14" rx="2"/><rect x="76" y="344" width="10" height="14" rx="2"/><rect x="52" y="378" width="10" height="14" rx="2"/><rect x="76" y="410" width="10" height="14" rx="2"/>
    <rect x="142" y="300" width="9" height="13" rx="2"/><rect x="160" y="332" width="9" height="13" rx="2"/><rect x="142" y="372" width="9" height="13" rx="2"/>
    <rect x="584" y="328" width="10" height="14" rx="2"/><rect x="608" y="360" width="10" height="14" rx="2"/><rect x="584" y="404" width="10" height="14" rx="2"/>
    <rect x="670" y="284" width="9" height="13" rx="2"/><rect x="688" y="324" width="9" height="13" rx="2"/><rect x="670" y="366" width="9" height="13" rx="2"/>
  </g>
  <path d="M0 470 Q240 430 420 466 T1000 440 L1000 640 L0 640 Z" fill="#14243A"/>
  <g stroke="none">
    <path d="M78 560 L78 462 L190 414 L190 462 L302 414 L302 462 L414 414 L414 462 L520 418 L520 560 Z" fill="url(#invHall)" stroke="#44648E" stroke-width="2"/>
    <g fill="#F3C98B" opacity="0.8">
      <rect x="104" y="486" width="34" height="18" rx="3"/><rect x="152" y="486" width="34" height="18" rx="3"/><rect x="228" y="486" width="34" height="18" rx="3"/><rect x="276" y="486" width="34" height="18" rx="3"/>
      <rect x="344" y="486" width="34" height="18" rx="3"/><rect x="392" y="486" width="34" height="18" rx="3"/><rect x="448" y="486" width="34" height="18" rx="3"/>
    </g>
    <rect x="70" y="556" width="458" height="12" rx="4" fill="#0F1D30"/>
    <g fill="none" stroke="#8FC3DC" stroke-width="4" stroke-linecap="round">
      <path d="M566 560 L566 498 L640 462"/>
      <path d="M640 462 L684 486"/>
    </g>
    <circle cx="566" cy="498" r="36" fill="#223A58" stroke="#8FC3DC" stroke-width="4"/>
    <circle cx="566" cy="498" r="10" fill="#8FC3DC"/>
    <circle cx="640" cy="462" r="9" fill="#E0A458"/>
    <circle cx="684" cy="486" r="9" fill="#E0A458"/>
  </g>
  <g>
    <path d="M760 560 L760 360 L826 360 L826 560 Z" fill="#203957" stroke="#44648E" stroke-width="2"/>
    <rect x="770" y="382" width="46" height="10" rx="4" fill="#E0A458"/>
    <rect x="770" y="410" width="46" height="10" rx="4" fill="#8FC3DC" opacity="0.7"/>
    <rect x="770" y="438" width="46" height="10" rx="4" fill="#F3C98B" opacity="0.7"/>
    <line x1="793" y1="360" x2="793" y2="300" stroke="#8FC3DC" stroke-width="3"/>
    <circle cx="793" cy="292" r="8" fill="#E0A458"/>
    <path d="M781 292 Q793 268 805 292" fill="none" stroke="#F3C98B" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <path d="M0 366 Q500 318 1000 366" fill="none" stroke="url(#invBeam)" stroke-width="3" opacity="0.8"/>
  <rect x="0" y="560" width="1000" height="80" fill="#0D1828" opacity="0.92"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif">
    <text x="34" y="606" font-size="19" font-weight="700" fill="#E0A458" letter-spacing="3">SMART MANUFACTURING PARK</text>
    <text x="966" y="606" font-size="15" fill="#9AAABD" text-anchor="end">智造新城 · 2026</text>
  </g>
</svg>`;

/** 区位交通示意图：高铁、高速、机场、港口、大学城与综保区，供第 5 页热点寻宝使用 */
const MAP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" width="1000" height="560">
  <defs>
    <linearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF9F4"/>
      <stop offset="1" stop-color="#F0EADD"/>
    </linearGradient>
    <marker id="mapArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#E0A458"/></marker>
  </defs>
  <rect x="2" y="2" width="996" height="556" rx="26" fill="url(#mapBg)" stroke="#D9D2C3" stroke-width="2"/>
  <g stroke="#E7E1D4" stroke-width="1">
    <line x1="100" y1="70" x2="100" y2="540"/><line x1="200" y1="70" x2="200" y2="540"/><line x1="300" y1="70" x2="300" y2="540"/><line x1="400" y1="70" x2="400" y2="540"/><line x1="500" y1="70" x2="500" y2="540"/><line x1="600" y1="70" x2="600" y2="540"/><line x1="700" y1="70" x2="700" y2="540"/><line x1="800" y1="70" x2="800" y2="540"/><line x1="900" y1="70" x2="900" y2="540"/>
    <line x1="20" y1="120" x2="980" y2="120"/><line x1="20" y1="220" x2="980" y2="220"/><line x1="20" y1="320" x2="980" y2="320"/><line x1="20" y1="420" x2="980" y2="420"/><line x1="20" y1="520" x2="980" y2="520"/>
  </g>
  <path d="M0 505 Q230 474 430 522 T1000 478" fill="none" stroke="#BBD8E6" stroke-width="20" opacity="0.75"/>
  <g fill="none" stroke="#E0A458" stroke-width="5" stroke-linecap="round" opacity="0.9" marker-end="url(#mapArrow)">
    <path d="M 480 350 L 420 210"/>
    <path d="M 480 350 L 660 450"/>
    <path d="M 480 350 L 820 140"/>
    <path d="M 480 350 L 860 440"/>
  </g>
  <g fill="none" stroke="#3F5A7C" stroke-width="3" stroke-dasharray="10 8" stroke-linecap="round">
    <path d="M 200 450 L 320 300 L 480 350"/>
    <path d="M 480 350 L 820 140"/>
    <path d="M 200 450 Q 420 500 660 450"/>
  </g>
  <g fill="none" stroke="#C9D2DD" stroke-width="2">
    <path d="M 200 450 L 860 440"/>
    <path d="M 320 300 L 660 450"/>
  </g>
  <circle cx="480" cy="350" r="44" fill="none" stroke="#E0A458" stroke-width="2" stroke-dasharray="6 6" opacity="0.7"/>
  <circle cx="480" cy="350" r="24" fill="#1B2A41" stroke="#E0A458" stroke-width="4"/>
  <circle cx="480" cy="350" r="8" fill="#E0A458"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" text-anchor="middle">
    <text x="480" y="412" font-size="18" font-weight="800" fill="#1B2A41">智造产业园</text>
    <g transform="translate(200 450)">
      <rect x="-26" y="-20" width="52" height="40" rx="9" fill="#FFFFFF" stroke="#1B2A41" stroke-width="3"/>
      <rect x="-16" y="-12" width="32" height="15" rx="3" fill="#4E8FB5"/>
      <circle cx="-10" cy="12" r="3.5" fill="#1B2A41"/><circle cx="10" cy="12" r="3.5" fill="#1B2A41"/>
    </g>
    <g transform="translate(420 210)">
      <rect x="-24" y="-20" width="48" height="40" rx="8" fill="#FFFFFF" stroke="#1B2A41" stroke-width="3"/>
      <path d="M -14 0 L 12 -8 L 5 0 L 12 8 Z" fill="#E0A458" stroke="#1B2A41" stroke-width="2" stroke-linejoin="round"/>
    </g>
    <g transform="translate(820 140)">
      <circle r="24" fill="#FFFFFF" stroke="#1B2A41" stroke-width="3"/>
      <path d="M -16 2 L 4 -8 L 14 -8 L 6 0 L 12 8 L 2 8 L -4 2 L -14 6 Z" fill="#4E8FB5" stroke="#1B2A41" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <g transform="translate(860 440)">
      <circle r="24" fill="#FFFFFF" stroke="#1B2A41" stroke-width="3"/>
      <path d="M -10 -12 L 10 -12 L 14 4 L -14 4 Z" fill="#1B2A41"/>
      <rect x="-12" y="-6" width="24" height="5" fill="#E0A458"/>
      <path d="M 0 -12 L 0 -18" stroke="#1B2A41" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g transform="translate(320 300)">
      <path d="M -22 2 L 0 -8 L 22 2 L 0 12 Z" fill="#2E4868" stroke="#1B2A41" stroke-width="2" stroke-linejoin="round"/>
      <path d="M -12 6 L -12 16 Q 0 22 12 16 L 12 6" fill="none" stroke="#1B2A41" stroke-width="3" stroke-linecap="round"/>
      <line x1="22" y1="2" x2="22" y2="14" stroke="#E0A458" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g transform="translate(660 450)">
      <rect x="-24" y="-18" width="48" height="36" rx="7" fill="#FFFFFF" stroke="#1B2A41" stroke-width="3"/>
      <path d="M -14 -18 L -14 -8 L 14 -8 L 14 -18" fill="none" stroke="#E0A458" stroke-width="3"/>
      <line x1="-14" y1="2" x2="14" y2="2" stroke="#1B2A41" stroke-width="3"/>
      <line x1="0" y1="-8" x2="0" y2="10" stroke="#1B2A41" stroke-width="2"/>
    </g>
  </g>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif">
    <text x="30" y="42" font-size="24" font-weight="800" fill="#1B2A41">区位交通示意图 · 一小时产业圈</text>
    <text x="30" y="68" font-size="14" fill="#6E7C8D">海陆空铁多式联运，人才、货物与资本高效直达</text>
  </g>
</svg>`;

/** 标准厂房剖面示意图：层高、承重、行车、光伏屋顶与装卸平台 */
const PLANT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480">
  <defs>
    <linearGradient id="plantBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FAF8F2"/>
      <stop offset="1" stop-color="#EDE8DC"/>
    </linearGradient>
    <linearGradient id="plantWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F7F5EF"/>
      <stop offset="1" stop-color="#E7E2D5"/>
    </linearGradient>
    <marker id="plantArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#B77A2E"/></marker>
  </defs>
  <rect x="2" y="2" width="796" height="476" rx="26" fill="url(#plantBg)" stroke="#D9D2C3" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif">
    <text x="28" y="44" font-size="25" font-weight="800" fill="#1B2A41">标准厂房剖面示意</text>
    <text x="28" y="70" font-size="14" fill="#6E7C8D">层高 6–12 m · 楼面承重 1–5 t/㎡ · 柱距 12 m · 屋顶光伏</text>
    <rect x="70" y="392" width="660" height="20" rx="6" fill="#C9B99A"/>
    <rect x="70" y="412" width="660" height="8" rx="4" fill="#A89A7C" opacity="0.6"/>
    <rect x="96" y="140" width="608" height="252" rx="4" fill="url(#plantWall)" stroke="#1B2A41" stroke-width="4"/>
    <g fill="none" stroke="#1B2A41" stroke-width="3">
      <line x1="96" y1="140" x2="704" y2="140"/>
      <line x1="248" y1="140" x2="248" y2="392"/><line x1="400" y1="140" x2="400" y2="392"/><line x1="552" y1="140" x2="552" y2="392"/>
    </g>
    <g fill="#4E8FB5" opacity="0.25">
      <rect x="112" y="160" width="112" height="52" rx="6"/><rect x="264" y="160" width="112" height="52" rx="6"/><rect x="416" y="160" width="112" height="52" rx="6"/>
    </g>
    <g stroke="#1B2A41" stroke-width="5" stroke-linecap="round">
      <line x1="110" y1="204" x2="690" y2="204"/>
    </g>
    <rect x="336" y="188" width="96" height="32" rx="6" fill="#E0A458" stroke="#B77A2E" stroke-width="2.5"/>
    <path d="M 384 220 L 384 252" stroke="#1B2A41" stroke-width="3"/>
    <path d="M 350 252 L 418 252" stroke="#1B2A41" stroke-width="5" stroke-linecap="round"/>
    <rect x="350" y="256" width="68" height="26" rx="4" fill="#2E4868"/>
    <text x="384" y="274" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">智造设备</text>
    <path d="M 120 392 L 120 140" stroke="#B77A2E" stroke-width="2.5" stroke-dasharray="6 4"/>
    <path d="M 120 230 L 120 140" stroke="none"/>
    <text x="34" y="280" font-size="16" font-weight="700" fill="#7A4A12">层高</text>
    <text x="34" y="302" font-size="16" font-weight="700" fill="#7A4A12">6–12 m</text>
    <g stroke="#B77A2E" stroke-width="2" fill="none"><path d="M 76 176 L 92 176"/><path d="M 76 376 L 92 376"/></g>
    <g stroke="#B77A2E" stroke-width="2" fill="none"><path d="M 86 176 L 86 376" marker-start="url(#plantArrow)" marker-end="url(#plantArrow)"/></g>
    <text x="116" y="334" font-size="13" fill="#3D4B5C">楼面活荷载 ≥ 2 t/㎡</text>
    <g fill="#E0A458" opacity="0.88">
      <path d="M 112 140 L 188 100 L 208 140 Z"/><path d="M 232 140 L 308 100 L 328 140 Z"/>
      <path d="M 352 140 L 428 100 L 448 140 Z"/><path d="M 472 140 L 548 100 L 568 140 Z"/><path d="M 592 140 L 668 100 L 688 140 Z"/>
    </g>
    <path d="M 112 140 L 188 100 L 208 140 Z" fill="none" stroke="#B77A2E" stroke-width="2"/>
    <path d="M 232 140 L 308 100 L 328 140 Z" fill="none" stroke="#B77A2E" stroke-width="2"/>
    <path d="M 352 140 L 428 100 L 448 140 Z" fill="none" stroke="#B77A2E" stroke-width="2"/>
    <path d="M 472 140 L 548 100 L 568 140 Z" fill="none" stroke="#B77A2E" stroke-width="2"/>
    <path d="M 592 140 L 668 100 L 688 140 Z" fill="none" stroke="#B77A2E" stroke-width="2"/>
    <text x="618" y="88" font-size="14" font-weight="700" fill="#7A4A12">屋顶光伏</text>
    <rect x="704" y="300" width="38" height="92" rx="4" fill="#2E4868" stroke="#1B2A41" stroke-width="3"/>
    <rect x="712" y="326" width="22" height="66" rx="3" fill="#8FC3DC" opacity="0.6"/>
    <text x="636" y="446" font-size="14" font-weight="700" fill="#1B2A41">装卸平台</text>
    <rect x="72" y="366" width="64" height="26" rx="4" fill="#2E4868"/>
    <text x="104" y="384" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">12 m 柱距</text>
    <circle cx="736" cy="140" r="8" fill="#E0A458"/>
    <line x1="736" y1="148" x2="736" y2="196" stroke="#B77A2E" stroke-width="3"/>
    <path d="M 720 196 Q 736 176 752 196" fill="none" stroke="#B77A2E" stroke-width="2.5"/>
    <text x="700" y="222" font-size="13" font-weight="700" fill="#7A4A12">5G 覆盖</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page(
    'inv-cover', '封面 · 智造产业园招商推介',
    { type: 'gradient', color: C.navyDeep, color2: '#203A5C', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 背景光晕与主视觉（先添加，位于文字下层）
  const halo = shape('ellipse', {
    id: 'inv-cover-halo', name: '金色光晕', x: 1030, y: 60, width: 780, height: 780,
    fill: { type: 'solid', color: C.amber, opacity: 0.13 },
  });
  const ring = shape('ellipse', {
    id: 'inv-cover-ring', name: '轨道细环', x: 960, y: 8, width: 920, height: 920,
    fill: { type: 'none', color: C.navy, opacity: 0 },
    stroke: { color: C.amber, width: 2, opacity: 0.24 },
  });
  const gear = icon({
    id: 'inv-cover-gear', name: '齿轮装饰', x: 900, y: 724, width: 104, height: 104,
    icon: 'settings', color: C.amber, strokeWidth: 1.6, opacity: 0.85,
  });
  const hero = img({
    id: 'inv-cover-hero', name: '智造新城主视觉', x: 1036, y: 132, width: 744, height: 476,
    assetId: 'inv-asset-skyline', fit: 'contain', radius: 28,
    alt: '夜幕下的智造新城：智能工厂、机械臂与数据光带主视觉插画',
  });
  const spark = icon({
    id: 'inv-cover-spark', name: '星芒装饰', x: 1004, y: 586, width: 78, height: 78,
    icon: 'sparkles', color: C.amberLight, strokeWidth: 1.8,
  });

  // 左侧标题区
  const kicker = t({
    id: 'inv-cover-kicker', x: 164, y: 190, width: 720, height: 44, text: '2026 · 智能制造产业园招商推介',
    style: { fontSize: 27, fontWeight: 600, color: C.amber, letterSpacing: 4, valign: 'middle' },
  });
  const rule = shape('rect', {
    id: 'inv-cover-rule', name: '标题引导线', x: 164, y: 250, width: 50, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const title1 = t({
    id: 'inv-cover-title-1', x: 156, y: 272, width: 960, height: 164, text: '智造产业园',
    style: { fontFamily: SERIF_FONT, fontSize: 138, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.1 },
  });
  const title2 = t({
    id: 'inv-cover-title-2', x: 156, y: 428, width: 960, height: 164, text: '招商推介',
    style: { fontFamily: SERIF_FONT, fontSize: 138, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.1 },
  });
  const subtitle = t({
    id: 'inv-cover-subtitle', x: 160, y: 602, width: 820, height: 86, text: '与城市共成长',
    style: { fontFamily: SERIF_FONT, fontSize: 62, fontWeight: 700, color: C.amber, letterSpacing: 4, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'inv-cover-desc', x: 166, y: 706, width: 830, height: 96,
    text: '从区位交通、载体空间到政策测算与落地服务，30 页读懂一座产业园的成长逻辑。共 30 页 · 约 60 分钟，一起开启这场招商推介之旅。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });
  const cta = btn({
    id: 'inv-cover-cta', name: '开始推介按钮', x: 164, y: 828, width: 312, height: 76,
    label: '开始推介', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#F0B96B', textColor: '#15223A', fontSize: 28, fontWeight: 700, radius: 38, borderColor: C.amber, paddingX: 30 },
  });
  interact(cta, 'click', [act.goto('inv-goals')]);
  makePressable(cta, '开始推介按压反馈');

  const soundBtn = btn({
    id: 'inv-cover-sound', name: '提示音试听按钮', x: 496, y: 838, width: 164, height: 56,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.navySoft, hoverBackground: '#3A5A82', textColor: C.onDark, fontSize: 21, fontWeight: 700, radius: 28, borderColor: C.steel, borderWidth: 2, paddingX: 18 },
  });
  interact(soundBtn, 'click', [act.audio('inv-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio(), act.audio('inv-asset-success', false)]);
  animate(soundBtn, 'pop', { trigger: 'click', duration: 360 });

  const fsBtn = btn({
    id: 'inv-cover-fs', name: '全屏切换按钮', x: 676, y: 838, width: 164, height: 56,
    label: '全屏', icon: 'fit', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.navySoft, hoverBackground: '#3A5A82', textColor: C.onDark, fontSize: 21, fontWeight: 700, radius: 28, borderColor: C.steel, borderWidth: 2, paddingX: 18 },
  });
  interact(fsBtn, 'click', [act.fullscreen(false)]);

  // 右侧三枚数据胶囊
  const statSpecs = [
    { id: 'inv-cover-stat-1', x: 1036, text: '12.8 km² 规划面积' },
    { id: 'inv-cover-stat-2', x: 1284, text: '3+2 产业体系' },
    { id: 'inv-cover-stat-3', x: 1510, text: '180 天 签约到投产' },
  ];
  const stats = statSpecs.map((spec, i) => t({
    id: spec.id, name: `封面数据胶囊 ${i + 1}`, x: spec.x, y: 662, width: i === 2 ? 270 : 232, height: 58, text: spec.text,
    background: { type: 'solid', color: '#22385A' }, radius: 29, padding: 6,
    style: { fontSize: 19, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle' },
  }));
  const tagline = t({
    id: 'inv-cover-tagline', x: 1040, y: 746, width: 740, height: 44, text: '一核三区 · 两轴五园 · 智造新城',
    style: { fontSize: 22, fontWeight: 500, color: C.onDarkSoft, letterSpacing: 2, valign: 'middle' },
  });

  const num = pageNum('inv-cover-num', 1, C.onDarkMuted);
  const footer = pageFooter('inv-cover-footer', 1, '封面 · 招商推介', C.onDarkMuted);

  add(p, halo, ring, gear, hero, spark, kicker, num, rule, title1, title2, subtitle, desc, cta, soundBtn, fsBtn, ...stats, tagline, footer);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(gear, 'spinLoop', { startMode: 'delay', delay: 0, duration: 64000, easing: 'linear' });
  animate(spark, 'float', { startMode: 'delay', delay: 300, duration: 4200 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 60, duration: 520 });
  animate(title1, 'riseIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title2, 'riseIn', { startMode: 'delay', delay: 200, duration: 620 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 440 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 240, duration: 680 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(fsBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  stats.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 700 + i * 60 }));
  animate(tagline, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '各位来宾，欢迎来到“智造产业园招商推介：与城市共成长”。接下来的 30 页、约 60 分钟，我们会像一次完整的园区考察一样，从城市与园区讲起，经过区位交通、产业体系、载体空间、政策红利、落地服务，最后进入四道实战闯关。先看右侧主视觉：12.8 km² 的规划面积、三主两新产业体系、180 天从签约到投产的园区速度，就是今天要讲清楚的三个数字。可以点「提示音」试听互动反馈，点「全屏」进入演示模式，再点「开始推介」出发。',
    goal: '建立对智造产业园的整体第一印象，明确本次推介的 30 页结构、6 个章节与约 60 分钟课时。',
    points: [
      '项目全称：智造产业园招商推介：与城市共成长，共 30 页、约 60 分钟。',
      '三个核心数字：12.8 km² 规划面积、3+2 产业体系、180 天签约到投产。',
      '主线：城市与园区 → 载体空间 → 政策红利 → 落地服务 → 实战闯关 → 复盘展望。',
      '页面右上角为页码角标，底部为栏目页脚，可按 F 切换全屏、按 R 重置互动。',
    ],
    question: '如果你是一家制造企业的负责人，选址时最先看哪三件事？',
    answer: '通常会看三件事：区位与物流成本、载体是否匹配工艺（面积、层高、承重、电力），以及政策与落地服务能否让项目更快投产。这正好对应本次推介的第 2 至第 5 章。',
    operation: '点击「开始推介」进入第 2 页学习目标；点击「提示音」播放提示音，双击可切换音色；点击「全屏」或按 F 切换全屏；页面底部金色横幅是开场钩子提问。',
    transition: '带着“企业为什么选择这里”的问题，我们先用 2 分钟把学习目标和路线图看清。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 章节 01 · 导读：学习目标与议程

function buildGoalsPage(): Page {
  const p = page(
    'inv-goals', '01 导读 · 学习目标与议程',
    { type: 'gradient', color: '#0F1A2B', color2: '#1F3350', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'inv-goals-halo', name: '光晕装饰', x: 1120, y: 40, width: 700, height: 700,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const gear = icon({
    id: 'inv-goals-gear', name: '齿轮装饰', x: 1600, y: 150, width: 132, height: 132,
    icon: 'settings', color: C.amber, strokeWidth: 1.5, opacity: 0.8,
  });
  const spark = icon({
    id: 'inv-goals-spark', name: '星芒装饰', x: 1090, y: 640, width: 84, height: 84,
    icon: 'sparkles', color: C.amberLight, strokeWidth: 1.8,
  });

  const h = pageHeader({
    prefix: 'inv-goals', index: 2, kicker: 'CHAPTER 01 · 导读与目标', title: '导读：学习目标与议程',
    sub: '先看清 4 个学习目标与 6 站议程，再带着问题出发；全课 30 页，约 60 分钟。',
    titleSize: 58, onDark: true,
  });

  const goalSpecs = [
    { key: '1', iconName: 'globe', title: '读懂园区', desc: '说清区位优势、三主两新产业体系与载体空间', tint: '#31527C', accent: C.blueLight },
    { key: '2', iconName: 'chartLine', title: '会算政策', desc: '用滑块算清租金补贴、设备补助与投资回报', tint: '#4A3B26', accent: C.amber },
    { key: '3', iconName: 'list', title: '熟悉流程', desc: '掌握从项目研判到竣工投产的全周期服务', tint: '#234A45', accent: C.teal },
    { key: '4', iconName: 'target', title: '敢于决策', desc: '在招商谈判情景中做出有理有据的判断', tint: '#4A2F2A', accent: '#E28A6F' },
  ];
  const goalCards = goalSpecs.map((spec, i) => {
    const x = 120 + (i % 2) * 440;
    const y = 292 + Math.floor(i / 2) * 178;
    const cv = card(
      `inv-goals-card-${spec.key}`, `学习目标卡 ${spec.key}`, x, y, 420, 160,
      [
        icon({ id: `inv-goals-card-icon-${spec.key}`, name: `学习目标图标 ${spec.key}`, x: 22, y: 20, width: 50, height: 50, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 15 }),
        t({ id: `inv-goals-card-title-${spec.key}`, name: `学习目标标题 ${spec.key}`, x: 86, y: 18, width: 300, height: 42, text: spec.title, style: { fontSize: 26, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `inv-goals-card-desc-${spec.key}`, name: `学习目标说明 ${spec.key}`, x: 24, y: 76, width: 372, height: 56, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
        t({ id: `inv-goals-card-check-${spec.key}`, name: `学习目标打卡标记 ${spec.key}`, x: 24, y: 124, width: 200, height: 26, text: '✓ 已了解这个目标', visible: false, style: { fontSize: 16, fontWeight: 700, color: '#8FE0B8', valign: 'middle' } }),
      ],
      { fill: '#22385A', stroke: '#3F5E88', radius: 24, shadow: darkShadow },
    );
    interact(cv, 'click', [
      act.audio('inv-asset-click', false),
      act.branch(when(`inv_goal_${spec.key}`, 'eq', '0'), [
        act.setVar(`inv_goal_${spec.key}`, '1'),
        act.addVar('inv_goal_read', '1'),
        act.show(`inv-goals-card-check-${spec.key}`, 'pop'),
      ], []),
    ]);
    animate(cv, 'pop', { trigger: 'click', duration: 360 });
    return cv;
  });

  const goalStatus = t({
    id: 'inv-goals-status', x: 120, y: 648, width: 860, height: 36, text: '已了解 {{inv_goal_read}} / 4 个学习目标 · 点击目标卡完成打卡',
    style: { fontSize: 21, fontWeight: 600, color: C.amberLight, valign: 'middle' },
  });

  const noteCard = card(
    'inv-goals-note', '课程主线卡', 120, 700, 860, 128,
    [
      shape('rect', { id: 'inv-goals-note-bar', name: '主线卡色条', x: 0, y: 24, width: 8, height: 80, radius: 4, fill: { type: 'solid', color: C.amber } }),
      icon({ id: 'inv-goals-note-icon', name: '主线卡图标', x: 28, y: 24, width: 44, height: 44, icon: 'lightbulb', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#31527C' }, radius: 13 }),
      t({ id: 'inv-goals-note-title', name: '主线卡标题', x: 86, y: 20, width: 500, height: 34, text: '本课主线 · 一条成长链路', style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-goals-note-body', name: '主线卡正文', x: 86, y: 58, width: 742, height: 60, text: '城市与园区 → 载体空间 → 政策红利 → 落地服务 → 实战闯关：看懂“企业为什么来、来了怎么落、落地后怎么长”。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
    ],
    { fill: '#1D3150', stroke: '#36547C', radius: 22, shadow: darkShadow },
  );

  // 右侧：六站议程步骤条
  const agendaSteps = [
    { id: 'inv-goals-step-1', title: '导读 · 学习目标与议程', desc: '明确 4 个目标，认识 6 站议程', icon: 'flag' },
    { id: 'inv-goals-step-2', title: '城市与园区', desc: '区位交通、三主两新与产业链图谱', icon: 'globe' },
    { id: 'inv-goals-step-3', title: '载体空间', desc: '参数匹配、载体对比与 15 分钟生活圈', icon: 'layers' },
    { id: 'inv-goals-step-4', title: '政策红利', desc: '政策测算、工具包、术语翻牌与快问快答', icon: 'briefcase' },
    { id: 'inv-goals-step-5', title: '落地服务', desc: '流程连点、入驻排序、案例与情景决策', icon: 'users' },
    { id: 'inv-goals-step-6', title: '实战与复盘', desc: '打地鼠算账、回报测算、投票与未来蓝图', icon: 'trophy' },
  ];
  const agendaStepper = stepper({
    id: 'inv-goals-agenda', name: '六站议程步骤条', x: 28, y: 74, width: 764, height: 372,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'inv_agenda_step',
    steps: agendaSteps,
    style: {
      accent: C.navy, doneColor: C.amberDeep, lineColor: '#CBD5E1', titleColor: C.navy, descColor: C.body,
      cardBg: '#F7F5EF', borderColor: '#E2DED4', titleSize: 18, descSize: 12.5, radius: 13,
    },
  });
  const agendaCard = card(
    'inv-goals-agenda-card', '课程议程卡', 980, 292, 820, 500,
    [
      icon({ id: 'inv-goals-agenda-icon', name: '议程卡图标', x: 26, y: 18, width: 46, height: 46, icon: 'calendar', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#F3E3C6' }, radius: 14 }),
      t({ id: 'inv-goals-agenda-title', name: '议程卡标题', x: 86, y: 16, width: 420, height: 44, text: '课程议程 · 6 站路线', style: { fontSize: 27, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-goals-agenda-tip', name: '议程卡提示', x: 520, y: 24, width: 270, height: 30, text: '点击任意一站查看安排', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      agendaStepper,
      t({ id: 'inv-goals-agenda-status', name: '议程当前站动态提示', x: 34, y: 458, width: 752, height: 30, text: '当前查看：第 {{inv_agenda_step + 1}} / 6 站 · 点击步骤条可切换高亮', style: { fontSize: 17, fontWeight: 600, color: C.amberDeep, valign: 'middle' } }),
    ],
    { fill: C.cream, stroke: C.rule, radius: 28 },
  );

  const hsPlan = hotspot({
    id: 'inv-goals-hs-plan', name: '热点 · 30 页怎么安排', x: 1004, y: 826, width: 44, height: 44,
    label: '30 页怎么安排？', labelColor: C.onDark, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340,
    tip: '全课 30 页约 60 分钟：导读 3 页、城市与园区 4 页、载体空间 4 页、政策红利 5 页、落地服务 5 页、实战闯关 5 页、复盘与展望 4 页。',
  });
  const hsScore = hotspot({
    id: 'inv-goals-hs-score', name: '热点 · 怎样拿高分', x: 1330, y: 826, width: 44, height: 44,
    label: '怎样拿高分？', labelColor: C.onDark, labelPosition: 'right', color: C.blueLight, pulse: true, tipWidth: 340,
    tip: '全课有 6 道计分题：答得越快越准、少用提示，越容易解锁“零提示达人”“招商通关”等徽章；页面里的投票与闯关也会计入学习记录。',
  });

  const cta = btn({
    id: 'inv-goals-cta', name: '开始第一站按钮', x: 120, y: 858, width: 420, height: 66,
    label: '开始第一站：城市与园区', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#F0B96B', textColor: '#14213A', fontSize: 25, fontWeight: 700, radius: 33, borderColor: C.amber, paddingX: 28 },
  });
  interact(cta, 'click', [act.goto('inv-city')]);
  makePressable(cta, '开始第一站按压反馈');

  const hint = t({
    id: 'inv-goals-hint', x: 566, y: 876, width: 700, height: 34, text: '点击目标卡打卡，点击议程步骤切换查看；按 F 可切换全屏。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = pageFooter('inv-goals-footer', 2, '第一站 · 导读与学习目标（章节过场）', C.onDarkMuted);

  add(p, halo, gear, spark, h.kicker, h.num, h.title, h.sub, ...goalCards, goalStatus, noteCard, agendaCard, hsPlan, hsScore, cta, hint, footer);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(gear, 'spinLoop', { startMode: 'delay', delay: 0, duration: 68000, easing: 'linear' });
  animate(spark, 'float', { startMode: 'delay', delay: 300, duration: 4600 });
  animateHeader(h);
  goalCards.forEach((cv, i) => animate(cv, 'riseIn', { startMode: 'delay', delay: 220 + i * 70, duration: 560 }));
  animate(goalStatus, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(agendaCard, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(hsPlan, 'pop', { startMode: 'delay', delay: 700 });
  animate(hsScore, 'pop', { startMode: 'delay', delay: 760 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('inv_goal_read', '0'), act.setVar('inv_goal_1', '0'), act.setVar('inv_goal_2', '0'), act.setVar('inv_goal_3', '0'), act.setVar('inv_goal_4', '0'), act.setVar('inv_agenda_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '进入第一站“导读”。先请学生看左侧四张学习目标卡：读懂园区、会算政策、熟悉流程、敢于决策，每点一张卡就完成一次打卡，下方会显示“已了解 x / 4”。打卡后读一遍本课主线：城市与园区 → 载体空间 → 政策红利 → 落地服务 → 实战闯关，记住企业“为什么来、来了怎么落、落地后怎么长”。右侧是六站议程，点击任意一步可以看到每一站要做什么；两个热点分别提示了 30 页的时间分配和拿高分的方法。最后点「开始第一站：城市与园区」出发。',
    goal: '明确 4 个学习目标与 6 站议程，知道全课 30 页约 60 分钟的结构，建立“企业成长—园区成长—城市成长”的主线。',
    points: [
      '四个目标：读懂园区、会算政策、熟悉流程、敢于决策。',
      '六站议程：导读 → 城市与园区 → 载体空间 → 政策红利 → 落地服务 → 实战与复盘。',
      '全课 30 页约 60 分钟：导读 3 页、城市与园区 4 页、载体空间 4 页、政策红利 5 页、落地服务 5 页、实战闯关 5 页、复盘与展望 4 页。',
      '6 道计分题分布在产业链配对、入驻排序、案例思考、数字招商和随堂测验（2 题）中。',
    ],
    question: '在这四个学习目标里，你最想先拿下哪一个？为什么？',
    answer: '多数同学会选“会算政策”或“敢于决策”：招商推介最终要落到账本和判断上。提醒学生，算清政策的前提是先读懂园区与载体，所以顺序不能颠倒。',
    operation: '点击左侧四张目标卡打卡，点击右侧步骤条切换 6 站议程，点击两个热点查看时间安排与得分说明；点击「开始第一站：城市与园区」或按 F 切换全屏。',
    transition: '目标清楚了，我们先来看这座城市的名片：它凭什么被称为“智造新城”。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 城市名片

function buildCityPage(): Page {
  const p = page('inv-city', '城市名片 · 与城市共成长', BG_PAPER, { type: 'slideUp', duration: 480, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-city', index: 3, kicker: '城市名片 · CITY PROFILE', title: '城市名片：与城市共成长',
    sub: '2025 年园区规上工业总产值突破 320 亿元，五年增长约 1.7 倍；一张图看懂城市与园区的成长曲线。',
  });

  const kpiSpecs = [
    { id: 'kpi-1', iconName: 'chartBar', accent: C.amberDeep, tint: '#F6E6C9', value: '320 亿元', label: '2025 年规上工业总产值', note: '较 2021 年增长 167%' },
    { id: 'kpi-2', iconName: 'briefcase', accent: C.navy, tint: '#E2E9F1', value: '1,280 家', label: '园区注册企业总数', note: '其中规上企业 216 家' },
    { id: 'kpi-3', iconName: 'target', accent: C.teal, tint: '#DDF0EC', value: '32 万元/亩', label: '亩均税收', note: '连续三年居全市前列' },
    { id: 'kpi-4', iconName: 'grid', accent: C.blue, tint: '#E1EEF5', value: '12.8 km²', label: '园区规划面积', note: '已建成 8.6 km²，预留弹性空间' },
  ];
  const kpiCards = kpiSpecs.map((spec, i) => {
    const x = 120 + (i % 2) * 348;
    const y = 282 + Math.floor(i / 2) * 166;
    return card(
      `inv-city-${spec.id}`, `KPI 卡 · ${spec.label}`, x, y, 332, 150,
      [
        shape('rect', { id: `inv-city-${spec.id}-bar`, name: '色条', x: 0, y: 22, width: 7, height: 106, radius: 4, fill: { type: 'solid', color: spec.accent } }),
        icon({ id: `inv-city-${spec.id}-icon`, name: '指标图标', x: 22, y: 18, width: 44, height: 44, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 13 }),
        t({ id: `inv-city-${spec.id}-value`, name: '指标数值', x: 78, y: 14, width: 236, height: 54, text: spec.value, style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
        t({ id: `inv-city-${spec.id}-label`, name: '指标名称', x: 22, y: 76, width: 292, height: 28, text: spec.label, style: { fontSize: 18, fontWeight: 600, color: C.ink, valign: 'middle' } }),
        t({ id: `inv-city-${spec.id}-note`, name: '指标说明', x: 22, y: 108, width: 292, height: 26, text: spec.note, style: { fontSize: 15.5, fontWeight: 400, color: C.muted, valign: 'middle' } }),
      ],
      { radius: 22, shadow: softShadow },
    );
  });

  const growthChart = chart({
    id: 'inv-city-chart', name: '园区规上工业总产值图', x: 846, y: 282, width: 954, height: 440,
    chartType: 'area', title: '园区规上工业总产值（亿元）',
    categories: ['2021', '2022', '2023', '2024', '2025'],
    series: [{ name: '规上工业总产值', values: [120, 168, 215, 268, 320], color: C.amberDeep }],
    options: {
      palette: [C.navy, C.amber, C.blue, C.teal], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 360, smooth: true, valuePrefix: '', valueSuffix: '', fontSize: 16, titleSize: 23, titleColor: C.navy,
      textColor: C.muted, axisColor: '#C5CED9', gridColor: '#E6E9EE', barRadius: 8, donutInner: 0.58,
      background: C.cream, radius: 24, padding: 28, legendPosition: 'top', pointRadius: 6,
    },
    shadow: cardShadow,
  });

  const strip = card(
    'inv-city-strip', '成长关键词卡', 120, 744, 1680, 144,
    [
      ...[0, 1, 2].map((i) => shape('rect', { id: `inv-city-strip-div-${i}`, name: `分隔线 ${i}`, x: 572 + i * 548, y: 30, width: 2, height: 84, fill: { type: 'solid', color: C.rule } })),
      icon({ id: 'inv-city-kw-1-icon', name: '腾笼换鸟图标', x: 28, y: 30, width: 46, height: 46, icon: 'refresh', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 14 }),
      t({ id: 'inv-city-kw-1-title', name: '腾笼换鸟标题', x: 86, y: 20, width: 340, height: 38, text: '腾笼换鸟', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-city-kw-1-body', name: '腾笼换鸟说明', x: 86, y: 62, width: 420, height: 60, text: '2018 年起整治低效用地，腾出 1.2 km² 产业空间。', style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      icon({ id: 'inv-city-kw-2-icon', name: '智改数转图标', x: 592, y: 30, width: 46, height: 46, icon: 'cpu', color: C.blue, strokeWidth: 2.1, background: { type: 'solid', color: '#E1EEF5' }, radius: 14 }),
      t({ id: 'inv-city-kw-2-title', name: '智改数转标题', x: 650, y: 20, width: 340, height: 38, text: '智改数转', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-city-kw-2-body', name: '智改数转说明', x: 650, y: 62, width: 420, height: 60, text: '2022 年起推动 120 家企业智能化改造，效率平均提升 26%。', style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      icon({ id: 'inv-city-kw-3-icon', name: '集群成势图标', x: 1130, y: 30, width: 46, height: 46, icon: 'layers', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DDF0EC' }, radius: 14 }),
      t({ id: 'inv-city-kw-3-title', name: '集群成势标题', x: 1188, y: 20, width: 340, height: 38, text: '集群成势', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-city-kw-3-body', name: '集群成势说明', x: 1188, y: 62, width: 420, height: 60, text: '2026 年形成“三主两新”产业体系，链主企业达 18 家。', style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      hotspot({ id: 'inv-city-hs-1', name: '热点 · 腾笼换鸟', x: 478, y: 22, width: 44, height: 44, label: '亩均效益', labelColor: C.navy, labelPosition: 'top', color: C.amber, pulse: true, tipWidth: 320, tip: '腾笼换鸟：通过亩均效益评价，把低效用地重新配置给高产出项目；园区亩均税收由 2018 年的 16 万元提升到 2025 年的 32 万元。' }),
      hotspot({ id: 'inv-city-hs-2', name: '热点 · 智改数转', x: 1040, y: 22, width: 44, height: 44, label: '改造数据', labelColor: C.navy, labelPosition: 'top', color: C.blue, pulse: true, tipWidth: 320, tip: '智改数转：120 家企业完成智能化改造，关键工序数控化率达到 82%，平均生产效率提升 26%，单位产值能耗下降 14%。' }),
      hotspot({ id: 'inv-city-hs-3', name: '热点 · 集群成势', x: 1588, y: 22, width: 44, height: 44, label: '链主名单', labelColor: C.navy, labelPosition: 'top', color: C.teal, pulse: true, tipWidth: 320, tip: '18 家链主企业覆盖智能装备、电子信息、新能源新材料三大主导产业，带动本地配套企业 260 余家，本地配套率 46%。' }),
    ],
    { radius: 26 },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-city', nextLabel: '下一站：城市与园区', nextPageId: 'inv-chcity', ctaWidth: 360 });
  const hint = t({
    id: 'inv-city-hint', x: 680, y: 922, width: 820, height: 34, text: '点击底部三个热点看补充数据；右侧图表展示了园区五年产值的变化趋势。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-city-footer', 3, '城市名片 · 与城市共成长');

  add(p, h.kicker, h.num, h.title, h.sub, ...kpiCards, growthChart, strip, prev, cta, hint, footer);

  animateHeader(h);
  kpiCards.forEach((cv, i) => animate(cv, 'riseIn', { startMode: 'delay', delay: 200 + i * 80, duration: 560 }));
  animate(growthChart, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  animate(growthChart, 'chartReveal', { startMode: 'delay', delay: 420, duration: 1100 });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 480, duration: 580 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '先看城市名片。左上四张 KPI 卡：2025 年园区规上工业总产值 320 亿元，较 2021 年增长 167%；注册企业 1,280 家、规上企业 216 家；亩均税收 32 万元；规划面积 12.8 km²。右侧是 2021—2025 年产值曲线：120、168、215、268、320 亿元，五年接近翻两番。底部三个关键词：腾笼换鸟、智改数转、集群成势，分别对应园区的空间更新、效率提升与产业集聚。请同学点一点三个热点，读出亩均税收、数控化率和本地配套率等补充数据。',
    goal: '用一组关键数据建立园区的成长认知：产值规模、企业数量、亩均效益与空间承载，理解“与城市共成长”的数据支撑。',
    points: [
      '2025 年规上工业总产值 320 亿元，2021 年为 120 亿元，五年增长约 1.7 倍。',
      '园区有注册企业 1,280 家，其中规上企业 216 家；亩均税收 32 万元/亩。',
      '空间更新：腾笼换鸟腾出 1.2 km²；效率提升：120 家企业智改数转，效率平均提升 26%。',
      '产业集聚：形成三主两新产业体系，链主企业 18 家，本地配套率 46%。',
    ],
    question: '为什么招商不能只比“谁给的土地便宜”，还要看亩均税收和亩均投资强度？',
    answer: '土地是不可再生的稀缺资源。只看总投资额容易“摊大饼”，而亩均税收、亩均投资强度衡量的是单位土地上的产出和贡献；用亩均论英雄，才能把好地留给真正高产出、高成长的项目。',
    operation: '点击底部“成长关键词卡”上的三个热点查看补充数据；点击「下一站：城市与园区」进入第 4 页章节过场，或点击「上一页」返回第 2 页；按 F 切换全屏。',
    transition: '产值亮眼只是结果，企业为什么愿意来？先进入第 4 页「城市与园区」章节过场，再打开区位交通地图，用寻宝的方式找到答案。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 章节 02 · 城市与园区

function buildChapterCityPage(): Page {
  return buildChapterPage({
    prefix: 'chcity', index: 4, chapterNo: '02', kicker: 'CHAPTER 02 · 城市与园区',
    title: '城市与园区', subtitle: '从制造重镇迈向智造新城',
    desc: '一座城市的产业底盘，决定了园区的成长上限。从区位交通到“三主两新”产业体系，看清楚企业为什么选择这里。',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 点亮区位交通 6 个节点，读懂“一小时产业圈”；\n② 梳理“三主两新”产业体系与代表企业；\n③ 完成产业链图谱配对，找出补链强链方向。',
    decoIcon: 'grid', accIcon: 'globe',
    highlights: [
      { label: '区位交通', color: C.amber, tip: '15 分钟到高铁站、40 分钟到国际机场、60 分钟到亿吨港口，海陆空铁多式联运。' },
      { label: '产业体系', color: C.blueLight, tip: '智能装备、电子信息、新能源新材料三大主导产业，叠加生物智造与低空经济两条新赛道。' },
      { label: '产业链图谱', color: C.amberLight, tip: '围绕链主企业补链强链：本地配套率每提升 10%，物流与协同成本可再降约 5%。' },
    ],
    ctaLabel: '开始探索：一小时产业圈', ctaTarget: 'inv-location', skipLabel: '直接看产业体系', skipTarget: 'inv-industry',
    hint: '点击三个关键词热点先看要点，再选择一条路线出发。', footerLabel: '第二站 · 城市与园区（章节过场）',
  });
}

// ---------------------------------------------------------------- 05 区位交通 · 热点寻宝

function buildLocationPage(): Page {
  const p = page('inv-location', '区位交通 · 一小时产业圈', BG_PAPER, { type: 'zoom', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-loc', index: 5, kicker: '玩法闯关 · LOCATION HUNT', title: '区位交通：点亮“一小时产业圈”',
    sub: '点击地图上的 6 个光圈热点，每发现一个节点，右侧清单就会点亮一次；集齐 6 个即通关。',
    titleSize: 52,
  });

  const mapImg = img({
    id: 'inv-loc-map', name: '区位交通示意图', x: 120, y: 282, width: 1100, height: 616,
    assetId: 'inv-asset-map', fit: 'contain', radius: 26,
    alt: '区位交通示意图：以智造产业园为中心，连接高铁站、高速口、机场、港口、大学城与综合保税区',
  });

  const spots = [
    { key: 'rail', iconName: 'monitor', label: '高铁站', time: '15 分钟', detail: '2 台 6 线，直达长三角与京津冀', tip: '高铁站：驾车 15 分钟，2 台 6 线，日均开行 120 列；1 小时可达省会，3 小时覆盖长三角主要城市。', x: 316, y: 753, row: '✓ 高铁站 · 15 分钟 · 2 台 6 线' },
    { key: 'road', iconName: 'arrowUpRight', label: '高速口', time: '5 分钟', detail: '2 条高速、3 个互通立体互联', tip: '高速口：驾车 5 分钟上高速，2 条高速与 3 个互通环绕园区，货车 2 小时覆盖周边 5 个地级市。', x: 558, y: 489, row: '✓ 高速口 · 5 分钟 · 双高速互通' },
    { key: 'air', iconName: 'send', label: '机场', time: '40 分钟', detail: '国际机场，货运航线 28 条', tip: '国际机场：驾车 40 分钟，货运航线 28 条，跨境电商与高价值设备可实现“次日达”。', x: 998, y: 412, row: '✓ 机场 · 40 分钟 · 货运航线 28 条' },
    { key: 'port', iconName: 'globe', label: '港口', time: '60 分钟', detail: '亿吨大港，集装箱航线 76 条', tip: '亿吨港口：驾车 60 分钟，集装箱航线 76 条，海铁联运班列每日 4 班，适合装备与新能源产品出海。', x: 1042, y: 742, row: '✓ 港口 · 60 分钟 · 航线 76 条' },
    { key: 'uni', iconName: 'graduationCap', label: '大学城', time: '20 分钟', detail: '6 所高校，每年 2 万名毕业生', tip: '大学城：驾车 20 分钟，6 所高校、3 个国家级科研平台，每年输送 2 万名工程类毕业生，可就近开展订单班与联合实验室。', x: 448, y: 588, row: '✓ 大学城 · 20 分钟 · 6 所高校' },
    { key: 'bond', iconName: 'shield', label: '综保区', time: '30 分钟', detail: '保税物流与跨境电商一站式', tip: '综合保税区：驾车 30 分钟，具备保税物流、保税加工与跨境电商功能，进口设备可享“入区退税、分批核销”。', x: 822, y: 753, row: '✓ 综保区 · 30 分钟 · 保税一站式' },
  ];

  const spotNodes: SceneNode[] = [];
  const foundRows: TextNode[] = [];
  const pendingRows: TextNode[] = [];
  spots.forEach((spot, i) => {
    const hs = hotspot({
      id: `inv-loc-hs-${spot.key}`, name: `热点 · ${spot.label}`, x: spot.x, y: spot.y, width: 48, height: 48,
      label: spot.label, labelColor: C.navy, labelPosition: 'right', color: i % 2 === 0 ? C.amber : C.blue, pulse: true, tipWidth: 330, tip: spot.tip,
    });
    interact(hs, 'click', [
      act.branch(when(`inv_map_${i + 1}`, 'eq', '0'), [
        act.setVar(`inv_map_${i + 1}`, '1'),
        act.addVar('inv_map_found', '1'),
        act.hide(`inv-loc-pending-${i + 1}`, 'fade'),
        act.show(`inv-loc-found-${i + 1}`, 'pop'),
        act.audio('inv-asset-click', false),
        act.branch(when('inv_map_found', 'gte', '6'), [
          act.show('inv-loc-win', 'pop'),
          act.show('inv-loc-confetti', 'none'),
          act.audio('inv-asset-success', false),
        ], []),
      ], []),
    ]);
    spotNodes.push(hs);
  });

  // 右侧清单卡
  const listChildren: SceneNode[] = [
    icon({ id: 'inv-loc-list-icon', name: '清单卡图标', x: 24, y: 18, width: 44, height: 44, icon: 'list', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
    t({ id: 'inv-loc-list-title', name: '清单卡标题', x: 80, y: 18, width: 300, height: 42, text: '区位节点清单', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'inv-loc-list-note', name: '清单卡提示', x: 290, y: 24, width: 226, height: 30, text: '点击地图光圈发现节点', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
  ];
  spots.forEach((spot, i) => {
    const y = 78 + i * 60;
    const pending = t({
      id: `inv-loc-pending-${i + 1}`, name: `待发现节点 ${i + 1}`, x: 24, y, width: 492, height: 52, text: `○ 待探索节点 ${i + 1}`,
      background: { type: 'solid', color: '#F1F3F6' }, radius: 14, padding: 4,
      style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
    });
    const found = t({
      id: `inv-loc-found-${i + 1}`, name: `已发现节点 ${i + 1}`, x: 24, y, width: 492, height: 52, text: spot.row, visible: false,
      background: { type: 'solid', color: i % 2 === 0 ? '#FBF0DC' : '#E6F0F6' }, radius: 14, padding: 4,
      style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle' },
    });
    pendingRows.push(pending);
    foundRows.push(found);
    listChildren.push(pending, found);
  });
  const listCard = card('inv-loc-list', '区位节点清单卡', 1260, 342, 540, 452, listChildren, { radius: 24 });

  const status = t({
    id: 'inv-loc-status', x: 1260, y: 284, width: 540, height: 46, text: '已点亮 {{inv_map_found}} / 6 个区位节点',
    style: { fontSize: 27, fontWeight: 800, color: C.navy, valign: 'middle' },
  });
  const statusState = t({
    id: 'inv-loc-state', x: 1260, y: 330, width: 540, height: 28,
    text: `{{inv_map_found == "6" ? "一小时产业圈全部点亮，通关成功！" : "继续点击地图上的光圈热点"}}`,
    style: { fontSize: 17, fontWeight: 600, color: C.amberDeep, valign: 'middle' },
  });

  const resetBtn = amberBtn({ id: 'inv-loc-reset', name: '重新探索按钮', label: '重新探索', x: 1260, y: 808, width: 176, height: 50, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const hintBtn = ghostBtn({ id: 'inv-loc-hint-btn', name: '看提示按钮', label: '看提示', x: 1450, y: 808, width: 152, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipCard = card(
    'inv-loc-tip', '区位提示卡', 760, 300, 420, 186,
    [
      icon({ id: 'inv-loc-tip-icon', name: '提示卡图标', x: 18, y: 18, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 12 }),
      t({ id: 'inv-loc-tip-title', name: '提示卡标题', x: 68, y: 18, width: 320, height: 36, text: '找一找：6 个光圈在哪？', style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-loc-tip-body', name: '提示卡正文', x: 18, y: 64, width: 384, height: 110, text: '左下是高铁站，左上是高速口，右上是机场，右下是港口，中间偏左是大学城，中间偏右下是综保区——都在园区“一小时”范围内。', style: { fontSize: 17, color: C.body, lineHeight: 1.55, wrap: true } }),
    ],
    { visible: false, radius: 22 },
  );

  const winBanner = banner({
    id: 'inv-loc-win', name: '区位通关横幅', x: 270, y: 520, width: 800, height: 136,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '一小时产业圈全部点亮！',
    body: '15 分钟到高铁、40 分钟到机场、60 分钟到港口；海陆空铁多式联运，让人流、物流与资金流快人一步。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-loc-confetti', name: '区位通关彩带', x: 120, y: 282, width: 1100, height: 616,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.amberLight, C.onDark, '#8FC3DC'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = sideNav({ prefix: 'inv-loc', nextLabel: '继续：三主两新产业体系', nextPageId: 'inv-industry', ctaWidth: 420 });
  const hint = t({
    id: 'inv-loc-hint', x: 720, y: 922, width: 760, height: 34, text: '点击地图光圈热点即可发现节点；点「重新探索」或按 R 可重置全部节点。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-loc-footer', 5, '区位交通 · 一小时产业圈');

  add(p, h.kicker, h.num, h.title, h.sub, mapImg, ...spotNodes, status, statusState, listCard, resetBtn, hintBtn, tipCard, winBanner, confetti, prev, cta, hint, footer);

  const resetHunt = (effectKind: 'fade' | 'none'): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_map_found', '0'),
    ...[1, 2, 3, 4, 5, 6].map((n) => act.setVar(`inv_map_${n}`, '0')),
    act.hide('inv-loc-win', effectKind),
    act.hide('inv-loc-confetti', 'none'),
    act.hide('inv-loc-tip', effectKind),
    ...pendingRows.map((row) => act.show(row.id, effectKind)),
    ...foundRows.map((row) => act.hide(row.id, effectKind)),
  ];
  interact(resetBtn, 'click', resetHunt('fade'));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  interact(hintBtn, 'click', [act.audio('inv-asset-click', false), act.toggle('inv-loc-tip', 'rise')]);
  animate(hintBtn, 'pop', { trigger: 'click', duration: 360 });

  interact(p, 'pageEnter', resetHunt('none').slice(1));
  interact(p, 'keyDown', resetHunt('fade'), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('inv-loc-tip', 'fade')]);

  animateHeader(h);
  animate(mapImg, 'zoomIn', { startMode: 'delay', delay: 200, duration: 640 });
  spotNodes.forEach((hs, i) => animate(hs, 'pop', { startMode: 'delay', delay: 420 + i * 70, duration: 480 }));
  animate(status, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(statusState, 'fadeIn', { startMode: 'delay', delay: 360 });
  animate(listCard, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 770 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关是“区位交通热点寻宝”。请一位同学到屏幕前，依次点击地图上的 6 个光圈：左下高铁站（15 分钟、2 台 6 线）、左上高速口（5 分钟上高速）、右上是机场（40 分钟、货运航线 28 条）、右下是港口（60 分钟、航线 76 条）、中间偏左是大学城（20 分钟、6 所高校）、中间偏右是综保区（30 分钟）。每点亮一个节点，右侧“区位节点清单”就会从“待探索”变成一项具体数据，顶部计数“已点亮 x / 6”同步增加；集齐 6 个触发通关横幅和彩带。可追问：对一个做出口的新能源装备企业，港口和综保区分别意味着什么？想重玩点「重新探索」或按 R。',
    goal: '通过热点寻宝熟悉园区“一小时产业圈”的 6 个关键交通与功能节点，能说出每个节点的通行时间与核心作用。',
    points: [
      '高铁站 15 分钟、高速口 5 分钟、机场 40 分钟、港口 60 分钟、大学城 20 分钟、综保区 30 分钟。',
      '海陆空铁多式联运：高铁与高速负责人员与陆运，机场与港口负责高价值货与出海，大学城与综保区提供人才和保税服务。',
      '“一小时产业圈”对应的企业收益：更快的商务响应、更低的物流成本、更近的人才供给。',
      '点击热点会自动弹出节点说明，同时点亮右侧清单并累计计数，集齐 6 个触发通关彩带。',
    ],
    question: '如果企业产品 60% 以上用于出口，为什么说“港口 + 综保区”是最关键的组合？',
    answer: '港口决定出海通道和集装箱航线数量，综保区提供保税物流、入区退税与跨境电商等政策，两者叠加可以降低资金占用与物流成本，缩短通关时间。',
    operation: '点击地图上的 6 个光圈热点即可发现节点；点「看提示」查看位置提示；点「重新探索」或按 R 按键重置；点击地图空白处可收起提示卡；按 F 切换全屏。',
    transition: '区位讲清了“为什么来”，接下来看园区自身的产业底气：三主两新产业体系。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 产业体系 · 三主两新

function buildIndustryPage(): Page {
  const p = page('inv-industry', '产业体系 · 三主两新', BG_COOL, { type: 'slideRight', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-ind', index: 6, kicker: '产业体系 · INDUSTRY SYSTEM', title: '三主两新：一座园区的产业骨架',
    sub: '三大主导产业筑基，两条新赛道提速；点击标签页看每条赛道的定位与代表企业。', titleSize: 52,
  });

  const industryTabs = tabs({
    id: 'inv-ind-tabs', name: '三主两新产业标签页', x: 120, y: 282, width: 880, height: 470,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'inv-ind-tab-1', label: '智能装备', title: '智能装备 · 当家产业', body: '覆盖工业机器人、数控机床、智能物流装备与关键零部件；2025 年产值 134 亿元，占园区 42%，拥有链主企业 7 家。', icon: 'settings' },
      { id: 'inv-ind-tab-2', label: '电子信息', title: '电子信息 · 融合产业', body: '聚焦汽车电子、工业传感器与智能终端模组；2025 年产值 83 亿元，占 26%，规上企业 58 家，本地配套率 46%。', icon: 'cpu' },
      { id: 'inv-ind-tab-3', label: '新能源新材料', title: '新能源新材料 · 成长产业', body: '布局储能电池材料、轻量化结构件与光伏配套；2025 年产值 58 亿元，占 18%，近三年年均增速 28%。', icon: 'zap' },
      { id: 'inv-ind-tab-4', label: '生物智造', title: '生物智造 · 新赛道', body: '合成生物、高端食品装备与生物检测；依托大学城与中试平台，目标 2030 年产值突破 80 亿元。', icon: 'flask' },
      { id: 'inv-ind-tab-5', label: '低空经济', title: '低空经济 · 新赛道', body: '无人机整机、飞控系统与低空物流；2026 年设立 2 亿元专项基金，开放 3 个示范场景。', icon: 'rocket' },
    ],
    style: {
      accent: C.navy, cardBg: C.cream, cardBorder: C.rule, tabBg: '#E8EDF3', activeTabColor: C.navy,
      tabColor: '#5E6E83', titleColor: C.navy, bodyColor: C.body, tabRadius: 12, cardRadius: 22,
      fontSize: 18, titleSize: 24, tabSize: 16,
    },
    shadow: cardShadow,
  });

  const shareChart = chart({
    id: 'inv-ind-chart', name: '产业产值结构环形图', x: 1040, y: 282, width: 760, height: 470,
    chartType: 'donut', title: '2025 年产业产值结构',
    categories: ['智能装备', '电子信息', '新能源新材料', '其他'],
    series: [{ name: '占比', values: [42, 26, 18, 14], color: '' }],
    options: {
      palette: [C.navy, C.amber, C.blue, '#B9C4D2'], showLegend: true, showValues: true, showGrid: false, showAxis: false,
      yMin: null, yMax: null, smooth: true, valuePrefix: '', valueSuffix: '%', fontSize: 15, titleSize: 22, titleColor: C.navy,
      textColor: C.muted, axisColor: '#C5CED9', gridColor: '#E6E9EE', barRadius: 8, donutInner: 0.58,
      background: C.cream, radius: 24, padding: 24, legendPosition: 'bottom', pointRadius: 5,
    },
    shadow: cardShadow,
  });

  const statSpecs = [
    { id: '1', x: 120, iconName: 'trophy', accent: C.amberDeep, tint: '#F6E6C9', value: '18 家', label: '链主企业', tip: '18 家链主企业产值均超 5 亿元，覆盖三大主导产业，是产业链招商的“牛鼻子”。' },
    { id: '2', x: 685, iconName: 'link', accent: C.blue, tint: '#E1EEF5', value: '46% → 65%', label: '本地配套率目标', tip: '本地配套率从 2026 年的 46% 提升到 2030 年的 65%，每提升 10%，物流与库存成本可下降约 5%。' },
    { id: '3', x: 1250, iconName: 'lightbulb', accent: C.teal, tint: '#DDF0EC', value: '6.8%', label: '规上工业研发投入强度', tip: '规上工业企业研发投入占营业收入比重 6.8%，高于全国制造业平均水平，创新是园区第一竞争力。' },
  ];
  const statCards = statSpecs.map((spec) => card(
    `inv-ind-stat-${spec.id}`, `产业指标卡 ${spec.id}`, spec.x, 778, 530, 116,
    [
      icon({ id: `inv-ind-stat-${spec.id}-icon`, name: '指标图标', x: 22, y: 22, width: 46, height: 46, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 13 }),
      t({ id: `inv-ind-stat-${spec.id}-value`, name: '指标数值', x: 82, y: 16, width: 320, height: 48, text: spec.value, style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: `inv-ind-stat-${spec.id}-label`, name: '指标名称', x: 82, y: 66, width: 360, height: 32, text: spec.label, style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }),
      hotspot({ id: `inv-ind-stat-${spec.id}-hs`, name: `热点 · ${spec.label}`, x: 466, y: 10, width: 44, height: 44, label: '指标说明', labelColor: C.navy, labelPosition: 'top', color: spec.accent, pulse: true, tipWidth: 320, tip: spec.tip }),
    ],
    { radius: 22, shadow: softShadow },
  ));

  const { prev, cta } = sideNav({ prefix: 'inv-ind', nextLabel: '继续：产业链图谱配对', nextPageId: 'inv-chain', ctaWidth: 400 });
  const hint = t({
    id: 'inv-ind-hint', x: 700, y: 922, width: 800, height: 34, text: '点击 5 个标签页切换产业，再点底部三张指标卡右上角热点看补充说明。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-ind-footer', 6, '产业体系 · 三主两新');

  add(p, h.kicker, h.num, h.title, h.sub, industryTabs, shareChart, ...statCards, prev, cta, hint, footer);

  animateHeader(h);
  animate(industryTabs, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(shareChart, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(shareChart, 'chartReveal', { startMode: 'delay', delay: 420, duration: 1000 });
  statCards.forEach((cv, i) => animate(cv, 'riseIn', { startMode: 'delay', delay: 420 + i * 80, duration: 560 }));
  statCards.forEach((cv, i) => animate(cv, 'hoverLift'));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '园区产业体系可以概括为“三主两新”。三大主导产业：智能装备是当家产业，2025 年产值 134 亿元、占比 42%、链主企业 7 家；电子信息是融合产业，产值 83 亿元、占比 26%；新能源新材料是成长产业，产值 58 亿元、占比 18%，近三年年均增速 28%。两条新赛道：生物智造与低空经济。请同学依次点开五个标签页读一读；再看右侧环形图，智能装备 42%、电子信息 26%、新能源新材料 18%、其他 14%。底部三张指标卡是招商时最常引用的三个数：18 家链主企业、本地配套率目标从 46% 到 65%、研发投入强度 6.8%。',
    goal: '记住“三主两新”产业体系与各产业产值占比，理解链主企业、本地配套率与研发投入强度等招商核心指标。',
    points: [
      '三大主导产业：智能装备（134 亿元、42%）、电子信息（83 亿元、26%）、新能源新材料（58 亿元、18%）。',
      '两条新赛道：生物智造与低空经济，依托大学城中试平台与专项基金培育。',
      '关键指标：链主企业 18 家；本地配套率 46%，2030 年目标 65%；研发投入强度 6.8%。',
      '招商启示：围绕链主补链强链，用本地配套率与研发平台降低企业协同成本。',
    ],
    question: '为什么园区招商常说“引进一个链主，带来一串配套”？',
    answer: '链主企业体量大、订单稳定，会在周边形成零部件、物流、检测、软件等配套需求；配套企业跟着链主来，又能进一步降低链主的采购与物流成本，形成集群效应。',
    operation: '点击左侧 5 个标签页切换查看产业定位与数据；点击右侧环形图与底部三张指标卡上的热点查看补充说明；点击「继续：产业链图谱配对」进入第 7 页；按 F 切换全屏。',
    transition: '知道了有哪些产业，下一步看这些产业“缺什么、补什么”——我们用连线配对来画产业链图谱。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 产业链图谱 · 强链补链

function buildChainPage(): Page {
  const p = page('inv-chain', '产业链图谱 · 强链补链', BG_COOL, { type: 'flip', duration: 360, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-chain', index: 7, kicker: '互动练习 · INDUSTRY CHAIN', title: '产业链图谱：把环节与补链方向连起来',
    sub: '左侧是 5 个产业链环节，右侧是 5 条补链强链方向；点击左右两侧完成连线，全部配对正确即可得分。', titleSize: 50,
  });

  const chainMatch = matching({
    id: 'inv-chain-match', name: '产业链图谱连线配对', x: 120, y: 282, width: 940, height: 590,
    prompt: '连线：把「产业链环节」与「补链强链方向」一一配对',
    leftTitle: '产业链环节', rightTitle: '补链强链方向',
    pairs: [
      { id: 'inv-chain-pair-1', left: '上游 · 关键零部件', right: '精密减速器、伺服电机' },
      { id: 'inv-chain-pair-2', left: '中游 · 智能装备整机', right: '工业机器人、数控机床' },
      { id: 'inv-chain-pair-3', left: '下游 · 系统集成与运维', right: '方案商与工业软件' },
      { id: 'inv-chain-pair-4', left: '配套 · 检测认证', right: '国家级检测中心与中试平台' },
      { id: 'inv-chain-pair-5', left: '支撑 · 产业金融', right: '产业基金与融资租赁' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'inv_chain_match',
    explanation: '上游补关键零部件，中游强整机链主，下游做集成与运维，配套建检测与中试，支撑靠产业金融——五个环节咬合，产业链才有韧性。',
    correctText: '五组链条配对全对！产业链上下游与支撑环节一目了然。',
    wrongText: '还有环节没配准，先想想它在产业链里处在什么位置。',
    style: {
      promptColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, activeColor: '#FBF0DC',
      correctColor: C.green, wrongColor: C.coral, accent: C.amberDeep, fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const chainTable = table({
    id: 'inv-chain-table', name: '链主企业配套表', x: 1100, y: 282, width: 700, height: 242,
    columns: ['链主企业', '所属环节', '2025 产值', '本地配套率'],
    rows: [
      ['A 机器人', '智能装备整机', '18 亿元', '38%'],
      ['B 精密传动', '关键零部件', '12 亿元', '52%'],
      ['C 电子模组', '电子信息', '15 亿元', '46%'],
      ['D 储能材料', '新能源新材料', '11 亿元', '41%'],
    ],
    columnWeights: [1.1, 1.35, 0.95, 1.0],
    style: {
      headerBg: C.navy, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F1E8', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 17, headerFontSize: 17, paddingX: 16, rowHeight: 46, headerHeight: 50, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const tipCard = card(
    'inv-chain-tip', '补链强链三步法', 1100, 548, 700, 158,
    [
      icon({ id: 'inv-chain-tip-icon', name: '三步法图标', x: 22, y: 18, width: 44, height: 44, icon: 'search', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-chain-tip-title', name: '三步法标题', x: 80, y: 16, width: 500, height: 40, text: '补链强链三步法', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-chain-tip-body', name: '三步法正文', x: 24, y: 66, width: 652, height: 82, text: '① 找缺口：对照链主企业的采购清单，列出本地买不到、买得贵的环节；\n② 定目标：优先补本地配套率低于 30% 的关键零部件与检测能力；\n③ 给场景：开放园区订单与中试场景，让新企业“来了就有活干”。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const chainLeaderCard = card(
    'inv-chain-leader', '链长制说明卡', 1100, 724, 700, 148,
    [
      shape('rect', { id: 'inv-chain-leader-bar', name: '链长制色条', x: 0, y: 24, width: 8, height: 100, radius: 4, fill: { type: 'solid', color: C.blue } }),
      t({ id: 'inv-chain-leader-title', name: '链长制标题', x: 26, y: 18, width: 540, height: 34, text: '小知识 · 什么是“链长制”？', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-chain-leader-body', name: '链长制正文', x: 26, y: 56, width: 600, height: 76, text: '园区负责人担任“链长”，链主企业担任“链主”，再配一个服务专班：一链一策，梳理断点堵点，推动项目落地。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      hotspot({ id: 'inv-chain-leader-hs', name: '热点 · 链长制分工', x: 626, y: 16, width: 44, height: 44, label: '看分工', labelColor: C.navy, labelPosition: 'left', color: C.blue, pulse: true, tipWidth: 320, tip: '链长负责协调土地、政策与审批资源；链主提出采购与配套需求；专班负责招商对接与项目全周期服务。' }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-chain', nextLabel: '继续：第三站 载体空间', nextPageId: 'inv-chspace', ctaWidth: 410 });
  const hint = t({
    id: 'inv-chain-hint', x: 700, y: 922, width: 800, height: 34, text: '点击左侧环节，再点右侧对应方向完成连线；全部配对正确即计分。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-chain-footer', 7, '产业链图谱 · 强链补链');

  add(p, h.kicker, h.num, h.title, h.sub, chainMatch, chainTable, tipCard, chainLeaderCard, prev, cta, hint, footer);

  animateHeader(h);
  animate(chainMatch, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(chainTable, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(chainLeaderCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页用连线配对把产业链图谱画出来。左侧五个环节分别是上游关键零部件、中游智能装备整机、下游系统集成与运维、配套检测认证、支撑产业金融；右侧是五条补链方向。请同学先说理由再连线：上游要找精密减速器、伺服电机；中游要强工业机器人、数控机床；下游要育方案商与工业软件；配套要建国家级检测中心与中试平台；支撑要靠产业基金与融资租赁。右侧表格给出四家链主企业的产值与本地配套率，最低的是 A 机器人 38%，这正是下一步补链的重点。最后看“链长制”：链长协调资源、链主提出需求、专班跟进落地。',
    goal: '能说出产业链上中下游、配套与支撑环节的职责，并把每个环节与对应的补链强链方向准确配对。',
    points: [
      '上游关键零部件—精密减速器、伺服电机；中游整机—工业机器人、数控机床；下游—方案商与工业软件。',
      '配套环节补检测认证与中试平台；支撑环节靠产业基金与融资租赁。',
      '补链三步法：找缺口（对照采购清单）、定目标（优先低配套率环节）、给场景（开放订单与中试）。',
      '链长制：链长 + 链主 + 专班，一链一策推动项目落地。',
    ],
    question: '表格中本地配套率最低的是哪家企业？下一步园区应该优先招什么类型的企业？',
    answer: 'A 机器人本地配套率 38%，最低。它是智能装备整机链主，下一步应优先招引精密减速器、伺服电机、控制器等关键零部件企业，以及检测认证与工业软件服务商，补上它的采购缺口。',
    operation: '依次点击左侧环节与右侧方向完成连线，连错可继续调整，全部正确后计分；点击“链长制说明卡”右上角热点查看分工；点击「继续：第三站 载体空间」进入章节过场；按 F 切换全屏。',
    transition: '产业链看清了“补什么”，企业真正落地还要有合适的空间——进入第三站“载体空间”。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 章节 03 · 载体空间

function buildChapterSpacePage(): Page {
  return buildChapterPage({
    prefix: 'chspace', index: 8, chapterNo: '03', kicker: 'CHAPTER 03 · 载体空间',
    title: '载体空间', subtitle: '标准厂房、定制地块与生活配套',
    desc: '企业来了住哪里、怎么建、配套够不够？这一站把“空间”讲清楚：用参数匹配载体，用对比选对形态，用 15 分钟生活圈留住人才。',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 拖动面积、层高、承重滑块，匹配最适合的厂房；\n② 对比标准厂房、定制地块、研发楼与总部办公；\n③ 逛一逛 15 分钟生活圈，投出你最想要的配套。',
    decoIcon: 'components', accIcon: 'home',
    highlights: [
      { label: '载体参数', color: C.amber, tip: '面积决定产线长度，层高决定能否上行车，承重决定能否放重型设备；先看工艺，再选载体。' },
      { label: '载体对比', color: C.blueLight, tip: '标准厂房快投产、定制地块可定制、研发智造楼适合上楼智造、总部办公面向链主与方案商。' },
      { label: '15 分钟生活圈', color: C.amberLight, tip: '人才公寓、通勤班车、双语学校、社区医院、商业综合体与体育馆，步行或班车 15 分钟内可达。' },
    ],
    ctaLabel: '开始匹配：载体参数', ctaTarget: 'inv-plant', skipLabel: '直接看载体对比', skipTarget: 'inv-compare',
    hint: '点击三个关键词热点先看要点，再选择一条路线出发。', footerLabel: '第三站 · 载体空间（章节过场）',
  });
}

// ---------------------------------------------------------------- 09 载体参数 · 厂房硬实力

function buildPlantPage(): Page {
  const p = page('inv-plant', '载体参数 · 厂房硬实力', BG_SAND, { type: 'slideUp', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-plant', index: 9, kicker: '玩法闯关 · SPACE MATCH', title: '载体参数：给企业匹配一间合适的厂房',
    sub: '拖动三个滑块设定租赁面积、标准层高与楼面承重，再点「智能匹配」看它适合哪类产业。', titleSize: 50,
  });

  const areaSlider = slider({
    id: 'inv-plant-slider-area', name: '租赁面积滑块', x: 30, y: 70, width: 560, height: 104,
    label: '租赁面积', min: 500, max: 5000, step: 100, value: 2000, unit: '㎡', decimals: 0, showValue: true,
    variableName: 'inv_plant_area', syncFromVariable: true, trackColor: C.track, fillColor: C.amber, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });
  const heightSlider = slider({
    id: 'inv-plant-slider-height', name: '标准层高滑块', x: 30, y: 176, width: 560, height: 104,
    label: '标准层高', min: 6, max: 12, step: 1, value: 8, unit: 'm', decimals: 0, showValue: true,
    variableName: 'inv_plant_height', syncFromVariable: true, trackColor: C.track, fillColor: C.blue, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });
  const loadSlider = slider({
    id: 'inv-plant-slider-load', name: '楼面承重滑块', x: 30, y: 282, width: 560, height: 104,
    label: '楼面承重', min: 1, max: 5, step: 1, value: 2, unit: 't/㎡', decimals: 0, showValue: true,
    variableName: 'inv_plant_load', syncFromVariable: true, trackColor: C.track, fillColor: C.teal, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });

  const sliderCard = card(
    'inv-plant-panel', '载体参数调节面板', 120, 282, 620, 470,
    [
      icon({ id: 'inv-plant-panel-icon', name: '调节面板图标', x: 28, y: 14, width: 42, height: 42, icon: 'settings', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-plant-panel-title', name: '调节面板标题', x: 80, y: 12, width: 340, height: 42, text: '① 设定载体参数', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-plant-panel-note', name: '调节面板提示', x: 410, y: 18, width: 180, height: 30, text: '拖动即更新读数', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      areaSlider, heightSlider, loadSlider,
      t({ id: 'inv-plant-readout', name: '当前设定动态读数', x: 30, y: 396, width: 560, height: 46, text: '当前设定：{{inv_plant_area}} ㎡ · 层高 {{inv_plant_height}} m · 承重 {{inv_plant_load}} t/㎡', background: { type: 'solid', color: C.note }, radius: 14, padding: 4, style: { fontSize: 20, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const plantImg = img({
    id: 'inv-plant-image', name: '标准厂房剖面示意图', x: 780, y: 282, width: 680, height: 408,
    assetId: 'inv-asset-plant', fit: 'contain', radius: 24,
    alt: '标准厂房剖面示意图：标注层高 6–12 m、楼面承重 1–5 t/㎡、12 m 柱距、屋顶光伏与 5G 覆盖',
  });

  const tipCard = card(
    'inv-plant-tip', '匹配口诀卡', 1480, 282, 320, 408,
    [
      icon({ id: 'inv-plant-tip-icon', name: '口诀卡图标', x: 20, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-plant-tip-title', name: '口诀卡标题', x: 72, y: 16, width: 190, height: 42, text: '匹配口诀', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-plant-tip-body', name: '口诀卡正文', x: 20, y: 78, width: 280, height: 270, text: '小面积看电子：\n1500 ㎡ 起，层高 6 m；\n\n中面积看新材料：\n2000 ㎡ 起，层高 8 m、承重 2 t/㎡；\n\n大面积看重载整机：\n3000 ㎡ 起，层高 9 m、承重 3 t/㎡。', style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true } }),
      hotspot({ id: 'inv-plant-tip-hs', name: '热点 · 为什么看层高承重', x: 256, y: 16, width: 42, height: 42, label: '为什么？', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '层高决定能不能装行车和立式设备，承重决定能不能放重型机床与物料；先看工艺，再选载体，避免“厂房不小却用不上”。' }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const resultBody = {
    equip: '当前设定满足“面积 ≥ 3000 ㎡、层高 ≥ 9 m、承重 ≥ 3 t/㎡”：可布置大型数控机床与整机装配线，还能加装行车吊装，建议选择单层定制厂房或定制地块。',
    energy: '当前设定满足“面积 ≥ 2000 ㎡、层高 ≥ 8 m、承重 ≥ 2 t/㎡”：适合储能材料中试线与轻量化结构件产线，建议选择标准厂房二层或研发智造楼。',
    elec: '当前设定满足“面积 ≥ 1500 ㎡、层高 ≥ 6 m、承重 ≥ 1 t/㎡”：适合汽车电子、工业传感器与模组装配，建议选择标准厂房 1–3 层，可享洁净车间改造补贴。',
    small: '当前设定为 {{inv_plant_area}} ㎡ / 层高 {{inv_plant_height}} m / 承重 {{inv_plant_load}} t/㎡：面积或参数偏低，建议把面积调到 1500 ㎡ 以上，或改选研发智造楼的小单元载体。',
  };
  const resEquip = infoPanel({ id: 'inv-plant-res-equip', name: '匹配结果 · 智能装备整机', x: 780, y: 716, width: 1020, height: 166, iconName: 'settings', accent: C.navy, tint: '#E2E9F1', title: '推荐：智能装备整机（重载大空间）', body: resultBody.equip });
  const resEnergy = infoPanel({ id: 'inv-plant-res-energy', name: '匹配结果 · 新能源新材料', x: 780, y: 716, width: 1020, height: 166, iconName: 'zap', accent: C.blue, tint: '#E1EEF5', title: '推荐：新能源新材料中试线', body: resultBody.energy });
  const resElec = infoPanel({ id: 'inv-plant-res-elec', name: '匹配结果 · 电子信息', x: 780, y: 716, width: 1020, height: 166, iconName: 'cpu', accent: C.teal, tint: '#DDF0EC', title: '推荐：电子信息 / 精密装配', body: resultBody.elec });
  const resSmall = infoPanel({ id: 'inv-plant-res-small', name: '匹配结果 · 参数偏低', x: 780, y: 716, width: 1020, height: 166, iconName: 'info', accent: C.amberDeep, tint: '#F6E6C9', title: '提示：面积偏小或参数偏低', body: resultBody.small, visible: true });
  const resultIds = ['inv-plant-res-equip', 'inv-plant-res-energy', 'inv-plant-res-elec', 'inv-plant-res-small'];
  const showRes = (target: string): Action[] => [
    ...resultIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'pop'),
  ];
  // 每次引用都重新生成动作，避免同一分支多处复用同一批动作对象造成动作 ID 重复
  const equipActions = (): Action[] => showRes('inv-plant-res-equip');
  const energyActions = (): Action[] => showRes('inv-plant-res-energy');
  const elecActions = (): Action[] => showRes('inv-plant-res-elec');
  const smallActions = (): Action[] => showRes('inv-plant-res-small');
  const plantDecision = (): Action => act.branch(
    when('inv_plant_height', 'gte', '9'),
    [
      act.branch(when('inv_plant_load', 'gte', '3'),
        [act.branch(when('inv_plant_area', 'gte', '3000'), equipActions(), [plantFallback()])],
        [plantFallback()]),
    ],
    [plantFallback()],
  );
  function plantFallback(): Action {
    return act.branch(
      when('inv_plant_area', 'gte', '2000'),
      [
        act.branch(when('inv_plant_height', 'gte', '8'),
          [
            act.branch(when('inv_plant_load', 'gte', '2'),
              energyActions(),
              [plantElecOrSmall()]),
          ],
          [plantElecOrSmall()]),
      ],
      [plantElecOrSmall()],
    );
  }
  function plantElecOrSmall(): Action {
    return act.branch(
      when('inv_plant_area', 'gte', '1500'),
      [
        act.branch(when('inv_plant_height', 'gte', '6'),
          [act.branch(when('inv_plant_load', 'gte', '1'), elecActions(), smallActions())],
          smallActions()),
      ],
      smallActions(),
    );
  }

  const submitBtn = primaryBtn({ id: 'inv-plant-submit', name: '智能匹配按钮', label: '智能匹配', x: 120, y: 784, width: 240, height: 56, icon: 'target', iconPosition: 'left', fontSize: 23 });
  const resetBtn = ghostBtn({ id: 'inv-plant-reset', name: '重置参数按钮', label: '重置参数', x: 374, y: 784, width: 172, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const triesText = t({
    id: 'inv-plant-tries', x: 556, y: 794, width: 190, height: 38, text: '已匹配：{{inv_plant_tries}} 次',
    style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' },
  });

  interact(submitBtn, 'click', [
    act.audio('inv-asset-click', false),
    act.addVar('inv_plant_tries', '1'),
    plantDecision(),
  ]);
  animate(submitBtn, 'pop', { trigger: 'click', duration: 360 });
  makePressable(submitBtn, '智能匹配按压反馈');

  const resetPlant = (): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_plant_area', '2000'),
    act.setVar('inv_plant_height', '8'),
    act.setVar('inv_plant_load', '2'),
    act.setVar('inv_plant_tries', '0'),
    act.hide('inv-plant-res-equip', 'none'),
    act.hide('inv-plant-res-energy', 'none'),
    act.hide('inv-plant-res-elec', 'none'),
    act.show('inv-plant-res-small', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('inv-asset-click', false), ...resetPlant().slice(1), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const plantHint = t({
    id: 'inv-plant-hint', x: 120, y: 856, width: 620, height: 32, text: '提示：面积 3000+、层高 9+、承重 3+ 可匹配重载整机。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = sideNav({ prefix: 'inv-plant', nextLabel: '继续：对比四种载体形态', nextPageId: 'inv-compare', ctaWidth: 400, y: 912 });
  const hint = t({
    id: 'inv-plant-nav-hint', x: 720, y: 926, width: 800, height: 34, text: '拖动滑块并点「智能匹配」；点「重置参数」或按 R 回到 2000 ㎡ / 8 m / 2 t/㎡。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-plant-footer', 9, '载体参数 · 厂房硬实力');

  add(p, h.kicker, h.num, h.title, h.sub, sliderCard, plantImg, tipCard, resEquip, resEnergy, resElec, resSmall, submitBtn, resetBtn, triesText, plantHint, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetPlant().slice(1));
  interact(p, 'pageLeave', [act.setVar('inv_plant_area', '2000'), act.setVar('inv_plant_height', '8'), act.setVar('inv_plant_load', '2')]);
  interact(p, 'keyDown', [act.audio('inv-asset-click', false), ...resetPlant().slice(1), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(sliderCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(plantImg, 'zoomIn', { startMode: 'delay', delay: 220, duration: 640 });
  animate(tipCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(resSmall, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(submitBtn, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(triesText, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(plantHint, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关把“选厂房”变成一次参数匹配。左侧三个滑块：租赁面积 500–5000 ㎡、标准层高 6–12 m、楼面承重 1–5 t/㎡，拖动时下方读数会实时变化。请学生先按初始值 2000 ㎡ / 8 m / 2 t/㎡ 点「智能匹配」，系统推荐“新能源新材料中试线”；再把层高调到 9、承重调到 3、面积调到 3000，匹配结果变为“智能装备整机（重载大空间）”；只保留面积 1500 左右、层高 6、承重 1，则推荐“电子信息 / 精密装配”；面积低于 1500 时只会提示参数偏低。右侧剖面图可以对照看层高、承重、柱距与屋顶光伏，口诀卡总结了三个档位。想重来点「重置参数」或按 R。',
    goal: '理解面积、层高、承重三个载体参数分别决定什么，能根据企业工艺把参数调到对应档位并说出推荐理由。',
    points: [
      '面积决定产线长度与物流通道，层高决定能否装行车与立式设备，承重决定能否放重型机床与物料。',
      '三档匹配：电子信息 1500 ㎡ / 6 m / 1 t·㎡⁻¹；新能源新材料 2000 ㎡ / 8 m / 2 t·㎡⁻¹；智能装备整机 3000 ㎡ / 9 m / 3 t·㎡⁻¹。',
      '参数不是越大越好：过度配置会推高租金与改造成本，先看工艺再选载体。',
      '每次匹配都会计入“已匹配 x 次”，可反复调整参数对比结果。',
    ],
    question: '一家做储能电池结构件的企业，需要布置一条 120 米长的中试线，你会建议它选哪类载体、参数怎么设？',
    answer: '120 米产线需要足够面积与连续柱距，建议选 2000 ㎡ 以上的标准厂房二层或研发智造楼，层高 8 m 以上、承重 2 t/㎡ 以上；若后续要量产，可再申请定制地块，避免一次性重资产投入过大。',
    operation: '拖动左侧三个滑块调整面积、层高与承重；点击「智能匹配」查看推荐结果，点击「重置参数」或按 R 回到初始值；点击口诀卡右上角热点查看原因；按 F 切换全屏。',
    transition: '参数匹配解决“合不合适”，下一页把四种载体形态放在同一张表里，算一算“划不划算”。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 载体对比

function buildComparePage(): Page {
  const p = page('inv-compare', '载体对比 · 标准厂房与定制地块', BG_COOL, { type: 'cube', duration: 480, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-compare', index: 10, kicker: '方案对比 · CARRIER COMPARE', title: '四种载体形态，怎么选才不浪费？',
    sub: '标准厂房、定制地块、研发智造楼与总部办公各有适用场景；先看对比表，再切换标签页与翻牌卡片看细节。', titleSize: 52,
  });

  const compareTable = table({
    id: 'inv-compare-table', name: '四种载体对比表', x: 120, y: 282, width: 960, height: 380,
    columns: ['载体类型', '面积区间', '关键参数', '参考成本', '适合企业'],
    rows: [
      ['标准厂房', '1,000–5,000 ㎡', '层高 6–9 m · 承重 1–3 t/㎡', '26–30 元/㎡·月', '电子信息、精密装配'],
      ['定制地块', '20–100 亩', '容积率 ≥ 1.5 · 达产履约', '32 万元/亩起', '智能装备、新能源'],
      ['研发智造楼', '300–2,000 ㎡', '层高 4.5 m · 万级洁净可选', '38–45 元/㎡·月', '研发中试、工业软件'],
      ['总部办公', '500–1,500 ㎡', '甲级写字楼 · 精装交付', '45–55 元/㎡·月', '链主总部、方案商'],
    ],
    columnWeights: [0.95, 1.12, 1.72, 1.2, 1.42],
    style: {
      headerBg: C.navy, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F1E8', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 17, headerFontSize: 17, paddingX: 14, rowHeight: 78, headerHeight: 60, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  const flipHeight = flip({
    id: 'inv-compare-flip-height', name: '翻牌 · 层高怎么选', x: 120, y: 686, width: 470, height: 210,
    radius: 22, titleSize: 20, bodySize: 14.5, hint: '点击卡片翻面', shadow: softShadow,
    front: { title: '标准厂房：层高怎么选？', body: '提示：层高每增加 1 m，造价大约增加多少？', background: C.navy, color: C.onDark, accent: C.amber },
    back: { title: '按工艺选层高，不盲目求高', body: '电子装配 6 m 足够；带行车的整机装配建议 9 m 以上。层高每增 1 m，厂房造价约增 6–8%。', background: C.cream, color: C.ink, accent: C.amberDeep },
  });
  const flipStandard = flip({
    id: 'inv-compare-flip-land', name: '翻牌 · 标准地标准在哪', x: 610, y: 686, width: 470, height: 210,
    radius: 22, titleSize: 20, bodySize: 14.5, hint: '点击卡片翻面', shadow: softShadow,
    front: { title: '定制地块：“标准地”标准在哪？', body: '提示：出让前要约定哪几项指标？', background: C.amberDeep, color: '#FFF9EE', accent: '#FFF3D9' },
    back: { title: '带指标出让，按标准验收', body: '出让前明确容积率、投资强度、亩均税收、能耗与环保标准；企业按标准拿地，政府按约定履约。', background: C.cream, color: C.ink, accent: C.navy },
  });

  const carrierTabs = tabs({
    id: 'inv-compare-tabs', name: '载体形态标签页', x: 1110, y: 282, width: 690, height: 404,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'inv-compare-tab-1', label: '标准厂房', title: '标准厂房 · 拎包入驻', body: '1,000–5,000 ㎡，层高 6–9 m，承重 1–3 t/㎡；租金 26–30 元/㎡·月，可享 3 年租金补贴；交付周期 1–2 个月，适合电子信息、精密装配等快投产项目。', icon: 'layers' },
      { id: 'inv-compare-tab-2', label: '定制地块', title: '定制地块 · 按需设计', body: '20–100 亩，容积率 ≥ 1.5，工业地价 32 万元/亩起；需约定亩均投资强度与达产年限；交付周期 6–12 个月，适合智能装备、新能源等重资产项目。', icon: 'grid' },
      { id: 'inv-compare-tab-3', label: '研发智造楼', title: '研发智造楼 · 上楼智造', body: '300–2,000 ㎡，层高 4.5 m，可选万级洁净车间；租金 38–45 元/㎡·月；适合研发中试、工业软件与小型精密制造，楼上研发楼下试产。', icon: 'cpu' },
    ],
    style: {
      accent: C.navy, cardBg: C.cream, cardBorder: C.rule, tabBg: '#E8EDF3', activeTabColor: C.navy, tabColor: '#5E6E83',
      titleColor: C.navy, bodyColor: C.body, tabRadius: 12, cardRadius: 22, fontSize: 17.5, titleSize: 23, tabSize: 16.5,
    },
    shadow: cardShadow,
  });

  const costNote = card(
    'inv-compare-note', '成本口径说明卡', 1110, 712, 690, 160,
    [
      icon({ id: 'inv-compare-note-icon', name: '口径说明图标', x: 20, y: 18, width: 42, height: 42, icon: 'info', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-compare-note-title', name: '口径说明标题', x: 72, y: 16, width: 440, height: 38, text: '成本口径说明', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-compare-note-body', name: '口径说明正文', x: 22, y: 66, width: 646, height: 78, text: '表中租金为 2026 年园区指导价（含物业费），地价为工业用地基准地价；具体以“一企一策”协议为准，可叠加设备补助与人才政策。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      hotspot({ id: 'inv-compare-note-hs', name: '热点 · 租金怎么算', x: 624, y: 14, width: 42, height: 42, label: '怎么算', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '年租金 = 面积 × 月租金 × 12 个月。例如 2,000 ㎡ × 28 元/㎡·月 × 12 = 67.2 万元/年；再按年产值分档享受租金补贴。' }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-compare', nextLabel: '继续：15 分钟生活圈', nextPageId: 'inv-amenity', ctaWidth: 390 });
  const hint = t({
    id: 'inv-compare-hint', x: 700, y: 922, width: 800, height: 34, text: '切换右下标签页看三种形态的适用场景；点击两张卡片可翻面核对要点。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-compare-footer', 10, '载体对比 · 标准厂房与定制地块');

  add(p, h.kicker, h.num, h.title, h.sub, compareTable, flipHeight, flipStandard, carrierTabs, costNote, prev, cta, hint, footer);

  animateHeader(h);
  animate(compareTable, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(carrierTabs, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(flipHeight, 'card-flip', { startMode: 'delay', delay: 380, duration: 700 });
  animate(flipStandard, 'card-flip', { startMode: 'delay', delay: 450, duration: 700 });
  animate(costNote, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '企业的载体选择，本质是“工艺—空间—成本”的匹配。先读对比表：标准厂房 1,000–5,000 ㎡、层高 6–9 m、承重 1–3 t/㎡，租金 26–30 元/㎡·月，1–2 个月就能投产；定制地块 20–100 亩，容积率不低于 1.5，地价 32 万元/亩起，要签达产履约；研发智造楼适合上楼智造与中试，租金 38–45 元/㎡·月；总部办公 45–55 元/㎡·月。然后点右侧标签页看三种形态的细节，再点两张翻牌卡片核对两个高频问题：层高不是越高越好、标准地是带指标出让。特别提醒成本口径：租金含物业费、地价是基准地价，最终以“一企一策”为准。',
    goal: '能在四种载体形态之间做出匹配选择，并说出面积、层高、承重、成本、交付周期与适用企业的差异。',
    points: [
      '标准厂房：快投产、可享租金补贴，适合电子信息与精密装配。',
      '定制地块：按需设计、带指标出让，适合智能装备与新能源等重资产项目。',
      '研发智造楼与总部办公：分别面向研发中试、工业软件与链主总部、方案商。',
      '成本口径：租金含物业费、地价为基准地价，最终以“一企一策”协议为准。',
    ],
    question: '一家做工业软件的 60 人团队，只需要 800 ㎡ 办公和一个小型测试车间，应该选哪种载体？',
    answer: '优先选研发智造楼：面积段 300–2,000 ㎡ 刚好覆盖，可配万级洁净或测试空间，楼上研发、楼下试产；若团队未来扩张为总部，可再考虑总部办公。',
    operation: '点击右侧标签页切换三种载体形态；点击左下两张翻牌卡片查看背面答案；点击成本口径卡上的热点查看租金算法；按 R 复位卡片，按 F 切换全屏。',
    transition: '选好了载体，还要看员工愿不愿意留下来——下一页走进园区的 15 分钟生活圈。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 园区配套 · 15 分钟生活圈

function buildAmenityPage(): Page {
  const p = page('inv-amenity', '园区配套 · 15 分钟生活圈', BG_PAPER, { type: 'slideLeft', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-amenity', index: 11, kicker: '园区配套 · 15-MINUTE LIFE', title: '15 分钟生活圈：让人才愿意留下来',
    sub: '把鼠标移到六张配套卡片上查看详情，再在右侧小调查里投一票：你最希望园区新增哪类配套？', titleSize: 52,
  });

  const amenitySpecs = [
    { key: '1', iconName: 'home', title: '人才公寓', desc: '2,400 套，拎包入住', accent: C.amberDeep, tint: '#F6E6C9' },
    { key: '2', iconName: 'send', title: '通勤班车', desc: '12 条线路，15 分钟一班', accent: C.blue, tint: '#E1EEF5' },
    { key: '3', iconName: 'graduationCap', title: '双语学校', desc: '九年一贯制 + 幼儿园', accent: C.teal, tint: '#DDF0EC' },
    { key: '4', iconName: 'shield', title: '社区医院', desc: '三甲共建，绿色通道', accent: C.coral, tint: '#F7E3DD' },
    { key: '5', iconName: 'briefcase', title: '商业综合体', desc: '餐饮、超市、影院一体', accent: C.navy, tint: '#E2E9F1' },
    { key: '6', iconName: 'trophy', title: '体育馆', desc: '球馆 + 3 km 健身步道', accent: C.amberInk, tint: '#F5E6CF' },
  ];
  const amenityCards = amenitySpecs.map((spec, i) => {
    const x = 120 + (i % 3) * 300;
    const y = 282 + Math.floor(i / 3) * 160;
    const cv = card(
      `inv-amenity-card-${spec.key}`, `配套卡 · ${spec.title}`, x, y, 280, 146,
      [
        icon({ id: `inv-amenity-card-icon-${spec.key}`, name: `配套图标 ${spec.key}`, x: 18, y: 16, width: 40, height: 40, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 12 }),
        t({ id: `inv-amenity-card-title-${spec.key}`, name: `配套标题 ${spec.key}`, x: 66, y: 14, width: 200, height: 36, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `inv-amenity-card-desc-${spec.key}`, name: `配套说明 ${spec.key}`, x: 18, y: 66, width: 246, height: 40, text: spec.desc, style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true } }),
        t({ id: `inv-amenity-card-hint-${spec.key}`, name: `配套悬停提示 ${spec.key}`, x: 18, y: 112, width: 200, height: 22, text: '悬停查看详情', style: { fontSize: 13, fontWeight: 500, color: C.muted, valign: 'middle' } }),
        icon({ id: `inv-amenity-card-arrow-${spec.key}`, name: `配套箭头 ${spec.key}`, x: 244, y: 110, width: 20, height: 20, icon: 'chevronRight', color: C.muted, strokeWidth: 2 }),
      ],
      { radius: 22, shadow: softShadow },
    );
    interact(cv, 'hoverEnter', [act.setVar('inv_amenity_focus', spec.key)]);
    interact(cv, 'hoverLeave', [act.setVar('inv_amenity_focus', '0')]);
    animate(cv, 'hoverLift');
    return cv;
  });

  const progressCard = card(
    'inv-amenity-progress', '配套建设进度卡', 120, 612, 880, 264,
    [
      icon({ id: 'inv-amenity-progress-icon', name: '进度卡图标', x: 26, y: 18, width: 44, height: 44, icon: 'chartBar', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-amenity-progress-title', name: '进度卡标题', x: 82, y: 16, width: 560, height: 42, text: '配套建设进度（2026 年一季度）', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      hotspot({ id: 'inv-amenity-progress-hs', name: '热点 · 配套投入', x: 812, y: 16, width: 44, height: 44, label: '投入多少', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '近三年园区累计投入 12 亿元用于生活配套：人才公寓 2,400 套、学校 2 所、社区医院 1 所、商业综合体 6 万㎡、健身步道 3 km。' }),
      t({ id: 'inv-amenity-progress-l1', name: '人才公寓进度标签', x: 30, y: 66, width: 560, height: 28, text: '人才公寓入住率 · 已交付 2,400 套', style: { fontSize: 18, fontWeight: 600, color: C.ink, valign: 'middle' } }),
      progress({ id: 'inv-amenity-progress-p1', name: '人才公寓入住率进度', x: 30, y: 100, width: 620, height: 24, value: 86, orientation: 'horizontal', trackColor: C.track, fillColor: C.amberDeep, fillColor2: C.amber, radius: 12, showLabel: true, labelColor: C.navy, fontSize: 19, labelPosition: 'right' }),
      t({ id: 'inv-amenity-progress-l2', name: '通勤班车进度标签', x: 30, y: 132, width: 560, height: 28, text: '通勤班车覆盖率 · 12 条线路', style: { fontSize: 18, fontWeight: 600, color: C.ink, valign: 'middle' } }),
      progress({ id: 'inv-amenity-progress-p2', name: '通勤班车覆盖率进度', x: 30, y: 166, width: 620, height: 24, value: 92, orientation: 'horizontal', trackColor: C.track, fillColor: C.blue, fillColor2: C.blueLight, radius: 12, showLabel: true, labelColor: C.navy, fontSize: 19, labelPosition: 'right' }),
      t({ id: 'inv-amenity-progress-l3', name: '商业配套进度标签', x: 30, y: 198, width: 560, height: 28, text: '商业配套完工度 · 一期 6 万㎡', style: { fontSize: 18, fontWeight: 600, color: C.ink, valign: 'middle' } }),
      progress({ id: 'inv-amenity-progress-p3', name: '商业配套完工度进度', x: 30, y: 232, width: 620, height: 24, value: 78, orientation: 'horizontal', trackColor: C.track, fillColor: C.teal, fillColor2: '#7CC9BF', radius: 12, showLabel: true, labelColor: C.navy, fontSize: 19, labelPosition: 'right' }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const pollQuiz = quiz({
    id: 'inv-amenity-pick', name: '最希望新增配套小调查', x: 1040, y: 282, width: 760, height: 460,
    prefix: '小调查 · 你最希望新增的配套',
    question: '如果园区今年新增一项配套，你最希望是哪一类？',
    options: [
      { id: 'inv-amenity-opt-1', text: '人才公寓与托育中心', correct: true },
      { id: 'inv-amenity-opt-2', text: '健身步道与运动场馆', correct: false },
      { id: 'inv-amenity-opt-3', text: '商业餐饮与夜间经济', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'inv_amenity_pick',
    explanation: '这是一道开放式小调查，没有标准答案；园区每年会依据企业投票结果优化配套建设计划。',
    correctText: '感谢投票！你的选择已记录。', wrongText: '再选一次也可以。',
    style: {
      questionColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, optionBg: '#F6F3EC', optionHoverBg: '#EEE7D8',
      accent: C.amberDeep, correctColor: C.green, wrongColor: C.coral, fontSize: 18, questionSize: 21, radius: 18,
    },
    shadow: cardShadow,
  });

  const detailBody = `{{inv_amenity_focus == '1' ? '人才公寓：已建成 2,400 套，拎包入住，首年租金 7 折，班车 10 分钟到厂区。' : inv_amenity_focus == '2' ? '通勤班车：12 条线路覆盖主城、高铁站与大学城，早晚高峰 15 分钟一班。' : inv_amenity_focus == '3' ? '双语学校：九年一贯制学校与 2 所幼儿园，园区员工子女可优先入学。' : inv_amenity_focus == '4' ? '社区医院：与三甲医院共建，提供体检、门诊与工伤绿色通道。' : inv_amenity_focus == '5' ? '商业综合体：餐饮、超市、健身与影院一体，步行 10 分钟可达。' : inv_amenity_focus == '6' ? '体育馆：标准篮球馆、羽毛球馆与 3 km 健身步道，工作日午间免费开放。' : '把鼠标移到左侧配套卡片上，查看具体服务内容与数据。'}}`;
  const detailCard = card(
    'inv-amenity-detail', '配套详情卡', 1040, 754, 760, 124,
    [
      icon({ id: 'inv-amenity-detail-icon', name: '详情卡图标', x: 20, y: 12, width: 38, height: 38, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 12 }),
      t({ id: 'inv-amenity-detail-title', name: '详情卡标题', x: 68, y: 10, width: 620, height: 38, text: '配套详情 · 悬停左侧卡片查看', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-amenity-detail-body', name: '配套详情动态正文', x: 22, y: 52, width: 716, height: 62, text: detailBody, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-amenity', nextLabel: '继续：第四站 政策红利', nextPageId: 'inv-chpolicy', ctaWidth: 400 });
  const hint = t({
    id: 'inv-amenity-hint', x: 700, y: 922, width: 800, height: 34, text: '把鼠标移到左侧六张配套卡片上查看详情；右上小调查为练习投票，不计分。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-amenity-footer', 11, '园区配套 · 15 分钟生活圈');

  add(p, h.kicker, h.num, h.title, h.sub, ...amenityCards, progressCard, pollQuiz, detailCard, prev, cta, hint, footer);

  animateHeader(h);
  amenityCards.forEach((cv, i) => animate(cv, 'riseIn', { startMode: 'delay', delay: 200 + i * 50, duration: 520 }));
  animate(progressCard, 'slideInLeft', { startMode: 'delay', delay: 300, duration: 600 });
  animate(pollQuiz, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(detailCard, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('inv_amenity_focus', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '园区留人，靠的不只是厂房。左边六张卡片是 15 分钟生活圈的六项配套：人才公寓 2,400 套、通勤班车 12 条线路、双语学校、社区医院、商业综合体与体育馆。请学生把鼠标移到卡片上，右侧“配套详情”会即时显示具体服务与数据；离开卡片后恢复默认提示。下面三根进度条分别显示人才公寓入住率 86%、通勤班车覆盖率 92%、商业配套完工度 78%。右上是一道不计分的小调查：今年如果新增一项配套，你最想要哪一类？让学生投出自己的一票，并说明理由——这正是园区每年做配套计划的真实流程。',
    goal: '了解园区“15 分钟生活圈”的六项核心配套与建设进度，理解配套对人才留存与招商竞争力的作用。',
    points: [
      '六项配套：人才公寓、通勤班车、双语学校、社区医院、商业综合体、体育馆。',
      '进度数据：人才公寓入住率 86%、通勤班车覆盖率 92%、商业配套完工度 78%。',
      '近三年累计投入 12 亿元，配套是园区“软实力”的重要组成部分。',
      '配套规划以企业和员工投票为依据，小调查不计分、没有标准答案。',
    ],
    question: '如果你的团队里有刚毕业的工程师和带孩子的双职工家庭，园区配套最该优先补什么？',
    answer: '两类人群的需求不同：刚毕业的工程师更看重拎包入住的人才公寓与通勤班车；双职工家庭更关注托育、幼儿园与中小学学位。园区应结合企业员工结构做“一企一策”的配套排序。',
    operation: '把鼠标移到左侧六张配套卡片上查看“配套详情”；在右上小调查中选择一项并提交；点击进度卡右上角热点查看配套投入；按 F 切换全屏。',
    transition: '空间和配套都准备好了，接下来进入企业最关心的环节——第四站“政策红利”。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 章节 04 · 政策红利

function buildChapterPolicyPage(): Page {
  return buildChapterPage({
    prefix: 'chpolicy', index: 12, chapterNo: '04', kicker: 'CHAPTER 04 · 政策红利',
    title: '政策红利', subtitle: '租金补贴、设备补助与人才礼包',
    desc: '好政策不是“越多越好”，而是“算得清、拿得到、兑得快”。这一站用滑块测算政策，用归类、翻牌与快问快答把政策工具装进脑子。',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 拖动面积与产值滑块，算一算三年租金补贴；\n② 把 8 项政策工具归入四大政策包；\n③ 翻牌记术语，完成 60 秒政策快问快答。',
    decoIcon: 'briefcase', accIcon: 'shield',
    highlights: [
      { label: '政策测算', color: C.amber, tip: '年租金 = 面积 × 28 元/㎡·月 × 12；年产值 1 亿元与 2 亿元对应不同补贴档位，最高 50%。' },
      { label: '政策工具包', color: C.blueLight, tip: '四大政策包：普惠政策、设备技改、人才安居、金融支持；八项工具各归其位。' },
      { label: '限时快问快答', color: C.amberLight, tip: '60 秒内完成 3 道政策快问：补贴挂钩什么、签约后先办什么、标准地是什么。' },
    ],
    ctaLabel: '开始测算：政策奖励', ctaTarget: 'inv-policy', skipLabel: '直接看政策工具包', skipTarget: 'inv-tools',
    hint: '点击三个关键词热点先看要点，再选择一条路线出发。', footerLabel: '第四站 · 政策红利（章节过场）',
  });
}

// ---------------------------------------------------------------- 13 招商政策测算器

function buildPolicyPage(): Page {
  const p = page('inv-policy', '招商政策测算器', BG_PAPER, { type: 'wipe', duration: 380, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-policy', index: 13, kicker: '玩法闯关 · POLICY CALCULATOR', title: '招商政策测算器：算清三年租金补贴',
    sub: '拖动租赁面积与预计年产值，结果会实时刷新；点「提交测算」，看看企业能拿到哪一档政策礼包。', titleSize: 50,
  });

  const areaSlider = slider({
    id: 'inv-policy-slider-area', name: '租赁面积滑块', x: 30, y: 70, width: 580, height: 104,
    label: '租赁面积', min: 500, max: 5000, step: 100, value: 2000, unit: '㎡', decimals: 0, showValue: true,
    variableName: 'inv_policy_area', syncFromVariable: true, trackColor: C.track, fillColor: C.amber, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });
  const outputSlider = slider({
    id: 'inv-policy-slider-output', name: '预计年产值滑块', x: 30, y: 176, width: 580, height: 104,
    label: '预计年产值', min: 5000, max: 50000, step: 1000, value: 10000, unit: '万元', decimals: 0, showValue: true,
    variableName: 'inv_policy_output', syncFromVariable: true, trackColor: C.track, fillColor: C.blue, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });

  const condCard = card(
    'inv-policy-cond', '测算条件面板', 120, 282, 640, 470,
    [
      icon({ id: 'inv-policy-cond-icon', name: '条件面板图标', x: 28, y: 14, width: 42, height: 42, icon: 'settings', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-policy-cond-title', name: '条件面板标题', x: 80, y: 12, width: 360, height: 42, text: '① 设定测算条件', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-policy-cond-note', name: '条件面板提示', x: 420, y: 18, width: 190, height: 30, text: '拖动即实时测算', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      areaSlider, outputSlider,
      t({ id: 'inv-policy-assume', name: '测算假设说明', x: 30, y: 288, width: 580, height: 104, text: '测算假设：标准厂房月租金 28 元/㎡；租金补贴按年产值分档——≥2 亿元补 50%、1–2 亿元补 30%、<1 亿元补 15%，最长 3 年；设备投资按年产值 20% 估算，补助比例 8%，封顶 500 万元。', background: { type: 'solid', color: C.note }, radius: 16, padding: 10, style: { fontSize: 15.5, fontWeight: 500, color: '#56431D', lineHeight: 1.55, wrap: true, valign: 'middle' } }),
      t({ id: 'inv-policy-readout', name: '当前条件动态读数', x: 30, y: 404, width: 580, height: 44, text: '当前条件：{{inv_policy_area}} ㎡ · 年产值 {{inv_policy_output}} 万元', background: { type: 'solid', color: '#E8EDF3' }, radius: 14, padding: 4, style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const tierText = `{{ inv_policy_output >= 20000 ? 'A 档 · 3 年 50% 租金补贴' : inv_policy_output >= 10000 ? 'B 档 · 3 年 30% 租金补贴' : 'C 档 · 3 年 15% 租金补贴' }}`;
  const rentFormula = 'round(inv_policy_area * 336 / 10000, 1)';
  const subsidyFormula = `round(inv_policy_area * 336 / 10000 * 3 * (inv_policy_output >= 20000 ? 0.5 : inv_policy_output >= 10000 ? 0.3 : 0.15), 1)`;
  const equipFormula = 'min(500, round(inv_policy_output * 0.2 * 0.08, 1))';
  const talentFormula = 'floor(inv_policy_output / 10000)';
  const resultRows = [
    { key: 'rent', label: '年租金（万元/年）', value: `{{ ${rentFormula} }} 万元` },
    { key: 'tier', label: '适用补贴档位', value: tierText, pill: true },
    { key: 'subsidy', label: '三年租金补贴（万元）', value: `{{ ${subsidyFormula} }} 万元` },
    { key: 'equip', label: '设备补助（万元，封顶 500）', value: `{{ ${equipFormula} }} 万元` },
    { key: 'talent', label: '人才安居名额（每亿元 1 个）', value: `{{ ${talentFormula} }} 个` },
  ];
  const resultChildren: SceneNode[] = [
    icon({ id: 'inv-policy-res-icon', name: '结果卡图标', x: 26, y: 16, width: 44, height: 44, icon: 'chartLine', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
    t({ id: 'inv-policy-res-title', name: '结果卡标题', x: 82, y: 14, width: 500, height: 42, text: '② 政策测算结果（实时）', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'inv-policy-res-note', name: '结果卡提示', x: 600, y: 20, width: 370, height: 30, text: '提交后生成政策建议', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
  ];
  resultRows.forEach((row, i) => {
    const y = 78 + i * 62;
    resultChildren.push(
      t({ id: `inv-policy-res-label-${row.key}`, name: `结果项标签 · ${row.label}`, x: 30, y, width: 430, height: 48, text: row.label, style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: `inv-policy-res-value-${row.key}`, name: `结果项数值 · ${row.label}`, x: row.pill ? 0 : 430, y: row.pill ? y + 2 : y, width: row.pill ? 540 : 350, height: row.pill ? 44 : 48, text: row.value, background: row.pill ? { type: 'solid', color: '#E8EDF3' } : undefined, radius: row.pill ? 22 : 0, padding: row.pill ? 4 : 0, style: { fontSize: row.pill ? 21 : 25, fontWeight: 800, color: C.navy, align: row.pill ? 'center' : 'right', valign: 'middle' } }),
    );
  });
  resultChildren.push(
    t({ id: 'inv-policy-res-foot', name: '结果卡备注', x: 30, y: 398, width: 940, height: 48, text: '说明：年租金 = 面积 × 28 元/㎡·月 × 12 个月 ÷ 10000；以上为示意口径，最终以“一企一策”投资协议为准。', style: { fontSize: 15, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true } }),
  );
  const resultCard = card('inv-policy-result', '政策测算结果卡', 800, 282, 1000, 470, resultChildren, { radius: 26, shadow: cardShadow });

  const verdicts = [
    { id: 'inv-policy-verdict-idle', name: '待提交提示', iconName: 'info', accent: C.navy, bg: '#EDF1F6', stroke: '#C5D0DC', title: '尚未提交测算', body: '调整好面积与年产值后，点击「提交测算」生成政策礼包；点「重置参数」或按 R 可恢复初始条件。', titleColor: C.navy, bodyColor: C.body, visible: true },
    { id: 'inv-policy-verdict-a', name: 'A 档政策建议', iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399', title: 'A 档重点扶持：3 年 50% 租金补贴', body: '年产值达到 2 亿元及以上，可享 3 年 50% 租金补贴、设备补助与 2 个以上人才安居名额，建议纳入园区重点跟踪服务。', titleColor: '#166534', bodyColor: '#1F5B3A', visible: false },
    { id: 'inv-policy-verdict-b', name: 'B 档政策建议', iconName: 'star', accent: C.amberDeep, bg: '#FBF2E2', stroke: C.amber, title: 'B 档成长扶持：3 年 30% 租金补贴', body: '年产值 1–2 亿元，可享 3 年 30% 租金补贴与设备补助；建议叠加人才公寓与培训补贴，帮助企业加快达产。', titleColor: C.amberInk, bodyColor: '#56431D', visible: false },
    { id: 'inv-policy-verdict-c', name: 'C 档普惠支持', iconName: 'leaf', accent: C.blue, bg: '#EAF2F8', stroke: C.blue, title: 'C 档普惠支持：3 年 15% 租金补贴', body: '年产值低于 1 亿元，可享 3 年 15% 租金补贴；建议先入驻标准厂房孵化，达标后再申请提档升级。', titleColor: '#1D4E6B', bodyColor: '#2F556B', visible: false },
  ];
  const verdictNodes = verdicts.map((v) => banner({ id: v.id, name: v.name, x: 800, y: 770, width: 1000, height: 120, iconName: v.iconName, accent: v.accent, bg: v.bg, stroke: v.stroke, title: v.title, body: v.body, titleColor: v.titleColor, bodyColor: v.bodyColor }));
  verdictNodes.forEach((node, i) => { if (verdicts[i].visible) node.visible = true; });
  const verdictIds = verdicts.map((v) => v.id);
  const showVerdict = (target: string, extra: Action[] = []): Action[] => [
    ...verdictIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'pop'),
    ...extra,
  ];

  const submitBtn = primaryBtn({ id: 'inv-policy-submit', name: '提交测算按钮', label: '提交测算', x: 120, y: 784, width: 236, height: 56, icon: 'target', iconPosition: 'left', fontSize: 23 });
  const resetBtn = ghostBtn({ id: 'inv-policy-reset', name: '重置参数按钮', label: '重置参数', x: 370, y: 784, width: 172, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const triesText = t({ id: 'inv-policy-tries', x: 552, y: 794, width: 200, height: 38, text: '已测算：{{inv_policy_tries}} 次', style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' } });

  const confetti = effect({
    id: 'inv-policy-confetti', name: 'A 档测算成功彩带', x: 800, y: 282, width: 1000, height: 470,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 36, speed: 1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  interact(submitBtn, 'click', [
    act.audio('inv-asset-click', false),
    act.addVar('inv_policy_tries', '1'),
    act.branch(when('inv_policy_output', 'gte', '20000'), showVerdict('inv-policy-verdict-a', [act.show('inv-policy-confetti', 'none'), act.audio('inv-asset-success', false)]), [
      act.branch(when('inv_policy_output', 'gte', '10000'), showVerdict('inv-policy-verdict-b'), showVerdict('inv-policy-verdict-c')),
    ]),
  ]);
  animate(submitBtn, 'pop', { trigger: 'click', duration: 360 });
  makePressable(submitBtn, '提交测算按压反馈');

  const resetPolicy = (): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_policy_area', '2000'),
    act.setVar('inv_policy_output', '10000'),
    act.setVar('inv_policy_tries', '0'),
    ...verdictIds.filter((id) => id !== 'inv-policy-verdict-idle').map((id) => act.hide(id, 'none')),
    act.show('inv-policy-verdict-idle', 'none'),
    act.hide('inv-policy-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [...resetPolicy(), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = sideNav({ prefix: 'inv-policy', nextLabel: '继续：政策工具包归类', nextPageId: 'inv-tools', ctaWidth: 400 });
  const hint = t({
    id: 'inv-policy-hint', x: 700, y: 922, width: 800, height: 34, text: '拖动两个滑块看实时测算，再点「提交测算」查看档位建议；按 R 可重置条件。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-policy-footer', 13, '招商政策测算器');

  add(p, h.kicker, h.num, h.title, h.sub, condCard, resultCard, ...verdictNodes, submitBtn, resetBtn, triesText, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetPolicy().slice(1));
  interact(p, 'pageLeave', [act.setVar('inv_policy_area', '2000'), act.setVar('inv_policy_output', '10000')]);
  interact(p, 'keyDown', [...resetPolicy(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(condCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(resultCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(verdictNodes[0], 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(submitBtn, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(triesText, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页把政策条款变成可动手的测算器。左侧两个滑块：租赁面积 500–5000 ㎡、预计年产值 5000–50000 万元；拖动时右侧结果实时变化。先看初始值 2000 ㎡、年产值 1 亿元：年租金 2000×28×12÷10000 = 67.2 万元；年产值达到 1 亿元属于 B 档，3 年 30% 补贴，三年合计约 60.5 万元；设备补助按年产值 20% 估算投资、8% 补助，即 160 万元；人才安居名额 1 个。请学生把年产值调到 2 亿元以上，档位变为 A 档 50%，再点「提交测算」会出现 A 档建议和彩带；调到 5000 万元则是 C 档 15%。可以强调：政策不是“拍脑袋”，而是与企业产出贡献挂钩。',
    goal: '会用“面积、年产值”两个变量测算年租金、补贴档位、三年租金补贴、设备补助与人才名额，理解政策与产出贡献挂钩的逻辑。',
    points: [
      '年租金 = 面积 × 28 元/㎡·月 × 12 ÷ 10000（万元）；2,000 ㎡ 对应 67.2 万元/年。',
      '补贴分档：年产值 ≥2 亿元为 A 档 50%，1–2 亿元为 B 档 30%，<1 亿元为 C 档 15%，最长 3 年。',
      '设备补助按设备投资（估为年产值 20%）的 8% 计算，封顶 500 万元；人才安居名额按每亿元产值 1 个。',
      '测算为示意口径，最终以“一企一策”投资协议为准。',
    ],
    question: '如果一家企业年产值 1.5 亿元、想拿 A 档补贴，你会建议它怎么做？',
    answer: '可以建议它在首期就按 2 亿元产值规划产线与市场，或通过增资扩产、引入订单把承诺年产值提升到 2 亿元档位；同时提醒：补贴档位与履约指标绑定，承诺了就要在协议中履约，不能虚报。',
    operation: '拖动左侧“租赁面积”和“预计年产值”滑块，观察右侧五项结果实时刷新；点击「提交测算」查看档位建议，点击「重置参数」或按 R 回到 2000 ㎡ / 10000 万元；按 F 切换全屏。',
    transition: '算清了“给多少”，再来看“给什么”——下一页把 8 项政策工具分进四个政策包。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 政策工具包 · 归类挑战

function buildToolsPage(): Page {
  const p = page('inv-tools', '政策工具包 · 归类挑战', BG_SAND, { type: 'slideDown', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-tools', index: 14, kicker: '玩法闯关 · POLICY SORT', title: '政策工具包：8 项政策各归其位',
    sub: '点击下方词条，把它送进正确的政策包：普惠政策、设备技改、人才安居或金融支持；8 项全部归位即通关。', titleSize: 50,
  });

  const binSpecs = [
    { key: '1', title: '普惠政策', sub: '租金、装修、物业等普惠支持', iconName: 'home', accent: C.amberDeep, tint: '#F6E6C9', slotFill: '#FBF0DC' },
    { key: '2', title: '设备技改', sub: '设备补助与智能化改造', iconName: 'settings', accent: C.blue, tint: '#E1EEF5', slotFill: '#E6F0F6' },
    { key: '3', title: '人才安居', sub: '住房、入学与培训支持', iconName: 'users', accent: C.teal, tint: '#DDF0EC', slotFill: '#E4F3F0' },
    { key: '4', title: '金融支持', sub: '基金、贴息与融资租赁', iconName: 'chartLine', accent: C.navy, tint: '#E2E9F1', slotFill: '#E9EEF4' },
  ];
  const binX = (i: number) => 120 + i * 420;

  const itemSpecs = [
    { key: 'rent', text: '租金“三免两减半”', iconName: 'home', bin: 0, slot: 0 },
    { key: 'deco', text: '装修补贴 300 元/㎡', iconName: 'edit', bin: 0, slot: 1 },
    { key: 'equip', text: '设备投资 8% 补助', iconName: 'settings', bin: 1, slot: 0 },
    { key: 'smart', text: '智能化改造诊断', iconName: 'cpu', bin: 1, slot: 1 },
    { key: 'house', text: '人才公寓 3 年免租', iconName: 'home', bin: 2, slot: 0 },
    { key: 'school', text: '子女入学绿色通道', iconName: 'graduationCap', bin: 2, slot: 1 },
    { key: 'fund', text: '产业基金 5% 跟投', iconName: 'chartLine', bin: 3, slot: 0 },
    { key: 'loan', text: '贷款贴息 2 个百分点', iconName: 'shield', bin: 3, slot: 1 },
  ] as const;

  const slotNodes: TextNode[] = [];
  const binNodes: GroupNode[] = binSpecs.map((bin, i) => {
    const slotChildren: SceneNode[] = [];
    [0, 1].forEach((slot) => {
      const item = itemSpecs.find((it) => it.bin === i && it.slot === slot);
      if (!item) return;
      const slotNode = t({
        id: `inv-tools-slot-${item.key}`, name: `归位词条 · ${item.text}`, x: 24, y: 112 + slot * 84, width: 352, height: 74,
        text: item.text, visible: false, background: { type: 'solid', color: bin.slotFill }, radius: 16, padding: 6,
        style: { fontSize: 18.5, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle', lineHeight: 1.3 },
      });
      slotNodes.push(slotNode);
      slotChildren.push(slotNode);
    });
    return card(
      `inv-tools-bin-${bin.key}`, `政策包 · ${bin.title}`, binX(i), 282, 400, 290,
      [
        shape('rect', { id: `inv-tools-bin-bar-${bin.key}`, name: '政策包色条', x: 0, y: 22, width: 8, height: 64, radius: 4, fill: { type: 'solid', color: bin.accent } }),
        icon({ id: `inv-tools-bin-icon-${bin.key}`, name: '政策包图标', x: 24, y: 20, width: 46, height: 46, icon: bin.iconName, color: bin.accent, strokeWidth: 2.1, background: { type: 'solid', color: bin.tint }, radius: 13 }),
        t({ id: `inv-tools-bin-title-${bin.key}`, name: '政策包标题', x: 82, y: 16, width: 300, height: 40, text: bin.title, style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `inv-tools-bin-sub-${bin.key}`, name: '政策包说明', x: 24, y: 68, width: 352, height: 30, text: bin.sub, style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' } }),
        ...slotChildren,
      ],
      { radius: 24, shadow: softShadow },
    );
  });

  const poolBg = shape('roundRect', {
    id: 'inv-tools-pool-bg', name: '词条池底板', x: 120, y: 588, width: 1680, height: 252, radius: 26,
    fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const poolTitle = t({
    id: 'inv-tools-pool-title', x: 148, y: 600, width: 600, height: 40, text: '待归位工具 · 点击入包',
    style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 },
  });
  const status = t({
    id: 'inv-tools-status', x: 1050, y: 600, width: 360, height: 40, text: '已归位 {{inv_tools_done}} / 8',
    style: { fontSize: 25, fontWeight: 800, color: C.navy, align: 'right', valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'inv-tools-reset', name: '重新开始按钮', label: '重新开始', x: 1520, y: 596, width: 156, height: 46, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const chipButtons = itemSpecs.map((item, i) => btn({
    id: `inv-tools-chip-${item.key}`, name: `待归位词条 · ${item.text}`,
    x: 148 + (i % 4) * 412, y: 648 + Math.floor(i / 4) * 86, width: 388, height: 74,
    label: item.text, icon: item.iconName, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#F6F3EC', hoverBackground: '#EFE8DA', textColor: C.navy, fontSize: 20, fontWeight: 600, radius: 20, borderColor: '#CBD5E0', borderWidth: 2, paddingX: 16 },
  }));
  const slotByKey = new Map<string, string>(itemSpecs.map((item) => [item.key, `inv-tools-slot-${item.key}`] as [string, string]));
  chipButtons.forEach((chip, i) => {
    const item = itemSpecs[i];
    const slotId = slotByKey.get(item.key) ?? '';
    interact(chip, 'click', [
      act.audio('inv-asset-click', false),
      act.hide(chip.id, 'zoom'),
      act.show(slotId, 'pop'),
      act.addVar('inv_tools_done', '1'),
      act.branch(when('inv_tools_done', 'gte', '8'), [
        act.show('inv-tools-win', 'pop'),
        act.show('inv-tools-confetti', 'none'),
        act.audio('inv-asset-success', false),
      ], []),
    ]);
  });

  const winBanner = banner({
    id: 'inv-tools-win', name: '政策归类通关横幅', x: 580, y: 404, width: 760, height: 136,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '8 项政策工具全部归位！',
    body: '普惠政策托底、设备技改提效、人才安居留人、金融支持放大杠杆——四类工具组合，才是完整的招商政策包。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-tools-confetti', name: '政策归类通关彩带', x: 120, y: 282, width: 1680, height: 560,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetTools = (effectKind: 'fade' | 'none'): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_tools_done', '0'),
    act.hide('inv-tools-win', effectKind),
    act.hide('inv-tools-confetti', 'none'),
    ...slotNodes.map((slot) => act.hide(slot.id, effectKind)),
    ...chipButtons.map((chip) => act.show(chip.id, effectKind)),
  ];
  interact(resetBtn, 'click', resetTools('fade'));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = sideNav({ prefix: 'inv-tools', nextLabel: '继续：招商术语翻牌记忆', nextPageId: 'inv-terms', ctaWidth: 420 });
  const hint = t({
    id: 'inv-tools-hint', x: 720, y: 922, width: 800, height: 34, text: '点「重新开始」或按 R 可把所有词条放回词条池，重新归类。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-tools-footer', 14, '政策工具包 · 归类挑战');

  add(p, h.kicker, h.num, h.title, h.sub, ...binNodes, poolBg, poolTitle, status, resetBtn, ...chipButtons, winBanner, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetTools('none').slice(1));
  interact(p, 'keyDown', resetTools('fade'), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  binNodes.forEach((node, i) => animate(node, 'pop', { startMode: 'delay', delay: 200 + i * 70, duration: 520 }));
  animate(poolBg, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(poolTitle, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480 });
  chipButtons.forEach((chip, i) => animate(chip, 'pop', { startMode: 'delay', delay: 460 + i * 40, duration: 460 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关考“政策工具怎么分类”。上方四个政策包：普惠政策、设备技改、人才安居、金融支持；下方 8 个词条被打乱了。请学生逐个点击并说出理由：租金“三免两减半”和装修补贴 300 元/㎡ 属于普惠政策；设备投资 8% 补助与智能化改造诊断属于设备技改；人才公寓 3 年免租和子女入学绿色通道属于人才安居；产业基金 5% 跟投和贷款贴息 2 个百分点属于金融支持。每点击一个词条，它就会“飞”进对应政策包，右上角“已归位 x / 8”同步加 1；8 个全部归位触发通关横幅与彩带。可以追问：如果企业想要“设备补助 + 贷款贴息”组合，应该找园区哪个部门？引导学生说出“一企一策”服务专班。',
    goal: '能区分普惠政策、设备技改、人才安居、金融支持四大类政策工具，并把 8 项具体工具正确归类。',
    points: [
      '普惠政策：租金“三免两减半”、装修补贴 300 元/㎡。',
      '设备技改：设备投资 8% 补助、智能化改造诊断。',
      '人才安居：人才公寓 3 年免租、子女入学绿色通道。',
      '金融支持：产业基金 5% 跟投、贷款贴息 2 个百分点。',
    ],
    question: '一家刚签约的企业既想换设备，又想引 3 名工程师，应该组合哪些政策工具？',
    answer: '设备端可叠加设备投资 8% 补助与智能化改造诊断；人才端可申请人才公寓 3 年免租与子女入学绿色通道，必要时再用产业基金跟投或贷款贴息降低资金压力——组合使用才会有完整效果。',
    operation: '依次点击 8 个词条，观察它们归入四个政策包、右上角进度递增；点「重新开始」或按 R 可重置；点击「继续：招商术语翻牌记忆」进入第 15 页；按 F 切换全屏。',
    transition: '政策工具都归位了，接下来把最常挂在嘴边的 6 个招商术语翻个面、记牢它。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 招商术语翻牌记忆

function buildTermsPage(): Page {
  const p = page('inv-terms', '招商术语翻牌记忆', BG_PAPER, { type: 'push', duration: 340, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-terms', index: 15, kicker: '招商翻牌 · DEAL RECALL', title: '招商术语翻牌：六个高频词，翻面记牢',
    sub: '先读正面术语，想好含义再点击翻面核对；每翻开一张记一次，集齐 6 张触发通关。', titleSize: 52,
  });

  const counter = t({
    id: 'inv-terms-counter', x: 1200, y: 226, width: 600, height: 32, text: '已翻开 {{inv_terms_open}} / 6 张卡片',
    style: { fontSize: 20, fontWeight: 700, color: C.amberDeep, align: 'right', valign: 'middle' },
  });

  const termSpecs = [
    { key: '1', term: '亩均投资强度', hint: '提示：总投资摊到每亩土地上，是多少？', backTitle: '每亩投资强度', backBody: '项目总投资 ÷ 用地面积。园区一般要求 ≥ 300 万元/亩，是“标准地”出让的核心指标之一。', frontBg: C.navy, frontColor: C.onDark, frontAccent: C.amber, backBg: C.cream, backColor: C.ink, backAccent: C.amberDeep },
    { key: '2', term: '容积率', hint: '提示：地上建筑面积与用地面积之比？', backTitle: '容积率 = 建筑面积 ÷ 用地面积', backBody: '工业用地一般要求 ≥ 1.5；容积率越高，同样土地上能建的生产空间越多。', frontBg: C.amberDeep, frontColor: '#FFF9EE', frontAccent: '#FFF3D9', backBg: C.cream, backColor: C.ink, backAccent: C.navy },
    { key: '3', term: '标准地', hint: '提示：出让前就把哪些指标写进合同？', backTitle: '带指标出让的工业用地', backBody: '出让前明确容积率、投资强度、亩均税收、能耗与环保标准；企业按标准拿地、按标准验收。', frontBg: '#2E4868', frontColor: C.onDark, frontAccent: C.blueLight, backBg: C.cream, backColor: C.ink, backAccent: C.blue },
    { key: '4', term: '链主企业', hint: '提示：谁在产业链里带动一串配套？', backTitle: '产业链的“龙头”', backBody: '在产业链中处于核心地位、对上下游有强带动作用的企业；园区围绕链主补链强链。', frontBg: '#1F6B52', frontColor: C.onDark, frontAccent: C.amber, backBg: C.cream, backColor: C.ink, backAccent: C.green },
    { key: '5', term: '飞地经济', hint: '提示：两个地区怎么“借地发展”？', backTitle: '跨区域合作的产业模式', backBody: '发达地区与承接地共建园区、共享税收与产值；研发在中心城市、制造在飞地园区。', frontBg: '#3F5A7C', frontColor: C.onDark, frontAccent: C.amberLight, backBg: C.cream, backColor: C.ink, backAccent: C.steel },
    { key: '6', term: '达产履约', hint: '提示：签约之后按什么验收？', backTitle: '按协议约定达产、达标', backBody: '项目按投资协议约定的达产时间、产值、税收等指标履约；达标可享后续奖励，未达标需按约定整改。', frontBg: '#7A4A12', frontColor: '#FFF9EE', frontAccent: C.amberLight, backBg: C.cream, backColor: C.ink, backAccent: C.amberDeep },
  ];
  const cards = termSpecs.map((spec, i) => {
    const x = 120 + (i % 3) * 580;
    const y = i < 3 ? 280 : 536;
    const cv = flip({
      id: `inv-terms-card-${spec.key}`, name: `术语翻牌 · ${spec.term}`, x, y, width: 520, height: 238,
      radius: 24, titleSize: 27, bodySize: 18, hint: '点击卡片翻面', shadow: cardShadow,
      front: { title: spec.term, body: spec.hint, background: spec.frontBg, color: spec.frontColor, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: spec.backColor, accent: spec.backAccent },
    });
    interact(cv, 'click', [
      act.audio('inv-asset-click', false),
      act.branch(when(`inv_term_${spec.key}`, 'eq', '0'), [
        act.setVar(`inv_term_${spec.key}`, '1'),
        act.addVar('inv_terms_open', '1'),
        act.branch(when('inv_terms_open', 'gte', '6'), [
          act.show('inv-terms-win', 'pop'),
          act.show('inv-terms-confetti', 'none'),
          act.audio('inv-asset-success', false),
        ], []),
      ], []),
    ]);
    return cv;
  });

  const noteStrip = card(
    'inv-terms-note', '记忆口诀便签', 120, 792, 1680, 80,
    [
      icon({ id: 'inv-terms-note-icon', name: '口诀便签图标', x: 20, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-terms-note-text', name: '口诀便签正文', x: 78, y: 12, width: 1580, height: 56, text: '记忆口诀：亩均看强度，容积看楼面；标准地先定指标，链主带动一串；飞地共享税收，达产才兑现。', style: { fontSize: 21, fontWeight: 600, color: '#56431D', valign: 'middle', lineHeight: 1.5 } }),
    ],
    { fill: C.note, stroke: C.noteLine, radius: 22, shadow: softShadow },
  );

  const winBanner = banner({
    id: 'inv-terms-win', name: '翻牌通关横幅', x: 600, y: 350, width: 720, height: 132,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '6 张招商卡全翻开！',
    body: '亩均投资强度、容积率、标准地、链主企业、飞地经济、达产履约——这 6 个词，是读懂园区招商文件的钥匙。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-terms-confetti', name: '翻牌通关彩带', x: 120, y: 280, width: 1680, height: 500,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 36, speed: 1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const prevBtn = ghostBtn({ id: 'inv-terms-prev', name: '上一页按钮', label: '上一页', x: 120, y: 898, width: 140, height: 52, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20 });
  interact(prevBtn, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'inv-terms-cta', name: '继续：限时政策快问快答', label: '继续：限时快问快答', x: 276, y: 898, width: 360, height: 52, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(cta, 'click', [act.goto('inv-blitz')]);
  const noteToggle = ghostBtn({ id: 'inv-terms-note-toggle', name: '口诀便签显隐按钮', label: '口诀便签', x: 652, y: 898, width: 176, height: 52, icon: 'book', iconPosition: 'left', fontSize: 19 });
  interact(noteToggle, 'click', [act.audio('inv-asset-click', false), act.toggle('inv-terms-note', 'fade')]);
  animate(noteToggle, 'pop', { trigger: 'click', duration: 360 });
  const resetBtn = amberBtn({ id: 'inv-terms-reset', name: '重新抽背按钮', label: '重新抽背', x: 844, y: 898, width: 170, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  interact(resetBtn, 'click', [act.audio('inv-asset-click', false), act.resetPage()]);
  const hint = t({
    id: 'inv-terms-hint', x: 1040, y: 908, width: 760, height: 32, text: '翻卡核对招商术语；按 R 复位全部卡片，按 F 切换全屏。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-terms-footer', 15, '招商术语翻牌记忆');

  add(p, h.kicker, h.num, h.title, h.sub, counter, ...cards, noteStrip, winBanner, confetti, prevBtn, cta, noteToggle, resetBtn, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('inv_term_1', '0'), act.setVar('inv_term_2', '0'), act.setVar('inv_term_3', '0'),
    act.setVar('inv_term_4', '0'), act.setVar('inv_term_5', '0'), act.setVar('inv_term_6', '0'),
    act.setVar('inv_terms_open', '0'),
    act.hide('inv-terms-win', 'none'), act.hide('inv-terms-confetti', 'none'), act.show('inv-terms-note', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('inv-terms-win', 'fade')]);

  animateHeader(h);
  animate(counter, 'fadeIn', { startMode: 'delay', delay: 180 });
  cards.forEach((cv, i) => animate(cv, 'card-flip', { startMode: 'delay', delay: 200 + i * 65, duration: 700 }));
  animate(noteStrip, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 850 });
  animate(noteToggle, 'riseIn', { startMode: 'delay', delay: 900 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 950 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 980 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用六张翻转卡片做术语抽背。先请学生只看正面，把答案说给同桌听，再点击翻面核对：① 亩均投资强度——总投资除以用地面积，园区一般要求不低于 300 万元/亩；② 容积率——地上建筑面积除以用地面积，工业用地一般要求不低于 1.5；③ 标准地——出让前就明确容积率、投资强度、亩均税收、能耗与环保指标；④ 链主企业——产业链中带动力强的龙头；⑤ 飞地经济——跨区域共建园区、共享税收与产值；⑥ 达产履约——按投资协议约定的达产时间与产值税收指标验收。每翻开一张，“已翻开 x / 6 张卡片”会加 1，集齐 6 张触发通关横幅与彩带。最后点「口诀便签」齐读记忆口诀，按 R 可以重新抽背。',
    goal: '通过“先想后翻”的记忆翻牌，掌握亩均投资强度、容积率、标准地、链主企业、飞地经济、达产履约 6 个高频招商术语。',
    points: [
      '亩均投资强度 = 总投资 ÷ 用地面积，常见门槛 ≥ 300 万元/亩。',
      '容积率 = 地上建筑面积 ÷ 用地面积，工业用地一般 ≥ 1.5。',
      '标准地是“带指标出让、按标准验收”的工业用地；达产履约是签约后的验收机制。',
      '链主企业是产业链龙头；飞地经济强调跨区域共建、共享税收与产值。',
    ],
    question: '为什么园区宁愿把地“留白”，也不愿意把地低价出让给投资强度低的项目？',
    answer: '土地指标有限，低价出让低强度项目会锁定未来多年的产出上限；留白或提高门槛，才能把稀缺空间留给亩均税收高、带动能力强的项目，这也是“标准地”和亩均论英雄的初衷。',
    operation: '点击任意卡片翻面查看答案，每张卡片只计一次“已翻开”；点击「口诀便签」显示或收起口诀；点击「重新抽背」或按 R 复位全部卡片；按 F 切换全屏。',
    transition: '术语记牢了，来一场 60 秒的限时政策快问快答，检验反应速度与准确率。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 限时政策快问快答

function buildBlitzPage(): Page {
  const p = page('inv-blitz', '限时政策快问快答', BG_COOL, { type: 'zoom', duration: 380, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-blitz', index: 16, kicker: '限时挑战 · POLICY BLITZ', title: '限时政策快问快答：60 秒答对 3 题',
    sub: '点击右侧计时器开始 60 秒倒计时；每题三选一，点击即提交，答对得 1 分并自动进入下一题。', titleSize: 50,
  });

  const roundSpecs = [
    { key: '1', label: '第 1 题 · 政策常识', question: '园区租金补贴的档位，通常与下列哪项挂钩？', options: ['A. 年产值、亩均税收等产出贡献', 'B. 企业员工的人数与年龄', 'C. 厂房装修的豪华程度'], correct: 0 },
    { key: '2', label: '第 2 题 · 落地流程', question: '企业签订投资协议后，通常先完成哪一步才能合法开工？', options: ['A. 先开工，手续以后再补', 'B. 办理项目备案（立项）与用地手续', 'C. 只要签了合同就能立即开工'], correct: 1 },
    { key: '3', label: '第 3 题 · 标准地', question: '园区“标准地”出让最核心的特点是什么？', options: ['A. 先低价出让，事后再补指标', 'B. 不限制产业类型与环保要求', 'C. 出让前明确投资强度、亩均税收等指标'], correct: 2 },
  ];

  const advance = (roundIdx: number, correct: boolean): Action[] => {
    const actions: Action[] = [];
    if (correct) actions.push(act.addVar('inv_blitz_score', '1'));
    actions.push(act.addVar('inv_blitz_round', '1'));
    if (roundIdx < 3) {
      actions.push(act.hide(`inv-blitz-round-${roundIdx}`, 'fade'));
      actions.push(act.show(`inv-blitz-round-${roundIdx + 1}`, 'rise'));
    } else {
      actions.push(act.hide('inv-blitz-round-3', 'fade'));
      actions.push(act.show('inv-blitz-result', 'pop'));
      if (correct) {
        actions.push(act.branch(when('inv_blitz_score', 'gte', '3'), [
          act.show('inv-blitz-win', 'pop'),
          act.show('inv-blitz-confetti', 'none'),
          act.audio('inv-asset-success', false),
        ], []));
      }
    }
    return actions;
  };

  const roundCards = roundSpecs.map((spec, i) => {
    const roundIdx = i + 1;
    const children: SceneNode[] = [
      icon({ id: `inv-blitz-r${roundIdx}-badge-icon`, name: '题目标签图标', x: 30, y: 24, width: 36, height: 36, icon: 'help', color: C.navy, strokeWidth: 2.1 }),
      t({ id: `inv-blitz-r${roundIdx}-label`, name: `第 ${roundIdx} 题标签`, x: 74, y: 22, width: 420, height: 40, text: spec.label, style: { fontSize: 21, fontWeight: 700, color: C.amberDeep, valign: 'middle', letterSpacing: 1 } }),
      t({ id: `inv-blitz-r${roundIdx}-q`, name: `第 ${roundIdx} 题题干`, x: 32, y: 78, width: 916, height: 96, text: spec.question, style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 800, color: C.navy, lineHeight: 1.45, wrap: true } }),
    ];
    spec.options.forEach((label, j) => {
      const optBtn = btn({
        id: `inv-blitz-r${roundIdx}-opt-${j + 1}`, name: `第 ${roundIdx} 题选项 ${String.fromCharCode(65 + j)}`,
        x: 32, y: 196 + j * 94, width: 916, height: 76, label, icon: '', hoverEffect: 'lift',
        style: { background: '#F7F4ED', hoverBackground: '#EFE7D8', textColor: C.navy, fontSize: 22, fontWeight: 600, radius: 20, borderColor: '#C9D2DD', borderWidth: 2, paddingX: 24 },
      });
      const correct = j === spec.correct;
      const actions: Action[] = correct
        ? [act.audio('inv-asset-click', false), ...advance(roundIdx, true)]
        : [act.audio('inv-asset-click', false), act.show('inv-blitz-toast', 'pop'), act.wait(1000), act.hide('inv-blitz-toast', 'fade'), ...advance(roundIdx, false)];
      interact(optBtn, 'click', actions);
      animate(optBtn, 'pop', { trigger: 'click', duration: 320 });
      children.push(optBtn);
    });
    children.push(t({ id: `inv-blitz-r${roundIdx}-tip`, name: `第 ${roundIdx} 题提示`, x: 32, y: 492, width: 916, height: 34, text: '点击任一选项提交本题；答对 +1 分，答错会弹出提醒并自动进入下一题。', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }));
    return card(`inv-blitz-round-${roundIdx}`, `第 ${roundIdx} 题卡片`, 120, 282, 980, 560, children, { visible: roundIdx === 1, radius: 28 });
  });

  const blitzTimer = timer({
    id: 'inv-blitz-timer', name: '60 秒快问快答倒计时', x: 1140, y: 282, width: 320, height: 170,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！可继续作答',
    style: { color: C.navy, bg: C.cream, borderColor: C.rule, accent: C.amberDeep, fontSize: 46, radius: 24 }, shadow: cardShadow,
  });

  const scoreCard = card(
    'inv-blitz-score', '得分卡', 1480, 282, 320, 170,
    [
      icon({ id: 'inv-blitz-score-icon', name: '得分卡图标', x: 20, y: 16, width: 40, height: 40, icon: 'target', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 12 }),
      t({ id: 'inv-blitz-score-title', name: '得分卡标题', x: 68, y: 16, width: 220, height: 38, text: '当前得分', style: { fontSize: 20, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'inv-blitz-score-value', name: '得分动态数值', x: 20, y: 60, width: 280, height: 60, text: '{{inv_blitz_score}} / 3', style: { fontFamily: SERIF_FONT, fontSize: 44, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-blitz-score-state', name: '答题进度动态提示', x: 20, y: 124, width: 280, height: 30, text: `{{ inv_blitz_round > 3 ? '本轮结束，可重新挑战' : inv_blitz_round == 2 ? '正在作答：第 2 / 3 题' : inv_blitz_round == 3 ? '正在作答：第 3 / 3 题' : '正在作答：第 1 / 3 题' }}`, style: { fontSize: 16, fontWeight: 600, color: C.amberDeep, valign: 'middle' } }),
    ],
    { radius: 24, shadow: cardShadow },
  );

  const rulesCard = card(
    'inv-blitz-rules', '答题规则卡', 1140, 472, 660, 198,
    [
      icon({ id: 'inv-blitz-rules-icon', name: '规则卡图标', x: 22, y: 16, width: 42, height: 42, icon: 'list', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-blitz-rules-title', name: '规则卡标题', x: 74, y: 14, width: 380, height: 40, text: '答题规则', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-blitz-rules-body', name: '规则卡正文', x: 24, y: 64, width: 612, height: 120, text: '① 每题三选一，点击即提交并自动进入下一题；\n② 答对 +1 分，答错弹出提醒、不扣分；\n③ 60 秒倒计时可随时开始，结束后仍可继续作答并复盘。', style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const resultCard = group(
    [
      shape('roundRect', { id: 'inv-blitz-result-bg', name: '结果卡底板', x: 0, y: 0, width: 660, height: 146, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ id: 'inv-blitz-result-icon', name: '结果卡图标', x: 20, y: 20, width: 44, height: 44, icon: 'trophy', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-blitz-result-title', name: '结果卡标题', x: 76, y: 12, width: 240, height: 34, text: '本轮结果', style: { fontSize: 20, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-blitz-result-score', name: '结果卡得分', x: 76, y: 50, width: 240, height: 66, text: '得分 {{inv_blitz_score}} / 3', style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-blitz-result-msg', name: '结果卡评语', x: 336, y: 26, width: 304, height: 100, text: `{{ inv_blitz_score == 3 ? '三题全对，政策快问快答满分通关！' : inv_blitz_score == 2 ? '答对 2 题，再复盘一下错题就更稳了。' : '别着急，看懂解析后点「重新挑战」再刷一遍。' }}`, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { id: 'inv-blitz-result', name: '本轮结果卡（初始隐藏）', x: 1140, y: 690, width: 660, height: 146, visible: false },
  );

  const wrongToast = group(
    [
      shape('roundRect', { id: 'inv-blitz-toast-bg', name: '答错提醒底板', x: 0, y: 0, width: 620, height: 80, radius: 22, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'inv-blitz-toast-icon', name: '答错提醒图标', x: 18, y: 18, width: 44, height: 44, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2 }),
      t({ id: 'inv-blitz-toast-text', name: '答错提醒文字', x: 76, y: 14, width: 526, height: 52, text: '答错了：想想这项政策最看重企业的什么贡献？', style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'inv-blitz-toast', name: '答错提醒条（临时出现）', x: 330, y: 640, width: 620, height: 80, visible: false },
  );

  const winBanner = banner({
    id: 'inv-blitz-win', name: '快问快答满分横幅', x: 330, y: 386, width: 760, height: 136,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '三题全对，满分通关！',
    body: '补贴挂钩产出贡献、签约后先备案立项、标准地带指标出让——三条政策常识，你已经脱口而出。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-blitz-confetti', name: '快问快答通关彩带', x: 120, y: 282, width: 980, height: 560,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetBtn = amberBtn({ id: 'inv-blitz-reset', name: '重新挑战按钮', label: '重新挑战', x: 1140, y: 846, width: 200, height: 48, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('inv-asset-click', false), act.resetPage()]);
  const resetHint = t({
    id: 'inv-blitz-reset-hint', x: 1356, y: 852, width: 440, height: 36, text: '按 R 也可重新开始本轮答题。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = sideNav({ prefix: 'inv-blitz', nextLabel: '继续：第五站 落地服务', nextPageId: 'inv-chservice', ctaWidth: 410 });
  const hint = t({
    id: 'inv-blitz-hint', x: 700, y: 922, width: 760, height: 34, text: '点击右侧计时器开始 60 秒倒计时；答完 3 题后可点「重新挑战」再刷一遍。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-blitz-footer', 16, '限时政策快问快答');

  add(p, h.kicker, h.num, h.title, h.sub, ...roundCards, blitzTimer, scoreCard, rulesCard, resultCard, wrongToast, winBanner, confetti, resetBtn, resetHint, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('inv_blitz_round', '1'),
    act.setVar('inv_blitz_score', '0'),
    act.show('inv-blitz-round-1', 'none'),
    act.hide('inv-blitz-round-2', 'none'),
    act.hide('inv-blitz-round-3', 'none'),
    act.hide('inv-blitz-result', 'none'),
    act.hide('inv-blitz-toast', 'none'),
    act.hide('inv-blitz-win', 'none'),
    act.hide('inv-blitz-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(roundCards[0], 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(blitzTimer, 'zoomIn', { startMode: 'delay', delay: 240, duration: 560 });
  animate(scoreCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(rulesCard, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来一场限时快问快答。先请一位同学点击右侧计时器，开始 60 秒倒计时，其他同学可以一起喊答案。第 1 题：园区租金补贴的档位与什么挂钩？正确答案是 A——年产值、亩均税收等产出贡献。第 2 题：签约后先做什么才能合法开工？正确答案是 B——办理项目备案（立项）与用地手续，不能未批先建。第 3 题：标准地最核心的特点？正确答案是 C——出让前明确投资强度、亩均税收等指标。每题点击选项即提交，答对加 1 分并自动进入下一题，答错会弹出提醒但不扣分；三题全对会触发满分横幅和彩带。结束后右侧“本轮结果”会显示得分与评语，可以点「重新挑战」或按 R 再来一轮。',
    goal: '在限时压力下快速判断三条核心政策常识：补贴挂钩产出贡献、签约后先备案立项、标准地带指标出让。',
    points: [
      '租金补贴档位与年产值、亩均税收等产出贡献挂钩。',
      '签约后先办理项目备案（立项）与用地手续，未批先建属于违法违规。',
      '标准地在出让前就明确投资强度、亩均税收、容积率、能耗与环保指标。',
      '每题三选一，答对 +1 分，答错不扣分但会提示并进入下一题。',
    ],
    question: '为什么“未批先建”看起来快，实际风险更大？',
    answer: '未批先建可能被责令停工整改、罚款，甚至影响企业信用与后续审批；合规的并联审批能把备案、环评、能评等环节并行推进，反而在整体上更快、更稳。',
    operation: '点击右侧计时器开始或暂停 60 秒倒计时；点击题目中的 A / B / C 选项提交答案；答完 3 题查看右侧结果卡，点「重新挑战」或按 R 重新开始；按 F 切换全屏。',
    transition: '政策快问快答过关，接下来进入第五站“落地服务”：签约之后，园区怎样陪企业跑完全程？',
  });
  return p;
}

// ---------------------------------------------------------------- 17 章节 05 · 落地服务

function buildChapterServicePage(): Page {
  return buildChapterPage({
    prefix: 'chservice', index: 17, chapterNo: '05', kicker: 'CHAPTER 05 · 落地服务',
    title: '落地服务', subtitle: '签约、建设、投产全周期陪跑',
    desc: '签约只是开始。项目研判、选址看地、政策洽谈、备案开工、竣工投产——把每个节点跑顺，才有“180 天投产”的园区速度。',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 按正确顺序连点 6 个招商落地里程碑；\n② 拖动排序 6 步入驻流程，理清先后；\n③ 走进 180 天投产案例，完成一次谈判情景决策。',
    decoIcon: 'users', accIcon: 'clock',
    highlights: [
      { label: '流程连点', color: C.amber, tip: '正确顺序：项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工。' },
      { label: '入驻排序', color: C.blueLight, tip: '把“项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工”拖成一条线。' },
      { label: '情景决策', color: C.amberLight, tip: '三轮招商谈判情景：守住政策底线、按投资强度分期供地、用标准地 + 并联审批兑现开工承诺。' },
    ],
    ctaLabel: '开始闯关：流程连点', ctaTarget: 'inv-process', skipLabel: '直接看落地案例', skipTarget: 'inv-case',
    hint: '点击三个关键词热点先看要点，再选择一条路线出发。', footerLabel: '第五站 · 落地服务（章节过场）',
  });
}

// ---------------------------------------------------------------- 18 签约落地流程连点解锁

function buildProcessPage(): Page {
  const p = page('inv-process', '签约落地流程连点解锁', BG_SAND, { type: 'circle', duration: 500, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-process', index: 18, kicker: '玩法闯关 · PROCESS UNLOCK', title: '签约落地流程：按顺序点亮 6 个里程碑',
    sub: '流程被打乱了顺序！从“项目研判”开始，依次点击正确的下一环节；点对亮灯，点错摇晃并给出提醒。', titleSize: 50,
  });

  const bandBg = shape('roundRect', {
    id: 'inv-process-band', name: '招商落地流程带底板', x: 120, y: 282, width: 1680, height: 262, radius: 28,
    fill: { type: 'linear', color: '#F8F4EC', color2: '#EFE7D9', angle: 160, opacity: 1 },
    stroke: { color: '#D9D0BF', width: 2 }, shadow: cardShadow,
  });
  const bandTitle = t({
    id: 'inv-process-band-title', x: 150, y: 298, width: 800, height: 34, text: '招商落地流程带 · 点击正确的下一环节',
    style: { fontSize: 20, fontWeight: 700, color: C.amberDeep, valign: 'middle' },
  });

  const steps = [
    { stepIndex: 0, label: '项目研判', iconName: 'search' },
    { stepIndex: 1, label: '选址看地', iconName: 'target' },
    { stepIndex: 2, label: '政策洽谈', iconName: 'briefcase' },
    { stepIndex: 3, label: '正式签约', iconName: 'edit' },
    { stepIndex: 4, label: '备案立项', iconName: 'file' },
    { stepIndex: 5, label: '拿地开工', iconName: 'rocket' },
  ];
  // 打乱后的工位顺序：slot → 正确步骤序号（0 起）
  const slotOrder = [3, 0, 4, 2, 5, 1];
  const stationButtons: ButtonNode[] = [];
  const checkTexts: TextNode[] = [];
  slotOrder.forEach((stepIndex, slot) => {
    const step = steps[stepIndex];
    const x = 150 + slot * 272;
    const stationBtn = btn({
      id: `inv-process-station-${slot + 1}`, name: `流程工位 · ${step.label}`, x, y: 354, width: 250, height: 86,
      label: step.label, icon: step.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: C.cream, hoverBackground: '#EFE7D8', textColor: C.navy, fontSize: 22, fontWeight: 700, radius: 22, borderColor: '#C9D2DD', borderWidth: 2, paddingX: 14 },
    });
    const checkText = t({
      id: `inv-process-check-${slot + 1}`, name: `工位状态 · ${step.label}`, x, y: 452, width: 250, height: 32, text: '✓ 已办结', visible: false,
      style: { fontSize: 19, fontWeight: 700, color: C.green, align: 'center', valign: 'middle' },
    });
    stationButtons.push(stationBtn);
    checkTexts.push(checkText);
  });

  const progressCard = card(
    'inv-process-progress', '办理进度卡', 120, 574, 820, 304,
    [
      icon({ id: 'inv-process-progress-icon', name: '进度卡图标', x: 26, y: 18, width: 46, height: 46, icon: 'target', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 14 }),
      t({ id: 'inv-process-progress-title', name: '进度卡标题', x: 84, y: 16, width: 500, height: 42, text: '办理进度', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-process-progress-value', name: '办理进度动态数值', x: 30, y: 66, width: 760, height: 70, text: '办理进度：{{inv_proc_step}} / 6', style: { fontFamily: SERIF_FONT, fontSize: 44, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-process-progress-guide', name: '当前步骤动态指引', x: 30, y: 140, width: 760, height: 68, text: `{{ inv_proc_step == '0' ? '第一步：先判断项目是否符合园区产业方向与投资强度要求。' : inv_proc_step == '1' ? '第二步：带着工艺参数选址看地，匹配标准厂房或定制地块。' : inv_proc_step == '2' ? '第三步：谈政策——租金、设备、人才条款一次说清。' : inv_proc_step == '3' ? '第四步：正式签约，投资协议写明投资强度与达产年限。' : inv_proc_step == '4' ? '第五步：备案立项，环评能评并联办理。' : inv_proc_step == '5' ? '第六步：拿地开工，交地即发证、施工许可快速办结。' : '六步全部办结！项目正式进入建设阶段，园区服务专班继续陪跑。' }}`, style: { fontSize: 20, fontWeight: 600, color: C.amberDeep, valign: 'middle', lineHeight: 1.5, wrap: true } }),
      t({ id: 'inv-process-progress-hint', name: '进度卡说明', x: 30, y: 228, width: 760, height: 56, text: '点对一步，工位下方出现“✓ 已办结”并播放提示音；点错会摇晃提醒并计入“点错 {{inv_proc_miss}} 次”。', style: { fontSize: 17, color: C.muted, lineHeight: 1.5, wrap: true } }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const ruleCard = card(
    'inv-process-rule', '流程口诀卡', 980, 574, 820, 304,
    [
      icon({ id: 'inv-process-rule-icon', name: '流程口诀图标', x: 24, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-process-rule-title', name: '流程口诀标题', x: 80, y: 16, width: 520, height: 42, text: '流程口诀 · 先研判，后签约，再开工', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-process-rule-body', name: '流程口诀正文', x: 26, y: 70, width: 760, height: 208, text: '① 项目研判：看产业方向、投资强度与亩均税收；\n② 选址看地：先看工艺参数，再匹配载体；\n③ 政策洽谈：守住底线，用政策包置换诉求；\n④ 正式签约：投资协议约定投资强度与达产年限；\n⑤ 备案立项：发改备案 + 环评能评并联；\n⑥ 拿地开工：交地即发证，施工许可 3 个工作日办结。', style: { fontSize: 18.5, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
      hotspot({ id: 'inv-process-rule-hs', name: '热点 · 为什么不能先开工', x: 750, y: 16, width: 44, height: 44, label: '为什么？', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '未批先建属于违法违规行为，可能面临停工整改、罚款与信用惩戒；把备案、环评、能评并联推进，才能既合规又快速。' }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const wrongToast = group(
    [
      shape('roundRect', { id: 'inv-process-toast-bg', name: '点错提醒底板', x: 0, y: 0, width: 600, height: 80, radius: 22, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'inv-process-toast-icon', name: '点错提醒图标', x: 18, y: 18, width: 44, height: 44, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2 }),
      t({ id: 'inv-process-toast-text', name: '点错提醒文字', x: 76, y: 14, width: 506, height: 52, text: '这一步还早，先研判再签约！', style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'inv-process-toast', name: '点错提醒条（临时出现）', x: 560, y: 470, width: 600, height: 80, visible: false },
  );

  const winBanner = banner({
    id: 'inv-process-win', name: '流程通关横幅', x: 540, y: 398, width: 840, height: 132,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '六个里程碑全部点亮！',
    body: '项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工，园区服务专班将陪跑到底。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-process-confetti', name: '流程通关彩带', x: 120, y: 282, width: 1680, height: 590,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  stationButtons.forEach((stationBtn, slot) => {
    const stepIndex = slotOrder[slot];
    const popClip = animate(stationBtn, 'pop', { trigger: 'manual', duration: 360 });
    const shakeClip = animate(stationBtn, 'shake', { trigger: 'manual', duration: 520 });
    interact(stationBtn, 'click', [
      act.branch(when('inv_proc_step', 'eq', String(stepIndex)), [
        act.addVar('inv_proc_step', '1'),
        act.play(stationBtn.id, popClip.id),
        act.show(checkTexts[slot].id, 'pop'),
        act.audio('inv-asset-click', false),
        act.branch(when('inv_proc_step', 'gte', '6'), [
          act.show('inv-process-win', 'pop'),
          act.show('inv-process-confetti', 'none'),
          act.audio('inv-asset-success', false),
        ], []),
      ], [
        act.branch(when('inv_proc_step', 'lt', '6'), [
          act.addVar('inv_proc_miss', '1'),
          act.play(stationBtn.id, shakeClip.id),
          act.audio('inv-asset-click', false),
          act.show('inv-process-toast', 'pop'),
          act.wait(1050),
          act.hide('inv-process-toast', 'fade'),
        ], [
          act.play(stationBtn.id, shakeClip.id),
        ]),
      ]),
    ]);
  });

  const resetProcess = (effectKind: 'fade' | 'none'): Action[] => [
    act.setVar('inv_proc_step', '0'),
    act.setVar('inv_proc_miss', '0'),
    ...checkTexts.map((item) => act.hide(item.id, effectKind)),
    act.hide('inv-process-win', effectKind),
    act.hide('inv-process-toast', effectKind),
    act.hide('inv-process-confetti', 'none'),
  ];
  const resetBtn = amberBtn({ id: 'inv-process-reset', name: '重新开始按钮', label: '重新开始', x: 276, y: 908, width: 176, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('inv-asset-click', false), ...resetProcess('fade')]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const prevBtn = ghostBtn({ id: 'inv-process-prev', name: '上一页按钮', label: '上一页', x: 120, y: 908, width: 140, height: 54, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20 });
  interact(prevBtn, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'inv-process-cta', name: '继续：入驻流程拖拽排序', label: '继续：入驻流程排序', x: 468, y: 908, width: 370, height: 54, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(cta, 'click', [act.goto('inv-sort')]);
  const hint = t({
    id: 'inv-process-hint', x: 864, y: 922, width: 700, height: 34, text: '按正确顺序点击 6 个工位；点「重新开始」或按 R 清空进度重来。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-process-footer', 18, '签约落地流程连点解锁');

  add(p, h.kicker, h.num, h.title, h.sub, bandBg, bandTitle, ...stationButtons, ...checkTexts, progressCard, ruleCard, wrongToast, winBanner, confetti, prevBtn, resetBtn, cta, hint, footer);

  interact(p, 'pageEnter', resetProcess('none'));
  interact(p, 'keyDown', [act.audio('inv-asset-click', false), ...resetProcess('fade')], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(bandBg, 'zoomIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(bandTitle, 'fadeIn', { startMode: 'delay', delay: 360 });
  stationButtons.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 380 + i * 55, duration: 520 }));
  animate(progressCard, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(ruleCard, 'slideInRight', { startMode: 'delay', delay: 480, duration: 600 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 960 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关考“流程顺序”。流程带上的 6 个工位被打乱了，请学生找出第一步：项目研判——先看产业方向、投资强度与亩均税收；然后依次点亮：② 选址看地、③ 政策洽谈、④ 正式签约、⑤ 备案立项、⑥ 拿地开工。每点对一步，工位下方出现“✓ 已办结”，左下“办理进度 x / 6”同步加 1，并显示下一步指引；点错了工位会摇晃，弹出“这一步还早，先研判再签约”，并记录点错次数。可以故意先点“拿地开工”，让学生体会“没签约、没备案，地是拿不到的”。六步全部办结触发通关横幅与彩带。要重玩可以点「重新开始」或按 R 键。',
    goal: '通过顺序连点掌握招商落地 6 个里程碑的先后逻辑，理解“先研判、后签约、再开工”的合规流程。',
    points: [
      '正确顺序：项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工。',
      '项目研判看产业方向、投资强度与亩均税收；选址看地先看工艺参数。',
      '签约后先备案立项（发改备案 + 环评能评并联），再拿地开工。',
      '点对会点亮“已办结”并推进进度，点错会摇晃提醒并记录点错次数。',
    ],
    question: '为什么“备案立项”必须在“拿地开工”之前？',
    answer: '备案立项是项目合法合规的前提：没有立项备案、环评能评等手续就开工属于未批先建，会被责令整改甚至处罚；完成备案后再办理交地、施工许可，才能合法、快速开工。',
    operation: '按正确顺序依次点击 6 个工位按钮；点错会摇晃并短暂弹出提醒；点「重新开始」或按 R 清空进度；点「继续：入驻流程排序」进入第 19 页；按 F 切换全屏。',
    transition: '流程顺序理清了，下一页用拖拽排序把入驻流程再排一遍，看看你是否真的记住了先后关系。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 入驻流程拖拽排序

function buildSortPage(): Page {
  const p = page('inv-sort', '入驻流程拖拽排序', BG_PAPER, { type: 'blinds', duration: 440, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-sort', index: 19, kicker: '互动练习 · ONBOARDING ORDER', title: '入驻流程拖拽排序：把 6 步排成一条线',
    sub: '按住左侧条目拖动调整顺序，把企业入驻流程按先后排好，再点卡片内的“检查”按钮判定；全部正确即可得分。', titleSize: 50,
  });

  const sortNode = sortable({
    id: 'inv-sort-order', name: '企业入驻流程拖拽排序', x: 120, y: 282, width: 900, height: 600,
    prompt: '排序：把企业入驻流程按先后顺序拖好',
    items: [
      { id: 'inv-sort-item-1', text: '项目研判：评估产业方向与投资强度' },
      { id: 'inv-sort-item-2', text: '选址看地：匹配标准厂房或定制地块' },
      { id: 'inv-sort-item-3', text: '政策洽谈：商定租金、设备与人才条款' },
      { id: 'inv-sort-item-4', text: '正式签约：签订投资协议与履约条款' },
      { id: 'inv-sort-item-5', text: '备案立项：发改备案、环评能评' },
      { id: 'inv-sort-item-6', text: '拿地开工：交地发证、办理施工许可' },
    ],
    correctOrder: ['inv-sort-item-1', 'inv-sort-item-2', 'inv-sort-item-3', 'inv-sort-item-4', 'inv-sort-item-5', 'inv-sort-item-6'],
    orientation: 'vertical', shuffle: true, variableName: 'inv_sort_order',
    explanation: '企业入驻六步：项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工；记住“先研判、再选址、谈政策、签协议、办备案、快开工”。',
    correctText: '先后次序全对！六步入驻流程一气呵成。',
    wrongText: '顺序还不对，记住“先研判、后签约、再开工”。',
    style: {
      promptColor: C.navy, itemBg: C.cream, itemBorder: '#C9D2DD', itemTextColor: C.navy, activeBg: '#FBF0DC',
      activeBorder: C.amberDeep, correctColor: C.green, wrongColor: C.coral, accent: C.amberDeep, fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const flowCard = card(
    'inv-sort-flow', '六步入驻流程速览卡', 1060, 282, 740, 300,
    [
      icon({ id: 'inv-sort-flow-icon', name: '流程速览图标', x: 24, y: 16, width: 42, height: 42, icon: 'list', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-sort-flow-title', name: '流程速览标题', x: 76, y: 14, width: 460, height: 40, text: '六步入驻流程速览', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      ...[0, 1, 2, 3, 4, 5].map((i) => t({
        id: `inv-sort-flow-num-${i + 1}`, name: `流程序号 ${i + 1}`, x: 26 + (i % 2) * 356, y: 78 + Math.floor(i / 2) * 68, width: 52, height: 44,
        text: `0${i + 1}`, background: { type: 'solid', color: i % 2 === 0 ? '#F6E6C9' : '#E1EEF5' }, radius: 12, padding: 4,
        style: { fontSize: 20, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' },
      })),
      ...[0, 1, 2, 3, 4, 5].map((i) => t({
        id: `inv-sort-flow-text-${i + 1}`, name: `流程步骤 ${i + 1}`, x: 90 + (i % 2) * 356, y: 78 + Math.floor(i / 2) * 68, width: 270, height: 44,
        text: ['项目研判', '选址看地', '政策洽谈', '正式签约', '备案立项', '拿地开工'][i] + ' · ' + ['看方向与强度', '匹配载体', '谈政策条款', '签投资协议', '备案与环评', '拿地即开工'][i],
        style: { fontSize: 17, fontWeight: 600, color: C.ink, valign: 'middle' },
      })),
      hotspot({ id: 'inv-sort-flow-hs', name: '热点 · 为什么要排序', x: 668, y: 14, width: 44, height: 44, label: '为什么？', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '顺序背后是合规逻辑：没有项目研判就没有政策依据，没有签约就不能备案，没有备案与施工许可就不能合法开工。' }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const serviceCard = card(
    'inv-sort-service', '服务专班卡', 1060, 606, 740, 276,
    [
      icon({ id: 'inv-sort-service-icon', name: '服务专班图标', x: 24, y: 18, width: 44, height: 44, icon: 'users', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DDF0EC' }, radius: 13 }),
      t({ id: 'inv-sort-service-title', name: '服务专班标题', x: 80, y: 16, width: 460, height: 40, text: '一企一策 · 服务专班', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-sort-service-body', name: '服务专班正文', x: 26, y: 72, width: 688, height: 110, text: '园区为每个签约项目配备服务专员：前期帮办备案、中期协调水电气网、后期协助招工与政策兑现；重大项目由链长挂钩联系，问题清单周周清、件件有回音。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      ...[0, 1, 2].map((i) => t({
        id: `inv-sort-service-chip-${i + 1}`, name: `服务标签 ${i + 1}`, x: 26 + i * 226, y: 204, width: 208, height: 46,
        text: ['帮办代办', '要素保障', '政策兑现'][i], background: { type: 'solid', color: ['#F6E6C9', '#DDF0EC', '#E1EEF5'][i] }, radius: 23, padding: 4,
        style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' },
      })),
      hotspot({ id: 'inv-sort-service-hs', name: '热点 · 服务专员做什么', x: 668, y: 16, width: 44, height: 44, label: '做什么', labelColor: C.navy, labelPosition: 'left', color: C.teal, pulse: true, tipWidth: 320, tip: '服务专员是企业的“园区接口人”：带着企业跑审批、协调水电气网接入、对接招工与培训、提醒政策申报节点，直至项目投产。' }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-sort', nextLabel: '继续：180 天投产案例', nextPageId: 'inv-case', ctaWidth: 390 });
  const hint = t({
    id: 'inv-sort-hint', x: 700, y: 922, width: 800, height: 34, text: '拖动条目调整顺序后点击检查；按 R 可复位重排。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-sort-footer', 19, '入驻流程拖拽排序');

  add(p, h.kicker, h.num, h.title, h.sub, sortNode, flowCard, serviceCard, prev, cta, hint, footer);

  animateHeader(h);
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(flowCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(serviceCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页用拖拽排序再练一次“先后关系”。学生按住左侧六个条目拖动，把它们排成：① 项目研判——评估产业方向与投资强度；② 选址看地——匹配标准厂房或定制地块；③ 政策洽谈——商定租金、设备与人才条款；④ 正式签约——签订投资协议与履约条款；⑤ 备案立项——发改备案、环评能评；⑥ 拿地开工——交地发证、办理施工许可。排好后点卡片里的检查按钮，全部正确即可得分，错误会提示从“先研判、后签约、再开工”想。右侧速览卡可以对照，服务专班卡说明园区如何“一企一策”陪跑。可以追问：为什么把“政策洽谈”放在“正式签约”之前？因为谈清楚再写进协议，避免签约后扯皮。',
    goal: '能独立排出企业入驻的六步流程，并解释每一步的前置条件与园区服务专员在其中的作用。',
    points: [
      '顺序：项目研判 → 选址看地 → 政策洽谈 → 正式签约 → 备案立项 → 拿地开工。',
      '项目研判与选址看地决定项目“能不能来、落在哪”；政策洽谈决定“怎么支持”。',
      '签约后才可备案，备案后才能办理施工许可，合规链条不能颠倒。',
      '服务专班提供帮办代办、要素保障与政策兑现三类服务。',
    ],
    question: '如果企业要求“先签框架协议、再补项目研判”，你会怎么安排？',
    answer: '可以签意向性框架协议锁定沟通，但正式投资协议必须建立在项目研判与选址匹配的基础上；否则投资强度、亩均税收、载体参数都无法约定，后续履约与政策兑现没有依据。',
    operation: '按住左侧条目上下拖动调整顺序；点击排序卡片内的检查按钮判定；点击右侧速览卡与服务专班卡上的热点看说明；按 R 复位重排，按 F 切换全屏。',
    transition: '流程排顺了，下一页走进一个真实案例：这家企业为什么能在 180 天内从签约走到投产？',
  });
  return p;
}

// ---------------------------------------------------------------- 20 落地案例 · 180 天投产

function buildCasePage(): Page {
  const p = page('inv-case', '落地案例 · 180 天投产', BG_COOL, { type: 'slideLeft', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-case', index: 20, kicker: '行业案例 · 180-DAY CASE', title: '落地案例：从签约到投产的 180 天',
    sub: '某新能源装备企业落户园区：点击左侧 5 个里程碑看当天发生了什么，再读表格与答题卡，找出“园区速度”的秘诀。', titleSize: 50,
  });

  const caseStepper = stepper({
    id: 'inv-case-stepper', name: '案例里程碑步骤条', x: 120, y: 282, width: 1680, height: 150,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'inv_case_step',
    steps: [
      { id: 'inv-case-step-1', title: '第 0 天 · 签约', desc: '投资协议约定投资强度与达产年限', icon: 'edit' },
      { id: 'inv-case-step-2', title: '第 15 天 · 备案', desc: '发改备案、环评能评并联办理', icon: 'file' },
      { id: 'inv-case-step-3', title: '第 45 天 · 开工', desc: '交地即发证，施工许可 3 个工作日办结', icon: 'rocket' },
      { id: 'inv-case-step-4', title: '第 150 天 · 竣工', desc: '联合验收，水电气网同步接入', icon: 'check' },
      { id: 'inv-case-step-5', title: '第 180 天 · 投产', desc: '首条产线点火，服务专员驻厂', icon: 'play' },
    ],
    style: {
      accent: C.navy, doneColor: C.amberDeep, lineColor: '#CBD5E1', titleColor: C.navy, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 20, descSize: 13.5, radius: 16,
    },
    shadow: cardShadow,
  });

  const caseStatus = t({
    id: 'inv-case-status', x: 120, y: 700, width: 760, height: 100,
    text: `{{ inv_case_step == '0' ? '第 0 天 · 签约：协议写清投资强度、达产年限与履约条款，政策补贴与指标一一对应。' : inv_case_step == '1' ? '第 15 天 · 备案：发改备案、环评与能评并联推进，园区服务专员全程帮办。' : inv_case_step == '2' ? '第 45 天 · 开工：交地即发证，施工许可 3 个工作日办结，项目提前 15 天开工。' : inv_case_step == '3' ? '第 150 天 · 竣工：联合验收，水电气网同步接入，设备开始进场调试。' : '第 180 天 · 投产：首条产线点火，服务专员驻厂协调用工与政策兑现。' }}`,
    background: { type: 'solid', color: C.note }, radius: 16, padding: 10,
    style: { fontSize: 17.5, fontWeight: 600, color: '#56431D', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const caseTable = table({
    id: 'inv-case-table', name: '案例里程碑对比表', x: 120, y: 446, width: 760, height: 240,
    columns: ['里程碑', '计划节点', '实际完成', '对比'],
    rows: [
      ['签约', '第 0 天', '第 0 天', '按期'],
      ['备案立项', '第 30 天', '第 15 天', '提前 15 天'],
      ['开工', '第 60 天', '第 45 天', '提前 15 天'],
      ['竣工投产', '第 210 天', '第 180 天', '提前 30 天'],
    ],
    columnWeights: [1.1, 1, 1, 1.15],
    style: {
      headerBg: C.navy, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F1E8', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 17, headerFontSize: 17, paddingX: 14, rowHeight: 46, headerHeight: 48, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const caseQuiz = quiz({
    id: 'inv-case-quiz', name: '案例思考选择题', x: 900, y: 446, width: 900, height: 450,
    prefix: '案例思考 · 第 1 题',
    question: '案例企业从签约到投产只用了 180 天，最关键的前提是什么？',
    options: [
      { id: 'inv-case-opt-1', text: '签约前已完成项目研判与载体匹配，审批并联推进', correct: true },
      { id: 'inv-case-opt-2', text: '先开工，手续以后再补', correct: false },
      { id: 'inv-case-opt-3', text: '边建设边调整产业方向', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'inv_case_quiz',
    explanation: '180 天投产不是“省掉流程”，而是把研判、选址、政策谈判前置到签约前；签约后用“交地即发证 + 并联审批”把备案、环评、施工许可并行办理，既合规又提速。',
    correctText: '答对了！“前置研判 + 并联审批”才是 180 天的秘诀。',
    wrongText: '再想一想：180 天是靠省流程，还是靠把流程并行、前置？',
    style: {
      questionColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, optionBg: '#F7F4ED', optionHoverBg: '#EFE7D8',
      accent: C.amberDeep, correctColor: C.green, wrongColor: C.coral, fontSize: 18, questionSize: 22, radius: 18,
    },
    shadow: cardShadow,
  });

  const caseInsight = card(
    'inv-case-insight', '园区速度要点卡', 120, 812, 760, 80,
    [
      icon({ id: 'inv-case-insight-icon', name: '要点卡图标', x: 18, y: 18, width: 44, height: 44, icon: 'zap', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-case-insight-text', name: '要点卡文字', x: 74, y: 16, width: 600, height: 48, text: '园区速度 = 前置研判 + 并联审批 + 全周期服务', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      hotspot({
        id: 'inv-case-hs', name: '热点 · 案例企业档案', x: 700, y: 18, width: 44, height: 44,
        label: '企业档案', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 330,
        tip: '该企业总投资 5 亿元，用地约 80 亩，亩均投资强度约 625 万元/亩；达产后预计年产值 8 亿元、亩均税收 45 万元、用工 300 人。',
      }),
    ],
    { fill: C.cream, stroke: C.rule, radius: 22, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-case', nextLabel: '继续：招商谈判情景决策', nextPageId: 'inv-scenario', ctaWidth: 420 });
  const hint = t({
    id: 'inv-case-hint', x: 720, y: 922, width: 800, height: 34, text: '点击顶部 5 个里程碑切换下方说明；右侧答题计入得分，点热点看企业档案。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-case-footer', 20, '落地案例 · 180 天投产');

  add(p, h.kicker, h.num, h.title, h.sub, caseStepper, caseTable, caseStatus, caseInsight, caseQuiz, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('inv_case_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(caseStepper, 'dropIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(caseTable, 'slideInLeft', { startMode: 'delay', delay: 300, duration: 600 });
  animate(caseStatus, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(caseInsight, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(caseQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '看一个真实案例：某新能源装备企业从签约到投产只用了 180 天。请学生依次点击顶部五个里程碑：第 0 天签约，协议写清投资强度、达产年限与履约条款；第 15 天完成备案，靠的是发改备案、环评能评并联办理；第 45 天开工，交地即发证、施工许可 3 个工作日办结；第 150 天竣工，联合验收、水电气网同步接入；第 180 天首条产线点火。对照右侧表格：备案提前 15 天、开工提前 15 天、投产提前 30 天。请学生回答答题卡：180 天最关键的前提是 A——签约前完成项目研判与载体匹配、审批并联推进，而不是省流程或边干边改。最后点右上角热点看企业档案：总投资 5 亿元、80 亩，亩均投资强度约 625 万元/亩。',
    goal: '通过案例理解“180 天投产”的实现路径：前置研判、并联审批、交地即发证与全周期服务，而不是省掉合规流程。',
    points: [
      '五个里程碑：签约（第 0 天）→ 备案（第 15 天）→ 开工（第 45 天）→ 竣工（第 150 天）→ 投产（第 180 天）。',
      '提前的关键：把研判、选址、政策谈判前置到签约前；签约后备案、环评、施工许可并联办理。',
      '案例企业总投资 5 亿元、用地约 80 亩，亩均投资强度约 625 万元/亩。',
      '合规是提速的前提：“未批先建”不是园区速度，而是风险。',
    ],
    question: '为什么说“180 天投产”并不等于“简化审批”，反而是把审批做得更专业？',
    answer: '园区在签约前就帮企业把产业方向、投资强度、载体参数、政策条款都谈清楚；签约后由服务专员帮办，把备案、环评、能评、施工许可等事项并联推进，材料一次准备齐全，所以总时间更短，而且每一项手续都合法合规。',
    operation: '点击顶部步骤条切换 5 个里程碑，左下方会显示当天发生的事；在右侧答题卡中选择并提交；点击左下要点卡上的热点查看企业档案；点击「继续：招商谈判情景决策」进入第 21 页；按 F 切换全屏。',
    transition: '案例看完了，换你上场：下一页是三轮招商谈判情景，看看你能否既守住底线又留住项目。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 情景决策 · 招商谈判

function buildScenarioPage(): Page {
  const p = page('inv-scenario', '情景决策 · 招商谈判', BG_SAND, { type: 'flip', duration: 380, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-scenario', index: 21, kicker: '情景决策 · NEGOTIATION SIM', title: '招商谈判情景：三轮决策，守住底线也留住项目',
    sub: '每轮点击一个你认为最专业的回应；系统会立刻给出反馈并计分，三轮结束看看你的谈判得分。', titleSize: 48,
  });

  const roundSpecs = [
    {
      key: 1,
      label: '第 1 轮 / 3 · 租金诉求',
      question: '某新能源装备企业拟投资 5 亿元，要求 3 年租金全免、地价下浮 40%；园区可用指标有限。你会怎样回应“3 年租金全免”？',
      options: [
        { letter: 'A', label: 'A. 直接答应，先签约再说', correct: false },
        { letter: 'B', label: 'B. 用“三免两减半”政策包 + 达产奖励置换', correct: true },
        { letter: 'C', label: 'C. 一口回绝：政策没有，爱来不来', correct: false },
      ],
    },
    {
      key: 2,
      label: '第 2 轮 / 3 · 用地强度',
      question: '企业要 100 亩地，但测算亩均投资强度只有 150 万元/亩，低于园区 300 万元/亩的门槛。你会给出什么方案？',
      options: [
        { letter: 'A', label: 'A. 先供地，指标以后再补', correct: false },
        { letter: 'B', label: 'B. 建议先租标准厂房过渡，按投资强度分期供地', correct: true },
        { letter: 'C', label: 'C. 直接拒绝，不考虑其他方案', correct: false },
      ],
    },
    {
      key: 3,
      label: '第 3 轮 / 3 · 开工承诺',
      question: '项目希望 6 个月内开工，但意向地块尚未完成征拆。如何既兑现承诺又不失信？',
      options: [
        { letter: 'A', label: 'A. 先承诺 6 个月开工，走一步看一步', correct: false },
        { letter: 'B', label: 'B. 让企业自己去找地', correct: false },
        { letter: 'C', label: 'C. 启用“标准地”储备地块 + 并联审批，承诺 90 天开工', correct: true },
      ],
    },
  ];

  const roundCards = roundSpecs.map((spec, i) => {
    const children: SceneNode[] = [
      icon({ id: `inv-scenario-r${spec.key}-icon`, name: '情景图标', x: 28, y: 22, width: 40, height: 40, icon: 'message', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 12 }),
      t({ id: `inv-scenario-r${spec.key}-label`, name: `情景轮次标签 ${spec.key}`, x: 78, y: 22, width: 500, height: 40, text: spec.label, style: { fontSize: 21, fontWeight: 700, color: C.amberDeep, valign: 'middle', letterSpacing: 1 } }),
      t({ id: `inv-scenario-r${spec.key}-q`, name: `情景题干 ${spec.key}`, x: 30, y: 80, width: 880, height: 120, text: spec.question, style: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: 800, color: C.navy, lineHeight: 1.5, wrap: true } }),
    ];
    spec.options.forEach((opt, j) => {
      const optBtn = btn({
        id: `inv-scenario-r${spec.key}-opt-${j + 1}`, name: `第 ${spec.key} 轮选项 ${opt.letter}`,
        x: 30, y: 230 + j * 96, width: 880, height: 80, label: opt.label, icon: '', hoverEffect: 'lift',
        style: { background: '#F7F4ED', hoverBackground: '#EFE7D8', textColor: C.navy, fontSize: 21, fontWeight: 600, radius: 20, borderColor: '#C9D2DD', borderWidth: 2, paddingX: 22 },
      });
      interact(optBtn, 'click', [
        act.audio('inv-asset-click', false),
        act.setVar('inv_sc_pick', opt.letter),
        ...(opt.correct ? [act.addVar('inv_sc_score', '1')] : []),
        act.hide(`inv-scenario-round-${spec.key}`, 'fade'),
        act.show('inv-scenario-feedback', 'rise'),
      ]);
      animate(optBtn, 'pop', { trigger: 'click', duration: 320 });
      children.push(optBtn);
    });
    return card(`inv-scenario-round-${spec.key}`, `第 ${spec.key} 轮情景卡`, 120, 282, 940, 540, children, { visible: spec.key === 1, radius: 28 });
  });

  const fb = {
    r1a: '✘ A 越线：突破政策底线，后续兑现与审计风险陡增；而且“先签约再说”会让企业预期越来越高。',
    r1b: '✔ B 正确：用「三免两减半」政策包 + 达产奖励置换，既守住政策底线，又给出可兑现的诚意。',
    r1c: '✘ C 生硬：一口回绝会让企业感到被拒之门外，项目容易流失，也失去了解释政策的机会。',
    r2a: '✘ A 风险：先供地后补指标，容易造成土地闲置、履约纠纷与亩均效益不达标。',
    r2b: '✔ B 正确：建议先租标准厂房过渡，按投资强度分期供地，既解决企业当期的产能需求，也守住亩均门槛。',
    r2c: '✘ C 可惜：企业有真实投资意愿，直接拒绝会错失项目；可以给过渡方案再谈分期供地。',
    r3a: '✘ A 失信：承诺无法兑现的开工时间，会破坏园区口碑，后续协调更加被动。',
    r3b: '✘ B 缺位：让企业自己找地，暴露服务短板，也难以体现园区的专业能力。',
    r3c: '✔ C 正确：启用“标准地”储备地块 + 并联审批，90 天开工可承诺、可兑现、可考核。',
  };
  const feedbackText = `{{ inv_sc_round == '1' ? (inv_sc_pick == 'B' ? '${fb.r1b}' : inv_sc_pick == 'A' ? '${fb.r1a}' : '${fb.r1c}') : inv_sc_round == '2' ? (inv_sc_pick == 'B' ? '${fb.r2b}' : inv_sc_pick == 'A' ? '${fb.r2a}' : '${fb.r2c}') : (inv_sc_pick == 'C' ? '${fb.r3c}' : inv_sc_pick == 'A' ? '${fb.r3a}' : '${fb.r3b}') }}`;

  const nextBtn = primaryBtn({ id: 'inv-scenario-next', name: '继续下一轮按钮', label: '继续', x: 30, y: 450, width: 240, height: 58, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(nextBtn, 'click', [
    act.audio('inv-asset-click', false),
    act.branch(when('inv_sc_round', 'lt', '3'), [
      act.addVar('inv_sc_round', '1'),
      act.hide('inv-scenario-feedback', 'fade'),
      act.branch(when('inv_sc_round', 'eq', '2'), [act.show('inv-scenario-round-2', 'rise')], [act.show('inv-scenario-round-3', 'rise')]),
    ], [
      act.addVar('inv_sc_round', '1'),
      act.hide('inv-scenario-feedback', 'fade'),
      act.show('inv-scenario-final', 'pop'),
      act.branch(when('inv_sc_score', 'gte', '3'), [
        act.show('inv-scenario-confetti', 'none'),
        act.audio('inv-asset-success', false),
      ], []),
    ]),
  ]);

  const feedbackCard = card(
    'inv-scenario-feedback', '本轮反馈卡', 120, 282, 940, 540,
    [
      icon({ id: 'inv-scenario-feedback-icon', name: '反馈卡图标', x: 28, y: 22, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-scenario-feedback-title', name: '反馈卡标题', x: 84, y: 22, width: 500, height: 42, text: '本轮反馈', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-scenario-feedback-body', name: '反馈动态正文', x: 30, y: 86, width: 880, height: 240, text: feedbackText, style: { fontSize: 22, fontWeight: 500, color: C.body, lineHeight: 1.7, wrap: true } }),
      t({ id: 'inv-scenario-feedback-score', name: '当前得分动态提示', x: 30, y: 344, width: 880, height: 48, text: '当前得分：{{inv_sc_score}} / 3', background: { type: 'solid', color: C.note }, radius: 14, padding: 4, style: { fontSize: 24, fontWeight: 800, color: C.navy, valign: 'middle' } }),
      nextBtn,
      t({ id: 'inv-scenario-feedback-hint', name: '反馈卡提示', x: 292, y: 462, width: 600, height: 36, text: '点击“继续”进入下一轮；第 3 轮结束后查看谈判结果。', style: { fontSize: 17, color: C.muted, valign: 'middle' } }),
    ],
    { visible: false, radius: 28 },
  );

  const finalCard = card(
    'inv-scenario-final', '谈判结果卡', 120, 282, 940, 540,
    [
      icon({ id: 'inv-scenario-final-icon', name: '结果卡图标', x: 30, y: 26, width: 52, height: 52, icon: 'trophy', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 15 }),
      t({ id: 'inv-scenario-final-title', name: '结果卡标题', x: 98, y: 28, width: 600, height: 50, text: '三轮谈判结束', style: { fontSize: 30, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-scenario-final-score', name: '谈判得分动态数值', x: 30, y: 112, width: 880, height: 84, text: '你的招商谈判得分：{{inv_sc_score}} / 3', style: { fontFamily: SERIF_FONT, fontSize: 48, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-scenario-final-msg', name: '结果评语', x: 30, y: 206, width: 880, height: 74, text: `{{ inv_sc_score == 3 ? '满分！你既守住了政策底线，也给出了可落地的方案。' : inv_sc_score == 2 ? '不错！再想想哪一轮的回应可以更专业一些。' : '别灰心，复盘三轮反馈后再挑战一次。' }}`, style: { fontSize: 23, fontWeight: 600, color: C.amberDeep, lineHeight: 1.5, wrap: true } }),
      t({ id: 'inv-scenario-final-points', name: '谈判三原则', x: 30, y: 302, width: 880, height: 180, text: '记住三条谈判原则：\n① 政策不越线——补贴必须在政策框架内，承诺必须可兑现；\n② 用地讲效益——按投资强度分期供地，用标准厂房过渡；\n③ 服务给方案——用“标准地 + 并联审批”给出可考核的时间表。', style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
    ],
    { visible: false, radius: 28 },
  );

  const caseCard = card(
    'inv-scenario-case', '情景背景卡', 1100, 282, 700, 250,
    [
      icon({ id: 'inv-scenario-case-icon', name: '情景背景图标', x: 24, y: 18, width: 44, height: 44, icon: 'briefcase', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-scenario-case-title', name: '情景背景标题', x: 80, y: 16, width: 500, height: 40, text: '情景背景 · 一次真实的谈判', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-scenario-case-body', name: '情景背景正文', x: 26, y: 70, width: 648, height: 120, text: '企业：某新能源装备企业，拟投资 5 亿元，预计年产值 8 亿元、用工 300 人，要求租金与地价“给足诚意”。园区：可用工业用地指标紧张，优先保障亩均投资强度 ≥ 300 万元/亩、达产亩均税收 ≥ 30 万元/亩的项目。', style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      t({ id: 'inv-scenario-case-chip-1', name: '企业要点 · 投资', x: 26, y: 196, width: 200, height: 42, text: '投资 5 亿元', background: { type: 'solid', color: '#F6E6C9' }, radius: 21, padding: 4, style: { fontSize: 17, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-scenario-case-chip-2', name: '企业要点 · 用地', x: 240, y: 196, width: 210, height: 42, text: '用地约 80 亩', background: { type: 'solid', color: '#E1EEF5' }, radius: 21, padding: 4, style: { fontSize: 17, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-scenario-case-chip-3', name: '企业要点 · 产值', x: 464, y: 196, width: 210, height: 42, text: '达产 8 亿元', background: { type: 'solid', color: '#DDF0EC' }, radius: 21, padding: 4, style: { fontSize: 17, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const scoreCard = card(
    'inv-scenario-score', '谈判得分卡', 1100, 556, 700, 150,
    [
      icon({ id: 'inv-scenario-score-icon', name: '得分卡图标', x: 22, y: 18, width: 44, height: 44, icon: 'target', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-scenario-score-title', name: '得分卡标题', x: 78, y: 18, width: 280, height: 40, text: '谈判得分', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-scenario-score-value', name: '谈判得分动态数值', x: 30, y: 64, width: 420, height: 66, text: '{{inv_sc_score}} / 3', style: { fontFamily: SERIF_FONT, fontSize: 48, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-scenario-score-state', name: '谈判轮次动态提示', x: 360, y: 82, width: 310, height: 40, text: `{{ inv_sc_round > 3 ? '三轮已结束，可点下方按钮重新挑战' : inv_sc_round == 2 ? '正在第 2 / 3 轮' : inv_sc_round == 3 ? '正在第 3 / 3 轮' : '正在第 1 / 3 轮' }}`, style: { fontSize: 18, fontWeight: 600, color: C.amberDeep, align: 'right', valign: 'middle' } }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const principleCard = card(
    'inv-scenario-principle', '谈判三原则卡', 1100, 730, 700, 152,
    [
      t({ id: 'inv-scenario-principle-title', name: '三原则标题', x: 24, y: 14, width: 500, height: 34, text: '谈判心法 · 三条底线不能破', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-scenario-principle-body', name: '三原则正文', x: 24, y: 52, width: 590, height: 92, text: '① 政策不越线：补贴必须在政策框架内；\n② 用地讲效益：按投资强度分期供地；\n③ 承诺可兑现：时间表写进协议、可考核。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      hotspot({ id: 'inv-scenario-principle-hs', name: '热点 · 谈判心法', x: 634, y: 14, width: 44, height: 44, label: '心法', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '先问需求背后的业务目标（产能、市场、成本），再用政策包做组合置换——给企业“算得过账”的方案，而不是简单说“不”。' }),
    ],
    { radius: 22, shadow: softShadow },
  );

  const confetti = effect({
    id: 'inv-scenario-confetti', name: '谈判满分彩带', x: 120, y: 282, width: 940, height: 540,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 38, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetScenario = (): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_sc_round', '1'),
    act.setVar('inv_sc_score', '0'),
    act.setVar('inv_sc_pick', ''),
    act.show('inv-scenario-round-1', 'none'),
    act.hide('inv-scenario-round-2', 'none'),
    act.hide('inv-scenario-round-3', 'none'),
    act.hide('inv-scenario-feedback', 'none'),
    act.hide('inv-scenario-final', 'none'),
    act.hide('inv-scenario-confetti', 'none'),
  ];
  const resetBtn = amberBtn({ id: 'inv-scenario-reset', name: '重新挑战按钮', label: '重新挑战', x: 276, y: 908, width: 180, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', resetScenario());
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const prevBtn = ghostBtn({ id: 'inv-scenario-prev', name: '上一页按钮', label: '上一页', x: 120, y: 908, width: 140, height: 54, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20 });
  interact(prevBtn, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'inv-scenario-cta', name: '继续：第六站 实战闯关', label: '继续：第六站 实战闯关', x: 472, y: 908, width: 380, height: 54, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(cta, 'click', [act.goto('inv-chbattle')]);
  const hint = t({
    id: 'inv-scenario-hint', x: 872, y: 922, width: 700, height: 34, text: '每轮选择后会在左侧显示反馈与得分；点「重新挑战」或按 R 可重玩三轮。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-scenario-footer', 21, '情景决策 · 招商谈判');

  add(p, h.kicker, h.num, h.title, h.sub, ...roundCards, feedbackCard, finalCard, caseCard, scoreCard, principleCard, confetti, prevBtn, resetBtn, cta, hint, footer);

  interact(p, 'pageEnter', resetScenario().slice(1));
  interact(p, 'keyDown', resetScenario(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(roundCards[0], 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(caseCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(scoreCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(principleCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页是三轮招商谈判情景，请学生每轮选出最专业的回应，系统会立刻给出反馈并计分。第 1 轮：企业要求 3 年租金全免、地价下浮 40%。正确选项是 B——用“三免两减半”政策包 + 达产奖励置换，既守住政策底线又给出可兑现的诚意；A 越线，C 生硬。第 2 轮：企业要 100 亩地但亩均投资强度只有 150 万元/亩。正确选项是 B——先租标准厂房过渡、按投资强度分期供地；A 先供地后补指标风险大，C 直接拒绝会错失项目。第 3 轮：地块尚未征拆却要 6 个月开工。正确选项是 C——启用“标准地”储备地块 + 并联审批，承诺 90 天开工。三轮结束会显示谈判得分与评语，满分会撒彩带。',
    goal: '在真实谈判情景中练习“守住底线 + 给出方案”的招商思维，能识别越线承诺、低效供地与失信承诺的风险。',
    points: [
      '第 1 轮选 B：用政策包 + 达产奖励置换“3 年租金全免”，守住政策底线。',
      '第 2 轮选 B：先租标准厂房过渡、按投资强度分期供地，兼顾企业需求与亩均门槛。',
      '第 3 轮选 C：启用“标准地”储备地块 + 并联审批，承诺 90 天开工、可兑现可考核。',
      '谈判三底线：政策不越线、用地讲效益、承诺可兑现。',
    ],
    question: '为什么“直接拒绝”往往不是最好的谈判回应？',
    answer: '直接拒绝会终结对话，也失去了解企业真实需求的机会。更好的做法是问清需求背后的业务目标（产能、交付、成本），再用政策包、过渡载体、分期供地等组合方案回应，既守住底线，也让企业感到被认真对待。',
    operation: '每轮点击 A / B / C 中的一个选项，阅读左侧反馈后点「继续」进入下一轮；第 3 轮后查看结果卡；点「重新挑战」或按 R 重玩三轮；按 F 切换全屏。',
    transition: '三轮谈判通关！接下来进入第六站“实战闯关”，用打地鼠算基金、做回报测算、投票与数字招商规则预测。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 章节 06 · 实战闯关

function buildChapterBattlePage(): Page {
  return buildChapterPage({
    prefix: 'chbattle', index: 22, chapterNo: '06', kicker: 'CHAPTER 06 · 实战闯关',
    title: '实战闯关', subtitle: '用四道关卡检验招商硬实力',
    desc: '招商推介官要会算账、能谈判、懂政策。接下来的闯关：打地鼠算基金、五年回报测算、营商环境投票、数字招商规则预测，一路通关！',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 打地鼠：20 亿元产业基金 × 40% = ? 亿元；\n② 拖动面积与年产值滑块，算清五年账本；\n③ 为营商环境投票，并预测规则引擎输出。',
    decoIcon: 'target', accIcon: 'zap',
    highlights: [
      { label: '打地鼠算账', color: C.amber, tip: '20 亿元 × 40% = 8 亿元：结果是几就敲几只地鼠，边玩边把基金投向算清楚。' },
      { label: '投资回报测算', color: C.blueLight, tip: '年净收益 = 年产值×10% − 年租金×(1−补贴比例)；静态回收期 = 初始投入 ÷ 年净收益。' },
      { label: '数字招商', color: C.amberLight, tip: '读懂规则引擎：设备投资 5500 万元 × 8% = 440 万元，未超过 500 万封顶，按 440 万元补助。' },
    ],
    ctaLabel: '第一关：打地鼠算一算', ctaTarget: 'inv-whack', skipLabel: '直接看回报测算', skipTarget: 'inv-roi',
    hint: '点击三个关键词热点先看要点，再选择一条路线出发。', footerLabel: '第六站 · 实战闯关（章节过场）',
  });
}

// ---------------------------------------------------------------- 23 打地鼠 · 产业基金算一算

function buildWhackPage(): Page {
  const p = page('inv-whack', '打地鼠 · 产业基金算一算', BG_PAPER, { type: 'zoom', duration: 420, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-whack', index: 23, kicker: '基金算账 · FUND MATH', title: '打地鼠：产业基金 20 亿，四成投向智能制造',
    sub: '算一算：20 亿元的产业基金，40% 投向智能制造，是多少亿元？算出几亿，就敲几只地鼠。', titleSize: 50,
  });

  const leftCard = card(
    'inv-whack-card', '题面与计数面板', 120, 282, 540, 600,
    [
      t({ id: 'inv-whack-badge', name: '关卡徽标', x: 24, y: 20, width: 250, height: 36, text: '闯关挑战 · 算一算', background: { type: 'solid', color: C.note }, radius: 18, padding: 4, style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-whack-formula', name: '算式题面', x: 24, y: 76, width: 492, height: 76, text: '20 亿元 × 40% = ? 亿元', style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'inv-whack-ask', name: '玩法说明', x: 24, y: 158, width: 492, height: 64, text: '算出几亿，就敲几只地鼠；敲满目标数量即通关，多敲不会计数。', style: { fontSize: 20, fontWeight: 500, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true } }),
      t({ id: 'inv-whack-counter', name: '已敲击动态计数', x: 24, y: 236, width: 492, height: 56, text: '已敲击 {{inv_whack_hits}} / 8 只', background: { type: 'solid', color: C.note }, radius: 16, padding: 4, style: { fontSize: 29, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-whack-state', name: '通关状态动态提示', x: 24, y: 300, width: 492, height: 34, text: `{{ inv_whack_hits == '8' ? '达标！8 亿元，通关成功' : '再算一算：20 × 0.4 = ?' }}`, style: { fontSize: 19, fontWeight: 600, color: C.greenDeep, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-whack-note', name: '延伸知识点', x: 24, y: 532, width: 492, height: 48, text: '延伸：产业基金按 1:3 撬动社会资本，8 亿元可带动约 24 亿元社会资本。', style: { fontSize: 15.5, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true } }),
    ],
    { radius: 28, shadow: cardShadow },
  );
  const resetBtn = amberBtn({ id: 'inv-whack-reset', name: '重新开始按钮', label: '重新开始', x: 144, y: 634, width: 210, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const tipBtn = ghostBtn({ id: 'inv-whack-tip-btn', name: '看提示按钮', label: '看提示', x: 368, y: 634, width: 170, height: 52, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipCard = card(
    'inv-whack-tip', '算一算提示卡', 144, 696, 492, 108,
    [
      icon({ id: 'inv-whack-tip-icon', name: '提示卡图标', x: 14, y: 32, width: 38, height: 38, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1 }),
      t({ id: 'inv-whack-tip-text', name: '提示卡文字', x: 60, y: 10, width: 420, height: 88, text: '提示：20 亿元的 40% = 20 × 0.4 = 8（亿元）。把“亿元”当作单位，直接算 20 × 0.4。', style: { fontSize: 17.5, fontWeight: 500, color: '#56431D', lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { fill: '#FBF0DC', stroke: C.amberLight, radius: 18, visible: false, shadow: softShadow },
  );

  const boardBg = shape('roundRect', {
    id: 'inv-whack-board', name: '地鼠场地底板', x: 700, y: 272, width: 1100, height: 612, radius: 32,
    fill: { type: 'linear', color: '#F8F4EC', color2: '#EBE3D2', angle: 160, opacity: 1 },
    stroke: { color: '#D9D0BF', width: 2 }, shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'inv-whack-board-status', x: 950, y: 284, width: 800, height: 44, text: '已敲击 {{inv_whack_hits}} / 8 只 · 达标即通关',
    style: { fontSize: 27, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' },
  });
  const boardDeco = icon({ id: 'inv-whack-board-deco', name: '场地装饰图标', x: 1720, y: 286, width: 58, height: 58, icon: 'sparkles', color: '#C9B48F', strokeWidth: 1.6, rotation: 10 });

  const moleIcons = ['cpu', 'settings', 'zap', 'layers', 'target', 'chartBar', 'rocket', 'sparkles', 'briefcase'];
  const molePositions = [
    { x: 800, y: 356 }, { x: 1130, y: 356 }, { x: 1460, y: 356 },
    { x: 800, y: 524 }, { x: 1130, y: 524 }, { x: 1460, y: 524 },
    { x: 800, y: 692 }, { x: 1130, y: 692 }, { x: 1460, y: 692 },
  ];
  const moleLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    moleLayer.push(shape('ellipse', {
      id: `inv-whack-mound-${n}`, name: `地鼠洞 ${n}`, x: pos.x + 26, y: pos.y + 72, width: 188, height: 56,
      fill: { type: 'solid', color: '#B9A17A' }, stroke: { color: '#8E7853', width: 2 },
    }));
    const mole = btn({
      id: `inv-whack-mole-${n}`, name: `地鼠 ${n}`, x: pos.x, y: pos.y, width: 240, height: 108,
      label: `地鼠 ${n}`, icon: moleIcons[i], iconPosition: 'left', hoverEffect: 'scale',
      style: { background: C.amber, hoverBackground: '#EAB56D', textColor: '#1B2A41', fontSize: 21, fontWeight: 700, radius: 40, borderColor: C.amberDeep, borderWidth: 3, paddingX: 14 },
    });
    animate(mole, 'shake', { trigger: 'manual', duration: 520 });
    const shakeClip = mole.animations[mole.animations.length - 1];
    interact(mole, 'click', [
      act.branch(when('inv_whack_hits', 'lt', '8'), [
        act.addVar('inv_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('inv-whack-spark', 'none'),
        act.audio('inv-asset-click', false),
        act.branch(when('inv_whack_hits', 'gte', '8'), [
          act.show('inv-whack-win', 'pop'),
          act.show('inv-whack-confetti', 'none'),
          act.audio('inv-asset-success', false),
        ], []),
      ], [
        act.play(mole.id, shakeClip.id),
      ]),
    ]);
    moleButtons.push(mole);
    moleLayer.push(mole);
  });

  const winBanner = banner({
    id: 'inv-whack-win', name: '打地鼠通关横幅', x: 890, y: 492, width: 720, height: 136,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '通关成功！8 只地鼠全部敲中',
    body: '20 亿元 × 40% = 8 亿元；按 1:3 撬动社会资本，还能带动约 24 亿元跟进投资。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const spark = effect({
    id: 'inv-whack-spark', name: '敲击星光特效', x: 700, y: 272, width: 1100, height: 612,
    kind: 'sparkles', colors: [C.amber, C.blueLight, C.onDark], count: 16, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'inv-whack-confetti', name: '通关彩带特效', x: 700, y: 272, width: 1100, height: 612,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetWhack = (effectKind: 'fade' | 'none'): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_whack_hits', '0'),
    act.hide('inv-whack-win', effectKind),
    act.hide('inv-whack-spark', 'none'),
    act.hide('inv-whack-confetti', 'none'),
    act.hide('inv-whack-tip', effectKind),
    ...moleButtons.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetWhack('fade'));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  interact(tipBtn, 'click', [act.audio('inv-asset-click', false), act.toggle('inv-whack-tip', 'rise')]);
  animate(tipBtn, 'pop', { trigger: 'click', duration: 360 });

  const prevBtn = ghostBtn({ id: 'inv-whack-prev', name: '上一页按钮', label: '上一页', x: 120, y: 908, width: 140, height: 54, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20 });
  interact(prevBtn, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'inv-whack-cta', name: '继续：投资回报测算', label: '继续：投资回报测算', x: 276, y: 908, width: 360, height: 54, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(cta, 'click', [act.goto('inv-roi')]);
  const hint = t({
    id: 'inv-whack-hint', x: 700, y: 918, width: 1100, height: 34, text: '敲满 8 只即通关；点「重新开始」或按 R 会清空计数并让地鼠全部回洞。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-whack-footer', 23, '打地鼠 · 产业基金算一算');

  add(p, h.kicker, h.num, h.title, h.sub, leftCard, resetBtn, tipBtn, tipCard, boardBg, boardStatus, boardDeco, ...moleLayer, winBanner, spark, confetti, prevBtn, cta, hint, footer);

  interact(p, 'pageEnter', resetWhack('none').slice(1));
  interact(p, 'keyDown', resetWhack('fade'), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(leftCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 220, duration: 620 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(boardDeco, 'sway', { startMode: 'delay', delay: 340, duration: 7000 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 460 + i * 35, duration: 460 }));
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来玩一关打地鼠算一算。左边是题目：20 亿元的产业基金，40% 投向智能制造，是多少亿元？先请学生独立算：20 × 40% = 20 × 0.4 = 8 亿元。规则是：算出几亿，就敲几只地鼠。请一位同学上来依次点击地鼠，每敲一只，“已敲击 x / 8 只”就加 1，地鼠缩回洞里；敲满 8 只时出现通关横幅并撒下彩带。如果还没算清，可以先点「看提示」；想重玩点「重新开始」或按 R，计数清零、地鼠全部回洞。敲满之后再点地鼠只会摇晃提醒，不会多计。最后延伸一句：基金若按 1:3 撬动社会资本，8 亿元可带动约 24 亿元跟进投资。',
    goal: '通过打地鼠小游戏巩固百分数计算，理解产业基金“20 亿元 × 40% = 8 亿元”的投向规模与杠杆效应。',
    points: [
      '20 亿元 × 40% = 8 亿元；把百分数化为小数，20 × 0.4 = 8。',
      '规则：结果是几就敲几只地鼠；动态计数实时显示“已敲击 x / 8 只”。',
      '达到目标触发通关横幅与彩带，可点「重新开始」或按 R 重玩。',
      '延伸：产业基金按 1:3 撬动社会资本，8 亿元可带动约 24 亿元社会资本。',
    ],
    question: '如果产业基金规模扩大到 30 亿元、投向比例提高到 50%，智能制造方向有多少亿元？',
    answer: '30 × 50% = 15 亿元。比例和规模同时提高，投向智能制造的基金规模从 8 亿元增加到 15 亿元，接近翻一倍。',
    operation: '点击右侧 9 只地鼠中的任意一只进行敲击，左侧计数与场地顶部计数同步更新；点「看提示」查看算式；点「重新开始」或按 R 重置计数与地鼠；按 F 切换全屏。',
    transition: '算清了基金投向，下一页把“投资回报”也算一算：拖一拖滑块，看五年账本和回收期。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 投资回报测算 · 五年账本

function buildRoiPage(): Page {
  const p = page('inv-roi', '投资回报测算 · 五年账本', BG_COOL, { type: 'wipe', duration: 380, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-roi', index: 24, kicker: '互动测算 · 5-YEAR RETURN', title: '投资回报测算：五年账本算得清',
    sub: '拖动面积与年产值，实时算出年租金、年净收益、初始投入与静态回收期；再看基准情景下年度净收益的爬坡曲线。', titleSize: 50,
  });

  const roiArea = slider({
    id: 'inv-roi-slider-area', name: '租赁面积滑块', x: 30, y: 70, width: 560, height: 104,
    label: '租赁面积', min: 1000, max: 5000, step: 250, value: 2000, unit: '㎡', decimals: 0, showValue: true,
    variableName: 'inv_roi_area', syncFromVariable: true, trackColor: C.track, fillColor: C.amber, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });
  const roiOutput = slider({
    id: 'inv-roi-slider-output', name: '预计年产值滑块', x: 30, y: 176, width: 560, height: 104,
    label: '预计年产值', min: 5000, max: 30000, step: 1000, value: 10000, unit: '万元', decimals: 0, showValue: true,
    variableName: 'inv_roi_output', syncFromVariable: true, trackColor: C.track, fillColor: C.blue, thumbColor: C.navy,
    textColor: C.navy, fontSize: 20,
  });

  const condCard = card(
    'inv-roi-cond', '测算条件面板', 120, 282, 620, 470,
    [
      icon({ id: 'inv-roi-cond-icon', name: '条件面板图标', x: 28, y: 14, width: 42, height: 42, icon: 'settings', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
      t({ id: 'inv-roi-cond-title', name: '条件面板标题', x: 80, y: 12, width: 340, height: 42, text: '① 设定项目条件', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-roi-cond-note', name: '条件面板提示', x: 410, y: 18, width: 180, height: 30, text: '拖动即实时测算', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      roiArea, roiOutput,
      t({ id: 'inv-roi-readout', name: '当前设定动态读数', x: 30, y: 288, width: 560, height: 46, text: '当前设定：{{inv_roi_area}} ㎡ · 年产值 {{inv_roi_output}} 万元', background: { type: 'solid', color: C.note }, radius: 14, padding: 4, style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-roi-assume', name: '测算假设说明', x: 30, y: 344, width: 560, height: 106, text: '测算假设：月租金 28 元/㎡；补贴档位与政策一致（年产值 ≥2 亿元 50%、1–2 亿元 30%、<1 亿元 15%）；净利率按 10% 估算；装修投入 1,200 元/㎡，设备投入为年产值 15%。', style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.55, wrap: true } }),
    ],
    { radius: 26, shadow: cardShadow },
  );

  const ratioExpr = '(inv_roi_output >= 20000 ? 0.5 : inv_roi_output >= 10000 ? 0.3 : 0.15)';
  const rentExpr = 'round(inv_roi_area * 336 / 10000, 1)';
  const netRaw = `inv_roi_output * 0.1 - inv_roi_area * 336 / 10000 * (1 - ${ratioExpr})`;
  const netExpr = `round(${netRaw}, 1)`;
  const initExpr = 'round(inv_roi_area * 1200 / 10000 + inv_roi_output * 0.15, 1)';
  const paybackExpr = `round((${initExpr}) / (${netRaw}), 1)`;
  const roiTiles = [
    { key: 'rent', label: '年租金', value: `{{ ${rentExpr} }}`, unit: '万元/年' },
    { key: 'net', label: '年净收益', value: `{{ ${netExpr} }}`, unit: '万元/年' },
    { key: 'init', label: '初始投入', value: `{{ ${initExpr} }}`, unit: '万元' },
    { key: 'payback', label: '静态回收期', value: `{{ ${paybackExpr} }}`, unit: '年' },
  ];
  const roiChildren: SceneNode[] = [
    icon({ id: 'inv-roi-res-icon', name: '结果卡图标', x: 26, y: 14, width: 44, height: 44, icon: 'chartLine', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
    t({ id: 'inv-roi-res-title', name: '结果卡标题', x: 82, y: 12, width: 500, height: 42, text: '② 动态测算结果', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'inv-roi-res-note', name: '结果卡提示', x: 520, y: 18, width: 390, height: 30, text: '拖动滑块实时刷新', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
  ];
  roiTiles.forEach((tile, i) => {
    const x = 24 + i * 252;
    roiChildren.push(
      shape('roundRect', { id: `inv-roi-tile-${tile.key}-bg`, name: `测算指标卡 · ${tile.label}`, x, y: 74, width: 228, height: 172, radius: 20, fill: { type: 'solid', color: '#F7F4ED' }, stroke: { color: C.rule, width: 1.5 } }),
      t({ id: `inv-roi-tile-${tile.key}-label`, name: `指标名称 · ${tile.label}`, x: x + 16, y: 88, width: 196, height: 32, text: tile.label, style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: `inv-roi-tile-${tile.key}-value`, name: `指标数值 · ${tile.label}`, x: x + 16, y: 126, width: 200, height: 62, text: tile.value, style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: `inv-roi-tile-${tile.key}-unit`, name: `指标单位 · ${tile.label}`, x: x + 16, y: 190, width: 196, height: 30, text: tile.unit, style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    );
  });
  roiChildren.push(
    t({ id: 'inv-roi-res-foot', name: '结果卡口径说明', x: 26, y: 256, width: 968, height: 32, text: '口径：年净收益 = 年产值×10% − 年租金×(1−补贴比例)；初始投入 = 装修投入 + 设备投入（年产值 15%）；静态回收期 = 初始投入 ÷ 年净收益。', style: { fontSize: 14.5, fontWeight: 400, color: C.muted, valign: 'middle' } }),
    hotspot({ id: 'inv-roi-res-hs', name: '热点 · 回收期怎么算', x: 950, y: 12, width: 44, height: 44, label: '怎么算', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320, tip: '静态投资回收期 = 初始投入 ÷ 年净现金流入。它不考虑资金时间价值，适合在招商谈判中快速判断“几年能回本”。' }),
  );
  const resultCard = card('inv-roi-result', '动态测算结果卡', 780, 282, 1020, 296, roiChildren, { radius: 26, shadow: cardShadow });

  const roiChart = chart({
    id: 'inv-roi-chart', name: '基准情景年度净收益柱状图', x: 780, y: 598, width: 1020, height: 280,
    chartType: 'bar', title: '基准情景：年度净收益爬坡（万元）',
    categories: ['起步', '第 1 年', '第 2 年', '第 3 年', '第 4 年', '第 5 年'],
    series: [{ name: '年度净收益', values: [0, 572, 810, 953, 953, 953], color: C.amberDeep }],
    options: {
      palette: [C.amberDeep, C.navy, C.blue], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 1100, smooth: false, valuePrefix: '', valueSuffix: '', fontSize: 14, titleSize: 20, titleColor: C.navy,
      textColor: C.muted, axisColor: '#C5CED9', gridColor: '#E6E9EE', barRadius: 8, donutInner: 0.58,
      background: C.cream, radius: 22, padding: 18, legendPosition: 'top', pointRadius: 5,
    },
    shadow: cardShadow,
  });

  const resetBtn = ghostBtn({ id: 'inv-roi-reset', name: '恢复基准值按钮', label: '恢复基准', x: 120, y: 784, width: 190, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const resetRoi = (): Action[] => [
    act.audio('inv-asset-click', false),
    act.setVar('inv_roi_area', '2000'),
    act.setVar('inv_roi_output', '10000'),
  ];
  interact(resetBtn, 'click', [...resetRoi(), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const resetHint = t({
    id: 'inv-roi-reset-hint', x: 326, y: 794, width: 400, height: 36, text: '基准：2,000 ㎡ · 年产值 10,000 万元；按 R 也可恢复。',
    style: { fontSize: 16, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = sideNav({ prefix: 'inv-roi', nextLabel: '继续：营商环境投票', nextPageId: 'inv-vote', ctaWidth: 380 });
  const hint = t({
    id: 'inv-roi-hint', x: 700, y: 922, width: 800, height: 34, text: '拖动两个滑块看四项指标实时变化；柱状图为基准情景（2,000 ㎡ / 1 亿元）的收益爬坡。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-roi-footer', 24, '投资回报测算 · 五年账本');

  add(p, h.kicker, h.num, h.title, h.sub, condCard, resultCard, roiChart, resetBtn, resetHint, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('inv_roi_area', '2000'), act.setVar('inv_roi_output', '10000')]);
  interact(p, 'pageLeave', [act.setVar('inv_roi_area', '2000'), act.setVar('inv_roi_output', '10000')]);
  interact(p, 'keyDown', [...resetRoi(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(condCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(resultCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(roiChart, 'zoomIn', { startMode: 'delay', delay: 380, duration: 600 });
  animate(roiChart, 'chartReveal', { startMode: 'delay', delay: 520, duration: 1000 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页算五年账本。左侧两个滑块：租赁面积 1,000–5,000 ㎡、预计年产值 5,000–30,000 万元。以基准值 2,000 ㎡、年产值 1 亿元为例：年租金 = 2,000×28×12÷10000 = 67.2 万元；年产值 1 亿元属 B 档，补贴 30%，年净收益 = 1 亿元×10% − 67.2×(1−30%) ≈ 953 万元；初始投入 = 装修 2,000×1,200 元/㎡ = 240 万元 + 设备投入 1 亿元×15% = 1,500 万元，共 1,740 万元；静态回收期 = 1,740 ÷ 953 ≈ 1.8 年。请学生把年产值调到 2 亿元以上，看净收益与回收期怎么变。下方柱状图是基准情景：考虑 60%、85%、100% 的达产爬坡，年度净收益从 572 万元、810 万元到 953 万元。提醒：这是静态测算，不包含资金时间价值。',
    goal: '会计算年租金、年净收益、初始投入与静态回收期，并能读出达产爬坡对年度净收益的影响。',
    points: [
      '年租金 = 面积 × 28 元/㎡·月 × 12 ÷ 10000；2,000 ㎡ 对应 67.2 万元/年。',
      '年净收益 = 年产值 × 10% − 年租金 × (1 − 补贴比例)；年产值 1 亿元时约 953 万元/年。',
      '初始投入 = 装修投入（1,200 元/㎡）+ 设备投入（年产值 15%）；基准情景约 1,740 万元。',
      '静态回收期 = 初始投入 ÷ 年净收益 ≈ 1.8 年；未考虑资金时间价值，属于快速判断口径。',
    ],
    question: '如果企业把年产值从 1 亿元提高到 2 亿元，回收期为什么会明显缩短？',
    answer: '年产值提高后，净收益几乎同比例增加，同时补贴档位从 30% 升到 50% 让租金负担更轻；而初始投入中的装修部分不变、设备投入只增加 15% 的年产值，分子增长慢、分母增长快，所以回收期缩短。',
    operation: '拖动左侧“租赁面积”和“预计年产值”滑块，观察右侧四项指标实时刷新与下方基准柱状图；点「恢复基准」或按 R 回到 2,000 ㎡ / 10,000 万元；点击结果卡右上角热点查看回收期算法；按 F 切换全屏。',
    transition: '账本算完了，下一页换个视角：让企业和员工来投票，看看营商环境里大家最看重什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 营商环境投票 · 实时计票

function buildVotePage(): Page {
  const p = page('inv-vote', '营商环境投票 · 实时计票', BG_PAPER, { type: 'push', duration: 340, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-vote', index: 25, kicker: '课堂投票 · LIVE POLL', title: '营商环境投票：企业最看重什么？',
    sub: '点击下方四个选项为营商环境“加分”，每票实时计入对应维度并更新领跑榜；累计 8 票触发「营商环境示范园区」横幅。', titleSize: 52,
  });

  const voteSpecs = [
    { key: 'speed', iconName: 'zap', label: '审批效率 · 最多跑一次', x: 30, y: 110, bg: '#FBF0DC', hover: '#F7E4C2', border: C.amberLight, varName: 'inv_vote_speed', rowBg: '#FBF0DC' },
    { key: 'policy', iconName: 'shield', label: '政策兑现 · 说到就做到', x: 570, y: 110, bg: '#E8F0F7', hover: '#DAE7F2', border: '#BFD4E6', varName: 'inv_vote_policy', rowBg: '#E8F0F7' },
    { key: 'finance', iconName: 'chartLine', label: '融资支持 · 基金加信贷', x: 30, y: 230, bg: '#E4F3F0', hover: '#D2EBE6', border: '#B5DCD5', varName: 'inv_vote_finance', rowBg: '#E4F3F0' },
    { key: 'talent', iconName: 'graduationCap', label: '人才服务 · 来了就安心', x: 570, y: 230, bg: '#EEF0F3', hover: '#E1E6EC', border: '#CBD5E1', varName: 'inv_vote_talent', rowBg: '#EEF0F3' },
  ];
  const voteButtons = voteSpecs.map((spec) => {
    const button = btn({
      id: `inv-vote-opt-${spec.key}`, name: `投票选项 · ${spec.label}`, x: spec.x, y: spec.y, width: 480, height: 104,
      label: spec.label, icon: spec.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: spec.bg, hoverBackground: spec.hover, textColor: C.navy, fontSize: 21, fontWeight: 700, radius: 22, borderColor: spec.border, borderWidth: 2, paddingX: 22 },
    });
    animate(button, 'pop', { trigger: 'click', duration: 360 });
    interact(button, 'click', [
      act.audio('inv-asset-click', false),
      act.addVar(spec.varName, '1'),
      act.addVar('inv_vote_total', '1'),
      act.setVar('inv_vote_last', spec.key),
      act.branch(when('inv_vote_total', 'gte', '8'), [
        act.show('inv-vote-result', 'pop'),
        act.show('inv-vote-confetti', 'none'),
        act.audio('inv-asset-success', false),
      ], []),
    ]);
    return button;
  });

  const resetVote = (withAudio: boolean, effectKind: 'fade' | 'none'): Action[] => [
    ...(withAudio ? [act.audio('inv-asset-click', false)] : []),
    act.setVar('inv_vote_speed', '0'),
    act.setVar('inv_vote_policy', '0'),
    act.setVar('inv_vote_finance', '0'),
    act.setVar('inv_vote_talent', '0'),
    act.setVar('inv_vote_total', '0'),
    act.setVar('inv_vote_last', ''),
    act.hide('inv-vote-result', effectKind),
    act.hide('inv-vote-confetti', 'none'),
  ];

  const pillLabels = ['企业感受是第一标准', '政策兑现率纳入考核', '诉求 48 小时响应'];
  const pills = pillLabels.map((label, i) => t({
    id: `inv-vote-pill-${i + 1}`, name: `投票原则胶囊 ${i + 1}`, x: 30 + i * 342, y: 434, width: 330, height: 46, text: label,
    background: { type: 'solid', color: '#EEF2F7' }, radius: 23, padding: 4,
    style: { fontSize: 18, fontWeight: 600, color: C.navy, align: 'center', valign: 'middle' },
  }));

  const resetBtn = amberBtn({ id: 'inv-vote-reset', name: '清空票数按钮', label: '清空票数', x: 30, y: 356, width: 210, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', resetVote(true, 'fade'));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const resetHint = t({
    id: 'inv-vote-reset-hint', x: 256, y: 364, width: 780, height: 36, text: '每点一次计 1 票，可重复点击；按 R 也可清空重投。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const optionsNote = t({
    id: 'inv-vote-options-note', name: '投票规则说明', x: 30, y: 496, width: 1020, height: 60,
    text: '结果解读：哪一项票数最高，说明企业最期待在哪方面继续加力——把票数最高的“期待”变成下一步的“行动”。',
    style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const optionsCard = card(
    'inv-vote-options', '投票选项面板', 120, 282, 1080, 600,
    [
      icon({ id: 'inv-vote-options-icon', name: '投票面板图标', x: 28, y: 16, width: 42, height: 42, icon: 'chartBar', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-vote-options-title', name: '投票面板标题', x: 82, y: 14, width: 520, height: 42, text: '为营商环境投上一票', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-vote-options-sub', name: '投票面板说明', x: 560, y: 20, width: 490, height: 30, text: '每个维度 1 票 = 1 分，可重复点击；不计入个人得分', style: { fontSize: 15.5, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      ...voteButtons, resetBtn, resetHint, ...pills, optionsNote,
    ],
    { radius: 28, shadow: cardShadow },
  );

  const leaderExpr = "inv_vote_total > 0 ? (inv_vote_speed >= inv_vote_policy && inv_vote_speed >= inv_vote_finance && inv_vote_speed >= inv_vote_talent ? '审批效率' : inv_vote_policy >= inv_vote_finance && inv_vote_policy >= inv_vote_talent ? '政策兑现' : inv_vote_finance >= inv_vote_talent ? '融资支持' : '人才服务') : '暂无投票'";
  const lastExpr = "inv_vote_last == 'speed' ? '审批效率' : inv_vote_last == 'policy' ? '政策兑现' : inv_vote_last == 'finance' ? '融资支持' : inv_vote_last == 'talent' ? '人才服务' : '尚未投票'";
  const tallyChildren: SceneNode[] = [
    icon({ id: 'inv-vote-tally-icon', name: '计票看板图标', x: 24, y: 14, width: 42, height: 42, icon: 'chartBar', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E2E9F1' }, radius: 13 }),
    t({ id: 'inv-vote-tally-title', name: '计票看板标题', x: 78, y: 12, width: 360, height: 42, text: '实时计票看板', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
    hotspot({
      id: 'inv-vote-tally-hs', name: '热点 · 票数怎么用', x: 492, y: 12, width: 44, height: 44,
      label: '票数怎么用', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 320,
      tip: '园区每年依据企业投票与满意度调查调整服务清单：票数最高的维度优先纳入年度营商环境提升行动。',
    }),
    t({ id: 'inv-vote-total-label', name: '累计票数标签', x: 24, y: 64, width: 512, height: 26, text: '累计票数', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    t({ id: 'inv-vote-total', name: '累计票数动态值', x: 24, y: 88, width: 512, height: 84, text: '{{inv_vote_total}} 票', style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.amberDeep, valign: 'middle', lineHeight: 1.2 } }),
  ];
  voteSpecs.forEach((spec, i) => {
    tallyChildren.push(t({
      id: `inv-vote-row-${spec.key}`, name: `计票行 · ${spec.label}`, x: 24, y: 184 + i * 62, width: 512, height: 54,
      text: `${spec.label.split(' · ')[0]}　{{${spec.varName}}} 票`,
      background: { type: 'solid', color: spec.rowBg }, radius: 14, padding: 6,
      style: { fontSize: 21, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' },
    }));
  });
  tallyChildren.push(
    t({ id: 'inv-vote-leader', name: '当前领跑动态行', x: 24, y: 440, width: 512, height: 46, text: `当前领跑：{{ ${leaderExpr} }}`, background: { type: 'solid', color: C.note }, radius: 12, padding: 4, style: { fontSize: 19, fontWeight: 700, color: '#56431D', align: 'center', valign: 'middle' } }),
    t({ id: 'inv-vote-last', name: '最近一票动态行', x: 24, y: 494, width: 512, height: 34, text: `最近一票：{{ ${lastExpr} }}`, style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    t({ id: 'inv-vote-tally-foot', name: '计票看板说明', x: 24, y: 532, width: 512, height: 52, text: '本页投票仅用于课堂讨论，票数不进入个人得分；按 R 或点左侧按钮可清空重投。', style: { fontSize: 14.5, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true } }),
  );
  const tallyCard = card('inv-vote-tally', '实时计票看板', 1240, 282, 560, 600, tallyChildren, { radius: 28, shadow: cardShadow });

  const result = group(
    [
      shape('roundRect', { id: 'inv-vote-result-bg', name: '示范园区横幅底板', x: 0, y: 0, width: 900, height: 150, radius: 26, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: '#34D399', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'inv-vote-result-icon', name: '示范园区横幅图标', x: 24, y: 46, width: 58, height: 58, icon: 'trophy', color: '#1F6B52', strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 16 }),
      t({ id: 'inv-vote-result-title', name: '示范园区横幅标题', x: 100, y: 18, width: 760, height: 46, text: '营商环境示范园区 · 投票达标！', style: { fontSize: 28, fontWeight: 800, color: '#166534', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-vote-result-body', name: '示范园区横幅正文', x: 100, y: 68, width: 770, height: 64, text: '累计 {{inv_vote_total}} 票达成 8 票门槛！请记住：企业最看重的，就是我们要最先改善的。', style: { fontSize: 19, fontWeight: 500, color: '#1F5B3A', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'inv-vote-result', name: '示范园区结果横幅', x: 210, y: 512, width: 900, height: 150, visible: false },
  );
  const confetti = effect({
    id: 'inv-vote-confetti', name: '投票达标彩带特效', x: 120, y: 282, width: 1680, height: 600,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = sideNav({ prefix: 'inv-vote', nextLabel: '继续：数字招商规则引擎', nextPageId: 'inv-digital', ctaWidth: 420 });
  const hint = t({
    id: 'inv-vote-hint', x: 720, y: 922, width: 800, height: 34, text: '点击四个选项投票，票数实时累计；满 8 票出现示范园区横幅，按 R 可清空重投。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-vote-footer', 25, '营商环境投票 · 实时计票');

  add(p, h.kicker, h.num, h.title, h.sub, optionsCard, tallyCard, result, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetVote(false, 'none'));
  interact(p, 'keyDown', resetVote(true, 'fade'), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(optionsCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(tallyCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  voteButtons.forEach((button, i) => animate(button, 'pop', { startMode: 'delay', delay: 380 + i * 60, duration: 480 }));
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 650 });
  pills.forEach((pill, i) => animate(pill, 'riseIn', { startMode: 'delay', delay: 660 + i * 50, duration: 500 }));
  animate(optionsNote, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '做一次课堂实时投票：企业最看重营商环境的哪一项？请学生依次点击四个选项——审批效率、政策兑现、融资支持、人才服务。每点一次，对应维度的票数加 1，右侧“实时计票看板”的累计票数、四个维度行、“当前领跑”和“最近一票”都会同步刷新。可以让四位同学各投一次，再对比领跑项；当累计达到 8 票时，会出现“营商环境示范园区”横幅并撒下彩带。需要重投时点「清空票数」或按 R。投票结束后追问：票数最高的一项，园区下一步应该怎么改？把答案落到具体举措，比如审批“最多跑一次”、政策“免申即享”兑现、基金加信贷、人才公寓与子女入学。',
    goal: '通过现场投票感受企业对营商环境的核心关切，理解“企业感受是第一标准、政策兑现率纳入考核、诉求 48 小时响应”三条原则。',
    points: [
      '四个维度：审批效率、政策兑现、融资支持、人才服务。',
      '每点一次计 1 票，右侧看板实时显示各维度票数、累计票数、当前领跑与最近一票。',
      '累计 8 票触发“营商环境示范园区”横幅与彩带；按 R 或点「清空票数」可重投。',
      '投票是课堂讨论工具，不进入个人得分；票数最高项应转化为下一年度营商环境提升行动。',
    ],
    question: '如果只能先改一项，你会把票投给谁？为什么这项对一家新落户的制造企业最要紧？',
    answer: '没有唯一答案。常见选择是“政策兑现”：企业最怕承诺不落地，兑现率直接决定信任；也可以选“审批效率”，因为它影响开工与投产时间。关键是说出“对企业的具体影响”，例如少等一天审批就早一天产生现金流。',
    operation: '点击左侧四个投票选项；点击右上角热点看票数怎么用；点「清空票数」或按 R 重置，按 F 切换全屏；点「继续：数字招商规则引擎」进入第 26 页。',
    transition: '投票看到了企业的期待，下一页看园区怎么用“数字规则引擎”把政策兑现做得又快又准。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 数字招商 · 规则引擎

function buildDigitalPage(): Page {
  const p = page('inv-digital', '数字招商 · 规则引擎', BG_DARK, { type: 'slideRight', duration: 460, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-digital', index: 26, kicker: '数字招商 · RULE ENGINE', title: '数字招商：给政策装上“规则引擎”',
    sub: '把政策条款写成可视化规则，输入项目数据就能自动算出补助；读代码、看流程、做预测——设备投资 5500 万元能拿多少补助？', titleSize: 50, onDark: true,
  });

  const ruleCode = [
    '{',
    '  "rule": "研发设备补助",',
    '  "input": ["设备投资总额(万元)", "是否重点产业"],',
    '  "formula": "min(设备投资总额 × 8%, 500)",',
    '  "example": {',
    '    "设备投资总额": 5500,',
    '    "是否重点产业": true,',
    '    "补助金额": 440',
    '  },',
    '  "trace": "3000 + 2500 = 5500；5500 × 8% = 440 < 500",',
    '  "note": "封顶 500 万元，就高不重复兑现"',
    '}',
  ].join('\n');
  const code = codeBlock({
    id: 'inv-digital-code', name: '设备补助规则代码块', x: 120, y: 282, width: 800, height: 470,
    language: 'json', filename: 'subsidy-rule.json', code: ruleCode,
    showHeader: true, showLineNumbers: true, wrap: false, highlightLines: [3, 9],
    style: {
      background: '#0B1626', headerBg: '#15263F', headerColor: '#F3C98B', textColor: '#E8EEF6', lineNumberColor: '#5A7089',
      accent: C.amber, fontSize: 17, lineHeight: 1.6, radius: 20, padding: 22,
    },
    shadow: darkShadow,
  });

  const tipCard = card(
    'inv-digital-tip', '规则引擎说明卡', 120, 768, 800, 116,
    [
      icon({ id: 'inv-digital-tip-icon', name: '说明卡图标', x: 20, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#263F5F' }, radius: 13 }),
      t({ id: 'inv-digital-tip-title', name: '说明卡标题', x: 74, y: 14, width: 540, height: 36, text: '为什么用规则引擎？', style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-digital-tip-body', name: '说明卡正文', x: 22, y: 60, width: 700, height: 46, text: '人工算补贴口径容易不一；把“公式 + 封顶 + 条件”写成配置，谁来算结果都一样，还能一键复盘。', style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
      hotspot({
        id: 'inv-digital-tip-hs', name: '热点 · 规则能改吗', x: 734, y: 14, width: 42, height: 42,
        label: '规则能改吗', labelColor: C.onDark, labelPosition: 'left', color: C.amber, pulse: true, tipWidth: 330,
        tip: '规则引擎支持版本管理：政策调整时更新配置并留痕，历史项目仍按签约时的规则版本追溯计算。',
      }),
    ],
    { fill: '#13233C', stroke: '#2C4668', radius: 22, shadow: darkShadow },
  );

  const digitalQuiz = quiz({
    id: 'inv-digital-quiz', name: '规则引擎预测题', x: 950, y: 282, width: 850, height: 450,
    prefix: '规则预测 · 第 1 题',
    question: '设备投资 5500 万元、属重点产业，按规则应补多少？',
    options: [
      { id: 'inv-digital-opt-1', text: '440 万元（5500 × 8%，未超封顶）', correct: true },
      { id: 'inv-digital-opt-2', text: '500 万元（直接按封顶额补助）', correct: false },
      { id: 'inv-digital-opt-3', text: '550 万元（5500 × 10%）', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'inv_digital_quiz',
    explanation: '设备投资合计 3000 + 2500 = 5500 万元；5500 × 8% = 440 万元，低于封顶 500 万元，因此按 440 万元补助，“就高不重复”指同一设备不叠加其他补助。',
    correctText: '答对了！5500 × 8% = 440 万元，未触及 500 万元封顶。',
    wrongText: '再看一眼公式：先乘 8%，再和封顶 500 万元比较取较小值。',
    style: {
      questionColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, optionBg: '#EEF3F8', optionHoverBg: '#E2EBF4',
      accent: C.amberDeep, correctColor: C.green, wrongColor: C.coral, fontSize: 18, questionSize: 22, radius: 18,
    },
    shadow: cardShadow,
  });

  const flowCard = card(
    'inv-digital-flow', '规则引擎三步流程卡', 950, 750, 850, 134,
    [
      t({ id: 'inv-digital-flow-title', name: '流程卡标题', x: 24, y: 12, width: 500, height: 34, text: '规则引擎 · 三步出结果', style: { fontSize: 20, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-digital-flow-note', name: '流程卡副标', x: 600, y: 14, width: 226, height: 30, text: '示例：设备补助', style: { fontSize: 15, fontWeight: 600, color: C.amber, align: 'right', valign: 'middle' } }),
      t({ id: 'inv-digital-flow-s1-t', name: '步骤一标题', x: 24, y: 56, width: 250, height: 28, text: '① 输入数据', style: { fontSize: 17, fontWeight: 700, color: C.amber, valign: 'middle' } }),
      t({ id: 'inv-digital-flow-s1-b', name: '步骤一说明', x: 24, y: 86, width: 250, height: 38, text: '设备投资 5500 万元、重点产业', style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.4, wrap: true } }),
      icon({ id: 'inv-digital-flow-a1', name: '流程箭头一', x: 280, y: 76, width: 24, height: 24, icon: 'chevronRight', color: '#7E93AC', strokeWidth: 2.2 }),
      t({ id: 'inv-digital-flow-s2-t', name: '步骤二标题', x: 318, y: 56, width: 250, height: 28, text: '② 套用公式与封顶', style: { fontSize: 17, fontWeight: 700, color: C.amber, valign: 'middle' } }),
      t({ id: 'inv-digital-flow-s2-b', name: '步骤二说明', x: 318, y: 86, width: 250, height: 38, text: 'min(5500 × 8%, 500) = 440', style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.4, wrap: true } }),
      icon({ id: 'inv-digital-flow-a2', name: '流程箭头二', x: 572, y: 76, width: 24, height: 24, icon: 'chevronRight', color: '#7E93AC', strokeWidth: 2.2 }),
      t({ id: 'inv-digital-flow-s3-t', name: '步骤三标题', x: 606, y: 56, width: 220, height: 28, text: '③ 输出补助金额', style: { fontSize: 17, fontWeight: 700, color: C.amber, valign: 'middle' } }),
      t({ id: 'inv-digital-flow-s3-b', name: '步骤三说明', x: 606, y: 86, width: 220, height: 38, text: '440 万元，全程留痕可追溯', style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.4, wrap: true } }),
    ],
    { fill: '#13233C', stroke: '#2C4668', radius: 22, shadow: darkShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-digital', nextLabel: '进入：第七站 复盘与展望', nextPageId: 'inv-chfuture', ctaWidth: 430 });
  const hint = t({
    id: 'inv-digital-hint', x: 730, y: 922, width: 800, height: 34, text: '读左侧 subsidy-rule.json，在右侧完成规则预测；按 R 重做本题，按 F 切换全屏。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = pageFooter('inv-digital-footer', 26, '数字招商 · 规则引擎', C.onDarkMuted);

  add(p, h.kicker, h.num, h.title, h.sub, code, tipCard, digitalQuiz, flowCard, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(digitalQuiz, 'slideInRight', { startMode: 'delay', delay: 240, duration: 620 });
  animate(flowCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页讲“数字招商”。先读左侧 subsidy-rule.json：规则名叫研发设备补助，输入是设备投资总额与是否重点产业，公式是 min(设备投资总额 × 8%, 500)，也就是补助比例 8%、封顶 500 万元。看示例：设备投资 3000 + 2500 = 5500 万元，5500 × 8% = 440 万元，小于 500 万元封顶，所以补助 440 万元。请学生完成右侧预测题：答案选 A——440 万元，不是按封顶 500，也不是按 10% 算成 550。下方流程卡把过程拆成三步：输入数据 → 套用公式与封顶 → 输出补助金额，且全程留痕可追溯。最后点左下角热点：规则支持版本管理，政策调整时改配置并留痕，历史项目按签约时版本追溯，避免“新政策翻旧账”。',
    goal: '读懂规则引擎“输入—公式—封顶—输出”的工作方式，会按 min(设备投资 × 8%, 500) 计算研发设备补助，并理解规则版本管理的意义。',
    points: [
      '规则 = 输入字段 + 计算公式 + 封顶/条件 + 解释留痕；示例文件为 subsidy-rule.json。',
      '设备投资 3000 + 2500 = 5500 万元；5500 × 8% = 440 万元 < 500 万元封顶，补助 440 万元。',
      '“就高不重复”指同一设备不能重复叠加同类补助；封顶 500 万元意味着最高补助不超过 500 万元。',
      '规则版本管理：政策调整改配置并留痕，历史项目按签约时版本追溯计算。',
    ],
    question: '如果设备投资是 8000 万元，按这条规则应该补助多少？为什么？',
    answer: '8000 × 8% = 640 万元，超过封顶 500 万元，因此取较小值 500 万元——这就是 min(设备投资 × 8%, 500) 中“封顶”的作用。',
    operation: '阅读左侧代码块中的 formula 与 example；在右侧选择题中作答（可点提示、可重做，计入得分）；点击左下说明卡上的热点查看规则版本管理；按 R 重做本页，按 F 切换全屏；点「进入：第七站 复盘与展望」继续。',
    transition: '数字规则让政策兑现更公平、更可追溯。六站内容到这里全部走完，下一页进入复盘与展望。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 章节 07 · 复盘与展望

function buildChapterFuturePage(): Page {
  return buildChapterPage({
    prefix: 'chfuture', index: 27, chapterNo: '07', kicker: 'CHAPTER 07 · 复盘与展望',
    title: '复盘与展望', subtitle: '从一次招商到一座产业新城',
    desc: '六站走完，把知识收进一张蓝图：一条主线、五个关键词、一张未来时间表；最后用 2 道题 + 1 张通关证书，检验你的招商推介实力。',
    missionTitle: '本章任务 · 招商三件事',
    missionBody: '① 查看未来蓝图：2026—2030 年的产值与平台目标；\n② 完成随堂测验：一题判断 + 一题租金补贴计算；\n③ 为本次推介点赞，带走通关徽章与行动清单。',
    decoIcon: 'rocket', accIcon: 'star',
    highlights: [
      { label: '一条主线', color: C.amber, tip: '城市与园区 → 载体空间 → 政策红利 → 落地服务 → 实战闯关：一条“与企业共成长”的招商主线。' },
      { label: '五个关键词', color: C.blueLight, tip: '区位、产业、载体、政策、服务：企业选址最关心的五件事，也是推介时要讲清楚的五张牌。' },
      { label: '一张蓝图', color: C.amberLight, tip: '2030 年园区目标：规上工业总产值 800 亿元，省级以上研发平台 40 个，亩均税收 60 万元。' },
    ],
    ctaLabel: '查看未来蓝图', ctaTarget: 'inv-future', skipLabel: '直接随堂测验', skipTarget: 'inv-final',
    hint: '点击三个关键词热点回顾全篇要点，再选择一条路线继续。', footerLabel: '第七站 · 复盘与展望（章节过场）',
  });
}

// ---------------------------------------------------------------- 28 未来蓝图 · 2026—2030

function buildFuturePage(): Page {
  const p = page('inv-future', '未来蓝图 · 2026—2030', BG_SAND, { type: 'circle', duration: 500, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-future', index: 28, kicker: '未来蓝图 · 2026—2030', title: '未来蓝图：2030 的智造新城长这样',
    sub: '看 2025—2030 年工业总产值预测曲线，点击步骤条回看三个关键节点，再翻两张卡片认识两条“第二增长曲线”。', titleSize: 50,
  });

  const futureChart = chart({
    id: 'inv-future-chart', name: '规上工业总产值预测折线图', x: 120, y: 282, width: 900, height: 340,
    chartType: 'line', title: '规上工业总产值预测（亿元）',
    categories: ['2025', '2026', '2027', '2028', '2029', '2030'],
    series: [{ name: '规上工业总产值', values: [320, 400, 480, 590, 700, 800], color: C.amberDeep }],
    options: {
      palette: [C.amberDeep, C.navy, C.blue, C.teal], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 900, smooth: true, valuePrefix: '', valueSuffix: '', fontSize: 15, titleSize: 22, titleColor: C.navy,
      textColor: C.muted, axisColor: '#C5CED9', gridColor: '#E6E9EE', barRadius: 8, donutInner: 0.58,
      background: C.cream, radius: 24, padding: 22, legendPosition: 'top', pointRadius: 6,
    },
    shadow: cardShadow,
  });

  const futureStepper = stepper({
    id: 'inv-future-stepper', name: '未来三个关键节点步骤条', x: 120, y: 638, width: 900, height: 152,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'inv_future_step',
    steps: [
      { id: 'inv-future-step-1', title: '2026 · 强链补链', desc: '本地配套率 46% → 55%', icon: 'link' },
      { id: 'inv-future-step-2', title: '2028 · 集群成势', desc: '产值 590 亿元，新增 3 家链主', icon: 'layers' },
      { id: 'inv-future-step-3', title: '2030 · 新城成型', desc: '产值 800 亿元，研发平台 40 个', icon: 'trophy' },
    ],
    style: {
      accent: C.amberDeep, doneColor: C.amberDeep, lineColor: '#CBD5E1', titleColor: C.navy, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 19, descSize: 13.5, radius: 16,
    },
    shadow: softShadow,
  });

  const futureStatus = t({
    id: 'inv-future-status', x: 120, y: 806, width: 900, height: 82,
    text: `{{ inv_future_step == '0' ? '2026 · 强链补链：围绕 3 家链主补齐关键零部件，本地配套率从 46% 提升到 55%，落地 12 个补链项目。' : inv_future_step == '1' ? '2028 · 集群成势：规上工业总产值达到 590 亿元，新增 3 家链主企业，省级研发平台达到 28 个。' : '2030 · 新城成型：规上工业总产值 800 亿元，省级以上研发平台 40 个，亩均税收 60 万元。' }}`,
    background: { type: 'solid', color: C.note }, radius: 16, padding: 8,
    style: { fontSize: 17.5, fontWeight: 600, color: '#56431D', lineHeight: 1.55, wrap: true, valign: 'middle' },
  });

  const flipLow = flip({
    id: 'inv-future-flip-low', name: '翻牌 · 第二曲线低空经济', x: 1040, y: 282, width: 370, height: 210,
    radius: 22, titleSize: 19, bodySize: 14.5, hint: '点击卡片翻面', shadow: softShadow,
    front: { title: '第二曲线 · 低空经济', body: '提示：园区凭什么切入低空经济？', background: C.navy, color: C.onDark, accent: C.amber },
    back: { title: '低空经济：零部件 + 试飞服务', body: '依托精密制造基础，发展无人机电机、复合材料与测试服务，规划 1 条低空测试航线。', background: C.cream, color: C.ink, accent: C.navy },
  });
  const flipGreen = flip({
    id: 'inv-future-flip-green', name: '翻牌 · 第二曲线绿色智造', x: 1430, y: 282, width: 370, height: 210,
    radius: 22, titleSize: 19, bodySize: 14.5, hint: '点击卡片翻面', shadow: softShadow,
    front: { title: '第二曲线 · 绿色智造', body: '提示：零碳园区怎么建？', background: C.amberDeep, color: '#FFF9EE', accent: '#FFF3D9' },
    back: { title: '绿色智造：绿电 + 循环', body: '厂房屋顶光伏全覆盖，绿电直供比例 35%；建中水回用中心，单位产值能耗下降 18%。', background: C.cream, color: C.ink, accent: C.navy },
  });

  const progressCard = card(
    'inv-future-progress', '2030 两大目标进度卡', 1040, 506, 760, 182,
    [
      icon({ id: 'inv-future-progress-icon', name: '目标进度卡图标', x: 24, y: 12, width: 40, height: 40, icon: 'chartBar', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 12 }),
      t({ id: 'inv-future-progress-title', name: '目标进度卡标题', x: 72, y: 10, width: 500, height: 40, text: '2030 两大目标进度', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      hotspot({
        id: 'inv-future-progress-hs', name: '热点 · 目标怎么来', x: 696, y: 12, width: 44, height: 44,
        label: '目标怎么来', labelColor: C.navy, labelPosition: 'left', color: C.amberDeep, pulse: true, tipWidth: 330,
        tip: '目标按年均复合增速测算：产值从 320 亿元到 800 亿元，年均增长约 20%；规上企业数 216 → 350 家，研发平台 18 → 40 个。',
      }),
      t({ id: 'inv-future-progress-l1', name: '规上企业目标标签', x: 26, y: 58, width: 560, height: 26, text: '规上企业数：216 家 → 350 家', style: { fontSize: 16.5, fontWeight: 600, color: C.ink, valign: 'middle' } }),
      progress({ id: 'inv-future-progress-p1', name: '规上企业目标进度', x: 26, y: 88, width: 600, height: 20, value: 62, orientation: 'horizontal', trackColor: C.track, fillColor: C.amberDeep, fillColor2: C.amber, radius: 10, showLabel: true, labelColor: C.navy, fontSize: 17, labelPosition: 'right' }),
      t({ id: 'inv-future-progress-l2', name: '研发平台目标标签', x: 26, y: 116, width: 560, height: 26, text: '省级以上研发平台：18 个 → 40 个', style: { fontSize: 16.5, fontWeight: 600, color: C.ink, valign: 'middle' } }),
      progress({ id: 'inv-future-progress-p2', name: '研发平台目标进度', x: 26, y: 146, width: 600, height: 20, value: 45, orientation: 'horizontal', trackColor: C.track, fillColor: C.blue, fillColor2: C.blueLight, radius: 10, showLabel: true, labelColor: C.navy, fontSize: 17, labelPosition: 'right' }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const insightCard = card(
    'inv-future-insight', '向 2030 出发三张牌', 1040, 704, 760, 184,
    [
      icon({ id: 'inv-future-insight-icon', name: '三张牌图标', x: 22, y: 14, width: 44, height: 44, icon: 'rocket', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      t({ id: 'inv-future-insight-title', name: '三张牌标题', x: 74, y: 12, width: 560, height: 40, text: '向 2030 出发：三张牌', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
      hotspot({
        id: 'inv-future-insight-hs', name: '热点 · 三张牌怎么打', x: 698, y: 12, width: 44, height: 44,
        label: '三张牌', labelColor: C.navy, labelPosition: 'left', color: C.blue, pulse: true, tipWidth: 330,
        tip: '产业牌看“三主两新”，空间牌看“厂房—地块—研发楼”，服务牌看“一网通办 + 免申即享 + 驻厂专员”，三张牌合起来才是完整的招商推介。',
      }),
      t({ id: 'inv-future-insight-body', name: '三张牌正文', x: 24, y: 62, width: 712, height: 112, text: '① 产业牌：智能装备、电子信息、新能源新材料“三主”+ 低空经济、绿色智造“两新”；\n② 空间牌：标准厂房 + 定制地块 + 研发智造楼，按项目生命周期供给；\n③ 服务牌：一网通办、政策免申即享、服务专员驻厂，让企业来了就安心。', style: { fontSize: 16.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
    ],
    { radius: 24, shadow: softShadow },
  );

  const { prev, cta } = sideNav({ prefix: 'inv-future', nextLabel: '继续：随堂测验通关', nextPageId: 'inv-final', ctaWidth: 390 });
  const hint = t({
    id: 'inv-future-hint', x: 700, y: 922, width: 800, height: 34, text: '点击步骤条回看 2026 / 2028 / 2030 三个节点；点击两张卡片翻面看“第二曲线”。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-future-footer', 28, '未来蓝图 · 2026—2030');

  add(p, h.kicker, h.num, h.title, h.sub, futureChart, futureStepper, futureStatus, flipLow, flipGreen, progressCard, insightCard, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('inv_future_step', '0')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(futureChart, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(futureChart, 'chartReveal', { startMode: 'delay', delay: 380, duration: 1000 });
  animate(futureStepper, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(futureStatus, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(flipLow, 'card-flip', { startMode: 'delay', delay: 320, duration: 700 });
  animate(flipGreen, 'card-flip', { startMode: 'delay', delay: 400, duration: 700 });
  animate(progressCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(insightCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '收尾前站：看未来蓝图。左侧折线图是规上工业总产值预测：2025 年 320 亿元，2026 年 400 亿元，2027 年 480 亿元，2028 年 590 亿元，2029 年 700 亿元，2030 年 800 亿元，年均增速约 20%。点击步骤条切换三个关键节点：2026 强链补链，本地配套率从 46% 提升到 55%；2028 集群成势，产值 590 亿元、新增 3 家链主；2030 新城成型，产值 800 亿元、省级以上研发平台 40 个、亩均税收 60 万元。右侧两张翻牌卡片讲“第二曲线”：低空经济靠精密制造基础切入无人机电机、复合材料与试飞服务；绿色智造靠屋顶光伏、绿电直供和中水回用，把单位产值能耗降下来。最后读三张牌：产业牌、空间牌、服务牌，缺一不可。',
    goal: '能从预测数据中读出增长趋势，说出 2026 / 2028 / 2030 三个节点目标，并理解低空经济、绿色智造两条“第二曲线”与“三张牌”。',
    points: [
      '规上工业总产值预测：2025 年 320 亿元 → 2030 年 800 亿元，年均增长约 20%。',
      '三个节点：2026 强链补链（配套率 55%）、2028 集群成势（590 亿元）、2030 新城成型（800 亿元）。',
      '第二曲线：低空经济（零部件 + 试飞服务）、绿色智造（绿电 35% + 中水回用）。',
      '三张牌：产业牌（三主两新）、空间牌（厂房—地块—研发楼）、服务牌（一网通办 + 免申即享 + 驻厂专员）。',
    ],
    question: '为什么园区在“三主”之外，还要布局低空经济和绿色智造两条新赛道？',
    answer: '一是把现有精密制造、新材料的能力复用起来，降低进入新赛道的门槛；二是新赛道成长快、附加值高，能在传统产业增速放缓时接续增长；三是绿色低碳和低空经济本身就是未来的政策与市场风口，提前布局才能抢占先机。',
    operation: '点击左侧步骤条切换 2026 / 2028 / 2030 三个节点，看下方对应说明；点击右上两张卡片翻面查看“第二曲线”；点击卡片上的热点看目标测算与三张牌；按 R 复位，按 F 切换全屏；点「继续：随堂测验通关」进入第 29 页。',
    transition: '蓝图看完了，最后两关见真章：第 29 页随堂测验，一题判断、一题计算，看看你的招商通关实力。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 随堂测验 · 招商通关

function buildFinalPage(): Page {
  const p = page('inv-final', '随堂测验 · 招商通关', BG_PAPER, { type: 'blinds', duration: 440, easing: 'easeOutCubic' });

  const h = pageHeader({
    prefix: 'inv-final', index: 29, kicker: '随堂测验 · FINAL CHECK', title: '随堂测验：两关检验招商硬实力',
    sub: '第一关判断“亩均论英雄”，第二关算租金补贴；两题全对后点击「查看通关结果」，点亮「招商通关」横幅。', titleSize: 52,
  });

  const finalQuiz = quiz({
    id: 'inv-final-quiz', name: '随堂测验选择题', x: 120, y: 282, width: 820, height: 520,
    prefix: '通关第 1 关 · 选择题',
    question: '“亩均论英雄”评价工业项目，最看重的是什么？',
    options: [
      { id: 'inv-final-opt-1', text: '以亩均投资强度、亩均税收等指标评价项目质量', correct: true },
      { id: 'inv-final-opt-2', text: '只看项目总投资额，投资越大越好', correct: false },
      { id: 'inv-final-opt-3', text: '不设门槛，只要企业愿意来就供地', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'inv_final_quiz',
    explanation: '“亩均论英雄”不唯投资总额，而是用亩均投资强度、亩均税收、单位能耗产出等指标综合评价项目质量，引导土地要素向高产出项目集聚。',
    correctText: '答对了！亩均论英雄，看的是单位土地的产出与贡献。', wrongText: '再想想：评价项目质量，是看“投资总额”还是“亩均贡献”？',
    style: {
      questionColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, optionBg: '#F7F4ED', optionHoverBg: '#EFE7D8',
      accent: C.amberDeep, correctColor: C.green, wrongColor: C.coral, fontSize: 18, questionSize: 22, radius: 18,
    },
    shadow: cardShadow,
  });

  const finalBlank = fillBlank({
    id: 'inv-final-blank', name: '随堂测验填空题', x: 980, y: 282, width: 820, height: 520,
    prefix: '通关第 2 关 · 填空题',
    question: '某企业租用标准厂房 1,250 ㎡，月租金 28 元/㎡·月。请计算：年租金 ______ 万元；按 3 年 50% 租金补贴，3 年累计可获补贴 ______ 万元。',
    blanks: [
      { id: 'inv-final-blank-1', label: '第 1 空 · 年租金（万元）', placeholder: '如 42', answers: ['42', '42.0', '42.00', '42万', '42万元', '42 万元'], width: 180 },
      { id: 'inv-final-blank-2', label: '第 2 空 · 3 年累计补贴（万元）', placeholder: '如 63', answers: ['63', '63.0', '63.00', '63万', '63万元', '63 万元'], width: 180 },
    ],
    explanation: '年租金 = 1,250 × 28 × 12 = 420,000 元 = 42 万元；补贴比例 50%，3 年累计补贴 = 42 × 50% × 3 = 63 万元。注意单位换算：元 ÷ 10000 = 万元。',
    correctText: '两空全对！年租金 42 万元，3 年补贴 63 万元。', wrongText: '还有空需要再算算：先算年租金，再乘以 50% 和 3 年。',
    variableName: 'inv_final_blank',
    style: {
      questionColor: C.navy, textColor: '#263445', cardBg: C.cream, cardBorder: C.rule, inputBg: '#F7F4ED', inputBorder: '#C5D0DC',
      focusColor: C.amberDeep, accent: C.amberDeep, correctColor: C.green, wrongColor: C.coral, fontSize: 19, questionSize: 22, radius: 18,
    },
    shadow: cardShadow,
  });

  const barText = t({
    id: 'inv-final-bar-text', name: '通关状态动态提示', x: 78, y: 8, width: 1120, height: 60,
    text: `{{ inv_final_quiz == 'correct' && inv_final_blank == '1' ? '两关全对！点「查看通关结果」点亮通关横幅，领取你的招商通关徽章。' : inv_final_quiz == 'correct' ? '第 1 关已通过，再完成第 2 关填空计算，就能点亮通关横幅。' : inv_final_blank == '1' ? '第 2 关计算正确，再完成第 1 关选择题，就能点亮通关横幅。' : '依次完成两关：先选“亩均论英雄”，再算年租金与 3 年补贴。' }}`,
    style: { fontSize: 19, fontWeight: 600, color: '#56431D', lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const bar = group(
    [
      shape('roundRect', { id: 'inv-final-bar-bg', name: '通关状态条底板', x: 0, y: 0, width: 1680, height: 76, radius: 20, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'inv-final-bar-icon', name: '通关状态条图标', x: 20, y: 16, width: 44, height: 44, icon: 'flag', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F6E6C9' }, radius: 13 }),
      barText,
    ],
    { id: 'inv-final-bar', name: '随堂测验通关状态条', x: 120, y: 818, width: 1680, height: 76 },
  );
  animate(barText, 'shake', { trigger: 'manual', duration: 520 });
  const barShake = barText.animations[barText.animations.length - 1];

  const checkBtn = amberBtn({ id: 'inv-final-check', name: '查看通关结果按钮', label: '查看通关结果', x: 1400, y: 830, width: 280, height: 54, icon: 'trophy', iconPosition: 'left', fontSize: 21 });
  interact(checkBtn, 'click', [
    act.audio('inv-asset-click', false),
    act.branch(when('inv_final_quiz', 'eq', 'correct'), [
      act.branch(when('inv_final_blank', 'eq', '1'), [
        act.show('inv-final-win', 'pop'),
        act.show('inv-final-confetti', 'none'),
        act.audio('inv-asset-success', false),
      ], [
        act.play('inv-final-bar-text', barShake.id),
        act.audio('inv-asset-chime', false),
      ]),
    ], [
      act.play('inv-final-bar-text', barShake.id),
      act.audio('inv-asset-chime', false),
    ]),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });

  const winBanner = banner({
    id: 'inv-final-win', name: '随堂测验通关横幅', x: 380, y: 430, width: 1160, height: 160,
    iconName: 'trophy', accent: '#1F6B52', bg: '#E8F8EF', stroke: '#34D399',
    title: '两关全对 · 招商通关！',
    body: '年租金 42 万元、3 年补贴 63 万元都算对了；“亩均论英雄”也判断准确。接下来，把算得清、说得明的功夫带到真实项目里。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'inv-final-confetti', name: '通关彩带特效', x: 120, y: 282, width: 1680, height: 612,
    kind: 'confetti', colors: [C.amber, C.blueLight, C.teal, C.onDark, '#8FC3DC'], count: 52, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = sideNav({ prefix: 'inv-final', nextLabel: '继续：结营与行动号召', nextPageId: 'inv-summary', ctaWidth: 380 });
  const resetBtn = ghostBtn({ id: 'inv-final-reset', name: '重新开始按钮', label: '重新开始', x: 676, y: 908, width: 160, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('inv-asset-click', false), act.resetPage()]);
  const hint = t({
    id: 'inv-final-hint', x: 852, y: 922, width: 950, height: 34, text: '两题都答对后点「查看通关结果」；按 R 可重新开始本页，按 F 切换全屏。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('inv-final-footer', 29, '随堂测验 · 招商通关');

  add(p, h.kicker, h.num, h.title, h.sub, finalQuiz, finalBlank, bar, checkBtn, winBanner, confetti, prev, cta, resetBtn, hint, footer);

  interact(p, 'pageEnter', [act.setVar('inv_final_quiz', ''), act.setVar('inv_final_blank', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animateHeader(h);
  animate(finalQuiz, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(finalBlank, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(bar, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(checkBtn, 'pop', { startMode: 'delay', delay: 680, duration: 500 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 950 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '随堂测验两关。第一关选择题：“亩均论英雄”评价工业项目最看重什么？答案是 A——以亩均投资强度、亩均税收等指标评价项目质量；不唯投资总额，也不是来者不拒，而是让土地要素向高产出项目集聚。第二关填空题：某企业租用标准厂房 1,250 ㎡，月租金 28 元/㎡·月。先算年租金：1,250 × 28 × 12 = 420,000 元 = 42 万元；按 3 年、50% 补贴，累计补贴 = 42 × 50% × 3 = 63 万元。请学生在两个输入框分别填 42 和 63，点「提交检查」。两题都答对后，底部状态条会提示“两关全对”，再点「查看通关结果」，出现“招商通关”横幅并撒彩带；按 R 可重新开始本页。',
    goal: '检验“亩均论英雄”的项目评价观与租金补贴测算能力，独立完成一题判断与两空计算。',
    points: [
      '“亩均论英雄”：用亩均投资强度、亩均税收、单位能耗产出等指标综合评价项目质量。',
      '年租金 = 1,250 × 28 × 12 = 420,000 元 = 42 万元；注意 1 万元 = 10,000 元。',
      '3 年累计租金补贴 = 42 × 50% × 3 = 63 万元。',
      '两题均计入得分；答对后点「查看通关结果」触发通关横幅与彩带，按 R 可重做本页。',
    ],
    question: '同样 42 万元的年租金，如果补贴比例降到 30%，3 年累计补贴会变成多少？',
    answer: '42 × 30% × 3 = 37.8 万元，比 50% 档少了 25.2 万元。可见补贴比例每提高 10 个百分点，3 年累计相差 12.6 万元，这正是招商谈判要把年产值档位讲清楚的原因。',
    operation: '在左侧选择题中作答，在右侧两个输入框填写年租金与 3 年累计补贴后点「提交检查」；点「查看通关结果」校验是否两关全对；按 R 重新开始本页；按 F 切换全屏；点「继续：结营与行动号召」进入第 30 页。',
    transition: '通关了！最后一页，把今天的六站收进行动清单，也为这座城市点个赞。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 收尾 · 选择这里与城市共成长

function buildSummaryPage(): Page {
  const p = page(
    'inv-summary', '收尾 · 选择这里与城市共成长',
    { type: 'gradient', color: '#0F1A2B', color2: '#243F62', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'inv-summary-halo', name: '收尾光晕', x: 1150, y: 40, width: 700, height: 700,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const ring = shape('ellipse', {
    id: 'inv-summary-ring', name: '收尾轨道细环', x: 1110, y: 40, width: 760, height: 760,
    fill: { type: 'none', color: C.navy, opacity: 0 },
    stroke: { color: C.amber, width: 2, opacity: 0.22 },
  });
  const deco = icon({
    id: 'inv-summary-deco', name: '收尾奖杯主图标', x: 1320, y: 126, width: 290, height: 290,
    icon: 'trophy', color: C.amber, strokeWidth: 1.5, opacity: 0.92,
  });
  const sparkA = icon({
    id: 'inv-summary-spark-a', name: '星芒装饰 · 大', x: 1730, y: 150, width: 92, height: 92,
    icon: 'sparkles', color: C.amberLight, strokeWidth: 1.8, rotation: 12,
  });
  const sparkB = icon({
    id: 'inv-summary-spark-b', name: '星芒装饰 · 小', x: 1240, y: 400, width: 64, height: 64,
    icon: 'sparkles', color: C.blueLight, strokeWidth: 2, rotation: -14,
  });

  const kicker = t({
    id: 'inv-summary-kicker', name: '收尾栏目眉标', x: 120, y: 132, width: 900, height: 44, text: '结营 · 与城市共成长',
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'inv-summary-title', name: '收尾主标题', x: 120, y: 186, width: 990, height: 112, text: '选择这里，与城市共成长',
    style: { fontFamily: SERIF_FONT, fontSize: 70, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.2, valign: 'middle' },
  });
  const rule = shape('rect', {
    id: 'inv-summary-rule', name: '标题引导线', x: 124, y: 318, width: 54, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const subtitle = t({
    id: 'inv-summary-subtitle', name: '收尾副标题', x: 196, y: 296, width: 800, height: 52, text: '招商推介通关 · 行动清单',
    style: { fontSize: 28, fontWeight: 600, color: C.amber, valign: 'middle', letterSpacing: 1 },
  });

  const pointSpecs = [
    { key: '1', iconName: 'globe', title: '区位与产业', body: '一小时产业圈 + 三主两新，讲清企业为什么来。', tip: '12.8 km² 规划面积、1 小时产业圈、3 条高铁与 1 个综保区；三主两新撑起产业体系。' },
    { key: '2', iconName: 'layers', title: '载体与配套', body: '厂房、地块、研发楼按工艺选，15 分钟生活圈留人。', tip: '标准厂房 1,000–5,000 ㎡；人才公寓 2,400 套；教育、医疗、商业、体育 15 分钟可达。' },
    { key: '3', iconName: 'shield', title: '政策与服务', body: '算清租金、设备、人才三笔账，180 天签约到投产。', tip: '租金补贴最高 50%、设备补助最高 500 万元；交地即发证、并联审批，案例 180 天投产。' },
    { key: '4', iconName: 'chartLine', title: '会算会谈判', body: '回报回收期、情景决策、规则引擎，用数据说话。', tip: '基准情景静态回收期约 1.8 年；20 亿元产业基金 × 40% = 8 亿元；规则引擎 5500 × 8% = 440 万元。' },
  ];
  const pointCards = pointSpecs.map((spec, i) => {
    const x = 120 + (i % 2) * 440;
    const y = 364 + Math.floor(i / 2) * 148;
    return card(
      `inv-summary-point-${spec.key}`, `行动清单卡 · ${spec.title}`, x, y, 420, 132,
      [
        icon({ id: `inv-summary-point-icon-${spec.key}`, name: `行动清单图标 ${spec.key}`, x: 20, y: 18, width: 40, height: 40, icon: spec.iconName, color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#31527C' }, radius: 12 }),
        t({ id: `inv-summary-point-title-${spec.key}`, name: `行动清单标题 ${spec.key}`, x: 72, y: 14, width: 260, height: 38, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `inv-summary-point-body-${spec.key}`, name: `行动清单正文 ${spec.key}`, x: 22, y: 68, width: 380, height: 52, text: spec.body, style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
        hotspot({ id: `inv-summary-point-hs-${spec.key}`, name: `热点 · 回顾 ${spec.title}`, x: 366, y: 14, width: 40, height: 40, label: '回顾', labelColor: C.onDark, labelPosition: 'left', color: C.amberLight, pulse: true, tipWidth: 330, tip: spec.tip }),
      ],
      { fill: '#22385A', stroke: '#3F5E88', radius: 24, shadow: darkShadow },
    );
  });

  const likeBtn = btn({
    id: 'inv-summary-like', name: '为园区点赞按钮', x: 120, y: 664, width: 250, height: 56,
    label: '为园区点赞', icon: 'heart', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#F0B96B', textColor: '#14213A', fontSize: 22, fontWeight: 700, radius: 28, borderColor: C.amber, paddingX: 22 },
  });
  interact(likeBtn, 'click', [act.audio('inv-asset-click', false), act.addVar('inv_likes', '1')]);
  animate(likeBtn, 'pop', { trigger: 'click', duration: 360 });
  const likesText = t({
    id: 'inv-summary-likes', name: '点赞动态计数', x: 390, y: 676, width: 590, height: 36,
    text: '已有 {{inv_likes}} 位同学为园区点赞，你的每一票都是城市成长的动力。',
    style: { fontSize: 18, fontWeight: 600, color: C.onDarkSoft, valign: 'middle' },
  });

  const restartBtn = btn({
    id: 'inv-summary-restart', name: '再学一遍按钮', x: 120, y: 742, width: 230, height: 62,
    label: '再学一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#F0B96B', textColor: '#14213A', fontSize: 24, fontWeight: 700, radius: 31, borderColor: C.amber, paddingX: 26 },
  });
  interact(restartBtn, 'click', [act.restart()]);
  const homeBtn = darkBtn({ id: 'inv-summary-home', name: '回到封面按钮', label: '回到封面', x: 366, y: 744, width: 210, height: 58, icon: 'home', iconPosition: 'left', fontSize: 21 });
  interact(homeBtn, 'click', [act.goto('inv-cover')]);
  const fullBtn = darkBtn({ id: 'inv-summary-full', name: '全屏展示按钮', label: '全屏展示', x: 592, y: 744, width: 200, height: 58, icon: 'fit', iconPosition: 'left', fontSize: 21 });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const hint = t({
    id: 'inv-summary-hint', x: 120, y: 826, width: 860, height: 56,
    text: '按 R 可重新开始整场推介（变量与进度归零）；点击要点卡上的「回顾」热点，回看对应章节的关键数字。',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.5, wrap: true },
  });

  const resultCard = card(
    'inv-summary-result', '通关结果卡', 1060, 502, 740, 172,
    [
      icon({ id: 'inv-summary-result-icon', name: '通关结果图标', x: 24, y: 16, width: 40, height: 40, icon: 'star', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#31527C' }, radius: 12 }),
      t({ id: 'inv-summary-result-title', name: '通关结果标题', x: 76, y: 14, width: 620, height: 40, text: '通关结果 · 你可以带走', style: { fontSize: 23, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'inv-summary-chip-1', name: '通关结果胶囊 · 计分挑战', x: 24, y: 78, width: 214, height: 52, text: '6 道计分挑战', background: { type: 'solid', color: '#31527C' }, radius: 26, padding: 6, style: { fontSize: 18, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-summary-chip-2', name: '通关结果胶囊 · 徽章', x: 252, y: 78, width: 214, height: 52, text: '8 枚成长徽章', background: { type: 'solid', color: '#31527C' }, radius: 26, padding: 6, style: { fontSize: 18, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-summary-chip-3', name: '通关结果胶囊 · 证书', x: 480, y: 78, width: 220, height: 52, text: '招商通关证书', background: { type: 'solid', color: '#31527C' }, radius: 26, padding: 6, style: { fontSize: 18, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle' } }),
      t({ id: 'inv-summary-result-foot', name: '通关结果说明', x: 26, y: 138, width: 690, height: 26, text: '完成全部必答题即可解锁“招商通关”徽章，结业证书可在结果页查看。', style: { fontSize: 14.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' } }),
    ],
    { fill: '#22385A', stroke: '#3F5E88', radius: 26, shadow: darkShadow },
  );

  const quoteCard = card(
    'inv-summary-quote', '收尾寄语卡', 1060, 690, 740, 192,
    [
      icon({ id: 'inv-summary-quote-icon', name: '寄语卡图标', x: 26, y: 22, width: 44, height: 44, icon: 'book', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#31527C' }, radius: 13 }),
      t({ id: 'inv-summary-quote-text', name: '寄语正文', x: 88, y: 16, width: 628, height: 118, text: '一次成功的招商，不是把企业请进来，而是让企业在这里长大。', style: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: 700, color: C.onDark, lineHeight: 1.6, wrap: true } }),
      t({ id: 'inv-summary-quote-author', name: '寄语落款', x: 88, y: 140, width: 628, height: 34, text: '—— 智造产业园招商团队', style: { fontSize: 18, fontWeight: 600, color: C.amber, letterSpacing: 1, valign: 'middle' } }),
    ],
    { fill: '#22385A', stroke: '#3F5E88', radius: 26, shadow: darkShadow },
  );

  const num = pageNum('inv-summary-num', 30, C.onDarkMuted);
  const footer = pageFooter('inv-summary-footer', 30, '收尾 · 选择这里与城市共成长', C.onDarkMuted);

  add(p, halo, ring, deco, sparkA, sparkB, kicker, num, title, rule, subtitle, ...pointCards, likeBtn, likesText, restartBtn, homeBtn, fullBtn, resultCard, quoteCard, hint, footer);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(ring, 'fadeIn', { startMode: 'delay', delay: 0, duration: 900 });
  animate(deco, 'float', { startMode: 'delay', delay: 180, duration: 5600 });
  animate(sparkA, 'sway', { startMode: 'delay', delay: 300, duration: 6000 });
  animate(sparkB, 'pop', { startMode: 'delay', delay: 420 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 240, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 260 });
  pointCards.forEach((cv, i) => animate(cv, 'riseIn', { startMode: 'delay', delay: 360 + i * 70, duration: 560 }));
  animate(likeBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(likesText, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(homeBtn, 'riseIn', { startMode: 'delay', delay: 740 });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(resultCard, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(quoteCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 600 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '最后一页，把整场推介收束成行动清单。左侧四张卡片是今天的四个收获：区位与产业——一小时产业圈加三主两新，讲清企业为什么来；载体与配套——厂房、地块、研发楼按工艺选，15 分钟生活圈让人才愿意留下来；政策与服务——算清租金、设备、人才三笔账，用并联审批和全周期服务做到 180 天签约到投产；会算会谈判——投资回报回收期、招商谈判情景决策、数字规则引擎，用数据说话。可以请学生为园区点个赞，点赞数会实时累计；点「再学一遍」或按 R 可重新开始整场推介，点「回到封面」返回第 1 页，点「全屏展示」或按 F 进入全屏。右侧是今天的通关结果：6 道计分挑战、8 枚成长徽章、一张招商通关证书；最后读一遍寄语——一次成功的招商，不是把企业请进来，而是让企业在这里长大。',
    goal: '回顾六站知识主线，形成“区位—载体—政策—服务—会算会谈判”的行动清单，并明确课后可继续使用的通关结果与徽章。',
    points: [
      '四个收获：区位与产业、载体与配套、政策与服务、会算会谈判。',
      '关键数字：12.8 km² 规划面积、180 天签约到投产、租金补贴最高 50%、设备补助最高 500 万元、静态回收期约 1.8 年。',
      '通关结果：6 道计分挑战、8 枚成长徽章、招商通关证书；结果页可查看详细表现。',
      '操作：点「为园区点赞」累计点赞；点「再学一遍」或按 R 重新开始；点「回到封面」回到第 1 页；按 F 切换全屏。',
    ],
    question: '如果只给一位第一次来考察的企业家留一句话，你会用今天学到的哪个数字来打动他？',
    answer: '开放题。可以用“180 天签约到投产”讲效率，用“12.8 km²、三主两新”讲产业生态，用“租金补贴最高 50%、设备补助最高 500 万元”讲成本，也可以用“静态回收期约 1.8 年”讲回报。关键是数字要准、口径要清，并落到企业自己的项目上。',
    operation: '点击四张行动清单卡片上的「回顾」热点回看关键数字；点「为园区点赞」看点赞计数增长；点「再学一遍」或按 R 重启整场推介；点「回到封面」返回第 1 页；点「全屏展示」或按 F 切换全屏。',
    transition: '整场推介到此结束。谢谢大家，欢迎随时来智造产业园走一走、看一看。',
  });
  return p;
}

// ---------------------------------------------------------------- 页面组装与游戏化配置

/** 页面清单：按教学顺序组装 30 页（随批次补充） */
function buildInvestmentPages(): Page[] {
  return [
    buildCoverPage(),
    buildGoalsPage(),
    buildCityPage(),
    buildChapterCityPage(),
    buildLocationPage(),
    buildIndustryPage(),
    buildChainPage(),
    buildChapterSpacePage(),
    buildPlantPage(),
    buildComparePage(),
    buildAmenityPage(),
    buildChapterPolicyPage(),
    buildPolicyPage(),
    buildToolsPage(),
    buildTermsPage(),
    buildBlitzPage(),
    buildChapterServicePage(),
    buildProcessPage(),
    buildSortPage(),
    buildCasePage(),
    buildScenarioPage(),
    buildChapterBattlePage(),
    buildWhackPage(),
    buildRoiPage(),
    buildVotePage(),
    buildDigitalPage(),
    buildChapterFuturePage(),
    buildFuturePage(),
    buildFinalPage(),
    buildSummaryPage(),
  ];
}

/** 创建“智造产业园招商推介：与城市共成长”互动推介模板项目（30 页，1920×1080） */
export function createInvestmentPromotionTemplate(): Project {
  const pages = buildInvestmentPages();

  const assets: Asset[] = [
    svgAsset({ id: 'inv-asset-skyline', name: '智造新城主视觉.svg', svg: SKYLINE_SVG, width: 1000, height: 640 }),
    svgAsset({ id: 'inv-asset-map', name: '区位交通示意图.svg', svg: MAP_SVG, width: 1000, height: 560 }),
    svgAsset({ id: 'inv-asset-plant', name: '标准厂房剖面示意图.svg', svg: PLANT_SVG, width: 800, height: 480 }),
    chimeAsset({ id: 'inv-asset-click', name: '按钮点击音.wav', variant: 'click' }),
    chimeAsset({ id: 'inv-asset-success', name: '通关成功反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'inv-asset-chime', name: '推介提示音.wav', variant: 'chime' }),
  ];

  const project = makeProject({
    name: '智造产业园招商推介：与城市共成长',
    description:
      '面向园区招商推介与产业培训的互动演示课件（30 页，约 60 分钟）：以“城市与园区—载体空间—政策红利—落地服务—实战闯关—复盘展望”六站为主线，内含区位热点寻宝、载体参数滑块、政策测算器、政策工具包归类、术语翻牌、限时快问快答、流程连点解锁、入驻排序、打地鼠算基金、投资回报测算、营商环境投票、情景决策等 10 余个互动玩法，以及 6 道计分题与 8 枚徽章。',
    templateId: 'investment-promotion',
    pages,
    assets,
    variables: vars(
      ['inv_goal_read', '0'], ['inv_goal_1', '0'], ['inv_goal_2', '0'], ['inv_goal_3', '0'], ['inv_goal_4', '0'],
      ['inv_agenda_step', '0'],
      ['inv_map_found', '0'], ['inv_map_1', '0'], ['inv_map_2', '0'], ['inv_map_3', '0'], ['inv_map_4', '0'], ['inv_map_5', '0'], ['inv_map_6', '0'],
      ['inv_chain_match', ''],
      ['inv_plant_area', '2000'], ['inv_plant_height', '8'], ['inv_plant_load', '2'], ['inv_plant_tries', '0'],
      ['inv_amenity_pick', ''], ['inv_amenity_focus', '0'],
      ['inv_policy_area', '2000'], ['inv_policy_output', '10000'], ['inv_policy_tries', '0'],
      ['inv_tools_done', '0'],
      ['inv_term_1', '0'], ['inv_term_2', '0'], ['inv_term_3', '0'], ['inv_term_4', '0'], ['inv_term_5', '0'], ['inv_term_6', '0'], ['inv_terms_open', '0'],
      ['inv_blitz_round', '1'], ['inv_blitz_score', '0'],
      ['inv_proc_step', '0'], ['inv_proc_miss', '0'],
      ['inv_sort_order', ''],
      ['inv_case_step', '0'], ['inv_case_quiz', ''],
      ['inv_sc_round', '1'], ['inv_sc_score', '0'], ['inv_sc_pick', ''],
      ['inv_whack_hits', '0'],
      ['inv_roi_area', '2000'], ['inv_roi_output', '10000'],
      ['inv_vote_speed', '0'], ['inv_vote_policy', '0'], ['inv_vote_finance', '0'], ['inv_vote_talent', '0'], ['inv_vote_total', '0'], ['inv_vote_last', ''],
      ['inv_digital_quiz', ''],
      ['inv_future_step', '0'],
      ['inv_final_quiz', ''], ['inv_final_blank', ''],
      ['inv_likes', '0'],
    ),
  });

  applyTemplateGameFeel(project, {
    theme: 'tech',
    findPages: ['inv-location'],
    badges: [
      badge('inv-badge-explorer', '园区探索家', '连续 2 题首次作答正确', 'search', { kind: 'firstTryStreak', count: 2 }),
      badge('inv-badge-accurate', '精准招商官', '3 题以上首答正确率 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('inv-badge-nohint', '零提示达人', '2 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('inv-badge-score', '谈判高手', '累计表现分达到 500', 'chartLine', { kind: 'scoreAtLeast', points: 500 }),
      badge('inv-badge-combo', '连击先锋', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('inv-badge-retry', '越挫越勇', '答错后在本题重试答对', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('inv-badge-level', '资深推介官', '经验等级达到 Lv.2', 'rocket', { kind: 'levelAtLeast', level: 2 }),
      badge('inv-badge-complete', '招商通关', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-inv-1', '学习目标', 'inv-goals'),
      pathNode('lp-inv-2', '区位产业', 'inv-location'),
      pathNode('lp-inv-3', '载体空间', 'inv-plant'),
      pathNode('lp-inv-4', '政策测算', 'inv-policy'),
      pathNode('lp-inv-5', '落地服务', 'inv-process'),
      pathNode('lp-inv-6', '实战闯关', 'inv-whack'),
      pathNode('lp-inv-7', '结营复盘', 'inv-summary'),
    ],
    chapters: {
      'inv-goals': { index: '01', total: '07', title: '导读：学习目标', subtitle: '明确目标，开启产业园招商之旅' },
      'inv-chcity': { index: '02', total: '07', title: '城市与园区', subtitle: '从制造重镇迈向智造新城' },
      'inv-chspace': { index: '03', total: '07', title: '载体空间', subtitle: '标准厂房、定制地块与生活配套' },
      'inv-chpolicy': { index: '04', total: '07', title: '政策红利', subtitle: '租金补贴、设备补助与人才礼包' },
      'inv-chservice': { index: '05', total: '07', title: '落地服务', subtitle: '签约、建设、投产全周期陪跑' },
      'inv-chbattle': { index: '06', total: '07', title: '实战闯关', subtitle: '用四道关卡检验招商硬实力' },
      'inv-chfuture': { index: '07', total: '07', title: '复盘与展望', subtitle: '从一次招商到一座产业新城' },
    },
    transitions: {
      'inv-city': 'slideUp',
      'inv-location': 'zoom',
      'inv-industry': 'slideRight',
      'inv-chain': 'flip',
      'inv-plant': 'slideUp',
      'inv-compare': 'cube',
      'inv-amenity': 'slideLeft',
      'inv-policy': 'wipe',
      'inv-tools': 'slideDown',
      'inv-terms': 'push',
      'inv-blitz': 'zoom',
      'inv-process': 'circle',
      'inv-sort': 'blinds',
      'inv-case': 'slideLeft',
      'inv-scenario': 'flip',
      'inv-whack': 'zoom',
      'inv-roi': 'wipe',
      'inv-vote': 'push',
      'inv-digital': 'slideRight',
      'inv-future': 'circle',
      'inv-final': 'blinds',
    },
    practice: ['inv-amenity-pick'],
    hints: {
      'inv-chain-match': [
        '先找最有把握的一对：上游的关键零部件，对应的是精密减速器、伺服电机。',
        '再看中游整机——工业机器人、数控机床；下游集成——方案商与工业软件。',
        '剩下两组：检测认证→检测中心与中试平台；产业金融→产业基金与融资租赁。',
      ],
      'inv-sort-order': [
        '先判断项目是否符合园区产业方向，再谈选址与政策。',
        '签约在前、备案在后：只有签了投资协议才能办理立项备案。',
        '提示：第一步是“项目研判”，最后一步是“拿地开工”。',
      ],
      'inv-case-quiz': [
        '回看步骤条：第 15 天就完成了备案，说明前期准备很充分。',
        '想一想：180 天投产靠的是“先签约再慢慢补手续”吗？',
        '提示：正确答案与“签约前完成研判、并联审批”有关。',
      ],
      'inv-digital-quiz': [
        '先算设备投资合计：3000 + 2500 = 5500 万元。',
        '补助 = 设备投资 × 8%，再与封顶 500 万比较取较小值。',
        '提示：5500 × 8% = 440，小于 500，所以按 440 万元补助。',
      ],
      'inv-final-quiz': [
        '“亩均论英雄”看的是单位土地上的产出与贡献，而不是投资总额。',
        '排除“只看总投资”和“不设门槛”两个极端选项。',
        '提示：正确选项强调“亩均投资强度、亩均税收等指标”。',
      ],
      'inv-final-blank': [
        '年租金 = 面积 × 月租金 × 12 个月，记得把元换算成万元。',
        '第 1 空：1250 × 28 × 12 = 420000 元；第 2 空：年租金 × 3 年 × 50%。',
        '提示：第 1 空为 42，第 2 空为 63。',
      ],
    },
    goalCard: {
      title: '目标：完成产业园招商推介通关',
      points: ['读懂区位与产业体系', '会用政策与回报测算', '完成 6 道计分挑战'],
      minutes: 60,
      rewardPreview: '招商推介官电子徽章与通关证书',
    },
    hook: { text: '一片旧厂房，如何长成百亿智造高地？', x: 980, y: 930, width: 800, height: 54, fill: C.amber, color: '#15223A' },
  });
  return project;
}
