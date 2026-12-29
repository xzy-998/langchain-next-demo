/**
 * 内置模板：合同风险审查：签字前的关键一关
 * 商业法务互动实战课（共 30 页，1920×1080），靛蓝 × 玫粉「合同审查台」视觉：
 * 深靛蓝封面 / 章节 / 小结，淡紫纸色内容页，玫粉强调色与琥珀风险色点缀。
 *
 * 页面结构（30 页，每页约 2 分钟，合计约 60 分钟）：
 * 01 封面：主视觉、开始按钮、全屏 / 提示音；
 * 02 第 1 站 · 审查地图（章节）：学习目标与议程；
 * 03 合同审查全景：三道防线 SVG + 五步流程步骤条；
 * 04 主体资格审查：四标签页 + 计分选择题 + 签约材料清单；
 * 05 第 2 站 · 条款攻防（章节）；
 * 06 合同必备条款九宫格：表格 + 进度条 + 三个热点；
 * 07 合同风险数据看板：柱状图 + 环形图 + 可切换洞察卡；
 * 08 风险条款分拣台（玩法）：逐条判断红线 / 绿线；
 * 09 条款改写前后翻牌（玩法）：6 张翻转卡 + 60 秒计时；
 * 10 违约金计算打地鼠（玩法）：算术结果对应敲击只数；
 * 11 审查流程七步连点（玩法）：按顺序点击流程卡片；
 * 12 合同样例找错：代码块条款节选 + 热点批注 + 计分选择题；
 * 13 法律术语连线配对：计分连线 + 两张术语翻转卡；
 * 14 第 3 站 · 情景谈判（章节）；
 * 15 情景决策：先货后款签不签（玩法）：两步分支决策；
 * 16 谈判优先级投票（玩法）：四项实时计票 + 洞察卡；
 * 17 风险条款与应对策略连线：计分连线 + 45 秒计时 + 三张原则卡；
 * 18 谈判四步与让步底线：竖向步骤条 + 让步幅度滑块；
 * 19 第 4 站 · 量化与合规（章节）；
 * 20 违约金与赔偿金计算：比例滑块 + 柱状图 + 计分填空题；
 * 21 审查清单勾选挑战（玩法）：六项勾选 + 进度反馈 + 通关横幅；
 * 22 数据合规与知识产权：四标签页 + 计分选择题；
 * 23 快问快答：合同红线 60 秒（玩法）：4 张判断题卡 + 倒计时；
 * 24 第 5 站 · 行业模板（章节）；
 * 25 行业合同模板速查表：六行业对比表 + 行业提示切换；
 * 26 模板选用与定制流程：计分排序 + JSON 配置清单代码块；
 * 27 行业风险雷达：雷达图 + 投票练习题（练习，不计分）；
 * 28 第 6 站 · 实战验收（章节）；
 * 29 限时闯关：签字前的四道闸门（玩法）：逐闸解锁 + 90 秒计时；
 * 30 课堂小结：总结卡片、三句口诀、进度条与彩带庆祝。
 *
 * 使用的 21 种节点类型：text、shape、image、icon、button、chart、table、progress、hotspot、
 * flipCard、quizChoice、tabs、timer、effect、group、stepper、slider、codeBlock、fillBlank、sortable、matching。
 * 动态文本使用 {{变量}} 与三元表达式；交互使用 branch / wait / show / hide / playAnimation / setVariable / gotoPage 等。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  AnimationClip,
  Asset,
  ButtonHoverEffect,
  ButtonNode,
  GroupNode,
  Page,
  Project,
  SceneNode,
  TextNode,
} from '@/shared/types';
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

// ================================================================ 模板配色与通用常量

/** 合同审查台配色：深靛蓝主色、玫粉辅色、琥珀风险色、淡紫纸色内容页 */
const C = {
  indigo: '#312E81',
  indigoDeep: '#1E1B4B',
  indigoSoft: '#4338CA',
  indigoMid: '#4B45A8',
  indigoTint: '#EEEDFB',
  indigoLine: '#C9C5EC',
  pink: '#F472B6',
  pinkDeep: '#DB2777',
  pinkSoft: '#FCE7F3',
  pinkLine: '#F9A8D4',
  gold: '#FBBF24',
  goldDeep: '#B45309',
  goldSoft: '#FEF3C7',
  ok: '#0F9D76',
  okSoft: '#DCF7EE',
  danger: '#E11D48',
  dangerSoft: '#FFE4E9',
  paper: '#F7F6FD',
  paper2: '#ECE9FA',
  cream: '#FEFCFF',
  ink: '#17153A',
  body: '#3B3A5C',
  muted: '#6B6A8F',
  rule: '#DEDCF0',
  track: '#E4E2F5',
  onDark: '#F8F7FF',
  onDarkSoft: '#C9C6F0',
  onDarkMuted: '#A5A1DA',
  darkCard: '#3A3585',
  darkCardSoft: '#2C2870',
  darkLine: '#6E67C8',
  deepFooter: '#8C88C9',
} as const;

/** 内容页卡片柔和投影 */
const cardShadow = { enabled: true, color: '#312E81', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.12 };
/** 深色页卡片投影 */
const darkShadow = { enabled: true, color: '#0B0828', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.34 };

/** 统一的内容页 / 玩法页 / 深色页渐变背景 */
const LIGHT_BG = { type: 'gradient' as const, color: '#F7F6FD', color2: '#ECE9FA', angle: 160 };
const GAME_BG = { type: 'gradient' as const, color: '#F4F2FE', color2: '#E5E1FB', angle: 160 };
const DARK_BG = { type: 'gradient' as const, color: '#1B1846', color2: '#3A2E92', angle: 135 };
const CHAPTER_BG = { type: 'gradient' as const, color: '#1E1B4B', color2: '#312E81', angle: 135 };

// ---------------------------------------------------------------- 基础文本 / 按钮 / 动画助手

