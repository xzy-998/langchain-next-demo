/**
 * 内置模板：组件奇境：21 类节点与交互动效体验馆
 *
 * 模板定位：平台功能示例 / 组件速查「活体说明书」，深紫黑底色搭配暖金、薄荷与电光蓝，
 * 以九大展区 + 封面 + 总结共 11 页串联 21 类节点、6 种节点事件、4 种页面事件、15 种交互动作与 8 种图表。
 *
 * 页面结构：
 * 01 封面 — 展馆主视觉 SVG、开始逛展 / 提示音 / 全屏 / 直达速查表、翻转通行证与快捷键；
 * 02 展区导览 — 四段路线步骤条、十一站路线图（含五个热点）、九站清单表格、打卡进度与动态文本；
 * 03 文本与形状展区 — 多种文本样式、十一种形状、图标、分组、标签页、翻转卡、热点、填空与选择题；
 * 04 图表家族展区 — 柱状 / 折线 / 面积 / 环形 / 散点 / 雷达六图、读图热点、口径说明切换与选择小测；
 * 05 互动题型馆 — 选择、填空、连线配对、拖拽排序、滑块分支、步骤条、计时器七种题型与说明；
 * 06 媒体与素材馆 — 四张原创 SVG 图片节点、五段内嵌 WAV 提示音、翻转卡、热点、代码块与引用进度；
 * 07 布局与容器馆 — 分组导览卡（按钮切换子节点显隐）、标签页、容器速查表、横向条形图与 JSON 配置片段；
 * 08 交互动效馆 — 六种节点事件演示卡、十五种动作控制台、实时日志与四种页面事件说明；
 * 09 动画与转场馆 — 六个动画实验位（弹跳、脉冲、漂浮、打字、旋转、闪烁、数字滚动、点击触发）、转场构成饼图与小测；
 * 10 组件速查表 — 三张速查表覆盖 21 类节点，配合填空、配对、排序与综合小测；
 * 11 创作挑战与总结 — 人气投票、通关徽章、挑战填空、彩带庆祝、逛展小结与返回入口。
 *
 * 全部示例数据均已标注；素材由 svgAsset 与 chimeAsset 在运行时生成 data URL 并内嵌到项目中。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  ButtonNode,
  ChartOptions,
  Condition,
  FillStyle,
  GroupNode,
  Page,
  Project,
  SceneNode,
  ShapeKind,
  ShapeNode,
  StrokeStyle,
  TextNode,
} from '@/shared/types';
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
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式
/** 展馆配色：深紫黑底色、暖金与橙色灯光、薄荷与电光蓝展品 */
const C = {
  bgDeep: '#0C0920',
  bg: '#14102E',
  bg2: '#1D1642',
  panel: '#1B1540',
  panel2: '#221B4A',
  panel3: '#2A2158',
  line: '#3D3272',
  lineSoft: '#2F2760',
  gold: '#FFB020',
  goldLight: '#FFD166',
  goldSoft: '#FFE3A8',
  orange: '#FF7A1A',
  orangeSoft: '#FFB27A',
  mint: '#5FE3C0',
  mintLight: '#9AF3E8',
  mintDeep: '#1E9E82',
  blue: '#5AA8FF',
  blueDeep: '#2F6FE0',
  purple: '#A78BFA',
  purpleDeep: '#7457E8',
  text: '#F7F4FF',
  textSoft: '#CFC8EA',
  textMuted: '#9C93C4',
  textFaint: '#756CA3',
  green: '#3ED598',
  red: '#FF6B7A',
  ink: '#120E28',
} as const;

const SERIF = SERIF_FONT;
const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

const cardShadow = { enabled: true, color: '#04020E', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.42 };
const softShadow = { enabled: true, color: '#04020E', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.32 };
const cardFill: FillStyle = { type: 'linear', color: C.panel2, color2: '#181239', angle: 150, opacity: 1 };
const cardStroke: StrokeStyle = { color: C.line, width: 1.5, opacity: 1 };

const btnGold = {
  background: C.gold, hoverBackground: C.goldLight, textColor: C.ink,
  fontSize: 20, fontWeight: 700, radius: 16, borderColor: C.gold, borderWidth: 0, paddingX: 20,
};
const btnGhost = {
  background: C.panel2, hoverBackground: C.panel3, textColor: C.text,
  fontSize: 19, fontWeight: 600, radius: 16, borderColor: C.line, borderWidth: 2, paddingX: 18,
};
const btnMint = {
  background: C.mint, hoverBackground: C.mintLight, textColor: C.ink,
  fontSize: 19, fontWeight: 700, radius: 16, borderColor: C.mint, borderWidth: 0, paddingX: 18,
};
const btnBlue = {
  background: C.blueDeep, hoverBackground: '#4B8BFF', textColor: '#FFFFFF',
  fontSize: 19, fontWeight: 600, radius: 16, borderColor: C.blue, borderWidth: 1.5, paddingX: 18,
};
const btnPurple = {
  background: C.purpleDeep, hoverBackground: '#8A6BFF', textColor: '#FFFFFF',
  fontSize: 19, fontWeight: 600, radius: 16, borderColor: C.purple, borderWidth: 1.5, paddingX: 18,
};

type BtnTone = 'gold' | 'ghost' | 'mint' | 'blue' | 'purple';

interface MakeBtnInput {
  id: string;
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: BtnTone;
  fontSize?: number;
  radius?: number;
  hoverEffect?: ButtonNode['hoverEffect'];
  paddingX?: number;
}

/** 统一风格的主题按钮 */
function makeBtn(input: MakeBtnInput): ButtonNode {
  const height = input.height ?? 52;
  const tone = input.tone ?? 'ghost';
  const base =
    tone === 'gold' ? btnGold : tone === 'mint' ? btnMint : tone === 'blue' ? btnBlue : tone === 'purple' ? btnPurple : btnGhost;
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
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...base,
      fontSize: input.fontSize ?? base.fontSize,
      radius: input.radius ?? base.radius,
      paddingX: input.paddingX ?? base.paddingX,
    },
  });
}

/** 给节点加上「按下弹跳、松开复位」的手动片段与按压交互，返回片段 ID */
function pressFx(node: SceneNode, duration = 360): string {
  const clip = animate(node, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration, name: '按压弹跳' });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
  return clip.id;
}

/** 给按钮挂上单击动作与按压反馈，可选双击音效与悬停提示 */
function wireBtn(
  button: ButtonNode,
  onClick: Action[],
  opts: { doubleAudio?: string; hoverTipId?: string } = {},
): void {
  interact(button, 'click', onClick);
  pressFx(button);
  if (opts.doubleAudio) interact(button, 'doubleClick', [act.audio(opts.doubleAudio, false)]);
  if (opts.hoverTipId) {
    interact(button, 'hoverEnter', [act.show(opts.hoverTipId, 'fade')]);
    interact(button, 'hoverLeave', [act.hide(opts.hoverTipId, 'fade')]);
  }
}

/** 隐藏状态徽章文字（带底色圆角），用于分支结果、开关状态与通关徽章 */
function badgeText(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  bg: string,
  color: string,
  fontSize = 16,
): TextNode {
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    visible: false,
    background: { type: 'solid', color: bg },
    radius: Math.round(height / 2),
    padding: 4,
    style: { fontSize, fontWeight: 700, color, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 悬浮提示卡（初始隐藏）：用于 hoverEnter 显示 / hoverLeave 隐藏的说明卡片 */
function tipCard(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  accent: string = C.mint,
  iconName = 'info',
): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${id}-bg`, name: '提示卡底板', x: 0, y: 0, width, height, radius: 14,
        fill: { type: 'solid', color: C.panel3 }, stroke: { color: accent, width: 1.5 }, shadow: softShadow,
      }),
      icon({
        id: `${id}-icon`, name: '提示卡图标', x: 12, y: Math.max(6, Math.round(height / 2 - 13)),
        width: 26, height: 26, icon: iconName, color: accent, strokeWidth: 2,
      }),
      t({
        id: `${id}-text`, name: '提示卡文字', x: 46, y: 4, width: width - 58, height: height - 8, text,
        style: { fontSize: 15.5, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
    ],
    { id, name, x, y, width, height, visible: false },
  );
}

// ---------------------------------------------------------------- 通用页面元素
/** 栏目眉标 */
function kicker(id: string, text: string): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 66, width: 1220, height: 26, text,
    style: { fontSize: 18.5, fontWeight: 700, color: C.gold, letterSpacing: 2.5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 右上角页码 */
function pageNumber(id: string, text: string): TextNode {
  return t({
    id, name: '页码', x: 1640, y: 66, width: 160, height: 26, text,
    style: { fontSize: 17, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页统一主标题（44px 粗体，宽度 1160 内单行） */
function titleText(id: string, text: string): TextNode {
  return t({
    id, name: `页面标题 · ${text}`, x: 120, y: 92, width: 1160, height: 66, text,
    style: { fontSize: 44, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
}

/** 内容页统一导语 */
function leadText(id: string, text: string, width = 1000): TextNode {
  return t({
    id, name: '页面导语', x: 122, y: 168, width, height: 32, text,
    style: { fontSize: 19, fontWeight: 400, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
}

/** 标题行右侧的隐藏快捷键提示（pageEnter 延迟弹出，也可由 H 键或悬停「下一页」显示） */
function headerTip(id: string, text: string): TextNode {
  return t({
    id, name: '快捷键提示（初始隐藏）', x: 1360, y: 100, width: 440, height: 30, text, visible: false,
    style: { fontSize: 15, fontWeight: 600, color: C.mint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 深色卡片底板（作为分组或页面顶层使用） */
function panelBg(id: string, name: string, x: number, y: number, width: number, height: number, radius = 22): ShapeNode {
  return shape('roundRect', { id, name, x, y, width, height, radius, fill: cardFill, stroke: cardStroke, shadow: cardShadow });
}

interface NavBarResult {
  prev: ButtonNode;
  next: ButtonNode;
  hint: TextNode;
  footerLeft: TextNode;
  footerRight: TextNode;
  nodes: SceneNode[];
}

/** 内容页统一底部导航：上一页 / 下一页 / 操作提示 / 左右页脚 */
function navBar(prefix: string, hintText: string, zoneLabel: string, tipId?: string): NavBarResult {
  const prev = makeBtn({
    id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y: 906, width: 172, height: 52,
    icon: 'arrowLeft', iconPosition: 'left', tone: 'ghost', fontSize: 19,
  });
  interact(prev, 'click', [act.prev()]);
  pressFx(prev);
  const next = makeBtn({
    id: `${prefix}-next`, name: '下一页按钮', label: '下一页', x: 1628, y: 906, width: 172, height: 52,
    icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 19,
  });
  interact(next, 'click', [act.next()]);
  pressFx(next);
  if (tipId) {
    interact(next, 'hoverEnter', [act.show(tipId, 'fade')]);
    interact(next, 'hoverLeave', [act.hide(tipId, 'fade')]);
  }
  const hint = t({
    id: `${prefix}-navhint`, name: '导航提示', x: 310, y: 916, width: 1300, height: 32, text: hintText,
    style: { fontSize: 17, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footerLeft = t({
    id: `${prefix}-footer-l`, name: '页脚左侧', x: 120, y: 986, width: 1000, height: 28,
    text: `组件奇境 · ${zoneLabel}`,
    style: { fontSize: 15.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footerRight = t({
    id: `${prefix}-footer-r`, name: '页脚右侧', x: 1100, y: 986, width: 700, height: 28,
    text: '21 类节点 · 15 种动作 · 6 种节点事件 · 4 种页面事件',
    style: { fontSize: 15.5, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  return { prev, next, hint, footerLeft, footerRight, nodes: [prev, next, hint, footerLeft, footerRight] };
}

/** 玩法 / 行业 / 挑战馆页面底部翻页条：上一页 + 下一页 + 翻页提示 */
function extNavBar(prefix: string): { prev: ButtonNode; next: ButtonNode; hint: TextNode } {
  const prev = makeBtn({
    id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y: 906, width: 172, height: 52,
    icon: 'arrowLeft', iconPosition: 'left', tone: 'ghost', fontSize: 19,
  });
  interact(prev, 'click', [act.prev()]);
  pressFx(prev);
  const next = makeBtn({
    id: `${prefix}-next`, name: '下一页按钮', label: '下一页', x: 1628, y: 906, width: 172, height: 52,
    icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 19,
  });
  interact(next, 'click', [act.next()]);
  pressFx(next);
  const hint = t({
    id: `${prefix}-navhint`, name: '导航提示', x: 310, y: 916, width: 1300, height: 32,
    text: '点「下一页」继续下一站 · 按 H 开关提示 · 按 F 全屏',
    style: { fontSize: 16, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  return { prev, next, hint };
}

// ---------------------------------------------------------------- 内嵌原创 SVG 素材
/** 展馆主视觉插画：展馆大厅、招牌与四张漂浮组件卡（原创 SVG，含中文标注） */
const GALLERY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 600" width="820" height="600">
  <defs>
    <linearGradient id="gal-sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1B1240"/>
      <stop offset="1" stop-color="#2A1D5E"/>
    </linearGradient>
    <linearGradient id="gal-hall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3B2C7A"/>
      <stop offset="1" stop-color="#1F1748"/>
    </linearGradient>
    <linearGradient id="gal-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFD166"/>
      <stop offset="1" stop-color="#FF9F1C"/>
    </linearGradient>
    <radialGradient id="gal-aura" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFB020" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#FFB020" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="1" y="1" width="818" height="598" rx="28" fill="url(#gal-sky)" stroke="#4B3B94" stroke-width="2"/>
  <text x="32" y="48" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="26" font-weight="700" fill="#FFB020">组件奇境展馆</text>
  <text x="788" y="46" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" letter-spacing="2" fill="#9C93C4">COMPONENT GALLERY</text>
  <circle cx="410" cy="300" r="230" fill="url(#gal-aura)" opacity="0.55"/>
  <path d="M 210 300 Q 410 150 610 300 L 610 450 L 210 450 Z" fill="url(#gal-hall)" stroke="#6B5BC0" stroke-width="2.5"/>
  <path d="M 190 300 Q 410 120 630 300" fill="none" stroke="#FFB020" stroke-width="6" stroke-linecap="round"/>
  <rect x="240" y="318" width="340" height="118" rx="14" fill="#171139" stroke="#4B3B94" stroke-width="2"/>
  <rect x="382" y="356" width="56" height="80" rx="28" fill="url(#gal-gold)"/>
  <rect x="392" y="368" width="36" height="68" rx="18" fill="#1B1240"/>
  <rect x="250" y="330" width="18" height="94" rx="8" fill="#2C2160"/>
  <rect x="552" y="330" width="18" height="94" rx="8" fill="#2C2160"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" text-anchor="middle">
    <text x="410" y="268" font-size="30" font-weight="800" fill="#FFD166" letter-spacing="6">组件奇境</text>
    <text x="410" y="294" font-size="14" fill="#CFC8EA">21 类节点 · 互动体验馆</text>
  </g>
  <rect x="186" y="450" width="448" height="24" rx="12" fill="#2C2160" stroke="#4B3B94" stroke-width="2"/>
  <g>
    <rect x="58" y="150" width="152" height="96" rx="16" fill="#241C50" stroke="#FFB020" stroke-width="1.8"/>
    <text x="76" y="178" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#FFD166">文本 text</text>
    <rect x="76" y="190" width="96" height="8" rx="4" fill="#5FE3C0"/>
    <rect x="76" y="206" width="72" height="8" rx="4" fill="#9C93C4"/>
    <rect x="76" y="222" width="84" height="8" rx="4" fill="#9C93C4"/>
  </g>
  <g>
    <rect x="610" y="150" width="152" height="96" rx="16" fill="#241C50" stroke="#5FE3C0" stroke-width="1.8"/>
    <text x="628" y="178" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#9AF3E8">图表 chart</text>
    <rect x="630" y="210" width="16" height="24" rx="4" fill="#5FE3C0"/>
    <rect x="654" y="196" width="16" height="38" rx="4" fill="#5AA8FF"/>
    <rect x="678" y="184" width="16" height="50" rx="4" fill="#FFB020"/>
    <rect x="702" y="200" width="16" height="34" rx="4" fill="#A78BFA"/>
    <rect x="726" y="190" width="16" height="44" rx="4" fill="#FF7A1A"/>
  </g>
  <g>
    <rect x="58" y="388" width="152" height="96" rx="16" fill="#241C50" stroke="#5AA8FF" stroke-width="1.8"/>
    <text x="76" y="416" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#9CC8FF">题型 quiz</text>
    <rect x="76" y="430" width="116" height="14" rx="7" fill="#33286A"/>
    <circle cx="84" cy="437" r="4" fill="#5FE3C0"/>
    <rect x="94" y="433" width="84" height="8" rx="4" fill="#CFC8EA"/>
    <rect x="76" y="452" width="116" height="14" rx="7" fill="#33286A"/>
    <circle cx="84" cy="459" r="4" fill="#FFB020"/>
    <rect x="94" y="455" width="66" height="8" rx="4" fill="#CFC8EA"/>
  </g>
  <g>
    <rect x="610" y="388" width="152" height="96" rx="16" fill="#241C50" stroke="#FF7A1A" stroke-width="1.8"/>
    <text x="628" y="416" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#FFC08A">提示音 audio</text>
    <rect x="630" y="438" width="8" height="16" rx="4" fill="#FF7A1A"/>
    <rect x="644" y="430" width="8" height="32" rx="4" fill="#FFB020"/>
    <rect x="658" y="434" width="8" height="24" rx="4" fill="#FF7A1A"/>
    <rect x="672" y="426" width="8" height="40" rx="4" fill="#FFB020"/>
    <rect x="686" y="436" width="8" height="20" rx="4" fill="#FF7A1A"/>
    <rect x="700" y="430" width="8" height="32" rx="4" fill="#FFB020"/>
    <rect x="714" y="438" width="8" height="16" rx="4" fill="#FF7A1A"/>
    <path d="M 734 438 L 748 430 L 748 462 L 734 454 Z" fill="#FFD166"/>
  </g>
  <g stroke="#7C6BCB" stroke-width="2" stroke-dasharray="5 7" fill="none">
    <path d="M 210 200 C 190 200 170 198 150 198"/>
    <path d="M 610 200 C 630 200 650 198 670 198"/>
    <path d="M 210 436 C 190 436 170 436 150 436"/>
    <path d="M 610 436 C 630 436 650 436 670 436"/>
  </g>
  <path d="M 96 106 l 5 12 13 1 -10 8 4 13 -12 -7 -12 7 4 -13 -10 -8 13 -1 Z" fill="#FFD166" opacity="0.9"/>
  <path d="M 712 96 l 4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1 Z" fill="#5FE3C0" opacity="0.9"/>
  <circle cx="408" cy="104" r="4" fill="#FFD166"/>
  <circle cx="500" cy="86" r="3" fill="#5AA8FF"/>
  <circle cx="322" cy="92" r="3" fill="#A78BFA"/>
  <rect x="110" y="520" width="600" height="48" rx="24" fill="url(#gal-gold)"/>
  <text x="410" y="551" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="19" font-weight="800" fill="#1B1240">21 类节点 · 15 种动作 · 6 种事件 · 11 站</text>
</svg>`;

/** 十一站逛展路线图（原创 SVG，站点坐标与页面热点一一对应） */
const ROUTE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 350" width="900" height="350">
  <defs>
    <linearGradient id="rt-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1B1240"/>
      <stop offset="1" stop-color="#241A56"/>
    </linearGradient>
    <linearGradient id="rt-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFB020"/>
      <stop offset="0.5" stop-color="#5FE3C0"/>
      <stop offset="1" stop-color="#5AA8FF"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="898" height="348" rx="20" fill="url(#rt-bg)" stroke="#3D3272" stroke-width="2"/>
  <text x="26" y="38" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="20" font-weight="700" fill="#FFB020">十一站逛展路线图</text>
  <text x="874" y="36" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#9C93C4">示例路线 · 可跳站</text>
  <path d="M 60 230 C 86 230 112 168 138 168 S 190 230 216 230 S 268 168 294 168 S 346 230 372 230 S 424 168 450 168 S 502 230 528 230 S 580 168 606 168 S 658 230 684 230 S 736 168 762 168 S 814 230 840 230" fill="none" stroke="url(#rt-line)" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
  <path d="M 60 230 C 86 230 112 168 138 168 S 190 230 216 230 S 268 168 294 168 S 346 230 372 230 S 424 168 450 168 S 502 230 528 230 S 580 168 606 168 S 658 230 684 230 S 736 168 762 168 S 814 230 840 230" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.55"/>
  <g fill="#1B1240" stroke="#FFB020" stroke-width="3">
    <circle cx="60" cy="230" r="10"/><circle cx="138" cy="168" r="10"/><circle cx="216" cy="230" r="10"/><circle cx="294" cy="168" r="10"/><circle cx="372" cy="230" r="10"/><circle cx="450" cy="168" r="10"/><circle cx="528" cy="230" r="10"/><circle cx="606" cy="168" r="10"/><circle cx="684" cy="230" r="10"/><circle cx="762" cy="168" r="10"/><circle cx="840" cy="230" r="10"/>
  </g>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#FFD166" text-anchor="middle">
    <text x="60" y="234">01</text><text x="138" y="172">02</text><text x="216" y="234">03</text><text x="294" y="172">04</text><text x="372" y="234">05</text><text x="450" y="172">06</text><text x="528" y="234">07</text><text x="606" y="172">08</text><text x="684" y="234">09</text><text x="762" y="172">10</text><text x="840" y="234">11</text>
  </g>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12.5" fill="#CFC8EA" text-anchor="middle">
    <text x="60" y="264">01 封面</text>
    <text x="138" y="144">02 导览</text>
    <text x="528" y="264">07 布局</text>
    <text x="684" y="264">09 动画</text>
    <text x="762" y="144">10 速查</text>
    <text x="840" y="264">11 挑战</text>
  </g>
  <text x="26" y="330" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12.5" fill="#9C93C4">提示：无文字标注的站点上叠加热点圆点，点击即可查看该展区亮点；路线与站点为示例。</text>
</svg>`;

/** 组件拼贴示意图：六个小方块分别展示文本、形状、图表、答题、图片与音频（原创 SVG） */
const COLLAGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 500" width="620" height="500">
  <rect x="1" y="1" width="618" height="498" rx="20" fill="#1B1240" stroke="#3D3272" stroke-width="2"/>
  <text x="22" y="36" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="18" font-weight="700" fill="#FFB020">组件拼贴示意</text>
  <text x="598" y="34" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9C93C4">原创 SVG 图示</text>
  <g>
    <rect x="22" y="54" width="176" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="36" y="78" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">文本</text>
    <rect x="36" y="90" width="118" height="10" rx="5" fill="#FFB020"/>
    <rect x="36" y="110" width="146" height="7" rx="3.5" fill="#CFC8EA"/>
    <rect x="36" y="126" width="130" height="7" rx="3.5" fill="#9C93C4"/>
    <rect x="36" y="142" width="96" height="7" rx="3.5" fill="#9C93C4"/>
    <rect x="36" y="160" width="70" height="14" rx="7" fill="#33286A"/>
    <rect x="42" y="165" width="58" height="4" rx="2" fill="#5FE3C0"/>
  </g>
  <g>
    <rect x="218" y="54" width="176" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="232" y="78" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">形状</text>
    <rect x="238" y="96" width="38" height="38" rx="8" fill="#5FE3C0"/>
    <circle cx="308" cy="115" r="19" fill="#5AA8FF"/>
    <path d="M 350 134 L 370 98 L 390 134 Z" fill="#FFB020"/>
    <path d="M 250 164 l 6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1 Z" fill="#FF7A1A"/>
    <rect x="302" y="148" width="80" height="10" rx="5" fill="#A78BFA"/>
    <path d="M 304 172 L 380 172" stroke="#FFD166" stroke-width="4" stroke-linecap="round"/>
    <path d="M 372 164 L 382 172 L 372 180" fill="none" stroke="#FFD166" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g>
    <rect x="414" y="54" width="184" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="428" y="78" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">图表</text>
    <line x1="436" y1="164" x2="576" y2="164" stroke="#6B5BC0" stroke-width="2"/>
    <rect x="440" y="128" width="18" height="36" rx="4" fill="#5FE3C0"/>
    <rect x="468" y="110" width="18" height="54" rx="4" fill="#5AA8FF"/>
    <rect x="496" y="94" width="18" height="70" rx="4" fill="#FFB020"/>
    <rect x="524" y="120" width="18" height="44" rx="4" fill="#A78BFA"/>
    <rect x="552" y="104" width="18" height="60" rx="4" fill="#FF7A1A"/>
  </g>
  <g>
    <rect x="22" y="200" width="176" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="36" y="224" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">答题</text>
    <rect x="36" y="238" width="148" height="20" rx="10" fill="#33286A"/>
    <circle cx="48" cy="248" r="5" fill="#5FE3C0"/>
    <rect x="60" y="244" width="96" height="8" rx="4" fill="#CFC8EA"/>
    <rect x="36" y="264" width="148" height="20" rx="10" fill="#33286A"/>
    <circle cx="48" cy="274" r="5" fill="#FFB020"/>
    <rect x="60" y="270" width="76" height="8" rx="4" fill="#CFC8EA"/>
    <rect x="36" y="290" width="148" height="20" rx="10" fill="#33286A"/>
    <circle cx="48" cy="300" r="5" fill="#5AA8FF"/>
    <rect x="60" y="296" width="86" height="8" rx="4" fill="#CFC8EA"/>
  </g>
  <g>
    <rect x="218" y="200" width="176" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="232" y="224" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">图片与图标</text>
    <rect x="234" y="238" width="144" height="62" rx="10" fill="#171139" stroke="#4B3B94" stroke-width="1.5"/>
    <circle cx="262" cy="256" r="8" fill="#FFD166"/>
    <path d="M 244 292 L 278 264 L 302 286 L 322 270 L 368 292 Z" fill="#5FE3C0" opacity="0.8"/>
    <g stroke="#FFB020" stroke-width="2.4" stroke-linecap="round" fill="none">
      <path d="M 246 316 l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z"/>
      <path d="M 286 314 l 3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z"/>
      <path d="M 322 312 l 5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 Z"/>
    </g>
  </g>
  <g>
    <rect x="414" y="200" width="184" height="130" rx="14" fill="#221B4A" stroke="#41357C" stroke-width="1.5"/>
    <text x="428" y="224" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#FFD166">音频</text>
    <circle cx="468" cy="286" r="26" fill="#33286A" stroke="#FFB020" stroke-width="2"/>
    <path d="M 460 274 L 482 286 L 460 298 Z" fill="#FFD166"/>
    <g fill="#5FE3C0">
      <rect x="510" y="274" width="7" height="24" rx="3.5"/>
      <rect x="523" y="262" width="7" height="48" rx="3.5"/>
      <rect x="536" y="270" width="7" height="32" rx="3.5"/>
      <rect x="549" y="256" width="7" height="60" rx="3.5"/>
      <rect x="562" y="268" width="7" height="36" rx="3.5"/>
      <rect x="575" y="262" width="7" height="48" rx="3.5"/>
    </g>
    <text x="428" y="324" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#9C93C4">提示音 · 波形 · 播放按钮</text>
  </g>
  <rect x="22" y="348" width="576" height="64" rx="18" fill="#241C50" stroke="#4B3B94" stroke-width="1.5"/>
  <text x="310" y="386" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="18" font-weight="700" fill="#FFD166">21 类节点，拼成一座会动的展馆</text>
  <text x="310" y="456" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#CFC8EA">文字 · 形状 · 图表 · 题型 · 媒体 · 容器，自由组合成每一页</text>
</svg>`;

/** 媒体与素材馆展柜图：图片框、音频播放器与 data URL 代码卡（原创 SVG） */
const MEDIA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 340" width="900" height="340">
  <defs>
    <linearGradient id="md-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1B1240"/>
      <stop offset="1" stop-color="#271C5A"/>
    </linearGradient>
    <linearGradient id="md-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5FE3C0"/>
      <stop offset="1" stop-color="#1E9E82"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="898" height="338" rx="24" fill="url(#md-bg)" stroke="#4B3B94" stroke-width="2"/>
  <text x="32" y="44" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="22" font-weight="700" fill="#FFB020">媒体与素材馆 · 内嵌资源展柜</text>
  <text x="868" y="42" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#9C93C4">SVG + WAV · data URL</text>
  <rect x="44" y="74" width="260" height="190" rx="18" fill="#171139" stroke="#FFB020" stroke-width="2"/>
  <rect x="56" y="86" width="236" height="166" rx="12" fill="#221B4A"/>
  <circle cx="108" cy="128" r="20" fill="#FFD166"/>
  <path d="M 64 238 L 132 156 L 178 204 L 214 172 L 284 238 Z" fill="url(#md-hill)"/>
  <path d="M 214 172 L 244 200 L 284 238 L 238 238 Z" fill="#1E9E82"/>
  <path d="M 236 112 l 6 14 15 1 -11 10 4 15 -14 -8 -14 8 4 -15 -11 -10 15 -1 Z" fill="#FFD166" opacity="0.9"/>
  <text x="44" y="292" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#CFC8EA">原创 SVG 图示 · 放大不糊、可内嵌中文</text>
  <rect x="340" y="74" width="250" height="190" rx="18" fill="#221B4A" stroke="#5FE3C0" stroke-width="2"/>
  <text x="358" y="106" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#9AF3E8">提示音素材 · 5 段</text>
  <circle cx="378" cy="160" r="26" fill="#33286A" stroke="#FFB020" stroke-width="2"/>
  <path d="M 370 148 L 392 160 L 370 172 Z" fill="#FFD166"/>
  <g fill="#5FE3C0">
    <rect x="420" y="148" width="7" height="24" rx="3.5"/>
    <rect x="433" y="136" width="7" height="48" rx="3.5"/>
    <rect x="446" y="144" width="7" height="32" rx="3.5"/>
    <rect x="459" y="128" width="7" height="64" rx="3.5"/>
    <rect x="472" y="140" width="7" height="40" rx="3.5"/>
    <rect x="485" y="132" width="7" height="56" rx="3.5"/>
    <rect x="498" y="146" width="7" height="28" rx="3.5"/>
    <rect x="511" y="138" width="7" height="44" rx="3.5"/>
    <rect x="524" y="148" width="7" height="24" rx="3.5"/>
    <rect x="537" y="134" width="7" height="52" rx="3.5"/>
    <rect x="550" y="144" width="7" height="32" rx="3.5"/>
  </g>
  <rect x="358" y="206" width="214" height="8" rx="4" fill="#33286A"/>
  <rect x="358" y="206" width="118" height="8" rx="4" fill="#FFB020"/>
  <circle cx="476" cy="210" r="8" fill="#FFD166"/>
  <text x="358" y="238" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12.5" fill="#9C93C4">chime · success · sparkle</text>
  <text x="358" y="254" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12.5" fill="#9C93C4">click · alert</text>
  <text x="340" y="292" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#CFC8EA">内嵌 WAV · 单击试听、双击停止</text>
  <rect x="626" y="74" width="240" height="190" rx="18" fill="#120E28" stroke="#5AA8FF" stroke-width="2"/>
  <text x="644" y="106" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#9CC8FF">data URL 内嵌</text>
  <g font-family="'Cascadia Code','Consolas',monospace" font-size="12.5" fill="#CFC8EA">
    <text x="644" y="138">data:image/svg+xml;</text>
    <text x="644" y="158">base64,PHN2Zy4uLg==</text>
    <text x="644" y="186">data:audio/wav;</text>
    <text x="644" y="206">base64,UklGRi4uLg==</text>
  </g>
  <rect x="644" y="224" width="204" height="26" rx="13" fill="#241C50" stroke="#4B3B94" stroke-width="1"/>
  <text x="746" y="241" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#FFD166">素材随项目一起打包</text>
  <text x="626" y="292" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#CFC8EA">导出离线 HTML 同样可用</text>
  <text x="450" y="324" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13.5" fill="#9C93C4">图片必填 alt · 素材 ID 全项目唯一 · 声明过的素材都要被引用</text>
</svg>`;

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'gal-cover',
    '封面 · 组件奇境展馆',
    { type: 'gradient', color: C.bgDeep, color2: '#20164C', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  const glowBlue = shape('ellipse', {
    id: 'gal-cv-glow-blue', name: '紫蓝环境光晕', x: 1000, y: 64, width: 760, height: 760,
    fill: { type: 'solid', color: C.purpleDeep, opacity: 0.16 }, filters: { blur: 24 },
  });
  const glowGold = shape('ellipse', {
    id: 'gal-cv-glow-gold', name: '暖金环境光晕', x: 64, y: 600, width: 560, height: 400,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 }, filters: { blur: 24 },
  });

  const kick = t({
    id: 'gal-cv-kicker', name: '封面眉标', x: 124, y: 104, width: 900, height: 32, text: '平台功能示例 · 组件速查活体说明书',
    style: { fontSize: 20, fontWeight: 700, color: C.gold, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNumber('gal-cv-num', '01 / 30');
  const title = t({
    id: 'gal-cv-title', name: '封面主标题', x: 120, y: 146, width: 960, height: 132, text: '组件奇境展馆',
    style: { fontFamily: SERIF, fontSize: 104, fontWeight: 900, color: C.text, letterSpacing: 2, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'gal-cv-sub', name: '封面副标题', x: 124, y: 286, width: 920, height: 64, text: '21 类节点与交互动效体验馆',
    style: { fontSize: 44, fontWeight: 700, color: C.goldLight, lineHeight: 1.25, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'gal-cv-desc', name: '封面导语', x: 124, y: 364, width: 860, height: 112,
    text: '一座可以亲手操作的活体说明书：从文本、形状到图表、题型、媒体与动效，每一站都能点、能拖、能翻、能答题。逛完 30 页，你就掌握了搭建互动演示的全部积木。',
    style: { fontSize: 22, fontWeight: 400, color: C.textSoft, lineHeight: 1.7, wrap: true },
  });
  const meta = t({
    id: 'gal-cv-meta', name: '封面课程规格', x: 124, y: 494, width: 940, height: 32,
    text: '共 30 页 · 约 73 分钟 · 21 类节点 · 15 种动作 · 6 种节点事件 · 4 种页面事件',
    style: { fontSize: 17, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const decoStar = shape('star', {
    id: 'gal-cv-star', name: '漂浮星形装饰', x: 1046, y: 452, width: 58, height: 58, sides: 5, innerRadius: 0.45,
    fill: { type: 'solid', color: C.gold }, shadow: softShadow,
  });
  const decoDiamond = shape('diamond', {
    id: 'gal-cv-diamond', name: '漂浮菱形装饰', x: 1068, y: 598, width: 40, height: 40,
    fill: { type: 'solid', color: C.mint }, opacity: 0.9,
  });

  const heroRing = shape('ellipse', {
    id: 'gal-cv-hero-ring', name: '主视觉外环', x: 1134, y: 124, width: 702, height: 532,
    fill: { type: 'none' }, stroke: { color: C.gold, width: 1.5, opacity: 0.28 },
  });
  const hero = img({
    id: 'gal-cv-hero', name: '组件奇境展馆主视觉', x: 1160, y: 148, width: 650, height: 480,
    assetId: 'gal-asset-gallery', fit: 'contain', radius: 28,
    border: { color: C.gold, width: 2, opacity: 0.8 },
    alt: '组件奇境展馆主视觉插画：深紫色展馆大厅上方悬着「组件奇境」与「21 类节点 · 互动体验馆」招牌，四周漂浮文本、图表、答题与提示音四张组件卡片，底部横幅写着 21 类节点、15 种动作、6 种事件、11 站。',
    shadow: cardShadow,
  });
  animate(hero, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 620 });
  const hs = hotspot({
    id: 'gal-cv-hs', name: '热点 · 逛展须知', x: 1742, y: 162, width: 48, height: 48,
    label: '逛展须知', color: C.gold, labelColor: C.ink, labelPosition: 'left', pulse: true, tipWidth: 340,
    tip: '本展馆共 30 页：先看导览，再依次体验文本与形状、图表、互动题型、媒体素材、布局容器、交互动效、动画转场、组件速查表、玩法互动馆、行业场景馆、挑战与复盘馆与创作挑战；页面中的示例数据均已标注。',
  });
  animate(hs, 'pop', { trigger: 'click', duration: 360 });

  const statDefs = [
    { num: '21', label: '类节点', color: C.gold },
    { num: '15', label: '种交互动作', color: C.mint },
    { num: '8', label: '种图表类型', color: C.blue },
    { num: '5', label: '段内嵌提示音', color: C.orange },
  ];
  const statChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'gal-cv-stats-bg', name: '数据速览底板', x: 0, y: 0, width: 650, height: 98, radius: 22,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
  ];
  statDefs.forEach((item, index) => {
    const x = index * 162;
    if (index > 0) {
      statChildren.push(shape('rect', {
        id: `gal-cv-stats-div-${index}`, name: `数据分隔线 ${index}`, x, y: 20, width: 1.5, height: 58,
        fill: { type: 'solid', color: C.line },
      }));
    }
    statChildren.push(
      t({
        id: `gal-cv-stat-num-${index + 1}`, name: `数据数字 · ${item.num}`, x: x + 16, y: 10, width: 130, height: 44, text: item.num,
        style: { fontFamily: MONO, fontSize: 34, fontWeight: 800, color: item.color, valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `gal-cv-stat-label-${index + 1}`, name: `数据说明 · ${item.label}`, x: x + 16, y: 54, width: 136, height: 28, text: item.label,
        style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
  });
  const stats = group(statChildren, { id: 'gal-cv-stats', name: '展馆数据速览', x: 1160, y: 660, width: 650, height: 98 });

  const cta = makeBtn({
    id: 'gal-cv-start', name: '开始逛展按钮', label: '开始逛展', x: 124, y: 548, width: 272, height: 68,
    icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 25, radius: 20,
  });
  interact(cta, 'click', [act.next()]);
  pressFx(cta);
  interact(cta, 'hoverEnter', [act.show('gal-cv-cta-tip', 'fade')]);
  interact(cta, 'hoverLeave', [act.hide('gal-cv-cta-tip', 'fade')]);

  const audioBtn = makeBtn({
    id: 'gal-cv-audio', name: '提示音按钮', label: '提示音', x: 414, y: 548, width: 208, height: 68,
    icon: 'music', iconPosition: 'left', tone: 'ghost', fontSize: 22, radius: 20,
  });
  interact(audioBtn, 'click', [act.audio('gal-audio-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('gal-audio-sparkle', false)]);
  pressFx(audioBtn);
  interact(audioBtn, 'hoverEnter', [act.show('gal-cv-audio-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('gal-cv-audio-tip', 'fade')]);

  const fullBtn = makeBtn({
    id: 'gal-cv-full', name: '全屏逛展按钮', label: '全屏逛展', x: 640, y: 548, width: 224, height: 68,
    icon: 'monitor', iconPosition: 'left', tone: 'ghost', fontSize: 22, radius: 20,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('gal-audio-success', false)]);
  pressFx(fullBtn);
  interact(fullBtn, 'hoverEnter', [act.show('gal-cv-full-tip', 'fade')]);
  interact(fullBtn, 'hoverLeave', [act.hide('gal-cv-full-tip', 'fade')]);

  const quickBtn = makeBtn({
    id: 'gal-cv-shortcut', name: '直达速查表按钮', label: '直达速查表', x: 882, y: 560, width: 190, height: 48,
    icon: 'list', iconPosition: 'left', tone: 'purple', fontSize: 17, radius: 16,
  });
  interact(quickBtn, 'click', [act.goto('gal-cheatsheet')]);
  pressFx(quickBtn);
  interact(quickBtn, 'hoverEnter', [act.show('gal-cv-quick-tip', 'fade')]);
  interact(quickBtn, 'hoverLeave', [act.hide('gal-cv-quick-tip', 'fade')]);

  const ctaTip = t({
    id: 'gal-cv-cta-tip', name: '开始逛展悬停提示', x: 124, y: 626, width: 1000, height: 28,
    text: '点击「开始逛展」或按 1 键进入展区导览', visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioTip = t({
    id: 'gal-cv-audio-tip', name: '提示音悬停提示', x: 414, y: 626, width: 960, height: 28,
    text: '单击试听双音铃 · 双击试听星光音 · 按住有回弹', visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const fullTip = t({
    id: 'gal-cv-full-tip', name: '全屏悬停提示', x: 640, y: 626, width: 900, height: 28,
    text: '点击进入全屏 · 双击试听成功音 · 按 Esc 可退出', visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const quickTip = t({
    id: 'gal-cv-quick-tip', name: '快捷键提示（初始隐藏）', x: 124, y: 664, width: 1020, height: 32,
    text: '快捷键：F 全屏 · 1 开始逛展 · 2 直达速查表 · H 显示本页提示 · 点击空白收起', visible: false,
    style: { fontSize: 17.5, fontWeight: 600, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const coverFlip = flip({
    id: 'gal-cv-flip', name: '逛展通行证翻转卡', x: 124, y: 708, width: 400, height: 210, radius: 20,
    titleSize: 23, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: {
      title: '逛展通行证 · 先读再动手',
      body: '每站都有可玩组件，答对或互动可攒积分。',
      background: C.panel2, color: C.text, accent: C.gold,
    },
    back: {
      title: '逛展小贴士',
      body: '① 先读导览再动手\n② 关键按钮支持悬停、按压与双击\n③ 页脚导航随时翻站，按 H 看提示',
      background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight,
    },
  });

  const bullets = t({
    id: 'gal-cv-bullets', name: '封面亮点说明', x: 552, y: 726, width: 440, height: 168,
    text: '① 每站都配可玩的互动组件\n② 关键按钮支持悬停、按压、双击反馈\n③ 页脚导航随时翻站，也可按数字键直达\n④ 完成互动会写入变量，状态实时更新',
    style: { fontSize: 19, fontWeight: 500, color: C.textSoft, lineHeight: 1.85, wrap: true },
  });
  const heroNote1 = t({
    id: 'gal-cv-note-1', name: '展馆内容结构提示', x: 1160, y: 786, width: 650, height: 40,
    text: '九大展区 × 一条导览路线 × 一套速查表',
    style: { fontSize: 22, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const heroNote2 = t({
    id: 'gal-cv-note-2', name: '模板使用说明', x: 1160, y: 836, width: 650, height: 80,
    text: '本模板同时是产品功能示例：可以在编辑器中直接打开，逐个节点查看属性、动画与交互配置，再改造成自己的演示。',
    style: { fontSize: 18, fontWeight: 400, color: C.textSoft, lineHeight: 1.65, wrap: true },
  });
  const footer = t({
    id: 'gal-cv-footer', name: '封面页脚', x: 120, y: 990, width: 1680, height: 26,
    text: '组件奇境 · 21 类节点与交互动效体验馆 · 平台功能示例 · 30 页逛展',
    style: { fontSize: 17, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });

  add(
    p,
    glowBlue, glowGold, kick, num, title, sub, desc, meta, decoStar, decoDiamond, heroRing, hero, hs, stats,
    cta, audioBtn, fullBtn, quickBtn, ctaTip, audioTip, fullTip, quickTip, coverFlip, bullets, heroNote1, heroNote2, footer,
  );

  // 入场节奏：眉标 → 标题 → 导语 → 主视觉与数据 → 按钮与卡片
  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 620 });
  animate(sub, 'riseIn');
  animate(desc, 'fadeIn');
  animate(meta, 'fadeIn');
  animate(decoStar, 'float', { startMode: 'withPrev', delay: 400, duration: 2800 });
  animate(decoDiamond, 'pulseLoop', { startMode: 'withPrev', delay: 600, duration: 1600 });
  animate(heroRing, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(hs, 'fadeIn', { startMode: 'withPrev', delay: 500, duration: 400 });
  animate(stats, 'riseIn', { startMode: 'withPrev', delay: 400, duration: 500 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 260, duration: 520 });
  animate(audioBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(quickBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(coverFlip, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(bullets, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(heroNote1, 'fadeIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(heroNote2, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 400 });

  interact(p, 'pageEnter', [act.wait(900), act.show('gal-cv-quick-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('gal-guide')], { key: '1' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '2' });
  interact(p, 'keyDown', [act.show('gal-cv-quick-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('gal-cv-quick-tip', 'fade'),
    act.hide('gal-cv-cta-tip', 'fade'),
    act.hide('gal-cv-audio-tip', 'fade'),
    act.hide('gal-cv-full-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '欢迎来到《组件奇境：21 类节点与交互动效体验馆》。这是一份能亲手操作的活体说明书：本课共 30 页，大约 73 分钟，逛完九大展区与新增的玩法互动馆、行业场景馆、挑战与复盘馆，就能把文本、形状、图表、题型、媒体、容器、动效与玩法全部体验一遍。先看右侧的展馆主视觉：展馆里漂浮着文本、图表、答题与提示音四张组件卡；下方数据条标出 21 类节点、15 种交互动作、8 种图表类型与 5 段内嵌提示音。请学员先按「开始逛展」进入导览，也可以按 1 键进入；投影时点击「全屏逛展」或按 F。想了解逛展路线，可以点击右上角的「逛展须知」热点。右下角翻转卡写着逛展通行证：先读导览再动手，按 H 可随时唤出快捷键提示，点击空白画布可收起提示并停止声音。',
    goal: '建立对整座「组件奇境展馆」的整体印象，明确 30 页结构、21 类节点与 15 种动作的覆盖范围，并熟悉开始逛展、提示音与全屏入口。',
    points: [
      '课程规格：共 30 页 · 约 73 分钟，覆盖 21 类节点、15 种交互动作、6 种节点事件、4 种页面事件与 8 种图表类型。',
      '页面结构：封面、展区导览、九大展区（文本与形状、图表家族、互动题型、媒体与素材、布局与容器、交互动效、动画与转场、组件速查表、创作挑战），并新增玩法互动馆、行业场景馆与挑战复盘馆三个章节。',
      '素材说明：四张原创 SVG 图示与五段 WAV 提示音全部以 data URL 内嵌，导出离线 HTML 也能完整展示。',
      '操作入口：「开始逛展」进入下一页；「提示音」单击试听双音铃、双击试听星光音；「全屏逛展」进入全屏；「直达速查表」跳到第 10 页。',
    ],
    question: '如果只想快速查某类节点的适用场景，应该按哪个入口或快捷键？',
    answer: '可以点击「直达速查表」按钮，或按数字键 2 直接跳到第 10 页的组件速查表；按 1 则按顺序进入第 2 页展区导览。',
    operation:
      '点击「开始逛展」或按 1 进入导览；点击「提示音」单击试听、双击切换星光音，按「全屏逛展」或 F 进入全屏；点击「直达速查表」或按 2 跳到速查表；点击右上角「逛展须知」热点查看 30 页路线；悬停三个主按钮可显示操作提示；按 H 显示快捷键提示，点击空白画布收起提示并停止声音；翻转「逛展通行证」卡片可查看逛展小贴士。',
    transition: '先别急着动手，下一页先领一张展馆地图：看看四段路线、十一站站点与九大展区的必玩清单。',
    board: '逛展口诀：先看导览再动手，一图一表记心头；点按滑翻都体验，速查表里答案有。',
  });

  return p;
}

// ---------------------------------------------------------------- 02 展区导览
function buildGuidePage(): Page {
  const p = page(
    'gal-guide',
    '展区导览 · 21 类节点速览',
    { type: 'gradient', color: C.bgDeep, color2: '#191340', angle: 160 },
    { type: 'circle', duration: 680, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-gd-glow', name: '导览页环境光晕', x: 1100, y: 64, width: 600, height: 300,
    fill: { type: 'solid', color: C.purpleDeep, opacity: 0.12 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-gd-kicker', '展区 00 · 导览站 · 先领一张展馆地图');
  const num = pageNumber('gal-gd-num', '02 / 30');
  const title = titleText('gal-gd-title', '先领一张展馆地图，再逐站打卡');
  const lead = leadText('gal-gd-lead', '四段路线、十一站站点、九大展区：按顺序走完全程，也可以随时跳到最想玩的一站。');
  const routeDyn = t({
    id: 'gal-gd-route-dyn', name: '动态文本 · 当前路线站', x: 1200, y: 168, width: 600, height: 32,
    text: '当前路线：第 {{gal_route + 1}} 站 / 4 站',
    style: { fontSize: 19, fontWeight: 700, color: C.mint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tip = headerTip('gal-gd-tip', '快捷键已就绪：F 全屏 · 3 文本 · 5 题型 · 0 速查 · H 提示');

  const stepperNode = stepper({
    id: 'gal-gd-stepper', name: '四段逛展路线步骤条', x: 120, y: 214, width: 1680, height: 134,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'gal_route',
    steps: [
      { id: 'gal-gd-step-1', title: '入馆 · 封面启程', desc: '约 2 分钟 · 看展馆全貌', icon: 'play' },
      { id: 'gal-gd-step-2', title: '看展 · 导览与文本', desc: '约 7 分钟 · 领地图搭底座', icon: 'book' },
      { id: 'gal-gd-step-3', title: '玩转 · 图表题型媒体', desc: '约 11 分钟 · 三馆连玩', icon: 'grid' },
      { id: 'gal-gd-step-4', title: '收官 · 布局动效速查', desc: '约 15 分钟 · 挑战拿徽章', icon: 'trophy' },
    ],
    style: {
      accent: C.gold, doneColor: C.mint, lineColor: C.line, titleColor: C.text, descColor: C.textMuted,
      cardBg: C.panel2, borderColor: C.line, titleSize: 20, descSize: 14, radius: 16,
    },
  });

  const routeImg = img({
    id: 'gal-gd-route-img', name: '十一站逛展路线图', x: 120, y: 366, width: 730, height: 284,
    assetId: 'gal-asset-route', fit: 'contain', radius: 18,
    border: { color: C.line, width: 1.5, opacity: 1 },
    alt: '十一站逛展路线图：金色到薄荷再到电光蓝的波浪路线串联 01 封面、02 导览、03 文本馆、04 图表馆、05 题型馆、06 媒体馆、07 布局、08 动效馆、09 动画、10 速查、11 挑战共 11 个站点，其中 03 至 08 的五个站点上叠加热点圆点。',
    shadow: softShadow,
  });
  const routeCaption = t({
    id: 'gal-gd-route-caption', name: '路线图说明', x: 122, y: 654, width: 728, height: 26,
    text: '十一站路线图（示例）· 点击站点热点看亮点；点击上方步骤可切换路线读数',
    style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const hsDefs: { id: string; x: number; y: number; label: string; color: string; tip: string }[] = [
    {
      id: 'gal-gd-hs-03', x: 271, y: 529, label: '03 文本馆', color: C.gold,
      tip: '展区 01 · 文本与形状馆：文本样式、11 种形状、图标、分组、标签页、翻转卡、热点与填空选择，一次看全。',
    },
    {
      id: 'gal-gd-hs-04', x: 334, y: 478, label: '04 图表馆', color: C.mint,
      tip: '展区 02 · 图表家族馆：柱状、折线、面积、环形、散点、雷达六图同屏，另有横向条形图在布局馆。',
    },
    {
      id: 'gal-gd-hs-05', x: 398, y: 529, label: '05 题型馆', color: C.blue,
      tip: '展区 03 · 互动题型馆：选择、填空、连线配对、拖拽排序、滑块分支、步骤条与计时器一次玩齐。',
    },
    {
      id: 'gal-gd-hs-06', x: 461, y: 478, label: '06 媒体馆', color: C.purple,
      tip: '展区 04 · 媒体与素材馆：四张原创 SVG 图片、五段内嵌 WAV 提示音、翻转卡、热点、代码块与引用检查。',
    },
    {
      id: 'gal-gd-hs-08', x: 587, y: 478, label: '08 动效馆', color: C.orange,
      tip: '展区 06 · 交互动效馆：六种节点事件、十五种动作控制台与四种页面事件同台演示，点、按、悬停、双击都有回应。',
    },
  ];
  const hotspots = hsDefs.map((item) => {
    const node = hotspot({
      id: item.id, name: `路线热点 · ${item.label}`, x: item.x, y: item.y, width: 48, height: 48,
      label: item.label, color: item.color, labelColor: C.ink, labelPosition: 'right', pulse: true,
      tipWidth: 330, tip: item.tip,
    });
    animate(node, 'pop', { trigger: 'click', duration: 340 });
    return node;
  });

  const jumpTip = t({
    id: 'gal-gd-jumptip', name: '跳站小贴士（初始隐藏）', x: 120, y: 746, width: 730, height: 26,
    text: '跳站小贴士：数字键 3 文本馆 · 5 题型馆 · 7 布局馆 · 9 动画馆 · 0 速查表 · c 挑战页',
    visible: false,
    style: { fontSize: 14, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const jumpDefs: { id: string; label: string; x: number; tone: BtnTone; action: Action }[] = [
    { id: 'gal-gd-jump-type', label: '去题型馆', x: 120, tone: 'blue', action: act.goto('gal-interactive') },
    { id: 'gal-gd-jump-motion', label: '去动效馆', x: 306, tone: 'purple', action: act.goto('gal-motion') },
    { id: 'gal-gd-jump-sheet', label: '去速查表', x: 492, tone: 'mint', action: act.goto('gal-cheatsheet') },
    { id: 'gal-gd-jump-last', label: '到挑战站', x: 678, tone: 'gold', action: act.last() },
  ];
  const jumpButtons = jumpDefs.map((item) => {
    const node = makeBtn({
      id: item.id, name: `${item.label}按钮`, label: item.label, x: item.x, y: 690, width: 172, height: 48,
      icon: 'arrowRight', iconPosition: 'right', tone: item.tone, fontSize: 17, radius: 14,
    });
    interact(node, 'click', [item.action]);
    pressFx(node);
    interact(node, 'hoverEnter', [act.show('gal-gd-jumptip', 'fade')]);
    interact(node, 'hoverLeave', [act.hide('gal-gd-jumptip', 'fade')]);
    return node;
  });

  const progressNode = progress({
    id: 'gal-gd-progress', name: '逛展打卡进度条', x: 16, y: 40, width: 698, height: 26,
    value: 100, orientation: 'horizontal', trackColor: '#2F2760', fillColor: C.gold, fillColor2: C.orange,
    radius: 13, showLabel: true, labelColor: C.ink, fontSize: 14, labelPosition: 'inside',
  });
  const progressPanel = group([
    shape('roundRect', {
      id: 'gal-gd-progress-bg', name: '打卡面板底板', x: 0, y: 0, width: 730, height: 100, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    t({
      id: 'gal-gd-progress-title', name: '打卡面板标题', x: 16, y: 10, width: 520, height: 26,
      text: '打卡状态 · 进度条 progress',
      style: { fontSize: 15.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    progressNode,
    t({
      id: 'gal-gd-progress-dyn', name: '动态文本 · 打卡与积分', x: 16, y: 72, width: 698, height: 22,
      text: '打卡状态：{{gal_visited}} · 当前积分 {{gal_score}} 分 · 进度条示例值 100%',
      style: { fontSize: 14.5, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'gal-gd-progress-panel', name: '打卡状态面板', x: 120, y: 786, width: 730, height: 100 });

  const stationTable = table({
    id: 'gal-gd-table', name: '九站逛展亮点速览表', x: 890, y: 366, width: 910, height: 406,
    columns: ['站次', '展区', '必玩互动', '高频节点 / 动作'],
    rows: [
      ['01', '封面 · 始发站', '开始逛展 · 提示音', 'button · flipCard · hotspot'],
      ['02', '展区导览', '路线热点 · 四段打卡', 'stepper · progress · table'],
      ['03', '展区 01 文本与形状', '动态文本 · 形状图标', 'text · shape · icon · group'],
      ['04', '展区 02 图表家族', '六图对比 · 选图小测', 'chart ×6 · hotspot · quiz'],
      ['05', '展区 03 互动题型', '七类题型 · 滑块分支', 'fillBlank · matching · slider'],
      ['06', '展区 04 媒体与素材', '图片试听 · 引用检查', 'image · flipCard · codeBlock'],
      ['07', '展区 05 布局容器', '分组显隐 · 表格配置', 'group · table · hbar · code'],
      ['08', '展区 06 交互动效', '六种事件 · 十五动作', 'hover · pressDown · keyDown'],
      ['09', '展区 07 动画转场', '动画实验 · 转场饼图', 'chart · quiz · hotspot'],
      ['10', '展区 08–09 速查挑战', '速查表 · 投票 · 彩带', 'fillBlank · matching · effect'],
    ],
    columnWeights: [0.55, 2.05, 2.9, 3.9],
    style: {
      headerBg: '#2A2158', headerColor: C.goldLight, rowBg: C.panel2, altRowBg: '#1E1844',
      borderColor: C.lineSoft, borderWidth: 1, textColor: C.textSoft, fontSize: 14, headerFontSize: 14,
      paddingX: 12, rowHeight: 36, headerHeight: 40, radius: 18, align: 'left',
    },
  });
  interact(stationTable, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const tipsPanel = group([
    shape('roundRect', {
      id: 'gal-gd-tips-bg', name: '小贴士底板', x: 0, y: 0, width: 910, height: 100, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-gd-tips-bar', name: '小贴士色条', x: 0, y: 0, width: 6, height: 100, radius: 3,
      fill: { type: 'solid', color: C.mint },
    }),
    t({
      id: 'gal-gd-tips-title', name: '小贴士标题', x: 18, y: 10, width: 560, height: 26,
      text: '逛展小贴士 · 三种导航方式',
      style: { fontSize: 15.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-gd-tips-text', name: '小贴士正文', x: 18, y: 40, width: 874, height: 48,
      text: '① 页脚逐站浏览，悬停「下一页」看快捷键；数字键 3 / 5 / 7 / 9 与 0、c 可跳站。\n② 按 H 开关本页提示，点击空白收起提示并停止声音；右侧表格为十行亮点速览。',
      style: { fontSize: 14, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 },
    }),
  ], { id: 'gal-gd-tips-panel', name: '导览小贴士面板', x: 890, y: 784, width: 910, height: 100 });

  const nav = navBar(
    'gal-gd',
    '快捷键：F 全屏 · 3 文本 · 5 题型 · 7 布局 · 9 动画 · 0 速查 · c 挑战 · H 提示',
    '展区 00 · 导览站',
    'gal-gd-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, routeDyn, tip, stepperNode, routeImg, routeCaption,
    ...hotspots, ...jumpButtons, jumpTip, progressPanel, stationTable, tipsPanel, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(routeDyn, 'fadeIn');
  animate(stepperNode, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 500 });
  animate(routeImg, 'zoomIn', { duration: 560 });
  animate(routeCaption, 'fadeIn', { startMode: 'withPrev', delay: 30, duration: 380 });
  hotspots.forEach((node) => animate(node, 'fadeIn', { duration: 380 }));
  jumpButtons.forEach((node) => animate(node, 'riseIn', { duration: 420 }));
  animate(progressPanel, 'riseIn', { duration: 460 });
  animate(stationTable, 'riseIn', { duration: 500 });
  animate(tipsPanel, 'riseIn', { duration: 460 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [act.setVar('gal_route', '0'), act.wait(700), act.show('gal-gd-tip', 'rise')]);
  interact(p, 'pageLeave', [act.setVar('gal_visited', '已打卡')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-gd-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-text-shape')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-interactive')], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-layout')], { key: '7' });
  interact(p, 'keyDown', [act.goto('gal-animation')], { key: '9' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'keyDown', [act.goto('gal-challenge')], { key: 'c' });
  interact(p, 'backgroundClick', [
    act.hide('gal-gd-tip', 'fade'),
    act.hide('gal-gd-jumptip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 3,
    script:
      '现在领到展馆地图。页面上方是四段逛展路线的步骤条：入馆、看展、玩转、收官，点击任意一步，右上角的动态文本「当前路线：第几站 / 4 站」就会跟着变化。左侧是十一站路线图：从 01 封面一路走到 11 挑战，03 到 08 五个站点上叠了发光热点，请依次点击「03 文本馆」「04 图表馆」「05 题型馆」「06 媒体馆」「08 动效馆」，看看每一站的必玩内容。路线图下方有四个快捷跳站按钮：去题型馆、去动效馆、去速查表、到挑战站，悬停时会提示数字键 3、5、7、9、0、c。右侧十行表格把每一站的必玩互动与高频节点 / 动作列成清单，双击表格可试听点击音。底部进度条展示打卡状态，下方的动态文本会汇总结卡状态与当前积分。按 H 可开关快捷键提示，点击空白处收起提示并停止声音。',
    goal: '让学员掌握整座展馆的路线结构与跳转方式：会看步骤条、会点路线热点、会用数字键跳站，并了解每一站对应的高频节点与动作。',
    points: [
      '四段路线：入馆 · 封面启程（约 2 分钟）→ 看展 · 导览与文本（约 7 分钟）→ 玩转 · 图表题型媒体（约 11 分钟）→ 收官 · 布局动效速查（约 15 分钟），合计约 35 分钟；再加上新增的玩法互动馆、行业场景馆与挑战复盘馆（每页约 2 分钟），全程 30 页合计约 73 分钟。',
      '步骤条 stepper 可点击，选中步骤会写入变量，驱动右上与底部的动态文本实时更新。',
      '路线图五个热点分别介绍文本、图表、题型、媒体、动效展区；表格汇总十行亮点与高频节点 / 动作。',
      '跳站方式：页脚上一页 / 下一页、四个跳站按钮、数字键 3 / 5 / 7 / 9 / 0 与 c 键；按 H 开关提示，点击空白收起提示并停止声音。',
    ],
    question: '如果想直接查看「互动题型馆」，除了翻页还有哪两种跳转方式？',
    answer: '可以点击四个跳站按钮中的「去题型馆」，或按数字键 5；右侧表格第 05 行也标明了题型馆的必玩互动与高频节点。',
    operation:
      '点击步骤条任意一步观察右上动态文本变化；点击路线图上「03 文本馆」「04 图表馆」「05 题型馆」「06 媒体馆」「08 动效馆」五个热点查看展区说明；点击「去题型馆」「去动效馆」「去速查表」「到挑战站」四个按钮跳转；悬停这些按钮可显示跳站提示；按 3 / 5 / 7 / 9 / 0 / c 键直达对应页面；按 H 开关本页提示，点击空白画布收起提示并停止声音；双击右侧表格试听点击音。',
    transition: '地图看明白了，下一站先去展区 01：用文本、形状、图标与分组把展台底座搭起来。',
    board: '路线口诀：四段路线记心间，十一站台慢慢看；热点一点知亮点，数字键上直达站。',
  });

  return p;
}

// ---------------------------------------------------------------- 03 展区 01 文本与形状
function buildTextShapePage(): Page {
  const p = page(
    'gal-text-shape',
    '展区 01 · 文本与形状展区',
    { type: 'gradient', color: C.bgDeep, color2: '#1A1442', angle: 150 },
    { type: 'zoom', duration: 640, easing: 'easeOutQuart' },
  );

  const glow = shape('ellipse', {
    id: 'gal-ts-glow', name: '文本展区环境光晕', x: 1280, y: 64, width: 520, height: 300,
    fill: { type: 'solid', color: C.gold, opacity: 0.07 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-ts-kicker', '展区 01 · 文本与形状展区 · 搭出展台底座');
  const num = pageNumber('gal-ts-num', '03 / 30');
  const title = titleText('gal-ts-title', '文本、形状、图标与分组：搭出展台底座');
  const lead = leadText('gal-ts-lead', '四类基础积木先上手：改样式、认形态、挑图标、收分组，再用标签页、翻转卡和小测把知识钉牢。', 1080);
  const tip = headerTip('gal-ts-tip', '快捷键已就绪：F 全屏 · 4 图表 · 5 题型 · 0 速查 · H 提示');

  // ---------- 顶部四张展示卡：文本 / 形状 / 图标 / 分组
  const dynText = t({
    id: 'gal-ts-dyn', name: '动态文本 · 当前积分', x: 20, y: 124, width: 368, height: 36,
    text: '当前积分：{{gal_score}} 分（双击 +1）',
    background: { type: 'solid', color: C.panel3 }, radius: 12, padding: 10,
    style: { fontSize: 18, fontWeight: 700, color: C.goldLight, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(dynText, 'pop', { trigger: 'click', duration: 320, name: '积分弹跳' });
  interact(dynText, 'doubleClick', [act.addVar('gal_score', '1'), act.audio('gal-audio-click', false)]);

  const textCard = group([
    shape('roundRect', {
      id: 'gal-ts-textcard-bg', name: '文本卡底板', x: 0, y: 0, width: 408, height: 174, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ts-textcard-bar', name: '文本卡色条', x: 0, y: 0, width: 6, height: 174, radius: 3,
      fill: { type: 'solid', color: C.gold },
    }),
    t({
      id: 'gal-ts-textcard-title', name: '文本卡标题', x: 20, y: 12, width: 370, height: 28,
      text: '文本 text · 样式与动态变量',
      style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-text-bold', name: '文本样例 · 粗体标题', x: 20, y: 44, width: 170, height: 42, text: '粗体标题',
      style: { fontSize: 30, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.2 },
    }),
    t({
      id: 'gal-ts-text-regular', name: '文本样例 · 常规正文', x: 200, y: 52, width: 190, height: 26, text: '常规正文 16px',
      style: { fontSize: 16, fontWeight: 400, color: C.textSoft, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-text-italic', name: '文本样例 · 斜体点缀', x: 20, y: 90, width: 190, height: 26, text: '斜体 · 金色点缀',
      style: { fontSize: 16.5, fontWeight: 500, italic: true, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-text-space', name: '文本样例 · 字距对齐', x: 208, y: 90, width: 182, height: 26, text: '字距 2 · 右对齐',
      style: { fontSize: 15.5, fontWeight: 500, color: C.mint, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false, lineHeight: 1.3 },
    }),
    dynText,
  ], { id: 'gal-ts-textcard', name: '文本样式展示卡', x: 120, y: 216, width: 408, height: 174 });

  const shapeSpecs: {
    kind: ShapeKind;
    name: string;
    color: string;
    filled?: boolean;
    strokeWidth?: number;
    sides?: number;
    innerRadius?: number;
    radius?: number;
  }[] = [
    { kind: 'rect', name: '矩形', color: C.gold },
    { kind: 'roundRect', name: '圆角', color: C.mint, radius: 10 },
    { kind: 'ellipse', name: '椭圆', color: C.blue },
    { kind: 'triangle', name: '三角', color: C.orange },
    { kind: 'diamond', name: '菱形', color: C.purple },
    { kind: 'star', name: '星形', color: C.goldLight, sides: 5, innerRadius: 0.45 },
    { kind: 'polygon', name: '多边形', color: C.mint, sides: 6 },
    { kind: 'line', name: '线条', color: C.goldLight, filled: false, strokeWidth: 5 },
    { kind: 'arrow', name: '箭头', color: C.orange },
    { kind: 'bubble', name: '气泡', color: C.blue },
    { kind: 'chevron', name: '折角', color: C.purple },
  ];
  const shapeCardChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'gal-ts-shapecard-bg', name: '形状卡底板', x: 0, y: 0, width: 408, height: 174, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ts-shapecard-bar', name: '形状卡色条', x: 0, y: 0, width: 6, height: 174, radius: 3,
      fill: { type: 'solid', color: C.mint },
    }),
    t({
      id: 'gal-ts-shapecard-title', name: '形状卡标题', x: 20, y: 12, width: 370, height: 28,
      text: '形状 shape · 11 种基础形态',
      style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  shapeSpecs.forEach((item, index) => {
    const sx = 24 + (index % 6) * 62;
    const sy = index < 6 ? 48 : 102;
    shapeCardChildren.push(shape(item.kind, {
      id: `gal-ts-shape-${index + 1}`, name: `形状样例 · ${item.name}`, x: sx, y: sy, width: 38, height: 38,
      radius: item.radius ?? 0, sides: item.sides ?? 6, innerRadius: item.innerRadius ?? 0.45,
      fill: item.filled === false ? { type: 'none' } : { type: 'solid', color: item.color },
      stroke: item.filled === false ? { color: item.color, width: item.strokeWidth ?? 4, opacity: 1 } : { color: item.color, width: 0, opacity: 1 },
    }));
  });
  shapeCardChildren.push(t({
    id: 'gal-ts-shapecard-caption', name: '形状名称清单', x: 20, y: 148, width: 370, height: 20,
    text: '矩形 圆角 椭圆 三角 菱形 星形 多边形 线 箭头 气泡 折角',
    style: { fontSize: 11.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  }));
  const shapeCard = group(shapeCardChildren, {
    id: 'gal-ts-shapecard', name: '形状形态展示卡', x: 544, y: 216, width: 408, height: 174,
  });

  const iconDefs: { key: string; label: string; color: string }[] = [
    { key: 'sparkles', label: '星芒', color: C.gold },
    { key: 'layers', label: '图层', color: C.mint },
    { key: 'trophy', label: '奖杯', color: C.blue },
    { key: 'rocket', label: '火箭', color: C.orange },
    { key: 'music', label: '音符', color: C.purple },
    { key: 'target', label: '靶心', color: C.mintLight },
  ];
  const iconCardChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'gal-ts-iconcard-bg', name: '图标卡底板', x: 0, y: 0, width: 408, height: 174, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ts-iconcard-bar', name: '图标卡色条', x: 0, y: 0, width: 6, height: 174, radius: 3,
      fill: { type: 'solid', color: C.blue },
    }),
    t({
      id: 'gal-ts-iconcard-title', name: '图标卡标题', x: 20, y: 12, width: 370, height: 28,
      text: '图标 icon · 线性矢量图标',
      style: { fontSize: 17, fontWeight: 700, color: C.blue, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  const iconNodes: Record<string, SceneNode> = {};
  iconDefs.forEach((item, index) => {
    const ix = 24 + index * 62;
    const iconNode = icon({
      id: `gal-ts-icon-${item.key}`, name: `图标样例 · ${item.label}`, x: ix, y: 46, width: 44, height: 44,
      icon: item.key, color: item.color, strokeWidth: 2,
      background: { type: 'solid', color: C.panel3 }, radius: 12,
    });
    iconNodes[item.key] = iconNode;
    iconCardChildren.push(iconNode, t({
      id: `gal-ts-icon-label-${item.key}`, name: `图标名称 · ${item.label}`, x: ix, y: 96, width: 44, height: 20, text: item.label,
      style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }));
  });
  iconCardChildren.push(t({
    id: 'gal-ts-iconcard-caption', name: '图标交互说明', x: 20, y: 132, width: 370, height: 26,
    text: '悬停火箭 / 奖杯有抬升反馈，双击音符试听点击音',
    style: { fontSize: 13, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  }));
  const iconCard = group(iconCardChildren, {
    id: 'gal-ts-iconcard', name: '图标展示卡', x: 968, y: 216, width: 408, height: 174,
  });
  const trophyIcon = iconNodes.trophy;
  const rocketIcon = iconNodes.rocket;
  const musicIcon = iconNodes.music;
  animate(trophyIcon, 'hoverLift');
  animate(rocketIcon, 'hoverLift');
  interact(musicIcon, 'doubleClick', [act.audio('gal-audio-click', false)]);
  interact(trophyIcon, 'doubleClick', [act.audio('gal-audio-success', false)]);

  const nestedIcon = icon({
    id: 'gal-ts-nested-icon', name: '嵌套图标 · 分组', x: 14, y: 14, width: 42, height: 42,
    icon: 'group', color: C.purple, strokeWidth: 2, background: { type: 'solid', color: '#3A2F7A' }, radius: 12,
  });
  animate(nestedIcon, 'pop', { trigger: 'click', duration: 300, name: '图标弹跳' });
  interact(nestedIcon, 'click', [act.audio('gal-audio-click', false)]);
  const nestedGroup = group([
    shape('roundRect', {
      id: 'gal-ts-nested-bg', name: '嵌套卡底板', x: 0, y: 0, width: 368, height: 112, radius: 16,
      fill: { type: 'solid', color: C.panel3 }, stroke: { color: '#4A3D91', width: 1.5 },
    }),
    nestedIcon,
    t({
      id: 'gal-ts-nested-title', name: '嵌套卡标题', x: 68, y: 12, width: 286, height: 28,
      text: '分组卡 · 一张可整体控制的小卡片',
      style: { fontSize: 16, fontWeight: 700, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-nested-desc', name: '嵌套卡说明', x: 68, y: 40, width: 286, height: 24,
      text: '底板、图标、文字、标签都是它的子节点',
      style: { fontSize: 14, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-nested-pill1', name: '嵌套标签 · 可显隐', x: 68, y: 76, width: 86, height: 26, text: '可显隐',
      background: { type: 'solid', color: '#3A2F7A' }, radius: 13,
      style: { fontSize: 12.5, fontWeight: 700, color: C.goldLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-nested-pill2', name: '嵌套标签 · 可动画', x: 162, y: 76, width: 86, height: 26, text: '可动画',
      background: { type: 'solid', color: '#3A2F7A' }, radius: 13,
      style: { fontSize: 12.5, fontWeight: 700, color: C.mintLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-ts-nested-pill3', name: '嵌套标签 · 可交互', x: 256, y: 76, width: 86, height: 26, text: '可交互',
      background: { type: 'solid', color: '#3A2F7A' }, radius: 13,
      style: { fontSize: 12.5, fontWeight: 700, color: C.blue, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'gal-ts-nested', name: '嵌套分组卡片', x: 20, y: 44, width: 368, height: 112 });
  const groupCard = group([
    shape('roundRect', {
      id: 'gal-ts-groupcard-bg', name: '分组卡底板', x: 0, y: 0, width: 408, height: 174, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ts-groupcard-bar', name: '分组卡色条', x: 0, y: 0, width: 6, height: 174, radius: 3,
      fill: { type: 'solid', color: C.purple },
    }),
    t({
      id: 'gal-ts-groupcard-title', name: '分组卡标题', x: 20, y: 12, width: 370, height: 28,
      text: '分组 group · 可嵌套的容器',
      style: { fontSize: 17, fontWeight: 700, color: C.purple, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    nestedGroup,
  ], { id: 'gal-ts-groupcard', name: '分组嵌套展示卡', x: 1392, y: 216, width: 408, height: 174 });

  // ---------- 标签页：文本 / 形状 / 图标 / 分组
  const tabsNode = tabs({
    id: 'gal-ts-tabs', name: '基础积木知识标签页', x: 120, y: 406, width: 560, height: 306,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'gal-ts-tab-text', label: '文本', icon: 'text', title: '文本：信息的主角',
        body: '字号、字重、颜色、行高建立层级：主标题 44px，正文 19px。\n动态文本用双大括号引用变量，变量一变文字即刷新。\n试试双击上方积分条：每次双击积分 +1。',
      },
      {
        id: 'gal-ts-tab-shape', label: '形状', icon: 'shapes', title: '形状：视觉的骨架',
        body: '11 种基础形态拼出展台底座：\n圆角矩形做卡片与按钮，星形、菱形做点缀；\n线条与箭头连流程，气泡与折角做标注。',
      },
      {
        id: 'gal-ts-tab-icon', label: '图标', icon: 'sparkles', title: '图标：一眼识别',
        body: '图标来自内置图标库，统一描边更协调：\n功能图标 24–28px，装饰图标可加圆角底色；\n悬停有抬升反馈，双击可试听提示音。',
      },
      {
        id: 'gal-ts-tab-group', label: '分组', icon: 'group', title: '分组：可嵌套的容器',
        body: '把相关节点收进同一分组：\n子节点可单独显隐、播放动画、绑定交互；\n分组整体可入场、可移位，页面更好维护。',
      },
    ],
    style: {
      accent: C.gold, cardBg: C.panel2, cardBorder: C.line, tabBg: '#2A2158', activeTabColor: C.goldLight,
      tabColor: C.textMuted, titleColor: C.text, bodyColor: C.textSoft, tabRadius: 12, cardRadius: 20,
      fontSize: 16, titleSize: 22, tabSize: 17,
    },
  });
  interact(tabsNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  // ---------- 填空题：形状名称
  const fillNode = fillBlank({
    id: 'gal-ts-fill', name: '形状名称填空题', x: 696, y: 406, width: 440, height: 306,
    prefix: '展区填空 · 形状', question: '填空：带箭头的线形节点叫____。',
    blanks: [
      { id: 'gal-ts-fill-b1', label: '第 1 空 · 形状名称', placeholder: '输入形状名称', answers: ['箭头', '箭头形状', 'arrow'], width: 150 },
    ],
    explanation: '箭头（arrow）用线段加箭头端点指示方向，常用于流程连线。',
    correctText: '答对了，形状库又认全一个！', wrongText: '再想想：提示以「箭」字开头。',
    variableName: 'gal_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });

  // ---------- 选择题：连线配对的节点
  const quizNode = quiz({
    id: 'gal-ts-quiz', name: '连线配对节点选择题', x: 1152, y: 406, width: 648, height: 474,
    prefix: '', question: '展区问答：连线配对使用哪个节点？',
    options: [
      { id: 'gal-ts-quiz-opt1', text: '标签页 tabs', correct: false },
      { id: 'gal-ts-quiz-opt2', text: '连线配对 matching', correct: true },
      { id: 'gal-ts-quiz-opt3', text: '拖拽排序 sortable', correct: false },
      { id: 'gal-ts-quiz-opt4', text: '步骤条 stepper', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '连线配对（matching）把左侧概念与右侧说明一一连起来；排序用 sortable，并列切换用 tabs。',
    correctText: '回答正确！matching 就是连线配对。', wrongText: '再想想：答案藏在「连线」两个字里。',
    variableName: 'gal_text_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 19, questionSize: 24, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  // ---------- 翻转卡片：并列说明用哪种节点
  const flipNode = flip({
    id: 'gal-ts-flip', name: '并列说明翻转卡', x: 120, y: 722, width: 500, height: 160, radius: 20,
    titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: {
      title: '翻转卡片：并列说明用哪种节点？',
      body: '正面提示：想想能来回切换、一次只显示一个的容器。',
      background: C.panel2, color: C.text, accent: C.gold,
    },
    back: {
      title: '答案：标签页 tabs',
      body: '标签页切换并列模块，点击卡片可翻回正面。',
      background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight,
    },
  });

  // ---------- 热点卡：两个热点演示
  const hsA = hotspot({
    id: 'gal-ts-hs-a', name: '热点 A · 标注说明', x: 56, y: 68, width: 48, height: 48,
    label: '热点 A', color: C.gold, labelColor: C.ink, labelPosition: 'bottom', pulse: true, tipWidth: 300,
    tip: '热点 A：热点是带脉冲光环的热区，适合在图片或插画上标注细节；点击会在热点旁弹出说明。',
  });
  const hsB = hotspot({
    id: 'gal-ts-hs-b', name: '热点 B · 视觉引导', x: 236, y: 68, width: 48, height: 48,
    label: '热点 B', color: C.mint, labelColor: C.ink, labelPosition: 'bottom', pulse: true, tipWidth: 300,
    tip: '热点 B：热点可自定义颜色、标签位置与提示宽度，也可以只做视觉引导，不绑定任何动作。',
  });
  animate(hsA, 'pop', { trigger: 'click', duration: 340 });
  animate(hsB, 'pop', { trigger: 'click', duration: 340 });
  interact(hsA, 'doubleClick', [act.audio('gal-audio-click', false)]);
  const hsCard = group([
    shape('roundRect', {
      id: 'gal-ts-hscard-bg', name: '热点卡底板', x: 0, y: 0, width: 500, height: 160, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ts-hscard-bar', name: '热点卡色条', x: 0, y: 0, width: 6, height: 160, radius: 3,
      fill: { type: 'solid', color: C.orange },
    }),
    t({
      id: 'gal-ts-hscard-title', name: '热点卡标题', x: 20, y: 12, width: 460, height: 28,
      text: '热点 hotspot · 点击查看说明',
      style: { fontSize: 17, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    hsA, hsB,
    t({
      id: 'gal-ts-hscard-hint', name: '热点卡提示', x: 316, y: 66, width: 172, height: 84,
      text: '双击热点 A 试听点击音；悬停热点会放大并显示标签，标签位置可选上下左右。',
      style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.5 },
    }),
  ], { id: 'gal-ts-hscard', name: '热点展示卡', x: 636, y: 722, width: 500, height: 160 });

  const nav = navBar(
    'gal-ts',
    '快捷键：F 全屏 · 4 图表馆 · 5 互动题型 · 6 媒体素材 · 0 速查表 · H 提示',
    '展区 01 · 文本与形状展区',
    'gal-ts-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip,
    textCard, shapeCard, iconCard, groupCard,
    tabsNode, fillNode, quizNode, flipNode, hsCard,
    ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(textCard, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(shapeCard, 'riseIn', { duration: 460 });
  animate(iconCard, 'riseIn', { duration: 460 });
  animate(groupCard, 'riseIn', { duration: 460 });
  animate(tabsNode, 'riseIn', { duration: 500 });
  animate(fillNode, 'riseIn', { duration: 460 });
  animate(quizNode, 'riseIn', { duration: 500 });
  animate(flipNode, 'riseIn', { duration: 460 });
  animate(hsCard, 'riseIn', { duration: 460 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [act.setVar('gal_text_quiz', '0'), act.wait(700), act.show('gal-ts-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ts-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-charts')], { key: '4' });
  interact(p, 'keyDown', [act.goto('gal-interactive')], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-media')], { key: '6' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'backgroundClick', [act.hide('gal-ts-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 4,
    script:
      '走进展区 01 文本与形状馆。上方四张卡片是搭展台的基础积木。第一张文本卡展示了字重、字号、斜体、字距右对齐四种样式；最下方的紫色条是动态文本「当前积分：0 分（双击 +1）」，请双击它两次，积分立刻累加，之后在导览页和动效馆也能看到这个变量。第二张形状卡把 11 种形态排成两行：矩形、圆角、椭圆、三角、菱形、星形、多边形、线条、箭头、气泡、折角。第三张图标卡演示内置线性图标：把鼠标移到火箭和奖杯上会有抬升反馈，双击音符试听点击音、双击奖杯试听成功音。第四张分组卡里嵌套了一组子节点：底板、图标、文字与三个标签，点击左上角图标会有弹跳与点击音反馈。中间左侧标签页按文本、形状、图标、分组四项切换，右侧填空题问的是「带箭头的线形节点」，答案是箭头；再右侧选择题问连线配对使用哪个节点，正确答案是连线配对 matching。下方翻转卡点击可翻面查看「并列说明用标签页」的答案；热点卡里有两个热点，点击弹出说明、双击热点 A 试听点击音。',
    goal: '认识文本、形状、图标、分组、标签页、翻转卡与热点这七类展示型节点的外观与配置要点，并完成一次动态文本、一道填空题与一道选择题的互动。',
    points: [
      '文本样式由字号、字重、颜色、斜体、字距、对齐与行高组成；动态文本用双大括号写变量表达式，变量变化时即时刷新，示例为当前积分加一。',
      '形状共 11 种基础形态；圆角矩形常用于卡片与按钮，线条与箭头常用于流程连线，星形、菱形、气泡、折角可做装饰与标注。',
      '图标来自内置图标库，支持自定义颜色、描边与圆角底色，可叠加悬停、点击、双击等动画或音效；分组可嵌套，子节点能单独绑定交互。',
      '标签页适合并列内容切换；翻转卡正面提问、背面给答案；热点可设置颜色、标签位置、脉冲与提示宽度，并支持点击与双击事件。',
    ],
    question: '「当前积分」动态文本里用的是双大括号表达式，点击两次后积分从 0 变成多少？连线配对对应的节点英文名是什么？',
    answer: '每次双击积分加 1，两次后显示 2 分；连线配对的节点是 matching。',
    operation:
      '双击上方「当前积分」动态条两次观察数值累加；悬停火箭与奖杯图标看抬升反馈，双击音符与奖杯听音效；点击第四个分组卡里的嵌套图标看弹跳；依次切换中间标签页的文本 / 形状 / 图标 / 分组；在填空题输入「箭头」并提交；在选择题选择「连线配对 matching」；点击下方翻转卡翻面；点击两个热点查看说明，双击热点 A 试听点击音。',
    transition: '基础积木搭好了，下一站把数据摆上展台：六种图表同屏对比，看看同一组数据能有多少种看法。',
    board: '底座口诀：文本定层级，形状搭骨架，图标点眼睛，分组收散件；标签翻面随时见，热点一按说明现。',
  });

  return p;
}

// ---------------------------------------------------------------- 04 展区 02 图表家族
function buildChartsPage(): Page {
  const p = page(
    'gal-charts',
    '展区 02 · 图表家族展区',
    { type: 'gradient', color: C.bgDeep, color2: '#171442', angle: 150 },
    { type: 'slideLeft', duration: 640, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-ch-glow', name: '图表展区环境光晕', x: 1300, y: 64, width: 500, height: 300,
    fill: { type: 'solid', color: C.blue, opacity: 0.08 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-ch-kicker', '展区 02 · 图表家族展区 · 一组数据，六种看法');
  const num = pageNumber('gal-ch-num', '04 / 30');
  const title = titleText('gal-ch-title', '图表家族：一组数据，六种看法');
  const lead = leadText('gal-ch-lead', '六图同屏对比：先点开图表下方热点读数据，再做一道选图小测。', 850);
  const tip = headerTip('gal-ch-tip', '快捷键已就绪：F 全屏 · 5 互动题型 · 6 媒体素材 · H 提示');

  const noteText = t({
    id: 'gal-ch-note', name: '口径说明（初始隐藏）', x: 990, y: 160, width: 590, height: 44,
    text: '口径说明：示例数据 · 单位千人次 · 一季度合计 60 · 四季度合计 132 · 五城四季度：上海 35、杭州 30、南京 27、苏州 22、宁波 18。',
    visible: false,
    style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.45 },
  });
  const noteBtn = makeBtn({
    id: 'gal-ch-note-btn', name: '口径说明切换按钮', label: '口径说明', x: 1600, y: 158, width: 200, height: 44,
    icon: 'info', iconPosition: 'left', tone: 'ghost', fontSize: 17, radius: 14,
  });
  interact(noteBtn, 'click', [
    act.toggle('gal-ch-note', 'drop'),
    act.toggleVar('gal_tip_open'),
    act.branch(
      when('gal_tip_open', 'truthy'),
      [act.audio('gal-audio-sparkle', false)],
      [act.audio('gal-audio-click', false)],
    ),
  ]);
  pressFx(noteBtn);

  const chartBase: Partial<ChartOptions> = {
    palette: [C.gold, C.mint, C.blue, C.purple, C.orange],
    background: '#1E1846',
    radius: 20,
    padding: 16,
    titleColor: C.text,
    textColor: C.textMuted,
    axisColor: '#5A4F9A',
    gridColor: '#302862',
    showGrid: true,
    showAxis: true,
    showLegend: false,
    showValues: false,
    legendPosition: 'top',
    smooth: true,
    pointRadius: 4,
    barRadius: 7,
    fontSize: 11,
    titleSize: 18,
    valuePrefix: '',
    valueSuffix: '',
  };

  const barChart = chart({
    id: 'gal-ch-bar', name: '五城四季度客流柱状图', x: 120, y: 216, width: 332, height: 272,
    chartType: 'bar', title: '五城四季度客流',
    categories: ['上海', '杭州', '南京', '苏州', '宁波'],
    series: [{ name: '四季度', values: [35, 30, 27, 22, 18], color: C.gold }],
    options: { ...chartBase, showValues: true, fontSize: 12, titleSize: 19 },
    shadow: cardShadow,
  });
  const lineChart = chart({
    id: 'gal-ch-line', name: '上海杭州季度走势折线图', x: 468, y: 216, width: 332, height: 272,
    chartType: 'line', title: '上海与杭州季度走势',
    categories: ['一季度', '二季度', '三季度', '四季度'],
    series: [
      { name: '上海', values: [18, 22, 28, 35], color: C.gold },
      { name: '杭州', values: [14, 19, 24, 30], color: C.mint },
    ],
    options: { ...chartBase, showLegend: true, legendPosition: 'top', smooth: true, pointRadius: 4 },
    shadow: cardShadow,
  });
  const areaChart = chart({
    id: 'gal-ch-area', name: '两城走势面积图', x: 816, y: 216, width: 332, height: 272,
    chartType: 'area', title: '两城走势 · 面积图',
    categories: ['一季度', '二季度', '三季度', '四季度'],
    series: [
      { name: '上海', values: [18, 22, 28, 35], color: C.gold },
      { name: '杭州', values: [14, 19, 24, 30], color: C.blue },
    ],
    options: { ...chartBase, showLegend: true, legendPosition: 'top', smooth: true, pointRadius: 3 },
    shadow: cardShadow,
  });
  const donutChart = chart({
    id: 'gal-ch-donut', name: '五城四季度占比环形图', x: 120, y: 550, width: 332, height: 272,
    chartType: 'donut', title: '五城四季度占比',
    categories: ['上海', '杭州', '南京', '苏州', '宁波'],
    series: [{ name: '四季度', values: [35, 30, 27, 22, 18], color: '' }],
    options: {
      ...chartBase, showLegend: true, legendPosition: 'bottom', showValues: true, donutInner: 0.6,
      padding: 14, fontSize: 13,
    },
    shadow: cardShadow,
  });
  const scatterChart = chart({
    id: 'gal-ch-scatter', name: '到访次数与季度客流散点图', x: 468, y: 550, width: 332, height: 272,
    chartType: 'scatter', title: '到访次数与季度客流',
    categories: ['8', '10', '12', '14', '16', '18'],
    series: [{ name: '样本', values: [18, 22, 25, 27, 30, 35], color: C.blue }],
    options: { ...chartBase, pointRadius: 5, showValues: false },
    shadow: cardShadow,
  });
  const radarChart = chart({
    id: 'gal-ch-radar', name: '五城两季度对比雷达图', x: 816, y: 550, width: 332, height: 272,
    chartType: 'radar', title: '五城两季度对比',
    categories: ['上海', '杭州', '南京', '苏州', '宁波'],
    series: [
      { name: '四季度', values: [35, 30, 27, 22, 18], color: C.gold },
      { name: '一季度', values: [18, 14, 12, 9, 7], color: C.blue },
    ],
    options: { ...chartBase, showLegend: true, legendPosition: 'top', yMax: 40, radarShape: 'polygon', pointRadius: 3 },
    shadow: cardShadow,
  });

  const makeChartHotspot = (id: string, name: string, x: number, y: number, color: string, tipText: string): SceneNode => {
    const node = hotspot({
      id, name, x, y, width: 40, height: 40, label: '读图', color, labelColor: C.ink, labelPosition: 'right',
      pulse: false, tipWidth: 360, tip: tipText,
    });
    animate(node, 'pop', { trigger: 'click', duration: 320 });
    return node;
  };
  const chartHotspots: SceneNode[] = [
    makeChartHotspot('gal-ch-hs-bar', '柱状图读图热点', 120, 500, C.gold, '柱状图 bar：比高低看排行。四季度五城客流：上海 35、杭州 30、南京 27、苏州 22、宁波 18（千人次）。'),
    makeChartHotspot('gal-ch-hs-line', '折线图读图热点', 468, 500, C.mint, '折线图 line：看季度变化。上海 18→22→28→35，杭州 14→19→24→30，两城逐季上升（千人次）。'),
    makeChartHotspot('gal-ch-hs-area', '面积图读图热点', 816, 500, C.mint, '面积图 area：折线下方铺色，同时看趋势与体量。上海 18 升至 35，杭州 14 升至 30（千人次）。'),
    makeChartHotspot('gal-ch-hs-donut', '环形图读图热点', 120, 834, C.orange, '环形图 donut：看占比。四季度合计 132：上海 35、杭州 30、南京 27、苏州 22、宁波 18；图例百分比四舍五入后约 27% 至 14%。'),
    makeChartHotspot('gal-ch-hs-scatter', '散点图读图热点', 468, 834, C.blue, '散点图 scatter：看相关。样本 (8,18)、(10,22)、(12,25)、(14,27)、(16,30)、(18,35)，到访越多客流越高。'),
    makeChartHotspot('gal-ch-hs-radar', '雷达图读图热点', 816, 834, C.purple, '雷达图 radar：多维对比。四季度 35/30/27/22/18 与一季度 18/14/12/9/7 同轴，上海两项最高。'),
  ];

  const makeChartCaption = (id: string, name: string, x: number, y: number, text: string): TextNode => t({
    id, name, x, y, width: 204, height: 26, text,
    style: { fontSize: 13.5, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const chartCaptions: TextNode[] = [
    makeChartCaption('gal-ch-cap-bar', '图表说明 · 柱状图', 248, 506, '柱状图 · 排行对比'),
    makeChartCaption('gal-ch-cap-line', '图表说明 · 折线图', 596, 506, '折线图 · 趋势变化'),
    makeChartCaption('gal-ch-cap-area', '图表说明 · 面积图', 944, 506, '面积图 · 规模走势'),
    makeChartCaption('gal-ch-cap-donut', '图表说明 · 环形图', 248, 840, '环形图 · 占比结构'),
    makeChartCaption('gal-ch-cap-scatter', '图表说明 · 散点图', 596, 840, '散点图 · 相关关系'),
    makeChartCaption('gal-ch-cap-radar', '图表说明 · 雷达图', 944, 840, '雷达图 · 多维评估'),
  ];

  const quizNode = quiz({
    id: 'gal-ch-quiz', name: '选图小测选择题', x: 1172, y: 216, width: 628, height: 478,
    prefix: '', question: '展区问答：想看五个城市的占比，选哪种图表？',
    options: [
      { id: 'gal-ch-quiz-opt1', text: '折线图 line', correct: false },
      { id: 'gal-ch-quiz-opt2', text: '环形图 / 饼图 donut', correct: true },
      { id: 'gal-ch-quiz-opt3', text: '散点图 scatter', correct: false },
      { id: 'gal-ch-quiz-opt4', text: '雷达图 radar', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '看占比用饼图或环形图；折线看趋势，散点看相关，雷达看多维，柱状看排行。',
    correctText: '回答正确！占比结构找环形图。', wrongText: '再想想：谁占多少，要看整体里的份额。',
    variableName: 'gal_chart_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 19, questionSize: 24, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const hsCompare = hotspot({
    id: 'gal-ch-hs-compare', name: '选图热点 · 对比', x: 20, y: 54, width: 42, height: 42,
    label: '对比', color: C.gold, labelColor: C.ink, labelPosition: 'right', pulse: false, tipWidth: 330,
    tip: '比大小选柱状图，排行对比选横向条形图；柱子越长、条越宽，数值越大。',
  });
  const hsTrend = hotspot({
    id: 'gal-ch-hs-trend', name: '选图热点 · 趋势', x: 20, y: 110, width: 42, height: 42,
    label: '趋势', color: C.mint, labelColor: C.ink, labelPosition: 'right', pulse: false, tipWidth: 330,
    tip: '看时间趋势选折线图；面积图在折线下方铺色，还能同时体现规模。',
  });
  animate(hsCompare, 'pop', { trigger: 'click', duration: 300 });
  animate(hsTrend, 'pop', { trigger: 'click', duration: 300 });
  const choosePanel = group([
    shape('roundRect', {
      id: 'gal-ch-choose-bg', name: '选图速记底板', x: 0, y: 0, width: 628, height: 176, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    t({
      id: 'gal-ch-choose-title', name: '选图速记标题', x: 20, y: 12, width: 588, height: 28,
      text: '选图速记 · 按任务挑图表',
      style: { fontSize: 16.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    hsCompare, hsTrend,
    t({
      id: 'gal-ch-choose-list', name: '选图速记清单', x: 210, y: 46, width: 400, height: 112,
      text: '看占比 → 饼图 / 环形图\n看相关 → 散点图 scatter\n看多维 → 雷达图 radar\n四季度合计 132 千人次',
      style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.75 },
    }),
  ], { id: 'gal-ch-choose', name: '选图速记面板', x: 1172, y: 704, width: 628, height: 176 });

  const nav = navBar(
    'gal-ch',
    '快捷键：F 全屏 · 3 文本馆 · 5 互动题型 · 6 媒体素材 · 9 动画转场 · H 提示',
    '展区 02 · 图表家族展区',
    'gal-ch-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip, noteText, noteBtn,
    barChart, lineChart, areaChart, donutChart, scatterChart, radarChart,
    ...chartHotspots, ...chartCaptions, quizNode, choosePanel, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(noteBtn, 'riseIn', { duration: 460 });
  const chartNodes = [barChart, lineChart, areaChart, donutChart, scatterChart, radarChart];
  chartNodes.forEach((node) => animate(node, 'chartReveal', { duration: 900 }));
  chartHotspots.forEach((node) => animate(node, 'fadeIn', { duration: 360 }));
  chartCaptions.forEach((node) => animate(node, 'fadeIn', { duration: 360 }));
  animate(quizNode, 'riseIn', { duration: 500 });
  animate(choosePanel, 'riseIn', { duration: 460 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [
    act.setVar('gal_chart_quiz', '0'),
    act.setVar('gal_tip_open', 'false'),
    act.wait(700),
    act.show('gal-ch-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ch-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-text-shape')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-interactive')], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-media')], { key: '6' });
  interact(p, 'keyDown', [act.goto('gal-animation')], { key: '9' });
  interact(p, 'backgroundClick', [
    act.hide('gal-ch-note', 'fade'),
    act.hide('gal-ch-tip', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 4,
    script:
      '这一站是图表家族馆：同一组五城四季度客流示例数据，用六种图表同时呈现。先点右上角「口径说明」按钮，会展开口径文本：单位千人次，一季度合计 60、四季度合计 132，五城四季度分别为上海 35、杭州 30、南京 27、苏州 22、宁波 18；按钮同时会切换变量并播放不同提示音，再点一次收起。左上柱状图看排行：上海最高、宁波最低，数字标在柱顶；中上折线图看两城季度走势，上海 18→22→28→35、杭州 14→19→24→30，逐季上升；右上面积图在折线下方铺色，同时看趋势与体量。左下环形图看占比：中心显示四季度合计 132，图例按五城列出数值与百分比；中下散点图把「月均到访次数」与「季度客流」成对描点，整体正相关；右下雷达图把五城的两季度数据放在同一组坐标轴上对比。每张图左下角都有「读图」热点，点击会弹出数据解读；点空白画布可以收起口径与热点提示。最后做右侧选图小测：想看五个城市的占比，应选环形图或饼图。',
    goal: '理解柱状、折线、面积、环形、散点、雷达六种图表的适用场景，会通过热点读出示例数据，并能根据「占比、趋势、相关、多维、排行」等任务选出合适的图表（横向条形图见布局馆）。',
    points: [
      '柱状图 bar 比大小、看排行；折线图 line 看时间趋势；面积图 area 在趋势上叠加规模；环形图 / 饼图看占比；散点图看两个数值的相关；雷达图做多维对比。',
      '示例数据口径：五城四季度客流 35 / 30 / 27 / 22 / 18，合计 132；一季度 18 / 14 / 12 / 9 / 7，合计 60（千人次）。',
      '每张图表都有「图例、数值、网格、坐标轴、标题字号、内圈比例」等可调选项；本页六个图表统一使用深色底与展馆配色。',
      '右上口径说明按钮演示 toggle 显隐、toggle 变量与 branch 分支音效；右下选图速记面板用两个热点总结「对比」与「趋势」的选图入口。',
    ],
    question: '如果老板想一眼看出「五个城市各自占四季度总客流的比例」，应该选哪一种图表？为什么不用柱状图？',
    answer: '选环形图或饼图；柱状图擅长比较高低排行，但看「各部分占整体多少」不如环形图直观。',
    operation:
      '点击「口径说明」按钮展开或收起口径文本，听两种不同提示音；依次点击六张图表左下的「读图」热点读取数据解读；点击「选图速记」面板的「对比」「趋势」热点查看选图口诀；在选择题中选择「环形图 / 饼图 donut」并查看解析；按 3 / 5 / 6 / 9 键直达其他展馆，按 H 开关提示，点击空白收起提示并停止声音。',
    transition: '图表看完了，下一页让图表「动起来」：七类互动题型，从选择、填空到连线、排序、滑块与计时器。',
    board: '选图口诀：比大小找柱状，看趋势找折线，看体量铺面积，看占比画环饼，看相关描散点，看多维上雷达。',
  });

  return p;
}

// ---------------------------------------------------------------- 05 展区 03 互动题型馆
function buildInteractivePage(): Page {
  const p = page(
    'gal-interactive',
    '展区 03 · 互动题型馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1B1446', angle: 150 },
    { type: 'slideUp', duration: 660, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-in-glow', name: '题型馆环境光晕', x: 64, y: 600, width: 420, height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.06 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-in-kicker', '展区 03 · 互动题型馆 · 七类题型一次玩齐');
  const num = pageNumber('gal-in-num', '05 / 30');
  const title = titleText('gal-in-title', '互动题型馆：手、脑、眼一起动起来');
  const lead = leadText('gal-in-lead', '选择、填空、连线、排序、滑块、步骤条、计时器七种题型同台；先玩再读说明，右上角动态文本会跟着步骤条更新。', 1020);
  const stepDyn = t({
    id: 'gal-in-step-dyn', name: '动态文本 · 当前题型站', x: 1200, y: 168, width: 600, height: 32,
    text: '当前题型站：第 {{gal_step + 1}} 站 / 5 站',
    style: { fontSize: 19, fontWeight: 700, color: C.mint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tip = headerTip('gal-in-tip', '快捷键已就绪：F 全屏 · 4 图表 · 6 媒体 · 7 布局 · H 提示');

  const makeLabel = (id: string, name: string, x: number, y: number, width: number, text: string, color: string): TextNode => t({
    id, name, x, y, width, height: 24, text,
    style: { fontSize: 17, fontWeight: 700, color, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const labels: TextNode[] = [
    makeLabel('gal-in-label-1', '题型标签 · 选择题', 120, 216, 400, '01 · 选择题 quizChoice · 即时判题', C.gold),
    makeLabel('gal-in-label-2', '题型标签 · 填空题', 536, 216, 400, '02 · 填空题 fillBlank · 两空', C.mint),
    makeLabel('gal-in-label-3', '题型标签 · 连线配对', 952, 216, 400, '03 · 连线配对 matching · 四对', C.blue),
    makeLabel('gal-in-label-4', '题型标签 · 拖拽排序', 1368, 216, 432, '04 · 拖拽排序 sortable · 四步', C.purple),
    makeLabel('gal-in-label-5', '题型标签 · 步骤条', 952, 672, 848, '05 · 步骤条 stepper · 点击切换题型站，联动右上动态文本', C.goldLight),
    makeLabel('gal-in-label-6', '题型标签 · 滑块分支', 536, 592, 400, '06 · 滑块 slider · 拖动数值触发条件分支', C.mintLight),
    makeLabel('gal-in-label-7', '题型标签 · 计时器', 120, 676, 400, '07 · 计时器 timer · 90 秒倒计时', C.blue),
  ];

  // ---------- 01 选择题
  const quizNode = quiz({
    id: 'gal-in-quiz', name: '题型选择题', x: 120, y: 248, width: 400, height: 420,
    prefix: '', question: '哪种组件靠拖动选项来排顺序？',
    options: [
      { id: 'gal-in-quiz-opt1', text: '连线配对 matching', correct: false },
      { id: 'gal-in-quiz-opt2', text: '拖拽排序 sortable', correct: true },
      { id: 'gal-in-quiz-opt3', text: '填空题 fillBlank', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '拖拽排序（sortable）拖动选项调整顺序，松手自动判题；连线配对靠点击，填空题靠输入。',
    correctText: '回答正确！sortable 就是拖拽排序。', wrongText: '再想想：关键词是「拖动排序」。',
    variableName: 'gal_type_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  // ---------- 07 计时器
  const timerNode = timer({
    id: 'gal-in-timer', name: '90 秒倒计时器', x: 120, y: 704, width: 400, height: 176,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true,
    finishedText: '时间到！回顾刚才的七类题型。',
    style: { color: C.text, bg: C.panel2, borderColor: C.line, accent: C.blue, fontSize: 42, radius: 20 },
  });
  interact(timerNode, 'doubleClick', [act.audio('gal-audio-alert', false)]);

  // ---------- 02 填空题
  const fillNode = fillBlank({
    id: 'gal-in-fill', name: '题型关键词填空题', x: 536, y: 248, width: 400, height: 336,
    prefix: '展区填空 · 2 空', question: '排序拖____，配对连____。',
    blanks: [
      { id: 'gal-in-fill-b1', label: '排序拖什么', placeholder: '填 2 个字', answers: ['选项', '卡片', '条目'], width: 110 },
      { id: 'gal-in-fill-b2', label: '配对连什么', placeholder: '填 2 个字', answers: ['配对', '左右项', '连线'], width: 110 },
    ],
    explanation: '排序拖「选项 / 卡片」，配对连「左右项 / 连线」：一个靠拖，一个靠点。',
    correctText: '两空全对！', wrongText: '再想想：一个靠拖，一个靠点。',
    variableName: 'gal_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.mint,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });

  // ---------- 06 滑块 + 条件分支
  const sliderNode = slider({
    id: 'gal-in-slider', name: '挑战难度滑块', x: 18, y: 64, width: 364, height: 84,
    label: '难度自评', min: 0, max: 100, step: 5, value: 50, unit: '分', decimals: 0, showValue: true,
    variableName: 'gal_slider', syncFromVariable: true,
    trackColor: '#2F2760', fillColor: C.gold, thumbColor: C.goldLight, textColor: C.text, fontSize: 16,
  });
  const evalBtn = makeBtn({
    id: 'gal-in-eval', name: '生成评级按钮', label: '按分数生成评级（branch）', x: 18, y: 154, width: 364, height: 42,
    icon: 'zap', iconPosition: 'left', tone: 'blue', fontSize: 16, radius: 12,
  });
  interact(evalBtn, 'click', [
    act.branch(
      when('gal_slider', 'gte', '80'),
      [act.setVar('gal_level', '挑战级 · 全馆通关'), act.audio('gal-audio-success', false)],
      [
        act.branch(
          when('gal_slider', 'gte', '50'),
          [act.setVar('gal_level', '进阶 · 继续逛展'), act.audio('gal-audio-chime', false)],
          [act.setVar('gal_level', '入门 · 先逛导览'), act.audio('gal-audio-alert', false)],
        ),
      ],
    ),
  ]);
  pressFx(evalBtn);
  const sliderGroup = group([
    shape('roundRect', {
      id: 'gal-in-slider-bg', name: '滑块面板底板', x: 0, y: 0, width: 400, height: 260, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    t({
      id: 'gal-in-slider-title', name: '滑块面板标题', x: 18, y: 10, width: 364, height: 24,
      text: '题型 06 · 滑块 slider + 条件分支',
      style: { fontSize: 15.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-in-slider-dyn', name: '动态文本 · 挑战难度', x: 18, y: 36, width: 364, height: 26,
      text: '挑战难度：{{gal_slider}} 分（拖动试试）',
      style: { fontSize: 17.5, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    sliderNode, evalBtn,
    t({
      id: 'gal-in-level', name: '动态文本 · 当前评级', x: 18, y: 204, width: 364, height: 28,
      text: '当前评级：{{gal_level}}',
      style: { fontSize: 17, fontWeight: 700, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'gal-in-slider-panel', name: '滑块与分支面板', x: 536, y: 620, width: 400, height: 260 });

  // ---------- 03 连线配对
  const matchingNode = matching({
    id: 'gal-in-matching', name: '题型与交互方式连线配对', x: 952, y: 248, width: 400, height: 416,
    prompt: '配对：题型 ↔ 交互方式', leftTitle: '题型', rightTitle: '交互方式',
    pairs: [
      { id: 'gal-in-match-1', left: '拖拽排序', right: '拖动调整顺序' },
      { id: 'gal-in-match-2', left: '连线配对', right: '点击左右连线' },
      { id: 'gal-in-match-3', left: '滑块 slider', right: '拖动调节数值' },
      { id: 'gal-in-match-4', left: '计时器 timer', right: '倒计时与秒表' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'gal_match',
    explanation: '拖拽排序靠拖动、连线配对靠点击左右、滑块拖动调数值、计时器负责倒计时或秒表。',
    correctText: '展馆配对全对！', wrongText: '还有配错，检查「拖」和「点」的区别。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      activeColor: '#3A2F7A', correctColor: C.green, wrongColor: C.red, accent: C.gold, fontSize: 16, radius: 20,
    },
  });

  // ---------- 04 拖拽排序
  const sortableNode = sortable({
    id: 'gal-in-sortable', name: '体验顺序拖拽排序', x: 1368, y: 248, width: 432, height: 416,
    prompt: '拖拽排序：把体验顺序排成正确步骤',
    items: [
      { id: 'gal-in-sort-1', text: '先读懂题目要求' },
      { id: 'gal-in-sort-2', text: '再动手完成互动' },
      { id: 'gal-in-sort-3', text: '查看即时反馈' },
      { id: 'gal-in-sort-4', text: '回到讲解复述要点' },
    ],
    correctOrder: ['gal-in-sort-1', 'gal-in-sort-2', 'gal-in-sort-3', 'gal-in-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'gal_sort',
    explanation: '先读题、再动手、看反馈、复述要点：把「做」变成「学会」的完整闭环。',
    correctText: '顺序正确，这就是完整体验闭环！', wrongText: '顺序还不对，想想哪一步必须在动手之前。',
    style: {
      promptColor: C.text, itemBg: '#2A2158', itemBorder: C.line, itemTextColor: C.text,
      activeBg: '#3A2F7A', activeBorder: C.gold, correctColor: C.green, wrongColor: C.red,
      accent: C.gold, fontSize: 16, radius: 14,
    },
  });

  // ---------- 05 步骤条
  const stepperNode = stepper({
    id: 'gal-in-stepper', name: '五站题型步骤条', x: 952, y: 700, width: 848, height: 180,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'gal_step',
    steps: [
      { id: 'gal-in-step-1', title: '认识题型', desc: '七类题型先认个脸熟', icon: 'grid' },
      { id: 'gal-in-step-2', title: '选择与填空', desc: '点选项与补关键词', icon: 'check' },
      { id: 'gal-in-step-3', title: '连线与排序', desc: '拖一拖、连一连', icon: 'link' },
      { id: 'gal-in-step-4', title: '滑块与分支', desc: '拖动数值看评级', icon: 'settings' },
      { id: 'gal-in-step-5', title: '计时挑战', desc: '倒计时里做判断', icon: 'clock' },
    ],
    style: {
      accent: C.gold, doneColor: C.mint, lineColor: C.line, titleColor: C.text, descColor: C.textMuted,
      cardBg: C.panel2, borderColor: C.line, titleSize: 18, descSize: 13, radius: 16,
    },
  });

  const nav = navBar(
    'gal-in',
    '快捷键：F 全屏 · 4 图表馆 · 6 媒体素材 · 7 布局容器 · 0 速查表 · H 提示',
    '展区 03 · 互动题型馆',
    'gal-in-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, stepDyn, tip, ...labels,
    quizNode, timerNode, fillNode, sliderGroup, matchingNode, sortableNode, stepperNode,
    ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(stepDyn, 'fadeIn');
  labels.forEach((node) => animate(node, 'fadeIn', { duration: 360 }));
  animate(quizNode, 'riseIn', { duration: 480 });
  animate(timerNode, 'riseIn', { duration: 460 });
  animate(fillNode, 'riseIn', { duration: 460 });
  animate(sliderGroup, 'riseIn', { duration: 480 });
  animate(matchingNode, 'riseIn', { duration: 480 });
  animate(sortableNode, 'riseIn', { duration: 480 });
  animate(stepperNode, 'riseIn', { duration: 500 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [
    act.setVar('gal_step', '0'),
    act.setVar('gal_slider', '50'),
    act.setVar('gal_level', '待评估'),
    act.wait(700),
    act.show('gal-in-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-in-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-charts')], { key: '4' });
  interact(p, 'keyDown', [act.goto('gal-media')], { key: '6' });
  interact(p, 'keyDown', [act.goto('gal-layout')], { key: '7' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'backgroundClick', [act.hide('gal-in-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 4,
    script:
      '欢迎来到题型馆，七类互动题型从左到右、从上到下依次排开。第一列上方是选择题：哪种组件靠拖动选项排顺序？选「拖拽排序 sortable」；下方是 90 秒倒计时器，点播放开始计时，双击计时器可试听提醒音。第二列上方是两空填空题：排序拖什么、配对连什么，参考答案是「选项 / 卡片」与「左右项 / 连线」；下方是滑块与条件分支演示：拖动难度滑块，观察「挑战难度：50 分」的实时变化，再点「按分数生成评级（branch）」。分数大于等于 80 得到挑战级并响成功音，50 到 79 是进阶并响提示音，低于 50 是入门并响提醒音，当前评级文字随之更新。第三列上方是连线配对：把拖拽排序、连线配对、滑块、计时器与右侧交互方式一一连起来；最右列是拖拽排序：把体验顺序排成「先读懂题目要求 → 再动手完成互动 → 查看即时反馈 → 回到讲解复述要点」。底部是五站题型步骤条，点击任意一站，右上角动态文本「当前题型站：第几站 / 5 站」同步更新。',
    goal: '体验并区分选择、填空、连线配对、拖拽排序、滑块、步骤条与计时器七类互动题型，理解每类题型的变量回写方式，并会用滑块数值驱动条件分支。',
    points: [
      '选择题与连线配对的问答：选择题点击选项即时判题；连线配对点击左右卡片建立连线；填空题为关键词匹配；排序题拖动条目调整顺序后点检查。',
      '滑块与分支：滑块拖动时把 0–100 的数值写入变量，点击按钮后用 branch 依次判断 gte 80、gte 50 与兜底分支，分别写入评级并播放不同提示音。',
      '步骤条 stepper 可点击，选中序号会写入变量并驱动动态文本；计时器提供 90 秒倒计时、暂停与重置。',
      '题型馆也是后续速查表与创作挑战的前置练习：速查表会用同样的题型再做一轮巩固。',
    ],
    question: '滑块演示里，如果希望得到「挑战级 · 全馆通关」，难度分数至少要拖到多少？',
    answer: '至少 80 分；分支条件是 gal_slider 大于等于 80，才会写入挑战级并播放成功音。',
    operation:
      '在选择题中选「拖拽排序 sortable」；在填空题两空分别输入「选项」「配对」并提交；把连线配对的四个题型与交互方式正确连接；把拖拽排序调成「读题 → 动手 → 看反馈 → 复述」的顺序；把滑块分别拖到 30、60、90，每次点击「按分数生成评级（branch）」观察评级与提示音变化；点击计时器播放与重置，双击试听提醒音；点击底部步骤条任意站观察右上动态文本变化。',
    transition: '七类题型都试过了，下一页去看看支撑题型的媒体素材：图片、提示音与代码块。',
    board: '题型口诀：选择点一下，填空补两词，连线左右牵，排序拖到位，滑块带分支，步骤看进度，计时有节奏。',
  });

  return p;
}

// ---------------------------------------------------------------- 06 展区 04 媒体与素材馆
function buildMediaPage(): Page {
  const p = page(
    'gal-media',
    '展区 04 · 媒体与素材馆',
    { type: 'gradient', color: C.bgDeep, color2: '#181342', angle: 140 },
    { type: 'flip', duration: 720, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-md-glow', name: '媒体馆环境光晕', x: 1400, y: 620, width: 400, height: 360,
    fill: { type: 'solid', color: C.blue, opacity: 0.08 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-md-kicker', '展区 04 · 媒体与素材馆 · 图片、声音与代码的展柜');
  const num = pageNumber('gal-md-num', '06 / 30');
  const title = titleText('gal-md-title', '媒体与素材馆：图片、声音与代码的展柜');
  const lead = leadText('gal-md-lead', '四张原创 SVG、五段内嵌 WAV 提示音与一份内嵌说明：素材以 data URL 打包，离线导出同样可用。');
  const tip = headerTip('gal-md-tip', '快捷键已就绪：F 全屏 · 3 文本 · 5 题型 · 7 布局 · H 提示');

  // ---------- 左侧：主视觉 + 三张缩略图（共四个图片节点，全部带 alt）
  const mainImg = img({
    id: 'gal-md-main', name: '媒体与素材馆展柜主视觉', x: 120, y: 216, width: 980, height: 372,
    assetId: 'gal-asset-media', fit: 'contain', radius: 22,
    border: { color: C.gold, width: 1.5, opacity: 0.9 },
    alt: '媒体与素材馆展柜主视觉：左侧图片框展示太阳、山丘与星形，中间音频播放器显示播放键、进度条与波形，右侧 data URL 代码卡列出 SVG 与 WAV 的 base64 内嵌示例，底部写明图片必填 alt、素材 ID 唯一、声明素材都要被引用。',
    shadow: cardShadow,
  });
  const mainCaption = t({
    id: 'gal-md-main-caption', name: '主视觉说明', x: 122, y: 596, width: 980, height: 26,
    text: '展柜主视觉 · 下方三图依次引用展馆主视觉、十一站路线图与组件拼贴，素材 ID 唯一且全部被引用',
    style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const thumbGallery = img({
    id: 'gal-md-thumb-gallery', name: '缩略图 · 展馆主视觉', x: 120, y: 630, width: 308, height: 224,
    assetId: 'gal-asset-gallery', fit: 'contain', radius: 16,
    border: { color: C.line, width: 1.5, opacity: 1 },
    alt: '组件奇境展馆主视觉缩略图：深紫色展馆大厅上方悬着招牌，四周漂浮文本、图表、答题与提示音四张组件卡片。',
    shadow: softShadow,
  });
  const thumbRoute = img({
    id: 'gal-md-thumb-route', name: '缩略图 · 十一站路线图', x: 456, y: 630, width: 308, height: 224,
    assetId: 'gal-asset-route', fit: 'contain', radius: 16,
    border: { color: C.line, width: 1.5, opacity: 1 },
    alt: '十一站逛展路线图缩略图：金色到蓝色的波浪路线串联 01 封面到 11 挑战共十一个站点，部分站点叠加热点圆点。',
    shadow: softShadow,
  });
  const thumbCollage = img({
    id: 'gal-md-thumb-collage', name: '缩略图 · 组件拼贴', x: 792, y: 630, width: 308, height: 224,
    assetId: 'gal-asset-collage', fit: 'contain', radius: 16,
    border: { color: C.line, width: 1.5, opacity: 1 },
    alt: '组件拼贴示意图缩略图：六个小方块分别展示文本、形状、图表、答题、图片与音频，底部写着 21 类节点拼成一座会动的展馆。',
    shadow: softShadow,
  });
  animate(thumbGallery, 'hoverScale');
  animate(thumbRoute, 'hoverScale');
  animate(thumbCollage, 'hoverScale');
  const thumbCaptions: TextNode[] = [
    t({
      id: 'gal-md-cap-gallery', name: '缩略图说明 · 主视觉', x: 120, y: 860, width: 308, height: 22,
      text: '展馆主视觉 · gal-asset-gallery',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-md-cap-route', name: '缩略图说明 · 路线图', x: 456, y: 860, width: 308, height: 22,
      text: '十一站路线图 · gal-asset-route',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-md-cap-collage', name: '缩略图说明 · 拼贴', x: 792, y: 860, width: 308, height: 22,
      text: '组件拼贴 · gal-asset-collage',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];

  // ---------- 右上：提示音素材库（五段 WAV 音频按钮）
  const audioDefs: { id: string; label: string; assetId: string; tone: BtnTone }[] = [
    { id: 'gal-md-audio-chime', label: '双音铃', assetId: 'gal-audio-chime', tone: 'mint' },
    { id: 'gal-md-audio-success', label: '成功音', assetId: 'gal-audio-success', tone: 'gold' },
    { id: 'gal-md-audio-sparkle', label: '星光音', assetId: 'gal-audio-sparkle', tone: 'purple' },
    { id: 'gal-md-audio-click', label: '点击音', assetId: 'gal-audio-click', tone: 'blue' },
    { id: 'gal-md-audio-alert', label: '提醒音', assetId: 'gal-audio-alert', tone: 'ghost' },
  ];
  const audioButtons: ButtonNode[] = audioDefs.map((item, index) => {
    const node = makeBtn({
      id: item.id, name: `试听按钮 · ${item.label}`, label: item.label, x: 22 + index * 130, y: 74, width: 120, height: 50,
      icon: 'play', iconPosition: 'left', tone: item.tone, fontSize: 16, radius: 12, paddingX: 12,
    });
    interact(node, 'click', [act.audio(item.assetId, false)]);
    interact(node, 'doubleClick', [act.stopAudio()]);
    pressFx(node);
    return node;
  });
  const stopBtn = makeBtn({
    id: 'gal-md-stop', name: '停止全部声音按钮', label: '停止全部声音', x: 22, y: 136, width: 180, height: 42,
    icon: 'stop', iconPosition: 'left', tone: 'blue', fontSize: 16, radius: 12, paddingX: 14,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  pressFx(stopBtn);
  const audioPanel = group([
    shape('roundRect', {
      id: 'gal-md-audio-bg', name: '音频面板底板', x: 0, y: 0, width: 680, height: 190, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    t({
      id: 'gal-md-audio-title', name: '音频面板标题', x: 22, y: 12, width: 420, height: 28,
      text: '提示音素材库 · 5 段内嵌 WAV',
      style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-md-audio-sub', name: '音频面板副标题', x: 22, y: 40, width: 420, height: 22,
      text: '单击试听 · 双击停止 · 按住有回弹反馈',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-md-audio-badge', name: '音频引用标记', x: 450, y: 14, width: 208, height: 26,
      text: '5 段音频全部被引用',
      style: { fontSize: 13, fontWeight: 600, color: C.goldLight, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    ...audioButtons,
    stopBtn,
    t({
      id: 'gal-md-audio-hint', name: '停止声音说明', x: 220, y: 142, width: 440, height: 30,
      text: '双击任意音频按钮也能停止；点击空白画布会停止全部声音。',
      style: { fontSize: 13.5, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'gal-md-audio-panel', name: '提示音素材库面板', x: 1120, y: 216, width: 680, height: 190 });

  // ---------- 中右：翻转卡 + 素材规范热点卡
  const flipNode = flip({
    id: 'gal-md-flip', name: 'WAV 内嵌翻转卡', x: 1120, y: 422, width: 326, height: 190, radius: 20,
    titleSize: 19, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: {
      title: '翻转卡片：WAV 如何内嵌？',
      body: '提示：音频也写成 data URL 字符串。',
      background: C.panel2, color: C.text, accent: C.mint,
    },
    back: {
      title: '答案：data URL',
      body: '波形编码成 base64，运行时解码播放。',
      background: '#1F3B45', color: '#F2FFFB', accent: C.mintLight,
    },
  });

  const hsAlt = hotspot({
    id: 'gal-md-hs-alt', name: '素材热点 · alt 必填', x: 36, y: 64, width: 44, height: 44,
    label: 'alt 必填', color: C.gold, labelColor: C.ink, labelPosition: 'right', pulse: true, tipWidth: 300,
    tip: '图片节点必须填写 alt 替代文本：说明图片内容，供读屏与摘要使用；本页六张图片节点均写了 alt。',
  });
  const hsId = hotspot({
    id: 'gal-md-hs-id', name: '素材热点 · 素材 ID', x: 36, y: 122, width: 44, height: 44,
    label: '素材 ID', color: C.mint, labelColor: C.ink, labelPosition: 'right', pulse: true, tipWidth: 300,
    tip: '素材 ID 全项目唯一；声明过的图片与音频都必须被引用，本模板 4 张 SVG 与 5 段 WAV 全部有引用。',
  });
  animate(hsAlt, 'pop', { trigger: 'click', duration: 320 });
  animate(hsId, 'pop', { trigger: 'click', duration: 320 });
  interact(hsAlt, 'doubleClick', [act.audio('gal-audio-click', false)]);
  const hotspotCard = group([
    shape('roundRect', {
      id: 'gal-md-hsp-bg', name: '素材规范底板', x: 0, y: 0, width: 338, height: 190, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-md-hsp-bar', name: '素材规范色条', x: 0, y: 0, width: 6, height: 190, radius: 3,
      fill: { type: 'solid', color: C.blue },
    }),
    t({
      id: 'gal-md-hsp-title', name: '素材规范标题', x: 18, y: 12, width: 302, height: 28,
      text: '媒体热点 · 素材规范',
      style: { fontSize: 16.5, fontWeight: 700, color: C.blue, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    hsAlt, hsId,
    t({
      id: 'gal-md-hsp-hint', name: '素材规范提示', x: 192, y: 86, width: 132, height: 80,
      text: '图片必填 alt；4 图 5 音全部被引用，无闲置素材。',
      style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.5 },
    }),
  ], { id: 'gal-md-hsp', name: '素材规范热点卡', x: 1462, y: 422, width: 338, height: 190 });

  // ---------- 右下：代码块 + 引用检查面板
  const codeNode = codeBlock({
    id: 'gal-md-code', name: '内嵌素材说明代码块', x: 1120, y: 628, width: 480, height: 252,
    language: 'html', filename: '内嵌素材说明.html', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [2, 4, 6],
    code: [
      '<!-- 素材以 data URL 内嵌 -->',
      '<img src="data:image/svg+xml;base64,..." alt="示例" />',
      '<!-- 图片必须填写 alt 替代文本 -->',
      '<audio src="data:audio/wav;base64,..."></audio>',
      '<!-- 导出离线 HTML 无需外链 -->',
      '<button data-action="playAudio">试听</button>',
      '<!-- 声明过的素材都要被引用 -->',
    ].join('\n'),
    style: {
      background: C.ink, headerBg: '#221B4A', headerColor: C.mintLight, textColor: C.textSoft,
      lineNumberColor: C.textFaint, accent: C.gold, fontSize: 12.5, lineHeight: 1.72, radius: 18, padding: 14,
    },
  });
  interact(codeNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const progressBar = (id: string, name: string, y: number, fillColor: string, fillColor2: string): SceneNode => progress({
    id, name, x: 14, y, width: 156, height: 14, value: 100, orientation: 'horizontal',
    trackColor: '#2F2760', fillColor, fillColor2, radius: 7, showLabel: false, labelColor: C.text, fontSize: 12, labelPosition: 'right',
  });
  const refPanel = group([
    shape('roundRect', {
      id: 'gal-md-ref-bg', name: '引用检查底板', x: 0, y: 0, width: 184, height: 252, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    t({
      id: 'gal-md-ref-title', name: '引用检查标题', x: 14, y: 12, width: 156, height: 26,
      text: '引用检查',
      style: { fontSize: 15.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-md-ref-l1', name: '引用项 · SVG 图片', x: 14, y: 46, width: 156, height: 20, text: 'SVG 图片 4 / 4',
      style: { fontSize: 12.5, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    progressBar('gal-md-ref-p1', 'SVG 图片引用进度', 68, C.gold, C.orange),
    t({
      id: 'gal-md-ref-l2', name: '引用项 · WAV 音频', x: 14, y: 98, width: 156, height: 20, text: 'WAV 音频 5 / 5',
      style: { fontSize: 12.5, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    progressBar('gal-md-ref-p2', 'WAV 音频引用进度', 120, C.mint, C.blue),
    t({
      id: 'gal-md-ref-l3', name: '引用项 · 图片 alt', x: 14, y: 150, width: 156, height: 20, text: '图片 alt 6 / 6',
      style: { fontSize: 12.5, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    progressBar('gal-md-ref-p3', '图片 alt 填写进度', 172, C.blue, C.purple),
    t({
      id: 'gal-md-ref-note', name: '引用检查说明', x: 14, y: 200, width: 156, height: 40,
      text: '声明素材全部被引用，无闲置素材。',
      style: { fontSize: 12, fontWeight: 400, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.5 },
    }),
  ], { id: 'gal-md-ref-panel', name: '素材引用检查面板', x: 1616, y: 628, width: 184, height: 252 });

  const nav = navBar(
    'gal-md',
    '快捷键：F 全屏 · 3 文本馆 · 5 互动题型 · 7 布局容器 · 8 交互动效 · H 提示',
    '展区 04 · 媒体与素材馆',
    'gal-md-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip,
    mainImg, mainCaption, thumbGallery, thumbRoute, thumbCollage, ...thumbCaptions,
    audioPanel, flipNode, hotspotCard, codeNode, refPanel, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(mainImg, 'zoomIn', { duration: 560 });
  animate(mainCaption, 'fadeIn', { startMode: 'withPrev', delay: 20, duration: 380 });
  animate(thumbGallery, 'riseIn', { duration: 460 });
  animate(thumbRoute, 'riseIn', { duration: 460 });
  animate(thumbCollage, 'riseIn', { duration: 460 });
  thumbCaptions.forEach((node) => animate(node, 'fadeIn', { duration: 360 }));
  animate(audioPanel, 'riseIn', { duration: 500 });
  animate(flipNode, 'riseIn', { duration: 460 });
  animate(hotspotCard, 'riseIn', { duration: 460 });
  animate(codeNode, 'riseIn', { duration: 500 });
  animate(refPanel, 'riseIn', { duration: 460 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(700), act.show('gal-md-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-md-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-text-shape')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-interactive')], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-layout')], { key: '7' });
  interact(p, 'keyDown', [act.goto('gal-motion')], { key: '8' });
  interact(p, 'backgroundClick', [act.hide('gal-md-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script:
      '这一站是媒体与素材馆，先看左侧展柜主视觉：左侧图片框、中间音频播放器和右侧 data URL 代码卡都画在同一张原创 SVG 里，放大不糊、中文清晰；下方三张缩略图依次引用展馆主视觉、十一站路线图和组件拼贴，注意每张图片节点都填了 alt 替代文本，鼠标悬停会轻微放大。右上是五段内嵌 WAV 提示音：双音铃、成功音、星光音、点击音、提醒音，单击任意按钮试听，双击停止，按住按钮会有回弹；下方「停止全部声音」可一键静音。中间翻转卡正面问 WAV 如何内嵌，点击翻面看到答案：chimeAsset 把波形编码成 base64 的 data URL，运行时解码播放；旁边热点卡可点击「alt 必填」与「素材 ID」两个热点查看规范。右下代码块展示内嵌素材的 HTML 写法，高亮行分别是图片、音频与播放按钮；最右的引用检查面板用三条进度条说明 4 张 SVG、5 段 WAV 与 6 张图片 alt 全部到位，没有闲置素材。',
    goal: '理解图片、音频等媒体素材以 data URL 内嵌进项目的工作方式，掌握图片 alt、素材 ID 唯一、声明素材必须被引用三条规范，并会试听、停止全部声音与查看素材配置。',
    points: [
      '四张原创 SVG 素材（展馆主视觉、十一站路线图、组件拼贴、媒体展柜主视觉）均以 data:image/svg+xml;base64 内嵌；本页六个图片节点全部填写了 alt。',
      '五段 WAV 提示音（双音铃、成功音、星光音、点击音、提醒音）均以 data:audio/wav;base64 内嵌；单击试听、双击停止，另有统一的停止按钮与页面空白点击停止。',
      '翻转卡演示 WAV 的内嵌答案；热点卡说明「图片必填 alt」与「素材 ID 唯一且全部被引用」；引用检查面板以 4/4、5/5、6/6 三条进度条核对。',
      '代码块 highlightLines 高亮了图片、音频与播放按钮三行；导出离线 HTML 时素材随文件一起打包，无需外链。',
    ],
    question: '如果新增了一张图片却没有填写 alt，引用检查面板的哪一项会受影响？如果声明了一段音频却没有任何节点播放它，会有什么问题？',
    answer: '图片 alt 一项会从 6 / 6 变少；声明却未引用的音频会变成闲置素材，违反「声明过的素材都要被引用」的校验要求。',
    operation:
      '悬停三张缩略图看放大反馈；依次单击五个提示音按钮试听，双击其中任意按钮停止声音，再点「停止全部声音」；点击翻转卡翻面再翻回；点击「alt 必填」「素材 ID」两个热点并双击前者试听点击音；双击右下代码块试听点击音；按 3 / 5 / 7 / 8 键跳转，按 H 开关提示，点击空白收起提示并停止全部声音。',
    transition: '素材会用了，下一页看容器怎么收纳：分组、标签页、表格、横向条形图与代码配置片段。',
    board: '素材口诀：SVG 放大不糊边，WAV 内嵌随文件；图片 alt 不能少，素材 ID 要唯一，声明之后必引用。',
  });

  return p;
}

// ---------------------------------------------------------------- 07 展区 05 布局与容器馆
function buildLayoutPage(): Page {
  const p = page(
    'gal-layout',
    '展区 05 · 布局与容器馆',
    { type: 'gradient', color: C.bgDeep, color2: '#18143F', angle: 160 },
    { type: 'blinds', duration: 700, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-ly-glow', name: '布局馆环境光晕', x: 1000, y: 540, width: 700, height: 440,
    fill: { type: 'solid', color: C.purpleDeep, opacity: 0.08 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-ly-kicker', '展区 05 · 布局与容器馆 · 分组、标签页与表格的收纳术');
  const num = pageNumber('gal-ly-num', '07 / 30');
  const title = titleText('gal-ly-title', '布局与容器馆：把信息装进合适的盒子');
  const lead = leadText('gal-ly-lead', '分组收纳、标签页切换、表格速查、条形图对比与代码配置：五种容器，让一页内容井然有序。');
  const tip = headerTip('gal-ly-tip', '快捷键已就绪：F 全屏 · 5 题型 · 6 媒体 · 8 动效 · H 提示');

  // ---------- 左上：分组导览卡（按钮切换三个子标签的显隐）
  const pill1 = t({
    id: 'gal-ly-pill1', name: '子标签一 · 可显隐', x: 28, y: 124, width: 220, height: 58, text: '标签一 · 可独立显隐',
    background: { type: 'solid', color: C.panel3 }, radius: 16,
    style: { fontSize: 15, fontWeight: 700, color: C.goldLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const pill2 = t({
    id: 'gal-ly-pill2', name: '子标签二 · 可单独切换', x: 270, y: 124, width: 220, height: 58, text: '标签二 · 可单独切换',
    background: { type: 'solid', color: C.panel3 }, radius: 16,
    style: { fontSize: 15, fontWeight: 700, color: C.mintLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const pill3 = t({
    id: 'gal-ly-pill3', name: '子标签三 · 一起弹跳', x: 512, y: 124, width: 220, height: 58, text: '标签三 · 一起弹跳',
    background: { type: 'solid', color: C.panel3 }, radius: 16,
    style: { fontSize: 15, fontWeight: 700, color: C.blue, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const cardIcon = icon({
    id: 'gal-ly-icon', name: '导览卡图标 · 图层', x: 28, y: 26, width: 48, height: 48,
    icon: 'layers', color: C.gold, strokeWidth: 2, background: { type: 'solid', color: '#3A2F7A' }, radius: 14,
  });
  const cardTitle = t({
    id: 'gal-ly-card-title', name: '导览卡标题', x: 90, y: 24, width: 600, height: 34,
    text: '展区导览卡 · group 分组示例',
    style: { fontSize: 24, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(cardIcon, 'pop', { trigger: 'click', duration: 300, name: '图标弹跳' });
  interact(cardIcon, 'doubleClick', [act.audio('gal-audio-success', false)]);
  animate(cardTitle, 'pop', { trigger: 'click', duration: 300, name: '标题弹跳' });
  interact(cardTitle, 'doubleClick', [act.addVar('gal_score', '1'), act.audio('gal-audio-chime', false)]);

  const toggle1 = makeBtn({
    id: 'gal-ly-toggle1', name: '显隐标签一按钮', label: '显隐标签 1', x: 28, y: 196, width: 160, height: 40,
    icon: 'eye', iconPosition: 'left', tone: 'ghost', fontSize: 15.5, radius: 12, paddingX: 12,
  });
  interact(toggle1, 'click', [act.toggle('gal-ly-pill1', 'pop')]);
  pressFx(toggle1);
  const toggle2 = makeBtn({
    id: 'gal-ly-toggle2', name: '显隐标签二按钮', label: '显隐标签 2', x: 200, y: 196, width: 160, height: 40,
    icon: 'eye', iconPosition: 'left', tone: 'ghost', fontSize: 15.5, radius: 12, paddingX: 12,
  });
  interact(toggle2, 'click', [act.toggle('gal-ly-pill2', 'pop')]);
  pressFx(toggle2);
  const showAll = makeBtn({
    id: 'gal-ly-showall', name: '全部显示标签按钮', label: '全部显示', x: 372, y: 196, width: 160, height: 40,
    icon: 'check', iconPosition: 'left', tone: 'mint', fontSize: 15.5, radius: 12, paddingX: 12,
  });
  interact(showAll, 'click', [
    act.show('gal-ly-pill1', 'pop'),
    act.show('gal-ly-pill2', 'pop'),
    act.show('gal-ly-pill3', 'pop'),
    act.audio('gal-audio-chime', false),
  ]);
  pressFx(showAll);
  const hideAll = makeBtn({
    id: 'gal-ly-hideall', name: '全部隐藏标签按钮', label: '全部隐藏', x: 544, y: 196, width: 160, height: 40,
    icon: 'eyeOff', iconPosition: 'left', tone: 'ghost', fontSize: 15.5, radius: 12, paddingX: 12,
  });
  interact(hideAll, 'click', [
    act.hide('gal-ly-pill1', 'pop'),
    act.hide('gal-ly-pill2', 'pop'),
    act.hide('gal-ly-pill3', 'pop'),
    act.audio('gal-audio-click', false),
  ]);
  pressFx(hideAll);

  const cardHs = hotspot({
    id: 'gal-ly-hs', name: '分组提示热点', x: 692, y: 26, width: 44, height: 44,
    label: '分组提示', color: C.gold, labelColor: C.ink, labelPosition: 'left', pulse: true, tipWidth: 310,
    tip: '分组（group）是可嵌套的容器：子节点保留各自 ID，可单独 show / hide / toggle 与 playAnimation；分组整体也能做入场、漂浮等动画。',
  });
  animate(cardHs, 'pop', { trigger: 'click', duration: 320 });
  interact(cardHs, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const card = group([
    shape('roundRect', {
      id: 'gal-ly-card-bg', name: '导览卡底板', x: 0, y: 0, width: 760, height: 250, radius: 22,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-ly-card-bar', name: '导览卡色条', x: 0, y: 0, width: 6, height: 250, radius: 3,
      fill: { type: 'solid', color: C.gold },
    }),
    cardIcon, cardTitle,
    t({
      id: 'gal-ly-desc', name: '导览卡说明', x: 90, y: 62, width: 600, height: 28,
      text: '把标题、说明、标签与按钮收进同一分组，子节点可单独显隐与控制。',
      style: { fontSize: 16, fontWeight: 400, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    pill1, pill2, pill3,
    toggle1, toggle2, showAll, hideAll,
    cardHs,
  ], { id: 'gal-ly-card', name: '展区导览分组卡', x: 120, y: 216, width: 760, height: 250 });

  // ---------- 左下：布局容器知识标签页
  const tabsNode = tabs({
    id: 'gal-ly-tabs', name: '布局容器知识标签页', x: 120, y: 482, width: 760, height: 398,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'gal-ly-tab-group', label: '分组', icon: 'group', title: '分组：可嵌套的收纳盒',
        body: '把相关节点收进同一分组：\n· 子节点保留独立 ID，可单独显隐与播放动画\n· 分组整体可入场、可漂浮、可移位\n· 上方导览卡的四个按钮正控制三个子标签，点一点试试',
      },
      {
        id: 'gal-ly-tab-tabs', label: '标签页', icon: 'pages', title: '标签页：一次只讲一件事',
        body: '并列内容一次只显示一项：\n· 顶部标签带图标、选中态与淡入切换\n· 适合方案对比、功能模块与分步说明\n· 在编辑器里可增删标签项并调整默认选中项',
      },
      {
        id: 'gal-ly-tab-table', label: '表格与进度', icon: 'list', title: '表格与进度：把数据排整齐',
        body: '表格把字段规整成行列，进度条把完成度变成视觉：\n· 右侧表格对比六类容器的适用场景与示例\n· 表格支持表头、隔行底色、列宽权重与行高\n· 进度条用数值驱动填充，本页引用检查已用到',
      },
      {
        id: 'gal-ly-tab-code', label: '代码块', icon: 'file', title: '代码块：把配置写清楚',
        body: '代码块适合展示配置、片段与示例：\n· 带文件名、行号、语言标识与高亮行\n· 支持 HTML、JSON、JavaScript、Python 等语言\n· 右下 JSON 片段就是上方分组卡的配置写法',
      },
    ],
    style: {
      accent: C.gold, cardBg: C.panel2, cardBorder: C.line, tabBg: '#2A2158', activeTabColor: C.goldLight,
      tabColor: C.textMuted, titleColor: C.text, bodyColor: C.textSoft, tabRadius: 12, cardRadius: 20,
      fontSize: 16.5, titleSize: 22, tabSize: 17,
    },
  });
  interact(tabsNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  // ---------- 右上：六类容器速查表
  const tableNode = table({
    id: 'gal-ly-table', name: '六类容器速查表', x: 900, y: 216, width: 900, height: 262,
    columns: ['容器', '擅长收纳', '本页示例', '常用配置'],
    rows: [
      ['分组 group', '把相关节点装在一起', '导览卡 + 三个子标签', 'x · y · children'],
      ['标签页 tabs', '并列内容一次看一项', '左下四页知识标签', 'items · activeIndex'],
      ['表格 table', '字段规整的多行数据', '右上六类容器速查', 'columns · rowHeight'],
      ['进度 progress', '百分比与完成度', '引用检查三条进度', 'value · fillColor'],
      ['条形图 hbar', '横向比较多项目', '右下展区特色模块数', 'categories · series'],
      ['代码块 codeBlock', '配置与示例片段', '右下 JSON 配置片段', 'language · highlightLines'],
    ],
    columnWeights: [1.55, 2.1, 2.1, 2.25],
    style: {
      headerBg: '#2A2158', headerColor: C.goldLight, rowBg: C.panel2, altRowBg: '#1E1844',
      borderColor: C.lineSoft, borderWidth: 1, textColor: C.textSoft, fontSize: 14.5, headerFontSize: 14.5,
      paddingX: 12, rowHeight: 36, headerHeight: 40, radius: 18, align: 'left',
    },
  });
  interact(tableNode, 'doubleClick', [act.audio('gal-audio-click', false)]);
  const tableCaption = t({
    id: 'gal-ly-table-caption', name: '容器速查表说明', x: 902, y: 486, width: 898, height: 26,
    text: '六类容器速览 · 双击表格可试听点击音；下方左侧看横向条形图，右侧看分组卡的 JSON 配置片段',
    style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // ---------- 右下：横向条形图 + JSON 配置代码块
  const darkBase: Partial<ChartOptions> = {
    palette: [C.mint, C.gold, C.blue, C.purple, C.orange],
    background: '#1E1846',
    radius: 20,
    padding: 16,
    titleColor: C.text,
    textColor: C.textMuted,
    axisColor: '#5A4F9A',
    gridColor: '#302862',
    showGrid: true,
    showAxis: true,
    showLegend: false,
    showValues: false,
    legendPosition: 'top',
    smooth: true,
    pointRadius: 4,
    barRadius: 6,
    fontSize: 12,
    titleSize: 19,
    valuePrefix: '',
    valueSuffix: '',
  };
  const hbarChart = chart({
    id: 'gal-ly-hbar', name: '各展区特色模块数横向条形图', x: 900, y: 538, width: 440, height: 342,
    chartType: 'hbar', title: '各展区特色模块数（示例 · 个）',
    categories: ['文本形状', '图表家族', '互动题型', '媒体素材', '布局容器', '交互动效'],
    series: [{ name: '模块数', values: [5, 6, 7, 4, 6, 6], color: C.mint }],
    options: { ...darkBase, showValues: true },
    shadow: cardShadow,
  });
  interact(hbarChart, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const codeNode = codeBlock({
    id: 'gal-ly-code', name: '分组节点 JSON 配置片段', x: 1356, y: 538, width: 444, height: 342,
    language: 'json', filename: '布局配置片段.json', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [5, 9],
    code: [
      '{',
      '  "id": "gal-ts-nested",',
      '  "type": "group",',
      '  "name": "嵌套分组卡片",',
      '  "size": { "width": 368, "height": 112 },',
      '  "children": [',
      '    "gal-ts-nested-bg",',
      '    "gal-ts-nested-icon",',
      '    "gal-ts-nested-title"',
      '  ],',
      '  "actions": ["toggle", "pop", "playAudio"]',
      '}',
    ].join('\n'),
    style: {
      background: C.ink, headerBg: '#221B4A', headerColor: C.goldLight, textColor: C.textSoft,
      lineNumberColor: C.textFaint, accent: C.mint, fontSize: 13, lineHeight: 1.65, radius: 18, padding: 14,
    },
  });
  interact(codeNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const nav = navBar(
    'gal-ly',
    '快捷键：F 全屏 · 5 互动题型 · 6 媒体素材 · 8 交互动效 · 9 动画转场 · H 提示',
    '展区 05 · 布局与容器馆',
    'gal-ly-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip,
    card, tabsNode, tableNode, tableCaption, hbarChart, codeNode, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(card, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(tabsNode, 'riseIn', { duration: 500 });
  animate(tableNode, 'riseIn', { duration: 500 });
  animate(tableCaption, 'fadeIn', { duration: 360 });
  animate(hbarChart, 'chartReveal', { duration: 900 });
  animate(codeNode, 'riseIn', { duration: 500 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(700), act.show('gal-ly-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ly-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-text-shape')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-interactive')], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-media')], { key: '6' });
  interact(p, 'keyDown', [act.goto('gal-motion')], { key: '8' });
  interact(p, 'keyDown', [act.goto('gal-animation')], { key: '9' });
  interact(p, 'backgroundClick', [act.hide('gal-ly-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script:
      '布局与容器馆讲的是「怎么把信息装好」。左上是分组导览卡：一张底板里装着图标、标题、说明、三个子标签和四个按钮，右上角有一个「分组提示」热点。请依次点击「显隐标签 1」「显隐标签 2」观察标签消失与弹跳，再点「全部显示」把三个标签一起唤回并听到双音铃，点「全部隐藏」把它们一起收起。注意这些动作只针对分组里的子节点，分组本身不动。左下标签页分四页讲解分组、标签页、表格与进度、代码块，点击顶部标签即可切换，双击卡片可试听点击音。右上表格用六行对比六类容器的擅长场景、本页示例与常用配置；下方左侧是横向条形图，比较六个展区的特色模块数量，题型馆最多有 7 个、媒体馆最少有 4 个；右侧 JSON 代码块展示了第 3 页嵌套分组卡的配置片段，高亮行分别是尺寸与第三个子节点。',
    goal: '掌握分组、标签页、表格、进度条与代码块五类布局容器的用途，学会用动作控制分组子节点的显示、隐藏与切换，并能读懂表格、横向条形图与 JSON 配置片段。',
    points: [
      '分组 group 的 children 是子节点数组；对子节点 ID 执行 show / hide / toggle 与 playAnimation 只影响该子节点，分组整体可单独做入场与位移。',
      '标签页 tabs 适合并列模块切换，包含图标徽章、标题、正文与选中态；表格 table 适合字段规整的多行数据，可配置列宽权重、行高、隔行底色。',
      '横向条形图 hbar 适合类别名称较长的排行比较；代码块 codeBlock 支持文件名、行号、语言与 highlightLines 高亮。',
      '本页四个按钮覆盖 toggle、show、hide 与 playAudio 动作；分组卡标题双击可加分，热点与各容器双击都可试听点击音。',
    ],
    question: '分组导览卡里，点击「显隐标签 1」后消失的是整张卡片还是只有第一个子标签？如果想让三个标签同时回来，按哪个按钮？',
    answer: '只有第一个子标签（gal-ly-pill1）被 toggle 隐藏；点击「全部显示」会对三个子标签依次执行 show 并播放双音铃。',
    operation:
      '点击「显隐标签 1」「显隐标签 2」观察子标签弹跳显隐；点击「全部显示」与「全部隐藏」看三个标签整组变化并听音效；点击导览卡图标与标题（标题双击可加分）；点击「分组提示」热点并双击试听点击音；切换左下标签页四页内容；双击右侧表格、条形图与 JSON 代码块试听点击音；按 3 / 5 / 6 / 8 / 9 键跳转，按 H 开关提示，点击空白收起提示并停止声音。',
    transition: '盒子装好了，下一页把交互装进去：六种节点事件、十五种动作与四种页面事件同台开演。',
    board: '容器口诀：分组收散件，标签切并列，表格理数据，进度报完成，条形比长短，代码写配置。',
  });

  return p;
}

// ---------------------------------------------------------------- 08 展区 06 交互动效馆
function buildMotionPage(): Page {
  const p = page(
    'gal-motion',
    '展区 06 · 交互动效馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1A1238', angle: 150 },
    { type: 'cube', duration: 760, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-mo-glow', name: '动效馆环境光晕', x: 64, y: 64, width: 520, height: 360,
    fill: { type: 'solid', color: C.orange, opacity: 0.07 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-mo-kicker', '展区 06 · 交互动效馆 · 六事件 × 十五动作 × 四页面事件');
  const num = pageNumber('gal-mo-num', '08 / 30');
  const title = titleText('gal-mo-title', '交互动效馆：点、按、悬停、双击都有回应');
  const lead = leadText('gal-mo-lead', '左侧六张卡片各演示一种节点事件；右侧动作控制台集中展示十五种动作，日志会实时记录最近一次操作。', 1100);
  const tip = headerTip('gal-mo-tip', 'F 全屏 · R 重置 · 7 布局馆 · 9 动画馆 · H 提示');

  // ---------- 事件卡公共底板
  const cardBase = (suffix: string, titleText2: string, tag: string, accent: string, desc: string): SceneNode[] => [
    shape('roundRect', {
      id: `gal-mo-${suffix}-bg`, name: `事件卡 ${suffix.toUpperCase()} 底板`, x: 0, y: 0, width: 486, height: 200, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: `gal-mo-${suffix}-bar`, name: `事件卡 ${suffix.toUpperCase()} 色条`, x: 0, y: 0, width: 6, height: 200, radius: 3,
      fill: { type: 'solid', color: accent },
    }),
    t({
      id: `gal-mo-${suffix}-title`, name: `事件卡标题 · ${titleText2}`, x: 24, y: 14, width: 270, height: 28, text: titleText2,
      style: { fontSize: 17, fontWeight: 700, color: accent, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: `gal-mo-${suffix}-tag`, name: `事件标签 · ${tag}`, x: 300, y: 16, width: 162, height: 24, text: tag,
      style: { fontSize: 12.5, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: `gal-mo-${suffix}-desc`, name: `事件说明 · ${suffix.toUpperCase()}`, x: 24, y: 44, width: 438, height: 44, text: desc,
      style: { fontSize: 14.5, fontWeight: 400, color: C.textSoft, valign: 'middle', wrap: true, lineHeight: 1.42 },
    }),
  ];
  const cardHint = (suffix: string, text: string): TextNode => t({
    id: `gal-mo-${suffix}-hint`, name: `事件提示 · ${suffix.toUpperCase()}`, x: 24, y: 160, width: 438, height: 24, text,
    style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // ---------- 事件 A：click
  const clickBtn = makeBtn({
    id: 'gal-mo-click-btn', name: '打卡加一按钮', label: '打卡 +1', x: 24, y: 96, width: 200, height: 52,
    icon: 'plus', iconPosition: 'left', tone: 'gold', fontSize: 20, radius: 14,
  });
  interact(clickBtn, 'click', [
    act.addVar('gal_score', '1'),
    act.setVar('gal_motion_log', 'click：打卡 +1，徽章弹跳并播放点击音'),
    act.toggle('gal-mo-click-badge', 'pop'),
    act.audio('gal-audio-click', false),
  ]);
  pressFx(clickBtn);
  const clickBadge = badgeText('gal-mo-click-badge', 'click 打卡徽章（初始隐藏）', 244, 102, 210, 38, '打卡徽章 · 已记录', '#2E5B4B', C.mintLight, 14);
  const cardA = group([
    ...cardBase('a', '事件 A · click 单击', '节点事件 · click', C.gold, '单击按钮：积分 +1、写入日志、切换徽章并播放点击音。'),
    clickBtn, clickBadge,
    cardHint('a', 'toggle 控制徽章显隐，add 让积分 +1'),
  ], { id: 'gal-mo-card-a', name: '事件卡 A · click 单击', x: 120, y: 216, width: 486, height: 200 });

  // ---------- 事件 B：doubleClick
  const dblBtn = makeBtn({
    id: 'gal-mo-dbl-btn', name: '双击试听按钮', label: '双击试听', x: 24, y: 96, width: 200, height: 52,
    icon: 'music', iconPosition: 'left', tone: 'blue', fontSize: 19, radius: 14,
  });
  interact(dblBtn, 'click', [
    act.show('gal-mo-dbl-tip', 'rise'),
    act.setVar('gal_motion_log', 'click：显示提示；再双击按钮试听星光音'),
  ]);
  interact(dblBtn, 'doubleClick', [
    act.hide('gal-mo-dbl-tip', 'fade'),
    act.setVar('gal_motion_log', 'doubleClick：播放星光音并收起提示'),
    act.audio('gal-audio-sparkle', false),
  ]);
  pressFx(dblBtn);
  const dblTip = badgeText('gal-mo-dbl-tip', 'doubleClick 结果提示（初始隐藏）', 244, 102, 220, 38, '已触发双击 · 星光音', '#2B3E68', C.blue, 14);
  const cardB = group([
    ...cardBase('b', '事件 B · doubleClick 双击', '节点事件 · doubleClick', C.blue, '单击显示提示，双击播放星光音并收起提示。'),
    dblBtn, dblTip,
    cardHint('b', 'click 与 doubleClick 可在同一按钮上区分'),
  ], { id: 'gal-mo-card-b', name: '事件卡 B · doubleClick 双击', x: 634, y: 216, width: 486, height: 200 });

  // ---------- 事件 C：hoverEnter / hoverLeave
  const hoverBtn = makeBtn({
    id: 'gal-mo-hover-btn', name: '悬停演示按钮', label: '悬停我', x: 24, y: 96, width: 200, height: 52,
    icon: 'cursor', iconPosition: 'left', tone: 'mint', fontSize: 20, radius: 14,
  });
  interact(hoverBtn, 'hoverEnter', [
    act.show('gal-mo-hover-card', 'pop'),
    act.setVar('gal_motion_log', 'hoverEnter：悬停显示说明卡'),
  ]);
  interact(hoverBtn, 'hoverLeave', [
    act.hide('gal-mo-hover-card', 'fade'),
    act.setVar('gal_motion_log', 'hoverLeave：移出后说明卡收起'),
  ]);
  interact(hoverBtn, 'click', [act.audio('gal-audio-click', false)]);
  pressFx(hoverBtn);
  const hoverCard = tipCard('gal-mo-hover-card', '悬停说明卡', 244, 84, 220, 72, '悬停显示、移出隐藏，并记录日志。', C.mint, 'info');
  const cardC = group([
    ...cardBase('c', '事件 C · hoverEnter/hoverLeave', '节点事件 · hover', C.mint, '悬停按钮显示说明卡，移出即收起；单击试听点击音。'),
    hoverBtn, hoverCard,
    cardHint('c', '悬停进入 / 移出分别触发 show / hide 与日志'),
  ], { id: 'gal-mo-card-c', name: '事件卡 C · 悬停进出', x: 120, y: 444, width: 486, height: 200 });

  // ---------- 事件 D：pressDown / pressUp
  const pressBtn = makeBtn({
    id: 'gal-mo-press-btn', name: '按住演示按钮', label: '按住我', x: 24, y: 96, width: 200, height: 52,
    icon: 'cursor', iconPosition: 'left', tone: 'purple', fontSize: 20, radius: 14,
  });
  const pressClip = animate(pressBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 380, name: '按压弹跳' });
  interact(pressBtn, 'pressDown', [
    act.play('gal-mo-press-btn', pressClip.id),
    act.setVar('gal_motion_log', 'pressDown：按住按钮，播放按压弹跳'),
  ]);
  interact(pressBtn, 'pressUp', [
    act.stop('gal-mo-press-btn', pressClip.id, true),
    act.setVar('gal_motion_log', 'pressUp：松开按钮，停止并复位'),
  ]);
  interact(pressBtn, 'click', [act.audio('gal-audio-click', false)]);
  const pressState = t({
    id: 'gal-mo-press-state', name: '按压说明文字', x: 244, y: 106, width: 220, height: 32,
    text: '按住看弹跳 · 松开即复位',
    style: { fontSize: 14, fontWeight: 600, color: C.purple, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const cardD = group([
    ...cardBase('d', '事件 D · pressDown / pressUp', '节点事件 · press', C.purple, '按住按钮播放按压弹跳并记录，松开时停止复位。'),
    pressBtn, pressState,
    cardHint('d', '手动片段配合 pressDown 播放、pressUp 停止复位'),
  ], { id: 'gal-mo-card-d', name: '事件卡 D · 按下松开', x: 634, y: 444, width: 486, height: 200 });

  // ---------- 事件 E：setVariable（add / toggle）
  const scoreBtn = makeBtn({
    id: 'gal-mo-score-btn', name: '积分加一按钮', label: '积分 +1', x: 24, y: 96, width: 170, height: 46,
    icon: 'star', iconPosition: 'left', tone: 'gold', fontSize: 17, radius: 12, paddingX: 12,
  });
  interact(scoreBtn, 'click', [
    act.addVar('gal_score', '1'),
    act.setVar('gal_motion_log', 'setVariable(add)：积分 +1，实时写入'),
    act.audio('gal-audio-click', false),
  ]);
  pressFx(scoreBtn);
  const toggleBtn = makeBtn({
    id: 'gal-mo-toggle-btn', name: '切换开关按钮', label: '切换开关', x: 206, y: 96, width: 170, height: 46,
    icon: 'zap', iconPosition: 'left', tone: 'ghost', fontSize: 17, radius: 12, paddingX: 12,
  });
  interact(toggleBtn, 'click', [
    act.toggleVar('gal_tip_open'),
    act.setVar('gal_motion_log', 'setVariable(toggle)：翻转提示开关并触发分支'),
    act.branch(
      when('gal_tip_open', 'truthy'),
      [act.show('gal-mo-on', 'pop'), act.hide('gal-mo-off', 'fade'), act.audio('gal-audio-sparkle', false)],
      [act.show('gal-mo-off', 'rise'), act.hide('gal-mo-on', 'fade'), act.audio('gal-audio-click', false)],
    ),
  ]);
  pressFx(toggleBtn);
  const onPill = badgeText('gal-mo-on', '开关状态 · 已开启（初始隐藏）', 388, 100, 74, 34, '已开启', '#2E5B4B', C.mintLight, 13);
  const offPill = badgeText('gal-mo-off', '开关状态 · 已关闭（初始隐藏）', 388, 100, 74, 34, '已关闭', '#4A2C3A', C.orangeSoft, 13);
  const cardE = group([
    ...cardBase('e', '事件 E · setVariable 变量', '节点事件 · setVariable', C.orange, '加分按钮让积分 +1；切换按钮翻转布尔变量，分支决定点亮哪枚状态。'),
    scoreBtn, toggleBtn, onPill, offPill,
    cardHint('e', 'branch 按开关真假执行不同的 show / hide 与音效'),
  ], { id: 'gal-mo-card-e', name: '事件卡 E · 变量赋值', x: 120, y: 672, width: 486, height: 200 });

  // ---------- 事件 F：wait + branch
  const branchBtn = makeBtn({
    id: 'gal-mo-branch-btn', name: '等待并判断按钮', label: '等待并判断', x: 24, y: 96, width: 230, height: 48,
    icon: 'clock', iconPosition: 'left', tone: 'blue', fontSize: 18, radius: 12, paddingX: 14,
  });
  interact(branchBtn, 'click', [
    act.setVar('gal_motion_log', 'wait：等待 800 毫秒后按积分判断'),
    act.wait(800),
    act.branch(
      when('gal_score', 'gte', '3'),
      [
        act.show('gal-mo-pass', 'pop'),
        act.hide('gal-mo-need', 'fade'),
        act.audio('gal-audio-success', false),
        act.setVar('gal_motion_log', 'branch：积分达到 3，通关提示点亮'),
      ],
      [
        act.show('gal-mo-need', 'rise'),
        act.hide('gal-mo-pass', 'fade'),
        act.audio('gal-audio-alert', false),
        act.setVar('gal_motion_log', 'branch：积分不足 3，先多打几次卡'),
      ],
    ),
  ]);
  pressFx(branchBtn);
  const passBadge = badgeText('gal-mo-pass', '分支结果 · 通关达标（初始隐藏）', 272, 98, 192, 42, '通关达标 · 积分 ≥ 3', '#2E5B4B', C.mintLight, 14);
  const needBadge = badgeText('gal-mo-need', '分支结果 · 积分不足（初始隐藏）', 272, 98, 192, 42, '积分不足 · 先去打卡', '#4A2C3A', C.orangeSoft, 14);
  const cardF = group([
    ...cardBase('f', '事件 F · wait + branch 分支', '节点事件 · branch', C.mintLight, '点击后先写日志并等待 800 毫秒，再按积分是否达到 3 走不同分支。'),
    branchBtn, passBadge, needBadge,
    cardHint('f', 'wait 暂停后继续，branch 按积分真假走两条分支'),
  ], { id: 'gal-mo-card-f', name: '事件卡 F · 等待分支', x: 634, y: 672, width: 486, height: 200 });

  // ---------- 右侧：动作控制台
  const fullBtn = makeBtn({
    id: 'gal-mo-btn-full', name: '控制台全屏按钮', label: '全屏', x: 20, y: 52, width: 130, height: 44,
    icon: 'monitor', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  pressFx(fullBtn);
  const exitBtn = makeBtn({
    id: 'gal-mo-btn-exit', name: '控制台退出全屏按钮', label: '退出全屏', x: 160, y: 52, width: 140, height: 44,
    icon: 'close', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(exitBtn, 'click', [act.fullscreen(true)]);
  pressFx(exitBtn);
  const stopAudioBtn = makeBtn({
    id: 'gal-mo-btn-stopaudio', name: '控制台停止声音按钮', label: '停止声音', x: 310, y: 52, width: 140, height: 44,
    icon: 'stop', iconPosition: 'left', tone: 'blue', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(stopAudioBtn, 'click', [act.stopAudio()]);
  pressFx(stopAudioBtn);
  const urlBtn = makeBtn({
    id: 'gal-mo-btn-url', name: '控制台打开官网按钮', label: '打开官网', x: 460, y: 52, width: 168, height: 44,
    icon: 'link', iconPosition: 'left', tone: 'purple', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(urlBtn, 'click', [act.url('https://pixijs.com', true)]);
  pressFx(urlBtn);
  interact(urlBtn, 'doubleClick', [act.audio('gal-audio-chime', false)]);
  const resetBtn = makeBtn({
    id: 'gal-mo-btn-reset', name: '控制台重置本页按钮', label: '重置本页', x: 20, y: 104, width: 160, height: 44,
    icon: 'refresh', iconPosition: 'left', tone: 'gold', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(resetBtn, 'click', [
    act.setVar('gal_score', '0'),
    act.setVar('gal_tip_open', 'false'),
    act.setVar('gal_motion_log', 'resetPage：积分与开关归零，本页节点状态已重置'),
    act.resetPage(),
  ]);
  pressFx(resetBtn);
  const restartBtn = makeBtn({
    id: 'gal-mo-btn-restart', name: '控制台重新开始按钮', label: '重新开始', x: 190, y: 104, width: 160, height: 44,
    icon: 'undo', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 12, paddingX: 12,
  });
  interact(restartBtn, 'click', [act.restart()]);
  pressFx(restartBtn);
  const consolePanel = group([
    shape('roundRect', {
      id: 'gal-mo-console-bg', name: '控制台底板', x: 0, y: 0, width: 648, height: 168, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-mo-console-bar', name: '控制台色条', x: 0, y: 0, width: 6, height: 168, radius: 3,
      fill: { type: 'solid', color: C.gold },
    }),
    t({
      id: 'gal-mo-console-title', name: '控制台标题', x: 22, y: 12, width: 340, height: 28,
      text: '动作控制台 · ACTION CONSOLE',
      style: { fontSize: 16.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3, letterSpacing: 0.5 },
    }),
    t({
      id: 'gal-mo-console-sub', name: '控制台副标题', x: 372, y: 14, width: 256, height: 24,
      text: '15 种动作全覆盖',
      style: { fontSize: 12.5, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    fullBtn, exitBtn, stopAudioBtn, urlBtn,
    resetBtn, restartBtn,
    t({
      id: 'gal-mo-console-hint', name: '控制台提示', x: 364, y: 106, width: 264, height: 40,
      text: '重置本页恢复节点与变量；重新开始回到封面并重置全部变量。',
      style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.45 },
    }),
  ], { id: 'gal-mo-console', name: '动作控制台面板', x: 1152, y: 216, width: 648, height: 168 });

  // ---------- 右侧：实时日志与变量
  const logDyn = t({
    id: 'gal-mo-log-dyn', name: '动态文本 · 最新操作记录', x: 22, y: 68, width: 604, height: 64,
    text: '{{gal_motion_log}}',
    background: { type: 'solid', color: C.ink }, radius: 14, padding: 14,
    style: { fontSize: 18, fontWeight: 700, color: C.mintLight, align: 'left', valign: 'middle', wrap: true, lineHeight: 1.4 },
  });
  const scoreDyn = t({
    id: 'gal-mo-score-dyn', name: '动态文本 · 当前积分', x: 22, y: 140, width: 298, height: 38,
    text: '当前积分：{{gal_score}} 分',
    background: { type: 'solid', color: C.panel3 }, radius: 12, padding: 10,
    style: { fontSize: 18, fontWeight: 700, color: C.goldLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const flagDyn = t({
    id: 'gal-mo-flag-dyn', name: '动态文本 · 提示开关', x: 330, y: 140, width: 296, height: 38,
    text: "提示开关：{{if(gal_tip_open, '已开启', '已关闭')}}",
    background: { type: 'solid', color: C.panel3 }, radius: 12, padding: 10,
    style: { fontSize: 17, fontWeight: 700, color: C.mintLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const logPanel = group([
    shape('roundRect', {
      id: 'gal-mo-log-bg', name: '日志面板底板', x: 0, y: 0, width: 648, height: 300, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-mo-log-bar', name: '日志面板色条', x: 0, y: 0, width: 6, height: 300, radius: 3,
      fill: { type: 'solid', color: C.mint },
    }),
    t({
      id: 'gal-mo-log-title', name: '日志面板标题', x: 22, y: 12, width: 320, height: 28,
      text: '实时日志与变量',
      style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-mo-log-badge', name: '日志面板副标题', x: 360, y: 14, width: 266, height: 24,
      text: '动态文本 · setVariable 驱动',
      style: { fontSize: 12.5, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-mo-log-label', name: '日志字段名', x: 22, y: 46, width: 604, height: 20,
      text: '最新操作记录 · gal_motion_log',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    logDyn, scoreDyn, flagDyn,
    t({
      id: 'gal-mo-actions-title', name: '动作清单标题', x: 22, y: 188, width: 604, height: 20,
      text: '本页覆盖的十五种动作（15 / 15）',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-mo-actions-list', name: '动作清单正文', x: 22, y: 212, width: 604, height: 72,
      text: '导航 gotoPage · 显隐 show / hide / toggle · 动画 playAnimation / stopAnimation · 变量 setVariable（set / add / toggle）· 音频 playAudio / stopAudio · 全屏 fullscreen · 重来 restart · 重置 resetPage · 等待 wait · 分支 branch · 外链 openUrl',
      style: { fontSize: 13, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.5 },
    }),
  ], { id: 'gal-mo-log', name: '实时日志与变量面板', x: 1152, y: 398, width: 648, height: 300 });

  // ---------- 右侧：页面事件说明
  const pagePanel = group([
    shape('roundRect', {
      id: 'gal-mo-page-bg', name: '页面事件底板', x: 0, y: 0, width: 648, height: 162, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-mo-page-bar', name: '页面事件色条', x: 0, y: 0, width: 6, height: 162, radius: 3,
      fill: { type: 'solid', color: C.blue },
    }),
    t({
      id: 'gal-mo-page-title', name: '页面事件标题', x: 22, y: 12, width: 604, height: 26,
      text: '页面事件 · 四种全部演示',
      style: { fontSize: 16.5, fontWeight: 700, color: C.blue, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-mo-page-text', name: '页面事件说明', x: 22, y: 44, width: 604, height: 106,
      text: '① pageEnter：写入积分与开关初值，等待 600 毫秒后弹出快捷键提示\n② keyDown：F 全屏 · H 开关提示 · R 重置本页 · 7 / 9 / 0 跳转\n③ backgroundClick：点击空白收起提示、徽章与分支结果并停止声音\n④ pageLeave：离开本页时把日志改为「pageLeave：已离开展区 06」',
      style: { fontSize: 13.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.68 },
    }),
  ], { id: 'gal-mo-pagepanel', name: '页面事件面板', x: 1152, y: 710, width: 648, height: 162 });

  const nav = navBar(
    'gal-mo',
    '快捷键：F 全屏 · R 重置本页 · 7 布局容器 · 9 动画转场 · 0 速查表 · H 提示',
    '展区 06 · 交互动效馆',
    'gal-mo-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip,
    cardA, cardB, cardC, cardD, cardE, cardF,
    consolePanel, logPanel, pagePanel, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(cardA, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(cardB, 'riseIn', { duration: 420 });
  animate(cardC, 'riseIn', { duration: 420 });
  animate(cardD, 'riseIn', { duration: 420 });
  animate(cardE, 'riseIn', { duration: 420 });
  animate(cardF, 'riseIn', { duration: 420 });
  animate(consolePanel, 'riseIn', { duration: 500 });
  animate(logPanel, 'riseIn', { duration: 500 });
  animate(pagePanel, 'riseIn', { duration: 460 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [
    act.setVar('gal_score', '0'),
    act.setVar('gal_tip_open', 'false'),
    act.setVar('gal_motion_log', 'pageEnter：已进入交互动效馆，先点「打卡 +1」'),
    act.wait(600),
    act.show('gal-mo-tip', 'rise'),
  ]);
  interact(p, 'pageLeave', [act.setVar('gal_motion_log', 'pageLeave：已离开展区 06，欢迎再来')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-mo-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [
    act.setVar('gal_score', '0'),
    act.setVar('gal_tip_open', 'false'),
    act.setVar('gal_motion_log', 'keyDown R：已重置本页积分与开关'),
    act.resetPage(),
  ], { key: 'r' });
  interact(p, 'keyDown', [act.goto('gal-layout')], { key: '7' });
  interact(p, 'keyDown', [act.goto('gal-animation')], { key: '9' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'backgroundClick', [
    act.hide('gal-mo-tip', 'fade'),
    act.hide('gal-mo-click-badge', 'fade'),
    act.hide('gal-mo-dbl-tip', 'fade'),
    act.hide('gal-mo-hover-card', 'fade'),
    act.hide('gal-mo-on', 'fade'),
    act.hide('gal-mo-off', 'fade'),
    act.hide('gal-mo-pass', 'fade'),
    act.hide('gal-mo-need', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 4,
    script:
      '这一站把交互拆开看：左侧六张卡片演示六种节点事件，右侧是控制台、日志与页面事件说明。先看事件 A click：点「打卡 +1」，右侧积分加一、日志更新、徽章弹跳并响起点击音。事件 B doubleClick：先单击「双击试听」，出现「已触发双击 · 星光音」提示；再双击它，提示收起并播放星光音。事件 C：把鼠标悬停在「悬停我」上，右侧弹出说明卡；移开即收起，单击试听点击音。事件 D：按住「按住我」，按钮播放按压弹跳，松开时停止复位。事件 E：点「积分 +1」或「切换开关」，观察右侧积分与提示开关动态文本跳变；切换开关会翻转布尔变量，分支点亮「已开启」或「已关闭」徽章并播放不同音效。事件 F：点「等待并判断」，先写日志再等 800 毫秒，积分达到 3 就点亮通关提示并响成功音，否则显示「积分不足」并响提醒音。右上控制台可全屏、退出全屏、停止声音、打开官网、重置本页与重新开始；按 F、H、R、7、9、0 也有同样效果。点击空白画布会收起所有提示与结果并停止声音；离开本页时日志会记录 pageLeave。',
    goal: '掌握 click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp 六种节点事件与 pageEnter、pageLeave、keyDown、backgroundClick 四种页面事件，并认识十五种交互动作的配合方式与动态文本日志。',
    points: [
      '节点事件六种：click 单击、doubleClick 双击、hoverEnter 悬停进入、hoverLeave 悬停离开、pressDown 按下、pressUp 松开；同一按钮可同时挂多种事件。',
      '页面事件四种：pageEnter 进入页面（含 wait 延迟提示）、pageLeave 离开页面写入日志、keyDown 快捷键（F / H / R / 7 / 9 / 0）、backgroundClick 点击空白收起提示与结果并停止声音。',
      '十五种动作：gotoPage、show、hide、toggle、playAnimation、stopAnimation、setVariable（set / add / toggle）、playAudio、stopAudio、fullscreen、restart、resetPage、wait、branch、openUrl。',
      'log 与 score 使用动态文本绑定变量；branch 依据积分是否达到 3 与开关真假走向不同分支；控制台可体验 resetPage 重置节点与 restart 重启全课。',
    ],
    question: '事件 F 的「等待并判断」要连续点几次「打卡 +1」之后再点击，才会显示「通关达标 · 积分 ≥ 3」？',
    answer: '至少 3 次；积分达到 3 后点击，等待 800 毫秒后 branch 命中 gte 3 分支，显示通关徽章并播放成功音。',
    operation:
      '点「打卡 +1」累计积分并看徽章切换；单击再双击「双击试听」；悬停再移开「悬停我」；按住再松开「按住我」；点「积分 +1」与「切换开关」观察右侧动态文本；点「等待并判断」分别测试积分不足与达标；依次点控制台的「全屏」「退出全屏」「停止声音」「打开官网」「重置本页」「重新开始」（打开官网会新窗口跳转）；按 F / H / R / 7 / 9 / 0 验证快捷键；点击空白画布收起提示与结果并停止声音。',
    transition: '会配交互了，再让画面动起来：下一页是动画与转场馆，九个入场预设与十一种页面转场等你点开。',
    board: '交互动效口诀：点一下加积分，双击两下听星光；悬停进出显隐卡，按住松开有回弹；变量分支配等待，空白一收全清场。',
  });

  return p;
}

// ---------------------------------------------------------------- 09 展区 07 动画与转场馆
function buildAnimationPage(): Page {
  const p = page(
    'gal-animation',
    '展区 07 · 动画与转场馆',
    { type: 'gradient', color: C.bgDeep, color2: '#191340', angle: 150 },
    { type: 'wipe', duration: 760, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-an-glow', name: '动画馆环境光晕', x: 800, y: 64, width: 640, height: 300,
    fill: { type: 'solid', color: C.gold, opacity: 0.07 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-an-kicker', '展区 07 · 动画与转场馆 · 六个实验位，十一页转场');
  const num = pageNumber('gal-an-num', '09 / 30');
  const title = titleText('gal-an-title', '动画与转场馆：让节点动起来，让页面转起来');
  const lead = leadText('gal-an-lead', '左侧六个实验位演示入场、强调、循环与特色动画；右侧看转场构成与动画小测。', 880);
  const tip = headerTip('gal-an-tip', 'F 全屏 · 8 交互动效 · 0 速查表 · c 创作挑战 · H 提示');

  const tileBase = (suffix: string, tx: number, ty: number, titleText2: string, accent: string): SceneNode[] => [
    shape('roundRect', {
      id: `gal-an-${suffix}-bg`, name: `实验位 ${suffix.toUpperCase()} 底板`, x: tx, y: ty, width: 420, height: 180, radius: 18,
      fill: { type: 'solid', color: '#1E1846' }, stroke: { color: C.line, width: 1.5 }, shadow: softShadow,
    }),
    t({
      id: `gal-an-${suffix}-title`, name: `实验位标题 · ${suffix.toUpperCase()}`, x: tx + 16, y: ty + 8, width: 388, height: 24, text: titleText2,
      style: { fontSize: 14.5, fontWeight: 700, color: accent, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  const tileNote = (suffix: string, x: number, y: number, width: number, height: number, text: string, size = 13): TextNode => t({
    id: `gal-an-${suffix}-note`, name: `实验位说明 · ${suffix.toUpperCase()}`, x, y, width, height, text,
    style: { fontSize: size, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.45 },
  });
  const tileBtn = (
    id: string, name: string, label: string, x: number, y: number, width: number, icon: string, tone: BtnTone,
  ): ButtonNode => makeBtn({
    id, name, label, x, y, width, height: 38, icon, iconPosition: 'left', tone, fontSize: 14.5, radius: 10, paddingX: 10,
  });

  // ---------- 实验位 1：star 弹跳 / 脉冲
  const star = shape('star', {
    id: 'gal-an-star', name: '实验星形 · 弹跳与脉冲', x: 84, y: 104, width: 76, height: 76, sides: 5, innerRadius: 0.45,
    fill: { type: 'solid', color: C.gold }, shadow: softShadow,
  });
  animate(star, 'bounceIn', { duration: 880 });
  const clipBounce = animate(star, 'bounceIn', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 880, name: '弹跳演示' });
  const clipPulse = animate(star, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 520, name: '脉冲演示' });
  const t1Bounce = tileBtn('gal-an-t1-bounce', '实验位 1 弹跳按钮', '弹跳', 40, 190, 108, 'play', 'gold');
  interact(t1Bounce, 'click', [act.play('gal-an-star', clipBounce.id)]);
  pressFx(t1Bounce);
  const t1Pulse = tileBtn('gal-an-t1-pulse', '实验位 1 脉冲按钮', '脉冲', 158, 190, 108, 'zap', 'ghost');
  interact(t1Pulse, 'click', [act.play('gal-an-star', clipPulse.id)]);
  pressFx(t1Pulse);
  const t1Stop = tileBtn('gal-an-t1-stop', '实验位 1 停止按钮', '停止复位', 276, 190, 150, 'stop', 'ghost');
  interact(t1Stop, 'click', [act.stop('gal-an-star', undefined, true)]);
  pressFx(t1Stop);

  // ---------- 实验位 2：cloud 漂浮循环
  const cloud = icon({
    id: 'gal-an-cloud', name: '实验云朵 · 漂浮循环', x: 512, y: 104, width: 76, height: 76,
    icon: 'cloud', color: C.mint, strokeWidth: 2, background: { type: 'solid', color: '#223A4A' }, radius: 20,
  });
  const clipFloat = animate(cloud, 'float', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 2400, repeat: -1, name: '漂浮循环' });
  const t2Start = tileBtn('gal-an-t2-start', '实验位 2 开始漂浮按钮', '开始漂浮', 472, 190, 120, 'play', 'mint');
  interact(t2Start, 'click', [act.play('gal-an-cloud', clipFloat.id)]);
  pressFx(t2Start);
  const t2Stop = tileBtn('gal-an-t2-stop', '实验位 2 停止漂浮按钮', '停止漂浮', 602, 190, 120, 'stop', 'ghost');
  interact(t2Stop, 'click', [act.stop('gal-an-cloud', clipFloat.id, true)]);
  pressFx(t2Stop);

  // ---------- 实验位 3：text 打字机
  const typedText = t({
    id: 'gal-an-typed', name: '实验文字 · 打字机', x: 42, y: 300, width: 384, height: 46, text: '组件奇境欢迎你',
    style: { fontSize: 30, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(typedText, 'typewriter', { startMode: 'withPrev', delay: 200, duration: 1400 });
  const clipType = animate(typedText, 'typewriter', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 1500, name: '打字演示' });
  const t3Type = tileBtn('gal-an-t3-type', '实验位 3 逐字打出按钮', '逐字打出', 40, 386, 124, 'play', 'blue');
  interact(t3Type, 'click', [act.play('gal-an-typed', clipType.id), act.audio('gal-audio-click', false)]);
  pressFx(t3Type);
  const t3Reset = tileBtn('gal-an-t3-reset', '实验位 3 复位文字按钮', '复位文字', 174, 386, 124, 'refresh', 'ghost');
  interact(t3Reset, 'click', [act.stop('gal-an-typed', clipType.id, true)]);
  pressFx(t3Reset);

  // ---------- 实验位 4：refresh 旋转 / 闪烁
  const spinIcon = icon({
    id: 'gal-an-spinicon', name: '实验旋转图标', x: 512, y: 300, width: 76, height: 76,
    icon: 'refresh', color: C.purple, strokeWidth: 2, background: { type: 'solid', color: '#33286A' }, radius: 20,
  });
  const clipSpin = animate(spinIcon, 'spin', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 800, name: '旋转演示' });
  const clipFlash = animate(spinIcon, 'flash', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 600, name: '闪烁演示' });
  const t4Spin = tileBtn('gal-an-t4-spin', '实验位 4 旋转按钮', '旋转', 472, 386, 108, 'play', 'purple');
  interact(t4Spin, 'click', [act.play('gal-an-spinicon', clipSpin.id)]);
  pressFx(t4Spin);
  const t4Flash = tileBtn('gal-an-t4-flash', '实验位 4 闪烁按钮', '闪烁', 590, 386, 108, 'zap', 'ghost');
  interact(t4Flash, 'click', [act.play('gal-an-spinicon', clipFlash.id)]);
  pressFx(t4Flash);
  const t4Stop = tileBtn('gal-an-t4-stop', '实验位 4 停止按钮', '停止', 708, 386, 108, 'stop', 'ghost');
  interact(t4Stop, 'click', [act.stop('gal-an-spinicon', undefined, true)]);
  pressFx(t4Stop);

  // ---------- 实验位 5：counterUp 数字滚动
  const counterText = t({
    id: 'gal-an-counter', name: '实验数字 · 数字滚动', x: 42, y: 496, width: 260, height: 56, text: '21 类',
    counter: { from: 0, to: 21, decimals: 0, separator: false, prefix: '', suffix: ' 类' },
    style: { fontSize: 40, fontWeight: 800, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  animate(counterText, 'counterUp', { startMode: 'withPrev', delay: 400, duration: 1500 });
  const clipRoll = animate(counterText, 'counterUp', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 1600, name: '滚动演示' });
  const t5Roll = tileBtn('gal-an-t5-roll', '实验位 5 重新滚动按钮', '重新滚动', 40, 582, 124, 'play', 'gold');
  interact(t5Roll, 'click', [act.play('gal-an-counter', clipRoll.id), act.audio('gal-audio-click', false)]);
  pressFx(t5Roll);
  const t5Settle = tileBtn('gal-an-t5-settle', '实验位 5 立即到位按钮', '立即到位', 174, 582, 124, 'check', 'ghost');
  interact(t5Settle, 'click', [act.stop('gal-an-counter', clipRoll.id, true)]);
  pressFx(t5Settle);

  // ---------- 实验位 6：点击触发放大
  const diamond = shape('diamond', {
    id: 'gal-an-diamond', name: '实验菱形 · 点击放大', x: 512, y: 496, width: 76, height: 76,
    fill: { type: 'solid', color: C.orange }, shadow: softShadow,
  });
  animate(diamond, 'pop', { trigger: 'click', duration: 520 });
  const clipDiamond = animate(diamond, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 520, name: '放大演示' });
  const t6Pop = tileBtn('gal-an-t6-pop', '实验位 6 点我放大按钮', '点我放大', 472, 582, 124, 'play', 'mint');
  interact(t6Pop, 'click', [act.play('gal-an-diamond', clipDiamond.id), act.audio('gal-audio-click', false)]);
  pressFx(t6Pop);
  const t6Stop = tileBtn('gal-an-t6-stop', '实验位 6 停止复位按钮', '停止复位', 606, 582, 124, 'stop', 'ghost');
  interact(t6Stop, 'click', [act.stop('gal-an-diamond', undefined, true)]);
  pressFx(t6Stop);

  const stage = group([
    shape('roundRect', {
      id: 'gal-an-stage-bg', name: '动画实验台底板', x: 0, y: 0, width: 900, height: 664, radius: 24,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-an-stage-bar', name: '动画实验台色条', x: 0, y: 0, width: 6, height: 664, radius: 3,
      fill: { type: 'solid', color: C.gold },
    }),
    t({
      id: 'gal-an-stage-title', name: '动画实验台标题', x: 24, y: 16, width: 560, height: 30,
      text: '动画实验台 · 点击按钮触发手动片段',
      style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-an-stage-note', name: '动画实验台副标题', x: 590, y: 18, width: 286, height: 26,
      text: '入场预设 · 手动片段 · 循环往复',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    // 实验位 1
    ...tileBase('t1', 24, 64, '① 强调 · star 弹跳与脉冲', C.gold),
    star,
    tileNote('t1', 184, 110, 236, 64, '入场 bounceIn 回弹落定；强调 pulse 放大后回原状，可反复触发。'),
    t1Bounce, t1Pulse, t1Stop,
    // 实验位 2
    ...tileBase('t2', 456, 64, '② 循环 · cloud 漂浮与停止', C.mint),
    cloud,
    tileNote('t2', 616, 110, 236, 64, '循环预设 repeat 为 -1：漂浮可停可复位；pulseLoop 带 yoyo 往复呼吸。'),
    t2Start, t2Stop,
    // 实验位 3
    ...tileBase('t3', 24, 260, '③ 特色 · 打字机 text 逐字显现', C.blue),
    typedText,
    tileNote('t3', 42, 350, 384, 24, 'typewriter 按字符数算时长，适合台词与要点逐字显现。'),
    t3Type, t3Reset,
    // 实验位 4
    ...tileBase('t4', 456, 260, '④ 强调 · refresh 旋转与闪烁', C.purple),
    spinIcon,
    tileNote('t4', 616, 306, 236, 64, 'spin 顺时针转一圈；flash 透明度快速起伏两次。'),
    t4Spin, t4Flash, t4Stop,
    // 实验位 5
    ...tileBase('t5', 24, 456, '⑤ 特色 · 数字滚动 counterUp', C.orange),
    counterText,
    tileNote('t5', 302, 500, 126, 70, 'counter 从 0 滚到 21，后缀「 类」。', 12.5),
    t5Roll, t5Settle,
    // 实验位 6
    ...tileBase('t6', 456, 456, '⑥ 点击触发 · 菱形放大与复位', C.mintLight),
    diamond,
    tileNote('t6', 616, 502, 236, 64, '给节点挂 click 触发器片段，点击菱形也会弹性放大。'),
    t6Pop, t6Stop,
  ], { id: 'gal-an-stage', name: '动画实验台', x: 120, y: 216, width: 900, height: 664 });

  // ---------- 右侧：页面转场构成饼图 + 转场清单
  const darkBase: Partial<ChartOptions> = {
    palette: [C.gold, C.mint, C.blue, C.purple, C.orange],
    background: '#1E1846',
    radius: 20,
    padding: 14,
    titleColor: C.text,
    textColor: C.textMuted,
    axisColor: '#5A4F9A',
    gridColor: '#302862',
    showGrid: true,
    showAxis: true,
    showLegend: false,
    showValues: false,
    legendPosition: 'bottom',
    smooth: true,
    pointRadius: 4,
    barRadius: 6,
    fontSize: 12.5,
    titleSize: 18,
    valuePrefix: '',
    valueSuffix: '',
  };
  const pieChart = chart({
    id: 'gal-an-pie', name: '页面转场构成饼图', x: 1040, y: 216, width: 420, height: 240,
    chartType: 'pie', title: '页面转场构成（示例 · 11 页）',
    categories: ['滑动切换', '擦除显现', '翻转缩放', '淡入推入'],
    series: [{ name: '页数', values: [3, 3, 3, 2], color: '' }],
    options: { ...darkBase, showLegend: true, legendPosition: 'bottom', showValues: true },
    shadow: cardShadow,
  });

  const transHs = hotspot({
    id: 'gal-an-hs', name: '转场汇总热点', x: 18, y: 184, width: 44, height: 44,
    label: '转场汇总', color: C.gold, labelColor: C.ink, labelPosition: 'right', pulse: true, tipWidth: 340,
    tip: '本模板 11 页用了 11 种不同的页面转场：淡入、圆形、缩放、左滑、上滑、翻转、百叶、立方、擦除、下滑、推入。饼图按构图归为：滑动切换 3 页、擦除显现 3 页、翻转缩放 3 页、淡入推入 2 页。',
  });
  animate(transHs, 'pop', { trigger: 'click', duration: 320 });
  interact(transHs, 'doubleClick', [act.audio('gal-audio-click', false)]);
  const transitionsPanel = group([
    shape('roundRect', {
      id: 'gal-an-trans-bg', name: '转场清单底板', x: 0, y: 0, width: 324, height: 240, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-an-trans-bar', name: '转场清单色条', x: 0, y: 0, width: 6, height: 240, radius: 3,
      fill: { type: 'solid', color: C.purple },
    }),
    t({
      id: 'gal-an-trans-title', name: '转场清单标题', x: 18, y: 12, width: 288, height: 26,
      text: '转场清单 · 11 页 11 种',
      style: { fontSize: 16.5, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-an-trans-list', name: '转场清单列表', x: 18, y: 46, width: 288, height: 134,
      text: 'P1 淡入 fade · P2 圆形 circle\nP3 缩放 zoom · P4 左滑 slideLeft\nP5 上滑 slideUp · P6 翻转 flip\nP7 百叶 blinds · P8 立方 cube\nP9 擦除 wipe · P10 下滑 slideDown\nP11 推入 push',
      style: { fontSize: 13, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.7, letterSpacing: 0.2 },
    }),
    transHs,
    t({
      id: 'gal-an-trans-hint', name: '转场清单提示', x: 176, y: 186, width: 132, height: 44,
      text: '点击热点查看 11 种转场分布说明。',
      style: { fontSize: 12, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.5 },
    }),
  ], { id: 'gal-an-transitions', name: '转场清单面板', x: 1476, y: 216, width: 324, height: 240 });

  // ---------- 右下：动画小测
  const quizNode = quiz({
    id: 'gal-an-quiz', name: '动画预设选择题', x: 1040, y: 472, width: 760, height: 408,
    prefix: '', question: '哪个动画预设会让元素持续上下漂浮？',
    options: [
      { id: 'gal-an-quiz-opt1', text: 'bounceIn · 弹跳进入', correct: false },
      { id: 'gal-an-quiz-opt2', text: 'float · 漂浮', correct: true },
      { id: 'gal-an-quiz-opt3', text: 'spin · 旋转一圈', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: 'float 属于循环类预设，repeat 为 -1，元素会持续上下漂浮；bounceIn 只播一次入场回弹，spin 顺时针转一圈就停。',
    correctText: '回答正确！持续漂浮靠 float 循环预设。', wrongText: '再想想：提示是「漂浮」两个字。',
    variableName: 'gal_anim_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 18, questionSize: 24, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const nav = navBar(
    'gal-an',
    '快捷键：F 全屏 · 8 交互动效 · 0 速查表 · c 创作挑战 · H 提示',
    '展区 07 · 动画与转场馆',
    'gal-an-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, tip,
    stage, pieChart, transitionsPanel, quizNode, ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(stage, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 500 });
  animate(pieChart, 'chartReveal', { duration: 900 });
  animate(transitionsPanel, 'riseIn', { duration: 500 });
  animate(quizNode, 'riseIn', { duration: 500 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [act.setVar('gal_anim_quiz', '0'), act.wait(700), act.show('gal-an-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-an-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-motion')], { key: '8' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'keyDown', [act.goto('gal-challenge')], { key: 'c' });
  interact(p, 'backgroundClick', [act.hide('gal-an-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script:
      '这一站是动画与转场馆。左侧动画实验台有六个实验位。实验位 1 是一颗星形：页面进入时它会弹跳入场；点「弹跳」可手动重播落下回弹，点「脉冲」放大再回原状，点「停止复位」清空手动片段。实验位 2 的云端图标演示循环动画：点「开始漂浮」它会持续上下浮动，点「停止漂浮」立刻复位。实验位 3 是打字机文字「组件奇境欢迎你」：入场时逐字打出，点「逐字打出」可重播，点「复位文字」停止。实验位 4 是旋转与闪烁：点「旋转」图标顺时针转一圈，点「闪烁」透明度快速起伏两次。实验位 5 是数字滚动：文字从 0 滚到 21 类，点「重新滚动」再滚一次，点「立即到位」直接落到终值。实验位 6 是点击触发：点菱形本身或「点我放大」都会弹性放大，「停止复位」还原。右上饼图把 11 页转场构图归为四类：滑动切换 3、擦除显现 3、翻转缩放 3、淡入推入 2；旁边转场清单列出每一页使用的转场，点击「转场汇总」热点可看完整说明。最后完成右下小测：持续漂浮要选 float。',
    goal: '区分入场、强调、循环、特色与点击触发五类动画预设，会手动播放、停止复位片段，并理解页面转场的构图分类与动画参数的对应关系。',
    points: [
      '入场预设进入页面自动播放（如 bounceIn、typewriter、counterUp、chartReveal）；强调预设（pulse、spin、flash、pop）适合点击或手动触发；循环预设（float、pulseLoop 等）repeat 为 -1，后者 yoyo 往复；封面菱形即用 pulseLoop 呼吸，需要手动停止。',
      '手动片段通过 playAnimation 播放、stopAnimation 停止；clipId 留空可停止该节点全部手动片段并复位。',
      '页面转场共 11 页 11 种：淡入、圆形、缩放、左滑、上滑、翻转、百叶、立方、擦除、下滑、推入；按构图分为滑动切换 3、擦除显现 3、翻转缩放 3、淡入推入 2。',
      '数字滚动需开启 counter 配置并配合 counterUp 预设；打字机适合台词与要点，时长按字符数自动计算。',
    ],
    question: '实验位 2 的云端图标为什么能持续漂浮而不停？如果要让它停下来该执行什么动作？',
    answer: '因为 float 属于循环预设，repeat 为 -1，手动片段会无限循环；调用 stopAnimation（本页「停止漂浮」按钮）并重置即可停下并复位。',
    operation:
      '依次点击实验位按钮：弹跳、脉冲、停止复位；开始漂浮、停止漂浮；逐字打出、复位文字；旋转、闪烁、停止；重新滚动、立即到位；点菱形本身与「点我放大」「停止复位」；点击「转场汇总」热点并双击试听点击音；在右下小测选择「float · 漂浮」；按 8 / 0 / c 键跳转，按 H 开关提示，点击空白收起提示并停止声音。',
    transition: '动画玩明白了，下一页把所有知识点收进三张速查表，用四道小题查漏补缺。',
    board: '动画口诀：入场自动播，强调点一下，循环记得停，特色按字数；转场十一页，四类构图法。',
  });

  return p;
}

// ---------------------------------------------------------------- 10 展区 08 组件速查表
function buildCheatsheetPage(): Page {
  const p = page(
    'gal-cheatsheet',
    '展区 08 · 组件速查表',
    { type: 'gradient', color: C.bgDeep, color2: '#17143C', angle: 150 },
    { type: 'slideDown', duration: 700, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-sh-glow', name: '速查表环境光晕', x: 1300, y: 620, width: 500, height: 360,
    fill: { type: 'solid', color: C.gold, opacity: 0.06 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-sh-kicker', '展区 08 · 组件速查表 · 21 类节点一表打尽');
  const num = pageNumber('gal-sh-num', '10 / 30');
  const title = titleText('gal-sh-title', '组件速查表：把 21 类节点装进一张表');
  const lead = leadText('gal-sh-lead', '三张表速览 21 类节点的适用场景，再用填空、配对、排序与单选各过一遍，检验今天的收获。', 900);
  const stateDyn = t({
    id: 'gal-sh-state-dyn', name: '动态文本 · 四题作答状态', x: 1040, y: 168, width: 520, height: 32,
    text: '答题状态：填空 {{gal_sheet_fill}} · 配对 {{gal_sheet_match}} · 排序 {{gal_sheet_sort}} · 小测 {{gal_sheet_quiz}}',
    style: { fontSize: 15.5, fontWeight: 700, color: C.mint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tip = headerTip('gal-sh-tip', 'F 全屏 · 3 文本馆 · 8 交互动效 · 9 动画 · c 挑战 · H 提示');

  const resetBtn = makeBtn({
    id: 'gal-sh-reset', name: '重置本页题目按钮', label: '重置本页题目', x: 1580, y: 156, width: 220, height: 44,
    icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 14,
  });
  interact(resetBtn, 'click', [
    act.setVar('gal_sheet_fill', '0'),
    act.setVar('gal_sheet_match', '0'),
    act.setVar('gal_sheet_sort', '0'),
    act.setVar('gal_sheet_quiz', '0'),
    act.resetPage(),
  ]);
  pressFx(resetBtn);

  const makeLabel = (id: string, text: string, x: number, color: string): TextNode => t({
    id, name: `速查表分组标题 · ${text}`, x, y: 216, width: 552, height: 24, text,
    style: { fontSize: 17, fontWeight: 700, color, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const labels: TextNode[] = [
    makeLabel('gal-sh-label-1', '01–07 · 展示与数据类（7 类）', 120, C.gold),
    makeLabel('gal-sh-label-2', '08–14 · 交互与容器类（7 类）', 684, C.mint),
    makeLabel('gal-sh-label-3', '15–21 · 题型与媒体类（7 类）', 1248, C.blue),
  ];

  const cheatTable = (id: string, name: string, x: number, rows: string[][]): SceneNode => table({
    id, name, x, y: 244, width: 552, height: 212,
    columns: ['#', '节点名', '适用场景'],
    rows,
    columnWeights: [0.35, 1.2, 2.6],
    style: {
      headerBg: '#2A2158', headerColor: C.goldLight, rowBg: C.panel2, altRowBg: '#1E1844',
      borderColor: C.lineSoft, borderWidth: 1, textColor: C.textSoft, fontSize: 13, headerFontSize: 13,
      paddingX: 8, rowHeight: 26, headerHeight: 28, radius: 14, align: 'left',
    },
  });
  const table1 = cheatTable('gal-sh-table-1', '速查表一 · 展示与数据类', 120, [
    ['01', '文本 text', '标题、正文、标签与动态文本'],
    ['02', '形状 shape', '卡片底板、装饰、流程连线与标注'],
    ['03', '图片 image', '内嵌 SVG 插图与照片，需填 alt'],
    ['04', '图标 icon', '功能标识与装饰符号，可加底色'],
    ['05', '按钮 button', '跳转、动作触发、悬停与按压反馈'],
    ['06', '图表 chart', '柱状、折线、面积、饼、环、散点、雷达、条形'],
    ['07', '表格 table', '字段规整的多行数据速查'],
  ]);
  const table2 = cheatTable('gal-sh-table-2', '速查表二 · 交互与容器类', 684, [
    ['08', '进度条 progress', '百分比、完成度与引用检查'],
    ['09', '热点 hotspot', '图片标注、细节提示与跳转引导'],
    ['10', '翻转卡 flipCard', '正面提问、背面给答案的卡片'],
    ['11', '标签页 tabs', '并列内容、方案对比与分步说明'],
    ['12', '计时器 timer', '倒计时、秒表与限时练习'],
    ['13', '特效 effect', '彩带、星光、雪花、气泡与萤火'],
    ['14', '分组 group', '嵌套收纳与子节点统一控制'],
  ]);
  const table3 = cheatTable('gal-sh-table-3', '速查表三 · 题型与媒体类', 1248, [
    ['15', '步骤条 stepper', '多步流程、路线打卡与进度指示'],
    ['16', '滑块 slider', '连续数值调节与分支输入'],
    ['17', '代码块 codeBlock', '配置、示例片段与高亮行展示'],
    ['18', '填空题 fillBlank', '关键词补全与即时判分'],
    ['19', '拖拽排序 sortable', '步骤排序与顺序判断'],
    ['20', '连线配对 matching', '左右两列一一对应连接'],
    ['21', '选择题 quizChoice', '单选或多选快速检测'],
  ]);
  interact(table1, 'doubleClick', [act.audio('gal-audio-click', false)]);
  interact(table2, 'doubleClick', [act.audio('gal-audio-click', false)]);
  interact(table3, 'doubleClick', [act.audio('gal-audio-click', false)]);

  // ---------- 下方四道巩固题
  const fillNode = fillBlank({
    id: 'gal-sh-fill', name: '速查表填空题', x: 120, y: 468, width: 360, height: 412,
    prefix: '', question: '填空：动态文本用____包住变量。',
    blanks: [
      { id: 'gal-sh-fill-b1', label: '第 1 空 · 包裹符号', placeholder: '输入符号', answers: ['双大括号', '花括号', '双花括号', '大括号'], width: 150 },
    ],
    explanation: '动态文本用双大括号把变量名包在中间，变量必须先在项目里定义；不存在的变量按空串处理。',
    correctText: '答对了！动态文本靠双大括号。', wrongText: '再想想：包裹变量用的是双大括号。',
    variableName: 'gal_sheet_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });

  const matchingNode = matching({
    id: 'gal-sh-match', name: '速查表连线配对题', x: 496, y: 468, width: 420, height: 412,
    prompt: '配对：组件与它的拿手好戏', leftTitle: '组件', rightTitle: '拿手好戏',
    pairs: [
      { id: 'gal-sh-match-1', left: '滑块 slider', right: '调节连续数值' },
      { id: 'gal-sh-match-2', left: '步骤条 stepper', right: '展示多步流程' },
      { id: 'gal-sh-match-3', left: '填空题 fillBlank', right: '补全关键词' },
      { id: 'gal-sh-match-4', left: '标签页 tabs', right: '并列内容切换' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'gal_sheet_match',
    explanation: '滑块调数值、步骤条看流程、填空题补词、标签页切并列，各司其职。',
    correctText: '组件搭档全对！', wrongText: '还有配错，想想每个组件的拿手好戏。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      activeColor: '#2A3F55', correctColor: C.green, wrongColor: C.red, accent: C.mint, fontSize: 16, radius: 20,
    },
  });

  const sortableNode = sortable({
    id: 'gal-sh-sort', name: '速查表创作流程排序题', x: 932, y: 468, width: 420, height: 412,
    prompt: '拖拽排序：把创作流程排成正确顺序',
    items: [
      { id: 'gal-sh-sort-1', text: '定主题 · 搭结构' },
      { id: 'gal-sh-sort-2', text: '放内容 · 填文字' },
      { id: 'gal-sh-sort-3', text: '配组件 · 加互动' },
      { id: 'gal-sh-sort-4', text: '测流程 · 导出分享' },
    ],
    correctOrder: ['gal-sh-sort-1', 'gal-sh-sort-2', 'gal-sh-sort-3', 'gal-sh-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'gal_sheet_sort',
    explanation: '先定主题结构，再放内容，接着配组件与互动，最后测试并导出分享。',
    correctText: '顺序正确，创作流程一气呵成！', wrongText: '顺序不对：先搭结构再填内容，互动靠后，测试收尾。',
    style: {
      promptColor: C.text, itemBg: '#2A2158', itemBorder: C.line, itemTextColor: C.text,
      activeBg: '#3A2F7A', activeBorder: C.gold, correctColor: C.green, wrongColor: C.red,
      accent: C.gold, fontSize: 16, radius: 14,
    },
  });

  const quizNode = quiz({
    id: 'gal-sh-quiz', name: '速查表综合小测', x: 1368, y: 468, width: 432, height: 412,
    prefix: '', question: '速查小测：哪个节点用来连线配对？',
    options: [
      { id: 'gal-sh-quiz-opt1', text: 'matching 连线配对', correct: true },
      { id: 'gal-sh-quiz-opt2', text: 'sortable 拖拽排序', correct: false },
      { id: 'gal-sh-quiz-opt3', text: 'stepper 步骤条', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: 'matching 负责左右两列连线配对；sortable 拖拽排序，stepper 展示多步流程，tabs 切换并列内容。',
    correctText: '回答正确！连线配对就是 matching。', wrongText: '再想想：关键词是「连线」两个字。',
    variableName: 'gal_sheet_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const nav = navBar(
    'gal-sh',
    '快捷键：F 全屏 · 3 文本馆 · 8 交互动效 · 9 动画转场 · c 创作挑战 · H 提示',
    '展区 08 · 组件速查表',
    'gal-sh-tip',
  );

  add(
    p,
    glow, kick, num, title, lead, stateDyn, tip, resetBtn,
    ...labels, table1, table2, table3,
    fillNode, matchingNode, sortableNode, quizNode,
    ...nav.nodes,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(stateDyn, 'fadeIn');
  animate(resetBtn, 'riseIn', { duration: 440 });
  labels.forEach((node) => animate(node, 'fadeIn', { duration: 360 }));
  animate(table1, 'riseIn', { duration: 480 });
  animate(table2, 'riseIn', { duration: 480 });
  animate(table3, 'riseIn', { duration: 480 });
  animate(fillNode, 'riseIn', { duration: 480 });
  animate(matchingNode, 'riseIn', { duration: 480 });
  animate(sortableNode, 'riseIn', { duration: 480 });
  animate(quizNode, 'riseIn', { duration: 480 });
  animate(nav.prev, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(nav.next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(nav.hint, 'fadeIn', { duration: 360 });
  animate(nav.footerLeft, 'fadeIn');
  animate(nav.footerRight, 'fadeIn');

  interact(p, 'pageEnter', [
    act.setVar('gal_sheet_fill', '0'),
    act.setVar('gal_sheet_match', '0'),
    act.setVar('gal_sheet_sort', '0'),
    act.setVar('gal_sheet_quiz', '0'),
    act.wait(700),
    act.show('gal-sh-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-sh-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-text-shape')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-motion')], { key: '8' });
  interact(p, 'keyDown', [act.goto('gal-animation')], { key: '9' });
  interact(p, 'keyDown', [act.goto('gal-challenge')], { key: 'c' });
  interact(p, 'backgroundClick', [act.hide('gal-sh-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 3,
    script:
      '最后一站知识密度最高：组件速查表。三张表把 21 类节点按用途分成三组：01 到 07 是展示与数据类（文本、形状、图片、图标、按钮、图表、表格），08 到 14 是交互与容器类（进度条、热点、翻转卡、标签页、计时器、特效、分组），15 到 21 是题型与媒体类（步骤条、滑块、代码块、填空题、拖拽排序、连线配对、选择题）。表格下方有四道巩固题，右上角动态文本会实时显示四道题的作答变量：先做填空题，输入「双大括号」提交；再把滑块、步骤条、填空题、标签页与它们各自的拿手好戏正确配对；接着拖拽排序，把创作流程排成定主题搭结构、放内容填文字、配组件加互动、测流程导出分享；最后做速查小测，连线配对对应 matching。全部做完后可以点「重置本页题目」重新来一遍，右上角还会显示你的答题状态。',
    goal: '把 21 类节点按用途系统归类并记住各自的适用场景，通过填空、连线配对、拖拽排序与单选四道巩固题完成一次全课查漏补缺。',
    points: [
      '三组速查表：展示与数据类 7 种（文本、形状、图片、图标、按钮、图表、表格）；交互与容器类 7 种（进度条、热点、翻转卡、标签页、计时器、特效、分组）；题型与媒体类 7 种（步骤条、滑块、代码块、填空题、拖拽排序、连线配对、选择题）。',
      '填空题答案「双大括号」：动态文本用双大括号包住变量名，变量必须先定义；不存在的变量会按空串处理。',
      '配对题：滑块调数值、步骤条看流程、填空题补关键词、标签页切换并列内容；排序题：定主题结构 → 放内容 → 配组件互动 → 测试导出。',
      '四道题分别写入 gal_sheet_fill、gal_sheet_match、gal_sheet_sort、gal_sheet_quiz 四个变量并实时显示在右上角；「重置本页题目」会清零变量并重置页面节点。',
    ],
    question: '请说出三类各举两个节点名称；再回答：如果希望「一次只展示一个并列模块」，应该选哪个节点？',
    answer: '展示与数据类如文本、图表；交互与容器类如翻转卡、分组；题型与媒体类如滑块、填空题。并列模块切换选标签页 tabs。',
    operation:
      '双击三张速查表可试听点击音；填空题输入「双大括号」并提交；连线配对四组题型与拿手好戏；拖拽排序调整四张流程卡并检查；小测选择 matching；观察右上角「答题状态」动态文本的四个变量变化；点击「重置本页题目」清空并复位；按 3 / 8 / 9 / c 键跳转，按 H 开关提示，点击空白收起提示并停止声音。',
    transition: '知识装进兜里了，最后一站是创作挑战：投一票、点亮通关徽章、领取彩带，把今天的体验变成你的作品。',
    board: '速查口诀：展示七类打地基，交互七类加活力，题型七类练手脑；三张表里寻答案，四道题后见真章。',
  });

  return p;
}

// ---------------------------------------------------------------- 11 展区 09 创作挑战与总结
function buildChallengePage(): Page {
  const p = page(
    'gal-challenge',
    '展区 09 · 创作挑战与总结',
    { type: 'gradient', color: C.bgDeep, color2: '#21164A', angle: 140 },
    { type: 'push', duration: 720, easing: 'easeInOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'gal-cl-glow', name: '挑战馆环境光晕', x: 1280, y: 64, width: 520, height: 300,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 }, filters: { blur: 24 },
  });
  const kick = kicker('gal-cl-kicker', '展区 09 · 创作挑战与总结 · 把体验变成你的作品');
  const num = pageNumber('gal-cl-num', '30 / 30');
  const title = titleText('gal-cl-title', '创作挑战：把今天的体验变成你的作品');
  const lead = leadText('gal-cl-lead', '先投一票选出人气展区，再通关填空与徽章，用彩带庆祝；带走四句小结，随时重新逛展。', 1000);
  const welcome = t({
    id: 'gal-cl-welcome', name: '动态文本 · 打卡欢迎语（初始隐藏）', x: 1320, y: 168, width: 480, height: 32,
    text: '欢迎回来！导览已打卡 · 当前积分 {{gal_score}} 分',
    visible: false,
    style: { fontSize: 17, fontWeight: 700, color: C.goldLight, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tip = headerTip('gal-cl-tip', 'F 全屏 · v 封面 · g 导览 · 0 速查表 · H 提示');

  // ---------- 左上：人气投票
  const voteNode = quiz({
    id: 'gal-cl-vote', name: '人气展区投票题', x: 120, y: 216, width: 820, height: 506,
    prefix: '人气投票 · 示例', question: '人气投票：你最喜欢哪个展区？（示例推荐：互动题型馆）',
    options: [
      { id: 'gal-cl-vote-opt1', text: '展区 01 · 文本与形状', correct: false },
      { id: 'gal-cl-vote-opt2', text: '展区 02 · 图表家族', correct: false },
      { id: 'gal-cl-vote-opt3', text: '展区 03 · 互动题型馆（推荐）', correct: true },
      { id: 'gal-cl-vote-opt4', text: '展区 06 · 交互动效馆', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '示例把互动题型馆设为推荐选项：七类题型最耐玩；无论选哪个展区，变量都会记录你的选择结果（correct / wrong）。',
    correctText: '投票成功！互动题型馆入选本次推荐展区。', wrongText: '已记录你的选择，也欢迎去互动题型馆亲自体验。',
    variableName: 'gal_vote',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 20, questionSize: 26, radius: 22,
    },
  });
  interact(voteNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  // ---------- 左下：通关徽章（toggle + branch）
  const badgeToggle = makeBtn({
    id: 'gal-cl-badge-toggle', name: '切换徽章按钮', label: '切换徽章', x: 510, y: 22, width: 140, height: 44,
    icon: 'star', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 12, paddingX: 10,
  });
  interact(badgeToggle, 'click', [act.toggleVar('gal_badge')]);
  pressFx(badgeToggle);
  const badgeCheck = makeBtn({
    id: 'gal-cl-badge-check', name: '检查徽章状态按钮', label: '检查状态', x: 662, y: 22, width: 138, height: 44,
    icon: 'check', iconPosition: 'left', tone: 'mint', fontSize: 16, radius: 12, paddingX: 10,
  });
  interact(badgeCheck, 'click', [
    act.branch(
      when('gal_badge', 'truthy'),
      [act.show('gal-cl-badge-on', 'pop'), act.hide('gal-cl-badge-off', 'fade'), act.audio('gal-audio-success', false)],
      [act.show('gal-cl-badge-off', 'rise'), act.hide('gal-cl-badge-on', 'fade'), act.audio('gal-audio-alert', false)],
    ),
  ]);
  pressFx(badgeCheck);
  const badgeOn = badgeText('gal-cl-badge-on', '通关徽章 · 已点亮（初始隐藏）', 510, 78, 140, 42, '已点亮', '#2E5B4B', C.mintLight, 16);
  const badgeOff = badgeText('gal-cl-badge-off', '通关徽章 · 未点亮（初始隐藏）', 662, 78, 138, 42, '未点亮', '#4A2C3A', C.orangeSoft, 16);
  const badgePanel = group([
    shape('roundRect', {
      id: 'gal-cl-badge-bg', name: '徽章面板底板', x: 0, y: 0, width: 820, height: 142, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-cl-badge-bar', name: '徽章面板色条', x: 0, y: 0, width: 6, height: 142, radius: 3,
      fill: { type: 'solid', color: C.mint },
    }),
    t({
      id: 'gal-cl-badge-title', name: '徽章面板标题', x: 22, y: 12, width: 470, height: 28,
      text: '通关徽章 · setVariable(toggle) + branch',
      style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-cl-badge-desc', name: '徽章面板说明', x: 22, y: 44, width: 470, height: 44,
      text: '点「切换徽章」翻转布尔变量 gal_badge，再点「检查状态」用 branch 判断真假：真则点亮并响成功音，假则显示未点亮并响提醒音。',
      style: { fontSize: 14, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.45 },
    }),
    badgeToggle, badgeCheck, badgeOn, badgeOff,
  ], { id: 'gal-cl-badge', name: '通关徽章面板', x: 120, y: 738, width: 820, height: 142 });

  // ---------- 中上：通关挑战填空
  const fillNode = fillBlank({
    id: 'gal-cl-challenge', name: '通关挑战填空题', x: 960, y: 216, width: 400, height: 412,
    prefix: '通关挑战 · 填空题', question: '挑战：本模板共展示____类节点，其中图表共有____种类型。',
    blanks: [
      { id: 'gal-cl-blank1', label: '第 1 空 · 节点类数', placeholder: '填数字', answers: ['21', '二十一', '21 类', '21类'], width: 100 },
      { id: 'gal-cl-blank2', label: '第 2 空 · 图表种数', placeholder: '填数字', answers: ['8', '八', '8 种', '8种'], width: 100 },
    ],
    explanation: '全模板共覆盖 21 类节点；图表共有 8 种：柱状、条形、折线、面积、饼图、环形、散点、雷达。',
    correctText: '两空全对，通关成功！', wrongText: '再想想：节点类数与图表种数都在封面数据条上。',
    variableName: 'gal_challenge',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });

  // ---------- 中下：彩带庆祝
  const confettiBtn = makeBtn({
    id: 'gal-cl-confetti-btn', name: '彩带按钮', label: '彩带', x: 22, y: 104, width: 112, height: 46,
    icon: 'sparkles', iconPosition: 'left', tone: 'gold', fontSize: 16, radius: 12, paddingX: 10,
  });
  interact(confettiBtn, 'click', [act.show('gal-cl-confetti', 'none'), act.audio('gal-audio-sparkle', false)]);
  pressFx(confettiBtn);
  const sparkleBtn = makeBtn({
    id: 'gal-cl-sparkle-btn', name: '星光音按钮', label: '星光音', x: 144, y: 104, width: 120, height: 46,
    icon: 'music', iconPosition: 'left', tone: 'purple', fontSize: 16, radius: 12, paddingX: 10,
  });
  interact(sparkleBtn, 'click', [act.audio('gal-audio-sparkle', false)]);
  interact(sparkleBtn, 'doubleClick', [act.audio('gal-audio-chime', false)]);
  pressFx(sparkleBtn);
  const stopBtn = makeBtn({
    id: 'gal-cl-stop-btn', name: '停止声音按钮', label: '停止', x: 274, y: 104, width: 104, height: 46,
    icon: 'stop', iconPosition: 'left', tone: 'ghost', fontSize: 16, radius: 12, paddingX: 10,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  pressFx(stopBtn);
  const celebratePanel = group([
    shape('roundRect', {
      id: 'gal-cl-celebrate-bg', name: '庆祝面板底板', x: 0, y: 0, width: 400, height: 236, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-cl-celebrate-bar', name: '庆祝面板色条', x: 0, y: 0, width: 6, height: 236, radius: 3,
      fill: { type: 'solid', color: C.orange },
    }),
    t({
      id: 'gal-cl-celebrate-title', name: '庆祝面板标题', x: 22, y: 12, width: 356, height: 26,
      text: '通关庆祝 · effect 彩带',
      style: { fontSize: 16.5, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-cl-celebrate-desc', name: '庆祝面板说明', x: 22, y: 42, width: 356, height: 44,
      text: '点「彩带」重新撒花并响星光音；「星光音」单击试听、双击切换双音铃；「停止」立刻静音。',
      style: { fontSize: 13.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.48 },
    }),
    confettiBtn, sparkleBtn, stopBtn,
    t({
      id: 'gal-cl-celebrate-note', name: '庆祝面板补充', x: 22, y: 160, width: 356, height: 62,
      text: '彩带在进入本页时自动播放一次；effect 节点支持 confetti、sparkles、snow、bubbles、fireflies 五种粒子。',
      style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.48 },
    }),
  ], { id: 'gal-cl-celebrate', name: '通关庆祝面板', x: 960, y: 644, width: 400, height: 236 });

  // ---------- 右上：逛展小结
  const summaryPanel = group([
    shape('roundRect', {
      id: 'gal-cl-summary-bg', name: '小结面板底板', x: 0, y: 0, width: 420, height: 330, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-cl-summary-bar', name: '小结面板色条', x: 0, y: 0, width: 6, height: 330, radius: 3,
      fill: { type: 'solid', color: C.gold },
    }),
    t({
      id: 'gal-cl-summary-title', name: '小结面板标题', x: 22, y: 14, width: 376, height: 28,
      text: '逛展小结 · 带走四句话',
      style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-cl-summary-1', name: '小结 · 节点是积木', x: 22, y: 52, width: 376, height: 55,
      text: '① 节点是积木：21 类节点覆盖展示、数据、交互、题型与媒体。',
      style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 },
    }),
    t({
      id: 'gal-cl-summary-2', name: '小结 · 交互是胶水', x: 22, y: 108, width: 376, height: 55,
      text: '② 交互是胶水：6 种节点事件、4 种页面事件与 15 种动作。',
      style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 },
    }),
    t({
      id: 'gal-cl-summary-3', name: '小结 · 动画讲节奏', x: 22, y: 164, width: 376, height: 55,
      text: '③ 动画讲节奏：入场、强调、循环、特色与页面转场各司其职。',
      style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 },
    }),
    t({
      id: 'gal-cl-summary-4', name: '小结 · 数据会说话', x: 22, y: 220, width: 376, height: 55,
      text: '④ 数据会说话：变量驱动动态文本、分支判断与题型反馈。',
      style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 },
    }),
    t({
      id: 'gal-cl-summary-note', name: '小结面板补充', x: 22, y: 284, width: 376, height: 28,
      text: '把模板另存为副本，替换示例数据就是你的作品。',
      style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'gal-cl-summary', name: '逛展小结面板', x: 1380, y: 216, width: 420, height: 330 });

  // ---------- 右下：继续逛展的四种方式
  const restartBtn = makeBtn({
    id: 'gal-cl-restart', name: '重新逛展按钮', label: '重新逛展（重置全部）', x: 22, y: 76, width: 376, height: 50,
    icon: 'refresh', iconPosition: 'left', tone: 'gold', fontSize: 17, radius: 14,
  });
  interact(restartBtn, 'click', [act.restart()]);
  pressFx(restartBtn);
  const homeBtn = makeBtn({
    id: 'gal-cl-home', name: '回到封面按钮', label: '回到封面', x: 22, y: 134, width: 376, height: 50,
    icon: 'home', iconPosition: 'left', tone: 'ghost', fontSize: 17, radius: 14,
  });
  interact(homeBtn, 'click', [act.first()]);
  interact(homeBtn, 'doubleClick', [act.audio('gal-audio-chime', false)]);
  pressFx(homeBtn);
  const sheetBtn = makeBtn({
    id: 'gal-cl-sheet', name: '回到组件速查表按钮', label: '回到组件速查表', x: 22, y: 192, width: 376, height: 50,
    icon: 'list', iconPosition: 'left', tone: 'ghost', fontSize: 17, radius: 14,
  });
  interact(sheetBtn, 'click', [act.goto('gal-cheatsheet')]);
  pressFx(sheetBtn);
  const fullscreenBtn = makeBtn({
    id: 'gal-cl-fullscreen', name: '全屏演示按钮', label: '全屏演示', x: 22, y: 250, width: 376, height: 50,
    icon: 'monitor', iconPosition: 'left', tone: 'blue', fontSize: 17, radius: 14,
  });
  interact(fullscreenBtn, 'click', [act.fullscreen(false)]);
  interact(fullscreenBtn, 'doubleClick', [act.audio('gal-audio-success', false)]);
  pressFx(fullscreenBtn);
  const actionsPanel = group([
    shape('roundRect', {
      id: 'gal-cl-actions-bg', name: '继续逛展底板', x: 0, y: 0, width: 420, height: 318, radius: 20,
      fill: cardFill, stroke: cardStroke, shadow: cardShadow,
    }),
    shape('rect', {
      id: 'gal-cl-actions-bar', name: '继续逛展色条', x: 0, y: 0, width: 6, height: 318, radius: 3,
      fill: { type: 'solid', color: C.purple },
    }),
    t({
      id: 'gal-cl-actions-title', name: '继续逛展标题', x: 22, y: 14, width: 376, height: 28,
      text: '继续逛展的四种方式',
      style: { fontSize: 17, fontWeight: 700, color: C.purple, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'gal-cl-actions-desc', name: '继续逛展说明', x: 22, y: 42, width: 376, height: 22,
      text: '重新逛展、回到封面、速查表与全屏演示',
      style: { fontSize: 12.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    restartBtn, homeBtn, sheetBtn, fullscreenBtn,
  ], { id: 'gal-cl-actions', name: '继续逛展面板', x: 1380, y: 562, width: 420, height: 318 });

  // ---------- 全屏彩带粒子（进入页面自动播放一次，可按「彩带」重播）
  const confetti = effect({
    id: 'gal-cl-confetti', name: '通关彩带粒子特效', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti',
    colors: [C.gold, C.goldLight, C.mint, C.blue, C.orange, C.purple, '#FFFFFF'],
    count: 46, speed: 0.9, size: 0.95, loop: false, autoPlay: true,
  });

  const footerHint = t({
    id: 'gal-cl-footer-hint', name: '结束页快捷键提示', x: 310, y: 916, width: 1300, height: 32,
    text: '逛展到此结束 · 点击「重新逛展」从头再来 · v 封面 · g 导览 · 0 速查表 · H 提示 · 点击空白收起提示并停止声音',
    style: { fontSize: 17, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footerLeft = t({
    id: 'gal-cl-footer-l', name: '页脚左侧', x: 120, y: 986, width: 1000, height: 28,
    text: '组件奇境 · 21 类节点与交互动效体验馆 · 展区 09 · 创作挑战与总结',
    style: { fontSize: 15.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footerRight = t({
    id: 'gal-cl-footer-r', name: '页脚右侧', x: 1100, y: 986, width: 700, height: 28,
    text: '共 30 页 · 约 73 分钟 · 感谢逛展',
    style: { fontSize: 15.5, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  add(
    p,
    glow, kick, num, title, lead, welcome, tip,
    voteNode, badgePanel, fillNode, celebratePanel, summaryPanel, actionsPanel,
    confetti, footerHint, footerLeft, footerRight,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 560 });
  animate(lead, 'fadeIn');
  animate(voteNode, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 520 });
  animate(badgePanel, 'riseIn', { duration: 480 });
  animate(fillNode, 'riseIn', { duration: 500 });
  animate(celebratePanel, 'riseIn', { duration: 500 });
  animate(summaryPanel, 'riseIn', { duration: 500 });
  animate(actionsPanel, 'riseIn', { duration: 500 });
  animate(footerHint, 'fadeIn', { duration: 360 });
  animate(footerLeft, 'fadeIn');
  animate(footerRight, 'fadeIn');

  interact(p, 'pageEnter', [
    act.setVar('gal_badge', 'false'),
    act.branch(
      when('gal_visited', 'eq', '已打卡'),
      [act.show('gal-cl-welcome', 'pop')],
      [act.hide('gal-cl-welcome', 'fade')],
    ),
    act.wait(700),
    act.show('gal-cl-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-cl-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-cover')], { key: 'v' });
  interact(p, 'keyDown', [act.goto('gal-guide')], { key: 'g' });
  interact(p, 'keyDown', [act.goto('gal-cheatsheet')], { key: '0' });
  interact(p, 'backgroundClick', [
    act.hide('gal-cl-tip', 'fade'),
    act.hide('gal-cl-welcome', 'fade'),
    act.hide('gal-cl-badge-on', 'fade'),
    act.hide('gal-cl-badge-off', 'fade'),
    act.stopAudio(),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站是创作挑战与总结。先看右上角：如果你在导览页停留过，离开时已写入打卡状态，这里会弹出「欢迎回来！导览已打卡 · 当前积分」的动态欢迎语；如果直接跳站过来，欢迎语不会出现，正好演示 branch 条件分支。左上角是人气投票：选一个你最喜欢的展区，示例把「展区 03 · 互动题型馆」设为推荐选项，选对会亮起绿色反馈，选其他展区也会记录并给出鼓励。左下方是通关徽章：先点「切换徽章」翻转布尔变量，再点「检查状态」，branch 会根据真假点亮「已点亮」并响成功音，或显示「未点亮」并响提醒音。中间是通关填空：问本模板共展示多少类节点、图表共有多少种类型，答案是 21 与 8。中下是彩带庆祝：彩带在进入本页时已自动撒过一次，点「彩带」可重播、点「星光音」试听、双击切双音铃、点「停止」静音。右下「继续逛展的四种方式」可重新逛展（重置全部）、回到封面、回到组件速查表、全屏演示。',
    goal: '在综合任务中运用投票、变量切换、分支判断、填空与粒子特效，回顾 21 类节点与 8 种图表的核心记忆点，并掌握重新逛展与返回入口。',
    points: [
      '人气投票用选择题记录选择结果到变量；示例推荐选项为展区 03 互动题型馆，可引导学生说出自己最喜欢的展区与理由。',
      '徽章演示 toggle + branch：先翻转 gal_badge，再点检查；真分支显示「已点亮」并播成功音，假分支显示「未点亮」并播提醒音。',
      '通关填空答案：21 类节点、8 种图表（柱状、条形、折线、面积、饼图、环形、散点、雷达）；彩带特效进入页面自动播放一次，可按「彩带」重播。',
      '四种收尾入口：restart 重置全部变量回到封面、first 回到封面、gotoPage 回到速查表、fullscreen 全屏演示；按 v / g / 0 / f / h 也可操作。',
    ],
    question: '「切换徽章」后直接看页面不会点亮徽章，为什么必须再点「检查状态」？如果想重新从封面开始，应该用哪个按钮或快捷键？',
    answer: '切换按钮只翻转变量，不直接操作节点显隐；「检查状态」执行 branch，按变量真假显示对应徽章并播放音效。重新开始点「重新逛展（重置全部）」或按上一页底部的重新开始入口；本页可点该按钮回到封面。',
    operation:
      '在人气投票中选择任一展区（推荐第三个）查看反馈；点「切换徽章」后点「检查状态」，再切换一次并检查；在通关填空两空分别输入 21 与 8 并提交；点「彩带」「星光音」（单击与双击）「停止」；依次点「重新逛展（重置全部）」「回到封面」「回到组件速查表」「全屏演示」；按 v / g / 0 / f / h 验证快捷键；点击空白画布收起提示与结果并停止声音。',
    transition: '课程到这里告一段落。你可以点击「重新逛展」再走一遍，或「回到组件速查表」保存一份速查，把模板另存为副本开始创作自己的展馆。',
    board: '收官口诀：投一票选出所爱，填两空记牢数字；徽章点亮靠分支，彩带一撒谢逛展。',
  });

  return p;
}

// ================================================================
// 扩充区 · 通用复用件（第 11–29 页）
// ================================================================

/** 扩充后模板总页数：新增页的页码角标与页脚统一使用 30 页分母 */
const EXT_TOTAL = 30;

/** 扩充页统一页码角标：NN / 30 */
function extPageNum(id: string, pageNo: number): TextNode {
  return pageNumber(id, `${String(pageNo).padStart(2, '0')} / ${EXT_TOTAL}`);
}

interface ExtHeader {
  kick: TextNode;
  num: TextNode;
  title: TextNode;
  lead: TextNode;
  tip: TextNode;
}

/** 扩充页统一页头：眉标 + 页码 + 标题 + 导语 + 隐藏快捷键提示 */
function extHeader(prefix: string, pageNo: number, kickText: string, titleValue: string, leadValue: string, tipValue: string, leadWidth = 1120): ExtHeader {
  return {
    kick: kicker(`${prefix}-kicker`, kickText),
    num: extPageNum(`${prefix}-num`, pageNo),
    title: titleText(`${prefix}-title`, titleValue),
    lead: leadText(`${prefix}-lead`, leadValue, leadWidth),
    tip: headerTip(`${prefix}-tip`, tipValue),
  };
}

/** 页头入场节奏：眉标 → 页码 → 标题 → 导语 */
function enterHeader(h: ExtHeader): void {
  animate(h.kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(h.num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(h.title, 'riseIn', { duration: 560 });
  animate(h.lead, 'fadeIn');
}

/** 环境光晕（柔光椭圆） */
function extGlow(id: string, name: string, x: number, y: number, width: number, height: number, color: string, opacity = 0.1): ShapeNode {
  return shape('ellipse', {
    id, name, x, y, width, height,
    fill: { type: 'solid', color, opacity }, filters: { blur: 24 },
  });
}

/** 等宽字体读数文本（大数字、动态计数） */
function extReadout(id: string, name: string, x: number, y: number, width: number, height: number, text: string, color: string, fontSize = 38, align: 'left' | 'center' | 'right' = 'left'): TextNode {
  return t({
    id, name, x, y, width, height, text,
    style: { fontFamily: MONO, fontSize, fontWeight: 800, color, align, valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
}

interface ExtTextOptions {
  weight?: number;
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
  wrap?: boolean;
  lineHeight?: number;
  mono?: boolean;
}

/** 紧凑说明文本（默认单行、垂直居中，可按需换行与等宽） */
function extText(id: string, name: string, x: number, y: number, width: number, height: number, text: string, color: string, fontSize = 15.5, options: ExtTextOptions = {}): TextNode {
  const style: Partial<TextNode['style']> = {
    fontSize,
    fontWeight: options.weight ?? 500,
    color,
    align: options.align ?? 'left',
    valign: options.valign ?? 'middle',
    wrap: options.wrap ?? false,
    lineHeight: options.lineHeight ?? 1.45,
  };
  if (options.mono) style.fontFamily = MONO;
  return t({ id, name, x, y, width, height, text, style });
}

interface MissionCardButton {
  id: string;
  label: string;
  tone: BtnTone;
  icon?: string;
  width?: number;
  height?: number;
  fontSize?: number;
}

interface MissionCardSpec {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  accent: string;
  icon: string;
  title: string;
  desc: string;
  titleSize?: number;
  descSize?: number;
  button?: MissionCardButton;
}

interface MissionCardResult {
  card: GroupNode;
  button: ButtonNode | null;
}

/** 章节任务卡：底板 + 色条 + 图标 + 标题 + 说明（可选内嵌按钮）；内容收进分组，避免与页面其它节点重叠 */
function missionCard(spec: MissionCardSpec): MissionCardResult {
  const { id, name, x, y, width, height, accent, icon: iconName, title, desc } = spec;
  const hasButton = !!spec.button;
  const btnWidth = spec.button?.width ?? Math.min(width - 56, 220);
  const btnHeight = spec.button?.height ?? 56;
  const children: SceneNode[] = [
    shape('roundRect', { id: `${id}-bg`, name: '任务卡底板', x: 0, y: 0, width, height, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: `${id}-bar`, name: '任务卡色条', x: 0, y: 0, width: 6, height, radius: 3, fill: { type: 'solid', color: accent } }),
    shape('roundRect', { id: `${id}-icbg`, name: '任务卡图标底', x: 20, y: 18, width: 56, height: 56, radius: 16, fill: { type: 'solid', color: accent, opacity: 0.16 }, stroke: { color: accent, width: 1.5 } }),
    icon({ id: `${id}-icon`, name: '任务卡图标', x: 30, y: 28, width: 36, height: 36, icon: iconName, color: accent, strokeWidth: 2 }),
    t({ id: `${id}-title`, name: '任务卡标题', x: 88, y: 18, width: width - 102, height: 56, text: title, style: { fontSize: spec.titleSize ?? 21, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: `${id}-desc`, name: '任务卡说明', x: 22, y: 92, width: width - 44, height: height - (hasButton ? 178 : 112), text: desc, style: { fontSize: spec.descSize ?? 14.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.7 } }),
  ];
  let button: ButtonNode | null = null;
  if (spec.button) {
    button = makeBtn({
      id: spec.button.id, name: '任务卡按钮', label: spec.button.label,
      x: Math.round((width - btnWidth) / 2), y: height - btnHeight - 18, width: btnWidth, height: btnHeight,
      icon: spec.button.icon ?? 'arrowRight', iconPosition: 'right', tone: spec.button.tone,
      fontSize: spec.button.fontSize ?? 18, radius: 14,
    });
    children.push(button);
  }
  return { card: group(children, { id, name, x, y, width, height }), button };
}

/** 把「条件 → 动作」列表折叠成一条 branch 链，全部不命中时执行兜底动作 */
function branchChain(cases: { condition: Condition; then: Action[] }[], fallback: Action[] = []): Action[] {
  const build = (index: number): Action[] => {
    if (index >= cases.length) return fallback;
    const entry = cases[index];
    return [act.branch(entry.condition, entry.then, build(index + 1))];
  };
  return build(0);
}

/** 带点击弹跳与双击提示音的热点 */
function extHotspot(id: string, name: string, x: number, y: number, label: string, color: string, tip: string, labelPosition: 'right' | 'left' | 'top' | 'bottom' = 'right', size = 44): ReturnType<typeof hotspot> {
  const node = hotspot({
    id, name, x, y, width: size, height: size, label, color, labelColor: C.ink,
    labelPosition, pulse: true, tipWidth: 340, tip,
  });
  animate(node, 'pop', { trigger: 'click', duration: 320 });
  interact(node, 'doubleClick', [act.audio('gal-audio-click', false)]);
  return node;
}

/** 扩充页图表通用深色选项 */
function extChartBase(): Partial<ChartOptions> {
  return {
    palette: [C.gold, C.mint, C.blue, C.purple, C.orange],
    background: '#1E1846',
    radius: 20,
    padding: 16,
    titleColor: C.text,
    textColor: C.textMuted,
    axisColor: '#5A4F9A',
    gridColor: '#302862',
    showGrid: true,
    showAxis: true,
    showLegend: false,
    showValues: false,
    legendPosition: 'top',
    smooth: true,
    pointRadius: 4,
    barRadius: 7,
    fontSize: 11,
    titleSize: 18,
    valuePrefix: '',
    valueSuffix: '',
  };
}

// ---------------------------------------------------------------- 11 章节 05 玩法互动馆
function buildPlayIntroPage(): Page {
  const p = page(
    'gal-play-intro',
    '章节 05 · 玩法互动馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1E1448', angle: 145 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-pi-glow', '玩法馆环境光晕', 1320, 72, 480, 280, C.gold, 0.1);
  const h = extHeader(
    'gal-pi', 11,
    '章节 05 · 玩法互动馆 · 把组件变成小游戏',
    '玩法互动馆：五关小游戏等你来试',
    '把按钮、变量、条件分支与动效组合起来，就是学生抢着举手的小游戏。先选一关试玩，五关全过再出发。',
    '快捷键已就绪：F 全屏 · 1–5 直达五关 · H 提示',
  );

  const cardDefs: {
    id: string; name: string; icon: string; title: string; desc: string; accent: string;
    tone: BtnTone; label: string; gotoPage: string;
  }[] = [
    { id: 'gal-pi-card-whack', name: '玩法卡 · 算术敲地鼠', icon: 'target', title: '算术敲地鼠', desc: '先算 2 × 3 = ?，得数是几就敲几只地鼠。每敲一只计数加一，敲够 6 只自动通关并撒彩带。', accent: C.gold, tone: 'gold', label: '去敲地鼠', gotoPage: 'gal-whack' },
    { id: 'gal-pi-card-memory', name: '玩法卡 · 记忆翻牌', icon: 'layers', title: '记忆翻牌', desc: '六张翻转卡正面是问题、背面是答案。先在心里作答，再翻面核对，翻满 6 张触发星光。', accent: C.mint, tone: 'mint', label: '去翻卡片', gotoPage: 'gal-memory' },
    { id: 'gal-pi-card-maze', name: '玩法卡 · 按键迷宫', icon: 'keyboard', title: '按键迷宫', desc: '用方向键操控火箭穿越 2 × 3 方格，绕过两堵墙抵达终点；撞墙会弹出提醒。', accent: C.blue, tone: 'blue', label: '去走迷宫', gotoPage: 'gal-maze' },
    { id: 'gal-pi-card-tuner', name: '玩法卡 · 滑块调参', icon: 'settings', title: '滑块调参', desc: '拖动速度、字号、亮度三根滑块，点「应用参数」让 branch 给出档位建议，再试播预览动画。', accent: C.purple, tone: 'purple', label: '去调参数', gotoPage: 'gal-tuner' },
    { id: 'gal-pi-card-chain', name: '玩法卡 · 顺序连点', icon: 'zap', title: '顺序连点', desc: '按 01 → 05 的顺序点亮五节组件链；点错一节整条链熄灭，考验眼力与手速。', accent: C.orange, tone: 'gold', label: '去连点', gotoPage: 'gal-chain' },
  ];

  const cards: GroupNode[] = [];
  cardDefs.forEach((def, index) => {
    const result = missionCard({
      id: def.id, name: def.name, x: 120 + index * 340, y: 260, width: 320, height: 380,
      accent: def.accent, icon: def.icon, title: def.title, desc: def.desc,
      button: { id: `${def.id}-go`, label: def.label, tone: def.tone },
    });
    cards.push(result.card);
    if (result.button) wireBtn(result.button, [act.goto(def.gotoPage), act.audio('gal-audio-chime', false)]);
  });

  // 底部：玩法设计三件套 + 第一关入口
  const flowProps: SceneNode[] = [
    shape('roundRect', { id: 'gal-pi-flow-bg', name: '玩法设计底板', x: 0, y: 0, width: 1680, height: 220, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-pi-flow-bar', name: '玩法设计色条', x: 0, y: 0, width: 6, height: 220, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-pi-flow-title', name: '玩法设计标题', x: 24, y: 14, width: 900, height: 28, text: '玩法设计三件套 · 状态 → 判断 → 反馈', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  const flowDefs = [
    { x: 24, icon: 'database', color: C.gold, title: '① 变量记状态', desc: '每敲一只就 add 1，已敲数量与剩余数量都用动态文本实时显示在页面上。' },
    { x: 432, icon: 'target', color: C.mint, title: '② 条件分支判输赢', desc: 'branch 比较变量与目标值，达标走 then 分支，否则走 else 分支。' },
    { x: 840, icon: 'sparkles', color: C.blue, title: '③ 动效音效给反馈', desc: '每次点击都有弹跳、隐藏、音效回应；通关时再补一条彩带或星光粒子。' },
  ];
  flowDefs.forEach((item, index) => {
    flowProps.push(
      icon({ id: `gal-pi-flow-icon-${index + 1}`, name: '玩法要点图标', x: item.x, y: 56, width: 42, height: 42, icon: item.icon, color: item.color, strokeWidth: 2 }),
      t({ id: `gal-pi-flow-name-${index + 1}`, name: '玩法要点标题', x: item.x + 54, y: 50, width: 320, height: 30, text: item.title, style: { fontSize: 18.5, fontWeight: 700, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `gal-pi-flow-desc-${index + 1}`, name: '玩法要点说明', x: item.x + 54, y: 86, width: 330, height: 112, text: item.desc, style: { fontSize: 15, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.65 } }),
    );
  });
  const startBtn = makeBtn({ id: 'gal-pi-start', name: '从打地鼠开始按钮', label: '从打地鼠开始', x: 1296, y: 76, width: 360, height: 68, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 22, radius: 18 });
  wireBtn(startBtn, [act.goto('gal-whack'), act.audio('gal-audio-chime', false)]);
  flowProps.push(
    t({ id: 'gal-pi-flow-ready', name: '开始提示', x: 1296, y: 34, width: 360, height: 30, text: '准备好就开始第一关', style: { fontSize: 16, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    startBtn,
    t({ id: 'gal-pi-flow-time', name: '玩法馆用时提示', x: 1296, y: 160, width: 360, height: 30, text: '五关各约 2 分钟 · 可跳关', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  );
  const flowGroup = group(flowProps, { id: 'gal-pi-flow', name: '玩法设计三件套面板', x: 120, y: 668, width: 1680, height: 220 });

  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, ...cards, flowGroup);

  enterHeader(h);
  cards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 100 + index * 70, duration: 480 }));
  animate(flowGroup, 'riseIn', { startMode: 'delay', delay: 440, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2200 });

  interact(p, 'pageEnter', [act.wait(700), act.show('gal-pi-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-pi-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-whack')], { key: '1' });
  interact(p, 'keyDown', [act.goto('gal-memory')], { key: '2' });
  interact(p, 'keyDown', [act.goto('gal-maze')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-tuner')], { key: '4' });
  interact(p, 'keyDown', [act.goto('gal-chain')], { key: '5' });
  interact(p, 'backgroundClick', [act.hide('gal-pi-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第五章「玩法互动馆」。前面十页已经把文本、形状、图表、题型、媒体、布局、交互动效与动画转场逐站体验过，从这一章开始，我们把组件组合成真正的小游戏。本馆一共五关：第一关算术敲地鼠，用 2 × 3 的算式决定要敲几只地鼠；第二关记忆翻牌，六张翻转卡正面提问、背面给答案；第三关按键迷宫，用方向键带着火箭绕过两堵墙走到终点；第四关滑块调参，拖动速度、字号、亮度三根滑块，让条件分支给出档位建议；第五关顺序连点，必须按 01 到 05 点亮五节组件链。页面中间五张卡片各自带「去…」按钮，点击可直接跳到对应玩法；悬停按钮会抬起，按下去有回弹，点击还会响提示音。想快速试玩，直接点右下角「从打地鼠开始」或按数字键 1；按 2 到 5 可直达其余四关，按 H 显示快捷键提示，按 F 进入全屏。底部说明三件套：变量记状态、条件分支判输赢、动效音效给反馈，这五关全都围绕这三件事展开。',
    goal: '了解玩法互动馆的五关主题与「状态 → 判断 → 反馈」的游戏化设计三件套，并能用卡片按钮或数字键 1–5 直达任意一关。',
    points: [
      '五关玩法：算术敲地鼠、记忆翻牌、按键迷宫、滑块调参、顺序连点，每关都会把变量、分支与动效组合起来使用。',
      '入口：五张玩法卡各自带跳转按钮；底部「从打地鼠开始」进入第一关；数字键 1–5 可直达对应关卡；H 开关提示、F 全屏。',
      '设计三件套：变量记录进度，branch 按条件决定走向，动画、音效与粒子特效给玩家即时反馈。',
      '玩法馆之后是行业场景馆与挑战复盘馆，可以把今天玩到的手法用到商业汇报、电商、代码教学与跨学科实验里。',
    ],
    question: '如果想让「敲够 6 只地鼠就通关并撒彩带」，至少需要哪三件东西配合？',
    answer: '一个记录敲击次数的变量、一个比较次数的条件分支，以及达标后播放的彩带粒子与音效反馈。',
    operation:
      '点击五张玩法卡上的「去…」按钮或右下角「从打地鼠开始」进入第一关；按数字键 1–5 也可直达五关；按 F 进入全屏、按 H 开关快捷键提示；点击空白画布收起提示并停止声音。',
    transition: '先走进第一关：算一算 2 × 3 等于几，然后敲够同等数量的地鼠。',
    board: '玩法口诀：变量记状态，分支判输赢，点按有回应，闯关有彩带。',
  });

  return p;
}

// ---------------------------------------------------------------- 12 玩法 01 算术敲地鼠
function buildWhackPage(): Page {
  const p = page(
    'gal-whack',
    '玩法 01 · 算术敲地鼠',
    { type: 'gradient', color: C.bgDeep, color2: '#1D1642', angle: 150 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-wh-glow', '打地鼠环境光晕', 64, 620, 480, 320, C.gold, 0.08);
  const h = extHeader(
    'gal-wh', 12,
    '玩法 01 · 算术敲地鼠 · 算对得数再出手',
    '算术敲地鼠：算对答案，敲够数量',
    '先算出题面的得数：得数是几，就敲几只地鼠。每敲一只计数加一，敲够 6 只自动通关；多敲的可不算数。',
    '快捷键已就绪：F 全屏 · H 提示 · 敲够 6 只地鼠通关',
  );

  // ---------- 左侧：题面与记录
  const formula = extReadout('gal-wh-formula', '算术题面', 20, 76, 380, 110, '2 × 3 = ?', C.goldLight, 74, 'center');
  const counter = extReadout('gal-wh-counter', '动态文本 · 已敲击数量', 20, 244, 380, 56, '已敲击 {{ext_whack}} / 6', C.mint, 34, 'center');
  const statusText = t({
    id: 'gal-wh-status', name: '动态文本 · 通关状态', x: 20, y: 306, width: 380, height: 30,
    text: "{{ext_whack_done == 'yes' ? '通关：6 只全部敲中！' : '目标：敲满 6 只地鼠'}}",
    style: { fontSize: 17, fontWeight: 700, color: C.goldLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const resetBtn = makeBtn({ id: 'gal-wh-reset', name: '重新开始按钮', label: '重新开始', x: 20, y: 360, width: 380, height: 58, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 19, radius: 16 });
  const hintBtn = makeBtn({ id: 'gal-wh-hint-btn', name: '提示开关按钮', label: '看 / 收提示', x: 20, y: 432, width: 380, height: 52, icon: 'lightbulb', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const hintText = t({
    id: 'gal-wh-hint', name: '算题提示（初始隐藏）', x: 20, y: 496, width: 380, height: 70,
    text: '提示：2 × 3 就是 2 个 3 相加，等于 6。敲满 6 只即通关，每个洞口只能敲一次。',
    visible: false,
    style: { fontSize: 15, fontWeight: 500, color: C.mintLight, valign: 'middle', wrap: true, lineHeight: 1.6 },
  });
  const quizGroup = group([
    shape('roundRect', { id: 'gal-wh-quiz-bg', name: '题面面板底板', x: 0, y: 0, width: 420, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-wh-quiz-bar', name: '题面色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-wh-quiz-title', name: '题面标题', x: 20, y: 14, width: 380, height: 28, text: '算术题面', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-wh-quiz-sub', name: '题面说明', x: 20, y: 46, width: 380, height: 24, text: '先算出得数，再决定敲几只', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    formula,
    t({ id: 'gal-wh-quiz-tip', name: '算题小提示', x: 20, y: 196, width: 380, height: 26, text: '想一想：2 × 3 就是 2 个 3 相加', style: { fontSize: 14.5, fontWeight: 400, color: C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    counter, statusText, resetBtn, hintBtn, hintText,
    t({ id: 'gal-wh-quiz-note', name: '出题小贴士', x: 20, y: 586, width: 380, height: 48, text: '出题换一换：把题面改成 4 + 5 = ?，目标就变成 9 只地鼠。', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.55 } }),
  ], { id: 'gal-wh-quiz', name: '打地鼠题面面板', x: 120, y: 236, width: 420, height: 654 });

  // ---------- 右侧：3 × 3 地鼠洞盘面
  const boardChildren: SceneNode[] = [
    shape('roundRect', { id: 'gal-wh-board-bg', name: '地鼠盘面底板', x: 0, y: 0, width: 1240, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-wh-board-bar', name: '地鼠盘面色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.orange } }),
    t({ id: 'gal-wh-board-title', name: '地鼠盘面标题', x: 24, y: 14, width: 520, height: 28, text: '地鼠洞 · 3 × 3 · 点击地鼠出洞', style: { fontSize: 17, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-wh-board-remain', name: '动态文本 · 剩余地鼠', x: 540, y: 14, width: 676, height: 28, text: '剩余地鼠：{{6 - ext_whack}} 只', style: { fontSize: 17, fontWeight: 700, color: C.mint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  const moleCols = [120, 480, 840];
  const moleRows = [64, 234, 404];
  const moleStyle = {
    background: '#7A4A22', hoverBackground: '#A2663A', textColor: '#FFF3DC',
    fontSize: 26, fontWeight: 800, radius: 26, borderColor: '#D99A55', borderWidth: 2, paddingX: 16,
  };
  const moles: ButtonNode[] = [];
  for (let index = 0; index < 9; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const mole = btn({
      id: `gal-wh-mole-${index + 1}`, name: `地鼠 ${index + 1}`,
      x: moleCols[col], y: moleRows[row], width: 320, height: 140,
      label: '敲地鼠', icon: 'target', iconPosition: 'left', hoverEffect: 'lift',
      style: { ...moleStyle },
    });
    const clipId = pressFx(mole, 300);
    interact(mole, 'click', [
      act.addVar('ext_whack', '1'),
      act.branch(
        when('ext_whack', 'gte', '6'),
        [
          act.setVar('ext_whack_done', 'yes'),
          act.show('gal-wh-win', 'pop'),
          act.show('gal-wh-confetti', 'none'),
          act.audio('gal-audio-success', false),
        ],
        [act.audio('gal-audio-click', false)],
      ),
      act.play(mole.id, clipId),
      act.hide(mole.id, 'pop'),
    ], { condition: when('ext_whack_done', 'neq', 'yes') });
    moles.push(mole);
    boardChildren.push(mole);
  }
  const winBanner = badgeText('gal-wh-win', '通关横幅', 120, 570, 1040, 56, '通关！2 × 3 = 6，6 只地鼠全部敲中', C.mint, C.ink, 22);
  boardChildren.push(winBanner);
  const boardGroup = group(boardChildren, { id: 'gal-wh-board', name: '地鼠盘面', x: 560, y: 236, width: 1240, height: 654 });

  const confetti = effect({
    id: 'gal-wh-confetti', name: '通关彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.orange, '#FFFFFF'],
    count: 44, speed: 0.9, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-wh');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, quizGroup, boardGroup, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(formula, 'zoomIn', { startMode: 'delay', delay: 120, duration: 520 });
  animate(quizGroup, 'riseIn', { startMode: 'delay', delay: 80, duration: 520 });
  animate(boardGroup, 'riseIn', { startMode: 'delay', delay: 160, duration: 520 });
  moles.forEach((mole, index) => animate(mole, 'riseIn', { startMode: 'delay', delay: 200 + index * 55, duration: 420 }));
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2200 });

  wireBtn(hintBtn, [act.toggle('gal-wh-hint', 'drop'), act.audio('gal-audio-click', false)]);
  wireBtn(resetBtn, [
    act.setVar('ext_whack', '0'),
    act.setVar('ext_whack_done', 'no'),
    act.hide('gal-wh-win', 'fade'),
    act.hide('gal-wh-hint', 'fade'),
    ...moles.map((mole) => act.show(mole.id, 'pop')),
    act.audio('gal-audio-chime', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_whack', '0'),
    act.setVar('ext_whack_done', 'no'),
    act.wait(700),
    act.show('gal-wh-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-wh-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-wh-tip', 'fade'), act.hide('gal-wh-hint', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第一关是算术敲地鼠。先看左边题面：2 × 3 等于多少？想清楚了再动手——得数是几，就敲几只地鼠。盘面是 3 × 3 共九个洞口，每只地鼠都可以直接点击：鼠标点一下就弹出按压动画并缩回洞里，同时右上角的「剩余地鼠」和左边的「已敲击 x / 6」会立刻更新。每敲一只都会给变量 ext_whack 加 1，再用 branch 判断：当数量大于等于 6 时写入通关状态、弹出绿色通关横幅、撒一把彩带并响成功音；没到 6 就只响一声清脆的点击音。通关后剩余地鼠不再响应点击，避免多敲。想重玩就点「重新开始」：把变量清零，再把九只地鼠一起弹回来。算不出来可以点「看 / 收提示」，会提示 2 × 3 就是 2 个 3 相加。旁边备注里还留了一个改写练习：把题面换成 4 + 5 = ?，目标就变成 9 只地鼠。',
    goal: '体验「题面 → 计数变量 → 条件分支 → 通关反馈」的完整玩法闭环，理解 setVariable 累加、branch 比较与彩带特效的触发方式。',
    points: [
      '题面 2 × 3 = 6：得数是 6 就敲 6 只地鼠；每敲一只 ext_whack 加 1，动态文本实时显示「已敲击 x / 6」。',
      '每只地鼠点击后播放按压动画并隐藏，鼠标悬停抬起、按下回弹；通关后由条件禁止继续点击。',
      'branch 判断 ext_whack 大于等于 6：命中后设置通关变量、显示绿色横幅、播放彩带粒子与成功音；未命中响点击音。',
      '「重新开始」把变量设为 0、恢复九只地鼠并隐藏横幅；「看 / 收提示」给出 2 × 3 的提示。',
    ],
    question: '如果想把目标改成「敲够 8 只地鼠通关」，需要改哪几处配置？',
    answer: '把 branch 里 ext_whack 的阈值 6 改成 8，同时把题面改成得数为 8 的算式（如 3 + 5 = ?），并把页面上的「/ 6」文案与提示一起改成「/ 8」。',
    operation:
      '读左侧题面并心算得数；点击任意 6 只地鼠，观察按压动画、隐藏效果与「已敲击 x / 6」「剩余地鼠」的变化；第 6 只敲中后查看通关横幅与彩带；点「重新开始」清零重玩；点「看 / 收提示」开关提示；按 H 开关快捷键提示、F 进入全屏；点击空白画布收起提示并停止声音。',
    transition: '算题敲鼠热身完毕，下一关把题目藏进卡片背面：记忆翻牌，翻面核对你的答案。',
    board: '打地鼠口诀：先算得数再出手，敲够数量别多敲；变量累加看分支，达标彩带撒满头。',
  });

  return p;
}

// ---------------------------------------------------------------- 13 玩法 02 记忆翻牌
function buildMemoryPage(): Page {
  const p = page(
    'gal-memory',
    '玩法 02 · 记忆翻牌',
    { type: 'gradient', color: C.bgDeep, color2: '#1A1548', angle: 155 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-mem-glow', '记忆翻牌环境光晕', 1300, 60, 500, 240, C.mint, 0.08);
  const h = extHeader(
    'gal-mem', 13,
    '玩法 02 · 记忆翻牌 · 正面提问，背面核对',
    '记忆翻牌：翻开卡片，记牢组件搭档',
    '六张翻转卡正面抛问题、背面给答案。先在心里作答，再点击卡片翻面核对；把六张都翻一遍，触发星光庆祝。',
    '快捷键已就绪：F 全屏 · H 提示 · 点击卡片翻面核对',
  );

  const cardDefs = [
    { id: 'gal-mem-card-1', title: '文本 text · 屏幕上的主角', ask: '先别翻面：它负责承载什么？', ans: '承载标题、正文与动态文本；字号、字重、配色建立信息层级。' },
    { id: 'gal-mem-card-2', title: '图表 chart · 数据的翻译官', ask: '先别翻面：它一共能画哪 8 种图？', ans: '柱状、条形、折线、面积、饼图、环形、散点、雷达，共 8 种。' },
    { id: 'gal-mem-card-3', title: '判题四件套', ask: '先别翻面：哪四类节点会自动判题？', ans: '选择 quizChoice、填空 fillBlank、排序 sortable、配对 matching。' },
    { id: 'gal-mem-card-4', title: '媒体 image / audio', ask: '先别翻面：图片节点必须填写什么？', ans: 'alt 替代文本；图片与音频都用 data URL 内嵌，离线也能用。' },
    { id: 'gal-mem-card-5', title: '事件 · 6 种节点事件', ask: '先别翻面：点一下、按下去、移进去分别叫什么？', ans: 'click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp。' },
    { id: 'gal-mem-card-6', title: '容器 group / tabs', ask: '先别翻面：并列模块、一次只显示一个用哪个？', ans: '标签页 tabs 切换并列内容；分组 group 把相关节点收纳在一起。' },
  ];
  const cards: ReturnType<typeof flip>[] = [];
  cardDefs.forEach((def, index) => {
    const card = flip({
      id: def.id, name: `记忆翻牌 ${index + 1}`,
      x: 120 + (index % 3) * 560, y: index < 3 ? 244 : 476, width: 520, height: 220, radius: 20,
      titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
      front: { title: def.title, body: def.ask, background: C.panel2, color: C.text, accent: [C.gold, C.mint, C.blue, C.orange, C.purple, C.goldLight][index] },
      back: { title: '答案 · 翻面对照', body: def.ans, background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight },
    });
    interact(card, 'click', [
      act.addVar('ext_mem_flip', '1'),
      act.branch(
        when('ext_mem_flip', 'gte', '6'),
        [
          act.setVar('ext_mem_done', 'yes'),
          act.show('gal-mem-done', 'pop'),
          act.show('gal-mem-sparkles', 'none'),
          act.audio('gal-audio-success', false),
        ],
        [act.audio('gal-audio-click', false)],
      ),
    ], { condition: when('ext_mem_done', 'neq', 'yes') });
    cards.push(card);
  });

  // ---------- 底部：翻牌记录面板
  const resetBtn = makeBtn({ id: 'gal-mem-reset', name: '清零重翻按钮', label: '清零重翻', x: 800, y: 86, width: 236, height: 56, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const doneBanner = badgeText('gal-mem-done', '翻牌通关横幅', 620, 14, 420, 44, '六张全翻完，记忆过关！', C.mint, C.ink, 18);
  const panelGroup = group([
    shape('roundRect', { id: 'gal-mem-panel-bg', name: '翻牌记录底板', x: 0, y: 0, width: 1060, height: 178, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-mem-panel-bar', name: '翻牌记录色条', x: 0, y: 0, width: 6, height: 178, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-mem-panel-title', name: '翻牌记录标题', x: 20, y: 10, width: 500, height: 26, text: '翻牌记录 · 翻满 6 张触发星光', style: { fontSize: 16.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extReadout('gal-mem-flip-dyn', '动态文本 · 已翻牌次数', 20, 36, 560, 36, '已翻牌 {{ext_mem_flip}} 次 / 6 张', C.goldLight, 26),
    t({ id: 'gal-mem-status', name: '动态文本 · 翻牌状态', x: 20, y: 76, width: 640, height: 26, text: "{{ext_mem_done == 'yes' ? '六张全部翻完，记忆过关！' : '先读正面问题，心里作答，再翻面核对。'}}", style: { fontSize: 16, fontWeight: 600, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mem-hint-1', name: '翻牌玩法提示', x: 20, y: 108, width: 660, height: 26, text: '小提示：翻转卡正面放问题、背面放答案，点击卡片即可翻面。', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mem-hint-2', name: '限时记忆提示', x: 20, y: 136, width: 660, height: 26, text: '右侧计时器可用来做 60 秒限时记忆挑战，双击可试听提醒音。', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    resetBtn, doneBanner,
  ], { id: 'gal-mem-panel', name: '翻牌记录面板', x: 120, y: 712, width: 1060, height: 178 });

  const timerNode = timer({
    id: 'gal-mem-timer', name: '60 秒限时记忆计时器', x: 1210, y: 712, width: 550, height: 178,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true,
    finishedText: '时间到！先翻卡核对再继续。',
    style: { color: C.text, bg: C.panel2, borderColor: C.line, accent: C.gold, fontSize: 44, radius: 20 },
  });
  interact(timerNode, 'doubleClick', [act.audio('gal-audio-alert', false)]);

  const sparkles = effect({
    id: 'gal-mem-sparkles', name: '翻牌通关星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, '#FFFFFF'],
    count: 40, speed: 0.85, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-mem');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, ...cards, panelGroup, timerNode, sparkles);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  cards.forEach((card, index) => animate(card, 'flipIn', { startMode: 'delay', delay: 120 + index * 65, duration: 560 }));
  animate(panelGroup, 'riseIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(timerNode, 'riseIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2400 });

  wireBtn(resetBtn, [
    act.setVar('ext_mem_flip', '0'),
    act.setVar('ext_mem_done', 'no'),
    act.hide('gal-mem-done', 'fade'),
    act.hide('gal-mem-sparkles', 'none'),
    act.audio('gal-audio-click', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_mem_flip', '0'),
    act.setVar('ext_mem_done', 'no'),
    act.wait(700),
    act.show('gal-mem-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-mem-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-mem-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第二关是记忆翻牌。页面中间六张翻转卡排成两行三列，每张卡片正面写着一个问题、背面是标准答案：第一张问文本节点负责承载什么，答案是标题、正文与动态文本；第二张问图表能画哪 8 种图，答案是柱状、条形、折线、面积、饼图、环形、散点、雷达；第三张问哪四类节点会自动判题，答案是选择、填空、排序、配对；第四张问图片节点必须填写什么，答案是 alt 替代文本；第五张问 6 种节点事件分别叫什么；第六张问并列模块用哪个容器，答案是标签页。玩法是：先读正面问题，在心里默答，再点击卡片翻面核对，再点一次翻回。每翻一次，左下角「已翻牌 x / 6 张」加一；翻满 6 张会写入通关状态、弹出绿色横幅、撒出星光并响成功音。右边是 60 秒倒计时器，点播放开始限时记忆挑战，双击计时器可以试听提醒音。底部「清零重翻」把计数和状态复位，可以重新开始一轮。',
    goal: '用翻转卡完成一轮「提问—回忆—核对」的记忆练习，复习六组组件知识，并理解卡片点击计数与 6 次达标后触发星光的变量玩法。',
    points: [
      '六张翻转卡：文本、图表、判题四件套、媒体素材、节点事件、容器，正面问题背面答案，点击翻面、再点翻回。',
      '每翻一次 ext_mem_flip 加 1，动态文本显示「已翻牌 x / 6 张」；branch 判断大于等于 6 后显示通关横幅、播放星光粒子与成功音。',
      '右侧 60 秒倒计时器可做限时记忆挑战；双击计时器试听提醒音。',
      '「清零重翻」把计数与状态复位并隐藏横幅，便于再玩一轮。',
    ],
    question: '为什么翻牌计数要在点击时先判断「是否已通关」？如果通关后还能继续翻，会怎样？',
    answer: '通关后禁止再次触发达标逻辑，避免横幅与星光被反复重播、音效叠在一起；若要重玩，用「清零重翻」显式复位变量即可。',
    operation:
      '依次点击六张翻转卡，读正面问题并翻面核对答案，观察「已翻牌 x / 6 张」变化；翻满 6 张查看通关横幅与星光；点击「清零重翻」再玩一轮；点击计时器播放与重置，双击试听提醒音；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '翻牌记牢了组件知识，下一关把键盘交给玩家：用方向键带火箭走出迷宫。',
    board: '翻牌口诀：正面先自问，背面再核对；六张全翻完，星光来庆祝。',
  });

  return p;
}

// ---------------------------------------------------------------- 14 玩法 03 按键迷宫
function buildMazePage(): Page {
  const p = page(
    'gal-maze',
    '玩法 03 · 按键迷宫',
    { type: 'gradient', color: C.bgDeep, color2: '#161847', angle: 150 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  const h = extHeader(
    'gal-mz', 14,
    '玩法 03 · 按键迷宫 · 用方向键走出 2 × 3 方格',
    '按键迷宫：方向键带火箭走出墙阵',
    '起点在左上角，终点在右下角，中间有两堵墙。按键盘方向键移动火箭：先向下、再向右、向上、向右、向下，最少 5 步通关。',
    '快捷键已就绪：方向键移动 · F 全屏 · H 提示',
  );

  // ---------- 盘面（分组内坐标相对盘面左上角）
  const boardChildren: SceneNode[] = [
    shape('roundRect', { id: 'gal-mz-board-bg', name: '迷宫盘面底板', x: 0, y: 0, width: 930, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-mz-board-bar', name: '迷宫盘面色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-mz-board-title', name: '迷宫盘面标题', x: 20, y: 10, width: 600, height: 28, text: '迷宫盘面 · 2 × 3 方格 · 方向键移动', style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  const cellCols = [20, 320, 620];
  const cellRows = [40, 320];
  const cellLabels = ['起点 START', '1 号格', '2 号格', '3 号格', '4 号格', '终点 FINISH'];
  const cells: ShapeNode[] = [];
  for (let index = 0; index < 6; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const cx = cellCols[col];
    const cy = cellRows[row];
    const isStart = index === 0;
    const isGoal = index === 5;
    const cell = shape('roundRect', {
      id: `gal-mz-cell-${index}`, name: `迷宫格 ${index}`, x: cx, y: cy, width: 270, height: 240, radius: 20,
      fill: { type: 'solid', color: isStart ? '#173B40' : isGoal ? '#3B2B18' : C.panel2 },
      stroke: { color: isStart ? C.mint : isGoal ? C.gold : C.line, width: isStart || isGoal ? 2 : 1.5 },
      shadow: softShadow,
    });
    cells.push(cell);
    boardChildren.push(
      cell,
      t({ id: `gal-mz-cell-label-${index}`, name: `迷宫格标签 ${index}`, x: cx + 8, y: cy + 188, width: 254, height: 40, text: cellLabels[index], style: { fontSize: 17, fontWeight: 700, color: isStart ? C.mint : isGoal ? C.gold : C.textMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  }
  // 两堵墙：上排 0/1 之间、下排 4/5 之间
  boardChildren.push(
    shape('roundRect', { id: 'gal-mz-wall-1', name: '墙 · 上排左中之间', x: 296, y: 84, width: 18, height: 160, radius: 9, fill: { type: 'solid', color: C.red, opacity: 0.85 }, shadow: softShadow }),
    shape('roundRect', { id: 'gal-mz-wall-2', name: '墙 · 下排中右之间', x: 596, y: 344, width: 18, height: 160, radius: 9, fill: { type: 'solid', color: C.red, opacity: 0.85 }, shadow: softShadow }),
    t({ id: 'gal-mz-wall-label-1', name: '墙标签 1', x: 270, y: 50, width: 70, height: 24, text: '墙', style: { fontSize: 14, fontWeight: 700, color: C.red, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mz-wall-label-2', name: '墙标签 2', x: 570, y: 310, width: 70, height: 24, text: '墙', style: { fontSize: 14, fontWeight: 700, color: C.red, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  );
  // 六枚火箭棋子：初始只显示起点那一枚
  const tokens: GroupNode[] = [];
  for (let index = 0; index < 6; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const token = group([
      shape('ellipse', { id: `gal-mz-token-${index}-bg`, name: '棋子光晕', x: 0, y: 0, width: 96, height: 96, fill: { type: 'solid', color: C.gold, opacity: 0.95 }, stroke: { color: C.goldLight, width: 3 }, shadow: cardShadow }),
      icon({ id: `gal-mz-token-${index}-icon`, name: '火箭棋子', x: 22, y: 22, width: 52, height: 52, icon: 'rocket', color: C.ink, strokeWidth: 2.2 }),
    ], { id: `gal-mz-token-${index}`, name: `火箭棋子 · 格 ${index}`, x: cellCols[col] + 87, y: cellRows[row] + 48, width: 96, height: 96, visible: index === 0 });
    tokens.push(token);
    boardChildren.push(token);
  }
  boardChildren.push(
    badgeText('gal-mz-bump', '撞墙提示', 20, 576, 270, 44, '撞墙了，换个方向试试', C.red, '#FFFFFF', 15),
    badgeText('gal-mz-win', '通关横幅', 300, 572, 590, 50, '通关！最少 5 步走到终点', C.mint, C.ink, 20),
  );
  const boardGroup = group(boardChildren, { id: 'gal-mz-board', name: '按键迷宫盘面', x: 120, y: 236, width: 930, height: 654 });

  // ---------- 右侧：操作说明
  const keyDefs = [
    { x: 22, label: '↑ 上' },
    { x: 190, label: '↓ 下' },
    { x: 358, label: '← 左' },
    { x: 526, label: '→ 右' },
  ];
  const keyChips: SceneNode[] = [];
  keyDefs.forEach((item, index) => {
    keyChips.push(
      shape('roundRect', { id: `gal-mz-key-${index + 1}-bg`, name: `键帽 ${index + 1}`, x: item.x, y: 52, width: 150, height: 62, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.line, width: 1.5 } }),
      t({ id: `gal-mz-key-${index + 1}-text`, name: `键帽文字 ${index + 1}`, x: item.x, y: 52, width: 150, height: 62, text: item.label, style: { fontSize: 21, fontWeight: 700, color: C.goldLight, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  });
  const flipCard = flip({
    id: 'gal-mz-flip', name: '迷宫路线翻转卡', x: 22, y: 392, width: 676, height: 150, radius: 18,
    titleSize: 19, bodySize: 14.5, hint: '点击翻面', shadow: softShadow,
    front: { title: '迷路提示 · 该往哪走？', body: '正面提示：先向下走一格，再一路向右、向上、向右、向下。', background: C.panel2, color: C.text, accent: C.blue },
    back: { title: '路线：下 → 右 → 上 → 右 → 下', body: '共 5 步：起点 0 ↓ 3 → 4 ↑ 1 → 2 ↓ 5 终点。', background: '#3A2A6B', color: '#FFF7E8', accent: C.mint },
  });
  const hintText = t({
    id: 'gal-mz-hint', name: '迷宫提示（初始隐藏）', x: 22, y: 552, width: 676, height: 28,
    text: '提示：先按 ↓ 进入下排，再按 → 到中格；撞墙不会前进。',
    visible: false,
    style: { fontSize: 15, fontWeight: 600, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const resetBtn = makeBtn({ id: 'gal-mz-reset', name: '重置迷宫按钮', label: '重置迷宫', x: 22, y: 590, width: 320, height: 56, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const hintBtn = makeBtn({ id: 'gal-mz-hint-btn', name: '提示开关按钮', label: '看 / 收提示', x: 366, y: 590, width: 300, height: 56, icon: 'lightbulb', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const sideGroup = group([
    shape('roundRect', { id: 'gal-mz-side-bg', name: '操作说明底板', x: 0, y: 0, width: 720, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-mz-side-bar', name: '操作说明色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.blue } }),
    t({ id: 'gal-mz-side-title', name: '操作说明标题', x: 22, y: 12, width: 600, height: 28, text: '方向键迷宫 · 操作说明', style: { fontSize: 17.5, fontWeight: 700, color: C.blue, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...keyChips,
    extReadout('gal-mz-step-dyn', '动态文本 · 已走步数', 22, 130, 300, 44, '已走 {{ext_maze_step}} 步', C.goldLight, 30),
    t({ id: 'gal-mz-state-dyn', name: '动态文本 · 迷宫状态', x: 330, y: 130, width: 370, height: 44, text: "状态：{{ext_maze_done == 'yes' ? '已通关' : '探索中'}}", style: { fontSize: 19, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mz-pos-dyn', name: '动态文本 · 当前位置', x: 22, y: 180, width: 660, height: 30, text: "当前位置：{{ext_maze_pos == '0' ? '起点' : ext_maze_pos == '5' ? '终点' : '格 ' + ext_maze_pos}}", style: { fontSize: 18, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mz-rules', name: '迷宫规则说明', x: 22, y: 222, width: 664, height: 156, text: '路线：左上角起点出发 → 向下 → 向右 → 向上 → 向右 → 向下，最少 5 步到右下角终点。\n两堵墙在上排左格与中格之间、下排中格与右格之间，撞墙只会在原地提示。\n按键盘方向键移动火箭；走错或不满意可点「重置迷宫」回到起点。', style: { fontSize: 16, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.75 } }),
    flipCard, hintText, resetBtn, hintBtn,
  ], { id: 'gal-mz-side', name: '迷宫操作说明面板', x: 1080, y: 236, width: 720, height: 654 });

  const confetti = effect({
    id: 'gal-mz-confetti', name: '迷宫通关彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.orange, '#FFFFFF'],
    count: 42, speed: 0.9, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-mz');
  add(p, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, boardGroup, sideGroup, confetti);

  // ---------- 移动逻辑：按当前位置分支
  const bumpActions = (): Action[] => [
    act.show('gal-mz-bump', 'pop'),
    act.audio('gal-audio-alert', false),
    act.wait(1100),
    act.hide('gal-mz-bump', 'fade'),
  ];
  const moveTo = (from: number, to: number): Action[] => [
    act.setVar('ext_maze_pos', String(to)),
    act.hide(`gal-mz-token-${from}`, 'fade'),
    act.show(`gal-mz-token-${to}`, 'pop'),
    act.addVar('ext_maze_step', '1'),
    act.audio('gal-audio-click', false),
    act.branch(
      when('ext_maze_pos', 'eq', '5'),
      [
        act.setVar('ext_maze_done', 'yes'),
        act.show('gal-mz-win', 'pop'),
        act.show('gal-mz-confetti', 'none'),
        act.audio('gal-audio-success', false),
      ],
      [],
    ),
  ];
  const keyActions = (moves: [number, number][]): Action[] => branchChain(
    moves.map(([from, to]) => ({ condition: when('ext_maze_pos', 'eq', String(from)), then: moveTo(from, to) })),
    bumpActions(),
  );

  wireBtn(hintBtn, [act.toggle('gal-mz-hint', 'drop'), act.audio('gal-audio-click', false)]);
  wireBtn(resetBtn, [
    act.setVar('ext_maze_pos', '0'),
    act.setVar('ext_maze_step', '0'),
    act.setVar('ext_maze_done', 'no'),
    act.hide('gal-mz-win', 'fade'),
    act.hide('gal-mz-bump', 'fade'),
    ...tokens.slice(1).map((token) => act.hide(token.id, 'fade')),
    act.show('gal-mz-token-0', 'pop'),
    act.audio('gal-audio-chime', false),
  ]);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(boardGroup, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  animate(sideGroup, 'riseIn', { startMode: 'delay', delay: 160, duration: 520 });
  animate(tokens[0], 'zoomIn', { startMode: 'delay', delay: 240, duration: 480 });
  animate(cells[5], 'pulseLoop', { startMode: 'delay', delay: 320, duration: 1900 });

  interact(p, 'pageEnter', [
    act.setVar('ext_maze_pos', '0'),
    act.setVar('ext_maze_step', '0'),
    act.setVar('ext_maze_done', 'no'),
    act.wait(700),
    act.show('gal-mz-tip', 'rise'),
  ]);
  interact(p, 'keyDown', keyActions([[0, 3], [1, 4], [2, 5]]), { key: 'ArrowDown' });
  interact(p, 'keyDown', keyActions([[3, 0], [4, 1], [5, 2]]), { key: 'ArrowUp' });
  interact(p, 'keyDown', keyActions([[2, 1], [4, 3]]), { key: 'ArrowLeft' });
  interact(p, 'keyDown', keyActions([[1, 2], [3, 4]]), { key: 'ArrowRight' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-mz-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-mz-tip', 'fade'), act.hide('gal-mz-hint', 'fade'), act.hide('gal-mz-bump', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第三关是按键迷宫。盘面是 2 行 3 列共六格：左上角是起点，右下角是终点。路线已经设计好：起点 0 向下到 3，向右到 4，向上到 1，向右到 2，再向下到 5，正好 5 步；两堵红色的墙分别挡在上排左格与中格之间、下排中格与右格之间，所以不能直接横穿。操作方式：按键盘方向键，火箭棋子会从当前格跳到相邻的下一格；每次移动都会隐藏旧棋子、在新格弹出棋子、步数加一，并更新右侧的「已走 x 步」「当前位置」和「状态」。如果按的方向撞墙或走出边界，页面会弹出红色「撞墙了，换个方向试试」提示并响提醒音，棋子不动。走到终点时变量写入已通关，弹出绿色通关横幅、撒彩带并响成功音；之后仍可继续走动，点「重置迷宫」会回到起点重新开始。右侧还放了一张翻转卡，正面是迷路提示，背面写着完整路线；下方的「看 / 收提示」按钮也会展开一句路线提示。方向键在本页被用于走迷宫，翻页请用底部的上一页 / 下一页按钮。',
    goal: '体验页面级 keyDown 事件配合变量与 branch 分支链实现的方向控制玩法，理解「当前位置 → 允许的移动 → 新位置 → 通关判断」的状态设计。',
    points: [
      '盘面为 2 × 3 六格，起点左上角、终点右下角，两堵墙分别挡在 0/1 之间与 4/5 之间；最短路线：下 → 右 → 上 → 右 → 下，共 5 步。',
      '四个方向键各绑定一条页面级 keyDown 交互：按 ext_maze_pos 的值走 branch 链判断能去哪一格，命中则移动，否则弹出撞墙提示。',
      '每次移动：setVariable 更新位置、隐藏旧棋子、在新格 show 弹出、步数加 1，并在位置为 5 时显示通关横幅与彩带。',
      '「重置迷宫」把位置与步数清零、恢复起点棋子；翻转卡与「看 / 收提示」提供路线提示。',
    ],
    question: '从起点走到终点最少要几步？如果在上排左格（0 号格）按向右键，会发生什么？',
    answer: '最少 5 步：下、右、上、右、下。在 0 号格按向右键会撞上 0 与 1 之间的墙，branch 链命中兜底分支，弹出「撞墙了」提示并响提醒音，棋子原地不动。',
    operation:
      '依次按 ↓ → ↑ → → ↓ 五步，把火箭从起点送到终点，观察步数、当前位置与状态文字；多按几次其他方向体验撞墙提示；点「重置迷宫」回到起点；点击翻转卡看路线；点「看 / 收提示」开关提示；按 H 开关快捷键提示、F 进入全屏；点击空白画布收起提示并停止声音。',
    transition: '迷宫走通了，下一关把控制权交给滑块：拖一拖三根滑块，调出理想的演示档位。',
    board: '迷宫口诀：先下再右上右再下，五步抵达终点格；遇墙只提示不前进，重置一键回起点。',
  });

  return p;
}

// ---------------------------------------------------------------- 15 玩法 04 滑块调参馆
function buildTunerPage(): Page {
  const p = page(
    'gal-tuner',
    '玩法 04 · 滑块调参馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1B1546', angle: 150 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const h = extHeader(
    'gal-tu', 15,
    '玩法 04 · 滑块调参馆 · 拖动三根滑块，调出理想演示',
    '滑块调参馆：拖一拖，调出你的演示档位',
    '三根滑块分别控制动画速度、正文字号与画面亮度。拖动后点「应用参数」，branch 会按组合给出档位建议；再点「试播动画」看预览。',
    '快捷键已就绪：F 全屏 · H 提示 · 拖动滑块实时写变量',
  );

  // ---------- 左侧：三根滑块 + 应用按钮
  const speedSlider = slider({
    id: 'gal-tu-speed', name: '动画速度滑块', x: 30, y: 90, width: 760, height: 96,
    label: '动画速度', min: 0, max: 100, step: 10, value: 50, unit: '%', decimals: 0, showValue: true,
    variableName: 'ext_tune_speed', syncFromVariable: true,
    trackColor: '#2F2760', fillColor: C.gold, thumbColor: C.goldLight, textColor: C.text, fontSize: 17,
  });
  const fontSlider = slider({
    id: 'gal-tu-font', name: '正文字号滑块', x: 30, y: 206, width: 760, height: 96,
    label: '正文字号', min: 14, max: 40, step: 2, value: 24, unit: 'px', decimals: 0, showValue: true,
    variableName: 'ext_tune_font', syncFromVariable: true,
    trackColor: '#2F2760', fillColor: C.mint, thumbColor: C.mintLight, textColor: C.text, fontSize: 17,
  });
  const brightSlider = slider({
    id: 'gal-tu-bright', name: '画面亮度滑块', x: 30, y: 322, width: 760, height: 96,
    label: '画面亮度', min: 40, max: 100, step: 5, value: 80, unit: '%', decimals: 0, showValue: true,
    variableName: 'ext_tune_bright', syncFromVariable: true,
    trackColor: '#2F2760', fillColor: C.blue, thumbColor: '#9CC8FF', textColor: C.text, fontSize: 17,
  });
  const configText = t({
    id: 'gal-tu-config', name: '动态文本 · 当前配置', x: 30, y: 440, width: 760, height: 40,
    text: '当前配置：速度 {{ext_tune_speed}}% · 字号 {{ext_tune_font}}px · 亮度 {{ext_tune_bright}}%',
    style: { fontFamily: MONO, fontSize: 21, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const applyBtn = makeBtn({ id: 'gal-tu-apply', name: '应用参数按钮', label: '应用参数（branch）', x: 30, y: 500, width: 380, height: 60, icon: 'zap', iconPosition: 'left', tone: 'gold', fontSize: 19, radius: 16 });
  const resetBtn = makeBtn({ id: 'gal-tu-reset', name: '恢复默认按钮', label: '恢复默认', x: 440, y: 500, width: 300, height: 60, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 19, radius: 16 });
  const levelText = t({
    id: 'gal-tu-level', name: '动态文本 · 档位建议', x: 30, y: 576, width: 760, height: 38,
    text: '档位建议：{{ext_tune_level}}',
    style: { fontSize: 22, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const panelHint = t({
    id: 'gal-tu-panel-hint', name: '调参建议提示', x: 30, y: 618, width: 760, height: 28,
    text: '推荐：课堂投影选「课堂讲解档」或「标准课堂档」；活动开场可试「高能演示档」。',
    style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const sliderPanel = group([
    shape('roundRect', { id: 'gal-tu-panel-bg', name: '参数面板底板', x: 0, y: 0, width: 820, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-tu-panel-bar', name: '参数面板色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-tu-panel-title', name: '参数面板标题', x: 22, y: 12, width: 500, height: 28, text: '参数面板 · 三根滑块', style: { fontSize: 17.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-tu-panel-sub', name: '参数面板说明', x: 22, y: 44, width: 700, height: 24, text: '拖动滑块实时写入变量，动态文本与档位建议会立刻更新', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    speedSlider, fontSlider, brightSlider, configText, applyBtn, resetBtn, levelText, panelHint,
  ], { id: 'gal-tu-panel', name: '滑块调参面板', x: 120, y: 236, width: 820, height: 654 });

  // ---------- 右侧：预览舞台 + 试播按钮
  const pvTag = t({ id: 'gal-tu-pv-tag', name: '预览区标签', x: 52, y: 66, width: 300, height: 24, text: '预览区 · 手动片段演示', style: { fontSize: 13, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false, letterSpacing: 0.6, lineHeight: 1.3 } });
  const pvTitle = t({ id: 'gal-tu-pv-title', name: '预览标题（手动片段）', x: 52, y: 96, width: 500, height: 52, text: '组件奇境 · 预览卡', style: { fontSize: 31, fontWeight: 800, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.25 } });
  const pvStar = shape('star', { id: 'gal-tu-pv-star', name: '预览星标（手动片段）', x: 630, y: 86, width: 104, height: 104, sides: 5, innerRadius: 0.45, fill: { type: 'solid', color: C.gold }, shadow: cardShadow });
  const pvBody = t({ id: 'gal-tu-pv-body', name: '预览正文（手动片段）', x: 52, y: 168, width: 620, height: 84, text: '拖动左侧滑块，再点「试播动画」：标题弹跳、星标旋转、正文上浮，三段手动片段同时播放。', style: { fontSize: 18, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.7 } });
  const pvBars = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `gal-tu-pv-bar-${index + 1}`, name: `预览柱 ${index + 1}`, x: 60 + index * 62, y: 268 + [60, 20, 44, 8][index], width: 40, height: [80, 120, 96, 132][index],
    radius: 8, fill: { type: 'solid', color: [C.gold, C.mint, C.blue, C.purple][index] }, opacity: 0.9,
  }));
  const stage = group([
    shape('roundRect', { id: 'gal-tu-stage-bg', name: '预览舞台底板', x: 0, y: 0, width: 776, height: 360, radius: 20, fill: { type: 'solid', color: '#120E28' }, stroke: { color: C.line, width: 1.5 }, shadow: softShadow }),
    pvTag, pvTitle, pvStar, pvBody, ...pvBars,
  ], { id: 'gal-tu-stage', name: '试播预览舞台', x: 22, y: 52, width: 776, height: 360 });
  const playBtn = makeBtn({ id: 'gal-tu-play', name: '试播动画按钮', label: '试播动画', x: 22, y: 436, width: 320, height: 58, icon: 'play', iconPosition: 'left', tone: 'gold', fontSize: 19, radius: 16 });
  const stopBtn = makeBtn({ id: 'gal-tu-stop', name: '停止动画按钮', label: '停止动画', x: 360, y: 436, width: 260, height: 58, icon: 'stop', iconPosition: 'left', tone: 'ghost', fontSize: 19, radius: 16 });
  const rhythmText = t({
    id: 'gal-tu-rhythm', name: '动态文本 · 参数解读', x: 22, y: 512, width: 776, height: 34,
    text: "{{ext_tune_speed >= 80 ? '节奏：快节奏演示' : ext_tune_speed >= 50 ? '节奏：标准节奏' : '节奏：慢速精讲'}} · {{ext_tune_font >= 30 ? '字号：大字号' : '字号：标准字号'}} · {{ext_tune_bright >= 85 ? '亮度：明亮' : '亮度：柔和'}}",
    style: { fontSize: 17, fontWeight: 700, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const stageHint = t({
    id: 'gal-tu-stage-hint', name: '预览说明', x: 22, y: 556, width: 776, height: 44,
    text: '预览区三件套：标题 pop、星标 spin、正文 riseIn，都是手动片段，由「试播动画 / 停止动画」两个按钮控制。',
    style: { fontSize: 14.5, fontWeight: 400, color: C.textMuted, valign: 'top', wrap: true, lineHeight: 1.6 },
  });
  const tunerHotspot = extHotspot('gal-tu-hs', '滑块变量热点', 748, 12, '变量', C.gold, '滑块拖动时会把数值写入 variableName 指定的变量；动态文本用 {{ext_tune_speed}} 读取变量并实时刷新，branch 再根据数值组合给出档位建议。', 'bottom', 42);
  const previewPanel = group([
    shape('roundRect', { id: 'gal-tu-pv-panel-bg', name: '预览面板底板', x: 0, y: 0, width: 820, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-tu-pv-panel-bar', name: '预览面板色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-tu-pv-panel-title', name: '预览面板标题', x: 22, y: 12, width: 500, height: 28, text: '效果预览 · 试播动画', style: { fontSize: 17.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    tunerHotspot, stage, playBtn, stopBtn, rhythmText, stageHint,
  ], { id: 'gal-tu-preview', name: '预览与试播面板', x: 980, y: 236, width: 820, height: 654 });

  const pvTitleClip = animate(pvTitle, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 520, name: '预览标题弹跳' });
  const pvStarClip = animate(pvStar, 'spin', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 900, name: '预览星标旋转' });
  const pvBodyClip = animate(pvBody, 'riseIn', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 520, name: '预览正文上浮' });

  const nav = extNavBar('gal-tu');
  add(p, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, sliderPanel, previewPanel);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(sliderPanel, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  animate(previewPanel, 'riseIn', { startMode: 'delay', delay: 180, duration: 520 });
  animate(pvStar, 'float', { startMode: 'delay', delay: 300, duration: 2600 });

  const ratingActions: Action[] = [
    act.branch(
      when('ext_tune_speed', 'gte', '80'),
      [
        act.branch(
          when('ext_tune_font', 'gte', '30'),
          [act.setVar('ext_tune_level', '沉浸演示档 · 大字号快节奏'), act.audio('gal-audio-success', false)],
          [act.setVar('ext_tune_level', '高能演示档 · 节奏优先'), act.audio('gal-audio-chime', false)],
        ),
      ],
      [
        act.branch(
          when('ext_tune_speed', 'gte', '50'),
          [
            act.branch(
              when('ext_tune_font', 'gte', '30'),
              [act.setVar('ext_tune_level', '课堂讲解档 · 大字号稳节奏'), act.audio('gal-audio-chime', false)],
              [act.setVar('ext_tune_level', '标准课堂档 · 均衡推荐'), act.audio('gal-audio-chime', false)],
            ),
          ],
          [
            act.branch(
              when('ext_tune_font', 'gte', '30'),
              [act.setVar('ext_tune_level', '慢速精讲档 · 适合逐字细读'), act.audio('gal-audio-sparkle', false)],
              [act.setVar('ext_tune_level', '轻量阅读档 · 先把速度调高'), act.audio('gal-audio-alert', false)],
            ),
          ],
        ),
      ],
    ),
  ];
  wireBtn(applyBtn, ratingActions);
  wireBtn(resetBtn, [
    act.setVar('ext_tune_speed', '50'),
    act.setVar('ext_tune_font', '24'),
    act.setVar('ext_tune_bright', '80'),
    act.setVar('ext_tune_level', '待评估'),
    act.audio('gal-audio-click', false),
  ]);
  interact(playBtn, 'click', [
    act.play(pvTitle.id, pvTitleClip.id),
    act.play(pvStar.id, pvStarClip.id),
    act.play(pvBody.id, pvBodyClip.id),
    act.audio('gal-audio-sparkle', false),
  ]);
  pressFx(playBtn);
  interact(stopBtn, 'click', [
    act.stop(pvTitle.id, pvTitleClip.id, true),
    act.stop(pvStar.id, pvStarClip.id, true),
    act.stop(pvBody.id, pvBodyClip.id, true),
    act.audio('gal-audio-click', false),
  ]);
  pressFx(stopBtn);

  interact(p, 'pageEnter', [
    act.setVar('ext_tune_speed', '50'),
    act.setVar('ext_tune_font', '24'),
    act.setVar('ext_tune_bright', '80'),
    act.setVar('ext_tune_level', '待评估'),
    act.wait(700),
    act.show('gal-tu-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-tu-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-tu-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第四关是滑块调参馆。左边三根滑块分别写入三个变量：动画速度 0 到 100、正文字号 14 到 40、画面亮度 40 到 100。拖动任意一根，中间「当前配置」的动态文本会立刻刷新，显示速度、字号与亮度的当前值。调好之后点「应用参数」：按钮里的 branch 先判断速度，大于等于 80 再判断字号，大于等于 30 给出「沉浸演示档」，否则是「高能演示档」；速度在 50 到 79 之间再判断字号，给出「课堂讲解档」或「标准课堂档」；低于 50 则给出「慢速精讲档」或「轻量阅读档」。每个档位还会播放不同提示音。点「恢复默认」会把三根滑块恢复成 50、24、80。右边是预览区：标题、星标、正文与四根小柱组成了一个小舞台，点「试播动画」会同时播放三段手动片段——标题弹跳、星标旋转、正文上浮；点「停止动画」让它们复位。动态文本还会按当前数值给出「快节奏 / 标准节奏 / 慢速精讲」等解读。右上角「变量」热点说明了滑块与动态文本的关系。',
    goal: '用三根滑块体验「拖动写变量 → 动态文本实时刷新 → 条件分支给建议 → 手动片段可播可停」的调参闭环，理解多条件嵌套分支的写法。',
    points: [
      '滑块拖动时写入 ext_tune_speed、ext_tune_font、ext_tune_bright 三个变量；「当前配置」动态文本实时刷新显示。',
      '「应用参数」用嵌套 branch 先判断速度档（≥80、≥50、其余），再判断字号档（≥30 与否），组合出六种档位建议并播放不同提示音。',
      '「恢复默认」把三根滑块与档位建议恢复到 50 / 24 / 80 / 待评估；「试播动画」同时播放 pop、spin、riseIn 三段手动片段，「停止动画」复位。',
      '右上角「变量」热点解释滑块变量与动态文本的绑定方式；预览区四根小柱是静态装饰，用于模拟图表元素。',
    ],
    question: '如果希望无论速度多慢，只要字号大于等于 30 就给出「大字号」建议，现在的分支要怎样调整？',
    answer: '现在的速度低于 50 时也会再判断字号档：字号 ≥ 30 给出「慢速精讲档」、否则「轻量阅读档」，已经满足；若想统一提示，可把低速分支的两个结果都改成带「大字号」字样的档位名称。',
    operation:
      '把速度拖到 90、字号拖到 34、亮度拖到 90，点「应用参数」看是否得到沉浸演示档；把速度拖到 60、字号 24，再点应用看标准课堂档；把速度拖到 30 看慢速精讲或轻量阅读；点「恢复默认」复位；点「试播动画」与「停止动画」；点右上角「变量」热点；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '参数调好了，最后一关玩手速与顺序：按 01 到 05 依次点亮五节组件链。',
    board: '调参口诀：速度定节奏，字号管阅读，亮度调氛围；拖完点应用，分支给建议。',
  });

  return p;
}

// ---------------------------------------------------------------- 16 玩法 05 顺序连点馆
function buildChainPage(): Page {
  const p = page(
    'gal-chain',
    '玩法 05 · 顺序连点馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1C1544', angle: 160 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-cn-glow', '连点馆环境光晕', 1320, 64, 480, 250, C.purple, 0.09);
  const h = extHeader(
    'gal-cn', 16,
    '玩法 05 · 顺序连点馆 · 按 01 → 05 点亮组件链',
    '顺序连点馆：按对顺序，点亮五节组件链',
    '五节组件链必须按 01 到 05 依次点亮：点对了亮灯进阶，点错了整条链熄灭重来。看准卡片编号，别手快。',
    '快捷键已就绪：F 全屏 · H 提示 · 按 01 到 05 顺序点亮',
  );

  const stepDefs = [
    { title: '准备文案', desc: '先定主题、受众与一句话结论，再列三行要点。', accent: C.gold, tone: 'gold' as BtnTone },
    { title: '放置文本', desc: '用主标题、正文与动态文本搭出清晰的信息层级。', accent: C.mint, tone: 'mint' as BtnTone },
    { title: '加入图表', desc: '为数据挑一张合适的图表：柱状、折线或环形。', accent: C.blue, tone: 'blue' as BtnTone },
    { title: '绑定交互', desc: '给按钮加点击动作与变量，让页面真正动起来。', accent: C.purple, tone: 'purple' as BtnTone },
    { title: '导出页面', desc: '预览无误后导出离线 HTML，发给学生或同事。', accent: C.orange, tone: 'gold' as BtnTone },
  ];
  const checks: TextNode[] = stepDefs.map((step, index) => badgeText(
    `gal-cn-check-${index + 1}`, `点亮标记 ${index + 1}`, 20, 198, 276, 40, '已点亮 ✓', C.green, C.ink, 16,
  ));

  const cards: GroupNode[] = [];
  const cardButtons: ButtonNode[] = [];
  stepDefs.forEach((step, index) => {
    const no = String(index + 1).padStart(2, '0');
    const button = makeBtn({
      id: `gal-cn-btn-${index + 1}`, name: `点亮 0${index + 1} 按钮`, label: `点亮 ${no}`,
      x: 20, y: 254, width: 276, height: 56, icon: 'zap', iconPosition: 'left', tone: step.tone, fontSize: 18, radius: 16,
    });
    interact(button, 'click', [
      act.addVar('ext_chain_try', '1'),
      act.branch(
        when('ext_chain', 'eq', String(index)),
        [
          act.setVar('ext_chain', String(index + 1)),
          act.show(checks[index].id, 'pop'),
          ...(index === 4
            ? [
                act.setVar('ext_chain_done', 'yes'),
                act.show('gal-cn-win', 'pop'),
                act.show('gal-cn-confetti', 'none'),
                act.audio('gal-audio-success', false),
              ]
            : [act.audio('gal-audio-chime', false)]),
        ],
        [
          act.setVar('ext_chain', '0'),
          ...checks.map((check) => act.hide(check.id, 'fade')),
          act.audio('gal-audio-alert', false),
          act.show('gal-cn-toast', 'pop'),
          act.wait(1200),
          act.hide('gal-cn-toast', 'fade'),
        ],
      ),
    ], { condition: when('ext_chain_done', 'neq', 'yes') });
    pressFx(button);
    cardButtons.push(button);

    const card = group([
      shape('roundRect', { id: `gal-cn-card-${index + 1}-bg`, name: '组件链卡片底板', x: 0, y: 0, width: 316, height: 330, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
      shape('rect', { id: `gal-cn-card-${index + 1}-bar`, name: '组件链卡片色条', x: 0, y: 0, width: 6, height: 330, radius: 3, fill: { type: 'solid', color: step.accent } }),
      extReadout(`gal-cn-card-${index + 1}-no`, '步骤编号', 20, 14, 72, 46, no, step.accent, 34),
      t({ id: `gal-cn-card-${index + 1}-title`, name: '步骤标题', x: 100, y: 16, width: 196, height: 44, text: step.title, style: { fontSize: 22, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `gal-cn-card-${index + 1}-desc`, name: '步骤说明', x: 20, y: 74, width: 276, height: 114, text: step.desc, style: { fontSize: 15, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.65 } }),
      checks[index], button,
    ], { id: `gal-cn-card-${index + 1}`, name: `组件链卡片 ${no}`, x: 120 + index * 341, y: 290, width: 316, height: 330 });
    cards.push(card);
  });

  const toast = badgeText('gal-cn-toast', '顺序错误提示', 560, 232, 800, 44, '顺序断了！请从 01 重新开始', C.red, '#FFFFFF', 18);
  const winBanner = badgeText('gal-cn-win', '组件链通关横幅', 460, 636, 1000, 52, '顺序全对！五节组件链全部点亮', C.mint, C.ink, 22);

  const resetBtn = makeBtn({ id: 'gal-cn-reset', name: '重新开始按钮', label: '重新开始（清零）', x: 1320, y: 86, width: 320, height: 60, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  wireBtn(resetBtn, [
    act.setVar('ext_chain', '0'),
    act.setVar('ext_chain_try', '0'),
    act.setVar('ext_chain_done', 'no'),
    ...checks.map((check) => act.hide(check.id, 'fade')),
    act.hide('gal-cn-win', 'fade'),
    act.hide('gal-cn-toast', 'fade'),
    act.audio('gal-audio-click', false),
  ]);
  const bottomGroup = group([
    shape('roundRect', { id: 'gal-cn-bottom-bg', name: '连点进度底板', x: 0, y: 0, width: 1680, height: 182, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-cn-bottom-bar', name: '连点进度色条', x: 0, y: 0, width: 6, height: 182, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-cn-bottom-title', name: '连点进度标题', x: 20, y: 12, width: 600, height: 28, text: '连点进度 · 顺序规则', style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extReadout('gal-cn-chain-dyn', '动态文本 · 连点进度', 20, 42, 520, 48, '连点进度：{{ext_chain}} / 5', C.goldLight, 32),
    t({ id: 'gal-cn-try-dyn', name: '动态文本 · 尝试次数', x: 560, y: 56, width: 300, height: 32, text: '尝试 {{ext_chain_try}} 次', style: { fontSize: 18, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-cn-bottom-hint', name: '顺序规则说明', x: 20, y: 104, width: 1200, height: 56, text: '必须按 01 → 02 → 03 → 04 → 05 的顺序点亮；点错任意一节，已点亮的灯会全部熄灭。看准每张卡片上的编号再出手。', style: { fontSize: 15.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.6 } }),
    resetBtn,
  ], { id: 'gal-cn-bottom', name: '连点进度与规则面板', x: 120, y: 706, width: 1680, height: 182 });

  const confetti = effect({
    id: 'gal-cn-confetti', name: '组件链通关彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.orange, '#FFFFFF'],
    count: 44, speed: 0.9, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-cn');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, ...cards, toast, winBanner, bottomGroup, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  cards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 100 + index * 60, duration: 460 }));
  animate(bottomGroup, 'riseIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  interact(p, 'pageEnter', [
    act.setVar('ext_chain', '0'),
    act.setVar('ext_chain_try', '0'),
    act.setVar('ext_chain_done', 'no'),
    act.wait(700),
    act.show('gal-cn-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-cn-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-cn-tip', 'fade'), act.hide('gal-cn-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第五关是顺序连点馆。页面中间五张卡片排成一排，分别是 01 准备文案、02 放置文本、03 加入图表、04 绑定交互、05 导出页面，正好是一页课件的标准制作顺序。玩法很简单：从 01 开始按编号依次点「点亮」按钮。点对了，卡片上会弹出绿色的「已点亮 ✓」标记并响提示音，底部的「连点进度 x / 5」随之更新；点到 05 时整条组件链全亮，弹出通关横幅、撒彩带并响成功音。如果点错顺序，比如 01 还没亮就点了 03，整条链会立刻熄灭：五张卡片的灯全部隐藏、进度与状态归零、弹出红色「顺序断了」提示并响提醒音，等一秒提示自动消失，你可以从 01 重新开始。底部会记录「尝试 x 次」供对比。右上角「重新开始（清零）」按钮可以随时把进度、尝试次数和所有灯清零。通关后按钮不再响应，想看完整过程可以点清零重来。',
    goal: '体验「有序点击」玩法：用变量记录当前进度，每次点击都用 condition 与 branch 判断是否按顺序，并理解错误时统一复位的反馈设计。',
    points: [
      '五节组件链顺序：01 准备文案 → 02 放置文本 → 03 加入图表 → 04 绑定交互 → 05 导出页面，正是数据课件的标准制作流程。',
      '每次点击先把尝试次数加 1，再用 branch 判断 ext_chain 是否等于「编号减 1」：相等则写入新进度并点亮；否则清零、熄灭全部灯、弹出提醒。',
      '点亮到 05 时设置通关变量、显示通关横幅、播放彩带与成功音；之后由条件禁止再次触发。',
      '「重新开始（清零）」把进度、尝试次数和通关状态一起复位，便于重新挑战。',
    ],
    question: '如果把 03「加入图表」和 02「放置文本」的编号对调，玩法逻辑需要改哪几处？',
    answer: '把第三张卡片按钮的 expected 条件从 2 改成 1、第二张从 1 改成 2，并同步调整卡片编号文案与提示顺序即可；变量判断本身按「当前进度等于编号减一」的规则不变。',
    operation:
      '按 01 到 05 的顺序依次点击「点亮」按钮，观察绿色标记、进度数字与通关横幅；重置后故意先点 03，观察灯熄灭、红色提示与提醒音；再按正确顺序通关；点「重新开始（清零）」重来；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '玩法互动馆的五关全部体验完毕。下一章走进行业场景馆：把今天的玩法用到商业汇报、电商、代码教学与科学实验里。',
    board: '连点口诀：编号顺序不能乱，点对亮灯错全暗；进度变量管判断，通关彩带撒满天。',
  });

  return p;
}

// ---------------------------------------------------------------- 17 章节 06 行业场景馆
function buildIndustryIntroPage(): Page {
  const p = page(
    'gal-industry-intro',
    '章节 06 · 行业场景馆',
    { type: 'gradient', color: C.bgDeep, color2: '#1B1546', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-ii-glow', '行业馆环境光晕', 1320, 72, 480, 280, C.mint, 0.09);
  const h = extHeader(
    'gal-ii', 17,
    '章节 06 · 行业场景馆 · 把组件用进真实业务',
    '行业场景馆：五个行业，同一套组件',
    '商业汇报、电商教学、代码教学、调研计票、科学实验——换的是场景与说法，靠的还是文本、图表、题型与交互这套积木。',
    '快捷键已就绪：F 全屏 · 1–5 直达五个行业 · H 提示',
  );

  const cardDefs: {
    id: string; name: string; icon: string; title: string; desc: string; accent: string;
    tone: BtnTone; label: string; gotoPage: string;
  }[] = [
    { id: 'gal-ii-card-report', name: '行业卡 · 商业汇报', icon: 'chartLine', title: '商业汇报', desc: '四个 KPI、一张柱状图、三段口径标签和一道填空题，学会用一页看板讲清季度经营。', accent: C.gold, tone: 'gold', label: '去汇报', gotoPage: 'gal-report' },
    { id: 'gal-ii-card-shop', name: '行业卡 · 电商教学', icon: 'tag', title: '电商教学', desc: '排序详情页模块、配对卖点与用户心理、选择题检验首屏原则，读懂一张详情页的转化链路。', accent: C.mint, tone: 'mint', label: '去开店', gotoPage: 'gal-shop' },
    { id: 'gal-ii-card-code', name: '行业卡 · 代码教学', icon: 'components', title: '代码教学', desc: '读代码预测输出、翻卡核对循环结果、滑块改写变量，再答一道字符串拼接易错题。', accent: C.blue, tone: 'blue', label: '去写码', gotoPage: 'gal-code-lab' },
    { id: 'gal-ii-card-vote', name: '行业卡 · 调研计票', icon: 'users', title: '调研计票', desc: '三个选项现场投票，票数实时跳动；点「公布结果」看领先者，样本满 10 票亮起达标徽章。', accent: C.purple, tone: 'purple', label: '去计票', gotoPage: 'gal-vote' },
    { id: 'gal-ii-card-science', name: '行业卡 · 科学实验', icon: 'flask', title: '科学实验', desc: '排序实验步骤、配对四类变量、拖动温度滑块看现象，再用选择题检验控制变量法。', accent: C.orange, tone: 'gold', label: '去做实验', gotoPage: 'gal-science' },
  ];

  const cards: GroupNode[] = [];
  cardDefs.forEach((def, index) => {
    const result = missionCard({
      id: def.id, name: def.name, x: 120 + index * 340, y: 260, width: 320, height: 380,
      accent: def.accent, icon: def.icon, title: def.title, desc: def.desc,
      button: { id: `${def.id}-go`, label: def.label, tone: def.tone },
    });
    cards.push(result.card);
    if (result.button) wireBtn(result.button, [act.goto(def.gotoPage), act.audio('gal-audio-chime', false)]);
  });

  const flowProps: SceneNode[] = [
    shape('roundRect', { id: 'gal-ii-flow-bg', name: '行业套路底板', x: 0, y: 0, width: 1680, height: 220, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-ii-flow-bar', name: '行业套路色条', x: 0, y: 0, width: 6, height: 220, radius: 3, fill: { type: 'solid', color: C.blue } }),
    t({ id: 'gal-ii-flow-title', name: '行业套路标题', x: 24, y: 14, width: 900, height: 28, text: '行业通用套路 · 数据 → 洞察 → 行动', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  const flowDefs = [
    { x: 24, icon: 'chartBar', color: C.gold, title: '① 先亮数据', desc: '用 KPI 卡片、图表与样本量，把事实稳稳摆到台面上。' },
    { x: 432, icon: 'lightbulb', color: C.mint, title: '② 再给洞察', desc: '一句话说清数据背后的结论与原因，别让听众自己猜。' },
    { x: 840, icon: 'rocket', color: C.blue, title: '③ 最后给行动', desc: '给出可执行的下一步建议，说清楚谁在什么时候做什么。' },
  ];
  flowDefs.forEach((item, index) => {
    flowProps.push(
      icon({ id: `gal-ii-flow-icon-${index + 1}`, name: '行业套路图标', x: item.x, y: 56, width: 42, height: 42, icon: item.icon, color: item.color, strokeWidth: 2 }),
      t({ id: `gal-ii-flow-name-${index + 1}`, name: '行业套路标题', x: item.x + 54, y: 50, width: 320, height: 30, text: item.title, style: { fontSize: 18.5, fontWeight: 700, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `gal-ii-flow-desc-${index + 1}`, name: '行业套路说明', x: item.x + 54, y: 86, width: 330, height: 112, text: item.desc, style: { fontSize: 15, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.65 } }),
    );
  });
  const startBtn = makeBtn({ id: 'gal-ii-start', name: '从商业汇报开始按钮', label: '从商业汇报开始', x: 1296, y: 76, width: 360, height: 68, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 22, radius: 18 });
  wireBtn(startBtn, [act.goto('gal-report'), act.audio('gal-audio-chime', false)]);
  flowProps.push(
    t({ id: 'gal-ii-flow-ready', name: '开始提示', x: 1296, y: 34, width: 360, height: 30, text: '准备好就从商业汇报开始', style: { fontSize: 16, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    startBtn,
    t({ id: 'gal-ii-flow-time', name: '行业馆用时提示', x: 1296, y: 160, width: 360, height: 30, text: '五站各约 2 分钟 · 可跳关', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  );
  const flowGroup = group(flowProps, { id: 'gal-ii-flow', name: '行业通用套路面板', x: 120, y: 668, width: 1680, height: 220 });

  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, ...cards, flowGroup);

  enterHeader(h);
  cards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 100 + index * 70, duration: 480 }));
  animate(flowGroup, 'riseIn', { startMode: 'delay', delay: 440, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2200 });

  interact(p, 'pageEnter', [act.wait(700), act.show('gal-ii-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ii-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-report')], { key: '1' });
  interact(p, 'keyDown', [act.goto('gal-shop')], { key: '2' });
  interact(p, 'keyDown', [act.goto('gal-code-lab')], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-vote')], { key: '4' });
  interact(p, 'keyDown', [act.goto('gal-science')], { key: '5' });
  interact(p, 'backgroundClick', [act.hide('gal-ii-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第六章「行业场景馆」。第五章我们玩的是游戏，这一章把同一套组件搬进真实行业：商业汇报、电商教学、代码教学、调研计票与科学实验。五张卡片从左到右排开：商业汇报用四个 KPI、一张柱状图、三段标签和一道填空题讲清季度经营；电商教学用拖拽排序、连线配对和选择题拆解详情页的转化链路；代码教学让你读代码预测输出、翻卡核对循环、拖滑块改写变量；调研计票给出三个选项现场投票，票数实时跳动，样本满 10 票亮起达标徽章；科学实验则排序步骤、配对四类变量、调温度滑块看现象。每张卡片的「去…」按钮都可直接跳转；悬停会抬起，按下会回弹，点击还会响提示音。也可以直接点右下角「从商业汇报开始」，或按数字键 1 到 5 直达对应行业。底部给出行业通用套路：先亮数据、再给洞察、最后给行动——无论哪一行，汇报与教学都逃不开这三步。按 H 可显示快捷键提示，按 F 进入全屏。',
    goal: '了解五个行业场景分别用到哪些组件与交互，掌握「数据 → 洞察 → 行动」的通用表达套路，并能用按钮或数字键 1–5 直达任意行业页。',
    points: [
      '五个行业页：商业汇报看板、电商详情页、代码实验室、调研计票站、科学实验台，全部复用前面学过的节点与交互。',
      '行业套路：先用 KPI、图表或样本亮出数据，再用一句话给出洞察，最后给出可执行的下一步行动。',
      '入口：五张行业卡各自带跳转按钮；底部「从商业汇报开始」进入第一站；数字键 1–5 直达各行业；H 开关提示、F 全屏。',
      '这一章之后是挑战与复盘馆：限时抢答、找不同、结业测验、知识地图与创作工坊，把整座展馆收束成一次完整闯关。',
    ],
    question: '做一次三分钟的商业汇报，用「数据 → 洞察 → 行动」的套路应该分别说什么？',
    answer: '数据：营收、毛利率等关键数字与图表；洞察：一句话说明增长来自哪里、有什么风险；行动：下一步做什么、谁来做、什么时候完成。',
    operation:
      '点击五张行业卡上的按钮或右下角「从商业汇报开始」进入第一站；按数字键 1–5 直达五个行业页；按 F 进入全屏、按 H 开关快捷键提示；点击空白画布收起提示并停止声音。',
    transition: '先走进第一站商业汇报：看四个 KPI、读一张柱状图，再用一道填空题验证你有没有读懂增长。',
    board: '行业口诀：先亮数据讲事实，一句话给洞察，行动建议落到人。',
  });

  return p;
}

// ---------------------------------------------------------------- 18 行业 01 商业汇报看板
function buildReportPage(): Page {
  const p = page(
    'gal-report',
    '行业 01 · 商业汇报看板',
    { type: 'gradient', color: C.bgDeep, color2: '#18143F', angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-rp-glow', '汇报看板环境光晕', 1320, 70, 480, 250, C.gold, 0.09);
  const h = extHeader(
    'gal-rp', 18,
    '行业 01 · 商业汇报 · 把数据讲成一句话',
    '商业汇报：从数据看板到一句话结论',
    '四个 KPI 看结果，柱状图看季度结构，三段标签看结论、口径与建议；最后用一道填空题检验你是否读懂了增长。',
    '快捷键已就绪：F 全屏 · H 提示 · 先读图表再做填空',
    1180,
  );

  // ---------- KPI 卡片
  const kpiDefs = [
    { id: 'gal-rp-kpi-1', name: 'KPI 卡 · 年度营收', icon: 'chartLine', accent: C.gold, label: '年度营收（2025）', value: '¥1,280 万', delta: '同比 +28.0%' },
    { id: 'gal-rp-kpi-2', name: 'KPI 卡 · 毛利率', icon: 'chartPie', accent: C.mint, label: '毛利率', value: '42.3%', delta: '同比 +2.1 pt' },
    { id: 'gal-rp-kpi-3', name: 'KPI 卡 · 复购率', icon: 'refresh', accent: C.blue, label: '复购率', value: '36.8%', delta: '同比 +4.4 pt' },
    { id: 'gal-rp-kpi-4', name: 'KPI 卡 · 客单价', icon: 'user', accent: C.purple, label: '客单价', value: '¥186', delta: '同比 +6.2%' },
  ];
  const kpiCards: GroupNode[] = kpiDefs.map((item, index) => group([
    shape('roundRect', { id: `${item.id}-bg`, name: 'KPI 卡底板', x: 0, y: 0, width: 400, height: 116, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('roundRect', { id: `${item.id}-icbg`, name: 'KPI 图标底', x: 16, y: 18, width: 48, height: 48, radius: 14, fill: { type: 'solid', color: item.accent, opacity: 0.16 }, stroke: { color: item.accent, width: 1.5 } }),
    icon({ id: `${item.id}-icon`, name: 'KPI 图标', x: 25, y: 27, width: 30, height: 30, icon: item.icon, color: item.accent, strokeWidth: 2 }),
    t({ id: `${item.id}-label`, name: 'KPI 名称', x: 76, y: 10, width: 306, height: 24, text: item.label, style: { fontSize: 14.5, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extReadout(`${item.id}-value`, 'KPI 数值', 76, 32, 306, 42, item.value, item.accent, 31),
    t({ id: `${item.id}-delta`, name: 'KPI 同比', x: 76, y: 78, width: 306, height: 24, text: item.delta, style: { fontSize: 13.5, fontWeight: 700, color: C.green, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: item.id, name: item.name, x: 120 + index * 420, y: 212, width: 400, height: 116 }));

  // ---------- 柱状图：季度营收
  const barChart = chart({
    id: 'gal-rp-bar', name: '季度营收柱状图', x: 120, y: 346, width: 500, height: 314,
    chartType: 'bar', title: '季度营收（万元）· 2025',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '营收', values: [260, 300, 340, 380], color: C.gold }],
    options: { ...extChartBase(), showValues: true, fontSize: 12, titleSize: 18, valueSuffix: ' 万' },
    shadow: cardShadow,
  });

  // ---------- 填空题：读懂增长
  const fillNode = fillBlank({
    id: 'gal-rp-fill', name: '读数据填空题', x: 650, y: 346, width: 560, height: 314,
    prefix: '读数据 · 2 空', question: '2025 年营收 1280 万元，2024 年为 1000 万元，同比增长 ____%；四个季度中最高的是第 ____ 季度。',
    blanks: [
      { id: 'gal-rp-fill-b1', label: '第 1 空 · 同比增速', placeholder: '填整数', answers: ['28', '28%', '28.0', '28.0%'], width: 96 },
      { id: 'gal-rp-fill-b2', label: '第 2 空 · 最高季度', placeholder: '填数字', answers: ['4', '四', 'Q4', '第四季度', '四季度'], width: 96 },
    ],
    explanation: '同比增长 =（1280 − 1000）÷ 1000 = 28%；Q1 到 Q4 分别为 260、300、340、380 万元，Q4 最高。',
    correctText: '两空全对！你已经读懂这张看板。', wrongText: '再算算：增速看增量占比，最高季度看四根柱子。',
    variableName: 'ext_report_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });

  // ---------- 标签页：结论 / 口径 / 建议
  const tabsNode = tabs({
    id: 'gal-rp-tabs', name: '汇报结论标签页', x: 1240, y: 346, width: 560, height: 314,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'gal-rp-tab-1', label: '结论', icon: 'target', title: '结论：量价齐升，Q4 创新高', body: '营收 1280 万元，同比 +28%；Q4 单季 380 万元为全年最高，毛利率升至 42.3%。' },
      { id: 'gal-rp-tab-2', label: '口径', icon: 'info', title: '口径：示例数据，单位万元', body: '营收 = 260 + 300 + 340 + 380 = 1280；同比 =（1280 − 1000）÷ 1000 = 28%；毛利率为季度加权值。' },
      { id: 'gal-rp-tab-3', label: '建议', icon: 'rocket', title: '下一步：把 Q4 打法复制到 Q1', body: '① 复盘 Q4 促销节奏；② 抓复购率与客单价；③ 每周跟踪毛利率波动。' },
    ],
    style: {
      accent: C.gold, cardBg: C.panel2, cardBorder: C.line, tabBg: '#2A2158', activeTabColor: C.goldLight,
      tabColor: C.textMuted, titleColor: C.text, bodyColor: C.textSoft, tabRadius: 12, cardRadius: 20,
      fontSize: 14.5, titleSize: 20, tabSize: 16,
    },
  });
  interact(tabsNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  // ---------- 底部：汇报三步法 + 生成结论
  const flowGroup = group([
    shape('roundRect', { id: 'gal-rp-flow-bg', name: '汇报三步法底板', x: 0, y: 0, width: 1680, height: 208, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-rp-flow-bar', name: '汇报三步法色条', x: 0, y: 0, width: 6, height: 208, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-rp-flow-title', name: '汇报三步法标题', x: 24, y: 12, width: 700, height: 28, text: '汇报三步法 · 把数据讲成一句话', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'gal-rp-step-1-bg', name: '三步卡 1 底板', x: 24, y: 50, width: 216, height: 98, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.line, width: 1.5 } }),
    t({ id: 'gal-rp-step-1-title', name: '三步卡 1 标题', x: 38, y: 58, width: 188, height: 26, text: '① 数据', style: { fontSize: 16.5, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-rp-step-1-desc', name: '三步卡 1 说明', x: 38, y: 86, width: 188, height: 54, text: '先亮 KPI 与图表，让事实说话', style: { fontSize: 13.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.5 } }),
    shape('roundRect', { id: 'gal-rp-step-2-bg', name: '三步卡 2 底板', x: 260, y: 50, width: 216, height: 98, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.line, width: 1.5 } }),
    t({ id: 'gal-rp-step-2-title', name: '三步卡 2 标题', x: 274, y: 58, width: 188, height: 26, text: '② 洞察', style: { fontSize: 16.5, fontWeight: 700, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-rp-step-2-desc', name: '三步卡 2 说明', x: 274, y: 86, width: 188, height: 54, text: '一句话说出结论与原因', style: { fontSize: 13.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.5 } }),
    shape('roundRect', { id: 'gal-rp-step-3-bg', name: '三步卡 3 底板', x: 496, y: 50, width: 216, height: 98, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.line, width: 1.5 } }),
    t({ id: 'gal-rp-step-3-title', name: '三步卡 3 标题', x: 510, y: 58, width: 188, height: 26, text: '③ 行动', style: { fontSize: 16.5, fontWeight: 700, color: '#9CC8FF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-rp-step-3-desc', name: '三步卡 3 说明', x: 510, y: 86, width: 188, height: 54, text: '给出下一步建议与负责人', style: { fontSize: 13.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.5 } }),
    t({ id: 'gal-rp-flow-hint', name: '汇报口诀', x: 24, y: 158, width: 720, height: 32, text: '口诀：先给结论，再给证据，最后给动作；口径写在明处。', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-rp-status', name: '动态文本 · 答题状态', x: 790, y: 26, width: 320, height: 30, text: "答题状态：{{ext_report_fill == '1' ? '已答对，结论可信' : '先完成上方填空'}}", style: { fontSize: 16.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    // 按钮与隐藏结论在下方创建后加入
  ], { id: 'gal-rp-flow', name: '汇报三步法面板', x: 120, y: 680, width: 1680, height: 208 });

  const conclusionBtn = makeBtn({ id: 'gal-rp-conclude', name: '生成一句话结论按钮', label: '生成一句话结论', x: 790, y: 70, width: 320, height: 58, icon: 'sparkles', iconPosition: 'left', tone: 'gold', fontSize: 18, radius: 16 });
  const remindText = t({
    id: 'gal-rp-remind', name: '未答题提醒（初始隐藏）', x: 790, y: 140, width: 320, height: 28,
    text: '先答对上面的填空题，再生成结论', visible: false,
    style: { fontSize: 14, fontWeight: 600, color: C.red, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const conclusionText = t({
    id: 'gal-rp-conclusion', name: '一句话结论（初始隐藏）', x: 1120, y: 24, width: 540, height: 156,
    text: '一句话结论：2025 年营收 1280 万元、同比增长 28%，Q4 单季 380 万元创全年新高；下一步把 Q4 的促销与复购打法复制到 Q1。',
    visible: false,
    background: { type: 'solid', color: '#2A2158' }, radius: 14, padding: 12,
    style: { fontSize: 16, fontWeight: 600, color: C.goldLight, valign: 'middle', wrap: true, lineHeight: 1.65 },
  });
  const resultHotspot = extHotspot('gal-rp-hs', '汇报口诀热点', 1620, 14, '口诀', C.gold, '汇报口诀：先给结论，再给证据，最后给动作；数据要能被追问，口径要写在明处。', 'left', 42);
  flowGroup.children.push(conclusionBtn, remindText, conclusionText, resultHotspot);

  const sparkles = effect({
    id: 'gal-rp-sparkles', name: '结论生成星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, '#FFFFFF'],
    count: 36, speed: 0.85, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-rp');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, ...kpiCards, barChart, fillNode, tabsNode, flowGroup, sparkles);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  kpiCards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 80 + index * 50, duration: 440 }));
  animate(barChart, 'chartReveal', { startMode: 'delay', delay: 160, duration: 820 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 210, duration: 480 });
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 260, duration: 480 });
  animate(flowGroup, 'riseIn', { startMode: 'delay', delay: 340, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(conclusionBtn, [
    act.branch(
      when('ext_report_fill', 'eq', '1'),
      [
        act.show('gal-rp-conclusion', 'pop'),
        act.hide('gal-rp-remind', 'fade'),
        act.show('gal-rp-sparkles', 'none'),
        act.audio('gal-audio-success', false),
      ],
      [act.show('gal-rp-remind', 'pop'), act.audio('gal-audio-alert', false)],
    ),
  ]);

  interact(p, 'pageEnter', [act.setVar('ext_report_fill', '0'), act.wait(700), act.show('gal-rp-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-rp-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-rp-tip', 'fade'), act.hide('gal-rp-remind', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第一站是商业汇报。上方四张 KPI 卡片先给结果：2025 年营收 1280 万元、同比 +28.0%；毛利率 42.3%、同比 +2.1 个百分点；复购率 36.8%；客单价 186 元。中间左侧是一张柱状图，展示四个季度营收：Q1 260 万、Q2 300 万、Q3 340 万、Q4 380 万，四个季度加起来正好 1280 万，Q4 最高。中间是读数据填空题：同比增长百分之多少？按（1280 − 1000）÷ 1000 等于 28%，填 28；四个季度中最高的是第 4 季度。答对后下方状态文字会变成「已答对，结论可信」。右侧标签页有结论、口径、建议三页：结论是量价齐升、Q4 创新高；口径说明数据是示例、单位万元、同比怎么算；建议是复盘 Q4 促销、抓复购与客单价、跟踪毛利率。底部是汇报三步法：先数据、再洞察、最后行动。做完填空后点「生成一句话结论」，branch 会检查填空变量：答对就弹出结论卡片、撒星光并响成功音；没答对则提示先完成填空。右上角「口诀」热点可点击查看汇报口诀。',
    goal: '读懂一个最小商业看板：KPI、图表、口径与建议；会用填空验证数据结论，并能用 branch 按答题状态生成「一句话结论」。',
    points: [
      '四个 KPI：年度营收 ¥1,280 万（+28.0%）、毛利率 42.3%（+2.1pt）、复购率 36.8%（+4.4pt）、客单价 ¥186（+6.2%）。',
      '柱状图数据：Q1 260、Q2 300、Q3 340、Q4 380 万元，合计 1280 万元；同比增长率 =（1280 − 1000）÷ 1000 = 28%。',
      '填空题两空答案：28 与 4；答对后变量 ext_report_fill 变为 1，底部状态文字同步更新。',
      '「生成一句话结论」用 branch 判断 ext_report_fill 是否等于 1：是则显示结论卡片、播星光与成功音；否则提示先完成填空。',
    ],
    question: '如果 2025 年营收是 1280 万元，但同比增速只有 14%，那么 2024 年营收大约是多少？',
    answer: '2024 年营收 ≈ 1280 ÷ 1.14 ≈ 1123 万元；本页示例中 2024 年为 1000 万元，所以增速是 28%。',
    operation:
      '阅读四张 KPI 卡片；点击柱状图下方区域查看数据（可双击试听点击音）；在填空题两空分别输入 28 与 4 并提交；切换右侧「结论 / 口径 / 建议」三个标签；点「生成一句话结论」查看结论卡片与星光；故意不答就点击结论按钮看提醒；点右上角「口诀」热点；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '看懂了一份看板，下一站把镜头拉近到一张商品详情页：怎么让用户在三秒内停下、五分钟内下单。',
    board: '汇报口诀：先亮数据摆事实，一句洞察点关键，行动建议落到人。',
  });

  return p;
}

// ---------------------------------------------------------------- 19 行业 02 电商详情页
function buildShopPage(): Page {
  const p = page(
    'gal-shop',
    '行业 02 · 电商详情页',
    { type: 'gradient', color: C.bgDeep, color2: '#191442', angle: 145 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-shop-glow', '详情页环境光晕', 64, 620, 400, 280, C.mint, 0.07);
  const h = extHeader(
    'gal-shop', 19,
    '行业 02 · 电商教学 · 一张详情页的转化链路',
    '电商详情页：五步讲清一件好物',
    '从主图到优惠，详情页每一屏都在回答一个购买疑问。先把五个模块按顺序排好，再把卖点与用户心理配对，最后做一道首屏选择题。',
    '快捷键已就绪：F 全屏 · H 提示 · 排序配对选择各一题',
    1180,
  );

  const shopHotspot = extHotspot('gal-shop-hs', '转化口诀热点', 1792, 164, '转化', C.mint, '详情页转化口诀：主图抓注意力 → 场景引共鸣 → 细节建信任 → 评价降风险 → 优惠促下单；每一屏只回答一个购买疑问。', 'left', 44);

  // ---------- 左：拖拽排序（五步模块）
  const sortableNode = sortable({
    id: 'gal-shop-sort', name: '详情页模块排序题', x: 120, y: 240, width: 520, height: 630,
    prompt: '拖拽排序：把详情页模块按转化顺序排好',
    items: [
      { id: 'gal-shop-sort-1', text: '首屏主图与核心卖点' },
      { id: 'gal-shop-sort-2', text: '使用场景与痛点' },
      { id: 'gal-shop-sort-3', text: '细节参数与材质' },
      { id: 'gal-shop-sort-4', text: '用户评价与背书' },
      { id: 'gal-shop-sort-5', text: '价格优惠与下单引导' },
    ],
    correctOrder: ['gal-shop-sort-1', 'gal-shop-sort-2', 'gal-shop-sort-3', 'gal-shop-sort-4', 'gal-shop-sort-5'],
    orientation: 'vertical', shuffle: true, variableName: 'ext_shop_sort',
    explanation: '先抓注意力（主图卖点），再让用户对号入座（场景痛点），确认细节，用评价降低风险，最后用价格与优惠推动下单。',
    correctText: '排序正确！这就是详情页的转化链路。', wrongText: '顺序还不对：先抓注意力，最后再谈价格。',
    style: {
      promptColor: C.text, itemBg: '#2A2158', itemBorder: C.line, itemTextColor: C.text,
      activeBg: '#3A2F7A', activeBorder: C.gold, correctColor: C.green, wrongColor: C.red,
      accent: C.gold, fontSize: 16, radius: 14,
    },
  });

  // ---------- 中：连线配对（模块 ↔ 心理）
  const matchingNode = matching({
    id: 'gal-shop-match', name: '详情页模块与心理配对题', x: 680, y: 240, width: 520, height: 510,
    prompt: '配对：详情页模块 ↔ 用户心理', leftTitle: '模块', rightTitle: '作用',
    pairs: [
      { id: 'gal-shop-match-1', left: '主图', right: '3 秒抓住注意力' },
      { id: 'gal-shop-match-2', left: '场景图', right: '让用户对号入座' },
      { id: 'gal-shop-match-3', left: '用户评价', right: '降低决策风险' },
      { id: 'gal-shop-match-4', left: '限时优惠', right: '推动立即下单' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'ext_shop_match',
    explanation: '主图抢注意力，场景图让用户代入，评价降低风险，优惠推动下单。',
    correctText: '展馆配对全对！', wrongText: '还有配错：想一想每一屏在回答哪个购买疑问。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      activeColor: '#3A2F7A', correctColor: C.green, wrongColor: C.red, accent: C.gold, fontSize: 16, radius: 20,
    },
  });

  // ---------- 右上：首屏选择题
  const quizNode = quiz({
    id: 'gal-shop-quiz', name: '详情页首屏选择题', x: 1240, y: 240, width: 560, height: 400,
    prefix: '电商判断 · 单选', question: '详情页首屏最该出现什么？',
    options: [
      { id: 'gal-shop-quiz-opt1', text: '品牌故事长文', correct: false },
      { id: 'gal-shop-quiz-opt2', text: '核心卖点 + 场景主图', correct: true },
      { id: 'gal-shop-quiz-opt3', text: '全部参数表格', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '首屏只有 3 秒注意力：核心卖点与场景主图最优先；品牌长文、参数表放到后面承接。',
    correctText: '回答正确！首屏先让人停下，再谈细节。', wrongText: '再想想：首屏的目标是「3 秒内让人停下」。',
    variableName: 'ext_shop_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 17, questionSize: 21, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  // ---------- 右下：定价心理翻转卡
  const flipNode = flip({
    id: 'gal-shop-flip', name: '定价心理翻转卡', x: 1240, y: 660, width: 560, height: 210, radius: 20,
    titleSize: 20, bodySize: 15, hint: '点击翻面', shadow: cardShadow,
    front: { title: '定价心理：为什么常写 ¥199 而不是 ¥200？', body: '先别翻面：只差 1 元，为什么感觉差很多？', background: C.panel2, color: C.text, accent: C.gold },
    back: { title: '答案：左位数字效应 + 尾数定价', body: '199 的首位是 1，感觉落在「一百多」；200 像跨过一道坎。再配合「限时 24 小时」更容易促成下单。', background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight },
  });

  const nav = extNavBar('gal-shop');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, shopHotspot, sortableNode, matchingNode, quizNode, flipNode);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(sortableNode, 'riseIn', { startMode: 'delay', delay: 100, duration: 500 });
  animate(matchingNode, 'riseIn', { startMode: 'delay', delay: 160, duration: 500 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 220, duration: 480 });
  animate(flipNode, 'riseIn', { startMode: 'delay', delay: 280, duration: 480 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  interact(p, 'pageEnter', [
    act.setVar('ext_shop_quiz', '0'),
    act.setVar('ext_shop_sort', '0'),
    act.setVar('ext_shop_match', '0'),
    act.wait(700),
    act.show('gal-shop-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-shop-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-shop-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第二站是电商教学。左侧是一道拖拽排序题：一张好详情页有五个模块，正确顺序是——首屏主图与核心卖点、使用场景与痛点、细节参数与材质、用户评价与背书、价格优惠与下单引导。请拖动左侧卡片调整顺序，排好后松手会自动判题。中间是连线配对题：把主图、场景图、用户评价、限时优惠和右侧的作用一一连起来——主图 3 秒抓住注意力，场景图让用户对号入座，用户评价降低决策风险，限时优惠推动立即下单。右上是选择题：详情页首屏最该出现什么？答案是「核心卖点 + 场景主图」，因为首屏只有 3 秒注意力，品牌长文与参数表应该放到后面。右下是一张翻转卡，正面问为什么常写 199 而不是 200，翻面能看到答案：左位数字效应加尾数定价，再配合限时优惠更容易促成下单。页面右上角「转化」热点总结了整条转化链路。这三道题答对后会写入各自变量，方便后续统计。',
    goal: '用排序、配对与选择题复盘详情页的转化链路：先抓注意力，再让用户代入、建立信任，最后用优惠推动下单。',
    points: [
      '详情页五模块顺序：首屏主图与核心卖点 → 使用场景与痛点 → 细节参数与材质 → 用户评价与背书 → 价格优惠与下单引导。',
      '模块与心理配对：主图抓注意力、场景图让用户对号入座、评价降低风险、限时优惠推动下单。',
      '首屏原则：3 秒内让人停下，核心卖点与场景主图优先；品牌故事与参数表后置。',
      '定价心理：¥199 利用左位数字效应与尾数定价；限时优惠制造紧迫感，但要注意真实性与合规。',
    ],
    question: '如果把「用户评价」放到「价格优惠」之后，会对转化产生什么影响？',
    answer: '用户通常先要确认「值不值得信、适不适合我」，再看价格；如果评价被放到最后，用户在建立信任之前就看到价格，容易直接离开，转化率会下降。',
    operation:
      '拖动左侧五个模块排成正确顺序；在中间配对题中依次点击左右卡片完成四组配对；在选择题中选择「核心卖点 + 场景主图」；点击右下翻转卡查看定价心理答案；点击右上角「转化」热点；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '看完商品页，下一站走进代码教室：读三行代码，先预测输出，再运行验证。',
    board: '详情页口诀：主图抢注意，场景引共鸣，细节建信任，评价降风险，优惠促下单。',
  });

  return p;
}

// ---------------------------------------------------------------- 20 行业 03 代码教学实验室
function buildCodeLabPage(): Page {
  const p = page(
    'gal-code-lab',
    '行业 03 · 代码教学实验室',
    { type: 'gradient', color: C.bgDeep, color2: '#161440', angle: 150 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-cd-glow', '代码实验室环境光晕', 60, 600, 380, 280, C.blue, 0.07);
  const h = extHeader(
    'gal-cd', 20,
    '行业 03 · 代码教学 · 先预测，再运行，最后改一改',
    '代码实验室：读懂三行代码，预测运行结果',
    '三段 JavaScript 小代码分别演示变量计算、循环累加与字符串拼接。先读代码，把预测写进填空或选进选择题，再看解析。',
    '快捷键已就绪：F 全屏 · H 提示 · 先预测再揭晓，可重试',
    1180,
  );

  // ---------- 左列：价格合计代码 + 预测填空
  const code1 = codeBlock({
    id: 'gal-cd-code-1', name: '价格合计代码块', x: 120, y: 220, width: 660, height: 300,
    language: 'javascript', filename: 'price.js', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [4, 5],
    code: [
      '// 单价 199 元，买 3 件',
      'const price = 199;',
      'const count = 3;',
      'const total = price * count;',
      'console.log(`合计：¥${total}`);',
    ].join('\n'),
    style: {
      background: C.ink, headerBg: '#221B4A', headerColor: C.mintLight, textColor: C.textSoft,
      lineNumberColor: C.textFaint, accent: C.gold, fontSize: 14.5, lineHeight: 1.7, radius: 18, padding: 14,
    },
  });
  interact(code1, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const fillNode = fillBlank({
    id: 'gal-cd-fill', name: '预测输出填空题', x: 120, y: 540, width: 660, height: 340,
    prefix: '预测输出 · JavaScript', question: '运行 price.js 后，控制台会输出：合计：¥____（只填数字）。',
    blanks: [
      { id: 'gal-cd-fill-b1', label: '第 1 空 · total 的值', placeholder: '输入数字', answers: ['597'], width: 140 },
    ],
    explanation: 'price = 199，count = 3，total = 199 × 3 = 597；模板字符串把 597 拼进「合计：¥」里。',
    correctText: '预测正确！199 × 3 = 597。', wrongText: '再算一遍：199 × 3 是多少？',
    variableName: 'ext_code_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });

  // ---------- 中列：循环累加代码 + 翻卡 + 滑块
  const code2 = codeBlock({
    id: 'gal-cd-code-2', name: '循环累加代码块', x: 800, y: 220, width: 440, height: 300,
    language: 'javascript', filename: 'sum.js', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [3, 5],
    code: [
      'let sum = 0;',
      'for (let i = 1; i <= 5; i += 1) {',
      '  sum += i;',
      '}',
      'console.log(sum);',
    ].join('\n'),
    style: {
      background: C.ink, headerBg: '#221B4A', headerColor: C.mintLight, textColor: C.textSoft,
      lineNumberColor: C.textFaint, accent: C.gold, fontSize: 13.5, lineHeight: 1.72, radius: 18, padding: 14,
    },
  });
  interact(code2, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const flipNode = flip({
    id: 'gal-cd-flip', name: '循环结果翻转卡', x: 800, y: 540, width: 440, height: 210, radius: 18,
    titleSize: 19, bodySize: 14.5, hint: '点击翻面', shadow: cardShadow,
    front: { title: '循环累加：sum 最后是多少？', body: '先别翻面：1 + 2 + 3 + 4 + 5 = ?', background: C.panel2, color: C.text, accent: C.mint },
    back: { title: '答案：15', body: '循环 5 次把 1 到 5 依次加到 sum：1 → 3 → 6 → 10 → 15。', background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight },
  });

  const countSlider = slider({
    id: 'gal-cd-slider', name: '件数滑块', x: 800, y: 758, width: 440, height: 92,
    label: '试着改 count（件）', min: 0, max: 10, step: 1, value: 3, unit: '件', decimals: 0, showValue: true,
    variableName: 'ext_code_count', syncFromVariable: true,
    trackColor: '#2F2760', fillColor: C.gold, thumbColor: C.goldLight, textColor: C.text, fontSize: 15,
  });
  const totalDyn = extText('gal-cd-total-dyn', '动态文本 · total 计算', 800, 852, 440, 36, 'total = 199 × {{ext_code_count}} = ¥{{ext_code_count * 199}}', C.goldLight, 18, { mono: true, weight: 700, align: 'left' });

  // ---------- 右列：易错题 + 写代码习惯
  const quizNode = quiz({
    id: 'gal-cd-quiz', name: '字符串拼接易错题', x: 1260, y: 220, width: 540, height: 420,
    prefix: '易错题 · 单选', question: "在 JavaScript 里，`let n = '6'; n + 2` 的结果是什么？",
    options: [
      { id: 'gal-cd-quiz-opt1', text: "'62'（字符串拼接）", correct: true },
      { id: 'gal-cd-quiz-opt2', text: '8（数值相加）', correct: false },
      { id: 'gal-cd-quiz-opt3', text: '报错：类型不一致', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: "字符串参与的加法是拼接：'6' + 2 → '62'；要得到 8，先写 Number(n) + 2。",
    correctText: "答对了！'6' + 2 得到字符串 '62'。", wrongText: '再想想：只要有一边是字符串，加号就变成拼接。',
    variableName: 'ext_code_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const tipsGroup = group([
    shape('roundRect', { id: 'gal-cd-tips-bg', name: '写代码习惯底板', x: 0, y: 0, width: 540, height: 210, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-cd-tips-bar', name: '写代码习惯色条', x: 0, y: 0, width: 6, height: 210, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-cd-tips-title', name: '写代码习惯标题', x: 20, y: 12, width: 380, height: 28, text: '写代码的三个小习惯', style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-cd-tips-list', name: '写代码习惯清单', x: 20, y: 48, width: 420, height: 146, text: '① 先读输入与输出，再逐行跟踪变量。\n② 用注释写下每一步的中间值。\n③ 改动一个变量，立刻预测并验证结果。', style: { fontSize: 15.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.9 } }),
    extHotspot('gal-cd-hs', '调试口诀热点', 474, 14, '调试', C.mint, '调试口诀：先预测、再运行、对比差异；把每次变量的中间值写下来，比盯着错误信息更快找到原因。', 'bottom', 42),
  ], { id: 'gal-cd-tips', name: '写代码习惯面板', x: 1260, y: 660, width: 540, height: 210 });

  const nav = extNavBar('gal-cd');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, code1, fillNode, code2, flipNode, countSlider, totalDyn, quizNode, tipsGroup);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(code1, 'riseIn', { startMode: 'delay', delay: 100, duration: 480 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 150, duration: 480 });
  animate(code2, 'riseIn', { startMode: 'delay', delay: 180, duration: 480 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 120, duration: 480 });
  animate(flipNode, 'riseIn', { startMode: 'delay', delay: 230, duration: 480 });
  animate(countSlider, 'riseIn', { startMode: 'delay', delay: 270, duration: 440 });
  animate(totalDyn, 'fadeIn', { startMode: 'delay', delay: 300, duration: 420 });
  animate(tipsGroup, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  interact(p, 'pageEnter', [
    act.setVar('ext_code_fill', '0'),
    act.setVar('ext_code_quiz', '0'),
    act.setVar('ext_code_count', '3'),
    act.wait(700),
    act.show('gal-cd-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-cd-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-cd-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第三站是代码教学实验室。左上是一段 JavaScript：单价 price 等于 199，件数 count 等于 3，total 等于 price 乘 count，最后一行用模板字符串打印「合计：¥」加上 total。先别急着看答案，自己算：199 乘 3 是多少？把结果 597 填进左下填空题的输入框里提交，答对会变绿、答错可以重试。中上是一段循环代码：sum 从 0 开始，for 循环让 i 从 1 走到 5，每次把 i 加到 sum 里，循环结束打印 sum。先心算 1 到 5 的和，再点中间的翻转卡核对——答案是 15，过程是 1、3、6、10、15。中间下面的滑块用来演示「改一个变量会怎样」：拖动件数滑块，下面的动态文本会实时算出 total 等于 199 乘件数，比如件数拖到 5 就是 995。右上是一道易错题：let n 等于字符串 6，n 加 2 的结果是字符串 62 而不是 8，因为只要有一边是字符串，加号就变成拼接。右下是写代码的三个小习惯与「调试」热点，提醒大家先预测再运行、写下中间值、改一处就验证一次。',
    goal: '通过读代码、预测输出、翻卡核对与滑块实验，理解变量赋值、循环累加与字符串拼接三个基础概念，养成「先预测再运行」的调试习惯。',
    points: [
      'price.js：price = 199，count = 3，total = 199 × 3 = 597；模板字符串输出「合计：¥597」。',
      'sum.js：for 循环把 1 到 5 依次加到 sum，最终 sum = 15。',
      '滑块演示：total = 199 × count，拖动 count 滑块时动态文本用表达式实时计算并显示结果。',
      "易错点：'6' + 2 是字符串拼接得到 '62'；要相加需先 Number(n) + 2。",
    ],
    question: '如果把 price.js 里的 count 改成 5，total 会变成多少？如果只想改一个变量，应该改哪一行？',
    answer: '只改第 3 行 const count = 3 为 5，total 就会变成 199 × 5 = 995；（也可以在滑块上把 count 拖到 5 观察动态文本的变化）。',
    operation:
      '读 price.js 并在填空题输入 597；读 sum.js 后点击翻转卡核对答案 15；拖动件数滑块观察 total 动态文本变化；完成字符串拼接选择题；点「调试」热点查看调试口诀；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '代码读懂了，下一站换个场景：给三个口味现场投票，看票数实时跳动、用 branch 判断领先者。',
    board: '代码口诀：先读输入后跟踪，中间值要写注释；改一处就测一次，字符串加号会拼接。',
  });

  return p;
}

// ---------------------------------------------------------------- 21 行业 04 调研计票站
function buildVotePage(): Page {
  const p = page(
    'gal-vote',
    '行业 04 · 调研计票站',
    { type: 'gradient', color: C.bgDeep, color2: '#1A1445', angle: 150 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-vt-glow', '计票站环境光晕', 64, 620, 380, 280, C.gold, 0.07);
  const h = extHeader(
    'gal-vt', 21,
    '行业 04 · 调研计票 · 现场投票，实时统计',
    '调研计票站：三个选项，实时排名',
    '给三个口味各投一票，看票数实时跳动；点「公布结果」用 branch 判断是否达标并弹出结果，再试试点「重新投票」清零重来。',
    '快捷键已就绪：F 全屏 · H 提示 · 每人可投多票',
    1180,
  );

  // ---------- 左：三张候选卡
  const voteDefs = [
    { key: 'a', id: 'gal-vt-cand-a', name: '经典原味', icon: 'star', accent: C.gold, tone: 'gold' as BtnTone, desc: '茶香醇厚、接受度最高，适合第一次尝试的人。', label: '投经典原味', varName: 'ext_vote_a' },
    { key: 'b', id: 'gal-vt-cand-b', name: '低糖茉莉', icon: 'leaf', accent: C.mint, tone: 'mint' as BtnTone, desc: '低糖清爽，瞄准健康人群与午后场景。', label: '投低糖茉莉', varName: 'ext_vote_b' },
    { key: 'c', id: 'gal-vt-cand-c', name: '气泡青提', icon: 'zap', accent: C.blue, tone: 'blue' as BtnTone, desc: '气泡口感新奇，更容易在社交平台出圈。', label: '投气泡青提', varName: 'ext_vote_c' },
  ];
  const candCards: GroupNode[] = [];
  voteDefs.forEach((def, index) => {
    const iconNode = icon({ id: `${def.id}-icon`, name: '候选图标', x: 38, y: 36, width: 36, height: 36, icon: def.icon, color: def.accent, strokeWidth: 2 });
    const iconClip = animate(iconNode, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '投票图标弹跳' });
    const voteBtn = makeBtn({ id: `${def.id}-btn`, name: '投票按钮', label: def.label, x: 24, y: 432, width: 242, height: 60, icon: 'thumbsUp', iconPosition: 'left', tone: def.tone, fontSize: 18, radius: 16 });
    interact(voteBtn, 'click', [
      act.addVar(def.varName, '1'),
      act.addVar('ext_vote_total', '1'),
      act.setVar('ext_vote_result', 'no'),
      act.play(iconNode.id, iconClip.id),
      act.audio('gal-audio-click', false),
      act.branch(
        when('ext_vote_total', 'gte', '10'),
        [act.show('gal-vt-enough', 'pop'), act.audio('gal-audio-sparkle', false)],
        [],
      ),
    ]);
    pressFx(voteBtn);
    const card = group([
      shape('roundRect', { id: `${def.id}-bg`, name: '候选卡底板', x: 0, y: 0, width: 290, height: 530, radius: 20, fill: { type: 'solid', color: C.panel2 }, stroke: { color: C.line, width: 1.5 }, shadow: softShadow }),
      shape('roundRect', { id: `${def.id}-icbg`, name: '候选图标底', x: 24, y: 22, width: 64, height: 64, radius: 18, fill: { type: 'solid', color: def.accent, opacity: 0.16 }, stroke: { color: def.accent, width: 1.5 } }),
      iconNode,
      t({ id: `${def.id}-name`, name: '候选名称', x: 24, y: 98, width: 242, height: 36, text: def.name, style: { fontSize: 22, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${def.id}-desc`, name: '候选说明', x: 24, y: 138, width: 242, height: 64, text: def.desc, style: { fontSize: 14, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.55 } }),
      extReadout(`${def.id}-count`, '动态文本 · 票数', 24, 212, 242, 68, `{{${def.varName}}} 票`, def.accent, 54),
      extText(`${def.id}-pct`, '动态文本 · 占比', 24, 288, 242, 30, `占比 {{ext_vote_total == '0' ? '0' : round(${def.varName} * 100 / ext_vote_total)}}%`, C.mint, 16.5, { weight: 600 }),
      extText(`${def.id}-note`, '候选备注', 24, 330, 242, 24, '可重复投票', C.textMuted, 13.5, { align: 'center' }),
      voteBtn,
    ], { id: def.id, name: `候选卡 · ${def.name}`, x: 20 + index * 315, y: 64, width: 290, height: 530 });
    candCards.push(card);
  });

  const candsGroup = group([
    shape('roundRect', { id: 'gal-vt-cands-bg', name: '投票区底板', x: 0, y: 0, width: 960, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-vt-cands-bar', name: '投票区色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-vt-cands-title', name: '投票区标题', x: 20, y: 12, width: 600, height: 28, text: '现场投票 · 点击卡片按钮投票', style: { fontSize: 17.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...candCards,
    t({ id: 'gal-vt-cands-hint', name: '投票规则提示', x: 20, y: 606, width: 900, height: 26, text: '投票规则：三个口味可重复投票；票数达到 10 票会亮起「样本达标」徽章。', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-vt-cands', name: '候选人投票面板', x: 120, y: 236, width: 960, height: 654 });

  // ---------- 右：计票台
  const publishBtn = makeBtn({ id: 'gal-vt-publish', name: '公布结果按钮', label: '公布结果（branch）', x: 22, y: 152, width: 320, height: 60, icon: 'trophy', iconPosition: 'left', tone: 'gold', fontSize: 18, radius: 16 });
  const resetBtn = makeBtn({ id: 'gal-vt-reset', name: '重新投票按钮', label: '重新投票', x: 360, y: 152, width: 300, height: 60, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const enoughBadge = badgeText('gal-vt-enough', '样本达标徽章', 430, 10, 248, 42, '样本已达标（≥10 票）', C.mint, C.ink, 15);
  const toast = badgeText('gal-vt-toast', '未投票提示', 22, 486, 656, 46, '还没有票，先投一票再公布', C.red, '#FFFFFF', 17);
  const resultText = t({
    id: 'gal-vt-result', name: '计票结果横幅（初始隐藏）', x: 22, y: 486, width: 656, height: 46,
    text: "公布结果：{{ext_vote_a >= ext_vote_b && ext_vote_a >= ext_vote_c ? '经典原味' : ext_vote_b >= ext_vote_c ? '低糖茉莉' : '气泡青提'}} 领先（共 {{ext_vote_total}} 票）",
    visible: false,
    background: { type: 'solid', color: C.mint }, radius: 23, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const voteFlip = flip({
    id: 'gal-vt-flip', name: '样本量小贴士翻转卡', x: 22, y: 276, width: 656, height: 190, radius: 18,
    titleSize: 19, bodySize: 14.5, hint: '点击翻面', shadow: softShadow,
    front: { title: '样本量小贴士：10 票能说明问题吗？', body: '先别翻面：如果只问了 3 个人，结果可信吗？', background: C.panel2, color: C.text, accent: C.gold },
    back: { title: '答案：样本越小，波动越大', body: '10 票只够演示趋势；正式调研要说明样本量、抽样方式与误差范围，并注明「示例数据」。', background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight },
  });
  const voteHotspot = extHotspot('gal-vt-hs', '计票规则热点', 22, 560, '计票规则', C.gold, '计票规则：三个选项各有一个计数器变量，投票时同时给对应选项和总票数加 1；「公布结果」用 branch 判断总票数是否达标并弹出结果，领先者在动态文本里用表达式比较三个变量得出。', 'right', 42);
  const boardGroup = group([
    shape('roundRect', { id: 'gal-vt-board-bg', name: '计票台底板', x: 0, y: 0, width: 700, height: 654, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-vt-board-bar', name: '计票台色条', x: 0, y: 0, width: 6, height: 654, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-vt-board-title', name: '计票台标题', x: 22, y: 12, width: 390, height: 28, text: '计票台 · 实时统计', style: { fontSize: 17.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    enoughBadge,
    extReadout('gal-vt-total', '动态文本 · 总票数', 22, 44, 500, 48, '总票数：{{ext_vote_total}} 票', C.goldLight, 30),
    extText('gal-vt-leader', '动态文本 · 当前领先', 22, 100, 656, 34, "当前领先：{{ext_vote_total == '0' ? '待公布' : ext_vote_a >= ext_vote_b && ext_vote_a >= ext_vote_c ? '经典原味' : ext_vote_b >= ext_vote_c ? '低糖茉莉' : '气泡青提'}}", C.mint, 20, { weight: 700 }),
    publishBtn, resetBtn,
    extText('gal-vt-explain', '动态文本 · 公布状态', 22, 226, 656, 34, "{{ext_vote_total == '0' ? '还没有人投票，先点左侧卡片按钮投出第一票。' : ext_vote_result == 'yes' ? '结果已公布：样本共 ' + ext_vote_total + ' 票，可点「重新投票」清零。' : '已收集 ' + ext_vote_total + ' 票，点「公布结果」看看谁领先。'}}", C.textSoft, 16),
    voteFlip, toast, resultText, voteHotspot,
    t({ id: 'gal-vt-hs-hint', name: '计票规则提示文字', x: 74, y: 560, width: 560, height: 42, text: '点击查看计票规则与 branch 比较方式', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-vt-tie-hint', name: '并列说明', x: 22, y: 612, width: 656, height: 28, text: '提示：得票相同时按「经典原味 → 低糖茉莉 → 气泡青提」顺序取先。', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-vt-board', name: '计票台面板', x: 1100, y: 236, width: 700, height: 654 });

  const confetti = effect({
    id: 'gal-vt-confetti', name: '样本达标彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.orange, '#FFFFFF'],
    count: 42, speed: 0.9, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-vt');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, candsGroup, boardGroup, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(candsGroup, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  animate(boardGroup, 'riseIn', { startMode: 'delay', delay: 160, duration: 520 });
  candCards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 140 + index * 60, duration: 440 }));
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(publishBtn, [
    act.branch(
      when('ext_vote_total', 'eq', '0'),
      [act.show('gal-vt-toast', 'pop'), act.audio('gal-audio-alert', false), act.wait(1200), act.hide('gal-vt-toast', 'fade')],
      [
        act.setVar('ext_vote_result', 'yes'),
        act.branch(
          when('ext_vote_total', 'gte', '10'),
          [act.show('gal-vt-result', 'pop'), act.show('gal-vt-confetti', 'none'), act.audio('gal-audio-success', false)],
          [act.show('gal-vt-result', 'pop'), act.audio('gal-audio-chime', false)],
        ),
      ],
    ),
  ]);
  wireBtn(resetBtn, [
    act.setVar('ext_vote_a', '0'),
    act.setVar('ext_vote_b', '0'),
    act.setVar('ext_vote_c', '0'),
    act.setVar('ext_vote_total', '0'),
    act.setVar('ext_vote_result', 'no'),
    act.hide('gal-vt-result', 'fade'),
    act.hide('gal-vt-enough', 'fade'),
    act.hide('gal-vt-toast', 'fade'),
    act.audio('gal-audio-click', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_vote_a', '0'),
    act.setVar('ext_vote_b', '0'),
    act.setVar('ext_vote_c', '0'),
    act.setVar('ext_vote_total', '0'),
    act.setVar('ext_vote_result', 'no'),
    act.wait(700),
    act.show('gal-vt-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-vt-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-vt-tip', 'fade'), act.hide('gal-vt-toast', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第四站是调研计票站。左边三张候选卡片分别代表三种口味：经典原味、低糖茉莉、气泡青提。每张卡片上有一个「投一票」按钮：点一下，对应选项的票数加 1、总票数也加 1、卡片图标弹一下并响点击音，同时卡片上的大数字和占比会立刻刷新；每点一票，之前公布的结果会失效，需要重新公布。右边的计票台实时显示总票数和当前领先者：领先者不是写死的，而是用表达式比较三个候选的票数得出的；得票相同时按「经典原味 → 低糖茉莉 → 气泡青提」顺序取先。总票数达到 10 票时，右上角会亮起「样本已达标」徽章并响星光音。点「公布结果」：如果一票都没有，会弹出红色提醒；否则显示结果横幅并写着领先者与总票数，满 10 票时还会撒彩带、响成功音。点「重新投票」会把三个选项票数、总票数与公布状态全部清零。右侧翻转卡解释了样本量的意义。',
    goal: '体验「多点累加 + 实时排名 + 达标判定」的投票计票场景，理解多个变量同时累加、表达式比较以及 branch 按阈值给出不同反馈的写法。',
    points: [
      '三个选项对应三个计数变量，每投一票：对应变量加 1、总票数加 1、图标播放弹跳、音效反馈。',
      '动态文本用表达式实时比较三个变量得出领先者；得票相同时按固定顺序取先。',
      '「公布结果」用 branch 判断总票数：为 0 时提示未投票；1–9 票显示结果并响提示音；≥10 票时显示结果、撒彩带并响成功音。',
      '「重新投票」把三个选项票数、总票数与公布状态清零；翻转卡与热点说明样本量与计票规则。',
    ],
    question: '如果页面上的总票数是 12 票，经典原味 4 票、低糖茉莉 4 票、气泡青提 4 票，点「公布结果」会显示谁领先？',
    answer: '按并列规则取先，显示「经典原味领先（共 12 票）」；这也是为什么正式调研要公开并列的处理规则与样本量。',
    operation:
      '为三个口味各投几票，观察票数、占比与图标弹跳；投满 10 票看「样本已达标」徽章；点「公布结果」查看结果横幅与彩带；点「重新投票」清零；点击翻转卡看样本量小贴士；点「计票规则」热点；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '计票结束，下一站走进科学实验室：把实验步骤排好、把变量配对，再拖动温度滑块看现象。',
    board: '计票口诀：一票一加数，占比实时算；达标亮徽章，并列按序判。',
  });

  return p;
}

// ---------------------------------------------------------------- 22 行业 05 科学实验台
function buildSciencePage(): Page {
  const p = page(
    'gal-science',
    '行业 05 · 科学实验台',
    { type: 'gradient', color: C.bgDeep, color2: '#171842', angle: 155 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-sc-glow', '实验台环境光晕', 1320, 60, 480, 240, C.orange, 0.07);
  const h = extHeader(
    'gal-sc', 22,
    '行业 05 · 跨学科实验 · 变量、步骤与安全',
    '科学实验台：先把步骤排对，再动手实验',
    '一节实验课有严格顺序：排序、配对、调参，再用滑块观察「温度对反应速率」的模拟结果。',
    '快捷键已就绪：F 全屏 · H 提示 · 拖动滑块看模拟现象',
    1180,
  );

  // ---------- 左：实验步骤排序
  const sortableNode = sortable({
    id: 'gal-sc-sort', name: '科学探究步骤排序题', x: 120, y: 240, width: 520, height: 630,
    prompt: '拖拽排序：把科学探究步骤排成正确顺序',
    items: [
      { id: 'gal-sc-sort-1', text: '提出问题与假设' },
      { id: 'gal-sc-sort-2', text: '检查器材与安全' },
      { id: 'gal-sc-sort-3', text: '设计变量与记录表' },
      { id: 'gal-sc-sort-4', text: '按步骤实验观察' },
      { id: 'gal-sc-sort-5', text: '分析数据得结论' },
    ],
    correctOrder: ['gal-sc-sort-1', 'gal-sc-sort-2', 'gal-sc-sort-3', 'gal-sc-sort-4', 'gal-sc-sort-5'],
    orientation: 'vertical', shuffle: true, variableName: 'ext_sci_sort',
    explanation: '科学探究：先提出问题与假设，确认安全与器材，设计变量与记录表，再动手实验，最后分析数据得出结论。',
    correctText: '排序正确！这就是科学探究的完整流程。', wrongText: '顺序还不对：假设和设计要在动手之前。',
    style: {
      promptColor: C.text, itemBg: '#2A2158', itemBorder: C.line, itemTextColor: C.text,
      activeBg: '#3A2F7A', activeBorder: C.gold, correctColor: C.green, wrongColor: C.red,
      accent: C.gold, fontSize: 16, radius: 14,
    },
  });

  // ---------- 中：四类变量配对 + 温度滑块
  const matchingNode = matching({
    id: 'gal-sc-match', name: '四类变量配对题', x: 680, y: 240, width: 520, height: 440,
    prompt: '配对：四类变量 ↔ 定义', leftTitle: '变量', rightTitle: '定义',
    pairs: [
      { id: 'gal-sc-match-1', left: '自变量', right: '我们主动改变的量' },
      { id: 'gal-sc-match-2', left: '因变量', right: '随自变量变化的量' },
      { id: 'gal-sc-match-3', left: '控制变量', right: '必须保持不变的量' },
      { id: 'gal-sc-match-4', left: '对照组', right: '不接受处理的参照组' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'ext_sci_match',
    explanation: '自变量是被改变的量，因变量被观测，控制变量保持不变，对照组不处理。',
    correctText: '四类变量全对！', wrongText: '还有配错：想一想谁会变、谁会看、谁不变、谁参照。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      activeColor: '#3A2F7A', correctColor: C.green, wrongColor: C.red, accent: C.gold, fontSize: 16, radius: 20,
    },
  });

  const tempSlider = slider({
    id: 'gal-sc-slider', name: '加热温度滑块', x: 680, y: 700, width: 520, height: 112,
    label: '加热温度（只改这一个量）', min: 20, max: 100, step: 5, value: 60, unit: '℃', decimals: 0, showValue: true,
    variableName: 'ext_sci_temp', syncFromVariable: true, targetMin: 40, targetMax: 75, targetLabel: '反应平稳区',
    trackColor: '#2F2760', fillColor: C.orange, thumbColor: C.goldLight, textColor: C.text, fontSize: 16,
  });
  const tempDyn = extText(
    'gal-sc-temp-dyn', '动态文本 · 模拟现象', 680, 824, 520, 56,
    "模拟结果：{{ext_sci_temp < 40 ? '反应缓慢' : ext_sci_temp < 80 ? '反应平稳' : '反应剧烈，注意安全'}} · 只改变温度，其他条件保持不变",
    C.goldLight, 15.5, { wrap: true, lineHeight: 1.55, valign: 'middle' },
  );

  // ---------- 右：变量法选择题 + 安全提示
  const quizNode = quiz({
    id: 'gal-sc-quiz', name: '控制变量法选择题', x: 1240, y: 240, width: 560, height: 420,
    prefix: '方法选择 · 单选', question: '下面哪一组才是「只改变温度」的控制变量法设计？',
    options: [
      { id: 'gal-sc-quiz-opt1', text: '甲组 40℃、乙组 80℃，其他条件完全相同', correct: true },
      { id: 'gal-sc-quiz-opt2', text: '甲组 40℃ 少放一份试剂，乙组 80℃', correct: false },
      { id: 'gal-sc-quiz-opt3', text: '两组温度不同，试剂用量也不同', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '控制变量法要求一次只改变一个自变量（温度），其余条件（用量、浓度、时间）都相同；甲组 40℃、乙组 80℃ 且其他条件相同才符合。',
    correctText: '答对了！只变温度，其他条件保持相同。', wrongText: '再想想：控制变量法要求一次只改变一个量。',
    variableName: 'ext_sci_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const safetyGroup = group([
    shape('roundRect', { id: 'gal-sc-safety-bg', name: '实验安全底板', x: 0, y: 0, width: 560, height: 210, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-sc-safety-bar', name: '实验安全色条', x: 0, y: 0, width: 6, height: 210, radius: 3, fill: { type: 'solid', color: C.orange } }),
    t({ id: 'gal-sc-safety-title', name: '实验安全标题', x: 20, y: 12, width: 420, height: 28, text: '实验安全三条', style: { fontSize: 17, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-sc-safety-list', name: '实验安全清单', x: 20, y: 48, width: 420, height: 146, text: '① 护目镜与手套先戴好，酒精灯远离可燃物。\n② 加热时试管口不对人，温度不超过器材标注上限。\n③ 实验结束先整理器材、洗手，再记录数据。', style: { fontSize: 14.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.8 } }),
    extHotspot('gal-sc-hs', '安全提示热点', 496, 14, '安全', C.orange, '安全提示：本节温度滑块为模拟演示，真实实验必须在教师指导下进行；加热与试剂使用遵守实验室安全规范。', 'bottom', 42),
  ], { id: 'gal-sc-safety', name: '实验安全面板', x: 1240, y: 680, width: 560, height: 210 });

  const nav = extNavBar('gal-sc');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, sortableNode, matchingNode, tempSlider, tempDyn, quizNode, safetyGroup);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(sortableNode, 'riseIn', { startMode: 'delay', delay: 100, duration: 500 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 120, duration: 500 });
  animate(matchingNode, 'riseIn', { startMode: 'delay', delay: 150, duration: 500 });
  animate(tempSlider, 'riseIn', { startMode: 'delay', delay: 200, duration: 460 });
  animate(tempDyn, 'fadeIn', { startMode: 'delay', delay: 240, duration: 420 });
  animate(safetyGroup, 'riseIn', { startMode: 'delay', delay: 280, duration: 480 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  interact(p, 'pageEnter', [
    act.setVar('ext_sci_sort', '0'),
    act.setVar('ext_sci_match', '0'),
    act.setVar('ext_sci_quiz', '0'),
    act.setVar('ext_sci_temp', '60'),
    act.wait(700),
    act.show('gal-sc-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-sc-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-sc-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第五站是跨学科的科学实验台。左边是一道步骤排序题：科学探究的正确顺序是——提出问题与假设、检查器材与安全、设计变量与记录表、按步骤实验观察、分析数据得结论。请拖动左侧卡片调整顺序，松手自动判题。中间是四类变量的配对题：自变量是我们主动改变的量，因变量是随自变量变化的量，控制变量是必须保持不变的量，对照组是不接受处理的参照组。配对完成后，下面有一根加热温度滑块：它模拟「只改变温度」的实验——温度低于 40 摄氏度，模拟结果显示反应缓慢；40 到 79 摄氏度反应平稳；80 摄氏度及以上反应剧烈，并提醒注意安全。拖动滑块，模拟结果文字会实时刷新。右上是选择题：哪一组才是只改变温度的控制变量法设计？答案是第一项「甲组 40℃、乙组 80℃，其他条件完全相同」，因为其余条件必须保持一致。右下是实验安全三条与「安全」热点，提醒大家真实实验必须在教师指导下进行。',
    goal: '复习科学探究的完整步骤与四类变量，会用滑块和动态文本模拟「只改变一个量」的控制变量法实验，并建立实验安全意识。',
    points: [
      '科学探究五步：提出问题与假设 → 检查器材与安全 → 设计变量与记录表 → 按步骤实验观察 → 分析数据得结论。',
      '四类变量：自变量（主动改变）、因变量（被观测）、控制变量（保持不变）、对照组（不处理）。',
      '温度滑块演示控制变量法：20–39℃ 反应缓慢、40–79℃ 反应平稳、80–100℃ 反应剧烈并提示安全。',
      '控制变量法选择题答案：甲组 40℃、乙组 80℃，其他条件完全相同；安全三条提醒规范操作。',
    ],
    question: '在「温度对反应速率的影响」实验中，自变量、因变量和控制变量分别是什么？',
    answer: '自变量是温度，因变量是反应速率（或相同时间内产生的气体量），控制变量是试剂用量、浓度、接触面积与时间等必须保持相同的条件。',
    operation:
      '拖动左侧五个步骤排成正确顺序；在中间配对题中连接四类变量与定义；拖动温度滑块分别停到 30℃、60℃、90℃，观察「模拟结果」文字变化；完成控制变量法选择题；点「安全」热点查看提示；按 H 开关快捷键提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '五个行业场景全部走完。下一章进入挑战与复盘馆：限时抢答、找不同、结业测验、知识地图与创作工坊，迎接最后的通关。',
    board: '实验口诀：假设先行安全随，变量设计记录齐；只改一个看变化，数据说话得结论。',
  });

  return p;
}

// ---------------------------------------------------------------- 23 章节 07 挑战与复盘馆
function buildReviewIntroPage(): Page {
  const p = page(
    'gal-review-intro',
    '章节 07 · 挑战与复盘馆',
    { type: 'gradient', color: C.bgDeep, color2: '#21164A', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-ri-glow', '复盘馆环境光晕', 1320, 60, 480, 180, C.purple, 0.1);
  const h = extHeader(
    'gal-ri', 23,
    '章节 07 · 挑战与复盘馆 · 用挑战检验逛展成果',
    '挑战与复盘馆：六张卡片带你收官',
    '最后一章把前面学到的都用起来：限时抢答、找不同、结业测验、知识地图、创作工坊与通关预告。任选一张卡片进入。',
    '快捷键已就绪：F 全屏 · 1–6 直达六页 · H 提示',
  );

  const cardDefs: {
    id: string; name: string; icon: string; title: string; desc: string; accent: string; pageId: string; key: string;
  }[] = [
    { id: 'gal-ri-card-rush', name: '复盘卡 · 限时抢答', icon: 'clock', title: '限时抢答', desc: '60 秒内答完选择、填空、选择三道题，点「结算成绩」让 branch 统分，3 分自动撒彩带。', accent: C.gold, pageId: 'gal-rush', key: '1' },
    { id: 'gal-ri-card-spot', name: '复盘卡 · 找不同', icon: 'search', title: '找不同', desc: '两块展板藏着三处差异：标题、柱状图柱子、按钮文案。点热点标记，三处找齐自动通关。', accent: C.mint, pageId: 'gal-spot', key: '2' },
    { id: 'gal-ri-card-mastery', name: '复盘卡 · 结业测验', icon: 'graduationCap', title: '结业测验', desc: '选择、两空填空与拖拽分类三题连考，点「生成结业评语」得到 0–3 分与专属评语。', accent: C.blue, pageId: 'gal-mastery', key: '3' },
    { id: 'gal-ri-card-map', name: '复盘卡 · 知识地图', icon: 'book', title: '知识地图', desc: '六站步骤条复盘全馆，标签页速查节点与动作，翻转卡与热点补充三连问，再填空补全口诀。', accent: C.purple, pageId: 'gal-map', key: '4' },
    { id: 'gal-ri-card-builder', name: '复盘卡 · 创作工坊', icon: 'blocks', title: '创作工坊', desc: '选场景、挑组件、配交互，右侧预览实时刷新，点「生成」得到属于你的第一份课件方案。', accent: C.orange, pageId: 'gal-builder', key: '5' },
    { id: 'gal-ri-card-next', name: '复盘卡 · 通关预告', icon: 'trophy', title: '通关预告', desc: '回顾七大章节，点亮三盏预告灯并撒出彩带，然后从前门走进第 30 页的创作挑战。', accent: C.goldLight, pageId: 'gal-next', key: '6' },
  ];

  const cards: GroupNode[] = cardDefs.map((def, index) => {
    const card = group([
      shape('roundRect', { id: `${def.id}-bg`, name: '复盘卡底板', x: 0, y: 0, width: 520, height: 240, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
      shape('rect', { id: `${def.id}-bar`, name: '复盘卡色条', x: 0, y: 0, width: 6, height: 240, radius: 3, fill: { type: 'solid', color: def.accent } }),
      shape('roundRect', { id: `${def.id}-icbg`, name: '复盘卡图标底', x: 22, y: 20, width: 56, height: 56, radius: 16, fill: { type: 'solid', color: def.accent, opacity: 0.16 }, stroke: { color: def.accent, width: 1.5 } }),
      icon({ id: `${def.id}-icon`, name: '复盘卡图标', x: 32, y: 30, width: 36, height: 36, icon: def.icon, color: def.accent, strokeWidth: 2 }),
      t({ id: `${def.id}-title`, name: '复盘卡标题', x: 94, y: 20, width: 300, height: 52, text: def.title, style: { fontSize: 24, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${def.id}-desc`, name: '复盘卡说明', x: 94, y: 78, width: 398, height: 78, text: def.desc, style: { fontSize: 14.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.68 } }),
      t({ id: `${def.id}-go-txt`, name: '复盘卡入口文字', x: 94, y: 180, width: 320, height: 34, text: `点击卡片进入 · 数字键 ${def.key}`, style: { fontSize: 15.5, fontWeight: 700, color: def.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      extReadout(`${def.id}-no`, '复盘卡序号', 434, 14, 66, 44, `0${index + 1}`, def.accent, 26, 'right'),
    ], { id: def.id, name: def.name, x: 120 + (index % 3) * 560, y: index < 3 ? 250 : 500, width: 520, height: 240 });
    interact(card, 'click', [act.goto(def.pageId), act.audio('gal-audio-chime', false)]);
    animate(card, 'pop', { trigger: 'click', duration: 340 });
    return card;
  });

  // ---------- 底部：收官路线 + 开始按钮
  const startBtn = makeBtn({ id: 'gal-ri-start', name: '从限时抢答开始按钮', label: '从限时抢答开始', x: 1296, y: 30, width: 360, height: 68, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 22, radius: 18 });
  wireBtn(startBtn, [act.goto('gal-rush'), act.audio('gal-audio-chime', false)]);
  const flowGroup = group([
    shape('roundRect', { id: 'gal-ri-flow-bg', name: '收官路线底板', x: 0, y: 0, width: 1680, height: 130, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-ri-flow-bar', name: '收官路线色条', x: 0, y: 0, width: 6, height: 130, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-ri-flow-title', name: '收官路线标题', x: 24, y: 12, width: 900, height: 28, text: '收官路线 · 先挑战、再复盘、最后进创作挑战', style: { fontSize: 17.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-ri-flow-desc', name: '收官路线说明', x: 24, y: 44, width: 1230, height: 64, text: '推荐顺序：限时抢答 → 找不同 → 结业测验 → 知识地图 → 创作工坊 → 通关预告 → 第 30 页创作挑战。每页独立计时约 2 分钟，可按数字键 1–6 跳转。', style: { fontSize: 15, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.6 } }),
    startBtn,
    t({ id: 'gal-ri-flow-ready', name: '收官路线提示', x: 24, y: 98, width: 1230, height: 24, text: '六页均可独立访问，建议按顺序完成，再到第 30 页领取首席策展人证书。', style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-ri-flow', name: '收官路线面板', x: 120, y: 752, width: 1680, height: 130 });

  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, ...cards, flowGroup);

  enterHeader(h);
  cards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 100 + index * 55, duration: 480 }));
  animate(flowGroup, 'riseIn', { startMode: 'delay', delay: 460, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2200 });

  interact(p, 'pageEnter', [act.wait(700), act.show('gal-ri-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ri-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('gal-rush'), act.audio('gal-audio-chime', false)], { key: '1' });
  interact(p, 'keyDown', [act.goto('gal-spot'), act.audio('gal-audio-chime', false)], { key: '2' });
  interact(p, 'keyDown', [act.goto('gal-mastery'), act.audio('gal-audio-chime', false)], { key: '3' });
  interact(p, 'keyDown', [act.goto('gal-map'), act.audio('gal-audio-chime', false)], { key: '4' });
  interact(p, 'keyDown', [act.goto('gal-builder'), act.audio('gal-audio-chime', false)], { key: '5' });
  interact(p, 'keyDown', [act.goto('gal-next'), act.audio('gal-audio-chime', false)], { key: '6' });
  interact(p, 'backgroundClick', [act.hide('gal-ri-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到最后一章「挑战与复盘馆」。前面 22 页走过了入馆路线、基础三馆、媒体布局、动效速查、玩法互动馆与行业场景馆，最后这七页用挑战把知识变成能力。这一页有六张卡片：第一张限时抢答，60 秒内答完选择、填空、选择三道题，再点「结算成绩」让 branch 统分；第二张找不同，两块展板藏着标题、柱状图与按钮三处差异，点问号热点标记；第三张结业测验，选择、两空填空、拖拽分类三题连考，点「生成结业评语」得到 0 到 3 分的评语；第四张知识地图，用六站步骤条、三个标签页、翻转卡与热点把全馆复盘成一张图；第五张创作工坊，选场景、挑组件、配交互，右侧预览实时刷新并生成方案；第六张通关预告，点亮三盏预告灯撒出彩带，再进入第 30 页的创作挑战。每张卡片整张都可以点击：点一下卡片会弹跳并响提示音，同时跳到对应页面；也可以按数字键 1 到 6 直达，按 F 全屏、按 H 显示快捷键提示。底部推荐了完整顺序：先挑战、再复盘、最后进创作挑战。',
    goal: '了解挑战与复盘馆的六张卡片主题与推荐顺序，并能通过点击卡片、底部按钮或数字键 1–6 进入任意一页。',
    points: [
      '六张复盘卡：限时抢答、找不同、结业测验、知识地图、创作工坊、通关预告，对应第 24–29 页。',
      '入口：每张卡片整卡可点（点击弹跳 + 提示音 + 跳转）；底部「从限时抢答开始」直达第 24 页；数字键 1–6 可直达六页；H 开关提示、F 全屏。',
      '推荐顺序：限时抢答 → 找不同 → 结业测验 → 知识地图 → 创作工坊 → 通关预告 → 第 30 页创作挑战。',
      '预告：第 30 页是创作挑战与总结，会展示逛展打卡状态、人气投票、通关填空、彩带庆祝与 8 枚馆章。',
    ],
    question: '如果时间只够玩两项，想先检验知识再查漏补缺，应该先选哪一页、再选哪一页？',
    answer: '先选「结业测验」用三道题检验掌握情况，再选「知识地图」按六站复盘并补全口诀；也可以按推荐顺序先玩限时抢答热身。',
    operation:
      '点击任意一张章节卡片，或点右下角「从限时抢答开始」；按数字键 1–6 直达六页；按 F 全屏、H 开关快捷键提示；点击空白画布收起提示并停止声音。',
    transition: '先进入第一关「限时抢答」：60 秒内答完三道题，再点结算看 branch 统分。',
    board: '收官口诀：抢答限时练手速，找不同练眼力；测验地图补短板，工坊预告进终章。',
  });

  return p;
}

// ---------------------------------------------------------------- 24 挑战 01 限时抢答
function buildRushPage(): Page {
  const p = page(
    'gal-rush',
    '挑战 01 · 限时抢答',
    { type: 'gradient', color: C.bgDeep, color2: '#1E1546', angle: 150 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-ru-glow', '抢答环境光晕', 1320, 60, 480, 160, C.gold, 0.08);
  const h = extHeader(
    'gal-ru', 24,
    '挑战 01 · 限时抢答 · 60 秒三道题',
    '限时抢答：60 秒内答完三道题',
    '计时器一按开始，三道题同时进场：选择、填空、选择。答完点「结算成绩」，branch 依次核对三题变量并给出评语。',
    '快捷键已就绪：F 全屏 · H 提示 · 答完点「结算成绩」',
    1180,
  );

  // ---------- 顶部：计时器、成绩面板、规则面板
  const timerNode = timer({
    id: 'gal-ru-timer', name: '60 秒抢答计时器', x: 120, y: 230, width: 320, height: 170,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true,
    finishedText: '时间到！先结算看看成绩。',
    style: { color: C.text, bg: C.panel2, borderColor: C.line, accent: C.gold, fontSize: 44, radius: 20 },
  });
  interact(timerNode, 'doubleClick', [act.audio('gal-audio-alert', false)]);

  const scoreBtn = makeBtn({ id: 'gal-ru-score-btn', name: '结算成绩按钮', label: '结算成绩', x: 20, y: 108, width: 220, height: 50, icon: 'check', iconPosition: 'left', tone: 'gold', fontSize: 17, radius: 14 });
  const scorePanel = group([
    shape('roundRect', { id: 'gal-ru-score-bg', name: '成绩面板底板', x: 0, y: 0, width: 500, height: 170, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-ru-score-bar', name: '成绩面板色条', x: 0, y: 0, width: 6, height: 170, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-ru-score-title', name: '成绩面板标题', x: 20, y: 10, width: 460, height: 26, text: '成绩面板 · 答完再结算', style: { fontSize: 16.5, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extReadout('gal-ru-score-dyn', '动态文本 · 当前得分', 20, 36, 460, 40, '当前得分：{{ext_rush_score}} / 3 题', C.goldLight, 28),
    t({ id: 'gal-ru-score-status', name: '动态文本 · 得分评语', x: 20, y: 78, width: 460, height: 26, text: "{{ext_rush_score >= 3 ? '三题全对，抢答达人！' : ext_rush_score == 2 ? '答对两题，再补一题就满分。' : ext_rush_score == 1 ? '答对一题，继续加油。' : '先答题，再点「结算成绩」。'}}", style: { fontSize: 15.5, fontWeight: 600, color: C.mintLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    scoreBtn,
    t({ id: 'gal-ru-score-note', name: '结算按钮说明', x: 254, y: 108, width: 230, height: 50, text: '点一下，三题统分 0–3 分', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
  ], { id: 'gal-ru-score', name: '成绩面板', x: 460, y: 230, width: 500, height: 170 });

  const rulesGroup = group([
    shape('roundRect', { id: 'gal-ru-rules-bg', name: '抢答规则底板', x: 0, y: 0, width: 820, height: 170, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-ru-rules-bar', name: '抢答规则色条', x: 0, y: 0, width: 6, height: 170, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-ru-rules-title', name: '抢答规则标题', x: 20, y: 10, width: 500, height: 26, text: '抢答规则 · 三道题怎样统分', style: { fontSize: 16.5, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-ru-rules-list', name: '抢答规则说明', x: 20, y: 40, width: 700, height: 120, text: '① 三题独立作答，每题结果写入各自的变量（选择题写 correct / wrong，填空题写 1 / 0）。\n② 点「结算成绩」后，branch 依次判断：选择题等于 correct 或填空题等于 1，就加 1 分。\n③ 3 分撒彩带并播成功音；2 分响提示音；0–1 分响提醒音，可改答案再结算。', style: { fontSize: 14.5, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.72 } }),
    extHotspot('gal-ru-hs', '抢答规则热点', 752, 14, '规则', C.gold, '抢答规则：三道题全部作答后，点「结算成绩」才会把三题结果累加为 0–3 分；中途可以改答案再结算，分数会重新计算。', 'bottom', 42),
  ], { id: 'gal-ru-rules', name: '抢答规则面板', x: 980, y: 230, width: 820, height: 170 });

  // ---------- 下方：三道抢答题
  const quiz1 = quiz({
    id: 'gal-ru-quiz1', name: '抢答选择题 1 · 条件分支动作', x: 120, y: 420, width: 520, height: 460,
    prefix: '抢答 1 · 单选', question: '哪一种动作能按条件走「满足 / 不满足」两条分支？',
    options: [
      { id: 'gal-ru-quiz1-opt1', text: 'branch · 条件分支', correct: true },
      { id: 'gal-ru-quiz1-opt2', text: 'wait · 等待延时', correct: false },
      { id: 'gal-ru-quiz1-opt3', text: 'audio · 播放音频', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: 'branch 按条件执行 then 或 else 两条分支；wait 只做延时，playAudio 只播放音效，都不负责分支判断。',
    correctText: '答对了！branch 就是条件分支。', wrongText: '再想想：能把动作分成「满足 / 不满足」两条路的那个。',
    variableName: 'ext_rush_quiz1',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });
  interact(quiz1, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const fillNode = fillBlank({
    id: 'gal-ru-fill', name: '抢答填空题 · 页面事件名', x: 680, y: 420, width: 520, height: 460,
    prefix: '抢答 2 · 填空题', question: '「点击空白画布收起提示并停止声音」用的是哪一个页面事件？（填英文名）',
    blanks: [
      { id: 'gal-ru-fill-b1', label: '第 1 空 · 页面事件名', placeholder: '输入英文事件名', answers: ['backgroundClick', 'backgroundclick', 'background click', 'BACKGROUNDCLICK', '点击空白', '空白点击'], width: 300 },
    ],
    explanation: 'backgroundClick 是 4 种页面事件之一：点击画布空白处触发；其余三种是 pageEnter、pageLeave、keyDown。',
    correctText: '答对了！就是 backgroundClick。', wrongText: '再想想：四个页面事件里和「点击背景」有关的那个。',
    variableName: 'ext_rush_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });

  const quiz2 = quiz({
    id: 'gal-ru-quiz2', name: '抢答选择题 2 · 页面转场', x: 1240, y: 420, width: 560, height: 460,
    prefix: '抢答 3 · 单选', question: '下列哪一项不是页面转场类型？',
    options: [
      { id: 'gal-ru-quiz2-opt1', text: 'confetti · 彩带', correct: true },
      { id: 'gal-ru-quiz2-opt2', text: 'cube · 立方体', correct: false },
      { id: 'gal-ru-quiz2-opt3', text: 'blinds · 百叶窗', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: 'confetti 是粒子特效（effect 节点），不是页面转场；转场包含 slideLeft、slideRight、slideUp、slideDown、push、zoom、flip、cube、wipe、circle、blinds、fade 等。',
    correctText: '答对了！confetti 是粒子特效，不是转场。', wrongText: '再想想：哪一种更像「撒花庆祝」而不是页面切换？',
    variableName: 'ext_rush_quiz2',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });
  interact(quiz2, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const confetti = effect({
    id: 'gal-ru-confetti', name: '抢答满分彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, '#FFFFFF'],
    count: 44, speed: 0.9, size: 0.95, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-ru');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, timerNode, scorePanel, rulesGroup, quiz1, fillNode, quiz2, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(timerNode, 'riseIn', { startMode: 'delay', delay: 80, duration: 460 });
  animate(scorePanel, 'riseIn', { startMode: 'delay', delay: 120, duration: 480 });
  animate(rulesGroup, 'riseIn', { startMode: 'delay', delay: 160, duration: 480 });
  animate(quiz1, 'riseIn', { startMode: 'delay', delay: 220, duration: 500 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 260, duration: 500 });
  animate(quiz2, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(scoreBtn, [
    act.setVar('ext_rush_score', '0'),
    act.branch(when('ext_rush_quiz1', 'eq', 'correct'), [act.addVar('ext_rush_score', '1')], []),
    act.branch(when('ext_rush_fill', 'eq', '1'), [act.addVar('ext_rush_score', '1')], []),
    act.branch(when('ext_rush_quiz2', 'eq', 'correct'), [act.addVar('ext_rush_score', '1')], []),
    act.branch(
      when('ext_rush_score', 'gte', '3'),
      [act.show('gal-ru-confetti', 'none'), act.audio('gal-audio-success', false)],
      [act.branch(when('ext_rush_score', 'gte', '2'), [act.audio('gal-audio-chime', false)], [act.audio('gal-audio-alert', false)])],
    ),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_rush_score', '0'),
    act.setVar('ext_rush_quiz1', '0'),
    act.setVar('ext_rush_fill', '0'),
    act.setVar('ext_rush_quiz2', '0'),
    act.wait(700),
    act.show('gal-ru-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ru-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-ru-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '这是挑战与复盘馆的第一关：限时抢答。页面上方左侧是 60 秒倒计时器，点播放按钮开始计时，点重置可以重新计时；双击计时器可以试听提醒音。中间是成绩面板，初始显示当前得分 0 比 3 题；右侧是规则面板，右边「规则」热点点开有详细说明。下方三道题从左到右依次是：第一题单选，哪一种动作能按条件走「满足 / 不满足」两条分支？答案是第一项 branch 条件分支，wait 只延时、playAudio 只播音效；第二题填空，「点击空白画布收起提示并停止声音」用的是哪个页面事件？填 backgroundClick；第三题单选，下列哪一项不是页面转场类型？答案是 confetti 彩带，它是 effect 粒子特效，其余 cube、blinds 都是转场。作答后点成绩面板里的「结算成绩」：先把得分清零，再用三条 branch 依次判断三题变量，选择题等于 correct 或填空等于 1 就加 1 分；3 分撒彩带并播成功音，2 分响提示音，0 到 1 分响提醒音。答完想改答案可以直接改，再点一次结算会重新计分。',
    goal: '在 60 秒计时压力下完成选择与填空三题，理解 quiz 与填空变量如何被 branch 依次读取并累加为总分。',
    points: [
      '第一题答案：branch 条件分支，按条件执行 then 或 else 两条分支。',
      '第二题答案：backgroundClick，是 4 种页面事件之一（另有 pageEnter、pageLeave、keyDown）。',
      '第三题答案：confetti 彩带是 effect 粒子特效，不是页面转场；转场含 slideLeft、slideRight、slideUp、slideDown、push、zoom、flip、cube、wipe、circle、blinds、fade 等。',
      '「结算成绩」先清零再逐题判断：quizChoice 写 correct / wrong，fillBlank 写 1 / 0；3 分彩带、2 分提示音、其余提醒音。',
    ],
    question: '为什么「结算成绩」要先执行 setVariable 把分数清零，再逐条 branch 加分？如果不清零会怎样？',
    answer: '不清零的话，每点一次结算都会在上次分数上继续累加，3 分会越加越多；先清零再按三题变量重新加，才能保证每次都是 0–3 分的真实总分。',
    operation:
      '点计时器播放开始 60 秒倒计时；完成三道题；点「结算成绩」查看得分、评语与彩带；可修改答案后再次结算；点「规则」热点看说明；双击计时器试听提醒音；按 H 开关提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '抢答热身结束，下一关换一种观察力：在两块展板里找出三处不同。',
    board: '抢答口诀：选择填空再选择，三题变量各记账；结算清零再累加，满分彩带落下来。',
  });

  return p;
}

// ---------------------------------------------------------------- 25 挑战 02 找不同
function buildSpotPage(): Page {
  const p = page(
    'gal-spot',
    '挑战 02 · 找不同',
    { type: 'gradient', color: C.bgDeep, color2: '#161B46', angle: 150 },
    { type: 'slideDown', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-sp-glow', '找不同环境光晕', 1320, 50, 480, 180, C.mint, 0.07);
  const h = extHeader(
    'gal-sp', 25,
    '挑战 02 · 找不同 · 两块展板三处差异',
    '找不同：火眼金睛找齐三处差异',
    '左右两块展板看起来几乎一样，其实藏着三处不同：标题文字、柱状图柱子数量、按钮文案。点击带问号的热点标记你发现的差异。',
    '快捷键已就绪：F 全屏 · H 提示 · 点「?」热点找差异',
    1180,
  );

  const diffDefs: { n: number; varName: string; pos: [number, number]; tip: string }[] = [
    { n: 1, varName: 'ext_spot_1', pos: [34, 100], tip: '差异 ① 标题：展板 A 写「第 5 展板」，展板 B 写「第 6 展板」。' },
    { n: 2, varName: 'ext_spot_2', pos: [232, 74], tip: '差异 ② 柱状图：展板 A 有四根柱子，展板 B 少了第四根紫色柱子。' },
    { n: 3, varName: 'ext_spot_3', pos: [640, 338], tip: '差异 ③ 按钮：展板 A 的按钮写「立即体验」，展板 B 写「立即报名」。' },
  ];

  const makePanel = (side: 'A' | 'B', x: number, accent: string): { panel: GroupNode; hotspots: ReturnType<typeof hotspot>[] } => {
    const low = side.toLowerCase();
    const pid = `gal-sp-panel-${low}`;
    const titleValue = side === 'A' ? '组件奇境 · 第 5 展板' : '组件奇境 · 第 6 展板';
    const buttonLabel = side === 'A' ? '立即体验' : '立即报名';
    const barHeights = side === 'A' ? [86, 124, 100, 148] : [86, 124, 100];
    const barColors = [C.gold, C.mint, C.blue, C.purple];
    const children: SceneNode[] = [
      shape('roundRect', { id: `${pid}-bg`, name: '展板底板', x: 0, y: 0, width: 780, height: 450, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
      shape('rect', { id: `${pid}-bar`, name: '展板色条', x: 0, y: 0, width: 6, height: 450, radius: 3, fill: { type: 'solid', color: accent } }),
      t({ id: `${pid}-tag`, name: '展板提示文字', x: 26, y: 14, width: 460, height: 24, text: side === 'A' ? '展板 A · 请找出与 B 的不同之处' : '展板 B · 请找出与 A 的不同之处', style: { fontSize: 14, fontWeight: 700, color: accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${pid}-title`, name: '展板标题（差异 1）', x: 30, y: 46, width: 360, height: 50, text: titleValue, style: { fontSize: 28, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${pid}-body`, name: '展板正文', x: 400, y: 58, width: 350, height: 150, text: '把 21 类节点装进一页展板：左侧图表讲数据，右侧按钮给出下一步行动。', style: { fontSize: 14.5, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.75 } }),
      shape('rect', { id: `${pid}-axis`, name: '柱状图基线', x: 40, y: 236, width: 300, height: 3, radius: 1.5, fill: { type: 'solid', color: C.line } }),
      t({ id: `${pid}-chart-tag`, name: '柱状图小标题', x: 40, y: 250, width: 300, height: 24, text: '季度营收（示例）', style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('roundRect', { id: `${pid}-btn-bg`, name: '展板按钮底', x: 400, y: 330, width: 240, height: 56, radius: 16, fill: { type: 'solid', color: C.gold } }),
      t({ id: `${pid}-btn-label`, name: '展板按钮文字（差异 3）', x: 400, y: 330, width: 240, height: 56, text: buttonLabel, style: { fontSize: 19, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${pid}-footer`, name: '展板页脚', x: 30, y: 410, width: 600, height: 24, text: '组件奇境 · 展板示意 · 非真实页面', style: { fontSize: 12.5, fontWeight: 500, color: C.textFaint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ];
    barHeights.forEach((barH, i) => {
      children.push(shape('roundRect', { id: `${pid}-chart-bar-${i + 1}`, name: `柱状图第 ${i + 1} 根柱子`, x: 60 + i * 60, y: 236 - barH, width: 40, height: barH, radius: 6, fill: { type: 'solid', color: barColors[i] } }));
    });
    const hotspots = diffDefs.map((diff) => {
      const hs = extHotspot(`${pid}-hs-${diff.n}`, `展板 ${side} 差异热点 ${diff.n}`, diff.pos[0], diff.pos[1], '?', accent, diff.tip, 'right', 44);
      children.push(hs);
      return hs;
    });
    return {
      panel: group(children, { id: pid, name: side === 'A' ? '找不同展板 A' : '找不同展板 B', x, y: 236, width: 780, height: 450 }),
      hotspots,
    };
  };

  const panelA = makePanel('A', 120, C.gold);
  const panelB = makePanel('B', 1020, C.mint);

  diffDefs.forEach((diff) => {
    for (const hs of [panelA.hotspots[diff.n - 1], panelB.hotspots[diff.n - 1]]) {
      interact(hs, 'click', [
        act.setVar(diff.varName, 'yes'),
        act.addVar('ext_spot_found', '1'),
        act.show(`gal-sp-find-${diff.n}`, 'pop'),
        act.audio('gal-audio-chime', false),
        act.branch(
          when('ext_spot_found', 'gte', '3'),
          [act.show('gal-sp-confetti', 'none'), act.audio('gal-audio-success', false)],
          [],
        ),
      ], { condition: when(diff.varName, 'eq', 'no') });
    }
  });

  const findMarks = [
    badgeText('gal-sp-find-1', '找到标记 1', 930, 300, 48, 48, '①', C.mint, C.ink, 22),
    badgeText('gal-sp-find-2', '找到标记 2', 930, 420, 48, 48, '②', C.mint, C.ink, 22),
    badgeText('gal-sp-find-3', '找到标记 3', 930, 540, 48, 48, '③', C.mint, C.ink, 22),
  ];

  // ---------- 底部：进度、提示、重置
  const hintText = t({
    id: 'gal-sp-hint', name: '找不同提示（初始隐藏）', x: 22, y: 94, width: 900, height: 62,
    text: '提示：差异分别在标题文字、柱状图的第四根柱子、按钮文案。找到一处会亮起对应编号，三处找齐自动撒彩带。',
    visible: false,
    style: { fontSize: 15.5, fontWeight: 600, color: C.mintLight, valign: 'middle', wrap: true, lineHeight: 1.6 },
  });
  const hintBtn = makeBtn({ id: 'gal-sp-hint-btn', name: '看或收起提示按钮', label: '看 / 收提示', x: 1020, y: 84, width: 280, height: 60, icon: 'lightbulb', iconPosition: 'left', tone: 'ghost', fontSize: 17, radius: 16 });
  const resetBtn = makeBtn({ id: 'gal-sp-reset', name: '重新找不同按钮', label: '重新找不同', x: 1320, y: 84, width: 300, height: 60, icon: 'refresh', iconPosition: 'left', tone: 'mint', fontSize: 18, radius: 16 });
  const bottomGroup = group([
    shape('roundRect', { id: 'gal-sp-bottom-bg', name: '找不同进度底板', x: 0, y: 0, width: 1680, height: 182, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-sp-bottom-bar', name: '找不同进度色条', x: 0, y: 0, width: 6, height: 182, radius: 3, fill: { type: 'solid', color: C.mint } }),
    t({ id: 'gal-sp-bottom-title', name: '找不同进度标题', x: 22, y: 12, width: 700, height: 28, text: '找不同进度 · 三处差异找齐就通关', style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-sp-progress', name: '动态文本 · 已找到差异', x: 22, y: 42, width: 900, height: 46, text: "已找到 {{ext_spot_found}} / 3 处差异{{ext_spot_found >= 3 ? ' · 全部找到，眼力满分！' : ''}}", style: { fontSize: 26, fontWeight: 800, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    hintText,
    t({ id: 'gal-sp-note', name: '找不同补充说明', x: 1020, y: 24, width: 620, height: 44, text: '点「?」热点标记差异；同一处重复点击不会重复计分。', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: true, lineHeight: 1.5 } }),
    hintBtn, resetBtn,
  ], { id: 'gal-sp-bottom', name: '找不同进度面板', x: 120, y: 706, width: 1680, height: 182 });

  const confetti = effect({
    id: 'gal-sp-confetti', name: '找不同通关彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, '#FFFFFF'],
    count: 42, speed: 0.9, size: 0.95, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-sp');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, panelA.panel, panelB.panel, ...findMarks, bottomGroup, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(panelA.panel, 'riseIn', { startMode: 'delay', delay: 100, duration: 500 });
  animate(panelB.panel, 'riseIn', { startMode: 'delay', delay: 150, duration: 500 });
  animate(bottomGroup, 'riseIn', { startMode: 'delay', delay: 260, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(hintBtn, [act.toggle('gal-sp-hint', 'fade'), act.audio('gal-audio-click', false)]);
  wireBtn(resetBtn, [
    act.setVar('ext_spot_found', '0'),
    act.setVar('ext_spot_1', 'no'),
    act.setVar('ext_spot_2', 'no'),
    act.setVar('ext_spot_3', 'no'),
    act.hide('gal-sp-find-1', 'fade'),
    act.hide('gal-sp-find-2', 'fade'),
    act.hide('gal-sp-find-3', 'fade'),
    act.hide('gal-sp-hint', 'fade'),
    act.audio('gal-audio-click', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_spot_found', '0'),
    act.setVar('ext_spot_1', 'no'),
    act.setVar('ext_spot_2', 'no'),
    act.setVar('ext_spot_3', 'no'),
    act.hide('gal-sp-find-1', 'none'),
    act.hide('gal-sp-find-2', 'none'),
    act.hide('gal-sp-find-3', 'none'),
    act.hide('gal-sp-hint', 'none'),
    act.wait(700),
    act.show('gal-sp-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-sp-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-sp-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第二关是找不同。左右两块展板结构几乎一样：顶部是展板标题，右上是一段正文，左下是柱状图，右下是一个金色按钮。其实藏着三处差异，每处差异都放了一对带问号的热点：左边展板 A 三个热点，右边展板 B 三个热点。第一处在标题：A 写「组件奇境 · 第 5 展板」，B 写「组件奇境 · 第 6 展板」。第二处在柱状图：A 有四根柱子，B 少了第四根紫色柱子。第三处在按钮：A 的按钮写「立即体验」，B 写「立即报名」。点任意一侧对应位置的热点，会弹出提示说明差异内容，同时中间亮起对应的编号圆标，底部「已找到 x / 3 处差异」加一；重复点同一处不会重复计分，因为交互的条件是该差异变量还等于 no。三处找齐后触发 branch 达标分支：撒出彩带并播成功音，动态文本追加「全部找到，眼力满分！」。底部「看 / 收提示」可以开关文字提示，「重新找不同」把三处标记和计数清零，再来一轮。',
    goal: '通过对比两块展板的标题、图表与按钮，找出三处差异；理解热点点击、变量去重计数与三处达标触发彩带的玩法。',
    points: [
      '三处差异：标题「第 5 展板 / 第 6 展板」、柱状图第四根紫色柱子（A 有 B 无）、按钮「立即体验 / 立即报名」。',
      '每处差异在 A、B 两块展板上各有一个问号热点，点中后该差异变量从 no 写成 yes，计数加 1，中间亮起 ①②③ 编号标记。',
      '交互带条件 ext_spot_n 等于 no，同一处重复点击不会重复计分；三处找齐后 branch 判断计数大于等于 3，触发彩带与成功音。',
      '「看 / 收提示」开关文字提示；「重新找不同」把三个差异变量、计数、编号与提示全部复位。',
    ],
    question: '为什么同一处差异的热点在左右两块展板上各放一个，而不是只放一个？重复点击同一处热点会发生什么？',
    answer: '左右各放一个，让观众在任一侧发现差异都能点；重复点击时因为该差异变量已经是 yes，不满足「等于 no」的条件，所以不会重复加计数、不会重复亮编号。',
    operation:
      '对照左右展板找三处差异，点击对应位置的「?」热点，查看提示与编号标记；点「看 / 收提示」开关文字提示；找齐三处查看彩带与动态文本；点「重新找不同」清零再玩一轮；按 H 开关提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '眼力考验完毕，下一关是结业综合测验：选择、填空、分类三题连考。',
    board: '找不同口诀：标题柱子与按钮，三处差异藏其中；热点一点亮编号，找齐三处撒彩带。',
  });

  return p;
}

// ---------------------------------------------------------------- 26 挑战 03 结业综合测验
function buildMasteryPage(): Page {
  const p = page(
    'gal-mastery',
    '挑战 03 · 结业综合测验',
    { type: 'gradient', color: C.bgDeep, color2: '#17143C', angle: 150 },
    { type: 'push', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-ms-glow', '结业测验环境光晕', 1320, 50, 480, 180, C.blue, 0.08);
  const h = extHeader(
    'gal-ms', 26,
    '挑战 03 · 结业测验 · 选择、填空、分类一起考',
    '结业测验：三道题检验逛展成果',
    '把整座展馆的知识串起来：节点与变量、动态文本机制、组件分类。先独立作答，三题完成后点「生成结业评语」。',
    '快捷键已就绪：F 全屏 · H 提示 · 答完三题再生成评语',
    1180,
  );

  const quizNode = quiz({
    id: 'gal-ms-quiz', name: '结业选择题 · 动态文本机制', x: 120, y: 240, width: 520, height: 430,
    prefix: '结业 1 · 单选', question: '动态文本（双大括号插值）为什么能在变量变化时自动刷新？',
    options: [
      { id: 'gal-ms-quiz-opt1', text: '变量改写后会通知绑定的文本节点重新插值', correct: true },
      { id: 'gal-ms-quiz-opt2', text: '需要手动刷新浏览器页面才会变化', correct: false },
      { id: 'gal-ms-quiz-opt3', text: '只能刷新一次，之后不再随变量变化', correct: false },
    ],
    multi: false, checkMode: 'instant',
    explanation: '变量写入或累加后，运行时立即通知所有使用双大括号的文本节点按最新变量重新插值，因此无需手动刷新。',
    correctText: '答对了！变量写入会触发动态文本重新插值。', wrongText: '再想想：写变量的时候，文本节点是不是立刻跟着变？',
    variableName: 'ext_mastery_quiz',
    style: {
      questionColor: C.text, textColor: C.text, cardBg: C.panel2, cardBorder: C.line,
      optionBg: '#2A2158', optionHoverBg: '#382E74', accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16.5, questionSize: 20, radius: 20,
    },
  });
  interact(quizNode, 'doubleClick', [act.audio('gal-audio-chime', false)]);

  const fillNode = fillBlank({
    id: 'gal-ms-fill', name: '结业填空题 · 节点与事件数量', x: 680, y: 240, width: 520, height: 430,
    prefix: '结业 2 · 填空题', question: '本模板共覆盖 21 类节点，其中图表有 ____ 种；节点事件有 ____ 种。',
    blanks: [
      { id: 'gal-ms-fill-b1', label: '第 1 空 · 图表种数', placeholder: '填数字', answers: ['8', '八', '8种', '8 种'], width: 96 },
      { id: 'gal-ms-fill-b2', label: '第 2 空 · 节点事件数', placeholder: '填数字', answers: ['6', '六', '6种', '6 种'], width: 96 },
    ],
    explanation: '8 种图表：柱状、条形、折线、面积、饼图、环形、散点、雷达；6 种节点事件：click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp。',
    correctText: '两空全对：8 种图表、6 种节点事件！', wrongText: '再想想：图表有柱形、条形、折线、面积、饼图、环形、散点、雷达。',
    variableName: 'ext_mastery_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16, questionSize: 19, radius: 20,
    },
  });

  const sortNode = sortable({
    id: 'gal-ms-sort', name: '结业分类题 · 组件归类', x: 1240, y: 240, width: 560, height: 430,
    mode: 'classify', instantCheck: true,
    prompt: '拖拽分类：把组件放进正确的类别',
    items: [
      { id: 'gal-ms-sort-1', text: '图表' },
      { id: 'gal-ms-sort-2', text: '表格' },
      { id: 'gal-ms-sort-3', text: '选择题' },
      { id: 'gal-ms-sort-4', text: '翻牌' },
      { id: 'gal-ms-sort-5', text: '标签页' },
      { id: 'gal-ms-sort-6', text: '步骤条' },
    ],
    categories: [
      { id: 'gal-ms-cat-content', label: '内容展示', accepts: ['gal-ms-sort-1', 'gal-ms-sort-2'], color: C.blue },
      { id: 'gal-ms-cat-practice', label: '互动练习', accepts: ['gal-ms-sort-3', 'gal-ms-sort-4'], color: C.mint },
      { id: 'gal-ms-cat-layout', label: '版式布局', accepts: ['gal-ms-sort-5', 'gal-ms-sort-6'], color: C.gold },
    ],
    shuffle: true, variableName: 'ext_mastery_sort',
    explanation: '图表和表格负责展示数据与信息，属于内容展示；选择题和翻牌需要学习者作答或翻转，属于互动练习；标签页和步骤条用来切换与组织页面结构，属于版式布局。',
    correctText: '分类正确！内容展示、互动练习、版式布局三类组件各归其位。', wrongText: '再想想这个组件的用途：是展示内容、让人练习作答，还是切换与组织页面。',
    style: {
      promptColor: C.text, itemBg: '#2A2158', itemBorder: C.line, itemTextColor: C.text,
      activeBg: '#3A2F7A', activeBorder: C.gold, correctColor: C.green, wrongColor: C.red,
      accent: C.gold, fontSize: 15.5, radius: 14,
    },
  });

  // ---------- 底部：成绩核对 + 生成评语
  const scoreBtn = makeBtn({ id: 'gal-ms-score-btn', name: '生成结业评语按钮', label: '生成结业评语', x: 1040, y: 48, width: 300, height: 60, icon: 'check', iconPosition: 'left', tone: 'gold', fontSize: 19, radius: 16 });
  const sheetBtn = makeBtn({ id: 'gal-ms-sheet-btn', name: '回到速查表按钮', label: '回到速查表', x: 1350, y: 48, width: 290, height: 60, icon: 'book', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const bottomGroup = group([
    shape('roundRect', { id: 'gal-ms-bottom-bg', name: '成绩核对底板', x: 0, y: 0, width: 1680, height: 198, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-ms-bottom-bar', name: '成绩核对色条', x: 0, y: 0, width: 6, height: 198, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-ms-bottom-title', name: '成绩核对标题', x: 22, y: 12, width: 700, height: 28, text: '成绩核对 · 生成结业评语', style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-ms-status', name: '动态文本 · 三题状态', x: 22, y: 44, width: 1000, height: 34, text: "选择题：{{ext_mastery_quiz == 'correct' ? '✓ 正确' : '待作答'}} · 填空题：{{ext_mastery_fill == '1' ? '✓ 正确' : '待作答'}} · 分类题：{{ext_mastery_sort == '1' ? '✓ 正确' : '待作答'}}", style: { fontSize: 18, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extReadout('gal-ms-score-dyn', '动态文本 · 结业得分', 22, 84, 620, 48, '本次得分：{{ext_mastery_score}} / 3 题', C.goldLight, 30),
    t({ id: 'gal-ms-remark', name: '动态文本 · 结业评语', x: 22, y: 136, width: 1000, height: 34, text: "{{ext_mastery_score >= 3 ? '三题全对，你已经可以独立创作了！' : ext_mastery_score == 2 ? '掌握不错，再补一题就满分。' : '回到速查表再温习一下，然后回来重试。'}}", style: { fontSize: 17, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    scoreBtn, sheetBtn,
    t({ id: 'gal-ms-note', name: '统分说明', x: 1040, y: 118, width: 600, height: 28, text: '先完成三题，再点「生成结业评语」统分。', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-ms-bottom', name: '成绩核对面板', x: 120, y: 690, width: 1680, height: 198 });

  const confetti = effect({
    id: 'gal-ms-confetti', name: '结业满分彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, '#FFFFFF'],
    count: 44, speed: 0.9, size: 0.95, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-ms');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, quizNode, fillNode, sortNode, bottomGroup, confetti);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 100, duration: 500 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(sortNode, 'riseIn', { startMode: 'delay', delay: 180, duration: 500 });
  animate(bottomGroup, 'riseIn', { startMode: 'delay', delay: 280, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(scoreBtn, [
    act.setVar('ext_mastery_score', '0'),
    act.branch(when('ext_mastery_quiz', 'eq', 'correct'), [act.addVar('ext_mastery_score', '1')], []),
    act.branch(when('ext_mastery_fill', 'eq', '1'), [act.addVar('ext_mastery_score', '1')], []),
    act.branch(when('ext_mastery_sort', 'eq', '1'), [act.addVar('ext_mastery_score', '1')], []),
    act.branch(
      when('ext_mastery_score', 'gte', '3'),
      [act.show('gal-ms-confetti', 'none'), act.audio('gal-audio-success', false)],
      [act.branch(when('ext_mastery_score', 'gte', '2'), [act.audio('gal-audio-chime', false)], [act.audio('gal-audio-alert', false)])],
    ),
  ]);
  wireBtn(sheetBtn, [act.goto('gal-cheatsheet'), act.audio('gal-audio-click', false)]);

  interact(p, 'pageEnter', [
    act.setVar('ext_mastery_quiz', '0'),
    act.setVar('ext_mastery_fill', '0'),
    act.setVar('ext_mastery_sort', '0'),
    act.setVar('ext_mastery_score', '0'),
    act.wait(700),
    act.show('gal-ms-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-ms-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-ms-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第三关是结业综合测验，三道题把整座展馆的知识串起来。左边第一题单选：动态文本（双大括号插值）为什么能在变量变化时自动刷新？答案是第一项「变量改写后会通知绑定的文本节点重新插值」——每次 setVariable 或 addVariable 之后，运行时会立刻刷新所有使用双大括号的文本节点，不需要手动刷新。中间第二题两空填空：本模板共覆盖 21 类节点，其中图表有 8 种，节点事件有 6 种；两空都答对，这道题变量才会写成 1。右边第三题拖拽分类：把六个组件放进正确类别——图表、表格属于内容展示；选择题、翻牌属于互动练习；标签页、步骤条属于版式布局。三道题下面有状态栏，实时显示每题是「待作答」还是「正确」。全部完成后再点「生成结业评语」：先把得分清零，再用三条 branch 依次核对三题变量并加分；3 分撒彩带并播成功音，评语提示「三题全对，你已经可以独立创作了！」，2 分与其余分别给出对应评语和音效。旁边的「回到速查表」可以直接跳回组件速查表复习。',
    goal: '独立完成选择、填空与分类三道结业题，理解动态文本刷新机制，并能用结算按钮按三题变量自动生成 0–3 分结业评语。',
    points: [
      '选择题答案：变量改写后会通知绑定的文本节点重新插值，所以动态文本无需手动刷新。',
      '填空题答案：图表 8 种（柱状、条形、折线、面积、饼图、环形、散点、雷达）；节点事件 6 种（click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp）。',
      '分类题答案：图表、表格 → 内容展示；选择题、翻牌 → 互动练习；标签页、步骤条 → 版式布局。',
      '「生成结业评语」先清零，再按三条 branch 依次判断 quiz 等于 correct、fill 等于 1、sort 等于 1 各加 1 分；3 分彩带成功音、2 分提示音、其余提醒音。',
    ],
    question: '三道题里，选择题和分类题写进变量的值分别是怎样的？结算按钮怎样把三道题的结果合并成分数？',
    answer: 'quizChoice 写的是字符串 correct 或 wrong；sortable 与 fillBlank 写的是字符串 1 或 0。结算按钮先清零，再用三条 branch 分别判断「等于 correct」「等于 1」「等于 1」，每命中一条就 add 1 分，最后按分数给出彩带、提示音或提醒音。',
    operation:
      '完成左侧选择题、中间两空填空（8 与 6）并提交、右侧拖拽分类；点「生成结业评语」查看得分、评语与彩带；可修改答案后再次生成；点「回到速查表」复习；按 H 开关提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '三题考完，下一站用一张知识地图把 30 页内容复盘成体系。',
    board: '结业口诀：动态文本随变量，图表八种事件六；组件分类记用途，三题全对拿满分。',
  });

  return p;
}

// ---------------------------------------------------------------- 27 复盘 01 知识地图
function buildMapPage(): Page {
  const p = page(
    'gal-map',
    '复盘 01 · 知识地图',
    { type: 'gradient', color: C.bgDeep, color2: '#191540', angle: 150 },
    { type: 'slideRight', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-mp-glow', '知识地图环境光晕', 1320, 50, 480, 170, C.purple, 0.08);
  const h = extHeader(
    'gal-mp', 27,
    '复盘 01 · 知识地图 · 把 30 页串成一张图',
    '知识地图：六站复盘，一眼看见全貌',
    '沿着步骤条回看六站的看点，在标签页里查节点、动作与玩法套路，再用复盘填空把口诀补全。',
    '快捷键已就绪：F 全屏 · H 提示 · 点步骤条切换复盘站',
    1000,
  );

  const stepDyn = extText(
    'gal-mp-step-dyn', '动态文本 · 当前复盘站', 1180, 164, 620, 36,
    '当前复盘：第 {{ext_map_step + 1}} 站 / 6 站', C.mint, 19, { weight: 700, align: 'right' },
  );

  const stepperNode = stepper({
    id: 'gal-mp-stepper', name: '六站复盘步骤条', x: 120, y: 232, width: 1680, height: 152,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'ext_map_step',
    steps: [
      { id: 'gal-mp-step-1', title: '入馆路线', desc: '封面与导览地图', icon: 'flag' },
      { id: 'gal-mp-step-2', title: '基础三馆', desc: '文本图表与题型', icon: 'grid' },
      { id: 'gal-mp-step-3', title: '媒体布局', desc: '素材容器代码块', icon: 'layers' },
      { id: 'gal-mp-step-4', title: '动效动画', desc: '事件动作与转场', icon: 'zap' },
      { id: 'gal-mp-step-5', title: '玩法行业', desc: '五关玩法五行业', icon: 'target' },
      { id: 'gal-mp-step-6', title: '挑战复盘', desc: '抢答测验与工坊', icon: 'trophy' },
    ],
    style: {
      accent: C.gold, doneColor: C.mint, lineColor: C.line, titleColor: C.text, descColor: C.textMuted,
      cardBg: C.panel2, borderColor: C.line, titleSize: 18, descSize: 13, radius: 16,
    },
  });
  interact(stepperNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const tabsNode = tabs({
    id: 'gal-mp-tabs', name: '知识地图标签页', x: 120, y: 400, width: 560, height: 340,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'gal-mp-tab-1', label: '节点速查', icon: 'grid', title: '21 类节点都在这儿', body: '文本、形状、图片、图标、按钮、图表、表格、进度条、热点、翻转卡、选择题、标签页、计时器、粒子特效、分组、步骤条、滑块、代码块、填空题、排序、配对。' },
      { id: 'gal-mp-tab-2', label: '动作事件', icon: 'zap', title: '6 事件 · 15 动作 · 4 页面事件', body: '节点事件：click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp；页面事件：pageEnter、pageLeave、keyDown、backgroundClick；动作含 gotoPage、show / hide / toggle、setVariable、playAudio、branch 等。' },
      { id: 'gal-mp-tab-3', label: '玩法套路', icon: 'target', title: '玩法三件套与行业三步法', body: '玩法：变量记状态 → 条件分支判输赢 → 动效音效给反馈。行业：先亮数据 → 再给洞察 → 最后给行动。' },
    ],
    style: {
      accent: C.gold, cardBg: C.panel2, cardBorder: C.line, tabBg: '#2A2158', activeTabColor: C.goldLight,
      tabColor: C.textMuted, titleColor: C.text, bodyColor: C.textSoft, tabRadius: 12, cardRadius: 20,
      fontSize: 14.5, titleSize: 19, tabSize: 15.5,
    },
  });
  interact(tabsNode, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const mapFlip = flip({
    id: 'gal-mp-flip', name: '复盘翻转卡 · 点击显示答案', x: 700, y: 400, width: 480, height: 160, radius: 18,
    titleSize: 18, bodySize: 14, hint: '点击翻面看答案', shadow: cardShadow,
    front: { title: '自测：想「点击后显示答案」用哪三样？', body: '先别翻面：变量、分支还是显隐？', background: C.panel2, color: C.text, accent: C.purple },
    back: { title: '答案：变量 + click 交互 + show 动作', body: '点击时写入变量或用 condition 限制，再用 show / hide 控制答案文本显隐。', background: '#3A2A6B', color: '#FFF7E8', accent: C.goldLight },
  });
  interact(mapFlip, 'doubleClick', [act.audio('gal-audio-click', false)]);

  const hsCard = group([
    shape('roundRect', { id: 'gal-mp-hsc-bg', name: '复盘三连问底板', x: 0, y: 0, width: 480, height: 160, radius: 18, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-mp-hsc-bar', name: '复盘三连问色条', x: 0, y: 0, width: 6, height: 160, radius: 3, fill: { type: 'solid', color: C.orange } }),
    t({ id: 'gal-mp-hsc-title', name: '复盘三连问标题', x: 20, y: 12, width: 440, height: 26, text: '复盘三连问 · 点热点看提示', style: { fontSize: 16, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    extHotspot('gal-mp-hs-1', '复盘热点 · 变量', 22, 62, '变量', C.gold, '复盘三连问 ①：哪个变量记录了当前状态？它在哪一页被 pageEnter 重置？提示：所有 ext 开头的变量都在进入对应页时复位。', 'right', 42),
    extHotspot('gal-mp-hs-2', '复盘热点 · 分支', 150, 62, '分支', C.mint, '复盘三连问 ②：哪里用 branch 按条件走不同分支？找打地鼠达标、计票公布与结业评语三处。', 'right', 42),
    t({ id: 'gal-mp-hsc-note', name: '复盘三连问说明', x: 20, y: 118, width: 440, height: 30, text: '变量记状态、branch 判真假、显隐控去留——点热点回顾。', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-mp-hs-card', name: '复盘三连问面板', x: 700, y: 580, width: 480, height: 160 });

  const fillNode = fillBlank({
    id: 'gal-mp-fill', name: '复盘口诀填空题', x: 1220, y: 400, width: 580, height: 340,
    prefix: '复盘填空 · 1 空', question: '复盘口诀：变量存状态，____ 判真假，显隐动作控去留。',
    blanks: [
      { id: 'gal-mp-fill-b1', label: '第 1 空 · 判断机制（英文动作名）', placeholder: '填动作名，如 branch', answers: ['branch', '条件分支', 'branch分支', '条件分支动作'], width: 220 },
    ],
    explanation: 'branch 按条件执行 then 或 else 两条分支；显隐由 show、hide、toggle 控制。',
    correctText: '口诀接上了！branch 判真假。', wrongText: '再想想：把动作分成「满足 / 不满足」两条路的是哪一个？',
    variableName: 'ext_map_fill',
    style: {
      questionColor: C.text, textColor: C.textSoft, cardBg: C.panel2, cardBorder: C.line,
      inputBg: C.ink, inputBorder: C.line, focusColor: C.gold, accent: C.gold,
      correctColor: C.green, wrongColor: C.red, fontSize: 16, questionSize: 19, radius: 20,
    },
  });

  // ---------- 底部：口诀 + 去结业测验
  const goBtn = makeBtn({ id: 'gal-mp-go', name: '去结业测验按钮', label: '去结业测验', x: 1300, y: 34, width: 320, height: 62, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 20, radius: 16 });
  const bottomGroup = group([
    shape('roundRect', { id: 'gal-mp-bottom-bg', name: '知识地图口诀底板', x: 0, y: 0, width: 1680, height: 130, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-mp-bottom-bar', name: '知识地图口诀色条', x: 0, y: 0, width: 6, height: 130, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-mp-bottom-1', name: '知识地图口诀', x: 22, y: 12, width: 1240, height: 32, text: '知识地图口诀：导览定路线，基础三馆打底，媒体布局撑场，动效动画添彩，玩法行业落地，挑战复盘收尾。', style: { fontSize: 16.5, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mp-bottom-2', name: '下一步建议', x: 22, y: 46, width: 1240, height: 28, text: '下一步：去结业测验检验三题；随时可以回速查表复习节点与动作。', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-mp-bottom-3', name: '创作建议', x: 22, y: 80, width: 1240, height: 28, text: '创作建议：把模板另存为副本，用创作工坊的方案做一页自己的互动课件。', style: { fontSize: 14.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    goBtn,
  ], { id: 'gal-mp-bottom', name: '知识地图口诀面板', x: 120, y: 760, width: 1680, height: 130 });

  const nav = extNavBar('gal-mp');
  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint, stepDyn, stepperNode, tabsNode, mapFlip, hsCard, fillNode, bottomGroup);

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  animate(stepDyn, 'fadeIn', { startMode: 'delay', delay: 80, duration: 420 });
  animate(stepperNode, 'riseIn', { startMode: 'delay', delay: 100, duration: 500 });
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 150, duration: 500 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 180, duration: 500 });
  animate(mapFlip, 'riseIn', { startMode: 'delay', delay: 200, duration: 500 });
  animate(hsCard, 'riseIn', { startMode: 'delay', delay: 240, duration: 500 });
  animate(bottomGroup, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(goBtn, [act.goto('gal-mastery'), act.audio('gal-audio-chime', false)]);

  interact(p, 'pageEnter', [
    act.setVar('ext_map_step', '0'),
    act.setVar('ext_map_fill', '0'),
    act.wait(700),
    act.show('gal-mp-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-mp-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-mp-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '复盘第一站是知识地图。页面顶部是一根六站步骤条：入馆路线、基础三馆、媒体布局、动效动画、玩法行业、挑战复盘，点击任意一站，右上角的动态文本就会显示「当前复盘：第 x 站 / 6 站」。左边三个标签页可以切换：节点速查列出全部 21 类节点；动作事件列出 6 种节点事件、4 种页面事件与 15 种动作；玩法套路总结玩法三件套「变量记状态、分支判输赢、动效音效给反馈」和行业三步法「先亮数据、再给洞察、最后给行动」。中间上面是一张翻转卡，正面自测「想点击后显示答案用哪三样」，翻面看答案：变量 + click 交互 + show 动作。中间下面是复盘三连问面板，点「变量」「分支」两个热点有提示。右边是复盘填空：变量存状态，____ 判真假，显隐动作控去留——填 branch，提交后会补全口诀。底部是知识地图口诀和「去结业测验」按钮，点一下直达结业测验。',
    goal: '用六站步骤条、标签页、翻转卡、热点与填空把全馆知识复盘成体系，能说出玩法三件套与行业三步法。',
    points: [
      '六站复盘：入馆路线、基础三馆、媒体布局、动效动画、玩法行业、挑战复盘；点击步骤条写入 ext_map_step，右上角动态文本显示第几站。',
      '标签页三栏：节点速查（21 类节点）、动作事件（6 节点事件 + 4 页面事件 + 15 动作）、玩法套路（三件套与行业三步法）。',
      '翻转卡答案：点击显示答案 = 变量 + click 交互 + show 动作；热点三连问提醒变量记状态、branch 判真假、显隐控去留。',
      '复盘填空答案：branch；底部「去结业测验」跳转第 26 页继续挑战。',
    ],
    question: '「变量存状态，branch 判真假，显隐动作控去留」这句话，能对应到打地鼠那关的哪些操作？',
    answer: 'ext_whack 变量记录已敲地鼠数（变量存状态）；branch 判断是否达到 6 只来决定显示通关横幅与彩带（branch 判真假）；show / hide 控制地鼠隐藏、横幅出现（显隐动作控去留）。',
    operation:
      '点击步骤条切换六站，观察右上角动态文本变化；切换三个标签页阅读节点、动作与玩法套路；点击翻转卡翻面看答案；点「变量」「分支」热点；在填空题输入 branch 并提交；点「去结业测验」或按 H 看提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '知识地图复盘完毕，下一站去创作工坊，把学到的组件与交互拼成自己的第一页课件。',
    board: '复盘口诀：六站地图串全馆，变量分支显隐连；套路三步记心间，动手创作最值钱。',
  });

  return p;
}

// ---------------------------------------------------------------- 28 复盘 02 创作工坊
function buildBuilderPage(): Page {
  const p = page(
    'gal-builder',
    '复盘 02 · 创作工坊',
    { type: 'gradient', color: C.bgDeep, color2: '#1B1548', angle: 150 },
    { type: 'slideUp', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-bd-glow', '创作工坊环境光晕', 1320, 50, 480, 170, C.blue, 0.08);
  const h = extHeader(
    'gal-bd', 28,
    '复盘 02 · 创作工坊 · 选场景、挑组件、配交互',
    '创作工坊：三步搭出你的第一页',
    '选一个场景 → 挑几个组件 → 配一种交互，右侧预览区会实时显示你的选择；最后点「生成我的课件方案」看完整方案。',
    '快捷键已就绪：F 全屏 · H 提示 · 点左侧按钮写变量',
    1180,
  );

  // ---------- 左列：四步操作
  const stepLabels = [
    { id: 'gal-bd-label-1', text: '① 选场景（单选）· 点一下即时写入变量', color: C.gold },
    { id: 'gal-bd-label-2', text: '② 选组件（可多选）· 再点一次取消', color: C.mint },
    { id: 'gal-bd-label-3', text: '③ 选交互（单选）· 决定课件怎么互动', color: C.blue },
    { id: 'gal-bd-label-4', text: '④ 生成方案 · 右侧预览与检查清单实时同步', color: C.goldLight },
  ];
  const labelYs = [224, 338, 450, 562];
  const labelNodes = stepLabels.map((item, index) => t({
    id: item.id, name: `工坊步骤标题 ${index + 1}`, x: 120, y: labelYs[index], width: 880, height: 28, text: item.text,
    style: { fontSize: 17, fontWeight: 700, color: item.color, valign: 'middle', wrap: false, lineHeight: 1.3 },
  }));

  const sceneDefs: { id: string; label: string; value: string; icon: string }[] = [
    { id: 'gal-bd-scene-1', label: '课堂讲解', value: '课堂讲解', icon: 'graduationCap' },
    { id: 'gal-bd-scene-2', label: '商业汇报', value: '商业汇报', icon: 'briefcase' },
    { id: 'gal-bd-scene-3', label: '活动招募', value: '活动招募', icon: 'users' },
  ];
  const sceneBtns = sceneDefs.map((def, i) => {
    const b = makeBtn({ id: def.id, name: `场景按钮 · ${def.label}`, label: def.label, x: 120 + i * 252, y: 258, width: 240, height: 56, icon: def.icon, iconPosition: 'left', tone: 'gold', fontSize: 18, radius: 14 });
    wireBtn(b, [act.setVar('ext_build_scene', def.value), act.audio('gal-audio-click', false)]);
    return b;
  });

  const compDefs: { id: string; label: string; icon: string; varName: string; blockId: string }[] = [
    { id: 'gal-bd-comp-text', label: '文本 text', icon: 'text', varName: 'ext_build_text', blockId: 'gal-bd-prev-text' },
    { id: 'gal-bd-comp-chart', label: '图表 chart', icon: 'chartBar', varName: 'ext_build_chart', blockId: 'gal-bd-prev-chart' },
    { id: 'gal-bd-comp-quiz', label: '互动题 quiz', icon: 'target', varName: 'ext_build_quiz', blockId: 'gal-bd-prev-quiz' },
  ];
  const compBtns = compDefs.map((def, i) => {
    const b = makeBtn({ id: def.id, name: `组件开关按钮 · ${def.label}`, label: def.label, x: 120 + i * 252, y: 372, width: 240, height: 56, icon: def.icon, iconPosition: 'left', tone: 'mint', fontSize: 17, radius: 14 });
    wireBtn(b, [
      act.branch(
        when(def.varName, 'eq', 'yes'),
        [act.setVar(def.varName, 'no'), act.hide(def.blockId, 'fade'), act.audio('gal-audio-click', false)],
        [act.setVar(def.varName, 'yes'), act.show(def.blockId, 'pop'), act.audio('gal-audio-chime', false)],
      ),
    ]);
    return b;
  });

  const fxDefs: { id: string; label: string; value: string; icon: string }[] = [
    { id: 'gal-bd-fx-1', label: '点击显示答案', value: '点击显示答案', icon: 'eye' },
    { id: 'gal-bd-fx-2', label: '条件分支判分', value: '条件分支判分', icon: 'zap' },
    { id: 'gal-bd-fx-3', label: '计时挑战', value: '计时挑战', icon: 'clock' },
  ];
  const fxBtns = fxDefs.map((def, i) => {
    const b = makeBtn({ id: def.id, name: `交互按钮 · ${def.label}`, label: def.label, x: 120 + i * 252, y: 484, width: 240, height: 56, icon: def.icon, iconPosition: 'left', tone: 'blue', fontSize: 17, radius: 14 });
    wireBtn(b, [act.setVar('ext_build_fx', def.value), act.audio('gal-audio-click', false)]);
    return b;
  });

  const generateBtn = makeBtn({ id: 'gal-bd-generate', name: '生成我的课件方案按钮', label: '生成我的课件方案', x: 120, y: 596, width: 400, height: 64, icon: 'sparkles', iconPosition: 'left', tone: 'gold', fontSize: 21, radius: 16 });
  const resetBtn = makeBtn({ id: 'gal-bd-reset', name: '清空选择按钮', label: '清空选择', x: 536, y: 596, width: 200, height: 64, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });

  const resultGroup = group([
    shape('roundRect', { id: 'gal-bd-result-bg', name: '方案结果底板', x: 0, y: 0, width: 880, height: 186, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-bd-result-bar', name: '方案结果色条', x: 0, y: 0, width: 6, height: 186, radius: 3, fill: { type: 'solid', color: C.gold } }),
    t({ id: 'gal-bd-result-title', name: '方案结果标题', x: 20, y: 10, width: 640, height: 28, text: '我的课件方案 · 点击「生成我的课件方案」查看', style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-result-plan', name: '动态文本 · 方案组成', x: 20, y: 42, width: 840, height: 56, text: "方案：{{ext_build_scene}} ＋ 组件：{{ext_build_text == 'yes' ? '文本 ' : '— '}}{{ext_build_chart == 'yes' ? '图表 ' : '— '}}{{ext_build_quiz == 'yes' ? '互动题' : '—'}} ＋ 交互：{{ext_build_fx}}", style: { fontSize: 18, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: true, lineHeight: 1.5 } }),
    t({ id: 'gal-bd-result-status', name: '动态文本 · 方案完整度', x: 20, y: 102, width: 840, height: 66, text: "{{ext_build_scene != '未选场景' && ext_build_fx != '未选交互' && ext_build_text == 'yes' && ext_build_chart == 'yes' && ext_build_quiz == 'yes' ? '方案完整：场景、文本、图表、互动题与交互全部就绪，撒彩带庆祝！' : '方案还不完整：继续补全场景、三个组件与交互，完整度 100% 时会撒彩带并播成功音。'}}", style: { fontSize: 15.5, fontWeight: 600, color: C.mintLight, valign: 'top', wrap: true, lineHeight: 1.6 } }),
  ], { id: 'gal-bd-result', name: '方案结果面板（初始隐藏）', x: 120, y: 686, width: 880, height: 186, visible: false });

  // ---------- 右列：实时预览面板
  const prevText = group([
    shape('roundRect', { id: 'gal-bd-prev-text-bg', name: '文本块示意底板', x: 0, y: 0, width: 200, height: 120, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.mint, width: 1.5 } }),
    t({ id: 'gal-bd-prev-text-title', name: '文本块示意标题', x: 12, y: 8, width: 176, height: 24, text: '文本块', style: { fontSize: 15, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-prev-text-body', name: '文本块示意正文', x: 12, y: 36, width: 176, height: 74, text: '标题\n正文段落\n动态文本', style: { fontSize: 13, fontWeight: 500, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.7 } }),
  ], { id: 'gal-bd-prev-text', name: '文本组件预览块（初始隐藏）', x: 44, y: 190, width: 200, height: 120, visible: false });

  const prevChart = group([
    shape('roundRect', { id: 'gal-bd-prev-chart-bg', name: '图表块示意底板', x: 0, y: 0, width: 200, height: 120, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.mint, width: 1.5 } }),
    t({ id: 'gal-bd-prev-chart-title', name: '图表块示意标题', x: 12, y: 8, width: 176, height: 24, text: '图表块', style: { fontSize: 15, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('rect', { id: 'gal-bd-prev-chart-axis', name: '图表块基线', x: 24, y: 99, width: 152, height: 2, radius: 1, fill: { type: 'solid', color: C.line } }),
    shape('roundRect', { id: 'gal-bd-prev-chart-bar-1', name: '图表块柱 1', x: 28, y: 62, width: 26, height: 37, radius: 5, fill: { type: 'solid', color: C.gold } }),
    shape('roundRect', { id: 'gal-bd-prev-chart-bar-2', name: '图表块柱 2', x: 68, y: 44, width: 26, height: 55, radius: 5, fill: { type: 'solid', color: C.mint } }),
    shape('roundRect', { id: 'gal-bd-prev-chart-bar-3', name: '图表块柱 3', x: 108, y: 54, width: 26, height: 45, radius: 5, fill: { type: 'solid', color: C.blue } }),
    shape('roundRect', { id: 'gal-bd-prev-chart-bar-4', name: '图表块柱 4', x: 148, y: 32, width: 26, height: 67, radius: 5, fill: { type: 'solid', color: C.purple } }),
  ], { id: 'gal-bd-prev-chart', name: '图表组件预览块（初始隐藏）', x: 264, y: 190, width: 200, height: 120, visible: false });

  const prevQuiz = group([
    shape('roundRect', { id: 'gal-bd-prev-quiz-bg', name: '互动题块示意底板', x: 0, y: 0, width: 200, height: 120, radius: 14, fill: { type: 'solid', color: '#2A2158' }, stroke: { color: C.mint, width: 1.5 } }),
    t({ id: 'gal-bd-prev-quiz-title', name: '互动题块示意标题', x: 12, y: 8, width: 176, height: 24, text: '互动题块', style: { fontSize: 15, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'gal-bd-prev-quiz-opt-a-bg', name: '互动题块选项 A 底', x: 12, y: 40, width: 176, height: 30, radius: 8, fill: { type: 'solid', color: '#3A2F7A' }, stroke: { color: C.line, width: 1 } }),
    t({ id: 'gal-bd-prev-quiz-opt-a', name: '互动题块选项 A', x: 22, y: 40, width: 156, height: 30, text: 'A. 选项一', style: { fontSize: 13, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'gal-bd-prev-quiz-opt-b-bg', name: '互动题块选项 B 底', x: 12, y: 78, width: 176, height: 30, radius: 8, fill: { type: 'solid', color: '#3A2F7A' }, stroke: { color: C.line, width: 1 } }),
    t({ id: 'gal-bd-prev-quiz-opt-b', name: '互动题块选项 B', x: 22, y: 78, width: 156, height: 30, text: 'B. 选项二', style: { fontSize: 13, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-bd-prev-quiz', name: '互动题组件预览块（初始隐藏）', x: 484, y: 190, width: 200, height: 120, visible: false });

  const previewHotspot = extHotspot('gal-bd-hs', '创作工坊热点', 676, 6, '变量', C.blue, '预览区的场景、组件与交互文字都来自变量：点击左侧按钮写入变量，动态文本重新插值，预览就即时刷新。', 'left', 42);
  const previewGroup = group([
    shape('roundRect', { id: 'gal-bd-preview-bg', name: '实时预览底板', x: 0, y: 0, width: 740, height: 660, radius: 22, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
    shape('rect', { id: 'gal-bd-preview-bar', name: '实时预览色条', x: 0, y: 0, width: 6, height: 660, radius: 3, fill: { type: 'solid', color: C.blue } }),
    t({ id: 'gal-bd-preview-title', name: '实时预览标题', x: 22, y: 12, width: 500, height: 28, text: '实时预览 · 你的课件', style: { fontSize: 17, fontWeight: 700, color: C.blue, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    previewHotspot,
    shape('roundRect', { id: 'gal-bd-preview-frame', name: '课件预览框', x: 22, y: 50, width: 696, height: 300, radius: 18, fill: { type: 'solid', color: '#120E28' }, stroke: { color: C.line, width: 1.5 } }),
    t({ id: 'gal-bd-preview-scene', name: '动态文本 · 预览场景', x: 44, y: 64, width: 650, height: 34, text: '场景：{{ext_build_scene}}', style: { fontSize: 21, fontWeight: 700, color: C.goldLight, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-preview-comp', name: '动态文本 · 预览组件', x: 44, y: 102, width: 650, height: 30, text: "组件：{{ext_build_text == 'yes' ? '文本 ' : ''}}{{ext_build_chart == 'yes' ? '图表 ' : ''}}{{ext_build_quiz == 'yes' ? '互动题' : ''}}{{ext_build_text == 'no' && ext_build_chart == 'no' && ext_build_quiz == 'no' ? '尚未选择' : ''}}", style: { fontSize: 17, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-preview-fx', name: '动态文本 · 预览交互', x: 44, y: 134, width: 650, height: 30, text: '交互：{{ext_build_fx}}', style: { fontSize: 17, fontWeight: 600, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    prevText, prevChart, prevQuiz,
    t({ id: 'gal-bd-preview-hint', name: '预览操作提示', x: 22, y: 360, width: 696, height: 30, text: '点左侧 ② 的三个按钮，预览区会立即显示或移除对应的组件块。', style: { fontSize: 14, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-complete', name: '动态文本 · 方案完整度', x: 22, y: 398, width: 696, height: 36, text: "{{ext_build_scene != '未选场景' && ext_build_fx != '未选交互' && ext_build_text == 'yes' && ext_build_chart == 'yes' && ext_build_quiz == 'yes' ? '方案完整度：100% · 可以生成方案啦！' : '方案完整度：还差一些，把场景、组件与交互补齐吧。'}}", style: { fontSize: 17, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-check-title', name: '检查清单标题', x: 22, y: 446, width: 696, height: 26, text: '方案检查清单', style: { fontSize: 15.5, fontWeight: 700, color: C.textSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'gal-bd-checklist', name: '动态文本 · 方案检查清单', x: 22, y: 478, width: 696, height: 112, text: "场景 {{ext_build_scene != '未选场景' ? '✓' : '○'}} · 文本 {{ext_build_text == 'yes' ? '✓' : '○'}} · 图表 {{ext_build_chart == 'yes' ? '✓' : '○'}} · 互动题 {{ext_build_quiz == 'yes' ? '✓' : '○'}} · 交互 {{ext_build_fx != '未选交互' ? '✓' : '○'}}", style: { fontSize: 19, fontWeight: 700, color: C.goldLight, valign: 'top', wrap: true, lineHeight: 1.9 } }),
    t({ id: 'gal-bd-preview-note', name: '预览补充说明', x: 22, y: 606, width: 696, height: 30, text: '预览组件为示意：真实项目里可替换为真实图表、题目与图片节点。', style: { fontSize: 13.5, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'gal-bd-preview', name: '实时预览面板', x: 1060, y: 230, width: 740, height: 660 });

  const confetti = effect({
    id: 'gal-bd-confetti', name: '创作方案完成彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, C.orange, '#FFFFFF'],
    count: 44, speed: 0.9, size: 0.95, loop: false, autoPlay: false, visible: false,
  });

  const nav = extNavBar('gal-bd');
  add(
    p, glow, h.kick, h.num, h.title, h.lead, h.tip, nav.prev, nav.next, nav.hint,
    ...labelNodes, ...sceneBtns, ...compBtns, ...fxBtns,
    generateBtn, resetBtn, resultGroup, previewGroup, confetti,
  );

  enterHeader(h);
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });
  animate(nav.next, 'riseIn', { startMode: 'delay', delay: 640, duration: 380 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });
  labelNodes.forEach((node, index) => animate(node, 'fadeIn', { startMode: 'delay', delay: 80 + index * 120, duration: 400 }));
  sceneBtns.forEach((node, index) => animate(node, 'riseIn', { startMode: 'delay', delay: 120 + index * 40, duration: 440 }));
  compBtns.forEach((node, index) => animate(node, 'riseIn', { startMode: 'delay', delay: 240 + index * 40, duration: 440 }));
  fxBtns.forEach((node, index) => animate(node, 'riseIn', { startMode: 'delay', delay: 360 + index * 40, duration: 440 }));
  animate(generateBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 460 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 460 });
  animate(previewGroup, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2300 });

  wireBtn(generateBtn, [
    act.show('gal-bd-result', 'pop'),
    act.branch(
      when('ext_build_scene', 'neq', '未选场景'),
      [
        act.branch(
          when('ext_build_fx', 'neq', '未选交互'),
          [
            act.branch(
              when('ext_build_text', 'eq', 'yes'),
              [
                act.branch(
                  when('ext_build_chart', 'eq', 'yes'),
                  [
                    act.branch(
                      when('ext_build_quiz', 'eq', 'yes'),
                      [act.show('gal-bd-confetti', 'none'), act.audio('gal-audio-success', false)],
                      [act.audio('gal-audio-chime', false)],
                    ),
                  ],
                  [act.audio('gal-audio-chime', false)],
                ),
              ],
              [act.audio('gal-audio-chime', false)],
            ),
          ],
          [act.audio('gal-audio-chime', false)],
        ),
      ],
      [act.audio('gal-audio-chime', false)],
    ),
  ]);

  wireBtn(resetBtn, [
    act.setVar('ext_build_scene', '未选场景'),
    act.setVar('ext_build_text', 'no'),
    act.setVar('ext_build_chart', 'no'),
    act.setVar('ext_build_quiz', 'no'),
    act.setVar('ext_build_fx', '未选交互'),
    act.hide('gal-bd-result', 'fade'),
    act.hide('gal-bd-prev-text', 'fade'),
    act.hide('gal-bd-prev-chart', 'fade'),
    act.hide('gal-bd-prev-quiz', 'fade'),
    act.audio('gal-audio-click', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_build_scene', '未选场景'),
    act.setVar('ext_build_text', 'no'),
    act.setVar('ext_build_chart', 'no'),
    act.setVar('ext_build_quiz', 'no'),
    act.setVar('ext_build_fx', '未选交互'),
    act.hide('gal-bd-result', 'none'),
    act.hide('gal-bd-prev-text', 'none'),
    act.hide('gal-bd-prev-chart', 'none'),
    act.hide('gal-bd-prev-quiz', 'none'),
    act.wait(700),
    act.show('gal-bd-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-bd-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-bd-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '复盘第二站是创作工坊。左侧分四步：第一步选场景，课堂讲解、商业汇报、活动招募三选一，点击按钮就把场景写进变量，右侧预览「场景：」那一行立刻变化；第二步选组件，文本、图表、互动题三个按钮可以多选，每点一次用 branch 判断变量：如果是 no 就改成 yes 并让对应的预览块弹出，如果是 yes 就改回 no 并把预览块淡出；第三步选交互，点击显示答案、条件分支判分、计时挑战三选一，同样立刻写入变量并刷新预览；第四步点「生成我的课件方案」，结果区会显示由场景、组件与交互拼成的完整方案，当场景、三个组件与交互全部选齐时，branch 嵌套判断全部通过，就会撒出彩带并播成功音，同时结果区的动态文本提示「方案完整」。右侧预览面板里有预览框、三个组件预览块、完整度动态文本和一张检查清单，已选的显示对勾，未选的显示空心圆；右上角「变量」热点解释了预览刷新的原理。「清空选择」可以把五个变量和预览一键复位。',
    goal: '通过选场景、挑组件、配交互体验「按钮写变量 → 动态文本刷新 → 条件分支判断」的闭环，并生成一份属于自己的课件方案。',
    points: [
      '四个步骤：① 选场景（课堂讲解 / 商业汇报 / 活动招募）→ ② 选组件（文本、图表、互动题，可多选）→ ③ 选交互（点击显示答案 / 条件分支判分 / 计时挑战）→ ④ 生成方案。',
      '组件按钮用 branch 开关：变量等于 yes 就改回 no 并 hide 预览块，否则写 yes 并 show 预览块，实现再点一次取消。',
      '预览面板的动态文本实时读取 ext_build_scene、三个组件变量与 ext_build_fx；检查清单里 ✓ 表示已选、○ 表示还缺。',
      '场景、交互与三个组件全部选齐时，「生成我的课件方案」的嵌套 branch 全部通过，撒彩带并播成功音；「清空选择」复位五个变量与预览。',
    ],
    question: '为什么三个「组件」按钮既要点一次显示、再点一次隐藏？交互里用到了哪种动作和什么条件？',
    answer: '每个组件按钮的 click 交互里放了一条 branch，条件判断对应变量是否等于 yes：等于 yes 就走 then 把变量改回 no 并 hide 预览块，否则走 else 把变量改成 yes 并 show 预览块，从而实现再点一次取消的开关效果。',
    operation:
      '依次选一个场景、点选三个组件（可再点一次取消）、选一种交互，观察右侧预览、完整度与检查清单变化；点「生成我的课件方案」查看方案与彩带；点「清空选择」复位后再组合一次；点「变量」热点；按 H 开关提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '方案已经生成，最后一站是通关预告：点亮三盏预告灯，从前门走进第 30 页的创作挑战。',
    board: '工坊口诀：场景组件加交互，按钮写值文本新；检查清单打勾勾，方案完整撒彩带。',
  });

  return p;
}

// ---------------------------------------------------------------- 29 收官预告 通关与荣誉
function buildNextPage(): Page {
  const p = page(
    'gal-next',
    '收官预告 · 通关与荣誉',
    { type: 'gradient', color: C.bgDeep, color2: '#21164A', angle: 140 },
    { type: 'flip', duration: 380, easing: 'easeOutCubic' },
  );

  const glow = extGlow('gal-nx-glow', '通关预告环境光晕', 1320, 50, 480, 180, C.gold, 0.09);
  const h = extHeader(
    'gal-nx', 29,
    '收官预告 · 通往第 30 页的挑战',
    '通关预告：集齐展馆印章，领首席策展人证书',
    '你已经走过 29 页：回顾七大章节，点亮三盏预告灯，然后从前门走进最后一页「创作挑战与总结」。',
    '快捷键已就绪：F 全屏 · H 提示 · 点亮三灯会撒彩带',
    1180,
  );

  const certHotspot = extHotspot('gal-nx-hs', '通关证书热点', 1786, 162, '证书', C.gold, '通关证书：最后一页会展示你收集的 8 枚馆章与结业成绩；三盏预告灯全部点亮，也代表你已准备好独立创作。', 'left', 44);

  // ---------- 七大章节回顾条
  const chapterDefs = [
    { n: '01', title: '入馆·路线', desc: '封面与导览', accent: C.gold },
    { n: '02', title: '基础三馆', desc: '文本图表题型', accent: C.mint },
    { n: '03', title: '媒体与布局', desc: '素材容器代码', accent: C.blue },
    { n: '04', title: '动效与速查', desc: '动效动画转场', accent: C.purple },
    { n: '05', title: '玩法互动馆', desc: '五关小游戏', accent: C.orange },
    { n: '06', title: '行业场景馆', desc: '五个行业页', accent: C.goldLight },
    { n: '07', title: '挑战与复盘馆', desc: '抢答测验工坊', accent: C.mintLight },
  ];
  const chapterChips = chapterDefs.map((def, index) => group([
    shape('roundRect', { id: `gal-nx-ch-${index + 1}-bg`, name: '章节回顾底板', x: 0, y: 0, width: 228, height: 104, radius: 16, fill: cardFill, stroke: cardStroke, shadow: softShadow }),
    shape('rect', { id: `gal-nx-ch-${index + 1}-bar`, name: '章节回顾色条', x: 0, y: 0, width: 5, height: 104, radius: 2.5, fill: { type: 'solid', color: def.accent } }),
    extReadout(`gal-nx-ch-${index + 1}-no`, '章节序号', 12, 6, 60, 30, def.n, def.accent, 19),
    t({ id: `gal-nx-ch-${index + 1}-title`, name: '章节回顾标题', x: 12, y: 36, width: 204, height: 28, text: def.title, style: { fontSize: 17, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: `gal-nx-ch-${index + 1}-desc`, name: '章节回顾说明', x: 12, y: 66, width: 204, height: 26, text: def.desc, style: { fontSize: 13, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: `gal-nx-ch-${index + 1}`, name: `章节回顾卡 ${def.n}`, x: 120 + index * 240, y: 252, width: 228, height: 104 }));

  // ---------- 三盏预告灯
  const lightDefs: {
    id: string; cardId: string; varName: string; icon: string; accent: string; title: string; desc: string; btnLabel: string; tone: BtnTone;
  }[] = [
    { id: 'gal-nx-btn-a', cardId: 'gal-nx-card-a', varName: 'ext_next_a', icon: 'target', accent: C.gold, title: '玩法五关已体验', desc: '打地鼠、翻牌、迷宫、调参、连点，五关都玩过，就可以点亮第一盏预告灯。', btnLabel: '点亮预告灯 ①', tone: 'gold' },
    { id: 'gal-nx-btn-b', cardId: 'gal-nx-card-b', varName: 'ext_next_b', icon: 'briefcase', accent: C.mint, title: '行业场景已走完', desc: '商业汇报、电商、代码、计票、实验，五个行业页完成后，点亮第二盏预告灯。', btnLabel: '点亮预告灯 ②', tone: 'mint' },
    { id: 'gal-nx-btn-c', cardId: 'gal-nx-card-c', varName: 'ext_next_c', icon: 'trophy', accent: C.blue, title: '挑战复盘已就绪', desc: '限时抢答、找不同、结业测验与知识地图都体验完，点亮最后一盏预告灯。', btnLabel: '点亮预告灯 ③', tone: 'blue' },
  ];

  const lightCards: GroupNode[] = [];
  const lightBtns: ButtonNode[] = [];
  lightDefs.forEach((def, index) => {
    const btn = makeBtn({ id: def.id, name: `预告灯按钮 ${index + 1}`, label: def.btnLabel, x: 270, y: 176, width: 230, height: 56, icon: 'star', iconPosition: 'left', tone: def.tone, fontSize: 18, radius: 14 });
    const lit = badgeText(`gal-nx-lit-${index + 1}`, `已点亮标记 ${index + 1}`, 20, 180, 230, 44, '已点亮 ✓ 预告灯', C.mint, C.ink, 17);
    const card = group([
      shape('roundRect', { id: `${def.cardId}-bg`, name: '预告灯卡底板', x: 0, y: 0, width: 520, height: 250, radius: 20, fill: cardFill, stroke: cardStroke, shadow: cardShadow }),
      shape('rect', { id: `${def.cardId}-bar`, name: '预告灯卡色条', x: 0, y: 0, width: 6, height: 250, radius: 3, fill: { type: 'solid', color: def.accent } }),
      shape('roundRect', { id: `${def.cardId}-icbg`, name: '预告灯卡图标底', x: 20, y: 18, width: 56, height: 56, radius: 16, fill: { type: 'solid', color: def.accent, opacity: 0.16 }, stroke: { color: def.accent, width: 1.5 } }),
      icon({ id: `${def.cardId}-icon`, name: '预告灯卡图标', x: 30, y: 28, width: 36, height: 36, icon: def.icon, color: def.accent, strokeWidth: 2 }),
      t({ id: `${def.cardId}-title`, name: '预告灯卡标题', x: 88, y: 18, width: 410, height: 56, text: def.title, style: { fontSize: 21, fontWeight: 800, color: C.text, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${def.cardId}-desc`, name: '预告灯卡说明', x: 22, y: 88, width: 476, height: 74, text: def.desc, style: { fontSize: 15, fontWeight: 400, color: C.textSoft, valign: 'top', wrap: true, lineHeight: 1.65 } }),
      lit, btn,
    ], { id: def.cardId, name: `预告灯卡 ${index + 1}`, x: 120 + index * 560, y: 400, width: 520, height: 250 });
    lightCards.push(card);
    lightBtns.push(btn);
  });

  lightDefs.forEach((def, index) => {
    wireBtn(lightBtns[index], [
      act.setVar(def.varName, 'yes'),
      act.addVar('ext_next_count', '1'),
      act.show(`gal-nx-lit-${index + 1}`, 'pop'),
      act.hide(def.id, 'fade'),
      act.audio('gal-audio-chime', false),
      act.branch(
        when('ext_next_count', 'gte', '3'),
        [act.show('gal-nx-alldone', 'pop'), act.show('gal-nx-confetti', 'none'), act.audio('gal-audio-success', false)],
        [],
      ),
    ]);
  });

  const allDone = badgeText('gal-nx-alldone', '三灯全亮通关横幅', 360, 664, 1200, 50, '三盏预告灯全部点亮！可以进入第 30 页完成创作挑战了', C.mint, C.ink, 20);
  const goBtn = makeBtn({ id: 'gal-nx-go', name: '进入最后一页按钮', label: '进入最后一页：创作挑战', x: 120, y: 744, width: 440, height: 66, icon: 'flag', iconPosition: 'left', tone: 'gold', fontSize: 21, radius: 16 });
  const homeBtn = makeBtn({ id: 'gal-nx-home', name: '回到封面按钮', label: '回到封面再逛一遍', x: 590, y: 744, width: 300, height: 66, icon: 'home', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const resetBtn = makeBtn({ id: 'gal-nx-reset', name: '重新打卡按钮', label: '重新打卡', x: 920, y: 744, width: 220, height: 66, icon: 'refresh', iconPosition: 'left', tone: 'ghost', fontSize: 18, radius: 16 });
  const progress = extText(
    'gal-nx-progress', '动态文本 · 打卡进度', 1180, 752, 620, 50,
    "打卡进度：{{ext_next_count}} / 3 盏灯（{{ext_next_count >= 3 ? '全部点亮' : '还差 ' + (3 - ext_next_count) + ' 盏'}}）",
    C.goldLight, 19, { weight: 700, align: 'right' },
  );

  const confetti = effect({
    id: 'gal-nx-confetti', name: '三灯全亮彩带粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.goldLight, C.mint, C.blue, C.purple, C.orange, '#FFFFFF'],
    count: 46, speed: 0.92, size: 0.95, loop: false, autoPlay: false, visible: false,
  });

  add(p, glow, h.kick, h.num, h.title, h.lead, h.tip, certHotspot, ...chapterChips, ...lightCards, allDone, goBtn, homeBtn, resetBtn, progress, confetti);

  enterHeader(h);
  animate(certHotspot, 'fadeIn', { startMode: 'delay', delay: 90, duration: 420 });
  chapterChips.forEach((chip, index) => animate(chip, 'riseIn', { startMode: 'delay', delay: 100 + index * 45, duration: 440 }));
  lightCards.forEach((card, index) => animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 60, duration: 480 }));
  animate(goBtn, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });
  animate(homeBtn, 'riseIn', { startMode: 'delay', delay: 450, duration: 460 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(progress, 'fadeIn', { startMode: 'delay', delay: 510, duration: 420 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 2400 });

  wireBtn(goBtn, [act.goto('gal-challenge'), act.audio('gal-audio-chime', false)]);
  wireBtn(homeBtn, [act.goto('gal-cover'), act.audio('gal-audio-click', false)]);
  wireBtn(resetBtn, [
    act.setVar('ext_next_a', 'no'),
    act.setVar('ext_next_b', 'no'),
    act.setVar('ext_next_c', 'no'),
    act.setVar('ext_next_count', '0'),
    act.hide('gal-nx-lit-1', 'fade'),
    act.hide('gal-nx-lit-2', 'fade'),
    act.hide('gal-nx-lit-3', 'fade'),
    act.hide('gal-nx-alldone', 'fade'),
    act.show('gal-nx-btn-a', 'pop'),
    act.show('gal-nx-btn-b', 'pop'),
    act.show('gal-nx-btn-c', 'pop'),
    act.audio('gal-audio-click', false),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ext_next_a', 'no'),
    act.setVar('ext_next_b', 'no'),
    act.setVar('ext_next_c', 'no'),
    act.setVar('ext_next_count', '0'),
    act.hide('gal-nx-lit-1', 'none'),
    act.hide('gal-nx-lit-2', 'none'),
    act.hide('gal-nx-lit-3', 'none'),
    act.hide('gal-nx-alldone', 'none'),
    act.show('gal-nx-btn-a', 'none'),
    act.show('gal-nx-btn-b', 'none'),
    act.show('gal-nx-btn-c', 'none'),
    act.wait(700),
    act.show('gal-nx-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('gal-nx-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('gal-nx-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站预告是通关预告。页面顶部用七张小卡回顾七大章节：入馆路线、基础三馆、媒体与布局、动效与速查、玩法互动馆、行业场景馆、挑战与复盘馆。中间三张预告灯卡片对应三件事：玩法五关是否体验过、五个行业场景是否走完、挑战与复盘是否就绪。每张卡片上有一个「点亮预告灯」按钮，点击后把对应变量写为 yes，同时总计数加一，卡片上弹出「已点亮 ✓ 预告灯」标记并隐藏按钮，还会响提示音；当三盏灯全部点亮时，branch 判断计数大于等于 3，页面中间弹出绿色横幅「三盏预告灯全部点亮！」，并撒出彩带、播成功音。右下角动态文本实时显示「打卡进度：x / 3 盏灯（还差几盏或全部点亮）」。底部有三个入口：「进入最后一页：创作挑战」前往第 30 页；「回到封面再逛一遍」回到第 1 页；「重新打卡」把三盏灯和计数清零，恢复三个按钮。「证书」热点提示第 30 页会展示你收集的 8 枚馆章与成绩。',
    goal: '回顾七大章节，完成三盏预告灯打卡并理解计数达标触发横幅与彩带的玩法，然后进入第 30 页创作挑战。',
    points: [
      '七大章节回顾：入馆路线、基础三馆、媒体与布局、动效与速查、玩法互动馆、行业场景馆、挑战与复盘馆。',
      '三盏预告灯分别对应玩法五关、五个行业场景与挑战复盘体验；点亮后写入 ext_next_a / b / c 并把 ext_next_count 加 1，卡片显示「已点亮 ✓ 预告灯」。',
      '计数大于等于 3 时 branch 触发：弹出「三盏预告灯全部点亮」横幅、撒彩带并播成功音；动态文本同步显示打卡进度。',
      '底部三个入口：进入第 30 页创作挑战、回到封面再逛一遍、重新打卡（清零三灯、计数与按钮）。',
    ],
    question: '三盏预告灯是怎么计数的？如果只点亮两盏，页面会给出什么反馈？',
    answer: '每盏灯变量初始都是 no，点亮时写为 yes 并给 ext_next_count 加 1；点亮单盏只弹出已点亮标记并响提示音；只有计数大于等于 3 才触发「三盏全亮」横幅、彩带和成功音。',
    operation:
      '依次点击三张卡片上的「点亮预告灯」按钮，观察标记、进度与彩带；点「重新打卡」复位后再点一次；点「进入最后一页：创作挑战」前往第 30 页，或点「回到封面再逛一遍」；点「证书」热点；按 H 开关提示、F 全屏；点击空白画布收起提示并停止声音。',
    transition: '预告灯全部点亮。欢迎走进第 30 页「创作挑战与总结」，把 30 页所学汇成一次综合挑战，领取首席策展人证书。',
    board: '预告口诀：七章回顾一眼清，三盏明灯打卡行；全亮彩带飘起来，终章挑战即刻启。',
  });

  return p;
}

/** 创建“组件奇境：21 类节点与交互动效体验馆”平台功能示例模板项目（30 页，1920×1080） */
export function createComponentGalleryTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildGuidePage(),
    buildTextShapePage(),
    buildChartsPage(),
    buildInteractivePage(),
    buildMediaPage(),
    buildLayoutPage(),
    buildMotionPage(),
    buildAnimationPage(),
    buildCheatsheetPage(),
    buildPlayIntroPage(),
    buildWhackPage(),
    buildMemoryPage(),
    buildMazePage(),
    buildTunerPage(),
    buildChainPage(),
    buildIndustryIntroPage(),
    buildReportPage(),
    buildShopPage(),
    buildCodeLabPage(),
    buildVotePage(),
    buildSciencePage(),
    buildReviewIntroPage(),
    buildRushPage(),
    buildSpotPage(),
    buildMasteryPage(),
    buildMapPage(),
    buildBuilderPage(),
    buildNextPage(),
    buildChallengePage(),
  ];

  const project = makeProject({
    name: '组件奇境：21 类节点与交互动效体验馆',
    description: '平台功能示例模板：深紫黑展馆风格，30 页覆盖全部 21 类节点、8 种图表、6 种节点事件、4 种页面事件与 15 种交互动作；含原创 SVG 图示与内嵌 WAV 提示音、动态文本、条件分支与多种转场；新增玩法互动馆、行业场景馆与挑战复盘馆，是一份可玩的组件活体说明书。',
    templateId: 'component-gallery',
    pages,
    variables: vars(
      ['gal_score', '0'],
      ['gal_route', '0'],
      ['gal_tip_open', 'false'],
      ['gal_visited', '未打卡'],
      ['gal_text_quiz', '0'],
      ['gal_chart_quiz', '0'],
      ['gal_type_quiz', '0'],
      ['gal_fill', '0'],
      ['gal_match', '0'],
      ['gal_sort', '0'],
      ['gal_slider', '50'],
      ['gal_level', '待评估'],
      ['gal_step', '0'],
      ['gal_motion_log', '尚未操作'],
      ['gal_anim_quiz', '0'],
      ['gal_sheet_fill', '0'],
      ['gal_sheet_match', '0'],
      ['gal_sheet_sort', '0'],
      ['gal_sheet_quiz', '0'],
      ['gal_vote', '0'],
      ['gal_challenge', '0'],
      ['gal_badge', 'false'],
      ['ext_whack', '0'],
      ['ext_whack_done', 'no'],
      ['ext_mem_flip', '0'],
      ['ext_mem_done', 'no'],
      ['ext_maze_pos', '0'],
      ['ext_maze_step', '0'],
      ['ext_maze_done', 'no'],
      ['ext_tune_speed', '50'],
      ['ext_tune_font', '24'],
      ['ext_tune_bright', '80'],
      ['ext_tune_level', '待评估'],
      ['ext_chain', '0'],
      ['ext_chain_try', '0'],
      ['ext_chain_done', 'no'],
      ['ext_report_fill', '0'],
      ['ext_shop_quiz', '0'],
      ['ext_shop_sort', '0'],
      ['ext_shop_match', '0'],
      ['ext_code_fill', '0'],
      ['ext_code_quiz', '0'],
      ['ext_code_count', '3'],
      ['ext_vote_a', '0'],
      ['ext_vote_b', '0'],
      ['ext_vote_c', '0'],
      ['ext_vote_total', '0'],
      ['ext_vote_result', '待公布'],
      ['ext_sci_sort', '0'],
      ['ext_sci_match', '0'],
      ['ext_sci_quiz', '0'],
      ['ext_sci_temp', '60'],
      ['ext_rush_score', '0'],
      ['ext_rush_quiz1', '0'],
      ['ext_rush_fill', '0'],
      ['ext_rush_quiz2', '0'],
      ['ext_spot_found', '0'],
      ['ext_spot_1', 'no'],
      ['ext_spot_2', 'no'],
      ['ext_spot_3', 'no'],
      ['ext_mastery_quiz', '0'],
      ['ext_mastery_fill', '0'],
      ['ext_mastery_sort', '0'],
      ['ext_mastery_score', '0'],
      ['ext_map_step', '0'],
      ['ext_map_fill', '0'],
      ['ext_build_scene', '未选场景'],
      ['ext_build_text', 'no'],
      ['ext_build_chart', 'no'],
      ['ext_build_quiz', 'no'],
      ['ext_build_fx', '未选交互'],
      ['ext_next_a', 'no'],
      ['ext_next_b', 'no'],
      ['ext_next_c', 'no'],
      ['ext_next_count', '0'],
    ),
    assets: [
      svgAsset({ id: 'gal-asset-gallery', name: '组件奇境展馆主视觉.svg', svg: GALLERY_SVG }),
      svgAsset({ id: 'gal-asset-route', name: '十一站逛展路线图.svg', svg: ROUTE_SVG }),
      svgAsset({ id: 'gal-asset-collage', name: '组件拼贴示意图.svg', svg: COLLAGE_SVG }),
      svgAsset({ id: 'gal-asset-media', name: '媒体与素材馆展柜图.svg', svg: MEDIA_SVG }),
      chimeAsset({ id: 'gal-audio-chime', name: '展馆提示音.wav', variant: 'chime' }),
      chimeAsset({ id: 'gal-audio-success', name: '答对反馈音.wav', variant: 'success' }),
      chimeAsset({ id: 'gal-audio-sparkle', name: '星光转场音.wav', variant: 'sparkle' }),
      chimeAsset({ id: 'gal-audio-click', name: '按钮点击音.wav', variant: 'click' }),
      chimeAsset({ id: 'gal-audio-alert', name: '提醒提示音.wav', variant: 'alert' }),
    ],
  });

  // 游戏化后处理：组件奇境·九馆集章玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'playful',
    findPages: ['gal-spot'],
    badges: [
      badge('badge-gal-guide', '场馆见习生', '连续 2 题首次作答正确', 'grid', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-gal-text', '文本展印章', '3 题以上首答正确率 80%', 'edit', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-gal-chart', '图表展印章', '2 题无提示全对', 'chartPie', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-gal-interactive', '题型展印章', '累计表现分达到 500', 'check', { kind: 'scoreAtLeast', points: 500 }),
      badge('badge-gal-combo', '动效展达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-gal-sheet', '速查达人', '经验等级达到 Lv.3', 'book', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-gal-retry', '越挫越勇', '答错后在本题重试答对', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('badge-gal-curator', '首席策展人', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-gal-1', '展区导览', 'gal-guide'),
      pathNode('lp-gal-2', '文本形状', 'gal-text-shape'),
      pathNode('lp-gal-3', '图表家族', 'gal-charts'),
      pathNode('lp-gal-4', '互动题型', 'gal-interactive'),
      pathNode('lp-gal-5', '交互动效', 'gal-motion'),
      pathNode('lp-gal-6', '创作挑战', 'gal-challenge'),
    ],
    chapters: {
      'gal-guide': { index: '01', total: '07', title: '入馆·路线', subtitle: '选一条展区路线' },
      'gal-text-shape': { index: '02', total: '07', title: '基础三馆', subtitle: '文本形状、图表与题型' },
      'gal-media': { index: '03', total: '07', title: '媒体与布局', subtitle: '媒体素材与布局容器' },
      'gal-motion': { index: '04', total: '07', title: '动效与速查', subtitle: '动画、动效与组件速查' },
      'gal-play-intro': { index: '05', total: '07', title: '玩法互动馆', subtitle: '打地鼠、翻牌、迷宫与调参' },
      'gal-industry-intro': { index: '06', total: '07', title: '行业场景馆', subtitle: '商业汇报、电商与代码教学' },
      'gal-review-intro': { index: '07', total: '07', title: '挑战与复盘馆', subtitle: '限时抢答、找不同与结业复盘' },
    },
    transitions: {
      'gal-charts': 'slideLeft',
      'gal-interactive': 'slideUp',
      'gal-layout': 'blinds',
      'gal-animation': 'wipe',
      'gal-cheatsheet': 'slideDown',
      'gal-challenge': 'push',
      'gal-whack': 'zoom',
      'gal-memory': 'flip',
      'gal-maze': 'cube',
      'gal-tuner': 'slideRight',
      'gal-chain': 'push',
      'gal-report': 'slideUp',
      'gal-shop': 'slideLeft',
      'gal-code-lab': 'wipe',
      'gal-vote': 'blinds',
      'gal-science': 'circle',
      'gal-rush': 'zoom',
      'gal-spot': 'slideDown',
      'gal-mastery': 'push',
      'gal-map': 'slideRight',
      'gal-builder': 'slideUp',
      'gal-next': 'flip',
    },
    practice: ['gal-cl-vote'],
    goalCard: {
      title: '目标：集齐展馆印章拿证书',
      points: ['逛完九大展区并体验五关玩法', '走进行业场景馆完成挑战', '答对结业测验与速查小测'],
      minutes: 73,
      rewardPreview: '首席策展人证书',
    },
    hook: { text: '21 类节点里，哪一个最适合你的课件？', x: 1180, y: 920, width: 620, height: 56 },
  });
  return project;
}
