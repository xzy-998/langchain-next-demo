/**
 * 内置模板：新能源汽车充电服务市场调研
 *
 * 模板定位：商业汇报 / 市场调研互动课件，能源研究手账 × 城市电网编辑部风格。
 * 配色以深森林绿 #123B34 为主色、琥珀黄 #F0B429 为辅色，搭配铜橙、天青与暖纸底色。
 * 案例城市「青岚市」及全部数据均为教学示例，用于演示完整调研链路，不代表真实市场数据。
 *
 * 页面结构（共 30 页，1920×1080，6 个章节）：
 * 01 封面            城市补能主视觉 SVG、开始调研、全屏演示、提示音状态切换与开局钩子
 * 02 第 01 章 调研启程  学习目标卡 + 本章直达路线 + 开始本章
 * 03 研究背景        车桩比面积图、三张关键数据卡、调研假设与口径热点
 * 04 研究目标与问题树  核心问题、三个子问题与三张假设翻转卡
 * 05 调研方法与样本设计  样本设计表、配额进度条与分层抽样选择题（计分题 01）
 * 06 调研执行路线      五步可点击步骤条、交付物与三道质量闸门、动态聚焦文本
 * 07 行业图谱与关键角色  四段产业链卡片、热点注解、利润池与访谈角色清单
 * 08 第 02 章 市场大盘
 * 09 市场规模与增长    TAM / SAM / SOM 漏斗、横向条形图、增长 KPI 与 SOM 公式展开
 * 10 区域格局与选址热力  原创热力地图 SVG、五个片区热点、四条利用率进度条
 * 11 互动闯关 01 增长打地鼠  9 只地鼠按钮、动态计数、条件分支、通关彩带与重置
 * 12 价格敏感度实验    服务费滑块、模拟需求指数、三种定价区间面板与线性需求曲线
 * 13 第 03 章 用户洞察
 * 14 用户画像：四类充电人群  四类人群标签页、样本构成环形图与画像使用提醒
 * 15 互动闯关 02 痛点翻牌配对  6 张卡片翻牌记忆配对、动态进度、成功彩带与重置
 * 16 用户旅程与关键时刻  五阶段旅程步骤条、三张关键时刻翻转卡与视角切换
 * 17 限时抢答：一组数据三种解读  60 秒倒计时、读图选择题（计分题 02）、动态状态与重置
 * 18 第 04 章 竞争格局
 * 19 运营商竞争格局    四类玩家能力雷达图、竞争对比表与关键判断翻转卡
 * 20 互动闯关 03 竞争格局归类配对  四对连线配对（计分题 03）与 2×2 定位坐标
 * 21 运营效率看板      Python 计算代码块、单桩利用率柱状图与三项运营红线进度条
 * 22 互动闯关 04 选址热力勘测  热力地图热点、三个候选点位按钮、成功/失败分支与彩带
 * 23 第 05 章 商业模式
 * 24 单站经济模型      单站月度账本表、盈亏平衡填空（计分题 04）与安全边际进度条
 * 25 互动闯关 05 盈利解锁  三个杠杆按钮、实时月毛利动态计算、限时计时器、通关彩带与重置
 * 26 规模复制与调研合规  五步执行顺序拖拽排序（计分题 05）、四条合规红线与匿名化清单
 * 27 第 06 章 策略落地
 * 28 情景分支决策      三种市场信号切换、情景策略面板与情景判断题（计分题 06）
 * 29 互动闯关 06 决策投票  三种首发策略实时计票、领先策略判断、共识生成与彩带
 * 30 总结与行动        四条结课要点、7 天行动清单、结业徽章点亮、彩带与重学/回封面/全屏
 *
 * 覆盖全部 21 类节点、多种图表（area / hbar / line / donut / radar / bar）、全部主要转场类型、
 * 6 道计分题（选择题 ×3、连线配对、填空、拖拽排序）与 9 个互动玩法页面。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  AnimationClip,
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

// ---------------------------------------------------------------- 主题配色与常量

const TOTAL_PAGES = 30;
const FOOTER_TEXT = '绿能调研所 · 新能源汽车充电服务市场调研 · 教学示例数据';
const AUDIO = {
  chime: 'ev-audio-chime',
  success: 'ev-audio-success',
  alert: 'ev-audio-alert',
  click: 'ev-audio-click',
} as const;
const ASSET = {
  hero: 'ev-asset-hero',
  map: 'ev-asset-heatmap',
} as const;

const C = {
  primary: '#123B34',
  deep: '#0A241F',
  soft: '#1B5247',
  mid: '#2C6E62',
  amber: '#F0B429',
  amberBright: '#FFD166',
  amberDeep: '#8B5E06',
  amberSoft: '#FDF1CF',
  copper: '#DD7A3F',
  copperDeep: '#A64A1B',
  copperSoft: '#FBE4D5',
  sky: '#3C8DA6',
  skyDeep: '#245F73',
  skySoft: '#DCEFF4',
  mint: '#8FCDBD',
  mintSoft: '#E3F2ED',
  bg: '#F6F4EC',
  bg2: '#E7EFEA',
  paper: '#FCFBF7',
  card: '#FFFFFF',
  ink: '#10231F',
  body: '#344A44',
  muted: '#5E746D',
  rule: '#D5E0DA',
  track: '#DFE9E3',
  cream: '#FBF8EE',
  onDark: '#F8F4E8',
  onDarkSoft: '#C9DED6',
  onDarkMuted: '#9EBAB0',
  success: '#1C8A6E',
  successSoft: '#DDF3EA',
  danger: '#C24B38',
  dangerSoft: '#FBE5DF',
  goldInk: '#33260A',
} as const;

const LIGHT_BG = { type: 'gradient', color: C.bg, color2: C.bg2, angle: 150 } as const;
const DARK_BG = { type: 'gradient', color: C.deep, color2: '#17473D', angle: 132 } as const;

const cardShadow = { enabled: true, color: C.primary, blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
const softShadow = { enabled: true, color: C.primary, blur: 16, offsetX: 0, offsetY: 6, opacity: 0.08 };
const darkShadow = { enabled: true, color: '#031410', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.4 };

const btnStyle = {
  primary: {
    background: C.primary,
    hoverBackground: '#1B5449',
    textColor: C.onDark,
    fontWeight: 700,
    borderColor: C.primary,
    borderWidth: 0,
  },
  amber: {
    background: C.amber,
    hoverBackground: C.amberBright,
    textColor: '#16302A',
    fontWeight: 800,
    borderColor: C.amber,
    borderWidth: 0,
  },
  copper: {
    background: C.copper,
    hoverBackground: '#EB8D57',
    textColor: '#FFF8EE',
    fontWeight: 700,
    borderColor: C.copper,
    borderWidth: 0,
  },
  ghost: {
    background: C.card,
    hoverBackground: '#EEF4F0',
    textColor: C.primary,
    fontWeight: 700,
    borderColor: '#B9CEC4',
    borderWidth: 2,
  },
  ghostDark: {
    background: '#1B4E44',
    hoverBackground: '#27665A',
    textColor: C.onDark,
    fontWeight: 700,
    borderColor: '#3F7468',
    borderWidth: 2,
  },
} as const;

// ---------------------------------------------------------------- 通用辅助

function two(n: number): string {
  return String(n).padStart(2, '0');
}

/** 右上角页码角标：所有页面统一使用 NN / 30 */
function pageNum(id: string, n: number, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码 ${two(n)} / ${TOTAL_PAGES}`,
    x: 1620,
    y: 90,
    width: 180,
    height: 36,
    text: `${two(n)} / ${TOTAL_PAGES}`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false },
  });
}

/** 页脚：统一栏目与示例数据声明 */
function footerText(id: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚',
    x: 320,
    y: 1002,
    width: 1280,
    height: 28,
    text: FOOTER_TEXT,
    style: { fontSize: 16, fontWeight: 400, color, align: 'center', valign: 'middle', letterSpacing: 1, wrap: false },
  });
}

function enter(node: SceneNode, preset: string, delay: number, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay, ...(duration ? { duration } : {}) });
}

function loopAnim(node: SceneNode, preset: string, delay = 900, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay, ...(duration ? { duration } : {}) });
}

/** 按压反馈手动片段：按下瞬间缩放并提亮，松开复位 */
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
    { time: 1, props: { scaleX: 0.94, scaleY: 0.94, brightness: 1.14 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 为节点绑定按下 / 松开反馈，返回同一节点 */
function wirePress<T extends SceneNode>(node: T): T {
  const clip = pressClip(node, `${node.name}按压反馈`);
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
  return node;
}

interface BtnSpec {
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
  paddingX?: number;
  tone?: 'primary' | 'amber' | 'copper' | 'ghost' | 'ghostDark';
  radius?: number;
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow';
}

/** 统一操作按钮：自动挂载按压反馈 */
function actionBtn(spec: BtnSpec): ButtonNode {
  const height = spec.height ?? 56;
  const tone = btnStyle[spec.tone ?? 'primary'];
  const node = btn({
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    label: spec.label,
    icon: spec.icon ?? '',
    iconPosition: spec.iconPosition ?? 'left',
    hoverEffect: spec.hoverEffect ?? 'lift',
    style: {
      ...tone,
      fontSize: spec.fontSize ?? 20,
      radius: spec.radius ?? Math.round(height / 2),
      paddingX: spec.paddingX ?? 20,
    },
  });
  return wirePress(node);
}

/** 内容页标准页眉：栏目眉标、主标题、导语、页码与页脚，并统一入场动画 */
interface HeaderOptions {
  titleSize?: number;
  titleWidth?: number;
  leadWidth?: number;
  leadSize?: number;
  kickerColor?: string;
  titleColor?: string;
  numColor?: string;
  footerColor?: string;
}

function standardHeader(
  prefix: string,
  n: number,
  kickerText: string,
  titleText: string,
  leadText: string,
  opts: HeaderOptions = {},
): SceneNode[] {
  const kicker = t({
    id: `${prefix}-kicker`,
    name: `栏目眉标 · ${kickerText}`,
    x: 120,
    y: 64,
    width: 1320,
    height: 32,
    text: kickerText,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: opts.kickerColor ?? C.copperDeep,
      letterSpacing: 3,
      valign: 'middle',
      wrap: false,
    },
  });
  enter(kicker, 'fadeIn', 0, 400);

  const title = t({
    id: `${prefix}-title`,
    name: `主标题 · ${titleText}`,
    x: 120,
    y: 98,
    width: opts.titleWidth ?? 1440,
    height: 66,
    text: titleText,
    style: {
      fontFamily: SERIF_FONT,
      fontSize: opts.titleSize ?? 44,
      fontWeight: 800,
      color: opts.titleColor ?? C.ink,
      lineHeight: 1.2,
      valign: 'middle',
      wrap: false,
    },
  });
  enter(title, 'riseIn', 60, 520);

  const lead = t({
    id: `${prefix}-lead`,
    name: '页面导语',
    x: 122,
    y: 170,
    width: opts.leadWidth ?? 1480,
    height: 34,
    text: leadText,
    style: {
      fontSize: opts.leadSize ?? 20,
      fontWeight: 400,
      color: C.body,
      lineHeight: 1.5,
      valign: 'middle',
      wrap: false,
    },
  });
  enter(lead, 'fadeIn', 120, 460);

  const num = pageNum(`${prefix}-num`, n, opts.numColor ?? C.muted);
  enter(num, 'fadeIn', 0, 360);

  const footer = footerText(`${prefix}-footer`, opts.footerColor ?? C.muted);
  enter(footer, 'fadeIn', 560, 420);

  return [kicker, title, lead, num, footer];
}

/** 统一底部翻页条：上一页 / 下一页 */
function navBar(prefix: string): ButtonNode[] {
  const prev = actionBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: 120,
    y: 922,
    width: 164,
    height: 50,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
    paddingX: 16,
  });
  interact(prev, 'click', [act.prev()]);
  enter(prev, 'fadeIn', 580, 400);

  const next = actionBtn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    label: '下一页',
    x: 1636,
    y: 922,
    width: 164,
    height: 50,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'primary',
    fontSize: 19,
    paddingX: 16,
  });
  interact(next, 'click', [act.next()]);
  enter(next, 'fadeIn', 620, 400);
  return [prev, next];
}

/** 热点工厂：统一 46×46 脉冲热点与 320 宽提示 */
function spot(
  id: string,
  name: string,
  x: number,
  y: number,
  label: string,
  tip: string,
  labelPosition: 'right' | 'left' | 'top' | 'bottom' = 'right',
  color: string = C.copper,
  labelColor: string = C.ink,
): ReturnType<typeof hotspot> {
  return hotspot({
    id,
    name,
    x,
    y,
    width: 46,
    height: 46,
    label,
    tip,
    color,
    labelColor,
    labelPosition,
    pulse: true,
    tipWidth: 320,
  });
}

/** 粒子特效工厂：默认隐藏，由交互或分支触发 */
function effectNode(
  id: string,
  name: string,
  kind: 'confetti' | 'sparkles' | 'snow' | 'bubbles' | 'fireflies',
  colors: string[],
  count = 48,
): ReturnType<typeof effect> {
  const node = effect({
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
  });
  node.visible = false;
  return node;
}

// ---------------------------------------------------------------- 原创 SVG 素材

/** 封面主视觉：青岚市补能网络与充电站插画（纯矢量，随项目内嵌） */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
  <defs>
    <linearGradient id="evSky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0B2A24"/>
      <stop offset="0.55" stop-color="#154B40"/>
      <stop offset="1" stop-color="#1F6556"/>
    </linearGradient>
    <radialGradient id="evGlow" cx="0.66" cy="0.3" r="0.55">
      <stop offset="0" stop-color="#F0B429" stop-opacity="0.46"/>
      <stop offset="1" stop-color="#F0B429" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="evCar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF7E9"/>
      <stop offset="1" stop-color="#D8CBA9"/>
    </linearGradient>
    <linearGradient id="evPost" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF7E9"/>
      <stop offset="1" stop-color="#CCC4AD"/>
    </linearGradient>
    <linearGradient id="evBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F0B429" stop-opacity="0.36"/>
      <stop offset="1" stop-color="#F0B429" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="evClip"><rect x="0" y="0" width="900" height="600" rx="36"/></clipPath>
  </defs>
  <g clip-path="url(#evClip)">
    <rect width="900" height="600" fill="url(#evSky)"/>
    <rect width="900" height="600" fill="url(#evGlow)"/>
    <circle cx="650" cy="156" r="152" fill="none" stroke="#F0B429" stroke-opacity="0.26" stroke-width="2" stroke-dasharray="5 12"/>
    <circle cx="650" cy="156" r="108" fill="none" stroke="#F0B429" stroke-opacity="0.2" stroke-width="2"/>
    <circle cx="650" cy="156" r="58" fill="#F0B429" fill-opacity="0.14"/>
    <text x="36" y="52" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="23" font-weight="800" fill="#F8F4E8" letter-spacing="2">青岚市 · 补能网络 2026</text>
    <text x="37" y="78" font-family="'Segoe UI',Arial,sans-serif" font-size="12" font-weight="600" fill="#C9DED6" letter-spacing="3">EV CHARGING SERVICE RESEARCH</text>
    <!-- 远景天际线 -->
    <g fill="#0E352D">
      <rect x="26" y="292" width="64" height="178" rx="4"/>
      <rect x="102" y="246" width="86" height="224" rx="4"/>
      <rect x="200" y="310" width="54" height="160" rx="4"/>
      <rect x="266" y="264" width="76" height="206" rx="4"/>
      <rect x="354" y="300" width="58" height="170" rx="4"/>
      <rect x="770" y="256" width="78" height="214" rx="4"/>
      <rect x="858" y="300" width="50" height="170" rx="4"/>
    </g>
    <g fill="#F0B429" fill-opacity="0.5">
      <rect x="42" y="312" width="8" height="10"/><rect x="58" y="340" width="8" height="10"/><rect x="120" y="270" width="9" height="11"/><rect x="146" y="300" width="9" height="11"/><rect x="122" y="334" width="9" height="11"/><rect x="282" y="286" width="9" height="11"/><rect x="306" y="316" width="9" height="11"/><rect x="786" y="280" width="9" height="11"/><rect x="808" y="312" width="9" height="11"/>
    </g>
    <!-- 充电站雨棚与光柱 -->
    <path d="M 520 236 L 790 236 L 840 330 L 470 330 Z" fill="url(#evBeam)"/>
    <rect x="512" y="226" width="296" height="26" rx="13" fill="#F0B429"/>
    <rect x="548" y="250" width="10" height="196" rx="5" fill="#B88A1D"/>
    <rect x="762" y="250" width="10" height="196" rx="5" fill="#B88A1D"/>
    <rect x="610" y="214" width="98" height="34" rx="17" fill="#123B34" stroke="#F0B429" stroke-width="2"/>
    <text x="659" y="237" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="800" fill="#F8F4E8">超充站</text>
    <!-- 充电桩 A -->
    <rect x="590" y="294" width="62" height="164" rx="16" fill="url(#evPost)"/>
    <rect x="600" y="308" width="42" height="44" rx="7" fill="#123B34"/>
    <path d="M 626 316 L 616 334 L 624 334 L 618 346 L 633 328 L 625 328 Z" fill="#F0B429"/>
    <circle cx="621" cy="366" r="5" fill="#DD7A3F"/>
    <path d="M 590 384 C 548 388 522 404 500 424" fill="none" stroke="#F0B429" stroke-width="6" stroke-linecap="round"/>
    <!-- 充电桩 B -->
    <rect x="716" y="282" width="66" height="176" rx="16" fill="url(#evPost)"/>
    <rect x="727" y="298" width="44" height="46" rx="7" fill="#123B34"/>
    <path d="M 755 306 L 744 325 L 752 325 L 746 338 L 762 318 L 753 318 Z" fill="#F0B429"/>
    <circle cx="749" cy="360" r="5" fill="#3C8DA6"/>
    <path d="M 716 380 C 694 380 680 390 672 410" fill="none" stroke="#3C8DA6" stroke-width="6" stroke-linecap="round"/>
    <!-- 地面与道路 -->
    <rect x="0" y="452" width="900" height="148" fill="#0A211C"/>
    <path d="M -30 556 C 240 500 540 486 930 520" fill="none" stroke="#1C4F44" stroke-width="84"/>
    <path d="M -30 556 C 240 500 540 486 930 520" fill="none" stroke="#F0B429" stroke-opacity="0.55" stroke-width="4" stroke-dasharray="20 24"/>
    <!-- 电动车 -->
    <g transform="translate(196 362)">
      <path d="M 28 92 L 42 50 C 49 32 68 22 92 22 L 178 22 C 204 22 224 36 240 58 L 268 76 C 284 84 294 96 294 110 L 294 128 C 294 136 288 142 280 142 L 34 142 C 24 142 16 134 16 124 L 16 108 C 16 100 20 94 28 92 Z" fill="url(#evCar)"/>
      <path d="M 84 40 L 168 40 C 186 40 200 50 212 66 L 62 66 C 66 52 74 44 84 40 Z" fill="#1C4F44"/>
      <rect x="30" y="96" width="256" height="8" rx="4" fill="#123B34" fill-opacity="0.22"/>
      <circle cx="88" cy="142" r="26" fill="#0A211C" stroke="#F0B429" stroke-width="5"/>
      <circle cx="88" cy="142" r="9" fill="#C9DED6"/>
      <circle cx="230" cy="142" r="26" fill="#0A211C" stroke="#F0B429" stroke-width="5"/>
      <circle cx="230" cy="142" r="9" fill="#C9DED6"/>
      <rect x="282" y="98" width="20" height="12" rx="6" fill="#F0B429"/>
      <circle cx="492" cy="104" r="7" fill="none"/>
    </g>
    <!-- 充电接口光点与漂浮粒子 -->
    <circle cx="502" cy="424" r="12" fill="#F0B429" fill-opacity="0.28"/>
    <circle cx="502" cy="424" r="6" fill="#F0B429"/>
    <g fill="#F8F4E8">
      <circle cx="486" cy="180" r="3" fill-opacity="0.65"/><circle cx="540" cy="142" r="2.5" fill-opacity="0.5"/><circle cx="816" cy="174" r="3" fill-opacity="0.6"/><circle cx="852" cy="240" r="2" fill-opacity="0.45"/><circle cx="424" cy="126" r="2.5" fill-opacity="0.5"/><circle cx="380" cy="200" r="2" fill-opacity="0.4"/>
    </g>
    <g fill="#F0B429">
      <circle cx="590" cy="186" r="4" fill-opacity="0.8"/><circle cx="704" cy="160" r="3" fill-opacity="0.7"/><circle cx="778" cy="196" r="3.5" fill-opacity="0.7"/><circle cx="468" cy="260" r="3" fill-opacity="0.6"/>
    </g>
    <text x="36" y="574" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#9EBAB0">从找桩焦虑到单站盈利 · 城市补能服务观察</text>
  </g>
  <rect x="1" y="1" width="898" height="598" rx="35" fill="none" stroke="#F0B429" stroke-opacity="0.3" stroke-width="2"/>
</svg>`;

/** 青岚市充电需求热力示意地图（教学示意，非真实地理信息） */
const HEATMAP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560" width="900" height="560">
  <defs>
    <linearGradient id="hmBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF9F2"/>
      <stop offset="1" stop-color="#EFF4EF"/>
    </linearGradient>
    <pattern id="hmGrid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 H 0 V 28" fill="none" stroke="#E5ECE6" stroke-width="1"/>
    </pattern>
    <radialGradient id="hmCore" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#DD7A3F" stop-opacity="0.62"/>
      <stop offset="0.5" stop-color="#F0B429" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#F0B429" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hmHub" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F0B429" stop-opacity="0.52"/>
      <stop offset="0.55" stop-color="#F0B429" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#F0B429" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hmPark" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#DD7A3F" stop-opacity="0.34"/>
      <stop offset="1" stop-color="#DD7A3F" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hmSub" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#3C8DA6" stop-opacity="0.34"/>
      <stop offset="1" stop-color="#3C8DA6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hmLegend" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#B9DCE7"/>
      <stop offset="0.45" stop-color="#F0B429"/>
      <stop offset="1" stop-color="#DD7A3F"/>
    </linearGradient>
    <clipPath id="hmClip"><rect x="0" y="0" width="900" height="560" rx="28"/></clipPath>
  </defs>
  <g clip-path="url(#hmClip)">
    <rect width="900" height="560" fill="url(#hmBg)"/>
    <rect width="900" height="560" fill="url(#hmGrid)" opacity="0.72"/>
    <!-- 滨江绿带与河道 -->
    <path d="M -20 486 C 150 438 248 516 412 470 C 584 420 742 448 920 356 L 920 432 C 756 520 610 488 452 530 C 280 576 150 520 -20 558 Z" fill="#CFE7EE"/>
    <path d="M -20 486 C 150 438 248 516 412 470 C 584 420 742 448 920 356" fill="none" stroke="#A9D2DF" stroke-width="3"/>
    <ellipse cx="432" cy="252" rx="92" ry="62" fill="#E1F0EA"/>
    <ellipse cx="96" cy="150" rx="64" ry="46" fill="#E4F1EB"/>
    <!-- 主要道路 -->
    <g fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round">
      <path d="M 32 214 H 868"/>
      <path d="M 32 366 H 868"/>
      <path d="M 392 54 V 512"/>
      <path d="M 822 70 V 486"/>
      <path d="M 128 70 V 486"/>
    </g>
    <g fill="none" stroke="#D5E0DA" stroke-width="2" stroke-dasharray="9 11">
      <path d="M 32 214 H 868"/>
      <path d="M 32 366 H 868"/>
      <path d="M 392 54 V 512"/>
      <path d="M 822 70 V 486"/>
    </g>
    <!-- 街区示意 -->
    <g fill="#E9F0EB" stroke="#DCE6E0" stroke-width="1.5">
      <rect x="150" y="232" width="96" height="64" rx="8"/>
      <rect x="264" y="232" width="112" height="64" rx="8"/>
      <rect x="410" y="232" width="164" height="64" rx="8"/>
      <rect x="590" y="232" width="208" height="64" rx="8"/>
      <rect x="150" y="386" width="220" height="72" rx="8"/>
      <rect x="410" y="386" width="172" height="72" rx="8"/>
      <rect x="598" y="386" width="206" height="72" rx="8"/>
      <rect x="560" y="86" width="246" height="112" rx="10"/>
      <rect x="44" y="232" width="68" height="64" rx="8"/>
      <rect x="44" y="386" width="88" height="72" rx="8"/>
    </g>
    <!-- 热力覆盖 -->
    <circle cx="245" cy="150" r="152" fill="url(#hmCore)"/>
    <circle cx="630" cy="115" r="138" fill="url(#hmHub)"/>
    <circle cx="680" cy="380" r="128" fill="url(#hmPark)"/>
    <circle cx="255" cy="415" r="118" fill="url(#hmSub)"/>
    <g fill="none" stroke-width="2.5" stroke-dasharray="8 8">
      <circle cx="245" cy="150" r="96" stroke="#F0B429" opacity="0.85"/>
      <circle cx="630" cy="115" r="88" stroke="#DD7A3F" opacity="0.72"/>
      <circle cx="680" cy="380" r="82" stroke="#DD7A3F" opacity="0.55"/>
      <circle cx="255" cy="415" r="72" stroke="#3C8DA6" opacity="0.6"/>
    </g>
    <!-- 道路名称 -->
    <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="600" fill="#7D9089">
      <text x="44" y="204">青岚大道</text>
      <text x="600" y="356">科创路</text>
      <text x="402" y="86">高铁东路</text>
      <text x="830" y="300" transform="rotate(90 830 300)">滨河路</text>
    </g>
    <!-- 候选标记 -->
    <g font-family="'Segoe UI',Arial,sans-serif" font-weight="800">
      <circle cx="245" cy="150" r="19" fill="#123B34" stroke="#F0B429" stroke-width="3"/>
      <text x="245" y="156" text-anchor="middle" font-size="16" fill="#F8F4E8">A</text>
      <circle cx="630" cy="115" r="19" fill="#123B34" stroke="#F0B429" stroke-width="3"/>
      <text x="630" y="121" text-anchor="middle" font-size="16" fill="#F8F4E8">B</text>
      <circle cx="680" cy="380" r="19" fill="#123B34" stroke="#F0B429" stroke-width="3"/>
      <text x="680" y="386" text-anchor="middle" font-size="16" fill="#F8F4E8">C</text>
    </g>
    <!-- 指北针 -->
    <g transform="translate(838 92)">
      <circle r="22" fill="#FFFFFF" fill-opacity="0.9" stroke="#D5E0DA"/>
      <path d="M 0 -12 L 6 6 L 0 2 L -6 6 Z" fill="#123B34"/>
      <text x="0" y="-26" text-anchor="middle" font-family="'Segoe UI',Arial,sans-serif" font-size="12" font-weight="700" fill="#344A44">N</text>
    </g>
    <!-- 标题 -->
    <text x="30" y="43" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="23" font-weight="800" fill="#123B34">青岚市充电需求热力示意</text>
    <text x="30" y="67" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#5E746D">教学示例 · 非真实地理信息 · 颜色越深，代表高峰需求越旺</text>
    <!-- 图例 -->
    <g transform="translate(28 498)">
      <rect width="254" height="42" rx="12" fill="#FFFFFF" fill-opacity="0.9" stroke="#D5E0DA"/>
      <text x="14" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#344A44">热力强度</text>
      <rect x="84" y="16" width="98" height="10" rx="5" fill="url(#hmLegend)"/>
      <text x="190" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#5E746D">低 → 高</text>
    </g>
  </g>
  <rect x="1" y="1" width="898" height="558" rx="27" fill="none" stroke="#D5E0DA" stroke-width="2"/>
</svg>`;

function buildAssets(): Asset[] {
  return [
    svgAsset({ id: ASSET.hero, name: '青岚市补能网络主视觉.svg', svg: HERO_SVG, width: 900, height: 600 }),
    svgAsset({ id: ASSET.map, name: '青岚市充电热力示意图.svg', svg: HEATMAP_SVG, width: 900, height: 560 }),
    chimeAsset({ id: AUDIO.chime, name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: AUDIO.success, name: '通关反馈音.wav', variant: 'success' }),
    chimeAsset({ id: AUDIO.alert, name: '提醒反馈音.wav', variant: 'alert' }),
    chimeAsset({ id: AUDIO.click, name: '点击反馈音.wav', variant: 'click' }),
  ];
}

// ================================================================ 01 封面
function buildCoverPage(): Page {
  const p = page('ev-cover', '封面：新能源汽车充电服务市场调研', DARK_BG);

  // 背景光晕与主视觉
  const halo = shape('ellipse', {
    id: 'cv-halo',
    name: '主视觉光晕',
    x: 1210,
    y: 130,
    width: 600,
    height: 600,
    fill: { type: 'solid', color: C.amber, opacity: 0.08 },
  });
  const ring = shape('ellipse', {
    id: 'cv-ring',
    name: '主视觉环线',
    x: 1290,
    y: 200,
    width: 460,
    height: 460,
    fill: { type: 'none', color: C.amber, opacity: 1 },
    stroke: { color: C.amber, width: 2, opacity: 0.26 },
  });
  const hero = img({
    id: 'cv-hero',
    name: '封面主视觉 · 青岚市补能网络',
    x: 1036,
    y: 222,
    width: 768,
    height: 512,
    assetId: ASSET.hero,
    fit: 'contain',
    radius: 30,
    border: { color: C.amber, width: 2, opacity: 0.55 },
    alt: '原创矢量插画：青岚市夜色中的充电站雨棚与两台超充桩，一辆电动车正在补能，远处是城市天际线与环形光晕。',
    shadow: darkShadow,
  });
  const heroCap = t({
    id: 'cv-hero-cap',
    name: '主视觉说明',
    x: 1080,
    y: 748,
    width: 680,
    height: 30,
    text: '青岚市补能网络 · 原创矢量示意',
    style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', letterSpacing: 2, wrap: false },
  });
  const bolt = icon({
    id: 'cv-bolt',
    name: '漂浮闪电',
    x: 1576,
    y: 158,
    width: 96,
    height: 96,
    icon: 'zap',
    color: C.amber,
    strokeWidth: 1.8,
  });
  const spark = icon({
    id: 'cv-spark',
    name: '漂浮星光',
    x: 1080,
    y: 174,
    width: 58,
    height: 58,
    icon: 'sparkles',
    color: C.mint,
    strokeWidth: 2,
  });

  // 左侧标题区
  const kicker = t({
    id: 'cv-kicker',
    name: '封面眉标',
    x: 120,
    y: 138,
    width: 900,
    height: 38,
    text: '2026 城市补能研究 · 交互式调研汇报',
    style: { fontSize: 23, fontWeight: 700, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
  });
  const title = t({
    id: 'cv-title',
    name: '主标题',
    x: 120,
    y: 196,
    width: 900,
    height: 248,
    text: '新能源汽车\n充电服务市场调研',
    style: {
      fontFamily: SERIF_FONT,
      fontSize: 96,
      fontWeight: 900,
      color: C.onDark,
      lineHeight: 1.16,
      letterSpacing: 2,
      valign: 'middle',
      wrap: false,
    },
  });
  const sub = t({
    id: 'cv-sub',
    name: '副标题',
    x: 122,
    y: 456,
    width: 900,
    height: 54,
    text: '从找桩焦虑到单站盈利，读懂城市补能的下一程',
    style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 700, color: C.amberSoft, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'cv-desc',
    name: '封面导语',
    x: 122,
    y: 528,
    width: 870,
    height: 124,
    text: '以青岚市为例，用 6 个章节、8 个互动关卡，走完“研究设计—市场测算—用户洞察—竞争定价—单站模型—策略落地”的完整链路。本课共 30 页，大约 60 分钟。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const startBtn = actionBtn({
    id: 'cv-start',
    name: '开始调研按钮',
    label: '开始调研',
    x: 120,
    y: 686,
    width: 272,
    height: 72,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'amber',
    fontSize: 27,
    paddingX: 28,
  });
  interact(startBtn, 'click', [act.goto('ev-ch1')]);

  const fullBtn = actionBtn({
    id: 'cv-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 416,
    y: 696,
    width: 174,
    height: 52,
    icon: 'monitor',
    tone: 'ghostDark',
    fontSize: 19,
    paddingX: 16,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundBtn = actionBtn({
    id: 'cv-sound',
    name: '提示音开关按钮',
    label: '提示音',
    x: 610,
    y: 696,
    width: 148,
    height: 52,
    icon: 'music',
    tone: 'ghostDark',
    fontSize: 19,
    paddingX: 14,
  });
  interact(soundBtn, 'click', [
    act.toggleVar('ev_sound'),
    act.branch(when('ev_sound', 'truthy'), [act.audio(AUDIO.chime, false)], [act.stopAudio()]),
  ]);
  interact(soundBtn, 'doubleClick', [act.setVar('ev_sound', 'on'), act.audio(AUDIO.click, false)]);

  const soundState = t({
    id: 'cv-sound-state',
    name: '提示音状态（动态文本）',
    x: 772,
    y: 704,
    width: 240,
    height: 36,
    text: "{{ev_sound ? '提示音已开启' : '点击开启提示音'}}",
    style: { fontSize: 17, fontWeight: 600, color: C.amberSoft, valign: 'middle', wrap: false },
  });

  const hint = t({
    id: 'cv-hint',
    name: '封面操作提示',
    x: 122,
    y: 786,
    width: 880,
    height: 30,
    text: '点击「开始调研」进入第 01 章 · 共 30 页 · 约 60 分钟',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const num = pageNum('cv-num', 1, C.onDarkSoft);
  const footer = footerText('cv-footer', C.onDarkMuted);

  add(p, halo, ring, hero, bolt, spark, kicker, title, sub, desc, startBtn, fullBtn, soundBtn, soundState, hint, heroCap, num, footer);

  // 入场动画
  enter(halo, 'fadeIn', 0, 600);
  enter(hero, 'zoomIn', 0, 680);
  enter(kicker, 'fadeIn', 0, 420);
  enter(num, 'fadeIn', 0, 360);
  enter(title, 'riseIn', 100, 620);
  enter(sub, 'fadeIn', 160, 520);
  enter(desc, 'riseIn', 220, 540);
  enter(startBtn, 'zoomIn', 320, 520);
  enter(fullBtn, 'fadeIn', 380, 420);
  enter(soundBtn, 'fadeIn', 420, 420);
  enter(soundState, 'fadeIn', 460, 420);
  enter(heroCap, 'fadeIn', 480, 420);
  enter(hint, 'fadeIn', 520, 420);
  enter(footer, 'fadeIn', 620, 420);

  // 装饰循环动画（≤3）
  loopAnim(halo, 'pulseLoop', 900);
  loopAnim(bolt, 'float', 1000);
  loopAnim(spark, 'sway', 1100);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '欢迎进入《新能源汽车充电服务市场调研》互动汇报课。今天我们把目光放在一座“教学示例城市”——青岚市：公共充电桩 5 年增至 2.9 倍，新能源车却增至 4.3 倍，车桩比从 12.4 扩大到 18.5。桩越建越多，“充电难”的抱怨为什么还在？这门课不是背结论，而是带你走一遍真实的商业调研链路：先把问题问对，再设计样本、测算市场、读懂用户、比较竞争，最后落到单站账本与落地策略。全课 30 页、约 60 分钟，包含 6 个章节、6 道计分题和多个小游戏。右侧是青岚市补能网络的原创主视觉，左侧点击「开始调研」即可进入第 01 章；也可以先点「全屏演示」或开启提示音。',
    goal: '建立课程整体印象：明确研究对象（教学示例城市青岚市）、核心矛盾（供给与需求错位）与完整学习路径。',
    points: [
      '研究对象与数据口径：青岚市为教学示例城市，全部数字仅用于演示调研方法。',
      '核心矛盾：公共桩 5 年增至 2.9 倍，新能源车增至 4.3 倍，公共车桩比从 12.4 扩大到 18.5。',
      '学习路径：6 个章节、8 个互动关卡、6 道计分题，覆盖研究设计到策略落地。',
      '课堂玩法：点击「开始调研」进入第 01 章；点击「提示音」可开关课堂反馈音；点击「全屏演示」进入全屏。',
    ],
    question: '如果只看“车桩比”这个平均数，最容易忽略什么问题？',
    answer: '最容易忽略结构差异：核心商圈高峰利用率 72%，近郊社区高峰只有 14%；不同片区、不同时段的供需完全不同，平均数会掩盖“高峰挤、平峰闲”的真实矛盾。',
    operation: '点击「开始调研」跳转到第 02 页；点击「全屏演示」切换全屏；点击「提示音」开启或关闭提示音，右侧动态文本会同步显示状态；封面底部钩子横幅会提示本课核心问题。',
    transition: '带着“桩多了为什么还难”的问题，我们进入第 01 章调研启程，先看学习目标和本章路线。',
    board: '青岚市（示例）：公共桩 0.9 万 → 2.6 万台（增至 2.9 倍）；新能源车 11.2 万 → 48 万辆（增至 4.3 倍）；公共车桩比 12.4 → 18.5。',
  });
  return p;
}

// ================================================================ 章节过场页（通用）
interface ChapterRoute {
  label: string;
  pageId: string;
  icon: string;
}

interface ChapterSpec {
  pageId: string;
  name: string;
  prefix: string;
  no: number;
  n: number;
  kicker: string;
  title: string;
  subtitle: string;
  lead: string;
  accent: string;
  icon: string;
  routes: ChapterRoute[];
  nextId: string;
  nextLabel?: string;
}

function buildChapterPage(spec: ChapterSpec): Page {
  const p = page(spec.pageId, spec.name, { type: 'gradient', color: '#0F332C', color2: '#09231E', angle: 138 });
  const { prefix, accent } = spec;

  const big = t({
    id: `${prefix}-big`,
    name: `章节大编号 ${two(spec.no)}`,
    x: 1120,
    y: 58,
    width: 680,
    height: 360,
    text: two(spec.no),
    opacity: 0.2,
    style: { fontFamily: SERIF_FONT, fontSize: 300, fontWeight: 900, color: accent, align: 'right', valign: 'middle', lineHeight: 1.05, wrap: false },
  });
  const ring = shape('ellipse', {
    id: `${prefix}-ring`,
    name: '章节环线',
    x: 1260,
    y: 96,
    width: 440,
    height: 440,
    fill: { type: 'none', color: accent, opacity: 1 },
    stroke: { color: accent, width: 2, opacity: 0.22 },
  });
  const deco = icon({
    id: `${prefix}-deco`,
    name: '章节装饰图标',
    x: 1562,
    y: 166,
    width: 106,
    height: 106,
    icon: spec.icon,
    color: accent,
    strokeWidth: 1.8,
  });
  const kicker = t({
    id: `${prefix}-kicker`,
    name: '章节眉标',
    x: 120,
    y: 136,
    width: 860,
    height: 36,
    text: spec.kicker,
    style: { fontSize: 21, fontWeight: 700, color: accent, letterSpacing: 4, valign: 'middle', wrap: false },
  });
  const title = t({
    id: `${prefix}-title`,
    name: `章节标题 · ${spec.title}`,
    x: 120,
    y: 196,
    width: 1000,
    height: 112,
    text: spec.title,
    style: { fontFamily: SERIF_FONT, fontSize: 96, fontWeight: 900, color: C.onDark, letterSpacing: 3, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const subtitle = t({
    id: `${prefix}-sub`,
    name: '章节副标题',
    x: 124,
    y: 320,
    width: 880,
    height: 52,
    text: spec.subtitle,
    style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 700, color: C.amberSoft, valign: 'middle', wrap: false },
  });
  const lead = t({
    id: `${prefix}-lead`,
    name: '章节导语',
    x: 124,
    y: 384,
    width: 820,
    height: 76,
    text: spec.lead,
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
  });

  // 本章直达面板
  const routeChildren: SceneNode[] = [
    shape('roundRect', {
      id: `${prefix}-panel-bg`,
      name: '本章直达面板底板',
      x: 0,
      y: 0,
      width: 770,
      height: 404,
      radius: 26,
      fill: { type: 'solid', color: '#17483E' },
      stroke: { color: '#3A6C61', width: 2 },
      shadow: darkShadow,
    }),
    t({
      id: `${prefix}-panel-label`,
      name: '本章直达标题',
      x: 32,
      y: 20,
      width: 520,
      height: 30,
      text: '本章直达 · QUICK JUMP',
      style: { fontSize: 17, fontWeight: 700, color: accent, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  spec.routes.forEach((route, index) => {
    const routeBtn = actionBtn({
      id: `${prefix}-route-${index + 1}`,
      name: `本章直达 · ${route.label}`,
      label: route.label,
      x: 32,
      y: 64 + index * 74,
      width: 706,
      height: 62,
      icon: route.icon,
      iconPosition: 'left',
      tone: 'ghostDark',
      fontSize: 21,
      paddingX: 22,
    });
    interact(routeBtn, 'click', [act.goto(route.pageId)]);
    routeChildren.push(routeBtn);
  });
  const routeHintY = 64 + spec.routes.length * 74 + 8;
  routeChildren.push(
    t({
      id: `${prefix}-panel-hint`,
      name: '本章直达提示',
      x: 32,
      y: routeHintY,
      width: 706,
      height: 28,
      text: '点击站点直接跳转；或点左下方按钮按顺序学习。',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
    }),
  );
  const routePanel = group(routeChildren, {
    id: `${prefix}-routes`,
    name: '本章直达面板',
    x: 1010,
    y: 414,
    width: 770,
    height: 404,
  });

  const enterBtn = actionBtn({
    id: `${prefix}-enter`,
    name: '进入本章按钮',
    label: spec.nextLabel ?? '进入本章',
    x: 120,
    y: 738,
    width: 260,
    height: 62,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'amber',
    fontSize: 23,
  });
  interact(enterBtn, 'click', [act.goto(spec.nextId)]);

  const backBtn = actionBtn({
    id: `${prefix}-back`,
    name: '返回封面按钮',
    label: '返回封面',
    x: 400,
    y: 738,
    width: 196,
    height: 62,
    icon: 'home',
    tone: 'ghostDark',
    fontSize: 20,
    paddingX: 16,
  });
  interact(backBtn, 'click', [act.goto('ev-cover')]);

  const tip = t({
    id: `${prefix}-tip`,
    name: '章节页提示',
    x: 124,
    y: 822,
    width: 820,
    height: 30,
    text: `第 ${two(spec.no)} 章 / 共 06 章 · 含 ${spec.routes.length} 个直达站点`,
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const num = pageNum(`${prefix}-num`, spec.n, C.onDarkSoft);
  const footer = footerText(`${prefix}-footer`, C.onDarkMuted);

  add(p, big, ring, deco, kicker, title, subtitle, lead, routePanel, enterBtn, backBtn, tip, num, footer);

  enter(big, 'dropIn', 0, 700);
  enter(kicker, 'fadeIn', 0, 420);
  enter(num, 'fadeIn', 0, 360);
  enter(title, 'riseIn', 80, 600);
  enter(subtitle, 'fadeIn', 140, 480);
  enter(lead, 'riseIn', 200, 520);
  enter(routePanel, 'slideInRight', 260, 560);
  enter(enterBtn, 'zoomIn', 380, 500);
  enter(backBtn, 'fadeIn', 440, 420);
  enter(tip, 'fadeIn', 500, 420);
  enter(footer, 'fadeIn', 600, 420);

  loopAnim(big, 'float', 950, 3000);
  loopAnim(ring, 'pulseLoop', 900);
  loopAnim(deco, 'float', 1050, 2800);

  const routeText = spec.routes.map((route, index) => `${index + 1}. ${route.label}`).join('；');
  richNotes(p, {
    minutes: 2,
    script: `现在我们进入第 ${two(spec.no)} 章「${spec.title}」。本章要解决的问题是：${spec.subtitle}。${spec.lead} 右侧面板列出了本章的直达站点：${routeText}。你可以点击任意站点直接过去，也可以点左下方「${spec.nextLabel ?? '进入本章'}」按顺序学习。本章的每一页都有可点击的热点、图表或互动任务，建议边看边操作，把关键数字记在调研手账里。`,
    goal: `明确第 ${two(spec.no)} 章「${spec.title}」的学习任务与站点结构，带着问题进入本章。`,
    points: [
      `本章主题：${spec.title}——${spec.subtitle}。`,
      `本章站点：${routeText}。`,
      '右侧面板可一键直达任一站点；左下方按钮可顺序进入本章，也可以返回封面。',
    ],
    question: `看到“${spec.title}”这个主题，你最想先弄清楚哪一个问题？`,
    answer: `开放回答。建议引导学生聚焦本章核心：${spec.lead}`,
    operation: '点击右侧任一站点按钮直接跳转对应页面；点击「进入本章」按顺序进入；点击「返回封面」回到第 01 页；装饰元素与按钮均有入场动画。',
    transition: `路线看清了，我们正式进入第 ${two(spec.no)} 章的第一站。`,
    board: `第 ${two(spec.no)} 章 / 06 · ${spec.title}：${routeText}`,
  });
  return p;
}

// ================================================================ 02 第 01 章 调研启程
function buildChapterOnePage(): Page {
  const p = page('ev-ch1', '第 01 章 · 调研启程', { type: 'gradient', color: '#0F332C', color2: '#09231E', angle: 138 });
  const accent = C.amber;

  const big = t({
    id: 'ch1-big',
    name: '章节大编号 01',
    x: 1150,
    y: 62,
    width: 650,
    height: 350,
    text: '01',
    opacity: 0.2,
    style: { fontFamily: SERIF_FONT, fontSize: 292, fontWeight: 900, color: accent, align: 'right', valign: 'middle', lineHeight: 1.05, wrap: false },
  });
  const ring = shape('ellipse', {
    id: 'ch1-ring',
    name: '章节环线',
    x: 1260,
    y: 94,
    width: 440,
    height: 440,
    fill: { type: 'none', color: accent, opacity: 1 },
    stroke: { color: accent, width: 2, opacity: 0.22 },
  });
  const deco = icon({
    id: 'ch1-deco',
    name: '章节装饰图标',
    x: 1564,
    y: 166,
    width: 104,
    height: 104,
    icon: 'flag',
    color: accent,
    strokeWidth: 1.8,
  });

  const kicker = t({
    id: 'ch1-kicker',
    name: '章节眉标',
    x: 120,
    y: 128,
    width: 880,
    height: 36,
    text: 'CHAPTER 01 / 06 · 调研启程',
    style: { fontSize: 21, fontWeight: 700, color: accent, letterSpacing: 4, valign: 'middle', wrap: false },
  });
  const title = t({
    id: 'ch1-title',
    name: '章节标题',
    x: 120,
    y: 184,
    width: 960,
    height: 122,
    text: '调研启程',
    style: { fontFamily: SERIF_FONT, fontSize: 108, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const subtitle = t({
    id: 'ch1-sub',
    name: '章节副标题',
    x: 124,
    y: 316,
    width: 880,
    height: 52,
    text: '先把问题问对，再去寻找答案',
    style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: C.amberSoft, valign: 'middle', wrap: false },
  });
  const lead = t({
    id: 'ch1-lead',
    name: '章节导语',
    x: 124,
    y: 380,
    width: 800,
    height: 70,
    text: '这一章完成三件事：把“充电难”拆成可验证的问题、设计可信的样本、排好四周执行路线。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
  });

  // 学习目标卡
  const goals: { icon: string; text: string; bg: string; color: string }[] = [
    { icon: 'search', text: '说清调研问题：把“充电难”拆成可验证的假设', bg: C.amberSoft, color: C.amberDeep },
    { icon: 'layers', text: '掌握研究设计：定量 + 定性 + 样本配额', bg: C.skySoft, color: C.skyDeep },
    { icon: 'chartLine', text: '走完整条链路：从数据洞察到单站盈利与策略', bg: C.copperSoft, color: C.copperDeep },
  ];
  const goalChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'ch1-goal-bg',
      name: '学习目标卡底板',
      x: 0,
      y: 0,
      width: 840,
      height: 292,
      radius: 26,
      fill: { type: 'solid', color: C.cream },
      stroke: { color: '#E7DDBF', width: 2 },
      shadow: darkShadow,
    }),
    t({
      id: 'ch1-goal-label',
      name: '学习目标标签',
      x: 28,
      y: 20,
      width: 520,
      height: 28,
      text: '本章学习目标 / GOALS',
      style: { fontSize: 17, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  goals.forEach((goal, index) => {
    const y = 66 + index * 70;
    goalChildren.push(
      icon({
        id: `ch1-goal-icon-${index + 1}`,
        name: `学习目标图标 ${index + 1}`,
        x: 28,
        y,
        width: 48,
        height: 48,
        icon: goal.icon,
        color: goal.color,
        strokeWidth: 2.2,
        background: { type: 'solid', color: goal.bg },
        radius: 14,
      }),
      t({
        id: `ch1-goal-text-${index + 1}`,
        name: `学习目标 ${index + 1}`,
        x: 92,
        y: y - 2,
        width: 720,
        height: 52,
        text: goal.text,
        style: { fontSize: 21, fontWeight: 600, color: C.ink, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    );
  });
  const goalCard = group(goalChildren, { id: 'ch1-goals', name: '本章学习目标卡', x: 120, y: 478, width: 840, height: 292 });

  // 本章直达面板
  const routes: { label: string; pageId: string; icon: string }[] = [
    { label: '01 · 研究背景与核心问题', pageId: 'ev-bg', icon: 'chartLine' },
    { label: '02 · 研究目标与问题树', pageId: 'ev-goals', icon: 'target' },
    { label: '03 · 调研方法与样本设计', pageId: 'ev-method', icon: 'edit' },
    { label: '04 · 调研执行路线', pageId: 'ev-field', icon: 'flag' },
  ];
  const routeChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'ch1-panel-bg',
      name: '本章直达面板底板',
      x: 0,
      y: 0,
      width: 770,
      height: 404,
      radius: 26,
      fill: { type: 'solid', color: '#17483E' },
      stroke: { color: '#3A6C61', width: 2 },
      shadow: darkShadow,
    }),
    t({
      id: 'ch1-panel-label',
      name: '本章直达标题',
      x: 32,
      y: 20,
      width: 520,
      height: 30,
      text: '本章直达 · QUICK JUMP',
      style: { fontSize: 17, fontWeight: 700, color: accent, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  routes.forEach((route, index) => {
    const routeBtn = actionBtn({
      id: `ch1-route-${index + 1}`,
      name: `本章直达 · ${route.label}`,
      label: route.label,
      x: 32,
      y: 64 + index * 74,
      width: 706,
      height: 62,
      icon: route.icon,
      tone: 'ghostDark',
      fontSize: 21,
      paddingX: 22,
    });
    interact(routeBtn, 'click', [act.goto(route.pageId)]);
    routeChildren.push(routeBtn);
  });
  routeChildren.push(
    t({
      id: 'ch1-panel-hint',
      name: '本章直达提示',
      x: 32,
      y: 364,
      width: 706,
      height: 28,
      text: '点击站点直接跳转；第 07 页还有行业图谱与关键角色。',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
    }),
  );
  const routePanel = group(routeChildren, { id: 'ch1-routes', name: '本章直达面板', x: 1010, y: 414, width: 770, height: 404 });

  const enterBtn = actionBtn({
    id: 'ch1-enter',
    name: '开始本章按钮',
    label: '开始本章',
    x: 120,
    y: 792,
    width: 260,
    height: 60,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'amber',
    fontSize: 23,
  });
  interact(enterBtn, 'click', [act.goto('ev-bg')]);

  const backBtn = actionBtn({
    id: 'ch1-back',
    name: '返回封面按钮',
    label: '返回封面',
    x: 400,
    y: 792,
    width: 196,
    height: 60,
    icon: 'home',
    tone: 'ghostDark',
    fontSize: 20,
    paddingX: 16,
  });
  interact(backBtn, 'click', [act.goto('ev-cover')]);

  const num = pageNum('ch1-num', 2, C.onDarkSoft);
  const footer = footerText('ch1-footer', C.onDarkMuted);

  add(p, big, ring, deco, kicker, title, subtitle, lead, goalCard, routePanel, enterBtn, backBtn, num, footer);

  enter(big, 'dropIn', 0, 700);
  enter(kicker, 'fadeIn', 0, 420);
  enter(num, 'fadeIn', 0, 360);
  enter(title, 'riseIn', 80, 600);
  enter(subtitle, 'fadeIn', 140, 480);
  enter(lead, 'riseIn', 200, 520);
  enter(goalCard, 'slideInLeft', 240, 560);
  enter(routePanel, 'slideInRight', 260, 560);
  enter(enterBtn, 'zoomIn', 420, 500);
  enter(backBtn, 'fadeIn', 470, 420);
  enter(footer, 'fadeIn', 600, 420);

  loopAnim(big, 'float', 950, 3000);
  loopAnim(ring, 'pulseLoop', 900);
  loopAnim(deco, 'float', 1050, 2800);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 01 章「调研启程」。做市场调研，最怕一上来就问“你觉得充电服务怎么样”，因为问题太大，得到的答案也没法指导决策。本章先带大家把问题问对：右侧有四个直达站点，依次是研究背景、研究目标与问题树、调研方法与样本设计、调研执行路线；第 07 页还会补一张行业图谱。左侧三张目标卡就是本章的学习目标：第一，说清调研问题，把“充电难”拆成可验证的假设；第二，掌握研究设计，定量与定性结合，并做好样本配额；第三，走完整条链路，从数据洞察走到单站盈利与落地策略。点击右侧路线可以自由跳转，也可以点「开始本章」按顺序进入。',
    goal: '明确第 01 章的学习目标与路线，理解“先定义问题，再设计研究”的顺序。',
    points: [
      '本章 3 个学习目标：定义问题、研究设计、走通链路。',
      '本章路线：研究背景（第 3 页）→ 研究目标（第 4 页）→ 方法样本（第 5 页）→ 执行路线（第 6 页），第 7 页补充行业图谱。',
      '调研的起点不是发问卷，而是把业务决策问题翻译成可验证的研究问题。',
    ],
    question: '如果老板只说“帮我看看充电服务有没有机会”，你会先追问哪三个问题？',
    answer: '参考：① 我们要做什么决策（投不投、投哪里、还是定价）？② 目标市场与时间范围是什么？③ 成功标准是什么（回收期、份额还是满意度）？把这三个问题问清，才能拆出可验证的假设。',
    operation: '点击右侧任一站点直达对应页面；点击「开始本章」进入第 03 页；点击「返回封面」回到第 01 页；按章节卡进入时，页面会先展示章节过场动画。',
    transition: '第 01 章第一站，我们先看青岚市的调研背景：桩越建越多，焦虑为什么还在？',
    board: '第 01 章 / 06 · 调研启程：定义问题 → 设计样本 → 执行路线 → 行业图谱',
  });
  return p;
}

// ================================================================ 03 研究背景
function buildBackgroundPage(): Page {
  const p = page('ev-bg', '研究背景：桩多了，焦虑为何还在？', LIGHT_BG);
  const prefix = 'bg';
  const headerNodes = standardHeader(
    prefix,
    3,
    '01 调研启程 · 研究背景',
    '桩越建越多，焦虑为何还在？',
    '以青岚市为例：公共桩 5 年增至 2.9 倍，新能源车增至 4.3 倍，车桩比从 12.4 扩大到 18.5。',
  );

  const statSpecs = [
    { value: '48 万辆', label: '新能源汽车保有量（2025E）', caption: '同比 +32%，公共补能需求持续放量', icon: 'zap', bg: C.amberSoft, color: C.amberDeep },
    { value: '2.6 万台', label: '公共充电桩保有量', caption: '5 年增至 2.9 倍，但快充占比仅 46%', icon: 'grid', bg: C.mintSoft, color: C.primary },
    { value: '18.5 : 1', label: '公共车桩比（辆 / 桩）', caption: '2021 年为 12.4 : 1，缺口持续扩大', icon: 'chartLine', bg: C.copperSoft, color: C.copperDeep },
  ];
  const statCards: GroupNode[] = statSpecs.map((spec, index) => {
    const y = 244 + index * 150;
    return group(
      [
        shape('roundRect', {
          id: `bg-stat-bg-${index + 1}`,
          name: `关键数据卡底板 ${index + 1}`,
          x: 0,
          y: 0,
          width: 600,
          height: 136,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: softShadow,
        }),
        icon({
          id: `bg-stat-icon-${index + 1}`,
          name: `关键数据图标 ${index + 1}`,
          x: 24,
          y: 34,
          width: 64,
          height: 64,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.bg },
          radius: 18,
        }),
        t({
          id: `bg-stat-value-${index + 1}`,
          name: `关键数据数值 ${index + 1}`,
          x: 108,
          y: 16,
          width: 464,
          height: 54,
          text: spec.value,
          style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
        }),
        t({
          id: `bg-stat-label-${index + 1}`,
          name: `关键数据标签 ${index + 1}`,
          x: 110,
          y: 72,
          width: 464,
          height: 30,
          text: spec.label,
          style: { fontSize: 20, fontWeight: 700, color: C.body, valign: 'middle', wrap: false },
        }),
        t({
          id: `bg-stat-cap-${index + 1}`,
          name: `关键数据说明 ${index + 1}`,
          x: 110,
          y: 102,
          width: 464,
          height: 26,
          text: spec.caption,
          style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false },
        }),
      ],
      { id: `bg-stat-${index + 1}`, name: `关键数据卡 ${index + 1}`, x: 120, y, width: 600, height: 136 },
    );
  });

  const assume = group(
    [
      shape('roundRect', {
        id: 'bg-assume-bg',
        name: '调研假设底板',
        x: 0,
        y: 0,
        width: 600,
        height: 156,
        radius: 22,
        fill: { type: 'solid', color: C.primary },
        shadow: cardShadow,
      }),
      t({
        id: 'bg-assume-label',
        name: '调研假设标签',
        x: 24,
        y: 16,
        width: 520,
        height: 26,
        text: '调研假设 / HYPOTHESIS',
        style: { fontSize: 15, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'bg-assume-text',
        name: '调研假设正文',
        x: 24,
        y: 46,
        width: 552,
        height: 94,
        text: '核心矛盾不是“桩不够”，而是“桩在哪里、好不好用、贵不贵”。',
        style: { fontFamily: SERIF_FONT, fontSize: 25, fontWeight: 700, color: C.onDark, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'bg-assume', name: '调研假设卡', x: 120, y: 700, width: 600, height: 156 },
  );

  const ratioChart = chart({
    id: 'bg-chart',
    name: '公共车桩比变化面积图',
    x: 760,
    y: 238,
    width: 1040,
    height: 360,
    chartType: 'area',
    title: '公共车桩比（辆 / 桩，2021–2025E）',
    categories: ['2021', '2022', '2023', '2024', '2025E'],
    series: [{ name: '公共车桩比', values: [12.4, 13.8, 15.1, 16.9, 18.5], color: C.amber }],
    options: {
      palette: [C.amber, C.copper],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 10,
      yMax: 20,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 17,
      titleSize: 24,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#BCCDC5',
      gridColor: '#E0E9E4',
      background: C.card,
      radius: 24,
      padding: 24,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const tensionTabs = tabs({
    id: 'bg-tabs',
    name: '三重矛盾标签页',
    x: 760,
    y: 620,
    width: 1040,
    height: 280,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'bg-tab-supply',
        label: '供给错配',
        icon: 'grid',
        title: '供给错配：高峰挤爆，平峰闲置',
        body: '核心商圈高峰利用率 72%，近郊社区高峰仅 14%；潮汐差异让“平均车桩比”掩盖了真实缺口。',
      },
      {
        id: 'bg-tab-exp',
        label: '体验断点',
        icon: 'zap',
        title: '体验断点：坏桩、占位与信息不准',
        body: '38% 的受访车主近 3 个月遇到过坏桩或燃油车占位；导航显示空闲、到场却充不上，最伤信任。',
      },
      {
        id: 'bg-tab-price',
        label: '价格迷雾',
        icon: 'tag',
        title: '价格迷雾：服务费不透明、峰谷差大',
        body: '同一商圈服务费从 0.3 到 0.8 元/度不等；62% 车主说不清自己这次充电的单价构成。',
      },
    ],
    style: {
      accent: C.copper,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EEF3EF',
      activeTabColor: C.primary,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 23,
      tabSize: 19,
    },
    shadow: cardShadow,
  });

  const dataHotspot = spot(
    'bg-hs',
    '热点 · 数据口径',
    1738,
    252,
    '数据口径',
    '教学示例数据：车桩比 = 新能源汽车保有量 ÷ 公共充电桩数量，未计入私人桩；2025E 为预测值。源数据请替换为当地统计公报与充电联盟月报。',
    'left',
    C.copper,
  );

  const nav = navBar(prefix);
  add(p, ...headerNodes, ...statCards, assume, ratioChart, tensionTabs, dataHotspot, ...nav);

  statCards.forEach((card, index) => enter(card, 'slideInLeft', 160 + index * 60, 500));
  enter(assume, 'riseIn', 340, 520);
  enter(ratioChart, 'chartReveal', 180, 1000);
  enter(tensionTabs, 'riseIn', 260, 520);
  enter(dataHotspot, 'fadeIn', 420, 400);

  richNotes(p, {
    minutes: 2,
    script:
      '先看背景。青岚市 2025 年新能源汽车保有量约 48 万辆，同比增长 32%；公共充电桩 2.6 万台，5 年增至 2.9 倍，看起来供给增长很快。但把两条曲线放在一起看：新能源车 5 年增至 4.3 倍，公共车桩比从 2021 年的 12.4 比 1 扩大到 18.5 比 1。也就是说，桩的增速没有追上车的增速。更关键的是结构问题：右下角三个标签分别对应供给错配、体验断点和价格迷雾，核心商圈高峰利用率 72%，近郊社区高峰只有 14%；38% 的车主遇到过坏桩或占位；同一商圈服务费差异也很大。因此我们提出调研假设：核心矛盾不是“桩不够”，而是“桩在哪里、好不好用、贵不贵”。这也是后面所有测算与策略的起点。',
    goal: '用供需两组数据说明青岚市补能市场的结构性矛盾，并提炼出可验证的调研假设。',
    points: [
      '需求端：NEV 保有量 48 万辆（2025E），5 年增至 4.3 倍；供给端公共桩 2.6 万台，5 年增至 2.9 倍。',
      '公共车桩比从 2021 年 12.4:1 扩大到 2025E 18.5:1，缺口持续扩大。',
      '结构性矛盾：核心商圈高峰利用率 72% vs 近郊社区高峰 14%；38% 车主近 3 个月遇到坏桩或占位；服务费差异大。',
      '调研假设：核心矛盾不是“桩不够”，而是“桩在哪里、好不好用、贵不贵”。',
    ],
    question: '如果只看公共车桩比 18.5:1，能不能直接得出“青岚市应该大规模建桩”的结论？为什么？',
    answer: '不能。车桩比只是一个平均数，没有反映空间与时段差异：核心区高峰拥挤、近郊平峰闲置；也没有反映设备可用率与价格。直接按平均数建桩，可能一边继续拥堵、一边形成低利用率资产。需要结合热力分布、利用率和单站模型进一步判断。',
    operation: '点击右下「三重矛盾」标签切换供给、体验、价格三类证据；点击图表右上角「数据口径」热点查看车桩比与预测值说明；点击「下一页」继续研究目标。',
    transition: '看到了矛盾，下一步要把它变成能研究的问题——我们进入目标与问题树。',
    board: '需求：48 万辆（5 年 ×4.3）；供给：2.6 万台（5 年 ×2.9）；车桩比 12.4 → 18.5；高峰 72% vs 近郊 14%。',
  });
  return p;
}

// ================================================================ 04 研究目标与问题树
function buildGoalsPage(): Page {
  const p = page('ev-goals', '研究目标与问题树', LIGHT_BG);
  const prefix = 'goals';
  const headerNodes = standardHeader(
    prefix,
    4,
    '01 调研启程 · 研究目标',
    '把“充电难”拆成可回答的问题',
    '先定研究问题与假设，再决定收什么数据、用什么方法；每个假设都要能被数据证实或推翻。',
  );

  const mainQuestion = group(
    [
      shape('roundRect', {
        id: 'goals-main-bg',
        name: '核心研究问题底板',
        x: 0,
        y: 0,
        width: 800,
        height: 168,
        radius: 24,
        fill: { type: 'solid', color: C.primary },
        shadow: cardShadow,
      }),
      t({
        id: 'goals-main-label',
        name: '核心研究问题标签',
        x: 24,
        y: 18,
        width: 560,
        height: 28,
        text: '核心研究问题 / KEY QUESTION',
        style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'goals-main-text',
        name: '核心研究问题',
        x: 24,
        y: 52,
        width: 660,
        height: 96,
        text: '青岚市充电服务市场，未来 3 年真正的结构性机会在哪里？',
        style: { fontFamily: SERIF_FONT, fontSize: 32, fontWeight: 800, color: C.onDark, lineHeight: 1.4, valign: 'middle', wrap: true },
      }),
      icon({
        id: 'goals-main-icon',
        name: '核心研究问题图标',
        x: 704,
        y: 42,
        width: 68,
        height: 68,
        icon: 'target',
        color: C.amber,
        strokeWidth: 1.9,
      }),
    ],
    { id: 'goals-main', name: '核心研究问题卡', x: 120, y: 240, width: 800, height: 168 },
  );

  const subSpecs = [
    { tag: 'RQ1 · 规模', title: '市场有多大、增速多快？', desc: '用 TAM / SAM / SOM 与区域热力，判断值不值得进。', icon: 'chartBar', bg: C.amberSoft, color: C.amberDeep },
    { tag: 'RQ2 · 人群', title: '谁在为什么场景付费？', desc: '按居住条件、出行强度与价格敏感度分群，而不是按年龄。', icon: 'users', bg: C.skySoft, color: C.skyDeep },
    { tag: 'RQ3 · 盈利', title: '单站模型能否持续？', desc: '拆解服务费、固定成本与增值收入，找到盈亏平衡与杠杆。', icon: 'briefcase', bg: C.copperSoft, color: C.copperDeep },
  ];
  const subCards: GroupNode[] = subSpecs.map((spec, index) => {
    const y = 436 + index * 132;
    return group(
      [
        shape('roundRect', {
          id: `goals-rq-bg-${index + 1}`,
          name: `子问题卡底板 ${index + 1}`,
          x: 0,
          y: 0,
          width: 800,
          height: 118,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: softShadow,
        }),
        icon({
          id: `goals-rq-icon-${index + 1}`,
          name: `子问题图标 ${index + 1}`,
          x: 22,
          y: 30,
          width: 56,
          height: 56,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.bg },
          radius: 16,
        }),
        t({
          id: `goals-rq-tag-${index + 1}`,
          name: `子问题编号 ${index + 1}`,
          x: 94,
          y: 14,
          width: 500,
          height: 26,
          text: spec.tag,
          style: { fontSize: 15, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
        }),
        t({
          id: `goals-rq-title-${index + 1}`,
          name: `子问题标题 ${index + 1}`,
          x: 94,
          y: 38,
          width: 680,
          height: 34,
          text: spec.title,
          style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
        }),
        t({
          id: `goals-rq-desc-${index + 1}`,
          name: `子问题说明 ${index + 1}`,
          x: 94,
          y: 74,
          width: 684,
          height: 30,
          text: spec.desc,
          style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false },
        }),
      ],
      { id: `goals-rq-${index + 1}`, name: `子问题卡 ${index + 1}`, x: 120, y, width: 800, height: 118 },
    );
  });

  const hypothesisSpecs = [
    {
      key: 'h1',
      frontTitle: 'H1 · 规模假设',
      frontBody: '核心区高密度覆盖，能否带来高于行业均值的单站收益？',
      backTitle: '验证：分区供需差',
      backBody: '对比 5 个片区的车桩比、利用率与租金，测算 SAM 与单站回收期。',
      accent: C.amber,
    },
    {
      key: 'h2',
      frontTitle: 'H2 · 人群假设',
      frontBody: '价格敏感的是通勤族，还是运营车司机？',
      backTitle: '验证：分群访谈 + 配额问卷',
      backBody: '480 份问卷按人群加权，18 位深访补足动机，观察价格与时间的取舍。',
      accent: C.copper,
    },
    {
      key: 'h3',
      frontTitle: 'H3 · 盈利假设',
      frontBody: '提升利用率与增值服务，能让单站跨过盈亏平衡吗？',
      backTitle: '验证：单站模型 + 情景测算',
      backBody: '拆解服务费、固定成本与增值收入，用三杠杆情景验证月毛利 2.17 万元。',
      accent: C.sky,
    },
  ];
  const hypothesisCards = hypothesisSpecs.map((spec, index) => {
    const card = flip({
      id: `goals-flip-${spec.key}`,
      name: `研究假设翻转卡 ${index + 1}`,
      x: 960,
      y: 240 + index * 216,
      width: 840,
      height: 200,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击卡片翻面看验证方式',
      front: {
        title: spec.frontTitle,
        body: `${spec.frontBody} 点击翻面，看用什么数据验证。`,
        background: C.card,
        color: C.ink,
        accent: spec.accent,
      },
      back: {
        title: spec.backTitle,
        body: spec.backBody,
        background: C.primary,
        color: C.onDark,
        accent: spec.accent,
      },
      shadow: cardShadow,
    });
    interact(card, 'doubleClick', [act.audio(AUDIO.chime, false)]);
    return card;
  });

  const nav = navBar(prefix);
  add(p, ...headerNodes, mainQuestion, ...subCards, ...hypothesisCards, ...nav);

  enter(mainQuestion, 'zoomIn', 140, 560);
  subCards.forEach((card, index) => enter(card, 'slideInLeft', 220 + index * 60, 500));
  hypothesisCards.forEach((card, index) => enter(card, 'card-flip', 200 + index * 80, 600));

  richNotes(p, {
    minutes: 2,
    script:
      '有了背景，下一步是把“充电难”变成一个可以研究的问题。我们先把核心问题写清楚：青岚市充电服务市场，未来 3 年真正的结构性机会在哪里？然后拆成三个子问题：第一，规模——市场有多大、增速多快？对应 TAM、SAM、SOM 与区域热力；第二，人群——谁在为什么场景付费？按居住条件、出行强度与价格敏感度分群，而不是简单按年龄；第三，盈利——单站模型能否持续？要拆服务费、固定成本和增值收入。右侧三张翻转卡分别是我们的三个假设 H1 规模、H2 人群、H3 盈利，点击卡片会翻到背面，看到每个假设对应的验证方式。请记住：假设不是结论，它的价值在于能被数据证实，也能被数据推翻。',
    goal: '掌握“核心问题 → 子问题 → 可验证假设”的拆解方法，并知道每个假设对应哪类证据。',
    points: [
      '核心问题要指向决策：青岚市未来 3 年的结构性机会在哪里。',
      '三个子问题：规模（TAM/SAM/SOM）、人群（分群与付费动机）、盈利（单站模型）。',
      '每个子问题都配一条可证伪的假设：H1 规模、H2 人群、H3 盈利。',
      '验证方式要事先写清：数据来源、对比分组与判断标准。',
    ],
    question: '把“用户很在意价格”当作研究假设，有什么问题？应该怎么改写？',
    answer: '“用户很在意价格”太笼统，不容易被证伪。可以改写为可测假设，例如：“当服务费从 0.5 元/度提高到 0.7 元/度时，价格敏感型车主的首选站点转换率会超过 25%。”这样既有变量、又有可比较的阈值。',
    operation: '点击右侧三张翻转卡查看正反面（双击卡片可播放提示音）；左侧问题树自上而下依次阅读；点击「下一页」进入调研方法与样本设计。',
    transition: '问题与假设定好了，接下来要回答：用什么方法、找多少人来验证？',
    board: '核心问题 → RQ1 规模 / RQ2 人群 / RQ3 盈利 → H1/H2/H3 假设与验证方式。',
  });
  return p;
}

// ================================================================ 05 调研方法与样本设计
function buildMethodPage(): Page {
  const p = page('ev-method', '调研方法与样本设计', LIGHT_BG);
  const prefix = 'm';
  const headerNodes = standardHeader(
    prefix,
    5,
    '01 调研启程 · 研究方法',
    '怎么问，比问什么更容易出错',
    '混合研究设计：定量看分布，定性看动机，暗访看真实体验；三种证据互相校验。',
  );

  const sampleTable = table({
    id: 'm-table',
    name: '调研对象与样本设计表',
    x: 120,
    y: 236,
    width: 760,
    height: 266,
    columns: ['方法', '对象', '样本量', '回答什么问题'],
    rows: [
      ['定量问卷', '青岚市新能源车主', '480 份有效', '分群特征、支付意愿、满意度'],
      ['深度访谈', '车主 12 人 + 运营方 6 人', '18 人', '决策动机、痛点场景、改进建议'],
      ['站点暗访', '核心区 / 近郊 / 枢纽站点', '24 个', '设备可用率、占位、价格公示'],
      ['评论分析', '充电 App 与地图评论', '1,200 条', '高频抱怨、服务断点、口碑关键词'],
    ],
    columnWeights: [1.0, 2.0, 1.1, 2.2],
    style: {
      headerBg: C.primary,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F3F7F4',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 14,
      rowHeight: 54,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const quotaGroup = group(
    [
      shape('roundRect', {
        id: 'm-quota-bg',
        name: '样本配额底板',
        x: 0,
        y: 0,
        width: 760,
        height: 196,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      t({
        id: 'm-quota-title',
        name: '样本配额标题',
        x: 24,
        y: 16,
        width: 700,
        height: 32,
        text: '样本结构：先定配额，再回收样本',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      progress({
        id: 'm-prog-1',
        name: '有效样本回收进度',
        x: 24,
        y: 62,
        width: 712,
        height: 20,
        value: 96,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.primary,
        fillColor2: C.mint,
        radius: 10,
        showLabel: true,
        labelColor: C.ink,
        fontSize: 17,
        labelPosition: 'right',
      }),
      t({
        id: 'm-prog-1-label',
        name: '有效样本回收说明',
        x: 24,
        y: 86,
        width: 712,
        height: 26,
        text: '有效样本 480 / 目标 500 份（回收率 96%）',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
      }),
      progress({
        id: 'm-prog-2',
        name: '核心城区样本占比',
        x: 24,
        y: 122,
        width: 712,
        height: 20,
        value: 50,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.copper,
        fillColor2: C.amber,
        radius: 10,
        showLabel: true,
        labelColor: C.ink,
        fontSize: 17,
        labelPosition: 'right',
      }),
      t({
        id: 'm-prog-2-label',
        name: '样本配额说明',
        x: 24,
        y: 148,
        width: 712,
        height: 32,
        text: '分层配额：核心城区 50% · 近郊 30% · 远郊 20%',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'm-quota', name: '样本配额卡', x: 120, y: 560, width: 760, height: 196 },
  );

  const tip = t({
    id: 'm-tip',
    name: '抽样原则提示',
    x: 120,
    y: 774,
    width: 760,
    height: 72,
    text: '抽样原则：先分层再配额，避免只问“最容易问到的人”；线上问卷设置逻辑校验与陷阱题，剔除无效样本。',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: C.amberSoft },
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
  });

  const methodQuiz = quiz({
    id: 'm-quiz',
    name: '抽样方法选择题（计分题 01）',
    x: 940,
    y: 236,
    width: 860,
    height: 584,
    prefix: '调研练习 01 · 抽样设计',
    question:
      '青岚市核心区与近郊的车主结构差异很大。要比较两类区域车主的满意度，同时控制车型与收入的影响，最合适的抽样方法是？',
    options: [
      { id: 'm-opt-a', text: '在充电站门口做街头便利抽样，谁有空就访问谁', correct: false },
      { id: 'm-opt-b', text: '按区域、车型与收入分层配额抽样，再在层内随机邀请', correct: true },
      { id: 'm-opt-c', text: '只访谈网约车司机，因为他们充电最频繁', correct: false },
      { id: 'm-opt-d', text: '把问卷发到公司内部微信群，方便快速回收', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ev_q_method',
    explanation:
      '分层配额抽样先按区域、车型与收入划分层，再在层内随机邀请，能保证每个关键类别都有足够样本，并降低结构偏差。便利抽样、单一群体和内部转发都会引入选择偏差，无法支持“区域比较”。',
    correctText: '答对了！分层配额既保证可比性，也让样本更接近总体结构。',
    wrongText: '再想想：要比较两类区域，并控制车型与收入，哪种方法能保证每个关键类别都有代表？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F7F5EE',
      optionHoverBg: '#EDF4F0',
      accent: C.primary,
      correctColor: C.success,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const nav = navBar(prefix);
  add(p, ...headerNodes, sampleTable, quotaGroup, tip, methodQuiz, ...nav);

  enter(sampleTable, 'slideInLeft', 140, 520);
  enter(quotaGroup, 'riseIn', 220, 520);
  enter(tip, 'fadeIn', 300, 460);
  enter(methodQuiz, 'slideInRight', 180, 560);

  richNotes(p, {
    minutes: 2,
    script:
      '研究方法这一页决定我们的结论可不可信。左边是一套混合研究设计：定量问卷计划回收 500 份，实际有效 480 份，回收率 96%；深度访谈 18 人，包括 12 位车主和 6 位运营方；站点暗访 24 个，覆盖核心区、近郊和枢纽；再抓取 1,200 条平台评论看高频抱怨。样本不是随便抓的：核心城区 50%、近郊 30%、远郊 20%，按区域分层配额。右边是一道计分题：要比较核心区和近郊车主的满意度，同时控制车型与收入的影响，最合适的抽样方法是什么？答案是 B，分层配额抽样，再在层内随机邀请。A 便利抽样和 C 单一群体都会带来选择偏差，D 内部群体会让样本高度同质化。请同学先作答，答对会记录首次正确与连击。',
    goal: '理解混合研究设计与分层配额抽样，能判断不同抽样方法的偏差风险。',
    points: [
      '四种证据：定量问卷（480 份有效）、深度访谈（18 人）、站点暗访（24 个）、评论分析（1,200 条）。',
      '样本配额：核心城区 50%、近郊 30%、远郊 20%，先分层再配额。',
      '分层配额抽样能保证关键类别都有代表，并支持组间比较；便利抽样、单一群体、内部转发都有选择偏差。',
      '预调研 30 份用于检验题干理解与逻辑校验，正式回收时剔除无效卷。',
    ],
    question: '为什么只访谈网约车司机，会让我们高估或低估某些需求？',
    answer: '网约车司机充电频次高、对时间和占位最敏感，但不代表有固定车位的通勤车主。只访谈他们会高估“快充 + 排队”的痛点，低估社区慢充与夜间价格敏感需求，导致画像和选址结论偏差。',
    operation: '完成右侧选择题：点击选项后即时判分，可用 3 次尝试并逐级查看提示；右上角标注计分题 01。左侧查看样本配额与回收进度；点击「下一页」继续执行路线。',
    transition: '样本设计好了，下一步把它排进四周的执行节奏。',
    board: '方法：问卷 480 + 深访 18 + 暗访 24 + 评论 1,200；配额 50/30/20；抽样：分层配额。',
  });
  return p;
}

// ================================================================ 06 调研执行路线
function buildFieldworkPage(): Page {
  const p = page('ev-field', '调研执行路线', LIGHT_BG);
  const prefix = 'f';
  const headerNodes = standardHeader(
    prefix,
    6,
    '01 调研启程 · 执行路线',
    '五步走完一轮调研冲刺',
    '用 4 周完成一轮可复用的研究闭环：每一步都有交付物与质量门槛。',
  );

  const planStepper = stepper({
    id: 'f-stepper',
    name: '调研执行五步路线步骤条',
    x: 120,
    y: 236,
    width: 1680,
    height: 236,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ev_step',
    steps: [
      { id: 'f-step-1', title: '定义问题', desc: '对齐决策 / 明确 3 个假设\n输出一页纸研究简报', icon: 'target' },
      { id: 'f-step-2', title: '抽样招募', desc: '分层配额 / 招募 18 位深访\n完成 30 份预调研', icon: 'users' },
      { id: 'f-step-3', title: '采集数据', desc: '问卷 480 份 / 暗访 24 个\n评论 1,200 条', icon: 'edit' },
      { id: 'f-step-4', title: '清洗分析', desc: '剔除无效卷 / 交叉分析\n主题编码与三角验证', icon: 'settings' },
      { id: 'f-step-5', title: '洞察汇报', desc: '一页纸结论 / 单站模型\n行动清单与负责人', icon: 'flag' },
    ],
    style: {
      accent: C.primary,
      doneColor: C.success,
      lineColor: C.rule,
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 21,
      descSize: 15,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const deliverChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'f-deliver-bg',
      name: '本周交付物底板',
      x: 0,
      y: 0,
      width: 800,
      height: 286,
      radius: 24,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: softShadow,
    }),
    t({
      id: 'f-deliver-label',
      name: '本周交付物标签',
      x: 26,
      y: 18,
      width: 520,
      height: 28,
      text: '本周交付物 / DELIVERABLES',
      style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  const deliverRows = [
    { icon: 'file', text: '研究简报 1 页：写清决策问题、3 个假设与用途', bg: C.amberSoft, color: C.amberDeep },
    { icon: 'message', text: '访谈纪要 18 份 + 站点检查表 24 份', bg: C.copperSoft, color: C.copperDeep },
    { icon: 'chartBar', text: '数据看板 1 份：样本结构、关键交叉、异常标记', bg: C.skySoft, color: C.skyDeep },
  ];
  deliverRows.forEach((row, index) => {
    const y = 66 + index * 68;
    deliverChildren.push(
      icon({
        id: `f-deliver-icon-${index + 1}`,
        name: `交付物图标 ${index + 1}`,
        x: 26,
        y,
        width: 44,
        height: 44,
        icon: row.icon,
        color: row.color,
        strokeWidth: 2.1,
        background: { type: 'solid', color: row.bg },
        radius: 12,
      }),
      t({
        id: `f-deliver-text-${index + 1}`,
        name: `交付物 ${index + 1}`,
        x: 86,
        y: y - 4,
        width: 686,
        height: 54,
        text: row.text,
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    );
  });
  const deliverables = group(deliverChildren, { id: 'f-deliverables', name: '本周交付物卡', x: 120, y: 494, width: 800, height: 286 });

  const gateChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'f-gates-bg',
      name: '质量闸门底板',
      x: 0,
      y: 0,
      width: 840,
      height: 286,
      radius: 24,
      fill: { type: 'solid', color: C.primary },
      shadow: cardShadow,
    }),
    t({
      id: 'f-gates-label',
      name: '质量闸门标签',
      x: 26,
      y: 18,
      width: 520,
      height: 28,
      text: '三道质量闸门 / GATES',
      style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  const gateRows = [
    { icon: 'users', text: '样本闸门：核心城区 ≥50%，运营车司机 ≥20%' },
    { icon: 'shield', text: '质量闸门：无效卷 ≤5%，陷阱题通过率 ≥95%' },
    { icon: 'check', text: '洞察闸门：每个结论至少 2 类证据交叉验证' },
  ];
  gateRows.forEach((row, index) => {
    const y = 62 + index * 68;
    gateChildren.push(
      icon({
        id: `f-gate-icon-${index + 1}`,
        name: `质量闸门图标 ${index + 1}`,
        x: 26,
        y: y + 2,
        width: 38,
        height: 38,
        icon: row.icon,
        color: C.amber,
        strokeWidth: 2.1,
      }),
      t({
        id: `f-gate-text-${index + 1}`,
        name: `质量闸门 ${index + 1}`,
        x: 78,
        y: y - 4,
        width: 730,
        height: 52,
        text: row.text,
        style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    );
  });
  const gates = group(gateChildren, { id: 'f-gates', name: '三道质量闸门卡', x: 960, y: 494, width: 840, height: 286 });

  const readout = t({
    id: 'f-readout',
    name: '当前聚焦阶段（动态文本）',
    x: 120,
    y: 806,
    width: 1130,
    height: 58,
    text: "当前聚焦：{{ev_step == '0' ? '定义问题 · 对齐决策' : (ev_step == '1' ? '抽样招募 · 锁定配额' : (ev_step == '2' ? '采集数据 · 三类证据' : (ev_step == '3' ? '清洗分析 · 三角验证' : '洞察汇报 · 行动清单')))}}",
    padding: 14,
    radius: 20,
    background: { type: 'solid', color: C.card },
    style: { fontSize: 19, fontWeight: 700, color: C.primary, valign: 'middle', wrap: false },
  });

  const hint = t({
    id: 'f-hint',
    name: '步骤条操作提示',
    x: 1280,
    y: 818,
    width: 520,
    height: 34,
    text: '点击上方任一步骤，可切换当前聚焦',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('ev_step', '0')]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, planStepper, deliverables, gates, readout, hint, ...nav);

  enter(planStepper, 'riseIn', 120, 560);
  enter(deliverables, 'slideInLeft', 200, 520);
  enter(gates, 'slideInRight', 240, 520);
  enter(readout, 'fadeIn', 320, 460);
  enter(hint, 'fadeIn', 360, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '调研不是“发完问卷就结束”，而是一条有节奏的流水线。上方是五步执行路线：第一步定义问题，对齐业务决策、明确三个假设，产出一页纸研究简报；第二步抽样招募，按区域分层配额，招募 18 位深访对象，先做 30 份预调研；第三步采集数据，回收 480 份有效问卷、完成 24 个站点暗访、整理 1,200 条评论；第四步清洗分析，剔除无效卷、做交叉分析和主题编码；第五步洞察汇报，输出一页纸结论、单站模型和行动清单。每一步都有交付物和质量闸门：样本闸门、质量闸门、洞察闸门。页面下方的动态文本会跟随你点击的步骤变化——请同学依次点击五步，观察“当前聚焦”如何切换，同时记住这道题：如果只有问卷一种证据，结论风险在哪里？',
    goal: '理解五步调研执行流程、每一步的交付物与质量闸门，并体验步骤条与变量联动。',
    points: [
      '五步路线：定义问题 → 抽样招募 → 采集数据 → 清洗分析 → 洞察汇报。',
      '交付物：研究简报、访谈纪要与检查表、数据看板；每步都要可复核。',
      '三道闸门：样本结构（核心城区 ≥50%、运营车司机 ≥20%）、质量（无效卷 ≤5%）、洞察（至少 2 类证据交叉验证）。',
      '点击步骤条会写入变量 ev_step，底部动态文本随之显示当前聚焦任务。',
    ],
    question: '为什么必须做 30 份预调研，而不是直接大规模发放 500 份问卷？',
    answer: '预调研用来检验题干是否被理解、选项是否穷尽、逻辑跳转是否顺畅、答题时长是否合理。若直接大规模发放，题目歧义或逻辑错误会污染整批数据，返工成本更高。预调研后修订问卷，再正式回收，才能保证 480 份有效样本的质量。',
    operation: '点击上方五步步骤条切换当前步骤，观察底部“当前聚焦”动态文本；点击「下一页」进入行业图谱与关键角色。',
    transition: '流程清楚了，我们再看一眼整条产业链：谁在赚钱，谁掌握关键资源？',
    board: '定义问题 → 抽样招募 → 采集数据 → 清洗分析 → 洞察汇报；交付物 + 三道质量闸门。',
  });
  return p;
}

// ================================================================ 07 行业图谱与关键角色
function buildChainPage(): Page {
  const p = page('ev-chain', '行业图谱与关键角色', LIGHT_BG);
  const prefix = 'c';
  const headerNodes = standardHeader(
    prefix,
    7,
    '01 调研启程 · 行业图谱',
    '一条充电链，四类玩家分利润',
    '从设备与电力，到站点运营，再到用户服务：看懂每个环节靠什么赚钱，才能判断钱该往哪里投。',
  );

  const stageSpecs = [
    {
      title: '上游 · 设备与电力',
      desc: '充电桩、功率模块、变压器与电网接入；靠设备销售、EPC 与电网服务费。',
      icon: 'cpu',
      iconBg: C.amberSoft,
      iconColor: C.amberDeep,
      tone: 'amber' as const,
      tip: '上游利润池：设备与模块竞争充分，毛利率通常低于运营服务；关注头部设备商的规模、海外收入与液冷超充技术迭代。',
    },
    {
      title: '中游 · 建站与运营',
      desc: '场地获取、建设、运维、定价与用户运营；靠服务费与利用率，利润最贴近运营。',
      icon: 'settings',
      iconBg: C.skySoft,
      iconColor: C.skyDeep,
      tone: 'sky' as const,
      tip: '中游利润池：服务费是收入入口，利用率 × 服务费 − 固定成本才是利润；选址与电价结构决定盈亏平衡点。',
    },
    {
      title: '下游 · 平台与流量',
      desc: '聚合平台、地图导航、支付与会员；靠导流佣金、广告与数据服务。',
      icon: 'smartphone',
      iconBg: C.copperSoft,
      iconColor: C.copperDeep,
      tone: 'copper' as const,
      tip: '下游利润池：掌握用户入口与支付触点，靠佣金、广告、会员与联名权益变现；数据合规是前提。',
    },
    {
      title: '用户 · 场景与补能',
      desc: '私家车、网约车、物流车与社区物业；用时间、价格与体验投票，决定谁被留下。',
      icon: 'users',
      iconBg: C.mintSoft,
      iconColor: C.primary,
      tone: 'mint' as const,
      tip: '需求端分层：通勤刚需、长途补能、社区慢充与运营车司机；不同人群的价格敏感度与时间价值完全不同。',
    },
  ];
  const stageCards: GroupNode[] = stageSpecs.map((spec, index) => {
    const x = 120 + index * 426;
    return group(
      [
        shape('roundRect', {
          id: `c-stage-bg-${index + 1}`,
          name: `产业链卡片底板 ${index + 1}`,
          x: 0,
          y: 0,
          width: 370,
          height: 250,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        icon({
          id: `c-stage-icon-${index + 1}`,
          name: `产业链图标 ${index + 1}`,
          x: 24,
          y: 24,
          width: 64,
          height: 64,
          icon: spec.icon,
          color: spec.iconColor,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.iconBg },
          radius: 18,
        }),
        t({
          id: `c-stage-title-${index + 1}`,
          name: `产业链标题 ${index + 1}`,
          x: 24,
          y: 104,
          width: 322,
          height: 34,
          text: spec.title,
          style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
        }),
        t({
          id: `c-stage-desc-${index + 1}`,
          name: `产业链说明 ${index + 1}`,
          x: 24,
          y: 144,
          width: 322,
          height: 88,
          text: spec.desc,
          style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.52, wrap: true },
        }),
      ],
      { id: `c-stage-${index + 1}`, name: `产业链环节 ${index + 1} · ${spec.title}`, x, y: 238, width: 370, height: 250 },
    );
  });
  const chevrons = [518, 944, 1370].map((cx, index) =>
    icon({
      id: `c-chevron-${index + 1}`,
      name: `产业链箭头 ${index + 1}`,
      x: cx - 16,
      y: 346,
      width: 32,
      height: 32,
      icon: 'chevronRight',
      color: C.amber,
      strokeWidth: 2.6,
    }),
  );
  const stageHotspots = [
    spot('c-hs-up', '热点 · 上游利润池', 424, 254, '上游', stageSpecs[0].tip, 'bottom', C.amber, C.amberDeep),
    spot('c-hs-mid', '热点 · 中游利润池', 850, 254, '中游', stageSpecs[1].tip, 'bottom', C.sky, C.skyDeep),
    spot('c-hs-down', '热点 · 下游利润池', 1276, 254, '下游', stageSpecs[2].tip, 'bottom', C.copper, C.copperDeep),
  ];

  const poolGroup = group(
    [
      shape('roundRect', {
        id: 'c-pool-bg',
        name: '利润池判断底板',
        x: 0,
        y: 0,
        width: 820,
        height: 366,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      t({
        id: 'c-pool-label',
        name: '利润池标签',
        x: 24,
        y: 18,
        width: 520,
        height: 28,
        text: '利润池判断 / PROFIT POOL',
        style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'c-pool-title',
        name: '利润池结论',
        x: 24,
        y: 46,
        width: 772,
        height: 40,
        text: '服务费是入口，利用率才是利润杠杆',
        style: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
      }),
      t({
        id: 'c-pool-body',
        name: '利润池三条判断',
        x: 24,
        y: 98,
        width: 772,
        height: 134,
        text: '· 单站收入 ≈ 充电量 × 服务费 + 增值服务\n· 固定成本（租金、折旧、运维）决定盈亏平衡点\n· 电价结构与峰谷差，决定忙时与闲时的利润',
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.72, valign: 'top', wrap: true },
      }),
      t({
        id: 'c-pool-p1-label',
        name: '服务费占比说明',
        x: 24,
        y: 244,
        width: 480,
        height: 28,
        text: '服务费收入占比 82%',
        style: { fontSize: 17, fontWeight: 700, color: C.body, valign: 'middle', wrap: false },
      }),
      progress({
        id: 'c-pool-p1',
        name: '服务费收入占比进度条',
        x: 24,
        y: 278,
        width: 480,
        height: 18,
        value: 82,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.amber,
        fillColor2: C.copper,
        radius: 9,
        showLabel: false,
        labelColor: C.ink,
        fontSize: 16,
        labelPosition: 'right',
      }),
      t({
        id: 'c-pool-p2-label',
        name: '增值服务占比说明',
        x: 524,
        y: 244,
        width: 272,
        height: 28,
        text: '增值服务占比 18%',
        style: { fontSize: 17, fontWeight: 700, color: C.body, valign: 'middle', wrap: false },
      }),
      progress({
        id: 'c-pool-p2',
        name: '增值服务占比进度条',
        x: 524,
        y: 278,
        width: 272,
        height: 18,
        value: 18,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: C.primary,
        fillColor2: C.mint,
        radius: 9,
        showLabel: false,
        labelColor: C.ink,
        fontSize: 16,
        labelPosition: 'right',
      }),
    ],
    { id: 'c-pool', name: '利润池判断卡', x: 120, y: 518, width: 820, height: 366 },
  );

  const rolesGroup = group(
    [
      shape('roundRect', {
        id: 'c-roles-bg',
        name: '访谈角色底板',
        x: 0,
        y: 0,
        width: 820,
        height: 366,
        radius: 24,
        fill: { type: 'solid', color: C.primary },
        shadow: cardShadow,
      }),
      t({
        id: 'c-roles-label',
        name: '访谈角色标签',
        x: 28,
        y: 22,
        width: 560,
        height: 28,
        text: '关键角色访谈清单 / WHO TO TALK TO',
        style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'c-roles-body',
        name: '关键角色清单',
        x: 28,
        y: 72,
        width: 764,
        height: 240,
        text: '· 运营商：掌握站点利用率与真实成本结构\n· 物业 / 场地方：决定点位、租金与社区入口\n· 电网 / 能源服务商：影响容量、电价与峰谷差\n· 车主 / 司机：用脚投票，决定真实需求',
        style: { fontSize: 21, fontWeight: 500, color: C.onDark, lineHeight: 2.0, valign: 'top', wrap: true },
      }),
      t({
        id: 'c-roles-note',
        name: '访谈角色提示',
        x: 28,
        y: 316,
        width: 764,
        height: 30,
        text: '18 位深访覆盖 4 类角色，避免只听单一视角。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'c-roles', name: '关键角色访谈清单卡', x: 980, y: 518, width: 820, height: 366 },
  );

  const nav = navBar(prefix);
  add(p, ...headerNodes, ...stageCards, ...chevrons, ...stageHotspots, poolGroup, rolesGroup, ...nav);

  stageCards.forEach((card, index) => enter(card, 'slideInLeft', 160 + index * 50, 500));
  chevrons.forEach((item, index) => enter(item, 'fadeIn', 240 + index * 50, 360));
  stageHotspots.forEach((item, index) => enter(item, 'fadeIn', 360 + index * 40, 360));
  enter(poolGroup, 'slideInLeft', 240, 540);
  enter(rolesGroup, 'slideInRight', 280, 540);

  richNotes(p, {
    minutes: 2,
    script:
      '把镜头拉远，充电服务不是“一个桩”的生意，而是一条完整的产业链。上游是设备与电力：充电桩、功率模块、变压器和电网接入，靠设备销售、EPC 工程和电网服务费赚钱；中游是建站与运营：拿场地、建设、运维、定价和用户运营，服务费只是收入入口，真正决定利润的是利用率；下游是平台与流量：聚合平台、地图导航、支付和会员，靠佣金、广告和数据服务；最后是用户端：私家车、网约车、物流车和社区物业，用时间、价格与体验投票。上方三张卡片右上角有热点，点击可以看到每个环节的利润池判断。下方左边是利润池结论：服务费收入占 82%，增值服务占 18%，固定成本决定盈亏平衡；右边提醒我们，调研不能只访谈一个角色：运营商、物业、电网和车主都要听，18 位深访覆盖四类角色，才能避免单一视角偏差。',
    goal: '建立充电服务产业链的整体认知，识别各环节的利润来源与关键访谈角色。',
    points: [
      '产业链四段：上游设备与电力、中游建站与运营、下游平台与流量、用户场景与补能。',
      '中游最贴近运营利润：服务费是入口，利用率与固定成本决定盈亏平衡。',
      '利润池结构（教学示例）：服务费收入占 82%，增值服务占 18%。',
      '访谈要覆盖四类角色：运营商、物业/场地方、电网/能源服务商、车主/司机；本次深访 18 人。',
    ],
    question: '如果只访谈充电运营商，会漏掉哪些关键信息？',
    answer: '会漏掉场地方的租金与点位逻辑、电网的容量与峰谷电价约束、车主的真实体验与支付意愿。运营商可能高估自己站点的服务，也可能把问题归因于外部；多角色交叉验证才能避免“自说自话”。',
    operation: '点击上游、中游、下游卡片上的三个热点查看利润池提示；点击「下一页」进入第 02 章市场大盘；点击「上一页」回到执行路线。',
    transition: '产业链看清了，接下来进入第 02 章市场大盘，用数据回答“这个市场到底有多大”。',
    board: '上游设备与电力 → 中游建站运营（利用率×服务费−固定成本）→ 下游平台流量 → 用户场景；访谈 4 类角色。',
  });
  return p;
}

// ================================================================ 09 市场规模与增长测算
function buildMarketPage(): Page {
  const p = page('ev-market', '市场规模与增长测算', LIGHT_BG);
  const prefix = 'mk';
  const headerNodes = standardHeader(
    prefix,
    9,
    '02 市场大盘 · 规模测算',
    'TAM、SAM、SOM：把大市场切成能吃的蛋糕',
    '2027E 青岚市充电服务全口径市场 18.6 亿元，公共快充可服务市场 8.4 亿元，第 3 年可获得市场约 0.53 亿元。',
  );

  const funnelGroup = group(
    [
      shape('roundRect', {
        id: 'mk-tam-bar',
        name: 'TAM 市场规模条',
        x: 0,
        y: 8,
        width: 700,
        height: 96,
        radius: 20,
        fill: { type: 'solid', color: C.amber },
        shadow: softShadow,
      }),
      t({
        id: 'mk-tam-title',
        name: 'TAM 标题',
        x: 22,
        y: 18,
        width: 340,
        height: 34,
        text: 'TAM · 全口径市场',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-tam-value',
        name: 'TAM 数值',
        x: 380,
        y: 12,
        width: 298,
        height: 44,
        text: '18.6 亿元 / 年',
        style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 800, color: C.goldInk, align: 'right', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-tam-sub',
        name: 'TAM 口径',
        x: 22,
        y: 60,
        width: 656,
        height: 26,
        text: '含居民桩、公共桩与增值服务，2023–2027E CAGR 约 24%',
        style: { fontSize: 15, fontWeight: 500, color: '#54410F', valign: 'middle', wrap: false },
      }),
      shape('roundRect', {
        id: 'mk-sam-bar',
        name: 'SAM 市场规模条',
        x: 70,
        y: 122,
        width: 560,
        height: 96,
        radius: 20,
        fill: { type: 'solid', color: C.copper },
        shadow: softShadow,
      }),
      t({
        id: 'mk-sam-title',
        name: 'SAM 标题',
        x: 92,
        y: 132,
        width: 270,
        height: 34,
        text: 'SAM · 公共快充',
        style: { fontSize: 22, fontWeight: 800, color: '#FFF8EE', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-sam-value',
        name: 'SAM 数值',
        x: 366,
        y: 126,
        width: 240,
        height: 44,
        text: '8.4 亿元 / 年',
        style: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: 800, color: '#FFF8EE', align: 'right', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-sam-sub',
        name: 'SAM 口径',
        x: 92,
        y: 174,
        width: 516,
        height: 26,
        text: '公共快充 + 目的地快充，约占 TAM 的 45%',
        style: { fontSize: 15, fontWeight: 500, color: '#FFF1E4', valign: 'middle', wrap: false },
      }),
      shape('roundRect', {
        id: 'mk-som-bar',
        name: 'SOM 市场规模条',
        x: 150,
        y: 236,
        width: 400,
        height: 96,
        radius: 20,
        fill: { type: 'solid', color: C.primary },
        shadow: softShadow,
      }),
      t({
        id: 'mk-som-title',
        name: 'SOM 标题',
        x: 172,
        y: 246,
        width: 170,
        height: 34,
        text: 'SOM · 可获得',
        style: { fontSize: 20, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-som-value',
        name: 'SOM 数值',
        x: 346,
        y: 242,
        width: 182,
        height: 40,
        text: '0.53 亿 / 年',
        style: { fontFamily: SERIF_FONT, fontSize: 23, fontWeight: 800, color: C.amber, align: 'right', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-som-sub',
        name: 'SOM 口径',
        x: 172,
        y: 286,
        width: 356,
        height: 26,
        text: '第 3 年 60 站，约占 SAM 的 6%',
        style: { fontSize: 14, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'mk-funnel', name: 'TAM SAM SOM 漏斗图', x: 120, y: 240, width: 700, height: 350 },
  );

  const formulaGroup = group(
    [
      shape('roundRect', {
        id: 'mk-formula-bg',
        name: 'SOM 公式底板',
        x: 0,
        y: 0,
        width: 700,
        height: 202,
        radius: 22,
        fill: { type: 'solid', color: C.primary },
        shadow: cardShadow,
      }),
      t({
        id: 'mk-formula-label',
        name: 'SOM 公式标签',
        x: 24,
        y: 16,
        width: 520,
        height: 26,
        text: 'SOM 测算 · 第 3 年',
        style: { fontSize: 15, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-formula-main',
        name: 'SOM 公式',
        x: 24,
        y: 46,
        width: 652,
        height: 42,
        text: '60 站 × 2,000 度/日 × 365 天 × 1.2 元/度',
        style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
      }),
      t({
        id: 'mk-formula-note',
        name: 'SOM 公式说明',
        x: 24,
        y: 96,
        width: 652,
        height: 88,
        text: '≈ 5,256 万元 / 年 ≈ 0.53 亿元 / 年（其中电费 0.7 元/度 + 服务费 0.5 元/度），约占 SAM 的 6%。第 3 年目标：布局 60 座站，日均 2,000 度。',
        style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'mk-formula', name: 'SOM 测算公式面板（初始隐藏）', x: 120, y: 620, width: 700, height: 202, visible: false },
  );

  const formulaBtn = actionBtn({
    id: 'mk-formula-btn',
    name: '展开 SOM 测算公式按钮',
    label: '代入 SOM 测算公式',
    x: 120,
    y: 838,
    width: 330,
    height: 56,
    icon: 'edit',
    tone: 'primary',
    fontSize: 20,
  });
  interact(formulaBtn, 'click', [act.toggle('mk-formula', 'rise'), act.audio(AUDIO.click, false)]);

  const marketChart = chart({
    id: 'mk-chart',
    name: '2027E 市场空间横向条形图',
    x: 920,
    y: 240,
    width: 880,
    height: 400,
    chartType: 'hbar',
    title: '2027E 市场空间（亿元 / 年）',
    categories: ['TAM 全口径（年）', 'SAM 公共快充（年）', 'SOM 第 3 年（年）'],
    series: [{ name: '市场空间', values: [18.6, 8.4, 0.53], color: C.amber }],
    options: {
      palette: [C.amber, C.copper, C.primary],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: false,
      valuePrefix: '',
      valueSuffix: ' 亿',
      fontSize: 18,
      titleSize: 25,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#BCCDC5',
      gridColor: '#E0E9E4',
      barRadius: 10,
      background: C.card,
      radius: 24,
      padding: 24,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const kpiSpecs = [
    { value: '24%', label: '2023–2027E 充电服务收入 CAGR', sub: '7.9 亿元 → 18.6 亿元', icon: 'chartLine', bg: C.amberSoft, color: C.amberDeep },
    { value: '55%', label: '公共快充占补能电量（2027E）', sub: '其余为居民慢充与目的地慢充', icon: 'zap', bg: C.skySoft, color: C.skyDeep },
  ];
  const kpiCards: GroupNode[] = kpiSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `mk-kpi-bg-${index + 1}`,
          name: `增长 KPI 底板 ${index + 1}`,
          x: 0,
          y: 0,
          width: 432,
          height: 140,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: softShadow,
        }),
        t({
          id: `mk-kpi-value-${index + 1}`,
          name: `增长 KPI 数值 ${index + 1}`,
          x: 24,
          y: 14,
          width: 240,
          height: 58,
          text: spec.value,
          style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
        }),
        t({
          id: `mk-kpi-label-${index + 1}`,
          name: `增长 KPI 标签 ${index + 1}`,
          x: 24,
          y: 74,
          width: 384,
          height: 28,
          text: spec.label,
          style: { fontSize: 18, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false },
        }),
        t({
          id: `mk-kpi-sub-${index + 1}`,
          name: `增长 KPI 说明 ${index + 1}`,
          x: 24,
          y: 102,
          width: 384,
          height: 24,
          text: spec.sub,
          style: { fontSize: 15, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false },
        }),
        icon({
          id: `mk-kpi-icon-${index + 1}`,
          name: `增长 KPI 图标 ${index + 1}`,
          x: 350,
          y: 22,
          width: 56,
          height: 56,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.bg },
          radius: 16,
        }),
      ],
      { id: `mk-kpi-${index + 1}`, name: `增长 KPI 卡 ${index + 1}`, x: 920 + index * 448, y: 662, width: 432, height: 140 },
    ),
  );

  const scopeNote = t({
    id: 'mk-scope-note',
    name: '市场口径说明',
    x: 920,
    y: 820,
    width: 880,
    height: 64,
    text: '口径：TAM 含居民桩、公共桩与增值服务；SAM 仅公共快充与目的地快充；SOM 为第 3 年 60 座站可获取的年收入。全部为教学示例。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, valign: 'middle', wrap: true },
  });

  const nav = navBar(prefix);
  add(p, ...headerNodes, funnelGroup, formulaGroup, formulaBtn, marketChart, ...kpiCards, scopeNote, ...nav);

  enter(funnelGroup, 'zoomIn', 160, 560);
  enter(formulaBtn, 'fadeIn', 320, 420);
  enter(marketChart, 'chartReveal', 200, 1000);
  enter(kpiCards[0], 'riseIn', 300, 500);
  enter(kpiCards[1], 'riseIn', 360, 500);
  enter(scopeNote, 'fadeIn', 420, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '市场有多大？不能随口说“百亿赛道”，要分层测算。左边是三个圈：TAM 是充电服务全口径市场，2027 年预测 18.6 亿元，包含居民桩、公共桩与增值服务；SAM 是公共快充和目的地快充可服务的市场，约 8.4 亿元，占 TAM 的 45%；SOM 是我们第 3 年真正能拿到的部分，约 0.53 亿元。右边的横向条形图把这三个数放在一起，注意 SOM 很小，是因为我们假设第 3 年布局 60 座站、每站日均 2,000 度、综合单价 1.2 元/度。点击左下角按钮，会展开 SOM 的测算公式：60 站 × 2,000 度 × 365 天 × 1.2 元 = 5,256 万元，约 0.53 亿元，占 SAM 约 6%。提醒大家：TAM 大不代表你能吃到，SOM 才是资源配置和融资故事的基础。2023 到 2027 年充电服务收入年复合增速约 24%，增长快，但竞争也会加剧。',
    goal: '掌握 TAM、SAM、SOM 的定义与测算口径，并能用图表和公式解释市场空间。',
    points: [
      'TAM 18.6 亿元/年（2027E，全口径，含居民桩、公共桩与增值服务）；2023–2027E CAGR 约 24%。',
      'SAM 8.4 亿元/年（公共快充 + 目的地快充，占 TAM 约 45%）。',
      'SOM 0.53 亿元/年：60 站 × 2,000 度/日 × 365 天 × 1.2 元/度 ≈ 5,256 万元，占 SAM 约 6%。',
      '公共快充占补能电量约 55%，其余为居民慢充与目的地慢充；测算必须写清口径。',
    ],
    question: '为什么 SOM 只有 0.53 亿元，却仍然值得做？',
    answer: '因为 SOM 是“可获得市场”，对应 60 座站的真实布局计划，背后是 5,256 万元的年收入和可验证的单站模型；TAM 再大，如果不能转化为站点与客户，就没有意义。SOM 也是后续融资与预算的锚点：先证明 60 站能跑通，再谈复制。',
    operation: '点击左下方「代入 SOM 测算公式」展开或收起公式面板；观察右侧横向条形图与两张增长 KPI 卡；点击「下一页」进入区域热力与选址。',
    transition: '总量看完了，但市场不是均匀的——下一站，我们把地图打开，看区域之间的冷热差。',
    board: 'TAM 18.6 亿（全口径）→ SAM 8.4 亿（公共快充 45%）→ SOM 0.53 亿（60 站、6%）；CAGR ≈ 24%。',
  });
  return p;
}

// ================================================================ 10 区域格局与选址热力
function buildHeatmapPage(): Page {
  const p = page('ev-heat', '区域格局与选址热力', LIGHT_BG);
  const prefix = 'ht';
  const headerNodes = standardHeader(
    prefix,
    10,
    '02 市场大盘 · 区域格局',
    '热潮不均：选址决定一半胜负',
    '把城市切成 4 个热力片区：需求密度、竞争强度与租金，共同决定单站上限。',
  );

  const heatImage = img({
    id: 'ht-map',
    name: '青岚市充电需求热力示意图',
    x: 120,
    y: 255,
    width: 900,
    height: 560,
    assetId: ASSET.map,
    fit: 'contain',
    radius: 24,
    border: { color: C.rule, width: 2, opacity: 1 },
    alt: '原创热力示意图：青岚市四个片区按高峰需求着色，核心商圈与高铁枢纽热力最强，产业园区中等，近郊社区最低；地图标注候选点位 A（核心商圈）、B（高铁枢纽）、C（产业园区）及主要道路与滨江绿带，均为教学示例，非真实地理信息。',
    shadow: cardShadow,
  });

  const caption = t({
    id: 'ht-cap',
    name: '热力地图操作说明',
    x: 122,
    y: 828,
    width: 900,
    height: 34,
    text: '点击地图上的 4 个热点，查看片区供需画像；颜色越深，高峰需求越旺。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const heatSpots = [
    spot('ht-hs-core', '热点 · 核心商圈', 342, 382, '核心商圈', '核心商圈：高峰利用率 72%（全天约 50%），租金最高、竞品 7 家；适合高周转超充，但回收期对租金和竞争高度敏感。', 'right', C.copper),
    spot('ht-hs-hub', '热点 · 高铁枢纽', 727, 347, '高铁枢纽', '高铁枢纽：高峰利用率 64%（全天约 44%），日均客流 8 万人次；竞品仅 2 家，2027 年规划新增 1,200 个车位，是候选 B 点。', 'right', C.copper),
    spot('ht-hs-park', '热点 · 产业园区', 777, 612, '产业园区', '产业园区：高峰利用率 48%（全天约 33%）；租金低且有园区补贴，需求随入驻率爬坡，适合作为储备点位。', 'right', C.copper),
    spot('ht-hs-sub', '热点 · 近郊社区', 352, 647, '近郊社区', '近郊社区：全天利用率约 11.7%，夜间慢充需求尚未形成；租金低，但重资产进入容易长期低负荷。', 'left', C.sky, C.skyDeep),
  ];

  const zoneSpecs = [
    { label: '核心商圈 · 高峰利用率 72% · 竞品 7 家', value: 72, color: C.amber, color2: C.copper },
    { label: '高铁枢纽 · 高峰利用率 64% · 竞品 2 家', value: 64, color: C.copper, color2: C.amber },
    { label: '产业园区 · 高峰利用率 48% · 竞品 3 家', value: 48, color: C.sky, color2: C.mint },
    { label: '近郊社区 · 高峰利用率 14% · 竞品 0 家', value: 14, color: '#7FA9B4', color2: '#B9DCE7' },
  ];
  const panelChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'ht-panel-bg',
      name: '片区热度面板底板',
      x: 0,
      y: 0,
      width: 730,
      height: 584,
      radius: 24,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: cardShadow,
    }),
    t({
      id: 'ht-panel-label',
      name: '片区热度标签',
      x: 26,
      y: 18,
      width: 560,
      height: 28,
      text: '片区热度与竞争 / ZONE SCORE',
      style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
    t({
      id: 'ht-panel-title',
      name: '片区热度标题',
      x: 26,
      y: 46,
      width: 678,
      height: 36,
      text: '高峰利用率：最高与最低相差 5 倍',
      style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
    }),
  ];
  zoneSpecs.forEach((spec, index) => {
    const y = 94 + index * 96;
    panelChildren.push(
      t({
        id: `ht-zone-label-${index + 1}`,
        name: `片区利用率标签 ${index + 1}`,
        x: 26,
        y,
        width: 678,
        height: 28,
        text: spec.label,
        style: { fontSize: 18, fontWeight: 700, color: C.body, valign: 'middle', wrap: false },
      }),
      progress({
        id: `ht-zone-progress-${index + 1}`,
        name: `片区利用率进度条 ${index + 1}`,
        x: 26,
        y: y + 34,
        width: 678,
        height: 18,
        value: spec.value,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: spec.color,
        fillColor2: spec.color2,
        radius: 9,
        showLabel: true,
        labelColor: C.ink,
        fontSize: 16,
        labelPosition: 'right',
      }),
    );
  });
  panelChildren.push(
    t({
      id: 'ht-panel-note',
      name: '选址读图提示',
      x: 26,
      y: 478,
      width: 678,
      height: 86,
      text: '读图提示：利用率是“结果指标”，租金、竞品与政策是“约束条件”。选址不是选最热的地方，而是选“需求 × 可得性 × 成本”最平衡的点。',
      padding: 12,
      radius: 14,
      background: { type: 'solid', color: C.mintSoft },
      style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
    }),
  );
  const zonePanel = group(panelChildren, { id: 'ht-panel', name: '片区热度与竞争面板', x: 1070, y: 255, width: 730, height: 584 });

  const nav = navBar(prefix);
  add(p, ...headerNodes, heatImage, ...heatSpots, zonePanel, caption, ...nav);

  enter(heatImage, 'zoomIn', 120, 560);
  heatSpots.forEach((item, index) => enter(item, 'fadeIn', 260 + index * 40, 360));
  enter(zonePanel, 'slideInRight', 180, 540);
  zonePanel.children.forEach((child, index) => {
    if (child.type === 'progress') enter(child, 'barFill', 320 + (index - 3) * 50, 900);
  });
  enter(caption, 'fadeIn', 340, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '市场总量之外，更重要的是空间结构。来看这张青岚市热力示意地图：颜色越深，高峰需求越旺。四个片区差异非常大：核心商圈高峰利用率 72%，但租金最高、竞品 7 家；高铁枢纽高峰利用率 64%，日均客流 8 万人次，竞品只有 2 家，而且 2027 年规划新增 1,200 个车位；产业园区高峰利用率 48%，租金低、有补贴，但需求需要随入驻率爬坡；近郊社区高峰利用率只有 14%，全天大约 11.7%。请同学依次点击地图上四个热点，查看每个片区的画像。右侧进度条把高峰利用率和竞品数量放在一起：最高和最低相差 5 倍。这里要建立一个关键判断：选址不是选最热的地方，而是选“需求 × 可得性 × 成本”最平衡的点。这个判断会在第 22 页的选址闯关里用到。',
    goal: '读懂区域热力地图与利用率差异，建立“需求—竞争—成本”平衡的选址思维。',
    points: [
      '核心商圈：高峰利用率 72%（全天约 50%），竞品 7 家，租金最高。',
      '高铁枢纽：高峰利用率 64%（全天约 44%），竞品 2 家，2027 年规划新增 1,200 个车位。',
      '产业园区：高峰利用率 48%（全天约 33%），竞品 3 家，租金低、有补贴。',
      '近郊社区：高峰利用率 14%（全天约 11.7%），竞品 0 家，需求尚未形成；选址要看“需求 × 可得性 × 成本”。',
    ],
    question: '核心商圈利用率最高，为什么不一定是最佳首站？',
    answer: '因为利用率只是结果指标。核心商圈租金最高、竞品 7 家，进入后要承担更高的固定成本和价格竞争，回收期可能被拉长。高铁枢纽利用率略低，但客流稳定、竞品少、政策有增量，综合“需求—竞争—成本”更平衡。',
    operation: '依次点击地图上的核心商圈、高铁枢纽、产业园区、近郊社区四个热点查看提示；观察右侧四条进度条；点击「下一页」进入增长打地鼠闯关。',
    transition: '看清了片区的冷热，下一关我们用一场地鼠闯关，算一算增长目标到底差几格。',
    board: '商圈 72%/7 家；枢纽 64%/2 家/规划 +1,200 位；园区 48%/3 家；社区 14%（全天 11.7%）。',
  });
  return p;
}

// ================================================================ 11 互动闯关 01 · 增长打地鼠
function buildMoleGamePage(): Page {
  const p = page('ev-mole', '互动闯关 01：增长打地鼠', LIGHT_BG);
  const prefix = 'mole';
  const headerNodes = standardHeader(
    prefix,
    11,
    '02 市场大盘 · 互动闯关 01',
    '增长打地鼠：8 格目标，一格不差',
    '单站月充电量要从 4.8 万度提升 25% 到 6.0 万度；按每格 0.75 万度折算，该敲几只地鼠？',
  );

  const spark = effectNode('mole-spark', '敲击星光特效', 'sparkles', [C.amber, C.cream, C.mint], 30);
  const confetti = effectNode('mole-confetti', '通关彩带特效', 'confetti', [C.amber, C.copper, C.mint, C.cream, C.sky], 56);

  const checkBtn = actionBtn({
    id: 'mole-check',
    name: '核对答案按钮',
    label: '核对答案',
    x: 24,
    y: 274,
    width: 182,
    height: 52,
    icon: 'check',
    tone: 'primary',
    fontSize: 18,
    paddingX: 14,
  });
  const resetBtn = actionBtn({
    id: 'mole-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: 224,
    y: 274,
    width: 182,
    height: 52,
    icon: 'refresh',
    tone: 'ghost',
    fontSize: 18,
    paddingX: 14,
  });

  const winBanner = group(
    [
      shape('roundRect', {
        id: 'mole-win-bg',
        name: '过关横幅底板',
        x: 0,
        y: 0,
        width: 382,
        height: 92,
        radius: 16,
        fill: { type: 'solid', color: C.successSoft },
        stroke: { color: C.success, width: 2 },
      }),
      icon({
        id: 'mole-win-icon',
        name: '过关图标',
        x: 14,
        y: 28,
        width: 36,
        height: 36,
        icon: 'check',
        color: C.onDark,
        strokeWidth: 2.4,
        background: { type: 'solid', color: C.success },
        radius: 10,
      }),
      t({
        id: 'mole-win-text',
        name: '过关横幅文字',
        x: 62,
        y: 12,
        width: 306,
        height: 68,
        text: '过关！8 只地鼠全部敲中，目标达成。',
        style: { fontSize: 20, fontWeight: 800, color: C.primary, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'mole-win', name: '过关横幅（初始隐藏）', x: 24, y: 346, width: 382, height: 92, visible: false },
  );

  const hintBanner = group(
    [
      shape('roundRect', {
        id: 'mole-hint-bg',
        name: '提示横幅底板',
        x: 0,
        y: 0,
        width: 382,
        height: 92,
        radius: 16,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      icon({
        id: 'mole-hint-icon',
        name: '提示图标',
        x: 14,
        y: 28,
        width: 36,
        height: 36,
        icon: 'info',
        color: C.amberDeep,
        strokeWidth: 2.2,
      }),
      t({
        id: 'mole-hint-text',
        name: '提示横幅文字',
        x: 62,
        y: 12,
        width: 306,
        height: 68,
        text: '还没敲够 8 只：先算 4.8 × 1.25 = 6.0 万度。',
        style: { fontSize: 18, fontWeight: 700, color: C.ink, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'mole-hint', name: '提示横幅（初始隐藏）', x: 24, y: 346, width: 382, height: 92, visible: false },
  );

  const taskPanel = group(
    [
      shape('roundRect', {
        id: 'mole-task-bg',
        name: '任务卡底板',
        x: 0,
        y: 0,
        width: 430,
        height: 660,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'mole-task-label',
        name: '任务卡标签',
        x: 24,
        y: 18,
        width: 340,
        height: 28,
        text: '任务卡 · 增长测算',
        style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: 'mole-formula',
        name: '增长测算算式',
        x: 20,
        y: 50,
        width: 390,
        height: 58,
        text: '4.8 × 1.25 ÷ 0.75 = ?',
        style: { fontSize: 30, fontWeight: 900, color: C.ink, align: 'center', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mole-formula-hint',
        name: '算式提示',
        x: 24,
        y: 110,
        width: 382,
        height: 28,
        text: '结果是几，就敲几只地鼠（每只 = 1 格）',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false },
      }),
      shape('rect', {
        id: 'mole-divider',
        name: '任务卡分隔线',
        x: 24,
        y: 148,
        width: 382,
        height: 2,
        fill: { type: 'solid', color: C.rule },
      }),
      t({
        id: 'mole-count',
        name: '已敲击数量（动态文本）',
        x: 24,
        y: 162,
        width: 382,
        height: 60,
        text: '已敲击 {{ev_mole_hits}} / 8',
        style: { fontSize: 38, fontWeight: 900, color: C.primary, align: 'center', valign: 'middle', wrap: false },
      }),
      t({
        id: 'mole-state',
        name: '闯关状态（动态文本）',
        x: 24,
        y: 226,
        width: 382,
        height: 32,
        text: "{{ev_mole_done == 'win' ? '闯关成功 · 目标达成' : '进行中 · 敲够 8 只自动过关'}}",
        style: { fontSize: 18, fontWeight: 700, color: C.copperDeep, align: 'center', valign: 'middle', wrap: false },
      }),
      checkBtn,
      resetBtn,
      winBanner,
      hintBanner,
      t({
        id: 'mole-tip',
        name: '玩法说明',
        x: 24,
        y: 460,
        width: 382,
        height: 176,
        text: '玩法说明\n① 先算 4.8 × 1.25 = 6.0，再除以 0.75 得 8；\n② 结果为几，就敲几只地鼠；\n③ 每只只能敲一次，敲后消失；\n④ 敲满 8 只自动过关并撒彩带；\n⑤ 点「重新开始」可重置全部地鼠。',
        padding: 16,
        radius: 16,
        background: { type: 'solid', color: '#F7F5EE' },
        style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.65, valign: 'top', wrap: true },
      }),
    ],
    { id: 'mole-task', name: '增长测算任务卡', x: 120, y: 236, width: 430, height: 660 },
  );

  const board = shape('roundRect', {
    id: 'mole-board',
    name: '地鼠田盘面底板',
    x: 590,
    y: 236,
    width: 1150,
    height: 660,
    radius: 28,
    fill: { type: 'solid', color: C.primary },
    stroke: { color: C.amber, width: 2 },
    shadow: cardShadow,
  });
  const boardTitle = t({
    id: 'mole-board-title',
    name: '盘面标题',
    x: 624,
    y: 256,
    width: 420,
    height: 36,
    text: '地鼠田 · 敲击区',
    style: { fontSize: 22, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
  });
  const boardHint = t({
    id: 'mole-board-hint',
    name: '盘面提示',
    x: 1240,
    y: 256,
    width: 466,
    height: 36,
    text: '目标 8 只 · 每只只能敲一次',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, align: 'right', valign: 'middle', wrap: false },
  });

  const moleButtons: ButtonNode[] = [];
  const hideAllMoles = (effect: 'fade' | 'pop' = 'fade'): Action[] =>
    Array.from({ length: 9 }, (_, i) => act.hide(`mole-btn-${i + 1}`, effect));
  for (let i = 0; i < 9; i += 1) {
    const n = i + 1;
    const col = i % 3;
    const row = Math.floor(i / 3);
    const moleBtn = btn({
      id: `mole-btn-${n}`,
      name: `敲击地鼠 ${n} 按钮`,
      x: 648 + col * 352,
      y: 312 + row * 182,
      width: 330,
      height: 162,
      label: `敲地鼠 ${n}`,
      icon: 'zap',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: C.amber,
        hoverBackground: C.amberBright,
        textColor: '#16302A',
        fontSize: 25,
        fontWeight: 800,
        radius: 24,
        borderColor: '#FFE5A8',
        borderWidth: 3,
        paddingX: 22,
      },
      shadow: cardShadow,
    });
    interact(
      moleBtn,
      'click',
      [
        act.addVar('ev_mole_hits', '1'),
        act.hide(moleBtn.id, 'pop'),
        act.show('mole-spark', 'none'),
        act.audio(AUDIO.click, false),
        act.branch(when('ev_mole_hits', 'gte', '8'), [
          act.setVar('ev_mole_done', 'win'),
          ...hideAllMoles('fade'),
          act.show('mole-win', 'pop'),
          act.hide('mole-hint', 'fade'),
          act.show('mole-confetti', 'none'),
          act.audio(AUDIO.success, false),
        ]),
      ],
      { condition: when('ev_mole_hits', 'lt', '8') },
    );
    moleButtons.push(moleBtn);
  }

  interact(checkBtn, 'click', [
    act.branch(
      when('ev_mole_hits', 'gte', '8'),
      [
        act.setVar('ev_mole_done', 'win'),
        ...hideAllMoles('fade'),
        act.show('mole-win', 'pop'),
        act.hide('mole-hint', 'fade'),
        act.show('mole-confetti', 'none'),
        act.audio(AUDIO.success, false),
      ],
      [
        act.show('mole-hint', 'rise'),
        act.audio(AUDIO.alert, false),
        act.wait(1600),
        act.hide('mole-hint', 'fade'),
      ],
    ),
  ]);

  interact(resetBtn, 'click', [
    act.setVar('ev_mole_hits', '0'),
    act.setVar('ev_mole_done', 'idle'),
    act.hide('mole-win', 'fade'),
    act.hide('mole-hint', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ev_mole_hits', '0'),
    act.setVar('ev_mole_done', 'idle'),
    act.hide('mole-win', 'fade'),
    act.hide('mole-hint', 'fade'),
    act.hide('mole-confetti', 'none'),
    act.hide('mole-spark', 'none'),
    act.stopAudio(),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, spark, confetti, taskPanel, board, boardTitle, boardHint, ...moleButtons, ...nav);

  enter(taskPanel, 'slideInLeft', 140, 540);
  enter(board, 'zoomIn', 110, 540);
  enter(boardTitle, 'fadeIn', 180, 400);
  enter(boardHint, 'fadeIn', 220, 400);
  moleButtons.forEach((item, index) => enter(item, 'zoomIn', 180 + index * 36, 420));

  richNotes(p, {
    minutes: 2,
    script:
      '这一关用地鼠来练增长测算。任务卡上的算式是 4.8 × 1.25 ÷ 0.75：单站月充电量现在 4.8 万度，提升 25% 后是 4.8 × 1.25 = 6.0 万度；每 0.75 万度算一格，6.0 ÷ 0.75 = 8，所以结果是 8，要敲 8 只地鼠。右侧盘面有 9 只地鼠，每只只能敲一次：点击任意一只，地鼠消失、星光一闪，左侧“已敲击 x / 8”实时更新。敲到第 8 只时会自动弹出过关横幅并撒下彩带。如果还没敲够就点「核对答案」，会弹出提示横幅并在一段时间后自动收起；点「重新开始」会把计数清零、恢复全部 9 只地鼠。大家可以先心算再动手，想不起运算顺序时，看任务卡下方的玩法说明：先乘除后加减，先算 1.25 乘 4.8 得 6.0，再除以 0.75 得 8。',
    goal: '在增长测算情境中练习“先乘除后加减”与数量对应，并体验变量累加、条件分支与重置本页。',
    points: [
      '算式 4.8 × 1.25 ÷ 0.75 = 8：先算 4.8 × 1.25 = 6.0 万度，再算 6.0 ÷ 0.75 = 8 格。',
      '每敲一只地鼠，变量 ev_mole_hits 累加 1，并隐藏该地鼠；动态文本“已敲击 x / 8”实时刷新。',
      '敲满 8 只触发 ev_mole_hits ≥ 8 的分支：写入 ev_mole_done = win，显示过关横幅与彩带。',
      '「核对答案」在未满 8 只时给出提示；「重新开始」清零变量并调用 resetPage 恢复全部地鼠；进入页面时也会自动重置。',
    ],
    question: '如果误把“提升 25%”理解成“变成 25%”，答案会变成多少？会带来什么错误？',
    answer: '会把 4.8 × 1.25 错算成 4.8 × 0.25 = 1.2 万度，再除以 0.75 得 1.6 只，显然不对。“提升 25%”是在原值基础上增加 25%，应乘以 1.25；增长类指标要特别区分“增长率”和“增长到”。',
    operation: '先心算 4.8 × 1.25 ÷ 0.75；依次点击 8 只地鼠，观察“已敲击 x / 8”、星光特效与过关横幅；尝试中途点「核对答案」；点「重新开始」重置；点击「下一页」进入价格实验。',
    transition: '增长目标算清了，接下来看价格：服务费涨 1 毛，需求会掉多少？',
    board: '4.8 万度 × 1.25 = 6.0 万度；6.0 ÷ 0.75 = 8 格 → 敲 8 只；ev_mole_hits ≥ 8 过关。',
  });
  return p;
}

// ================================================================ 12 价格敏感度实验
function buildPricePage(): Page {
  const p = page('ev-price', '价格敏感度实验', LIGHT_BG);
  const prefix = 'pr';
  const headerNodes = standardHeader(
    prefix,
    12,
    '02 市场大盘 · 价格实验',
    '服务费涨 1 毛，需求会掉多少？',
    '拖动滑块设定快充服务费，观察模拟需求指数与三种定价区间如何切换——这是价格敏感度调研的核心实验。',
  );

  const priceSlider = slider({
    id: 'pr-slider',
    name: '快充服务费滑块（元/度）',
    x: 24,
    y: 58,
    width: 572,
    height: 116,
    label: '快充服务费（元/度）',
    min: 0.2,
    max: 0.9,
    step: 0.05,
    value: 0.5,
    unit: '元/度',
    decimals: 2,
    showValue: true,
    variableName: 'ev_price_sens',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.amber,
    thumbColor: C.primary,
    textColor: C.ink,
    fontSize: 20,
  });

  const runBtn = actionBtn({
    id: 'pr-run',
    name: '测算该价格按钮',
    label: '测算该价格',
    x: 24,
    y: 290,
    width: 252,
    height: 54,
    icon: 'chartLine',
    tone: 'primary',
    fontSize: 19,
    paddingX: 16,
  });
  const resetBtn = actionBtn({
    id: 'pr-reset',
    name: '回到基准价按钮',
    label: '回到 0.5',
    x: 292,
    y: 290,
    width: 184,
    height: 54,
    icon: 'refresh',
    tone: 'ghost',
    fontSize: 18,
    paddingX: 14,
  });

  const sliderCard = group(
    [
      shape('roundRect', {
        id: 'pr-card-bg',
        name: '价格实验卡底板',
        x: 0,
        y: 0,
        width: 620,
        height: 442,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'pr-card-label',
        name: '价格实验标签',
        x: 24,
        y: 18,
        width: 520,
        height: 28,
        text: '实验变量 · 快充服务费',
        style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      priceSlider,
      t({
        id: 'pr-current',
        name: '当前定价与需求指数（动态文本）',
        x: 24,
        y: 184,
        width: 572,
        height: 48,
        text: '当前定价 {{ev_price_sens}} 元/度 · 模拟需求指数 {{round(150 - 100 * ev_price_sens)}}',
        style: { fontSize: 22, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
      }),
      t({
        id: 'pr-tier',
        name: '推荐策略（动态文本）',
        x: 24,
        y: 236,
        width: 572,
        height: 36,
        text: '推荐策略：{{ev_price_tier}}',
        style: { fontSize: 20, fontWeight: 700, color: C.copperDeep, valign: 'middle', wrap: false },
      }),
      runBtn,
      resetBtn,
      t({
        id: 'pr-base-tip',
        name: '基准价说明',
        x: 24,
        y: 360,
        width: 572,
        height: 56,
        text: '基准价 0.5 元/度：模拟需求指数 100，与第 24 页单站账本的月毛利 2.17 万元对应。模型为线性弹性假设，用于教学演示。',
        style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'pr-card', name: '价格实验滑块卡', x: 120, y: 238, width: 620, height: 442 },
  );

  const guideRows = [
    { color: C.amber, text: '0.20–0.40 元/度 · 流量优先，毛利承压' },
    { color: C.success, text: '0.45–0.65 元/度 · 均衡定价，需求与毛利平衡' },
    { color: C.copper, text: '0.70–0.90 元/度 · 溢价试探，依赖服务差异化' },
  ];
  const guideChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'pr-guide-bg',
      name: '价格区间速览底板',
      x: 0,
      y: 0,
      width: 620,
      height: 204,
      radius: 22,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: softShadow,
    }),
    t({
      id: 'pr-guide-label',
      name: '价格区间速览标签',
      x: 24,
      y: 16,
      width: 520,
      height: 28,
      text: '价格区间速览 / PRICE ZONES',
      style: { fontSize: 15, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
  ];
  guideRows.forEach((row, index) => {
    const y = 58 + index * 48;
    guideChildren.push(
      shape('ellipse', {
        id: `pr-guide-dot-${index + 1}`,
        name: `价格区间色点 ${index + 1}`,
        x: 28,
        y: y + 10,
        width: 14,
        height: 14,
        fill: { type: 'solid', color: row.color },
      }),
      t({
        id: `pr-guide-text-${index + 1}`,
        name: `价格区间说明 ${index + 1}`,
        x: 54,
        y,
        width: 540,
        height: 36,
        text: row.text,
        style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle', wrap: false },
      }),
    );
  });
  const guideGroup = group(guideChildren, { id: 'pr-guide', name: '价格区间速览卡', x: 120, y: 696, width: 620, height: 204 });

  const demandChart = chart({
    id: 'pr-chart',
    name: '服务费与模拟需求指数折线图',
    x: 780,
    y: 236,
    width: 1020,
    height: 346,
    chartType: 'line',
    title: '模拟需求指数：服务费每涨 0.05 元，指数降 5 点',
    categories: ['0.20', '0.30', '0.40', '0.50', '0.60', '0.70', '0.80', '0.90'],
    series: [{ name: '模拟需求指数', values: [130, 120, 110, 100, 90, 80, 70, 60], color: C.primary }],
    options: {
      palette: [C.primary, C.amber],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 50,
      yMax: 140,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 17,
      titleSize: 24,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#BCCDC5',
      gridColor: '#E0E9E4',
      background: C.card,
      radius: 24,
      padding: 24,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const lowPanel = group(
    [
      shape('roundRect', {
        id: 'pr-panel-low-bg',
        name: '流量优先区底板',
        x: 0,
        y: 0,
        width: 1020,
        height: 284,
        radius: 24,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      icon({
        id: 'pr-panel-low-icon',
        name: '流量优先区图标',
        x: 26,
        y: 26,
        width: 58,
        height: 58,
        icon: 'zap',
        color: C.amberDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#FBE2A6' },
        radius: 16,
      }),
      t({
        id: 'pr-panel-low-title',
        name: '流量优先区标题',
        x: 104,
        y: 26,
        width: 870,
        height: 42,
        text: '流量优先区 · 0.20–0.40 元/度',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: 'pr-panel-low-body',
        name: '流量优先区说明',
        x: 104,
        y: 80,
        width: 876,
        height: 156,
        text: '模拟需求指数 110–130，订单充足；但服务费低于单站固定成本的摊销要求，适合新站冷启动或引流，不适合全站长期采用。',
        style: { fontSize: 21, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'pr-panel-low', name: '流量优先区面板（初始隐藏）', x: 780, y: 598, width: 1020, height: 284, visible: false },
  );

  const midPanel = group(
    [
      shape('roundRect', {
        id: 'pr-panel-mid-bg',
        name: '均衡定价区底板',
        x: 0,
        y: 0,
        width: 1020,
        height: 284,
        radius: 24,
        fill: { type: 'solid', color: '#EAF4EE' },
        stroke: { color: C.success, width: 2 },
      }),
      icon({
        id: 'pr-panel-mid-icon',
        name: '均衡定价区图标',
        x: 26,
        y: 26,
        width: 58,
        height: 58,
        icon: 'chartLine',
        color: C.success,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.successSoft },
        radius: 16,
      }),
      t({
        id: 'pr-panel-mid-title',
        name: '均衡定价区标题',
        x: 104,
        y: 26,
        width: 870,
        height: 42,
        text: '均衡定价区 · 0.45–0.65 元/度',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: 'pr-panel-mid-body',
        name: '均衡定价区说明',
        x: 104,
        y: 80,
        width: 876,
        height: 156,
        text: '模拟需求指数 85–105，与成熟站点 60% 左右的利用率匹配；在 0.5 元/度基准下，单站月毛利约 2.17 万元（见第 24 页账本）。',
        style: { fontSize: 21, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'pr-panel-mid', name: '均衡定价区面板', x: 780, y: 598, width: 1020, height: 284 },
  );

  const highPanel = group(
    [
      shape('roundRect', {
        id: 'pr-panel-high-bg',
        name: '溢价试探区底板',
        x: 0,
        y: 0,
        width: 1020,
        height: 284,
        radius: 24,
        fill: { type: 'solid', color: C.copperSoft },
        stroke: { color: C.copper, width: 2 },
      }),
      icon({
        id: 'pr-panel-high-icon',
        name: '溢价试探区图标',
        x: 26,
        y: 26,
        width: 58,
        height: 58,
        icon: 'tag',
        color: C.copperDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#F6D4BE' },
        radius: 16,
      }),
      t({
        id: 'pr-panel-high-title',
        name: '溢价试探区标题',
        x: 104,
        y: 26,
        width: 870,
        height: 42,
        text: '溢价试探区 · 0.70–0.90 元/度',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: 'pr-panel-high-body',
        name: '溢价试探区说明',
        x: 104,
        y: 80,
        width: 876,
        height: 156,
        text: '模拟需求指数降至 80 及以下，价格敏感用户流向邻近站点；只有配套休息室、超充与增值服务，才能支撑溢价。',
        style: { fontSize: 21, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'pr-panel-high', name: '溢价试探区面板（初始隐藏）', x: 780, y: 598, width: 1020, height: 284, visible: false },
  );

  interact(runBtn, 'click', [
    act.hide('pr-panel-low', 'fade'),
    act.hide('pr-panel-mid', 'fade'),
    act.hide('pr-panel-high', 'fade'),
    act.branch(
      when('ev_price_sens', 'lte', '0.4'),
      [
        act.setVar('ev_price_tier', '流量优先'),
        act.show('pr-panel-low', 'rise'),
        act.audio(AUDIO.chime, false),
      ],
      [
        act.branch(
          when('ev_price_sens', 'lte', '0.65'),
          [
            act.setVar('ev_price_tier', '均衡定价'),
            act.show('pr-panel-mid', 'rise'),
            act.audio(AUDIO.success, false),
          ],
          [
            act.setVar('ev_price_tier', '溢价试探'),
            act.show('pr-panel-high', 'rise'),
            act.audio(AUDIO.alert, false),
          ],
        ),
      ],
    ),
  ]);

  interact(resetBtn, 'click', [
    act.setVar('ev_price_sens', '0.5'),
    act.setVar('ev_price_tier', '待测算'),
    act.hide('pr-panel-low', 'fade'),
    act.hide('pr-panel-high', 'fade'),
    act.show('pr-panel-mid', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  interact(p, 'pageEnter', [
    act.branch(
      when('ev_price_sens', 'lte', '0.4'),
      [
        act.setVar('ev_price_tier', '流量优先'),
        act.hide('pr-panel-mid', 'none'),
        act.show('pr-panel-low', 'none'),
      ],
      [
        act.branch(
          when('ev_price_sens', 'lte', '0.65'),
          [act.setVar('ev_price_tier', '均衡定价')],
          [
            act.setVar('ev_price_tier', '溢价试探'),
            act.hide('pr-panel-mid', 'none'),
            act.show('pr-panel-high', 'none'),
          ],
        ),
      ],
    ),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, sliderCard, guideGroup, demandChart, lowPanel, midPanel, highPanel, ...nav);

  enter(sliderCard, 'slideInLeft', 140, 540);
  enter(guideGroup, 'riseIn', 260, 500);
  enter(demandChart, 'chartReveal', 180, 1000);
  enter(midPanel, 'riseIn', 280, 500);

  richNotes(p, {
    minutes: 2,
    script:
      '价格敏感度是充电服务调研的核心问题之一。左边滑块控制快充服务费，范围 0.20 到 0.90 元/度，步长 0.05；我们用一个线性的教学简化模型：需求指数 = 150 − 100 × 服务费，也就是服务费每涨 0.05 元，指数降 5 点。基准价 0.5 元/度时指数是 100，对应第 24 页单站账本里月毛利 2.17 万元。请同学拖动滑块，观察上方读数和折线图：0.20 到 0.40 元是“流量优先区”，指数 110 到 130，订单多但毛利承压；0.45 到 0.65 元是“均衡定价区”，指数 85 到 105；0.70 元以上是“溢价试探区”，指数降到 80 及以下。选好价格后，点击「测算该价格」，系统会按区间切换下方的策略面板并更新“推荐策略”；点「回到 0.5」会恢复基准价与面板。请注意：这是模拟弹性，不是真实价格需求曲线，真实项目需要用问卷价格测试或 A/B 实验校准。',
    goal: '理解价格敏感度与分区间定价策略，体验滑块变量、动态文本与条件分支的联动。',
    points: [
      '模拟需求指数 = 150 − 100 × 服务费；0.5 元/度 → 指数 100，每涨 0.05 元指数降 5 点。',
      '三个区间：0.20–0.40 流量优先（指数 110–130）；0.45–0.65 均衡定价（85–105）；0.70–0.90 溢价试探（≤80）。',
      '0.5 元/度对应第 24 页单站月毛利 2.17 万元；单一价格策略很难同时兼顾引流与利润。',
      '点击「测算该价格」按变量分支切换面板；「回到 0.5」重置价格与推荐策略；模型为线性弹性教学简化。',
    ],
    question: '如果把服务费从 0.5 元提高到 0.7 元，模拟需求指数从 100 降到 80，收入一定增加吗？',
    answer: '不一定。收入 = 价格 × 需求量：服务费从 0.5 到 0.7 涨 40%，需求指数从 100 到 80 降 20%，在这个线性模型下服务费收入约增加 12%（0.7×80=56 vs 0.5×100=50）；但还要考虑固定成本、客户流失和竞争反应，尤其 0.7 元已进入溢价区，若没有增值服务支撑，实际流失可能高于模型。',
    operation: '拖动滑块设定 0.30、0.50、0.80 三个价格，每次点击「测算该价格」观察动态读数、折线图与策略面板切换；点击「回到 0.5」重置；点击「下一页」进入第 03 章用户洞察。',
    transition: '价格实验做完了，下一章我们走进用户：四类充电人群，到底为什么付费？',
    board: '需求指数 = 150 − 100 × 服务费；≤0.40 流量优先，0.45–0.65 均衡，≥0.70 溢价；基准 0.5 → 100。',
  });
  return p;
}

// ================================================================ 14 用户画像：四类充电人群
function buildPersonaPage(): Page {
  const p = page('ev-persona', '用户画像：四类充电人群', LIGHT_BG);
  const prefix = 'pe';
  const headerNodes = standardHeader(
    prefix,
    14,
    '03 用户洞察 · 人群画像',
    '四类充电人群，四种付费理由',
    '用“居住条件 × 出行强度 × 价格敏感”三个变量分群，比按年龄划分更能解释充电行为。',
  );

  const personaTabs = tabs({
    id: 'pe-tabs',
    name: '四类充电人群标签页',
    x: 120,
    y: 240,
    width: 1060,
    height: 560,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'pe-tab-commuter',
        label: '通勤刚需族',
        icon: 'briefcase',
        title: '通勤刚需族 · 38%',
        body:
          '画像：有固定车位，日常通勤 30–50 公里；工作日夜间慢充为主，周末商场快充补电。\n痛点：老旧小区增容难，公共车位常被燃油车占用。\n支付意愿：对服务费敏感，愿意为“保证有位”支付 0.1–0.2 元/度溢价。',
      },
      {
        id: 'pe-tab-travel',
        label: '长途补能客',
        icon: 'send',
        title: '长途补能客 · 16%',
        body:
          '画像：节假日跨城出行，关注高速服务区与枢纽快充；单次补能 30–60 分钟。\n痛点：排队时间长、价格不透明、坏桩信息更新滞后。\n支付意愿：时间优先，愿为“5 分钟补能”多支付 0.3–0.5 元/度。',
      },
      {
        id: 'pe-tab-community',
        label: '社区慢充族',
        icon: 'home',
        title: '社区慢充族 · 22%',
        body:
          '画像：无固定车位或物业电容不足，依赖目的地公共慢充与单位充电。\n痛点：夜间找不到稳定慢充位，物业协调周期长。\n支付意愿：价格高度敏感，优先选择 0.3–0.5 元/度服务费。',
      },
      {
        id: 'pe-tab-driver',
        label: '运营车司机',
        icon: 'smartphone',
        title: '运营车司机 · 24%',
        body:
          '画像：网约车与物流车，日均行驶 200–300 公里，每日补能 1–2 次。\n痛点：高峰排队与占位直接减少营运收入，极度依赖 App 实时状态。\n支付意愿：对服务费敏感，但愿意为“确定性”支付会员月费。',
      },
    ],
    style: {
      accent: C.copper,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EEF3EF',
      activeTabColor: C.primary,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 25,
      tabSize: 19,
    },
    shadow: cardShadow,
  });

  const sampleChart = chart({
    id: 'pe-chart',
    name: '样本人群构成环形图',
    x: 1220,
    y: 240,
    width: 580,
    height: 360,
    chartType: 'donut',
    title: '样本构成（N=480）',
    categories: ['通勤刚需族', '运营车司机', '社区慢充族', '长途补能客'],
    series: [{ name: '样本占比', values: [38, 24, 22, 16], color: C.amber }],
    options: {
      palette: [C.amber, C.copper, C.sky, C.mint],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 22,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: '#BCCDC5',
      gridColor: '#E0E9E4',
      donutInner: 0.58,
      background: C.card,
      radius: 24,
      padding: 22,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const tipBtn = actionBtn({
    id: 'pe-tip-btn',
    name: '展开画像使用提醒按钮',
    label: '展开画像使用提醒',
    x: 1220,
    y: 622,
    width: 330,
    height: 54,
    icon: 'lightbulb',
    tone: 'primary',
    fontSize: 19,
    paddingX: 18,
  });
  interact(tipBtn, 'click', [act.toggle('pe-tip', 'rise'), act.audio(AUDIO.click, false)]);

  const tipPanel = group(
    [
      shape('roundRect', {
        id: 'pe-tip-bg',
        name: '画像使用提醒底板',
        x: 0,
        y: 0,
        width: 580,
        height: 204,
        radius: 20,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      t({
        id: 'pe-tip-title',
        name: '画像使用提醒标题',
        x: 22,
        y: 16,
        width: 536,
        height: 30,
        text: '避免画像刻板化',
        style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: 'pe-tip-body',
        name: '画像使用提醒正文',
        x: 22,
        y: 50,
        width: 536,
        height: 140,
        text: '画像不是给用户贴标签，而是帮助团队对齐关键场景与取舍。写画像时优先用可验证的行为变量（充电频次、居住条件、价格敏感度），并标注样本量；不要把 18 位深访中的个别观点当成普遍结论。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.62, wrap: true },
      }),
    ],
    { id: 'pe-tip', name: '画像使用提醒卡（初始隐藏）', x: 1220, y: 692, width: 580, height: 204, visible: false },
  );

  const note = t({
    id: 'pe-note',
    name: '用户画像页操作提示',
    x: 120,
    y: 818,
    width: 1060,
    height: 56,
    text: '点击上方四类人群切换画像；右侧环形图来自 480 份有效问卷。画像用于对齐场景与取舍，不替代个体判断。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const nav = navBar(prefix);
  add(p, ...headerNodes, personaTabs, sampleChart, tipBtn, tipPanel, note, ...nav);

  enter(personaTabs, 'slideInLeft', 140, 540);
  enter(sampleChart, 'chartReveal', 200, 1000);
  enter(tipBtn, 'fadeIn', 300, 420);
  enter(note, 'fadeIn', 340, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '很多调研报告一写用户画像就是“25 到 35 岁、一二线城市、女性为主”，这对充电服务没有太大帮助。我们改用三个更能解释充电行为的变量：居住条件、出行强度、价格敏感度，把 480 份有效样本分成四类人。第一类是通勤刚需族，占 38%，有固定车位，工作日夜间慢充，周末商场补电，最怕车位被占，愿为“保证有位”多付 0.1 到 0.2 元/度；第二类是长途补能客，占 16%，节假日跨城，时间优先，愿为 5 分钟补能多付 0.3 到 0.5 元/度；第三类是社区慢充族，占 22%，没有固定车位，价格高度敏感，希望 0.3 到 0.5 元/度；第四类是运营车司机，占 24%，日均 200 到 300 公里，最怕排队占位，对服务费敏感但愿意为确定性付会员费。右侧环形图是样本构成。点左边标签可以逐个切换；点「展开画像使用提醒」会展开一张提醒卡：画像不是贴标签，要标注样本量、使用行为变量。',
    goal: '掌握用行为变量进行用户分群的方法，能说出四类充电人群的特征、痛点与支付意愿。',
    points: [
      '分群变量：居住条件 × 出行强度 × 价格敏感度，而不是只用年龄与性别。',
      '四类人群：通勤刚需族 38%、运营车司机 24%、社区慢充族 22%、长途补能客 16%，合计 100%。',
      '支付意愿差异：社区慢充族最敏感（0.3–0.5 元/度），长途补能客最看重时间（愿多付 0.3–0.5 元/度）。',
      '画像使用原则：行为变量、标注样本量、避免把个例当普遍结论。',
    ],
    question: '为什么“运营车司机”和“通勤刚需族”对排队的敏感度不同？',
    answer: '运营车司机把充电时间视为营业时间，排队 20 分钟就是直接的收入损失，因此对等待和占位极度敏感；通勤族更多是在夜间或周末补能，时间弹性较大，但对“有没有位”和价格更敏感。同样是痛点，背后的支付意愿不同，产品策略也要不同。',
    operation: '点击左侧四个标签切换人群画像；点击右侧「展开画像使用提醒」查看或收起提醒卡；点击「下一页」进入痛点翻牌配对。',
    transition: '四类人群画像有了，下一关把他们的痛点做成记忆翻牌，看看你能不能一次配对成功。',
    board: '通勤 38% / 运营车 24% / 社区慢充 22% / 长途 16%；变量：居住 × 出行 × 价格敏感。',
  });
  return p;
}

// ================================================================ 15 互动闯关 02 · 痛点翻牌配对
function buildMemoryGamePage(): Page {
  const p = page('ev-memory', '互动闯关 02：痛点翻牌配对', LIGHT_BG);
  const prefix = 'me';
  const headerNodes = standardHeader(
    prefix,
    15,
    '03 用户洞察 · 互动闯关 02',
    '痛点翻牌：6 张卡，配出 3 组真相',
    '先翻一张，再找它的“同痛相怜”伙伴；把 3 组用户痛点全部配对成功，看看你对充电体验的直觉。',
  );

  const spark = effectNode('me-spark', '配对成功星光特效', 'sparkles', [C.amber, C.cream, C.sky], 28);
  const confetti = effectNode('me-confetti', '配对通关彩带特效', 'confetti', [C.amber, C.copper, C.sky, C.mint, C.cream], 54);

  const resetBtn = actionBtn({
    id: 'me-reset',
    name: '翻牌重新开始按钮',
    label: '重新开始',
    x: 28,
    y: 470,
    width: 200,
    height: 54,
    icon: 'refresh',
    tone: 'amber',
    fontSize: 19,
    paddingX: 16,
  });

  const legendRows = [
    { icon: 'search', color: '#8ED4E4', text: '找桩难 · 导航信息不准' },
    { icon: 'clock', color: '#F3A878', text: '充电慢 · 排队与功率低' },
    { icon: 'lock', color: '#F0B429', text: '占位与坏桩 · 体验断点' },
  ];
  const panelChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'me-panel-bg',
      name: '翻牌挑战任务底板',
      x: 0,
      y: 0,
      width: 440,
      height: 650,
      radius: 28,
      fill: { type: 'solid', color: C.primary },
      stroke: { color: C.amber, width: 2 },
      shadow: cardShadow,
    }),
    t({
      id: 'me-panel-label',
      name: '翻牌挑战标签',
      x: 28,
      y: 24,
      width: 384,
      height: 28,
      text: '记忆挑战 · 用户痛点',
      style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 2, valign: 'middle', wrap: false },
    }),
    t({
      id: 'me-progress',
      name: '已配对进度（动态文本）',
      x: 28,
      y: 58,
      width: 384,
      height: 54,
      text: '已配对 {{ev_mem_matched}} / 3 组',
      style: { fontFamily: SERIF_FONT, fontSize: 37, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
    }),
    t({
      id: 'me-phase',
      name: '翻牌阶段提示（动态文本）',
      x: 28,
      y: 116,
      width: 384,
      height: 54,
      text: "{{ev_mem_phase == 'second' ? '已翻开第一张，再找它的同伴' : '点击任意卡片，翻开第一张'}}",
      style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, lineHeight: 1.4, valign: 'middle', wrap: true },
    }),
    shape('rect', {
      id: 'me-divider',
      name: '翻牌任务分隔线',
      x: 28,
      y: 180,
      width: 384,
      height: 2,
      fill: { type: 'solid', color: '#3B6B60' },
    }),
    t({
      id: 'me-legend-label',
      name: '图例标签',
      x: 28,
      y: 196,
      width: 384,
      height: 28,
      text: '图例：图标即配对线索',
      style: { fontSize: 15, fontWeight: 700, color: C.amberSoft, letterSpacing: 1, valign: 'middle', wrap: false },
    }),
  ];
  legendRows.forEach((row, index) => {
    const y = 234 + index * 44;
    panelChildren.push(
      icon({
        id: `me-legend-icon-${index + 1}`,
        name: `图例图标 ${index + 1}`,
        x: 28,
        y: y - 2,
        width: 34,
        height: 34,
        icon: row.icon,
        color: row.color,
        strokeWidth: 2.2,
      }),
      t({
        id: `me-legend-text-${index + 1}`,
        name: `图例文字 ${index + 1}`,
        x: 74,
        y: y - 2,
        width: 332,
        height: 36,
        text: row.text,
        style: { fontSize: 18, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false },
      }),
    );
  });
  panelChildren.push(
    t({
      id: 'me-rules',
      name: '翻牌规则',
      x: 28,
      y: 370,
      width: 384,
      height: 80,
      text: '规则：每次翻两张；配对成功卡片消失，配对失败自动翻回。3 组全部配对即过关，点「重新开始」可重玩。',
      style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.55, wrap: true },
    }),
    resetBtn,
    group(
      [
        shape('roundRect', {
          id: 'me-win-bg',
          name: '配对过关底板',
          x: 0,
          y: 0,
          width: 384,
          height: 84,
          radius: 16,
          fill: { type: 'solid', color: C.amberSoft },
          stroke: { color: C.amber, width: 2 },
        }),
        icon({
          id: 'me-win-icon',
          name: '配对过关图标',
          x: 14,
          y: 24,
          width: 36,
          height: 36,
          icon: 'trophy',
          color: C.amberDeep,
          strokeWidth: 2.2,
        }),
        t({
          id: 'me-win-text',
          name: '配对过关文字',
          x: 62,
          y: 12,
          width: 306,
          height: 60,
          text: '3 组全部配对！你是痛点捕手。',
          style: { fontSize: 20, fontWeight: 800, color: C.goldInk, lineHeight: 1.4, valign: 'middle', wrap: true },
        }),
      ],
      { id: 'me-win', name: '配对过关横幅（初始隐藏）', x: 28, y: 542, width: 384, height: 84, visible: false },
    ),
    t({
      id: 'me-mismatch',
      name: '配对失败提示（初始隐藏）',
      x: 28,
      y: 546,
      width: 384,
      height: 72,
      text: '不是同一类痛点，再记一下图标位置',
      padding: 12,
      radius: 14,
      background: { type: 'solid', color: C.amberSoft },
      style: { fontSize: 17, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', wrap: true },
    }),
  );
  // 初始隐藏的失败提示：通过 visible 属性在节点创建后设置更直观
  const mismatchNode = panelChildren[panelChildren.length - 1];
  mismatchNode.visible = false;

  const taskPanel = group(panelChildren, { id: 'me-panel', name: '记忆挑战任务卡', x: 120, y: 240, width: 440, height: 650 });

  const boardBg = shape('roundRect', {
    id: 'me-board',
    name: '翻牌区底板',
    x: 620,
    y: 240,
    width: 1120,
    height: 650,
    radius: 28,
    fill: { type: 'solid', color: '#E9F0EB' },
    stroke: { color: C.rule, width: 2 },
    shadow: softShadow,
  });
  const boardLabel = t({
    id: 'me-board-label',
    name: '翻牌区标签',
    x: 650,
    y: 256,
    width: 500,
    height: 28,
    text: '翻牌区 · 6 张线索卡',
    style: { fontSize: 16, fontWeight: 700, color: C.muted, letterSpacing: 1, valign: 'middle', wrap: false },
  });

  interface MemPair {
    key: string;
    label: string;
    symbol: string;
    color: string;
  }
  const pairMap: Record<string, MemPair> = {
    A: { key: 'A', label: '找桩难', symbol: 'search', color: C.sky },
    B: { key: 'B', label: '充电慢', symbol: 'clock', color: C.copper },
    C: { key: 'C', label: '占位与坏桩', symbol: 'lock', color: C.primary },
  };
  const cardOrder: string[] = ['A', 'B', 'C', 'B', 'A', 'C'];
  const cardPositions = [
    { x: 649, y: 296 },
    { x: 1015, y: 296 },
    { x: 1381, y: 296 },
    { x: 649, y: 574 },
    { x: 1015, y: 574 },
    { x: 1381, y: 574 },
  ];
  const partnerOf: Record<number, number> = { 1: 5, 2: 4, 3: 6, 4: 2, 5: 1, 6: 3 };

  const frontNodes: SceneNode[] = [];
  const backButtons: ButtonNode[] = [];
  for (let n = 1; n <= 6; n += 1) {
    const pair = pairMap[cardOrder[n - 1]];
    const pos = cardPositions[n - 1];
    const front = icon({
      id: `me-front-${n}`,
      name: `卡片 ${n} 正面 · ${pair.label}`,
      x: pos.x,
      y: pos.y,
      width: 330,
      height: 240,
      icon: pair.symbol,
      color: '#FDF9EF',
      strokeWidth: 2.4,
      background: { type: 'solid', color: pair.color },
      radius: 24,
      shadow: cardShadow,
      visible: false,
    });
    frontNodes.push(front);

    const cardBtn = btn({
      id: `me-btn-${n}`,
      name: `翻开卡片 ${n} 按钮`,
      x: pos.x,
      y: pos.y,
      width: 330,
      height: 240,
      label: `翻开卡片 ${n}`,
      icon: 'layers',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#FCFBF7',
        hoverBackground: '#F1EEE2',
        textColor: C.primary,
        fontSize: 24,
        fontWeight: 800,
        radius: 24,
        borderColor: '#C9D8D0',
        borderWidth: 2,
        paddingX: 20,
      },
      shadow: cardShadow,
    });
    backButtons.push(cardBtn);

    const partner = partnerOf[n];
    const firstPick: Action[] = [
      act.setVar('ev_mem_first', pair.key),
      act.setVar('ev_mem_first_card', String(n)),
      act.setVar('ev_mem_phase', 'second'),
      act.hide(`me-btn-${n}`, 'fade'),
      act.show(`me-front-${n}`, 'pop'),
      act.hide('me-mismatch', 'fade'),
      act.audio(AUDIO.click, false),
    ];
    const matchActions: Action[] = [
      act.hide(`me-front-${n}`, 'pop'),
      act.hide(`me-btn-${n}`, 'fade'),
      act.hide(`me-front-${partner}`, 'pop'),
      act.hide(`me-btn-${partner}`, 'fade'),
      act.addVar('ev_mem_matched', '1'),
      act.setVar('ev_mem_phase', 'idle'),
      act.setVar('ev_mem_first', ''),
      act.setVar('ev_mem_first_card', ''),
      act.hide('me-mismatch', 'fade'),
      act.show('me-spark', 'none'),
      act.audio(AUDIO.chime, false),
      act.branch(when('ev_mem_matched', 'gte', '3'), [
        act.show('me-win', 'pop'),
        act.show('me-confetti', 'none'),
        act.audio(AUDIO.success, false),
      ]),
    ];
    const restoreFirst: Action[] = [];
    for (let j = 1; j <= 6; j += 1) {
      if (j === n) continue;
      restoreFirst.push(
        act.branch(when('ev_mem_first_card', 'eq', String(j)), [
          act.hide(`me-front-${j}`, 'fade'),
          act.show(`me-btn-${j}`, 'fade'),
        ]),
      );
    }
    const mismatchActions: Action[] = [
      act.hide(`me-front-${n}`, 'fade'),
      act.show(`me-btn-${n}`, 'fade'),
      ...restoreFirst,
      act.setVar('ev_mem_phase', 'idle'),
      act.setVar('ev_mem_first', ''),
      act.setVar('ev_mem_first_card', ''),
      act.show('me-mismatch', 'rise'),
      act.audio(AUDIO.alert, false),
      act.wait(1000),
      act.hide('me-mismatch', 'fade'),
    ];
    interact(
      cardBtn,
      'click',
      [
        act.branch(when('ev_mem_phase', 'eq', 'idle'), firstPick, [
          act.branch(when('ev_mem_first', 'eq', pair.key), matchActions, mismatchActions),
        ]),
      ],
      { condition: when('ev_mem_matched', 'lt', '3') },
    );
  }

  interact(resetBtn, 'click', [
    act.setVar('ev_mem_first', ''),
    act.setVar('ev_mem_first_card', ''),
    act.setVar('ev_mem_phase', 'idle'),
    act.setVar('ev_mem_matched', '0'),
    act.hide('me-win', 'fade'),
    act.hide('me-mismatch', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ev_mem_first', ''),
    act.setVar('ev_mem_first_card', ''),
    act.setVar('ev_mem_phase', 'idle'),
    act.setVar('ev_mem_matched', '0'),
    act.hide('me-win', 'fade'),
    act.hide('me-mismatch', 'fade'),
    act.hide('me-confetti', 'none'),
    act.hide('me-spark', 'none'),
    act.stopAudio(),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, spark, confetti, taskPanel, boardBg, boardLabel, ...frontNodes, ...backButtons, ...nav);

  enter(taskPanel, 'slideInLeft', 140, 540);
  enter(boardBg, 'fadeIn', 120, 500);
  enter(boardLabel, 'fadeIn', 180, 380);
  backButtons.forEach((item, index) => enter(item, 'zoomIn', 200 + index * 40, 420));

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是记忆翻牌，主题是用户痛点。右侧有 6 张卡片，每张背面对应一个图标：放大镜代表“找桩难、导航信息不准”，时钟代表“充电慢、排队与功率低”，锁代表“占位与坏桩”。规则是每次翻两张：先点一张卡片，它会翻开显示图标，左侧提示变成“已翻开第一张，再找它的同伴”；再点另一张，如果图标相同，两张卡片配对成功消失，“已配对 x / 3 组”加一；如果不同，两张卡片会自动翻回，并提示“不是同一类痛点”。3 组全部配对后，会弹出过关横幅并撒彩带。点「重新开始」可以随时重玩，进入本页时也会自动重置。请两位同学轮流上台挑战，看看谁记得最快——记住，这个游戏不仅是记忆力，也是在帮你建立“痛点—图标”的条件反射。',
    goal: '通过记忆翻牌配对巩固三类核心充电痛点，并体验翻牌、分支判断、变量累加、成功特效与重置。',
    points: [
      '三组痛点：找桩难（导航信息不准）、充电慢（排队与功率低）、占位与坏桩（体验断点）。',
      '规则：每次翻两张，配对成功两张消失；失败自动翻回；3 组全部配对即过关。',
      '实现逻辑：首次翻开写入 ev_mem_first / ev_mem_first_card / ev_mem_phase；第二次用分支判断是否配对，失败时按记录恢复第一张卡。',
      '配对成功 ev_mem_matched 加 1；达到 3 时触发过关横幅与彩带；「重新开始」清零变量并 resetPage。',
    ],
    question: '三类痛点中，哪一类最容易被运营方低估？为什么？',
    answer: '“找桩难、信息不准”和“占位与坏桩”常常被低估，因为它们不直接体现在充电量里，却会让车主白跑一趟、直接流失。运营方容易只看设备在线率，而忽略导航信息滞后、燃油车占位等现场体验问题。调研要把“未发生的充电”也纳入视角。',
    operation: '依次点击 6 张卡片进行配对：第一次点击翻开第一张，第二次点击选择同伴；配对成功卡片消失，失败自动翻回；配对 3 组后触发彩带；点击「重新开始」重置全部卡片与进度。',
    transition: '痛点记住了，下一站把视角拉长：从找桩到评价，用户在哪些时刻最容易流失？',
    board: '三对：找桩难 ↔ 搜索；充电慢 ↔ 时钟；占位与坏桩 ↔ 锁。状态：idle → second；配对 3 组过关。',
  });
  return p;
}

// ================================================================ 16 用户旅程与关键时刻
function buildJourneyPage(): Page {
  const p = page('ev-journey', '用户旅程与关键时刻', LIGHT_BG);
  const prefix = 'jr';
  const headerNodes = standardHeader(
    prefix,
    16,
    '03 用户洞察 · 用户旅程',
    '五个关键时刻，决定下次还来不来',
    '从“出发前找桩”到“离场评价”，每个触点都在重塑信任；红色时刻是最容易流失的地方。',
  );

  const journeyStepper = stepper({
    id: 'jr-stepper',
    name: '用户充电旅程五阶段步骤条',
    x: 120,
    y: 236,
    width: 1680,
    height: 220,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ev_journey',
    steps: [
      { id: 'jr-step-1', title: '出发前找桩', desc: '导航准吗？\n空闲状态可信吗？', icon: 'search' },
      { id: 'jr-step-2', title: '到场确认', desc: '车位被占？设备可用？\n价格公示？', icon: 'eye' },
      { id: 'jr-step-3', title: '插枪充电', desc: '启动成功率\n功率与等待时长', icon: 'zap' },
      { id: 'jr-step-4', title: '支付结算', desc: '计费透明、发票\n优惠核销', icon: 'tag' },
      { id: 'jr-step-5', title: '离场评价', desc: '投诉响应\n复购与推荐', icon: 'message' },
    ],
    style: {
      accent: C.primary,
      doneColor: C.success,
      lineColor: C.rule,
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 20,
      descSize: 14,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const momentSpecs = [
    {
      id: 'jr-flip-1',
      title: 'M1 · 出发前',
      body: '导航显示“有桩”，到场却发现离线或排队。点击翻面，看对应的机会点。',
      backTitle: '机会：实时可用性',
      backBody: '把设备状态、车位占用与排队时长打通到导航；准确率提升能显著减少“白跑一趟”。',
      accent: C.amber,
    },
    {
      id: 'jr-flip-2',
      title: 'M2 · 到场',
      body: '车位被燃油车占用，或价格牌藏在角落。点击翻面，看对应的机会点。',
      backTitle: '机会：确定性体验',
      backBody: '地锁联动 + 明码标价 + 超时占位费，把“找位—插枪”的确定性做成差异化。',
      accent: C.copper,
    },
    {
      id: 'jr-flip-3',
      title: 'M3 · 支付',
      body: '服务费与电费混在一起，优惠规则复杂。点击翻面，看对应的机会点。',
      backTitle: '机会：透明账单',
      backBody: '下单前展示总价与分时价格，支付后自动开票；透明账单能显著降低投诉与流失。',
      accent: C.sky,
    },
  ];
  const momentCards = momentSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: `关键时刻翻转卡 ${index + 1}`,
      x: 120 + index * 400,
      y: 474,
      width: 380,
      height: 316,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面看机会点',
      front: {
        title: spec.title,
        body: spec.body,
        background: C.card,
        color: C.ink,
        accent: spec.accent,
      },
      back: {
        title: spec.backTitle,
        body: spec.backBody,
        background: C.primary,
        color: C.onDark,
        accent: spec.accent,
      },
      shadow: cardShadow,
    });
    interact(card, 'doubleClick', [act.audio(AUDIO.chime, false)]);
    return card;
  });

  const roleBtn = actionBtn({
    id: 'jr-role-btn',
    name: '切换旅程视角按钮',
    label: '切换：车主 / 运营车司机',
    x: 24,
    y: 240,
    width: 422,
    height: 52,
    icon: 'users',
    tone: 'amber',
    fontSize: 18,
    paddingX: 16,
  });
  interact(roleBtn, 'click', [act.toggleVar('ev_journey_role'), act.audio(AUDIO.click, false)]);

  const oppPanel = group(
    [
      shape('roundRect', {
        id: 'jr-opp-bg',
        name: '机会点面板底板',
        x: 0,
        y: 0,
        width: 470,
        height: 316,
        radius: 24,
        fill: { type: 'solid', color: C.primary },
        shadow: cardShadow,
      }),
      t({
        id: 'jr-opp-label',
        name: '机会点标签',
        x: 24,
        y: 20,
        width: 422,
        height: 28,
        text: '机会点排序 / OPPORTUNITY',
        style: { fontSize: 15, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'jr-opp-title',
        name: '机会点标题',
        x: 24,
        y: 48,
        width: 422,
        height: 66,
        text: '先修“确定性”，再谈“增值”',
        style: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: 800, color: C.onDark, lineHeight: 1.3, valign: 'middle', wrap: true },
      }),
      t({
        id: 'jr-role-text',
        name: '视角说明（动态文本）',
        x: 24,
        y: 122,
        width: 422,
        height: 98,
        text: "{{ev_journey_role == 'true' ? '运营车司机：最怕排队与占位，每分钟都是收入。' : '私家车主：最怕白跑一趟，时间与确定性优先。'}}",
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.6, valign: 'middle', wrap: true },
      }),
      roleBtn,
    ],
    { id: 'jr-opp', name: '关键时刻机会点面板', x: 1330, y: 474, width: 470, height: 316 },
  );

  const insight = t({
    id: 'jr-insight',
    name: '旅程洞察横幅',
    x: 120,
    y: 814,
    width: 1680,
    height: 68,
    text: '关键洞察：在“找桩—到场”阶段流失的用户，很难靠充电中的增值服务挽回；先解决确定性，再谈体验溢价。',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: C.mintSoft },
    style: { fontSize: 18, fontWeight: 600, color: C.primary, valign: 'middle', wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('ev_journey', '0'), act.setVar('ev_journey_role', '')]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, journeyStepper, ...momentCards, oppPanel, insight, ...nav);

  enter(journeyStepper, 'riseIn', 120, 560);
  momentCards.forEach((card, index) => enter(card, 'card-flip', 200 + index * 60, 600));
  enter(oppPanel, 'slideInRight', 240, 540);
  enter(insight, 'fadeIn', 380, 460);

  richNotes(p, {
    minutes: 2,
    script:
      '用户不是只在“插枪”那一刻才接触充电服务。上方步骤条把一次充电拆成五个关键时刻：出发前找桩、到场确认、插枪充电、支付结算、离场评价。点击任一步骤，可以看到这一步用户最在意什么。下面三张翻转卡是三个最容易流失的红色时刻：M1 出发前，导航显示有桩，到场却发现离线或排队；M2 到场，车位被燃油车占用，或者价格牌藏在角落；M3 支付，服务费和电费混在一起、优惠规则复杂。点击卡片翻面，会看到对应的机会点：实时可用性、确定性体验、透明账单。右边面板里有一个视角切换按钮，点击可以在私家车主与运营车司机之间切换，看看同一段旅程里两类人的痛点差异：车主最怕白跑一趟，运营车司机最怕排队占位，因为每分钟都是收入。底部洞察请记住：先修确定性，再谈增值。',
    goal: '理解用户充电旅程的五个阶段与三个关键时刻，能从不同用户视角识别机会点。',
    points: [
      '五阶段旅程：出发前找桩 → 到场确认 → 插枪充电 → 支付结算 → 离场评价；点击步骤条切换。',
      '三个关键流失时刻：M1 出发前（信息不准）、M2 到场（占位/价格不清）、M3 支付（账单复杂）。',
      '机会点：实时可用性、确定性体验、透明账单；先解决确定性，再谈增值服务。',
      '视角差异：私家车主最怕白跑一趟；运营车司机最怕排队占位；点击「切换：车主 / 运营车司机」查看动态文本变化。',
    ],
    question: '如果只能选一个时刻优先改进，你会选 M1、M2 还是 M3？请给出判断依据。',
    answer: '开放回答。参考：若目标是降低首单流失，优先 M1 实时可用性，因为用户还没到场就可能放弃；若目标是减少投诉与差评，优先 M2 占位与价格公示；若目标是提升复购与客单，优先 M3 透明账单与自动开票。选择要能对应具体指标（转化率、投诉率、复购率）。',
    operation: '点击上方五个旅程步骤查看阶段说明；点击三张翻转卡查看机会点（双击可播放提示音）；点击「切换：车主 / 运营车司机」观察右侧动态文本变化；点击「下一页」进入限时抢答。',
    transition: '旅程看清了，下一站进入限时抢答，看看你能不能把数据变成行动。',
    board: '五阶段：找桩 → 到场 → 充电 → 支付 → 评价；三机会：实时可用性 / 确定性体验 / 透明账单。',
  });
  return p;
}

// ================================================================ 17 限时抢答：一组数据，三种解读
function buildQuickQuizPage(): Page {
  const p = page('ev-quiz', '限时抢答：一组数据，三种解读', LIGHT_BG);
  const prefix = 'qz';
  const headerNodes = standardHeader(
    prefix,
    17,
    '03 用户洞察 · 限时抢答',
    '限时抢答：一组数据，三种解读',
    '60 秒内完成读图决策：别只看平均值，要看统计口径、结构与行动含义。',
  );

  const resetBtn = actionBtn({
    id: 'qz-reset',
    name: '重置计时与作答按钮',
    label: '重置计时与作答',
    x: 36,
    y: 424,
    width: 238,
    height: 54,
    icon: 'refresh',
    tone: 'amber',
    fontSize: 18,
    paddingX: 14,
  });

  const timerNode = timer({
    id: 'qz-timer',
    name: '60 秒抢答倒计时',
    x: 36,
    y: 58,
    width: 368,
    height: 150,
    mode: 'countdown',
    duration: 60,
    autoStart: true,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.onDark, bg: '#0F302A', borderColor: '#3B6B60', accent: C.amber, fontSize: 42, radius: 22 },
  });

  const quizPanel = group(
    [
      shape('roundRect', {
        id: 'qz-panel-bg',
        name: '限时抢答面板底板',
        x: 0,
        y: 0,
        width: 440,
        height: 660,
        radius: 26,
        fill: { type: 'solid', color: C.primary },
        stroke: { color: C.amber, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'qz-panel-label',
        name: '限时抢答标签',
        x: 36,
        y: 24,
        width: 368,
        height: 28,
        text: '限时抢答 · 60 秒',
        style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      timerNode,
      t({
        id: 'qz-status',
        name: '抢答状态（动态文本）',
        x: 36,
        y: 228,
        width: 368,
        height: 46,
        text: "{{ev_q_quick == 'correct' ? '答对了！保持节奏' : (ev_q_quick == 'wrong' ? '再读一遍数据，可以重试' : '等待你的答案')}}",
        style: { fontSize: 21, fontWeight: 700, color: C.amberSoft, valign: 'middle', wrap: false },
      }),
      t({
        id: 'qz-rules',
        name: '抢答规则',
        x: 36,
        y: 288,
        width: 368,
        height: 112,
        text: '规则：先读题干中的数据口径，再选最合理的行动；答错会逐级给出提示，最多 3 次尝试，用尽后揭示解析。',
        style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      resetBtn,
      t({
        id: 'qz-guide',
        name: '读图三步提示',
        x: 36,
        y: 500,
        width: 368,
        height: 116,
        text: '读图三步：① 看口径（高峰 / 全天 / 平均）；② 看约束（租金、竞品）；③ 看行动能否同时利用机会与约束。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'qz-panel', name: '限时抢答任务面板', x: 120, y: 238, width: 440, height: 660 },
  );

  const quickQuiz = quiz({
    id: 'qz-quiz',
    name: '限时读图抢答题（计分题 02）',
    x: 600,
    y: 238,
    width: 1200,
    height: 584,
    prefix: '限时抢答 01 · 读图决策',
    question:
      '调研显示：核心区高峰利用率 72%、租金是近郊的 2.6 倍；近郊高峰利用率仅 14%、全天约 11.7%。若只能先做一件事，最合理的选址动作是？',
    options: [
      { id: 'qz-opt-a', text: '继续在核心区加密站点，因为 72% 的利用率最高', correct: false },
      { id: 'qz-opt-b', text: '先在近郊做小规模快充试点，并用分时价格把核心区高峰需求引导出去', correct: true },
      { id: 'qz-opt-c', text: '把核心区所有站点服务费上调 50%，利润自然提高', correct: false },
      { id: 'qz-opt-d', text: '停止建站，等新能源车保有量自己增长', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ev_q_quick',
    explanation:
      '核心区 72% 是高峰时段利用率，看似最高，但租金是近郊的 2.6 倍、竞品 7 家，继续加密会拉长回收期；近郊 14% 是高峰利用率、全天只有 11.7%，需求尚未验证。更稳的动作是“近郊小规模试点 + 分时价格引导”，用可控投入验证需求，同时把核心区高峰需求疏导出去。',
    correctText: '答对了！用“试点验证 + 分时价格”调节供需，而不是被单一数字带着走。',
    wrongText: '再想想：14% 是近郊高峰、全天仅 11.7%；核心区的租金和竞品又意味着什么？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F7F5EE',
      optionHoverBg: '#EDF4F0',
      accent: C.primary,
      correctColor: C.success,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const note = t({
    id: 'qz-note',
    name: '抢答补充提示',
    x: 602,
    y: 838,
    width: 1196,
    height: 36,
    text: '计时结束不等于作答结束：可以先看解析，再用「重置计时与作答」重新挑战。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  interact(resetBtn, 'click', [act.setVar('ev_q_quick', ''), act.resetPage()]);

  interact(p, 'pageEnter', [act.setVar('ev_q_quick', '')]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, quizPanel, quickQuiz, note, ...nav);

  enter(quizPanel, 'slideInLeft', 140, 540);
  enter(quickQuiz, 'slideInRight', 180, 560);
  enter(note, 'fadeIn', 360, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这是一道 60 秒限时抢答。计时器已在左侧自动开始，请同学快速读题：调研显示核心区高峰利用率 72%、租金是近郊的 2.6 倍；近郊高峰利用率仅 14%、全天约 11.7%。如果只能先做一件事，最合理的选址动作是什么？答案是 B：先在近郊做小规模快充试点，并用分时价格把核心区高峰需求引导出去。为什么不是 A？核心区 72% 是高峰利用率，但租金高、竞品 7 家，继续加密会拉长回收期；近郊 14% 的峰值和 11.7% 的全天利用率都说明需求尚未验证，所以先用小规模试点控制风险。C 直接涨价 50% 没有考虑需求弹性与竞争；D 放弃增长也不可取。答错会逐级出现提示，最多 3 次尝试；计时结束可以点「重置计时与作答」重新开始。请把判断依据说出来：先看口径，再看约束，最后看行动。',
    goal: '在限时情境下练习数据解读与决策，能识别统计口径与片区差异，并给出有约束条件的选址动作。',
    points: [
      '核心区高峰利用率 72%，但租金是近郊 2.6 倍、竞品 7 家；近郊高峰 14%、全天约 11.7%，需求尚未验证。',
      '约束：核心区继续加密会拉长回收期；近郊租金低、竞争弱，适合用小规模试点验证需求。',
      '最优动作：近郊小规模快充试点 + 分时价格引导核心区高峰需求（B）。',
      '计时器 60 秒自动开始；「重置计时与作答」会重置页面、计时器与本题；答错可逐级查看提示。',
    ],
    question: '如果近郊补建后发现利用率仍低于 20%，应该继续等还是及时止损？',
    answer: '应设置验证门槛与止损条件，例如 6 个月内全天利用率未达到 25%、或单站月毛利未转正，就暂停新增站点，改为与物业合作轻资产点位或移动补能。前期投入要可控，用小规模试点验证需求，而不是一次性重仓。',
    operation: '等待或启动左侧 60 秒计时器；在右侧选择题中作答（点击选项即时判分，可重试并查看提示）；点击「重置计时与作答」重新开始；点击「下一页」进入第 04 章竞争格局。',
    transition: '用户看完了，下一章我们看对手：四类运营商，各有什么牌？',
    board: '口径：核心区高峰 72%；近郊高峰 14%、全天 11.7%；约束：租金 2.6 倍；行动：近郊试点 + 分时引导（B）。',
  });
  return p;
}

// ================================================================ 19 运营商竞争格局
function buildCompetePage(): Page {
  const p = page('ev-compete', '运营商竞争格局', LIGHT_BG);
  const prefix = 'cp';
  const headerNodes = standardHeader(
    prefix,
    19,
    '04 竞争格局 · 竞争雷达',
    '四类玩家，各有一张能力牌',
    '用五个维度对比：网络密度、快充占比、价格竞争力、数字化体验、品牌认知（5 分制，教学示例评分）。',
  );

  const radar = chart({
    id: 'cp-chart',
    name: '四类运营商能力雷达图',
    x: 120,
    y: 238,
    width: 780,
    height: 520,
    chartType: 'radar',
    title: '青岚市充电运营商能力雷达（5 分制）',
    categories: ['网络密度', '快充占比', '价格竞争力', '数字化体验', '品牌认知'],
    series: [
      { name: '综合能源运营商', values: [5, 4, 3, 3, 4], color: C.amber },
      { name: '车企补能品牌', values: [3, 5, 2, 5, 5], color: C.copper },
      { name: '第三方独立运营商', values: [4, 3, 5, 4, 2], color: C.sky },
    ],
    options: {
      palette: [C.amber, C.copper, C.sky],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 5,
      smooth: false,
      radarShape: 'polygon',
      pointRadius: 4,
      fontSize: 15,
      titleSize: 22,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#BCCDC5',
      gridColor: '#DCE7E1',
      background: C.card,
      radius: 24,
      padding: 20,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const scoreHotspot = spot(
    'cp-hs',
    '热点 · 评分口径',
    122,
    778,
    '评分口径',
    '评分为教学示例：5 = 领先，3 = 持平，1 = 明显落后；依据 18 位深访与公开资料整理，仅用于课堂对比，不代表真实企业排名。',
    'right',
    C.copper,
  );
  const scoreNote = t({
    id: 'cp-score-note',
    name: '雷达评分说明',
    x: 190,
    y: 784,
    width: 710,
    height: 36,
    text: '评分来自 18 位深访与公开资料整理，仅用于课堂对比，不代表真实排名。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const compTable = table({
    id: 'cp-table',
    name: '四类玩家竞争对比表',
    x: 960,
    y: 238,
    width: 840,
    height: 278,
    columns: ['玩家类型', '核心优势', '主要短板', '青岚布局'],
    rows: [
      ['综合能源运营商', '电网与场站资源、资金成本低', '机制偏慢、用户运营弱', '高速服务区 + 国企园区'],
      ['车企补能品牌', '车主生态、品牌信任、超充体验', '开放度低、第三方车兼容弱', '核心商圈品牌超充站'],
      ['第三方独立运营商', '选址灵活、价格与营销反应快', '网络密度不足、融资成本高', '商圈与社区目的地站'],
      ['物业 / 地产平台', '车位与社区入口、租金议价强', '运营能力弱、规模有限', '新建小区慢充与车位协同'],
    ],
    columnWeights: [1.28, 1.95, 1.72, 1.85],
    style: {
      headerBg: C.primary,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F3F7F4',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 15,
      headerFontSize: 15,
      paddingX: 12,
      rowHeight: 58,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const keyFlip = flip({
    id: 'cp-flip',
    name: '竞争关键判断翻转卡',
    x: 960,
    y: 562,
    width: 840,
    height: 216,
    radius: 22,
    titleSize: 24,
    bodySize: 18,
    hint: '点击翻面看判断',
    front: {
      title: '竞争关键判断：网络密度还是单站效率？',
      body: '未来 2 年，青岚市场的胜负手更可能来自哪一端？点击翻面看结论。',
      background: C.card,
      color: C.ink,
      accent: C.amber,
    },
    back: {
      title: '结论：先密度，后效率，最后是生态',
      body: '没有 3 公里内的可达网络，用户不会为“效率”专程绕路；密度铺开后，单站利用率与增值服务决定能否盈利，生态决定复购。',
      background: C.primary,
      color: C.onDark,
      accent: C.amber,
    },
    shadow: cardShadow,
  });
  interact(keyFlip, 'doubleClick', [act.audio(AUDIO.chime, false)]);

  const readNote = t({
    id: 'cp-read-note',
    name: '雷达读图提示',
    x: 960,
    y: 796,
    width: 840,
    height: 62,
    text: '读图提示：雷达面积不等于最终胜负，要看评分维度与本地资源是否匹配。例如车企品牌在数字化与品牌认知领先，但网络密度只有 3 分。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, lineHeight: 1.55, valign: 'middle', wrap: true },
  });

  const nav = navBar(prefix);
  add(p, ...headerNodes, radar, scoreHotspot, scoreNote, compTable, keyFlip, readNote, ...nav);

  enter(radar, 'chartReveal', 140, 1000);
  enter(scoreHotspot, 'fadeIn', 360, 360);
  enter(scoreNote, 'fadeIn', 380, 380);
  enter(compTable, 'slideInRight', 200, 540);
  enter(keyFlip, 'card-flip', 300, 600);
  enter(readNote, 'fadeIn', 320, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '竞争格局不能只看“谁桩多”。我们用五个维度给青岚市四类玩家打分，满分 5 分：网络密度、快充占比、价格竞争力、数字化体验、品牌认知。看左边的雷达图：综合能源运营商网络密度 5 分、快充占比 4 分，靠电网与场站资源，但数字化和用户运营只有 3 分；车企补能品牌在快充、数字化和品牌认知三项都强，但网络密度只有 3 分、价格竞争力 2 分；第三方独立运营商价格竞争力 5 分、数字化 4 分，但品牌认知只有 2 分、网络密度 4 分。右边表格把每类玩家的优势、短板和青岚布局放在一起。请大家点击表格下方的翻转卡，看我们的关键判断：先密度，后效率，最后是生态——没有 3 公里内的可达网络，用户不会为“效率”专程绕路；铺开密度后，单站利用率与增值服务决定能否盈利，生态决定复购。提醒：评分是教学示例，不是真实排名。',
    goal: '能用多维度雷达图与对比表分析四类运营商的竞争位置，并理解“密度—效率—生态”的竞争逻辑。',
    points: [
      '五个比较维度：网络密度、快充占比、价格竞争力、数字化体验、品牌认知（5 分制，教学示例）。',
      '综合能源运营商：网络与快充占优，数字化与用户运营偏弱；车企补能品牌：体验与品牌强，网络密度与价格竞争力弱。',
      '第三方独立运营商：价格与数字化灵活，品牌认知与网络密度不足；物业/地产平台掌握社区入口但运营能力弱。',
      '关键判断：先密度，后效率，最后是生态；评分口径来自 18 位深访与公开资料整理，仅作课堂示例。',
    ],
    question: '如果一家第三方独立运营商想在青岚市突围，应该先补哪一项能力？',
    answer: '开放回答。参考：应优先补“网络密度”或“品牌认知”，同时避开与综合能源运营商在高速、园区正面拼资源。可聚焦商圈与社区目的地站，通过联名、会员与增值服务提升品牌和复购；也可与物业平台合作，用轻资产方式补密度。',
    operation: '观察左侧雷达图与右侧对比表；点击表格下方的翻转卡查看竞争关键判断（双击播放提示音）；点击左下方「评分口径」热点查看评分来源；点击「下一页」进入归类配对闯关。',
    transition: '看清了能力牌，下一关请你来归类配对：把四类玩家放回定位坐标。',
    board: '五维：网络密度 / 快充占比 / 价格 / 数字化 / 品牌；关键判断：先密度，后效率，最后生态。',
  });
  return p;
}

// ================================================================ 20 互动闯关 03 · 竞争格局归类配对
function buildClassifyPage(): Page {
  const p = page('ev-classify', '互动闯关 03：竞争格局归类配对', LIGHT_BG);
  const prefix = 'cl';
  const headerNodes = standardHeader(
    prefix,
    20,
    '04 竞争格局 · 互动闯关 03',
    '归类配对：把四类玩家放回定位坐标',
    '连点配对：左侧“玩家类型”与右侧“最匹配的竞争定位”一一连起来，4 对全对即过关。',
  );

  const classifyMatch = matching({
    id: 'cl-match',
    name: '运营商类型与竞争定位连线配对（计分题 03）',
    x: 120,
    y: 238,
    width: 1120,
    height: 620,
    prompt: '连线配对：把玩家类型与最典型的竞争定位连起来',
    leftTitle: '玩家类型',
    rightTitle: '典型定位与打法',
    pairs: [
      { id: 'cl-pair-1', left: '综合能源运营商', right: '依托电网与场站资源，主攻高速与园区，资金稳但机制慢' },
      { id: 'cl-pair-2', left: '车企补能品牌', right: '围绕车主生态做品牌超充，体验强但开放兼容不足' },
      { id: 'cl-pair-3', left: '第三方独立运营商', right: '灵活选址、价格敏捷，聚焦商圈与社区，但网络密度偏弱' },
      { id: 'cl-pair-4', left: '物业 / 地产平台', right: '手握社区车位与租金议价权，运营能力依赖外部合作' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ev_match_comp',
    explanation:
      '四类玩家的资源禀赋不同：能源运营商有电网与场站，车企有车主生态，第三方有灵活机制，物业有社区入口。竞争策略要与自身禀赋匹配，避免在别人的优势战场硬碰硬。',
    correctText: '4 对全部正确！资源禀赋决定打法。',
    wrongText: '还有配对不正确：想想每类玩家“最不可替代”的资源是什么。',
    style: {
      promptColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#EDF4F0',
      correctColor: C.success,
      wrongColor: C.danger,
      accent: C.copper,
      fontSize: 18,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const quadCoords = [
    { x: 32, y: 104, bg: C.skySoft, text: '低密度 × 强运营\n车企补能品牌 / 垂直服务' },
    { x: 268, y: 104, bg: C.amberSoft, text: '高密度 × 强运营\n综合能源 + 生态合作（机会象限）' },
    { x: 32, y: 310, bg: '#EEF1EF', text: '低密度 × 弱运营\n区域小微运营商' },
    { x: 268, y: 310, bg: C.copperSoft, text: '高密度 × 弱运营\n传统重资产运营商' },
  ];
  const mapHotspot = spot(
    'cl-hs',
    '热点 · 归类口诀',
    446,
    8,
    '归类口诀',
    '先问“谁掌握稀缺资源”，再问“谁离用户更近”。能源运营商靠电网与场站，车企靠车主生态，第三方靠灵活机制，物业靠社区入口。',
    'left',
    C.copper,
  );
  const quadChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'cl-map-bg',
      name: '定位坐标底板',
      x: 0,
      y: 0,
      width: 520,
      height: 620,
      radius: 24,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: cardShadow,
    }),
    t({
      id: 'cl-map-label',
      name: '定位坐标标签',
      x: 26,
      y: 20,
      width: 400,
      height: 26,
      text: '竞争定位坐标 / MAP',
      style: { fontSize: 15, fontWeight: 800, color: C.copperDeep, letterSpacing: 3, valign: 'middle', wrap: false },
    }),
    t({
      id: 'cl-map-title',
      name: '定位坐标标题',
      x: 26,
      y: 48,
      width: 468,
      height: 36,
      text: '横轴：网络密度 → 纵轴：用户运营',
      style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
    }),
    ...quadCoords.map((q, index) =>
      t({
        id: `cl-quad-${index + 1}`,
        name: `定位象限 ${index + 1}`,
        x: q.x,
        y: q.y,
        width: 220,
        height: 190,
        text: q.text,
        padding: 14,
        radius: 18,
        background: { type: 'solid', color: q.bg },
        style: { fontSize: 17, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.55, wrap: true },
      }),
    ),
    t({
      id: 'cl-map-axis',
      name: '定位坐标轴说明',
      x: 32,
      y: 524,
      width: 456,
      height: 30,
      text: '横轴 → 网络密度；纵轴 ↑ 用户运营',
      style: { fontSize: 15, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false },
    }),
    t({
      id: 'cl-map-note',
      name: '定位坐标机会提示',
      x: 32,
      y: 562,
      width: 456,
      height: 42,
      text: '青岚机会：空白象限在“高社区密度 × 强用户运营”的交界处。',
      style: { fontSize: 16, fontWeight: 700, color: C.primary, align: 'center', valign: 'middle', wrap: true },
    }),
    mapHotspot,
  ];
  const quadPanel = group(quadChildren, { id: 'cl-map', name: '竞争定位坐标面板', x: 1280, y: 238, width: 520, height: 620 });

  const nav = navBar(prefix);
  add(p, ...headerNodes, classifyMatch, quadPanel, ...nav);

  enter(classifyMatch, 'riseIn', 140, 560);
  enter(quadPanel, 'slideInRight', 200, 540);
  enter(mapHotspot, 'fadeIn', 380, 360);

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是归类配对，考的是“资源禀赋决定打法”。左边有四个玩家类型，右边是四种竞争定位，点击左侧再点击右侧即可配对。综合能源运营商背靠电网与场站资源，所以主攻高速与园区，资金稳但机制偏慢；车企补能品牌围绕车主生态做品牌超充，体验强，但开放兼容不足；第三方独立运营商灵活选址、价格敏捷，聚焦商圈与社区，但网络密度偏弱；物业与地产平台手握社区车位和租金议价权，运营能力却依赖外部合作。右边 2×2 坐标把四类玩家放回“网络密度 × 用户运营”两个维度，可以看到右上角“高密度 × 强运营”仍是相对空白的机会象限。4 对全部配对正确才算过关；答错会消耗尝试次数并给出提示，最多 3 次，之后揭示答案。',
    goal: '通过配对巩固四类运营商的资源禀赋与竞争打法，并能用“网络密度 × 用户运营”坐标判断机会象限。',
    points: [
      '综合能源运营商：电网与场站资源 → 高速与园区，资金稳、机制慢。',
      '车企补能品牌：车主生态 → 品牌超充，体验强、开放兼容不足。',
      '第三方独立运营商：灵活选址与价格敏捷 → 商圈与社区，网络密度偏弱。',
      '物业/地产平台：社区车位与租金议价 → 社区慢充，运营依赖合作；右上“高密度 × 强运营”是机会象限。',
    ],
    question: '为什么“高密度 × 强运营”的象限很难被单一玩家占住？',
    answer: '高密度需要大量场站与资本，通常掌握在能源运营商或物业平台手里；强运营需要数字化、用户运营与增值服务能力，通常掌握在车企品牌或第三方运营商手里。单一玩家很难同时具备两类禀赋，因此合作、联营或生态联盟可能是切入机会象限的路径。',
    operation: '点击左侧玩家类型，再点击右侧对应定位完成配对；4 对配对后可点击「检查」判定；答错可查看提示与解析；点击右上角「归类口诀」热点；点击「下一页」进入运营效率看板。',
    transition: '归类清楚了，下一站看运营：同样一座站，为什么有人赚钱有人亏？',
    board: '能源→电网场站；车企→车主生态；第三方→灵活机制；物业→社区入口；机会象限：高密度 × 强运营。',
  });
  return p;
}

// ================================================================ 21 运营效率看板
function buildOpsPage(): Page {
  const p = page('ev-ops', '运营效率看板', LIGHT_BG);
  const prefix = 'op';
  const headerNodes = standardHeader(
    prefix,
    21,
    '04 竞争格局 · 运营效率',
    '单桩效率：一眼看穿运营好坏',
    '用一段 Python 代码算清单桩利用率，再把结果放进“区域对比”里看：同样的桩，为什么效率差 4 倍？',
  );

  const metricsCode = codeBlock({
    id: 'op-code',
    name: '单桩利用率计算代码块',
    x: 120,
    y: 238,
    width: 760,
    height: 404,
    language: 'python',
    filename: 'station_metrics.py',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 3, 11, 12],
    code: [
      '# 计算单桩日均利用率（教学示例）',
      'def utilization(kwh, power_kw, hours=24):',
      '    peak = power_kw * hours',
      '    return round(kwh / peak * 100, 1)',
      '',
      'stations = [',
      '    {"name": "核心商圈 A", "kwh": 720, "power_kw": 60},',
      '    {"name": "近郊社区 B", "kwh": 168, "power_kw": 60},',
      ']',
      'for s in stations:',
      '    rate = utilization(s["kwh"], s["power_kw"])',
      '    print(s["name"], f"{rate}%")',
    ].join('\n'),
    style: {
      background: C.deep,
      headerBg: '#0F302A',
      headerColor: C.amber,
      textColor: '#E8F0EA',
      lineNumberColor: '#5C7B71',
      accent: C.amber,
      fontSize: 15,
      lineHeight: 1.6,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const explainBtn = actionBtn({
    id: 'op-btn',
    name: '代码解读按钮',
    label: '代码在算什么？',
    x: 120,
    y: 660,
    width: 280,
    height: 54,
    icon: 'lightbulb',
    tone: 'primary',
    fontSize: 19,
    paddingX: 16,
  });
  interact(explainBtn, 'click', [act.toggle('op-explain', 'rise'), act.audio(AUDIO.click, false)]);

  const explainPanel = group(
    [
      shape('roundRect', {
        id: 'op-explain-bg',
        name: '代码解读底板',
        x: 0,
        y: 0,
        width: 760,
        height: 168,
        radius: 18,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      t({
        id: 'op-explain-text',
        name: '代码解读正文',
        x: 22,
        y: 14,
        width: 716,
        height: 140,
        text: '关键读数\n· 单桩利用率 = 实际充电量 ÷（额定功率 × 24 小时）\n· 60 kW 桩满负荷一天可充 1,440 度：核心商圈 A 充 720 度 → 50.0%\n· 近郊社区 B 充 168 度 → 11.7%，差距说明“选址 > 运营努力”',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'op-explain', name: '代码解读面板（初始隐藏）', x: 120, y: 728, width: 760, height: 168, visible: false },
  );

  const utilChart = chart({
    id: 'op-chart',
    name: '单桩全天利用率柱状图',
    x: 920,
    y: 238,
    width: 880,
    height: 330,
    chartType: 'bar',
    title: '单桩全天利用率（2025 年均值）',
    categories: ['核心商圈', '高铁枢纽', '产业园区', '近郊社区'],
    series: [{ name: '全天利用率', values: [50, 44, 33, 11.7], color: C.amber }],
    options: {
      palette: [C.amber, C.copper, C.sky, C.mint],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 60,
      smooth: false,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 17,
      titleSize: 23,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#BCCDC5',
      gridColor: '#E0E9E4',
      barRadius: 8,
      background: C.card,
      radius: 24,
      padding: 22,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const kpiSpecs = [
    { label: '设备在线率 94% · 目标 ≥95%', value: 94, color: C.success, color2: C.mint, y: 54 },
    { label: '故障 4 小时修复率 78% · 目标 ≥85%', value: 78, color: C.amber, color2: C.copper, y: 114 },
    { label: '占位投诉 24 小时闭环率 86% · 目标 ≥90%', value: 86, color: C.sky, color2: C.mint, y: 174 },
  ];
  const kpiChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'op-kpi-bg',
      name: '运营红线底板',
      x: 0,
      y: 0,
      width: 880,
      height: 302,
      radius: 24,
      fill: { type: 'solid', color: C.card },
      stroke: { color: C.rule, width: 2 },
      shadow: softShadow,
    }),
    t({
      id: 'op-kpi-label',
      name: '运营红线标签',
      x: 24,
      y: 14,
      width: 620,
      height: 28,
      text: '三项运营红线（当前 vs 目标）',
      style: { fontSize: 18, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
    }),
  ];
  kpiSpecs.forEach((spec, index) => {
    kpiChildren.push(
      t({
        id: `op-kpi-text-${index + 1}`,
        name: `运营红线说明 ${index + 1}`,
        x: 24,
        y: spec.y,
        width: 832,
        height: 26,
        text: spec.label,
        style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false },
      }),
      progress({
        id: `op-kpi-progress-${index + 1}`,
        name: `运营红线进度条 ${index + 1}`,
        x: 24,
        y: spec.y + 28,
        width: 832,
        height: 18,
        value: spec.value,
        orientation: 'horizontal',
        trackColor: C.track,
        fillColor: spec.color,
        fillColor2: spec.color2,
        radius: 9,
        showLabel: true,
        labelColor: C.ink,
        fontSize: 15,
        labelPosition: 'right',
      }),
    );
  });
  kpiChildren.push(
    t({
      id: 'op-kpi-note',
      name: '运营指标口径',
      x: 24,
      y: 242,
      width: 832,
      height: 42,
      text: '口径：设备在线率取 24 个暗访站点周均；三项指标均为教学示例数据，真实项目请取运营月报。',
      style: { fontSize: 15, fontWeight: 400, color: C.muted, lineHeight: 1.45, valign: 'middle', wrap: true },
    }),
  );
  const kpiPanel = group(kpiChildren, { id: 'op-kpi', name: '三项运营红线面板', x: 920, y: 586, width: 880, height: 302 });

  const nav = navBar(prefix);
  add(p, ...headerNodes, metricsCode, explainBtn, explainPanel, utilChart, kpiPanel, ...nav);

  enter(metricsCode, 'slideInLeft', 140, 540);
  enter(explainBtn, 'fadeIn', 280, 420);
  enter(utilChart, 'chartReveal', 180, 1000);
  enter(kpiPanel, 'riseIn', 260, 540);

  richNotes(p, {
    minutes: 2,
    script:
      '运营效率不是靠感觉，而是靠定义清楚、算得出来的指标。左边这段 Python 代码做了一件很简单的事：计算单桩全天利用率。公式是实际充电量除以“额定功率 × 24 小时”。一座 60 千瓦的桩，满负荷一天可以充 60 × 24 = 1,440 度；核心商圈 A 实际充了 720 度，利用率 50.0%；近郊社区 B 只充了 168 度，利用率 11.7%。代码里的 round(…, 1) 保留 1 位小数，最后循环打印。点击下方「代码在算什么？」可以展开读数说明。右边柱状图是四个片区的全天利用率：核心商圈 50%、高铁枢纽 44%、产业园区 33%、近郊社区 11.7%，最高与最低相差 4 倍多。下面三项运营红线分别是设备在线率 94%、故障 4 小时修复率 78%、占位投诉 24 小时闭环率 86%，都还没达到目标。请同学想一想：如果只看“利用率低”，就要求运营团队更努力，对吗？代码和图表都提示我们，选址对效率的影响可能大于运营努力。',
    goal: '理解单桩利用率的计算口径，能读懂代码与图表，并把运营指标放在选址与运营的因果关系中分析。',
    points: [
      '单桩利用率 = 实际充电量 ÷（额定功率 × 24 小时）；60 kW 桩满负荷日充电量 1,440 度。',
      '代码结果：核心商圈 A 720 度 → 50.0%；近郊社区 B 168 度 → 11.7%；四片区柱状图对应 50%、44%、33%、11.7%。',
      '三项运营红线：设备在线率 94%（目标 ≥95%）、4 小时修复率 78%（≥85%）、占位投诉 24 小时闭环率 86%（≥90%）。',
      '结论：选址决定利用率上限，运营努力决定能否接近上限；低利用率不一定是运营不努力。',
    ],
    question: '如果某站点利用率只有 12%，你会先查“选址”还是先查“运营”？请给出检查顺序。',
    answer: '先排查选址与需求：周边车流、竞品密度、夜间需求、场地可见性；再查运营：设备可用率、价格是否公示、占位管理、导航信息是否准确。若需求本身不足，靠运营只能有限改善，应考虑轻资产改造、合作补点或调整点位；若需求足但利用率低，才重点抓运营与体验。',
    operation: '阅读左侧 Python 代码，点击「代码在算什么？」展开读数说明；观察右侧柱状图与三项运营红线进度条；点击「下一页」进入选址热力勘测闯关。',
    transition: '运营数据看完，下一关把前面的热力、竞争与利用率放到一起，做一个真实的选址决策。',
    board: '利用率 = 充电量 ÷（功率 × 24h）；60kW → 1,440 度/天；A 720 度 = 50%，B 168 度 = 11.7%。',
  });
  return p;
}

// ================================================================ 22 互动闯关 04 · 选址热力勘测
function buildSiteGamePage(): Page {
  const p = page('ev-site', '互动闯关 04：选址热力勘测', LIGHT_BG);
  const prefix = 'st';
  const headerNodes = standardHeader(
    prefix,
    22,
    '04 竞争格局 · 互动闯关 04',
    '选址勘测：三块地，只能拿一块',
    '结合热力地图与线索，选出未来 6 个月最值得进入的候选点位；选中后系统立刻给出判断。',
  );

  const confetti = effectNode('st-confetti', '选址通过彩带特效', 'confetti', [C.amber, C.success, C.cream, C.mint, C.copper], 56);

  const mapImage = img({
    id: 'st-map',
    name: '选址热力勘测地图',
    x: 120,
    y: 255,
    width: 900,
    height: 560,
    assetId: ASSET.map,
    fit: 'contain',
    radius: 24,
    border: { color: C.rule, width: 2, opacity: 1 },
    alt: '青岚市充电热力示意地图（教学示例）：候选 A 在核心商圈（热力最高、竞品密集），候选 B 在高铁枢纽（热力较高、竞品少、政策规划增量），候选 C 在产业园区（热力中等、租金低、需求爬坡）；另有近郊社区热力最低。',
    shadow: cardShadow,
  });
  const mapSpots = [
    spot('st-hs-a', '热点 · 候选 A 核心商圈', 342, 382, '候选 A', '候选 A · 核心商圈：高峰利用率 72%，但租金高、3 公里内 7 家竞品，回收期测算 6.8 年；适合与存量运营商合作补点，不建议重资产硬进。', 'right', C.copper),
    spot('st-hs-b', '热点 · 候选 B 高铁枢纽', 727, 347, '候选 B', '候选 B · 高铁枢纽：日均客流 8 万人次，高峰利用率 64%，竞品仅 2 家，政府规划 2027 年新增 1,200 个车位；综合“需求 × 可得性 × 成本”最优。', 'right', C.success),
    spot('st-hs-c', '热点 · 候选 C 产业园区', 777, 612, '候选 C', '候选 C · 产业园区：租金最低、有园区补贴，但高峰利用率 48%、全天仅约 33%，夜间需求尚未形成；建议先做 3 个月快闪试点。', 'right', C.sky, C.skyDeep),
    spot('st-hs-sub', '热点 · 近郊社区需求', 352, 647, '近郊社区', '近郊社区：高峰利用率 14%、全天约 11.7%；租金低但需求未验证，暂不建议重资产进入。', 'left', C.sky, C.skyDeep),
  ];
  const mapCaption = t({
    id: 'st-cap',
    name: '选址地图操作说明',
    x: 122,
    y: 828,
    width: 900,
    height: 34,
    text: '地图为教学示意；点击候选热点查看线索，再到右侧做出选址决策。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const pickLabel = t({
    id: 'st-pick-label',
    name: '选址区域标题',
    x: 1060,
    y: 230,
    width: 740,
    height: 34,
    text: '候选点位 · 选一块拿地',
    style: { fontSize: 20, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
  });

  const siteSpecs = [
    {
      key: 'A',
      title: '候选 A · 核心商圈加密站',
      desc: '高峰利用率 72%，但租金高、3 公里内已有 7 家竞品；回收期测算 6.8 年。',
      icon: 'target',
      bg: C.amberSoft,
      color: C.amberDeep,
      tone: 'amber' as const,
    },
    {
      key: 'B',
      title: '候选 B · 高铁枢纽换电站',
      desc: '日均客流 8 万人次，高峰利用率 64%，竞品仅 2 家；政府规划 2027 年新增 1,200 个车位。',
      icon: 'send',
      bg: C.mintSoft,
      color: C.primary,
      tone: 'primary' as const,
    },
    {
      key: 'C',
      title: '候选 C · 产业园区储备站',
      desc: '租金最低、有园区补贴，但高峰利用率 48%、全天约 33%，夜间需求尚未形成。',
      icon: 'cpu',
      bg: C.skySoft,
      color: C.skyDeep,
      tone: 'ghost' as const,
    },
  ];
  const siteCards: GroupNode[] = [];
  const pickBtns: ButtonNode[] = [];
  siteSpecs.forEach((spec, index) => {
    const btnNode = actionBtn({
      id: `st-pick-${spec.key.toLowerCase()}`,
      name: `选址候选 ${spec.key} 按钮`,
      label: `选址 ${spec.key}`,
      x: 566,
      y: 42,
      width: 150,
      height: 48,
      icon: 'flag',
      tone: spec.tone,
      fontSize: 18,
      paddingX: 14,
    });
    pickBtns.push(btnNode);
    siteCards.push(
      group(
        [
          shape('roundRect', {
            id: `st-card-bg-${spec.key.toLowerCase()}`,
            name: `候选 ${spec.key} 卡片底板`,
            x: 0,
            y: 0,
            width: 740,
            height: 132,
            radius: 22,
            fill: { type: 'solid', color: C.card },
            stroke: { color: C.rule, width: 2 },
            shadow: softShadow,
          }),
          icon({
            id: `st-card-icon-${spec.key.toLowerCase()}`,
            name: `候选 ${spec.key} 图标`,
            x: 22,
            y: 38,
            width: 56,
            height: 56,
            icon: spec.icon,
            color: spec.color,
            strokeWidth: 2.1,
            background: { type: 'solid', color: spec.bg },
            radius: 16,
          }),
          t({
            id: `st-card-title-${spec.key.toLowerCase()}`,
            name: `候选 ${spec.key} 标题`,
            x: 96,
            y: 14,
            width: 456,
            height: 34,
            text: spec.title,
            style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
          }),
          t({
            id: `st-card-desc-${spec.key.toLowerCase()}`,
            name: `候选 ${spec.key} 说明`,
            x: 96,
            y: 50,
            width: 448,
            height: 68,
            text: spec.desc,
            style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.45, valign: 'top', wrap: true },
          }),
          btnNode,
        ],
        { id: `st-card-${spec.key.toLowerCase()}`, name: `候选 ${spec.key} 卡片`, x: 1060, y: 282 + index * 148, width: 740, height: 132 },
      ),
    );
  });

  const winPanel = group(
    [
      shape('roundRect', {
        id: 'st-win-bg',
        name: '选址通过底板',
        x: 0,
        y: 0,
        width: 740,
        height: 96,
        radius: 18,
        fill: { type: 'solid', color: C.successSoft },
        stroke: { color: C.success, width: 2 },
      }),
      icon({
        id: 'st-win-icon',
        name: '选址通过图标',
        x: 20,
        y: 28,
        width: 40,
        height: 40,
        icon: 'trophy',
        color: C.success,
        strokeWidth: 2.2,
      }),
      t({
        id: 'st-win-title',
        name: '选址通过标题',
        x: 74,
        y: 12,
        width: 644,
        height: 32,
        text: 'B 点通过！高流量 × 中竞争 × 政策增量',
        style: { fontSize: 21, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
      }),
      t({
        id: 'st-win-body',
        name: '选址通过下一步',
        x: 74,
        y: 46,
        width: 644,
        height: 40,
        text: '下一步：核实地块产权与电容，锁定 15 年租约与分时电价协议。',
        style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'st-win', name: '选址通过面板（初始隐藏）', x: 1060, y: 792, width: 740, height: 96, visible: false },
  );

  const failPanel = group(
    [
      shape('roundRect', {
        id: 'st-fail-bg',
        name: '选址风险底板',
        x: 0,
        y: 0,
        width: 740,
        height: 96,
        radius: 18,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      icon({
        id: 'st-fail-icon',
        name: '选址风险图标',
        x: 20,
        y: 28,
        width: 40,
        height: 40,
        icon: 'info',
        color: C.amberDeep,
        strokeWidth: 2.2,
      }),
      t({
        id: 'st-fail-title',
        name: '选址风险标题（动态文本）',
        x: 74,
        y: 12,
        width: 644,
        height: 32,
        text: "{{ev_site_pick == 'A' ? 'A 点：需求旺，但竞争与租金吞噬回报' : 'C 点：租金低，但需求尚未被验证'}}",
        style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: 'st-fail-body',
        name: '选址风险建议',
        x: 74,
        y: 46,
        width: 644,
        height: 40,
        text: '建议：A 点改为与现有运营商合作补点；C 点先做 3 个月快闪试点再决策。',
        style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'st-fail', name: '选址风险面板（初始隐藏）', x: 1060, y: 792, width: 740, height: 96, visible: false },
  );

  const statusText = t({
    id: 'st-status',
    name: '选址判断状态（动态文本）',
    x: 1060,
    y: 730,
    width: 460,
    height: 44,
    text: "当前判断：{{ev_site_result == 'best' ? '选址通过 · 进入尽调' : (ev_site_result == 'bad' ? '风险偏高 · 建议重新评估' : '尚未选择 · 先看线索')}}",
    style: { fontSize: 20, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
  });

  const resetBtn = actionBtn({
    id: 'st-reset',
    name: '重新选址按钮',
    label: '重新选址',
    x: 1532,
    y: 726,
    width: 212,
    height: 52,
    icon: 'refresh',
    tone: 'ghost',
    fontSize: 18,
    paddingX: 16,
  });

  interact(pickBtns[0], 'click', [
    act.setVar('ev_site_pick', 'A'),
    act.setVar('ev_site_result', 'bad'),
    act.hide('st-win', 'fade'),
    act.show('st-fail', 'rise'),
    act.hide('st-confetti', 'none'),
    act.audio(AUDIO.alert, false),
  ]);
  interact(pickBtns[1], 'click', [
    act.setVar('ev_site_pick', 'B'),
    act.setVar('ev_site_result', 'best'),
    act.hide('st-fail', 'fade'),
    act.show('st-win', 'pop'),
    act.show('st-confetti', 'none'),
    act.audio(AUDIO.success, false),
  ]);
  interact(pickBtns[2], 'click', [
    act.setVar('ev_site_pick', 'C'),
    act.setVar('ev_site_result', 'bad'),
    act.hide('st-win', 'fade'),
    act.show('st-fail', 'rise'),
    act.hide('st-confetti', 'none'),
    act.audio(AUDIO.alert, false),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('ev_site_pick', ''),
    act.setVar('ev_site_result', ''),
    act.hide('st-win', 'fade'),
    act.hide('st-fail', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('ev_site_pick', ''),
    act.setVar('ev_site_result', ''),
    act.hide('st-win', 'fade'),
    act.hide('st-fail', 'fade'),
    act.hide('st-confetti', 'none'),
    act.stopAudio(),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, confetti, mapImage, ...mapSpots, mapCaption, pickLabel, ...siteCards, statusText, resetBtn, winPanel, failPanel, ...nav);

  enter(mapImage, 'slideInLeft', 120, 560);
  mapSpots.forEach((item, index) => enter(item, 'fadeIn', 260 + index * 40, 360));
  enter(mapCaption, 'fadeIn', 340, 420);
  enter(pickLabel, 'fadeIn', 180, 380);
  siteCards.forEach((card, index) => enter(card, 'riseIn', 200 + index * 50, 500));
  enter(statusText, 'fadeIn', 360, 420);
  enter(resetBtn, 'fadeIn', 400, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '现在把前面的工具合起来做一次选址决策。地图上有三个候选点：A 在核心商圈，高峰利用率 72%，但租金最高、3 公里内有 7 家竞品，回收期测算 6.8 年；B 在高铁枢纽，日均客流 8 万人次，高峰利用率 64%，竞品只有 2 家，政府规划 2027 年新增 1,200 个车位；C 在产业园区，租金最低、有补贴，但高峰利用率只有 48%、全天约 33%，夜间需求尚未形成。还有近郊社区，高峰利用率 14%、全天约 11.7%，需求未验证。请同学先点击地图上四个热点看线索，再到右侧选择：如果只能拿一块地，你选 A、B 还是 C？系统会立刻给出判断：选 A 或 C 会弹出风险提示，分别提示“竞争与租金吞噬回报”和“需求尚未验证”；选 B 会通过，并提示下一步核实地块产权与电容、锁定长租约与分时电价协议。点「重新选址」可以清零重来。这个分支不是标准答案，而是训练你把“需求 × 可得性 × 成本”放在一起思考。',
    goal: '在真实选址情境中综合热力、利用率、竞争、租金与政策线索，做出有依据的决策，并理解不同选择的风险。',
    points: [
      '候选 A 核心商圈：高峰利用率 72%，但租金高、7 家竞品，回收期 6.8 年，不建议重资产硬进。',
      '候选 B 高铁枢纽：日均客流 8 万人次、高峰利用率 64%、竞品 2 家、政策规划 +1,200 车位，综合最优。',
      '候选 C 产业园区：租金低、有补贴，但高峰利用率 48%、全天约 33%，需求仍在爬坡；建议先做 3 个月快闪试点。',
      '决策逻辑：需求 × 可得性 × 成本；A/C 触发风险分支，B 触发通过分支与彩带，点「重新选址」重置。',
    ],
    question: '如果 B 点的 15 年长租约要求前 3 年固定租金，你会加什么保护条款？',
    answer: '可加入：① 按实际利用率或充电量分档的租金条款；② 场地排他或竞品限制条款；③ 电容扩容与电力接入的责任与时限；④ 若政策规划延期，租金减免或提前退出条款；⑤ 续租优先权与租金涨幅上限。用合同条款把不确定性分摊，而不是只靠乐观预测。',
    operation: '点击地图上候选 A/B/C 与近郊社区热点查看线索；点击右侧「选址 A / 选址 B / 选址 C」查看分支判断；选 B 触发彩带与通过面板；点击「重新选址」重置；点击「下一页」进入第 05 章商业模式。',
    transition: '选出了候选点，下一步要算清账：一座站到底怎么赚钱、能不能持续？',
    board: 'A：72% 但 7 家竞品、6.8 年回收；B：64%、2 家竞品、规划 +1,200 位；C：48%/33% 需求待验证。',
  });
  return p;
}

// ================================================================ 24 单站经济账本
function buildUnitPage(): Page {
  const p = page('ev-unit', '单站月度账本', LIGHT_BG);
  const prefix = 'un';
  const headerNodes = standardHeader(
    prefix,
    24,
    '05 商业模式 · 单站经济',
    '一度电的生意：单站月度账本',
    '把一座站拆成收入与成本两张清单，再看安全边际：这门生意到底赚不赚钱、怕不怕波动？',
  );

  const unitTable = table({
    id: 'un-table',
    name: '单站月度收支表',
    x: 120,
    y: 236,
    width: 760,
    height: 320,
    columns: ['科目', '金额（元）', '口径说明'],
    rows: [
      ['充电服务费收入', '+30,000', '6.0 万度 × 0.5 元/度'],
      ['电费代收收入', '+42,000', '6.0 万度 × 0.7 元/度，代收代付'],
      ['增值服务收入', '+4,200', '停车、洗车、便利店分成'],
      ['电费成本', '−42,000', '按电网电价结算，随电量变动'],
      ['固定运营成本', '−12,500', '租金 5,000 + 折旧 4,800 + 运维与保险 2,700'],
      ['月度毛利', '+21,700', '总收入 76,200 元，毛利率 28.5%'],
    ],
    columnWeights: [1.2, 0.95, 2.65],
    style: {
      headerBg: C.primary,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F1F6F2',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 15,
      headerFontSize: 15,
      paddingX: 12,
      rowHeight: 46,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const unitNote = t({
    id: 'un-note',
    name: '月度毛利口径说明',
    x: 120,
    y: 572,
    width: 760,
    height: 118,
    text: '口径说明：月度毛利 = 服务费收入 + 增值服务收入 − 固定运营成本。电费代收 42,000 元与电费成本 42,000 元按“代收代付”相互抵消，所以 30,000 + 4,200 − 12,500 = 21,700 元；毛利率 = 21,700 ÷ 76,200 ≈ 28.5%。',
    padding: 18,
    radius: 16,
    background: { type: 'solid', color: C.amberSoft },
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' },
  });

  const safetyLabel = t({
    id: 'un-safety-label',
    name: '安全边际说明',
    x: 120,
    y: 708,
    width: 760,
    height: 30,
    text: '安全边际：月充电量可下滑 58.3% 仍不亏损（盈亏平衡 25,000 度）',
    style: { fontSize: 17, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false },
  });
  const safetyBar = progress({
    id: 'un-safety',
    name: '安全边际进度条',
    x: 120,
    y: 748,
    width: 760,
    height: 24,
    value: 58.3,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.success,
    fillColor2: C.mint,
    radius: 12,
    showLabel: true,
    labelColor: C.primary,
    fontSize: 17,
    labelPosition: 'right',
  });
  const safetyNote = t({
    id: 'un-safety-note',
    name: '安全边际经营含义',
    x: 120,
    y: 794,
    width: 760,
    height: 62,
    text: '经营含义：当前 6.0 万度/月，距离盈亏平衡 2.5 万度还有 3.5 万度缓冲；若充电量下滑超过 58%，月度毛利将转负。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, lineHeight: 1.5, valign: 'top', wrap: true },
  });

  const unitFill = fillBlank({
    id: 'un-fill',
    name: '单站月度账本填空（计分题 04）',
    x: 940,
    y: 236,
    width: 860,
    height: 480,
    prefix: '调研练习 02 · 单站账本填空',
    question: '某站月充电量 6.0 万度、服务费 0.5 元/度；月度固定成本 12,500 元，暂不计增值服务。请补全两空：',
    blanks: [
      {
        id: 'un-blank-1',
        label: '① 单月服务费收入 = 60,000 度 × 0.5 元/度 = ______ 元',
        placeholder: '如 30000',
        answers: ['30000', '30,000', '3万', '3 万', '30000元', '30,000 元', '3 万元'],
        width: 160,
      },
      {
        id: 'un-blank-2',
        label: '② 盈亏平衡充电量 = 12,500 元 ÷ 0.5 元/度 = ______ 度',
        placeholder: '如 25000',
        answers: ['25000', '25,000', '2.5万', '2.5 万', '25000度', '25,000 度', '2.5 万度'],
        width: 160,
      },
    ],
    explanation:
      '① 30,000 元：60,000 度 × 0.5 元/度 = 30,000 元；② 25,000 度：每充 1 度贡献 0.5 元，覆盖 12,500 元固定成本需 12,500 ÷ 0.5 = 25,000 度。若计入月增值服务 4,200 元，盈亏平衡降至（12,500 − 4,200）÷ 0.5 = 16,600 度，安全垫更厚。',
    correctText: '两空都正确！月度账本的关键数字掌握了。',
    wrongText: '还有空没填对：收入 = 电量 × 单价；盈亏平衡 = 固定成本 ÷ 每度贡献，注意单位。',
    variableName: 'ev_q_unit',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F3F8F5',
      inputBorder: '#C2D4CC',
      focusColor: C.primary,
      accent: C.amberDeep,
      correctColor: C.success,
      wrongColor: C.danger,
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });
  interact(unitFill, 'doubleClick', [act.audio(AUDIO.chime, false)]);

  const formulaScaffold = group(
    [
      shape('roundRect', {
        id: 'un-formula-bg',
        name: '解题支架底板',
        x: 0,
        y: 0,
        width: 860,
        height: 152,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      t({
        id: 'un-formula-label',
        name: '解题支架标签',
        x: 22,
        y: 14,
        width: 700,
        height: 28,
        text: '解题支架 · 两个公式',
        style: { fontSize: 16, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: 'un-formula-text',
        name: '解题支架正文',
        x: 22,
        y: 46,
        width: 816,
        height: 94,
        text: '① 月度服务费收入 = 月充电量（度）× 服务费单价（元/度）\n② 盈亏平衡充电量 = 月度固定成本 ÷ 每度贡献（服务费单价）\n代入前先统一单位：万度 → 度要 ×10,000。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.65, valign: 'top', wrap: true },
      }),
    ],
    { id: 'un-formula', name: '单站账本解题支架', x: 940, y: 744, width: 860, height: 152 },
  );

  const nav = navBar(prefix);
  add(p, ...headerNodes, unitTable, unitNote, safetyLabel, safetyBar, safetyNote, unitFill, formulaScaffold, ...nav);

  enter(unitTable, 'slideInLeft', 140, 540);
  enter(unitNote, 'riseIn', 260, 480);
  enter(safetyLabel, 'fadeIn', 380, 380);
  enter(safetyBar, 'barFill', 420, 700);
  enter(safetyNote, 'fadeIn', 440, 400);
  enter(unitFill, 'slideInRight', 220, 560);
  enter(formulaScaffold, 'fadeIn', 420, 460);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把“一度电的生意”算清楚。左边是单站月度账本：月充电量 6.0 万度，服务费 0.5 元/度，服务费收入 30,000 元；电费代收 42,000 元与电费成本 42,000 元是代收代付，正好抵消；增值服务收入 4,200 元；固定运营成本 12,500 元，包括租金 5,000、折旧 4,800、运维与保险 2,700。所以月度毛利是 30,000 + 4,200 − 12,500 = 21,700 元；注意 21,700 除以总收入 76,200 约等于 28.5%，而不是除以 34,200。下面看安全边际：盈亏平衡充电量是 12,500 ÷ 0.5 = 25,000 度，相对当前 60,000 度，可下滑 (60,000 − 25,000) ÷ 60,000 ≈ 58.3% 才亏损。右边填空题请同学自己算：第一空 30,000 元，第二空 25,000 度；如果算上增值服务 4,200 元，盈亏平衡还能降到 16,600 度。提示：填空答错会消耗尝试次数并出现提示，最多 3 次后公布答案；可以双击题目区域听提示音。',
    goal: '能读懂单站月度收支表，区分代收代付与真实收入，并计算盈亏平衡点与安全边际。',
    points: [
      '月充电量 6.0 万度、服务费 0.5 元/度：服务费收入 30,000 元；电费代收 42,000 元与电费成本 42,000 元抵消。',
      '月度毛利 = 30,000 + 4,200 − 12,500 = 21,700 元；总收入 76,200 元，毛利率 ≈ 28.5%。',
      '盈亏平衡充电量 = 12,500 ÷ 0.5 = 25,000 度；安全边际 = (60,000 − 25,000) ÷ 60,000 ≈ 58.3%。',
      '计入增值服务 4,200 元后，盈亏平衡降至 16,600 度；填空题两空答案：30,000 元、25,000 度。',
    ],
    question: '如果服务费从 0.5 元/度降到 0.4 元/度，而充电量不变，月毛利和安全边际分别变成多少？',
    answer: '服务费收入变为 60,000 × 0.4 = 24,000 元；月毛利 = 24,000 + 4,200 − 12,500 = 15,700 元，毛利率 15,700 ÷ 70,200 ≈ 22.4%。盈亏平衡充电量变为 12,500 ÷ 0.4 = 31,250 度（不计增值服务），安全边际降至 (60,000 − 31,250) ÷ 60,000 ≈ 47.9%，抗风险能力明显下降。',
    operation: '阅读左侧月度账本表格与口径说明，观察安全边际进度条；对照右下方「解题支架」的两个公式，在右侧填空题输入两个数字并点击检查按钮（答错可查看提示，最多 3 次）；双击填空题区域播放提示音；点击「下一页」进入盈利解锁闯关。',
    transition: '账本算明白了，下一关请你亲手把三个利润杠杆全部点亮。',
    board: '服务费 30,000 + 增值 4,200 − 固定成本 12,500 = 21,700；毛利率 28.5%；盈亏平衡 25,000 度；安全边际 58.3%。',
  });
  return p;
}

// ================================================================ 25 互动闯关 05 · 盈利解锁挑战
function buildUnlockPage(): Page {
  const p = page('ev-unlock', '互动闯关 05：盈利解锁挑战', LIGHT_BG);
  const prefix = 'ul';
  const headerNodes = standardHeader(
    prefix,
    25,
    '05 商业模式 · 互动闯关 05',
    '盈利解锁：同时点亮三个杠杆',
    '从基准月毛利 9,700 元出发，点亮利用率、运维、增值服务三个杠杆，把单站月毛利推到 21,700 元。',
  );

  const confetti = effectNode('ul-confetti', '盈利解锁彩带特效', 'confetti', [C.amber, C.success, C.cream, C.copper, C.mint], 52);

  const leverSpecs = [
    {
      key: 'a',
      no: '01',
      title: '杠杆 01 · 提升利用率',
      desc: '把日均充电量从 1,600 度提升到 2,000 度（月 4.8 万 → 6.0 万度），月毛利增加 6,000 元。',
      icon: 'zap',
      bg: C.amberSoft,
      color: C.amberDeep,
      tone: 'amber' as const,
      varName: 'ev_lever_util',
      btnLabel: '点亮杠杆 01',
    },
    {
      key: 'b',
      no: '02',
      title: '杠杆 02 · 精益运维',
      desc: '把固定运营成本从 14,300 元降到 12,500 元（重谈租金、预防性维护），月毛利增加 1,800 元。',
      icon: 'settings',
      bg: C.skySoft,
      color: C.skyDeep,
      tone: 'primary' as const,
      varName: 'ev_lever_cost',
      btnLabel: '点亮杠杆 02',
    },
    {
      key: 'c',
      no: '03',
      title: '杠杆 03 · 增值服务',
      desc: '上线停车、洗车与便利店分成，月增收 4,200 元，几乎不增加固定成本。',
      icon: 'sparkles',
      bg: C.copperSoft,
      color: C.copperDeep,
      tone: 'copper' as const,
      varName: 'ev_lever_value',
      btnLabel: '点亮杠杆 03',
    },
  ];

  const leverCards: GroupNode[] = [];
  const leverBtns: ButtonNode[] = [];
  leverSpecs.forEach((spec, index) => {
    const cardBtn = actionBtn({
      id: `ul-btn-${spec.key}`,
      name: `点亮杠杆 ${spec.no} 按钮`,
      label: spec.btnLabel,
      x: 928,
      y: 44,
      width: 224,
      height: 54,
      icon: 'zap',
      tone: spec.tone,
      fontSize: 18,
      paddingX: 14,
    });
    leverBtns.push(cardBtn);
    leverCards.push(
      group(
        [
          shape('roundRect', {
            id: `ul-card-bg-${spec.key}`,
            name: `杠杆 ${spec.no} 卡片底板`,
            x: 0,
            y: 0,
            width: 1180,
            height: 142,
            radius: 22,
            fill: { type: 'solid', color: C.card },
            stroke: { color: C.rule, width: 2 },
            shadow: softShadow,
          }),
          icon({
            id: `ul-card-icon-${spec.key}`,
            name: `杠杆 ${spec.no} 图标`,
            x: 26,
            y: 41,
            width: 60,
            height: 60,
            icon: spec.icon,
            color: spec.color,
            strokeWidth: 2.1,
            background: { type: 'solid', color: spec.bg },
            radius: 16,
          }),
          t({
            id: `ul-card-title-${spec.key}`,
            name: `杠杆 ${spec.no} 标题`,
            x: 104,
            y: 16,
            width: 620,
            height: 34,
            text: spec.title,
            style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
          }),
          t({
            id: `ul-card-desc-${spec.key}`,
            name: `杠杆 ${spec.no} 说明`,
            x: 104,
            y: 54,
            width: 736,
            height: 68,
            text: spec.desc,
            style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.45, valign: 'top', wrap: true },
          }),
          icon({
            id: `ul-badge-${spec.key}`,
            name: `杠杆 ${spec.no} 点亮标记`,
            x: 860,
            y: 49,
            width: 44,
            height: 44,
            icon: 'check',
            color: C.card,
            strokeWidth: 2.6,
            background: { type: 'solid', color: C.success },
            radius: 22,
            visible: false,
          }),
          cardBtn,
        ],
        { id: `ul-card-${spec.key}`, name: `杠杆 ${spec.no} 卡片`, x: 120, y: 238 + index * 154, width: 1180, height: 142 },
      ),
    );
  });

  leverBtns.forEach((btnNode, index) => {
    const spec = leverSpecs[index];
    interact(
      btnNode,
      'click',
      [
        act.setVar(spec.varName, '1'),
        act.addVar('ev_unlock_count', '1'),
        act.show(`ul-badge-${spec.key}`, 'pop'),
        act.hide(`ul-btn-${spec.key}`, 'fade'),
        act.audio(AUDIO.click, false),
        act.branch(when('ev_unlock_count', 'gte', '3'), [
          act.setVar('ev_unlock_done', 'win'),
          act.show('ul-win', 'pop'),
          act.show('ul-confetti', 'none'),
          act.audio(AUDIO.success, false),
        ]),
      ],
      { condition: when(spec.varName, 'eq', '0') },
    );
  });

  const statusText = t({
    id: 'ul-status',
    name: '杠杆状态与当前月毛利（动态文本）',
    x: 120,
    y: 702,
    width: 1180,
    height: 42,
    text: '已点亮 {{ev_unlock_count}} / 3 个杠杆 · 当前月毛利：{{9700 + ev_lever_util * 6000 + ev_lever_cost * 1800 + ev_lever_value * 4200}} 元',
    style: { fontSize: 22, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
  });

  const winPanel = group(
    [
      shape('roundRect', {
        id: 'ul-win-bg',
        name: '盈利解锁底板',
        x: 0,
        y: 0,
        width: 1180,
        height: 74,
        radius: 18,
        fill: { type: 'solid', color: C.successSoft },
        stroke: { color: C.success, width: 2 },
      }),
      icon({
        id: 'ul-win-icon',
        name: '盈利解锁图标',
        x: 22,
        y: 19,
        width: 36,
        height: 36,
        icon: 'trophy',
        color: C.success,
        strokeWidth: 2.2,
      }),
      t({
        id: 'ul-win-text',
        name: '盈利解锁结果',
        x: 72,
        y: 15,
        width: 1080,
        height: 44,
        text: '三杠杆全开！月毛利 9,700 + 6,000 + 1,800 + 4,200 = 21,700 元，毛利率 28.5%，安全边际 58%。',
        style: { fontSize: 21, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
      }),
    ],
    { id: 'ul-win', name: '盈利解锁结果面板（初始隐藏）', x: 120, y: 752, width: 1180, height: 74, visible: false },
  );

  const resetBtn = actionBtn({
    id: 'ul-reset',
    name: '重置杠杆按钮',
    label: '重置杠杆',
    x: 120,
    y: 844,
    width: 220,
    height: 52,
    icon: 'refresh',
    tone: 'ghost',
    fontSize: 18,
    paddingX: 16,
  });
  interact(resetBtn, 'click', [
    act.setVar('ev_lever_util', '0'),
    act.setVar('ev_lever_cost', '0'),
    act.setVar('ev_lever_value', '0'),
    act.setVar('ev_unlock_count', '0'),
    act.setVar('ev_unlock_done', 'idle'),
    act.hide('ul-badge-a', 'fade'),
    act.hide('ul-badge-b', 'fade'),
    act.hide('ul-badge-c', 'fade'),
    act.hide('ul-win', 'fade'),
    act.hide('ul-confetti', 'none'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  const resetHint = t({
    id: 'ul-reset-hint',
    name: '杠杆操作提示',
    x: 364,
    y: 852,
    width: 900,
    height: 38,
    text: '提示：每个杠杆只能点亮一次，点亮顺序不限；三个全部点亮即触发盈利解锁。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const sideTimer = timer({
    id: 'ul-timer',
    name: '盈利解锁 90 秒计时器',
    x: 30,
    y: 54,
    width: 400,
    height: 132,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '计时结束，继续点亮',
    style: { color: C.onDark, bg: '#0C2E27', borderColor: '#2E6053', accent: C.amber, fontSize: 38, radius: 20 },
  });

  const sidePanel = group(
    [
      shape('roundRect', {
        id: 'ul-side-bg',
        name: '计算台底板',
        x: 0,
        y: 0,
        width: 460,
        height: 660,
        radius: 24,
        fill: { type: 'linear', color: C.deep, color2: '#17473D', angle: 140 },
        shadow: darkShadow,
      }),
      t({
        id: 'ul-side-label',
        name: '计算台标签',
        x: 30,
        y: 18,
        width: 400,
        height: 26,
        text: '三个杠杆 · 计算台',
        style: { fontSize: 15, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      sideTimer,
      t({
        id: 'ul-side-base',
        name: '基准月毛利公式',
        x: 30,
        y: 200,
        width: 400,
        height: 70,
        text: '基准：4.8 万度 × 0.5 元 − 14,300 元\n= 24,000 − 14,300 = 9,700 元',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkSoft, lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
      shape('roundRect', {
        id: 'ul-side-divider',
        name: '计算台分隔线',
        x: 30,
        y: 280,
        width: 400,
        height: 2,
        radius: 1,
        fill: { type: 'solid', color: '#35695C' },
      }),
      t({
        id: 'ul-side-l1',
        name: '杠杆 01 贡献',
        x: 30,
        y: 294,
        width: 400,
        height: 60,
        text: '杠杆 01 · 利用率 4.8 万 → 6.0 万度\n服务费收入 +6,000 元',
        style: { fontSize: 16, fontWeight: 500, color: C.onDark, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ul-side-l2',
        name: '杠杆 02 贡献',
        x: 30,
        y: 362,
        width: 400,
        height: 60,
        text: '杠杆 02 · 固定成本 14,300 → 12,500 元\n成本下降 +1,800 元',
        style: { fontSize: 16, fontWeight: 500, color: C.onDark, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ul-side-l3',
        name: '杠杆 03 贡献',
        x: 30,
        y: 430,
        width: 400,
        height: 60,
        text: '杠杆 03 · 增值服务（停车 / 洗车 / 便利店）\n月增收 +4,200 元',
        style: { fontSize: 16, fontWeight: 500, color: C.onDark, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ul-side-total',
        name: '三杠杆合计公式',
        x: 30,
        y: 510,
        width: 400,
        height: 66,
        text: '全开：9,700 + 6,000 + 1,800 + 4,200\n= 21,700 元 / 月',
        style: { fontSize: 21, fontWeight: 800, color: C.amber, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ul-side-note',
        name: '计算台口径说明',
        x: 30,
        y: 590,
        width: 400,
        height: 50,
        text: '口径：教学示例数据；全开时总收入 76,200 元，毛利率 28.5%。',
        style: { fontSize: 15, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.45, valign: 'top', wrap: true },
      }),
    ],
    { id: 'ul-side', name: '杠杆计算台面板', x: 1340, y: 238, width: 460, height: 660 },
  );

  interact(p, 'pageEnter', [
    act.setVar('ev_lever_util', '0'),
    act.setVar('ev_lever_cost', '0'),
    act.setVar('ev_lever_value', '0'),
    act.setVar('ev_unlock_count', '0'),
    act.setVar('ev_unlock_done', 'idle'),
    act.hide('ul-badge-a', 'fade'),
    act.hide('ul-badge-b', 'fade'),
    act.hide('ul-badge-c', 'fade'),
    act.hide('ul-win', 'fade'),
    act.hide('ul-confetti', 'none'),
    act.stopAudio(),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, confetti, ...leverCards, statusText, winPanel, resetBtn, resetHint, sidePanel, ...nav);

  leverCards.forEach((card, index) => enter(card, 'slideInLeft', 140 + index * 50, 520));
  enter(sidePanel, 'slideInRight', 200, 560);
  enter(statusText, 'fadeIn', 360, 420);
  enter(resetBtn, 'fadeIn', 400, 420);
  enter(resetHint, 'fadeIn', 420, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '上一页我们算出了成熟状态下的月毛利 21,700 元，这一关倒过来：从基准状态出发，亲手点亮三个杠杆。基准是：月充电量 4.8 万度、服务费 0.5 元/度，服务费收入 24,000 元；固定成本 14,300 元，没有增值服务，所以月毛利 9,700 元。第一个杠杆提升利用率：日均从 1,600 度提到 2,000 度，月充电量 4.8 万度变 6.0 万度，服务费收入增加 6,000 元。第二个杠杆精益运维：固定成本从 14,300 元降到 12,500 元，增加 1,800 元。第三个杠杆增值服务：月增收 4,200 元。请同学依次点击右侧对应的「点亮杠杆」按钮，每点亮一个会出现对勾，左下角实时显示当前月毛利；三个全部点亮，月毛利 21,700 元，并触发彩带和结果面板。右侧还配了 90 秒讨论计时器，小组可以先讨论“哪个杠杆最容易、哪个最难”。点「重置杠杆」可以重新来一遍。提醒：每个杠杆只能点亮一次，顺序不限。',
    goal: '通过亲手点亮三个利润杠杆，理解单站盈利的驱动因素与量级，能把基准 9,700 元推到 21,700 元的完整路径讲清楚。',
    points: [
      '基准月毛利：4.8 万度 × 0.5 元 − 14,300 元 = 24,000 − 14,300 = 9,700 元。',
      '杠杆 01 提升利用率：月 4.8 万 → 6.0 万度，月毛利 +6,000 元。',
      '杠杆 02 精益运维：固定成本 14,300 → 12,500 元，月毛利 +1,800 元；杠杆 03 增值服务：+4,200 元。',
      '三杠杆全开：9,700 + 6,000 + 1,800 + 4,200 = 21,700 元，毛利率 28.5%，同时触发彩带与解锁面板。',
    ],
    question: '三个杠杆中，你认为哪一个最难复制？为什么？',
    answer: '开放回答。参考：提升利用率最依赖选址与需求，若站点位置已定、周边需求不足，单靠运营很难突破；增值服务需要场地与合作资源，且收入受客群影响；精益运维相对可复制，但空间有限（本例 1,800 元，约占增量 15%）。因此长期壁垒通常来自“选址 + 服务生态”，而不是单纯压缩成本。',
    operation: '点击每行右侧「点亮杠杆 01/02/03」按钮，观察对勾出现与左下角“已点亮/当前月毛利”变化；三个全部点亮触发彩带与结果面板；可点击右侧计时器开始 90 秒小组讨论；点击「重置杠杆」重置；点击「下一页」进入质量与合规页。',
    transition: '盈利模型跑通了，但规模化之前还有一条底线不能破：质量与合规。',
    board: '基准 9,700；利用率 +6,000；运维 +1,800；增值 +4,200；全开 21,700，毛利率 28.5%。',
  });
  return p;
}

// ================================================================ 26 质量与合规
function buildQualityPage(): Page {
  const p = page('ev-quality', '质量与合规底线', LIGHT_BG);
  const prefix = 'ql';
  const headerNodes = standardHeader(
    prefix,
    26,
    '05 商业模式 · 质量与合规',
    '规模化之前，先把质量与合规做稳',
    '合规不是“阻碍增长”，而是让调研结论能被信任、能进入决策：先排好 5 个执行步骤，再看四条数据底线。',
  );

  const sortItems = [
    { id: 'ql-sort-1', text: '明确研究目的与决策用途' },
    { id: 'ql-sort-2', text: '设计抽样方案与访谈提纲' },
    { id: 'ql-sort-3', text: '取得知情同意并完成预调研' },
    { id: 'ql-sort-4', text: '清洗校验数据并做交叉复核' },
    { id: 'ql-sort-5', text: '匿名化归档并输出可追溯报告' },
  ];
  const qualitySort = sortable({
    id: 'ql-sort',
    name: '合规调研执行顺序排序（计分题 05）',
    x: 120,
    y: 236,
    width: 980,
    height: 620,
    prompt: '拖拽排序：按合规调研的执行顺序，排好这 5 个步骤',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'ev_q_sort',
    explanation:
      '合规调研的顺序是：先明确目的（没有决策用途就定不了抽样与提纲）→ 设计抽样方案与访谈提纲 → 取得知情同意并完成预调研 → 清洗校验并交叉复核 → 最后匿名化归档并输出可追溯报告。任何一步提前或滞后，都会造成返工或合规风险。',
    correctText: '调研顺序全对！合规调研就该“先想清楚，再采数据，最后可追溯”。',
    wrongText: '顺序还不对：先定目的，再定方法；先同意，再采集；先复核，再归档。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: C.rule,
      itemTextColor: C.ink,
      activeBg: C.amberSoft,
      activeBorder: C.amber,
      correctColor: C.success,
      wrongColor: C.danger,
      accent: C.copper,
      fontSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });
  interact(qualitySort, 'doubleClick', [act.audio(AUDIO.chime, false)]);

  const sortTip = t({
    id: 'ql-tip-note',
    name: '合规调研排序口诀',
    x: 120,
    y: 864,
    width: 980,
    height: 36,
    text: '记忆口诀：先定目的，再定方法；先同意，再采集；先复核，再归档。',
    style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false },
  });

  const rightLabel = t({
    id: 'ql-right-label',
    name: '数据合规底线标题',
    x: 1140,
    y: 238,
    width: 660,
    height: 34,
    text: '四条数据合规底线',
    style: { fontSize: 20, fontWeight: 800, color: C.copperDeep, letterSpacing: 2, valign: 'middle', wrap: false },
  });

  const ruleSpecs = [
    { key: 'consent', title: '知情同意', desc: '说明用途、时长与退出权，签署后再采集。', icon: 'shield', bg: C.mintSoft, color: C.primary },
    { key: 'minimal', title: '最小必要', desc: '只收与研究问题相关的字段，不多要手机号与住址。', icon: 'lock', bg: C.amberSoft, color: C.amberDeep },
    { key: 'anon', title: '匿名化', desc: '去标识化处理，不在报告中出现可识别个人信息。', icon: 'eyeOff', bg: C.skySoft, color: C.skyDeep },
    { key: 'trace', title: '可追溯', desc: '保留版本号、清洗日志与计算口径，结论可复核。', icon: 'file', bg: C.copperSoft, color: C.copperDeep },
  ];
  const ruleCards: GroupNode[] = ruleSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `ql-rule-bg-${spec.key}`,
          name: `合规底线 ${index + 1} 底板`,
          x: 0,
          y: 0,
          width: 660,
          height: 94,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: softShadow,
        }),
        icon({
          id: `ql-rule-icon-${spec.key}`,
          name: `合规底线 ${index + 1} 图标`,
          x: 24,
          y: 21,
          width: 52,
          height: 52,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.bg },
          radius: 14,
        }),
        t({
          id: `ql-rule-title-${spec.key}`,
          name: `合规底线 ${index + 1} 标题`,
          x: 92,
          y: 16,
          width: 540,
          height: 32,
          text: spec.title,
          style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
        }),
        t({
          id: `ql-rule-desc-${spec.key}`,
          name: `合规底线 ${index + 1} 说明`,
          x: 92,
          y: 50,
          width: 540,
          height: 30,
          text: spec.desc,
          style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle', wrap: false },
        }),
      ],
      { id: `ql-rule-${spec.key}`, name: `合规底线卡片 ${index + 1}`, x: 1140, y: 286 + index * 106, width: 660, height: 94 },
    ),
  );

  const checklistBtn = actionBtn({
    id: 'ql-btn',
    name: '匿名化检查清单按钮',
    label: '匿名化检查清单',
    x: 1140,
    y: 716,
    width: 330,
    height: 54,
    icon: 'search',
    tone: 'primary',
    fontSize: 19,
    paddingX: 16,
  });
  interact(checklistBtn, 'click', [act.toggle('ql-tip', 'rise'), act.audio(AUDIO.click, false)]);

  const tipPanel = group(
    [
      shape('roundRect', {
        id: 'ql-tip-bg',
        name: '匿名化清单底板',
        x: 0,
        y: 0,
        width: 660,
        height: 112,
        radius: 16,
        fill: { type: 'solid', color: C.amberSoft },
        stroke: { color: C.amber, width: 2 },
      }),
      t({
        id: 'ql-tip-text',
        name: '匿名化检查清单正文',
        x: 20,
        y: 10,
        width: 620,
        height: 92,
        text: '匿名化检查清单\n① 删除姓名、手机号、车牌与精确住址；② 访谈录音转写后删除原声；③ 小样本组合字段做聚合；④ 对外报告只展示分组统计。',
        style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'ql-tip', name: '匿名化检查清单面板（初始隐藏）', x: 1140, y: 784, width: 660, height: 112, visible: false },
  );

  const nav = navBar(prefix);
  add(p, ...headerNodes, qualitySort, sortTip, rightLabel, ...ruleCards, checklistBtn, tipPanel, ...nav);

  enter(qualitySort, 'slideInLeft', 140, 560);
  enter(sortTip, 'fadeIn', 380, 420);
  enter(rightLabel, 'fadeIn', 200, 380);
  ruleCards.forEach((card, index) => enter(card, 'riseIn', 220 + index * 40, 460));
  enter(checklistBtn, 'fadeIn', 400, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '规模化之前，质量和合规是生命线。左边是一道排序题：合规调研应该按什么顺序执行？正确顺序是：第一，明确研究目的与决策用途——没有目的就定不了抽样与提纲；第二，设计抽样方案与访谈提纲；第三，取得知情同意并完成预调研；第四，清洗校验数据并做交叉复核；第五，匿名化归档并输出可追溯报告。请同学拖动卡片排列，注意“知情同意”必须在正式采集之前，“匿名化归档”在分析复核之后；答错会消耗尝试次数并给出提示，最多 3 次后展示正确答案。右侧是四条数据合规底线：知情同意、最小必要、匿名化、可追溯。点击「匿名化检查清单」可以展开四个具体动作。请记住：合规不是阻碍增长，而是让调研结论能被信任、能进入决策。',
    goal: '掌握合规调研的五个执行步骤与四条数据底线，能判断常见操作中的合规风险。',
    points: [
      '正确顺序：明确目的 → 抽样与提纲 → 知情同意与预调研 → 清洗校验与交叉复核 → 匿名化归档与可追溯报告。',
      '四条底线：知情同意、最小必要、匿名化、可追溯。',
      '常见错误：先采集再补同意、收集无关个人信息、报告引用可识别个案、删除原始清洗日志导致无法复核。',
      '匿名化清单：删标识字段、删原始录音、小样本聚合、对外只展示分组统计。',
    ],
    question: '如果业务部门要求“把 30 位受访者的姓名和电话附在报告后面，方便回访”，你该怎么处理？',
    answer: '先明确回访目的与必要性，与业务约定最小必要字段；报告正文不附个人信息，改为由调研团队在受控环境中按编号回访；如确需保存联系方式，应单独加密存储、限制访问、设定保存期限，并在知情同意书中覆盖回访用途。原则是“能不用就不用、必须用时受控使用”。',
    operation: '拖动左侧 5 张步骤卡调整顺序，点检查按钮提交（最多 3 次尝试）；点击右侧「匿名化检查清单」展开四项动作；双击排序区域播放提示音；点击「下一页」进入第 06 章策略落地。',
    transition: '研究做扎实了，最后一章把结论变成策略：情景变了怎么应对，团队怎么投票，最后如何汇报。',
    board: '顺序：目的 → 抽样提纲 → 同意预调研 → 清洗复核 → 匿名归档；底线：知情同意、最小必要、匿名化、可追溯。',
  });
  return p;
}

// ================================================================ 28 情景决策
function buildScenarioPage(): Page {
  const p = page('ev-scenario', '情景决策：规则变了怎么办', LIGHT_BG);
  const prefix = 'sc';
  const headerNodes = standardHeader(
    prefix,
    28,
    '06 策略落地 · 情景决策',
    '如果规则变了，策略怎么跟着变？',
    '点击三种外部信号切换情景，看策略如何调整；再用右侧情景判断题检验你的判断。',
  );

  const signalSpecs = [
    { key: 'subsidy', label: '补贴退坡 20%', icon: 'arrowDown', x: 120, width: 250 },
    { key: 'spread', label: '峰谷价差扩大', icon: 'sun', x: 394, width: 250 },
    { key: 'cut', label: '头部降价 15%', icon: 'tag', x: 668, width: 272 },
  ];
  const signalBtns = signalSpecs.map((spec) =>
    actionBtn({
      id: `sc-btn-${spec.key}`,
      name: `切换情景 · ${spec.label}`,
      label: spec.label,
      x: spec.x,
      y: 238,
      width: spec.width,
      height: 58,
      icon: spec.icon,
      tone: 'ghost',
      fontSize: 19,
      paddingX: 16,
    }),
  );

  const nowText = t({
    id: 'sc-now',
    name: '当前情景（动态文本）',
    x: 120,
    y: 308,
    width: 820,
    height: 34,
    text: "当前情景：{{ev_scenario == 'spread' ? '峰谷价差扩大' : (ev_scenario == 'cut' ? '头部降价 15%' : '补贴退坡 20%')}}",
    style: { fontSize: 18, fontWeight: 700, color: C.copperDeep, valign: 'middle', wrap: false },
  });

  interface PanelSpec {
    key: string;
    label: string;
    accent: string;
    bg: string;
    stroke: string;
    title: string;
    lead: string;
    cards: string[];
    risk: string;
    visible: boolean;
  }
  const panelSpecs: PanelSpec[] = [
    {
      key: 'sub',
      label: '情景 A · 补贴退坡 20%',
      accent: C.amberDeep,
      bg: '#FDF6E3',
      stroke: C.amber,
      title: '从“抢规模”转向“算回收”',
      lead: '补贴退坡后，单站回本周期普遍拉长 0.8–1.2 年。青岚市场的增量将从“政策驱动”转向“运营效率驱动”，拿地更看重真实需求与成本可控。',
      cards: [
        '① 拿地标准\n回收期门槛 ≤4.5 年；不达标不签。\n→ 规模让位于回报',
        '② 收入结构\n增值配套占比目标 ≥8%。\n→ 降低对服务费依赖',
        '③ 资金节奏\n先建 30% 车位试运营，再扩容。\n→ 用真实数据决定加注',
      ],
      risk: '风险提示：如果只压拿地数量、不改收入结构，补贴退坡会直接压缩毛利。',
      visible: true,
    },
    {
      key: 'spread',
      label: '情景 B · 峰谷价差扩大',
      accent: C.skyDeep,
      bg: '#E9F3F7',
      stroke: C.sky,
      title: '把“时间”变成利润',
      lead: '午间谷时电价更低、晚高峰电价更高，价差从 0.35 元/度扩大到 0.55 元/度。谁能在谷时充电、峰时放电，谁就多一层套利收益。',
      cards: [
        '① 储能配置\n200 kWh 储能，谷充峰放。\n→ 贡献 ≥12% 收入',
        '② 分时价格\n谷时服务费下浮 30%，引导错峰。\n→ 网约车、物流车先受益',
        '③ 需求响应\n接入电网需求响应。\n→ 高峰让电拿额外补偿',
      ],
      risk: '风险提示：储能安全与消防合规要同步设计，别只算收益账。',
      visible: false,
    },
    {
      key: 'cut',
      label: '情景 C · 头部降价 15%',
      accent: C.copperDeep,
      bg: '#FBEDE4',
      stroke: C.copper,
      title: '避免正面价格战',
      lead: '头部运营商在核心商圈降价 15%。如果跟进，单站服务费收入将下滑约 15%，毛利率可能跌破 20%；青岚的应对不是“更便宜”，而是“更值得”。',
      cards: [
        '① 会员锁定\n面向高频车主推 199 元月卡。\n→ 锁定 3 个月消费',
        '② 权益差异\n保证充电位 + 免费停车 30 分钟。\n→ 不拼价格拼确定性',
        '③ 成本底线\n服务费下限 0.45 元/度。\n→ 日毛利低于 600 元停止跟进',
      ],
      risk: '风险提示：价格战没有赢家，跟进前先算清单站现金流底线。',
      visible: false,
    },
  ];

  const panels = panelSpecs.map((spec) => {
    const children: SceneNode[] = [
      shape('roundRect', {
        id: `sc-panel-bg-${spec.key}`,
        name: `情景 ${spec.key} 面板底板`,
        x: 0,
        y: 0,
        width: 820,
        height: 532,
        radius: 24,
        fill: { type: 'solid', color: spec.bg },
        stroke: { color: spec.stroke, width: 2 },
        shadow: softShadow,
      }),
      t({
        id: `sc-panel-label-${spec.key}`,
        name: `情景 ${spec.key} 标签`,
        x: 28,
        y: 22,
        width: 764,
        height: 26,
        text: spec.label,
        style: { fontSize: 16, fontWeight: 800, color: spec.accent, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: `sc-panel-title-${spec.key}`,
        name: `情景 ${spec.key} 标题`,
        x: 28,
        y: 52,
        width: 764,
        height: 46,
        text: spec.title,
        style: { fontSize: 30, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
      }),
      t({
        id: `sc-panel-lead-${spec.key}`,
        name: `情景 ${spec.key} 导语`,
        x: 28,
        y: 108,
        width: 764,
        height: 88,
        text: spec.lead,
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, valign: 'top', wrap: true },
      }),
      t({
        id: `sc-panel-sub-${spec.key}`,
        name: `情景 ${spec.key} 策略动作标签`,
        x: 28,
        y: 214,
        width: 764,
        height: 24,
        text: '策略动作',
        style: { fontSize: 15, fontWeight: 800, color: spec.accent, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
    ];
    spec.cards.forEach((cardText, index) => {
      children.push(
        t({
          id: `sc-card-${spec.key}-${index + 1}`,
          name: `情景 ${spec.key} 策略卡 ${index + 1}`,
          x: 28 + index * 260,
          y: 246,
          width: 244,
          height: 170,
          text: cardText,
          padding: 14,
          radius: 16,
          background: { type: 'solid', color: C.card },
          style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.5, valign: 'top', wrap: true },
        }),
      );
    });
    children.push(
      t({
        id: `sc-panel-risk-${spec.key}`,
        name: `情景 ${spec.key} 风险提示`,
        x: 28,
        y: 436,
        width: 764,
        height: 52,
        text: spec.risk,
        style: { fontSize: 16, fontWeight: 700, color: spec.accent, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    );
    return group(children, {
      id: `sc-panel-${spec.key}`,
      name: `情景面板 · ${spec.label}`,
      x: 120,
      y: 354,
      width: 820,
      height: 532,
      visible: spec.visible,
    });
  });

  signalBtns.forEach((btnNode, index) => {
    const spec = signalSpecs[index];
    const panelKey = spec.key === 'subsidy' ? 'sub' : spec.key;
    interact(btnNode, 'click', [
      act.setVar('ev_scenario', spec.key),
      act.hide('sc-panel-sub', 'none'),
      act.hide('sc-panel-spread', 'none'),
      act.hide('sc-panel-cut', 'none'),
      act.show(`sc-panel-${panelKey}`, 'rise'),
      act.audio(AUDIO.click, false),
    ]);
  });

  const scenarioQuiz = quiz({
    id: 'sc-quiz',
    name: '情景判断题（计分题 06）',
    x: 980,
    y: 238,
    width: 820,
    height: 560,
    prefix: '情景判断 01 · 峰谷价差',
    question: '在“峰谷价差扩大”情景下，下列动作中优先级最高的是？',
    options: [
      { id: 'sc-opt-a', text: '跟随头部降价 15%，保住核心商圈份额', correct: false },
      { id: 'sc-opt-b', text: '配置储能并做分时价格引导，把低谷电转移到高峰供给', correct: true },
      { id: 'sc-opt-c', text: '暂停所有新站建设，等电价政策完全明朗', correct: false },
      { id: 'sc-opt-d', text: '把社区慢充全部改为快充，提高单次客单价', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ev_q_scenario',
    explanation:
      '峰谷价差扩大，最大的变化是“时间”有了价格：谷时电便宜、峰时电贵。最高优先级的动作是配置储能 + 分时价格引导，把低谷电转移到高峰供给，同时赚取服务费和价差；直接跟进降价会压缩本已不高的毛利，暂停建设会错失窗口，盲目改快充则忽视了社区慢充的低成本优势。',
    correctText: '答对了！抓住“时间价差”，而不是跟着打价格战。',
    wrongText: '再想想：峰谷价差扩大带来的机会在“电量”还是“时间”？哪个动作最能吃到价差？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F7F5EE',
      optionHoverBg: '#EDF4F0',
      accent: C.skyDeep,
      correctColor: C.success,
      wrongColor: C.danger,
      fontSize: 18,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });
  interact(scenarioQuiz, 'doubleClick', [act.audio(AUDIO.chime, false)]);

  const quizNote = t({
    id: 'sc-quiz-note',
    name: '情景判断补充提示',
    x: 982,
    y: 814,
    width: 816,
    height: 44,
    text: '提示：先判断情景变化影响的是“成本、价格还是需求”，再选动作。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('ev_scenario', 'subsidy')]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, ...signalBtns, nowText, ...panels, scenarioQuiz, quizNote, ...nav);

  signalBtns.forEach((btnNode, index) => enter(btnNode, 'riseIn', 140 + index * 30, 440));
  enter(nowText, 'fadeIn', 240, 380);
  enter(panels[0], 'riseIn', 260, 520);
  enter(scenarioQuiz, 'slideInRight', 220, 560);
  enter(quizNote, 'fadeIn', 360, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '调研不是预测一次就结束，而是准备好“规则变化时怎么办”。左边有三种外部信号：补贴退坡 20%、峰谷价差扩大、头部降价 15%。点击任一按钮，中间面板会切换到对应情景和策略动作。情景 A 补贴退坡：回本周期拉长，策略从“抢规模”转向“算回收”——拿地回收期门槛收紧到 4.5 年以内，增值配套收入占比目标 8% 以上，资金分两期投放。情景 B 峰谷价差扩大：价差从 0.35 元/度扩大到 0.55 元/度，策略是配置 200 kWh 储能、谷时服务费下浮 30% 做分时引导、接入需求响应，把“时间”变成利润。情景 C 头部降价 15%：不跟进正面价格战，而是用 199 元月卡锁定高频车主、用“保证充电位 + 免费停车 30 分钟”做权益差异，同时设服务费下限 0.45 元/度和日毛利 600 元的止损线。右边情景判断题问：在“峰谷价差扩大”情景下，哪项动作优先级最高？答案是 B。答错会逐级提示，最多 3 次尝试后揭示答案。',
    goal: '能根据外部规则变化切换情景、调整策略组合，并在具体情景下选出优先级最高的动作。',
    points: [
      '情景 A 补贴退坡 20%：从抢规模转向算回收——回收期门槛 ≤4.5 年、增值配套 ≥8%、分两期投放。',
      '情景 B 峰谷价差扩大：配置 200 kWh 储能、谷时服务费下浮 30%、接入需求响应，储能贡献 ≥12% 收入。',
      '情景 C 头部降价 15%：199 元月卡锁定高频车主、权益差异不拼价格、服务费下限 0.45 元/度与日毛利 600 元止损线。',
      '情景判断题答案：B（配置储能并做分时价格引导，把低谷电转移到高峰供给）。',
    ],
    question: '如果“补贴退坡”和“头部降价”同时发生，前面三条策略里哪一条最不能动摇？',
    answer: '开放回答。参考：最不能动摇的是“回收期门槛”和“成本底线”这类财务纪律——外部价格与补贴同时收紧时，先保证不亏现金；增值配套、会员与权益差异可以按资源调整节奏，但不能用“继续降价”来换规模，否则会同时触发毛利与现金流风险。',
    operation: '点击上方三个情景按钮切换面板，观察“当前情景”文字与策略动作变化；在右侧情景判断题中作答（答错可看提示，最多 3 次）；双击题目区域播放提示音；点击「下一页」进入决策投票页。',
    transition: '三种情景各自有了应对方案，接下来让团队投票：首发到底选哪一种策略？',
    board: '补贴退坡→算回收；峰谷价差→储能+分时；头部降价→会员+权益，不打价格战。',
  });
  return p;
}

// ================================================================ 29 决策投票与共识
function buildVotePage(): Page {
  const p = page('ev-vote', '决策投票：三种首发策略', LIGHT_BG);
  const prefix = 'vo';
  const headerNodes = standardHeader(
    prefix,
    29,
    '06 策略落地 · 投票计票',
    '决策投票：三种首发策略，你选哪一个？',
    '每位同学都可投票、可多投；票数实时计入右侧计票板，达到 3 票即可生成共识结论。',
  );

  const confetti = effectNode('vo-confetti', '共识达成彩带特效', 'confetti', [C.amber, C.success, C.cream, C.sky, C.copper], 54);

  const optionSpecs = [
    {
      key: 'a',
      tag: '方案 A',
      title: '社区慢充共建',
      desc: '联合 20 个社区物业，共建 200 个 7kW 慢充位；服务费 0.45 元/度，主打夜间补能。',
      fit: '适用：稳健现金流与长期社区壁垒',
      icon: 'home',
      bg: C.skySoft,
      color: C.skyDeep,
      tone: 'primary' as const,
      btnLabel: '投 A 一票',
    },
    {
      key: 'b',
      tag: '方案 B',
      title: '枢纽超充旗舰',
      desc: '拿下高铁枢纽 B 点，建设 40 个 480kW 超充位；服务费 0.75 元/度，主打即充即走。',
      fit: '适用：高客流与品牌标杆效应',
      icon: 'zap',
      bg: C.amberSoft,
      color: C.amberDeep,
      tone: 'amber' as const,
      btnLabel: '投 B 一票',
    },
    {
      key: 'c',
      tag: '方案 C',
      title: '园区光储充一体',
      desc: '在产业园区配置 200 kWh 储能与光伏车棚；谷充峰放 + 园区补贴，服务费 0.55 元/度。',
      fit: '适用：峰谷套利与政策补贴',
      icon: 'sun',
      bg: C.copperSoft,
      color: C.copperDeep,
      tone: 'copper' as const,
      btnLabel: '投 C 一票',
    },
  ];

  const optionCards: GroupNode[] = [];
  const voteBtns: ButtonNode[] = [];
  optionSpecs.forEach((spec, index) => {
    const v = spec.key;
    const voteBtn = actionBtn({
      id: `vo-vote-${v}`,
      name: `投票按钮 · 方案 ${v.toUpperCase()}`,
      label: spec.btnLabel,
      x: 24,
      y: 364,
      width: 302,
      height: 54,
      icon: 'thumbsUp',
      tone: spec.tone,
      fontSize: 20,
      paddingX: 16,
    });
    voteBtns.push(voteBtn);
    optionCards.push(
      group(
        [
          shape('roundRect', {
            id: `vo-card-bg-${v}`,
            name: `方案 ${v.toUpperCase()} 卡片底板`,
            x: 0,
            y: 0,
            width: 350,
            height: 456,
            radius: 24,
            fill: { type: 'solid', color: C.card },
            stroke: { color: C.rule, width: 2 },
            shadow: softShadow,
          }),
          icon({
            id: `vo-card-icon-${v}`,
            name: `方案 ${v.toUpperCase()} 图标`,
            x: 24,
            y: 22,
            width: 62,
            height: 62,
            icon: spec.icon,
            color: spec.color,
            strokeWidth: 2.1,
            background: { type: 'solid', color: spec.bg },
            radius: 16,
          }),
          t({
            id: `vo-card-tag-${v}`,
            name: `方案 ${v.toUpperCase()} 标签`,
            x: 216,
            y: 28,
            width: 110,
            height: 28,
            text: spec.tag,
            style: { fontSize: 15, fontWeight: 800, color: spec.color, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false },
          }),
          t({
            id: `vo-card-title-${v}`,
            name: `方案 ${v.toUpperCase()} 标题`,
            x: 24,
            y: 100,
            width: 302,
            height: 38,
            text: spec.title,
            style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false },
          }),
          t({
            id: `vo-card-desc-${v}`,
            name: `方案 ${v.toUpperCase()} 说明`,
            x: 24,
            y: 144,
            width: 302,
            height: 92,
            text: spec.desc,
            style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, valign: 'top', wrap: true },
          }),
          t({
            id: `vo-card-count-${v}`,
            name: `方案 ${v.toUpperCase()} 票数（动态文本）`,
            x: 24,
            y: 246,
            width: 302,
            height: 32,
            text: `{{ev_vote_${v}}} 票 · {{ev_vote_total == 0 ? '0' : round(ev_vote_${v} * 100 / ev_vote_total)}}%`,
            style: { fontSize: 21, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false },
          }),
          t({
            id: `vo-card-fit-${v}`,
            name: `方案 ${v.toUpperCase()} 适用场景`,
            x: 24,
            y: 288,
            width: 302,
            height: 46,
            text: spec.fit,
            style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.45, valign: 'top', wrap: true },
          }),
          voteBtn,
        ],
        { id: `vo-card-${v}`, name: `方案 ${v.toUpperCase()} 选项卡`, x: 120 + index * 374, y: 244, width: 350, height: 456 },
      ),
    );
  });

  voteBtns.forEach((btnNode, index) => {
    const v = optionSpecs[index].key;
    interact(
      btnNode,
      'click',
      [
        act.addVar(`ev_vote_${v}`, '1'),
        act.addVar('ev_vote_total', '1'),
        act.setVar('ev_vote_done', 'idle'),
        act.audio(AUDIO.click, false),
      ],
      { condition: when('ev_vote_done', 'neq', 'done') },
    );
  });

  const consensusBtn = actionBtn({
    id: 'vo-consensus',
    name: '生成共识结论按钮',
    label: '生成共识结论',
    x: 120,
    y: 724,
    width: 300,
    height: 58,
    icon: 'flag',
    tone: 'primary',
    fontSize: 21,
    paddingX: 18,
  });
  interact(consensusBtn, 'click', [
    act.branch(
      when('ev_vote_total', 'gte', '3'),
      [
        act.setVar('ev_vote_done', 'done'),
        act.hide('vo-vote-a', 'fade'),
        act.hide('vo-vote-b', 'fade'),
        act.hide('vo-vote-c', 'fade'),
        act.show('vo-conclusion', 'pop'),
        act.show('vo-confetti', 'none'),
        act.audio(AUDIO.success, false),
      ],
      [act.setVar('ev_vote_done', 'need'), act.audio(AUDIO.alert, false)],
    ),
  ]);

  const resetBtn = actionBtn({
    id: 'vo-reset',
    name: '重置投票按钮',
    label: '重置投票',
    x: 446,
    y: 724,
    width: 220,
    height: 58,
    icon: 'refresh',
    tone: 'ghost',
    fontSize: 20,
    paddingX: 16,
  });
  interact(resetBtn, 'click', [
    act.setVar('ev_vote_a', '0'),
    act.setVar('ev_vote_b', '0'),
    act.setVar('ev_vote_c', '0'),
    act.setVar('ev_vote_total', '0'),
    act.setVar('ev_vote_done', 'idle'),
    act.hide('vo-conclusion', 'fade'),
    act.hide('vo-confetti', 'none'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  const hintText = t({
    id: 'vo-hint',
    name: '投票操作提示（动态文本）',
    x: 120,
    y: 800,
    width: 1098,
    height: 46,
    text: "{{ev_vote_done == 'done' ? '共识已生成：请把结论写入调研纪要，再进入试点设计。' : (ev_vote_done == 'need' ? '票数不足 3 票：继续投票，或先讨论分歧再投。' : '提示：先投票再看领先项；至少 3 票后可点击「生成共识结论」。')}}",
    padding: 10,
    radius: 12,
    background: { type: 'solid', color: C.mintSoft },
    style: { fontSize: 18, fontWeight: 600, color: C.primary, valign: 'middle', wrap: false },
  });

  const conclusion = group(
    [
      shape('roundRect', {
        id: 'vo-conclusion-bg',
        name: '共识结论底板',
        x: 0,
        y: 0,
        width: 486,
        height: 104,
        radius: 16,
        fill: { type: 'solid', color: C.cream },
      }),
      icon({
        id: 'vo-conclusion-icon',
        name: '共识结论图标',
        x: 16,
        y: 18,
        width: 34,
        height: 34,
        icon: 'flag',
        color: C.amberDeep,
        strokeWidth: 2.2,
      }),
      t({
        id: 'vo-conclusion-title',
        name: '共识结论标题',
        x: 60,
        y: 10,
        width: 410,
        height: 28,
        text: '共识结论已生成',
        style: { fontSize: 19, fontWeight: 800, color: C.primary, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-conclusion-body',
        name: '共识结论下一步',
        x: 16,
        y: 44,
        width: 454,
        height: 52,
        text: '写入调研纪要：票数 + 样本来源 + 少数派意见 → 进入试点设计。',
        style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'vo-conclusion', name: '共识结论面板（初始隐藏）', x: 32, y: 532, width: 486, height: 104, visible: false },
  );

  const tallyPanel = group(
    [
      shape('roundRect', {
        id: 'vo-panel-bg',
        name: '实时计票板底板',
        x: 0,
        y: 0,
        width: 550,
        height: 660,
        radius: 24,
        fill: { type: 'linear', color: C.deep, color2: '#17473D', angle: 140 },
        shadow: darkShadow,
      }),
      t({
        id: 'vo-panel-label',
        name: '计票板眉标',
        x: 32,
        y: 22,
        width: 486,
        height: 26,
        text: '实时计票 / LIVE TALLY',
        style: { fontSize: 15, fontWeight: 800, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-total',
        name: '总票数（动态文本）',
        x: 32,
        y: 56,
        width: 486,
        height: 50,
        text: '已投 {{ev_vote_total}} 票',
        style: { fontSize: 34, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
      }),
      shape('roundRect', {
        id: 'vo-divider-1',
        name: '计票板分隔线 1',
        x: 32,
        y: 118,
        width: 486,
        height: 2,
        radius: 1,
        fill: { type: 'solid', color: '#35695C' },
      }),
      t({
        id: 'vo-leader-label',
        name: '当前领先标签',
        x: 32,
        y: 136,
        width: 486,
        height: 26,
        text: '当前领先',
        style: { fontSize: 15, fontWeight: 700, color: C.onDarkMuted, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-leader',
        name: '当前领先方案（动态文本）',
        x: 32,
        y: 166,
        width: 486,
        height: 84,
        text: "{{ev_vote_total == 0 ? '等待第一票' : (ev_vote_a >= ev_vote_b && ev_vote_a >= ev_vote_c ? 'A · 社区慢充共建' : (ev_vote_b >= ev_vote_c ? 'B · 枢纽超充旗舰' : 'C · 园区光储充一体'))}}",
        style: { fontSize: 30, fontWeight: 800, color: C.amber, lineHeight: 1.3, valign: 'middle', wrap: true },
      }),
      t({
        id: 'vo-count-a',
        name: 'A 方案票数（动态文本）',
        x: 32,
        y: 262,
        width: 486,
        height: 30,
        text: 'A · 社区慢充　{{ev_vote_a}} 票',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-count-b',
        name: 'B 方案票数（动态文本）',
        x: 32,
        y: 298,
        width: 486,
        height: 30,
        text: 'B · 枢纽超充　{{ev_vote_b}} 票',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-count-c',
        name: 'C 方案票数（动态文本）',
        x: 32,
        y: 334,
        width: 486,
        height: 30,
        text: 'C · 园区光储充　{{ev_vote_c}} 票',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false },
      }),
      shape('roundRect', {
        id: 'vo-divider-2',
        name: '计票板分隔线 2',
        x: 32,
        y: 384,
        width: 486,
        height: 2,
        radius: 1,
        fill: { type: 'solid', color: '#35695C' },
      }),
      t({
        id: 'vo-rules-label',
        name: '投票规则标签',
        x: 32,
        y: 400,
        width: 486,
        height: 26,
        text: '投票规则',
        style: { fontSize: 15, fontWeight: 700, color: C.onDarkMuted, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: 'vo-rules-text',
        name: '投票规则说明',
        x: 32,
        y: 430,
        width: 486,
        height: 92,
        text: '① 每点一次计 1 票，可重复投；② 满 3 票可生成共识结论；③ 结论要记录票数、样本来源与少数派意见。',
        style: { fontSize: 16, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, valign: 'top', wrap: true },
      }),
      conclusion,
    ],
    { id: 'vo-panel', name: '实时计票面板', x: 1250, y: 244, width: 550, height: 660 },
  );

  interact(p, 'pageEnter', [
    act.setVar('ev_vote_a', '0'),
    act.setVar('ev_vote_b', '0'),
    act.setVar('ev_vote_c', '0'),
    act.setVar('ev_vote_total', '0'),
    act.setVar('ev_vote_done', 'idle'),
    act.hide('vo-conclusion', 'fade'),
    act.hide('vo-confetti', 'none'),
    act.stopAudio(),
  ]);

  const nav = navBar(prefix);
  add(p, ...headerNodes, confetti, ...optionCards, consensusBtn, resetBtn, hintText, tallyPanel, ...nav);

  optionCards.forEach((card, index) => enter(card, 'riseIn', 140 + index * 50, 520));
  enter(consensusBtn, 'zoomIn', 300, 440);
  enter(resetBtn, 'fadeIn', 340, 420);
  enter(hintText, 'fadeIn', 360, 420);
  enter(tallyPanel, 'slideInRight', 180, 560);

  richNotes(p, {
    minutes: 2,
    script:
      '这是结课前的最后一次团队决策：三种首发策略，你选哪一个？方案 A 是社区慢充共建，联合 20 个社区物业建 200 个 7kW 慢充位，服务费 0.45 元/度，适合稳健现金流与长期社区壁垒；方案 B 是枢纽超充旗舰，在高铁枢纽 B 点建 40 个 480kW 超充位，服务费 0.75 元/度，适合高客流与品牌标杆；方案 C 是园区光储充一体，200 kWh 储能加光伏车棚，服务费 0.55 元/度，适合峰谷套利与政策补贴。请同学点击三张卡片下方的「投 A/B/C 一票」，可以重复投；每投一票，右侧计票板的总票数、领先方案和三行票数会实时变化，卡片上的票数和占比也会更新。票数达到 3 票后，点击「生成共识结论」，就会出现共识结论卡并触发彩带；如果不足 3 票就点，会提示“票数不足 3 票”。点击「重置投票」可以清零重来。注意：得票最高的方案不一定就是“正确方案”，结论里还要记录样本来源和少数派意见，这正是调研专业性的体现。',
    goal: '体验从投票到共识的结构化决策过程，能读懂实时计票数据并理解共识结论的写法（票数 + 样本来源 + 少数派意见）。',
    points: [
      '三种首发策略：A 社区慢充共建（200 个 7kW，0.45 元/度）、B 枢纽超充旗舰（40 个 480kW，0.75 元/度）、C 园区光储充一体（200 kWh 储能，0.55 元/度）。',
      '投票可重复；每次点击实时更新票数、占比、总票数与当前领先方案。',
      '满 3 票点击「生成共识结论」触发结论卡与彩带；不足 3 票会提示继续投票。',
      '共识结论需包含：票数、样本来源、少数派意见，并进入试点设计。',
    ],
    question: '如果票数最多的是 B 方案，但只有 1 票领先且少数派强烈反对，你会怎么写共识结论？',
    answer: '开放回答。参考：结论应写成“选择 B 作为首发试点 + 设定 90 天验证指标（利用率、客流转化、回本进度）+ 明确反对意见关注的风险（长租约、政策延期）+ 若指标未达阈值则切换方案 C/A 的触发条件”。把少数派意见写进结论，不是妥协，而是把风险显性化、为后续复盘留下依据。',
    operation: '点击三张方案卡的投票按钮（可多投），观察票数、占比与右侧计票板实时变化；达到 3 票后点击「生成共识结论」；不足 3 票点击会看到提示；点击「重置投票」清零；点击「下一页」进入结课汇报页。',
    transition: '投票有了结果，最后一步是把六章内容收束成一份可带走的行动清单。',
    board: 'A 社区慢充 0.45 元；B 枢纽超充 0.75 元；C 光储充 0.55 元；满 3 票生成共识：票数 + 来源 + 少数派意见。',
  });
  return p;
}

// ================================================================ 30 结课汇报与行动清单
function buildSummaryPage(): Page {
  const p = page('ev-summary', '结课汇报：从调研到行动', DARK_BG);

  const halo = shape('ellipse', {
    id: 'sm-halo',
    name: '结课页光晕',
    x: 1360,
    y: 100,
    width: 460,
    height: 460,
    fill: { type: 'solid', color: C.amber, opacity: 0.06 },
  });
  const ring = shape('ellipse', {
    id: 'sm-ring',
    name: '结课页环线',
    x: 1440,
    y: 144,
    width: 300,
    height: 300,
    fill: { type: 'none', color: C.amber, opacity: 1 },
    stroke: { color: C.amber, width: 2, opacity: 0.22 },
  });
  const star = icon({
    id: 'sm-star',
    name: '结课页星芒',
    x: 1672,
    y: 190,
    width: 68,
    height: 68,
    icon: 'sparkles',
    color: C.amber,
    strokeWidth: 1.9,
  });

  const kicker = t({
    id: 'sm-kicker',
    name: '结课页眉标',
    x: 120,
    y: 62,
    width: 1000,
    height: 34,
    text: '06 策略落地 · 结课汇报',
    style: { fontSize: 20, fontWeight: 700, color: C.amber, letterSpacing: 3, valign: 'middle', wrap: false },
  });
  const title = t({
    id: 'sm-title',
    name: '结课页主标题',
    x: 120,
    y: 100,
    width: 1320,
    height: 96,
    text: '从一份调研，到一套行动',
    style: { fontFamily: SERIF_FONT, fontSize: 74, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'sm-sub',
    name: '结课页副标题',
    x: 122,
    y: 204,
    width: 1220,
    height: 38,
    text: '把六章的方法装进口袋：无论做充电服务还是任何新市场，都能用同一套流程做出有依据的判断。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', wrap: false },
  });

  const takeawaySpecs = [
    { no: '01', title: '研究设计', icon: 'search', body: '先问对问题：分层抽样、知情同意、清洗复核，让每个结论都有依据。', bg: '#1B5247', color: C.amber },
    { no: '02', title: '市场判断', icon: 'chartLine', body: '用 TAM / SAM / SOM 与热力图看规模；先密度，后效率，最后生态。', bg: '#1B5247', color: C.mint },
    { no: '03', title: '用户洞察', icon: 'users', body: '四类人群、三个关键时刻：拼的是实时可用、确定体验与透明账单。', bg: '#1B5247', color: C.amberBright },
    { no: '04', title: '商业落地', icon: 'briefcase', body: '单站月毛利 21,700 元、安全边际 58%；三杠杆点亮，合规先行。', bg: '#1B5247', color: C.copper },
  ];
  const takeawayCards = takeawaySpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `sm-take-bg-${spec.no}`,
          name: `收获卡 ${spec.no} 底板`,
          x: 0,
          y: 0,
          width: 402,
          height: 244,
          radius: 22,
          fill: { type: 'solid', color: '#123B34' },
          stroke: { color: '#2E6053', width: 2 },
          shadow: darkShadow,
        }),
        t({
          id: `sm-take-no-${spec.no}`,
          name: `收获卡 ${spec.no} 编号`,
          x: 24,
          y: 18,
          width: 90,
          height: 38,
          text: spec.no,
          style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 900, color: spec.color, valign: 'middle', wrap: false },
        }),
        icon({
          id: `sm-take-icon-${spec.no}`,
          name: `收获卡 ${spec.no} 图标`,
          x: 330,
          y: 18,
          width: 46,
          height: 46,
          icon: spec.icon,
          color: spec.color,
          strokeWidth: 2,
          background: { type: 'solid', color: spec.bg },
          radius: 12,
        }),
        t({
          id: `sm-take-title-${spec.no}`,
          name: `收获卡 ${spec.no} 标题`,
          x: 24,
          y: 70,
          width: 354,
          height: 38,
          text: spec.title,
          style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false },
        }),
        t({
          id: `sm-take-body-${spec.no}`,
          name: `收获卡 ${spec.no} 正文`,
          x: 24,
          y: 118,
          width: 354,
          height: 108,
          text: spec.body,
          style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, valign: 'top', wrap: true },
        }),
      ],
      { id: `sm-take-${spec.no}`, name: `结课收获卡 ${spec.no} · ${spec.title}`, x: 120 + index * 426, y: 260, width: 402, height: 244 },
    ),
  );

  const actionRows = [
    { day: 'D1', text: '写出一页纸：研究问题 + 3 个可验证假设' },
    { day: 'D3', text: '完成 30 份预调研，跑通数据清洗与交叉复核' },
    { day: 'D7', text: '产出 1 页决策备忘录，锁定首批试点站点名单' },
  ];
  const actionChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'sm-actions-bg',
      name: '7 天行动清单底板',
      x: 0,
      y: 0,
      width: 1060,
      height: 232,
      radius: 22,
      fill: { type: 'solid', color: '#0F332B' },
      stroke: { color: '#2E6053', width: 2 },
      shadow: darkShadow,
    }),
    t({
      id: 'sm-actions-label',
      name: '行动清单标题',
      x: 26,
      y: 18,
      width: 700,
      height: 28,
      text: '结课后 7 天行动清单',
      style: { fontSize: 16, fontWeight: 800, color: C.amber, letterSpacing: 2, valign: 'middle', wrap: false },
    }),
  ];
  actionRows.forEach((row, index) => {
    actionChildren.push(
      t({
        id: `sm-day-${row.day}`,
        name: `行动天数 ${row.day}`,
        x: 26,
        y: 64 + index * 56,
        width: 56,
        height: 36,
        text: row.day,
        radius: 10,
        background: { type: 'solid', color: C.amber },
        style: { fontSize: 16, fontWeight: 800, color: C.goldInk, align: 'center', valign: 'middle', wrap: false },
      }),
      t({
        id: `sm-action-${row.day}`,
        name: `行动内容 ${row.day}`,
        x: 98,
        y: 64 + index * 56,
        width: 930,
        height: 36,
        text: row.text,
        style: { fontSize: 19, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false },
      }),
    );
  });
  const actionPanel = group(actionChildren, { id: 'sm-actions', name: '7 天行动清单面板', x: 120, y: 530, width: 1060, height: 232 });

  const badgeIcon = icon({
    id: 'sm-badge-icon',
    name: '结业徽章图标',
    x: 26,
    y: 70,
    width: 76,
    height: 76,
    icon: 'trophy',
    color: C.goldInk,
    strokeWidth: 2,
    background: { type: 'solid', color: C.cream },
    radius: 20,
  });
  const badgeState = t({
    id: 'sm-badge-state',
    name: '徽章领取状态（动态文本）',
    x: 122,
    y: 156,
    width: 430,
    height: 54,
    text: "{{ev_summary_badge == 'on' ? '已点亮 · 你的调研成果可以上台汇报了！' : '点击下方「点亮结业徽章」领取'}}",
    style: { fontSize: 18, fontWeight: 800, color: C.goldInk, lineHeight: 1.4, valign: 'middle', wrap: true },
  });
  const badgePanel = group(
    [
      shape('roundRect', {
        id: 'sm-badge-bg',
        name: '结业徽章底板',
        x: 0,
        y: 0,
        width: 580,
        height: 232,
        radius: 22,
        fill: { type: 'linear', color: C.amber, color2: C.amberBright, angle: 135 },
        shadow: darkShadow,
      }),
      badgeIcon,
      t({
        id: 'sm-badge-label',
        name: '徽章面板眉标',
        x: 122,
        y: 20,
        width: 430,
        height: 26,
        text: '带走你的调研徽章',
        style: { fontSize: 16, fontWeight: 800, color: C.goldInk, letterSpacing: 2, valign: 'middle', wrap: false },
      }),
      t({
        id: 'sm-badge-title',
        name: '徽章名称',
        x: 122,
        y: 48,
        width: 430,
        height: 42,
        text: '充电市场调研员',
        style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 900, color: C.goldInk, valign: 'middle', wrap: false },
      }),
      t({
        id: 'sm-badge-sub',
        name: '徽章领取条件',
        x: 122,
        y: 96,
        width: 434,
        height: 52,
        text: '8 个互动关卡 · 6 道计分题全部完成即可点亮。',
        style: { fontSize: 16, fontWeight: 500, color: C.goldInk, lineHeight: 1.45, valign: 'top', wrap: true },
      }),
      badgeState,
    ],
    { id: 'sm-badge', name: '结业徽章面板', x: 1220, y: 530, width: 580, height: 232 },
  );

  const spark = effectNode('sm-spark', '徽章点亮星光特效', 'sparkles', [C.amber, C.amberBright, C.cream, C.mint], 40);
  const confetti = effectNode('sm-confetti', '结课庆祝彩带特效', 'confetti', [C.amber, C.amberBright, C.mint, C.cream, C.copper], 64);

  const celebrateBtn = actionBtn({
    id: 'sm-celebrate',
    name: '点亮结业徽章按钮',
    label: '点亮结业徽章',
    x: 120,
    y: 786,
    width: 310,
    height: 62,
    icon: 'sparkles',
    tone: 'amber',
    fontSize: 22,
    paddingX: 20,
  });
  interact(celebrateBtn, 'click', [
    act.setVar('ev_summary_badge', 'on'),
    act.show('sm-spark', 'none'),
    act.show('sm-confetti', 'none'),
    act.audio(AUDIO.success, false),
  ]);

  const restartBtn = actionBtn({
    id: 'sm-restart',
    name: '再调研一次按钮',
    label: '再调研一次',
    x: 456,
    y: 786,
    width: 236,
    height: 62,
    icon: 'refresh',
    tone: 'ghostDark',
    fontSize: 20,
    paddingX: 18,
  });
  interact(restartBtn, 'click', [act.restart()]);

  const homeBtn = actionBtn({
    id: 'sm-home',
    name: '回到封面按钮',
    label: '回到封面',
    x: 716,
    y: 786,
    width: 210,
    height: 62,
    icon: 'home',
    tone: 'ghostDark',
    fontSize: 20,
    paddingX: 16,
  });
  interact(homeBtn, 'click', [act.goto('ev-cover')]);

  const fullBtn = actionBtn({
    id: 'sm-full',
    name: '结课页全屏按钮',
    label: '全屏展示',
    x: 950,
    y: 786,
    width: 190,
    height: 62,
    icon: 'monitor',
    tone: 'ghostDark',
    fontSize: 20,
    paddingX: 16,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const signoff = t({
    id: 'sm-signoff',
    name: '结课页课堂建议',
    x: 1180,
    y: 798,
    width: 620,
    height: 42,
    text: '课堂建议：点亮徽章后，用「回到封面」做一次 60 秒电梯复盘。',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false },
  });

  const disclaimer = t({
    id: 'sm-note',
    name: '教学示例免责声明',
    x: 120,
    y: 866,
    width: 1680,
    height: 34,
    text: '免责声明：本课件城市“青岚市”及全部市场数据均为教学示例，不构成任何投资或商业决策建议。',
    style: { fontSize: 15, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });

  const num = pageNum('sm-num', 30, C.onDarkSoft);
  const footer = footerText('sm-footer', C.onDarkMuted);

  add(
    p,
    halo,
    ring,
    star,
    kicker,
    title,
    sub,
    ...takeawayCards,
    actionPanel,
    badgePanel,
    celebrateBtn,
    restartBtn,
    homeBtn,
    fullBtn,
    signoff,
    disclaimer,
    spark,
    confetti,
    num,
    footer,
  );

  enter(halo, 'fadeIn', 0, 600);
  enter(ring, 'fadeIn', 0, 600);
  enter(kicker, 'fadeIn', 0, 400);
  enter(num, 'fadeIn', 0, 360);
  enter(title, 'riseIn', 60, 620);
  enter(sub, 'fadeIn', 140, 480);
  enter(star, 'zoomIn', 160, 520);
  takeawayCards.forEach((card, index) => enter(card, 'riseIn', 160 + index * 40, 520));
  enter(actionPanel, 'slideInLeft', 300, 540);
  enter(badgePanel, 'slideInRight', 320, 540);
  enter(celebrateBtn, 'zoomIn', 420, 460);
  enter(restartBtn, 'fadeIn', 450, 420);
  enter(homeBtn, 'fadeIn', 480, 420);
  enter(fullBtn, 'fadeIn', 510, 420);
  enter(signoff, 'fadeIn', 540, 420);
  enter(disclaimer, 'fadeIn', 580, 420);
  enter(footer, 'fadeIn', 640, 420);

  // 装饰循环（≤3）
  loopAnim(ring, 'pulseLoop', 900);
  loopAnim(star, 'sway', 1000, 3200);
  loopAnim(badgeIcon, 'float', 950, 2800);

  richNotes(p, {
    minutes: 2,
    script:
      '最后，把六章内容收束成四个收获和一份 7 天行动清单。收获一，研究设计：先问对问题，用分层抽样、知情同意和清洗复核，让每个结论都有依据。收获二，市场判断：用 TAM、SAM、SOM 和热力图看规模，记住“先密度，后效率，最后生态”。收获三，用户洞察：四类人群——通勤刚需族 38%、运营车司机 24%、社区慢充族 22%、长途补能客 16%；三个关键时刻——出发前要实时可用，到场要确定体验，支付要透明账单。收获四，商业落地：单站月毛利 21,700 元、毛利率 28.5%、安全边际 58%，三个利润杠杆把 9,700 元推到 21,700 元，但合规永远是底线。左下是结课后 7 天行动：D1 写一页纸研究问题与 3 个假设；D3 完成 30 份预调研并跑通数据清洗；D7 产出 1 页决策备忘录并锁定首批试点站点。右下请同学点击「点亮结业徽章」，触发星光与彩带，带走“充电市场调研员”徽章；也可以点「再调研一次」重新开始整课，或「回到封面」做一次 60 秒复盘。',
    goal: '回顾六章方法与关键数字，形成可迁移的调研方法论和结课后 7 天行动清单，完成结业仪式。',
    points: [
      '四大收获：研究设计（先问对问题）、市场判断（规模 + 先密度后效率）、用户洞察（四类人群三个时刻）、商业落地（单站 21,700 元、安全边际 58%、合规先行）。',
      '7 天行动：D1 一页纸研究问题 + 3 个假设；D3 完成 30 份预调研与数据清洗；D7 产出 1 页决策备忘录与试点名单。',
      '点击「点亮结业徽章」会点亮“充电市场调研员”徽章并触发星光与彩带。',
      '页面提供「再调研一次」「回到封面」「全屏展示」三个出口；本页为最后一页，结束时会自动淡出并触发结课统计。',
    ],
    question: '如果用 60 秒向主管汇报这次调研，你会说哪三句话？',
    answer: '参考电梯稿：① 青岚充电市场 2027 年规模约 18.6 亿元，但核心区高峰拥挤、近郊利用率低，供给错配明显；② 用户最痛的是“实时可用、确定体验、透明账单”，四类人群中通勤与运营车司机最刚需；③ 建议先拿高铁枢纽 B 点做超充旗舰，同步用社区慢充补网络，并按 21,700 元月毛利模型和三杠杆推进，90 天后用利用率与回本进度复盘。',
    operation: '点击「点亮结业徽章」触发星光与彩带并更新徽章状态；点击「再调研一次」重新开始整课，点击「回到封面」返回第 01 页，点击「全屏展示」切换全屏；本页为最后一页，结束后自动淡出并进入结课统计。',
    transition: '课程到此结束：祝你把今天的方法带回真实市场，用数据做判断，用行动拿结果。',
    board: '研究设计 → 市场判断 → 用户洞察 → 商业落地；7 天行动：D1 一页纸 / D3 30 份预调研 / D7 决策备忘录。',
  });
  return p;
}

// ================================================================ 章节规格
const CHAPTER_TWO: ChapterSpec = {
  pageId: 'ev-ch2',
  name: '第 02 章 · 市场大盘',
  prefix: 'ch2',
  no: 2,
  n: 8,
  kicker: 'CHAPTER 02 / 06 · 市场大盘',
  title: '市场大盘',
  subtitle: '规模、增速、区域与价格带',
  lead: '这一章用四站看清市场大盘：先算 TAM / SAM / SOM，再看区域热力，接着用增长打地鼠验证测算，最后做价格敏感度模拟。',
  accent: C.amber,
  icon: 'chartBar',
  routes: [
    { label: '市场规模与测算', pageId: 'ev-market', icon: 'chartBar' },
    { label: '区域热力地图', pageId: 'ev-heat', icon: 'globe' },
    { label: '互动闯关 01 · 增长打地鼠', pageId: 'ev-mole', icon: 'zap' },
    { label: '价格敏感度模拟', pageId: 'ev-price', icon: 'tag' },
  ],
  nextId: 'ev-market',
  nextLabel: '进入市场测算',
};

const CHAPTER_THREE: ChapterSpec = {
  pageId: 'ev-ch3',
  name: '第 03 章 · 用户洞察',
  prefix: 'ch3',
  no: 3,
  n: 13,
  kicker: 'CHAPTER 03 / 06 · 用户洞察',
  title: '用户洞察',
  subtitle: '画像、痛点与决策旅程',
  lead: '这一章走进车主：四类人群画像、痛点翻牌配对、用户决策旅程与限时抢答，理解“用户为什么选你”。',
  accent: C.mint,
  icon: 'users',
  routes: [
    { label: '用户画像与分群', pageId: 'ev-persona', icon: 'users' },
    { label: '互动闯关 02 · 痛点翻牌配对', pageId: 'ev-memory', icon: 'layers' },
    { label: '用户决策旅程', pageId: 'ev-journey', icon: 'flag' },
    { label: '限时抢答 01 · 读图决策', pageId: 'ev-quiz', icon: 'clock' },
  ],
  nextId: 'ev-persona',
  nextLabel: '进入用户画像',
};

const CHAPTER_FOUR: ChapterSpec = {
  pageId: 'ev-ch4',
  name: '第 04 章 · 竞争格局',
  prefix: 'ch4',
  no: 4,
  n: 18,
  kicker: 'CHAPTER 04 / 06 · 竞争格局',
  title: '竞争格局',
  subtitle: '运营商图谱与运营效率',
  lead: '这一章看对手与效率：四类玩家竞争雷达、归类配对、单桩效率代码看板与选址热力勘测，找到自己的位置。',
  accent: C.copper,
  icon: 'target',
  routes: [
    { label: '四类玩家竞争雷达', pageId: 'ev-compete', icon: 'target' },
    { label: '互动闯关 03 · 归类配对', pageId: 'ev-classify', icon: 'link' },
    { label: '单桩效率代码看板', pageId: 'ev-ops', icon: 'monitor' },
    { label: '互动闯关 04 · 选址勘测', pageId: 'ev-site', icon: 'globe' },
  ],
  nextId: 'ev-compete',
  nextLabel: '进入竞争格局',
};

const CHAPTER_FIVE: ChapterSpec = {
  pageId: 'ev-ch5',
  name: '第 05 章 · 商业模式',
  prefix: 'ch5',
  no: 5,
  n: 23,
  kicker: 'CHAPTER 05 / 06 · 商业模式',
  title: '商业模式',
  subtitle: '单站经济、成本与盈利',
  lead: '这一章算清单站经济：月度账本、三个盈利杠杆与质量合规底线，回答“这门生意能不能持续赚钱”。',
  accent: C.sky,
  icon: 'briefcase',
  routes: [
    { label: '单站月度账本', pageId: 'ev-unit', icon: 'chartBar' },
    { label: '互动闯关 05 · 盈利解锁', pageId: 'ev-unlock', icon: 'key' },
    { label: '质量与合规底线', pageId: 'ev-quality', icon: 'shield' },
  ],
  nextId: 'ev-unit',
  nextLabel: '进入单站账本',
};

const CHAPTER_SIX: ChapterSpec = {
  pageId: 'ev-ch6',
  name: '第 06 章 · 策略落地',
  prefix: 'ch6',
  no: 6,
  n: 27,
  kicker: 'CHAPTER 06 / 06 · 策略落地',
  title: '策略落地',
  subtitle: '情景、投票与结课汇报',
  lead: '最后一章把调研变成策略：三种外部情景的应对、团队投票达成共识，再用结课汇报形成 7 天行动清单。',
  accent: C.amberBright,
  icon: 'rocket',
  routes: [
    { label: '情景决策沙盘', pageId: 'ev-scenario', icon: 'layers' },
    { label: '决策投票与共识', pageId: 'ev-vote', icon: 'thumbsUp' },
    { label: '结课汇报与行动清单', pageId: 'ev-summary', icon: 'flag' },
  ],
  nextId: 'ev-scenario',
  nextLabel: '进入情景决策',
};

// ================================================================ 模板工厂
/**
 * 创建内置模板「新能源汽车充电服务市场调研」（30 页 · 6 章 · 约 60 分钟）。
 * 以虚构城市“青岚市”为教学示例，完整走完研究设计 → 市场测算 → 用户洞察 → 竞争格局 → 商业模式 → 策略落地。
 */
export function createEvChargingResearchTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildChapterOnePage(),
    buildBackgroundPage(),
    buildGoalsPage(),
    buildMethodPage(),
    buildFieldworkPage(),
    buildChainPage(),
    buildChapterPage(CHAPTER_TWO),
    buildMarketPage(),
    buildHeatmapPage(),
    buildMoleGamePage(),
    buildPricePage(),
    buildChapterPage(CHAPTER_THREE),
    buildPersonaPage(),
    buildMemoryGamePage(),
    buildJourneyPage(),
    buildQuickQuizPage(),
    buildChapterPage(CHAPTER_FOUR),
    buildCompetePage(),
    buildClassifyPage(),
    buildOpsPage(),
    buildSiteGamePage(),
    buildChapterPage(CHAPTER_FIVE),
    buildUnitPage(),
    buildUnlockPage(),
    buildQualityPage(),
    buildChapterPage(CHAPTER_SIX),
    buildScenarioPage(),
    buildVotePage(),
    buildSummaryPage(),
  ];

  const variables = vars(
    ['ev_sound', 'off'],
    ['ev_step', '0'],
    ['ev_q_method', ''],
    ['ev_mole_hits', '0'],
    ['ev_mole_done', 'idle'],
    ['ev_price_sens', '0.5'],
    ['ev_price_tier', '待测算'],
    ['ev_mem_first', ''],
    ['ev_mem_first_card', ''],
    ['ev_mem_phase', 'idle'],
    ['ev_mem_matched', '0'],
    ['ev_journey', '0'],
    ['ev_journey_role', ''],
    ['ev_q_quick', ''],
    ['ev_match_comp', ''],
    ['ev_site_pick', ''],
    ['ev_site_result', ''],
    ['ev_q_unit', ''],
    ['ev_lever_util', '0'],
    ['ev_lever_cost', '0'],
    ['ev_lever_value', '0'],
    ['ev_unlock_count', '0'],
    ['ev_unlock_done', 'idle'],
    ['ev_q_sort', ''],
    ['ev_scenario', 'subsidy'],
    ['ev_q_scenario', ''],
    ['ev_vote_a', '0'],
    ['ev_vote_b', '0'],
    ['ev_vote_c', '0'],
    ['ev_vote_total', '0'],
    ['ev_vote_done', 'idle'],
    ['ev_summary_badge', 'off'],
  );

  const project = makeProject({
    name: '新能源汽车充电服务市场调研',
    description:
      '以虚构城市“青岚市”为教学示例的交互式市场调研课件：30 页、6 章、8 个互动关卡与 6 道计分题，覆盖研究设计、市场测算、用户洞察、竞争格局、单站经济与策略落地；全部市场数据均为教学示例，不构成真实商业建议。',
    templateId: 'ev-charging-research',
    pages,
    variables,
    assets: buildAssets(),
  });

  return applyTemplateGameFeel(project, {
    theme: 'calm',
    findPages: ['ev-heat'],
    badges: [
      badge('ev-badge-first', '调研新星', '连续 2 题首次作答正确', 'star', { kind: 'firstTryStreak', count: 2 }),
      badge('ev-badge-acc', '样本质检员', '4 题以上首答正确率达到 80%', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 4 }),
      badge('ev-badge-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('ev-badge-nohint', '独立研究员', '4 题无提示全部答对', 'layers', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('ev-badge-retry', '复盘能手', '答错后重试答对至少 1 题', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('ev-badge-score', '数据洞察官', '累计表现分达到 400 分', 'chartLine', { kind: 'scoreAtLeast', points: 400 }),
      badge('ev-badge-level', '商业分析员', '经验等级达到 Lv.2', 'graduationCap', { kind: 'levelAtLeast', level: 2 }),
      badge('ev-badge-cert', '结业调研员', '完成全部 6 道必答计分题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-ev-1', '调研启程', 'ev-ch1'),
      pathNode('lp-ev-2', '市场大盘', 'ev-market'),
      pathNode('lp-ev-3', '用户洞察', 'ev-persona'),
      pathNode('lp-ev-4', '竞争格局', 'ev-compete'),
      pathNode('lp-ev-5', '单站模型', 'ev-unit'),
      pathNode('lp-ev-6', '策略落地', 'ev-scenario'),
      pathNode('lp-ev-7', '结案汇报', 'ev-summary'),
    ],
    chapters: {
      'ev-ch1': { index: '01', total: '06', title: '调研启程', subtitle: '研究问题、方法与执行路线' },
      'ev-ch2': { index: '02', total: '06', title: '市场大盘', subtitle: '规模、增速、区域与价格带' },
      'ev-ch3': { index: '03', total: '06', title: '用户洞察', subtitle: '画像、痛点与决策旅程' },
      'ev-ch4': { index: '04', total: '06', title: '竞争格局', subtitle: '运营商图谱与运营效率' },
      'ev-ch5': { index: '05', total: '06', title: '商业模式', subtitle: '单站经济、成本与盈利' },
      'ev-ch6': { index: '06', total: '06', title: '策略落地', subtitle: '情景、投票与结课汇报' },
    },
    transitions: {
      'ev-bg': 'slideUp',
      'ev-goals': 'slideLeft',
      'ev-method': 'wipe',
      'ev-field': 'slideRight',
      'ev-chain': 'blinds',
      'ev-market': 'zoom',
      'ev-heat': 'circle',
      'ev-mole': 'flip',
      'ev-price': 'cube',
      'ev-persona': 'slideDown',
      'ev-memory': 'push',
      'ev-journey': 'slideLeft',
      'ev-quiz': 'zoom',
      'ev-compete': 'flip',
      'ev-classify': 'blinds',
      'ev-ops': 'slideUp',
      'ev-site': 'wipe',
      'ev-unit': 'slideLeft',
      'ev-unlock': 'cube',
      'ev-quality': 'push',
      'ev-scenario': 'slideRight',
      'ev-vote': 'circle',
    },
    goalCard: {
      title: '目标：完成一份充电服务市场调研',
      points: ['说清调研问题与抽样逻辑', '读懂规模、价格与竞争数据', '给出单站盈利与落地策略'],
      minutes: 60,
      rewardPreview: '结业徽章「充电市场调研员」+ 调研成果海报',
    },
    hook: {
      text: '充电桩越建越多，为什么车主还喊“充电难”？',
      x: 120,
      y: 900,
      width: 860,
      height: 58,
      fill: C.amber,
      color: '#122B25',
    },
    hints: {
      'm-quiz': [
        '圈出限定：比较两类区域，并控制车型与收入。',
        '便利抽样、单一群体和内部转发，能代表总体结构吗？',
        '先分层，再在层内分配名额并随机邀请。',
      ],
      'qz-quiz': [
        '先分清：核心区 72% 是高峰；近郊 14% 是高峰、全天仅 11.7%。',
        '核心区租金是近郊 2.6 倍、竞品 7 家，继续加密的回报一定高吗？',
        '更稳的动作是“近郊小规模试点”+“分时价格引导”。',
      ],
      'cl-match': [
        '看每类玩家最不可替代的资源：电网、车主生态、机制还是车位？',
        '“车企补能品牌”的优势在车主体验，不在网络密度。',
        '物业平台擅长社区入口与租金议价，运营却依赖合作。',
      ],
      'un-fill': [
        '第一空：60,000 度 × 0.5 元/度，单位是元。',
        '第二空：月度固定成本 12,500 元 ÷ 每度 0.5 元贡献。',
        '两空答案分别为 30,000 和 25,000，检查位数与单位。',
      ],
      'ql-sort': [
        '正式采集前先确定什么？没有目的就定不了抽样与提纲。',
        '知情同意与预调研在采集前，匿名化归档在分析复核后。',
        '顺序：明确目的 → 抽样提纲 → 知情同意与预调研 → 清洗复核 → 匿名化归档。',
      ],
      'sc-quiz': [
        '题干关键信号是峰谷价差扩大，机会在“时间”维度。',
        '降价打价格战会压缩服务费毛利，是优先动作吗？',
        '正确动作同时包含储能配置与分时价格引导。',
      ],
    },
  });
}








