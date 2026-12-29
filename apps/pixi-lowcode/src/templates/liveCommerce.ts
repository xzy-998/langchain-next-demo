/**
 * 内置模板：直播带货运营实战：从话术到复盘
 * 职场电商运营培训模板：深莓紫（#3B0D2A）与玫粉（#FF4D8D）的「直播间作战室」视觉，
 * 暗场章节页搭配浅粉纸色内容页，玫粉、暖金、薄荷与紫罗兰作为点缀。
 *
 * 页面结构（共 30 页 · 约 60 分钟，1920×1080，示例数据仅用于教学演示）：
 * 01 封面 — 直播间舞台主视觉、任务要点、开始实战 / 全屏 / 提示音；
 * 02 第 01 章 · 开播之前 — 学习目标、六章路线与全课进度；
 * 03 直播电商全景 — 人 × 货 × 场三张卡片、三岗位标签页与 GMV 乘法拆解；
 * 04 直播 8 步流程 — 可点击步骤条、阶段标签页与两张翻转卡；
 * 05 第 02 章 · 话术篇 — 章节任务、看点与路线；
 * 06 话术六步法 — 六步步骤条、话术速查表与两张翻转卡；
 * 07 直播间现场 — 现场 SVG 与 6 个热点 + 练习题（练习，不计分）；
 * 08 话术配对 — 5 组连线配对（计分）；
 * 09 过品讲解顺序 — 6 项拖拽排序（计分）；
 * 10 合规红线 — 四句口播逐句点检 + 合规填空（计分）；
 * 11 第 03 章 · 货盘篇 — 章节任务、看点与路线；
 * 12 货盘结构 — 成交构成环形图、四类货品表与 90 分钟排品节奏；
 * 13 排品配比实验室 — 三条滑块 + 条件分支配比检验；
 * 14 上链接！秒杀连点挑战 — 30 秒倒计时连点，抢空 10 件库存；
 * 15 打地鼠 · 目标拆单 — 算出还差几单，就敲几只地鼠；
 * 16 第 04 章 · 流量篇 — 章节任务、看点与路线；
 * 17 GMV 漏斗 — 横向条形图、转化率表与读图快问快答（计分）；
 * 18 千川投放模拟台 — 消耗 / ROI 双滑块 + 保本线条件分支；
 * 19 指标术语记忆翻牌 — 六张翻转卡片 + 口诀便签；
 * 20 限时流量寻宝 — 60 秒找出看板里的 3 条关键线索；
 * 21 第 05 章 · 复盘篇 — 章节任务、看点与路线；
 * 22 直播复盘看板 — GMV 折线图、五场数据表、健康度进度条与复盘结论；
 * 23 复盘五步法 — 五步步骤条、复盘三问标签页与两张翻转卡；
 * 24 代码教学 — 6 行 JS 算 GMV 与 GPM（读代码预测输出，计分）；
 * 25 复盘报告填空 — GPM / 客单价两空（计分）+ 一页复盘模板表与翻转卡；
 * 26 第 06 章 · 实战篇 — 章节任务、看点与路线；
 * 27 情景决策 — 在线掉一半、突然爆单两个情景分支决策；
 * 28 粉丝互动投票 — 三款选品实时计票 + 投票结果翻转卡；
 * 29 全链路通关 — 两道运营快问（计分）+ 通关徽章；
 * 30 课程小结 — 四张要点卡、行动清单点检、点赞与回到封面 / 重新开始。
 *
 * 内嵌素材：2 张原创 SVG（直播间舞台主视觉、直播间现场示意）+ 4 段 WAV 提示音。
 */

