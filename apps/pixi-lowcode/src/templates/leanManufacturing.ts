/**
 * 内置模板：精益生产与 5S 现场管理
 * 面向制造与运营一线的互动培训课件（30 页，1920×1080）：
 * 深青绿（#0F2E2B）车间底色 + 暖橙（#FB923C）安全色，搭配纸白内容页与宋体标题；
 * 以「现场 Gemba」为主线，从七大浪费、5S、价值流与节拍，到看板、SMED、自働化、TPM/OEE、PDCA 与改善提案，
 * 再用打地鼠、限时找茬、情景决策、投票计票、记忆翻牌与快问快答完成 12 个闯关。
 *
 * 页面结构（共 30 页，7 大章节）：
 * 01 封面；02 第 01 章 · 精益启程（学习目标与课程地图）；03 精益从哪来；04 七大浪费；05 浪费猎人（连线配对）；
 * 06 第 02 章 · 5S 现场基石；07 5S 五步法；08 红牌作战限时找茬；09 5S 审核与目视化；
 * 10 第 03 章 · 价值流与节拍；11 价值流图 VSM；12 节拍时间实验室；13 产线平衡闯关；
 * 14 第 04 章 · 流动与拉动；15 单件流 vs 批量流；16 看板拉动五步连点；17 SMED 快速换模；
 * 18 第 05 章 · 质量与设备；19 安灯拉响情景决策；20 质量门找不良；21 TPM 与 OEE 仪表盘；
 * 22 第 06 章 · 改善与标准；23 PDCA 与数据说话；24 改善提案投票；25 标准作业与术语翻牌；
 * 26 第 07 章 · 落地与实战；27 精益在千行百业；28 节拍打地鼠；29 精益认证快问快答；30 课堂小结与行动号召。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action, AnimationClip, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, applyTemplateGameFeel, badge, btn, chart, codeBlock, effect, fillBlank, flip, group, hotspot,
  icon, img, interact, makeProject, matching, page, pathNode, progress, quiz, richNotes, shape, slider, sortable,
  stepper, t, table, tabs, timer, vars, when,
} from './helpers';

/** 模板配色：深青绿主色 #0F2E2B、暖橙辅色 #FB923C，搭配纸白内容页与薄荷绿点缀 */
const C = {
  ink: '#0F2E2B',
  ink2: '#16423D',
  ink3: '#1E5A53',
  teal: '#0F766E',
  tealBright: '#14B8A6',
  mint: '#5EEAD4',
  mintSoft: '#D5F5EE',
  mintPale: '#EAF8F4',
  orange: '#FB923C',
  orangeBright: '#FDBA74',
  orangeDeep: '#EA580C',
  orangeInk: '#7C2D12',
  orangeSoft: '#FFEDD5',
  gold: '#FBBF24',
  cream: '#FBFDFC',
  card: '#FFFFFF',
  paper: '#F2F7F4',
  paper2: '#E4F0EA',
  body: '#3D5550',
  muted: '#6C827C',
  rule: '#D6E4DE',
  line: '#C4D9D1',
  onDark: '#F4FBF7',
  onDarkSoft: '#C7E3D9',
  onDarkMuted: '#93B8AC',
  ok: '#0E9F6E',
  okDark: '#166534',
  okPale: '#E3F8EF',
  okLine: '#8ED9B8',
  warn: '#B45309',
  warnInk: '#7C3A09',
  warnPale: '#FFF4DE',
  warnLine: '#F0C47A',
  danger: '#DC4C32',
  dangerInk: '#8F2A17',
  dangerPale: '#FDEDE7',
  dangerLine: '#F4B7A0',
  infoPale: '#E6F4F0',
  infoLine: '#B7DDD3',
} as const;

/** 内容页卡片柔和投影（与节点默认 shadow 结构一致） */
const cardShadow = { enabled: true, color: '#0F2E2B', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.1 };
const softShadow = { enabled: true, color: '#0F2E2B', blur: 16, offsetX: 0, offsetY: 6, opacity: 0.08 };
const darkShadow = { enabled: true, color: '#04110F', blur: 36, offsetX: 0, offsetY: 18, opacity: 0.36 };

const gradientPaper = { type: 'gradient' as const, color: C.paper, color2: '#E6F1EB', angle: 160 };
const gradientMint = { type: 'gradient' as const, color: '#F0F8F4', color2: '#E0F0E9', angle: 158 };
const gradientDark = { type: 'gradient' as const, color: C.ink, color2: '#15524A', angle: 150 };
const gradientDarkDeep = { type: 'gradient' as const, color: '#0B2724', color2: '#13463F', angle: 145 };

// ---------------------------------------------------------------- 通用本地 helper

/** 右上角页码角标：统一为 `NN / 30` 文本 */
function pageNum(id: string, no: number, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码角标 ${no} / 30`,
    x: 1620,
    y: 96,
    width: 190,
    height: 38,
    text: `${String(no).padStart(2, '0')} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3, wrap: false },
  });
}

/** 内容页页脚：左中右统一的一行栏目信息 */
function pageFooter(id: string, no: number, tail: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚信息',
    x: 120,
    y: 1010,
    width: 1680,
    height: 26,
    text: `精益生产与 5S 现场管理 · ${String(no).padStart(2, '0')} / 30 · ${tail}`,
    style: { fontSize: 16, fontWeight: 400, color, align: 'center', valign: 'middle', letterSpacing: 1, wrap: false },
  });
}

interface HeadNodes {
  kicker: TextNode;
  num: TextNode;
  title: TextNode;
  sub: TextNode;
}

/** 内容页页眉：栏目眉标 + 标题 + 导语 + 页码角标 */
function header(prefix: string, no: number, kickerText: string, titleText: string, subText: string, opts: { dark?: boolean; titleWidth?: number; subWidth?: number } = {}): HeadNodes {
  const dark = !!opts.dark;
  const kicker = t({
    id: `${prefix}-kicker`,
    name: '栏目眉标',
    x: 120,
    y: 90,
    width: 900,
    height: 36,
    text: kickerText,
    style: { fontSize: 21, fontWeight: 700, color: dark ? C.orangeBright : C.teal, letterSpacing: 3, valign: 'middle', wrap: false },
  });
  const num = pageNum(`${prefix}-num`, no, dark ? C.onDarkMuted : C.muted);
  const title = t({
    id: `${prefix}-title`,
    name: '页面标题',
    x: 120,
    y: 128,
    width: opts.titleWidth ?? 1480,
    height: 78,
    text: titleText,
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: dark ? C.onDark : C.ink, lineHeight: 1.24, wrap: false },
  });
  const sub = t({
    id: `${prefix}-sub`,
    name: '页面导语',
    x: 120,
    y: 208,
    width: opts.subWidth ?? 1640,
    height: 40,
    text: subText,
    style: { fontSize: 21, fontWeight: 400, color: dark ? C.onDarkSoft : C.body, valign: 'middle', wrap: false },
  });
  return { kicker, num, title, sub };
}

/** 按压反馈手动片段：按下一瞬间缩放并提亮，松开后由 stopAnimation 复位 */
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

/** 点击回弹反馈：给任意可点击节点挂一段 click 触发的弹性放大（不进入场时间线） */
function clickPop(node: SceneNode, duration = 320): void {
  animate(node, 'pulse', { trigger: 'click', duration });
}

/** 主操作按钮（深青绿胶囊，悬停上浮） */
function primaryBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? 'arrowRight',
    iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.ink, hoverBackground: '#1B4B45', textColor: C.onDark, fontSize: input.fontSize ?? 24,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.ink, paddingX: 26,
    },
  });
}

/** 强调按钮（暖橙胶囊、深色文字，用于开始 / 验证 / 投票等关键动作） */
function accentBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? 'play',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.orange, hoverBackground: C.orangeBright, textColor: '#241204', fontSize: input.fontSize ?? 24,
      fontWeight: 800, radius: Math.round(height / 2), borderColor: C.orangeDeep, borderWidth: 0, paddingX: 26,
    },
  });
}

/** 次按钮（纸白底、青绿描边） */
function ghostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.card, hoverBackground: C.mintPale, textColor: C.ink, fontSize: input.fontSize ?? 21,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.line, borderWidth: 2, paddingX: 22,
    },
  });
}

/** 深色底次按钮（用于深色封面、章节页与深色盘面） */
function darkGhostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: '#17443F', hoverBackground: '#226059', textColor: C.onDark, fontSize: input.fontSize ?? 22,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: '#3F8C80', borderWidth: 2, paddingX: 22,
    },
  });
}

/** 胶囊标签文本（带底色圆角，常用于关键词、状态与提示） */
function chip(input: {
  id: string; text: string; x: number; y: number; width: number; height?: number;
  bg?: string; color?: string; size?: number; radius?: number; fontWeight?: number;
}): TextNode {
  const height = input.height ?? 44;
  return t({
    id: input.id,
    name: `标签 · ${input.text}`,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    text: input.text,
    background: { type: 'solid', color: input.bg ?? C.mintSoft },
    radius: input.radius ?? Math.round(height / 2),
    padding: 2,
    style: {
      fontSize: input.size ?? 20, fontWeight: input.fontWeight ?? 700, color: input.color ?? C.ink,
      align: 'center', valign: 'middle', wrap: false,
    },
  });
}

/** 状态横幅：底板 + 图标 + 文字，默认隐藏，由交互 show / hide 切换 */
function banner(input: {
  id: string; name?: string; x: number; y: number; width: number; height?: number;
  bg: string; border: string; icon: string; iconColor: string; text: string; textColor: string;
  fontSize?: number; visible?: boolean; radius?: number;
}): GroupNode {
  const height = input.height ?? 76;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`, name: '状态横幅底板', x: 0, y: 0, width: input.width, height,
        radius: input.radius ?? Math.min(22, height / 2),
        fill: { type: 'solid', color: input.bg }, stroke: { color: input.border, width: 2 }, shadow: softShadow,
      }),
      icon({
        id: `${input.id}-icon`, name: '状态横幅图标', x: 18, y: Math.round((height - 34) / 2), width: 34, height: 34,
        icon: input.icon, color: input.iconColor, strokeWidth: 2.4,
      }),
      t({
        id: `${input.id}-text`, name: '状态横幅文字', x: 64, y: 0, width: input.width - 84, height,
        text: input.text,
        style: { fontSize: input.fontSize ?? 20, fontWeight: 700, color: input.textColor, valign: 'middle', lineHeight: 1.4, wrap: true },
      }),
    ],
    { id: input.id, name: input.name ?? '状态横幅（初始隐藏）', x: input.x, y: input.y, width: input.width, height, visible: input.visible ?? false },
  );
}

/** 批量挂入场动画：[节点, 预设, 延迟 ms, 时长 ms?]；首屏节点的延迟传 0 */
function enter(items: Array<[SceneNode, string, number?, number?]>): void {
  for (const [node, preset, delay, duration] of items) {
    animate(node, preset, { startMode: 'delay', delay: delay ?? 0, duration: duration ?? 520 });
  }
}

/** 循环动画：以固定延迟进入循环预设（不占首屏预算；仅当该节点不是页面首个入场节点时使用） */
function loop(node: SceneNode, preset: string, delay = 900, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay, ...(duration ? { duration } : {}) });
}

/** 标准底部导航：上一页（幽灵）+ 继续下一页（主按钮） */
function navRow(prefix: string, nextLabel: string, nextPageId: string, nextWidth = 340, opts: { dark?: boolean; y?: number } = {}): { prev: ButtonNode; next: ButtonNode } {
  const y = opts.y ?? 918;
  const dark = !!opts.dark;
  const prev = dark
    ? darkGhostBtn({ id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y, width: 156, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 })
    : ghostBtn({ id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y, width: 156, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  interact(prev, 'click', [act.prev()]);
  clickPop(prev);
  const next = primaryBtn({ id: `${prefix}-next`, name: `继续：${nextLabel}`, label: `继续：${nextLabel}`, x: 292, y, width: nextWidth, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(next, 'click', [act.audio('lean-audio-click', false), act.goto(nextPageId)]);
  clickPop(next);
  return { prev, next };
}

/** 页面级通用快捷键：F 切换全屏（所有页面都会挂） */
function bindFullscreenKey(p: Page): void {
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
}

// ---------------------------------------------------------------- 原创内嵌 SVG 图示

/** 精益屋（TPS House）：屋顶目标、JIT 与自働化两根支柱、5S 地基与五环 */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 560" width="760" height="560">
  <defs>
    <linearGradient id="lhRoof" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FDBA74"/>
      <stop offset="1" stop-color="#F97316"/>
    </linearGradient>
    <linearGradient id="lhCard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1C5049"/>
      <stop offset="1" stop-color="#123B36"/>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="744" height="544" rx="32" fill="#0B2421" stroke="#2A665C" stroke-width="2"/>
  <text x="34" y="44" font-size="16" font-weight="700" fill="#93B8AC" letter-spacing="3" font-family="'Microsoft YaHei','PingFang SC',sans-serif">TPS HOUSE · 精益屋</text>
  <polygon points="100,132 380,50 660,132" fill="url(#lhRoof)"/>
  <text x="380" y="113" text-anchor="middle" font-size="23" font-weight="800" fill="#241204" font-family="'Microsoft YaHei','PingFang SC',sans-serif">最佳质量 · 最低成本 · 最短交付</text>
  <rect x="128" y="158" width="232" height="216" rx="20" fill="url(#lhCard)" stroke="#3F9C8E" stroke-width="2.5"/>
  <text x="244" y="198" text-anchor="middle" font-size="25" font-weight="800" fill="#FB923C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">JIT 准时化</text>
  <circle cx="244" cy="228" r="3" fill="#FB923C"/>
  <text x="244" y="264" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">节拍时间 Takt</text>
  <text x="244" y="296" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">连续流 One-Piece Flow</text>
  <text x="244" y="328" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">拉动系统 Pull / Kanban</text>
  <text x="244" y="356" text-anchor="middle" font-size="13" fill="#93B8AC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">在需要时按需要量生产</text>
  <rect x="400" y="158" width="232" height="216" rx="20" fill="url(#lhCard)" stroke="#3F9C8E" stroke-width="2.5"/>
  <text x="516" y="198" text-anchor="middle" font-size="25" font-weight="800" fill="#5EEAD4" font-family="'Microsoft YaHei','PingFang SC',sans-serif">自働化 Jidoka</text>
  <circle cx="516" cy="228" r="3" fill="#5EEAD4"/>
  <text x="516" y="264" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">异常自动检出</text>
  <text x="516" y="296" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">安灯 Andon 呼叫</text>
  <text x="516" y="328" text-anchor="middle" font-size="16" fill="#D7EDE5" font-family="'Microsoft YaHei','PingFang SC',sans-serif">防错 Poka-yoke</text>
  <text x="516" y="356" text-anchor="middle" font-size="13" fill="#93B8AC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">问题不流向下道工序</text>
  <rect x="128" y="386" width="504" height="44" rx="14" fill="#16423D" stroke="#2F7A6F" stroke-width="1.6"/>
  <text x="380" y="414" text-anchor="middle" font-size="17" font-weight="700" fill="#F4FBF7" font-family="'Microsoft YaHei','PingFang SC',sans-serif">人员与团队 · 持续改善 Kaizen · 问题即财富</text>
  <rect x="100" y="442" width="560" height="54" rx="16" fill="#123B36" stroke="#3F9C8E" stroke-width="2"/>
  <text x="380" y="476" text-anchor="middle" font-size="18" font-weight="700" fill="#F4FBF7" font-family="'Microsoft YaHei','PingFang SC',sans-serif">地基：5S · 标准作业 · 目视化 · 均衡化 Heijunka</text>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <circle cx="152" cy="520" r="15" fill="#FB923C"/><text x="152" y="526" text-anchor="middle" font-size="14" font-weight="800" fill="#241204">整</text>
    <circle cx="266" cy="520" r="15" fill="#FDBA74"/><text x="266" y="526" text-anchor="middle" font-size="14" font-weight="800" fill="#241204">顿</text>
    <circle cx="380" cy="520" r="15" fill="#5EEAD4"/><text x="380" y="526" text-anchor="middle" font-size="14" font-weight="800" fill="#0B2421">扫</text>
    <circle cx="494" cy="520" r="15" fill="#2DD4BF"/><text x="494" y="526" text-anchor="middle" font-size="14" font-weight="800" fill="#0B2421">洁</text>
    <circle cx="608" cy="520" r="15" fill="#F4FBF7"/><text x="608" y="526" text-anchor="middle" font-size="14" font-weight="800" fill="#0B2421">养</text>
  </g>
</svg>`;

/** 价值流图 VSM：供应商 → 三道工序（含库存三角）→ 客户，底部时间线对比交付周期与增值时间 */
const VSM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" width="800" height="440">
  <defs>
    <marker id="vsmArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#0F766E"/></marker>
    <marker id="vsmArrO" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#EA580C"/></marker>
  </defs>
  <rect x="2" y="2" width="796" height="436" rx="24" fill="#F8FBF9" stroke="#D6E4DE" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="26" y="38" font-size="21" font-weight="800" fill="#0F2E2B">价值流图 VSM · 当前状态</text>
    <text x="26" y="62" font-size="13" fill="#6C827C">物料流从供应商流向客户；信息流从客户回到生产计划——大部分时间其实在「等待」</text>
    <rect x="28" y="112" width="128" height="62" rx="12" fill="#16423D"/>
    <text x="92" y="139" text-anchor="middle" font-size="15" font-weight="700" fill="#F4FBF7">供应商</text>
    <text x="92" y="160" text-anchor="middle" font-size="12" fill="#C7E3D9">钢板 · 周 2 次</text>
    <rect x="646" y="112" width="128" height="62" rx="12" fill="#EA580C"/>
    <text x="710" y="139" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">客户</text>
    <text x="710" y="160" text-anchor="middle" font-size="12" fill="#FFEDD5">540 件 / 班</text>
    <rect x="296" y="84" width="208" height="44" rx="12" fill="#FFF4DE" stroke="#F0C47A" stroke-width="1.5"/>
    <text x="400" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="#7C3A09">生产计划 · 推式排产</text>
    <path d="M 646 126 Q 560 84 508 100" fill="none" stroke="#EA580C" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#vsmArrO)"/>
    <path d="M 296 112 Q 200 84 160 108" fill="none" stroke="#EA580C" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#vsmArrO)"/>
    <rect x="40" y="190" width="170" height="70" rx="14" fill="#EAF8F4" stroke="#0F766E" stroke-width="2"/>
    <text x="125" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#0F2E2B">冲压</text>
    <text x="125" y="242" text-anchor="middle" font-size="13" fill="#3D5550">周期 38 秒</text>
    <rect x="312" y="190" width="170" height="70" rx="14" fill="#EAF8F4" stroke="#0F766E" stroke-width="2"/>
    <text x="397" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#0F2E2B">焊接</text>
    <text x="397" y="242" text-anchor="middle" font-size="13" fill="#3D5550">周期 44 秒</text>
    <rect x="584" y="190" width="170" height="70" rx="14" fill="#FFEDD5" stroke="#EA580C" stroke-width="2.5"/>
    <text x="669" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#7C2D12">装配（瓶颈）</text>
    <text x="669" y="242" text-anchor="middle" font-size="13" fill="#7C2D12">周期 50 秒</text>
    <path d="M 212 226 L 308 226" fill="none" stroke="#0F766E" stroke-width="3.5" marker-end="url(#vsmArr)"/>
    <path d="M 484 226 L 580 226" fill="none" stroke="#0F766E" stroke-width="3.5" marker-end="url(#vsmArr)"/>
    <path d="M 160 174 L 160 186" fill="none" stroke="#0F766E" stroke-width="3.5" marker-end="url(#vsmArr)"/>
    <path d="M 756 174 L 756 186" fill="none" stroke="#0F766E" stroke-width="3.5" marker-end="url(#vsmArr)"/>
    <path d="M 242 236 L 262 210 L 282 236 Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>
    <text x="262" y="262" text-anchor="middle" font-size="12" font-weight="700" fill="#7C3A09">WIP 120 件</text>
    <path d="M 514 236 L 534 210 L 554 236 Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>
    <text x="534" y="262" text-anchor="middle" font-size="12" font-weight="700" fill="#7C3A09">WIP 80 件</text>
    <line x1="30" y1="318" x2="770" y2="318" stroke="#D6E4DE" stroke-width="1.5"/>
    <text x="30" y="346" font-size="15" font-weight="700" fill="#0F2E2B">交付周期 Lead Time：</text>
    <text x="222" y="346" font-size="15" font-weight="800" fill="#DC4C32">2.4 天（207,360 秒）</text>
    <text x="30" y="376" font-size="15" font-weight="700" fill="#0F2E2B">增值时间 VA Time：</text>
    <text x="208" y="376" font-size="15" font-weight="800" fill="#0E9F6E">52 秒</text>
    <text x="470" y="376" font-size="15" font-weight="800" fill="#7C2D12">增值比 = 52 ÷ 207,360 ≈ 0.025%</text>
    <text x="30" y="410" font-size="13" fill="#6C827C">箭头：物料流（实线）· 信息流（虚线）· 三角：库存（在制品）</text>
  </g>
</svg>`;

/** 车间现场 Gemba 观察图：四个可点击热点对应库存、等待、搬运与过量生产 */
const GEMBA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" width="800" height="440">
  <defs>
    <marker id="gmArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#EA580C"/></marker>
  </defs>
  <rect x="2" y="2" width="796" height="436" rx="24" fill="#F8FBF9" stroke="#D6E4DE" stroke-width="2"/>
  <rect x="18" y="78" width="764" height="130" rx="12" fill="#EEF5F1"/>
  <rect x="18" y="252" width="764" height="174" rx="12" fill="#E7F1EC"/>
  <line x1="18" y1="340" x2="782" y2="340" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="18 14"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="24" y="36" font-size="21" font-weight="800" fill="#0F2E2B">现场 Gemba · 七大浪费观察图</text>
    <text x="24" y="60" font-size="13" fill="#6C827C">同一张车间图里藏着多类不创造价值的活动：点圆点看现场表现，再对照右侧表格</text>
    <rect x="34" y="104" width="150" height="86" rx="10" fill="#16423D"/>
    <text x="109" y="152" text-anchor="middle" font-size="15" font-weight="700" fill="#F4FBF7">冲压机</text>
    <rect x="214" y="112" width="66" height="66" rx="8" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>
    <rect x="222" y="120" width="50" height="22" rx="4" fill="#FDE68A"/>
    <rect x="222" y="146" width="50" height="22" rx="4" fill="#FDE68A"/>
    <rect x="288" y="104" width="80" height="82" rx="8" fill="#FDE68A" stroke="#B45309" stroke-width="1.5"/>
    <text x="328" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#7C3A09">在制品</text>
    <rect x="330" y="96" width="150" height="90" rx="10" fill="#0F766E"/>
    <text x="405" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#F4FBF7">焊接机</text>
    <rect x="486" y="118" width="52" height="52" rx="26" fill="#D5F5EE" stroke="#0F766E" stroke-width="2"/>
    <circle cx="512" cy="134" r="9" fill="#0F2E2B"/>
    <path d="M 492 156 Q 512 144 532 156" fill="none" stroke="#0F2E2B" stroke-width="5" stroke-linecap="round"/>
    <text x="512" y="192" text-anchor="middle" font-size="12" font-weight="700" fill="#3D5550">等首件检验</text>
    <circle cx="736" cy="122" r="34" fill="#FDEDE7" stroke="#DC4C32" stroke-width="2"/>
    <text x="736" y="118" text-anchor="middle" font-size="13" font-weight="800" fill="#8F2A17">超需生产</text>
    <text x="736" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="#8F2A17">300 件</text>
    <rect x="676" y="164" width="60" height="44" rx="6" fill="#FDBA74" stroke="#EA580C" stroke-width="1.5"/>
    <path d="M 140 338 L 640 338" fill="none" stroke="#EA580C" stroke-width="3.5" stroke-dasharray="10 8" marker-end="url(#gmArr)"/>
    <rect x="360" y="352" width="160" height="44" rx="22" fill="#FFFFFF" stroke="#D6E4DE" stroke-width="1.5"/>
    <text x="440" y="379" text-anchor="middle" font-size="13" font-weight="700" fill="#3D5550">搬运 40 m / 每班 18 趟</text>
    <rect x="40" y="300" width="104" height="30" rx="6" fill="#FFFFFF" stroke="#B45309" stroke-width="1.2"/>
    <text x="92" y="320" text-anchor="middle" font-size="12" font-weight="700" fill="#7C3A09">找工具 6 次</text>
    <rect x="620" y="268" width="130" height="42" rx="8" fill="#FDEDE7" stroke="#DC4C32" stroke-width="1.5"/>
    <text x="685" y="294" text-anchor="middle" font-size="13" font-weight="700" fill="#8F2A17">不良返工区</text>
    <text x="40" y="418" font-size="12" fill="#6C827C">地面黄色虚线：通道 · 彩色方块：在制品与库存</text>
  </g>
</svg>`;

/** 5S 审核现场图：A–H 八个检查点，其中 A–F 需要贴红牌，G、H 为合格点 */
const AUDIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" width="800" height="440">
  <rect x="2" y="2" width="796" height="436" rx="24" fill="#F8FBF9" stroke="#D6E4DE" stroke-width="2"/>
  <rect x="18" y="234" width="764" height="190" rx="12" fill="#E7F1EC"/>
  <line x1="18" y1="330" x2="782" y2="330" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="18 14"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="24" y="36" font-size="21" font-weight="800" fill="#0F2E2B">5S 现场审核图 · 红牌作战</text>
    <text x="24" y="60" font-size="13" fill="#6C827C">点击 A–H 圆形检查点贴红牌：6 处需要红牌，2 处是合格点（别点错哦）</text>
    <rect x="40" y="84" width="220" height="96" rx="12" fill="#EAF8F4" stroke="#0F766E" stroke-width="2"/>
    <text x="150" y="106" text-anchor="middle" font-size="13" font-weight="700" fill="#0F2E2B">工具架（形迹管理）</text>
    <circle cx="90" cy="140" r="13" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <circle cx="130" cy="140" r="13" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <rect x="160" y="128" width="26" height="26" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <rect x="196" y="128" width="46" height="12" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <rect x="196" y="146" width="46" height="12" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
    <rect x="300" y="108" width="170" height="66" rx="10" fill="#D9E8E2" stroke="#8FB5AB" stroke-width="1.5"/>
    <rect x="318" y="92" width="42" height="14" rx="4" fill="#FB923C" transform="rotate(-16 339 99)"/>
    <rect x="372" y="98" width="46" height="12" rx="4" fill="#0F766E" transform="rotate(14 395 104)"/>
    <rect x="420" y="104" width="22" height="22" rx="4" fill="#FBBF24" transform="rotate(-9 431 115)"/>
    <text x="385" y="192" text-anchor="middle" font-size="12" font-weight="700" fill="#7C2D12">工具用完未归位</text>
    <rect x="620" y="84" width="150" height="92" rx="10" fill="#FDEDE7" stroke="#DC4C32" stroke-width="2"/>
    <rect x="648" y="94" width="34" height="46" rx="8" fill="#DC4C32"/>
    <rect x="658" y="84" width="14" height="12" rx="3" fill="#8F2A17"/>
    <text x="665" y="124" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">灭火器</text>
    <rect x="690" y="108" width="70" height="52" rx="6" fill="#FDE68A" stroke="#B45309" stroke-width="1.5"/>
    <text x="725" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#7C3A09">纸箱遮挡</text>
    <rect x="60" y="276" width="80" height="52" rx="6" fill="#FDE68A" stroke="#B45309" stroke-width="1.5" transform="rotate(-8 100 302)"/>
    <rect x="110" y="304" width="76" height="52" rx="6" fill="#FDE68A" stroke="#B45309" stroke-width="1.5" transform="rotate(7 148 330)"/>
    <rect x="70" y="344" width="86" height="44" rx="6" fill="#FDBA74" stroke="#EA580C" stroke-width="1.5" transform="rotate(-4 113 366)"/>
    <text x="166" y="396" text-anchor="middle" font-size="12" font-weight="700" fill="#7C2D12">纸箱占道</text>
    <ellipse cx="408" cy="298" rx="48" ry="24" fill="#C9B79B" opacity="0.85"/>
    <ellipse cx="400" cy="294" rx="20" ry="9" fill="#A89272"/>
    <text x="408" y="266" text-anchor="middle" font-size="12" font-weight="700" fill="#7C3A09">地面油污</text>
    <path d="M 470 360 Q 500 338 530 362 Q 560 384 590 360" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
    <text x="530" y="404" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">电线横穿通道</text>
    <rect x="694" y="248" width="78" height="34" rx="6" fill="#FFFFFF" stroke="#8FB5AB" stroke-width="1.5" transform="rotate(14 733 265)"/>
    <text x="733" y="270" text-anchor="middle" font-size="11" font-weight="700" fill="#6C827C">标识牌歪斜</text>
    <text x="450" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">通道畅通</text>
    <text x="380" y="418" font-size="12" fill="#6C827C">提示：先看地面、通道、灭火器与工具架，再看工位周边</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page('lean-cover', '封面 · 精益生产与 5S 现场管理', gradientDark);

  // 背景装饰：光晕与圆环（无入场动画，不占首屏预算）
  const glowA = shape('ellipse', {
    id: 'lean-cover-glow-a', name: '右上暖橙光晕', x: 1120, y: 60, width: 740, height: 740,
    fill: { type: 'solid', color: C.orange, opacity: 0.13 },
  });
  const glowB = shape('ellipse', {
    id: 'lean-cover-glow-b', name: '左下薄荷光晕', x: 40, y: 560, width: 560, height: 480,
    fill: { type: 'solid', color: C.tealBright, opacity: 0.08 },
  });
  const ring = shape('ellipse', {
    id: 'lean-cover-ring', name: '装饰圆环', x: 1040, y: 70, width: 840, height: 840,
    fill: { type: 'none', color: C.orange, color2: C.orange, angle: 0, opacity: 1 },
    stroke: { color: C.orange, width: 2, opacity: 0.22 },
  });

  const kicker = t({
    id: 'lean-cover-kicker', name: '封面眉标', x: 120, y: 104, width: 820, height: 36,
    text: 'LEAN PRODUCTION · 5S · GEMBA WALK',
    style: { fontSize: 22, fontWeight: 700, color: C.orangeBright, letterSpacing: 6, valign: 'middle', wrap: false },
  });
  const num = pageNum('lean-cover-num', 1, C.onDarkMuted);
  const badgeChip = t({
    id: 'lean-cover-badge', name: '课件信息标签', x: 120, y: 158, width: 560, height: 46,
    text: '互动培训课件 · 30 页 · 7 大章节 · 12 个闯关',
    background: { type: 'solid', color: '#1B4B45' },
    radius: 23,
    padding: 2,
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, align: 'center', valign: 'middle', wrap: false },
  });
  const title = t({
    id: 'lean-cover-title', name: '封面主标题', x: 120, y: 232, width: 900, height: 256,
    text: '精益生产与\n5S 现场管理',
    style: { fontFamily: SERIF_FONT, fontSize: 94, fontWeight: 800, color: C.onDark, lineHeight: 1.22, wrap: false },
  });
  const accentBar = shape('roundRect', {
    id: 'lean-cover-bar', name: '标题装饰条', x: 124, y: 512, width: 128, height: 8, radius: 4,
    fill: { type: 'solid', color: C.orange },
  });
  const subtitle = t({
    id: 'lean-cover-sub', name: '封面副标题', x: 120, y: 540, width: 920, height: 48,
    text: '消除浪费 · 让价值流动 · 把现场变成最好的老师',
    style: { fontSize: 30, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'lean-cover-desc', name: '封面简介', x: 120, y: 600, width: 880, height: 96,
    text: '从七大浪费、5S 到节拍、看板、SMED、TPM 与 PDCA：12 个现场闯关、7 大章节，带你在真实车间情境中学会精益生产与现场管理。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
  });
  const chipWaste = chip({ id: 'lean-cover-chip-1', text: '七大浪费', x: 120, y: 716, width: 170, bg: '#1B4B45', color: C.orangeBright, size: 20 });
  const chip5s = chip({ id: 'lean-cover-chip-2', text: '5S 现场管理', x: 306, y: 716, width: 208, bg: '#1B4B45', color: C.mint, size: 20 });
  const chipFlow = chip({ id: 'lean-cover-chip-3', text: '节拍 · 看板 · 改善', x: 530, y: 716, width: 250, bg: '#1B4B45', color: C.onDarkSoft, size: 20 });

  const startBtn = accentBtn({ id: 'lean-cover-start', name: '开始学习按钮', label: '开始学习', x: 120, y: 792, width: 300, height: 68, icon: 'play', iconPosition: 'left', fontSize: 27 });
  interact(startBtn, 'click', [act.audio('lean-audio-click', false), act.goto('lean-goals')]);
  clickPop(startBtn);
  const fullBtn = darkGhostBtn({ id: 'lean-cover-full', name: '全屏演示按钮', label: '全屏演示', x: 444, y: 792, width: 210, height: 68, icon: 'monitor', iconPosition: 'left', fontSize: 23 });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  clickPop(fullBtn);
  const soundBtn = darkGhostBtn({ id: 'lean-cover-sound', name: '提示音按钮', label: '提示音', x: 678, y: 792, width: 172, height: 68, icon: 'music', iconPosition: 'left', fontSize: 23 });
  const soundPress = pressClip(soundBtn, '封面提示音按压反馈');
  interact(soundBtn, 'click', [act.audio('lean-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio(), act.audio('lean-audio-success', false)]);
  interact(soundBtn, 'pressDown', [act.play('lean-cover-sound', soundPress.id)]);
  interact(soundBtn, 'pressUp', [act.stop('lean-cover-sound', soundPress.id, true)]);
  const hint = t({
    id: 'lean-cover-hint', name: '封面操作提示', x: 120, y: 878, width: 900, height: 32,
    text: '按 → 键或点击「开始学习」进入第 1 章 · 本课共 30 页，大约 60 分钟',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const hero = img({
    id: 'lean-cover-hero', name: '精益屋（TPS House）主视觉', x: 1090, y: 116, width: 740, height: 560,
    assetId: 'lean-asset-hero', fit: 'contain', radius: 24,
    alt: '精益屋 TPS House 示意图：屋顶是质量、成本、交付三大目标，左柱为准时化 JIT（节拍、连续流、拉动），右柱为自働化 Jidoka（异常停机、安灯、防错），地基是 5S、标准作业、目视化与均衡化',
    shadow: darkShadow,
  });
  const sparkle = icon({
    id: 'lean-cover-sparkle', name: '封面星光装饰', x: 1048, y: 128, width: 64, height: 64, icon: 'sparkles',
    color: C.orangeBright, strokeWidth: 2.2, background: { type: 'none', color: C.orangeBright },
  });
  const stat1 = chip({ id: 'lean-cover-stat-1', text: '12 个现场闯关', x: 1090, y: 708, width: 226, height: 50, bg: '#17443F', color: C.mint, size: 20, radius: 16 });
  const stat2 = chip({ id: 'lean-cover-stat-2', text: '21 类互动节点', x: 1330, y: 708, width: 236, height: 50, bg: '#17443F', color: C.orangeBright, size: 20, radius: 16 });
  const stat3 = chip({ id: 'lean-cover-stat-3', text: '7 大章节', x: 1580, y: 708, width: 190, height: 50, bg: '#17443F', color: C.onDarkSoft, size: 20, radius: 16 });
  const heroCap = t({
    id: 'lean-cover-hero-cap', name: '主视觉说明', x: 1090, y: 770, width: 700, height: 30,
    text: '精益屋：屋顶是目标，两根支柱是 JIT 与自働化，地基是 5S 与标准作业',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const footer = pageFooter('lean-cover-footer', 1, '互动培训课件 · 理论 + 工具 + 12 个现场闯关', C.onDarkMuted);

  add(
    p, glowA, glowB, ring, kicker, num, badgeChip, title, accentBar, subtitle, desc,
    chipWaste, chip5s, chipFlow, startBtn, fullBtn, soundBtn, hint,
    hero, sparkle, stat1, stat2, stat3, heroCap, footer,
  );

  // 入场：首屏关键元素 0ms 起步，其余错峰；装饰循环 3 个（图片漂浮、圆环呼吸、星光摇摆）
  enter([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 0, 600],
    [subtitle, 'fadeIn', 0, 460],
    [hero, 'zoomIn', 0, 620],
    [startBtn, 'zoomIn', 0, 520],
    [num, 'fadeIn', 0, 420],
    [badgeChip, 'fadeIn', 160, 460],
    [accentBar, 'wipeIn', 220, 620],
    [desc, 'riseIn', 280, 520],
    [chipWaste, 'zoomIn', 380, 460],
    [chip5s, 'zoomIn', 430, 460],
    [chipFlow, 'zoomIn', 480, 460],
    [fullBtn, 'zoomIn', 540, 460],
    [soundBtn, 'zoomIn', 590, 460],
    [hint, 'fadeIn', 660, 460],
    [sparkle, 'zoomIn', 700, 460],
    [stat1, 'riseIn', 720, 460],
    [stat2, 'riseIn', 760, 460],
    [stat3, 'riseIn', 800, 460],
    [heroCap, 'fadeIn', 840, 460],
    [footer, 'fadeIn', 1000, 420],
  ]);
  loop(hero, 'float', 1200, 2600);
  loop(ring, 'pulseLoop', 0);
  loop(sparkle, 'sway', 1700);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '欢迎来到《精益生产与 5S 现场管理》互动培训。先不急着讲定义，请看封面右侧的「精益屋」：屋顶写着最佳质量、最低成本、最短交付，这是精益追求的结果；两根柱子分别是 JIT 准时化与自働化 Jidoka；地基则是 5S、标准作业、目视化与均衡化。本课共 30 页，大约 60 分钟，分 7 章推进：先认识精益思想与七大浪费，再打牢 5S 现场基石，接着学价值流与节拍、流动与拉动、质量与设备、改善与标准，最后用打地鼠、限时找茬、投票与快问快答完成实战闯关。点击「开始学习」进入第 1 章；上课前可以先按「全屏演示」投屏，或点「提示音」试试课堂铃声（双击播放答对反馈音）。',
    goal: '建立课程整体图景：知道精益要解决什么问题、精益屋由哪些部分组成，以及本课 7 大章节与闯关安排。',
    points: [
      '精益屋：屋顶是质量、成本、交付三大目标；两根支柱是 JIT 准时化与自働化 Jidoka。',
      '地基是 5S、标准作业、目视化与均衡化——地基不牢，工具难落地。',
      '本课 30 页、7 大章节、12 个现场闯关，边学边练、即时反馈。',
      '掌握三个核心词：浪费（Muda）、价值（Value）、持续改善（Kaizen）。',
    ],
    question: '你所在的车间或办公室，最常见的「等」发生在哪里？',
    answer: '等物料、等设备、等检验、等信息、等审批等；这些等待都不创造客户价值，是精益首先要识别的浪费。',
    operation: '点击橙色「开始学习」进入第 1 章；点击「全屏演示」切换全屏；点击「提示音」播放铃声，双击播放答对反馈音；按 → 键也可翻页。',
    board: '精益屋 = 屋顶（QCD）+ 两柱（JIT / Jidoka）+ 地基（5S · 标准作业 · 目视化 · 均衡化）',
    transition: '带着「哪里在浪费」的问题，我们进入第 1 章：精益启程。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 第 01 章 · 精益启程（章节 + 学习目标）

function buildGoalsPage(): Page {
  const p = page('lean-goals', '第 01 章 · 精益启程（学习目标与课程地图）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-goals-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });
  const glowB = shape('ellipse', { id: 'lean-goals-glow-b', name: '章节光晕 B', x: 40, y: 560, width: 520, height: 460, fill: { type: 'solid', color: C.tealBright, opacity: 0.08 } });

  const { kicker, num, title, sub } = header(
    'lean-goals', 2,
    'CHAPTER 01 / 07 · 精益启程 · LEARNING GOALS',
    '精益启程：先看清浪费，再动手改善',
    '本章 4 页 · 约 8 分钟 · 学习目标、精益由来、七大浪费与「浪费猎人」连线闯关',
    { dark: true, titleWidth: 1300 },
  );
  // 章节大号数字，叠在标题左侧作为章节页视觉锚点
  const bigNum = t({
    id: 'lean-goals-big', name: '章节大号数字 01', x: 118, y: 132, width: 190, height: 150,
    text: '01', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.orange, lineHeight: 1, wrap: false },
  });
  // 让标题从大号数字右侧开始：覆盖 header 标题位置，避免与数字重叠
  title.x = 320;
  title.width = 1260;
  title.y = 140;
  kicker.text = 'CHAPTER 01 / 07 · 精益启程';
  sub.x = 320;
  sub.y = 224;
  sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-goals-obj-1', iconName: 'target', tone: C.orange, title: '说清精益本质', body: '从 TPS 到精益五项原则，理解「以客户价值为方向、消除一切浪费」的底层逻辑。' },
    { id: 'lean-goals-obj-2', iconName: 'search', tone: C.mint, title: '识别七大浪费', body: '能在车间现场指出过量生产、等待、搬运、过度加工、库存、动作与不良。' },
    { id: 'lean-goals-obj-3', iconName: 'settings', tone: C.orangeBright, title: '会用精益工具', body: '掌握 5S、节拍时间、看板拉动、SMED、OEE 与 PDCA 的做法与算法。' },
  ];
  const objCards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '学习目标卡底板', x: 0, y: 0, width: 540, height: 142, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '学习目标图标', x: 24, y: 24, width: 54, height: 54, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-title`, name: '学习目标标题', x: 96, y: 20, width: 420, height: 40, text: `0${i + 1} ${spec.title}`, style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-body`, name: '学习目标正文', x: 96, y: 62, width: 420, height: 66, text: spec.body, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `学习目标 ${i + 1} · ${spec.title}`, x: 120 + i * 560, y: 292, width: 540, height: 142 },
  ));

  const stageStepper = stepper({
    id: 'lean-goals-stepper', name: '七章学习路线步骤条', x: 120, y: 468, width: 1680, height: 152,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'lean_stage',
    steps: [
      { id: 'lean-goals-step-1', title: '精益启程', desc: '思想 · 七大浪费', icon: 'flag' },
      { id: 'lean-goals-step-2', title: '5S 基石', desc: '整理到素养', icon: 'grid' },
      { id: 'lean-goals-step-3', title: '价值流与节拍', desc: 'VSM · Takt', icon: 'chartLine' },
      { id: 'lean-goals-step-4', title: '流动与拉动', desc: '看板 · SMED', icon: 'arrowRight' },
      { id: 'lean-goals-step-5', title: '质量与设备', desc: '自働化 · TPM', icon: 'shield' },
      { id: 'lean-goals-step-6', title: '改善与标准', desc: 'PDCA · 提案', icon: 'refresh' },
      { id: 'lean-goals-step-7', title: '落地与实战', desc: '闯关 · 认证', icon: 'rocket' },
    ],
    style: { accent: C.orange, doneColor: C.mint, lineColor: '#3A746B', titleColor: C.onDark, descColor: C.onDarkMuted, cardBg: '#15423D', borderColor: '#2F6B62', titleSize: 19, descSize: 14, radius: 16 },
  });
  const stageStatus = t({
    id: 'lean-goals-stage', name: '章节路线状态', x: 120, y: 632, width: 1680, height: 34,
    text: '当前查看：第 {{lean_stage + 1}} / 7 章 · 点击上方站点可预览本章主题（正式学习从第 1 章开始）',
    style: { fontSize: 19, fontWeight: 600, color: C.orangeBright, valign: 'middle', wrap: false },
  });

  const quote = group(
    [
      shape('roundRect', { id: 'lean-goals-quote-bg', name: '精益定义底板', x: 0, y: 0, width: 960, height: 192, radius: 26, fill: { type: 'linear', color: '#16443F', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: C.orange, width: 2 }, shadow: darkShadow }),
      shape('roundRect', { id: 'lean-goals-quote-bar', name: '定义强调条', x: 0, y: 28, width: 8, height: 136, radius: 4, fill: { type: 'solid', color: C.orange } }),
      icon({ id: 'lean-goals-quote-icon', name: '定义图标', x: 30, y: 26, width: 46, height: 46, icon: 'lightbulb', color: C.orangeBright, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-goals-quote-title', name: '定义标题', x: 92, y: 26, width: 500, height: 40, text: '一句话说清精益', style: { fontSize: 23, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: 'lean-goals-quote-text', name: '定义正文', x: 30, y: 82, width: 900, height: 92, text: '精益 = 以客户定义的价值为起点，用最少的资源（人、设备、时间、场地）创造最大的价值，并让全员持续消除不创造价值的活动。', style: { fontSize: 21, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'lean-goals-quote', name: '精益定义金句卡', x: 120, y: 690, width: 960, height: 192 },
  );

  const rules = group(
    [
      shape('roundRect', { id: 'lean-goals-rules-bg', name: '通关规则底板', x: 0, y: 0, width: 680, height: 192, radius: 26, fill: { type: 'solid', color: '#15423D' }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-goals-rules-icon', name: '通关规则图标', x: 26, y: 24, width: 46, height: 46, icon: 'trophy', color: C.mint, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-goals-rules-title', name: '通关规则标题', x: 88, y: 24, width: 500, height: 40, text: '学习与通关规则', style: { fontSize: 23, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: 'lean-goals-rules-body', name: '通关规则正文', x: 28, y: 82, width: 624, height: 96, text: '① 必答题每题 3 次机会，可用三级提示；② 12 个闯关即时计分、连击加分；③ 集齐徽章并完成全部必答题，即可领取「精益现场管理认证」。', style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'lean-goals-rules', name: '学习与通关规则卡', x: 1120, y: 690, width: 680, height: 192 },
  );

  const { prev, next } = navRow('lean-goals', '精益从哪来', 'lean-origin', 360, { dark: true });
  const footer = pageFooter('lean-goals-footer', 2, 'CHAPTER 01 · 精益启程 · 学习目标与课程地图', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...objCards, stageStepper, stageStatus, quote, rules, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 460],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...objCards.map((card, i) => [card, 'riseIn', 160 + i * 90, 520] as [SceneNode, string, number, number]),
    [stageStepper, 'slideInLeft', 300, 620],
    [stageStatus, 'fadeIn', 420, 460],
    [quote, 'riseIn', 460, 560],
    [rules, 'slideInRight', 520, 560],
    [prev, 'riseIn', 640, 460],
    [next, 'zoomIn', 680, 460],
    [footer, 'fadeIn', 900, 420],
  ]);
  loop(glowA, 'pulseLoop', 0);

  richNotes(p, {
    minutes: 2,
    script: '进入第 1 章「精益启程」。先看章节标题下方的三张学习目标卡：第一，说清精益本质——从丰田生产方式 TPS 到精益五项原则；第二，识别七大浪费——能在现场指出过量生产、等待、搬运、过度加工、库存、动作与不良；第三，会用工具——5S、节拍时间、看板拉动、SMED、OEE 与 PDCA。接着指着七章学习路线给学生一个全貌：我们从精益思想出发，经过 5S、价值流、流动拉动、质量设备、改善标准，最后落地实战。可以请学生点击路线上的站点预览各章主题，中间状态栏会显示当前查看的章节号。最后读一遍左下角的定义：精益是以客户定义的价值为起点，用最少的资源创造最大的价值，并让全员持续消除不创造价值的活动。',
    goal: '明确本课 7 大章节的学习地图与通关规则，记住精益的一句话定义。',
    points: [
      '三条学习目标：说清本质、识别七大浪费、会用精益工具。',
      '七章路线：精益启程 → 5S 基石 → 价值流与节拍 → 流动与拉动 → 质量与设备 → 改善与标准 → 落地实战。',
      '通关规则：12 个闯关即时计分，必答题 3 次机会与三级提示，完成全部必答题可领取认证。',
      '精益定义：以客户价值为起点，用最少资源创造最大价值，全员持续消除浪费。',
    ],
    question: '为什么说「客户定义价值」而不是「工厂定义价值」？',
    answer: '客户只愿意为有用的功能、质量与交付付钱；工厂觉得「做得快、做得多」不等于客户需要。先问清楚客户要什么，才能判断哪些活动真正增值。',
    operation: '点击七章路线步骤条可预览各章主题，状态栏会显示「第 X / 7 章」；点击「继续：精益从哪来」或按 → 进入第 3 页；按 F 切换全屏。',
    board: '精益 = 客户价值 × 消除浪费 × 持续改善　｜　7 章路线：启程 → 5S → 价值流 → 流动 → 质量 → 改善 → 实战',
    transition: '目标清楚了，我们先回到 1940 年代的丰田车间，看精益是怎么长出来的。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 精益从哪来

function buildOriginPage(): Page {
  const p = page('lean-origin', '精益从哪来：TPS 与五项原则', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-origin', 3,
    '第 01 章 · 精益思想 ORIGIN',
    '精益从哪来：从丰田生产方式到五项原则',
    '从战后日本的现场实践，到今天全球通用的管理语言——精益的核心只有一句话：消除浪费，创造价值。',
  );

  const historyStepper = stepper({
    id: 'lean-origin-stepper', name: '精益发展五个里程碑步骤条', x: 120, y: 268, width: 470, height: 556,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'lean_origin_stage',
    steps: [
      { id: 'lean-origin-step-1', title: '1940s · 丰田起步', desc: '丰田喜一郎与大野耐一在「多品种、小批量」约束下摸索准时化生产。', icon: 'calendar' },
      { id: 'lean-origin-step-2', title: '1950s · 现场实践', desc: '大野耐一用「大野耐一圈」站在现场看浪费，推行看板与自働化。', icon: 'eye' },
      { id: 'lean-origin-step-3', title: '1970s · 石油危机', desc: '丰田在石油危机中逆势增长，TPS 开始引起全球制造业关注。', icon: 'zap' },
      { id: 'lean-origin-step-4', title: '1990 · 精益命名', desc: '《改变世界的机器》把丰田生产方式总结为 Lean Production。', icon: 'book' },
      { id: 'lean-origin-step-5', title: '1996 · 五项原则', desc: '《精益思想》提出价值、价值流、流动、拉动、尽善尽美五项原则。', icon: 'target' },
    ],
    style: {
      accent: C.ink, doneColor: C.orange, lineColor: C.line, titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 18, descSize: 14, radius: 14,
    },
    shadow: cardShadow,
  });
  const stageStatus = t({
    id: 'lean-origin-status', name: '精益里程碑当前节点', x: 120, y: 838, width: 470, height: 46,
    text: '当前节点：第 {{lean_origin_stage + 1}} / 5 个里程碑 · 点击上方节点切换',
    background: { type: 'solid', color: C.mintPale }, radius: 15, padding: 2,
    style: { fontSize: 17, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false },
  });

  // 右上：精益屋主视觉 + 三个热点
  const house = img({
    id: 'lean-origin-house', name: '精益屋结构与支柱示意图', x: 620, y: 268, width: 620, height: 360,
    assetId: 'lean-asset-hero', fit: 'contain', radius: 20,
    alt: '精益屋示意图：屋顶为质量、成本、交付三大目标，左柱为准时化 JIT，右柱为自働化 Jidoka，地基为 5S、标准作业、目视化与均衡化',
    shadow: cardShadow,
  });
  const hsRoof = hotspot({
    id: 'lean-origin-hs-roof', name: '热点 · 屋顶三大目标', x: 908, y: 310, width: 44, height: 44,
    label: '屋顶 · 三大目标', labelColor: C.orangeInk, labelPosition: 'right', color: C.orange, pulse: true, tipWidth: 320,
    tip: '精益屋的屋顶是三大目标：最佳质量、最低成本、最短交付周期。所有改善最终都要回到客户价值。',
  });
  const hsPillar = hotspot({
    id: 'lean-origin-hs-pillar', name: '热点 · 两根支柱', x: 908, y: 420, width: 44, height: 44,
    label: '两根支柱 · JIT 与自働化', labelColor: C.ink, labelPosition: 'right', color: C.teal, pulse: true, tipWidth: 330,
    tip: '左柱 JIT 准时化：节拍、连续流与拉动系统；右柱 自働化 Jidoka：异常自动停机、安灯呼叫与防错。两者缺一不可。',
  });
  const hsBase = hotspot({
    id: 'lean-origin-hs-base', name: '热点 · 5S 地基', x: 908, y: 548, width: 44, height: 44,
    label: '地基 · 5S 与标准作业', labelColor: C.orangeInk, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 330,
    tip: '地基是 5S、标准作业、目视化与均衡化（Heijunka）。地基不牢，JIT 与自働化都难以持续。',
  });

  const compareTable = table({
    id: 'lean-origin-table', name: '传统批量思维与精益思维对比表', x: 1260, y: 268, width: 550, height: 274,
    columns: ['对比维度', '传统批量思维', '精益思维'],
    rows: [
      ['关注点', '以设备和产量为中心', '以客户价值与流动为中心'],
      ['生产驱动', '按预测推动，批量越大越好', '按需求拉动，小批量多频次'],
      ['库存观念', '库存是资产与缓冲', '库存是浪费，会掩盖问题'],
      ['问题处理', '事后检验，批量返工', '源头防错，异常立即停止'],
      ['改善主体', '少数专家做改善', '全员参与持续改善'],
    ],
    columnWeights: [0.72, 1.48, 1.48],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F1F7F4',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 14.5, headerFontSize: 15.5,
      paddingX: 10, rowHeight: 46, headerHeight: 42, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const principles = group(
    [
      shape('roundRect', { id: 'lean-origin-principles-bg', name: '五项原则底板', x: 0, y: 0, width: 550, height: 342, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'lean-origin-principles-icon', name: '五项原则图标', x: 24, y: 18, width: 44, height: 44, icon: 'target', color: C.orangeDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.orangeSoft }, radius: 13 }),
      t({ id: 'lean-origin-principles-title', name: '五项原则标题', x: 82, y: 18, width: 440, height: 44, text: '精益五项原则（Lean Thinking）', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({
        id: 'lean-origin-principles-body', name: '五项原则正文', x: 26, y: 76, width: 500, height: 250,
        text: '① 价值 Value：由客户定义什么有价值\n② 价值流 Value Stream：画出从订单到交付的全过程\n③ 流动 Flow：让增值活动连续不断\n④ 拉动 Pull：由客户需求触发生产\n⑤ 尽善尽美 Perfection：持续改善，永不停止',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 2.0, wrap: true },
      }),
    ],
    { id: 'lean-origin-principles', name: '精益五项原则卡片', x: 1260, y: 554, width: 550, height: 342 },
  );
  const flipPush = flip({
    id: 'lean-origin-flip-push', name: '翻转卡 · 推式生产', x: 620, y: 656, width: 300, height: 236,
    radius: 20, titleSize: 22, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: { title: '推式生产', body: '按预测提前生产，做完一批就推到下一道工序。点击翻面看后果。', background: C.ink, color: C.onDark, accent: C.orange },
    back: { title: '推式的代价', body: '预测偏差 → 库存堆积 → 搬运与等待增加；质量问题还会整批返工，问题被库存掩盖。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipPull = flip({
    id: 'lean-origin-flip-pull', name: '翻转卡 · 拉式生产', x: 940, y: 656, width: 300, height: 236,
    radius: 20, titleSize: 22, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: { title: '拉式生产', body: '下游消耗一件，上游才补一件。点击翻面看它靠什么实现。', background: C.orange, color: '#241204', accent: C.ink },
    back: { title: '拉式的做法', body: '用超市 + 看板传递补货信号，WIP 有上限、异常马上暴露；再配合节拍与均衡化排产。', background: C.ink2, color: C.onDark, accent: C.mint },
  });

  const { prev, next } = navRow('lean-origin', '七大浪费', 'lean-waste', 320);
  const footer = pageFooter('lean-origin-footer', 3, '精益思想源流 · TPS → Lean Production → Lean Thinking');

  add(
    p, kicker, num, title, sub, historyStepper, stageStatus,
    house, hsRoof, hsPillar, hsBase, compareTable, principles, flipPush, flipPull, prev, next, footer,
  );

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [historyStepper, 'slideInLeft', 0, 620],
    [house, 'zoomIn', 0, 620],
    [stageStatus, 'fadeIn', 220, 460],
    [hsRoof, 'zoomIn', 260, 460],
    [hsPillar, 'zoomIn', 300, 460],
    [hsBase, 'zoomIn', 340, 460],
    [compareTable, 'slideInRight', 340, 560],
    [principles, 'riseIn', 440, 560],
    [flipPush, 'card-flip', 520, 620],
    [flipPull, 'card-flip', 580, 620],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);
  loop(principles.children[1], 'breathe', 1300, 2400);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '这一页回答「精益从哪来」。左侧时间线梳理五个里程碑：1940 年代丰田喜一郎与大野耐一在「多品种、小批量」的约束下摸索准时化；1950 年代大野耐一站在现场观察浪费，留下著名的「大野耐一圈」；1970 年代石油危机中丰田逆势增长，TPS 引起世界关注；1990 年《改变世界的机器》把 TPS 总结为 Lean Production；1996 年《精益思想》提出五项原则。右侧上方是精益屋：屋顶是质量、成本、交付三大目标，两根支柱是 JIT 与自働化，地基是 5S、标准作业、目视化与均衡化——可以依次点三个圆点展开讲解。右下对比表把传统批量思维与精益思维放在一起：推式与拉动、库存是资产还是浪费、专家改善还是全员改善。最下面两张翻转卡可以翻开讨论推式与拉式的代价。',
    goal: '知道精益思想的来源与精益屋的组成，能说出五项原则并区分传统批量思维与精益思维。',
    points: [
      'TPS 起源于丰田：大野耐一在现场推行准时化与自働化，强调「现地现物」。',
      '1990《改变世界的机器》命名 Lean Production；1996《精益思想》提出五项原则。',
      '精益五项原则：价值、价值流、流动、拉动、尽善尽美。',
      '精益屋：屋顶 QCD 目标、两柱 JIT 与自働化、地基 5S 与标准作业。',
    ],
    question: '「库存是资产」和「库存是浪费」这两种看法，差在哪里？',
    answer: '传统财务把库存当资产，但精益认为库存占资金、占场地，还掩盖设备故障、换模慢、质量差等真问题；降低库存才能把问题暴露出来并解决。',
    operation: '点击左侧时间线节点切换五个里程碑；点击精益屋上的三个热点查看目标、支柱与地基的说明；点击两张翻转卡对比推式与拉式；按 R 复位翻卡，按 F 全屏。',
    board: '大野耐一圈：站在现场看 8 小时，只问「为什么」　｜　五项原则：价值 → 价值流 → 流动 → 拉动 → 尽善尽美',
    transition: '看清了精益的骨架，下一页把镜头拉近到现场：七大浪费到底长什么样？',
  });
  return p;
}

// ---------------------------------------------------------------- 04 七大浪费

function buildWastePage(): Page {
  const p = page('lean-waste', '七大浪费：现场里看不见的成本', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-waste', 4,
    '第 01 章 · 七大浪费 MUDA',
    '七大浪费：现场里看不见的成本',
    '不创造价值的活动都是浪费。先认出它们，才能消灭它们——点现场图上的圆点看表现，再对照右侧表格找对策。',
  );

  const gembaImage = img({
    id: 'lean-waste-img', name: '车间现场七大浪费观察图', x: 120, y: 268, width: 800, height: 440,
    assetId: 'lean-asset-gemba', fit: 'contain', radius: 22,
    alt: '车间现场图：冲压机与焊接机之间的在制品堆积、等待首件检验的操作工、长距离搬运通道、超出客户需求的 300 件成品和不良返工区',
    shadow: cardShadow,
  });
  const hsInventory = hotspot({
    id: 'lean-waste-hs-inventory', name: '热点 · 库存堆积', x: 398, y: 396, width: 44, height: 44,
    label: '库存堆积', labelColor: C.orangeInk, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 320,
    tip: '在制品堆在两道工序之间，占用场地和资金，还掩盖设备故障与质量问题。库存是过量生产的伴生物。',
  });
  const hsWaiting = hotspot({
    id: 'lean-waste-hs-waiting', name: '热点 · 等待', x: 603, y: 406, width: 44, height: 44,
    label: '等待', labelColor: C.orangeInk, labelPosition: 'right', color: C.orange, pulse: true, tipWidth: 320,
    tip: '操作工站在设备边等首件检验结果。人等、机等、料等都属于等待浪费：不增加价值，却占用交付周期。',
  });
  const hsTransport = hotspot({
    id: 'lean-waste-hs-transport', name: '热点 · 搬运', x: 528, y: 581, width: 44, height: 44,
    label: '搬运', labelColor: C.ink, labelPosition: 'right', color: C.teal, pulse: true, tipWidth: 320,
    tip: '半成品在两道工序之间往返 40 米、每班 18 趟。搬运不增加产品价值，只增加时间、成本与磕碰风险。',
  });
  const hsOver = hotspot({
    id: 'lean-waste-hs-over', name: '热点 · 过量生产', x: 798, y: 396, width: 44, height: 44,
    label: '过量生产', labelColor: C.dangerInk, labelPosition: 'bottom', color: C.danger, pulse: true, tipWidth: 320,
    tip: '客户只要 540 件，却提前多做 300 件。过量生产制造了库存，又带来搬运、等待与返工，是七大浪费中最严重的一种。',
  });

  const wasteTable = table({
    id: 'lean-waste-table', name: '七大浪费、现场表现与对策表', x: 960, y: 268, width: 850, height: 456,
    columns: ['浪费类型', '典型现场表现', '精益对策'],
    rows: [
      ['过量生产（最严重）', '为库存而生产：提前做、多做', '按节拍与看板拉动生产'],
      ['等待', '人等机、机等人、料等人', '平衡产线，消除瓶颈'],
      ['搬运', '物料反复周转、长距离搬运', '布局优化，靠近使用点'],
      ['过度加工', '超出客户要求的精度与工序', '对齐客户标准，简化工艺'],
      ['库存', '在制品与成品堆积，占资金场地', '降低库存，让问题暴露'],
      ['动作', '找工具、弯腰、走回头路', '三定管理与工位优化'],
      ['不良 / 返工', '返工、报废、重复检验', '源头防错与自働化'],
    ],
    columnWeights: [1.0, 1.52, 1.42],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F2F8F5',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 16, headerFontSize: 16.5,
      paddingX: 12, rowHeight: 58, headerHeight: 46, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  const flipCover = flip({
    id: 'lean-waste-flip-cover', name: '翻转卡 · 库存掩盖问题', x: 120, y: 720, width: 390, height: 180,
    radius: 20, titleSize: 20, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: { title: '库存为什么掩盖问题？', body: '点击翻面，用水位比喻想一想。', background: C.ink, color: C.onDark, accent: C.orange },
    back: { title: '库存像水位', body: '库存把设备故障、换模慢、质量差藏在「水下」；降低库存，问题才暴露、才有改善机会。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipEighth = flip({
    id: 'lean-waste-flip-eighth', name: '翻转卡 · 第八大浪费', x: 530, y: 720, width: 390, height: 180,
    radius: 20, titleSize: 20, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: { title: '除了七类，还有什么？', body: '第八大浪费常被补充为……点击翻面揭晓。', background: C.orange, color: '#241204', accent: C.ink },
    back: { title: '未利用的员工智慧', body: '一线最了解现场：不发动员工提改善，就是最大的浪费。改善提案与全员参与由此而来。', background: C.ink2, color: C.onDark, accent: C.mint },
  });

  const highlight = group(
    [
      shape('roundRect', { id: 'lean-waste-tip-bg', name: '浪费提示底板', x: 0, y: 0, width: 850, height: 148, radius: 24, fill: { type: 'solid', color: C.warnPale }, stroke: { color: C.warnLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-waste-tip-icon', name: '浪费提示图标', x: 24, y: 24, width: 46, height: 46, icon: 'warning', color: C.warn, strokeWidth: 2.1, background: { type: 'solid', color: '#FDE6B8' }, radius: 14 }),
      t({ id: 'lean-waste-tip-title', name: '浪费提示标题', x: 86, y: 20, width: 720, height: 40, text: '记住：过量生产是「万恶之源」', style: { fontSize: 23, fontWeight: 800, color: C.warnInk, valign: 'middle', wrap: false } }),
      t({ id: 'lean-waste-tip-body', name: '浪费提示正文', x: 28, y: 70, width: 796, height: 66, text: '它提前消耗资源、制造库存，又把等待、搬运与不良藏在库存背后。识别浪费的口诀是 TIMWOOD；第八类则是「未利用的员工智慧」。', style: { fontSize: 18.5, fontWeight: 500, color: '#5B3A0A', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'lean-waste-tip', name: '万恶之源提示卡', x: 960, y: 748, width: 850, height: 148 },
  );

  const { prev, next } = navRow('lean-waste', '浪费猎人闯关', 'lean-waste-hunt', 340);
  const footer = pageFooter('lean-waste-footer', 4, '七大浪费 TIMWOOD · 现场识别与精益对策');

  add(
    p, kicker, num, title, sub, gembaImage, hsInventory, hsWaiting, hsTransport, hsOver,
    wasteTable, flipCover, flipEighth, highlight, prev, next, footer,
  );

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [gembaImage, 'zoomIn', 0, 620],
    [wasteTable, 'slideInRight', 0, 600],
    [hsInventory, 'zoomIn', 240, 460],
    [hsWaiting, 'zoomIn', 280, 460],
    [hsTransport, 'zoomIn', 320, 460],
    [hsOver, 'zoomIn', 360, 460],
    [flipCover, 'card-flip', 420, 600],
    [flipEighth, 'card-flip', 480, 600],
    [highlight, 'riseIn', 520, 560],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);
  loop(highlight.children[1], 'breathe', 1300, 2400);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '这一页把镜头拉近车间现场。先看左边的现场图：两道工序之间堆着在制品（点「库存堆积」），操作工站着等首件检验（点「等待」），半成品每班往返搬运 18 趟（点「搬运」），客户只要 540 件却提前多做了 300 件（点「过量生产」）。右侧表格把七大浪费逐条列出：过量生产、等待、搬运、过度加工、库存、动作、不良返工——这就是口诀 TIMWOOD。逐一讲清每一类的现场表现与对策，特别强调过量生产最严重：它会制造库存，库存又把等待、搬运与质量问题掩盖起来。可以翻开左下两张卡的背面：一张用「水位」比喻库存掩盖问题，一张补充第八大浪费——未利用的员工智慧。',
    goal: '能说出七大浪费的名称、现场表现与对应对策，理解为什么过量生产被称为「万恶之源」。',
    points: [
      '七大浪费：过量生产、等待、搬运、过度加工、库存、动作、不良/返工（口诀 TIMWOOD）。',
      '过量生产最严重：提前多做会连锁制造库存、搬运与等待，并掩盖问题。',
      '库存像水位：降低库存才能暴露设备、换模与质量的真问题。',
      '第八大浪费：未利用的员工智慧——要发动全员提改善。',
    ],
    question: '「等待」浪费在你的现场通常由什么造成？',
    answer: '常见原因有：前后工序节拍不匹配、设备故障或换模慢、物料未及时到位、首件检验时间长、信息传递不及时等。先量化等待时间，再针对瓶颈改善。',
    operation: '点击现场图上的 4 个圆形热点查看浪费表现；点击两张翻转卡看库存水位与第八大浪费；按 R 复位翻卡，按 F 全屏；点击「继续：浪费猎人闯关」进入第 5 页。',
    board: 'TIMWOOD：Transport 搬运 / Inventory 库存 / Motion 动作 / Waiting 等待 / Overproduction 过量生产 / Overprocessing 过度加工 / Defects 不良',
    transition: '认识了七种浪费，接下来轮到你来当「浪费猎人」：把现场现象和浪费类型连起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 闯关 01 · 浪费猎人（连线配对 + 快问）

function buildWasteHuntPage(): Page {
  const p = page('lean-waste-hunt', '闯关 01 · 浪费猎人（连线配对 + 快问）', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-waste-hunt', 5,
    '第 01 章 · 闯关 01 · 浪费猎人',
    '浪费猎人：把现场现象和浪费类型连起来',
    '先读左侧 4 个现场现象，再在配对区把「现象」和「浪费类型」一一连起来；完成配对后别忘右下角的快问。',
  );

  const wasteMatch = matching({
    id: 'lean-waste-match', name: '现场现象与浪费类型连线配对', x: 120, y: 268, width: 880, height: 560,
    prompt: '连线配对：把左侧「现场现象」与右侧「浪费类型」一一配对（先点左侧，再点右侧）',
    leftTitle: '现场现象', rightTitle: '浪费类型',
    pairs: [
      { id: 'lean-waste-pair-1', left: '为防缺料，提前多做 200 件放仓库', right: '过量生产' },
      { id: 'lean-waste-pair-2', left: '换模 45 分钟，整线操作工干等', right: '等待' },
      { id: 'lean-waste-pair-3', left: '半成品每天在两道工序间往返 6 趟', right: '搬运' },
      { id: 'lean-waste-pair-4', left: '库房堆着 3 个月用不完的包材', right: '库存' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'lean_waste_match',
    explanation: '',
    correctText: '四组全对！现象与浪费类型一一对应。',
    wrongText: '还有配对不正确：先找「提前多做」这种最典型的现象，再用排除法。',
    style: {
      promptColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule,
      activeColor: C.orangeSoft, correctColor: C.ok, wrongColor: C.danger, accent: C.orange,
      fontSize: 18, radius: 14,
    },
    shadow: cardShadow,
  });

  const wasteQuiz = quiz({
    id: 'lean-waste-quiz', name: '七大浪费快问', x: 1040, y: 268, width: 770, height: 420,
    prefix: '快问 · 七大浪费',
    question: '下列七大浪费中，通常被认为最严重、会制造其他浪费的是？',
    options: [
      { id: 'lean-waste-opt-a', text: '过量生产', correct: true },
      { id: 'lean-waste-opt-b', text: '等待', correct: false },
      { id: 'lean-waste-opt-c', text: '搬运', correct: false },
      { id: 'lean-waste-opt-d', text: '不良返工', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_waste_quiz',
    explanation: '过量生产是「万恶之源」：提前多做带来库存，库存又带来搬运与等待，还掩盖设备与质量问题。',
    correctText: '答对了！过量生产会连锁制造库存、搬运与等待。',
    wrongText: '再想想：哪一类浪费会让其他浪费跟着出现？',
    style: {
      questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule,
      optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger,
      fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const thinkTimer = timer({
    id: 'lean-waste-timer', name: '配对思考 45 秒倒计时', x: 1040, y: 708, width: 300, height: 150,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！先写下答案',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.orange, fontSize: 40, radius: 20 },
    shadow: cardShadow,
  });

  const tips = group(
    [
      shape('roundRect', { id: 'lean-waste-hunt-tip-bg', name: '配对小贴士底板', x: 0, y: 0, width: 446, height: 150, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-waste-hunt-tip-icon', name: '配对小贴士图标', x: 18, y: 18, width: 38, height: 38, icon: 'lightbulb', color: C.teal, strokeWidth: 2.2 }),
      t({ id: 'lean-waste-hunt-tip-title', name: '配对小贴士标题', x: 66, y: 16, width: 360, height: 40, text: '配对小贴士', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-waste-hunt-tip-body', name: '配对小贴士正文', x: 20, y: 62, width: 410, height: 76, text: '先抓最典型的现象：提前多做→过量生产；干等→等待；往返搬运→搬运；堆包材→库存。', style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'lean-waste-hunt-tip', name: '配对小贴士卡片', x: 1364, y: 708, width: 446, height: 150 },
  );

  const { prev, next } = navRow('lean-waste-hunt', '第 02 章 · 5S 现场基石', 'lean-ch02', 380);
  const footer = pageFooter('lean-waste-hunt-footer', 5, '闯关 01 · 浪费猎人 · 连线配对 + 七大浪费快问');

  add(p, kicker, num, title, sub, wasteMatch, wasteQuiz, thinkTimer, tips, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [wasteMatch, 'slideInLeft', 0, 620],
    [wasteQuiz, 'slideInRight', 0, 620],
    [thinkTimer, 'zoomIn', 260, 480],
    [tips, 'riseIn', 340, 520],
    [prev, 'riseIn', 660, 440],
    [next, 'zoomIn', 700, 440],
    [footer, 'fadeIn', 920, 400],
  ]);
  loop(tips.children[1], 'breathe', 1300, 2400);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '现在进入第 1 章的闯关「浪费猎人」。左边是 4 个真实的现场现象：为防缺料提前多做 200 件、换模 45 分钟整线干等、半成品每天往返搬运 6 趟、库房堆着 3 个月用不完的包材。请学生先点左侧任意一张现象卡，再点右侧对应的浪费类型卡，就会连上一条线：现象 1 对应过量生产，现象 2 对应等待，现象 3 对应搬运，现象 4 对应库存。配对正确后系统会即时反馈；如果连错，提示先找最典型的现象再排除。右下角还有一道快问：七大浪费中最严重、会制造其他浪费的是过量生产——可以用 45 秒计时器给学生思考时间，再集体作答。',
    goal: '通过连线配对把现场现象与浪费类型建立联系，并记住过量生产是最严重的浪费。',
    points: [
      '现场现象 → 浪费类型：提前多做→过量生产；干等→等待；往返搬运→搬运；堆包材→库存。',
      '过量生产是「万恶之源」：制造库存、搬运与等待，还掩盖问题。',
      '配对思路：先找最典型的现象，再用排除法。',
      '完成配对与快问后可获得本页积分，连续答对有连击加成。',
    ],
    question: '如果只能先消灭一种浪费，你会选哪一种？为什么？',
    answer: '多数精益实践会先针对过量生产与库存：它们会连带产生搬运、等待与不良；同时也要结合现场实际，先解决最影响交付与质量的那一类。',
    operation: '点击左侧现象卡再点击右侧浪费类型卡完成配对；点击右下快问选项作答；点击计时器开始或暂停 45 秒思考；点「上一页」回看或「继续」进入第 02 章；按 R 重置本页作答，按 F 全屏。',
    board: '浪费猎人三问：它为客户创造价值吗？客户愿意为它付钱吗？不做会怎样？',
    transition: '找到了浪费，下一步是打好现场的地基——进入第 02 章：5S 现场基石。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 第 02 章 · 5S 现场基石（章节）

function buildChapter2Page(): Page {
  const p = page('lean-ch02', '第 02 章 · 5S 现场基石（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch02-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.mint, opacity: 0.08 } });
  const glowB = shape('ellipse', { id: 'lean-ch02-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });

  const { kicker, num, title, sub } = header(
    'lean-ch02', 6,
    'CHAPTER 02 / 07 · 5S 现场基石',
    '5S 现场基石：先让现场会说话',
    '本章 4 页 · 约 8 分钟 · 5S 五步法、红牌作战限时找茬、审核表与目视化',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch02-big', name: '章节大号数字 02', x: 118, y: 132, width: 190, height: 150,
    text: '02', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.mint, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  // 5S 五环热点：点击即弹出定义与做法
  const ringSpecs = [
    { id: 'lean-ch02-hs-seiri', label: '整理 Seiri', color: C.orange, labelColor: C.orangeInk, tip: '整理 Seiri：区分要与不要——本周内用不到的东西贴红牌、限期清出现场，只留必需品，释放空间、减少误用。' },
    { id: 'lean-ch02-hs-seiton', label: '整顿 Seiton', color: C.gold, labelColor: C.orangeInk, tip: '整顿 Seiton：三定落地——定点、定容、定量，配合形迹管理与颜色标识，做到 30 秒内取到并放回。' },
    { id: 'lean-ch02-hs-seiso', label: '清扫 Seiso', color: C.tealBright, labelColor: C.ink, tip: '清扫 Seiso：清扫就是点检——擦拭设备时查松动、渗漏、异响与磨损，发现异常源立即记录并追溯根源。' },
    { id: 'lean-ch02-hs-seiketsu', label: '清洁 Seiketsu', color: C.mint, labelColor: C.ink, tip: '清洁 Seiketsu：把前三步固化为标准——用检查表、目视化看板与定点摄影保持成果，换谁来都一样。' },
    { id: 'lean-ch02-hs-shitsuke', label: '素养 Shitsuke', color: C.onDark, labelColor: C.ink, tip: '素养 Shitsuke：让标准成为习惯——通过培训、审核、评比与激励，让员工自觉遵守标准并主动提改善。' },
  ];
  const ringHotspots = ringSpecs.map((spec, i) => hotspot({
    id: spec.id, name: `5S 热点 · ${spec.label}`, x: 140 + i * 196, y: 330, width: 84, height: 84,
    label: spec.label, labelColor: spec.labelColor, labelPosition: 'bottom', color: spec.color, pulse: true, tipWidth: 330, tip: spec.tip,
  }));
  const ringCap = t({
    id: 'lean-ch02-ring-cap', name: '5S 五环提示', x: 140, y: 482, width: 860, height: 30,
    text: '点击五个圆点，预览 5S 每一步的核心动作',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const taskCard = group(
    [
      shape('roundRect', { id: 'lean-ch02-task-bg', name: '本章任务底板', x: 0, y: 0, width: 690, height: 310, radius: 26, fill: { type: 'solid', color: '#15423D' }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch02-task-icon', name: '本章任务图标', x: 26, y: 24, width: 52, height: 52, icon: 'flag', color: C.orange, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 15 }),
      t({ id: 'lean-ch02-task-title', name: '本章任务标题', x: 94, y: 22, width: 400, height: 42, text: '本章通关任务', style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: 'lean-ch02-task-tag', name: '本章任务标签', x: 470, y: 26, width: 192, height: 34, text: '第 02 / 07 章', style: { fontSize: 18, fontWeight: 700, color: C.mint, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: 'lean-ch02-task-body', name: '本章任务正文', x: 28, y: 92, width: 632, height: 196, text: '① 说清 5S 每一步的定义、做法与检查点；\n② 在 60 秒限时里找出 6 处现场问题，完成红牌作战；\n③ 用审核表、「三定」原则与目视化给现场打分；\n④ 记住：5S 不是大扫除，而是让异常一眼可见的管理基础设施。', style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'lean-ch02-task', name: '本章通关任务卡片', x: 1120, y: 320, width: 690, height: 310 },
  );

  const sMaturity = progress({
    id: 'lean-ch02-progress', name: '课程进度进度条', x: 1120, y: 664, width: 690, height: 32,
    value: 29, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch02-progress-cap', name: '课程进度说明', x: 1120, y: 708, width: 690, height: 70,
    text: '课程进度：第 2 / 7 章（约 29%）。5S 是精益屋的地基——现场清爽了，问题才看得见，改善才有抓手。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
  });

  const flipWhy = flip({
    id: 'lean-ch02-flip-why', name: '翻转卡 · 5S 只是大扫除吗', x: 140, y: 540, width: 400, height: 236,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻面', shadow: darkShadow,
    front: { title: '5S 只是大扫除吗？', body: '很多现场把 5S 当卫生检查。点击翻面，看它真正的作用。', background: '#17443F', color: C.onDark, accent: C.orange },
    back: { title: '5S 是管理基础设施', body: '它通过定位、标准与习惯，让异常一眼可见、改善有基准，是 JIT 与自働化能落地的前提。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipOrder = flip({
    id: 'lean-ch02-flip-order', name: '翻转卡 · 5S 顺序能调换吗', x: 580, y: 540, width: 400, height: 236,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻面', shadow: darkShadow,
    front: { title: '整理、整顿、清扫，顺序能乱吗？', body: '先整顿、后整理行不行？点击翻面看原因。', background: C.orange, color: '#241204', accent: C.ink },
    back: { title: '先减后整，再清扫', body: '不先清掉不要物，整顿就没有空间；不先定好位，清扫就没有标准。顺序背后是逻辑。', background: C.ink2, color: C.onDark, accent: C.mint },
  });

  const mnemonic = t({
    id: 'lean-ch02-mnemonic', name: '5S 口诀便签', x: 140, y: 800, width: 860, height: 66,
    text: '5S 口诀：整理清不要 · 整顿三定好 · 清扫即点检 · 清洁标准化 · 素养成习惯',
    background: { type: 'solid', color: '#17443F' }, radius: 18, padding: 4,
    style: { fontSize: 20, fontWeight: 700, color: C.orangeBright, align: 'center', valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch02', '5S 五步法', 'lean-5s', 360, { dark: true });
  const footer = pageFooter('lean-ch02-footer', 6, 'CHAPTER 02 · 5S 现场基石 · 整理 · 整顿 · 清扫 · 清洁 · 素养', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...ringHotspots, ringCap, taskCard, sMaturity, progressCap, flipWhy, flipOrder, mnemonic, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...ringHotspots.map((hs, i) => [hs, 'zoomIn', 180 + i * 60, 460] as [SceneNode, string, number, number]),
    [ringCap, 'fadeIn', 500, 440],
    [taskCard, 'slideInRight', 300, 600],
    [sMaturity, 'fadeIn', 420, 480],
    [progressCap, 'fadeIn', 460, 480],
    [flipWhy, 'card-flip', 560, 600],
    [flipOrder, 'card-flip', 620, 600],
    [mnemonic, 'riseIn', 680, 500],
    [prev, 'riseIn', 760, 440],
    [next, 'zoomIn', 800, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入第 2 章「5S 现场基石」。先点左侧五个圆点，依次介绍 5S：整理 Seiri 是区分要与不要，把本周用不到的东西贴红牌清出去；整顿 Seiton 是落实三定——定点、定容、定量，做到 30 秒取放；清扫 Seiso 强调「清扫即点检」，擦设备时查松动、渗漏、异响；清洁 Seiketsu 是把前三步写成标准、用目视化和定点摄影保持；素养 Shitsuke 是让标准成为习惯，靠培训、审核和激励。右侧任务卡说明了本章 4 页的通关任务：限时 60 秒找出 6 处现场问题、完成审核表与三定填空。最后翻开两张卡：5S 不是大扫除，它是让异常一眼可见的管理基础设施；5S 的顺序也不能乱，先减后整再清扫。',
    goal: '能说出 5S 五个步骤的核心动作与顺序逻辑，理解 5S 是精益屋的地基。',
    points: [
      '整理：区分要与不要，红牌限期处理；整顿：三定与形迹管理，30 秒取放。',
      '清扫即点检：擦设备时找异常源；清洁：标准化、目视化、定点摄影。',
      '素养：遵守标准、养成习惯、主动改善；5S 顺序：先减后整、再清扫与固化。',
      '5S 是 JIT 与自働化的地基：现场清爽，问题才看得见。',
    ],
    question: '整理和整顿到底有什么区别？能不能只做整顿？',
    answer: '整理解决「要不要」，整顿解决「怎么放」。若先不清理不要物，整顿就只是把杂物摆整齐，空间与寻找时间仍然浪费，所以必须先整理后整顿。',
    operation: '点击五个圆点查看 5S 定义与做法；点击两张翻转卡看 5S 的真正作用与顺序逻辑；点击「继续：5S 五步法」或按 → 进入第 7 页；按 R 复位翻卡，按 F 全屏。',
    board: 'Seiri 整理 · Seiton 整顿 · Seiso 清扫 · Seiketsu 清洁 · Shitsuke 素养　｜　三定：定点 · 定容 · 定量',
    transition: '接下来把 5S 的每一步拆开细讲，并做一次「5S 推行步骤排序」。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 5S 五步法

function build5sPage(): Page {
  const p = page('lean-5s', '5S 五步法：从整理到素养', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-5s', 7,
    '第 02 章 · 5S 五步法 SEIRI → SHITSUKE',
    '5S 五步法：从整理到素养，把标准变成习惯',
    '点击上方步骤条切换 5S 节奏，左侧标签页看每一步的做法；右侧把「5S 推行步骤」排出正确顺序。',
  );

  const s5Stepper = stepper({
    id: 'lean-5s-stepper', name: '5S 五步法步骤条', x: 120, y: 268, width: 1680, height: 150,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'lean_5s_step',
    steps: [
      { id: 'lean-5s-step-1', title: '整理 Seiri', desc: '区分要与不要，清除非必需品', icon: 'trash' },
      { id: 'lean-5s-step-2', title: '整顿 Seiton', desc: '三定落地，30 秒取放', icon: 'alignLeft' },
      { id: 'lean-5s-step-3', title: '清扫 Seiso', desc: '清扫即点检，发现异常源', icon: 'refresh' },
      { id: 'lean-5s-step-4', title: '清洁 Seiketsu', desc: '标准化与目视化，保持成果', icon: 'shield' },
      { id: 'lean-5s-step-5', title: '素养 Shitsuke', desc: '遵守标准，养成习惯', icon: 'graduationCap' },
    ],
    style: { accent: C.ink, doneColor: C.orange, lineColor: C.line, titleColor: C.ink, descColor: C.body, cardBg: C.card, borderColor: C.rule, titleSize: 20, descSize: 14, radius: 16 },
    shadow: cardShadow,
  });
  const stepReadout = t({
    id: 'lean-5s-readout', name: '5S 当前步骤解读', x: 120, y: 430, width: 1680, height: 40,
    text: '{{lean_5s_step == \'0\' ? \'第 1 步 · 整理 Seiri：区分要与不要，把不要的贴红牌、限期清出现场\' : lean_5s_step == \'1\' ? \'第 2 步 · 整顿 Seiton：三定落地——定点、定容、定量，30 秒取放\' : lean_5s_step == \'2\' ? \'第 3 步 · 清扫 Seiso：清扫即点检，发现漏油、粉尘、松动等异常源\' : lean_5s_step == \'3\' ? \'第 4 步 · 清洁 Seiketsu：把做法固化为标准，用目视化保持成果\' : \'第 5 步 · 素养 Shitsuke：遵守标准、养成习惯、主动改善\'}}',
    background: { type: 'solid', color: C.orangeSoft }, radius: 14, padding: 4,
    style: { fontSize: 19, fontWeight: 700, color: C.orangeInk, align: 'center', valign: 'middle', wrap: false },
  });

  const s5Tabs = tabs({
    id: 'lean-5s-tabs', name: '5S 五步细节标签页', x: 120, y: 484, width: 840, height: 416,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'lean-5s-tab-1', label: '整理', icon: 'trash', title: '① 整理 Seiri：把「不要的」清出现场', body: '判断标准：本周内用不到的物品 → 贴红牌、登记、限期处理；常用物品 → 留下并按使用频率定位。整理不是扔东西，而是把「要不要」说清楚：释放空间、减少误用、让问题可见。' },
      { id: 'lean-5s-tab-2', label: '整顿', icon: 'alignLeft', title: '② 整顿 Seiton：30 秒内找到、放回、拿走', body: '落实「三定」：定点（放在哪里）、定容（用什么容器）、定量（放多少）；配合形迹管理、颜色编码与地面划线，让工具和物料一目了然，新人也能快速上手。' },
      { id: 'lean-5s-tab-3', label: '清扫', icon: 'refresh', title: '③ 清扫 Seiso：清扫就是点检', body: '擦拭设备时检查松动、渗漏、异响与磨损；发现异常源（漏油、粉尘、飞屑）立即记录并追溯根源。清扫不是保洁，而是设备点检与问题发现的第一步。' },
      { id: 'lean-5s-tab-4', label: '清洁', icon: 'shield', title: '④ 清洁 Seiketsu：把前三步固化为标准', body: '把整理、整顿、清扫的做法写成标准与检查表，用目视化看板、定点摄影和每日 5 分钟自检保持成果，做到「任何人来做都一样」，不依赖运动式突击。' },
      { id: 'lean-5s-tab-5', label: '素养', icon: 'graduationCap', title: '⑤ 素养 Shitsuke：让标准成为习惯', body: '通过培训、审核、评比与激励，让员工自觉遵守标准并主动提出改善。5S 的终点不是检查合格，而是「人人按标准做事、人人都能改善」。' },
    ],
    style: { accent: C.ink, cardBg: C.card, cardBorder: C.rule, tabBg: C.mintPale, activeTabColor: C.ink, tabColor: '#5A6E68', titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 22, tabSize: 17 },
    shadow: cardShadow,
  });

  const sort5s = sortable({
    id: 'lean-5s-sort', name: '5S 推行步骤排序挑战', x: 1000, y: 484, width: 800, height: 416,
    prompt: '排序挑战：按推进 5S 的合理步骤，把以下工作排出先后顺序（拖动调整）',
    items: [
      { id: 'lean-5s-sort-1', text: '成立 5S 推行小组，明确责任区与目标' },
      { id: 'lean-5s-sort-2', text: '现场定点摄影，开展红牌作战识别不要物' },
      { id: 'lean-5s-sort-3', text: '制定「三定」与目视化标准，划线定位' },
      { id: 'lean-5s-sort-4', text: '每日清扫点检 + 每周 5S 审核评分' },
      { id: 'lean-5s-sort-5', text: '评比激励与标准化固化，纳入日常管理' },
    ],
    correctOrder: ['lean-5s-sort-1', 'lean-5s-sort-2', 'lean-5s-sort-3', 'lean-5s-sort-4', 'lean-5s-sort-5'],
    orientation: 'vertical', shuffle: true, variableName: 'lean_5s_sort',
    explanation: '',
    correctText: '顺序正确！先建组织、再清不要物，然后定标准、做审核，最后固化激励。',
    wrongText: '顺序还不对：组织与目标在先，红牌作战在整顿之前，标准化是最后固化的关键。',
    style: { promptColor: C.ink, itemBg: C.card, itemBorder: C.line, itemTextColor: '#263B37', activeBg: C.orangeSoft, activeBorder: C.orange, correctColor: C.ok, wrongColor: C.danger, accent: C.orange, fontSize: 17, radius: 14 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-5s', '红牌作战限时找茬', 'lean-5s-find', 360);
  const footer = pageFooter('lean-5s-footer', 7, '5S 五步法 · 整理 → 整顿 → 清扫 → 清洁 → 素养');

  add(p, kicker, num, title, sub, s5Stepper, stepReadout, s5Tabs, sort5s, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [s5Stepper, 'slideInLeft', 0, 620],
    [s5Tabs, 'slideInLeft', 0, 620],
    [stepReadout, 'fadeIn', 200, 460],
    [sort5s, 'slideInRight', 200, 600],
    [prev, 'riseIn', 640, 440],
    [next, 'zoomIn', 680, 440],
    [footer, 'fadeIn', 900, 400],
  ]);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '这一页把 5S 拆成五步来讲。先点上方步骤条，从整理滑到素养，状态栏会显示每一步的一句话要点；左侧五个标签页分别展开每一步的定义、做法与检查点：整理解决「要不要」，整顿解决「怎么放」，清扫同时是设备点检，清洁是把前三步写成标准，素养是让标准变成习惯。讲完 5S 的顺序逻辑后，请学生完成右侧的排序挑战：先成立推行小组明确目标，再定点摄影与红牌作战，然后制定三定与目视化标准，接着每日点检加每周审核，最后评比激励并标准化固化。排好后系统会即时判分。',
    goal: '能说出 5S 每一步的定义、关键动作与检查点，并按正确逻辑排出 5S 推进步骤。',
    points: [
      '整理：区分要与不要，红牌登记限期处理；整顿：定点、定容、定量 + 形迹管理。',
      '清扫即点检：发现异常源；清洁：标准、检查表、目视化与定点摄影。',
      '素养：遵守标准、养成习惯、主动改善，是 5S 的终点。',
      '推行顺序：建组织 → 红牌作战 → 定标准 → 日检与审核 → 激励与固化。',
    ],
    question: '「清扫就是点检」这句话怎么理解？清扫时应该同时看什么？',
    answer: '清扫时顺便检查设备有没有松动、渗漏、异响、磨损与异常发热，把「脏、松、漏、缺」当成问题线索记录下来并追溯到源头，这样清扫就变成了设备点检。',
    operation: '点击上方步骤条切换 5S 步骤，状态栏同步提示；切换左侧五个标签页阅读详细做法；在右侧拖动卡片排出 5S 推行步骤并提交；按 R 重置，按 F 全屏。',
    board: '整理（要不要）→ 整顿（怎么放）→ 清扫（点检）→ 清洁（标准化）→ 素养（习惯化）',
    transition: '理论讲完了，下一页进入限时闯关：红牌作战，60 秒找出 6 处现场问题。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 闯关 02 · 红牌作战限时找茬

function build5sFindPage(): Page {
  const p = page('lean-5s-find', '闯关 02 · 红牌作战（限时找茬）', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-5s-find', 8,
    '第 02 章 · 闯关 02 · 红牌作战',
    '红牌作战：60 秒找出 6 处 5S 问题',
    '车间图上有 A–H 八个检查点：6 处需要贴红牌（不要物、占道、油污、乱放、隐患），2 处是合格点；点错会收到提醒。',
  );

  const auditImage = img({
    id: 'lean-5s-find-img', name: '5S 现场审核图', x: 120, y: 268, width: 800, height: 440,
    assetId: 'lean-asset-audit', fit: 'contain', radius: 22,
    alt: '5S 现场审核图：A 纸箱占道、B 工具未归位、C 地面油污、D 灭火器被纸箱遮挡、E 电线横穿通道、F 标识牌歪斜，G 工具架形迹管理整齐、H 通道畅通',
    shadow: cardShadow,
  });

  // 8 个检查点按钮：A–F 为问题点（点击贴红牌并隐藏），G、H 为合格点（点击弹出提醒）
  const spots: Array<{ key: string; x: number; y: number; problem: boolean }> = [
    { key: 'A', x: 217, y: 580, problem: true },
    { key: 'B', x: 367, y: 405, problem: true },
    { key: 'C', x: 517, y: 545, problem: true },
    { key: 'D', x: 752, y: 380, problem: true },
    { key: 'E', x: 612, y: 618, problem: true },
    { key: 'F', x: 812, y: 525, problem: true },
    { key: 'G', x: 242, y: 328, problem: false },
    { key: 'H', x: 542, y: 445, problem: false },
  ];
  const spotButtons: ButtonNode[] = spots.map((spot) => btn({
    id: `lean-5s-find-spot-${spot.key}`, name: `检查点 ${spot.key}`, x: spot.x, y: spot.y, width: 56, height: 56,
    label: spot.key, icon: '', hoverEffect: 'scale',
    style: { background: C.card, hoverBackground: C.orangeSoft, textColor: C.ink, fontSize: 22, fontWeight: 800, radius: 28, borderColor: C.orange, borderWidth: 3, paddingX: 2 },
    shadow: softShadow,
  }));

  const readout = t({
    id: 'lean-5s-find-readout', name: '红牌计数动态文本', x: 120, y: 714, width: 600, height: 48,
    text: '已贴红牌：{{lean_5s_found}} / 6 · {{lean_5s_found == \'6\' ? \'全部找出，红牌作战完成！\' : \'继续检查 A–H 八个检查点\'}}',
    background: { type: 'solid', color: C.ink }, radius: 14, padding: 4,
    style: { fontSize: 21, fontWeight: 700, color: C.orangeBright, align: 'center', valign: 'middle', wrap: false },
  });
  const resetBtn = ghostBtn({ id: 'lean-5s-find-reset', name: '重新开始按钮', label: '重新开始', x: 736, y: 714, width: 184, height: 48, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  interact(resetBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_5s_found', '0'),
    act.hide('lean-5s-find-ok', 'fade'),
    act.hide('lean-5s-find-alert', 'fade'),
    act.hide('lean-5s-find-confetti', 'none'),
    act.hide('lean-5s-find-hint', 'fade'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);
  const findHint = t({
    id: 'lean-5s-find-hint-text', name: '红牌作战说明', x: 120, y: 768, width: 800, height: 28,
    text: '点错合格点会收到提醒；点「重新开始」可清空红牌并重置倒计时。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const okBanner = banner({
    id: 'lean-5s-find-ok', name: '红牌作战通关横幅（初始隐藏）', x: 120, y: 806, width: 800, height: 82,
    bg: C.okPale, border: C.okLine, icon: 'check', iconColor: C.ok, text: '红牌作战完成！6 处问题全部找出：A 占道 · B 乱放 · C 油污 · D 遮挡 · E 电线 · F 标识。', textColor: C.okDark, fontSize: 18.5,
  });
  const alertBanner = banner({
    id: 'lean-5s-find-alert', name: '点错合格点提醒（初始隐藏）', x: 120, y: 806, width: 800, height: 82,
    bg: C.warnPale, border: C.warnLine, icon: 'warning', iconColor: C.warn,
    text: '这是合格点：G 工具架形迹管理整齐 / H 通道畅通，不需要贴红牌。', textColor: C.warnInk, fontSize: 18.5,
  });
  const confetti = effect({
    id: 'lean-5s-find-confetti', name: '红牌作战通关彩带', x: 110, y: 262, width: 820, height: 630,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const redTagQuiz = quiz({
    id: 'lean-5s-find-quiz', name: '红牌作战快问', x: 960, y: 268, width: 850, height: 400,
    prefix: '快问 · 红牌作战',
    question: '红牌作战中，给物品贴上红牌后，正确的处理方式是？',
    options: [
      { id: 'lean-5s-find-opt-a', text: '登记并限期处置：移出现场、移库或报废', correct: true },
      { id: 'lean-5s-find-opt-b', text: '贴完红牌留在原地，等下次审核再说', correct: false },
      { id: 'lean-5s-find-opt-c', text: '谁看见谁拿走，不用登记', correct: false },
      { id: 'lean-5s-find-opt-d', text: '只有厂长才有资格贴红牌', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_5s_quiz',
    explanation: '红牌作战要闭环：贴牌 → 登记 → 限期处理 → 复核。红牌不是垃圾标签，而是「待处置清单」。',
    correctText: '答对了！红牌要登记、限期、闭环处理。',
    wrongText: '再想想：贴了红牌却没人处理，会变成新的浪费。',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 23, radius: 20 },
    shadow: cardShadow,
  });

  const findTimer = timer({
    id: 'lean-5s-find-timer', name: '红牌作战 60 秒倒计时', x: 960, y: 688, width: 300, height: 150,
    mode: 'countdown', duration: 60, autoStart: true, showControls: true, finishedText: '时间到！点「重新开始」再挑战',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.orange, fontSize: 40, radius: 20 },
    shadow: cardShadow,
  });

  const hintBtn = ghostBtn({ id: 'lean-5s-find-hint-btn', name: '查看检查点提示按钮', label: '查看检查点提示', x: 960, y: 852, width: 220, height: 48, icon: 'help', iconPosition: 'left', fontSize: 18 });
  interact(hintBtn, 'click', [act.audio('lean-audio-click', false), act.toggle('lean-5s-find-hint', 'rise')]);
  clickPop(hintBtn);

  const hintCard = group(
    [
      shape('roundRect', { id: 'lean-5s-find-hint-bg', name: '检查点提示底板', x: 0, y: 0, width: 610, height: 212, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-5s-find-hint-icon', name: '检查点提示图标', x: 20, y: 18, width: 40, height: 40, icon: 'lightbulb', color: C.teal, strokeWidth: 2.2 }),
      t({ id: 'lean-5s-find-hint-title', name: '检查点提示标题', x: 72, y: 16, width: 500, height: 40, text: '六个问题点提示', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-5s-find-hint-body', name: '检查点提示正文', x: 22, y: 66, width: 566, height: 132, text: '看纸箱是否占道（A）、工具是否乱放（B）、地面油污（C）、灭火器被纸箱挡住（D）、电线横穿通道（E）、标识牌歪斜（F）；工具架定位整齐（G）与通道畅通（H）是合格点。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'lean-5s-find-hint', name: '检查点提示卡（初始隐藏）', x: 1200, y: 688, width: 610, height: 212, visible: false },
  );

  const { prev, next } = navRow('lean-5s-find', '5S 审核与目视化', 'lean-5s-audit', 360);
  const footer = pageFooter('lean-5s-find-footer', 8, '闯关 02 · 红牌作战 · 60 秒限时找茬 + 红牌处理快问');

  add(
    p, kicker, num, title, sub, auditImage, ...spotButtons, readout, resetBtn, findHint,
    okBanner, alertBanner, confetti, redTagQuiz, findTimer, hintBtn, hintCard, prev, next, footer,
  );

  // 问题点：贴红牌 → 隐藏按钮 → 计数 +1 → 集满 6 处过关
  spots.forEach((spot, i) => {
    const button = spotButtons[i];
    if (spot.problem) {
      interact(button, 'click', [
        act.audio('lean-audio-click', false),
        act.hide(button.id, 'pop'),
        act.addVar('lean_5s_found', '1'),
        act.branch(when('lean_5s_found', 'eq', '6'), [
          act.hide('lean-5s-find-alert', 'fade'),
          act.show('lean-5s-find-ok', 'pop'),
          act.show('lean-5s-find-confetti', 'none'),
          act.audio('lean-audio-success', false),
        ], []),
      ]);
    } else {
      interact(button, 'click', [
        act.audio('lean-audio-alert', false),
        act.show('lean-5s-find-alert', 'pop'),
        act.wait(1800),
        act.hide('lean-5s-find-alert', 'fade'),
      ]);
    }
    clickPop(button, 260);
  });

  interact(p, 'pageEnter', [
    act.setVar('lean_5s_found', '0'),
    act.hide('lean-5s-find-ok', 'none'),
    act.hide('lean-5s-find-alert', 'none'),
    act.hide('lean-5s-find-confetti', 'none'),
    act.hide('lean-5s-find-hint', 'none'),
  ]);
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [auditImage, 'zoomIn', 0, 620],
    [redTagQuiz, 'slideInRight', 0, 620],
    ...spotButtons.map((b, i) => [b, 'zoomIn', 180 + i * 40, 420] as [SceneNode, string, number, number]),
    [readout, 'fadeIn', 300, 460],
    [resetBtn, 'zoomIn', 340, 440],
    [findHint, 'fadeIn', 380, 440],
    [findTimer, 'zoomIn', 420, 480],
    [hintBtn, 'riseIn', 480, 440],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '进入第 2 章闯关「红牌作战」。限时 60 秒，车间图上标着 A–H 八个检查点：先看纸箱有没有占道（A）、工具用完有没有归位（B）、地面有没有油污（C）、灭火器有没有被纸箱挡住（D）、电线是否横穿通道（E）、标识牌是否歪斜（F）——这 6 处需要贴红牌；而工具架的形迹管理整齐（G）和通道畅通（H）是合格点，不要误点。每贴对一张红牌，下方「已贴红牌 x / 6」会加一，点错合格点会弹出提醒。集满 6 张会弹出通关横幅并撒彩带。完成后请学生回答右边的快问：红牌贴上后要登记并限期处置，形成「贴牌 → 登记 → 限期处理 → 复核」的闭环；想不起来可以点「查看检查点提示」。',
    goal: '在限时情境中快速识别 5S 问题点，并说清红牌作战的闭环处理方法。',
    points: [
      '问题点：A 纸箱占道、B 工具乱放、C 地面油污、D 灭火器被挡、E 电线横穿通道、F 标识牌歪斜。',
      '合格点：G 工具架形迹管理整齐、H 通道畅通，不需要贴红牌。',
      '红牌作战要闭环：贴牌 → 登记 → 限期处置 → 复核。',
      '倒计时 60 秒；点「重新开始」会清空计数、恢复全部检查点并重置计时。',
    ],
    question: '为什么红牌作战要「限期处理」而不是贴完就算？',
    answer: '贴红牌只是把不要物识别出来；不登记、不限期处理，不要物仍占着空间，问题没有解决。限期和复核才能形成闭环，真正释放现场空间。',
    operation: '点击 A–H 圆形检查点贴红牌（点错会提示）；点「查看检查点提示」切换提示卡；点「重新开始」清空计数并重置页面；点击右侧快问作答；按 F 切换全屏。',
    board: '红牌流程：发现不要物 → 贴红牌 → 登记清单 → 限期处置 → 复核销项',
    transition: '闯关通过！把 5S 变成长期习惯，还需要审核表、三定和目视化——下一页继续。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 5S 审核与目视化

function buildAuditPage(): Page {
  const p = page('lean-5s-audit', '闯关 03 · 5S 审核与目视化', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-audit', 9,
    '第 02 章 · 闯关 03 · 5S 审核 · 目视化',
    '5S 审核与目视化：让好习惯留下来',
    '拖动审核得分滑块给现场评级，完成「三定」填空，再打开定点摄影与目视化看板两张翻转卡。',
  );

  const scoreTable = table({
    id: 'lean-audit-table', name: '5S 现场审核评分表', x: 120, y: 268, width: 860, height: 336,
    columns: ['审核项', '审核要点', '分值', '本次得分'],
    rows: [
      ['整理（20 分）', '区分要与不要，红牌限期处理', '20', '16'],
      ['整顿（20 分）', '三定落实，30 秒取放', '20', '15'],
      ['清扫（20 分）', '清扫即点检，异常源闭环', '20', '14'],
      ['清洁（20 分）', '标准与目视化，每日自检', '20', '13'],
      ['素养（20 分）', '按标准做事，主动改善', '20', '12'],
    ],
    columnWeights: [1.05, 1.85, 0.55, 0.72],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F1F7F4',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 16.5, headerFontSize: 17,
      paddingX: 14, rowHeight: 56, headerHeight: 46, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });
  const scoreCaption = t({
    id: 'lean-audit-caption', name: '审核得分小结', x: 120, y: 616, width: 860, height: 32,
    text: '合计 70 分 · 3 级（合格）：整理整顿基本到位，清扫与清洁待加强。',
    style: { fontSize: 18, fontWeight: 600, color: C.ink3, valign: 'middle', wrap: false },
  });

  const scoreSlider = slider({
    id: 'lean-audit-slider', name: '现场 5S 自评得分滑块', x: 120, y: 654, width: 860, height: 108,
    label: '现场 5S 自评得分', min: 0, max: 100, step: 5, value: 70, unit: ' 分', decimals: 0,
    showValue: true, variableName: 'lean_audit_score', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.orange, thumbColor: C.ink, textColor: C.ink, fontSize: 20,
  });
  const gradeText = t({
    id: 'lean-audit-grade', name: '5S 等级动态解读', x: 120, y: 770, width: 860, height: 120,
    text: '当前自评得分：{{lean_audit_score}} 分\n等级：{{lean_audit_score >= 90 ? \'5 级 · 标杆现场：标准内化为习惯，可复制推广\' : lean_audit_score >= 75 ? \'4 级 · 良好：标准已建立，需强化点检与素养\' : lean_audit_score >= 60 ? \'3 级 · 合格：整理整顿基本到位，清扫与清洁待加强\' : \'2 级 · 待改善：先做整理与红牌作战\'}}',
    background: { type: 'solid', color: C.ink }, radius: 20, padding: 14,
    style: { fontSize: 22, fontWeight: 600, color: C.onDark, lineHeight: 1.7, valign: 'middle', wrap: true },
  });

  const sandingBlank = fillBlank({
    id: 'lean-audit-blank', name: '三定原则填空题', x: 1010, y: 268, width: 800, height: 380,
    prefix: '练习 · 三定原则',
    question: '整顿要落实「三定」：____（放在哪里）、定容（用什么容器）、____（放多少）。',
    blanks: [
      { id: 'lean-audit-blank-1', label: '第 1 空 · 三定之一（管位置）', placeholder: '如：定点', answers: ['定点', '定位'], width: 150 },
      { id: 'lean-audit-blank-2', label: '第 2 空 · 三定之一（管数量）', placeholder: '如：定量', answers: ['定量'], width: 150 },
    ],
    explanation: '三定＝定点、定容、定量；再配合形迹管理、颜色编码与地面划线，实现 30 秒取放。',
    correctText: '两空全对！三定＝定点、定容、定量。',
    wrongText: '再想想：第一空管位置，第二空管数量。',
    variableName: 'lean_audit_blank',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, inputBg: '#F1F7F4', inputBorder: C.line, focusColor: C.orange, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const flipPhoto = flip({
    id: 'lean-audit-flip-photo', name: '翻转卡 · 定点摄影', x: 1010, y: 668, width: 385, height: 232,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '定点摄影怎么用？', body: '同一位置、同一角度，定期拍照对比。点击翻面看它的作用。', background: C.ink, color: C.onDark, accent: C.orange },
    back: { title: '看得见的差距', body: '改善前后照片贴在对比看板上，用「看得见的差距」推动持续改善，也用来固化新标准。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipBoard = flip({
    id: 'lean-audit-flip-board', name: '翻转卡 · 目视化看板', x: 1425, y: 668, width: 385, height: 232,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '线旁看板要看什么？', body: '站到线边，哪些信息能让你一眼判断正常还是异常？', background: C.orange, color: '#241204', accent: C.ink },
    back: { title: '让异常一眼可见', body: '节拍、计划 vs 实际、质量、安灯与 5S 得分；任何人走到线边都能判断正常还是异常。', background: C.ink2, color: C.onDark, accent: C.mint },
  });

  const { prev, next } = navRow('lean-audit', '第 03 章 · 价值流与节拍', 'lean-ch03', 400);
  const footer = pageFooter('lean-audit-footer', 9, '闯关 03 · 5S 审核与目视化 · 三定原则 · 定点摄影与目视化看板');

  add(
    p, kicker, num, title, sub, scoreTable, scoreCaption, scoreSlider, gradeText,
    sandingBlank, flipPhoto, flipBoard, prev, next, footer,
  );

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [scoreTable, 'slideInLeft', 0, 600],
    [sandingBlank, 'slideInRight', 0, 620],
    [scoreCaption, 'fadeIn', 180, 440],
    [scoreSlider, 'riseIn', 240, 520],
    [gradeText, 'riseIn', 300, 520],
    [flipPhoto, 'card-flip', 360, 600],
    [flipBoard, 'card-flip', 420, 600],
    [prev, 'riseIn', 660, 440],
    [next, 'zoomIn', 700, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  interact(p, 'pageEnter', [act.setVar('lean_audit_score', '70')]);
  interact(p, 'keyDown', [act.setVar('lean_audit_score', '70'), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '5S 做得好不好，要靠审核和目视化留下来。先看左上角的审核评分表：整理 16、整顿 15、清扫 14、清洁 13、素养 12，合计 70 分，属于 3 级「合格」——整理整顿基本到位，但清扫点检与素养还要加强。接着请学生拖动下方的自评得分滑块，观察等级从 2 级到 5 级的变化：低于 60 分要先做整理与红牌作战，60 分以上合格，75 分以上良好，90 分以上才是标杆现场。右侧填空题检验「三定」：定点、定容、定量。最后翻开两张卡：定点摄影用同一角度拍改善前后对比；线旁看板显示节拍、计划与实际、质量、安灯和 5S 得分，让异常一眼可见。',
    goal: '会用 5S 审核评分表与等级标准评估现场，记住「三定」原则与定点摄影、目视化看板的作用。',
    points: [
      '5S 审核五维各 20 分：整理、整顿、清扫、清洁、素养；合计 70 分为 3 级合格。',
      '等级标准：< 60 待改善、60 合格、75 良好、90 以上标杆现场。',
      '三定＝定点（位置）、定容（容器）、定量（数量），配合形迹管理与划线。',
      '定点摄影看改善前后；目视化看板让异常一眼可见。',
    ],
    question: '5S 审核分数很高，但现场问题还是反复出现，可能缺了什么？',
    answer: '可能缺少「清洁」阶段的标准化与每日自检，以及「素养」阶段的习惯养成；审核只是手段，关键是标准固化与全员参与。',
    operation: '拖动「现场 5S 自评得分」滑块查看等级变化；在右侧填空卡填入「三定」的两项；点击两张翻转卡看定点摄影与目视化看板；按 R 恢复 70 分并重置，按 F 全屏。',
    board: '审核四步：看现场 → 对照标准打分 → 记录问题与责任区 → 限期整改并复核',
    transition: '5S 让现场会说话，接下来我们拉远镜头，用价值流图看清从订单到交付的整条链路。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 第 03 章 · 价值流与节拍（章节）

function buildChapter3Page(): Page {
  const p = page('lean-ch03', '第 03 章 · 价值流与节拍（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch03-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });
  const glowB = shape('ellipse', { id: 'lean-ch03-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.tealBright, opacity: 0.08 } });

  const { kicker, num, title, sub } = header(
    'lean-ch03', 10,
    'CHAPTER 03 / 07 · 价值流与节拍',
    '价值流与节拍：先看清，再算准',
    '本章 4 页 · 约 8 分钟 · 价值流图 VSM、节拍时间实验室、产线平衡闯关',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch03-big', name: '章节大号数字 03', x: 118, y: 132, width: 190, height: 150,
    text: '03', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.orange, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-ch03-card-1', iconName: 'chartLine', tone: C.orange, tag: '第 11 页', title: '价值流图 VSM', desc: '把物料流、信息流与时间线画在一张图上，找到真正增值的那一小段与隐藏的等待。' },
    { id: 'lean-ch03-card-2', iconName: 'clock', tone: C.mint, tag: '第 12 页', title: '节拍时间 Takt', desc: '节拍 = 可用工作时间 ÷ 客户需求；拖动滑块算一算，验证 50 秒瓶颈能否满足需求。' },
    { id: 'lean-ch03-card-3', iconName: 'target', tone: C.orangeBright, tag: '第 13 页', title: '产线平衡闯关', desc: '给瓶颈工序配人，看平衡率怎么变、瓶颈转移去哪里——不是人越多越好。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '章节预告卡底板', x: 0, y: 0, width: 540, height: 226, radius: 26, fill: { type: 'linear', color: '#15423D', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '章节预告图标', x: 26, y: 24, width: 56, height: 56, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-tag`, name: '章节预告页码', x: 360, y: 34, width: 152, height: 34, text: spec.tag, style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-title`, name: '章节预告标题', x: 28, y: 102, width: 480, height: 44, text: spec.title, style: { fontSize: 27, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-desc`, name: '章节预告说明', x: 28, y: 150, width: 486, height: 66, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `章节预告 · ${spec.title}`, x: 120 + i * 560, y: 330, width: 540, height: 226 },
  ));

  const flowBanner = group(
    [
      shape('roundRect', { id: 'lean-ch03-banner-bg', name: '本章主线底板', x: 0, y: 0, width: 1680, height: 108, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: C.orange, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch03-banner-icon', name: '本章主线图标', x: 26, y: 30, width: 48, height: 48, icon: 'layers', color: C.orangeBright, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-ch03-banner-text', name: '本章主线文字', x: 96, y: 0, width: 1560, height: 108, text: '本章主线：先看清（价值流图）→ 再算准（节拍时间）→ 再配平（产线平衡）→ 最后让价值流动起来', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-ch03-banner', name: '本章主线横幅', x: 120, y: 588, width: 1680, height: 108 },
  );

  const ch3Progress = progress({
    id: 'lean-ch03-progress', name: '课程进度条', x: 120, y: 736, width: 900, height: 32,
    value: 43, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch03-progress-cap', name: '课程进度说明', x: 120, y: 780, width: 1020, height: 44,
    text: '课程进度：第 3 / 7 章（约 43%）。价值流图告诉我们「浪费在哪」，节拍与平衡告诉我们「节奏该多快」。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch03', '画出价值流', 'lean-vsm', 360, { dark: true });
  const footer = pageFooter('lean-ch03-footer', 10, 'CHAPTER 03 · 价值流与节拍 · VSM · Takt · Line Balancing', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...cards, flowBanner, ch3Progress, progressCap, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...cards.map((card, i) => [card, 'riseIn', 180 + i * 90, 540] as [SceneNode, string, number, number]),
    [flowBanner, 'slideInLeft', 420, 560],
    [ch3Progress, 'fadeIn', 520, 460],
    [progressCap, 'fadeIn', 560, 460],
    [prev, 'riseIn', 720, 440],
    [next, 'zoomIn', 760, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入第 3 章「价值流与节拍」。前两章我们认识了浪费和 5S，这一章要把镜头拉远：用价值流图（VSM）看清从客户下单到交付的全过程——物料流、信息流和时间线，找出真正增值的那一小段；再用节拍时间（Takt Time）把客户需求翻译成生产节奏；最后用产线平衡把各道工序的节奏配齐。请学生看三张预告卡：第 11 页画价值流图，第 12 页做节拍实验室，第 13 页挑战产线平衡。本章主线一句话：先看清、再算准、再配平、最后让价值流动起来。',
    goal: '建立「价值流 → 节拍 → 平衡」的分析链条，知道本章将用哪些工具与互动来掌握它们。',
    points: [
      '价值流图 VSM：画出物料流、信息流与时间线，识别增值与非增值活动。',
      '节拍时间 Takt：可用工作时间 ÷ 客户需求，是生产的节奏基准。',
      '产线平衡：识别瓶颈工序，计算平衡率并合理配置人力。',
      '本章主线：先看清 → 再算准 → 再配平 → 让价值流动。',
    ],
    question: '为什么说「交付周期长」未必是工人不努力，而可能是流程在等待？',
    answer: '订单走完整个流程往往要几天，而真正加工的时间只有几十秒；大量时间花在排队、等待、搬运与返工上。价值流图就是用来把等待找出来的。',
    operation: '点击三张预告卡了解各页内容；点击「继续：画出价值流」或按 → 进入第 11 页；按 F 切换全屏。',
    board: 'VSM 三看：看物料流、看信息流、看时间线（交付周期 vs 增值时间）',
    transition: '先拿起第一件工具：价值流图，把整条链路画出来。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 价值流图 VSM

function buildVsmPage(): Page {
  const p = page('lean-vsm', '价值流图 VSM：画出从订单到交付的每一道工序', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-vsm', 11,
    '第 03 章 · 价值流图 VSM',
    '价值流图：画出从订单到交付的每一道工序',
    'VSM 把物料流、信息流与时间线画在一张图上，帮我们找到真正增值的那一小段，以及藏在等待里的巨大浪费。',
  );

  const vsmImage = img({
    id: 'lean-vsm-img', name: '价值流图 VSM 当前状态示意图', x: 120, y: 268, width: 800, height: 440,
    assetId: 'lean-asset-vsm', fit: 'contain', radius: 22,
    alt: '价值流图当前状态：供应商钢板经冲压 38 秒、焊接 44 秒、装配 50 秒三道工序交付客户，中间有在制品库存；交付周期 2.4 天，增值时间 52 秒，增值比约 0.025%',
    shadow: cardShadow,
  });
  const hsCustomer = hotspot({
    id: 'lean-vsm-hs-customer', name: '热点 · 客户需求', x: 808, y: 388, width: 44, height: 44,
    label: '客户需求 540 件/班', labelColor: C.dangerInk, labelPosition: 'left', color: C.orangeDeep, pulse: true, tipWidth: 320,
    tip: '客户每班需求 540 件、可用时间 27,000 秒 → 节拍 50 秒/件。价值流图永远从客户需求开始画。',
  });
  const hsBottleneck = hotspot({
    id: 'lean-vsm-hs-bottleneck', name: '热点 · 瓶颈工序', x: 767, y: 471, width: 44, height: 44,
    label: '瓶颈工序 50 秒', labelColor: C.orangeInk, labelPosition: 'bottom', color: C.orange, pulse: true, tipWidth: 320,
    tip: '装配工序周期 50 秒，正好等于节拍 50 秒，是整条价值流的瓶颈；它一慢，全线都要等。',
  });
  const hsWip = hotspot({
    id: 'lean-vsm-hs-wip', name: '热点 · 在制品库存', x: 632, y: 472, width: 44, height: 44,
    label: '在制品 WIP 80 件', labelColor: C.orangeInk, labelPosition: 'top', color: C.gold, pulse: true, tipWidth: 320,
    tip: '三角代表工序之间的在制品库存（WIP 80 件）。库存不是资产，而是等待、搬运与资金占用。',
  });
  const hsTimeline = hotspot({
    id: 'lean-vsm-hs-timeline', name: '热点 · 增值比', x: 498, y: 646, width: 44, height: 44,
    label: '增值比 ≈ 0.025%', labelColor: C.ink, labelPosition: 'right', color: C.teal, pulse: true, tipWidth: 320,
    tip: '交付周期 2.4 天 = 207,360 秒，而增值加工只有 52 秒，增值比约 0.025%——大部分时间都在等待。',
  });

  const flipActivities = flip({
    id: 'lean-vsm-flip-act', name: '翻转卡 · 三种活动', x: 120, y: 724, width: 388, height: 176,
    radius: 20, titleSize: 20, bodySize: 14.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: 'VSM 把活动分成哪三类？', body: '点击翻面看答案。', background: C.ink, color: C.onDark, accent: C.orange },
    back: { title: 'VA / NNVA / NVA', body: '增值（VA）：客户愿付费；必要非增值（NNVA）：如法规检验；非增值（NVA）：等待、搬运、返工。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipRatio = flip({
    id: 'lean-vsm-flip-ratio', name: '翻转卡 · 增值比', x: 528, y: 724, width: 392, height: 176,
    radius: 20, titleSize: 20, bodySize: 14.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '增值比怎么算？', body: '为什么它通常小于 1%？点击翻面看公式。', background: C.orange, color: '#241204', accent: C.ink },
    back: { title: '增值时间 ÷ 交付周期', body: '52 秒 ÷ 207,360 秒 ≈ 0.025%；改善方向是压缩等待与搬运，让增值流动起来。', background: C.ink2, color: C.onDark, accent: C.mint },
  });

  const vsmQuiz = quiz({
    id: 'lean-vsm-quiz', name: '增值比计算题', x: 960, y: 268, width: 850, height: 400,
    prefix: '随堂练习 · 增值比',
    question: '某产品交付周期 2.4 天（207,360 秒），增值时间只有 52 秒，增值比约为多少？',
    options: [
      { id: 'lean-vsm-opt-a', text: '0.025%（约 0.03%）', correct: true },
      { id: 'lean-vsm-opt-b', text: '2.5%', correct: false },
      { id: 'lean-vsm-opt-c', text: '25%', correct: false },
      { id: 'lean-vsm-opt-d', text: '52%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_vsm_quiz',
    explanation: '增值比 = 增值时间 ÷ 交付周期 = 52 ÷ 207,360 ≈ 0.025%。价值流图常用来揭示「大部分时间都在等待」。',
    correctText: '算对了！增值比 = 52 ÷ 207,360 ≈ 0.025%。',
    wrongText: '注意单位统一：先把 2.4 天换算成 207,360 秒，再算 52 ÷ 207,360。',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const statusTable = table({
    id: 'lean-vsm-table', name: '当前状态与未来目标对比表', x: 960, y: 686, width: 850, height: 204,
    columns: ['指标', '当前状态', '未来目标'],
    rows: [
      ['交付周期', '2.4 天', '0.9 天'],
      ['在制品 WIP', '320 件', '90 件'],
      ['一次合格率 FPY', '96.8%', '99.2%'],
    ],
    columnWeights: [1.15, 1, 1],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F1F7F4',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 17, headerFontSize: 17,
      paddingX: 16, rowHeight: 52, headerHeight: 44, radius: 18, align: 'center',
    },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-vsm', '节拍时间实验室', 'lean-takt', 360);
  const footer = pageFooter('lean-vsm-footer', 11, '价值流图 VSM · 物料流 · 信息流 · 时间线');

  add(p, kicker, num, title, sub, vsmImage, hsCustomer, hsBottleneck, hsWip, hsTimeline, flipActivities, flipRatio, vsmQuiz, statusTable, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [vsmImage, 'zoomIn', 0, 620],
    [vsmQuiz, 'slideInRight', 0, 620],
    [hsCustomer, 'zoomIn', 240, 460],
    [hsBottleneck, 'zoomIn', 290, 460],
    [hsWip, 'zoomIn', 340, 460],
    [hsTimeline, 'zoomIn', 390, 460],
    [statusTable, 'riseIn', 400, 560],
    [flipActivities, 'card-flip', 460, 600],
    [flipRatio, 'card-flip', 520, 600],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '价值流图（VSM）是精益的「地图」。请看左侧当前状态图：供应商的钢板进入厂内，经过冲压（38 秒）、焊接（44 秒）、装配（50 秒）三道工序交付给客户，中间有在制品库存（WIP 120 件、80 件）。重点看底部时间线：客户需求每班 540 件、可用 27,000 秒，节拍是 50 秒；整条价值流的交付周期 2.4 天，而真正增值的加工时间只有 52 秒（三道工序周期合计 132 秒，其中只有 52 秒真正改变产品价值，其余是装夹、搬运、检验等非增值动作），增值比约 0.025%——也就是说 99.97% 的时间产品都在等。请学生依次点击四个热点：客户需求、瓶颈工序、在制品库存、增值比。右下对比表给出未来目标：交付周期 2.4 天 → 0.9 天、WIP 320 → 90 件、一次合格率 96.8% → 99.2%。别忘了完成右上的增值比计算题：52 ÷ 207,360 ≈ 0.025%。',
    goal: '能读懂价值流图的物料流、信息流与时间线，会计算增值比，并说出 VSM 揭示的核心问题。',
    points: [
      'VSM 三要素：物料流（实线）、信息流（虚线）、时间线（交付周期 vs 增值时间）。',
      '增值比 = 增值时间 ÷ 交付周期 = 52 ÷ 207,360 ≈ 0.025%。',
      '活动分三类：增值 VA、必要非增值 NNVA、非增值 NVA（等待、搬运、返工）。',
      '未来状态目标：压缩交付周期与在制品，提高一次合格率。',
    ],
    question: '看了这张价值流图，最先该改善的是什么？',
    answer: '先看瓶颈与最大等待段：装配 50 秒刚好等于节拍，属于瓶颈；两道工序之间还有 120 件与 80 件在制品，说明流程靠批量推着走。优先减少等待与在制品，再改善瓶颈。',
    operation: '点击图上的 4 个热点查看客户需求、瓶颈工序、在制品与增值比；点击两张翻转卡看三种活动与增值比公式；完成右上计算题；按 R 复位翻卡，按 F 全屏。',
    board: 'VSM 画法：客户 → 信息流 → 工序框（周期时间）→ 库存三角 → 时间线（交付周期 / 增值时间）',
    transition: '看清了 99.97% 的时间都在等待，接下来算一算：生产节奏到底该多快？',
  });
  return p;
}

// ---------------------------------------------------------------- 12 节拍时间实验室

function buildTaktPage(): Page {
  const p = page('lean-takt', '闯关 04 · 节拍时间实验室', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-takt', 12,
    '第 03 章 · 闯关 04 · 节拍实验室 TAKT LAB',
    '节拍时间实验室：客户需求决定生产节奏',
    '拖动需求滑块，观察节拍时间如何变化；再点「检验方案」看 50 秒的瓶颈工序能否跟上客户节奏。',
  );

  const formulaCard = group(
    [
      shape('roundRect', { id: 'lean-takt-formula-bg', name: '节拍公式底板', x: 0, y: 0, width: 760, height: 150, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'lean-takt-formula-icon', name: '节拍公式图标', x: 24, y: 22, width: 46, height: 46, icon: 'clock', color: C.orangeDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.orangeSoft }, radius: 14 }),
      t({ id: 'lean-takt-formula-title', name: '节拍公式标题', x: 84, y: 20, width: 400, height: 40, text: '节拍时间公式 Takt Time', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-takt-formula-body', name: '节拍公式正文', x: 26, y: 74, width: 710, height: 64, text: '节拍时间 = 可用工作时间 ÷ 客户需求量\n可用工作时间：450 分钟 = 27,000 秒（已扣除休息与保养）', style: { fontSize: 19, fontWeight: 600, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'lean-takt-formula', name: '节拍时间公式卡片', x: 120, y: 268, width: 760, height: 150 },
  );

  const demandSlider = slider({
    id: 'lean-takt-slider', name: '每班客户需求量滑块', x: 120, y: 436, width: 760, height: 108,
    label: '每班客户需求量', min: 300, max: 900, step: 30, value: 540, unit: ' 件', decimals: 0,
    showValue: true, variableName: 'lean_takt_demand', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.orange, thumbColor: C.ink, textColor: C.ink, fontSize: 20,
  });
  const taktResult = t({
    id: 'lean-takt-result', name: '节拍时间动态结果', x: 120, y: 554, width: 760, height: 100,
    text: '当前节拍时间 = 27,000 ÷ {{lean_takt_demand}} = {{round(27000 / lean_takt_demand, 1)}} 秒/件',
    background: { type: 'solid', color: C.ink }, radius: 20, padding: 6,
    style: { fontSize: 32, fontWeight: 800, color: C.orangeBright, align: 'center', valign: 'middle', wrap: false },
  });
  const checkBtn = accentBtn({ id: 'lean-takt-check', name: '检验节拍方案按钮', label: '检验方案：能满足需求吗', x: 120, y: 672, width: 390, height: 58, icon: 'search', iconPosition: 'left', fontSize: 21 });
  const resetBtn = ghostBtn({ id: 'lean-takt-reset', name: '恢复默认需求按钮', label: '恢复 540 件', x: 530, y: 672, width: 220, height: 58, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_takt_demand', '540'),
    act.hide('lean-takt-out-ok', 'fade'),
    act.hide('lean-takt-out-bad', 'fade'),
    act.show('lean-takt-out-init', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  const outInit = group(
    [
      shape('roundRect', { id: 'lean-takt-out-init-bg', name: '节拍操作提示底板', x: 0, y: 0, width: 760, height: 146, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-takt-out-init-icon', name: '节拍操作提示图标', x: 22, y: 22, width: 42, height: 42, icon: 'info', color: C.teal, strokeWidth: 2.1 }),
      t({ id: 'lean-takt-out-init-text', name: '节拍操作提示文字', x: 80, y: 16, width: 656, height: 112, text: '操作提示：先拖动滑块调整客户需求量，再点击「检验方案」。判断规则：节拍时间 ≥ 瓶颈周期 50 秒，才能满足客户需求。', style: { fontSize: 19, fontWeight: 600, color: C.ink, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-takt-out-init', name: '节拍操作提示卡', x: 120, y: 748, width: 760, height: 146 },
  );
  const outOk = group(
    [
      shape('roundRect', { id: 'lean-takt-out-ok-bg', name: '满足需求结论底板', x: 0, y: 0, width: 760, height: 146, radius: 22, fill: { type: 'solid', color: C.okPale }, stroke: { color: C.okLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-takt-out-ok-icon', name: '满足需求结论图标', x: 22, y: 22, width: 42, height: 42, icon: 'check', color: C.ok, strokeWidth: 2.6 }),
      t({ id: 'lean-takt-out-ok-text', name: '满足需求结论文字', x: 80, y: 16, width: 656, height: 112, text: '可行：节拍 ≥ 50 秒，瓶颈工序 50 秒刚好跟上客户节奏。记住底线：每一道工序的周期时间都要 ≤ 节拍时间。', style: { fontSize: 19, fontWeight: 600, color: C.okDark, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-takt-out-ok', name: '节拍可行结论卡（初始隐藏）', x: 120, y: 748, width: 760, height: 146, visible: false },
  );
  const outBad = group(
    [
      shape('roundRect', { id: 'lean-takt-out-bad-bg', name: '超出节拍结论底板', x: 0, y: 0, width: 760, height: 146, radius: 22, fill: { type: 'solid', color: C.warnPale }, stroke: { color: C.warnLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-takt-out-bad-icon', name: '超出节拍结论图标', x: 22, y: 22, width: 42, height: 42, icon: 'warning', color: C.warn, strokeWidth: 2.1 }),
      t({ id: 'lean-takt-out-bad-text', name: '超出节拍结论文字', x: 80, y: 16, width: 656, height: 112, text: '不可行：节拍 < 50 秒，瓶颈工序超出客户节奏！改善方向：拆分工序、加人、缩短换模或用 SMED 与 TPM 提高设备效率。', style: { fontSize: 19, fontWeight: 600, color: C.warnInk, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-takt-out-bad', name: '节拍不可行结论卡（初始隐藏）', x: 120, y: 748, width: 760, height: 146, visible: false },
  );

  interact(checkBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.branch(
      when('lean_takt_demand', 'lte', '540'),
      [
        act.hide('lean-takt-out-init', 'fade'),
        act.hide('lean-takt-out-bad', 'fade'),
        act.show('lean-takt-out-ok', 'pop'),
        act.audio('lean-audio-success', false),
      ],
      [
        act.hide('lean-takt-out-init', 'fade'),
        act.hide('lean-takt-out-ok', 'fade'),
        act.show('lean-takt-out-bad', 'pop'),
        act.audio('lean-audio-alert', false),
      ],
    ),
  ]);
  clickPop(checkBtn);

  const cycleChart = chart({
    id: 'lean-takt-chart', name: '五道工序周期时间柱状图', x: 920, y: 268, width: 890, height: 270,
    chartType: 'bar', title: '瓶颈在哪里？五道工序周期时间（秒 / 件）',
    categories: ['下料', '冲压', '焊接', '装配', '检测'],
    series: [{ name: '周期时间', values: [30, 42, 50, 36, 34], color: C.orange }],
    options: {
      palette: [C.orange, C.teal, C.gold, C.mint], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 70, smooth: false, pointRadius: 4, valuePrefix: '', valueSuffix: ' 秒',
      fontSize: 15, titleSize: 20, titleColor: C.ink, textColor: '#4A625C', axisColor: '#B7CFC6', gridColor: '#E0ECE7',
      barRadius: 8, background: C.card, radius: 20, padding: 18, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const taktQuiz = quiz({
    id: 'lean-takt-quiz', name: '节拍时间计算题', x: 920, y: 552, width: 890, height: 348,
    prefix: '随堂练习 · 节拍计算',
    question: '某装配线每班可用 8 小时（28,800 秒），客户每班需求 480 件，节拍时间是多少？',
    options: [
      { id: 'lean-takt-opt-a', text: '60 秒 / 件', correct: true },
      { id: 'lean-takt-opt-b', text: '48 秒 / 件', correct: false },
      { id: 'lean-takt-opt-c', text: '30 秒 / 件', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_takt_quiz',
    explanation: '节拍时间 = 可用工作时间 ÷ 客户需求量 = 28,800 ÷ 480 = 60 秒/件；任何周期时间超过 60 秒的工序都会成为瓶颈。',
    correctText: '算对了！28,800 ÷ 480 = 60 秒/件。',
    wrongText: '再算一次：28,800 秒 ÷ 480 件 = 每件多少秒？',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-takt', '产线平衡闯关', 'lean-balance', 340);
  const footer = pageFooter('lean-takt-footer', 12, '闯关 04 · 节拍时间实验室 · Takt Time = 可用工作时间 ÷ 客户需求量');

  add(p, kicker, num, title, sub, formulaCard, demandSlider, taktResult, checkBtn, resetBtn, outInit, outOk, outBad, cycleChart, taktQuiz, prev, next, footer);

  interact(p, 'pageEnter', [
    act.setVar('lean_takt_demand', '540'),
    act.show('lean-takt-out-init', 'none'),
    act.hide('lean-takt-out-ok', 'none'),
    act.hide('lean-takt-out-bad', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('lean_takt_demand', '540'), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [formulaCard, 'riseIn', 0, 560],
    [demandSlider, 'riseIn', 0, 560],
    [taktResult, 'zoomIn', 180, 500],
    [cycleChart, 'chartReveal', 200, 1000],
    [taktQuiz, 'slideInRight', 240, 600],
    [checkBtn, 'zoomIn', 300, 460],
    [resetBtn, 'zoomIn', 340, 460],
    [outInit, 'fadeIn', 400, 500],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '节拍时间（Takt Time）是用客户需求来定生产节奏：节拍 = 可用工作时间 ÷ 客户需求量。左侧公式卡说明本班可用 450 分钟，也就是 27,000 秒；拖动「每班客户需求量」滑块，下方会实时算出节拍：需求 540 件时，27,000 ÷ 540 = 50 秒/件；如果客户需求增加到 600 件，节拍就缩短到 45 秒，低于瓶颈工序的 50 秒。右侧柱状图显示五道工序的周期时间：下料 30、冲压 42、焊接 50、装配 36、检测 34 秒——焊接 50 秒是瓶颈（工序 3）。请学生把需求滑块调到 540 以下点击「检验方案」看可行结论，再调高到 570 以上看不可行结论。最后完成随堂练习：28,800 ÷ 480 = 60 秒/件。',
    goal: '掌握节拍时间公式与「周期时间 ≤ 节拍时间」的判断规则，能读懂瓶颈柱状图。',
    points: [
      '节拍时间 = 可用工作时间 ÷ 客户需求量（本例 27,000 秒 ÷ 540 件 = 50 秒/件）。',
      '客户需求越大，节拍越短；周期时间超过节拍的工序就是瓶颈。',
      '本线瓶颈是焊接 50 秒（工序 3）；需求 ≤ 540 件时刚好满足，超过就必须改善瓶颈。',
      '节拍与周期时间不是一回事：节拍由客户定，周期时间由工序能力定。',
    ],
    question: '如果客户需求从 540 件增加到 600 件，而瓶颈还是 50 秒，会发生什么？',
    answer: '节拍缩短到 45 秒，小于瓶颈周期 50 秒。即使全线满负荷，也只能产出 27,000 ÷ 50 = 540 件，无法满足 600 件需求，会出现交期延误或加班；必须改善瓶颈，例如拆分工序、加人、缩短换模或提高设备效率。',
    operation: '拖动「每班客户需求量」滑块观察节拍实时变化；点击「检验方案」按需求 ≤540 件与否给出可行 / 不可行结论卡；点击「恢复 540 件」或按 R 复位；完成右上随堂练习；按 F 全屏。',
    board: '节拍 = 可用时间 ÷ 客户需求　｜　周期时间 ≤ 节拍　｜　瓶颈 = 周期时间最长的工序',
    transition: '算出了节拍，接下来看五道工序怎么配人才能更平衡——进入产线平衡闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 产线平衡闯关

function buildBalancePage(): Page {
  const p = page('lean-balance', '闯关 05 · 产线平衡闯关：瓶颈工序配几个人', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-balance', 13,
    '第 03 章 · 闯关 05 · 产线平衡 LINE BALANCING',
    '产线平衡闯关：瓶颈工序该配几个人？',
    '五道工序的标准工时已给出；拖动滑块给瓶颈工序（工序 3 焊接）配人，看平衡率怎么变、瓶颈会转移到哪里。',
  );

  const cycleChart = chart({
    id: 'lean-balance-chart', name: '五道工序标准工时柱状图', x: 120, y: 268, width: 900, height: 300,
    chartType: 'bar', title: '五道工序标准工时（秒 / 件）',
    categories: ['工序 1 下料', '工序 2 冲压', '工序 3 焊接', '工序 4 装配', '工序 5 检测'],
    series: [{ name: '标准工时', values: [30, 42, 58, 36, 34], color: C.orange }],
    options: {
      palette: [C.orange, C.teal, C.gold, C.mint], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 70, smooth: false, pointRadius: 4, valuePrefix: '', valueSuffix: ' 秒',
      fontSize: 15, titleSize: 20, titleColor: C.ink, textColor: '#4A625C', axisColor: '#B7CFC6', gridColor: '#E0ECE7',
      barRadius: 8, background: C.card, radius: 20, padding: 18, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const peopleSlider = slider({
    id: 'lean-balance-slider', name: '工序 3 配人数量滑块', x: 1060, y: 276, width: 750, height: 108,
    label: '工序 3 焊接 · 配人数量', min: 1, max: 4, step: 1, value: 1, unit: ' 人', decimals: 0,
    showValue: true, variableName: 'lean_balance_people', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.teal, thumbColor: C.orange, textColor: C.ink, fontSize: 20,
  });
  const balanceText = t({
    id: 'lean-balance-readout', name: '产线平衡率动态文本', x: 1060, y: 396, width: 750, height: 130,
    text: '工序 3 有效周期 = 58 ÷ {{lean_balance_people}} → {{ceil(58 / lean_balance_people)}} 秒 · 瓶颈 = {{max(42, ceil(58 / lean_balance_people))}} 秒\n平衡率 = 各工序时间之和 ÷（瓶颈 × 5）× 100% = {{round((30 + 42 + ceil(58 / lean_balance_people) + 36 + 34) / (max(42, ceil(58 / lean_balance_people)) * 5) * 100, 1)}}%',
    background: { type: 'solid', color: C.ink }, radius: 20, padding: 12,
    style: { fontSize: 19.5, fontWeight: 700, color: C.onDark, lineHeight: 1.65, valign: 'middle', wrap: true },
  });
  const checkBtn = accentBtn({ id: 'lean-balance-check', name: '验证配人方案按钮', label: '验证配人方案', x: 1060, y: 540, width: 340, height: 56, icon: 'target', iconPosition: 'left', fontSize: 22 });
  const resetBtn = ghostBtn({ id: 'lean-balance-reset', name: '恢复 1 人按钮', label: '恢复 1 人', x: 1416, y: 540, width: 200, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_balance_people', '1'),
    act.hide('lean-balance-confetti', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  const outInit = group(
    [
      shape('roundRect', { id: 'lean-balance-out-init-bg', name: '配人操作提示底板', x: 0, y: 0, width: 750, height: 150, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-balance-out-init-text', name: '配人操作提示文字', x: 22, y: 14, width: 706, height: 122, text: '操作提示：拖动滑块选择工序 3 的配人数量，再点「验证配人方案」。目标：让瓶颈时间尽可能接近节拍，同时不浪费人力——不是人越多越好。', style: { fontSize: 19, fontWeight: 600, color: C.ink, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-balance-out-init', name: '配人操作提示卡', x: 1060, y: 614, width: 750, height: 150 },
  );
  const outOk = group(
    [
      shape('roundRect', { id: 'lean-balance-out-ok-bg', name: '最优配人结论底板', x: 0, y: 0, width: 750, height: 150, radius: 22, fill: { type: 'solid', color: C.okPale }, stroke: { color: C.okLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-balance-out-ok-text', name: '最优配人结论文字', x: 22, y: 14, width: 706, height: 122, text: '最优解！工序 3 配 2 人：有效周期 29 秒，瓶颈转移到工序 2（42 秒），平衡率约 81.4%。下一步该去改善工序 2 了。', style: { fontSize: 19, fontWeight: 700, color: C.okDark, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-balance-out-ok', name: '最优配人结论卡（初始隐藏）', x: 1060, y: 614, width: 750, height: 150, visible: false },
  );
  const outLow = group(
    [
      shape('roundRect', { id: 'lean-balance-out-low-bg', name: '瓶颈未改善结论底板', x: 0, y: 0, width: 750, height: 150, radius: 22, fill: { type: 'solid', color: C.warnPale }, stroke: { color: C.warnLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-balance-out-low-text', name: '瓶颈未改善结论文字', x: 22, y: 14, width: 706, height: 122, text: '工序 3 只配 1 人：瓶颈仍是 58 秒的焊接，平衡率约 69.0% 偏低。先给瓶颈工序加人或拆分工序，整线才能提速。', style: { fontSize: 19, fontWeight: 600, color: C.warnInk, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-balance-out-low', name: '瓶颈未改善结论卡（初始隐藏）', x: 1060, y: 614, width: 750, height: 150, visible: false },
  );
  const outWaste = group(
    [
      shape('roundRect', { id: 'lean-balance-out-waste-bg', name: '人力浪费结论底板', x: 0, y: 0, width: 750, height: 150, radius: 22, fill: { type: 'solid', color: C.dangerPale }, stroke: { color: C.dangerLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-balance-out-waste-text', name: '人力浪费结论文字', x: 22, y: 14, width: 706, height: 122, text: '人力增加了，平衡率却降到约 77.1%（3 人）或 74.8%（4 人）：多出的人工成了新的浪费！瓶颈已转移到工序 2，应去改善工序 2 而不是继续加人。', style: { fontSize: 19, fontWeight: 600, color: C.dangerInk, lineHeight: 1.55, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-balance-out-waste', name: '人力浪费结论卡（初始隐藏）', x: 1060, y: 614, width: 750, height: 150, visible: false },
  );

  const confetti = effect({
    id: 'lean-balance-confetti', name: '最优方案彩带', x: 1050, y: 260, width: 770, height: 520,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 36, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  interact(checkBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.branch(
      when('lean_balance_people', 'eq', '2'),
      [
        act.hide('lean-balance-out-init', 'fade'),
        act.hide('lean-balance-out-low', 'fade'),
        act.hide('lean-balance-out-waste', 'fade'),
        act.show('lean-balance-out-ok', 'pop'),
        act.show('lean-balance-confetti', 'none'),
        act.audio('lean-audio-success', false),
      ],
      [
        act.hide('lean-balance-confetti', 'none'),
        act.branch(
          when('lean_balance_people', 'eq', '1'),
          [
            act.hide('lean-balance-out-init', 'fade'),
            act.hide('lean-balance-out-ok', 'fade'),
            act.hide('lean-balance-out-waste', 'fade'),
            act.show('lean-balance-out-low', 'pop'),
            act.audio('lean-audio-alert', false),
          ],
          [
            act.hide('lean-balance-out-init', 'fade'),
            act.hide('lean-balance-out-ok', 'fade'),
            act.hide('lean-balance-out-low', 'fade'),
            act.show('lean-balance-out-waste', 'pop'),
            act.audio('lean-audio-alert', false),
          ],
        ),
      ],
    ),
  ]);
  clickPop(checkBtn);

  const balanceQuiz = quiz({
    id: 'lean-balance-quiz', name: '产线平衡率计算题', x: 120, y: 588, width: 900, height: 312,
    prefix: '随堂练习 · 平衡率计算',
    question: '某产线 4 道工序工时分别为 20、30、25、25 秒，产线平衡率是多少？',
    options: [
      { id: 'lean-balance-opt-a', text: '83.3%', correct: true },
      { id: 'lean-balance-opt-b', text: '90%', correct: false },
      { id: 'lean-balance-opt-c', text: '75%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_balance_quiz',
    explanation: '平衡率 = 各工序时间之和 ÷（瓶颈时间 × 工序数）× 100% = 100 ÷ (30 × 4) × 100% ≈ 83.3%。',
    correctText: '算对了！100 ÷ 120 ≈ 83.3%。',
    wrongText: '先找瓶颈 30 秒，再用（20+30+25+25）÷（30×4）× 100%。',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const note = group(
    [
      shape('roundRect', { id: 'lean-balance-note-bg', name: '平衡率小贴士底板', x: 0, y: 0, width: 750, height: 112, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'lean-balance-note-icon', name: '平衡率小贴士图标', x: 20, y: 26, width: 40, height: 40, icon: 'lightbulb', color: C.teal, strokeWidth: 2.2 }),
      t({ id: 'lean-balance-note-text', name: '平衡率小贴士文字', x: 74, y: 12, width: 656, height: 88, text: '平衡率 = 各工序时间之和 ÷（瓶颈时间 × 工序数）× 100%；瓶颈改善后瓶颈会转移，要持续找新的瓶颈。', style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-balance-note', name: '平衡率小贴士卡片', x: 1060, y: 782, width: 750, height: 112 },
  );

  const { prev, next } = navRow('lean-balance', '第 04 章 · 流动与拉动', 'lean-ch04', 400);
  const footer = pageFooter('lean-balance-footer', 13, '闯关 05 · 产线平衡闯关 · 瓶颈识别 · 平衡率计算 · 合理配人');

  add(p, kicker, num, title, sub, cycleChart, peopleSlider, balanceText, checkBtn, resetBtn, outInit, outOk, outLow, outWaste, confetti, balanceQuiz, note, prev, next, footer);

  interact(p, 'pageEnter', [
    act.setVar('lean_balance_people', '1'),
    act.show('lean-balance-out-init', 'none'),
    act.hide('lean-balance-out-ok', 'none'),
    act.hide('lean-balance-out-low', 'none'),
    act.hide('lean-balance-out-waste', 'none'),
    act.hide('lean-balance-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('lean_balance_people', '1'), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [cycleChart, 'chartReveal', 0, 980],
    [peopleSlider, 'riseIn', 0, 560],
    [balanceText, 'zoomIn', 180, 500],
    [balanceQuiz, 'slideInLeft', 220, 600],
    [checkBtn, 'zoomIn', 280, 460],
    [resetBtn, 'zoomIn', 320, 460],
    [outInit, 'fadeIn', 380, 500],
    [note, 'riseIn', 440, 520],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '产线平衡的核心是「找瓶颈、配资源、算平衡率」。左侧柱状图给出五道工序的标准工时：下料 30、冲压 42、焊接 58、装配 36、检测 34 秒，瓶颈显然是工序 3 焊接 58 秒。现在请学生拖动右侧滑块给工序 3 配人：配 1 人时有效周期 58 秒，平衡率 200 ÷ (58 × 5) ≈ 69%；配 2 人后有效周期降到 29 秒，瓶颈转移到工序 2（42 秒），平衡率 171 ÷ (42 × 5) ≈ 81.4%；配 3 人、4 人平衡率反而降到约 77.1%、74.8%，因为多出来的人力变成了新的浪费。请依次点「验证配人方案」看四种结论，最佳答案是 2 人。最后完成随堂练习：4 道工序 20、30、25、25 秒，平衡率 = 100 ÷ (30 × 4) ≈ 83.3%。',
    goal: '会识别瓶颈工序、计算产线平衡率，并理解「配人要配在瓶颈上」以及瓶颈转移的规律。',
    points: [
      '瓶颈工序 = 周期时间最长的工序；本例为工序 3 焊接 58 秒。',
      '平衡率 = 各工序时间之和 ÷（瓶颈时间 × 工序数）× 100%。',
      '给瓶颈配 2 人后瓶颈转移到工序 2（42 秒），平衡率约 81.4%；继续加人反而降低平衡率。',
      '改善顺序：先改善瓶颈，再找新瓶颈，循环往复。',
    ],
    question: '为什么给瓶颈工序配 3 人、4 人，平衡率反而下降？',
    answer: '因为工序 3 的周期时间已经低于工序 2 的 42 秒，瓶颈转移到了工序 2；多出来的人没有消除瓶颈，反而增加了人工成本与等待，平衡率的分母（瓶颈 42 秒）不变、分子中工序 3 时间下降有限，所以平衡率下降。',
    operation: '拖动「工序 3 焊接 · 配人数量」滑块；点击「验证配人方案」查看 4 种结论（1 人 / 2 人 / 3–4 人）；点击「恢复 1 人」或按 R 复位；完成随堂练习；按 F 全屏。',
    board: '平衡率 = Σ各工序时间 ÷（瓶颈时间 × 工序数）× 100%　｜　瓶颈转移：改完一个，再找下一个',
    transition: '节拍与平衡让我们算准了节奏，下一页进入第 4 章：怎样让价值真正流动起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 第 04 章 · 流动与拉动（章节）

function buildChapter4Page(): Page {
  const p = page('lean-ch04', '第 04 章 · 流动与拉动（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch04-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.mint, opacity: 0.08 } });
  const glowB = shape('ellipse', { id: 'lean-ch04-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });

  const { kicker, num, title, sub } = header(
    'lean-ch04', 14,
    'CHAPTER 04 / 07 · 流动与拉动',
    '流动与拉动：让物料自己找上门',
    '本章 4 页 · 约 8 分钟 · 单件流 vs 批量流、看板拉动五步连点、SMED 快速换模',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch04-big', name: '章节大号数字 04', x: 118, y: 132, width: 190, height: 150,
    text: '04', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.mint, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-ch04-card-1', iconName: 'arrowRight', tone: C.orange, tag: '第 15 页', title: '单件流 One-Piece Flow', desc: '对比推式批量与拉式单件流的后果；掌握建立连续流的四步与判断练习。' },
    { id: 'lean-ch04-card-2', iconName: 'refresh', tone: C.mint, tag: '第 16 页', title: '看板拉动 Kanban', desc: '按拉动顺序连点五张看板卡，再完成看板术语连线与看板数量公式。' },
    { id: 'lean-ch04-card-3', iconName: 'clock', tone: C.orangeBright, tag: '第 17 页', title: 'SMED 快速换模', desc: '区分内部与外部作业，把停机时间从 42 分钟压到 9 分钟并固化为标准。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '章节预告卡底板', x: 0, y: 0, width: 540, height: 226, radius: 26, fill: { type: 'linear', color: '#15423D', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '章节预告图标', x: 26, y: 24, width: 56, height: 56, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-tag`, name: '章节预告页码', x: 360, y: 34, width: 152, height: 34, text: spec.tag, style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-title`, name: '章节预告标题', x: 28, y: 102, width: 484, height: 44, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-desc`, name: '章节预告说明', x: 28, y: 150, width: 486, height: 66, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `章节预告 · ${spec.title}`, x: 120 + i * 560, y: 330, width: 540, height: 226 },
  ));

  const flowBanner = group(
    [
      shape('roundRect', { id: 'lean-ch04-banner-bg', name: '流动三问底板', x: 0, y: 0, width: 1680, height: 108, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: C.mint, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch04-banner-icon', name: '流动三问图标', x: 26, y: 30, width: 48, height: 48, icon: 'arrowRight', color: C.mint, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-ch04-banner-text', name: '流动三问文字', x: 96, y: 0, width: 1560, height: 108, text: '流动三问：节拍是多少？哪里在排队？能不能一件一件传？——三个问题，决定产线怎么流', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-ch04-banner', name: '流动三问横幅', x: 120, y: 588, width: 1680, height: 108 },
  );

  const ch4Progress = progress({
    id: 'lean-ch04-progress', name: '课程进度条', x: 120, y: 736, width: 900, height: 32,
    value: 57, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch04-progress-cap', name: '课程进度说明', x: 120, y: 780, width: 1100, height: 44,
    text: '课程进度：第 4 / 7 章（约 57%）。流动让在制品降下来，拉动让上游知道何时该做，SMED 让小批量换型成为可能。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch04', '让价值流动', 'lean-flow', 360, { dark: true });
  const footer = pageFooter('lean-ch04-footer', 14, 'CHAPTER 04 · 流动与拉动 · 单件流 · 看板 · SMED', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...cards, flowBanner, ch4Progress, progressCap, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...cards.map((card, i) => [card, 'riseIn', 180 + i * 90, 540] as [SceneNode, string, number, number]),
    [flowBanner, 'slideInLeft', 420, 560],
    [ch4Progress, 'fadeIn', 520, 460],
    [progressCap, 'fadeIn', 560, 460],
    [prev, 'riseIn', 720, 440],
    [next, 'zoomIn', 760, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入第 4 章「流动与拉动」。第 3 章我们用价值流图看到 99.97% 的时间都在等待，这一章就来解决「怎么让价值流动起来」。三张预告卡对应三页内容：第 15 页对比推式批量与拉式单件流，理解为什么单件流更快；第 16 页做看板拉动五步连点闯关，掌握看板信号如何反向传递；第 17 页学 SMED 快速换模，把换型时间压下来，才能支撑小批量多频次。底层逻辑是三句话：流动让在制品降下来，拉动让上游知道何时该做，SMED 让小批量换型成为可能。',
    goal: '理解「流动」与「拉动」的区别与联系，知道本章三个工具（单件流、看板、SMED）各自解决什么问题。',
    points: [
      '推式生产按预测提前做、往下推；拉动生产由下游消耗触发上游补货。',
      '单件流让问题即时暴露、在制品最低；看板是拉动系统的信号工具。',
      'SMED 快速换模支撑小批量多频次，是拉动与均衡化的前提。',
      '流动三问：节拍多少？哪里排队？能否一件一件传？',
    ],
    question: '为什么「批量大、换型少」反而可能拖慢交付？',
    answer: '批量越大，首件要等整批做完、在制品越多、问题发现越晚；一旦客户需求变化，大批量在制品就成了呆滞库存。缩短换型时间才能用小批量快速响应。',
    operation: '点击三张预告卡了解各页内容；点击「继续：让价值流动」或按 → 进入第 15 页；按 F 切换全屏。',
    board: '流动三问：节拍是多少？哪里在排队？能不能一件一件传？',
    transition: '先看第一问：批量流和单件流，到底差在哪里？',
  });
  return p;
}

// ---------------------------------------------------------------- 15 流动：单件流 vs 批量流

function buildFlowPage(): Page {
  const p = page('lean-flow', '流动：单件流 vs 批量流', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-flow', 15,
    '第 04 章 · 单件流 ONE-PIECE FLOW',
    '让价值流动：单件流为什么比批量快？',
    '同样 100 件订单：批量流要等整批做完才流转，单件流做完一件传一件。点击按钮对比两种生产方式的后果。',
  );

  const flowTable = table({
    id: 'lean-flow-table', name: '批量流与单件流对比表', x: 120, y: 268, width: 860, height: 360,
    columns: ['对比维度', '批量流（推式）', '单件流（拉式）'],
    rows: [
      ['在制品 WIP', '整批堆积，占用场地与资金', '每工序仅 1 件，WIP 最低'],
      ['交付周期', '首件要等整批完成，周期长', '首件最快，交付周期短'],
      ['问题发现', '不良批量传递，末端才暴露', '即时暴露，立即停线纠正'],
      ['换型与柔性', '批量大、换型少但响应慢', '小批量多频次，按需切换'],
      ['责任与协作', '各扫门前雪，堆积为安', '上下游协同，按节拍传递'],
    ],
    columnWeights: [0.95, 1.55, 1.55],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F2F8F5',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 17, headerFontSize: 17.5,
      paddingX: 14, rowHeight: 60, headerHeight: 48, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  const batchBtn = ghostBtn({ id: 'lean-flow-btn-batch', name: '推式批量生产按钮', label: '推式批量生产', x: 120, y: 648, width: 260, height: 54, icon: 'layers', iconPosition: 'left', fontSize: 21 });
  const singleBtn = accentBtn({ id: 'lean-flow-btn-single', name: '拉式单件流按钮', label: '拉式单件流', x: 400, y: 648, width: 260, height: 54, icon: 'zap', iconPosition: 'left', fontSize: 21 });

  const panelInit = group(
    [
      shape('roundRect', { id: 'lean-flow-panel-init-bg', name: '对比操作提示底板', x: 0, y: 0, width: 860, height: 176, radius: 24, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-flow-panel-init-text', name: '对比操作提示文字', x: 26, y: 14, width: 808, height: 148, text: '点击上方两个按钮，对比同一笔 100 件订单在两种生产方式下的表现：是先把库存堆出来，还是一件一件传下去？也可以按 R 重置本页。', style: { fontSize: 20, fontWeight: 600, color: C.ink, lineHeight: 1.6, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-flow-panel-init', name: '对比操作提示卡', x: 120, y: 720, width: 860, height: 176 },
  );
  const panelBatch = group(
    [
      shape('roundRect', { id: 'lean-flow-panel-batch-bg', name: '批量流后果底板', x: 0, y: 0, width: 860, height: 176, radius: 24, fill: { type: 'solid', color: C.warnPale }, stroke: { color: C.warnLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-flow-panel-batch-text', name: '批量流后果文字', x: 26, y: 14, width: 808, height: 148, text: '推式批量：100 件做完才流转 → 在制品大量堆积、首件要等整批、不良到末端才发现；交期长，返工成本高，库存还把问题藏起来。', style: { fontSize: 20, fontWeight: 600, color: C.warnInk, lineHeight: 1.6, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-flow-panel-batch', name: '推式批量后果卡（初始隐藏）', x: 120, y: 720, width: 860, height: 176, visible: false },
  );
  const panelSingle = group(
    [
      shape('roundRect', { id: 'lean-flow-panel-single-bg', name: '单件流后果底板', x: 0, y: 0, width: 860, height: 176, radius: 24, fill: { type: 'solid', color: C.okPale }, stroke: { color: C.okLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-flow-panel-single-text', name: '单件流后果文字', x: 26, y: 14, width: 808, height: 148, text: '拉式单件流：做完一件传一件 → WIP 最低、首件最快、问题立即暴露；配合节拍与拉动补料，交付周期与不良率一起下降。', style: { fontSize: 20, fontWeight: 700, color: C.okDark, lineHeight: 1.6, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-flow-panel-single', name: '拉式单件流后果卡（初始隐藏）', x: 120, y: 720, width: 860, height: 176, visible: false },
  );

  interact(batchBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_flow_mode', 'batch'),
    act.hide('lean-flow-panel-init', 'fade'),
    act.hide('lean-flow-panel-single', 'fade'),
    act.show('lean-flow-panel-batch', 'pop'),
  ]);
  clickPop(batchBtn);
  interact(singleBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_flow_mode', 'single'),
    act.hide('lean-flow-panel-init', 'fade'),
    act.hide('lean-flow-panel-batch', 'fade'),
    act.show('lean-flow-panel-single', 'pop'),
    act.audio('lean-audio-success', false),
  ]);
  clickPop(singleBtn);

  const flowStepper = stepper({
    id: 'lean-flow-stepper', name: '建立连续流四步步骤条', x: 1010, y: 268, width: 800, height: 150,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'lean_flow_step',
    steps: [
      { id: 'lean-flow-step-1', title: '按节拍生产', desc: '以客户需求定节奏', icon: 'clock' },
      { id: 'lean-flow-step-2', title: '建立单件流', desc: '一件一件往下传', icon: 'arrowRight' },
      { id: 'lean-flow-step-3', title: '拉动补料', desc: '用看板触发补货', icon: 'refresh' },
      { id: 'lean-flow-step-4', title: '均衡化排产', desc: '平准品种与产量', icon: 'chartBar' },
    ],
    style: { accent: C.ink, doneColor: C.orange, lineColor: C.line, titleColor: C.ink, descColor: C.body, cardBg: C.card, borderColor: C.rule, titleSize: 19, descSize: 14, radius: 14 },
    shadow: cardShadow,
  });

  const flowQuiz = quiz({
    id: 'lean-flow-quiz', name: '单件流判断练习', x: 1010, y: 436, width: 800, height: 456,
    prefix: '随堂练习 · 单件流',
    question: '在单件流生产中，工位发现不良品后，最符合精益原则的做法是？',
    options: [
      { id: 'lean-flow-opt-a', text: '立即停线并呼叫支援，在源头解决后再继续', correct: true },
      { id: 'lean-flow-opt-b', text: '先做下去，等质检员最后挑出来', correct: false },
      { id: 'lean-flow-opt-c', text: '把不良品放到返工区，下班前统一处理', correct: false },
      { id: 'lean-flow-opt-d', text: '加快传送速度，尽快传到下道工序', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_flow_quiz',
    explanation: '自働化 + 单件流：问题一出现就停止，不良不会批量传递，根因也能马上被看见。',
    correctText: '答对了！立即停线、源头解决，不良不流向下道工序。',
    wrongText: '再想想：如果接着做，不良会传递多少件？',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-flow', '看板拉动闯关', 'lean-kanban', 340);
  const footer = pageFooter('lean-flow-footer', 15, '单件流 vs 批量流 · 建立连续流的四步');

  add(p, kicker, num, title, sub, flowTable, batchBtn, singleBtn, panelInit, panelBatch, panelSingle, flowStepper, flowQuiz, prev, next, footer);

  interact(p, 'pageEnter', [
    act.setVar('lean_flow_mode', 'init'),
    act.show('lean-flow-panel-init', 'none'),
    act.hide('lean-flow-panel-batch', 'none'),
    act.hide('lean-flow-panel-single', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('lean_flow_mode', 'init'), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [flowTable, 'slideInLeft', 0, 600],
    [flowStepper, 'slideInRight', 0, 600],
    [batchBtn, 'zoomIn', 220, 460],
    [singleBtn, 'zoomIn', 260, 460],
    [panelInit, 'fadeIn', 320, 500],
    [flowQuiz, 'riseIn', 300, 560],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页用一张对比表格回答：为什么单件流更快。看左表五个维度：在制品、交付周期、问题发现、换型与柔性、责任与协作。批量流是「推式」：每道工序按计划做完一批就往下推，结果是整批堆积、首件要等整批完成、不良到末端才被发现。单件流是「拉式」：做完一件传一件，WIP 最低、首件最快、问题立即暴露。请学生点击「推式批量生产」和「拉式单件流」两个按钮，下方会显示对应的后果卡片。右上是建立连续流的四步：按节拍生产、建立单件流、拉动补料、均衡化排产，可以点步骤条逐个看。最后完成判断练习：工位发现不良品，最符合精益原则的是立即停线并呼叫支援，在源头解决——这就是自働化的精神。',
    goal: '能对比批量流与单件流的五大差异，理解「建立连续流」的四步，并知道发现不良时的正确动作。',
    points: [
      '批量流（推式）：WIP 高、首件慢、问题末端才暴露；单件流（拉式）：WIP 低、首件快、即时暴露。',
      '建立连续流四步：按节拍生产 → 单件流 → 拉动补料 → 均衡化排产。',
      '发现不良：立即停线、呼叫支援、源头解决，不让不良流向下道工序。',
      '单件流需要 SMED 支撑小批量换型，也需要 5S 与标准作业打底。',
    ],
    question: '单件流这么好，为什么很多工厂不敢马上做？',
    answer: '因为单件流会暴露原本被库存掩盖的问题：换型慢、设备不稳定、质量波动、工序节拍不匹配。所以要先做 5S 与标准作业、推进 SMED 与 TPM，把短板补上，再逐步缩小批量。',
    operation: '点击「推式批量生产」与「拉式单件流」按钮切换后果卡；点击步骤条看建立连续流的四步；完成右侧判断练习；按 R 重置本页，按 F 全屏。',
    board: '流动 = 按节拍 + 单件传 + 拉动补 + 均衡排　｜　问题一出现，立即停线',
    transition: '单件流要落地，需要一张「信号卡」来指挥补货——下一页进入看板拉动闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 闯关 06 · 看板拉动五步连点

function buildKanbanPage(): Page {
  const p = page('lean-kanban', '闯关 06 · 看板拉动五步连点', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-kanban', 16,
    '第 04 章 · 闯关 06 · 看板拉动',
    '看板拉动：五步连点，打通拉动链路',
    '看板像神经信号：客户消耗一件，才触发一次补货。请按正确的拉动顺序依次点击五张卡片；点错会提示，点对推进进度。',
  );

  const boardBg = shape('roundRect', {
    id: 'lean-kanban-board-bg', name: '看板拉动盘面底板', x: 120, y: 268, width: 780, height: 530, radius: 28,
    fill: { type: 'linear', color: '#123B36', color2: '#0B2522', angle: 150, opacity: 1 },
    stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow,
  });
  const boardTitle = t({
    id: 'lean-kanban-board-title', name: '看板盘面标题', x: 150, y: 286, width: 720, height: 44,
    text: '看板拉动盘面 · 按顺序连点五张卡片',
    style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
  });

  const kanbanStepSpecs: Array<{ key: string; id: string; label: string; icon: string; order: number; x: number; y: number }> = [
    { key: 'produce', id: 'lean-kanban-btn-produce', label: '生产看板', icon: 'file', order: 3, x: 150, y: 376 },
    { key: 'consume', id: 'lean-kanban-btn-consume', label: '客户消耗', icon: 'users', order: 0, x: 390, y: 376 },
    { key: 'market', id: 'lean-kanban-btn-market', label: '超市补货', icon: 'database', order: 2, x: 630, y: 376 },
    { key: 'upstream', id: 'lean-kanban-btn-upstream', label: '上工序生产', icon: 'settings', order: 4, x: 150, y: 492 },
    { key: 'withdraw', id: 'lean-kanban-btn-withdraw', label: '取料看板', icon: 'refresh', order: 1, x: 390, y: 492 },
  ];
  const kanbanButtons: ButtonNode[] = kanbanStepSpecs.map((spec) => btn({
    id: spec.id, name: `看板步骤 · ${spec.label}`, x: spec.x, y: spec.y, width: 220, height: 96,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1B4B45', hoverBackground: '#25645B', textColor: C.onDark, fontSize: 24, fontWeight: 700, radius: 20, borderColor: '#3F8C80', borderWidth: 2, paddingX: 14 },
    shadow: softShadow,
  }));

  const readout = t({
    id: 'lean-kanban-readout', name: '看板连点进度动态文本', x: 150, y: 612, width: 720, height: 84,
    text: '已连点：{{lean_kanban_step}} / 5 步\n{{lean_kanban_step == \'5\' ? \'拉动链路已打通：客户消耗 → 取料看板 → 超市补货 → 生产看板 → 上工序生产\' : \'提示：从「客户消耗」开始，沿信号逆向传递\'}}',
    style: { fontSize: 20, fontWeight: 700, color: C.orangeBright, lineHeight: 1.65, valign: 'middle', wrap: true },
  });

  const okBanner = banner({
    id: 'lean-kanban-ok', name: '看板通关横幅（初始隐藏）', x: 150, y: 706, width: 720, height: 78,
    bg: C.okPale, border: C.okLine, icon: 'check', iconColor: C.ok, text: '通关！看板拉动链路完整打通：客户消耗 → 取料看板 → 超市补货 → 生产看板 → 上工序生产。', textColor: C.okDark, fontSize: 17.5,
  });
  const warnBanner = banner({
    id: 'lean-kanban-warn', name: '看板顺序提醒（初始隐藏）', x: 150, y: 706, width: 720, height: 78,
    bg: C.warnPale, border: C.warnLine, icon: 'warning', iconColor: C.warn,
    text: '顺序不对：先想一想，客户消耗之后，哪张看板会先动起来？', textColor: C.warnInk, fontSize: 18,
  });
  const confetti = effect({
    id: 'lean-kanban-confetti', name: '看板通关彩带', x: 120, y: 264, width: 800, height: 540,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 38, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetBtn = ghostBtn({ id: 'lean-kanban-reset', name: '重新开始连点按钮', label: '重新开始', x: 120, y: 812, width: 176, height: 48, icon: 'refresh', iconPosition: 'left', fontSize: 18 });
  interact(resetBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_kanban_step', '0'),
    act.hide('lean-kanban-ok', 'fade'),
    act.hide('lean-kanban-warn', 'fade'),
    act.hide('lean-kanban-confetti', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);
  const boardHint = t({
    id: 'lean-kanban-hint', name: '看板盘面操作提示', x: 316, y: 818, width: 584, height: 36,
    text: '五张卡片位置已打乱；点对一步进度 +1，点错会提示但不扣分。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const kanbanMatch = matching({
    id: 'lean-kanban-match', name: '看板术语与作用连线配对', x: 960, y: 268, width: 850, height: 450,
    prompt: '连线：把看板术语和它的作用配起来（先点左侧术语，再点右侧作用）',
    leftTitle: '术语', rightTitle: '作用',
    pairs: [
      { id: 'lean-kanban-pair-1', left: '生产看板', right: '指示上工序按量生产' },
      { id: 'lean-kanban-pair-2', left: '取料看板', right: '通知超市向下工序补料' },
      { id: 'lean-kanban-pair-3', left: '超市货架', right: '按消耗定量补货的缓冲区' },
      { id: 'lean-kanban-pair-4', left: '双箱法', right: '一箱用完即触发补货信号' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'lean_kanban_match',
    explanation: '',
    correctText: '四组全对！术语和作用一一对应。',
    wrongText: '还有配对不正确：先想「谁通知谁」，再对应到术语。',
    style: { promptColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, activeColor: C.orangeSoft, correctColor: C.ok, wrongColor: C.danger, accent: C.orange, fontSize: 17.5, radius: 14 },
    shadow: cardShadow,
  });

  const formulaCard = group(
    [
      shape('roundRect', { id: 'lean-kanban-formula-bg', name: '看板数量公式底板', x: 0, y: 0, width: 850, height: 164, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'lean-kanban-formula-icon', name: '看板数量公式图标', x: 24, y: 20, width: 44, height: 44, icon: 'edit', color: C.orangeDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.orangeSoft }, radius: 13 }),
      t({ id: 'lean-kanban-formula-title', name: '看板数量公式标题', x: 82, y: 18, width: 600, height: 40, text: '看板数量怎么算？', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-kanban-formula-text', name: '看板数量公式正文', x: 26, y: 72, width: 800, height: 80, text: '看板数量 =（日需求 × 补货周期 + 安全库存）÷ 容器容量\n例：（240 × 1 + 60）÷ 60 = 5 张看板', style: { fontSize: 18, fontWeight: 600, color: C.body, lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'lean-kanban-formula', name: '看板数量公式卡片', x: 960, y: 736, width: 850, height: 164 },
  );

  const { prev, next } = navRow('lean-kanban', 'SMED 快速换模', 'lean-smed', 340);
  const footer = pageFooter('lean-kanban-footer', 16, '闯关 06 · 看板拉动五步连点 · 看板术语连线 · 看板数量公式');

  add(
    p, kicker, num, title, sub, boardBg, boardTitle, ...kanbanButtons, readout, okBanner, warnBanner, confetti,
    resetBtn, boardHint, kanbanMatch, formulaCard, prev, next, footer,
  );

  // 五张看板卡：按 order 依次正确；正确点击推进进度，集满 5 步通关
  kanbanStepSpecs.forEach((spec) => {
    const button = kanbanButtons.find((item) => item.id === spec.id) as ButtonNode;
    interact(button, 'click', [
      act.audio('lean-audio-click', false),
      act.branch(
        when('lean_kanban_step', 'eq', String(spec.order)),
        [
          act.setVar('lean_kanban_step', String(spec.order + 1)),
          act.hide('lean-kanban-warn', 'fade'),
          act.branch(
            when('lean_kanban_step', 'eq', '5'),
            [
              act.show('lean-kanban-ok', 'pop'),
              act.show('lean-kanban-confetti', 'none'),
              act.audio('lean-audio-success', false),
            ],
            [],
          ),
        ],
        [
          act.show('lean-kanban-warn', 'pop'),
          act.audio('lean-audio-alert', false),
          act.wait(1600),
          act.hide('lean-kanban-warn', 'fade'),
        ],
      ),
    ]);
    clickPop(button, 260);
  });

  interact(p, 'pageEnter', [
    act.setVar('lean_kanban_step', '0'),
    act.hide('lean-kanban-ok', 'none'),
    act.hide('lean-kanban-warn', 'none'),
    act.hide('lean-kanban-confetti', 'none'),
  ]);
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [kanbanMatch, 'slideInRight', 0, 620],
    [boardBg, 'zoomIn', 0, 600],
    [boardTitle, 'fadeIn', 0, 460],
    ...kanbanButtons.map((b, i) => [b, 'zoomIn', 160 + i * 50, 440] as [SceneNode, string, number, number]),
    [readout, 'fadeIn', 300, 460],
    [resetBtn, 'zoomIn', 340, 440],
    [boardHint, 'fadeIn', 380, 440],
    [formulaCard, 'riseIn', 400, 540],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页是看板拉动闯关。先讲清楚拉动逻辑：客户从成品超市取走一件，取料看板就被送回上游；上游按取料看板补货，同时生产看板触发上工序生产——信号是从下游往上游传递的。左侧盘面有五张打乱的卡片：客户消耗、取料看板、超市补货、生产看板、上工序生产。请学生按正确顺序依次点击：先点「客户消耗」，再点「取料看板」，接着「超市补货」「生产看板」「上工序生产」。每点对一步，下方进度加一；点错会弹出提示但不扣分。五步完成后会弹出通关横幅并撒彩带。最后完成右侧看板术语连线（生产看板、取料看板、超市货架、双箱法），并记住看板数量公式：（日需求 × 补货周期 + 安全库存）÷ 容器容量。',
    goal: '理解看板拉动信号从下游向上游传递的顺序，能配对看板术语并会用公式估算看板数量。',
    points: [
      '拉动顺序：客户消耗 → 取料看板 → 超市补货 → 生产看板 → 上工序生产。',
      '生产看板指示上工序按量生产；取料看板通知超市补料；超市是定量的缓冲区；双箱法一箱用完即补。',
      '看板数量 =（日需求 × 补货周期 + 安全库存）÷ 容器容量；例（240×1+60）÷60 = 5 张。',
      '看板把「推式排产」变成「按消耗补货」，WIP 有上限、异常易暴露。',
    ],
    question: '为什么说看板是「拉动」而不是「推动」？',
    answer: '推动是上游按计划做完就往下送；拉动是下游消耗后才向上游发出补货信号。看板就是这张信号卡：没有看板就不能生产，WIP 被限制在设定数量内。',
    operation: '按正确顺序依次点击盘面上的五张看板卡；点「重新开始」清空进度并重置页面；完成右侧术语连线并阅读看板数量公式；按 F 切换全屏。',
    board: '看板两原则：没有看板不生产；按看板数量生产，不多做一件',
    transition: '看板让小批量成为可能，但换型太慢就会拖后腿——下一页学 SMED 快速换模。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 SMED 快速换模

function buildSmedPage(): Page {
  const p = page('lean-smed', 'SMED 快速换模：内外部作业与排序', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-smed', 17,
    '第 04 章 · SMED 快速换模',
    'SMED 快速换模：把停机时间压进 10 分钟',
    '新乡重夫提出的单分钟换模：先区分内部与外部作业，再把内部作业转成外部，最后压缩内部时间并标准化。',
  );

  const smedQuiz = quiz({
    id: 'lean-smed-quiz', name: '内外部作业判断练习', x: 120, y: 268, width: 820, height: 330,
    prefix: '随堂练习 · 内外部作业',
    question: '换模作业中，以下哪一项属于「外部作业」（可在停机前后完成）？',
    options: [
      { id: 'lean-smed-opt-a', text: '在设备仍运行时，把新模具、工具与物料提前备到线边', correct: true },
      { id: 'lean-smed-opt-b', text: '拆下旧模具的螺栓并吊出旧模具', correct: false },
      { id: 'lean-smed-opt-c', text: '装上模具后试压首件并反复调参数', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_smed_quiz',
    explanation: '外部作业＝不必停机就能做的准备：备模、备工具、预热、归位与清理。把能移到停机前的都移出去，停机时间自然缩短。',
    correctText: '答对了！停机前能做的准备都是外部作业。',
    wrongText: '再想想：哪些动作必须等设备停下来才能做？',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const chipsRow = [
    chip({ id: 'lean-smed-chip-1', text: '① 区分内部 / 外部作业', x: 120, y: 610, width: 262, height: 44, bg: C.orangeSoft, color: C.orangeInk, size: 18 }),
    chip({ id: 'lean-smed-chip-2', text: '② 把内部作业转外部', x: 398, y: 610, width: 262, height: 44, bg: C.mintSoft, color: C.ink, size: 18 }),
    chip({ id: 'lean-smed-chip-3', text: '③ 简化并标准化', x: 676, y: 610, width: 262, height: 44, bg: C.warnPale, color: C.warnInk, size: 18 }),
  ];

  const smedTable = table({
    id: 'lean-smed-table', name: '换模作业分类与改善对比表', x: 120, y: 672, width: 820, height: 226,
    columns: ['换模环节', '现状（分钟）', '作业分类', '改善做法'],
    rows: [
      ['准备与归位', '0（停机前备料）', '外部作业', '提前备模、预热，停机后归位'],
      ['拆装模具', '16 + 14 = 30', '内部作业', '快夹 + 定位销，取消找正'],
      ['首件调试', '12', '内部 → 外部', '标准参数卡 + 首件样板'],
      ['改善结果', '42 → 9 分钟', '单分钟换模', '目标 < 10 分钟并持续追踪'],
    ],
    columnWeights: [0.92, 1.02, 1.02, 1.72],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F1F7F4',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 14.5, headerFontSize: 15.5,
      paddingX: 10, rowHeight: 46, headerHeight: 42, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const smedSort = sortable({
    id: 'lean-smed-sort', name: 'SMED 推进步骤排序挑战', x: 970, y: 268, width: 840, height: 630,
    prompt: '排序挑战：按 SMED 推进的先后顺序，把 5 项工作排好（拖动调整）',
    items: [
      { id: 'lean-smed-sort-1', text: '用录像记录换模全过程，区分内部与外部作业' },
      { id: 'lean-smed-sort-2', text: '把能在停机前完成的准备转为外部作业' },
      { id: 'lean-smed-sort-3', text: '简化内部作业：快夹、定位销、减少调整' },
      { id: 'lean-smed-sort-4', text: '优化外部作业：备料车、标准工具车' },
      { id: 'lean-smed-sort-5', text: '固化标准并持续追踪换模时间' },
    ],
    correctOrder: ['lean-smed-sort-1', 'lean-smed-sort-2', 'lean-smed-sort-3', 'lean-smed-sort-4', 'lean-smed-sort-5'],
    orientation: 'vertical', shuffle: true, variableName: 'lean_smed_sort',
    explanation: '',
    correctText: '顺序正确！观察记录 → 区分内外 → 内转外 → 简化内部 → 优化外部并标准化。',
    wrongText: '顺序还不对：先观察记录，再区分内外部，接着内转外，最后才是简化与标准化。',
    style: { promptColor: C.ink, itemBg: C.card, itemBorder: C.line, itemTextColor: '#263B37', activeBg: C.orangeSoft, activeBorder: C.orange, correctColor: C.ok, wrongColor: C.danger, accent: C.orange, fontSize: 17, radius: 14 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-smed', '第 05 章 · 质量与设备', 'lean-ch05', 400);
  const footer = pageFooter('lean-smed-footer', 17, 'SMED 快速换模 · 新乡重夫 · 内部作业 · 外部作业 · 单分钟换模');

  add(p, kicker, num, title, sub, smedQuiz, ...chipsRow, smedTable, smedSort, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [smedQuiz, 'slideInLeft', 0, 600],
    [smedSort, 'slideInRight', 0, 620],
    [chipsRow[0], 'zoomIn', 180, 440],
    [chipsRow[1], 'zoomIn', 220, 440],
    [chipsRow[2], 'zoomIn', 260, 440],
    [smedTable, 'riseIn', 280, 560],
    [prev, 'riseIn', 680, 440],
    [next, 'zoomIn', 720, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: 'SMED（Single-Minute Exchange of Die，单分钟换模）是新乡重夫提出的快速换模方法，核心就三步：区分内部与外部作业、把内部作业转成外部作业、简化并标准化。先做左上角的判断练习：在设备仍运行时把新模具与工具备到线边属于「外部作业」，因为不停机也能做；拆装模具、试压调参数属于「内部作业」，必须停机才能做。左下表给出一个班组的数据：准备归位 0 分钟（外部）、拆装模具 30 分钟、首件调试 12 分钟，合计内部作业 42 分钟；改善后用快夹、定位销、标准参数卡与首件样板，把内部作业压到 9 分钟，实现「10 分钟内换模」。右侧排序挑战请按 SMED 推进顺序排列：录像记录 → 区分内外 → 内转外 → 简化内部 → 优化外部并标准化。',
    goal: '能区分内部作业与外部作业，掌握 SMED 的推进顺序，理解快速换模对「小批量多频次」的意义。',
    points: [
      '内部作业：必须停机才能做（拆装模具、调整）；外部作业：停机前后可做（备模、备料、归位）。',
      'SMED 三步：区分内外 → 内转外 → 简化内部并标准化；目标 10 分钟内完成换模。',
      '改善示例：内部作业 42 分钟 → 9 分钟（快夹、定位销、参数卡、首件样板）。',
      'SMED 让批量减小、换型更频繁，是拉动与均衡化生产的前提。',
    ],
    question: '为什么「把能移到停机前的都移出去」能大幅缩短停机时间？',
    answer: '停机时间只统计内部作业；把备模、备工具、预热、参数确认等准备动作移到设备运行时做，停机时只剩拆装与必要调整，内部作业自然大幅缩短。',
    operation: '完成左上判断练习；点击三个步骤胶囊看 SMED 三步；阅读换模对比表；在右侧拖动卡片排出 SMED 推进顺序并提交；按 R 重置本页，按 F 全屏。',
    board: 'SMED 口诀：先记录、分内外；能外移、不内做；简内部、标准化',
    transition: '换模快起来了，但设备会不会突然故障、质量会不会波动？下一页进入第 5 章：质量与设备。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 第 05 章 · 质量与设备（章节）

function buildChapter5Page(): Page {
  const p = page('lean-ch05', '第 05 章 · 质量与设备（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch05-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.mint, opacity: 0.08 } });
  const glowB = shape('ellipse', { id: 'lean-ch05-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });

  const { kicker, num, title, sub } = header(
    'lean-ch05', 18,
    'CHAPTER 05 / 07 · 质量与设备',
    '质量与设备：让问题无处可藏',
    '本章 4 页 · 约 8 分钟 · 自働化与安灯情景决策、质量门找不良、TPM 与 OEE 滑块计算',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch05-big', name: '章节大号数字 05', x: 118, y: 132, width: 190, height: 150,
    text: '05', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.orangeBright, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-ch05-card-1', iconName: 'bell', tone: C.orange, tag: '第 19 页', title: '自働化与安灯 Andon', desc: '情景分支决策：扭矩枪漂移，你会停线、放行还是继续生产？三种选择三种后果。' },
    { id: 'lean-ch05-card-2', iconName: 'shield', tone: C.mint, tag: '第 20 页', title: '质量门与防错 Poka-yoke', desc: '在 12 件产品中找出 4 件不良并拦截在质量门内，再认识防错装置的核心作用。' },
    { id: 'lean-ch05-card-3', iconName: 'settings', tone: C.orangeBright, tag: '第 21 页', title: 'TPM 与 OEE 设备效率', desc: '拖动三个滑块计算 OEE，了解设备六大损失与自主保全的基础做法。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '章节预告卡底板', x: 0, y: 0, width: 540, height: 226, radius: 26, fill: { type: 'linear', color: '#15423D', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '章节预告图标', x: 26, y: 24, width: 56, height: 56, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-tag`, name: '章节预告页码', x: 360, y: 34, width: 152, height: 34, text: spec.tag, style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-title`, name: '章节预告标题', x: 28, y: 102, width: 484, height: 44, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-desc`, name: '章节预告说明', x: 28, y: 150, width: 486, height: 66, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `章节预告 · ${spec.title}`, x: 120 + i * 560, y: 330, width: 540, height: 226 },
  ));

  const qualityBanner = group(
    [
      shape('roundRect', { id: 'lean-ch05-banner-bg', name: '三不原则底板', x: 0, y: 0, width: 1680, height: 108, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: C.orange, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch05-banner-icon', name: '三不原则图标', x: 26, y: 30, width: 48, height: 48, icon: 'shield', color: C.orangeBright, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-ch05-banner-text', name: '三不原则文字', x: 96, y: 0, width: 1560, height: 108, text: '三不原则：不接受不良、不制造不良、不流出不良——自働化管「停」，防错管「防」，TPM 管「稳」', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-ch05-banner', name: '质量三不原则横幅', x: 120, y: 588, width: 1680, height: 108 },
  );

  const ch5Progress = progress({
    id: 'lean-ch05-progress', name: '课程进度条', x: 120, y: 736, width: 900, height: 32,
    value: 71, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch05-progress-cap', name: '课程进度说明', x: 120, y: 780, width: 1200, height: 44,
    text: '课程进度：第 5 / 7 章（约 71%）。质量不是检验出来的，是制造出来的；设备稳定，质量才有底盘。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch05', '自働化与安灯决策', 'lean-jidoka', 380, { dark: true });
  const footer = pageFooter('lean-ch05-footer', 18, 'CHAPTER 05 · 质量与设备 · 自働化 · 防错 · TPM', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...cards, qualityBanner, ch5Progress, progressCap, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...cards.map((card, i) => [card, 'riseIn', 180 + i * 90, 540] as [SceneNode, string, number, number]),
    [qualityBanner, 'slideInLeft', 420, 560],
    [ch5Progress, 'fadeIn', 520, 460],
    [progressCap, 'fadeIn', 560, 460],
    [prev, 'riseIn', 720, 440],
    [next, 'zoomIn', 760, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入第 5 章「质量与设备」。前几章解决了现场秩序、价值流与流动，这一章回答：怎么让问题一出现就被看见、被拦住？三张预告卡对应三页：第 19 页做自働化与安灯的情景分支决策——扭矩枪漂移时，是继续生产、隔离放行，还是停线呼叫支援？第 20 页是质量门闯关，在 12 件产品里找出 4 件不良品，并认识防错 Poka-yoke；第 21 页用三个滑块算 OEE，理解设备六大损失。请记住质量三不原则：不接受不良、不制造不良、不流出不良。自働化管「停」，防错管「防」，TPM 管「稳」。',
    goal: '理解自働化的本质与质量三不原则，知道安灯、防错与 TPM 各自的作用。',
    points: [
      '自働化：赋予设备发现异常并自动停止的智慧，异常一出现就停线呼叫支援。',
      '质量三不：不接受不良、不制造不良、不流出不良。',
      '防错 Poka-yoke：用限位、传感器、计数等让错误做不出或立刻被发现。',
      'TPM 与 OEE：OEE = 时间开动率 × 性能开动率 × 合格品率，管住六大损失。',
    ],
    question: '为什么说「质量不是检验出来的，是制造出来的」？',
    answer: '检验只能挑出已经产生的不良，属于事后补救，而且全检成本高、仍会漏检。精益的做法是把质量做进工序：标准作业 + 自働化 + 防错，让不良不产生、不流出，检验只是最后一道保险。',
    operation: '点击三张预告卡了解各页内容；点击「继续：自働化与安灯决策」或按 → 进入第 19 页；按 F 切换全屏。',
    board: '质量三不原则：不接受不良 · 不制造不良 · 不流出不良',
    transition: '先进入情景决策：扭矩枪漂移，40 件在制品在等你拍板。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 闯关 07 · 情景分支决策（自働化与安灯）

function buildJidokaPage(): Page {
  const p = page('lean-jidoka', '闯关 07 · 自働化与安灯情景决策', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-jidoka', 19,
    '第 05 章 · 闯关 07 · 自働化与安灯',
    '情景决策：扭矩枪漂移，你会怎么做？',
    '自働化：让设备与产线拥有「发现异常的智慧」，异常一出现就自动停止并呼叫支援。请扮演当班组长，做出你的决策。',
  );

  const scenario = group(
    [
      shape('roundRect', { id: 'lean-jidoka-scene-bg', name: '情景卡底板', x: 0, y: 0, width: 820, height: 236, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.warnLine, width: 2 }, shadow: cardShadow }),
      shape('roundRect', { id: 'lean-jidoka-scene-bar', name: '情景卡强调条', x: 0, y: 28, width: 8, height: 180, radius: 4, fill: { type: 'solid', color: C.orange } }),
      icon({ id: 'lean-jidoka-scene-icon', name: '情景图标', x: 30, y: 26, width: 48, height: 48, icon: 'warning', color: C.orangeDeep, strokeWidth: 2.2, background: { type: 'solid', color: C.orangeSoft }, radius: 14 }),
      t({ id: 'lean-jidoka-scene-title', name: '情景标题', x: 94, y: 26, width: 700, height: 44, text: '情景：上午 10:24，装配线扭矩枪报警', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-jidoka-scene-text', name: '情景正文', x: 30, y: 88, width: 762, height: 132, text: '连续 2 件螺栓扭矩偏低（标准 18±2 N·m，实测 14 / 15 N·m）；线上还有 40 件在制品，后工序停线等件，班组长正从 30 米外赶来。作为当班组长，你的第一步决策是？', style: { fontSize: 20, fontWeight: 500, color: '#263B37', lineHeight: 1.6, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-jidoka-scene', name: '情景决策卡', x: 120, y: 268, width: 820, height: 236 },
  );

  const optionSpecs: Array<{ key: 'a' | 'b' | 'c'; id: string; label: string; icon: string; x: number }> = [
    { key: 'a', id: 'lean-jidoka-opt-a', label: 'A 继续生产', icon: 'play', x: 120 },
    { key: 'b', id: 'lean-jidoka-opt-b', label: 'B 隔离后放行', icon: 'layers', x: 398 },
    { key: 'c', id: 'lean-jidoka-opt-c', label: 'C 停线呼叫支援', icon: 'bell', x: 676 },
  ];
  const optionBtns = optionSpecs.map((spec) => btn({
    id: spec.id, name: `决策选项 · ${spec.label}`, x: spec.x, y: 524, width: 262, height: 96,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.card, hoverBackground: C.mintPale, textColor: C.ink, fontSize: 21, fontWeight: 700, radius: 18, borderColor: C.line, borderWidth: 2, paddingX: 16 },
    shadow: softShadow,
  }));

  const outInit = group(
    [
      shape('roundRect', { id: 'lean-jidoka-out-init-bg', name: '决策提示底板', x: 0, y: 0, width: 820, height: 252, radius: 24, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-jidoka-out-init-text', name: '决策提示文字', x: 28, y: 16, width: 764, height: 220, text: '点击上方 A / B / C 任意一个决策，看看后果如何。\n选错不扣分，可以点「重新决策」再试；先想一想「自働化」的精神：异常一出现，应该让谁停下来？', style: { fontSize: 21, fontWeight: 600, color: C.ink, lineHeight: 1.7, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-jidoka-out-init', name: '决策提示卡', x: 120, y: 644, width: 820, height: 252 },
  );
  const outA = group(
    [
      shape('roundRect', { id: 'lean-jidoka-out-a-bg', name: '继续生产后果底板', x: 0, y: 0, width: 820, height: 252, radius: 24, fill: { type: 'solid', color: C.dangerPale }, stroke: { color: C.dangerLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-jidoka-out-a-text', name: '继续生产后果文字', x: 28, y: 16, width: 764, height: 220, text: '后果 A · 继续生产：扭矩偏低的螺栓流出到下工序，装配后出现异响；批量追溯才发现 40 件全部可疑，整批返工 480 分钟，客户交期延误。', style: { fontSize: 21, fontWeight: 600, color: C.dangerInk, lineHeight: 1.7, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-jidoka-out-a', name: '继续生产后果卡（初始隐藏）', x: 120, y: 644, width: 820, height: 252, visible: false },
  );
  const outB = group(
    [
      shape('roundRect', { id: 'lean-jidoka-out-b-bg', name: '隔离后放行后果底板', x: 0, y: 0, width: 820, height: 252, radius: 24, fill: { type: 'solid', color: C.warnPale }, stroke: { color: C.warnLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-jidoka-out-b-text', name: '隔离后放行后果文字', x: 28, y: 16, width: 764, height: 220, text: '后果 B · 隔离后放行：可疑品隔离了，但扭矩枪漂移的原因没有消除；一小时后同一把枪继续偏低，又产生了新的可疑品——不良还在继续被制造。', style: { fontSize: 21, fontWeight: 600, color: C.warnInk, lineHeight: 1.7, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-jidoka-out-b', name: '隔离后放行后果卡（初始隐藏）', x: 120, y: 644, width: 820, height: 252, visible: false },
  );
  const outC = group(
    [
      shape('roundRect', { id: 'lean-jidoka-out-c-bg', name: '停线呼叫支援后果底板', x: 0, y: 0, width: 820, height: 252, radius: 24, fill: { type: 'solid', color: C.okPale }, stroke: { color: C.okLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-jidoka-out-c-text', name: '停线呼叫支援后果文字', x: 28, y: 16, width: 764, height: 220, text: '正确 C · 立即停线呼叫支援：拉安灯停线 → 隔离最近 2 件并追溯到上次点检 → 维修校准扭矩枪 → 首件确认后复产。不良止于源头，这就是自働化。', style: { fontSize: 21, fontWeight: 700, color: C.okDark, lineHeight: 1.7, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-jidoka-out-c', name: '停线呼叫支援后果卡（初始隐藏）', x: 120, y: 644, width: 820, height: 252, visible: false },
  );

  const confetti = effect({
    id: 'lean-jidoka-confetti', name: '正确决策彩带', x: 120, y: 262, width: 820, height: 640,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 38, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const readout = t({
    id: 'lean-jidoka-readout', name: '决策尝试动态记录', x: 970, y: 268, width: 830, height: 80,
    text: '尝试次数：{{lean_andon_tries}} 次\n你的选择：{{lean_andon_pick == \'a\' ? \'A 继续生产\' : lean_andon_pick == \'b\' ? \'B 隔离后放行\' : lean_andon_pick == \'c\' ? \'C 停线呼叫支援\' : \'尚未决策\'}}',
    background: { type: 'solid', color: C.ink }, radius: 18, padding: 10,
    style: { fontSize: 19.5, fontWeight: 700, color: C.onDark, lineHeight: 1.6, valign: 'middle', wrap: true },
  });

  const andonQuiz = quiz({
    id: 'lean-andon-quiz', name: '自働化含义快问', x: 970, y: 360, width: 830, height: 446,
    prefix: '快问 · 自働化',
    question: '丰田所说的「自働化」，其中「働」字的含义是？',
    options: [
      { id: 'lean-andon-opt-qa', text: '设备能自动加工，不需要人操作', correct: false },
      { id: 'lean-andon-opt-qb', text: '赋予设备发现异常并自动停止的智慧', correct: true },
      { id: 'lean-andon-opt-qc', text: '用最先进的自动化机器人替代人工', correct: false },
      { id: 'lean-andon-opt-qd', text: '设备故障后自动报警并自行维修', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_andon_quiz',
    explanation: '「自」是自动，「働」是带人字旁的动作：人赋予设备判断异常的智慧——异常一出现就自动停机并呼叫支援，不把不良流下去。',
    correctText: '答对了！自働化 = 自动 + 给设备装上发现异常的「大脑」。',
    wrongText: '再想想：「働」带人字旁，强调的是人赋予设备的什么能力？',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const resetBtn = ghostBtn({ id: 'lean-jidoka-reset', name: '重新决策按钮', label: '重新决策', x: 970, y: 824, width: 190, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const hintText = t({
    id: 'lean-jidoka-hint', name: '决策页操作提示', x: 1180, y: 828, width: 620, height: 44,
    text: '评分看首次决策：先读完情景再选；选错可重新决策，但要先想清楚后果。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-jidoka', '质量门找不良', 'lean-quality', 340);
  const footer = pageFooter('lean-jidoka-footer', 19, '闯关 07 · 自働化与安灯 · 情景分支决策');

  add(
    p, kicker, num, title, sub, scenario, ...optionBtns, outInit, outA, outB, outC, confetti,
    readout, andonQuiz, resetBtn, hintText, prev, next, footer,
  );

  optionBtns.forEach((button, idx) => {
    const spec = optionSpecs[idx];
    const onPick: Action[] = [
      act.audio('lean-audio-click', false),
      act.setVar('lean_andon_pick', spec.key),
      act.addVar('lean_andon_tries', '1'),
      act.hide('lean-jidoka-out-init', 'none'),
      act.hide('lean-jidoka-out-a', 'none'),
      act.hide('lean-jidoka-out-b', 'none'),
      act.hide('lean-jidoka-out-c', 'none'),
    ];
    if (spec.key === 'c') {
      onPick.push(
        act.show('lean-jidoka-out-c', 'pop'),
        act.show('lean-jidoka-confetti', 'none'),
        act.audio('lean-audio-success', false),
      );
    } else if (spec.key === 'a') {
      onPick.push(
        act.hide('lean-jidoka-confetti', 'none'),
        act.show('lean-jidoka-out-a', 'pop'),
        act.audio('lean-audio-alert', false),
      );
    } else {
      onPick.push(
        act.hide('lean-jidoka-confetti', 'none'),
        act.show('lean-jidoka-out-b', 'pop'),
        act.audio('lean-audio-alert', false),
      );
    }
    interact(button, 'click', onPick);
    clickPop(button, 260);
  });

  interact(resetBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.setVar('lean_andon_pick', ''),
    act.setVar('lean_andon_tries', '0'),
    act.hide('lean-jidoka-out-a', 'none'),
    act.hide('lean-jidoka-out-b', 'none'),
    act.hide('lean-jidoka-out-c', 'none'),
    act.hide('lean-jidoka-confetti', 'none'),
    act.show('lean-jidoka-out-init', 'none'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);

  interact(p, 'pageEnter', [
    act.setVar('lean_andon_pick', ''),
    act.setVar('lean_andon_tries', '0'),
    act.show('lean-jidoka-out-init', 'none'),
    act.hide('lean-jidoka-out-a', 'none'),
    act.hide('lean-jidoka-out-b', 'none'),
    act.hide('lean-jidoka-out-c', 'none'),
    act.hide('lean-jidoka-confetti', 'none'),
  ]);
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [scenario, 'slideInLeft', 0, 600],
    [optionBtns[0], 'zoomIn', 0, 460],
    [optionBtns[1], 'zoomIn', 160, 460],
    [optionBtns[2], 'zoomIn', 200, 460],
    [outInit, 'fadeIn', 260, 500],
    [readout, 'slideInRight', 220, 520],
    [andonQuiz, 'riseIn', 280, 560],
    [resetBtn, 'zoomIn', 540, 440],
    [hintText, 'fadeIn', 580, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这是自働化与安灯的情景分支决策。情景：上午 10:24，装配线扭矩枪报警，连续 2 件螺栓扭矩偏低（标准 18±2 N·m，实测 14 / 15），线上还有 40 件在制品，后工序停线等件，班组长在 30 米外。三个选项：A 继续生产、B 隔离后放行、C 停线呼叫支援。请学生先选，再讨论后果：A 会让不良流出，最后整批 40 件追溯返工 480 分钟；B 隔离了可疑品，但漂移根因没消除，一小时后又会继续产生不良；C 正确——拉安灯停线、隔离最近 2 件并追溯到上次点检、维修校准扭矩枪、首件确认后复产。右侧快问：自働化的「働」是带人字旁的动作，含义是赋予设备发现异常并自动停止的智慧，不是无人化或机器人替代。',
    goal: '能在异常情景中做出符合自働化原则的决策：立即停线、隔离可疑品、追溯并消除根因，理解「働」字的含义。',
    points: [
      '自働化 ≠ 自动化：关键是赋予设备发现异常并自动停止的智慧。',
      '安灯 Andon：异常一出现就停线并呼叫支援，不让不良流向下道工序。',
      '正确处置顺序：停线 → 隔离最近可疑品 → 追溯至上次点检 → 修复根因 → 首件确认后复产。',
      '只隔离不停线，根因未除，不良会继续产生。',
    ],
    question: '为什么不能「隔离后放行」，而是必须停线？',
    answer: '隔离只能拦住已经做出来的可疑品，但扭矩枪漂移的根因还在，继续生产只会不断制造新的不良。停线是为了让问题立即被看见并消除根因，这就是自働化「异常即停」的原则。',
    operation: '点击 A / B / C 三选一查看后果；点「重新决策」可清空选择重来；完成右侧自働化含义快问；按 F 切换全屏。',
    board: '自働化：异常一出现，设备自己停下来叫人；安灯 = 现场的眼睛与声音',
    transition: '光靠停线还不够，能不能让错误「做不出来」？下一页进入质量门闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 闯关 08 · 质量门找不良

function buildQualityPage(): Page {
  const p = page('lean-quality', '闯关 08 · 质量门找不良', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-quality', 20,
    '第 05 章 · 闯关 08 · 质量门找不良',
    '质量门：12 件产品里找出 4 件不良',
    '质量不是检验出来的，是制造出来的；检验的意义是「不流出不良」。请点击存在缺陷的产品（共 4 件），全部找出即通关；点错良品记为误报。',
  );

  const boardBg = shape('roundRect', {
    id: 'lean-quality-board-bg', name: '质量门抽检台底板', x: 120, y: 268, width: 820, height: 476, radius: 28,
    fill: { type: 'linear', color: '#F8FBFA', color2: '#E6F2EE', angle: 160, opacity: 1 },
    stroke: { color: C.line, width: 2 }, shadow: cardShadow,
  });

  const productSpecs: Array<{ id: string; text: string; bad: boolean }> = [
    { id: 'lean-quality-p-a1', text: 'A1 端盖 · 无毛刺', bad: false },
    { id: 'lean-quality-p-a2', text: 'A2 端盖 · 无毛刺', bad: false },
    { id: 'lean-quality-p-a3', text: 'A3 焊点 · 虚焊', bad: true },
    { id: 'lean-quality-p-a4', text: 'A4 焊点 · 饱满', bad: false },
    { id: 'lean-quality-p-b1', text: 'B1 支架 · 尺寸 OK', bad: false },
    { id: 'lean-quality-p-b2', text: 'B2 外壳 · 划伤 4mm', bad: true },
    { id: 'lean-quality-p-b3', text: 'B3 支架 · 尺寸 OK', bad: false },
    { id: 'lean-quality-p-b4', text: 'B4 外壳 · 无划伤', bad: false },
    { id: 'lean-quality-p-c1', text: 'C1 标签 · 型号正确', bad: false },
    { id: 'lean-quality-p-c2', text: 'C2 标签 · 错贴批次', bad: true },
    { id: 'lean-quality-p-d1', text: 'D1 轴套 · 孔径 OK', bad: false },
    { id: 'lean-quality-p-d2', text: 'D2 轴套 · 孔径超差', bad: true },
  ];
  const productBtns = productSpecs.map((spec, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return btn({
      id: spec.id, name: `待检产品 · ${spec.text}`, x: 145 + col * 390, y: 288 + row * 75, width: 370, height: 70,
      label: spec.text, hoverEffect: 'lift',
      style: { background: C.card, hoverBackground: C.orangeSoft, textColor: '#263B37', fontSize: 20, fontWeight: 600, radius: 16, borderColor: C.line, borderWidth: 2, paddingX: 14 },
      shadow: softShadow,
    });
  });

  const readout = t({
    id: 'lean-quality-readout', name: '质量门拦截进度动态文本', x: 120, y: 754, width: 820, height: 38,
    text: '已找出不良：{{lean_qc_found}} / 4　·　误报：{{lean_qc_miss}} 次{{lean_qc_found == \'4\' ? \'　·　质量门关闭，全部拦截！\' : \'\'}}',
    style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
  });

  const okBanner = banner({
    id: 'lean-quality-ok', name: '质量门通关横幅（初始隐藏）', x: 120, y: 800, width: 560, height: 68,
    bg: C.okPale, border: C.okLine, icon: 'check', iconColor: C.ok,
    text: '通关！4 件不良全部拦截在质量门内，没有流到下道工序。', textColor: C.okDark, fontSize: 17.5,
  });
  const warnBanner = banner({
    id: 'lean-quality-warn', name: '误报提示横幅（初始隐藏）', x: 120, y: 800, width: 560, height: 68,
    bg: C.warnPale, border: C.warnLine, icon: 'warning', iconColor: C.warn,
    text: '误报：这件是良品，不符合任何一条不良标准。', textColor: C.warnInk, fontSize: 18,
  });
  const confetti = effect({
    id: 'lean-quality-confetti', name: '质量门通关彩带', x: 120, y: 262, width: 820, height: 490,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 38, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetBtn = ghostBtn({ id: 'lean-quality-reset', name: '重新检查按钮', label: '重新检查', x: 700, y: 808, width: 176, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const hintText = t({
    id: 'lean-quality-hint', name: '质量门操作提示', x: 120, y: 874, width: 820, height: 28,
    text: '提示：先读右下方的四条检验标准，再逐件比对；误报越少，检验越精准。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const qcQuiz = quiz({
    id: 'lean-qc-quiz', name: '防错装置作用快问', x: 960, y: 268, width: 850, height: 410,
    prefix: '随堂练习 · 防错 Poka-yoke',
    question: '防错装置（Poka-yoke）最核心的作用是？',
    options: [
      { id: 'lean-qc-opt-a', text: '在错误发生的瞬间阻止或报警，让作业不可能做错', correct: true },
      { id: 'lean-qc-opt-b', text: '提高检验员抽检的比例和速度', correct: false },
      { id: 'lean-qc-opt-c', text: '把不良品挑出来放到返工区', correct: false },
      { id: 'lean-qc-opt-d', text: '记录不良数据，用于月底考核', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_qc_quiz',
    explanation: '防错＝源头防呆：用限位、传感器、计数、颜色与形状防错，让错误要么做不出来、要么立刻被发现，不依赖人的注意力。',
    correctText: '答对了！防错让错误「做不出」或「立刻被发现」。',
    wrongText: '再想想：防错是在错误发生前或发生瞬间起作用，还是事后挑选？',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 22, radius: 20 },
    shadow: cardShadow,
  });

  const standards = group(
    [
      shape('roundRect', { id: 'lean-quality-std-bg', name: '质量门检验标准底板', x: 0, y: 0, width: 850, height: 202, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'lean-quality-std-title', name: '质量门检验标准标题', x: 26, y: 18, width: 790, height: 40, text: '质量门四查（本次抽检依据）', style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-quality-std-text', name: '质量门检验标准正文', x: 26, y: 68, width: 800, height: 124, text: '① 外观：划伤长度 > 3mm 判不良　　② 焊接：虚焊 / 未熔合判不良\n③ 标签：型号或批次错贴判不良　④ 尺寸：孔径超出公差判不良', style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.8, wrap: true } }),
    ],
    { id: 'lean-quality-std', name: '质量门检验标准卡片', x: 960, y: 694, width: 850, height: 202 },
  );

  const { prev, next } = navRow('lean-quality', 'TPM 与 OEE', 'lean-tpm', 340);
  const footer = pageFooter('lean-quality-footer', 20, '闯关 08 · 质量门找不良 · 防错 Poka-yoke · 质量三不');

  add(
    p, kicker, num, title, sub, boardBg, ...productBtns, readout, okBanner, warnBanner, confetti,
    resetBtn, hintText, qcQuiz, standards, prev, next, footer,
  );

  productBtns.forEach((button, idx) => {
    const spec = productSpecs[idx];
    if (spec.bad) {
      interact(button, 'click', [
        act.audio('lean-audio-click', false),
        act.hide(button.id, 'fade'),
        act.addVar('lean_qc_found', '1'),
        act.hide('lean-quality-warn', 'fade'),
        act.branch(
          when('lean_qc_found', 'eq', '4'),
          [
            act.show('lean-quality-ok', 'pop'),
            act.show('lean-quality-confetti', 'none'),
            act.audio('lean-audio-success', false),
          ],
          [],
        ),
      ]);
    } else {
      interact(button, 'click', [
        act.branch(
          when('lean_qc_found', 'lt', '4'),
          [
            act.audio('lean-audio-alert', false),
            act.addVar('lean_qc_miss', '1'),
            act.show('lean-quality-warn', 'pop'),
            act.wait(1500),
            act.hide('lean-quality-warn', 'fade'),
          ],
          [],
        ),
      ]);
    }
    clickPop(button, 240);
  });

  const resetActions: Action[] = [
    act.setVar('lean_qc_found', '0'),
    act.setVar('lean_qc_miss', '0'),
    act.hide('lean-quality-ok', 'none'),
    act.hide('lean-quality-warn', 'none'),
    act.hide('lean-quality-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetActions, act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetActions);
  interact(p, 'keyDown', [...resetActions, act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [boardBg, 'zoomIn', 0, 600],
    [productBtns[0], 'zoomIn', 0, 420],
    ...productBtns.slice(1).map((b, i) => [b, 'zoomIn', 120 + i * 22, 400] as [SceneNode, string, number, number]),
    [qcQuiz, 'slideInRight', 240, 580],
    [readout, 'fadeIn', 300, 460],
    [standards, 'riseIn', 360, 540],
    [resetBtn, 'zoomIn', 420, 440],
    [hintText, 'fadeIn', 460, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这是质量门找不良闯关。左侧抽检台有 12 件产品，其中 4 件不良：A3 焊点虚焊、B2 外壳划伤 4mm、C2 标签错贴批次、D2 轴套孔径超差。请学生对照右下角「质量门四查」标准逐件比对：外观划伤 > 3mm 判不良、焊接虚焊或未熔合判不良、标签型号或批次错贴判不良、孔径超公差判不良。点中不良品，该件被拦截、进度加一；4 件全部找出即通关并撒彩带。点到良品会记 1 次误报并提示——误报越少，说明检验越精准。完成后做右侧快问：防错 Poka-yoke 的核心作用是在错误发生瞬间阻止或报警，让作业不可能做错，而不是事后挑选。可以再补充生活中与产线上的防错例子：USB 接口形状、缺料传感器、扫码防错。',
    goal: '能依据检验标准准确识别不良品，理解「不流出不良」的质量门思想，以及防错装置的核心作用。',
    points: [
      '质量门的作用是拦截不良、不让它流到下道工序；首件、自检、互检、终检层层把关。',
      '4 件不良：A3 焊点虚焊、B2 外壳划伤 4mm、C2 标签错贴批次、D2 孔径超差。',
      '防错 Poka-yoke：让错误做不出、或立刻被发现，不依赖人的注意力。',
      '误报也是有成本的：检验要有明确标准，才能又快又准。',
    ],
    question: '为什么说「靠检验员盯出来」的质量不可靠？',
    answer: '人长时间做重复检验会疲劳，注意力下降，漏检率上升；而且检验是事后把关，不良已经产生。更可靠的是把质量做进工序：防错装置 + 自働化停线 + 标准作业，检验只是最后一道防线。',
    operation: '点击左侧你认为有缺陷的产品（共 4 件）；点「重新检查」或按 R 可重置；完成右侧防错快问并阅读质量门四查；按 F 切换全屏。',
    board: '质量门四查：外观 · 焊接 · 标签 · 尺寸　｜　防错：让错误做不出、藏不住',
    transition: '检验和防错能拦住不良，可如果设备老停、老坏，一切都白搭——下一页算一算 OEE。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 TPM 与 OEE

function buildTpmPage(): Page {
  const p = page('lean-tpm', 'TPM 与 OEE：设备综合效率', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-tpm', 21,
    '第 05 章 · TPM 与 OEE 设备综合效率',
    'TPM 与 OEE：设备稳定，才是质量的底盘',
    'TPM 全员生产维护追求「零故障、零不良、零事故」。OEE 衡量设备真正创造价值的比例：拖动三个滑块，看 OEE 怎么变。',
  );

  const calcBg = shape('roundRect', { id: 'lean-oee-calc-bg', name: 'OEE 计算器底板', x: 120, y: 268, width: 850, height: 628, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const calcTitle = t({
    id: 'lean-oee-calc-title', name: 'OEE 计算器标题', x: 150, y: 284, width: 790, height: 40,
    text: 'OEE 计算器 · 拖动滑块调整三个因子',
    style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
  });
  const calcSub = t({
    id: 'lean-oee-calc-sub', name: 'OEE 公式说明', x: 150, y: 324, width: 790, height: 30,
    text: 'OEE = 时间开动率 A × 性能开动率 P × 合格品率 Q',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false },
  });

  const sliderA = slider({
    id: 'lean-oee-slider-a', name: '时间开动率滑块', x: 150, y: 362, width: 790, height: 92,
    label: '时间开动率 A（停机损失已扣除）', min: 50, max: 100, step: 1, value: 88, unit: '%', decimals: 0,
    showValue: true, variableName: 'lean_oee_a', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.orange, thumbColor: C.ink, textColor: C.ink, fontSize: 19,
  });
  const sliderP = slider({
    id: 'lean-oee-slider-p', name: '性能开动率滑块', x: 150, y: 460, width: 790, height: 92,
    label: '性能开动率 P（速度损失与小停顿）', min: 50, max: 100, step: 1, value: 92, unit: '%', decimals: 0,
    showValue: true, variableName: 'lean_oee_p', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.teal, thumbColor: C.ink, textColor: C.ink, fontSize: 19,
  });
  const sliderQ = slider({
    id: 'lean-oee-slider-q', name: '合格品率滑块', x: 150, y: 558, width: 790, height: 92,
    label: '合格品率 Q（不良与返工损失）', min: 50, max: 100, step: 1, value: 97, unit: '%', decimals: 0,
    showValue: true, variableName: 'lean_oee_q', syncFromVariable: true,
    trackColor: '#DCE8E3', fillColor: C.ok, thumbColor: C.ink, textColor: C.ink, fontSize: 19,
  });

  const oeeReadout = t({
    id: 'lean-oee-readout', name: 'OEE 动态计算结果', x: 150, y: 666, width: 790, height: 120,
    text: '当前 OEE = {{lean_oee_a}}% × {{lean_oee_p}}% × {{lean_oee_q}}% = {{round(lean_oee_a * lean_oee_p * lean_oee_q / 10000, 1)}}%\n{{round(lean_oee_a * lean_oee_p * lean_oee_q / 10000, 1) >= 85 ? \'世界级水平（≥ 85%）：继续保持，向 90% 挑战\' : round(lean_oee_a * lean_oee_p * lean_oee_q / 10000, 1) >= 65 ? \'良好水平（65%～85%）：找出最大的一项损失，优先改善\' : \'偏低（< 65%）：先查停机与速度损失，设备基础管理要跟上\'}}',
    background: { type: 'solid', color: C.ink }, radius: 20, padding: 12,
    style: { fontSize: 19.5, fontWeight: 700, color: C.onDark, lineHeight: 1.65, valign: 'middle', wrap: true },
  });

  const resetBtn = ghostBtn({ id: 'lean-oee-reset', name: '恢复默认值按钮', label: '恢复默认值', x: 150, y: 802, width: 230, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const hintText = t({
    id: 'lean-oee-hint', name: 'OEE 操作提示', x: 400, y: 810, width: 550, height: 40,
    text: '默认 88% × 92% × 97% ≈ 78.5%；拖动滑块，看看哪个因子对 OEE 最敏感。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const lossChart = chart({
    id: 'lean-oee-chart', name: '设备六大损失柱状图', x: 1010, y: 268, width: 800, height: 300,
    chartType: 'bar', title: '设备六大损失：每班损失时间（分钟）',
    categories: ['换型', '故障', '小停顿', '速度损失', '不良', '报废'],
    series: [{ name: '损失时间', values: [42, 28, 18, 35, 22, 12], color: C.orange }],
    options: {
      palette: [C.orange, C.teal, C.gold, C.mint], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 50, smooth: false, pointRadius: 4, valuePrefix: '', valueSuffix: ' 分',
      fontSize: 14, titleSize: 19, titleColor: C.ink, textColor: '#4A625C', axisColor: '#B7CFC6', gridColor: '#E0ECE7',
      barRadius: 8, background: C.card, radius: 20, padding: 18, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const oeeQuiz = quiz({
    id: 'lean-oee-quiz', name: 'OEE 计算练习', x: 1010, y: 584, width: 800, height: 312,
    prefix: '随堂练习 · OEE 计算',
    question: '某设备时间开动率 90%、性能开动率 95%、合格品率 98%，OEE 约为多少？',
    options: [
      { id: 'lean-oee-opt-a', text: '83.8%', correct: true },
      { id: 'lean-oee-opt-b', text: '92.5%', correct: false },
      { id: 'lean-oee-opt-c', text: '78.4%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_oee_quiz',
    explanation: 'OEE = 90% × 95% × 98% ≈ 83.8%。三个因子相乘，任何一个偏低都会把 OEE 拉下来——停机、降速与不良要一起管。',
    correctText: '答对了！0.90 × 0.95 × 0.98 ≈ 83.8%。',
    wrongText: '再算算：OEE 是三个百分比相乘，不是相加或取平均。',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-tpm', '第 06 章 · 改善与标准', 'lean-ch06', 400);
  const footer = pageFooter('lean-tpm-footer', 21, 'TPM 全员生产维护 · OEE = A × P × Q · 设备六大损失');

  add(p, kicker, num, title, sub, calcBg, calcTitle, calcSub, sliderA, sliderP, sliderQ, oeeReadout, resetBtn, hintText, lossChart, oeeQuiz, prev, next, footer);

  const resetOee: Action[] = [act.setVar('lean_oee_a', '88'), act.setVar('lean_oee_p', '92'), act.setVar('lean_oee_q', '97')];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetOee, act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetOee);
  interact(p, 'keyDown', [...resetOee, act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [calcBg, 'zoomIn', 0, 600],
    [calcTitle, 'fadeIn', 0, 460],
    [calcSub, 'fadeIn', 100, 440],
    [sliderA, 'slideInLeft', 140, 520],
    [sliderP, 'slideInLeft', 180, 520],
    [sliderQ, 'slideInLeft', 220, 520],
    [lossChart, 'slideInRight', 160, 580],
    [oeeReadout, 'zoomIn', 280, 500],
    [oeeQuiz, 'riseIn', 300, 560],
    [resetBtn, 'zoomIn', 420, 440],
    [hintText, 'fadeIn', 460, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页讲 TPM 与 OEE。TPM 是全员生产维护，追求设备「零故障、零不良、零事故」，核心是自主保全：操作工自己清扫、点检、加油、紧固，把小异常消灭在萌芽。OEE（设备综合效率）= 时间开动率 A × 性能开动率 P × 合格品率 Q。请学生拖动左侧三个滑块：默认 88% × 92% × 97% ≈ 78.5%（良好水平）；把任意一个因子拖到 70%，看 OEE 掉得多快——三个因子相乘，任何一个短板都会把整体拉下来。右侧柱状图是设备六大损失：换型 42 分钟、故障 28、小停顿 18、速度损失 35、不良 22、报废 12——换型损失最大，正好呼应上一章的 SMED。最后完成快问：90% × 95% × 98% ≈ 83.8%。',
    goal: '理解 TPM 的全员参与与自主保全，掌握 OEE 公式并能根据三个因子分析设备损失。',
    points: [
      'OEE = 时间开动率 A × 性能开动率 P × 合格品率 Q；世界级水平约 85% 以上。',
      '默认 88% × 92% × 97% ≈ 78.5%；任一因子下降都会成倍拉低 OEE。',
      '设备六大损失：换型、故障、小停顿、速度损失、不良、报废。',
      'TPM 八大支柱中与一线最相关的是自主保全：清扫即点检，点检即发现异常。',
    ],
    question: '为什么说「清扫就是点检」？',
    answer: '操作工每天亲手擦拭、清扫设备时，最容易摸到漏油、松动、异响、发热等异常，及时紧固、加油或报修，就把故障消灭在萌芽状态——设备干净、稳定，质量与效率才有保障。',
    operation: '拖动左侧三个滑块观察 OEE 与等级变化；点「恢复默认值」或按 R 重置；阅读右侧六大损失柱状图并完成 OEE 计算练习；按 F 切换全屏。',
    board: 'OEE = A × P × Q；设备稳定是质量的底盘，清扫就是点检',
    transition: '工具都学完了，怎么让改善持续发生、不反弹？下一页进入第 6 章：改善与标准。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 第 06 章 · 改善与标准（章节）

function buildChapter6Page(): Page {
  const p = page('lean-ch06', '第 06 章 · 改善与标准（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch06-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.mint, opacity: 0.08 } });
  const glowB = shape('ellipse', { id: 'lean-ch06-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.orange, opacity: 0.1 } });

  const { kicker, num, title, sub } = header(
    'lean-ch06', 22,
    'CHAPTER 06 / 07 · 改善与标准',
    '改善与标准：让好做法留下来',
    '本章 4 页 · 约 8 分钟 · PDCA 与 5-Why 填空、改善提案现场投票、标准作业三要素与术语记忆翻牌',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch06-big', name: '章节大号数字 06', x: 118, y: 132, width: 190, height: 150,
    text: '06', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.mint, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-ch06-card-1', iconName: 'refresh', tone: C.orange, tag: '第 23 页', title: 'PDCA 与 5-Why', desc: '补齐 PDCA 循环的 P 与 A，用 5-Why 追到根因，再用一段 Python 代码算产线平衡率。' },
    { id: 'lean-ch06-card-2', iconName: 'thumbsUp', tone: C.mint, tag: '第 24 页', title: '改善提案投票', desc: '三张入围提案卡现场投票，实时计票，最后公布本期改善提案冠军并进行点评。' },
    { id: 'lean-ch06-card-3', iconName: 'book', tone: C.orangeBright, tag: '第 25 页', title: '标准作业与记忆翻牌', desc: '补齐标准作业三要素，再翻开六张术语记忆卡，把节拍、看板、安灯、防错、SMED 刻进记忆。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '章节预告卡底板', x: 0, y: 0, width: 540, height: 226, radius: 26, fill: { type: 'linear', color: '#15423D', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '章节预告图标', x: 26, y: 24, width: 56, height: 56, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-tag`, name: '章节预告页码', x: 360, y: 34, width: 152, height: 34, text: spec.tag, style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-title`, name: '章节预告标题', x: 28, y: 102, width: 484, height: 44, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-desc`, name: '章节预告说明', x: 28, y: 150, width: 486, height: 66, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `章节预告 · ${spec.title}`, x: 120 + i * 560, y: 330, width: 540, height: 226 },
  ));

  const kaizenBanner = group(
    [
      shape('roundRect', { id: 'lean-ch06-banner-bg', name: '改善格言底板', x: 0, y: 0, width: 1680, height: 108, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: C.mint, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch06-banner-icon', name: '改善格言图标', x: 26, y: 30, width: 48, height: 48, icon: 'lightbulb', color: C.mint, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-ch06-banner-text', name: '改善格言文字', x: 96, y: 0, width: 1560, height: 108, text: '改善格言：没有标准就没有改善——标准是改善的起点，改善是标准的终点', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-ch06-banner', name: '改善格言横幅', x: 120, y: 588, width: 1680, height: 108 },
  );

  const ch6Progress = progress({
    id: 'lean-ch06-progress', name: '课程进度条', x: 120, y: 736, width: 900, height: 32,
    value: 86, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch06-progress-cap', name: '课程进度说明', x: 120, y: 780, width: 1200, height: 44,
    text: '课程进度：第 6 / 7 章（约 86%）。PDCA 让改善有章法，提案让改善有动力，标准让改善不反弹。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch06', 'PDCA 与数据说话', 'lean-pdca', 360, { dark: true });
  const footer = pageFooter('lean-ch06-footer', 22, 'CHAPTER 06 · 改善与标准 · PDCA · 改善提案 · 标准作业', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...cards, kaizenBanner, ch6Progress, progressCap, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...cards.map((card, i) => [card, 'riseIn', 180 + i * 90, 540] as [SceneNode, string, number, number]),
    [kaizenBanner, 'slideInLeft', 420, 560],
    [ch6Progress, 'fadeIn', 520, 460],
    [progressCap, 'fadeIn', 560, 460],
    [prev, 'riseIn', 720, 440],
    [next, 'zoomIn', 760, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入第 6 章「改善与标准」。所有工具都学完了，但改善最怕「一阵风」——这一章讲怎么让改善持续发生、成果不反弹。三张预告卡对应三页：第 23 页补齐 PDCA 循环的 P（Plan 计划）和 A（Act 处理），并用 5-Why 追根因、用 Python 代码算一遍产线平衡率；第 24 页做改善提案投票，三张提案现场投票、实时计票；第 25 页补齐标准作业三要素（节拍时间、作业顺序、标准在制品），再翻开六张术语记忆卡。请记住这句改善格言：没有标准就没有改善——标准是改善的起点，改善是标准的终点。',
    goal: '理解 PDCA 循环与 5-Why 追根因的方法，知道改善提案制度与标准作业三要素。',
    points: [
      'PDCA：Plan 计划 → Do 执行 → Check 检查 → Act 处理（标准化或进入下一轮）。',
      '5-Why：连续追问至少五层「为什么」，直到找到可对策的根因。',
      '改善提案制度：让一线员工出主意，提案要有效果、可落地、可复制。',
      '标准作业三要素：节拍时间、作业顺序、标准在制品；标准是改善的起点与终点。',
    ],
    question: '为什么说「没有标准就没有改善」？',
    answer: '没有标准，就不知道什么是「正常」，也无法判断改动之后是变好还是变坏；标准把当前最佳做法固定下来，改善才有对比的基线。改善成功后要写入新标准，否则很快会退回原样。',
    operation: '点击三张预告卡了解各页内容；点击「继续：PDCA 与数据说话」或按 → 进入第 23 页；按 F 切换全屏。',
    board: 'PDCA：P 计划 → D 执行 → C 检查 → A 处理；5-Why 追到可对策的根因',
    transition: '先进入第 23 页：把 PDCA 补完整，再用数据与代码说话。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 PDCA 与数据说话

function buildPdcaPage(): Page {
  const p = page('lean-pdca', 'PDCA 与数据说话', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-pdca', 23,
    '第 06 章 · PDCA 与 5-Why',
    'PDCA：让每一次改善都有章法',
    'Plan 计划 → Do 执行 → Check 检查 → Act 处理。改善不是拍脑袋：用数据找问题、用 5-Why 找根因、用标准固化成果。',
  );

  const pdcaStepper = stepper({
    id: 'lean-pdca-stepper', name: 'PDCA 四步循环步骤条', x: 120, y: 268, width: 850, height: 150,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'lean_pdca_step',
    steps: [
      { id: 'lean-pdca-step-1', title: 'P 计划 Plan', desc: '定目标 · 找要因', icon: 'target' },
      { id: 'lean-pdca-step-2', title: 'D 执行 Do', desc: '小范围试做', icon: 'play' },
      { id: 'lean-pdca-step-3', title: 'C 检查 Check', desc: '对比目标与实绩', icon: 'search' },
      { id: 'lean-pdca-step-4', title: 'A 处理 Act', desc: '标准化 · 再循环', icon: 'refresh' },
    ],
    style: { accent: C.ink, doneColor: C.orange, lineColor: C.line, titleColor: C.ink, descColor: C.body, cardBg: C.card, borderColor: C.rule, titleSize: 19, descSize: 14, radius: 14 },
    shadow: cardShadow,
  });

  const pdcaStatus = t({
    id: 'lean-pdca-status', name: 'PDCA 当前步骤解读', x: 120, y: 430, width: 850, height: 44,
    text: '当前步骤：{{lean_pdca_step == \'0\' ? \'P 计划：用数据定目标、分析要因（5-Why / 鱼骨图）\' : lean_pdca_step == \'1\' ? \'D 执行：按对策小范围试做，记录过程数据\' : lean_pdca_step == \'2\' ? \'C 检查：对比目标与实绩，确认对策是否有效\' : \'A 处理：有效就固化为标准，无效则回到 P 进入下一轮\'}}',
    style: { fontSize: 19, fontWeight: 700, color: C.orangeDeep, valign: 'middle', wrap: false },
  });

  const pdcaBlank = fillBlank({
    id: 'lean-pdca-blank', name: 'PDCA 循环填空题', x: 120, y: 478, width: 850, height: 418,
    prefix: '练习 · PDCA 循环',
    question: 'PDCA 循环中，P 代表 ____（计划：定目标与找要因），D 代表执行（Do），C 代表检查（Check），A 代表 ____（处理：标准化或进入下一轮）。',
    blanks: [
      { id: 'lean-pdca-blank-1', label: '第 1 空 · P（英文或中文）', placeholder: '如：Plan 或 计划', answers: ['plan', '计划'], width: 170 },
      { id: 'lean-pdca-blank-2', label: '第 2 空 · A（英文或中文）', placeholder: '如：Act 或 处理', answers: ['act', '处理', '行动', '改善'], width: 170 },
    ],
    explanation: 'PDCA＝Plan 计划、Do 执行、Check 检查、Act 处理（标准化或再循环）；每转一圈，现场水平就上一个台阶。',
    correctText: '两空全对！P＝Plan 计划，A＝Act 处理。',
    wrongText: '再想想：P 是计划（Plan），A 是处理 / 行动（Act）。',
    variableName: 'lean_pdca_blank',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, inputBg: '#F1F7F4', inputBorder: C.line, focusColor: C.orange, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const whyGroup = group(
    [
      shape('roundRect', { id: 'lean-pdca-why-bg', name: '5-Why 追根因底板', x: 0, y: 0, width: 800, height: 340, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'lean-pdca-why-title', name: '5-Why 标题', x: 26, y: 16, width: 740, height: 40, text: '5-Why 追根因（例：机器突然停了）', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-pdca-why-text', name: '5-Why 五问正文', x: 26, y: 62, width: 750, height: 176, text: '① 为什么停机？—— 过载保险丝熔断\n② 为什么过载？—— 轴承缺润滑\n③ 为什么缺润滑？—— 润滑泵吸不上油\n④ 为什么吸不上油？—— 泵轴磨损松动\n⑤ 为什么磨损？—— 没有过滤器，铁屑进入', style: { fontSize: 18, fontWeight: 500, color: '#263B37', lineHeight: 1.7, wrap: true } }),
      t({ id: 'lean-pdca-why-root', name: '5-Why 根因与对策', x: 26, y: 250, width: 750, height: 72, text: '根因：没有过滤器 → 对策：加装过滤器并纳入日常点检标准', background: { type: 'solid', color: C.mintPale }, radius: 14, padding: 8, style: { fontSize: 18.5, fontWeight: 700, color: C.ink, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-pdca-why', name: '5-Why 追根因卡片', x: 1010, y: 268, width: 800, height: 340 },
  );

  const balanceCode = codeBlock({
    id: 'lean-pdca-code', name: '产线平衡率 Python 代码块', x: 1010, y: 624, width: 800, height: 272,
    language: 'python', filename: 'balance.py',
    code: [
      'takt = 27000 / 540                  # 节拍：450 分钟 ÷ 需求',
      'times = [30, 42, 50, 36, 34]        # 五道工序周期（秒）',
      'bottleneck = max(times)             # 瓶颈 50 秒',
      'balance = sum(times) / (bottleneck * len(times)) * 100',
      'print(f"节拍 {takt:.0f}s，瓶颈 {bottleneck}s，平衡率 {balance:.1f}%")',
      '# 输出：节拍 50s，瓶颈 50s，平衡率 76.8%',
    ].join('\n'),
    showHeader: true, showLineNumbers: true, wrap: false,
    style: { background: '#0E1B1C', headerBg: '#172423', headerColor: '#B7F0E4', textColor: '#E8F0EC', lineNumberColor: '#5B6B67', accent: C.orange, fontSize: 15.5, lineHeight: 1.65, radius: 16, padding: 16 },
    shadow: cardShadow,
  });

  const { prev, next } = navRow('lean-pdca', '改善提案投票', 'lean-kaizen', 340);
  const footer = pageFooter('lean-pdca-footer', 23, 'PDCA 循环 · 5-Why 追根因 · 数据说话 · 产线平衡率 76.8%');

  add(p, kicker, num, title, sub, pdcaStepper, pdcaStatus, pdcaBlank, whyGroup, balanceCode, prev, next, footer);

  interact(p, 'pageEnter', [act.setVar('lean_pdca_step', '0')]);
  interact(p, 'keyDown', [act.setVar('lean_pdca_step', '0'), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [pdcaStepper, 'slideInLeft', 0, 600],
    [pdcaStatus, 'fadeIn', 0, 440],
    [whyGroup, 'slideInRight', 160, 580],
    [pdcaBlank, 'riseIn', 220, 560],
    [balanceCode, 'riseIn', 300, 560],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页讲 PDCA 与数据说话。上方是 PDCA 四步步骤条，可以点击查看每一步的要点：P 计划——用数据定目标、分析要因；D 执行——按对策小范围试做；C 检查——对比目标与实绩；A 处理——有效就固化为标准，无效就回到 P 进入下一轮。请学生完成左下的填空：P＝Plan 计划，A＝Act 处理。右上角用 5-Why 演示追根因：机器停了 → 保险丝熔断 → 轴承缺润滑 → 润滑泵吸不上油 → 泵轴磨损 → 没有过滤器；根因是「没有过滤器」，对策是加装过滤器并纳入点检标准，而不是换根保险丝了事。右下角的 Python 代码用数据说话：takt = 27000/540 = 50 秒，五道工序周期 30/42/50/36/34，瓶颈 50 秒，平衡率 = 192 ÷（50×5）× 100% = 76.8%。',
    goal: '能说出 PDCA 四个阶段的内容，会用 5-Why 追到可对策的根因，并能读懂用代码计算平衡率的例子。',
    points: [
      'PDCA：P 计划（Plan）→ D 执行（Do）→ C 检查（Check）→ A 处理（Act）。',
      '5-Why：至少追问五层「为什么」，直到找到可采取对策的根因；不要停在「保险丝熔断」这类表象。',
      '数据说话：节拍 = 27000 ÷ 540 = 50 秒；平衡率 = 各工序之和 ÷（瓶颈 × 工序数）× 100%。',
      '代码输出：takt 50s、bottleneck 50s、balance 76.8%——与手算一致。',
    ],
    question: '为什么 5-Why 不能只问一两次就停？',
    answer: '问一两次往往停在表象（如「保险丝熔断」「工人粗心」），换掉表象很快会再发生。连续追问到系统性的根因（如缺少过滤器、缺少防错、标准缺失），对策才能一劳永逸。',
    operation: '点击步骤条查看 PDCA 四步要点；在左侧填空卡填入 P 与 A 的名称并提交；阅读右侧 5-Why 与 Python 代码块；按 R 重置本页，按 F 全屏。',
    board: 'PDCA 一圈一圈转：P 用数据定目标，D 小范围试做，C 用数据验证，A 写进标准',
    transition: '有了 PDCA 的方法，还要让一线员工愿意提改善——下一页做改善提案投票。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 闯关 09 · 改善提案投票

function buildKaizenPage(): Page {
  const p = page('lean-kaizen', '闯关 09 · 改善提案投票', gradientMint);

  const { kicker, num, title, sub } = header(
    'lean-kaizen', 24,
    '第 06 章 · 闯关 09 · 改善提案投票',
    '改善提案投票：谁的提案最值得先做？',
    '改善提案制度让每个一线员工都能出主意。三张入围提案卡各有收益与投入，请为你看好的提案投票（可重复投），计票实时更新，最后公布结果。',
  );

  const proposalSpecs = [
    {
      key: 'a', id: 'lean-kaizen-card-a', title: '提案 A · 工序合并消除搬运', tone: C.orangeDeep, iconName: 'layers', iconBg: C.orangeSoft,
      desc: '冲压与焊接之间的暂存取消，两道工序合并到同一工位：每班少走 1.2 公里，在制品减少 40 件，一年省约 18 万元。',
      meta: '投入约 0.5 万元 · 3 天可落地 · 见效快', metaColor: C.orangeDeep, voteLabel: '为 A 投票', voteId: 'lean-kaizen-vote-a', countId: 'lean-kaizen-count-a', countText: '{{lean_vote_a}} 票',
    },
    {
      key: 'b', id: 'lean-kaizen-card-b', title: '提案 B · 防错夹具治漏装', tone: C.teal, iconName: 'shield', iconBg: C.mintSoft,
      desc: '装配工位加装缺件传感器与定位夹具：漏装立即报警停线，预计每月减少返工 60 件，客户投诉清零。',
      meta: '投入约 2 万元 · 2 周落地 · 质量收益大', metaColor: C.teal, voteLabel: '为 B 投票', voteId: 'lean-kaizen-vote-b', countId: 'lean-kaizen-count-b', countText: '{{lean_vote_b}} 票',
    },
    {
      key: 'c', id: 'lean-kaizen-card-c', title: '提案 C · 看板拉动降库存', tone: C.ink3, iconName: 'refresh', iconBg: C.mintSoft,
      desc: '成品超市设定 5 张看板，按消耗补货：成品库存从 12 天降到 4 天，释放资金约 45 万元，腾出场地 30 平方米。',
      meta: '投入约 0.8 万元 · 1 个月见效 · 资金收益大', metaColor: C.ink3, voteLabel: '为 C 投票', voteId: 'lean-kaizen-vote-c', countId: 'lean-kaizen-count-c', countText: '{{lean_vote_c}} 票',
    },
  ];
  const voteButtons: ButtonNode[] = [];
  const cards = proposalSpecs.map((spec, i) => {
    const voteBtn = accentBtn({ id: spec.voteId, name: `投票 · ${spec.title}`, label: spec.voteLabel, x: 278, y: 302, width: 236, height: 60, icon: 'thumbsUp', iconPosition: 'left', fontSize: 20 });
    voteButtons.push(voteBtn);
    return group(
      [
        shape('roundRect', { id: `${spec.id}-bg`, name: '提案卡底板', x: 0, y: 0, width: 540, height: 400, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `${spec.id}-icon`, name: '提案图标', x: 26, y: 24, width: 52, height: 52, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: spec.iconBg }, radius: 15 }),
        t({ id: `${spec.id}-title`, name: '提案标题', x: 26, y: 90, width: 488, height: 44, text: spec.title, style: { fontSize: 23.5, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
        t({ id: `${spec.id}-desc`, name: '提案说明', x: 26, y: 140, width: 488, height: 88, text: spec.desc, style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true } }),
        t({ id: `${spec.id}-meta`, name: '提案收益与投入', x: 26, y: 232, width: 488, height: 34, text: spec.meta, style: { fontSize: 16.5, fontWeight: 700, color: spec.metaColor, valign: 'middle', wrap: false } }),
        t({ id: spec.countId, name: '提案实时票数', x: 26, y: 286, width: 226, height: 86, text: spec.countText, style: { fontSize: 46, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
        voteBtn,
      ],
      { id: spec.id, name: `提案卡 ${spec.key.toUpperCase()} · ${spec.title}`, x: 120 + i * 560, y: 268, width: 540, height: 400 },
    );
  });

  const tallyReadout = t({
    id: 'lean-kaizen-readout', name: '实时计票动态文本', x: 120, y: 692, width: 850, height: 86,
    text: '当前票数：A {{lean_vote_a}} 票 · B {{lean_vote_b}} 票 · C {{lean_vote_c}} 票（共 {{lean_vote_a + lean_vote_b + lean_vote_c}} 票）\n{{lean_vote_a + lean_vote_b + lean_vote_c == 0 ? \'还没有人投票：点提案卡上的「投票」按钮，票数会实时更新。\' : \'投票进行中：计票实时更新，点「公布计票结果」揭晓本期冠军提案。\'}}',
    style: { fontSize: 20.5, fontWeight: 700, color: C.ink, lineHeight: 1.6, valign: 'middle', wrap: false },
  });

  const publishBtn = accentBtn({ id: 'lean-kaizen-publish', name: '公布计票结果按钮', label: '公布计票结果', x: 990, y: 692, width: 330, height: 64, icon: 'trophy', iconPosition: 'left', fontSize: 22 });
  const resetBtn = ghostBtn({ id: 'lean-kaizen-reset', name: '重新投票按钮', label: '重新投票', x: 1336, y: 692, width: 210, height: 64, icon: 'refresh', iconPosition: 'left', fontSize: 21 });

  const resultBanner = group(
    [
      shape('roundRect', { id: 'lean-kaizen-result-bg', name: '计票结果底板', x: 0, y: 0, width: 1680, height: 106, radius: 24, fill: { type: 'linear', color: '#16443F', color2: '#0F2E2B', angle: 150, opacity: 1 }, stroke: { color: C.orange, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-kaizen-result-icon', name: '计票结果图标', x: 24, y: 28, width: 50, height: 50, icon: 'trophy', color: C.orangeBright, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-kaizen-result-text', name: '计票结果动态文字', x: 92, y: 6, width: 1560, height: 94, text: '计票结果：A {{lean_vote_a}} 票 · B {{lean_vote_b}} 票 · C {{lean_vote_c}} 票 · 共 {{lean_vote_a + lean_vote_b + lean_vote_c}} 票　{{lean_vote_a + lean_vote_b + lean_vote_c == 0 ? \'还没有票——先点投票按钮再公布吧！\' : lean_vote_a > lean_vote_b && lean_vote_a > lean_vote_c ? \'领先：提案 A · 工序合并消除搬运\' : lean_vote_b > lean_vote_c && lean_vote_b > lean_vote_a ? \'领先：提案 B · 防错夹具治漏装\' : lean_vote_c > lean_vote_a && lean_vote_c > lean_vote_b ? \'领先：提案 C · 看板拉动降库存\' : \'票数打平：请现场评审或进入下一轮投票\'}}', style: { fontSize: 22, fontWeight: 700, color: C.onDark, lineHeight: 1.5, valign: 'middle', wrap: true } }),
    ],
    { id: 'lean-kaizen-result', name: '计票结果横幅（初始隐藏）', x: 120, y: 790, width: 1680, height: 106, visible: false },
  );

  const confetti = effect({
    id: 'lean-kaizen-confetti', name: '公布计票彩带', x: 120, y: 262, width: 1680, height: 500,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, C.card], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, next } = navRow('lean-kaizen', '标准作业记忆翻牌', 'lean-standard', 360);
  const footer = pageFooter('lean-kaizen-footer', 24, '闯关 09 · 改善提案投票 · 实时计票 · 提案点评');

  add(p, kicker, num, title, sub, ...cards, tallyReadout, publishBtn, resetBtn, resultBanner, confetti, prev, next, footer);

  voteButtons.forEach((voteBtn, idx) => {
    const spec = proposalSpecs[idx];
    interact(voteBtn, 'click', [
      act.audio('lean-audio-click', false),
      act.addVar(`lean_vote_${spec.key}`, '1'),
    ]);
    clickPop(voteBtn, 280);
  });

  interact(publishBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.show('lean-kaizen-result', 'pop'),
    act.show('lean-kaizen-confetti', 'none'),
    act.audio('lean-audio-success', false),
  ]);
  clickPop(publishBtn);

  const resetVotes: Action[] = [
    act.setVar('lean_vote_a', '0'),
    act.setVar('lean_vote_b', '0'),
    act.setVar('lean_vote_c', '0'),
    act.hide('lean-kaizen-result', 'none'),
    act.hide('lean-kaizen-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetVotes, act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetVotes);
  interact(p, 'keyDown', [...resetVotes, act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [cards[0], 'riseIn', 0, 560],
    [cards[1], 'riseIn', 0, 560],
    [cards[2], 'riseIn', 140, 560],
    [tallyReadout, 'fadeIn', 220, 460],
    [publishBtn, 'zoomIn', 280, 460],
    [resetBtn, 'zoomIn', 320, 460],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这是改善提案投票闯关。改善提案制度是精益文化的一部分：鼓励一线员工发现浪费、提出对策，被采纳的提案给予奖励并公示。本期三张入围提案卡：A 工序合并消除搬运——投入约 0.5 万元、3 天落地，年省约 18 万元，见效最快；B 防错夹具治漏装——投入约 2 万元、2 周落地，每月减少返工 60 件，质量收益大；C 看板拉动降库存——投入约 0.8 万元，库存从 12 天降到 4 天，释放资金约 45 万元，资金收益最大。请学生先讨论再点「为 A/B/C 投票」，票数实时更新，可以重复投；点「公布计票结果」会弹出计票结果横幅并撒彩带。最后一起点评：三张提案各有侧重，如果只能先做一张，你会选哪张？为什么？可以引导：先用「投入小、见效快」的 A 起步，再用 C 释放资金，B 解决质量底线。',
    goal: '理解改善提案制度的运作方式，能从收益、投入、见效周期三个维度评估并投票选择改善提案。',
    points: [
      '改善提案制度：全员参与、被采纳有奖励、结果公示——让改善有持续动力。',
      '提案 A 工序合并：投入 0.5 万、3 天落地、年省 18 万（见效快、投入低）。',
      '提案 B 防错夹具：投入 2 万、2 周落地、每月少返工 60 件（质量收益大）。',
      '提案 C 看板拉动：投入 0.8 万、库存 12 天→4 天、释放资金 45 万（资金收益大）。',
    ],
    question: '如果预算只够先做一个提案，你会选哪张？理由是什么？',
    answer: '没有标准答案，但要有依据：若想快速见效并鼓舞士气，选 A（投入小、3 天落地）；若客户投诉压力大，选 B（守住质量底线）；若现金流紧张，选 C（释放 45 万资金）。好的决策要说出评价维度：收益、投入、见效周期、风险。',
    operation: '点击提案卡上的「为 A/B/C 投票」按钮投票（可重复投，票数实时更新）；点「公布计票结果」查看计票横幅；点「重新投票」或按 R 清零重投；按 F 全屏。',
    board: '改善提案评价四问：收益多大？投入多少？多久见效？风险在哪？',
    transition: '提案要能落地、能持续，就得写进标准——下一页用六张记忆翻牌复习标准作业与核心术语。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 闯关 10 · 标准作业与术语记忆翻牌

function buildStandardPage(): Page {
  const p = page('lean-standard', '闯关 10 · 标准作业与术语记忆翻牌', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-standard', 25,
    '第 06 章 · 闯关 10 · 标准作业记忆翻牌',
    '标准作业与术语翻牌：把精益刻进记忆',
    '标准作业 = 节拍时间 + 作业顺序 + 标准在制品。先补齐标准作业三要素，再翻开六张记忆卡复习核心术语。',
  );

  const stdBlank = fillBlank({
    id: 'lean-std-blank', name: '标准作业三要素填空题', x: 120, y: 268, width: 820, height: 384,
    prefix: '练习 · 标准作业三要素',
    question: '标准作业三要素：____（客户需要的节奏，决定产线心跳）、____（手的移动顺序）、标准在制品（工序间最少在制品）。',
    blanks: [
      { id: 'lean-std-blank-1', label: '第 1 空 · 客户需要的节奏', placeholder: '如：节拍时间', answers: ['节拍时间', '节拍', 'takt', 'takt time', 'takt时间'], width: 200 },
      { id: 'lean-std-blank-2', label: '第 2 空 · 手的移动顺序', placeholder: '如：作业顺序', answers: ['作业顺序', '作业次序', '顺序'], width: 200 },
    ],
    explanation: '标准作业三要素＝节拍时间（Takt Time）、作业顺序（作业者移动与作业的先后顺序）、标准在制品（工序间必要的最少在制品）。',
    correctText: '两空全对！标准作业三要素＝节拍时间、作业顺序、标准在制品。',
    wrongText: '再想想：第一空是客户需要的节奏，第二空是作业者双手移动的顺序。',
    variableName: 'lean_std_blank',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, inputBg: '#F1F7F4', inputBorder: C.line, focusColor: C.orange, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const memoCounter = t({
    id: 'lean-standard-counter', name: '记忆翻牌进度动态文本', x: 120, y: 662, width: 820, height: 60,
    text: '已翻开记忆卡：{{lean_memo_flips}} / 6 张　{{lean_memo_flips == \'6\' ? \'· 六张全部翻完，核心术语已集齐！\' : \'· 点击右侧卡片翻开定义，满 6 张通关\'}}',
    background: { type: 'solid', color: C.ink }, radius: 18, padding: 8,
    style: { fontSize: 19.5, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false },
  });
  const resetBtn = ghostBtn({ id: 'lean-standard-reset', name: '重置翻牌按钮', label: '重置本页', x: 120, y: 738, width: 176, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  const hintText = t({
    id: 'lean-standard-hint', name: '翻牌操作提示', x: 316, y: 744, width: 624, height: 40,
    text: '先完成填空并提交，再点击右侧卡片翻面；翻牌进度满 6 张自动通关。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });
  const mnemonic = chip({ id: 'lean-standard-mnemonic', text: '口诀：节拍定节奏 · 顺序定路线 · 在制品定底线', x: 120, y: 806, width: 820, height: 46, bg: C.orangeSoft, color: C.orangeInk, size: 19 });

  const memoSame = [
    { front: { background: C.ink, color: C.onDark, accent: C.orange }, back: { background: C.cream, color: C.ink, accent: C.teal } },
    { front: { background: C.orange, color: '#241204', accent: C.ink }, back: { background: C.cream, color: C.ink, accent: C.teal } },
    { front: { background: C.ink2, color: C.onDark, accent: C.mint }, back: { background: C.cream, color: C.ink, accent: C.teal } },
  ];
  const memoSpecs = [
    { id: 'lean-standard-flip-1', title: '节拍时间', frontBody: 'Takt Time · 点击翻面看定义', backBody: '可用工作时间 ÷ 客户需求量，决定产线的心跳节奏。' },
    { id: 'lean-standard-flip-2', title: '看板', frontBody: 'Kanban · 点击翻面看定义', backBody: '拉动信号卡：没有看板不生产，按看板数量补货。' },
    { id: 'lean-standard-flip-3', title: '安灯', frontBody: 'Andon · 点击翻面看定义', backBody: '异常呼叫系统：一拉就停线亮灯，呼叫支援。' },
    { id: 'lean-standard-flip-4', title: '防错', frontBody: 'Poka-yoke · 点击翻面看定义', backBody: '源头防呆：让错误做不出、或立刻被发现。' },
    { id: 'lean-standard-flip-5', title: 'SMED', frontBody: '快速换模 · 点击翻面看定义', backBody: '区分内外部作业、内转外、简化内部，10 分钟内换模。' },
    { id: 'lean-standard-flip-6', title: '标准作业', frontBody: 'Standard Work · 点击翻面看定义', backBody: '节拍时间 + 作业顺序 + 标准在制品，固化的最佳作业方法。' },
  ];
  const memoCards = memoSpecs.map((spec, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tone = memoSame[i % 3];
    return flip({
      id: spec.id, name: `记忆翻牌 · ${spec.title}`, x: 960 + col * 290, y: 268 + row * 286, width: 270, height: 272,
      radius: 20, titleSize: 24, bodySize: 14.5, hint: '点击翻面', shadow: cardShadow,
      front: { title: spec.title, body: spec.frontBody, ...tone.front },
      back: { title: spec.title, body: spec.backBody, ...tone.back },
    });
  });

  const okBanner = banner({
    id: 'lean-standard-ok', name: '翻牌通关横幅（初始隐藏）', x: 960, y: 840, width: 850, height: 56,
    bg: C.okPale, border: C.okLine, icon: 'check', iconColor: C.ok,
    text: '通关！六张记忆卡全部翻完，核心术语已集齐。', textColor: C.okDark, fontSize: 18,
  });
  const confetti = effect({
    id: 'lean-standard-confetti', name: '记忆翻牌通关彩带', x: 960, y: 262, width: 850, height: 634,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, C.ink3], count: 38, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, next } = navRow('lean-standard', '第 07 章 · 落地与实战', 'lean-ch07', 400);
  const footer = pageFooter('lean-standard-footer', 25, '闯关 10 · 标准作业三要素 · 术语记忆翻牌');

  add(p, kicker, num, title, sub, stdBlank, memoCounter, resetBtn, hintText, mnemonic, ...memoCards, okBanner, confetti, prev, next, footer);

  memoCards.forEach((card) => {
    interact(card, 'click', [
      act.audio('lean-audio-click', false),
      act.branch(
        when('lean_memo_flips', 'lt', '6'),
        [
          act.addVar('lean_memo_flips', '1'),
          act.branch(
            when('lean_memo_flips', 'eq', '6'),
            [
              act.show('lean-standard-ok', 'pop'),
              act.show('lean-standard-confetti', 'none'),
              act.audio('lean-audio-success', false),
            ],
            [],
          ),
        ],
        [],
      ),
    ]);
  });

  const resetMemo: Action[] = [
    act.setVar('lean_memo_flips', '0'),
    act.hide('lean-standard-ok', 'none'),
    act.hide('lean-standard-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetMemo, act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetMemo);
  interact(p, 'keyDown', [...resetMemo, act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [stdBlank, 'slideInLeft', 0, 600],
    [memoCards[0], 'card-flip', 0, 560],
    [memoCards[1], 'card-flip', 140, 560],
    [memoCards[2], 'card-flip', 180, 560],
    [memoCards[3], 'card-flip', 220, 560],
    [memoCards[4], 'card-flip', 260, 560],
    [memoCards[5], 'card-flip', 300, 560],
    [memoCounter, 'fadeIn', 340, 460],
    [resetBtn, 'zoomIn', 400, 440],
    [hintText, 'fadeIn', 440, 440],
    [mnemonic, 'zoomIn', 480, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页是标准作业与术语记忆翻牌。先看左上的填空：标准作业三要素是节拍时间（客户需要的节奏）、作业顺序（作业者双手移动的顺序）、标准在制品（工序间最少在制品）。请学生填入「节拍时间」和「作业顺序」并提交。口诀：节拍定节奏、顺序定路线、在制品定底线。接下来请学生依次点击右侧六张记忆卡，每张卡正面是术语、背面是定义：节拍时间（可用工作时间 ÷ 客户需求量）、看板（拉动信号卡，没有看板不生产）、安灯（异常呼叫，一拉就停线亮灯）、防错（源头防呆，让错误做不出或立刻被发现）、SMED（区分内外部、内转外、简化内部，10 分钟内换模）、标准作业（三要素固化的最佳作业方法）。六张全部翻完会自动弹出通关横幅并撒彩带。',
    goal: '记住标准作业三要素与六个核心精益术语的定义，能把术语和对应的工具说清楚。',
    points: [
      '标准作业三要素：节拍时间、作业顺序、标准在制品。',
      '节拍时间 = 可用工作时间 ÷ 客户需求量；作业顺序 = 双手移动与作业先后。',
      '看板＝拉动信号；安灯＝异常呼叫；防错＝源头防呆；SMED＝快速换模。',
      '标准作业票要张贴在工位，是培训、审核与改善的共同基线。',
    ],
    question: '标准在制品为什么是「必要的最少数量」，而不是越少越好？',
    answer: '单件流理想是 1 件，但有些工序（如热处理、烘干、设备自动加工）需要夹具同时容纳若干件才能运转，这时必须有最低数量的在制品才能保证连续生产。标准在制品就是满足工艺要求的最少数量，多出来的都是浪费。',
    operation: '在填空卡填入「节拍时间」与「作业顺序」并提交；依次点击右侧六张翻转卡查看定义（翻满 6 张自动通关）；点「重置本页」或按 R 重置；按 F 全屏。',
    board: '标准作业三要素：节拍时间 · 作业顺序 · 标准在制品　｜　没有标准就没有改善',
    transition: '六章工具全部学完！下一页进入最后一章：把精益落到千行百业与你的岗位。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 第 07 章 · 落地与实战（章节）

function buildChapter7Page(): Page {
  const p = page('lean-ch07', '第 07 章 · 落地与实战（章节）', gradientDark);

  const glowA = shape('ellipse', { id: 'lean-ch07-glow-a', name: '章节光晕 A', x: 1220, y: 40, width: 640, height: 640, fill: { type: 'solid', color: C.orange, opacity: 0.08 } });
  const glowB = shape('ellipse', { id: 'lean-ch07-glow-b', name: '章节光晕 B', x: 40, y: 580, width: 520, height: 440, fill: { type: 'solid', color: C.mint, opacity: 0.1 } });

  const { kicker, num, title, sub } = header(
    'lean-ch07', 26,
    'CHAPTER 07 / 07 · 落地与实战',
    '落地与实战：把精益带回你的现场',
    '本章 4 页 · 约 8 分钟 · 精益在千行百业、节拍打地鼠、精益认证快问快答、行动清单',
    { dark: true, titleWidth: 1300 },
  );
  const bigNum = t({
    id: 'lean-ch07-big', name: '章节大号数字 07', x: 118, y: 132, width: 190, height: 150,
    text: '07', style: { fontFamily: SERIF_FONT, fontSize: 126, fontWeight: 800, color: C.orangeBright, lineHeight: 1, wrap: false },
  });
  title.x = 320; title.width = 1260; title.y = 140;
  sub.x = 320; sub.y = 224; sub.width = 1400;

  const cardSpecs = [
    { id: 'lean-ch07-card-1', iconName: 'globe', tone: C.orange, tag: '第 27 页', title: '精益在千行百业', desc: '制造业、医疗、仓储物流、餐饮零售与办公行政——同一套精益逻辑，不同的现场与浪费。' },
    { id: 'lean-ch07-card-2', iconName: 'target', tone: C.mint, tag: '第 28 页', title: '闯关 11 · 节拍打地鼠', desc: '算出节拍，再决定敲几只地鼠：多敲是过量生产，少敲是交付不足，不多不少才合拍。' },
    { id: 'lean-ch07-card-3', iconName: 'trophy', tone: C.orangeBright, tag: '第 29 页', title: '闯关 12 · 精益认证', desc: '90 秒三道必答题：五项原则、节拍计算、自働化含义；答完三题领取精益现场管理认证。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: '章节预告卡底板', x: 0, y: 0, width: 540, height: 226, radius: 26, fill: { type: 'linear', color: '#15423D', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      icon({ id: `${spec.id}-icon`, name: '章节预告图标', x: 26, y: 24, width: 56, height: 56, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 16 }),
      t({ id: `${spec.id}-tag`, name: '章节预告页码', x: 360, y: 34, width: 152, height: 34, text: spec.tag, style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-title`, name: '章节预告标题', x: 28, y: 102, width: 484, height: 44, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: `${spec.id}-desc`, name: '章节预告说明', x: 28, y: 150, width: 486, height: 66, text: spec.desc, style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
    ],
    { id: spec.id, name: `章节预告 · ${spec.title}`, x: 120 + i * 560, y: 330, width: 540, height: 226 },
  ));

  const actionBanner = group(
    [
      shape('roundRect', { id: 'lean-ch07-banner-bg', name: '落地三步底板', x: 0, y: 0, width: 1680, height: 108, radius: 24, fill: { type: 'solid', color: '#15423D' }, stroke: { color: C.mint, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-ch07-banner-icon', name: '落地三步图标', x: 26, y: 30, width: 48, height: 48, icon: 'rocket', color: C.mint, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-ch07-banner-text', name: '落地三步文字', x: 96, y: 0, width: 1560, height: 108, text: '落地三步：明天先做 5S 整理 → 一周内定出节拍与标准 → 一个月内做一轮改善提案', style: { fontSize: 25, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-ch07-banner', name: '落地三步横幅', x: 120, y: 588, width: 1680, height: 108 },
  );

  const ch7Progress = progress({
    id: 'lean-ch07-progress', name: '课程进度条', x: 120, y: 736, width: 900, height: 32,
    value: 100, orientation: 'horizontal', trackColor: '#26564F', fillColor: C.orange, fillColor2: C.orangeBright,
    radius: 16, showLabel: true, labelColor: C.onDarkSoft, fontSize: 18, labelPosition: 'right',
  });
  const progressCap = t({
    id: 'lean-ch07-progress-cap', name: '课程进度说明', x: 120, y: 780, width: 1250, height: 44,
    text: '课程进度：第 7 / 7 章（100%）。学完本章，完成两场收官闯关并领取精益现场管理认证徽章。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-ch07', '精益在千行百业', 'lean-industry', 360, { dark: true });
  const footer = pageFooter('lean-ch07-footer', 26, 'CHAPTER 07 · 落地与实战 · 跨行业精益 · 节拍打地鼠 · 认证快问快答', C.onDarkMuted);

  add(p, glowA, glowB, kicker, bigNum, num, title, sub, ...cards, actionBanner, ch7Progress, progressCap, prev, next, footer);

  enter([
    [kicker, 'riseIn', 0, 440],
    [bigNum, 'zoomIn', 0, 560],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    ...cards.map((card, i) => [card, 'riseIn', 180 + i * 90, 540] as [SceneNode, string, number, number]),
    [actionBanner, 'slideInLeft', 420, 560],
    [ch7Progress, 'fadeIn', 520, 460],
    [progressCap, 'fadeIn', 560, 460],
    [prev, 'riseIn', 720, 440],
    [next, 'zoomIn', 760, 440],
    [footer, 'fadeIn', 940, 400],
  ]);
  loop(glowA, 'pulseLoop', 0);
  bindFullscreenKey(p);

  richNotes(p, {
    minutes: 2,
    script: '进入最后一章「落地与实战」。前面六章把工具都讲完了，但精益真正的考场是你的现场。三张预告卡：第 27 页看精益在制造业、医疗、仓储物流、餐饮零售与办公行政五个行业的应用——同一套逻辑：客户要什么？哪里在等？能不能立刻改？第 28 页是收官闯关「节拍打地鼠」：先算节拍（可用时间 ÷ 客户需求），再决定敲几只地鼠，多敲是过量生产、少敲是交付不足；第 29 页是精益认证快问快答，90 秒三道题，答完领取认证。记住落地三步：明天先做 5S 整理 → 一周内定出节拍与标准 → 一个月内做一轮改善提案。',
    goal: '了解精益在不同行业的应用方式，明确回到岗位后的落地路径。',
    points: [
      '精益逻辑跨行业通用：先定义价值，再看流程哪里在等待与浪费，然后小步快改。',
      '节拍打地鼠：节拍 = 可用时间 ÷ 客户需求；按节拍的数量生产，多与少都是浪费。',
      '精益认证快问快答：五项原则、节拍计算、自働化含义。',
      '落地三步：明天做 5S 整理 → 一周内定节拍与标准 → 一个月内做一轮改善提案。',
    ],
    question: '回到岗位，最容易马上开始的一件事是什么？',
    answer: '回到自己的工位或办公桌走一圈：找出 3 个「一个月没用过」的物品，按要与不要分类贴红牌或收纳——这就是 5S 的第一步整理，不需要预算，也不依赖别人批准。',
    operation: '点击三张预告卡了解各页内容；点击「继续：精益在千行百业」或按 → 进入第 27 页；按 F 切换全屏。',
    board: '落地三步：明天 5S 整理 → 一周内定节拍与标准 → 一个月内做一轮改善提案',
    transition: '先看看别的行业怎么用精益——第 27 页：精益在千行百业。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 精益在千行百业

function buildIndustryPage(): Page {
  const p = page('lean-industry', '精益在千行百业', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-industry', 27,
    '第 07 章 · 精益在千行百业',
    '精益在千行百业：同一套逻辑，不同的现场',
    '精益不是制造业的专利：只要有流程，就有浪费；只要有客户，就有价值。切换五个行业标签，看各自最典型的浪费与工具。',
  );

  const industryTabs = tabs({
    id: 'lean-industry-tabs', name: '五大行业精益应用标签页', x: 120, y: 268, width: 800, height: 400,
    activeIndex: 0, layout: 'left',
    items: [
      { id: 'lean-industry-tab-1', label: '制造业', icon: 'settings', title: '制造业：等待 / 过量生产 / 库存', body: '换型太久就只能大批量生产，等待、库存与搬运连锁出现。工具：5S、看板拉动、SMED、标准作业与自働化；先做 5S 与节拍，再谈流动。' },
      { id: 'lean-industry-tab-2', label: '医疗', icon: 'heart', title: '医疗：排队等待 / 重复检查 / 搬运', body: '挂号、候诊、检查、复诊之间大量等待与重复录入。工具：按节拍预约、单件流（一次只推进一位患者）、防错标识与目视化分诊。' },
      { id: 'lean-industry-tab-3', label: '仓储物流', icon: 'layers', title: '仓储物流：搬运 / 找货 / 库存积压', body: '找货靠记忆、拣货来回跑、库存靠猜。工具：5S 定位与形迹管理、看板补货、动线优化与拣货标准作业，让新人也 30 秒找到货。' },
      { id: 'lean-industry-tab-4', label: '餐饮零售', icon: 'fire', title: '餐饮零售：出餐等待 / 过量备货 / 动作浪费', body: '高峰期出餐慢、备货凭感觉。工具：按节拍出餐（每 N 秒一份）、看板限量备货（卖完再补）、标准动线与工位布局优化。' },
      { id: 'lean-industry-tab-5', label: '办公行政', icon: 'file', title: '办公行政：等待审批 / 重复录入 / 过量报表', body: '一份报销走 5 个审批节点，同一数据填 3 张表。工具：画办公价值流图、减少审批节点、合并表单、设置处理节拍与标准模板。' },
    ],
    style: { accent: C.ink, cardBg: C.card, cardBorder: C.rule, tabBg: C.mintPale, activeTabColor: C.ink, tabColor: '#5A6E68', titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 21, tabSize: 17 },
    shadow: cardShadow,
  });

  const industryPoll = quiz({
    id: 'lean-industry-poll', name: '行业浪费投票（非计分练习）', x: 940, y: 268, width: 870, height: 400,
    prefix: '现场投票 · 非计分',
    question: '你的行业或岗位里，最想先用精益解决哪类浪费？（投一票看看大家选什么，不记分）',
    options: [
      { id: 'lean-industry-opt-a', text: '等待与排队：流程卡在审批、等物料或等回复', correct: true },
      { id: 'lean-industry-opt-b', text: '过量生产与库存：提前备太多，积压占资金', correct: true },
      { id: 'lean-industry-opt-c', text: '搬运与返工：来回折腾，做错了重做', correct: true },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_industry_poll',
    explanation: '谢谢投票！无论选哪一项，都可以用本课的工具开始：先到现场看，再用数据说话，小步快改。',
    correctText: '谢谢你的提案！',
    wrongText: '谢谢你的提案！',
    style: { questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule, optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger, fontSize: 19, questionSize: 21, radius: 20 },
    shadow: cardShadow,
  });

  const industryTable = table({
    id: 'lean-industry-table', name: '各行业典型浪费与精益工具对照表', x: 120, y: 682, width: 1230, height: 214,
    columns: ['行业', '最典型的浪费', '精益工具 / 做法'],
    rows: [
      ['制造业', '等待、过量生产、库存', '看板拉动、SMED、标准作业、5S'],
      ['医疗', '排队等待、重复检查、往返搬运', '节拍预约、单件流、防错标识、目视化'],
      ['仓储物流', '搬运、找货、库存积压', '5S 定位、看板补货、动线优化、拣货标准'],
      ['餐饮零售', '出餐等待、过量备货、动作浪费', '节拍出餐、限量备货（看板）、标准动线'],
    ],
    columnWeights: [0.72, 1.3, 1.58],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F1F7F4',
      borderColor: C.rule, borderWidth: 1, textColor: '#263B37', fontSize: 16.5, headerFontSize: 17,
      paddingX: 14, rowHeight: 43, headerHeight: 42, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const logicCard = group(
    [
      shape('roundRect', { id: 'lean-industry-logic-bg', name: '同一套精益逻辑底板', x: 0, y: 0, width: 430, height: 214, radius: 22, fill: { type: 'linear', color: '#16443F', color2: '#0F2E2B', angle: 150, opacity: 1 }, stroke: { color: C.orange, width: 2 }, shadow: cardShadow }),
      t({ id: 'lean-industry-logic-title', name: '同一套精益逻辑标题', x: 24, y: 18, width: 382, height: 36, text: '同一套精益逻辑', style: { fontSize: 21, fontWeight: 800, color: C.orangeBright, valign: 'middle', wrap: false } }),
      t({ id: 'lean-industry-logic-text', name: '同一套精益逻辑正文', x: 24, y: 60, width: 382, height: 136, text: '客户要什么？哪里在等？能不能立刻改？\n无论哪个行业，先到现场看，再用数据说话，小步快改。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'lean-industry-logic', name: '同一套精益逻辑卡片', x: 1370, y: 682, width: 430, height: 214 },
  );

  const { prev, next } = navRow('lean-industry', '节拍打地鼠', 'lean-whack', 340);
  const footer = pageFooter('lean-industry-footer', 27, '精益在千行百业 · 制造业 · 医疗 · 仓储物流 · 餐饮零售 · 办公行政');

  add(p, kicker, num, title, sub, industryTabs, industryPoll, industryTable, logicCard, prev, next, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [industryTabs, 'slideInLeft', 0, 620],
    [industryPoll, 'slideInRight', 0, 620],
    [industryTable, 'riseIn', 180, 560],
    [logicCard, 'riseIn', 240, 520],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这一页把精益从车间扩展到千行百业。请学生依次点左侧五个行业标签，看每个行业最典型的浪费与对应工具：制造业——换型久导致大批量，等待与库存连锁；医疗——候诊、重复检查与搬运，用节拍预约、单件流与防错标识；仓储物流——找货与搬运，用 5S 定位、看板补货与拣货标准；餐饮零售——出餐等待与过量备货，用节拍出餐与看板限量备货；办公行政——审批等待与重复录入，用办公价值流图与合并表单。右侧投票不记分：你的行业最想先解决哪类浪费？让大家现场投票并聊聊理由。最后强调同一套逻辑：客户要什么？哪里在等？能不能立刻改？',
    goal: '能说出至少三个行业的典型浪费与对应精益工具，理解精益逻辑的跨行业通用性。',
    points: [
      '精益跨行业通用：只要有流程，就有浪费；只要有客户，就有价值。',
      '医疗看等待、仓储看搬运与找货、餐饮看备货、办公看审批与重复录入。',
      '工具可以换，逻辑不变：定义价值 → 识别浪费 → 小步快改 → 标准化。',
      '同一套三问：客户要什么？哪里在等？能不能立刻改？',
    ],
    question: '医院排队的浪费，为什么不能只靠「多加窗口」来解决？',
    answer: '多加窗口只是增加产能，如果预约、检查、取药之间的流程本身有等待与重复，窗口多了仍可能闲忙不均。精益的做法是先画价值流找出瓶颈与等待，再按节拍预约、合并检查、平衡窗口负荷。',
    operation: '依次点击左侧五个行业标签查看内容；在右侧投票题选一个选项（不记分）；按 → 进入第 28 页节拍打地鼠；按 R 重置本页，按 F 全屏。',
    board: '跨行业三问：客户要什么？哪里在等？能不能立刻改？',
    transition: '看完了行业案例，轮到你上手：下一页用「节拍打地鼠」验一验你的节拍感。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 闯关 11 · 节拍打地鼠

function buildWhackPage(): Page {
  const p = page('lean-whack', '闯关 11 · 节拍打地鼠算术', gradientDark);

  const { kicker, num, title, sub } = header(
    'lean-whack', 28,
    '第 07 章 · 闯关 11 · 节拍打地鼠',
    '节拍打地鼠：算出节拍，只敲该敲的数量',
    '客户每班（480 分钟）要 5,760 件，可用工作时间正好 480 分钟。先算出节拍与 25 秒窗口内应敲的数量，再到盘面敲地鼠——多敲是过量生产，少敲是交付不足！',
    { dark: true },
  );

  const boardBg = shape('roundRect', {
    id: 'lean-whack-board-bg', name: '打地鼠盘面底板', x: 120, y: 268, width: 820, height: 600, radius: 30,
    fill: { type: 'linear', color: '#16443F', color2: '#0B2522', angle: 150, opacity: 1 },
    stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow,
  });
  const boardTitle = t({
    id: 'lean-whack-board-title', name: '打地鼠盘面标题', x: 150, y: 282, width: 760, height: 46,
    text: '打地鼠盘面 · 8 只地鼠，按你算出的数量敲',
    style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
  });

  const moleIds: string[] = [];
  const moleBtns: ButtonNode[] = [];
  for (let i = 0; i < 8; i += 1) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const moleId = `lean-whack-mole-${i + 1}`;
    moleIds.push(moleId);
    moleBtns.push(btn({
      id: moleId, name: `打地鼠 · 地鼠 ${i + 1}`, x: 150 + col * 196, y: 356 + row * 184, width: 172, height: 160,
      label: `地鼠 ${i + 1}`, icon: 'target', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: '#1E544D', hoverBackground: '#2A6A61', textColor: C.onDark, fontSize: 22, fontWeight: 700, radius: 22, borderColor: C.mint, borderWidth: 2, paddingX: 12 },
      shadow: softShadow,
    }));
  }

  const readout = t({
    id: 'lean-whack-readout', name: '打地鼠已敲击动态文本', x: 150, y: 712, width: 760, height: 52,
    text: '已敲击：{{lean_whack_hits}} 只　{{lean_whack_hits == \'5\' ? \'· 刚好 5 只，不多不少，节拍拿捏！\' : \'· 按你算出的数量敲，想清楚再下手\'}}',
    style: { fontSize: 21.5, fontWeight: 800, color: C.orangeBright, valign: 'middle', wrap: false },
  });

  const okBanner = banner({
    id: 'lean-whack-ok', name: '打地鼠通关横幅（初始隐藏）', x: 150, y: 776, width: 760, height: 76,
    bg: C.okPale, border: C.okLine, icon: 'check', iconColor: C.ok,
    text: '通关！25 秒窗口里正好敲 5 只——按节拍生产，不多不少。', textColor: C.okDark, fontSize: 18.5,
  });
  const overBanner = banner({
    id: 'lean-whack-over', name: '过量生产提醒横幅（初始隐藏）', x: 150, y: 776, width: 760, height: 76,
    bg: C.warnPale, border: C.warnLine, icon: 'warning', iconColor: C.warn,
    text: '多敲了！超过节拍就是过量生产，多出来的只会变成库存。', textColor: C.warnInk, fontSize: 18.5,
  });
  const burst = effect({
    id: 'lean-whack-burst', name: '敲击星光特效', x: 150, y: 340, width: 760, height: 380,
    kind: 'sparkles', colors: [C.mint, C.orange, C.gold], count: 24, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'lean-whack-confetti', name: '打地鼠通关彩带', x: 120, y: 262, width: 820, height: 610,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const taskCard = group(
    [
      shape('roundRect', { id: 'lean-whack-task-bg', name: '打地鼠任务卡底板', x: 0, y: 0, width: 850, height: 330, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'lean-whack-task-icon', name: '任务卡图标', x: 26, y: 24, width: 50, height: 50, icon: 'target', color: C.orangeDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.orangeSoft }, radius: 14 }),
      t({ id: 'lean-whack-task-title', name: '任务卡标题', x: 90, y: 26, width: 730, height: 46, text: '任务：先算节拍，再敲地鼠', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-whack-task-text', name: '任务卡正文', x: 28, y: 90, width: 794, height: 222, text: '客户每班需求 5,760 件；可用工作时间 480 分钟（= 28,800 秒）。\n① 节拍 = 可用时间 ÷ 需求 = ____ 秒/件\n② 25 秒观察窗口内，按节拍正好敲 ____ 只地鼠\n先在草稿纸上算一算，再到左边盘面敲：多敲是过量生产，少敲是下工序等待。', style: { fontSize: 20, fontWeight: 500, color: '#263B37', lineHeight: 1.68, wrap: true } }),
    ],
    { id: 'lean-whack-task', name: '打地鼠任务卡片', x: 970, y: 268, width: 850, height: 330 },
  );

  const hintCard = group(
    [
      shape('roundRect', { id: 'lean-whack-hint-bg', name: '打地鼠提示底板', x: 0, y: 0, width: 850, height: 196, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.infoLine, width: 2 }, shadow: softShadow }),
      t({ id: 'lean-whack-hint-title', name: '打地鼠提示标题', x: 26, y: 16, width: 700, height: 40, text: '提示：节拍与应敲数量', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false } }),
      t({ id: 'lean-whack-hint-text', name: '打地鼠提示正文', x: 26, y: 62, width: 798, height: 120, text: '节拍 = 28,800 秒 ÷ 5,760 件 = 5 秒/件；25 秒 ÷ 5 秒/件 = 5 只。\n多敲 1 只 = 过量生产；少敲 1 只 = 下工序等待。', style: { fontSize: 20, fontWeight: 600, color: C.ink, lineHeight: 1.68, wrap: true } }),
    ],
    { id: 'lean-whack-hint', name: '打地鼠提示卡（初始隐藏）', x: 970, y: 614, width: 850, height: 196, visible: false },
  );

  const hintBtn = darkGhostBtn({ id: 'lean-whack-hint-btn', name: '查看提示按钮', label: '查看提示', x: 970, y: 826, width: 220, height: 56, icon: 'help', iconPosition: 'left', fontSize: 20 });
  interact(hintBtn, 'click', [act.audio('lean-audio-click', false), act.toggle('lean-whack-hint', 'rise')]);
  clickPop(hintBtn);

  const resetBtn = darkGhostBtn({ id: 'lean-whack-reset', name: '重新开始打地鼠按钮', label: '重新开始', x: 1210, y: 826, width: 220, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const rightHint = t({
    id: 'lean-whack-hint-text-r', name: '打地鼠右侧操作提示', x: 1450, y: 832, width: 370, height: 44,
    text: '多一只过量，少一只等待 · R 重置 · F 全屏',
    style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-whack', '精益认证快问快答', 'lean-blitz', 340, { dark: true });
  const footer = pageFooter('lean-whack-footer', 28, '闯关 11 · 节拍打地鼠 · 节拍 = 可用时间 ÷ 客户需求 · 不多不少', C.onDarkMuted);

  add(
    p, kicker, num, title, sub, boardBg, boardTitle, ...moleBtns, readout, okBanner, overBanner, burst, confetti,
    taskCard, hintCard, hintBtn, resetBtn, rightHint, prev, next, footer,
  );

  moleBtns.forEach((mole) => {
    interact(mole, 'click', [
      act.audio('lean-audio-click', false),
      act.branch(
        when('lean_whack_hits', 'lt', '5'),
        [
          act.hide(mole.id, 'pop'),
          act.addVar('lean_whack_hits', '1'),
          act.show('lean-whack-burst', 'none'),
          act.branch(
            when('lean_whack_hits', 'eq', '5'),
            [
              act.show('lean-whack-ok', 'pop'),
              act.show('lean-whack-confetti', 'none'),
              act.audio('lean-audio-success', false),
            ],
            [],
          ),
        ],
        [
          act.hide('lean-whack-ok', 'fade'),
          act.hide('lean-whack-confetti', 'none'),
          act.show('lean-whack-over', 'pop'),
          act.audio('lean-audio-alert', false),
          act.wait(1600),
          act.hide('lean-whack-over', 'fade'),
          act.show('lean-whack-ok', 'fade'),
        ],
      ),
    ]);
  });

  const resetWhack: Action[] = [
    act.setVar('lean_whack_hits', '0'),
    act.hide('lean-whack-ok', 'none'),
    act.hide('lean-whack-over', 'none'),
    act.hide('lean-whack-confetti', 'none'),
    act.hide('lean-whack-burst', 'none'),
    act.hide('lean-whack-hint', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetWhack, act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetWhack);
  interact(p, 'keyDown', [...resetWhack, act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [boardBg, 'zoomIn', 0, 600],
    [boardTitle, 'fadeIn', 0, 460],
    ...moleBtns.map((m, i) => [m, 'zoomIn', 120 + i * 24, 420] as [SceneNode, string, number, number]),
    [readout, 'fadeIn', 320, 460],
    [taskCard, 'slideInRight', 200, 600],
    [hintBtn, 'zoomIn', 380, 440],
    [resetBtn, 'zoomIn', 420, 440],
    [rightHint, 'fadeIn', 460, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这是收官闯关「节拍打地鼠」。先带学生读右侧任务卡：客户每班需求 5,760 件，可用工作时间 480 分钟＝28,800 秒，所以节拍 = 28,800 ÷ 5,760 = 5 秒/件；25 秒观察窗口里，按节拍正好应该敲 25 ÷ 5 = 5 只地鼠。请学生先自己算，不要急着点地鼠；若需要提示可点「查看提示」，答案就写在提示卡里。然后到左侧盘面敲地鼠：每点一只算敲 1 只，敲满 5 只会弹出通关横幅并撒彩带；如果已经 5 只还继续点，会弹出「多敲了！超过节拍就是过量生产」的提醒——多一只过量、少一只等待，正好才是合拍。需要重来点「重新开始」或按 R。可追问：如果节拍是 6 秒/件，25 秒窗口该敲几只？（4 只，余 1 秒；不能多敲。）',
    goal: '能算出节拍与窗口内的应产数量，理解按节拍生产「不多不少」的含义，知道过量生产与交付不足都是浪费。',
    points: [
      '节拍 = 可用工作时间 ÷ 客户需求量 = 28,800 秒 ÷ 5,760 件 = 5 秒/件。',
      '25 秒窗口应敲 25 ÷ 5 = 5 只；多敲 1 只 = 过量生产，少敲 1 只 = 下工序等待。',
      '按节拍生产就是「客户要多少、要多久，就做多少、做多快」。',
      '过量生产会带来库存、搬运与资金占用，是七大浪费的万恶之源。',
    ],
    question: '为什么多敲一只也算浪费？多做的不是可以放着以后卖吗？',
    answer: '提前多做占用了材料、工时、场地和资金，还可能因为设计变更或需求变化变成呆滞库存；同时它掩盖了设备与质量问题。精益认为「客户还没要的，就是浪费」。',
    operation: '先读懂右侧任务卡并算出答案；点击左侧 8 只地鼠中任意一只即敲 1 只，满 5 只自动通关，超过 5 只会弹出过量生产提醒；点「查看提示」看解题过程；点「重新开始」或按 R 重置；按 F 全屏。',
    board: '节拍 = 可用时间 ÷ 客户需求；按节拍生产：不多一只，不少一只',
    transition: '最后一道关卡：90 秒三道题，用精益认证为这堂课收官。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 闯关 12 · 精益认证快问快答

function buildBlitzPage(): Page {
  const p = page('lean-blitz', '闯关 12 · 精益认证快问快答', gradientPaper);

  const { kicker, num, title, sub } = header(
    'lean-blitz', 29,
    '第 07 章 · 闯关 12 · 精益认证快问快答',
    '精益认证快问快答：90 秒三道题',
    '三道必答题覆盖五项原则、节拍计算与自働化含义，倒计时 90 秒。答完三题后点「领取精益认证」查看认证结果；可重新开始再来一遍。',
    { subWidth: 1620 },
  );

  const quizBaseStyle = {
    questionColor: C.ink, textColor: '#263B37', cardBg: C.card, cardBorder: C.rule,
    optionBg: '#F1F7F4', optionHoverBg: C.mintPale, accent: C.teal, correctColor: C.ok, wrongColor: C.danger,
    fontSize: 18.5, questionSize: 20.5, radius: 20,
  };

  const blitzQ1 = quiz({
    id: 'lean-blitz-q1', name: '精益认证题 1 · 五项原则', x: 120, y: 268, width: 540, height: 476,
    prefix: '第 1 题 · 五项原则',
    question: '精益五原则的正确顺序是？',
    options: [
      { id: 'lean-blitz-q1-a', text: '价值 → 价值流 → 流动 → 拉动 → 尽善尽美', correct: true },
      { id: 'lean-blitz-q1-b', text: '价值流 → 价值 → 拉动 → 流动 → 尽善尽美', correct: false },
      { id: 'lean-blitz-q1-c', text: '价值 → 流动 → 价值流 → 拉动 → 尽善尽美', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_blitz_q1',
    explanation: '五原则：价值（Value）→ 价值流（Value Stream）→ 流动（Flow）→ 拉动（Pull）→ 尽善尽美（Perfection）。',
    correctText: '正确！价值 → 价值流 → 流动 → 拉动 → 尽善尽美。',
    wrongText: '再想想：先定义价值，再画价值流，之后才谈流动与拉动。',
    style: quizBaseStyle, shadow: cardShadow,
  });

  const blitzQ2 = quiz({
    id: 'lean-blitz-q2', name: '精益认证题 2 · 节拍计算', x: 690, y: 268, width: 540, height: 476,
    prefix: '第 2 题 · 节拍计算',
    question: '每班可用 480 分钟、客户需求 480 件，节拍是多少？',
    options: [
      { id: 'lean-blitz-q2-a', text: '1 分钟/件（60 秒/件）', correct: true },
      { id: 'lean-blitz-q2-b', text: '2 分钟/件（120 秒/件）', correct: false },
      { id: 'lean-blitz-q2-c', text: '0.5 分钟/件（30 秒/件）', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_blitz_q2',
    explanation: '节拍 = 可用时间 ÷ 客户需求 = 480 分钟 ÷ 480 件 = 1 分钟/件 = 60 秒/件。',
    correctText: '正确！480 ÷ 480 = 1 分钟/件 = 60 秒/件。',
    wrongText: '再算算：节拍 = 可用时间 ÷ 客户需求。',
    style: quizBaseStyle, shadow: cardShadow,
  });

  const blitzQ3 = quiz({
    id: 'lean-blitz-q3', name: '精益认证题 3 · 自働化', x: 1260, y: 268, width: 540, height: 476,
    prefix: '第 3 题 · 自働化',
    question: '「自働化」中「働」字的核心含义是？',
    options: [
      { id: 'lean-blitz-q3-a', text: '赋予设备发现异常并自动停止的智慧', correct: true },
      { id: 'lean-blitz-q3-b', text: '设备完全无人化，不需要任何人工', correct: false },
      { id: 'lean-blitz-q3-c', text: '故障后自动报警并自行维修', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'lean_blitz_q3',
    explanation: '「働」＝人字旁 + 动：人赋予设备判断异常的智慧，异常一出现就自动停机并呼叫支援。',
    correctText: '正确！自働化 = 自动 + 发现异常就停的智慧。',
    wrongText: '再想想：「働」带人字旁，强调人赋予设备的能力，而不是无人化。',
    style: quizBaseStyle, shadow: cardShadow,
  });

  const blitzTimer = timer({
    id: 'lean-blitz-timer', name: '精益认证 90 秒倒计时', x: 120, y: 752, width: 260, height: 144,
    mode: 'countdown', duration: 90, autoStart: true, showControls: true, finishedText: '时间到！点「重新开始」再挑战',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.orange, fontSize: 38, radius: 20 },
    shadow: cardShadow,
  });

  const certBanner = banner({
    id: 'lean-blitz-cert', name: '精益认证结果横幅（初始隐藏）', x: 400, y: 770, width: 870, height: 104,
    bg: C.okPale, border: C.okLine, icon: 'trophy', iconColor: C.orangeDeep,
    text: '精益认证已生成！三题均已作答：五项原则 · 节拍计算 · 自働化。带着这份认证，明天就去现场做一件小事。', textColor: C.okDark, fontSize: 19,
  });
  const warnBanner = banner({
    id: 'lean-blitz-warn', name: '未答完提醒横幅（初始隐藏）', x: 400, y: 770, width: 870, height: 104,
    bg: C.warnPale, border: C.warnLine, icon: 'warning', iconColor: C.warn,
    text: '还有题目没作答：三题全部作答后再点「领取精益认证」。', textColor: C.warnInk, fontSize: 19,
  });
  const confetti = effect({
    id: 'lean-blitz-confetti', name: '领取认证彩带', x: 120, y: 262, width: 1680, height: 640,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, C.card], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const certBtn = accentBtn({ id: 'lean-blitz-cert-btn', name: '领取精益认证按钮', label: '领取精益认证', x: 1290, y: 768, width: 280, height: 58, icon: 'trophy', iconPosition: 'left', fontSize: 21 });
  const resetBtn = ghostBtn({ id: 'lean-blitz-reset', name: '重新开始快问快答按钮', label: '重新开始', x: 1584, y: 768, width: 216, height: 58, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const hintText = t({
    id: 'lean-blitz-hint', name: '快问快答操作提示', x: 1290, y: 836, width: 520, height: 44,
    text: '先答完三题再领取认证；按 R 可重置全部作答与计时。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const { prev, next } = navRow('lean-blitz', '课程小结与行动', 'lean-summary', 340);
  const footer = pageFooter('lean-blitz-footer', 29, '闯关 12 · 精益认证快问快答 · 90 秒三道必答题 · 五项原则 · 节拍 · 自働化');

  add(p, kicker, num, title, sub, blitzQ1, blitzQ2, blitzQ3, blitzTimer, certBanner, warnBanner, confetti, certBtn, resetBtn, hintText, prev, next, footer);

  const warnForMissing = (): Action[] => [
    act.show('lean-blitz-warn', 'pop'),
    act.audio('lean-audio-alert', false),
    act.wait(1600),
    act.hide('lean-blitz-warn', 'fade'),
  ];
  const certPass = (): Action[] => [
    act.show('lean-blitz-cert', 'pop'),
    act.show('lean-blitz-confetti', 'none'),
    act.audio('lean-audio-success', false),
  ];
  interact(certBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.hide('lean-blitz-cert', 'none'),
    act.hide('lean-blitz-warn', 'none'),
    act.branch(
      when('lean_blitz_q1', 'neq', ''),
      [
        act.branch(
          when('lean_blitz_q2', 'neq', ''),
          [
            act.branch(
              when('lean_blitz_q3', 'neq', ''),
              certPass(),
              warnForMissing(),
            ),
          ],
          warnForMissing(),
        ),
      ],
      warnForMissing(),
    ),
  ]);
  clickPop(certBtn);

  const resetBlitz = (): Action[] => [
    act.setVar('lean_blitz_q1', ''),
    act.setVar('lean_blitz_q2', ''),
    act.setVar('lean_blitz_q3', ''),
    act.hide('lean-blitz-cert', 'none'),
    act.hide('lean-blitz-warn', 'none'),
    act.hide('lean-blitz-confetti', 'none'),
  ];
  interact(resetBtn, 'click', [act.audio('lean-audio-click', false), ...resetBlitz(), act.resetPage()]);
  clickPop(resetBtn);
  interact(p, 'pageEnter', resetBlitz());
  interact(p, 'keyDown', [...resetBlitz(), act.resetPage()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [blitzQ1, 'riseIn', 0, 560],
    [blitzQ2, 'riseIn', 0, 560],
    [blitzQ3, 'riseIn', 140, 560],
    [blitzTimer, 'zoomIn', 200, 480],
    [certBtn, 'zoomIn', 260, 440],
    [resetBtn, 'zoomIn', 300, 440],
    [hintText, 'fadeIn', 340, 440],
    [prev, 'riseIn', 700, 440],
    [next, 'zoomIn', 740, 440],
    [footer, 'fadeIn', 920, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '这是收官闯关「精益认证快问快答」，90 秒倒计时，三道必答题各 3 次机会并可看三级提示。第 1 题：精益五原则的正确顺序——价值 → 价值流 → 流动 → 拉动 → 尽善尽美。第 2 题：每班可用 480 分钟、客户需求 480 件，节拍 = 480 ÷ 480 = 1 分钟/件（60 秒/件）。第 3 题：「自働化」中「働」字的核心含义是赋予设备发现异常并自动停止的智慧，不是无人化，也不是自动维修。请学生逐题作答，三题全部作答后再点「领取精益认证」；若有题未答会提示先把三题答完。领取成功后弹出认证横幅并撒彩带。时间到可点「重新开始」或按 R 重置全部作答与计时。',
    goal: '通过三道必答题检验对精益五项原则、节拍计算与自働化含义的掌握，完成课程认证。',
    points: [
      '五原则顺序：价值 → 价值流 → 流动 → 拉动 → 尽善尽美。',
      '节拍 = 可用时间 ÷ 客户需求；480 分钟 ÷ 480 件 = 1 分钟/件 = 60 秒/件。',
      '自働化：「働」＝赋予设备发现异常并自动停止的智慧。',
      '三道题全部作答后点「领取精益认证」；可重新开始再来一遍。',
    ],
    question: '这三道题里，哪一题最容易混淆？为什么？',
    answer: '通常是第 3 题：很多人把自働化等同于自动化或无人化。记住「働」带人字旁：「自動」是机器自己动，自働化是人把判断异常的智慧交给机器，异常就停、就叫人。',
    operation: '在三张题卡中作答（每题 3 次机会，可用三级提示）；三题全部作答后点「领取精益认证」；点「重新开始」或按 R 重置作答与计时；按 → 进入课程小结，按 F 全屏。',
    board: '五项原则：价值 → 价值流 → 流动 → 拉动 → 尽善尽美；自働化：异常即停',
    transition: '认证完成！最后一页，一页纸复盘 + 明天就能做的三件事。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课程小结与行动号召

function buildSummaryPage(): Page {
  const p = page('lean-summary', '课程小结与行动号召', gradientDarkDeep);

  const { kicker, num, title, sub } = header(
    'lean-summary', 30,
    'COURSE SUMMARY · 课程小结',
    '把精益带回现场：从明天第一件事开始',
    '精益不是一次培训，而是一种每天问「还能更好吗」的习惯。带走一页纸复盘、三件明天就能做的事，以及属于你的精益认证。',
    { dark: true, titleWidth: 1500 },
  );

  const recap = group(
    [
      shape('roundRect', { id: 'lean-summary-recap-bg', name: '一页纸复盘底板', x: 0, y: 0, width: 820, height: 380, radius: 26, fill: { type: 'linear', color: '#16443F', color2: '#103430', angle: 150, opacity: 1 }, stroke: { color: '#2F6B62', width: 2 }, shadow: darkShadow }),
      t({ id: 'lean-summary-recap-title', name: '一页纸复盘标题', x: 28, y: 22, width: 764, height: 44, text: '一页纸复盘 · 7 章带走这 6 句', style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: 'lean-summary-recap-text', name: '一页纸复盘正文', x: 28, y: 84, width: 764, height: 280, text: '① 精益五原则：价值 → 价值流 → 流动 → 拉动 → 尽善尽美\n② 七大浪费：过量生产是万恶之源，改善先到现场看\n③ 5S：整理、整顿、清扫、清洁、素养，清扫就是点检\n④ 流动与拉动：单件流 + 看板 + SMED 小批量换型\n⑤ 质量与设备：自働化异常即停、防错、TPM 与 OEE\n⑥ 改善与标准：PDCA + 5-Why + 改善提案 + 标准作业', style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.68, wrap: true } }),
    ],
    { id: 'lean-summary-recap', name: '一页纸复盘卡片', x: 120, y: 268, width: 820, height: 380 },
  );

  const actionList = group(
    [
      shape('roundRect', { id: 'lean-summary-action-bg', name: '行动清单底板', x: 0, y: 0, width: 850, height: 380, radius: 26, fill: { type: 'linear', color: '#1E544D', color2: '#15423D', angle: 150, opacity: 1 }, stroke: { color: C.orange, width: 2 }, shadow: darkShadow }),
      t({ id: 'lean-summary-action-title', name: '行动清单标题', x: 28, y: 22, width: 794, height: 44, text: '行动清单 · 明天上班就能做的 3 件事', style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false } }),
      t({ id: 'lean-summary-action-text', name: '行动清单正文', x: 28, y: 84, width: 794, height: 280, text: '1. 到工位走一圈，拍下 3 个「三十天没用过」的物品，贴上红牌\n2. 和班组一起算一次节拍：可用工作时间 ÷ 客户需求\n3. 提一条改善提案：现象 + 数据 + 建议，今天就投进提案箱\n\n记住：改善不需要等预算，先从「看得见的浪费」动手。', style: { fontSize: 20.5, fontWeight: 500, color: C.onDark, lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'lean-summary-action', name: '行动清单卡片', x: 970, y: 268, width: 850, height: 380 },
  );

  const likeBtn = accentBtn({ id: 'lean-summary-like', name: '为课程点赞按钮', label: '为这堂课点个赞', x: 120, y: 676, width: 310, height: 64, icon: 'thumbsUp', iconPosition: 'left', fontSize: 22 });
  const likeText = t({
    id: 'lean-summary-like-text', name: '点赞数动态文本', x: 450, y: 676, width: 550, height: 64,
    text: '已收到 {{lean_likes}} 个赞　{{lean_likes > 0 ? \'· 谢谢参与，精益路上一起同行！\' : \'· 点个赞，给这堂课一个反馈\'}}',
    style: { fontSize: 20.5, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });
  const replayBtn = darkGhostBtn({ id: 'lean-summary-replay', name: '再学一遍按钮', label: '再学一遍', x: 1020, y: 676, width: 240, height: 64, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const homeBtn = darkGhostBtn({ id: 'lean-summary-home', name: '回到封面按钮', label: '回到封面', x: 1280, y: 676, width: 240, height: 64, icon: 'home', iconPosition: 'left', fontSize: 21 });
  const hero = img({
    id: 'lean-summary-hero', name: '精益屋主视觉（课程小结）', x: 1540, y: 676, width: 260, height: 192,
    assetId: 'lean-asset-hero', fit: 'contain', radius: 18,
    alt: '精益屋 TPS House 示意图：屋顶是质量、成本、交付目标，左柱准时化 JIT，右柱自働化，地基是 5S 与标准作业',
    shadow: darkShadow,
  });
  const prevBtn = darkGhostBtn({ id: 'lean-summary-prev', name: '上一页按钮', label: '上一页', x: 120, y: 806, width: 156, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  const hintText = t({
    id: 'lean-summary-hint', name: '小结页键盘提示', x: 300, y: 806, width: 1000, height: 56,
    text: '快捷键：F 全屏 · R 从第 1 页重看课程 · 点「再学一遍」重播，点「回到封面」返回第 1 页',
    style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });
  const quote = group(
    [
      shape('roundRect', { id: 'lean-summary-quote-bg', name: '结束语底板', x: 0, y: 0, width: 1680, height: 92, radius: 24, fill: { type: 'linear', color: '#16443F', color2: '#0F2E2B', angle: 150, opacity: 1 }, stroke: { color: C.mint, width: 2 }, shadow: darkShadow }),
      icon({ id: 'lean-summary-quote-icon', name: '结束语图标', x: 24, y: 22, width: 48, height: 48, icon: 'flag', color: C.orangeBright, strokeWidth: 2.1, background: { type: 'solid', color: '#1E544D' }, radius: 14 }),
      t({ id: 'lean-summary-quote-text', name: '结束语文字', x: 92, y: 0, width: 1560, height: 92, text: '精益从 5S 开始，从今天开始：每天问一句「客户要什么？哪里在等？能不能立刻改？」', style: { fontSize: 23, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false } }),
    ],
    { id: 'lean-summary-quote', name: '结束语横幅', x: 120, y: 884, width: 1680, height: 92 },
  );
  const confetti = effect({
    id: 'lean-summary-confetti', name: '点赞彩带', x: 120, y: 262, width: 1680, height: 600,
    kind: 'confetti', colors: [C.orange, C.mint, C.gold, '#F4FBF7'], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const footer = pageFooter('lean-summary-footer', 30, '共 30 页 · 约 60 分钟 · 精益现场管理认证 · 点击「再学一遍」或「回到封面」', C.onDarkMuted);

  add(p, kicker, num, title, sub, recap, actionList, likeBtn, likeText, replayBtn, homeBtn, hero, prevBtn, hintText, quote, confetti, footer);

  interact(likeBtn, 'click', [
    act.audio('lean-audio-click', false),
    act.addVar('lean_likes', '1'),
    act.show('lean-summary-confetti', 'none'),
    act.audio('lean-audio-success', false),
  ]);
  clickPop(likeBtn, 280);

  interact(replayBtn, 'click', [act.audio('lean-audio-click', false), act.restart()]);
  clickPop(replayBtn);
  interact(homeBtn, 'click', [act.audio('lean-audio-click', false), act.goto('lean-cover')]);
  clickPop(homeBtn);
  interact(prevBtn, 'click', [act.prev()]);
  clickPop(prevBtn);

  interact(p, 'pageEnter', [act.setVar('lean_likes', '0'), act.hide('lean-summary-confetti', 'none')]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  bindFullscreenKey(p);

  enter([
    [kicker, 'riseIn', 0, 440],
    [title, 'riseIn', 0, 560],
    [sub, 'fadeIn', 0, 460],
    [recap, 'slideInLeft', 0, 620],
    [actionList, 'slideInRight', 0, 620],
    [likeBtn, 'zoomIn', 180, 460],
    [likeText, 'fadeIn', 220, 440],
    [replayBtn, 'zoomIn', 260, 440],
    [homeBtn, 'zoomIn', 300, 440],
    [hero, 'zoomIn', 340, 520],
    [prevBtn, 'riseIn', 420, 440],
    [hintText, 'fadeIn', 460, 440],
    [quote, 'riseIn', 500, 540],
    [footer, 'fadeIn', 940, 400],
  ]);

  richNotes(p, {
    minutes: 2,
    script: '课程小结与行动号召：先用左边的一页纸复盘带学生回顾 7 章六句话——五原则、七大浪费、5S、流动与拉动、质量与设备、改善与标准；再看右边的行动清单：明天上班就能做的 3 件事（拍下 3 个三十天没用过的物品贴红牌；和班组算一次节拍；提一条改善提案）。请学生点「为这堂课点个赞」，点赞数会实时累加并撒彩带；想重新学习可点「再学一遍」或按 R，想回到封面可点「回到封面」。最后用底部结束语收束：精益从 5S 开始，从今天开始，每天问一句「客户要什么？哪里在等？能不能立刻改？」。',
    goal: '完整回顾课程框架，把 6 句核心结论带回岗位，并当场确定明天就能启动的 3 件小事。',
    points: [
      '6 句复盘：五原则、七大浪费、5S、流动与拉动、质量与设备、改善与标准。',
      '明天三件事：拍 3 个闲置物品贴红牌、算一次节拍、提一条改善提案。',
      '改善不需要等预算：先从「看得见的浪费」动手。',
      '每天三问：客户要什么？哪里在等？能不能立刻改？',
    ],
    question: '如果把今天学到的只留下一句话，你想留下哪一句？',
    answer: '开放回答。可以引导到：没有标准就没有改善；或 按节拍生产，不多不少；或 异常即停，问题止于源头；或 改善不需要等预算，从看得见的浪费动手。关键是选一句明天就能用起来的。',
    operation: '点击「为这堂课点个赞」看看点赞数与彩带；点「再学一遍」重播整门课程，点「回到封面」返回第 1 页，点「上一页」回看第 29 页；按 R 重学，按 F 全屏。',
    board: '精益从 5S 开始，从今天开始：客户要什么？哪里在等？能不能立刻改？',
    transition: '课程结束！带着一页纸复盘和三件小事，回到现场开始你的第一次改善。',
  });
  return p;
}

export function createLeanManufacturingTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildGoalsPage(),
    buildOriginPage(),
    buildWastePage(),
    buildWasteHuntPage(),
    buildChapter2Page(),
    build5sPage(),
    build5sFindPage(),
    buildAuditPage(),
    buildChapter3Page(),
    buildVsmPage(),
    buildTaktPage(),
    buildBalancePage(),
    buildChapter4Page(),
    buildFlowPage(),
    buildKanbanPage(),
    buildSmedPage(),
    buildChapter5Page(),
    buildJidokaPage(),
    buildQualityPage(),
    buildTpmPage(),
    buildChapter6Page(),
    buildPdcaPage(),
    buildKaizenPage(),
    buildStandardPage(),
    buildChapter7Page(),
    buildIndustryPage(),
    buildWhackPage(),
    buildBlitzPage(),
    buildSummaryPage(),
  ];
  const assets: Asset[] = [
    svgAsset({ id: 'lean-asset-hero', name: '精益屋 TPS House 示意图.svg', svg: HERO_SVG, width: 760, height: 560 }),
    svgAsset({ id: 'lean-asset-vsm', name: '价值流图 VSM 示意图.svg', svg: VSM_SVG, width: 800, height: 440 }),
    svgAsset({ id: 'lean-asset-gemba', name: '车间现场七大浪费观察图.svg', svg: GEMBA_SVG, width: 800, height: 440 }),
    svgAsset({ id: 'lean-asset-audit', name: '5S 现场审核图.svg', svg: AUDIT_SVG, width: 800, height: 440 }),
    chimeAsset({ id: 'lean-audio-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'lean-audio-success', name: '答对反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'lean-audio-click', name: '按钮点击音.wav', variant: 'click' }),
    chimeAsset({ id: 'lean-audio-alert', name: '答错提醒音.wav', variant: 'alert' }),
  ];
  const project = makeProject({
    name: '精益生产与 5S 现场管理',
    description: '30 页互动培训课件：以「精益屋」与现场 Gemba 为主线，从精益五原则与七大浪费、5S 现场管理、价值流图与节拍、单件流 / 看板 / SMED，到自働化、防错、TPM 与 OEE、PDCA 与标准作业，含 12 个现场闯关（连线配对、限时找茬、滑块验算、五步连点、情景决策、找不良、投票计票、记忆翻牌、打地鼠、快问快答）与精益现场管理认证。',
    templateId: 'lean-manufacturing',
    pages,
    assets,
    variables: vars(
      ['lean_stage', '0'],
      ['lean_origin_stage', '0'],
      ['lean_waste_match', ''],
      ['lean_waste_quiz', ''],
      ['lean_5s_step', '0'],
      ['lean_5s_sort', ''],
      ['lean_5s_found', '0'],
      ['lean_5s_quiz', ''],
      ['lean_audit_score', '70'],
      ['lean_audit_blank', ''],
      ['lean_vsm_quiz', ''],
      ['lean_takt_demand', '540'],
      ['lean_takt_quiz', ''],
      ['lean_balance_people', '1'],
      ['lean_balance_quiz', ''],
      ['lean_flow_mode', 'init'],
      ['lean_flow_step', '0'],
      ['lean_flow_quiz', ''],
      ['lean_kanban_step', '0'],
      ['lean_kanban_match', ''],
      ['lean_smed_quiz', ''],
      ['lean_smed_sort', ''],
      ['lean_andon_pick', ''],
      ['lean_andon_tries', '0'],
      ['lean_andon_quiz', ''],
      ['lean_qc_found', '0'],
      ['lean_qc_miss', '0'],
      ['lean_qc_quiz', ''],
      ['lean_oee_a', '88'],
      ['lean_oee_p', '92'],
      ['lean_oee_q', '97'],
      ['lean_oee_quiz', ''],
      ['lean_pdca_step', '0'],
      ['lean_pdca_blank', ''],
      ['lean_vote_a', '0'],
      ['lean_vote_b', '0'],
      ['lean_vote_c', '0'],
      ['lean_std_blank', ''],
      ['lean_memo_flips', '0'],
      ['lean_industry_poll', ''],
      ['lean_whack_hits', '0'],
      ['lean_blitz_q1', ''],
      ['lean_blitz_q2', ''],
      ['lean_blitz_q3', ''],
      ['lean_likes', '0'],
    ),
  });
  applyTemplateGameFeel(project, {
    theme: 'tech',
    findPages: ['lean-waste'],
    badges: [
      badge('lean-badge-starter', '精益新兵', '连续 2 题首次作答正确', 'flag', { kind: 'firstTryStreak', count: 2 }),
      badge('lean-badge-observe', '现场观察员', '3 题以上首答正确率 80%', 'eye', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('lean-badge-5s', '5S 达人', '2 题无提示一次答对', 'grid', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('lean-badge-waste', '浪费猎手', '累计表现分达到 400', 'search', { kind: 'scoreAtLeast', points: 400 }),
      badge('lean-badge-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('lean-badge-kaizen', '改善能手', '答错后在本题重试答对', 'lightbulb', { kind: 'retryRecovery', count: 1 }),
      badge('lean-badge-master', '精益工程师', '经验等级达到 Lv.2', 'target', { kind: 'levelAtLeast', level: 2 }),
      badge('lean-badge-cert', '精益认证', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-lean-1', '精益启程', 'lean-goals'),
      pathNode('lp-lean-2', '5S 基石', 'lean-5s'),
      pathNode('lp-lean-3', '价值流节拍', 'lean-vsm'),
      pathNode('lp-lean-4', '流动拉动', 'lean-flow'),
      pathNode('lp-lean-5', '质量设备', 'lean-jidoka'),
      pathNode('lp-lean-6', '改善标准', 'lean-pdca'),
      pathNode('lp-lean-7', '实战认证', 'lean-blitz'),
    ],
    chapters: {
      'lean-goals': { index: '01', total: '07', title: '精益启程', subtitle: '认识精益思想与七大浪费' },
      'lean-ch02': { index: '02', total: '07', title: '5S 现场基石', subtitle: '整理、整顿、清扫、清洁、素养' },
      'lean-ch03': { index: '03', total: '07', title: '价值流与节拍', subtitle: '识别增值、计算节拍与产线平衡' },
      'lean-ch04': { index: '04', total: '07', title: '流动与拉动', subtitle: '单件流、看板与准时化生产' },
      'lean-ch05': { index: '05', total: '07', title: '质量与设备', subtitle: '自働化、防错与 TPM 设备管理' },
      'lean-ch06': { index: '06', total: '07', title: '改善与标准', subtitle: 'PDCA、改善提案与标准作业' },
      'lean-ch07': { index: '07', total: '07', title: '落地与实战', subtitle: '现场推行路线与综合闯关' },
    },
    transitions: {
      'lean-origin': 'slideLeft',
      'lean-waste': 'slideUp',
      'lean-waste-hunt': 'zoom',
      'lean-5s': 'slideRight',
      'lean-5s-find': 'flip',
      'lean-5s-audit': 'circle',
      'lean-vsm': 'wipe',
      'lean-takt': 'slideLeft',
      'lean-balance': 'push',
      'lean-flow': 'cube',
      'lean-kanban': 'slideDown',
      'lean-smed': 'blinds',
      'lean-jidoka': 'flip',
      'lean-quality': 'zoom',
      'lean-tpm': 'wipe',
      'lean-pdca': 'fade',
      'lean-kaizen': 'circle',
      'lean-standard': 'push',
      'lean-industry': 'slideUp',
      'lean-whack': 'cube',
      'lean-blitz': 'slideRight',
    },
    goalCard: {
      title: '目标：考取精益现场管理认证',
      points: ['识别现场七大浪费', '掌握 5S、节拍与看板工具', '完成全部闯关与必答题'],
      minutes: 60,
      rewardPreview: '精益现场管理认证徽章',
    },
    hook: { text: '同样的人与设备，为什么交付周期能差 4 倍？', x: 1100, y: 920, width: 700, height: 56 },
    practice: ['lean-industry-poll'],
    hints: {
      'lean-waste-match': [
        '先看左列现象的关键词：提前多做、干等、往返搬运、堆着不用。',
        '四类浪费是过量生产、等待、搬运、库存，把现象一一对号入座。',
        '「提前多做 200 件放仓库」最典型：客户还没要就做，属于过量生产。',
      ],
      'lean-waste-quiz': [
        '题目问的是最严重、且会连锁制造其他浪费的那一类。',
        '提前多做会带来库存，库存又带来搬运、等待与资金占用。',
        '它被丰田称为「万恶之源」，答案就是四个字的浪费类型。',
      ],
      'lean-5s-sort': [
        '先想 5S 推进顺序：整理 → 整顿 → 清扫 → 清洁 → 素养。',
        '先建小组定目标，再做红牌作战清不要物，然后三定划线。',
        '清扫点检与审核在中间，评比激励与标准化固化放最后。',
      ],
      'lean-5s-find-quiz': [
        '红牌不是终点：贴牌之后要有登记、有期限、有去向。',
        '登记并限期处置：移出现场、移库或报废，三选一。',
        '「贴完留在原地」和「谁看见谁拿走」都不对，答案需要登记与限期。',
      ],
      'lean-audit-blank': [
        '三定＝定点、定容、定量：第一空管位置，第二空管数量。',
        '第一空也可以是「定位」，意思相同；第二空与「容」相对。',
        '第一空是「定」字开头、表示放在哪里；第二空表示放多少。',
      ],
      'lean-vsm-quiz': [
        '先把 2.4 天统一换算成秒：2.4 × 86,400 = 207,360 秒。',
        '增值比 = 增值时间 ÷ 交付周期 = 52 ÷ 207,360。',
        '52 除以 20 多万，结果应是一个很小的百分比（不到 0.1%）。',
      ],
      'lean-takt-quiz': [
        '节拍时间 = 可用工作时间 ÷ 客户需求量，先用秒作单位。',
        '8 小时 = 28,800 秒；28,800 ÷ 480 件 = 每件多少秒？',
        '28,800 除以 480 等于 60，选以秒/件为单位的那个选项。',
      ],
      'lean-balance-quiz': [
        '先找瓶颈：四道工序中最长的是 30 秒。',
        '平衡率 = 各工序时间之和 ÷（瓶颈时间 × 工序数）× 100%。',
        '各工序之和 = 20+30+25+25 = 100，除以 30 × 4 = 120 再乘 100%。',
      ],
      'lean-flow-quiz': [
        '单件流下不良会立刻传给下道工序，所以要在源头止住。',
        '自働化的原则：发现问题立即停线、呼叫支援，不让不良流下去。',
        '「先做下去」「下班前处理」「加速传下去」都会让不良扩散，剩哪一项？',
      ],
      'lean-kanban-match': [
        '先想看板信号的传递方向：从下游消耗传向上游生产。',
        '生产看板管「上工序做多少」；取料看板管「向下工序补多少」。',
        '超市货架是定量的缓冲区；双箱法是一箱用完就发补货信号。',
      ],
      'lean-smed-sort': [
        '先观察记录，区分哪些动作要停机、哪些不用停机。',
        '第二步把能停机前做的转成外部作业，第三步再简化内部作业。',
        '最后优化外部作业并固化标准；口诀：记录 → 内外 → 内转外 → 简化。',
      ],
      'lean-smed-quiz': [
        '外部作业＝不用停机就能做的准备、预热、备料与归位。',
        '必须等设备停下来才能做的拆装、调试属于内部作业。',
        '问的是「设备仍运行时提前把新模具备到线边」属于哪一类？',
      ],
      'lean-andon-quiz': [
        '「自働化」不是自动化：注意「働」字多了一个人字旁。',
        '含义是给设备赋予「判断异常」的智慧：异常就停、就叫人。',
        '不是无人化，也不是自动维修；选强调「发现异常并自动停止」的选项。',
      ],
      'lean-qc-quiz': [
        '防错 Poka-yoke 的关键词是「源头」与「防呆」。',
        '它让错误要么做不出来、要么立刻被发现，而不是事后挑选。',
        '限位、传感器、计数让作业「不可能做错」，选这一方向。',
      ],
      'lean-oee-quiz': [
        'OEE = 时间开动率 A × 性能开动率 P × 合格品率 Q。',
        '先把三个百分数相乘：0.90 × 0.95 × 0.98。',
        '0.90 × 0.95 = 0.855，再乘 0.98 ≈ 0.838，即 83.8%。',
      ],
      'lean-pdca-blank': [
        'PDCA 四个字母依次是 Plan、Do、Check、Act。',
        '第一空是 P 的英文或中文，第二空是 A 的英文或中文。',
        'P = Plan（计划），A = Act（处理/行动），两空任填英文或中文。',
      ],
      'lean-std-blank': [
        '标准作业三要素：客户需要的节奏、作业顺序、标准在制品。',
        '第一空是「节拍时间」（或节拍），第二空是「作业顺序」。',
        '第一空与 Takt 有关；第二空是作业者双手移动的先后顺序。',
      ],
      'lean-blitz-q1': [
        '五原则从定义价值开始，再到价值流、流动、拉动。',
        '顺序口诀：价值 → 价值流 → 流动 → 拉动 → 尽善尽美。',
        '先有「价值」才有「价值流」，先「流动」再「拉动」。',
      ],
      'lean-blitz-q2': [
        '节拍 = 可用时间 ÷ 客户需求，注意单位换算。',
        '480 分钟 ÷ 480 件 = 1 分钟/件；1 分钟等于 60 秒。',
        '答案是 1 分钟/件，也就是 60 秒/件。',
      ],
      'lean-blitz-q3': [
        '「働」带人字旁：强调人赋予设备的能力。',
        '不是完全无人化，也不是自动维修；关键是异常时自动停止。',
        '选「赋予设备发现异常并自动停止的智慧」这一方向。',
      ],
    },
  });
  return project;
}