/** 右上角页码角标（统一 30 页分母） */
function pn(id: string, index: number, color: string = C.muted): TextNode {
  return t({
    id,
    x: 1620,
    y: 102,
    width: 180,
    height: 36,
    text: `${String(index).padStart(2, '0')} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页左侧栏目眉标 */
function kick(id: string, text: string): TextNode {
  return t({
    id,
    x: 120,
    y: 96,
    width: 1040,
    height: 40,
    text,
    style: { fontSize: 22, fontWeight: 600, color: C.indigoSoft, letterSpacing: 4, valign: 'middle' },
  });
}

/** 深色章节页眉标 */
function chKick(id: string, text: string): TextNode {
  return t({
    id,
    x: 120,
    y: 136,
    width: 820,
    height: 44,
    text,
    style: { fontSize: 24, fontWeight: 600, color: C.pink, letterSpacing: 5, valign: 'middle' },
  });
}

/** 内容页主标题 */
function headTitle(id: string, text: string, width = 1420): TextNode {
  return t({
    id,
    x: 120,
    y: 140,
    width,
    height: 84,
    text,
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.indigo, lineHeight: 1.25 },
  });
}

/** 内容页副标题（一行导语） */
function headSub(id: string, text: string, width = 1620): TextNode {
  return t({
    id,
    x: 120,
    y: 226,
    width,
    height: 38,
    text,
    style: { fontSize: 21, fontWeight: 400, color: '#4B4A70', valign: 'middle' },
  });
}

/** 统一页脚（带页码与栏目名） */
function ft(id: string, index: number, label: string): TextNode {
  return t({
    id,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `合同风险审查：签字前的关键一关 · ${String(index).padStart(2, '0')} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 深色页页脚 */
function darkFt(id: string, index: number, label: string): TextNode {
  return t({
    id,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `合同风险审查：签字前的关键一关 · ${String(index).padStart(2, '0')} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 400, color: C.deepFooter, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

type BtnKind = 'primary' | 'accent' | 'ghost' | 'dark' | 'soft' | 'danger' | 'ok';

interface BtnSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  kind?: BtnKind;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fontSize?: number;
  hoverEffect?: ButtonHoverEffect;
  paddingX?: number;
}

const BTN_PALETTE: Record<BtnKind, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
  primary: { background: C.indigo, hoverBackground: '#4338CA', textColor: C.onDark, borderColor: C.indigo, borderWidth: 0 },
  accent: { background: C.pink, hoverBackground: '#F9A8D4', textColor: '#231948', borderColor: C.pink, borderWidth: 0 },
  ghost: { background: C.cream, hoverBackground: '#EFEDFC', textColor: C.indigo, borderColor: C.indigoLine, borderWidth: 2 },
  dark: { background: C.darkCard, hoverBackground: '#4A44A0', textColor: C.onDark, borderColor: C.darkLine, borderWidth: 2 },
  soft: { background: C.indigoTint, hoverBackground: '#E0DDF8', textColor: C.indigo, borderColor: C.indigoLine, borderWidth: 2 },
  danger: { background: C.danger, hoverBackground: '#F43F5E', textColor: '#FFF5F7', borderColor: C.danger, borderWidth: 0 },
  ok: { background: C.ok, hoverBackground: '#16B98C', textColor: '#F3FFFB', borderColor: C.ok, borderWidth: 0 },
};

/** 统一按钮工厂：按语义配色、圆角胶囊、上浮悬停 */
function mkBtn(spec: BtnSpec): ButtonNode {
  const height = spec.height ?? 56;
  const kind = spec.kind ?? 'primary';
  return btn({
    id: spec.id,
    name: `按钮 · ${spec.label}`,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    label: spec.label,
    icon: spec.icon ?? '',
    iconPosition: spec.iconPosition ?? 'left',
    hoverEffect: spec.hoverEffect ?? 'lift',
    style: {
      ...BTN_PALETTE[kind],
      fontSize: spec.fontSize ?? 22,
      fontWeight: 700,
      radius: Math.round(height / 2),
      paddingX: spec.paddingX ?? 22,
    },
  });
}

/** 按压缩放手动片段：配合 pressDown / pressUp 形成按压反馈 */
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
    { time: 1, props: { scaleX: 0.94, scaleY: 0.94, brightness: 1.16 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 错误摇晃手动片段：判断错误时播放 */
function shakeClip(node: SceneNode, name = '错误摇晃'): AnimationClip {
  const clip = createBlankClip();
  clip.name = name;
  clip.trigger = 'manual';
  clip.startMode = 'delay';
  clip.delay = 0;
  clip.duration = 440;
  clip.easing = 'easeOutQuad';
  clip.repeat = 0;
  clip.yoyo = false;
  clip.keyframes = [
    { time: 0, props: { x: 0 } },
    { time: 0.18, props: { x: -14 } },
    { time: 0.38, props: { x: 12 } },
    { time: 0.58, props: { x: -8 } },
    { time: 0.78, props: { x: 5 } },
    { time: 1, props: { x: 0 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 底部导航：上一页 + 继续下一页（统一位置与交互） */
function nav(
  prefix: string,
  nextLabel: string,
  nextPageId: string,
  opts: { y?: number; ctaWidth?: number; prevWidth?: number } = {},
): { prev: ButtonNode; cta: ButtonNode } {
  const y = opts.y ?? 912;
  const prev = mkBtn({
    id: `${prefix}-prev`,
    label: '上一页',
    x: 120,
    y,
    width: opts.prevWidth ?? 148,
    height: 56,
    kind: 'ghost',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 20,
  });
  interact(prev, 'click', [act.prev()]);
  const cta = mkBtn({
    id: `${prefix}-cta`,
    label: nextLabel,
    x: 284,
    y,
    width: opts.ctaWidth ?? 400,
    height: 56,
    kind: 'primary',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 22,
  });
  interact(cta, 'click', [act.goto(nextPageId)]);
  return { prev, cta };
}

/** 弹窗横幅三种语义色：通关绿、警示琥珀、玫粉强调、靛蓝说明 */
type BannerTone = 'ok' | 'warn' | 'pink' | 'indigo';

const BANNER_TONES: Record<BannerTone, { bg: string; stroke: string; accent: string; title: string; body: string; tint: string }> = {
  ok: { bg: '#EDFBF5', stroke: '#5ED3A8', accent: C.ok, title: '#0B6E52', body: '#1F5B4A', tint: '#D8F6EA' },
  warn: { bg: '#FFF8E8', stroke: '#F5C268', accent: C.goldDeep, title: '#8A4B0B', body: '#6B4A1D', tint: '#FBEBC8' },
  pink: { bg: '#FDF0F7', stroke: C.pinkLine, accent: C.pinkDeep, title: '#9D174D', body: '#7A2B58', tint: '#FBD9EA' },
  indigo: { bg: '#F0EFFE', stroke: '#A5A0E8', accent: C.indigoSoft, title: '#25226E', body: '#3B3A6B', tint: '#DFDCFA' },
};

/** 初始隐藏的结果横幅：图标 + 标题 + 正文，由交互或分支显示 */
function banner(input: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  icon: string;
  title: string;
  body: string;
  tone?: BannerTone;
}): GroupNode {
  const tone = BANNER_TONES[input.tone ?? 'ok'];
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 26,
        fill: { type: 'solid', color: tone.bg },
        stroke: { color: tone.stroke, width: 2.5 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        x: 22,
        y: Math.round(input.height / 2) - 26,
        width: 52,
        height: 52,
        icon: input.icon,
        color: tone.accent,
        strokeWidth: 2.2,
        background: { type: 'solid', color: tone.tint },
        radius: 15,
      }),
      t({
        id: `${input.id}-title`,
        x: 90,
        y: 12,
        width: input.width - 112,
        height: 40,
        text: input.title,
        style: { fontSize: 25, fontWeight: 700, color: tone.title, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`,
        x: 90,
        y: 52,
        width: input.width - 112,
        height: input.height - 64,
        text: input.body,
        style: { fontSize: 18, fontWeight: 400, color: tone.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: input.id, name: input.id, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 初始隐藏的胶囊提示条，由交互显示并通过动态文本展示反馈 */
function toastNode(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  opts: { bg?: string; color?: string; fontSize?: number } = {},
): TextNode {
  return t({
    id,
    x,
    y,
    width,
    height,
    text,
    visible: false,
    background: { type: 'solid', color: opts.bg ?? C.indigo },
    radius: Math.round(height / 2),
    padding: 6,
    style: {
      fontSize: opts.fontSize ?? 21,
      fontWeight: 700,
      color: opts.color ?? C.onDark,
      align: 'center',
      valign: 'middle',
      wrap: false,
    },
  });
}

/** 章节过场页通用任务卡：图标 + 标题 + 多行任务清单 */
function missionCard(input: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  body: string;
  iconName?: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 30,
        fill: { type: 'solid', color: C.darkCard },
        stroke: { color: C.pink, width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        x: 30,
        y: 26,
        width: 56,
        height: 56,
        icon: input.iconName ?? 'target',
        color: C.gold,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#4A44A0' },
        radius: 16,
      }),
      t({
        id: `${input.id}-title`,
        x: 104,
        y: 30,
        width: input.width - 134,
        height: 46,
        text: input.title,
        style: { fontSize: 29, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`,
        x: 34,
        y: 102,
        width: input.width - 68,
        height: input.height - 122,
        text: input.body,
        style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true },
      }),
    ],
    { id: input.id, name: input.id, x: input.x, y: input.y, width: input.width, height: input.height },
  );
}

/** 章节过场页左侧热点：统一样式的关键词提示 */
function chapterHotspot(input: {
  id: string;
  x: number;
  y: number;
  label: string;
  tip: string;
  color?: string;
  tipWidth?: number;
}): ReturnType<typeof hotspot> {
  return hotspot({
    id: input.id,
    x: input.x,
    y: input.y,
    width: 48,
    height: 48,
    label: input.label,
    labelColor: C.indigo,
    labelPosition: 'right',
    color: input.color ?? C.pink,
    pulse: true,
    tipWidth: input.tipWidth ?? 340,
    tip: input.tip,
  });
}

// ================================================================ 原创内嵌 SVG 素材

/** 封面主视觉：合同文本、放大镜、已审印章与风险盾牌 */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="crBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2A2570"/>
      <stop offset="1" stop-color="#4A3EA8"/>
    </linearGradient>
    <linearGradient id="crPaper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#F0EDFF"/>
    </linearGradient>
    <radialGradient id="crGlow" cx="0.74" cy="0.2" r="0.62">
      <stop offset="0" stop-color="#F472B6" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#F472B6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="crLens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#E7E3FF" stop-opacity="0.88"/>
    </linearGradient>
    <filter id="crShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#0D0A33" flood-opacity="0.4"/>
    </filter>
  </defs>
  <rect x="2" y="2" width="796" height="596" rx="36" fill="url(#crBg)" stroke="#5C53C8" stroke-width="2"/>
  <rect x="2" y="2" width="796" height="596" rx="36" fill="url(#crGlow)"/>
  <g fill="#FFFFFF" opacity="0.1">
    <circle cx="60" cy="560" r="7"/><circle cx="96" cy="560" r="7"/><circle cx="132" cy="560" r="7"/><circle cx="168" cy="560" r="7"/>
    <circle cx="60" cy="524" r="7"/><circle cx="96" cy="524" r="7"/><circle cx="132" cy="524" r="7"/>
    <circle cx="740" cy="300" r="6"/><circle cx="740" cy="336" r="6"/><circle cx="740" cy="372" r="6"/>
  </g>
  <text x="46" y="58" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" letter-spacing="5" fill="#F9A8D4">CONTRACT REVIEW · 签字前审查</text>

  <!-- 合同文本 -->
  <g transform="rotate(-5 290 320)" filter="url(#crShadow)">
    <rect x="92" y="96" width="400" height="456" rx="22" fill="url(#crPaper)"/>
    <path d="M 416 96 L 492 172 L 416 172 Z" fill="#E1DCFB"/>
    <rect x="124" y="132" width="190" height="20" rx="10" fill="#312E81"/>
    <rect x="124" y="164" width="270" height="10" rx="5" fill="#C9C5EC"/>
    <rect x="124" y="204" width="332" height="10" rx="5" fill="#D7D3F1"/>
    <rect x="124" y="228" width="286" height="10" rx="5" fill="#D7D3F1"/>
    <rect x="124" y="252" width="312" height="10" rx="5" fill="#D7D3F1"/>
    <rect x="114" y="282" width="352" height="108" rx="16" fill="#FCE7F3" stroke="#F472B6" stroke-width="2.5"/>
    <rect x="134" y="300" width="150" height="14" rx="7" fill="#DB2777"/>
    <rect x="134" y="326" width="290" height="9" rx="4.5" fill="#F9A8D4"/>
    <rect x="134" y="346" width="240" height="9" rx="4.5" fill="#F9A8D4"/>
    <circle cx="428" cy="336" r="20" fill="#FBBF24"/>
    <path d="M 428 322 L 428 338" stroke="#7A4E0B" stroke-width="4" stroke-linecap="round"/>
    <circle cx="428" cy="348" r="2.6" fill="#7A4E0B"/>
    <rect x="124" y="414" width="330" height="10" rx="5" fill="#D7D3F1"/>
    <rect x="124" y="438" width="270" height="10" rx="5" fill="#D7D3F1"/>
    <circle cx="136" cy="482" r="10" fill="#34D399"/>
    <path d="M 131 482 L 135 486 L 142 478" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="156" y="476" width="210" height="10" rx="5" fill="#C9C5EC"/>
    <circle cx="136" cy="512" r="10" fill="#34D399"/>
    <path d="M 131 512 L 135 516 L 142 508" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="156" y="506" width="170" height="10" rx="5" fill="#C9C5EC"/>
    <rect x="124" y="536" width="120" height="6" rx="3" fill="#B9B4E4"/>
    <g transform="rotate(12 434 510)">
      <circle cx="434" cy="510" r="42" fill="none" stroke="#F472B6" stroke-width="5" opacity="0.9"/>
      <circle cx="434" cy="510" r="32" fill="none" stroke="#F472B6" stroke-width="2" opacity="0.7"/>
      <text x="434" y="518" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="22" font-weight="800" fill="#DB2777">已审</text>
    </g>
  </g>

  <!-- 放大镜 -->
  <g>
    <line x1="590" y1="356" x2="686" y2="452" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round"/>
    <line x1="590" y1="356" x2="686" y2="452" stroke="#F472B6" stroke-width="8" stroke-linecap="round"/>
    <circle cx="506" cy="272" r="116" fill="url(#crLens)" stroke="#FFFFFF" stroke-width="10"/>
    <circle cx="506" cy="272" r="105" fill="none" stroke="#F472B6" stroke-width="2.5" opacity="0.65"/>
    <rect x="428" y="228" width="156" height="90" rx="14" fill="#FFFFFF" stroke="#F9A8D4" stroke-width="2"/>
    <text x="444" y="258" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="18" font-weight="800" fill="#9D174D">逾期违约金</text>
    <text x="444" y="282" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#3B3A5C">按日 0.05% 计</text>
    <text x="444" y="302" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#0F9D76">上限 10%</text>
    <path d="M 452 372 L 500 372" stroke="#F472B6" stroke-width="5" stroke-linecap="round"/>
    <path d="M 512 372 L 560 372" stroke="#D9D5F4" stroke-width="5" stroke-linecap="round"/>
  </g>

  <!-- 盾牌徽章 -->
  <g filter="url(#crShadow)">
    <path d="M 640 56 L 676 69 V 98 C 676 120 661 135 640 144 C 619 135 604 120 604 98 V 69 L 640 56 Z" fill="#FDE68A" stroke="#FBBF24" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 625 98 L 636 109 L 657 86" fill="none" stroke="#312E81" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- 浮动标签 -->
  <g>
    <rect x="576" y="466" width="150" height="44" rx="22" fill="#F472B6"/>
    <text x="651" y="494" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">风险 · 已标注</text>
    <rect x="552" y="160" width="124" height="40" rx="20" fill="#FFFFFF" opacity="0.94"/>
    <text x="614" y="186" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#312E81">主体核验</text>
    <rect x="596" y="524" width="132" height="40" rx="20" fill="#1E1B4B" stroke="#6E67C8" stroke-width="1.5"/>
    <text x="662" y="550" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="700" fill="#FBBF24">条款改写</text>
  </g>
  <g fill="#F9A8D4">
    <path d="M 118 62 l 6 14 l 14 6 l -14 6 l -6 14 l -6 -14 l -14 -6 l 14 -6 Z" opacity="0.9"/>
    <path d="M 736 118 l 4 9 l 9 4 l -9 4 l -4 9 l -4 -9 l -9 -4 l 9 -4 Z" opacity="0.8"/>
    <circle cx="732" cy="64" r="5" fill="#FDE68A"/>
    <circle cx="86" cy="420" r="4" fill="#FFFFFF" opacity="0.5"/>
  </g>
</svg>`;

/** 内容页防线示意：三道防线闸门与五步流程 */
const SHIELD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="800" height="420">
  <defs>
    <linearGradient id="csBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FCFBFF"/>
      <stop offset="1" stop-color="#EFECFC"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="796" height="416" rx="26" fill="url(#csBg)" stroke="#DEDCF0" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <text x="30" y="42" font-size="24" font-weight="800" fill="#312E81">三道防线，把风险挡在签字之前</text>
    <text x="30" y="66" font-size="14" fill="#6B6A8F">防线一 查主体 → 防线二 审条款 → 防线三 保履约</text>

    <rect x="40" y="90" width="200" height="242" rx="20" fill="#EEEDFB" stroke="#C9C5EC" stroke-width="2"/>
    <circle cx="140" cy="134" r="26" fill="#FFFFFF" stroke="#312E81" stroke-width="3"/>
    <text x="140" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#312E81">1</text>
    <text x="140" y="190" text-anchor="middle" font-size="14" font-weight="700" fill="#4338CA">防线一</text>
    <text x="140" y="220" text-anchor="middle" font-size="22" font-weight="800" fill="#312E81">查主体</text>
    <text x="140" y="250" text-anchor="middle" font-size="13" fill="#4B4A70">营业执照 · 授权委托</text>
    <text x="140" y="272" text-anchor="middle" font-size="13" fill="#4B4A70">行业资质 · 履约能力</text>
    <rect x="84" y="292" width="112" height="24" rx="12" fill="#FCE7F3"/>
    <text x="140" y="309" text-anchor="middle" font-size="12" font-weight="700" fill="#9D174D">主体不清不签</text>

    <rect x="300" y="90" width="200" height="242" rx="20" fill="#FCE7F3" stroke="#F9A8D4" stroke-width="2"/>
    <circle cx="400" cy="134" r="26" fill="#FFFFFF" stroke="#DB2777" stroke-width="3"/>
    <text x="400" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#DB2777">2</text>
    <text x="400" y="190" text-anchor="middle" font-size="14" font-weight="700" fill="#DB2777">防线二</text>
    <text x="400" y="220" text-anchor="middle" font-size="22" font-weight="800" fill="#9D174D">审条款</text>
    <text x="400" y="250" text-anchor="middle" font-size="13" fill="#7A2B58">标的价款 · 交付验收</text>
    <text x="400" y="272" text-anchor="middle" font-size="13" fill="#7A2B58">违约解除 · 争议管辖</text>
    <rect x="344" y="292" width="112" height="24" rx="12" fill="#FFFFFF"/>
    <text x="400" y="309" text-anchor="middle" font-size="12" font-weight="700" fill="#9D174D">条款不全不签</text>

    <rect x="560" y="90" width="200" height="242" rx="20" fill="#FFF7E6" stroke="#F5C268" stroke-width="2"/>
    <circle cx="660" cy="134" r="26" fill="#FFFFFF" stroke="#B45309" stroke-width="3"/>
    <text x="660" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#B45309">3</text>
    <text x="660" y="190" text-anchor="middle" font-size="14" font-weight="700" fill="#B45309">防线三</text>
    <text x="660" y="220" text-anchor="middle" font-size="22" font-weight="800" fill="#8A4B0B">保履约</text>
    <text x="660" y="250" text-anchor="middle" font-size="13" fill="#6B4A1D">付款节点 · 履约担保</text>
    <text x="660" y="272" text-anchor="middle" font-size="13" fill="#6B4A1D">保密知产 · 归档留痕</text>
    <rect x="604" y="292" width="112" height="24" rx="12" fill="#FFFFFF"/>
    <text x="660" y="309" text-anchor="middle" font-size="12" font-weight="700" fill="#8A4B0B">无保不签</text>

    <path d="M 252 210 L 288 210 M 278 199 L 290 210 L 278 221" fill="none" stroke="#312E81" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 512 210 L 548 210 M 538 199 L 550 210 L 538 221" fill="none" stroke="#312E81" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>

    <rect x="40" y="350" width="720" height="46" rx="23" fill="#312E81"/>
    <text x="400" y="379" text-anchor="middle" font-size="15" font-weight="700" fill="#F8F7FF" letter-spacing="1">五步流程：明确目的 → 核验主体 → 通读条款 → 评估风险 → 复核签署</text>
  </g>
</svg>`;

// ================================================================ 01 封面

function buildCover(): Page {
  const p = page('contract-cover', '签字前的第一关', { type: 'gradient', color: '#17143E', color2: '#3B2F8F', angle: 135 });

  // 右侧主视觉层：光晕、圆环、主视觉插画与浮动装饰
  const halo = shape('ellipse', {
    id: 'p1-halo',
    x: 1070,
    y: 96,
    width: 720,
    height: 720,
    fill: { type: 'solid', color: C.pink, opacity: 0.12 },
  });
  const ring = shape('ellipse', {
    id: 'p1-ring',
    x: 1164,
    y: 152,
    width: 520,
    height: 520,
    fill: { type: 'none', color: C.pink, opacity: 1 },
    stroke: { color: C.pink, width: 2, opacity: 0.32 },
  });
  const hero = img({
    id: 'p1-hero',
    name: '合同审查主视觉插画',
    x: 1050,
    y: 190,
    width: 760,
    height: 570,
    assetId: 'contract-asset-hero',
    fit: 'contain',
    radius: 30,
    alt: '合同审查主视觉插画：深靛蓝背景上的合同文本，放大镜聚焦逾期违约金条款，右下角盖有已审印章，右上角盾牌与风险标注标签',
    border: { color: '#FFFFFF', width: 0 },
    shadow: darkShadow,
  });
  const shieldDeco = icon({
    id: 'p1-shield',
    x: 1004,
    y: 552,
    width: 124,
    height: 124,
    icon: 'shield',
    color: C.gold,
    strokeWidth: 1.8,
    background: { type: 'solid', color: '#2A2670' },
    radius: 32,
  });
  const sparkDeco = icon({
    id: 'p1-spark',
    x: 1700,
    y: 132,
    width: 76,
    height: 76,
    icon: 'sparkles',
    color: C.pinkLine,
    strokeWidth: 1.8,
  });

  // 左侧标题区
  const rule = shape('rect', { id: 'p1-rule', x: 148, y: 190, width: 58, height: 7, radius: 3.5, fill: { type: 'solid', color: C.pink } });
  const kickerNode = t({
    id: 'p1-kicker',
    x: 222,
    y: 166,
    width: 600,
    height: 44,
    text: '商业法务 · 合同审查实战课',
    style: { fontSize: 26, fontWeight: 600, color: C.pink, letterSpacing: 4, valign: 'middle' },
  });
  const titleNode = t({
    id: 'p1-title',
    x: 140,
    y: 228,
    width: 900,
    height: 158,
    text: '合同风险审查',
    style: { fontFamily: SERIF_FONT, fontSize: 132, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.12 },
  });
  const subNode = t({
    id: 'p1-sub',
    x: 148,
    y: 396,
    width: 860,
    height: 84,
    text: '签字前的关键一关',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 700, color: C.pink, letterSpacing: 2, lineHeight: 1.2 },
  });
  const descNode = t({
    id: 'p1-desc',
    x: 150,
    y: 500,
    width: 800,
    height: 136,
    text: '一份合同，签下的是承诺，也是风险。30 页互动闯关，带你查主体、审条款、算违约、谈底线，把风险挡在签字之前。本课共 30 页，大约 60 分钟。',
    style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  // 操作按钮与提示音状态
  const cta = mkBtn({
    id: 'p1-cta',
    label: '开始审查',
    x: 148,
    y: 664,
    width: 286,
    height: 74,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 27,
  });
  const ctaPress = pressClip(cta, '开始审查按压反馈');
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-goals')]);
  interact(cta, 'pressDown', [act.play('p1-cta', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('p1-cta', ctaPress.id, true)]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const fullBtn = mkBtn({
    id: 'p1-full',
    label: '全屏演示',
    x: 452,
    y: 674,
    width: 172,
    height: 54,
    kind: 'dark',
    icon: 'monitor',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundBtn = mkBtn({
    id: 'p1-sound',
    label: '提示音',
    x: 640,
    y: 674,
    width: 160,
    height: 54,
    kind: 'dark',
    icon: 'music',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  const soundPress = pressClip(soundBtn, '提示音按压反馈');
  interact(soundBtn, 'click', [
    act.toggleVar('contract_sound'),
    act.branch(
      when('contract_sound', 'truthy'),
      [act.audio('contract-asset-chime', false)],
      [act.stopAudio()],
    ),
  ]);
  interact(soundBtn, 'pressDown', [act.play('p1-sound', soundPress.id)]);
  interact(soundBtn, 'pressUp', [act.stop('p1-sound', soundPress.id, true)]);
  const soundState = t({
    id: 'p1-sound-state',
    x: 816,
    y: 680,
    width: 260,
    height: 42,
    text: '提示音：{{contract_sound == "true" ? "已开启" : "已关闭"}}',
    style: { fontSize: 19, fontWeight: 600, color: C.onDarkMuted, valign: 'middle' },
  });

  const hintNode = t({
    id: 'p1-hint',
    x: 148,
    y: 764,
    width: 800,
    height: 34,
    text: '点击「开始审查」或按数字键 1 进入 · 按 F 切换全屏 · 全程 6 站闯关',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const toast = toastNode('p1-toast', 148, 896, 780, 44, '提示已收起：按 1 开始学习，按 F 切换全屏，按 R 重置当前页。', { bg: '#2A2670', color: C.gold, fontSize: 19 });
  const footer = t({
    id: 'p1-footer',
    x: 148,
    y: 1002,
    width: 1400,
    height: 28,
    text: '合同风险审查：签字前的关键一关 · 商业法务互动课 · 共 30 页',
    style: { fontSize: 17, fontWeight: 400, color: C.deepFooter, valign: 'middle', letterSpacing: 1 },
  });
  const numNode = pn('p1-num', 1, C.onDarkMuted);

  add(p, halo, ring, hero, shieldDeco, sparkDeco, rule, kickerNode, titleNode, subNode, descNode, cta, fullBtn, soundBtn, soundState, hintNode, toast, footer, numNode);

  // 入场节奏与循环装饰（循环片段 3 个）
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(kickerNode, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(numNode, 'fadeIn', { startMode: 'delay', delay: 40 });
  animate(titleNode, 'riseIn', { startMode: 'delay', delay: 120, duration: 720 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(subNode, 'riseIn', { startMode: 'delay', delay: 260 });
  animate(descNode, 'fadeIn', { startMode: 'delay', delay: 380, duration: 620 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 540 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 620 });
  animate(soundBtn, 'zoomIn', { startMode: 'delay', delay: 660 });
  animate(soundState, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(hintNode, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(shieldDeco, 'float', { startMode: 'delay', delay: 360, duration: 5200 });
  animate(sparkDeco, 'sway', { startMode: 'delay', delay: 500, duration: 6000 });

  // 页面级交互：快捷键、点击空白处显示提示
  interact(p, 'keyDown', [act.goto('contract-goals')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [
    act.show('p1-toast', 'pop'),
    act.wait(1600),
    act.hide('p1-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [act.setVar('contract_sound', 'off'), act.hide('p1-toast', 'none')]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '同学们好！先看右侧这张“合同审查台”：一份合同、一只放大镜、一枚“已审”印章，还有一面盾牌。合同签下的是承诺，也是风险——条款里少写一句话，可能就是几万甚至几十万元的损失。本课共 30 页，大约 60 分钟，分成 6 站：审查地图、条款攻防、情景谈判、量化与合规、行业模板和实战验收。每一站都有动手闯关，不是听我念 PPT。请先点击「开始审查」，或按数字键 1 进入第 2 页；按 F 可以切换全屏演示。',
    goal: '用“签字即承诺、签错即风险”的情境开场，说明本课 30 页、约 60 分钟、6 站闯关的课程结构，并演示封面按钮与快捷键。',
    points: [
      '开场钩子：一份合同，签下的既是承诺也是风险。',
      '课程主线：查主体 → 审条款 → 算违约 → 谈底线 → 选模板 → 实战验收。',
      '本课共 30 页，大约 60 分钟，包含 9 个互动闯关和 20 多个互动练习。',
      '演示操作：单击「提示音」开关课堂音效，单击「全屏演示」或按 F 进入全屏。',
    ],
    question: '你或家人签过合同吗？回想一下，当时最担心对方在哪件事上“不认账”？',
    answer: '可以引导学生说出“对方不付款”“货不对板”“工期拖延”“出了问题找不到人”等担忧，顺势说明这些问题都可以提前写进条款来防范。',
    operation: '单击「开始审查」或按数字键 1 进入第 2 页「第 1 站 · 审查地图」；按 F 切换全屏；单击「提示音」开关提示音，右上角状态文字会同步变化；点击空白处会弹出并自动收起一条操作提示。',
    transition: '带着“最怕漏掉哪一处风险”这个问题，我们进入第 1 站的审查地图。',
  });
  return p;
}

// ================================================================ 02 第 1 站 · 审查地图（章节 01）

function buildChapter1(): Page {
  const p = page('contract-goals', '第 1 站 · 审查地图', CHAPTER_BG);

  const halo = shape('ellipse', {
    id: 'p2-halo',
    x: 1150,
    y: 90,
    width: 600,
    height: 600,
    fill: { type: 'solid', color: C.pink, opacity: 0.1 },
  });
  const iconA = icon({ id: 'p2-icon-a', x: 1230, y: 126, width: 300, height: 300, icon: 'file', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p2-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'shield', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p2-kicker', 'CHAPTER 01 · 审查地图');
  const num = pn('p2-num', 2, C.onDarkMuted);
  const bigIndex = t({
    id: 'p2-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '01',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p2-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '审查地图',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p2-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p2-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '明确目标，认识合同审查全景',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p2-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '签字前先画一张“审查地图”：看目标、识流程、认防线。本课共 30 页，约 60 分钟，6 站闯关，把合同审查从“凭感觉”变成“有清单、有顺序、有证据”。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  // 四张学习目标卡：2×2 排列，点击弹动并播放点击提示音
  const goalSpecs = [
    { icon: 'users', title: '查清主体', body: '核验对方资格、授权与履约能力' },
    { icon: 'file', title: '认全条款', body: '必备条款与风险条款逐项对照' },
    { icon: 'chartBar', title: '算清风险', body: '违约金、赔偿与合规底线会算会判' },
    { icon: 'edit', title: '谈妥落笔', body: '掌握条款改写与谈判的优先级' },
  ];
  const goalCards = goalSpecs.map((g, i) => group(
    [
      shape('roundRect', {
        id: `p2-card-${i + 1}-bg`,
        x: 0,
        y: 0,
        width: 360,
        height: 206,
        radius: 26,
        fill: { type: 'solid', color: C.cream },
        stroke: { color: '#D7D3F1', width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: `p2-card-${i + 1}-icon`,
        x: 26,
        y: 26,
        width: 58,
        height: 58,
        icon: g.icon,
        color: C.indigo,
        strokeWidth: 2,
        background: { type: 'solid', color: C.indigoTint },
        radius: 16,
      }),
      t({
        id: `p2-card-${i + 1}-num`,
        x: 262,
        y: 26,
        width: 72,
        height: 40,
        text: `0${i + 1}`,
        style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#B9B5E0', align: 'right', valign: 'middle' },
      }),
      t({
        id: `p2-card-${i + 1}-title`,
        x: 26,
        y: 102,
        width: 300,
        height: 46,
        text: g.title,
        style: { fontSize: 30, fontWeight: 700, color: C.indigo, valign: 'middle' },
      }),
      t({
        id: `p2-card-${i + 1}-body`,
        x: 26,
        y: 150,
        width: 310,
        height: 40,
        text: g.body,
        style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle' },
      }),
    ],
    {
      id: `p2-card-${i + 1}`,
      x: 1000 + (i % 2) * 380,
      y: 264 + Math.floor(i / 2) * 228,
      width: 360,
      height: 206,
    },
  ));
  goalCards.forEach((card) => {
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    interact(card, 'click', [act.audio('contract-asset-click', false)]);
  });

  const hsGoal = chapterHotspot({
    id: 'p2-hs-goal',
    x: 148,
    y: 800,
    label: '本课目标',
    tip: '本课目标：独立完成一份合同的签字前审查——查清主体、认全条款、算清违约金、会谈判改写，并把审查清单用到真实合同里。',
    color: C.pink,
  });
  const hsPlay = chapterHotspot({
    id: 'p2-hs-play',
    x: 420,
    y: 800,
    label: '闯关方式',
    tip: '每站由概念图解 + 互动练习 + 小游戏组成：分拣台、翻牌、打地鼠、顺序连点、投票、快问快答、限时闯关；答对计分，答错可重试并查看三级提示。',
    color: C.gold,
  });

  const cta = mkBtn({
    id: 'p2-cta',
    label: '开始第 1 站：审查全景',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-overview')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p2-skip',
    label: '直接去主体资格审查',
    x: 592,
    y: 868,
    width: 300,
    height: 56,
    kind: 'dark',
    icon: 'users',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-subject')]);

  const hint = t({
    id: 'p2-hint',
    x: 916,
    y: 880,
    width: 780,
    height: 34,
    text: '点击右侧任意目标卡片听一声提示音，或点左下热点查看目标与闯关方式。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p2-footer', 2, '第 1 站 · 审查地图（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, ...goalCards, hsGoal, hsPlay, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  goalCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 360 + i * 90, duration: 600 }));
  animate(hsGoal, 'pop', { startMode: 'delay', delay: 700 });
  animate(hsPlay, 'pop', { startMode: 'delay', delay: 740 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 1 站“审查地图”。在动笔改合同之前，先搞清楚我们今天要学会哪四件事：查清主体、认全条款、算清风险、谈妥落笔。右侧四张卡片就是本课的四项目标，可以请四位同学各点一张、念一条；鼠标点击卡片会有弹动和“咔”的提示音。左下方还有“本课目标”和“闯关方式”两个热点，点开能看到更完整的说明。整门课共 30 页、约 60 分钟，由 6 站组成，中间会有分拣台、翻牌、打地鼠、顺序连点、投票、快问快答和限时闯关。点「开始第 1 站：审查全景」进入下一节，或点「直接去主体资格审查」跳过图解直接做题。',
    goal: '明确本课四项学习目标与 6 站闯关路线，让学生知道接下来要“动手做”而不是只听讲。',
    points: [
      '四项目标：查清主体、认全条款、算清风险、谈妥落笔。',
      '本课共 30 页、约 60 分钟，6 个章节站点，9 个互动闯关。',
      '每个章节页都是“过场 + 任务清单”，先看任务再进入内容。',
      '点击目标卡片会弹动并播放点击音；热点可查看目标与闯关方式。',
    ],
    question: '四项目标里，你觉得合同审查最难的是哪一项？为什么？',
    answer: '常见回答是“谈妥落笔”或“算清风险”：前者要在对方底线和我方风险之间取舍，后者需要把违约金、实际损失和司法调减规则联系起来，都需要后面对应页面的练习。',
    operation: '点击右侧任意目标卡片查看弹动反馈并播放提示音；点击左下角“本课目标 / 闯关方式”热点查看说明；点击「开始第 1 站：审查全景」进入第 3 页，或点击「直接去主体资格审查」跳到第 4 页；按 F 切换全屏。',
    transition: '目标清楚了，我们先看全景：合同审查到底有哪三道防线、五步流程？',
  });
  return p;
}

// ================================================================ 03 合同审查全景

function buildOverview(): Page {
  const p = page('contract-overview', '合同审查全景：三道防线与五步流程', LIGHT_BG);

  const kicker = kick('p3-kicker', '审查全景 · THE REVIEW MAP');
  const num = pn('p3-num', 3);
  const title = headTitle('p3-title', '合同审查全景：三道防线与五步流程');
  const sub = headSub('p3-sub', '先看全局：哪三道防线拦住风险？再跟着五步流程，把审查从“凭感觉”变成“有清单”。');

  // 左侧：三道防线示意图 + 三个热点
  const image = img({
    id: 'p3-img',
    name: '合同审查三道防线示意图',
    x: 120,
    y: 272,
    width: 760,
    height: 400,
    assetId: 'contract-asset-shield',
    fit: 'contain',
    radius: 22,
    alt: '合同审查三道防线示意图：防线一查主体（营业执照、授权委托、行业资质、履约能力）、防线二审条款（标的价款、交付验收、违约解除、争议管辖）、防线三保履约（付款节点、履约担保、保密知产、归档留痕），底部是五步审查流程',
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });
  const hs1 = hotspot({
    id: 'p3-hs-1',
    x: 231,
    y: 450,
    width: 48,
    height: 48,
    label: '主体资格',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.indigo,
    pulse: true,
    tipWidth: 320,
    tip: '防线一 · 查清“和谁签”：营业执照、授权委托书、行业资质、履约能力与涉诉记录，主体不清一切白谈。',
  });
  const hs2 = hotspot({
    id: 'p3-hs-2',
    x: 478,
    y: 450,
    width: 48,
    height: 48,
    label: '核心条款',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.pinkDeep,
    pulse: true,
    tipWidth: 320,
    tip: '防线二 · 看“写什么”：标的、价款、交付、验收、违约、解除、争议解决等核心条款是否完整、对等、可执行。',
  });
  const hs3 = hotspot({
    id: 'p3-hs-3',
    x: 725,
    y: 450,
    width: 48,
    height: 48,
    label: '履约保障',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.goldDeep,
    pulse: true,
    tipWidth: 320,
    tip: '防线三 · 看“怎么保”：付款节点、履约担保、发票与验收凭证、保密与知识产权归属，都要落到纸面。',
  });

  // 左下方：随步骤条联动的动态提示
  const stepTip = t({
    id: 'p3-step-tip',
    x: 120,
    y: 694,
    width: 760,
    height: 62,
    text: '{{contract_step == "0" ? "① 明确目的：先问清为什么签、最在意什么" : contract_step == "1" ? "② 核验主体：查清对方是谁、有没有资格签" : contract_step == "2" ? "③ 通读条款：对照清单找缺失、找异常" : contract_step == "3" ? "④ 评估风险：红线必改、黄线可谈、绿线可签" : "⑤ 复核签署：审批用印、版本核对、归档留痕"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 18,
    padding: 6,
    style: { fontSize: 20, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
  });

  // 右侧：竖向五步步骤条（点击切换步骤并写入 contract_step）
  const flowStepper = stepper({
    id: 'p3-stepper',
    name: '合同审查五步流程',
    x: 920,
    y: 272,
    width: 880,
    height: 470,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'contract_step',
    steps: [
      { id: 'p3-step-1', title: '明确目的', desc: '弄清交易背景：为什么签、最在意什么、最怕什么', icon: 'target' },
      { id: 'p3-step-2', title: '核验主体', desc: '查营业执照、授权范围、行业资质与涉诉履约记录', icon: 'users' },
      { id: 'p3-step-3', title: '通读条款', desc: '逐条对照必备条款清单，标记缺失与异常条款', icon: 'file' },
      { id: 'p3-step-4', title: '评估风险', desc: '给条款打风险等级：红线必改、黄线可谈、绿线可签', icon: 'warning' },
      { id: 'p3-step-5', title: '复核签署', desc: '用印审批、版本核对、附件清单与归档留痕', icon: 'shield' },
    ],
    style: {
      accent: C.indigo,
      doneColor: C.pink,
      lineColor: '#D5D2F0',
      titleColor: C.indigo,
      descColor: C.body,
      cardBg: C.cream,
      borderColor: C.rule,
      titleSize: 22,
      descSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右侧下方：三枚要点胶囊
  const chipSpecs = [
    { icon: 'shield', label: '3 道防线', tint: C.pinkSoft, accent: C.pinkDeep, x: 920, width: 270 },
    { icon: 'list', label: '5 步流程', tint: C.indigoTint, accent: C.indigo, x: 1214, width: 270 },
    { icon: 'file', label: '1 张审查清单', tint: C.goldSoft, accent: C.goldDeep, x: 1508, width: 292 },
  ];
  const chips = chipSpecs.map((c, i) => group(
    [
      shape('roundRect', { id: `p3-chip-${i + 1}-bg`, x: 0, y: 0, width: c.width, height: 78, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: `p3-chip-${i + 1}-icon`, x: 16, y: 17, width: 44, height: 44, icon: c.icon, color: c.accent, strokeWidth: 2.1, background: { type: 'solid', color: c.tint }, radius: 13 }),
      t({ id: `p3-chip-${i + 1}-label`, x: 72, y: 18, width: c.width - 86, height: 42, text: c.label, style: { fontSize: 23, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
    ],
    { id: `p3-chip-${i + 1}`, x: c.x, y: 766, width: c.width, height: 78 },
  ));

  const { prev, cta } = nav('p3', '继续：主体资格审查', 'contract-subject');
  const hint = t({
    id: 'p3-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击示意图上的三个圆点查看防线要点；点击右侧步骤条可切换当前步骤，左下提示会同步更新。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p3-footer', 3, '合同审查全景');

  add(p, kicker, num, title, sub, image, hs1, hs2, hs3, stepTip, flowStepper, ...chips, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 180 });
  animate(image, 'zoomIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(flowStepper, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 540 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 590 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 640 });
  animate(stepTip, 'riseIn', { startMode: 'delay', delay: 520 });
  chips.forEach((chip, i) => animate(chip, 'riseIn', { startMode: 'delay', delay: 660 + i * 50 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '先建立全景。看左边这张“三道防线”示意图：第一道防线是查主体，先确认和谁签；第二道防线是审条款，看标的、价款、交付、验收、违约、解除和争议解决写全了没有；第三道防线是保履约，付款节点、履约担保、保密和知识产权、归档留痕，都要落到纸面。请三位同学分别点击三个圆点，读出各防线的要点。再看右边的五步流程：明确目的 → 核验主体 → 通读条款 → 评估风险 → 复核签署。点击任意一步，左下角的提示条会同步告诉你这一步要做什么，颜色也会跟着步骤变化。记住一句话：审查不是“看一遍觉得没问题”，而是按防线和流程逐项核对。',
    goal: '建立“三道防线 + 五步流程”的审查框架，能说出每条防线的核心任务，并理解五步流程的先后顺序。',
    points: [
      '三道防线：查主体、审条款、保履约，层层把关。',
      '五步流程：明确目的 → 核验主体 → 通读条款 → 评估风险 → 复核签署。',
      '风险分级：红线必改、黄线可谈、绿线可签。',
      '点击步骤条会写入变量 contract_step，左下动态提示同步变化。',
    ],
    question: '如果时间只够做一件事，你会优先做五步流程里的哪一步？为什么？',
    answer: '多数情况下优先“核验主体”：主体不存在、没有授权或没有资质，条款写得再漂亮也无法执行；如果主体没问题，再优先检查价款支付、验收和违约责任这三类最容易引发争议的条款。',
    operation: '点击示意图上“主体资格 / 核心条款 / 履约保障”三个圆点查看提示；点击右侧五个步骤切换当前步骤，观察左下提示文字变化；点击「继续：主体资格审查」进入第 4 页；按 F 切换全屏。',
    transition: '框架有了，我们从第一道防线出发：先确认“和谁签”。',
  });
  return p;
}

// ================================================================ 04 主体资格审查

function buildSubject(): Page {
  const p = page('contract-subject', '主体资格审查：先确认“和谁签”', LIGHT_BG);

  const deco = icon({ id: 'p4-deco', x: 1716, y: 168, width: 108, height: 108, icon: 'key', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p4-kicker', '第 1 站 · 主体资格审查');
  const num = pn('p4-num', 4);
  const title = headTitle('p4-title', '主体资格审查：先确认“和谁签”');
  const sub = headSub('p4-sub', '签错对象，条款写得再好也难追责。先用四张标签页核对主体，再用一道小题检验你的判断。');

  // 左侧：四标签页
  const subjectTabs = tabs({
    id: 'p4-tabs',
    name: '主体资格审查四标签页',
    x: 120,
    y: 272,
    width: 880,
    height: 500,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'p4-tab-1',
        label: '营业执照',
        title: '一看：营业执照与登记信息',
        body: '核对企业全称、统一社会信用代码、法定代表人、注册资本与经营范围；\n通过国家企业信用信息公示系统核对存续状态；\n注意：名称相近的“影子公司”是常见陷阱，务必与印章、账户名称一致。',
        icon: 'file',
      },
      {
        id: 'p4-tab-2',
        label: '授权委托',
        title: '二看：谁有权代表公司签字',
        body: '签约人若不是法定代表人，必须索取加盖公章的授权委托书；\n核对授权事项、权限范围与有效期限，超出授权签署可能效力待定；\n建议同时留存签约人身份证复印件与联系方式。',
        icon: 'key',
      },
      {
        id: 'p4-tab-3',
        label: '行业资质',
        title: '三看：特殊行业资质是否齐全',
        body: '建筑施工、医疗器械、食品经营、劳务派遣等行业须持许可证；\n核对资质等级与承揽范围是否覆盖本合同标的；\n资质过期、借用资质（挂靠）会带来合同无效与行政处罚风险。',
        icon: 'shield',
      },
      {
        id: 'p4-tab-4',
        label: '履约能力',
        title: '四看：履约能力与信用记录',
        body: '查询涉诉记录、被执行信息、经营异常与失信名单；\n了解产能、过往案例与主要客户，评估能否按期交付；\n大额或长期合同可要求提供财务状况说明或履约担保。',
        icon: 'chartBar',
      },
    ],
    style: {
      accent: C.indigo,
      cardBg: C.cream,
      cardBorder: C.rule,
      tabBg: '#EAE8FA',
      activeTabColor: C.indigo,
      tabColor: '#5B5985',
      titleColor: C.indigo,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 右上：计分单选题
  const subjectQuiz = quiz({
    id: 'p4-quiz',
    name: '签约主体资格审查单选题',
    x: 1040,
    y: 272,
    width: 760,
    height: 500,
    prefix: '判断 · 签约主体',
    question: '销售经理只出示名片和聊天记录，签字前最应该先做什么？',
    options: [
      { id: 'p4-opt-a', text: '让他当场手写一份授权说明', correct: false },
      { id: 'p4-opt-b', text: '索取盖章授权委托书，核对权限与期限', correct: true },
      { id: 'p4-opt-c', text: '只要盖了对方公章就没问题', correct: false },
      { id: 'p4-opt-d', text: '先签字，事后再补授权文件', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'contract_subject_quiz',
    explanation: '',
    correctText: '答对了！授权委托书要加盖公章，并核对授权事项、权限与期限。',
    wrongText: '再想想：名片和聊天记录能证明公司授权吗？',
    style: {
      questionColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      optionBg: '#F3F2FC',
      optionHoverBg: '#E8E5FB',
      accent: C.indigo,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 左下：签约材料清单切换按钮 + 隐藏清单面板 + 提示语
  const matBtn = mkBtn({
    id: 'p4-mat-btn',
    label: '签约材料清单',
    x: 120,
    y: 794,
    width: 280,
    height: 50,
    kind: 'soft',
    icon: 'list',
    iconPosition: 'left',
    fontSize: 19,
  });
  interact(matBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p4-materials', 'rise')]);
  animate(matBtn, 'pop', { trigger: 'click', duration: 340 });
  const matHint = t({
    id: 'p4-mat-hint',
    x: 420,
    y: 798,
    width: 580,
    height: 40,
    text: '签署后把营业执照、授权书、资质证书一并归档，追责时就是关键证据。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const materials = group(
    [
      shape('roundRect', { id: 'p4-materials-bg', x: 0, y: 0, width: 584, height: 64, radius: 18, fill: { type: 'solid', color: C.indigo }, stroke: { color: C.indigo, width: 0 } }),
      t({
        id: 'p4-materials-text',
        x: 18,
        y: 6,
        width: 548,
        height: 52,
        text: '签约材料清单：营业执照（盖章）· 授权委托书原件 · 签约人身份证复印件 · 行业资质证书 · 账户确认函',
        style: { fontSize: 16, fontWeight: 600, color: C.onDark, lineHeight: 1.45, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'p4-materials', x: 418, y: 787, width: 584, height: 64, visible: false },
  );

  // 右下：口诀提示条
  const mnemonic = t({
    id: 'p4-mnemonic',
    x: 1040,
    y: 790,
    width: 760,
    height: 68,
    text: '口诀：查名字（执照、印章、账户一致）· 查授权（公章 + 授权书）· 查资质（有效且覆盖业务）。',
    background: { type: 'solid', color: C.pinkSoft },
    radius: 16,
    padding: 6,
    style: { fontSize: 18, fontWeight: 600, color: '#9D174D', align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const { prev, cta } = nav('p4', '继续：条款攻防', 'contract-ch2');
  const hint = t({
    id: 'p4-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '切换四张标签页核对主体；完成右侧单选题可查看三级提示，点击「签约材料清单」可展开材料清单。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p4-footer', 4, '主体资格审查');

  add(p, deco, kicker, num, title, sub, subjectTabs, subjectQuiz, matBtn, matHint, materials, mnemonic, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(subjectTabs, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(subjectQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(matBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(matHint, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页讲第一道防线：主体资格审查。签合同前先问自己三个问题：和谁签？他有没有资格签？他有没有能力履约？左边四张标签页分别是营业执照、授权委托、行业资质和履约能力，请四位同学依次点击并读出要点。特别强调第二点：如果不是法定代表人签字，一定要看到加盖公章的授权委托书，并核对授权事项、权限和期限——名片、微信聊天记录都不能替代授权。再请学生完成右侧单选题：销售经理只出示名片和聊天记录时，正确做法是索取盖章的授权委托书。下方「签约材料清单」按钮可以展开清单，签完以后把执照、授权书、资质证书一起归档，将来追责用得上。',
    goal: '掌握主体资格审查的四个维度，能判断“非法定代表人仅凭名片签约”的风险，知道该索取什么材料。',
    points: [
      '一看营业执照：名称、信用代码、法定代表人、经营范围与存续状态。',
      '二看授权委托：非法定代表人签约必须有盖章授权书，核对权限与期限。',
      '三看行业资质：许可证在有效期内，且覆盖本合同业务。',
      '四看履约能力：涉诉、被执行、经营异常与产能记录。',
    ],
    question: '对方公司章是真的，但签字人没有授权，合同一定有效吗？',
    answer: '不一定。签字人没有代理权而签署合同，属于无权代理，未经公司追认对该公司不发生效力（构成表见代理的除外）。所以签字前核实授权，比事后争论盖章真假更重要。',
    operation: '依次点击左侧四张标签页切换内容；完成右侧单选题，答错后点击「提示」查看三级提示、点击「再做一次」重试；点击左下「签约材料清单」展开或收起材料清单；点击「继续：条款攻防」进入第 5 页。',
    transition: '主体核验通过，我们进入第 2 站“条款攻防”，看看合同里到底要写哪些条款。',
  });
  return p;
}

// ================================================================ 05 第 2 站 · 条款攻防（章节 02）

function buildChapter2(): Page {
  const p = page('contract-ch2', '第 2 站 · 条款攻防', CHAPTER_BG);

  const halo = shape('ellipse', { id: 'p5-halo', x: 1150, y: 90, width: 600, height: 600, fill: { type: 'solid', color: C.pink, opacity: 0.1 } });
  const iconA = icon({ id: 'p5-icon-a', x: 1240, y: 126, width: 280, height: 280, icon: 'file', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p5-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'warning', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p5-kicker', 'CHAPTER 02 · 条款攻防');
  const num = pn('p5-num', 5, C.onDarkMuted);
  const bigIndex = t({
    id: 'p5-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '02',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p5-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '条款攻防',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p5-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p5-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '认全必备条款，盯紧风险条款',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p5-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '合同不是签完就万事大吉：漏掉一条必备条款，可能让权利落空；放过一条风险条款，可能让利润归零。本关先认全九类必备条款，再进四个小游戏把红线条款挑出来。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = missionCard({
    id: 'p5-mission',
    x: 980,
    y: 300,
    width: 800,
    height: 330,
    iconName: 'list',
    title: '审查任务 · 三件要事',
    body: '① 认出合同必备的九类条款，知道缺失的后果；\n② 看懂风险数据看板，找到最容易踩的坑；\n③ 完成分拣台、翻牌、打地鼠、顺序连点四关。',
  });

  const hs1 = chapterHotspot({
    id: 'p5-hs-1',
    x: 148,
    y: 800,
    label: '必备条款',
    tip: '必备条款：当事人、标的、价款、交付验收、违约、保密与知识产权、争议解决、合同解除——九类条款缺一不可。',
    color: C.pink,
  });
  const hs2 = chapterHotspot({
    id: 'p5-hs-2',
    x: 420,
    y: 800,
    label: '高危红线',
    tip: '高危红线：无上限赔偿、随时单方解除、概不负责、放弃追偿、管辖不清，遇到这些条款就要停下来谈。',
    color: C.gold,
  });
  const hs3 = chapterHotspot({
    id: 'p5-hs-3',
    x: 692,
    y: 800,
    label: '缺失后果',
    tip: '缺失后果：主体不明找不到人；验收无标准收不回款；违约责任不清赔不了损；管辖不明维权成本翻倍。',
    color: C.pinkLine,
  });

  const cta = mkBtn({
    id: 'p5-cta',
    label: '进入：必备条款清单',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-clauses')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p5-skip',
    label: '直接去分拣台',
    x: 592,
    y: 868,
    width: 260,
    height: 56,
    kind: 'dark',
    icon: 'layers',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-sortgame')]);

  const hint = t({
    id: 'p5-hint',
    x: 880,
    y: 880,
    width: 800,
    height: 34,
    text: '点击三个热点看关键词，或选择路线：按顺序学，先去必备条款清单。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p5-footer', 5, '第 2 站 · 条款攻防（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hs1, hs2, hs3, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 700 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 740 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 850 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 2 站“条款攻防”。前面的主体资格审查是“找对人”，这一站要解决“写对事”。先看右侧任务卡：第一件小事是认出九类必备条款，知道每一类缺失会有什么后果；第二件是看懂风险数据看板，找到最常踩的坑；第三件是完成分拣台、翻牌、打地鼠、顺序连点四个小游戏。左下三个热点可以先点一点：“必备条款”告诉你九类条款，“高危红线”告诉你哪些条款必须停下来谈，“缺失后果”帮你理解为什么不能漏。想按顺序学的同学点「进入：必备条款清单」，想先玩一玩的点「直接去分拣台」。',
    goal: '明确第 2 站的三项任务，知道本节课要重点掌握“必备条款”与“风险条款”两条主线。',
    points: [
      '本关主线：先认全必备条款，再看风险数据，最后用四个小游戏实战。',
      '九类必备条款：当事人、标的、价款、交付验收、违约、保密与知产、争议解决、合同解除。',
      '高危红线条款要能一眼认出，并知道如何修改。',
      '缺失条款的后果，往往在纠纷发生后才显现。',
    ],
    question: '你见过或者听说过因为“合同没写清楚”而吃亏的例子吗？缺的是哪一条？',
    answer: '例如装修合同没写验收标准，完工后“算不算合格”各执一词；或者采购合同没写逾期违约金，对方拖延交货却难以索赔。引出“必备条款清单”的必要性。',
    operation: '点击左下角三个热点查看关键词提示；点击「进入：必备条款清单」进入第 6 页，或点击「直接去分拣台」跳到第 8 页；按 F 切换全屏。',
    transition: '先从最容易漏的地方开始：一张九宫格，认全合同的必备条款。',
  });
  return p;
}

// ================================================================ 06 合同必备条款九宫格

function buildClauses(): Page {
  const p = page('contract-clauses', '合同必备条款九宫格', LIGHT_BG);

  const kicker = kick('p6-kicker', '第 2 站 · 必备条款清单');
  const num = pn('p6-num', 6);
  const title = headTitle('p6-title', '合同必备条款九宫格：少一条都可能吃亏');
  const sub = headSub('p6-sub', '对照九类必备条款，看看每一类负责什么、缺了会怎样；点击右侧三个热点查看高频争议条款的缺失后果。');

  const clauseTable = table({
    id: 'p6-table',
    name: '合同九类必备条款对照表',
    x: 120,
    y: 272,
    width: 1080,
    height: 528,
    columns: ['必备条款', '核心作用', '缺失 / 写错的风险'],
    rows: [
      ['当事人信息', '明确合同主体与联系方式', '主体不明，追责找不到人'],
      ['标的与数量', '写清交易对象、规格与数量', '标的不清，交付易起争议'],
      ['价款与支付', '约定总价、税费、付款节点', '收款无据，回款周期失控'],
      ['交付与验收', '约定时间、地点、标准与异议期', '验收无标准，尾款难收'],
      ['违约责任', '明确违约情形与赔偿计算方式', '违约成本不清，损失难追'],
      ['保密与知识产权', '保护商业秘密、约定成果归属', '核心资产外流，成果归属不明'],
      ['争议解决', '约定管辖法院或仲裁机构', '管辖不明，维权成本大增'],
      ['合同解除', '约定解除条件与善后安排', '想退出却无依据，被长期绑定'],
      ['通知与送达', '约定送达地址、邮箱与视为送达', '找不到人，通知与催告可能无效'],
    ],
    columnWeights: [0.95, 1.75, 1.8],
    style: {
      headerBg: C.indigo,
      headerColor: C.onDark,
      rowBg: C.cream,
      altRowBg: '#F4F3FC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#2A294D',
      fontSize: 18,
      headerFontSize: 19,
      paddingX: 14,
      rowHeight: 52,
      headerHeight: 52,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const progressLabel = t({
    id: 'p6-progress-label',
    x: 120,
    y: 812,
    width: 1080,
    height: 28,
    text: '这份样例采购合同已覆盖 7 / 9 项必备条款（示例）：还缺“交付验收标准”与“保密与知识产权”。',
    style: { fontSize: 17, fontWeight: 600, color: C.indigo, valign: 'middle' },
  });
  const coverage = progress({
    id: 'p6-progress',
    name: '条款完备度进度条',
    x: 120,
    y: 848,
    width: 1080,
    height: 26,
    value: 78,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.indigo,
    fillColor2: C.pink,
    radius: 13,
    showLabel: true,
    labelColor: C.indigo,
    fontSize: 18,
    labelPosition: 'right',
  });

  // 右侧：采购合同条款骨架卡
  const paper = group(
    [
      shape('roundRect', { id: 'p6-paper-bg', x: 0, y: 0, width: 550, height: 366, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('roundRect', { id: 'p6-paper-head', x: 0, y: 0, width: 550, height: 58, radius: 24, fill: { type: 'solid', color: C.indigo } }),
      t({ id: 'p6-paper-title', x: 26, y: 10, width: 500, height: 38, text: '采购合同（节选）· 条款骨架', style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'p6-line-1', x: 28, y: 76, width: 494, height: 38, text: '第 3 条 标的：A4 复印纸 200 箱，70g', style: { fontSize: 18, fontWeight: 500, color: '#2A294D', valign: 'middle' } }),
      t({ id: 'p6-line-2', x: 28, y: 126, width: 494, height: 38, text: '第 5 条 价款：单价 98 元，含税，月结 30 天', style: { fontSize: 18, fontWeight: 500, color: '#2A294D', valign: 'middle' } }),
      t({ id: 'p6-line-3', x: 28, y: 176, width: 494, height: 38, text: '第 8 条 违约：逾期交货按日 0.05% 计违约金', style: { fontSize: 18, fontWeight: 500, color: '#2A294D', valign: 'middle' } }),
      t({ id: 'p6-line-4', x: 28, y: 226, width: 494, height: 38, text: '第 11 条 争议：提交甲方所在地法院管辖', style: { fontSize: 18, fontWeight: 500, color: '#2A294D', valign: 'middle' } }),
      t({ id: 'p6-line-5', x: 28, y: 276, width: 494, height: 38, text: '第 12 条 解除：逾期超过 15 日可书面解除', style: { fontSize: 18, fontWeight: 500, color: '#2A294D', valign: 'middle' } }),
      t({ id: 'p6-paper-tag', x: 28, y: 322, width: 494, height: 30, text: '已标注 5 处关键条款 · 仍缺 2 项必备条款', style: { fontSize: 15, fontWeight: 700, color: C.pinkDeep, valign: 'middle' } }),
    ],
    { id: 'p6-paper', x: 1250, y: 272, width: 550, height: 366 },
  );

  const hs1 = hotspot({
    id: 'p6-hs-1',
    x: 1300,
    y: 656,
    width: 48,
    height: 48,
    label: '标的条款',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.indigo,
    pulse: true,
    tipWidth: 330,
    tip: '标的条款缺失：说不清买什么、什么规格，交付时各执一词。写法：名称、型号、规格、数量、质量标准，必要时附技术附件。',
  });
  const hs2 = hotspot({
    id: 'p6-hs-2',
    x: 1480,
    y: 656,
    width: 48,
    height: 48,
    label: '违约条款',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.pinkDeep,
    pulse: true,
    tipWidth: 330,
    tip: '违约条款缺失：对方逾期或拒绝履行时没有计算依据。写法：列明违约情形、按日 0.05% 计违约金，并设置 5%–10% 的累计上限。',
  });
  const hs3 = hotspot({
    id: 'p6-hs-3',
    x: 1660,
    y: 656,
    width: 48,
    height: 48,
    label: '管辖条款',
    labelColor: C.indigo,
    labelPosition: 'bottom',
    color: C.goldDeep,
    pulse: true,
    tipWidth: 330,
    tip: '管辖条款缺失：只能按法定管辖，维权成本上升。写法：约定被告住所地法院，或明确具体的仲裁委员会，二者只能选其一。',
  });

  const tip = t({
    id: 'p6-tip',
    x: 1250,
    y: 782,
    width: 550,
    height: 66,
    text: '缺失三角：缺主体 → 找不到人；缺验收 → 收不回款；缺违约 → 赔不了损。',
    background: { type: 'solid', color: C.indigoTint },
    radius: 16,
    padding: 6,
    style: { fontSize: 18, fontWeight: 600, color: C.indigo, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const { prev, cta } = nav('p6', '继续：风险数据看板', 'contract-dashboard');
  const hint = t({
    id: 'p6-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '表格里每一行都要能说出“缺失的后果”；点击右侧三个圆点查看高频争议条款。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p6-footer', 6, '合同必备条款九宫格');

  add(p, kicker, num, title, sub, clauseTable, progressLabel, coverage, paper, hs1, hs2, hs3, tip, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(clauseTable, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(paper, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 540 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 580 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 620 });
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(coverage, 'barFill', { startMode: 'delay', delay: 600, duration: 1100 });
  animate(tip, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页把合同拆成九类必备条款，做成一张对照表。请学生逐行读：当事人信息、标的与数量、价款与支付、交付与验收、违约责任、保密与知识产权、争议解决、合同解除、通知与送达。每一行都问两个问题：它管什么？缺了会怎样？比如“验收标准”没写，尾款就可能收不回来；“违约责任”没写，对方拖延时你没有计算依据。右侧是一份采购合同节选：第 3、5、8、11、12 条都写到了，但还没有验收标准和保密知识产权条款，所以进度条显示 78%。请三位同学点击“标的条款 / 违约条款 / 管辖条款”三个圆点，看缺失后果与写法。最后提醒：九类条款不是死记硬背，而是审查时的查漏清单。',
    goal: '记住九类必备条款及其缺失后果，能对照一份合同节选判断“缺了哪几项”。',
    points: [
      '九类必备条款：当事人、标的数量、价款支付、交付验收、违约责任、保密知产、争议解决、合同解除、通知送达。',
      '缺失后果要能说具体：找不到人、收不回款、赔不了损、维权成本高。',
      '样例合同覆盖 7 / 9 项，缺验收标准与保密知产条款。',
      '热点示范了标的、违约、管辖三类条款的写法。',
    ],
    question: '如果一份合同只允许保留三类条款，你会保留哪三类？',
    answer: '建议保留：标的与验收（确定“交付什么、是否合格”）、价款与支付（确定“什么时候收钱”）、违约责任（确定“对方不履行怎么办”）。这三类决定了合同能不能落地、能不能追责。',
    operation: '逐行阅读左侧对照表；点击右侧三个热点查看缺失后果与写法；点击「继续：风险数据看板」进入第 7 页；按 F 切换全屏。',
    transition: '条款认全了，我们看看真实世界里哪些条款最容易出问题——进入数据看板。',
  });
  return p;
}

// ================================================================ 07 合同风险数据看板

function buildDashboard(): Page {
  const p = page('contract-dashboard', '合同风险数据看板', LIGHT_BG);

  const deco = icon({ id: 'p7-deco', x: 1720, y: 168, width: 100, height: 100, icon: 'chartPie', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p7-kicker', '第 2 站 · 数据看板');
  const num = pn('p7-num', 7);
  const title = headTitle('p7-title', '合同风险数据看板：风险都藏在哪里？', 1280);
  const sub = headSub('p7-sub', '先读两张图：哪些条款最常出问题？纠纷主要因什么而起？再点右上按钮切换“三条洞察”。', 1290);

  const riskChart = chart({
    id: 'p7-chart-risk',
    name: '高频风险条款命中率柱状图',
    x: 120,
    y: 272,
    width: 840,
    height: 420,
    chartType: 'bar',
    title: '企业合同高频风险条款命中率（示例）',
    categories: ['付款条件', '违约责任', '验收标准', '知识产权', '争议管辖', '保密义务'],
    series: [{ name: '风险命中率', values: [68, 61, 54, 47, 41, 33], color: C.indigo }],
    options: {
      palette: [C.indigo, C.pink, ...CHART_PALETTE],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 21,
      titleColor: C.indigo,
      textColor: '#4B4A70',
      axisColor: '#B9B5E0',
      gridColor: '#E7E5F6',
      background: C.cream,
      radius: 22,
      padding: 22,
      barRadius: 8,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const typeChart = chart({
    id: 'p7-chart-type',
    name: '合同纠纷类型分布环形图',
    x: 990,
    y: 272,
    width: 810,
    height: 420,
    chartType: 'donut',
    title: '合同纠纷类型分布（示例）',
    categories: ['付款与结算', '质量与验收', '交付延期', '违约责任', '其他'],
    series: [{ name: '占比', values: [34, 26, 21, 12, 7], color: C.indigo }],
    options: {
      palette: [C.indigo, C.pink, C.gold, C.ok, '#A5B4FC'],
      showLegend: true,
      showValues: true,
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 21,
      titleColor: C.indigo,
      textColor: '#4B4A70',
      background: C.cream,
      radius: 22,
      padding: 22,
      donutInner: 0.58,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  // 底部：三张 KPI 卡（初始显示）
  const kpiY = 716;
  const kpiH = 146;
  const kpiSpecs = [
    { num: '68%', title: '合同在“付款条件”上出过争议', sub: '付款节点、发票与验收不挂钩，是回款纠纷第一来源。' },
    { num: '30%', title: '违约金高于损失 30% 可请求调减', sub: '约定违约金过分高于实际损失的，可请求法院适当减少。' },
    { num: '45 天', title: '平均回款账期，越拖越难收', sub: '账期越长，坏账与资金占用成本越高，尽量分节点收款。' },
  ];
  const kpiChildren: SceneNode[] = [];
  kpiSpecs.forEach((spec, i) => {
    const x = i * 570;
    kpiChildren.push(
      shape('roundRect', { id: `p7-kpi-${i + 1}-bg`, x, y: 0, width: 540, height: kpiH, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: `p7-kpi-${i + 1}-num`, x: x + 24, y: 18, width: 180, height: 66, text: spec.num, style: { fontFamily: SERIF_FONT, fontSize: 48, fontWeight: 900, color: i === 1 ? C.pinkDeep : C.indigo, valign: 'middle' } }),
      t({ id: `p7-kpi-${i + 1}-title`, x: x + 210, y: 22, width: 312, height: 44, text: spec.title, style: { fontSize: 19, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3, wrap: true } }),
      t({ id: `p7-kpi-${i + 1}-sub`, x: x + 210, y: 78, width: 312, height: 54, text: spec.sub, style: { fontSize: 15, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
    );
  });
  const kpiCard = group(kpiChildren, { id: 'p7-kpi', name: '三项风险数据卡', x: 120, y: kpiY, width: 1680, height: kpiH });

  // 洞察面板（隐藏）：点击右上按钮切换
  const insightChildren: SceneNode[] = [
    shape('roundRect', { id: 'p7-insight-bg', x: 0, y: 0, width: 1680, height: kpiH, radius: 22, fill: { type: 'solid', color: C.indigo }, stroke: { color: C.indigoDeep, width: 2 }, shadow: cardShadow }),
    icon({ id: 'p7-insight-icon', x: 24, y: 20, width: 46, height: 46, icon: 'lightbulb', color: C.gold, strokeWidth: 2.1 }),
    t({ id: 'p7-insight-title', x: 84, y: 20, width: 640, height: 44, text: '三条洞察 · 从数据到动作', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
    t({ id: 'p7-insight-b1', x: 26, y: 70, width: 450, height: 64, text: '① 付款条件是争议第一来源：把付款节点与验收、发票挂钩。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    t({ id: 'p7-insight-b2', x: 496, y: 70, width: 450, height: 64, text: '② 违约金不是越高越好：过分高于损失会被调减，约定要可举证。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    t({ id: 'p7-insight-b3', x: 966, y: 70, width: 440, height: 64, text: '③ 验收标准要量化：写明“怎么算合格、几天内提异议”。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
  ];
  const backBtn = mkBtn({
    id: 'p7-kpi-back',
    label: '返回数据卡片',
    x: 1420,
    y: 48,
    width: 236,
    height: 50,
    kind: 'dark',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  interact(backBtn, 'click', [act.audio('contract-asset-click', false), act.hide('p7-insight', 'fade'), act.show('p7-kpi', 'rise')]);
  insightChildren.push(backBtn);
  const insight = group(insightChildren, { id: 'p7-insight', name: '三条数据洞察面板', x: 120, y: kpiY, width: 1680, height: kpiH, visible: false });

  const insightBtn = mkBtn({
    id: 'p7-insight-btn',
    label: '切换：三条洞察',
    x: 1440,
    y: 190,
    width: 360,
    height: 52,
    kind: 'soft',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 20,
  });
  interact(insightBtn, 'click', [act.audio('contract-asset-click', false), act.show('p7-insight', 'rise'), act.hide('p7-kpi', 'fade')]);
  animate(insightBtn, 'pop', { trigger: 'click', duration: 340 });

  const { prev, cta } = nav('p7', '继续：风险条款分拣台', 'contract-sortgame');
  const hint = t({
    id: 'p7-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '柱状图看“哪些条款最容易出问题”，环形图看“纠纷因何而起”；读图后点右上按钮切换洞察。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p7-footer', 7, '合同风险数据看板');

  add(p, deco, kicker, num, title, sub, insightBtn, riskChart, typeChart, kpiCard, insight, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(riskChart, 'chartReveal', { startMode: 'delay', delay: 200, duration: 1100 });
  animate(typeChart, 'chartReveal', { startMode: 'delay', delay: 320, duration: 1100 });
  animate(insightBtn, 'pop', { startMode: 'delay', delay: 540 });
  animate(kpiCard, 'riseIn', { startMode: 'delay', delay: 580, duration: 560 });
  animate(deco, 'sway', { startMode: 'delay', delay: 300, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页用两张图帮学生建立“风险优先级”。左边柱状图是课堂示例数据：付款条件 68%、违约责任 61%、验收标准 54%，是最容易出问题的三类条款；右边环形图显示纠纷起因，付款与结算占 34%，质量与验收占 26%。先请学生读图 20 秒，说出“如果只能先改两条，你会改哪两条”。然后点击右上角「切换：三条洞察」，三条结论会浮现：付款节点要挂钩、违约金要合理可举证、验收标准要量化。最后提醒：数据是示例，但排序符合实务中的高频争议；真正审查时要结合自己行业的风险雷达，后面第 27 页会展开。',
    goal: '能读懂柱状图与环形图，找出高频风险条款，并把数据结论转化为审查动作。',
    points: [
      '三类高频风险条款：付款条件、违约责任、验收标准。',
      '纠纷第一来源是付款与结算，其次是质量与验收。',
      '违约金不是越高越好：过分高于损失会被请求调减。',
      '验收标准要量化，写明合格标准与异议期限。',
    ],
    question: '“违约金约定得越高越能保护自己”这句话对吗？',
    answer: '不完全对。违约金过高会被对方请求法院或仲裁机构适当减少（司法实践中一般以超过实际损失 30% 为“过分高于”的参考），而且约定过高也要能举证实际损失；合理做法是约定可计算的违约计算方式，并设置合理上限。',
    operation: '点击右上「切换：三条洞察」用洞察面板替换底部三张数据卡；点击洞察面板里的「返回数据卡片」回到 KPI 卡片；点击「继续：风险条款分拣台」进入第 8 页。',
    transition: '数据告诉我们哪些条款最危险，接下来就到分拣台亲手分一分。',
  });
  return p;
}

// ================================================================ 玩法通用分支助手

/** 按变量当前值依次匹配多个取值：命中执行 onMatch，否则执行 otherwise */
function matchVar(variable: string, values: string[], onMatch: () => Action[], otherwise: () => Action[]): Action {
  const build = (index: number): Action[] => {
    if (index >= values.length) return otherwise();
    return [act.branch(when(variable, 'eq', values[index]), onMatch(), build(index + 1))];
  };
  return build(0)[0];
}

// ================================================================ 08 风险条款分拣台（玩法）

function buildSortGame(): Page {
  const p = page('contract-sortgame', '风险条款分拣台', GAME_BG);

  const deco = icon({ id: 'p8-deco', x: 1720, y: 168, width: 92, height: 92, icon: 'search', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p8-kicker', '玩法闯关 · SORT THE RISK');
  const num = pn('p8-num', 8);
  const title = headTitle('p8-title', '风险条款分拣台：红线还是绿线？');
  const sub = headSub('p8-sub', '逐条判断：这条条款是“必须修改的红线”，还是“可以接受的绿线”？判断正确自动进入下一条，5 条全对即通关。');

  // 左侧：玩法说明面板
  const tipCard = group(
    [
      shape('roundRect', { id: 'p8-tip-bg', x: 0, y: 0, width: 464, height: 76, radius: 16, fill: { type: 'solid', color: C.goldSoft }, stroke: { color: '#F5C268', width: 2 } }),
      t({
        id: 'p8-tip-text',
        x: 16,
        y: 10,
        width: 432,
        height: 56,
        text: '提示：红线看“单方免责、放弃权利、无上限”；绿线看“有上限、有期限、有对等”。',
        style: { fontSize: 16, fontWeight: 500, color: '#6B4A1D', lineHeight: 1.45, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'p8-tip', x: 28, y: 536, width: 464, height: 76, visible: false },
  );

  const resetBtn = mkBtn({
    id: 'p8-reset',
    label: '重新开始',
    x: 28,
    y: 468,
    width: 220,
    height: 54,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  const tipBtn = mkBtn({
    id: 'p8-tip-btn',
    label: '看判断提示',
    x: 268,
    y: 468,
    width: 224,
    height: 54,
    kind: 'ghost',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 18,
  });

  const leftPanel = group(
    [
      shape('roundRect', { id: 'p8-panel-bg', x: 0, y: 0, width: 520, height: 620, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({
        id: 'p8-badge',
        x: 28,
        y: 26,
        width: 270,
        height: 36,
        text: '玩法 · 分拣 5 条条款',
        background: { type: 'solid', color: C.pinkSoft },
        radius: 18,
        padding: 4,
        style: { fontSize: 17, fontWeight: 700, color: C.pinkDeep, align: 'center', valign: 'middle' },
      }),
      icon({ id: 'p8-panel-icon', x: 28, y: 84, width: 52, height: 52, icon: 'layers', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 15 }),
      t({ id: 'p8-panel-title', x: 92, y: 84, width: 400, height: 52, text: '三秒判断：这条能不能签？', style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p8-panel-rule',
        x: 28,
        y: 162,
        width: 464,
        height: 150,
        text: '• 红线条款：把不合理风险单方推给一方，必须修改；\n• 绿线条款：权利义务清楚、公平合理，可以接受；\n• 判对自动进入下一条，判错会摇晃并给出提示，可重试。',
        style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: 'p8-score',
        x: 28,
        y: 330,
        width: 464,
        height: 64,
        text: '已判对 {{contract_sort_score}} / 5 条',
        background: { type: 'solid', color: C.indigoTint },
        radius: 16,
        padding: 4,
        style: { fontSize: 28, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
      }),
      t({
        id: 'p8-status',
        x: 28,
        y: 408,
        width: 464,
        height: 34,
        text: '{{contract_sort_score >= 5 ? "全部判对！可以点「重新开始」再练一遍" : "看清楚：风险被单方面推给了谁？"}}',
        style: { fontSize: 18, fontWeight: 600, color: C.pinkDeep, align: 'center', valign: 'middle' },
      }),
      resetBtn,
      tipBtn,
      tipCard,
    ],
    { id: 'p8-panel', x: 120, y: 272, width: 520, height: 620 },
  );

  // 右侧：待分拣条款卡
  const clauseText = t({
    id: 'p8-clause-text',
    x: 56,
    y: 78,
    width: 1000,
    height: 150,
    text: '{{contract_sort_round == "0" ? "① 甲方有权随时单方面解除合同，且不承担任何责任。" : contract_sort_round == "1" ? "② 逾期付款每日按未付金额 0.03% 计违约金，累计不超过合同总额 5%。" : contract_sort_round == "2" ? "③ 货物一经交付概不退换，卖方不承担任何质量保证责任。" : contract_sort_round == "3" ? "④ 甲方应在收货后 7 个工作日内完成验收，逾期未提出书面异议视为验收合格。" : contract_sort_round == "4" ? "⑤ 乙方同意放弃就甲方逾期付款主张任何利息或违约金的权利。" : "5 条全部判完！点击左侧「重新开始」再练一遍，或继续下一关。"}}',
    style: { fontSize: 28, fontWeight: 700, color: C.ink, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const clauseCard = group(
    [
      shape('roundRect', { id: 'p8-clause-bg', x: 0, y: 0, width: 1100, height: 252, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('rect', { id: 'p8-clause-bar', x: 24, y: 36, width: 8, height: 180, radius: 4, fill: { type: 'solid', color: C.pink } }),
      t({
        id: 'p8-clause-badge',
        x: 56,
        y: 26,
        width: 220,
        height: 34,
        text: '待分拣条款',
        background: { type: 'solid', color: C.indigoTint },
        radius: 17,
        padding: 4,
        style: { fontSize: 16, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
      }),
      clauseText,
    ],
    { id: 'p8-clause', x: 700, y: 272, width: 1100, height: 252 },
  );
  const clauseShakeReal = shakeClip(clauseCard, '条款卡错误摇晃');

  const redBtn = mkBtn({
    id: 'p8-red',
    label: '红线 · 必须修改',
    x: 760,
    y: 560,
    width: 430,
    height: 92,
    kind: 'danger',
    icon: 'warning',
    iconPosition: 'left',
    fontSize: 26,
  });
  const greenBtn = mkBtn({
    id: 'p8-green',
    label: '绿线 · 可以接受',
    x: 1230,
    y: 560,
    width: 430,
    height: 92,
    kind: 'ok',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 26,
  });

  const ruleHint = t({
    id: 'p8-hint',
    x: 760,
    y: 676,
    width: 960,
    height: 38,
    text: '判断依据：这条约定是否公平对等、责任边界是否清楚、有没有设置上限或期限。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const feedback = toastNode('p8-feedback', 760, 730, 960, 60, '{{contract_sort_tip}}', { bg: C.indigo, color: C.onDark, fontSize: 21 });
  const winBanner = banner({
    id: 'p8-win',
    x: 780,
    y: 380,
    width: 940,
    height: 140,
    icon: 'trophy',
    tone: 'ok',
    title: '5 条全部判对，分拣台通关！',
    body: '记住：红线条款把风险单方面推给一方；绿线条款权利义务清楚，有期限也有上限。',
  });
  const confetti = effect({
    id: 'p8-confetti',
    name: '通关彩带特效',
    x: 700,
    y: 272,
    width: 1100,
    height: 620,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 判定动作：共用同一套正确 / 错误反馈
  const onCorrect = (): Action[] => [
    act.audio('contract-asset-click', false),
    act.addVar('contract_sort_score', '1'),
    act.addVar('contract_sort_round', '1'),
    act.setVar('contract_sort_tip', '判断正确！已切换到下一条。'),
    act.show('p8-feedback', 'pop'),
    act.branch(when('contract_sort_round', 'gte', '5'), [
      act.setVar('contract_sort_tip', '5 条全部判对，分拣台通关！'),
      act.show('p8-win', 'pop'),
      act.show('p8-confetti', 'none'),
      act.audio('contract-asset-success', false),
    ], []),
    act.wait(1000),
    act.hide('p8-feedback', 'fade'),
  ];
  const onWrong = (): Action[] => [
    act.audio('contract-asset-alert', false),
    act.setVar('contract_sort_tip', '再想想：这条约定是否把风险单方面推给了一方？'),
    act.show('p8-feedback', 'pop'),
    act.play('p8-clause', clauseShakeReal.id),
    act.wait(1000),
    act.hide('p8-feedback', 'fade'),
  ];

  const onDoneClick = (): Action[] => [
    act.audio('contract-asset-click', false),
    act.setVar('contract_sort_tip', '已经全部判对啦，点「重新开始」再练一次。'),
    act.show('p8-feedback', 'pop'),
    act.wait(1000),
    act.hide('p8-feedback', 'fade'),
  ];
  interact(redBtn, 'click', [matchVar('contract_sort_round', ['0', '2', '4'], onCorrect, onWrong)], { condition: when('contract_sort_round', 'lt', '5') });
  interact(greenBtn, 'click', [matchVar('contract_sort_round', ['1', '3'], onCorrect, onWrong)], { condition: when('contract_sort_round', 'lt', '5') });
  interact(redBtn, 'click', onDoneClick(), { condition: when('contract_sort_round', 'gte', '5') });
  interact(greenBtn, 'click', onDoneClick(), { condition: when('contract_sort_round', 'gte', '5') });
  animate(redBtn, 'pop', { trigger: 'click', duration: 300 });
  animate(greenBtn, 'pop', { trigger: 'click', duration: 300 });

  const resetState = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_sort_round', '0'),
    act.setVar('contract_sort_score', '0'),
    act.setVar('contract_sort_tip', ''),
    act.hide('p8-win', 'none'),
    act.hide('p8-confetti', 'none'),
    act.hide('p8-feedback', 'none'),
    act.hide('p8-tip', 'none'),
  ];
  interact(resetBtn, 'click', resetState(true));
  interact(tipBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p8-tip', 'rise')]);

  const { prev, cta } = nav('p8', '下一关：条款改写翻牌', 'contract-flipgame');
  const hint = t({
    id: 'p8-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点红色或绿色按钮分拣条款；点「重新开始」或按 R 清空进度重玩；通关后出现彩带。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p8-footer', 8, '风险条款分拣台');

  add(p, deco, kicker, num, title, sub, leftPanel, clauseCard, redBtn, greenBtn, ruleHint, feedback, winBanner, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetState(false));
  interact(p, 'keyDown', resetState(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(leftPanel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(clauseCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(redBtn, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(greenBtn, 'zoomIn', { startMode: 'delay', delay: 560 });
  animate(ruleHint, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在进入分拣台小游戏。规则很简单：屏幕上一次出现一条合同条款，请判断它是“必须修改的红线”，还是“可以接受的绿线”。比如第一条“甲方有权随时单方面解除合同且不承担任何责任”，这是典型的红线——风险全推给了对方；第二条“逾期付款每日按 0.03% 计违约金，累计不超过合同总额 5%”，有计算方式也有上限，是可以接受的绿线。请学生轮流上台点击按钮：判对会自动进入下一条，“已判对 x / 5 条”同步增加；判错条款卡片会左右摇晃并给出提示，可以继续尝试。5 条全部判对会出现通关横幅和彩带。想重新挑战就点「重新开始」或按 R 键。',
    goal: '通过逐条判断，学会区分“红线条款”与“绿线条款”，并能说出判断依据。',
    points: [
      '红线条款的典型特征：单方免责、放弃权利、无上限责任、随时解除。',
      '绿线条款的典型特征：有计算方式、有上限、有期限、权利义务对等。',
      '判对自动进入下一条；判错可重试并查看提示。',
      '通关后可点「重新开始」或按 R 重玩，便于课堂多轮练习。',
    ],
    question: '“货物一经交付概不退换，卖方不承担质量保证责任”为什么是红线？应该怎么改？',
    answer: '因为它完全排除了卖方的质量责任，买方的救济权利落空。应改为约定质量保证期，保证期内出现质量问题由卖方负责修理、更换或退货，并约定响应时限。',
    operation: '点击「红线 · 必须修改」或「绿线 · 可以接受」按钮作答；点「看判断提示」展开判断口诀；点「重新开始」或按 R 重置；按 F 切换全屏；点击「下一关：条款改写翻牌」进入第 9 页。',
    transition: '会判断还不够，下一关我们把最容易踩坑的六条条款“改写前后”翻出来对比。',
  });
  return p;
}

// ================================================================ 09 条款改写前后翻牌（玩法）

function buildFlipGame(): Page {
  const p = page('contract-flipgame', '条款改写前后翻牌', GAME_BG);

  const deco = icon({ id: 'p9-deco', x: 1378, y: 170, width: 84, height: 84, icon: 'refresh', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p9-kicker', '玩法闯关 · FLIP & REWRITE');
  const num = pn('p9-num', 9);
  const title = headTitle('p9-title', '条款改写前后翻牌：六个高危条款怎么改', 1240);
  const sub = headSub('p9-sub', '点击卡片翻面，对比“原条款的风险”与“改写后的写法”；6 张全部翻开即通关。可点计时器给自己 60 秒挑战。', 1260);

  const countdown = timer({
    id: 'p9-timer',
    name: '翻牌挑战 60 秒计时器',
    x: 1500,
    y: 160,
    width: 290,
    height: 100,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.indigo, bg: C.cream, borderColor: C.rule, accent: C.pink, fontSize: 32, radius: 20 },
    shadow: cardShadow,
  });

  const cardSpecs = [
    {
      tag: '违约责任',
      frontTitle: '原条款：违约金按合同总额 30% 支付',
      frontBody: '风险：明显过高，可能被法院调减，也难以举证实际损失。\n点击翻面看改写 →',
      backTitle: '改写后：按日计违约金 + 设上限',
      backBody: '逾期交付按日 0.05% 计违约金，累计不超过合同总额 10%；不足弥补损失的，按实际损失赔偿。',
    },
    {
      tag: '付款节点',
      frontTitle: '原条款：验收后 12 个月内付清全款',
      frontBody: '风险：账期过长，回款风险全部压在卖方。\n点击翻面看改写 →',
      backTitle: '改写后：三笔付款节点',
      backBody: '签约付 30% 预付款，发货前付 40%，验收合格后 30 日内付清 30%。',
    },
    {
      tag: '验收标准',
      frontTitle: '原条款：甲方满意后视为验收合格',
      frontBody: '风险：“满意”没有客观标准，验收可能被无限拖延。\n点击翻面看改写 →',
      backTitle: '改写后：按附件标准 + 异议期',
      backBody: '按附件《验收标准》在 7 个工作日内完成验收；逾期未提书面异议视为验收合格。',
    },
    {
      tag: '争议管辖',
      frontTitle: '原条款：双方各自向所在地法院起诉',
      frontBody: '风险：管辖约定不明，可能引发管辖争议、拉高维权成本。\n点击翻面看改写 →',
      backTitle: '改写后：被告住所地法院或仲裁',
      backBody: '因本合同发生的争议，由被告住所地人民法院管辖；也可约定提交明确的仲裁委员会仲裁。',
    },
    {
      tag: '知识产权',
      frontTitle: '原条款：成果归甲方，乙方保留全部组件',
      frontBody: '风险：交付成果权属割裂，甲方无法自由使用。\n点击翻面看改写 →',
      backTitle: '改写后：定制成果与既有组件分开',
      backBody: '定制部分著作权归甲方；乙方保留既有通用组件著作权，并授予甲方永久、免费、可转让的使用许可。',
    },
    {
      tag: '保密条款',
      frontTitle: '原条款：双方应对合同内容保密',
      frontBody: '风险：没有保密期限，泄密后难以追责。\n点击翻面看改写 →',
      backTitle: '改写后：明确期限与违约责任',
      backBody: '保密期限自签约起至合同终止后 3 年；违反者赔偿由此造成的全部实际损失。',
    },
  ];

  const cards = cardSpecs.map((spec, i) => flip({
    id: `p9-card-${i + 1}`,
    name: `翻牌 · ${spec.tag}`,
    x: 120 + (i % 3) * 550,
    y: 300 + Math.floor(i / 3) * 250,
    width: 520,
    height: 232,
    radius: 24,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    front: {
      title: spec.frontTitle,
      body: spec.frontBody,
      background: i % 2 === 0 ? C.indigo : '#4A3EA8',
      color: C.onDark,
      accent: C.pink,
    },
    back: {
      title: spec.backTitle,
      body: spec.backBody,
      background: '#F5FBF8',
      color: C.ink,
      accent: C.ok,
    },
  }));

  const pills = cardSpecs.map((spec, i) => t({
    id: `p9-pill-${i + 1}`,
    x: 120 + (i % 3) * 550 + 392,
    y: 300 + Math.floor(i / 3) * 250 + 14,
    width: 112,
    height: 34,
    text: '已翻开',
    visible: false,
    background: { type: 'solid', color: C.okSoft },
    radius: 17,
    padding: 2,
    style: { fontSize: 15, fontWeight: 700, color: '#0B6E52', align: 'center', valign: 'middle' },
  }));

  const countText = t({
    id: 'p9-count',
    x: 120,
    y: 798,
    width: 380,
    height: 46,
    text: '已翻开 {{contract_flip_count}} / 6 张',
    background: { type: 'solid', color: C.indigoTint },
    radius: 14,
    padding: 4,
    style: { fontSize: 22, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const resetBtn = mkBtn({
    id: 'p9-reset',
    label: '重新翻牌',
    x: 520,
    y: 792,
    width: 190,
    height: 52,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  const hint = t({
    id: 'p9-hint',
    x: 730,
    y: 796,
    width: 920,
    height: 42,
    text: '先猜“原条款哪里有坑”，再翻面看改写；右上角计时器可给自己 60 秒挑战。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  const winBanner = banner({
    id: 'p9-win',
    x: 560,
    y: 400,
    width: 800,
    height: 136,
    icon: 'trophy',
    tone: 'ok',
    title: '6 张全部翻完，改写挑战通关！',
    body: '改写的核心：把模糊变具体、把无限变有限、把单方变对等。',
  });
  const confetti = effect({
    id: 'p9-confetti',
    name: '翻牌通关彩带特效',
    x: 120,
    y: 300,
    width: 1620,
    height: 500,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  cards.forEach((card, i) => {
    const n = i + 1;
    interact(card, 'click', [
      act.branch(when(`contract_flip_${n}`, 'falsy'), [
        act.setVar(`contract_flip_${n}`, '1'),
        act.addVar('contract_flip_count', '1'),
        act.show(`p9-pill-${n}`, 'pop'),
        act.audio('contract-asset-click', false),
        act.branch(when('contract_flip_count', 'gte', '6'), [
          act.show('p9-win', 'pop'),
          act.show('p9-confetti', 'none'),
          act.audio('contract-asset-success', false),
        ], []),
      ], []),
    ]);
  });

  const resetFlips: Action[] = [
    act.setVar('contract_flip_count', '0'),
    act.setVar('contract_flip_1', '0'),
    act.setVar('contract_flip_2', '0'),
    act.setVar('contract_flip_3', '0'),
    act.setVar('contract_flip_4', '0'),
    act.setVar('contract_flip_5', '0'),
    act.setVar('contract_flip_6', '0'),
    act.hide('p9-pill-1', 'none'),
    act.hide('p9-pill-2', 'none'),
    act.hide('p9-pill-3', 'none'),
    act.hide('p9-pill-4', 'none'),
    act.hide('p9-pill-5', 'none'),
    act.hide('p9-pill-6', 'none'),
    act.hide('p9-win', 'none'),
    act.hide('p9-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('contract-asset-click', false), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 320 });

  const { prev, cta } = nav('p9', '下一关：违约金打地鼠', 'contract-whack');
  const footer = ft('p9-footer', 9, '条款改写前后翻牌');

  add(p, deco, kicker, num, title, sub, countdown, ...cards, ...pills, countText, resetBtn, hint, winBanner, confetti, prev, cta, footer);

  interact(p, 'pageEnter', resetFlips);
  interact(p, 'keyDown', [act.audio('contract-asset-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 220 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 70, duration: 560 }));
  animate(deco, 'float', { startMode: 'delay', delay: 320, duration: 5200 });
  animate(countText, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关是“条款改写前后翻牌”。屏幕上有 6 张卡，每张正面是“原条款 + 风险”，背面是“改写后的写法”。请学生先看正面猜一猜：这条哪里有问题？然后点击卡片翻面核对。比如违约责任那一张：原条款写“违约金按合同总额 30% 支付”，看起来很有威慑力，但明显过高，可能被调减；改写后变成“按日 0.05% 计、累计不超过 10%，不足部分按实际损失赔偿”，既有计算方式又有上限，更容易被支持。6 张全部翻开后，右上角计数会变成 6 / 6，并弹出通关横幅和彩带。右上角计时器可以点一下，给自己 60 秒挑战。',
    goal: '通过 6 组“原条款 → 改写后”的对比，掌握改写风险条款的三个方向：具体化、设上限、求对等。',
    points: [
      '改写方向一：把模糊变具体——验收标准、异议期、响应时限。',
      '改写方向二：把无限变有限——违约金按日计算并设上限、赔偿区分直接与间接损失。',
      '改写方向三：把单方变对等——管辖、知识产权、保密期限与违约责任要相互对应。',
      '6 张全部翻开即通关；点「重新翻牌」或按 R 可重置卡片与计数。',
    ],
    question: '“验收后 12 个月内付清全款”改成“三笔付款节点”后，对卖方最大的好处是什么？',
    answer: '把回款风险分散到签约、发货前和验收后三个阶段：预付款覆盖成本、发货前款锁定利润、尾款与验收挂钩，避免全部货款都被拖到最后。',
    operation: '点击任意卡片翻面查看改写前后的对比；翻开的卡片右上角出现“已翻开”标记，全部 6 张翻开后弹出通关横幅与彩带；点击右上角计时器可启动 60 秒倒计时；点「重新翻牌」或按 R 重置；点击「下一关：违约金打地鼠」进入第 10 页。',
    transition: '条款改得再好，违约金也要会算——下一关我们边算边敲地鼠。',
  });
  return p;
}

// ================================================================ 10 违约金计算打地鼠（玩法）

function buildWhackGame(): Page {
  const p = page('contract-whack', '违约金计算打地鼠', GAME_BG);

  const kicker = kick('p10-kicker', '玩法闯关 · WHACK & CALCULATE');
  const num = pn('p10-num', 10);
  const title = headTitle('p10-title', '违约金计算打地鼠：逾期几天该赔？');
  const sub = headSub('p10-sub', '合同总价 150 万元，逾期交货每日按合同总额 0.05% 支付违约金；实际损失 4,500 元，相当于几天的违约金？算几天违约金，就敲几只地鼠。');

  // 左侧：题面与计数面板
  const tipCard = group(
    [
      shape('roundRect', { id: 'p10-tip-bg', x: 0, y: 0, width: 480, height: 112, radius: 16, fill: { type: 'solid', color: C.goldSoft }, stroke: { color: '#F5C268', width: 2 } }),
      t({
        id: 'p10-tip-text',
        x: 16,
        y: 10,
        width: 448,
        height: 92,
        text: '提示：先算日违约金——150 万元 × 0.05% = 750 元/天；再用实际损失 4,500 元 ÷ 750 元/天 = 6 天。6 天违约金，就敲 6 只地鼠！',
        style: { fontSize: 17, fontWeight: 500, color: '#6B4A1D', lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'p10-tip', x: 150, y: 456, width: 480, height: 112, visible: false },
  );
  const resetBtn = mkBtn({
    id: 'p10-reset',
    label: '重新开始',
    x: 30,
    y: 384,
    width: 218,
    height: 54,
    kind: 'accent',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 20,
  });
  const tipBtn = mkBtn({
    id: 'p10-tip-btn',
    label: '看计算提示',
    x: 264,
    y: 384,
    width: 214,
    height: 54,
    kind: 'ghost',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 18,
  });

  const panel = group(
    [
      shape('roundRect', { id: 'p10-panel-bg', x: 0, y: 0, width: 540, height: 620, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({
        id: 'p10-badge',
        x: 30,
        y: 24,
        width: 250,
        height: 36,
        text: '违约金 · 先算后敲',
        background: { type: 'solid', color: C.pinkSoft },
        radius: 18,
        padding: 4,
        style: { fontSize: 17, fontWeight: 700, color: C.pinkDeep, align: 'center', valign: 'middle' },
      }),
      t({ id: 'p10-step-1', x: 30, y: 74, width: 480, height: 42, text: '① 日违约金 = 150 万 × 0.05% = 750 元', style: { fontSize: 23, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p10-step-2', x: 30, y: 124, width: 480, height: 42, text: '② 4,500 元 ÷ 750 元/天 = ? 天', style: { fontSize: 23, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p10-ask', x: 30, y: 176, width: 480, height: 66, text: '问：相当于几天的违约金？算几天违约金，就敲几只地鼠。', style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
      t({
        id: 'p10-counter',
        x: 30,
        y: 254,
        width: 480,
        height: 62,
        text: '已敲击 {{contract_whack_hits}} / 6 只',
        background: { type: 'solid', color: C.indigoTint },
        radius: 16,
        padding: 4,
        style: { fontSize: 30, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
      }),
      t({
        id: 'p10-state',
        x: 30,
        y: 326,
        width: 480,
        height: 34,
        text: '{{contract_whack_hits == "6" ? "达标！6 天违约金敲满" : "多敲一天可不算"}}',
        style: { fontSize: 19, fontWeight: 600, color: C.pinkDeep, align: 'center', valign: 'middle' },
      }),
      resetBtn,
      tipBtn,
      tipCard,
    ],
    { id: 'p10-panel', x: 120, y: 272, width: 540, height: 620 },
  );

  // 右侧：3×3 地鼠场地
  const boardBg = shape('roundRect', {
    id: 'p10-board-bg',
    name: '地鼠场地底板',
    x: 700,
    y: 272,
    width: 1120,
    height: 620,
    radius: 32,
    fill: { type: 'linear', color: '#F0EEFD', color2: '#DDD8F8', angle: 160, opacity: 1 },
    stroke: { color: '#BEB8EC', width: 2 },
    shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'p10-board-status',
    x: 900,
    y: 284,
    width: 720,
    height: 46,
    text: '已敲击 {{contract_whack_hits}} / 6 只 · 敲够 6 只即判赔',
    style: { fontSize: 27, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const boardDeco = icon({ id: 'p10-board-deco', x: 1716, y: 292, width: 72, height: 72, icon: 'target', color: '#B0A9E6', strokeWidth: 1.8 });

  const molePositions = [
    { x: 900, y: 372 }, { x: 1160, y: 372 }, { x: 1420, y: 372 },
    { x: 900, y: 548 }, { x: 1160, y: 548 }, { x: 1420, y: 548 },
    { x: 900, y: 724 }, { x: 1160, y: 724 }, { x: 1420, y: 724 },
  ];
  const moundLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    moundLayer.push(shape('ellipse', {
      id: `p10-mound-${n}`,
      x: pos.x + 6,
      y: pos.y + 62,
      width: 188,
      height: 62,
      fill: { type: 'solid', color: '#BDB4F0' },
      stroke: { color: '#8479D6', width: 2 },
    }));
    const mole = btn({
      id: `p10-mole-${n}`,
      name: `地鼠 ${n}`,
      x: pos.x,
      y: pos.y,
      width: 200,
      height: 104,
      label: '地鼠',
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: { background: '#6D5BD0', hoverBackground: '#8070E0', textColor: '#FFF8FF', fontSize: 24, fontWeight: 700, radius: 44, borderColor: '#4A3EA8', borderWidth: 3, paddingX: 16 },
    });
    moleButtons.push(mole);
    moundLayer.push(mole);
  });

  const winBanner = banner({
    id: 'p10-win',
    x: 900,
    y: 486,
    width: 720,
    height: 136,
    icon: 'trophy',
    tone: 'ok',
    title: '通关成功！6 天违约金敲中',
    body: '150 万 × 0.05% = 750 元/天；4,500 ÷ 750 = 6 天。违约金按日计算，要看清“计算基数”和“日费率”。',
  });
  const spark = effect({
    id: 'p10-spark',
    name: '敲击星光特效',
    x: 700,
    y: 272,
    width: 1120,
    height: 620,
    kind: 'sparkles',
    colors: [C.pink, C.gold, C.onDark],
    count: 16,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'p10-confetti',
    name: '通关彩带特效',
    x: 700,
    y: 272,
    width: 1120,
    height: 620,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 每只地鼠：点击 → 计数 +1 并缩回洞中；敲满 6 只 → 通关横幅 + 彩带；已达标后再点则摇晃提醒
  moleButtons.forEach((mole) => {
    const moleShake = shakeClip(mole, '敲多提醒');
    interact(mole, 'click', [
      act.audio('contract-asset-click', false),
      act.branch(when('contract_whack_hits', 'lt', '6'), [
        act.addVar('contract_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('p10-spark', 'none'),
        act.branch(when('contract_whack_hits', 'gte', '6'), [
          act.show('p10-win', 'pop'),
          act.show('p10-confetti', 'none'),
          act.audio('contract-asset-success', false),
        ], []),
      ], [
        act.play(mole.id, moleShake.id),
      ]),
    ]);
  });

  const resetWhack = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_whack_hits', '0'),
    act.hide('p10-win', 'none'),
    act.hide('p10-spark', 'none'),
    act.hide('p10-confetti', 'none'),
    act.hide('p10-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ];
  interact(resetBtn, 'click', resetWhack(true));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 320 });
  interact(tipBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p10-tip', 'rise')]);
  animate(tipBtn, 'pop', { trigger: 'click', duration: 320 });

  const { prev, cta } = nav('p10', '下一关：流程七步连点', 'contract-order');
  const hint = t({
    id: 'p10-hint',
    x: 700,
    y: 920,
    width: 1100,
    height: 32,
    text: '敲够 6 只即判赔；点「重新开始」清空计数并让地鼠全部回洞；按 R 也能重置。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p10-footer', 10, '违约金计算打地鼠');

  add(p, kicker, num, title, sub, panel, boardBg, boardStatus, boardDeco, ...moundLayer, winBanner, spark, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', resetWhack(false));
  interact(p, 'keyDown', resetWhack(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(boardDeco, 'sway', { startMode: 'delay', delay: 380, duration: 6800 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 660 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 520 + i * 40, duration: 460 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来玩一关“违约金计算打地鼠”。先读题：合同总价 150 万元，约定逾期交货每日按合同总额 0.05% 支付违约金；实际损失是 4,500 元，问相当于几天的违约金。请学生先自己算：150 万 × 0.05% = 750 元/天；4,500 ÷ 750 = 6 天。6 天违约金，就敲 6 只地鼠。每敲一只，面板上的“已敲击 x / 6 只”就会加 1；敲满 6 只出现通关横幅并撒下彩带。如果算不清，可以先点「看计算提示」；想重来，点「重新开始」或按 R 键，计数清零、地鼠全部回洞。敲多了也没关系，再点只会摇晃提醒，不会扣分。通过这道题记住：违约金计算要看清“计算基数”和“日费率”。',
    goal: '能根据合同总额、日费率和实际损失计算违约金天数，并用打地鼠游戏巩固“先算后敲”。',
    points: [
      '日违约金 = 合同总额 × 日费率 = 150 万 × 0.05% = 750 元/天。',
      '相当于每天违约金的天数 = 实际损失 ÷ 日违约金 = 4,500 ÷ 750 = 6 天。',
      '违约金计算三要素：计算基数、费率、期间；缺一项就可能算错。',
      '通关条件：敲满 6 只地鼠；点「重新开始」或按 R 可重置。',
    ],
    question: '如果合同约定“违约金累计不超过合同总额的 5%”，本题的 6 天违约金有没有超过上限？',
    answer: '没有。6 天违约金为 4,500 元，占 150 万元的 0.3%，远低于 5% 上限（7.5 万元）；上限条款的作用是防止长期违约时违约金无限累积。',
    operation: '点击任意地鼠敲击，左侧“已敲击 x / 6 只”与场地顶部计数同步更新；点「看计算提示」查看计算过程；点「重新开始」或按 R 重置计数与地鼠；按 F 切换全屏；点击「下一关：流程七步连点」进入第 11 页。',
    transition: '会算违约金了，下一步是把审查流程按正确顺序点出来——进入七步连点。',
  });
  return p;
}

// ================================================================ 11 审查流程七步连点（玩法）

function buildOrderGame(): Page {
  const p = page('contract-order', '审查流程七步连点', GAME_BG);

  const deco = icon({ id: 'p11-deco', x: 1720, y: 166, width: 96, height: 96, icon: 'refresh', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p11-kicker', '玩法闯关 · STEP BY STEP');
  const num = pn('p11-num', 11);
  const title = headTitle('p11-title', '审查流程七步连点：顺序错了就重来');
  const sub = headSub('p11-sub', '按“审查七步”的先后顺序依次点击卡片：点对出现绿色对勾并推进进度，点错会摇晃并提示当前应点的步骤。');

  const stepSpecs = [
    { title: '明确目的', desc: '弄清交易背景与最在意的风险' },
    { title: '核验主体', desc: '查执照、授权、资质与履约能力' },
    { title: '通读全文', desc: '通读合同，标记异常条款' },
    { title: '对照清单', desc: '用必备条款清单查漏补缺' },
    { title: '评估风险', desc: '红线 / 黄线 / 绿线分级' },
    { title: '提出修改', desc: '输出修订稿与谈判要点' },
    { title: '复核签署', desc: '审批、用印、版本核对与归档' },
  ];

  const cards: GroupNode[] = [];
  stepSpecs.forEach((spec, i) => {
    const n = i + 1;
    const x = 120 + (i % 4) * 420;
    const y = i < 4 ? 322 : 518;
    const checkIcon = icon({
      id: `p11-check-${n}`,
      x: 334,
      y: 14,
      width: 36,
      height: 36,
      icon: 'check',
      color: C.ok,
      strokeWidth: 2.4,
      background: { type: 'solid', color: C.okSoft },
      radius: 12,
      visible: false,
    });
    const card = group(
      [
        shape('roundRect', { id: `p11-card-${n}-bg`, x: 0, y: 0, width: 390, height: 160, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        shape('roundRect', { id: `p11-card-${n}-num-bg`, x: 16, y: 16, width: 48, height: 32, radius: 16, fill: { type: 'solid', color: C.indigo } }),
        t({ id: `p11-card-${n}-num`, x: 16, y: 16, width: 48, height: 32, text: `0${n}`, style: { fontSize: 15, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle' } }),
        t({ id: `p11-card-${n}-title`, x: 76, y: 12, width: 236, height: 40, text: spec.title, style: { fontSize: 23, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
        t({ id: `p11-card-${n}-desc`, x: 18, y: 68, width: 354, height: 70, text: spec.desc, style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
        checkIcon,
      ],
      { id: `p11-step-${n}`, name: `流程卡 ${n} · ${spec.title}`, x, y, width: 390, height: 160 },
    );
    cards.push(card);

    const shake = shakeClip(card, '顺序错误摇晃');
    const onRight = (): Action[] => [
      act.audio('contract-asset-click', false),
      act.show(`p11-check-${n}`, 'pop'),
      act.addVar('contract_flow_done', '1'),
      act.setVar('contract_flow_tip', `顺序正确：第 ${n} 步「${spec.title}」已完成。`),
      act.show('p11-feedback', 'pop'),
      act.branch(when('contract_flow_done', 'gte', '7'), [
        act.setVar('contract_flow_tip', '七步全部完成，审查流程通关！'),
        act.show('p11-win', 'pop'),
        act.show('p11-confetti', 'none'),
        act.audio('contract-asset-success', false),
      ], []),
      act.wait(900),
      act.hide('p11-feedback', 'fade'),
    ];
    const onWrong = (): Action[] => [
      act.audio('contract-asset-alert', false),
      act.setVar('contract_flow_tip', '顺序不对：请按 ① → ⑦ 的顺序，先点当前应点的步骤。'),
      act.show('p11-feedback', 'pop'),
      act.play(card.id, shake.id),
      act.wait(900),
      act.hide('p11-feedback', 'fade'),
    ];
    const onDoneTip = (): Action[] => [
      act.setVar('contract_flow_tip', '七步已经全部完成，点「重新开始」可再练一次。'),
      act.show('p11-feedback', 'pop'),
      act.wait(900),
      act.hide('p11-feedback', 'fade'),
    ];
    interact(card, 'click', onRight(), { condition: when('contract_flow_done', 'eq', String(i)) });
    interact(card, 'click', [act.branch(when('contract_flow_done', 'lt', '7'), onWrong(), onDoneTip())], { condition: when('contract_flow_done', 'neq', String(i)) });
  });

  const statusText = t({
    id: 'p11-status',
    x: 120,
    y: 704,
    width: 900,
    height: 46,
    text: '{{contract_flow_done == "0" ? "下一步：① 明确目的" : contract_flow_done == "1" ? "下一步：② 核验主体" : contract_flow_done == "2" ? "下一步：③ 通读全文" : contract_flow_done == "3" ? "下一步：④ 对照清单" : contract_flow_done == "4" ? "下一步：⑤ 评估风险" : contract_flow_done == "5" ? "下一步：⑥ 提出修改" : contract_flow_done == "6" ? "下一步：⑦ 复核签署" : "七步全部完成！点「重新开始」可重走审查七步。"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 14,
    padding: 4,
    style: { fontSize: 20, fontWeight: 700, color: C.indigo, valign: 'middle' },
  });
  const countPill = t({
    id: 'p11-count',
    x: 1040,
    y: 704,
    width: 300,
    height: 46,
    text: '已完成 {{contract_flow_done}} / 7 步',
    background: { type: 'solid', color: C.pinkSoft },
    radius: 14,
    padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.pinkDeep, align: 'center', valign: 'middle' },
  });
  const resetBtn = mkBtn({
    id: 'p11-reset',
    label: '重新开始',
    x: 1360,
    y: 700,
    width: 200,
    height: 56,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  const hintBtn = mkBtn({
    id: 'p11-hint-btn',
    label: '看口诀',
    x: 1580,
    y: 700,
    width: 190,
    height: 56,
    kind: 'ghost',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 18,
  });
  const tipCard = group(
    [
      shape('roundRect', { id: 'p11-tip-bg', x: 0, y: 0, width: 1280, height: 58, radius: 16, fill: { type: 'solid', color: C.goldSoft }, stroke: { color: '#F5C268', width: 2 } }),
      t({
        id: 'p11-tip-text',
        x: 18,
        y: 8,
        width: 1244,
        height: 42,
        text: '口诀：先定目的，再查主体；通读对照，评估风险；提出修改，复核签署。',
        style: { fontSize: 18, fontWeight: 600, color: '#6B4A1D', align: 'center', valign: 'middle' },
      }),
    ],
    { id: 'p11-tip', x: 120, y: 770, width: 1280, height: 58, visible: false },
  );
  const feedback = toastNode('p11-feedback', 520, 786, 900, 56, '{{contract_flow_tip}}', { bg: C.indigo, color: C.onDark, fontSize: 20 });
  const navHint = t({
    id: 'p11-hint',
    x: 520,
    y: 796,
    width: 900,
    height: 36,
    text: '提示：按 ① → ⑦ 的顺序点击卡片；点错会摇晃并提示当前应点的步骤。',
    style: { fontSize: 18, color: C.muted, align: 'center', valign: 'middle' },
  });
  const endHint = t({
    id: 'p11-end-hint',
    x: 1390,
    y: 566,
    width: 400,
    height: 96,
    text: '完成第 7 步后，进度变为 7 / 7 并弹出通关横幅与彩带。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, lineHeight: 1.6, wrap: true, align: 'center', valign: 'middle' },
  });

  const winBanner = banner({
    id: 'p11-win',
    x: 560,
    y: 420,
    width: 800,
    height: 146,
    icon: 'trophy',
    tone: 'ok',
    title: '七步完成，审查流程通关！',
    body: '顺序：明确目的 → 核验主体 → 通读全文 → 对照清单 → 评估风险 → 提出修改 → 复核签署。',
  });
  const confetti = effect({
    id: 'p11-confetti',
    name: '七步通关彩带特效',
    x: 120,
    y: 300,
    width: 1680,
    height: 420,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetFlow = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_flow_done', '0'),
    act.setVar('contract_flow_tip', ''),
    act.hide('p11-check-1', 'none'),
    act.hide('p11-check-2', 'none'),
    act.hide('p11-check-3', 'none'),
    act.hide('p11-check-4', 'none'),
    act.hide('p11-check-5', 'none'),
    act.hide('p11-check-6', 'none'),
    act.hide('p11-check-7', 'none'),
    act.hide('p11-win', 'none'),
    act.hide('p11-confetti', 'none'),
    act.hide('p11-feedback', 'none'),
    act.hide('p11-tip', 'none'),
  ];
  interact(resetBtn, 'click', resetFlow(true));
  interact(hintBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p11-tip', 'rise')]);

  const { prev, cta } = nav('p11', '下一关：合同样例找错', 'contract-finder');
  const footer = ft('p11-footer', 11, '审查流程七步连点');

  add(p, deco, kicker, num, title, sub, ...cards, statusText, countPill, resetBtn, hintBtn, tipCard, feedback, navHint, endHint, winBanner, confetti, prev, cta, footer);

  interact(p, 'pageEnter', resetFlow(false));
  interact(p, 'keyDown', resetFlow(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: (i < 4 ? 240 + i * 60 : 480 + (i - 4) * 60), duration: 560 }));
  animate(statusText, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(countPill, 'riseIn', { startMode: 'delay', delay: 650 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 690 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 730 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 770 });
  animate(endHint, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关把审查流程变成“连点顺序”游戏。屏幕上是七张流程卡，但顺序被打乱了：明确目的、核验主体、通读全文、对照清单、评估风险、提出修改、复核签署。请学生按正确顺序依次点击：点对了，卡片右上角出现绿色对勾，下方“已完成 x / 7 步”同步增加；点错了，卡片会左右摇晃，并弹出“顺序不对”的提示。请一位同学上台连点，其他同学一起读出当前应点的步骤。七步全部点对后，弹出通关横幅和彩带。可以点「看口诀」展开记忆口诀，点「重新开始」或按 R 重练。最后提醒：真实审查中这七步是迭代的，发现问题可以回到前一步补资料。',
    goal: '按正确顺序记住合同审查七步流程，理解每一步的输入与输出。',
    points: [
      '七步顺序：明确目的 → 核验主体 → 通读全文 → 对照清单 → 评估风险 → 提出修改 → 复核签署。',
      '点对的卡片会出现绿色对勾并写入进度；点错的卡片会摇晃提示。',
      '下方状态条会实时提示“下一步”是哪一步。',
      '按 R 或「重新开始」可重置全部进度与对勾。',
    ],
    question: '“提出修改”和“评估风险”能不能调换顺序？为什么？',
    answer: '不能。必须先评估风险、把条款分为红线 / 黄线 / 绿线，才知道改什么、改到什么程度；没有评估就动笔修改，容易把力气花在不重要的条款上，漏掉真正的红线。',
    operation: '按 ① 到 ⑦ 的顺序点击七张流程卡；点对出现对勾与进度更新，点错卡片摇晃并提示；点「看口诀」切换口诀条；点「重新开始」或按 R 重置；点击「下一关：合同样例找错」进入第 12 页。',
    transition: '流程记住了，下一关我们拿一份真实的采购合同节选来“找错”。',
  });
  return p;
}

// ================================================================ 12 合同样例找错

function buildFinder(): Page {
  const p = page('contract-finder', '合同样例找错：这份合同哪里不对', LIGHT_BG);

  const deco = icon({ id: 'p12-deco', x: 1700, y: 164, width: 96, height: 96, icon: 'search', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p12-kicker', '第 2 站 · 样例找错');
  const num = pn('p12-num', 12);
  const title = headTitle('p12-title', '合同样例找错：这份采购合同哪里不对？');
  const sub = headSub('p12-sub', '先读左侧条款节选，再点击右侧三个圆点查看风险批注，最后完成一道单选题。');

  const code = codeBlock({
    id: 'p12-code',
    name: '采购合同节选代码块',
    x: 120,
    y: 272,
    width: 880,
    height: 420,
    language: 'plaintext',
    filename: '采购合同（节选）· 供货方版本.txt',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 4, 5, 6, 7, 8],
    code: [
      '甲方（采购方）：星河科技有限公司',
      '乙方（供货方）：________（未填写全称）',
      '第三条 交付：乙方应于 2025 年 6 月 30 日前交付 200 箱复印纸。',
      '第五条 付款：甲方验收合格后 12 个月内支付全部货款。',
      '第六条 质量：货物一经交付，乙方不承担任何质量责任。',
      '第七条 验收：以甲方“满意”为验收合格标准。',
      '第八条 违约：任何一方违约，应支付合同总额 30% 的违约金。',
      '第九条 争议：双方可向各自所在地法院起诉。',
      '第十条 其他：本合同自双方盖章之日起生效。',
    ].join('\n'),
    style: {
      background: '#1E1B4B',
      headerBg: '#2C2870',
      headerColor: C.onDarkSoft,
      textColor: '#E7E4FF',
      lineNumberColor: '#8C88C9',
      accent: C.pink,
      fontSize: 18,
      lineHeight: 1.6,
      radius: 20,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const hsBlank = hotspot({
    id: 'p12-hs-blank',
    x: 934,
    y: 357,
    width: 44,
    height: 44,
    label: '主体空白',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.danger,
    pulse: true,
    tipWidth: 340,
    tip: '主体空白：乙方全称、统一社会信用代码都没写，签约主体不明。修改：补全名称并附营业执照复印件。',
  });
  const hsQuality = hotspot({
    id: 'p12-hs-quality',
    x: 934,
    y: 444,
    width: 44,
    height: 44,
    label: '质量免责',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.goldDeep,
    pulse: true,
    tipWidth: 340,
    tip: '质量免责：“货物一经交付不承担任何质量责任”排除了卖方主要义务，可能被认定为无效格式条款。修改：约定质量保证期与退换条件。',
  });
  const hsPenalty = hotspot({
    id: 'p12-hs-penalty',
    x: 934,
    y: 502,
    width: 44,
    height: 44,
    label: '违约金过高',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.pinkDeep,
    pulse: true,
    tipWidth: 340,
    tip: '违约金过高：合同总额 30% 的违约金明显过高，可被请求调减。修改：改为按日 0.05% 计，累计不超过 10%。',
  });

  const finderQuiz = quiz({
    id: 'p12-quiz',
    name: '条款修改单选',
    x: 1100,
    y: 272,
    width: 700,
    height: 500,
    prefix: '找错 · 条款修改',
    question: '哪项修改能同时解决“验收标准模糊”和“账期过长”？',
    options: [
      { id: 'p12-opt-a', text: '改为“验收后 6 个月付款”', correct: false },
      { id: 'p12-opt-b', text: '按附件量化验收，付款分三期', correct: true },
      { id: 'p12-opt-c', text: '删掉验收条款，发货即付全款', correct: false },
      { id: 'p12-opt-d', text: '把违约金提高到合同总额 50%', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'contract_finder_quiz',
    explanation: '',
    correctText: '答对了！验收要量化、付款要分节点，两条一起改才能真正降低回款风险。',
    wrongText: '再想想：哪一种改法既能“有标准验收”，又能“分节点回款”？',
    style: {
      questionColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      optionBg: '#F3F2FC',
      optionHoverBg: '#E8E5FB',
      accent: C.indigo,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const summary = group(
    [
      shape('roundRect', { id: 'p12-summary-bg', x: 0, y: 0, width: 700, height: 76, radius: 16, fill: { type: 'solid', color: C.indigoTint }, stroke: { color: C.indigoLine, width: 2 } }),
      icon({ id: 'p12-summary-icon', x: 14, y: 20, width: 36, height: 36, icon: 'lightbulb', color: C.indigoSoft, strokeWidth: 2.1 }),
      t({
        id: 'p12-summary-text',
        x: 60,
        y: 10,
        width: 624,
        height: 56,
        text: '修改要点：补主体、删免责、量化验收、分节点付款、限定违约金上限。',
        style: { fontSize: 17, fontWeight: 600, color: C.indigo, valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
    ],
    { id: 'p12-summary', x: 1100, y: 788, width: 700, height: 76 },
  );

  const hint = t({
    id: 'p12-hint',
    x: 120,
    y: 708,
    width: 880,
    height: 62,
    text: '高亮行就是风险点：第 2 行主体空白、第 4 行账期过长、第 5 行质量免责、第 6 行验收模糊、第 7 行违约金过高、第 8 行管辖不明。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const { prev, cta } = nav('p12', '继续：法律术语连线配对', 'contract-terms');
  const navHint = t({
    id: 'p12-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '先点三个圆点看批注，再做单选题；答错可看三级提示并重试，答对即为计分题得分。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p12-footer', 12, '合同样例找错');

  add(p, deco, kicker, num, title, sub, code, hsBlank, hsQuality, hsPenalty, finderQuiz, summary, hint, prev, cta, navHint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(finderQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hsBlank, 'pop', { startMode: 'delay', delay: 520 });
  animate(hsQuality, 'pop', { startMode: 'delay', delay: 560 });
  animate(hsPenalty, 'pop', { startMode: 'delay', delay: 600 });
  animate(summary, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '现在请大家当一回“找错侦探”。左侧是一份采购合同节选，高亮的有 6 行，每一行都藏着一个坑。先请学生自己读 30 秒，再点右侧三个红色圆点看批注：第一个是乙方主体空白，没写全称，出了问题找不到人；第二个是“货物一经交付不承担任何质量责任”，这是排除卖方主要义务的条款，可能被认定为无效；第三个是违约金 30%，明显过高，法院可以调减。还有高亮但没圆点的几行：付款账期 12 个月太长、“满意”验收没有标准、“各自所在地法院”管辖不明。读完做右侧单选题：能同时解决“验收模糊”和“账期过长”的，是“按附件量化验收，付款分三期”。',
    goal: '能从合同节选中识别 6 类常见风险点，并选出同时修复“验收标准”和“付款账期”的修改方案。',
    points: [
      '主体空白：未写乙方全称与信用代码，签约主体不明。',
      '质量免责与“满意”验收：排除主要义务、标准主观，都可能导致条款无效或争议。',
      '违约金 30% 过高、账期 12 个月过长、各自所在地法院管辖不明。',
      '正确修改：量化验收标准 + 分三期付款，同时覆盖两条风险。',
    ],
    question: '“货物一经交付概不退换”这样的条款，即使买方签字同意了，一定有效吗？',
    answer: '不一定。提供格式条款一方不合理地免除或者减轻其责任、加重对方责任、限制对方主要权利的，该格式条款无效；即便不是格式条款，显失公平的条款也可能被撤销或调整。',
    operation: '点击三个圆点查看风险批注；完成右侧单选题，答错后点「提示」查看三级提示、点「再做一次」重试；点击「继续：法律术语连线配对」进入第 13 页；按 F 切换全屏。',
    transition: '找出了问题，还要能用专业术语说清楚——下一关来配对法律术语。',
  });
  return p;
}

// ================================================================ 13 法律术语连线配对

function buildTerms(): Page {
  const p = page('contract-terms', '法律术语连线配对', LIGHT_BG);

  const deco = icon({ id: 'p13-deco', x: 1710, y: 164, width: 96, height: 96, icon: 'book', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p13-kicker', '第 2 站 · 术语速记');
  const num = pn('p13-num', 13);
  const title = headTitle('p13-title', '法律术语连线配对：把“行话”换成“人话”');
  const sub = headSub('p13-sub', '把左侧的法律术语与右侧的通俗解释连起来。5 组全部连对即通关；配对前先想一想它在合同里保护的是谁。');

  const termsMatch = matching({
    id: 'p13-match',
    name: '法律术语与通俗解释连线',
    x: 120,
    y: 272,
    width: 1060,
    height: 560,
    prompt: '连线配对：把左侧「法律术语」与右侧「通俗解释」一一对应',
    leftTitle: '法律术语',
    rightTitle: '通俗解释',
    pairs: [
      { id: 'p13-pair-1', left: '缔约过失责任', right: '合同未成立，因一方失信造成损失也要赔' },
      { id: 'p13-pair-2', left: '不安抗辩权', right: '先履行方发现对方经营恶化可暂停履行' },
      { id: 'p13-pair-3', left: '违约金过分高于损失', right: '超过损失 30% 可请求法院适当调减' },
      { id: 'p13-pair-4', left: '格式条款', right: '预先拟定、重复使用、未与对方协商的条款' },
      { id: 'p13-pair-5', left: '不可抗力', right: '不能预见、不能避免且不能克服的客观情况' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'contract_terms_match',
    explanation: '',
    correctText: '5 组配对全对过关！这些术语是审查合同的“通用语”。',
    wrongText: '还有没配对的，抓住每个术语的关键词再试一次。',
    style: {
      promptColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      activeColor: C.pinkSoft,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.indigo,
      fontSize: 16,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const flipFormat = flip({
    id: 'p13-flip-format',
    name: '翻转卡 · 格式条款',
    x: 1240,
    y: 272,
    width: 560,
    height: 250,
    radius: 22,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '格式条款：提供方有什么义务？',
      body: '想一想：App 用户协议里的小字，为什么有时不算数？\n点击翻面看答案 →',
      background: C.indigo,
      color: C.onDark,
      accent: C.pink,
    },
    back: {
      title: '提示义务 + 说明义务',
      body: '提供格式条款一方应遵循公平原则，并采取合理方式提示对方注意免除或减轻其责任等重大利害关系条款；未履行提示或说明义务，对方可主张该条款不成为合同内容。',
      background: '#F5FBF8',
      color: C.ink,
      accent: C.ok,
    },
  });
  const flipDeposit = flip({
    id: 'p13-flip-deposit',
    name: '翻转卡 · 定金与订金',
    x: 1240,
    y: 542,
    width: 560,
    height: 250,
    radius: 22,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '定金 vs 订金：哪个有“罚则”？',
      body: '提示：一个可以双倍返还，一个只是预付款。\n点击翻面看区别 →',
      background: '#4A3EA8',
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '定金罚则，订金一般不是',
      body: '“定金”适用定金罚则：给付方违约无权要求返还，收受方违约应双倍返还，且不得超过主合同标的额的 20%；“订金”一般视为预付款，不适用双倍返还。',
      background: '#F5FBF8',
      color: C.ink,
      accent: C.ok,
    },
  });
  const caption = t({
    id: 'p13-caption',
    x: 1240,
    y: 812,
    width: 560,
    height: 46,
    text: '把术语换成“人话”，才能在谈判桌上说清楚风险。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = nav('p13', '继续：情景谈判', 'contract-ch3');
  const hint = t({
    id: 'p13-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击左侧术语再点右侧解释即可配对；配对完点「提交」检查，可重试；两张翻卡可点击翻面。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p13-footer', 13, '法律术语连线配对');

  add(p, deco, kicker, num, title, sub, termsMatch, flipFormat, flipDeposit, caption, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(termsMatch, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(flipFormat, 'slideInRight', { startMode: 'delay', delay: 340, duration: 560 });
  animate(flipDeposit, 'slideInRight', { startMode: 'delay', delay: 460, duration: 560 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页是法律术语连线配对。请学生先读左侧五个术语：缔约过失责任、不安抗辩权、违约金过分高于损失、格式条款、不可抗力，再读右侧五句“人话”。点击左侧术语，再点右侧解释，就完成一组配对；全部配完点「提交」检查。可以请学生边连边说理由：比如“不安抗辩权”对应“先履行方发现对方经营恶化可暂停履行”——先发货的一方发现对方快不行了，可以停下来要求担保。右侧两张翻卡也很实用：格式条款的提供方有提示和说明义务，没做到对方可以主张条款不成为合同内容；定金适用双倍返还罚则，但不得超过主合同标的额的 20%，订金一般只是预付款。',
    goal: '建立五个高频法律术语与通俗解释的对应关系，分清“定金”与“订金”。',
    points: [
      '缔约过失责任：合同未成立或无效，因一方过错造成对方信赖损失也要赔偿。',
      '不安抗辩权：先履行一方有确切证据证明对方丧失履行能力时，可中止履行并要求担保。',
      '违约金过分高于损失：超过实际损失 30% 的，可请求法院或仲裁机构适当减少。',
      '格式条款：提供方须提示并说明重大利害条款，否则对方可主张不成为合同内容。',
      '定金罚则：不得超过主合同标的额 20%；订金一般视为预付款。',
    ],
    question: '“订金”付了之后不想要了，能要求双倍返还吗？',
    answer: '不能。只有“定金”才适用定金罚则；写成“订金”的，一般被视为预付款，交易不成通常只能按合同约定退还，不能主张双倍返还。',
    operation: '点击左侧术语再点右侧解释进行配对，完成后点「提交」检查；点击右侧两张翻转卡查看正反面；点击「继续：情景谈判」进入第 14 页；按 F 切换全屏。',
    transition: '术语会用了，我们进入第 3 站“情景谈判”，在真实选择里练一练取舍。',
  });
  return p;
}

// ================================================================ 14 第 3 站 · 情景谈判（章节 03）

function buildChapter3(): Page {
  const p = page('contract-ch3', '第 3 站 · 情景谈判', CHAPTER_BG);

  const halo = shape('ellipse', { id: 'p14-halo', x: 1150, y: 90, width: 600, height: 600, fill: { type: 'solid', color: C.pink, opacity: 0.1 } });
  const iconA = icon({ id: 'p14-icon-a', x: 1240, y: 126, width: 280, height: 280, icon: 'message', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p14-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'target', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p14-kicker', 'CHAPTER 03 · 情景谈判');
  const num = pn('p14-num', 14, C.onDarkMuted);
  const bigIndex = t({
    id: 'p14-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '03',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p14-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '情景谈判',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p14-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p14-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '在真实场景里练习取舍与改写',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p14-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '条款不是“改完就赢”：对方也有底线。本站先做两次情景抉择，再投票选底线、连配应对策略，最后学会让步的节奏与分寸。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = missionCard({
    id: 'p14-mission',
    x: 980,
    y: 300,
    width: 800,
    height: 330,
    iconName: 'message',
    title: '审查任务 · 三件要事',
    body: '① 情景决策：先货后款，签不签？\n② 投票：谈判中最该守住的底线\n③ 风险应对连线与谈判四步法',
  });

  const hs1 = chapterHotspot({
    id: 'p14-hs-1',
    x: 148,
    y: 800,
    label: '付款节点',
    tip: '付款节点是谈判核心：预付款覆盖成本、发货前款锁定利润、验收后尾款挂钩验收标准，越靠前越安全。',
    color: C.pink,
  });
  const hs2 = chapterHotspot({
    id: 'p14-hs-2',
    x: 420,
    y: 800,
    label: '违约责任',
    tip: '违约责任要写“计算方式 + 上限 + 期限”：按日计、设累计上限、约定解除条件，避免无限责任。',
    color: C.gold,
  });
  const hs3 = chapterHotspot({
    id: 'p14-hs-3',
    x: 692,
    y: 800,
    label: '争议管辖',
    tip: '争议管辖优先选被告住所地法院；约定仲裁的，必须写明具体的仲裁委员会，不能既约定法院又约定仲裁。',
    color: C.pinkLine,
  });

  const cta = mkBtn({
    id: 'p14-cta',
    label: '进入：情景决策',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-scenario')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p14-skip',
    label: '直接去投票',
    x: 592,
    y: 868,
    width: 260,
    height: 56,
    kind: 'dark',
    icon: 'thumbsUp',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-vote')]);

  const hint = t({
    id: 'p14-hint',
    x: 880,
    y: 880,
    width: 800,
    height: 34,
    text: '点击三个热点看关键词，或选择路线：按顺序学，先做情景决策。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p14-footer', 14, '第 3 站 · 情景谈判（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hs1, hs2, hs3, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 700 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 740 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 850 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 3 站“情景谈判”。前两站我们学会查主体、认条款、改条款；这一站要面对最难的部分——对方不同意怎么办。看右侧任务卡：第一件小事是做一个真实的情景决策“先货后款，签不签”；第二件是投票——如果只能死守一条底线，你选哪条；第三件是风险应对连线与谈判四步法。左下三个热点是谈判的三个抓手：付款节点、违约责任、争议管辖，点击可以看到具体建议。点「进入：情景决策」开始做选择，或点「直接去投票」先看大家的直觉判断。',
    goal: '进入谈判主题，明确三个谈判抓手（付款节点、违约责任、争议管辖）与本站三项任务。',
    points: [
      '谈判不是“签或不签”的二选一，而是用条件交换降低风险。',
      '三个抓手：付款节点越靠前越安全；违约责任要可计算、有上限；管辖要明确唯一。',
      '本站任务：情景决策、优先级投票、应对连线与谈判四步法。',
    ],
    question: '对方说“先发货，验收后 6 个月付款”，你会提出什么条件来交换？',
    answer: '可以要求：签约支付 30% 预付款、发货前再付 40%、验收后 30 日内付清 30%；或者要求对方提供银行保函、第三方担保；并加上逾期付款违约金与所有权保留条款。',
    operation: '点击左下三个热点查看谈判要点；点击「进入：情景决策」进入第 15 页，或点击「直接去投票」跳到第 16 页；按 F 切换全屏。',
    transition: '先从一个真实的两步选择开始：客户要求“先货后款”，你到底签不签？',
  });
  return p;
}

// ================================================================ 15 情景决策：先货后款，签不签？（玩法）

function buildScenario(): Page {
  const p = page('contract-scenario', '情景决策：先货后款，签不签？', LIGHT_BG);

  const deco = icon({ id: 'p15-deco', x: 1710, y: 166, width: 90, height: 90, icon: 'message', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p15-kicker', '第 3 站 · 情景决策');
  const num = pn('p15-num', 15);
  const title = headTitle('p15-title', '情景决策：先货后款，签不签？');
  const sub = headSub('p15-sub', '站在供货方法务的立场做两次抉择，看看不同选择会把风险带到哪里；点「重新开始」可重玩整个情景。');

  // 左上：情境卡
  const caseCard = group(
    [
      shape('roundRect', { id: 'p15-case-bg', x: 0, y: 0, width: 840, height: 260, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p15-case-icon', x: 24, y: 20, width: 48, height: 48, icon: 'briefcase', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p15-case-title', x: 84, y: 18, width: 720, height: 44, text: '情境 · 120 万元设备采购合同', style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p15-case-body',
        x: 26,
        y: 82,
        width: 788,
        height: 164,
        text: '你是供货方「启明设备」的法务。客户「恒远建工」发来合同：先发货，验收合格后 6 个月付款；不接受任何违约金条款；争议由对方所在地法院管辖。销售催你“快点签”。你会怎么决定？',
        style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'p15-case', x: 120, y: 272, width: 840, height: 260 },
  );

  // 左下：第 1 步（可见）与第 2 步（隐藏）选择面板
  const btnA = mkBtn({ id: 'p15-a', label: 'A · 直接签：先把订单拿下，付款以后再说', x: 26, y: 54, width: 788, height: 60, kind: 'ghost', icon: 'check', iconPosition: 'left', fontSize: 20 });
  const btnB = mkBtn({ id: 'p15-b', label: 'B · 拒绝合作：风险太大，不谈了', x: 26, y: 120, width: 788, height: 60, kind: 'ghost', icon: 'close', iconPosition: 'left', fontSize: 20 });
  const btnC = mkBtn({ id: 'p15-c', label: 'C · 附条件签：先谈预付款、验收与付款节点', x: 26, y: 186, width: 788, height: 60, kind: 'accent', icon: 'edit', iconPosition: 'left', fontSize: 20 });
  const step1 = group(
    [
      shape('roundRect', { id: 'p15-step1-bg', x: 0, y: 0, width: 840, height: 300, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'p15-step1-title', x: 26, y: 10, width: 760, height: 38, text: '第 1 步 · 你的决定', style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      btnA,
      btnB,
      btnC,
      t({ id: 'p15-step1-hint', x: 26, y: 258, width: 788, height: 30, text: '提示：选一个决定，右侧会立刻给出结局；选 C 会进入第 2 步。', style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'p15-step1', x: 120, y: 548, width: 840, height: 300 },
  );

  const btnC1 = mkBtn({ id: 'p15-c1', label: 'C1 · 签约即付 30% 预付款，余款按进度支付', x: 26, y: 54, width: 788, height: 60, kind: 'accent', icon: 'check', iconPosition: 'left', fontSize: 20 });
  const btnC2 = mkBtn({ id: 'p15-c2', label: 'C2 · 要求先提供银行保函或第三方担保', x: 26, y: 120, width: 788, height: 60, kind: 'ghost', icon: 'shield', iconPosition: 'left', fontSize: 20 });
  const btnC3 = mkBtn({ id: 'p15-c3', label: 'C3 · 只把账期从 6 个月改成 3 个月', x: 26, y: 186, width: 788, height: 60, kind: 'ghost', icon: 'clock', iconPosition: 'left', fontSize: 20 });
  const step2 = group(
    [
      shape('roundRect', { id: 'p15-step2-bg', x: 0, y: 0, width: 840, height: 300, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'p15-step2-title', x: 26, y: 10, width: 760, height: 38, text: '第 2 步 · 选择付款保障方案', style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      btnC1,
      btnC2,
      btnC3,
      t({ id: 'p15-step2-hint', x: 26, y: 258, width: 788, height: 30, text: '越靠前的付款保障，坏账风险越小；选一项查看结局。', style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'p15-step2', x: 120, y: 548, width: 840, height: 300, visible: false },
  );

  const resetBtn = mkBtn({ id: 'p15-reset', label: '重新开始', x: 120, y: 856, width: 190, height: 44, kind: 'soft', icon: 'refresh', iconPosition: 'left', fontSize: 18 });
  const resetHint = t({
    id: 'p15-reset-hint',
    x: 330,
    y: 860,
    width: 630,
    height: 38,
    text: '任意选择都会立刻更新右侧结果；点「重新开始」可重玩整个情景。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  // 右侧：初始说明卡
  const brief = group(
    [
      shape('roundRect', { id: 'p15-brief-bg', x: 0, y: 0, width: 800, height: 576, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p15-brief-icon', x: 28, y: 24, width: 50, height: 50, icon: 'info', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p15-brief-title', x: 92, y: 24, width: 660, height: 48, text: '谈判前先看三件事', style: { fontSize: 26, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p15-brief-1', x: 30, y: 96, width: 740, height: 62, text: '① 交易金额 120 万元，成本约 90 万元：不签会少一单，签错可能亏掉本金。', style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      t({ id: 'p15-brief-2', x: 30, y: 168, width: 740, height: 62, text: '② 对方要求：先发货、验收后 6 个月付款、无违约金条款。', style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      t({ id: 'p15-brief-3', x: 30, y: 240, width: 740, height: 62, text: '③ 你手里的筹码：交付能力、行业口碑、可提供的账期方案。', style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      shape('rect', { id: 'p15-brief-rule', x: 30, y: 326, width: 740, height: 2, radius: 1, fill: { type: 'solid', color: C.rule } }),
      shape('roundRect', { id: 'p15-brief-tip-bg', x: 30, y: 350, width: 740, height: 150, radius: 20, fill: { type: 'solid', color: C.indigoTint }, stroke: { color: C.indigoLine, width: 2 } }),
      t({ id: 'p15-brief-tip', x: 50, y: 364, width: 700, height: 122, text: '决策原则：谈判不是“签或不签”的二选一，而是用条件交换把风险降到可接受。优先争取靠前的付款节点与可执行的验收标准，其次才是价格。', style: { fontSize: 18, fontWeight: 500, color: C.indigo, lineHeight: 1.65, wrap: true } }),
      t({ id: 'p15-brief-caption', x: 30, y: 522, width: 740, height: 34, text: '请先在左侧做出第 1 步选择。', style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' } }),
    ],
    { id: 'p15-brief', x: 1000, y: 272, width: 800, height: 576 },
  );

  // 右侧：动态结果卡
  const flagText = t({
    id: 'p15-flag',
    x: 92,
    y: 22,
    width: 680,
    height: 46,
    text: '{{contract_scene_end == "A" ? "高风险 · 不建议签署" : contract_scene_end == "B" ? "错失机会 · 过度保守" : contract_scene_end == "C1" ? "推荐方案 · 风险可控" : contract_scene_end == "C2" ? "稳健方案 · 风险可控" : contract_scene_end == "C3" ? "折中方案 · 仍有敞口" : "第 2 步 · 待选择"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 23,
    padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const resTitle = t({
    id: 'p15-res-title',
    x: 30,
    y: 88,
    width: 740,
    height: 96,
    text: '{{contract_scene_end == "A" ? "结局 A：先货后款 + 无违约金 = 风险裸奔" : contract_scene_end == "B" ? "结局 B：直接放弃，错失优质订单" : contract_scene_end == "C1" ? "结局 C1：预付款 + 分阶段付款，现金流稳住" : contract_scene_end == "C2" ? "结局 C2：银行保函兜底，坏账风险转移" : contract_scene_end == "C3" ? "结局 C3：账期缩短一半，风险仍偏高" : "第 2 步：选择你的付款保障方案"}}',
    style: { fontSize: 27, fontWeight: 700, color: C.indigo, lineHeight: 1.4, wrap: true },
  });
  const resBody = t({
    id: 'p15-res-body',
    x: 30,
    y: 196,
    width: 740,
    height: 190,
    text: '{{contract_scene_end == "A" ? "验收后 6 个月付款、无违约金条款，意味着对方拖延或拒付时你几乎没有抓手；120 万元货款可能长期占用现金流。" : contract_scene_end == "B" ? "对方虽有付款账期要求，但订单真实、利润合理。谈判的目标不是“赢”，而是用条件交换把风险降到可接受。" : contract_scene_end == "C1" ? "签约即收 30% 预付款覆盖成本，发货前收 40%，验收后 30 日内收 30%：每个节点都有交付或验收作为对价。" : contract_scene_end == "C2" ? "银行保函或第三方担保把付款风险转移给信用更高的主体；即使对方违约，也可以直接向担保方索赔。" : contract_scene_end == "C3" ? "账期从 6 个月缩短到 3 个月，风险下降但仍有敞口；建议同时补上逾期违约金与所有权保留条款。" : "你选择了“附条件签”。接下来请选定一种付款保障方案，再看结果。"}}',
    style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.75, wrap: true },
  });
  const resAdvice = t({
    id: 'p15-res-advice',
    x: 50,
    y: 416,
    width: 700,
    height: 88,
    text: '{{contract_scene_end == "A" ? "建议：补上“逾期付款按日 0.05% 计违约金 + 所有权保留 + 预付款”三项保护再签。" : contract_scene_end == "B" ? "建议：换一种谈法——用付款节点与验收标准换价格，而不是直接拒绝。" : contract_scene_end == "C1" ? "要点：约定“预付款不到账不排产，验收逾期视为合格”，让节点可执行。" : contract_scene_end == "C2" ? "要点：保函要写明担保金额、有效期与见索即付条件。" : contract_scene_end == "C3" ? "补充：加入逾期违约金、保留货物所有权，并约定验收异议期。" : "提示：付款保障越靠前，坏账风险越小。"}}',
    style: { fontSize: 18, fontWeight: 600, color: '#9D174D', lineHeight: 1.6, wrap: true, valign: 'middle' },
  });
  const result = group(
    [
      shape('roundRect', { id: 'p15-result-bg', x: 0, y: 0, width: 800, height: 576, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p15-result-icon', x: 28, y: 20, width: 50, height: 50, icon: 'shield', color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkSoft }, radius: 14 }),
      flagText,
      resTitle,
      resBody,
      shape('roundRect', { id: 'p15-result-advice-bg', x: 30, y: 404, width: 740, height: 112, radius: 18, fill: { type: 'solid', color: C.pinkSoft }, stroke: { color: C.pinkLine, width: 2 } }),
      resAdvice,
      t({ id: 'p15-result-caption', x: 30, y: 526, width: 740, height: 32, text: '点击左侧或下方「重新开始」可重玩本情景。', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' } }),
    ],
    { id: 'p15-result', x: 1000, y: 272, width: 800, height: 576, visible: false },
  );

  const confetti = effect({
    id: 'p15-confetti',
    name: '谈判达成彩带特效',
    x: 1000,
    y: 272,
    width: 800,
    height: 576,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 选择动作：写入变量、切换面板并显示结果
  const showResult = (extra: Action[] = []): Action[] => [
    act.hide('p15-brief', 'fade'),
    act.show('p15-result', 'pop'),
    ...extra,
  ];
  interact(btnA, 'click', [act.audio('contract-asset-alert', false), act.setVar('contract_scene', 'A'), act.setVar('contract_scene_end', 'A'), ...showResult()]);
  interact(btnB, 'click', [act.audio('contract-asset-click', false), act.setVar('contract_scene', 'B'), act.setVar('contract_scene_end', 'B'), ...showResult()]);
  interact(btnC, 'click', [
    act.audio('contract-asset-click', false),
    act.setVar('contract_scene', 'C'),
    act.setVar('contract_scene_end', ''),
    act.hide('p15-step1', 'fade'),
    act.show('p15-step2', 'rise'),
    ...showResult(),
  ]);
  interact(btnC1, 'click', [act.audio('contract-asset-success', false), act.setVar('contract_scene', 'C'), act.setVar('contract_scene_end', 'C1'), ...showResult([act.show('p15-confetti', 'none')])]);
  interact(btnC2, 'click', [act.audio('contract-asset-success', false), act.setVar('contract_scene', 'C'), act.setVar('contract_scene_end', 'C2'), ...showResult([act.show('p15-confetti', 'none')])]);
  interact(btnC3, 'click', [act.audio('contract-asset-alert', false), act.setVar('contract_scene', 'C'), act.setVar('contract_scene_end', 'C3'), ...showResult()]);
  [btnA, btnB, btnC, btnC1, btnC2, btnC3].forEach((b) => animate(b, 'pop', { trigger: 'click', duration: 280 }));

  const resetScenario = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_scene', ''),
    act.setVar('contract_scene_end', ''),
    act.hide('p15-result', 'none'),
    act.hide('p15-confetti', 'none'),
    act.show('p15-brief', 'none'),
    act.hide('p15-step2', 'none'),
    act.show('p15-step1', 'none'),
  ];
  interact(resetBtn, 'click', resetScenario(true));

  const { prev, cta } = nav('p15', '继续：谈判优先级投票', 'contract-vote');
  const navHint = t({
    id: 'p15-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '先选第 1 步，再选第 2 步；每次选择都会立刻更新右侧的结局与建议。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p15-footer', 15, '情景决策：先货后款签不签');

  add(p, deco, kicker, num, title, sub, caseCard, step1, step2, resetBtn, resetHint, brief, result, confetti, prev, cta, navHint, footer);

  interact(p, 'pageEnter', resetScenario(false));
  interact(p, 'keyDown', resetScenario(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(caseCard, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 580 });
  animate(brief, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(step1, 'slideInLeft', { startMode: 'delay', delay: 320, duration: 580 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(deco, 'float', { startMode: 'delay', delay: 320, duration: 5200 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是一个两步情景决策。先读情境：你是供货方法务，客户发来 120 万元设备采购合同，要求先发货、验收后 6 个月付款、不接受违约金条款，销售还催你快点签。第一步有三个选择：A 直接签、B 拒绝合作、C 附条件签。请学生先举手表态，再点击按钮看结局：选 A，右侧会提示风险裸奔——账期长又没有违约金，120 万可能被长期占用；选 B，则错失真实订单；选 C，进入第二步，再在“预付款”“银行保函”“缩短账期”三种保障里选。每种选择都会立刻改写右侧的结局、说明和建议，选 C1 或 C2 还会撒彩带。点「重新开始」可重玩。最后强调：谈判的目标不是赢，而是用条件交换把风险降到可接受。',
    goal: '在“先货后款”的真实情景中练习条件交换：能说出至少两种降低回款风险的方案，并理解直接拒绝的代价。',
    points: [
      '情景：120 万元订单，先发货、验收后 6 个月付款、无违约金条款。',
      'A 直接签：风险裸奔；B 直接拒绝：错失订单；C 附条件签：进入第 2 步。',
      '三种保障：签约 30% 预付款 + 分阶段付款、银行保函/第三方担保、缩短账期。',
      'C1、C2 为推荐方案；C3 折中但仍有敞口，需补违约金与所有权保留。',
    ],
    question: '如果你是销售而不是法务，你会更倾向 A、B 还是 C？为什么？',
    answer: '销售通常更倾向 C：既不丢失订单，又通过预付款与分阶段付款降低回款风险；法务与财务则会更关注付款节点是否可执行、担保是否足额有效。让学生体会不同角色的视角差异。',
    operation: '点击左侧第 1 步的 A / B / C 按钮查看结局；选 C 后在第二步继续选择 C1 / C2 / C3；点「重新开始」或按 R 重玩；点击「继续：谈判优先级投票」进入第 16 页。',
    transition: '情景里不同角色会有不同取舍，下一站我们就来投一票：谈判中最该守住的底线是什么？',
  });
  return p;
}

// ================================================================ 16 谈判优先级投票（玩法）

function buildVote(): Page {
  const p = page('contract-vote', '谈判优先级投票', GAME_BG);

  const deco = icon({ id: 'p16-deco', x: 1710, y: 166, width: 96, height: 96, icon: 'thumbsUp', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p16-kicker', '玩法互动 · LIVE VOTE');
  const num = pn('p16-num', 16);
  const title = headTitle('p16-title', '谈判优先级投票：最该守住的底线是什么？');
  const sub = headSub('p16-sub', '如果只能死守一条，你会选哪条？点击下方选项实时计票，再想一想：为什么不同角色的答案可能不同？');

  const voteSpecs = [
    { key: 'A', label: '价格与总价', varName: 'contract_vote_price', icon: 'tag', color: C.indigo, tint: C.indigoTint, y: 288 },
    { key: 'B', label: '付款周期与节点', varName: 'contract_vote_pay', icon: 'clock', color: C.pinkDeep, tint: C.pinkSoft, y: 400 },
    { key: 'C', label: '违约责任与赔偿上限', varName: 'contract_vote_penalty', icon: 'shield', color: C.goldDeep, tint: C.goldSoft, y: 512 },
    { key: 'D', label: '知识产权与保密', varName: 'contract_vote_ip', icon: 'lock', color: C.ok, tint: C.okSoft, y: 624 },
  ];

  const voteNodes: SceneNode[] = [];
  const voteBtns: ButtonNode[] = [];
  voteSpecs.forEach((spec) => {
    const b = mkBtn({
      id: `p16-vote-${spec.key.toLowerCase()}`,
      label: `${spec.key} · ${spec.label}`,
      x: 120,
      y: spec.y,
      width: 620,
      height: 86,
      kind: 'ghost',
      icon: spec.icon,
      iconPosition: 'left',
      fontSize: 24,
    });
    animate(b, 'pop', { trigger: 'click', duration: 280 });
    interact(b, 'click', [
      act.audio('contract-asset-click', false),
      act.addVar(spec.varName, '1'),
      act.setVar('contract_vote_choice', spec.key),
      act.show('p16-feedback', 'pop'),
      act.wait(1100),
      act.hide('p16-feedback', 'fade'),
    ]);
    const count = t({
      id: `p16-count-${spec.key.toLowerCase()}`,
      x: 760,
      y: spec.y,
      width: 220,
      height: 86,
      text: `{{${spec.varName}}} 票`,
      background: { type: 'solid', color: spec.tint },
      radius: 20,
      padding: 4,
      style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 900, color: spec.color, align: 'center', valign: 'middle' },
    });
    voteBtns.push(b);
    voteNodes.push(b, count);
  });

  const feedback = toastNode(
    'p16-feedback',
    120,
    736,
    860,
    54,
    '{{contract_vote_choice == "A" ? "已投给 A · 价格与总价，感谢参与！" : contract_vote_choice == "B" ? "已投给 B · 付款周期与节点，感谢参与！" : contract_vote_choice == "C" ? "已投给 C · 违约责任与赔偿上限，感谢参与！" : contract_vote_choice == "D" ? "已投给 D · 知识产权与保密，感谢参与！" : "请点击上方选项投票。"}}',
    { bg: C.indigo, color: C.onDark, fontSize: 20 },
  );
  const hint = t({
    id: 'p16-hint',
    x: 120,
    y: 800,
    width: 860,
    height: 36,
    text: '提示：先独立投票，再请 2–3 位同学说明理由；可点「清空票数」重新开始。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  // 右侧：底线票数板
  const resetBtn = mkBtn({ id: 'p16-reset', label: '清空票数', x: 26, y: 322, width: 230, height: 54, kind: 'soft', icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const insightBtn = mkBtn({ id: 'p16-insight-btn', label: '投票洞察', x: 276, y: 322, width: 250, height: 54, kind: 'primary', icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tally = group(
    [
      shape('roundRect', { id: 'p16-tally-bg', x: 0, y: 0, width: 780, height: 400, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p16-tally-icon', x: 26, y: 20, width: 48, height: 48, icon: 'chartBar', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p16-tally-title', x: 86, y: 20, width: 500, height: 48, text: '底线票数板', style: { fontSize: 26, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({
        id: 'p16-total',
        x: 26,
        y: 88,
        width: 728,
        height: 54,
        text: '共收到 {{contract_vote_price + contract_vote_pay + contract_vote_penalty + contract_vote_ip}} 票',
        background: { type: 'solid', color: C.indigoTint },
        radius: 16,
        padding: 4,
        style: { fontSize: 26, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
      }),
      t({
        id: 'p16-leading',
        x: 26,
        y: 154,
        width: 728,
        height: 76,
        text: '当前领先：{{contract_vote_price >= contract_vote_pay && contract_vote_price >= contract_vote_penalty && contract_vote_price >= contract_vote_ip ? "价格与总价" : contract_vote_pay >= contract_vote_penalty && contract_vote_pay >= contract_vote_ip ? "付款周期与节点" : contract_vote_penalty >= contract_vote_ip ? "违约责任与赔偿上限" : "知识产权与保密"}}',
        style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'p16-mine',
        x: 26,
        y: 236,
        width: 728,
        height: 44,
        text: '我的一票：{{contract_vote_choice == "A" ? "价格与总价" : contract_vote_choice == "B" ? "付款周期与节点" : contract_vote_choice == "C" ? "违约责任与赔偿上限" : contract_vote_choice == "D" ? "知识产权与保密" : "尚未投票"}}',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' },
      }),
      resetBtn,
      insightBtn,
    ],
    { id: 'p16-tally', x: 1020, y: 272, width: 780, height: 400 },
  );

  const insight = group(
    [
      shape('roundRect', { id: 'p16-insight-bg', x: 0, y: 0, width: 780, height: 168, radius: 22, fill: { type: 'solid', color: C.pinkSoft }, stroke: { color: C.pinkLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p16-insight-icon', x: 22, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.pinkDeep, strokeWidth: 2.1 }),
      t({ id: 'p16-insight-title', x: 76, y: 14, width: 660, height: 38, text: '投票后的思考', style: { fontSize: 22, fontWeight: 700, color: '#9D174D', valign: 'middle' } }),
      t({
        id: 'p16-insight-body',
        x: 76,
        y: 56,
        width: 674,
        height: 96,
        text: '销售更在意价格与回款节奏，法务更在意违约责任与知识产权归属，财务最关心账期与现金流。投票没有标准答案，关键是能说出“为什么守这条”。',
        style: { fontSize: 17, fontWeight: 400, color: '#7A2B58', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'p16-insight', x: 1020, y: 684, width: 780, height: 168, visible: false },
  );

  const resetVotes = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_vote_price', '0'),
    act.setVar('contract_vote_pay', '0'),
    act.setVar('contract_vote_penalty', '0'),
    act.setVar('contract_vote_ip', '0'),
    act.setVar('contract_vote_choice', ''),
    act.hide('p16-feedback', 'none'),
    act.hide('p16-insight', 'none'),
  ];
  interact(resetBtn, 'click', resetVotes(true));
  interact(insightBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p16-insight', 'rise')]);
  animate(insightBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p16', '继续：风险应对连线', 'contract-match');
  const navHint = t({
    id: 'p16-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '每人先投一票，再请同学说理由；点「清空票数」重新投票，点「投票洞察」看角色差异。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p16-footer', 16, '谈判优先级投票');

  add(p, deco, kicker, num, title, sub, ...voteNodes, feedback, hint, tally, insight, prev, cta, navHint, footer);

  interact(p, 'pageEnter', resetVotes(false));
  interact(p, 'keyDown', resetVotes(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  voteBtns.forEach((b, i) => animate(b, 'riseIn', { startMode: 'delay', delay: 220 + i * 70 }));
  animate(tally, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是一个课堂投票活动。问题只有一句：如果谈判只能死守一条底线，你会选哪条？四个选项分别是价格与总价、付款周期与节点、违约责任与赔偿上限、知识产权与保密。请学生先独立投票——点击任意选项，右侧“底线票数板”的总票数、领先选项和“我的一票”会立刻更新；左边每个选项后面的票数也会实时增加。可以全班一起投，也可以分角色投：销售组、法务组、财务组各投一次，看看差异。投完后点「投票洞察」，会看到一段解释：销售更在意价格与回款节奏，法务更在意违约责任与知识产权，财务最关心账期与现金流。投票没有标准答案，重要的是让学生说出“为什么守这条”。点「清空票数」可重新投票。',
    goal: '通过课堂投票暴露不同角色的优先级差异，理解“谈判没有唯一正确答案，但有必须说清的理由”。',
    points: [
      '四个选项：价格与总价、付款周期与节点、违约责任与赔偿上限、知识产权与保密。',
      '点击选项即实时计票：票数、总票数、领先选项、“我的一票”同步更新。',
      '不同角色优先级不同：销售看回款节奏、法务看责任与知识产权、财务看账期与现金流。',
      '可点「清空票数」重新投票，点「投票洞察」查看角色差异解读。',
    ],
    question: '如果你是采购方（甲方），你的投票会和供货方（乙方）一样吗？为什么？',
    answer: '可能不同。采购方更关心交付时间、质量与违约责任；供货方更关心付款周期与节点、验收标准是否清晰。同一份合同，双方立场不同，优先守住的底线也不同，这正是谈判需要“换位思考”的原因。',
    operation: '点击左侧四个选项投票，观察票数与右侧计票板变化；点「投票洞察」展开解读面板；点「清空票数」或按 R 重置；点击「继续：风险应对连线」进入第 17 页。',
    transition: '投完票，我们回到条款本身：每一条风险条款，都有一套对应的改写策略。',
  });
  return p;
}

// ================================================================ 17 风险条款与应对策略连线

function buildMatch(): Page {
  const p = page('contract-match', '风险条款与应对策略连线', LIGHT_BG);

  const deco = icon({ id: 'p17-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'link', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p17-kicker', '第 3 站 · 风险应对');
  const num = pn('p17-num', 17);
  const title = headTitle('p17-title', '风险条款与应对策略连线：见到它，怎么改？');
  const sub = headSub('p17-sub', '把 5 条常见风险条款与对应的改写策略连起来，把“觉得不对”变成“知道怎么改”。');

  const riskMatch = matching({
    id: 'p17-match',
    name: '风险条款与改写策略连线',
    x: 120,
    y: 272,
    width: 1060,
    height: 560,
    prompt: '连线配对：把左侧「风险条款」与右侧「改写策略」一一对应',
    leftTitle: '风险条款',
    rightTitle: '改写策略',
    pairs: [
      { id: 'p17-pair-1', left: '“甲方可随时无理由解除合同”', right: '限定解除条件，约定解除后的结算与补偿' },
      { id: 'p17-pair-2', left: '“收到业主款后再付（背靠背）”', right: '设定最长付款期限，或改为按进度付款' },
      { id: 'p17-pair-3', left: '“乙方承担全部损失，不设上限”', right: '区分直接与间接损失，设置赔偿上限' },
      { id: 'p17-pair-4', left: '“验收以甲方满意为准”', right: '约定客观验收标准与异议期限' },
      { id: 'p17-pair-5', left: '“知识产权归甲方所有”', right: '区分定制成果与既有组件，约定授权范围' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'contract_match',
    explanation: '',
    correctText: '5 组配对全对过关！以后见到这些条款，就知道往哪个方向改。',
    wrongText: '还有没配对的，想想“这条风险最终想解决什么问题”。',
    style: {
      promptColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      activeColor: C.pinkSoft,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.indigo,
      fontSize: 16,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const timerCaption = t({
    id: 'p17-timer-caption',
    x: 1240,
    y: 286,
    width: 240,
    height: 72,
    text: '先独立思考 45 秒，再开始连线。',
    style: { fontSize: 19, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true },
  });
  const countdown = timer({
    id: 'p17-timer',
    name: '连线前思考 45 秒计时器',
    x: 1500,
    y: 272,
    width: 300,
    height: 120,
    mode: 'countdown',
    duration: 45,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！开始连线',
    style: { color: C.indigo, bg: C.cream, borderColor: C.rule, accent: C.pink, fontSize: 34, radius: 20 },
    shadow: cardShadow,
  });

  const principleSpecs = [
    { icon: 'shield', accent: C.pinkDeep, tint: C.pinkSoft, title: '① 有上限', body: '赔偿设上限：不超过合同总额的 10%–30%，区分直接与间接损失。', y: 412 },
    { icon: 'clock', accent: C.indigo, tint: C.indigoTint, title: '② 有期限', body: '付款、验收、异议都要有明确期限，逾期即视为确认。', y: 534 },
    { icon: 'link', accent: C.goldDeep, tint: C.goldSoft, title: '③ 有交换', body: '让步要换条件：降价格、缩账期、加担保，别单方面松口。', y: 656 },
  ];
  const principleCards = principleSpecs.map((spec, i) => {
    const card = group(
      [
        shape('roundRect', { id: `p17-principle-${i + 1}-bg`, x: 0, y: 0, width: 560, height: 110, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `p17-principle-${i + 1}-icon`, x: 18, y: 26, width: 54, height: 54, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 15 }),
        t({ id: `p17-principle-${i + 1}-title`, x: 88, y: 10, width: 440, height: 38, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
        t({ id: `p17-principle-${i + 1}-body`, x: 88, y: 50, width: 452, height: 50, text: spec.body, style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
      ],
      { id: `p17-principle-${i + 1}`, x: 1240, y: spec.y, width: 560, height: 110 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 300 });
    interact(card, 'click', [act.audio('contract-asset-click', false)]);
    return card;
  });

  const caption = t({
    id: 'p17-caption',
    x: 1240,
    y: 786,
    width: 560,
    height: 52,
    text: '三条原则记牢：上限、期限、交换——对应到每一条风险条款的改写里。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const { prev, cta } = nav('p17', '继续：谈判四步与让步底线', 'contract-negotiate');
  const hint = t({
    id: 'p17-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击左侧条款再点右侧策略完成配对；点「提交」检查，可重试；右上角计时器可做 45 秒思考。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p17-footer', 17, '风险条款与应对策略连线');

  add(p, deco, kicker, num, title, sub, riskMatch, timerCaption, countdown, ...principleCards, caption, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(riskMatch, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(timerCaption, 'fadeIn', { startMode: 'delay', delay: 280 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 300 });
  principleCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 380 + i * 80, duration: 560 }));
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页把“风险条款”与“改写策略”连起来。先请学生独立思考 45 秒，可以点右上角计时器；然后开始连线：左侧是 5 条常见的风险条款，右侧是 5 种改写策略。比如“甲方可随时无理由解除合同”对应“限定解除条件，约定解除后的结算与补偿”；“背靠背付款”对应“设定最长付款期限，或改为按进度付款”；“乙方承担全部损失不设上限”对应“区分直接与间接损失，设置赔偿上限”；“验收以甲方满意为准”对应“约定客观验收标准与异议期限”；“知识产权归甲方所有”对应“区分定制成果与既有组件，约定授权范围”。右侧三张原则卡可以点击：有上限、有期限、有交换——这是改写的三个通用方向。',
    goal: '掌握五类常见风险条款的改写方向，并归纳出“上限、期限、交换”三条通用原则。',
    points: [
      '五种风险条款与改写策略的一一对应关系。',
      '改写三条原则：有上限（赔偿责任封顶）、有期限（付款验收异议都要限期）、有交换（让步换条件）。',
      '计时器可启动 45 秒思考倒计时，帮助课堂控制节奏。',
      '点击右侧三张原则卡可听提示音并弹动。',
    ],
    question: '为什么说“乙方承担全部损失，不设上限”要改成“区分直接与间接损失，设置赔偿上限”？',
    answer: '因为“全部损失”范围不可控，可能包括对方预期利润、商誉损失等间接损失，金额远超合同本身。改写后把赔偿限定在直接损失并设置上限（如合同总额的 10%–30%），风险才可计算、可承保。',
    operation: '点击右上角计时器开始 45 秒思考；点击左侧条款与右侧策略完成配对，点「提交」检查并可重试；点击三张原则卡听提示音；点击「继续：谈判四步与让步底线」进入第 18 页。',
    transition: '会改条款了，最后还要会“谈”——下一站看谈判四步和让步的底线。',
  });
  return p;
}

// ================================================================ 18 谈判四步与让步底线

function buildNegotiate(): Page {
  const p = page('contract-negotiate', '谈判四步与让步底线', LIGHT_BG);

  const deco = icon({ id: 'p18-deco', x: 1716, y: 166, width: 96, height: 96, icon: 'target', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p18-kicker', '第 3 站 · 谈判方法');
  const num = pn('p18-num', 18);
  const title = headTitle('p18-title', '谈判四步与让步底线：让多少才不亏？');
  const sub = headSub('p18-sub', '先看谈判四步法，再拖动“让步幅度”滑块，看看不同让步会带来怎样的风险敞口。');

  const negoStepper = stepper({
    id: 'p18-stepper',
    name: '谈判四步步骤条',
    x: 120,
    y: 272,
    width: 800,
    height: 520,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'contract_nego_step',
    steps: [
      { id: 'p18-step-1', title: '开场定调', desc: '先确认目标与底线，说明合作诚意与关注点', icon: 'flag' },
      { id: 'p18-step-2', title: '交换条件', desc: '把价格、账期、违约、知识产权打包谈，不做单项让步', icon: 'refresh' },
      { id: 'p18-step-3', title: '聚焦底线', desc: '守住红线条款；可让的用“条件换条件”换取补偿', icon: 'target' },
      { id: 'p18-step-4', title: '落笔确认', desc: '把口头共识写成修订稿，逐条确认后再签署', icon: 'edit' },
    ],
    style: {
      accent: C.indigo,
      doneColor: C.pink,
      lineColor: '#D5D2F0',
      titleColor: C.indigo,
      descColor: C.body,
      cardBg: C.cream,
      borderColor: C.rule,
      titleSize: 22,
      descSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const stepTip = t({
    id: 'p18-step-tip',
    x: 120,
    y: 806,
    width: 800,
    height: 56,
    text: '{{contract_nego_step == "0" ? "开场定调：先问“这次最在意什么”，把目标和底线说清。" : contract_nego_step == "1" ? "交换条件：不要单方面降价，降价要换来账期或预付款。" : contract_nego_step == "2" ? "聚焦底线：红线不让，黄线用条件换，绿线可以爽快答应。" : "落笔确认：口头承诺不算数，修订稿逐条确认后再用印。"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 16,
    padding: 6,
    style: { fontSize: 19, fontWeight: 600, color: C.indigo, align: 'center', valign: 'middle' },
  });

  const concedeSlider = slider({
    id: 'p18-slider',
    name: '让步幅度滑块',
    x: 36,
    y: 88,
    width: 728,
    height: 104,
    label: '让步幅度',
    min: 0,
    max: 50,
    step: 5,
    value: 20,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'contract_concede',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.pink,
    thumbColor: C.indigo,
    textColor: C.indigo,
    fontSize: 20,
  });
  const readout = t({
    id: 'p18-readout',
    x: 36,
    y: 208,
    width: 728,
    height: 84,
    text: '{{contract_concede <= 10 ? "稳健区：让利不超过 10%，守住利润底线；可以用账期或服务换价格。" : contract_concede <= 25 ? "谈判区：让利 10%–25%，必须换回付款节点、预付款或担保等条件。" : "危险区：让利超过 25%，利润被侵蚀，却未必换来对等承诺。"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 16,
    padding: 6,
    style: { fontSize: 19, fontWeight: 600, color: C.indigo, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
  });
  const stats = t({
    id: 'p18-stats',
    x: 36,
    y: 304,
    width: 470,
    height: 44,
    text: '报价 100 万 · 让利后实收 {{100 - contract_concede}} 万 · 利润保全度 {{100 - contract_concede}}%',
    style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' },
  });
  const resetBtn = mkBtn({
    id: 'p18-reset',
    label: '重置让步幅度',
    x: 520,
    y: 300,
    width: 244,
    height: 50,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 17,
  });
  const panelCaption = t({
    id: 'p18-panel-caption',
    x: 36,
    y: 358,
    width: 728,
    height: 40,
    text: '提示：让出去的每一分钱，都要换回一项可执行的条件。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const panel = group(
    [
      shape('roundRect', { id: 'p18-panel-bg', x: 0, y: 0, width: 800, height: 420, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p18-panel-icon', x: 26, y: 20, width: 46, height: 46, icon: 'settings', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p18-panel-title', x: 86, y: 18, width: 690, height: 48, text: '让步幅度实验：你愿意让出多少利润？', style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      concedeSlider,
      readout,
      stats,
      resetBtn,
      panelCaption,
    ],
    { id: 'p18-panel', x: 1000, y: 272, width: 800, height: 420 },
  );

  const rule = group(
    [
      shape('roundRect', { id: 'p18-rule-bg', x: 0, y: 0, width: 800, height: 140, radius: 22, fill: { type: 'solid', color: C.pinkSoft }, stroke: { color: C.pinkLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p18-rule-icon', x: 22, y: 20, width: 44, height: 44, icon: 'warning', color: C.pinkDeep, strokeWidth: 2.1 }),
      t({ id: 'p18-rule-title', x: 78, y: 16, width: 690, height: 38, text: '三条让步红线', style: { fontSize: 22, fontWeight: 700, color: '#9D174D', valign: 'middle' } }),
      t({ id: 'p18-rule-body', x: 78, y: 56, width: 700, height: 72, text: '① 不让“无限责任”；② 不让“无上限违约金”；③ 不让“无期限保密与排他”。', style: { fontSize: 18, fontWeight: 500, color: '#7A2B58', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p18-rule', x: 1000, y: 712, width: 800, height: 140 },
  );

  const resetConcede = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_concede', '20'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetConcede(true));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p18', '继续：量化与合规', 'contract-ch4');
  const hint = t({
    id: 'p18-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击步骤条切换谈判步骤；拖动滑块观察让利后的实收金额与风险区间；点「重置让步幅度」或按 R 复原。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p18-footer', 18, '谈判四步与让步底线');

  add(p, deco, kicker, num, title, sub, negoStepper, stepTip, panel, rule, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('contract_concede', '20')]);
  interact(p, 'keyDown', resetConcede(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(negoStepper, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(stepTip, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(rule, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页讲谈判四步法：开场定调、交换条件、聚焦底线、落笔确认。请学生点击左侧步骤条，左下角的提示会同步说明每一步的要点：开场先问“这次最在意什么”；交换条件时不要单方面降价，降价要换来账期或预付款；聚焦底线时红线不让、黄线用条件换、绿线可以爽快答应；最后一定要把口头共识写成修订稿再落笔确认。右边是一个可以玩的滑块：假设报价 100 万元，拖动“让步幅度”看看结果——10% 以内是稳健区，10%–25% 是谈判区（必须换回条件），超过 25% 进入危险区。下方“让利后实收”和“利润保全度”会实时计算。三条让步红线也要记住：不让无限责任、不让无上限违约金、不让无期限保密与排他。',
    goal: '掌握谈判四步法，能通过滑块体会不同让步幅度的后果，记住三条让步红线。',
    points: [
      '谈判四步：开场定调 → 交换条件 → 聚焦底线 → 落笔确认。',
      '让步三区：≤10% 稳健区；10%–25% 谈判区；>25% 危险区。',
      '让利后实收 = 100 − 让步幅度（万元），利润保全度同步变化。',
      '三条让步红线：无限责任、无上限违约金、无期限保密与排他。',
    ],
    question: '对方要求你降价 15%，你会怎样“换条件”？请给出至少两个可交换的条件。',
    answer: '可以换：缩短账期或提高预付款比例、增加履约担保、放宽验收标准由对方提供样品确认、延长质保但限定响应时限、把付款节点提前等。核心是“每一次让步都要有对价”。',
    operation: '点击左侧步骤条切换四步；拖动右侧“让步幅度”滑块（0%–50%）观察风险区间与实收金额；点「重置让步幅度」或按 R 复原到 20%；点击「继续：量化与合规」进入第 19 页。',
    transition: '谈判会谈了，下一站把风险“算清楚”——欢迎来到第 4 站量化与合规。',
  });
  return p;
}

// ================================================================ 19 第 4 站 · 量化与合规（章节 04）

function buildChapter4(): Page {
  const p = page('contract-ch4', '第 4 站 · 量化与合规', CHAPTER_BG);

  const halo = shape('ellipse', { id: 'p19-halo', x: 1130, y: 90, width: 600, height: 600, fill: { type: 'solid', color: C.pink, opacity: 0.1 } });
  const iconA = icon({ id: 'p19-icon-a', x: 1230, y: 126, width: 280, height: 280, icon: 'chartBar', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p19-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'shield', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p19-kicker', 'CHAPTER 04 · 量化与合规');
  const num = pn('p19-num', 19, C.onDarkMuted);
  const bigIndex = t({
    id: 'p19-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '04',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p19-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '量化与合规',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p19-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p19-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '算清违约金，守住数据与知识产权',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p19-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '风险不能只靠感觉判断：违约金要会算、赔偿要会估。数据、个人信息与知识产权，则是现代合同里最容易被忽略的两条“隐形红线”。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = missionCard({
    id: 'p19-mission',
    x: 980,
    y: 300,
    width: 800,
    height: 330,
    iconName: 'chartBar',
    title: '审查任务 · 三件要事',
    body: '① 算一算：违约金、赔偿金与实收\n② 勾一勾：签字前审查清单\n③ 答一答：数据合规红线与 60 秒快问快答',
  });

  const hs1 = chapterHotspot({
    id: 'p19-hs-1',
    x: 148,
    y: 800,
    label: '违约金调减',
    tip: '约定违约金超过造成损失的 30%，一般可认定为“过分高于造成的损失”，违约方可请求法院或仲裁机构适当减少。',
    color: C.pink,
  });
  const hs2 = chapterHotspot({
    id: 'p19-hs-2',
    x: 420,
    y: 800,
    label: '赔偿上限',
    tip: '赔偿范围包括直接损失与可得利益损失，但不得超过违约方订立合同时预见或应当预见的损失；实务中常用“合同总额的 10%–30%”作为赔偿上限。',
    color: C.gold,
  });
  const hs3 = chapterHotspot({
    id: 'p19-hs-3',
    x: 692,
    y: 800,
    label: '数据合规',
    tip: '处理个人信息前要取得同意并写明目的、方式与范围；敏感个人信息须单独同意；重要数据与达到规定数量的个人信息出境还要做安全评估或备案。',
    color: C.pinkLine,
  });

  const cta = mkBtn({
    id: 'p19-cta',
    label: '进入：违约金计算',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-penalty')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p19-skip',
    label: '直接去审查清单',
    x: 592,
    y: 868,
    width: 280,
    height: 56,
    kind: 'dark',
    icon: 'list',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-checklist')]);

  const hint = t({
    id: 'p19-hint',
    x: 900,
    y: 880,
    width: 780,
    height: 34,
    text: '点击三个热点看关键词，或选择路线：按顺序学，先算违约金与赔偿金。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p19-footer', 19, '第 4 站 · 量化与合规（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hs1, hs2, hs3, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 700 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 740 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 850 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 4 站“量化与合规”。前几站我们练的是“看出来”和“谈下来”，这一站要“算清楚”和“守得住”。看右侧任务卡：第一件小事，用滑块和填空题算清违约金与赔偿金；第二件，勾一遍签字前审查清单；第三件，完成数据合规速览和 60 秒快问快答。左下三个热点先埋个种子：违约金超过损失 30% 一般可被调减；赔偿常用合同总额的 10%–30% 作为上限；数据合规要先同意、再收集，敏感信息单独同意。点「进入：违约金计算」开始算账，或点「直接去审查清单」。',
    goal: '进入量化与合规主题，知道本关三件事：算违约金、勾审查清单、守数据与知识产权红线。',
    points: [
      '违约金超过损失 30% 可请求调减；赔偿常设 10%–30% 上限。',
      '签字前用清单逐项核对，避免遗漏授权、送达与争议解决条款。',
      '数据合规：同意、分级、通知、删除；个人信息出境有合规路径。',
    ],
    question: '合同没有约定违约金，对方逾期付款造成你 10 万元损失，你还能要求赔偿吗？',
    answer: '可以。违约金是预先约定的赔偿计算方式；没有约定的，仍可要求违约方赔偿实际损失（包括合同履行后可以获得的利益），但不得超过违约方订立合同时预见到或应当预见到的损失。',
    operation: '点击左下三个热点查看要点；点击「进入：违约金计算」进入第 20 页，或点击「直接去审查清单」跳到第 21 页；按 F 切换全屏。',
    transition: '先打开“违约金模拟器”，把一笔赔偿算明白。',
  });
  return p;
}

// ================================================================ 20 违约金与赔偿金计算

function buildPenalty(): Page {
  const p = page('contract-penalty', '违约金与赔偿金计算', LIGHT_BG);

  const deco = icon({ id: 'p20-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'zap', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p20-kicker', '第 4 站 · 量化测算');
  const num = pn('p20-num', 20);
  const title = headTitle('p20-title', '违约金与赔偿金计算：算清“违约成本”');
  const sub = headSub('p20-sub', '左侧拖动违约金比例，看看不同约定会带来多少赔偿；右侧先看对比图，再完成两个空的计算填空。');

  // 左：违约金模拟器
  const concedeSlider = slider({
    id: 'p20-slider',
    name: '违约金比例滑块',
    x: 36,
    y: 88,
    width: 628,
    height: 104,
    label: '违约金比例（占合同总额）',
    min: 0,
    max: 30,
    step: 1,
    value: 15,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'contract_penalty_pct',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.pink,
    thumbColor: C.indigo,
    textColor: C.indigo,
    fontSize: 19,
  });
  const readout = t({
    id: 'p20-readout',
    x: 36,
    y: 200,
    width: 628,
    height: 58,
    text: '约定违约金 {{contract_penalty_pct}} 万元 = 实际损失的 {{round(contract_penalty_pct * 10)}}%',
    background: { type: 'solid', color: C.indigoTint },
    radius: 16,
    padding: 4,
    style: { fontSize: 23, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const verdict = t({
    id: 'p20-verdict',
    x: 36,
    y: 266,
    width: 628,
    height: 60,
    text: '{{contract_penalty_pct <= 13 ? "合理区：未超过损失的 130%（13 万），法院一般予以支持。" : "偏高区：超过损失 130% 的部分，违约方可请求法院适当调减。"}}',
    background: { type: 'solid', color: C.pinkSoft },
    radius: 16,
    padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: '#9D174D', align: 'center', valign: 'middle' },
  });

  const statSpecs = [
    { value: '100 万', label: '合同总额' },
    { value: '10 万', label: '实际损失' },
    { value: '13 万', label: '调减参考线 130%' },
  ];
  const statNodes: SceneNode[] = statSpecs.map((spec, i) =>
    group(
      [
        shape('roundRect', { id: `p20-stat-${i + 1}-bg`, x: 0, y: 0, width: 200, height: 88, radius: 18, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 } }),
        t({ id: `p20-stat-${i + 1}-value`, x: 0, y: 8, width: 200, height: 42, text: spec.value, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 900, color: C.indigo, align: 'center', valign: 'middle' } }),
        t({ id: `p20-stat-${i + 1}-label`, x: 0, y: 50, width: 200, height: 30, text: spec.label, style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' } }),
      ],
      { id: `p20-stat-${i + 1}`, x: 36 + i * 214, y: 342, width: 200, height: 88 },
    ),
  );

  const formula = t({
    id: 'p20-formula',
    x: 36,
    y: 444,
    width: 628,
    height: 92,
    text: '计算：100 万 × {{contract_penalty_pct}}% = {{contract_penalty_pct}} 万元；实际损失 10 万 × 130% = 13 万，超出部分可被调减。',
    background: { type: 'solid', color: C.goldSoft },
    radius: 16,
    padding: 8,
    style: { fontSize: 18, fontWeight: 600, color: '#6B4308', valign: 'middle', lineHeight: 1.6, wrap: true },
  });
  const resetBtn = mkBtn({
    id: 'p20-reset',
    label: '重置比例',
    x: 36,
    y: 556,
    width: 200,
    height: 48,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  const resetHint = t({
    id: 'p20-reset-hint',
    x: 252,
    y: 560,
    width: 420,
    height: 40,
    text: '比例超过 13%（13 万元）即进入偏高区。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const panel = group(
    [
      shape('roundRect', { id: 'p20-panel-bg', x: 0, y: 0, width: 700, height: 620, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p20-panel-icon', x: 26, y: 20, width: 46, height: 46, icon: 'settings', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p20-panel-title', x: 86, y: 18, width: 580, height: 48, text: '违约金模拟器：100 万元合同', style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      concedeSlider,
      readout,
      verdict,
      ...statNodes,
      formula,
      resetBtn,
      resetHint,
    ],
    { id: 'p20-panel', x: 120, y: 272, width: 700, height: 620 },
  );

  // 右上：对比柱状图
  const compareChart = chart({
    id: 'p20-chart',
    name: '违约金与损失对比柱状图',
    x: 860,
    y: 272,
    width: 940,
    height: 248,
    chartType: 'bar',
    title: '违约金对比：实际损失、参考线与约定比例（万元）',
    categories: ['实际损失', '参考线 130%', '约定 15%', '约定 30%'],
    series: [{ name: '金额（万元）', values: [10, 13, 15, 30], color: C.indigo }],
    options: {
      palette: [C.indigo, C.pink, ...CHART_PALETTE],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 34,
      valueSuffix: ' 万',
      fontSize: 13,
      titleSize: 19,
      titleColor: C.indigo,
      textColor: '#4B4A70',
      axisColor: '#B9B5E0',
      gridColor: '#E7E5F6',
      background: C.cream,
      radius: 20,
      padding: 16,
      barRadius: 6,
    },
    shadow: cardShadow,
  });

  // 右下：计算填空（计分题）
  const penaltyBlank = fillBlank({
    id: 'p20-blank',
    name: '违约金计算填空',
    x: 860,
    y: 528,
    width: 940,
    height: 372,
    prefix: '计算 · 违约金',
    question: '合同总额 100 万元，实际损失 10 万元。约定的 15 万元违约金是实际损失的 ____ %，超过损失 130%（即 ____ 万元）的部分，违约方可请求法院适当调减。',
    blanks: [
      { id: 'p20-blank-1', label: '第 1 空 · 15 万元是 10 万元的百分之几', placeholder: '填数字，如 150', answers: ['150', '150%', '150％'], width: 140 },
      { id: 'p20-blank-2', label: '第 2 空 · 实际损失的 130% 是多少万元', placeholder: '填数字，如 13', answers: ['13', '13万', '13 万', '13.0'], width: 140 },
    ],
    explanation: '15 ÷ 10 = 150%；10 万 × 130% = 13 万。超过 13 万的部分属于“过分高于造成的损失”，违约方可请求法院或仲裁机构适当减少。',
    correctText: '两空全对！违约金是否过高，要和实际损失比一比。',
    wrongText: '还有空没算对：先算 15 万是 10 万的几倍，再算 10 万的 130%。',
    variableName: 'contract_penalty_blank',
    style: {
      questionColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      inputBg: '#F3F2FC',
      inputBorder: '#C9C5EC',
      focusColor: C.indigoSoft,
      accent: C.indigo,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 20,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const resetPenalty = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_penalty_pct', '15'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetPenalty(true));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p20', '继续：审查清单勾选挑战', 'contract-checklist');
  const navHint = t({
    id: 'p20-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '拖动滑块观察违约金风险区间；填空题可看三级提示、答对即为计分题得分；点「重置比例」或按 R 复原。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p20-footer', 20, '违约金与赔偿金计算');

  add(p, deco, kicker, num, title, sub, panel, compareChart, penaltyBlank, prev, cta, navHint, footer);

  interact(p, 'pageEnter', [act.setVar('contract_penalty_pct', '15')]);
  interact(p, 'keyDown', resetPenalty(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(compareChart, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(penaltyBlank, 'slideInRight', { startMode: 'delay', delay: 440, duration: 600 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页把违约金算清楚。先看左侧模拟器：合同总额 100 万元，实际损失 10 万元。拖动“违约金比例”滑块（0%–30%），上方会实时显示：约定违约金是多少万元、相当于实际损失的百分之多少；下方判定区会告诉你在哪个区间——13% 及以内是合理区，因为实际损失 10 万 × 130% = 13 万；超过 13 万就进入偏高区，超过部分违约方可以请求法院适当调减。右上柱状图把实际损失 10 万、参考线 13 万、约定 15% 和 30% 放在一起对比，一眼看出差距。最后完成两个空的填空：15 万是 10 万的 150%；10 万的 130% 是 13 万。算完请记住：违约金不是定得越高越好，超过损失 30% 就可能被调减。',
    goal: '会用“实际损失 × 130%”判断违约金是否过高，并完成两空计算填空。',
    points: [
      '违约金模拟器：约定违约金 = 合同总额 100 万 × 比例；默认 15% = 15 万元。',
      '实际损失 10 万，调减参考线 = 10 万 × 130% = 13 万；≤13 万合理，>13 万偏高。',
      '约定 15 万是损失的 150%，30% 约定为 30 万（损失的 300%）。',
      '填空答案：第 1 空 150；第 2 空 13。',
    ],
    question: '如果实际损失只有 2 万元，合同却约定违约金 20 万元，法院会怎么处理？',
    answer: '一般会认定违约金“过分高于造成的损失”（20 万是 2 万的 10 倍，远超 130% 参考线），违约方可请求法院或仲裁机构适当减少，通常调整到与实际损失相当的数额。',
    operation: '拖动左侧“违约金比例”滑块（0%–30%）观察判定变化；完成右下填空题，可看三级提示、答错可重试；点「重置比例」或按 R 复原；点击「继续：审查清单勾选挑战」进入第 21 页。',
    transition: '金额算清了，签字前还有一份必查清单——下一关逐项勾选。',
  });
  return p;
}

// ================================================================ 21 审查清单勾选挑战（玩法）

function buildChecklist(): Page {
  const p = page('contract-checklist', '审查清单勾选挑战', GAME_BG);

  const deco = icon({ id: 'p21-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'list', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p21-kicker', '玩法互动 · 清单勾选');
  const num = pn('p21-num', 21);
  const title = headTitle('p21-title', '审查清单勾选挑战：签字前逐项打勾');
  const sub = headSub('p21-sub', '每核对一项就点击左侧对应卡片，6 项全部打勾即通关；只要有一项没确认，就别急着签字。');

  const chkItems = [
    { icon: 'users', text: '① 签约主体与授权文件已核验' },
    { icon: 'list', text: '② 标的、数量与质量标准已写明' },
    { icon: 'tag', text: '③ 价款、发票与付款节点已明确' },
    { icon: 'clock', text: '④ 交付、验收与异议期限已约定' },
    { icon: 'shield', text: '⑤ 违约责任与赔偿上限已设置' },
    { icon: 'lock', text: '⑥ 保密、知识产权与争议解决已确认' },
  ];

  const itemNodes: SceneNode[] = [];
  chkItems.forEach((item, i) => {
    const n = i + 1;
    const varName = `contract_chk_${n}`;
    const x = 120 + (i % 2) * 500;
    const y = 284 + Math.floor(i / 2) * 108;
    const b = mkBtn({
      id: `p21-item-${n}`,
      label: item.text,
      x,
      y,
      width: 460,
      height: 96,
      kind: 'ghost',
      icon: item.icon,
      iconPosition: 'left',
      fontSize: 19,
      paddingX: 18,
    });
    animate(b, 'pop', { trigger: 'click', duration: 280 });
    const check = icon({
      id: `p21-check-${n}`,
      x: x + 402,
      y: y + 28,
      width: 40,
      height: 40,
      icon: 'check',
      color: '#FFFFFF',
      strokeWidth: 2.6,
      background: { type: 'solid', color: C.ok },
      radius: 20,
      visible: false,
    });
    const seg = shape('roundRect', {
      id: `p21-seg-${n}`,
      x: 560 + i * 68,
      y: 728,
      width: 52,
      height: 24,
      radius: 12,
      fill: { type: 'solid', color: C.ok },
      visible: false,
    });
    const plainText = item.text.replace(/^[①②③④⑤⑥]\s*/, '');
    const onCheck: Action[] = [
      act.audio('contract-asset-click', false),
      act.setVar(varName, '1'),
      act.addVar('contract_chk_count', '1'),
      act.show(`p21-check-${n}`, 'pop'),
      act.show(`p21-seg-${n}`, 'pop'),
      act.setVar('contract_chk_tip', `已核对 ${n} / 6：${plainText}。`),
      act.show('p21-feedback', 'pop'),
      act.branch(
        when('contract_chk_count', 'gte', '6'),
        [act.audio('contract-asset-success', false), act.show('p21-win', 'pop'), act.show('p21-confetti', 'none')],
        [],
      ),
      act.wait(1300),
      act.hide('p21-feedback', 'fade'),
    ];
    const onRepeat: Action[] = [
      act.audio('contract-asset-click', false),
      act.setVar('contract_chk_tip', `“${plainText}”已经核对过啦，继续下一项。`),
      act.show('p21-feedback', 'pop'),
      act.wait(1200),
      act.hide('p21-feedback', 'fade'),
    ];
    interact(b, 'click', onCheck, { condition: when(varName, 'eq', '0') });
    interact(b, 'click', onRepeat, { condition: when(varName, 'eq', '1') });
    itemNodes.push(b, check, seg);
  });

  const segTrack = shape('roundRect', { id: 'p21-seg-track', x: 548, y: 728, width: 512, height: 24, radius: 12, fill: { type: 'solid', color: C.track } });

  const countText = t({
    id: 'p21-count',
    x: 120,
    y: 700,
    width: 420,
    height: 80,
    text: '已核对 {{contract_chk_count}} / 6 项{{contract_chk_count >= 6 ? " · 全部通过！" : contract_chk_count == 5 ? " · 还剩 1 项" : contract_chk_count == 4 ? " · 还剩 2 项" : contract_chk_count == 3 ? " · 还剩 3 项" : contract_chk_count == 2 ? " · 还剩 4 项" : contract_chk_count == 1 ? " · 还剩 5 项" : " · 还剩 6 项"}}',
    background: { type: 'solid', color: C.cream },
    radius: 20,
    padding: 4,
    style: { fontSize: 22, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
  });

  const feedback = toastNode('p21-feedback', 120, 616, 960, 56, '{{contract_chk_tip}}', { bg: C.indigo, color: C.onDark, fontSize: 20 });

  const win = banner({
    id: 'p21-win',
    x: 120,
    y: 796,
    width: 960,
    height: 100,
    icon: 'trophy',
    title: '清单全部通过！可以进入下一步',
    body: '6 项全部核对完成——把这份清单带入后面的数据合规关卡。',
    tone: 'ok',
  });

  const confetti = effect({
    id: 'p21-confetti',
    name: '清单通关彩带特效',
    x: 120,
    y: 272,
    width: 960,
    height: 624,
    kind: 'confetti',
    colors: [C.ok, C.indigo, C.pink, C.gold],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 右侧：清单说明面板
  const resetBtn = mkBtn({ id: 'p21-reset', label: '重新核对', x: 26, y: 348, width: 230, height: 54, kind: 'soft', icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const whyBtn = mkBtn({ id: 'p21-why-btn', label: '为什么要审查', x: 276, y: 348, width: 260, height: 54, kind: 'primary', icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const why = group(
    [
      shape('roundRect', { id: 'p21-why-bg', x: 0, y: 0, width: 648, height: 172, radius: 18, fill: { type: 'solid', color: C.pinkSoft }, stroke: { color: C.pinkLine, width: 2 } }),
      icon({ id: 'p21-why-icon', x: 18, y: 18, width: 38, height: 38, icon: 'warning', color: C.pinkDeep, strokeWidth: 2.1 }),
      t({
        id: 'p21-why-text',
        x: 66,
        y: 14,
        width: 562,
        height: 144,
        text: '数据参考：企业合同纠纷中，约 6 成争议源于付款条件、验收标准与违约责任约定不清；签字前多花 30 分钟审查，往往能省下数月诉讼。',
        style: { fontSize: 18, fontWeight: 500, color: '#7A2B58', lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'p21-why', x: 26, y: 424, width: 648, height: 172, visible: false },
  );
  const side = group(
    [
      shape('roundRect', { id: 'p21-side-bg', x: 0, y: 0, width: 700, height: 620, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p21-side-icon', x: 26, y: 20, width: 46, height: 46, icon: 'file', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 14 }),
      t({ id: 'p21-side-title', x: 86, y: 18, width: 580, height: 48, text: '签字前 6 项必查清单', style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p21-side-desc', x: 26, y: 84, width: 648, height: 86, text: '每核对一项就点击左侧对应卡片，全部 6 项打勾即通关；有任何一项没确认，都不要急着签字。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      shape('roundRect', { id: 'p21-tips-bg', x: 26, y: 182, width: 648, height: 148, radius: 18, fill: { type: 'solid', color: C.indigoTint }, stroke: { color: C.indigoLine, width: 2 } }),
      t({ id: 'p21-tips-text', x: 46, y: 194, width: 608, height: 126, text: '最容易漏掉的三项：\n· 授权文件：签字人是否有公司授权？\n· 通知与送达：地址、邮箱、联系人是否写明？\n· 争议解决：不能既约定法院又约定仲裁。', style: { fontSize: 17, fontWeight: 500, color: C.indigo, lineHeight: 1.65, wrap: true } }),
      resetBtn,
      whyBtn,
      why,
    ],
    { id: 'p21-side', x: 1100, y: 272, width: 700, height: 620 },
  );

  const resetChecklist = (withAudio: boolean): Action[] => {
    const actions: Action[] = [];
    if (withAudio) actions.push(act.audio('contract-asset-click', false));
    actions.push(
      act.setVar('contract_chk_count', '0'),
      act.setVar('contract_chk_tip', ''),
      act.hide('p21-feedback', 'none'),
      act.hide('p21-win', 'none'),
      act.hide('p21-confetti', 'none'),
      act.hide('p21-why', 'none'),
    );
    for (let i = 1; i <= 6; i += 1) {
      actions.push(act.setVar(`contract_chk_${i}`, '0'), act.hide(`p21-check-${i}`, 'none'), act.hide(`p21-seg-${i}`, 'none'));
    }
    return actions;
  };
  interact(resetBtn, 'click', resetChecklist(true));
  interact(whyBtn, 'click', [act.audio('contract-asset-click', false), act.toggle('p21-why', 'rise')]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });
  animate(whyBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p21', '继续：数据合规与知识产权', 'contract-compliance');
  const navHint = t({
    id: 'p21-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '依次点击左侧 6 张核对卡；对漏项可点「为什么要审查」；点「重新核对」或按 R 重置全部勾选。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p21-footer', 21, '审查清单勾选挑战');

  add(p, deco, kicker, num, title, sub, segTrack, ...itemNodes, countText, feedback, win, confetti, side, prev, cta, navHint, footer);

  interact(p, 'pageEnter', resetChecklist(false));
  interact(p, 'keyDown', resetChecklist(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(segTrack, 'fadeIn', { startMode: 'delay', delay: 260 });
  for (let i = 0; i < 6; i += 1) {
    const node = itemNodes[i * 3] as ButtonNode;
    animate(node, 'riseIn', { startMode: 'delay', delay: 220 + i * 60, duration: 480 });
  }
  animate(countText, 'riseIn', { startMode: 'delay', delay: 360 });
  animate(side, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是一份“签字前 6 项必查清单”的勾选挑战。左侧 2 列 3 行共 6 张核对卡：签约主体与授权、标的数量与质量、价款发票与付款节点、交付验收与异议期限、违约责任与赔偿上限、保密知识产权与争议解决。请学生依次点击卡片，每次点击后对应卡片右侧会出现绿色对勾，下方进度条（6 个小格）和“已核对 x / 6 项”同步更新，同时弹出刚才核对的内容。6 项全部勾选完，会弹出通关横幅并撒彩带。右侧提示“最容易漏掉的三项”：授权文件、通知与送达、争议解决——点「为什么要审查」可以看到数据说明；点「重新核对」或按 R 可以清空重来。记得最后问一句：你手上的合同，这 6 项都能打勾吗？',
    goal: '能按 6 项清单逐条检查一份合同，说出最容易漏掉的授权、送达与争议解决三项。',
    points: [
      '6 项清单：主体授权、标的质量、价款付款、交付验收、违约责任、保密知产与争议解决。',
      '点击卡片即打勾并更新进度；全部 6 项通过出现通关横幅与彩带。',
      '最容易漏掉的三项：授权文件、通知与送达、争议解决（不能既约定法院又约定仲裁）。',
      '点「为什么要审查」查看数据说明；点「重新核对」或按 R 全部重置。',
    ],
    question: '如果对方合同里写“争议由双方所在地法院管辖”，你会怎么改？',
    answer: '这句话不确定，因为双方所在地可能不同。应改为明确的“被告住所地人民法院”或“合同履行地人民法院”，也可以约定明确的仲裁委员会，但二者只能选其一。',
    operation: '依次点击左侧 6 张核对卡完成打勾；点「为什么要审查」展开说明；点「重新核对」或按 R 重置；点击「继续：数据合规与知识产权」进入第 22 页。',
    transition: '清单里还有两项“隐形红线”——数据合规与知识产权，下一关专门来看。',
  });
  return p;
}

// ================================================================ 22 数据合规与知识产权要点

function buildCompliance(): Page {
  const p = page('contract-compliance', '数据合规与知识产权要点', LIGHT_BG);

  const deco = icon({ id: 'p22-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'lock', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p22-kicker', '第 4 站 · 数据与知识产权');
  const num = pn('p22-num', 22);
  const title = headTitle('p22-title', '数据合规与知识产权要点：合同里的隐形红线');
  const sub = headSub('p22-sub', '数据与知识产权是合同里最容易“看不见”的风险：先用四个标签页速览要点，再完成右侧单选题。');

  const tabsNode = tabs({
    id: 'p22-tabs',
    name: '数据合规与知识产权四标签页',
    x: 120,
    y: 272,
    width: 900,
    height: 500,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'p22-tab-1',
        label: '个人信息',
        title: '个人信息：先同意，再收集',
        body: '收集个人信息前，要明示目的、方式与范围，并取得个人同意；\n处理敏感个人信息（身份证号、生物识别、行踪轨迹等）须取得单独同意；\n合同里写明：信息用途、保存期限、共享对象，以及删除与返还义务。',
        icon: 'user',
      },
      {
        id: 'p22-tab-2',
        label: '数据安全',
        title: '数据安全：分级分类与保密义务',
        body: '约定数据分级分类、访问权限与加密传输要求；\n明确数据泄露的通知时限与处置责任（如 24 小时内通知对方）；\n受托处理数据的一方不得擅自转委托，合同终止后应按约定删除或返还。',
        icon: 'lock',
      },
      {
        id: 'p22-tab-3',
        label: '知识产权',
        title: '知识产权：分清“谁的”和“怎么用”',
        body: '区分“既有知识产权”与“定制成果”，各自归属写清楚；\n委托开发、软件开发合同要写明成果归属、源代码交付与验收标准；\n许可使用写清许可类型（独占/排他/普通）、地域、期限与费用。',
        icon: 'lightbulb',
      },
      {
        id: 'p22-tab-4',
        label: '数据出境',
        title: '数据出境：三条合规路径',
        body: '重要数据与达到规定数量的个人信息出境，须通过安全评估、标准合同备案或认证；\n合同中约定出境数据的范围、目的与接收方；\n未经对方同意，不得将数据提供给境外第三方。',
        icon: 'globe',
      },
    ],
    style: {
      accent: C.indigo,
      cardBg: C.cream,
      cardBorder: C.rule,
      tabBg: '#EAE8FA',
      activeTabColor: C.indigo,
      tabColor: '#5B5985',
      titleColor: C.indigo,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  const complianceQuiz = quiz({
    id: 'p22-quiz',
    name: '委托开发知识产权单选题',
    x: 1020,
    y: 272,
    width: 740,
    height: 500,
    prefix: '判断 · 知识产权',
    question: '软件外包合同没约定源码归属与许可范围，哪项修改最稳妥？',
    options: [
      { id: 'p22-opt-a', text: '约定全部源代码归甲方，乙方不得复用', correct: false },
      { id: 'p22-opt-b', text: '定制成果归甲方，乙方既有组件授权甲方长期使用', correct: true },
      { id: 'p22-opt-c', text: '谁开发谁拥有，甲方只拿一个安装包', correct: false },
      { id: 'p22-opt-d', text: '等发生纠纷后再由法院决定归属', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'contract_compliance_quiz',
    explanation: '',
    correctText: '答对了！定制成果归甲方、既有组件获得授权，既保护乙方积累，也保障甲方长期使用。',
    wrongText: '再想想：哪一种改法既让甲方拿到定制成果，又不至于逼乙方放弃自己的通用组件？',
    style: {
      questionColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      optionBg: '#F3F2FC',
      optionHoverBg: '#E8E5FB',
      accent: C.indigo,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const tips = group(
    [
      shape('roundRect', { id: 'p22-tips-bg', x: 0, y: 0, width: 1640, height: 100, radius: 20, fill: { type: 'solid', color: C.indigoTint }, stroke: { color: C.indigoLine, width: 2 } }),
      icon({ id: 'p22-tips-icon', x: 20, y: 26, width: 44, height: 44, icon: 'lightbulb', color: C.indigoSoft, strokeWidth: 2.1 }),
      t({
        id: 'p22-tips-text',
        x: 76,
        y: 10,
        width: 1544,
        height: 80,
        text: '一图记牢：个人信息看“同意与删除”，数据安全看“分级与通知”，知识产权看“归属与许可”，数据出境看“评估与备案”。',
        style: { fontSize: 19, fontWeight: 600, color: C.indigo, valign: 'middle', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'p22-tips', x: 120, y: 790, width: 1640, height: 100 },
  );

  const { prev, cta } = nav('p22', '继续：快问快答 60 秒', 'contract-quizfire');
  const navHint = t({
    id: 'p22-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击四个标签页切换要点；完成右侧单选题，答错可看三级提示并重试，答对即为计分题得分。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p22-footer', 22, '数据合规与知识产权要点');

  add(p, deco, kicker, num, title, sub, tabsNode, complianceQuiz, tips, prev, cta, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(tabsNode, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(complianceQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(tips, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用四个标签页把数据合规与知识产权的要点过一遍。第一个标签“个人信息”：先同意再收集，敏感个人信息要单独同意，合同里写明用途、保存期限、共享对象与删除返还义务。第二个“数据安全”：分级分类、访问权限、泄露通知时限，受托方不得擅自转委托，合同终止后删除或返还。第三个“知识产权”：分清既有知识产权和定制成果，委托开发要写清成果归属、源码交付与验收标准，许可要写清类型、地域、期限与费用。第四个“数据出境”：重要数据和达到规定数量的个人信息出境，要走安全评估、标准合同备案或认证三条路径。然后做右侧单选题：最稳妥的改法是“定制成果归甲方，乙方既有组件授权甲方长期使用”。最后用底部一句话记牢四个关键词：同意与删除、分级与通知、归属与许可、评估与备案。',
    goal: '能说出个人信息、数据安全、知识产权、数据出境四类合规要点，并选出兼顾双方的委托开发知识产权条款。',
    points: [
      '个人信息：先同意再收集，敏感信息单独同意，写明用途、期限、共享与删除。',
      '数据安全：分级分类、访问权限、泄露通知时限，终止后删除或返还。',
      '知识产权：区分既有成果与定制成果，写明源码交付、授权范围与许可类型。',
      '数据出境：安全评估、标准合同备案或认证；正确选项为 B。',
    ],
    question: '公司把客户名单交给外包客服团队处理，合同里至少要写哪几条？',
    answer: '至少写明：处理目的、方式和期限；保密与访问权限；不得擅自转委托；数据泄露的通知时限与责任；合同终止后删除或返还数据并出具证明；以及违约责任。',
    operation: '点击左侧四个标签页切换阅读；完成右侧单选题，答错可点「提示」查看三级提示后重试；点击「继续：快问快答 60 秒」进入第 23 页。',
    transition: '要点看完了，下一关是 60 秒快问快答——看看四条合同红线你能不能一眼识破。',
  });
  return p;
}

// ================================================================ 23 快问快答：合同红线 60 秒（玩法）

function buildQuizFire(): Page {
  const p = page('contract-quizfire', '快问快答：合同红线 60 秒', GAME_BG);

  const deco = icon({ id: 'p23-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'fire', color: '#F5C9DF', strokeWidth: 1.7 });

  const kicker = kick('p23-kicker', '玩法互动 · 60 秒快问快答');
  const num = pn('p23-num', 23);
  const title = headTitle('p23-title', '快问快答：合同红线 60 秒');
  const sub = headSub('p23-sub', '60 秒内判断 4 条说法是“正确”还是“错误”，点按钮立刻见分晓；每题只有一次机会，点「重新挑战」可重开。');

  const countdown = timer({
    id: 'p23-timer',
    name: '快问快答 60 秒倒计时',
    x: 150,
    y: 276,
    width: 280,
    height: 108,
    mode: 'countdown',
    duration: 60,
    autoStart: true,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.indigo, bg: C.cream, borderColor: C.rule, accent: C.pink, fontSize: 34, radius: 20 },
    shadow: cardShadow,
  });
  const status = t({
    id: 'p23-status',
    x: 450,
    y: 276,
    width: 760,
    height: 108,
    text: '已判对 {{contract_fire_correct}} / 4 题 · 已作答 {{contract_fire_answered}} / 4 题\n{{contract_fire_answered >= 4 ? contract_fire_correct >= 4 ? "全部答对，红线牢记！" : "挑战完成，点「重新挑战」再巩固一次。" : "判断下列说法是否符合合同法律规则。"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 20,
    padding: 6,
    style: { fontSize: 21, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle', lineHeight: 1.55, wrap: true },
  });
  const topHint = t({
    id: 'p23-top-hint',
    x: 1230,
    y: 292,
    width: 250,
    height: 76,
    text: '每题仅一次机会\n60 秒内完成 4 题',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.5 },
  });
  const resetBtn = mkBtn({
    id: 'p23-reset',
    label: '重新挑战',
    x: 1500,
    y: 294,
    width: 260,
    height: 64,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  const fireCards = [
    { stmt: '合同写“最终解释权归本公司所有”，该条款一定有效。', isTrue: false },
    { stmt: '约定“定金 5 万元”的，收受方违约应双倍返还。', isTrue: true },
    { stmt: '“交付后 3 日内未提异议视为验收合格”的约定通常有效。', isTrue: true },
    { stmt: '违约金约定为合同总额 30%，法院一定会全额支持。', isTrue: false },
  ];

  const afterAnswer = (): Action[] => [
    act.branch(
      when('contract_fire_answered', 'gte', '4'),
      [
        act.branch(
          when('contract_fire_correct', 'gte', '4'),
          [act.audio('contract-asset-success', false), act.show('p23-win', 'pop'), act.show('p23-confetti', 'none')],
          [act.show('p23-lose', 'pop')],
        ),
      ],
      [],
    ),
  ];

  const cardNodes: SceneNode[] = [];
  fireCards.forEach((item, i) => {
    const n = i + 1;
    const varName = `contract_fire_${n}`;
    const cx = 150 + (i % 2) * 820;
    const cy = 404 + Math.floor(i / 2) * 260;
    const trueBtn = mkBtn({ id: `p23-t-${n}`, label: '正确', x: 24, y: 142, width: 348, height: 64, kind: 'ok', icon: 'check', iconPosition: 'left', fontSize: 22 });
    const falseBtn = mkBtn({ id: `p23-f-${n}`, label: '错误', x: 408, y: 142, width: 348, height: 64, kind: 'danger', icon: 'close', iconPosition: 'left', fontSize: 22 });
    const okIcon = icon({ id: `p23-ok-${n}`, x: 708, y: 18, width: 48, height: 48, icon: 'check', color: C.ok, strokeWidth: 2.4, background: { type: 'solid', color: C.okSoft }, radius: 14, visible: false });
    const badIcon = icon({ id: `p23-bad-${n}`, x: 708, y: 18, width: 48, height: 48, icon: 'close', color: C.danger, strokeWidth: 2.4, background: { type: 'solid', color: C.dangerSoft }, radius: 14, visible: false });
    const rightText = t({ id: `p23-right-${n}`, x: 24, y: 146, width: 732, height: 56, text: '回答正确！这条红线记牢了。', visible: false, style: { fontSize: 21, fontWeight: 700, color: C.ok, align: 'center', valign: 'middle' } });
    const revealText = t({ id: `p23-reveal-${n}`, x: 24, y: 146, width: 732, height: 56, text: `正确答案：${item.isTrue ? '正确' : '错误'} · 本题计入错题`, visible: false, style: { fontSize: 21, fontWeight: 700, color: C.danger, align: 'center', valign: 'middle' } });
    const card = group(
      [
        shape('roundRect', { id: `p23-card-${n}-bg`, x: 0, y: 0, width: 780, height: 230, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        t({ id: `p23-q-${n}`, x: 24, y: 16, width: 656, height: 110, text: item.stmt, style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.5, wrap: true, valign: 'middle' } }),
        okIcon,
        badIcon,
        trueBtn,
        falseBtn,
        rightText,
        revealText,
      ],
      { id: `p23-card-${n}`, x: cx, y: cy, width: 780, height: 230 },
    );
    const shake = shakeClip(card, `快问快答卡片 ${n} 错误摇晃`);
    const rightActions: Action[] = [
      act.audio('contract-asset-success', false),
      act.setVar(varName, 'right'),
      act.addVar('contract_fire_correct', '1'),
      act.addVar('contract_fire_answered', '1'),
      act.hide(`p23-t-${n}`, 'none'),
      act.hide(`p23-f-${n}`, 'none'),
      act.show(`p23-ok-${n}`, 'pop'),
      act.show(`p23-right-${n}`, 'none'),
      ...afterAnswer(),
    ];
    const wrongActions: Action[] = [
      act.audio('contract-asset-alert', false),
      act.setVar(varName, 'wrong'),
      act.addVar('contract_fire_answered', '1'),
      act.hide(`p23-t-${n}`, 'none'),
      act.hide(`p23-f-${n}`, 'none'),
      act.show(`p23-bad-${n}`, 'pop'),
      act.show(`p23-reveal-${n}`, 'none'),
      act.play(card.id, shake.id),
      ...afterAnswer(),
    ];
    interact(trueBtn, 'click', item.isTrue ? rightActions : wrongActions, { condition: when(varName, 'eq', '') });
    interact(falseBtn, 'click', item.isTrue ? wrongActions : rightActions, { condition: when(varName, 'eq', '') });
    animate(trueBtn, 'pop', { trigger: 'click', duration: 280 });
    animate(falseBtn, 'pop', { trigger: 'click', duration: 280 });
    cardNodes.push(card);
  });

  const win = banner({
    id: 'p23-win',
    x: 480,
    y: 440,
    width: 960,
    height: 136,
    icon: 'trophy',
    title: '60 秒挑战完成：4 题全对！',
    body: '最终解释权、定金罚则、验收异议期、违约金调减——四条红线全部判对，签字前先想起它们。',
    tone: 'ok',
  });
  const lose = banner({
    id: 'p23-lose',
    x: 480,
    y: 440,
    width: 960,
    height: 136,
    icon: 'warning',
    title: '挑战完成：还有红线需要巩固',
    body: '答错的题目已经标出正确答案；点「重新挑战」或按 R 再试一次，把四条红线记牢。',
    tone: 'warn',
  });
  const confetti = effect({
    id: 'p23-confetti',
    name: '快问快答通关彩带特效',
    x: 150,
    y: 404,
    width: 1600,
    height: 490,
    kind: 'confetti',
    colors: [C.ok, C.indigo, C.pink, C.gold],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetFire = (withAudio: boolean): Action[] => {
    const list: Action[] = [];
    if (withAudio) list.push(act.audio('contract-asset-click', false));
    list.push(act.setVar('contract_fire_correct', '0'), act.setVar('contract_fire_answered', '0'));
    for (let i = 1; i <= 4; i += 1) list.push(act.setVar(`contract_fire_${i}`, ''));
    return list;
  };
  interact(resetBtn, 'click', [...resetFire(true), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p23', '继续：第 5 站 行业模板', 'contract-ch5');
  const navHint = t({
    id: 'p23-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击每张卡片下方的「正确」或「错误」立即判分；全部作答后出结果；点「重新挑战」或按 R 重开计时。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p23-footer', 23, '快问快答：合同红线 60 秒');

  add(
    p,
    deco,
    kicker,
    num,
    title,
    sub,
    countdown,
    status,
    topHint,
    resetBtn,
    ...cardNodes,
    win,
    lose,
    confetti,
    prev,
    cta,
    navHint,
    footer,
  );

  interact(p, 'pageEnter', resetFire(false));
  interact(p, 'keyDown', [...resetFire(true), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 220 });
  animate(status, 'riseIn', { startMode: 'delay', delay: 260 });
  animate(topHint, 'fadeIn', { startMode: 'delay', delay: 300 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 320 });
  cardNodes.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 70, duration: 480 }));
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是 60 秒快问快答。倒计时自动开始（可暂停、可重置），四张卡片里各有一句关于合同红线的说法，请学生快速判断“正确”还是“错误”，每题只有一次机会：第 1 题“最终解释权归本公司所有一定有效”——错误，这类排除对方主要权利的格式条款通常无效；第 2 题“约定定金 5 万元，收受方违约应双倍返还”——正确，定金罚则；第 3 题“交付后 3 日内未提异议视为验收合格”——正确，合理的异议期限约定有效；第 4 题“违约金 30% 法院一定全额支持”——错误，过分高于损失可被调减。点按钮后立刻显示对勾或叉号，答错会摇晃并标出正确答案。4 题全对会弹出通关横幅并撒彩带；如果有错，会显示黄色提示条，点「重新挑战」或按 R 重新计时再试一次。',
    goal: '在限时压力下快速识别四条高频合同红线，并记住每条的正确答案与理由。',
    points: [
      '最终解释权归本公司所有——错误，常见无效格式条款。',
      '定金 5 万元，收受方违约双倍返还——正确，定金罚则（不超过标的额 20%）。',
      '交付后 3 日内未提异议视为验收合格——正确，合理的异议期限约定。',
      '违约金 30% 法院一定全额支持——错误，过分高于损失可请求调减。',
    ],
    question: '为什么“最终解释权归本公司所有”这类条款常常无效？',
    answer: '因为它属于提供格式条款一方不合理地免除或减轻自身责任、加重对方责任、限制对方主要权利的条款；同时“最终解释权”排除了对方的解释权和救济权，法院一般不予支持。',
    operation: '等待或点击计时器开始；点击每张卡片的「正确」或「错误」按钮作答；全部作答后查看结果横幅；点「重新挑战」或按 R 重新开始；点击「继续：第 5 站 行业模板」进入第 24 页。',
    transition: '红线记牢了，最后一站我们走进各行各业，看看不同行业最常用的合同模板。',
  });
  return p;
}

// ================================================================ 24 第 5 站 · 行业模板（章节 05）

function buildChapter5(): Page {
  const p = page('contract-ch5', '第 5 站 · 行业模板', CHAPTER_BG);

  const halo = shape('ellipse', { id: 'p24-halo', x: 1150, y: 90, width: 600, height: 600, fill: { type: 'solid', color: C.pink, opacity: 0.1 } });
  const iconA = icon({ id: 'p24-icon-a', x: 1240, y: 126, width: 280, height: 280, icon: 'layers', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p24-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'folder', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p24-kicker', 'CHAPTER 05 · 行业模板');
  const num = pn('p24-num', 24, C.onDarkMuted);
  const bigIndex = t({
    id: 'p24-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '05',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p24-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '行业模板',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p24-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p24-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '找到各行业最常用的合同模板',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p24-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '不同行业的合同，风险点各不相同：采购看验收与账期，劳动看竞业与解除，租赁看押金与维修，服务看交付与知识产权。本站用一张速查表，把各行各业的模板与要点一次看全。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = missionCard({
    id: 'p24-mission',
    x: 980,
    y: 300,
    width: 800,
    height: 330,
    iconName: 'layers',
    title: '审查任务 · 三件要事',
    body: '① 查一查：六大行业合同模板速查表\n② 排一排：模板选用与定制流程\n③ 看一看：行业风险雷达图',
  });

  const hs1 = chapterHotspot({
    id: 'p24-hs-1',
    x: 148,
    y: 800,
    label: '模板来源',
    tip: '优先使用行业协会、市场监管部门或大型平台发布的示范文本，再结合交易实际做修订；不要直接照搬网上下载的“万能模板”。',
    color: C.pink,
  });
  const hs2 = chapterHotspot({
    id: 'p24-hs-2',
    x: 420,
    y: 800,
    label: '定制条款',
    tip: '示范文本的通用条款可以沿用，专用条款（标的、价款、期限、违约责任）必须逐项填写完整，空白处可写“无”或划线。',
    color: C.gold,
  });
  const hs3 = chapterHotspot({
    id: 'p24-hs-3',
    x: 692,
    y: 800,
    label: '审核留痕',
    tip: '模板修订要留存版本记录与审批痕迹，明确谁改了什么；重要合同建议法务、财务、业务三方会签。',
    color: C.pinkLine,
  });

  const cta = mkBtn({
    id: 'p24-cta',
    label: '进入：行业模板速查',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-industry')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p24-skip',
    label: '直接看风险雷达',
    x: 592,
    y: 868,
    width: 280,
    height: 56,
    kind: 'dark',
    icon: 'target',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-radar')]);

  const hint = t({
    id: 'p24-hint',
    x: 900,
    y: 880,
    width: 780,
    height: 34,
    text: '点击三个热点看关键词，或选择路线：按顺序学，先查行业模板速查表。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p24-footer', 24, '第 5 站 · 行业模板（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hs1, hs2, hs3, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 700 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 740 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 850 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 5 站“行业模板”。前面学的都是通用方法，这一站我们把方法落到行业里。看右侧任务卡：先查“六大行业合同模板速查表”，再排一排模板选用与定制的流程，最后看一张行业风险雷达图。左下三个热点先讲三个原则：模板来源要正规，优先用协会、市场监管部门或大平台发布的示范文本；定制条款要填全，空白处写“无”或划线；审核要留痕，重要合同法务、财务、业务三方会签。点「进入：行业模板速查」开始，或点「直接看风险雷达」。',
    goal: '知道行业合同模板从哪里找、怎么填、怎么留痕，进入行业模板主题。',
    points: [
      '模板来源：优先行业协会、市场监管部门或大平台发布的示范文本。',
      '定制条款：标的、价款、期限、违约责任必须逐项填写，空白写“无”或划线。',
      '审核留痕：保留版本记录与审批痕迹，重要合同法务、财务、业务三方会签。',
    ],
    question: '网上下载的“万能合同模板”能直接拿来签吗？',
    answer: '不能。万能模板的通用条款可以参考，但行业特有条款（如资质、验收标准、竞业限制、知识产权归属）往往缺失；必须结合具体交易逐条修订，并由法务审核。',
    operation: '点击左下三个热点查看模板原则；点击「进入：行业模板速查」进入第 25 页，或点击「直接看风险雷达」跳到第 27 页；按 F 切换全屏。',
    transition: '先看一张覆盖六大行业的合同模板速查表。',
  });
  return p;
}

// ================================================================ 25 行业合同模板速查表

function buildIndustry(): Page {
  const p = page('contract-industry', '行业合同模板速查表', LIGHT_BG);

  const deco = icon({ id: 'p25-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'globe', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p25-kicker', '第 5 站 · 行业模板速查');
  const num = pn('p25-num', 25);
  const title = headTitle('p25-title', '行业合同模板速查表：六大行业一表看懂');
  const sub = headSub('p25-sub', '一张表看清六大行业最常用的合同模板、必写条款与高频风险；点击下方行业按钮，查看该行业的审查提醒。');

  const industryTable = table({
    id: 'p25-table',
    name: '六大行业合同模板速查表',
    x: 120,
    y: 272,
    width: 1680,
    height: 378,
    columns: ['行业', '常用合同模板', '必写条款', '高频风险'],
    rows: [
      ['采购制造', '采购合同、供货框架协议、质量保证协议', '验收标准与异议期；账期与付款节点；违约金', '验收标准模糊、账期过长、质量免责'],
      ['软件外包', '软件开发合同、技术服务合同、保密协议', '需求与变更；源码交付；知识产权归属', '需求蔓延、源码未交付、成果归属不清'],
      ['直播电商', '直播带货合作协议、品牌授权书、推广服务合同', '佣金结算；坑位费与退款；样品与售后', '保底销量口头承诺、退货责任、佣金拖欠'],
      ['人力资源', '劳动合同、保密与竞业限制协议、劳务派遣协议', '岗位职责；薪酬绩效；竞业补偿与期限', '试用期超期、竞业无补偿、解除条件不明'],
      ['房屋租赁', '商铺租赁合同、写字楼租赁合同、物业协议', '租期与租金递增；押金退还；维修责任', '押金不退、提前解约、转租与装修归属'],
      ['物流仓储', '运输合同、仓储保管合同、货代协议', '货损赔偿标准；时效；保险与免责范围', '货损赔偿无上限、免责条款过宽、签收即免责'],
    ],
    columnWeights: [0.9, 1.7, 1.9, 1.8],
    style: {
      headerBg: C.indigo,
      headerColor: C.onDark,
      rowBg: C.cream,
      altRowBg: '#F4F3FC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#2A294D',
      fontSize: 17,
      headerFontSize: 18,
      paddingX: 14,
      rowHeight: 54,
      headerHeight: 54,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const indSpecs = [
    { key: 'A', label: '采购制造 · 审查提醒', icon: 'briefcase', x: 120 },
    { key: 'B', label: '软件外包 · 审查提醒', icon: 'cpu', x: 440 },
    { key: 'C', label: '直播电商 · 审查提醒', icon: 'video', x: 760 },
  ];
  const indBtns: ButtonNode[] = indSpecs.map((spec) => {
    const b = mkBtn({
      id: `p25-ind-${spec.key.toLowerCase()}`,
      label: spec.label,
      x: spec.x,
      y: 712,
      width: 300,
      height: 60,
      kind: 'ghost',
      icon: spec.icon,
      iconPosition: 'left',
      fontSize: 20,
    });
    interact(b, 'click', [act.audio('contract-asset-click', false), act.setVar('contract_industry_pick', spec.key)]);
    animate(b, 'pop', { trigger: 'click', duration: 280 });
    return b;
  });

  const indTip = t({
    id: 'p25-tip',
    x: 120,
    y: 792,
    width: 940,
    height: 96,
    text: '{{contract_industry_pick == "A" ? "采购制造：重点查验收标准与账期，写明质量异议期与按日违约金；定制件要约定模具与图纸归属。" : contract_industry_pick == "B" ? "软件外包：重点查需求变更、验收节点、源码交付与知识产权；约定运维期限与响应时限。" : contract_industry_pick == "C" ? "直播电商：重点查佣金结算、坑位费退还、样品与售后责任；把口头承诺的销量写进合同。" : "点击上方任一行业按钮，查看该行业的审查提醒。"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 18,
    padding: 8,
    style: { fontSize: 19, fontWeight: 600, color: C.indigo, valign: 'middle', lineHeight: 1.55, wrap: true },
  });

  const howto = group(
    [
      shape('roundRect', { id: 'p25-howto-bg', x: 0, y: 0, width: 700, height: 176, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p25-howto-icon', x: 20, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.indigoSoft, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 12 }),
      t({ id: 'p25-howto-title', x: 74, y: 14, width: 600, height: 42, text: '怎么用这张速查表', style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p25-howto-body', x: 26, y: 64, width: 648, height: 102, text: '① 按行业找到常用模板；② 对照“必写条款”逐项填写；③ 按“高频风险”做重点审查；④ 点左侧行业按钮看审查提醒。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'p25-howto', x: 1100, y: 712, width: 700, height: 176 },
  );

  const { prev, cta } = nav('p25', '继续：模板选用与定制流程', 'contract-template');
  const navHint = t({
    id: 'p25-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '点击三个行业按钮查看审查提醒；按 R 可清空提醒；点击「继续：模板选用与定制流程」进入第 26 页。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p25-footer', 25, '行业合同模板速查表');

  add(p, deco, kicker, num, title, sub, industryTable, ...indBtns, indTip, howto, prev, cta, navHint, footer);

  interact(p, 'keyDown', [act.setVar('contract_industry_pick', '')], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(industryTable, 'zoomIn', { startMode: 'delay', delay: 220, duration: 560 });
  indBtns.forEach((b, i) => animate(b, 'riseIn', { startMode: 'delay', delay: 360 + i * 70 }));
  animate(indTip, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(howto, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是一张“六大行业合同模板速查表”。从上到下依次是：采购制造、软件外包、直播电商、人力资源、房屋租赁、物流仓储。每一行有三列信息：常用哪些合同模板、必写条款是什么、高频风险在哪里。请学生先快速浏览全表，再点下方三个行业按钮：采购制造——重点查验收标准与账期；软件外包——重点查需求变更、源码交付与知识产权；直播电商——重点查佣金结算、坑位费退还与售后责任。点击按钮后下方蓝色提示条会显示该行业的审查提醒；按 R 可清空。右侧“怎么用这张速查表”给出了四步用法：找模板、填条款、查风险、看提醒。提醒学生：表格是示例，真正审查时要结合具体交易补充。',
    goal: '了解六大行业的常用合同模板、必写条款与高频风险，并会使用速查表按行业查看审查提醒。',
    points: [
      '六大行业：采购制造、软件外包、直播电商、人力资源、房屋租赁、物流仓储。',
      '采购制造看验收与账期；软件外包看需求、源码与知识产权；直播电商看佣金、坑位费与售后。',
      '人力资源看试用期与竞业补偿；房屋租赁看押金与维修；物流仓储看货损赔偿与免责范围。',
      '点击行业按钮看审查提醒；按 R 可清空提醒。',
    ],
    question: '同样是“验收条款”，采购制造和软件外包的审查重点有什么不同？',
    answer: '采购制造重在货物数量、规格、外观与质量异议期，通常用抽样检验和到货签收；软件外包重在需求文档、功能测试、验收节点与源码交付，还要约定需求变更时的工期与费用调整。',
    operation: '浏览表格；点击「采购制造 / 软件外包 / 直播电商」三个按钮查看下方审查提醒；按 R 清空提醒；点击「继续：模板选用与定制流程」进入第 26 页。',
    transition: '知道各行业用什么模板了，下一关把“选用与定制模板”的步骤排一排。',
  });
  return p;
}

// ================================================================ 26 模板选用与定制流程

function buildTemplate(): Page {
  const p = page('contract-template', '模板选用与定制流程', LIGHT_BG);

  const deco = icon({ id: 'p26-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'edit', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p26-kicker', '第 5 站 · 模板选用与定制');
  const num = pn('p26-num', 26);
  const title = headTitle('p26-title', '模板选用与定制流程：先选对，再改好');
  const sub = headSub('p26-sub', '右侧是一份模板定制的配置清单，左侧把 5 个步骤按正确顺序排好；排对即得分，可点「重新排序」重来。');

  const orderSort = sortable({
    id: 'p26-sort',
    name: '模板选用与定制流程排序',
    x: 120,
    y: 272,
    width: 960,
    height: 520,
    prompt: '排序：把模板选用与定制的步骤按先后顺序排好',
    items: [
      { id: 'p26-sort-1', text: '① 选模板：按行业与交易类型选示范文本' },
      { id: 'p26-sort-2', text: '② 填要素：补齐标的、价款、期限等专用条款' },
      { id: 'p26-sort-3', text: '③ 改条款：按风险清单修订违约、验收与知识产权' },
      { id: 'p26-sort-4', text: '④ 会签审：法务、财务、业务三方审核并留痕' },
      { id: 'p26-sort-5', text: '⑤ 定稿签：确认无误后编号归档、用印签署' },
    ],
    correctOrder: ['p26-sort-1', 'p26-sort-2', 'p26-sort-3', 'p26-sort-4', 'p26-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'contract_template_sort',
    explanation: '',
    correctText: '顺序正确！选模板 → 填要素 → 改条款 → 会签审 → 定稿签。',
    wrongText: '顺序还不对：先选模板，最后才是定稿签署。',
    style: {
      promptColor: C.indigo,
      itemBg: C.cream,
      itemBorder: C.indigoLine,
      itemTextColor: '#2A294D',
      activeBg: C.pinkSoft,
      activeBorder: C.pinkDeep,
      correctColor: C.ok,
      wrongColor: C.danger,
      accent: C.indigo,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const configCode = codeBlock({
    id: 'p26-code',
    name: '模板定制配置清单代码块',
    x: 1100,
    y: 272,
    width: 700,
    height: 430,
    language: 'json',
    filename: 'template-config.json',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4],
    code: [
      '{',
      '  "industry": "software",',
      '  "template": "软件开发合同（示范文本）",',
      '  "clauses": ["验收节点", "源码交付", "知识产权归属"],',
      '  "reviewers": ["法务", "财务", "业务"],',
      '  "version": "v1.2"',
      '}',
    ].join('\n'),
    style: {
      background: '#1E1B4B',
      headerBg: '#2C2870',
      headerColor: C.onDarkSoft,
      textColor: '#E7E4FF',
      lineNumberColor: '#8C88C9',
      accent: C.pink,
      fontSize: 18,
      lineHeight: 1.6,
      radius: 20,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const tip = group(
    [
      shape('roundRect', { id: 'p26-tip-bg', x: 0, y: 0, width: 700, height: 174, radius: 20, fill: { type: 'solid', color: C.indigoTint }, stroke: { color: C.indigoLine, width: 2 } }),
      icon({ id: 'p26-tip-icon', x: 20, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.indigoSoft, strokeWidth: 2.1 }),
      t({ id: 'p26-tip-title', x: 74, y: 14, width: 600, height: 38, text: '配置清单三要点', style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p26-tip-body', x: 26, y: 62, width: 648, height: 100, text: '① 行业与模板名称写清楚，便于归档与检索；\n② 关键条款按风险清单逐项列出，不漏项；\n③ 会签人与版本号写进配置，修订留痕可追溯。', style: { fontSize: 18, fontWeight: 500, color: C.indigo, lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'p26-tip', x: 1100, y: 718, width: 700, height: 174 },
  );

  const resetBtn = mkBtn({
    id: 'p26-reset',
    label: '重新排序',
    x: 120,
    y: 812,
    width: 200,
    height: 46,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  interact(resetBtn, 'click', [act.audio('contract-asset-click', false), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });
  const resetCaption = t({
    id: 'p26-reset-caption',
    x: 340,
    y: 816,
    width: 740,
    height: 38,
    text: '提示：拖动步骤上下排序后点「提交」检查；答错可看三级提示再调整。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = nav('p26', '继续：行业风险雷达', 'contract-radar');
  const navHint = t({
    id: 'p26-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '拖动左侧步骤上下排序，完成后点「提交」检查；可看三级提示并重试，答对即为计分题得分。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p26-footer', 26, '模板选用与定制流程');

  add(p, deco, kicker, num, title, sub, orderSort, configCode, tip, resetBtn, resetCaption, prev, cta, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(orderSort, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(configCode, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(tip, 'riseIn', { startMode: 'delay', delay: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(resetCaption, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页把“模板选用与定制”变成一道排序题。请学生先看右侧的 template-config.json：行业、模板名称、关键条款、会签人、版本号五类配置一目了然。然后拖动左侧 5 个步骤卡，把它们按先后顺序排好，再点「提交」检查。正确顺序是：① 选模板——按行业与交易类型选示范文本；② 填要素——补齐标的、价款、期限等专用条款；③ 改条款——按风险清单修订违约、验收与知识产权；④ 会签审——法务、财务、业务三方审核并留痕；⑤ 定稿签——确认无误后编号归档、用印签署。如果排错可以看三级提示再调整，也可以点「重新排序」重新打乱。',
    goal: '能按正确顺序复述模板选用与定制的五个步骤，知道每一步的关键动作。',
    points: [
      '五步顺序：选模板 → 填要素 → 改条款 → 会签审 → 定稿签。',
      '选模板要按行业与交易类型；示范文本不能直接照签。',
      '改条款按风险清单走；会签要法务、财务、业务三方并留痕。',
      '定稿后用印签署并编号归档；配置清单记录版本号。',
    ],
    question: '为什么“会签审”要放在“填要素、改条款”之后、“定稿签”之前？',
    answer: '因为只有专用条款和风险条款都改好之后，法务、财务、业务才能看到完整版本并给出专业意见；审核通过后再定稿用印，避免签了才发现问题。',
    operation: '拖动左侧 5 个步骤上下排序，点「提交」检查，可看三级提示重试；点「重新排序」重新打乱；点击「继续：行业风险雷达」进入第 27 页。',
    transition: '流程排好了，最后用一张雷达图看看不同行业的风险长什么样。',
  });
  return p;
}

// ================================================================ 27 行业风险雷达

function buildRadar(): Page {
  const p = page('contract-radar', '行业风险雷达：哪个行业最该“多留一手”？', LIGHT_BG);

  const deco = icon({ id: 'p27-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'target', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p27-kicker', '第 5 站 · 行业风险雷达');
  const num = pn('p27-num', 27);
  const title = headTitle('p27-title', '行业风险雷达：哪个行业最该“多留一手”？');
  const sub = headSub('p27-sub', '左侧雷达图对比三个行业的五类合同风险（示例评分，满分 100）；右侧是一道不计分的课堂投票题，选完看解析。');

  const radar = chart({
    id: 'p27-radar',
    name: '三大行业合同风险雷达图',
    x: 120,
    y: 272,
    width: 820,
    height: 580,
    chartType: 'radar',
    title: '三大行业合同风险雷达（示例评分，满分 100）',
    categories: ['条款模糊', '验收争议', '付款拖欠', '知识产权', '合规监管'],
    series: [
      { name: '采购制造', values: [72, 78, 70, 40, 45], color: C.indigo },
      { name: '软件外包', values: [68, 66, 55, 86, 52], color: C.pink },
      { name: '直播电商', values: [60, 58, 64, 62, 88], color: C.gold },
    ],
    options: {
      palette: [C.indigo, C.pink, C.gold, C.ok, '#A5B4FC'],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      radarShape: 'polygon',
      fontSize: 14,
      titleSize: 20,
      titleColor: C.indigo,
      textColor: '#4B4A70',
      axisColor: '#B9B5E0',
      gridColor: '#E7E5F6',
      background: C.cream,
      radius: 22,
      padding: 22,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const radarPoll = quiz({
    id: 'p27-poll',
    name: '采购制造优先审查轴投票（练习）',
    x: 980,
    y: 272,
    width: 820,
    height: 500,
    prefix: '投票 · 读图练习（不计分）',
    question: '只能先补一项审查重点，采购制造行业应优先盯哪条轴？',
    options: [
      { id: 'p27-opt-a', text: '验收争议（78 分，最高）', correct: true },
      { id: 'p27-opt-b', text: '知识产权（40 分，最低）', correct: false },
      { id: 'p27-opt-c', text: '合规监管（45 分，最低）', correct: false },
      { id: 'p27-opt-d', text: '付款拖欠（70 分，排第三）', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'contract_radar_poll',
    explanation: '',
    correctText: '对！雷达图上采购制造在“验收争议”轴得分最高，验收标准与异议期最该先补。',
    wrongText: '再读一遍图：采购制造行业哪条轴的分数最高？',
    style: {
      questionColor: C.indigo,
      textColor: '#2A294D',
      cardBg: C.cream,
      cardBorder: C.rule,
      optionBg: '#F3F2FC',
      optionHoverBg: '#E8E5FB',
      accent: C.indigo,
      correctColor: C.ok,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const readingHint = group(
    [
      shape('roundRect', { id: 'p27-hint-bg', x: 0, y: 0, width: 820, height: 96, radius: 18, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p27-hint-icon', x: 16, y: 26, width: 42, height: 42, icon: 'eye', color: C.indigo, strokeWidth: 2.1, background: { type: 'solid', color: C.indigoTint }, radius: 12 }),
      t({
        id: 'p27-hint-text',
        x: 72,
        y: 8,
        width: 732,
        height: 80,
        text: '读图提示：软件外包在“知识产权”轴最高，直播电商在“合规监管”轴最突出，采购制造在“验收争议”与“条款模糊”两头都高——没有最危险的行业，只有最该提前防范的风险。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'p27-hint', x: 980, y: 792, width: 820, height: 96 },
  );

  const { prev, cta } = nav('p27', '继续：第 6 站 实战验收', 'contract-ch6');
  const navHint = t({
    id: 'p27-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '读一读雷达图的三条折线；右侧练习投票不计分，选完即可看解析，然后进入最后一站。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p27-footer', 27, '行业风险雷达');

  add(p, deco, kicker, num, title, sub, radar, radarPoll, readingHint, prev, cta, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(radar, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(radarPoll, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(readingHint, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用雷达图对比三个行业在五类合同风险上的评分（示例数据，满分 100）：五个轴是条款模糊、验收争议、付款拖欠、知识产权、合规监管；三条线分别是采购制造（靛蓝）、软件外包（玫粉）、直播电商（琥珀）。请学生先自己读图：软件外包在“知识产权”轴最高（86 分），直播电商在“合规监管”轴最突出（88 分），采购制造在“验收争议”（78 分）和“条款模糊”（72 分）两头都高。然后做右侧不计分的投票题：如果只能先补一项，采购制造行业应优先盯哪条轴？答案是“验收争议”，因为它分数最高。底部读图提示告诉我们：没有最危险的行业，只有最该提前防范的风险——审查要因行业而异。',
    goal: '会读雷达图，能比较不同行业在五类风险上的强弱项，并得出“因行业施策”的结论。',
    points: [
      '雷达图五个轴：条款模糊、验收争议、付款拖欠、知识产权、合规监管。',
      '三条系列：采购制造、软件外包、直播电商（示例评分）。',
      '软件外包知识产权最高（86）；直播电商合规监管最高（88）；采购制造验收争议最高（78）。',
      '右侧投票为练习（不计分）：采购制造优先盯“验收争议”。',
    ],
    question: '为什么直播电商在“合规监管”轴上得分最高？',
    answer: '直播带货涉及广告合规、消费者权益、七天无理由退货、个人信息与未成年人保护等多重监管要求，虚假宣传与“保底销量”承诺也容易引发纠纷，因此合规监管风险最突出。',
    operation: '观察左侧雷达图的三条折线与图例；完成右侧练习投票（不计分，选完看解析）；点击「继续：第 6 站 实战验收」进入第 28 页。',
    transition: '行业模板看完了，最后一站我们来做一次实战验收：四道闸门限时闯关，然后课堂小结。',
  });
  return p;
}

// ================================================================ 28 第 6 站 · 实战验收（章节 06）

function buildChapter6(): Page {
  const p = page('contract-ch6', '第 6 站 · 实战验收', CHAPTER_BG);

  const halo = shape('ellipse', { id: 'p28-halo', x: 1150, y: 90, width: 600, height: 600, fill: { type: 'solid', color: C.pink, opacity: 0.1 } });
  const iconA = icon({ id: 'p28-icon-a', x: 1240, y: 126, width: 280, height: 280, icon: 'trophy', color: C.pink, strokeWidth: 1.4, opacity: 0.2 });
  const iconB = icon({ id: 'p28-icon-b', x: 1680, y: 770, width: 120, height: 120, icon: 'flag', color: C.gold, strokeWidth: 1.8, opacity: 0.85 });

  const kicker = chKick('p28-kicker', 'CHAPTER 06 · 实战验收');
  const num = pn('p28-num', 28, C.onDarkMuted);
  const bigIndex = t({
    id: 'p28-index',
    x: 118,
    y: 186,
    width: 420,
    height: 210,
    text: '06',
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.pink, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p28-title',
    x: 120,
    y: 394,
    width: 780,
    height: 122,
    text: '实战验收',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p28-rule', x: 126, y: 540, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.pink } });
  const subtitle = t({
    id: 'p28-sub',
    x: 200,
    y: 516,
    width: 780,
    height: 54,
    text: '限时闯关与课堂小结',
    style: { fontSize: 31, fontWeight: 600, color: C.pink, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p28-desc',
    x: 124,
    y: 592,
    width: 740,
    height: 100,
    text: '最后一站，把整门课学到的审查本领用起来：在 90 秒内依次通过“主体、条款、金额、合规”四道闸门；全部通过后，我们一起把 30 页的要点收进一页小结。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = missionCard({
    id: 'p28-mission',
    x: 980,
    y: 300,
    width: 800,
    height: 330,
    iconName: 'trophy',
    title: '本关任务 · 两件小事',
    body: '① 闯关：签字前的四道闸门（90 秒）\n② 小结：把风险挡在签字之前\n③ 结算：领取徽章、查看错题回顾',
  });

  const hs1 = chapterHotspot({
    id: 'p28-hs-1',
    x: 148,
    y: 800,
    label: '限时闯关',
    tip: '四道闸门按顺序解锁：每道题选对才能进入下一道，选错会摇晃卡片并给出提示，可重新选择；90 秒倒计时结束不影响继续作答。',
    color: C.pink,
  });
  const hs2 = chapterHotspot({
    id: 'p28-hs-2',
    x: 420,
    y: 800,
    label: '必答回顾',
    tip: '四道闸门分别对应：主体资格、条款风险、违约金计算、数据与知识产权合规——正是前面各站的核心。',
    color: C.gold,
  });
  const hs3 = chapterHotspot({
    id: 'p28-hs-3',
    x: 692,
    y: 800,
    label: '结算徽章',
    tip: '完成全部必答题后会自动进入结算界面，展示得分、徽章与错题回顾；也可以在小结页重新开始或回到封面。',
    color: C.pinkLine,
  });

  const cta = mkBtn({
    id: 'p28-cta',
    label: '进入：四道闸门',
    x: 120,
    y: 862,
    width: 448,
    height: 68,
    kind: 'accent',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('contract-asset-click', false), act.goto('contract-gate')]);
  animate(cta, 'pop', { trigger: 'click', duration: 360 });

  const skip = mkBtn({
    id: 'p28-skip',
    label: '直接看课堂小结',
    x: 592,
    y: 868,
    width: 280,
    height: 56,
    kind: 'dark',
    icon: 'book',
    iconPosition: 'left',
    fontSize: 20,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto('contract-summary')]);

  const hint = t({
    id: 'p28-hint',
    x: 900,
    y: 880,
    width: 780,
    height: 34,
    text: '点击三个热点看关键词，或选择路线：按顺序学，先闯四道闸门。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = darkFt('p28-footer', 28, '第 6 站 · 实战验收（章节过场）');

  add(p, halo, iconA, iconB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hs1, hs2, hs3, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(hs1, 'pop', { startMode: 'delay', delay: 700 });
  animate(hs2, 'pop', { startMode: 'delay', delay: 740 });
  animate(hs3, 'pop', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 850 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(iconA, 'float', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(iconB, 'sway', { startMode: 'delay', delay: 480, duration: 6000 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '最后一站“实战验收”。看右侧任务卡：先完成“签字前的四道闸门”限时闯关，再做课堂小结，结束后会自动进入结算领取徽章。四个闸门分别考的是前面各站的核心：第一道主体——签约人有没有授权；第二道条款——验收标准与质量责任怎么改；第三道金额——违约金 30 万相对实际损失 10 万是否过高；第四道合规——个人信息交给境外第三方要补什么条款。左下三个热点可以点击看提示：限时闯关怎么玩、四道闸门对应哪些知识点、结算与徽章在哪里看。点「进入：四道闸门」开始闯关，或点「直接看课堂小结」收束全课。',
    goal: '明确实战验收的两个任务：90 秒四道闸门闯关与课堂小结，并知道闯关规则与结算方式。',
    points: [
      '四道闸门：主体、条款、金额、合规——对应前面各站核心。',
      '按顺序解锁，选对进入下一道，选错摇晃提示后可重选。',
      '90 秒倒计时为挑战节奏，时间到不影响继续作答。',
      '完成全部必答题后自动进入结算，可查看徽章与错题回顾。',
    ],
    question: '如果四道闸门只给你一次求助机会，你会用在哪一道？为什么？',
    answer: '开放题。多数学生会选“金额”或“合规”，因为涉及具体计算与规则记忆；可以顺势提醒：主体与条款是基础，金额与合规是高频失分点，平时要多练。',
    operation: '点击左下三个热点查看闯关说明；点击「进入：四道闸门」进入第 29 页，或点击「直接看课堂小结」跳到第 30 页；按 F 切换全屏。',
    transition: '准备好计时——开始签字前的四道闸门闯关！',
  });
  return p;
}

// ================================================================ 29 限时闯关：签字前的四道闸门（玩法）

function buildGate(): Page {
  const p = page('contract-gate', '限时闯关：签字前的四道闸门', GAME_BG);

  const deco = icon({ id: 'p29-deco', x: 1712, y: 166, width: 92, height: 92, icon: 'flag', color: '#DAD7F2', strokeWidth: 1.7 });

  const kicker = kick('p29-kicker', '实战验收 · 限时闯关');
  const num = pn('p29-num', 29);
  const title = headTitle('p29-title', '限时闯关：签字前的四道闸门');
  const sub = headSub('p29-sub', '90 秒内按顺序通过四道闸门：每道题选对才能解锁下一道，全部通过即通关；点「重新闯关」或按 R 可重来。');

  const countdown = timer({
    id: 'p29-timer',
    name: '四道闸门 90 秒倒计时',
    x: 120,
    y: 272,
    width: 300,
    height: 100,
    mode: 'countdown',
    duration: 90,
    autoStart: true,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.indigo, bg: C.cream, borderColor: C.rule, accent: C.pink, fontSize: 32, radius: 20 },
    shadow: cardShadow,
  });
  const status = t({
    id: 'p29-status',
    x: 440,
    y: 272,
    width: 760,
    height: 100,
    text: '已通过 {{contract_gate_passed}} / 4 道闸门{{contract_gate_passed >= 4 ? " · 全部通关！" : contract_gate_passed == 3 ? " · 还差最后一道" : contract_gate_passed == 2 ? " · 继续加油" : contract_gate_passed == 1 ? " · 第一道已过" : " · 点击第一道闸门的正确选项"}}',
    background: { type: 'solid', color: C.indigoTint },
    radius: 20,
    padding: 6,
    style: { fontSize: 22, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const topHint = t({
    id: 'p29-top-hint',
    x: 1216,
    y: 292,
    width: 270,
    height: 60,
    text: '选对才解锁\n下一道闸门',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.5 },
  });
  const resetBtn = mkBtn({
    id: 'p29-reset',
    label: '重新闯关',
    x: 1500,
    y: 292,
    width: 260,
    height: 60,
    kind: 'soft',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  const feedback = toastNode('p29-feedback', 440, 272, 1060, 100, '{{contract_gate_tip}}', { bg: C.indigo, color: C.onDark, fontSize: 21 });

  const gateSpecs = [
    {
      n: 1,
      tag: '第一道 · 主体',
      icon: 'users',
      tint: C.indigoTint,
      color: C.indigo,
      title: '签字主体可靠吗？',
      question: '对方派业务员来签约，只带了名片，还说“老板口头同意了”。',
      options: [
        { text: '直接签，名片能证明身份', ok: false, tip: '第一道未通过：名片不能证明签约权限，授权必须看盖章的授权委托书。' },
        { text: '索取盖章授权委托书再签', ok: true, tip: '主体关通过：签约人必须持有盖章的授权委托书，并核对权限与期限。' },
        { text: '先签字，事后补授权', ok: false, tip: '第一道未通过：先签后补授权风险极高，合同可能效力待定甚至无效。' },
      ],
    },
    {
      n: 2,
      tag: '第二道 · 条款',
      icon: 'file',
      tint: C.pinkSoft,
      color: C.pinkDeep,
      title: '条款能签吗？',
      question: '合同写“验收以甲方满意为准，交付后不承担质量责任”。',
      options: [
        { text: '照签，反正是行业惯例', ok: false, tip: '第二道未通过：“满意”验收主观且质量全免条款可能无效，不能照签。' },
        { text: '删掉验收条款，直接发货', ok: false, tip: '第二道未通过：删掉验收条款等于放弃质量保障，风险更大。' },
        { text: '量化验收标准并约定质保期', ok: true, tip: '条款关通过：验收要量化、质量责任不能全免，否则可能无效或起争议。' },
      ],
    },
    {
      n: 3,
      tag: '第三道 · 金额',
      icon: 'chartBar',
      tint: C.goldSoft,
      color: C.goldDeep,
      title: '违约金高吗？',
      question: '合同总额 100 万，实际损失约 10 万，约定违约金 30 万。',
      options: [
        { text: '30 万是损失 300%，可请求调减', ok: true, tip: '金额关通过：30 万是实际损失的 300%，远超 130% 参考线，可请求调减。' },
        { text: '违约金写得越高越有保障', ok: false, tip: '第三道未通过：违约金过高会被调减，并不是写得越高越有保障。' },
        { text: '违约金与损失无关，不能调整', ok: false, tip: '第三道未通过：违约金过分高于损失时，违约方可请求法院或仲裁机构适当减少。' },
      ],
    },
    {
      n: 4,
      tag: '第四道 · 合规',
      icon: 'shield',
      tint: C.okSoft,
      color: C.ok,
      title: '数据合规吗？',
      question: '合同约定把客户个人信息交给境外第三方，却没约定任何合规措施。',
      options: [
        { text: '合作方在境外，不用管', ok: false, tip: '第四道未通过：境外接收方同样受数据出境规则约束，不能“不用管”。' },
        { text: '补签数据处理与出境合规条款', ok: true, tip: '合规关通过：个人信息出境要约定目的、范围与接收方，并走评估或备案等路径。' },
        { text: '口头约定会保密就行', ok: false, tip: '第四道未通过：口头保密无法追责，必须写进合同并做合规安排。' },
      ],
    },
  ];

  const passActions = (n: number, tip: string): Action[] => {
    const list: Action[] = [
      act.audio('contract-asset-success', false),
      act.setVar('contract_gate_passed', String(n)),
      act.setVar('contract_gate_tip', tip),
      act.show('p29-feedback', 'pop'),
      act.hide(`p29-opt-${n}-1`, 'none'),
      act.hide(`p29-opt-${n}-2`, 'none'),
      act.hide(`p29-opt-${n}-3`, 'none'),
      act.show(`p29-check-${n}`, 'pop'),
    ];
    if (n < 4) {
      for (let k = 1; k <= 3; k += 1) list.push(act.show(`p29-opt-${n + 1}-${k}`, 'rise'));
    } else {
      list.push(act.wait(450), act.show('p29-win', 'pop'), act.show('p29-confetti', 'none'));
    }
    list.push(act.wait(1800), act.hide('p29-feedback', 'fade'));
    return list;
  };
  const failActions = (tip: string, cardId: string, shakeId: string): Action[] => [
    act.audio('contract-asset-alert', false),
    act.setVar('contract_gate_tip', tip),
    act.show('p29-feedback', 'pop'),
    act.play(cardId, shakeId),
    act.wait(1800),
    act.hide('p29-feedback', 'fade'),
  ];

  const gateCards: SceneNode[] = [];
  gateSpecs.forEach((gate) => {
    const n = gate.n;
    const optBtns: ButtonNode[] = gate.options.map((opt, k) => {
      const b = mkBtn({
        id: `p29-opt-${n}-${k + 1}`,
        label: opt.text,
        x: 24,
        y: 262 + k * 54,
        width: 342,
        height: 48,
        kind: 'ghost',
        icon: '',
        iconPosition: 'left',
        fontSize: 16,
        paddingX: 12,
      });
      if (n > 1) b.visible = false;
      animate(b, 'pop', { trigger: 'click', duration: 260 });
      return b;
    });
    const children: SceneNode[] = [
      shape('roundRect', { id: `p29-g${n}-bg`, x: 0, y: 0, width: 390, height: 486, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: `p29-g${n}-tag`, x: 0, y: 14, width: 390, height: 30, text: gate.tag, style: { fontSize: 17, fontWeight: 700, color: C.indigoSoft, align: 'center', valign: 'middle', letterSpacing: 2 } }),
      icon({ id: `p29-g${n}-icon`, x: 160, y: 50, width: 70, height: 70, icon: gate.icon, color: gate.color, strokeWidth: 2.1, background: { type: 'solid', color: gate.tint }, radius: 20 }),
      t({ id: `p29-g${n}-title`, x: 16, y: 126, width: 358, height: 42, text: gate.title, style: { fontSize: 25, fontWeight: 700, color: C.indigo, align: 'center', valign: 'middle' } }),
      t({ id: `p29-g${n}-q`, x: 24, y: 172, width: 342, height: 80, text: gate.question, style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, align: 'center', valign: 'middle' } }),
      ...optBtns,
      t({
        id: `p29-g${n}-state`,
        x: 24,
        y: 428,
        width: 342,
        height: 44,
        text: `{{contract_gate_passed >= ${n} ? "已通过" : contract_gate_passed == ${n - 1} ? "进行中 · 请作答" : "未解锁"}}`,
        background: { type: 'solid', color: gate.tint },
        radius: 22,
        padding: 4,
        style: { fontSize: 18, fontWeight: 700, color: gate.color, align: 'center', valign: 'middle' },
      }),
      icon({ id: `p29-check-${n}`, x: 318, y: 10, width: 46, height: 46, icon: 'check', color: '#FFFFFF', strokeWidth: 2.6, background: { type: 'solid', color: C.ok }, radius: 23, visible: false }),
    ];
    const card = group(children, { id: `p29-gate-${n}`, x: 120 + (n - 1) * 420, y: 388, width: 390, height: 486 });
    const shake = shakeClip(card, `第 ${n} 道闸门错误摇晃`);
    gate.options.forEach((opt, k) => {
      interact(optBtns[k], 'click', opt.ok ? passActions(n, opt.tip) : failActions(opt.tip, card.id, shake.id));
    });
    gateCards.push(card);
  });

  const win = banner({
    id: 'p29-win',
    x: 380,
    y: 450,
    width: 1160,
    height: 150,
    icon: 'trophy',
    title: '四道闸门全部通过！签字前把关成功',
    body: '主体、条款、金额、合规四关全过——现在可以把这份合同放心地递到签字台了。',
    tone: 'ok',
  });
  const confetti = effect({
    id: 'p29-confetti',
    name: '四道闸门通关彩带特效',
    x: 120,
    y: 388,
    width: 1650,
    height: 486,
    kind: 'confetti',
    colors: [C.ok, C.indigo, C.pink, C.gold],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetGate = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('contract-asset-click', false)] : []),
    act.setVar('contract_gate_passed', '0'),
    act.setVar('contract_gate_tip', ''),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetGate(true));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 300 });

  const { prev, cta } = nav('p29', '继续：课堂小结', 'contract-summary');
  const navHint = t({
    id: 'p29-nav-hint',
    x: 720,
    y: 920,
    width: 1000,
    height: 34,
    text: '依次作答四道闸门：选对解锁下一道，选错会摇晃并给出提示，可重新选择；点「重新闯关」或按 R 重开。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = ft('p29-footer', 29, '限时闯关：签字前的四道闸门');

  add(p, deco, kicker, num, title, sub, countdown, status, topHint, resetBtn, ...gateCards, feedback, win, confetti, prev, cta, navHint, footer);

  interact(p, 'pageEnter', [act.setVar('contract_gate_passed', '0'), act.setVar('contract_gate_tip', '')]);
  interact(p, 'keyDown', resetGate(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 220 });
  animate(status, 'riseIn', { startMode: 'delay', delay: 250 });
  animate(topHint, 'fadeIn', { startMode: 'delay', delay: 280 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 300 });
  gateCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 240 + i * 70, duration: 480 }));
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是全课的终极闯关：“签字前的四道闸门”。90 秒倒计时开始后，请学生依次作答四张卡片，每张卡片只有选对才会解锁下一道。第一道主体题：业务员只带名片——正确做法是索取盖章授权委托书再签；第二道条款题：“验收以甲方满意为准 + 交付后不承担质量责任”——正确做法是量化验收标准并约定质保期；第三道金额题：合同总额 100 万、损失 10 万、违约金 30 万——30 万是损失的 300%，可请求调减；第四道合规题：个人信息交给境外第三方——要补签数据处理与出境合规条款。选错会摇晃卡片并在顶部给出提示，可以重新选；全部通过会弹出通关横幅并撒彩带。右侧可以点「重新闯关」或按 R 重新开始，倒计时也会重置。最后别忘了点「继续：课堂小结」进入收尾。',
    goal: '在限时闯关情境下综合运用主体、条款、违约金与合规四类知识，独立完成四道闸门的判断。',
    points: [
      '第一道（主体）：业务员只带名片——索取盖章授权委托书再签。',
      '第二道（条款）：“满意验收 + 质量全免”——量化验收标准并约定质保期。',
      '第三道（金额）：30 万是损失 10 万的 300%，超过 130% 参考线可请求调减。',
      '第四道（合规）：个人信息出境——补签数据处理与出境合规条款。',
    ],
    question: '四道闸门中，哪一道对应“违约金过分高于损失可请求调减”的规则？',
    answer: '第三道（金额）。实际损失 10 万 × 130% = 13 万，约定 30 万是损失的 300%，明显过分高于损失，违约方可请求法院或仲裁机构适当减少。',
    operation: '等待或点击 90 秒计时器开始；在每张卡片中点选一个答案，选对解锁下一道，选错可重选；全部通过出现通关横幅；点「重新闯关」或按 R 重开；点击「继续：课堂小结」进入第 30 页。',
    transition: '四道闸门全部通过！最后一页，我们把整门课的要点收进一页小结。',
  });
  return p;
}

// ================================================================ 30 课堂小结

function buildSummary(): Page {
  const p = page('contract-summary', '课堂小结：把风险挡在签字之前', DARK_BG);

  const halo = shape('ellipse', { id: 'p30-halo', x: 1420, y: 10, width: 500, height: 500, fill: { type: 'solid', color: C.pink, opacity: 0.12 } });
  const deco = icon({ id: 'p30-deco', x: 1700, y: 160, width: 80, height: 80, icon: 'sparkles', color: C.gold, strokeWidth: 1.8 });

  const kicker = t({
    id: 'p30-kicker',
    x: 120,
    y: 62,
    width: 900,
    height: 40,
    text: 'COURSE SUMMARY · 课堂小结',
    style: { fontSize: 22, fontWeight: 600, color: C.pink, letterSpacing: 4, valign: 'middle' },
  });
  const num = pn('p30-num', 30, C.onDarkMuted);
  const title = t({
    id: 'p30-title',
    x: 120,
    y: 104,
    width: 1380,
    height: 78,
    text: '课堂小结：把风险挡在签字之前',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p30-sub',
    x: 120,
    y: 184,
    width: 1560,
    height: 38,
    text: '六站学习收束为四张总结卡、三句口诀与一张行动清单；带着它，去审你的下一份合同。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' },
  });

  // 四张总结卡
  const sumCards = [
    { icon: 'search', accent: C.pink, title: '① 查主体', body: '核对营业执照、授权委托书与履约能力，签约人必须有授权。' },
    { icon: 'file', accent: C.gold, title: '② 审条款', body: '必备条款逐项填全，重点盯验收、违约、知识产权与争议管辖。' },
    { icon: 'chartBar', accent: '#A5B4FC', title: '③ 算金额', body: '违约金超过损失 30% 可请求调减，赔偿上限常设 10%–30%。' },
    { icon: 'shield', accent: '#86EFAC', title: '④ 守合规', body: '个人信息先同意再收集，数据出境走评估备案，成果归属写清。' },
  ];
  const sumCardNodes: SceneNode[] = sumCards.map((spec, i) =>
    group(
      [
        shape('roundRect', { id: `p30-card-${i + 1}-bg`, x: 0, y: 0, width: 390, height: 236, radius: 24, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
        icon({ id: `p30-card-${i + 1}-icon`, x: 24, y: 22, width: 58, height: 58, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#4A44A0' }, radius: 16 }),
        t({ id: `p30-card-${i + 1}-num`, x: 280, y: 20, width: 86, height: 56, text: `0${i + 1}`, opacity: 0.6, style: { fontFamily: SERIF_FONT, fontSize: 44, fontWeight: 900, color: spec.accent, align: 'right', valign: 'middle' } }),
        t({ id: `p30-card-${i + 1}-title`, x: 24, y: 94, width: 342, height: 42, text: spec.title, style: { fontSize: 26, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
        t({ id: `p30-card-${i + 1}-body`, x: 24, y: 142, width: 342, height: 84, text: spec.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true } }),
      ],
      { id: `p30-card-${i + 1}`, x: 120 + i * 420, y: 244, width: 390, height: 236 },
    ),
  );

  // 中排：三句口诀 + 行动清单
  const mantra = group(
    [
      shape('roundRect', { id: 'p30-mantra-bg', x: 0, y: 0, width: 780, height: 200, radius: 24, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.pink, width: 2 }, shadow: darkShadow }),
      icon({ id: 'p30-mantra-icon', x: 24, y: 18, width: 44, height: 44, icon: 'sparkles', color: C.pink, strokeWidth: 2.1 }),
      t({ id: 'p30-mantra-title', x: 80, y: 16, width: 660, height: 46, text: '三句口诀，签字前默念一遍', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'p30-mantra-body', x: 28, y: 68, width: 724, height: 118, text: '① 主体不清不签，授权不明不签；\n② 验收无标准不签，违约无上限不签；\n③ 让步无条件不签，留痕不完整不签。', style: { fontSize: 21, fontWeight: 600, color: C.gold, lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'p30-mantra', x: 120, y: 500, width: 780, height: 200 },
  );
  const action = group(
    [
      shape('roundRect', { id: 'p30-action-bg', x: 0, y: 0, width: 870, height: 200, radius: 24, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
      icon({ id: 'p30-action-icon', x: 24, y: 18, width: 44, height: 44, icon: 'list', color: C.pinkLine, strokeWidth: 2.1 }),
      t({ id: 'p30-action-title', x: 80, y: 16, width: 760, height: 46, text: '行动清单：下一份合同这样审', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'p30-action-body', x: 28, y: 68, width: 814, height: 118, text: '□ 建一份自己的行业合同模板库　　□ 签字前对照 6 项清单逐项打勾\n□ 重要合同坚持三方会签与留痕　□ 遇到疑难条款先问法务再落笔', style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.9, wrap: true } }),
    ],
    { id: 'p30-action', x: 930, y: 500, width: 870, height: 200 },
  );

  // 下排左：完成度进度条
  const courseProgress = progress({
    id: 'p30-progress',
    name: '课程完成度进度条',
    x: 28,
    y: 78,
    width: 724,
    height: 28,
    value: 100,
    orientation: 'horizontal',
    trackColor: '#24205E',
    fillColor: C.pink,
    fillColor2: C.indigo,
    radius: 14,
    showLabel: true,
    labelColor: '#FFFFFF',
    fontSize: 16,
    labelPosition: 'inside',
  });
  const progressBlock = group(
    [
      shape('roundRect', { id: 'p30-progress-bg', x: 0, y: 0, width: 780, height: 180, radius: 22, fill: { type: 'solid', color: C.darkCardSoft }, stroke: { color: C.darkLine, width: 2 } }),
      icon({ id: 'p30-progress-icon', x: 24, y: 18, width: 44, height: 44, icon: 'trophy', color: C.gold, strokeWidth: 2.1 }),
      t({ id: 'p30-progress-title', x: 80, y: 16, width: 460, height: 46, text: '课程完成度 · 30 / 30 页', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'p30-progress-pct', x: 540, y: 16, width: 212, height: 46, text: '全部完成 100%', style: { fontSize: 20, fontWeight: 700, color: C.pinkLine, align: 'right', valign: 'middle' } }),
      courseProgress,
      t({ id: 'p30-progress-note', x: 28, y: 122, width: 724, height: 44, text: '你已完成 30 页、6 个关卡与 7 道计分题——到结算页领取徽章与风险雷达报告。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: true } }),
    ],
    { id: 'p30-progress-block', x: 120, y: 720, width: 780, height: 180 },
  );

  // 下排右：操作按钮
  const restartBtn = mkBtn({ id: 'p30-restart', label: '重新开始', x: 930, y: 720, width: 210, height: 60, kind: 'accent', icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const coverBtn = mkBtn({ id: 'p30-cover', label: '回到封面', x: 1160, y: 720, width: 190, height: 60, kind: 'dark', icon: 'home', iconPosition: 'left', fontSize: 20, hoverEffect: 'glow' });
  const celebrateBtn = mkBtn({ id: 'p30-celebrate', label: '再撒一次彩带', x: 1370, y: 720, width: 230, height: 60, kind: 'dark', icon: 'sparkles', iconPosition: 'left', fontSize: 20, hoverEffect: 'glow' });
  const likeBtn = mkBtn({ id: 'p30-like', label: '点个赞', x: 1620, y: 720, width: 180, height: 60, kind: 'dark', icon: 'heart', iconPosition: 'left', fontSize: 20, hoverEffect: 'glow' });
  const heartPop = icon({ id: 'p30-heart', x: 1756, y: 654, width: 44, height: 44, icon: 'heart', color: C.pink, strokeWidth: 2.2, background: { type: 'solid', color: C.pinkSoft }, radius: 22, visible: false });
  const likeCount = t({
    id: 'p30-like-count',
    x: 1600,
    y: 786,
    width: 200,
    height: 34,
    text: '已收到 {{contract_likes}} 个赞',
    style: { fontSize: 17, fontWeight: 600, color: C.pinkLine, align: 'center', valign: 'middle' },
  });
  const bottomHint = t({
    id: 'p30-bottom-hint',
    x: 930,
    y: 836,
    width: 870,
    height: 40,
    text: '徽章、得分与错题回顾可在结算页查看；点「重新开始」可重玩整门课。',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle' },
  });

  // 庆祝粒子特效（进入页面自动触发一次，可点按钮再次触发）
  const confetti = effect({
    id: 'p30-confetti',
    name: '课堂小结彩带特效',
    x: 60,
    y: 40,
    width: 1800,
    height: 880,
    kind: 'confetti',
    colors: [C.pink, C.indigo, C.gold, C.ok, '#FFFFFF'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const sparkles = effect({
    id: 'p30-sparkles',
    name: '课堂小结星光特效',
    x: 60,
    y: 40,
    width: 1800,
    height: 820,
    kind: 'sparkles',
    colors: [C.gold, C.pinkLine, '#FFFFFF'],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const footer = darkFt('p30-footer', 30, '课堂小结');

  add(
    p,
    halo,
    deco,
    kicker,
    num,
    title,
    sub,
    ...sumCardNodes,
    mantra,
    action,
    progressBlock,
    restartBtn,
    coverBtn,
    celebrateBtn,
    likeBtn,
    heartPop,
    likeCount,
    bottomHint,
    confetti,
    sparkles,
    footer,
  );

  interact(restartBtn, 'click', [act.audio('contract-asset-click', false), act.restart()]);
  interact(coverBtn, 'click', [act.audio('contract-asset-click', false), act.first()]);
  interact(celebrateBtn, 'click', [
    act.audio('contract-asset-success', false),
    act.hide('p30-confetti', 'none'),
    act.wait(80),
    act.show('p30-confetti', 'none'),
    act.show('p30-sparkles', 'none'),
  ]);
  interact(likeBtn, 'click', [
    act.audio('contract-asset-click', false),
    act.addVar('contract_likes', '1'),
    act.hide('p30-heart', 'none'),
    act.wait(60),
    act.show('p30-heart', 'pop'),
  ]);
  [restartBtn, coverBtn, celebrateBtn, likeBtn].forEach((b) => animate(b, 'pop', { trigger: 'click', duration: 300 }));

  interact(p, 'pageEnter', [act.setVar('contract_likes', '0'), act.show('p30-confetti', 'none'), act.show('p30-sparkles', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 50 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 640 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  sumCardNodes.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 220 + i * 70, duration: 520 }));
  animate(mantra, 'slideInLeft', { startMode: 'delay', delay: 380, duration: 560 });
  animate(action, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(progressBlock, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(courseProgress, 'barFill', { startMode: 'delay', delay: 640, duration: 900 });
  animate(restartBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(coverBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(celebrateBtn, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(likeBtn, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(likeCount, 'fadeIn', { startMode: 'delay', delay: 730 });
  animate(bottomHint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 6400 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    opening: false,
    script: '同学们，30 页的合同审查之旅到这里就结束了。请跟我一起看小结：第一排四张卡——① 查主体：核对营业执照、授权委托书与履约能力；② 审条款：必备条款逐项填全，重点盯验收、违约、知识产权与争议管辖；③ 算金额：违约金超过损失 30% 可请求调减，赔偿上限常设 10%–30%；④ 守合规：个人信息先同意再收集，数据出境走评估备案，成果归属写清。中间左边是三句口诀：主体不清不签、授权不明不签；验收无标准不签、违约无上限不签；让步无条件不签、留痕不完整不签。右边是行动清单：建模板库、对清单打勾、三方会签、疑难先问法务。下方进度条显示已完成 100%。最后，可以点「点个赞」为这节课点个赞，点「再撒一次彩带」庆祝，或点「重新开始」重玩整门课。',
    goal: '把 30 页内容收束为“查主体、审条款、算金额、守合规”四张总结卡、三句口诀与一张行动清单，并完成课程结算与庆祝。',
    points: [
      '四张总结卡：查主体、审条款、算金额、守合规。',
      '三句口诀：主体不清/授权不明不签；验收无标准/违约无上限不签；让步无条件/留痕不完整不签。',
      '行动清单：建模板库、对 6 项清单打勾、三方会签留痕、疑难先问法务。',
      '课程完成度 100%（30 / 30 页）；可点「重新开始」「回到封面」「再撒一次彩带」「点个赞」。',
    ],
    question: '学完这门课，你打算把哪一条审查习惯带回自己的工作或学习里？',
    answer: '开放题。引导学生说出可执行的习惯，例如：签字前一定先看对方营业执照与授权文件；付款条款必须写清节点与逾期违约金；重要合同按 6 项清单逐项打勾；让步一定要换回条件并写进修订稿。',
    operation: '查看四张总结卡、口诀与行动清单；点「点个赞」计数 +1；点「再撒一次彩带」重放彩带与星光；点「回到封面」回到第 1 页；点「重新开始」重玩整门课；按 F 切换全屏。',
    transition: '全课结束：把今天的四张卡、三句口诀和一张清单带在身边，把风险挡在每一次签字之前。',
  });
  return p;
}

// ================================================================ 模板装配与游戏化后处理

/**
 * 创建「合同风险审查：签字前的关键一关」内置模板项目。
 * 30 页、1920×1080；6 个章节；21 种节点类型；7 道计分题 + 1 道练习投票 + 9 个互动玩法。
 */
export function createContractReviewTemplate(): Project {
  const pages: Page[] = [
    buildCover(),
    buildChapter1(),
    buildOverview(),
    buildSubject(),
    buildChapter2(),
    buildClauses(),
    buildDashboard(),
    buildSortGame(),
    buildFlipGame(),
    buildWhackGame(),
    buildOrderGame(),
    buildFinder(),
    buildTerms(),
    buildChapter3(),
    buildScenario(),
    buildVote(),
    buildMatch(),
    buildNegotiate(),
    buildChapter4(),
    buildPenalty(),
    buildChecklist(),
    buildCompliance(),
    buildQuizFire(),
    buildChapter5(),
    buildIndustry(),
    buildTemplate(),
    buildRadar(),
    buildChapter6(),
    buildGate(),
    buildSummary(),
  ];

  const assets: Asset[] = [
    svgAsset({ id: 'contract-asset-hero', name: '合同审查主视觉插画.svg', svg: HERO_SVG, width: 800, height: 600 }),
    svgAsset({ id: 'contract-asset-shield', name: '合同审查三道防线示意图.svg', svg: SHIELD_SVG, width: 800, height: 420 }),
    chimeAsset({ id: 'contract-asset-chime', name: '合同审查提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'contract-asset-success', name: '合同审查成功音.wav', variant: 'success' }),
    chimeAsset({ id: 'contract-asset-alert', name: '合同审查警示音.wav', variant: 'alert' }),
    chimeAsset({ id: 'contract-asset-click', name: '合同审查点击音.wav', variant: 'click' }),
  ];

  const variables = vars(
    ['contract_sound', 'off'],
    ['contract_step', '0'],
    ['contract_subject_quiz', ''],
    ['contract_sort_round', '0'],
    ['contract_sort_score', '0'],
    ['contract_sort_tip', ''],
    ['contract_flip_1', '0'],
    ['contract_flip_2', '0'],
    ['contract_flip_3', '0'],
    ['contract_flip_4', '0'],
    ['contract_flip_5', '0'],
    ['contract_flip_6', '0'],
    ['contract_flip_count', '0'],
    ['contract_whack_hits', '0'],
    ['contract_flow_done', '0'],
    ['contract_flow_tip', ''],
    ['contract_finder_quiz', ''],
    ['contract_terms_match', ''],
    ['contract_scene', ''],
    ['contract_scene_end', ''],
    ['contract_vote_price', '0'],
    ['contract_vote_pay', '0'],
    ['contract_vote_penalty', '0'],
    ['contract_vote_ip', '0'],
    ['contract_vote_choice', ''],
    ['contract_match', ''],
    ['contract_nego_step', '0'],
    ['contract_concede', '20'],
    ['contract_penalty_pct', '15'],
    ['contract_penalty_blank', ''],
    ['contract_chk_1', '0'],
    ['contract_chk_2', '0'],
    ['contract_chk_3', '0'],
    ['contract_chk_4', '0'],
    ['contract_chk_5', '0'],
    ['contract_chk_6', '0'],
    ['contract_chk_count', '0'],
    ['contract_chk_tip', ''],
    ['contract_compliance_quiz', ''],
    ['contract_fire_1', ''],
    ['contract_fire_2', ''],
    ['contract_fire_3', ''],
    ['contract_fire_4', ''],
    ['contract_fire_correct', '0'],
    ['contract_fire_answered', '0'],
    ['contract_industry_pick', ''],
    ['contract_template_sort', ''],
    ['contract_radar_poll', ''],
    ['contract_gate_passed', '0'],
    ['contract_gate_tip', ''],
    ['contract_likes', '0'],
  );

  const project = makeProject({
    name: '合同风险审查：签字前的关键一关',
    description:
      '30 页商业法务互动实战课：以“签字前的关键一关”为主线，走过审查地图、条款攻防、情景谈判、量化与合规、行业模板、实战验收六站，通过分拣、翻牌、打地鼠、连点、投票、60 秒快问快答与限时闯关等玩法，学会查主体、审条款、算违约金、谈底线与守合规。全课约 60 分钟，含 7 道计分题、1 道练习投票与 9 个互动玩法。',
    templateId: 'contract-review',
    pages,
    assets,
    variables,
  });

  applyTemplateGameFeel(project, {
    theme: 'calm',
    game: {
      theme: {
        preset: 'calm',
        accent: '#312E81',
        accent2: '#F472B6',
        surface: '#FEFCFF',
        text: '#17153A',
        radius: 16,
        hudStyle: 'card',
        motionIntensity: 1,
      },
    },
    badges: [
      badge('contract-badge-subject', '主体核验员', '连续 2 题首次作答正确', 'users', { kind: 'firstTryStreak', count: 2 }),
      badge('contract-badge-clause', '条款猎手', '答错后在本题重试答对', 'search', { kind: 'retryRecovery', count: 1 }),
      badge('contract-badge-score', '风险精算师', '累计表现分达到 320', 'chartBar', { kind: 'scoreAtLeast', points: 320 }),
      badge('contract-badge-level', '进阶审查官', '经验等级达到 Lv.2', 'graduationCap', { kind: 'levelAtLeast', level: 2 }),
      badge('contract-badge-eye', '火眼金睛', '3 题以上首答正确率 80%', 'eye', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('contract-badge-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('contract-badge-nohint', '零提示通关', '4 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('contract-badge-cert', '签字前把关人', '完成全部必答题', 'shield', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-contract-1', '审查地图', 'contract-goals'),
      pathNode('lp-contract-2', '主体核验', 'contract-subject'),
      pathNode('lp-contract-3', '条款攻防', 'contract-clauses'),
      pathNode('lp-contract-4', '风险实战', 'contract-whack'),
      pathNode('lp-contract-5', '情景谈判', 'contract-scenario'),
      pathNode('lp-contract-6', '行业模板', 'contract-industry'),
      pathNode('lp-contract-7', '课堂小结', 'contract-summary'),
    ],
    chapters: {
      'contract-goals': { index: '01', total: '06', title: '审查地图', subtitle: '明确目标，认识合同审查全景' },
      'contract-ch2': { index: '02', total: '06', title: '条款攻防', subtitle: '认全必备条款，盯紧风险条款' },
      'contract-ch3': { index: '03', total: '06', title: '情景谈判', subtitle: '在真实场景里练习取舍与改写' },
      'contract-ch4': { index: '04', total: '06', title: '量化与合规', subtitle: '算清违约金，守住数据与知识产权' },
      'contract-ch5': { index: '05', total: '06', title: '行业模板', subtitle: '找到各行业最常用的合同模板' },
      'contract-ch6': { index: '06', total: '06', title: '实战验收', subtitle: '限时闯关与课堂小结' },
    },
    transitions: {
      'contract-overview': 'slideLeft',
      'contract-subject': 'slideUp',
      'contract-clauses': 'zoom',
      'contract-dashboard': 'wipe',
      'contract-sortgame': 'flip',
      'contract-flipgame': 'circle',
      'contract-whack': 'zoom',
      'contract-order': 'push',
      'contract-finder': 'blinds',
      'contract-terms': 'slideRight',
      'contract-scenario': 'slideDown',
      'contract-vote': 'cube',
      'contract-match': 'slideLeft',
      'contract-negotiate': 'slideUp',
      'contract-penalty': 'slideRight',
      'contract-checklist': 'zoom',
      'contract-compliance': 'wipe',
      'contract-quizfire': 'flip',
      'contract-industry': 'cube',
      'contract-template': 'push',
      'contract-radar': 'circle',
      'contract-gate': 'slideLeft',
    },
    goalCard: {
      title: '目标：独立完成一份合同的签字前审查',
      points: ['查清主体资格与签约授权', '识别 5 类高危条款并会改写', '算清违约金、守住合规底线'],
      minutes: 60,
      rewardPreview: '合同审查官认证徽章与风险雷达报告',
    },
    hook: { text: '签字之前，你最怕漏掉哪一处风险？', x: 148, y: 836, width: 760, height: 54, fill: '#FDE68A', color: '#1E1B4B' },
    practice: ['p27-poll'],
    hints: {
      'p4-quiz': [
        '题目问“签字前最应该先做什么”，关注能证明签约权限的正式文件。',
        '名片和聊天记录不能证明签约权限，口头承诺也不算数。',
        '选择带有“授权委托书”并核对“权限与期限”的选项。',
      ],
      'p12-quiz': [
        '要同时解决“验收标准模糊”和“账期过长”两个问题。',
        '验收要有客观标准，付款要分节点而不是一次付清。',
        '找同时包含“量化验收”和“分三期付款”的选项。',
      ],
      'p13-match': [
        '先找出“缔约过失责任”和“不安抗辩权”这两个最易混的术语。',
        '抓住关键词：“未成立也赔”“暂停履行”“预先拟定”“不能预见”。',
        '“违约金过分高于损失”对应“超过损失 30% 可请求调减”。',
      ],
      'p17-match': [
        '每条风险条款先问自己：它涉及责任范围、期限还是权利归属？',
        '“背靠背”是付款条件，“满意验收”是标准，“知识产权归甲方”是归属。',
        '“不设上限”对应“设置赔偿上限”，“随时解除”对应“限定解除条件”。',
      ],
      'p20-blank': [
        '第 1 空：15 ÷ 10 = 1.5，换算成百分数是多少？',
        '第 2 空：130% 就是 1.3 倍，10 万 × 1.3 等于多少？',
        '只填数字：第 1 空是 150，第 2 空是 13。',
      ],
      'p22-quiz': [
        '合同没约定源码归属与许可范围，既要保障甲方长期使用，也要尊重乙方积累。',
        'A 要求乙方完全不能复用，C、D 让甲方权益没有保障。',
        '选择“定制成果归甲方 + 既有组件授权使用”的选项。',
      ],
      'p26-sort': [
        '想想签合同之前的第一步：一定先有“模板”才能填要素。',
        '顺序是：选模板 → 填要素 → 改条款 → 会签审 → 定稿签。',
        '最上面应是“① 选模板”，最下面应是“⑤ 定稿签”。',
      ],
    },
  });

  return project;
}
