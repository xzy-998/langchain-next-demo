/**
 * 内置模板：金牌导游实务：带团全流程与应急处理
 * 文旅服务岗位培训互动课件（30 页，1920×1080）：
 * 深海蓝（#0C4A6E）与琥珀金（#FBBF24）为核心的“航海日志 + 导游徽章”视觉，
 * 深蓝封面/章节页 + 海雾纸色内容页 + 航线虚线、指南针、邮戳编号等装饰。
 *
 * 页面结构（共 30 页，约 60 分钟）：
 * 01 封面 — 航线主视觉、开始学习、全屏演示与提示音按钮；
 * 02 第一章 导学与目标 — 四个学习目标卡、任务面板、关键词热点；
 * 03 导游的四个角色 — 能力雷达图、四张角色卡与动态关键动作面板；
 * 04 带团七步全流程 — 可点击步骤条、航线图与动态环节详情；
 * 05 行前核对清单 — 四标签页、核对表、三个进度条、四项勾选与翻牌；
 * 06 接站与欢迎词 — 欢迎词模板代码块、情景填空、四要素卡与翻牌；
 * 07 第二章 讲解艺术 — 章节过场；
 * 08 讲解四法与语速 — 四张翻转卡片、语速滑块与节奏自测分支；
 * 09 地方文化连线 — 五组连线配对（计分）、倒计时与庆祝检查；
 * 10 行程线路设计 — 线路示意 SVG 热点图、时长滑块与时间分配进度条；
 * 11 第三章 服务规范 — 章节过场；
 * 12 游客类型与需求 — 四组连线配对（练习）、四张类型翻牌与热点；
 * 13 吃住行游购娱 — 四标签页、服务标准表、红线提示与承诺翻牌；
 * 14 文明旅游找错挑战 — 六张行为卡找错小游戏（三处错误）；
 * 15 导游术语记忆翻牌 — 六张术语翻牌计数小游戏；
 * 16 第四章 安全与应急 — 章节过场；
 * 17 安全底线与风险分级 — 风险分布环图、三级风险表与原则卡；
 * 18 应急处置流程排序 — 走失五步排序（计分）、倒计时、翻牌与热点；
 * 19 情景分支决策 — 三个突发情景、九条分支选项与处置建议；
 * 20 限时快问快答 — 两道计分选择题、倒计时、作答状态与彩带检查；
 * 21 第五章 合规与沟通 — 章节过场；
 * 22 法规红线与合同 — 六条高压线卡片、法规详解、计分选择题与合规自检三问；
 * 23 投诉处理话术 — 五步话术代码块、计分填空、热线卡与热点；
 * 24 满意度投票 — 四项投票实时计票、结果进度条与重投；
 * 25 第六章 综合闯关 — 章节过场；
 * 26 突发排序连点闯关 — 航班延误五步顺序连点小游戏；
 * 27 打地鼠：应急物资分配 — 18 ÷ 3 地鼠算术小游戏；
 * 28 第七章 收官认证 — 章节过场；
 * 29 结业挑战 — 全流程排序（计分）、结业选择题（计分）与认证领取；
 * 30 课堂小结 — 四张要点卡、三句承诺、点赞打卡、彩带与再学一遍/回到封面。
 *
 * 使用到的新能力：image（3 张内嵌原创 SVG）、chart（雷达图/环图）、table、progress、hotspot、
 * flipCard、tabs、timer、effect、stepper、slider、codeBlock、fillBlank、sortable、matching、
 * quizChoice、动态文本 {{变量}} 与三元表达式、act.branch / wait / resetPage、页面级 keyDown / pageEnter / backgroundClick。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action, ButtonNode, GroupNode, HotspotNode, IconNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, applyTemplateGameFeel, badge, btn, chart, codeBlock, effect, fillBlank, flip, group,
  hotspot, icon, img, interact, makeProject, matching, page, pathNode, progress, quiz, richNotes, shape,
  slider, sortable, stepper, t, table, tabs, timer, vars, when,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式

/** 导游实务配色：深海蓝主色、琥珀金辅色、海雾纸底、珊瑚红应急与翡翠绿成功 */
const C = {
  navy: '#0C4A6E',
  navyDeep: '#082F49',
  navySoft: '#0E5A82',
  navyLine: '#2A7FA8',
  navyCard: '#0B3A57',
  teal: '#0E7490',
  tealLight: '#22A6C3',
  aqua: '#67E8F9',
  gold: '#FBBF24',
  goldLight: '#FDE68A',
  goldSoft: '#FEF3C7',
  goldPale: '#FFF8E1',
  goldDeep: '#B45309',
  goldInk: '#78350F',
  goldLine: '#F2D08A',
  coral: '#E05252',
  coralDeep: '#B91C1C',
  coralSoft: '#FDE8E8',
  coralLine: '#F5B5B5',
  jade: '#0F9B6C',
  jadeDeep: '#0B6B4A',
  jadeSoft: '#DCF5EA',
  jadeLine: '#9EDCC4',
  paper: '#F2F7FB',
  paper2: '#E6F0F8',
  card: '#FFFFFF',
  cream: '#FBFDFE',
  ink: '#0F2A3D',
  body: '#33566B',
  muted: '#5F8499',
  rule: '#D3E3EE',
  track: '#DCEAF3',
  onDark: '#F4FAFF',
  onDarkSoft: '#C6DFEF',
  onDarkMuted: '#8FB5CE',
  onDarkLine: '#1F5B80',
  onDarkFoot: '#7FA5BF',
} as const;

/** 纸白卡片柔和投影 */
const cardShadow = { enabled: true, color: '#0C4A6E', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.12 };
/** 深色页卡片投影 */
const darkCardShadow = { enabled: true, color: '#031725', blur: 30, offsetX: 0, offsetY: 12, opacity: 0.32 };