import { SERIF_FONT } from '@/shared/palette';
import type { Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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
/** 直播作战室配色：深莓紫主色 + 玫粉辅色 + 暖金 / 薄荷 / 紫罗兰点缀 */
const C = {
  plum: '#3B0D2A',
  plumDeep: '#2A071E',
  plumSoft: '#4A1135',
  plumLine: '#742B57',
  plumLight: '#7A2A5A',
  pink: '#FF4D8D',
  pinkDeep: '#D92B6B',
  pinkSoft: '#FF8FB5',
  pinkPale: '#FFE4EE',
  pinkLine: '#FFC2D8',
  gold: '#FFC24B',
  goldDeep: '#B47A10',
  goldInk: '#5C3B05',
  goldPale: '#FFF3D6',
  violet: '#7C5CFF',
  violetPale: '#EDE8FF',
  mint: '#16B99A',
  mintDeep: '#0C7D67',
  mintPale: '#DFF7F1',
  red: '#E23D5B',
  redPale: '#FFE6EB',
  sky: '#3E9BFF',
  bg: '#FBF2F6',
  bg2: '#F2E2EA',
  card: '#FFFFFF',
  ink: '#2B0A1E',
  body: '#5B3A4B',
  muted: '#8A6477',
  rule: '#EAD3DE',
  track: '#F0DDE6',
  onDark: '#FFF4F9',
  onDarkSoft: '#F3C9DC',
  onDarkMuted: '#C79AB0',
  darkCard: '#4A1135',
  darkCard2: '#371027',
  darkLine: '#742B57',
  codeBg: '#260A1C',
} as const;

const SHADOW = { enabled: true, color: '#3B0D2A', blur: 30, offsetX: 0, offsetY: 12, opacity: 0.12 };
const SOFT_SHADOW = { enabled: true, color: '#3B0D2A', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.09 };
const DARK_SHADOW = { enabled: true, color: '#12030C', blur: 32, offsetX: 0, offsetY: 14, opacity: 0.45 };
const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

/** 两位页码数字 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 每页右上角页码角标 `NN / 30` */
function pageNum(id: string, n: number, dark = false): TextNode {
  return t({
    id,
    name: `页码 ${pad2(n)} / 30`,
    x: 1620,
    y: 96,
    width: 180,
    height: 36,
    text: `${pad2(n)} / 30`,
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页栏目眉标（左上角） */
function kicker(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `栏目眉标 · ${text}`,
    x: 120,
    y: 62,
    width: 1300,
    height: 32,
    text,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? C.pinkSoft : C.pinkDeep,
      letterSpacing: 4,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页主标题 */
function pageTitle(id: string, text: string, dark = false, fontSize = 50): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 98,
    width: 1420,
    height: 72,
    text,
    style: {
      fontSize,
      fontWeight: 800,
      color: dark ? C.onDark : C.ink,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
}

/** 内容页导语 / 副标题 */
function pageSub(id: string, text: string, dark = false, width = 1560): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 120,
    y: 176,
    width,
    height: 36,
    text,
    style: {
      fontSize: 22,
      fontWeight: 500,
      color: dark ? C.onDarkSoft : C.body,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.4,
    },
  });
}

/** 统一页脚：课程名 + 总页数与总课时声明 */
function pageFooter(id: string, dark = false): TextNode {
  return t({
    id,
    name: '页脚 · 课程名与课时',
    x: 380,
    y: 1006,
    width: 1160,
    height: 26,
    text: '直播带货运营实战 · 从话术到复盘　｜　共 30 页 · 约 60 分钟',
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'center',
      valign: 'middle',
      letterSpacing: 1,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

type BtnTone = 'primary' | 'pink' | 'gold' | 'ghost' | 'darkGhost' | 'mint';
type BtnHover = 'none' | 'lift' | 'scale' | 'glow';

interface PillBtnInput {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  tone?: BtnTone;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fontSize?: number;
  name?: string;
  hoverEffect?: BtnHover;
}

/** 统一胶囊按钮（按语义选取配色） */
function pillBtn(input: PillBtnInput): ButtonNode {
  const height = input.height ?? 60;
  const tones: Record<BtnTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
    primary: { background: C.plum, hoverBackground: '#5A1640', textColor: C.onDark, borderColor: C.plum, borderWidth: 0 },
    pink: { background: C.pink, hoverBackground: '#FF6B9F', textColor: C.ink, borderColor: C.pink, borderWidth: 0 },
    gold: { background: C.gold, hoverBackground: '#FFD46B', textColor: C.ink, borderColor: C.gold, borderWidth: 0 },
    ghost: { background: C.card, hoverBackground: C.pinkPale, textColor: C.plum, borderColor: C.pinkLine, borderWidth: 2 },
    darkGhost: { background: C.darkCard, hoverBackground: '#5C1A43', textColor: C.onDark, borderColor: C.darkLine, borderWidth: 2 },
    mint: { background: C.mint, hoverBackground: '#26CBAE', textColor: '#053A30', borderColor: C.mint, borderWidth: 0 },
  };
  return btn({
    id: input.id,
    name: input.name ?? `${input.label}按钮`,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...tones[input.tone ?? 'primary'],
      fontSize: input.fontSize ?? 22,
      fontWeight: 700,
      radius: Math.round(height / 2),
      paddingX: 22,
    },
  });
}

/** 为按钮追加自动触发的点击弹性反馈 */
function withPop(node: SceneNode, duration = 420): void {
  animate(node, 'pop', { trigger: 'click', duration });
}

interface NavOptions {
  nextLabel?: string;
  nextId?: string;
  hint: string;
  dark?: boolean;
  nextWidth?: number;
}

/** 内容页底部导航：上一页 + 下一页（可指定跳转页）+ 中间操作提示 */
function navBar(prefix: string, options: NavOptions): { prev: ButtonNode; next: ButtonNode; hint: TextNode } {
  const dark = options.dark ?? false;
  const prev = pillBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: 120,
    y: 936,
    width: 150,
    height: 52,
    tone: dark ? 'darkGhost' : 'ghost',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 20,
  });
  interact(prev, 'click', [act.prev()]);
  withPop(prev);

  const nextWidth = options.nextWidth ?? 320;
  const next = pillBtn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    label: options.nextLabel ?? '下一页',
    x: 1800 - nextWidth,
    y: 928,
    width: nextWidth,
    height: 64,
    tone: 'pink',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 23,
  });
  interact(next, 'click', [options.nextId ? act.goto(options.nextId) : act.next()]);
  withPop(next);

  const hint = t({
    id: `${prefix}-hint`,
    name: '操作提示',
    x: 300,
    y: 946,
    width: 1080,
    height: 32,
    text: options.hint,
    style: {
      fontSize: 18,
      fontWeight: 500,
      color: dark ? C.onDarkMuted : C.muted,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  return { prev, next, hint };
}

/** 带底色胶囊的文字节点（比「形状 + 文字」更省节点） */
interface PillTextInput {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  bg: string;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  align?: 'left' | 'center' | 'right';
  name?: string;
}

function pillText(input: PillTextInput): TextNode {
  return t({
    id: input.id,
    name: input.name ?? `胶囊 · ${input.text}`,
    x: input.x,
    y: input.y,
    width: input.width,
    height: input.height,
    text: input.text,
    radius: Math.round(input.height / 2),
    padding: 0,
    background: { type: 'solid', color: input.bg, opacity: 1 },
    style: {
      fontSize: input.fontSize ?? 20,
      fontWeight: input.fontWeight ?? 700,
      color: input.color ?? C.ink,
      align: input.align ?? 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

interface BannerInput {
  id: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  bg: string;
  border?: string;
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  text: string;
  textColor?: string;
  fontSize?: number;
  visible?: boolean;
}

/** 图标 + 文案提示横幅（初始隐藏，可由交互显示） */
function bannerCard(input: BannerInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      id: `${input.id}-bg`,
      name: `${input.name ?? '提示横幅'}底板`,
      x: 0,
      y: 0,
      width: input.width,
      height: input.height,
      radius: 20,
      fill: { type: 'solid', color: input.bg, opacity: 1 },
      stroke: { color: input.border ?? input.bg, width: input.border ? 2 : 0, opacity: 1 },
      shadow: SOFT_SHADOW,
    }),
    ...(input.icon
      ? [
          icon({
            id: `${input.id}-icon`,
            name: `${input.name ?? '提示横幅'}图标`,
            x: 18,
            y: Math.round((input.height - 42) / 2),
            width: 42,
            height: 42,
            icon: input.icon,
            color: input.iconColor ?? input.textColor ?? C.ink,
            strokeWidth: 2.2,
            background: { type: 'solid', color: input.iconBg ?? '#FFFFFF', opacity: 0.82 },
            radius: 12,
          }),
        ]
      : []),
    t({
      id: `${input.id}-text`,
      name: `${input.name ?? '提示横幅'}文字`,
      x: input.icon ? 74 : 22,
      y: 0,
      width: input.width - (input.icon ? 92 : 44),
      height: input.height,
      text: input.text,
      style: {
        fontSize: input.fontSize ?? 20,
        fontWeight: 600,
        color: input.textColor ?? C.ink,
        valign: 'middle',
        lineHeight: 1.45,
        wrap: true,
      },
    }),
  ];
  const node = group(children, {
    id: input.id,
    name: input.name ?? '提示横幅（初始隐藏）',
    x: input.x,
    y: input.y,
    width: input.width,
    height: input.height,
  });
  if (input.visible === false) node.visible = false;
  return node;
}

/** 页面级快捷键：F 切换全屏 */
function addFullscreenKey(pageRef: Page): void {
  interact(pageRef, 'keyDown', [act.fullscreen(false)], { key: 'f' });
}

/** 页面级快捷键：R 重播本页 */
function addResetKey(pageRef: Page): void {
  interact(pageRef, 'keyDown', [act.resetPage()], { key: 'r' });
}

/** 循环类装饰动画统一使用固定延迟，避免进入首屏拍 */
function loopAnim(node: SceneNode, presetId: string, delay: number, duration: number): void {
  animate(node, presetId, { startMode: 'delay', delay, duration });
}

// ---------------------------------------------------------------- 内嵌原创 SVG 素材

/** 封面主视觉：直播间舞台（手机画面、主播、商品卡、实时 GMV 与右下角货盘卡） */
const LIVE_STAGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="lsBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4A1135"/>
      <stop offset="1" stop-color="#24061A"/>
    </linearGradient>
    <linearGradient id="lsPhone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3B0D2A"/>
      <stop offset="1" stop-color="#1E0514"/>
    </linearGradient>
    <linearGradient id="lsBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FF4D8D" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#FF4D8D" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="lsGold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFC24B"/>
      <stop offset="1" stop-color="#FF9A3D"/>
    </linearGradient>
    <radialGradient id="lsGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FF4D8D" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#FF4D8D" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="2" y="2" width="796" height="596" rx="40" fill="url(#lsBg)" stroke="#FF4D8D" stroke-opacity="0.35" stroke-width="2"/>
  <polygon points="140,0 300,0 470,560 200,560" fill="url(#lsBeam)" opacity="0.5"/>
  <polygon points="660,0 500,0 330,560 600,560" fill="url(#lsBeam)" opacity="0.32"/>
  <circle cx="400" cy="300" r="240" fill="url(#lsGlow)"/>

  <!-- 左侧：实时 GMV 小卡 -->
  <rect x="30" y="120" width="186" height="132" rx="20" fill="#2A071E" stroke="#742B57" stroke-width="2"/>
  <text x="48" y="152" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" fill="#F3C9DC">实时 GMV</text>
  <text x="48" y="186" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="27" font-weight="800" fill="#FFC24B">¥31.2 万</text>
  <g fill="#FF4D8D">
    <rect x="48" y="214" width="16" height="22" rx="4" opacity="0.55"/>
    <rect x="72" y="206" width="16" height="30" rx="4" opacity="0.7"/>
    <rect x="96" y="198" width="16" height="38" rx="4" opacity="0.85"/>
    <rect x="120" y="190" width="16" height="46" rx="4"/>
    <rect x="144" y="180" width="16" height="56" rx="4"/>
  </g>
  <path d="M48 176 L78 162 L104 168 L132 146 L163 132" fill="none" stroke="#FFC24B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="163" cy="132" r="4" fill="#FFC24B"/>

  <!-- 左侧：观众评论气泡 -->
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700">
    <rect x="34" y="286" width="132" height="38" rx="19" fill="#FFE4EE"/>
    <text x="52" y="311" fill="#3B0D2A">已下单 +1</text>
    <rect x="52" y="340" width="112" height="38" rx="19" fill="#FFC2D8"/>
    <text x="70" y="365" fill="#3B0D2A">求链接！</text>
    <rect x="30" y="394" width="138" height="38" rx="19" fill="#FFF3D6"/>
    <text x="48" y="419" fill="#5C3B05">回购了，好用</text>
  </g>

  <!-- 中间：直播画面 -->
  <rect x="252" y="46" width="296" height="480" rx="36" fill="url(#lsPhone)" stroke="#FF8FB5" stroke-width="3"/>
  <rect x="274" y="66" width="76" height="28" rx="14" fill="#FF4D8D"/>
  <circle cx="290" cy="80" r="5" fill="#FFF4F9"/>
  <text x="302" y="86" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="800" fill="#2B0A1E">LIVE</text>
  <text x="526" y="86" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#F3C9DC">1,286 人在线</text>
  <line x1="282" y1="108" x2="518" y2="108" stroke="#742B57" stroke-width="1.5"/>

  <!-- 主播 -->
  <path d="M338 252 Q338 196 400 196 Q462 196 462 252 L462 330 Q462 356 436 356 L364 356 Q338 356 338 330 Z" fill="#FF4D8D"/>
  <circle cx="400" cy="182" r="38" fill="#F7C6A8"/>
  <path d="M362 174 Q366 136 400 134 Q436 134 440 174 Q426 158 400 158 Q374 158 362 174 Z" fill="#3B0D2A"/>
  <circle cx="386" cy="184" r="3.2" fill="#3B0D2A"/>
  <circle cx="414" cy="184" r="3.2" fill="#3B0D2A"/>
  <path d="M390 198 Q400 206 410 198" fill="none" stroke="#B85B4B" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="440" y="236" width="12" height="44" rx="6" fill="#FFE4EE"/>
  <circle cx="446" cy="232" r="9" fill="#FFC24B"/>
  <text x="400" y="292" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700" fill="#FFF4F9">主播 · 讲品中</text>

  <!-- 主播前方的商品与价格 -->
  <rect x="286" y="372" width="176" height="112" rx="18" fill="#2A071E" stroke="#742B57" stroke-width="2"/>
  <rect x="300" y="386" width="52" height="52" rx="12" fill="#FFE4EE"/>
  <rect x="314" y="396" width="24" height="32" rx="6" fill="#FF4D8D"/>
  <text x="364" y="408" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700" fill="#FFF4F9">轻氧保温杯</text>
  <text x="364" y="430" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#F3C9DC">500ml · 24h 保温</text>
  <rect x="300" y="450" width="74" height="24" rx="12" fill="#FFC24B"/>
  <text x="337" y="467" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="800" fill="#3B0D2A">¥99</text>
  <text x="384" y="467" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#C79AB0">原价 ¥129</text>
  <rect x="438" y="396" width="62" height="62" rx="16" fill="url(#lsGold)"/>
  <text x="469" y="422" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="800" fill="#3B0D2A">立省</text>
  <text x="469" y="444" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="17" font-weight="800" fill="#3B0D2A">30 元</text>

  <!-- 底部购物车 -->
  <rect x="274" y="494" width="252" height="34" rx="17" fill="#FF4D8D"/>
  <text x="400" y="517" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="800" fill="#2B0A1E">购物车 3 件 · 去结算</text>
  <circle cx="524" cy="480" r="14" fill="#FFC24B"/>
  <text x="524" y="485" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="800" fill="#3B0D2A">3</text>

  <!-- 右侧：货盘三卡 -->
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <rect x="584" y="96" width="186" height="96" rx="18" fill="#2A071E" stroke="#742B57" stroke-width="2"/>
    <rect x="598" y="112" width="8" height="64" rx="4" fill="#FFC24B"/>
    <text x="622" y="136" font-size="16" font-weight="800" fill="#FFF4F9">引流款</text>
    <text x="622" y="164" font-size="22" font-weight="800" fill="#FFC24B">¥19.9</text>
    <text x="742" y="164" font-size="12" fill="#C79AB0">拉停留</text>

    <rect x="584" y="208" width="186" height="96" rx="18" fill="#3B0D2A" stroke="#FF4D8D" stroke-width="2"/>
    <rect x="598" y="224" width="8" height="64" rx="4" fill="#FF4D8D"/>
    <text x="622" y="248" font-size="16" font-weight="800" fill="#FFF4F9">爆款</text>
    <text x="622" y="276" font-size="22" font-weight="800" fill="#FF8FB5">¥99</text>
    <text x="742" y="276" font-size="12" fill="#F3C9DC">打成交</text>

    <rect x="584" y="320" width="186" height="96" rx="18" fill="#2A071E" stroke="#742B57" stroke-width="2"/>
    <rect x="598" y="336" width="8" height="64" rx="4" fill="#7C5CFF"/>
    <text x="622" y="360" font-size="16" font-weight="800" fill="#FFF4F9">利润款</text>
    <text x="622" y="388" font-size="22" font-weight="800" fill="#B9A9FF">¥199</text>
    <text x="742" y="388" font-size="12" fill="#C79AB0">保毛利</text>
  </g>

  <!-- 右侧：实时信号 -->
  <rect x="584" y="438" width="186" height="66" rx="18" fill="#2A071E" stroke="#742B57" stroke-width="2"/>
  <circle cx="612" cy="471" r="7" fill="#16B99A"/>
  <text x="630" y="466" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700" fill="#FFF4F9">流量稳定</text>
  <text x="630" y="488" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#C79AB0">转化率 4.2%</text>

  <!-- 底部节奏 -->
  <text x="400" y="566" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="600" fill="#F3C9DC">开场留人 → 过品种草 → 逼单转化 → 下播复盘</text>

  <!-- 装饰星光 -->
  <g fill="#FFC24B">
    <circle cx="92" cy="86" r="4"/>
    <circle cx="236" cy="56" r="3" opacity="0.8"/>
    <circle cx="720" cy="62" r="4" opacity="0.9"/>
    <circle cx="556" cy="576" r="3" opacity="0.7"/>
  </g>
  <g fill="none" stroke="#FF8FB5" stroke-width="2" opacity="0.7">
    <path d="M700 34 l0 14 M693 41 l14 0"/>
    <path d="M230 92 l0 12 M224 98 l12 0"/>
  </g>
</svg>`;

/** 第 7 页现场示意：直播间 6 个关键位置（福利贴片、主光机位、主播、商品卡、评论流、购物车） */
const LIVE_ROOM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520" width="900" height="520">
  <defs>
    <linearGradient id="lrStage" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF9FB"/>
      <stop offset="1" stop-color="#F6E7EE"/>
    </linearGradient>
    <linearGradient id="lrDesk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F6D9E4"/>
      <stop offset="1" stop-color="#E8C2D2"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="896" height="516" rx="30" fill="url(#lrStage)" stroke="#EAD3DE" stroke-width="2"/>
  <path d="M2 32 Q2 2 32 2 L868 2 Q898 2 898 32 L898 60 L2 60 Z" fill="#3B0D2A"/>
  <text x="28" y="38" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="21" font-weight="800" fill="#FFF4F9">直播间现场 · 6 个关键位置</text>
  <text x="870" y="38" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" letter-spacing="2" fill="#C79AB0">LIVE ROOM</text>

  <!-- 主光与机位 -->
  <circle cx="378" cy="104" r="24" fill="#FFF3D6" stroke="#FFC24B" stroke-width="3"/>
  <circle cx="526" cy="104" r="24" fill="#FFF3D6" stroke="#FFC24B" stroke-width="3"/>
  <rect x="420" y="82" width="64" height="44" rx="12" fill="#3B0D2A"/>
  <circle cx="452" cy="104" r="13" fill="#FF4D8D"/>
  <circle cx="452" cy="104" r="5" fill="#FFF4F9"/>
  <g stroke="#FFC24B" stroke-width="2.4" stroke-linecap="round">
    <line x1="378" y1="72" x2="378" y2="62"/>
    <line x1="526" y1="72" x2="526" y2="62"/>
    <line x1="346" y1="104" x2="336" y2="104"/>
    <line x1="558" y1="104" x2="568" y2="104"/>
  </g>
  <text x="452" y="146" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#8A6477">主光 + 机位</text>

  <!-- 福利贴片 -->
  <rect x="30" y="78" width="232" height="72" rx="16" fill="#FFE4EE" stroke="#FF4D8D" stroke-width="2"/>
  <rect x="44" y="92" width="46" height="44" rx="12" fill="#FF4D8D"/>
  <text x="67" y="120" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="800" fill="#2B0A1E">福</text>
  <text x="102" y="108" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="17" font-weight="800" fill="#D92B6B">9.9 元福利款</text>
  <text x="102" y="132" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#8A6477">20:30 开抢 · 限量 50 份</text>

  <!-- 主播与桌面 -->
  <rect x="196" y="368" width="360" height="28" rx="14" fill="url(#lrDesk)"/>
  <rect x="214" y="396" width="18" height="80" rx="9" fill="#D9B3C5"/>
  <rect x="520" y="396" width="18" height="80" rx="9" fill="#D9B3C5"/>
  <circle cx="296" cy="204" r="36" fill="#F7C6A8"/>
  <path d="M258 196 Q262 156 296 154 Q332 154 336 196 Q320 178 296 178 Q270 178 258 196 Z" fill="#3B0D2A"/>
  <circle cx="282" cy="206" r="3.2" fill="#3B0D2A"/>
  <circle cx="310" cy="206" r="3.2" fill="#3B0D2A"/>
  <path d="M286 220 Q296 228 306 220" fill="none" stroke="#B85B4B" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M236 246 Q236 234 296 232 Q356 234 356 246 L356 368 L236 368 Z" fill="#FF4D8D"/>
  <path d="M356 262 Q392 252 398 224" fill="none" stroke="#FF4D8D" stroke-width="18" stroke-linecap="round"/>
  <rect x="346" y="262" width="13" height="42" rx="6.5" fill="#FFE4EE"/>
  <circle cx="352" cy="258" r="9" fill="#FFC24B"/>
  <text x="296" y="316" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700" fill="#FFF4F9">主播</text>
  <text x="296" y="338" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11.5" fill="#FFE4EE">讲品 · 控节奏</text>
  <rect x="380" y="330" width="84" height="38" rx="12" fill="#FFF3D6" stroke="#F0D49A" stroke-width="1.5"/>
  <text x="422" y="354" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#5C3B05">手持样品</text>

  <!-- 商品卡 -->
  <rect x="588" y="74" width="284" height="134" rx="18" fill="#FFFFFF" stroke="#EAD3DE" stroke-width="2"/>
  <rect x="604" y="90" width="76" height="76" rx="14" fill="#FFE4EE"/>
  <rect x="624" y="102" width="36" height="52" rx="9" fill="#FF4D8D"/>
  <text x="694" y="110" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="16" font-weight="800" fill="#2B0A1E">轻氧保温杯 500ml</text>
  <text x="694" y="138" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="19" font-weight="800" fill="#D92B6B">直播价 ¥99</text>
  <text x="752" y="138" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#8A6477">原价 ¥129</text>
  <rect x="694" y="154" width="88" height="28" rx="14" fill="#FFF3D6"/>
  <text x="738" y="173" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#5C3B05">已售 1,200 件</text>
  <line x1="604" y1="186" x2="856" y2="186" stroke="#F0DDE6" stroke-width="1.5"/>

  <!-- 评论流 -->
  <rect x="588" y="224" width="284" height="156" rx="18" fill="#FFFFFF" stroke="#EAD3DE" stroke-width="2"/>
  <text x="604" y="250" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#8A6477">评论区</text>
  <rect x="604" y="262" width="132" height="32" rx="16" fill="#FFE4EE"/>
  <text x="620" y="284" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#3B0D2A">多少钱？有券吗</text>
  <rect x="700" y="302" width="156" height="32" rx="16" fill="#FFC2D8"/>
  <text x="716" y="324" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#3B0D2A">有运费险吗？</text>
  <rect x="608" y="342" width="152" height="32" rx="16" fill="#FFE4EE"/>
  <text x="624" y="364" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#3B0D2A">刚下单了，等发货</text>

  <!-- 购物车 -->
  <rect x="588" y="396" width="284" height="96" rx="18" fill="#3B0D2A"/>
  <path d="M612 426 h10 l8 26 h30 l7 -18 h-36" fill="none" stroke="#FFC24B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="632" cy="460" r="4" fill="#FFC24B"/>
  <circle cx="652" cy="460" r="4" fill="#FFC24B"/>
  <text x="668" y="430" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#FFF4F9">购物车 3 件</text>
  <text x="668" y="452" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#C79AB0">待支付 ¥297</text>
  <rect x="756" y="426" width="104" height="38" rx="19" fill="#FF4D8D"/>
  <text x="808" y="451" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="800" fill="#2B0A1E">去结算</text>

  <!-- 中控台 -->
  <rect x="30" y="396" width="152" height="96" rx="18" fill="#FFFFFF" stroke="#EAD3DE" stroke-width="2"/>
  <text x="48" y="424" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="800" fill="#2B0A1E">中控台</text>
  <text x="48" y="448" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#8A6477">库存 200</text>
  <text x="48" y="468" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#8A6477">优惠券 · 置顶</text>

  <!-- 底部节奏条 -->
  <rect x="196" y="424" width="360" height="60" rx="16" fill="#FFF3D6" stroke="#FFD58A" stroke-width="2"/>
  <text x="376" y="450" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" font-weight="700" fill="#5C3B05">本场节奏：留人 3 分钟 → 过品 8 分钟</text>
  <text x="376" y="470" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#8A6477">→ 逼单 5 分钟 → 返场 2 分钟</text>
</svg>`;

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page('live30-cover', '开播倒计时', { type: 'gradient', color: C.plumDeep, color2: '#4A0F33', angle: 135 });

  // 光晕、圆环与漂浮星光（位于主视觉下层）
  const glow = shape('ellipse', {
    id: 'live30-cv-glow', name: '玫粉光晕', x: 1060, y: 40, width: 720, height: 720,
    fill: { type: 'solid', color: C.pink, opacity: 0.16 },
  });
  const ring = shape('ellipse', {
    id: 'live30-cv-ring', name: '舞台圆环', x: 1180, y: 90, width: 520, height: 520,
    fill: { type: 'none' },
    stroke: { color: C.pink, width: 2, opacity: 0.3 },
  });
  const decoStar = icon({
    id: 'live30-cv-star', name: '漂浮星光', x: 1810, y: 80, width: 66, height: 66,
    icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.85,
  });
  const hero = img({
    id: 'live30-cv-hero', name: '封面主视觉 · 直播间舞台', x: 1000, y: 150, width: 800, height: 600,
    assetId: 'live30-asset-stage', fit: 'contain', radius: 36, shadow: DARK_SHADOW,
    alt: '直播间舞台示意：主播讲解商品，画面显示实时 GMV、货盘三卡与购物车',
  });

  // 左侧标题区
  const k = t({
    id: 'live30-cv-kicker', name: '封面眉标', x: 120, y: 118, width: 800, height: 34,
    text: 'LIVE COMMERCE · 直播运营实战课',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkSoft, letterSpacing: 6, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const liveTag = pillText({
    id: 'live30-cv-live', text: '● LIVE　开播中', x: 120, y: 168, width: 214, height: 42,
    bg: C.pink, color: C.ink, fontSize: 20, name: 'LIVE 状态胶囊',
  });
  const title = t({
    id: 'live30-cv-title', name: '封面主标题', x: 120, y: 230, width: 850, height: 112,
    text: '直播带货运营实战',
    style: { fontFamily: SERIF_FONT, fontSize: 88, fontWeight: 900, color: C.onDark, lineHeight: 1.15, wrap: false },
  });
  const subtitle = t({
    id: 'live30-cv-subtitle', name: '封面副标题', x: 120, y: 350, width: 850, height: 78,
    text: '从话术到复盘',
    style: { fontFamily: SERIF_FONT, fontSize: 62, fontWeight: 800, color: C.pink, lineHeight: 1.15, wrap: false },
  });
  const rule = shape('rect', {
    id: 'live30-cv-rule', name: '标题引导线', x: 126, y: 446, width: 68, height: 6, radius: 3,
    fill: { type: 'solid', color: C.pink },
  });
  const desc = t({
    id: 'live30-cv-desc', name: '封面导语', x: 120, y: 474, width: 790, height: 98,
    text: '把一场直播拆成可复用的动作：六步话术、货盘排品、GMV 漏斗、投放测算与复盘闭环；8 个互动关卡，边学边练。',
    style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });
  const chip1 = pillText({ id: 'live30-cv-chip1', text: '6 大章节', x: 120, y: 598, width: 166, height: 48, bg: C.plumSoft, color: C.onDark, fontSize: 20 });
  const chip2 = pillText({ id: 'live30-cv-chip2', text: '8 个互动关卡', x: 300, y: 598, width: 208, height: 48, bg: C.plumSoft, color: C.pinkSoft, fontSize: 20 });
  const chip3 = pillText({ id: 'live30-cv-chip3', text: '共 30 页 · 约 60 分钟', x: 522, y: 598, width: 310, height: 48, bg: C.plumSoft, color: C.gold, fontSize: 20 });

  // 主操作按钮
  const startBtn = pillBtn({
    id: 'live30-cv-start', name: '开始实战按钮', label: '开始实战', x: 120, y: 706, width: 330, height: 76,
    tone: 'pink', icon: 'play', iconPosition: 'left', fontSize: 28,
  });
  interact(startBtn, 'click', [act.audio('live30-asset-chime', false), act.goto('live30-ch1')]);
  withPop(startBtn, 480);

  const fullBtn = pillBtn({
    id: 'live30-cv-full', name: '全屏演示按钮', label: '全屏演示', x: 474, y: 714, width: 212, height: 62,
    tone: 'darkGhost', icon: 'fit', iconPosition: 'left', fontSize: 21,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  withPop(fullBtn);

  const soundBtn = pillBtn({
    id: 'live30-cv-sound', name: '提示音按钮', label: '提示音', x: 702, y: 714, width: 184, height: 62,
    tone: 'darkGhost', icon: 'music', iconPosition: 'left', fontSize: 21,
  });
  interact(soundBtn, 'click', [act.audio('live30-asset-chime', false)]);
  withPop(soundBtn);

  const hint = t({
    id: 'live30-cv-hint', name: '封面操作提示', x: 120, y: 806, width: 800, height: 32,
    text: '点击「开始实战」进入第 2 页 · 按 F 键切换全屏 · 点击「提示音」试听反馈音',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('live30-cv-num', 1, true);
  const footer = pageFooter('live30-cv-footer', true);

  add(p, k, glow, ring, decoStar, hero, liveTag, title, subtitle, rule, desc, chip1, chip2, chip3, startBtn, fullBtn, soundBtn, hint, num, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(liveTag, 'zoomIn', { startMode: 'delay', delay: 100, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 150, duration: 620 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 250, duration: 600 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 340, duration: 520 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 380, duration: 500 });
  animate(chip1, 'riseIn', { startMode: 'delay', delay: 450, duration: 480 });
  animate(chip2, 'riseIn', { startMode: 'delay', delay: 490, duration: 480 });
  animate(chip3, 'riseIn', { startMode: 'delay', delay: 530, duration: 480 });
  animate(hero, 'riseIn', { startMode: 'delay', delay: 180, duration: 660 });
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 590, duration: 520 });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 650, duration: 480 });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 700, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  loopAnim(glow, 'breathe', 320, 5600);
  loopAnim(ring, 'pulseLoop', 440, 3200);
  loopAnim(decoStar, 'sway', 520, 6000);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '欢迎来到《直播带货运营实战：从话术到复盘》。先看右侧这张主视觉：一部手机、一位正在讲品的主播、三张货盘卡和实时跳动的 GMV——这就是我们接下来 60 分钟要拆解的直播间。本课共 30 页、约 60 分钟，分成六章：开播之前、话术篇、货盘篇、流量篇、复盘篇、实战篇，贯穿 8 个互动关卡和 8 道计分题。左侧一句话先记住：直播不是“喊出来的”，而是“设计出来的”。准备好后点击「开始实战」进入第 2 页，按 F 键可切换全屏，也可点击「提示音」试听课堂反馈音。',
    goal: '用一场直播的画面建立课程情境，告诉学员这门课要解决的问题：把话术、货盘、流量与复盘连成一套可复用的方法。',
    points: [
      '本课共 30 页、约 60 分钟，6 大章节：开播之前、话术、货盘、流量、复盘、实战。',
      '课程主线：六步话术 → 货盘排品 → GMV 漏斗与投放 → 复盘闭环 → 情景决策。',
      '学习方式：边听边点，8 个互动关卡与 8 道计分题贯穿全课，答对计分、完成必答题可解锁徽章。',
      '示例数据仅用于教学演示，真实直播请以自己账号后台数据为准。',
    ],
    question: '同样一场直播，为什么有人 3 分钟卖空、有人讲 30 分钟没人下单？',
    answer: '差别通常不在“嗓门”，而在结构：有没有在前 3 秒留住人、有没有把参数讲成场景、有没有给出现在下单的理由，以及货盘节奏是否配合流量峰谷。',
    operation: '点击「开始实战」跳转到第 2 页；点击「全屏演示」切换全屏；点击「提示音」播放提示音；按 F 键也可切换全屏。',
    transition: '先别急着开播，我们先把这 60 分钟要走的路看清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 章节过场页通用模板
interface ChapterHighlight {
  icon: string;
  title: string;
  desc: string;
}

interface ChapterSpec {
  pageId: string;
  pageName: string;
  num: number;
  index: string;
  kickerText: string;
  title: string;
  subtitle: string;
  desc: string;
  keywords: string;
  highlights: ChapterHighlight[];
  route: string[];
  pages: number;
  minutes: number;
  ctaLabel: string;
  ctaPageId: string;
  hotA: { label: string; tip: string };
  hotB: { label: string; tip: string };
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

/** 章节过场页：深莓紫底 + 大号章节序号 + 学习地图卡 + 三张看点卡 + 进度条 + 两个热点 + 进入按钮 */
function buildChapterPage(spec: ChapterSpec): Page {
  const p = page(spec.pageId, spec.pageName, { type: 'gradient', color: '#2E081F', color2: '#4C1137', angle: 140 });
  const pct = Math.round((spec.num / 6) * 100);
  const tone = [C.pink, C.gold, C.mint];
  const toneBg = ['#5E1F46', '#5A3A16', '#134A40'];

  const glow = shape('ellipse', {
    id: `${spec.pageId}-glow`, name: '玫粉光晕', x: 1180, y: 30, width: 680, height: 680,
    fill: { type: 'solid', color: C.pink, opacity: 0.12 },
  });
  const ring = shape('ellipse', {
    id: `${spec.pageId}-ring`, name: '装饰圆环', x: 1300, y: 110, width: 440, height: 440,
    fill: { type: 'none' },
    stroke: { color: C.pink, width: 2, opacity: 0.24 },
  });
  const deco = icon({
    id: `${spec.pageId}-deco`, name: '漂浮星光', x: 1624, y: 126, width: 58, height: 58,
    icon: 'sparkles', color: C.pinkSoft, strokeWidth: 1.6, opacity: 0.55,
  });

  const k = kicker(`${spec.pageId}-kicker`, spec.kickerText, true);
  const num = pageNum(`${spec.pageId}-num`, spec.num, true);
  const bigIndex = t({
    id: `${spec.pageId}-big`, name: `章节大序号 ${spec.index}`, x: 112, y: 168, width: 420, height: 232,
    text: spec.index, opacity: 0.42,
    style: { fontFamily: SERIF_FONT, fontSize: 200, fontWeight: 900, color: C.pink, lineHeight: 1.05, wrap: false },
  });
  const title = t({
    id: `${spec.pageId}-title`, name: '章节标题', x: 120, y: 386, width: 780, height: 116,
    text: spec.title,
    style: { fontFamily: SERIF_FONT, fontSize: 92, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.1, wrap: false },
  });
  const rule = shape('rect', {
    id: `${spec.pageId}-rule`, name: '标题引导线', x: 126, y: 520, width: 68, height: 6, radius: 3,
    fill: { type: 'solid', color: C.pink },
  });
  const subtitle = t({
    id: `${spec.pageId}-sub`, name: '章节副标题', x: 214, y: 496, width: 690, height: 54,
    text: spec.subtitle,
    style: { fontSize: 30, fontWeight: 700, color: C.pinkSoft, valign: 'middle', wrap: false, letterSpacing: 1, lineHeight: 1.3 },
  });
  const desc = t({
    id: `${spec.pageId}-desc`, name: '章节导语', x: 124, y: 570, width: 760, height: 116,
    text: spec.desc,
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.66, wrap: true },
  });
  const keywords = t({
    id: `${spec.pageId}-keywords`, name: '章节关键词', x: 124, y: 696, width: 760, height: 66,
    text: spec.keywords,
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.6, wrap: true },
  });

  // 右：学习地图卡（含路线胶囊）
  const routeChips = spec.route.map((label, i) =>
    pillText({
      id: `${spec.pageId}-route-${i + 1}`, text: label, x: 28 + (i % 3) * 202, y: 106 + Math.floor(i / 3) * 52,
      width: 190, height: 42, bg: C.plumLine, color: C.onDark, fontSize: 17, fontWeight: 600,
    }),
  );
  const mapCard = group(
    [
      shape('roundRect', {
        id: `${spec.pageId}-map-bg`, name: '学习地图卡底板', x: 0, y: 0, width: 860, height: 260, radius: 28,
        fill: { type: 'linear', color: '#53163D', color2: '#3B0D2A', angle: 150, opacity: 1 },
        stroke: { color: C.plumLine, width: 2 },
        shadow: DARK_SHADOW,
      }),
      icon({
        id: `${spec.pageId}-map-icon`, name: '学习地图图标', x: 28, y: 22, width: 54, height: 54, icon: 'flag',
        color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#5E1F46' }, radius: 16,
      }),
      t({
        id: `${spec.pageId}-map-title`, name: '学习地图标题', x: 98, y: 22, width: 460, height: 44, text: '本章学习地图',
        style: { fontSize: 27, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${spec.pageId}-map-meta`, name: '章节页数与课时', x: 98, y: 64, width: 520, height: 28,
        text: `本章 ${spec.pages} 页 · 约 ${spec.minutes} 分钟`,
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...routeChips,
      t({
        id: `${spec.pageId}-map-note`, name: '学习地图脚注', x: 28, y: 214, width: 620, height: 30,
        text: '学完本章即可点亮学习路径的对应节点，右上角可展开全课进度。',
        style: { fontSize: 15.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: `${spec.pageId}-map`, name: '本章学习地图卡', x: 940, y: 186, width: 860, height: 260 },
  );

  // 右：三张看点卡
  const highlightCards = spec.highlights.map((item, i) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.pageId}-hl${i + 1}-bg`, name: `看点 ${i + 1} 底板`, x: 0, y: 0, width: 264, height: 240, radius: 24,
          fill: { type: 'linear', color: '#4A1135', color2: '#371027', angle: 150, opacity: 1 },
          stroke: { color: C.plumLine, width: 1.8 },
          shadow: DARK_SHADOW,
        }),
        icon({
          id: `${spec.pageId}-hl${i + 1}-icon`, name: `看点 ${i + 1} 图标`, x: 22, y: 20, width: 46, height: 46, icon: item.icon,
          color: tone[i], strokeWidth: 2.1, background: { type: 'solid', color: toneBg[i] }, radius: 14,
        }),
        t({
          id: `${spec.pageId}-hl${i + 1}-title`, name: `看点 ${i + 1} 标题`, x: 22, y: 80, width: 220, height: 36, text: item.title,
          style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${spec.pageId}-hl${i + 1}-desc`, name: `看点 ${i + 1} 说明`, x: 22, y: 122, width: 222, height: 102, text: item.desc,
          style: { fontSize: 15.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
        }),
      ],
      { id: `${spec.pageId}-hl${i + 1}`, name: `本章看点 ${i + 1}`, x: 940 + i * 298, y: 470, width: 264, height: 240 },
    ),
  );

  const progressLabel = t({
    id: `${spec.pageId}-prog-label`, name: '全课进度标注', x: 940, y: 726, width: 860, height: 30,
    text: `第 ${spec.index} 章 · 共 06 章 · 全课进度 ${pct}%`,
    style: { fontSize: 18, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const progressBar = progress({
    id: `${spec.pageId}-prog`, name: '全课进度条', x: 940, y: 770, width: 860, height: 22,
    value: pct, orientation: 'horizontal', trackColor: '#5B1C45', fillColor: C.pink, fillColor2: C.gold,
    radius: 11, showLabel: false, fontSize: 16, labelColor: C.onDarkSoft,
  });

  // 两个热点：悬浮在学习地图卡右侧
  const hotA = hotspot({
    id: `${spec.pageId}-hot-a`, name: `热点 · ${spec.hotA.label}`, x: 1732, y: 208, width: 44, height: 44,
    label: spec.hotA.label, labelColor: C.ink, labelPosition: 'left', color: C.gold, pulse: true,
    tipWidth: 330, tip: spec.hotA.tip,
  });
  const hotB = hotspot({
    id: `${spec.pageId}-hot-b`, name: `热点 · ${spec.hotB.label}`, x: 1732, y: 320, width: 44, height: 44,
    label: spec.hotB.label, labelColor: C.ink, labelPosition: 'left', color: C.pink, pulse: true,
    tipWidth: 330, tip: spec.hotB.tip,
  });

  const cta = pillBtn({
    id: `${spec.pageId}-cta`, name: '进入本章按钮', label: spec.ctaLabel, x: 120, y: 798, width: 392, height: 68,
    tone: 'pink', icon: 'arrowRight', iconPosition: 'right', fontSize: 25,
  });
  interact(cta, 'click', [act.audio('live30-asset-click', false), act.goto(spec.ctaPageId)]);
  withPop(cta);

  const prev = pillBtn({
    id: `${spec.pageId}-prev`, name: '上一页按钮', label: '上一页', x: 536, y: 806, width: 150, height: 52,
    tone: 'darkGhost', icon: 'arrowLeft', iconPosition: 'left', fontSize: 20,
  });
  interact(prev, 'click', [act.prev()]);
  withPop(prev);

  const hint = t({
    id: `${spec.pageId}-hint`, name: '章节操作提示', x: 124, y: 884, width: 780, height: 32,
    text: `点击「${spec.ctaLabel}」进入本章 · 点击热点看提示 · 按 F 键切换全屏`,
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footer = pageFooter(`${spec.pageId}-footer`, true);

  add(p, k, glow, ring, deco, num, bigIndex, title, rule, subtitle, desc, keywords, mapCard, ...highlightCards, progressLabel, progressBar, hotA, hotB, cta, prev, hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 150, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 380, duration: 540 });
  animate(keywords, 'fadeIn', { startMode: 'delay', delay: 450, duration: 520 });
  animate(mapCard, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  highlightCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 420 + i * 55, duration: 540 }));
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 600, duration: 460 });
  animate(progressBar, 'fadeIn', { startMode: 'delay', delay: 600, duration: 460 });
  animate(hotA, 'pop', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hotB, 'pop', { startMode: 'delay', delay: 680, duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(glow, 'breathe', 320, 5600);
  loopAnim(ring, 'pulseLoop', 440, 3200);
  loopAnim(deco, 'float', 520, 6000);

  richNotes(p, {
    minutes: 2,
    script: spec.notes.script,
    goal: spec.notes.goal,
    points: spec.notes.points,
    question: spec.notes.question,
    answer: spec.notes.answer,
    operation: spec.notes.operation,
    transition: spec.notes.transition,
  });
  return p;
}

const CHAPTER_SPECS: Record<'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6', ChapterSpec> = {
  ch1: {
    pageId: 'live30-ch1',
    pageName: '第 01 章 · 开播之前',
    num: 2,
    index: '01',
    kickerText: 'CHAPTER 01 / 开播之前 · KICKOFF',
    title: '开播之前',
    subtitle: '学习目标与六章路线',
    desc: '欢迎来到直播带货运营实战。接下来的 30 页、约 60 分钟，我们沿着「话术 → 货盘 → 流量 → 复盘」走完一场直播的全链路，并用 8 个互动关卡检验每一步。',
    keywords: '本课共 30 页 · 约 60 分钟 · 6 大章节 · 8 个互动关卡 · 8 道计分题',
    highlights: [
      { icon: 'mic', title: '说对话术', desc: '掌握留人、痛点、价值、报价、逼单、售后六步话术，并守住合规红线。' },
      { icon: 'layers', title: '排好货盘', desc: '用引流款、爆款、利润款搭出既拉人又赚钱的货盘结构与排品节奏。' },
      { icon: 'chartLine', title: '算清数据', desc: '看懂 GPM、转化率、ROI，并能用一页复盘写下下一场的行动。' },
    ],
    route: ['01 开播之前', '02 话术篇', '03 货盘篇', '04 流量篇', '05 复盘篇', '06 实战篇'],
    pages: 3,
    minutes: 6,
    ctaLabel: '进入：直播全景',
    ctaPageId: 'live30-landscape',
    hotA: { label: '学习目标', tip: '学完本课，你应该能独立完成一场直播的开播准备、话术设计、货盘排期与复盘报告，并说清每一步的依据。' },
    hotB: { label: '徽章规则', tip: '完成全部必答题解锁「直播操盘手」；首答正确率、连击、无提示全对还会触发额外徽章。' },
    notes: {
      script:
        '欢迎来到第 01 章「开播之前」。这一章共 3 页、约 6 分钟，先把整门课的地图铺开。请看右侧「本章学习地图」：接下来 6 章分别是开播之前、话术篇、货盘篇、流量篇、复盘篇和实战篇；本课共 30 页、约 60 分钟，含 8 个互动关卡和 8 道计分题。再看右下方三张看点卡：说对话术、排好货盘、算清数据，这就是学完课程后你要带走的三项硬能力。右上两个热点分别写着学习目标和徽章规则：完成全部必答题可以解锁「直播操盘手」，首答正确率、连击和无提示全对还会触发额外徽章。右下方的进度条显示全课进度，这一章结束就点亮第 1 站。现在点击「进入：直播全景」，我们先站到高处看一眼：人、货、场到底是怎么拼起来的。',
      goal: '建立全课学习地图：明确三项学习目标、六章结构与通关规则，知道这 30 页要解决什么问题。',
      points: [
        '全课共 30 页、约 60 分钟，6 大章节：开播之前、话术、货盘、流量、复盘、实战。',
        '三项能力目标：说对话术、排好货盘、算清数据。',
        '8 个互动关卡与 8 道计分题贯穿全课，完成全部必答题解锁「直播操盘手」。',
        '学习路径每章点亮一站，右上角可查看进度与徽章。',
      ],
      question: '如果只让你改一场直播里的一个环节，你会先改哪里？为什么？',
      answer: '多数人会选「开场留人」或「货盘结构」：它们决定流量能不能留下来、成交有没有主力款；选「复盘」也成立，因为复盘决定下一场能不能变好。',
      operation: '点击学习地图卡右侧的两个热点查看学习目标与徽章规则；点击「进入：直播全景」进入第 3 页；点击「上一页」回到封面；按 F 键切换全屏。',
      transition: '目标清楚了，先站到高处看一眼整场直播：人、货、场到底是怎么拼起来的。',
    },
  },
  ch2: {
    pageId: 'live30-ch2',
    pageName: '第 02 章 · 话术篇',
    num: 5,
    index: '02',
    kickerText: 'CHAPTER 02 / 话术篇 · SCRIPT',
    title: '话术篇',
    subtitle: '把卖点说进用户心里',
    desc: '同一件商品，为什么有人 3 分钟卖空、有人讲 30 分钟没人下单？这一章把话术拆成结构：留人、痛点、价值、报价、逼单、售后，每一句都有明确任务。',
    keywords: '关键词：先留人再讲货 · 先价值后价格 · 先证据后逼单 · 不碰绝对化用语',
    highlights: [
      { icon: 'mic', title: '六步话术', desc: '留人 → 痛点 → 价值 → 报价 → 逼单 → 售后，一步一个任务。' },
      { icon: 'video', title: '现场拆解', desc: '6 个直播间位置，每个位置对应一个运营动作。' },
      { icon: 'shield', title: '合规红线', desc: '识别极限词与虚假承诺，把踩线句改成安全表达。' },
    ],
    route: ['六步话术', '现场拆解', '话术配对', '过品排序', '合规找错'],
    pages: 6,
    minutes: 12,
    ctaLabel: '进入：话术六步法',
    ctaPageId: 'live30-script',
    hotA: { label: '话术不是背稿', tip: '话术是结构不是台词：抓住用户此刻的顾虑，用对应句式回应，比背一整篇稿子更有效。' },
    hotB: { label: '合规先行', tip: '直播回放会被平台抽检，极限词、虚假功效、虚假库存都可能触发处罚与限流。' },
    notes: {
      script:
        '进入第 02 章「话术篇」。这一章共 6 页、约 12 分钟，解决一个核心问题：同样一件商品，怎么讲才有人下单。先看学习地图：我们会依次走「六步话术 → 现场拆解 → 话术配对 → 过品排序 → 合规找错」五站，其中配对、排序与合规填空都是计分题。三张看点卡提醒你本章的三条主线：六步话术是骨架，现场拆解让你知道每句话在哪个位置说，合规红线则决定你能不能长期播下去。点击右侧两个热点，先记住两句话：话术是结构不是台词；合规先行，回放会被平台抽检。现在点击「进入：话术六步法」，从留人的第一句话开始。',
      goal: '明确话术篇的学习路径：六步话术结构、直播间现场动作与合规红线。',
      points: [
        '话术是结构不是台词：留人、痛点、价值、报价、逼单、售后，每一步解决一个顾虑。',
        '现场 6 个位置（福利贴片、主光机位、主播、商品卡、评论流、购物车）各有对应的运营动作。',
        '合规是底线：绝对化用语、无依据功效宣称、虚假限时都可能触发处罚与限流。',
        '本章含 3 道计分题：话术配对、过品排序、合规填空。',
      ],
      question: '为什么“背稿”在直播间经常失效？',
      answer: '因为用户的评论和在线人数一直在变；背稿只能覆盖预设场景，结构化的六步话术才能根据现场反馈调用对应的句子。',
      operation: '点击学习地图卡右侧两个热点查看提示；点击「进入：话术六步法」进入第 6 页；点击「上一页」回到第 4 页；按 F 键切换全屏。',
      transition: '话术的骨架一共六步，我们一步一步拆开看。',
    },
  },
  ch3: {
    pageId: 'live30-ch3',
    pageName: '第 03 章 · 货盘篇',
    num: 11,
    index: '03',
    kickerText: 'CHAPTER 03 / 货盘篇 · LINEUP',
    title: '货盘篇',
    subtitle: '排品就是排直播节奏',
    desc: '货盘决定一场直播的天花板：引流款负责把人留住，爆款负责冲成交，利润款负责赚钱，福利款负责互动。排对顺序，节奏才会顺。',
    keywords: '关键词：引流拉停留 · 爆款打成交 · 利润保毛利 · 福利做互动',
    highlights: [
      { icon: 'layers', title: '四类货品', desc: '引流款、爆款、利润款、福利款，各司其职且缺一不可。' },
      { icon: 'grid', title: '排品节奏', desc: '90 分钟直播的货品顺序与时间节点，一张图看清。' },
      { icon: 'settings', title: '配比实验', desc: '用三条滑块调整货盘占比，检验是否既拉人又赚钱。' },
    ],
    route: ['货盘结构', '排品节奏', '配比实验室', '秒杀连点', '敲地鼠拆单'],
    pages: 5,
    minutes: 10,
    ctaLabel: '进入：货盘结构',
    ctaPageId: 'live30-pallet',
    hotA: { label: '为什么限购', tip: '低价引流款通常限购 1 件，防止被“羊毛党”买空，把优惠留给真正会买爆款的用户。' },
    hotB: { label: '比例有标准吗', tip: '没有万能比例：新号引流款可到 25%，成熟号爆款 40% 左右、利润款不低于 15%。' },
    notes: {
      script:
        '进入第 03 章「货盘篇」。这一章共 5 页、约 10 分钟。先记住一句话：排品就是排直播节奏。学习地图上有五站：货盘结构、排品节奏、配比实验室、秒杀连点、敲地鼠拆单——后两站是两个小游戏，前者考节奏，后者考拆单。三张看点卡对应本章要掌握的三件事：四类货品各自的任务、90 分钟直播的排品顺序、用滑块调出让货盘既拉人又赚钱的配比。右侧两个热点回答两个常见问题：引流款为什么限购 1 件、货盘比例有没有标准。点击「进入：货盘结构」，我们先把四类货品摆上桌。',
      goal: '理解货盘结构：四类货品各自的任务、排品时间节奏与配比逻辑。',
      points: [
        '引流款拉停留、爆款打成交、利润款保毛利、福利款做互动。',
        '90 分钟示例节奏：开场引流 → 爆款 1 → 利润承接 → 福利互动 → 爆款 2 → 返场。',
        '引流款通常限购，避免羊毛党买空；比例没有万能值，要结合账号阶段调整。',
        '本章两个小游戏：秒杀连点（节奏）与敲地鼠拆单（拆单）。',
      ],
      question: '为什么“全场上爆款”反而卖不动？',
      answer: '没有引流款拉停留，直播间进不来人；没有利润款承接，卖出热闹也赚不到钱；节奏单一还会让观众疲劳。',
      operation: '点击学习地图卡右侧两个热点查看提示；点击「进入：货盘结构」进入第 12 页；点击「上一页」回到第 10 页；按 F 键切换全屏。',
      transition: '先把四类货品摆上桌，看看它们各自要完成什么任务。',
    },
  },
  ch4: {
    pageId: 'live30-ch4',
    pageName: '第 04 章 · 流量篇',
    num: 16,
    index: '04',
    kickerText: 'CHAPTER 04 / 流量篇 · TRAFFIC',
    title: '流量篇',
    subtitle: '场观、转化与投放的账',
    desc: '流量是直播间的氧气，但不是越多越好：自然流量、付费流量与私域流量各有打法；看懂漏斗，才知道下一分钱该补在哪一层。',
    keywords: '关键词：先看漏斗再补量 · 先算保本 ROI 再投流 · 场观 × 转化率 × 客单价',
    highlights: [
      { icon: 'globe', title: '流量结构', desc: '推荐、关注、付费、私域四类流量，特点与作用各不相同。' },
      { icon: 'chartBar', title: 'GMV 漏斗', desc: '场观 → 点击 → 下单 → 成交，四层转化率逐层检查。' },
      { icon: 'target', title: '投放 ROI', desc: '保本 ROI = 1 ÷ 毛利率，拖滑块就能算出这单投流赚不赚。' },
    ],
    route: ['流量结构', 'GMV 漏斗', '投放模拟台', '术语翻牌', '限时寻宝'],
    pages: 5,
    minutes: 10,
    ctaLabel: '进入：GMV 漏斗',
    ctaPageId: 'live30-funnel',
    hotA: { label: '自然流量从哪来', tip: '推荐流量看停留与互动，关注流量来自开播提醒与短视频预热，私域流量来自粉丝群与老客召回。' },
    hotB: { label: '付费不是越多越好', tip: 'ROI 低于保本线时加预算只会放大亏损；先停投、换素材、调人群，再考虑放量。' },
    notes: {
      script:
        '进入第 04 章「流量篇」，共 5 页、约 10 分钟。流量是直播间的氧气，但这一章想让你记住：流量不是越多越好，而是越“准”越好。学习地图五站：流量结构、GMV 漏斗、投放模拟台、术语翻牌、限时寻宝。本章的计分题是漏斗读图快问快答，另外还有六张术语翻牌和 60 秒寻宝小游戏。三张看点卡：第一，流量分四类——推荐、关注、付费、私域；第二，GMV 漏斗分四层，每层都有自己的转化率；第三，算投流前先算保本 ROI = 1 ÷ 毛利率。右侧两个热点提醒：自然流量靠内容与互动，付费流量低于保本线时千万别加预算。点击「进入：GMV 漏斗」，我们从一场示例直播的数据开始读。',
      goal: '掌握流量结构与 GMV 漏斗，理解保本 ROI，知道投流前先算账。',
      points: [
        '四类流量：推荐、关注、付费、私域；作用不同，不能只看总量。',
        'GMV 漏斗四层：场观 → 商品点击 → 下单 → 成交，整体转化率 = 成交 ÷ 场观。',
        '保本 ROI = 1 ÷ 毛利率；毛利率 40% 时保本 ROI = 2.5。',
        'ROI 低于保本线时，先停投排查素材、人群与货盘，再考虑放量。',
      ],
      question: '为什么说“场观翻倍”不等于“GMV 翻倍”？',
      answer: 'GMV = 场观 × 成交转化率 × 客单价。场观只是其中一个因子；如果停留、点击或转化率下降，场观翻倍也可能 GMV 不涨甚至下降。',
      operation: '点击学习地图卡右侧两个热点查看提示；点击「进入：GMV 漏斗」进入第 17 页；点击「上一页」回到第 15 页；按 F 键切换全屏。',
      transition: '先读一场真实口径的漏斗：从 1 万场观到 360 单成交，每一层漏掉了多少人。',
    },
  },
  ch5: {
    pageId: 'live30-ch5',
    pageName: '第 05 章 · 复盘篇',
    num: 21,
    index: '05',
    kickerText: 'CHAPTER 05 / 复盘篇 · REVIEW',
    title: '复盘篇',
    subtitle: '用数据把经验变成方法',
    desc: '直播结束不是终点。复盘不是批斗会，而是把「目标—数据—归因—结论—行动」串成闭环：这一场的问题，下一场不再犯。',
    keywords: '关键词：先对目标，再拆数据；先找最大流失，再给行动；下一场只改 1–2 件事',
    highlights: [
      { icon: 'chartLine', title: '复盘看板', desc: '五场直播的 GMV、场观、停留、点击率与 GPM 一屏对比。' },
      { icon: 'refresh', title: '五步复盘', desc: '回顾目标 → 拆解数据 → 定位归因 → 得出结论 → 落实行动。' },
      { icon: 'cpu', title: '代码算账', desc: '用 6 行 JS 算 GMV 与 GPM，理解指标背后的公式。' },
    ],
    route: ['复盘看板', '五步复盘', '代码教学', '复盘报告填空'],
    pages: 5,
    minutes: 10,
    ctaLabel: '进入：复盘看板',
    ctaPageId: 'live30-dash',
    hotA: { label: '复盘不是批斗会', tip: '复盘的对象是动作和数据，不是人；对事不对人，才有人愿意说真话、做改变。' },
    hotB: { label: '先看目标再看差距', tip: '没有目标的复盘只能叫“看数据”；先写下开播前的目标 GMV、场观与 ROI，才有差距可谈。' },
    notes: {
      script:
        '进入第 05 章「复盘篇」，共 5 页、约 10 分钟。直播结束不是终点，复盘才是把经验变成方法的那一步。学习地图四站：复盘看板、五步复盘、代码教学、复盘报告填空——其中代码教学与报告填空是两道计分题。三张看点卡：第一，用看板把五场直播的 GMV、场观、停留、点击率与 GPM 放在一起对比；第二，用五步法把复盘做成闭环：回顾目标、拆解数据、定位归因、得出结论、落实行动；第三，用 6 行 JS 自己算一遍 GMV 与 GPM，公式就不会记错。右侧两个热点提醒：复盘不是批斗会；没有目标的复盘只能叫“看数据”。点击「进入：复盘看板」，先看第 3 场为什么能翻倍。',
      goal: '建立复盘闭环：用看板找差距，用五步法定归因，用公式与报告把结论写成行动。',
      points: [
        '复盘五步：回顾目标 → 拆解数据 → 定位归因 → 得出结论 → 落实行动。',
        '看板对比五场数据，重点关注 GMV、场观、停留、点击率与 GPM。',
        'GPM = GMV ÷ 场观 × 1000；客单价 = GMV ÷ 成交单数。',
        '下一场只改 1–2 件事，改动太多就无法归因。',
      ],
      question: '“这场流量不好”算不算一个合格的复盘结论？',
      answer: '不算。它是现象不是原因；合格的结论要拆到具体环节：是开场留人不足导致停留低，还是商品卡点击率低、转化链路断掉。',
      operation: '点击学习地图卡右侧两个热点查看提示；点击「进入：复盘看板」进入第 22 页；点击「上一页」回到第 20 页；按 F 键切换全屏。',
      transition: '先打开复盘看板，看看五场直播的数据放在一起会说出什么。',
    },
  },
  ch6: {
    pageId: 'live30-ch6',
    pageName: '第 06 章 · 实战篇',
    num: 26,
    index: '06',
    kickerText: 'CHAPTER 06 / 实战篇 · LIVE DRILL',
    title: '实战篇',
    subtitle: '情景决策与全链路通关',
    desc: '把方法放进真实场景：在线掉人、突然爆单、评论区质疑……先做情景决策，再完成现场投票与全链路通关，检验能不能直接上手。',
    keywords: '关键词：先稳停留再谈成交 · 先保履约再谈规模 · 用投票决定下一场主推',
    highlights: [
      { icon: 'zap', title: '情景决策', desc: '在线掉一半、突然爆单两个真实场景，选出第一反应。' },
      { icon: 'thumbsUp', title: '投票计票', desc: '三位运营各推一款，现场投票并实时看票数与领先。' },
      { icon: 'trophy', title: '全链路通关', desc: '两道真实运营快问，答对即可点亮通关徽章。' },
    ],
    route: ['情景决策', '投票计票', '全链路通关', '课程小结'],
    pages: 5,
    minutes: 10,
    ctaLabel: '进入：情景决策',
    ctaPageId: 'live30-decide',
    hotA: { label: '先保哪一头', tip: '在线下滑时先保停留与互动（福利、抽奖、预告），等在线回升再讲成交品，转化率会更高。' },
    hotB: { label: '投票怎么用', tip: '投票既是互动工具也是选品调研：得票高的款优先放爆款位，并提前做短视频预热。' },
    notes: {
      script:
        '进入最后一章「实战篇」，共 5 页、约 10 分钟。前面五章把方法拆开了，这一章把它们合起来用。学习地图四站：情景决策、投票计票、全链路通关、课程小结。情景决策有两个真实场景：直播 25 分钟在线掉了一半怎么办、突然爆单但库存只剩 200 件怎么办；投票计票让你用三款货做一次现场选品；全链路通关是两道运营快问，答对就能领取通关徽章。右侧两个热点先给出底层判断：在线下滑先保停留再谈成交，得票高的款优先放爆款位并做短视频预热。点击「进入：情景决策」，看看你在真实压力下会怎么选。',
      goal: '把前五章的方法放进真实情景：做对决策、用好投票、完成全链路通关。',
      points: [
        '在线下滑：先上福利款 + 明确下一轮预告稳住停留，再回到成交品。',
        '突然爆单：先保履约，下架并公告补货时间，避免超卖与退款。',
        '投票既是互动也是选品调研：得票高者进爆款位，并做预热曝光。',
        '全链路通关两道快问：GPM 计算与“场观降、GMV 平”的排查顺序。',
      ],
      question: '为什么“在线人数掉了一半”时，第一反应不能是降价清仓？',
      answer: '降价会伤毛利、也伤老客信任，而且在线低时降价只会让留下的观众等更低的价格；先稳停留、拉回互动，成交才有基础。',
      operation: '点击学习地图卡右侧两个热点查看提示；点击「进入：情景决策」进入第 27 页；点击「上一页」回到第 25 页；按 F 键切换全屏。',
      transition: '先来第一个情景：开播 20 分钟，在线人数从 800 掉到了 320。',
    },
  },
};

// ---------------------------------------------------------------- 03 直播电商全景
function buildLandscapePage(): Page {
  const p = page('live30-landscape', '直播电商全景', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p03-kicker', '01 / 认知地图 · THE LIVE ENGINE');
  const num = pageNum('live30-p03-num', 3);
  const title = pageTitle('live30-p03-title', '直播电商全景：人、货、场三个变量');
  const sub = pageSub('live30-p03-sub', '一场直播的成败，先看三件事：谁在看（人）、卖什么（货）、怎么播（场）。', false, 1480);
  const deco = icon({ id: 'live30-p03-deco', name: '装饰星光', x: 1720, y: 130, width: 72, height: 72, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  // 上排：人 / 货 / 场 三张支柱卡
  const pillars = [
    {
      key: 'people', tone: C.pink, toneDeep: C.pinkDeep, pale: C.pinkPale, icon: 'users',
      title: '人 · 谁在看', body: '人群标签决定你该说什么话；停留时长与互动率决定平台愿不愿意继续推流。',
      metric: '人群画像 × 停留时长 × 互动率',
    },
    {
      key: 'goods', tone: C.gold, toneDeep: C.goldInk, pale: C.goldPale, icon: 'layers',
      title: '货 · 卖什么', body: '货盘决定成交上限：引流款拉停留、爆款打成交、利润款保毛利、福利款做互动。',
      metric: '引流款 × 爆款 × 利润款 × 福利款',
    },
    {
      key: 'stage', tone: C.mint, toneDeep: C.mintDeep, pale: C.mintPale, icon: 'video',
      title: '场 · 怎么播', body: '场景、话术与机制共同决定转化：看得懂、愿意听、觉得现在买最划算。',
      metric: '场景布置 × 话术节奏 × 优惠机制',
    },
  ];
  const pillarCards = pillars.map((item, i) =>
    group(
      [
        shape('roundRect', {
          id: `live30-p03-${item.key}-bg`, name: `${item.title} 卡片底板`, x: 0, y: 0, width: 520, height: 252, radius: 26,
          fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
        }),
        icon({
          id: `live30-p03-${item.key}-icon`, name: `${item.title} 图标`, x: 26, y: 24, width: 56, height: 56, icon: item.icon,
          color: item.toneDeep, strokeWidth: 2.1, background: { type: 'solid', color: item.pale }, radius: 16,
        }),
        t({
          id: `live30-p03-${item.key}-title`, name: `${item.title} 标题`, x: 98, y: 24, width: 390, height: 46, text: item.title,
          style: { fontSize: 30, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `live30-p03-${item.key}-body`, name: `${item.title} 说明`, x: 28, y: 94, width: 464, height: 82, text: item.body,
          style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
        }),
        pillText({
          id: `live30-p03-${item.key}-metric`, text: item.metric, x: 28, y: 190, width: 464, height: 42,
          bg: item.pale, color: item.toneDeep, fontSize: 16.5, fontWeight: 600, align: 'center',
        }),
      ],
      { id: `live30-p03-${item.key}`, name: `要素卡 · ${item.title}`, x: 120 + i * 580, y: 248, width: 520, height: 252 },
    ),
  );

  // 左下：三岗位协同标签页
  const roleTabs = tabs({
    id: 'live30-p03-tabs', name: '三岗位协同标签页', x: 120, y: 530, width: 840, height: 372,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'live30-p03-tab-1', label: '主播', icon: 'mic', title: '主播：把货讲明白的人', body: '负责讲品、塑价值与互动；把参数翻译成场景，接住评论区的疑问。核心指标：平均停留时长、互动率。' },
      { id: 'live30-p03-tab-2', label: '中控', icon: 'monitor', title: '中控：让直播不掉链子', body: '负责上链接、改价、发福袋、置顶评论与盯库存；节奏卡点全靠中控台配合。核心指标：商品点击率、上架准确率。' },
      { id: 'live30-p03-tab-3', label: '运营', icon: 'settings', title: '运营：设计这场直播的人', body: '负责选品、排品、脚本、投放与复盘；开播前定目标，下播后对数据。核心指标：GMV、ROI、整体转化率。' },
    ],
    style: {
      accent: C.pinkDeep, cardBg: C.card, cardBorder: C.rule, tabBg: '#F7E6EE', activeTabColor: C.plum, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 22, fontSize: 19, titleSize: 24, tabSize: 17,
    },
    shadow: SHADOW,
  });

  // 右下：GMV 乘法拆解卡
  const formulaCard = group(
    [
      shape('roundRect', {
        id: 'live30-p03-formula-bg', name: 'GMV 拆解卡底板', x: 0, y: 0, width: 790, height: 372, radius: 26,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p03-formula-icon', name: '乘法拆解图标', x: 30, y: 24, width: 52, height: 52, icon: 'chartBar',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 14,
      }),
      t({
        id: 'live30-p03-formula-title', name: 'GMV 拆解标题', x: 96, y: 24, width: 460, height: 46, text: 'GMV 的乘法拆解',
        style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p03-formula-eq', name: 'GMV 公式', x: 30, y: 98, width: 730, height: 62, text: 'GMV = 场观 × 成交转化率 × 客单价',
        style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.plum, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: 'live30-p03-formula-eg', name: '示例计算', x: 30, y: 168, width: 730, height: 40, text: '示例：12,000 × 3.1% × 139 元 ≈ 51,708 元',
        style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { id: 'live30-p03-formula-line', name: '公式分隔线', x: 30, y: 222, width: 730, height: 2, fill: { type: 'solid', color: C.rule } }),
      t({
        id: 'live30-p03-formula-note', name: '乘法拆解说明', x: 30, y: 236, width: 730, height: 112,
        text: '拆解：场观 12,000 是入口，3.1% 的成交转化率带来约 372 人下单，139 元客单价把 GMV 拉到 5.17 万元。三个因子任一翻倍，GMV 就翻倍——先找到最短的那块板。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'live30-p03-formula', name: 'GMV 乘法拆解卡', x: 1010, y: 530, width: 790, height: 372 },
  );
  const formulaHot = hotspot({
    id: 'live30-p03-hot', name: '热点 · 为什么是乘法', x: 1732, y: 546, width: 44, height: 44,
    label: '为什么是乘法', labelColor: C.ink, labelPosition: 'left', color: C.pink, pulse: true, tipWidth: 330,
    tip: '场观决定有多少人看到，转化率决定有多少人下单，客单价决定每单卖多少钱；三者相乘就是 GMV。哪个因子翻倍，GMV 就翻倍。',
  });

  const nav = navBar('live30-p03', {
    nextLabel: '下一站：8 步流程',
    nextId: 'live30-flow',
    hint: '点击标签页切换岗位视角 · 点击右上角热点看乘法原理 · 按 F 键切换全屏',
  });
  const footer = pageFooter('live30-p03-footer');

  add(p, k, num, title, sub, deco, ...pillarCards, roleTabs, formulaCard, formulaHot, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  pillarCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 60, duration: 540 }));
  animate(roleTabs, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(formulaCard, 'slideInRight', { startMode: 'delay', delay: 460, duration: 600 });
  animate(formulaHot, 'zoomIn', { startMode: 'delay', delay: 620, duration: 460 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页先把整场直播的“底层结构”看清楚：人、货、场。上面三张卡片是三个变量——人，决定你该对谁说、说什么，人群标签、停留时长与互动率会直接影响平台推不推流；货，决定成交上限，引流款、爆款、利润款、福利款各司其职；场，是场景、话术和优惠机制，决定用户“看得懂、愿意听、觉得现在买最划算”。左下的标签页是三个岗位：主播负责讲品与互动，中控负责上链接、改价、发福袋与盯库存，运营负责选品、排品、脚本、投放与复盘——一场直播是三个人配合出来的。右下把 GMV 拆成乘法：GMV = 场观 × 成交转化率 × 客单价，示例 12,000 × 3.1% × 139 元 ≈ 51,708 元；点击卡片右上角的热点，看为什么是乘法而不是加法。',
    goal: '建立直播运营的整体认知：人、货、场三个变量与主播、中控、运营三个岗位如何协同，GMV 如何被乘法拆解。',
    points: [
      '人：人群标签决定内容，停留时长与互动率影响推流。',
      '货：引流款拉停留、爆款打成交、利润款保毛利、福利款做互动。',
      '场：场景、话术与机制决定转化；主播、中控、运营分工协作。',
      'GMV = 场观 × 成交转化率 × 客单价；示例 12,000 × 3.1% × 139 元 ≈ 51,708 元。',
    ],
    question: '如果你的直播间 GMV 不达标，你会先看人、货、场里的哪一项？',
    answer: '先看漏斗数据定位：场观不够是人（流量）问题，点击或转化低是货与场问题；不要凭感觉，用数据决定先改哪一项。',
    operation: '点击左下标签页切换主播 / 中控 / 运营视角；点击 GMV 拆解卡右上角热点看乘法原理；点击「下一站：8 步流程」进入第 4 页；按 F 键切换全屏。',
    transition: '三个变量看清楚了，接下来看时间轴：一场直播从开播到下播要经过哪 8 步。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 直播 8 步流程
const FLOW_STEPS = [
  { key: 'pick', title: '选品定档', desc: '定四类货品\n排直播时间表', icon: 'tag', status: '① 选品定档：确定引流款 / 爆款 / 利润款与直播排期，写明目标 GMV 与预算。' },
  { key: 'script', title: '脚本排练', desc: '写六步话术\n过一遍流程', icon: 'list', status: '② 脚本排练：按六步话术写逐款脚本，提前排练开场与逼单话术。' },
  { key: 'warm', title: '预热蓄水', desc: '发预告视频\n拉老客预约', icon: 'share', status: '③ 预热蓄水：发布预告短视频、开播提醒与粉丝群通知，攒下第一批观众。' },
  { key: 'open', title: '开场留人', desc: '前 3 秒钩子\n福利预告', icon: 'fire', status: '④ 开场留人：前 3 秒给出留下的理由（福利、抽奖、下一轮机制），把停留拉起来。' },
  { key: 'show', title: '过品种草', desc: '按顺序讲品\n讲透一个卖点', icon: 'layers', status: '⑤ 过品种草：按排品顺序过品，一个卖点讲透，再用场景与对比建立信任。' },
  { key: 'close', title: '逼单转化', desc: '报价格库存\n催现在下单', icon: 'zap', status: '⑥ 逼单转化：讲清到手价、限量与倒计时，给出现在下单的理由。' },
  { key: 'again', title: '返场加推', desc: '补爆款库存\n回应评论区', icon: 'refresh', status: '⑦ 返场加推：返场爆款与福利，集中回应评论区问题，接住最后一波流量。' },
  { key: 'review', title: '下播复盘', desc: '对目标数据\n写复盘结论', icon: 'chartLine', status: '⑧ 下播复盘：对照目标拆数据、找归因，写下下一场只改的 1–2 件事。' },
];

/** 生成 8 步流程的动态说明文本（按 live30_flow_step 切换） */
function flowStatusText(): string {
  const branches = FLOW_STEPS.map((step, i) => (i === 0 ? `live30_flow_step == "0"` : `live30_flow_step == "${i}"`) + ` ? "${step.status}"`);
  return `{{${branches.join(' : ')} : "${FLOW_STEPS[FLOW_STEPS.length - 1].status}"}}`;
}

function buildFlowPage(): Page {
  const p = page('live30-flow', '直播 8 步流程', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p04-kicker', '01 / 流程拆解 · RUN OF SHOW');
  const num = pageNum('live30-p04-num', 4);
  const title = pageTitle('live30-p04-title', '从开播到下播：一场直播的 8 步流程');
  const sub = pageSub('live30-p04-sub', '点击步骤条查看每一步的目标与关键动作；真正的专业，是每一步都有标准。', false, 1480);
  const deco = icon({ id: 'live30-p04-deco', name: '装饰星光', x: 1724, y: 132, width: 68, height: 68, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const flowStepper = stepper({
    id: 'live30-p04-stepper', name: '直播 8 步流程步骤条', x: 120, y: 248, width: 1680, height: 166,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'live30_flow_step',
    steps: FLOW_STEPS.map((step, i) => ({ id: `live30-p04-step-${i + 1}`, title: step.title, desc: step.desc, icon: step.icon })),
    style: {
      accent: C.plum, doneColor: C.pink, lineColor: C.rule, titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 18, descSize: 12.5, radius: 14,
    },
    shadow: SHADOW,
  });

  const status = t({
    id: 'live30-p04-status', name: '当前步骤说明（动态）', x: 120, y: 428, width: 1680, height: 40,
    text: flowStatusText(),
    style: { fontSize: 19, fontWeight: 600, color: C.pinkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const phaseTabs = tabs({
    id: 'live30-p04-tabs', name: '三个阶段要点标签页', x: 120, y: 488, width: 860, height: 420,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'live30-p04-tab-1', label: '开播前', icon: 'list', title: '开播前 30 分钟：确认清单', body: '① 上架全部商品链接，核对价格、库存与优惠券；② 检查网络、灯光与收音；③ 置顶一条预告评论；④ 再发一次开播提醒。' },
      { id: 'live30-p04-tab-2', label: '开播中', icon: 'monitor', title: '开播中：节奏比话术更重要', body: '每 15 分钟看一次在线与停留：在线涨就讲爆款，在线掉就上福利；中控盯库存，主播盯评论区，运营盯流量来源。' },
      { id: 'live30-p04-tab-3', label: '收尾', icon: 'clock', title: '收尾：别急着关直播', body: '下播前 5 分钟做三件事：预告下一场时间、提醒购物车未付款、引导关注加粉丝团；下播后 30 分钟内导出数据。' },
    ],
    style: {
      accent: C.pinkDeep, cardBg: C.card, cardBorder: C.rule, tabBg: '#F7E6EE', activeTabColor: C.plum, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 22, fontSize: 18.5, titleSize: 23, tabSize: 17,
    },
    shadow: SHADOW,
  });

  const flipWarm = flip({
    id: 'live30-p04-flip-warm', name: '翻转卡 · 为什么预热比开播更重要', x: 1020, y: 488, width: 780, height: 200,
    radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么“预热”比“开播”更重要？', body: '提示：开播第一波的观众从哪里来？先想一想，再点击翻面。', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '第一波流量决定推流层级', body: '开播前 24 小时的预告视频、粉丝群提醒与预约，决定开播前 30 分钟的在线人数；在线越高，平台越愿意继续推流。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });
  const flipClose = flip({
    id: 'live30-p04-flip-close', name: '翻转卡 · 为什么收尾不能草草结束', x: 1020, y: 706, width: 780, height: 200,
    radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么“收尾”不能草草结束？', body: '提示：下播前 5 分钟还能多做哪三件事？', background: C.gold, color: C.ink, accent: C.plum },
    back: { title: '收尾三件事，决定复购', body: '预告下一场、催付购物车、引导关注粉丝团；同时导出当场数据，为复盘留好原始记录。', background: C.plumDeep, color: C.onDark, accent: C.gold },
  });

  const nav = navBar('live30-p04', {
    nextLabel: '下一章：话术篇',
    nextId: 'live30-ch2',
    hint: '点击步骤条切换步骤 · 点击标签页看阶段要点 · 点击翻转卡看答案 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p04-footer');

  add(p, k, num, title, sub, deco, flowStepper, status, phaseTabs, flipWarm, flipClose, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  interact(p, 'pageEnter', [act.setVar('live30_flow_step', '0')]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(flowStepper, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(phaseTabs, 'riseIn', { startMode: 'delay', delay: 440, duration: 600 });
  animate(flipWarm, 'slideInRight', { startMode: 'delay', delay: 480, duration: 580 });
  animate(flipClose, 'slideInRight', { startMode: 'delay', delay: 540, duration: 580 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把一场直播拉成时间轴：8 个步骤。请先点一遍上面的步骤条：① 选品定档——确定引流款、爆款、利润款和排期，并写下目标 GMV 与预算；② 脚本排练——按六步话术写逐款脚本；③ 预热蓄水——预告视频、开播提醒、粉丝群通知；④ 开场留人——前 3 秒给出留下的理由；⑤ 过品种草——一个卖点讲透，用场景和对比建立信任；⑥ 逼单转化——讲清到手价、限量与倒计时；⑦ 返场加推——补库存、回应评论、接住最后一波流量；⑧ 下播复盘——对照目标拆数据、找归因。下面三个标签页讲三个阶段的关键动作，重点看“开播中”的节奏：每 15 分钟看一次在线与停留，涨就讲爆款，掉就上福利。右边两张翻转卡讨论两个常见误区：预热和收尾。',
    goal: '掌握一场直播从开播到下播的 8 步标准流程，并知道每个阶段的关键动作与节奏判断。',
    points: [
      '8 步流程：选品定档 → 脚本排练 → 预热蓄水 → 开场留人 → 过品种草 → 逼单转化 → 返场加推 → 下播复盘。',
      '开播中每 15 分钟看一次在线与停留：在线涨讲爆款，在线掉上福利。',
      '预热决定开播第一波流量与推流层级；收尾决定复购与下一场预约。',
      '下播后 30 分钟内导出数据，为复盘保留原始记录。',
    ],
    question: '如果在线人数在开播 20 分钟开始下滑，你看步骤流程应该先回到哪一步？',
    answer: '回到“开场留人”：检查前 3 秒的钩子是否清楚、福利预告是否明确，以及中控有没有及时上福利款拉回停留。',
    operation: '点击步骤条上的 8 个步骤切换说明文字；点击标签页切换开播前 / 开播中 / 收尾要点；点击两张翻转卡翻面；点击「下一章：话术篇」进入第 5 页；按 F 键切换全屏。',
    transition: '流程清楚了，下一章我们钻进直播间，看话术到底怎么说。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 话术六步法
const SCRIPT_STEPS = [
  { title: '留人', desc: '前 3 秒给一个留下的理由', icon: 'mic', status: '第 1 步 · 留人：用福利预告或利益点给出留下的理由，先让停留时长超过 30 秒。' },
  { title: '痛点', desc: '说出用户正在烦的那件事', icon: 'target', status: '第 2 步 · 痛点：说中用户正在经历的麻烦（通勤、熬夜、收纳），让他觉得“你懂我”。' },
  { title: '价值', desc: '把参数翻译成使用场景', icon: 'sparkles', status: '第 3 步 · 价值：把参数翻译成场景——“6000mAh 电池，早八用到晚十”。' },
  { title: '报价', desc: '先锚定原价，再给到手价', icon: 'tag', status: '第 4 步 · 报价：先报专柜价锚定，再给直播到手价与赠品，让优惠看得见。' },
  { title: '逼单', desc: '限量、限时与售后承诺', icon: 'zap', status: '第 5 步 · 逼单：用限量、倒计时与售后承诺，给用户一个“现在下单”的理由。' },
  { title: '售后', desc: '退换、运费险与发货时间', icon: 'shield', status: '第 6 步 · 售后：说清退换、运费险与发货时间，把最后一个顾虑也拿掉。' },
];

/** 生成六步话术的动态说明文本（按 live30_script_step 切换） */
function scriptStatusText(): string {
  const branches = SCRIPT_STEPS.map((step, i) => `live30_script_step == "${i}" ? "${step.status}"`);
  return `{{${branches.join(' : ')} : "${SCRIPT_STEPS[0].status}"}}`;
}

function buildScriptPage(): Page {
  const p = page('live30-script', '话术六步法', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p06-kicker', '02 / 话术结构 · SCRIPT FRAMEWORK');
  const num = pageNum('live30-p06-num', 6);
  const title = pageTitle('live30-p06-title', '话术六步法：从留住人到放心下单');
  const sub = pageSub('live30-p06-sub', '点击步骤条，看每一步要完成的任务；六步走完，用户才会从“看看”变成“下单”。', false, 1480);
  const deco = icon({ id: 'live30-p06-deco', name: '装饰星光', x: 1730, y: 132, width: 66, height: 66, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const scriptStepper = stepper({
    id: 'live30-p06-stepper', name: '话术六步法步骤条', x: 120, y: 246, width: 1680, height: 160,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'live30_script_step',
    steps: SCRIPT_STEPS.map((step, i) => ({ id: `live30-p06-step-${i + 1}`, title: step.title, desc: step.desc, icon: step.icon })),
    style: {
      accent: C.plum, doneColor: C.pink, lineColor: C.rule, titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 22, descSize: 14, radius: 16,
    },
    shadow: SHADOW,
  });

  const status = t({
    id: 'live30-p06-status', name: '当前话术步骤说明（动态）', x: 120, y: 418, width: 1680, height: 38,
    text: scriptStatusText(),
    style: { fontSize: 19, fontWeight: 600, color: C.pinkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const flipOpen = flip({
    id: 'live30-p06-flip-open', name: '翻转卡 · 留人第一句话', x: 120, y: 478, width: 880, height: 196,
    radius: 22, titleSize: 22, bodySize: 16.5, hint: '点击翻面看示范', shadow: SHADOW,
    front: { title: '留人：第一句话说什么？', body: '提示：别只说“欢迎来到直播间”。先想一想，再点击翻面。', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '给理由 + 给利益点', body: '“别划走，今天这双鞋比平时便宜 60 块，还送运费险——先点个关注，下一轮抽免单。”', background: C.card, color: C.ink, accent: C.pinkDeep },
  });
  const flipValue = flip({
    id: 'live30-p06-flip-value', name: '翻转卡 · 价值怎么讲', x: 120, y: 692, width: 880, height: 196,
    radius: 22, titleSize: 22, bodySize: 16.5, hint: '点击翻面看示范', shadow: SHADOW,
    front: { title: '价值塑造：参数怎么讲才不枯燥？', body: '提示：把“6000mAh”翻译成一天里的场景。', background: C.gold, color: C.ink, accent: C.plum },
    back: { title: '把参数翻译成场景', body: '“6000mAh 电池，早八出门到晚十点，不用再带充电宝；同价位还在 4000mAh，我们多 50%。”', background: C.plumDeep, color: C.onDark, accent: C.gold },
  });

  const quickTable = table({
    id: 'live30-p06-table', name: '六步话术速查表', x: 1020, y: 478, width: 780, height: 410,
    columns: ['步骤', '要完成的任务', '一句话示例'],
    rows: [
      ['① 留人', '给出留下的理由', '别划走，今天到手价便宜 60 元'],
      ['② 痛点', '说中正在烦的事', '通勤站一天，脚底像踩了石头？'],
      ['③ 价值', '参数翻译成场景', '6000mAh，早八用到晚十'],
      ['④ 报价', '先锚定再给到手价', '专柜 299，今天直播间 199'],
      ['⑤ 逼单', '给出现在下单的理由', '库存 50 双，倒计时 3 分钟'],
      ['⑥ 售后', '拿掉最后的顾虑', '七天无理由，运费险我们出'],
    ],
    columnWeights: [0.7, 1.2, 1.7],
    style: {
      headerBg: C.plum, headerColor: C.onDark, rowBg: C.card, altRowBg: '#FBF2F6', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 15.5, headerFontSize: 16, paddingX: 14, rowHeight: 48, headerHeight: 46, radius: 16, align: 'left',
    },
    shadow: SHADOW,
  });

  const nav = navBar('live30-p06', {
    nextLabel: '下一关：现场热点',
    nextId: 'live30-room',
    hint: '点击步骤条切换六步 · 点击翻转卡看示范句 · 对照速查表记顺序 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p06-footer');

  add(p, k, num, title, sub, deco, scriptStepper, status, flipOpen, flipValue, quickTable, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  interact(p, 'pageEnter', [act.setVar('live30_script_step', '0')]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(scriptStepper, 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(flipOpen, 'riseIn', { startMode: 'delay', delay: 450, duration: 560 });
  animate(flipValue, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(quickTable, 'slideInRight', { startMode: 'delay', delay: 500, duration: 600 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把话术拆成六步，请依次点击步骤条：第一步「留人」，前 3 秒必须给一个留下的理由，比如福利预告、利益点或下一轮机制；第二步「痛点」，说中用户正在烦的事，通勤站一天、熬夜脸干、收纳一团乱；第三步「价值」，把参数翻译成场景，6000mAh 不是数字，是“早八用到晚十”；第四步「报价」，先报专柜价做锚，再给直播间到手价；第五步「逼单」，用限量、倒计时和售后承诺给出现在下单的理由；第六步「售后」，退换、运费险、发货时间，把最后的顾虑拿掉。右边速查表可以直接对照，两张翻转卡示范了留人和价值两句最容易讲砸的话术。',
    goal: '掌握留人、痛点、价值、报价、逼单、售后六步话术结构，并能把参数翻译成场景。',
    points: [
      '六步话术：留人 → 痛点 → 价值 → 报价 → 逼单 → 售后，每一步解决一个具体顾虑。',
      '留人靠“理由 + 利益点”，不要只说“欢迎来到直播间”。',
      '价值塑造要把参数翻译成场景，并用对比佐证。',
      '报价先锚定再给到手价；逼单靠限量、限时与售后承诺。',
    ],
    question: '六步里，哪一步最容易被跳过？跳过后会怎样？',
    answer: '最容易被跳过的是“证据”与“售后”：没有证据，价格显得贵；没有售后承诺，用户会犹豫到离开直播间。',
    operation: '点击步骤条切换六步并读下方动态说明；点击两张翻转卡看留人与价值示范；对照右侧速查表记顺序；点击「下一关：现场热点」进入第 7 页；按 F 键全屏。',
    transition: '六步结构记住了，我们把它放回真实的直播间现场，看看每个位置该做什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 直播间现场
function buildRoomPage(): Page {
  const p = page('live30-room', '直播间现场', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p07-kicker', '02 / 场景拆解 · LIVE ROOM');
  const num = pageNum('live30-p07-num', 7);
  const title = pageTitle('live30-p07-title', '直播间现场：6 个位置，藏着 6 个运营动作');
  const sub = pageSub('live30-p07-sub', '点击画面上的 6 个热点，看每个位置该有什么；再完成右下角的小测，判断哪个动作最能拉停留。', false, 1480);
  const deco = icon({ id: 'live30-p07-deco', name: '装饰火焰', x: 1738, y: 168, width: 56, height: 56, icon: 'fire', color: C.pinkLine, strokeWidth: 1.6 });

  const roomImage = img({
    id: 'live30-p07-roomimg', name: '直播间现场示意图', x: 120, y: 248, width: 880, height: 508,
    assetId: 'live30-asset-room', fit: 'contain', radius: 28, shadow: SHADOW,
    alt: '直播间现场示意：福利贴片、主光机位、主播、商品卡、评论流、购物车与中控台',
  });

  // 热点坐标按 SVG 900×520 等比换算到 880×508 的图片区域
  const hx = (sx: number): number => Math.round(120 + sx * 0.978 - 22);
  const hy = (sy: number): number => Math.round(248 + sy * 0.977 - 22);
  const spotSpecs = [
    { key: 'welfare', sx: 140, sy: 112, label: '福利贴片', color: C.gold, pos: 'bottom' as const, tip: '福利贴片要写清“什么福利、几点开抢、限量多少”，是开场留人与每 20 分钟拉回停留的第一工具。' },
    { key: 'light', sx: 452, sy: 108, label: '主光机位', color: C.pink, pos: 'bottom' as const, tip: '灯光与机位决定“看得清”：主光打亮面部，镜头略高于视线；画面清晰是停留的隐形前提。' },
    { key: 'host', sx: 296, sy: 268, label: '主播讲品', color: C.pinkDeep, pos: 'left' as const, tip: '主播负责讲品与塑价值：一个卖点讲透，用场景与对比佐证，并接住评论区的疑问。' },
    { key: 'card', sx: 730, sy: 144, label: '商品卡', color: C.violet, pos: 'left' as const, tip: '商品卡要一眼看到“品名 + 直播价 + 已售”：价格锚点与销量是最直接的下单推力。' },
    { key: 'comment', sx: 730, sy: 300, label: '评论流', color: C.sky, pos: 'left' as const, tip: '评论区是话术的实时反馈：置顶高频问题，把答案提前讲进话术，能明显减少犹豫。' },
    { key: 'cart', sx: 730, sy: 442, label: '购物车', color: C.mintDeep, pos: 'left' as const, tip: '购物车决定成交的最后一公里：讲解时反复提醒编号与优惠券，开价后 30 秒内催一次结算。' },
  ];
  const roomHotspots = spotSpecs.map((spec) =>
    hotspot({
      id: `live30-p07-hot-${spec.key}`, name: `热点 · ${spec.label}`, x: hx(spec.sx), y: hy(spec.sy), width: 44, height: 44,
      label: spec.label, labelColor: C.ink, labelPosition: spec.pos, color: spec.color, pulse: true,
      tipWidth: 320, tip: spec.tip,
    }),
  );

  const roomQuiz = quiz({
    id: 'live30-p07-quiz', name: '现场判断小测（练习，不计分）', x: 1040, y: 248, width: 760, height: 392,
    prefix: '现场小测 · 不计分',
    question: '开播 5 分钟，在线人数一直往下掉，最该先调整的是？',
    options: [
      { id: 'live30-p07-opt-a', text: '立刻上福利款，并预告下一轮开抢时间', correct: true },
      { id: 'live30-p07-opt-b', text: '继续按原脚本，把爆款讲完', correct: false },
      { id: 'live30-p07-opt-c', text: '把价格改成全店最低，直接清仓', correct: false },
      { id: 'live30-p07-opt-d', text: '关闭评论区，避免负面评论', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'live30_room_quiz',
    explanation: '在线下滑时先保停留：福利款 + 明确的下一轮时间点能把观众留下；等在线回升再讲爆款，转化率更高。',
    correctText: '判断正确！先保停留，再谈成交。',
    wrongText: '再想想：在线人数下滑时，平台最先看的是停留与互动。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, optionBg: '#FBF2F6',
      optionHoverBg: C.pinkPale, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 18, questionSize: 23, radius: 18,
    },
    shadow: SHADOW,
  });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'live30-p07-tip-bg', name: '场景动作速记底板', x: 0, y: 0, width: 760, height: 228, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p07-tip-icon', name: '速记图标', x: 22, y: 20, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p07-tip-title', name: '场景动作速记标题', x: 78, y: 20, width: 540, height: 42, text: '场景动作速记',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p07-tip-body', name: '场景动作速记正文', x: 26, y: 78, width: 708, height: 132,
        text: '留人看「福利贴片」：福利 + 时间点，每 20 分钟出现一次；\n转化看「商品卡」：品名、直播价、已售量三件套；\n互动看「评论流」：置顶高频问题，把答案提前讲进话术。',
        style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.75, wrap: true },
      }),
    ],
    { id: 'live30-p07-tip', name: '场景动作速记卡', x: 1040, y: 658, width: 760, height: 228 },
  );

  const nav = navBar('live30-p07', {
    nextLabel: '下一关：话术配对',
    nextId: 'live30-match',
    hint: '点击画面上的 6 个热点看说明 · 完成右侧小测（练习，不计分） · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p07-footer');

  add(p, k, num, title, sub, deco, roomImage, ...roomHotspots, roomQuiz, tipCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(roomImage, 'zoomIn', { startMode: 'delay', delay: 250, duration: 620 });
  roomHotspots.forEach((node, i) => animate(node, 'pop', { startMode: 'delay', delay: 460 + i * 55, duration: 460 }));
  animate(roomQuiz, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 540 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'float', 360, 5600);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们走进直播间现场。左边画面有 6 个位置，请依次点击热点：① 福利贴片——写清什么福利、几点开抢、限量多少，这是开场留人和每 20 分钟拉回停留的工具；② 主光与机位——画面看不清，用户 3 秒就走；③ 主播——负责讲品与塑价值；④ 商品卡——品名、直播价、已售量三件套；⑤ 评论流——把高频问题置顶，并提前讲进话术；⑥ 购物车——讲解时反复提醒编号与优惠券，开价后 30 秒内催一次结算。右下角是一道不计分的小测：开播 5 分钟在线一直掉，最该先调整什么？正确答案是 A，立刻上福利款并预告下一轮开抢时间——先保停留，再谈成交。',
    goal: '把话术放进直播间现场：认识 6 个关键位置对应的运营动作，并学会在线下滑时的第一反应。',
    points: [
      '福利贴片是留人工具：福利 + 时间点 + 限量，每 20 分钟出现一次。',
      '商品卡呈现品名、直播价、已售量；评论流用于置顶与答疑；购物车负责最后一公里。',
      '在线下滑先上福利款并预告下一轮，稳住停留后再讲爆款。',
      '主光与机位决定画面清晰度，是停留的隐形前提。',
    ],
    question: '为什么“评论区”也算一个运营位置？',
    answer: '因为评论是用户实时的顾虑清单：价格、库存、售后、发货时间；把高频问题置顶并提前讲进话术，能显著减少犹豫。',
    operation: '依次点击画面上的 6 个热点查看说明；完成右侧“现场小测”（练习，不计分）；点击「下一关：话术配对」进入第 8 页；按 F 键切换全屏。',
    transition: '现场动作都看明白了，下一关做一个配对练习：六类话术，各配一句典型例句。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 话术配对
function buildMatchPage(): Page {
  const p = page('live30-match', '话术配对', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p08-kicker', '02 / 配对练习 · MATCH THE SCRIPT');
  const num = pageNum('live30-p08-num', 8);
  const title = pageTitle('live30-p08-title', '话术配对：把六类话术对号入座');
  const sub = pageSub('live30-p08-sub', '把左侧的话术类型与右侧的典型例句一一配对，话术连线全对才能过关。', false, 1480);

  const scriptMatch = matching({
    id: 'live30-p08-match', name: '话术类型与例句连线配对', x: 120, y: 244, width: 1060, height: 632,
    prompt: '连线配对：把左边的话术类型与右边的典型例句对应起来',
    leftTitle: '话术类型', rightTitle: '典型例句',
    pairs: [
      { id: 'live30-p08-pair-1', left: '留人话术', right: '别划走，这双鞋今天直降 60 元' },
      { id: 'live30-p08-pair-2', left: '痛点话术', right: '通勤站一天，脚底像踩了石头？' },
      { id: 'live30-p08-pair-3', left: '价值话术', right: '6000mAh，早八用到晚十' },
      { id: 'live30-p08-pair-4', left: '报价话术', right: '专柜 299，直播间 199' },
      { id: 'live30-p08-pair-5', left: '售后话术', right: '七天无理由，运费险我们出' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'live30_match_script',
    explanation: '留人话术给留下理由；痛点话术说中场景里的麻烦；价值话术把参数讲成好处；报价话术先锚定再给到手价；售后话术用退换与运费险拿掉最后的顾虑。',
    correctText: '话术连线全对！六类话术已经对号入座。',
    wrongText: '还有配对不正确：先看例句里有没有“直降”“专柜价”“运费险”这些关键词。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, activeColor: C.pinkPale,
      correctColor: C.mintDeep, wrongColor: C.red, accent: C.pinkDeep, fontSize: 17, radius: 18,
    },
    shadow: SHADOW,
  });

  const flipOrder = flip({
    id: 'live30-p08-flip', name: '翻转卡 · 为什么先价值后报价', x: 1220, y: 244, width: 580, height: 280,
    radius: 22, titleSize: 22, bodySize: 16.5, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么先讲价值、后报价格？', body: '提示：用户先认可“值这个价”，才会觉得“便宜”。', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '先建立价值锚，再看价格才有惊喜', body: '先讲场景与对比，让用户心里形成“值 299”的锚；再报直播间 199，价格差才会被感知成“赚到”。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'live30-p08-tip-bg', name: '答题锦囊底板', x: 0, y: 0, width: 580, height: 196, radius: 22,
        fill: { type: 'solid', color: C.pinkPale, opacity: 1 }, stroke: { color: C.pinkLine, width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p08-tip-icon', name: '答题锦囊图标', x: 20, y: 18, width: 42, height: 42, icon: 'lightbulb',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFFFFF', opacity: 0.8 }, radius: 12,
      }),
      t({
        id: 'live30-p08-tip-title', name: '答题锦囊标题', x: 74, y: 18, width: 460, height: 40, text: '连线小技巧',
        style: { fontSize: 21, fontWeight: 800, color: C.plum, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p08-tip-body', name: '答题锦囊正文', x: 24, y: 74, width: 532, height: 108,
        text: '先找最有把握的一对（比如带“运费险”的售后话术），连对后再逐个排除；连错可以点「重做」重新连线，本页按 R 键也能正页重置。',
        style: { fontSize: 17, fontWeight: 500, color: '#7A2A4A', lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'live30-p08-tip', name: '答题锦囊卡', x: 1220, y: 546, width: 580, height: 196 },
  );

  const keyBtn = pillBtn({
    id: 'live30-p08-keybtn', name: '关键词速查按钮', label: '关键词速查', x: 1220, y: 770, width: 250, height: 54,
    tone: 'ghost', icon: 'search', iconPosition: 'left', fontSize: 20,
  });
  const keyCard = pillText({
    id: 'live30-p08-keycard', name: '关键词速查卡（初始隐藏）', text: '留人=别划走 · 痛点=场景麻烦 · 价值=参数好处 · 报价=先锚后报 · 售后=运费险',
    x: 1220, y: 840, width: 580, height: 62, bg: C.plum, color: C.onDark, fontSize: 15.5, fontWeight: 600,
  });
  keyCard.visible = false;
  interact(keyBtn, 'click', [act.audio('live30-asset-click', false), act.toggle('live30-p08-keycard', 'rise')]);
  withPop(keyBtn);

  const nav = navBar('live30-p08', {
    nextLabel: '下一关：过品排序',
    nextId: 'live30-order',
    hint: '点击左右两列完成连线，再点「检查配对」提交 · 按 R 键重置本页 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p08-footer');

  add(p, k, num, title, sub, scriptMatch, flipOrder, tipCard, keyBtn, keyCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  addResetKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(scriptMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(flipOrder, 'slideInRight', { startMode: 'delay', delay: 380, duration: 580 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 540 });
  animate(keyBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '现在做一个配对练习。左边是五类话术，右边是五句典型例句，请同学先找最有把握的一对：带“运费险”的一定是售后话术；带“直降”的是留人话术；问“脚底像踩了石头”的是痛点话术；“6000mAh 早八用到晚十”是价值话术；“专柜 299、直播间 199”是报价话术。点左边一张、再点右边一张完成连线，五对连完后点「检查配对」提交。答错会自动给出一级提示，最多三次机会；可以点「重做」重置本题。右侧翻转卡讨论一个高频误区：为什么一定要先讲价值、再报价格？右边下方的「关键词速查」按钮可以随时对照。',
    goal: '通过五组配对，巩固六类话术的识别与应用场景，特别是留人、痛点、价值、报价与售后的区分。',
    points: [
      '留人＝给理由（别划走、直降 60 元）；痛点＝场景里的麻烦；价值＝把参数讲成好处。',
      '报价＝先锚定专柜价再给到手价；售后＝退换与运费险。',
      '先讲价值建立锚点，再报价格才有“赚到”的感觉。',
      '答错看提示、重做不扣首答记录；按 R 键可整页重置。',
    ],
    question: '“专柜 299，直播间 199”为什么比“今天只要 199”更有力？',
    answer: '因为它先建立了 299 的价值锚；没有锚点，199 只是一个数字；有锚点，199 就变成“省了 100 块”。',
    operation: '点击左侧话术类型与右侧例句完成配对，点「检查配对」提交；点「关键词速查」显示或收起速查卡；点翻转卡看答案；按 R 键重置本页，按 F 键全屏；点「下一关：过品排序」进入第 9 页。',
    transition: '能认出话术类型还不够，下一关考顺序：讲一个品，先说什么、后说什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 过品讲解顺序
function buildOrderPage(): Page {
  const p = page('live30-order', '过品讲解顺序', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p09-kicker', '02 / 顺序挑战 · SORT THE PITCH');
  const num = pageNum('live30-p09-num', 9);
  const title = pageTitle('live30-p09-title', '过品六步：先说什么，后说什么');
  const sub = pageSub('live30-p09-sub', '把被打乱的商品讲解步骤拖成正确顺序；顺序对了，转化率才上得来。', false, 1480);

  const orderSort = sortable({
    id: 'live30-p09-sort', name: '过品讲解六步排序', x: 120, y: 244, width: 1020, height: 632,
    prompt: '拖拽排序：按正确的商品讲解顺序排出六步',
    items: [
      { id: 'live30-p09-item-1', text: '抛钩子：点出目标人群与使用场景' },
      { id: 'live30-p09-item-2', text: '讲痛点：说出不解决会怎样' },
      { id: 'live30-p09-item-3', text: '亮卖点：一个核心卖点 + 对比' },
      { id: 'live30-p09-item-4', text: '给证据：实测、检测报告或口碑' },
      { id: 'live30-p09-item-5', text: '报价格：先锚价，再给到手价' },
      { id: 'live30-p09-item-6', text: '催下单：库存倒计时 + 售后承诺' },
    ],
    correctOrder: ['live30-p09-item-1', 'live30-p09-item-2', 'live30-p09-item-3', 'live30-p09-item-4', 'live30-p09-item-5', 'live30-p09-item-6'],
    orientation: 'vertical', shuffle: true, variableName: 'live30_order_script',
    explanation: '顺序：抛钩子 → 讲痛点 → 亮卖点 → 给证据 → 报价格 → 催下单。先让人停下、再让人相信，最后才谈钱。',
    correctText: '排序正确！六步过品节奏已经排好。',
    wrongText: '顺序还不对：先想想“用户为什么要继续听”，再想想“什么时候谈价格”。',
    style: {
      promptColor: C.ink, itemBg: C.card, itemBorder: C.rule, itemTextColor: C.ink, activeBg: C.pinkPale,
      activeBorder: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red, accent: C.pinkDeep, fontSize: 19, radius: 16,
    },
    shadow: SHADOW,
  });

  const flipEvidence = flip({
    id: 'live30-p09-flip', name: '翻转卡 · 先证据再报价', x: 1180, y: 244, width: 620, height: 280,
    radius: 22, titleSize: 22, bodySize: 16.5, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么先给证据，再报价格？', body: '提示：用户不相信参数时，最需要先看到什么？', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '证据让价格显得合理', body: '先亮实测视频或检测报告，用户相信“值这个价”；再报直播间到手价，才会产生“赚到”的感觉。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'live30-p09-tip-bg', name: '节奏提醒底板', x: 0, y: 0, width: 620, height: 228, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p09-tip-icon', name: '节奏提醒图标', x: 22, y: 18, width: 44, height: 44, icon: 'warning',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p09-tip-title', name: '节奏提醒标题', x: 78, y: 18, width: 500, height: 42, text: '讲解节奏三不要',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p09-tip-body', name: '节奏提醒正文', x: 26, y: 76, width: 568, height: 136,
        text: '① 一口气念参数 → 记不住，改成“一个卖点 + 一个场景”；\n② 一次讲五个卖点 → 记不住，抓最痛的那一个；\n③ 没给证据就报价 → 用户只觉得贵。',
        style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'live30-p09-tip', name: '节奏提醒卡', x: 1180, y: 546, width: 620, height: 228 },
  );

  const answerBtn = pillBtn({
    id: 'live30-p09-answerbtn', name: '看标准顺序按钮', label: '看标准顺序', x: 1180, y: 796, width: 246, height: 54,
    tone: 'ghost', icon: 'eye', iconPosition: 'left', fontSize: 20,
  });
  const answerCard = pillText({
    id: 'live30-p09-answercard', name: '标准顺序卡（初始隐藏）', text: '抛钩子 → 讲痛点 → 亮卖点 → 给证据 → 报价格 → 催下单',
    x: 1180, y: 862, width: 620, height: 48, bg: C.plum, color: C.onDark, fontSize: 18, fontWeight: 700,
  });
  answerCard.visible = false;
  interact(answerBtn, 'click', [act.audio('live30-asset-click', false), act.toggle('live30-p09-answercard', 'rise')]);
  withPop(answerBtn);

  const nav = navBar('live30-p09', {
    nextLabel: '下一关：合规找错',
    nextId: 'live30-risk',
    hint: '拖动条目或用上下按钮调整顺序，点「检查顺序」提交 · 按 R 键重置本页 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p09-footer');

  add(p, k, num, title, sub, orderSort, flipEvidence, tipCard, answerBtn, answerCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  addResetKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(orderSort, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(flipEvidence, 'slideInRight', { startMode: 'delay', delay: 380, duration: 580 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 540 });
  animate(answerBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关考“过品顺序”。左边六张卡片被打乱了，请把它们拖成正确顺序，再点「检查顺序」提交。正确的顺序是：先抛钩子，点出目标人群与使用场景；再讲痛点，说出不解决会怎样；然后亮卖点，只讲一个核心卖点并做对比；接着给证据，实测、检测报告或口碑；之后才报价格，先锚定再给到手价；最后催下单，用库存、倒计时和售后承诺收口。为什么“证据”一定要放在“价格”之前？点右边翻转卡：先让用户相信“值这个价”，再报直播间到手价，才会有“赚到”的感觉。下方「看标准顺序」按钮可以随时核对，但建议先自己排一遍，再对照。',
    goal: '通过拖拽排序掌握过品讲解的六步顺序，理解“先建立信任、再谈价格”的转化逻辑。',
    points: [
      '正确顺序：抛钩子 → 讲痛点 → 亮卖点 → 给证据 → 报价格 → 催下单。',
      '一个卖点讲透 + 一个场景，比一口气念五个参数更有效。',
      '证据在前、价格在后，用户才觉得“值这个价”。',
      '催单用库存倒计时 + 售后承诺，给出现在下单的理由。',
    ],
    question: '如果只能保留六步中的三步，你保留哪三步？为什么？',
    answer: '可以保留“抛钩子、给证据、报价格（含催单）”：钩子决定停留，证据决定信任，价格与催单决定成交；也可以保留痛点与价值，说明理由充分即可。',
    operation: '拖动左侧条目排序（或用条目上的移动按钮），点「检查顺序」提交；点「看标准顺序」显示或收起答案；点翻转卡看答案；按 R 键重置本页，按 F 键全屏；点「下一关：合规找错」进入第 10 页。',
    transition: '顺序对了，最后一步是守住底线：下一关在四句话里找出两句会踩线的口播。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 合规红线
function buildRiskPage(): Page {
  const p = page('live30-risk', '合规找错', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p10-kicker', '02 / 合规找错 · RISK CHECK');
  const num = pageNum('live30-p10-num', 10);
  const title = pageTitle('live30-p10-title', '合规红线：四句口播，哪两句会踩线？');
  const sub = pageSub('live30-p10-sub', '逐句点检四句口播：安全的亮绿灯，踩线的亮红灯并给出改写；找出全部 2 处踩线即可通关。', false, 1020);
  const foundText = t({
    id: 'live30-p10-found', name: '踩线话术计数（动态）', x: 1160, y: 176, width: 640, height: 36,
    text: '已找到踩线话术：{{live30_risk_found}} / 2',
    style: { fontSize: 20, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const riskRows = [
    {
      key: 'lowest', risky: true,
      sentence: '「这款保温杯全网最低价，错过今天再也没有！」',
      verdict: '✗ 踩线：出现「全网最低」极限词，「再也没有」属于虚假紧迫。改写：今天直播到手价 99 元，活动截至 24:00。',
      flag: 'live30_risk_1',
    },
    {
      key: 'spec', risky: false,
      sentence: '「500ml 容量，24 小时保温，内胆是 316 不锈钢。」',
      verdict: '✓ 安全：只陈述规格与材质，没有绝对化用语，也没有功效承诺。',
      flag: '',
    },
    {
      key: 'cure', risky: true,
      sentence: '「用了三天，失眠和颈椎病都好了！」',
      verdict: '✗ 踩线：普通商品不得宣称治疗功效，属于虚假宣传。改写：只说真实使用感受，并说明个体体验差异。',
      flag: 'live30_risk_2',
    },
    {
      key: 'service', risky: false,
      sentence: '「七天无理由退货，运费险由我们承担。」',
      verdict: '✓ 安全：如实描述售后政策，与店铺规则保持一致。',
      flag: '',
    },
  ];

  const rowCards: GroupNode[] = [];

  riskRows.forEach((row, i) => {
    const y = 244 + i * 152;
    const verdict = t({
      id: `live30-p10-verdict-${i + 1}`, name: `口播 ${i + 1} 点检结论（初始隐藏）`, x: 24, y: 80, width: 804, height: 54,
      text: row.verdict,
      style: { fontSize: 16.2, fontWeight: 600, color: row.risky ? C.red : C.mintDeep, valign: 'middle', lineHeight: 1.4, wrap: true },
    });
    verdict.visible = false;
    const checkBtn = pillBtn({
      id: `live30-p10-check-${i + 1}`, name: `口播 ${i + 1} 点检按钮`, label: '点检', x: 848, y: 38, width: 126, height: 54,
      tone: 'primary', icon: 'search', iconPosition: 'left', fontSize: 20,
    });
    withPop(checkBtn);
    if (row.risky) {
      interact(checkBtn, 'click', [
        act.audio('live30-asset-click', false),
        act.toggle(verdict.id, 'fade'),
        act.branch(
          when(row.flag, 'eq', '0'),
          [
            act.setVar(row.flag, '1'),
            act.addVar('live30_risk_found', '1'),
            act.branch(when('live30_risk_found', 'gte', '2'), [
              act.show('live30-p10-ok', 'pop'),
              act.show('live30-p10-confetti', 'none'),
              act.audio('live30-asset-success', false),
            ]),
          ],
          [],
        ),
      ]);
    } else {
      interact(checkBtn, 'click', [act.audio('live30-asset-click', false), act.toggle(verdict.id, 'fade')]);
    }

    rowCards.push(
      group(
        [
          shape('roundRect', {
            id: `live30-p10-row${i + 1}-bg`, name: `口播 ${i + 1} 卡片底板`, x: 0, y: 0, width: 1000, height: 136, radius: 22,
            fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SOFT_SHADOW,
          }),
          pillText({
            id: `live30-p10-row${i + 1}-tag`, text: `口播 0${i + 1}`, x: 24, y: 12, width: 84, height: 26,
            bg: '#F7E6EE', color: C.pinkDeep, fontSize: 14, fontWeight: 700,
          }),
          t({
            id: `live30-p10-row${i + 1}-text`, name: `口播 ${i + 1} 原文`, x: 24, y: 46, width: 804, height: 36,
            text: row.sentence,
            style: { fontSize: 20.5, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
          }),
          verdict,
          checkBtn,
        ],
        { id: `live30-p10-row${i + 1}`, name: `口播 ${i + 1} 点检卡`, x: 120, y, width: 1000, height: 136 },
      ),
    );
  });

  const okBanner = bannerCard({
    id: 'live30-p10-ok', name: '合规通关横幅', x: 120, y: 852, width: 800, height: 62,
    bg: C.mintPale, border: '#8EDCCB', icon: 'check', iconColor: C.mintDeep, iconBg: '#FFFFFF',
    text: '合规通关！两处踩线话术都已找出来，记得按规范改写。', textColor: '#0B5E4D', fontSize: 19, visible: false,
  });

  const resetBtn = pillBtn({
    id: 'live30-p10-reset', name: '重置点检按钮', label: '重置点检', x: 940, y: 856, width: 180, height: 54,
    tone: 'ghost', icon: 'refresh', iconPosition: 'left', fontSize: 19,
  });
  interact(resetBtn, 'click', [
    act.setVar('live30_risk_found', '0'),
    act.setVar('live30_risk_1', '0'),
    act.setVar('live30_risk_2', '0'),
    act.hide('live30-p10-ok', 'none'),
    act.hide('live30-p10-confetti', 'none'),
    act.resetPage(),
  ]);
  withPop(resetBtn);

  const riskBlank = fillBlank({
    id: 'live30-p10-blank', name: '合规填空（计分）', x: 1140, y: 244, width: 660, height: 388,
    prefix: '合规三问 · 填空',
    question: '口播不得使用「最」「第一」等 ____ 用语；功效宣称要有 ____ 支撑。',
    blanks: [
      { id: 'live30-p10-blank-1', label: '第 1 空 · 和「最」「第一」有关的词', placeholder: '两个字', answers: ['绝对化', '绝对化用语', '极限'], width: 150 },
      { id: 'live30-p10-blank-2', label: '第 2 空 · 功效宣称必须拿出的东西', placeholder: '两个字', answers: ['证据', '依据', '检测报告', '实验数据'], width: 150 },
    ],
    explanation: '广告法与平台规则禁止使用「最」「第一」「国家级」等绝对化用语；功效类宣称必须有检测报告或实验数据等证据。',
    correctText: '两空全对！合规底线记住了。',
    wrongText: '再想想：第一个空和“最、第一”有关，第二个空是功效宣称必须拿出的东西。',
    variableName: 'live30_risk_blank',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, inputBg: '#FBF2F6',
      inputBorder: C.pinkLine, focusColor: C.pinkDeep, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 18, questionSize: 22, radius: 20,
    },
    shadow: SHADOW,
  });

  const selfCheck = group(
    [
      shape('roundRect', {
        id: 'live30-p10-self-bg', name: '合规自检底板', x: 0, y: 0, width: 660, height: 250, radius: 22,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p10-self-icon', name: '合规自检图标', x: 22, y: 18, width: 44, height: 44, icon: 'shield',
        color: C.mintDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.mintPale }, radius: 13,
      }),
      t({
        id: 'live30-p10-self-title', name: '合规三问标题', x: 78, y: 18, width: 520, height: 42, text: '合规三问自检',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p10-self-body', name: '合规三问正文', x: 24, y: 72, width: 612, height: 104,
        text: '① 有没有「最」「第一」「国家级」这类词？\n② 功效宣称有没有检测报告或实验数据？\n③ 限时限量有没有写清活动规则与期限？',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: 'live30-p10-self-rewrite', name: '合规改写示范（初始隐藏）', x: 24, y: 72, width: 612, height: 104,
        text: '改写示范：「全网最低价，最后 3 单」→「今天直播到手价 99 元，本场限量 30 单，活动截至 24:00，售完即止」。',
        style: { fontSize: 17, fontWeight: 600, color: C.goldInk, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'live30-p10-self', name: '合规三问自检卡', x: 1140, y: 654, width: 660, height: 250 },
  );
  const rewriteText = selfCheck.children.find((child) => child.id === 'live30-p10-self-rewrite') as TextNode;
  rewriteText.visible = false;

  const rewriteBtn = pillBtn({
    id: 'live30-p10-rewrite-btn', name: '看合规改写按钮', label: '看合规改写示范', x: 1164, y: 838, width: 300, height: 48,
    tone: 'ghost', icon: 'edit', iconPosition: 'left', fontSize: 19,
  });
  interact(rewriteBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.toggle('live30-p10-self-body', 'fade'),
    act.toggle('live30-p10-self-rewrite', 'fade'),
  ]);
  withPop(rewriteBtn);

  const confetti = effect({
    id: 'live30-p10-confetti', name: '合规通关彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 44, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p10', {
    nextLabel: '下一章：货盘篇',
    nextId: 'live30-ch3',
    hint: '逐句点击「点检」按钮找错 · 完成右侧合规填空（计分） · 按 R 键重置本页 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p10-footer');

  add(p, k, num, title, sub, foundText, ...rowCards, okBanner, resetBtn, riskBlank, selfCheck, rewriteBtn, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  addResetKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_risk_found', '0'),
    act.setVar('live30_risk_1', '0'),
    act.setVar('live30_risk_2', '0'),
    act.hide('live30-p10-ok', 'none'),
    act.hide('live30-p10-confetti', 'none'),
  ]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(foundText, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  rowCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 55, duration: 520 }));
  animate(riskBlank, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(selfCheck, 'riseIn', { startMode: 'delay', delay: 460, duration: 540 });
  animate(rewriteBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 480 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是“合规找错”。左边四句口播，请逐句点「点检」：第 1 句“全网最低价，错过今天再也没有”——踩线，出现「全网最低」极限词，而且“再也没有”属于虚假紧迫；第 2 句只说容量、保温时长和材质——安全；第 3 句说“失眠和颈椎病都好了”——踩线，普通商品不能宣称治疗功效，属于虚假宣传；第 4 句“七天无理由退货、运费险我们承担”——安全。找出 2 处踩线会触发合规通关彩带。右边是一道计分填空题：口播不得使用「最」「第一」等绝对化用语，功效宣称要有证据支撑。最下面的卡可以切换「合规三问自检」和「改写示范」，请学生记住：不知道怎么说的时候，先说事实、再给证据、把规则写清楚。',
    goal: '识别直播口播中的合规红线（绝对化用语、虚假功效、虚假紧迫），掌握合规改写方法。',
    points: [
      '「最」「第一」「国家级」等属于绝对化用语，口播与贴片都不能出现。',
      '普通商品不得宣称治疗功效，功效需要检测报告或实验数据支撑。',
      '限时限量必须明示活动规则与期限，不能写“随时取消”“再也没有”。',
      '合规改写：把绝对化表述换成具体价格、具体数量与具体时间。',
    ],
    question: '“今天只有 3 单”这句话在什么情况下是合规的？',
    answer: '当库存与活动规则真实、可查，并且明确说明“售完即止”的活动条件时，属于真实促销信息；如果是虚构库存逼单，则属于虚假宣传。',
    operation: '依次点击四句口播右侧的「点检」按钮查看结论，找出 2 处踩线；完成右侧填空（计分题，有三级提示）；点「看合规改写示范」切换自检 / 改写内容；点「重置点检」或按 R 键重置；按 F 键全屏；点「下一章：货盘篇」进入第 11 页。',
    transition: '话术说得再好，货盘没排好也卖不出量——下一章我们进入货盘篇。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 货盘结构
/** 图表通用选项：白底圆角卡片、玫粉主色板 */
const CHART_BASE = {
  palette: [C.pink, C.plum, C.gold, C.violet, C.mint, C.sky],
  showLegend: false,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: null,
  smooth: false,
  radarShape: 'polygon' as const,
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 15,
  titleSize: 20,
  titleColor: C.ink,
  textColor: C.body,
  axisColor: C.rule,
  gridColor: '#F3E3EB',
  barRadius: 8,
  donutInner: 0.58,
  background: C.card,
  radius: 22,
  padding: 22,
  legendPosition: 'top' as const,
};

function buildPalletPage(): Page {
  const p = page('live30-pallet', '货盘结构', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p12-kicker', '03 / 货盘结构 · THE LINEUP');
  const num = pageNum('live30-p12-num', 12);
  const title = pageTitle('live30-p12-title', '货盘结构：引流、爆款、利润、福利，各司其职');
  const sub = pageSub('live30-p12-sub', '一场 90 分钟直播通常准备 3–5 个引流款、2–3 个爆款、2–3 个利润款与若干福利款。', false, 1480);
  const deco = icon({ id: 'live30-p12-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const shareChart = chart({
    id: 'live30-p12-chart', name: '示例场次成交构成环形图', x: 120, y: 244, width: 600, height: 392,
    chartType: 'donut', title: '示例场次成交构成（%）',
    categories: ['爆款', '利润款', '引流款', '福利款'],
    series: [{ name: '成交占比', values: [52, 26, 14, 8], color: C.pink }],
    options: { ...CHART_BASE, showLegend: true, showValues: true, showGrid: false, showAxis: false, valueSuffix: '%', fontSize: 15, titleSize: 19, legendPosition: 'bottom', donutInner: 0.58, padding: 18, radius: 22 },
    shadow: SHADOW,
  });
  const chartHot = hotspot({
    id: 'live30-p12-hot', name: '热点 · 成交占比', x: 398, y: 286, width: 44, height: 44,
    label: '成交占比', labelColor: C.ink, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 320,
    tip: '示例场次中爆款贡献 52% 成交额，利润款 26%，引流款 14%，福利款 8%：成交主力是爆款，但毛利要靠利润款。',
  });

  const goodsTable = table({
    id: 'live30-p12-table', name: '四类货品分工表', x: 736, y: 244, width: 652, height: 392,
    columns: ['货品类型', '任务', '毛利', '排品位置'],
    rows: [
      ['引流款', '拉停留、拉互动', '低', '开场 & 每 20 分钟'],
      ['爆款', '冲成交、做 GMV', '中', '流量高峰前后'],
      ['利润款', '提毛利、做利润', '高', '爆款成交后承接'],
      ['福利款', '做停留、做粉丝', '极低', '福袋 & 整点'],
      ['形象款', '立品牌、做收藏', '高', '下播前预告'],
    ],
    columnWeights: [0.95, 1.35, 0.55, 1.45],
    style: {
      headerBg: C.plum, headerColor: C.onDark, rowBg: C.card, altRowBg: '#FBF2F6', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 15.5, headerFontSize: 15.5, paddingX: 13, rowHeight: 54, headerHeight: 48, radius: 16, align: 'left',
    },
    shadow: SHADOW,
  });

  const flipLimit = flip({
    id: 'live30-p12-flip-limit', name: '翻转卡 · 引流款为什么要限购', x: 1404, y: 244, width: 396, height: 190,
    radius: 20, titleSize: 19, bodySize: 14.5, hint: '点击翻面', shadow: SHADOW,
    front: { title: '引流款为什么要限购 1 件？', body: '提示：如果让所有人敞开买会怎样？', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '防止羊毛党，留住真用户', body: '引流款毛利低，限购能防止被买空，把优惠留给真正会买爆款的用户，也能把停留时间拉长。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });
  const flipProfit = flip({
    id: 'live30-p12-flip-profit', name: '翻转卡 · 利润款什么时候上', x: 1404, y: 446, width: 396, height: 190,
    radius: 20, titleSize: 19, bodySize: 14.5, hint: '点击翻面', shadow: SHADOW,
    front: { title: '利润款什么时候上？', body: '提示：用户什么时候最愿意“升级”？', background: C.gold, color: C.ink, accent: C.plum },
    back: { title: '爆款成交后，用“同厂不同配”承接', body: '爆款刚成交，用户对主播刚建立信任；这时讲升级款，用材质、容量或套装做对比，承接利润。', background: C.plumDeep, color: C.onDark, accent: C.gold },
  });

  const rhythmChips = [
    { text: '0–10 分 · 引流开场', bg: C.pinkPale, color: C.pinkDeep },
    { text: '10–30 分 · 爆款 1', bg: C.plum, color: C.onDark },
    { text: '30–45 分 · 利润承接', bg: C.goldPale, color: C.goldInk },
    { text: '45–60 分 · 福利互动', bg: C.pinkPale, color: C.pinkDeep },
    { text: '60–80 分 · 爆款 2', bg: C.plum, color: C.onDark },
    { text: '80–90 分 · 返场加推', bg: C.goldPale, color: C.goldInk },
  ];
  const rhythmCard = group(
    [
      shape('roundRect', {
        id: 'live30-p12-rhythm-bg', name: '排品节奏底板', x: 0, y: 0, width: 1680, height: 224, radius: 24,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p12-rhythm-icon', name: '排品节奏图标', x: 24, y: 16, width: 44, height: 44, icon: 'clock',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p12-rhythm-title', name: '排品节奏标题', x: 80, y: 16, width: 700, height: 44, text: '示例 90 分钟排品节奏',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...rhythmChips.map((chip, i) =>
        pillText({
          id: `live30-p12-rhythm-chip-${i + 1}`, text: chip.text, x: 24 + i * 272, y: 82, width: 250, height: 44,
          bg: chip.bg, color: chip.color, fontSize: 17, fontWeight: 700,
        }),
      ),
      t({
        id: 'live30-p12-rhythm-note', name: '排品节奏读法', x: 24, y: 148, width: 1626, height: 48,
        text: '读法：开场用引流款拉停留 → 前段爆款冲成交 → 利润款承接 → 福利款做互动 → 再冲一次爆款 → 返场收尾；每个时间段都对应一类货品与一个目标。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: 'live30-p12-rhythm', name: '90 分钟排品节奏卡', x: 120, y: 662, width: 1680, height: 224 },
  );

  const nav = navBar('live30-p12', {
    nextLabel: '下一关：配比实验室',
    nextId: 'live30-palletlab',
    hint: '点击环形图上的热点看成交结构 · 点翻转卡看答案 · 对照排品节奏表 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p12-footer');

  add(p, k, num, title, sub, deco, shareChart, chartHot, goodsTable, flipLimit, flipProfit, rhythmCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(shareChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1000 });
  animate(chartHot, 'pop', { startMode: 'delay', delay: 560, duration: 460 });
  animate(goodsTable, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(flipLimit, 'slideInRight', { startMode: 'delay', delay: 440, duration: 560 });
  animate(flipProfit, 'slideInRight', { startMode: 'delay', delay: 500, duration: 560 });
  animate(rhythmCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看货盘结构。先看左边的环形图：这是一场示例直播的成交构成——爆款贡献 52%，利润款 26%，引流款 14%，福利款 8%。点击图上的热点可以看到解读：成交主力是爆款，但毛利要靠利润款。中间这张表把四类货品的分工写清楚了：引流款拉停留、拉互动，毛利低，适合开场和每 20 分钟出现一次；爆款冲成交、做 GMV，放在流量高峰前后；利润款提毛利，在爆款成交后承接；福利款做停留、做粉丝，放在福袋和整点；还有形象款，用来立品牌和收藏，放在下播前预告。最下面是 90 分钟排品节奏示例：0–10 分钟引流开场，10–30 分钟爆款 1，30–45 分钟利润承接，45–60 分钟福利互动，60–80 分钟爆款 2，80–90 分钟返场加推。右边两张翻转卡回答了“引流款为什么限购”和“利润款什么时候上”。',
    goal: '掌握四类货品的分工与排品位置，理解 90 分钟直播的排品节奏。',
    points: [
      '四类货品：引流款拉停留、爆款打成交、利润款保毛利、福利款做互动（另有形象款立品牌）。',
      '示例成交构成：爆款 52%、利润款 26%、引流款 14%、福利款 8%。',
      '90 分钟节奏：引流开场 → 爆款 1 → 利润承接 → 福利互动 → 爆款 2 → 返场加推。',
      '引流款限购防羊毛党；利润款在爆款成交后承接。',
    ],
    question: '为什么利润款要放在爆款之后，而不是开场就讲？',
    answer: '因为开场的用户信任还没建立、价格敏感度高；爆款成交会制造“有人买、值得买”的氛围，此时讲升级款更容易被接受。',
    operation: '点击环形图上的热点查看成交结构解读；点击两张翻转卡翻面；阅读排品节奏卡；点击「下一关：配比实验室」进入第 13 页；按 F 键全屏。',
    transition: '看懂了结构，下一关请你亲手调一调配比：三条滑块，试试能不能既不缺流量又不缺利润。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 排品配比实验室
function buildPalletLabPage(): Page {
  const p = page('live30-palletlab', '排品配比实验室', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p13-kicker', '03 / 配比实验 · MIX LAB');
  const num = pageNum('live30-p13-num', 13);
  const title = pageTitle('live30-p13-title', '排品配比实验室：拖三条滑块，调出均衡货盘');
  const sub = pageSub('live30-p13-sub', '拖动引流款、爆款、利润款占比，点击「检验配比」看这套货盘能不能既拉人又赚钱。', false, 1480);
  const deco = icon({ id: 'live30-p13-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const panel = shape('roundRect', {
    id: 'live30-p13-panel', name: '滑块面板底板', x: 120, y: 244, width: 840, height: 404, radius: 26,
    fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
  });
  const trafficSlider = slider({
    id: 'live30-p13-slider-traffic', name: '引流款占比滑块', x: 160, y: 292, width: 760, height: 100,
    label: '引流款占比', min: 0, max: 60, step: 5, value: 20, unit: '%', decimals: 0, showValue: true,
    variableName: 'live30_pal_traffic', syncFromVariable: true, trackColor: C.track, fillColor: C.gold, thumbColor: C.plum, textColor: C.ink, fontSize: 21,
  });
  const heroSlider = slider({
    id: 'live30-p13-slider-hero', name: '爆款占比滑块', x: 160, y: 396, width: 760, height: 100,
    label: '爆款占比', min: 20, max: 80, step: 5, value: 40, unit: '%', decimals: 0, showValue: true,
    variableName: 'live30_pal_hero', syncFromVariable: true, trackColor: C.track, fillColor: C.pink, thumbColor: C.plum, textColor: C.ink, fontSize: 21,
  });
  const profitSlider = slider({
    id: 'live30-p13-slider-profit', name: '利润款占比滑块', x: 160, y: 500, width: 760, height: 100,
    label: '利润款占比', min: 0, max: 50, step: 5, value: 20, unit: '%', decimals: 0, showValue: true,
    variableName: 'live30_pal_profit', syncFromVariable: true, trackColor: C.track, fillColor: C.violet, thumbColor: C.plum, textColor: C.ink, fontSize: 21,
  });

  const readout = t({
    id: 'live30-p13-readout', name: '当前配比读数（动态）', x: 120, y: 660, width: 840, height: 52,
    text: '当前配比：引流 {{live30_pal_traffic}}% · 爆款 {{live30_pal_hero}}% · 利润 {{live30_pal_profit}}%',
    style: { fontSize: 24, fontWeight: 700, color: C.plum, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const checkBtn = pillBtn({ id: 'live30-p13-check', name: '检验配比按钮', label: '检验配比', x: 120, y: 730, width: 240, height: 58, tone: 'pink', icon: 'check', iconPosition: 'left', fontSize: 23 });
  const resetBtn = pillBtn({ id: 'live30-p13-reset', name: '重置配比按钮', label: '重置', x: 382, y: 732, width: 176, height: 54, tone: 'ghost', icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const opsHint = t({
    id: 'live30-p13-ops-hint', name: '实验操作提示', x: 584, y: 742, width: 380, height: 34,
    text: '先拖滑块，再点「检验配比」',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const verdicts = [
    { key: 'v0', text: '拖动左侧三条滑块，把引流款、爆款、利润款调到你觉得合理的比例，再点「检验配比」。', color: C.body, visible: true },
    { key: 'vA', text: '✓ 节奏均衡：引流款拉停留，爆款打成交，利润款保毛利——这套货盘可以开播了。', color: C.mintDeep, visible: false },
    { key: 'vB', text: '✗ 爆款占比不足（低于 40%）：成交缺主力。建议把爆款提到 40% 以上，用来冲成交。', color: C.red, visible: false },
    { key: 'vC', text: '✗ 引流款不足（低于 15%）：新观众进不来，停留也拉不住。建议引流款至少 15%。', color: C.red, visible: false },
    { key: 'vD', text: '✗ 利润款不足（低于 15%）：卖得热闹但不赚钱。建议利润款至少 15%。', color: C.red, visible: false },
  ];
  const verdictNodes = verdicts.map((item) => {
    const node = t({
      id: `live30-p13-${item.key}`, name: `配比检验结论 ${item.key}`, x: 26, y: 78, width: 738, height: 176, text: item.text,
      style: { fontSize: 19, fontWeight: 600, color: item.color, lineHeight: 1.6, wrap: true },
    });
    if (!item.visible) node.visible = false;
    return node;
  });
  const verdictCard = group(
    [
      shape('roundRect', {
        id: 'live30-p13-verdict-bg', name: '配比检验结果底板', x: 0, y: 0, width: 790, height: 276, radius: 26,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p13-verdict-icon', name: '配比检验图标', x: 24, y: 18, width: 46, height: 46, icon: 'target',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p13-verdict-title', name: '配比检验标题', x: 82, y: 18, width: 500, height: 44, text: '配比检验结果',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...verdictNodes,
    ],
    { id: 'live30-p13-verdict', name: '配比检验结果卡', x: 1010, y: 244, width: 790, height: 276 },
  );

  const refCard = group(
    [
      shape('roundRect', {
        id: 'live30-p13-ref-bg', name: '配比参考底板', x: 0, y: 0, width: 790, height: 196, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p13-ref-icon', name: '配比参考图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p13-ref-title', name: '配比参考标题', x: 78, y: 18, width: 540, height: 42, text: '配比参考（成熟账号 · 示例）',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p13-ref-body', name: '配比参考正文', x: 26, y: 76, width: 738, height: 104,
        text: '引流款 15–25% · 爆款 40–55% · 利润款 15–25% · 福利款预留 2–3 个坑位；\n新号可先调高引流款，再逐步把爆款占比提上来。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.goldInk, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'live30-p13-ref', name: '配比参考卡', x: 1010, y: 540, width: 790, height: 196 },
  );
  const refHot = hotspot({
    id: 'live30-p13-hot', name: '热点 · 为什么没有固定比例', x: 1732, y: 556, width: 44, height: 44,
    label: '为什么没有固定比例', labelColor: C.ink, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 320,
    tip: '品类、客单价、账号阶段不同，最优配比也不同；参考区间只是起点，要用每场复盘的数据微调。',
  });

  const confetti = effect({
    id: 'live30-p13-confetti', name: '配比均衡彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 44, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p13', {
    nextLabel: '下一关：秒杀连点',
    nextId: 'live30-flash',
    hint: '拖动三条滑块调比例 · 点「检验配比」看结果 · 点「重置」恢复初始配比 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p13-footer');

  add(p, k, num, title, sub, deco, panel, trafficSlider, heroSlider, profitSlider, readout, checkBtn, resetBtn, opsHint, verdictCard, refCard, refHot, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_pal_traffic', '20'),
    act.setVar('live30_pal_hero', '40'),
    act.setVar('live30_pal_profit', '20'),
    act.hide('live30-p13-vA', 'none'),
    act.hide('live30-p13-vB', 'none'),
    act.hide('live30-p13-vC', 'none'),
    act.hide('live30-p13-vD', 'none'),
    act.show('live30-p13-v0', 'none'),
    act.hide('live30-p13-confetti', 'none'),
  ]);

  interact(checkBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.hide('live30-p13-v0', 'none'),
    act.hide('live30-p13-vA', 'none'),
    act.hide('live30-p13-vB', 'none'),
    act.hide('live30-p13-vC', 'none'),
    act.hide('live30-p13-vD', 'none'),
    act.branch(
      when('live30_pal_hero', 'gte', '40'),
      [
        act.branch(
          when('live30_pal_traffic', 'gte', '15'),
          [
            act.branch(
              when('live30_pal_profit', 'gte', '15'),
              [
                act.show('live30-p13-vA', 'pop'),
                act.show('live30-p13-confetti', 'none'),
                act.audio('live30-asset-success', false),
              ],
              [act.show('live30-p13-vD', 'pop'), act.audio('live30-asset-alert', false)],
            ),
          ],
          [act.show('live30-p13-vC', 'pop'), act.audio('live30-asset-alert', false)],
        ),
      ],
      [act.show('live30-p13-vB', 'pop'), act.audio('live30-asset-alert', false)],
    ),
  ]);
  withPop(checkBtn);

  interact(resetBtn, 'click', [
    act.setVar('live30_pal_traffic', '20'),
    act.setVar('live30_pal_hero', '40'),
    act.setVar('live30_pal_profit', '20'),
    act.hide('live30-p13-confetti', 'none'),
    act.resetPage(),
  ]);
  withPop(resetBtn);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(trafficSlider, 'riseIn', { startMode: 'delay', delay: 320, duration: 520 });
  animate(heroSlider, 'riseIn', { startMode: 'delay', delay: 370, duration: 520 });
  animate(profitSlider, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(readout, 'fadeIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 540, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 460 });
  animate(opsHint, 'fadeIn', { startMode: 'delay', delay: 620, duration: 420 });
  animate(verdictCard, 'slideInRight', { startMode: 'delay', delay: 380, duration: 600 });
  animate(refCard, 'slideInRight', { startMode: 'delay', delay: 480, duration: 580 });
  animate(refHot, 'pop', { startMode: 'delay', delay: 620, duration: 460 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是配比实验室，请同学上来拖三条滑块：引流款占比、爆款占比、利润款占比，下方的动态读数会实时变化。调好之后点「检验配比」，系统会按规则判断：爆款占比至少 40%，否则成交缺主力；引流款至少 15%，否则拉不住停留；利润款至少 15%，否则卖得热闹不赚钱；三条都满足就是“节奏均衡”，会弹出彩带。右侧的配比参考给的是成熟账号的示例区间：引流款 15–25%、爆款 40–55%、利润款 15–25%；新号可以先把引流款调高，再逐步把爆款提上来。点击配比参考卡右上角的热点，看“为什么没有固定比例”。想重来点「重置」，滑块和变量都会回到初始值。',
    goal: '通过滑块模拟理解货盘配比的约束：爆款要够、引流款不能缺、利润款要保底，并学会用数据检验配比。',
    points: [
      '检验规则：爆款 ≥ 40%、引流款 ≥ 15%、利润款 ≥ 15%，三条都满足即“节奏均衡”。',
      '参考区间：引流款 15–25%、爆款 40–55%、利润款 15–25%。',
      '新号先拉高引流款，成熟号逐步提高爆款占比。',
      '配比没有标准答案，要用每场复盘的数据微调。',
    ],
    question: '如果三条滑块只能调一个，你会先调哪一个？为什么？',
    answer: '多数情况先调爆款：它决定成交主力；但若引流款低于 15%，新观众进不来，先补引流也合理。关键是看当前最大的短板。',
    operation: '拖动三条滑块调整占比，观察动态读数；点「检验配比」看条件分支给出的结论与彩带；点「重置」恢复初始配比；点右上角热点看提示；按 F 键全屏；点「下一关：秒杀连点」进入第 14 页。',
    transition: '货盘配好了，下一关拼手速：30 秒内把 10 件限量库存全部抢空。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 秒杀连点挑战
function buildFlashPage(): Page {
  const p = page('live30-flash', '上链接秒杀连点挑战', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p14-kicker', '03 / 节奏挑战 · FLASH SALE');
  const num = pageNum('live30-p14-num', 14);
  const title = pageTitle('live30-p14-title', '上链接！秒杀连点挑战');
  const sub = pageSub('live30-p14-sub', '30 秒内把 10 件限量库存全部抢空：每点一次「立即抢购」计数 +1，抢空即通关。', false, 1020);
  const progressText = t({
    id: 'live30-p14-progress', name: '抢购计数（动态）', x: 1160, y: 176, width: 640, height: 36,
    text: '已抢 {{live30_flash_hits}} / 10 件',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const buyBtn = pillBtn({
    id: 'live30-p14-buy', name: '立即抢购按钮', label: '立即抢购 +1', x: 230, y: 362, width: 400, height: 94,
    tone: 'pink', icon: 'zap', iconPosition: 'left', fontSize: 34, hoverEffect: 'scale',
  });
  withPop(buyBtn, 260);
  interact(buyBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.addVar('live30_flash_hits', '1'),
    act.branch(when('live30_flash_hits', 'gte', '10'), [
      act.hide(buyBtn.id, 'pop'),
      act.show('live30-p14-ok', 'pop'),
      act.show('live30-p14-confetti', 'none'),
      act.audio('live30-asset-success', false),
    ]),
  ]);

  const stageGlow = shape('ellipse', {
    id: 'live30-p14-glow', name: '舞台光晕', x: 520, y: 24, width: 320, height: 320,
    fill: { type: 'solid', color: C.pink, opacity: 0.16 },
  });
  const stage = group(
    [
      shape('roundRect', {
        id: 'live30-p14-stage-bg', name: '抢购台底板', x: 0, y: 0, width: 860, height: 560, radius: 30,
        fill: { type: 'linear', color: '#4A1135', color2: '#2A071E', angle: 150, opacity: 1 },
        stroke: { color: C.pink, width: 2 }, shadow: DARK_SHADOW,
      }),
      stageGlow,
      pillText({ id: 'live30-p14-tag', text: '限时秒杀 · 20:00 场', x: 34, y: 28, width: 226, height: 40, bg: C.pink, color: C.ink, fontSize: 18, fontWeight: 700 }),
      t({
        id: 'live30-p14-goods', name: '秒杀商品名', x: 34, y: 84, width: 500, height: 44, text: '轻氧保温杯 500ml',
        style: { fontSize: 30, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-stock', name: '剩余库存（动态）', x: 540, y: 84, width: 290, height: 44, text: '剩余库存：{{10 - live30_flash_hits}} 件',
        style: { fontSize: 20, fontWeight: 700, color: C.pinkSoft, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-price', name: '秒杀价', x: 34, y: 140, width: 300, height: 112, text: '¥59',
        style: { fontFamily: SERIF_FONT, fontSize: 96, fontWeight: 900, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.1 },
      }),
      t({
        id: 'live30-p14-orig', name: '原价', x: 320, y: 168, width: 220, height: 36, text: '原价 ¥129',
        style: { fontSize: 22, fontWeight: 600, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-limit', name: '限购说明', x: 320, y: 208, width: 400, height: 32, text: '限量 10 件 · 每 ID 限购 1 件',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-stephint', name: '抢购操作提示', x: 34, y: 478, width: 792, height: 32, text: '点一次记 1 件 · 抢空 10 件即通关 · 可点「再来一轮」重玩',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      buyBtn,
    ],
    { id: 'live30-p14-stage', name: '秒杀抢购台', x: 120, y: 244, width: 860, height: 560 },
  );

  const flashTimer = timer({
    id: 'live30-p14-timer', name: '30 秒抢购倒计时', x: 1050, y: 244, width: 300, height: 160,
    mode: 'countdown', duration: 30, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.plum, bg: C.card, borderColor: C.rule, accent: C.pinkDeep, fontSize: 42, radius: 22 },
    shadow: SHADOW,
  });

  const reportCard = group(
    [
      shape('roundRect', {
        id: 'live30-p14-report-bg', name: '抢购战报底板', x: 0, y: 0, width: 430, height: 160, radius: 22,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p14-report-icon', name: '抢购战报图标', x: 22, y: 20, width: 44, height: 44, icon: 'zap',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p14-report-title', name: '抢购战报标题', x: 78, y: 20, width: 320, height: 42, text: '抢购战报',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-report-text', name: '抢购战报动态文案', x: 24, y: 78, width: 382, height: 64,
        text: '{{live30_flash_hits >= 10 ? "库存清零，完美通关！" : live30_flash_hits >= 5 ? "过半啦，手感火热！" : "点计时器，然后开始连点"}}',
        style: { fontSize: 18, fontWeight: 600, color: C.pinkDeep, valign: 'middle', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'live30-p14-report', name: '抢购战报卡', x: 1370, y: 244, width: 430, height: 160 },
  );

  const rulesCard = group(
    [
      shape('roundRect', {
        id: 'live30-p14-rules-bg', name: '秒杀规则底板', x: 0, y: 0, width: 750, height: 196, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p14-rules-icon', name: '秒杀规则图标', x: 22, y: 18, width: 44, height: 44, icon: 'info',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p14-rules-title', name: '秒杀规则标题', x: 78, y: 18, width: 500, height: 42, text: '秒杀规则',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p14-rules-body', name: '秒杀规则正文', x: 26, y: 76, width: 702, height: 104,
        text: '① 每次点击「立即抢购」= 抢到 1 件，计数实时累加；\n② 抢满 10 件触发通关横幅与彩带，按钮自动隐藏；\n③ 可点「再来一轮」或按 R 键重置库存与倒计时。',
        style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.75, wrap: true },
      }),
    ],
    { id: 'live30-p14-rules', name: '秒杀规则卡', x: 1050, y: 420, width: 750, height: 196 },
  );

  const okBanner = bannerCard({
    id: 'live30-p14-ok', name: '抢空通关横幅', x: 1050, y: 636, width: 750, height: 78,
    bg: C.mintPale, border: '#8EDCCB', icon: 'check', iconColor: C.mintDeep, iconBg: '#FFFFFF',
    text: '抢空！10 件限量库存已清零，手速与节奏都到位。', textColor: '#0B5E4D', fontSize: 20.5, visible: false,
  });

  const resetBtn = pillBtn({ id: 'live30-p14-reset', name: '再来一轮按钮', label: '再来一轮', x: 1050, y: 742, width: 220, height: 58, tone: 'primary', icon: 'refresh', iconPosition: 'left', fontSize: 22 });
  const opsHint = t({
    id: 'live30-p14-ops-hint', name: '秒杀操作提示', x: 1292, y: 744, width: 508, height: 60,
    text: '先点计时器开始 30 秒倒计时，再疯狂点击「立即抢购」按钮；按 R 键可重置本页。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const confetti = effect({
    id: 'live30-p14-confetti', name: '抢空彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 46, speed: 0.95, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p14', {
    nextLabel: '下一关：敲地鼠拆单',
    nextId: 'live30-mole',
    hint: '点计时器开倒计时 · 连点「立即抢购」10 次 · 点「再来一轮」或按 R 重置 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p14-footer');

  add(p, k, num, title, sub, progressText, stage, flashTimer, reportCard, rulesCard, okBanner, resetBtn, opsHint, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_flash_hits', '0'),
    act.hide('live30-p14-ok', 'none'),
    act.hide('live30-p14-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('live30_flash_hits', '0'),
    act.hide('live30-p14-ok', 'none'),
    act.hide('live30-p14-confetti', 'none'),
    act.resetPage(),
  ], { key: 'r' });

  interact(resetBtn, 'click', [
    act.setVar('live30_flash_hits', '0'),
    act.hide('live30-p14-ok', 'none'),
    act.hide('live30-p14-confetti', 'none'),
    act.resetPage(),
  ]);
  withPop(resetBtn);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(progressText, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(stage, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  animate(flashTimer, 'slideInRight', { startMode: 'delay', delay: 360, duration: 580 });
  animate(reportCard, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(rulesCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 540 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 460 });
  animate(opsHint, 'fadeIn', { startMode: 'delay', delay: 600, duration: 420 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(stageGlow, 'breathe', 340, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是秒杀连点挑战，模拟“上链接后的 30 秒”。左边是抢购台：轻氧保温杯，直播价 59 元，原价 129 元，限量 10 件，右上角会实时显示“剩余库存”。请先点一下右侧计时器开始 30 秒倒计时，然后快速点击「立即抢购 +1」——每点一次，上方“已抢 x / 10 件”加 1、库存减 1；抢到第 10 件时按钮自动隐藏，弹出通关横幅并撒彩带。注意：连点不是乱点，真实直播里这 30 秒要靠中控提前卡好上架时间、主播同步喊价格与库存。想重玩可以点「再来一轮」或按 R 键，计数和按钮都会恢复。',
    goal: '用秒杀连点模拟“上链接后的黄金 30 秒”，体会限时、限量与节奏对成交的推动。',
    points: [
      '每次点击「立即抢购」计数 +1，动态显示已抢 x / 10 件与剩余库存。',
      '抢满 10 件触发通关横幅、彩带与成功提示音，按钮自动隐藏。',
      '真实直播中：中控卡上架时间，主播同步报价格与库存，节奏要配合。',
      '「再来一轮」/ R 键可重置变量、恢复按钮与倒计时。',
    ],
    question: '为什么限时秒杀要在“在线人数最高”的时候上，而不是开场就上？',
    answer: '秒杀需要“人多 + 信任”两个条件：开场人少、信任未建立，秒杀只能清库存；在流量高峰与爆款成交之后上，才能放大成交并带动其他商品。',
    operation: '点计时器开始 30 秒倒计时；连点「立即抢购」10 次直到弹出通关横幅；点「再来一轮」或按 R 键重置；按 F 键全屏；点「下一关：敲地鼠拆单」进入第 15 页。',
    transition: '手速过关了，下一关考算账：算一算还差几单才能达标，结果是几就敲几只地鼠。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 打地鼠·目标拆单
function buildMolePage(): Page {
  const p = page('live30-mole', '打地鼠目标拆单', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p15-kicker', '03 / 敲地鼠拆单 · WHACK-A-ORDER');
  const num = pageNum('live30-p15-num', 15);
  const title = pageTitle('live30-p15-title', '打地鼠·目标拆单：还差几单才达标？');
  const sub = pageSub('live30-p15-sub', '先算出差几单，结果是几就敲几只地鼠；每只地鼠只能敲一次，敲多会提示重来。', false, 1020);
  const readoutTop = t({
    id: 'live30-p15-top', name: '敲击计数（动态）', x: 1160, y: 176, width: 640, height: 36,
    text: '已敲击：{{live30_mole_hits}} / 6 只地鼠',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const boardGlow = shape('ellipse', {
    id: 'live30-p15-glow', name: '盘面光晕', x: 744, y: 16, width: 330, height: 330,
    fill: { type: 'solid', color: C.pink, opacity: 0.14 },
  });
  const moles: ButtonNode[] = [];
  for (let i = 0; i < 10; i += 1) {
    const row = i < 5 ? 0 : 1;
    const col = i % 5;
    const isGold = row === 0;
    moles.push(
      btn({
        id: `live30-p15-mole-${i + 1}`, name: `地鼠 ${i + 1}`, x: 28 + col * 212, y: 100 + row * 184, width: 192, height: 164,
        label: `地鼠 ${i + 1}`, icon: 'target', iconPosition: 'left', hoverEffect: 'scale',
        style: {
          background: isGold ? C.gold : '#FF7BA8', hoverBackground: isGold ? '#FFD46B' : '#FF9DBF',
          textColor: C.ink, fontSize: 24, fontWeight: 800, radius: 24,
          borderColor: isGold ? C.goldDeep : C.pinkDeep, borderWidth: 3, paddingX: 12,
        },
      }),
    );
  }
  const board = group(
    [
      shape('roundRect', {
        id: 'live30-p15-board-bg', name: '地鼠订单池底板', x: 0, y: 0, width: 1100, height: 548, radius: 30,
        fill: { type: 'linear', color: '#4A1135', color2: '#2A071E', angle: 150, opacity: 1 },
        stroke: { color: C.plumLine, width: 2 }, shadow: DARK_SHADOW,
      }),
      boardGlow,
      t({
        id: 'live30-p15-board-title', name: '地鼠盘面标题', x: 32, y: 18, width: 600, height: 42, text: '地鼠订单池 · 敲击区',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p15-board-sub', name: '地鼠盘面说明', x: 32, y: 58, width: 760, height: 28, text: '点中地鼠即记一单 · 每只地鼠只敲一次',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...moles,
      shape('roundRect', {
        id: 'live30-p15-grass', name: '草地装饰条', x: 28, y: 478, width: 1044, height: 40, radius: 20,
        fill: { type: 'solid', color: '#5B1C45', opacity: 0.9 },
      }),
      t({
        id: 'live30-p15-grass-text', name: '草地提示文字', x: 28, y: 478, width: 1044, height: 40, text: '先算“还差几单”，再敲对应数量的地鼠 · 敲多会提示重来',
        style: { fontSize: 16.5, fontWeight: 600, color: C.pinkSoft, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'live30-p15-board', name: '打地鼠游戏盘面', x: 100, y: 244, width: 1100, height: 548 },
  );

  const taskCard = group(
    [
      shape('roundRect', {
        id: 'live30-p15-task-bg', name: '本场目标底板', x: 0, y: 0, width: 560, height: 256, radius: 24,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p15-task-icon', name: '任务图标', x: 24, y: 18, width: 46, height: 46, icon: 'target',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p15-task-title', name: '任务卡标题', x: 82, y: 18, width: 440, height: 44, text: '本场目标 · 还差几单？',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p15-task-goal', name: '目标 GMV', x: 28, y: 82, width: 504, height: 44, text: '目标 GMV 800 元',
        style: { fontSize: 30, fontWeight: 800, color: C.plum, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p15-task-data', name: '已知数据', x: 28, y: 134, width: 504, height: 34, text: '客单价 100 元 · 已成交 2 单',
        style: { fontSize: 20, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p15-task-q', name: '待求问题', x: 28, y: 178, width: 504, height: 48, text: '800 ÷ 100 − 2 = ？',
        style: { fontFamily: SERIF_FONT, fontSize: 32, fontWeight: 800, color: C.pinkDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
    ],
    { id: 'live30-p15-task', name: '目标拆单任务卡', x: 1240, y: 244, width: 560, height: 256 },
  );

  const readoutCard = group(
    [
      shape('roundRect', {
        id: 'live30-p15-readout-bg', name: '敲击计数底板', x: 0, y: 0, width: 560, height: 116, radius: 22,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      t({
        id: 'live30-p15-readout', name: '敲击计数动态文本', x: 26, y: 12, width: 508, height: 50, text: '已敲击：{{live30_mole_hits}} / 6 只地鼠',
        style: { fontSize: 30, fontWeight: 800, color: C.plum, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p15-readout-sub', name: '敲击计数说明', x: 26, y: 70, width: 508, height: 30, text: '敲对单数即刻过关；敲多即提示重来。',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'live30-p15-readoutcard', name: '敲击计数卡', x: 1240, y: 520, width: 560, height: 116 },
  );

  const hintBtn = pillBtn({ id: 'live30-p15-hintbtn', name: '拆单提示按钮', label: '拆单提示', x: 1240, y: 656, width: 256, height: 54, tone: 'ghost', icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const restartBtn = pillBtn({ id: 'live30-p15-restart', name: '重新开始按钮', label: '重新开始', x: 1516, y: 656, width: 284, height: 54, tone: 'primary', icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  withPop(hintBtn);
  withPop(restartBtn);
  interact(hintBtn, 'click', [act.audio('live30-asset-click', false), act.toggle('live30-p15-hintbanner', 'rise')]);

  const hintBanner = bannerCard({
    id: 'live30-p15-hintbanner', name: '拆单提示横幅', x: 1240, y: 730, width: 560, height: 86,
    bg: C.goldPale, border: '#F0D49A', icon: 'lightbulb', iconColor: C.goldDeep, iconBg: '#FBE7BC',
    text: '拆单公式：目标 GMV ÷ 客单价 − 已成交单数 = 还差单数，即 800 ÷ 100 − 2 = 6。', textColor: C.goldInk, fontSize: 17.5, visible: false,
  });

  const okBanner = bannerCard({
    id: 'live30-p15-ok', name: '打地鼠过关横幅', x: 100, y: 808, width: 1100, height: 68,
    bg: C.mintPale, border: '#8EDCCB', icon: 'check', iconColor: C.mintDeep, iconBg: '#FFFFFF',
    text: '回答正确！800 ÷ 100 − 2 = 6 单，敲 6 只地鼠过关！', textColor: '#0B5E4D', fontSize: 22, visible: false,
  });
  const overBanner = bannerCard({
    id: 'live30-p15-over', name: '敲多提醒横幅', x: 100, y: 808, width: 1100, height: 68,
    bg: C.redPale, border: '#F4B7A0', icon: 'warning', iconColor: C.red, iconBg: '#FFFFFF',
    text: '敲多了！点「重新开始」或按 R 键再算一次。', textColor: '#8F2230', fontSize: 21, visible: false,
  });

  const confetti = effect({
    id: 'live30-p15-confetti', name: '打地鼠过关彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 44, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p15', {
    nextLabel: '下一章：流量篇',
    nextId: 'live30-ch4',
    hint: '点击地鼠即计数 · 点「拆单提示」看公式 · 点「重新开始」或按 R 重置 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p15-footer');

  add(p, k, num, title, sub, readoutTop, board, taskCard, readoutCard, hintBtn, restartBtn, hintBanner, okBanner, overBanner, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_mole_hits', '0'),
    act.hide('live30-p15-ok', 'none'),
    act.hide('live30-p15-over', 'none'),
    act.hide('live30-p15-hintbanner', 'none'),
    act.hide('live30-p15-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('live30_mole_hits', '0'),
    act.hide('live30-p15-ok', 'none'),
    act.hide('live30-p15-over', 'none'),
    act.hide('live30-p15-hintbanner', 'none'),
    act.hide('live30-p15-confetti', 'none'),
    act.resetPage(),
  ], { key: 'r' });

  moles.forEach((mole) => {
    withPop(mole, 300);
    interact(mole, 'click', [
      act.audio('live30-asset-click', false),
      act.hide(mole.id, 'pop'),
      act.addVar('live30_mole_hits', '1'),
      act.branch(
        when('live30_mole_hits', 'eq', '6'),
        [
          act.hide('live30-p15-over', 'fade'),
          act.show('live30-p15-ok', 'pop'),
          act.show('live30-p15-confetti', 'none'),
          act.audio('live30-asset-success', false),
        ],
        [
          act.branch(when('live30_mole_hits', 'gt', '6'), [
            act.hide('live30-p15-ok', 'fade'),
            act.hide('live30-p15-confetti', 'none'),
            act.show('live30-p15-over', 'pop'),
            act.audio('live30-asset-alert', false),
          ]),
        ],
      ),
    ]);
  });

  interact(restartBtn, 'click', [
    act.setVar('live30_mole_hits', '0'),
    act.hide('live30-p15-ok', 'none'),
    act.hide('live30-p15-over', 'none'),
    act.hide('live30-p15-hintbanner', 'none'),
    act.hide('live30-p15-confetti', 'none'),
    act.resetPage(),
  ]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(readoutTop, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(board, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  moles.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 380 + i * 35, duration: 440 }));
  animate(taskCard, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(readoutCard, 'riseIn', { startMode: 'delay', delay: 440, duration: 540 });
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 520, duration: 460 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 560, duration: 460 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(boardGlow, 'breathe', 340, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是敲地鼠拆单，考“目标拆单”。请看右侧任务卡：本场目标 GMV 800 元，客单价 100 元，已经成交 2 单，问还差几单达标。先算：800 ÷ 100 = 8 单，8 − 2 = 6 单。答案是 6，所以要在左边 10 只地鼠里敲 6 只。每敲一只，上方“已敲击 x / 6 只地鼠”就会加 1，被敲中的地鼠会消失；敲到第 6 只时弹出绿色过关横幅并撒彩带。如果敲多了，会出现红色提醒，点「重新开始」或按 R 键就能重置所有地鼠和计数。想不起来可以点「拆单提示」看公式。这个公式在真实运营里天天用：目标 GMV ÷ 客单价 = 需要成交单数，再减去已成交单数，就是还要冲的单量。',
    goal: '用“打地鼠计数”游戏练习目标拆单：目标 GMV ÷ 客单价 − 已成交单数 = 还差单数。',
    points: [
      '拆单公式：目标 GMV ÷ 客单价 − 已成交单数 = 还差单数。',
      '800 ÷ 100 − 2 = 6，因此要敲 6 只地鼠；每只地鼠只能敲一次。',
      '点击地鼠会隐藏地鼠并累加 live30_mole_hits，动态文本实时显示已敲击数量。',
      '敲到 6 只触发过关横幅与彩带；超过 6 只触发提醒，可点「重新开始」或按 R 键重置。',
    ],
    question: '如果客单价从 100 元降到 80 元，目标 800 元还需要多少单？',
    answer: '800 ÷ 80 = 10 单；已经成交 2 单时还差 8 单。客单价下降会让所需单量上升，这就是“低价冲量”的真正代价。',
    operation: '依次点击盘面上任意 6 只地鼠过关；点「拆单提示」切换提示横幅；点「重新开始」或按 R 键把变量置 0 并调用 resetPage 恢复 10 只地鼠；按 F 键全屏；点「下一章：流量篇」进入第 16 页。',
    transition: '目标拆单算明白了，接下来看流量：流量从哪里来，又漏在哪一层？',
  });
  return p;
}

// ---------------------------------------------------------------- 17 流量漏斗
function buildFunnelPage(): Page {
  const p = page('live30-funnel', '流量漏斗', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p17-kicker', '04 / 读图诊断 · FUNNEL');
  const num = pageNum('live30-p17-num', 17);
  const title = pageTitle('live30-p17-title', '流量漏斗：场观到成交，每一层漏了多少？');
  const sub = pageSub('live30-p17-sub', '从左到右看四级漏斗——场观 10,000 → 商品点击 3,200 → 下单 480 → 成交 360，读懂每一步的转化率。', false, 1520);
  const deco = icon({ id: 'live30-p17-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const funnelChart = chart({
    id: 'live30-p17-chart', name: '流量漏斗横向条形图', x: 120, y: 244, width: 780, height: 396,
    chartType: 'hbar', title: '示例场次流量漏斗（人数）',
    categories: ['场观', '商品点击', '下单', '成交'],
    series: [{ name: '人数', values: [10000, 3200, 480, 360], color: C.pink }],
    options: { ...CHART_BASE, palette: [C.pink, C.pinkDeep, C.plum, C.gold], showLegend: false, showValues: true, showGrid: true, showAxis: true, valueSuffix: ' 人', fontSize: 16, titleSize: 20, barRadius: 10, padding: 20 },
    shadow: SHADOW,
  });
  const chartHot = hotspot({
    id: 'live30-p17-hot', name: '热点 · 漏斗看两端', x: 636, y: 556, width: 44, height: 44,
    label: '漏斗看两端', labelColor: C.ink, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 320,
    tip: '漏斗要看两端：最上层决定流量池大小，最下层决定收入；中间哪一层转化率异常，就去补哪一层的动作。',
  });

  const rateTable = table({
    id: 'live30-p17-table', name: '转化率计算表', x: 120, y: 656, width: 780, height: 236,
    columns: ['环节', '人数变化', '转化率'],
    rows: [
      ['场观 → 商品点击', '10,000 → 3,200', '32.0%'],
      ['商品点击 → 下单', '3,200 → 480', '15.0%'],
      ['下单 → 成交', '480 → 360', '75.0%'],
      ['整体：场观 → 成交', '10,000 → 360', '3.6%'],
    ],
    columnWeights: [1.5, 1.45, 0.8],
    style: {
      headerBg: C.plum, headerColor: C.onDark, rowBg: C.card, altRowBg: '#FBF2F6', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 16, headerFontSize: 16, paddingX: 14, rowHeight: 44, headerHeight: 44, radius: 16, align: 'left',
    },
    shadow: SHADOW,
  });

  const funnelQuiz = quiz({
    id: 'live30-p17-quiz', name: '漏斗整体转化率快问（计分）', x: 960, y: 244, width: 840, height: 468,
    prefix: '读图快问 · 计分',
    question: '用这组数据算一算：本场从「场观」到「成交」的整体转化率是多少？',
    options: [
      { id: 'live30-p17-opt-a', text: '3.6%', correct: true },
      { id: 'live30-p17-opt-b', text: '32.0%', correct: false },
      { id: 'live30-p17-opt-c', text: '15.0%', correct: false },
      { id: 'live30-p17-opt-d', text: '75.0%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'live30_funnel_quiz',
    explanation: '整体转化率 = 成交人数 ÷ 场观人数 = 360 ÷ 10,000 = 3.6%。32.0%、15.0%、75.0% 都是相邻两级之间的单步转化率，不能直接当成整体转化率。',
    correctText: '答对了！360 ÷ 10,000 = 3.6%。',
    wrongText: '再算一次：用最终的成交人数，除以最开始的场观人数。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, optionBg: '#FBF2F6',
      optionHoverBg: C.pinkPale, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 19, questionSize: 23, radius: 18,
    },
    shadow: SHADOW,
  });

  const mnemonicCard = group(
    [
      shape('roundRect', {
        id: 'live30-p17-mnemonic-bg', name: '读图口诀底板', x: 0, y: 0, width: 840, height: 156, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p17-mnemonic-icon', name: '读图口诀图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p17-mnemonic-title', name: '读图口诀标题', x: 78, y: 18, width: 500, height: 42, text: '读图口诀',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p17-mnemonic-body', name: '读图口诀正文', x: 26, y: 74, width: 790, height: 68,
        text: '先看最上层（流量池大小）→ 再看最下层（成交结果）→ 中间哪一层转化率最低，就去补哪一层的动作、话术与货品。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.goldInk, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'live30-p17-mnemonic', name: '读图口诀卡', x: 960, y: 736, width: 840, height: 156 },
  );

  const nav = navBar('live30-p17', {
    nextLabel: '下一站：投放模拟台',
    nextId: 'live30-adsim',
    hint: '点图表上的热点看漏斗读法 · 完成右侧单选题（计分，答错可重试）· 按 F 键全屏',
  });
  const footer = pageFooter('live30-p17-footer');

  add(p, k, num, title, sub, deco, funnelChart, chartHot, rateTable, funnelQuiz, mnemonicCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(funnelChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1000 });
  animate(chartHot, 'pop', { startMode: 'delay', delay: 560, duration: 460 });
  animate(rateTable, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(funnelQuiz, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(mnemonicCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 540 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页读流量漏斗。左边横向条形图是一场示例直播的四级数据：场观 10,000 人，点开商品卡的有 3,200 人，下单 480 人，最终成交 360 人。下面这张表把每层的转化率算出来了：场观到点击是 32.0%，点击到下单是 15.0%，下单到成交是 75.0%。那么整场从场观到成交的整体转化率呢？是 360 ÷ 10,000 = 3.6%，不是把三个百分比相加或随便挑一个。请同学在右侧选择题里选出正确答案。读漏斗的口诀是：先看最上层流量池够不够大，再看最下层成交结果，然后比较中间哪一层转化率最低——最低的那一层，就是下一场要补的动作、话术或货品。点图表上的热点也能看到这段读法。',
    goal: '学会读四级流量漏斗，能计算单步转化率与整体转化率，并定位最该优化的一层。',
    points: [
      '四级漏斗：场观 10,000 → 商品点击 3,200 → 下单 480 → 成交 360。',
      '单步转化率：点击 32.0%、下单 15.0%、成交 75.0%；整体转化率 3.6%。',
      '整体转化率 = 成交人数 ÷ 场观人数，不能拿单步转化率直接代替。',
      '读图口诀：看两端、找最低的一层，补那一层的动作。',
    ],
    question: '如果整体转化率不变，想把成交从 360 单提到 500 单，场观至少要到多少？',
    answer: '500 ÷ 3.6% ≈ 13,889 人。要么把流量池做大，要么把某一层转化率提上去，两条路都能到 500 单。',
    operation: '点击横向条形图上的热点看读法；完成右侧单选题（计分，答错可重试、有提示）；点击「下一站：投放模拟台」进入第 18 页；按 F 键全屏。',
    transition: '漏斗告诉你流量在哪一层漏掉；但流量是有成本的——下一站把投放的账算清楚：花多少、赚多少。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 投放模拟台
function buildAdSimPage(): Page {
  const p = page('live30-adsim', '千川投放模拟台', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p18-kicker', '04 / 投放模拟 · AD SIMULATOR');
  const num = pageNum('live30-p18-num', 18);
  const title = pageTitle('live30-p18-title', '投放模拟：花多少、赚多少，先过保本线');
  const sub = pageSub('live30-p18-sub', '拖动「日消耗」与「投产比 ROI」两条滑块，点击「测算盈亏」，看这场投放是赚还是亏。', false, 1020);
  const readoutTop = t({
    id: 'live30-p18-top', name: '投放参数读数（动态）', x: 1120, y: 176, width: 680, height: 36,
    text: '日消耗 {{live30_ad_spend}} 元 · ROI {{live30_ad_roi}} · 保本 ROI 2.0',
    style: { fontSize: 21, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const adChart = chart({
    id: 'live30-p18-chart', name: '四周投放成交额与消耗柱状图', x: 120, y: 244, width: 760, height: 372,
    chartType: 'bar', title: '四周投放：成交额 vs 消耗（万元）',
    categories: ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
    series: [
      { name: '成交额', values: [1.5, 2.0, 2.5, 3.0], color: C.pink },
      { name: '消耗', values: [1.0, 1.0, 1.0, 1.0], color: C.plum },
    ],
    options: { ...CHART_BASE, showLegend: true, legendPosition: 'top', showValues: true, showGrid: true, showAxis: true, valueSuffix: ' 万', fontSize: 14, titleSize: 19, barRadius: 8, padding: 20 },
    shadow: SHADOW,
  });

  const breakevenCard = group(
    [
      shape('roundRect', {
        id: 'live30-p18-breakeven-bg', name: '保本线底板', x: 0, y: 0, width: 760, height: 200, radius: 22,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p18-breakeven-icon', name: '保本线图标', x: 22, y: 18, width: 44, height: 44, icon: 'shield',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.goldPale }, radius: 13,
      }),
      t({
        id: 'live30-p18-breakeven-title', name: '保本线标题', x: 78, y: 18, width: 520, height: 42, text: '保本线怎么算？',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p18-breakeven-body', name: '保本线正文', x: 26, y: 72, width: 708, height: 112,
        text: '保本 ROI = 1 ÷ 毛利率。示例毛利率 50%，保本 ROI = 1 ÷ 0.5 = 2.0。\nROI = 成交额 ÷ 广告消耗；ROI > 2.0 盈利，ROI < 2.0 亏损（未计退款与佣金）。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.75, wrap: true },
      }),
    ],
    { id: 'live30-p18-breakeven', name: '保本线说明卡', x: 120, y: 636, width: 760, height: 200 },
  );
  const breakevenHot = hotspot({
    id: 'live30-p18-hot', name: '热点 · 为什么要算保本线', x: 832, y: 652, width: 44, height: 44,
    label: '为什么要算保本线', labelColor: C.ink, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 320,
    tip: '毛利率 50% 意味着每卖 100 元只有 50 元毛利。花 50 元广告费换回 100 元成交才刚好不亏，所以保本 ROI 是 2.0：高于它赚钱，低于它亏钱。',
  });

  const panel = shape('roundRect', {
    id: 'live30-p18-panel', name: '投放测算台底板', x: 940, y: 244, width: 860, height: 404, radius: 26,
    fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
  });
  const panelTitle = t({
    id: 'live30-p18-panel-title', name: '投放测算台标题', x: 976, y: 260, width: 500, height: 40, text: '投放测算台',
    style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const spendSlider = slider({
    id: 'live30-p18-slider-spend', name: '日消耗滑块', x: 976, y: 304, width: 788, height: 108,
    label: '日消耗', min: 2000, max: 30000, step: 1000, value: 10000, unit: ' 元', decimals: 0, showValue: true,
    variableName: 'live30_ad_spend', syncFromVariable: true, trackColor: C.track, fillColor: C.plum, thumbColor: C.pink, textColor: C.ink, fontSize: 21,
  });
  const roiSlider = slider({
    id: 'live30-p18-slider-roi', name: '投产比 ROI 滑块', x: 976, y: 414, width: 788, height: 108,
    label: '投产比 ROI', min: 0.5, max: 4, step: 0.1, value: 2, unit: '', decimals: 1, showValue: true,
    variableName: 'live30_ad_roi', syncFromVariable: true, trackColor: C.track, fillColor: C.pink, thumbColor: C.plum, textColor: C.ink, fontSize: 21,
  });
  const calcBtn = pillBtn({ id: 'live30-p18-calc', name: '测算盈亏按钮', label: '测算盈亏', x: 976, y: 542, width: 250, height: 60, tone: 'pink', icon: 'zap', iconPosition: 'left', fontSize: 23 });
  const resetBtn = pillBtn({ id: 'live30-p18-reset', name: '重置投放参数按钮', label: '重置', x: 1246, y: 544, width: 176, height: 56, tone: 'ghost', icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const opsHint = t({
    id: 'live30-p18-ops-hint', name: '投放测算操作提示', x: 1444, y: 550, width: 320, height: 44,
    text: '保本 ROI = 2.0，高于它才赚钱',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.4 },
  });

  const initHint = t({
    id: 'live30-p18-init', name: '测算前提示', x: 940, y: 674, width: 860, height: 68,
    text: '拖动两条滑块选择「日消耗」与「投产比 ROI」，再点「测算盈亏」看结果。',
    style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const winBanner = bannerCard({
    id: 'live30-p18-win', name: '投放健康盈利横幅', x: 940, y: 664, width: 860, height: 88,
    bg: C.mintPale, border: '#8EDCCB', icon: 'check', iconColor: C.mintDeep, iconBg: '#FFFFFF',
    text: '健康盈利！ROI 高于保本线不少，可以逐步放量，同时盯紧素材衰减。', textColor: '#0B5E4D', fontSize: 19.5, visible: false,
  });
  const passBanner = bannerCard({
    id: 'live30-p18-pass', name: '投放微利横幅', x: 940, y: 664, width: 860, height: 88,
    bg: C.goldPale, border: '#F0D49A', icon: 'info', iconColor: C.goldDeep, iconBg: '#FBE7BC',
    text: '刚好过保本线：ROI 在 2.0–2.5 之间，微利运行，先优化素材与人群再放量。', textColor: C.goldInk, fontSize: 19.5, visible: false,
  });
  const loseBanner = bannerCard({
    id: 'live30-p18-lose', name: '投放亏损横幅', x: 940, y: 664, width: 860, height: 88,
    bg: C.redPale, border: '#F4B7A0', icon: 'warning', iconColor: C.red, iconBg: '#FFFFFF',
    text: '未过保本线：成交额覆盖不了广告消耗，先优化素材与人群，别急着加预算。', textColor: '#8F2230', fontSize: 19.5, visible: false,
  });
  const winSparkles = effect({
    id: 'live30-p18-sparkles', name: '盈利星光特效', x: 940, y: 656, width: 860, height: 104, kind: 'sparkles',
    colors: [C.gold, C.pink, C.mint, C.pinkSoft], count: 30, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const noteCard = group(
    [
      shape('roundRect', {
        id: 'live30-p18-note-bg', name: '投放心法底板', x: 0, y: 0, width: 860, height: 132, radius: 22,
        fill: { type: 'solid', color: C.pinkPale, opacity: 1 }, stroke: { color: C.pinkLine, width: 2 }, shadow: SOFT_SHADOW,
      }),
      t({
        id: 'live30-p18-note-title', name: '投放心法标题', x: 26, y: 12, width: 400, height: 38, text: '投放心法',
        style: { fontSize: 20, fontWeight: 800, color: C.plum, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p18-note-body', name: '投放心法正文', x: 26, y: 54, width: 810, height: 68,
        text: '先让 ROI 过保本线，再放大消耗；ROI 不达标时，优先调素材、人群包与承接话术，而不是继续加预算。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.plum, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'live30-p18-note', name: '投放心法卡', x: 940, y: 764, width: 860, height: 132 },
  );

  const nav = navBar('live30-p18', {
    nextLabel: '下一站：指标词典',
    nextId: 'live30-terms',
    hint: '拖动「日消耗」「投产比 ROI」滑块 · 点「测算盈亏」看分支结果 · 点「重置」恢复默认参数 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p18-footer');

  add(p, k, num, title, sub, readoutTop, adChart, breakevenCard, breakevenHot, panel, panelTitle, spendSlider, roiSlider, calcBtn, resetBtn, opsHint, initHint, winBanner, passBanner, loseBanner, winSparkles, noteCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_ad_spend', '10000'),
    act.setVar('live30_ad_roi', '2.0'),
    act.hide('live30-p18-win', 'none'),
    act.hide('live30-p18-pass', 'none'),
    act.hide('live30-p18-lose', 'none'),
    act.hide('live30-p18-sparkles', 'none'),
    act.show('live30-p18-init', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('live30_ad_spend', '10000'),
    act.setVar('live30_ad_roi', '2.0'),
    act.hide('live30-p18-win', 'none'),
    act.hide('live30-p18-pass', 'none'),
    act.hide('live30-p18-lose', 'none'),
    act.hide('live30-p18-sparkles', 'none'),
    act.resetPage(),
  ], { key: 'r' });

  interact(calcBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.hide('live30-p18-init', 'none'),
    act.hide('live30-p18-win', 'none'),
    act.hide('live30-p18-pass', 'none'),
    act.hide('live30-p18-lose', 'none'),
    act.hide('live30-p18-sparkles', 'none'),
    act.branch(
      when('live30_ad_roi', 'gte', '2.5'),
      [
        act.show('live30-p18-win', 'pop'),
        act.show('live30-p18-sparkles', 'none'),
        act.audio('live30-asset-success', false),
      ],
      [
        act.branch(
          when('live30_ad_roi', 'gte', '2.0'),
          [act.show('live30-p18-pass', 'pop'), act.audio('live30-asset-click', false)],
          [act.show('live30-p18-lose', 'pop'), act.audio('live30-asset-alert', false)],
        ),
      ],
    ),
  ]);
  withPop(calcBtn);

  interact(resetBtn, 'click', [
    act.setVar('live30_ad_spend', '10000'),
    act.setVar('live30_ad_roi', '2.0'),
    act.hide('live30-p18-win', 'none'),
    act.hide('live30-p18-pass', 'none'),
    act.hide('live30-p18-lose', 'none'),
    act.hide('live30-p18-sparkles', 'none'),
    act.resetPage(),
  ]);
  withPop(resetBtn);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(readoutTop, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(adChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1000 });
  animate(breakevenCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(breakevenHot, 'pop', { startMode: 'delay', delay: 620, duration: 460 });
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 320, duration: 600 });
  animate(panelTitle, 'fadeIn', { startMode: 'delay', delay: 360, duration: 420 });
  animate(spendSlider, 'riseIn', { startMode: 'delay', delay: 400, duration: 520 });
  animate(roiSlider, 'riseIn', { startMode: 'delay', delay: 450, duration: 520 });
  animate(calcBtn, 'zoomIn', { startMode: 'delay', delay: 510, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 550, duration: 460 });
  animate(opsHint, 'fadeIn', { startMode: 'delay', delay: 590, duration: 420 });
  animate(initHint, 'fadeIn', { startMode: 'delay', delay: 600, duration: 460 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 660, duration: 540 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是千川投放模拟台。先看左上的柱状图：四周投放里，消耗固定每周 1 万元，成交额从 1.5 万涨到 3.0 万，ROI 分别是 1.5、2.0、2.5、3.0。问题是：ROI 多少才算赚钱？看下方的保本线：保本 ROI = 1 ÷ 毛利率。假设毛利率 50%，保本 ROI = 1 ÷ 0.5 = 2.0。低于 2.0 是亏损，2.0 到 2.5 之间是微利，2.5 以上是健康盈利。现在请同学在右边拖两条滑块——日消耗和 ROI——再点「测算盈亏」。系统会按条件分支给出三种结果：健康盈利会撒星光，微利是金色提示，亏损是红色警告。点「重置」可以回到默认的 10,000 元和 ROI 2.0。投放心法记住一句：先让 ROI 过保本线，再放大消耗；不达标时优先改素材、人群和话术，而不是继续加预算。',
    goal: '理解 ROI 与保本线的关系，会用 1 ÷ 毛利率 计算保本 ROI，并用双滑块条件分支模拟投放盈亏。',
    points: [
      'ROI = 成交额 ÷ 广告消耗；示例四周 ROI 分别为 1.5、2.0、2.5、3.0。',
      '保本 ROI = 1 ÷ 毛利率；毛利率 50% 时保本 ROI = 2.0。',
      '三种结果：ROI ≥ 2.5 健康盈利（星光+成功音）；2.0–2.5 微利；< 2.0 亏损。',
      '先过保本线再放量；不达标先优化素材、人群与承接话术。',
    ],
    question: '如果毛利率降到 25%，保本 ROI 变成多少？同样的 ROI 2.0 是赚还是亏？',
    answer: '保本 ROI = 1 ÷ 0.25 = 4.0。此时 ROI 2.0 低于 4.0，是亏损——毛利率越低，越需要高 ROI 才能保本。',
    operation: '拖动「日消耗」「投产比 ROI」两条滑块；点「测算盈亏」查看三种条件分支结果（阈值 2.0 与 2.5）；点「重置」或按 R 键恢复默认；点保本线卡片右上角热点看解释；按 F 键全屏；点「下一站：指标词典」进入第 19 页。',
    transition: '投放和漏斗里反复出现的几个指标——停留、GPM、UV 价值、ROI、退货率——下一站用六张翻转卡一次记牢。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 指标术语记忆翻牌
const TERM_CARDS = [
  { key: 'stay', term: '平均停留时长', q: '用户平均看了多久？', def: '人均观看时长（秒）', detail: '算法用它判断内容好不好；低于 40 秒要优先改开场留人。' },
  { key: 'gpm', term: 'GPM', q: '每一千次观看能卖多少钱？', def: '千次观看成交额（元）', detail: 'GPM = 成交额 ÷ 场观 × 1000；衡量流量变现效率。' },
  { key: 'uv', term: 'UV 价值', q: '每个进直播间的人贡献多少成交？', def: '人均成交额（元）', detail: 'UV 价值 = 成交额 ÷ 观看人数；和客单价、转化率共同决定 GMV。' },
  { key: 'ctr', term: '商品点击转化率', q: '多少人看直播会点开商品卡？', def: '点击人数 ÷ 观看人数', detail: '反映货品吸引力与讲解节奏；偏低时先检查主推品与讲解。' },
  { key: 'roi', term: 'ROI', q: '投一块钱广告，换回多少成交？', def: '成交额 ÷ 广告消耗', detail: '要高于保本 ROI（1 ÷ 毛利率）才算盈利；ROI 越高越敢放量。' },
  { key: 'refund', term: '退货率', q: '卖出去的东西有多少被退回来？', def: '退货订单 ÷ 成交订单', detail: '服饰类偏高；高退货率会吞掉利润，售前尺码与预期管理要到位。' },
];

function buildTermsPage(): Page {
  const p = page('live30-terms', '六大指标记忆翻牌', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p19-kicker', '04 / 指标词典 · METRICS');
  const num = pageNum('live30-p19-num', 19);
  const title = pageTitle('live30-p19-title', '六张牌，记住直播运营的六个核心指标');
  const sub = pageSub('live30-p19-sub', '点击每张卡片翻面：正面是问题，背面是指标定义与公式；记完后可用右下角按钮收起口诀自测。', false, 1520);
  const deco = icon({ id: 'live30-p19-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const flips: SceneNode[] = TERM_CARDS.map((card, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const frontDark = i % 2 === 0;
    return flip({
      id: `live30-p19-flip-${card.key}`, name: `翻牌 · ${card.term}`, x: 120 + col * 580, y: 256 + row * 290, width: 520, height: 250,
      radius: 22, titleSize: 26, bodySize: 18, hint: '点击翻面', shadow: SHADOW,
      front: {
        title: card.term, body: card.q, accent: C.gold,
        background: frontDark ? C.plum : C.plumSoft, color: C.onDark,
      },
      back: {
        title: card.def, body: card.detail, accent: C.pinkDeep,
        background: C.card, color: C.ink,
      },
    });
  });

  const strip = group(
    [
      shape('roundRect', {
        id: 'live30-p19-strip-bg', name: '口诀便签底板', x: 0, y: 0, width: 1440, height: 84, radius: 20,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p19-strip-icon', name: '口诀便签图标', x: 18, y: 20, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p19-strip-text', name: '六指标口诀', x: 76, y: 6, width: 1348, height: 72,
        text: '口诀：停留看开场 · GPM 看效率 · UV 价值看人均 · 点击看货盘 · ROI 看盈亏 · 退货看利润',
        style: { fontSize: 20, fontWeight: 700, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: 'live30-p19-strip', name: '六指标口诀便签', x: 120, y: 812, width: 1440, height: 84 },
  );

  const toggleBtn = pillBtn({ id: 'live30-p19-toggle', name: '收起展开口诀按钮', label: '收起 / 展开', x: 1580, y: 826, width: 220, height: 56, tone: 'ghost', icon: 'eye', iconPosition: 'left', fontSize: 20 });
  withPop(toggleBtn);
  interact(toggleBtn, 'click', [act.audio('live30-asset-click', false), act.toggle('live30-p19-strip', 'rise')]);

  const nav = navBar('live30-p19', {
    nextLabel: '下一关：数据猎手',
    nextId: 'live30-hunt',
    hint: '点击 6 张卡片翻面记定义 · 点「收起 / 展开」切换口诀便签 · 按 R 键重播本页 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p19-footer');

  add(p, k, num, title, sub, deco, ...flips, strip, toggleBtn, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  addResetKey(p);
  interact(p, 'pageEnter', [act.show('live30-p19-strip', 'none')]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  flips.forEach((card, i) => animate(card, 'flipIn', { startMode: 'delay', delay: 300 + i * 70, duration: 520 }));
  animate(strip, 'riseIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(toggleBtn, 'zoomIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 860, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是六张指标记忆翻牌。请学生先读正面的问题，自己想一想答案，再点击卡片翻面核对：第一张，平均停留时长——用户平均看了多久，算法用它判断内容好不好，低于 40 秒要优先改开场留人；第二张，GPM——千次观看成交额，GPM = 成交额 ÷ 场观 × 1000，衡量流量变现效率；第三张，UV 价值——人均成交额，UV 价值 = 成交额 ÷ 观看人数；第四张，商品点击转化率——点击人数 ÷ 观看人数，反映货品吸引力与讲解节奏；第五张，ROI——成交额 ÷ 广告消耗，要高于保本 ROI 才算盈利；第六张，退货率——退货订单 ÷ 成交订单，高退货率会吞掉利润。最下面的口诀便签把六个指标串成一句话：停留看开场、GPM 看效率、UV 价值看人均、点击看货盘、ROI 看盈亏、退货看利润。可以用右下角按钮把口诀收起来自测。',
    goal: '通过记忆翻牌记住六个核心指标的定义、公式与使用场景。',
    points: [
      '停留看开场：平均停留时长低于 40 秒先改开场留人。',
      'GPM = 成交额 ÷ 场观 × 1000，衡量流量变现效率。',
      'UV 价值 = 成交额 ÷ 观看人数；商品点击转化率 = 点击人数 ÷ 观看人数。',
      'ROI = 成交额 ÷ 广告消耗，要高于 1 ÷ 毛利率；退货率 = 退货订单 ÷ 成交订单。',
    ],
    question: 'GPM 和 UV 价值都在描述“流量变现”，它们的区别是什么？',
    answer: 'GPM 按每千次观看计算成交，用来比较不同流量规模的场次；UV 价值按每个观看用户计算成交，更贴近人均贡献，和客单价、转化率直接相关。',
    operation: '依次点击 6 张翻转卡翻面记定义；点「收起 / 展开」按钮切换口诀便签；按 R 键重播本页；按 F 键全屏；点「下一关：数据猎手」进入第 20 页。',
    transition: '指标都记住了吗？下一关限时 60 秒：从一份复盘数据面板里，找出 3 条真正能指导动作的线索。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 数据猎手 · 限时寻宝
interface HuntTile {
  n: number;
  cap: string;
  label: string;
  clue: string;
  decoy: string;
}

const HUNT_TILES: HuntTile[] = [
  { n: 1, cap: '数据点 ① · 停留', label: '① 平均停留 41 秒', clue: '✓ 真线索：停留从 58 秒掉到 41 秒，开场留人出了问题。', decoy: '' },
  { n: 2, cap: '数据点 ② · 互动', label: '② 点赞 2.1 万', clue: '', decoy: '点赞很高但没带来成交——热闹不等于线索。' },
  { n: 3, cap: '数据点 ③ · 点击', label: '③ 商品点击率 18%', clue: '✓ 真线索：点击率从 12% 升到 18%，货盘吸引力变强了。', decoy: '' },
  { n: 4, cap: '数据点 ④ · 粉丝', label: '④ 老粉占比 62%', clue: '', decoy: '粉丝结构变化是结果，先找能指导动作的原因。' },
  { n: 5, cap: '数据点 ⑤ · 投放', label: '⑤ 投放 ROI 1.8', clue: '✓ 真线索：ROI 1.8 低于保本线 2.0，投放正在亏钱。', decoy: '' },
  { n: 6, cap: '数据点 ⑥ · 氛围', label: '⑥ 背景音乐换新歌', clue: '', decoy: '换歌和成交没有因果关系，不是线索。' },
];

function buildHuntPage(): Page {
  const p = page('live30-hunt', '限时数据猎手', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p20-kicker', '04 / 数据猎手 · DATA HUNTER');
  const num = pageNum('live30-p20-num', 20);
  const title = pageTitle('live30-p20-title', '限时数据猎手：找出看板里的 3 条真线索');
  const sub = pageSub('live30-p20-sub', '一份“第 3 场”复盘数据面板：60 秒内点击 3 个能指导下一步动作的数据，找齐即通关。', false, 1020);
  const topCount = t({
    id: 'live30-p20-top', name: '线索计数（动态）', x: 1120, y: 176, width: 680, height: 36,
    text: '已找到线索 {{live30_hunt_found}} / 3 条',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const panelChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'live30-p20-panel-bg', name: '复盘数据面板底板', x: 0, y: 0, width: 1000, height: 548, radius: 26,
      fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
    }),
    shape('roundRect', {
      id: 'live30-p20-panel-bar', name: '复盘数据面板顶栏', x: 16, y: 14, width: 968, height: 60, radius: 18,
      fill: { type: 'linear', color: C.plum, color2: C.plumSoft, angle: 120, opacity: 1 },
    }),
    t({
      id: 'live30-p20-panel-title', name: '复盘数据面板标题', x: 38, y: 14, width: 560, height: 60, text: '第 3 场复盘数据面板',
      style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'live30-p20-panel-meta', name: '复盘数据面板提示', x: 600, y: 14, width: 364, height: 60, text: '60 秒 · 找出 3 条真线索',
      style: { fontSize: 16, fontWeight: 600, color: C.onDarkSoft, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'live30-p20-panel-rule', name: '线索判断口径', x: 26, y: 436, width: 948, height: 84,
      text: '真线索 = 能反映用户行为 / 转化 / 投放效率，并且能指导下一步动作的数据。\n（点赞数、粉丝占比、背景音乐这类“热闹但不指向动作”的数据，先放一边。）',
      style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
    }),
  ];

  const clueButtons: ButtonNode[] = [];
  const clueNodes: TextNode[] = [];
  HUNT_TILES.forEach((tile) => {
    const col = (tile.n - 1) % 3;
    const row = Math.floor((tile.n - 1) / 3);
    const tx = 26 + col * 322;
    const ty = 92 + row * 196;
    panelChildren.push(
      t({
        id: `live30-p20-cap-${tile.n}`, name: `数据点标题 ${tile.n}`, x: tx + 6, y: ty, width: 290, height: 30, text: tile.cap,
        style: { fontSize: 16, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
    const button = btn({
      id: `live30-p20-btn-${tile.n}`, name: tile.label, x: tx, y: ty + 34, width: 300, height: 80,
      label: tile.label, icon: '', hoverEffect: 'scale',
      style: {
        background: '#FFF7FA', hoverBackground: C.pinkPale, textColor: C.ink, fontSize: 21, fontWeight: 700,
        radius: 18, borderColor: C.pinkLine, borderWidth: 2, paddingX: 14,
      },
    });
    clueButtons.push(button);
    panelChildren.push(button);
    if (tile.clue) {
      const clueNode = t({
        id: `live30-p20-clue-${tile.n}`, name: `真线索 ${tile.n}`, x: tx, y: ty + 34, width: 300, height: 80,
        text: tile.clue, radius: 18, padding: 10,
        background: { type: 'solid', color: C.mintPale, opacity: 1 },
        style: { fontSize: 15.5, fontWeight: 700, color: C.mintDeep, align: 'left', valign: 'middle', lineHeight: 1.5, wrap: true },
      });
      clueNode.visible = false;
      clueNodes.push(clueNode);
      panelChildren.push(clueNode);
    }
  });
  const panel = group(panelChildren, { id: 'live30-p20-panel', name: '第 3 场复盘数据面板', x: 120, y: 244, width: 1000, height: 548 });

  const logPlaceholder = t({
    id: 'live30-p20-placeholder', name: '线索记录占位提示', x: 26, y: 74, width: 588, height: 60,
    text: '点击左侧面板里你认为是“线索”的数据，找齐 3 条真线索。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.5 },
  });
  const logClues = [
    { key: 1, y: 74, h: 56, text: '① 平均停留 41 秒 —— 开场留人失效，先改前 60 秒话术与福利钩子。' },
    { key: 2, y: 136, h: 56, text: '③ 商品点击率 18% —— 货盘吸引力上升，可继续沿用当前主推品。' },
    { key: 3, y: 198, h: 70, text: '⑤ 投放 ROI 1.8 —— 低于保本线 2.0，先优化素材人群，别急着加预算。' },
  ].map((item) => {
    const node = t({
      id: `live30-p20-log-${item.key}`, name: `线索记录第 ${item.key} 条`, x: 26, y: item.y, width: 588, height: item.h, text: item.text,
      style: { fontSize: 17, fontWeight: 600, color: C.mintDeep, valign: 'middle', wrap: true, lineHeight: 1.5 },
    });
    node.visible = false;
    return node;
  });
  const logCount = t({
    id: 'live30-p20-log-count', name: '线索记录计数（动态）', x: 400, y: 18, width: 214, height: 42, text: '{{live30_hunt_found}} / 3 条',
    style: { fontSize: 22, fontWeight: 800, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const logCard = group(
    [
      shape('roundRect', {
        id: 'live30-p20-log-bg', name: '线索记录底板', x: 0, y: 0, width: 640, height: 296, radius: 24,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p20-log-icon', name: '线索记录图标', x: 22, y: 18, width: 44, height: 44, icon: 'search',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p20-log-title', name: '线索记录标题', x: 78, y: 18, width: 300, height: 42, text: '线索记录',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      logCount,
      logPlaceholder,
      ...logClues,
    ],
    { id: 'live30-p20-log', name: '线索记录卡', x: 1160, y: 244, width: 640, height: 296 },
  );

  const huntTimer = timer({
    id: 'live30-p20-timer', name: '60 秒寻宝倒计时', x: 1160, y: 556, width: 300, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.plum, bg: C.card, borderColor: C.rule, accent: C.pinkDeep, fontSize: 40, radius: 22 },
    shadow: SHADOW,
  });

  const resetBtn = pillBtn({ id: 'live30-p20-reset', name: '重新开始按钮', label: '重新开始', x: 1480, y: 570, width: 320, height: 58, tone: 'primary', icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  withPop(resetBtn);
  const opsHint = t({
    id: 'live30-p20-ops-hint', name: '寻宝操作提示', x: 1480, y: 638, width: 320, height: 56,
    text: '点「重新开始」或按 R 键重置线索与倒计时',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.45 },
  });

  const okBanner = bannerCard({
    id: 'live30-p20-ok', name: '寻宝通关横幅', x: 1160, y: 718, width: 640, height: 78,
    bg: C.mintPale, border: '#8EDCCB', icon: 'check', iconColor: C.mintDeep, iconBg: '#FFFFFF',
    text: '3 条数据线索集齐！停留、点击、ROI 各对应一个可执行动作。', textColor: '#0B5E4D', fontSize: 19, visible: false,
  });
  const toast = bannerCard({
    id: 'live30-p20-toast', name: '非线索提示横幅', x: 1160, y: 808, width: 640, height: 72,
    bg: C.goldPale, border: '#F0D49A', icon: 'info', iconColor: C.goldDeep, iconBg: '#FBE7BC',
    text: '{{live30_hunt_msg}}', textColor: C.goldInk, fontSize: 17.5, visible: false,
  });
  const confetti = effect({
    id: 'live30-p20-confetti', name: '寻宝通关彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 44, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p20', {
    nextLabel: '下一章：复盘篇',
    nextId: 'live30-ch5',
    hint: '点击左侧 6 个数据点判断线索 · 找齐 3 条通关 · 点「重新开始」或按 R 键重置 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p20-footer');

  add(p, k, num, title, sub, topCount, panel, logCard, huntTimer, resetBtn, opsHint, okBanner, toast, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  const resetHunt: ReturnType<typeof act.setVar>[] = [
    act.setVar('live30_hunt_found', '0'),
    act.setVar('live30_hunt_miss', '0'),
    act.setVar('live30_hunt_msg', ''),
  ];
  interact(p, 'pageEnter', [
    ...resetHunt,
    act.hide('live30-p20-ok', 'none'),
    act.hide('live30-p20-toast', 'none'),
    act.hide('live30-p20-confetti', 'none'),
    act.show('live30-p20-placeholder', 'none'),
  ]);
  interact(p, 'keyDown', [...resetHunt, act.hide('live30-p20-ok', 'none'), act.hide('live30-p20-toast', 'none'), act.hide('live30-p20-confetti', 'none'), act.resetPage()], { key: 'r' });
  interact(resetBtn, 'click', [...resetHunt, act.hide('live30-p20-ok', 'none'), act.hide('live30-p20-toast', 'none'), act.hide('live30-p20-confetti', 'none'), act.resetPage()]);

  HUNT_TILES.forEach((tile, i) => {
    const button = clueButtons[i];
    withPop(button, 300);
    if (tile.clue) {
      interact(button, 'click', [
        act.audio('live30-asset-click', false),
        act.hide(button.id, 'pop'),
        act.show(`live30-p20-clue-${tile.n}`, 'pop'),
        act.hide('live30-p20-placeholder', 'none'),
        act.hide('live30-p20-toast', 'none'),
        act.addVar('live30_hunt_found', '1'),
        act.branch(when('live30_hunt_found', 'gte', '3'), [
          act.show('live30-p20-ok', 'pop'),
          act.show('live30-p20-confetti', 'none'),
          act.audio('live30-asset-success', false),
        ]),
      ]);
    } else {
      interact(button, 'click', [
        act.audio('live30-asset-click', false),
        act.setVar('live30_hunt_msg', tile.decoy),
        act.addVar('live30_hunt_miss', '1'),
        act.show('live30-p20-toast', 'pop'),
      ]);
    }
  });

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(topCount, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  clueButtons.forEach((button, i) => animate(button, 'pop', { startMode: 'delay', delay: 360 + i * 35, duration: 440 }));
  animate(logCard, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(huntTimer, 'slideInRight', { startMode: 'delay', delay: 420, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 500, duration: 460 });
  animate(opsHint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 420 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是数据猎手，限时 60 秒。左边是“第 3 场复盘数据面板”，六个数据点都是真实复盘里常见的数字：平均停留 41 秒、点赞 2.1 万、商品点击率 18%、老粉占比 62%、投放 ROI 1.8、背景音乐换新歌。哪三个才是真线索？判断口径写在面板底部：真线索要能反映用户行为、转化或投放效率，并且能指导下一步动作。所以①停留 41 秒（比上场 58 秒掉了 17 秒，开场留人失效）、③点击率 18%（从 12% 升上来，货盘变强）、⑤ROI 1.8（低于保本线 2.0，投放亏钱）是三条真线索。点中真线索，按钮会变成绿色线索条并记入右侧记录，找齐 3 条弹出通关横幅和彩带；点到点赞、老粉占比、换背景音乐，会给出黄色提示告诉你为什么不是线索。想重来点「重新开始」或按 R 键；记得先点计时器开始倒计时。',
    goal: '练习从一堆复盘数据里区分“真线索”与“噪音”：只保留能反映行为/转化/效率、且能指导动作的数据。',
    points: [
      '三条真线索：平均停留 41 秒（开场留人）、商品点击率 18%（货盘吸引力）、投放 ROI 1.8（低于保本线）。',
      '三个非线索：点赞 2.1 万（热闹无成交）、老粉占比 62%（结果不是原因）、换背景音乐（无因果关系）。',
      '判断口径：能反映用户行为 / 转化 / 投放效率，并能指导下一步动作。',
      '点真线索会替换为绿色线索条并累加 live30_hunt_found；点非线索会弹出黄色解释并累加 live30_hunt_miss。',
    ],
    question: '为什么“点赞 2.1 万”不算线索？',
    answer: '点赞只代表情绪互动，无法说明用户为什么没买、也无法对应具体动作；如果点赞高但点击和成交低，反而提示“内容热闹、货盘或话术没接住”。',
    operation: '点击计时器开始 60 秒倒计时；依次点击 ①、③、⑤ 三枚数据按钮找齐线索，点 ②、④、⑥ 看非线索解释；点「重新开始」或按 R 键重置变量与页面；按 F 键全屏；点「下一章：复盘篇」进入第 21 页。',
    transition: '找到了三条线索，下一步要把它们放进一张完整的复盘看板里——从数据到结论，再到行动。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 直播复盘看板
function buildDashPage(): Page {
  const p = page('live30-dash', '直播复盘看板', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p22-kicker', '05 / 复盘看板 · LIVE DASHBOARD');
  const num = pageNum('live30-p22-num', 22);
  const title = pageTitle('live30-p22-title', '直播复盘看板：五场直播，看见趋势与峰值');
  const sub = pageSub('live30-p22-sub', '看板上是某账号连续 5 场直播的数据：第 3 场 GMV 冲到 31.2 万，为什么？点图表上的热点找答案。', false, 1520);
  const deco = icon({ id: 'live30-p22-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const trendChart = chart({
    id: 'live30-p22-chart', name: '近 5 场 GMV 折线图', x: 120, y: 244, width: 900, height: 344,
    chartType: 'line', title: '近 5 场 GMV 走势（万元）',
    categories: ['第 1 场', '第 2 场', '第 3 场', '第 4 场', '第 5 场'],
    series: [{ name: 'GMV', values: [12.6, 18.4, 31.2, 24.8, 27.5], color: C.pink }],
    options: { ...CHART_BASE, showLegend: false, showValues: true, showGrid: true, showAxis: true, yMin: 0, smooth: true, pointRadius: 6, valueSuffix: ' 万', fontSize: 14, titleSize: 19, padding: 20 },
    shadow: SHADOW,
  });
  const peakHot = hotspot({
    id: 'live30-p22-hot', name: '热点 · 第 3 场峰值', x: 563, y: 302, width: 44, height: 44,
    label: '峰值 31.2 万', labelColor: C.ink, labelPosition: 'right', color: C.gold, pulse: true, tipWidth: 330,
    tip: '第 3 场 GMV 31.2 万，平均停留 1 分 18 秒、商品点击率 34%，均为五场最高：停留做上去了，漏斗上层放大，成交自然爆发。',
  });

  const dashTable = table({
    id: 'live30-p22-table', name: '五场数据明细表', x: 1060, y: 244, width: 740, height: 344,
    columns: ['场次', 'GMV', '平均停留', '点击率', 'GPM'],
    rows: [
      ['第 1 场', '12.6 万', '42 秒', '22%', '2,520 元'],
      ['第 2 场', '18.4 万', '51 秒', '25%', '3,345 元'],
      ['第 3 场', '31.2 万', '1 分 18 秒', '34%', '3,628 元'],
      ['第 4 场', '24.8 万', '47 秒', '21%', '2,756 元'],
      ['第 5 场', '27.5 万', '56 秒', '28%', '3,438 元'],
    ],
    columnWeights: [0.8, 0.8, 1.0, 0.72, 0.98],
    style: {
      headerBg: C.plum, headerColor: C.onDark, rowBg: C.card, altRowBg: '#FBF2F6', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 15.5, headerFontSize: 15.5, paddingX: 12, rowHeight: 48, headerHeight: 46, radius: 16, align: 'left',
    },
    shadow: SHADOW,
  });

  const healthCard = group(
    [
      shape('roundRect', {
        id: 'live30-p22-health-bg', name: '流量健康度底板', x: 0, y: 0, width: 900, height: 300, radius: 26,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p22-health-icon', name: '健康度图标', x: 24, y: 18, width: 44, height: 44, icon: 'heart',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p22-health-title', name: '流量健康度标题', x: 80, y: 18, width: 520, height: 44, text: '第 3 场流量健康度',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      pillText({ id: 'live30-p22-health-tag', text: '三项均达标', x: 700, y: 22, width: 172, height: 36, bg: C.mintPale, color: C.mintDeep, fontSize: 16 }),
      t({
        id: 'live30-p22-lbl-stay', name: '停留指标说明', x: 28, y: 72, width: 640, height: 28, text: '平均停留 1 分 18 秒（目标 ≥ 60 秒）',
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p22-val-stay', name: '停留得分', x: 700, y: 72, width: 172, height: 28, text: '78 分',
        style: { fontSize: 18, fontWeight: 800, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      progress({
        id: 'live30-p22-bar-stay', name: '停留健康度进度条', x: 28, y: 104, width: 844, height: 20, value: 78,
        orientation: 'horizontal', trackColor: C.track, fillColor: C.pink, fillColor2: C.gold, radius: 10, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right',
      }),
      t({
        id: 'live30-p22-lbl-ctr', name: '点击率指标说明', x: 28, y: 140, width: 640, height: 28, text: '商品点击率 34%（目标 ≥ 20%，五场最高）',
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p22-val-ctr', name: '点击率得分', x: 700, y: 140, width: 172, height: 28, text: '84 分',
        style: { fontSize: 18, fontWeight: 800, color: C.violet, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      progress({
        id: 'live30-p22-bar-ctr', name: '点击率健康度进度条', x: 28, y: 172, width: 844, height: 20, value: 84,
        orientation: 'horizontal', trackColor: C.track, fillColor: C.violet, fillColor2: C.pink, radius: 10, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right',
      }),
      t({
        id: 'live30-p22-lbl-gpm', name: 'GPM 指标说明', x: 28, y: 208, width: 640, height: 28, text: 'GPM 3,628 元（目标 ≥ 2,500 元，五场最高）',
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p22-val-gpm', name: 'GPM 得分', x: 700, y: 208, width: 172, height: 28, text: '92 分',
        style: { fontSize: 18, fontWeight: 800, color: C.goldDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      progress({
        id: 'live30-p22-bar-gpm', name: 'GPM 健康度进度条', x: 28, y: 240, width: 844, height: 20, value: 92,
        orientation: 'horizontal', trackColor: C.track, fillColor: C.gold, fillColor2: C.pink, radius: 10, showLabel: false, labelColor: C.ink, fontSize: 14, labelPosition: 'right',
      }),
    ],
    { id: 'live30-p22-health', name: '流量健康度卡', x: 120, y: 612, width: 900, height: 300 },
  );

  const toggleBtn = pillBtn({ id: 'live30-p22-toggle', name: '切换行动清单按钮', label: '切换行动清单', x: 26, y: 228, width: 262, height: 54, tone: 'ghost', icon: 'edit', iconPosition: 'left', fontSize: 19 });
  withPop(toggleBtn);
  const conclusionBody = t({
    id: 'live30-p22-body', name: '复盘结论正文', x: 26, y: 74, width: 688, height: 140,
    text: '第 3 场 GMV 冲到 31.2 万，靠的不是流量最多（第 4 场场观 9 万更高），而是把平均停留拉到 1 分 18 秒、点击率拉到 34%，GPM 达到 3,628 元。结论：先把停留和点击做上去，再放大流量。',
    style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.7, wrap: true },
  });
  const conclusionAction = t({
    id: 'live30-p22-action', name: '下一场行动清单', x: 26, y: 74, width: 688, height: 140,
    text: '下一场行动：① 开场 60 秒沿用第 3 场的福利钩子与预告；② 爆款讲解卡在停留高点之前；③ 投放向第 3 场高转化人群包倾斜；④ 第 4 场场观高但 GPM 低，先查承接话术。',
    style: { fontSize: 17.5, fontWeight: 600, color: C.plum, lineHeight: 1.7, wrap: true },
  });
  conclusionAction.visible = false;
  const conclusionCard = group(
    [
      shape('roundRect', {
        id: 'live30-p22-conclusion-bg', name: '复盘结论底板', x: 0, y: 0, width: 740, height: 300, radius: 26,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p22-conclusion-icon', name: '复盘结论图标', x: 22, y: 18, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.goldPale }, radius: 13,
      }),
      t({
        id: 'live30-p22-conclusion-title', name: '复盘结论标题', x: 78, y: 18, width: 520, height: 44, text: '第 3 场复盘结论',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      conclusionBody,
      conclusionAction,
      toggleBtn,
    ],
    { id: 'live30-p22-conclusion', name: '复盘结论卡', x: 1060, y: 612, width: 740, height: 300 },
  );
  interact(toggleBtn, 'click', [act.audio('live30-asset-click', false), act.toggle('live30-p22-body', 'fade'), act.toggle('live30-p22-action', 'rise')]);

  const nav = navBar('live30-p22', {
    nextLabel: '下一站：复盘五步法',
    nextId: 'live30-review',
    hint: '点折线图上的热点看峰值原因 · 点「切换行动清单」看结论与行动 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p22-footer');

  add(p, k, num, title, sub, deco, trendChart, peakHot, dashTable, healthCard, conclusionCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(trendChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1000 });
  animate(peakHot, 'pop', { startMode: 'delay', delay: 540, duration: 460 });
  animate(dashTable, 'slideInRight', { startMode: 'delay', delay: 360, duration: 600 });
  animate(healthCard, 'slideInLeft', { startMode: 'delay', delay: 460, duration: 600 });
  animate(conclusionCard, 'slideInRight', { startMode: 'delay', delay: 540, duration: 600 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是直播复盘看板。先看左上折线图：连续 5 场 GMV 分别是 12.6 万、18.4 万、31.2 万、24.8 万、27.5 万，第 3 场是明显峰值。右边表格给出每场的平均停留、点击率和 GPM：第 3 场停留 1 分 18 秒、点击率 34%、GPM 3,628 元，全是五场最高；第 4 场场观 9 万是五场最高，但停留只有 47 秒、点击率 21%，GMV 反而掉到 24.8 万，GPM 只有 2,756 元。这说明第 3 场的爆发不是靠流量更多，而是靠停留和点击把漏斗上层放大了。左下健康度三条进度条把第 3 场的停留、点击率、GPM 和目标一对比，三项都达标、得分为 78、84、92。右下结论卡写得很清楚：先把停留和点击做上去，再放大流量；点「切换行动清单」还能看到下一场要做的四条具体动作。点图表上的热点可以看到这段峰值解读。',
    goal: '学会读多场趋势看板：对比表格指标、定位峰值场次的原因，并把结论转成下一场的行动清单。',
    points: [
      '五场 GMV：12.6 → 18.4 → 31.2 → 24.8 → 27.5 万，第 3 场为峰值。',
      '第 3 场三项最高：平均停留 1 分 18 秒、点击率 34%、GPM 3,628 元。',
      '第 4 场场观 9 万最高但 GPM 仅 2,756 元：流量大不等于效率高。',
      '结论转行动：复制开场钩子、爆款卡在停留高点前、投放向高转化人群倾斜。',
    ],
    question: '第 4 场场观是五场最高，为什么 GMV 却不是最高？',
    answer: '因为停留只有 47 秒、点击率只有 21%，流量进来后没被留住也没被引导点开商品，GPM 只有 2,756 元——承接效率低，流量再多也会漏掉。',
    operation: '点击折线图上的热点看第 3 场峰值原因；对照表格与三条进度条读数据；点「切换行动清单」在复盘结论与行动清单之间切换；按 F 键全屏；点「下一站：复盘五步法」进入第 23 页。',
    transition: '看板能告诉你“发生了什么”，但把经验变成方法还需要一套流程——下一站：复盘五步法。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 复盘五步法
const REVIEW_STEPS = [
  { title: '回顾目标', desc: '定标准', icon: 'target' },
  { title: '拆解数据', desc: '看漏斗', icon: 'chartBar' },
  { title: '定位归因', desc: '找原因', icon: 'search' },
  { title: '得出结论', desc: '写判断', icon: 'lightbulb' },
  { title: '落实行动', desc: '排动作', icon: 'edit' },
];

const REVIEW_STATUS_TEXT =
  '{{live30_review_step == "0" ? "第 1 步 · 回顾目标：先写下本场目标（GMV、场观、停留），没有目标就没有对错。" : live30_review_step == "1" ? "第 2 步 · 拆解数据：把场观 → 点击 → 下单 → 成交逐层算转化率，找出最低的一层。" : live30_review_step == "2" ? "第 3 步 · 定位归因：对照时间点与回放，把流量问题和承接问题分开。" : live30_review_step == "3" ? "第 4 步 · 得出结论：把原因写成一句可验证的判断，而不是“感觉不太好”。" : "第 5 步 · 落实行动：每条结论对应一个负责人、一个时间点、一个动作。"}}';

function buildReviewPage(): Page {
  const p = page('live30-review', '复盘五步法', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p23-kicker', '05 / 复盘方法 · REVIEW');
  const num = pageNum('live30-p23-num', 23);
  const title = pageTitle('live30-p23-title', '复盘五步法：把一场直播的经验变成方法');
  const sub = pageSub('live30-p23-sub', '点击步骤条里的每一步，下方会显示这一步的关键动作；五步走完，经验才能沉淀成下一场的方法。', false, 1520);
  const deco = icon({ id: 'live30-p23-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const reviewStepper = stepper({
    id: 'live30-p23-stepper', name: '复盘五步法步骤条', x: 120, y: 244, width: 1680, height: 162,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'live30_review_step',
    steps: REVIEW_STEPS.map((step, i) => ({ id: `live30-p23-step-${i + 1}`, title: step.title, desc: step.desc, icon: step.icon })),
    style: {
      accent: C.plum, doneColor: C.pink, lineColor: C.rule, titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 21, descSize: 14.5, radius: 16,
    },
    shadow: SHADOW,
  });

  const status = t({
    id: 'live30-p23-status', name: '当前复盘步骤说明（动态）', x: 120, y: 428, width: 1680, height: 44,
    text: REVIEW_STATUS_TEXT,
    style: { fontSize: 20, fontWeight: 700, color: C.pinkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const reviewTabs = tabs({
    id: 'live30-p23-tabs', name: '复盘三问标签页', x: 120, y: 492, width: 840, height: 412,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'live30-p23-tab-1', label: '数据', icon: 'chartBar', title: '复盘三问 · 数据', body: '① 目标完成了吗？——先对比目标与实际的 GMV、场观、停留。② 漏斗哪一层掉得最多？——算出四级转化率，找出最低的一层。③ 和上一场比，哪些指标明显变好或变差？——至少找出一好一坏。' },
      { id: 'live30-p23-tab-2', label: '归因', icon: 'search', title: '复盘三问 · 归因', body: '① 掉链子的时间点发生了什么？——对照回放看主播、货品、福利与流量。② 是流量问题还是承接问题？——量高但 GPM 低，多半是承接。③ 哪些是可控因素？——把平台大盘等不可控因素与话术、排品分开。' },
      { id: 'live30-p23-tab-3', label: '行动', icon: 'edit', title: '复盘三问 · 行动', body: '① 每条结论能不能落成一个动作？② 动作有没有负责人和截止时间？③ 下一场怎么验证它有没有效？——提前定好要看的那个指标，例如“平均停留 ≥ 60 秒”。' },
    ],
    style: {
      accent: C.pinkDeep, cardBg: C.card, cardBorder: C.rule, tabBg: '#F7E6EE', activeTabColor: C.plum, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 22, fontSize: 18.5, titleSize: 23, tabSize: 17,
    },
    shadow: SHADOW,
  });

  const flipTarget = flip({
    id: 'live30-p23-flip-target', name: '翻转卡 · 为什么复盘要先写目标', x: 1000, y: 492, width: 800, height: 200,
    radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么复盘要先写“目标”？', body: '提示：没有目标的复盘，最后会变成什么？', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '没有目标，就没有对错', body: '目标写下“本场要做到 GMV 30 万、停留 60 秒”，才有对比基准；否则只能凭感觉说“还不错”。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });
  const flipJudge = flip({
    id: 'live30-p23-flip-judge', name: '翻转卡 · 为什么结论要可验证', x: 1000, y: 704, width: 800, height: 200,
    radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么结论要写成“可验证的判断”？', body: '提示：“这场流量太差了”算好结论吗？', background: C.gold, color: C.ink, accent: C.plum },
    back: { title: '例：停留低于 50 秒时，GMV 难过 20 万', body: '可验证的判断能拿到下一场检验对错；模糊的感受既无法沉淀成方法，也无法分给团队执行。', background: C.plumDeep, color: C.onDark, accent: C.gold },
  });

  const nav = navBar('live30-p23', {
    nextLabel: '下一站：代码教学',
    nextId: 'live30-code',
    hint: '点击步骤条切换五步 · 点击标签页看复盘三问 · 点击翻转卡看答案 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p23-footer');

  add(p, k, num, title, sub, deco, reviewStepper, status, reviewTabs, flipTarget, flipJudge, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);
  interact(p, 'pageEnter', [act.setVar('live30_review_step', '0')]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(reviewStepper, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 360, duration: 460 });
  animate(reviewTabs, 'riseIn', { startMode: 'delay', delay: 420, duration: 600 });
  animate(flipTarget, 'slideInRight', { startMode: 'delay', delay: 480, duration: 580 });
  animate(flipJudge, 'slideInRight', { startMode: 'delay', delay: 540, duration: 580 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲复盘五步法，请同学依次点击步骤条：第一步回顾目标——先写下本场目标，比如 GMV、场观、停留要到多少，没有目标就没有对错；第二步拆解数据——把场观到点击、点击到下单、下单到成交逐层算转化率，找出最低的一层；第三步定位归因——对照时间点和回放，区分是流量问题还是承接问题；第四步得出结论——把原因写成一句可验证的判断，比如“停留低于 50 秒时 GMV 很难过 20 万”；第五步落实行动——每条结论对应一个负责人、一个时间点、一个动作。下方标签页的复盘三问分别从数据、归因、行动三个角度追问，点开每个标签都能看到三个问题。右边两张翻转卡分别解释了“为什么先写目标”和“为什么结论要可验证”。',
    goal: '掌握复盘五步法：回顾目标 → 拆解数据 → 定位归因 → 得出结论 → 落实行动，并能用复盘三问自检。',
    points: [
      '五步顺序：回顾目标、拆解数据、定位归因、得出结论、落实行动。',
      '复盘三问：数据问“目标差在哪一层”，归因问“是流量还是承接”，行动问“谁在什么时候做什么、怎么验证”。',
      '结论必须可验证；行动必须落实到负责人、时间点和动作。',
      '点击步骤条会把当前步骤索引写入 live30_review_step，并实时更新上方说明。',
    ],
    question: '“这场直播流量太差了”为什么不算一条好结论？',
    answer: '它既没有对比目标，也没有指出哪一层数据异常，更无法验证对错；改成“场观 8.6 万但停留只有 41 秒，开场 60 秒福利钩子失效”，就能直接对应到动作。',
    operation: '依次点击步骤条五个步骤，观察上方动态说明变化；点击三个标签页阅读复盘三问；点击两张翻转卡；按 F 键全屏；点「下一站：代码教学」进入第 24 页。',
    transition: '有了复盘方法，下一站用代码把复盘里最常用的两个指标——客单价和 GPM——亲手算一遍。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 代码教学
function buildCodePage(): Page {
  const p = page('live30-code', '代码教学算 GMV 与 GPM', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p24-kicker', '05 / 代码教学 · CODE LAB');
  const num = pageNum('live30-p24-num', 24);
  const title = pageTitle('live30-p24-title', '用 6 行 JS 算出 GMV 与 GPM');
  const sub = pageSub('live30-p24-sub', '读代码，预测控制台输出：先自己算，再点「运行代码」核对答案。', false, 1020);
  const deco = icon({ id: 'live30-p24-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const metricsCode = [
    '// 第 3 场直播核心数据',
    'const viewers = 86000;   // 场观人数',
    'const buyers = 3600;     // 成交单数',
    'const gmv = 312000;      // 成交额（元）',
    'const avgPrice = gmv / buyers;                   // 客单价',
    'const gpm = Math.round((gmv / viewers) * 1000);  // 千次观看成交额',
    '',
    "console.log('客单价', avgPrice.toFixed(1));",
    "console.log('GPM', gpm);",
  ].join('\n');

  const codeNode = codeBlock({
    id: 'live30-p24-code', name: '计算 GMV 与 GPM 的 JS 代码', x: 120, y: 252, width: 900, height: 404,
    language: 'javascript', filename: 'live-metrics.js', code: metricsCode,
    showHeader: true, showLineNumbers: true, wrap: false, highlightLines: [5, 6, 9],
    style: {
      background: C.codeBg, headerBg: C.plumDeep, headerColor: C.onDarkSoft, textColor: '#F7E9F1',
      lineNumberColor: '#8A6477', accent: C.pink, fontSize: 17, lineHeight: 1.62, radius: 20, padding: 22,
    },
    shadow: SHADOW,
  });

  const readTip = t({
    id: 'live30-p24-readtip', name: '读代码顺序提示', x: 120, y: 664, width: 900, height: 36,
    text: '读代码顺序：看变量存了什么 → 看第 5、6 行公式 → 看 console.log 打印了什么。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const runBtn = pillBtn({ id: 'live30-p24-run', name: '运行代码按钮', label: '运行代码', x: 120, y: 720, width: 228, height: 60, tone: 'pink', icon: 'play', iconPosition: 'left', fontSize: 22 });
  withPop(runBtn);

  const outWait = t({
    id: 'live30-p24-out-wait', name: '控制台等待提示', x: 76, y: 0, width: 556, height: 92,
    text: '控制台等待运行：点左侧「运行代码」查看输出',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const outReal = t({
    id: 'live30-p24-out-real', name: '控制台真实输出', x: 76, y: 0, width: 556, height: 92,
    text: '客单价 86.7　　GPM 3628',
    style: { fontFamily: MONO, fontSize: 25, fontWeight: 700, color: '#8FF0D4', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  outReal.visible = false;
  const outputCard = group(
    [
      shape('roundRect', {
        id: 'live30-p24-out-bg', name: '控制台输出底板', x: 0, y: 0, width: 652, height: 92, radius: 18,
        fill: { type: 'linear', color: C.plumDeep, color2: C.plumSoft, angle: 120, opacity: 1 },
        stroke: { color: C.pinkDeep, width: 1.6 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p24-out-icon', name: '终端图标', x: 22, y: 26, width: 40, height: 40, icon: 'play',
        color: C.pinkSoft, strokeWidth: 2, background: { type: 'solid', color: C.plum, opacity: 1 }, radius: 11,
      }),
      outWait,
      outReal,
    ],
    { id: 'live30-p24-output', name: '控制台输出卡', x: 368, y: 704, width: 652, height: 92 },
  );
  interact(runBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.hide('live30-p24-out-wait', 'none'),
    act.show('live30-p24-out-real', 'pop'),
  ]);

  const codeQuiz = quiz({
    id: 'live30-p24-quiz', name: '读代码预测输出（计分）', x: 1050, y: 252, width: 750, height: 432,
    prefix: '读代码预测 · 计分',
    question: '运行这段代码，控制台会依次输出什么？',
    options: [
      { id: 'live30-p24-opt-a', text: '客单价 86.7 / GPM 3628', correct: true },
      { id: 'live30-p24-opt-b', text: '客单价 86.7 / GPM 3627', correct: false },
      { id: 'live30-p24-opt-c', text: '客单价 86.0 / GPM 3628', correct: false },
      { id: 'live30-p24-opt-d', text: '客单价 86.7 / GPM 3629', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'live30_code_quiz',
    explanation: 'avgPrice = 312000 ÷ 3600 = 86.666…，toFixed(1) 四舍五入保留 1 位小数得 86.7；gpm = Math.round(312000 ÷ 86000 × 1000) = Math.round(3627.9) = 3628。注意 toFixed(1) 返回字符串，Math.round 才是四舍五入取整。',
    correctText: '预测正确！86.7 与 3628 都算对了。',
    wrongText: '再算一遍：注意 toFixed(1) 与 Math.round 的差别。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, optionBg: '#FBF2F6',
      optionHoverBg: C.pinkPale, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 19, questionSize: 22, radius: 18,
    },
    shadow: SHADOW,
  });

  const pitfallCard = group(
    [
      shape('roundRect', {
        id: 'live30-p24-pitfall-bg', name: '易错点底板', x: 0, y: 0, width: 750, height: 202, radius: 22,
        fill: { type: 'solid', color: C.goldPale, opacity: 1 }, stroke: { color: '#F0D49A', width: 2 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p24-pitfall-icon', name: '易错点图标', x: 22, y: 18, width: 44, height: 44, icon: 'warning',
        color: C.goldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 13,
      }),
      t({
        id: 'live30-p24-pitfall-title', name: '易错点标题', x: 78, y: 18, width: 500, height: 42, text: '三个代码坑',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p24-pitfall-body', name: '易错点正文', x: 26, y: 74, width: 700, height: 112,
        text: '① toFixed(1) 返回字符串，保留 1 位小数（86.666… → "86.7"）；\n② Math.round 才是四舍五入取整（3627.9 → 3628）；\n③ GPM 的单位是“元 / 千次观看”，公式里别忘了 × 1000。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.goldInk, lineHeight: 1.68, wrap: true },
      }),
    ],
    { id: 'live30-p24-pitfall', name: '代码易错点卡', x: 1050, y: 702, width: 750, height: 202 },
  );

  const nav = navBar('live30-p24', {
    nextLabel: '下一站：复盘报告填空',
    nextId: 'live30-report',
    hint: '先读代码在心里算一遍 · 完成右侧预测题（计分）· 点「运行代码」核对控制台输出 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p24-footer');

  add(p, k, num, title, sub, deco, codeNode, readTip, runBtn, outputCard, codeQuiz, pitfallCard, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(codeNode, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(readTip, 'fadeIn', { startMode: 'delay', delay: 400, duration: 460 });
  animate(runBtn, 'zoomIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(outputCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(codeQuiz, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(pitfallCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 540 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页用代码算复盘里最常用的两个指标。左边是 6 行 JS：场观 viewers 86000、成交单数 buyers 3600、成交额 gmv 312000；第 5 行 avgPrice = gmv / buyers 算客单价，第 6 行 gpm = Math.round((gmv / viewers) * 1000) 算千次观看成交额；第 8、9 行分别打印客单价（用 toFixed(1) 保留 1 位小数）和 GPM。请学生先别点运行，自己在心里算一遍：312000 ÷ 3600 = 86.666…，toFixed(1) 得 86.7；312000 ÷ 86000 × 1000 = 3627.9，Math.round 得 3628。然后到右侧预测题里选出“客单价 86.7 / GPM 3628”。选完再点「运行代码」核对控制台输出。右下角三个代码坑也请记牢：toFixed 返回字符串；Math.round 才是四舍五入；GPM 别忘乘 1000。',
    goal: '读懂一段真实业务代码，能预测输出并理解 toFixed 与 Math.round 的差别，会用代码算客单价与 GPM。',
    points: [
      'avgPrice = gmv / buyers = 312000 ÷ 3600 = 86.666…，toFixed(1) → 86.7。',
      'gpm = Math.round((gmv / viewers) * 1000) = Math.round(3627.9) = 3628。',
      'toFixed(1) 返回字符串；Math.round 四舍五入取整；GPM 别忘 × 1000。',
      '点「运行代码」才显示控制台输出，可先做完预测题再核对。',
    ],
    question: '如果第 3 场场观不是 86,000 而是 100,000，成交额仍是 312,000，GPM 会变成多少？',
    answer: '312000 ÷ 100000 × 1000 = 3120 元。场观变大而成交额不变，GPM 会下降——说明流量效率变低了。',
    operation: '阅读左侧 codeBlock 代码并在心里计算；完成右侧单选题（计分，答错可重试、有提示）；点「运行代码」查看控制台输出；按 F 键全屏；点「下一站：复盘报告填空」进入第 25 页。',
    transition: '算懂了 GPM 和客单价，下一站把它们填进一页复盘报告，再把结论写成能直接抄进周报的金句。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 复盘报告填空
function buildReportPage(): Page {
  const p = page('live30-report', '复盘报告填空', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p25-kicker', '05 / 复盘报告 · REPORT');
  const num = pageNum('live30-p25-num', 25);
  const title = pageTitle('live30-p25-title', '一页复盘报告：把数据填进模板');
  const sub = pageSub('live30-p25-sub', '第 3 场成交额 312,000 元、场观 86,000、成交 3,600 单：先填对 GPM 与客单价，再把结论写成一句话。', false, 1520);
  const deco = icon({ id: 'live30-p25-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkLine, strokeWidth: 1.6 });

  const reportBlank = fillBlank({
    id: 'live30-p25-blank', name: '复盘报告关键指标填空（计分）', x: 120, y: 252, width: 900, height: 470,
    prefix: '复盘报告填空 · 计分',
    question: '请根据第 3 场数据补全两个关键指标：',
    blanks: [
      { id: 'live30-p25-blank-gpm', label: 'GPM（千次观看成交额，元）= 成交额 ÷ 场观 × 1000 =', placeholder: '填数字', answers: ['3628', '3,628'], width: 180 },
      { id: 'live30-p25-blank-uv', label: '客单价（元）= 成交额 ÷ 成交单数 =', placeholder: '保留 1 位小数', answers: ['86.7', '86.70'], width: 180 },
    ],
    variableName: 'live30_report_blank',
    explanation: 'GPM = 312,000 ÷ 86,000 × 1000 ≈ 3628 元；客单价 = 312,000 ÷ 3,600 ≈ 86.7 元。GPM 衡量流量效率，客单价衡量每一单的含金量。',
    correctText: '填写正确！GPM 3628 元、客单价 86.7 元。',
    wrongText: '检查一下：GPM 别忘了 × 1000，客单价保留 1 位小数。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, inputBg: '#FFF7FA', inputBorder: C.pinkLine,
      focusColor: C.pink, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red, fontSize: 19, questionSize: 22, radius: 20,
    },
    shadow: SHADOW,
  });

  const quoteCard = group(
    [
      shape('roundRect', {
        id: 'live30-p25-quote-bg', name: '报告金句底板', x: 0, y: 0, width: 900, height: 152, radius: 24,
        fill: { type: 'linear', color: C.plum, color2: C.plumSoft, angle: 130, opacity: 1 },
        stroke: { color: C.pinkDeep, width: 1.6 }, shadow: DARK_SHADOW,
      }),
      icon({
        id: 'live30-p25-quote-icon', name: '报告金句图标', x: 22, y: 18, width: 42, height: 42, icon: 'message',
        color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: C.plumDeep, opacity: 1 }, radius: 12,
      }),
      t({
        id: 'live30-p25-quote-title', name: '报告金句标题', x: 76, y: 18, width: 500, height: 42, text: '报告金句（直接抄进周报）',
        style: { fontSize: 21, fontWeight: 800, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p25-quote-body', name: '报告金句正文', x: 26, y: 68, width: 848, height: 72,
        text: '「第 3 场 GMV 31.2 万元，环比第 2 场 +69.6%；平均停留提升到 1 分 18 秒、商品点击率 34%，是增长主因。下一场重点：复制开场钩子，并把投放向高转化人群倾斜。」',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDark, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'live30-p25-quote', name: '报告金句卡', x: 120, y: 748, width: 900, height: 152 },
  );

  const templateTable = table({
    id: 'live30-p25-table', name: '一页复盘模板表', x: 1060, y: 252, width: 740, height: 330,
    columns: ['模块', '写什么', '本场示例'],
    rows: [
      ['目标', 'GMV / 场观 / 停留', '30 万 / 8 万 / 60 秒'],
      ['结果', '实际三项数据', '31.2 万 / 8.6 万 / 78 秒'],
      ['差距', '差在哪一层', '达标，点击率 +10%'],
      ['归因', '一到两条原因', '开场钩子 + 福利预告'],
      ['行动', '下一场的动作', '复制开场 + 倾斜投放'],
    ],
    columnWeights: [0.6, 1.25, 1.35],
    style: {
      headerBg: C.plum, headerColor: C.onDark, rowBg: C.card, altRowBg: '#FBF2F6', borderColor: C.rule, borderWidth: 1,
      textColor: C.ink, fontSize: 15.5, headerFontSize: 15.5, paddingX: 13, rowHeight: 48, headerHeight: 46, radius: 16, align: 'left',
    },
    shadow: SHADOW,
  });

  const flipOnePage = flip({
    id: 'live30-p25-flip', name: '翻转卡 · 为什么复盘报告只写一页', x: 1060, y: 602, width: 740, height: 200,
    radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '为什么复盘报告只写“一页”？', body: '提示：写给谁看？他们最关心哪三件事？', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '给老板和团队看的三件事', body: '目标差多少、为什么、下一场怎么改。一页写清结论与动作，细节留在录屏和数据表里备查。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });

  const reportTip = t({
    id: 'live30-p25-tip', name: '报告填写提示', x: 1060, y: 824, width: 740, height: 64,
    text: '提示：先填空再看金句——金句里的 GPM、客单价和你的答案对得上吗？点翻转卡看“一页报告”的写法。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.5 },
  });

  const nav = navBar('live30-p25', {
    nextLabel: '下一章：实战篇',
    nextId: 'live30-ch6',
    hint: '在两个空格里填数字（回车或失焦判题，可重试）· 点击翻转卡看提示 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p25-footer');

  add(p, k, num, title, sub, deco, reportBlank, quoteCard, templateTable, flipOnePage, reportTip, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(reportBlank, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(quoteCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(templateTable, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(flipOnePage, 'slideInRight', { startMode: 'delay', delay: 480, duration: 580 });
  animate(reportTip, 'fadeIn', { startMode: 'delay', delay: 620, duration: 460 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 360, 6200);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是复盘报告填空。题目给了第 3 场三个数字：成交额 312,000 元、场观 86,000、成交 3,600 单。请学生在左边两个空格里分别填出 GPM 和客单价：GPM = 312,000 ÷ 86,000 × 1000 ≈ 3628 元；客单价 = 312,000 ÷ 3,600 ≈ 86.7 元。填完按回车或点到别处就会判题，答对有绿色提示，答错可重试并会提示检查 × 1000 和保留 1 位小数。右边是一页复盘模板，从目标、结果、差距、归因到行动共五栏，每栏都给了一个本场示例。最下面的报告金句展示了怎么把结论写成一句话：“第 3 场 GMV 31.2 万元，环比第 2 场 +69.6%；平均停留提升到 1 分 18 秒、商品点击率 34%，是增长主因。下一场重点：复制开场钩子，并把投放向高转化人群倾斜。”这就是可以直接抄进周报的写法。点翻转卡还能看到为什么报告只写一页。',
    goal: '会计算并填写 GPM 与客单价，掌握“目标—结果—差距—归因—行动”的一页复盘模板写法。',
    points: [
      'GPM = 312,000 ÷ 86,000 × 1000 ≈ 3628 元；客单价 = 312,000 ÷ 3,600 ≈ 86.7 元。',
      '一页复盘模板五栏：目标、结果、差距、归因、行动。',
      '金句口径：先给结果（GMV 31.2 万、环比 +69.6%），再给主因（停留 1 分 18 秒、点击率 34%），最后给下一场重点。',
      '报告只写一页：目标差多少、为什么、下一场怎么改。',
    ],
    question: '环比 +69.6% 是怎么算出来的？',
    answer: '(31.2 − 18.4) ÷ 18.4 = 12.8 ÷ 18.4 ≈ 69.6%。环比看的是与上一场的增长比例，写报告时先给绝对值再给环比更有说服力。',
    operation: '在 fillBlank 的两个空格里输入 3628 与 86.7，按回车或失焦判题（计分，答错可重试）；阅读一页复盘模板表与报告金句卡；点击翻转卡；按 F 键全屏；点「下一章：实战篇」进入第 26 页。',
    transition: '六章方法到这里已经全部走完，下一章是实战：先做两个情景决策，再参加粉丝投票与全链路通关。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 情景决策
function buildDecidePage(): Page {
  const p = page('live30-decide', '情景决策', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p27-kicker', '06 / 情景决策 · ROLE PLAY');
  const num = pageNum('live30-p27-num', 27);
  const title = pageTitle('live30-p27-title', '情景决策：换你当主播，这两个瞬间怎么选？');
  const sub = pageSub('live30-p27-sub', '两个真实直播瞬间，每个都有 A / B / C 三种应对；先选，再看现场反馈与最佳实践。', false, 1020);
  const topStatus = t({
    id: 'live30-p27-top', name: '已决策进度（动态）', x: 1120, y: 176, width: 680, height: 36,
    text: '已决策 {{(live30_decide_1 == "" ? 0 : 1) + (live30_decide_2 == "" ? 0 : 1)}} / 2',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // —— 情景 01
  const s1Bg = shape('roundRect', {
    id: 'live30-p27-s1-bg', name: '情景 01 底板', x: 120, y: 240, width: 1680, height: 310, radius: 24,
    fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
  });
  const s1Tag = pillText({ id: 'live30-p27-s1-tag', text: '情景 01 · 在线人数突然掉了一半', x: 144, y: 258, width: 388, height: 38, bg: C.pinkPale, color: C.pinkDeep, fontSize: 16.5 });
  const s1Text = t({
    id: 'live30-p27-s1-text', name: '情景 01 题目', x: 144, y: 304, width: 1620, height: 44,
    text: '开播 25 分钟，在线从 3,000 掉到 1,500，评论区开始刷“是不是没货了”。此时你先做什么？',
    style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const s1Buttons = [
    { id: 'live30-p27-s1-a', label: 'A. 马上加推福利，预告 3 分钟后开抢' },
    { id: 'live30-p27-s1-b', label: 'B. 继续讲爆款，把脚本走完再说' },
    { id: 'live30-p27-s1-c', label: 'C. 让中控临时降价，把价格打到最低' },
  ].map((item, i) =>
    btn({
      id: item.id, name: `情景一选项 ${['A', 'B', 'C'][i]}`, x: 144 + i * 560, y: 362, width: 520, height: 78,
      label: item.label, icon: '', hoverEffect: 'scale',
      style: {
        background: '#FFF7FA', hoverBackground: C.pinkPale, textColor: C.ink, fontSize: 19, fontWeight: 700,
        radius: 18, borderColor: C.pinkLine, borderWidth: 2, paddingX: 16,
      },
    }),
  );
  const s1Init = t({
    id: 'live30-p27-s1-init', name: '情景 01 初始提示', x: 144, y: 458, width: 1620, height: 76, text: '点击 A / B / C 做出你的选择，马上看到现场反馈。', radius: 16, padding: 14,
    background: { type: 'solid', color: '#FBF2F6', opacity: 1 },
    style: { fontSize: 18.5, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.45 },
  });
  const fbMeta1 = [
    { key: 'a', text: '✓ 最佳应对：先用福利款 + 明确的时间点把人留住，等在线回升再讲爆款；停留回来了，转化才有基础。', bg: C.mintPale, color: C.mintDeep },
    { key: 'b', text: '✗ 继续走脚本：在线下滑时用户注意力已经流失，爆款讲得再好也没人听；先保停留，再讲成交。', bg: C.goldPale, color: C.goldInk },
    { key: 'c', text: '✗ 临时降价：会伤害已下单用户、打乱价格体系；而且没有福利钩子，人还是留不住。', bg: C.redPale, color: C.red },
  ];
  const s1Feedbacks = fbMeta1.map((fb) => {
    const node = t({
      id: `live30-p27-s1-fb-${fb.key}`, name: `情景 01 反馈 ${fb.key.toUpperCase()}`, x: 144, y: 458, width: 1620, height: 76, text: fb.text, radius: 16, padding: 14,
      background: { type: 'solid', color: fb.bg, opacity: 1 },
      style: { fontSize: 18.5, fontWeight: 600, color: fb.color, valign: 'middle', wrap: false, lineHeight: 1.45 },
    });
    node.visible = false;
    return node;
  });

  // —— 情景 02
  const s2Bg = shape('roundRect', {
    id: 'live30-p27-s2-bg', name: '情景 02 底板', x: 120, y: 562, width: 1680, height: 296, radius: 24,
    fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
  });
  const s2Tag = pillText({ id: 'live30-p27-s2-tag', text: '情景 02 · 爆款突然爆单，库存只剩 200 件', x: 144, y: 578, width: 430, height: 38, bg: C.goldPale, color: C.goldInk, fontSize: 16.5 });
  const s2Text = t({
    id: 'live30-p27-s2-text', name: '情景 02 题目', x: 144, y: 622, width: 1620, height: 44,
    text: '讲爆款时突然涌进 5,000 人，库存只剩 200 件，后台一直提示“即将售罄”。此时你怎么做？',
    style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const s2Buttons = [
    { id: 'live30-p27-s2-a', label: 'A. 立刻喊“最后 200 件”，按原价卖完下架' },
    { id: 'live30-p27-s2-b', label: 'B. 先报库存倒计时，再加一轮预售承接没抢到的人' },
  ].map((item, i) =>
    btn({
      id: item.id, name: `情景二选项 ${['A', 'B'][i]}`, x: 144 + i * 856, y: 676, width: 800, height: 74,
      label: item.label, icon: '', hoverEffect: 'scale',
      style: {
        background: '#FFF7FA', hoverBackground: C.pinkPale, textColor: C.ink, fontSize: 19, fontWeight: 700,
        radius: 18, borderColor: C.pinkLine, borderWidth: 2, paddingX: 16,
      },
    }),
  );
  const s2Init = t({
    id: 'live30-p27-s2-init', name: '情景 02 初始提示', x: 144, y: 764, width: 1620, height: 66, text: '第二题：点击 A 或 B 做出选择。', radius: 16, padding: 14,
    background: { type: 'solid', color: '#FBF2F6', opacity: 1 },
    style: { fontSize: 18.5, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.45 },
  });
  const fbMeta2 = [
    { key: 'a', text: '△ 稳妥但有损失：200 件卖完就断货，5,000 人刚被点燃的购买欲被浪费，还容易收到“抢不到”的抱怨。', bg: C.goldPale, color: C.goldInk },
    { key: 'b', text: '✓ 最佳应对：用库存倒计时制造紧迫感，同时上预售链接承接溢出的流量，把“爆单”变成“持续单”。', bg: C.mintPale, color: C.mintDeep },
  ];
  const s2Feedbacks = fbMeta2.map((fb) => {
    const node = t({
      id: `live30-p27-s2-fb-${fb.key}`, name: `情景 02 反馈 ${fb.key.toUpperCase()}`, x: 144, y: 764, width: 1620, height: 66, text: fb.text, radius: 16, padding: 14,
      background: { type: 'solid', color: fb.bg, opacity: 1 },
      style: { fontSize: 18.5, fontWeight: 600, color: fb.color, valign: 'middle', wrap: false, lineHeight: 1.45 },
    });
    node.visible = false;
    return node;
  });

  const resetBtn = pillBtn({ id: 'live30-p27-reset', name: '重选情景按钮', label: '重选本页情景', x: 120, y: 872, width: 236, height: 50, tone: 'ghost', icon: 'refresh', iconPosition: 'left', fontSize: 19 });
  withPop(resetBtn);
  const resetHint = t({
    id: 'live30-p27-reset-hint', name: '情景决策操作提示', x: 376, y: 876, width: 900, height: 42,
    text: '两个情景都选到最佳应对（情景一 A、情景二 B）会撒彩带；点「重选本页情景」或按 R 键重置。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const confetti = effect({
    id: 'live30-p27-confetti', name: '最佳决策彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 44, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p27', {
    nextLabel: '下一关：粉丝投票',
    nextId: 'live30-vote',
    hint: '点击 A / B / C 做决策看现场反馈 · 情景一 A + 情景二 B 触发彩带 · 按 R 键重置 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p27-footer');

  add(p, k, num, title, sub, topStatus, s1Bg, s1Tag, s1Text, ...s1Buttons, s1Init, ...s1Feedbacks, s2Bg, s2Tag, s2Text, ...s2Buttons, s2Init, ...s2Feedbacks, resetBtn, resetHint, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  const resetDecide = [
    act.setVar('live30_decide_1', ''),
    act.setVar('live30_decide_2', ''),
    act.hide('live30-p27-s1-fb-a', 'none'),
    act.hide('live30-p27-s1-fb-b', 'none'),
    act.hide('live30-p27-s1-fb-c', 'none'),
    act.hide('live30-p27-s2-fb-a', 'none'),
    act.hide('live30-p27-s2-fb-b', 'none'),
    act.hide('live30-p27-confetti', 'none'),
  ];
  interact(p, 'pageEnter', [...resetDecide, act.show('live30-p27-s1-init', 'none'), act.show('live30-p27-s2-init', 'none')]);
  interact(p, 'keyDown', [...resetDecide, act.resetPage()], { key: 'r' });

  const s1HideAll = [act.hide('live30-p27-s1-init', 'none'), act.hide('live30-p27-s1-fb-a', 'none'), act.hide('live30-p27-s1-fb-b', 'none'), act.hide('live30-p27-s1-fb-c', 'none')];
  const s2HideAll = [act.hide('live30-p27-s2-init', 'none'), act.hide('live30-p27-s2-fb-a', 'none'), act.hide('live30-p27-s2-fb-b', 'none')];

  s1Buttons.forEach((button, i) => {
    const key = ['a', 'b', 'c'][i];
    withPop(button, 300);
    const actions = [
      act.audio('live30-asset-click', false),
      act.setVar('live30_decide_1', key.toUpperCase()),
      ...s1HideAll,
      act.show(`live30-p27-s1-fb-${key}`, 'pop'),
    ];
    if (key === 'a') {
      actions.push(
        act.branch(when('live30_decide_2', 'eq', 'B'), [
          act.show('live30-p27-confetti', 'none'),
          act.audio('live30-asset-success', false),
        ]),
      );
    } else {
      actions.push(act.hide('live30-p27-confetti', 'none'));
    }
    interact(button, 'click', actions);
  });

  s2Buttons.forEach((button, i) => {
    const key = ['a', 'b'][i];
    withPop(button, 300);
    const actions = [
      act.audio('live30-asset-click', false),
      act.setVar('live30_decide_2', key.toUpperCase()),
      ...s2HideAll,
      act.show(`live30-p27-s2-fb-${key}`, 'pop'),
    ];
    if (key === 'b') {
      actions.push(
        act.branch(when('live30_decide_1', 'eq', 'A'), [
          act.show('live30-p27-confetti', 'none'),
          act.audio('live30-asset-success', false),
        ]),
      );
    } else {
      actions.push(act.hide('live30-p27-confetti', 'none'));
    }
    interact(button, 'click', actions);
  });

  interact(resetBtn, 'click', [...resetDecide, act.resetPage()]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(topStatus, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(s1Bg, 'slideInLeft', { startMode: 'delay', delay: 250, duration: 600 });
  animate(s1Tag, 'fadeIn', { startMode: 'delay', delay: 300, duration: 420 });
  animate(s1Text, 'riseIn', { startMode: 'delay', delay: 330, duration: 500 });
  s1Buttons.forEach((button, i) => animate(button, 'pop', { startMode: 'delay', delay: 380 + i * 45, duration: 460 }));
  animate(s1Init, 'fadeIn', { startMode: 'delay', delay: 500, duration: 420 });
  animate(s2Bg, 'slideInLeft', { startMode: 'delay', delay: 430, duration: 600 });
  animate(s2Tag, 'fadeIn', { startMode: 'delay', delay: 470, duration: 420 });
  animate(s2Text, 'riseIn', { startMode: 'delay', delay: 490, duration: 500 });
  s2Buttons.forEach((button, i) => animate(button, 'pop', { startMode: 'delay', delay: 530 + i * 45, duration: 460 }));
  animate(s2Init, 'fadeIn', { startMode: 'delay', delay: 600, duration: 420 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 640, duration: 460 });
  animate(resetHint, 'fadeIn', { startMode: 'delay', delay: 660, duration: 420 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是情景决策，请全班当一回主播。情景一：开播 25 分钟，在线从 3,000 掉到 1,500，评论区开始问是不是没货了。A 是马上加推福利、预告 3 分钟后开抢；B 是继续讲爆款走完脚本；C 是让中控临时降价打到最低。请学生举手选，再点按钮看反馈：最佳应对是 A——先用福利款加明确时间点把停留拉回来，在线回升后再讲爆款；B 的问题是在线下滑时用户注意力已经流失；C 临时降价伤害已下单用户还打乱价格体系。情景二：讲爆款时突然涌进 5,000 人，库存只剩 200 件。A 是喊最后 200 件原价卖完下架；B 是先报库存倒计时再加一轮预售。最佳应对是 B——倒计时制造紧迫感，预售链接承接没抢到的人，把爆单变成持续单。两个情景都选到最佳应对（一 A 二 B）会撒彩带。点「重选本页情景」或按 R 键可以重置。',
    goal: '通过两个真实直播瞬间的情景决策，练习“先保停留再讲成交”与“用预售承接溢出流量”的临场判断。',
    points: [
      '情景一最佳应对 A：福利款 + 明确时间点拉回停留；继续走脚本或临时降价都不可取。',
      '情景二最佳应对 B：库存倒计时 + 预售承接，把爆单变持续单。',
      '点击选项会写入 live30_decide_1 / live30_decide_2，并切换对应的三条反馈文本。',
      '两个情景都选到最佳应对触发彩带与成功提示音。',
    ],
    question: '情景一里为什么不能“让中控临时降价”？',
    answer: '临时降价会让刚下单的用户觉得被背刺、引发退款与投诉，也会打乱价格体系和后续大促的价盘；更关键的是没有福利钩子和时间点，观众依然没有留下来的理由。',
    operation: '依次点击情景一的 A / B / C 与情景二的 A / B 查看反馈；按最佳应对（A、B）触发彩带；点「重选本页情景」或按 R 键重置两个决策变量并恢复初始提示；按 F 键全屏；点「下一关：粉丝投票」进入第 28 页。',
    transition: '临场决策考完了，下一关轻松一点：把选品权交给观众——现场投票，看看下一场主推哪一款。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 粉丝互动投票
const VOTE_LEAD_TEXT =
  '{{live30_vote_a + live30_vote_b + live30_vote_c == 0 ? "还没有人投票，点上方按钮为喜欢的商品投出第一票。" : live30_vote_a >= live30_vote_b && live30_vote_a >= live30_vote_c ? (live30_vote_a == live30_vote_b && live30_vote_b == live30_vote_c ? "三款票数战平，再拉几票分出胜负。" : live30_vote_a == live30_vote_b ? "A、B 两款并列领先。" : live30_vote_a == live30_vote_c ? "A、C 两款并列领先。" : "A 款 · 轻氧保温杯暂时领先。") : live30_vote_b >= live30_vote_c ? (live30_vote_b == live30_vote_c ? "B、C 两款并列领先。" : "B 款 · 便携榨汁杯暂时领先。") : "C 款 · 桌面香薰机暂时领先。"}}';

function buildVotePage(): Page {
  const p = page('live30-vote', '粉丝互动投票', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p28-kicker', '06 / 现场投票 · LIVE VOTE');
  const num = pageNum('live30-p28-num', 28);
  const title = pageTitle('live30-p28-title', '粉丝投票：下一场主推哪一款？');
  const sub = pageSub('live30-p28-sub', '三款候选新品，每位观众可多次投票（模拟刷票）；票数实时更新，想清零可点「重置票数」。', false, 1020);
  const topVotes = t({
    id: 'live30-p28-top', name: '总票数（动态）', x: 1120, y: 176, width: 680, height: 36,
    text: '当前共 {{live30_vote_a + live30_vote_b + live30_vote_c}} 票',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  interface VoteProduct {
    key: 'a' | 'b' | 'c';
    x: number;
    badge: string;
    badgeBg: string;
    badgeColor: string;
    icon: string;
    iconColor: string;
    iconBg: string;
    name: string;
    desc: string;
    price: string;
    tone: BtnTone;
    btnLabel: string;
  }
  const products: VoteProduct[] = [
    { key: 'a', x: 120, badge: '候选 A', badgeBg: C.pinkPale, badgeColor: C.pinkDeep, icon: 'fire', iconColor: C.pinkDeep, iconBg: C.pinkPale, name: '轻氧保温杯 500ml', desc: '316 不锈钢 · 24h 保温 · 莫兰迪三色', price: '直播价 ¥59', tone: 'pink', btnLabel: '投 A 一票' },
    { key: 'b', x: 700, badge: '候选 B', badgeBg: C.goldPale, badgeColor: C.goldInk, icon: 'leaf', iconColor: C.mintDeep, iconBg: C.mintPale, name: '便携榨汁杯 350ml', desc: 'USB-C 充电 · 40 秒鲜榨 · 随行杯盖', price: '直播价 ¥89', tone: 'gold', btnLabel: '投 B 一票' },
    { key: 'c', x: 1280, badge: '候选 C', badgeBg: C.violetPale, badgeColor: '#3B2A9E', icon: 'sparkles', iconColor: C.violet, iconBg: C.violetPale, name: '桌面香薰机', desc: '静音雾化 · 氛围夜灯 · 3 档定时', price: '直播价 ¥129', tone: 'primary', btnLabel: '投 C 一票' },
  ];
  const voteButtons: Record<string, ButtonNode> = {};
  const voteCards = products.map((product) => {
    const voteBtn = pillBtn({ id: `live30-p28-vote-${product.key}`, name: `给候选 ${product.key.toUpperCase()} 投票按钮`, label: product.btnLabel, x: 24, y: 216, width: 472, height: 56, tone: product.tone, icon: 'thumbsUp', iconPosition: 'left', fontSize: 21 });
    voteButtons[product.key] = voteBtn;
    return group(
      [
        shape('roundRect', {
          id: `live30-p28-card-${product.key}-bg`, name: `候选 ${product.key.toUpperCase()} 卡片底板`, x: 0, y: 0, width: 520, height: 296, radius: 26,
          fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
        }),
        pillText({ id: `live30-p28-card-${product.key}-badge`, text: product.badge, x: 24, y: 22, width: 112, height: 34, bg: product.badgeBg, color: product.badgeColor, fontSize: 16 }),
        icon({
          id: `live30-p28-card-${product.key}-icon`, name: `候选 ${product.key.toUpperCase()} 图标`, x: 24, y: 66, width: 88, height: 88, icon: product.icon,
          color: product.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: product.iconBg }, radius: 22,
        }),
        t({
          id: `live30-p28-card-${product.key}-name`, name: `候选 ${product.key.toUpperCase()} 商品名`, x: 130, y: 62, width: 366, height: 40, text: product.name,
          style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `live30-p28-card-${product.key}-desc`, name: `候选 ${product.key.toUpperCase()} 卖点`, x: 130, y: 104, width: 366, height: 30, text: product.desc,
          style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `live30-p28-card-${product.key}-price`, name: `候选 ${product.key.toUpperCase()} 价格`, x: 130, y: 136, width: 366, height: 40, text: product.price,
          style: { fontSize: 26, fontWeight: 800, color: C.pinkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `live30-p28-card-${product.key}-count`, name: `候选 ${product.key.toUpperCase()} 票数（动态）`, x: 24, y: 172, width: 472, height: 36, text: `票数：{{live30_vote_${product.key}}} 票`,
          style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        voteBtn,
      ],
      { id: `live30-p28-card-${product.key}`, name: `候选 ${product.key.toUpperCase()} 投票卡`, x: product.x, y: 252, width: 520, height: 296 },
    );
  });

  const tallyRows = [
    { key: 'a', y: 82, bg: C.pinkPale, color: C.plum, text: 'A 款 · 轻氧保温杯：{{live30_vote_a}} 票' },
    { key: 'b', y: 148, bg: C.goldPale, color: C.goldInk, text: 'B 款 · 便携榨汁杯：{{live30_vote_b}} 票' },
    { key: 'c', y: 214, bg: C.violetPale, color: '#3B2A9E', text: 'C 款 · 桌面香薰机：{{live30_vote_c}} 票' },
  ].map((row) =>
    t({
      id: `live30-p28-tally-${row.key}`, name: `实时计票 ${row.key.toUpperCase()}（动态）`, x: 26, y: row.y, width: 988, height: 56, text: row.text, radius: 16, padding: 18,
      background: { type: 'solid', color: row.bg, opacity: 1 },
      style: { fontSize: 23, fontWeight: 700, color: row.color, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const leadText = t({
    id: 'live30-p28-lead', name: '领先提示（动态）', x: 26, y: 280, width: 988, height: 34, text: VOTE_LEAD_TEXT,
    style: { fontSize: 19, fontWeight: 700, color: C.pinkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tallyCard = group(
    [
      shape('roundRect', {
        id: 'live30-p28-tally-bg', name: '实时计票底板', x: 0, y: 0, width: 1040, height: 332, radius: 26,
        fill: { type: 'solid', color: C.card, opacity: 1 }, stroke: { color: C.rule, width: 1.6 }, shadow: SHADOW,
      }),
      icon({
        id: 'live30-p28-tally-icon', name: '实时计票图标', x: 24, y: 18, width: 44, height: 44, icon: 'chartBar',
        color: C.pinkDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.pinkPale }, radius: 13,
      }),
      t({
        id: 'live30-p28-tally-title', name: '实时计票标题', x: 80, y: 18, width: 400, height: 44, text: '实时计票',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...tallyRows,
      leadText,
    ],
    { id: 'live30-p28-tally', name: '实时计票面板', x: 120, y: 572, width: 1040, height: 332 },
  );

  const voteTimer = timer({
    id: 'live30-p28-timer', name: '投票倒计时', x: 1200, y: 572, width: 250, height: 156,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '投票截止！',
    style: { color: C.plum, bg: C.card, borderColor: C.rule, accent: C.pinkDeep, fontSize: 38, radius: 22 },
    shadow: SHADOW,
  });
  const resetBtn = pillBtn({ id: 'live30-p28-reset', name: '重置票数按钮', label: '重置票数', x: 1470, y: 586, width: 330, height: 58, tone: 'ghost', icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  withPop(resetBtn);
  const resetNote = t({
    id: 'live30-p28-reset-note', name: '投票规则说明', x: 1470, y: 654, width: 330, height: 60,
    text: '可多次投票模拟刷票；点「重置票数」或按 R 键清零。',
    style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.45 },
  });

  const flipVote = flip({
    id: 'live30-p28-flip', name: '翻转卡 · 投票结果怎么用', x: 1200, y: 728, width: 600, height: 176,
    radius: 20, titleSize: 20, bodySize: 15, hint: '点击翻面看答案', shadow: SHADOW,
    front: { title: '投票结果怎么用？', body: '提示：下一场排品前，投票数据能帮你做什么？', background: C.plum, color: C.onDark, accent: C.gold },
    back: { title: '高票款优先排进“爆款位”', body: '票数代表需求热度；投票后顺势预告“得票最高款下场上链接”，还能把观众留到下一场。', background: C.card, color: C.ink, accent: C.pinkDeep },
  });

  const nav = navBar('live30-p28', {
    nextLabel: '下一关：全链路通关',
    nextId: 'live30-final',
    hint: '每位观众可多次投票 · 票数与领先提示实时更新 · 点「重置票数」或按 R 键清零 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p28-footer');

  add(p, k, num, title, sub, topVotes, ...voteCards, tallyCard, voteTimer, resetBtn, resetNote, flipVote, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  const resetVotes = [
    act.setVar('live30_vote_a', '0'),
    act.setVar('live30_vote_b', '0'),
    act.setVar('live30_vote_c', '0'),
  ];
  interact(p, 'pageEnter', [...resetVotes]);
  interact(p, 'keyDown', [...resetVotes, act.resetPage()], { key: 'r' });
  interact(resetBtn, 'click', [...resetVotes, act.resetPage()]);

  (['a', 'b', 'c'] as const).forEach((key) => {
    const button = voteButtons[key];
    withPop(button, 320);
    interact(button, 'click', [act.audio('live30-asset-click', false), act.addVar(`live30_vote_${key}`, '1')]);
  });

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(topVotes, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  voteCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 60, duration: 540 }));
  animate(tallyCard, 'slideInLeft', { startMode: 'delay', delay: 440, duration: 600 });
  animate(voteTimer, 'slideInRight', { startMode: 'delay', delay: 500, duration: 560 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 540, duration: 460 });
  animate(resetNote, 'fadeIn', { startMode: 'delay', delay: 570, duration: 420 });
  animate(flipVote, 'slideInRight', { startMode: 'delay', delay: 600, duration: 580 });
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是粉丝互动投票：下一场主推哪一款？三张候选卡——A 轻氧保温杯 59 元、B 便携榨汁杯 89 元、C 桌面香薰机 129 元。请同学分别扮演不同“粉丝”点按钮投票，每个按钮每点一次票数 +1，可以多点几次模拟刷票。上方“当前共 x 票”和每张卡上的“票数：x 票”会实时变化；下方实时计票面板用三行色条汇总票数，并给出一句领先提示——比如“A 款暂时领先”“A、B 并列领先”“三款票数战平”，全是表达式实时计算的。投票有时间压力，可以点计时器开始 60 秒倒计时。点「重置票数」或按 R 键可以把三款票数清零。右下翻转卡讲投票结果怎么用：高票款优先排进下一场的爆款位，还可以预告“得票最高款下场上链接”，把观众留到下一场。',
    goal: '体验“粉丝投票”互动玩法：用动态表达式实时汇总票数并判断领先者，同时理解投票数据如何反哺排品与预告。',
    points: [
      '三款候选：A 轻氧保温杯 ¥59、B 便携榨汁杯 ¥89、C 桌面香薰机 ¥129。',
      '每次点击投票按钮对相应变量执行 +1，票数、总票数与领先提示全部由 {{ }} 表达式实时计算。',
      '领先规则：A ≥ B 且 A ≥ C 时看 A；否则比较 B 与 C；并列时给出并列提示。',
      '投票结果用途：高票款排进爆款位，并用“得票最高款下场上链接”做预告。',
    ],
    question: '为什么“粉丝投票选品”能同时拉互动和拉留存？',
    answer: '投票给了观众参与感和“我选的款会上架”的期待；为了看到结果或等自己选的款上链接，观众愿意多停留，评论区也会围绕三款商品讨论，互动数据随之上升。',
    operation: '多次点击 A / B / C 三个投票按钮，观察票数、总票数与领先提示变化；点计时器开始 60 秒倒计时；点「重置票数」或按 R 键清零票数；点击翻转卡；按 F 键全屏；点「下一关：全链路通关」进入第 29 页。',
    transition: '粉丝投票结束了，最后一关：两道运营快问 + 领取通关徽章，检验一下这堂课你到底掌握了多少。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 全链路通关
function buildFinalPage(): Page {
  const p = page('live30-final', '全链路通关', { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 });

  const k = kicker('live30-p29-kicker', '06 / 全链路通关 · FINAL QUIZ');
  const num = pageNum('live30-p29-num', 29);
  const title = pageTitle('live30-p29-title', '全链路通关：最后两道运营快问');
  const sub = pageSub('live30-p29-sub', '把前面五章连起来：一道算 GPM，一道做归因；两题都答对，就能领取「直播操盘手」通关徽章。', false, 1020);
  const topStatus = t({
    id: 'live30-p29-top', name: '答题进度（动态）', x: 1120, y: 176, width: 680, height: 36,
    text: '答题进度：{{(live30_final_q1 == "correct" ? 1 : 0) + (live30_final_q2 == "correct" ? 1 : 0)}} / 2',
    style: { fontSize: 22, fontWeight: 700, color: C.pinkDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const finalQ1 = quiz({
    id: 'live30-p29-quiz1', name: '通关快问 1 · GPM 计算（计分）', x: 120, y: 244, width: 810, height: 456,
    prefix: '通关快问 1 · 计分',
    question: '某场直播场观 10,000、成交额 7,200 元，GPM 是多少？',
    options: [
      { id: 'live30-p29-q1-opt-a', text: '720 元', correct: true },
      { id: 'live30-p29-q1-opt-b', text: '72 元', correct: false },
      { id: 'live30-p29-q1-opt-c', text: '7,200 元', correct: false },
      { id: 'live30-p29-q1-opt-d', text: '1.39 元', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'live30_final_q1',
    explanation: 'GPM = 成交额 ÷ 场观 × 1000 = 7,200 ÷ 10,000 × 1000 = 720 元。GPM 是“每千次观看”带来的成交额。',
    correctText: '答对了！7,200 ÷ 10,000 × 1000 = 720 元。',
    wrongText: '再算一次：GPM 是每千次观看的成交额，别忘了 × 1000。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, optionBg: '#FBF2F6',
      optionHoverBg: C.pinkPale, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 19, questionSize: 22, radius: 18,
    },
    shadow: SHADOW,
  });
  const finalQ2 = quiz({
    id: 'live30-p29-quiz2', name: '通关快问 2 · 漏斗归因（计分）', x: 990, y: 244, width: 810, height: 456,
    prefix: '通关快问 2 · 计分',
    question: '某场场观下降 20%，但 GMV 与上一场持平。最可能改善的是哪一组？',
    options: [
      { id: 'live30-p29-q2-opt-a', text: '平均停留时长与商品点击转化率', correct: true },
      { id: 'live30-p29-q2-opt-b', text: '退货率与广告消耗', correct: false },
      { id: 'live30-p29-q2-opt-c', text: '背景音乐与直播时长', correct: false },
      { id: 'live30-p29-q2-opt-d', text: '开播时间与主播服装', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'live30_final_q2',
    explanation: '场观少了 20% 而 GMV 不变，说明单位流量的变现效率变高了：平均停留更长、商品点击转化率更高，都是漏斗上层与承接变强的信号。',
    correctText: '答对了！场观下降而 GMV 持平，说明流量效率在提升。',
    wrongText: '换个角度：人少了、卖得却没少，说明每个人贡献的成交变多了。',
    style: {
      questionColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.rule, optionBg: '#FBF2F6',
      optionHoverBg: C.pinkPale, accent: C.pinkDeep, correctColor: C.mintDeep, wrongColor: C.red,
      fontSize: 19, questionSize: 22, radius: 18,
    },
    shadow: SHADOW,
  });

  const claimBtn = pillBtn({ id: 'live30-p29-claim', name: '领取通关徽章按钮', label: '领取通关徽章', x: 120, y: 724, width: 320, height: 64, tone: 'gold', icon: 'trophy', iconPosition: 'left', fontSize: 23 });
  withPop(claimBtn);
  const claimHintStatic = t({
    id: 'live30-p29-claimhint-static', name: '领取徽章说明', x: 464, y: 736, width: 700, height: 40,
    text: '两题都答对后点「领取通关徽章」；答错可以重新作答。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rewardPill = group(
    [
      shape('roundRect', {
        id: 'live30-p29-reward-bg', name: '通关徽章底板', x: 0, y: 0, width: 620, height: 80, radius: 40,
        fill: { type: 'linear', color: '#FFD46B', color2: C.gold, angle: 120, opacity: 1 },
        stroke: { color: C.goldDeep, width: 2.4 }, shadow: SOFT_SHADOW,
      }),
      icon({
        id: 'live30-p29-reward-icon', name: '通关徽章图标', x: 14, y: 16, width: 48, height: 48, icon: 'trophy',
        color: C.goldInk, strokeWidth: 2.1, background: { type: 'solid', color: '#FFF3D6', opacity: 1 }, radius: 14,
      }),
      t({
        id: 'live30-p29-reward-text', name: '通关徽章文案', x: 74, y: 0, width: 530, height: 80, text: '「直播操盘手」通关徽章已点亮！',
        style: { fontSize: 24, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'live30-p29-reward', name: '通关徽章奖励条（初始隐藏）', x: 1180, y: 716, width: 620, height: 80 },
  );
  rewardPill.visible = false;
  const claimFail = bannerCard({
    id: 'live30-p29-fail', name: '未满足条件提示横幅', x: 1180, y: 724, width: 620, height: 64,
    bg: C.goldPale, border: '#F0D49A', icon: 'info', iconColor: C.goldDeep, iconBg: '#FBE7BC',
    text: '还差一点：两题都答对后才能点亮徽章，点错题可以重新作答。', textColor: C.goldInk, fontSize: 18, visible: false,
  });

  const chapterChips = [
    { text: '话术篇 ✓', x: 120 },
    { text: '货盘篇 ✓', x: 322 },
    { text: '流量篇 ✓', x: 524 },
    { text: '复盘篇 ✓', x: 726 },
    { text: '实战篇 ✓', x: 928 },
  ].map((chip, i) =>
    pillText({ id: `live30-p29-chip-${i + 1}`, text: chip.text, x: chip.x, y: 840, width: 190, height: 44, bg: C.mintPale, color: C.mintDeep, fontSize: 17 }),
  );

  const confetti = effect({
    id: 'live30-p29-confetti', name: '通关徽章彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.gold, C.pink, C.mint, C.violet, '#FFFFFF'], count: 50, speed: 1, size: 1.05, loop: false, autoPlay: false, visible: false,
  });

  const nav = navBar('live30-p29', {
    nextLabel: '进入课程小结',
    nextId: 'live30-end',
    hint: '两题都答对后点「领取通关徽章」· 点错题可重新选择 · 按 R 键重置本页 · 按 F 键全屏',
  });
  const footer = pageFooter('live30-p29-footer');

  add(p, k, num, title, sub, topStatus, finalQ1, finalQ2, claimBtn, claimHintStatic, rewardPill, claimFail, ...chapterChips, confetti, nav.prev, nav.next, nav.hint, footer);
  addFullscreenKey(p);

  interact(p, 'pageEnter', [
    act.setVar('live30_final_q1', ''),
    act.setVar('live30_final_q2', ''),
    act.hide('live30-p29-reward', 'none'),
    act.hide('live30-p29-fail', 'none'),
    act.hide('live30-p29-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('live30_final_q1', ''),
    act.setVar('live30_final_q2', ''),
    act.hide('live30-p29-reward', 'none'),
    act.hide('live30-p29-fail', 'none'),
    act.hide('live30-p29-confetti', 'none'),
    act.resetPage(),
  ], { key: 'r' });

  interact(claimBtn, 'click', [
    act.audio('live30-asset-click', false),
    act.hide('live30-p29-reward', 'none'),
    act.hide('live30-p29-fail', 'none'),
    act.hide('live30-p29-confetti', 'none'),
    act.branch(
      when('live30_final_q1', 'eq', 'correct'),
      [
        act.branch(
          when('live30_final_q2', 'eq', 'correct'),
          [
            act.show('live30-p29-reward', 'pop'),
            act.show('live30-p29-confetti', 'none'),
            act.audio('live30-asset-success', false),
          ],
          [act.show('live30-p29-fail', 'pop'), act.audio('live30-asset-alert', false)],
        ),
      ],
      [act.show('live30-p29-fail', 'pop'), act.audio('live30-asset-alert', false)],
    ),
  ]);

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 130, duration: 560 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(topStatus, 'fadeIn', { startMode: 'delay', delay: 220, duration: 460 });
  animate(finalQ1, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 600 });
  animate(finalQ2, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(claimBtn, 'zoomIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(claimHintStatic, 'fadeIn', { startMode: 'delay', delay: 520, duration: 420 });
  chapterChips.forEach((chip, i) => animate(chip, 'pop', { startMode: 'delay', delay: 560 + i * 35, duration: 420 }));
  animate(nav.prev, 'riseIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(nav.next, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(nav.hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后一关，全链路通关。两道题把前面五章连起来：第 1 题算 GPM——场观 10,000、成交额 7,200 元，GPM = 7,200 ÷ 10,000 × 1000 = 720 元，选 720 元；第 2 题做归因——场观下降 20% 但 GMV 和上一场持平，说明单位流量的变现效率变高了，最可能改善的是平均停留时长与商品点击转化率。两题都是计分的，答错可以重试，答对后右上角“答题进度”会实时更新为 2 / 2。两题都答对之后，点「领取通关徽章」，会点亮“直播操盘手”金色彩带徽章并撒彩带；如果还有题没答对，会提示还差一点。下方五枚绿色小标签代表六章内容全部学完。通关之后点「进入课程小结」去看最终的行动清单。',
    goal: '用两道综合题检验 GPM 计算与漏斗归因，并通过“领取通关徽章”获得全课成就感。',
    points: [
      '第 1 题：GPM = 7,200 ÷ 10,000 × 1000 = 720 元。',
      '第 2 题：场观降 20% 而 GMV 持平 → 平均停留与商品点击转化率提升。',
      '两题的 quizChoice 分别写入 live30_final_q1 / live30_final_q2（correct / wrong），进度文本实时计算。',
      '领取徽章用嵌套 branch 校验两题都是 correct：成功点亮徽章 + 彩带 + 成功音；否则弹出提示。',
    ],
    question: '如果第 1 题把成交额改成 5,400 元、场观 6,000，GPM 会变高还是变低？',
    answer: '5,400 ÷ 6,000 × 1000 = 900 元，比 720 元更高：GPM 只看每千次观看带来的成交，与总场观大小无关。',
    operation: '完成两道计分题（答错可重试、有提示）；两题都答对后点「领取通关徽章」查看徽章与彩带；按 R 键重置本页答题变量；按 F 键全屏；点「进入课程小结」进入第 30 页。',
    transition: '恭喜通关！最后一页把整门课收束成四张要点卡和一份开播前的行动清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课程小结
function buildEndPage(): Page {
  const p = page('live30-end', '课程小结', { type: 'gradient', color: C.plumDeep, color2: C.plumSoft, angle: 135 });

  const k = kicker('live30-p30-kicker', 'LIVE COMMERCE · 课程小结', true);
  const num = pageNum('live30-p30-num', 30, true);
  const title = t({
    id: 'live30-p30-title', name: '结课主标题', x: 120, y: 98, width: 1420, height: 100, text: '把方法带回下一场直播',
    style: { fontFamily: SERIF_FONT, fontSize: 74, fontWeight: 900, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
  const sub = t({
    id: 'live30-p30-sub', name: '结课副标题', x: 120, y: 206, width: 1300, height: 40, text: '从话术到复盘，六章 30 页走完——真正的增长，发生在下一场开播之后。',
    style: { fontSize: 24, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const deco = icon({ id: 'live30-p30-deco', name: '装饰星光', x: 1736, y: 130, width: 62, height: 62, icon: 'sparkles', color: C.pinkSoft, strokeWidth: 1.6 });
  const glow = shape('ellipse', {
    id: 'live30-p30-glow', name: '结课光晕', x: 1340, y: 120, width: 460, height: 460,
    fill: { type: 'solid', color: C.pink, opacity: 0.14 },
  });

  const summaryCards = [
    { icon: 'mic', title: '话术六步', body: '留人 → 痛点 → 价值 → 报价 → 逼单 → 售后；合规红线不碰绝对化用语。' },
    { icon: 'layers', title: '货盘配比', body: '引流 ≥ 15% · 爆款 ≥ 40% · 利润 ≥ 15%；90 分钟排品有节奏。' },
    { icon: 'chartBar', title: '漏斗与投放', body: '看两端、补最低一层；ROI 先过保本线，再放大消耗。' },
    { icon: 'target', title: '数据复盘', body: '五步法 + 一页报告：结论可验证，行动有负责人和时间点。' },
  ].map((card, i) =>
    group(
      [
        shape('roundRect', {
          id: `live30-p30-card-${i + 1}-bg`, name: `要点卡 ${i + 1} 底板`, x: 0, y: 0, width: 390, height: 224, radius: 24,
          fill: { type: 'solid', color: C.darkCard, opacity: 1 }, stroke: { color: C.darkLine, width: 1.6 }, shadow: DARK_SHADOW,
        }),
        icon({
          id: `live30-p30-card-${i + 1}-icon`, name: `要点卡 ${i + 1} 图标`, x: 22, y: 20, width: 48, height: 48, icon: card.icon,
          color: i % 2 === 0 ? C.gold : C.pinkSoft, strokeWidth: 2.1, background: { type: 'solid', color: C.plumDeep }, radius: 14,
        }),
        t({
          id: `live30-p30-card-${i + 1}-title`, name: `要点卡 ${i + 1} 标题`, x: 84, y: 20, width: 286, height: 48, text: card.title,
          style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `live30-p30-card-${i + 1}-body`, name: `要点卡 ${i + 1} 正文`, x: 24, y: 86, width: 342, height: 118, text: card.body,
          style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
        }),
      ],
      { id: `live30-p30-card-${i + 1}`, name: `结课要点卡 ${i + 1}`, x: 120 + i * 430, y: 276, width: 390, height: 224 },
    ),
  );

  const checkRows = [
    { key: 1, label: '□ 写出下一场目标：GMV、场观、平均停留' },
    { key: 2, label: '□ 排好引流 / 爆款 / 利润三档货盘与 90 分钟节奏' },
    { key: 3, label: '□ 约定复盘时间，用五步法写一页复盘报告' },
  ];
  const checkButtons: ButtonNode[] = [];
  const checkMarks: SceneNode[] = [];
  checkRows.forEach((row, i) => {
    const button = btn({
      id: `live30-p30-check-${row.key}`, name: `行动清单第 ${row.key} 项`, x: 24, y: 80 + i * 68, width: 780, height: 58,
      label: row.label, icon: '', hoverEffect: 'scale',
      style: {
        background: C.plumDeep, hoverBackground: '#5C1A43', textColor: C.onDark, fontSize: 18.5, fontWeight: 600,
        radius: 16, borderColor: C.darkLine, borderWidth: 2, paddingX: 16,
      },
    });
    const mark = icon({
      id: `live30-p30-mark-${row.key}`, name: `行动清单第 ${row.key} 项勾选`, x: 816, y: 86 + i * 68, width: 48, height: 48, icon: 'check',
      color: '#053A30', strokeWidth: 2.6, background: { type: 'solid', color: C.mint, opacity: 1 }, radius: 13,
    });
    mark.visible = false;
    checkButtons.push(button);
    checkMarks.push(mark);
  });

  const likeBtn = pillBtn({ id: 'live30-p30-like', name: '为课程点赞按钮', label: '点赞', x: 24, y: 284, width: 190, height: 52, tone: 'pink', icon: 'thumbsUp', iconPosition: 'left', fontSize: 20 });
  withPop(likeBtn);
  const likeText = t({
    id: 'live30-p30-liketext', name: '点赞数（动态）', x: 232, y: 290, width: 520, height: 40, text: '已有 {{live30_end_likes}} 人为这节课点赞',
    style: { fontSize: 18, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checklistCard = group(
    [
      shape('roundRect', {
        id: 'live30-p30-checklist-bg', name: '行动清单底板', x: 0, y: 0, width: 900, height: 356, radius: 26,
        fill: { type: 'solid', color: C.darkCard, opacity: 1 }, stroke: { color: C.darkLine, width: 1.6 }, shadow: DARK_SHADOW,
      }),
      icon({
        id: 'live30-p30-checklist-icon', name: '行动清单图标', x: 24, y: 18, width: 44, height: 44, icon: 'list',
        color: C.pinkSoft, strokeWidth: 2.1, background: { type: 'solid', color: C.plumDeep }, radius: 13,
      }),
      t({
        id: 'live30-p30-checklist-title', name: '行动清单标题', x: 80, y: 18, width: 560, height: 44, text: '开播前的行动清单',
        style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...checkButtons,
      ...checkMarks,
      likeBtn,
      likeText,
    ],
    { id: 'live30-p30-checklist', name: '行动清单卡', x: 120, y: 528, width: 900, height: 356 },
  );

  const coverBtn = pillBtn({ id: 'live30-p30-cover', name: '回到封面按钮', label: '回到封面', x: 26, y: 166, width: 340, height: 56, tone: 'pink', icon: 'home', iconPosition: 'left', fontSize: 20 });
  const restartBtn = pillBtn({ id: 'live30-p30-restart', name: '重新开始按钮', label: '重新开始', x: 374, y: 166, width: 340, height: 56, tone: 'darkGhost', icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const fullBtn = pillBtn({ id: 'live30-p30-full', name: '全屏演示按钮', label: '全屏演示', x: 26, y: 234, width: 340, height: 56, tone: 'darkGhost', icon: 'monitor', iconPosition: 'left', fontSize: 20 });
  const soundBtn = pillBtn({ id: 'live30-p30-sound', name: '提示音按钮', label: '提示音', x: 374, y: 234, width: 340, height: 56, tone: 'gold', icon: 'bell', iconPosition: 'left', fontSize: 20 });
  [coverBtn, restartBtn, fullBtn, soundBtn].forEach((b) => withPop(b));
  const ctaCard = group(
    [
      shape('roundRect', {
        id: 'live30-p30-cta-bg', name: '下一步操作底板', x: 0, y: 0, width: 740, height: 356, radius: 26,
        fill: { type: 'solid', color: C.darkCard, opacity: 1 }, stroke: { color: C.darkLine, width: 1.6 }, shadow: DARK_SHADOW,
      }),
      icon({
        id: 'live30-p30-cta-icon', name: '下一步图标', x: 24, y: 18, width: 44, height: 44, icon: 'rocket',
        color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: C.plumDeep }, radius: 13,
      }),
      t({
        id: 'live30-p30-cta-title', name: '下一步标题', x: 80, y: 18, width: 520, height: 44, text: '接下来，去开一场直播',
        style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'live30-p30-cta-body', name: '下一步正文', x: 26, y: 74, width: 688, height: 76,
        text: '带走这份清单：目标 → 话术 → 货盘 → 投放 → 复盘。下一场开播前，再回来把第 13 页的配比实验室和第 24 页的代码过一遍。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
      coverBtn,
      restartBtn,
      fullBtn,
      soundBtn,
      t({
        id: 'live30-p30-blessing', name: '结课寄语', x: 26, y: 304, width: 688, height: 36, text: '祝每一场直播，都有数据可依、有方法可用。',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'live30-p30-cta', name: '下一步操作卡', x: 1060, y: 528, width: 740, height: 356 },
  );

  const confetti = effect({
    id: 'live30-p30-confetti', name: '结课彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti',
    colors: [C.pink, C.gold, C.mint, C.violet, '#FFFFFF'], count: 54, speed: 0.9, size: 1.05, loop: false, autoPlay: false, visible: false,
  });

  const footer = pageFooter('live30-p30-footer', true);

  add(p, k, num, title, sub, deco, glow, ...summaryCards, checklistCard, ctaCard, confetti, footer);

  // 交互：行动清单勾选、点赞、回到封面 / 重新开始 / 全屏 / 提示音
  checkButtons.forEach((button, i) => {
    withPop(button, 300);
    interact(button, 'click', [act.audio('live30-asset-click', false), act.toggle(`live30-p30-mark-${i + 1}`, 'pop')]);
  });
  interact(likeBtn, 'click', [act.audio('live30-asset-click', false), act.addVar('live30_end_likes', '1')]);
  interact(coverBtn, 'click', [act.audio('live30-asset-click', false), act.goto('live30-cover')]);
  interact(restartBtn, 'click', [act.restart()]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(soundBtn, 'click', [
    act.audio('live30-asset-chime', false),
    act.branch(when('live30_end_likes', 'gte', '3'), [act.show('live30-p30-confetti', 'none')]),
  ]);
  interact(p, 'pageEnter', [act.wait(600), act.show('live30-p30-confetti', 'none')]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });

  animate(k, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 80, duration: 400 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 140, duration: 620 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 240, duration: 460 });
  summaryCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 300 + i * 55, duration: 540 }));
  animate(checklistCard, 'slideInLeft', { startMode: 'delay', delay: 520, duration: 600 });
  animate(ctaCard, 'slideInRight', { startMode: 'delay', delay: 580, duration: 600 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  loopAnim(deco, 'sway', 320, 6000);
  loopAnim(glow, 'breathe', 420, 5600);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一页，把整门课收束成一句话：把方法带回下一场直播。上面四张要点卡分别是——话术六步：留人、痛点、价值、报价、逼单、售后，合规红线不碰绝对化用语；货盘配比：引流款至少 15%、爆款至少 40%、利润款至少 15%，90 分钟排品有节奏；漏斗与投放：看两端、补最低的一层，ROI 先过保本线再放大消耗；数据复盘：五步法加一页报告，结论可验证、行动有负责人和时间点。左下是开播前的行动清单，三项都可以点击勾选：写出下一场目标、排好三档货盘与 90 分钟节奏、约定复盘时间与一页报告；勾选后会亮起绿色对勾。还可以点「点赞」为这节课加人气。右下四个按钮：回到封面重新看、重新开始整份课件、全屏演示、提示音。最后送大家一句：祝每一场直播，都有数据可依、有方法可用。',
    goal: '用四张要点卡回顾全课知识框架，用行动清单把方法落到下一场开播前的具体动作，并完成结课仪式感。',
    points: [
      '四张要点卡：话术六步、货盘配比、漏斗与投放、数据复盘。',
      '行动清单三项可点击勾选（切换绿色对勾图标），并记录点赞数 live30_end_likes。',
      '操作按钮：回到封面（goto live30-cover）、重新开始（restart）、全屏演示、提示音（点赞 ≥ 3 会触发彩带）。',
      '页面进入 600ms 后自动撒彩带，作为结课庆祝。',
    ],
    question: '回到你的账号，下一场开播前第一件要做的事是什么？',
    answer: '参考答案：先写出下一场的目标（GMV、场观、平均停留），再倒推需要的单量与货盘配比；有目标，后续的复盘才有对比基准。',
    operation: '依次点击三项行动清单看对勾亮起；点「点赞」按钮多次看点赞数与彩带；点「回到封面」「重新开始」「全屏演示」「提示音」体验各自动作；按 R 键重新开始整份课件；本页为最后一页，无下一页。',
    transition: '课程到此结束，请学生带着行动清单开启下一场直播，并在下播后 30 分钟内完成一页复盘报告。',
  });
  return p;
}

// ---------------------------------------------------------------- 素材与项目装配
/** 内嵌素材：2 张原创 SVG + 4 段 WAV 提示音（总大小控制在 120KB 以内） */
function buildAssets(): Asset[] {
  return [
    svgAsset({ id: 'live30-asset-stage', name: '直播间舞台主视觉.svg', svg: LIVE_STAGE_SVG, width: 800, height: 600 }),
    svgAsset({ id: 'live30-asset-room', name: '直播间现场示意.svg', svg: LIVE_ROOM_SVG, width: 900, height: 520 }),
    chimeAsset({ id: 'live30-asset-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'live30-asset-success', name: '通关成功音.wav', variant: 'success' }),
    chimeAsset({ id: 'live30-asset-alert', name: '提醒警示音.wav', variant: 'alert' }),
    chimeAsset({ id: 'live30-asset-click', name: '点击反馈音.wav', variant: 'click' }),
  ];
}

/** 30 页构建顺序：与页眉页码 01–30 一一对应 */
const PAGE_BUILDERS: Array<() => Page> = [
  buildCoverPage,
  () => buildChapterPage(CHAPTER_SPECS.ch1),
  buildLandscapePage,
  buildFlowPage,
  () => buildChapterPage(CHAPTER_SPECS.ch2),
  buildScriptPage,
  buildRoomPage,
  buildMatchPage,
  buildOrderPage,
  buildRiskPage,
  () => buildChapterPage(CHAPTER_SPECS.ch3),
  buildPalletPage,
  buildPalletLabPage,
  buildFlashPage,
  buildMolePage,
  () => buildChapterPage(CHAPTER_SPECS.ch4),
  buildFunnelPage,
  buildAdSimPage,
  buildTermsPage,
  buildHuntPage,
  () => buildChapterPage(CHAPTER_SPECS.ch5),
  buildDashPage,
  buildReviewPage,
  buildCodePage,
  buildReportPage,
  () => buildChapterPage(CHAPTER_SPECS.ch6),
  buildDecidePage,
  buildVotePage,
  buildFinalPage,
  buildEndPage,
];

const ALL_VARIABLES: [string, string][] = [
  ['live30_flow_step', '0'],
  ['live30_script_step', '0'],
  ['live30_room_quiz', ''],
  ['live30_match_script', ''],
  ['live30_order_script', ''],
  ['live30_risk_found', '0'],
  ['live30_risk_1', '0'],
  ['live30_risk_2', '0'],
  ['live30_risk_blank', ''],
  ['live30_pal_traffic', '20'],
  ['live30_pal_hero', '40'],
  ['live30_pal_profit', '20'],
  ['live30_flash_hits', '0'],
  ['live30_mole_hits', '0'],
  ['live30_funnel_quiz', ''],
  ['live30_ad_spend', '10000'],
  ['live30_ad_roi', '2.0'],
  ['live30_hunt_found', '0'],
  ['live30_hunt_miss', '0'],
  ['live30_hunt_msg', ''],
  ['live30_review_step', '0'],
  ['live30_code_quiz', ''],
  ['live30_report_blank', ''],
  ['live30_decide_1', ''],
  ['live30_decide_2', ''],
  ['live30_vote_a', '0'],
  ['live30_vote_b', '0'],
  ['live30_vote_c', '0'],
  ['live30_final_q1', ''],
  ['live30_final_q2', ''],
  ['live30_end_likes', '0'],
];

const CHAPTER_CARDS: Record<string, { index: string; total: string; title: string; subtitle: string }> = {
  'live30-ch1': { index: '01', total: '06', title: '开播之前', subtitle: '学习目标与六章路线' },
  'live30-ch2': { index: '02', total: '06', title: '话术篇', subtitle: '把卖点说进用户心里' },
  'live30-ch3': { index: '03', total: '06', title: '货盘篇', subtitle: '排品就是排直播节奏' },
  'live30-ch4': { index: '04', total: '06', title: '流量篇', subtitle: '场观、转化与投放的账' },
  'live30-ch5': { index: '05', total: '06', title: '复盘篇', subtitle: '用数据把经验变成方法' },
  'live30-ch6': { index: '06', total: '06', title: '实战篇', subtitle: '情景决策与全链路通关' },
};

/** 封面钩子：开场的第一句提问，紧贴封面按钮下方 */
const COVER_HOOK = {
  text: '同样一场直播，为什么别人能卖 30 万？',
  x: 120,
  y: 876,
  width: 720,
  height: 56,
  fill: '#FFC24B',
  color: '#2B0A1E',
};

/** 8 道计分题的三级提示（定位 → 方法 → 关键线索，每条不超过 60 字） */
const QUIZ_HINTS: Record<string, string[]> = {
  'live30-p08-match': [
    '先找最有把握的一对：带“运费险”的例句对应哪类话术？',
    '抓住例句关键词：直降→留人、专柜价→报价、mAh→价值。',
    '“别划走，这双鞋今天直降 60 元”对应「留人话术」。',
  ],
  'live30-p09-sort': [
    '想一想：用户刚停下时，最该先听到“钩子”还是“价格”？',
    '按“注意 → 共鸣 → 价值 → 证据 → 报价 → 下单”的节奏排。',
    '第一步是「抛钩子：点出目标人群与使用场景」，最后是「催下单」。',
  ],
  'live30-p10-blank': [
    '回看四句口播：哪两句里出现了“最”或“治好了”这类说法？',
    '第一空和「最」「第一」有关（三个字）；第二空是功效宣称要拿出的东西。',
    '口播不得使用绝对化用语；功效宣称要有检测报告等证据。',
  ],
  'live30-p17-quiz': [
    '整体转化率看首尾两端：成交人数 ÷ 场观人数。',
    '不是把 32.0%、15.0%、75.0% 相加，而是用成交人数除以场观。',
    '用 360 ÷ 10,000 算一算，结果小于 5%。',
  ],
  'live30-p24-quiz': [
    '先算第 5 行 avgPrice = gmv / buyers，再算第 6 行 gpm。',
    'toFixed(1) 保留 1 位小数，Math.round 才是四舍五入取整。',
    '312000 ÷ 3600 ≈ 86.666…，312000 ÷ 86000 × 1000 ≈ 3627.9。',
  ],
  'live30-p25-blank': [
    'GPM 别忘了 × 1000：成交额 ÷ 场观 × 1000。',
    '客单价用成交额除以成交单数，保留 1 位小数。',
    '312000 ÷ 86000 × 1000 ≈ 3628；312000 ÷ 3600 ≈ 86.7。',
  ],
  'live30-p29-quiz1': [
    'GPM 的公式是：成交额 ÷ 场观 × 1000。',
    '先算 7,200 ÷ 10,000 = 0.72，再 × 1000。',
    '720 元才是“每千次观看”带来的成交额。',
  ],
  'live30-p29-quiz2': [
    '场观少了 20%，GMV 却没少，说明每个人贡献的成交变多了。',
    '从漏斗上层与承接效率去想：停留、点击转化。',
    '“人少了卖得没少”对应的是平均停留时长与商品点击转化率提升。',
  ],
};

/**
 * 创建「直播带货运营实战：从话术到复盘」模板项目。
 * 30 页 / 6 章 / 8 道计分题 / 1 道练习题，主题 playful + 深莓紫 × 玫粉品牌令牌。
 */
export function createLiveCommerceTemplate(): Project {
  const pages = PAGE_BUILDERS.map((build) => build());

  const project = makeProject({
    name: '直播带货运营实战：从话术到复盘',
    description:
      '一套面向电商直播运营培训的互动课件：沿「开播之前 → 话术 → 货盘 → 流量 → 复盘 → 实战」六章，用 30 页、约 60 分钟、8 道计分题与 6 个互动关卡，从话术脚本一路练到数据复盘与情景决策。',
    templateId: 'live-commerce',
    pages,
    assets: buildAssets(),
    variables: vars(...ALL_VARIABLES),
  });

  applyTemplateGameFeel(project, {
    theme: 'playful',
    game: {
      theme: {
        preset: 'playful',
        accent: '#3B0D2A',
        accent2: '#FF4D8D',
        surface: '#FFF7FA',
        text: '#2B0A1E',
        radius: 22,
        hudStyle: 'card',
        motionIntensity: 1,
      },
    },
    badges: [
      badge('badge-live-streak', '话术达人', '连续 2 题首次作答正确', 'mic', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-live-accurate', '数据慧眼', '3 题以上首答正确率 80%', 'chartLine', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-live-nohint', '零提示操盘', '4 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('badge-live-combo', '连击主播', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-live-score', '复盘高手', '累计表现分达到 400', 'target', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-live-retry', '逆风翻盘', '答错后重试答对 1 题', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('badge-live-level', '调度中控', '经验等级达到 Lv.2', 'settings', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-live-all', '直播操盘手', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-live-1', '开播全景', 'live30-landscape'),
      pathNode('lp-live-2', '话术实战', 'live30-script'),
      pathNode('lp-live-3', '货盘配比', 'live30-palletlab'),
      pathNode('lp-live-4', '漏斗投放', 'live30-funnel'),
      pathNode('lp-live-5', '数据复盘', 'live30-dash'),
      pathNode('lp-live-6', '情景决策', 'live30-decide'),
      pathNode('lp-live-7', '总结行动', 'live30-end'),
    ],
    chapters: CHAPTER_CARDS,
    transitions: {
      'live30-landscape': 'slideLeft',
      'live30-flow': 'slideUp',
      'live30-script': 'slideLeft',
      'live30-room': 'zoom',
      'live30-match': 'slideLeft',
      'live30-order': 'slideDown',
      'live30-risk': 'wipe',
      'live30-pallet': 'slideLeft',
      'live30-palletlab': 'push',
      'live30-flash': 'zoom',
      'live30-mole': 'flip',
      'live30-funnel': 'slideLeft',
      'live30-adsim': 'slideUp',
      'live30-terms': 'blinds',
      'live30-hunt': 'circle',
      'live30-dash': 'slideLeft',
      'live30-review': 'cube',
      'live30-code': 'slideRight',
      'live30-report': 'slideLeft',
      'live30-decide': 'slideUp',
      'live30-vote': 'zoom',
      'live30-final': 'slideLeft',
    },
    defaultTransition: 'slideLeft',
    goalCard: {
      title: '目标：从话术到复盘，跑通一场直播',
      points: ['说清六步话术与合规红线', '排出引流×爆款×利润货盘', '读懂漏斗并写出一页复盘'],
      minutes: 60,
      rewardPreview: '「直播操盘手」通关徽章',
    },
    hook: COVER_HOOK,
    hints: QUIZ_HINTS,
    practice: ['live30-p07-quiz'],
  });

  return project;
}
