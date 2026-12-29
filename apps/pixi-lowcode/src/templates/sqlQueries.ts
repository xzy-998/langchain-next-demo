/**
 * 内置模板：SQL 查询入门：从 SELECT 到 JOIN
 *
 * 面向职场数据素养与数据库入门课堂的互动课件（30 页，1920×1080）：
 * 深空蓝控制台底色 + 信号绿高亮，六章进阶——起步（表 / 行 / 列 / 主键）、
 * 排序与截取（ORDER BY / LIMIT）、聚合与分组（COUNT / SUM / GROUP BY / HAVING）、
 * 多表连接（JOIN / ON）、实战与调优（电商日报 / 索引 / 找错 / 限时抢答）
 * 与综合闯关（情景决策 / 课堂投票 / 收官行动清单）。
 *
 * 玩法覆盖：打地鼠计数、子句拖拽排序、分组归类计数、术语记忆翻牌、
 * JOIN 连线配对、执行顺序连点、找错挑战、限时抢答、情景分支决策与实时计票。
 * 覆盖全部 21 类节点、全部节点与页面事件，内嵌 3 张原创 SVG 与 4 段 WAV 提示音。
 */

import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import { createBlankClip } from '@/shared/animationPresets';
import type { Action, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
  add,
  animate,
  applyTemplateGameFeel,
  badge,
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
  pathNode,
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
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式
/** 深空蓝 + 信号绿主色，搭配琥珀、青、玫红、紫作为功能色 */
const C = {
  navy: '#0F172A',
  navy2: '#16243D',
  navy3: '#1E2D47',
  cardDark: '#14243C',
  cardDark2: '#1A2F4B',
  slate: '#334155',
  slateSoft: '#475569',
  muted: '#64748B',
  faint: '#94A3B8',
  emerald: '#34D399',
  emeraldDeep: '#059669',
  emeraldInk: '#064E3B',
  emeraldSoft: '#D1FAE5',
  emeraldLine: '#6EE7B7',
  cyan: '#22D3EE',
  cyanDeep: '#0891B2',
  cyanInk: '#0E7490',
  cyanSoft: '#E0F7FA',
  amber: '#FBBF24',
  amberDeep: '#D97706',
  amberInk: '#78350F',
  amberSoft: '#FEF3C7',
  amberLine: '#FDE68A',
  rose: '#FB7185',
  roseDeep: '#BE123C',
  roseSoft: '#FFE4E6',
  violet: '#A78BFA',
  violetDeep: '#6D28D9',
  violetSoft: '#EDE9FE',
  bg: '#F2F6FB',
  bg2: '#E6EEF7',
  card: '#FFFFFF',
  cardAlt: '#F8FAFC',
  ink: '#0F172A',
  body: '#334155',
  line: '#CBD5E1',
  lineSoft: '#E2E8F0',
  track: '#E2E8F0',
  onDark: '#F8FAFC',
  onDarkSoft: '#CBD5E1',
  onDarkMuted: '#94A3B8',
  codeBg: '#0B1220',
  codeHead: '#16233A',
  codeText: '#E2E8F0',
} as const;

const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';
const cardShadow = { enabled: true, color: '#0F172A', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
const darkShadow = { enabled: true, color: '#020617', blur: 34, offsetX: 0, offsetY: 16, opacity: 0.42 };

// ---------------------------------------------------------------- 通用小部件与工厂

/** 内容页右上角页码角标：统一 `NN / 30` */
function pageNum(id: string, no: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码角标 ${no} / 30`,
    x: 1620,
    y: 96,
    width: 180,
    height: 36,
    text: `${no} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 栏目眉标（左上） */
function kicker(id: string, text: string, color: string = C.emeraldDeep): TextNode {
  return t({
    id,
    name: '栏目眉标',
    x: 120,
    y: 92,
    width: 1280,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 3, valign: 'middle' },
  });
}

/** 页面主标题（宋体衬线，深色墨蓝） */
function pageTitle(id: string, text: string, color: string = C.navy, fontSize = 44): TextNode {
  return t({
    id,
    name: '页面标题',
    x: 120,
    y: 126,
    width: 1480,
    height: 68,
    text,
    style: { fontFamily: SERIF_FONT, fontSize, fontWeight: 800, color, lineHeight: 1.22, wrap: false },
  });
}

/** 页面导语 */
function pageLead(id: string, text: string, color: string = C.slateSoft): TextNode {
  return t({
    id,
    name: '页面导语',
    x: 120,
    y: 194,
    width: 1560,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 400, color, valign: 'middle' },
  });
}

/** 页脚：位于左下，与右下角导航按钮错开 */
function pageFooter(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: '页脚',
    x: 120,
    y: 1004,
    width: 1180,
    height: 24,
    text,
    style: { fontSize: 15, fontWeight: 400, color: dark ? C.onDarkMuted : C.muted, valign: 'middle', letterSpacing: 0.5 },
  });
}

/** 入场动画条目：[节点, 预设, 延迟(ms), 时长(ms)] */
type EnterRow = [SceneNode, string, number?, number?];

/** 统一添加入场动画：显式 startMode:'delay' + delay，确保首拍锚点为 0 */
function enter(rows: EnterRow[]): void {
  for (const [node, preset, delay = 0, duration] of rows) {
    animate(node, preset, { startMode: 'delay', delay, ...(duration !== undefined ? { duration } : {}) });
  }
}

/** 添加循环动画（repeat:-1），放在 kicker 之前时必须 delay 为 0 */
function loop(node: SceneNode, preset: string, delay = 0, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay, ...(duration !== undefined ? { duration } : {}) });
}

/** 点击弹性放大反馈（点击触发片段，不参与入场按拍） */
function clickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click', duration: 340 });
}

/** 按压反馈手动片段：按下一瞬间缩放并提亮，松开复位 */
function pressClip(node: SceneNode, name: string): ReturnType<typeof createBlankClip> {
  const clip = createBlankClip();
  clip.name = name;
  clip.trigger = 'manual';
  clip.startMode = 'delay';
  clip.delay = 0;
  clip.duration = 170;
  clip.easing = 'easeOutQuad';
  clip.repeat = 0;
  clip.yoyo = false;
  clip.keyframes = [
    { time: 0, props: { scaleX: 1, scaleY: 1, brightness: 1 } },
    { time: 1, props: { scaleX: 0.94, scaleY: 0.94, brightness: 1.15 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 底部导航按钮：左「上一页」右「下一页」，与页脚错位摆放 */
function navRow(
  prefix: string,
  prevId: string | null,
  nextId: string | null,
  opts: { prevLabel?: string; nextLabel?: string } = {},
): ButtonNode[] {
  const nodes: ButtonNode[] = [];
  if (prevId) {
    const prev = btn({
      id: `${prefix}-prev`,
      name: '上一页按钮',
      x: 1390,
      y: 972,
      width: 158,
      height: 46,
      label: opts.prevLabel ?? '上一页',
      icon: 'arrowLeft',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: C.card,
        hoverBackground: '#EEF3FA',
        textColor: C.navy,
        fontSize: 18,
        fontWeight: 600,
        radius: 23,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 16,
      },
    });
    interact(prev, 'click', [act.goto(prevId)]);
    clickPop(prev);
    nodes.push(prev);
  }
  if (nextId) {
    const next = btn({
      id: `${prefix}-next`,
      name: '下一页按钮',
      x: 1560,
      y: 972,
      width: 240,
      height: 46,
      label: opts.nextLabel ?? '下一页',
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: {
        background: C.navy,
        hoverBackground: '#1E293B',
        textColor: C.emerald,
        fontSize: 18,
        fontWeight: 700,
        radius: 23,
        borderColor: C.navy,
        borderWidth: 0,
        paddingX: 20,
      },
    });
    interact(next, 'click', [act.goto(nextId)]);
    clickPop(next);
    nodes.push(next);
  }
  return nodes;
}

interface BtnOpt {
  id: string;
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fontSize?: number;
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow';
}

/** 主操作按钮：信号绿胶囊 */
function emeraldBtn(o: BtnOpt): ButtonNode {
  const h = o.height ?? 54;
  return btn({
    id: o.id,
    name: o.name,
    x: o.x,
    y: o.y,
    width: o.width,
    height: h,
    label: o.label,
    icon: o.icon ?? 'arrowRight',
    iconPosition: o.iconPosition ?? 'right',
    hoverEffect: o.hoverEffect ?? 'lift',
    style: {
      background: C.emerald,
      hoverBackground: '#6EE7B7',
      textColor: C.navy,
      fontSize: o.fontSize ?? 21,
      fontWeight: 700,
      radius: Math.round(h / 2),
      borderColor: C.emerald,
      paddingX: 22,
    },
  });
}

/** 深蓝主按钮（浅色页面） */
function navyBtn(o: BtnOpt): ButtonNode {
  const h = o.height ?? 54;
  return btn({
    id: o.id,
    name: o.name,
    x: o.x,
    y: o.y,
    width: o.width,
    height: h,
    label: o.label,
    icon: o.icon ?? 'arrowRight',
    iconPosition: o.iconPosition ?? 'right',
    hoverEffect: o.hoverEffect ?? 'lift',
    style: {
      background: C.navy,
      hoverBackground: '#1E293B',
      textColor: C.onDark,
      fontSize: o.fontSize ?? 21,
      fontWeight: 700,
      radius: Math.round(h / 2),
      borderColor: C.navy,
      paddingX: 22,
    },
  });
}

/** 浅色次按钮（白底描边） */
function ghostBtn(o: BtnOpt): ButtonNode {
  const h = o.height ?? 54;
  return btn({
    id: o.id,
    name: o.name,
    x: o.x,
    y: o.y,
    width: o.width,
    height: h,
    label: o.label,
    icon: o.icon ?? '',
    iconPosition: o.iconPosition ?? 'left',
    hoverEffect: o.hoverEffect ?? 'lift',
    style: {
      background: C.card,
      hoverBackground: '#EEF3FA',
      textColor: C.navy,
      fontSize: o.fontSize ?? 19,
      fontWeight: 600,
      radius: Math.round(h / 2),
      borderColor: C.line,
      borderWidth: 2,
      paddingX: 18,
    },
  });
}

/** 深色页面上的描边次按钮 */
function darkGhostBtn(o: BtnOpt): ButtonNode {
  const h = o.height ?? 52;
  return btn({
    id: o.id,
    name: o.name,
    x: o.x,
    y: o.y,
    width: o.width,
    height: h,
    label: o.label,
    icon: o.icon ?? '',
    iconPosition: o.iconPosition ?? 'left',
    hoverEffect: o.hoverEffect ?? 'lift',
    style: {
      background: '#16283F',
      hoverBackground: '#1F3550',
      textColor: C.onDark,
      fontSize: o.fontSize ?? 19,
      fontWeight: 600,
      radius: Math.round(h / 2),
      borderColor: '#35527A',
      borderWidth: 2,
      paddingX: 18,
    },
  });
}

type ChipTone = 'emerald' | 'amber' | 'cyan' | 'rose' | 'violet' | 'plain' | 'dark';
const CHIP_TONES: Record<ChipTone, { bg: string; hover: string; text: string; border: string; borderWidth: number }> = {
  emerald: { bg: C.emerald, hover: '#6EE7B7', text: C.navy, border: C.emerald, borderWidth: 0 },
  amber: { bg: C.amber, hover: '#FCD34D', text: C.navy, border: C.amber, borderWidth: 0 },
  cyan: { bg: C.cyan, hover: '#67E8F9', text: C.navy, border: C.cyan, borderWidth: 0 },
  rose: { bg: C.rose, hover: '#FDA4AF', text: '#FFFFFF', border: C.rose, borderWidth: 0 },
  violet: { bg: C.violet, hover: '#C4B5FD', text: '#1E1B4B', border: C.violet, borderWidth: 0 },
  plain: { bg: C.card, hover: '#EEF3FA', text: C.navy, border: C.line, borderWidth: 2 },
  dark: { bg: '#16283F', hover: '#1F3550', text: C.onDark, border: '#35527A', borderWidth: 2 },
};

/** 小号胶囊按钮 */
function chipBtn(o: BtnOpt & { tone: ChipTone; radius?: number }): ButtonNode {
  const h = o.height ?? 46;
  const tone = CHIP_TONES[o.tone];
  return btn({
    id: o.id,
    name: o.name,
    x: o.x,
    y: o.y,
    width: o.width,
    height: h,
    label: o.label,
    icon: o.icon ?? '',
    iconPosition: o.iconPosition ?? 'left',
    hoverEffect: o.hoverEffect ?? 'lift',
    style: {
      background: tone.bg,
      hoverBackground: tone.hover,
      textColor: tone.text,
      fontSize: o.fontSize ?? 18,
      fontWeight: 700,
      radius: o.radius ?? Math.round(h / 2),
      borderColor: tone.border,
      borderWidth: tone.borderWidth,
      paddingX: 16,
    },
  });
}

/** 浅色卡片底板 */
function lightCard(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { radius?: number; fill?: string; fill2?: string; stroke?: string; angle?: number; shadow?: boolean } = {},
): SceneNode {
  return shape('roundRect', {
    id,
    name: '卡片底板',
    x,
    y,
    width: w,
    height: h,
    radius: opts.radius ?? 24,
    fill: opts.fill2
      ? { type: 'linear', color: opts.fill ?? C.card, color2: opts.fill2, angle: opts.angle ?? 155, opacity: 1 }
      : { type: 'solid', color: opts.fill ?? C.card },
    stroke: { color: opts.stroke ?? C.lineSoft, width: 1.5 },
    ...(opts.shadow === false ? {} : { shadow: cardShadow }),
  });
}

/** 深色卡片底板 */
function darkCard(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { radius?: number; fill?: string; fill2?: string; stroke?: string; angle?: number } = {},
): SceneNode {
  return shape('roundRect', {
    id,
    name: '深色卡片底板',
    x,
    y,
    width: w,
    height: h,
    radius: opts.radius ?? 24,
    fill: opts.fill2
      ? { type: 'linear', color: opts.fill ?? C.cardDark, color2: opts.fill2, angle: opts.angle ?? 150, opacity: 1 }
      : { type: 'solid', color: opts.fill ?? C.cardDark },
    stroke: { color: opts.stroke ?? '#2B4468', width: 1.5 },
    shadow: darkShadow,
  });
}

interface BannerInput {
  id: string;
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bg: string;
  stroke: string;
  iconName: string;
  iconColor: string;
  iconBg: string;
  title: string;
  body?: string;
  titleColor: string;
  bodyColor?: string;
  visible?: boolean;
  titleSize?: number;
}

/** 状态横幅（成功 / 提醒 / 提示），默认初始隐藏 */
function bannerCard(input: BannerInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      id: `${input.id}-bg`,
      name: '横幅底板',
      x: 0,
      y: 0,
      width: input.w,
      height: input.h,
      radius: 18,
      fill: { type: 'solid', color: input.bg },
      stroke: { color: input.stroke, width: 1.5 },
    }),
    icon({
      id: `${input.id}-icon`,
      name: '横幅图标',
      x: 14,
      y: Math.round((input.h - 36) / 2),
      width: 36,
      height: 36,
      icon: input.iconName,
      color: input.iconColor,
      strokeWidth: 2.2,
      background: { type: 'solid', color: input.iconBg },
      radius: 11,
    }),
    t({
      id: `${input.id}-title`,
      name: '横幅标题',
      x: 60,
      y: input.body ? 7 : 0,
      width: input.w - 74,
      height: input.body ? 28 : input.h,
      text: input.title,
      style: {
        fontSize: input.titleSize ?? 20,
        fontWeight: 700,
        color: input.titleColor,
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
    }),
  ];
  if (input.body) {
    children.push(
      t({
        id: `${input.id}-body`,
        name: '横幅说明',
        x: 60,
        y: 34,
        width: input.w - 74,
        height: input.h - 40,
        text: input.body,
        style: { fontSize: 15, fontWeight: 400, color: input.bodyColor ?? input.titleColor, lineHeight: 1.4, wrap: true },
      }),
    );
  }
  return group(children, {
    id: input.id,
    name: input.name ?? '状态横幅（初始隐藏）',
    x: input.x,
    y: input.y,
    width: input.w,
    height: input.h,
    visible: input.visible ?? false,
  });
}

/** 全屏粒子特效（默认隐藏，由交互触发） */
function celebration(id: string, name: string, kind: 'confetti' | 'sparkles' | 'bubbles' | 'fireflies', colors: string[], count = 44): SceneNode {
  return effect({
    id,
    name,
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind,
    colors,
    count,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
}

// ---------------------------------------------------------------- 内嵌原创 SVG 素材

/** 封面主视觉：SQL 查询控制台（深色界面 + 结果表 + 柱状图），760×520 */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 520" width="760" height="520">
  <defs>
    <linearGradient id="hPanel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#142742"/>
      <stop offset="1" stop-color="#0A1729"/>
    </linearGradient>
    <linearGradient id="hCode" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0A1424"/>
      <stop offset="1" stop-color="#0D1D32"/>
    </linearGradient>
    <linearGradient id="hBar" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#059669"/>
      <stop offset="1" stop-color="#34D399"/>
    </linearGradient>
    <linearGradient id="hChip" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1B3352"/>
      <stop offset="1" stop-color="#122640"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="756" height="516" rx="32" fill="url(#hPanel)" stroke="#2A4668" stroke-width="2"/>
  <circle cx="650" cy="80" r="120" fill="#34D399" opacity="0.08"/>
  <circle cx="90" cy="450" r="130" fill="#22D3EE" opacity="0.06"/>

  <rect x="28" y="28" width="704" height="48" rx="16" fill="#1A3152"/>
  <circle cx="54" cy="52" r="7" fill="#FB7185"/>
  <circle cx="76" cy="52" r="7" fill="#FBBF24"/>
  <circle cx="98" cy="52" r="7" fill="#34D399"/>
  <text x="124" y="58" font-family="'Cascadia Code', Consolas, monospace" font-size="16" fill="#94A3B8">query_console.sql</text>
  <rect x="610" y="38" width="100" height="28" rx="14" fill="#0E2439" stroke="#2A4668"/>
  <text x="660" y="57" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="14" fill="#34D399" text-anchor="middle">离线可跑</text>

  <rect x="28" y="92" width="436" height="248" rx="20" fill="url(#hCode)" stroke="#22395A" stroke-width="1.5"/>
  <g font-family="'Cascadia Code', Consolas, monospace" font-size="16">
    <text x="46" y="124" fill="#64748B">1</text>
    <text x="72" y="124" fill="#34D399">SELECT</text>
    <text x="144" y="124" fill="#E2E8F0">city,</text>
    <text x="202" y="124" fill="#FBBF24">COUNT(*)</text>
    <text x="296" y="124" fill="#E2E8F0">AS orders</text>
    <text x="46" y="156" fill="#64748B">2</text>
    <text x="72" y="156" fill="#34D399">FROM</text>
    <text x="122" y="156" fill="#E2E8F0">orders</text>
    <text x="46" y="188" fill="#64748B">3</text>
    <text x="72" y="188" fill="#22D3EE">WHERE</text>
    <text x="138" y="188" fill="#E2E8F0">status =</text>
    <text x="224" y="188" fill="#FBBF24">'已支付'</text>
    <text x="46" y="220" fill="#64748B">4</text>
    <text x="72" y="220" fill="#34D399">GROUP BY</text>
    <text x="164" y="220" fill="#E2E8F0">city</text>
    <text x="46" y="252" fill="#64748B">5</text>
    <text x="72" y="252" fill="#34D399">ORDER BY</text>
    <text x="164" y="252" fill="#E2E8F0">orders</text>
    <text x="236" y="252" fill="#F472B6">DESC</text>
    <text x="46" y="284" fill="#64748B">6</text>
    <text x="72" y="284" fill="#34D399">LIMIT</text>
    <text x="136" y="284" fill="#FBBF24">3</text>
    <text x="160" y="284" fill="#E2E8F0">;</text>
  </g>
  <rect x="44" y="300" width="404" height="26" rx="13" fill="#0F2038"/>
  <text x="58" y="318" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#7DD3FC">执行计划：Index Scan · 0.04 s · 返回 3 行</text>

  <rect x="482" y="92" width="250" height="248" rx="20" fill="#12233C" stroke="#22395A" stroke-width="1.5"/>
  <text x="502" y="124" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="16" font-weight="700" fill="#F8FAFC">查询结果</text>
  <rect x="500" y="138" width="214" height="34" rx="8" fill="#1B3352"/>
  <text x="514" y="160" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#94A3B8">city</text>
  <text x="700" y="160" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#94A3B8" text-anchor="end">orders</text>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="15">
    <text x="514" y="200" fill="#E2E8F0">上海</text>
    <text x="700" y="200" fill="#34D399" font-weight="700" text-anchor="end">128</text>
    <text x="514" y="236" fill="#E2E8F0">杭州</text>
    <text x="700" y="236" fill="#34D399" font-weight="700" text-anchor="end">96</text>
    <text x="514" y="272" fill="#E2E8F0">北京</text>
    <text x="700" y="272" fill="#34D399" font-weight="700" text-anchor="end">74</text>
  </g>
  <rect x="500" y="292" width="214" height="3" rx="1.5" fill="#22395A"/>
  <text x="514" y="322" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#94A3B8">GROUP BY city · 3 个分组</text>

  <rect x="28" y="360" width="436" height="132" rx="20" fill="#12233C" stroke="#22395A" stroke-width="1.5"/>
  <text x="48" y="390" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="15" font-weight="700" fill="#F8FAFC">各城市已支付订单</text>
  <rect x="60" y="430" width="46" height="44" rx="8" fill="url(#hBar)"/>
  <rect x="128" y="414" width="46" height="60" rx="8" fill="url(#hBar)"/>
  <rect x="196" y="438" width="46" height="36" rx="8" fill="url(#hBar)"/>
  <rect x="264" y="422" width="46" height="52" rx="8" fill="url(#hBar)" opacity="0.55"/>
  <rect x="332" y="408" width="46" height="66" rx="8" fill="url(#hBar)"/>
  <rect x="400" y="446" width="40" height="28" rx="8" fill="url(#hBar)" opacity="0.4"/>

  <rect x="482" y="360" width="250" height="132" rx="20" fill="url(#hChip)" stroke="#2A4668" stroke-width="1.5"/>
  <text x="502" y="394" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="15" fill="#94A3B8">实时指标</text>
  <text x="502" y="428" font-family="'Cascadia Code', Consolas, monospace" font-size="24" font-weight="700" fill="#34D399">0.04 s</text>
  <text x="502" y="458" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#7DD3FC">命中索引 idx_city_status</text>
  <text x="502" y="482" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#94A3B8">扫描行数 1,204 → 3</text>
</svg>`;

/** 关系表结构示意：主键与外键，760×340 */
const SCHEMA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 340" width="760" height="340">
  <defs>
    <marker id="scArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#059669"/>
    </marker>
  </defs>
  <rect x="2" y="2" width="756" height="336" rx="24" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <text x="26" y="40" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="21" font-weight="800" fill="#0F172A">两张表如何关联：主键 → 外键</text>
  <text x="26" y="64" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#64748B">customers 的 id 是主键；orders 的 customer_id 是外键，指向 customers.id</text>

  <rect x="26" y="86" width="286" height="196" rx="16" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="26" y="86" width="286" height="38" rx="16" fill="#0F172A"/>
  <rect x="26" y="108" width="286" height="16" fill="#0F172A"/>
  <text x="44" y="112" font-family="'Cascadia Code', Consolas, monospace" font-size="15" font-weight="700" fill="#34D399">customers</text>
  <rect x="36" y="134" width="266" height="36" rx="8" fill="#D1FAE5"/>
  <text x="48" y="158" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#064E3B">id</text>
  <rect x="196" y="140" width="42" height="24" rx="12" fill="#059669"/>
  <text x="217" y="157" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">主键</text>
  <text x="48" y="198" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#334155">name</text>
  <text x="48" y="232" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#334155">city</text>
  <text x="48" y="266" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#64748B">一行 = 一位客户</text>

  <rect x="448" y="86" width="286" height="196" rx="16" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="448" y="86" width="286" height="38" rx="16" fill="#0F172A"/>
  <rect x="448" y="108" width="286" height="16" fill="#0F172A"/>
  <text x="466" y="112" font-family="'Cascadia Code', Consolas, monospace" font-size="15" font-weight="700" fill="#34D399">orders</text>
  <rect x="458" y="134" width="266" height="36" rx="8" fill="#E0F7FA"/>
  <text x="470" y="158" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#0E7490">order_id</text>
  <rect x="618" y="140" width="42" height="24" rx="12" fill="#0891B2"/>
  <text x="639" y="157" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">主键</text>
  <rect x="458" y="178" width="266" height="36" rx="8" fill="#FEF3C7"/>
  <text x="470" y="202" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#78350F">customer_id</text>
  <rect x="594" y="184" width="66" height="24" rx="12" fill="#F59E0B"/>
  <text x="627" y="201" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">外键</text>
  <text x="470" y="240" font-family="'Cascadia Code', Consolas, monospace" font-size="15" fill="#334155">amount</text>
  <text x="470" y="270" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#64748B">一行 = 一笔订单</text>

  <path d="M 312 152 C 348 152 356 196 440 196" fill="none" stroke="#059669" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6" marker-end="url(#scArrow)"/>
  <rect x="322" y="124" width="110" height="26" rx="13" fill="#ECFDF5" stroke="#6EE7B7"/>
  <text x="377" y="142" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" font-weight="700" fill="#064E3B" text-anchor="middle">外键引用主键</text>

  <text x="26" y="316" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#64748B">表 = 二维结构 · 行 = 一条记录 · 列 = 一个字段 · 主键唯一标识一行 · 外键建立表间关系</text>
</svg>`;

/** JOIN 连接示意：两张表 + ON 连接 + 结果表，760×420 */
const JOIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 420" width="760" height="420">
  <rect x="2" y="2" width="756" height="416" rx="24" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <text x="26" y="40" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="21" font-weight="800" fill="#0F172A">JOIN 连接示意：ON 就是两张表的接头</text>
  <text x="26" y="64" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="13" fill="#64748B">订单表只有 customer_id，客户姓名在客户表——按主键 = 外键把两表连起来</text>

  <rect x="26" y="92" width="224" height="150" rx="14" fill="#E0F7FA" stroke="#67E8F9" stroke-width="1.5"/>
  <text x="42" y="122" font-family="'Cascadia Code', Consolas, monospace" font-size="15" font-weight="700" fill="#0E7490">customers</text>
  <text x="42" y="154" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#0F172A">id   name</text>
  <text x="42" y="182" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1    林晓</text>
  <text x="42" y="208" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">2    陈默</text>
  <text x="42" y="234" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#64748B">主键：id</text>

  <rect x="510" y="92" width="224" height="170" rx="14" fill="#D1FAE5" stroke="#6EE7B7" stroke-width="1.5"/>
  <text x="526" y="122" font-family="'Cascadia Code', Consolas, monospace" font-size="15" font-weight="700" fill="#064E3B">orders</text>
  <text x="526" y="154" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#0F172A">order_id  customer_id</text>
  <text x="526" y="182" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1001      1</text>
  <text x="526" y="208" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1002      1</text>
  <text x="526" y="234" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1003      2</text>
  <text x="526" y="256" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#64748B">外键：customer_id</text>

  <path d="M 250 160 C 330 160 360 160 440 160" fill="none" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="250" cy="160" r="6" fill="#0891B2"/>
  <circle cx="440" cy="160" r="6" fill="#059669"/>
  <rect x="288" y="122" width="154" height="30" rx="15" fill="#0F172A"/>
  <text x="365" y="142" font-family="'Cascadia Code', Consolas, monospace" font-size="12" font-weight="700" fill="#34D399" text-anchor="middle">ON c.id = o.customer_id</text>

  <rect x="26" y="270" width="708" height="118" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="42" y="298" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="14" font-weight="700" fill="#0F172A">连接结果（INNER JOIN）</text>
  <text x="42" y="326" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">order_id  name  amount</text>
  <text x="42" y="350" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1001      林晓   520</text>
  <text x="42" y="374" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1002      林晓   680</text>
  <text x="320" y="350" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1003      陈默   610</text>
  <text x="320" y="374" font-family="'Cascadia Code', Consolas, monospace" font-size="14" fill="#334155">1004      陈默   430</text>
  <text x="572" y="326" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#059669">只保留能匹配上的行</text>
  <text x="572" y="350" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#0E7490">LEFT JOIN 还会带上</text>
  <text x="572" y="374" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="12" fill="#0E7490">没有订单的客户</text>
</svg>`;

/** 模板内嵌素材：3 张原创 SVG 图示 + 4 段 WAV 提示音（全部为 data URL） */
function buildSqlAssets(): Asset[] {
  return [
    svgAsset({ id: 'sql-asset-hero', name: 'SQL 查询控制台主视觉.svg', svg: HERO_SVG, width: 760, height: 520 }),
    svgAsset({ id: 'sql-asset-schema', name: '关系表主键与外键示意.svg', svg: SCHEMA_SVG, width: 760, height: 340 }),
    svgAsset({ id: 'sql-asset-join', name: 'JOIN 连接示意.svg', svg: JOIN_SVG, width: 760, height: 420 }),
    chimeAsset({ id: 'sql-audio-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'sql-audio-success', name: '答对反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'sql-audio-click', name: '按钮点击音.wav', variant: 'click' }),
    chimeAsset({ id: 'sql-audio-alert', name: '提醒音.wav', variant: 'alert' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page('sql-p1', '查询控制台', { type: 'gradient', color: C.navy, color2: '#122B3C', angle: 135 });

  // 背景装饰（位于所有文字下层；循环动画 delay 0，保证首拍锚点为 0）
  const glow = shape('ellipse', {
    id: 'sql-p1-glow',
    name: '封面绿色光晕',
    x: 1010,
    y: 40,
    width: 840,
    height: 840,
    fill: { type: 'solid', color: C.emerald, opacity: 0.12 },
  });
  const ring = shape('ellipse', {
    id: 'sql-p1-ring',
    name: '封面装饰光环',
    x: 1210,
    y: 120,
    width: 600,
    height: 600,
    fill: { type: 'none', color: C.emerald },
    stroke: { color: C.emerald, width: 2, opacity: 0.26 },
  });
  loop(glow, 'pulseLoop', 0, 5800);
  loop(ring, 'float', 0, 6400);

  const hero = img({
    id: 'sql-p1-hero',
    name: 'SQL 控制台主视觉',
    x: 1030,
    y: 158,
    width: 770,
    height: 527,
    assetId: 'sql-asset-hero',
    fit: 'contain',
    radius: 28,
    alt: 'SQL 查询控制台主视觉：左侧是 SELECT、FROM、WHERE、GROUP BY、ORDER BY、LIMIT 查询语句，右侧是城市订单查询结果表与柱状图',
    border: { color: '#2A4668', width: 0 },
  });
  const decoIcon = icon({
    id: 'sql-p1-deco',
    name: '装饰数据库图标',
    x: 1650,
    y: 704,
    width: 104,
    height: 104,
    icon: 'database',
    color: C.emerald,
    strokeWidth: 1.7,
    background: { type: 'solid', color: '#16283F' },
    radius: 28,
  });
  loop(decoIcon, 'float-x', 0, 5200);

  const rule = shape('rect', {
    id: 'sql-p1-rule',
    name: '标题引导线',
    x: 160,
    y: 250,
    width: 56,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.emerald },
  });
  const kicker = t({
    id: 'sql-p1-kicker',
    name: '封面眉标',
    x: 232,
    y: 228,
    width: 760,
    height: 44,
    text: '数据素养课 · SQL FOUNDATIONS',
    style: { fontSize: 26, fontWeight: 700, color: C.emerald, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'sql-p1-title',
    name: '主标题',
    x: 156,
    y: 280,
    width: 860,
    height: 140,
    text: 'SQL 查询入门',
    style: { fontFamily: SERIF_FONT, fontSize: 106, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15, wrap: false },
  });
  const sub = t({
    id: 'sql-p1-sub',
    name: '副标题',
    x: 160,
    y: 428,
    width: 820,
    height: 86,
    text: '从 SELECT 到 JOIN',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 700, color: C.emerald, letterSpacing: 2, lineHeight: 1.2, wrap: false },
  });
  const desc = t({
    id: 'sql-p1-desc',
    name: '封面导语',
    x: 164,
    y: 538,
    width: 780,
    height: 154,
    text: '从一张表、一条 SELECT 出发，学会用 WHERE 筛选、ORDER BY 排序、GROUP BY 分组，再用 JOIN 把多张表连起来。本课共 30 页，大约 60 分钟，用课堂小游戏把查询练成肌肉记忆。',
    style: { fontSize: 23, fontWeight: 400, color: '#CBD5E1', lineHeight: 1.85, wrap: true },
  });

  const cta = btn({
    id: 'sql-p1-start',
    name: '开始学习按钮',
    x: 160,
    y: 724,
    width: 292,
    height: 72,
    label: '开始学习',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: C.emerald, hoverBackground: '#6EE7B7', textColor: C.navy, fontSize: 28, fontWeight: 800, radius: 36, borderColor: C.emerald, paddingX: 30 },
  });
  const ctaPress = pressClip(cta, '开始学习按压反馈');
  interact(cta, 'click', [act.goto('sql-p2')]);
  interact(cta, 'hoverEnter', [act.show('sql-p1-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('sql-p1-start-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('sql-p1-start', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('sql-p1-start', ctaPress.id, true)]);

  const fullBtn = darkGhostBtn({
    id: 'sql-p1-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 474,
    y: 734,
    width: 176,
    height: 52,
    icon: 'monitor',
    iconPosition: 'left',
    fontSize: 20,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundBtn = btn({
    id: 'sql-p1-sound',
    name: '提示音按钮',
    x: 666,
    y: 734,
    width: 168,
    height: 52,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#16283F', hoverBackground: '#1F3550', textColor: C.onDark, fontSize: 20, fontWeight: 700, radius: 26, borderColor: '#35527A', borderWidth: 2, paddingX: 16 },
  });
  const soundPress = pressClip(soundBtn, '提示音按钮按压反馈');
  interact(soundBtn, 'click', [
    act.toggleVar('sql_sound'),
    act.branch(
      when('sql_sound', 'truthy'),
      [act.audio('sql-audio-chime', false), act.show('sql-p1-sound-tip', 'fade')],
      [act.stopAudio(), act.hide('sql-p1-sound-tip', 'fade')],
    ),
  ]);
  interact(soundBtn, 'hoverEnter', [act.show('sql-p1-sound-tip', 'rise')]);
  interact(soundBtn, 'hoverLeave', [act.hide('sql-p1-sound-tip', 'fade')]);
  interact(soundBtn, 'pressDown', [act.play('sql-p1-sound', soundPress.id)]);
  interact(soundBtn, 'pressUp', [act.stop('sql-p1-sound', soundPress.id, true)]);

  const hint = t({
    id: 'sql-p1-hint',
    name: '封面操作提示',
    x: 160,
    y: 812,
    width: 800,
    height: 32,
    text: '点击「开始学习」进入第 2 页 · 共 30 页 · 约 60 分钟 · 按 F 全屏 · 数字键 1 快速开始',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('sql-p1-num', '01', C.onDarkMuted);
  const footer = t({
    id: 'sql-p1-footer',
    name: '封面页脚',
    x: 120,
    y: 1004,
    width: 900,
    height: 24,
    text: 'SQL 查询入门：从 SELECT 到 JOIN · 共 30 页 · 互动式数据素养课',
    style: { fontSize: 15, fontWeight: 400, color: '#7D93AE', valign: 'middle', letterSpacing: 0.5 },
  });

  // 两张初始隐藏的提示卡（悬停或点击按钮时出现）
  const startTip = group(
    [
      shape('roundRect', {
        id: 'sql-p1-start-tip-bg',
        name: '开始学习提示底板',
        x: 0,
        y: 0,
        width: 420,
        height: 92,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.emerald, width: 2 },
        shadow: cardShadow,
      }),
      icon({ id: 'sql-p1-start-tip-icon', name: '开始学习提示图标', x: 16, y: 24, width: 40, height: 40, icon: 'keyboard', color: C.navy, strokeWidth: 2.1 }),
      t({
        id: 'sql-p1-start-tip-text',
        name: '开始学习提示文字',
        x: 68,
        y: 12,
        width: 336,
        height: 68,
        text: '按数字键 1 或点击「开始学习」进入第 2 页；按 F 可切换全屏演示。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'sql-p1-start-tip', name: '开始学习提示卡（初始隐藏）', x: 1010, y: 716, width: 420, height: 92, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', {
        id: 'sql-p1-sound-tip-bg',
        name: '提示音说明底板',
        x: 0,
        y: 0,
        width: 420,
        height: 92,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.emerald, width: 2 },
        shadow: cardShadow,
      }),
      icon({ id: 'sql-p1-sound-tip-icon', name: '提示音说明图标', x: 16, y: 24, width: 40, height: 40, icon: 'music', color: C.navy, strokeWidth: 2.1 }),
      t({
        id: 'sql-p1-sound-tip-text',
        name: '提示音说明文字',
        x: 68,
        y: 12,
        width: 336,
        height: 68,
        text: '单击切换 SQL 提示音，双击重播答对音效；按住按钮看控制台缩放反馈。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'sql-p1-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1010, y: 824, width: 420, height: 92, visible: false },
  );
  const toast = t({
    id: 'sql-p1-toast',
    name: '收起提示短提示',
    x: 160,
    y: 856,
    width: 760,
    height: 34,
    text: '查询提示已收起，点按钮或按数字键 1 继续查表。',
    visible: false,
    style: { fontSize: 18, fontWeight: 600, color: C.emerald, valign: 'middle' },
  });

  add(p, glow, ring, hero, decoIcon, rule, kicker, title, sub, desc, cta, fullBtn, soundBtn, hint, num, startTip, soundTip, toast, footer);
  void startTip;
  void soundTip;

  enter([
    [rule, 'wipeIn', 0, 600],
    [kicker, 'riseIn', 90, 460],
    [title, 'riseIn', 160, 640],
    [hero, 'zoomIn', 240, 640],
    [sub, 'riseIn', 320, 560],
    [desc, 'fadeIn', 450, 560],
    [cta, 'zoomIn', 560, 480],
    [fullBtn, 'zoomIn', 620, 440],
    [soundBtn, 'zoomIn', 660, 440],
    [hint, 'fadeIn', 680, 420],
    [num, 'fadeIn', 690, 400],
    [footer, 'fadeIn', 700, 420],
  ]);

  interact(p, 'keyDown', [act.goto('sql-p2')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('sql-p1-start-tip', 'fade'),
    act.hide('sql-p1-sound-tip', 'fade'),
    act.show('sql-p1-toast', 'pop'),
    act.wait(1800),
    act.hide('sql-p1-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('sql_sound', 'off'),
    act.wait(900),
    act.show('sql-p1-start-tip', 'fade'),
    act.wait(3200),
    act.hide('sql-p1-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '同学们好！欢迎来到「SQL 查询入门：从 SELECT 到 JOIN」。先看右侧这张查询控制台：左边一条 SQL 查询，从 SELECT 选列、WHERE 筛选、GROUP BY 分组，到 ORDER BY 排序和 LIMIT 截断；右边就是它返回的结果表。本课共 30 页，大约 60 分钟，分成六章：起步、排序与截取、聚合与分组、多表连接、实战与调优、综合闯关；每一章都有可以动手的小游戏和练习，比如打地鼠计数、拖拽排序、记忆翻牌、连线配对和情景决策。请一位同学说说：你平时在 Excel 里做过筛选和排序吗？SQL 就是把那些操作写成一句话。随后点击「开始学习」，或按数字键 1 进入第 2 页；按 F 可切换全屏。',
    goal: '用一张查询控制台主视觉点明「查询语句 → 结果表」的主线，并说明 30 页 / 约 60 分钟、六章互动的课程结构。',
    points: [
      'SQL 是操作数据表的语言：一条查询由 SELECT、FROM、WHERE、GROUP BY、ORDER BY、LIMIT 等子句组成。',
      '本课共 30 页，大约 60 分钟，六章递进：起步 → 排序与截取 → 聚合与分组 → 多表连接 → 实战与调优 → 综合闯关。',
      '每一章都配有小游戏或练习：打地鼠计数、子句拖拽排序、术语记忆翻牌、JOIN 连线配对、执行顺序连点、找错挑战与的情景决策。',
      '学会用「业务问题 → 数据表 → 一句 SQL → 结果表」的思路思考问题。',
    ],
    question: '在 Excel 里你会用筛选、排序和分类汇总，那么 SQL 把哪三件事写进了查询里？',
    answer: '筛选对应 WHERE，排序对应 ORDER BY，分类汇总对应 GROUP BY 加聚合函数；SQL 把这些操作写成一条可重复执行的语句。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击「提示音」开关课堂提示音，悬停可看说明；点击空白画布可收起提示卡。',
    transition: '带着「一条查询怎样从表里找出答案」这个问题，我们先进入第 01 章，看看目标与课程地图。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 第 01 章 · 学习目标与课程地图
function buildChapter1Page(): Page {
  const p = page('sql-p2', '第 01 章 · 起步：读懂一张表', { type: 'gradient', color: C.navy, color2: '#122B3C', angle: 140 });

  const glowA = shape('ellipse', { id: 'sql-p2-glow-a', name: '左上绿色光晕', x: 60, y: 40, width: 620, height: 620, fill: { type: 'solid', color: C.emerald, opacity: 0.1 } });
  const glowB = shape('ellipse', { id: 'sql-p2-glow-b', name: '右下青色光晕', x: 1280, y: 440, width: 600, height: 600, fill: { type: 'solid', color: C.cyan, opacity: 0.08 } });
  loop(glowA, 'pulseLoop', 0, 6000);
  loop(glowB, 'pulseLoop', 0, 6800);

  const kickerN = kicker('sql-p2-kicker', 'CHAPTER 01 / 06 · 起步 · 学习目标与课程地图', C.emerald);
  const num = pageNum('sql-p2-num', '02', C.onDarkMuted);
  const title = pageTitle('sql-p2-title', '起步：读懂一张表', C.onDark, 52);
  const sub = pageLead('sql-p2-lead', '认识表、行、列与第一条 SELECT', C.onDarkSoft);

  const bigNo = t({
    id: 'sql-p2-bigno',
    name: '章节大号数字 01',
    x: 120,
    y: 260,
    width: 360,
    height: 234,
    text: '01',
    opacity: 0.3,
    style: { fontFamily: SERIF_FONT, fontSize: 196, fontWeight: 800, color: C.emerald, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const bigCap = t({
    id: 'sql-p2-bigcap',
    name: '章节英文标注',
    x: 120,
    y: 502,
    width: 360,
    height: 30,
    text: 'C H A P T E R  0 1',
    style: { fontSize: 16, fontWeight: 700, color: C.emerald, align: 'center', valign: 'middle', letterSpacing: 4, wrap: false },
  });

  const keywordSpecs = [
    { text: '表 Table', x: 120, y: 560 },
    { text: '行 Row', x: 304, y: 560 },
    { text: '列 Column', x: 120, y: 614 },
    { text: '主键 PK', x: 304, y: 614 },
  ];
  const keywordPills = keywordSpecs.map((k, i) =>
    t({
      id: `sql-p2-kw-${i + 1}`,
      name: `关键词胶囊 · ${k.text}`,
      x: k.x,
      y: k.y,
      width: 170,
      height: 44,
      text: k.text,
      background: { type: 'solid', color: '#16283F' },
      radius: 12,
      padding: 4,
      style: { fontSize: 17, fontWeight: 600, color: C.emeraldLine, align: 'center', valign: 'middle' },
    }),
  );
  const leftNote = t({
    id: 'sql-p2-note',
    name: '左侧说明',
    x: 120,
    y: 684,
    width: 360,
    height: 96,
    text: '数据表是一切查询的起点：先认得表与列，才知道能查什么、怎么查。',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.6, wrap: true },
  });
  const decoIcon = icon({
    id: 'sql-p2-deco',
    name: '装饰星芒图标',
    x: 180,
    y: 800,
    width: 76,
    height: 76,
    icon: 'sparkles',
    color: C.emerald,
    strokeWidth: 1.8,
    background: { type: 'solid', color: '#16283F' },
    radius: 20,
  });
  loop(decoIcon, 'sway', 0, 6800);

  // 课程路线面板：六个章节按钮（可跳转到各章章节页）
  const routeBg = darkCard('sql-p2-route-bg', 536, 244, 1264, 262, { stroke: '#2B4468', radius: 26 });
  const routeTitle = t({
    id: 'sql-p2-route-title',
    name: '课程路线标题',
    x: 560,
    y: 256,
    width: 540,
    height: 42,
    text: '课程路线 · 六章进阶',
    style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.35 },
  });
  const routeHint = t({
    id: 'sql-p2-route-hint',
    name: '课程路线提示',
    x: 1120,
    y: 260,
    width: 656,
    height: 32,
    text: '点击章节卡片可直接跳到对应章节',
    style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle' },
  });
  const routeSpecs = [
    { no: '01', label: '01 · 起步：读懂一张表', target: 'sql-p2', iconName: 'database', active: true },
    { no: '02', label: '02 · 排序：ORDER BY', target: 'sql-p7', iconName: 'list', active: false },
    { no: '03', label: '03 · 聚合：GROUP BY', target: 'sql-p12', iconName: 'chartBar', active: false },
    { no: '04', label: '04 · 连接：JOIN', target: 'sql-p17', iconName: 'link', active: false },
    { no: '05', label: '05 · 实战：调优', target: 'sql-p22', iconName: 'zap', active: false },
    { no: '06', label: '06 · 闯关：综合', target: 'sql-p27', iconName: 'trophy', active: false },
  ];
  const routeButtons = routeSpecs.map((item, i) => {
    const b = btn({
      id: `sql-p2-route-${i + 1}`,
      name: `课程路线 · ${item.no}`,
      x: 560 + (i % 3) * 402,
      y: 314 + Math.floor(i / 3) * 88,
      width: 386,
      height: 78,
      label: item.label,
      icon: item.iconName,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: item.active ? C.emerald : '#16283F',
        hoverBackground: item.active ? '#6EE7B7' : '#1F3550',
        textColor: item.active ? C.navy : C.onDark,
        fontSize: 20,
        fontWeight: 700,
        radius: 20,
        borderColor: item.active ? C.emerald : '#35527A',
        borderWidth: item.active ? 0 : 2,
        paddingX: 20,
      },
    });
    interact(b, 'click', [act.goto(item.target)]);
    clickPop(b);
    return b;
  });

  // 三条学习目标卡片
  const goalSpecs = [
    { iconName: 'database', accent: C.emerald, tint: '#123A36', title: '看懂一张表', desc: '分清表、行、列、主键与外键，知道数据从哪里来、表与表怎么关联。' },
    { iconName: 'target', accent: C.cyan, tint: '#0F3746', title: '写出有效查询', desc: '用 SELECT / WHERE / ORDER BY / LIMIT 精确拿到想要的那几行。' },
    { iconName: 'layers', accent: C.amber, tint: '#463A18', title: '汇总并连接', desc: '用 GROUP BY 做统计，再用 JOIN 把客户、订单等多张表连起来。' },
  ];
  const goalCards = goalSpecs.map((g, i) => {
    const id = `sql-p2-goal-${i + 1}`;
    const card = group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '目标卡底板', x: 0, y: 0, width: 402, height: 236, radius: 24, fill: { type: 'solid', color: C.cardDark }, stroke: { color: '#2B4468', width: 1.5 }, shadow: darkShadow }),
        icon({ id: `${id}-icon`, name: '目标图标', x: 24, y: 22, width: 54, height: 54, icon: g.iconName, color: g.accent, strokeWidth: 2.1, background: { type: 'solid', color: g.tint }, radius: 16 }),
        t({ id: `${id}-no`, name: '目标序号', x: 300, y: 26, width: 80, height: 38, text: `0${i + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: 700, color: '#3E5B7D', align: 'right', valign: 'middle' } }),
        t({ id: `${id}-title`, name: '目标标题', x: 24, y: 96, width: 354, height: 42, text: g.title, style: { fontSize: 27, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${id}-desc`, name: '目标说明', x: 24, y: 142, width: 354, height: 80, text: g.desc, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
      ],
      { id, name: `学习目标卡片 ${i + 1}`, x: 536 + i * 426, y: 522, width: 402, height: 236 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    interact(card, 'click', [act.audio('sql-audio-click', false)]);
    return card;
  });

  const tipBtn = chipBtn({
    id: 'sql-p2-tip-btn',
    name: '查看课堂约定按钮',
    label: '查看课堂约定',
    x: 536,
    y: 782,
    width: 250,
    height: 48,
    icon: 'lightbulb',
    tone: 'emerald',
    fontSize: 18,
  });
  const tipCard = group(
    [
      shape('roundRect', { id: 'sql-p2-tip-bg', name: '课堂约定底板', x: 0, y: 0, width: 984, height: 56, radius: 18, fill: { type: 'solid', color: '#132840' }, stroke: { color: '#2B4468', width: 1.5 } }),
      icon({ id: 'sql-p2-tip-icon', name: '课堂约定图标', x: 16, y: 12, width: 32, height: 32, icon: 'flag', color: C.emerald, strokeWidth: 2.1 }),
      t({ id: 'sql-p2-tip-text', name: '课堂约定文字', x: 58, y: 0, width: 910, height: 56, text: '课堂约定：先猜后验、动手操作；每完成一个互动，就在学案上记下一个 SQL 关键词。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle' } }),
    ],
    { id: 'sql-p2-tip', name: '课堂约定卡片（初始隐藏）', x: 806, y: 778, width: 984, height: 56, visible: false },
  );
  interact(tipBtn, 'click', [act.toggle('sql-p2-tip', 'rise')]);
  clickPop(tipBtn);

  const cta = emeraldBtn({
    id: 'sql-p2-cta',
    name: '进入认识数据表按钮',
    label: '进入第 3 页：认识数据表',
    x: 536,
    y: 860,
    width: 420,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 22,
  });
  interact(cta, 'click', [act.goto('sql-p3')]);
  clickPop(cta);

  const note = t({
    id: 'sql-p2-bottom-note',
    name: '底部提示',
    x: 980,
    y: 870,
    width: 680,
    height: 40,
    text: '每章 4–5 页，配 1 个小游戏或练习；按右方向键也可以翻页。',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const hs = hotspot({
    id: 'sql-p2-hs',
    name: '热点 · 学习建议',
    x: 1712,
    y: 860,
    width: 52,
    height: 52,
    label: '学习建议',
    labelColor: C.onDark,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '按 01→06 的顺序学习：先读懂表结构，再学筛选排序、聚合分组，最后多表连接与实战调优；每章都有小游戏可以动手练。',
  });
  interact(hs, 'click', [act.audio('sql-audio-click', false)]);
  clickPop(hs);

  const footer = pageFooter('sql-p2-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 02 / 30 · 第 01 章 起步：读懂一张表', true);

  add(
    p,
    glowA,
    glowB,
    kickerN,
    num,
    title,
    sub,
    bigNo,
    bigCap,
    ...keywordPills,
    leftNote,
    decoIcon,
    routeBg,
    routeTitle,
    routeHint,
    ...routeButtons,
    ...goalCards,
    tipBtn,
    tipCard,
    cta,
    note,
    hs,
    footer,
  );

  enter([
    [kickerN, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 520],
    [sub, 'fadeIn', 140, 420],
    [bigNo, 'zoomIn', 180, 600],
    [bigCap, 'fadeIn', 240, 400],
    [routeBg, 'riseIn', 260, 520],
    [routeTitle, 'fadeIn', 300, 400],
    [routeHint, 'fadeIn', 320, 400],
    ...routeButtons.map((b, i): EnterRow => [b, 'riseIn', 330 + i * 40, 420]),
    ...goalCards.map((g, i): EnterRow => [g, 'riseIn', 500 + i * 45, 500]),
    [tipBtn, 'zoomIn', 630, 420],
    [cta, 'zoomIn', 660, 440],
    [note, 'fadeIn', 680, 400],
    [hs, 'zoomIn', 690, 420],
    [num, 'fadeIn', 100, 400],
    [footer, 'fadeIn', 700, 420],
  ]);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎进入第 01 章「起步：读懂一张表」。这一页既是章节过场，也是本课的课程地图。先看左侧的大号数字 01 与四个关键词：表 Table、行 Row、列 Column、主键 PK——这是后面所有查询的地基。右侧六张路线卡对应六章：01 起步、02 排序 ORDER BY、03 聚合 GROUP BY、04 连接 JOIN、05 实战调优、06 综合闯关，点击任意一张可以直接跳到那一章的章节页。下面是三条学习目标：看懂一张表、写出有效查询、汇总并连接。请同学们先想一想：如果你是一家店的店长，你会把客户信息放在哪张表、订单信息又放在哪张表？把这个问题带进下一页。',
    goal: '以章节页形式交代第 01 章「起步：读懂一张表」的学习目标、六章路线与课堂约定，帮助学生建立课程全局观。',
    points: [
      '本课六章路线：01 起步 → 02 排序与截取 → 03 聚合与分组 → 04 多表连接 → 05 实战与调优 → 06 综合闯关。',
      '三个学习目标：看懂表、行、列、主键与外键；写出 SELECT / WHERE / ORDER BY / LIMIT；用 GROUP BY 与 JOIN 汇总和连接数据。',
      '点击路线卡可跳转到对应章节页；点击「查看课堂约定」可展开课堂规则。',
      '课堂约定：先猜后验、动手操作，每完成一个互动就记下一个 SQL 关键词。',
    ],
    question: '如果把「客户」和「订单」放进同一张表，会带来什么问题？',
    answer: '同一客户下多单时，客户姓名、电话等字段会重复存储；一旦客户改了地址，要改很多行，还容易产生不一致。所以把客户和订单拆成两张表，用主键、外键关联更合理。',
    operation: '点击六张路线卡可跳到对应章节；点击「查看课堂约定」展开规则卡片；点击三条目标卡片会弹动并播放点击音；点击右侧「学习建议」热点查看学习顺序；点击「进入第 3 页：认识数据表」开始本章；按 F 切换全屏。',
    transition: '带着「客户和订单要不要放在同一张表」的问题，我们进入第 3 页，先把表、行、列、主键和外键认清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 表、行、列与主键
function buildTablesPage(): Page {
  const p = page('sql-p3', '表、行、列与主键', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p3-kicker', '01 / 数据表基础 · TABLES & KEYS');
  const num = pageNum('sql-p3-num', '03');
  const title = pageTitle('sql-p3-title', '表、行、列：数据是怎么组织起来的');
  const lead = pageLead('sql-p3-lead', '关系数据库用一张张二维表存数据：一行是一条记录，一列是一个字段，主键唯一标识一行。');

  const schemaImg = img({
    id: 'sql-p3-img',
    name: '关系表主键与外键示意图',
    x: 120,
    y: 244,
    width: 760,
    height: 340,
    assetId: 'sql-asset-schema',
    fit: 'contain',
    radius: 22,
    alt: '关系表结构示意图：customers 表的 id 是主键，orders 表的 customer_id 是外键，指向 customers.id，用箭头表示表间关联',
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });

  const hsPk = hotspot({
    id: 'sql-p3-hs-pk',
    name: '热点 · 主键',
    x: 160,
    y: 598,
    width: 48,
    height: 48,
    label: '主键 PK',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.emeraldDeep,
    pulse: true,
    tipWidth: 320,
    tip: '主键（Primary Key）唯一标识表中的一行，不能重复也不能为空，例如 customers.id、orders.order_id。',
  });
  const hsFk = hotspot({
    id: 'sql-p3-hs-fk',
    name: '热点 · 外键',
    x: 470,
    y: 598,
    width: 48,
    height: 48,
    label: '外键 FK',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.amberDeep,
    pulse: true,
    tipWidth: 320,
    tip: '外键（Foreign Key）引用另一张表的主键，用来建立表间关系，例如 orders.customer_id 指向 customers.id。',
  });
  const hsRowCol = hotspot({
    id: 'sql-p3-hs-rowcol',
    name: '热点 · 行与列',
    x: 760,
    y: 598,
    width: 48,
    height: 48,
    label: '行与列',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.cyanDeep,
    pulse: true,
    tipWidth: 320,
    tip: '一行是一条记录（如一位客户），一列是一个字段（如 city）；写查询前先认清列名与数据类型。',
  });
  for (const h of [hsPk, hsFk, hsRowCol]) {
    interact(h, 'click', [act.audio('sql-audio-click', false)]);
    clickPop(h);
  }

  const keyCard = group(
    [
      lightCard('sql-p3-key-bg', 0, 0, 760, 216, { radius: 22 }),
      icon({ id: 'sql-p3-key-icon', name: '关键词图标', x: 26, y: 22, width: 44, height: 44, icon: 'book', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 }),
      t({ id: 'sql-p3-key-title', name: '关键词标题', x: 84, y: 22, width: 400, height: 44, text: '三个关键词，先把表认清楚', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p3-key-l1', name: '关键词 · 表', x: 28, y: 80, width: 706, height: 36, text: '表 Table：由行和列组成的二维结构，一张表围绕一个主题（如客户、订单）。', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p3-key-l2', name: '关键词 · 行', x: 28, y: 122, width: 706, height: 36, text: '行 Row：一条记录，例如一位客户、一笔订单。', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p3-key-l3', name: '关键词 · 列', x: 28, y: 164, width: 706, height: 36, text: '列 Column：一个字段（属性），例如 name、city、amount。', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p3-key', name: '三个关键词卡片', x: 120, y: 664, width: 760, height: 216 },
  );

  const studentTable = table({
    id: 'sql-p3-table',
    name: 'students 学生表样例',
    x: 920,
    y: 244,
    width: 880,
    height: 292,
    columns: ['student_id', 'name', 'major', 'city'],
    rows: [
      ['1001', '林晓', '计算机', '上海'],
      ['1002', '陈默', '数据科学', '北京'],
      ['1003', '周舟', '统计学', '杭州'],
      ['1004', '苏然', '信息管理', '广州'],
      ['1005', '顾宁', '软件工程', '成都'],
    ],
    columnWeights: [1.1, 0.9, 1.2, 0.8],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 16,
      rowHeight: 44,
      headerHeight: 50,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const tQuiz = quiz({
    id: 'sql-p3-quiz',
    name: '主键选择随堂小测',
    x: 920,
    y: 550,
    width: 880,
    height: 400,
    prefix: '',
    question: '下面哪一列最适合做 orders 表的主键？',
    options: [
      { id: 'sql-p3-opt-a', text: 'order_id：每笔订单的唯一编号', correct: true },
      { id: 'sql-p3-opt-b', text: 'customer_id：同一客户会下多单', correct: false },
      { id: 'sql-p3-opt-c', text: 'amount：订单金额可能重复', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p3',
    explanation: '主键必须唯一且不能为空：一笔订单有唯一的 order_id；同一客户会下多单、金额也会重复，都不适合做主键。',
    correctText: '答对了！order_id 唯一标识每一笔订单。',
    wrongText: '再想想：主键要能唯一标识一行，哪一列不会重复？',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const nav = navRow('sql-p3', 'sql-p2', 'sql-p4');
  const footer = pageFooter('sql-p3-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 03 / 30 · 表、行、列与主键');

  add(
    p,
    kickerN,
    num,
    title,
    lead,
    schemaImg,
    hsPk,
    hsFk,
    hsRowCol,
    keyCard,
    studentTable,
    tQuiz,
    ...nav,
    footer,
  );

  enter([
    [kickerN, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 520],
    [lead, 'fadeIn', 140, 420],
    [schemaImg, 'zoomIn', 190, 600],
    [studentTable, 'slideInRight', 260, 600],
    [hsPk, 'zoomIn', 330, 420],
    [hsFk, 'zoomIn', 370, 420],
    [hsRowCol, 'zoomIn', 410, 420],
    [keyCard, 'riseIn', 380, 520],
    [tQuiz, 'slideInRight', 470, 560],
    [nav[0], 'riseIn', 600, 420],
    [nav[1], 'riseIn', 640, 420],
    [num, 'fadeIn', 100, 400],
    [footer, 'fadeIn', 680, 400],
  ]);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左侧这张「两张表如何关联」的示意图：customers（客户表）有 id、name、city 三列，其中 id 是主键；orders（订单表）有 order_id、customer_id、amount，其中 order_id 是主键，customer_id 是外键，指向 customers.id。右侧是一张 students 表：student_id、name、major、city——一行就是一位学生，一列就是一个字段。请三位同学分别点击主键、外键、行与列三个热点，读一读解释。接着完成右下角小测：哪一列最适合做 orders 表的主键？答案是 order_id，因为同一客户会下多单、金额也会重复，只有订单编号唯一。记住了：主键唯一且非空，外键负责把两张表连起来。',
    goal: '厘清表、行、列、主键、外键五个基础概念，并能根据「唯一且非空」判断哪一列适合做主键。',
    points: [
      '表是二维结构；一行是一条记录，一列是一个字段（属性）。',
      '主键唯一标识一行且不能为空，例如 students.student_id、orders.order_id。',
      '外键引用另一张表的主键来建立关联，例如 orders.customer_id → customers.id。',
      '判断主键看两点：是否唯一、是否非空；会重复的列（customer_id、amount）不能做主键。',
    ],
    question: 'orders 表里已经有 order_id 做主键了，为什么还要有 customer_id 这一列？',
    answer: 'customer_id 是外键，指向 customers 表的主键 id。有了它，订单才能和客户对应起来，查询时才能用 JOIN 把客户姓名、城市等信息拼到订单上。',
    operation: '点击主键、外键、行与列三个热点查看概念解释；点击右下角选择题作答并查看解析；点击「上一页 / 下一页」切换页面；按 F 切换全屏。',
    transition: '认识了表和列，下一步就是写出第一条查询：用 SELECT 决定看哪些列，用 FROM 决定去哪里取。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 SELECT 与 FROM 基础
function buildSelectPage(): Page {
  const p = page('sql-p4', 'SELECT 与 FROM 基础', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p4-kicker', '01 / 查询入门 · SELECT & FROM');
  const num = pageNum('sql-p4-num', '04');
  const title = pageTitle('sql-p4-title', 'SELECT：先想清楚查什么，再写查询');
  const lead = pageLead('sql-p4-lead', 'SELECT 决定输出哪些列，FROM 决定数据来自哪张表；用 AS 给列起别名，用 * 查看全部列。');

  const codeNode = codeBlock({
    id: 'sql-p4-code',
    name: '第一条 SELECT 查询',
    x: 120,
    y: 244,
    width: 780,
    height: 262,
    language: 'sql',
    filename: 'query_01.sql',
    code: 'SELECT name AS 姓名,\n       city AS 城市,\n       joined_at AS 注册日期\nFROM customers;',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 4],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 19,
      lineHeight: 1.75,
      radius: 18,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const runBtn = emeraldBtn({
    id: 'sql-p4-run',
    name: '运行查询按钮',
    label: '运行查询',
    x: 940,
    y: 244,
    width: 220,
    height: 52,
    icon: 'play',
    iconPosition: 'left',
    fontSize: 21,
  });
  const rowsText = t({
    id: 'sql-p4-rows',
    name: '执行结果摘要（初始隐藏）',
    x: 1180,
    y: 250,
    width: 620,
    height: 40,
    text: '已执行 · 返回 5 行 · 用时 0.02 s',
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: C.emeraldDeep, align: 'right', valign: 'middle' },
  });

  const placeholder = group(
    [
      shape('roundRect', { id: 'sql-p4-ph-bg', name: '结果占位底板', x: 0, y: 0, width: 860, height: 290, radius: 22, fill: { type: 'solid', color: '#EEF3FA' }, stroke: { color: C.line, width: 2 } }),
      icon({ id: 'sql-p4-ph-icon', name: '执行图标', x: 402, y: 72, width: 56, height: 56, icon: 'play', color: C.emeraldDeep, strokeWidth: 2.2, background: { type: 'solid', color: C.emeraldSoft }, radius: 16 }),
      t({ id: 'sql-p4-ph-title', name: '占位标题', x: 100, y: 146, width: 660, height: 42, text: '点击「运行查询」查看结果', style: { fontSize: 26, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
      t({ id: 'sql-p4-ph-desc', name: '占位说明', x: 100, y: 194, width: 660, height: 36, text: '执行 SELECT … FROM customers 后，这里会显示 5 行查询结果。', style: { fontSize: 18, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle' } }),
    ],
    { id: 'sql-p4-placeholder', name: '结果占位卡', x: 940, y: 312, width: 860, height: 290 },
  );

  const resultTable = table({
    id: 'sql-p4-result',
    name: 'SELECT 查询结果表（初始隐藏）',
    x: 940,
    y: 312,
    width: 860,
    height: 290,
    visible: false,
    columns: ['姓名', '城市', '注册日期'],
    rows: [
      ['林晓', '上海', '2025-03-12'],
      ['陈默', '北京', '2025-05-08'],
      ['周舟', '上海', '2025-06-21'],
      ['苏然', '广州', '2025-07-02'],
      ['顾宁', '成都', '2025-08-19'],
    ],
    columnWeights: [1, 1, 1.3],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 20,
      rowHeight: 42,
      headerHeight: 48,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  interact(runBtn, 'click', [
    act.audio('sql-audio-click', false),
    act.hide('sql-p4-placeholder', 'fade'),
    act.show('sql-p4-result', 'pop'),
    act.show('sql-p4-rows', 'rise'),
  ]);
  clickPop(runBtn);

  const tabsNode = tabs({
    id: 'sql-p4-tabs',
    name: 'SELECT 四个要点标签页',
    x: 120,
    y: 540,
    width: 780,
    height: 356,
    activeIndex: 0,
    layout: 'top',
    items: [
      { id: 'sql-p4-tab-1', label: 'SELECT 列', title: 'SELECT：选出要看的列', body: 'SELECT 后面列出要输出的列，用逗号分隔；列的顺序就是结果的列顺序。', icon: 'list' },
      { id: 'sql-p4-tab-2', label: 'FROM 表', title: 'FROM：指定数据来源', body: 'FROM 后面写表名，告诉数据库去哪张表取数据；表名要与库中的名称一致。', icon: 'database' },
      { id: 'sql-p4-tab-3', label: '* 全部列', title: '*：查看全部列', body: 'SELECT * 返回表中所有列，适合探索数据；正式报表建议只取需要的列，减少传输。', icon: 'grid' },
      { id: 'sql-p4-tab-4', label: 'AS 别名', title: 'AS：给列起别名', body: 'AS 把列名改成更易读的展示名，例如 joined_at AS 注册日期；别名只影响展示，不改表结构。', icon: 'tag' },
    ],
    style: {
      accent: C.emeraldDeep,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      tabBg: '#EEF3FA',
      activeTabColor: C.navy,
      tabColor: C.slateSoft,
      titleColor: C.navy,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 26,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  const tipCard = group(
    [
      lightCard('sql-p4-tip-bg', 0, 0, 860, 152, { radius: 22 }),
      icon({ id: 'sql-p4-tip-icon', name: '小贴士图标', x: 22, y: 20, width: 42, height: 42, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 }),
      t({ id: 'sql-p4-tip-title', name: '小贴士标题', x: 78, y: 20, width: 500, height: 42, text: '查询小贴士', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p4-tip-l1', name: '小贴士一', x: 26, y: 68, width: 810, height: 26, text: '① 关键字大小写不敏感，但建议大写：SELECT、FROM、AS。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p4-tip-l2', name: '小贴士二', x: 26, y: 96, width: 810, height: 26, text: '② 列清单用逗号分隔，最后一个列名后面不要多写逗号。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p4-tip-l3', name: '小贴士三', x: 26, y: 124, width: 810, height: 26, text: '③ 每条语句以英文分号 ; 结尾，方便区分多条语句。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p4-tip', name: '查询小贴士卡片', x: 940, y: 624, width: 860, height: 152 },
  );

  const hs = hotspot({
    id: 'sql-p4-hs',
    name: '热点 · 书写顺序与执行顺序',
    x: 1716,
    y: 786,
    width: 48,
    height: 48,
    label: '执行顺序预告',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: '书写从 SELECT 开始，执行却从 FROM 开始——第 16 页会用步骤条详细拆解 SQL 的执行顺序。',
  });
  interact(hs, 'click', [act.audio('sql-audio-click', false)]);
  clickPop(hs);

  const hint = t({
    id: 'sql-p4-hint',
    name: '底部提示',
    x: 940,
    y: 792,
    width: 620,
    height: 40,
    text: '切换标签页看四个要点；点击「运行查询」把语句变成结果表。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  const nav = navRow('sql-p4', 'sql-p3', 'sql-p5');
  const footer = pageFooter('sql-p4-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 04 / 30 · SELECT 与 FROM 基础');

  add(p, kickerN, num, title, lead, codeNode, runBtn, rowsText, placeholder, resultTable, tabsNode, tipCard, hs, hint, ...nav, footer);

  enter([
    [kickerN, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 520],
    [lead, 'fadeIn', 140, 420],
    [codeNode, 'riseIn', 190, 560],
    [runBtn, 'zoomIn', 260, 440],
    [placeholder, 'fadeIn', 320, 440],
    [tabsNode, 'slideInLeft', 380, 560],
    [tipCard, 'riseIn', 460, 520],
    [hs, 'zoomIn', 520, 420],
    [hint, 'fadeIn', 560, 400],
    [nav[0], 'riseIn', 600, 420],
    [nav[1], 'riseIn', 640, 420],
    [num, 'fadeIn', 100, 400],
    [footer, 'fadeIn', 680, 400],
  ]);

  interact(p, 'pageEnter', [
    act.show('sql-p4-placeholder', 'none'),
    act.hide('sql-p4-result', 'none'),
    act.hide('sql-p4-rows', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们写第一条查询。看左上角的代码：SELECT name AS 姓名、city AS 城市、joined_at AS 注册日期，FROM customers。SELECT 后面是我们要看的列，FROM 后面是数据来自哪张表；AS 给列起了中文别名。点击「运行查询」，右下角会弹出结果表：5 行、3 列，列名就是别名。接着切换下方四个标签页：SELECT 列、FROM 表、* 全部列、AS 别名。提醒两点：列清单用逗号分隔、最后一个列名后不要多写逗号；语句用英文分号结尾。再点一下右侧热点，记住「书写从 SELECT 开始，执行从 FROM 开始」——第 16 页会详细讲执行顺序。',
    goal: '掌握 SELECT 列清单、FROM 表名、* 与 AS 别名的写法，理解查询语句与结果表的一一对应关系。',
    points: [
      'SELECT 决定输出哪些列与列顺序；FROM 决定数据来自哪张表。',
      'AS 给列起别名（如 joined_at AS 注册日期），只影响展示，不改表结构。',
      'SELECT * 查看全部列，适合探索数据；正式报表只取需要的列。',
      '关键字建议大写，列清单用逗号分隔，最后不要多写逗号，语句以分号结尾。',
      '书写顺序从 SELECT 开始，但执行顺序从 FROM 开始。',
    ],
    question: '「SELECT name AS 姓名, city AS 城市 FROM customers;」这条查询会返回几列？列名分别是什么？',
    answer: '返回 2 列，列名是「姓名」和「城市」（AS 起了别名）；FROM customers 决定数据来自 customers 表，没有写 WHERE 会返回表中全部行。',
    operation: '点击「运行查询」显示结果表与执行摘要；点击四个标签页切换知识模块；点击右侧热点查看执行顺序预告；按 F 切换全屏；底部按钮翻页。',
    transition: '能查出想要的列了，但如果表里有几千行、只想要满足条件的那几行怎么办？下一页学 WHERE。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 WHERE 条件筛选
function buildWherePage(): Page {
  const p = page('sql-p5', 'WHERE 条件筛选', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p5-kicker', '01 / 条件筛选 · WHERE');
  const num = pageNum('sql-p5-num', '05');
  const title = pageTitle('sql-p5-title', 'WHERE：把不满足条件的行先筛掉');
  const lead = pageLead('sql-p5-lead', 'WHERE 在分组之前逐行判断：比较运算符、BETWEEN、IN、LIKE、IS NULL 是最常用的写法。');

  const codeNode = codeBlock({
    id: 'sql-p5-code',
    name: 'WHERE 条件查询示例',
    x: 120,
    y: 244,
    width: 800,
    height: 250,
    language: 'sql',
    filename: 'filter_orders.sql',
    code: "SELECT order_id, city, amount\nFROM orders\nWHERE amount BETWEEN 200 AND 800\n  AND city IN ('上海', '杭州');",
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 19,
      lineHeight: 1.7,
      radius: 18,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const opBtns = [
    { id: 'sql-p5-b-cmp', label: '比较运算符', varValue: '比较运算符', panel: 'sql-p5-p-cmp', other: ['sql-p5-p-between', 'sql-p5-p-in', 'sql-p5-p-like'] },
    { id: 'sql-p5-b-between', label: 'BETWEEN', varValue: 'BETWEEN 闭区间', panel: 'sql-p5-p-between', other: ['sql-p5-p-cmp', 'sql-p5-p-in', 'sql-p5-p-like'] },
    { id: 'sql-p5-b-in', label: 'IN 多值匹配', varValue: 'IN 多值匹配', panel: 'sql-p5-p-in', other: ['sql-p5-p-cmp', 'sql-p5-p-between', 'sql-p5-p-like'] },
    { id: 'sql-p5-b-like', label: 'LIKE 模糊匹配', varValue: 'LIKE 模糊匹配', panel: 'sql-p5-p-like', other: ['sql-p5-p-cmp', 'sql-p5-p-between', 'sql-p5-p-in'] },
  ].map((item, i) => {
    const b = chipBtn({
      id: item.id,
      name: `运算符切换 · ${item.label}`,
      label: item.label,
      x: 120 + i * 192,
      y: 510,
      width: 176,
      height: 48,
      icon: 'target',
      tone: 'plain',
      fontSize: 17,
    });
    interact(b, 'click', [
      act.audio('sql-audio-click', false),
      act.setVar('sql_where_op', item.varValue),
      act.show(item.panel, 'rise'),
      ...item.other.map((pid) => act.hide(pid, 'fade')),
    ]);
    clickPop(b);
    return b;
  });

  const statusText = t({
    id: 'sql-p5-status',
    name: '当前运算符动态文本',
    x: 120,
    y: 566,
    width: 800,
    height: 30,
    text: '当前查看：{{sql_where_op|比较运算符}}',
    style: { fontSize: 18, fontWeight: 600, color: C.emeraldDeep, valign: 'middle' },
  });

  const panelSpecs = [
    {
      id: 'sql-p5-p-cmp',
      iconName: 'target',
      accent: C.emeraldDeep,
      tint: C.emeraldSoft,
      visible: true,
      title: '比较运算符：=、<>、>、<、>=、<=',
      body: '逐行比较列与值：数字直接写，文本用单引号。判断空值不能写 = NULL，要用 IS NULL / IS NOT NULL。',
      example: "WHERE amount >= 500 AND status = '已支付'",
    },
    {
      id: 'sql-p5-p-between',
      iconName: 'alignMiddle',
      accent: C.cyanDeep,
      tint: C.cyanSoft,
      visible: false,
      title: 'BETWEEN：闭区间判断',
      body: 'BETWEEN 200 AND 800 等价于 amount >= 200 AND amount <= 800，两端都包含；数值和日期都可以用。',
      example: 'WHERE amount BETWEEN 200 AND 800',
    },
    {
      id: 'sql-p5-p-in',
      iconName: 'list',
      accent: C.violetDeep,
      tint: C.violetSoft,
      visible: false,
      title: 'IN：一次匹配多个值',
      body: "IN ('上海', '杭州') 等价于 city = '上海' OR city = '杭州'，取值多时更简洁，还可以搭配 NOT IN。",
      example: "WHERE city IN ('上海', '杭州')",
    },
    {
      id: 'sql-p5-p-like',
      iconName: 'search',
      accent: C.amberDeep,
      tint: C.amberSoft,
      visible: false,
      title: 'LIKE：模糊匹配文本',
      body: "% 匹配任意多个字符，_ 匹配任意一个字符；例如 '张%' 匹配所有姓张的客户，'测试%' 可排除测试账号。",
      example: "WHERE name LIKE '张%'",
    },
  ];
  const panels = panelSpecs.map((spec) => {
    const panel = group(
      [
        lightCard(`${spec.id}-bg`, 0, 0, 800, 332, { radius: 22 }),
        shape('rect', { id: `${spec.id}-bar`, name: '强调条', x: 0, y: 36, width: 8, height: 96, radius: 4, fill: { type: 'solid', color: spec.accent } }),
        icon({ id: `${spec.id}-icon`, name: '运算符图标', x: 30, y: 26, width: 54, height: 54, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 15 }),
        t({ id: `${spec.id}-title`, name: '运算符标题', x: 96, y: 26, width: 670, height: 54, text: spec.title, style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${spec.id}-body`, name: '运算符说明', x: 30, y: 104, width: 740, height: 96, text: spec.body, style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true } }),
        shape('roundRect', { id: `${spec.id}-ex-bg`, name: '示例底板', x: 30, y: 226, width: 740, height: 72, radius: 14, fill: { type: 'solid', color: C.codeBg } }),
        t({ id: `${spec.id}-ex`, name: 'SQL 示例', x: 50, y: 226, width: 704, height: 72, text: spec.example, style: { fontFamily: MONO, fontSize: 19, fontWeight: 500, color: C.emeraldLine, valign: 'middle', wrap: false } }),
      ],
      { id: spec.id, name: `运算符说明 · ${spec.title.split('：')[0]}`, x: 120, y: 606, width: 800, height: 332, visible: spec.visible },
    );
    if (spec.visible) loop(panel.children[2] as SceneNode, 'breathe', 1000, 3000);
    return panel;
  });
  void panels;

  const ordersTable = table({
    id: 'sql-p5-table',
    name: 'orders 订单样例表',
    x: 960,
    y: 244,
    width: 840,
    height: 240,
    columns: ['order_id', 'city', 'amount'],
    rows: [
      ['O001', '上海', '120'],
      ['O002', '杭州', '350'],
      ['O003', '上海', '620'],
      ['O004', '北京', '880'],
      ['O005', '杭州', '450'],
    ],
    columnWeights: [1, 1, 1],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 18,
      rowHeight: 36,
      headerHeight: 44,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'sql-p5-hs',
    name: '热点 · NULL 判断',
    x: 1700,
    y: 492,
    width: 48,
    height: 48,
    label: 'NULL 判断',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 320,
    tip: '判断空值要用 IS NULL / IS NOT NULL；写成 = NULL 永远不成立，因为 NULL 表示「未知」。',
  });
  interact(hs, 'click', [act.audio('sql-audio-click', false)]);
  clickPop(hs);

  const whereQuiz = quiz({
    id: 'sql-p5-quiz',
    name: 'WHERE 写法随堂小测',
    x: 960,
    y: 554,
    width: 840,
    height: 392,
    prefix: '',
    question: '筛选 200~800 元且已支付的订单，哪条 WHERE 正确？',
    options: [
      { id: 'sql-p5-opt-a', text: "amount BETWEEN 200 AND 800 AND status = '已支付'", correct: true },
      { id: 'sql-p5-opt-b', text: "amount > 200 OR amount < 800 AND status = '已支付'", correct: false },
      { id: 'sql-p5-opt-c', text: "amount BETWEEN 200 AND 800 OR status = '已支付'", correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p5',
    explanation: 'BETWEEN 含两端；多个条件同时满足要用 AND 连接，用 OR 会把金额不达标或状态不符的订单也带出来。',
    correctText: '答对了！BETWEEN 含两端，多个条件用 AND 连接。',
    wrongText: '再想想：条件要同时满足，应该用 AND 还是 OR？',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 18,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const nav = navRow('sql-p5', 'sql-p4', 'sql-p6');
  const footer = pageFooter('sql-p5-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 05 / 30 · WHERE 条件筛选');

  add(p, kickerN, num, title, lead, codeNode, ...opBtns, statusText, ...panels, ordersTable, hs, whereQuiz, ...nav, footer);

  enter([
    [kickerN, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 520],
    [lead, 'fadeIn', 140, 420],
    [codeNode, 'riseIn', 190, 560],
    [ordersTable, 'slideInRight', 250, 560],
    [opBtns[0], 'riseIn', 320, 420],
    [opBtns[1], 'riseIn', 350, 420],
    [opBtns[2], 'riseIn', 380, 420],
    [opBtns[3], 'riseIn', 410, 420],
    [statusText, 'fadeIn', 440, 380],
    [panels[0], 'riseIn', 470, 520],
    [whereQuiz, 'slideInRight', 540, 560],
    [hs, 'zoomIn', 580, 420],
    [nav[0], 'riseIn', 620, 420],
    [nav[1], 'riseIn', 650, 420],
    [num, 'fadeIn', 100, 400],
    [footer, 'fadeIn', 680, 400],
  ]);

  interact(p, 'pageEnter', [
    act.setVar('sql_where_op', '比较运算符'),
    act.show('sql-p5-p-cmp', 'none'),
    act.hide('sql-p5-p-between', 'none'),
    act.hide('sql-p5-p-in', 'none'),
    act.hide('sql-p5-p-like', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      'WHERE 用来「逐行判断、留下满足条件的行」。看左上角这条查询：金额在 200 到 800 之间、城市是上海或杭州——对应右侧 orders 表，符合条件的正好是 O002（杭州 350）、O003（上海 620）、O005（杭州 450）三行；O001 金额 120 太小、O004 城市北京，都被筛掉了。接着依次点击四个运算符按钮：比较运算符是最常用的 =、>、>=；BETWEEN 是闭区间，等价于 >= 且 <=；IN 一次匹配多个值；LIKE 做模糊匹配，% 代表任意多个字符。强调两个易错点：文本要用单引号；判断空值要用 IS NULL，不能写 = NULL。最后完成右下角小测：正确答案是 A——BETWEEN 含两端，并且多个条件要用 AND 连接。',
    goal: '掌握 WHERE 的五种常用写法，理解 AND / OR 的组合逻辑，能读懂筛选结果。',
    points: [
      'WHERE 在分组前逐行过滤，只保留条件为真的行。',
      '比较运算符：=、<>、>、<、>=、<=；文本用单引号；空值用 IS NULL 判断。',
      'BETWEEN 是闭区间（含两端）；IN 匹配多个值；LIKE 用 % 与 _ 做模糊匹配。',
      '多个条件同时满足用 AND，任一满足用 OR；AND 优先级高于 OR，混用时记得加括号。',
    ],
    question: '如果想让「金额 200~800」并且「城市是上海或杭州」，能不能写成 WHERE amount BETWEEN 200 AND 800 OR city IN (\'上海\', \'杭州\')？',
    answer: '不能。OR 会把金额不满足条件的行也带出来；应该用 AND 把两个条件连起来：WHERE amount BETWEEN 200 AND 800 AND city IN (\'上海\', \'杭州\')。',
    operation: '点击四个运算符按钮切换说明面板，上方「当前查看」会实时变化；点击右下角选择题作答；点击「NULL 判断」热点查看空值写法；按 F 切换全屏；底部按钮翻页。',
    transition: '筛选写对了，马上来一轮限时快问快答，检验一下 SELECT 与 WHERE 是不是真的会写了。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 快问快答：SELECT 与 WHERE
function buildQuickQuizPage(): Page {
  const p = page('sql-p6', '快问快答：SELECT 与 WHERE', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p6-kicker', '01 / 限时练习 · QUICK QUIZ');
  const num = pageNum('sql-p6-num', '06');
  const title = pageTitle('sql-p6-title', '快问快答：60 秒检验 SELECT 与 WHERE');
  const lead = pageLead('sql-p6-lead', '两道限时题：读题后点击选项即时判题，答错会自动给提示；可用计时器限时 60 秒。');

  const quizStyle = {
    questionColor: C.navy,
    textColor: C.body,
    cardBg: C.card,
    cardBorder: C.lineSoft,
    optionBg: '#F1F5F9',
    optionHoverBg: '#E2E8F0',
    accent: C.emeraldDeep,
    correctColor: '#059669',
    wrongColor: '#E11D48',
    fontSize: 19,
    questionSize: 22,
    radius: 22,
  };

  const quiz1 = quiz({
    id: 'sql-p6-quiz1',
    name: '快问快答第 1 题 · SELECT 与 WHERE',
    x: 120,
    y: 246,
    width: 820,
    height: 400,
    prefix: '',
    question: '哪条语句返回 customers 表全部列，且只保留上海客户？',
    options: [
      { id: 'sql-p6-q1-a', text: "SELECT * FROM customers WHERE city = '上海';", correct: true },
      { id: 'sql-p6-q1-b', text: "SELECT city FROM customers WHERE * = '上海';", correct: false },
      { id: 'sql-p6-q1-c', text: "SELECT * FROM customers HAVING city = '上海';", correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p6a',
    explanation: 'WHERE 在分组前逐行过滤；SELECT * 表示取出全部列；HAVING 用于过滤分组结果，不能替代 WHERE。',
    correctText: '答对了！用 WHERE 过滤城市，SELECT * 取全部列。',
    wrongText: '再想想：过滤行用 WHERE，取全部列用 *。',
    style: quizStyle,
    shadow: cardShadow,
  });

  const quiz2 = quiz({
    id: 'sql-p6-quiz2',
    name: '快问快答第 2 题 · NULL 判断',
    x: 980,
    y: 246,
    width: 820,
    height: 400,
    prefix: '',
    question: '哪条 WHERE 条件能选出 amount 为空的订单？',
    options: [
      { id: 'sql-p6-q2-a', text: 'WHERE amount IS NULL', correct: true },
      { id: 'sql-p6-q2-b', text: 'WHERE amount = NULL', correct: false },
      { id: 'sql-p6-q2-c', text: "WHERE amount == ''", correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p6b',
    explanation: 'NULL 表示「未知」，必须用 IS NULL / IS NOT NULL 判断，写成 = NULL 永远不成立；空字符串也不等于 NULL。',
    correctText: '答对了！NULL 要用 IS NULL 判断。',
    wrongText: '再想想：NULL 是未知值，能用 = 比较吗？',
    style: quizStyle,
    shadow: cardShadow,
  });

  const quizTimer = timer({
    id: 'sql-p6-timer',
    name: '快问快答 60 秒计时器',
    x: 120,
    y: 670,
    width: 300,
    height: 164,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请提交答案',
    style: { color: C.navy, bg: C.card, borderColor: C.lineSoft, accent: C.emeraldDeep, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  interact(quizTimer, 'doubleClick', [act.show('sql-p6-confetti', 'none'), act.audio('sql-audio-success', false)]);

  const statusCard = group(
    [
      lightCard('sql-p6-status-bg', 0, 0, 670, 164, { radius: 22 }),
      icon({ id: 'sql-p6-status-icon', name: '进度图标', x: 22, y: 18, width: 44, height: 44, icon: 'chartBar', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 }),
      t({ id: 'sql-p6-status-title', name: '进度标题', x: 78, y: 18, width: 420, height: 44, text: '答题进度', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p6-status-l1', name: '第 1 题状态', x: 26, y: 76, width: 620, height: 34, text: "第 1 题：{{sql_q_p6a == 'correct' ? '✓ 已答对' : (sql_q_p6a == 'wrong' ? '✗ 再看提示' : '待作答')}}", style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p6-status-l2', name: '第 2 题状态', x: 26, y: 114, width: 620, height: 34, text: "第 2 题：{{sql_q_p6b == 'correct' ? '✓ 已答对' : (sql_q_p6b == 'wrong' ? '✗ 再看提示' : '待作答')}}", style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p6-status', name: '答题进度卡', x: 448, y: 670, width: 670, height: 164 },
  );

  const tipCard = group(
    [
      lightCard('sql-p6-tip-bg', 0, 0, 650, 164, { radius: 22 }),
      icon({ id: 'sql-p6-tip-icon', name: '小贴士图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 }),
      t({ id: 'sql-p6-tip-title', name: '小贴士标题', x: 78, y: 18, width: 420, height: 44, text: '快问快答小贴士', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p6-tip-l1', name: '小贴士一', x: 26, y: 70, width: 600, height: 28, text: '① WHERE 过滤行，HAVING 过滤分组；', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p6-tip-l2', name: '小贴士二', x: 26, y: 100, width: 600, height: 28, text: '② 文本用单引号，空值用 IS NULL；', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p6-tip-l3', name: '小贴士三', x: 26, y: 130, width: 600, height: 28, text: '③ SELECT * 取全部列，SELECT 列清单取指定列。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p6-tip', name: '快问快答小贴士卡片', x: 1150, y: 670, width: 650, height: 164 },
  );

  const resetBtn = ghostBtn({
    id: 'sql-p6-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 120,
    y: 858,
    width: 300,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 20,
  });
  interact(resetBtn, 'click', [
    act.audio('sql-audio-click', false),
    act.stopAudio(),
    act.setVar('sql_q_p6a', ''),
    act.setVar('sql_q_p6b', ''),
    act.hide('sql-p6-confetti', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  const hs = hotspot({
    id: 'sql-p6-hs',
    name: '热点 · 计时器用法',
    x: 1716,
    y: 854,
    width: 48,
    height: 48,
    label: '计时器用法',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 320,
    tip: '点击计时器上的开始按钮启动 60 秒倒计时；再次点击可暂停或重置，时间到会提示提交答案。双击计时器可撒彩带庆祝。',
  });
  interact(hs, 'click', [act.audio('sql-audio-click', false)]);
  clickPop(hs);

  const hint = t({
    id: 'sql-p6-hint',
    name: '底部提示',
    x: 448,
    y: 854,
    width: 640,
    height: 56,
    text: '答错会逐步给出提示，每题最多 3 次作答；双击计时器可撒彩带庆祝。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const confetti = celebration('sql-p6-confetti', '快问快答彩带', 'confetti', [C.emerald, C.amber, C.cyan, C.violet, C.rose], 44);

  const nav = navRow('sql-p6', 'sql-p5', 'sql-p7', { nextLabel: '下一章：排序与截取' });
  const footer = pageFooter('sql-p6-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 06 / 30 · 快问快答：SELECT 与 WHERE');

  add(p, kickerN, num, title, lead, quiz1, quiz2, quizTimer, statusCard, tipCard, resetBtn, hs, hint, confetti, ...nav, footer);

  enter([
    [kickerN, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 520],
    [lead, 'fadeIn', 140, 420],
    [quiz1, 'riseIn', 190, 560],
    [quiz2, 'riseIn', 260, 560],
    [quizTimer, 'zoomIn', 330, 480],
    [statusCard, 'riseIn', 390, 500],
    [tipCard, 'riseIn', 450, 500],
    [resetBtn, 'zoomIn', 520, 420],
    [hs, 'zoomIn', 560, 420],
    [hint, 'fadeIn', 590, 400],
    [nav[0], 'riseIn', 620, 420],
    [nav[1], 'riseIn', 650, 420],
    [num, 'fadeIn', 100, 400],
    [footer, 'fadeIn', 680, 400],
  ]);

  interact(p, 'pageEnter', [
    act.setVar('sql_q_p6a', ''),
    act.setVar('sql_q_p6b', ''),
    act.hide('sql-p6-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 1 章的限时练习。左边和中间是两道快问快答题，右边是 60 秒计时器和答题进度。第 1 题：哪条语句返回 customers 表全部列且只保留上海客户？正确答案是 A——SELECT * 取全部列，WHERE city = \'上海\' 过滤行；B 把 * 写进了 WHERE，C 用了 HAVING（它过滤的是分组，不是行）。第 2 题：选出 amount 为空的订单，正确答案是 A——WHERE amount IS NULL；写成 = NULL 永远不成立，空字符串也不等于 NULL。做完看右侧进度卡会即时刷新。按「重置本页」可以重新挑战，双击计时器可以撒彩带。',
    goal: '通过两道限时快问快答，检验 SELECT *、WHERE 与 NULL 判断是否掌握，并学会看进度与重做。',
    points: [
      '第 1 题：SELECT * FROM customers WHERE city = \'上海\'; —— 用 WHERE 过滤行、SELECT * 取全部列。',
      '第 2 题：WHERE amount IS NULL —— NULL 表示未知，必须用 IS NULL，不能用 = NULL。',
      'HAVING 用于过滤分组结果，不能替代 WHERE 过滤行。',
      '答错会自动给出提示，每题最多 3 次作答；可点「重置本页」重来。',
    ],
    question: '为什么 WHERE amount = NULL 永远查不到结果？',
    answer: '因为 NULL 表示「未知」，任何值与未知比较的结果仍然是未知（既不是真也不是假）；SQL 用 IS NULL 专门判断空值。',
    operation: '点击两道题的选项即时判题，答错可看提示；点击计时器开始 / 暂停 60 秒倒计时；双击计时器播放彩带与反馈音；点击「重置本页」清空两题；点击右侧热点查看计时器用法；底部按钮翻页；按 F 全屏。',
    transition: '第 1 章的两道题都过关了。下一章我们给结果排排队、截取前几名——进入第 02 章「排序与截取」。',
  });
  return p;
}

// ---------------------------------------------------------------- 章节过场页（第 02–06 章通用）
interface ChapterMission {
  icon: string;
  title: string;
  desc: string;
}

interface ChapterConfig {
  id: string;
  pageName: string;
  no: string;
  index: string;
  kicker: string;
  title: string;
  subtitle: string;
  bigCap: string;
  keywords: [string, string, string];
  missionsTitle: string;
  missions: [ChapterMission, ChapterMission, ChapterMission, ChapterMission];
  tipBody: string;
  ctaLabel: string;
  ctaTarget: string;
  note: string;
  footer: string;
  hsTip: string;
  script: string;
  goal: string;
  points: string[];
  question: string;
  answer: string;
  transition: string;
  board: string;
  mirror?: boolean;
  progressValue?: number;
}

/** 第 02–06 章统一的深色章节过场页：大号章节数字 + 4 张任务卡 + 通关锦囊 + 入口按钮 */
function buildChapterPage(cfg: ChapterConfig): Page {
  const p = page(cfg.id, cfg.pageName, { type: 'gradient', color: C.navy, color2: '#12273F', angle: 150 });
  const contentX = cfg.mirror ? 120 : 536;
  const bigX = cfg.mirror ? 1440 : 120;

  // 背景光晕与装饰（3 个循环动画，位于眉标之前且 delay 为 0，保证首拍锚点为 0）
  const glowA = shape('ellipse', {
    id: `${cfg.id}-glow-a`,
    name: '左侧绿色光晕',
    x: cfg.mirror ? 1180 : 30,
    y: 30,
    width: 620,
    height: 620,
    fill: { type: 'solid', color: C.emerald, opacity: 0.1 },
  });
  const glowB = shape('ellipse', {
    id: `${cfg.id}-glow-b`,
    name: '右下青色光晕',
    x: cfg.mirror ? 30 : 1280,
    y: 460,
    width: 600,
    height: 600,
    fill: { type: 'solid', color: C.cyan, opacity: 0.08 },
  });
  loop(glowA, 'pulseLoop', 0, 6400);
  loop(glowB, 'pulseLoop', 0, 7200);

  const decoIcon = icon({
    id: `${cfg.id}-deco`,
    name: '章节装饰星芒',
    x: bigX + 142,
    y: 566,
    width: 76,
    height: 76,
    icon: 'sparkles',
    color: C.emerald,
    strokeWidth: 1.8,
    background: { type: 'solid', color: '#16283F' },
    radius: 20,
  });
  loop(decoIcon, 'float-x', 0, 5200);

  const kickerN = kicker(`${cfg.id}-kicker`, cfg.kicker, C.emerald);
  const num = pageNum(`${cfg.id}-num`, cfg.no, C.onDarkMuted);
  const title = pageTitle(`${cfg.id}-title`, cfg.title, C.onDark, 52);
  const sub = pageLead(`${cfg.id}-lead`, cfg.subtitle, C.onDarkSoft);

  // 大号章节数字 + 英文标注 + 三个关键词胶囊 + 装饰图标（与第 01 章呼应）
  const bigNo = t({
    id: `${cfg.id}-bigno`,
    name: `章节大号数字 ${cfg.index}`,
    x: bigX,
    y: 258,
    width: 360,
    height: 234,
    text: cfg.index,
    opacity: 0.3,
    style: { fontFamily: SERIF_FONT, fontSize: 196, fontWeight: 800, color: C.emerald, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const bigCap = t({
    id: `${cfg.id}-bigcap`,
    name: '章节英文标注',
    x: bigX,
    y: 500,
    width: 360,
    height: 30,
    text: cfg.bigCap,
    style: { fontSize: 16, fontWeight: 700, color: C.emerald, align: 'center', valign: 'middle', letterSpacing: 4, wrap: false },
  });
  const keywordPills = cfg.keywords.map((word, i) =>
    t({
      id: `${cfg.id}-kw-${i + 1}`,
      name: `关键词胶囊 · ${word}`,
      x: bigX + 10,
      y: 660 + i * 52,
      width: 340,
      height: 44,
      text: word,
      background: { type: 'solid', color: '#16283F' },
      radius: 12,
      padding: 4,
      style: { fontSize: 18, fontWeight: 600, color: C.emeraldLine, align: 'center', valign: 'middle' },
    }),
  );

  // 任务区标题
  const missionsTitle = t({
    id: `${cfg.id}-missions-title`,
    name: '本章任务区标题',
    x: contentX,
    y: 248,
    width: 760,
    height: 42,
    text: cfg.missionsTitle,
    style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false },
  });
  const missionsHint = t({
    id: `${cfg.id}-missions-hint`,
    name: '本章任务区提示',
    x: contentX + 820,
    y: 252,
    width: 444,
    height: 32,
    text: '4 站任务 · 每站约 2 分钟',
    style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle' },
  });

  // 四张任务卡（2×2）
  const missionCards = cfg.missions.map((m, i) => {
    const card = group(
      [
        shape('roundRect', {
          id: `${cfg.id}-m${i + 1}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 620,
          height: 186,
          radius: 24,
          fill: { type: 'linear', color: C.cardDark, color2: C.cardDark2, angle: 145, opacity: 1 },
          stroke: { color: '#2B4468', width: 1.5 },
          shadow: darkShadow,
        }),
        icon({
          id: `${cfg.id}-m${i + 1}-icon`,
          name: '任务卡图标',
          x: 24,
          y: 24,
          width: 54,
          height: 54,
          icon: m.icon,
          color: C.emerald,
          strokeWidth: 2.1,
          background: { type: 'solid', color: '#1B3352' },
          radius: 16,
        }),
        t({
          id: `${cfg.id}-m${i + 1}-no`,
          name: '任务序号',
          x: 500,
          y: 22,
          width: 96,
          height: 44,
          text: `0${i + 1}`,
          style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: '#2F4A70', align: 'right', valign: 'middle', wrap: false },
        }),
        t({
          id: `${cfg.id}-m${i + 1}-title`,
          name: '任务标题',
          x: 96,
          y: 24,
          width: 400,
          height: 52,
          text: m.title,
          style: { fontSize: 26, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false },
        }),
        t({
          id: `${cfg.id}-m${i + 1}-desc`,
          name: '任务说明',
          x: 26,
          y: 96,
          width: 568,
          height: 76,
          text: m.desc,
          style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
        }),
      ],
      {
        id: `${cfg.id}-m${i + 1}`,
        name: `本章任务卡 ${i + 1} · ${m.title}`,
        x: contentX + (i % 2) * 644,
        y: 298 + Math.floor(i / 2) * 204,
        width: 620,
        height: 186,
      },
    );
    interact(card, 'click', [act.audio('sql-audio-click', false)]);
    clickPop(card);
    return card;
  });

  // 通关锦囊：按钮 + 初始隐藏的口诀条
  const tipBtn = chipBtn({
    id: `${cfg.id}-tip-btn`,
    name: '本章通关锦囊按钮',
    label: '本章通关锦囊',
    icon: 'lightbulb',
    iconPosition: 'left',
    x: contentX,
    y: 704,
    width: 236,
    height: 48,
    tone: 'emerald',
    fontSize: 18,
  });
  const tipCard = group(
    [
      shape('roundRect', {
        id: `${cfg.id}-tip-bg`,
        name: '锦囊底板',
        x: 0,
        y: 0,
        width: 1012,
        height: 56,
        radius: 16,
        fill: { type: 'solid', color: '#14324A' },
        stroke: { color: C.emeraldDeep, width: 1.5 },
      }),
      icon({ id: `${cfg.id}-tip-icon`, name: '锦囊图标', x: 14, y: 12, width: 32, height: 32, icon: 'sparkles', color: C.emerald, strokeWidth: 2.1 }),
      t({
        id: `${cfg.id}-tip-text`,
        name: '锦囊文字',
        x: 56,
        y: 6,
        width: 944,
        height: 44,
        text: cfg.tipBody,
        style: { fontSize: 17, fontWeight: 500, color: C.emeraldSoft, valign: 'middle', wrap: false },
      }),
    ],
    { id: `${cfg.id}-tip`, name: '本章通关锦囊（初始隐藏）', x: contentX + 252, y: 700, width: 1012, height: 56, visible: false },
  );
  interact(tipBtn, 'click', [act.audio('sql-audio-click', false), act.toggle(`${cfg.id}-tip`, 'rise')]);
  clickPop(tipBtn);

  // 入口按钮 + 返回课程地图
  const cta = emeraldBtn({ id: `${cfg.id}-cta`, name: '进入本章第一站按钮', label: cfg.ctaLabel, x: contentX, y: 780, width: 440, height: 56, icon: 'arrowRight', fontSize: 20 });
  interact(cta, 'click', [act.audio('sql-audio-click', false), act.goto(cfg.ctaTarget)]);
  clickPop(cta);
  const backBtn = darkGhostBtn({ id: `${cfg.id}-back`, name: '返回课程地图按钮', label: '返回课程地图', icon: 'grid', iconPosition: 'left', x: contentX + 460, y: 780, width: 240, height: 56, fontSize: 19 });
  interact(backBtn, 'click', [act.audio('sql-audio-click', false), act.goto('sql-p2')]);
  clickPop(backBtn);

  // 右侧说明 / 课程进度
  const note = t({
    id: `${cfg.id}-note`,
    name: '本章学习说明',
    x: contentX + 720,
    y: 772,
    width: 360,
    height: 72,
    text: cfg.note,
    style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const progressCap = t({
    id: `${cfg.id}-progress-cap`,
    name: '课程进度说明',
    x: contentX + 720,
    y: 774,
    width: 380,
    height: 30,
    text: `课程进度 ${cfg.progressValue ?? 0}% · 最后一章`,
    style: { fontSize: 16, fontWeight: 600, color: C.onDarkMuted, valign: 'middle' },
  });
  const progressBar = progress({
    id: `${cfg.id}-progress`,
    name: '课程进度条',
    x: contentX + 720,
    y: 814,
    width: 380,
    height: 24,
    value: cfg.progressValue ?? 0,
    orientation: 'horizontal',
    trackColor: '#243B58',
    fillColor: C.emeraldDeep,
    fillColor2: C.emeraldLine,
    radius: 12,
    showLabel: false,
  });
  const hasProgress = cfg.progressValue !== undefined;

  const hs = hotspot({
    id: `${cfg.id}-hs`,
    name: '热点 · 本章怎么学',
    x: contentX + 1204,
    y: 786,
    width: 48,
    height: 48,
    label: '本章怎么学',
    labelColor: C.onDark,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: cfg.hsTip,
  });

  const footer = pageFooter(`${cfg.id}-footer`, cfg.footer, true);
  const nav: SceneNode[] = [];
  void nav;

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [sub, 'riseIn', 120],
    [bigNo, 'zoomIn', 140, 560],
    [bigCap, 'fadeIn', 220],
    [missionsTitle, 'riseIn', 240],
    [missionsHint, 'fadeIn', 270],
    [missionCards[0], 'riseIn', 300],
    [missionCards[1], 'riseIn', 350],
    [missionCards[2], 'riseIn', 400],
    [missionCards[3], 'riseIn', 450],
    [tipBtn, 'riseIn', 520],
    [cta, 'riseIn', 560],
    [backBtn, 'riseIn', 600],
    [hasProgress ? progressCap : note, 'fadeIn', 630],
    [hs, 'zoomIn', 650],
    [num, 'fadeIn', 90],
    [footer, 'fadeIn', 680],
  ]);
  if (hasProgress) enter([[progressBar, 'fadeIn', 650]]);

  interact(p, 'pageEnter', [act.hide(`${cfg.id}-tip`, 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(
    p,
    glowA,
    glowB,
    decoIcon,
    kickerN,
    num,
    title,
    sub,
    bigNo,
    bigCap,
    ...keywordPills,
    missionsTitle,
    missionsHint,
    ...missionCards,
    tipBtn,
    tipCard,
    cta,
    backBtn,
    hasProgress ? progressCap : note,
    ...(hasProgress ? [progressBar] : []),
    hs,
    footer,
  );

  richNotes(p, {
    minutes: 2,
    script: cfg.script,
    goal: cfg.goal,
    points: cfg.points,
    question: cfg.question,
    answer: cfg.answer,
    operation: `单击四张任务卡可听到提示音反馈；点击「本章通关锦囊」展开或收起口诀；点击右侧「本章怎么学」热点查看 4 站学习路径；点击绿色主按钮${cfg.ctaLabel}，点击「返回课程地图」回到第 2 页；按 F 切换全屏。`,
    board: cfg.board,
    transition: cfg.transition,
  });
  return p;
}

// ---------------------------------------------------------------- 07 第 02 章 · 排序与截取
function buildChapter2Page(): Page {
  return buildChapterPage({
    id: 'sql-p7',
    pageName: '第 02 章 · 排序与截取',
    no: '07',
    index: '02',
    kicker: 'CHAPTER 02 / 06 · 排序与截取',
    title: '排序与截取',
    subtitle: 'ORDER BY、LIMIT 与子句书写顺序',
    bigCap: 'C H A P T E R  0 2',
    keywords: ['ORDER BY', 'ASC / DESC', 'LIMIT Top N'],
    missionsTitle: '本章 4 站 · 让结果排好队',
    missions: [
      { icon: 'list', title: 'ORDER BY 排序', desc: '一键切换升序 ASC 与降序 DESC，两张结果表对照看差别。' },
      { icon: 'minus', title: 'LIMIT 取前 N 行', desc: '拖动滑块调整 LIMIT，实时读出「只返回前 N 行」的结果。' },
      { icon: 'layers', title: '子句拖拽排序', desc: '把 7 个 SQL 子句拖成一条语法正确的查询，限时 90 秒。' },
      { icon: 'target', title: '打地鼠 + 补全', desc: '先算查询返回几行再敲地鼠，最后补全第一条完整 SQL。' },
    ],
    tipBody: '顺序口诀：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT；取 Top N 必配 ORDER BY。',
    ctaLabel: '进入第 8 页：ORDER BY 与 LIMIT',
    ctaTarget: 'sql-p8',
    note: '每站约 2 分钟：先看演示，再动手练习，最后用课堂小游戏检验。',
    footer: 'SQL 查询入门：从 SELECT 到 JOIN · 07 / 30 · 第 02 章 排序与截取',
    hsTip: '本章学习路径：第 8 页用按钮切换 ASC / DESC、拖滑块看 LIMIT；第 9 页拖拽 7 个 SQL 子句排序；第 10 页打地鼠数一数查询返回几行；第 11 页补全第一条完整 SQL。',
    script:
      '第一站顺利过关，我们进入第 02 章「排序与截取」。前面 SELECT 和 WHERE 解决的是「查哪些列、留哪些行」；这一章解决「按什么顺序排、一共要几行」。先看第 8 页：ORDER BY 默认升序，要降序必须写 DESC；LIMIT 只取前 n 行，取 Top N 时两者必须成对出现。然后第 9 页把 7 个子句拖回正确顺序，第 10 页用打地鼠检查你会不会手算查询返回的行数，第 11 页补全第一条完整查询。',
    goal: '明确第 02 章的三件事：用 ORDER BY 排序、用 LIMIT 截取、记住 SQL 子句的书写顺序。',
    points: [
      'ORDER BY 默认 ASC 升序，DESC 才是降序；多列排序时每个方向紧跟所在列。',
      'LIMIT n 只返回前 n 行，取「前 N 名」必须与 ORDER BY 成对使用。',
      '书写顺序：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。',
      '本章有子句拖拽排序、打地鼠计数与补全查询三个动手关卡。',
    ],
    question: '如果不写 ORDER BY，只写 LIMIT 3，返回的一定是工资最高的 3 个人吗？',
    answer: '不一定。没有 ORDER BY 时行的顺序是不确定的，LIMIT 3 只是「随便取 3 行」；要稳定取到前 3 名，必须写 ORDER BY salary DESC LIMIT 3。',
    transition: '带着「先排序、再取前 N 行」的口诀，我们走进第 8 页看两张结果表切换。',
    board: '板书：ORDER BY 列 [ASC|DESC] · LIMIT n',
  });
}

// ---------------------------------------------------------------- 08 ORDER BY 与 LIMIT
function buildOrderLimitPage(): Page {
  const p = page('sql-p8', 'ORDER BY 与 LIMIT', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p8-kicker', '02 / 排序与截取 · ORDER BY & LIMIT');
  const num = pageNum('sql-p8-num', '08');
  const title = pageTitle('sql-p8-title', 'ORDER BY 与 LIMIT：先排序，再取前 N 行');
  const lead = pageLead('sql-p8-lead', 'ORDER BY 默认升序 ASC，可逐列指定 ASC / DESC；LIMIT 限制返回行数，两者成对出现才是稳定的 Top N。');

  const code = codeBlock({
    id: 'sql-p8-code',
    name: 'ORDER BY 与 LIMIT 查询示例',
    x: 120,
    y: 244,
    width: 760,
    height: 250,
    language: 'sql',
    filename: 'top_salary.sql',
    code: "SELECT name, salary\nFROM employees\nWHERE department = '研发部'\nORDER BY salary DESC, name ASC\nLIMIT 3;",
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 19,
      lineHeight: 1.7,
      radius: 18,
      padding: 20,
    },
    shadow: darkShadow,
  });

  const btnDesc = chipBtn({ id: 'sql-p8-btn-desc', name: '按工资降序按钮', label: '降序 DESC', icon: 'arrowDown', iconPosition: 'left', x: 120, y: 512, width: 180, height: 46, tone: 'plain', fontSize: 18 });
  const btnAsc = chipBtn({ id: 'sql-p8-btn-asc', name: '按工资升序按钮', label: '升序 ASC', icon: 'arrowUp', iconPosition: 'left', x: 316, y: 512, width: 180, height: 46, tone: 'plain', fontSize: 18 });
  const dirText = t({
    id: 'sql-p8-dir',
    name: '当前排序方向',
    x: 520,
    y: 514,
    width: 360,
    height: 42,
    text: '当前排序：{{sql_sort_dir|DESC 降序}}',
    style: { fontSize: 19, fontWeight: 700, color: C.emeraldDeep, align: 'right', valign: 'middle' },
  });

  const sortTableStyle = {
    headerBg: C.navy,
    headerColor: C.onDark,
    rowBg: C.card,
    altRowBg: '#F1F5F9',
    borderColor: C.lineSoft,
    borderWidth: 1,
    textColor: C.body,
    fontSize: 20,
    headerFontSize: 19,
    paddingX: 24,
    rowHeight: 46,
    headerHeight: 48,
    radius: 20,
    align: 'left',
  } as const;

  const tableDesc = table({
    id: 'sql-p8-table-desc',
    name: '按工资降序的结果表（初始显示）',
    x: 120,
    y: 574,
    width: 760,
    height: 220,
    columns: ['name', 'salary'],
    rows: [
      ['顾宁', '26,000'],
      ['苏然', '22,000'],
      ['陈默', '18,000'],
    ],
    columnWeights: [1.3, 1],
    style: sortTableStyle,
    shadow: cardShadow,
  });
  const tableAsc = table({
    id: 'sql-p8-table-asc',
    name: '按工资升序的结果表（初始隐藏）',
    x: 120,
    y: 574,
    width: 760,
    height: 220,
    visible: false,
    columns: ['name', 'salary'],
    rows: [
      ['周舟', '12,000'],
      ['林晓', '15,000'],
      ['陈默', '18,000'],
    ],
    columnWeights: [1.3, 1],
    style: sortTableStyle,
    shadow: cardShadow,
  });
  const caption = t({
    id: 'sql-p8-caption',
    name: '排序结果说明',
    x: 120,
    y: 806,
    width: 760,
    height: 36,
    text: '降序取到工资最高的 3 人；切换升序后，取到的是工资最低的 3 人。',
    style: { fontSize: 17, fontWeight: 500, color: C.slateSoft, valign: 'middle' },
  });

  const limitSlider = slider({
    id: 'sql-p8-slider',
    name: 'LIMIT 行数滑块',
    x: 920,
    y: 244,
    width: 880,
    height: 110,
    label: 'LIMIT 行数',
    min: 1,
    max: 10,
    step: 1,
    value: 3,
    unit: ' 行',
    decimals: 0,
    showValue: true,
    variableName: 'sql_limit',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.emeraldDeep,
    thumbColor: C.amber,
    textColor: C.navy,
    fontSize: 20,
  });
  const readout = t({
    id: 'sql-p8-readout',
    name: 'LIMIT 动态读数',
    x: 920,
    y: 362,
    width: 880,
    height: 44,
    text: 'LIMIT {{sql_limit}} → 只返回排序后的前 {{sql_limit}} 行',
    background: { type: 'solid', color: C.emeraldSoft },
    radius: 12,
    padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.emeraldInk, align: 'center', valign: 'middle' },
  });

  const flip1 = flip({
    id: 'sql-p8-flip-1',
    name: '翻转卡 · 多列排序怎么写',
    x: 920,
    y: 420,
    width: 424,
    height: 238,
    radius: 22,
    titleSize: 21,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '多列排序怎么写？', body: '先按第一列排；第一列取值相同时，才轮到第二列。点击翻面看示例。', background: C.navy, color: C.onDark, accent: C.emerald },
    back: { title: '多列排序示例', body: 'ORDER BY salary DESC, name ASC：先按工资降序，工资相同再按姓名升序。方向紧跟所在列。', background: C.emeraldSoft, color: C.ink, accent: C.emeraldDeep },
  });
  const flip2 = flip({
    id: 'sql-p8-flip-2',
    name: '翻转卡 · Top N 为什么成对写',
    x: 1376,
    y: 420,
    width: 424,
    height: 238,
    radius: 22,
    titleSize: 21,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'Top N 为什么要成对写？', body: '只写 LIMIT 3 不写 ORDER BY，取到的是任意 3 行。点击翻面看正确写法。', background: '#1E3A5F', color: C.onDark, accent: C.amber },
    back: { title: 'Top N = ORDER BY + LIMIT', body: '取「工资最高的 3 人」必须写 ORDER BY salary DESC LIMIT 3，排序方向与行数缺一不可。', background: C.amberSoft, color: C.ink, accent: C.amberDeep },
  });

  const tipIcon = icon({ id: 'sql-p8-tip-icon', name: '排序要点图标', x: 22, y: 18, width: 40, height: 40, icon: 'list', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p8-tip-bg', 0, 0, 880, 150, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p8-tip-title', name: '排序要点标题', x: 74, y: 16, width: 500, height: 42, text: '排序与截取三条要点', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p8-tip-l1', name: '要点一', x: 26, y: 62, width: 830, height: 26, text: '① ORDER BY 默认 ASC（升序），要降序必须显式写 DESC。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p8-tip-l2', name: '要点二', x: 26, y: 92, width: 830, height: 26, text: '② 多列排序：先写主要列，再写次要列，排序方向紧跟所在列。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p8-tip-l3', name: '要点三', x: 26, y: 122, width: 830, height: 26, text: '③ LIMIT n 只取前 n 行；取 Top N 时必须与 ORDER BY 搭配。', style: { fontSize: 17, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p8-tip', name: '排序与截取要点卡', x: 920, y: 672, width: 880, height: 150 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const note = t({
    id: 'sql-p8-note',
    name: '结论提示',
    x: 920,
    y: 834,
    width: 880,
    height: 56,
    text: '小结论：ORDER BY … DESC 与 LIMIT 成对出现，才能稳定取到「前 N 名」；数据量很大时，排序本身也是最耗性能的一步。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, lineHeight: 1.55, wrap: true },
  });

  const nav = navRow('sql-p8', 'sql-p7', 'sql-p9');
  const footer = pageFooter('sql-p8-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 08 / 30 · ORDER BY 与 LIMIT');

  interact(btnDesc, 'click', [act.audio('sql-audio-click', false), act.setVar('sql_sort_dir', 'DESC 降序'), act.show('sql-p8-table-desc', 'fade'), act.hide('sql-p8-table-asc', 'fade')]);
  interact(btnAsc, 'click', [act.audio('sql-audio-click', false), act.setVar('sql_sort_dir', 'ASC 升序'), act.show('sql-p8-table-asc', 'fade'), act.hide('sql-p8-table-desc', 'fade')]);
  clickPop(btnDesc);
  clickPop(btnAsc);
  interact(flip1, 'click', [act.audio('sql-audio-click', false)]);
  interact(flip2, 'click', [act.audio('sql-audio-click', false)]);
  interact(limitSlider, 'doubleClick', [act.audio('sql-audio-success', false)]);

  interact(p, 'pageEnter', [
    act.setVar('sql_sort_dir', 'DESC 降序'),
    act.show('sql-p8-table-desc', 'none'),
    act.hide('sql-p8-table-asc', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [code, 'riseIn', 180],
    [btnDesc, 'riseIn', 240],
    [btnAsc, 'riseIn', 270],
    [dirText, 'fadeIn', 300],
    [tableDesc, 'riseIn', 340],
    [limitSlider, 'riseIn', 380],
    [readout, 'riseIn', 430],
    [flip1, 'riseIn', 470],
    [flip2, 'riseIn', 510],
    [tipCard, 'riseIn', 560],
    [note, 'fadeIn', 610],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, code, btnDesc, btnAsc, dirText, tableDesc, tableAsc, caption, limitSlider, readout, flip1, flip2, tipCard, note, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '请看左上的查询：对研发部员工按工资降序、再按姓名升序，LIMIT 3 取前三行。先看下面的两张结果表：默认是 DESC 降序，顾宁 26,000 排第一；点一下「升序 ASC」按钮，表立刻换成工资最低的三个人。这里要注意两点：第一，ORDER BY 后面每列都可以单独写 ASC 或 DESC，不写默认是 ASC；第二，LIMIT 一定要和 ORDER BY 搭配。右边拖动滑块，从 1 调到 10，读数会告诉你「只返回前 N 行」。再点两张翻转卡：一张讲多列排序，一张讲为什么 Top N 必须成对写。',
    goal: '理解 ORDER BY 的升序 / 降序与多列排序规则，理解 LIMIT 与 ORDER BY 搭配取 Top N 的原因。',
    points: [
      'ORDER BY salary DESC 表示按工资从高到低；不写方向时默认 ASC 升序。',
      '多列排序：ORDER BY salary DESC, name ASC，先排第一列，第一列相同再排第二列。',
      'LIMIT n 限制返回行数；只写 LIMIT 不写 ORDER BY 时，返回的行顺序不确定。',
      '翻卡要点：Top N = ORDER BY + LIMIT，缺一不可。',
    ],
    question: '为什么「取工资最高的 3 个人」不能只写 LIMIT 3？',
    answer: '因为表里的行本身没有固定顺序，LIMIT 3 只是取任意 3 行；必须先用 ORDER BY salary DESC 排好序，再用 LIMIT 3 截取前三行。',
    operation: '点击「降序 DESC / 升序 ASC」按钮切换结果表；拖动「LIMIT 行数」滑块观察读数变化；点击两张翻转卡翻面查看示例；双击滑块触发通关提示音。',
    board: '板书：SELECT … FROM … WHERE … ORDER BY 列 DESC, 列 ASC LIMIT n;',
    transition: '看懂了两张表，我们来试试手：第 9 页把 7 个 SQL 子句拖回正确顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 排序挑战：SQL 子句顺序
function buildClauseSortPage(): Page {
  const p = page('sql-p9', '排序挑战：SQL 子句顺序', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p9-kicker', '02 / 排序挑战 · CLAUSE ORDER');
  const num = pageNum('sql-p9-num', '09');
  const title = pageTitle('sql-p9-title', '排序挑战：把 SQL 子句排成正确顺序');
  const lead = pageLead('sql-p9-lead', '7 个 SQL 子句被打乱了。拖动卡片排成一条语法正确的查询，再点击「检查答案」；右侧热点里藏着顺序口诀。');

  const sort = sortable({
    id: 'sql-p9-sort',
    name: 'SQL 子句拖拽排序挑战',
    x: 120,
    y: 244,
    width: 1100,
    height: 650,
    prompt: '拖拽排序：把 7 个 SQL 子句排成一条语法正确的查询，再点击「检查答案」。',
    items: [
      { id: 'sql-p9-s1', text: 'SELECT region, COUNT(*) AS orders' },
      { id: 'sql-p9-s2', text: 'FROM orders' },
      { id: 'sql-p9-s3', text: "WHERE status = '已支付'" },
      { id: 'sql-p9-s4', text: 'GROUP BY region' },
      { id: 'sql-p9-s5', text: 'HAVING COUNT(*) >= 2' },
      { id: 'sql-p9-s6', text: 'ORDER BY orders DESC' },
      { id: 'sql-p9-s7', text: 'LIMIT 5;' },
    ],
    correctOrder: ['sql-p9-s1', 'sql-p9-s2', 'sql-p9-s3', 'sql-p9-s4', 'sql-p9-s5', 'sql-p9-s6', 'sql-p9-s7'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'sql_sort_clause',
    explanation: '书写顺序：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。SELECT 永远写在最前，但数据库最先执行的是 FROM。',
    correctText: '排序正确！七个子句已经排成一条完整查询。',
    wrongText: '顺序还不对：回想书写顺序 SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。',
    style: {
      promptColor: C.navy,
      itemBg: C.card,
      itemBorder: C.line,
      itemTextColor: C.navy,
      activeBg: C.cyanSoft,
      activeBorder: C.cyanDeep,
      correctColor: C.emeraldDeep,
      wrongColor: '#E11D48',
      accent: C.emeraldDeep,
      fontSize: 19,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const timerNode = timer({
    id: 'sql-p9-timer',
    name: '子句排序 90 秒倒计时',
    x: 1260,
    y: 244,
    width: 540,
    height: 144,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！先看口诀再排一次',
    style: { color: C.navy, bg: C.card, borderColor: C.lineSoft, accent: C.emeraldDeep, fontSize: 42, radius: 22 },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'sql-p9-hs',
    name: '热点 · 执行顺序口诀',
    x: 1260,
    y: 404,
    width: 52,
    height: 52,
    label: '执行顺序口诀',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '书写顺序：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。',
  });

  const tipIcon = icon({ id: 'sql-p9-tip-icon', name: '解题线索图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p9-tip-bg', 0, 0, 540, 212, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p9-tip-title', name: '解题线索标题', x: 78, y: 18, width: 400, height: 44, text: '解题线索', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p9-tip-l1', name: '线索一', x: 24, y: 72, width: 496, height: 30, text: '① SELECT 写最前，FROM 紧跟其后；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p9-tip-l2', name: '线索二', x: 24, y: 106, width: 496, height: 30, text: '② WHERE 在分组前，HAVING 在分组后；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p9-tip-l3', name: '线索三', x: 24, y: 140, width: 496, height: 30, text: '③ ORDER BY 与 LIMIT 收尾，LIMIT 最后；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p9-tip-l4', name: '线索四', x: 24, y: 174, width: 496, height: 30, text: '④ 先分组才能过滤组：GROUP BY 在 HAVING 前。', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p9-tip', name: '解题线索卡', x: 1260, y: 470, width: 540, height: 212 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const status = t({
    id: 'sql-p9-status',
    name: '排序状态',
    x: 1260,
    y: 694,
    width: 540,
    height: 44,
    text: "排序状态：{{sql_sort_clause == '1' ? '✓ 已答对，子句顺序正确' : (sql_sort_clause == '0' ? '✗ 还有顺序不对，再调整' : '待检查')}}",
    style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle' },
  });
  const resetBtn = chipBtn({ id: 'sql-p9-reset', name: '重新排序按钮', label: '重新排序', icon: 'refresh', iconPosition: 'left', x: 1260, y: 752, width: 230, height: 50, tone: 'plain', fontSize: 18 });
  const hint = t({
    id: 'sql-p9-hint',
    name: '操作提示',
    x: 1260,
    y: 818,
    width: 540,
    height: 76,
    text: '拖拽卡片调整顺序，点击「检查答案」立即判分；答错可看口诀热点或点「重新排序」。双击排序面板会撒出星光。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const sparkles = celebration('sql-p9-sparkles', '排序通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 40);
  const nav = navRow('sql-p9', 'sql-p8', 'sql-p10');
  const footer = pageFooter('sql-p9-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 09 / 30 · 排序挑战：SQL 子句顺序');

  interact(sort, 'doubleClick', [act.show('sql-p9-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(timerNode, 'doubleClick', [act.show('sql-p9-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), act.setVar('sql_sort_clause', ''), act.resetPage()]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [act.setVar('sql_sort_clause', ''), act.hide('sql-p9-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [sort, 'riseIn', 180],
    [timerNode, 'riseIn', 260],
    [hs, 'zoomIn', 320],
    [tipCard, 'riseIn', 360],
    [status, 'fadeIn', 440],
    [resetBtn, 'riseIn', 500],
    [hint, 'fadeIn', 550],
    [nav[0], 'riseIn', 630],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, sort, timerNode, hs, tipCard, status, resetBtn, hint, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入第 9 页的排序挑战。左边 7 张卡片是打乱的 SQL 子句：SELECT、FROM、WHERE、GROUP BY、HAVING、ORDER BY、LIMIT。请一位同学上来拖动卡片，把它们排成一条完整查询，然后点击「检查答案」。判断的对错会立刻显示，同时下方的状态文字也会告诉你结果。可以点开右侧的「执行顺序口诀」热点：书写顺序是 SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT；而数据库真正执行时，最先执行的是 FROM。右边还有 90 秒倒计时，比一比谁排得又快又准。',
    goal: '记住 SQL 子句的书写顺序，并区分书写顺序与执行顺序。',
    points: [
      '书写顺序：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。',
      'WHERE 过滤行，写在分组之前；HAVING 过滤分组，写在 GROUP BY 之后。',
      'LIMIT 永远写在最后；ORDER BY 紧挨在 LIMIT 之前。',
      '执行顺序从 FROM 开始，SELECT 反而靠后——这解释了为什么 WHERE 里不能用 SELECT 的别名。',
    ],
    question: 'SELECT 写在第一条，为什么数据库执行时却先执行 FROM？',
    answer: '因为数据库要先知道数据从哪张表来，才能逐行过滤、分组、再选出要显示的列；书写顺序是为了人读得顺，执行顺序由数据库引擎决定。',
    operation: '拖动左侧卡片调整顺序后点击「检查答案」；答错可点「重新排序」或查看右侧热点口诀；启动倒计时后请学生在 90 秒内完成；双击排序面板可触发通关星光。',
    board: '板书：书写序 SELECT→FROM→WHERE→GROUP BY→HAVING→ORDER BY→LIMIT；执行序 FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY→LIMIT',
    transition: '顺序记住了，我们换一种玩法：第 10 页用打地鼠来检验你会不会算「查询会返回几行」。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 打地鼠计数：查询会返回几行
function buildMoleCountPage(): Page {
  const p = page('sql-p10', '打地鼠计数：查询会返回几行', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p10-kicker', '02 / 课堂游戏 · 打地鼠计数');
  const num = pageNum('sql-p10-num', '10');
  const title = pageTitle('sql-p10-title', '打地鼠计数：这条查询会返回几行？');
  const lead = pageLead('sql-p10-lead', '先读右上方的查询与商品表，算出会返回多少行——答案就是你要敲的地鼠数量，刚好敲中 5 只即通关。');

  // 左侧深色地鼠洞面板
  const boardIcon = icon({ id: 'sql-p10-board-icon', name: '地鼠洞图标', x: 24, y: 20, width: 44, height: 44, icon: 'target', color: C.emerald, strokeWidth: 2.1, background: { type: 'solid', color: '#1B3352' }, radius: 12 });
  const boardTitle = t({ id: 'sql-p10-board-title', name: '地鼠洞标题', x: 80, y: 18, width: 560, height: 44, text: '地鼠洞 · 敲中 5 只即通关', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } });
  const boardSub = t({ id: 'sql-p10-board-sub', name: '地鼠洞副标题', x: 640, y: 24, width: 336, height: 34, text: '先算行数，再敲地鼠', style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle' } });

  const moleTones = [
    { bg: C.emerald, hover: '#6EE7B7', text: C.navy },
    { bg: C.amber, hover: '#FCD34D', text: C.navy },
    { bg: C.cyan, hover: '#67E8F9', text: C.navy },
    { bg: C.violet, hover: '#C4B5FD', text: '#1E1B4B' },
    { bg: C.rose, hover: '#FDA4AF', text: '#FFFFFF' },
    { bg: C.emeraldDeep, hover: '#10B981', text: '#FFFFFF' },
  ];
  const moles: ButtonNode[] = moleTones.map((tone, i) =>
    btn({
      id: `sql-p10-mole-${i + 1}`,
      name: `地鼠 ${i + 1}`,
      x: 24 + (i % 3) * 328,
      y: 92 + Math.floor(i / 3) * 200,
      width: 296,
      height: 184,
      label: `地鼠 ${i + 1}`,
      icon: 'zap',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: tone.bg,
        hoverBackground: tone.hover,
        textColor: tone.text,
        fontSize: 25,
        fontWeight: 800,
        radius: 22,
        borderColor: tone.bg,
        borderWidth: 0,
        paddingX: 20,
      },
    }),
  );
  for (const mole of moles) {
    interact(mole, 'click', [
      act.audio('sql-audio-click', false),
      act.hide(mole.id, 'pop'),
      act.addVar('sql_mole_hits', '1'),
      act.branch(
        when('sql_mole_hits', 'eq', '5'),
        [act.show('sql-p10-ok', 'pop'), act.show('sql-p10-confetti', 'none'), act.audio('sql-audio-success', false)],
        [
          act.branch(when('sql_mole_hits', 'gt', '5'), [act.hide('sql-p10-ok', 'fade'), act.show('sql-p10-over', 'pop'), act.audio('sql-audio-alert', false)], []),
        ],
      ),
    ]);
    clickPop(mole);
  }
  loop(boardIcon, 'breathe', 1000, 3000);

  const readout = t({
    id: 'sql-p10-readout',
    name: '敲击计数读数',
    x: 24,
    y: 496,
    width: 430,
    height: 48,
    text: '已敲：{{sql_mole_hits}} / 5 只地鼠',
    background: { type: 'solid', color: '#0B1B2E' },
    radius: 14,
    padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.emerald, align: 'center', valign: 'middle' },
  });
  const boardHint = t({
    id: 'sql-p10-board-hint',
    name: '地鼠洞提示',
    x: 470,
    y: 494,
    width: 310,
    height: 52,
    text: '提示：先算 price ≥ 100 的行数，再动手敲。',
    style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const restartBtn = chipBtn({ id: 'sql-p10-restart', name: '重新开始按钮', label: '重新开始', icon: 'refresh', iconPosition: 'left', x: 794, y: 496, width: 182, height: 46, tone: 'amber', fontSize: 18 });

  const board = group(
    [
      shape('roundRect', {
        id: 'sql-p10-board-bg',
        name: '地鼠洞面板底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 560,
        radius: 28,
        fill: { type: 'linear', color: '#0F2138', color2: '#16304F', angle: 150, opacity: 1 },
        stroke: { color: '#2B4468', width: 1.5 },
        shadow: darkShadow,
      }),
      boardIcon,
      boardTitle,
      boardSub,
      ...moles,
      readout,
      boardHint,
      restartBtn,
    ],
    { id: 'sql-p10-board', name: '地鼠洞游戏面板', x: 120, y: 244, width: 1000, height: 560 },
  );

  // 成功 / 敲多 横幅（叠放在面板上，初始隐藏）
  const okBanner = bannerCard({
    id: 'sql-p10-ok',
    name: '打地鼠通关横幅',
    x: 144,
    y: 452,
    w: 952,
    h: 104,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '答对了！刚好敲中 5 只地鼠',
    body: 'price >= 100 的行有 5 条：299、1299、459、199、239；89、25、99 被 WHERE 过滤掉了。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const overBanner = bannerCard({
    id: 'sql-p10-over',
    name: '打地鼠敲多提示横幅',
    x: 144,
    y: 452,
    w: 952,
    h: 104,
    bg: '#FFF4E5',
    stroke: '#FBBF24',
    iconName: 'warning',
    iconColor: '#FFFFFF',
    iconBg: '#D97706',
    title: '敲多了！再数一遍：满足 price >= 100 的有几行？',
    body: '提示：8 个商品里价格小于 100 的有 3 个（89、25、99），其余才是符合条件的行。',
    titleColor: C.amberInk,
    bodyColor: '#6B4308',
    visible: false,
  });
  const confetti = celebration('sql-p10-confetti', '打地鼠通关彩带', 'confetti', [C.emerald, C.amber, C.cyan, C.rose, '#FFFFFF'], 44);

  // 右侧：查询 + 商品表
  const code = codeBlock({
    id: 'sql-p10-code',
    name: '打地鼠题目查询',
    x: 1160,
    y: 244,
    width: 640,
    height: 196,
    language: 'sql',
    filename: 'products_query.sql',
    code: 'SELECT name, price\nFROM products\nWHERE price >= 100;',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 19,
      lineHeight: 1.65,
      radius: 18,
      padding: 18,
    },
    shadow: darkShadow,
  });

  const productsTable = table({
    id: 'sql-p10-table',
    name: 'products 商品表',
    x: 1160,
    y: 456,
    width: 640,
    height: 320,
    columns: ['name', 'price'],
    rows: [
      ['蓝牙耳机', '299'],
      ['数据线', '89'],
      ['机械键盘', '1299'],
      ['鼠标垫', '25'],
      ['显示器', '459'],
      ['充电宝', '199'],
      ['手机壳', '99'],
      ['移动硬盘', '239'],
    ],
    columnWeights: [1.5, 0.8],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 20,
      rowHeight: 32,
      headerHeight: 44,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const caption = t({
    id: 'sql-p10-caption',
    name: '数行任务提示',
    x: 1160,
    y: 786,
    width: 640,
    height: 38,
    text: '数一数：8 行商品里，price >= 100 的有几行？',
    style: { fontSize: 19, fontWeight: 700, color: C.emeraldDeep, valign: 'middle' },
  });
  const tipNote = t({
    id: 'sql-p10-note',
    name: '条件判断提示',
    x: 1160,
    y: 832,
    width: 460,
    height: 58,
    text: '注意：条件是 >=，等于 100 的行也会保留；小于 100 的 89、25、99 会被 WHERE 逐行过滤掉。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });
  const hs = hotspot({
    id: 'sql-p10-hs',
    name: '热点 · 打地鼠玩法',
    x: 1740,
    y: 836,
    width: 48,
    height: 48,
    label: '玩法与要点',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: '先读懂查询：SELECT name, price FROM products WHERE price >= 100。满足条件的行有几条，就只敲几只地鼠；多敲会提示再数一遍。点击「重新开始」可清零重玩。',
  });

  const nav = navRow('sql-p10', 'sql-p9', 'sql-p11', { nextLabel: '下一站：补全查询' });
  const footer = pageFooter('sql-p10-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 10 / 30 · 打地鼠计数：查询会返回几行');

  interact(restartBtn, 'click', [
    act.audio('sql-audio-click', false),
    act.stopAudio(),
    act.setVar('sql_mole_hits', '0'),
    act.hide('sql-p10-ok', 'none'),
    act.hide('sql-p10-over', 'none'),
    act.hide('sql-p10-confetti', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('sql_mole_hits', '0'),
    act.hide('sql-p10-ok', 'none'),
    act.hide('sql-p10-over', 'none'),
    act.hide('sql-p10-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [board, 'riseIn', 180],
    [code, 'riseIn', 240],
    [productsTable, 'riseIn', 300],
    [caption, 'fadeIn', 380],
    [tipNote, 'fadeIn', 410],
    [hs, 'zoomIn', 440],
    [nav[0], 'riseIn', 630],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, board, okBanner, overBanner, confetti, code, productsTable, caption, tipNote, hs, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '玩一个小游戏：打地鼠计数。右边是一条查询：从 products 表里选出 name 和 price，条件是 price >= 100。下面就是 products 表，一共 8 行。请先不要动手，在心里数一数：哪些行满足 price >= 100？299、1299、459、199、239，一共 5 行；89、25、99 这三行被 WHERE 过滤掉了。所以正确做法是刚好敲中 5 只地鼠。左边 6 只地鼠里，敲中第 5 只时会弹出通关横幅和彩带；如果不小心敲了第 6 只，会提示「敲多了」，请点「重新开始」再来一次。左下角的读数是「已敲：x / 5 只地鼠」，可以随时对照。',
    goal: '通过打地鼠游戏练习「读懂 WHERE 条件并手算返回行数」，把查询语义与行数对应起来。',
    points: [
      'WHERE price >= 100 是逐行判断：条件为真保留该行，为假丢弃该行。',
      '8 行商品中 89、25、99 小于 100 被过滤，其余 5 行满足条件。',
      '练习时先数行数再敲地鼠，培养「先推导、再验证」的习惯。',
      '敲多了会提示再数一遍，可点「重新开始」清零重玩。',
    ],
    question: '如果把条件改成 price > 100，返回行数还是 5 行吗？',
    answer: '仍然要逐行比较；当前数据里没有价格刚好等于 100 的商品，所以结果同样是 5 行；但若出现价格正好 100 的商品，>= 会保留、> 会过滤，两者就有差别。',
    operation: '点击左侧 6 只地鼠中的任意一只即可敲击并累加计数；敲中第 5 只触发通关横幅与彩带，敲到第 6 只触发「敲多了」提示；点击「重新开始」清零重玩；查看右下角热点了解玩法。',
    board: '板书：WHERE 条件为真的行才返回；return rows = 满足条件的行数',
    transition: '打地鼠靠的是眼力与心算，下一站我们把它写成一条完整的 SQL：第 11 页补全查询。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 补全查询：第一条完整 SQL
function buildCompleteSqlPage(): Page {
  const p = page('sql-p11', '补全查询：第一条完整 SQL', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p11-kicker', '02 / 动手练习 · 补全查询');
  const num = pageNum('sql-p11-num', '11');
  const title = pageTitle('sql-p11-title', '补全查询：写出第一条完整的 SQL');
  const lead = pageLead('sql-p11-lead', '把三个关键词填进空格，补全「查询已支付订单中金额最高的前 3 笔」这条 SQL；填完点「提交检查」。');

  const blank = fillBlank({
    id: 'sql-p11-blank',
    name: '第一条完整 SQL 填空练习',
    x: 120,
    y: 246,
    width: 1060,
    height: 600,
    prefix: '动手练习 · 补全 SQL',
    question: "SELECT order_id, amount\nFROM orders\n____ status = '已支付'\nORDER BY amount ____\nLIMIT ____;",
    blanks: [
      { id: 'sql-p11-blank-1', label: '第 1 空 · 过滤行的子句', placeholder: '如：WHERE', answers: ['WHERE', 'where', 'Where'], width: 200 },
      { id: 'sql-p11-blank-2', label: '第 2 空 · 金额从高到低排序的方向', placeholder: 'ASC 还是 DESC？', answers: ['DESC', 'desc', 'Desc'], width: 200 },
      { id: 'sql-p11-blank-3', label: '第 3 空 · 取前 3 笔的数字', placeholder: '填数字', answers: ['3', '3 笔', '前三'], width: 140 },
    ],
    explanation: "WHERE 紧跟 FROM 先过滤出已支付订单；ORDER BY amount DESC 按金额从高到低；LIMIT 3 取前 3 笔。完整写法：SELECT order_id, amount FROM orders WHERE status = '已支付' ORDER BY amount DESC LIMIT 3;",
    correctText: '三空全对！这就是一条能跑的 Top N 查询。',
    wrongText: '还有空没填对：第一空是过滤行的子句，第二空是降序方向，第三空是数字。',
    variableName: 'sql_blank_select',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      inputBg: '#F1F5F9',
      inputBorder: C.line,
      focusColor: C.emeraldDeep,
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 18,
      questionSize: 21,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const tipIcon = icon({ id: 'sql-p11-tip-icon', name: '填空思路图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p11-tip-bg', 0, 0, 580, 240, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p11-tip-title', name: '填空思路标题', x: 78, y: 18, width: 420, height: 44, text: '填空思路', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p11-tip-l1', name: '思路一', x: 24, y: 70, width: 536, height: 30, text: '① 过滤行紧跟 FROM 的表：填 WHERE；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p11-tip-l2', name: '思路二', x: 24, y: 104, width: 536, height: 30, text: '② 金额从高到低：排序方向填 DESC；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p11-tip-l3', name: '思路三', x: 24, y: 138, width: 536, height: 30, text: '③ 取前 3 笔：LIMIT 后面填数字 3；', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p11-tip-l4', name: '思路四', x: 24, y: 172, width: 536, height: 30, text: '④ 英文分号 ; 写在整条语句最后。', style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p11-tip', name: '填空思路卡', x: 1220, y: 246, width: 580, height: 240 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const hs = hotspot({
    id: 'sql-p11-hs',
    name: '热点 · 为什么要按顺序写',
    x: 1220,
    y: 504,
    width: 48,
    height: 48,
    label: '为什么要按顺序写',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: 'SQL 的子句必须按固定顺序书写：SELECT → FROM → WHERE → ORDER BY → LIMIT。子句顺序写错，数据库会直接报语法错误；WHERE 必须紧跟在 FROM 之后、ORDER BY 之前。',
  });

  const status = t({
    id: 'sql-p11-status',
    name: '补全状态',
    x: 1220,
    y: 566,
    width: 580,
    height: 44,
    text: "完成状态：{{sql_blank_select == '1' ? '✓ 三空全对，查询可以运行' : (sql_blank_select == '0' ? '✗ 还有空不对，看看提示' : '待提交检查')}}",
    style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle' },
  });

  const flipCard = flip({
    id: 'sql-p11-flip',
    name: '翻转卡 · WHERE 的位置',
    x: 1220,
    y: 622,
    width: 580,
    height: 196,
    radius: 22,
    titleSize: 21,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '为什么 WHERE 不能写在 ORDER BY 后面？', body: '想一想：一条查询是先过滤行，还是先排序？点击翻面看答案。', background: C.navy, color: C.onDark, accent: C.emerald },
    back: { title: 'WHERE 必须紧跟 FROM 之后', body: 'SQL 子句顺序固定：FROM → WHERE → ORDER BY → LIMIT。', background: C.emeraldSoft, color: C.ink, accent: C.emeraldDeep },
  });

  const hint = t({
    id: 'sql-p11-hint',
    name: '填空操作提示',
    x: 1220,
    y: 832,
    width: 580,
    height: 60,
    text: '在空格里输入关键词（不区分大小写），点击「提交检查」判分；答错可点「提示」逐条看线索。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const sparkles = celebration('sql-p11-sparkles', '补全通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 40);
  const nav = navRow('sql-p11', 'sql-p10', 'sql-p12', { nextLabel: '下一章：聚合与分组' });
  const footer = pageFooter('sql-p11-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 11 / 30 · 补全查询：第一条完整 SQL');

  interact(flipCard, 'click', [act.audio('sql-audio-click', false)]);
  interact(blank, 'doubleClick', [act.show('sql-p11-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(p, 'pageEnter', [act.setVar('sql_blank_select', ''), act.hide('sql-p11-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [blank, 'riseIn', 180],
    [tipCard, 'riseIn', 280],
    [hs, 'zoomIn', 340],
    [status, 'fadeIn', 390],
    [flipCard, 'riseIn', 440],
    [hint, 'fadeIn', 510],
    [nav[0], 'riseIn', 630],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, blank, tipCard, hs, status, flipCard, hint, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '现在请同学们自己动手：左边是一条还没写完的 SQL，目标是「查询已支付订单中金额最高的前 3 笔」。三个空分别缺什么？第一空在 FROM orders 后面、status 条件前面，是过滤行的子句 WHERE；第二空在 ORDER BY amount 后面，要从高到低排，所以填 DESC；第三空在 LIMIT 后面，取前 3 笔，填数字 3。填完点「提交检查」，下面会给出反馈与完整写法。如果卡住了，点空格旁的「提示」，或者看右侧的四条填空思路。翻一翻右下角的翻转卡：为什么 WHERE 不能写在 ORDER BY 后面？因为 SQL 的子句顺序是固定的。',
    goal: '独立补全一条包含 WHERE、ORDER BY DESC、LIMIT 的完整查询，并记住子句的固定书写位置。',
    points: [
      'FROM orders 之后、过滤条件之前填 WHERE；',
      'ORDER BY amount 后面填 DESC 表示按金额降序；',
      'LIMIT 后面填数字 3 表示只取前 3 行；',
      '完整查询：SELECT order_id, amount FROM orders WHERE status = \'已支付\' ORDER BY amount DESC LIMIT 3;',
    ],
    question: '如果目标是「金额最低的前 3 笔」，哪两处需要改？',
    answer: '把 ORDER BY amount DESC 改成 ORDER BY amount ASC（或省略 ASC），LIMIT 3 不变；若只查已支付订单，WHERE 条件同样保留。',
    operation: '在三个输入框内填写关键词后点击「提交检查」；答错可点「提示」查看线索，点「重做」清空；双击填空卡片可撒出星光；点击右侧翻转卡翻面。',
    board: '板书：SELECT … FROM … WHERE … ORDER BY … DESC LIMIT 3;',
    transition: '恭喜你写出了第一条完整查询！第 02 章到此结束，下一章我们让多行数据「合体」：聚合与分组。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 第 03 章 · 聚合与分组
function buildChapter3Page(): Page {
  return buildChapterPage({
    id: 'sql-p12',
    pageName: '第 03 章 · 聚合与分组',
    no: '12',
    index: '03',
    kicker: 'CHAPTER 03 / 06 · 聚合与分组',
    title: '聚合与分组',
    subtitle: '聚合函数、GROUP BY 与 HAVING',
    bigCap: 'C H A P T E R  0 3',
    keywords: ['COUNT / SUM', 'GROUP BY', 'HAVING'],
    missionsTitle: '本章 4 站 · 把多行算成一个数',
    missions: [
      { icon: 'chartBar', title: '聚合函数', desc: '一条 SELECT 加上 COUNT / SUM / AVG，把多行算成一个数。' },
      { icon: 'grid', title: '分组归类闯关', desc: '把 6 张订单按大区归类，实时统计单量与金额。' },
      { icon: 'layers', title: '术语记忆翻牌', desc: '6 张术语记忆卡，翻开即复习，全部翻开通关。' },
      { icon: 'list', title: 'HAVING 与执行顺序', desc: '步骤条 + 填空 + 小测，分清 WHERE 滤行、HAVING 滤组。' },
    ],
    tipBody: '口诀：WHERE 过滤行，GROUP BY 分组，HAVING 过滤组，聚合函数写在 SELECT 里。',
    ctaLabel: '进入第 13 页：聚合函数',
    ctaTarget: 'sql-p13',
    note: '第 13–16 页约 8 分钟：聚合函数 → 分组闯关 → 记忆翻牌 → HAVING 练习。',
    footer: 'SQL 查询入门：从 SELECT 到 JOIN · 12 / 30 · 第 03 章 聚合与分组',
    hsTip: '本章学习路径：第 13 页看 COUNT / SUM / AVG / MAX 与柱状图；第 14 页把 6 张订单归入华东、华北、华南三个大区并实时计数；第 15 页翻开 6 张术语记忆卡；第 16 页用步骤条和填空分清 WHERE 与 HAVING。',
    script:
      '第 02 章你写出了第一条完整查询，但它返回的是一行一行的明细。实际工作里，老板更常问「各城市订单有多少」「平均客单价是多少」——这就需要聚合与分组。第 03 章四个站点：第 13 页认识 COUNT、SUM、AVG、MAX、MIN；第 14 页把 6 张订单归入三个大区，边归类边看单量和金额；第 15 页翻记忆卡复习 6 个术语；第 16 页用步骤条与填空分清 WHERE 和 HAVING。请记住一句口诀：WHERE 过滤行，GROUP BY 分组，HAVING 过滤组。',
    goal: '明确第 03 章的主线：聚合函数把多行算成一个数，GROUP BY 按列分组，HAVING 过滤分组结果。',
    points: [
      '聚合函数：COUNT 计数、SUM 求和、AVG 求平均、MAX / MIN 求最值。',
      'GROUP BY 把相同取值的行归为一组，SELECT 中非聚合列必须出现在 GROUP BY 里。',
      'WHERE 在分组前过滤行，HAVING 在分组后过滤组。',
      'COUNT(列名) 会忽略 NULL，COUNT(*) 统计所有行。',
    ],
    question: '统计「每个城市的订单数」时，SELECT 里应该出现哪两类内容？',
    answer: '分组的列（city）和聚合结果（COUNT(*) AS orders）：SELECT city, COUNT(*) FROM orders GROUP BY city; 非聚合列必须出现在 GROUP BY 中。',
    transition: '带着「把多行算成一个数」的问题，我们先去第 13 页认识五个聚合函数。',
    board: '板书：SELECT 分组列, 聚合函数(列) FROM 表 GROUP BY 分组列 HAVING 条件;',
  });
}

// ---------------------------------------------------------------- 13 聚合函数：把多行算成一个数
function buildAggregatePage(): Page {
  const p = page('sql-p13', '聚合函数：把多行算成一个数', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p13-kicker', '03 / 聚合入门 · AGGREGATE FUNCTIONS');
  const num = pageNum('sql-p13-num', '13');
  const title = pageTitle('sql-p13-title', '聚合函数：把多行算成一个数');
  const lead = pageLead('sql-p13-lead', 'COUNT 计数、SUM 求和、AVG 求平均、MAX / MIN 求最值——它们把一组行「压缩」成一个数字，常和 GROUP BY 一起用。');

  const code = codeBlock({
    id: 'sql-p13-code',
    name: '聚合函数查询示例',
    x: 120,
    y: 244,
    width: 800,
    height: 204,
    language: 'sql',
    filename: 'aggregate_orders.sql',
    code: 'SELECT COUNT(*) AS orders,\n       SUM(amount) AS total,\n       AVG(amount) AS avg_amt\nFROM orders;',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 2, 3],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 18,
      lineHeight: 1.65,
      radius: 18,
      padding: 18,
    },
    shadow: darkShadow,
  });

  const chartNode = chart({
    id: 'sql-p13-chart',
    name: '各城市已支付订单柱状图',
    x: 120,
    y: 464,
    width: 800,
    height: 296,
    chartType: 'bar',
    title: '各城市已支付订单数（示意）',
    categories: ['上海', '杭州', '北京', '成都', '广州'],
    series: [{ name: '已支付订单', values: [128, 96, 74, 52, 61], color: C.emeraldDeep }],
    options: {
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 150,
      valueSuffix: ' 单',
      fontSize: 15,
      titleSize: 20,
      titleColor: C.navy,
      textColor: C.slateSoft,
      axisColor: C.line,
      gridColor: C.lineSoft,
      background: C.card,
      radius: 22,
      padding: 22,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const caption = t({
    id: 'sql-p13-caption',
    name: '聚合说明',
    x: 120,
    y: 772,
    width: 800,
    height: 36,
    text: 'COUNT 数行数、SUM 求和、AVG 取平均：聚合函数把多行压成一个数。',
    style: { fontSize: 17, fontWeight: 500, color: C.slateSoft, valign: 'middle' },
  });

  const stripIcon = icon({ id: 'sql-p13-strip-icon', name: '一句话图标', x: 18, y: 18, width: 36, height: 36, icon: 'sparkles', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 11 });
  const strip = group(
    [
      lightCard('sql-p13-strip-bg', 0, 0, 800, 72, { radius: 20, fill: C.emeraldSoft, fill2: '#ECFDF5', stroke: C.emeraldLine }),
      stripIcon,
      t({
        id: 'sql-p13-strip-text',
        name: '一句话总结',
        x: 68,
        y: 10,
        width: 712,
        height: 52,
        text: '一句话：聚合函数把一列多行「算成一个数」；再搭配 GROUP BY，就能按组汇总。',
        style: { fontSize: 18, fontWeight: 600, color: C.emeraldInk, lineHeight: 1.4, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'sql-p13-strip', name: '一句话总结条', x: 120, y: 820, width: 800, height: 72 },
  );
  loop(stripIcon, 'breathe', 1000, 3000);

  const tabsNode = tabs({
    id: 'sql-p13-tabs',
    name: '聚合函数要点标签页',
    x: 940,
    y: 244,
    width: 860,
    height: 260,
    activeIndex: 0,
    layout: 'top',
    items: [
      { id: 'sql-p13-tab-1', label: 'COUNT 计数', title: 'COUNT：数行数', body: 'COUNT(*) 统计所有行；COUNT(列名) 只统计该列非 NULL 的行，例如 COUNT(discount) 会跳过 NULL。', icon: 'list' },
      { id: 'sql-p13-tab-2', label: 'SUM 求和', title: 'SUM：对数值列求和', body: 'SUM(amount) 把该列所有非 NULL 的数值相加；只能用于数值列，NULL 会自动忽略。', icon: 'plus' },
      { id: 'sql-p13-tab-3', label: 'AVG 平均', title: 'AVG：求平均值', body: 'AVG(amount) = SUM(amount) ÷ COUNT(amount)，分母不含 NULL；要保留两位小数可写 ROUND(AVG(amount), 2)。', icon: 'chartLine' },
      { id: 'sql-p13-tab-4', label: 'MAX / MIN', title: 'MAX 与 MIN：取极值', body: 'MAX 取最大值、MIN 取最小值，数值、日期、文本都能比较；常与 GROUP BY 搭配找每组最高或最低。', icon: 'target' },
    ],
    style: {
      accent: C.emeraldDeep,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      tabBg: '#EEF3FA',
      activeTabColor: C.navy,
      tabColor: C.slateSoft,
      titleColor: C.navy,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const aggQuiz = quiz({
    id: 'sql-p13-quiz',
    name: 'COUNT 与 NULL 随堂小测',
    x: 940,
    y: 518,
    width: 860,
    height: 432,
    prefix: '',
    question: '订单共 10 行、discount 有 3 行为 NULL：COUNT(*) 与 COUNT(discount) 是？',
    options: [
      { id: 'sql-p13-opt-a', text: '10 和 7', correct: true },
      { id: 'sql-p13-opt-b', text: '10 和 10', correct: false },
      { id: 'sql-p13-opt-c', text: '7 和 7', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p13',
    explanation: 'COUNT(*) 统计所有行 = 10；COUNT(discount) 只统计非 NULL 的值 = 10 − 3 = 7。',
    correctText: '答对了！COUNT(*) 数所有行，COUNT(列) 跳过 NULL。',
    wrongText: '再想想：COUNT(*) 数的是行数，COUNT(列名) 会忽略 NULL。',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'sql-p13-hs',
    name: '热点 · COUNT 小陷阱',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: 'COUNT 小陷阱',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: 'COUNT(*) 统计结果集的行数，包含 NULL 行；COUNT(列名) 只统计该列不为 NULL 的行。想对分组后的结果计数，记得配合 GROUP BY。',
  });

  const nav = navRow('sql-p13', 'sql-p12', 'sql-p14', { nextLabel: '下一站：分组闯关' });
  const footer = pageFooter('sql-p13-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 13 / 30 · 聚合函数：把多行算成一个数');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [code, 'riseIn', 180],
    [chartNode, 'riseIn', 240],
    [hs, 'zoomIn', 280],
    [caption, 'fadeIn', 320],
    [strip, 'riseIn', 380],
    [tabsNode, 'riseIn', 420],
    [aggQuiz, 'riseIn', 480],
    [nav[0], 'riseIn', 630],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, code, chartNode, caption, strip, hs, tabsNode, aggQuiz, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 03 章的第一站：聚合函数。左上这条查询没有 GROUP BY，它对整张表算三个数：COUNT(*) 是订单总行数，SUM(amount) 是总金额，AVG(amount) 是平均金额。下面这张柱状图按城市展示了已支付订单数，先埋个伏笔——要得到按城市分开的数字，就需要下一站的 GROUP BY。右边四个标签页把 COUNT、SUM、AVG、MAX / MIN 一次讲清；特别提醒 COUNT(*) 与 COUNT(列名) 的差别：列里有 NULL 时，COUNT(列名) 会跳过它。请完成右下角的小测：10 行订单里有 3 行 discount 是 NULL，COUNT(*) 是 10，COUNT(discount) 是 7。',
    goal: '认识五个常用聚合函数，理解它们把多行算成一个数，并区分 COUNT(*) 与 COUNT(列名)。',
    points: [
      'COUNT(*) 统计所有行；COUNT(列名) 只统计该列非 NULL 的行。',
      'SUM / AVG 只对数值列有效，NULL 自动忽略；AVG = SUM ÷ 非 NULL 行数。',
      'MAX / MIN 可取数值、日期、文本的极值，常与 GROUP BY 搭配。',
      '没有 GROUP BY 时，聚合函数把整张表当成一组，只返回一行结果。',
    ],
    question: '订单表有 10 行、discount 有 3 行是 NULL，为什么 COUNT(*) 和 COUNT(discount) 的结果不同？',
    answer: 'COUNT(*) 数结果集的行数，10 行全部算上；COUNT(discount) 只数 discount 不为 NULL 的行，10 − 3 = 7。',
    operation: '依次点击右侧四个标签页查看五个聚合函数；点击右上角「COUNT 小陷阱」热点；完成右下角随堂小测，选对后自动显示解析。',
    board: '板书：COUNT(*) = 行数；COUNT(列) = 非 NULL 值个数；AVG = SUM ÷ COUNT(列)',
    transition: '聚合函数对整张表算一个数；如果要按城市、按大区分别算呢？下一站分组归类闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 分组闯关：订单归类计数
function buildGroupSortPage(): Page {
  const p = page('sql-p14', '分组闯关：订单归类计数', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p14-kicker', '03 / 分组闯关 · GROUP BY IN ACTION');
  const num = pageNum('sql-p14-num', '14');
  const title = pageTitle('sql-p14-title', '分组闯关：把订单按大区归类计数');
  const lead = pageLead('sql-p14-lead', '点击左侧订单卡，把它放进对应大区的分组桶里；每放一张，桶上的单量与金额都会实时更新，6 张全部归位即通关。');

  // 六张订单卡（城市 + 金额），点击后归入对应大区
  const cardSpecs = [
    { label: '上海 · ¥520', region: 'sql_g_east', amount: '520' },
    { label: '杭州 · ¥420', region: 'sql_g_east', amount: '420' },
    { label: '南京 · ¥360', region: 'sql_g_east', amount: '360' },
    { label: '北京 · ¥680', region: 'sql_g_north', amount: '680' },
    { label: '天津 · ¥260', region: 'sql_g_north', amount: '260' },
    { label: '广州 · ¥610', region: 'sql_g_south', amount: '610' },
  ];
  const orderCards: ButtonNode[] = cardSpecs.map((spec, i) => {
    const card = btn({
      id: `sql-p14-card-${i + 1}`,
      name: `订单卡 ${spec.label}`,
      x: 120 + (i % 2) * 460,
      y: 244 + Math.floor(i / 2) * 148,
      width: 440,
      height: 132,
      label: spec.label,
      icon: 'tag',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: C.card,
        hoverBackground: '#EAF3FF',
        textColor: C.navy,
        fontSize: 25,
        fontWeight: 800,
        radius: 20,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 22,
      },
    });
    const amountVar = `${spec.region}_amt`;
    interact(card, 'click', [
      act.audio('sql-audio-click', false),
      act.hide(card.id, 'pop'),
      act.addVar(spec.region, '1'),
      act.addVar(amountVar, spec.amount),
      act.addVar('sql_g_done', '1'),
      act.branch(
        when('sql_g_done', 'gte', '6'),
        [
          act.hide('sql-p14-guide', 'fade'),
          act.show('sql-p14-ok', 'pop'),
          act.show('sql-p14-sparkles', 'none'),
          act.audio('sql-audio-success', false),
        ],
        [],
      ),
    ]);
    clickPop(card);
    return card;
  });

  // 三个大区分组桶（实时统计单量与金额）
  const bucketSpecs = [
    { key: 'east', name: '华东大区', cities: '上海 · 杭州 · 南京', icon: 'globe', color: C.emeraldDeep, bg: C.emeraldSoft, y: 244, countVar: 'sql_g_east', amtVar: 'sql_g_east_amt' },
    { key: 'north', name: '华北大区', cities: '北京 · 天津', icon: 'flag', color: C.amberDeep, bg: C.amberSoft, y: 398, countVar: 'sql_g_north', amtVar: 'sql_g_north_amt' },
    { key: 'south', name: '华南大区', cities: '广州', icon: 'sun', color: C.cyanDeep, bg: C.cyanSoft, y: 552, countVar: 'sql_g_south', amtVar: 'sql_g_south_amt' },
  ];
  const buckets: GroupNode[] = bucketSpecs.map((b) => {
    const bucket = group(
      [
        lightCard(`sql-p14-bucket-${b.key}-bg`, 0, 0, 700, 140, { radius: 22 }),
        icon({
          id: `sql-p14-bucket-${b.key}-icon`,
          name: `${b.name}图标`,
          x: 24,
          y: 36,
          width: 68,
          height: 68,
          icon: b.icon,
          color: b.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: b.bg },
          radius: 18,
        }),
        t({ id: `sql-p14-bucket-${b.key}-title`, name: `${b.name}标题`, x: 112, y: 22, width: 290, height: 44, text: b.name, style: { fontSize: 27, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false } }),
        t({ id: `sql-p14-bucket-${b.key}-cities`, name: `${b.name}城市`, x: 112, y: 76, width: 290, height: 34, text: b.cities, style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
        t({
          id: `sql-p14-bucket-${b.key}-count`,
          name: `${b.name}单量`,
          x: 420,
          y: 24,
          width: 256,
          height: 42,
          text: `单量：{{${b.countVar}}} 单`,
          style: { fontSize: 23, fontWeight: 800, color: b.color, align: 'right', valign: 'middle', wrap: false },
        }),
        t({
          id: `sql-p14-bucket-${b.key}-amt`,
          name: `${b.name}金额`,
          x: 420,
          y: 74,
          width: 256,
          height: 40,
          text: `金额：¥{{${b.amtVar}}}`,
          style: { fontSize: 20, fontWeight: 700, color: C.slateSoft, align: 'right', valign: 'middle', wrap: false },
        }),
      ],
      { id: `sql-p14-bucket-${b.key}`, name: `${b.name}分组桶`, x: 1100, y: b.y, width: 700, height: 140 },
    );
    interact(bucket, 'click', [act.audio('sql-audio-click', false)]);
    clickPop(bucket);
    return bucket;
  });

  // 左下：玩法说明卡（初始显示）与通关横幅（初始隐藏）
  const guide = group(
    [
      lightCard('sql-p14-guide-bg', 0, 0, 940, 116, { radius: 22 }),
      icon({ id: 'sql-p14-guide-icon', name: '玩法图标', x: 22, y: 20, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 }),
      t({ id: 'sql-p14-guide-title', name: '玩法标题', x: 78, y: 18, width: 560, height: 42, text: '怎么玩：点订单 → 自动入桶 → 实时统计', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p14-guide-body', name: '玩法说明', x: 24, y: 64, width: 892, height: 46, text: '读题卡上的城市与金额，点击卡片放进对应大区；6 张全部归位后，右下角的单量与金额就是 GROUP BY 的汇总结果。', style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'sql-p14-guide', name: '分组闯关玩法说明卡', x: 120, y: 700, width: 940, height: 116 },
  );
  const okBanner = bannerCard({
    id: 'sql-p14-ok',
    name: '分组闯关通关横幅',
    x: 120,
    y: 700,
    w: 940,
    h: 116,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '6 张订单全部归位！',
    body: '华东 3 单 ¥1300 · 华北 2 单 ¥940 · 华南 1 单 ¥610 —— 这正是 GROUP BY 按大区汇总的结果。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const sparkles = celebration('sql-p14-sparkles', '分组归类星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 40);

  // 右下：分组进度卡 + 重置 + 提示
  const statusIcon = icon({ id: 'sql-p14-status-icon', name: '分组进度图标', x: 22, y: 20, width: 44, height: 44, icon: 'chartBar', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const statusCard = group(
    [
      lightCard('sql-p14-status-bg', 0, 0, 700, 120, { radius: 22 }),
      statusIcon,
      t({ id: 'sql-p14-status-title', name: '分组进度标题', x: 78, y: 18, width: 330, height: 42, text: '分组进度', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p14-status-count', name: '已归类数量', x: 420, y: 18, width: 256, height: 42, text: '已归类 {{sql_g_done}} / 6', style: { fontSize: 20, fontWeight: 700, color: C.emeraldDeep, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: 'sql-p14-status-sub', name: '分组进度说明', x: 24, y: 66, width: 652, height: 40, text: '全部归位后，三个桶的数字就是 GROUP BY 大区 汇总出的单量与金额。', style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'sql-p14-status', name: '分组进度卡', x: 1100, y: 706, width: 700, height: 120 },
  );
  loop(statusIcon, 'breathe', 1000, 3000);

  const resetBtn = chipBtn({ id: 'sql-p14-reset', name: '重新开始按钮', label: '重新开始', icon: 'refresh', iconPosition: 'left', x: 1100, y: 842, width: 220, height: 50, tone: 'plain', fontSize: 18 });
  const hint = t({
    id: 'sql-p14-hint',
    name: '重玩提示',
    x: 1340,
    y: 836,
    width: 270,
    height: 62,
    text: '点错不用慌：点「重新开始」清零，卡片会全部回到左侧。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const hs = hotspot({
    id: 'sql-p14-hs',
    name: '热点 · 大区怎么分',
    x: 1752,
    y: 842,
    width: 48,
    height: 48,
    label: '大区怎么分',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '华东：上海、杭州、南京；华北：北京、天津；华南：广州。实际业务中「大区」通常来自一张维表，先用 JOIN 关联出大区，再 GROUP BY 大区汇总。',
  });

  const nav = navRow('sql-p14', 'sql-p13', 'sql-p15', { nextLabel: '下一站：术语翻牌' });
  const footer = pageFooter('sql-p14-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 14 / 30 · 分组闯关：订单归类计数');

  const resetVars = (): Action[] => [
    act.setVar('sql_g_east', '0'),
    act.setVar('sql_g_east_amt', '0'),
    act.setVar('sql_g_north', '0'),
    act.setVar('sql_g_north_amt', '0'),
    act.setVar('sql_g_south', '0'),
    act.setVar('sql_g_south_amt', '0'),
    act.setVar('sql_g_done', '0'),
  ];
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), ...resetVars(), act.hide('sql-p14-ok', 'none'), act.hide('sql-p14-sparkles', 'none'), act.resetPage()]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [...resetVars(), act.hide('sql-p14-ok', 'none'), act.hide('sql-p14-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [orderCards[0], 'riseIn', 180],
    [orderCards[1], 'riseIn', 220],
    [orderCards[2], 'riseIn', 260],
    [orderCards[3], 'riseIn', 300],
    [orderCards[4], 'riseIn', 340],
    [orderCards[5], 'riseIn', 380],
    [buckets[0], 'slideInRight', 420],
    [buckets[1], 'slideInRight', 460],
    [buckets[2], 'slideInRight', 500],
    [statusCard, 'riseIn', 540],
    [resetBtn, 'riseIn', 580],
    [hs, 'zoomIn', 600],
    [hint, 'fadeIn', 610],
    [guide, 'riseIn', 630],
    [nav[0], 'riseIn', 650],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, ...orderCards, ...buckets, statusCard, resetBtn, hint, hs, guide, okBanner, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '现在玩第 14 页的分组闯关：GROUP BY 在行动。左边有 6 张订单卡：上海 520、杭州 420、南京 360、北京 680、天津 260、广州 610。请同学上来点击卡片，把它放进对应的大区桶：上海、杭州、南京是华东；北京、天津是华北；广州是华南。每点一张，右边桶上的「单量」和「金额」都会实时加一、累加金额。6 张全部归位后，会出现通关横幅：华东 3 单 1300 元、华北 2 单 940 元、华南 1 单 610 元。请大家把这件事翻译成 SQL：SELECT region, COUNT(*) AS 单量, SUM(amount) AS 金额 FROM orders GROUP BY region; 这就是分组汇总。',
    goal: '通过把订单归入大区桶，直观理解 GROUP BY 的「分组 + 聚合」过程与各组计数、求和结果。',
    points: [
      'GROUP BY 把分组列取值相同的行归到一组，每个分组输出一行汇总结果。',
      '归类的过程就是数据库按 region 分组的过程；单量 = COUNT(*)，金额 = SUM(amount)。',
      '华东 3 单 ¥1300、华北 2 单 ¥940、华南 1 单 ¥610。',
      '实际业务中大区常来自维表，需要先用 JOIN 关联再分组。',
    ],
    question: '如果还想统计每个大区的平均订单金额，SQL 里要加什么？',
    answer: '在 SELECT 中加 AVG(amount) AS 平均金额；GROUP BY region 不变，就能得到每个大区的平均金额。',
    operation: '依次点击左侧 6 张订单卡完成归类，观察右侧三个桶的单量与金额动态变化；6 张归位后触发通关横幅与星光；点击「重新开始」清零重玩；点击右侧热点查看大区划分说明。',
    board: '板书：SELECT region, COUNT(*) AS 单量, SUM(amount) AS 金额 FROM orders GROUP BY region;',
    transition: '会分组统计了，下一站是轻松一刻：第 15 页翻开 6 张术语记忆卡，把这一章的关键词再过一遍。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 术语记忆翻牌
function buildMemoryFlipPage(): Page {
  const p = page('sql-p15', '术语记忆翻牌', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p15-kicker', '03 / 记忆翻牌 · KEY TERMS REVIEW');
  const num = pageNum('sql-p15-num', '15');
  const title = pageTitle('sql-p15-title', '术语记忆翻牌：6 张卡复习聚合与分组');
  const lead = pageLead('sql-p15-lead', '点击卡片翻面查看术语解释；同一张卡再次点击可翻回正面。6 张卡片全部翻开，就能点亮通关横幅。');

  const flipSpecs = [
    {
      id: 'sql-p15-flip-1',
      name: '翻转卡 · COUNT(*)',
      x: 120,
      y: 258,
      front: { title: 'COUNT(*)', body: '这个聚合函数数的是什么？会把 NULL 行也算进去吗？', background: C.navy, color: C.onDark, accent: C.emerald },
      back: { title: '统计所有行', body: 'COUNT(*) 统计结果集的行数，包含值为 NULL 的行；COUNT(列) 才跳过 NULL。', background: C.emeraldSoft, color: C.ink, accent: C.emeraldDeep },
    },
    {
      id: 'sql-p15-flip-2',
      name: '翻转卡 · GROUP BY',
      x: 690,
      y: 258,
      front: { title: 'GROUP BY', body: '它把数据变成什么样？SELECT 里的非聚合列有什么要求？', background: '#1E3A5F', color: C.onDark, accent: C.amber },
      back: { title: '按列分组', body: '把取值相同的行归为一组；SELECT 中的非聚合列必须出现在 GROUP BY 里。', background: C.amberSoft, color: C.ink, accent: C.amberDeep },
    },
    {
      id: 'sql-p15-flip-3',
      name: '翻转卡 · HAVING',
      x: 1260,
      y: 258,
      front: { title: 'HAVING', body: '它和 WHERE 都是过滤，差别在哪一步？', background: '#14324A', color: C.onDark, accent: C.cyan },
      back: { title: '过滤分组', body: 'HAVING 在 GROUP BY 之后过滤分组，条件里可以用聚合函数，如 HAVING COUNT(*) >= 2。', background: C.cyanSoft, color: C.ink, accent: C.cyanDeep },
    },
    {
      id: 'sql-p15-flip-4',
      name: '翻转卡 · NULL',
      x: 120,
      y: 540,
      front: { title: 'NULL', body: '它表示什么？用 = 号能判断出来吗？', background: C.navy, color: C.onDark, accent: C.rose },
      back: { title: '空值 / 未知', body: 'NULL 表示缺失或未知；判断要用 IS NULL / IS NOT NULL，不能写 = NULL。', background: C.roseSoft, color: C.ink, accent: C.roseDeep },
    },
    {
      id: 'sql-p15-flip-5',
      name: '翻转卡 · ORDER BY DESC',
      x: 690,
      y: 540,
      front: { title: 'ORDER BY … DESC', body: '这个子句把结果怎样排列？默认是什么方向？', background: '#1E3A5F', color: C.onDark, accent: C.emerald },
      back: { title: '按列排序', body: 'DESC 表示降序（从大到小），默认是 ASC 升序；常与 LIMIT 搭配取 Top N。', background: C.emeraldSoft, color: C.ink, accent: C.emeraldDeep },
    },
    {
      id: 'sql-p15-flip-6',
      name: '翻转卡 · 索引 INDEX',
      x: 1260,
      y: 540,
      front: { title: '索引 INDEX', body: '它像书的什么？给查询带来什么好处？', background: '#14324A', color: C.onDark, accent: C.amber },
      back: { title: '加速查找', body: '索引像书的目录：让数据库快速定位满足条件的行，避免逐行扫描整张表。', background: C.violetSoft, color: C.ink, accent: C.violetDeep },
    },
  ];
  const flipNodes = flipSpecs.map((spec) =>
    flip({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 540,
      height: 262,
      radius: 22,
      titleSize: 26,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: spec.front,
      back: spec.back,
    }),
  );

  // 每张卡首次点击记一次数，6 张全部翻开即通关
  flipNodes.forEach((card, i) => {
    const flag = `sql_flip_${i + 1}`;
    interact(card, 'click', [
      act.audio('sql-audio-click', false),
      act.branch(
        when(flag, 'neq', '1'),
        [
          act.setVar(flag, '1'),
          act.addVar('sql_flipped', '1'),
          act.branch(
            when('sql_flipped', 'gte', '6'),
            [act.show('sql-p15-ok', 'pop'), act.show('sql-p15-sparkles', 'none'), act.audio('sql-audio-success', false)],
            [],
          ),
        ],
        [],
      ),
    ]);
  });

  const okBanner = bannerCard({
    id: 'sql-p15-ok',
    name: '记忆翻牌通关横幅',
    x: 560,
    y: 410,
    w: 800,
    h: 120,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '6 张查询术语卡翻完！',
    body: 'COUNT、GROUP BY、HAVING、NULL、ORDER BY、索引——这些词会在后面的 JOIN 与调优里反复出现。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const sparkles = celebration('sql-p15-sparkles', '记忆翻牌通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, C.violet, '#FFFFFF'], 44);

  const status = t({
    id: 'sql-p15-status',
    name: '翻牌进度',
    x: 120,
    y: 832,
    width: 540,
    height: 56,
    text: '已翻开 {{sql_flipped}} / 6 张 · 全部翻开即通关',
    background: { type: 'solid', color: C.emeraldSoft },
    radius: 14,
    padding: 6,
    style: { fontSize: 19, fontWeight: 700, color: C.emeraldInk, align: 'center', valign: 'middle' },
  });
  const resetBtn = chipBtn({ id: 'sql-p15-reset', name: '重新翻牌按钮', label: '重新翻牌', icon: 'refresh', iconPosition: 'left', x: 690, y: 836, width: 210, height: 50, tone: 'plain', fontSize: 18 });
  const hint = t({
    id: 'sql-p15-hint',
    name: '翻牌提示',
    x: 920,
    y: 830,
    width: 610,
    height: 62,
    text: '先自己回想答案，再翻面核对；不熟的卡片可以来回多翻两次，加深记忆。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const hs = hotspot({
    id: 'sql-p15-hs',
    name: '热点 · 记忆小技巧',
    x: 1744,
    y: 838,
    width: 48,
    height: 48,
    label: '记忆小技巧',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: '先看正面问题在心里作答，再翻面核对；错得多的卡片隔一会儿再翻一次，比一次死记更牢。',
  });

  const nav = navRow('sql-p15', 'sql-p14', 'sql-p16', { nextLabel: '下一站：HAVING 练习' });
  const footer = pageFooter('sql-p15-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 15 / 30 · 术语记忆翻牌');

  const resetFlags = (): Action[] => [
    act.setVar('sql_flip_1', ''),
    act.setVar('sql_flip_2', ''),
    act.setVar('sql_flip_3', ''),
    act.setVar('sql_flip_4', ''),
    act.setVar('sql_flip_5', ''),
    act.setVar('sql_flip_6', ''),
    act.setVar('sql_flipped', '0'),
  ];
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), ...resetFlags(), act.hide('sql-p15-ok', 'none'), act.hide('sql-p15-sparkles', 'none'), act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', [...resetFlags(), act.hide('sql-p15-ok', 'none'), act.hide('sql-p15-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [flipNodes[0], 'flipIn', 180],
    [flipNodes[1], 'flipIn', 230],
    [flipNodes[2], 'flipIn', 280],
    [flipNodes[3], 'flipIn', 330],
    [flipNodes[4], 'flipIn', 380],
    [flipNodes[5], 'flipIn', 430],
    [status, 'riseIn', 500],
    [resetBtn, 'riseIn', 540],
    [hs, 'zoomIn', 570],
    [hint, 'fadeIn', 580],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, ...flipNodes, okBanner, sparkles, status, resetBtn, hint, hs, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '学了聚合与分组，我们来玩记忆翻牌，把关键词固定下来。6 张卡片正面是术语或问题：COUNT(*)、GROUP BY、HAVING、NULL、ORDER BY … DESC、索引 INDEX。请一位同学选一张，先读正面问题并试着回答，再点击翻面核对。比如第一张：COUNT(*) 数的是什么？翻面看——统计所有行，包括 NULL 行；而 COUNT(列) 才跳过 NULL。第二张 GROUP BY 把取值相同的行归为一组，SELECT 里的非聚合列必须出现在 GROUP BY 中。第三张 HAVING 在分组之后过滤组，可以用聚合函数。全部 6 张翻开就通关，下方进度会实时显示已翻开张数。',
    goal: '通过翻牌复习第 03 章六个核心术语：COUNT(*)、GROUP BY、HAVING、NULL、ORDER BY … DESC 与索引。',
    points: [
      'COUNT(*) 包含 NULL 行，COUNT(列) 跳过 NULL。',
      'GROUP BY 按列分组，非聚合列必须出现在 GROUP BY 中。',
      'HAVING 过滤分组且可用聚合函数；判断 NULL 要用 IS NULL。',
      'ORDER BY … DESC 降序排序；索引像目录，能加速查找。',
    ],
    question: '为什么判断空值不能写 WHERE discount = NULL？',
    answer: 'NULL 表示未知，与任何值用 = 比较的结果都不是真；必须写 WHERE discount IS NULL 或 IS NOT NULL。',
    operation: '点击任意卡片翻面，再次点击翻回正面；每张卡首次点击计入进度，6 张全部翻开触发通关横幅与星光；点击「重新翻牌」清零重来。',
    board: '板书：COUNT(*)、GROUP BY、HAVING、IS NULL、DESC、INDEX',
    transition: '术语都熟了，我们来做一道综合练习：第 16 页先看执行顺序步骤条，再补全 WHERE 与 HAVING 的查询。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 HAVING 与执行顺序练习
function buildHavingPage(): Page {
  const p = page('sql-p16', 'HAVING 与执行顺序练习', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p16-kicker', '03 / 分组过滤 · HAVING & EXECUTION ORDER');
  const num = pageNum('sql-p16-num', '16');
  const title = pageTitle('sql-p16-title', 'HAVING 与执行顺序：先分组，再过滤组');
  const lead = pageLead('sql-p16-lead', 'WHERE 在分组前逐行过滤，HAVING 在分组后过滤组；顶部步骤条展示了 SQL 真正的执行顺序，点击任意步骤看看它在做什么。');

  const execStepper = stepper({
    id: 'sql-p16-stepper',
    name: 'SQL 执行顺序步骤条',
    x: 120,
    y: 244,
    width: 1680,
    height: 150,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'sql_exec_step',
    steps: [
      { id: 'sql-p16-step-1', title: 'FROM', desc: '确定数据来源表', icon: 'database' },
      { id: 'sql-p16-step-2', title: 'WHERE', desc: '逐行过滤，保留符合条件的行', icon: 'target' },
      { id: 'sql-p16-step-3', title: 'GROUP BY', desc: '按列分组，相同的值归一组', icon: 'grid' },
      { id: 'sql-p16-step-4', title: 'HAVING', desc: '过滤分组，保留满足条件的分组', icon: 'shield' },
      { id: 'sql-p16-step-5', title: 'SELECT', desc: '选出要显示的列与聚合结果', icon: 'list' },
      { id: 'sql-p16-step-6', title: 'ORDER BY', desc: '对结果排序', icon: 'alignBottom' },
      { id: 'sql-p16-step-7', title: 'LIMIT', desc: '截取前 N 行', icon: 'minus' },
    ],
    style: {
      accent: C.emeraldDeep,
      doneColor: C.emerald,
      lineColor: C.line,
      titleColor: C.navy,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.lineSoft,
      titleSize: 18,
      descSize: 13,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const blank = fillBlank({
    id: 'sql-p16-blank',
    name: 'GROUP BY 与 HAVING 填空练习',
    x: 120,
    y: 416,
    width: 960,
    height: 528,
    prefix: '分组过滤 · 填空',
    question: "统计各城市已支付订单数，只保留订单数 ≥ 2 的城市：\nSELECT city, COUNT(*) AS orders\nFROM orders\nWHERE status = '已支付'\n____ city\n____ COUNT(*) >= 2;",
    blanks: [
      { id: 'sql-p16-blank-1', label: '第 1 空 · 按城市分组的子句', placeholder: '如：GROUP BY', answers: ['GROUP BY', 'group by', 'Group By', 'group  by'], width: 220 },
      { id: 'sql-p16-blank-2', label: '第 2 空 · 过滤分组的关键词', placeholder: '如：HAVING', answers: ['HAVING', 'having', 'Having'], width: 220 },
    ],
    explanation: 'WHERE 在分组前过滤出已支付订单；GROUP BY city 按城市分组；HAVING COUNT(*) >= 2 再过滤掉订单数不足 2 的分组。',
    correctText: '两空全对！先 GROUP BY 分组，再用 HAVING 过滤组。',
    wrongText: '还有空不对：分组用 GROUP BY，过滤分组用 HAVING。',
    variableName: 'sql_blank_having',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      inputBg: '#F1F5F9',
      inputBorder: C.line,
      focusColor: C.emeraldDeep,
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 18,
      questionSize: 19,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const havingQuiz = quiz({
    id: 'sql-p16-quiz',
    name: 'GROUP BY 报错原因小测',
    x: 1100,
    y: 416,
    width: 700,
    height: 470,
    prefix: '随堂小测',
    question: '按 city 分组后，SELECT 里的 name 为什么不能直接写？',
    options: [
      { id: 'sql-p16-opt-a', text: 'name 既不是分组列，也不是聚合函数', correct: true },
      { id: 'sql-p16-opt-b', text: 'name 这一列不存在', correct: false },
      { id: 'sql-p16-opt-c', text: 'GROUP BY 后面只能写一个列', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p16',
    explanation: 'GROUP BY city 后每一组里有多行，name 可能各不相同，数据库不知道显示哪一个；要么把 name 放进 GROUP BY，要么用 MAX(name) 等聚合函数。',
    correctText: '答对了！非聚合列必须出现在 GROUP BY 中。',
    wrongText: '再想想：分组后每组有多行，非聚合列不知道该取哪一行的值。',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const tip = t({
    id: 'sql-p16-tip',
    name: '执行顺序说明',
    x: 1100,
    y: 894,
    width: 700,
    height: 48,
    text: '箭头顺序就是执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。',
    style: { fontSize: 16, fontWeight: 600, color: C.emeraldDeep, lineHeight: 1.45, wrap: true },
  });

  const hs = hotspot({
    id: 'sql-p16-hs',
    name: '热点 · WHERE 与 HAVING 的区别',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: 'WHERE 与 HAVING 的区别',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: 'WHERE 在 GROUP BY 之前执行，过滤的是行，条件里不能用聚合函数；HAVING 在 GROUP BY 之后执行，过滤的是分组，条件里可以用 COUNT、SUM 等聚合函数。',
  });

  const nav = navRow('sql-p16', 'sql-p15', 'sql-p17', { nextLabel: '下一章：多表连接' });
  const footer = pageFooter('sql-p16-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 16 / 30 · HAVING 与执行顺序练习');

  interact(p, 'pageEnter', [act.setVar('sql_blank_having', ''), act.setVar('sql_exec_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [execStepper, 'riseIn', 180],
    [hs, 'zoomIn', 260],
    [blank, 'riseIn', 280],
    [havingQuiz, 'riseIn', 340],
    [tip, 'fadeIn', 440],
    [nav[0], 'riseIn', 630],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, execStepper, hs, blank, havingQuiz, tip, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '先看顶部这条 7 步的步骤条：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。这就是数据库真正执行一条查询的顺序，请依次点击每一步，看看它做了什么。注意 SELECT 排在第 5 步——所以我们写下的第一行，并不是最先执行的。带着这个顺序看左边填空：统计每个城市已支付订单数、只保留订单数不少于 2 的城市。WHERE 先把已支付的订单过滤出来；接着要按城市分组，填 GROUP BY city；再过滤掉订单数不足 2 的分组，填 HAVING COUNT(*) >= 2。右边的小测问：按 city 分组后，为什么 SELECT 里的 name 不能直接写？因为一组里有多行，name 可能各不相同。',
    goal: '掌握 SQL 子句的执行顺序，能正确区分并运用 WHERE（过滤行）与 HAVING（过滤分组）。',
    points: [
      '执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。',
      'WHERE 在分组前逐行过滤，条件里不能用聚合函数。',
      'HAVING 在分组后过滤分组，条件里可以用 COUNT、SUM 等聚合函数。',
      'SELECT 中的非聚合列必须出现在 GROUP BY 里，否则会报错。',
    ],
    question: '为什么 WHERE 条件里写 COUNT(*) >= 2 会报错，而 HAVING 里却可以？',
    answer: 'WHERE 执行时还没有分组，COUNT(*) 无从算起；HAVING 在 GROUP BY 之后执行，此时每个分组已经形成，聚合结果可以参与过滤。',
    operation: '依次点击步骤条上的 7 个步骤查看每一步的职责；完成左侧填空并点击「提交检查」；点击右上角热点对比 WHERE 与 HAVING；完成右侧小测。',
    board: '板书：WHERE 滤行（分组前）；GROUP BY 分组；HAVING 滤组（分组后，可用聚合函数）',
    transition: '到这儿，单表的查询你已经能熟练掌控。下一章我们进入多表连接：当数据分散在两张表里，怎么把它们连起来？',
  });
  return p;
}

// ---------------------------------------------------------------- 17 第 04 章 · 多表连接
function buildChapter4Page(): Page {
  return buildChapterPage({
    id: 'sql-p17',
    pageName: '第 04 章 · 多表连接',
    no: '17',
    index: '04',
    kicker: 'CHAPTER 04 / 06 · 多表连接',
    title: '多表连接',
    subtitle: 'JOIN、ON 与主外键的牵手',
    bigCap: 'C H A P T E R  0 4',
    keywords: ['INNER JOIN', 'LEFT JOIN', 'ON 条件'],
    missionsTitle: '本章 4 站 · 把两张表拼起来',
    missions: [
      { icon: 'link', title: 'JOIN 原理', desc: '看懂主键与外键如何在 ON 条件下把两表连成一张。' },
      { icon: 'copy', title: 'JOIN 连线配对', desc: '把 JOIN 关键词与含义连起来，6 组全对才算过。' },
      { icon: 'cursor', title: '执行顺序连点', desc: '按真正的执行顺序依次点击 7 个子句，点错会提示。' },
      { icon: 'edit', title: 'JOIN 实战练习', desc: '补全 LEFT JOIN 写法，判断连接后的结果行数。' },
    ],
    tipBody: '记住：ON 后面写两表的连接条件，如 ON c.id = o.customer_id；LEFT JOIN 保留左表全部行。',
    ctaLabel: '进入第 18 页：JOIN 入门',
    ctaTarget: 'sql-p18',
    note: '第 18–21 页约 8 分钟：认识 JOIN → 连线配对 → 执行顺序连点 → 实战练习。',
    footer: 'SQL 查询入门：从 SELECT 到 JOIN · 17 / 30 · 第 04 章 多表连接',
    hsTip: '本章学习路径：第 18 页看 JOIN 示意图与 ON 条件；第 19 页把 6 组 JOIN 关键词与含义连线配对；第 20 页按执行顺序依次点击 7 个 SQL 子句；第 21 页补全 LEFT JOIN 并判断连接后的结果行数。',
    script:
      '下面进入第 04 章「多表连接」。前面所有查询都在一张表里完成，但真实数据常常分散在多张表：客户表存姓名与城市，订单表只存 customer_id。想回答「每个客户买了多少钱」，就得把两张表连起来——这就是 JOIN。第 18 页用示意图和代码讲清 ON 条件以及 INNER / LEFT JOIN 的区别；第 19 页做 6 组 JOIN 连线配对；第 20 页用连点游戏记住 SQL 真正的执行顺序；第 21 页动手补全 LEFT JOIN 并判断结果行数。记住一句话：JOIN 的关键是找到两张表之间的主键与外键。',
    goal: '明确第 04 章的学习主线：用 ON 条件把两张表按主键 = 外键连接起来，并区分 INNER JOIN 与 LEFT JOIN。',
    points: [
      'JOIN 把两张表按 ON 条件拼成一张结果表。',
      'INNER JOIN 只保留两表都匹配得上的行；LEFT JOIN 保留左表全部行，右表无匹配补 NULL。',
      'ON 条件通常是「主键 = 外键」，如 ON c.id = o.customer_id。',
      '表别名（orders o、customers c）能简化语句，也避免同名列歧义。',
    ],
    question: '订单表里只有 customer_id，没有客户姓名——想按客户姓名看订单，应该怎么做？',
    answer: '把 customers 与 orders 用 JOIN 连起来，连接条件 ON c.id = o.customer_id；结果里就能同时取到 c.name 与 o.amount。',
    transition: '先不急着写代码，我们去第 18 页看图：ON 就是两张表的接头。',
    board: '板书：FROM A JOIN B ON A.主键 = B.外键',
    mirror: true,
  });
}

// ---------------------------------------------------------------- 18 JOIN 入门：把两张表拼起来
function buildJoinIntroPage(): Page {
  const p = page('sql-p18', 'JOIN 入门：把两张表拼起来', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p18-kicker', '04 / 多表连接 · JOIN 入门');
  const num = pageNum('sql-p18-num', '18');
  const title = pageTitle('sql-p18-title', 'JOIN 入门：在 ON 条件处把两张表拼起来');
  const lead = pageLead('sql-p18-lead', '订单表只有 customer_id，客户姓名在另一张表；用 JOIN 按「主键 = 外键」把两表连起来，就能同时看到客户与订单。');

  const joinImg = img({
    id: 'sql-p18-img',
    name: 'JOIN 连接示意图',
    x: 120,
    y: 244,
    width: 760,
    height: 420,
    assetId: 'sql-asset-join',
    fit: 'contain',
    radius: 22,
    alt: 'JOIN 连接示意图：customers 表的主键 id 与 orders 表的外键 customer_id 在 ON 条件下连接，下方是 INNER JOIN 连接后的结果表',
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });

  const hsPk = hotspot({
    id: 'sql-p18-hs-pk',
    name: '热点 · customers 主键',
    x: 142,
    y: 446,
    width: 44,
    height: 44,
    label: '主键 id',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.emeraldDeep,
    pulse: true,
    tipWidth: 320,
    tip: 'customers.id 是客户表的主键：唯一标识一位客户，不能重复也不能为空；订单表的 customer_id 引用它。',
  });
  const hsFk = hotspot({
    id: 'sql-p18-hs-fk',
    name: '热点 · orders 外键',
    x: 632,
    y: 430,
    width: 44,
    height: 44,
    label: '外键 customer_id',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 320,
    tip: 'orders.customer_id 是外键：它引用 customers.id，表示这笔订单属于哪位客户，是两张表能够连接的桥梁。',
  });
  const hsOn = hotspot({
    id: 'sql-p18-hs-on',
    name: '热点 · ON 连接条件',
    x: 462,
    y: 348,
    width: 44,
    height: 44,
    label: 'ON 连接条件',
    labelColor: C.navy,
    labelPosition: 'bottom',
    color: C.emeraldDeep,
    pulse: true,
    tipWidth: 330,
    tip: 'ON 指定两表的连接条件：c.id = o.customer_id，即客户表主键 = 订单表外键。若不写 ON 条件，数据库会把两表两两组合，变成笛卡尔积。',
  });
  const hsResult = hotspot({
    id: 'sql-p18-hs-result',
    name: '热点 · 连接结果怎么读',
    x: 804,
    y: 586,
    width: 44,
    height: 44,
    label: '连接结果',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.cyanDeep,
    pulse: true,
    tipWidth: 330,
    tip: 'INNER JOIN 只保留两表都能匹配上的行：订单 1001、1002 属于客户 1 林晓，1003 属于客户 2 陈默；没有订单的客户不会出现在结果里。',
  });

  const code = codeBlock({
    id: 'sql-p18-code',
    name: 'INNER JOIN 查询示例',
    x: 940,
    y: 244,
    width: 860,
    height: 236,
    language: 'sql',
    filename: 'orders_with_customer.sql',
    code: "SELECT o.order_id, c.name, o.amount\nFROM orders o\nINNER JOIN customers c\n  ON c.id = o.customer_id\nWHERE o.status = '已支付';",
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 18,
      lineHeight: 1.65,
      radius: 18,
      padding: 18,
    },
    shadow: darkShadow,
  });

  const resultTable = table({
    id: 'sql-p18-result',
    name: 'JOIN 连接结果表',
    x: 940,
    y: 496,
    width: 860,
    height: 216,
    columns: ['order_id', 'name', 'amount'],
    rows: [
      ['1001', '林晓', '520'],
      ['1002', '林晓', '360'],
      ['1003', '陈默', '680'],
      ['1004', '周舟', '299'],
    ],
    columnWeights: [1.1, 1, 1],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 20,
      rowHeight: 38,
      headerHeight: 46,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const caption = t({
    id: 'sql-p18-caption',
    name: '连接结果说明',
    x: 940,
    y: 716,
    width: 860,
    height: 34,
    text: '连接结果：订单号 + 客户姓名 + 金额，姓名来自另一张 customers 表。',
    style: { fontSize: 16, fontWeight: 500, color: C.slateSoft, valign: 'middle' },
  });

  const tipIcon = icon({ id: 'sql-p18-tip-icon', name: 'JOIN 要点图标', x: 22, y: 14, width: 38, height: 38, icon: 'link', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 11 });
  const tipCard = group(
    [
      lightCard('sql-p18-tip-bg', 0, 0, 860, 142, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p18-tip-title', name: 'JOIN 要点标题', x: 72, y: 12, width: 500, height: 38, text: '三条要点', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p18-tip-l1', name: '要点一', x: 24, y: 54, width: 812, height: 26, text: '① JOIN 后紧跟 ON 条件：ON c.id = o.customer_id。', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p18-tip-l2', name: '要点二', x: 24, y: 83, width: 812, height: 26, text: '② INNER JOIN 只留匹配行；LEFT JOIN 保留左表全部行（无匹配补 NULL）。', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p18-tip-l3', name: '要点三', x: 24, y: 112, width: 812, height: 26, text: '③ 表别名让语句更短更清楚：orders o、customers c。', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p18-tip', name: 'JOIN 三条要点卡', x: 940, y: 758, width: 860, height: 142 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const nav = navRow('sql-p18', 'sql-p17', 'sql-p19', { nextLabel: '下一站：JOIN 连线配对' });
  const footer = pageFooter('sql-p18-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 18 / 30 · JOIN 入门：把两张表拼起来');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [joinImg, 'riseIn', 180],
    [hsPk, 'zoomIn', 240],
    [hsFk, 'zoomIn', 270],
    [hsOn, 'zoomIn', 300],
    [hsResult, 'zoomIn', 330],
    [code, 'riseIn', 300],
    [resultTable, 'riseIn', 360],
    [caption, 'fadeIn', 420],
    [tipCard, 'riseIn', 460],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, joinImg, hsPk, hsFk, hsOn, hsResult, code, resultTable, caption, tipCard, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '请看左边这张示意图：左上是 customers 客户表，主键是 id；右边是 orders 订单表，外键是 customer_id，它引用 customers.id。中间这条绿色的线就是 JOIN 的接头——ON c.id = o.customer_id。右上是一段 INNER JOIN 查询：FROM orders o 后面接 INNER JOIN customers c，再用 ON 写出连接条件，最后用 WHERE 过滤已支付订单。连接后的结果在下面：订单号、客户姓名、金额。请注意：INNER JOIN 只保留两表都能匹配上的行；如果有客户还没下过订单，他在这张结果里是看不到的。要保留全部客户，就要用下一页会练到的 LEFT JOIN。',
    goal: '理解 JOIN 的作用与 ON 连接条件，能读懂一条简单的 INNER JOIN 查询并说出结果中每一列的来源。',
    points: [
      'ON 后面写连接条件：c.id = o.customer_id（主键 = 外键）。',
      '连接结果可以同时取两张表的列：o.order_id、c.name、o.amount。',
      'INNER JOIN 只保留能匹配上的行；LEFT JOIN 保留左表全部行。',
      '表别名 o、c 既简化语句，也避免同名列歧义。',
    ],
    question: '如果不写 ON c.id = o.customer_id，这条 JOIN 会返回什么？',
    answer: '会把 orders 的每一行与 customers 的每一行两两组合（笛卡尔积），结果行数 = 订单数 × 客户数，其中绝大部分组合都是没有业务意义的。',
    operation: '依次点击左侧示意图上的 4 个热点（主键 id、外键 customer_id、ON 连接条件、连接结果）；点击右侧代码块可查看语法高亮；悬停翻转查看要点卡。',
    board: '板书：FROM orders o INNER JOIN customers c ON c.id = o.customer_id',
    transition: '看懂了 JOIN，我们来玩连线配对：第 19 页把 6 个关键词和它们的含义连起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 JOIN 连线配对
function buildJoinMatchPage(): Page {
  const p = page('sql-p19', 'JOIN 连线配对', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p19-kicker', '04 / 连线配对 · JOIN MATCHING');
  const num = pageNum('sql-p19-num', '19');
  const title = pageTitle('sql-p19-title', 'JOIN 连线配对：关键词与含义一一对应');
  const lead = pageLead('sql-p19-lead', '点击左侧关键词，再点击右侧对应的含义，配对成功会出现绿色连线；6 组全部配对正确即通关。');

  const match = matching({
    id: 'sql-p19-match',
    name: 'JOIN 关键词连线配对',
    x: 120,
    y: 244,
    width: 1140,
    height: 620,
    prompt: '连线：把 JOIN 关键词与它的含义连起来',
    leftTitle: '',
    rightTitle: '',
    pairs: [
      { id: 'sql-p19-pair-1', left: 'INNER JOIN', right: '只保留两表能匹配上的行' },
      { id: 'sql-p19-pair-2', left: 'LEFT JOIN', right: '保留左表全部行，无匹配补 NULL' },
      { id: 'sql-p19-pair-3', left: 'RIGHT JOIN', right: '保留右表全部行，无匹配补 NULL' },
      { id: 'sql-p19-pair-4', left: 'ON 子句', right: '指定连接条件，如 c.id = o.customer_id' },
      { id: 'sql-p19-pair-5', left: '主键 PRIMARY KEY', right: '唯一标识表中一行的列' },
      { id: 'sql-p19-pair-6', left: '外键 FOREIGN KEY', right: '引用另一张表主键、建立关系的列' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'sql_match_join',
    explanation: 'INNER JOIN 只留匹配行；LEFT JOIN 保留左表全部行；RIGHT JOIN 保留右表全部行；ON 写连接条件；主键唯一标识一行，外键引用另一张表的主键。',
    correctText: '6 组全部配对正确！JOIN 关键词与主键、外键都理清了。',
    wrongText: '还有没配对正确的，再想想每个 JOIN 保留的是哪张表的行，ON 后面写什么。',
    style: {
      promptColor: C.navy,
      textColor: C.body,
      cardBg: '#F8FAFC',
      cardBorder: C.line,
      activeColor: C.emeraldSoft,
      correctColor: C.emeraldDeep,
      wrongColor: '#E11D48',
      accent: C.emeraldDeep,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const timerNode = timer({
    id: 'sql-p19-timer',
    name: '连线配对 120 秒倒计时',
    x: 1300,
    y: 244,
    width: 500,
    height: 144,
    mode: 'countdown',
    duration: 120,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！再理一遍每组 JOIN 的差别',
    style: { color: C.navy, bg: C.card, borderColor: C.lineSoft, accent: C.emeraldDeep, fontSize: 42, radius: 22 },
    shadow: cardShadow,
  });

  const status = t({
    id: 'sql-p19-status',
    name: '配对状态',
    x: 1300,
    y: 400,
    width: 500,
    height: 44,
    text: "配对状态：{{sql_match_join == '1' ? '✓ 六组全对，配对通关' : (sql_match_join == '0' ? '✗ 还有配对不对，再试试' : '待配对')}}",
    style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle' },
  });
  const resetBtn = chipBtn({ id: 'sql-p19-reset', name: '重新配对按钮', label: '重新配对', icon: 'refresh', iconPosition: 'left', x: 1300, y: 456, width: 220, height: 50, tone: 'plain', fontSize: 18 });
  const hs = hotspot({
    id: 'sql-p19-hs',
    name: '热点 · LEFT JOIN 口诀',
    x: 1752,
    y: 458,
    width: 48,
    height: 48,
    label: 'LEFT JOIN 口诀',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: 'INNER JOIN 取两表交集；LEFT JOIN 以左表为准，右表匹配不到就补 NULL；RIGHT JOIN 反过来。画两个圈：左圆是左表、右圆是右表，LEFT JOIN 就是保留整个左圆。',
  });

  const tipIcon = icon({ id: 'sql-p19-tip-icon', name: '配对小抄图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p19-tip-bg', 0, 0, 500, 230, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p19-tip-title', name: '配对小抄标题', x: 78, y: 18, width: 360, height: 44, text: '配对小抄', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p19-tip-l1', name: '小抄一', x: 22, y: 72, width: 456, height: 28, text: '① INNER JOIN：两表都匹配得上才保留；', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p19-tip-l2', name: '小抄二', x: 22, y: 106, width: 456, height: 28, text: '② LEFT JOIN：左表整行都在，右表缺的补 NULL；', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p19-tip-l3', name: '小抄三', x: 22, y: 140, width: 456, height: 28, text: '③ RIGHT JOIN：右表整行都在，左表缺的补 NULL；', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p19-tip-l4', name: '小抄四', x: 22, y: 174, width: 456, height: 28, text: '④ ON：写连接条件，主键 = 外键。', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p19-tip', name: '配对小抄卡', x: 1300, y: 524, width: 500, height: 230 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const hint = t({
    id: 'sql-p19-hint',
    name: '连线操作提示',
    x: 1300,
    y: 768,
    width: 500,
    height: 104,
    text: '先点左列关键词，再点右列对应含义即可配对；配对正确会变绿并连线，错误会抖动提示。双击计时器可触发通关星光。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const sparkles = celebration('sql-p19-sparkles', '连线配对通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 44);
  const nav = navRow('sql-p19', 'sql-p18', 'sql-p20', { nextLabel: '下一站：执行顺序连点' });
  const footer = pageFooter('sql-p19-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 19 / 30 · JOIN 连线配对');

  interact(match, 'doubleClick', [act.show('sql-p19-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(timerNode, 'doubleClick', [act.show('sql-p19-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), act.setVar('sql_match_join', ''), act.resetPage()]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [act.setVar('sql_match_join', ''), act.hide('sql-p19-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [match, 'riseIn', 180],
    [timerNode, 'riseIn', 260],
    [status, 'fadeIn', 380],
    [resetBtn, 'riseIn', 430],
    [hs, 'zoomIn', 460],
    [tipCard, 'riseIn', 520],
    [hint, 'fadeIn', 620],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 660],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, kickerN, num, title, lead, match, timerNode, status, resetBtn, hs, tipCard, hint, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 19 页做 JOIN 连线配对。左边 6 个关键词：INNER JOIN、LEFT JOIN、RIGHT JOIN、ON 子句、主键 PRIMARY KEY、外键 FOREIGN KEY；右边是打乱顺序的含义。请同学上来，先点左边一个关键词，再点右边对应的含义，配对成功会变绿并连线。我们逐个看：INNER JOIN 只保留两表能匹配上的行；LEFT JOIN 保留左表全部行，右表匹配不到就补 NULL；RIGHT JOIN 反过来保留右表全部行；ON 后面写连接条件；主键唯一标识表中一行，外键引用另一张表的主键。右边还有 120 秒倒计时和「配对小抄」，卡住时可以点开看看。',
    goal: '准确区分 INNER JOIN、LEFT JOIN、RIGHT JOIN 的差异，理解 ON 条件与主键、外键的作用。',
    points: [
      'INNER JOIN：两表都匹配得上的行才保留（取交集）。',
      'LEFT JOIN：保留左表全部行，右表无匹配补 NULL；RIGHT JOIN 反过来。',
      'ON 后面写连接条件，通常是主键 = 外键。',
      '主键唯一标识一行；外键引用另一张表的主键、建立表间关系。',
    ],
    question: '如果要保留 customers 表中所有客户，即使他没有订单也要显示，应该用哪种 JOIN？',
    answer: 'LEFT JOIN：customers 作为左表，保留左表全部行；没有订单的客户，订单相关列显示 NULL。',
    operation: '先点左列关键词再点右列含义进行配对；答错可点「重新配对」；启动倒计时限时 120 秒；双击配对面板或计时器触发通关星光。',
    board: '板书：INNER = 交集；LEFT = 保左表；RIGHT = 保右表；ON = 连接条件',
    transition: 'JOIN 的关系理清了，下一站换个角度：第 20 页用连点游戏记住 SQL 的执行顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 连点挑战：SQL 执行顺序
function buildExecOrderPage(): Page {
  const p = page('sql-p20', '连点挑战：SQL 执行顺序', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p20-kicker', '04 / 执行顺序 · CLICK IN ORDER');
  const num = pageNum('sql-p20-num', '20');
  const title = pageTitle('sql-p20-title', '连点挑战：按 SQL 执行顺序依次点击');
  const lead = pageLead('sql-p20-lead', 'SQL 的书写顺序不等于执行顺序！请按数据库真正执行的先后，依次点击 7 个子句卡片；点对变绿亮起，点错会提示。');

  const clauseSpecs = [
    { key: 'select', label: 'SELECT', step: 5, x: 160, y: 290, w: 300, icon: 'list' },
    { key: 'from', label: 'FROM', step: 1, x: 620, y: 290, w: 300, icon: 'database' },
    { key: 'order', label: 'ORDER BY', step: 6, x: 1080, y: 290, w: 320, icon: 'alignBottom' },
    { key: 'limit', label: 'LIMIT', step: 7, x: 1470, y: 290, w: 300, icon: 'minus' },
    { key: 'where', label: 'WHERE', step: 2, x: 300, y: 470, w: 300, icon: 'target' },
    { key: 'group', label: 'GROUP BY', step: 3, x: 760, y: 470, w: 320, icon: 'grid' },
    { key: 'having', label: 'HAVING', step: 4, x: 1230, y: 470, w: 300, icon: 'shield' },
  ];
  const stepMessage: Record<number, string> = {
    1: '第 1 步 FROM：先确定数据来源表',
    2: '第 2 步 WHERE：逐行过滤符合条件的行',
    3: '第 3 步 GROUP BY：按列分组',
    4: '第 4 步 HAVING：过滤分组',
    5: '第 5 步 SELECT：选出要显示的列与聚合结果',
    6: '第 6 步 ORDER BY：对结果排序',
    7: '第 7 步 LIMIT：截取前 N 行，全部完成！',
  };

  const clauseBtns: ButtonNode[] = clauseSpecs.map((spec) => {
    const b = btn({
      id: `sql-p20-btn-${spec.key}`,
      name: `子句按钮 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: spec.w,
      height: 110,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: C.card,
        hoverBackground: '#EAF3FF',
        textColor: C.navy,
        fontSize: 27,
        fontWeight: 800,
        radius: 20,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 22,
      },
    });
    interact(b, 'click', [
      act.audio('sql-audio-click', false),
      act.branch(
        when('sql_order_step', 'eq', String(spec.step - 1)),
        [
          act.hide(b.id, 'pop'),
          act.addVar('sql_order_step', '1'),
          act.show(`sql-p20-dot-${spec.step}`, 'pop'),
          act.setVar('sql_order_msg', stepMessage[spec.step]),
          act.branch(
            when('sql_order_step', 'gte', '7'),
            [act.show('sql-p20-ok', 'pop'), act.show('sql-p20-sparkles', 'none'), act.audio('sql-audio-success', false)],
            [],
          ),
        ],
        [act.setVar('sql_order_msg', `顺序不对：${spec.label} 是第 ${spec.step} 步执行的，先找当前该执行的那一步。`), act.audio('sql-audio-alert', false)],
      ),
    ]);
    clickPop(b);
    return b;
  });

  // 进度卡（左下）：标题 + 动态提示 + 7 个亮灯圆点（圆点单独作为顶层节点，便于 show 动作定位）
  const statusIcon = icon({ id: 'sql-p20-status-icon', name: '连点进度图标', x: 22, y: 18, width: 44, height: 44, icon: 'target', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const statusCard = group(
    [
      lightCard('sql-p20-status-bg', 0, 0, 700, 170, { radius: 22 }),
      statusIcon,
      t({ id: 'sql-p20-status-title', name: '连点进度标题', x: 78, y: 18, width: 300, height: 42, text: '连点进度', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p20-status-count', name: '已点对数量', x: 420, y: 18, width: 256, height: 42, text: '已点对 {{sql_order_step}} / 7', style: { fontSize: 19, fontWeight: 700, color: C.emeraldDeep, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: 'sql-p20-status-msg', name: '连点提示语', x: 78, y: 62, width: 600, height: 34, text: '{{sql_order_msg}}', style: { fontSize: 18, fontWeight: 600, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p20-status-dotcap', name: '亮灯说明', x: 480, y: 112, width: 200, height: 30, text: '点对亮一格', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'sql-p20-status', name: '连点进度卡', x: 120, y: 640, width: 700, height: 170 },
  );
  loop(statusIcon, 'breathe', 1000, 3000);

  const dots = Array.from({ length: 7 }, (_, i) =>
    t({
      id: `sql-p20-dot-${i + 1}`,
      name: `已点对第 ${i + 1} 步圆点`,
      x: 144 + i * 64,
      y: 748,
      width: 44,
      height: 44,
      text: `${i + 1}`,
      visible: false,
      background: { type: 'solid', color: C.emeraldDeep },
      radius: 22,
      padding: 0,
      style: { fontSize: 18, fontWeight: 700, color: '#FFFFFF', align: 'center', valign: 'middle' },
    }),
  );

  const resetBtn = chipBtn({ id: 'sql-p20-reset', name: '重新挑战按钮', label: '重新挑战', icon: 'refresh', iconPosition: 'left', x: 860, y: 646, width: 220, height: 52, tone: 'plain', fontSize: 18 });
  const hs = hotspot({
    id: 'sql-p20-hs',
    name: '热点 · 执行顺序口诀',
    x: 860,
    y: 726,
    width: 48,
    height: 48,
    label: '执行顺序口诀',
    labelColor: C.navy,
    labelPosition: 'right',
    color: C.amber,
    pulse: true,
    tipWidth: 330,
    tip: '执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。口诀：先取表、再滤行、后分组、过滤组、选出列、排好序、取前几行。',
  });

  const tipIcon = icon({ id: 'sql-p20-tip-icon', name: '先想再点图标', x: 22, y: 16, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p20-tip-bg', 0, 0, 660, 170, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p20-tip-title', name: '先想再点标题', x: 74, y: 14, width: 500, height: 40, text: '先想清楚再点', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p20-tip-l1', name: '顺序一', x: 24, y: 56, width: 612, height: 48, text: '执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT；', style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
      t({ id: 'sql-p20-tip-l2', name: '顺序二', x: 24, y: 106, width: 612, height: 32, text: '口诀：先取表、再滤行、后分组、过滤组、选出列、排好序、取前几行。', style: { fontSize: 16, fontWeight: 500, color: C.emeraldDeep, valign: 'middle' } }),
    ],
    { id: 'sql-p20-tip', name: '执行顺序提示卡', x: 1140, y: 640, width: 660, height: 170 },
  );

  const okBanner = bannerCard({
    id: 'sql-p20-ok',
    name: '连点挑战通关横幅',
    x: 560,
    y: 372,
    w: 800,
    h: 120,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '7 步全部点对！执行顺序已刻在脑子里',
    body: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT —— 会点顺序只是开始，更要理解每一步在做什么。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const sparkles = celebration('sql-p20-sparkles', '执行顺序通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 44);

  const nav = navRow('sql-p20', 'sql-p19', 'sql-p21', { nextLabel: '下一站：JOIN 实战' });
  const footer = pageFooter('sql-p20-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 20 / 30 · 连点挑战：SQL 执行顺序');

  const initMsg = '请先想一想：第一步执行的是谁？';
  interact(resetBtn, 'click', [
    act.audio('sql-audio-click', false),
    act.stopAudio(),
    act.setVar('sql_order_step', '0'),
    act.setVar('sql_order_msg', initMsg),
    act.hide('sql-p20-ok', 'none'),
    act.hide('sql-p20-sparkles', 'none'),
    ...dots.map((d) => act.hide(d.id, 'none')),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [
    act.setVar('sql_order_step', '0'),
    act.setVar('sql_order_msg', initMsg),
    act.hide('sql-p20-ok', 'none'),
    act.hide('sql-p20-sparkles', 'none'),
    ...dots.map((d) => act.hide(d.id, 'none')),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  const enterRows: EnterRow[] = [
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    ...clauseBtns.map((b, i) => [b, 'riseIn', 180 + i * 35] as EnterRow),
    [statusCard, 'riseIn', 450],
    [resetBtn, 'riseIn', 500],
    [hs, 'zoomIn', 530],
    [tipCard, 'riseIn', 560],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ];
  enter(enterRows);

  add(p, kickerN, num, title, lead, ...clauseBtns, statusCard, ...dots, resetBtn, hs, tipCard, okBanner, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 20 页是连点挑战：按 SQL 真正的执行顺序依次点击 7 个子句卡片。请一位同学先不要看提示，凭记忆点第一张。注意：虽然 SELECT 写在最前面，但数据库最先执行的是 FROM——先确定数据来源表；接着 WHERE 逐行过滤；然后 GROUP BY 分组；HAVING 过滤分组；此时才 SELECT 选出要显示的列；再 ORDER BY 排序；最后 LIMIT 截取行数。点对了，左下角会亮起一个绿色圆点，并告诉你这一步在做什么；点错了会有提示音和文字提醒。全部 7 步点对，会弹出通关横幅。如果卡住了，可以点开右侧的「执行顺序口诀」热点。',
    goal: '熟练记住 SQL 的 7 步执行顺序，纠正「SELECT 最先执行」的常见误解。',
    points: [
      '执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。',
      'SELECT 虽然写在第一行，但要到第 5 步才执行。',
      'WHERE 过滤行、HAVING 过滤组；ORDER BY 与 LIMIT 永远在最后两步。',
      '口诀：先取表、再滤行、后分组、过滤组、选出列、排好序、取前几行。',
    ],
    question: '为什么 WHERE 里不能使用 SELECT 中定义的列别名？',
    answer: '因为 WHERE 在第 2 步执行，而 SELECT 到第 5 步才计算别名，WHERE 执行时别名还不存在；ORDER BY 在 SELECT 之后执行，所以可以用别名。',
    operation: '按执行顺序依次点击 7 个子句卡片，点对卡片消失、进度圆点亮起；点错会有提示音与文字；点击「重新挑战」清零；点击右侧热点查看执行顺序口诀。',
    board: '板书：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT',
    transition: '顺序记住了，下一站把所学合起来用：第 21 页补全 LEFT JOIN 并判断结果行数。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 JOIN 实战练习
function buildJoinPracticePage(): Page {
  const p = page('sql-p21', 'JOIN 实战练习', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p21-kicker', '04 / JOIN 实战 · 动手练习');
  const num = pageNum('sql-p21-num', '21');
  const title = pageTitle('sql-p21-title', 'JOIN 实战：补全 LEFT JOIN 并判断结果');
  const lead = pageLead('sql-p21-lead', 'LEFT JOIN 会保留左表全部行：补全查询里的两个空，再判断连接后的结果一共有几行。');

  const blank = fillBlank({
    id: 'sql-p21-blank',
    name: 'LEFT JOIN 填空练习',
    x: 120,
    y: 246,
    width: 980,
    height: 500,
    prefix: 'JOIN 实战 · 补全查询',
    question: "查询每位客户及其订单金额，没有订单的客户也要保留：\nSELECT c.name, o.amount\nFROM customers c\n____ JOIN orders o\n  ____ c.id = o.customer_id;",
    blanks: [
      { id: 'sql-p21-blank-1', label: '第 1 空 · 保留左表全部客户的连接方式', placeholder: '如：LEFT', answers: ['LEFT', 'LEFT JOIN', 'left', '左连接', 'LEFT OUTER JOIN'], width: 200 },
      { id: 'sql-p21-blank-2', label: '第 2 空 · 两表的连接条件（等号两边）', placeholder: '如：c.id = o.customer_id', answers: ['c.id = o.customer_id', 'c.id=o.customer_id', 'c.id = o.customer_id;', 'ON c.id = o.customer_id'], width: 330 },
    ],
    explanation: 'LEFT JOIN 保留左表 customers 的全部行；ON c.id = o.customer_id 指定连接条件，没有订单的客户其订单列显示 NULL。',
    correctText: '两空全对！LEFT JOIN + ON 条件就是左表全部保留。',
    wrongText: '还有空不对：保留左表全部行用 LEFT JOIN，连接条件写 c.id = o.customer_id。',
    variableName: 'sql_blank_join',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      inputBg: '#F1F5F9',
      inputBorder: C.line,
      focusColor: C.emeraldDeep,
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 18,
      questionSize: 20,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const caption = t({
    id: 'sql-p21-caption',
    name: 'LEFT JOIN 结果说明',
    x: 120,
    y: 748,
    width: 980,
    height: 30,
    text: 'LEFT JOIN 结果（示意）：苏然没有订单，amount 显示 NULL',
    style: { fontSize: 15, fontWeight: 600, color: C.emeraldDeep, valign: 'middle' },
  });
  const joinResultTable = table({
    id: 'sql-p21-table',
    name: 'LEFT JOIN 结果表',
    x: 120,
    y: 782,
    width: 980,
    height: 162,
    columns: ['name', 'amount'],
    rows: [
      ['林晓', '520'],
      ['林晓', '360'],
      ['陈默', '680'],
      ['周舟', '299'],
      ['苏然', 'NULL'],
    ],
    columnWeights: [1.2, 1],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 20,
      rowHeight: 24,
      headerHeight: 40,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const joinQuiz = quiz({
    id: 'sql-p21-quiz',
    name: 'LEFT JOIN 行数判断小测',
    x: 1140,
    y: 246,
    width: 660,
    height: 480,
    prefix: '',
    question: '5 位客户、4 笔订单且各属不同客户：LEFT JOIN 后结果有几行？',
    options: [
      { id: 'sql-p21-opt-a', text: '5 行（没有订单的苏然也会保留，订单列补 NULL）', correct: true },
      { id: 'sql-p21-opt-b', text: '4 行（只保留有订单的客户）', correct: false },
      { id: 'sql-p21-opt-c', text: '9 行（5 位客户与 4 笔订单两两组合）', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p21',
    explanation: 'LEFT JOIN 保留左表 customers 全部 5 行；苏然没有订单，结果中她的 amount 为 NULL；所以结果行数 = 左表行数 5。（若某客户有多笔订单，该客户会占多行。）',
    correctText: '答对了！LEFT JOIN 保留左表全部行。',
    wrongText: '再想想：LEFT JOIN 以左表为准，左表 5 行都会保留。',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const status = t({
    id: 'sql-p21-status',
    name: '练习完成状态',
    x: 1140,
    y: 742,
    width: 660,
    height: 44,
    text: "本页进度：填空 {{sql_blank_join == '1' ? '✓ 已答对' : (sql_blank_join == '0' ? '✗ 再试一次' : '待作答')}} ｜ 小测 {{sql_q_p21 == 'correct' ? '✓ 已答对' : (sql_q_p21 == 'wrong' ? '✗ 再试一次' : '待作答')}}",
    style: { fontSize: 18, fontWeight: 700, color: C.navy, valign: 'middle' },
  });

  const tipIcon = icon({ id: 'sql-p21-tip-icon', name: 'LEFT JOIN 提示图标', x: 22, y: 16, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p21-tip-bg', 0, 0, 660, 144, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p21-tip-title', name: 'LEFT JOIN 提示标题', x: 74, y: 14, width: 500, height: 38, text: 'LEFT JOIN 为什么保留 5 行', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p21-tip-body', name: 'LEFT JOIN 提示正文', x: 24, y: 58, width: 612, height: 78, text: '左表 5 位客户全部保留；苏然没有订单，金额列补 NULL；若一位客户有 2 笔订单，她会占 2 行——结果行数看的是连接后匹配到的组合数。', style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'sql-p21-tip', name: 'LEFT JOIN 提示卡', x: 1140, y: 796, width: 660, height: 144 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const hs = hotspot({
    id: 'sql-p21-hs',
    name: '热点 · LEFT JOIN 结果怎么看',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: 'LEFT JOIN 结果怎么看',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: 'LEFT JOIN 保留左表全部行：左表 5 位客户都在结果里，右表匹配不到的列显示 NULL；若某客户有多笔订单，该客户会出现多行，所以结果行数取决于匹配组合数，不一定是左表行数。',
  });

  const sparkles = celebration('sql-p21-sparkles', 'JOIN 实战星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 40);
  const nav = navRow('sql-p21', 'sql-p20', 'sql-p22', { nextLabel: '下一章：实战与调优' });
  const footer = pageFooter('sql-p21-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 21 / 30 · JOIN 实战：补全 LEFT JOIN 并判断结果');

  interact(blank, 'doubleClick', [act.show('sql-p21-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(joinQuiz, 'doubleClick', [act.show('sql-p21-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(p, 'pageEnter', [act.setVar('sql_blank_join', ''), act.setVar('sql_q_p21', ''), act.hide('sql-p21-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [blank, 'riseIn', 180],
    [hs, 'zoomIn', 300],
    [caption, 'fadeIn', 340],
    [joinResultTable, 'riseIn', 360],
    [joinQuiz, 'riseIn', 380],
    [status, 'fadeIn', 480],
    [tipCard, 'riseIn', 520],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, blank, caption, joinResultTable, joinQuiz, status, tipCard, hs, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '最后把 JOIN 落到手上：第 21 页的实战练习。题目要求「查询每位客户及其订单金额，没有订单的客户也要保留」。第一空在 JOIN 前面，要保留左表 customers 的全部行，所以填 LEFT；第二空在 ON 后面缺了，连接条件是 c.id = o.customer_id。补完后点击「提交检查」。请大家看左下角的结果表：5 位客户里苏然没有订单，她的 amount 显示 NULL，但人还在结果里——这就是 LEFT JOIN。然后完成右边的判断：5 位客户、4 笔订单且各属不同客户，LEFT JOIN 后是 5 行，不是 4 行。记住：LEFT JOIN 的结果行数至少等于左表行数，一位客户有多笔订单时还会更多。',
    goal: '能独立补全 LEFT JOIN 查询，并理解 LEFT JOIN 结果的行数规律与 NULL 补值。',
    points: [
      '保留左表全部行用 LEFT JOIN；连接条件写在 ON 后面：c.id = o.customer_id。',
      '没有订单的客户仍保留在结果中，右表的列为 NULL。',
      'LEFT JOIN 结果行数 ≥ 左表行数；一位客户多笔订单会占多行。',
      '连接后的每一列都来自明确的表，用别名前缀（c. / o.）避免歧义。',
    ],
    question: '如果把 LEFT JOIN 改成 INNER JOIN，结果会少哪一行？',
    answer: '苏然（没有订单）会消失，结果只剩 4 行：林晓 2 行（520、360）、陈默 680、周舟 299。',
    operation: '在左侧两个输入框分别填写 LEFT 与 c.id = o.customer_id，点击「提交检查」；完成右侧小测；点击右上角热点查看 LEFT JOIN 行数规律；双击填空或小测可撒出星光。',
    board: '板书：FROM customers c LEFT JOIN orders o ON c.id = o.customer_id',
    transition: '单表、分组、多表连接都掌握了！下一章进入真实业务场景：第 22 章「实战与调优」，写一份电商销售日报并学会看索引。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 第 05 章 · 实战与调优
function buildChapter5Page(): Page {
  return buildChapterPage({
    id: 'sql-p22',
    pageName: '第 05 章 · 实战与调优',
    no: '22',
    index: '05',
    kicker: 'CHAPTER 05 / 06 · 实战与调优',
    title: '实战与调优',
    subtitle: '从业务问题到可运行的查询与索引思维',
    bigCap: 'C H A P T E R  0 5',
    keywords: ['电商日报', '索引 INDEX', '找错调优'],
    missionsTitle: '本章 4 站 · 像分析师一样写 SQL',
    missions: [
      { icon: 'chartLine', title: '电商销售日报', desc: '从业务问题到口径、查询与图表，走一遍分析师的工作流。' },
      { icon: 'zap', title: '索引与性能', desc: '拖动数据量滑块，观察全表扫描与索引查找的差距。' },
      { icon: 'search', title: '找错挑战', desc: '4 条问题 SQL，逐条找出错误并查看修正写法。' },
      { icon: 'clock', title: '限时抢答', desc: '60 秒内完成选择与填空，检验综合运用能力。' },
    ],
    tipBody: '实战三步：先把业务问题翻译成口径，再写 SQL 验证，最后看执行计划与索引。',
    ctaLabel: '进入第 23 页：电商销售日报',
    ctaTarget: 'sql-p23',
    note: '第 23–26 页约 8 分钟：电商日报 → 索引调优 → 找错挑战 → 限时抢答。',
    footer: 'SQL 查询入门：从 SELECT 到 JOIN · 22 / 30 · 第 05 章 实战与调优',
    hsTip: '本章学习路径：第 23 页用标签页、柱状图、查询与表格完成一份电商销售日报；第 24 页拖动数据量滑块对比全表扫描与索引查找；第 25 页在 4 条问题 SQL 里找出错误；第 26 页 60 秒限时完成选择与填空。',
    script:
      '这一章我们走出语法练习，进入真实工作场景：第 05 章「实战与调优」。第 23 页是一份电商销售日报：老板问「昨天各品类卖了多少」，我们先明确口径，再写一条含 WHERE、GROUP BY、SUM、COUNT 的查询，最后用图表读出结论。第 24 页讲性能：拖动数据量滑块，比较「全表扫描」与「走索引」的扫描行数和耗时，还要知道索引什么时候会失效。第 25 页是找错挑战，4 条问题 SQL 都是工作中最常踩的坑；第 26 页用 60 秒限时抢答检验综合运用。请大家带着问题意识来学：不仅要写对，还要写得快、写得省。',
    goal: '明确第 05 章的学习主线：把业务问题翻译成 SQL，并用索引意识与排错能力让查询又快又对。',
    points: [
      '写报表前先定口径：统计范围、过滤条件、时间字段、金额单位。',
      '全表扫描逐行检查，数据量大时很慢；索引像目录，能直接定位满足条件的行。',
      '常见错误：WHERE 用聚合函数、非聚合列未分组、LEFT JOIN 右表过滤放在 WHERE、用 = 判断 NULL。',
      '调优思路：先看执行计划与扫描行数，再考虑索引与 SQL 改写。',
    ],
    question: '老板说「昨天卖得怎么样」，在写 SQL 之前你必须先问清哪三件事？',
    answer: '一是「昨天」用哪个时间字段、是否含当天；二是算的是订单金额还是支付金额、是否只算已支付；三是「卖得怎么样」是看金额、单量还是客单价——这就是口径。',
    transition: '带着「先定口径，再写 SQL」的原则，我们走进第 23 页的电商销售日报。',
    board: '板书：业务问题 → 口径 → SQL → 结果 → 图表 → 结论',
  });
}

// ---------------------------------------------------------------- 23 行业实战：电商销售日报
function buildDailyReportPage(): Page {
  const p = page('sql-p23', '行业实战：电商销售日报', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p23-kicker', '05 / 行业实战 · 电商销售日报');
  const num = pageNum('sql-p23-num', '23');
  const title = pageTitle('sql-p23-title', '行业实战：用一条查询写出电商销售日报');
  const lead = pageLead('sql-p23-lead', '业务问题：昨天各品类的支付 GMV 和订单量是多少？先把问题翻译成口径，再写 SQL，最后用图表读出结论。');

  const reportTabs = tabs({
    id: 'sql-p23-tabs',
    name: '电商日报三步标签页',
    x: 120,
    y: 244,
    width: 900,
    height: 232,
    activeIndex: 0,
    layout: 'top',
    items: [
      { id: 'sql-p23-tab-1', label: '① 业务问题', title: '业务问题：昨天各品类卖了多少？', body: '先对齐口径：「昨天」指 pay_time 落在当天；「卖了多少」= 已支付订单的 GMV（SUM(amount)）与订单量（COUNT(*)），按品类 category 分开看。', icon: 'help' },
      { id: 'sql-p23-tab-2', label: '② 查询口径', title: '把问题翻译成 SQL', body: '筛选 status 为已支付、pay_time 为昨天的订单；按 category 分组；用 SUM(amount) 求 GMV、COUNT(*) 求订单量；最后按 GMV 降序排列。', icon: 'list' },
      { id: 'sql-p23-tab-3', label: '③ 读结果', title: '从结果里读出结论', body: '数码 3C 的 GMV 最高（¥12,400），服饰的订单量最多（86 单）；客单价 = 品类 GMV ÷ 品类订单量，数码 3C 客单价最高，适合做高客单营销。', icon: 'chartBar' },
    ],
    style: {
      accent: C.emeraldDeep,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      tabBg: '#EEF3FA',
      activeTabColor: C.navy,
      tabColor: C.slateSoft,
      titleColor: C.navy,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 17,
      titleSize: 23,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const gmvChart = chart({
    id: 'sql-p23-chart',
    name: '昨日各品类支付 GMV 柱状图',
    x: 120,
    y: 492,
    width: 900,
    height: 310,
    chartType: 'bar',
    title: '昨日各品类支付 GMV（元）',
    categories: ['数码 3C', '服饰', '美妆', '食品', '家居'],
    series: [{ name: '支付 GMV', values: [12400, 9800, 7600, 5200, 4400], color: C.emeraldDeep }],
    options: {
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 15000,
      fontSize: 14,
      titleSize: 19,
      titleColor: C.navy,
      textColor: C.slateSoft,
      axisColor: C.line,
      gridColor: C.lineSoft,
      background: C.card,
      radius: 22,
      padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const code = codeBlock({
    id: 'sql-p23-code',
    name: '电商日报查询 SQL',
    x: 1060,
    y: 244,
    width: 740,
    height: 276,
    language: 'sql',
    filename: 'daily_gmv_report.sql',
    code: "SELECT category,\n       SUM(amount) AS gmv,\n       COUNT(*) AS orders\nFROM orders\nWHERE status = '已支付' AND pay_time >= '2026-01-15'\nGROUP BY category\nORDER BY gmv DESC;",
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 6, 7],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 16,
      lineHeight: 1.55,
      radius: 18,
      padding: 16,
    },
    shadow: darkShadow,
  });

  const reportTable = table({
    id: 'sql-p23-table',
    name: '昨日各品类销售汇总表',
    x: 1060,
    y: 536,
    width: 740,
    height: 240,
    columns: ['category', 'gmv', 'orders'],
    rows: [
      ['数码 3C', '12,400', '48'],
      ['服饰', '9,800', '86'],
      ['美妆', '7,600', '52'],
      ['食品', '5,200', '64'],
      ['家居', '4,400', '30'],
    ],
    columnWeights: [1.2, 1, 0.8],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F5F9',
      borderColor: C.lineSoft,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 20,
      rowHeight: 36,
      headerHeight: 44,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const revealBtn = emeraldBtn({ id: 'sql-p23-reveal', name: '查看分析结论按钮', label: '查看分析结论', icon: 'sparkles', iconPosition: 'left', x: 1060, y: 800, width: 280, height: 52, fontSize: 20 });
  interact(revealBtn, 'click', [
    act.audio('sql-audio-success', false),
    act.hide('sql-p23-hint', 'fade'),
    act.show('sql-p23-conclusion', 'pop'),
  ]);
  clickPop(revealBtn);

  const hs = hotspot({
    id: 'sql-p23-hs',
    name: '热点 · 日报口径',
    x: 1740,
    y: 802,
    width: 48,
    height: 48,
    label: '日报口径',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '口径先行：GMV 只统计 status 为「已支付」的订单；「昨天」用 pay_time 落在当天 00:00 到 24:00 之间；amount 单位是元。口径不同，数字就对不上。',
  });

  const hint = t({
    id: 'sql-p23-hint',
    name: '读图任务提示',
    x: 120,
    y: 816,
    width: 900,
    height: 76,
    text: '读图任务：哪个品类 GMV 最高？哪个品类订单量最多？点右侧「查看分析结论」，用一句话把发现说给老板听。',
    style: { fontSize: 17, fontWeight: 500, color: C.slateSoft, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const conclusionIcon = icon({ id: 'sql-p23-conclusion-icon', name: '结论图标', x: 16, y: 20, width: 38, height: 38, icon: 'trophy', color: '#FFFFFF', strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldDeep }, radius: 11 });
  const conclusion = group(
    [
      shape('roundRect', { id: 'sql-p23-conclusion-bg', name: '结论底板', x: 0, y: 0, width: 900, height: 78, radius: 18, fill: { type: 'linear', color: C.emeraldSoft, color2: '#ECFDF5', angle: 140, opacity: 1 }, stroke: { color: C.emeraldLine, width: 1.5 } }),
      conclusionIcon,
      t({ id: 'sql-p23-conclusion-text', name: '分析结论', x: 66, y: 8, width: 818, height: 62, text: '结论：数码 3C 的 GMV 最高（¥12,400），但服饰的订单量最多（86 单）——金额与单量要分开看，备货和推广的策略也不同。', style: { fontSize: 17, fontWeight: 600, color: C.emeraldInk, lineHeight: 1.45, wrap: true, valign: 'middle' } }),
    ],
    { id: 'sql-p23-conclusion', name: '分析结论卡（初始隐藏）', x: 120, y: 816, width: 900, height: 78, visible: false },
  );
  loop(conclusionIcon, 'breathe', 1000, 3000);

  const nav = navRow('sql-p23', 'sql-p22', 'sql-p24', { nextLabel: '下一站：索引与性能' });
  const footer = pageFooter('sql-p23-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 23 / 30 · 行业实战：电商销售日报');

  interact(p, 'pageEnter', [act.hide('sql-p23-conclusion', 'none'), act.show('sql-p23-hint', 'none'), act.show('sql-p23-reveal', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [reportTabs, 'riseIn', 180],
    [gmvChart, 'riseIn', 240],
    [code, 'riseIn', 300],
    [reportTable, 'riseIn', 360],
    [hs, 'zoomIn', 420],
    [revealBtn, 'riseIn', 440],
    [hint, 'fadeIn', 480],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, reportTabs, gmvChart, code, reportTable, revealBtn, hs, hint, conclusion, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 05 章的第一站：电商销售日报。老板的问题是「昨天各品类的支付 GMV 和订单量是多少」。先看左上三个标签：第一步业务问题——我们先把口径说清楚：「昨天」指 pay_time 落在当天，「卖了多少」只算 status 为已支付的订单，GMV 用 SUM(amount)，订单量用 COUNT(*)，按 category 分组。第二步查询口径——就是右上这段 SQL：WHERE 过滤已支付和昨天，GROUP BY category 分组，SELECT 里用 SUM 与 COUNT，最后 ORDER BY gmv DESC 按金额从高到低排。第三步读结果——下面柱状图和右边表格：数码 3C 的 GMV 最高 12,400 元，服饰订单最多 86 单。最后点「查看分析结论」，用一句话把发现讲给老板听。',
    goal: '经历「业务问题 → 口径 → SQL → 结果 → 结论」的完整分析流程，会用 WHERE + GROUP BY + 聚合 + ORDER BY 完成一张日报。',
    points: [
      '写 SQL 前先定口径：时间字段、订单状态、金额单位、统计粒度。',
      '报表查询常用组合：WHERE 过滤 → GROUP BY 分组 → SUM / COUNT 聚合 → ORDER BY 排序。',
      'SQL 中的列别名 gmv、orders 可以直接用于 ORDER BY。',
      '读结果要分清金额（GMV）与单量（订单数），并会算客单价 = GMV ÷ 单量。',
    ],
    question: '数码 3C 的 GMV 最高，但订单量只有 48 单，说明它的什么指标最高？',
    answer: '客单价最高：12,400 ÷ 48 ≈ 258 元/单，远高于服饰的 9,800 ÷ 86 ≈ 114 元/单。',
    operation: '依次点击三个标签页查看分析与 SQL 口径；悬停柱状图查看各品类 GMV；点「查看分析结论」展开结论卡；点击右侧「日报口径」热点查看指标定义。',
    board: '板书：SELECT category, SUM(amount) AS gmv, COUNT(*) AS orders FROM orders WHERE status = \'已支付\' GROUP BY category ORDER BY gmv DESC;',
    transition: '日报能跑出来只是第一步。数据量从几万涨到几百万时，查询还能这么快吗？第 24 页看索引。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 索引与性能调优
function buildIndexPage(): Page {
  const p = page('sql-p24', '索引与性能调优', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p24-kicker', '05 / 性能调优 · INDEX & PERFORMANCE');
  const num = pageNum('sql-p24-num', '24');
  const title = pageTitle('sql-p24-title', '索引与性能：让查询不再逐行扫全表');
  const lead = pageLead('sql-p24-lead', '没有索引时，数据库要从第一行扫到最后一行（全表扫描）；有了索引，像查字典一样直接定位，扫描行数大幅下降。');

  const rowsSlider = slider({
    id: 'sql-p24-slider',
    name: '表数据量滑块',
    x: 120,
    y: 244,
    width: 800,
    height: 110,
    label: '表的数据量',
    min: 1,
    max: 100,
    step: 1,
    value: 50,
    unit: ' 万行',
    decimals: 0,
    showValue: true,
    variableName: 'sql_rows',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.emeraldDeep,
    thumbColor: C.amber,
    textColor: C.navy,
    fontSize: 20,
  });

  const scanIcon = icon({ id: 'sql-p24-scan-icon', name: '全表扫描图标', x: 20, y: 16, width: 40, height: 40, icon: 'database', color: C.roseDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.roseSoft }, radius: 12 });
  const scanCard = group(
    [
      lightCard('sql-p24-scan-card-bg', 0, 0, 392, 196, { radius: 22 }),
      scanIcon,
      t({ id: 'sql-p24-scan-title', name: '全表扫描标题', x: 70, y: 14, width: 306, height: 40, text: '全表扫描（无索引）', style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p24-scan-rows', name: '全表扫描行数', x: 22, y: 62, width: 348, height: 40, text: '扫描 {{sql_rows * 10000}} 行', style: { fontSize: 24, fontWeight: 800, color: C.roseDeep, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p24-scan-sub', name: '全表扫描说明', x: 22, y: 104, width: 348, height: 28, text: '从第一行逐行判断 amount >= 100', style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
      progress({ id: 'sql-p24-scan-bar', name: '全表扫描比例条', x: 22, y: 154, width: 348, height: 22, value: 100, orientation: 'horizontal', trackColor: C.track, fillColor: '#E11D48', fillColor2: C.rose, radius: 11, showLabel: false }),
    ],
    { id: 'sql-p24-scan-card', name: '全表扫描对比卡', x: 120, y: 372, width: 392, height: 196 },
  );
  loop(scanIcon, 'breathe', 1000, 3000);

  const indexIcon = icon({ id: 'sql-p24-index-icon', name: '索引查找图标', x: 20, y: 16, width: 40, height: 40, icon: 'zap', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const indexCard = group(
    [
      lightCard('sql-p24-index-card-bg', 0, 0, 392, 196, { radius: 22 }),
      indexIcon,
      t({ id: 'sql-p24-index-title', name: '索引查找标题', x: 70, y: 14, width: 306, height: 40, text: '索引查找（idx_amount）', style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p24-index-rows', name: '索引查找行数', x: 22, y: 62, width: 348, height: 40, text: '扫描约 20 行', style: { fontSize: 24, fontWeight: 800, color: C.emeraldDeep, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p24-index-sub', name: '索引查找说明', x: 22, y: 104, width: 348, height: 28, text: 'B+ 树定位 + 回表，只读需要的行', style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
      progress({ id: 'sql-p24-index-bar', name: '索引查找比例条', x: 22, y: 154, width: 348, height: 22, value: 4, orientation: 'horizontal', trackColor: C.track, fillColor: C.emeraldDeep, fillColor2: C.emerald, radius: 11, showLabel: false }),
    ],
    { id: 'sql-p24-index-card', name: '索引查找对比卡', x: 528, y: 372, width: 392, height: 196 },
  );

  const readout = t({
    id: 'sql-p24-readout',
    name: '耗时对比动态读数',
    x: 120,
    y: 584,
    width: 800,
    height: 44,
    text: '当前数据量 {{sql_rows}} 万行：全表扫描约 {{round(sql_rows * 0.02, 2)}} 秒，走索引约 0.01 秒。',
    background: { type: 'solid', color: C.emeraldSoft },
    radius: 12,
    padding: 4,
    style: { fontSize: 20, fontWeight: 700, color: C.emeraldInk, align: 'center', valign: 'middle' },
  });

  const perfChart = chart({
    id: 'sql-p24-chart',
    name: '数据量与查询耗时折线图',
    x: 120,
    y: 640,
    width: 800,
    height: 270,
    chartType: 'line',
    title: '数据量与查询耗时关系（示意，单位：秒）',
    categories: ['1 万', '10 万', '20 万', '50 万', '100 万'],
    series: [
      { name: '全表扫描', values: [0.02, 0.2, 0.4, 1.0, 2.0], color: '#E11D48' },
      { name: '索引查找', values: [0.01, 0.01, 0.01, 0.01, 0.02], color: C.emeraldDeep },
    ],
    options: {
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 2.2,
      smooth: true,
      pointRadius: 4,
      fontSize: 13,
      titleSize: 17,
      titleColor: C.navy,
      textColor: C.slateSoft,
      axisColor: C.line,
      gridColor: C.lineSoft,
      background: C.card,
      radius: 20,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const code = codeBlock({
    id: 'sql-p24-code',
    name: '索引创建与使用示例',
    x: 940,
    y: 244,
    width: 860,
    height: 196,
    language: 'sql',
    filename: 'index_demo.sql',
    code: '-- 无索引：逐行扫描整张表\nSELECT order_id, amount FROM orders WHERE amount >= 100;\n-- 有索引：直接定位满足条件的行\nCREATE INDEX idx_amount ON orders(amount);',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 4],
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: C.emeraldLine,
      textColor: C.codeText,
      lineNumberColor: '#64748B',
      accent: C.amber,
      fontSize: 16,
      lineHeight: 1.6,
      radius: 18,
      padding: 16,
    },
    shadow: darkShadow,
  });

  const flipSpecs = [
    {
      id: 'sql-p24-flip-1',
      name: '翻转卡 · 什么是全表扫描',
      x: 940,
      y: 456,
      front: { title: '全表扫描是什么？', body: '没有索引时，数据库怎样找到满足条件的行？', background: C.navy, color: C.onDark, accent: C.emerald },
      back: { title: '逐行检查每一行', body: '从第一行扫到最后一行，逐行判断条件；数据越多，扫描行数越多、越慢。', background: C.emeraldSoft, color: C.ink, accent: C.emeraldDeep },
    },
    {
      id: 'sql-p24-flip-2',
      name: '翻转卡 · 索引像什么',
      x: 1376,
      y: 456,
      front: { title: '索引像什么？', body: '用生活中的东西打个比方。', background: '#1E3A5F', color: C.onDark, accent: C.amber },
      back: { title: '像书的目录', body: '先查目录定位页码，再直接翻到那一页；数据库通过 B+ 树快速定位满足条件的行。', background: C.amberSoft, color: C.ink, accent: C.amberDeep },
    },
    {
      id: 'sql-p24-flip-3',
      name: '翻转卡 · 在哪些列上建索引',
      x: 940,
      y: 694,
      front: { title: '在哪些列上建索引？', body: '是不是每一列都建索引更好？', background: '#14324A', color: C.onDark, accent: C.cyan },
      back: { title: '常出现在 WHERE / JOIN 的列', body: '频繁用于过滤、连接、排序的列适合建索引；表很小或更新极频繁时，建索引反而得不偿失。', background: C.cyanSoft, color: C.ink, accent: C.cyanDeep },
    },
    {
      id: 'sql-p24-flip-4',
      name: '翻转卡 · 索引什么时候失效',
      x: 1376,
      y: 694,
      front: { title: '为什么索引用不上？', body: 'WHERE 里对索引列做了函数运算，会发生什么？', background: C.navy, color: C.onDark, accent: C.rose },
      back: { title: '对列做运算会让索引失效', body: '例如 WHERE YEAR(pay_time) = 2026 会让索引失效；改写为范围条件才能走索引。', background: C.roseSoft, color: C.ink, accent: C.roseDeep },
    },
  ];
  const flipNodes = flipSpecs.map((spec) =>
    flip({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 424,
      height: 222,
      radius: 22,
      titleSize: 19,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: spec.front,
      back: spec.back,
    }),
  );
  flipNodes.forEach((f) => interact(f, 'click', [act.audio('sql-audio-click', false)]));

  const hs = hotspot({
    id: 'sql-p24-hs',
    name: '热点 · 索引什么时候失效',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: '索引什么时候失效',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '常见索引失效场景：对索引列做函数或运算（如 YEAR(pay_time) = 2026）、用 LIKE 以 % 开头做模糊匹配、隐式类型转换、列上区分度太低。改写 SQL 让条件直接作用于列，才能用上索引。',
  });

  const nav = navRow('sql-p24', 'sql-p23', 'sql-p25', { nextLabel: '下一站：找错挑战' });
  const footer = pageFooter('sql-p24-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 24 / 30 · 索引与性能调优');

  interact(rowsSlider, 'doubleClick', [act.audio('sql-audio-success', false)]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [rowsSlider, 'riseIn', 180],
    [scanCard, 'riseIn', 240],
    [indexCard, 'riseIn', 280],
    [readout, 'riseIn', 340],
    [perfChart, 'riseIn', 380],
    [hs, 'zoomIn', 420],
    [code, 'riseIn', 300],
    [flipNodes[0], 'riseIn', 360],
    [flipNodes[1], 'riseIn', 400],
    [flipNodes[2], 'riseIn', 440],
    [flipNodes[3], 'riseIn', 480],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, rowsSlider, scanCard, indexCard, readout, perfChart, code, ...flipNodes, hs, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 24 页聊性能：索引与性能调优。先看右上这段 SQL：没有索引时，SELECT order_id, amount FROM orders WHERE amount >= 100 要从第一行扫到最后一行，逐行判断，这叫全表扫描；第二句 CREATE INDEX idx_amount ON orders(amount) 给 amount 列建了索引后，数据库可以像查字典一样先查目录、直接定位到满足条件的行。请拖动左上角「表的数据量」滑块：表从 50 万行变到 100 万行，左边全表扫描卡片里的扫描行数和耗时读数会跟着变，而索引查找始终只需约 20 行、0.01 秒。看下面的折线图：红色全表扫描线随数据量直线上升，绿色索引线几乎贴着横轴。最后翻一翻四张卡片：索引像目录、常在 WHERE 与 JOIN 的列上建索引，以及对索引列做函数运算会让索引失效。',
    goal: '理解全表扫描与索引查找的差别，知道索引的类比、适用列与常见失效场景。',
    points: [
      '全表扫描：逐行判断，扫描行数 ≈ 表的总行数，耗时随数据量线性增长。',
      '索引查找：B+ 树先定位，再回表取数据，扫描行数很少，耗时接近常数。',
      '常在 WHERE、JOIN、ORDER BY 中的列适合建索引；表很小或频繁更新时要权衡。',
      '对索引列做函数运算或前导 % 模糊匹配会让索引失效，应改写条件让列「裸露」出来。',
    ],
    question: '数据量从 50 万行增加到 100 万行，全表扫描与索引查找的耗时各自大约怎样变化？',
    answer: '全表扫描耗时大约翻倍（从约 1.00 秒到约 2.00 秒）；索引查找仍约 0.01 秒，几乎不变——因为索引只需定位少数行再回表。',
    operation: '拖动「表的数据量」滑块（1–100 万行），观察两张对比卡与耗时读数的变化；查看下方折线图；点击四张翻转卡翻面阅读索引知识点；点击右上角热点了解索引失效场景。',
    board: '板书：全表扫描 O(N) vs 索引查找 O(log N)；CREATE INDEX idx_amount ON orders(amount);',
    transition: '知道怎么变快，还要知道怎么少犯错。第 25 页是找错挑战：4 条问题 SQL 等你来挑错。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 找错挑战：4 条问题 SQL
function buildBugHuntPage(): Page {
  const p = page('sql-p25', '找错挑战：4 条问题 SQL', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p25-kicker', '05 / 找错挑战 · BUG HUNT');
  const num = pageNum('sql-p25-num', '25');
  const title = pageTitle('sql-p25-title', '找错挑战：4 条问题 SQL，你能找出几处？');
  const lead = pageLead('sql-p25-lead', '下面 4 张卡片各藏着一条写错的 SQL。点击「找出错误」，看看错在哪里、该怎么改；4 处全部找出即通关。');

  const bugSpecs = [
    {
      title: '问题 SQL 1 · 聚合函数放错位置',
      code: 'SELECT city, COUNT(*) AS orders\nFROM orders\nWHERE COUNT(*) >= 2\nGROUP BY city;',
      fix: 'WHERE 在分组前执行，不能用聚合函数 COUNT(*)；应改成 GROUP BY city 后面的 HAVING COUNT(*) >= 2。',
    },
    {
      title: '问题 SQL 2 · 非聚合列没分组',
      code: 'SELECT city, name, COUNT(*)\nFROM orders\nGROUP BY city;',
      fix: '按 city 分组后每组有多行，name 不知道该取哪一行；删去 name，或改成 MAX(name) AS 示例姓名。',
    },
    {
      title: '问题 SQL 3 · LEFT JOIN 被 WHERE 过滤坏',
      code: 'SELECT c.name, o.amount\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nWHERE o.amount > 100;',
      fix: 'WHERE 里过滤右表 o.amount，会把没有订单的客户也滤掉，LEFT JOIN 退化成 INNER JOIN；应把条件移到 ON 后面。',
    },
    {
      title: '问题 SQL 4 · 用等号判断 NULL',
      code: 'SELECT * FROM orders\nWHERE discount = NULL;',
      fix: 'NULL 表示未知，不能用 = 比较；改成 WHERE discount IS NULL（判断非空用 IS NOT NULL）。',
    },
  ];

  const bugCards: GroupNode[] = bugSpecs.map((spec, i) => {
    const n = i + 1;
    const findBtn = chipBtn({
      id: `sql-p25-btn-${n}`,
      name: `找出错误按钮 ${n}`,
      label: '找出错误',
      icon: 'search',
      iconPosition: 'left',
      x: 22,
      y: 236,
      width: 206,
      height: 48,
      tone: 'plain',
      fontSize: 18,
    });
    interact(findBtn, 'click', [
      act.audio('sql-audio-click', false),
      act.branch(
        when(`sql_bug_${n}`, 'neq', '1'),
        [
          act.setVar(`sql_bug_${n}`, '1'),
          act.addVar('sql_bug_found', '1'),
          act.hide(findBtn.id, 'none'),
          act.show(`sql-p25-fix-${n}`, 'rise'),
          act.show(`sql-p25-done-${n}`, 'pop'),
          act.branch(
            when('sql_bug_found', 'gte', '4'),
            [act.show('sql-p25-ok', 'pop'), act.show('sql-p25-sparkles', 'none'), act.audio('sql-audio-success', false)],
            [],
          ),
        ],
        [],
      ),
    ]);
    clickPop(findBtn);

    const fixPanel = group(
      [
        shape('roundRect', {
          id: `sql-p25-fix-${n}-bg`,
          name: '修正说明底板',
          x: 0,
          y: 0,
          width: 554,
          height: 74,
          radius: 14,
          fill: { type: 'solid', color: C.emeraldSoft },
          stroke: { color: C.emeraldLine, width: 1.5 },
        }),
        t({
          id: `sql-p25-fix-${n}-text`,
          name: '修正说明文字',
          x: 12,
          y: 5,
          width: 530,
          height: 64,
          text: spec.fix,
          style: { fontSize: 15, fontWeight: 600, color: C.emeraldInk, lineHeight: 1.45, wrap: true, valign: 'middle' },
        }),
      ],
      { id: `sql-p25-fix-${n}`, name: `修正说明 ${n}（初始隐藏）`, x: 244, y: 222, width: 554, height: 74, visible: false },
    );

    const doneBadge = t({
      id: `sql-p25-done-${n}`,
      name: `已修正标记 ${n}`,
      x: 652,
      y: 22,
      width: 146,
      height: 36,
      text: '✓ 已修正',
      visible: false,
      background: { type: 'solid', color: C.emeraldSoft },
      radius: 12,
      padding: 2,
      style: { fontSize: 16, fontWeight: 700, color: C.emeraldDeep, align: 'center', valign: 'middle' },
    });

    return group(
      [
        lightCard(`sql-p25-card-${n}-bg`, 0, 0, 820, 308, { radius: 24 }),
        icon({ id: `sql-p25-card-${n}-icon`, name: `问题 SQL ${n} 图标`, x: 22, y: 20, width: 44, height: 44, icon: 'file', color: C.roseDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.roseSoft }, radius: 12 }),
        t({ id: `sql-p25-card-${n}-title`, name: `问题 SQL ${n} 标题`, x: 78, y: 18, width: 560, height: 44, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
        doneBadge,
        t({
          id: `sql-p25-code-${n}`,
          name: `问题 SQL ${n} 代码`,
          x: 22,
          y: 72,
          width: 776,
          height: 110,
          text: spec.code,
          background: { type: 'solid', color: C.codeBg },
          radius: 14,
          padding: 14,
          style: { fontFamily: MONO, fontSize: 16, fontWeight: 500, color: C.codeText, lineHeight: 1.5, wrap: false, valign: 'middle' },
        }),
        findBtn,
        fixPanel,
      ],
      { id: `sql-p25-card-${n}`, name: `找错卡片 ${n}`, x: 120 + (i % 2) * 860, y: 244 + Math.floor(i / 2) * 332, width: 820, height: 308 },
    );
  });

  const status = t({
    id: 'sql-p25-status',
    name: '找错进度',
    x: 120,
    y: 898,
    width: 520,
    height: 52,
    text: '已找出 {{sql_bug_found}} / 4 处错误',
    background: { type: 'solid', color: C.emeraldSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.emeraldInk, align: 'center', valign: 'middle' },
  });
  const resetBtn = chipBtn({ id: 'sql-p25-reset', name: '重新找错按钮', label: '重新找错', icon: 'refresh', iconPosition: 'left', x: 660, y: 898, width: 200, height: 52, tone: 'plain', fontSize: 18 });
  const hint = t({
    id: 'sql-p25-hint',
    name: '找错提示',
    x: 884,
    y: 896,
    width: 916,
    height: 56,
    text: '点「找出错误」查看修正说明；4 条都找出后，想一想它们分别对应哪条规则：WHERE 不用聚合、非聚合列要分组、LEFT JOIN 过滤放 ON、NULL 用 IS。',
    style: { fontSize: 15, fontWeight: 400, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const hs = hotspot({
    id: 'sql-p25-hs',
    name: '热点 · 找错四口诀',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: '找错四口诀',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '找错四口诀：① WHERE 里不能用聚合函数，过滤分组用 HAVING；② SELECT 里的非聚合列必须出现在 GROUP BY 中；③ LEFT JOIN 要对右表过滤，条件写在 ON 里而不是 WHERE；④ 判断 NULL 用 IS NULL / IS NOT NULL。',
  });

  const okBanner = bannerCard({
    id: 'sql-p25-ok',
    name: '找错挑战通关横幅',
    x: 440,
    y: 372,
    w: 1040,
    h: 120,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '4 处错误全部找出！',
    body: 'WHERE 不用聚合函数、非聚合列必须分组、LEFT JOIN 的右表过滤放 ON、判断 NULL 用 IS NULL —— 这四条就是最常踩的坑。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const sparkles = celebration('sql-p25-sparkles', '找错通关星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 44);

  const nav = navRow('sql-p25', 'sql-p24', 'sql-p26', { nextLabel: '下一站：限时抢答' });
  const footer = pageFooter('sql-p25-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 25 / 30 · 找错挑战：4 条问题 SQL');

  const resetState = (): Action[] => [
    act.setVar('sql_bug_found', '0'),
    act.setVar('sql_bug_1', ''),
    act.setVar('sql_bug_2', ''),
    act.setVar('sql_bug_3', ''),
    act.setVar('sql_bug_4', ''),
    act.hide('sql-p25-ok', 'none'),
    act.hide('sql-p25-sparkles', 'none'),
    ...[1, 2, 3, 4].flatMap((n) => [act.hide(`sql-p25-fix-${n}`, 'none'), act.hide(`sql-p25-done-${n}`, 'none')]),
  ];
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), ...resetState(), act.resetPage()]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [...resetState()]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [bugCards[0], 'riseIn', 180],
    [bugCards[1], 'riseIn', 230],
    [bugCards[2], 'riseIn', 280],
    [bugCards[3], 'riseIn', 330],
    [hs, 'zoomIn', 380],
    [status, 'riseIn', 420],
    [resetBtn, 'riseIn', 460],
    [hint, 'fadeIn', 490],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, ...bugCards, status, resetBtn, hint, hs, okBanner, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 25 页来找错。4 张卡片里各有一条写错的 SQL，都是工作中最常见的坑。第一题：WHERE COUNT(*) >= 2 写在 GROUP BY 前面——WHERE 在分组前执行，根本还没有 COUNT(*) 这个结果，过滤分组必须用 GROUP BY 后面的 HAVING。第二题：SELECT 里有 city、name、COUNT(*)，却只 GROUP BY city——按城市分组后一组有多行，name 不知道该取哪一行，非聚合列必须出现在 GROUP BY 里。第三题：LEFT JOIN 后面又在 WHERE 里写了 o.amount > 100——这会把没有订单的客户也滤掉，LEFT JOIN 就退化成 INNER JOIN 了；对右表的过滤要放到 ON 后面。第四题：WHERE discount = NULL——NULL 表示未知，用 = 比较永远不为真，要用 IS NULL。点击每张卡的「找出错误」查看修正说明，4 处全部找出即可通关。',
    goal: '识别并修正四条高频 SQL 错误，形成写查询时的自查清单。',
    points: [
      'WHERE 在分组前执行，不能用聚合函数；过滤分组用 HAVING。',
      'SELECT 中非聚合列必须出现在 GROUP BY 中，或改用聚合函数包起来。',
      'LEFT JOIN 后对右表列的过滤写在 ON 中；写在 WHERE 会让外连接退化为内连接。',
      'NULL 不能用 = 或 != 判断，要用 IS NULL / IS NOT NULL。',
    ],
    question: '第 3 题如果把 WHERE o.amount > 100 改成 ON c.id = o.customer_id AND o.amount > 100，结果会有什么不同？',
    answer: '条件进入 ON 后，没有订单的客户仍然保留（金额为 NULL），LEFT JOIN 的语义得以保持；只是这些客户的 o.amount 不满足 > 100，结果里看起来像「未匹配」。',
    operation: '点击 4 张卡片上的「找出错误」按钮，查看绿色修正说明与「已修正」标记；4 处全部找出触发通关横幅与星光；点击「重新找错」清零重来；点击右上角热点查看找错四口诀。',
    board: '板书：WHERE 不用聚合 · 非聚合列要分组 · LEFT JOIN 过滤放 ON · NULL 用 IS',
    transition: '找错的手感有了，下一站来一场限时抢答：第 26 页 60 秒完成选择与填空。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 限时抢答：SQL 快问快答
function buildSpeedRoundPage(): Page {
  const p = page('sql-p26', '限时抢答：SQL 快问快答', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p26-kicker', '05 / 限时抢答 · SPEED ROUND');
  const num = pageNum('sql-p26-num', '26');
  const title = pageTitle('sql-p26-title', '限时抢答：60 秒完成选择与填空');
  const lead = pageLead('sql-p26-lead', '计时开始后，左边完成一道选择题，右边补全 GROUP BY 与 HAVING 的空——检验这一课的综合运用。');

  const speedQuiz = quiz({
    id: 'sql-p26-quiz1',
    name: '抢答选择题 · COUNT(*)',
    x: 120,
    y: 246,
    width: 900,
    height: 450,
    prefix: '限时抢答 · 选择题',
    question: '统计订单总行数（含 NULL 行），应该用哪个写法？',
    options: [
      { id: 'sql-p26-opt-a', text: 'SELECT COUNT(*) FROM orders;', correct: true },
      { id: 'sql-p26-opt-b', text: 'SELECT COUNT(discount) FROM orders;', correct: false },
      { id: 'sql-p26-opt-c', text: 'SELECT SUM(*) FROM orders;', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_q_p26',
    explanation: 'COUNT(*) 统计所有行，包含 NULL 行；COUNT(discount) 会跳过 discount 为 NULL 的行；SUM(*) 语法不成立，SUM 只能作用于数值列。',
    correctText: '答对了！COUNT(*) 数所有行，包含 NULL 行。',
    wrongText: '再想想：COUNT(*) 才统计所有行，COUNT(列) 会跳过 NULL。',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const speedTimer = timer({
    id: 'sql-p26-timer',
    name: '限时抢答 60 秒计时器',
    x: 120,
    y: 712,
    width: 300,
    height: 164,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！看解析再复盘',
    style: { color: C.navy, bg: C.card, borderColor: C.lineSoft, accent: C.emeraldDeep, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  const statusIcon = icon({ id: 'sql-p26-status-icon', name: '抢答进度图标', x: 22, y: 18, width: 44, height: 44, icon: 'chartLine', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const statusCard = group(
    [
      lightCard('sql-p26-status-bg', 0, 0, 572, 164, { radius: 22 }),
      statusIcon,
      t({ id: 'sql-p26-status-title', name: '抢答进度标题', x: 78, y: 18, width: 420, height: 44, text: '抢答进度', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p26-status-l1', name: '选择题状态', x: 26, y: 76, width: 520, height: 34, text: "选择题：{{sql_q_p26 == 'correct' ? '✓ 已答对' : (sql_q_p26 == 'wrong' ? '✗ 再看解析' : '待作答')}}", style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p26-status-l2', name: '填空题状态', x: 26, y: 114, width: 520, height: 34, text: "填空题：{{sql_blank_p26 == '1' ? '✓ 已填对' : (sql_blank_p26 == '0' ? '✗ 再试一次' : '待作答')}}", style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p26-status', name: '抢答进度卡', x: 448, y: 712, width: 572, height: 164 },
  );
  loop(statusIcon, 'breathe', 1000, 3000);

  const resetBtn = chipBtn({ id: 'sql-p26-reset', name: '重新抢答按钮', label: '重新抢答', icon: 'refresh', iconPosition: 'left', x: 120, y: 888, width: 220, height: 50, tone: 'plain', fontSize: 18 });
  const hint = t({
    id: 'sql-p26-hint',
    name: '抢答操作提示',
    x: 360,
    y: 884,
    width: 660,
    height: 58,
    text: '先点计时器上的开始按钮，60 秒内完成两题；双击计时器可触发通关星光。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const blank = fillBlank({
    id: 'sql-p26-blank',
    name: '抢答填空 · HAVING',
    x: 1060,
    y: 246,
    width: 740,
    height: 480,
    prefix: '限时抢答 · 填空',
    question: "只保留订单数不少于 2 的城市：\nSELECT city, COUNT(*) AS orders\nFROM orders\nGROUP BY city\n____ COUNT(*) >= 2;",
    blanks: [{ id: 'sql-p26-blank-1', label: '第 1 空 · 过滤分组的子句或关键词', placeholder: '如：HAVING', answers: ['HAVING', 'having', 'Having', 'HAVING COUNT(*) >= 2'], width: 240 }],
    explanation: 'HAVING 在 GROUP BY 之后执行，用于过滤分组；COUNT(*) >= 2 只保留订单数不少于 2 的城市。完整句尾：HAVING COUNT(*) >= 2;',
    correctText: '填对了！HAVING 用来过滤分组。',
    wrongText: '再想想：过滤分组要用 HAVING，写在 GROUP BY 之后。',
    variableName: 'sql_blank_p26',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      inputBg: '#F1F5F9',
      inputBorder: C.line,
      focusColor: C.emeraldDeep,
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 18,
      questionSize: 20,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const tipIcon = icon({ id: 'sql-p26-tip-icon', name: '抢答小抄图标', x: 22, y: 16, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const tipCard = group(
    [
      lightCard('sql-p26-tip-bg', 0, 0, 740, 146, { radius: 22 }),
      tipIcon,
      t({ id: 'sql-p26-tip-title', name: '抢答小抄标题', x: 74, y: 14, width: 500, height: 40, text: '抢答小抄', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p26-tip-l1', name: '小抄一', x: 24, y: 56, width: 692, height: 26, text: '① COUNT(*) 数所有行，COUNT(列) 跳过 NULL；', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p26-tip-l2', name: '小抄二', x: 24, y: 86, width: 692, height: 26, text: '② 过滤分组用 HAVING，写在 GROUP BY 之后；', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p26-tip-l3', name: '小抄三', x: 24, y: 116, width: 692, height: 26, text: '③ 不确定时先想执行顺序：FROM → WHERE → GROUP BY → HAVING → SELECT。', style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle' } }),
    ],
    { id: 'sql-p26-tip', name: '抢答小抄卡', x: 1060, y: 740, width: 740, height: 146 },
  );
  loop(tipIcon, 'breathe', 1000, 3000);

  const hs = hotspot({
    id: 'sql-p26-hs',
    name: '热点 · 抢答检查清单',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: '抢答检查清单',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '交卷前检查三件事：① 聚合函数是否用对（COUNT(*) 与 COUNT(列) 的差别）；② 过滤行用 WHERE、过滤分组用 HAVING；③ SELECT 中的非聚合列是否都出现在 GROUP BY 里。',
  });

  const sparkles = celebration('sql-p26-sparkles', '限时抢答星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 40);
  const nav = navRow('sql-p26', 'sql-p25', 'sql-p27', { nextLabel: '下一章：综合闯关' });
  const footer = pageFooter('sql-p26-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 26 / 30 · 限时抢答：SQL 快问快答');

  interact(speedTimer, 'doubleClick', [act.show('sql-p26-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(blank, 'doubleClick', [act.show('sql-p26-sparkles', 'none'), act.audio('sql-audio-success', false)]);
  interact(resetBtn, 'click', [act.audio('sql-audio-click', false), act.stopAudio(), act.setVar('sql_q_p26', ''), act.setVar('sql_blank_p26', ''), act.hide('sql-p26-sparkles', 'none'), act.resetPage()]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [act.setVar('sql_q_p26', ''), act.setVar('sql_blank_p26', ''), act.hide('sql-p26-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [speedQuiz, 'riseIn', 180],
    [blank, 'riseIn', 180],
    [speedTimer, 'riseIn', 280],
    [statusCard, 'riseIn', 330],
    [hs, 'zoomIn', 380],
    [resetBtn, 'riseIn', 420],
    [hint, 'fadeIn', 450],
    [tipCard, 'riseIn', 500],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, speedQuiz, speedTimer, statusCard, resetBtn, hint, blank, tipCard, hs, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 26 页是限时抢答。请先点计时器上的开始按钮，60 秒倒计时开始。左边选择题：统计订单总行数、包含 NULL 行，应该用哪个写法？答案是 SELECT COUNT(*) FROM orders——COUNT(*) 数所有行；COUNT(discount) 会跳过 NULL；SUM(*) 语法根本不成立。右边填空题：只保留订单数不少于 2 的城市，GROUP BY city 后面缺的这个词是 HAVING——HAVING COUNT(*) >= 2，因为过滤分组必须在分组之后。中间进度卡会实时显示两题状态。时间到没做完也没关系，点「重新抢答」再来一次，争取一次比一次快。',
    goal: '在限时压力下快速判断 COUNT(*) 与 COUNT(列) 的用法，正确使用 HAVING 过滤分组。',
    points: [
      'COUNT(*) 统计所有行（含 NULL 行）；COUNT(列) 跳过 NULL。',
      '过滤分组用 HAVING，写在 GROUP BY 之后，条件里可用聚合函数。',
      'SUM(*) 不合法：SUM 只能作用于数值列。',
      '交卷前自查：聚合函数、WHERE/HAVING 位置、GROUP BY 非聚合列。',
    ],
    question: '为什么过滤「订单数不少于 2 的城市」不能写 WHERE COUNT(*) >= 2？',
    answer: 'WHERE 在分组前逐行执行，此时每一行还没有分组，COUNT(*) 无从计算；只有 GROUP BY 形成分组后才能用 HAVING 过滤组。',
    operation: '点击计时器上的开始按钮开始 60 秒倒计时；完成左侧选择题与右侧填空（点「提交检查」）；点击「重新抢答」清零重来；双击计时器或填空可撒出星光。',
    board: '板书：COUNT(*) 数所有行；HAVING COUNT(*) >= 2 过滤分组',
    transition: '第 05 章到这里结束，最后一章是综合闯关：第 27 页看一下收官路线图。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 第 06 章 · 综合闯关
function buildChapter6Page(): Page {
  return buildChapterPage({
    id: 'sql-p27',
    pageName: '第 06 章 · 综合闯关',
    no: '27',
    index: '06',
    kicker: 'CHAPTER 06 / 06 · 综合闯关',
    title: '综合闯关',
    subtitle: '情景决策、课堂投票与收官行动清单',
    bigCap: 'C H A P T E R  0 6',
    keywords: ['慢查询排查', '课堂投票', '行动清单'],
    missionsTitle: '最后 3 站 · 把 SQL 用起来',
    missions: [
      { icon: 'target', title: '慢查询情景决策', desc: '两轮分支选择：先 EXPLAIN 看计划，再建联合索引。' },
      { icon: 'thumbsUp', title: '课堂投票与计票', desc: '投票 + 附议，实时看票数与投票结论。' },
      { icon: 'flag', title: '课后刷题清单', desc: '把今天学到的变成每天练的三件事。' },
      { icon: 'trophy', title: '结业认证小结', desc: '六章知识地图回顾，领取结业徽章。' },
    ],
    tipBody: '遇到慢查询别急着加索引：先用 EXPLAIN 看执行计划，再按「过滤 → 连接 → 排序」找瓶颈。',
    ctaLabel: '进入第 28 页：情景决策',
    ctaTarget: 'sql-p28',
    note: '',
    footer: 'SQL 查询入门：从 SELECT 到 JOIN · 27 / 30 · 第 06 章 综合闯关',
    hsTip: '最后一章学习路径：第 28 页两轮情景决策排查慢查询；第 29 页课堂投票、附议计票与课后刷题清单；第 30 页课堂小结、领取结业徽章并选择下一步。',
    script:
      '欢迎来到最后一章「综合闯关」。这一章不再引入新语法，而是把整门课用起来。第 28 页是一个情景决策：线上订单报表查询从 0.2 秒变成了 12 秒，你要在两轮选择里做出判断——第一步先做什么？拿到执行计划后又该怎么优化？选错会告诉你后果，可以重选。第 29 页是课堂投票：你最想加强哪一项？投完票还可以为三个行动选项「附议 +1」，票数实时统计；同时把课后刷题清单打卡带走。第 30 页是课堂小结，我们会回顾六章地图、领取结业徽章，并给出下一步的练习建议。',
    goal: '在综合情境中调用本课所学：按「先诊断、再优化」的思路排查慢查询，并用投票与行动清单完成学习闭环。',
    points: [
      '慢查询排查第一步：EXPLAIN 查看执行计划，而不是盲目加索引或删数据。',
      '联合索引设计：等值条件列在前，范围与排序列在后，如 (status, pay_time)。',
      '课堂投票不计分，重在表达；附议票数与结论实时统计。',
      '课后练习闭环：每天 1 题、每周 1 份日报、每次写完做三项自查。',
    ],
    question: '查询变慢时，为什么不能一上来就给每一列都加索引？',
    answer: '索引会占用存储并拖慢写入（每次增删改都要维护索引），而且没看执行计划就不知道瓶颈在哪；应先 EXPLAIN 定位，再针对 WHERE、JOIN、ORDER BY 用到的列建必要的索引。',
    transition: '带着「先诊断、再优化」的原则，我们进入第 28 页的两轮情景决策。',
    board: '板书：慢查询排查 = EXPLAIN 看计划 → 找瓶颈列 → 设计联合索引 → 再验证',
    mirror: true,
    progressValue: 90,
  });
}

// ---------------------------------------------------------------- 28 情景决策：慢查询排查
function buildScenarioPage(): Page {
  const p = page('sql-p28', '情景决策：慢查询排查', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p28-kicker', '06 / 情景决策 · SCENARIO');
  const num = pageNum('sql-p28-num', '28');
  const title = pageTitle('sql-p28-title', '情景决策：一条慢查询的排查之路');
  const lead = pageLead('sql-p28-lead', '线上告警：订单报表查询从 0.2 秒变成 12 秒。请你按步骤做决定——每一步都有 A / B / C 三个选项，选对进入下一轮，选错会告诉你后果。');

  const sitIcon = icon({ id: 'sql-p28-sit-icon', name: '告警图标', x: 22, y: 20, width: 48, height: 48, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: C.amberSoft }, radius: 14 });
  const situation = group(
    [
      lightCard('sql-p28-sit-bg', 0, 0, 1680, 132, { radius: 24 }),
      sitIcon,
      t({ id: 'sql-p28-sit-title', name: '情景标题', x: 86, y: 14, width: 1500, height: 42, text: '线上告警：订单报表查询从 0.2 秒变成 12 秒', style: { fontSize: 24, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
      t({
        id: 'sql-p28-sit-body',
        name: '情景说明',
        x: 86,
        y: 60,
        width: 1560,
        height: 56,
        text: "订单表 120 万行。业务 SQL：SELECT * FROM orders WHERE status = '已支付' AND pay_time >= '2026-01-01' ORDER BY pay_time DESC LIMIT 50；你的任务：找出变慢原因并让它变快。",
        style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'sql-p28-situation', name: '慢查询情景卡', x: 120, y: 244, width: 1680, height: 132 },
  );
  loop(sitIcon, 'breathe', 1000, 3000);

  const optStyle = {
    background: C.card,
    hoverBackground: '#EAF3FF',
    textColor: C.navy,
    fontSize: 21,
    fontWeight: 600,
    radius: 18,
    borderColor: C.line,
    borderWidth: 2,
    paddingX: 24,
  } as const;

  // 第 1 轮
  const r1a = btn({ id: 'sql-p28-r1-a', name: '第 1 轮选项 A', x: 36, y: 122, width: 1608, height: 94, label: 'A ｜ 先执行 EXPLAIN 查看执行计划，确认扫描行数与是否走索引', icon: '', hoverEffect: 'lift', style: optStyle });
  const r1b = btn({ id: 'sql-p28-r1-b', name: '第 1 轮选项 B', x: 36, y: 224, width: 1608, height: 94, label: 'B ｜ 马上给 orders 表的每一列都加上索引', icon: '', hoverEffect: 'lift', style: optStyle });
  const r1c = btn({ id: 'sql-p28-r1-c', name: '第 1 轮选项 C', x: 36, y: 326, width: 1608, height: 94, label: 'C ｜ 把 LIMIT 50 改成 LIMIT 10000，多返回一些行', icon: '', hoverEffect: 'lift', style: optStyle });
  const round1 = group(
    [
      lightCard('sql-p28-r1-bg', 0, 0, 1680, 452, { radius: 26 }),
      t({ id: 'sql-p28-r1-badge', name: '第 1 轮徽标', x: 36, y: 24, width: 296, height: 44, text: '第 1 轮 · 先做什么？', background: { type: 'solid', color: C.navy }, radius: 22, padding: 2, style: { fontSize: 19, fontWeight: 700, color: C.emerald, align: 'center', valign: 'middle' } }),
      t({ id: 'sql-p28-r1-q', name: '第 1 轮问题', x: 352, y: 24, width: 1290, height: 44, text: '查询变慢的第一时间，你会先做哪件事？', style: { fontSize: 25, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p28-r1-hint', name: '第 1 轮提示', x: 36, y: 78, width: 1600, height: 30, text: '点选一个选项：选对进入第 2 轮，选错会告诉你后果，可以重新选择。', style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle' } }),
      r1a,
      r1b,
      r1c,
    ],
    { id: 'sql-p28-round1', name: '情景决策第 1 轮', x: 120, y: 396, width: 1680, height: 452 },
  );

  // 第 2 轮（初始隐藏）
  const r2a = btn({ id: 'sql-p28-r2-a', name: '第 2 轮选项 A', x: 36, y: 122, width: 1608, height: 94, label: 'A ｜ 给 pay_time 建一个单列索引', icon: '', hoverEffect: 'lift', style: optStyle });
  const r2b = btn({ id: 'sql-p28-r2-b', name: '第 2 轮选项 B', x: 36, y: 224, width: 1608, height: 94, label: 'B ｜ 建立联合索引 (status, pay_time)', icon: '', hoverEffect: 'lift', style: optStyle });
  const r2c = btn({ id: 'sql-p28-r2-c', name: '第 2 轮选项 C', x: 36, y: 326, width: 1608, height: 94, label: 'C ｜ 把历史订单归档后删掉，表变小自然就快了', icon: '', hoverEffect: 'lift', style: optStyle });
  const round2 = group(
    [
      lightCard('sql-p28-r2-bg', 0, 0, 1680, 452, { radius: 26 }),
      t({ id: 'sql-p28-r2-badge', name: '第 2 轮徽标', x: 36, y: 24, width: 296, height: 44, text: '第 2 轮 · 怎么加索引？', background: { type: 'solid', color: C.navy }, radius: 22, padding: 2, style: { fontSize: 19, fontWeight: 700, color: C.emerald, align: 'center', valign: 'middle' } }),
      t({ id: 'sql-p28-r2-q', name: '第 2 轮问题', x: 352, y: 24, width: 1290, height: 44, text: 'EXPLAIN 显示全表扫描 120 万行；条件：status = 已支付，pay_time 近 30 天，还要按 pay_time 降序。下一步？', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p28-r2-hint', name: '第 2 轮提示', x: 36, y: 78, width: 1600, height: 30, text: '继续选择下一步优化动作：选对即可完成排查，选错可以重新选择。', style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle' } }),
      r2a,
      r2b,
      r2c,
    ],
    { id: 'sql-p28-round2', name: '情景决策第 2 轮（初始隐藏）', x: 120, y: 396, width: 1680, height: 452, visible: false },
  );

  // 底部反馈条
  const fbIcon = icon({ id: 'sql-p28-fb-icon', name: '反馈图标', x: 20, y: 18, width: 42, height: 42, icon: 'message', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 });
  const feedback = group(
    [
      lightCard('sql-p28-fb-bg', 0, 0, 1680, 78, { radius: 20 }),
      fbIcon,
      t({ id: 'sql-p28-fb-text', name: '情景反馈文字', x: 74, y: 6, width: 1080, height: 66, text: '{{sql_p28_msg}}', style: { fontSize: 18, fontWeight: 600, color: C.navy, lineHeight: 1.45, wrap: true, valign: 'middle' } }),
    ],
    { id: 'sql-p28-fb', name: '情景反馈卡', x: 120, y: 858, width: 1680, height: 78 },
  );

  const resetBtn = chipBtn({ id: 'sql-p28-reset', name: '重新排查按钮', label: '重新排查', icon: 'refresh', iconPosition: 'left', x: 1310, y: 873, width: 180, height: 48, tone: 'plain', fontSize: 18 });
  const hs = hotspot({
    id: 'sql-p28-hs',
    name: '热点 · 排查心法',
    x: 1752,
    y: 873,
    width: 48,
    height: 48,
    label: '排查心法',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '慢查询排查顺序：① EXPLAIN 看执行计划（扫描行数、是否走索引、是否 filesort）；② 找准 WHERE 与 ORDER BY 用到的列；③ 等值条件列在前、范围与排序列在后建联合索引；④ 再看 EXPLAIN 验证。',
  });

  const okBanner = bannerCard({
    id: 'sql-p28-ok',
    name: '情景排查通关横幅',
    x: 460,
    y: 390,
    w: 1000,
    h: 116,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '排查成功！查询从 12 秒降到 0.05 秒',
    body: '两步心法：先 EXPLAIN 看执行计划；再按「等值列在前、范围与排序列在后」建立联合索引 (status, pay_time)。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const confetti = celebration('sql-p28-confetti', '情景决策通关彩带', 'confetti', [C.emerald, C.amber, C.cyan, C.rose, '#FFFFFF'], 44);

  const nav = navRow('sql-p28', 'sql-p27', 'sql-p29', { nextLabel: '下一站：课堂投票' });
  const footer = pageFooter('sql-p28-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 28 / 30 · 情景决策：慢查询排查');

  const initMsg = '请选择一个选项开始排查。';
  interact(r1a, 'click', [
    act.audio('sql-audio-click', false),
    act.setVar('sql_p28_msg', '思路正确！EXPLAIN 会显示扫描行数、是否走索引、是否出现 filesort——先看执行计划，再决定怎么改。'),
    act.hide('sql-p28-round1', 'fade'),
    act.show('sql-p28-round2', 'rise'),
  ]);
  interact(r1b, 'click', [act.audio('sql-audio-alert', false), act.setVar('sql_p28_msg', '不妥：给每一列都加索引会拖慢写入、占用大量空间，而且还没定位瓶颈。先用 EXPLAIN 看计划再决定。')]);
  interact(r1c, 'click', [act.audio('sql-audio-alert', false), act.setVar('sql_p28_msg', '方向不对：LIMIT 只是少返回几行，无法减少扫描与排序的开销；先定位慢在哪一步。')]);
  interact(r2a, 'click', [act.audio('sql-audio-alert', false), act.setVar('sql_p28_msg', '差一点：单列索引 pay_time 只能用到范围与排序，status 过滤仍要大量回表；试试把两个条件一起放进联合索引。')]);
  interact(r2b, 'click', [
    act.audio('sql-audio-success', false),
    act.setVar('sql_p28_msg', '回答正确！等值条件 status 在前、范围与排序列 pay_time 在后：(status, pay_time) 让过滤与排序都用上索引，查询从 12 秒降到 0.05 秒。'),
    act.hide('sql-p28-round2', 'fade'),
    act.show('sql-p28-ok', 'pop'),
    act.show('sql-p28-confetti', 'none'),
  ]);
  interact(r2c, 'click', [act.audio('sql-audio-alert', false), act.setVar('sql_p28_msg', '不可取：删数据会丢失业务历史，也可能违反合规要求；优化应该靠索引与 SQL 改写。')]);
  for (const b of [r1a, r1b, r1c, r2a, r2b, r2c]) clickPop(b);

  interact(resetBtn, 'click', [
    act.audio('sql-audio-click', false),
    act.stopAudio(),
    act.setVar('sql_p28_msg', initMsg),
    act.show('sql-p28-round1', 'none'),
    act.hide('sql-p28-round2', 'none'),
    act.hide('sql-p28-ok', 'none'),
    act.hide('sql-p28-confetti', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [
    act.setVar('sql_p28_msg', initMsg),
    act.show('sql-p28-round1', 'none'),
    act.hide('sql-p28-round2', 'none'),
    act.hide('sql-p28-ok', 'none'),
    act.hide('sql-p28-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [situation, 'riseIn', 180],
    [round1, 'riseIn', 240],
    [feedback, 'riseIn', 300],
    [resetBtn, 'riseIn', 360],
    [hs, 'zoomIn', 380],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, situation, round1, round2, feedback, resetBtn, hs, okBanner, confetti, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 28 页是一个情景决策：线上订单报表查询从 0.2 秒变成了 12 秒。先看情景卡：订单表 120 万行，SQL 要按状态和支付时间过滤，再按支付时间倒序取前 50 行。第 1 轮：第一时间你会做什么？A 先执行 EXPLAIN 看执行计划——这是对的，先诊断再动手；B 马上给每一列都加索引——会拖慢写入也不一定有用；C 把 LIMIT 改大——只会返回更多行，不会变快。选对进入第 2 轮：EXPLAIN 显示全表扫描 120 万行，条件里 status 是等值、pay_time 是范围且要排序。A 只给 pay_time 建单列索引，只能用到一半条件；B 建联合索引 (status, pay_time)——等值列在前、范围与排序列在后，过滤与排序都能用上索引，这是正确答案；C 删历史订单是错误做法。选对 B 后出现通关横幅和彩带。',
    goal: '在真实情景中综合运用 EXPLAIN、联合索引与 SQL 调优思路，做出正确的排查决策。',
    points: [
      '排查慢查询第一步是 EXPLAIN 看执行计划，而不是盲目加索引、删数据或改 LIMIT。',
      '给每一列都建索引会拖慢写入、浪费空间，应当只为关键查询的过滤、连接、排序列建索引。',
      '联合索引设计原则：等值条件列在前，范围与排序列在后，如 (status, pay_time)。',
      '优化后再用 EXPLAIN 验证扫描行数与执行计划变化。',
    ],
    question: '为什么联合索引把 status 放在 pay_time 前面，而不是反过来？',
    answer: '查询里 status 是等值条件、pay_time 是范围与排序条件；B+ 树先按最左列定位，等值列放最左可以直接缩小到一小段，再在这段内按 pay_time 排序与筛选，过滤和排序都能用上索引。',
    operation: '在第 1 轮点击 A / B / C 做选择：选 A 进入第 2 轮；第 2 轮选 B 触发通关横幅与彩带；选错查看底部反馈后可重新选择；点击「重新排查」从第 1 轮重来；点击右侧热点查看排查心法。',
    board: '板书：EXPLAIN 看计划 → 找瓶颈 → 联合索引 (等值列, 范围/排序列) → 再验证',
    transition: '排查思路走通了，最后一站前还有一次全班互动：第 29 页课堂投票与行动清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 课堂投票与行动清单
function buildVoteActionPage(): Page {
  const p = page('sql-p29', '课堂投票与行动清单', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const kickerN = kicker('sql-p29-kicker', '06 / 课堂投票 · VOTE & ACTION');
  const num = pageNum('sql-p29-num', '29');
  const title = pageTitle('sql-p29-title', '课堂投票与行动清单：下一步你最想练什么？');
  const lead = pageLead('sql-p29-lead', '先投票：选出你最想在课后加强的一项；再点「附议 +1」为行动选项加票，票数实时统计，最后查看投票结论。');

  const voteQuiz = quiz({
    id: 'sql-p29-vote',
    name: '课堂投票 · 课后加强项',
    x: 120,
    y: 246,
    width: 940,
    height: 500,
    prefix: '课堂投票 · 不计分',
    question: '课后你最想加强练习的是哪一项？',
    options: [
      { id: 'sql-p29-opt-a', text: '多表 JOIN 与复杂查询', correct: true },
      { id: 'sql-p29-opt-b', text: 'GROUP BY 与窗口函数', correct: false },
      { id: 'sql-p29-opt-c', text: '索引与慢查询调优', correct: false },
      { id: 'sql-p29-opt-d', text: 'SQL 刷题与面试题', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sql_vote',
    explanation: '投票没有对错：多表 JOIN 是本课难点，也是面试与工作的高频考点；其他选项同样重要，可以按自己的薄弱点安排课后练习。',
    correctText: '已记录：多表 JOIN +1。',
    wrongText: '已记录你的选择。',
    style: {
      questionColor: C.navy,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.lineSoft,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.emeraldDeep,
      correctColor: '#059669',
      wrongColor: '#E11D48',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右侧三个附议行动卡
  const motionSpecs = [
    { key: 'practice', title: '多表 JOIN', desc: 'JOIN 原理、LEFT JOIN 与多表连接', icon: 'link', color: C.emeraldDeep, bg: C.emeraldSoft, tone: 'emerald' as const, y: 246, voteVar: 'sql_vote_practice' },
    { key: 'biz', title: '索引调优', desc: 'EXPLAIN、联合索引与慢查询排查', icon: 'zap', color: C.amberDeep, bg: C.amberSoft, tone: 'amber' as const, y: 412, voteVar: 'sql_vote_biz' },
    { key: 'explain', title: '面试刷题', desc: '窗口函数、经典 SQL 面试题', icon: 'edit', color: C.cyanDeep, bg: C.cyanSoft, tone: 'cyan' as const, y: 578, voteVar: 'sql_vote_explain' },
  ];
  const motionCards = motionSpecs.map((m) => {
    const upBtn = chipBtn({
      id: `sql-p29-up-${m.key}`,
      name: `附议 +1 · ${m.title}`,
      label: '附议 +1',
      icon: 'plus',
      iconPosition: 'left',
      x: 500,
      y: 86,
      width: 176,
      height: 44,
      tone: m.tone,
      fontSize: 17,
    });
    interact(upBtn, 'click', [act.audio('sql-audio-click', false), act.addVar(m.voteVar, '1'), act.addVar('sql_vote_total', '1')]);
    clickPop(upBtn);
    return group(
      [
        lightCard(`sql-p29-card-${m.key}-bg`, 0, 0, 700, 150, { radius: 22 }),
        icon({ id: `sql-p29-card-${m.key}-icon`, name: `${m.title}图标`, x: 20, y: 20, width: 48, height: 48, icon: m.icon, color: m.color, strokeWidth: 2.1, background: { type: 'solid', color: m.bg }, radius: 14 }),
        t({ id: `sql-p29-card-${m.key}-title`, name: `${m.title}标题`, x: 84, y: 18, width: 400, height: 40, text: m.title, style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false } }),
        t({ id: `sql-p29-card-${m.key}-desc`, name: `${m.title}说明`, x: 84, y: 62, width: 400, height: 32, text: m.desc, style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
        t({ id: `sql-p29-count-${m.key}`, name: `${m.title}票数`, x: 500, y: 24, width: 176, height: 46, text: `{{${m.voteVar}}} 票`, style: { fontSize: 25, fontWeight: 800, color: m.color, align: 'right', valign: 'middle', wrap: false } }),
        upBtn,
      ],
      { id: `sql-p29-card-${m.key}`, name: `附议行动卡 · ${m.title}`, x: 1100, y: m.y, width: 700, height: 150 },
    );
  });

  // 课堂投票（不计分）：practice 清单中的节点

  // 左下计票板
  const boardIcon = icon({ id: 'sql-p29-board-icon', name: '计票板图标', x: 22, y: 16, width: 42, height: 42, icon: 'chartBar', color: C.emeraldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.emeraldSoft }, radius: 12 });
  const concludeBtn = chipBtn({ id: 'sql-p29-conclude', name: '查看投票结论按钮', label: '查看投票结论', icon: 'sparkles', iconPosition: 'left', x: 690, y: 94, width: 226, height: 46, tone: 'emerald', fontSize: 17 });
  const board = group(
    [
      lightCard('sql-p29-board-bg', 0, 0, 940, 170, { radius: 22 }),
      boardIcon,
      t({ id: 'sql-p29-board-title', name: '计票板标题', x: 74, y: 14, width: 460, height: 40, text: '附议计票板（实时统计）', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p29-votes-line', name: '附议票数动态行', x: 26, y: 58, width: 888, height: 32, text: '多表 JOIN：{{sql_vote_practice}} 票 ｜ 索引调优：{{sql_vote_biz}} 票 ｜ 面试刷题：{{sql_vote_explain}} 票', style: { fontSize: 18, fontWeight: 600, color: C.navy, valign: 'middle', wrap: false } }),
      t({ id: 'sql-p29-total', name: '附议合计', x: 26, y: 96, width: 360, height: 36, text: '附议合计：{{sql_vote_total}} 票', style: { fontSize: 20, fontWeight: 700, color: C.emeraldInk, valign: 'middle', wrap: false } }),
      concludeBtn,
      t({ id: 'sql-p29-myvote', name: '我的投票状态', x: 26, y: 134, width: 640, height: 28, text: "我的投票：{{sql_vote == 'correct' ? '已投票 · 多表 JOIN' : (sql_vote == 'wrong' ? '已投票 · 其他选项' : '尚未投票')}}", style: { fontSize: 15, fontWeight: 600, color: C.slateSoft, valign: 'middle', wrap: false } }),
    ],
    { id: 'sql-p29-board', name: '附议计票板', x: 120, y: 762, width: 940, height: 170 },
  );
  loop(boardIcon, 'breathe', 1000, 3000);

  // 右下：课后刷题清单（点击打卡）
  const actions = group(
    [
      lightCard('sql-p29-actions-bg', 0, 0, 700, 188, { radius: 22 }),
      icon({ id: 'sql-p29-actions-icon', name: '行动清单图标', x: 20, y: 18, width: 44, height: 44, icon: 'flag', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberSoft }, radius: 12 }),
      t({ id: 'sql-p29-actions-title', name: '行动清单标题', x: 78, y: 16, width: 340, height: 40, text: '课后刷题清单', style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({ id: 'sql-p29-actions-tip', name: '打卡提示', x: 430, y: 22, width: 250, height: 30, text: '点击卡片打卡', style: { fontSize: 14, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      t({ id: 'sql-p29-actions-l1', name: '行动一', x: 24, y: 60, width: 652, height: 28, text: '① 每天 1 题：把今天的 6 条示例 SQL 在本地数据库各跑一遍；', style: { fontSize: 15.5, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p29-actions-l2', name: '行动二', x: 24, y: 92, width: 652, height: 28, text: '② 每周 1 份日报：用自己的数据写一条 GROUP BY 汇总；', style: { fontSize: 15.5, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p29-actions-l3', name: '行动三', x: 24, y: 124, width: 652, height: 28, text: '③ 每次写完自查：WHERE / HAVING 位置、非聚合列、NULL 判断。', style: { fontSize: 15.5, fontWeight: 400, color: C.body, valign: 'middle' } }),
      t({ id: 'sql-p29-checked', name: '打卡成功文字', x: 24, y: 154, width: 652, height: 28, text: '✓ 已加入我的行动清单，下课就开始练！', visible: false, style: { fontSize: 16, fontWeight: 700, color: C.emeraldDeep, valign: 'middle' } }),
    ],
    { id: 'sql-p29-actions', name: '课后刷题清单卡', x: 1100, y: 744, width: 700, height: 188 },
  );
  interact(actions, 'click', [act.audio('sql-audio-click', false), act.toggle('sql-p29-checked', 'rise')]);
  clickPop(actions);

  const conclusion = bannerCard({
    id: 'sql-p29-conclusion',
    name: '投票结论横幅',
    x: 460,
    y: 384,
    w: 1000,
    h: 140,
    bg: '#E8F8EF',
    stroke: '#34D399',
    iconName: 'trophy',
    iconColor: '#FFFFFF',
    iconBg: '#059669',
    title: '投票结论：多表 JOIN 是全班最想加强的一项',
    body: '无论哪项领先，课后练习都按「看示例 → 手写一遍 → 讲给别人听」三步走；投票只是起点，行动才是答案。',
    titleColor: '#166534',
    bodyColor: '#1F5B3A',
    visible: false,
  });
  const sparkles = celebration('sql-p29-sparkles', '投票结论星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 44);

  const hs = hotspot({
    id: 'sql-p29-hs',
    name: '热点 · 怎么投票与附议',
    x: 1716,
    y: 136,
    width: 48,
    height: 48,
    label: '怎么投票与附议',
    labelColor: C.navy,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '左侧选择题是课堂投票（不计分），选完即记录；右侧三个行动选项的「附议 +1」可以多次点击，票数与附议合计实时更新；点「查看投票结论」看总结，点击行动清单卡片可打卡。',
  });

  const nav = navRow('sql-p29', 'sql-p28', 'sql-p30', { nextLabel: '下一站：课堂小结' });
  const footer = pageFooter('sql-p29-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 29 / 30 · 课堂投票与行动清单');

  interact(concludeBtn, 'click', [act.audio('sql-audio-success', false), act.show('sql-p29-conclusion', 'pop'), act.show('sql-p29-sparkles', 'none')]);
  clickPop(concludeBtn);

  interact(p, 'pageEnter', [
    act.setVar('sql_vote', ''),
    act.setVar('sql_vote_practice', '0'),
    act.setVar('sql_vote_biz', '0'),
    act.setVar('sql_vote_explain', '0'),
    act.setVar('sql_vote_total', '0'),
    act.hide('sql-p29-conclusion', 'none'),
    act.hide('sql-p29-sparkles', 'none'),
    act.hide('sql-p29-checked', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [voteQuiz, 'riseIn', 180],
    [motionCards[0], 'riseIn', 240],
    [motionCards[1], 'riseIn', 280],
    [motionCards[2], 'riseIn', 320],
    [actions, 'riseIn', 360],
    [board, 'riseIn', 300],
    [hs, 'zoomIn', 400],
    [nav[0], 'riseIn', 640],
    [nav[1], 'riseIn', 670],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 690],
  ]);

  add(p, kickerN, num, title, lead, voteQuiz, ...motionCards, actions, board, hs, conclusion, sparkles, nav[0], nav[1], footer);

  richNotes(p, {
    minutes: 2,
    script:
      '第 29 页是课堂投票与行动清单。先请每位同学在左边投票：课后你最想加强练习的是哪一项？A 多表 JOIN 与复杂查询、B GROUP BY 与窗口函数、C 索引与慢查询调优、D SQL 刷题与面试题。这道题不计分，选完就会记录在你的投票状态里。接着看右边三张行动卡：多表 JOIN、索引调优、面试刷题，每张卡上都有「附议 +1」按钮，可以多次点击，票数会实时累加；左下角的计票板同步显示三个选项的票数、附议合计，以及你的投票状态。最后点「查看投票结论」，一起读一读结论与课后练习方法。别忘了点击右下角的课后刷题清单卡片打卡：每天 1 题、每周 1 份日报、每次写完做三项自查。',
    goal: '用投票表达学习需求，用附议计票体验实时统计，并把课程收获落实到课后刷题清单。',
    points: [
      '课堂投票不计分、无对错，选择后立即记录在「我的投票」中。',
      '附议 +1 可多次点击，票数与合计实时计算，相当于最朴素的分组计数。',
      '查看投票结论，了解「看示例 → 手写一遍 → 讲给别人听」的练习方法。',
      '课后刷题清单：每天 1 题、每周 1 份日报、每次写完三项自查。',
    ],
    question: '如果把「附议计票板」做成数据库表，SQL 怎么写才能得到每个选项的票数？',
    answer: '建一张 votes(option_name) 表，每点一次附议插入一行；统计时 SELECT option_name, COUNT(*) AS votes FROM votes GROUP BY option_name ORDER BY votes DESC; 这正是本课学过的分组聚合。',
    operation: '在左侧选择题中选择一项完成投票；点击右侧三张卡片的「附议 +1」累加票数；点击「查看投票结论」弹出结论横幅与星光；点击「课后刷题清单」卡片打卡；点击右上角热点查看玩法。',
    board: '板书：SELECT option_name, COUNT(*) AS votes FROM votes GROUP BY option_name ORDER BY votes DESC;',
    transition: '投票结束，最后用 2 分钟做课堂小结：回顾六章地图、领取结业徽章，并选择你的下一步。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结与下一步
function buildSummaryPage(): Page {
  const p = page('sql-p30', '课堂小结与下一步', { type: 'gradient', color: C.navy, color2: '#12304A', angle: 140 });

  // 背景光晕（循环动画，位于眉标之前且 delay 为 0）
  const glowA = shape('ellipse', { id: 'sql-p30-glow-a', name: '左侧绿色光晕', x: 40, y: 30, width: 640, height: 640, fill: { type: 'solid', color: C.emerald, opacity: 0.1 } });
  const glowB = shape('ellipse', { id: 'sql-p30-glow-b', name: '右下青色光晕', x: 1240, y: 440, width: 620, height: 620, fill: { type: 'solid', color: C.cyan, opacity: 0.08 } });
  loop(glowA, 'pulseLoop', 0, 6400);
  loop(glowB, 'pulseLoop', 0, 7200);

  const kickerN = kicker('sql-p30-kicker', 'SUMMARY / 结业认证 · WRAP-UP', C.emerald);
  const num = pageNum('sql-p30-num', '30', C.onDarkMuted);
  const title = pageTitle('sql-p30-title', '课堂小结：从 SELECT 到 JOIN 的六步地图', C.onDark, 48);
  const lead = pageLead('sql-p30-lead', '30 页、六章、10 多个互动关卡：把今天学到的串成一张地图，带走三句口诀与一份行动清单。', C.onDarkSoft);

  // 六章回顾卡（3×2）
  const recapSpecs = [
    { no: '01', icon: 'database', title: '起步：读懂一张表', desc: '表 / 行 / 列 / 主键；SELECT、FROM、WHERE 基本写法。' },
    { no: '02', icon: 'list', title: '排序与截取', desc: 'ORDER BY 升降序、LIMIT 取前 N 行与子句书写顺序。' },
    { no: '03', icon: 'chartBar', title: '聚合与分组', desc: 'COUNT / SUM / AVG、GROUP BY 分组、HAVING 过滤组。' },
    { no: '04', icon: 'link', title: '多表连接', desc: 'JOIN 与 ON 条件、INNER / LEFT JOIN 的区别。' },
    { no: '05', icon: 'zap', title: '实战与调优', desc: '电商销售日报、索引与全表扫描、4 条常见错误。' },
    { no: '06', icon: 'trophy', title: '综合闯关', desc: '慢查询情景决策、课堂投票与课后刷题清单。' },
  ];
  const recapCards = recapSpecs.map((item, i) => {
    const card = group(
      [
        shape('roundRect', {
          id: `sql-p30-recap-${i + 1}-bg`,
          name: '回顾卡底板',
          x: 0,
          y: 0,
          width: 540,
          height: 136,
          radius: 20,
          fill: { type: 'linear', color: C.cardDark, color2: C.cardDark2, angle: 145, opacity: 1 },
          stroke: { color: '#2B4468', width: 1.5 },
          shadow: darkShadow,
        }),
        t({ id: `sql-p30-recap-${i + 1}-no`, name: '回顾章节号', x: 410, y: 14, width: 112, height: 42, text: item.no, style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 800, color: '#2F4A70', align: 'right', valign: 'middle', wrap: false } }),
        icon({ id: `sql-p30-recap-${i + 1}-icon`, name: '回顾卡图标', x: 20, y: 18, width: 44, height: 44, icon: item.icon, color: C.emerald, strokeWidth: 2.1, background: { type: 'solid', color: '#1B3352' }, radius: 13 }),
        t({ id: `sql-p30-recap-${i + 1}-title`, name: '回顾卡标题', x: 78, y: 16, width: 330, height: 42, text: item.title, style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
        t({ id: `sql-p30-recap-${i + 1}-desc`, name: '回顾卡说明', x: 24, y: 70, width: 492, height: 54, text: item.desc, style: { fontSize: 16, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.45, wrap: true } }),
      ],
      { id: `sql-p30-recap-${i + 1}`, name: `章节回顾卡 ${item.no}`, x: 120 + (i % 3) * 560, y: 250 + Math.floor(i / 3) * 148, width: 540, height: 136 },
    );
    interact(card, 'click', [act.audio('sql-audio-click', false)]);
    clickPop(card);
    return card;
  });

  // 三句口诀卡
  const mnIcon = icon({ id: 'sql-p30-mn-icon', name: '口诀图标', x: 20, y: 18, width: 44, height: 44, icon: 'book', color: C.emerald, strokeWidth: 2.1, background: { type: 'solid', color: '#1B3352' }, radius: 13 });
  const mnemonics = group(
    [
      darkCard('sql-p30-mn-bg', 0, 0, 800, 202, { radius: 24 }),
      mnIcon,
      t({ id: 'sql-p30-mn-title', name: '口诀标题', x: 78, y: 16, width: 520, height: 40, text: '带走三句口诀', style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'sql-p30-mn-l1', name: '口诀一', x: 24, y: 66, width: 752, height: 30, text: '① 顺序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT；', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } }),
      t({ id: 'sql-p30-mn-l2', name: '口诀二', x: 24, y: 104, width: 752, height: 30, text: '② 过滤：WHERE 滤行、HAVING 滤组，判断 NULL 用 IS NULL；', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } }),
      t({ id: 'sql-p30-mn-l3', name: '口诀三', x: 24, y: 142, width: 752, height: 30, text: '③ 连接：JOIN 看 ON，主键 = 外键；LEFT JOIN 保留左表全部行。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } }),
    ],
    { id: 'sql-p30-mnemonics', name: '三句口诀卡', x: 120, y: 556, width: 800, height: 202 },
  );
  loop(mnIcon, 'breathe', 1000, 3000);

  // 结业认证卡
  const badgeBtn = chipBtn({ id: 'sql-p30-badge-btn', name: '领取结业徽章按钮', label: '领取结业徽章', icon: 'trophy', iconPosition: 'left', x: 610, y: 60, width: 228, height: 48, tone: 'amber', fontSize: 18 });
  const cert = group(
    [
      darkCard('sql-p30-cert-bg', 0, 0, 860, 202, { radius: 24 }),
      icon({ id: 'sql-p30-cert-icon', name: '结业认证图标', x: 20, y: 18, width: 44, height: 44, icon: 'graduationCap', color: C.emerald, strokeWidth: 2.1, background: { type: 'solid', color: '#1B3352' }, radius: 13 }),
      t({ id: 'sql-p30-cert-title', name: '结业认证标题', x: 78, y: 16, width: 560, height: 40, text: '结业认证 · 本课进度 100%', style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      progress({ id: 'sql-p30-progress', name: '课程完成进度条', x: 24, y: 70, width: 560, height: 22, value: 100, orientation: 'horizontal', trackColor: '#243B58', fillColor: C.emeraldDeep, fillColor2: C.emeraldLine, radius: 11, showLabel: false }),
      badgeBtn,
      t({ id: 'sql-p30-badge-msg', name: '结业徽章解锁文字（初始隐藏）', x: 24, y: 112, width: 812, height: 38, text: '✓ 已解锁「SQL 查询达人」结业徽章 · 本课共 30 页，大约 60 分钟，六章全部完成！', visible: false, background: { type: 'solid', color: C.emeraldSoft }, radius: 12, padding: 4, style: { fontSize: 16, fontWeight: 700, color: C.emeraldInk, align: 'center', valign: 'middle' } }),
      t({ id: 'sql-p30-next', name: '下一步建议', x: 24, y: 158, width: 812, height: 28, text: '下一步：把示例 SQL 在本地数据库跑一遍，再挑战一道多表 JOIN 面试题。', style: { fontSize: 15, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' } }),
    ],
    { id: 'sql-p30-cert', name: '结业认证卡', x: 940, y: 556, width: 860, height: 202 },
  );
  interact(badgeBtn, 'click', [act.audio('sql-audio-success', false), act.show('sql-p30-badge-msg', 'pop'), act.show('sql-p30-confetti', 'none'), act.show('sql-p30-sparkles', 'none')]);
  clickPop(badgeBtn);

  // 底部操作
  const ctaLearn = emeraldBtn({ id: 'sql-p30-cta-learn', name: '再学一遍按钮', label: '再学一遍', icon: 'refresh', iconPosition: 'left', x: 120, y: 800, width: 240, height: 56, fontSize: 20 });
  const ctaCover = darkGhostBtn({ id: 'sql-p30-cta-cover', name: '回到封面按钮', label: '回到封面', icon: 'home', iconPosition: 'left', x: 380, y: 800, width: 200, height: 56, fontSize: 19 });
  const ctaRestart = darkGhostBtn({ id: 'sql-p30-cta-restart', name: '重新开始放映按钮', label: '重新开始放映', icon: 'play', iconPosition: 'left', x: 600, y: 800, width: 250, height: 56, fontSize: 19 });
  interact(ctaLearn, 'click', [act.audio('sql-audio-click', false), act.goto('sql-p2')]);
  interact(ctaCover, 'click', [act.audio('sql-audio-click', false), act.goto('sql-p1')]);
  interact(ctaRestart, 'click', [act.audio('sql-audio-click', false), act.restart()]);
  clickPop(ctaLearn);
  clickPop(ctaCover);
  clickPop(ctaRestart);

  const hint = t({
    id: 'sql-p30-hint',
    name: '结束页操作提示',
    x: 880,
    y: 796,
    width: 730,
    height: 66,
    text: '课程结束会自动淡出并生成本次学习结果；点击下方按钮可再学一遍或回到封面，按 F 可切换全屏。',
    style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const hs = hotspot({
    id: 'sql-p30-hs',
    name: '热点 · 下一步怎么练',
    x: 1752,
    y: 804,
    width: 48,
    height: 48,
    label: '下一步怎么练',
    labelColor: C.onDark,
    labelPosition: 'left',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '把今天的 6 条示例 SQL 在自己的数据库里跑一遍；每天 1 题、每周 1 份日报；每次写完做三项自查：WHERE / HAVING 位置、非聚合列、NULL 判断。',
  });

  const confetti = celebration('sql-p30-confetti', '结业彩带', 'confetti', [C.emerald, C.amber, C.cyan, C.rose, '#FFFFFF'], 56);
  const sparkles = celebration('sql-p30-sparkles', '结业星光', 'sparkles', [C.emerald, C.amber, C.cyan, '#FFFFFF'], 44);
  const footer = pageFooter('sql-p30-footer', 'SQL 查询入门：从 SELECT 到 JOIN · 30 / 30 · 课堂小结与下一步', true);

  interact(p, 'pageEnter', [act.hide('sql-p30-badge-msg', 'none'), act.hide('sql-p30-confetti', 'none'), act.hide('sql-p30-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter([
    [kickerN, 'slideInLeft', 0],
    [title, 'riseIn', 60],
    [lead, 'riseIn', 120],
    [recapCards[0], 'riseIn', 160],
    [recapCards[1], 'riseIn', 190],
    [recapCards[2], 'riseIn', 220],
    [recapCards[3], 'riseIn', 250],
    [recapCards[4], 'riseIn', 280],
    [recapCards[5], 'riseIn', 310],
    [mnemonics, 'riseIn', 360],
    [cert, 'riseIn', 400],
    [ctaLearn, 'riseIn', 460],
    [ctaCover, 'riseIn', 490],
    [ctaRestart, 'riseIn', 520],
    [hs, 'zoomIn', 540],
    [hint, 'fadeIn', 550],
    [num, 'fadeIn', 100],
    [footer, 'fadeIn', 680],
  ]);

  add(p, glowA, glowB, kickerN, num, title, lead, ...recapCards, mnemonics, cert, ctaLearn, ctaCover, ctaRestart, hint, hs, confetti, sparkles, footer);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，30 页的「SQL 查询入门：从 SELECT 到 JOIN」到这里就全部结束了。先用一张六步地图把知识串起来：01 起步，认识表、行、列、主键和第一条 SELECT；02 排序与截取，ORDER BY 与 LIMIT，以及子句的书写顺序；03 聚合与分组，COUNT / SUM / AVG、GROUP BY 与 HAVING；04 多表连接，JOIN、ON 与 INNER / LEFT JOIN；05 实战与调优，电商日报、索引与 4 条常见错误；06 综合闯关，情景决策、课堂投票与行动清单。请带走三句口诀：顺序是 FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT；WHERE 滤行、HAVING 滤组、NULL 用 IS；JOIN 看 ON。最后点击「领取结业徽章」，为今天的学习盖章；可以选择「再学一遍」回到第 2 页，或「回到封面」「重新开始放映」。',
    goal: '回顾六章知识地图与三句核心口诀，完成结业徽章领取与下一步学习规划。',
    points: [
      '六章地图：起步 → 排序与截取 → 聚合与分组 → 多表连接 → 实战与调优 → 综合闯关。',
      '三句口诀：执行顺序、WHERE 与 HAVING 的区别、JOIN 的 ON 条件。',
      '本课共 30 页，大约 60 分钟；8 个互动玩法与多道计分题帮助巩固。',
      '下一步：本地跑示例 SQL，每天 1 题、每周 1 份日报、写完做三项自查。',
    ],
    question: '用一句话总结：学完这 30 页，你现在能独立完成哪一类任务？',
    answer: '能从业务问题出发写出一条包含 WHERE、GROUP BY、HAVING、ORDER BY、LIMIT 甚至 LEFT JOIN 的查询，并用 EXPLAIN 与索引意识检查它是否足够快。',
    operation: '点击六张回顾卡可听到提示音；点击「领取结业徽章」解锁徽章文字与结业彩带；点击「再学一遍」回到第 2 页、「回到封面」回到第 1 页、「重新开始放映」从头开始；按 F 切换全屏。',
    board: '板书：六章地图 + 三句口诀 + 行动清单（每天 1 题 · 每周 1 份日报 · 每次三项自查）',
    transition: '课程到此结束。点击「领取结业徽章」或「再学一遍」，把今天学到的带到下一次练习里。',
  });
  return p;
}

// ---------------------------------------------------------------- 模板导出
/** 创建「SQL 查询入门：从 SELECT 到 JOIN」模板项目（30 页 · 约 60 分钟 · 6 章） */
export function createSqlQueriesTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildChapter1Page(),
    buildTablesPage(),
    buildSelectPage(),
    buildWherePage(),
    buildQuickQuizPage(),
    buildChapter2Page(),
    buildOrderLimitPage(),
    buildClauseSortPage(),
    buildMoleCountPage(),
    buildCompleteSqlPage(),
    buildChapter3Page(),
    buildAggregatePage(),
    buildGroupSortPage(),
    buildMemoryFlipPage(),
    buildHavingPage(),
    buildChapter4Page(),
    buildJoinIntroPage(),
    buildJoinMatchPage(),
    buildExecOrderPage(),
    buildJoinPracticePage(),
    buildChapter5Page(),
    buildDailyReportPage(),
    buildIndexPage(),
    buildBugHuntPage(),
    buildSpeedRoundPage(),
    buildChapter6Page(),
    buildScenarioPage(),
    buildVoteActionPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: 'SQL 查询入门：从 SELECT 到 JOIN',
    description:
      '面向数据素养与数据库入门课堂的 30 页互动课件（约 60 分钟）：六章进阶——起步（表 / 行 / 列 / 主键与 SELECT / FROM / WHERE）、排序与截取（ORDER BY / LIMIT / 子句顺序）、聚合与分组（聚合函数 / GROUP BY / 记忆翻牌 / HAVING 与执行顺序）、多表连接（JOIN / ON / 连线配对 / 执行顺序连点 / LEFT JOIN 实战）、实战与调优（电商销售日报 / 索引与性能 / 找错挑战 / 限时抢答）与综合闯关（慢查询情景决策 / 课堂投票 / 结业小结）。覆盖打地鼠计数、子句拖拽排序、分组归类计数、术语记忆翻牌、JOIN 连线配对、执行顺序连点、找错挑战、限时抢答、情景分支决策与实时计票等玩法。',
    templateId: 'sql-queries',
    pages,
    variables: vars(
      ['sql_sound', 'off'],
      ['sql_where_op', ''],
      ['sql_q_p3', ''],
      ['sql_q_p5', ''],
      ['sql_q_p6a', ''],
      ['sql_q_p6b', ''],
      ['sql_sort_dir', 'DESC 降序'],
      ['sql_limit', '3'],
      ['sql_sort_clause', ''],
      ['sql_mole_hits', '0'],
      ['sql_blank_select', ''],
      ['sql_q_p13', ''],
      ['sql_g_east', '0'],
      ['sql_g_east_amt', '0'],
      ['sql_g_north', '0'],
      ['sql_g_north_amt', '0'],
      ['sql_g_south', '0'],
      ['sql_g_south_amt', '0'],
      ['sql_g_done', '0'],
      ['sql_flip_1', ''],
      ['sql_flip_2', ''],
      ['sql_flip_3', ''],
      ['sql_flip_4', ''],
      ['sql_flip_5', ''],
      ['sql_flip_6', ''],
      ['sql_flipped', '0'],
      ['sql_exec_step', '0'],
      ['sql_blank_having', ''],
      ['sql_q_p16', ''],
      ['sql_match_join', ''],
      ['sql_order_step', '0'],
      ['sql_order_msg', '请先想一想：第一步执行的是谁？'],
      ['sql_rows', '50'],
      ['sql_blank_join', ''],
      ['sql_q_p21', ''],
      ['sql_q_p26', ''],
      ['sql_blank_p26', ''],
      ['sql_bug_found', '0'],
      ['sql_bug_1', ''],
      ['sql_bug_2', ''],
      ['sql_bug_3', ''],
      ['sql_bug_4', ''],
      ['sql_p28_msg', '请选择一个选项开始排查。'],
      ['sql_vote', ''],
      ['sql_vote_practice', '0'],
      ['sql_vote_biz', '0'],
      ['sql_vote_explain', '0'],
      ['sql_vote_total', '0'],
    ),
    assets: buildSqlAssets(),
  });

  return applyTemplateGameFeel(project, {
    theme: 'tech',
    badges: [
      badge('badge-sql-select', '查询新秀', '连续 2 题首次作答正确', 'database', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-sql-where', '筛选达人', '4 题以上首答正确率 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 4 }),
      badge('badge-sql-agg', '聚合高手', '3 题无提示全对', 'chartBar', { kind: 'noHintPerfect', minQuestions: 3 }),
      badge('badge-sql-join', '连接大师', '经验等级达到 Lv.3', 'link', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-sql-combo', '连击新星', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-sql-score', 'SQL 得分王', '累计表现分达到 700', 'star', { kind: 'scoreAtLeast', points: 700 }),
      badge('badge-sql-recover', '错题修复师', '答错后重试答对 1 题', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('badge-sql-master', 'SQL 通关者', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-sql-1', '认识数据表', 'sql-p3'),
      pathNode('lp-sql-2', '条件筛选', 'sql-p5'),
      pathNode('lp-sql-3', '排序截取', 'sql-p8'),
      pathNode('lp-sql-4', '聚合分组', 'sql-p13'),
      pathNode('lp-sql-5', '多表连接', 'sql-p18'),
      pathNode('lp-sql-6', '实战调优', 'sql-p24'),
      pathNode('lp-sql-7', '综合闯关', 'sql-p28'),
    ],
    chapters: {
      'sql-p2': { index: '01', total: '06', title: '起步：读懂一张表', subtitle: '认识表、行、列与第一条 SELECT' },
      'sql-p7': { index: '02', total: '06', title: '排序与截取', subtitle: 'ORDER BY、LIMIT 与子句书写顺序' },
      'sql-p12': { index: '03', total: '06', title: '聚合与分组', subtitle: '聚合函数、GROUP BY 与 HAVING' },
      'sql-p17': { index: '04', total: '06', title: '多表连接', subtitle: 'JOIN、ON 与主外键的牵手' },
      'sql-p22': { index: '05', total: '06', title: '实战与调优', subtitle: '从业务问题到可运行的查询与索引思维' },
      'sql-p27': { index: '06', total: '06', title: '综合闯关', subtitle: '情景决策、课堂投票与收官行动清单' },
    },
    transitions: {
      'sql-p3': 'slideLeft',
      'sql-p4': 'slideUp',
      'sql-p5': 'slideRight',
      'sql-p6': 'zoom',
      'sql-p8': 'slideLeft',
      'sql-p9': 'flip',
      'sql-p10': 'push',
      'sql-p11': 'slideDown',
      'sql-p13': 'slideLeft',
      'sql-p14': 'cube',
      'sql-p15': 'circle',
      'sql-p16': 'slideUp',
      'sql-p18': 'wipe',
      'sql-p19': 'blinds',
      'sql-p20': 'flip',
      'sql-p21': 'slideRight',
      'sql-p23': 'slideLeft',
      'sql-p24': 'zoom',
      'sql-p25': 'push',
      'sql-p26': 'slideDown',
      'sql-p28': 'circle',
      'sql-p29': 'slideUp',
    },
    defaultTransition: 'slideLeft',
    goalCard: {
      title: '目标：写出一条能跑的 SQL 查询',
      points: ['读懂表结构与查询执行顺序', '会写 SELECT / WHERE / ORDER BY', '完成练习并通关 8 道题'],
      minutes: 60,
      rewardPreview: '解锁「SQL 查询达人」结业徽章',
    },
    hook: { text: '一条查询，如何从 10 万行里找出答案？', x: 1080, y: 946, width: 720, height: 56, fill: C.emerald, color: C.navy },
    practice: ['sql-p29-vote'],
  });
}