/** 两位序号 */
function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 页面右上角页码角标（统一 30 页分母） */
function pageNum(id: string, index: number, dark = false): TextNode {
  const text = `${pad2(index)} / 30`;
  return t({
    id,
    name: `页码角标 ${text}`,
    x: 1620,
    y: 96,
    width: 200,
    height: 36,
    text,
    style: {
      fontSize: 22,
      fontWeight: 600,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 3,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页栏目眉标（左侧） */
function pageKicker(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `栏目眉标 · ${text}`,
    x: 120,
    y: 90,
    width: 1300,
    height: 36,
    text,
    style: {
      fontSize: 21,
      fontWeight: 600,
      color: dark ? C.gold : C.teal,
      letterSpacing: 4,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页主标题（宋体标题，单行） */
function pageTitle(id: string, text: string, width = 1400): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 134,
    width,
    height: 80,
    text,
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 52,
      fontWeight: 800,
      color: C.navy,
      lineHeight: 1.22,
      valign: 'middle',
      wrap: false,
    },
  });
}

/** 内容页导语（单行） */
function pageLead(id: string, text: string, width = 1520): TextNode {
  return t({
    id,
    name: '页面导语',
    x: 122,
    y: 220,
    width,
    height: 36,
    text,
    style: {
      fontSize: 21,
      fontWeight: 400,
      color: C.body,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.4,
    },
  });
}

/** 内容页页脚（居中，含 30 页分母与栏目名） */
function pageFooter(id: string, index: number, label: string, dark = false): TextNode {
  return t({
    id,
    name: `页脚 ${pad2(index)}`,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `金牌导游实务：带团全流程与应急处理 · ${pad2(index)} / 30 · ${label}`,
    style: {
      fontSize: 17,
      fontWeight: 400,
      color: dark ? C.onDarkFoot : C.muted,
      align: 'center',
      valign: 'middle',
      letterSpacing: 1,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

type BtnTone = 'navy' | 'gold' | 'ghost' | 'dark' | 'coral' | 'jade';

/** 统一胶囊按钮（悬停上浮） */
function makeBtn(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: BtnTone;
  fontSize?: number;
  hoverEffect?: ButtonNode['hoverEffect'];
}): ButtonNode {
  const height = input.height ?? 56;
  const tone = input.tone ?? 'navy';
  const palettes: Record<BtnTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
    navy: { background: C.navy, hoverBackground: C.navySoft, textColor: C.onDark, borderColor: C.navy, borderWidth: 0 },
    gold: { background: C.gold, hoverBackground: '#FCD34D', textColor: C.navyDeep, borderColor: C.gold, borderWidth: 0 },
    ghost: { background: C.card, hoverBackground: '#EAF3F9', textColor: C.navy, borderColor: '#B7D3E4', borderWidth: 2 },
    dark: { background: C.navySoft, hoverBackground: '#146D9B', textColor: C.onDark, borderColor: C.navyLine, borderWidth: 2 },
    coral: { background: C.coral, hoverBackground: '#EF6B6B', textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
    jade: { background: C.jade, hoverBackground: '#14B07C', textColor: '#FFFFFF', borderColor: C.jade, borderWidth: 0 },
  };
  const palette = palettes[tone];
  return btn({
    id: input.id,
    name: input.name ?? `按钮 · ${input.label}`,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...palette,
      fontSize: input.fontSize ?? 22,
      fontWeight: 700,
      radius: Math.round(height / 2),
      paddingX: Math.round(height * 0.36),
    },
  });
}

/** 为按钮挂上「按下缩放、松开复位」的手动片段与交互（不要用于点击后立即隐藏自身的按钮） */
function addPressFeedback(node: SceneNode): void {
  const clip = animate(node, 'pop', { trigger: 'manual', duration: 220 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

interface NavRefs {
  prev: ButtonNode;
  next: ButtonNode;
  hint: TextNode;
  nodes: SceneNode[];
}

/** 内容页统一底部导航：上一页（左下）+ 下一站（右下）+ 中间操作提示 */
function navRow(prefix: string, nextLabel: string, nextPageId: string, hint: string): NavRefs {
  const prev = makeBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: 120,
    y: 920,
    width: 176,
    height: 56,
    tone: 'ghost',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 21,
  });
  interact(prev, 'click', [act.prev()]);
  addPressFeedback(prev);
  const next = makeBtn({
    id: `${prefix}-next`,
    name: `下一站按钮 · ${nextLabel}`,
    label: nextLabel,
    x: 1410,
    y: 920,
    width: 390,
    height: 56,
    tone: 'navy',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 22,
  });
  interact(next, 'click', [act.goto(nextPageId)]);
  addPressFeedback(next);
  const hintNode = t({
    id: `${prefix}-navhint`,
    name: '导航提示',
    x: 330,
    y: 932,
    width: 1050,
    height: 32,
    text: hint,
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  return { prev, next, hint: hintNode, nodes: [prev, next, hintNode] };
}

/** 隐藏的提示横幅（图标 + 标题 + 正文），由交互 show 出来 */
function hiddenBanner(input: {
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
}): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: `${input.name}底板`,
        x: 0,
        y: 0,
        width: input.width,
        height: input.height,
        radius: 24,
        fill: { type: 'solid', color: input.bg },
        stroke: { color: input.stroke, width: 2.5 },
        shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: `${input.name}图标`,
        x: 20,
        y: Math.round(input.height / 2) - 24,
        width: 48,
        height: 48,
        icon: input.iconName,
        color: input.accent,
        strokeWidth: 2.2,
      }),
      t({
        id: `${input.id}-title`,
        name: `${input.name}标题`,
        x: 84,
        y: 14,
        width: input.width - 106,
        height: 38,
        text: input.title,
        style: { fontSize: 25, fontWeight: 700, color: input.titleColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`,
        name: `${input.name}正文`,
        x: 84,
        y: 54,
        width: input.width - 106,
        height: input.height - 66,
        text: input.body,
        style: { fontSize: 18, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 右上角低透明度装饰图标（漂浮循环） */
function decoIcon(id: string, iconName: string, color = '#BFD9E9'): IconNode {
  return icon({
    id,
    name: `装饰图标 · ${iconName}`,
    x: 1736,
    y: 150,
    width: 78,
    height: 78,
    icon: iconName,
    color,
    strokeWidth: 1.6,
    opacity: 0.6,
  });
}

/** 圆形热点按钮（默认金色、右侧标签） */
function hotspotNode(input: {
  id: string;
  x: number;
  y: number;
  label: string;
  tip: string;
  color?: string;
  labelColor?: string;
  labelPosition?: 'right' | 'left' | 'top' | 'bottom';
  tipWidth?: number;
  dark?: boolean;
}): HotspotNode {
  return hotspot({
    id: input.id,
    name: `热点 · ${input.label}`,
    x: input.x,
    y: input.y,
    width: 48,
    height: 48,
    label: input.label,
    labelColor: input.labelColor ?? (input.dark ? C.onDark : C.navy),
    labelPosition: input.labelPosition ?? 'right',
    color: input.color ?? C.gold,
    pulse: true,
    tipWidth: input.tipWidth ?? 330,
    tip: input.tip,
  });
}

// ---------------------------------------------------------------- 内嵌原创 SVG 图示

/** 封面主视觉：航线、地标剪影、指南针与导游旗（760×486） */
const TOUR_HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 486" width="760" height="486">
  <defs>
    <linearGradient id="tgHeroBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0B3A5A"/>
      <stop offset="1" stop-color="#0E5A82"/>
    </linearGradient>
    <linearGradient id="tgHeroSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0C4A6E" stop-opacity="0"/>
      <stop offset="1" stop-color="#062338" stop-opacity="0.78"/>
    </linearGradient>
    <marker id="tgHeroArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#FBBF24"/>
    </marker>
  </defs>
  <rect x="2" y="2" width="756" height="482" rx="30" fill="url(#tgHeroBg)" stroke="#2A7FA8" stroke-width="2"/>
  <g fill="none" stroke="#67E8F9" stroke-opacity="0.12" stroke-width="2">
    <path d="M-20 120 C 120 60, 220 160, 380 110 S 640 40, 800 120"/>
    <path d="M-20 170 C 140 100, 240 200, 400 150 S 660 90, 800 170"/>
    <path d="M-20 220 C 150 150, 260 240, 420 190 S 680 140, 800 220"/>
  </g>
  <path d="M2 356 Q 190 322 380 350 T 758 344 L 758 484 L 2 484 Z" fill="url(#tgHeroSea)"/>
  <g fill="#082F49">
    <rect x="58" y="314" width="46" height="74" rx="4"/>
    <rect x="110" y="288" width="34" height="100" rx="4"/>
    <rect x="150" y="332" width="52" height="56" rx="4"/>
    <path d="M232 388 L250 340 L268 388 Z"/>
    <path d="M234 350 L250 306 L266 350 Z"/>
    <rect x="244" y="388" width="12" height="16"/>
    <path d="M430 388 L520 288 L600 388 Z"/>
    <path d="M520 288 L560 338 L520 338 Z" fill="#0E7490"/>
    <path d="M560 388 L646 318 L740 388 Z"/>
  </g>
  <path d="M92 404 C 190 380, 236 300, 336 296 S 470 350, 548 292 S 636 174, 678 128" fill="none" stroke="#FBBF24" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14" marker-end="url(#tgHeroArrow)"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <circle cx="92" cy="404" r="13" fill="#FBBF24" stroke="#082F49" stroke-width="3"/>
    <text x="112" y="410" font-size="15" font-weight="700" fill="#FEF3C7">接站</text>
    <circle cx="336" cy="296" r="13" fill="#FBBF24" stroke="#082F49" stroke-width="3"/>
    <text x="354" y="292" font-size="15" font-weight="700" fill="#FEF3C7">入住</text>
    <circle cx="548" cy="292" r="13" fill="#22A6C3" stroke="#082F49" stroke-width="3"/>
    <text x="566" y="288" font-size="15" font-weight="700" fill="#C6DFEF">讲解</text>
    <circle cx="678" cy="128" r="13" fill="#E05252" stroke="#082F49" stroke-width="3"/>
    <text x="602" y="114" font-size="15" font-weight="700" fill="#FDE2E2">送站</text>
    <text x="386" y="450" font-size="15" fill="#8FB5CE" text-anchor="middle">带团全流程 · 七个环节 · 一路有章法</text>
  </g>
  <g transform="translate(646 62)">
    <circle r="40" fill="#0B3A5A" stroke="#FBBF24" stroke-width="3"/>
    <circle r="30" fill="none" stroke="#FBBF24" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="3 5"/>
    <path d="M0 -26 L8 0 L0 26 L-8 0 Z" fill="#FBBF24"/>
    <path d="M0 -26 L8 0 L0 0 Z" fill="#FFF7DC"/>
    <text x="0" y="-46" font-size="13" font-weight="700" fill="#FBBF24" text-anchor="middle" font-family="'Microsoft YaHei', sans-serif">N</text>
  </g>
  <g transform="translate(58 86)">
    <line x1="0" y1="0" x2="0" y2="86" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 4 L70 18 L0 38 Z" fill="#FBBF24"/>
    <circle cx="0" cy="0" r="6" fill="#FFF7DC"/>
  </g>
</svg>`;

/** 带团七步航线图（760×360） */
const TOUR_FLOW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="760" height="360">
  <defs>
    <marker id="tgFlowArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#0C4A6E"/>
    </marker>
  </defs>
  <rect x="1.5" y="1.5" width="757" height="357" rx="24" fill="#FBFDFE" stroke="#D3E3EE" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="26" y="36" font-size="20" font-weight="800" fill="#0C4A6E">带团七步航线图</text>
    <text x="26" y="56" font-size="12.5" fill="#5F8499">从行前准备到回访归档，七个环节环环相扣</text>
    <rect x="60" y="68" width="104" height="24" rx="12" fill="#FEF3C7"/>
    <text x="112" y="85" font-size="12.5" font-weight="700" fill="#78350F" text-anchor="middle">准备阶段</text>
    <rect x="252" y="68" width="104" height="24" rx="12" fill="#DCF5EA"/>
    <text x="304" y="85" font-size="12.5" font-weight="700" fill="#0B6B4A" text-anchor="middle">执行阶段</text>
    <rect x="252" y="322" width="104" height="24" rx="12" fill="#E6F0F8"/>
    <text x="304" y="339" font-size="12.5" font-weight="700" fill="#0C4A6E" text-anchor="middle">收尾阶段</text>
    <path d="M88 124 L592 124 C 656 124, 656 252, 592 252 L148 252" fill="none" stroke="#0C4A6E" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 10" marker-end="url(#tgFlowArrow)"/>
    <g>
      <circle cx="88" cy="124" r="22" fill="#FBBF24" stroke="#082F49" stroke-width="3"/>
      <text x="88" y="130" font-size="17" font-weight="800" fill="#082F49" text-anchor="middle">1</text>
      <text x="88" y="170" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">行前准备</text>
      <text x="88" y="188" font-size="11" fill="#5F8499" text-anchor="middle">出发前 1 天</text>
    </g>
    <g>
      <circle cx="256" cy="124" r="22" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
      <text x="256" y="130" font-size="17" font-weight="800" fill="#FFFFFF" text-anchor="middle">2</text>
      <text x="256" y="170" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">接站迎接</text>
      <text x="256" y="188" font-size="11" fill="#5F8499" text-anchor="middle">接站口 · 举牌</text>
    </g>
    <g>
      <circle cx="424" cy="124" r="22" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
      <text x="424" y="130" font-size="17" font-weight="800" fill="#FFFFFF" text-anchor="middle">3</text>
      <text x="424" y="170" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">入住用餐</text>
      <text x="424" y="188" font-size="11" fill="#5F8499" text-anchor="middle">酒店 · 分房</text>
    </g>
    <g>
      <circle cx="592" cy="124" r="22" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
      <text x="592" y="130" font-size="17" font-weight="800" fill="#FFFFFF" text-anchor="middle">4</text>
      <text x="592" y="170" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">景点讲解</text>
      <text x="592" y="188" font-size="11" fill="#5F8499" text-anchor="middle">景区 · 讲解</text>
    </g>
    <g>
      <circle cx="592" cy="252" r="22" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
      <text x="592" y="258" font-size="17" font-weight="800" fill="#FFFFFF" text-anchor="middle">5</text>
      <text x="592" y="298" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">购物休闲</text>
      <text x="592" y="314" font-size="11" fill="#5F8499" text-anchor="middle">明码标价 · 自愿</text>
    </g>
    <g>
      <circle cx="368" cy="252" r="22" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
      <text x="368" y="258" font-size="17" font-weight="800" fill="#FFFFFF" text-anchor="middle">6</text>
      <text x="368" y="298" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">送站欢送</text>
      <text x="368" y="314" font-size="11" fill="#5F8499" text-anchor="middle">车站 · 清点行李</text>
    </g>
    <g>
      <circle cx="144" cy="252" r="22" fill="#FBBF24" stroke="#082F49" stroke-width="3"/>
      <text x="144" y="258" font-size="17" font-weight="800" fill="#082F49" text-anchor="middle">7</text>
      <text x="144" y="298" font-size="14" font-weight="700" fill="#0C4A6E" text-anchor="middle">回访归档</text>
      <text x="144" y="314" font-size="11" fill="#5F8499" text-anchor="middle">返程后 · 复盘</text>
    </g>
    <text x="718" y="340" font-size="12" font-weight="700" fill="#B45309" text-anchor="end">★ 关键节点：接站 · 讲解 · 送站</text>
  </g>
</svg>`;

/** 一日游线路示意图（980×470，站点坐标与热点一一对应） */
const TOUR_ROUTE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 470" width="980" height="470">
  <defs>
    <linearGradient id="tgRteBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7FCFE"/>
      <stop offset="1" stop-color="#E8F3FA"/>
    </linearGradient>
    <marker id="tgRteArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#B45309"/>
    </marker>
  </defs>
  <rect x="1.5" y="1.5" width="977" height="467" rx="24" fill="url(#tgRteBg)" stroke="#D3E3EE" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="26" y="38" font-size="20" font-weight="800" fill="#0C4A6E">一日游线路示意 · 古城环线</text>
    <text x="26" y="60" font-size="13" fill="#5F8499">酒店 → 古城东门 → 博物馆 → 湖畔餐厅 → 古城车站（时间均为示例）</text>
    <!-- 路网 -->
    <g fill="none" stroke="#C9DEEC" stroke-width="7" stroke-linecap="round">
      <path d="M40 300 L940 250"/>
      <path d="M300 80 L360 430"/>
      <path d="M720 90 L760 440"/>
      <path d="M60 420 L900 400"/>
    </g>
    <!-- 镜湖 -->
    <ellipse cx="838" cy="304" rx="96" ry="50" fill="#BFE8F5" stroke="#7FCFE6" stroke-width="2.5"/>
    <text x="838" y="344" font-size="14" font-weight="700" fill="#0E7490" text-anchor="middle">镜湖</text>
    <!-- 古城墙与街区 -->
    <path d="M300 70 L470 70 L470 96 L300 96 Z" fill="#DCEAF3" stroke="#8FB5CE" stroke-width="1.5"/>
    <g fill="#DCEAF3" stroke="#8FB5CE" stroke-width="1.2">
      <rect x="320" y="130" width="40" height="28" rx="4"/>
      <rect x="372" y="130" width="40" height="28" rx="4"/>
      <rect x="320" y="168" width="40" height="28" rx="4"/>
      <rect x="372" y="168" width="40" height="28" rx="4"/>
    </g>
    <text x="366" y="212" font-size="12" fill="#5F8499" text-anchor="middle">古城街区</text>
    <!-- 山与公园 -->
    <path d="M120 260 L190 190 L260 260 Z" fill="#D8F0E4" stroke="#9EDCC4" stroke-width="1.5"/>
    <text x="190" y="248" font-size="12" fill="#0B6B4A" text-anchor="middle">望山公园</text>
    <!-- 推荐动线 -->
    <path d="M150 140 C 220 80, 310 80, 390 100 S 560 110, 630 170 S 800 200, 840 300 S 720 380, 560 380" fill="none" stroke="#B45309" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="2 12" marker-end="url(#tgRteArrow)"/>
    <!-- 站点 1：酒店 -->
    <circle cx="150" cy="140" r="15" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
    <text x="150" y="145" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle">1</text>
    <text x="150" y="180" font-size="13.5" font-weight="700" fill="#0C4A6E" text-anchor="middle">酒店集合 · 07:50</text>
    <text x="150" y="196" font-size="11" fill="#5F8499" text-anchor="middle">大堂点名 · 分发胸牌</text>
    <!-- 站点 2：古城东门 -->
    <circle cx="390" cy="100" r="15" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
    <text x="390" y="105" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle">2</text>
    <!-- 站点 3：博物馆 -->
    <circle cx="630" cy="170" r="15" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
    <text x="630" y="175" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle">3</text>
    <!-- 站点 4：湖畔餐厅 -->
    <circle cx="840" cy="300" r="15" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
    <text x="840" y="305" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle">4</text>
    <!-- 站点 5：古城车站 -->
    <circle cx="560" cy="380" r="15" fill="#0C4A6E" stroke="#FBBF24" stroke-width="3"/>
    <text x="560" y="385" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle">5</text>
    <!-- 指南针 -->
    <g transform="translate(920 88)">
      <circle r="24" fill="#FFFFFF" stroke="#2A7FA8" stroke-width="2"/>
      <path d="M0 -15 L6 0 L0 15 L-6 0 Z" fill="#FBBF24"/>
      <text x="0" y="-28" font-size="11" font-weight="700" fill="#0C4A6E" text-anchor="middle">N</text>
    </g>
    <text x="30" y="444" font-size="12" fill="#5F8499">图例：虚线为建议动线；编号圆点为集合与打卡站点；点击页面上的圆形热点查看讲解与动线要点。</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page('tour-cover', '带团启程', { type: 'gradient', color: C.navyDeep, color2: C.navy, angle: 135 });

  // 右侧主视觉与装饰（先添加，位于文字下层）
  const halo = shape('ellipse', {
    id: 'cvr-halo',
    name: '金色光晕',
    x: 1120,
    y: 80,
    width: 680,
    height: 680,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });
  const hero = img({
    id: 'cvr-hero',
    name: '封面航线主视觉',
    x: 1060,
    y: 176,
    width: 760,
    height: 486,
    assetId: 'tour-asset-hero',
    fit: 'contain',
    radius: 28,
    alt: '深海蓝航线主视觉：金色虚线航线串联接站、入住、讲解、送站四个站点，配古城与山峦剪影、指南针与导游旗，标注“带团全流程 · 七个环节 · 一路有章法”。',
    border: { color: C.navyLine, width: 2, opacity: 1 },
    shadow: darkCardShadow,
  });
  const globe = icon({
    id: 'cvr-globe',
    name: '装饰地球',
    x: 1490,
    y: 704,
    width: 160,
    height: 160,
    icon: 'globe',
    color: C.aqua,
    strokeWidth: 1.5,
    opacity: 0.55,
  });

  // 左侧标题区与入口按钮
  const ruleLine = shape('rect', {
    id: 'cvr-rule',
    name: '标题引导线',
    x: 164,
    y: 240,
    width: 48,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const kicker = t({
    id: 'cvr-kicker',
    name: '封面眉标',
    x: 230,
    y: 218,
    width: 620,
    height: 44,
    text: '文旅服务 · 导游实务培训',
    style: { fontSize: 28, fontWeight: 600, color: C.gold, letterSpacing: 5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const title = t({
    id: 'cvr-title',
    name: '封面主标题',
    x: 156,
    y: 272,
    width: 900,
    height: 188,
    text: '金牌导游实务',
    style: { fontFamily: SERIF_FONT, fontSize: 130, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'cvr-sub',
    name: '封面副标题',
    x: 160,
    y: 462,
    width: 900,
    height: 80,
    text: '带团全流程与应急处理',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 700, color: C.gold, letterSpacing: 2, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'cvr-desc',
    name: '封面导语',
    x: 164,
    y: 560,
    width: 800,
    height: 150,
    text: '从接团第一句欢迎词，到突发状况的冷静处置——本课共 30 页 · 约 60 分钟，用 7 个章节、10 个互动挑战，走完一名金牌导游的完整带团一天。',
    style: { fontSize: 25, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  const cta = makeBtn({
    id: 'cvr-cta',
    name: '开始学习按钮',
    label: '开始学习',
    x: 164,
    y: 748,
    width: 300,
    height: 76,
    tone: 'gold',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 28,
  });
  interact(cta, 'click', [act.goto('tour-ch1')]);
  interact(cta, 'hoverEnter', [act.show('cvr-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('cvr-start-tip', 'fade')]);
  addPressFeedback(cta);

  const fullBtn = makeBtn({
    id: 'cvr-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 488,
    y: 760,
    width: 176,
    height: 54,
    tone: 'dark',
    icon: 'monitor',
    iconPosition: 'left',
    fontSize: 21,
    hoverEffect: 'glow',
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundNode = makeBtn({
    id: 'cvr-sound',
    name: '提示音按钮',
    label: '提示音',
    x: 682,
    y: 760,
    width: 168,
    height: 54,
    tone: 'dark',
    icon: 'music',
    iconPosition: 'left',
    fontSize: 21,
    hoverEffect: 'glow',
  });
  interact(soundNode, 'click', [
    act.toggleVar('tour_sound'),
    act.branch(
      when('tour_sound', 'truthy'),
      [act.audio('tour-asset-chime', false), act.show('cvr-sound-tip', 'fade')],
      [act.stopAudio(), act.hide('cvr-sound-tip', 'fade')],
    ),
  ]);
  interact(soundNode, 'doubleClick', [
    act.setVar('tour_sound', 'on'),
    act.stopAudio(),
    act.audio('tour-asset-success', false),
    act.show('cvr-sound-tip', 'fade'),
  ]);
  interact(soundNode, 'hoverEnter', [act.show('cvr-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('cvr-sound-tip', 'fade')]);
  addPressFeedback(soundNode);

  const hint = t({
    id: 'cvr-hint',
    name: '封面操作提示',
    x: 164,
    y: 856,
    width: 760,
    height: 32,
    text: '点击「开始学习」进入导学 · 共 30 页 · 按 F 全屏 · 按 1 快速开始',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('cvr-num', 1, true);
  const footer = pageFooter('cvr-footer', 1, '文旅服务互动课堂', true);

  // 两张初始隐藏的操作提示卡
  const startTip = group(
    [
      shape('roundRect', { id: 'cvr-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 330, height: 104, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.gold, width: 2 }, shadow: cardShadow }),
      icon({ id: 'cvr-start-tip-icon', name: '开始学习提示图标', x: 16, y: 16, width: 34, height: 34, icon: 'keyboard', color: C.navy, strokeWidth: 2.1 }),
      t({ id: 'cvr-start-tip-text', name: '开始学习提示文字', x: 60, y: 12, width: 256, height: 82, text: '按数字键 1 或点击「开始学习」进入第一章导学与目标；按 F 键切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'cvr-start-tip', name: '开始学习提示卡（初始隐藏）', x: 990, y: 400, width: 330, height: 104, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'cvr-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 330, height: 104, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.gold, width: 2 }, shadow: cardShadow }),
      icon({ id: 'cvr-sound-tip-icon', name: '提示音说明图标', x: 16, y: 16, width: 34, height: 34, icon: 'music', color: C.navy, strokeWidth: 2.1 }),
      t({ id: 'cvr-sound-tip-text', name: '提示音说明文字', x: 60, y: 12, width: 256, height: 82, text: '单击开关带团提示音，双击播放答对铃声；按住按钮可见徽章缩放回弹。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'cvr-sound-tip', name: '提示音说明卡（初始隐藏）', x: 990, y: 516, width: 330, height: 104, visible: false },
  );
  const bgToast = t({
    id: 'cvr-toast',
    name: '空白处点击提示',
    x: 240,
    y: 936,
    width: 720,
    height: 34,
    text: '带团提示已收起，点按钮或按数字键 1 继续行程。',
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: C.gold, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  add(p, halo, hero, globe, ruleLine, kicker, title, sub, desc, cta, fullBtn, soundNode, hint, num, startTip, soundTip, bgToast, footer);

  // 入场编排与循环装饰
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(hero, 'slideInRight', { startMode: 'delay', delay: 220, duration: 720 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 140 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 760 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 500, duration: 620 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 640 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(soundNode, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 880, duration: 420 });
  animate(globe, 'spinLoop', { startMode: 'delay', delay: 0, duration: 48000, easing: 'linear' });

  // 页面级交互
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-ch1')], { key: '1' });
  interact(p, 'backgroundClick', [
    act.hide('cvr-start-tip', 'fade'),
    act.hide('cvr-sound-tip', 'fade'),
    act.show('cvr-toast', 'pop'),
    act.wait(1800),
    act.hide('cvr-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('tour_sound', 'off'),
    act.wait(900),
    act.show('cvr-start-tip', 'fade'),
    act.wait(3200),
    act.hide('cvr-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '各位同学好，欢迎来到“金牌导游实务”课堂。先看右侧这张航线图：导游旗、指南针与七个站点，对应我们今天要走的 7 个章节、30 页内容和约 60 分钟的学习旅程。带团不是“背导游词”，而是从行前准备、接站、讲解、食宿服务，到安全应急、投诉处理的一整套专业能力。请一位同学回忆一次跟团经历：让你印象最深的导游做了什么？随后点击「开始学习」或按数字键 1 进入导学与目标；按 F 可以切换全屏演示。',
    goal: '用旅行经历开场，点明“带团全流程 + 应急处理”的主线，并说明本课 30 页、约 60 分钟的结构与互动规则。',
    points: [
      '本课主线：从行前准备到回访归档的带团七步，叠加走失、中暑、天气、投诉等应急处置。',
      '课程结构：7 个章节、30 页、约 60 分钟，包含 10 个互动挑战与 9 道计分题。',
      '口号：流程走全、讲解有声、安全有数、合规有度——这也是最后的四张小结卡。',
      '演示封面按钮：单击「提示音」开关课堂声音，双击播放答对反馈音，按住可看到缩放反馈。',
    ],
    question: '你印象最深的导游做过哪件事？它属于带团的哪个环节？',
    answer: '可能是接站时提前举牌等候、讲解时讲了一个好故事，或突遇下雨时及时调整行程——分别对应接站迎接、景点讲解和应急处理环节。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击右下角「提示音」开关铃声，双击播放答对反馈音；点击空白处可收起提示卡片并看到一条短提示。',
    transition: '带着这个问题，我们进入第一章“导学与目标”，先认识导游的四个角色与带团全流程。',
  });
  return p;
}

// ---------------------------------------------------------------- 章节过场页通用构建

interface ChapterConfig {
  pageId: string;
  name: string;
  chapterNo: number;
  globalIndex: number;
  kicker: string;
  title: string;
  subtitle: string;
  desc: string;
  tasks: string[];
  hotspots: { label: string; tip: string; color: string }[];
  ctaLabel: string;
  ctaPageId: string;
  skipLabel: string;
  skipPageId: string;
  decorA: string;
  decorB: string;
  notes: {
    script: string;
    goal: string;
    points: string[];
    question: string;
    answer: string;
    operation: string;
    transition: string;
  };
}

/** 章节过场页：深海蓝底、大序号、任务卡、三个热点与两条出发路线 */
function buildChapterPage(cfg: ChapterConfig): Page {
  const p = page(cfg.pageId, cfg.name, { type: 'gradient', color: C.navyDeep, color2: '#0B3F5F', angle: 135 });
  const indexText = pad2(cfg.chapterNo);

  const halo = shape('ellipse', {
    id: `${cfg.pageId}-halo`,
    name: '金色光晕',
    x: 1180,
    y: 110,
    width: 600,
    height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });
  const decorA = icon({
    id: `${cfg.pageId}-decor-a`,
    name: `装饰图标 · ${cfg.decorA}`,
    x: 1360,
    y: 120,
    width: 280,
    height: 280,
    icon: cfg.decorA,
    color: C.gold,
    strokeWidth: 1.5,
    opacity: 0.85,
  });
  const decorB = icon({
    id: `${cfg.pageId}-decor-b`,
    name: `装饰图标 · ${cfg.decorB}`,
    x: 1510,
    y: 680,
    width: 170,
    height: 170,
    icon: cfg.decorB,
    color: C.aqua,
    strokeWidth: 1.8,
    rotation: 14,
    opacity: 0.8,
  });

  const kicker = t({
    id: `${cfg.pageId}-kicker`,
    name: '章节眉标',
    x: 120,
    y: 136,
    width: 820,
    height: 44,
    text: cfg.kicker,
    style: { fontSize: 24, fontWeight: 600, color: C.gold, letterSpacing: 5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum(`${cfg.pageId}-num`, cfg.globalIndex, true);
  const bigIndex = t({
    id: `${cfg.pageId}-index`,
    name: '章节大序号',
    x: 112,
    y: 168,
    width: 380,
    height: 210,
    text: indexText,
    opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 180, fontWeight: 900, color: C.gold, lineHeight: 1.05, wrap: false },
  });
  const title = t({
    id: `${cfg.pageId}-title`,
    name: '章节标题',
    x: 120,
    y: 366,
    width: 800,
    height: 122,
    text: cfg.title,
    style: { fontFamily: SERIF_FONT, fontSize: 100, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const ruleLine = shape('rect', {
    id: `${cfg.pageId}-rule`,
    name: '标题引导线',
    x: 126,
    y: 510,
    width: 54,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const subtitle = t({
    id: `${cfg.pageId}-sub`,
    name: '章节副标题',
    x: 200,
    y: 486,
    width: 800,
    height: 54,
    text: cfg.subtitle,
    style: { fontSize: 32, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });
  const desc = t({
    id: `${cfg.pageId}-desc`,
    name: '章节导语',
    x: 124,
    y: 562,
    width: 720,
    height: 108,
    text: cfg.desc,
    style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  // 右侧任务卡：本关小目标
  const taskChildren: SceneNode[] = [
    shape('roundRect', { id: `${cfg.pageId}-mission-bg`, name: '章节任务卡底板', x: 0, y: 0, width: 740, height: 360, radius: 30, fill: { type: 'solid', color: C.navySoft }, stroke: { color: C.navyLine, width: 2 }, shadow: darkCardShadow }),
    icon({ id: `${cfg.pageId}-mission-icon`, name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'target', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#0B3A57' }, radius: 16 }),
    t({ id: `${cfg.pageId}-mission-title`, name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: `本关任务 · ${cfg.tasks.length === 4 ? '四个小目标' : '三个小目标'}`, style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: `${cfg.pageId}-mission-body`, name: '章节任务正文', x: 34, y: 104, width: 672, height: 238, text: cfg.tasks.map((item, i) => `${'①②③④'[i] ?? '·'} ${item}`).join('\n'), style: { fontSize: cfg.tasks.length === 4 ? 23 : 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: cfg.tasks.length === 4 ? 1.9 : 2.0, wrap: true } }),
  ];
  const mission = group(taskChildren, { id: `${cfg.pageId}-mission`, name: '本关任务卡', x: 1040, y: 260, width: 740, height: 360 });

  // 三个关键词热点
  const hotX = [150, 420, 690];
  const hotspots = cfg.hotspots.map((item, i) => hotspotNode({
    id: `${cfg.pageId}-hs-${i + 1}`,
    x: hotX[i],
    y: 758,
    label: item.label,
    tip: item.tip,
    color: item.color,
    dark: true,
    tipWidth: 340,
  }));

  const cta = makeBtn({
    id: `${cfg.pageId}-cta`,
    name: `开始按钮 · ${cfg.ctaLabel}`,
    label: cfg.ctaLabel,
    x: 120,
    y: 862,
    width: 430,
    height: 68,
    tone: 'gold',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 27,
  });
  interact(cta, 'click', [act.goto(cfg.ctaPageId)]);
  addPressFeedback(cta);

  const skip = makeBtn({
    id: `${cfg.pageId}-skip`,
    name: `快捷入口 · ${cfg.skipLabel}`,
    label: cfg.skipLabel,
    x: 574,
    y: 868,
    width: 340,
    height: 56,
    tone: 'dark',
    icon: 'zap',
    iconPosition: 'left',
    fontSize: 22,
    hoverEffect: 'glow',
  });
  interact(skip, 'click', [act.goto(cfg.skipPageId)]);
  addPressFeedback(skip);

  const hint = t({
    id: `${cfg.pageId}-hint`,
    name: '章节操作提示',
    x: 936,
    y: 880,
    width: 780,
    height: 34,
    text: '点亮三个关键词热点先看带团要点，再挑一条线路启程；按 F 切换全屏。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footer = pageFooter(`${cfg.pageId}-footer`, cfg.globalIndex, cfg.kicker.replace('CHAPTER ' + indexText + ' · ', '') + '（章节过场）', true);

  add(p, halo, decorA, decorB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, ...hotspots, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(decorA, 'spinLoop', { startMode: 'delay', delay: 0, duration: 56000, easing: 'linear' });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 320, duration: 640 });
  hotspots.forEach((item, i) => animate(item, 'pop', { startMode: 'delay', delay: 600 + i * 60 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(decorB, 'float', { startMode: 'delay', delay: 260, duration: 6000 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(cta, 'pop', { trigger: 'click', duration: 420 });
  animate(mission, 'pop', { trigger: 'click', duration: 420 });
  interact(mission, 'click', [act.audio('tour-asset-click', false)]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: cfg.notes.script,
    goal: cfg.notes.goal,
    points: cfg.notes.points,
    question: cfg.notes.question,
    answer: cfg.notes.answer,
    operation: cfg.notes.operation,
    transition: cfg.notes.transition,
  });
  return p;
}

// ================================================================ PAGE BUILDERS
// ---------------------------------------------------------------- 03 导游的四个角色

function buildRolePage(): Page {
  const p = page('tour-role', '导游的四个角色', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('role-kicker', '岗位认知 · FOUR ROLES OF A TOUR GUIDE');
  const num = pageNum('role-num', 3);
  const title = pageTitle('role-title', '导游的四个角色：不止是“带路的”');
  const lead = pageLead('role-lead', '同一趟车上，导游同时扮演四种角色——点击右侧角色卡，下方会显示该角色的关键动作。');

  // 左：五项核心能力雷达图（示例评分）
  const radar = chart({
    id: 'role-radar',
    name: '金牌导游五项核心能力雷达图',
    x: 120,
    y: 282,
    width: 650,
    height: 468,
    chartType: 'radar',
    title: '金牌导游五项核心能力（示例评分）',
    categories: ['讲解表达', '应急处置', '组织协调', '沟通共情', '法规素养'],
    series: [
      { name: '岗位要求', values: [92, 88, 85, 90, 86], color: C.gold },
      { name: '你的自评', values: [70, 60, 65, 72, 68], color: C.teal },
    ],
    options: {
      palette: [C.gold, C.teal],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      radarShape: 'polygon',
      pointRadius: 5,
      fontSize: 16,
      titleSize: 21,
      titleColor: C.navy,
      textColor: C.body,
      axisColor: '#B7D3E4',
      gridColor: '#E2EEF6',
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const radarCaption = t({
    id: 'role-radar-caption',
    name: '能力雷达图说明',
    x: 124,
    y: 758,
    width: 620,
    height: 30,
    text: '五项能力缺一不可：讲解表达让风景“活起来”，应急处置守住安全底线。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右：2×2 角色卡（点击切换下方关键动作）
  const roles = [
    {
      key: 'culture',
      iconName: 'book',
      title: '文化传播者',
      tag: '把风景讲成故事',
      body: '吃透史料与传说，按“看点 → 门道 → 互动”讲清楚。',
      accent: C.goldDeep,
      tint: C.goldSoft,
    },
    {
      key: 'butler',
      iconName: 'calendar',
      title: '行程管家',
      tag: '时间、动线、食宿一手抓',
      body: '盯住时间与食宿衔接，行程有变先沟通、再调整。',
      accent: C.teal,
      tint: '#E0F2F9',
    },
    {
      key: 'guard',
      iconName: 'shield',
      title: '安全守护者',
      tag: '防在前、救在快、报在早',
      body: '行前查隐患、途中常提醒，遇事坚持“先保人身”。',
      accent: C.coral,
      tint: C.coralSoft,
    },
    {
      key: 'advisor',
      iconName: 'briefcase',
      title: '消费顾问',
      tag: '明码标价、自愿消费',
      body: '如实介绍、不收回扣，提醒索要发票、尊重选择。',
      accent: C.jade,
      tint: C.jadeSoft,
    },
  ];
  const roleCards = roles.map((role, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const card = group(
      [
        shape('roundRect', { id: `role-card-${role.key}-bg`, name: `${role.title}卡片底板`, x: 0, y: 0, width: 480, height: 214, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `role-card-${role.key}-icon`, name: `${role.title}图标`, x: 24, y: 24, width: 60, height: 60, icon: role.iconName, color: role.accent, strokeWidth: 2, background: { type: 'solid', color: role.tint }, radius: 16 }),
        t({ id: `role-card-${role.key}-no`, name: `${role.title}序号`, x: 382, y: 24, width: 74, height: 32, text: `0${index + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 700, color: '#B7D3E4', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `role-card-${role.key}-title`, name: `${role.title}标题`, x: 100, y: 22, width: 276, height: 40, text: role.title, style: { fontSize: 28, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `role-card-${role.key}-tag`, name: `${role.title}标签`, x: 100, y: 62, width: 356, height: 28, text: role.tag, style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `role-card-${role.key}-body`, name: `${role.title}说明`, x: 24, y: 110, width: 432, height: 84, text: role.body, style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      ],
      { id: `role-card-${role.key}`, name: `角色卡 · ${role.title}`, x: 820 + col * 500, y: 280 + row * 226, width: 480, height: 214 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 420 });
    animate(card, 'hoverLift');
    interact(card, 'click', [act.audio('tour-asset-click', false), act.setVar('tour_role', role.key)]);
    return card;
  });

  // 右下：动态关键动作面板
  const detailPanel = group(
    [
      shape('roundRect', { id: 'role-detail-bg', name: '角色关键动作面板底板', x: 0, y: 0, width: 980, height: 112, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'role-detail-icon', name: '角色关键动作图标', x: 22, y: 30, width: 46, height: 46, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.goldSoft }, radius: 14 }),
      t({
        id: 'role-detail-text',
        name: '角色关键动作动态文本',
        x: 86,
        y: 12,
        width: 872,
        height: 88,
        text: "{{tour_role == 'culture' ? '【文化传播者】先吃透史料与传说，再按“看点 → 门道 → 互动”三步讲清楚；尊重当地风俗，史实与传说要分清。' : tour_role == 'butler' ? '【行程管家】盯住集合时间、餐食住宿与票据凭证，提前确认下一站；行程有变先沟通、再调整、留记录。' : tour_role == 'guard' ? '【安全守护者】行前查隐患、途中常提醒；遇事遵循“先保人身、及时报告、就近就医、留存记录”四步。' : tour_role == 'advisor' ? '【消费顾问】如实介绍、不参与强制购物、不收回扣；推荐正规商户并提醒索要发票，尊重游客的选择权。' : '点击任意一张角色卡，这里会显示该角色的关键动作与一句提醒。'}}",
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'role-detail', name: '角色关键动作面板', x: 820, y: 736, width: 980, height: 112 },
  );

  const hsRequire = hotspotNode({
    id: 'role-hs-require',
    x: 136,
    y: 804,
    label: '岗位要求',
    tip: '岗位要求（金色）：讲解表达 92、应急处置 88、组织协调 85、沟通共情 90、法规素养 86（示例评分）。',
    color: C.gold,
  });
  const hsGap = hotspotNode({
    id: 'role-hs-gap',
    x: 404,
    y: 804,
    label: '能力补短',
    tip: '你的自评（青色）若低于 70 分，优先补短板：应急演练与法规学习最能拉开差距。',
    color: C.teal,
  });

  const deco = decoIcon('role-deco', 'users');
  const nav = navRow('role', '下一站：带团七步全流程', 'tour-flow', '点击角色卡与热点查看细节；按 F 全屏 · 按 1 进入下一站');
  const footer = pageFooter('role-footer', 3, '第一章 · 导游的四个角色');

  add(p, kicker, num, title, lead, radar, radarCaption, ...roleCards, detailPanel, hsRequire, hsGap, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(radar, 'chartReveal', { startMode: 'delay', delay: 260, duration: 900 });
  roleCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 320 + i * 70, duration: 560 }));
  animate(radarCaption, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(detailPanel, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(hsRequire, 'pop', { startMode: 'delay', delay: 700 });
  animate(hsGap, 'pop', { startMode: 'delay', delay: 740 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_role', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-flow')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '先看左侧雷达图：讲解表达、应急处置、组织协调、沟通共情、法规素养五项能力，金色是岗位要求，青色是“你的自评”（示例评分）。可以看到岗位要求不是单项拔尖，而是五项都在 85 分以上。再看四张角色卡：文化传播者、行程管家、安全守护者、消费顾问。请四位同学各点一张卡，下方会显示这一角色的关键动作。要强调：很多纠纷不是“讲得不好”，而是行程管家或消费顾问的角色没做好——比如擅自变更行程、强制购物。',
    goal: '建立“导游是四重角色叠加”的岗位认知，理解五项核心能力缺一不可。',
    points: [
      '文化传播者：史实准确、传说与史实分清，按“看点 → 门道 → 互动”讲解。',
      '行程管家：盯住时间、动线与食宿衔接，变更先沟通、再调整、留记录。',
      '安全守护者：行前查隐患、途中常提醒；遇事先保人身、及时报告、就近就医。',
      '消费顾问：明码标价、自愿消费，不收回扣、不强迫购物。',
    ],
    question: '一位游客说“导游就是带路的”，你会用哪一件事回应他？',
    answer: '例如遇上下雨，导游迅速调整动线、安排雨具并安抚情绪；或游客身体不适时第一时间处置——这些都不是“带路”，而是行程管家与安全守护者的专业动作。',
    operation: '点击任意一张角色卡，下方动态面板会切换显示该角色的关键动作；点击左下两个圆形热点查看岗位要求与能力补短建议；按 1 进入下一页，按 F 切换全屏。',
    transition: '四种角色要落地，靠的是一套完整流程——下一页看带团七步。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 带团七步全流程

function buildFlowPage(): Page {
  const p = page('tour-flow', '带团七步全流程', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('flow-kicker', '流程全景 · THE SEVEN STEPS OF A TOUR');
  const num = pageNum('flow-num', 4);
  const title = pageTitle('flow-title', '带团七步：从行前准备到回访归档');
  const lead = pageLead('flow-lead', '七个环节环环相扣；点击步骤条任一步，右下角会显示该环节的关键动作与常见风险。');

  const FLOW_STEPS = [
    { title: '行前准备', desc: '核对行程\n证件保单与物资', icon: 'list' },
    { title: '接站迎接', desc: '提前到站举牌\n清点人数与行李', icon: 'flag' },
    { title: '入住用餐', desc: '分房登记\n确认餐标与叫醒', icon: 'home' },
    { title: '景点讲解', desc: '动线有序\n讲解互动与提示', icon: 'book' },
    { title: '购物休闲', desc: '明码标价\n自愿消费不强推', icon: 'briefcase' },
    { title: '送站欢送', desc: '核对车次\n清点行李再告别', icon: 'send' },
    { title: '回访归档', desc: '满意度回访\n资料归档与复盘', icon: 'file' },
  ];

  const stepNode = stepper({
    id: 'flow-stepper',
    name: '带团七步流程步骤条',
    x: 120,
    y: 282,
    width: 1680,
    height: 196,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'tour_step',
    steps: FLOW_STEPS.map((step, index) => ({
      id: `flow-step-${index + 1}`,
      title: step.title,
      desc: step.desc,
      icon: step.icon,
    })),
    style: {
      accent: C.navy,
      doneColor: C.jade,
      lineColor: '#C6D9E6',
      titleColor: C.navy,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 21,
      descSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左下：七步航线图
  const flowImg = img({
    id: 'flow-image',
    name: '带团七步航线示意图',
    x: 120,
    y: 500,
    width: 700,
    height: 332,
    assetId: 'tour-asset-flow',
    fit: 'contain',
    radius: 22,
    alt: '带团七步航线图：1 行前准备、2 接站迎接、3 入住用餐、4 景点讲解、5 购物休闲、6 送站欢送、7 回访归档，按准备、执行、收尾三阶段排布，并标注接站、讲解、送站三个关键节点。',
    border: { color: C.rule, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const flowCaption = t({
    id: 'flow-caption',
    name: '航线图说明',
    x: 122,
    y: 842,
    width: 700,
    height: 28,
    text: '航线图：三个关键节点——接站、讲解、送站，正好对应后面三个互动挑战。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右下：动态环节详情卡
  const detailCard = group(
    [
      shape('roundRect', { id: 'flow-detail-bg', name: '环节详情卡底板', x: 0, y: 0, width: 940, height: 332, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('rect', { id: 'flow-detail-bar', name: '环节详情强调线', x: 96, y: 74, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: C.gold } }),
      icon({ id: 'flow-detail-icon', name: '环节详情图标', x: 30, y: 18, width: 50, height: 50, icon: 'info', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#E0F2F9' }, radius: 14 }),
      t({
        id: 'flow-detail-title',
        name: '当前环节标题（动态）',
        x: 96,
        y: 22,
        width: 814,
        height: 46,
        text: "{{tour_step == '0' ? '① 行前准备：把风险挡在出发前' : tour_step == '1' ? '② 接站迎接：第一印象定成败' : tour_step == '2' ? '③ 入住用餐：细节里见服务' : tour_step == '3' ? '④ 景点讲解：让风景“开口说话”' : tour_step == '4' ? '⑤ 购物休闲：自愿消费是底线' : tour_step == '5' ? '⑥ 送站欢送：好聚好散留回访' : '⑦ 回访归档：把经验变成资产'}}",
        style: { fontSize: 28, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'flow-detail-body',
        name: '当前环节详情（动态）',
        x: 32,
        y: 88,
        width: 878,
        height: 166,
        text: "{{tour_step == '0' ? '关键动作：核对行程单、门票预约、证件与保单；备齐扩音器、接站牌、急救包与雨具；出发前 24 小时短信确认集合信息。\n常见风险：证件遗漏、酒店与餐标不符、应急药品不全。' : tour_step == '1' ? '关键动作：提前 30 分钟到达接站口并举牌；介绍自己与司机，清点人数、核对行李；提醒系好安全带。\n常见风险：游客迟到、接站牌信息不清、行李漏装。' : tour_step == '2' ? '关键动作：核对房型与名单、分发房卡、告知叫醒时间与安全出口；提前确认餐标、忌口与用餐时间。\n常见风险：房型不符、菜品不合口、等位过久。' : tour_step == '3' ? '关键动作：动线先远后近、避开人流；讲解按“看点 → 门道 → 互动”；每 2 小时安排一次休息与集合清点。\n常见风险：游客走失、拥挤踩踏、触摸文物。' : tour_step == '4' ? '关键动作：说明店铺资质与价格，强调自愿消费、不强迫；提醒索要发票，不参与回扣。\n常见风险：强制消费、以次充好、擅自增加自费项目。' : tour_step == '5' ? '关键动作：提前核对车次与登机口，清点行李件数；致欢送词，感谢配合并邀请回访。\n常见风险：车次变更、行李遗失、告别时情绪冲突。' : '关键动作：48 小时内满意度回访；整理票据、合同与团队日志并归档；复盘问题形成改进清单。\n常见风险：回访缺失、资料不全、问题未闭环。'}}",
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
      }),
      t({
        id: 'flow-detail-hint',
        name: '环节详情操作提示',
        x: 32,
        y: 274,
        width: 878,
        height: 34,
        text: '点击上方步骤条任意一步，可切换查看该环节的关键动作与常见风险。',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'flow-detail', name: '当前环节详情卡', x: 860, y: 500, width: 940, height: 332 },
  );

  const deco = decoIcon('flow-deco', 'send');
  const nav = navRow('flow', '下一站：行前核对清单', 'tour-prep', '逐步点击步骤条体验七步流程；按 F 全屏 · 按 1 进入下一站');
  const footer = pageFooter('flow-footer', 4, '第一章 · 带团七步全流程');

  add(p, kicker, num, title, lead, stepNode, flowImg, flowCaption, detailCard, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(stepNode, 'fadeIn', { startMode: 'delay', delay: 260, duration: 560 });
  animate(flowImg, 'slideInLeft', { startMode: 'delay', delay: 320, duration: 620 });
  animate(flowCaption, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(detailCard, 'slideInRight', { startMode: 'delay', delay: 380, duration: 620 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6600 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 880, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-prep')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '这一页是整套课的主干：带团七步。请学生依次点击步骤条上的七个环节，右下角的详情卡会同步显示“关键动作”和“常见风险”。第一步行前准备：核对行程、证件保单、应急物资，出发前 24 小时短信确认集合信息；第二步接站迎接：提前 30 分钟到站举牌、清点人数与行李；第三步入住用餐；第四步景点讲解；第五步购物休闲，强调自愿消费；第六步送站欢送；第七步回访归档。左下航线图标出了三个关键节点：接站、讲解、送站——后面的互动挑战会逐一考到。',
    goal: '记住带团七步的顺序与每步的关键动作，理解“准备—执行—收尾”三阶段。',
    points: [
      '七步顺序：行前准备 → 接站迎接 → 入住用餐 → 景点讲解 → 购物休闲 → 送站欢送 → 回访归档。',
      '三个关键节点：接站（第一印象）、讲解（价值感）、送站（好感与回访）。',
      '每一步都有“关键动作 + 常见风险”，提前想好预案就能少踩坑。',
      '点击步骤条可反复切换查看，不必死记硬背。',
    ],
    question: '七步里，哪一步最容易“省掉”？省掉后可能出现什么问题？',
    answer: '最容易被省掉的是“回访归档”：不回访就听不到真实反馈，不归档就无法复盘；问题会重复发生，好评也难以沉淀成口碑。',
    operation: '点击步骤条上任意一个环节，右下角详情卡会切换显示关键动作与常见风险；按 1 进入行前清单，按 F 切换全屏。',
    transition: '流程清楚了，第一站就从“行前核对”开始动手——下一页是一张可以逐项打勾的清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 行前核对清单

function buildPrepPage(): Page {
  const p = page('tour-prep', '行前核对清单', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('prep-kicker', '行前准备 · PRE-DEPARTURE CHECKLIST');
  const num = pageNum('prep-num', 5);
  const title = pageTitle('prep-title', '行前核对：把 80% 的意外挡在出发前');
  const lead = pageLead('prep-lead', '左侧四个标签页切换查看准备要点；右侧是核对表与“准备度自评”，底部四项请动手勾选。');

  // 左上：四个标签页
  const prepTabs = tabs({
    id: 'prep-tabs',
    name: '行前准备四标签页',
    x: 120,
    y: 280,
    width: 760,
    height: 420,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'prep-tab-itinerary',
        label: '行程单',
        title: '① 行程单逐项核对',
        body: '确认起止时间、车次航班、景区预约与门票政策；\n核对酒店地址、餐标与用餐时间；\n标注步行较多或台阶较多的路段，提前提醒。\n常见问题：景区预约时段与到达时间对不上。',
        icon: 'calendar',
      },
      {
        id: 'prep-tab-docs',
        label: '证件保险',
        title: '② 证件、保险与合同',
        body: '收齐游客身份证件复印件与联系方式；\n确认旅行社责任险与意外险生效，记下保单号；\n核对团队名单、领队与司机信息。\n常见问题：名单与证件姓名不一致。',
        icon: 'shield',
      },
      {
        id: 'prep-tab-kit',
        label: '物资药品',
        title: '③ 物资与应急药品',
        body: '扩音器、导游旗、接站牌、雨具、充电宝、备用现金；\n急救包：创可贴、藿香正气水、晕车药、碘伏棉签；\n出发前按清单逐件清点入包。\n常见问题：药品过期、扩音器没电。',
        icon: 'briefcase',
      },
      {
        id: 'prep-tab-plan',
        label: '沟通预案',
        title: '④ 沟通与应急预案',
        body: '出发前 24 小时短信确认集合时间与地点；\n与地接、司机、酒店再次核对时间；\n存好景区救援、就近医院与投诉受理电话。\n常见问题：游客没看到群消息，错过集合。',
        icon: 'message',
      },
    ],
    style: {
      accent: C.teal,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E6F1F8',
      activeTabColor: C.navy,
      tabColor: '#4E7288',
      titleColor: C.navy,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 25,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 右上：行前核对表
  const prepTable = table({
    id: 'prep-table',
    name: '行前核对清单表',
    x: 900,
    y: 280,
    width: 900,
    height: 300,
    columns: ['核对项', '关键标准', '完成标志'],
    rows: [
      ['行程单', '时间、门票、餐标、住宿逐项确认', '与地接书面确认'],
      ['证件保险', '名单、证件、责任险与意外险齐全', '保单号已登记'],
      ['应急物资', '急救包、扩音器、雨具、接站牌', '按清单清点入包'],
      ['联络预案', '司机、地接、景区、医院电话', '存入手机并试拨'],
    ],
    columnWeights: [0.9, 2.2, 1.4],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F7FC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#12354C',
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 50,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const tableCaption = t({
    id: 'prep-table-caption',
    name: '核对表说明',
    x: 902,
    y: 592,
    width: 900,
    height: 28,
    text: '核对表可打印成行前检查单：每完成一项就打勾，并注明时间与确认人。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右中：翻转卡
  const prepFlip = flip({
    id: 'prep-flip',
    name: '行前易忽视小事翻转卡',
    x: 900,
    y: 636,
    width: 420,
    height: 250,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: '行前最容易忽视的一件小事？',
      body: '山区信号弱、扫码不便、手机没电——\n点击翻面看补救办法。',
      background: C.navy,
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '备用现金 + 充电宝 + 离线行程单',
      body: '随身备 200 元零钱与满电充电宝；\n把电子行程单离线保存一份，\n断网也能查到车次与酒店电话。',
      background: C.goldSoft,
      color: C.ink,
      accent: C.goldDeep,
    },
  });

  // 右下：准备度自评（三个进度条）
  const prepBar1 = progress({ id: 'prep-bar-1', name: '行程单准备度进度条', x: 138, y: 70, width: 258, height: 18, value: 95, orientation: 'horizontal', trackColor: C.track, fillColor: C.teal, fillColor2: C.aqua, radius: 9, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const prepBar2 = progress({ id: 'prep-bar-2', name: '证件保险准备度进度条', x: 138, y: 120, width: 258, height: 18, value: 100, orientation: 'horizontal', trackColor: C.track, fillColor: C.jade, fillColor2: '#7FE0BE', radius: 9, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const prepBar3 = progress({ id: 'prep-bar-3', name: '应急物资准备度进度条', x: 138, y: 170, width: 258, height: 18, value: 78, orientation: 'horizontal', trackColor: C.track, fillColor: C.gold, fillColor2: C.goldLight, radius: 9, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const progressCard = group(
    [
      shape('roundRect', { id: 'prep-progress-bg', name: '准备度自评底板', x: 0, y: 0, width: 460, height: 250, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'prep-progress-title', name: '准备度自评标题', x: 24, y: 14, width: 410, height: 34, text: '准备度自评（示例）', style: { fontSize: 20, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'prep-progress-l1', name: '行程单准备度标签', x: 24, y: 66, width: 110, height: 24, text: '行程单', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      prepBar1,
      t({ id: 'prep-progress-p1', name: '行程单准备度百分比', x: 402, y: 66, width: 46, height: 24, text: '95%', style: { fontSize: 15, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'prep-progress-l2', name: '证件保险准备度标签', x: 24, y: 116, width: 110, height: 24, text: '证件保险', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      prepBar2,
      t({ id: 'prep-progress-p2', name: '证件保险准备度百分比', x: 402, y: 116, width: 46, height: 24, text: '100%', style: { fontSize: 15, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'prep-progress-l3', name: '应急物资准备度标签', x: 24, y: 166, width: 110, height: 24, text: '应急物资', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      prepBar3,
      t({ id: 'prep-progress-p3', name: '应急物资准备度百分比', x: 402, y: 166, width: 46, height: 24, text: '78%', style: { fontSize: 15, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'prep-progress-note', name: '准备度自评说明', x: 24, y: 210, width: 412, height: 28, text: '出发前逐项打勾，未达标项当天补齐。', style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'prep-progress', name: '准备度自评卡', x: 1340, y: 636, width: 460, height: 250 },
  );

  // 左下：四项核对按钮 + 已核对标记
  const prepItems = [
    { key: 'itinerary', label: '行程单', iconName: 'calendar' },
    { key: 'docs', label: '证件保险', iconName: 'shield' },
    { key: 'kit', label: '物资药品', iconName: 'briefcase' },
    { key: 'plan', label: '沟通预案', iconName: 'message' },
  ];
  const prepButtons: ButtonNode[] = [];
  const prepChips: TextNode[] = [];
  prepItems.forEach((item, i) => {
    const x = 120 + i * 193;
    const checkBtn = makeBtn({
      id: `prep-check-${item.key}`,
      name: `核对按钮 · ${item.label}`,
      label: item.label,
      x,
      y: 722,
      width: 181,
      height: 52,
      tone: 'ghost',
      icon: item.iconName,
      iconPosition: 'left',
      fontSize: 18,
    });
    checkBtn.style.paddingX = 10;
    const chip = t({
      id: `prep-chip-${item.key}`,
      name: `已核对标记 · ${item.label}`,
      x,
      y: 722,
      width: 181,
      height: 52,
      text: '✓ 已核对',
      visible: false,
      background: { type: 'solid', color: C.jadeSoft },
      radius: 16,
      style: { fontSize: 18, fontWeight: 700, color: C.jadeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    });
    prepButtons.push(checkBtn);
    prepChips.push(chip);
    interact(checkBtn, 'click', [
      act.audio('tour-asset-click', false),
      act.hide(checkBtn.id, 'zoom'),
      act.show(chip.id, 'pop'),
      act.addVar('tour_prep', '1'),
      act.branch(when('tour_prep', 'gte', '4'), [
        act.show('prep-spark', 'none'),
        act.audio('tour-asset-success', false),
      ], []),
    ]);
  });

  const counter = t({
    id: 'prep-counter',
    name: '已核对动态计数',
    x: 120,
    y: 786,
    width: 340,
    height: 40,
    text: '已核对 {{tour_prep}} / 4 项',
    style: { fontSize: 26, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const stateText = t({
    id: 'prep-state',
    name: '核对状态动态提示',
    x: 460,
    y: 790,
    width: 420,
    height: 32,
    text: "{{tour_prep == '0' ? '从第 1 项开始逐条核对' : tour_prep == '4' ? '四项全部核对完成，准备出发！' : '继续核对，别漏掉任何一项'}}",
    style: { fontSize: 19, fontWeight: 600, color: C.teal, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const resetBtn = makeBtn({
    id: 'prep-reset',
    name: '重新核对按钮',
    label: '重新核对',
    x: 120,
    y: 838,
    width: 188,
    height: 48,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  const resetPrep = (): Action[] => [
    act.audio('tour-asset-click', false),
    act.setVar('tour_prep', '0'),
    act.hide('prep-spark', 'none'),
    ...prepChips.map((chip) => act.hide(chip.id, 'fade')),
    ...prepButtons.map((item) => act.show(item.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetPrep());
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const spark = effect({
    id: 'prep-spark',
    name: '四项完成星光特效',
    x: 120,
    y: 690,
    width: 800,
    height: 220,
    kind: 'sparkles',
    colors: [C.gold, C.jade, C.aqua, '#FFFFFF'],
    count: 18,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('prep-deco', 'check');
  const nav = navRow('prep', '下一站：接站与欢迎词', 'tour-welcome', '勾选四项核对并点击翻牌；按 R 可重新核对 · 按 F 全屏');
  const footer = pageFooter('prep-footer', 5, '第一章 · 行前核对清单');

  add(
    p, kicker, num, title, lead, prepTabs, prepTable, tableCaption, ...prepButtons, ...prepChips,
    counter, stateText, resetBtn, spark, prepFlip, progressCard, deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(prepTabs, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(prepTable, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(tableCaption, 'fadeIn', { startMode: 'delay', delay: 420 });
  prepButtons.forEach((item, i) => animate(item, 'pop', { startMode: 'delay', delay: 460 + i * 50, duration: 460 }));
  animate(counter, 'zoomIn', { startMode: 'delay', delay: 640 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 710 });
  animate(prepFlip, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(prepBar1, 'barFill', { startMode: 'delay', delay: 660, duration: 820 });
  animate(prepBar2, 'barFill', { startMode: 'delay', delay: 700, duration: 820 });
  animate(prepBar3, 'barFill', { startMode: 'delay', delay: 740, duration: 820 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_prep', '0'),
    act.hide('prep-spark', 'none'),
    ...prepChips.map((chip) => act.hide(chip.id, 'none')),
    ...prepButtons.map((item) => act.show(item.id, 'none')),
  ]);
  interact(p, 'keyDown', resetPrep(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '行前准备是把 80% 的意外挡在出发前。请学生先依次点击左侧四个标签页：行程单、证件保险、物资药品、沟通预案；再对照右侧核对表的“关键标准”和“完成标志”。特别注意两点：一是证件姓名与名单要一致，二是应急药品要看有效期。接着请两位同学上来把底部的四项核对按钮逐一点掉，每点一项下方“已核对 x / 4 项”加 1，四项全完成会亮起星光。最后点击翻牌，记住“备用现金 + 充电宝 + 离线行程单”这三件小事。',
    goal: '掌握行前准备的四个维度与核对标准，养成“逐项打勾、出发前 24 小时再确认”的习惯。',
    points: [
      '行程单：时间、门票预约、餐标、住宿逐项核对，并与地接书面确认。',
      '证件保险：名单、证件复印件、责任险与意外险保单号齐全。',
      '物资药品：扩音器、接站牌、急救包、雨具、充电宝与备用现金。',
      '沟通预案：司机、地接、景区、医院电话存好并试拨一次。',
    ],
    question: '如果出发前一天才发现景区需要提前预约、当天名额已满，你会怎么办？',
    answer: '立即联系景区确认是否有现场名额；同时准备同城备选景点或调整游览顺序，并第一时间在群里告知游客变更原因与新安排，保留沟通记录并上报旅行社。',
    operation: '点击左侧四个标签页切换阅读；点击底部四个核对按钮，观察“已核对 x / 4 项”递增与星光特效；点击「重新核对」或按 R 重置；点击右侧翻牌查看备用方案；按 F 切换全屏。',
    transition: '清单打勾完毕，出发去接团。下一页练一练接站与欢迎词——第一印象只有一次。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 接站与欢迎词

function buildWelcomePage(): Page {
  const p = page('tour-welcome', '接站与欢迎词', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('wel-kicker', '接站环节 · WELCOME SPEECH');
  const num = pageNum('wel-num', 6);
  const title = pageTitle('wel-title', '接站与欢迎词：黄金三分钟的第一印象');
  const lead = pageLead('wel-lead', '欢迎词要“有称呼、有介绍、有行程、有承诺”。先看模板，再补全填空，最后翻牌避开三个“不要”。');

  // 左上：欢迎词四步模板代码块
  const welcomeCode = codeBlock({
    id: 'wel-code',
    name: '欢迎词四步模板代码块',
    x: 120,
    y: 282,
    width: 790,
    height: 286,
    language: 'plaintext',
    filename: '欢迎词四步模板.txt',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 2, 4],
    code: [
      '【问候】各位来宾、XX 团的朋友们，大家好！',
      '【介绍】我是本次行程的导游小李，这位是司机王师傅。',
      '【概要】三天两晚：游古城、赏山水、品美食；',
      '        行程单已发到群里，请先核对姓名与房号。',
      '【承诺】有事随时找我，手机 24 小时开机；',
      '        上下车系好安全带，贵重物品随身带。',
    ].join('\n'),
    style: {
      background: C.navyDeep,
      headerBg: C.navyCard,
      headerColor: C.aqua,
      textColor: '#E4F1FA',
      lineNumberColor: '#5F8499',
      accent: C.gold,
      fontSize: 17,
      lineHeight: 1.65,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  // 左下：接站情景填空（计分题）
  const welcomeBlank = fillBlank({
    id: 'wel-blank',
    name: '接站规范情景填空',
    x: 120,
    y: 580,
    width: 790,
    height: 326,
    prefix: '接站情景 · 计分填空',
    question: '接站应提前 ____ 分钟到达，接站牌写清 ____ 与团队名称。',
    blanks: [
      { id: 'wel-blank-1', label: '第 1 空 · 提前到达的分钟数', placeholder: '如：30', answers: ['30', '三十分钟', '30分钟'], width: 130 },
      { id: 'wel-blank-2', label: '第 2 空 · 接站牌写明', placeholder: '如：领队姓名', answers: ['领队姓名', '领队名字', '领队'], width: 170 },
    ],
    explanation: '接站规范：提前 30 分钟到达接站口并选显眼位置等候；接站牌写清领队姓名与团队名称，方便游客第一时间找到组织。',
    correctText: '两空全对！接站细节记牢了。',
    wrongText: '还有空没填对：想一想提前多久到、接站牌上要写谁的名字。',
    variableName: 'tour_welcome_blank',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F5F9FC',
      inputBorder: '#B9D3E3',
      focusColor: C.teal,
      accent: C.teal,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 20,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：欢迎词四要素卡片
  const elements = [
    { key: 'greet', iconName: 'heart', title: '问候称呼', body: '问好 + 称呼，让游客先感到被重视。', accent: C.goldDeep, tint: C.goldSoft },
    { key: 'intro', iconName: 'user', title: '自我介绍', body: '介绍自己与司机，报出姓名和联系方式。', accent: C.teal, tint: '#E0F2F9' },
    { key: 'plan', iconName: 'calendar', title: '行程概要', body: '三句话说清行程、住宿与集合时间。', accent: C.navy, tint: '#E3EEF7' },
    { key: 'promise', iconName: 'shield', title: '服务承诺', body: '讲清服务承诺与安全提醒，留下联络方式。', accent: C.jade, tint: C.jadeSoft },
  ];
  const elementCards = elements.map((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const card = group(
      [
        shape('roundRect', { id: `wel-el-${item.key}-bg`, name: `${item.title}卡片底板`, x: 0, y: 0, width: 400, height: 140, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `wel-el-${item.key}-icon`, name: `${item.title}图标`, x: 18, y: 16, width: 44, height: 44, icon: item.iconName, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: item.tint }, radius: 12 }),
        t({ id: `wel-el-${item.key}-title`, name: `${item.title}标题`, x: 74, y: 20, width: 290, height: 36, text: item.title, style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `wel-el-${item.key}-body`, name: `${item.title}说明`, x: 22, y: 72, width: 358, height: 54, text: item.body, style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      ],
      { id: `wel-el-${item.key}`, name: `欢迎词要素 · ${item.title}`, x: 960 + col * 420, y: 282 + row * 158, width: 400, height: 140 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 400 });
    animate(card, 'hoverLift');
    interact(card, 'click', [act.audio('tour-asset-click', false)]);
    return card;
  });

  // 右下：欢迎词禁忌翻转卡
  const welcomeFlip = flip({
    id: 'wel-flip',
    name: '欢迎词禁忌翻转卡',
    x: 960,
    y: 636,
    width: 400,
    height: 252,
    radius: 22,
    titleSize: 25,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: '欢迎词里的三个“不要”',
      body: '① 不承诺做不到的安排\n② 不贬低同行与景点\n③ 不打听游客隐私\n点击翻面，看正确做法。',
      background: C.navy,
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '换成这样说',
      body: '“行程安排以合同为准，有变化我第一时间告诉大家。”\n用真诚与专业，替代夸张与吹嘘。',
      background: C.goldSoft,
      color: C.ink,
      accent: C.goldDeep,
    },
  });
  interact(welcomeFlip, 'click', [act.audio('tour-asset-click', false)]);

  // 右下：接站三查卡片
  const threeCheck = group(
    [
      shape('roundRect', { id: 'wel-check-bg', name: '接站三查底板', x: 0, y: 0, width: 420, height: 252, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'wel-check-icon', name: '接站三查图标', x: 20, y: 18, width: 44, height: 44, icon: 'search', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FDE9B8' }, radius: 12 }),
      t({ id: 'wel-check-title', name: '接站三查标题', x: 76, y: 20, width: 320, height: 38, text: '接站三查', style: { fontSize: 24, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'wel-check-body', name: '接站三查正文', x: 24, y: 76, width: 372, height: 160, text: '一查人数：上车前两次数人，到齐再发车；\n二查行李：装车后核对件数，提醒贵重物品随身；\n三查证件：入住时收齐证件复印件，核对名单。', style: { fontSize: 17, fontWeight: 400, color: '#5B4423', lineHeight: 1.85, wrap: true } }),
    ],
    { id: 'wel-check', name: '接站三查卡', x: 1380, y: 636, width: 420, height: 252 },
  );

  const deco = decoIcon('wel-deco', 'flag');
  const nav = navRow('wel', '下一站：讲解艺术', 'tour-ch2', '先看欢迎词模板并补全填空，再翻牌看禁忌；按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('wel-footer', 6, '第一章 · 接站与欢迎词');

  add(
    p, kicker, num, title, lead, welcomeCode, ...elementCards, welcomeBlank, welcomeFlip, threeCheck,
    deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(welcomeCode, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  elementCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 60, duration: 540 }));
  animate(welcomeBlank, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(welcomeFlip, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(threeCheck, 'slideInRight', { startMode: 'delay', delay: 600, duration: 560 });
  animate(deco, 'float', { startMode: 'delay', delay: 320, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_welcome_blank', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '接站是游客对导游的第一印象。先读左侧欢迎词模板：问候、介绍、概要、承诺四步，缺一不可；注意开场只报自己与司机，不要把行程说成“随便玩”。接着请学生完成下方填空：接站要提前 30 分钟到达，接站牌写清领队姓名与团队名称。然后点击右侧翻转卡，记住欢迎词的三个“不要”：不承诺做不到的安排、不贬低同行与景点、不打听游客隐私。最后看“接站三查”：人数、行李、证件，一个都不能漏。',
    goal: '掌握欢迎词四步结构与接站规范（提前 30 分钟、接站牌信息、三查清点）。',
    points: [
      '欢迎词四步：问候称呼 → 自我介绍 → 行程概要 → 服务承诺与安全提醒。',
      '接站规范：提前 30 分钟到达接站口显眼位置，接站牌写清领队姓名与团队名称。',
      '接站三查：人数、行李、证件；上车前两次数人，装车后核对行李件数。',
      '欢迎词三个“不要”：不空口承诺、不贬低同行、不打探隐私。',
    ],
    question: '游客上车后你最想先讲哪一句？为什么？',
    answer: '先讲安全提醒与联系方式，例如“上下车系好安全带，我的手机 24 小时开机，有事随时找我”——先建立可依靠感，再展开行程。',
    operation: '阅读左侧欢迎词模板代码块；在下方两空填写“30”与“领队姓名”并点击提交；点击右侧翻转卡查看三个“不要”；按 R 重置本页，按 F 切换全屏。',
    transition: '接到团、问过好，接下来是导游最见功力的环节——讲解。下一页进入第二章“讲解艺术”。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 讲解四法与语速

function buildSpeakPage(): Page {
  const p = page('tour-speak', '讲解四法与语速', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('spk-kicker', '讲解技巧 · FOUR METHODS');
  const num = pageNum('spk-num', 8);
  const title = pageTitle('spk-title', '讲解四法：让风景“开口说话”');
  const lead = pageLead('spk-lead', '点击四张卡片翻面看用法与示范话术；再拖动语速滑块，点「测一测语速」看看节奏是否合适。');

  // 四张翻转卡片
  const methods = [
    {
      key: 'story',
      frontBg: C.navy,
      frontTitle: '故事法',
      frontBody: '把史料讲成有人物、有冲突的小故事。\n点击翻面看用法与示范。',
      backTitle: '故事法 · 用法',
      backBody: '适用：历史人物、建筑典故。\n示范：“这块碑背后，有一位等了三十年的守碑人……”\n要点：先抛悬念，再落回史实。',
    },
    {
      key: 'contrast',
      frontBg: C.navySoft,
      frontTitle: '对比法',
      frontBody: '用数字与反差制造记忆点。\n点击翻面看用法与示范。',
      backTitle: '对比法 · 用法',
      backBody: '适用：数据、体量、古今变化。\n示范：“这座塔高 67 米，相当于 22 层楼。”\n要点：对比要准确，忌夸大。',
    },
    {
      key: 'suspense',
      frontBg: C.teal,
      frontTitle: '悬念法',
      frontBody: '先提问、后揭晓，让游客跟着你走。\n点击翻面看用法与示范。',
      backTitle: '悬念法 · 用法',
      backBody: '适用：景点开篇、转折处。\n示范：“猜猜看，这扇门为什么比墙还厚？”\n要点：悬念别拖太久，三步内给答案。',
    },
    {
      key: 'experience',
      frontBg: C.navyCard,
      frontTitle: '体验法',
      frontBody: '让游客动起来：闻、听、触、做。\n点击翻面看用法与示范。',
      backTitle: '体验法 · 用法',
      backBody: '适用：非遗、美食、民俗。\n示范：“请大家闭眼听——这是榫卯咬合的声音。”\n要点：安全第一，先讲规则再体验。',
    },
  ];
  const methodFlips = methods.map((item, i) => {
    const card = flip({
      id: `spk-flip-${item.key}`,
      name: `讲解方法翻转卡 · ${item.frontTitle}`,
      x: 120 + i * 420,
      y: 282,
      width: 400,
      height: 380,
      radius: 24,
      titleSize: 30,
      bodySize: 18,
      hint: '点击翻面',
      front: { title: item.frontTitle, body: item.frontBody, background: item.frontBg, color: C.onDark, accent: C.gold },
      back: { title: item.backTitle, body: item.backBody, background: C.card, color: C.ink, accent: C.teal },
    });
    interact(card, 'click', [act.audio('tour-asset-click', false)]);
    return card;
  });

  // 左下：语速滑块面板
  const speedSlider = slider({
    id: 'spk-slider',
    name: '讲解语速滑块',
    x: 24,
    y: 68,
    width: 500,
    height: 100,
    label: '讲解语速',
    min: 120,
    max: 260,
    step: 10,
    value: 180,
    unit: '字/分钟',
    decimals: 0,
    showValue: true,
    variableName: 'tour_speed',
    syncFromVariable: false,
    targetMin: 150,
    targetMax: 210,
    targetLabel: '舒适语速',
    trackColor: C.track,
    fillColor: C.teal,
    thumbColor: C.gold,
    textColor: C.navy,
    fontSize: 18,
  });
  const speedPanel = group(
    [
      shape('roundRect', { id: 'spk-speed-bg', name: '语速面板底板', x: 0, y: 0, width: 900, height: 208, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'spk-speed-icon', name: '语速面板图标', x: 22, y: 18, width: 44, height: 44, icon: 'mic', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#E0F2F9' }, radius: 12 }),
      t({ id: 'spk-speed-title', name: '语速面板标题', x: 78, y: 18, width: 560, height: 38, text: '语速与停顿：讲解的节奏感', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      speedSlider,
      t({
        id: 'spk-speed-dynamic',
        name: '语速动态提示',
        x: 540,
        y: 74,
        width: 338,
        height: 96,
        text: "{{tour_speed < 150 ? '偏慢：可适当加快，注意语调起伏。' : tour_speed <= 210 ? '节奏舒适：每 2 分钟留一次停顿或提问。' : '偏快：游客听不清，放慢并增加停顿。'}}",
        style: { fontSize: 18, fontWeight: 600, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({ id: 'spk-speed-hint', name: '语速建议说明', x: 24, y: 170, width: 852, height: 28, text: '建议范围：180–200 字/分钟；重点句放慢，数字与年代重复一遍。', style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'spk-speed', name: '语速与停顿面板', x: 120, y: 682, width: 900, height: 208 },
  );

  // 右下：节奏自测面板
  const speedCheckBtn = makeBtn({
    id: 'spk-check',
    name: '测一测语速按钮',
    label: '测一测语速',
    x: 24,
    y: 84,
    width: 224,
    height: 52,
    tone: 'gold',
    icon: 'zap',
    iconPosition: 'left',
    fontSize: 21,
  });
  addPressFeedback(speedCheckBtn);
  const okResult = t({
    id: 'spk-result-ok',
    name: '语速舒适结果',
    x: 1396,
    y: 748,
    width: 408,
    height: 118,
    text: '✓ 节奏舒适：180–210 字/分钟，记得每 2 分钟留一次停顿或提问。',
    visible: false,
    background: { type: 'solid', color: C.jadeSoft },
    radius: 18,
    padding: 12,
    style: { fontSize: 17, fontWeight: 600, color: C.jadeDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const slowResult = t({
    id: 'spk-result-slow',
    name: '语速偏慢结果',
    x: 1396,
    y: 748,
    width: 408,
    height: 118,
    text: '偏慢：低于 150 字/分钟，游客容易走神；可适当加快并加入互动提问。',
    visible: false,
    background: { type: 'solid', color: C.goldSoft },
    radius: 18,
    padding: 12,
    style: { fontSize: 17, fontWeight: 600, color: C.goldInk, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const fastResult = t({
    id: 'spk-result-fast',
    name: '语速偏快结果',
    x: 1396,
    y: 748,
    width: 408,
    height: 118,
    text: '偏快：高于 210 字/分钟，游客听不清；放慢语速，重点句后加停顿。',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 18,
    padding: 12,
    style: { fontSize: 17, fontWeight: 600, color: C.coralDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const checkPanel = group(
    [
      shape('roundRect', { id: 'spk-check-bg', name: '节奏自测底板', x: 0, y: 0, width: 760, height: 208, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'spk-check-icon', name: '节奏自测图标', x: 22, y: 18, width: 44, height: 44, icon: 'target', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.goldSoft }, radius: 12 }),
      t({ id: 'spk-check-title', name: '节奏自测标题', x: 78, y: 18, width: 600, height: 38, text: '节奏自测：当前语速合适吗？', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      speedCheckBtn,
      t({ id: 'spk-check-note', name: '节奏自测说明', x: 24, y: 142, width: 310, height: 56, text: '拖动左侧滑块选择语速，再点击按钮查看建议。', style: { fontSize: 15, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'spk-checkpanel', name: '节奏自测面板', x: 1060, y: 682, width: 760, height: 208 },
  );
  interact(speedCheckBtn, 'click', [
    act.branch(
      when('tour_speed', 'lt', '150'),
      [
        act.show('spk-result-slow', 'pop'),
        act.hide('spk-result-ok', 'fade'),
        act.hide('spk-result-fast', 'fade'),
        act.audio('tour-asset-click', false),
      ],
      [
        act.branch(
          when('tour_speed', 'gt', '210'),
          [
            act.show('spk-result-fast', 'pop'),
            act.hide('spk-result-ok', 'fade'),
            act.hide('spk-result-slow', 'fade'),
            act.audio('tour-asset-click', false),
          ],
          [
            act.show('spk-result-ok', 'pop'),
            act.hide('spk-result-slow', 'fade'),
            act.hide('spk-result-fast', 'fade'),
            act.audio('tour-asset-success', false),
          ],
        ),
      ],
    ),
  ]);

  const deco = decoIcon('spk-deco', 'mic');
  const nav = navRow('spk', '下一站：地方文化连线', 'tour-culture', '翻四张卡、拖一拖滑块、测一测语速；按 F 全屏 · 按 1 进入下一站');
  const footer = pageFooter('spk-footer', 8, '第二章 · 讲解四法与语速');

  add(p, kicker, num, title, lead, ...methodFlips, speedPanel, checkPanel, okResult, slowResult, fastResult, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  methodFlips.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 60, duration: 560 }));
  animate(speedPanel, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(checkPanel, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(speedCheckBtn, 'pop', { startMode: 'delay', delay: 660, duration: 460 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_speed', '180'),
    act.hide('spk-result-ok', 'none'),
    act.hide('spk-result-slow', 'none'),
    act.hide('spk-result-fast', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-culture')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '讲解不是“背课文”。请学生依次翻开四张卡片：故事法把史料讲成有人物、有冲突的故事；对比法用准确数字制造记忆点，比如“这座塔高 67 米，相当于 22 层楼”；悬念法先提问后揭晓，但三步内要给答案；体验法让游客闻、听、触、做，前提是先讲安全规则。然后请一位同学拖动“讲解语速”滑块，再点「测一测语速」：低于 150 字/分钟偏慢，180–210 字/分钟比较舒适，高于 210 字/分钟偏快。提醒学生：好讲解 = 内容准 + 节奏稳 + 有互动。',
    goal: '掌握故事、对比、悬念、体验四种讲解方法，并学会控制语速与停顿。',
    points: [
      '故事法：有人物、有冲突，先抛悬念再落回史实。',
      '对比法：数字要准确、对比要恰当，忌夸大失真。',
      '悬念法：先提问后揭晓，三步内给出答案，避免游客失去耐心。',
      '体验法：先讲规则与安全，再让游客动手参与。',
      '语速建议 180–200 字/分钟，每 2 分钟留一次停顿或提问。',
    ],
    question: '讲一座古塔时，你会怎么组合使用“对比法 + 悬念法”？',
    answer: '先抛悬念“猜猜这座塔相当于多少层楼？”；再给准确数字对比“塔高 67 米，相当于 22 层楼”；最后补一句“塔身没有用一颗铁钉”，自然过渡到榫卯结构。',
    operation: '点击四张翻转卡查看正反面用法；拖动“讲解语速”滑块；点击「测一测语速」查看三段式反馈（舒适/偏慢/偏快）；按 F 切换全屏。',
    transition: '方法有了，还要有内容。下一页把地方文化与讲解关键词连起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 地方文化连线

function buildCulturePage(): Page {
  const p = page('tour-culture', '地方文化连线', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('cul-kicker', '互动挑战 · CULTURE MATCH');
  const num = pageNum('cul-num', 9);
  const title = pageTitle('cul-title', '地方文化连线：一处风景，一张名片');
  const lead = pageLead('cul-lead', '把左侧的文化地标与右侧的讲解关键词连起来；全部配对正确即通过本关，再点「完成检查」庆祝一下。');

  // 左：五组连线配对（计分题）
  const cultureMatch = matching({
    id: 'cul-match',
    name: '地方文化连线配对',
    x: 120,
    y: 280,
    width: 860,
    height: 540,
    prompt: '连线配对：地方文化地标 ↔ 讲解关键词',
    leftTitle: '文化地标',
    rightTitle: '讲解关键词',
    pairs: [
      { id: 'cul-pair-1', left: '苏州园林', right: '移步换景的造园艺术' },
      { id: 'cul-pair-2', left: '敦煌莫高窟', right: '壁画彩塑与丝路文明' },
      { id: 'cul-pair-3', left: '曲阜三孔', right: '儒家礼乐与尊师重道' },
      { id: 'cul-pair-4', left: '丽江古城', right: '纳西族东巴文化与水系' },
      { id: 'cul-pair-5', left: '平遥古城', right: '晋商票号与明清街巷' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'tour_culture_match',
    explanation: '苏州园林看移步换景的造园艺术；莫高窟看壁画彩塑与丝路文明；曲阜三孔讲儒家礼乐与尊师重道；丽江古城讲纳西族东巴文化与水系；平遥古城讲晋商票号与明清街巷。',
    correctText: '5 组文化配对全对！',
    wrongText: '有配对不正确，先看最熟悉的一组再排除。',
    style: {
      promptColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.goldPale,
      correctColor: C.jade,
      wrongColor: C.coral,
      accent: C.navy,
      fontSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右上：倒计时（可选挑战）
  const cultureTimer = timer({
    id: 'cul-timer',
    name: '连线挑战倒计时',
    x: 1040,
    y: 280,
    width: 300,
    height: 150,
    mode: 'countdown',
    duration: 120,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！先核对最熟的一组',
    style: { color: C.navy, bg: C.card, borderColor: C.rule, accent: C.gold, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  // 右上旁：讲解小窍门
  const tipCard = group(
    [
      shape('roundRect', { id: 'cul-tip-bg', name: '讲解小窍门底板', x: 0, y: 0, width: 456, height: 150, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'cul-tip-icon', name: '讲解小窍门图标', x: 18, y: 18, width: 40, height: 40, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.1 }),
      t({ id: 'cul-tip-title', name: '讲解小窍门标题', x: 68, y: 16, width: 360, height: 34, text: '讲解小窍门', style: { fontSize: 21, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'cul-tip-body', name: '讲解小窍门正文', x: 20, y: 60, width: 420, height: 80, text: '先说“看点”，再讲“门道”，最后留一个互动提问；传说与史实要分清。', style: { fontSize: 17, fontWeight: 400, color: '#5B4423', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'cul-tip', name: '讲解小窍门卡', x: 1364, y: 280, width: 456, height: 150 },
  );

  // 右下：文化传播三原则
  const principleCard = group(
    [
      shape('roundRect', { id: 'cul-prin-bg', name: '文化传播三原则底板', x: 0, y: 0, width: 780, height: 370, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'cul-prin-icon', name: '文化传播三原则图标', x: 24, y: 20, width: 48, height: 48, icon: 'book', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E3EEF7' }, radius: 14 }),
      t({ id: 'cul-prin-title', name: '文化传播三原则标题', x: 86, y: 22, width: 560, height: 42, text: '导游的文化传播三原则', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'cul-prin-body', name: '文化传播三原则正文', x: 28, y: 88, width: 724, height: 260, text: '① 尊重当地风俗与宗教信仰，不随意评价、不随意拍摄；\n② 史实准确：传说与史实分清，年代、数字有出处；\n③ 用游客听得懂的话，把专业术语讲成故事。\n\n好讲解的标准：游客听完能复述一句，回去愿意讲给别人听。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'cul-prin', name: '文化传播三原则卡', x: 1040, y: 450, width: 780, height: 370 },
  );

  // 配对面的技巧热点与庆祝检查
  const hsSkill = hotspotNode({
    id: 'cul-hs-skill',
    x: 140,
    y: 842,
    label: '连线技巧',
    tip: '先连最有把握的一组（如苏州园林 ↔ 移步换景），再用排除法处理剩下的选项。',
    color: C.gold,
  });
  const hsHint = hotspotNode({
    id: 'cul-hs-hint',
    x: 404,
    y: 842,
    label: '答错怎么办',
    tip: '答错时不会锁死：可以点「提示」查看三级提示，或点「重做」重新检查一次。',
    color: C.teal,
  });

  const checkToast = t({
    id: 'cul-toast',
    name: '完成检查提示',
    x: 1040,
    y: 842,
    width: 360,
    height: 46,
    text: '先把 5 组文化配对全对，再来庆祝哦！',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 16,
    style: { fontSize: 17, fontWeight: 600, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkBtn = makeBtn({
    id: 'cul-check-btn',
    name: '完成检查按钮',
    label: '完成检查',
    x: 1470,
    y: 842,
    width: 280,
    height: 50,
    tone: 'gold',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 20,
  });
  addPressFeedback(checkBtn);
  interact(checkBtn, 'click', [
    act.branch(
      when('tour_culture_match', 'eq', '1'),
      [
        act.show('cul-spark', 'none'),
        act.audio('tour-asset-success', false),
        act.hide('cul-toast', 'fade'),
      ],
      [
        act.audio('tour-asset-click', false),
        act.show('cul-toast', 'pop'),
        act.wait(1600),
        act.hide('cul-toast', 'fade'),
      ],
    ),
  ]);

  const spark = effect({
    id: 'cul-spark',
    name: '连线通关星光',
    x: 120,
    y: 280,
    width: 1680,
    height: 540,
    kind: 'sparkles',
    colors: [C.gold, C.aqua, C.jade, '#FFFFFF'],
    count: 26,
    speed: 1.1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('cul-deco', 'globe');
  const nav = navRow('cul', '下一站：行程线路设计', 'tour-route', '完成 5 组连线后点「完成检查」；按 R 可重置本页 · 按 F 全屏');
  const footer = pageFooter('cul-footer', 9, '第二章 · 地方文化连线');

  add(
    p, kicker, num, title, lead, cultureMatch, cultureTimer, tipCard, principleCard,
    hsSkill, hsHint, checkToast, checkBtn, spark, deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(cultureMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 620 });
  animate(cultureTimer, 'riseIn', { startMode: 'delay', delay: 380, duration: 540 });
  animate(tipCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(principleCard, 'slideInRight', { startMode: 'delay', delay: 480, duration: 560 });
  animate(hsSkill, 'pop', { startMode: 'delay', delay: 640 });
  animate(hsHint, 'pop', { startMode: 'delay', delay: 680 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 720, duration: 480 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_culture_match', ''),
    act.hide('cul-spark', 'none'),
    act.hide('cul-toast', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一关把“地方文化”与“讲解关键词”配对。请学生依次点击左侧地标、再点右侧关键词：苏州园林对应移步换景的造园艺术；敦煌莫高窟对应壁画彩塑与丝路文明；曲阜三孔对应儒家礼乐与尊师重道；丽江古城对应纳西族东巴文化与水系；平遥古城对应晋商票号与明清街巷。五组全部配对正确后，点击「完成检查」时会亮起星光并播放成功音。右侧倒计时可做 120 秒挑战；旁边的“三原则”提醒我们：尊重风俗、史实准确、讲成故事。',
    goal: '通过连线配对巩固五处地方文化的核心讲解关键词，并明确文化传播的三条原则。',
    points: [
      '苏州园林：移步换景的造园艺术；莫高窟：壁画彩塑与丝路文明。',
      '曲阜三孔：儒家礼乐与尊师重道；丽江：纳西族东巴文化与水系；平遥：晋商票号。',
      '文化传播三原则：尊重风俗、史实准确、讲成故事。',
      '配对应先找最有把握的一组，再用排除法完成其余。',
    ],
    question: '面对宗教场所，导游在讲解与拍摄两方面要注意什么？',
    answer: '讲解时尊重宗教礼仪与禁忌，不随意评价；提醒游客遵守场所规定，不擅自拍摄佛像、僧侣与正在进行的宗教活动，必要时先征得同意。',
    operation: '点击左侧地标再点击右侧关键词完成连线；全部配对正确后点「完成检查」触发星光；点击下方两个圆形热点查看连线技巧；按 R 重置本页，按 F 切换全屏。',
    transition: '文化讲得有味道，行程也要排得合理。下一页用一张线路图来练“动线设计”。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 行程线路设计

function buildRoutePage(): Page {
  const p = page('tour-route', '行程线路设计', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('rte-kicker', '线路设计 · ROUTE PLANNING');
  const num = pageNum('rte-num', 10);
  const title = pageTitle('rte-title', '行程线路：把时间花在刀刃上');
  const lead = pageLead('rte-lead', '左侧是古城环线的线路示意，点击 5 个热点看动线要点；拖动右侧“有效游览时长”滑块，看行程强度建议。');

  // 左：一日游线路图 + 五个热点
  const routeImg = img({
    id: 'rte-image',
    name: '一日游线路示意图',
    x: 120,
    y: 280,
    width: 980,
    height: 470,
    assetId: 'tour-asset-route',
    fit: 'contain',
    radius: 24,
    alt: '一日游古城环线示意图：酒店集合 07:50 → 古城东门 → 博物馆 → 湖畔餐厅 12:10 → 古城车站 16:30，标注古城街区、望山公园、镜湖与建议动线虚线。',
    border: { color: C.rule, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  const hsHotel = hotspotNode({
    id: 'rte-hs-hotel',
    x: 246,
    y: 396,
    label: '酒店集合',
    tip: '07:50 大堂点名、分发胸牌；核对证件、告知当日天气与着装建议，提醒带好雨具。',
    labelPosition: 'left',
    color: C.gold,
    tipWidth: 300,
  });
  const hsGate = hotspotNode({
    id: 'rte-hs-gate',
    x: 486,
    y: 356,
    label: '古城东门',
    tip: '第一站先讲“看点”：城门的年代与形制；约定 09:40 集合返程时间与集合点。',
    labelPosition: 'top',
    color: C.teal,
    tipWidth: 300,
  });
  const hsMuseum = hotspotNode({
    id: 'rte-hs-museum',
    x: 726,
    y: 426,
    label: '博物馆',
    tip: '馆内讲解控制在 60 分钟，提醒游客关闭闪光灯；留 15 分钟自由参观，出口清点人数。',
    labelPosition: 'top',
    color: C.navy,
    tipWidth: 300,
  });
  const hsLunch = hotspotNode({
    id: 'rte-hs-lunch',
    x: 936,
    y: 556,
    label: '湖畔餐厅',
    tip: '提前 20 分钟通知餐厅到店；核对餐标与忌口，提醒用餐时间与下午集合时间。',
    labelPosition: 'top',
    color: C.goldDeep,
    tipWidth: 300,
  });
  const hsStation = hotspotNode({
    id: 'rte-hs-station',
    x: 656,
    y: 636,
    label: '古城车站 · 16:30',
    tip: '高铁提前 60 分钟、普通列车提前 90 分钟抵达；先清点行李件数，再致欢送词。',
    labelPosition: 'bottom',
    color: C.coral,
    tipWidth: 300,
  });

  const routeCaption = t({
    id: 'rte-caption',
    name: '动线原则说明',
    x: 122,
    y: 758,
    width: 980,
    height: 28,
    text: '动线原则：少走回头路 · 先远后近 · 午餐错峰 · 返程留白；点击图上五个热点看站点要点。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右上：行程强度模拟面板（滑块 + 动态建议）
  const hoursSlider = slider({
    id: 'rte-slider',
    name: '全天有效游览时长滑块',
    x: 26,
    y: 66,
    width: 600,
    height: 104,
    label: '全天有效游览时长',
    min: 3,
    max: 12,
    step: 1,
    value: 6,
    unit: '小时',
    decimals: 0,
    showValue: true,
    variableName: 'tour_route_hours',
    syncFromVariable: false,
    trackColor: C.track,
    fillColor: C.navy,
    thumbColor: C.gold,
    textColor: C.navy,
    fontSize: 18,
  });
  const strengthPanel = group(
    [
      shape('roundRect', { id: 'rte-panel-bg', name: '行程强度模拟底板', x: 0, y: 0, width: 660, height: 270, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'rte-panel-icon', name: '行程强度模拟图标', x: 22, y: 16, width: 44, height: 44, icon: 'clock', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E3EEF7' }, radius: 12 }),
      t({ id: 'rte-panel-title', name: '行程强度模拟标题', x: 78, y: 16, width: 330, height: 38, text: '行程强度模拟', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'rte-panel-badge',
        name: '建议强度动态标签',
        x: 420,
        y: 20,
        width: 216,
        height: 34,
        text: "建议强度：{{tour_route_hours <= 4 ? '轻松' : tour_route_hours <= 8 ? '标准' : '紧凑'}}",
        style: { fontSize: 18, fontWeight: 700, color: C.goldDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hoursSlider,
      t({
        id: 'rte-panel-dynamic',
        name: '行程强度动态建议',
        x: 26,
        y: 178,
        width: 610,
        height: 78,
        text: "{{tour_route_hours <= 4 ? '节奏宽松：适合银发团与亲子团，可增加自由活动与休息时间。' : tour_route_hours <= 8 ? '节奏适中：经典一日游的标准强度，每 2 小时安排一次休息或集合清点。' : '节奏偏紧：连续游览超过 8 小时容易疲劳，建议删减 1 个点位或改为两日游。'}}",
        style: { fontSize: 18, fontWeight: 600, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'rte-panel', name: '行程强度模拟面板', x: 1140, y: 280, width: 660, height: 270 },
  );

  // 右下：时间分配进度条
  const rteBar1 = progress({ id: 'rte-bar-1', name: '景点游览时间占比进度条', x: 136, y: 64, width: 380, height: 16, value: 55, orientation: 'horizontal', trackColor: C.track, fillColor: C.navy, fillColor2: C.tealLight, radius: 8, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const rteBar2 = progress({ id: 'rte-bar-2', name: '交通周转时间占比进度条', x: 136, y: 106, width: 380, height: 16, value: 20, orientation: 'horizontal', trackColor: C.track, fillColor: C.teal, fillColor2: C.aqua, radius: 8, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const rteBar3 = progress({ id: 'rte-bar-3', name: '用餐休息时间占比进度条', x: 136, y: 148, width: 380, height: 16, value: 25, orientation: 'horizontal', trackColor: C.track, fillColor: C.gold, fillColor2: C.goldLight, radius: 8, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' });
  const allocationPanel = group(
    [
      shape('roundRect', { id: 'rte-alloc-bg', name: '时间分配底板', x: 0, y: 0, width: 660, height: 170, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'rte-alloc-title', name: '时间分配标题', x: 24, y: 12, width: 600, height: 32, text: '行程时间分配（示例 · 按 6 小时估算）', style: { fontSize: 20, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'rte-alloc-l1', name: '景点游览标签', x: 24, y: 58, width: 104, height: 26, text: '景点游览', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rteBar1,
      t({ id: 'rte-alloc-p1', name: '景点游览占比', x: 528, y: 58, width: 96, height: 26, text: '55%', style: { fontSize: 16, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'rte-alloc-l2', name: '交通周转标签', x: 24, y: 100, width: 104, height: 26, text: '交通周转', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rteBar2,
      t({ id: 'rte-alloc-p2', name: '交通周转占比', x: 528, y: 100, width: 96, height: 26, text: '20%', style: { fontSize: 16, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'rte-alloc-l3', name: '用餐休息标签', x: 24, y: 142, width: 104, height: 26, text: '用餐休息', style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rteBar3,
      t({ id: 'rte-alloc-p3', name: '用餐休息占比', x: 528, y: 142, width: 96, height: 26, text: '25%', style: { fontSize: 16, fontWeight: 700, color: C.navy, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'rte-alloc', name: '行程时间分配卡', x: 1140, y: 570, width: 660, height: 170 },
  );

  const deco = decoIcon('rte-deco', 'calendar');
  const nav = navRow('rte', '进入下一章：服务规范', 'tour-ch3', '点击图上热点、拖动时长滑块；按 F 全屏 · 按 1 进入第三章');
  const footer = pageFooter('rte-footer', 10, '第二章 · 行程线路设计');

  add(
    p, kicker, num, title, lead, routeImg, hsHotel, hsGate, hsMuseum, hsLunch, hsStation, routeCaption,
    strengthPanel, allocationPanel, deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(routeImg, 'zoomIn', { startMode: 'delay', delay: 260, duration: 600 });
  animate(hsHotel, 'pop', { startMode: 'delay', delay: 420 });
  animate(hsGate, 'pop', { startMode: 'delay', delay: 460 });
  animate(hsMuseum, 'pop', { startMode: 'delay', delay: 500 });
  animate(hsLunch, 'pop', { startMode: 'delay', delay: 540 });
  animate(hsStation, 'pop', { startMode: 'delay', delay: 580 });
  animate(routeCaption, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(strengthPanel, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(allocationPanel, 'slideInRight', { startMode: 'delay', delay: 420, duration: 600 });
  animate(rteBar1, 'barFill', { startMode: 'delay', delay: 640, duration: 760 });
  animate(rteBar2, 'barFill', { startMode: 'delay', delay: 680, duration: 760 });
  animate(rteBar3, 'barFill', { startMode: 'delay', delay: 720, duration: 760 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_route_hours', '6')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-ch3')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '设计线路的核心是“把时间花在刀刃上”。先带学生看左侧线路图：07:50 酒店集合、08:30 古城东门、10:00 博物馆、12:10 湖畔餐厅、16:30 古城车站，请学生依次点击五个热点，读出每个站点的动线要点——比如博物馆要控制 60 分钟、留 15 分钟自由参观，餐厅要提前 20 分钟通知，车站要提前 60–90 分钟到。接着拖动右侧滑块改变“全天有效游览时长”：4 小时以内轻松、5–8 小时标准、超过 8 小时偏紧，易疲劳。最后看下方时间分配：景点游览 55%、交通 20%、用餐休息 25%（示例）。',
    goal: '学会把景点、交通、用餐与休息合理分配到一天的行程中，理解“动线原则”与强度分级。',
    points: [
      '动线原则：少走回头路、先远后近、午餐错峰、返程留白。',
      '五个站点各有动线要点：集合点名、看点先行、馆内控时、餐前确认、提前到站。',
      '有效游览时长 5–8 小时为标准强度，超过 8 小时应删点或改两日游。',
      '时间分配参考：景点游览 55%、交通周转 20%、用餐休息 25%（示例）。',
    ],
    question: '如果游客平均年龄 68 岁，这条一日游线路你会怎么改？',
    answer: '把有效游览时长压到 4 小时左右，删去步行较多的望山公园，博物馆与湖畔餐厅之间增加休息；保留午休与如厕点，返程时间提前，并安排车辆在最近出口等候。',
    operation: '点击图上五个圆形热点查看站点动线要点；拖动“全天有效游览时长”滑块观察强度建议与标签变化；按 1 进入第三章，按 F 切换全屏。',
    transition: '线路排好了，接下来进入第三章“服务规范”——吃住行游购娱，每一项都有标准。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 游客类型与需求

function buildNeedsPage(): Page {
  const p = page('tour-needs', '游客类型与需求', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('nds-kicker', '互动练习 · GUEST NEEDS');
  const num = pageNum('nds-num', 12);
  const title = pageTitle('nds-title', '游客类型配对：读懂团里的每一个人');
  const lead = pageLead('nds-lead', '把四类常见团队与最需要提前准备的服务要点配对（本题为练习，不计分）；配对后再翻卡看提醒。');

  // 左：四组连线配对（练习，不计分）
  const needsMatch = matching({
    id: 'nds-match',
    name: '游客类型与需求连线配对',
    x: 120,
    y: 280,
    width: 860,
    height: 520,
    prompt: '连线配对：游客类型 ↔ 服务要点',
    leftTitle: '团队类型',
    rightTitle: '服务要点',
    pairs: [
      { id: 'nds-pair-1', left: '银发团', right: '放慢节奏、防滑防摔、提醒按时服药' },
      { id: 'nds-pair-2', left: '亲子团', right: '儿童餐与推车、互动游戏、视线不离开孩子' },
      { id: 'nds-pair-3', left: '研学团', right: '考勤与纪律、任务单、讲解贴合课程目标' },
      { id: 'nds-pair-4', left: '商务团', right: '时间精准、接待规格、尊重商务隐私' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'tour_needs_match',
    explanation: '银发团节奏放慢、防滑防摔、提醒服药；亲子团备儿童餐与推车、安排互动游戏；研学团重考勤纪律与任务单；商务团重时间精准与隐私。',
    correctText: '四类游客配对全对！',
    wrongText: '有配对不正确，再读一遍服务要点。',
    style: {
      promptColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.goldPale,
      correctColor: C.jade,
      wrongColor: C.coral,
      accent: C.teal,
      fontSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右：四张类型翻牌
  const guestTypes = [
    { key: 'senior', title: '银发团', back: '行程慢半拍、餐食清淡软烂；\n常备药清单与家属联系方式。' },
    { key: 'family', title: '亲子团', back: '备儿童餐与推车、安排小游戏；\n集合点名多一次，视线不离开。' },
    { key: 'study', title: '研学团', back: '出发讲纪律、途中发任务单；\n每站清点人数并核对分组。' },
    { key: 'business', title: '商务团', back: '守时第一、信息保密；\n预留安静空间与网络保障。' },
  ];
  const guestFlips = guestTypes.map((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const card = flip({
      id: `nds-flip-${item.key}`,
      name: `游客类型翻牌 · ${item.title}`,
      x: 1040 + col * 390,
      y: 280 + row * 188,
      width: 370,
      height: 176,
      radius: 20,
      titleSize: 24,
      bodySize: 14,
      hint: '',
      front: { title: item.title, body: '点击翻面看服务提醒', background: C.navy, color: C.onDark, accent: C.gold },
      back: { title: `${item.title} · 服务提醒`, body: item.back, background: C.card, color: C.ink, accent: C.teal },
    });
    interact(card, 'click', [act.audio('tour-asset-click', false)]);
    return card;
  });

  // 右下：带团提示卡
  const tipCard = group(
    [
      shape('roundRect', { id: 'nds-tip-bg', name: '带团提示底板', x: 0, y: 0, width: 760, height: 230, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'nds-tip-icon', name: '带团提示图标', x: 22, y: 20, width: 46, height: 46, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FDE9B8' }, radius: 12 }),
      t({ id: 'nds-tip-title', name: '带团提示标题', x: 80, y: 22, width: 640, height: 40, text: '带团提示：一视同仁，照顾差异', style: { fontSize: 24, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'nds-tip-body', name: '带团提示正文', x: 24, y: 82, width: 712, height: 130, text: '服务要照顾差异，但不能区别对待：对老人多一分耐心，对孩子多一分提醒，对其他游客同样保持尊重与热情。团队里每一位游客，都值得被看见。', style: { fontSize: 20, fontWeight: 400, color: '#5B4423', lineHeight: 1.8, wrap: true } }),
    ],
    { id: 'nds-tip', name: '带团提示卡', x: 1040, y: 660, width: 760, height: 230 },
  );

  // 左下：两个热点
  const hsJoin = hotspotNode({
    id: 'nds-hs-join',
    x: 140,
    y: 838,
    label: '散客拼团',
    tip: '散客拼团成员互不相识：提前建群、反复确认集合时间地点、点名时记住座位，最快建立安全感。',
    color: C.gold,
  });
  const hsPhoto = hotspotNode({
    id: 'nds-hs-photo',
    x: 404,
    y: 838,
    label: '摄影团',
    tip: '摄影团要留足光线最好的时段，提前踩点机位；提醒三脚架远离栈道与悬崖边缘。',
    color: C.teal,
  });

  const deco = decoIcon('nds-deco', 'users');
  const nav = navRow('nds', '下一站：吃住行游购娱', 'tour-service', '本题为练习不计分；翻转卡片与点击热点了解更多类型特点 · 按 F 全屏');
  const footer = pageFooter('nds-footer', 12, '第三章 · 游客类型与需求');

  add(p, kicker, num, title, lead, needsMatch, ...guestFlips, tipCard, hsJoin, hsPhoto, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(needsMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 620 });
  guestFlips.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 320 + i * 60, duration: 520 }));
  animate(tipCard, 'slideInRight', { startMode: 'delay', delay: 560, duration: 560 });
  animate(hsJoin, 'pop', { startMode: 'delay', delay: 640 });
  animate(hsPhoto, 'pop', { startMode: 'delay', delay: 680 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_needs_match', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-service')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '一个团里往往不止一种人。请学生完成左侧连线：银发团对应“放慢节奏、防滑防摔、提醒按时服药”；亲子团对应“儿童餐与推车、互动游戏、视线不离开孩子”；研学团对应“考勤与纪律、任务单、讲解贴合课程目标”；商务团对应“时间精准、接待规格、尊重商务隐私”。本题是练习不计分，答完可以点“重做”再练。接着翻开右侧四张类型卡，读一读具体提醒；再点击“散客拼团”“摄影团”两个热点，补充两类特殊团队的服务要点。提醒：照顾差异，但不能区别对待。',
    goal: '能根据团队类型预判服务需求，提前做好差异化准备。',
    points: [
      '银发团：节奏放慢、防滑防摔、餐食清淡，常备药与家属联系方式。',
      '亲子团：儿童餐与推车、互动游戏，集合点名多一次、视线不离开孩子。',
      '研学团：考勤与纪律、任务单，讲解贴合课程目标。',
      '商务团：时间精准、接待规格、尊重商务隐私。',
      '散客拼团与摄影团各有侧重：前者重建群、重确认；后者留时段、踩机位。',
    ],
    question: '同一辆车上既有老人也有孩子，集合时间怎么定更合理？',
    answer: '按最慢的群体定集合时间，并预留 10 分钟缓冲；把集合点设在有座位、有遮挡、靠近洗手间的位置，并在群里与口头同时通知。',
    operation: '点击左侧类型再点击右侧要点完成配对并检查（练习不计分）；点击四张类型翻牌查看提醒；点击左下两个圆形热点；按 F 切换全屏。',
    transition: '了解了游客，再看“吃住行游购娱”六个环节的服务标准。下一页用标签页和对照表一次看全。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 吃住行游购娱

function buildServicePage(): Page {
  const p = page('tour-service', '吃住行游购娱', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('srv-kicker', '服务规范 · SIX ASPECTS');
  const num = pageNum('srv-num', 13);
  const title = pageTitle('srv-title', '吃住行游购娱：六个环节的服务标准');
  const lead = pageLead('srv-lead', '点击左侧四个标签页切换服务要点；右侧对照常见风险表、三条红线与“服务承诺”翻牌。');

  // 左上：四标签页（覆盖吃住行游购娱）
  const serviceTabs = tabs({
    id: 'srv-tabs',
    name: '吃住行游购娱服务规范标签页',
    x: 120,
    y: 280,
    width: 900,
    height: 500,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'srv-tab-food',
        label: '餐饮住宿',
        title: '① 餐饮住宿：提前确认，现场盯住',
        body: '餐饮：提前一天确认餐标、人数、忌口与用餐时间，到店前 20 分钟通知；留意上菜速度与卫生。\n住宿：核对房型、名单与房卡，告知叫醒时间、安全出口与 Wi-Fi；查房确认热水空调。\n常见问题：等位久、菜品不合口、房型不符。',
        icon: 'home',
      },
      {
        id: 'srv-tab-traffic',
        label: '交通出行',
        title: '② 交通出行：车况资质，安全带第一',
        body: '出车前核验车辆营运证、保险与司机资质，拒绝无资质车辆；\n提醒全程系好安全带，不催促司机超速赶点；\n提前 10 分钟到达集合点，上下车清点人数。\n常见问题：黑车、超速、停车点太远。',
        icon: 'send',
      },
      {
        id: 'srv-tab-shop',
        label: '游览购物',
        title: '③ 游览购物：明码标价，自愿消费',
        body: '游览：动线有序、按时集合，危险区域明确劝阻；\n购物：说明店铺资质与价格，强调自愿消费，严禁强迫或变相强迫；\n提醒索要发票，不参与回扣。\n常见问题：强制消费、以次充好、擅自加点。',
        icon: 'briefcase',
      },
      {
        id: 'srv-tab-free',
        label: '娱乐自由',
        title: '④ 娱乐自由：自费透明，安全告知',
        body: '自费项目：提前告知内容、价格与风险，由游客自主选择；\n自由活动：讲清集合时间地点与紧急联系方式；\n夜间活动提醒结伴而行，不前往未开放区域。\n常见问题：自费项目货不对板、自由活动走失。',
        icon: 'music',
      },
    ],
    style: {
      accent: C.teal,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E6F1F8',
      activeTabColor: C.navy,
      tabColor: '#4E7288',
      titleColor: C.navy,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 左下：三条红线
  const redLine = group(
    [
      shape('roundRect', { id: 'srv-red-bg', name: '三条红线底板', x: 0, y: 0, width: 900, height: 92, radius: 22, fill: { type: 'solid', color: C.coralSoft }, stroke: { color: C.coralLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'srv-red-icon', name: '三条红线图标', x: 22, y: 22, width: 46, height: 46, icon: 'warning', color: C.coral, strokeWidth: 2.2 }),
      t({ id: 'srv-red-text', name: '三条红线正文', x: 82, y: 14, width: 800, height: 64, text: '三条红线：不擅自变更行程 · 不强迫或变相强迫购物 · 不索要小费与回扣。\n违规将被记分、罚款，情节严重的吊销导游证。', style: { fontSize: 19, fontWeight: 600, color: C.coralDeep, lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { id: 'srv-redline', name: '三条红线提示条', x: 120, y: 800, width: 900, height: 92 },
  );

  // 右上：服务标准对照表
  const serviceTable = table({
    id: 'srv-table',
    name: '吃住行游购娱服务标准对照表',
    x: 1060,
    y: 280,
    width: 740,
    height: 330,
    columns: ['环节', '服务标准', '常见风险'],
    rows: [
      ['餐饮', '确认餐标、忌口与时间，关注卫生', '等位久、菜品不合口'],
      ['住宿', '核对房型、房卡、叫醒与安全出口', '房型不符、设施故障'],
      ['交通', '核验车况与资质，系好安全带', '无资质车辆、超速'],
      ['购物', '明码标价、自愿消费、开具发票', '强制消费、以次充好'],
      ['游览', '动线合理、安全提示、按时集合', '走失、拥挤、意外受伤'],
    ],
    columnWeights: [0.8, 1.75, 1.4],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F7FC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#12354C',
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 12,
      rowHeight: 46,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  // 右下：购物红线翻牌
  const shopFlip = flip({
    id: 'srv-flip',
    name: '购物推荐翻牌',
    x: 1060,
    y: 630,
    width: 360,
    height: 262,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: {
      title: '游客要买“特产”？先记住这句话',
      body: '推荐不等于指定——\n点击翻面看正确做法。',
      background: C.navy,
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '推荐不等于指定',
      body: '说明店铺资质与价格，让游客自主选择；不参与返点，不强迫消费，提醒索要发票并留好凭证。',
      background: C.goldSoft,
      color: C.ink,
      accent: C.goldDeep,
    },
  });
  interact(shopFlip, 'click', [act.audio('tour-asset-click', false)]);

  // 右下：服务承诺卡
  const promiseCard = group(
    [
      shape('roundRect', { id: 'srv-promise-bg', name: '服务承诺底板', x: 0, y: 0, width: 360, height: 262, radius: 22, fill: { type: 'solid', color: C.jadeSoft }, stroke: { color: C.jadeLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'srv-promise-icon', name: '服务承诺图标', x: 20, y: 18, width: 44, height: 44, icon: 'shield', color: C.jadeDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFFFFF' }, radius: 12 }),
      t({ id: 'srv-promise-title', name: '服务承诺标题', x: 76, y: 20, width: 260, height: 38, text: '导游服务承诺', style: { fontSize: 23, fontWeight: 700, color: C.jadeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'srv-promise-body', name: '服务承诺正文', x: 24, y: 78, width: 312, height: 164, text: '主动问候 · 有问必答\n遇事不推 · 离团告知\n不擅自变更 · 不强迫消费\n贵重提醒 · 安全第一', style: { fontSize: 18, fontWeight: 600, color: '#1C4A3A', lineHeight: 2.0, wrap: true } }),
    ],
    { id: 'srv-promise', name: '导游服务承诺卡', x: 1440, y: 630, width: 360, height: 262 },
  );
  animate(promiseCard, 'pop', { trigger: 'click', duration: 420 });
  animate(promiseCard, 'hoverLift');
  interact(promiseCard, 'click', [act.audio('tour-asset-click', false)]);

  const deco = decoIcon('srv-deco', 'briefcase');
  const nav = navRow('srv', '下一站：文明旅游找错', 'tour-finderr', '切换标签阅读六环节服务标准；按 F 全屏 · 按 1 进入下一关');
  const footer = pageFooter('srv-footer', 13, '第三章 · 吃住行游购娱');

  add(p, kicker, num, title, lead, serviceTabs, redLine, serviceTable, shopFlip, promiseCard, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(serviceTabs, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(serviceTable, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(redLine, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(shopFlip, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(promiseCard, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-finderr')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '“吃住行游购娱”六个字，就是导游的服务清单。请学生依次点击左侧四个标签页：餐饮住宿要提前一天确认餐标、忌口与时间，到店前 20 分钟再通知，入住核对房型与叫醒；交通出行先核验车辆与司机资质，全程系好安全带，不催司机超速；游览购物强调明码标价、自愿消费，严禁强迫或变相强迫；娱乐自由要把自费项目讲透明，自由活动讲清集合时间地点。右侧表格列出六个环节的“服务标准”与“常见风险”，请学生指出最易发生纠纷的一行。最后齐读三条红线。',
    goal: '熟悉吃住行游购娱六个环节的服务标准与常见风险，牢记三条执业红线。',
    points: [
      '餐饮住宿：提前确认餐标、忌口、房型与叫醒，到店前 20 分钟通知。',
      '交通出行：核验车辆营运证与司机资质，安全带第一，不催超速。',
      '游览购物：动线有序、明码标价、自愿消费、开具发票。',
      '娱乐自由：自费项目透明告知，自由活动讲清集合与联系方式。',
      '三条红线：不擅自变更行程、不强迫或变相强迫购物、不索要小费与回扣。',
    ],
    question: '游客说“来都来了，带我们去个能买东西的地方吧”，导游应该怎么做？',
    answer: '可以推荐正规、明码标价的商户并说明价格与发票；是否购买由游客自主决定，导游不参与返点、不强迫消费，也不得擅自增加购物点或压缩游览时间。',
    operation: '点击左侧四个标签页切换阅读；点击右侧翻牌与「服务承诺」卡查看提醒；按 F 切换全屏。',
    transition: '服务标准记住了，下一页用“找错挑战”检验你的文明旅游眼力。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 文明旅游找错挑战

function buildFindErrPage(): Page {
  const p = page('tour-finderr', '文明旅游找错', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('fer-kicker', '玩法闯关 · CIVILIZED TRAVEL');
  const num = pageNum('fer-num', 14);
  const title = pageTitle('fer-title', '文明旅游找错：找出 3 个不该做的行为');
  const lead = pageLead('fer-lead', '6 张行为卡里藏着 3 个不文明或违规的做法；点击你认为“不该做”的卡片，找对计数 +1，找错会摇晃提醒。');

  const behaviors = [
    { key: 'carve', text: '在古建筑立柱上刻下“到此一游”', iconName: 'edit', wrong: true, found: '✗ 已找到：古建筑立柱刻字' },
    { key: 'queue', text: '排队时从旁侧插队加塞', iconName: 'users', wrong: true, found: '✗ 已找到：排队插队加塞' },
    { key: 'temple', text: '在寺庙大殿内赤膊、大声喧哗拍照', iconName: 'image', wrong: true, found: '✗ 已找到：殿内赤膊喧哗拍照' },
    { key: 'trash', text: '把垃圾带下山并投入分类垃圾桶', iconName: 'leaf', wrong: false, found: '' },
    { key: 'museum', text: '参观博物馆时关闭闪光灯、轻声交流', iconName: 'eye', wrong: false, found: '' },
    { key: 'custom', text: '尊重当地风俗，不随意拍摄他人', iconName: 'heart', wrong: false, found: '' },
  ];

  const cardNodes: GroupNode[] = [];
  const wrongCards: GroupNode[] = [];
  const foundChips: TextNode[] = [];
  behaviors.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 120 + col * 570;
    const y = 286 + row * 168;
    const card = group(
      [
        shape('roundRect', { id: `fer-card-${item.key}-bg`, name: `${item.text}底板`, x: 0, y: 0, width: 540, height: 150, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        icon({ id: `fer-card-${item.key}-icon`, name: `${item.text}图标`, x: 22, y: 46, width: 56, height: 56, icon: item.iconName, color: C.navy, strokeWidth: 2, background: { type: 'solid', color: '#E3EEF7' }, radius: 16 }),
        t({ id: `fer-card-${item.key}-text`, name: `行为描述 · ${item.text}`, x: 98, y: 20, width: 418, height: 110, text: item.text, style: { fontSize: 22, fontWeight: 600, color: C.ink, lineHeight: 1.55, wrap: true, valign: 'middle' } }),
      ],
      { id: `fer-card-${item.key}`, name: `行为卡 · ${item.text}`, x, y, width: 540, height: 150 },
    );
    animate(card, 'hoverLift');
    cardNodes.push(card);
    if (item.wrong) {
      wrongCards.push(card);
      const chip = t({
        id: `fer-found-${item.key}`,
        name: `找错结果条 · ${item.text}`,
        x,
        y,
        width: 540,
        height: 150,
        text: item.found,
        visible: false,
        background: { type: 'solid', color: C.coralSoft },
        radius: 24,
        style: { fontSize: 24, fontWeight: 700, color: C.coralDeep, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.4 },
      });
      foundChips.push(chip);
      animate(card, 'pop', { trigger: 'click', duration: 400 });
      interact(card, 'click', [
        act.audio('tour-asset-click', false),
        act.hide(card.id, 'pop'),
        act.show(chip.id, 'pop'),
        act.addVar('tour_finderr', '1'),
        act.branch(when('tour_finderr', 'gte', '3'), [
          act.show('fer-win', 'pop'),
          act.show('fer-confetti', 'none'),
          act.audio('tour-asset-success', false),
        ], []),
      ]);
    } else {
      animate(card, 'shake', { trigger: 'click' });
      interact(card, 'click', [
        act.audio('tour-asset-chime', false),
        act.show('fer-toast', 'pop'),
        act.wait(1300),
        act.hide('fer-toast', 'fade'),
      ]);
    }
  });

  // 右：进度面板
  const panel = group(
    [
      shape('roundRect', { id: 'fer-panel-bg', name: '找错进度底板', x: 0, y: 0, width: 560, height: 486, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fer-panel-icon', name: '找错进度图标', x: 24, y: 22, width: 52, height: 52, icon: 'search', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E3EEF7' }, radius: 14 }),
      t({ id: 'fer-panel-title', name: '找错进度标题', x: 90, y: 24, width: 440, height: 44, text: '找错进度', style: { fontSize: 26, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fer-count', name: '找错动态计数', x: 28, y: 96, width: 504, height: 64, text: '已找到 {{tour_finderr}} / 3 个不当行为', style: { fontSize: 38, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'fer-guide',
        name: '找错动态引导',
        x: 28,
        y: 170,
        width: 504,
        height: 64,
        text: "{{tour_finderr == '0' ? '点击你认为“不该做”的行为卡片' : tour_finderr == '1' ? '找到 1 个，还差 2 个，继续找' : tour_finderr == '2' ? '只差最后 1 个了！' : '3 个不当行为全部找到，通关成功！'}}",
        style: { fontSize: 21, fontWeight: 600, color: C.teal, lineHeight: 1.55, wrap: true },
      }),
      t({ id: 'fer-standard', name: '判断标准正文', x: 28, y: 252, width: 504, height: 212, text: '判断标准 · 文明旅游公约\n① 爱护文物古迹，不乱刻乱画；\n② 遵守公共秩序，排队礼让、不大声喧哗；\n③ 尊重风俗与宗教信仰，不随意拍摄；\n④ 保护生态环境，不乱扔垃圾、不投喂动物。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.9, wrap: true } }),
    ],
    { id: 'fer-panel', name: '找错进度面板', x: 1280, y: 286, width: 560, height: 486 },
  );

  const toast = t({
    id: 'fer-toast',
    name: '找错提醒条',
    x: 400,
    y: 790,
    width: 720,
    height: 50,
    text: '这种行为值得点赞，不是要找的错误哦！',
    visible: false,
    background: { type: 'solid', color: C.goldSoft },
    radius: 16,
    style: { fontSize: 20, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const resetBtn = makeBtn({
    id: 'fer-reset',
    name: '重新找错按钮',
    label: '重新找错',
    x: 1280,
    y: 800,
    width: 190,
    height: 50,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });

  const winBanner = hiddenBanner({
    id: 'fer-win',
    name: '找错通关横幅',
    x: 340,
    y: 500,
    width: 760,
    height: 140,
    iconName: 'trophy',
    accent: '#0B6B4A',
    bg: C.jadeSoft,
    stroke: '#34D399',
    title: '3 个不当行为全部找到！',
    body: '刻字、插队、殿内赤膊喧哗都属于不文明行为；文明旅游，从排队、轻声、护文物做起。',
    titleColor: '#0B5E40',
    bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'fer-confetti',
    name: '找错通关彩带',
    x: 120,
    y: 260,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetFindErr = (cardEffect: 'pop' | 'none', bannerEffect: 'fade' | 'none'): Action[] => [
    act.setVar('tour_finderr', '0'),
    act.hide('fer-win', bannerEffect),
    act.hide('fer-confetti', 'none'),
    act.hide('fer-toast', 'none'),
    ...wrongCards.map((card) => act.show(card.id, cardEffect)),
    ...foundChips.map((chip) => act.hide(chip.id, 'none')),
  ];
  interact(resetBtn, 'click', [act.audio('tour-asset-click', false), ...resetFindErr('pop', 'fade')]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const deco = decoIcon('fer-deco', 'leaf');
  const nav = navRow('fer', '下一站：导游术语记忆翻牌', 'tour-memory', '找对即隐藏卡片并计数，找错会摇晃并弹出提示；按 R 重新开始 · 按 F 全屏');
  const footer = pageFooter('fer-footer', 14, '第三章 · 文明旅游找错挑战');

  add(
    p, kicker, num, title, lead, ...cardNodes, ...foundChips, panel, resetBtn, toast, winBanner, confetti,
    deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  cardNodes.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 50, duration: 520 }));
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', resetFindErr('none', 'none'));
  interact(p, 'keyDown', [act.audio('tour-asset-click', false), ...resetFindErr('pop', 'fade')], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一关考“文明旅游”。6 张行为卡里藏着 3 个不该做的行为：在古建筑立柱上刻字、排队时插队加塞、在寺庙大殿内赤膊并大声喧哗拍照。请学生点击自己判断为“不该做”的卡片：找对了卡片会消失、变成“已找到”结果条，右侧“已找到 x / 3”同步加 1；找错了（比如点到“把垃圾带下山”“关闭闪光灯”）卡片会摇晃，并弹出提示“这种行为值得点赞”。3 个全部找到，会弹出通关横幅并撒下彩带。可追问：为什么“不随意拍摄他人”也算文明？因为尊重隐私同样是文明的一部分。',
    goal: '通过错误识别游戏，明确文明旅游的四条判断标准，能指出常见不文明行为。',
    points: [
      '不爱护文物：古建筑刻字属于违法违规行为。',
      '不遵守秩序：插队加塞、大声喧哗影响他人。',
      '不尊重风俗与宗教：殿内赤膊、随意拍照。',
      '判断标准四条：护文物、守秩序、尊风俗、保生态。',
    ],
    question: '团队里有人想在古建筑上刻字留念，导游当场应该怎么劝阻？',
    answer: '立即友善制止并说明这是违法行为、可能面临处罚；建议用拍照、盖章打卡等替代方式留念；必要时联系景区工作人员，并在后续讲解中提醒全团文明旅游。',
    operation: '点击 6 张行为卡中你认为“不该做”的 3 张，正确会变为“已找到”并计数；点错会摇晃并弹出提示；点「重新找错」或按 R 重开本关；按 F 切换全屏。',
    transition: '找错找得准，说明文明旅游记在心。下一页把六个导游术语翻个面，考考记忆力。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 导游术语记忆翻牌

function buildMemoryPage(): Page {
  const p = page('tour-memory', '导游术语翻牌', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('mem-kicker', '景点翻牌 · GUIDE RECALL');
  const num = pageNum('mem-num', 15);
  const title = pageTitle('mem-title', '导游术语翻牌：六个词，翻开就记住');
  const lead = pageLead('mem-lead', '先读正面的提示，想好答案再点击卡片翻面核对；每翻开一张，右侧“已翻 x / 6 张”加 1，全部翻完即通关。');

  const terms = [
    { key: 'dipei', title: '地陪', prompt: '想一想：他和“全陪”谁管当地接待？', back: '由接待社委派，在旅游目的地为团队提供当地导游服务，负责当地接送、讲解与食宿安排。', bg: C.navy },
    { key: 'quanpei', title: '全陪', prompt: '想一想：谁代表组团社全程跟随？', back: '由组团社委派，全程陪同旅游团队，协调各站接待工作并对全程服务质量负责。', bg: C.navySoft },
    { key: 'lingdui', title: '领队', prompt: '想一想：出境游团队里，谁负责境外联络？', back: '由出境游组团社委派，全程带队出境，负责境外联络、团队管理与突发事件协调。', bg: C.teal },
    { key: 'fangcha', title: '单房差', prompt: '想一想：单人住一间房，房费怎么算？', back: '团队中因单人入住一间房，按合同约定需要补交的房费差额。', bg: C.navyCard },
    { key: 'force', title: '不可抗力', prompt: '想一想：地震、台风这类情况叫什么？', back: '不能预见、不能避免且不能克服的客观情况，如地震、台风、疫情管控等。', bg: C.navy },
    { key: 'dijie', title: '地接社', prompt: '想一想：目的地负责接待你的旅行社是谁？', back: '受组团社委托，在旅游目的地负责接待旅游团队、安排当地服务的旅行社。', bg: C.teal },
  ];

  const flips: SceneNode[] = [];
  const badges: TextNode[] = [];
  const flags: string[] = [];
  terms.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 120 + col * 440;
    const y = 284 + row * 310;
    const flag = `tour_mem${i + 1}`;
    flags.push(flag);
    const card = flip({
      id: `mem-flip-${item.key}`,
      name: `术语翻牌 · ${item.title}`,
      x,
      y,
      width: 420,
      height: 290,
      radius: 22,
      titleSize: 32,
      bodySize: 18,
      hint: '点击翻面',
      front: { title: item.title, body: `${item.prompt}\n点击翻面核对释义。`, background: item.bg, color: C.onDark, accent: C.gold },
      back: { title: `${item.title} · 释义`, body: item.back, background: C.card, color: C.ink, accent: C.teal },
    });
    const badge = t({
      id: `mem-badge-${i + 1}`,
      name: `已翻标记 · ${item.title}`,
      x: x + 286,
      y: y + 14,
      width: 120,
      height: 32,
      text: '✓ 已翻开',
      visible: false,
      background: { type: 'solid', color: C.jadeSoft },
      radius: 16,
      style: { fontSize: 15, fontWeight: 700, color: C.jadeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    });
    badges.push(badge);
    flips.push(card, badge);
    interact(card, 'click', [
      act.branch(
        when(flag, 'eq', '0'),
        [
          act.setVar(flag, '1'),
          act.addVar('tour_memory', '1'),
          act.show(badge.id, 'pop'),
          act.audio('tour-asset-click', false),
          act.branch(when('tour_memory', 'gte', '6'), [
            act.show('mem-win', 'pop'),
            act.show('mem-confetti', 'none'),
            act.audio('tour-asset-success', false),
          ], []),
        ],
        [act.audio('tour-asset-click', false)],
      ),
    ]);
  });

  // 右：进度面板
  const resetBtn = makeBtn({
    id: 'mem-reset',
    name: '全部翻回按钮',
    label: '全部翻回',
    x: 24,
    y: 512,
    width: 292,
    height: 48,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  interact(resetBtn, 'click', [act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const panel = group(
    [
      shape('roundRect', { id: 'mem-panel-bg', name: '翻牌进度底板', x: 0, y: 0, width: 340, height: 600, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'mem-panel-icon', name: '翻牌进度图标', x: 22, y: 20, width: 46, height: 46, icon: 'layers', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E3EEF7' }, radius: 12 }),
      t({ id: 'mem-panel-title', name: '翻牌进度标题', x: 80, y: 22, width: 240, height: 40, text: '翻牌进度', style: { fontSize: 23, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'mem-count', name: '已翻数量动态计数', x: 24, y: 88, width: 292, height: 60, text: '已翻 {{tour_memory}} / 6 张', style: { fontSize: 34, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'mem-guide',
        name: '翻牌动态引导',
        x: 24,
        y: 164,
        width: 292,
        height: 100,
        text: "{{tour_memory == '0' ? '点击卡片翻面，核对术语释义' : tour_memory == '6' ? '六张全部翻开，术语都记住了！' : '继续翻牌，先想一想再看背面'}}",
        style: { fontSize: 19, fontWeight: 600, color: C.teal, lineHeight: 1.6, wrap: true },
      }),
      t({ id: 'mem-tip', name: '术语记忆口诀', x: 24, y: 286, width: 292, height: 210, text: '记忆口诀：\n地陪管当地，全陪跟到底，\n领队带出境，地接做接待；\n单房差补差价，\n不可抗力看天意。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.85, wrap: true } }),
      resetBtn,
    ],
    { id: 'mem-panel', name: '翻牌进度面板', x: 1460, y: 284, width: 340, height: 600 },
  );

  const winBanner = hiddenBanner({
    id: 'mem-win',
    name: '翻牌通关横幅',
    x: 520,
    y: 460,
    width: 760,
    height: 140,
    iconName: 'trophy',
    accent: '#0B6B4A',
    bg: C.jadeSoft,
    stroke: '#34D399',
    title: '六张术语全部翻开！',
    body: '地陪、全陪、领队、单房差、不可抗力、地接社——带团沟通的专业词汇都记住了。',
    titleColor: '#0B5E40',
    bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'mem-confetti',
    name: '翻牌通关彩带',
    x: 120,
    y: 260,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, '#FFFFFF', '#8FD6F0'],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('mem-deco', 'book');
  const nav = navRow('mem', '进入下一章：安全与应急', 'tour-ch4', '点击翻面并观察“已翻 x / 6 张”；点「全部翻回」或按 R 重置 · 按 F 全屏');
  const footer = pageFooter('mem-footer', 15, '第三章 · 导游术语记忆翻牌');

  add(p, kicker, num, title, lead, ...flips, panel, winBanner, confetti, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  flips.forEach((node, i) => {
    if (node.type === 'flipCard') {
      animate(node, 'riseIn', { startMode: 'delay', delay: 260 + i * 45, duration: 520 });
    }
  });
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(deco, 'float', { startMode: 'delay', delay: 320, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_memory', '0'),
    ...flags.map((flag) => act.setVar(flag, '0')),
    act.hide('mem-win', 'none'),
    act.hide('mem-confetti', 'none'),
    ...badges.map((badge) => act.hide(badge.id, 'none')),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-ch4')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '这一页把六个最常用的导游术语做成翻牌。请学生先读正面提示再翻面核对：地陪由接待社委派、负责当地接待；全陪由组团社委派、全程跟随；领队由出境游组团社委派、负责境外联络；单房差是单人入住一间房补交的房费差额；不可抗力指不能预见、不能避免且不能克服的客观情况；地接社是目的地负责接待的旅行社。每翻开一张，卡片右上角出现“已翻开”，右侧“已翻 x / 6 张”加 1，六张全翻完会弹出通关横幅并撒彩带。最后带读口诀：“地陪管当地，全陪跟到底，领队带出境，地接做接待。”',
    goal: '准确区分地陪、全陪、领队、地接社，理解单房差与不可抗力的含义。',
    points: [
      '地陪：接待社委派，负责目的地当地的接待与讲解。',
      '全陪：组团社委派，全程陪同并协调各站接待。',
      '领队：出境游组团社委派，负责境外联络与团队管理。',
      '地接社：目的地受委托接待团队的旅行社。',
      '单房差：单人入住一间房的房费差额；不可抗力：不能预见、不能避免且不能克服的客观情况。',
    ],
    question: '地陪和全陪发生了意见分歧，应该以什么为准？',
    answer: '以旅游合同与组团社给全陪的行程安排为准；双方应先行沟通、必要时上报各自旅行社协调，不得把分歧带到游客面前，更不能擅自变更行程。',
    operation: '点击六张卡片翻面核对释义，观察右上角“已翻开”标记与右侧计数；六张全翻完触发通关横幅与彩带；点「全部翻回」或按 R 重置本页；按 F 切换全屏。',
    transition: '术语清楚了，接下来进入最关键的第四章——安全与应急。下一页先建立风险分级意识。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 安全底线与风险分级

function buildSafetyPage(): Page {
  const p = page('tour-safety', '安全底线与风险分级', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('saf-kicker', '安全底线 · RISK MAP');
  const num = pageNum('saf-num', 17);
  const title = pageTitle('saf-title', '安全底线：风险要分级，处置有先后');
  const lead = pageLead('saf-lead', '左侧是带团常见风险分布（示例数据），右侧是三级风险对照表；点击热点，记住“先保人身、及时报告”的原则。');

  // 左上：风险分布环图
  const riskChart = chart({
    id: 'saf-chart',
    name: '带团常见风险分布环图',
    x: 120,
    y: 280,
    width: 760,
    height: 400,
    chartType: 'donut',
    title: '带团常见风险分布（示例数据 · %）',
    categories: ['游客走失', '身体不适', '天气突变', '交通延误', '财物损失'],
    series: [{ name: '占比', values: [28, 24, 18, 16, 14], color: C.navy }],
    options: {
      palette: [C.navy, C.teal, C.gold, C.coral, C.jade],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      smooth: false,
      pointRadius: 5,
      valueSuffix: '%',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.navy,
      textColor: C.body,
      axisColor: '#CBDDE9',
      gridColor: '#E8F1F7',
      donutInner: 0.55,
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  // 左下：安全三原则
  const principleCard = group(
    [
      shape('roundRect', { id: 'saf-prin-bg', name: '安全三原则底板', x: 0, y: 0, width: 760, height: 180, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'saf-prin-i1', name: '预防为先图标', x: 24, y: 26, width: 44, height: 44, icon: 'shield', color: C.navy, strokeWidth: 2.1, background: { type: 'solid', color: '#E3EEF7' }, radius: 12 }),
      t({ id: 'saf-prin-t1', name: '预防为先标题', x: 22, y: 80, width: 220, height: 32, text: '预防为先', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'saf-prin-d1', name: '预防为先说明', x: 22, y: 116, width: 222, height: 52, text: '行前查隐患、途中常提醒，把风险挡在前面。', style: { fontSize: 15, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
      icon({ id: 'saf-prin-i2', name: '先保人身图标', x: 262, y: 26, width: 44, height: 44, icon: 'heart', color: C.coral, strokeWidth: 2.1, background: { type: 'solid', color: C.coralSoft }, radius: 12 }),
      t({ id: 'saf-prin-t2', name: '先保人身标题', x: 260, y: 80, width: 220, height: 32, text: '先保人身', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'saf-prin-d2', name: '先保人身说明', x: 260, y: 116, width: 222, height: 52, text: '生命高于行程与财物，先救人再谈其他。', style: { fontSize: 15, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
      icon({ id: 'saf-prin-i3', name: '及时报告图标', x: 500, y: 26, width: 44, height: 44, icon: 'bell', color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.goldSoft }, radius: 12 }),
      t({ id: 'saf-prin-t3', name: '及时报告标题', x: 498, y: 80, width: 220, height: 32, text: '及时报告', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'saf-prin-d3', name: '及时报告说明', x: 498, y: 116, width: 240, height: 52, text: '第一时间上报旅行社，联动 110 / 120。', style: { fontSize: 15, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'saf-prin', name: '安全三原则卡', x: 120, y: 700, width: 760, height: 180 },
  );

  // 右上：三级风险对照表
  const riskTable = table({
    id: 'saf-table',
    name: '三级风险对照表',
    x: 920,
    y: 280,
    width: 880,
    height: 300,
    columns: ['风险等级', '典型场景', '预防要点', '处置要点'],
    rows: [
      ['高风险', '游客受伤、失踪、交通事故', '控制车速、系安全带、清点人数', '立即施救、报警 110 与 120、上报旅行社'],
      ['中风险', '天气突变、游客身体不适', '关注预警、备常用药、备选方案', '调整行程、就近就医、安抚团队'],
      ['低风险', '物品遗失、口味不合、排队久', '提醒财物、提前确认餐标', '协助寻找、协调更换、记录反馈'],
    ],
    columnWeights: [0.75, 1.55, 1.5, 1.8],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F7FC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#12354C',
      fontSize: 15,
      headerFontSize: 16,
      paddingX: 11,
      rowHeight: 72,
      headerHeight: 48,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  // 右中：三句话
  const quoteCard = group(
    [
      shape('roundRect', { id: 'saf-quote-bg', name: '稳住三句话底板', x: 0, y: 0, width: 880, height: 170, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'saf-quote-icon', name: '稳住三句话图标', x: 22, y: 20, width: 46, height: 46, icon: 'message', color: C.goldDeep, strokeWidth: 2.1 }),
      t({ id: 'saf-quote-title', name: '稳住三句话标题', x: 78, y: 20, width: 560, height: 40, text: '遇事先稳住：带团三句话', style: { fontSize: 23, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'saf-quote-body', name: '稳住三句话正文', x: 24, y: 72, width: 840, height: 86, text: '“大家请留在原地，我来处理。”  “请立刻拨打 120，我马上到。”\n“我先报告旅行社，再带大家按预案继续行程。”', style: { fontSize: 19, fontWeight: 500, color: '#5B4423', lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'saf-quote', name: '带团三句话卡', x: 920, y: 596, width: 880, height: 170 },
  );
  animate(quoteCard, 'pop', { trigger: 'click', duration: 420 });
  interact(quoteCard, 'click', [act.audio('tour-asset-click', false)]);

  const hsReport = hotspotNode({
    id: 'saf-hs-report',
    x: 940,
    y: 784,
    label: '报告口径',
    tip: '上报内容：时间、地点、人员、事件、已采取措施与需要的支援；先口头速报，再补书面报告。',
    color: C.gold,
    tipWidth: 330,
  });
  const hsHospital = hotspotNode({
    id: 'saf-hs-hospital',
    x: 1316,
    y: 784,
    label: '就近医院',
    tip: '出发前把景区医务室与就近综合医院的位置、电话存进手机，并和司机确认备选路线。',
    color: C.teal,
    tipWidth: 330,
  });
  const hsInsurance = hotspotNode({
    id: 'saf-hs-insurance',
    x: 1684,
    y: 784,
    label: '保险报案',
    tip: '涉及人身伤害或财物损失，及时通知保险公司报案，保留诊断证明、票据与现场照片。',
    color: C.coral,
    tipWidth: 330,
  });

  const deco = decoIcon('saf-deco', 'shield');
  const nav = navRow('saf', '下一站：应急处置流程排序', 'tour-emsort', '点击三个热点记住报告口径；看图表与三级风险表 · 按 F 全屏');
  const footer = pageFooter('saf-footer', 17, '第四章 · 安全底线与风险分级');

  add(
    p, kicker, num, title, lead, riskChart, principleCard, riskTable, quoteCard,
    hsReport, hsHospital, hsInsurance, deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(riskChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 900 });
  animate(riskTable, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(principleCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(quoteCard, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });
  animate(hsReport, 'pop', { startMode: 'delay', delay: 640 });
  animate(hsHospital, 'pop', { startMode: 'delay', delay: 680 });
  animate(hsInsurance, 'pop', { startMode: 'delay', delay: 720 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-emsort')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '安全是导游的底线，也是红线。先看左侧环形图（示例数据）：带团最常见的是游客走失 28%、身体不适 24%、天气突变 18%、交通延误 16%、财物损失 14%。接着读右侧三级风险表：高风险如受伤、失踪、交通事故，要立即施救、报警并上报旅行社；中风险如天气突变、身体不适，要调整行程、就近就医、安抚团队；低风险如物品遗失、口味不合，要协助寻找、协调更换、记录反馈。请学生点击三个热点，记住报告口径、就近医院与保险报案三个要点，并齐读“带团三句话”。',
    goal: '建立三级风险分级意识，掌握“预防为先、先保人身、及时报告”三条原则与报告口径。',
    points: [
      '风险分级：高风险（受伤、失踪、事故）、中风险（天气、身体不适）、低风险（遗失、口味、排队）。',
      '三原则：预防为先、先保人身、及时报告。',
      '报告口径：时间、地点、人员、事件、已采取措施、需要支援。',
      '保险报案：保留诊断证明、票据与现场照片，及时通知保险公司。',
    ],
    question: '为什么“先保人身”意味着有时要果断停止行程？',
    answer: '因为生命健康高于行程与财物：一旦出现可能危及人身安全的情况（如极端天气、道路塌方），应立即停止前往、转移到安全区域，再按预案调整行程并报告旅行社。',
    operation: '点击三个圆形热点查看报告口径、就近医院与保险报案要点；点击“带团三句话”卡可直接听到点击反馈；按 F 切换全屏。',
    transition: '原则记住了，具体到“游客走失”怎么处置？下一页把五步流程排成正确顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 应急处置流程排序

function buildEmergencySortPage(): Page {
  const p = page('tour-emsort', '应急处置流程排序', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('ems-kicker', '应急流程 · LOST GUEST');
  const num = pageNum('ems-num', 18);
  const title = pageTitle('ems-title', '游客走失：五步处置流程要记牢');
  const lead = pageLead('ems-lead', '把被打乱的五步处置流程拖成正确顺序，检查通过才算掌握；右上角计时器可做 90 秒限时挑战。');

  // 左：五步排序（计分题）
  const emsSort = sortable({
    id: 'ems-sort',
    name: '游客走失五步处置排序',
    x: 120,
    y: 280,
    width: 900,
    height: 550,
    prompt: '拖动排序：游客走失后的正确处置顺序',
    items: [
      { id: 'ems-step-1', text: '确认走失者信息，安抚团队情绪' },
      { id: 'ems-step-2', text: '联系景区广播并调取监控寻找' },
      { id: 'ems-step-3', text: '报告旅行社，必要时拨打 110 报警' },
      { id: 'ems-step-4', text: '分工寻找，其余游客留在安全点等待' },
      { id: 'ems-step-5', text: '找到后核对身体状况，记录并复盘' },
    ],
    correctOrder: ['ems-step-1', 'ems-step-2', 'ems-step-3', 'ems-step-4', 'ems-step-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'tour_emsort',
    explanation: '走失处置五步：确认走失者信息并安抚团队 → 联系景区广播、调取监控 → 报告旅行社并必要时拨打 110 → 分工寻找、其余游客留在安全点等待 → 找到后核对身体状况、记录并复盘。',
    correctText: '五步顺序完全正确！',
    wrongText: '顺序还不对，先想想哪一步最能争取时间。',
    style: {
      promptColor: C.navy,
      itemBg: C.card,
      itemBorder: C.rule,
      itemTextColor: '#12354C',
      activeBg: C.goldPale,
      activeBorder: C.goldDeep,
      correctColor: C.jade,
      wrongColor: C.coral,
      accent: C.navy,
      fontSize: 20,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右上：倒计时
  const emsTimer = timer({
    id: 'ems-timer',
    name: '走失处置倒计时',
    x: 1060,
    y: 280,
    width: 300,
    height: 150,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！先回忆五步顺序',
    style: { color: C.navy, bg: C.card, borderColor: C.rule, accent: C.gold, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  // 右上旁：处置三不要
  const dontsCard = group(
    [
      shape('roundRect', { id: 'ems-donts-bg', name: '处置三不要底板', x: 0, y: 0, width: 420, height: 150, radius: 22, fill: { type: 'solid', color: C.coralSoft }, stroke: { color: C.coralLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'ems-donts-icon', name: '处置三不要图标', x: 18, y: 14, width: 40, height: 40, icon: 'warning', color: C.coral, strokeWidth: 2.1 }),
      t({ id: 'ems-donts-title', name: '处置三不要标题', x: 68, y: 14, width: 330, height: 36, text: '处置三不要', style: { fontSize: 22, fontWeight: 700, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ems-donts-body', name: '处置三不要正文', x: 20, y: 58, width: 386, height: 84, text: '不要独自离团去寻找；\n不要抛下其余游客；\n不要隐瞒不报、拖延时机。', style: { fontSize: 16, fontWeight: 500, color: '#7A2020', lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'ems-donts', name: '处置三不要卡', x: 1380, y: 280, width: 420, height: 150 },
  );

  // 右中：两张应急处置翻牌
  const heatFlip = flip({
    id: 'ems-flip-heat',
    name: '中暑处置翻转卡',
    x: 1060,
    y: 450,
    width: 350,
    height: 260,
    radius: 22,
    titleSize: 24,
    bodySize: 16,
    hint: '点击翻面',
    front: {
      title: '中暑处置三步走',
      body: '先转移、再降温、后补液——\n点击翻面看细节。',
      background: C.navy,
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '中暑处置 · 三步',
      body: '① 移至阴凉通风处，解开衣领；\n② 湿毛巾降温，清醒者少量补充含盐水；\n③ 意识不清或体温过高，立即拨打 120。',
      background: C.goldSoft,
      color: C.ink,
      accent: C.goldDeep,
    },
  });
  interact(heatFlip, 'click', [act.audio('tour-asset-click', false)]);
  const busFlip = flip({
    id: 'ems-flip-bus',
    name: '大巴故障翻转卡',
    x: 1420,
    y: 450,
    width: 380,
    height: 260,
    radius: 22,
    titleSize: 24,
    bodySize: 16,
    hint: '点击翻面',
    front: {
      title: '旅游大巴突发故障',
      body: '车靠边、人撤离、再处置——\n点击翻面看顺序。',
      background: C.navySoft,
      color: C.onDark,
      accent: C.gold,
    },
    back: {
      title: '大巴故障 · 三步',
      body: '① 司机开双闪、靠边停放并设警示牌；\n② 游客转移到护栏外安全地带；\n③ 联系旅行社调车，安抚并告知后续。',
      background: C.goldSoft,
      color: C.ink,
      accent: C.goldDeep,
    },
  });
  interact(busFlip, 'click', [act.audio('tour-asset-click', false)]);

  const hsCall120 = hotspotNode({
    id: 'ems-hs-120',
    x: 1080,
    y: 760,
    label: '120 怎么报',
    tip: '说清地点、人数、伤员情况与联系电话，保持通话畅通，并派人到路口引导救护车。',
    color: C.coral,
    tipWidth: 330,
  });
  const hsRecord = hotspotNode({
    id: 'ems-hs-record',
    x: 1440,
    y: 760,
    label: '保险与记录',
    tip: '保留诊断证明、票据与现场照片，及时向保险公司报案，并写进团队日志备查。',
    color: C.teal,
    tipWidth: 330,
  });

  const deco = decoIcon('ems-deco', 'bell');
  const nav = navRow('ems', '下一站：情景分支决策', 'tour-branch', '拖动五步排序后点检查；点击翻牌与热点补充处置细节 · 按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('ems-footer', 18, '第四章 · 应急处置流程排序');

  add(p, kicker, num, title, lead, emsSort, emsTimer, dontsCard, heatFlip, busFlip, hsCall120, hsRecord, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(emsSort, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 620 });
  animate(emsTimer, 'riseIn', { startMode: 'delay', delay: 380, duration: 540 });
  animate(dontsCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(heatFlip, 'riseIn', { startMode: 'delay', delay: 480, duration: 540 });
  animate(busFlip, 'riseIn', { startMode: 'delay', delay: 540, duration: 540 });
  animate(hsCall120, 'pop', { startMode: 'delay', delay: 640 });
  animate(hsRecord, 'pop', { startMode: 'delay', delay: 680 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_emsort', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '游客走失是最常见的应急事件，关键是“快而不乱”。请学生先把右侧五张卡片拖成正确顺序：① 确认走失者信息，安抚团队情绪；② 联系景区广播并调取监控寻找；③ 报告旅行社，必要时拨打 110 报警；④ 分工寻找，其余游客留在安全点等待；⑤ 找到后核对身体状况，记录并复盘。拖动后点击检查，顺序正确会显示成功提示。右上方的“处置三不要”请齐读一遍。最后翻开两张翻牌：中暑处置三步走、旅游大巴突发故障的三步处置，并点击两个热点了解 120 怎么报、保险与记录怎么做。',
    goal: '记住游客走失的五步处置顺序，并了解中暑与大巴故障两类高频事件的处置要点。',
    points: [
      '走失五步：确认信息安抚团队 → 景区广播调监控 → 报告旅行社必要时报警 → 分工寻找其余游客安全等待 → 归队核对记录复盘。',
      '处置三不要：不独自离团寻找、不抛下其余游客、不隐瞒拖延。',
      '中暑三步：转移阴凉处 → 物理降温 → 清醒者补含盐水，严重立即拨打 120。',
      '大巴故障：车靠边设警示 → 游客撤到护栏外 → 联系调车并安抚告知。',
    ],
    question: '为什么走失处置第一步是“确认信息并安抚团队”，而不是马上四处找人？',
    answer: '先确认体貌特征、衣着与最后出现位置，才能让广播与监控有的放矢；同时安抚团队、稳定情绪，避免更多人离队造成新的走失。分工与报警随后展开，效率更高。',
    operation: '拖动左侧五张卡片调整顺序并点击检查；点击右上两张翻牌查看中暑与大巴故障处置；点击两个圆形热点；按 R 重置本页，按 F 切换全屏。',
    transition: '流程会背了，还要会判断。下一页用三个真实情景，考考你的“第一步”。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 情景分支决策

function buildBranchPage(): Page {
  const p = page('tour-branch', '旅途突发抉择', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('brn-kicker', '情景分支 · DECISION MAKING');
  const num = pageNum('brn-num', 19);
  const title = pageTitle('brn-title', '情景决策：突发状况下，你的第一步是什么？');
  const lead = pageLead('brn-lead', '三个真实带团情景，每个情景只有一条最稳妥的第一步。点击选项，面板会给出对应的处置建议。');

  const scenarios = [
    {
      key: 1,
      no: '情景 01',
      title: '游客在古城走失 30 分钟未归队',
      desc: '自由活动时间已到，清点人数发现少了一位 60 岁游客，电话无人接听。',
      variable: 'tour_branch_1',
      correct: 'b',
      options: [
        { letter: 'a', text: '全团分头寻找，谁找到谁通知', correct: false },
        { letter: 'b', text: '安抚家属、确认信息，联系景区广播调监控', correct: true },
        { letter: 'c', text: '先继续行程，回酒店再处理', correct: false },
      ],
      result:
        "{{tour_branch_1 == 'a' ? '✗ 全团分散寻找容易再走失，也耽误了联系景区广播的最佳时机。' : tour_branch_1 == 'b' ? '✓ 正确第一步：先安抚家属、确认体貌与最后位置，同时联系景区广播与安保调取监控，再报告旅行社。' : tour_branch_1 == 'c' ? '✗ 把走失游客留在景区极不安全，也错过了最佳寻找时间。' : '点击一个选项，查看这一步的处置建议。'}}",
    },
    {
      key: 2,
      no: '情景 02',
      title: '游客出现中暑症状',
      desc: '午后 35℃ 高温，一位游客头晕、乏力、大量出汗，脸色发白。',
      variable: 'tour_branch_2',
      correct: 'a',
      options: [
        { letter: 'a', text: '移至阴凉通风处降温，清醒者补含盐水', correct: true },
        { letter: 'b', text: '背起游客跑去停车场直接送医', correct: false },
        { letter: 'c', text: '原地休息，等行程结束再处理', correct: false },
      ],
      result:
        "{{tour_branch_2 == 'a' ? '✓ 正确第一步：迅速转移至阴凉通风处，解开衣领、物理降温；意识清醒者少量多次补充含盐水，严重立即拨打 120。' : tour_branch_2 == 'b' ? '✗ 剧烈搬运会加重病情，应先就地降温、评估意识与体温，再决定是否送医。' : tour_branch_2 == 'c' ? '✗ 中暑进展很快，等到行程结束可能发展为热射病，必须立即处置。' : '点击一个选项，查看这一步的处置建议。'}}",
    },
    {
      key: 3,
      no: '情景 03',
      title: '游客对餐食不满，情绪激动',
      desc: '团队餐上菜慢、菜品不合口味，一位游客当场要求“给个说法”。',
      variable: 'tour_branch_3',
      correct: 'c',
      options: [
        { letter: 'a', text: '当场与游客争辩，说明旅行社没责任', correct: false },
        { letter: 'b', text: '让游客自己找餐厅，导游不介入', correct: false },
        { letter: 'c', text: '先倾听致歉，核实后联动给出方案', correct: true },
      ],
      result:
        "{{tour_branch_3 == 'c' ? '✓ 正确第一步：先倾听并致歉，记录诉求；再联系餐厅与旅行社核实情况，提出可执行的解决方案并跟进反馈。' : tour_branch_3 == 'a' ? '✗ 当场争辩只会激化情绪、扩大影响，投诉处理要“先处理情绪，再处理事情”。' : tour_branch_3 == 'b' ? '✗ 推诿不处理会把小问题拖成投诉，导游应第一时间介入、安抚并协调。' : '点击一个选项，查看这一步的处置建议。'}}",
    },
  ];

  const panels: GroupNode[] = [];
  scenarios.forEach((sc, i) => {
    const panelX = 120 + i * 580;
    const children: SceneNode[] = [
      shape('roundRect', { id: `brn-panel-${sc.key}-bg`, name: `${sc.no}底板`, x: 0, y: 0, width: 520, height: 560, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('roundRect', { id: `brn-panel-${sc.key}-badge`, name: `${sc.no}标签底板`, x: 24, y: 20, width: 118, height: 32, radius: 16, fill: { type: 'solid', color: C.navy } }),
      t({ id: `brn-panel-${sc.key}-no`, name: `${sc.no}标签文字`, x: 24, y: 20, width: 118, height: 32, text: sc.no, style: { fontSize: 16, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `brn-panel-${sc.key}-title`, name: `${sc.no}标题`, x: 24, y: 62, width: 472, height: 44, text: sc.title, style: { fontSize: 24, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `brn-panel-${sc.key}-desc`, name: `${sc.no}情景描述`, x: 24, y: 108, width: 472, height: 76, text: sc.desc, style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
    ];
    sc.options.forEach((opt, j) => {
      const optBtn = makeBtn({
        id: `brn-opt-${sc.key}-${opt.letter}`,
        name: `${sc.no}选项 ${opt.letter.toUpperCase()}`,
        label: `${opt.letter.toUpperCase()} · ${opt.text}`,
        x: 24,
        y: 202 + j * 70,
        width: 472,
        height: 58,
        tone: 'ghost',
        fontSize: 17,
        icon: '',
      });
      optBtn.style.paddingX = 18;
      optBtn.style.fontWeight = 600;
      optBtn.style.textColor = C.navy;
      optBtn.style.borderColor = '#B7D3E4';
      children.push(optBtn);
      animate(optBtn, 'pop', { trigger: 'click', duration: 360 });
      const after: Action[] = [act.setVar(sc.variable, opt.letter)];
      if (opt.correct) {
        after.push(
          act.show('brn-spark', 'none'),
          act.audio('tour-asset-success', false),
        );
      } else {
        after.push(act.hide('brn-spark', 'fade'), act.audio('tour-asset-click', false));
      }
      interact(optBtn, 'click', after);
    });
    children.push(
      t({
        id: `brn-result-${sc.key}`,
        name: `${sc.no}处置建议（动态）`,
        x: 24,
        y: 420,
        width: 472,
        height: 116,
        text: sc.result,
        background: { type: 'solid', color: '#F4F9FC' },
        radius: 16,
        padding: 12,
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    );
    panels.push(group(children, { id: `brn-panel-${sc.key}`, name: `${sc.no} · ${sc.title}`, x: panelX, y: 280, width: 520, height: 560 }));
  });

  const summary = t({
    id: 'brn-summary',
    name: '决策口诀',
    x: 120,
    y: 852,
    width: 1680,
    height: 36,
    text: '决策口诀：先保人身安全 → 再稳情绪 → 及时报告 → 按预案处置；选对选项会亮起星光并播放成功音。',
    style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const spark = effect({
    id: 'brn-spark',
    name: '情景决策星光',
    x: 120,
    y: 280,
    width: 1680,
    height: 560,
    kind: 'sparkles',
    colors: [C.gold, C.aqua, C.jade, '#FFFFFF'],
    count: 24,
    speed: 1.1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('brn-deco', 'lightbulb');
  const nav = navRow('brn', '下一站：限时快问快答', 'tour-timed', '为每个情景选一条最稳妥的第一步；按 R 重置三个情景 · 按 F 全屏');
  const footer = pageFooter('brn-footer', 19, '第四章 · 情景分支决策');

  add(p, kicker, num, title, lead, ...panels, summary, spark, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  panels.forEach((panel, i) => animate(panel, 'riseIn', { startMode: 'delay', delay: 260 + i * 70, duration: 600 }));
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_branch_1', ''),
    act.setVar('tour_branch_2', ''),
    act.setVar('tour_branch_3', ''),
    act.hide('brn-spark', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页做三次“第一步”判断。情景一：游客在古城走失 30 分钟未归队——正确第一步是安抚家属、确认体貌与最后位置，联系景区广播并调监控（B），而不是全团分头找或先走行程。情景二：游客中暑——正确第一步是迅速移至阴凉通风处、解开衣领物理降温，清醒者少量补充含盐水（A），不是背起来狂奔。情景三：游客对餐食不满情绪激动——正确第一步是先倾听并致歉，再联系餐厅与旅行社核实情况给出方案（C）。请三位同学各选一个情景，读一读下方的处置建议。',
    goal: '能在三个高频突发情景中判断最稳妥的“第一步”，理解“先保人身、先稳情绪、及时报告”的处置逻辑。',
    points: [
      '走失：确认信息 + 广播监控 + 报告旅行社，避免全团盲目寻找。',
      '中暑：转移阴凉处、物理降温、少量补含盐水；严重立即拨打 120。',
      '投诉：先倾听致歉，再核实与联动，给出可执行的方案。',
      '决策顺序：先保人身安全 → 再稳情绪 → 及时报告 → 按预案处置。',
    ],
    question: '三个情景有什么共同的规律？',
    answer: '都遵循“先处理人、再处理事”：先保障人身与情绪安全，再核实信息、报告旅行社，最后按预案给出可执行的解决方案。',
    operation: '在每个情景面板中点击 A/B/C 三个选项之一，下方处置建议会即时切换；选对会亮起星光并播放成功音；按 R 重置三个情景，按 F 切换全屏。',
    transition: '情景判断练完了，下一页把两道应急知识题放在 90 秒倒计时里，看你的反应速度。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 限时快问快答

function buildTimedQuizPage(): Page {
  const p = page('tour-timed', '限时快问快答', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('tim-kicker', '限时挑战 · QUICK FIRE');
  const num = pageNum('tim-num', 20);
  const title = pageTitle('tim-title', '限时快问快答：90 秒答对两道应急题');
  const lead = pageLead('tim-lead', '两道计分题，答完点「检查两题」；点击左下计时器开始 90 秒倒计时，两题都答对即可触发彩带。');

  // 左：中暑处置选择题（计分题 1）
  const quizHeat = quiz({
    id: 'tim-quiz-1',
    name: '中暑处置快问快答',
    x: 120,
    y: 280,
    width: 860,
    height: 540,
    prefix: '快问快答 · 第 1 题',
    question: '游客在景区出现中暑症状（头晕、乏力、大量出汗），导游首先应该怎么做？',
    options: [
      { id: 'tim-q1-a', text: '立即将游客转移至阴凉通风处，解开衣领并物理降温', correct: true },
      { id: 'tim-q1-b', text: '先扶游客继续游览，等回到酒店再处理', correct: false },
      { id: 'tim-q1-c', text: '让游客立刻大量饮用冰水降温', correct: false },
      { id: 'tim-q1-d', text: '让游客独自在树荫下休息，团队继续行程', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tour_quiz_1',
    explanation: '中暑处置第一步是脱离高温环境：转移到阴凉通风处、解开衣领、物理降温；意识清醒者可少量多次补充含盐水分；出现意识不清、体温过高时立即拨打 120。',
    correctText: '答对了！先脱离高温环境，再降温补液。',
    wrongText: '再想一想：中暑第一步是先把人移到阴凉通风处。',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F9FC',
      optionHoverBg: '#E3F0F8',
      accent: C.teal,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右：投诉时效选择题（计分题 2）
  const quizTime = quiz({
    id: 'tim-quiz-2',
    name: '旅游投诉时效快问快答',
    x: 1010,
    y: 280,
    width: 810,
    height: 540,
    prefix: '快问快答 · 第 2 题',
    question: '根据《旅游投诉处理办法》，旅游投诉的时效一般为多久？',
    options: [
      { id: 'tim-q2-a', text: '自知道权利受侵害之日起 30 天内', correct: false },
      { id: 'tim-q2-b', text: '自知道权利受侵害之日起 60 天内', correct: false },
      { id: 'tim-q2-c', text: '自知道权利受侵害之日起 90 天内', correct: true },
      { id: 'tim-q2-d', text: '自旅游行程结束之日起 1 年内', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tour_quiz_2',
    explanation: '《旅游投诉处理办法》规定，旅游投诉时效为 90 天，自投诉者知道或者应当知道权利受侵害之日起计算；发生不可抗力等特殊情况可依法延长或中止。',
    correctText: '答对了！旅游投诉时效一般为 90 天。',
    wrongText: '再想一想：旅游投诉时效是“90 天”而不是 30 天或 60 天。',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F9FC',
      optionHoverBg: '#E3F0F8',
      accent: C.goldDeep,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 底部：倒计时、作答状态、检查按钮与口诀条
  const fireTimer = timer({
    id: 'tim-timer',
    name: '快问快答倒计时',
    x: 120,
    y: 828,
    width: 210,
    height: 78,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: false,
    finishedText: '时间到！',
    style: { color: C.navy, bg: C.card, borderColor: C.rule, accent: C.gold, fontSize: 40, radius: 24 },
    shadow: cardShadow,
  });
  const statusText = t({
    id: 'tim-status',
    name: '两题作答状态（动态）',
    x: 336,
    y: 830,
    width: 660,
    height: 32,
    text: "第 1 题：{{tour_quiz_1 == 'correct' ? '✓ 答对' : tour_quiz_1 == 'wrong' ? '✗ 答错' : '待作答'}} · 第 2 题：{{tour_quiz_2 == 'correct' ? '✓ 答对' : tour_quiz_2 == 'wrong' ? '✗ 答错' : '待作答'}}",
    style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkBtn = makeBtn({
    id: 'tim-check-btn',
    name: '检查两题按钮',
    label: '检查两题',
    x: 336,
    y: 862,
    width: 220,
    height: 42,
    tone: 'gold',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 18,
  });
  addPressFeedback(checkBtn);
  const toast = t({
    id: 'tim-toast',
    name: '检查两题提示',
    x: 570,
    y: 864,
    width: 430,
    height: 38,
    text: '还差一点：两题都答对才能触发彩带哦！',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 14,
    style: { fontSize: 16.5, fontWeight: 600, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const successActions = (): Action[] => [
    act.hide('tim-toast', 'fade'),
    act.show('tim-confetti', 'none'),
    act.audio('tour-asset-success', false),
  ];
  const notYetActions = (): Action[] => [
    act.audio('tour-asset-click', false),
    act.show('tim-toast', 'pop'),
    act.wait(1800),
    act.hide('tim-toast', 'fade'),
  ];
  interact(checkBtn, 'click', [
    act.branch(
      when('tour_quiz_1', 'eq', 'correct'),
      [act.branch(when('tour_quiz_2', 'eq', 'correct'), successActions(), notYetActions())],
      notYetActions(),
    ),
  ]);

  const tipsCard = t({
    id: 'tim-tips',
    name: '应急答题口诀条',
    x: 1010,
    y: 830,
    width: 810,
    height: 72,
    text: '应急答题口诀：先保人身、及时报告、就近就医、留存记录；投诉时效 90 天，自知道权利受侵害之日起算。',
    background: { type: 'solid', color: C.goldPale },
    radius: 18,
    padding: 10,
    style: { fontSize: 16.5, fontWeight: 600, color: '#5B4423', align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
  });

  const confetti = effect({
    id: 'tim-confetti',
    name: '两题全对彩带',
    x: 120,
    y: 280,
    width: 1680,
    height: 500,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('tim-deco', 'zap');
  const nav = navRow('tim', '进入下一章：合规与沟通', 'tour-ch5', '答完两题点「检查两题」；点左下计时器开始 90 秒倒计时 · 按 R 重置 · 按 F 全屏');
  const footer = pageFooter('tim-footer', 20, '第四章 · 限时快问快答');

  add(
    p, kicker, num, title, lead, quizHeat, quizTime, fireTimer, statusText, checkBtn, toast, tipsCard, confetti,
    deco, ...nav.nodes, footer,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(quizHeat, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(quizTime, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(fireTimer, 'riseIn', { startMode: 'delay', delay: 420, duration: 540 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 500 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 540 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_quiz_1', ''),
    act.setVar('tour_quiz_2', ''),
    act.hide('tim-confetti', 'none'),
    act.hide('tim-toast', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '限时快问快答，两道题都计入总分。第 1 题：游客中暑，导游首先应该怎么做？正确答案 A——立即转移至阴凉通风处，解开衣领并物理降温；B、C、D 都会延误处置，其中“大量饮用冰水”还会刺激肠胃。第 2 题：根据《旅游投诉处理办法》，旅游投诉时效一般为 90 天，选 C；注意是“自知道或应当知道权利受侵害之日起”计算。请学生点击左下角计时器开始 90 秒倒计时，做完两题后点「检查两题」，两题都答对会触发彩带并播放成功音。',
    goal: '在限时压力下快速回忆起中暑处置的第一步与旅游投诉 90 天时效。',
    points: [
      '中暑第一步：脱离高温环境、转移阴凉通风处、物理降温。',
      '意识清醒者少量多次补充含盐水；严重或意识不清立即拨打 120。',
      '旅游投诉时效：90 天，自知道或应当知道权利受侵害之日起计算。',
      '答完可看解析；答错不要紧，读懂解析再重做。',
    ],
    question: '为什么旅游投诉要规定时效，而不是“任何时候都能投诉”？',
    answer: '时效是为了督促权利人及时主张权利，也便于调查取证、还原事实；超过时效的案件事实难以查清，处理成本高、争议大。',
    operation: '点击两个选择题的选项即时判题；点击左下计时器开始 90 秒倒计时；点击「检查两题」验证是否两题都答对（全对触发彩带）；按 R 重置本页作答，按 F 切换全屏。',
    transition: '应急题都答对了，接下来进入第五章“合规与沟通”——先看六条不能碰的法规高压线。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 法规红线与合同

function buildLawPage(): Page {
  const p = page('tour-law', '法规红线与合同', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('law-kicker', '合规红线 · LEGAL LINES');
  const num = pageNum('law-num', 22);
  const title = pageTitle('law-title', '法规红线：六条不能碰的高压线');
  const lead = pageLead('law-lead', '点击左侧六张红线卡片查看法规要求与正确做法；右侧完成一道计分选择题，再用“合规自检三问”收尾。');

  const redlines = [
    {
      key: 1,
      title: '擅自变更行程',
      brief: '未经旅游者同意，擅自变更行程安排或接待计划。',
      tip: '① 擅自变更行程：未经旅游者同意不得擅自变更行程安排；确需调整须协商一致并签字确认，费用增减按合同处理。',
    },
    {
      key: 2,
      title: '指定购物场所',
      brief: '指定具体购物场所，或擅自安排另行付费项目。',
      tip: '② 指定购物场所：不得指定具体购物场所、不得安排另行付费旅游项目；合同已有约定且协商一致的除外。',
    },
    {
      key: 3,
      title: '索要小费',
      brief: '以明示或暗示的方式，向旅游者索要小费。',
      tip: '③ 索要小费：不得以明示或暗示方式向旅游者索要小费；合理服务费应在合同中事先明示。',
    },
    {
      key: 4,
      title: '兜售物品',
      brief: '向旅游者兜售物品，或购买旅游者的物品。',
      tip: '④ 兜售物品：不得向旅游者兜售物品，也不得购买旅游者的物品，避免利益冲突与投诉风险。',
    },
    {
      key: 5,
      title: '擅自增减项目',
      brief: '擅自增加或减少旅游项目、中止导游活动。',
      tip: '⑤ 擅自增减项目：不得擅自增加或减少旅游项目、变更接待计划或中止导游活动；变更须报旅行社并按合同执行。',
    },
    {
      key: 6,
      title: '欺骗胁迫消费',
      brief: '欺骗、胁迫旅游者购物或参加另行付费项目。',
      tip: '⑥ 欺骗胁迫消费：不得欺骗、胁迫旅游者购物或参加另行付费项目，违者依法处罚并记入信用记录。',
    },
  ];

  const cards: GroupNode[] = redlines.map((rl, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const card = group(
      [
        shape('roundRect', { id: `law-card-${rl.key}-bg`, name: `${rl.title}卡片底板`, x: 0, y: 0, width: 390, height: 150, radius: 20, fill: { type: 'solid', color: C.card }, stroke: { color: C.coralLine, width: 2 }, shadow: cardShadow }),
        shape('roundRect', { id: `law-card-${rl.key}-no-bg`, name: `${rl.title}序号底板`, x: 18, y: 16, width: 50, height: 34, radius: 17, fill: { type: 'solid', color: C.coralSoft } }),
        t({ id: `law-card-${rl.key}-no`, name: `${rl.title}序号`, x: 18, y: 16, width: 50, height: 34, text: pad2(rl.key), style: { fontSize: 19, fontWeight: 800, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `law-card-${rl.key}-title`, name: `${rl.title}标题`, x: 78, y: 16, width: 296, height: 36, text: rl.title, style: { fontSize: 22, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `law-card-${rl.key}-brief`, name: `${rl.title}说明`, x: 18, y: 60, width: 354, height: 78, text: rl.brief, style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      ],
      { id: `law-card-${rl.key}`, name: `红线卡片 · ${rl.title}`, x: 120 + col * 410, y: 286 + row * 164, width: 390, height: 150 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    interact(card, 'click', [
      act.setVar('tour_law_pick', String(rl.key)),
      act.audio('tour-asset-click', false),
    ]);
    return card;
  });

  // 左下：红线详解（动态文本）
  const tipText = t({
    id: 'law-tip-text',
    name: '法规红线详解（动态）',
    x: 66,
    y: 14,
    width: 712,
    height: 84,
    text: "{{tour_law_pick == '1' ? '① 擅自变更行程：未经旅游者同意不得擅自变更行程安排；确需调整须协商一致并签字确认，费用增减按合同处理。' : tour_law_pick == '2' ? '② 指定购物场所：不得指定具体购物场所，也不得安排另行付费旅游项目；合同已有约定且协商一致的除外。' : tour_law_pick == '3' ? '③ 索要小费：不得以明示或暗示的方式向旅游者索要小费；合理服务费用应在合同中事先明示。' : tour_law_pick == '4' ? '④ 兜售物品：不得向旅游者兜售物品，也不得购买旅游者的物品，避免利益冲突与投诉风险。' : tour_law_pick == '5' ? '⑤ 擅自增减项目：不得擅自增加或减少旅游项目、变更接待计划或中止导游活动；变更须报旅行社并按合同执行。' : tour_law_pick == '6' ? '⑥ 欺骗胁迫消费：不得欺骗、胁迫旅游者购物或参加另行付费项目，违者依法处罚并记入信用记录。' : '点击左侧任意一张红线卡片，查看这条红线的法规要求与正确做法。'}}",
    style: { fontSize: 16.5, fontWeight: 500, color: '#5B4423', lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const tipCard = group(
    [
      shape('roundRect', { id: 'law-tip-bg', name: '法规红线详解底板', x: 0, y: 0, width: 800, height: 112, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'law-tip-icon', name: '法规红线详解图标', x: 16, y: 34, width: 40, height: 40, icon: 'file', color: C.goldDeep, strokeWidth: 2.1 }),
      tipText,
    ],
    { id: 'law-tip', name: '法规红线详解卡', x: 120, y: 778, width: 800, height: 112 },
  );

  // 右上：计分选择题
  const lawQuiz = quiz({
    id: 'law-quiz',
    name: '导游执业禁止行为选择题',
    x: 940,
    y: 280,
    width: 860,
    height: 500,
    prefix: '合规判断 · 计分选择题',
    question: '根据《导游人员管理条例》，下列哪种行为是导游在执业中明确禁止的？',
    options: [
      { id: 'law-q-a', text: '行前向游客发放行程单与安全提示', correct: false },
      { id: 'law-q-b', text: '以明示或暗示的方式向旅游者索要小费', correct: true },
      { id: 'law-q-c', text: '按合同约定提供游客自愿选择的特色餐', correct: false },
      { id: 'law-q-d', text: '在景区提醒游客保管好随身财物', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tour_law_quiz',
    explanation: '《导游人员管理条例》明确禁止导游索要小费、兜售物品、擅自增减项目、欺骗胁迫消费等行为；行前提示、途中提醒、合同约定的自愿项目均属正常服务。',
    correctText: '答对了！索要小费是明确禁止的行为。',
    wrongText: '再想一想：哪一项属于“向旅游者伸手要钱”？',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F9FC',
      optionHoverBg: '#E3F0F8',
      accent: C.goldDeep,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 18,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：签约与带团合规自检三问（紧凑条）
  const selfCheck = group(
    [
      shape('roundRect', { id: 'law-check-bg', name: '合规自检底板', x: 0, y: 0, width: 860, height: 112, radius: 22, fill: { type: 'solid', color: C.jadeSoft }, stroke: { color: C.jadeLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'law-check-icon', name: '合规自检图标', x: 20, y: 16, width: 38, height: 38, icon: 'check', color: C.jadeDeep, strokeWidth: 2.3 }),
      t({ id: 'law-check-title', name: '合规自检标题', x: 68, y: 12, width: 740, height: 36, text: '签约与带团 · 合规自检三问', style: { fontSize: 21, fontWeight: 700, color: C.jadeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'law-check-body', name: '合规自检三问正文', x: 22, y: 54, width: 816, height: 48, text: '① 合同先看清：行程费用逐条确认　② 变更先协商：先说明再签字　③ 购物先自愿：不指定、不强迫', style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' } }),
    ],
    { id: 'law-check', name: '合规自检三问卡', x: 940, y: 790, width: 860, height: 112 },
  );

  const deco = decoIcon('law-deco', 'shield');
  const nav = navRow('law', '下一站：投诉处理话术', 'tour-complaint', '点击六张红线卡片看详解；答完选择题；按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('law-footer', 22, '第五章 · 法规红线与合同');

  add(p, kicker, num, title, lead, ...cards, tipCard, lawQuiz, selfCheck, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 40, duration: 520 }));
  animate(lawQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 520 });
  animate(selfCheck, 'slideInRight', { startMode: 'delay', delay: 600, duration: 520 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_law_pick', '0'),
    act.setVar('tour_law_quiz', ''),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '合规是导游的护身符。请学生依次点击左侧六张红线卡片，读出对应的法规要求：① 不得擅自变更行程；② 不得指定具体购物场所或安排另行付费项目；③ 不得以明示或暗示方式索要小费；④ 不得向旅游者兜售物品或购买其物品；⑤ 不得擅自增减旅游项目、中止导游活动；⑥ 不得欺骗、胁迫旅游者消费。随后完成右侧计分选择题：明确禁止的行为是“以明示或暗示的方式向旅游者索要小费”。最后一起读右下角“合规自检三问”：合同先看清、变更先协商、购物先自愿。',
    goal: '能说出导游执业中六类明确禁止的行为，并完成一道合规判断选择题。',
    points: [
      '不得擅自变更行程：确需调整须协商一致并签字确认。',
      '不得指定购物场所、安排另行付费项目（合同约定且协商一致除外）。',
      '不得索要小费、兜售物品、购买旅游者物品。',
      '不得擅自增减项目或中止导游活动；不得欺骗、胁迫消费。',
      '合规自检三问：合同先看清、变更先协商、购物先自愿。',
    ],
    question: '为什么“合同先看清”是导游自我保护的第一步？',
    answer: '合同写明了行程、费用、购物与自费安排，既是服务依据也是责任边界；导游行前看清合同，既能按约讲解、提前准备，也能在游客提出额外要求时有据可依、避免擅自变更带来的违规风险。',
    operation: '点击左侧六张红线卡片，底部金色详解卡会即时显示对应法规要求；在右侧选择题中点选答案即时判题；按 R 重置本页，按 F 切换全屏。',
    transition: '知道红线在哪，还要学会处理游客的不满。下一页练习投诉处理五步话术与三个“不能说”。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 投诉处理话术

function buildComplaintPage(): Page {
  const p = page('tour-complaint', '投诉处理话术', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('cmp-kicker', '投诉处理 · SERVICE RECOVERY');
  const num = pageNum('cmp-num', 23);
  const title = pageTitle('cmp-title', '投诉处理：五步话术与三个“不能说”');
  const lead = pageLead('cmp-lead', '左侧是投诉处理五步话术模板，右侧用三道填空检验关键词；点击下方热点，记住情绪安抚与上报时限。');

  // 左上：五步话术模板
  const code = codeBlock({
    id: 'cmp-code',
    name: '投诉处理五步话术模板',
    x: 120,
    y: 280,
    width: 800,
    height: 330,
    language: 'plaintext',
    filename: '投诉处理五步话术.txt',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 2, 4],
    code: [
      '第 1 步 倾听：您先别着急，慢慢说，我在听。',
      '第 2 步 共情：换作是我也会不舒服，非常理解您。',
      '第 3 步 核实：我马上核实情况，5 分钟内回复您。',
      '第 4 步 方案：给您两个方案，您看哪个更合适？',
      '第 5 步 跟进：已按您的选择处理，后续我继续跟进。',
    ].join('\n'),
    style: {
      background: C.navyDeep,
      headerBg: C.navyCard,
      headerColor: C.aqua,
      textColor: '#E4F1FA',
      lineNumberColor: '#5F8499',
      accent: C.gold,
      fontSize: 18,
      lineHeight: 1.8,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const strip = t({
    id: 'cmp-strip',
    name: '投诉处理五步法速记',
    x: 120,
    y: 624,
    width: 800,
    height: 58,
    text: '五步法：倾听 → 共情 → 核实 → 方案 → 跟进',
    background: { type: 'solid', color: C.goldSoft },
    radius: 29,
    style: { fontSize: 21, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左下：三个“不能说”与正确姿态
  const tipsCard = group(
    [
      shape('roundRect', { id: 'cmp-tips-bg', name: '三个不能说道底板', x: 0, y: 0, width: 800, height: 160, radius: 22, fill: { type: 'solid', color: C.coralSoft }, stroke: { color: C.coralLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'cmp-tips-icon', name: '三个不能说道图标', x: 18, y: 16, width: 38, height: 38, icon: 'warning', color: C.coral, strokeWidth: 2.1 }),
      t({ id: 'cmp-tips-title', name: '三个不能说标题', x: 64, y: 14, width: 600, height: 36, text: '三个“不能说”与正确姿态', style: { fontSize: 21, fontWeight: 700, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'cmp-tips-body', name: '三个不能说正文', x: 20, y: 58, width: 760, height: 94, text: '✗ 不能说“这不是我们的责任”　　✗ 不能说“别人都没意见”\n✗ 不能说“你去找旅行社”\n✓ 正确姿态：先处理情绪，再处理事情；先致歉安抚，再核实方案。', style: { fontSize: 16.5, fontWeight: 500, color: '#7A2020', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'cmp-tips', name: '三个不能说道卡', x: 120, y: 700, width: 800, height: 160 },
  );

  // 右上：投诉处理五步填空（计分题）
  const blank = fillBlank({
    id: 'cmp-blank',
    name: '投诉处理五步情景填空',
    x: 960,
    y: 280,
    width: 840,
    height: 400,
    prefix: '投诉情景 · 计分填空',
    question: '处理投诉要先 ____ 游客诉求，再 ____ 事实，最后给出可执行的 ____。',
    blanks: [
      { id: 'cmp-blank-1', label: '第 1 空 · 第一步做什么', placeholder: '如：倾听', answers: ['倾听', '认真倾听', '倾听诉求'], width: 120 },
      { id: 'cmp-blank-2', label: '第 2 空 · 接着要做什么', placeholder: '如：核实', answers: ['核实', '查实', '调查核实'], width: 120 },
      { id: 'cmp-blank-3', label: '第 3 空 · 最后给出什么', placeholder: '如：解决方案', answers: ['解决方案', '方案', '解决办法'], width: 190 },
    ],
    explanation: '投诉处理五步：倾听诉求 → 共情安抚 → 核实事实 → 给出方案 → 跟进反馈；先处理情绪，再处理事情。',
    correctText: '三空全对！投诉处理五步记牢了。',
    wrongText: '还有空没填对：想一想“倾听、核实、解决方案”三个关键词。',
    variableName: 'tour_cmp_blank',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F5F9FC',
      inputBorder: '#B9D3E3',
      focusColor: C.teal,
      accent: C.teal,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 18,
      questionSize: 20,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右中：关键数字卡
  const stats = [
    { num: '90 天', label: '旅游投诉时效' },
    { num: '30 分钟', label: '重大投诉口头上报' },
    { num: '24 小时', label: '书面材料提交' },
    { num: '12301', label: '全国旅游服务热线' },
  ];
  const phoneChildren: SceneNode[] = [
    shape('roundRect', { id: 'cmp-phone-bg', name: '投诉关键数字底板', x: 0, y: 0, width: 840, height: 148, radius: 24, fill: { type: 'solid', color: C.navy }, stroke: { color: C.navyLine, width: 2 }, shadow: darkCardShadow }),
    t({ id: 'cmp-phone-title', name: '投诉关键数字标题', x: 24, y: 14, width: 600, height: 32, text: '投诉处理关键数字（服务指引）', style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  stats.forEach((st, i) => {
    const sx = 24 + i * 204;
    phoneChildren.push(
      t({ id: `cmp-stat-n${i + 1}`, name: `${st.label}数字`, x: sx, y: 52, width: 190, height: 42, text: st.num, style: { fontSize: 28, fontWeight: 800, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: `cmp-stat-l${i + 1}`, name: `${st.label}说明`, x: sx, y: 98, width: 190, height: 28, text: st.label, style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  });
  const phoneCard = group(phoneChildren, { id: 'cmp-phone', name: '投诉关键数字卡', x: 960, y: 692, width: 840, height: 148 });

  const hsEmotion = hotspotNode({
    id: 'cmp-hs-emotion',
    x: 980,
    y: 850,
    label: '情绪安抚',
    tip: '先接住情绪再讲道理：复述游客的问题、认可他的感受，不急着解释责任，更不要当场争辩。',
    color: C.gold,
    tipWidth: 330,
  });
  const hsReport = hotspotNode({
    id: 'cmp-hs-report',
    x: 1440,
    y: 850,
    label: '上报时限',
    tip: '重大投诉或群体投诉，30 分钟内先口头报告旅行社，24 小时内提交书面材料，处理过程全程留痕。',
    color: C.coral,
    tipWidth: 330,
  });

  const deco = decoIcon('cmp-deco', 'message');
  const nav = navRow('cmp', '下一站：满意度投票', 'tour-vote', '三空填完后点提交；点击热点看情绪安抚与上报时限 · 按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('cmp-footer', 23, '第五章 · 投诉处理话术');

  add(p, kicker, num, title, lead, code, strip, tipsCard, blank, phoneCard, hsEmotion, hsReport, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 620 });
  animate(blank, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 480, duration: 520 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 520 });
  animate(phoneCard, 'riseIn', { startMode: 'delay', delay: 580, duration: 520 });
  animate(hsEmotion, 'pop', { startMode: 'delay', delay: 660 });
  animate(hsReport, 'pop', { startMode: 'delay', delay: 700 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('tour_cmp_blank', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '投诉并不可怕，可怕的是话术不对。先带学生读左侧五步话术模板：① 倾听——“您先别着急，慢慢说，我在听”；② 共情——“换作是我也会不舒服，非常理解您”；③ 核实——“我马上核实情况，5 分钟内回复您”；④ 方案——“给您两个方案，您看哪个更合适”；⑤ 跟进——“已按您的选择处理，后续我继续跟进”。请学生记住三个“不能说”：不能说“这不是我们的责任”、不能说“别人都没意见”、不能说“你去找旅行社”。接着在右侧填空：先倾听诉求，再核实事实，最后给出可执行的解决方案。最后点击热点，了解情绪安抚与上报时限（重大投诉 30 分钟口头上报、24 小时书面提交）。',
    goal: '掌握投诉处理五步话术的顺序与关键词，避开三个“不能说”，记住关键时限与热线。',
    points: [
      '五步话术：倾听 → 共情 → 核实 → 方案 → 跟进。',
      '先处理情绪，再处理事情；复述问题、认可感受、不争辩。',
      '三个“不能说”：不是我们的责任 / 别人都没意见 / 你去找旅行社。',
      '关键数字：投诉时效 90 天；重大投诉 30 分钟口头上报、24 小时书面提交；12301 全国旅游服务热线。',
    ],
    question: '游客说“你们导游就是不负责任”，你第一句话应该怎么回应？',
    answer: '先用共情接住情绪，例如“非常理解您现在的心情，让您有这样的感受，是我工作没做到位，您慢慢说，我在听”；先复述与认可感受，再核实事实、给出方案，而不是立刻反驳或解释责任。',
    operation: '在右侧填空题的四个输入框中填写关键词并点提交，可点提示查看规则；点击下方两个圆形热点查看情绪安抚与上报时限；按 R 重置本页，按 F 切换全屏。',
    transition: '学完话术，来做一次课堂投票：如果只能先改进一项，你会选哪一个？',
  });
  return p;
}

// ---------------------------------------------------------------- 24 满意度投票

function buildVotePage(): Page {
  const p = page('tour-vote', '满意度投票', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('vot-kicker', '课堂投票 · CLASS VOTE');
  const num = pageNum('vot-num', 24);
  const title = pageTitle('vot-title', '满意度投票：你最想先改进哪一项？');
  const lead = pageLead('vot-lead', '参考往期 26 份问卷的示例数据，四个选项各有占比；点击卡片上的「投这项」，右侧会给出你的选择与对应建议。');

  const voteOptions = [
    { key: 'a', letter: 'A', title: '讲解深度', pct: 38, desc: '把景点背后的历史文化讲得更深、更有故事感', badgeColor: C.navy, barColor: C.navy, barColor2: C.navySoft, note: '文化内涵' },
    { key: 'b', letter: 'B', title: '时间节奏', pct: 27, desc: '减少排队与赶路，给拍照和自由活动留更多时间', badgeColor: C.teal, barColor: C.teal, barColor2: C.tealLight, note: '行程舒适' },
    { key: 'c', letter: 'C', title: '餐饮住宿', pct: 21, desc: '提升团餐口味与酒店位置、房间舒适度', badgeColor: C.goldDeep, barColor: C.gold, barColor2: C.goldLight, note: '基础体验' },
    { key: 'd', letter: 'D', title: '应急沟通', pct: 14, desc: '突发状况时更及时地告知进展与备选方案', badgeColor: C.coral, barColor: C.coral, barColor2: '#F28B8B', note: '透明沟通' },
  ];

  const voteCards: GroupNode[] = voteOptions.map((vo, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cardX = 120 + col * 840;
    const cardY = 280 + row * 176;
    const voteBtn = makeBtn({
      id: `vot-btn-${vo.key}`,
      name: `投这项 · ${vo.title}`,
      label: '投这项',
      x: 636,
      y: 56,
      width: 180,
      height: 50,
      tone: 'navy',
      icon: 'check',
      iconPosition: 'left',
      fontSize: 19,
    });
    animate(voteBtn, 'pop', { trigger: 'click', duration: 320 });
    interact(voteBtn, 'click', [
      act.setVar('tour_vote', vo.key),
      act.show(`vot-picked-${vo.key}`, 'pop'),
      ...voteOptions.filter((other) => other.key !== vo.key).flatMap((other) => [act.hide(`vot-picked-${other.key}`, 'fade')]),
      act.audio('tour-asset-chime', false),
    ]);
    const picked = group(
      [
        shape('roundRect', { id: `vot-picked-${vo.key}-bg`, name: `${vo.title}已投票底板`, x: 0, y: 0, width: 180, height: 50, radius: 25, fill: { type: 'solid', color: C.jade }, stroke: { color: '#FFFFFF', width: 2 } }),
        t({ id: `vot-picked-${vo.key}-text`, name: `${vo.title}已投票文字`, x: 0, y: 0, width: 180, height: 50, text: '✓ 已投这项', style: { fontSize: 19, fontWeight: 700, color: '#FFFFFF', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: `vot-picked-${vo.key}`, name: `已投标记 · ${vo.title}`, x: 636, y: 56, width: 180, height: 50, visible: false },
    );
    const card = group(
      [
        shape('roundRect', { id: `vot-card-${vo.key}-bg`, name: `${vo.title}卡片底板`, x: 0, y: 0, width: 840, height: 160, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        shape('roundRect', { id: `vot-card-${vo.key}-badge`, name: `${vo.title}字母底板`, x: 24, y: 50, width: 60, height: 60, radius: 18, fill: { type: 'solid', color: vo.badgeColor } }),
        t({ id: `vot-card-${vo.key}-letter`, name: `${vo.title}字母`, x: 24, y: 50, width: 60, height: 60, text: vo.letter, style: { fontSize: 30, fontWeight: 800, color: '#FFFFFF', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
        t({ id: `vot-card-${vo.key}-title`, name: `${vo.title}标题`, x: 100, y: 24, width: 500, height: 40, text: vo.title, style: { fontSize: 26, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `vot-card-${vo.key}-desc`, name: `${vo.title}说明`, x: 100, y: 70, width: 500, height: 66, text: vo.desc, style: { fontSize: 16.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
        voteBtn,
        picked,
      ],
      { id: `vot-card-${vo.key}`, name: `投票卡片 · ${vo.title}`, x: cardX, y: cardY, width: 840, height: 160 },
    );
    return card;
  });

  // 左下：投票结果（静态示例数据 + 进度条）
  const resultChildren: SceneNode[] = [
    shape('roundRect', { id: 'vot-results-bg', name: '投票结果底板', x: 0, y: 0, width: 1000, height: 250, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
    t({ id: 'vot-results-title', name: '投票结果标题', x: 24, y: 14, width: 900, height: 36, text: '投票结果（课堂示例 · 往期 26 份问卷）', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  voteOptions.forEach((vo, i) => {
    const rowY = 62 + i * 44;
    resultChildren.push(
      t({ id: `vot-results-l${i + 1}`, name: `${vo.title}结果标签`, x: 24, y: rowY, width: 156, height: 28, text: `${vo.letter} ${vo.title}`, style: { fontSize: 17.5, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      progress({ id: `vot-bar-${vo.key}`, name: `${vo.title}占比进度条`, x: 184, y: rowY + 4, width: 500, height: 20, value: vo.pct, orientation: 'horizontal', trackColor: C.track, fillColor: vo.barColor, fillColor2: vo.barColor2, radius: 10, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right' }),
      t({ id: `vot-results-p${i + 1}`, name: `${vo.title}占比`, x: 700, y: rowY, width: 86, height: 28, text: `${vo.pct}%`, style: { fontSize: 19, fontWeight: 800, color: C.goldDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `vot-results-n${i + 1}`, name: `${vo.title}关键词`, x: 796, y: rowY, width: 180, height: 28, text: vo.note, style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  });
  const resultsCard = group(resultChildren, { id: 'vot-results', name: '投票结果卡', x: 120, y: 636, width: 1000, height: 250 });

  // 右下：我的选择（动态）＋重新投票
  const infoDynamic = t({
    id: 'vot-info-dynamic',
    name: '我的选择说明（动态）',
    x: 26,
    y: 56,
    width: 608,
    height: 88,
    text: "{{tour_vote == 'a' ? 'A 讲解深度｜占比 38%：你更看重文化内涵，建议多积累景点故事与史料，把讲解讲出深度。' : tour_vote == 'b' ? 'B 时间节奏｜占比 27%：你更关注行程舒适度，学会做“松弛有度”的时间表，减少无效排队。' : tour_vote == 'c' ? 'C 餐饮住宿｜占比 21%：你注重基础服务体验，餐标与酒店要提前踩点确认，问题早发现早协调。' : tour_vote == 'd' ? 'D 应急沟通｜占比 14%：你重视透明度，突发时要及时告知进展与备选方案，让游客心里有数。' : '还没有投票——点击卡片上的「投这项」，看看你的选择对应哪一项改进建议。'}}",
    style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.65, wrap: true, valign: 'middle' },
  });
  const resetBtn = makeBtn({
    id: 'vot-reset',
    name: '重新投票按钮',
    label: '重新投票',
    x: 432,
    y: 184,
    width: 196,
    height: 46,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  addPressFeedback(resetBtn);
  const resetActions = (): Action[] => [
    act.setVar('tour_vote', ''),
    act.hide('vot-picked-a', 'fade'),
    act.hide('vot-picked-b', 'fade'),
    act.hide('vot-picked-c', 'fade'),
    act.hide('vot-picked-d', 'fade'),
    act.audio('tour-asset-click', false),
  ];
  interact(resetBtn, 'click', resetActions());

  const infoCard = group(
    [
      shape('roundRect', { id: 'vot-info-bg', name: '我的选择底板', x: 0, y: 0, width: 660, height: 250, radius: 24, fill: { type: 'solid', color: C.navy }, stroke: { color: C.navyLine, width: 2 }, shadow: darkCardShadow }),
      t({ id: 'vot-info-title', name: '我的选择标题', x: 26, y: 14, width: 400, height: 36, text: '你的选择', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      infoDynamic,
      resetBtn,
    ],
    { id: 'vot-info', name: '我的选择卡', x: 1140, y: 636, width: 660, height: 250 },
  );

  const deco = decoIcon('vot-deco', 'chartPie');
  const nav = navRow('vot', '进入下一章：综合闯关', 'tour-ch6', '点击卡片上的「投这项」投票；投完可点「重新投票」重选 · 按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('vot-footer', 24, '第五章 · 满意度投票');

  add(p, kicker, num, title, lead, ...voteCards, resultsCard, infoCard, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  voteCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 40, duration: 520 }));
  animate(resultsCard, 'slideInLeft', { startMode: 'delay', delay: 480, duration: 600 });
  animate(infoCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 600 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_vote', ''),
    act.hide('vot-picked-a', 'none'),
    act.hide('vot-picked-b', 'none'),
    act.hide('vot-picked-c', 'none'),
    act.hide('vot-picked-d', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这是一次课堂即时投票。参考往期 26 份问卷的示例数据：38% 的游客希望“讲解深度”再提升，27% 希望优化“时间节奏”，21% 关注“餐饮住宿”，14% 希望在“应急沟通”上更透明。请学生结合刚才学到的讲解、服务与应急内容，在四张卡片中选出自己最想先改进的一项并点击「投这项」；投完后右侧会显示对应占比与改进建议。请两位同学说说自己的选择与理由，再点击「重新投票」看看其他同学的选择。',
    goal: '通过投票回顾本课四个核心模块，并能说出自己最想改进的一项及具体做法。',
    points: [
      '讲解深度（38%）：积累景点故事与史料，讲出文化内涵。',
      '时间节奏（27%）：做“松弛有度”的时间表，减少无效排队。',
      '餐饮住宿（21%）：餐标与酒店提前踩点确认，问题早发现早协调。',
      '应急沟通（14%）：突发时及时告知进展与备选方案，让游客心里有数。',
    ],
    question: '如果让你给自己现在带的团打分，你最想先补哪一块短板？为什么？',
    answer: '开放题：引导学生把投票选项与自身实际联系起来，说出一个具体可执行的改进动作，例如“每天行前多准备一个景点故事”“提前和餐厅确认出餐时间”等。',
    operation: '点击四张卡片上的「投这项」进行投票，右侧“你的选择”会即时显示对应建议；点击「重新投票」可清空选择重新投；按 R 重置本页，按 F 切换全屏。',
    transition: '服务与沟通都过关了，下一章进入综合闯关：先是航班延误排序连点，再是打地鼠物资分配。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 突发排序连点

function buildOrderClickPage(): Page {
  const p = page('tour-order', '突发排序连点', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('ord-kicker', '闯关挑战 01 · ORDER CLICK');
  const num = pageNum('ord-num', 26);
  const title = pageTitle('ord-title', '突发排序连点：航班延误先做什么？');
  const lead = pageLead('ord-lead', '情景：航班临时延误 3 小时。请按正确处置顺序，依次点击 5 个步骤按钮；点错会抖动提示，可按 R 或「重新挑战」重来。');

  // 5 个乱序步骤按钮（stepIndex 为正确顺序的 0 基下标）
  const steps = [
    { slot: 0, stepIndex: 1, label: '说明延误 · 安抚团队' },
    { slot: 1, stepIndex: 4, label: '上报旅行社 · 留存凭证' },
    { slot: 2, stepIndex: 0, label: '核实航班 · 关注通知' },
    { slot: 3, stepIndex: 3, label: '调整行程 · 通知地接' },
    { slot: 4, stepIndex: 2, label: '保障餐宿 · 照顾老幼' },
  ];

  const bandChildren: SceneNode[] = [
    shape('roundRect', { id: 'ord-band-bg', name: '步骤排序区底板', x: 0, y: 0, width: 1680, height: 268, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
    t({ id: 'ord-band-title', name: '步骤排序区标题', x: 24, y: 14, width: 900, height: 32, text: '处置步骤（已打乱顺序 · 请按正确顺序依次点击）', style: { fontSize: 19, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];

  const stepButtons: ButtonNode[] = [];
  const stepChips: GroupNode[] = [];
  steps.forEach((step) => {
    const bx = 50 + step.slot * 320;
    const by = 74;
    const stepBtn = makeBtn({
      id: `ord-btn-${step.slot}`,
      name: `步骤按钮 ${step.slot + 1} · ${step.label}`,
      label: step.label,
      x: bx,
      y: by,
      width: 300,
      height: 88,
      tone: 'navy',
      fontSize: 20,
      hoverEffect: 'lift',
    });
    stepBtn.style.paddingX = 22;
    const shakeClip = animate(stepBtn, 'shake', { trigger: 'manual', duration: 420 });
    const chip = group(
      [
        shape('roundRect', { id: `ord-chip-${step.slot}-bg`, name: `步骤 ${step.stepIndex + 1} 完成底板`, x: 0, y: 0, width: 300, height: 88, radius: 22, fill: { type: 'solid', color: C.jadeSoft }, stroke: { color: C.jadeLine, width: 2.5 } }),
        t({ id: `ord-chip-${step.slot}-text`, name: `步骤 ${step.stepIndex + 1} 完成文字`, x: 0, y: 0, width: 300, height: 88, text: `✓ 第 ${step.stepIndex + 1} 步`, style: { fontSize: 26, fontWeight: 800, color: C.jadeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: `ord-chip-${step.slot}`, name: `完成标记 · 第 ${step.stepIndex + 1} 步`, x: bx, y: by, width: 300, height: 88, visible: false },
    );
    interact(stepBtn, 'click', [
      act.branch(
        when('tour_order', 'eq', String(step.stepIndex)),
        [
          act.addVar('tour_order', '1'),
          act.hide(stepBtn.id, 'fade'),
          act.show(chip.id, 'pop'),
          act.audio('tour-asset-click', false),
          act.branch(when('tour_order', 'gte', '5'), [
            act.show('ord-win', 'pop'),
            act.show('ord-confetti', 'none'),
            act.audio('tour-asset-success', false),
          ], []),
        ],
        [
          act.play(stepBtn.id, shakeClip.id),
          act.audio('tour-asset-click', false),
          act.show('ord-toast', 'pop'),
          act.wait(1500),
          act.hide('ord-toast', 'fade'),
        ],
      ),
    ]);
    stepButtons.push(stepBtn);
    stepChips.push(chip);
  });

  const resetBtn = makeBtn({
    id: 'ord-reset',
    name: '重新挑战按钮',
    label: '重新挑战',
    x: 1440,
    y: 18,
    width: 210,
    height: 46,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 18,
  });
  addPressFeedback(resetBtn);

  const resetActions = (sound = true): Action[] => [
    act.setVar('tour_order', '0'),
    act.show('ord-btn-0', 'fade'),
    act.show('ord-btn-1', 'fade'),
    act.show('ord-btn-2', 'fade'),
    act.show('ord-btn-3', 'fade'),
    act.show('ord-btn-4', 'fade'),
    act.hide('ord-chip-0', 'fade'),
    act.hide('ord-chip-1', 'fade'),
    act.hide('ord-chip-2', 'fade'),
    act.hide('ord-chip-3', 'fade'),
    act.hide('ord-chip-4', 'fade'),
    act.hide('ord-win', 'fade'),
    act.hide('ord-confetti', 'none'),
    act.hide('ord-toast', 'none'),
    ...(sound ? [act.audio('tour-asset-click', false)] : []),
  ];
  interact(resetBtn, 'click', resetActions());

  const toast = t({
    id: 'ord-toast',
    name: '顺序错误提示',
    x: 420,
    y: 188,
    width: 840,
    height: 46,
    text: '顺序不对：想一想，航班延误时第一步应该先做什么？',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 14,
    style: { fontSize: 18, fontWeight: 700, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  bandChildren.push(...stepButtons, ...stepChips, resetBtn, toast);
  const band = group(bandChildren, { id: 'ord-band', name: '步骤排序区', x: 120, y: 286, width: 1680, height: 268 });

  // 左下：进度与动态引导
  const progressCount = t({
    id: 'ord-progress-count',
    name: '处置进度计数（动态）',
    x: 24,
    y: 58,
    width: 760,
    height: 46,
    text: '已完成步骤：{{tour_order}} / 5',
    style: { fontSize: 30, fontWeight: 800, color: C.goldDeep, valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
  const progressGuide = t({
    id: 'ord-progress-guide',
    name: '处置步骤引导（动态）',
    x: 24,
    y: 112,
    width: 772,
    height: 112,
    text: "{{tour_order == '0' ? '第一步：先核实航班动态，确认延误时长与登机口变化，别急着带团离开。' : tour_order == '1' ? '第二步：向游客说明延误情况，先安抚情绪、稳定团队，再谈后续安排。' : tour_order == '2' ? '第三步：协调餐食与休息区，优先照顾老人和孩子，保存好消费凭证。' : tour_order == '3' ? '第四步：调整后续行程，通知地接社、餐厅与酒店，避免衔接断档。' : tour_order == '4' ? '第五步：上报旅行社，向航司索取航班延误证明并留存凭证，便于后续理赔。' : '五步全部完成！航班延误处置流程已掌握，彩带为你亮起。'}}",
    background: { type: 'solid', color: '#F4F9FC' },
    radius: 16,
    padding: 12,
    style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const progressNote = t({
    id: 'ord-progress-note',
    name: '处置口诀提示',
    x: 24,
    y: 240,
    width: 772,
    height: 30,
    text: '口诀：先核实、再安抚；保餐宿、调行程；最后上报留凭证。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const progressCard = group(
    [
      shape('roundRect', { id: 'ord-progress-bg', name: '处置进度底板', x: 0, y: 0, width: 820, height: 304, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'ord-progress-title', name: '处置进度标题', x: 24, y: 14, width: 760, height: 36, text: '航班延误处置进度', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      progressCount,
      progressGuide,
      progressNote,
    ],
    { id: 'ord-progress', name: '处置进度卡', x: 120, y: 574, width: 820, height: 304 },
  );

  // 右下：五步口诀卡
  const ruleItems = [
    '核实航班 · 关注通知',
    '说明延误 · 安抚团队',
    '保障餐宿 · 照顾老幼',
    '调整行程 · 通知地接',
    '上报旅行社 · 留存凭证',
  ];
  const ruleChildren: SceneNode[] = [
    shape('roundRect', { id: 'ord-rules-bg', name: '五步口诀底板', x: 0, y: 0, width: 840, height: 304, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
    icon({ id: 'ord-rules-icon', name: '五步口诀图标', x: 22, y: 16, width: 40, height: 40, icon: 'lightbulb', color: C.goldDeep, strokeWidth: 2.1 }),
    t({ id: 'ord-rules-title', name: '五步口诀标题', x: 72, y: 14, width: 700, height: 40, text: '航班延误处置五步口诀', style: { fontSize: 22, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  ruleItems.forEach((label, i) => {
    const rowY = 66 + i * 44;
    ruleChildren.push(
      t({ id: `ord-rules-no${i + 1}`, name: `口诀序号 ${i + 1}`, x: 28, y: rowY, width: 48, height: 34, text: pad2(i + 1), style: { fontSize: 19, fontWeight: 800, color: C.goldDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `ord-rules-t${i + 1}`, name: `口诀内容 ${i + 1}`, x: 84, y: rowY, width: 720, height: 34, text: label, style: { fontSize: 19, fontWeight: 600, color: '#5B4423', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  });
  const rulesCard = group(ruleChildren, { id: 'ord-rules', name: '五步口诀卡', x: 960, y: 574, width: 840, height: 304 });

  const winBanner = hiddenBanner({
    id: 'ord-win',
    name: '航班延误处置通关横幅',
    x: 330,
    y: 356,
    width: 1260,
    height: 128,
    iconName: 'trophy',
    accent: C.jadeDeep,
    bg: C.jadeSoft,
    stroke: C.jadeLine,
    title: '处置流程全部正确！',
    body: '航班延误五步：核实 → 安抚 → 保障 → 调整 → 上报。你已掌握突发延误处置流程，继续下一关！',
    titleColor: C.jadeDeep,
    bodyColor: C.body,
  });

  const confetti = effect({
    id: 'ord-confetti',
    name: '通关彩带',
    x: 120,
    y: 280,
    width: 1680,
    height: 320,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('ord-deco', 'clock');
  const nav = navRow('ord', '下一站：打地鼠物资分配', 'tour-whack', '按正确顺序依次点击 5 个步骤按钮；点错会抖动提示 · 按 R 重来 · 按 F 全屏');
  const footer = pageFooter('ord-footer', 26, '第六章 · 突发排序连点');

  add(p, kicker, num, title, lead, band, progressCard, rulesCard, winBanner, confetti, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(band, 'riseIn', { startMode: 'delay', delay: 260, duration: 600 });
  animate(progressCard, 'slideInLeft', { startMode: 'delay', delay: 360, duration: 600 });
  animate(rulesCard, 'slideInRight', { startMode: 'delay', delay: 400, duration: 600 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', resetActions(false));
  interact(p, 'keyDown', resetActions(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-whack')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '进入第六章综合闯关第一关。情景是航班临时延误 3 小时，请学生按正确顺序依次点击 5 个步骤按钮：第一步“核实航班 · 关注通知”，第二步“说明延误 · 安抚团队”，第三步“保障餐宿 · 照顾老幼”，第四步“调整行程 · 通知地接”，第五步“上报旅行社 · 留存凭证”。点对按钮会变成绿色的步骤标记，点错会抖动并在下方出现提示。左下角会实时显示已完成步骤数和每一步的要点，右下角是五步口诀卡供对照。五步全部完成后会弹出通关横幅并出现彩带。',
    goal: '按正确顺序完成航班延误的五步处置，理解“先核实安抚、再保障调整、最后上报留痕”的逻辑。',
    points: [
      '第一步：核实航班动态，确认延误时长与登机口变化。',
      '第二步：向游客说明情况，先安抚情绪、稳定团队。',
      '第三步：协调餐食与休息区，优先照顾老人和孩子。',
      '第四步：调整后续行程并通知地接社、餐厅与酒店。',
      '第五步：上报旅行社，索取航班延误证明并留存凭证。',
    ],
    question: '为什么“上报旅行社、留存凭证”放在最后一步，而不能省略？',
    answer: '上报能让旅行社及时掌握情况、协调资源并启动保险与理赔流程；延误证明和消费凭证是后续费用处理与理赔的依据，省略会让旅行社被动、游客的损失也难以补偿。',
    operation: '依次点击上方 5 个步骤按钮，顺序正确时按钮变为绿色“第 N 步”标记，点错按钮会抖动提示；点击右上角「重新挑战」或按 R 可重置；按 F 切换全屏。',
    transition: '第一关通关！下一关是打地鼠物资分配：用除法算出每组应得的应急药品份数，再敲满对应数量的地鼠。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 打地鼠物资分配

function buildWhackPage(): Page {
  const p = page('tour-whack', '打地鼠物资分配', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('whk-kicker', '闯关挑战 02 · WHACK-A-MOLE');
  const num = pageNum('whk-num', 27);
  const title = pageTitle('whk-title', '打地鼠物资分配：18 ÷ 3 = ？');
  const lead = pageLead('whk-lead', '应急药品 18 份平均分给 3 个小组，每组应得几份？先算出答案，再到右侧场地敲击对应数量的“地鼠”。');

  // 左侧：算式与状态卡
  const tipBtn = makeBtn({
    id: 'whk-tip-btn',
    name: '看提示按钮',
    label: '看提示',
    x: 24,
    y: 430,
    width: 230,
    height: 54,
    tone: 'ghost',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(tipBtn);
  interact(tipBtn, 'click', [
    act.show('whk-tipcard', 'pop'),
    act.audio('tour-asset-click', false),
  ]);
  const resetBtn = makeBtn({
    id: 'whk-reset-btn',
    name: '重新开始按钮',
    label: '重新开始',
    x: 274,
    y: 430,
    width: 230,
    height: 54,
    tone: 'gold',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(resetBtn);

  const resetActions = (sound = true): Action[] => [
    act.setVar('tour_whack_hits', '0'),
    act.show('whk-mole-0', 'fade'),
    act.show('whk-mole-1', 'fade'),
    act.show('whk-mole-2', 'fade'),
    act.show('whk-mole-3', 'fade'),
    act.show('whk-mole-4', 'fade'),
    act.show('whk-mole-5', 'fade'),
    act.show('whk-mole-6', 'fade'),
    act.show('whk-mole-7', 'fade'),
    act.show('whk-mole-8', 'fade'),
    act.hide('whk-win', 'fade'),
    act.hide('whk-confetti', 'none'),
    act.hide('whk-spark', 'none'),
    act.hide('whk-tipcard', 'fade'),
    ...(sound ? [act.audio('tour-asset-click', false)] : []),
  ];
  interact(resetBtn, 'click', resetActions());

  const cardChildren: SceneNode[] = [
    shape('roundRect', { id: 'whk-card-bg', name: '算式卡底板', x: 0, y: 0, width: 540, height: 600, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
    shape('roundRect', { id: 'whk-card-badge-bg', name: '关卡标签底板', x: 24, y: 20, width: 220, height: 34, radius: 17, fill: { type: 'solid', color: C.goldSoft } }),
    t({ id: 'whk-card-badge', name: '关卡标签文字', x: 24, y: 20, width: 220, height: 34, text: '闯关挑战 · 除法关', style: { fontSize: 16.5, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'whk-card-eq', name: '物资分配算式', x: 24, y: 68, width: 492, height: 52, text: '18 份应急药品 ÷ 3 个小组 = ?', style: { fontSize: 30, fontWeight: 800, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.25 } }),
    t({ id: 'whk-card-ask', name: '问题', x: 24, y: 130, width: 492, height: 40, text: '每组应分得几份药品？', style: { fontSize: 23, fontWeight: 700, color: C.navyDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'whk-card-desc', name: '玩法说明', x: 24, y: 176, width: 492, height: 56, text: '在右侧场地敲击“地鼠”：每敲 1 只代表分出 1 份，敲满答案数即通关。', style: { fontSize: 16.5, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
    t({ id: 'whk-count', name: '已敲击数量（动态）', x: 24, y: 250, width: 492, height: 62, text: '已敲击：{{tour_whack_hits}} 只地鼠', style: { fontSize: 30, fontWeight: 800, color: C.goldDeep, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
    t({ id: 'whk-state', name: '闯关状态提示（动态）', x: 24, y: 324, width: 492, height: 76, text: "{{tour_whack_hits == 0 ? '先算一算：18 ÷ 3 等于几？想好了再动手。' : tour_whack_hits < 6 ? '继续敲：每只地鼠代表 1 份药品，直到敲满答案数。' : '✓ 敲满 6 只 = 每组 6 份，18 ÷ 3 = 6，通关！'}}", background: { type: 'solid', color: '#F4F9FC' }, radius: 16, padding: 12, style: { fontSize: 18.5, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' } }),
    tipBtn,
    resetBtn,
    t({ id: 'whk-tipcard', name: '除法思路提示卡', x: 24, y: 508, width: 492, height: 56, text: '把 18 份平均分成 3 份，用除法：18 ÷ 3 = 6（份 / 组）。', visible: false, background: { type: 'solid', color: C.goldPale }, radius: 14, style: { fontSize: 17, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  const card = group(cardChildren, { id: 'whk-card', name: '算式与状态卡', x: 120, y: 280, width: 540, height: 600 });

  // 右侧：敲击场地
  const boardChildren: SceneNode[] = [
    shape('roundRect', { id: 'whk-board-bg', name: '地鼠场地底板', x: 0, y: 0, width: 1120, height: 630, radius: 28, fill: { type: 'solid', color: '#DCEAF3' }, stroke: { color: '#B7D3E4', width: 2.5 }, shadow: cardShadow }),
    t({ id: 'whk-board-title', name: '地鼠场地标题', x: 28, y: 16, width: 700, height: 36, text: '物资分配场地 · 点击地鼠敲击', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'whk-board-hint', name: '地鼠场地提示', x: 748, y: 16, width: 344, height: 36, text: '每敲 1 只 = 分出 1 份药品', style: { fontSize: 17, fontWeight: 600, color: C.teal, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];

  const moleButtons: ButtonNode[] = [];
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const mx = 200 + col * 260;
    const my = 96 + row * 190;
    boardChildren.push(
      shape('ellipse', { id: `whk-mound-${i}`, name: `土堆 ${i + 1}`, x: mx + 32, y: my + 78, width: 136, height: 34, fill: { type: 'solid', color: '#A9CBE0' }, opacity: 0.85 }),
    );
  }
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const mx = 200 + col * 260;
    const my = 96 + row * 190;
    const mole = makeBtn({
      id: `whk-mole-${i}`,
      name: `地鼠 ${i + 1}`,
      label: '敲一包',
      x: mx,
      y: my,
      width: 200,
      height: 96,
      tone: i % 2 === 0 ? 'gold' : 'navy',
      icon: 'briefcase',
      iconPosition: 'left',
      fontSize: 23,
    });
    const moleShake = animate(mole, 'shake', { trigger: 'manual', duration: 420 });
    interact(mole, 'click', [
      act.branch(
        when('tour_whack_hits', 'lt', '6'),
        [
          act.addVar('tour_whack_hits', '1'),
          act.show('whk-spark', 'none'),
          act.hide(mole.id, 'pop'),
          act.audio('tour-asset-click', false),
          act.branch(when('tour_whack_hits', 'gte', '6'), [
            act.show('whk-win', 'pop'),
            act.show('whk-confetti', 'none'),
            act.audio('tour-asset-success', false),
          ], []),
        ],
        [
          act.play(mole.id, moleShake.id),
          act.audio('tour-asset-click', false),
        ],
      ),
    ]);
    moleButtons.push(mole);
  }

  const spark = effect({
    id: 'whk-spark',
    name: '敲击星光',
    x: 170,
    y: 70,
    width: 780,
    height: 520,
    kind: 'sparkles',
    colors: [C.gold, C.aqua, C.jade, '#FFFFFF'],
    count: 18,
    speed: 1.1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  boardChildren.push(...moleButtons, spark);
  const board = group(boardChildren, { id: 'whk-board', name: '地鼠敲击场地', x: 700, y: 272, width: 1120, height: 630 });

  const winBanner = hiddenBanner({
    id: 'whk-win',
    name: '物资分配通关横幅',
    x: 760,
    y: 500,
    width: 1000,
    height: 140,
    iconName: 'trophy',
    accent: C.jadeDeep,
    bg: C.jadeSoft,
    stroke: C.jadeLine,
    title: '通关！18 ÷ 3 = 6 份 / 组',
    body: '你敲满了 6 只地鼠：18 份应急药品平均分给 3 个小组，每组 6 份。物资分配，心里有数！',
    titleColor: C.jadeDeep,
    bodyColor: C.body,
  });

  const confetti = effect({
    id: 'whk-confetti',
    name: '物资分配通关彩带',
    x: 120,
    y: 260,
    width: 1680,
    height: 660,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 48,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('whk-deco', 'briefcase');
  const nav = navRow('whk', '进入最后一章：收官认证', 'tour-ch7', '先算出 18 ÷ 3，再在右侧敲满对应数量的地鼠 · 按 R 重来 · 按 F 全屏');
  const footer = pageFooter('whk-footer', 27, '第六章 · 打地鼠物资分配');

  add(p, kicker, num, title, lead, card, board, winBanner, confetti, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(card, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(board, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', resetActions(false));
  interact(p, 'keyDown', resetActions(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-ch7')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '第二关把数学和带团实务结合起来：应急药品 18 份，要平均分给 3 个小组，每组应得几份？请学生先列式 18 ÷ 3 = 6（份 / 组），再到右侧场地敲击地鼠——每敲 1 只代表分出 1 份药品。左侧会实时显示已敲击数量和状态提示：敲满 6 只时弹出通关横幅并出现彩带，同时左侧提示“18 ÷ 3 = 6”。如果敲多了或想重来，可以按 R 或点「重新开始」。看不清思路时点「看提示」，会提示用除法平均分。',
    goal: '能用除法算出 18 ÷ 3 = 6，并在打地鼠游戏中用敲击数量表示平均分配的结果。',
    points: [
      '平均分用除法：总数 ÷ 份数 = 每份数，18 ÷ 3 = 6（份 / 组）。',
      '游戏要领：每敲 1 只地鼠代表分出 1 份，敲满 6 只通关。',
      '带团应用：应急物资、房间、餐位等平均分配都可用同样的方法核算。',
      '敲满后再点击会抖动提示，可按 R 或「重新开始」重来。',
    ],
    question: '如果变成 18 份药品分给 6 个小组，每组应得几份？',
    answer: '18 ÷ 6 = 3，每组 3 份。总数不变，份数变多，每份的数量就变少，这就是平均分中“份数越多、每份越少”的规律。',
    operation: '在右侧场地点击任意地鼠按钮敲击，每敲 1 只计数 +1，敲满 6 只自动通关；点击左侧「看提示」查看除法思路，点击「重新开始」或按 R 重置；按 F 切换全屏。',
    transition: '两关综合挑战全部通过！下一章是最后一章：用结业挑战检验今天学到的全流程。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 结业挑战

function buildFinalPage(): Page {
  const p = page('tour-final', '结业挑战', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kicker = pageKicker('fin-kicker', '结业认证 · FINAL CHALLENGE');
  const num = pageNum('fin-num', 29);
  const title = pageTitle('fin-title', '结业挑战：排序 + 判断，点亮金牌导游徽章');
  const lead = pageLead('fin-lead', '左侧把带团五步全流程排成正确顺序，右侧完成一道不可抗力费用处理选择题；两项都通过后点击「领取认证」。');

  // 左：带团全流程五步排序（计分题）
  const finSort = sortable({
    id: 'fin-sort',
    name: '带团全流程五步排序',
    x: 120,
    y: 280,
    width: 880,
    height: 540,
    prompt: '拖动排序：带团全流程五步（结业考点）',
    items: [
      { id: 'fin-step-1', text: '行前准备：核对行程单与应急物资' },
      { id: 'fin-step-2', text: '接站迎接：提前到站、举牌清点人数' },
      { id: 'fin-step-3', text: '景点讲解：动线有序、讲解互动' },
      { id: 'fin-step-4', text: '送站欢送：核对车次、清点行李' },
      { id: 'fin-step-5', text: '回访归档：满意度回访与团队复盘' },
    ],
    correctOrder: ['fin-step-1', 'fin-step-2', 'fin-step-3', 'fin-step-4', 'fin-step-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'tour_fin_sort',
    explanation: '带团全流程：行前准备 → 接站迎接 → 景点讲解 → 送站欢送 → 回访归档；入住用餐、购物休闲穿插其中，关键节点是接站、讲解、送站。',
    correctText: '五步顺序全对！带团全流程掌握了。',
    wrongText: '顺序还不对：先想一想行前、接站、讲解、送站、回访的先后。',
    style: {
      promptColor: C.navy,
      itemBg: C.card,
      itemBorder: C.rule,
      itemTextColor: '#12354C',
      activeBg: C.goldPale,
      activeBorder: C.goldDeep,
      correctColor: C.jade,
      wrongColor: C.coral,
      accent: C.navy,
      fontSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右：不可抗力费用处理选择题（计分题）
  const finQuiz = quiz({
    id: 'fin-quiz',
    name: '不可抗力费用处理选择题',
    x: 1040,
    y: 280,
    width: 760,
    height: 500,
    prefix: '结业判断 · 计分选择题',
    question: '因不可抗力导致行程变更，增加的费用和减少的费用应如何处理？',
    options: [
      { id: 'fin-q-a', text: '增加的费用由导游个人承担，减少的费用不退', correct: false },
      { id: 'fin-q-b', text: '合同变更增加的费用由旅游者承担，减少的费用退还旅游者', correct: true },
      { id: 'fin-q-c', text: '无论增加还是减少，费用一律由旅行社承担', correct: false },
      { id: 'fin-q-d', text: '增加的费用由旅行社承担，减少的费用归旅行社所有', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tour_fin_quiz',
    explanation: '《旅游法》规定：因不可抗力等影响行程，合同变更增加的费用由旅游者承担，减少的费用退还旅游者；危及人身财产安全的，旅行社应采取安全措施，因此支出的费用由双方分担。',
    correctText: '答对了！增加的费用由旅游者承担，减少的费用退还旅游者。',
    wrongText: '再想一想：谁受益谁承担，没有发生的费用要退还给旅游者。',
    style: {
      questionColor: C.navy,
      textColor: '#12354C',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F5F9FC',
      optionHoverBg: '#E3F0F8',
      accent: C.goldDeep,
      correctColor: C.jade,
      wrongColor: C.coral,
      fontSize: 18,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：认证领取卡
  const certDynamic = t({
    id: 'fin-cert-text',
    name: '认证领取状态（动态）',
    x: 72,
    y: 18,
    width: 476,
    height: 76,
    text: "{{tour_fin_sort == '1' && tour_fin_quiz == 'correct' ? '两项挑战全部通过！点击右侧「领取认证」，点亮金牌导游徽章。' : tour_fin_sort == '1' ? '排序已通过 ✓ 还差右侧选择题答对，就能领取认证。' : tour_fin_quiz == 'correct' ? '选择题已答对 ✓ 还差左侧排序通过，就能领取认证。' : '完成左侧排序并答对右侧选择题，即可领取「金牌导游」认证。'}}",
    style: { fontSize: 16.5, fontWeight: 600, color: C.goldInk, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const claimBtn = makeBtn({
    id: 'fin-claim',
    name: '领取认证按钮',
    label: '领取认证',
    x: 560,
    y: 36,
    width: 180,
    height: 40,
    tone: 'gold',
    icon: 'trophy',
    iconPosition: 'left',
    fontSize: 17,
  });
  addPressFeedback(claimBtn);
  const failActions = (): Action[] => [
    act.audio('tour-asset-click', false),
    act.show('fin-toast', 'pop'),
    act.wait(1800),
    act.hide('fin-toast', 'fade'),
  ];
  const passActions = (): Action[] => [
    act.hide('fin-toast', 'fade'),
    act.show('fin-cert-banner', 'pop'),
    act.show('fin-confetti', 'none'),
    act.audio('tour-asset-success', false),
  ];
  interact(claimBtn, 'click', [
    act.branch(
      when('tour_fin_sort', 'eq', '1'),
      [act.branch(when('tour_fin_quiz', 'eq', 'correct'), passActions(), failActions())],
      failActions(),
    ),
  ]);

  const certCard = group(
    [
      shape('roundRect', { id: 'fin-cert-bg', name: '认证领取卡底板', x: 0, y: 0, width: 760, height: 112, radius: 22, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'fin-cert-icon', name: '认证领取卡图标', x: 20, y: 36, width: 40, height: 40, icon: 'graduationCap', color: C.goldDeep, strokeWidth: 2.1 }),
      certDynamic,
      claimBtn,
    ],
    { id: 'fin-cert', name: '认证领取卡', x: 1040, y: 790, width: 760, height: 112 },
  );

  const toast = t({
    id: 'fin-toast',
    name: '认证未达标提示',
    x: 120,
    y: 836,
    width: 660,
    height: 42,
    text: '还没达标：左侧排序通过 + 右侧答对，才能领取认证哦！',
    visible: false,
    background: { type: 'solid', color: C.coralSoft },
    radius: 14,
    style: { fontSize: 17, fontWeight: 700, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const certBanner = hiddenBanner({
    id: 'fin-cert-banner',
    name: '金牌导游认证横幅',
    x: 360,
    y: 500,
    width: 1200,
    height: 140,
    iconName: 'trophy',
    accent: C.jadeDeep,
    bg: C.jadeSoft,
    stroke: C.jadeLine,
    title: '恭喜！已点亮「金牌导游」认证徽章',
    body: '结业挑战全部通过：带团全流程排序正确，不可抗力费用处理判断正确。愿你带出的每一团都平安、精彩、有温度！',
    titleColor: C.jadeDeep,
    bodyColor: C.body,
  });

  const confetti = effect({
    id: 'fin-confetti',
    name: '结业认证彩带',
    x: 120,
    y: 260,
    width: 1680,
    height: 660,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 48,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const deco = decoIcon('fin-deco', 'graduationCap');
  const nav = navRow('fin', '下一站：课堂小结', 'tour-summary', '完成左侧排序与右侧选择题后点「领取认证」 · 按 R 重置本页 · 按 F 全屏');
  const footer = pageFooter('fin-footer', 29, '第七章 · 结业挑战');

  add(p, kicker, num, title, lead, finSort, finQuiz, certCard, toast, certBanner, confetti, deco, ...nav.nodes, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(finSort, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 620 });
  animate(finQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(certCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 6800 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('tour_fin_sort', ''),
    act.setVar('tour_fin_quiz', ''),
    act.hide('fin-cert-banner', 'none'),
    act.hide('fin-confetti', 'none'),
    act.hide('fin-toast', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tour-summary')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '结业挑战由两部分组成。左侧是带团全流程五步排序，请学生把卡片拖成正确顺序：行前准备 → 接站迎接 → 景点讲解 → 送站欢送 → 回访归档，拖动后点提交检查。右侧是计分选择题：因不可抗力导致行程变更，合同变更增加的费用由旅游者承担，减少的费用退还旅游者（选 B）；这也提醒我们，遇到不可抗力要先保障安全、再按合同和法律规定处理费用。两项都通过后，点击「领取认证」按钮，会弹出“已点亮金牌导游认证徽章”横幅并出现彩带；若只通过一项，左下方会提示还差哪一项。',
    goal: '独立完成带团全流程排序与不可抗力费用处理判断，达成结业认证条件。',
    points: [
      '带团全流程：行前准备 → 接站迎接 → 景点讲解 → 送站欢送 → 回访归档。',
      '不可抗力费用：增加的费用由旅游者承担，减少的费用退还旅游者。',
      '危及人身财产安全时，旅行社应先采取安全措施，支出费用由双方分担。',
      '两项挑战都通过，才能领取「金牌导游」认证。',
    ],
    question: '为什么说“回访归档”不是可有可无的最后一步？',
    answer: '回访能收集游客真实评价、发现服务短板，归档则把行程单、票据、记录与反馈沉淀为经验；两者既是旅行社改进产品的依据，也是处理后续纠纷的重要凭证。',
    operation: '在左侧拖动五步卡片排序并点检查；在右侧选择题中点选答案；两项通过后点击「领取认证」触发认证横幅与彩带；按 R 重置本页，按 F 切换全屏。',
    transition: '结业挑战完成！最后一页，把今天学的四张要点卡和三句承诺带走。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结

function buildSummaryPage(): Page {
  const p = page('tour-summary', '带团心法复盘', { type: 'gradient', color: C.navyDeep, color2: C.navy, angle: 135 });

  // 背景光晕与装饰（3 个循环动画）
  const halo = shape('ellipse', {
    id: 'sum-halo',
    name: '金色光晕',
    x: 1180,
    y: 110,
    width: 600,
    height: 600,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });
  const decorA = icon({
    id: 'sum-decor-a',
    name: '装饰图标 · globe',
    x: 1640,
    y: 128,
    width: 140,
    height: 140,
    icon: 'globe',
    color: C.gold,
    strokeWidth: 1.5,
    opacity: 0.85,
  });
  const decorB = icon({
    id: 'sum-decor-b',
    name: '装饰图标 · flag',
    x: 1480,
    y: 136,
    width: 120,
    height: 120,
    icon: 'flag',
    color: C.aqua,
    strokeWidth: 1.8,
    rotation: 12,
    opacity: 0.8,
  });

  const kicker = pageKicker('sum-kicker', '带团复盘 · GUIDE LOG', true);
  const num = pageNum('sum-num', 30, true);
  const title = t({
    id: 'sum-title',
    name: '页面标题 · 课堂小结',
    x: 120,
    y: 134,
    width: 1500,
    height: 80,
    text: '把今天带走：金牌导游的五句心法',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.onDark, lineHeight: 1.22, valign: 'middle', wrap: false },
  });
  const lead = t({
    id: 'sum-lead',
    name: '课堂小结导语',
    x: 122,
    y: 220,
    width: 1520,
    height: 36,
    text: '恭喜完成 30 页学习！带走四张要点卡、三句承诺，并在右下方为今天的自己点个赞。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 四张要点卡
  const takeaways = [
    {
      iconName: 'layers',
      title: '流程走全',
      tag: '七步全流程 · 三个关键节点',
      body: '行前核对清单、接站提前 30 分钟、入住分房、景点讲解、购物自愿、送站清点、回访归档，每一步都有标准动作。',
    },
    {
      iconName: 'mic',
      title: '讲解有声',
      tag: '讲解四法 · 语速 180 字/分钟',
      body: '故事法、对比法、悬念法、体验法轮换使用；语速保持在 180 字 / 分钟左右，有停顿、有互动，讲解才有感染力。',
    },
    {
      iconName: 'shield',
      title: '安全有数',
      tag: '风险分级 · 五步处置 · 三句话',
      body: '风险分三级，处置讲先后；游客走失五步走，中暑先移到阴凉处；遇事先稳住，先保人身再谈行程。',
    },
    {
      iconName: 'file',
      title: '合规有度',
      tag: '六条红线 · 五步话术',
      body: '六条法规红线不能碰：合同先看清、变更先协商、购物先自愿；投诉处理“倾听、共情、核实、方案、跟进”，先处理情绪再处理事情。',
    },
  ];
  const cards: GroupNode[] = takeaways.map((item, i) => {
    const card = group(
      [
        shape('roundRect', { id: `sum-card-${i + 1}-bg`, name: `${item.title}卡片底板`, x: 0, y: 0, width: 390, height: 330, radius: 24, fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.onDarkLine, width: 2 }, shadow: darkCardShadow }),
        icon({ id: `sum-card-${i + 1}-icon`, name: `${item.title}图标`, x: 24, y: 22, width: 52, height: 52, icon: item.iconName, color: C.gold, strokeWidth: 2, background: { type: 'solid', color: '#0E4668' }, radius: 14 }),
        t({ id: `sum-card-${i + 1}-no`, name: `${item.title}序号`, x: 310, y: 26, width: 56, height: 36, text: pad2(i + 1), style: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: 700, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `sum-card-${i + 1}-title`, name: `${item.title}标题`, x: 24, y: 90, width: 342, height: 44, text: item.title, style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `sum-card-${i + 1}-tag`, name: `${item.title}关键词`, x: 24, y: 134, width: 342, height: 30, text: item.tag, style: { fontSize: 17, fontWeight: 600, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `sum-card-${i + 1}-body`, name: `${item.title}说明`, x: 24, y: 172, width: 342, height: 140, text: item.body, style: { fontSize: 16.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
      ],
      { id: `sum-card-${i + 1}`, name: `要点卡 · ${item.title}`, x: 120 + i * 430, y: 280, width: 390, height: 330 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 420 });
    animate(card, 'hoverLift');
    interact(card, 'click', [act.audio('tour-asset-click', false)]);
    return card;
  });

  // 左下：带走三句话
  const words = [
    '① 游客的安全与体验，永远排在行程前面。',
    '② 先处理情绪，再处理事情；先保人身，再谈行程。',
    '③ 合规是底线，专业是底气，温度是口碑。',
  ];
  const wordsChildren: SceneNode[] = [
    shape('roundRect', { id: 'sum-words-bg', name: '带走三句话底板', x: 0, y: 0, width: 760, height: 250, radius: 24, fill: { type: 'solid', color: C.goldPale }, stroke: { color: C.goldLine, width: 2.5 }, shadow: darkCardShadow }),
    icon({ id: 'sum-words-icon', name: '带走三句话图标', x: 22, y: 16, width: 40, height: 40, icon: 'bookmark', color: C.goldDeep, strokeWidth: 2.1 }),
    t({ id: 'sum-words-title', name: '带走三句话标题', x: 72, y: 14, width: 600, height: 40, text: '带走三句话', style: { fontSize: 23, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  words.forEach((line, i) => {
    wordsChildren.push(
      t({ id: `sum-words-l${i + 1}`, name: `承诺第 ${i + 1} 句`, x: 24, y: 66 + i * 56, width: 712, height: 44, text: line, style: { fontSize: 20, fontWeight: 600, color: '#5B4423', valign: 'middle', wrap: false, lineHeight: 1.4 } }),
    );
  });
  const wordsCard = group(wordsChildren, { id: 'sum-words', name: '带走三句话卡', x: 120, y: 636, width: 760, height: 250 });

  // 中下：点赞面板
  const likeBtn = makeBtn({
    id: 'sum-like-btn',
    name: '为今天的自己点赞按钮',
    label: '为今天的自己点赞',
    x: 24,
    y: 122,
    width: 372,
    height: 52,
    tone: 'gold',
    icon: 'thumbsUp',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(likeBtn);
  interact(likeBtn, 'click', [
    act.addVar('tour_likes', '1'),
    act.show('sum-spark', 'none'),
    act.audio('tour-asset-click', false),
    act.branch(when('tour_likes', 'gte', '3'), [
      act.show('sum-confetti', 'none'),
      act.audio('tour-asset-success', false),
    ], []),
  ]);
  const likeCard = group(
    [
      shape('roundRect', { id: 'sum-like-bg', name: '点赞面板底板', x: 0, y: 0, width: 420, height: 250, radius: 24, fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.onDarkLine, width: 2 }, shadow: darkCardShadow }),
      t({ id: 'sum-like-title', name: '点赞面板标题', x: 24, y: 14, width: 372, height: 36, text: '为今天的自己点赞', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'sum-like-count', name: '点赞计数（动态）', x: 24, y: 54, width: 372, height: 54, text: '今日课堂点赞：{{tour_likes}}', style: { fontSize: 27, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      likeBtn,
      t({ id: 'sum-like-note', name: '点赞说明（动态）', x: 24, y: 188, width: 372, height: 46, text: "{{tour_likes == 0 ? '点一下，为坚持学完 30 页的自己鼓个掌。' : tour_likes < 3 ? '再点一下，赞越多，星星越亮！' : '赞满 3 次！愿你带着这份热情走上带团岗位。'}}", style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
    ],
    { id: 'sum-like', name: '点赞面板', x: 900, y: 636, width: 420, height: 250 },
  );

  // 右下：后续操作
  const restartBtn = makeBtn({
    id: 'sum-restart',
    name: '再学一遍按钮',
    label: '再学一遍',
    x: 24,
    y: 58,
    width: 412,
    height: 50,
    tone: 'dark',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(restartBtn);
  interact(restartBtn, 'click', [act.restart()]);
  const coverBtn = makeBtn({
    id: 'sum-cover',
    name: '回到封面按钮',
    label: '回到封面',
    x: 24,
    y: 120,
    width: 412,
    height: 50,
    tone: 'dark',
    icon: 'home',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(coverBtn);
  interact(coverBtn, 'click', [act.goto('tour-cover')]);
  const fullBtn = makeBtn({
    id: 'sum-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 24,
    y: 182,
    width: 412,
    height: 50,
    tone: 'gold',
    icon: 'monitor',
    iconPosition: 'left',
    fontSize: 19,
  });
  addPressFeedback(fullBtn);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  const actionsCard = group(
    [
      shape('roundRect', { id: 'sum-actions-bg', name: '后续操作底板', x: 0, y: 0, width: 460, height: 250, radius: 24, fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.onDarkLine, width: 2 }, shadow: darkCardShadow }),
      t({ id: 'sum-actions-title', name: '后续操作标题', x: 24, y: 14, width: 412, height: 36, text: '接下来，你可以', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      restartBtn,
      coverBtn,
      fullBtn,
    ],
    { id: 'sum-actions', name: '后续操作面板', x: 1360, y: 636, width: 460, height: 250 },
  );

  const thanks = t({
    id: 'sum-thanks',
    name: '结课致谢',
    x: 120,
    y: 906,
    width: 1680,
    height: 44,
    text: '谢谢参与 · 愿你带出的每一团，都平安、精彩、有温度',
    style: { fontSize: 23, fontWeight: 600, color: C.gold, align: 'center', valign: 'middle', letterSpacing: 2, wrap: false, lineHeight: 1.3 },
  });

  const spark = effect({
    id: 'sum-spark',
    name: '点赞星光',
    x: 900,
    y: 636,
    width: 420,
    height: 250,
    kind: 'sparkles',
    colors: [C.gold, C.aqua, '#FFFFFF'],
    count: 16,
    speed: 1.1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const confetti = effect({
    id: 'sum-confetti',
    name: '课堂结课彩带',
    x: 120,
    y: 200,
    width: 1680,
    height: 720,
    kind: 'confetti',
    colors: [C.gold, C.aqua, C.jade, C.coral, '#FFFFFF'],
    count: 52,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const footer = pageFooter('sum-footer', 30, '课堂小结', true);

  add(p, halo, decorA, decorB, kicker, num, title, lead, ...cards, wordsCard, likeCard, actionsCard, thanks, spark, confetti, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(decorA, 'spinLoop', { startMode: 'delay', delay: 0, duration: 56000, easing: 'linear' });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 200 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 50, duration: 560 }));
  animate(wordsCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(likeCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(actionsCard, 'riseIn', { startMode: 'delay', delay: 580, duration: 560 });
  animate(thanks, 'fadeIn', { startMode: 'delay', delay: 660, duration: 560 });
  animate(decorB, 'float', { startMode: 'delay', delay: 260, duration: 6000 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 720, duration: 420 });

  const resetLikes = (): Action[] => [
    act.setVar('tour_likes', '0'),
    act.hide('sum-spark', 'none'),
    act.hide('sum-confetti', 'none'),
  ];
  interact(p, 'pageEnter', resetLikes());
  interact(p, 'keyDown', resetLikes(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '最后一页，把今天的内容收成四张卡和三句话。请学生依次点击四张要点卡复习：流程走全——带团七步、接站提前 30 分钟；讲解有声——讲解四法、语速约 180 字 / 分钟；安全有数——风险分级、走失五步、中暑先降温；合规有度——六条红线、投诉处理五步。然后齐读“带走三句话”：游客的安全与体验永远排在行程前面；先处理情绪再处理事情，先保人身再谈行程；合规是底线，专业是底气，温度是口碑。最后请学生为今天的自己点赞：点 1 下出现星光，赞满 3 次会触发彩带；也可以选择“再学一遍”“回到封面”或“全屏演示”。',
    goal: '回顾全课四个核心模块，带走三句职业承诺，并为后续复习选择合适入口。',
    points: [
      '流程走全：行前准备、接站迎接、入住用餐、景点讲解、购物休闲、送站欢送、回访归档。',
      '讲解有声：故事法、对比法、悬念法、体验法；语速约 180 字 / 分钟。',
      '安全有数：风险分级、走失五步、中暑处置、先保人身及时报告。',
      '合规有度：六条法规红线、投诉处理五步话术、三个“不能说”。',
      '三句承诺：安全与体验优先；先处理情绪再处理事情；合规是底线、专业是底气、温度是口碑。',
    ],
    question: '今天学的四张要点卡里，你觉得哪一张最需要在第一次带团前再复习一遍？为什么？',
    answer: '开放题：引导学生结合自身情况选择并说出理由，例如“安全有数”，因为第一次带团面对突发情况容易紧张，提前记牢风险分级和走失五步能稳住局面。',
    operation: '点击四张要点卡可直接听到点击反馈并加深记忆；点击「为今天的自己点赞」累计点赞（赞满 3 次触发彩带）；点击「再学一遍」从封面重新开始，点击「回到封面」跳转首页，点击「全屏演示」切换全屏；按 R 重置点赞，按 F 切换全屏。',
    transition: '本课到此结束：愿你把带团全流程记在心里，把安全与温度带在路上。',
  });
  return p;
}

// ================================================================ 章节过场配置

function tourChapterConfigs(): ChapterConfig[] {
  return [
    {
      pageId: 'tour-ch1',
      name: '章节一 · 导学与目标',
      chapterNo: 1,
      globalIndex: 2,
      kicker: 'CHAPTER 01 · 导学与目标',
      title: '导学与目标',
      subtitle: '认识导游岗位与带团全流程',
      desc: '导游不只是“带路的”，更是文化传播者、行程管家、安全守护者与消费顾问。本关认识岗位角色，走通带团七步全流程。',
      tasks: ['说清导游的四种角色与五项核心能力', '记住带团七步全流程与三个关键节点', '独立完成行前核对与欢迎词填空', '了解本课评分规则与徽章任务'],
      hotspots: [
        { label: '课程地图', tip: '全课 7 章 30 页、约 60 分钟：导学 → 讲解 → 服务 → 安全 → 合规 → 综合闯关 → 收官认证。', color: C.gold },
        { label: '评分规则', tip: '9 道计分题计入得分：填空、连线、排序与选择题；答错可重试 3 次，使用提示会影响“零提示”类徽章。', color: C.aqua },
        { label: '徽章任务', tip: '共 8 枚徽章：微笑接团、线路规划师、零提示达人、金牌讲解员、连击达人、应急指挥官、资深导游、金牌导游。', color: C.coral },
      ],
      ctaLabel: '开始：认识四个角色',
      ctaPageId: 'tour-role',
      skipLabel: '直接看全流程',
      skipPageId: 'tour-flow',
      decorA: 'globe',
      decorB: 'flag',
      notes: {
        script: '欢迎来到「金牌导游实务：带团全流程与应急处理」。本课共 30 页 · 约 60 分钟，分 7 个章节：导学与目标、讲解艺术、服务规范、安全与应急、合规与沟通、综合闯关、收官认证。开场先请学生思考：如果今天第一次接团，你最先要做的三件事是什么？然后点击三个热点，了解课程地图、评分规则与徽章任务。',
        goal: '明确本课学习目标、章节地图、评分规则与 8 枚徽章任务。',
        points: ['全课 7 章 30 页，约 60 分钟。', '四个核心模块：岗位与流程、讲解艺术、服务规范、安全与合规。', '9 道计分题计入成绩，使用提示会影响“零提示”类徽章。', '8 枚徽章：从微笑接团到金牌导游。'],
        question: '你认为一名金牌导游最重要的能力是什么？',
        answer: '开放题：可以引导学生说出讲解表达、应急处置、组织协调、沟通共情或法规素养，并说明理由；下一页会用五项核心能力雷达图具体分析。',
        operation: '点击页面上的三个圆形热点分别查看课程地图、评分规则与徽章任务；点击「开始：认识四个角色」进入第一站，或点击「直接看全流程」跳到带团七步。按 F 切换全屏。',
        transition: '先认识岗位：导游到底扮演哪四种角色？',
      },
    },
    {
      pageId: 'tour-ch2',
      name: '章节二 · 讲解艺术',
      chapterNo: 2,
      globalIndex: 7,
      kicker: 'CHAPTER 02 · 讲解艺术',
      title: '讲解艺术',
      subtitle: '讲解方法、文化传播与线路设计',
      desc: '讲解不是背导游词。四法轮换、语速得当、文化讲准、线路排顺，才能让风景“活起来”。',
      tasks: ['掌握故事、对比、悬念、体验四种讲解方法', '拖动语速滑块找到 180 字 / 分钟的舒适节奏', '完成 5 组地方文化连线并读懂一日游线路'],
      hotspots: [
        { label: '四法要点', tip: '故事法讲人情、对比法造记忆、悬念法引好奇、体验法促参与，四种方法在同一景点轮换使用。', color: C.gold },
        { label: '语速标准', tip: '讲解语速约 180 字 / 分钟为宜；低于 150 偏慢、高于 210 偏快，重要数字与转折处要停顿。', color: C.aqua },
        { label: '线路原则', tip: '一日游线路设计三原则：强度适中、动线顺畅、留足体验时间，并预留 1–2 小时弹性。', color: C.coral },
      ],
      ctaLabel: '开始：讲解四法',
      ctaPageId: 'tour-speak',
      skipLabel: '直接去连线配对',
      skipPageId: 'tour-culture',
      decorA: 'mic',
      decorB: 'sparkles',
      notes: {
        script: '第二章进入讲解艺术。讲解不是背导游词：故事法、对比法、悬念法、体验法要轮换使用；语速一般控制在 180 字 / 分钟左右；讲地方文化要讲准关键词；设计一日游线路要兼顾强度与体验。点击三个热点，先了解四法要点、语速标准与线路原则。',
        goal: '了解讲解四法、语速标准与线路设计原则，为三页互动练习做准备。',
        points: ['讲解四法：故事法、对比法、悬念法、体验法。', '语速约 180 字 / 分钟，可在 120–260 之间调节体会差异。', '地方文化要讲准关键词，不杜撰、不低俗。', '线路设计：控制强度、留足体验、动线顺畅。'],
        question: '同一处景点，为什么不同的导游讲出来差别很大？',
        answer: '差别在于讲解方法、文化积累与互动设计：是否把知识点变成故事、是否用对比制造记忆点、是否设置悬念与体验，以及语速、停顿、眼神交流是否得当。',
        operation: '点击三个热点查看四法要点、语速标准与线路原则；点击「开始：讲解四法」或「直接去连线配对」。按 F 切换全屏。',
        transition: '先从四张翻转卡开始，看看四种讲解方法各自怎么用。',
      },
    },
    {
      pageId: 'tour-ch3',
      name: '章节三 · 服务规范',
      chapterNo: 3,
      globalIndex: 11,
      kicker: 'CHAPTER 03 · 服务规范',
      title: '服务规范',
      subtitle: '游客需求与吃住行游购娱服务',
      desc: '同样的线路，不同的游客有不同的期待。先识别需求，再把“吃住行游购娱”每个环节做扎实。',
      tasks: ['根据游客类型配对对应的服务重点', '说出吃住行游购娱六环节服务标准', '完成文明旅游找错与导游术语翻牌挑战'],
      hotspots: [
        { label: '游客画像', tip: '银发团重节奏与安全，亲子团重趣味与互动，研学团重知识收获，商务团重效率与品质。', color: C.gold },
        { label: '服务六要素', tip: '吃：确认餐标口味；住：分房安全；行：车况车速；游：动线讲解；购：自愿明示；娱：安全有序。', color: C.aqua },
        { label: '文明旅游', tip: '引导游客不刻画文物、自觉排队、尊重当地习俗；导游要以身作则、及时提醒。', color: C.coral },
      ],
      ctaLabel: '开始：游客类型配对',
      ctaPageId: 'tour-needs',
      skipLabel: '直接去服务规范',
      skipPageId: 'tour-service',
      decorA: 'heart',
      decorB: 'briefcase',
      notes: {
        script: '第三章关注服务规范。同样的线路，不同游客的期待不同：银发团要稳、亲子团要趣、研学团要学、商务团要效率。服务要覆盖吃住行游购娱六个环节，文明旅游引导要见缝插针。点击热点了解游客画像、服务六要素与文明旅游要点。',
        goal: '建立“先识别需求、再提供服务”的服务意识，了解吃住行游购娱六环节标准。',
        points: ['四类常见游客：银发团、亲子团、研学团、商务团。', '吃住行游购娱六环节都有服务标准。', '文明旅游引导：不刻画、守秩序、护文物。', '服务有温度，也有边界与红线。'],
        question: '接待银发团和亲子团，行程安排最大的不同是什么？',
        answer: '银发团重节奏与安全：行程要松、多休息、备常用药、提醒防滑防走失；亲子团重趣味与互动：多安排体验环节、注意儿童安全与用餐口味、控制排队时间。',
        operation: '点击三个热点查看游客画像、服务六要素与文明旅游要点；点击「开始：游客类型配对」或「直接去服务规范」。按 F 切换全屏。',
        transition: '先做一个小配对：看看四类游客分别最在意什么。',
      },
    },
    {
      pageId: 'tour-ch4',
      name: '章节四 · 安全与应急',
      chapterNo: 4,
      globalIndex: 16,
      kicker: 'CHAPTER 04 · 安全与应急',
      title: '安全与应急',
      subtitle: '风险分级、处置流程与情景决策',
      desc: '安全是导游的底线。风险先分级、处置讲先后，遇到突发状况，你的“第一步”决定全局。',
      tasks: ['记住三级风险与安全三原则', '按正确顺序完成游客走失五步处置', '在三个情景中选对第一步并完成限时快问快答'],
      hotspots: [
        { label: '风险分级', tip: '高风险：受伤、失踪、交通事故；中风险：天气突变、身体不适；低风险：物品遗失、口味不合、排队久。', color: C.gold },
        { label: '处置顺序', tip: '自然风险预防为先，突发事件先保人身，事后第一时间报告旅行社并留存凭证。', color: C.aqua },
        { label: '情景决策', tip: '决策口诀：先保人身安全 → 再稳情绪 → 及时报告 → 按预案处置。', color: C.coral },
      ],
      ctaLabel: '开始：安全底线',
      ctaPageId: 'tour-safety',
      skipLabel: '直接去情景决策',
      skipPageId: 'tour-branch',
      decorA: 'shield',
      decorB: 'warning',
      notes: {
        script: '第四章是安全与应急，也是全课重点。带团风险要分级：高风险、中风险、低风险；处置原则是预防为先、先保人身、及时报告。游客走失有五步，中暑先转移到阴凉通风处，情景决策要选对第一步，限时快问快答检验反应。',
        goal: '掌握风险分级、应急处置流程与情景决策方法。',
        points: ['三级风险：高风险、中风险、低风险。', '三原则：预防为先、先保人身、及时报告。', '走失五步：确认安抚 → 广播监控 → 报告报警 → 分工寻找 → 核对复盘。', '情景决策：先保人身 → 再稳情绪 → 及时报告 → 按预案处置。'],
        question: '为什么“及时报告”不会显得导游不专业？',
        answer: '及时报告是职责与预案的要求，能让旅行社第一时间调动资源、启动保险与支援；隐瞒不报才可能延误处置、扩大损失。',
        operation: '点击三个热点查看风险分级、处置顺序与情景决策要点；点击「开始：安全底线」或「直接去情景决策」。按 F 切换全屏。',
        transition: '先看风险分布图和三级风险表，把安全底线立起来。',
      },
    },
    {
      pageId: 'tour-ch5',
      name: '章节五 · 合规与沟通',
      chapterNo: 5,
      globalIndex: 21,
      kicker: 'CHAPTER 05 · 合规与沟通',
      title: '合规与沟通',
      subtitle: '法规红线、投诉处理与满意度',
      desc: '法规红线不能碰，投诉处理有章法。先处理情绪、再处理事情，用五步话术化解游客的不满。',
      tasks: ['说出六条法规红线与合规自检三问', '掌握投诉处理五步话术与三个“不能说”', '完成投诉填空并参与满意度课堂投票'],
      hotspots: [
        { label: '法规红线', tip: '六条红线：擅自变更行程、指定购物场所、索要小费、兜售物品、擅自增减项目、欺骗胁迫消费。', color: C.gold },
        { label: '投诉五步', tip: '倾听 → 共情 → 核实 → 方案 → 跟进；先处理情绪，再处理事情。', color: C.aqua },
        { label: '投票反馈', tip: '课堂投票参考往期 26 份问卷：讲解深度 38%、时间节奏 27%、餐饮住宿 21%、应急沟通 14%。', color: C.coral },
      ],
      ctaLabel: '开始：法规红线',
      ctaPageId: 'tour-law',
      skipLabel: '直接去投诉话术',
      skipPageId: 'tour-complaint',
      decorA: 'file',
      decorB: 'lock',
      notes: {
        script: '第五章讲合规与沟通。导游执业有六条法规红线不能碰；带团前用合规自检三问看清合同、协商变更、坚持自愿；游客投诉按“倾听、共情、核实、方案、跟进”五步处理，记住三个“不能说”。',
        goal: '掌握六条法规红线、投诉处理五步话术与满意度反馈方法。',
        points: ['六条红线：擅自变更行程、指定购物场所、索要小费、兜售物品、擅自增减项目、欺骗胁迫消费。', '投诉五步：倾听 → 共情 → 核实 → 方案 → 跟进。', '三个“不能说”：不是我们的责任 / 别人都没意见 / 你去找旅行社。', '关键数字：投诉时效 90 天；重大投诉 30 分钟口头上报、24 小时书面提交。'],
        question: '游客在车上抱怨“导游就知道带我们买东西”，你该如何回应？',
        answer: '先共情不争辩：“让您有这样的感受，是我们工作没做到位”；再说明行程中的购物安排均为合同约定的自愿项目，不强制、不指定场所；最后感谢监督并请游客继续提出建议。',
        operation: '点击三个热点查看法规红线、投诉五步与投票反馈要点；点击「开始：法规红线」或「直接去投诉话术」。按 F 切换全屏。',
        transition: '先看六条红线，再练投诉话术与课堂投票。',
      },
    },
    {
      pageId: 'tour-ch6',
      name: '章节六 · 综合闯关',
      chapterNo: 6,
      globalIndex: 25,
      kicker: 'CHAPTER 06 · 综合闯关',
      title: '综合闯关',
      subtitle: '排序连点与打地鼠双关挑战',
      desc: '两关综合挑战：先把航班延误五步处置按顺序点出来，再用除法算出物资分配、敲满地鼠。',
      tasks: ['按顺序点出航班延误五步处置', '用除法算出 18 ÷ 3 = 6 份 / 组', '敲满 6 只地鼠完成物资分配'],
      hotspots: [
        { label: '第一关', tip: '航班延误五步连点：核实航班 → 说明延误 → 保障餐宿 → 调整行程 → 上报留存。', color: C.gold },
        { label: '第二关', tip: '18 份应急药品平均分给 3 组，18 ÷ 3 = 6（份 / 组），在右侧敲满 6 只地鼠。', color: C.aqua },
        { label: '闯关要领', tip: '两关都不计分、可无限重来：按 R 重置，答错会抖动提示，右下角口诀卡可对照。', color: C.coral },
      ],
      ctaLabel: '开始：突发排序连点',
      ctaPageId: 'tour-order',
      skipLabel: '直接去打地鼠',
      skipPageId: 'tour-whack',
      decorA: 'fire',
      decorB: 'trophy',
      notes: {
        script: '第六章是综合闯关，两关检验你的流程熟练度与现场反应。第一关航班延误处置排序连点：核实航班 → 说明延误 → 保障餐宿 → 调整行程 → 上报留存。第二关打地鼠物资分配：18 份应急药品平均分给 3 个小组，每组 6 份，敲满 6 只地鼠通关。',
        goal: '在游戏化挑战中熟练完成突发处置排序与应急物资平均分配。',
        points: ['航班延误五步：核实 → 安抚 → 保障 → 调整 → 上报。', '18 ÷ 3 = 6（份 / 组），平均分用除法。', '两关都可按 R 重置，答错会有即时提示。'],
        question: '两关分别对应今天学的哪部分知识？',
        answer: '第一关对应第四章的应急处置流程（把步骤按先后顺序排对）；第二关把数学平均分用到应急物资分配场景中，体现带团中的实际问题解决。',
        operation: '点击三个热点查看两关要点与闯关要领；点击「开始：突发排序连点」或「直接去打地鼠」。按 F 切换全屏。',
        transition: '先进入第一关：航班延误，五步排序连点。',
      },
    },
    {
      pageId: 'tour-ch7',
      name: '章节七 · 收官认证',
      chapterNo: 7,
      globalIndex: 28,
      kicker: 'CHAPTER 07 · 收官认证',
      title: '收官认证',
      subtitle: '全流程结业挑战与课堂小结',
      desc: '最后一步：把带团全流程排成正确顺序，答对不可抗力费用处理题，点亮属于你的“金牌导游”认证。',
      tasks: ['完成带团全流程五步排序', '答对不可抗力费用处理选择题', '领取金牌导游认证并回顾课堂小结'],
      hotspots: [
        { label: '认证条件', tip: '左侧带团全流程排序通过 + 右侧不可抗力费用选择题答对，才能点击「领取认证」。', color: C.gold },
        { label: '费用原则', tip: '不可抗力导致行程变更：增加的费用由旅游者承担，减少的费用退还旅游者。', color: C.aqua },
        { label: '复盘要点', tip: '课堂小结用四张要点卡和“三句承诺”帮你把今天的内容带走。', color: C.coral },
      ],
      ctaLabel: '开始：结业挑战',
      ctaPageId: 'tour-final',
      skipLabel: '直接看课堂小结',
      skipPageId: 'tour-summary',
      decorA: 'graduationCap',
      decorB: 'star',
      notes: {
        script: '最后一章是收官认证。先看认证条件：左侧带团全流程五步排序通过，右侧不可抗力费用处理选择题答对，才能点击「领取认证」点亮金牌导游徽章。再看费用原则与复盘要点，最后进入课堂小结。',
        goal: '了解结业认证的达标条件，回顾不可抗力费用处理原则。',
        points: ['认证条件：排序通过 + 选择题答对。', '不可抗力费用：增加的费用由旅游者承担，减少的费用退还旅游者。', '复盘要点：流程、讲解、安全、合规四张卡。'],
        question: '如果本次结业挑战只通过了一项，你打算怎么补？',
        answer: '开放题：排序未过可回看第二章之后的带团七步流程（第 4 页）并重新挑战；选择题未过可回看第五章法规红线与合同（第 22 页）再重新挑战。',
        operation: '点击三个热点查看认证条件、费用原则与复盘要点；点击「开始：结业挑战」或「直接看课堂小结」。按 F 切换全屏。',
        transition: '带着信心进入最后一站：结业挑战。',
      },
    },
  ];
}

// ================================================================ 模板装配

/** 创建「金牌导游实务：带团全流程与应急处理」项目（30 页，约 60 分钟） */
export function createTourGuideTemplate(): Project {
  const chapters = tourChapterConfigs();
  const ch = (no: number): ChapterConfig => chapters[no - 1];

  // 内嵌素材：3 张原创 SVG 图示 + 3 个提示音变体
  const assetHero = svgAsset({ id: 'tour-asset-hero', name: '封面主视觉-带团航线.svg', svg: TOUR_HERO_SVG });
  const assetFlow = svgAsset({ id: 'tour-asset-flow', name: '带团七步航线图.svg', svg: TOUR_FLOW_SVG });
  const assetRoute = svgAsset({ id: 'tour-asset-route', name: '一日游线路示意图.svg', svg: TOUR_ROUTE_SVG });
  const audioChime = chimeAsset({ id: 'tour-asset-chime', name: '点击铃声.wav', variant: 'chime' });
  const audioSuccess = chimeAsset({ id: 'tour-asset-success', name: '成功反馈音.wav', variant: 'success' });
  const audioClick = chimeAsset({ id: 'tour-asset-click', name: '轻点提示音.wav', variant: 'click' });

  const variables = vars(
    ['tour_sound', 'off'],
    ['tour_role', ''],
    ['tour_step', '0'],
    ['tour_prep', '0'],
    ['tour_welcome_blank', ''],
    ['tour_speed', '180'],
    ['tour_culture_match', ''],
    ['tour_route_hours', '6'],
    ['tour_needs_match', ''],
    ['tour_finderr', '0'],
    ['tour_memory', '0'],
    ['tour_mem1', '0'],
    ['tour_mem2', '0'],
    ['tour_mem3', '0'],
    ['tour_mem4', '0'],
    ['tour_mem5', '0'],
    ['tour_mem6', '0'],
    ['tour_emsort', ''],
    ['tour_branch_1', ''],
    ['tour_branch_2', ''],
    ['tour_branch_3', ''],
    ['tour_quiz_1', ''],
    ['tour_quiz_2', ''],
    ['tour_law_pick', '0'],
    ['tour_law_quiz', ''],
    ['tour_cmp_blank', ''],
    ['tour_vote', ''],
    ['tour_order', '0'],
    ['tour_whack_hits', '0'],
    ['tour_fin_sort', ''],
    ['tour_fin_quiz', ''],
    ['tour_likes', '0'],
  );

  const pages: Page[] = [
    buildCoverPage(),
    buildChapterPage(ch(1)),
    buildRolePage(),
    buildFlowPage(),
    buildPrepPage(),
    buildWelcomePage(),
    buildChapterPage(ch(2)),
    buildSpeakPage(),
    buildCulturePage(),
    buildRoutePage(),
    buildChapterPage(ch(3)),
    buildNeedsPage(),
    buildServicePage(),
    buildFindErrPage(),
    buildMemoryPage(),
    buildChapterPage(ch(4)),
    buildSafetyPage(),
    buildEmergencySortPage(),
    buildBranchPage(),
    buildTimedQuizPage(),
    buildChapterPage(ch(5)),
    buildLawPage(),
    buildComplaintPage(),
    buildVotePage(),
    buildChapterPage(ch(6)),
    buildOrderClickPage(),
    buildWhackPage(),
    buildChapterPage(ch(7)),
    buildFinalPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '金牌导游实务：带团全流程与应急处理',
    description: '文旅服务岗位培训互动课件：30 页 · 约 60 分钟，7 个章节覆盖导游岗位认知、带团七步全流程、讲解四法、吃住行游购娱服务规范、风险分级与应急处置、法规红线与投诉处理，内置连线配对、找错、翻牌、排序、限时快问快答、情景分支、投票、排序连点、打地鼠等 10 个互动挑战。',
    templateId: 'tour-guide',
    pages,
    variables,
    assets: [assetHero, assetFlow, assetRoute, audioChime, audioSuccess, audioClick],
  });

  return applyTemplateGameFeel(project, {
    theme: 'calm',
    badges: [
      badge('tour-badge-greet', '微笑接团', '连续 2 题首次作答即正确', 'heart', { kind: 'firstTryStreak', count: 2 }),
      badge('tour-badge-route', '线路规划师', '前 4 道计分题首答正确率达 80%', 'globe', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 4 }),
      badge('tour-badge-quiet', '零提示达人', '3 道计分题不用提示且全对', 'star', { kind: 'noHintPerfect', minQuestions: 3 }),
      badge('tour-badge-score', '金牌讲解员', '累计得分达到 600 分', 'trophy', { kind: 'scoreAtLeast', points: 600 }),
      badge('tour-badge-combo', '连击达人', '最高连击达到 3 连', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('tour-badge-safety', '应急指挥官', '答错后重试并答对 1 题', 'shield', { kind: 'retryRecovery', count: 1 }),
      badge('tour-badge-level', '资深导游', '等级达到 2 级', 'graduationCap', { kind: 'levelAtLeast', level: 2 }),
      badge('tour-badge-all', '金牌导游', '完成全部 30 页学习', 'flag', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-tour-1', '导学目标', 'tour-ch1'),
      pathNode('lp-tour-2', '讲解四法', 'tour-speak'),
      pathNode('lp-tour-3', '服务规范', 'tour-needs'),
      pathNode('lp-tour-4', '安全应急', 'tour-safety'),
      pathNode('lp-tour-5', '合规沟通', 'tour-law'),
      pathNode('lp-tour-6', '综合闯关', 'tour-order'),
      pathNode('lp-tour-7', '课堂小结', 'tour-summary'),
    ],
    chapters: {
      'tour-ch1': { index: '01', total: '07', title: '导学与目标', subtitle: '认识导游岗位与带团全流程' },
      'tour-ch2': { index: '02', total: '07', title: '讲解艺术', subtitle: '讲解方法、文化传播与线路设计' },
      'tour-ch3': { index: '03', total: '07', title: '服务规范', subtitle: '游客需求与吃住行游购娱服务' },
      'tour-ch4': { index: '04', total: '07', title: '安全与应急', subtitle: '风险分级、处置流程与情景决策' },
      'tour-ch5': { index: '05', total: '07', title: '合规与沟通', subtitle: '法规红线、投诉处理与满意度' },
      'tour-ch6': { index: '06', total: '07', title: '综合闯关', subtitle: '排序连点与打地鼠双关挑战' },
      'tour-ch7': { index: '07', total: '07', title: '收官认证', subtitle: '全流程结业挑战与课堂小结' },
    },
    transitions: {
      'tour-role': 'slideLeft',
      'tour-flow': 'zoom',
      'tour-prep': 'blinds',
      'tour-welcome': 'push',
      'tour-speak': 'slideLeft',
      'tour-culture': 'flip',
      'tour-route': 'wipe',
      'tour-needs': 'slideRight',
      'tour-service': 'slideUp',
      'tour-finderr': 'circle',
      'tour-memory': 'cube',
      'tour-safety': 'slideDown',
      'tour-emsort': 'slideLeft',
      'tour-branch': 'zoom',
      'tour-timed': 'flip',
      'tour-law': 'blinds',
      'tour-complaint': 'slideUp',
      'tour-vote': 'circle',
      'tour-order': 'wipe',
      'tour-whack': 'push',
      'tour-final': 'slideRight',
    },
    goalCard: {
      title: '目标：拿下金牌导游徽章',
      points: ['走完带团七步全流程', '掌握四类突发事件处置', '结业挑战一次答对'],
      minutes: 60,
      rewardPreview: '金牌导游徽章与结业证书',
    },
    hook: {
      text: '接到旅行团的第一句话，你会说什么？',
      x: 980,
      y: 904,
      width: 720,
      height: 56,
      fill: '#FBBF24',
      color: '#0B2A3F',
    },
    practice: ['nds-match'],
    hints: {
      'wel-blank': [
        '先读题干：两空分别问“提前多久到”和“接站牌写谁的名字”。',
        '回忆接站规范：导游应比游客早到，接站牌要让领队一眼看到。',
        '提示：第 1 空填数字（如 30），第 2 空填“领队”开头的称呼。',
      ],
      'cul-match': [
        '先连最有把握的一对：曲阜三孔 → 儒家礼乐与尊师重道。',
        '按地域联想：苏州看园林、敦煌看壁画、丽江看纳西文化、平遥看晋商。',
        '提示：“苏州园林”对应“移步换景的造园艺术”。',
      ],
      'ems-sort': [
        '先想第一步：人还没找到时，最先要做的是确认信息并安抚团队。',
        '记住逻辑：先广播监控 → 再报告报警 → 再分工寻找 → 最后核对复盘。',
        '提示：排在最前面的是“确认走失者信息，安抚团队情绪”。',
      ],
      'tim-quiz-1': [
        '抓关键词：“首先”——游客中暑时第一步该做什么？',
        '先脱离高温环境再降温补液，排除继续游览、大量冰水、独自休息。',
        '提示：正确选项以「立即将游客转移至阴凉通风处」开头。',
      ],
      'tim-quiz-2': [
        '回想《旅游投诉处理办法》：旅游投诉时效一般为多少天？',
        '时效自“知道或应当知道权利受侵害之日”起算，在选项中找 90 天。',
        '提示：正确选项以「自知道权利受侵害之日起 90 天内」开头。',
      ],
      'law-quiz': [
        '题干问“明确禁止”，从四个选项中找出向游客伸手要钱的一项。',
        '行前提示、合同约定的特色餐、财物提醒都属于正常服务。',
        '提示：正确选项以「以明示或暗示的方式」开头。',
      ],
      'cmp-blank': [
        '按投诉处理五步想：倾听 → 共情 → 核实 → 方案 → 跟进。',
        '第一空是“听”，第二空是“查证事实”，第三空是给出的“办法”。',
        '提示：第 1 空首字「倾」，第 2 空首字「核」，第 3 空填“解决方案”。',
      ],
      'fin-sort': [
        '按时间顺序想：出发前 → 到站迎接 → 景区讲解 → 送站 → 返程后。',
        '先找“行前准备”，最后是“回访归档”，中间按接站、讲解、送站排列。',
        '提示：排在最前面的是“行前准备：核对行程单与应急物资”。',
      ],
      'fin-quiz': [
        '《旅游法》原则：谁受益谁承担，没有发生的费用要退还旅游者。',
        '排除“导游个人承担”“一律旅行社承担”“减少费用归旅行社”等说法。',
        '提示：正确选项以「合同变更增加的费用由旅游者承担」开头。',
      ],
    },
  });
}
