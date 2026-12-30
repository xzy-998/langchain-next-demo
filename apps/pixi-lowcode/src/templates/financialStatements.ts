/**
 * 内置模板：读懂财务报表：三大报表与财务指标
 * 商业财务素养互动课件（30 页 · 约 60 分钟 · 1920×1080）
 *
 * 视觉语言：审计底稿 / 账簿封面 —— 以 #0B3B2E 墨绿账面为底、#F4B740 黄铜金作印，
 * 米白账纸承托内容；衬线大标题与数字、细金线账簿格、印章圆环与「结论—证据—建议」的汇报语气。
 * 页面结构（6 个章节、30 页）：
 *   01 封面 → 02 学习目标（第 01 章）→ 03 财报全景 → 04 勾稽关系 → 05 会计恒等式实验室
 *   → 06 第 02 章 利润表 → 07 利润阶梯闯关 → 08 毛利与净利率测算 → 09 利润表科目归类与分层
 *   → 10 第 03 章 资产负债表 → 11 资产负债表快照 → 12 资产与负债归类 → 13 流动比率实验室 → 14 财务术语记忆翻牌
 *   → 15 第 04 章 现金流量表 → 16 三类现金流 → 17 现金流归类 → 18 情景决策 → 19 现金流限时抢答
 *   → 20 第 05 章 财务指标 → 21 指标仪表盘 → 22 杜邦分析 → 23 比率快问快答 → 24 打地鼠算术
 *   → 25 第 06 章 综合实战 → 26 案例公司体检 → 27 情景诊断开药方 → 28 结业挑战 → 29 商业汇报与投票 → 30 课堂小结
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  Asset,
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

// ================================================================ 视觉常量

/** 模板配色：墨绿账面、黄铜金、米白账纸、朱砂印与青瓷绿 */
const C = {
  pine: '#0B3B2E',
  pineDeep: '#052A21',
  pineMid: '#10493A',
  pineSoft: '#1A5C49',
  pineLine: '#2B6A55',
  gold: '#F4B740',
  goldLight: '#FFD574',
  goldDeep: '#B07C12',
  goldInk: '#6B4A07',
  kicker: '#8A6208',
  goldPale: '#FBF0D2',
  goldLine: '#E7C87E',
  paper: '#F5EFE0',
  paper2: '#EDE5D0',
  cream: '#FCFAF2',
  rule: '#E0D5B8',
  ruleDark: '#C9BA95',
  ink: '#16241E',
  body: '#41524A',
  muted: '#7C8880',
  mint: '#2E9C7E',
  mintDeep: '#1C7A60',
  mintPale: '#E0F1EA',
  mintLine: '#B7DCCE',
  red: '#C2452D',
  redDeep: '#9A3220',
  redPale: '#FAE8E1',
  blue: '#2B5F7D',
  bluePale: '#E3EDF3',
  onDark: '#F8F3E2',
  onDarkSoft: '#CBDCD1',
  onDarkMuted: '#9CB8A9',
  darkCard: '#114B3B',
  darkCard2: '#0D4033',
  darkLine: '#2A6551',
} as const;

/** 内容页卡片投影（暖褐柔影，贴合账纸质感） */
const cardShadow = { enabled: true, color: '#3B2F14', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.12 };
/** 深色页面卡片投影 */
const darkShadow = { enabled: true, color: '#021B14', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.36 };

// ================================================================ 本地通用助手

/** 两位补零：用于页码与序号 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 右上角页码角标（统一 NN / 30） */
function pageNumBadge(id: string, n: number, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码角标 ${pad2(n)} / 30`,
    x: 1620,
    y: 96,
    width: 180,
    height: 36,
    text: `${pad2(n)} / 30`,
    style: { fontFamily: SERIF_FONT, fontSize: 22, fontWeight: 700, color, align: 'right', valign: 'middle', letterSpacing: 2 },
  });
}

/** 内容页栏目眉标（左侧，y≈94） */
function kickerText(id: string, text: string, color: string = C.kicker): TextNode {
  return t({
    id,
    name: `栏目眉标 · ${text}`,
    x: 120,
    y: 94,
    width: 1120,
    height: 40,
    text,
    style: { fontSize: 21, fontWeight: 700, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 章节页眉标（深色底、黄铜金字母间距，与内容页眉标同一行高） */
function chapterKicker(id: string, text: string): TextNode {
  return t({
    id,
    name: `章节眉标 · ${text}`,
    x: 120,
    y: 96,
    width: 1100,
    height: 40,
    text,
    style: { fontSize: 23, fontWeight: 700, color: C.gold, letterSpacing: 5, valign: 'middle' },
  });
}

/** 内容页页脚（居中，y≈1002） */
function footerText(id: string, n: number, label: string, dark = false): TextNode {
  return t({
    id,
    name: `页脚 · ${label}`,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `读懂财务报表：三大报表与财务指标 · ${pad2(n)} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 500, color: dark ? C.onDarkMuted : C.muted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 内容页主标题（衬线、墨绿） */
function headingText(id: string, text: string, opts: { y?: number; size?: number; width?: number; color?: string } = {}): TextNode {
  const size = opts.size ?? 54;
  return t({
    id,
    name: `标题 · ${text}`,
    x: 119,
    y: opts.y ?? 134,
    width: opts.width ?? 1500,
    height: Math.round(size * 1.5),
    text,
    style: { fontFamily: SERIF_FONT, fontSize: size, fontWeight: 800, color: opts.color ?? C.pine, lineHeight: 1.22 },
  });
}

/** 内容页导语（标题下方一行） */
function leadText(id: string, text: string, opts: { y?: number; width?: number; color?: string; size?: number } = {}): TextNode {
  return t({
    id,
    name: `导语 · ${text.slice(0, 12)}`,
    x: 121,
    y: opts.y ?? 220,
    width: opts.width ?? 1580,
    height: 38,
    text,
    style: { fontSize: opts.size ?? 22, fontWeight: 400, color: opts.color ?? C.body, valign: 'middle' },
  });
}

interface BtnSpec {
  id: string;
  name?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPos?: 'left' | 'right';
  fontSize?: number;
}

/** 墨绿主按钮（黄铜金字，悬停上浮） */
function pineBtn(s: BtnSpec): ButtonNode {
  const h = s.height ?? 60;
  return btn({
    id: s.id,
    name: s.name ?? `按钮 · ${s.label}`,
    x: s.x,
    y: s.y,
    width: s.width,
    height: h,
    label: s.label,
    icon: s.icon ?? 'arrowRight',
    iconPosition: s.iconPos ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.pine,
      hoverBackground: '#155A47',
      textColor: C.onDark,
      fontSize: s.fontSize ?? 25,
      fontWeight: 700,
      radius: Math.round(h / 2),
      borderColor: C.pine,
      paddingX: 26,
    },
  });
}

/** 黄铜金主操作按钮 */
function goldBtn(s: BtnSpec): ButtonNode {
  const h = s.height ?? 60;
  return btn({
    id: s.id,
    name: s.name ?? `按钮 · ${s.label}`,
    x: s.x,
    y: s.y,
    width: s.width,
    height: h,
    label: s.label,
    icon: s.icon ?? 'arrowRight',
    iconPosition: s.iconPos ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.gold,
      hoverBackground: C.goldLight,
      textColor: C.pineDeep,
      fontSize: s.fontSize ?? 25,
      fontWeight: 700,
      radius: Math.round(h / 2),
      borderColor: C.gold,
      paddingX: 26,
    },
  });
}

/** 账纸轻按钮（米白底、账线描边） */
function ghostBtn(s: BtnSpec): ButtonNode {
  const h = s.height ?? 56;
  return btn({
    id: s.id,
    name: s.name ?? `按钮 · ${s.label}`,
    x: s.x,
    y: s.y,
    width: s.width,
    height: h,
    label: s.label,
    icon: s.icon ?? '',
    iconPosition: s.iconPos ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cream,
      hoverBackground: '#F0E9D6',
      textColor: C.pine,
      fontSize: s.fontSize ?? 22,
      fontWeight: 600,
      radius: Math.round(h / 2),
      borderColor: C.ruleDark,
      borderWidth: 2,
      paddingX: 20,
    },
  });
}

/** 深色页面的次按钮（深绿底、金线描边） */
function darkGhostBtn(s: BtnSpec): ButtonNode {
  const h = s.height ?? 56;
  return btn({
    id: s.id,
    name: s.name ?? `按钮 · ${s.label}`,
    x: s.x,
    y: s.y,
    width: s.width,
    height: h,
    label: s.label,
    icon: s.icon ?? '',
    iconPosition: s.iconPos ?? 'left',
    hoverEffect: 'glow',
    style: {
      background: C.darkCard,
      hoverBackground: '#1A5F4C',
      textColor: C.onDark,
      fontSize: s.fontSize ?? 22,
      fontWeight: 600,
      radius: Math.round(h / 2),
      borderColor: C.pineLine,
      borderWidth: 2,
      paddingX: 20,
    },
  });
}

/** 按压缩放反馈：手动片段 + pressDown / pressUp 交互 */
function addPress(node: ButtonNode): void {
  const clip = createBlankClip();
  clip.name = `${node.name} · 按压反馈`;
  clip.trigger = 'manual';
  clip.startMode = 'delay';
  clip.delay = 0;
  clip.duration = 180;
  clip.easing = 'easeOutQuad';
  clip.repeat = 0;
  clip.yoyo = false;
  clip.keyframes = [
    { time: 0, props: { scaleX: 1, scaleY: 1, brightness: 1 } },
    { time: 1, props: { scaleX: 0.95, scaleY: 0.95, brightness: 1.1 } },
  ];
  node.animations.push(clip);
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

/** 点击弹动：为卡片 / 按钮增加 click 触发的 pop 动画 */
function popOnClick(node: SceneNode, name = '点击弹动'): void {
  animate(node, 'pop', { trigger: 'click', duration: 380, name });
}

/** 通用底部导航：上一页 + 继续下一页（含按压缩放） */
function navPair(
  prefix: string,
  nextLabel: string,
  nextPageId: string,
  opts: { y?: number; ctaWidth?: number; ctaX?: number; prevLabel?: string; hidePrev?: boolean } = {},
): { prev: ButtonNode; cta: ButtonNode } {
  const y = opts.y ?? 916;
  const prev = ghostBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: opts.prevLabel ?? '上一页',
    x: 120,
    y,
    width: 152,
    height: 56,
    icon: 'arrowLeft',
    iconPos: 'left',
    fontSize: 21,
  });
  interact(prev, 'click', [act.prev()]);
  addPress(prev);
  const cta = pineBtn({
    id: `${prefix}-cta`,
    name: `继续：${nextLabel}按钮`,
    label: nextLabel,
    x: opts.ctaX ?? 286,
    y,
    width: opts.ctaWidth ?? 360,
    height: 56,
    icon: 'arrowRight',
    iconPos: 'right',
    fontSize: 22,
  });
  interact(cta, 'click', [act.goto(nextPageId)]);
  addPress(cta);
  return { prev, cta };
}

/** 初始隐藏的结果横幅（图标 + 标题 + 正文），用于过关 / 反馈弹出 */
function bannerGroup(input: {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  iconName: string;
  accent: string;
  bg: string;
  stroke: string;
  title: string;
  body: string;
  titleColor: string;
  bodyColor: string;
  titleSize?: number;
  bodySize?: number;
}): GroupNode {
  const titleH = 36;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: `${input.name}底板`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 22,
        fill: { type: 'solid', color: input.bg },
        stroke: { color: input.stroke, width: 2.5 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: `${input.name}图标`,
        x: 20,
        y: Math.round(input.height / 2) - 23,
        width: 46,
        height: 46,
        icon: input.iconName,
        color: input.accent,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 13,
      }),
      t({
        id: `${input.id}-title`,
        name: `${input.name}标题`,
        x: 82,
        y: 12,
        width: input.width - 104,
        height: titleH,
        text: input.title,
        style: { fontSize: input.titleSize ?? 24, fontWeight: 700, color: input.titleColor, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `${input.id}-body`,
        name: `${input.name}正文`,
        x: 82,
        y: 12 + titleH - 2,
        width: input.width - 104,
        height: input.height - titleH - 16,
        text: input.body,
        style: { fontSize: input.bodySize ?? 17.5, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 暖色提示便签（图标 + 标题 + 正文），用于页面内的知识点补充 */
function noteStrip(input: {
  id: string; name?: string; x: number; y: number; width: number; height: number;
  iconName: string; accent?: string; tint?: string; bg?: string; stroke?: string;
  title: string; body: string; titleColor?: string; bodyColor?: string; titleSize?: number; bodySize?: number; visible?: boolean;
}): GroupNode {
  const accent = input.accent ?? C.goldDeep;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: `${input.name ?? '提示便签'}底板`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 22,
        fill: { type: 'solid', color: input.bg ?? C.goldPale },
        stroke: { color: input.stroke ?? C.goldLine, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: `${input.name ?? '提示便签'}图标`,
        x: 22,
        y: 20,
        width: 44,
        height: 44,
        icon: input.iconName,
        color: accent,
        strokeWidth: 2.2,
        background: { type: 'solid', color: input.tint ?? '#FBE7BC' },
        radius: 13,
      }),
      t({
        id: `${input.id}-title`,
        name: `${input.name ?? '提示便签'}标题`,
        x: 82,
        y: 16,
        width: input.width - 104,
        height: 36,
        text: input.title,
        style: { fontSize: input.titleSize ?? 23, fontWeight: 700, color: input.titleColor ?? C.goldInk, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`,
        name: `${input.name ?? '提示便签'}正文`,
        x: 82,
        y: 54,
        width: input.width - 104,
        height: input.height - 64,
        text: input.body,
        style: { fontSize: input.bodySize ?? 18.5, fontWeight: 400, color: input.bodyColor ?? '#56431D', lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: input.id, name: input.name ?? '提示便签', x: input.x, y: input.y, width: input.width, height: input.height, visible: input.visible ?? true },
  );
}

// ================================================================ 原创 SVG 图示（内嵌素材）

/** 封面主视觉：环形「审计印章」+ 三表卡片 + 金币与增长柱（640×640） */
const FIN_HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640">
  <defs>
    <radialGradient id="fhGlow" cx="50%" cy="46%" r="56%">
      <stop offset="0" stop-color="#F4B740" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#F4B740" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fhCard" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FDFBF4"/>
      <stop offset="1" stop-color="#EFE6CC"/>
    </linearGradient>
    <linearGradient id="fhGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFD574"/>
      <stop offset="1" stop-color="#E0A22C"/>
    </linearGradient>
    <marker id="fhArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#F4B740"/></marker>
  </defs>
  <circle cx="320" cy="320" r="304" fill="url(#fhGlow)"/>
  <circle cx="320" cy="320" r="284" fill="none" stroke="#F4B740" stroke-width="2.4" stroke-opacity="0.6" stroke-dasharray="3 11"/>
  <circle cx="320" cy="320" r="252" fill="none" stroke="#F4B740" stroke-width="1.2" stroke-opacity="0.32"/>
  <g stroke="#F4B740" stroke-width="2" stroke-opacity="0.52" stroke-linecap="round">
    <line x1="320" y1="30" x2="320" y2="48"/><line x1="320" y1="592" x2="320" y2="610"/>
    <line x1="30" y1="320" x2="48" y2="320"/><line x1="592" y1="320" x2="610" y2="320"/>
    <line x1="115" y1="115" x2="128" y2="128"/><line x1="512" y1="512" x2="525" y2="525"/>
    <line x1="525" y1="115" x2="512" y2="128"/><line x1="128" y1="512" x2="115" y2="525"/>
  </g>
  <!-- 三表卡片 -->
  <rect x="190" y="184" width="288" height="352" rx="28" fill="#03221A" opacity="0.42"/>
  <rect x="180" y="170" width="288" height="352" rx="28" fill="url(#fhCard)" stroke="#E6D7AE" stroke-width="2"/>
  <path d="M180 198a28 28 0 0 1 28-28h232a28 28 0 0 1 28 28v44H180z" fill="#0B3B2E"/>
  <text x="206" y="205" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="22" font-weight="800" fill="#FBF3DC">财务报表 · 三表</text>
  <text x="206" y="226" font-family="'Segoe UI',Arial,sans-serif" font-size="10.5" letter-spacing="2.4" fill="#C7D9CE">FINANCIAL STATEMENTS</text>
  <!-- 第 1 行：资产负债表 -->
  <circle cx="214" cy="290" r="20" fill="#DCEBE5"/>
  <rect x="205" y="281" width="18" height="5" rx="2.5" fill="#0B3B2E"/>
  <rect x="205" y="290" width="13" height="5" rx="2.5" fill="#2E9C7E"/>
  <rect x="205" y="299" width="8" height="5" rx="2.5" fill="#B07C12"/>
  <text x="246" y="286" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="18" font-weight="700" fill="#0B3B2E">资产负债表</text>
  <text x="246" y="306" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11.5" fill="#7C8880">资产 = 负债 + 所有者权益</text>
  <rect x="404" y="278" width="44" height="7" rx="3.5" fill="#0B3B2E"/>
  <rect x="404" y="290" width="28" height="7" rx="3.5" fill="#F4B740"/>
  <rect x="404" y="302" width="16" height="7" rx="3.5" fill="#2E9C7E"/>
  <line x1="204" y1="332" x2="448" y2="332" stroke="#E7DCC0" stroke-width="1.4"/>
  <!-- 第 2 行：利润表 -->
  <circle cx="214" cy="372" r="20" fill="#FBF0D2"/>
  <path d="M204 380 L211 371 L218 375 L225 362" fill="none" stroke="#B07C12" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="246" y="368" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="18" font-weight="700" fill="#0B3B2E">利润表</text>
  <text x="246" y="388" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11.5" fill="#7C8880">收入 − 费用 = 利润</text>
  <rect x="404" y="364" width="44" height="6" rx="3" fill="#F4B740"/>
  <rect x="404" y="376" width="32" height="6" rx="3" fill="#E7C87E"/>
  <line x1="204" y1="414" x2="448" y2="414" stroke="#E7DCC0" stroke-width="1.4"/>
  <!-- 第 3 行：现金流量表 -->
  <circle cx="214" cy="454" r="20" fill="#E3EDF3"/>
  <rect x="206" y="449" width="6" height="14" rx="2" fill="#2B5F7D"/>
  <rect x="214" y="443" width="6" height="20" rx="2" fill="#2E9C7E"/>
  <rect x="222" y="453" width="6" height="10" rx="2" fill="#B07C12"/>
  <text x="246" y="450" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="18" font-weight="700" fill="#0B3B2E">现金流量表</text>
  <text x="246" y="470" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11.5" fill="#7C8880">经营 · 投资 · 筹资</text>
  <circle cx="428" cy="454" r="13" fill="none" stroke="#2E9C7E" stroke-width="2.4"/>
  <path d="M422 454 L427 459 L435 449" fill="none" stroke="#2E9C7E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="204" y1="486" x2="448" y2="486" stroke="#E7DCC0" stroke-width="1.4"/>
  <text x="326" y="508" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="12.5" font-weight="700" letter-spacing="2" fill="#8A6208" text-anchor="middle">三表一体 · 勾稽互证</text>
  <!-- 金币 -->
  <circle cx="518" cy="186" r="50" fill="#0B3B2E" stroke="#F4B740" stroke-width="4"/>
  <circle cx="518" cy="186" r="39" fill="none" stroke="#F4B740" stroke-width="1.4" stroke-opacity="0.6"/>
  <text x="518" y="204" font-family="Georgia,'Times New Roman',serif" font-size="52" font-weight="700" fill="#F4B740" text-anchor="middle">¥</text>
  <path d="M 566 118 l 5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z" fill="#F4B740" opacity="0.9"/>
  <path d="M 96 196 l 4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#F4B740" opacity="0.7"/>
  <!-- 增长柱 -->
  <g transform="rotate(-8 100 472)">
    <rect x="44" y="420" width="112" height="104" rx="16" fill="#0E4233" stroke="#2A6551" stroke-width="2"/>
    <text x="100" y="444" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11.5" fill="#9CB8A9" text-anchor="middle" letter-spacing="1">营收增长</text>
    <rect x="62" y="484" width="14" height="22" rx="4" fill="#2E9C7E"/>
    <rect x="84" y="470" width="14" height="36" rx="4" fill="#F4B740"/>
    <rect x="106" y="454" width="14" height="52" rx="4" fill="#FFD574"/>
    <path d="M 124 460 l 10 -10 10 3" fill="none" stroke="#F4B740" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <!-- 环绕箭头 -->
  <path d="M 524 262 C 574 366 548 474 448 522" fill="none" stroke="#F4B740" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 9" marker-end="url(#fhArrow)" opacity="0.72"/>
  <!-- 底部绶带 -->
  <rect x="196" y="548" width="248" height="46" rx="23" fill="url(#fhGold)"/>
  <text x="320" y="577" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="18" font-weight="800" letter-spacing="2" fill="#0B3B2E" text-anchor="middle">三大报表 · 一份真相</text>
</svg>`;

/** 三表联动示意图（第 3 页，720×440） */
const FIN_THREE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 440" width="720" height="440">
  <defs>
    <linearGradient id="ftBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FDFBF4"/>
      <stop offset="1" stop-color="#F1EAD6"/>
    </linearGradient>
    <marker id="ftArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#B07C12"/></marker>
    <marker id="ftArrowMint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2E9C7E"/></marker>
  </defs>
  <rect x="2" y="2" width="716" height="436" rx="26" fill="url(#ftBg)" stroke="#E0D5B8" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="26" y="40" font-size="22" font-weight="800" fill="#0B3B2E">三张报表如何联动</text>
    <text x="26" y="60" font-size="12" fill="#7C8880">分工不同，数字却环环相扣 · 三表联读才看得清一家公司</text>
    <!-- 资产负债表 -->
    <rect x="28" y="82" width="220" height="160" rx="18" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M28 100a18 18 0 0 1 18-18h184a18 18 0 0 1 18 18v24H28z" fill="#0B3B2E"/>
    <text x="46" y="107" font-size="16" font-weight="800" fill="#FBF3DC">资产负债表</text>
    <text x="232" y="106" font-size="10" fill="#B9CFC2" text-anchor="end">时点</text>
    <text x="46" y="142" font-size="12" fill="#41524A">资产</text><text x="232" y="142" font-size="12.5" font-weight="700" fill="#0B3B2E" text-anchor="end">1,000 万</text>
    <text x="46" y="166" font-size="12" fill="#41524A">负债</text><text x="232" y="166" font-size="12.5" font-weight="700" fill="#B07C12" text-anchor="end">600 万</text>
    <text x="46" y="190" font-size="12" fill="#41524A">所有者权益</text><text x="232" y="190" font-size="12.5" font-weight="700" fill="#2E9C7E" text-anchor="end">400 万</text>
    <line x1="44" y1="204" x2="232" y2="204" stroke="#E3D8BB"/>
    <text x="46" y="225" font-size="11.5" font-weight="700" fill="#0B3B2E">资产 = 负债 + 权益</text>
    <!-- 利润表 -->
    <rect x="472" y="82" width="220" height="160" rx="18" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M472 100a18 18 0 0 1 18-18h184a18 18 0 0 1 18 18v24H472z" fill="#14563F"/>
    <text x="490" y="107" font-size="16" font-weight="800" fill="#FBF3DC">利润表</text>
    <text x="676" y="106" font-size="10" fill="#B9CFC2" text-anchor="end">期间</text>
    <text x="490" y="142" font-size="12" fill="#41524A">营业收入</text><text x="676" y="142" font-size="12.5" font-weight="700" fill="#0B3B2E" text-anchor="end">1,000 万</text>
    <text x="490" y="166" font-size="12" fill="#41524A">营业成本</text><text x="676" y="166" font-size="12.5" font-weight="700" fill="#41524A" text-anchor="end">600 万</text>
    <text x="490" y="190" font-size="12" fill="#41524A">净利润</text><text x="676" y="190" font-size="12.5" font-weight="700" fill="#B07C12" text-anchor="end">180 万</text>
    <line x1="488" y1="204" x2="676" y2="204" stroke="#E3D8BB"/>
    <text x="490" y="225" font-size="11.5" font-weight="700" fill="#0B3B2E">收入 − 成本费用 = 利润</text>
    <!-- 现金流量表 -->
    <rect x="230" y="286" width="260" height="144" rx="18" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M230 304a18 18 0 0 1 18-18h224a18 18 0 0 1 18 18v22H230z" fill="#8A6208"/>
    <text x="248" y="309" font-size="15.5" font-weight="800" fill="#FBF3DF">现金流量表</text>
    <text x="474" y="308" font-size="10" fill="#F0E2BC" text-anchor="end">期间</text>
    <text x="248" y="344" font-size="12" fill="#41524A">经营活动现金流净额</text><text x="474" y="344" font-size="12.5" font-weight="700" fill="#1C7A60" text-anchor="end">+160 万</text>
    <text x="248" y="367" font-size="12" fill="#41524A">投资活动现金流净额</text><text x="474" y="367" font-size="12.5" font-weight="700" fill="#C2452D" text-anchor="end">−120 万</text>
    <text x="248" y="390" font-size="12" fill="#41524A">筹资活动现金流净额</text><text x="474" y="390" font-size="12.5" font-weight="700" fill="#2B5F7D" text-anchor="end">+40 万</text>
    <line x1="246" y1="400" x2="474" y2="400" stroke="#E3D8BB"/>
    <text x="248" y="420" font-size="12.5" font-weight="800" fill="#0B3B2E">现金及现金等价物净增加额</text><text x="474" y="420" font-size="13" font-weight="800" fill="#0B3B2E" text-anchor="end">+80 万</text>
    <!-- 箭头与标注：利润表 → 资产负债表 -->
    <path d="M 466 152 L 258 152" fill="none" stroke="#B07C12" stroke-width="2.6" stroke-linecap="round" marker-end="url(#ftArrow)"/>
    <rect x="292" y="136" width="140" height="30" rx="15" fill="#FBF0D2" stroke="#E7C87E" stroke-width="1.4"/>
    <text x="362" y="156" font-size="11.5" font-weight="700" fill="#6B4A07" text-anchor="middle">净利润 → 未分配利润</text>
    <!-- 现金流量表 → 资产负债表 -->
    <path d="M 250 296 C 210 274 176 262 152 246" fill="none" stroke="#2E9C7E" stroke-width="2.6" stroke-linecap="round" marker-end="url(#ftArrowMint)"/>
    <text x="26" y="292" font-size="10.5" font-weight="700" fill="#1C7A60">期末现金及现金等价物</text>
    <text x="26" y="307" font-size="10.5" font-weight="700" fill="#1C7A60">= 资产负债表「货币资金」</text>
    <!-- 利润表 → 现金流量表 -->
    <path d="M 584 246 C 592 298 548 332 496 344" fill="none" stroke="#B07C12" stroke-width="2.6" stroke-linecap="round" marker-end="url(#ftArrow)"/>
    <text x="590" y="300" font-size="10.5" font-weight="700" fill="#6B4A07">净利润 ± 调整项</text>
    <text x="590" y="315" font-size="10.5" font-weight="700" fill="#6B4A07">≈ 经营活动现金流</text>
  </g>
</svg>`;

/** 杜邦分析树（第 22 页，720×420） */
const FIN_DUPONT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 420" width="720" height="420">
  <defs>
    <linearGradient id="fdBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FDFBF4"/>
      <stop offset="1" stop-color="#F0E8D3"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="716" height="416" rx="26" fill="url(#fdBg)" stroke="#E0D5B8" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="24" y="36" font-size="21" font-weight="800" fill="#0B3B2E">杜邦分析：ROE 的三把尺</text>
    <text x="24" y="55" font-size="11.5" fill="#7C8880">净资产收益率 = 净利率 × 总资产周转率 × 权益乘数</text>
    <!-- 连接线 -->
    <path d="M 322 140 L 142 218" fill="none" stroke="#C9BA95" stroke-width="2.2"/>
    <path d="M 360 140 L 360 218" fill="none" stroke="#C9BA95" stroke-width="2.2"/>
    <path d="M 398 140 L 578 218" fill="none" stroke="#C9BA95" stroke-width="2.2"/>
    <!-- 根节点 -->
    <rect x="264" y="78" width="192" height="64" rx="16" fill="#0B3B2E" stroke="#F4B740" stroke-width="2.2"/>
    <text x="360" y="102" font-size="13.5" font-weight="700" fill="#FBF3DC" text-anchor="middle">净资产收益率 ROE</text>
    <text x="360" y="130" font-family="Georgia,'Times New Roman',serif" font-size="24" font-weight="700" fill="#F4B740" text-anchor="middle">45%</text>
    <!-- 乘号 -->
    <circle cx="232" cy="180" r="13" fill="#FBF0D2" stroke="#E7C87E"/>
    <text x="232" y="186" font-size="16" font-weight="800" fill="#B07C12" text-anchor="middle">×</text>
    <circle cx="360" cy="180" r="13" fill="#FBF0D2" stroke="#E7C87E"/>
    <text x="360" y="186" font-size="16" font-weight="800" fill="#B07C12" text-anchor="middle">×</text>
    <circle cx="488" cy="180" r="13" fill="#FBF0D2" stroke="#E7C87E"/>
    <text x="488" y="186" font-size="16" font-weight="800" fill="#B07C12" text-anchor="middle">×</text>
    <!-- 净利率 -->
    <rect x="30" y="222" width="204" height="122" rx="16" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M30 238a16 16 0 0 1 16-16h172a16 16 0 0 1 16 16v16H30z" fill="#1C7A60"/>
    <text x="46" y="246" font-size="13.5" font-weight="800" fill="#FBF3DC">① 净利率</text>
    <text x="132" y="296" font-family="Georgia,'Times New Roman',serif" font-size="34" font-weight="700" fill="#0B3B2E" text-anchor="middle">18%</text>
    <text x="132" y="320" font-size="11" fill="#41524A" text-anchor="middle">净利润 ÷ 营业收入</text>
    <text x="132" y="335" font-size="10.5" fill="#7C8880" text-anchor="middle">看赚钱能力</text>
    <!-- 总资产周转率 -->
    <rect x="258" y="222" width="204" height="122" rx="16" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M258 238a16 16 0 0 1 16-16h172a16 16 0 0 1 16 16v16H258z" fill="#B07C12"/>
    <text x="274" y="246" font-size="13.5" font-weight="800" fill="#FBF3DC">② 总资产周转率</text>
    <text x="360" y="296" font-family="Georgia,'Times New Roman',serif" font-size="34" font-weight="700" fill="#0B3B2E" text-anchor="middle">1.0 次</text>
    <text x="360" y="320" font-size="11" fill="#41524A" text-anchor="middle">营业收入 ÷ 平均总资产</text>
    <text x="360" y="335" font-size="10.5" fill="#7C8880" text-anchor="middle">看资产效率</text>
    <!-- 权益乘数 -->
    <rect x="486" y="222" width="204" height="122" rx="16" fill="#FCFAF2" stroke="#D9CDAE" stroke-width="1.6"/>
    <path d="M486 238a16 16 0 0 1 16-16h172a16 16 0 0 1 16 16v16H486z" fill="#2B5F7D"/>
    <text x="502" y="246" font-size="13.5" font-weight="800" fill="#FBF3DC">③ 权益乘数</text>
    <text x="588" y="296" font-family="Georgia,'Times New Roman',serif" font-size="34" font-weight="700" fill="#0B3B2E" text-anchor="middle">2.5 倍</text>
    <text x="588" y="320" font-size="11" fill="#41524A" text-anchor="middle">总资产 ÷ 所有者权益</text>
    <text x="588" y="335" font-size="10.5" fill="#7C8880" text-anchor="middle">看财务杠杆</text>
    <!-- 底注 -->
    <text x="330" y="374" font-size="12" font-weight="700" fill="#0B3B2E" text-anchor="middle">ROE 45% = 18% × 1.0 次 × 2.5 倍</text>
    <text x="330" y="394" font-size="10.5" fill="#7C8880" text-anchor="middle">示例：净利 180 万、收入 1,000 万、总资产 1,000 万、权益 400 万</text>
  </g>
</svg>`;

// ================================================================ 01 封面

function buildCoverPage(): Page {
  const p = page(
    'fin-cover',
    '封面 · 读懂财务报表',
    { type: 'gradient', color: C.pineDeep, color2: '#13503E', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 账簿格线装饰
  const ledgerLines = group(
    [
      shape('rect', { id: 'fin-cov-grid-v1', name: '账簿竖线 1', x: 0, y: 0, width: 2, height: 1080, fill: { type: 'solid', color: C.gold, opacity: 0.09 } }),
      shape('rect', { id: 'fin-cov-grid-v2', name: '账簿竖线 2', x: 640, y: 0, width: 2, height: 1080, fill: { type: 'solid', color: C.gold, opacity: 0.06 } }),
      shape('rect', { id: 'fin-cov-grid-v3', name: '账簿竖线 3', x: 1280, y: 0, width: 2, height: 1080, fill: { type: 'solid', color: C.gold, opacity: 0.06 } }),
      shape('rect', { id: 'fin-cov-grid-h1', name: '账簿横线 1', x: 0, y: 122, width: 1920, height: 2, fill: { type: 'solid', color: C.gold, opacity: 0.08 } }),
      shape('rect', { id: 'fin-cov-grid-h2', name: '账簿横线 2', x: 0, y: 958, width: 1920, height: 2, fill: { type: 'solid', color: C.gold, opacity: 0.08 } }),
    ],
    { id: 'fin-cov-grid', name: '封面账簿格线装饰', x: 0, y: 0, width: 1920, height: 1080 },
  );

  // 右侧主视觉与循环装饰
  const halo = shape('ellipse', {
    id: 'fin-cov-halo', name: '主视觉光晕', x: 1170, y: 60, width: 680, height: 680,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });
  const hero = img({
    id: 'fin-cov-hero', name: '封面主视觉 · 三表印章', x: 1120, y: 110, width: 690, height: 690,
    assetId: 'fin-asset-hero', fit: 'contain', radius: 0, border: { color: '#FFFFFF', width: 0 },
    alt: '环形审计印章里的三张财务报表卡片：资产负债表、利润表与现金流量表，周围点缀金币与营收增长柱',
  });
  const orbit = icon({
    id: 'fin-cov-orbit', name: '旋转星芒装饰', x: 1672, y: 96, width: 104, height: 104,
    icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.85,
  });

  // 左侧标题区
  const ruleLine = shape('rect', {
    id: 'fin-cov-rule', name: '标题引导线', x: 164, y: 252, width: 56, height: 6, radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const kicker = t({
    id: 'fin-cov-kicker', name: '封面眉标', x: 238, y: 230, width: 660, height: 46, text: '商业财务素养 · 互动汇报课',
    style: { fontSize: 26, fontWeight: 600, color: C.gold, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'fin-cov-title', name: '封面主标题', x: 152, y: 288, width: 1000, height: 196, text: '读懂财务报表',
    style: { fontFamily: SERIF_FONT, fontSize: 148, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.1 },
  });
  const sub = t({
    id: 'fin-cov-sub', name: '封面副标题', x: 162, y: 488, width: 820, height: 80, text: '三大报表与财务指标',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 700, color: C.gold, letterSpacing: 2, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'fin-cov-desc', name: '封面导语', x: 164, y: 586, width: 880, height: 142,
    text: '从一张账本读懂一家公司：拆开资产负债表、利润表与现金流量表，用互动关卡练会财务指标与杜邦分析。本课共 30 页，大约 60 分钟，跟着闯关一路读到底。',
    style: { fontSize: 24, fontWeight: 400, color: '#CFE0D5', lineHeight: 1.85, wrap: true },
  });

  // 主操作按钮
  const cta = goldBtn({
    id: 'fin-cov-cta', name: '开始学习按钮', label: '开始学习', x: 164, y: 768, width: 300, height: 78,
    icon: 'arrowRight', iconPos: 'right', fontSize: 29,
  });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-goals')]);
  interact(cta, 'hoverEnter', [act.show('fin-cov-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('fin-cov-start-tip', 'fade')]);

  const fsBtn = btn({
    id: 'fin-cov-fs', name: '全屏演示按钮', x: 488, y: 784, width: 176, height: 56,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.darkCard, hoverBackground: C.pineSoft, textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 28, borderColor: C.pineLine, borderWidth: 2, paddingX: 16 },
  });
  addPress(fsBtn);
  interact(fsBtn, 'click', [act.fullscreen(false)]);

  const soundNode = btn({
    id: 'fin-cov-sound', name: '提示音按钮', x: 680, y: 784, width: 168, height: 56,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.darkCard, hoverBackground: C.pineSoft, textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 28, borderColor: C.pineLine, borderWidth: 2, paddingX: 16 },
  });
  addPress(soundNode);
  interact(soundNode, 'click', [
    act.toggleVar('fin_sound'),
    act.branch(
      when('fin_sound', 'truthy'),
      [act.audio('fin-audio-chime', false), act.show('fin-cov-sound-tip', 'fade')],
      [act.stopAudio(), act.hide('fin-cov-sound-tip', 'fade')],
    ),
  ]);
  interact(soundNode, 'doubleClick', [
    act.setVar('fin_sound', 'on'),
    act.stopAudio(),
    act.audio('fin-audio-success', false),
    act.show('fin-cov-sound-tip', 'fade'),
  ]);
  interact(soundNode, 'hoverEnter', [act.show('fin-cov-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('fin-cov-sound-tip', 'fade')]);

  const hint = t({
    id: 'fin-cov-hint', name: '封面操作提示', x: 164, y: 884, width: 760, height: 32,
    text: '点击「开始学习」或按数字键 1 进入下一页 · 按 F 切换全屏演示',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNumBadge('fin-cov-num', 1, C.onDarkMuted);

  const startTip = group(
    [
      shape('roundRect', { id: 'fin-cov-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 360, height: 112, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-cov-start-tip-icon', name: '开始学习提示图标', x: 16, y: 18, width: 34, height: 34, icon: 'keyboard', color: C.pine, strokeWidth: 2.1 }),
      t({ id: 'fin-cov-start-tip-text', name: '开始学习提示文字', x: 60, y: 12, width: 286, height: 88, text: '按数字键 1 或点击「开始学习」进入学习目标页；按 F 键切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'fin-cov-start-tip', name: '开始学习提示卡（初始隐藏）', x: 1050, y: 232, width: 360, height: 112, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'fin-cov-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 360, height: 112, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-cov-sound-tip-icon', name: '提示音说明图标', x: 16, y: 18, width: 34, height: 34, icon: 'music', color: C.pine, strokeWidth: 2.1 }),
      t({ id: 'fin-cov-sound-tip-text', name: '提示音说明文字', x: 60, y: 12, width: 286, height: 88, text: '单击切换财务课堂音效，双击试播答对反馈音；按住按钮可见账本缩放回弹。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'fin-cov-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1050, y: 360, width: 360, height: 112, visible: false },
  );
  const bgToast = t({
    id: 'fin-cov-bg-toast', name: '空白点击提示', x: 1090, y: 902, width: 680, height: 34,
    text: '财报提示已收起，点按钮或按数字键 1 继续看表。',
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' },
  });
  const footer = t({
    id: 'fin-cov-footer', name: '封面页脚', x: 164, y: 1002, width: 1300, height: 28,
    text: '读懂财务报表：三大报表与财务指标 · 商业财务素养互动课 · 共 30 页',
    style: { fontSize: 17, fontWeight: 400, color: '#7FA898', valign: 'middle', letterSpacing: 1 },
  });

  add(p, ledgerLines, halo, hero, orbit, ruleLine, kicker, title, sub, desc, cta, fsBtn, soundNode, hint, num, startTip, soundTip, bgToast, footer);

  // 入场节奏与循环装饰（循环 3 个：光晕、星芒、主视觉漂浮）
  animate(ledgerLines, 'wipeIn', { startMode: 'delay', delay: 0, duration: 700 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(orbit, 'spinLoop', { startMode: 'delay', delay: 0, duration: 42000, easing: 'linear' });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 760 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520, duration: 640 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 240, duration: 760 });
  animate(hero, 'float', { startMode: 'delay', delay: 760, duration: 5600 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 640, duration: 520 });
  animate(fsBtn, 'zoomIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(soundNode, 'zoomIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  // 页面级交互：快捷键、空白处收起提示
  interact(p, 'keyDown', [act.goto('fin-goals')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('fin-cov-start-tip', 'fade'),
    act.hide('fin-cov-sound-tip', 'fade'),
    act.show('fin-cov-bg-toast', 'pop'),
    act.wait(1800),
    act.hide('fin-cov-bg-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [act.setVar('fin_sound', 'off')]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '同学们好，欢迎来到《读懂财务报表》。先看右侧这枚“三表印章”：三张报表就像一台审计仪，拼在一起才能还原一家公司的真相。今天这节课不讲晦涩的分录，而是站在经营者与投资人的视角回答三个问题：家底有多厚、本事有多大、活钱够不够。本课共 30 页，大约 60 分钟，我们会用打地鼠、记忆翻牌、滑块实验和情景决策一路闯关。开始前先抛一个问题：你身边有没有“看起来赚钱、却总说没钱”的小店？它可能就藏着一个财报秘密。随后点击「开始学习」，或按数字键 1 进入学习目标页。',
    goal: '用“三表印章”和“利润不错却缺钱”的悬念开场，说明本课 30 页、约 60 分钟的结构与学习方式。',
    points: [
      '本课主线：三张报表（资产负债表、利润表、现金流量表）+ 财务指标 + 杜邦分析。',
      '学习方式：概念讲解、互动练习、游戏闯关与案例决策交替进行。',
      '本课共 30 页，大约 60 分钟；每页 2 分钟，按章节推进。',
      '演示封面按钮：单击「提示音」开关声音，双击播放答对反馈音，按住可看到缩放反馈。',
    ],
    question: '你见过“看起来生意很好、却总说没钱”的店吗？钱可能去哪儿了？',
    answer: '常见原因是赊账太多（应收账款）、货压得太多（存货），利润记在账上但现金没有回来；这正是现金流量表要回答的问题。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击「提示音」开关铃声，双击播放答对反馈音；点击空白处可收起提示卡并看到短提示。',
    transition: '带着“钱去哪了”的疑问，我们先看这节课的学习目标和完整路线。',
  });
  return p;
}

// ================================================================ 02 第 01 章 · 学习目标与学习地图（章节页）

function buildGoalsPage(): Page {
  const p = page(
    'fin-goals',
    '学习目标与学习地图',
    { type: 'gradient', color: C.pineDeep, color2: '#10473A', angle: 150 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 背景装饰
  const halo = shape('ellipse', {
    id: 'fin-goals-halo', name: '章节光晕', x: 1180, y: 60, width: 620, height: 620,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const ring = icon({
    id: 'fin-goals-ring', name: '章节装饰圆环图标', x: 1636, y: 640, width: 126, height: 126,
    icon: 'target', color: '#3B7D66', strokeWidth: 1.6, opacity: 0.75,
  });
  const kicker = chapterKicker('fin-goals-kicker', 'CHAPTER 01 · 学习目标 · OBJECTIVES');
  const num = pageNumBadge('fin-goals-num', 2, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-goals-index', name: '章节大序号 01', x: 112, y: 142, width: 420, height: 190, text: '01', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-goals-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '学习目标\n与学习地图',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-goals-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-goals-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '三表一指标，60 分钟读懂财报',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-goals-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '这节课站在经营者与投资人视角：用三张报表拼出一家公司的真相，再用指标与杜邦分析给出判断。每一章都有互动关卡，边学边闯。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  // 右侧：四条学习目标卡
  const objectives = [
    { iconName: 'layers', title: '说清三表分工', body: '资产负债表看家底、利润表看本事、现金流量表看活钱', tint: '#144F3F' },
    { iconName: 'link', title: '读懂勾稽关系', body: '净利润进未分配利润、期末现金对货币资金，三表互证', tint: '#144F3F' },
    { iconName: 'target', title: '算准财务指标', body: '偿债、营运、盈利、成长四类指标 + 杜邦三因子拆解', tint: '#4A3A17' },
    { iconName: 'trophy', title: '做出商业判断', body: '用「结论—证据—建议」给一家公司写出体检结论', tint: '#4A3A17' },
  ];
  const objChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-goals-card-bg', name: '学习目标卡底板', x: 0, y: 0, width: 940, height: 432, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-goals-card-icon', name: '学习目标卡图标', x: 30, y: 26, width: 54, height: 54, icon: 'flag', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-goals-card-title', name: '学习目标卡标题', x: 102, y: 28, width: 600, height: 48, text: '学完这节课，你能做到四件事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-goals-card-tag', name: '学习目标数量标注', x: 720, y: 32, width: 190, height: 36, text: '4 个学习目标', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  objectives.forEach((item, i) => {
    const y = 106 + i * 78;
    objChildren.push(
      icon({ id: `fin-goals-obj-icon-${i + 1}`, name: `学习目标图标 ${i + 1}`, x: 34, y: y + 8, width: 44, height: 44, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: item.tint }, radius: 12 }),
      t({ id: `fin-goals-obj-title-${i + 1}`, name: `学习目标标题 ${i + 1}`, x: 92, y, width: 300, height: 32, text: item.title, style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-goals-obj-body-${i + 1}`, name: `学习目标说明 ${i + 1}`, x: 92, y: y + 30, width: 800, height: 32, text: item.body, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const objCard = group(objChildren, { id: 'fin-goals-card', name: '学习目标卡', x: 860, y: 210, width: 940, height: 432 });
  popOnClick(objCard, '目标卡点击弹动');
  interact(objCard, 'click', [act.audio('fin-audio-click', false)]);

  // 两个关键词热点
  const hsScore = hotspot({
    id: 'fin-goals-hs-score', name: '热点 · 计分规则', x: 896, y: 672, width: 48, height: 48,
    label: '计分规则', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 330,
    tip: '计分题首答对得满分，重试或看提示会扣分；每个判题节点都可以重做并给出三级提示。',
  });
  const hsBadge = hotspot({
    id: 'fin-goals-hs-badge', name: '热点 · 徽章与路径', x: 1220, y: 672, width: 48, height: 48,
    label: '徽章与路径', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 330,
    tip: '完成各章节挑战可点亮 8 枚财务徽章；顶部学习路径与目标卡会随学习进度同步变化。',
  });
  animate(hsScore, 'pop', { trigger: 'click', duration: 360 });
  animate(hsBadge, 'pop', { trigger: 'click', duration: 360 });
  interact(hsScore, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsBadge, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-goals-hs-hint', name: '热点操作提示', x: 896, y: 736, width: 860, height: 34,
    text: '点击两个热点，了解计分规则与徽章说明；下方学习地图可点击切换章节。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  // 学习地图步骤条（六章）
  const route = stepper({
    id: 'fin-goals-route', name: '学习地图 · 六章路线', x: 120, y: 836, width: 1680, height: 132,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'fin_route',
    steps: [
      { id: 'fin-goals-step-1', title: '学习目标', desc: '三表与指标地图', icon: 'flag' },
      { id: 'fin-goals-step-2', title: '利润表', desc: '五级阶梯与测算', icon: 'chartLine' },
      { id: 'fin-goals-step-3', title: '资产负债表', desc: '家底快照与比率', icon: 'layers' },
      { id: 'fin-goals-step-4', title: '现金流量表', desc: '三类现金流', icon: 'refresh' },
      { id: 'fin-goals-step-5', title: '财务指标', desc: '四大能力与杜邦', icon: 'target' },
      { id: 'fin-goals-step-6', title: '综合实战', desc: '案例体检与汇报', icon: 'trophy' },
    ],
    style: {
      accent: C.gold, doneColor: C.mint, lineColor: '#2E6553', titleColor: C.onDark, descColor: C.onDarkMuted,
      cardBg: C.darkCard, borderColor: C.darkLine, titleSize: 19, descSize: 14, radius: 16,
    },
  });
  interact(route, 'click', [act.audio('fin-audio-click', false)]);

  // 主操作与跳转
  const cta = goldBtn({ id: 'fin-goals-cta', name: '开始学习：财报全景按钮', label: '开始学习：财报全景', x: 120, y: 698, width: 374, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-map')]);
  const skip = darkGhostBtn({ id: 'fin-goals-skip', name: '直接去闯关按钮', label: '直接去闯关：打地鼠', x: 510, y: 704, width: 296, height: 56, icon: 'target', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-whack')]);
  const hint = t({
    id: 'fin-goals-hint', name: '章节页操作提示', x: 120, y: 780, width: 720, height: 32,
    text: '点击左侧按钮按顺序学习，或直接跳到第 24 页的打地鼠算术。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-goals-footer', 2, '第 01 章 · 学习目标与学习地图', true);

  add(p, halo, ring, kicker, num, bigIndex, title, rule, subtitle, desc, objCard, hsScore, hsBadge, hsHint, route, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(ring, 'spinLoop', { startMode: 'delay', delay: 0, duration: 46000, easing: 'linear' });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(objCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(route, 'riseIn', { startMode: 'delay', delay: 540, duration: 620 });
  animate(hsScore, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsBadge, 'zoomIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 880, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，欢迎进入第 1 章「学习目标与学习地图」。请大家看右侧的四条目标：第一，说清三张报表的分工；第二，读懂三表之间的勾稽关系；第三，算准偿债、营运、盈利、成长四类指标，并能用杜邦分析拆解 ROE；第四，用「结论—证据—建议」写出一家公司的体检结论。左侧是本章的两个入口：「开始学习：财报全景」按顺序进入正文；想先玩一关的同学可以点「直接去闯关：打地鼠」，体验一下财务比率怎么变成游戏。下方学习地图列出六章路线，点击不同章节卡片可以预览本章主题。可以点开两个热点，了解计分与徽章规则。',
    goal: '明确本课四条学习目标与六章学习路线，约定“先看数字、再下结论”的课堂规则。',
    points: [
      '四条目标：三表分工、勾稽关系、财务指标、商业判断，层层递进。',
      '六章路线：学习目标 → 利润表 → 资产负债表 → 现金流量表 → 财务指标 → 综合实战。',
      '计分与徽章：计分题首答对得分更高，完成挑战可点亮 8 枚财务徽章。',
      '课堂约定：任何指标都要结合行业、趋势与三表证据一起看。',
    ],
    question: '看一家公司之前，你最想知道它的哪一件事：家底、赚钱能力，还是现金？',
    answer: '开放回答。多数人会关心“赚不赚钱”，但真正决定公司能不能活下去的往往是现金；三张表分别回答家底、本事和活钱，缺一不可。',
    operation: '点击下方学习地图的六个步骤可切换高亮；点击「开始学习：财报全景」进入第 3 页，或点击「直接去闯关：打地鼠」跳到第 24 页；点击两个热点查看计分与徽章说明；按 F 切换全屏。',
    transition: '目标定好了，我们先站到高处看全景：三张报表到底各管什么？',
  });
  return p;
}

// ================================================================ 03 财报全景：三张表的分工

function buildMapPage(): Page {
  const p = page(
    'fin-map',
    '财报全景：三张表的分工',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-map-kicker', '01 · 财报全景 · THE BIG PICTURE');
  const num = pageNumBadge('fin-map-num', 3);
  const title = headingText('fin-map-title', '三张报表，讲清一家公司的三件事');
  const sub = leadText('fin-map-sub', '先切换右侧标签看三张表的职责，再把鼠标移到左侧示意图上，读懂三表如何联动。');
  const deco = icon({
    id: 'fin-map-deco', name: '装饰账簿图标', x: 1504, y: 130, width: 100, height: 100,
    icon: 'book', color: '#D8CBA8', strokeWidth: 1.7, rotation: 8, opacity: 0.9,
  });

  // 左：三表联动示意图
  const diagram = img({
    id: 'fin-map-img', name: '三表联动示意图', x: 120, y: 286, width: 700, height: 404,
    assetId: 'fin-asset-three', fit: 'contain', radius: 22,
    border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
    alt: '三表联动示意图：利润表的净利润进入资产负债表的未分配利润，现金流量表的期末现金对应资产负债表的货币资金，净利润加上调整项约等于经营活动现金流',
  });
  const imgTip = group(
    [
      shape('roundRect', { id: 'fin-map-img-tip-bg', name: '三表联动提示底板', x: 0, y: 0, width: 600, height: 92, radius: 18, fill: { type: 'solid', color: C.pine }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-map-img-tip-icon', name: '三表联动提示图标', x: 16, y: 26, width: 38, height: 38, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'fin-map-img-tip-text', name: '三表联动提示文字', x: 66, y: 10, width: 518, height: 72, text: '三表联动：利润表的净利润 → 资产负债表未分配利润；现金流量表期末现金 → 资产负债表货币资金；三表互证才可信。', style: { fontSize: 17.5, fontWeight: 500, color: C.onDark, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fin-map-img-tip', name: '三表联动提示卡（初始隐藏）', x: 140, y: 294, width: 600, height: 92, visible: false },
  );
  interact(diagram, 'hoverEnter', [act.show('fin-map-img-tip', 'rise')]);
  interact(diagram, 'hoverLeave', [act.hide('fin-map-img-tip', 'fade')]);
  const caption = t({
    id: 'fin-map-caption', name: '示意图操作说明', x: 120, y: 704, width: 700, height: 30,
    text: '把鼠标移到示意图上，查看三表联动的提示卡',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  // 右：三张报表标签页
  const tabsNode = tabs({
    id: 'fin-map-tabs', name: '三大报表职责标签页', x: 860, y: 280, width: 940, height: 372,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'fin-map-tab-1', label: '资产负债表', icon: 'layers', title: '资产负债表 · 时点快照',
        body: '回答「家底有多厚」：在某一时点拥有多少资产、欠了多少负债、股东还剩多少权益。核心恒等式：资产 = 负债 + 所有者权益。',
      },
      {
        id: 'fin-map-tab-2', label: '利润表', icon: 'chartLine', title: '利润表 · 期间成绩单',
        body: '回答「这段时间赚了多少」：收入减去成本与费用，逐级算出毛利、营业利润、利润总额与净利润。',
      },
      {
        id: 'fin-map-tab-3', label: '现金流量表', icon: 'refresh', title: '现金流量表 · 真金白银',
        body: '回答「钱从哪来、到哪去」：把现金收支按经营、投资、筹资三类活动列示，检验利润有没有变成现金。',
      },
    ],
    style: {
      accent: C.pine, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE7D2', activeTabColor: C.pine, tabColor: '#6B7A72',
      titleColor: C.pine, bodyColor: C.body, tabRadius: 14, cardRadius: 24, fontSize: 20, titleSize: 27, tabSize: 20,
    },
    shadow: cardShadow,
  });
  interact(tabsNode, 'click', [act.audio('fin-audio-click', false)]);

  // 口诀条
  const mnemonic = group(
    [
      shape('roundRect', { id: 'fin-map-mn-bg', name: '三表口诀底板', x: 0, y: 0, width: 940, height: 76, radius: 20, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 } }),
      icon({ id: 'fin-map-mn-icon', name: '三表口诀图标', x: 16, y: 16, width: 44, height: 44, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'fin-map-mn-text', name: '三表口诀正文', x: 72, y: 8, width: 852, height: 60, text: '口诀：资产负债表看家底，利润表看本事，现金流量表看活钱；三表一起读，才算真懂。', style: { fontSize: 19.5, fontWeight: 600, color: '#56431D', valign: 'middle', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fin-map-mn', name: '三表记忆口诀', x: 860, y: 668, width: 940, height: 76 },
  );

  // 底部三张一句话卡片
  const cardSpecs = [
    { id: 'fin-map-card-1', title: '家底有多厚？', body: '资产 = 负债 + 所有者权益', ico: 'layers', accent: C.pine, tint: '#DCEBE5' },
    { id: 'fin-map-card-2', title: '本事有多大？', body: '收入 − 费用 = 利润', ico: 'chartLine', accent: C.goldDeep, tint: C.goldPale },
    { id: 'fin-map-card-3', title: '活钱够不够？', body: '经营 + 投资 + 筹资 = 现金净增加', ico: 'refresh', accent: C.mintDeep, tint: C.mintPale },
  ];
  const cards = cardSpecs.map((spec, i) => {
    const card = group(
      [
        shape('roundRect', { id: `${spec.id}-bg`, name: `${spec.title}卡片底板`, x: 0, y: 0, width: 540, height: 136, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 24, y: 36, width: 64, height: 64, icon: spec.ico, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
        t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 108, y: 24, width: 400, height: 44, text: spec.title, style: { fontSize: 27, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${spec.id}-body`, name: `${spec.title}公式`, x: 108, y: 72, width: 408, height: 40, text: spec.body, style: { fontSize: 20, fontWeight: 600, color: spec.accent, valign: 'middle', lineHeight: 1.35 } }),
      ],
      { id: spec.id, name: `一句话读懂 · ${spec.title}`, x: 120 + i * 560, y: 760, width: 540, height: 136 },
    );
    popOnClick(card, `${spec.title}卡片点击弹动`);
    interact(card, 'click', [act.audio('fin-audio-click', false)]);
    return card;
  });

  const { prev, cta } = navPair('fin-map', '继续：三表勾稽关系', 'fin-link', { ctaWidth: 400 });
  const hint = t({
    id: 'fin-map-hint', name: '本页操作提示', x: 716, y: 928, width: 940, height: 34,
    text: '切换标签看三表职责；悬停示意图看联动提示；点击底部卡片听点击音。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-map-footer', 3, '财报全景：三张表的分工');

  add(p, kicker, num, title, sub, deco, diagram, imgTip, caption, tabsNode, mnemonic, ...cards, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(deco, 'sway', { startMode: 'delay', delay: 240, duration: 7200 });
  animate(diagram, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(tabsNode, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 460 + i * 90, duration: 560 }));
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，打开任何一份年报，最核心的就是三张报表。左边这张图告诉我们三张表怎么咬合：利润表算出净利润，净利润进入资产负债表的未分配利润；现金流量表的期末现金，对应资产负债表里的货币资金；把净利润加上折旧摊销、再考虑应收账款和存货的变化，就得到经营活动现金流。请看右侧三个标签，依次点开：资产负债表是“时点快照”，回答家底有多厚；利润表是“期间成绩单”，回答这段时间赚了多少；现金流量表是“真金白银”，回答钱从哪来、到哪去。最后带读下方口诀：看家底、看本事、看活钱。',
    goal: '建立“资产负债表看家底、利润表看本事、现金流量表看活钱”的框架，理解三张表不是三本独立的账。',
    points: [
      '资产负债表：时点报表，恒等式为 资产 = 负债 + 所有者权益。',
      '利润表：期间报表，收入减成本费用逐级得到毛利、营业利润、利润总额与净利润。',
      '现金流量表：按经营、投资、筹资三类活动记录现金收支，检验利润含金量。',
      '三表联动：净利润进未分配利润，期末现金对货币资金，三表必须互证。',
    ],
    question: '如果一家公司利润表很好看，但现金流量表很难看，可能是哪里出了问题？',
    answer: '可能是卖了货却没收到钱（应收账款增加），或者钱压在存货里（存货增加）；利润按权责发生制确认，而现金按收付实现制记录，两者之间的差额就藏在这些营运资金科目里。',
    operation: '点击右侧三个标签切换三张报表的说明；把鼠标移到左侧示意图上查看联动提示；鼠标移出后提示自动收起；点击底部三张卡片可听点击音并看到弹动反馈；点击「继续：三表勾稽关系」或按右方向键进入第 4 页；按 F 切换全屏。',
    transition: '三张表各自的职责清楚了，接下来看它们之间有哪些“锁扣”——勾稽关系。',
  });
  return p;
}

// ================================================================ 04 三表联动与勾稽关系

function buildLinkPage(): Page {
  const p = page(
    'fin-link',
    '三表联动与勾稽关系',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-link-kicker', '01 · 勾稽关系 · ARTICULATION');
  const num = pageNumBadge('fin-link-num', 4);
  const title = headingText('fin-link-title', '三表不是三本账：四处勾稽把它们锁在一起');
  const sub = leadText('fin-link-sub', '先点击左侧步骤条依次看四处勾稽，再完成底部两道题：左侧填空、右侧选择，检验你是否读通。');

  // 左：勾稽步骤条
  const linkStepper = stepper({
    id: 'fin-link-stepper', name: '三表勾稽四步', x: 120, y: 278, width: 840, height: 152,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'fin_link_step',
    steps: [
      { id: 'fin-link-step-1', title: '净利润去向', desc: '进未分配利润', icon: 'arrowRight' },
      { id: 'fin-link-step-2', title: '期末现金归处', desc: '对货币资金', icon: 'refresh' },
      { id: 'fin-link-step-3', title: '利润与现金', desc: '折旧摊销加回', icon: 'settings' },
      { id: 'fin-link-step-4', title: '两方平衡', desc: '资产 = 负债 + 权益', icon: 'layers' },
    ],
    style: {
      accent: C.pine, doneColor: C.mint, lineColor: '#D6C9A8', titleColor: C.pine, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 18, descSize: 13.5, radius: 16,
    },
    shadow: cardShadow,
  });
  interact(linkStepper, 'click', [act.audio('fin-audio-click', false)]);

  // 左：勾稽填空（计分题）
  const linkBlank = fillBlank({
    id: 'fin-link-blank', name: '勾稽关系填空', x: 120, y: 452, width: 840, height: 424,
    prefix: '勾稽填空 · 第 1 题',
    question: '某公司本期净利润 80 万元，提取盈余公积 8 万元、向股东分配股利 20 万元，则未分配利润增加 ____ 万元；现金流量表的期末现金及现金等价物余额，应与资产负债表中的 ____（及现金等价物）相等。',
    blanks: [
      { id: 'fin-link-blank-1', label: '第 1 空 · 未分配利润增加额', placeholder: '填数字，单位万元', answers: ['52', '52万', '52万元'], width: 160 },
      { id: 'fin-link-blank-2', label: '第 2 空 · 对应的资产科目', placeholder: '填会计科目', answers: ['货币资金'], width: 200 },
    ],
    explanation: '未分配利润增加 = 80 − 8 − 20 = 52 万元；现金流量表的期末现金及现金等价物余额，对应资产负债表中的货币资金等现金类科目。',
    correctText: '两空全对！净利润的去向与现金的归处都对上了。',
    wrongText: '还有空没填对：先算留存下来的利润，再想想哪项资产就是“手上的现金”。',
    variableName: 'fin_link_blank',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F4EFDF', inputBorder: '#CDBF9C', focusColor: C.mint, accent: C.mint,
      correctColor: '#1F8A63', wrongColor: C.red, fontSize: 19, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右：勾稽选择题（计分题）
  const linkQuiz = quiz({
    id: 'fin-link-quiz', name: '勾稽小测 · 投资活动现金流', x: 980, y: 278, width: 820, height: 468,
    prefix: '勾稽小测 · 第 2 题',
    question: '下列各项中，应列入投资活动现金流量的是？',
    options: [
      { id: 'fin-link-opt-a', text: '销售商品、提供劳务收到的现金', correct: false },
      { id: 'fin-link-opt-b', text: '购买生产设备支付的现金', correct: true },
      { id: 'fin-link-opt-d', text: '取得银行借款收到的现金', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_link_quiz',
    explanation: '购买生产设备属于“购建固定资产、无形资产和其他长期资产支付的现金”，列入投资活动；销售商品收现属于经营活动；取得银行借款属于筹资活动。',
    correctText: '答对了！买设备属于投资活动现金流出。',
    wrongText: '再想一想：这笔钱花在了长期资产上，还是日常经营、融资上？',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 20, questionSize: 25, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：勾稽口诀便签
  const tip = noteStrip({
    id: 'fin-link-tip', name: '勾稽口诀便签', x: 980, y: 762, width: 820, height: 114, iconName: 'lightbulb',
    title: '勾稽口诀', body: '净利润进未分配利润，期末现金对货币资金；折旧摊销不流现金，三表互证才可信。',
    titleSize: 22, bodySize: 18.5,
  });

  const { prev, cta } = navPair('fin-link', '继续：会计恒等式实验室', 'fin-equation', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-link-hint', name: '本页操作提示', x: 730, y: 928, width: 820, height: 34,
    text: '点击步骤条四步看勾稽；左侧填空、右侧选择各得一次计分。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-link-footer', 4, '三表联动与勾稽关系');

  add(p, kicker, num, title, sub, linkStepper, linkBlank, linkQuiz, tip, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_link_quiz', ''), act.setVar('fin_link_blank', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(linkStepper, 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(linkBlank, 'slideInLeft', { startMode: 'delay', delay: 380, duration: 600 });
  animate(linkQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(tip, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '三张表之间有四把“锁”。第一把：利润表算出的净利润，扣除提取的盈余公积和分配的股利后，进入资产负债表的未分配利润。第二把：现金流量表的期末现金及现金等价物余额，要等于资产负债表里的货币资金等现金类科目。第三把：净利润和经营活动现金流往往不相等，因为折旧摊销不流出现金要加回，应收账款、存货增加会占用现金要减去。第四把：不管业务怎么变，资产永远等于负债加所有者权益。请同学先点击左侧步骤条看完四步，再独立完成两道题：填空题算出 80 减 8 减 20 等于 52；选择题想清楚“买设备”属于投资活动。',
    goal: '掌握四处关键勾稽关系，能用“净利润—未分配利润”“期末现金—货币资金”“净利润—经营现金流”三条线索检查报表是否对得上。',
    points: [
      '净利润 → 未分配利润：净利润 − 提取盈余公积 − 分配股利 = 未分配利润增加额。',
      '期末现金 → 货币资金：现金流量表期末余额与资产负债表货币资金相呼应。',
      '净利润 ≠ 经营现金流：折旧摊销加回，应收、存货增加减去，应付增加加回。',
      '四类现金活动归属：经营活动、投资活动、筹资活动各归其位，买设备属于投资。',
    ],
    question: '为什么 80 万元净利润没有全部变成未分配利润的增量？',
    answer: '因为净利润要先提取盈余公积（8 万元），再按股东会决议分配现金股利（20 万元），剩下的 52 万元才留在公司形成未分配利润。',
    operation: '点击步骤条四步切换高亮；在左侧填空题输入两个答案后提交；在右侧选择题点选选项即时判题并查看解析；点击「继续：会计恒等式实验室」进入第 5 页；按 F 切换全屏。',
    transition: '三表之间的锁扣摸清了，我们用天平看一看最根本的会计恒等式。',
  });
  return p;
}

// ================================================================ 05 会计恒等式实验室

function buildEquationPage(): Page {
  const p = page(
    'fin-equation',
    '会计恒等式实验室',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-eq-kicker', '01 · 会计恒等式 · THE ACCOUNTING EQUATION');
  const num = pageNumBadge('fin-eq-num', 5);
  const title = headingText('fin-eq-title', '会计恒等式：天平两边永远相等');
  const sub = leadText('fin-eq-sub', '拖动滑块改变负债比例，实时看看 1,000 万资产里，债主和股东各占多少。');

  // 左：恒等式天平
  const eqBg = shape('roundRect', { id: 'fin-eq-band-bg', name: '恒等式底板', x: 120, y: 278, width: 800, height: 212, radius: 26, fill: { type: 'linear', color: C.cream, color2: '#F3EBD7', angle: 150, opacity: 1 }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const eqLabel = t({
    id: 'fin-eq-band-label', name: '恒等式说明', x: 148, y: 292, width: 520, height: 30,
    text: '某公司资产总额 1,000 万元（某一时点）', style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle' },
  });
  const assetBox = shape('roundRect', { id: 'fin-eq-asset-bg', name: '资产块底板', x: 148, y: 334, width: 200, height: 112, radius: 18, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.pine, width: 2 } });
  const assetLabel = t({ id: 'fin-eq-asset-label', name: '资产标签', x: 160, y: 344, width: 176, height: 26, text: '资产（钱的去处）', style: { fontSize: 16, fontWeight: 600, color: C.onDarkSoft, align: 'center', valign: 'middle' } });
  const assetVal = t({ id: 'fin-eq-asset-val', name: '资产金额', x: 160, y: 374, width: 176, height: 48, text: '1,000 万', style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.onDark, align: 'center', valign: 'middle', lineHeight: 1.1 } });
  const equalSign = t({ id: 'fin-eq-equal', name: '等号', x: 354, y: 364, width: 40, height: 60, text: '=', style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.pine, align: 'center', valign: 'middle' } });
  const debtBox = shape('roundRect', { id: 'fin-eq-debt-bg', name: '负债块底板', x: 400, y: 334, width: 210, height: 112, radius: 18, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 } });
  const debtLabel = t({ id: 'fin-eq-debt-label', name: '负债标签', x: 410, y: 344, width: 190, height: 26, text: '负债（债主的钱）', style: { fontSize: 16, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' } });
  const debtVal = t({ id: 'fin-eq-debt-val', name: '负债金额（随滑块变化）', x: 410, y: 374, width: 190, height: 48, text: '{{ round(1000 * fin_lev / 100) }} 万', style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.pine, align: 'center', valign: 'middle', lineHeight: 1.1 } });
  const plusSign = t({ id: 'fin-eq-plus', name: '加号', x: 614, y: 364, width: 34, height: 60, text: '+', style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 800, color: C.pine, align: 'center', valign: 'middle' } });
  const equityBox = shape('roundRect', { id: 'fin-eq-equity-bg', name: '权益块底板', x: 654, y: 334, width: 238, height: 112, radius: 18, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.mintLine, width: 2 } });
  const equityLabel = t({ id: 'fin-eq-equity-label', name: '权益标签', x: 664, y: 344, width: 218, height: 26, text: '所有者权益（股东的钱）', style: { fontSize: 16, fontWeight: 600, color: C.mintDeep, align: 'center', valign: 'middle' } });
  const equityVal = t({ id: 'fin-eq-equity-val', name: '权益金额（随滑块变化）', x: 664, y: 374, width: 218, height: 48, text: '{{ round(1000 - 1000 * fin_lev / 100) }} 万', style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.pine, align: 'center', valign: 'middle', lineHeight: 1.1 } });
  const eqNote = t({
    id: 'fin-eq-band-note', name: '恒等式注释', x: 148, y: 458, width: 744, height: 24,
    text: '无论负债怎么变，资产 = 负债 + 所有者权益 始终成立：负债多一份，权益就少一份。',
    style: { fontSize: 15.5, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' },
  });

  // 杠杆滑块
  const levSlider = slider({
    id: 'fin-eq-slider', name: '资产负债率滑块', x: 120, y: 506, width: 800, height: 136,
    label: '资产负债率（负债 ÷ 总资产）', min: 10, max: 90, step: 1, value: 50, unit: '%', decimals: 0,
    showValue: true, variableName: 'fin_lev', syncFromVariable: true,
    trackColor: '#E3D9BF', fillColor: C.pine, thumbColor: C.gold, textColor: C.ink, fontSize: 21,
  });

  // 杠杆体检提示面板（动态文本，随变量实时更新）
  const diag = group(
    [
      shape('roundRect', { id: 'fin-eq-diag-bg', name: '杠杆体检提示底板', x: 0, y: 0, width: 800, height: 118, radius: 22, fill: { type: 'solid', color: '#F2EAD4' }, stroke: { color: '#DCCFAE', width: 2 } }),
      icon({ id: 'fin-eq-diag-icon', name: '杠杆体检提示图标', x: 20, y: 34, width: 46, height: 46, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-eq-diag-title', name: '杠杆体检提示标题', x: 78, y: 12, width: 500, height: 32, text: '杠杆体检提示', style: { fontSize: 21, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'fin-eq-diag-body', name: '杠杆体检提示正文（随滑块变化）', x: 78, y: 44, width: 704, height: 66,
        text: '{{ fin_lev >= 70 ? "【高杠杆】偿债压力较大：利息支出会侵蚀利润，要盯紧经营现金流能否覆盖还本付息。" : fin_lev >= 40 ? "【稳健区间】负债与权益较为平衡，财务风险可控，是多数企业的常见结构。" : "【保守结构】财务风险低，但可能没有充分利用财务杠杆来放大股东回报。" }}',
        style: { fontSize: 18.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fin-eq-diag', name: '杠杆体检提示面板', x: 120, y: 650, width: 800, height: 118 },
  );

  // 快捷按钮：把滑块变量直接设为 80% / 50%
  const tryBtn = goldBtn({ id: 'fin-eq-try80', name: '试试高杠杆按钮', label: '试试 80% 高杠杆', x: 120, y: 784, width: 258, height: 54, icon: 'fire', iconPos: 'left', fontSize: 21 });
  addPress(tryBtn);
  interact(tryBtn, 'click', [act.audio('fin-audio-click', false), act.setVar('fin_lev', '80'), act.show('fin-eq-diag', 'pop')]);
  const backBtn = ghostBtn({ id: 'fin-eq-back50', name: '回到 50% 稳健按钮', label: '回到 50% 稳健', x: 396, y: 784, width: 236, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(backBtn);
  interact(backBtn, 'click', [act.audio('fin-audio-click', false), act.setVar('fin_lev', '50'), act.show('fin-eq-diag', 'pop')]);
  const btnHint = t({
    id: 'fin-eq-btn-hint', name: '滑块操作提示', x: 648, y: 794, width: 272, height: 32,
    text: '也可以直接拖动上方滑块', style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' },
  });
  const hint = t({
    id: 'fin-eq-hint', name: '本页操作提示', x: 120, y: 850, width: 800, height: 32,
    text: '观察提示：负债率越高，权益乘数越大，ROE 会被放大，偿债风险也跟着放大。',
    style: { fontSize: 17.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  // 右：恒等式小测
  const eqQuiz = quiz({
    id: 'fin-eq-quiz', name: '会计恒等式小测', x: 980, y: 280, width: 820, height: 500,
    prefix: '恒等式小测',
    question: '资产 1,000 万、负债 600 万，所有者权益与资产负债率各是多少？',
    options: [
      { id: 'fin-eq-opt-a', text: '400 万元；60%', correct: true },
      { id: 'fin-eq-opt-b', text: '400 万元；40%', correct: false },
      { id: 'fin-eq-opt-c', text: '600 万元；60%', correct: false },
      { id: 'fin-eq-opt-d', text: '1,600 万元；160%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_eq_quiz',
    explanation: '所有者权益 = 资产 − 负债 = 1,000 − 600 = 400 万元；资产负债率 = 负债 ÷ 资产 = 600 ÷ 1,000 = 60%。',
    correctText: '答对了！权益 400 万、资产负债率 60%。',
    wrongText: '再算一遍：权益是资产减负债，负债率的分母是资产。',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 20, questionSize: 22, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：公式变形提示卡
  const formulaCard = noteStrip({
    id: 'fin-eq-formula', name: '公式变形卡', x: 980, y: 794, width: 820, height: 108, iconName: 'refresh',
    title: '公式变形', body: '权益乘数 = 总资产 ÷ 所有者权益 = 1 ÷（1 − 资产负债率）；负债率 60% 时，权益乘数 = 1 ÷ 0.4 = 2.5。',
    titleSize: 22, bodySize: 18.5,
  });

  const { prev, cta } = navPair('fin-eq', '继续：第 02 章 利润表', 'fin-ch2', { ctaWidth: 400 });
  const footer = footerText('fin-eq-footer', 5, '会计恒等式实验室');

  add(p, kicker, num, title, sub, eqBg, eqLabel, assetBox, assetLabel, assetVal, equalSign, debtBox, debtLabel, debtVal, plusSign, equityBox, equityLabel, equityVal, eqNote, levSlider, diag, tryBtn, backBtn, btnHint, hint, eqQuiz, formulaCard, prev, cta, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_eq_quiz', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(eqBg, 'wipeIn', { startMode: 'delay', delay: 240, duration: 700 });
  animate(eqLabel, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(assetBox, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(assetLabel, 'fadeIn', { startMode: 'delay', delay: 520, duration: 420 });
  animate(assetVal, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(equalSign, 'zoomIn', { startMode: 'delay', delay: 640, duration: 460 });
  animate(debtBox, 'riseIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(debtLabel, 'fadeIn', { startMode: 'delay', delay: 800, duration: 420 });
  animate(debtVal, 'zoomIn', { startMode: 'delay', delay: 840, duration: 480 });
  animate(plusSign, 'zoomIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(equityBox, 'riseIn', { startMode: 'delay', delay: 960, duration: 520 });
  animate(equityLabel, 'fadeIn', { startMode: 'delay', delay: 1060, duration: 420 });
  animate(equityVal, 'zoomIn', { startMode: 'delay', delay: 1100, duration: 480 });
  animate(eqNote, 'fadeIn', { startMode: 'delay', delay: 1180, duration: 460 });
  animate(levSlider, 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  animate(diag, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(tryBtn, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(backBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(btnHint, 'fadeIn', { startMode: 'delay', delay: 800, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860, duration: 440 });
  animate(eqQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(formulaCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在我们来玩“会计恒等式实验室”。不管公司做多少笔业务，有一条铁律永远不变：资产 = 负债 + 所有者权益。请同学上来拖动这条滑块，看看资产负债率从 10% 调到 90% 时，天平左右怎么变化：1,000 万资产不变，负债多了，股东权益就等额变少。注意看下方提示牌：负债率在 40% 到 70% 之间通常是稳健区间；超过 70% 就是高杠杆，利息和还本压力会变大；低于 40% 则偏保守。也可以点「试试 80% 高杠杆」和「回到 50% 稳健」快速对比。最后完成右侧小测：资产 1,000 万、负债 600 万，权益就是 400 万，负债率 = 600 ÷ 1,000 = 60%。',
    goal: '理解会计恒等式的含义，能把资产负债率、权益乘数与杠杆水平联系起来，并完成一次计算判断。',
    points: [
      '恒等式：资产 = 负债 + 所有者权益；任何业务都不破坏这个等式。',
      '资产负债率 = 负债 ÷ 资产；负债率越高，权益乘数越大，财务杠杆越强。',
      '权益乘数 = 总资产 ÷ 所有者权益 = 1 ÷（1 − 资产负债率）。',
      '杠杆不是越低越好：要在股东回报与偿债风险之间找平衡。',
    ],
    question: '为什么说“高杠杆既能放大收益，也会放大风险”？',
    answer: '借来的钱要付固定利息并还本。经营好时，利润全归股东，ROE 被放大；但一旦收入下滑，利息和本金照付，亏损也会被放大，甚至引发资金链断裂。',
    operation: '拖动滑块改变资产负债率（10%–90%），观察天平两侧金额与体检提示的实时变化；点击「试试 80% 高杠杆」或「回到 50% 稳健」快速切换；完成右侧小测；点击「继续：第 02 章 利润表」进入第 6 页；按 F 切换全屏。',
    transition: '家底的等式看明白了，接下来进入第 2 章，看看公司“赚钱”这件事怎么算清楚——利润表。',
  });
  return p;
}

// ================================================================ 06 第 02 章 · 利润表（章节页）

function buildChapter2Page(): Page {
  const p = page(
    'fin-ch2',
    '第 02 章 · 利润表',
    { type: 'gradient', color: C.pineDeep, color2: '#11493B', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'fin-ch2-halo', name: '章节光晕', x: 1190, y: 90, width: 600, height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const deco = icon({
    id: 'fin-ch2-deco', name: '章节装饰柱状图', x: 1560, y: 596, width: 190, height: 190,
    icon: 'chartBar', color: '#2F6E58', strokeWidth: 1.6, opacity: 0.85,
  });
  const kicker = chapterKicker('fin-ch2-kicker', 'CHAPTER 02 · 利润表 · INCOME STATEMENT');
  const num = pageNumBadge('fin-ch2-num', 6, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-ch2-index', name: '章节大序号 02', x: 112, y: 142, width: 420, height: 190, text: '02', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-ch2-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '利润表\n算清赚钱账',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-ch2-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-ch2-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '从营业收入到净利润的五级阶梯',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-ch2-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '利润表像一张成绩单：先看收入规模，再逐层减去成本、费用与税，最后落到股东能拿到手的净利润。每一层利润都有它的意义。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  // 右侧任务卡
  const tasks = [
    { iconName: 'chartLine', title: '认清五级阶梯', body: '营业收入 → 毛利 → 营业利润 → 利润总额 → 净利润' },
    { iconName: 'target', title: '闯关点亮阶梯', body: '按正确顺序点亮五个工位，错一步会摇晃提醒' },
    { iconName: 'edit', title: '测算与归类', body: '用滑块测算毛利率，完成科目配对与分类' },
  ];
  const missionChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-ch2-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 940, height: 340, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-ch2-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-ch2-mission-title', name: '章节任务标题', x: 102, y: 28, width: 640, height: 48, text: '财报任务 · 三件小事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-ch2-mission-tag', name: '章节任务标注', x: 720, y: 32, width: 190, height: 36, text: '本章共 4 页', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  tasks.forEach((item, i) => {
    const y = 104 + i * 76;
    missionChildren.push(
      icon({ id: `fin-ch2-task-icon-${i + 1}`, name: `任务图标 ${i + 1}`, x: 34, y: y + 6, width: 42, height: 42, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 12 }),
      t({ id: `fin-ch2-task-title-${i + 1}`, name: `任务标题 ${i + 1}`, x: 90, y, width: 300, height: 30, text: item.title, style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-ch2-task-body-${i + 1}`, name: `任务说明 ${i + 1}`, x: 90, y: y + 28, width: 810, height: 30, text: item.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const mission = group(missionChildren, { id: 'fin-ch2-mission', name: '第 02 章任务卡', x: 860, y: 216, width: 940, height: 340 });
  popOnClick(mission, '任务卡点击弹动');
  interact(mission, 'click', [act.audio('fin-audio-click', false)]);

  const hsFormula = hotspot({
    id: 'fin-ch2-hs-formula', name: '热点 · 核心公式', x: 898, y: 612, width: 48, height: 48,
    label: '核心公式', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 340,
    tip: '利润表核心逻辑：收入 − 成本 − 税金与期间费用 = 营业利润；± 营业外收支 = 利润总额；− 所得税费用 = 净利润。',
  });
  const hsRemind = hotspot({
    id: 'fin-ch2-hs-remind', name: '热点 · 易错提醒', x: 1240, y: 612, width: 48, height: 48,
    label: '易错提醒', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 340,
    tip: '营业外收支不影响营业利润，却会影响利润总额；所得税费用在利润总额之后扣除，千万不要提前扣。',
  });
  animate(hsFormula, 'pop', { trigger: 'click', duration: 360 });
  animate(hsRemind, 'pop', { trigger: 'click', duration: 360 });
  interact(hsFormula, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsRemind, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-ch2-hs-hint', name: '热点操作提示', x: 898, y: 676, width: 860, height: 34,
    text: '点击两个热点：一个记住核心公式，一个避开易错点。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  const cta = goldBtn({ id: 'fin-ch2-cta', name: '进入：利润阶梯闯关按钮', label: '进入：利润阶梯闯关', x: 120, y: 700, width: 392, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-ladder')]);
  const skip = darkGhostBtn({ id: 'fin-ch2-skip', name: '直接做测算题按钮', label: '直接做：毛利测算', x: 528, y: 706, width: 272, height: 56, icon: 'edit', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-margin')]);
  const hint = t({
    id: 'fin-ch2-hint', name: '章节页操作提示', x: 120, y: 782, width: 720, height: 32,
    text: '点击按钮进入第 7 页闯关，或直接跳到第 8 页做毛利率测算。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-ch2-footer', 6, '第 02 章 · 利润表：算清赚钱账', true);

  add(p, halo, deco, kicker, num, bigIndex, title, rule, subtitle, desc, mission, hsFormula, hsRemind, hsHint, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'float', { startMode: 'delay', delay: 0, duration: 6200 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(hsFormula, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsRemind, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，欢迎来到第 2 章「利润表：算清赚钱账」。先看右侧任务卡：这一章有三件事——第一，认清利润表的五级阶梯；第二，通过「利润阶梯闯关」按顺序点亮五个工位；第三，用滑块测算毛利率，并完成利润表科目的配对与分类。先点开两个热点看一眼：核心公式是“收入减成本费用得营业利润，加减营业外收支得利润总额，再减所得税得净利润”；易错点是营业外收支不影响营业利润，所得税只能在利润总额之后扣。看完后点击「进入：利润阶梯闯关」开始闯关；想直接练计算的，也可以点「直接做：毛利测算」。',
    goal: '明确第 2 章的三个学习任务，提前记住利润表的核心逻辑与两个易错点。',
    points: [
      '五级阶梯：营业收入 → 毛利 → 营业利润 → 利润总额 → 净利润。',
      '核心公式：收入 − 成本 − 税费 = 营业利润；± 营业外收支 = 利润总额；− 所得税 = 净利润。',
      '易错点：营业外收支影响利润总额但不影响营业利润；所得税在最后扣除。',
      '本章路线：利润阶梯闯关 → 毛利率测算 → 科目归类与分层。',
    ],
    question: '为什么说“营业利润”比“净利润”更能代表主业经营能力？',
    answer: '营业利润只包含与主营业务相关的收入、成本与期间费用，不掺杂营业外收支和所得税；净利润会受到政府补助、资产处置、税率等非经营因素影响，所以看主业能力要先看营业利润。',
    operation: '点击两个圆形热点查看核心公式与易错提醒；点击「进入：利润阶梯闯关」进入第 7 页，或点击「直接做：毛利测算」跳到第 8 页；按 F 切换全屏。',
    transition: '先闯一关：利润阶梯的五级台阶被打乱了，看看你能不能按正确顺序点亮它。',
  });
  return p;
}

// ================================================================ 07 利润阶梯：五点闯关

function buildLadderPage(): Page {
  const p = page(
    'fin-ladder',
    '利润阶梯：五点闯关',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-lad-kicker', '02 · 利润表 · 五级阶梯闯关');
  const num = pageNumBadge('fin-lad-num', 7);
  const title = headingText('fin-lad-title', '利润阶梯闯关：按顺序点亮五级台阶');
  const sub = leadText('fin-lad-sub', '阶梯被打乱了！从「营业收入」开始，依次点击正确的下一级；点错会摇晃提醒，点对才会点亮并显示这一级的金额。');

  // 传送带式阶梯盘面
  const bandBg = shape('roundRect', {
    id: 'fin-lad-band-bg', name: '利润阶梯盘面底板', x: 120, y: 280, width: 1680, height: 292, radius: 30,
    fill: { type: 'linear', color: '#FBF7EA', color2: '#F1EAD5', angle: 160, opacity: 1 },
    stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const bandLabel = t({
    id: 'fin-lad-band-label', name: '盘面标题', x: 150, y: 294, width: 760, height: 34, text: '利润表阶梯 · 从第一行一路走到净利润',
    style: { fontSize: 20, fontWeight: 700, color: C.goldInk, valign: 'middle' },
  });
  const bandDeco = icon({
    id: 'fin-lad-band-deco', name: '盘面装饰阶梯图标', x: 1694, y: 300, width: 76, height: 76,
    icon: 'chartBar', color: '#D6C7A2', strokeWidth: 1.8, rotation: 4,
  });

  // 五个被打乱的工位（stepIndex 为它在正确顺序中的位置，0 起）
  const stations = [
    { slot: 0, stepIndex: 2, label: '减：税金及附加等费用', iconName: 'minus', result: '已点亮 · 营业利润 220 万' },
    { slot: 1, stepIndex: 0, label: '营业收入（起点）', iconName: 'flag', result: '已点亮 · 收入 1,000 万' },
    { slot: 2, stepIndex: 4, label: '减：所得税费用', iconName: 'minus', result: '已点亮 · 净利润 180 万' },
    { slot: 3, stepIndex: 1, label: '减：营业成本', iconName: 'minus', result: '已点亮 · 毛利 400 万' },
    { slot: 4, stepIndex: 3, label: '加：营业外收支', iconName: 'plus', result: '已点亮 · 利润总额 240 万' },
  ];
  const stationButtons: ButtonNode[] = [];
  const stationChecks: TextNode[] = [];
  stations.forEach((station, i) => {
    const x = 160 + i * 322;
    const stationBtn = btn({
      id: `fin-lad-station-${i + 1}`, name: `利润阶梯工位 ${i + 1} · ${station.label}`, x, y: 344, width: 300, height: 84,
      label: station.label, icon: station.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: C.cream, hoverBackground: '#F3ECD8', textColor: C.pine, fontSize: 19, fontWeight: 700, radius: 22, borderColor: C.ruleDark, borderWidth: 2, paddingX: 12 },
    });
    const checkText = t({
      id: `fin-lad-check-${i + 1}`, name: `工位状态 · ${station.label}`, x, y: 440, width: 300, height: 32, text: station.result, visible: false,
      style: { fontSize: 17.5, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle' },
    });
    stationButtons.push(stationBtn);
    stationChecks.push(checkText);
  });

  // 左下：进度卡
  const progressCard = shape('roundRect', { id: 'fin-lad-progress-bg', name: '阶梯进度卡底板', x: 120, y: 590, width: 820, height: 300, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const progressIcon = icon({ id: 'fin-lad-progress-icon', name: '阶梯进度图标', x: 144, y: 610, width: 48, height: 48, icon: 'target', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: '#DCEBE5' }, radius: 14 });
  const progressTitle = t({ id: 'fin-lad-progress-title', name: '阶梯进度标题', x: 204, y: 608, width: 500, height: 44, text: '阶梯进度', style: { fontSize: 26, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } });
  const progressValue = t({
    id: 'fin-lad-progress-value', name: '阶梯进度动态文本', x: 150, y: 662, width: 600, height: 70, text: '已点亮台阶：{{ fin_ladder_step }} / 5',
    style: { fontFamily: SERIF_FONT, fontSize: 44, fontWeight: 800, color: C.pine, valign: 'middle', lineHeight: 1.2 },
  });
  const progressGuide = t({
    id: 'fin-lad-progress-guide', name: '阶梯进度引导（动态）', x: 150, y: 738, width: 760, height: 70,
    text: '{{ fin_ladder_step == "0" ? "从第 1 级开始：利润表的第一行是什么？" : fin_ladder_step == "1" ? "第 2 级：用营业收入减去营业成本，得到什么？" : fin_ladder_step == "2" ? "第 3 级：再减去税金及附加与期间费用，得到营业利润。" : fin_ladder_step == "3" ? "第 4 级：加上营业外收入、减去营业外支出，得到利润总额。" : fin_ladder_step == "4" ? "第 5 级：利润总额减去所得税费用，就是净利润！" : "五级阶梯全部点亮：净利润 180 万，闯关成功！" }}',
    style: { fontSize: 20, fontWeight: 600, color: C.mintDeep, valign: 'middle', lineHeight: 1.5, wrap: true },
  });
  const progressHint = t({
    id: 'fin-lad-progress-hint', name: '阶梯进度说明', x: 150, y: 820, width: 760, height: 32, text: '每点对一级，工位下方出现“已点亮”并显示金额；点错会晃动并提示顺序。',
    style: { fontSize: 16.5, color: C.muted, valign: 'middle' },
  });

  // 右下：五级阶梯速览
  const formulaCard = group(
    [
      shape('roundRect', { id: 'fin-lad-formula-bg', name: '五级阶梯速览底板', x: 0, y: 0, width: 840, height: 300, radius: 28, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-lad-formula-icon', name: '五级阶梯速览图标', x: 24, y: 20, width: 44, height: 44, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-lad-formula-title', name: '五级阶梯速览标题', x: 80, y: 22, width: 600, height: 40, text: '五级阶梯速览 · 示例公司 1,000 万收入', style: { fontSize: 24, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-lad-formula-body', name: '五级阶梯速览正文', x: 28, y: 76, width: 784, height: 210, text: '① 营业收入 1,000 万\n② − 营业成本 600 万 → 毛利 400 万\n③ − 税金及附加 10、销售 80、管理 60、研发 20、财务 10 → 营业利润 220 万\n④ + 营业外收入 20 → 利润总额 240 万\n⑤ − 所得税费用 60 → 净利润 180 万', style: { fontSize: 18, fontWeight: 500, color: '#56431D', lineHeight: 1.72, wrap: true } }),
    ],
    { id: 'fin-lad-formula', name: '五级阶梯速览卡', x: 960, y: 590, width: 840, height: 300 },
  );

  // 点错提醒与通关横幅
  const wrongToast = bannerGroup({
    id: 'fin-lad-wrong', name: '顺序提醒横幅（初始隐藏）', x: 600, y: 420, width: 720, height: 100,
    iconName: 'warning', accent: C.goldDeep, bg: '#FFF4E5', stroke: C.gold,
    title: '顺序不对，再想想', body: '利润表顺序：营业收入 → 减营业成本 → 减税费 → 加减营业外收支 → 减所得税。',
    titleColor: C.goldInk, bodyColor: '#6B4308', titleSize: 23, bodySize: 17.5,
  });
  const winBanner = bannerGroup({
    id: 'fin-lad-win', name: '利润阶梯通关横幅（初始隐藏）', x: 640, y: 690, width: 680, height: 150,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '五级阶梯全部点亮！', body: '1,000 − 600 = 毛利 400；− 税费 180 → 营业利润 220；+ 营业外收入 20 → 利润总额 240；− 所得税 60 → 净利润 180 万。',
    titleColor: '#166534', bodyColor: '#1F5B3A', titleSize: 24, bodySize: 17.5,
  });
  const confetti = effect({
    id: 'fin-lad-confetti', name: '通关彩带特效', x: 120, y: 280, width: 1680, height: 600,
    kind: 'confetti', colors: [C.gold, C.mint, C.red, '#FFF3D0', '#8FDDBA'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 每个工位：当前进度正好等于它在正确顺序中的位置 → 点亮；否则摇晃提醒
  stationButtons.forEach((stationBtn, i) => {
    const station = stations[i];
    const popClip = animate(stationBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, name: '点亮弹动' });
    const shakeClip = animate(stationBtn, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, name: '点错摇晃' });
    interact(stationBtn, 'click', [
      act.branch(
        when('fin_ladder_step', 'eq', String(station.stepIndex)),
        [
          act.addVar('fin_ladder_step', '1'),
          act.play(stationBtn.id, popClip.id),
          act.show(stationChecks[i].id, 'pop'),
          act.audio('fin-audio-click', false),
          act.branch(
            when('fin_ladder_step', 'gte', '5'),
            [
              act.show('fin-lad-win', 'pop'),
              act.show('fin-lad-confetti', 'none'),
              act.audio('fin-audio-success', false),
            ],
            [],
          ),
        ],
        [
          act.branch(
            when('fin_ladder_step', 'lt', '5'),
            [
              act.play(stationBtn.id, shakeClip.id),
              act.audio('fin-audio-alert', false),
              act.show('fin-lad-wrong', 'pop'),
              act.wait(1300),
              act.hide('fin-lad-wrong', 'fade'),
            ],
            [act.play(stationBtn.id, shakeClip.id)],
          ),
        ],
      ),
    ]);
  });

  // 重新开始：清空进度、收回所有“已点亮”与特效
  const resetLadder = (effectKind: 'fade' | 'none'): Action[] => [
    act.audio('fin-audio-click', false),
    act.setVar('fin_ladder_step', '0'),
    ...stationChecks.map((item) => act.hide(item.id, effectKind)),
    act.hide('fin-lad-win', effectKind),
    act.hide('fin-lad-wrong', effectKind),
    act.hide('fin-lad-confetti', 'none'),
  ];
  const resetBtn = goldBtn({ id: 'fin-lad-reset', name: '重新开始按钮', label: '重新开始', x: 120, y: 916, width: 196, height: 56, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', resetLadder('fade'));
  const prev = ghostBtn({ id: 'fin-lad-prev', name: '上一页按钮', label: '上一页', x: 332, y: 916, width: 150, height: 56, icon: 'arrowLeft', iconPos: 'left', fontSize: 21 });
  addPress(prev);
  interact(prev, 'click', [act.prev()]);
  const cta = pineBtn({ id: 'fin-lad-cta', name: '继续：毛利与净利率测算按钮', label: '继续：毛利与净利率测算', x: 498, y: 916, width: 396, height: 56, icon: 'arrowRight', iconPos: 'right', fontSize: 22 });
  addPress(cta);
  interact(cta, 'click', [act.goto('fin-margin')]);
  const hint = t({
    id: 'fin-lad-hint', name: '本页操作提示', x: 912, y: 928, width: 760, height: 34,
    text: '按正确顺序点击五个工位；点「重新开始」或按 R 可以清空进度重来。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-lad-footer', 7, '利润阶梯：五点闯关');

  add(p, kicker, num, title, sub, bandBg, bandLabel, bandDeco, ...stationButtons, ...stationChecks, progressCard, progressIcon, progressTitle, progressValue, progressGuide, progressHint, formulaCard, wrongToast, winBanner, confetti, resetBtn, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('fin_ladder_step', '0'),
    ...stationChecks.map((item) => act.hide(item.id, 'none')),
    act.hide('fin-lad-win', 'none'),
    act.hide('fin-lad-wrong', 'none'),
    act.hide('fin-lad-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetLadder('fade'), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(bandBg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(bandLabel, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(bandDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  stationButtons.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 400 + i * 60, duration: 520 }));
  animate(progressCard, 'slideInLeft', { startMode: 'delay', delay: 460, duration: 600 });
  animate(progressIcon, 'fadeIn', { startMode: 'delay', delay: 600, duration: 420 });
  animate(progressTitle, 'fadeIn', { startMode: 'delay', delay: 640, duration: 420 });
  animate(progressValue, 'zoomIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(progressGuide, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(progressHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(formulaCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 820, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '同学们，来闯第一关「利润阶梯」。盘面上的五个工位被打乱了顺序：营业收入、营业成本、税金及附加等费用、营业外收支、所得税费用。请一位同学上来，从第一行开始想：利润表的第一行是什么？是营业收入，点它，出现“已点亮 · 收入 1,000 万”；第二步该减什么？营业成本 600 万，剩下毛利 400 万；第三步减税金及附加和销售、管理、研发、财务费用，一共 180 万，得到营业利润 220 万；第四步加上营业外收入 20 万，得到利润总额 240 万；最后一步减所得税费用 60 万，净利润 180 万。如果点错了，工位会摇晃并提示顺序不对；五级全部点亮后会弹出通关横幅并撒彩带。想重来点「重新开始」或按 R。',
    goal: '通过顺序连点闯关，把利润表的五级计算阶梯排对顺序，并能说出每一级得到的是什么利润。',
    points: [
      '正确顺序：营业收入 → 减营业成本（得毛利）→ 减税金及附加与期间费用（得营业利润）→ 加减营业外收支（得利润总额）→ 减所得税费用（得净利润）。',
      '示例数字：收入 1,000 − 成本 600 = 毛利 400；− 税费 180 → 营业利润 220；+ 营业外收入 20 → 利润总额 240；− 所得税 60 → 净利润 180 万。',
      '营业外收支不影响营业利润，但会影响利润总额。',
      '点对工位会显示“已点亮”与金额，进度同步递增；点错会摇晃并短暂弹出提醒。',
    ],
    question: '如果一家公司营业利润为负、但营业外收入很多，把净利润拉正了，这算好消息吗？',
    answer: '不算。营业利润为负说明主营业务不赚钱；靠营业外收入（如卖资产、政府补助）把净利润做正不可持续，也不反映经营能力。',
    operation: '按正确顺序依次点击五个工位按钮；点错会摇晃并短暂弹出提醒；点「重新开始」或按 R 清空进度；点「继续：毛利与净利率测算」进入第 8 页；按 F 切换全屏。',
    transition: '阶梯的顺序理清了，接下来我们亲手算一算毛利和毛利率。',
  });
  return p;
}

// ================================================================ 08 毛利与净利率测算

function buildMarginPage(): Page {
  const p = page(
    'fin-margin',
    '毛利与净利率测算',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-margin-kicker', '02 · 利润表 · 利润测算');
  const num = pageNumBadge('fin-margin-num', 8);
  const title = headingText('fin-margin-title', '毛利率、营业利润率、净利率：三层利润怎么算');
  const sub = leadText('fin-margin-sub', '拖动两个滑块调整营业收入与营业成本，实时观察毛利率的变化；再完成右侧的测算题。');

  // 左：两个滑块 + 实时测算面板
  const revSlider = slider({
    id: 'fin-margin-slider-rev', name: '营业收入滑块', x: 120, y: 300, width: 800, height: 132,
    label: '营业收入（万元）', min: 200, max: 2000, step: 50, value: 1000, unit: ' 万', decimals: 0,
    showValue: true, variableName: 'fin_margin_rev', syncFromVariable: true,
    trackColor: '#E3D9BF', fillColor: C.pine, thumbColor: C.gold, textColor: C.ink, fontSize: 21,
  });
  const costSlider = slider({
    id: 'fin-margin-slider-cost', name: '营业成本滑块', x: 120, y: 446, width: 800, height: 132,
    label: '营业成本（万元）', min: 100, max: 2000, step: 50, value: 600, unit: ' 万', decimals: 0,
    showValue: true, variableName: 'fin_margin_cost', syncFromVariable: true,
    trackColor: '#E3D9BF', fillColor: C.goldDeep, thumbColor: C.pine, textColor: C.ink, fontSize: 21,
  });
  const readout = group(
    [
      shape('roundRect', { id: 'fin-margin-live-bg', name: '实时测算面板底板', x: 0, y: 0, width: 800, height: 166, radius: 24, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.gold, width: 1.5 }, shadow: darkShadow }),
      t({ id: 'fin-margin-live-title', name: '实时测算标题', x: 28, y: 12, width: 500, height: 32, text: '实时测算 · 毛利与毛利率', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', letterSpacing: 1 } }),
      t({ id: 'fin-margin-live-line1', name: '实时毛利（动态）', x: 28, y: 48, width: 744, height: 46, text: '毛利 = 收入 − 成本 = {{ round(fin_margin_rev - fin_margin_cost) }} 万元', style: { fontFamily: SERIF_FONT, fontSize: 29, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'fin-margin-live-line2', name: '实时毛利率（动态）', x: 28, y: 98, width: 744, height: 52, text: '毛利率 = 毛利 ÷ 收入 = {{ round((fin_margin_rev - fin_margin_cost) / fin_margin_rev * 100, 1) }}%', style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 800, color: C.goldLight, valign: 'middle', lineHeight: 1.2 } }),
    ],
    { id: 'fin-margin-live', name: '实时测算面板', x: 120, y: 602, width: 800, height: 166 },
  );
  const diag = t({
    id: 'fin-margin-diag', name: '毛利率诊断（动态）', x: 122, y: 782, width: 800, height: 66,
    text: '{{ fin_margin_cost > fin_margin_rev ? "【毛利为负】成本高于收入，卖一单亏一单，要马上调整定价或成本结构。" : (fin_margin_rev - fin_margin_cost) / fin_margin_rev >= 0.4 ? "【高毛利】毛利率高于 40%：产品有较强的定价权或成本优势。" : (fin_margin_rev - fin_margin_cost) / fin_margin_rev >= 0.2 ? "【常见区间】毛利率 20%–40%：多数制造业在此区间，还要继续看期间费用与周转。" : "【低毛利】毛利率低于 20%：成本或价格承压，要检查采购、定价与产品结构。" }}',
    style: { fontSize: 19, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true },
  });
  const marginHint = t({
    id: 'fin-margin-hint', name: '本页操作提示', x: 120, y: 858, width: 800, height: 30,
    text: '口径：毛利率 = 毛利 ÷ 营业收入；营业利润率 = 营业利润 ÷ 营业收入；净利率 = 净利润 ÷ 营业收入。',
    style: { fontSize: 16.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  // 右：毛利率计算填空（计分题）
  const marginBlank = fillBlank({
    id: 'fin-margin-blank', name: '毛利率测算填空', x: 980, y: 280, width: 820, height: 424,
    prefix: '测算题 · 毛利率',
    question: '某公司营业收入 1,000 万元，营业成本 600 万元，则毛利为 ____ 万元，毛利率为 ____%。',
    blanks: [
      { id: 'fin-margin-blank-1', label: '第 1 空 · 毛利（万元）', placeholder: '填数字', answers: ['400', '400万', '400万元'], width: 150 },
      { id: 'fin-margin-blank-2', label: '第 2 空 · 毛利率（%）', placeholder: '填数字', answers: ['40', '40%', '40％'], width: 150 },
    ],
    explanation: '毛利 = 营业收入 − 营业成本 = 1,000 − 600 = 400 万元；毛利率 = 毛利 ÷ 营业收入 = 400 ÷ 1,000 = 40%。',
    correctText: '两空全对！毛利 400 万元，毛利率 40%。',
    wrongText: '再算一次：先减出毛利，再用毛利除以营业收入。',
    variableName: 'fin_margin_blank',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F4EFDF', inputBorder: '#CDBF9C', focusColor: C.mint, accent: C.mint,
      correctColor: '#1F8A63', wrongColor: C.red, fontSize: 19, questionSize: 22, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：三层利润说明
  const layers = noteStrip({
    id: 'fin-margin-layers', name: '三层利润说明卡', x: 980, y: 722, width: 820, height: 156, iconName: 'layers',
    title: '从毛利走到净利润', body: '毛利 − 税金及附加 − 期间费用 + 其他收益 = 营业利润；± 营业外收支 = 利润总额；− 所得税费用 = 净利润。每往下一层，就多扣一类“该扣的钱”。',
    titleSize: 22, bodySize: 18,
  });

  const { prev, cta } = navPair('fin-margin', '继续：利润表科目归类', 'fin-is-practice', { ctaWidth: 400 });
  const footer = footerText('fin-margin-footer', 8, '毛利与净利率测算');

  add(p, kicker, num, title, sub, revSlider, costSlider, readout, diag, marginHint, marginBlank, layers, prev, cta, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_margin_blank', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(revSlider, 'riseIn', { startMode: 'delay', delay: 250, duration: 560 });
  animate(costSlider, 'riseIn', { startMode: 'delay', delay: 330, duration: 560 });
  animate(readout, 'zoomIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(diag, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(marginHint, 'fadeIn', { startMode: 'delay', delay: 580, duration: 460 });
  animate(marginBlank, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(layers, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '我们来算一算利润表里最常用的一个指标——毛利率。请同学先看左侧：拖动“营业收入”滑块到 1,500 万，再拖动“营业成本”滑块到 900 万，看看下方实时测算怎么变。毛利 = 1,500 − 900 = 600 万，毛利率 = 600 ÷ 1,500 = 40%。再试一组：成本拖到比收入还高，毛利就会变成负数，说明卖一单亏一单。注意毛利率只是第一层：毛利还要减税金及附加、销售、管理、研发、财务费用，才得到营业利润；再加减营业外收支得到利润总额，最后减所得税才是净利润。请同学独立完成右侧测算题：收入 1,000 万、成本 600 万，毛利 400 万，毛利率 40%。按 R 可把滑块和题目一起重置。',
    goal: '会计算毛利与毛利率，理解三层利润的逐级扣减关系，并能根据毛利率高低做初步判断。',
    points: [
      '毛利 = 营业收入 − 营业成本；毛利率 = 毛利 ÷ 营业收入。',
      '毛利率 40% 以上通常说明有定价权或成本优势；20%–40% 是多数制造业常见区间；低于 20% 要警惕。',
      '营业利润率、净利率的分母都是营业收入，逐层扣掉税费、营业外收支与所得税。',
      '成本高于收入时毛利为负：卖得越多亏得越多，必须马上调整。',
    ],
    question: '毛利率 40% 一定比毛利率 20% 的公司更值得投资吗？',
    answer: '不一定。还要看费用率、周转速度与现金流：高毛利可能被高销售费用吃掉；低毛利公司若周转极快（如零售），靠规模也能赚到不错的 ROE。',
    operation: '拖动两个滑块改变营业收入与营业成本，观察实时毛利、毛利率与诊断提示的变化；在右侧填空题填写两个数字后提交；按 R 重置本页；点击「继续：利润表科目归类」进入第 9 页；按 F 切换全屏。',
    transition: '公式记住了，我们用两道练兵题检验：科目别放错位置，别归错利润层次。',
  });
  return p;
}

// ================================================================ 09 利润表科目归类与分层

function buildIsPracticePage(): Page {
  const p = page(
    'fin-is-practice',
    '利润表科目归类与分层',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-is-kicker', '02 · 利润表 · 归类与分层练兵');
  const num = pageNumBadge('fin-is-num', 9);
  const title = headingText('fin-is-title', '利润表练兵：科目别放错位置');
  const sub = leadText('fin-is-sub', '左边做「项目 ↔ 报表位置」连线配对，右边按科目参与的利润层次拖拽分类；两题都计分。');

  // 左：连线配对（计分题）
  const isMatch = matching({
    id: 'fin-is-match', name: '利润表项目与位置配对', x: 120, y: 280, width: 800, height: 528,
    prompt: '连线：把利润表项目与它在报表中的位置连起来',
    leftTitle: '利润表项目', rightTitle: '报表位置',
    pairs: [
      { id: 'fin-is-pair-1', left: '营业收入', right: '第一行：利润的起点' },
      { id: 'fin-is-pair-2', left: '营业成本', right: '收入之下：算毛利的扣减项' },
      { id: 'fin-is-pair-3', left: '管理费用', right: '期间费用：算营业利润时扣除' },
      { id: 'fin-is-pair-4', left: '营业外收入', right: '营业利润之下：影响利润总额' },
      { id: 'fin-is-pair-5', left: '所得税费用', right: '利润总额之下：算净利润' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'fin_is_match',
    explanation: '营业收入是起点；营业成本算毛利；管理费用属期间费用；营业外收入影响利润总额；所得税费用最后扣，得到净利润。',
    correctText: '五组科目配对无误！科目位置一目了然。',
    wrongText: '还有配对不正确，想想这个科目在利润表里排第几行。',
    style: {
      promptColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule, activeColor: '#FBF0D2',
      correctColor: '#1F8A63', wrongColor: C.red, accent: C.mint, fontSize: 18, radius: 18,
    },
    shadow: cardShadow,
  });

  // 右：拖拽分类（计分题）
  const isSort = sortable({
    id: 'fin-is-sort', name: '利润表科目层次拖拽分类', x: 980, y: 280, width: 820, height: 528,
    mode: 'classify', instantCheck: true,
    prompt: '拖拽分类：把科目放进它参与计算的那一层利润',
    items: [
      { id: 'fin-is-sort-1', text: '营业成本' },
      { id: 'fin-is-sort-2', text: '管理费用' },
      { id: 'fin-is-sort-3', text: '财务费用' },
      { id: 'fin-is-sort-4', text: '营业外收入' },
      { id: 'fin-is-sort-5', text: '营业外支出' },
      { id: 'fin-is-sort-6', text: '所得税费用' },
    ],
    categories: [
      { id: 'fin-is-cat-op', label: '计算营业利润时涉及', accepts: ['fin-is-sort-1', 'fin-is-sort-2', 'fin-is-sort-3'], color: C.mint },
      { id: 'fin-is-cat-total', label: '调整利润总额时涉及', accepts: ['fin-is-sort-4', 'fin-is-sort-5'], color: C.gold },
      { id: 'fin-is-cat-net', label: '计算净利润时扣除', accepts: ['fin-is-sort-6'], color: C.pine },
    ],
    shuffle: true, variableName: 'fin_is_sort',
    explanation: '营业成本、管理费用、财务费用都在计算营业利润时扣除；营业外收入与营业外支出在营业利润之下加减，用来算利润总额；所得税费用在利润总额之后扣除，最终得到净利润。',
    correctText: '分类正确！营业利润、利润总额、净利润三层的扣减项分得清清楚楚。',
    wrongText: '再想想每层利润的算法：先算营业利润，再加营业外收支得利润总额，最后扣所得税。',
    style: {
      promptColor: C.pine, itemBg: C.cream, itemBorder: '#CDBF9C', itemTextColor: C.ink,
      activeBg: '#FBF0D2', activeBorder: C.gold, correctColor: '#1F8A63', wrongColor: C.red, accent: C.mint, fontSize: 17, radius: 16,
    },
    shadow: cardShadow,
  });

  // 底部口诀
  const mnemonic = t({
    id: 'fin-is-mnemonic', name: '利润表记忆口诀', x: 120, y: 826, width: 1680, height: 44,
    text: '记忆口诀：收入减成本是毛利，毛利减税金费用是营业利润；加减营业外收支成利润总额，再扣所得税才是净利润。',
    background: { type: 'solid', color: C.goldPale }, radius: 22, padding: 6, style: { fontSize: 20, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-is', '继续：第 03 章 资产负债表', 'fin-ch3', { ctaWidth: 420, y: 916 });
  const hint = t({
    id: 'fin-is-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '配对与分类均为计分题，答错可重试，看提示会扣分；按 F 切换全屏。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-is-footer', 9, '利润表科目归类与分层');

  add(p, kicker, num, title, sub, isMatch, isSort, mnemonic, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_is_match', ''), act.setVar('fin_is_sort', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(isMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(isSort, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '两题练兵检验大家对利润表的熟悉程度。左边连线配对：营业收入是利润表第一行；营业成本紧随其后，用来算毛利；管理费用属于期间费用，在算营业利润时扣除；营业外收入在营业利润之下，影响利润总额；所得税费用在利润总额之后，用来算净利润。右边拖拽分类：把六个科目放进它们参与计算的利润层次——营业成本、管理费用、财务费用都在计算营业利润时扣除；营业外收入、营业外支出只调整利润总额；所得税费用在利润总额之后扣除，用来计算净利润。每题都可以重试三次，答错会自动出现提示；做完后带全班齐读下方口诀。',
    goal: '通过配对与分类两道练兵题，巩固利润表各科目的位置与营业利润、利润总额、净利润三层扣减关系。',
    points: [
      '利润表从营业收入开始，营业成本紧随其后用于计算毛利。',
      '销售、管理、研发、财务费用属于期间费用，在计算营业利润时扣除。',
      '营业外收入 / 支出位于营业利润之下，影响的是利润总额。',
      '所得税费用在利润总额之后扣除，最终得到净利润。',
    ],
    question: '“营业外收入”会让公司的营业利润增加吗？',
    answer: '不会。营业利润只计算与主营经营相关的收入、成本与期间费用；营业外收入在营业利润之下单独列示，只影响利润总额和净利润。',
    operation: '在左侧连线配对题中点击左右两项完成配对并提交；在右侧拖拽分类题中把科目放进对应的利润层次框（也可先点卡片再点分类框）；两题都可重试并查看提示；点击「继续：第 03 章 资产负债表」进入第 10 页；按 F 切换全屏。',
    transition: '利润表的三层利润都算清了，接下来翻到资产负债表，看看公司的家底。',
  });
  return p;
}

// ================================================================ 10 第 03 章 · 资产负债表（章节页）

function buildChapter3Page(): Page {
  const p = page(
    'fin-ch3',
    '第 03 章 · 资产负债表',
    { type: 'gradient', color: C.pineDeep, color2: '#124C3C', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'fin-ch3-halo', name: '章节光晕', x: 1180, y: 100, width: 600, height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const deco = icon({
    id: 'fin-ch3-deco', name: '章节装饰图层图标', x: 1560, y: 592, width: 190, height: 190,
    icon: 'layers', color: '#2F6E58', strokeWidth: 1.6, opacity: 0.85,
  });
  const kicker = chapterKicker('fin-ch3-kicker', 'CHAPTER 03 · 资产负债表 · BALANCE SHEET');
  const num = pageNumBadge('fin-ch3-num', 10, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-ch3-index', name: '章节大序号 03', x: 112, y: 142, width: 420, height: 190, text: '03', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-ch3-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '资产负债表\n家底快照',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-ch3-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-ch3-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '资产、负债与所有者权益的平衡',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-ch3-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '资产负债表是一张“公司照片”：左边是钱的去处，右边是钱的来源。本章用归类挑战、流动比率实验室和记忆翻牌把家底看透。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  const tasks = [
    { iconName: 'layers', title: '看懂一张表', body: '资产、负债与所有者权益三栏如何互相平衡' },
    { iconName: 'grid', title: '分清会计科目', body: '流动与非流动、应收与应付，一眼归对栏位' },
    { iconName: 'target', title: '玩转两个实验', body: '流动比率滑块实验室 + 财务术语记忆翻牌' },
  ];
  const missionChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-ch3-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 940, height: 340, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-ch3-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-ch3-mission-title', name: '章节任务标题', x: 102, y: 28, width: 640, height: 48, text: '财报任务 · 三件小事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-ch3-mission-tag', name: '章节任务标注', x: 720, y: 32, width: 190, height: 36, text: '本章共 5 页', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  tasks.forEach((item, i) => {
    const y = 104 + i * 76;
    missionChildren.push(
      icon({ id: `fin-ch3-task-icon-${i + 1}`, name: `任务图标 ${i + 1}`, x: 34, y: y + 6, width: 42, height: 42, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 12 }),
      t({ id: `fin-ch3-task-title-${i + 1}`, name: `任务标题 ${i + 1}`, x: 90, y, width: 300, height: 30, text: item.title, style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-ch3-task-body-${i + 1}`, name: `任务说明 ${i + 1}`, x: 90, y: y + 28, width: 810, height: 30, text: item.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const mission = group(missionChildren, { id: 'fin-ch3-mission', name: '第 03 章任务卡', x: 860, y: 216, width: 940, height: 340 });
  popOnClick(mission, '任务卡点击弹动');
  interact(mission, 'click', [act.audio('fin-audio-click', false)]);

  const hsPoint = hotspot({
    id: 'fin-ch3-hs-point', name: '热点 · 时点报表', x: 898, y: 612, width: 48, height: 48,
    label: '时点报表', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 340,
    tip: '资产负债表是时点报表：标题下面会写“某年某月某日”，像照片一样记录那一刻的家底；利润表和现金流量表则是期间报表。',
  });
  const hsNet = hotspot({
    id: 'fin-ch3-hs-net', name: '热点 · 什么是净资产', x: 1240, y: 612, width: 48, height: 48,
    label: '什么是净资产', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 340,
    tip: '所有者权益 = 资产 − 负债，也叫净资产，是股东在公司里真正拥有的部分，包括实收资本、资本公积、盈余公积与未分配利润。',
  });
  animate(hsPoint, 'pop', { trigger: 'click', duration: 360 });
  animate(hsNet, 'pop', { trigger: 'click', duration: 360 });
  interact(hsPoint, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsNet, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-ch3-hs-hint', name: '热点操作提示', x: 898, y: 676, width: 860, height: 34,
    text: '点击两个热点：分清“时点报表”与“净资产”两个关键概念。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  const cta = goldBtn({ id: 'fin-ch3-cta', name: '进入：资产负债表快照按钮', label: '进入：资产负债表快照', x: 120, y: 700, width: 408, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-balance')]);
  const skip = darkGhostBtn({ id: 'fin-ch3-skip', name: '直接去玩：记忆翻牌按钮', label: '直接去玩：记忆翻牌', x: 544, y: 706, width: 300, height: 56, icon: 'book', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-memory')]);
  const hint = t({
    id: 'fin-ch3-hint', name: '章节页操作提示', x: 120, y: 782, width: 720, height: 32,
    text: '点击按钮进入第 11 页读表，或直接跳到第 14 页玩记忆翻牌。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-ch3-footer', 10, '第 03 章 · 资产负债表：家底快照', true);

  add(p, halo, deco, kicker, num, bigIndex, title, rule, subtitle, desc, mission, hsPoint, hsNet, hsHint, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'float', { startMode: 'delay', delay: 0, duration: 6400 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(hsPoint, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsNet, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，欢迎来到第 3 章「资产负债表：家底快照」。请先看左侧的三个大字：03。这一章要完成三件事：看懂一张表、分清会计科目、玩转流动比率实验室和记忆翻牌。先看两个热点：第一，资产负债表是“时点报表”，像一张照片，记录某年某月某日那一刻的家底；第二，所有者权益也叫净资产，等于资产减负债，是股东真正拥有的部分。右侧任务卡提醒我们：资产在左边，钱的去处；负债和所有者权益在右边，钱的来源，两边永远相等。准备好后点「进入：资产负债表快照」，想直接挑战记忆翻牌的同学可以点「直接去玩：记忆翻牌」。',
    goal: '明确第 3 章的学习任务，区分时点报表与期间报表，理解净资产的含义。',
    points: [
      '资产负债表是时点报表（某年某月某日）；利润表、现金流量表是期间报表。',
      '所有者权益（净资产）= 资产 − 负债，包括实收资本、资本公积、盈余公积与未分配利润。',
      '左边是钱的去处（资产），右边是钱的来源（负债 + 所有者权益）。',
      '本章路线：资产负债表快照 → 资产与负债归类挑战 → 流动比率实验室 → 财务术语记忆翻牌。',
    ],
    question: '如果一家公司总资产很多，但净资产很少，说明了什么？',
    answer: '说明资产大部分是靠借来的钱支撑的（负债很高），财务杠杆高、抗风险能力相对弱；一旦经营下滑，利息与还本压力会很大。',
    operation: '点击两个圆形热点查看“时点报表”与“净资产”的说明；点击「进入：资产负债表快照」进入第 11 页，或点击「直接去玩：记忆翻牌」跳到第 14 页；按 F 切换全屏。',
    transition: '先把一张真实的资产负债表摊开来看：左边资产，右边负债与所有者权益。',
  });
  return p;
}

// ================================================================ 11 资产负债表：公司快照

function buildBalancePage(): Page {
  const p = page(
    'fin-balance',
    '资产负债表：公司快照',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-bal-kicker', '03 · 资产负债表 · THE SNAPSHOT');
  const num = pageNumBadge('fin-bal-num', 11);
  const title = headingText('fin-bal-title', '资产负债表：一张照片，拍下公司的家底');
  const sub = leadText('fin-bal-sub', '左边是钱的去处（资产），右边是钱的来源（负债与所有者权益）；两边永远相等。');

  // 左：资产表
  const assetsTable = table({
    id: 'fin-bal-assets', name: '资产方示例表', x: 120, y: 282, width: 530, height: 300,
    columns: ['资产项目', '金额（万）', '占比'],
    rows: [
      ['货币资金', '180', '18%'],
      ['应收账款', '240', '24%'],
      ['存货', '280', '28%'],
      ['固定资产', '300', '30%'],
      ['资产总计', '1,000', '100%'],
    ],
    columnWeights: [1.5, 0.95, 0.7],
    style: {
      headerBg: C.pine, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F0E2',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 18, headerFontSize: 18,
      paddingX: 14, rowHeight: 50, headerHeight: 48, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  // 中：负债与所有者权益表
  const claimsTable = table({
    id: 'fin-bal-claims', name: '负债与所有者权益示例表', x: 680, y: 282, width: 560, height: 300,
    columns: ['负债与所有者权益', '金额（万）', '占比'],
    rows: [
      ['短期借款', '200', '20%'],
      ['应付账款', '300', '30%'],
      ['长期借款', '100', '10%'],
      ['所有者权益（净资产）', '400', '40%'],
      ['负债与权益总计', '1,000', '100%'],
    ],
    columnWeights: [1.65, 0.95, 0.7],
    style: {
      headerBg: '#7A5509', headerColor: '#FBF3DF', rowBg: C.cream, altRowBg: '#F5F0E2',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 18, headerFontSize: 18,
      paddingX: 14, rowHeight: 50, headerHeight: 48, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });
  const tableCaption = t({
    id: 'fin-bal-caption', name: '示例数据说明', x: 120, y: 590, width: 1120, height: 28,
    text: '示例公司：资产总计 1,000 万 = 负债合计 600 万 + 所有者权益 400 万（实收资本 220 + 未分配利润 180）',
    style: { fontSize: 17.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  // 右：资金来源结构环图
  const fundChart = chart({
    id: 'fin-bal-chart', name: '资金来源结构环图', x: 1268, y: 282, width: 532, height: 306,
    chartType: 'donut', title: '资金来源结构（万元）',
    categories: ['流动负债 500', '长期借款 100', '所有者权益 400'],
    series: [{ name: '资金来源', values: [500, 100, 400], color: C.gold }],
    options: {
      palette: [C.gold, C.blue, C.mint], showLegend: true, showValues: true, showGrid: false, showAxis: false,
      yMin: 0, yMax: null, smooth: false, fontSize: 15, titleSize: 21, titleColor: C.pine, textColor: C.body,
      valuePrefix: '', valueSuffix: ' 万', donutInner: 0.58, background: C.cream, radius: 22, padding: 16, legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });
  const chartTip = group(
    [
      shape('roundRect', { id: 'fin-bal-chart-tip-bg', name: '资金来源提示底板', x: 0, y: 0, width: 500, height: 64, radius: 16, fill: { type: 'solid', color: C.pine }, stroke: { color: C.gold, width: 2 } }),
      icon({ id: 'fin-bal-chart-tip-icon', name: '资金来源提示图标', x: 14, y: 16, width: 32, height: 32, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'fin-bal-chart-tip-text', name: '资金来源提示文字', x: 56, y: 8, width: 428, height: 48, text: '资金来源：负债 600 万 + 所有者权益 400 万 = 资产 1,000 万。', style: { fontSize: 17, fontWeight: 600, color: C.onDark, valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'fin-bal-chart-tip', name: '资金来源提示卡（初始隐藏）', x: 1284, y: 296, width: 500, height: 64, visible: false },
  );
  interact(fundChart, 'hoverEnter', [act.show('fin-bal-chart-tip', 'rise')]);
  interact(fundChart, 'hoverLeave', [act.hide('fin-bal-chart-tip', 'fade')]);

  // 下方：读表四步
  const readStepper = stepper({
    id: 'fin-bal-stepper', name: '读资产负债表四步', x: 120, y: 630, width: 1060, height: 152,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'fin_bs_step',
    steps: [
      { id: 'fin-bal-step-1', title: '看资产结构', desc: '钱花在了哪里', icon: 'layers' },
      { id: 'fin-bal-step-2', title: '看负债结构', desc: '债主是谁、多久到期', icon: 'file' },
      { id: 'fin-bal-step-3', title: '看权益厚度', desc: '股东的家底厚不厚', icon: 'shield' },
      { id: 'fin-bal-step-4', title: '看两方平衡', desc: '资产 = 负债 + 权益', icon: 'check' },
    ],
    style: {
      accent: C.pine, doneColor: C.mint, lineColor: '#D6C9A8', titleColor: C.pine, descColor: C.body,
      cardBg: C.cream, borderColor: C.rule, titleSize: 19, descSize: 14, radius: 16,
    },
    shadow: cardShadow,
  });
  interact(readStepper, 'click', [act.audio('fin-audio-click', false)]);

  const readNote = noteStrip({
    id: 'fin-bal-note', name: '读表口诀便签', x: 120, y: 796, width: 1060, height: 100, iconName: 'lightbulb',
    title: '读表口诀', body: '资产是钱的去处，负债与权益是钱的来源；先看结构，再看期限，最后看短期债务能不能还上。',
    titleSize: 21, bodySize: 18,
  });

  // 右下：热点与易错速记
  const hsCurrent = hotspot({
    id: 'fin-bal-hs-current', name: '热点 · 流动与非流动', x: 1268, y: 620, width: 48, height: 48,
    label: '流动 vs 非流动', labelColor: C.pine, labelPosition: 'right', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '流动资产是一年内可变现的资产（货币资金、应收账款、存货等）；流动负债是一年内要偿还的债务（短期借款、应付账款等）。',
  });
  const hsNet = hotspot({
    id: 'fin-bal-hs-net', name: '热点 · 净资产', x: 1610, y: 620, width: 48, height: 48,
    label: '净资产', labelColor: C.pine, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 330,
    tip: '所有者权益 = 资产 − 负债，也叫净资产，是股东的剩余索取权：公司还清所有债务后剩下的才归股东。',
  });
  animate(hsCurrent, 'pop', { trigger: 'click', duration: 360 });
  animate(hsNet, 'pop', { trigger: 'click', duration: 360 });
  interact(hsCurrent, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsNet, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-bal-hs-hint', name: '热点操作提示', x: 1268, y: 684, width: 532, height: 34,
    text: '点击两个热点，分清流动与非流动、负债与净资产。',
    style: { fontSize: 17.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const quickCard = group(
    [
      shape('roundRect', { id: 'fin-bal-quick-bg', name: '易错对比卡底板', x: 0, y: 0, width: 532, height: 152, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'fin-bal-quick-title', name: '易错对比卡标题', x: 22, y: 12, width: 480, height: 34, text: '易错对比 · 收与付', style: { fontSize: 21, fontWeight: 700, color: C.pine, valign: 'middle' } }),
      t({ id: 'fin-bal-quick-body', name: '易错对比卡正文', x: 22, y: 48, width: 492, height: 94, text: '应收 = 别人欠我（资产）· 应付 = 我欠别人（负债）\n预收 = 欠客户的货（负债）· 预付 = 别人欠我的货（资产）', style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'fin-bal-quick', name: '易错对比速记卡', x: 1268, y: 730, width: 532, height: 152 },
  );

  const { prev, cta } = navPair('fin-bal', '继续：资产与负债归类挑战', 'fin-asset-sort', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-bal-hint', name: '本页操作提示', x: 740, y: 928, width: 800, height: 34,
    text: '点击步骤条看读表四步；悬停环图看资金来源提示；点击热点辨析易错科目。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-bal-footer', 11, '资产负债表：公司快照');

  add(p, kicker, num, title, sub, assetsTable, claimsTable, tableCaption, fundChart, chartTip, readStepper, readNote, hsCurrent, hsNet, hsHint, quickCard, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(assetsTable, 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(claimsTable, 'slideInLeft', { startMode: 'delay', delay: 340, duration: 600 });
  animate(tableCaption, 'fadeIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(fundChart, 'zoomIn', { startMode: 'delay', delay: 380, duration: 600 });
  animate(readStepper, 'riseIn', { startMode: 'delay', delay: 520, duration: 600 });
  animate(readNote, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(hsCurrent, 'zoomIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(hsNet, 'zoomIn', { startMode: 'delay', delay: 720, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 440 });
  animate(quickCard, 'slideInRight', { startMode: 'delay', delay: 700, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在我们把一张示例公司的资产负债表摊开来读。请看左边资产方：货币资金 180 万、应收账款 240 万、存货 280 万、固定资产 300 万，合计 1,000 万；右边的负债与所有者权益方：短期借款 200 万、应付账款 300 万、长期借款 100 万，负债合计 600 万；所有者权益 400 万。600 + 400 = 1,000，两边永远相等。再看右上角的环图：资金主要来自流动负债，其次是所有者权益和长期借款。下方四步读表法请依次点击：看资产结构、看负债结构、看权益厚度、看两方平衡。最后点两个热点：流动与非流动是看一年内能不能变现或要还；净资产是还清债后真正归股东的。记住易错对比：应收是资产、应付是负债；预收是负债、预付是资产。',
    goal: '读懂一张简化资产负债表：左右两边平衡，分清科目归属，掌握“资产结构—负债结构—权益厚度—两方平衡”的四步读表法。',
    points: [
      '资产 = 负债 + 所有者权益：左看钱的去处，右看钱的来源。',
      '资产合计 1,000 万 = 流动负债 500 万 + 长期借款 100 万 + 所有者权益 400 万。',
      '流动与非流动看期限：一年内变现或偿还的进入流动项目。',
      '易错点：应收 / 预付是资产，应付 / 预收是负债；所有者权益 = 净资产。',
    ],
    question: '如果一家公司货币资金很少、流动负债很高，你会担心什么？',
    answer: '担心短期偿债能力：一年内要还的钱多、手上现金少，一旦应收账款收不回来或银行不续贷，就可能出现流动性危机。',
    operation: '把鼠标移到右侧环图上查看资金来源提示，移出后收起；点击下方步骤条切换四步读表法；点击两个热点查看流动与非流动、净资产的解释；点击「继续：资产与负债归类挑战」进入第 12 页；按 F 切换全屏。',
    transition: '表看懂了，来一场归类挑战：这些科目，该放进哪一栏？',
  });
  return p;
}

// ================================================================ 12 资产与负债归类挑战

function buildAssetSortPage(): Page {
  const p = page(
    'fin-asset-sort',
    '资产与负债归类挑战',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-asset-kicker', '03 · 资产负债表 · 归类挑战');
  const num = pageNumBadge('fin-asset-num', 12);
  const title = headingText('fin-asset-title', '归类挑战：这些科目该进哪一栏？');
  const sub = leadText('fin-asset-sub', '左边把科目与所属报表栏位配对，右上方算一算权益与负债率，右下方记住易错科目。');

  // 左：科目配对（计分题）
  const assetMatch = matching({
    id: 'fin-asset-match', name: '会计科目与报表栏目配对', x: 120, y: 280, width: 820, height: 528,
    prompt: '连线：把这些会计科目与它所属的栏目配对',
    leftTitle: '会计科目', rightTitle: '所属栏目',
    pairs: [
      { id: 'fin-asset-pair-1', left: '应收账款', right: '资产 · 流动资产' },
      { id: 'fin-asset-pair-2', left: '存货', right: '资产 · 流动资产' },
      { id: 'fin-asset-pair-3', left: '短期借款', right: '负债 · 流动负债' },
      { id: 'fin-asset-pair-4', left: '长期借款', right: '负债 · 非流动负债' },
      { id: 'fin-asset-pair-5', left: '未分配利润', right: '所有者权益（净资产）' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'fin_asset_match',
    explanation: '应收、存货一年内变现，属于流动资产；短期借款一年内要还，是流动负债；长期借款期限超过一年，是非流动负债；未分配利润属于所有者权益。',
    correctText: '五组科目配对无误！科目归属清晰。',
    wrongText: '还有科目放错了栏位，按“资产 / 负债 / 权益”和期限再检查一遍。',
    style: {
      promptColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule, activeColor: '#FBF0D2',
      correctColor: '#1F8A63', wrongColor: C.red, accent: C.mint, fontSize: 18, radius: 18,
    },
    shadow: cardShadow,
  });

  // 右上：计算填空（计分题）
  const assetBlank = fillBlank({
    id: 'fin-asset-blank', name: '权益与负债率计算填空', x: 980, y: 280, width: 820, height: 380,
    prefix: '计算题 · 权益与负债率',
    question: '某公司资产 2,000 万元、负债 1,200 万元，则所有者权益为 ____ 万元，资产负债率为 ____%。',
    blanks: [
      { id: 'fin-asset-blank-1', label: '第 1 空 · 所有者权益（万元）', placeholder: '填数字', answers: ['800', '800万', '800万元'], width: 150 },
      { id: 'fin-asset-blank-2', label: '第 2 空 · 资产负债率（%）', placeholder: '填数字', answers: ['60', '60%', '60％'], width: 150 },
    ],
    explanation: '所有者权益 = 资产 − 负债 = 2,000 − 1,200 = 800 万元；资产负债率 = 负债 ÷ 资产 = 1,200 ÷ 2,000 = 60%。',
    correctText: '两空全对！权益 800 万元，资产负债率 60%。',
    wrongText: '再检查：权益是资产减负债，负债率的分母是资产。',
    variableName: 'fin_asset_blank',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F4EFDF', inputBorder: '#CDBF9C', focusColor: C.mint, accent: C.mint,
      correctColor: '#1F8A63', wrongColor: C.red, fontSize: 18.5, questionSize: 21.5, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：易错科目卡
  const quickCard = group(
    [
      shape('roundRect', { id: 'fin-asset-quick-bg', name: '易错科目速记底板', x: 0, y: 0, width: 820, height: 208, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-asset-quick-icon', name: '易错科目速记图标', x: 22, y: 20, width: 44, height: 44, icon: 'warning', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-asset-quick-title', name: '易错科目速记标题', x: 80, y: 22, width: 560, height: 38, text: '易错科目速记', style: { fontSize: 23, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-asset-quick-body', name: '易错科目速记正文', x: 26, y: 74, width: 768, height: 124, text: '应收 = 别人欠我（资产）· 应付 = 我欠别人（负债）\n预收 = 欠客户的货（负债）· 预付 = 别人欠我的货（资产）\n记法：“收”对应资产，“付”对应负债；再看一年内还是更久。', style: { fontSize: 18, fontWeight: 500, color: '#56431D', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'fin-asset-quick', name: '易错科目速记卡', x: 980, y: 676, width: 820, height: 208 },
  );
  const hs = hotspot({
    id: 'fin-asset-hs', name: '热点 · 预收为什么是负债', x: 1742, y: 690, width: 44, height: 44,
    label: '预收为什么是负债', labelColor: C.pine, labelPosition: 'left', color: C.red, pulse: true, tipWidth: 330,
    tip: '预收账款是客户先付钱、我们还欠着货，所以列入流动负债；预付账款是我们先付钱、对方还欠着货，属于流动资产。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });
  interact(hs, 'click', [act.audio('fin-audio-click', false)]);

  const mnemonic = t({
    id: 'fin-asset-mnemonic', name: '归类口诀', x: 120, y: 822, width: 820, height: 44,
    text: '记法：资产是我拥有的，负债是我欠别人的，权益是还清债后归股东的。',
    background: { type: 'solid', color: C.goldPale }, radius: 22, padding: 6, style: { fontSize: 18, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-asset', '继续：流动比率实验室', 'fin-liquidity', { ctaWidth: 380 });
  const hint = t({
    id: 'fin-asset-hint', name: '本页操作提示', x: 700, y: 928, width: 800, height: 34,
    text: '配对与填空均为计分题；点右上角热点看“预收为什么是负债”。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-asset-footer', 12, '资产与负债归类挑战');

  add(p, kicker, num, title, sub, assetMatch, assetBlank, quickCard, hs, mnemonic, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_asset_match', ''), act.setVar('fin_asset_blank', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(assetMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(assetBlank, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(quickCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(hs, 'zoomIn', { startMode: 'delay', delay: 620, duration: 480 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 640, duration: 540 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页是归类挑战。先看左边连线配对：应收账款和存货都是一年内能变现的，属于流动资产；短期借款一年内要还，是流动负债；长期借款期限超过一年，是非流动负债；未分配利润属于所有者权益，也就是净资产。再看右上方的计算题：资产 2,000 万、负债 1,200 万，权益 = 2,000 − 1,200 = 800 万，资产负债率 = 1,200 ÷ 2,000 = 60%。最后带学生看右下角易错科目：应收、预付是资产；应付、预收是负债。可以请学生点开热点，解释“预收为什么是负债”——因为客户先付了钱，我们还欠着货。',
    goal: '通过配对与计算两题，准确判断常见会计科目属于资产、负债还是所有者权益，并会计算权益与资产负债率。',
    points: [
      '应收账款、存货 = 流动资产；短期借款 = 流动负债；长期借款 = 非流动负债。',
      '未分配利润属于所有者权益（净资产），是历年利润留存下来的部分。',
      '所有者权益 = 资产 − 负债；资产负债率 = 负债 ÷ 资产。',
      '应收 / 预付是资产，应付 / 预收是负债：记住“收”与“付”的方向。',
    ],
    question: '“预收账款”明明收到了钱，为什么反而是负债？',
    answer: '因为收到钱的同时承担了“未来要交货”的义务：货还没发，客户的钱还不能算收入，只能先记为一项负债，等交货后再转为收入。',
    operation: '完成左侧连线配对并提交；在右上填空题填写权益与负债率后提交；点击热点查看“预收为什么是负债”；点击「继续：流动比率实验室」进入第 13 页；按 F 切换全屏。',
    transition: '科目都归好位了，接下来用滑块测一测公司的短期偿债能力——流动比率。',
  });
  return p;
}

// ================================================================ 13 流动比率实验室

function buildLiquidityPage(): Page {
  const p = page(
    'fin-liquidity',
    '流动比率实验室',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-liq-kicker', '03 · 资产负债表 · 短期偿债能力');
  const num = pageNumBadge('fin-liq-num', 13);
  const title = headingText('fin-liq-title', '流动比率实验室：短期还债稳不稳？');
  const sub = leadText('fin-liq-sub', '拖动流动资产与流动负债两个滑块，实时算出流动比率，判断公司的短期偿债能力。');

  // 左：两个滑块
  const caSlider = slider({
    id: 'fin-liq-slider-ca', name: '流动资产滑块', x: 120, y: 300, width: 800, height: 132,
    label: '流动资产（万元）', min: 300, max: 3000, step: 100, value: 1500, unit: ' 万', decimals: 0,
    showValue: true, variableName: 'fin_ca', syncFromVariable: true,
    trackColor: '#E3D9BF', fillColor: C.pine, thumbColor: C.gold, textColor: C.ink, fontSize: 21,
  });
  const clSlider = slider({
    id: 'fin-liq-slider-cl', name: '流动负债滑块', x: 120, y: 446, width: 800, height: 132,
    label: '流动负债（万元）', min: 300, max: 3000, step: 100, value: 1000, unit: ' 万', decimals: 0,
    showValue: true, variableName: 'fin_cl', syncFromVariable: true,
    trackColor: '#E3D9BF', fillColor: C.goldDeep, thumbColor: C.pine, textColor: C.ink, fontSize: 21,
  });

  // 左：实时测算面板
  const readout = group(
    [
      shape('roundRect', { id: 'fin-liq-live-bg', name: '流动比率实时面板底板', x: 0, y: 0, width: 800, height: 190, radius: 24, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.gold, width: 1.5 }, shadow: darkShadow }),
      t({ id: 'fin-liq-live-title', name: '流动比率实时面板标题', x: 28, y: 12, width: 500, height: 30, text: '实时测算 · 流动比率', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', letterSpacing: 1 } }),
      t({ id: 'fin-liq-live-formula', name: '流动比率公式（动态）', x: 28, y: 44, width: 744, height: 52, text: '流动比率 = 流动资产 ÷ 流动负债 = {{ round(fin_ca / fin_cl, 2) }}', style: { fontFamily: SERIF_FONT, fontSize: 31, fontWeight: 800, color: C.goldLight, valign: 'middle', lineHeight: 1.2 } }),
      t({
        id: 'fin-liq-live-diag', name: '流动比率诊断（动态）', x: 28, y: 102, width: 744, height: 60,
        text: '{{ fin_ca / fin_cl >= 2 ? "【充足】流动比率 ≥ 2：流动资产是流动负债的两倍以上，短期偿债能力强；过高也可能意味着资金闲置。" : fin_ca / fin_cl >= 1 ? "【尚可】流动比率在 1–2 之间：短期偿债基本安全，要结合存货周转与应收账款回款速度判断。" : "【偏紧】流动比率低于 1：流动资产覆盖不了流动负债，存在短期流动性风险，要尽快回款或补充现金。" }}',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
      }),
      t({ id: 'fin-liq-live-note', name: '流动比率补充口径', x: 28, y: 162, width: 744, height: 22, text: '速动比率 =（流动资产 − 存货）÷ 流动负债；存货占比越高，越要单独看速动比率。', style: { fontSize: 14.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' } }),
    ],
    { id: 'fin-liq-live', name: '流动比率实时测算面板', x: 120, y: 590, width: 800, height: 190 },
  );

  const resetBtn = goldBtn({ id: 'fin-liq-reset', name: '重置实验按钮', label: '重置实验', x: 120, y: 800, width: 224, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const hint = t({
    id: 'fin-liq-hint', name: '本页操作提示', x: 364, y: 810, width: 560, height: 34,
    text: '按 R 也可重置；把滑块拖到任意位置，观察诊断结论的变化。',
    style: { fontSize: 17.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });

  // 右：行业对照柱状图
  const liqChart = chart({
    id: 'fin-liq-chart', name: '同行业流动比率参考柱状图', x: 940, y: 280, width: 860, height: 420,
    chartType: 'bar', title: '同行业流动比率参考（倍）',
    categories: ['制造业', '零售业', '软件服务', '建筑施工', '本公司'],
    series: [{ name: '流动比率', values: [1.5, 1.1, 2.4, 1.3, 1.5], color: C.gold }],
    options: {
      palette: [C.pine, C.gold, C.mint], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 3, smooth: false, valuePrefix: '', valueSuffix: ' 倍', fontSize: 17, titleSize: 24,
      titleColor: C.pine, textColor: C.body, axisColor: '#B9AB88', gridColor: '#E7DEC6', barRadius: 10,
      background: C.cream, radius: 24, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartTip = group(
    [
      shape('roundRect', { id: 'fin-liq-chart-tip-bg', name: '行业对照提示底板', x: 0, y: 0, width: 500, height: 70, radius: 16, fill: { type: 'solid', color: C.pine }, stroke: { color: C.gold, width: 2 } }),
      icon({ id: 'fin-liq-chart-tip-icon', name: '行业对照提示图标', x: 14, y: 19, width: 32, height: 32, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'fin-liq-chart-tip-text', name: '行业对照提示文字', x: 56, y: 10, width: 430, height: 50, text: '本公司 1.5 倍：高于建筑施工与零售业，低于软件服务，处于中等水平。', style: { fontSize: 17, fontWeight: 600, color: C.onDark, valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'fin-liq-chart-tip', name: '行业对照提示卡（初始隐藏）', x: 972, y: 292, width: 500, height: 70, visible: false },
  );
  interact(liqChart, 'hoverEnter', [act.show('fin-liq-chart-tip', 'rise')]);
  interact(liqChart, 'hoverLeave', [act.hide('fin-liq-chart-tip', 'fade')]);

  const hs = hotspot({
    id: 'fin-liq-hs', name: '热点 · 2:1 是硬标准吗', x: 1708, y: 290, width: 44, height: 44,
    label: '2:1 是硬标准吗', labelColor: C.pine, labelPosition: 'left', color: C.red, pulse: true, tipWidth: 330,
    tip: '不是。2:1 只是传统经验法则；零售业靠快速周转，流动比率常低于 1.5；关键是有没有足够现金按时偿还短期债务。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });
  interact(hs, 'click', [act.audio('fin-audio-click', false)]);

  const formulaCard = noteStrip({
    id: 'fin-liq-formula', name: '公式与口径卡', x: 940, y: 716, width: 860, height: 166, iconName: 'layers',
    title: '公式与口径', body: '流动比率 = 流动资产 ÷ 流动负债\n速动比率 =（流动资产 − 存货）÷ 流动负债\n现金比率 = 货币资金 ÷ 流动负债',
    titleSize: 22, bodySize: 18.5,
  });

  const { prev, cta } = navPair('fin-liq', '继续：财务术语记忆翻牌', 'fin-memory', { ctaWidth: 400 });
  const footer = footerText('fin-liq-footer', 13, '流动比率实验室');

  add(p, kicker, num, title, sub, caSlider, clSlider, readout, resetBtn, hint, liqChart, chartTip, hs, formulaCard, prev, cta, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(caSlider, 'riseIn', { startMode: 'delay', delay: 250, duration: 560 });
  animate(clSlider, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(readout, 'zoomIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 500, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 460 });
  animate(liqChart, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(hs, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(formulaCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在做流动比率实验。初始状态下，流动资产 1,500 万、流动负债 1,000 万，流动比率 = 1,500 ÷ 1,000 = 1.5，提示“尚可”。请同学把流动资产拖到 2,400 万，比率变成 2.4，提示变成“充足”；再把流动负债拖到 2,000 万，比率降回 1.2；继续把流动负债拖到 2,400 万，比率低于 1，提示“偏紧”——这时流动资产已经覆盖不了流动负债，短期偿债有风险。再看右侧柱状图：制造业 1.5、零售业 1.1、软件服务 2.4、建筑施工 1.3，本公司 1.5 处于中等水平。注意：2:1 不是硬标准，行业差异很大，关键看现金能不能按时还债。点「重置实验」或按 R 回到初始数值。',
    goal: '会计算流动比率，理解 1 与 2 两个参考区间，并知道必须结合行业与资产质量判断短期偿债能力。',
    points: [
      '流动比率 = 流动资产 ÷ 流动负债；数值越高，短期偿债越有保障。',
      '低于 1 偏紧；1–2 尚可；≥ 2 充足；但不能只看数字，要看行业。',
      '零售业周转快、流动比率可偏低；软件服务现金多、比率往往更高。',
      '速动比率 =（流动资产 − 存货）÷ 流动负债；存货多的公司要单独看。',
    ],
    question: '为什么零售业的流动比率可以比制造业低很多？',
    answer: '零售业存货周转极快，商品很快变成现金，且很多销售是现款交易，短期回款有保障；制造业存货与应收账款周期更长，所以需要更高的流动比率作为缓冲。',
    operation: '拖动两个滑块调整流动资产与流动负债，观察流动比率与诊断提示的实时变化；把鼠标移到右侧柱状图上查看行业对照提示；点击热点了解 2:1 法则；点「重置实验」或按 R 恢复初始值；点击「继续：财务术语记忆翻牌」进入第 14 页；按 F 切换全屏。',
    transition: '数字玩熟了，来放松一下：翻开六张财务术语卡片，把今天的核心概念记牢。',
  });
  return p;
}

// ================================================================ 14 财务术语记忆翻牌

function buildMemoryPage(): Page {
  const p = page(
    'fin-memory',
    '财务术语记忆翻牌',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-mem-kicker', '03 · 资产负债表 · 记忆翻牌');
  const num = pageNumBadge('fin-mem-num', 14);
  const title = headingText('fin-mem-title', '记忆翻牌：把六个财务术语翻个面');
  const sub = leadText('fin-mem-sub', '先看正面的问题或公式，想好答案再翻卡片看答案核对；翻完可按 R 全部复位，重新抽背。');

  const cardSpecs = [
    {
      id: 'fin-mem-card-1', name: '翻牌 1 · 什么是毛利',
      frontTitle: '什么是毛利？', frontBody: '提示：从营业收入里先减掉哪一项？',
      frontBg: C.pine, frontColor: C.onDark, frontAccent: C.gold,
      backTitle: '毛利 = 收入 − 营业成本', backBody: '毛利先看产品本身赚不赚钱，是算营业利润的起点。', backAccent: C.mintDeep,
    },
    {
      id: 'fin-mem-card-2', name: '翻牌 2 · 资产负债率多少算高',
      frontTitle: '资产负债率 70% 算高吗？', frontBody: '提示：分母是资产还是权益？',
      frontBg: C.gold, frontColor: '#1F2A1B', frontAccent: C.pine,
      backTitle: '要和行业、现金流一起看', backBody: '一般 70% 以上要警惕，但零售、金融等行业天然高负债；关键看能否覆盖利息与还本。', backAccent: C.goldDeep,
    },
    {
      id: 'fin-mem-card-3', name: '翻牌 3 · 营业利润与利润总额',
      frontTitle: '营业利润和利润总额差在哪？', frontBody: '提示：营业外收支放在哪一层？',
      frontBg: '#1C5A47', frontColor: C.onDark, frontAccent: C.goldLight,
      backTitle: '差在“营业外收支”', backBody: '营业利润只算经营活动；加减营业外收入与支出后，才是利润总额。', backAccent: C.goldDeep,
    },
    {
      id: 'fin-mem-card-4', name: '翻牌 4 · 经营现金流为什么重要',
      frontTitle: '经营现金流为什么重要？', frontBody: '提示：利润和“真金白银”有什么区别？',
      frontBg: '#8A6208', frontColor: '#FBF3DF', frontAccent: C.goldLight,
      backTitle: '它是分红的底气', backBody: '经营活动现金流来自主营业务，是还债、分红与再投资的真金白银，比利润更难“修饰”。', backAccent: C.mintDeep,
    },
    {
      id: 'fin-mem-card-5', name: '翻牌 5 · ROE 衡量什么',
      frontTitle: 'ROE 衡量什么？', frontBody: '提示：分子是净利润，分母是谁？',
      frontBg: C.pineMid, frontColor: C.onDark, frontAccent: C.gold,
      backTitle: '净资产收益率', backBody: 'ROE = 净利润 ÷ 平均所有者权益，衡量股东投入的每一块钱能赚回多少。', backAccent: C.mintDeep,
    },
    {
      id: 'fin-mem-card-6', name: '翻牌 6 · 流动比率 2:1 是硬标准吗',
      frontTitle: '流动比率 2:1 是硬标准吗？', frontBody: '提示：零售业和软件服务能一样比吗？',
      frontBg: C.pineSoft, frontColor: C.onDark, frontAccent: C.goldLight,
      backTitle: '不是，行业差异很大', backBody: '2:1 只是经验法则；关键是流动资产能否在一年内变现，按时偿还流动负债。', backAccent: C.goldDeep,
    },
  ];
  const cards = cardSpecs.map((spec, i) => {
    const card = flip({
      id: spec.id, name: spec.name,
      x: 120 + (i % 3) * 560, y: i < 3 ? 272 : 530, width: 540, height: 240,
      radius: 24, titleSize: 23, bodySize: 16.5, hint: '翻卡片看答案', shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: spec.frontColor, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: C.cream, color: C.ink, accent: spec.backAccent },
    });
    popOnClick(card, '翻牌点击弹动');
    interact(card, 'click', [
      act.audio('fin-audio-click', false),
      act.addVar('fin_mem_flips', '1'),
      act.branch(when('fin_mem_flips', 'eq', '6'), [act.show('fin-mem-confetti', 'none'), act.audio('fin-audio-sparkle', false)], []),
    ]);
    return card;
  });

  // 底部：计时器 + 抽背规则 + 复位 / 提示音 / 计数
  const memTimer = timer({
    id: 'fin-mem-timer', name: '抽背倒计时', x: 120, y: 786, width: 300, height: 118,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！先合上卡片回忆',
    style: { color: C.pine, bg: C.cream, borderColor: C.rule, accent: C.mint, fontSize: 34, radius: 20 },
    shadow: cardShadow,
  });
  const ruleCard = noteStrip({
    id: 'fin-mem-rule', name: '抽背规则便签', x: 442, y: 790, width: 760, height: 110, iconName: 'lightbulb',
    title: '抽背规则', body: '先只看正面自问自答，翻面核对后用一句话复述；翻牌次数达到 6 次，会撒下彩带庆祝。',
    titleSize: 21, bodySize: 17.5,
  });
  const resetBtn = goldBtn({ id: 'fin-mem-reset', name: '复位翻牌按钮', label: '复位翻牌', x: 1222, y: 818, width: 172, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 20 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const soundBtn = ghostBtn({ id: 'fin-mem-sound', name: '抽背提示音按钮', label: '提示音', x: 1408, y: 818, width: 158, height: 54, icon: 'music', iconPos: 'left', fontSize: 20 });
  addPress(soundBtn);
  interact(soundBtn, 'click', [act.audio('fin-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio(), act.audio('fin-audio-success', false)]);
  const countText = t({
    id: 'fin-mem-count', name: '翻牌次数计数（动态）', x: 1580, y: 818, width: 208, height: 54,
    text: '已翻 {{ fin_mem_flips }} 次',
    background: { type: 'solid', color: C.cream }, radius: 16, padding: 6,
    style: { fontSize: 20, fontWeight: 700, color: C.pine, align: 'center', valign: 'middle' },
  });

  const confetti = effect({
    id: 'fin-mem-confetti', name: '翻牌彩带特效', x: 120, y: 272, width: 1708, height: 520,
    kind: 'confetti', colors: [C.gold, C.mint, C.red, '#FFF3D0', '#FFD574'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = navPair('fin-mem', '继续：第 04 章 现金流量表', 'fin-ch4', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-mem-hint', name: '本页操作提示', x: 740, y: 928, width: 760, height: 34,
    text: '翻卡片看答案；按 R 复位全部卡片并清零计数；按 F 切换全屏。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-mem-footer', 14, '财务术语记忆翻牌');

  add(p, kicker, num, title, sub, ...cards, memTimer, ruleCard, resetBtn, soundBtn, countText, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('fin_mem_flips', '0'), act.hide('fin-mem-confetti', 'none')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  cards.forEach((card, i) => animate(card, 'card-flip', { startMode: 'delay', delay: 240 + i * 60, duration: 700 }));
  animate(memTimer, 'riseIn', { startMode: 'delay', delay: 600, duration: 540 });
  animate(ruleCard, 'riseIn', { startMode: 'delay', delay: 660, duration: 540 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 720, duration: 480 });
  animate(soundBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(countText, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用六张翻转卡片做当堂抽背。先请学生只看正面，把答案说给同桌听，再翻卡片看答案核对：①毛利等于收入减营业成本；②资产负债率 70% 算不算高，要和行业、现金流一起看；③营业利润和利润总额差在营业外收支；④经营现金流是分红的底气；⑤ROE = 净利润 ÷ 平均所有者权益；⑥流动比率 2:1 不是硬标准，行业差异很大。每翻一张，右下角“已翻 x 次”会加 1，翻到 6 次会撒下彩带。可以点「抽背规则」旁的计时器做 45 秒限时抽背；想重来点「复位翻牌」或按 R，数字会清零、卡片全部翻回正面。',
    goal: '通过“先想后翻”的六张卡片，把利润、资产负债、现金流与核心比率的口径记牢，能用自己的话复述。',
    points: [
      '毛利 = 营业收入 − 营业成本；是利润表的第一层利润。',
      '营业利润与利润总额的差别在“营业外收支”。',
      '经营现金流来自主营业务，是还债、分红与再投资的真金白银。',
      'ROE 衡量股东回报；流动比率与资产负债率都要结合行业判断。',
    ],
    question: '六张卡片里，哪一条最容易被答错？错在哪里？',
    answer: '常见错误是把“流动比率 2:1”当成硬标准，或者把营业外收入算进营业利润；前者忽略了行业差异，后者混淆了营业利润与利润总额的层级。',
    operation: '点击任意卡片翻面查看答案，计数实时加 1，达到 6 次触发彩带特效；点击计时器开始 45 秒倒计时；点「复位翻牌」或按 R 复位全部卡片并清零计数；点「提示音」试听提示音；点击「继续：第 04 章 现金流量表」进入第 15 页；按 F 切换全屏。',
    transition: '术语都记住了，我们进入第 4 章，看看公司的“真金白银”——现金流量表。',
  });
  return p;
}

// ================================================================ 15 第 04 章 · 现金流量表（章节页）

function buildChapter4Page(): Page {
  const p = page(
    'fin-ch4',
    '第 04 章 · 现金流量表',
    { type: 'gradient', color: C.pineDeep, color2: '#0F4638', angle: 128 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'fin-ch4-halo', name: '章节光晕', x: 1180, y: 90, width: 600, height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const deco = icon({
    id: 'fin-ch4-deco', name: '章节装饰现金流循环图标', x: 1560, y: 592, width: 190, height: 190,
    icon: 'refresh', color: '#2F6E58', strokeWidth: 1.6, opacity: 0.85,
  });
  const kicker = chapterKicker('fin-ch4-kicker', 'CHAPTER 04 · 现金流量表 · CASH FLOW');
  const num = pageNumBadge('fin-ch4-num', 15, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-ch4-index', name: '章节大序号 04', x: 112, y: 142, width: 420, height: 190, text: '04', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-ch4-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '现金流量表\n真金白银',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-ch4-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-ch4-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '经营、投资、筹资三类现金流',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-ch4-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '利润表说公司“赚了多少”，现金流量表回答“钱有没有回来”。本章认三类现金流、学净现比，再帮一家有利润却缺钱的公司找出病因。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  const tasks = [
    { iconName: 'refresh', title: '认清三类现金流', body: '经营、投资、筹资——钱的来路与去处' },
    { iconName: 'search', title: '学会看“净现比”', body: '经营现金流 ÷ 净利润，检验利润的含金量' },
    { iconName: 'zap', title: '情景推演与限时抢答', body: '帮星禾食品找出“有利润却缺钱”的病根' },
  ];
  const missionChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-ch4-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 940, height: 340, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-ch4-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-ch4-mission-title', name: '章节任务标题', x: 102, y: 28, width: 640, height: 48, text: '财报任务 · 三件小事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-ch4-mission-tag', name: '章节任务标注', x: 720, y: 32, width: 190, height: 36, text: '本章共 5 页', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  tasks.forEach((item, i) => {
    const y = 104 + i * 76;
    missionChildren.push(
      icon({ id: `fin-ch4-task-icon-${i + 1}`, name: `任务图标 ${i + 1}`, x: 34, y: y + 6, width: 42, height: 42, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 12 }),
      t({ id: `fin-ch4-task-title-${i + 1}`, name: `任务标题 ${i + 1}`, x: 90, y, width: 340, height: 30, text: item.title, style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-ch4-task-body-${i + 1}`, name: `任务说明 ${i + 1}`, x: 90, y: y + 28, width: 810, height: 30, text: item.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const mission = group(missionChildren, { id: 'fin-ch4-mission', name: '第 04 章任务卡', x: 860, y: 216, width: 940, height: 340 });
  popOnClick(mission, '任务卡点击弹动');
  interact(mission, 'click', [act.audio('fin-audio-click', false)]);

  const hsBasis = hotspot({
    id: 'fin-ch4-hs-basis', name: '热点 · 收付实现制', x: 898, y: 612, width: 48, height: 48,
    label: '收付实现制', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 340,
    tip: '现金流量表按收付实现制编制：钱实际收到或付出才记账。利润表按权责发生制：签合同、发货就确认收入，所以“有利润”不等于“有现金”。',
  });
  const hsCashRatio = hotspot({
    id: 'fin-ch4-hs-cashratio', name: '热点 · 净现比', x: 1240, y: 612, width: 48, height: 48,
    label: '净现比', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 340,
    tip: '净现比 = 经营活动现金流净额 ÷ 净利润。长期接近或大于 1，说明利润含金量高；长期明显小于 1，要警惕应收账款和存货占用资金。',
  });
  animate(hsBasis, 'pop', { trigger: 'click', duration: 360 });
  animate(hsCashRatio, 'pop', { trigger: 'click', duration: 360 });
  interact(hsBasis, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsCashRatio, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-ch4-hs-hint', name: '热点操作提示', x: 898, y: 676, width: 860, height: 34,
    text: '点击两个热点：区分收付实现制与权责发生制，记住净现比。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  const cta = goldBtn({ id: 'fin-ch4-cta', name: '进入：三类现金流按钮', label: '进入：三类现金流', x: 120, y: 700, width: 372, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-cashflow')]);
  const skip = darkGhostBtn({ id: 'fin-ch4-skip', name: '直接去抢答：现金流限时赛按钮', label: '直接去抢答：限时赛', x: 508, y: 706, width: 312, height: 56, icon: 'zap', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-quickfire')]);
  const hint = t({
    id: 'fin-ch4-hint', name: '章节页操作提示', x: 120, y: 782, width: 720, height: 32,
    text: '点击按钮进入第 16 页读表，或直接跳到第 19 页做限时抢答。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-ch4-footer', 15, '第 04 章 · 现金流量表：真金白银', true);

  add(p, halo, deco, kicker, num, bigIndex, title, rule, subtitle, desc, mission, hsBasis, hsCashRatio, hsHint, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'spinLoop', { startMode: 'delay', delay: 0, duration: 14000 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(hsBasis, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsCashRatio, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，第 4 章我们来看“真金白银”——现金流量表。先看两个热点：第一，现金流量表按“收付实现制”记账，钱真正收到或付出去才算数；利润表按“权责发生制”，发了货就确认收入，所以有利润不一定有现金。第二，净现比 = 经营活动现金流 ÷ 净利润：长期大于或接近 1，说明利润含金量高；长期小于 1，就要警惕应收账款和存货把资金占走了。再看任务卡：这一章我们要认清三类现金流、学会看净现比，还要帮一家“净利润 200 万、经营现金流 −260 万”的公司找出病因，最后来一场 60 秒限时抢答。点「进入：三类现金流」开始，或者点「直接去抢答：限时赛」直接挑战。',
    goal: '理解收付实现制与权责发生制的区别，记住净现比的含义，明确第 4 章的学习路线。',
    points: [
      '现金流量表按收付实现制编制；利润表按权责发生制编制。',
      '净现比 = 经营活动现金流净额 ÷ 净利润；长期 < 1 要警惕利润“纸面化”。',
      '三类现金流：经营（造血）、投资（建能力）、筹资（找钱）。',
      '本章路线：三类现金流 → 现金流归类与勾稽 → 情景决策 → 限时抢答。',
    ],
    question: '一家公司净利润 200 万，经营现金流却是 −260 万，可能发生了什么？',
    answer: '常见原因是赊销扩张（收入确认了但钱没收回来，应收账款大增）和存货积压（钱变成了货），利润停留在“应收”和“仓库”里，没有变成现金。',
    operation: '点击两个圆形热点查看“收付实现制”与“净现比”的说明；点击「进入：三类现金流」进入第 16 页，或点击「直接去抢答：限时赛」跳到第 19 页；按 F 切换全屏。',
    transition: '先认识三类现金流：钱从哪来、又花到哪去。',
  });
  return p;
}

// ================================================================ 16 三类现金流：钱的来路与去处

function buildCashflowPage(): Page {
  const p = page(
    'fin-cashflow',
    '三类现金流：钱的来路与去处',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-cf-kicker', '04 · 现金流量表 · CASH FLOW');
  const num = pageNumBadge('fin-cf-num', 16);
  const title = headingText('fin-cf-title', '现金流量表：三类现金流，看清钱的来路与去处');
  const sub = leadText('fin-cf-sub', '利润表看“赚了多少”，现金流量表看“钱有没有回来”——按经营、投资、筹资三类分别列示。');

  // 三张现金流卡片
  const cardData = [
    { key: 'op', title: '经营活动', iconName: 'refresh', tag: '造血', accent: C.pine, tint: '#DCEBE5', body: '企业日常经营产生的现金：销售商品收到的钱，采购、发工资、交税付出去的钱。', value: '示例：+160 万（收现大于付现）' },
    { key: 'inv', title: '投资活动', iconName: 'briefcase', tag: '建能力', accent: C.goldDeep, tint: '#FBE7BC', body: '买卖长期资产与对外投资的现金：购建厂房设备、买理财、收回投资等。', value: '示例：−120 万（花钱建生产线）' },
    { key: 'fin', title: '筹资活动', iconName: 'users', tag: '找钱', accent: C.blue, tint: '#DCE9F2', body: '与股东和债主之间的现金往来：借款、还款、增资、分红等。', value: '示例：+40 万（银行借款增加）' },
  ];
  const cashCards = cardData.map((item, i) => {
    const id = `fin-cf-card-${item.key}`;
    const card = group(
      [
        shape('roundRect', { id: `${id}-bg`, name: `${item.title}卡底板`, x: 0, y: 0, width: 540, height: 210, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${id}-icon`, name: `${item.title}图标`, x: 24, y: 20, width: 48, height: 48, icon: item.iconName, color: item.accent, strokeWidth: 2.1, background: { type: 'solid', color: item.tint }, radius: 14 }),
        t({ id: `${id}-title`, name: `${item.title}标题`, x: 86, y: 24, width: 260, height: 40, text: item.title, style: { fontSize: 25, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${id}-tag`, name: `${item.title}标签`, x: 388, y: 26, width: 128, height: 34, text: item.tag, background: { type: 'solid', color: item.tint }, radius: 17, style: { fontSize: 17, fontWeight: 700, color: item.accent, align: 'center', valign: 'middle' } }),
        t({ id: `${id}-body`, name: `${item.title}说明`, x: 26, y: 82, width: 488, height: 78, text: item.body, style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
        t({ id: `${id}-value`, name: `${item.title}示例`, x: 26, y: 166, width: 488, height: 32, text: item.value, style: { fontSize: 19, fontWeight: 700, color: item.accent, valign: 'middle' } }),
      ],
      { id, name: `${item.title}卡片`, x: 120 + i * 560, y: 280, width: 540, height: 210 },
    );
    popOnClick(card, `${item.title}卡点击弹动`);
    interact(card, 'click', [act.audio('fin-audio-click', false)]);
    return card;
  });

  // 左下：现金流量表摘要
  const cfTable = table({
    id: 'fin-cf-table', name: '现金流量表摘要', x: 120, y: 510, width: 760, height: 290,
    columns: ['项目', '金额（万元）', '说明'],
    rows: [
      ['经营活动现金流净额', '+160', '主营收到真金白银'],
      ['投资活动现金流净额', '−120', '购建生产线设备'],
      ['筹资活动现金流净额', '+40', '银行借款增加'],
      ['现金及现金等价物净增加额', '+80', '三类现金之和'],
      ['期末现金及现金等价物余额', '180', '期初 100 + 80'],
    ],
    columnWeights: [1.95, 0.95, 1.6],
    style: {
      headerBg: C.pine, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F0E2',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 16.5, headerFontSize: 17,
      paddingX: 12, rowHeight: 48, headerHeight: 46, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  // 中下：净现比（利润的含金量）
  const qualityCard = group(
    [
      shape('roundRect', { id: 'fin-cf-quality-bg', name: '净现比卡底板', x: 0, y: 0, width: 420, height: 290, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-cf-quality-icon', name: '净现比图标', x: 26, y: 20, width: 44, height: 44, icon: 'search', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-cf-quality-title', name: '净现比标题', x: 82, y: 22, width: 250, height: 40, text: '利润的含金量', style: { fontSize: 23, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-cf-quality-formula', name: '净现比公式', x: 26, y: 86, width: 368, height: 38, text: '净现比 = 经营现金流 ÷ 净利润', style: { fontSize: 20, fontWeight: 700, color: '#56431D', valign: 'middle' } }),
      t({ id: 'fin-cf-quality-value', name: '净现比示例', x: 26, y: 128, width: 368, height: 54, text: '160 ÷ 200 = 0.8', style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.goldInk, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'fin-cf-quality-note', name: '净现比说明', x: 26, y: 192, width: 368, height: 84, text: '长期小于 1，说明利润没有变成现金，要警惕应收账款与存货占用。', style: { fontSize: 17, fontWeight: 500, color: '#6B4A07', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fin-cf-quality', name: '净现比卡片', x: 920, y: 510, width: 420, height: 290 },
  );

  // 右下：现金净增加怎么来
  const threeCard = group(
    [
      shape('roundRect', { id: 'fin-cf-three-bg', name: '现金净增加卡底板', x: 0, y: 0, width: 440, height: 290, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'fin-cf-three-title', name: '现金净增加卡标题', x: 26, y: 16, width: 388, height: 40, text: '现金净增加怎么来', style: { fontSize: 23, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-cf-three-line', name: '三类现金流相加', x: 26, y: 70, width: 388, height: 34, text: '经营 +160　+ 投资 −120　+ 筹资 +40', style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' } }),
      shape('rect', { id: 'fin-cf-three-divider', name: '现金净增加分隔线', x: 26, y: 112, width: 388, height: 2, radius: 1, fill: { type: 'solid', color: C.rule } }),
      t({ id: 'fin-cf-three-result', name: '现金净增加结果', x: 26, y: 122, width: 388, height: 50, text: '= 现金净增加 +80 万元', style: { fontFamily: SERIF_FONT, fontSize: 29, fontWeight: 800, color: C.pine, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: 'fin-cf-three-balance', name: '期初到期末', x: 26, y: 182, width: 388, height: 34, text: '期初现金 100 → 期末现金 180', style: { fontSize: 20, fontWeight: 700, color: C.goldInk, valign: 'middle' } }),
      t({ id: 'fin-cf-three-note', name: '与资产负债表勾稽', x: 26, y: 222, width: 388, height: 48, text: '期末现金与资产负债表“货币资金”余额一致。', style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'fin-cf-three', name: '现金净增加卡片', x: 1360, y: 510, width: 440, height: 290 },
  );

  // 热点
  const hsBasis = hotspot({
    id: 'fin-cf-hs-basis', name: '热点 · 收付实现制', x: 1726, y: 436, width: 44, height: 44,
    label: '收付实现制', labelColor: C.pine, labelPosition: 'left', color: C.blue, pulse: true, tipWidth: 330,
    tip: '现金流量表按收付实现制编制：钱实际收到或付出才记账；利润表按权责发生制：发货就确认收入。所以有利润不等于有现金。',
  });
  const hsFcf = hotspot({
    id: 'fin-cf-hs-fcf', name: '热点 · 自由现金流', x: 1288, y: 522, width: 44, height: 44,
    label: '自由现金流', labelColor: C.pine, labelPosition: 'left', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '自由现金流 = 经营活动现金流净额 − 资本性支出（购建固定资产等支付的现金）。它才是能自由用于分红、还债与回购的钱。',
  });
  animate(hsBasis, 'pop', { trigger: 'click', duration: 360 });
  animate(hsFcf, 'pop', { trigger: 'click', duration: 360 });
  interact(hsBasis, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsFcf, 'click', [act.audio('fin-audio-click', false)]);

  const mnemonic = t({
    id: 'fin-cf-mnemonic', name: '现金流口诀', x: 120, y: 824, width: 1680, height: 44,
    text: '口诀：经营看造血，投资看花在哪，筹资看找谁要钱；三类现金相加 = 现金净增加，期末现金要和资产负债表对得上。',
    background: { type: 'solid', color: C.goldPale }, radius: 22, padding: 6, style: { fontSize: 20, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-cf', '继续：现金流归类与勾稽', 'fin-cash-sort', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-cf-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '点击三张卡片有弹动反馈；点击两个热点看“收付实现制”与“自由现金流”。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-cf-footer', 16, '三类现金流：钱的来路与去处');

  add(p, kicker, num, title, sub, ...cashCards, cfTable, qualityCard, threeCard, hsBasis, hsFcf, mnemonic, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(cashCards[0], 'riseIn', { startMode: 'delay', delay: 250, duration: 560 });
  animate(cashCards[1], 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(cashCards[2], 'riseIn', { startMode: 'delay', delay: 350, duration: 560 });
  animate(cfTable, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(qualityCard, 'zoomIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(threeCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 600 });
  animate(hsBasis, 'zoomIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(hsFcf, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 640, duration: 540 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现金流量表把公司的现金进出分成三类。第一类是经营活动：卖货收的钱、买原料、发工资、交税付的钱——这是公司的“造血”。示例里经营现金流 +160 万，说明主业收到了真金白银。第二类是投资活动：买生产线、买设备、买理财——这是“建能力”，示例 −120 万。第三类是筹资活动：向银行借钱、还钱、股东增资、分红——这是“找钱”，示例 +40 万。三类相加：160 − 120 + 40 = +80 万，就是现金净增加额；期初现金 100 万，期末 180 万，这个数和资产负债表上的货币资金对得上。中间这张卡片是净现比：经营现金流 ÷ 净利润 = 160 ÷ 200 = 0.8，小于 1，要打个问号。请同学点开“收付实现制”和“自由现金流”两个热点各看一遍。',
    goal: '能区分经营、投资、筹资三类现金流各自的典型业务，知道现金净增加额的计算与勾稽关系，理解净现比的含义。',
    points: [
      '经营活动 = 造血：销售收现、采购、工资、税费；投资活动 = 建能力：购建长期资产、对外投资；筹资活动 = 找钱：借款、还款、增资、分红。',
      '现金净增加额 = 经营 + 投资 + 筹资；期初现金 + 净增加 = 期末现金，与资产负债表“货币资金”勾稽。',
      '净现比 = 经营现金流 ÷ 净利润；示例 160 ÷ 200 = 0.8，低于 1 需要警惕。',
      '现金流量表按收付实现制编制，这是它与利润表最大的区别。',
    ],
    question: '为什么很多投资大师说“利润可以调节，现金流很难造假”？',
    answer: '利润按权责发生制确认，可以通过放宽信用、提前确认收入、变更折旧等手法调节；而经营现金流需要真实的钱进出银行账户，并且和期末现金余额、资产负债表互相勾稽，更难作假。',
    operation: '点击三张现金流卡片查看弹动反馈；点击“收付实现制”“自由现金流”两个热点查看名词解释；点击「继续：现金流归类与勾稽」进入第 17 页；按 F 切换全屏。',
    transition: '三类现金流的含义清楚了，来两道练兵题：配对业务属于哪类现金流，再算一算期末现金。',
  });
  return p;
}

// ================================================================ 17 现金流归类与勾稽

function buildCashSortPage(): Page {
  const p = page(
    'fin-cash-sort',
    '现金流归类与勾稽',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-cfs-kicker', '04 · 现金流量表 · 归类与勾稽');
  const num = pageNumBadge('fin-cfs-num', 17);
  const title = headingText('fin-cfs-title', '现金流练兵：一笔业务该进哪一类？');
  const sub = leadText('fin-cfs-sub', '左边把常见业务与所属现金流类别配对，右边用一道选择题检验“三类现金相加”的勾稽关系。');

  const cfMatch = matching({
    id: 'fin-cf-match', name: '业务与现金流类别配对', x: 120, y: 280, width: 820, height: 528,
    prompt: '连线：把业务与它所属的现金流量类别配对',
    leftTitle: '常见业务', rightTitle: '所属现金流类别',
    pairs: [
      { id: 'fin-cf-pair-1', left: '销售商品收到货款', right: '经营活动现金流入' },
      { id: 'fin-cf-pair-2', left: '支付员工工资', right: '经营活动现金流出' },
      { id: 'fin-cf-pair-3', left: '购建生产线支付现金', right: '投资活动现金流出' },
      { id: 'fin-cf-pair-4', left: '收到银行长期借款', right: '筹资活动现金流入' },
      { id: 'fin-cf-pair-5', left: '向股东分配现金股利', right: '筹资活动现金流出' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'fin_cf_match',
    explanation: '销售收款、付工资属于经营活动；购建生产线属于投资活动；借款与分红属于筹资活动。',
    correctText: '五组科目配对无误！业务归属一目了然。',
    wrongText: '还有业务归错类了：先问是日常经营、买卖资产，还是和股东债主往来。',
    style: {
      promptColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule, activeColor: '#FBF0D2',
      correctColor: '#1F8A63', wrongColor: C.red, accent: C.mint, fontSize: 18, radius: 18,
    },
    shadow: cardShadow,
  });

  const cfQuiz = quiz({
    id: 'fin-cf-quiz', name: '现金流勾稽小测', x: 980, y: 280, width: 820, height: 530,
    prefix: '勾稽小测',
    question: '经营 +160、投资 −120、筹资 +40，期初现金 100，期末现金是？',
    options: [
      { id: 'fin-cf-quiz-a', text: '80 万元', correct: false },
      { id: 'fin-cf-quiz-b', text: '180 万元', correct: true },
      { id: 'fin-cf-quiz-c', text: '100 万元', correct: false },
      { id: 'fin-cf-quiz-d', text: '260 万元', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_cf_q',
    explanation: '三类现金流相加：160 − 120 + 40 = +80 万元；期初现金 100 + 净增加 80 = 期末现金 180 万元。',
    correctText: '答对了！期末现金 = 100 + 80 = 180 万元。',
    wrongText: '先算三类之和，再加到期初现金上。',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 19, questionSize: 20, radius: 20,
    },
    shadow: cardShadow,
  });

  const mnemonic = t({
    id: 'fin-cfs-mnemonic', name: '现金流归类与勾稽口诀', x: 120, y: 824, width: 1680, height: 44,
    text: '口诀：卖货、付工资 → 经营；买设备、做投资 → 投资；借钱、还钱、分红 → 筹资。勾稽：经营 + 投资 + 筹资 = 现金净增加，期初 + 净增加 = 期末。',
    background: { type: 'solid', color: C.goldPale }, radius: 22, padding: 6, style: { fontSize: 19, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-cfs', '继续：情景决策 · 星禾食品', 'fin-scenario', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-cfs-hint', name: '本页操作提示', x: 740, y: 928, width: 800, height: 34,
    text: '配对与选择题均为计分题，答错可重试，看提示会扣分；按 F 切换全屏。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-cfs-footer', 17, '现金流归类与勾稽');

  add(p, kicker, num, title, sub, cfMatch, cfQuiz, mnemonic, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_cf_match', ''), act.setVar('fin_cf_q', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(cfMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(cfQuiz, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用两道题检验大家对三类现金流的掌握。左边连线配对：销售商品收到货款是经营活动现金流入；支付员工工资是经营活动现金流出；购建生产线支付现金是投资活动现金流出；收到银行长期借款是筹资活动现金流入；向股东分配现金股利是筹资活动现金流出。判断口诀是：先问这件事和什么有关——日常经营、长期资产，还是股东和债主。右边选择题：经营 +160、投资 −120、筹资 +40，三类相加等于 +80 万；期初现金 100 万加净增加 80 万，等于期末现金 180 万。提醒学生：投资和筹资的负号不要丢。做完题齐读下方口诀。',
    goal: '能准确判断常见业务所属的现金流类别，并能用“三类相加 + 期初现金”计算期末现金余额。',
    points: [
      '销售收款、支付工资 → 经营活动；购建生产线 → 投资活动；借款、分红 → 筹资活动。',
      '现金净增加额 = 经营 + 投资 + 筹资 = 160 − 120 + 40 = +80 万元。',
      '期末现金 = 期初现金 + 净增加额 = 100 + 80 = 180 万元。',
      '判断口诀：先看和什么有关——日常经营、长期资产，还是股东与债主。',
    ],
    question: '为什么“收到银行长期借款”不算经营活动现金流入？',
    answer: '借款是公司与债主之间的资金往来，属于融资行为（筹资活动），与日常销售、采购无关；哪怕借来的钱用于采购原材料，借款本身仍记筹资活动流入。',
    operation: '完成左侧连线配对题并提交；在右侧选择题中选择答案并提交，可查看解析；点击「继续：情景决策 · 星禾食品」进入第 18 页；按 F 切换全屏。',
    transition: '基本功练好了，接下来做一回财务顾问：帮星禾食品诊断“有利润却缺钱”的毛病。',
  });
  return p;
}

// ================================================================ 18 情景决策：星禾食品

function buildScenarioPage(): Page {
  const p = page(
    'fin-scenario',
    '情景决策：星禾食品',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-scen-kicker', '04 · 现金流量表 · 情景决策');
  const num = pageNumBadge('fin-scen-num', 18);
  const title = headingText('fin-scen-title', '情景决策：净利润 200 万，为什么还缺钱？');
  const sub = leadText('fin-scen-sub', '星禾食品 2026 年净利润 200 万元，经营现金流却是 −260 万元、年末现金只剩 60 万元。作为财务顾问，你怎么判断、怎么开方？');

  // 左：案例数据
  const caseTitle = t({
    id: 'fin-scen-case-title', name: '案例公司标题', x: 120, y: 278, width: 600, height: 42,
    text: '星禾食品 · 2026 年报摘要', style: { fontSize: 25, fontWeight: 700, color: C.pine, valign: 'middle' },
  });
  const caseTable = table({
    id: 'fin-scen-table', name: '星禾食品年报摘要表', x: 120, y: 326, width: 600, height: 350,
    columns: ['项目', '2026 年', '信号'],
    rows: [
      ['净利润', '200 万', '盈利'],
      ['经营活动现金流净额', '−260 万', '净流出'],
      ['应收账款', '较年初 +480 万', '激增'],
      ['存货', '较年初 +120 万', '增加'],
      ['短期借款', '较年初 +300 万', '增加'],
      ['期末现金', '60 万', '偏低'],
    ],
    columnWeights: [1.7, 1.4, 0.85],
    style: {
      headerBg: C.pine, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F0E2',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 16.5, headerFontSize: 16.5,
      paddingX: 12, rowHeight: 50, headerHeight: 44, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });
  const keyCard = group(
    [
      shape('roundRect', { id: 'fin-scen-key-bg', name: '找线索卡底板', x: 0, y: 0, width: 600, height: 184, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-scen-key-icon', name: '找线索图标', x: 22, y: 20, width: 44, height: 44, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-scen-key-title', name: '找线索标题', x: 80, y: 22, width: 480, height: 38, text: '读数据 · 找线索', style: { fontSize: 22, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-scen-key-body', name: '找线索正文', x: 26, y: 74, width: 548, height: 100, text: '利润 200 万为正，经营现金流 −260 万为负；应收 +480 万、存货 +120 万、短期借款 +300 万——利润去哪了？', style: { fontSize: 18, fontWeight: 500, color: '#56431D', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'fin-scen-key', name: '找线索卡', x: 120, y: 692, width: 600, height: 184 },
  );

  // 右：第 1 问
  const q1Options = [
    { id: 'fin-scen-q1-a', text: 'A. 产品大降价，毛利率明显下滑', correct: false },
    { id: 'fin-scen-q1-b', text: 'B. 赊销扩张：确认了收入，钱还没收回', correct: true },
    { id: 'fin-scen-q1-c', text: 'C. 银行要求提前偿还全部短期借款', correct: false },
  ];
  const q2Options = [
    { id: 'fin-scen-q2-a', text: 'A. 继续放宽账期，先把收入做大', correct: false },
    { id: 'fin-scen-q2-b', text: 'B. 收紧信用政策、加大催收，控制存货采购', correct: true },
    { id: 'fin-scen-q2-c', text: 'C. 卖掉全部固定资产，一次性补现金', correct: false },
  ];
  const optStyle = {
    background: '#F4EFDF', hoverBackground: '#ECE4CE', textColor: C.ink, fontSize: 19.5, fontWeight: 600,
    radius: 16, borderColor: '#CDBF9C', borderWidth: 1.5, paddingX: 18,
  };
  const popClips: Record<string, string> = {};
  const shakeClips: Record<string, string> = {};
  const optionNodes: ButtonNode[] = [];
  [...q1Options, ...q2Options].forEach((opt) => {
    const node = btn({
      id: opt.id, name: `选项 · ${opt.text}`, x: 28, y: 0, width: 984, height: 52, label: opt.text,
      icon: '', iconPosition: 'left', hoverEffect: 'lift', style: optStyle,
    });
    popClips[opt.id] = animate(node, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, name: '选项弹动' }).id;
    shakeClips[opt.id] = animate(node, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, name: '选项摇晃' }).id;
    optionNodes.push(node);
  });
  const findOption = (id: string): ButtonNode => optionNodes.find((item) => item.id === id)!;

  const buildQuestionPanel = (spec: { id: string; tag: string; question: string; options: typeof q1Options; visible: boolean }): GroupNode => {
    const tagNode = t({ id: `${spec.id}-tag`, name: '问题序号标签', x: 26, y: 20, width: 108, height: 34, text: spec.tag, background: { type: 'solid', color: C.gold }, radius: 17, style: { fontSize: 17, fontWeight: 700, color: C.pineDeep, align: 'center', valign: 'middle' } });
    const questionNode = t({ id: `${spec.id}-question`, name: '情景问题文本', x: 146, y: 16, width: 870, height: 42, text: spec.question, style: { fontSize: 22, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } });
    const children: SceneNode[] = [
      shape('roundRect', { id: `${spec.id}-bg`, name: '问题面板底板', x: 0, y: 0, width: 1040, height: 284, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      tagNode,
      questionNode,
      ...spec.options.map((opt, i) => {
        const node = findOption(opt.id);
        node.x = 28;
        node.y = 80 + i * 60;
        return node;
      }),
    ];
    return group(children, { id: spec.id, name: spec.tag === '第 1 问' ? '第 1 问面板' : '第 2 问面板', x: 760, y: spec.id === 'fin-scen-q1' ? 280 : 580, width: 1040, height: 284, visible: spec.visible });
  };
  const q1Panel = buildQuestionPanel({ id: 'fin-scen-q1', tag: '第 1 问', question: '利润增长、经营现金流却大幅流出，最可能的原因是什么？', options: q1Options, visible: true });
  const q2Panel = buildQuestionPanel({ id: 'fin-scen-q2', tag: '第 2 问', question: '作为财务顾问，你最应该给出的第一条建议是？', options: q2Options, visible: false });

  // 通关面板
  const winPanel = group(
    [
      shape('roundRect', { id: 'fin-scen-win-bg', name: '决策通关面板底板', x: 0, y: 0, width: 1040, height: 284, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: '#34D399', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'fin-scen-win-icon', name: '决策通关图标', x: 26, y: 22, width: 52, height: 52, icon: 'trophy', color: '#15803D', strokeWidth: 2.1, background: { type: 'solid', color: '#C9F1DC' }, radius: 14 }),
      t({ id: 'fin-scen-win-title', name: '决策通关标题', x: 96, y: 24, width: 900, height: 46, text: '决策正确！星禾食品的病因找到了', style: { fontSize: 25, fontWeight: 700, color: '#166534', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-scen-win-body', name: '决策通关正文', x: 28, y: 86, width: 984, height: 182, text: '病因：赊销扩张 + 存货增加，利润停留在应收账款和仓库里，经营现金流因此大额流出。\n药方：① 收紧信用政策、加大催收，把应收账款变回现金；② 按订单控制存货采购；③ 短期借款只是过桥，要盯紧还款节奏与现金余额。', style: { fontSize: 19, fontWeight: 500, color: '#1F5B3A', lineHeight: 1.68, wrap: true } }),
    ],
    { id: 'fin-scen-win', name: '决策通关面板（初始隐藏）', x: 760, y: 580, width: 1040, height: 284, visible: false },
  );

  const wrongToast = bannerGroup({
    id: 'fin-scen-wrong', name: '决策提醒横幅（初始隐藏）', x: 880, y: 650, width: 800, height: 100,
    iconName: 'warning', accent: C.goldDeep, bg: '#FFF4E5', stroke: C.gold,
    title: '再想一想', body: '先问自己：利润和现金的差额，被谁“占用”了？',
    titleColor: C.goldInk, bodyColor: '#6B4308', titleSize: 23, bodySize: 18,
  });
  const confetti = effect({
    id: 'fin-scen-confetti', name: '情景决策彩带特效', x: 760, y: 280, width: 1040, height: 600,
    kind: 'confetti', colors: [C.gold, C.mint, C.red, '#FFF3D0', '#8FDDBA'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const progressText = t({
    id: 'fin-scen-progress', name: '决策进度（动态）', x: 760, y: 878, width: 1040, height: 30,
    text: '{{ fin_scen_stage == "0" ? "第 1 问：先找病因" : fin_scen_stage == "1" ? "第 2 问：再开药方" : "已完成两问：病因与药方都找到了，点「继续」进入限时抢答。" }}',
    style: { fontSize: 17.5, fontWeight: 700, color: C.mintDeep, valign: 'middle' },
  });

  // 选项交互
  const handleWrong = (optId: string): Action[] => [
    act.play(optId, shakeClips[optId]),
    act.audio('fin-audio-alert', false),
    act.show('fin-scen-wrong', 'pop'),
    act.wait(1300),
    act.hide('fin-scen-wrong', 'fade'),
  ];
  q1Options.forEach((opt) => {
    const node = findOption(opt.id);
    addPress(node);
    interact(node, 'click', opt.correct
      ? [
          act.play(opt.id, popClips[opt.id]),
          act.audio('fin-audio-click', false),
          act.setVar('fin_scen_stage', '1'),
          act.wait(220),
          act.hide('fin-scen-q1', 'fade'),
          act.show('fin-scen-q2', 'rise'),
        ]
      : handleWrong(opt.id));
  });
  q2Options.forEach((opt) => {
    const node = findOption(opt.id);
    addPress(node);
    interact(node, 'click', opt.correct
      ? [
          act.play(opt.id, popClips[opt.id]),
          act.audio('fin-audio-click', false),
          act.setVar('fin_scen_stage', '2'),
          act.wait(220),
          act.hide('fin-scen-q2', 'fade'),
          act.hide('fin-scen-wrong', 'fade'),
          act.show('fin-scen-win', 'rise'),
          act.show('fin-scen-confetti', 'none'),
          act.audio('fin-audio-success', false),
        ]
      : handleWrong(opt.id));
  });

  // 底部按钮
  const resetBtn = goldBtn({ id: 'fin-scen-reset', name: '重新决策按钮', label: '重新决策', x: 120, y: 916, width: 196, height: 56, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const prev = ghostBtn({ id: 'fin-scen-prev', name: '上一页按钮', label: '上一页', x: 332, y: 916, width: 150, height: 56, icon: 'arrowLeft', iconPos: 'left', fontSize: 21 });
  addPress(prev);
  interact(prev, 'click', [act.prev()]);
  const cta = pineBtn({ id: 'fin-scen-cta', name: '继续：现金流限时抢答按钮', label: '继续：现金流限时抢答', x: 498, y: 916, width: 396, height: 56, icon: 'arrowRight', iconPos: 'right', fontSize: 22 });
  addPress(cta);
  interact(cta, 'click', [act.goto('fin-quickfire')]);
  const hint = t({
    id: 'fin-scen-hint', name: '本页操作提示', x: 912, y: 928, width: 780, height: 34,
    text: '两问依次作答，选错会摇晃提醒；点「重新决策」或按 R 可从头再来。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-scen-footer', 18, '情景决策：星禾食品');

  add(p, kicker, num, title, sub, caseTitle, caseTable, keyCard, q1Panel, q2Panel, winPanel, wrongToast, confetti, progressText, resetBtn, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('fin_scen_stage', '0'),
    act.hide('fin-scen-q2', 'none'),
    act.hide('fin-scen-win', 'none'),
    act.hide('fin-scen-wrong', 'none'),
    act.hide('fin-scen-confetti', 'none'),
    act.show('fin-scen-q1', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(caseTitle, 'riseIn', { startMode: 'delay', delay: 240, duration: 500 });
  animate(caseTable, 'slideInLeft', { startMode: 'delay', delay: 300, duration: 600 });
  animate(keyCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(q1Panel, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(progressText, 'fadeIn', { startMode: 'delay', delay: 560, duration: 460 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 820, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在请同学们当一回财务顾问。看左边的数据：星禾食品 2026 年净利润 200 万，是盈利的；但经营活动现金流净额 −260 万，年末现金只剩 60 万；再看变化：应收账款比年初增加 480 万，存货增加 120 万，短期借款增加 300 万。第一问：利润增长、现金流却大幅流出，最可能的原因是什么？选 A 降价、B 赊销扩张、C 银行提前收贷。请一位同学说理由——对，是 B：赊销扩张，货发出去了、收入确认了，但钱还挂在应收账款里，再加上存货多了 120 万，利润就“卡”在了应收和仓库里。第二问：作为顾问，第一条建议是什么？A 继续放宽账期是火上浇油，C 卖固定资产不可持续；正确的是 B：收紧信用政策、加大催收，同时控制存货采购。两问都答对后，页面会弹出通关面板和彩带。',
    goal: '能根据净利润与经营现金流的背离，识别“赊销扩张 + 存货积压”导致的现金流失血，并给出可执行的改进建议。',
    points: [
      '净利润为正、经营现金流为负：利润停留在应收账款和存货里，没有变成现金。',
      '线索：应收账款 +480 万、存货 +120 万、短期借款 +300 万，靠借钱维持周转。',
      '第一条建议：收紧信用政策、加大催收、按订单控制存货采购。',
      '短期借款只能过桥，要盯紧还款节奏和现金余额，避免资金链断裂。',
    ],
    question: '如果星禾食品不改变赊销政策，2027 年最可能发生什么？',
    answer: '应收账款继续膨胀，坏账风险上升；经营现金流持续为负，需要不断借新债还旧债，利息负担加重；一旦银行收紧贷款，就可能出现资金链断裂。',
    operation: '在第 1 问面板中点击一个选项作答，答对后自动进入第 2 问；在第 2 问中点击选项，答对后弹出通关面板并触发彩带；点「重新决策」或按 R 重置两问；点击「继续：现金流限时抢答」进入第 19 页；按 F 切换全屏。',
    transition: '诊断有思路了，接下来是 60 秒限时抢答，看看谁反应最快。',
  });
  return p;
}

// ================================================================ 19 现金流限时抢答

function buildQuickfirePage(): Page {
  const p = page(
    'fin-quickfire',
    '现金流限时抢答',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-qf-kicker', '04 · 现金流量表 · 限时抢答');
  const num = pageNumBadge('fin-qf-num', 19);
  const title = headingText('fin-qf-title', '限时抢答：三类现金流快速判断');
  const sub = leadText('fin-qf-sub', '60 秒内完成两道抢答题：每题 4 个选项，选完立即判断对错；右侧实时显示战况。');

  const quizStyle = {
    questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
    optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
    fontSize: 18.5, questionSize: 21, radius: 20,
  };

  const q1 = quiz({
    id: 'fin-qf-q1', name: '限时抢答第 1 题 · 经营现金流流入', x: 120, y: 280, width: 530, height: 590,
    prefix: '抢答 1 / 2',
    question: '下列各项中，属于经营活动现金流入的是？',
    options: [
      { id: 'fin-qf-q1-a', text: '向银行借入短期借款', correct: false },
      { id: 'fin-qf-q1-b', text: '收到客户预付的货款', correct: true },
      { id: 'fin-qf-q1-c', text: '处置一台旧设备收到的现金', correct: false },
      { id: 'fin-qf-q1-d', text: '收到股东追加的投资款', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_cf_q1',
    explanation: '预收货款属于销售商品收到的现金，是经营活动流入；借款、股东投资属筹资；处置设备属投资。',
    correctText: '答对了！预收货款是经营活动现金流入。',
    wrongText: '再看钱的来源：是日常卖货，还是借钱、卖设备、股东投钱？',
    style: quizStyle,
    shadow: cardShadow,
  });

  const q2 = quiz({
    id: 'fin-qf-q2', name: '限时抢答第 2 题 · 现金净增加额', x: 664, y: 280, width: 530, height: 590,
    prefix: '抢答 2 / 2',
    question: '经营 +80、投资 −50、筹资 +20，现金净增加额是？',
    options: [
      { id: 'fin-qf-q2-a', text: '+150 万元', correct: false },
      { id: 'fin-qf-q2-b', text: '+50 万元', correct: true },
      { id: 'fin-qf-q2-c', text: '−50 万元', correct: false },
      { id: 'fin-qf-q2-d', text: '+110 万元', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_cf_q2',
    explanation: '三类现金流相加：80 − 50 + 20 = +50 万元。',
    correctText: '答对了！80 − 50 + 20 = +50 万元。',
    wrongText: '注意投资现金流带负号：80 − 50 + 20。',
    style: quizStyle,
    shadow: cardShadow,
  });

  // 右列：计时器、规则、战况、重置
  const qfTimer = timer({
    id: 'fin-qf-timer', name: '抢答倒计时 60 秒', x: 1232, y: 280, width: 568, height: 168,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！可以先复盘再重来',
    style: { color: C.pine, bg: C.cream, borderColor: C.rule, accent: C.pine, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  const ruleCard = noteStrip({
    id: 'fin-qf-rule', name: '抢答规则便签', x: 1232, y: 466, width: 568, height: 208, iconName: 'zap',
    title: '抢答规则', body: '① 点计时器「开始」启动 60 秒倒计时；\n② 两题各 4 个选项，选完立即判对错；\n③ 答错可看解析并重试；点「重新开始」可重置两题与计时。',
    titleSize: 22, bodySize: 18,
  });

  const statusCard = group(
    [
      shape('roundRect', { id: 'fin-qf-status-bg', name: '实时战况卡底板', x: 0, y: 0, width: 568, height: 138, radius: 22, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.gold, width: 1.5 }, shadow: darkShadow }),
      t({ id: 'fin-qf-status-title', name: '实时战况标题', x: 26, y: 12, width: 300, height: 30, text: '实时战况', style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', letterSpacing: 1 } }),
      t({ id: 'fin-qf-status-line1', name: '第 1 题状态（动态）', x: 26, y: 50, width: 516, height: 34, text: '第 1 题：{{ fin_cf_q1 == "correct" ? "已答对" : fin_cf_q1 == "wrong" ? "已作答，继续加油" : "未作答" }}', style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
      t({ id: 'fin-qf-status-line2', name: '第 2 题状态（动态）', x: 26, y: 88, width: 516, height: 34, text: '第 2 题：{{ fin_cf_q2 == "correct" ? "已答对" : fin_cf_q2 == "wrong" ? "已作答，继续加油" : "未作答" }}', style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
    ],
    { id: 'fin-qf-status', name: '实时战况卡', x: 1232, y: 692, width: 568, height: 138 },
  );

  const resetBtn = goldBtn({ id: 'fin-qf-reset', name: '重新开始按钮', label: '重新开始', x: 1232, y: 848, width: 224, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const resetHint = t({
    id: 'fin-qf-reset-hint', name: '重置说明', x: 1470, y: 858, width: 330, height: 34,
    text: '重置两题与计时器', style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-qf', '继续：第 05 章 财务指标', 'fin-ch5', { ctaWidth: 400 });
  const hint = t({
    id: 'fin-qf-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '点计时器「开始」启动 60 秒倒计时；选完选项即判对错；点「重新开始」或按 R 重置。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-qf-footer', 19, '现金流限时抢答');

  add(p, kicker, num, title, sub, q1, q2, qfTimer, ruleCard, statusCard, resetBtn, resetHint, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_cf_q1', ''), act.setVar('fin_cf_q2', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(q1, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(q2, 'slideInLeft', { startMode: 'delay', delay: 330, duration: 600 });
  animate(qfTimer, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(ruleCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(statusCard, 'slideInRight', { startMode: 'delay', delay: 500, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 640, duration: 440 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一关是 60 秒限时抢答。先请全班一起看规则：点计时器旁的「开始」，倒计时 60 秒启动；左边两题各 4 个选项，选完立即判对错，答错可以看解析再试。第 1 题：下列各项中，属于经营活动现金流入的是？A 向银行借短期借款——筹资；B 收到客户预付的货款——对，属于销售商品收到的现金，是经营活动流入；C 处置旧设备——投资；D 股东追加投资——筹资。第 2 题：经营 +80、投资 −50、筹资 +20，现金净增加额是多少？80 − 50 + 20 = +50 万，选 B。答完后看右侧“实时战况”会显示每题的状态。时间到或想重来，点「重新开始」或按 R，两题、倒计时和变量都会重置。',
    goal: '在限时压力下快速判断三类现金流并完成现金净增加额口算，熟练使用收付实现制视角。',
    points: [
      '预收货款、销售收现属于经营活动现金流入；借款、股东投资属于筹资活动流入。',
      '处置旧设备属于投资活动现金流入。',
      '现金净增加额 = 经营 + 投资 + 筹资（注意投资与筹资的负号）。',
      '右侧“实时战况”随每道题的作答结果实时更新。',
    ],
    question: '为什么“收到客户预付的货款”属于经营活动，而不是筹资活动？',
    answer: '预收货款来自客户为购买商品提前付的钱，本质是日常销售业务的一部分，所以属于经营活动现金流入（销售商品、提供劳务收到的现金）；筹资活动只与股东、债主相关。',
    operation: '点计时器上的开始按钮启动 60 秒倒计时；在两道抢答题中分别点击选项，答错可重试查看解析；点「重新开始」或按 R 重置两题与计时；点击「继续：第 05 章 财务指标」进入第 20 页；按 F 切换全屏。',
    transition: '三类现金流和净现比都掌握了，第 5 章我们把分散的知识变成一张“公司体检单”——财务指标。',
  });
  return p;
}

// ================================================================ 20 第 05 章 · 财务指标（章节页）

function buildChapter5Page(): Page {
  const p = page(
    'fin-ch5',
    '第 05 章 · 财务指标',
    { type: 'gradient', color: C.pineDeep, color2: '#11493B', angle: 146 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'fin-ch5-halo', name: '章节光晕', x: 1180, y: 90, width: 600, height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const deco = icon({
    id: 'fin-ch5-deco', name: '章节装饰折线图标', x: 1560, y: 592, width: 190, height: 190,
    icon: 'chartLine', color: '#2F6E58', strokeWidth: 1.6, opacity: 0.85,
  });
  const kicker = chapterKicker('fin-ch5-kicker', 'CHAPTER 05 · 财务指标 · RATIO ANALYSIS');
  const num = pageNumBadge('fin-ch5-num', 20, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-ch5-index', name: '章节大序号 05', x: 112, y: 142, width: 420, height: 190, text: '05', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-ch5-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '财务指标\n公司体检单',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-ch5-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-ch5-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '四大能力与杜邦分析拆解',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-ch5-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '三张报表给出原始数字，财务指标把数字变成“体检分数”。本章用雷达图看四大能力，拆开 ROE 的三个因子，再打地鼠算清周转率。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  const tasks = [
    { iconName: 'chartBar', title: '指标仪表盘', body: '偿债、营运、盈利、成长四大能力，一屏看清' },
    { iconName: 'layers', title: '杜邦分析拆解', body: 'ROE = 净利率 × 总资产周转率 × 权益乘数' },
    { iconName: 'target', title: '快问快答与打地鼠', body: '算毛利率、ROE，再敲出存货周转率' },
  ];
  const missionChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-ch5-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 940, height: 340, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-ch5-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-ch5-mission-title', name: '章节任务标题', x: 102, y: 28, width: 640, height: 48, text: '财报任务 · 三件小事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-ch5-mission-tag', name: '章节任务标注', x: 720, y: 32, width: 190, height: 36, text: '本章共 5 页', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  tasks.forEach((item, i) => {
    const y = 104 + i * 76;
    missionChildren.push(
      icon({ id: `fin-ch5-task-icon-${i + 1}`, name: `任务图标 ${i + 1}`, x: 34, y: y + 6, width: 42, height: 42, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 12 }),
      t({ id: `fin-ch5-task-title-${i + 1}`, name: `任务标题 ${i + 1}`, x: 90, y, width: 340, height: 30, text: item.title, style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-ch5-task-body-${i + 1}`, name: `任务说明 ${i + 1}`, x: 90, y: y + 28, width: 810, height: 30, text: item.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const mission = group(missionChildren, { id: 'fin-ch5-mission', name: '第 05 章任务卡', x: 860, y: 216, width: 940, height: 340 });
  popOnClick(mission, '任务卡点击弹动');
  interact(mission, 'click', [act.audio('fin-audio-click', false)]);

  const hsRoe = hotspot({
    id: 'fin-ch5-hs-roe', name: '热点 · ROE 三因子', x: 898, y: 612, width: 48, height: 48,
    label: 'ROE 三因子', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 340,
    tip: 'ROE = 净利率 × 总资产周转率 × 权益乘数。三个因子分别对应“赚得多、转得快、敢借钱”，任何一个提升都会放大 ROE。',
  });
  const hsIndustry = hotspot({
    id: 'fin-ch5-hs-industry', name: '热点 · 指标要看行业', x: 1240, y: 612, width: 48, height: 48,
    label: '指标要看行业', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 340,
    tip: '同一个比率在不同行业的合理区间差别很大：零售业周转快、毛利低；软件服务毛利高、周转慢。看到数字先找同行业中位数对照。',
  });
  animate(hsRoe, 'pop', { trigger: 'click', duration: 360 });
  animate(hsIndustry, 'pop', { trigger: 'click', duration: 360 });
  interact(hsRoe, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsIndustry, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-ch5-hs-hint', name: '热点操作提示', x: 898, y: 676, width: 860, height: 34,
    text: '点击两个热点：记住 ROE 的三个因子，明白指标必须结合行业看。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  const cta = goldBtn({ id: 'fin-ch5-cta', name: '进入：指标仪表盘按钮', label: '进入：指标仪表盘', x: 120, y: 700, width: 372, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-ratios')]);
  const skip = darkGhostBtn({ id: 'fin-ch5-skip', name: '直接去玩：打地鼠算周转按钮', label: '直接去玩：打地鼠算周转', x: 508, y: 706, width: 360, height: 56, icon: 'target', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-whack')]);
  const hint = t({
    id: 'fin-ch5-hint', name: '章节页操作提示', x: 120, y: 782, width: 740, height: 32,
    text: '点击按钮进入第 21 页看指标仪表盘，或直接跳到第 24 页打地鼠算周转率。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-ch5-footer', 20, '第 05 章 · 财务指标：公司体检单', true);

  add(p, halo, deco, kicker, num, bigIndex, title, rule, subtitle, desc, mission, hsRoe, hsIndustry, hsHint, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'float', { startMode: 'delay', delay: 0, duration: 6400 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(hsRoe, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsIndustry, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，第 5 章我们把三张报表的数字变成“体检单”——财务指标。先点开两个热点：第一，ROE 的三个因子：净利率（赚得多）、总资产周转率（转得快）、权益乘数（敢借钱），三者相乘就是净资产收益率；第二，指标一定要看行业：零售业周转快毛利低，软件服务毛利高周转慢，同一个比率在不同行业含义不同。再看任务卡：这一章我们要看指标仪表盘、拆解杜邦分析、玩快问快答和打地鼠算周转率。点「进入：指标仪表盘」开始，想直接算一算存货周转率的同学可以点「直接去玩：打地鼠算周转」。',
    goal: '了解财务指标的四大能力维度与杜邦分析框架，建立“指标要和行业比”的意识。',
    points: [
      '四大能力：偿债、营运、盈利、成长，分别回答还得上吗、转得快吗、赚得多吗、长得快吗。',
      'ROE = 净利率 × 总资产周转率 × 权益乘数（杜邦分析三因子）。',
      '权益乘数 = 平均总资产 ÷ 平均所有者权益，反映财务杠杆。',
      '指标必须在同行业里比较，不能孤立看数字。',
    ],
    question: 'ROE 16% 的两家公司，一家靠高周转，一家靠高杠杆，你更偏好哪一家？',
    answer: '要结合风险与可持续性：高周转靠的是经营效率，通常更稳健；高杠杆能放大 ROE，但也会放大亏损与偿债风险，一旦行业下行可能迅速恶化。',
    operation: '点击两个圆形热点查看“ROE 三因子”与“指标要看行业”的说明；点击「进入：指标仪表盘」进入第 21 页，或点击「直接去玩：打地鼠算周转」跳到第 24 页；按 F 切换全屏。',
    transition: '先打开指标仪表盘：四个维度、一张雷达图，再配三条进度条。',
  });
  return p;
}

// ================================================================ 21 指标仪表盘：四大能力

function buildRatiosPage(): Page {
  const p = page(
    'fin-ratios',
    '指标仪表盘：四大能力',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-ratio-kicker', '05 · 财务指标 · 四大能力');
  const num = pageNumBadge('fin-ratio-num', 21);
  const title = headingText('fin-ratio-title', '指标仪表盘：一张体检单看四大能力');
  const sub = leadText('fin-ratio-sub', '左侧切换偿债、营运、盈利、成长四个维度，右上雷达图把本公司放进行业坐标里对照。');

  // 左：四大能力标签页
  const ratioTabs = tabs({
    id: 'fin-ratio-tabs', name: '四大能力指标标签页', x: 120, y: 286, width: 900, height: 430,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'fin-ratio-tab-1', label: '偿债能力', icon: 'shield', title: '偿债能力：到期还得上吗？',
        body: '· 流动比率 = 流动资产 ÷ 流动负债（示例 1.5 倍）\n· 速动比率 =（流动资产 − 存货）÷ 流动负债（示例 1.0 倍）\n· 资产负债率 = 负债 ÷ 资产（示例 46%，越低越稳）\n· 利息保障倍数 = 息税前利润 ÷ 利息费用',
      },
      {
        id: 'fin-ratio-tab-2', label: '营运能力', icon: 'refresh', title: '营运能力：资产转得快吗？',
        body: '· 存货周转率 = 营业成本 ÷ 平均存货（示例 5.0 次）\n· 应收账款周转率 = 营业收入 ÷ 平均应收账款（示例 6.8 次）\n· 总资产周转率 = 营业收入 ÷ 平均总资产（示例 0.92 次）\n· 周转越快，同样的资产能做出更多生意',
      },
      {
        id: 'fin-ratio-tab-3', label: '盈利能力', icon: 'chartLine', title: '盈利能力：每 1 元收入赚多少？',
        body: '· 毛利率 = 毛利 ÷ 营业收入（示例 32%）\n· 营业利润率 = 营业利润 ÷ 营业收入（示例 14%）\n· 净利率 = 净利润 ÷ 营业收入（示例 8.6%）\n· ROE = 净利润 ÷ 平均所有者权益（示例 16.2%）',
      },
      {
        id: 'fin-ratio-tab-4', label: '成长能力', icon: 'rocket', title: '成长能力：增长是否健康？',
        body: '· 营业收入增长率 =（本期 − 上期）÷ 上期（示例 +18%）\n· 净利润增长率（示例 +12%）\n· 经营现金流增长率（示例 −6%）\n· 提醒：增长要同时看“利润质量”与“现金流”',
      },
    ],
    style: {
      accent: C.pine, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE7D2', activeTabColor: C.pine, tabColor: '#6B7A72',
      titleColor: C.pine, bodyColor: C.body, tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 26, tabSize: 19,
    },
    shadow: cardShadow,
  });
  interact(ratioTabs, 'click', [act.audio('fin-audio-click', false)]);

  // 右上：财务健康雷达图
  const radar = chart({
    id: 'fin-ratio-radar', name: '财务健康雷达图', x: 1060, y: 286, width: 740, height: 430,
    chartType: 'radar', title: '财务健康雷达（本公司 vs 行业中位）',
    categories: ['偿债', '营运', '盈利', '成长', '现金流'],
    series: [
      { name: '本公司', values: [70, 65, 78, 72, 55], color: C.gold },
      { name: '行业中位', values: [65, 60, 62, 60, 68], color: C.pine },
    ],
    options: {
      palette: [C.gold, C.pine], showLegend: true, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 100, smooth: false, radarShape: 'polygon', pointRadius: 4, valuePrefix: '', valueSuffix: '',
      fontSize: 14, titleSize: 21, titleColor: C.pine, textColor: C.body, axisColor: '#B9AB88', gridColor: '#E7DEC6',
      barRadius: 0, donutInner: 0, background: C.cream, radius: 24, padding: 22, legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  // 底部两卡：流动比率与毛利率
  const buildIndicatorCard = (spec: { id: string; name: string; icon: string; title: string; value: string; progress: number; fill: string; fill2: string; hint: string }): GroupNode =>
    group(
      [
        shape('roundRect', { id: `${spec.id}-bg`, name: `${spec.name}底板`, x: 0, y: 0, width: 540, height: 156, radius: 22, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${spec.id}-icon`, name: `${spec.name}图标`, x: 20, y: 18, width: 42, height: 42, icon: spec.icon, color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: '#DCEBE5' }, radius: 12 }),
        t({ id: `${spec.id}-title`, name: `${spec.name}名称`, x: 74, y: 18, width: 240, height: 38, text: spec.title, style: { fontSize: 21, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${spec.id}-value`, name: `${spec.name}数值`, x: 320, y: 14, width: 196, height: 46, text: spec.value, style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 800, color: C.goldInk, align: 'right', valign: 'middle', lineHeight: 1.15 } }),
        progress({ id: `${spec.id}-bar`, name: `${spec.name}进度条`, x: 24, y: 80, width: 492, height: 20, value: spec.progress, orientation: 'horizontal', trackColor: '#E7DEC6', fillColor: spec.fill, fillColor2: spec.fill2, radius: 10, showLabel: false, labelColor: C.pine, fontSize: 14, labelPosition: 'inside' }),
        t({ id: `${spec.id}-hint`, name: `${spec.name}点评`, x: 24, y: 110, width: 492, height: 30, text: spec.hint, style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' } }),
      ],
      { id: spec.id, name: spec.name, x: spec.id === 'fin-ratio-card-1' ? 120 : 690, y: 732, width: 540, height: 156 },
    );

  const ratioCard1 = buildIndicatorCard({
    id: 'fin-ratio-card-1', name: '流动比率指标卡', icon: 'shield', title: '流动比率', value: '1.5 倍',
    progress: 75, fill: C.pine, fill2: C.mint, hint: '基准 2.0 倍 → 短期偿债良好，流动资产能覆盖流动负债',
  });
  const ratioCard2 = buildIndicatorCard({
    id: 'fin-ratio-card-2', name: '毛利率指标卡', icon: 'chartLine', title: '毛利率', value: '32%',
    progress: 64, fill: C.goldDeep, fill2: C.gold, hint: '行业中位 30% → 略高于行业中位，产品有定价能力',
  });

  // 底部右侧：看指标两个原则
  const tipCard = group(
    [
      shape('roundRect', { id: 'fin-ratio-tip-bg', name: '看指标原则卡底板', x: 0, y: 0, width: 548, height: 156, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-ratio-tip-icon', name: '看指标原则图标', x: 20, y: 16, width: 44, height: 44, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-ratio-tip-title', name: '看指标原则标题', x: 78, y: 16, width: 360, height: 38, text: '看指标的两个原则', style: { fontSize: 21, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-ratio-tip-body', name: '看指标原则正文', x: 24, y: 62, width: 500, height: 86, text: '① 和行业中位数比，别孤立看数字；\n② 五个维度一起看，现金流偏弱会拉低整体评分；\n③ 如资产负债率 46%，低于行业中位 52%。', style: { fontSize: 16.5, fontWeight: 500, color: '#56431D', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'fin-ratio-tip', name: '看指标两个原则卡', x: 1252, y: 732, width: 548, height: 156 },
  );

  // 热点
  const hsRadar = hotspot({
    id: 'fin-ratio-hs-radar', name: '热点 · 雷达图怎么看', x: 1732, y: 294, width: 44, height: 44,
    label: '雷达图怎么看', labelColor: C.pine, labelPosition: 'left', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '雷达图把五个维度的得分画成五边形：越靠外越好，面积越大越健康；要和行业中位数对照，别只盯着某一项。',
  });
  const hsIndustry = hotspot({
    id: 'fin-ratio-hs-industry', name: '热点 · 指标要看行业', x: 1742, y: 736, width: 44, height: 44,
    label: '指标要看行业', labelColor: C.pine, labelPosition: 'left', color: C.red, pulse: true, tipWidth: 330,
    tip: '不同行业的合理区间差别很大：零售业流动比率可以低于 1.5，软件服务常在 2 以上；资产负债率也是如此，要和同行业、同商业模式的公司比。',
  });
  animate(hsRadar, 'pop', { trigger: 'click', duration: 360 });
  animate(hsIndustry, 'pop', { trigger: 'click', duration: 360 });
  interact(hsRadar, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsIndustry, 'click', [act.audio('fin-audio-click', false)]);

  const { prev, cta } = navPair('fin-ratio', '继续：杜邦分析拆解', 'fin-dupont', { ctaWidth: 380 });
  const hint = t({
    id: 'fin-ratio-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '点击标签页切换四大能力；点两个热点看雷达图读法与行业对比要点。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-ratio-footer', 21, '指标仪表盘：四大能力');

  add(p, kicker, num, title, sub, ratioTabs, radar, ratioCard1, ratioCard2, tipCard, hsRadar, hsIndustry, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(ratioTabs, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(radar, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hsRadar, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(ratioCard1, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(ratioCard2, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 580, duration: 560 });
  animate(hsIndustry, 'zoomIn', { startMode: 'delay', delay: 680, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这是一张公司的财务体检单。左边四个标签对应四大能力，请同学依次点一遍：偿债能力看“到期还得上吗”，核心是流动比率、速动比率和资产负债率；营运能力看“资产转得快吗”，核心是存货周转率、应收账款周转率和总资产周转率；盈利能力看“每 1 元收入赚多少”，从毛利率、营业利润率、净利率到 ROE；成长能力看“长得快吗”，但增长要同时看利润质量和现金流。再看右上角雷达图：本公司偿债 70、营运 65、盈利 78、成长 72、现金流只有 55，明显拖后腿；和行业中位比，盈利与成长占优，现金流偏弱。下方两条进度条把流动比率 1.5 倍（75 分）和毛利率 32%（64 分）可视化出来。记住两个原则：和行业比，五个维度一起看。',
    goal: '认识四大能力各自的核心指标与计算口径，会读雷达图和进度条，建立“和行业比、综合看”的分析习惯。',
    points: [
      '偿债能力：流动比率、速动比率、资产负债率；营运能力：存货 / 应收 / 总资产周转率。',
      '盈利能力：毛利率、营业利润率、净利率、ROE；成长能力：营收、净利润、经营现金流增长率。',
      '示例公司：流动比率 1.5 倍、毛利率 32%、资产负债率 46%；雷达图现金流维度仅 55 分，需警惕。',
      '两个原则：先和同行业中位数比；五个维度一起看，不能只看单项。',
    ],
    question: '雷达图里本公司的“现金流”维度只有 55 分，你应该如何向管理层解释？',
    answer: '说明利润的“含金量”不足：盈利和成长分数高，但经营现金流跟不上，可能存在应收账款或存货占用；建议结合净现比与现金流量表，优先加强回款和库存管理。',
    operation: '点击左侧四个标签页切换偿债、营运、盈利、成长能力；点击雷达图右上角与右下角两个热点查看读图要点；点击「继续：杜邦分析拆解」进入第 22 页；按 F 切换全屏。',
    transition: '四大能力看完了，最重要的指标 ROE 是怎么来的？下一屏把它拆成三个因子。',
  });
  return p;
}

// ================================================================ 22 杜邦分析拆解

function buildDupontPage(): Page {
  const p = page(
    'fin-dupont',
    '杜邦分析拆解',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-dup-kicker', '05 · 财务指标 · 杜邦分析');
  const num = pageNumBadge('fin-dup-num', 22);
  const title = headingText('fin-dup-title', '杜邦分析：把 ROE 拆成三把放大镜');
  const sub = leadText('fin-dup-sub', 'ROE = 净利率 × 总资产周转率 × 权益乘数——盈利、效率、杠杆各贡献多少，一拆便知。');

  // 左上：杜邦树示意图
  const dupImg = img({
    id: 'fin-dup-img', name: '杜邦分析树示意图', x: 120, y: 286, width: 760, height: 404,
    assetId: 'fin-asset-dupont', fit: 'contain', radius: 22, border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
    alt: '杜邦分析树：顶层 ROE 16%，下面分为净利率 10%、总资产周转率 0.8 次、权益乘数 2.0 三个分支，再往下分别是净利润与营业收入、营业收入与平均总资产、平均总资产与平均所有者权益',
  });
  const imgTip = group(
    [
      shape('roundRect', { id: 'fin-dup-img-tip-bg', name: '杜邦示例提示底板', x: 0, y: 0, width: 560, height: 62, radius: 16, fill: { type: 'solid', color: C.pine }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-dup-img-tip-icon', name: '杜邦示例提示图标', x: 14, y: 15, width: 32, height: 32, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'fin-dup-img-tip-text', name: '杜邦示例提示文字', x: 56, y: 8, width: 490, height: 46, text: '示例：ROE 16% = 净利率 10% × 周转率 0.8 次 × 权益乘数 2.0', style: { fontSize: 17.5, fontWeight: 600, color: C.onDark, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'fin-dup-img-tip', name: '杜邦示例提示卡（初始隐藏）', x: 136, y: 294, width: 560, height: 62, visible: false },
  );
  interact(dupImg, 'hoverEnter', [act.show('fin-dup-img-tip', 'rise')]);
  interact(dupImg, 'hoverLeave', [act.hide('fin-dup-img-tip', 'fade')]);

  const caption = t({
    id: 'fin-dup-caption', name: '杜邦树图注', x: 120, y: 696, width: 760, height: 28,
    text: '杜邦树：ROE = 净利率 10% × 总资产周转率 0.8 次 × 权益乘数 2.0 = 16%',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const noteCard = noteStrip({
    id: 'fin-dup-note', name: '三因子理解便签', x: 120, y: 728, width: 760, height: 156, iconName: 'lightbulb',
    title: '三因子怎么理解', body: '净利率看“每 1 元收入赚多少”，周转率看“每 1 元资产做多少生意”，权益乘数看“用多少杠杆”。\n例：10% × 0.8 次 × 2.0 = ROE 16%。',
    titleSize: 21, bodySize: 17.5,
  });
  const hs = hotspot({
    id: 'fin-dup-hs', name: '热点 · 权益乘数怎么来', x: 826, y: 732, width: 44, height: 44,
    label: '权益乘数怎么来', labelColor: C.pine, labelPosition: 'left', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '权益乘数 = 平均总资产 ÷ 平均所有者权益 = 1 ÷（1 − 资产负债率）。负债占比越高，权益乘数越大，ROE 被放大的同时风险也被放大。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });
  interact(hs, 'click', [act.audio('fin-audio-click', false)]);

  // 右上：Python 代码块
  const dupCode = codeBlock({
    id: 'fin-dup-code', name: '杜邦分析 Python 代码', x: 920, y: 286, width: 880, height: 304,
    language: 'python', filename: 'dupont.py', showHeader: true, showLineNumbers: true, wrap: false, highlightLines: [6],
    code: [
      '# 杜邦分析：把 ROE 拆成三个因子',
      'def dupont(net_profit, revenue, avg_assets, avg_equity):',
      '    net_margin = net_profit / revenue           # 净利率',
      '    asset_turnover = revenue / avg_assets       # 总资产周转率',
      '    equity_multiplier = avg_assets / avg_equity # 权益乘数',
      '    roe = net_margin * asset_turnover * equity_multiplier',
      '    return round(roe * 100, 2)',
      '',
      'print(dupont(180, 2100, 2280, 1110))  # 输出 16.22',
    ].join('\n'),
    style: {
      background: '#0F2B23', headerBg: '#164235', headerColor: '#E8E2CE', textColor: '#EDE6D2',
      lineNumberColor: '#6F8B7F', accent: C.gold, fontSize: 16, lineHeight: 1.55, radius: 18, padding: 16,
    },
    shadow: cardShadow,
  });
  const codeHint = t({
    id: 'fin-dup-code-hint', name: '代码说明', x: 1474, y: 292, width: 320, height: 30,
    text: '第 6 行：三因子相乘得到 ROE',
    style: { fontSize: 15.5, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' },
  });

  // 右中：两张翻转卡
  const flip1 = flip({
    id: 'fin-dup-flip-1', name: '翻牌 · 净利率乘周转率', x: 920, y: 604, width: 420, height: 216,
    radius: 22, titleSize: 20, bodySize: 15.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '净利率 × 周转率 = ？', body: '想一想：它衡量资产效率还是杠杆？', background: C.pine, color: C.onDark, accent: C.gold },
    back: { title: '总资产净利率 ROA', body: 'ROA = 净利润 ÷ 平均总资产；也等于净利率 × 周转率（10% × 0.8 = 8%）。', background: C.cream, color: C.ink, accent: C.mintDeep },
  });
  const flip2 = flip({
    id: 'fin-dup-flip-2', name: '翻牌 · 权益乘数越大越好吗', x: 1360, y: 604, width: 440, height: 216,
    radius: 22, titleSize: 20, bodySize: 15.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '权益乘数越大越好吗？', body: '提示：它放大了 ROE，也放大了什么？', background: C.gold, color: '#1F2A1B', accent: C.pine },
    back: { title: '越大，杠杆与风险越高', body: '权益乘数 = 平均总资产 ÷ 平均所有者权益；负债越多，ROE 与风险一起放大。', background: C.cream, color: C.ink, accent: C.goldDeep },
  });
  popOnClick(flip1, '翻牌 1 点击弹动');
  popOnClick(flip2, '翻牌 2 点击弹动');
  interact(flip1, 'click', [act.audio('fin-audio-click', false)]);
  interact(flip2, 'click', [act.audio('fin-audio-click', false)]);

  // 右下：两个案例按钮 + 动态结论
  const verdict = t({
    id: 'fin-dup-verdict', name: '案例结论（动态）', x: 920, y: 826, width: 880, height: 28,
    text: '{{ fin_dup_case == "a" ? "案例 A：净利率 5% × 周转率 2.0 × 权益乘数 1.6 = ROE 16%（薄利多销、快周转）" : "案例 B：净利率 16% × 周转率 0.5 × 权益乘数 2.0 = ROE 16%（厚利少销、靠杠杆）" }}',
    style: { fontSize: 17.5, fontWeight: 700, color: C.pine, valign: 'middle' },
  });
  const caseA = btn({
    id: 'fin-dup-case-a', name: '案例 A 按钮（薄利多销）', x: 920, y: 860, width: 254, height: 46, label: '案例 A：薄利多销', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cream, hoverBackground: '#F0E9D6', textColor: C.pine, fontSize: 18, fontWeight: 700, radius: 15, borderColor: C.ruleDark, borderWidth: 1.5, paddingX: 14 },
  });
  const caseB = btn({
    id: 'fin-dup-case-b', name: '案例 B 按钮（厚利少销）', x: 1184, y: 860, width: 254, height: 46, label: '案例 B：厚利少销', icon: 'star', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cream, hoverBackground: '#F0E9D6', textColor: C.pine, fontSize: 18, fontWeight: 700, radius: 15, borderColor: C.ruleDark, borderWidth: 1.5, paddingX: 14 },
  });
  addPress(caseA);
  addPress(caseB);
  popOnClick(caseA);
  popOnClick(caseB);
  interact(caseA, 'click', [act.audio('fin-audio-click', false), act.setVar('fin_dup_case', 'a')]);
  interact(caseB, 'click', [act.audio('fin-audio-click', false), act.setVar('fin_dup_case', 'b')]);

  const { prev, cta } = navPair('fin-dup', '继续：财务比率快问快答', 'fin-ratio-quiz', { ctaWidth: 400 });
  const hint = t({
    id: 'fin-dup-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '悬停左侧杜邦树看示例；点击两张翻牌看答案；点案例 A / B 对比两种 ROE 来源。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-dup-footer', 22, '杜邦分析拆解');

  add(p, kicker, num, title, sub, dupImg, imgTip, caption, noteCard, hs, dupCode, codeHint, flip1, flip2, verdict, caseA, caseB, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_dup_case', 'a'), act.hide('fin-dup-img-tip', 'none')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(dupImg, 'zoomIn', { startMode: 'delay', delay: 250, duration: 620 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 420, duration: 460 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(hs, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(dupCode, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(codeHint, 'fadeIn', { startMode: 'delay', delay: 460, duration: 440 });
  animate(flip1, 'card-flip', { startMode: 'delay', delay: 470, duration: 700 });
  animate(flip2, 'card-flip', { startMode: 'delay', delay: 530, duration: 700 });
  animate(verdict, 'fadeIn', { startMode: 'delay', delay: 620, duration: 460 });
  animate(caseA, 'riseIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(caseB, 'riseIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: 'ROE 是股东最关心的指标，但 ROE 高不一定就好，要看它从哪里来。杜邦分析把 ROE 拆成三个因子：净利率、总资产周转率、权益乘数。看左边杜邦树：净利率 = 净利润 ÷ 营业收入，周转率 = 营业收入 ÷ 平均总资产，权益乘数 = 平均总资产 ÷ 平均所有者权益，三者相乘，营业收入和平均总资产会“约掉”，正好等于净利润 ÷ 平均所有者权益，也就是 ROE。示例：10% × 0.8 × 2.0 = 16%。右边是一段 Python 代码，第 6 行把三个因子乘起来，运行结果是 16.22。请同学点击两张翻牌：净利率乘周转率得到的是总资产净利率 ROA；权益乘数越大，杠杆和风险一起放大。最后点案例 A 和案例 B：两家 ROE 都是 16%，A 靠薄利多销快周转，B 靠高毛利加杠杆——同样的 ROE，含金量完全不同。',
    goal: '理解杜邦分析三因子及其推导关系，能拆解 ROE 的来源并在两种商业模式间比较其含金量。',
    points: [
      'ROE = 净利率 × 总资产周转率 × 权益乘数。',
      '净利率 × 周转率 = 总资产净利率（ROA）；权益乘数 = 平均总资产 ÷ 平均所有者权益 = 1 ÷（1 − 资产负债率）。',
      '案例 A：5% × 2.0 × 1.6 = 16%（薄利多销、快周转）；案例 B：16% × 0.5 × 2.0 = 16%（厚利少销、靠杠杆）。',
      '高杠杆能放大 ROE，也会放大财务风险，要结合现金流与偿债能力判断。',
    ],
    question: '案例 A 与案例 B 的 ROE 都是 16%，在经济下行期你更担心哪一家？',
    answer: '更担心案例 B：它靠 2.0 的权益乘数（高负债）驱动，毛利率虽高但周转慢；下行期收入下滑时，固定的利息与债务压力会迅速侵蚀利润，ROE 波动更大。',
    operation: '把鼠标移到左侧杜邦树上查看示例公式；点击两张翻转卡片查看答案；点击「案例 A：薄利多销」「案例 B：厚利少销」查看对应的动态结论；点击热点了解权益乘数的计算；点击「继续：财务比率快问快答」进入第 23 页；按 F 切换全屏。',
    transition: '杜邦分析拆明白了，接下来用两道速算题检验大家的反应速度。',
  });
  return p;
}

// ================================================================ 23 财务比率计算快问快答

function buildRatioQuizPage(): Page {
  const p = page(
    'fin-ratio-quiz',
    '财务比率计算快问快答',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-rq-kicker', '05 · 财务指标 · 快问快答');
  const num = pageNumBadge('fin-rq-num', 23);
  const title = headingText('fin-rq-title', '快问快答：毛利率与 ROE 的速算');
  const sub = leadText('fin-rq-sub', '60 秒内完成两道计算选择题：先列式，再选答案；右侧实时显示战况。');

  const quizStyle = {
    questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
    optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
    fontSize: 18.5, questionSize: 21, radius: 20,
  };

  const q1 = quiz({
    id: 'fin-ratio-q1', name: '速算第 1 题 · 毛利率', x: 120, y: 280, width: 530, height: 590,
    prefix: '速算 1 / 2',
    question: '某公司营业收入 1,000 万、营业成本 600 万，毛利率是？',
    options: [
      { id: 'fin-rq1-opt-a', text: '30%', correct: false },
      { id: 'fin-rq1-opt-b', text: '40%', correct: true },
      { id: 'fin-rq1-opt-c', text: '60%', correct: false },
      { id: 'fin-rq1-opt-d', text: '66.7%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_ratio_q1',
    explanation: '毛利 = 1,000 − 600 = 400 万；毛利率 = 400 ÷ 1,000 = 40%。',
    correctText: '答对了！400 ÷ 1,000 = 40%。',
    wrongText: '先算毛利：营业收入 − 营业成本，再除以营业收入。',
    style: quizStyle,
    shadow: cardShadow,
  });

  const q2 = quiz({
    id: 'fin-ratio-q2', name: '速算第 2 题 · ROE', x: 664, y: 280, width: 530, height: 590,
    prefix: '速算 2 / 2',
    question: '某公司净利润 300 万、平均所有者权益 1,000 万，ROE 是？',
    options: [
      { id: 'fin-rq2-opt-a', text: '3%', correct: false },
      { id: 'fin-rq2-opt-b', text: '10%', correct: false },
      { id: 'fin-rq2-opt-c', text: '30%', correct: true },
      { id: 'fin-rq2-opt-d', text: '33.3%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_ratio_q2',
    explanation: 'ROE = 净利润 ÷ 平均所有者权益 = 300 ÷ 1,000 = 30%。',
    correctText: '答对了！ROE = 300 ÷ 1,000 = 30%。',
    wrongText: 'ROE 的分子是净利润，分母是平均所有者权益。',
    style: quizStyle,
    shadow: cardShadow,
  });

  const rqTimer = timer({
    id: 'fin-rq-timer', name: '速算倒计时 60 秒', x: 1232, y: 280, width: 568, height: 168,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！先复盘再重来',
    style: { color: C.pine, bg: C.cream, borderColor: C.rule, accent: C.pine, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  const kitCard = noteStrip({
    id: 'fin-rq-kit', name: '计算锦囊便签', x: 1232, y: 466, width: 568, height: 250, iconName: 'lightbulb',
    title: '计算锦囊', body: '· 毛利率 =（营业收入 − 营业成本）÷ 营业收入\n· 净利率 = 净利润 ÷ 营业收入\n· ROE = 净利润 ÷ 平均所有者权益\n· 算完用常识检查：比率是否落在合理区间',
    titleSize: 22, bodySize: 18,
  });

  const statusCard = group(
    [
      shape('roundRect', { id: 'fin-rq-status-bg', name: '速算战况卡底板', x: 0, y: 0, width: 568, height: 98, radius: 20, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.gold, width: 1.5 }, shadow: darkShadow }),
      t({ id: 'fin-rq-status-line1', name: '第 1 题状态（动态）', x: 26, y: 14, width: 516, height: 34, text: '第 1 题：{{ fin_ratio_q1 == "correct" ? "已答对" : fin_ratio_q1 == "wrong" ? "已作答，继续加油" : "未作答" }}', style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
      t({ id: 'fin-rq-status-line2', name: '第 2 题状态（动态）', x: 26, y: 52, width: 516, height: 34, text: '第 2 题：{{ fin_ratio_q2 == "correct" ? "已答对" : fin_ratio_q2 == "wrong" ? "已作答，继续加油" : "未作答" }}', style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
    ],
    { id: 'fin-rq-status', name: '速算战况卡', x: 1232, y: 732, width: 568, height: 98 },
  );

  const resetBtn = goldBtn({ id: 'fin-rq-reset', name: '重新开始按钮', label: '重新开始', x: 1232, y: 846, width: 224, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const resetHint = t({
    id: 'fin-rq-reset-hint', name: '重置说明', x: 1470, y: 856, width: 330, height: 34,
    text: '重置两题与计时器', style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = navPair('fin-rq', '继续：打地鼠算周转率', 'fin-whack', { ctaWidth: 400 });
  const hint = t({
    id: 'fin-rq-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '点计时器「开始」启动 60 秒倒计时；答完可看解析；点「重新开始」或按 R 重置。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-rq-footer', 23, '财务比率计算快问快答');

  add(p, kicker, num, title, sub, q1, q2, rqTimer, kitCard, statusCard, resetBtn, resetHint, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.setVar('fin_ratio_q1', ''), act.setVar('fin_ratio_q2', '')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(q1, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(q2, 'slideInLeft', { startMode: 'delay', delay: 330, duration: 600 });
  animate(rqTimer, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(kitCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(statusCard, 'slideInRight', { startMode: 'delay', delay: 500, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 640, duration: 440 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关是 60 秒快问快答。先请全班一起看右边“计算锦囊”：毛利率 =（营业收入 − 营业成本）÷ 营业收入；净利率 = 净利润 ÷ 营业收入；ROE = 净利润 ÷ 平均所有者权益。然后点计时器「开始」。第 1 题：营业收入 1,000 万、营业成本 600 万，毛利 400 万，毛利率 = 400 ÷ 1,000 = 40%，选 B；注意 60% 是成本率，别选错。第 2 题：净利润 300 万、平均所有者权益 1,000 万，ROE = 300 ÷ 1,000 = 30%，选 C。答完看右侧“实时战况”是否两题都变成“已答对”。答错可以看解析再试；想重来点「重新开始」或按 R。',
    goal: '熟练运用毛利率与 ROE 的公式进行速算，并能避开“成本率”“分母选错”等常见陷阱。',
    points: [
      '毛利率 =（营业收入 − 营业成本）÷ 营业收入；案例：400 ÷ 1,000 = 40%。',
      'ROE = 净利润 ÷ 平均所有者权益；案例：300 ÷ 1,000 = 30%。',
      '常见陷阱：把营业成本率 60% 当成毛利率；ROE 的分母误用营业收入或总资产。',
      '右侧“实时战况”随两题的作答结果实时更新。',
    ],
    question: '为什么 ROE 的分母要用“平均所有者权益”，而不是期末所有者权益？',
    answer: '净利润是全年赚出来的，分母若只用期末数，会被年内增资或分红扭曲；用（期初 + 期末）÷ 2 的平均数，能更公平地反映全年占用的股东资本。',
    operation: '点计时器上的开始按钮启动 60 秒倒计时；完成两道速算选择题，答错可重试并查看解析；点「重新开始」或按 R 重置；点击「继续：打地鼠算周转率」进入第 24 页；按 F 切换全屏。',
    transition: '算得又快又准了，下一关把数字搬到地鼠田：算出来是几，就敲几只地鼠。',
  });
  return p;
}

// ================================================================ 24 打地鼠算术：存货周转率

function buildWhackPage(): Page {
  const p = page(
    'fin-whack',
    '打地鼠算术：存货周转率',
    { type: 'gradient', color: '#102E26', color2: '#0B3B2E', angle: 150 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-whack-kicker', '05 · 财务指标 · 打地鼠算术', C.gold);
  const num = pageNumBadge('fin-whack-num', 24, C.onDarkMuted);
  const title = headingText('fin-whack-title', '打地鼠算周转率：答案是几，就敲几只', { color: C.onDark });
  const sub = leadText('fin-whack-sub', '先算出存货周转率，再在“地鼠田”里敲中同样数量的地鼠；正好敲中会触发彩带，敲多了会提示超额。', { color: C.onDarkSoft });

  // 地鼠田盘面
  const fieldBg = shape('roundRect', {
    id: 'fin-whack-field-bg', name: '地鼠田底板', x: 120, y: 276, width: 1120, height: 598, radius: 30,
    fill: { type: 'linear', color: '#164A3B', color2: '#0E3329', angle: 160, opacity: 1 },
    stroke: { color: C.darkLine, width: 2, opacity: 1 }, shadow: darkShadow,
  });
  const fieldTitle = t({
    id: 'fin-whack-field-title', name: '地鼠田标题', x: 150, y: 292, width: 720, height: 34,
    text: '地鼠田 · 每只地鼠代表 1 次存货周转', style: { fontSize: 19, fontWeight: 600, color: C.onDarkMuted, valign: 'middle' },
  });
  const fieldHint = t({
    id: 'fin-whack-field-hint', name: '地鼠田操作说明', x: 900, y: 292, width: 310, height: 34,
    text: '点击地鼠即可敲击，共 10 只', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' },
  });

  const moleGroups: GroupNode[] = [];
  for (let i = 0; i < 10; i += 1) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const gx = 160 + col * 214;
    const gy = 348 + row * 252;
    const no = i + 1;
    const hole = shape('ellipse', { id: `fin-whack-hole-${no}`, name: `地鼠洞 ${no}`, x: 6, y: 140, width: 168, height: 50, fill: { type: 'solid', color: '#071F19' }, stroke: { color: '#2E6B57', width: 2 } });
    const mole = btn({
      id: `fin-whack-mole-${no}`, name: `地鼠 ${no}`, x: 14, y: 6, width: 152, height: 160, label: `地鼠 ${no}`,
      icon: 'target', iconPosition: 'left', hoverEffect: 'scale',
      style: { background: '#C88A3D', hoverBackground: '#DDA055', textColor: '#FFF8EA', fontSize: 21, fontWeight: 700, radius: 26, borderColor: '#7A4E1E', borderWidth: 3, paddingX: 12 },
    });
    const moleGroup = group([hole, mole], { id: `fin-whack-mole-g-${no}`, name: `地鼠组 ${no}`, x: gx, y: gy, width: 180, height: 196 });
    interact(mole, 'click', [
      act.audio('fin-audio-click', false),
      act.addVar('fin_whack_hits', '1'),
      act.hide(moleGroup.id, 'pop'),
      act.branch(
        when('fin_whack_hits', 'eq', '6'),
        [
          act.hide('fin-whack-over', 'none'),
          act.show('fin-whack-win', 'pop'),
          act.show('fin-whack-confetti', 'none'),
          act.show('fin-whack-sparks', 'none'),
          act.audio('fin-audio-success', false),
        ],
        [
          act.branch(
            when('fin_whack_hits', 'gt', '6'),
            [
              act.hide('fin-whack-win', 'fade'),
              act.hide('fin-whack-confetti', 'none'),
              act.hide('fin-whack-sparks', 'none'),
              act.show('fin-whack-over', 'pop'),
              act.audio('fin-audio-alert', false),
            ],
            [],
          ),
        ],
      ),
    ]);
    moleGroups.push(moleGroup);
  }

  // 右上：任务卡
  const taskCard = group(
    [
      shape('roundRect', { id: 'fin-whack-task-bg', name: '任务卡底板', x: 0, y: 0, width: 520, height: 300, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-whack-task-icon', name: '任务卡图标', x: 24, y: 20, width: 44, height: 44, icon: 'search', color: C.goldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'fin-whack-task-title', name: '任务卡标题', x: 80, y: 22, width: 400, height: 38, text: '本关任务 · 算存货周转率', style: { fontSize: 23, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-whack-task-q', name: '任务题干', x: 26, y: 76, width: 468, height: 60, text: '某公司营业成本 720 万元，平均存货 120 万元，存货周转率是多少？', style: { fontSize: 19, fontWeight: 600, color: C.ink, lineHeight: 1.5, wrap: true } }),
      t({ id: 'fin-whack-task-formula', name: '任务公式', x: 26, y: 144, width: 468, height: 38, text: '存货周转率 = 营业成本 ÷ 平均存货', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle' } }),
      t({ id: 'fin-whack-task-hint', name: '任务提示', x: 26, y: 192, width: 468, height: 76, text: '提示：720 ÷ 120 = ？算出来是几，就敲几只地鼠。', style: { fontSize: 18, fontWeight: 600, color: C.goldInk, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'fin-whack-task', name: '打地鼠任务卡', x: 1280, y: 276, width: 520, height: 300 },
  );

  // 右中：计数卡
  const readoutCard = group(
    [
      shape('roundRect', { id: 'fin-whack-readout-bg', name: '计数卡底板', x: 0, y: 0, width: 520, height: 118, radius: 22, fill: { type: 'linear', color: C.pine, color2: '#145544', angle: 150, opacity: 1 }, stroke: { color: C.gold, width: 1.5 }, shadow: darkShadow }),
      t({ id: 'fin-whack-readout-title', name: '计数卡标题', x: 26, y: 12, width: 300, height: 30, text: '已敲击地鼠', style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', letterSpacing: 1 } }),
      t({ id: 'fin-whack-readout-value', name: '已敲击动态文本', x: 26, y: 46, width: 468, height: 58, text: '{{ fin_whack_hits }} / 6 只', style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 800, color: C.goldLight, valign: 'middle', lineHeight: 1.15 } }),
    ],
    { id: 'fin-whack-readout', name: '已敲击计数卡', x: 1280, y: 592, width: 520, height: 118 },
  );

  // 右下：按钮与结果横幅
  const resetBtn = goldBtn({ id: 'fin-whack-reset', name: '重新开始按钮', label: '重新开始', x: 1280, y: 726, width: 224, height: 54, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const soundBtn = btn({
    id: 'fin-whack-sound', name: '提示音按钮', x: 1520, y: 726, width: 280, height: 54, label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1A4A3B', hoverBackground: '#22604E', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 16, borderColor: C.darkLine, borderWidth: 1.5, paddingX: 16 },
  });
  addPress(soundBtn);
  interact(soundBtn, 'click', [act.audio('fin-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio(), act.audio('fin-audio-success', false)]);

  const winBanner = bannerGroup({
    id: 'fin-whack-win', name: '打地鼠通关横幅（初始隐藏）', x: 1280, y: 794, width: 520, height: 102,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '正好 6 只！存货周转率 6 次', body: '720 ÷ 120 = 6 次，约 61 天周转一轮。',
    titleColor: '#166534', bodyColor: '#1F5B3A', titleSize: 20, bodySize: 16.5,
  });
  const overBanner = bannerGroup({
    id: 'fin-whack-over', name: '敲击超额横幅（初始隐藏）', x: 1280, y: 794, width: 520, height: 102,
    iconName: 'warning', accent: C.goldDeep, bg: '#FFF4E5', stroke: C.gold,
    title: '敲多了！超过 6 只了', body: '存货周转率 = 720 ÷ 120 = 6 次，只能敲 6 只；点「重新开始」再来。',
    titleColor: C.goldInk, bodyColor: '#6B4308', titleSize: 20, bodySize: 16,
  });
  const confetti = effect({
    id: 'fin-whack-confetti', name: '打地鼠通关彩带', x: 120, y: 276, width: 1120, height: 598,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, '#FFF3D0', '#8FDDBA'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const sparks = effect({
    id: 'fin-whack-sparks', name: '打地鼠星光特效', x: 120, y: 276, width: 1120, height: 598,
    kind: 'sparkles', colors: [C.gold, C.goldLight, '#FFF8E1'], count: 26, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = navPair('fin-whack', '继续：第 06 章 综合实战', 'fin-ch6', { ctaWidth: 400 });
  const hint = t({
    id: 'fin-whack-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '算对就敲 6 只地鼠；敲多了会出现超额提醒；按 R 可重新开始。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-whack-footer', 24, '打地鼠算术：存货周转率', true);

  add(p, kicker, num, title, sub, fieldBg, fieldTitle, fieldHint, ...moleGroups, taskCard, readoutCard, resetBtn, soundBtn, winBanner, overBanner, confetti, sparks, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('fin_whack_hits', '0'),
    act.hide('fin-whack-win', 'none'),
    act.hide('fin-whack-over', 'none'),
    act.hide('fin-whack-confetti', 'none'),
    act.hide('fin-whack-sparks', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(fieldBg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(fieldTitle, 'fadeIn', { startMode: 'delay', delay: 360, duration: 460 });
  animate(fieldHint, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  moleGroups.forEach((item, i) => animate(item, 'bounceIn', { startMode: 'delay', delay: 400 + i * 50, duration: 520 }));
  animate(taskCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(readoutCard, 'slideInRight', { startMode: 'delay', delay: 440, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(soundBtn, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '我们来玩一局打地鼠算术。先读右上角任务卡：某公司营业成本 720 万元，平均存货 120 万元，存货周转率是多少？公式是营业成本 ÷ 平均存货，也就是 720 ÷ 120 = 6 次。所以我们要在地鼠田里正好敲中 6 只地鼠——每只地鼠代表 1 次存货周转。请一位同学上来敲：敲 1 只，右上计数显示 1 / 6；敲到第 6 只时，页面弹出“正好 6 只！存货周转率 6 次”并撒彩带，因为一年周转 6 次，大约 61 天周转一轮。如果多敲了一只，计数变成 7 / 6，会弹出“敲多了”的提醒，点「重新开始」或按 R 可以重来。想一想：周转 6 次和周转 3 次比，哪种存货管理效率更高？',
    goal: '会计算存货周转率，理解“周转次数越高、存货变现越快”的含义，并通过敲击数量把计算结果与直观动作建立联系。',
    points: [
      '存货周转率 = 营业成本 ÷ 平均存货 = 720 ÷ 120 = 6 次。',
      '一年周转 6 次，约 61 天周转一轮；周转次数越高，存货变现越快。',
      '正好敲中 6 只触发通关横幅与彩带；超过 6 只提示“敲多了”。',
      '营业成本用“平均存货”作分母，平均数取（期初 + 期末）÷ 2。',
    ],
    question: '存货周转率从 4 次提高到 6 次，对现金流有什么影响？',
    answer: '周转加快意味着同样的营收占用更少的存货资金，存货减少会释放出现金，经营活动现金流改善；但如果周转过高也要检查是否备货不足、断货影响销售。',
    operation: '先算出 720 ÷ 120，再点击地鼠田里对应数量的地鼠；正好 6 只会弹出通关横幅并触发彩带和星光，超过 6 只出现超额提醒；点「重新开始」或按 R 重置；点「继续：第 06 章 综合实战」进入第 25 页；按 F 切换全屏。',
    transition: '单项指标都练过了，第 6 章把三张表和所有指标合起来，做一次真正的财报侦探。',
  });
  return p;
}

// ================================================================ 25 第 06 章 · 综合实战（章节页）

function buildChapter6Page(): Page {
  const p = page(
    'fin-ch6',
    '第 06 章 · 综合实战',
    { type: 'gradient', color: C.pineDeep, color2: '#0F4638', angle: 132 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'fin-ch6-halo', name: '章节光晕', x: 1180, y: 96, width: 600, height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });
  const deco = icon({
    id: 'fin-ch6-deco', name: '章节装饰结业帽图标', x: 1560, y: 592, width: 190, height: 190,
    icon: 'graduationCap', color: '#2F6E58', strokeWidth: 1.6, opacity: 0.85,
  });
  const kicker = chapterKicker('fin-ch6-kicker', 'CHAPTER 06 · 综合实战 · CAPSTONE');
  const num = pageNumBadge('fin-ch6-num', 25, C.onDarkMuted);
  const bigIndex = t({
    id: 'fin-ch6-index', name: '章节大序号 06', x: 112, y: 142, width: 420, height: 190, text: '06', opacity: 0.38,
    style: { fontFamily: SERIF_FONT, fontSize: 172, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'fin-ch6-title', name: '章节标题', x: 118, y: 316, width: 720, height: 190, text: '综合实战\n财报侦探',
    style: { fontFamily: SERIF_FONT, fontSize: 80, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.12 },
  });
  const rule = shape('rect', { id: 'fin-ch6-rule', name: '标题引导线', x: 124, y: 512, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } });
  const subtitle = t({
    id: 'fin-ch6-sub', name: '章节副标题', x: 198, y: 488, width: 760, height: 54, text: '三表联读，给案例公司做体检',
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'fin-ch6-desc', name: '章节导语', x: 124, y: 556, width: 700, height: 110,
    text: '最后一章把三张报表和指标合起来用：给云杉家居做三表联读体检，给三种“公司症状”开药方，再通过结业挑战与商业汇报通关。',
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCD1', lineHeight: 1.75, wrap: true },
  });

  const tasks = [
    { iconName: 'layers', title: '三表联读', body: '把利润表、资产负债表、现金流量表放在一起看' },
    { iconName: 'search', title: '案例体检：云杉家居', body: '找出应收账款激增、净现比下滑的病根' },
    { iconName: 'trophy', title: '结业挑战与商业汇报', body: '限时三连过关，再用三张表讲好财务故事' },
  ];
  const missionChildren: SceneNode[] = [
    shape('roundRect', { id: 'fin-ch6-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 940, height: 340, radius: 30, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
    icon({ id: 'fin-ch6-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 15 }),
    t({ id: 'fin-ch6-mission-title', name: '章节任务标题', x: 102, y: 28, width: 640, height: 48, text: '财报任务 · 三件小事', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
    t({ id: 'fin-ch6-mission-tag', name: '章节任务标注', x: 720, y: 32, width: 190, height: 36, text: '本章共 6 页', style: { fontSize: 17, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle' } }),
  ];
  tasks.forEach((item, i) => {
    const y = 104 + i * 76;
    missionChildren.push(
      icon({ id: `fin-ch6-task-icon-${i + 1}`, name: `任务图标 ${i + 1}`, x: 34, y: y + 6, width: 42, height: 42, icon: item.iconName, color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 12 }),
      t({ id: `fin-ch6-task-title-${i + 1}`, name: `任务标题 ${i + 1}`, x: 90, y, width: 340, height: 30, text: item.title, style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `fin-ch6-task-body-${i + 1}`, name: `任务说明 ${i + 1}`, x: 90, y: y + 28, width: 810, height: 30, text: item.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35 } }),
    );
  });
  const mission = group(missionChildren, { id: 'fin-ch6-mission', name: '第 06 章任务卡', x: 860, y: 216, width: 940, height: 340 });
  popOnClick(mission, '任务卡点击弹动');
  interact(mission, 'click', [act.audio('fin-audio-click', false)]);

  const hsCash = hotspot({
    id: 'fin-ch6-hs-cash', name: '热点 · 净现比', x: 898, y: 612, width: 48, height: 48,
    label: '净现比', labelColor: C.onDark, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 340,
    tip: '净现比 = 经营活动现金流净额 ÷ 净利润。大于 1 含金量高；连续低于 1 说明利润更多地停留在应收账款与存货里。',
  });
  const hsStep = hotspot({
    id: 'fin-ch6-hs-step', name: '热点 · 三表联读三步法', x: 1240, y: 612, width: 48, height: 48,
    label: '三表联读三步法', labelColor: C.onDark, labelPosition: 'right', color: C.mint, pulse: true, tipWidth: 340,
    tip: '三表联读三步法：① 利润表看增长质量（收入、净利率）；② 资产负债表看风险（应收账款、存货、负债率）；③ 现金流量表看利润有没有变成现金（经营现金流、净现比）。',
  });
  animate(hsCash, 'pop', { trigger: 'click', duration: 360 });
  animate(hsStep, 'pop', { trigger: 'click', duration: 360 });
  interact(hsCash, 'click', [act.audio('fin-audio-click', false)]);
  interact(hsStep, 'click', [act.audio('fin-audio-click', false)]);
  const hsHint = t({
    id: 'fin-ch6-hs-hint', name: '热点操作提示', x: 898, y: 676, width: 860, height: 34,
    text: '点击两个热点：记住净现比，学会“三表联读三步法”。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  const cta = goldBtn({ id: 'fin-ch6-cta', name: '进入：案例公司体检按钮', label: '进入：案例公司体检', x: 120, y: 700, width: 408, height: 68, icon: 'arrowRight', iconPos: 'right', fontSize: 26 });
  addPress(cta);
  popOnClick(cta);
  interact(cta, 'click', [act.goto('fin-case')]);
  const skip = darkGhostBtn({ id: 'fin-ch6-skip', name: '直接去挑战：结业三连按钮', label: '直接去挑战：结业三连', x: 544, y: 706, width: 340, height: 56, icon: 'trophy', iconPos: 'left', fontSize: 21 });
  addPress(skip);
  interact(skip, 'click', [act.goto('fin-final')]);
  const hint = t({
    id: 'fin-ch6-hint', name: '章节页操作提示', x: 120, y: 782, width: 740, height: 32,
    text: '点击按钮进入第 26 页做案例体检，或直接跳到第 28 页结业挑战。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-ch6-footer', 25, '第 06 章 · 综合实战：财报侦探', true);

  add(p, halo, deco, kicker, num, bigIndex, title, rule, subtitle, desc, mission, hsCash, hsStep, hsHint, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'float', { startMode: 'delay', delay: 0, duration: 6400 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 300, duration: 640 });
  animate(hsCash, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsStep, 'zoomIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 860, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 950, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，欢迎来到最后一章「综合实战：财报侦探」。先看两个热点：净现比 = 经营现金流 ÷ 净利润，大于 1 说明利润含金量高，长期低于 1 就要警惕应收账款和存货；三表联读三步法：利润表看增长质量，资产负债表看风险，现金流量表看利润有没有变成现金。再看任务卡：我们要给云杉家居做一次三表联读体检，然后给三种“公司症状”开药方，最后完成结业挑战三连，并用三张表讲一个财务故事、完成课堂投票。点「进入：案例公司体检」开始，想直接挑战结业的同学可以点「直接去挑战：结业三连」。',
    goal: '明确第 6 章的综合实战任务，记住净现比与三表联读三步法，准备进入结业环节。',
    points: [
      '净现比 = 经营活动现金流净额 ÷ 净利润，衡量利润含金量。',
      '三表联读三步法：利润表看增长质量 → 资产负债表看风险 → 现金流量表看现金含金量。',
      '综合实战流程：案例体检 → 情景诊断开药方 → 结业挑战 → 商业汇报与投票。',
      '真实分析中要警惕“利润增长、现金流下滑、应收账款激增”的组合信号。',
    ],
    question: '如果一家公司的营收、净利润、经营现金流都在增长，还需要看什么？',
    answer: '还要看增长是否靠高负债支撑（资产负债率、短期借款）、利润含金量是否保持（净现比）、应收账款和存货增速是否超过营收增速，以及行业对比与可持续性。',
    operation: '点击两个圆形热点查看“净现比”与“三表联读三步法”；点击「进入：案例公司体检」进入第 26 页，或点击「直接去挑战：结业三连」跳到第 28 页；按 F 切换全屏。',
    transition: '先来到第一站：云杉家居的两条曲线，一条向上、一条向下——你看出了什么？',
  });
  return p;
}

// ================================================================ 26 案例公司体检：云杉家居

function buildCasePage(): Page {
  const p = page(
    'fin-case',
    '案例公司体检：云杉家居',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-case-kicker', '06 · 综合实战 · 三表联读');
  const num = pageNumBadge('fin-case-num', 26);
  const title = headingText('fin-case-title', '案例公司体检：云杉家居的“增长的烦恼”');
  const sub = leadText('fin-case-sub', '营收与净利润都在增长，现金流却大幅下滑——把三张表放在一起，你看到了什么？');

  // 左上：折线图
  const caseChart = chart({
    id: 'fin-case-chart', name: '应收账款与经营现金流折线图', x: 120, y: 280, width: 840, height: 384,
    chartType: 'line', title: '应收账款 vs 经营活动现金流（万元）',
    categories: ['2024', '2025', '2026'],
    series: [
      { name: '应收账款', values: [520, 700, 980], color: C.red },
      { name: '经营现金流', values: [360, 250, 120], color: C.mintDeep },
    ],
    options: {
      palette: [C.red, C.mintDeep], showLegend: true, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 1100, smooth: true, radarShape: 'polygon', pointRadius: 5, valuePrefix: '', valueSuffix: '',
      fontSize: 15, titleSize: 21, titleColor: C.pine, textColor: C.body, axisColor: '#B9AB88', gridColor: '#E7DEC6',
      barRadius: 0, donutInner: 0, background: C.cream, radius: 22, padding: 20, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartTip = group(
    [
      shape('roundRect', { id: 'fin-case-chart-tip-bg', name: '折线图提示底板', x: 0, y: 0, width: 540, height: 64, radius: 16, fill: { type: 'solid', color: C.pine }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-case-chart-tip-icon', name: '折线图提示图标', x: 14, y: 16, width: 32, height: 32, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'fin-case-chart-tip-text', name: '折线图提示文字', x: 56, y: 8, width: 470, height: 48, text: '2026 年应收账款 980 万，是当年净利润的 2.6 倍——利润都躺在客户的欠条里。', style: { fontSize: 16.5, fontWeight: 600, color: C.onDark, valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'fin-case-chart-tip', name: '折线图提示卡（初始隐藏）', x: 140, y: 292, width: 540, height: 64, visible: false },
  );
  interact(caseChart, 'hoverEnter', [act.show('fin-case-chart-tip', 'rise')]);
  interact(caseChart, 'hoverLeave', [act.hide('fin-case-chart-tip', 'fade')]);

  // 左下：三年数据表
  const caseTable = table({
    id: 'fin-case-table', name: '云杉家居三年核心数据表', x: 120, y: 676, width: 840, height: 210,
    columns: ['指标（万元）', '2024', '2025', '2026'],
    rows: [
      ['营业收入', '4,200', '4,600', '5,000'],
      ['净利润', '320', '350', '380'],
      ['经营活动现金流净额', '360', '250', '120'],
      ['应收账款', '520', '700', '980'],
      ['资产负债率', '42%', '50%', '58%'],
    ],
    columnWeights: [1.9, 1, 1, 1],
    style: {
      headerBg: C.pine, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F5F0E2',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 16, headerFontSize: 16,
      paddingX: 14, rowHeight: 34, headerHeight: 40, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  // 右侧：三表联读小测
  const caseQuiz = quiz({
    id: 'fin-case-quiz', name: '三表联读小测', x: 990, y: 280, width: 810, height: 540,
    prefix: '三表联读小测',
    question: '营收、净利润都在增长，经营现金流却从 360 万降到 120 万，最可能的原因是？',
    options: [
      { id: 'fin-case-quiz-a', text: '产品毛利率大幅下降，卖一单亏一单', correct: false },
      { id: 'fin-case-quiz-b', text: '应收账款从 520 万增至 980 万，回款变慢', correct: true },
      { id: 'fin-case-quiz-c', text: '公司当年大量回购股票并分红', correct: false },
      { id: 'fin-case-quiz-d', text: '所得税税率大幅提高', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_case_quiz',
    explanation: '应收账款两年从 520 万增至 980 万（+88.5%），增速远超营收 19%，大量利润被应收占用；同时资产负债率升至 58%，需警惕回款与偿债压力。',
    correctText: '答对了！应收激增、回款变慢是主因。',
    wrongText: '再看左侧折线：哪条线涨得最快、哪条线在掉头？',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 18.5, questionSize: 20, radius: 20,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'fin-case-hs', name: '热点 · 净现比', x: 1746, y: 290, width: 44, height: 44,
    label: '净现比', labelColor: C.pine, labelPosition: 'left', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '净现比 = 经营现金流 ÷ 净利润。云杉家居 2024 年为 360 ÷ 320 = 1.13，2026 年降到 120 ÷ 380 = 0.32，利润含金量明显下降。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });
  interact(hs, 'click', [act.audio('fin-audio-click', false)]);

  const stepStrip = group(
    [
      shape('roundRect', { id: 'fin-case-step-bg', name: '三表联读三步法底板', x: 0, y: 0, width: 810, height: 64, radius: 18, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 } }),
      icon({ id: 'fin-case-step-icon', name: '三表联读三步法图标', x: 16, y: 14, width: 36, height: 36, icon: 'layers', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 10 }),
      t({ id: 'fin-case-step-text', name: '三表联读三步法正文', x: 66, y: 6, width: 728, height: 52, text: '三步法：① 利润表看增长质量；② 资产负债表看应收、存货与负债率；③ 现金流量表看利润有没有变成现金。', style: { fontSize: 16, fontWeight: 600, color: '#56431D', valign: 'middle', lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'fin-case-step', name: '三表联读三步法提示条', x: 990, y: 832, width: 810, height: 64 },
  );

  const { prev, cta } = navPair('fin-case', '继续：情景诊断 · 开药方', 'fin-diagnose', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-case-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '悬停折线图看关键提示；完成右侧单选题；点热点回顾净现比。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-case-footer', 26, '案例公司体检：云杉家居');

  add(p, kicker, num, title, sub, caseChart, chartTip, caseTable, caseQuiz, hs, stepStrip, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('fin_case_quiz', ''), act.hide('fin-case-chart-tip', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(caseChart, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(caseTable, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(caseQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(hs, 'zoomIn', { startMode: 'delay', delay: 580, duration: 480 });
  animate(stepStrip, 'riseIn', { startMode: 'delay', delay: 620, duration: 540 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在给云杉家居做体检。先看左侧三条时间序列的数据表：营业收入 4,200 → 4,600 → 5,000 万，净利润 320 → 350 → 380 万，都在增长；可是经营活动现金流 360 → 250 → 120 万，一路下滑；应收账款 520 → 700 → 980 万，两年涨了 88.5%；资产负债率从 42% 升到 58%。再看折线图：红线是应收账款，一路向上；绿线是经营现金流，掉头向下。请同学回答右侧问题：最可能的原因是什么？A 毛利率大幅下降——不对，净利润还在增长；B 应收账款激增、回款变慢——对；C 回购分红——没有证据；D 所得税提高——不影响经营现金流这么多。所以答案是 B。最后点开热点“净现比”：云杉家居从 1.13 降到 0.32，利润含金量明显下降，这就是“增长的烦恼”。',
    goal: '能通过三年数据与折线图识别“利润增长但现金流失血”的典型信号，并从应收账款、负债率等资产负债表科目找到原因。',
    points: [
      '云杉家居 2026 年：营收 5,000 万（+8.7%）、净利润 380 万、经营现金流 120 万。',
      '应收账款 520 → 980 万（+88.5%）；资产负债表显示资产负债率 42% → 58%。',
      '净现比 360 ÷ 320 = 1.13（2024）→ 120 ÷ 380 = 0.32（2026），含金量明显下降。',
      '三表联读三步法：利润表看增长质量 → 资产负债表看风险 → 现金流量表看含金量。',
    ],
    question: '云杉家居的净利润还在增长，为什么说它的“增长质量”下降了？',
    answer: '因为利润没有同步变成现金：应收账款增速（+88.5%）远高于营收增速（+19%），经营现金流反而下降，净现比只有 0.32，同时负债率上升到 58%——说明增长主要靠赊销和加杠杆撑着，可持续性存疑。',
    operation: '把鼠标移到左侧折线图上查看关键提示；完成右侧单选题并查看解析；点击热点了解净现比的计算；点击「继续：情景诊断 · 开药方」进入第 27 页；按 F 切换全屏。',
    transition: '病因找到了，下一屏当一回“财务医生”，给三种常见症状各开一张处方笺。',
  });
  return p;
}

// ================================================================ 27 情景诊断：给公司开药方

function buildDiagnosePage(): Page {
  const p = page(
    'fin-diagnose',
    '情景诊断：给公司开药方',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-diag-kicker', '06 · 综合实战 · 情景诊断');
  const num = pageNumBadge('fin-diag-num', 27);
  const title = headingText('fin-diag-title', '情景诊断：给三种“公司症状”开药方');
  const sub = leadText('fin-diag-sub', '先看左侧三条“症状”，点击任意一条，右侧会显示对应的处方笺：病因、药方与监测指标。');

  // 左：三张症状卡
  const symptomSpecs = [
    {
      key: '1', iconName: 'chartLine', accent: C.goldDeep, tint: '#FBE7BC',
      title: '症状 1 · 利润为正，经营现金流长期为负',
      body: '净利润连续两年为正，但经营活动现金流净额连续为负，应收账款和存货越滚越大。',
    },
    {
      key: '2', iconName: 'shield', accent: C.red, tint: '#F6DCD5',
      title: '症状 2 · 流动比率低于 1，短期借款激增',
      body: '账上现金不够还一年内到期的债，只能借新还旧，短期借款一年增加了 300 万元。',
    },
    {
      key: '3', iconName: 'target', accent: C.blue, tint: '#DCE9F2',
      title: '症状 3 · 毛利率 40%，ROE 却只有 6%',
      body: '产品很赚钱，但仓库里堆着货、厂房开工不足，股东投入的钱转得很慢。',
    },
  ];
  const symptomCards: GroupNode[] = symptomSpecs.map((spec, i) => {
    const id = `fin-diag-sym-${spec.key}`;
    const card = group(
      [
        shape('roundRect', { id: `${id}-bg`, name: `症状 ${spec.key} 卡底板`, x: 0, y: 0, width: 780, height: 180, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${id}-icon`, name: `症状 ${spec.key} 图标`, x: 24, y: 22, width: 50, height: 50, icon: spec.iconName, color: spec.accent, strokeWidth: 2.2, background: { type: 'solid', color: spec.tint }, radius: 14 }),
        t({ id: `${id}-title`, name: `症状 ${spec.key} 标题`, x: 90, y: 24, width: 560, height: 42, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${id}-cta`, name: `症状 ${spec.key} 操作提示`, x: 620, y: 26, width: 136, height: 36, text: '点击看处方 →', style: { fontSize: 15.5, fontWeight: 700, color: spec.accent, align: 'right', valign: 'middle' } }),
        t({ id: `${id}-body`, name: `症状 ${spec.key} 描述`, x: 26, y: 84, width: 728, height: 78, text: spec.body, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true } }),
      ],
      { id, name: `症状卡 ${spec.key}`, x: 120, y: 280 + i * 196, width: 780, height: 180 },
    );
    popOnClick(card, `症状卡 ${spec.key} 点击弹动`);
    const own = `fin-diag-p${spec.key}`;
    const others = ['fin-diag-p1', 'fin-diag-p2', 'fin-diag-p3'].filter((pid) => pid !== own);
    interact(card, 'click', [
      act.audio('fin-audio-click', false),
      act.setVar('fin_diag_active', spec.key),
      act.hide('fin-diag-empty', 'fade'),
      ...others.map((pid) => act.hide(pid, 'fade')),
      act.show(own, 'rise'),
    ]);
    return card;
  });

  // 右：处方笺面板
  const buildRxPanel = (spec: { key: string; iconName: string; accent: string; tint: string; title: string; cause: string; cure: string; watch: string; visible: boolean }): GroupNode => {
    const id = `fin-diag-p${spec.key}`;
    const labelPill = (suffix: string, label: string, y: number): TextNode => t({
      id: `${id}-${suffix}-label`, name: `处方标签 · ${label}`, x: 28, y, width: 100, height: 36, text: label,
      background: { type: 'solid', color: spec.tint }, radius: 12,
      style: { fontSize: 18, fontWeight: 700, color: spec.accent, align: 'center', valign: 'middle' },
    });
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: `处方笺 ${spec.key} 底板`, x: 0, y: 0, width: 860, height: 372, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${id}-icon`, name: `处方笺 ${spec.key} 图标`, x: 26, y: 22, width: 52, height: 52, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 14 }),
        t({ id: `${id}-tag`, name: `处方笺 ${spec.key} 标签`, x: 94, y: 24, width: 360, height: 28, text: `处方笺 · 症状 ${spec.key}`, style: { fontSize: 16.5, fontWeight: 700, color: spec.accent, valign: 'middle', letterSpacing: 2 } }),
        t({ id: `${id}-title`, name: `处方笺 ${spec.key} 标题`, x: 94, y: 50, width: 740, height: 40, text: spec.title, style: { fontSize: 24, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
        labelPill('cause', '病因', 130),
        t({ id: `${id}-cause`, name: `处方笺 ${spec.key} 病因`, x: 144, y: 126, width: 690, height: 62, text: spec.cause, style: { fontSize: 18, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
        labelPill('cure', '药方', 202),
        t({ id: `${id}-cure`, name: `处方笺 ${spec.key} 药方`, x: 144, y: 198, width: 690, height: 90, text: spec.cure, style: { fontSize: 18, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
        labelPill('watch', '监测', 302),
        t({ id: `${id}-watch`, name: `处方笺 ${spec.key} 监测指标`, x: 144, y: 298, width: 690, height: 56, text: spec.watch, style: { fontSize: 18, fontWeight: 600, color: C.mintDeep, lineHeight: 1.55, wrap: true } }),
      ],
      { id, name: `处方笺 ${spec.key}（初始隐藏）`, x: 940, y: 280, width: 860, height: 372, visible: spec.visible },
    );
  };

  const emptyPanel = group(
    [
      shape('roundRect', { id: 'fin-diag-empty-bg', name: '处方笺占位底板', x: 0, y: 0, width: 860, height: 372, radius: 24, fill: { type: 'solid', color: '#FBF7EA' }, stroke: { color: C.ruleDark, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-diag-empty-icon', name: '处方笺占位图标', x: 380, y: 84, width: 100, height: 100, icon: 'file', color: '#C9BA95', strokeWidth: 1.8 }),
      t({ id: 'fin-diag-empty-title', name: '处方笺占位标题', x: 80, y: 204, width: 700, height: 44, text: '点击左侧任意一张症状卡', style: { fontSize: 26, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle' } }),
      t({ id: 'fin-diag-empty-body', name: '处方笺占位说明', x: 80, y: 254, width: 700, height: 40, text: '右侧会显示对应的处方笺：病因、药方与监测指标。', style: { fontSize: 18.5, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' } }),
    ],
    { id: 'fin-diag-empty', name: '处方笺占位卡', x: 940, y: 280, width: 860, height: 372 },
  );

  const rx1 = buildRxPanel({
    key: '1', iconName: 'chartLine', accent: C.goldDeep, tint: '#FBE7BC', visible: false,
    title: '利润为正、现金流为负：钱被应收与存货占用',
    cause: '收入靠赊销推动、回款变慢，同时存货增加，利润停留在“欠条”和仓库里。',
    cure: '收紧信用政策、加大催收；按订单采购控制存货；把净现比纳入月度经营考核。',
    watch: '净现比回到 1 附近；应收账款增速不高于营业收入增速。',
  });
  const rx2 = buildRxPanel({
    key: '2', iconName: 'shield', accent: C.red, tint: '#F6DCD5', visible: false,
    title: '流动比率低于 1：短期偿债拉响警报',
    cause: '一年内要还的债超过了一年内的流动资产，只能借新还旧，期限错配。',
    cure: '用长期借款置换部分短期借款；加速存货变现与回款；暂缓资本开支与分红。',
    watch: '流动比率回到 1.2 以上；现金短债比 ≥ 1；短期借款占比下降。',
  });
  const rx3 = buildRxPanel({
    key: '3', iconName: 'target', accent: C.blue, tint: '#DCE9F2', visible: false,
    title: '高毛利、低 ROE：资产转得太慢',
    cause: '毛利率 40% 不低，但存货与固定资产周转慢、闲置多，或权益乘数过低，资产效率差。',
    cure: '清理呆滞库存、提高产能利用率；按需扩产；在风险可控前提下适度使用杠杆。',
    watch: '总资产周转率、存货周转率与 ROE 同步改善。',
  });

  const activeText = t({
    id: 'fin-diag-active', name: '当前查看状态（动态）', x: 940, y: 656, width: 860, height: 28,
    text: '{{ fin_diag_active == "1" ? "当前查看：症状 1 · 利润为正、现金流为负" : fin_diag_active == "2" ? "当前查看：症状 2 · 流动比率低于 1" : fin_diag_active == "3" ? "当前查看：症状 3 · 高毛利低 ROE" : "尚未选择症状卡" }}',
    style: { fontSize: 16.5, fontWeight: 700, color: C.mintDeep, valign: 'middle' },
  });

  const noteCard = noteStrip({
    id: 'fin-diag-note', name: '开药方三原则便签', x: 940, y: 692, width: 860, height: 194, iconName: 'lightbulb',
    title: '开药方三原则', body: '① 先看现金流能不能撑住短期债务；\n② 再找利润被谁占用（应收、存货）；\n③ 最后才谈增长与杠杆。',
    titleSize: 22, bodySize: 18.5,
  });
  const hs = hotspot({
    id: 'fin-diag-hs', name: '热点 · 什么时候该警惕赊销', x: 1746, y: 702, width: 44, height: 44,
    label: '何时警惕赊销', labelColor: C.pine, labelPosition: 'left', color: C.goldDeep, pulse: true, tipWidth: 330,
    tip: '当应收账款增速持续高于营业收入增速、经营现金流连续两期为负时，说明增长主要靠赊销撑着，要立刻收紧信用政策并计提坏账准备。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });
  interact(hs, 'click', [act.audio('fin-audio-click', false)]);

  const { prev, cta } = navPair('fin-diag', '继续：结业挑战 · 限时三连', 'fin-final', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-diag-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '依次点击左侧三张症状卡，右侧会显示对应处方笺；按 F 切换全屏。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-diag-footer', 27, '情景诊断：给公司开药方');

  add(p, kicker, num, title, sub, ...symptomCards, emptyPanel, rx1, rx2, rx3, activeText, noteCard, hs, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('fin_diag_active', '0'),
    act.show('fin-diag-empty', 'none'),
    act.hide('fin-diag-p1', 'none'),
    act.hide('fin-diag-p2', 'none'),
    act.hide('fin-diag-p3', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(symptomCards[0], 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(symptomCards[1], 'slideInLeft', { startMode: 'delay', delay: 320, duration: 600 });
  animate(symptomCards[2], 'slideInLeft', { startMode: 'delay', delay: 390, duration: 600 });
  animate(emptyPanel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(activeText, 'fadeIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(hs, 'zoomIn', { startMode: 'delay', delay: 680, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页请同学们当财务医生。左边有三张症状卡，点击任意一张，右侧就开出对应的处方笺。症状 1：利润为正，但经营现金流长期为负——病因是收入靠赊销、回款慢、存货增加，利润停在欠条和仓库里；药方是收紧信用政策、加大催收、按订单采购并控制存货；监测净现比回到 1 附近，应收增速不高于营收增速。症状 2：流动比率低于 1、短期借款激增——病因是短期债务超过流动资产，借新还旧；药方是用长期借款置换短期借款、加速变现、暂缓资本开支和分红；监测流动比率回到 1.2 以上。症状 3：毛利率 40%，ROE 却只有 6%——病因是资产转得慢；药方是清库存、提产能利用率、适度用杠杆；监测总资产周转率与 ROE。最后记住开药方三原则：先看现金流撑不撑得住，再找利润被谁占用，最后才谈增长与杠杆。',
    goal: '能针对三种典型财务症状，说出病因、给出可执行的药方，并说出要持续监测的指标。',
    points: [
      '症状 1（利润正、现金流负）：赊销扩张 + 存货积压；药方是收紧信用、加大催收、控制存货；监测净现比。',
      '症状 2（流动比率 < 1）：短期债务超流动资产；药方是长债置换短债、加速变现、暂缓资本开支；监测流动比率与现金短债比。',
      '症状 3（高毛利低 ROE）：资产周转慢；药方是清库存、提产能利用率、适度用杠杆；监测总资产周转率与 ROE。',
      '开药方三原则：先看现金流，再找占用，最后谈增长与杠杆。',
    ],
    question: '如果一家公司同时出现症状 1 和症状 2，应该先治哪一个？',
    answer: '先治症状 2（短期偿债）：现金流撑不住会直接导致资金链断裂，是“急救”；同时通过催收应收账款、清理存货既能补现金又能缓解症状 1，是“一箭双雕”的抓手。',
    operation: '依次点击左侧三张症状卡，观察右侧处方笺的切换与“当前查看”状态更新；点击热点了解何时该警惕赊销；点击「继续：结业挑战 · 限时三连」进入第 28 页；按 F 切换全屏。',
    transition: '药方开完了，最后来一场结业挑战：限时 90 秒，三连闯关。',
  });
  return p;
}

// ================================================================ 28 结业挑战：限时闯关三连

function buildFinalPage(): Page {
  const p = page(
    'fin-final',
    '结业挑战：限时闯关三连',
    { type: 'gradient', color: '#F6F1E4', color2: '#EEE7D3', angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-final-kicker', '06 · 综合实战 · 结业挑战');
  const num = pageNumBadge('fin-final-num', 28);
  const title = headingText('fin-final-title', '结业挑战：三连闯关，检验学习成果');
  const sub = leadText('fin-final-sub', '90 秒内完成 1 道选择题与 2 个填空，再点「提交结业检查」；全部正确即可点亮结业徽章。');

  // 左上：选择题
  const finalQuiz = quiz({
    id: 'fin-final-q1', name: '结业三连第 1 题 · 净利率与净现比', x: 120, y: 280, width: 1060, height: 536,
    prefix: '结业三连 · 第 1 题（选择）',
    question: '某公司营业收入 5,000 万、净利润 380 万、经营现金流 120 万，则净利率与净现比分别为？',
    options: [
      { id: 'fin-final-q1-a', text: '净利率 7.6%；净现比 0.32', correct: true },
      { id: 'fin-final-q1-b', text: '净利率 7.6%；净现比 3.17', correct: false },
      { id: 'fin-final-q1-c', text: '净利率 13.2%；净现比 0.32', correct: false },
      { id: 'fin-final-q1-d', text: '净利率 3.2%；净现比 7.6', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_final_q1',
    explanation: '净利率 = 净利润 ÷ 营业收入 = 380 ÷ 5,000 = 7.6%；净现比 = 经营现金流 ÷ 净利润 = 120 ÷ 380 ≈ 0.32，利润含金量偏低。',
    correctText: '答对了！净利率 7.6%，净现比约 0.32。',
    wrongText: '净利率的分母是营业收入；净现比的分子是经营现金流、分母是净利润。',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 19, questionSize: 21, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右上：填空题
  const finalBlank = fillBlank({
    id: 'fin-final-blank', name: '结业三连第 2–3 题 · 权益与负债率', x: 1220, y: 280, width: 580, height: 420,
    prefix: '结业三连 · 第 2–3 题（填空）',
    question: '某公司资产 2,300 万元、负债 1,380 万元，则所有者权益为 ____ 万元，资产负债率为 ____%。',
    blanks: [
      { id: 'fin-final-blank-1', label: '第 1 空 · 所有者权益（万元）', placeholder: '填数字', answers: ['920', '920万', '920万元'], width: 150 },
      { id: 'fin-final-blank-2', label: '第 2 空 · 资产负债率（%）', placeholder: '填数字', answers: ['60', '60%', '60％'], width: 150 },
    ],
    explanation: '所有者权益 = 资产 − 负债 = 2,300 − 1,380 = 920 万元；资产负债率 = 负债 ÷ 资产 = 1,380 ÷ 2,300 = 60%。',
    correctText: '两空全对！权益 920 万元，资产负债率 60%。',
    wrongText: '先算权益（资产 − 负债），再算负债 ÷ 资产。',
    variableName: 'fin_final_blank',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F4EFDF', inputBorder: '#CDBF9C', focusColor: C.mint, accent: C.mint,
      correctColor: '#1F8A63', wrongColor: C.red, fontSize: 18.5, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上计时器与重置
  const finalTimer = timer({
    id: 'fin-final-timer', name: '结业挑战倒计时 90 秒', x: 1220, y: 716, width: 270, height: 128,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！复盘后再挑战',
    style: { color: C.pine, bg: C.cream, borderColor: C.rule, accent: C.pine, fontSize: 34, radius: 20 },
    shadow: cardShadow,
  });
  const resetBtn = goldBtn({ id: 'fin-final-reset', name: '重新挑战按钮', label: '重新挑战', x: 1506, y: 752, width: 294, height: 56, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);
  const resetHint = t({
    id: 'fin-final-reset-hint', name: '重置说明', x: 1220, y: 856, width: 580, height: 34,
    text: '点「重新挑战」或按 R 可重置三题与计时器；按 F 切换全屏。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  // 左下：提交检查条
  const submitBtn = goldBtn({ id: 'fin-final-submit', name: '提交结业检查按钮', label: '提交结业检查', x: 12, y: 8, width: 296, height: 50, icon: 'check', iconPos: 'left', fontSize: 20 });
  addPress(submitBtn);
  popOnClick(submitBtn);
  const checkBar = group(
    [
      shape('roundRect', { id: 'fin-final-bar-bg', name: '提交检查条底板', x: 0, y: 0, width: 1060, height: 66, radius: 18, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      submitBtn,
    ],
    { id: 'fin-final-bar', name: '提交检查条', x: 120, y: 828, width: 1060, height: 66 },
  );
  const statusText = t({
    id: 'fin-final-status', name: '结业检查状态（动态）', x: 446, y: 838, width: 720, height: 46,
    text: '{{ fin_final_q1 == "correct" ? (fin_final_blank == "1" ? "选择题与两道填空已全部正确，点「提交结业检查」领取徽章。" : "选择题已答对，请完成右侧两道填空。") : (fin_final_blank == "1" ? "填空已全对，请完成上方选择题。" : "完成上方选择题与右侧填空后，点「提交结业检查」。") }}',
    style: { fontSize: 18, fontWeight: 700, color: C.pine, valign: 'middle' },
  });

  // 结果横幅与彩带
  const badgeBanner = bannerGroup({
    id: 'fin-final-badge', name: '结业徽章横幅（初始隐藏）', x: 560, y: 420, width: 800, height: 136,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '结业达成！三连全部正确', body: '净利率 7.6%、净现比 0.32、权益 920 万、负债率 60%——三表与核心指标你已掌握。',
    titleColor: '#166534', bodyColor: '#1F5B3A', titleSize: 25, bodySize: 17.5,
  });
  const warnBanner = bannerGroup({
    id: 'fin-final-warn', name: '结业检查提醒横幅（初始隐藏）', x: 560, y: 420, width: 800, height: 136,
    iconName: 'warning', accent: C.goldDeep, bg: '#FFF4E5', stroke: C.gold,
    title: '还差一点，再检查一下', body: '确保选择题已答对、两道填空都正确，再点「提交结业检查」。',
    titleColor: C.goldInk, bodyColor: '#6B4308', titleSize: 24, bodySize: 17.5,
  });
  const confetti = effect({
    id: 'fin-final-confetti', name: '结业通关彩带', x: 120, y: 280, width: 1680, height: 600,
    kind: 'confetti', colors: [C.gold, C.mint, C.red, '#FFF3D0', '#FFD574'], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const makeWarn = (): Action[] => [act.hide('fin-final-badge', 'none'), act.show('fin-final-warn', 'pop'), act.audio('fin-audio-alert', false), act.wait(1700), act.hide('fin-final-warn', 'fade')];
  interact(submitBtn, 'click', [
    act.audio('fin-audio-click', false),
    act.branch(
      when('fin_final_q1', 'eq', 'correct'),
      [
        act.branch(
          when('fin_final_blank', 'eq', '1'),
          [
            act.hide('fin-final-warn', 'none'),
            act.show('fin-final-badge', 'pop'),
            act.show('fin-final-confetti', 'none'),
            act.audio('fin-audio-success', false),
          ],
          makeWarn(),
        ),
      ],
      makeWarn(),
    ),
  ]);

  const { prev, cta } = navPair('fin-final', '继续：商业汇报与投票', 'fin-report', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-final-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '完成三题后点「提交结业检查」；全部正确会弹出结业徽章并撒彩带。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-final-footer', 28, '结业挑战：限时闯关三连');

  add(p, kicker, num, title, sub, finalQuiz, finalBlank, finalTimer, resetBtn, resetHint, checkBar, statusText, badgeBanner, warnBanner, confetti, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [
    act.setVar('fin_final_q1', ''),
    act.setVar('fin_final_blank', ''),
    act.hide('fin-final-badge', 'none'),
    act.hide('fin-final-warn', 'none'),
    act.hide('fin-final-confetti', 'none'),
  ]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(finalQuiz, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(finalBlank, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(finalTimer, 'riseIn', { startMode: 'delay', delay: 460, duration: 540 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 580, duration: 440 });
  animate(checkBar, 'riseIn', { startMode: 'delay', delay: 620, duration: 540 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一关是结业挑战“限时三连”，90 秒。第 1 题在左上方：营业收入 5,000 万、净利润 380 万、经营现金流 120 万，净利率 = 380 ÷ 5,000 = 7.6%，净现比 = 120 ÷ 380 ≈ 0.32，所以选 A；注意 3.17 是把分子分母倒过来了。第 2、3 题在右上方：资产 2,300 万、负债 1,380 万，所有者权益 = 2,300 − 1,380 = 920 万，资产负债率 = 1,380 ÷ 2,300 = 60%。三题都完成后，点下方「提交结业检查」：全部正确会弹出结业徽章横幅并撒彩带；有错会弹出提醒，检查后再提交。时间到或想重来，点「重新挑战」或按 R。',
    goal: '在限时条件下综合运用净利率、净现比、所有者权益与资产负债率的计算，完成结业检验。',
    points: [
      '净利率 = 380 ÷ 5,000 = 7.6%；净现比 = 120 ÷ 380 ≈ 0.32（不是 3.17）。',
      '所有者权益 = 2,300 − 1,380 = 920 万元；资产负债率 = 1,380 ÷ 2,300 = 60%。',
      '三题完成后点「提交结业检查」：全部正确触发结业徽章与彩带，否则弹出提醒。',
      '90 秒倒计时可随时开始；点「重新挑战」或按 R 重置三题与计时器。',
    ],
    question: '“净现比 0.32”和“净现比 3.17”只差一个倒数，为什么意义完全不同？',
    answer: '净现比 = 经营现金流 ÷ 净利润：0.32 表示每 1 元利润只对应 0.32 元经营现金，利润含金量低；3.17 则是每 1 元利润带来 3.17 元现金，含金量很高。公式的分子分母不能颠倒。',
    operation: '点计时器「开始」启动 90 秒倒计时；完成左上选择题，并在右上填空题填写两个数字后提交；三题完成后点「提交结业检查」，查看结业徽章横幅与彩带；点「重新挑战」或按 R 重置；点击「继续：商业汇报与投票」进入第 29 页；按 F 切换全屏。',
    transition: '恭喜通关！最后一步，把三张表讲成一个让人信服的商业汇报，再投出你的一票。',
  });
  return p;
}

// ================================================================ 29 商业汇报：财务故事与投票

function buildReportPage(): Page {
  const p = page(
    'fin-report',
    '商业汇报：财务故事与投票',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = kickerText('fin-report-kicker', '06 · 综合实战 · 商业汇报');
  const num = pageNumBadge('fin-report-num', 29);
  const title = headingText('fin-report-title', '商业汇报：用三张表讲一个财务故事');
  const sub = leadText('fin-report-sub', '汇报不是念数字，而是“结论先行、三表举证、行动建议”；最后用投票选出你心中最该先看的报表。');

  // 左：汇报三步法标签页
  const reportTabs = tabs({
    id: 'fin-report-tabs', name: '商业汇报三步法标签页', x: 120, y: 286, width: 820, height: 420,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'fin-report-tab-1', label: '结论先行', icon: 'flag', title: '① 结论先行：一句话说清判断',
        body: '例：“公司营收增长 19%，但经营现金流从 360 万降到 120 万，增长质量下降，建议先收紧信用政策。”\n先给结论，让听众 30 秒内知道你的核心判断，再展开证据。',
      },
      {
        id: 'fin-report-tab-2', label: '三表举证', icon: 'layers', title: '② 三表举证：每个结论都有数字支撑',
        body: '利润表：营收 4,200 → 5,000 万，净利率 7.6%。\n资产负债表：应收账款 520 → 980 万，资产负债率 58%。\n现金流量表：经营现金流 360 → 120 万，净现比 0.32。',
      },
      {
        id: 'fin-report-tab-3', label: '行动建议', icon: 'target', title: '③ 行动建议：可执行、可考核的动作',
        body: '· 收紧信用政策，把应收增速压到营收增速以下；\n· 清理呆滞库存，按订单采购；\n· 用长期借款置换部分短期借款；\n· 把净现比纳入月度经营例会。',
      },
    ],
    style: {
      accent: C.pine, cardBg: C.cream, cardBorder: C.rule, tabBg: '#EFE7D2', activeTabColor: C.pine, tabColor: '#6B7A72',
      titleColor: C.pine, bodyColor: C.body, tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 26, tabSize: 19,
    },
    shadow: cardShadow,
  });
  interact(reportTabs, 'click', [act.audio('fin-audio-click', false)]);

  // 左下：SQL 核验代码
  const sqlCode = codeBlock({
    id: 'fin-report-sql', name: '增长质量核验 SQL', x: 120, y: 716, width: 820, height: 184,
    language: 'sql', filename: 'check_quality.sql', showHeader: true, showLineNumbers: true, wrap: false, highlightLines: [3, 4],
    code: [
      "-- 核验“增长质量”：净利率 与 净现比",
      'SELECT year, revenue, net_profit, operating_cash_flow,',
      '       ROUND(net_profit / revenue * 100, 1) AS net_margin_pct,',
      '       ROUND(operating_cash_flow / net_profit, 2) AS cash_to_profit',
      'FROM   financial_summary ORDER BY year;',
    ].join('\n'),
    style: {
      background: '#0F2B23', headerBg: '#164235', headerColor: '#E8E2CE', textColor: '#EDE6D2',
      lineNumberColor: '#6F8B7F', accent: C.gold, fontSize: 14.5, lineHeight: 1.5, radius: 18, padding: 12,
    },
    shadow: cardShadow,
  });

  // 右：课堂投票卡
  const voteStyle = {
    background: '#F4EFDF', hoverBackground: '#ECE4CE', textColor: C.ink, fontSize: 20, fontWeight: 700,
    radius: 16, borderColor: '#CDBF9C', borderWidth: 1.5, paddingX: 18,
  };
  const voteA = btn({ id: 'fin-vote-btn-a', name: '投票 · 利润表', x: 30, y: 96, width: 780, height: 62, label: '利润表 · 看赚了多少', icon: 'chartLine', iconPosition: 'left', hoverEffect: 'lift', style: voteStyle });
  const voteB = btn({ id: 'fin-vote-btn-b', name: '投票 · 资产负债表', x: 30, y: 170, width: 780, height: 62, label: '资产负债表 · 看家底与风险', icon: 'layers', iconPosition: 'left', hoverEffect: 'lift', style: voteStyle });
  const voteC = btn({ id: 'fin-vote-btn-c', name: '投票 · 现金流量表', x: 30, y: 244, width: 780, height: 62, label: '现金流量表 · 看钱有没有回来', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift', style: voteStyle });
  [voteA, voteB, voteC].forEach((item, i) => {
    addPress(item);
    popOnClick(item, `投票按钮 ${i + 1} 点击弹动`);
  });
  interact(voteA, 'click', [act.audio('fin-audio-click', false), act.addVar('fin_vote_a', '1'), act.setVar('fin_vote_mine', 'a')]);
  interact(voteB, 'click', [act.audio('fin-audio-click', false), act.addVar('fin_vote_b', '1'), act.setVar('fin_vote_mine', 'b')]);
  interact(voteC, 'click', [act.audio('fin-audio-click', false), act.addVar('fin_vote_c', '1'), act.setVar('fin_vote_mine', 'c')]);

  const voteReset = ghostBtn({ id: 'fin-vote-reset', name: '重置投票按钮', label: '重置投票', x: 30, y: 542, width: 200, height: 48, icon: 'refresh', iconPos: 'left', fontSize: 18 });
  addPress(voteReset);
  interact(voteReset, 'click', [act.audio('fin-audio-click', false), act.resetPage()]);

  const pollCard = group(
    [
      shape('roundRect', { id: 'fin-poll-bg', name: '课堂投票卡底板', x: 0, y: 0, width: 840, height: 606, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-poll-icon', name: '课堂投票图标', x: 26, y: 22, width: 50, height: 50, icon: 'chartPie', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'fin-poll-title', name: '课堂投票标题', x: 90, y: 24, width: 560, height: 44, text: '课堂投票 · 看财报你先看哪张表？', style: { fontSize: 24, fontWeight: 700, color: C.pine, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-poll-tag', name: '课堂投票标签', x: 700, y: 28, width: 110, height: 34, text: '实时计票', background: { type: 'solid', color: C.goldPale }, radius: 17, style: { fontSize: 16, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle' } }),
      voteA, voteB, voteC,
      t({ id: 'fin-poll-counts', name: '实时票数（动态）', x: 30, y: 322, width: 780, height: 40, text: '利润表 {{ fin_vote_a }} 票 · 资产负债表 {{ fin_vote_b }} 票 · 现金流量表 {{ fin_vote_c }} 票', style: { fontSize: 20, fontWeight: 700, color: C.pine, align: 'center', valign: 'middle' } }),
      t({ id: 'fin-poll-leading', name: '当前领先（动态）', x: 30, y: 368, width: 780, height: 44, text: '{{ fin_vote_a + fin_vote_b + fin_vote_c == 0 ? "还没有人投票，点上方按钮投出第一票。" : fin_vote_a >= fin_vote_b ? (fin_vote_a >= fin_vote_c ? "当前领先：利润表" : "当前领先：现金流量表") : (fin_vote_b >= fin_vote_c ? "当前领先：资产负债表" : "当前领先：现金流量表") }}', style: { fontSize: 22, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle' } }),
      t({ id: 'fin-poll-mine', name: '我的投票（动态）', x: 30, y: 416, width: 780, height: 36, text: '{{ fin_vote_mine == "a" ? "你投了：利润表" : fin_vote_mine == "b" ? "你投了：资产负债表" : fin_vote_mine == "c" ? "你投了：现金流量表" : "你还没投票" }}', style: { fontSize: 18, fontWeight: 600, color: C.mintDeep, align: 'center', valign: 'middle' } }),
      t({ id: 'fin-poll-note', name: '投票说明', x: 30, y: 458, width: 780, height: 80, text: '投票只是热身：真实汇报里三张表要一起看——利润表看增长，资产负债表看风险，现金流量表看含金量。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true } }),
      voteReset,
      t({ id: 'fin-poll-reset-hint', name: '投票重置说明', x: 250, y: 542, width: 560, height: 48, text: '每点一次票数 +1；点「重置投票」或按 R 可清零全部票数。', style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'fin-poll', name: '课堂投票卡', x: 960, y: 286, width: 840, height: 606 },
  );

  const { prev, cta } = navPair('fin-report', '继续：课堂小结与行动', 'fin-summary', { ctaWidth: 420 });
  const hint = t({
    id: 'fin-report-hint', name: '本页操作提示', x: 740, y: 928, width: 820, height: 34,
    text: '点击标签页切换汇报三步法；在右侧投票区点击按钮投票，票数与领先者实时更新。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.muted, valign: 'middle' },
  });
  const footer = footerText('fin-report-footer', 29, '商业汇报：财务故事与投票');

  add(p, kicker, num, title, sub, reportTabs, sqlCode, pollCard, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [
    act.setVar('fin_vote_a', '0'),
    act.setVar('fin_vote_b', '0'),
    act.setVar('fin_vote_c', '0'),
    act.setVar('fin_vote_mine', ''),
  ]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(reportTabs, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(sqlCode, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(pollCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 930, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '学完财报，最后一步是把它讲给别人听。左边是商业汇报三步法，请依次点开三个标签：第一，结论先行——一句话说清判断，例如“公司营收增长 19%，但经营现金流从 360 万降到 120 万，增长质量下降，建议先收紧信用政策”；第二，三表举证——利润表看营收与净利率，资产负债表看应收账款和负债率，现金流量表看经营现金流与净现比；第三，行动建议——收紧信用政策、清理呆滞库存、长债置换短债、把净现比纳入月度例会。左下角 SQL 演示了如何用三张表的数字核验净利率与净现比。最后请同学们在右侧投票：看财报你先看哪张表？点按钮投票，票数、领先者和“你投了”都会实时更新。其实三张表要一起看：利润表看增长，资产负债表看风险，现金流量表看含金量。',
    goal: '掌握“结论先行、三表举证、行动建议”的财务汇报结构，并能用实时投票表达观点、理解三表互补。',
    points: [
      '结论先行：先给判断，例如“营收增长但现金流下滑，增长质量下降”。',
      '三表举证：利润表看增长，资产负债表看风险，现金流量表看含金量，每个结论都有数字。',
      '行动建议：可执行、可考核（收紧信用、清库存、置换短债、净现比入考核）。',
      'SQL 核验：ROUND(net_profit / revenue * 100, 1) 与 ROUND(operating_cash_flow / net_profit, 2)。',
    ],
    question: '为什么汇报时“结论先行”比“从头念报表”更有效？',
    answer: '听众的注意力有限：先给结论能让他们知道你要证明什么，后面的数据才有“落点”；再把三表证据与行动建议按逻辑铺开，汇报就从“念数字”变成了“讲故事、给方案”。',
    operation: '点击左侧标签页切换结论先行、三表举证、行动建议；查看下方 SQL 核验代码；在右侧点击三个投票按钮投票，观察票数、当前领先与“你投了”的实时变化；点「重置投票」或按 R 清零票数；点击「继续：课堂小结与行动」进入第 30 页；按 F 切换全屏。',
    transition: '汇报和投票都完成了，来到最后一页：课堂小结与三表体检清单。',
  });
  return p;
}

// ================================================================ 30 课堂小结与行动号召（结课页）

function buildSummaryPage(): Page {
  const p = page(
    'fin-summary',
    '三表复盘与行动',
    { type: 'gradient', color: C.pineDeep, color2: '#0F4638', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fin-sum-kicker', name: '结课页眉标', x: 120, y: 94, width: 1120, height: 40, text: 'COURSE SUMMARY · 课堂小结与行动号召',
    style: { fontSize: 21, fontWeight: 700, color: C.gold, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNumBadge('fin-sum-num', 30, C.onDarkMuted);
  const title = headingText('fin-sum-title', '课堂小结：三张表，一套读懂公司的语言', { color: C.onDark });
  const lead = leadText('fin-sum-lead', '本课共 30 页，大约 60 分钟：从三大报表到核心指标，再到综合实战，你已具备读懂一份财报的基本功。', { color: '#C9DCD1' });

  // 左：四张小结卡
  const summarySpecs = [
    { key: 'is', iconName: 'chartLine', accent: C.gold, tint: '#144F3F', title: '利润表 · 算清赚钱账', body: '五级阶梯：营业收入 → 毛利 → 营业利润 → 利润总额 → 净利润。' },
    { key: 'bs', iconName: 'layers', accent: '#8FDDBA', tint: '#144F3F', title: '资产负债表 · 家底快照', body: '资产 = 负债 + 所有者权益；流动比率 = 流动资产 ÷ 流动负债。' },
    { key: 'cf', iconName: 'refresh', accent: '#8FC7E8', tint: '#144F3F', title: '现金流量表 · 真金白银', body: '经营 + 投资 + 筹资 = 现金净增加；净现比看利润含金量。' },
    { key: 'ratio', iconName: 'target', accent: C.gold, tint: '#144F3F', title: '财务指标 · 公司体检单', body: 'ROE = 净利率 × 总资产周转率 × 权益乘数；指标要结合行业看。' },
  ];
  const summaryCards = summarySpecs.map((spec, i) => {
    const id = `fin-sum-card-${spec.key}`;
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: `${spec.title}底板`, x: 0, y: 0, width: 440, height: 180, radius: 22, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
        icon({ id: `${id}-icon`, name: `${spec.title}图标`, x: 20, y: 18, width: 46, height: 46, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 13 }),
        t({ id: `${id}-title`, name: `${spec.title}标题`, x: 80, y: 20, width: 340, height: 40, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
        t({ id: `${id}-body`, name: `${spec.title}正文`, x: 24, y: 76, width: 392, height: 92, text: spec.body, style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.6, wrap: true } }),
      ],
      { id, name: spec.title, x: 120 + (i % 2) * 460, y: 280 + Math.floor(i / 2) * 196, width: 440, height: 180 },
    );
  });

  // 左下：三表体检清单
  const actionCard = group(
    [
      shape('roundRect', { id: 'fin-sum-act-bg', name: '三表体检清单底板', x: 0, y: 0, width: 900, height: 216, radius: 24, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.darkLine, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-sum-act-icon', name: '三表体检清单图标', x: 24, y: 20, width: 46, height: 46, icon: 'book', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 13 }),
      t({ id: 'fin-sum-act-title', name: '三表体检清单标题', x: 86, y: 22, width: 500, height: 42, text: '三表体检清单', style: { fontSize: 23, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-sum-act-body', name: '三表体检清单正文', x: 28, y: 82, width: 844, height: 120, text: '① 找一家熟悉的上市公司，下载最近一年年报，用“三表联读三步法”写 200 字体检笔记；\n② 计算它的毛利率、净利率、ROE 与净现比，与同行业公司做对比；\n③ 用“结论先行 + 三表举证 + 行动建议”把结论讲给同学听。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'fin-sum-act', name: '三表体检清单', x: 120, y: 676, width: 900, height: 216 },
  );

  // 右上：结业徽章与点赞
  const badgeBtn = goldBtn({ id: 'fin-sum-badge-btn', name: '领取结业徽章按钮', label: '领取结业徽章', x: 28, y: 134, width: 270, height: 56, icon: 'trophy', iconPos: 'left', fontSize: 21 });
  addPress(badgeBtn);
  popOnClick(badgeBtn);
  const likeBtn = btn({
    id: 'fin-sum-like-btn', name: '为课堂点赞按钮', x: 316, y: 134, width: 196, height: 56, label: '为课堂点赞', icon: 'heart', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1A4A3B', hoverBackground: '#22604E', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 16, borderColor: C.darkLine, borderWidth: 1.5, paddingX: 14 },
  });
  addPress(likeBtn);
  popOnClick(likeBtn);
  const stamp = t({
    id: 'fin-sum-stamp', name: '结业达成印章（初始隐藏）', x: 560, y: 24, width: 152, height: 50, text: '结业达成', visible: false,
    background: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 }, radius: 25,
    style: { fontSize: 23, fontWeight: 800, color: C.pineDeep, align: 'center', valign: 'middle', letterSpacing: 2 },
  });
  const likesText = t({
    id: 'fin-sum-likes', name: '点赞数（动态）', x: 528, y: 140, width: 184, height: 44, text: '{{ fin_likes }} 人点赞',
    style: { fontSize: 19, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle' },
  });
  const badgeCard = group(
    [
      shape('roundRect', { id: 'fin-sum-badge-bg', name: '结业徽章卡底板', x: 0, y: 0, width: 740, height: 220, radius: 24, fill: { type: 'solid', color: C.darkCard }, stroke: { color: C.gold, width: 2 }, shadow: darkShadow }),
      icon({ id: 'fin-sum-badge-icon', name: '结业徽章图标', x: 26, y: 22, width: 52, height: 52, icon: 'trophy', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#144F3F' }, radius: 14 }),
      t({ id: 'fin-sum-badge-title', name: '结业徽章卡标题', x: 94, y: 24, width: 440, height: 44, text: '领取你的结业徽章', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'fin-sum-badge-body', name: '结业徽章卡说明', x: 28, y: 84, width: 684, height: 34, text: '点亮徽章，为今天 60 分钟的财报之旅留下纪念。', style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } }),
      badgeBtn, likeBtn, stamp, likesText,
    ],
    { id: 'fin-sum-badge', name: '结业徽章与点赞卡', x: 1060, y: 280, width: 740, height: 220 },
  );

  // 右下：结业送分题（练习，不计分）
  const voteQuiz = quiz({
    id: 'fin-vote', name: '结业送分题（练习，不计分）', x: 1060, y: 516, width: 740, height: 400,
    question: '最后一道送分题：看财报最先看什么？',
    options: [
      { id: 'fin-vote-opt-a', text: '利润越高越好，只看净利润', correct: false },
      { id: 'fin-vote-opt-b', text: '利润有没有变成现金、三表是否勾稽', correct: true },
      { id: 'fin-vote-opt-c', text: '只看资产负债率一个指标', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fin_vote_final',
    correctText: '答对了！先看利润有没有变成现金，再看三表勾稽。',
    wrongText: '答案就在课堂小结里：利润、现金与三表勾稽缺一不可。',
    style: {
      questionColor: C.pine, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F4EFDF', optionHoverBg: '#ECE4CE', accent: C.mint, correctColor: '#1F8A63', wrongColor: C.red,
      fontSize: 19, questionSize: 21, radius: 20,
    },
    shadow: cardShadow,
  });

  const confetti = effect({
    id: 'fin-sum-confetti', name: '结业庆祝彩带', x: 120, y: 280, width: 1680, height: 620,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, '#FFF3D0', '#FFD574'], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const sparks = effect({
    id: 'fin-sum-sparks', name: '结业星光特效', x: 1060, y: 280, width: 740, height: 220,
    kind: 'sparkles', colors: [C.gold, C.goldLight, '#FFF8E1'], count: 24, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 底部按钮
  const againBtn = goldBtn({ id: 'fin-sum-again', name: '再学一遍按钮', label: '再学一遍', x: 120, y: 916, width: 220, height: 56, icon: 'refresh', iconPos: 'left', fontSize: 21 });
  addPress(againBtn);
  popOnClick(againBtn);
  interact(againBtn, 'click', [act.goto('fin-goals')]);
  const homeBtn = darkGhostBtn({ id: 'fin-sum-home', name: '回到封面按钮', label: '回到封面', x: 356, y: 916, width: 196, height: 56, icon: 'home', iconPos: 'left', fontSize: 20 });
  addPress(homeBtn);
  interact(homeBtn, 'click', [act.goto('fin-cover')]);
  const fsBtn = darkGhostBtn({ id: 'fin-sum-fs', name: '全屏演示按钮', label: '全屏演示', x: 568, y: 916, width: 172, height: 56, icon: 'monitor', iconPos: 'left', fontSize: 20 });
  addPress(fsBtn);
  interact(fsBtn, 'click', [act.fullscreen(false)]);
  const prev = darkGhostBtn({ id: 'fin-sum-prev', name: '上一页按钮', label: '上一页', x: 756, y: 916, width: 150, height: 56, icon: 'arrowLeft', iconPos: 'left', fontSize: 20 });
  addPress(prev);
  interact(prev, 'click', [act.prev()]);
  const hint = t({
    id: 'fin-sum-hint', name: '本页操作提示', x: 930, y: 928, width: 780, height: 34,
    text: '按 R 重新开始整节课，按 F 切换全屏，按 1 再学一遍。',
    style: { fontSize: 18.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = footerText('fin-sum-footer', 30, '课堂小结与行动号召', true);

  interact(badgeBtn, 'click', [
    act.audio('fin-audio-success', false),
    act.show('fin-sum-stamp', 'pop'),
    act.show('fin-sum-confetti', 'none'),
    act.show('fin-sum-sparks', 'none'),
  ]);
  interact(likeBtn, 'click', [act.audio('fin-audio-click', false), act.addVar('fin_likes', '1')]);
  interact(likeBtn, 'doubleClick', [act.stopAudio(), act.audio('fin-audio-sparkle', false)]);

  add(p, kicker, num, title, lead, ...summaryCards, actionCard, badgeCard, voteQuiz, confetti, sparks, againBtn, homeBtn, fsBtn, prev, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('fin_likes', '0'),
    act.hide('fin-sum-stamp', 'none'),
    act.hide('fin-sum-confetti', 'none'),
    act.hide('fin-sum-sparks', 'none'),
  ]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fin-goals')], { key: '1' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 560 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 190, duration: 480 });
  animate(summaryCards[0], 'riseIn', { startMode: 'delay', delay: 240, duration: 560 });
  animate(summaryCards[1], 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(summaryCards[2], 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  animate(summaryCards[3], 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(actionCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(badgeCard, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(voteQuiz, 'slideInRight', { startMode: 'delay', delay: 460, duration: 600 });
  animate(againBtn, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(homeBtn, 'zoomIn', { startMode: 'delay', delay: 840, duration: 480 });
  animate(fsBtn, 'zoomIn', { startMode: 'delay', delay: 880, duration: 480 });
  animate(prev, 'fadeIn', { startMode: 'delay', delay: 910, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '同学们，30 页的财务报表之旅到这里就要结束了。先做一次课堂小结：利润表算清赚钱账，记住五级阶梯；资产负债表是家底快照，资产等于负债加所有者权益；现金流量表看真金白银，经营加投资加筹资等于现金净增加，净现比看利润含金量；财务指标是体检单，ROE 等于净利率乘总资产周转率乘权益乘数，指标要结合行业看。请一位同学来说说今天印象最深的一个数字。然后看三表体检清单：找一家熟悉的上市公司，下载最近一年年报，写 200 字体检笔记，计算它的毛利率、净利率、ROE 与净现比，并用“结论先行、三表举证、行动建议”讲给同学听。最后，点「领取结业徽章」点亮你的徽章并触发彩带，点「为课堂点赞」为今天的学习点赞，也可以点「再学一遍」或按 1 回顾课程。',
    goal: '回顾三张报表与核心指标的完整知识框架，明确课后练习任务，为整节课画上句号。',
    points: [
      '利润表：五级阶梯；资产负债表：资产 = 负债 + 所有者权益；现金流量表：经营 + 投资 + 筹资 = 现金净增加。',
      '净现比看利润含金量；ROE = 净利率 × 总资产周转率 × 权益乘数；指标要结合行业看。',
      '课后任务：用三表联读三步法为一家上市公司写 200 字体检笔记，并与同行对比。',
      '汇报三句式：结论先行、三表举证、行动建议。',
    ],
    question: '学完这节课，你会在看一家公司时最先问自己哪三个问题？',
    answer: '参考答案：① 它赚的钱是真的吗（利润有没有变成经营现金流）？② 它的家底和风险如何（应收账款、存货、负债率、流动比率）？③ 它的回报来自哪里、可持续吗（ROE 拆解与行业对比）？',
    operation: '点「领取结业徽章」点亮印章并触发彩带与星光；点「为课堂点赞」点赞数会实时增加；点击「再学一遍」回到第 2 页，或「回到封面」回第 1 页；按 R 重新开始整节课，按 F 切换全屏，按 1 再学一遍；完成结业送分题可查看反馈。',
    transition: '本课到这里结束，愿你带着三张表的眼光去看懂身边的每一家公司。',
  });
  return p;
}

// __PAGES_END__

/**
 * 创建内置模板「读懂财务报表：三大报表与财务指标」
 * 30 页 · 约 60 分钟 · 6 个章节 · 21 类节点全覆盖 · 主题 classroom
 */
export function createFinancialStatementsTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(), buildGoalsPage(), buildMapPage(), buildLinkPage(), buildEquationPage(),
    buildChapter2Page(), buildLadderPage(), buildMarginPage(), buildIsPracticePage(),
    buildChapter3Page(), buildBalancePage(), buildAssetSortPage(), buildLiquidityPage(), buildMemoryPage(),
    buildChapter4Page(), buildCashflowPage(), buildCashSortPage(), buildScenarioPage(), buildQuickfirePage(),
    buildChapter5Page(), buildRatiosPage(), buildDupontPage(), buildRatioQuizPage(), buildWhackPage(),
    buildChapter6Page(), buildCasePage(), buildDiagnosePage(), buildFinalPage(), buildReportPage(), buildSummaryPage(),
  ];

  const assets: Asset[] = [
    svgAsset({ id: 'fin-asset-hero', name: '三表印章主视觉.svg', svg: FIN_HERO_SVG, width: 640, height: 640 }),
    svgAsset({ id: 'fin-asset-three', name: '三表联动示意图.svg', svg: FIN_THREE_SVG, width: 720, height: 440 }),
    svgAsset({ id: 'fin-asset-dupont', name: '杜邦分析树示意图.svg', svg: FIN_DUPONT_SVG, width: 720, height: 420 }),
    chimeAsset({ id: 'fin-audio-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'fin-audio-success', name: '答对反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'fin-audio-click', name: '按钮点击音.wav', variant: 'click' }),
    chimeAsset({ id: 'fin-audio-alert', name: '错误提醒音.wav', variant: 'alert' }),
    chimeAsset({ id: 'fin-audio-sparkle', name: '彩带庆祝音.wav', variant: 'sparkle' }),
  ];

  const project = makeProject({
    name: '读懂财务报表：三大报表与财务指标',
    description:
      '30 页约 60 分钟的商业财务素养互动课堂：用利润阶梯闯关、毛利率滑块、归类配对、流动比率实验、记忆翻牌、情景决策、限时抢答、杜邦拆解、打地鼠算术与结业三连，读懂利润表、资产负债表、现金流量表与核心财务指标，并完成一次三表联读的商业汇报。',
    templateId: 'financial-statements',
    pages,
    assets,
    variables: vars(
      ['fin_sound', 'on'],
      ['fin_route', '0'],
      ['fin_link_step', '0'],
      ['fin_link_blank', ''],
      ['fin_link_quiz', ''],
      ['fin_lev', '50'],
      ['fin_eq_quiz', ''],
      ['fin_ladder_step', '0'],
      ['fin_margin_rev', '1000'],
      ['fin_margin_cost', '600'],
      ['fin_margin_blank', ''],
      ['fin_is_match', ''],
      ['fin_is_sort', ''],
      ['fin_bs_step', '0'],
      ['fin_asset_match', ''],
      ['fin_asset_blank', ''],
      ['fin_ca', '1500'],
      ['fin_cl', '1000'],
      ['fin_mem_flips', '0'],
      ['fin_cf_match', ''],
      ['fin_cf_q', ''],
      ['fin_scen_stage', '0'],
      ['fin_cf_q1', ''],
      ['fin_cf_q2', ''],
      ['fin_dup_case', 'a'],
      ['fin_ratio_q1', ''],
      ['fin_ratio_q2', ''],
      ['fin_whack_hits', '0'],
      ['fin_case_quiz', ''],
      ['fin_diag_active', '0'],
      ['fin_final_q1', ''],
      ['fin_final_blank', ''],
      ['fin_vote_a', '0'],
      ['fin_vote_b', '0'],
      ['fin_vote_c', '0'],
      ['fin_vote_mine', ''],
      ['fin_vote_final', ''],
      ['fin_likes', '0'],
    ),
  });

  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('fin-badge-streak', '三连首答', '连续 3 题首次作答正确', 'fire', { kind: 'firstTryStreak', count: 3 }),
      badge('fin-badge-recovery', '错题回春', '答错后在本题重试答对', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('fin-badge-score', '财报新星', '累计表现分达到 400', 'star', { kind: 'scoreAtLeast', points: 400 }),
      badge('fin-badge-level', '进阶分析师', '经验等级达到 Lv.2', 'chartLine', { kind: 'levelAtLeast', level: 2 }),
      badge('fin-badge-accuracy', '稳健操盘手', '3 题以上首答正确率 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('fin-badge-combo', '连击达人', '达成 4 连击', 'zap', { kind: 'comboPeak', count: 4 }),
      badge('fin-badge-nohint', '零提示学者', '4 题无提示全对', 'lightbulb', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('fin-badge-cert', '财报结业', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-fin-1', '学习目标', 'fin-goals'),
      pathNode('lp-fin-2', '三表全景', 'fin-map'),
      pathNode('lp-fin-3', '利润表', 'fin-ch2'),
      pathNode('lp-fin-4', '资产负债表', 'fin-ch3'),
      pathNode('lp-fin-5', '现金流量表', 'fin-ch4'),
      pathNode('lp-fin-6', '财务指标', 'fin-ch5'),
      pathNode('lp-fin-7', '综合实战', 'fin-ch6'),
    ],
    chapters: {
      'fin-goals': { index: '01', total: '06', title: '学习目标与学习地图', subtitle: '三表一指标，60 分钟读懂财报' },
      'fin-ch2': { index: '02', total: '06', title: '利润表：算清赚钱账', subtitle: '从营业收入到净利润的五级阶梯' },
      'fin-ch3': { index: '03', total: '06', title: '资产负债表：家底快照', subtitle: '资产、负债与所有者权益的平衡' },
      'fin-ch4': { index: '04', total: '06', title: '现金流量表：真金白银', subtitle: '经营、投资、筹资三类现金流' },
      'fin-ch5': { index: '05', total: '06', title: '财务指标：公司体检单', subtitle: '四大能力与杜邦分析拆解' },
      'fin-ch6': { index: '06', total: '06', title: '综合实战：财报侦探', subtitle: '三表联读，给案例公司做体检' },
    },
    transitions: {
      'fin-map': 'slideLeft',
      'fin-link': 'slideDown',
      'fin-equation': 'zoom',
      'fin-ladder': 'slideUp',
      'fin-margin': 'slideLeft',
      'fin-is-practice': 'push',
      'fin-balance': 'slideRight',
      'fin-asset-sort': 'slideLeft',
      'fin-liquidity': 'wipe',
      'fin-memory': 'flip',
      'fin-cashflow': 'slideRight',
      'fin-cash-sort': 'slideLeft',
      'fin-scenario': 'zoom',
      'fin-quickfire': 'push',
      'fin-ratios': 'slideLeft',
      'fin-dupont': 'flip',
      'fin-ratio-quiz': 'cube',
      'fin-whack': 'zoom',
      'fin-case': 'slideRight',
      'fin-diagnose': 'slideLeft',
      'fin-final': 'circle',
      'fin-report': 'blinds',
    },
    goalCard: {
      title: '目标：60 分钟拿到财报结业徽章',
      points: ['通关利润阶梯、记忆翻牌与打地鼠算术', '答对计分题并通过结业挑战三连', '用三张表讲清一家公司的财务故事'],
      minutes: 60,
      rewardPreview: '财报结业徽章与结业达成印章',
    },
    hook: { text: '公司账上有利润，为什么还会缺钱？', x: 1000, y: 942, width: 760, height: 54 },
    hints: {
      'fin-link-blank': [
        '未分配利润只留下净利润中没有分配的部分：先扣盈余公积，再扣股利。',
        '第 1 空 = 80 − 8 − 20；第 2 空想一想资产负债表里“手上的现金”叫什么。',
        '提示：第 1 空为 52；第 2 空填“货币资金”。',
      ],
      'fin-link-quiz': [
        '“投资活动”与购建或处置长期资产、对外投资有关。',
        '销售收款属于经营活动；取得借款属于筹资活动。',
        '提示：购买生产设备花的是长期资产的钱，属于投资活动现金流出。',
      ],
      'fin-eq-quiz': [
        '所有者权益 = 资产 − 负债；资产负债率 = 负债 ÷ 资产。',
        '先算 1,000 − 600 = 400 万元，再算 600 ÷ 1,000。',
        '提示：权益 400 万元、负债率 60%，对应选项 A。',
      ],
      'fin-margin-blank': [
        '第 1 空：毛利 = 营业收入 − 营业成本。',
        '第 2 空：毛利率 = 毛利 ÷ 营业收入 × 100%。',
        '提示：1,000 − 600 = 400；400 ÷ 1,000 = 40%。',
      ],
      'fin-is-match': [
        '先找最有把握的一对：营业收入一定是利润表的起点。',
        '营业成本紧跟营业收入；管理费用是期间费用；营业外收入在营业利润之下。',
        '提示：所得税费用在利润总额之后，用来算净利润。',
      ],
      'fin-is-sort': [
        '先分层：营业利润 = 收入 − 营业成本 − 税金及附加 − 期间费用，管理费用和财务费用都在这一层扣。',
        '营业外收入、营业外支出不参与营业利润，它们只影响利润总额。',
        '所得税费用在利润总额之后才扣除，单独归入「计算净利润时扣除」。',
      ],
      'fin-asset-match': [
        '先分清三大类：资产、负债、所有者权益。',
        '应收账款和存货一年内变现，属于流动资产；短期借款一年内要还。',
        '提示：未分配利润属于所有者权益，长期借款属于非流动负债。',
      ],
      'fin-asset-blank': [
        '第 1 空：所有者权益 = 资产 − 负债。',
        '第 2 空：资产负债率 = 负债 ÷ 资产 × 100%。',
        '提示：2,000 − 1,200 = 800；1,200 ÷ 2,000 = 60%。',
      ],
      'fin-cf-match': [
        '先问这件事和什么有关：日常经营、长期资产，还是股东与债主？',
        '销售收款、支付工资属于经营活动；购建生产线属于投资活动。',
        '提示：收到银行借款是筹资活动流入；分配现金股利是筹资活动流出。',
      ],
      'fin-cf-quiz': [
        '先算净增加：经营 + 投资 + 筹资 = 160 − 120 + 40 = 80 万元。',
        '期末现金 = 期初现金 + 现金净增加额。',
        '提示：100 + 80 = 180 万元，选 B。',
      ],
      'fin-ratio-q1': [
        '先算毛利：营业收入 − 营业成本 = 1,000 − 600 = 400 万元。',
        '毛利率 = 毛利 ÷ 营业收入，分母是营业收入。',
        '提示：400 ÷ 1,000 = 40%，选 B。',
      ],
      'fin-ratio-q2': [
        'ROE = 净利润 ÷ 平均所有者权益。',
        '分子是 300 万，分母是 1,000 万，不是营业收入。',
        '提示：300 ÷ 1,000 = 30%，选 C。',
      ],
      'fin-case-quiz': [
        '先看数据：2024 → 2026 年净利润 320 → 380 万，经营现金流 360 → 120 万。',
        '再看资产负债表：应收账款 520 → 980 万，增幅 88.5%，远超营收增幅 19%。',
        '提示：利润被应收账款占用，回款变慢，选 B。',
      ],
      'fin-final-q1': [
        '净利率 = 净利润 ÷ 营业收入；净现比 = 经营现金流 ÷ 净利润。',
        '净利率 = 380 ÷ 5,000；净现比 = 120 ÷ 380（不是 380 ÷ 120）。',
        '提示：净利率 7.6%、净现比约 0.32，选 A。',
      ],
      'fin-final-blank': [
        '第 1 空：所有者权益 = 资产 − 负债。',
        '第 2 空：资产负债率 = 负债 ÷ 资产 × 100%。',
        '提示：2,300 − 1,380 = 920；1,380 ÷ 2,300 = 60%。',
      ],
    },
    practice: ['fin-vote'],
  });

  return project;
}
