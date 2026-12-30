/**
 * 内置模板：JavaScript 入门：DOM 与事件
 * 30 页互动课件（1920×1080），深靛蓝 × 天空蓝的「深夜代码工作台」视觉：
 * 深靛蓝封面与章节过场、冷白纸面内容页、天空蓝与琥珀色点缀，代码块统一深色终端风。
 *
 * 页面结构（共 30 页，每页 2 分钟，合计 60 分钟）：
 * 01 封面 — 代码窗口与 DOM 节点主视觉、开始学习、全屏演示与提示音按钮、入场与循环装饰；
 * 02 第 01 章 学习目标 — 四张目标卡片（可点击）与三个关键词热点；
 * 03 DOM 是什么 — 原创 DOM 树 SVG 图示 + 三视角标签页 + 两张翻转卡片；
 * 04 节点类型与家族关系 — 节点类型对比表、层级步骤条、三张关系翻转卡；
 * 05 第 02 章 选择元素 — 章节任务卡、三个选择器热点；
 * 06 选中元素的三把钥匙 — 选择器代码块、三标签页对比、选择题预测；
 * 07 打地鼠数数挑战 — 数一数 querySelectorAll 选中的 li，敲几只地鼠；
 * 08 快问快答：选择器预测 — 限时 30 秒抢答选择题 + 解题提示卡；
 * 09 第 03 章 修改内容 — 章节任务卡与内容/样式热点；
 * 10 读写内容与属性 — textContent / innerHTML / dataset 代码块、标签页、填空；
 * 11 样式实验室 — 滑块实时驱动动态文本，classList 与 style 翻转卡片；
 * 12 记忆翻牌：属性速记 — 六张翻转卡片逐张点亮，全部翻开解锁通关横幅；
 * 13 操作顺序排序挑战 — 拖拽排序绑定事件的正确步骤；
 * 14 第 04 章 事件入门 — 章节任务卡与事件三要素热点；
 * 15 事件监听入门 — addEventListener 代码块、事件流 SVG 与三阶段热点；
 * 16 顺序连点：事件流程 — 按正确顺序点亮四个步骤，点错重置；
 * 17 事件实验室 — click / keydown / input 三个小实验与练习填空；
 * 18 第 05 章 事件进阶 — 章节任务卡与冒泡、委托热点；
 * 19 事件对象与冒泡 — 代码块、事件对象速查、选择题预测；
 * 20 事件委托 — 委托代码块、监听器数量柱状图、两张翻转卡；
 * 21 待办清单模拟 — 点击任务切换完成状态、计数与通关横幅；
 * 22 第 06 章 表单实战 — 章节任务卡与表单事件热点；
 * 23 表单事件三兄弟 — input / change / submit 代码块、标签页、填空；
 * 24 现场投票计票 — 三选项按钮实时计票、票数条形图与领先提示；
 * 25 情景分支决策 — 三种绑定方案的分支反馈与最佳选择徽章；
 * 26 综合挑战：匹配与排序 — 事件触发时机连线配对 + 事件委托步骤排序；
 * 27 第 07 章 调试交付 — 章节任务卡与调试工具热点；
 * 28 调试闯关 — 找 Bug 代码块、线索热点、60 秒计时器与修复填空；
 * 29 安全与性能自检 — 四张风险翻转卡、自检打卡按钮与上线就绪度进度条；
 * 30 课堂小结与行动 — 六张回顾卡片、课后三步行动、打卡横幅、结课彩带与点赞。
 *
 * 覆盖 21 种节点类型与 10 类互动玩法：打地鼠计数、记忆翻牌、顺序连点、拖拽排序、
 * 连线配对、限时抢答、投票计票、情景分支、待办清单模拟、调试闯关。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  AnimationClip,
  Asset,
  ButtonNode,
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

/** 模板配色：深靛蓝主色、天空蓝辅色、琥珀强调色与冷白纸面 */
const C = {
  indigo: '#1E1B4B',
  indigoDeep: '#12102F',
  indigoSoft: '#2B2766',
  indigoLine: '#3B3585',
  violet: '#4F46E5',
  violetLight: '#818CF8',
  sky: '#38BDF8',
  skyDeep: '#0284C7',
  skyLight: '#7DD3FC',
  cyan: '#22D3EE',
  amber: '#FBBF24',
  amberDeep: '#B45309',
  amberInk: '#78350F',
  coral: '#FB7185',
  pink: '#F472B6',
  emerald: '#34D399',
  emeraldDeep: '#059669',
  paper: '#F4F6FB',
  paperDeep: '#E7ECF8',
  card: '#FFFFFF',
  ink: '#131A33',
  body: '#3F4864',
  muted: '#6C7692',
  rule: '#DCE2F0',
  track: '#E2E8F5',
  note: '#FFF7E0',
  noteLine: '#F3DE9E',
  codeBg: '#0E1026',
  codeHead: '#1A1C40',
  onDark: '#F8FAFF',
  onDarkSoft: '#C7CEF0',
  onDarkMuted: '#98A2D2',
} as const;

/** 冷白卡片投影与轻量投影 */
const cardShadow = { enabled: true, color: '#1E1B4B', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.12 };
const softShadow = { enabled: true, color: '#1E1B4B', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.1 };

/** 全课固定页数（页码角标与页脚统一使用） */
const TOTAL_PAGES = 30;

/** 两位数字补零 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 右上角页码角标：NN / 30 */
function pageNum(id: string, n: number, color: string = '#7B84A3'): TextNode {
  return t({
    id,
    x: 1620,
    y: 102,
    width: 180,
    height: 36,
    text: `${pad2(n)} / ${TOTAL_PAGES}`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页左上角栏目眉标 */
function pageKicker(id: string, text: string, color: string = C.skyDeep): TextNode {
  return t({
    id,
    x: 120,
    y: 96,
    width: 920,
    height: 40,
    text,
    style: { fontSize: 22, fontWeight: 600, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 内容页居中页脚（含页码分母，与角标一致） */
function pageFooter(id: string, n: number, section: string, color: string = C.muted): TextNode {
  return t({
    id,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `JavaScript 入门：DOM 与事件 · ${pad2(n)} / ${TOTAL_PAGES} · ${section}`,
    style: { fontSize: 17, fontWeight: 400, color, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 内容页大标题（衬线字体） */
function pageTitle(id: string, text: string, width = 1500, size = 56): TextNode {
  return t({
    id,
    x: 120,
    y: 138,
    width,
    height: Math.round(size * 1.5),
    text,
    style: { fontFamily: SERIF_FONT, fontSize: size, fontWeight: 800, color: C.indigo, lineHeight: 1.25 },
  });
}

/** 内容页导语（标题下方的说明文字） */
function pageSub(id: string, text: string, width = 1600, height = 40): TextNode {
  return t({
    id,
    x: 120,
    y: 226,
    width,
    height,
    text,
    style: { fontSize: 22, fontWeight: 400, color: '#4A5474', valign: 'middle', lineHeight: 1.55 },
  });
}

/** 按压反馈手动片段：按下一瞬间缩小并提亮，松开后由 stopAnimation 复位 */
function pressClip(node: SceneNode, name: string): AnimationClip {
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
    { time: 1, props: { scaleX: 0.94, scaleY: 0.94, brightness: 1.18 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 点击弹动反馈：任意可点击节点加上 click 触发的弹性放大片段 */
function withClickPop(node: SceneNode, duration = 320): void {
  animate(node, 'pop', { trigger: 'click', duration });
}

function clampDelay(delay: number): number {
  return Math.min(700, Math.max(0, Math.round(delay)));
}

/** 入场动画快捷写法：显式指定 delay 锚点（限定在 0～700ms），便于按拍错峰与首屏预算控制 */
function enter(node: SceneNode, preset: string, delay: number, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay: clampDelay(delay), ...(duration ? { duration } : {}) });
}

/** 循环动画快捷写法（repeat 由预设自带 -1，每页循环片段不超过 3 个） */
function loop(node: SceneNode, preset: string, delay: number, duration: number): void {
  animate(node, preset, { startMode: 'delay', delay: clampDelay(delay), duration });
}

interface ButtonSpec {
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
}

/** 主操作按钮：深靛蓝胶囊 + 上浮悬停 */
function primaryBtn(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 58;
  return btn({
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    label: spec.label,
    icon: spec.icon ?? 'arrowRight',
    iconPosition: spec.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.indigo,
      hoverBackground: '#312E81',
      textColor: C.onDark,
      fontSize: spec.fontSize ?? 22,
      fontWeight: 700,
      radius: Math.round(height / 2),
      borderColor: C.indigo,
      paddingX: 24,
    },
  });
}

/** 次级按钮：白底、靛蓝文字、细描边 */
function ghostBtn(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 56;
  return btn({
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    label: spec.label,
    icon: spec.icon ?? '',
    iconPosition: spec.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.card,
      hoverBackground: '#EEF2FF',
      textColor: C.indigo,
      fontSize: spec.fontSize ?? 21,
      fontWeight: 600,
      radius: Math.round(height / 2),
      borderColor: '#C7D2E8',
      borderWidth: 2,
      paddingX: 18,
    },
  });
}

/** 强调按钮：琥珀色胶囊，用于「重新开始」「致胜一击」等主动作 */
function amberBtn(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 56;
  return btn({
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    label: spec.label,
    icon: spec.icon ?? '',
    iconPosition: spec.iconPosition ?? 'left',
    hoverEffect: 'glow',
    style: {
      background: C.amber,
      hoverBackground: '#FFD166',
      textColor: '#3A2500',
      fontSize: spec.fontSize ?? 21,
      fontWeight: 700,
      radius: Math.round(height / 2),
      borderColor: C.amber,
      paddingX: 18,
    },
  });
}

/** 底部导航行的「上一页 + 继续」按钮组（统一 y≈900） */
function navRow(
  prefix: string,
  nextId: string,
  nextLabel: string,
  opts: { y?: number; ctaWidth?: number; prevX?: number } = {},
): { prev: ButtonNode; cta: ButtonNode } {
  const y = opts.y ?? 900;
  const prevX = opts.prevX ?? 120;
  const prev = ghostBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: prevX,
    y,
    width: 160,
    height: 56,
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 21,
  });
  interact(prev, 'click', [act.prev()]);
  withClickPop(prev);
  const cta = primaryBtn({
    id: `${prefix}-cta`,
    name: `继续：${nextLabel}按钮`,
    label: nextLabel,
    x: prevX + 176,
    y,
    width: opts.ctaWidth ?? 360,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 22,
  });
  interact(cta, 'click', [act.goto(nextId)]);
  withClickPop(cta);
  return { prev, cta };
}

// ---------------------------------------------------------------- 内嵌原创 SVG 图示

/** 封面主视觉：代码窗口 + document 节点分叉 + 点击波纹与光标（760×760） */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 760" width="760" height="760">
  <defs>
    <linearGradient id="heroWin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#252763"/>
      <stop offset="1" stop-color="#14163A"/>
    </linearGradient>
    <linearGradient id="heroPanel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#38BDF8" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#818CF8" stop-opacity="0.05"/>
    </linearGradient>
    <linearGradient id="heroBtn" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7DD3FC"/>
      <stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <circle cx="380" cy="380" r="318" fill="url(#heroPanel)"/>
  <circle cx="380" cy="380" r="250" fill="none" stroke="#38BDF8" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="8 12"/>
  <circle cx="380" cy="380" r="176" fill="none" stroke="#818CF8" stroke-opacity="0.22" stroke-width="2"/>

  <rect x="92" y="146" width="560" height="332" rx="26" fill="#0A0B1E" opacity="0.5"/>
  <rect x="86" y="136" width="560" height="332" rx="26" fill="url(#heroWin)" stroke="#3B3585" stroke-width="2"/>
  <path d="M86 162a26 26 0 0 1 26-26h508a26 26 0 0 1 26 26v28H86v-28Z" fill="#2A2C6B"/>
  <circle cx="118" cy="166" r="7" fill="#FB7185"/>
  <circle cx="142" cy="166" r="8" fill="#FBBF24"/>
  <circle cx="166" cy="166" r="7" fill="#34D399"/>
  <text x="196" y="172" font-family="Consolas, 'Courier New', monospace" font-size="16" fill="#9AA3CF">app.js — 给按钮绑定点击事件</text>
  <g font-family="Consolas, 'Courier New', monospace" font-size="19">
    <text x="112" y="232" fill="#C7D2FE">const btn = document.querySelector('.btn');</text>
    <text x="112" y="268" fill="#C7D2FE">let count = 0;</text>
    <text x="112" y="304" fill="#7DD3FC">btn.addEventListener('click', () =&gt; {</text>
    <text x="128" y="340" fill="#FBBF24">count += 1;</text>
    <text x="128" y="376" fill="#C7D2FE">btn.textContent = '已点赞 ' + count;</text>
    <text x="112" y="412" fill="#7DD3FC">});</text>
  </g>

  <line x1="380" y1="556" x2="232" y2="600" stroke="#818CF8" stroke-width="2.5" stroke-opacity="0.7"/>
  <line x1="380" y1="556" x2="528" y2="600" stroke="#818CF8" stroke-width="2.5" stroke-opacity="0.7"/>
  <rect x="292" y="504" width="176" height="48" rx="24" fill="#1E1B4B" stroke="#38BDF8" stroke-width="2"/>
  <text x="380" y="535" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="19" font-weight="700" fill="#F8FAFF" text-anchor="middle">document</text>

  <circle cx="232" cy="628" r="74" fill="none" stroke="#FBBF24" stroke-width="3" stroke-opacity="0.55"/>
  <circle cx="232" cy="628" r="54" fill="none" stroke="#FBBF24" stroke-width="3" stroke-opacity="0.85"/>
  <rect x="142" y="602" width="180" height="52" rx="14" fill="url(#heroBtn)"/>
  <text x="232" y="634" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="18" font-weight="700" fill="#0B1230" text-anchor="middle">button.btn</text>
  <text x="140" y="716" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="15" font-weight="600" fill="#FBBF24">event.target</text>

  <rect x="438" y="602" width="180" height="52" rx="14" fill="#1E1B4B" stroke="#818CF8" stroke-width="2"/>
  <text x="528" y="634" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="18" font-weight="600" fill="#C7D2FE" text-anchor="middle">span#count</text>

  <path d="M276 660 L276 718 L292 704 L304 728 L318 721 L306 698 L328 696 Z" fill="#F8FAFF" stroke="#1E1B4B" stroke-width="2.5" stroke-linejoin="round"/>
  <text x="380" y="744" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="15" fill="#98A2D2" text-anchor="middle">一次点击 = 一个事件对象 + 一次回调</text>
</svg>`;

/** DOM 树结构示意图：document → html → head / body → title / h1 / ul → li（800×520） */
const DOM_TREE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">
  <rect x="2" y="2" width="796" height="516" rx="28" fill="#FBFCFE" stroke="#DCE2F0" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif">
    <text x="28" y="46" font-size="24" font-weight="800" fill="#1E1B4B">DOM 树：浏览器解析 HTML 后得到的对象层级</text>
    <text x="28" y="72" font-size="14" fill="#6C7692">document 是入口；每个标签是一个元素节点（nodeType = 1），标签里的文字是文本节点（nodeType = 3）</text>

    <g fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round">
      <path d="M400 130 V166"/>
      <path d="M400 210 V230 H165 V250"/>
      <path d="M400 210 V230 H600 V250"/>
      <path d="M165 294 V334"/>
      <path d="M600 294 V316 H460 V334"/>
      <path d="M600 294 V316 H650 V334"/>
      <path d="M650 378 V400 H545 V420"/>
      <path d="M650 378 V400 H645 V420"/>
      <path d="M650 378 V400 H745 V420"/>
    </g>

    <rect x="316" y="86" width="168" height="44" rx="22" fill="#1E1B4B" stroke="#38BDF8" stroke-width="2"/>
    <text x="400" y="114" font-size="19" font-weight="700" fill="#F8FAFF" text-anchor="middle">document</text>

    <rect x="340" y="166" width="120" height="44" rx="14" fill="#312E81"/>
    <text x="400" y="194" font-size="19" font-weight="700" fill="#F8FAFF" text-anchor="middle">html</text>

    <rect x="105" y="250" width="120" height="44" rx="14" fill="#E0E7FF" stroke="#4F46E5" stroke-width="2"/>
    <text x="165" y="278" font-size="19" font-weight="700" fill="#312E81" text-anchor="middle">head</text>

    <rect x="540" y="250" width="120" height="44" rx="14" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
    <text x="600" y="278" font-size="19" font-weight="700" fill="#075985" text-anchor="middle">body</text>

    <rect x="100" y="334" width="130" height="44" rx="14" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="2"/>
    <text x="165" y="362" font-size="18" font-weight="600" fill="#312E81" text-anchor="middle">title</text>

    <rect x="405" y="334" width="110" height="44" rx="14" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="2"/>
    <text x="460" y="362" font-size="18" font-weight="600" fill="#1E1B4B" text-anchor="middle">h1</text>

    <rect x="595" y="334" width="110" height="44" rx="14" fill="#38BDF8"/>
    <text x="650" y="362" font-size="18" font-weight="700" fill="#0B1230" text-anchor="middle">ul</text>

    <rect x="497" y="420" width="96" height="40" rx="12" fill="#FFF7E0" stroke="#FBBF24" stroke-width="2"/>
    <text x="545" y="446" font-size="17" font-weight="700" fill="#78350F" text-anchor="middle">li</text>
    <rect x="597" y="420" width="96" height="40" rx="12" fill="#FFF7E0" stroke="#FBBF24" stroke-width="2"/>
    <text x="645" y="446" font-size="17" font-weight="700" fill="#78350F" text-anchor="middle">li</text>
    <rect x="697" y="420" width="96" height="40" rx="12" fill="#FFF7E0" stroke="#FBBF24" stroke-width="2"/>
    <text x="745" y="446" font-size="17" font-weight="700" fill="#78350F" text-anchor="middle">li</text>

    <text x="28" y="496" font-size="14" fill="#6C7692">parentNode 父节点 ｜ children 子节点 ｜ nextElementSibling 兄弟 ｜ querySelectorAll 一次选中全部 li</text>
  </g>
</svg>`;

/** 事件流三阶段示意图：捕获 → 目标 → 冒泡（800×400） */
const EVENT_FLOW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">
  <defs>
    <marker id="efArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#4F46E5"/></marker>
    <marker id="efArrowSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#0284C7"/></marker>
    <linearGradient id="efBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF3FF"/></linearGradient>
  </defs>
  <rect x="2" y="2" width="796" height="396" rx="26" fill="url(#efBg)" stroke="#DCE2F0" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', sans-serif">
    <text x="26" y="40" font-size="22" font-weight="800" fill="#1E1B4B">事件流三阶段：捕获 → 目标 → 冒泡</text>
    <text x="26" y="64" font-size="13" fill="#6C7692">一次点击，事件会沿 DOM 树走完这三个阶段；addEventListener 默认在冒泡阶段触发</text>

    <text x="26" y="120" font-size="15" font-weight="700" fill="#4F46E5">① 捕获阶段（由外向内）</text>
    <rect x="232" y="96" width="120" height="38" rx="12" fill="#E0E7FF" stroke="#4F46E5" stroke-width="2"/>
    <text x="292" y="121" font-size="15" font-weight="700" fill="#312E81" text-anchor="middle">document</text>
    <path d="M352 115 H404" stroke="#4F46E5" stroke-width="2.5" marker-end="url(#efArrow)"/>
    <rect x="412" y="96" width="96" height="38" rx="12" fill="#E0E7FF" stroke="#4F46E5" stroke-width="2"/>
    <text x="460" y="121" font-size="15" font-weight="700" fill="#312E81" text-anchor="middle">body</text>
    <path d="M508 115 H560" stroke="#4F46E5" stroke-width="2.5" marker-end="url(#efArrow)"/>
    <rect x="568" y="96" width="150" height="38" rx="12" fill="#C7D2FE" stroke="#4F46E5" stroke-width="2"/>
    <text x="643" y="121" font-size="15" font-weight="700" fill="#312E81" text-anchor="middle">ul#todo-list</text>

    <path d="M643 134 V154 H550 V164" fill="none" stroke="#4F46E5" stroke-width="2.5" marker-end="url(#efArrow)"/>
    <path d="M292 134 V154 H250 V164" fill="none" stroke="#4F46E5" stroke-width="2.5" marker-end="url(#efArrow)"/>

    <rect x="250" y="164" width="300" height="66" rx="20" fill="#1E1B4B"/>
    <text x="400" y="192" font-size="15" font-weight="700" fill="#F8FAFF" text-anchor="middle">② 目标阶段 · 真正被点击的元素</text>
    <text x="400" y="215" font-size="15" font-weight="600" fill="#38BDF8" text-anchor="middle">event.target = button.del</text>

    <text x="26" y="286" font-size="15" font-weight="700" fill="#0284C7">③ 冒泡阶段（由内向外，事件委托就发生在这里）</text>
    <path d="M400 230 V262 H135 V300" fill="none" stroke="#0284C7" stroke-width="2.5" marker-end="url(#efArrowSky)"/>
    <rect x="60" y="300" width="150" height="38" rx="12" fill="#DCF2FF" stroke="#0284C7" stroke-width="2"/>
    <text x="135" y="325" font-size="15" font-weight="700" fill="#075985" text-anchor="middle">ul#todo-list</text>
    <path d="M210 319 H262" stroke="#0284C7" stroke-width="2.5" marker-end="url(#efArrowSky)"/>
    <rect x="270" y="300" width="96" height="38" rx="12" fill="#DCF2FF" stroke="#0284C7" stroke-width="2"/>
    <text x="318" y="325" font-size="15" font-weight="700" fill="#075985" text-anchor="middle">body</text>
    <path d="M366 319 H418" stroke="#0284C7" stroke-width="2.5" marker-end="url(#efArrowSky)"/>
    <rect x="426" y="300" width="120" height="38" rx="12" fill="#DCF2FF" stroke="#0284C7" stroke-width="2"/>
    <text x="486" y="325" font-size="15" font-weight="700" fill="#075985" text-anchor="middle">document</text>
    <path d="M546 319 H598" stroke="#0284C7" stroke-width="2.5" marker-end="url(#efArrowSky)"/>
    <rect x="606" y="300" width="120" height="38" rx="12" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
    <text x="666" y="325" font-size="15" font-weight="700" fill="#075985" text-anchor="middle">window</text>

    <text x="26" y="378" font-size="14" fill="#6C7692">提示：addEventListener(type, fn, true) 的第三个参数可让监听器在捕获阶段执行；stopPropagation() 可中止继续传播。</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page(
    'js30-cover',
    'DOM 世界入口',
    { type: 'gradient', color: C.indigoDeep, color2: '#2A2470', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const glow = shape('ellipse', {
    id: 'p01-glow',
    name: '主视觉光晕',
    x: 1000,
    y: 60,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.sky, opacity: 0.1 },
  });
  const hero = img({
    id: 'p01-hero',
    name: '封面主视觉 · 代码窗口与 DOM 节点',
    x: 1040,
    y: 110,
    width: 760,
    height: 760,
    assetId: 'js30-asset-hero',
    fit: 'contain',
    radius: 28,
    alt: '深色代码窗口里写着 addEventListener 监听点击事件，下方 document 节点分叉连向 button.btn 与 span#count，鼠标指针正点击按钮并激起点击波纹',
    border: { color: '#FFFFFF', width: 0 },
  });
  const sparkA = icon({ id: 'p01-spark-a', name: '漂浮星光 · 大', x: 986, y: 150, width: 56, height: 56, icon: 'sparkles', color: C.sky, strokeWidth: 1.8 });
  const sparkB = icon({ id: 'p01-spark-b', name: '漂浮星光 · 小', x: 1748, y: 782, width: 44, height: 44, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });

  const ruleLine = shape('rect', { id: 'p01-rule', name: '标题引导线', x: 164, y: 236, width: 56, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const kicker = t({
    id: 'p01-kicker',
    x: 240,
    y: 214,
    width: 580,
    height: 46,
    text: 'WEB 前端 · 零基础互动课',
    style: { fontSize: 27, fontWeight: 600, color: C.sky, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'p01-title',
    x: 152,
    y: 286,
    width: 880,
    height: 150,
    text: 'JavaScript 入门',
    style: { fontFamily: SERIF_FONT, fontSize: 112, fontWeight: 900, color: C.onDark, letterSpacing: 2, lineHeight: 1.2 },
  });
  const title2 = t({
    id: 'p01-title-2',
    x: 152,
    y: 432,
    width: 880,
    height: 150,
    text: 'DOM 与事件',
    style: { fontFamily: SERIF_FONT, fontSize: 112, fontWeight: 900, color: C.sky, letterSpacing: 4, lineHeight: 1.2 },
  });
  const sub = t({
    id: 'p01-sub',
    x: 164,
    y: 592,
    width: 780,
    height: 54,
    text: '让网页“活”起来的 30 页闯关之旅',
    style: { fontSize: 36, fontWeight: 600, color: '#E4E9FF', valign: 'middle' },
  });
  const desc = t({
    id: 'p01-desc',
    x: 164,
    y: 664,
    width: 800,
    height: 128,
    text: '从选出页面上的第一个元素，到用事件响应用户的每一次点击——本课共 30 页，大约 60 分钟，10 个互动小游戏带你从零写出会动的网页。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  const cta = btn({
    id: 'p01-cta',
    name: '开始学习按钮',
    x: 164,
    y: 812,
    width: 290,
    height: 78,
    label: '开始学习',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: C.sky, hoverBackground: C.skyLight, textColor: '#0B1230', fontSize: 28, fontWeight: 800, radius: 39, borderColor: C.sky, paddingX: 32 },
  });
  const ctaPress = pressClip(cta, '开始学习按压反馈');
  interact(cta, 'click', [act.goto('js30-goals')]);
  interact(cta, 'hoverEnter', [act.show('p01-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('p01-start-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('p01-cta', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('p01-cta', ctaPress.id, true)]);
  withClickPop(cta);

  const fullBtn = btn({
    id: 'p01-fullscreen',
    name: '全屏演示按钮',
    x: 474,
    y: 824,
    width: 176,
    height: 54,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 27, borderColor: C.indigoLine, borderWidth: 2, paddingX: 16 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundNode = btn({
    id: 'p01-sound',
    name: '提示音按钮',
    x: 668,
    y: 824,
    width: 168,
    height: 54,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 27, borderColor: C.sky, borderWidth: 2, paddingX: 16 },
  });
  const soundPress = pressClip(soundNode, '提示音按钮按压反馈');
  interact(soundNode, 'click', [
    act.toggleVar('js30_sound'),
    act.branch(
      when('js30_sound', 'truthy'),
      [act.audio('js30-asset-chime', false), act.show('p01-sound-tip', 'fade')],
      [act.stopAudio(), act.hide('p01-sound-tip', 'fade')],
    ),
  ]);
  interact(soundNode, 'doubleClick', [act.setVar('js30_sound', 'on'), act.stopAudio(), act.audio('js30-asset-success', false), act.show('p01-sound-tip', 'fade')]);
  interact(soundNode, 'hoverEnter', [act.show('p01-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('p01-sound-tip', 'fade')]);
  interact(soundNode, 'pressDown', [act.play('p01-sound', soundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('p01-sound', soundPress.id, true)]);

  const hint = t({
    id: 'p01-hint',
    x: 164,
    y: 908,
    width: 740,
    height: 34,
    text: '点击「开始学习」或按 1 进入第 2 页 · F 全屏 · 共 30 页',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('p01-num', 1, C.onDarkMuted);

  const startTip = group(
    [
      shape('roundRect', { id: 'p01-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 320, height: 108, radius: 20, fill: { type: 'solid', color: C.card }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p01-start-tip-icon', name: '开始学习提示图标', x: 16, y: 16, width: 36, height: 36, icon: 'keyboard', color: C.indigo, strokeWidth: 2.1 }),
      t({ id: 'p01-start-tip-text', name: '开始学习提示文字', x: 62, y: 12, width: 244, height: 86, text: '按数字键 1 或点击「开始学习」进入第 2 页；按 F 键切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p01-start-tip', name: '开始学习提示卡（初始隐藏）', x: 1004, y: 520, width: 320, height: 108, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'p01-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 320, height: 108, radius: 20, fill: { type: 'solid', color: C.card }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'p01-sound-tip-icon', name: '提示音说明图标', x: 16, y: 16, width: 36, height: 36, icon: 'music', color: C.indigo, strokeWidth: 2.1 }),
      t({ id: 'p01-sound-tip-text', name: '提示音说明文字', x: 62, y: 12, width: 244, height: 86, text: '单击开关代码提示音，双击试听答对音效；按住按钮能预览按下缩放。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p01-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1004, y: 640, width: 320, height: 108, visible: false },
  );
  const footer = t({
    id: 'p01-footer',
    x: 164,
    y: 1002,
    width: 1300,
    height: 28,
    text: 'JavaScript 入门：DOM 与事件 · 第一课 · 共 30 页 · 约 60 分钟',
    style: { fontSize: 17, fontWeight: 400, color: '#7B84B4', valign: 'middle', letterSpacing: 1 },
  });

  add(p, glow, hero, sparkA, sparkB, ruleLine, kicker, title, title2, sub, desc, cta, fullBtn, soundNode, hint, num, startTip, soundTip, footer);

  enter(ruleLine, 'wipeIn', 0, 620);
  enter(kicker, 'riseIn', 110);
  enter(title, 'riseIn', 180, 720);
  enter(title2, 'riseIn', 290, 720);
  enter(sub, 'riseIn', 420);
  enter(desc, 'fadeIn', 510, 640);
  enter(cta, 'zoomIn', 630);
  enter(fullBtn, 'zoomIn', 710);
  enter(soundNode, 'zoomIn', 780);
  enter(hint, 'fadeIn', 840);
  enter(num, 'fadeIn', 860);
  enter(footer, 'fadeIn', 920, 420);
  enter(hero, 'zoomIn', 220, 820);
  enter(sparkA, 'zoomIn', 520);
  enter(sparkB, 'zoomIn', 600);
  loop(glow, 'pulseLoop', 0, 5200);
  loop(hero, 'float', 200, 5600);
  loop(sparkA, 'sway', 340, 6000);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('js30-goals')], { key: '1' });
  interact(p, 'backgroundClick', [act.hide('p01-start-tip', 'fade'), act.hide('p01-sound-tip', 'fade')]);
  interact(p, 'pageEnter', [
    act.setVar('js30_sound', 'off'),
    act.wait(900),
    act.show('p01-start-tip', 'fade'),
    act.wait(3200),
    act.hide('p01-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '同学们好！先看右边这张图：一个深色代码窗口，一句 addEventListener，下面 document 节点分出 button 和 span 两个子节点，鼠标指针正点在按钮上，激起一圈波纹。这就是本课要讲的两件事——DOM 与事件：DOM 让 JavaScript 能“看见”并修改页面，事件让页面能“听见”用户的操作。本课共 30 页，大约 60 分钟，我们会一路闯关：认识 DOM 树、学会用选择器选中元素、读写内容与样式、绑定 click / input / submit 事件、理解冒泡与事件委托，最后完成调试闯关和上线自检。请一位同学说说：你平时点网页上的按钮时，觉得背后发生了什么？点击「开始学习」或按数字键 1 进入第 2 页；按 F 可以切换全屏演示，右下角的「提示音」按钮可以开关课堂铃声。',
    goal: '用「代码窗口 + DOM 节点」的主视觉引发好奇，点明本课主线：DOM 让 JS 能操作页面，事件让页面能响应用户，并说明 30 页、约 60 分钟的闯关结构。',
    points: [
      'DOM 是浏览器把 HTML 解析后得到的对象树，JavaScript 通过它读写页面。',
      '事件让页面“听见”用户：点击、输入、按键、提交都会触发对应事件。',
      '本课路线：认识 DOM → 选择与修改 → 事件监听 → 事件委托 → 表单实战 → 调试交付。',
      '封面按钮演示：单击「提示音」开关声音，双击播放答对反馈音，按住可看缩放反馈。',
    ],
    question: '你平时点网页上的按钮时，觉得背后发生了什么？',
    answer: '浏览器会收到一次点击事件，把事件交给提前登记好的 JavaScript 处理函数；处理函数再通过 DOM 修改页面上的文字、样式或数据，于是我们看到了反馈。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击右下角「提示音」开关铃声，双击播放答对反馈音；点击空白处可收起提示卡片。',
    transition: '带着这个好奇，我们先看第 2 页的学习目标，明确这一路要闯哪几关。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 第 01 章 学习目标（章节页）

function buildGoalsPage(): Page {
  const p = page(
    'js30-goals',
    '学习目标与路线',
    { type: 'gradient', color: C.indigoDeep, color2: '#25225F', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', {
    id: 'p02-halo',
    name: '章节光晕',
    x: 1120,
    y: 80,
    width: 660,
    height: 660,
    fill: { type: 'solid', color: C.sky, opacity: 0.1 },
  });
  const deco = icon({ id: 'p02-deco', name: '章节装饰 · 图层', x: 1300, y: 120, width: 320, height: 320, icon: 'layers', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p02-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.sky, strokeWidth: 1.8 });

  const kicker = t({
    id: 'p02-kicker',
    x: 120,
    y: 96,
    width: 760,
    height: 40,
    text: 'CHAPTER 01 · 学习目标',
    style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('p02-num', 2, C.onDarkMuted);
  const bigIndex = t({
    id: 'p02-index',
    name: '章节大序号',
    x: 116,
    y: 176,
    width: 420,
    height: 220,
    text: '01',
    opacity: 0.3,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p02-title',
    name: '章节标题',
    x: 120,
    y: 386,
    width: 760,
    height: 124,
    text: '学习目标',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p02-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({
    id: 'p02-sub',
    name: '章节副标题',
    x: 200,
    y: 510,
    width: 760,
    height: 54,
    text: '本课路线与四项目标一览',
    style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p02-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '用 60 分钟走完一条完整路线：认识 DOM 树 → 学会选择和修改节点 → 掌握事件监听与事件委托 → 亲手做出会响应的小应用。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  // 四张学习目标卡片（2×2，可点击弹动并播放点击音）
  const goals = [
    { icon: 'layers', accent: C.sky, tint: '#243069', title: '认清 DOM 树', body: '说出节点类型与父、子、兄弟关系，看懂浏览器生成的树结构。' },
    { icon: 'target', accent: C.amber, tint: '#3A2F17', title: '精准选节点', body: '熟练使用 getElementById、querySelector 与 querySelectorAll。' },
    { icon: 'edit', accent: C.emerald, tint: '#1B3A38', title: '读写内容与样式', body: '掌握 textContent、innerHTML、classList 与 style 的正确用法。' },
    { icon: 'zap', accent: C.pink, tint: '#3A2138', title: '监听与委托', body: '会用 addEventListener，理解事件对象、冒泡与事件委托。' },
  ] as const;

  const goalCards = goals.map((g, i) =>
    group(
      [
        shape('roundRect', { id: `p02-goal-${i + 1}-bg`, name: `目标卡 ${i + 1} 底板`, x: 0, y: 0, width: 440, height: 214, radius: 24, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.indigoLine, width: 2 } }),
        icon({ id: `p02-goal-${i + 1}-icon`, name: `目标卡 ${i + 1} 图标`, x: 26, y: 26, width: 52, height: 52, icon: g.icon, color: g.accent, strokeWidth: 2, background: { type: 'solid', color: g.tint }, radius: 14 }),
        t({ id: `p02-goal-${i + 1}-no`, name: `目标卡 ${i + 1} 序号`, x: 344, y: 28, width: 70, height: 40, text: `0${i + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#6A6BC0', align: 'right' } }),
        t({ id: `p02-goal-${i + 1}-title`, name: `目标卡 ${i + 1} 标题`, x: 26, y: 96, width: 386, height: 44, text: g.title, style: { fontSize: 30, fontWeight: 700, color: C.onDark, lineHeight: 1.3 } }),
        t({ id: `p02-goal-${i + 1}-body`, name: `目标卡 ${i + 1} 正文`, x: 26, y: 146, width: 390, height: 58, text: g.body, style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
      ],
      { id: `p02-goal-${i + 1}`, name: `学习目标卡 ${i + 1}`, x: 880 + (i % 2) * 460, y: i < 2 ? 276 : 516, width: 440, height: 214 },
    ),
  );
  goalCards.forEach((card) => {
    animate(card, 'pop', { trigger: 'click', duration: 380 });
    animate(card, 'hoverLift');
    interact(card, 'click', [act.audio('js30-asset-click', false)]);
  });

  const hsTree = hotspot({
    id: 'p02-hs-tree',
    name: '热点 · DOM 树',
    x: 148,
    y: 752,
    width: 48,
    height: 48,
    label: 'DOM 树',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.sky,
    pulse: true,
    tipWidth: 340,
    tip: 'DOM 是浏览器解析 HTML 后生成的对象树，根节点是 document；每个元素、文字都是树上的一个节点，可以按父、子、兄弟关系遍历。',
  });
  const hsSelector = hotspot({
    id: 'p02-hs-selector',
    name: '热点 · 选择器',
    x: 420,
    y: 752,
    width: 48,
    height: 48,
    label: '选择器',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.amber,
    pulse: true,
    tipWidth: 340,
    tip: '选择器是“点名”元素的方式：getElementById 按 id 找唯一元素，querySelector 用 CSS 选择器找第一个，querySelectorAll 一次选出全部匹配元素。',
  });
  const hsDelegate = hotspot({
    id: 'p02-hs-delegate',
    name: '热点 · 事件委托',
    x: 692,
    y: 752,
    width: 48,
    height: 48,
    label: '事件委托',
    labelColor: C.indigo,
    labelPosition: 'right',
    color: C.pink,
    pulse: true,
    tipWidth: 340,
    tip: '事件委托把监听器绑在父元素上，用 event.target 判断真正被点的子元素——一个监听器就能管住整张动态列表，是真实项目里最常用的技巧。',
  });

  const cta = btn({
    id: 'p02-cta',
    name: '进入第一站按钮',
    x: 120,
    y: 848,
    width: 430,
    height: 70,
    label: '进入第一站：DOM 世界',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 },
  });
  interact(cta, 'click', [act.goto('js30-dom-what')]);
  withClickPop(cta);

  const skip = btn({
    id: 'p02-skip',
    name: '直通打地鼠挑战按钮',
    x: 572,
    y: 854,
    width: 300,
    height: 58,
    label: '直通打地鼠挑战',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 },
  });
  interact(skip, 'click', [act.goto('js30-whack')]);
  withClickPop(skip);

  const hint = t({
    id: 'p02-hint',
    x: 900,
    y: 866,
    width: 800,
    height: 34,
    text: '点击四张目标卡有反馈；点击三个热点看关键词解释；选一条路线出发。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = pageFooter('p02-footer', 2, '第 01 章 · 学习目标', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, ...goalCards, hsTree, hsSelector, hsDelegate, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  goalCards.forEach((card, i) => enter(card, 'riseIn', 480 + i * 60, 600));
  enter(hsTree, 'pop', 720);
  enter(hsSelector, 'pop', 760);
  enter(hsDelegate, 'pop', 800);
  enter(cta, 'zoomIn', 740);
  enter(skip, 'zoomIn', 780);
  enter(hint, 'fadeIn', 820);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先带学生过一遍四张学习目标卡片，可以请四位同学各读一张：认清 DOM 树、精准选节点、读写内容与样式、监听与委托。强调本课不背 API，而是用“选中 → 读写 → 监听 → 委托”的流程去解决真实问题。接着点击左下角三个热点，依次说明 DOM 树、选择器与事件委托分别是什么：DOM 树是浏览器解析 HTML 后生成的对象树，选择器是我们“点名”元素的方式，事件委托则是一个监听器管住整张列表的技巧。也可以先点一旁的目标卡片，卡片会弹动并播放点击音。最后告诉学生两条路线：点击琥珀色的「进入第一站：DOM 世界」按部就班地学，或点击右侧「直通打地鼠挑战」直接进入第 7 页闯关。',
    goal: '让学生在 60 分钟的课程开始前明确四项目标与六章路线，并知道每个关键词在整门课中的位置。',
    points: [
      '认清 DOM 树：节点类型与父、子、兄弟三种关系。',
      '精准选节点：getElementById、querySelector、querySelectorAll 三把钥匙。',
      '读写内容与样式：textContent、innerHTML、classList、style 各自的使用边界。',
      '监听与委托：addEventListener 绑定事件，事件对象、冒泡与事件委托是进阶重点。',
    ],
    question: '四条目标里，你觉得哪一条最难？为什么？',
    answer: '多数同学会觉得“事件委托”最难，因为它同时用到选择器、事件对象和冒泡三个知识点；我们会在第 19、20 页用事件流示意图和待办清单小游戏一步步拆解。',
    operation: '点击四张目标卡片会弹动并播放点击音；点击三个圆形热点查看关键词解释；点击「进入第一站：DOM 世界」或按右方向键进入第 3 页；也可以点击「直通打地鼠挑战」跳到第 7 页；按 F 切换全屏。',
    transition: '目标明确了，我们先回答第一个问题：浏览器里的 DOM 到底长什么样？',
  });
  return p;
}

// ---------------------------------------------------------------- 03 DOM 是什么

function buildDomWhatPage(): Page {
  const p = page(
    'js30-dom-what',
    'DOM 是什么',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p03-kicker', '概念导入 · WHAT IS THE DOM');
  const num = pageNum('p03-num', 3);
  const title = pageTitle('p03-title', 'DOM：把 HTML 变成 JavaScript 能操作的对象树');
  const sub = pageSub(
    'p03-sub',
    '浏览器读取 HTML 后，会为每个标签和每段文字创建一个对象，并按层级组织成一棵树——这棵树就是 DOM（Document Object Model，文档对象模型）。',
    1600,
    64,
  );

  const treeImg = img({
    id: 'p03-img',
    name: 'DOM 树结构示意图',
    x: 120,
    y: 300,
    width: 760,
    height: 494,
    assetId: 'js30-asset-domtree',
    fit: 'contain',
    radius: 24,
    alt: 'DOM 树结构示意图：document 指向 html，html 分出 head 与 body，body 下有 h1 与 ul，ul 下有 3 个 li 节点，并标注节点之间的父子与兄弟关系',
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });
  const caption = t({
    id: 'p03-caption',
    x: 120,
    y: 804,
    width: 760,
    height: 34,
    text: '图 1 · 一个列表页对应的 DOM 树：document → html → head / body → h1 / ul → li',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  const views = tabs({
    id: 'p03-tabs',
    name: 'DOM 的三个视角标签页',
    x: 920,
    y: 300,
    width: 780,
    height: 290,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'p03-tab-1',
        label: '结构',
        title: '结构视角：一棵层层嵌套的节点树',
        body: 'HTML 的每个标签都是树上的一个节点，按父子关系层层嵌套；文本、注释也会成为节点，document 是整棵树的入口。',
        icon: 'layers',
      },
      {
        id: 'p03-tab-2',
        label: '对象',
        title: '对象视角：每个节点都是对象',
        body: '节点对象上有属性（id、className、textContent、children…）和方法（appendChild、addEventListener…），用点号就能读写。',
        icon: 'cpu',
      },
      {
        id: 'p03-tab-3',
        label: '接口',
        title: '接口视角：浏览器提供的标准 API',
        body: 'DOM 是 W3C / WHATWG 标准定义的编程接口，与编程语言无关；JavaScript 只是最常用的调用者，页面结构与脚本因此解耦。',
        icon: 'globe',
      },
    ],
    style: {
      accent: C.indigo,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EEF2FF',
      activeTabColor: C.indigo,
      tabColor: '#5A6684',
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 18,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const flipA = flip({
    id: 'p03-flip-a',
    name: '翻转卡片 · DOM 与 HTML 源码',
    x: 920,
    y: 606,
    width: 380,
    height: 236,
    radius: 22,
    titleSize: 24,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'DOM 就是 HTML 源码吗？', body: '提示：源码是文本，DOM 是浏览器在内存里建好的对象树。', background: C.indigo, color: C.onDark, accent: C.sky },
    back: { title: '不是：DOM 是内存里的对象树', body: '“查看网页源代码”看到的是文本；“开发者工具 → Elements”看到的才是解析后的 DOM，可以被脚本修改。', background: C.card, color: C.ink, accent: C.skyDeep },
  });
  const flipB = flip({
    id: 'p03-flip-b',
    name: '翻转卡片 · 修改 DOM 之后',
    x: 1316,
    y: 606,
    width: 384,
    height: 236,
    radius: 22,
    titleSize: 24,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '改了 DOM，页面会立刻变吗？', body: '提示：想一想修改 textContent 之后浏览器做了什么。', background: C.sky, color: '#0B1230', accent: C.indigo },
    back: { title: '会：浏览器在下一帧重新渲染', body: 'DOM 是渲染的数据源。改动节点后，浏览器会在下一帧重新计算布局并绘制——这就是“会动的网页”。', background: C.indigoSoft, color: C.onDark, accent: C.amber },
  });

  const hint = t({
    id: 'p03-hint',
    x: 670,
    y: 912,
    width: 760,
    height: 34,
    text: '切换右侧三个标签页认识 DOM 的三个视角；点击翻转卡片核对两个常见误区。',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const { prev, cta } = navRow('p03', 'js30-node-types', '继续：节点类型');
  const footer = pageFooter('p03-footer', 3, 'DOM 是什么');

  add(p, kicker, num, title, sub, treeImg, caption, views, flipA, flipB, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(treeImg, 'zoomIn', 250, 640);
  enter(caption, 'fadeIn', 480);
  enter(views, 'slideInRight', 330, 600);
  enter(flipA, 'card-flip', 470, 700);
  enter(flipB, 'card-flip', 550, 700);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);
  animate(flipA, 'hoverLift');
  animate(flipB, 'hoverLift');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });

  richNotes(p, {
    minutes: 2,
    script:
      '先看图 1：一个很简单的手写导航列表，浏览器解析完之后，会在内存里搭出这样一棵树——最上面是 document，往下是 html，再分出 head 和 body，body 里有 h1 和 ul，ul 下面挂着三个 li。请学生用手比划一下“父子”：ul 是 li 的父节点，三个 li 互为兄弟节点。接着点右侧三个标签页：结构视角强调“树”，对象视角强调“每个节点都是对象，有属性和方法”，接口视角强调“DOM 是浏览器提供的标准 API，与语言无关”。最后请学生翻两张卡片：DOM 不是 HTML 源码，而是内存里的对象树；修改 DOM 之后，浏览器会在下一帧重新布局和绘制，所以页面会立刻变化。',
    goal: '能用自己的话说出 DOM 是什么：浏览器把 HTML 解析成的一棵对象树，也是 JavaScript 操作页面的编程接口。',
    points: [
      'DOM 树的根是 document，下面依次是 html → head / body → title / h1 / ul → li。',
      '每个节点都是对象：有属性（textContent、className、children…）和方法（appendChild、addEventListener…）。',
      'DOM 与 HTML 源码不是一回事：源码是文本，DOM 是浏览器内存里的对象树。',
      '修改 DOM 后浏览器会在下一帧重新布局与绘制，这是“会动的网页”的原理。',
    ],
    question: '既然 DOM 是浏览器解析出来的，那我在 HTML 文件里改了一行，需要刷新页面吗？',
    answer: '需要。修改磁盘上的 HTML 文件不会自动更新已经打开页面的内存对象；刷新（或重新加载）后浏览器才会重新解析 HTML、重建 DOM 树。反过来，用 JavaScript 改 DOM 也不用改 HTML 文件，刷新后改动会消失。',
    operation: '切换右侧三个标签页查看结构、对象、接口三个视角；点击两张翻转卡片查看正反面；按 R 可重置本页翻卡与标签页，按 F 切换全屏。',
    transition: '看懂了整棵树，下一页我们把树上节点的“身份”和“亲戚关系”逐个认清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 节点类型与家族关系

function buildNodeTypesPage(): Page {
  const p = page(
    'js30-node-types',
    '节点类型与家族关系',
    { type: 'gradient', color: C.paper, color2: '#E9EEFB', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p04-kicker', '结构认知 · NODE TYPES & RELATIONS');
  const num = pageNum('p04-num', 4);
  const title = pageTitle('p04-title', '节点类型与家族关系：DOM 树的“户口本”');
  const sub = pageSub(
    'p04-sub',
    'DOM 树里不只有标签：元素、文本、注释、文档各有自己的 nodeType；节点之间靠父、子、兄弟三种关系串联。',
    1600,
    40,
  );

  const typeTable = table({
    id: 'p04-table',
    name: '节点类型对比表',
    x: 120,
    y: 270,
    width: 860,
    height: 260,
    columns: ['节点类型', 'nodeType', '典型示例', '常见用途'],
    rows: [
      ['元素节点 Element', '1', '<div>、<button>、<ul>', '承载结构与样式，最常用'],
      ['文本节点 Text', '3', '标签里的文字内容', '用 nodeValue / textContent 读写'],
      ['注释节点 Comment', '8', '<!-- 备注 -->', '遍历时通常跳过'],
      ['文档节点 Document', '9', 'document 对象', '整棵树的入口与查询起点'],
    ],
    columnWeights: [1.35, 0.78, 1.45, 1.55],
    style: {
      headerBg: C.indigo,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F6F8FE',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#26304A',
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 12,
      rowHeight: 52,
      headerHeight: 50,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const levelStepper = stepper({
    id: 'p04-stepper',
    name: 'DOM 层级步骤条',
    x: 120,
    y: 552,
    width: 860,
    height: 176,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'js30_dom_step',
    steps: [
      { id: 'p04-step-1', title: 'document 根节点', desc: '整棵树的入口', icon: 'flag' },
      { id: 'p04-step-2', title: 'html 根元素', desc: '页面唯一的根元素', icon: 'home' },
      { id: 'p04-step-3', title: 'body 主体', desc: '可见内容的容器', icon: 'layers' },
      { id: 'p04-step-4', title: 'ul → li', desc: '子节点与父节点关系', icon: 'list' },
    ],
    style: {
      accent: C.indigo,
      doneColor: C.emerald,
      lineColor: '#C7D2E8',
      titleColor: C.indigo,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const levelStatus = t({
    id: 'p04-level-status',
    x: 120,
    y: 744,
    width: 860,
    height: 40,
    text: `当前查看：{{js30_dom_step == "0" ? "document 根节点 · nodeType 9" : js30_dom_step == "1" ? "html 根元素 · nodeType 1" : js30_dom_step == "2" ? "body 主体 · nodeType 1" : "ul → li · 父子层级关系"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.skyDeep, valign: 'middle' },
  });

  const flipParent = flip({
    id: 'p04-flip-parent',
    name: '翻转卡片 · parentNode 父节点',
    x: 1020,
    y: 270,
    width: 360,
    height: 260,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'parentNode 父节点', body: '点一下，看如何从一个 li 找到它的父元素。', background: C.indigo, color: C.onDark, accent: C.sky },
    back: { title: 'parentNode 与 parentElement', body: 'li.parentElement 直接返回父元素 ul；parentNode 可能返回任何节点类型，到达根部时为 null。', background: C.card, color: C.ink, accent: C.skyDeep },
  });
  const flipChildren = flip({
    id: 'p04-flip-children',
    name: '翻转卡片 · children 子节点',
    x: 1400,
    y: 270,
    width: 360,
    height: 260,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'children 子节点', body: '想一次拿到某个元素的全部子元素，该用哪个属性？', background: C.sky, color: '#0B1230', accent: C.indigo },
    back: { title: 'children 只含元素节点', body: 'children 返回只包含元素节点的 HTMLCollection；childNodes 会把文本节点、注释节点也算进去。', background: C.indigoSoft, color: C.onDark, accent: C.amber },
  });
  const flipSibling = flip({
    id: 'p04-flip-sibling',
    name: '翻转卡片 · nextElementSibling',
    x: 1020,
    y: 548,
    width: 360,
    height: 250,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'nextElementSibling 兄弟', body: '如何从第 1 个 li 跳到第 2 个 li？', background: C.violet, color: C.onDark, accent: C.amber },
    back: { title: '相邻兄弟元素', body: 'nextElementSibling 返回下一个兄弟元素，previousElementSibling 返回上一个；两者都自动忽略文本节点。', background: C.card, color: C.ink, accent: C.violet },
  });

  const relationCard = group(
    [
      shape('roundRect', { id: 'p04-rel-bg', name: '家族关系速查底板', x: 0, y: 0, width: 360, height: 250, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p04-rel-icon', name: '家族关系速查图标', x: 22, y: 20, width: 42, height: 42, icon: 'book', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FDF0CF' }, radius: 12 }),
      t({ id: 'p04-rel-title', name: '家族关系速查标题', x: 76, y: 22, width: 260, height: 40, text: '家族关系速查', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      shape('rect', { id: 'p04-rel-line', name: '家族关系速查分隔线', x: 22, y: 72, width: 316, height: 2, radius: 1, fill: { type: 'solid', color: C.rule } }),
      t({ id: 'p04-rel-body', name: '家族关系速查正文', x: 22, y: 86, width: 318, height: 146, text: '父：parentElement / parentNode\n子：children / childNodes\n兄弟：nextElementSibling\n查询：querySelector / querySelectorAll', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'p04-rel-card', name: '家族关系速查卡', x: 1400, y: 548, width: 360, height: 250 },
  );

  const hint = t({
    id: 'p04-hint',
    x: 670,
    y: 912,
    width: 760,
    height: 34,
    text: '点击步骤条沿 DOM 树向下走，上方动态文字会同步当前节点；翻卡记住三种家族关系。',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const { prev, cta } = navRow('p04', 'js30-ch-select', '继续：选择元素');
  const footer = pageFooter('p04-footer', 4, '节点类型与家族关系');

  add(p, kicker, num, title, sub, typeTable, levelStepper, levelStatus, flipParent, flipChildren, flipSibling, relationCard, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(typeTable, 'slideInLeft', 240, 600);
  enter(levelStepper, 'riseIn', 360, 600);
  enter(levelStatus, 'fadeIn', 480);
  enter(flipParent, 'card-flip', 400, 700);
  enter(flipChildren, 'card-flip', 460, 700);
  enter(flipSibling, 'card-flip', 520, 700);
  enter(relationCard, 'riseIn', 580, 600);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(hint, 'fadeIn', 810);
  enter(footer, 'fadeIn', 860, 420);
  animate(flipParent, 'hoverLift');
  animate(flipChildren, 'hoverLift');
  animate(flipSibling, 'hoverLift');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'pageEnter', [act.setVar('js30_dom_step', '0')]);

  richNotes(p, {
    minutes: 2,
    script:
      '先看左上方的对比表：DOM 里最常见的四类节点——元素节点 nodeType 为 1，文本节点为 3，注释节点为 8，文档节点 document 为 9。可以提醒学生：平时 90% 的操作对象都是元素节点，但遍历子节点时别忘了 childNodes 会把文本节点也带上。接着点击下方步骤条，从 document 一路向下点到 ul → li，让学生说出每一步的层级关系，上方动态文字会同步显示当前节点与 nodeType。最后翻三张卡片认识三种家族关系：parentNode / parentElement 找父节点，children 拿子元素，nextElementSibling 找下一个兄弟元素；右侧速查卡把属性列成一页，方便学生抄进笔记。',
    goal: '能区分四类常见节点的 nodeType，并能用 parent、children、nextElementSibling 等属性在 DOM 树中上下移动。',
    points: [
      '元素节点 nodeType = 1，文本节点 = 3，注释节点 = 8，文档节点 = 9。',
      'parentElement 返回父元素，children 只返回元素子节点，childNodes 会包含文本与注释。',
      'nextElementSibling / previousElementSibling 用于在兄弟元素之间移动，自动忽略文本节点。',
      'document 是整棵树唯一的入口，所有查询都从它出发。',
    ],
    question: 'ul 的 childNodes.length 是 3 还是 5？为什么？',
    answer: '如果 HTML 里 li 之间有换行和缩进，这些空白也会形成文本节点，所以 childNodes.length 往往是 5 甚至 7；而 children.length 只统计元素节点，固定是 3。',
    operation: '点击四步步骤条切换层级，上方“当前查看”动态文字会同步变化；点击三张翻转卡片查看属性说明；按 R 复位步骤条，按 F 切换全屏。',
    transition: '节点认全了、关系也理顺了，接下来进入第 2 章：怎么又快又准地选中它们？',
  });
  return p;
}

// ---------------------------------------------------------------- 05 第 02 章 选择元素（章节页）

function buildChapterSelectPage(): Page {
  const p = page(
    'js30-ch-select',
    '第二站 · 选择元素',
    { type: 'gradient', color: C.indigoDeep, color2: '#1F1C55', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p05-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.sky, opacity: 0.1 } });
  const deco = icon({ id: 'p05-deco', name: '章节装饰 · 搜索', x: 1300, y: 120, width: 320, height: 320, icon: 'search', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p05-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });

  const kicker = t({ id: 'p05-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 02 · 选择元素', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p05-num', 5, C.onDarkMuted);
  const bigIndex = t({ id: 'p05-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '02', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p05-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '选择元素', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p05-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p05-sub', name: '章节副标题', x: 200, y: 510, width: 800, height: 54, text: '精准找到页面里的目标节点', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p05-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '页面有成百上千个节点，怎样又快又准地“点名”其中一个？这一站学会用选择器找到元素，再读出内容、写入内容、切换样式。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p05-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p05-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'target', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p05-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p05-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 说出 getElementById、querySelector、querySelectorAll 的区别；\n② 分清 textContent 与 innerHTML 的适用场景；\n③ 完成打地鼠数数、记忆翻牌与步骤排序三个挑战。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p05-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsId = hotspot({ id: 'p05-hs-id', name: '热点 · 按 id 查', x: 148, y: 752, width: 48, height: 48, label: '按 id 查', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: 'getElementById("app") 只接收 id 字符串本身（不带 #），返回唯一匹配的元素；找不到时返回 null。' });
  const hsCss = hotspot({ id: 'p05-hs-css', name: '热点 · CSS 选择器', x: 420, y: 752, width: 48, height: 48, label: 'CSS 选择器', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: 'querySelector(".card .btn") 接收任意合法的 CSS 选择器，返回文档中第一个匹配的元素；找不到时返回 null。' });
  const hsAll = hotspot({ id: 'p05-hs-all', name: '热点 · 批量选择', x: 692, y: 752, width: 48, height: 48, label: '批量选择', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: 'querySelectorAll 返回的 NodeList 是静态的：之后新增的节点不会自动加入，需要重新查询；可以用 forEach 遍历。' });

  const cta = btn({ id: 'p05-cta', name: '开始学习选择器按钮', x: 120, y: 848, width: 430, height: 70, label: '开始：选中元素的三把钥匙', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-select-tools')]);
  withClickPop(cta);
  const skip = btn({ id: 'p05-skip', name: '直通快问快答按钮', x: 572, y: 854, width: 300, height: 58, label: '直通快问快答', icon: 'zap', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-quiz-event')]);
  withClickPop(skip);

  const hint = t({ id: 'p05-hint', x: 900, y: 866, width: 800, height: 34, text: '点击三个热点先看三种选择方式的要点，再选择路线进入本关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p05-footer', 5, '第 02 章 · 选择元素', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsId, hsCss, hsAll, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsId, 'pop', 620);
  enter(hsCss, 'pop', 670);
  enter(hsAll, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 2 章“选择元素”。先读右侧任务卡：这一关要弄懂三种选元素的方式，分清 textContent 与 innerHTML，并完成打地鼠、记忆翻牌和步骤排序三个挑战。再依次点击左下三个热点：“按 id 查”强调 getElementById 只写 id、要带引号、找不到返回 null；“CSS 选择器”说明 querySelector 接收任意合法 CSS 选择器、只返回第一个；“批量选择”提醒 querySelectorAll 返回静态 NodeList，之后新增的节点需要重新查询。可以顺势问一句：如果要给列表里的每一行都加点击事件，应该用哪个方法？由此引出“批量选择 + 遍历”的用法。最后让学生自己选路线：点击「开始：选中元素的三把钥匙」按顺序学，或点「直通快问快答」先去第 8 页试试身手。',
    goal: '明确“选中元素”是本关核心：三种选择方式各有适用场景，选对方法才能写出简洁又稳健的代码。',
    points: [
      'getElementById 只接收 id 字符串，唯一、最快，找不到返回 null。',
      'querySelector 接收 CSS 选择器，返回第一个匹配元素；querySelectorAll 返回全部匹配的静态 NodeList。',
      '静态 NodeList 不会随后续 DOM 变化自动更新，需要时重新查询。',
      '本关路线：选择器三把钥匙 → 打地鼠数数 → 快问快答 → 读写内容 → 记忆翻牌 → 步骤排序。',
    ],
    question: '要一次给列表里所有 li 绑定点击事件，应该先选一个还是选一组？',
    answer: '用 querySelectorAll(".list li") 一次选出全部 li，再用 forEach 遍历绑定；如果后续会动态新增 li，更好的办法是事件委托——在父元素 ul 上绑一个监听器。',
    operation: '点击三个热点查看要点提示；点击「开始：选中元素的三把钥匙」进入第 6 页，或点击「直通快问快答」跳到第 8 页；按 F 切换全屏。',
    transition: '进入第 2 章的第一页：用三把钥匙打开 DOM 的大门，先学会“选中”。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 选中元素的三把钥匙

function buildSelectToolsPage(): Page {
  const p = page(
    'js30-select-tools',
    '选中元素的三把钥匙',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p06-kicker', '选择元素 · PICK A NODE');
  const num = pageNum('p06-num', 6);
  const title = pageTitle('p06-title', '选中元素的三把钥匙：id、选择器与批量选择');
  const sub = pageSub('p06-sub', '绝大多数 DOM 操作都从“选中”开始：先用 id 精准定位，再用 CSS 选择器灵活查询，最后用 querySelectorAll 一次拿到一组元素。', 1600, 40);

  const code = codeBlock({
    id: 'p06-code',
    name: '选择器三把钥匙代码块',
    x: 120,
    y: 270,
    width: 820,
    height: 306,
    language: 'javascript',
    filename: 'select.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 4, 7],
    code: [
      '// ① 按 id 找唯一元素（不用写 #）',
      "const title = document.getElementById('site-title');",
      '',
      '// ② 用 CSS 选择器找第一个匹配元素',
      "const firstItem = document.querySelector('.list-item');",
      '',
      '// ③ 一次选中全部匹配元素，返回 NodeList',
      "const items = document.querySelectorAll('.list-item');",
      'console.log(items.length); // 5',
    ].join('\n'),
    style: {
      background: C.codeBg,
      headerBg: C.codeHead,
      headerColor: '#A9C4E8',
      textColor: '#E4ECF9',
      lineNumberColor: '#4E6A91',
      accent: C.amber,
      fontSize: 16,
      lineHeight: 1.55,
      radius: 16,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const selectorTabs = tabs({
    id: 'p06-tabs',
    name: '三种选择方式对比标签页',
    x: 120,
    y: 590,
    width: 820,
    height: 280,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'p06-tab-1',
        label: 'getElementById',
        title: 'getElementById：最快、最直接',
        body: '只接收 id 字符串（不写 #），返回匹配的元素或 null；页面 id 必须唯一，适合定位唯一的区块与表单控件。',
        icon: 'target',
      },
      {
        id: 'p06-tab-2',
        label: 'querySelector',
        title: 'querySelector：CSS 选择器万能查询',
        body: '接收任意合法的 CSS 选择器（如 ".card .btn"、"#list > li:first-child"），返回第一个匹配元素或 null。',
        icon: 'search',
      },
      {
        id: 'p06-tab-3',
        label: 'querySelectorAll',
        title: 'querySelectorAll：一次拿到一组',
        body: '返回静态 NodeList，可用 forEach 遍历或 for...of；它不会随后续 DOM 变化自动更新，需要时重新查询。',
        icon: 'list',
      },
    ],
    style: {
      accent: C.indigo,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EEF2FF',
      activeTabColor: C.indigo,
      tabColor: '#5A6684',
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 18,
      titleSize: 22,
      tabSize: 17,
    },
    shadow: cardShadow,
  });

  const selectQuiz = quiz({
    id: 'p06-quiz',
    name: '选择器预测选择题',
    x: 980,
    y: 270,
    width: 740,
    height: 520,
    prefix: '随堂练习 · 选择器预测',
    question: '页面里有 3 个 class 为 item 的 li 元素，document.querySelectorAll(".item").length 的结果是？',
    options: [
      { id: 'p06-opt-a', text: '1（只返回第一个元素）', correct: false },
      { id: 'p06-opt-b', text: '3（返回全部匹配元素）', correct: true },
      { id: 'p06-opt-c', text: '返回 null，需要再写 .length', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'js30_quiz_select',
    explanation: 'querySelectorAll 返回所有匹配元素的静态 NodeList，length 表示匹配到的元素数量 3；querySelector 才只返回第一个元素，找不到时返回 null。',
    correctText: '答对了！querySelectorAll 返回一组，length 就是 3。',
    wrongText: '再想想：querySelectorAll 选中的是全部匹配元素还是第一个？',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F4F7FE',
      optionHoverBg: '#E6EEFF',
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 21,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const status = t({
    id: 'p06-status',
    x: 980,
    y: 806,
    width: 740,
    height: 40,
    text: `作答记录：{{js30_quiz_select == "correct" ? "已答对" : js30_quiz_select == "wrong" ? "已答错，可看解析再试" : "待作答"}} ｜ 先读左侧代码，再作答`,
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  const hint = t({ id: 'p06-hint', x: 680, y: 912, width: 700, height: 34, text: '先读代码，再切换标签页核对三种写法，最后完成右侧选择题；按 R 可重置本页作答。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p06', 'js30-whack', '继续：打地鼠数数');
  const footer = pageFooter('p06-footer', 6, '选中元素的三把钥匙');

  add(p, kicker, num, title, sub, code, selectorTabs, selectQuiz, status, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 240, 600);
  enter(selectorTabs, 'riseIn', 380, 600);
  enter(selectQuiz, 'slideInRight', 320, 620);
  enter(status, 'fadeIn', 560);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先读左侧代码：第 1 行用 getElementById 按 id 找唯一元素，注意参数只写 id、不写 #；第 4 行用 querySelector 按 CSS 选择器找第一个匹配元素；第 7 行用 querySelectorAll 一次选中全部匹配元素，返回的 NodeList 有一个 length 属性。接着切换下方三个标签页，对比三种写法什么时候用：唯一元素用 id，复杂条件用 CSS 选择器，需要成群处理用 querySelectorAll。最后请学生独立完成右侧选择题：页面有 3 个 class 为 item 的 li，querySelectorAll(".item").length 是几？答案是 3，因为 querySelectorAll 选中全部匹配元素；如果换成 querySelector，结果才是 1。可以追问：如果页面里一个 .item 都没有，length 是 0，而 querySelector 返回 null，直接取 .length 会报错。',
    goal: '能根据场景选对方法：唯一元素用 getElementById，条件查询用 querySelector，批量操作用 querySelectorAll，并记住它们找不到时的返回值。',
    points: [
      'getElementById 参数只写 id 本身，不带 #，返回元素或 null。',
      'querySelector 接收任意合法 CSS 选择器，只返回第一个匹配元素或 null。',
      'querySelectorAll 返回静态 NodeList，可用 length、forEach、for...of 处理。',
      '为空时：querySelectorAll 返回空 NodeList（length 为 0），querySelector 返回 null，直接读属性会报错。',
    ],
    question: '如果页面里没有 class 为 item 的元素，querySelectorAll(".item").length 和 querySelector(".item").textContent 分别会怎样？',
    answer: 'querySelectorAll(".item").length 返回 0，遍历不会执行，是安全的；querySelector(".item") 返回 null，直接读 .textContent 会抛出 TypeError，需要先判空或使用可选链 el?.textContent。',
    operation: '切换左侧三个标签页对比三种选择方式；在右侧选择题中选择答案即时判分，答错可看解析重试；按 R 重置本页作答，按 F 切换全屏。',
    transition: '三把钥匙拿到手了，先别急着记语法——下一页用一关打地鼠，把 querySelectorAll 数清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 打地鼠数数挑战（小游戏）

function buildWhackPage(): Page {
  const p = page(
    'js30-whack',
    'li 计数敲地鼠',
    { type: 'gradient', color: '#F3F8FF', color2: '#E5EEFC', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p07-kicker', '选择器闯关 · DOM WHACK');
  const num = pageNum('p07-num', 7);
  const title = pageTitle('p07-title', '打地鼠数数：querySelectorAll 会选中几个 li？');
  const sub = pageSub('p07-sub', '数一数左侧 HTML 里符合条件的 li 有几个，结果是几就敲几只地鼠；每敲一只计数加 1，敲满即通关。', 1600, 40);

  const cardBg = shape('roundRect', { id: 'p07-card-bg', name: '题面底板', x: 120, y: 268, width: 560, height: 582, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const badgeText = t({
    id: 'p07-badge',
    name: '关卡徽标',
    x: 150,
    y: 290,
    width: 260,
    height: 36,
    text: '计数闯关 · 敲地鼠',
    background: { type: 'solid', color: C.note },
    radius: 18,
    padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });
  const htmlCode = codeBlock({
    id: 'p07-code',
    name: '待查询的 HTML 列表代码块',
    x: 150,
    y: 334,
    width: 500,
    height: 240,
    language: 'html',
    filename: 'index.html',
    showHeader: true,
    showLineNumbers: false,
    wrap: false,
    highlightLines: [1, 3, 4, 5, 6, 7],
    code: [
      '<ul class="dot">',
      '  <li>甲</li>',
      '  <li>乙</li>',
      '  <li>丙</li>',
      '  <li>丁</li>',
      '  <li>戊</li>',
      '</ul>',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.sky, fontSize: 15, lineHeight: 1.5, radius: 14, padding: 14 },
    shadow: softShadow,
  });
  const ask = t({
    id: 'p07-ask',
    name: '问题',
    x: 150,
    y: 582,
    width: 500,
    height: 50,
    text: '问题：document.querySelectorAll(".dot li").length 会得到几？数出 li 个数，再敲地鼠。',
    style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
  });
  const counter = t({
    id: 'p07-counter',
    name: '已敲击动态计数',
    x: 150,
    y: 640,
    width: 500,
    height: 52,
    text: '已敲击 {{js30_whack_hits}} / 5 只',
    background: { type: 'solid', color: C.note },
    radius: 14,
    padding: 4,
    style: { fontSize: 28, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'p07-state',
    name: '通关状态动态提示',
    x: 150,
    y: 698,
    width: 500,
    height: 30,
    text: `{{js30_whack_hits == "5" ? "达标！5 个 li 全部选中，通关成功" : "继续敲，别数错 li"}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.emeraldDeep, align: 'center', valign: 'middle' },
  });
  const consoleText = t({
    id: 'p07-console',
    name: '控制台输出动态文本',
    x: 150,
    y: 730,
    width: 500,
    height: 30,
    text: '控制台输出：console.log 结果 = {{js30_whack_hits}}',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'p07-reset', name: '重新开始按钮', label: '重新开始', x: 150, y: 772, width: 210, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const tipBtn = ghostBtn({ id: 'p07-tip-btn', name: '看提示按钮', label: '看提示', x: 374, y: 772, width: 176, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  withClickPop(resetBtn);
  withClickPop(tipBtn);

  const tipCard = group(
    [
      shape('roundRect', { id: 'p07-tip-bg', name: '数数提示底板', x: 0, y: 0, width: 560, height: 72, radius: 18, fill: { type: 'solid', color: '#EAF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p07-tip-icon', name: '数数提示图标', x: 14, y: 18, width: 36, height: 36, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.1 }),
      t({ id: 'p07-tip-text', name: '数数提示文字', x: 58, y: 10, width: 490, height: 52, text: '提示：选择器 ".dot li" 表示 class 为 dot 的元素里面的所有 li，数一数 <ul> 里一共有几个 <li> 标签。', style: { fontSize: 17, fontWeight: 500, color: '#1F3A5C', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p07-tip', name: '数数提示卡（初始隐藏）', x: 120, y: 858, width: 560, height: 72, visible: false },
  );

  // 右侧 3×2 地鼠场地
  const boardBg = shape('roundRect', { id: 'p07-board-bg', name: '地鼠场地底板', x: 700, y: 268, width: 1120, height: 600, radius: 32, fill: { type: 'linear', color: '#E9F3FF', color2: '#D3E6FC', angle: 160, opacity: 1 }, stroke: { color: '#B7D3F2', width: 2 }, shadow: cardShadow });
  const boardStatus = t({ id: 'p07-board-status', name: '场地动态计数', x: 900, y: 284, width: 720, height: 44, text: '已敲击 {{js30_whack_hits}} / 5 只 · 达标即通关', style: { fontSize: 27, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' } });
  const boardDeco = icon({ id: 'p07-board-deco', name: '场地装饰光标', x: 1704, y: 288, width: 72, height: 72, icon: 'cursor', color: '#8FB6E8', strokeWidth: 1.8, rotation: 12 });

  const molePositions = [
    { x: 880, y: 440 },
    { x: 1160, y: 440 },
    { x: 1440, y: 440 },
    { x: 880, y: 640 },
    { x: 1160, y: 640 },
    { x: 1440, y: 640 },
  ];
  const moleLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    moleLayer.push(
      shape('ellipse', {
        id: `p07-mound-${n}`,
        name: `地鼠洞 ${n}`,
        x: pos.x + 6,
        y: pos.y + 62,
        width: 188,
        height: 62,
        fill: { type: 'solid', color: '#6B7FA8' },
        stroke: { color: '#4C5E86', width: 2 },
      }),
    );
    const mole = btn({
      id: `p07-mole-${n}`,
      name: `地鼠 ${n}`,
      x: pos.x,
      y: pos.y,
      width: 200,
      height: 104,
      label: '地鼠',
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: { background: '#41638F', hoverBackground: '#4F76A8', textColor: '#F4F8FF', fontSize: 24, fontWeight: 700, radius: 40, borderColor: '#2F4B70', borderWidth: 3, paddingX: 16 },
    });
    moleButtons.push(mole);
    moleLayer.push(mole);
  });

  const winBanner = group(
    [
      shape('roundRect', { id: 'p07-win-bg', name: '通关横幅底板', x: 0, y: 0, width: 720, height: 124, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p07-win-icon', name: '通关横幅图标', x: 22, y: 30, width: 56, height: 56, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p07-win-title', name: '通关横幅标题', x: 96, y: 20, width: 600, height: 38, text: '通关成功！5 只地鼠全敲中', style: { fontSize: 26, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p07-win-body', name: '通关横幅正文', x: 96, y: 62, width: 604, height: 42, text: 'querySelectorAll(".dot li") 选中全部 5 个 li，length = 5。', style: { fontSize: 19, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p07-win', name: '通关成功横幅（初始隐藏）', x: 900, y: 470, width: 720, height: 124, visible: false },
  );
  const sparkEffect = effect({ id: 'p07-spark', name: '敲击星光特效', x: 700, y: 268, width: 1120, height: 600, kind: 'sparkles', colors: [C.sky, C.amber, '#F4F8FF'], count: 16, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false });
  const confettiEffect = effect({ id: 'p07-confetti', name: '通关彩带特效', x: 700, y: 268, width: 1120, height: 600, kind: 'confetti', colors: [C.sky, C.amber, C.pink, '#F4F8FF', C.emerald], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  moleButtons.forEach((mole) => {
    const shakeClip = animate(mole, 'shake', { trigger: 'manual' });
    interact(mole, 'click', [
      act.audio('js30-asset-click', false),
      act.branch(
        when('js30_whack_hits', 'lt', '5'),
        [
          act.addVar('js30_whack_hits', '1'),
          act.hide(mole.id, 'pop'),
          act.show('p07-spark', 'none'),
          act.branch(
            when('js30_whack_hits', 'gte', '5'),
            [act.show('p07-win', 'pop'), act.show('p07-confetti', 'none'), act.audio('js30-asset-success', false)],
            [],
          ),
        ],
        [act.play(mole.id, shakeClip.id)],
      ),
    ]);
  });

  const resetWhack = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_whack_hits', '0'),
    act.hide('p07-win', 'fade'),
    act.hide('p07-spark', 'none'),
    act.hide('p07-confetti', 'none'),
    act.hide('p07-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetWhack());
  interact(tipBtn, 'click', [act.audio('js30-asset-click', false), act.toggle('p07-tip', 'rise')]);

  const hint = t({ id: 'p07-hint', x: 1270, y: 908, width: 550, height: 34, text: '敲中 5 只就过关；点「重新开始」计数归零，地鼠全回洞。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p07', 'js30-quiz-event', '继续：快问快答', { prevX: 700, ctaWidth: 360 });
  const footer = pageFooter('p07-footer', 7, '打地鼠数数挑战');

  add(
    p, kicker, num, title, sub, cardBg, badgeText, htmlCode, ask, counter, stateText, consoleText, resetBtn, tipBtn, tipCard,
    boardBg, boardStatus, boardDeco, ...moleLayer, winBanner, sparkEffect, confettiEffect, prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('js30_whack_hits', '0'),
    act.hide('p07-win', 'none'),
    act.hide('p07-spark', 'none'),
    act.hide('p07-confetti', 'none'),
    act.hide('p07-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', resetWhack(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(cardBg, 'slideInLeft', 230, 600);
  enter(badgeText, 'fadeIn', 360);
  enter(htmlCode, 'riseIn', 400, 560);
  enter(ask, 'fadeIn', 480);
  enter(counter, 'zoomIn', 520);
  enter(stateText, 'fadeIn', 560);
  enter(consoleText, 'fadeIn', 590);
  enter(resetBtn, 'riseIn', 620);
  enter(tipBtn, 'riseIn', 650);
  enter(boardBg, 'zoomIn', 250, 620);
  enter(boardStatus, 'fadeIn', 420);
  enter(boardDeco, 'zoomIn', 460);
  moleButtons.forEach((mole, i) => enter(mole, 'pop', 480 + i * 40, 460));
  enter(prev, 'riseIn', 760);
  enter(cta, 'zoomIn', 800);
  enter(hint, 'fadeIn', 840);
  enter(footer, 'fadeIn', 880, 420);
  loop(boardDeco, 'sway', 300, 6400);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，来玩一关“打地鼠数数”。先看左侧 HTML：一个 class 为 dot 的 ul 里放着 5 个 li，分别是甲、乙、丙、丁、戊。问题来了：document.querySelectorAll(".dot li").length 会得到几？请一位同学先独立数一数：ul 里有 5 个 li，所以 querySelectorAll 会选中 5 个元素，length = 5。规则是：数出 li 个数，再敲地鼠。请学生上台点击地鼠，每敲一只，左侧“已敲击 x / 5 只”与场地顶部的计数同步加 1；敲满 5 只时会出现通关横幅并撒下彩带。还没想清楚可以点「看提示」；想重玩就点「重新开始」或按 R 键，计数清零、地鼠全部回洞。敲多了也没关系，再点地鼠只会摇晃提醒，不会扣分。',
    goal: '用“数一数、敲一敲”的方式巩固 querySelectorAll 的语义：按 CSS 选择器选出全部匹配元素，length 就是匹配数量。',
    points: [
      '选择器 ".dot li" 表示“class 为 dot 的元素内部的所有 li”。',
      'querySelectorAll 返回全部匹配元素组成的 NodeList，length 表示匹配数量。',
      '规则：结果等于几就敲几只地鼠；动态计数实时显示“已敲击 x / 5 只”。',
      '达到目标会触发通关横幅与彩带；点「重新开始」或按 R 可重玩。',
    ],
    question: '如果把选择器改成 ".dot"，结果会变成几？还能敲中 5 只吗？',
    answer: 'querySelectorAll(".dot") 只会选中 1 个元素——那个 class 为 dot 的 ul，length 是 1，所以只该敲 1 只地鼠；要选中 5 个 li，必须写下 ".dot li" 这样“父 + 子”的选择器。',
    operation: '点击 6 只地鼠中的任意一只进行敲击，左侧与场地顶部计数同步更新；点「看提示」查看数数提示；点「重新开始」或按 R 重置；按 F 切换全屏。',
    transition: '数清楚了，下一关是限时抢答：看选择器，抢答它会选中谁！',
  });
  return p;
}

// ---------------------------------------------------------------- 08 快问快答：选择器预测

function buildQuickQuizPage(): Page {
  const p = page(
    'js30-quiz-event',
    '快问快答：选择器预测',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'flip', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p08-kicker', '快问快答 · QUICK QUIZ');
  const num = pageNum('p08-num', 8);
  const title = pageTitle('p08-title', '快问快答：这个选择器会选中谁？');
  const sub = pageSub('p08-sub', '限时 30 秒，先独立作答再揭晓。点击选项即时判分；答错可以看解析再试一次。', 1600, 40);

  const mainQuiz = quiz({
    id: 'p08-quiz',
    name: '选择器预测快问快答',
    x: 120,
    y: 270,
    width: 1060,
    height: 600,
    prefix: '快问快答 · 第 1 题',
    question: '三个 div 的 class 依次是 "card"、"card active"、"card"。document.querySelector(".card.active") 会选中哪一个？',
    options: [
      { id: 'p08-opt-a', text: '第一个 div（class="card"）', correct: false },
      { id: 'p08-opt-b', text: '第二个 div（class="card active"）', correct: true },
      { id: 'p08-opt-c', text: '三个 div 全部选中', correct: false },
      { id: 'p08-opt-d', text: '返回 null，因为选择器写法有误', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'js30_quiz_event',
    explanation: 'querySelector 返回第一个匹配的元素；".card.active" 是复合选择器，要求同时具备 card 与 active 两个类，只有第二个 div 满足；三个都选需要 querySelectorAll。',
    correctText: '答对了！".card.active" 表示同时拥有两个 class。',
    wrongText: '再读一遍选择器：".card.active" 是“且”的关系，不是“或”。',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F4F7FE',
      optionHoverBg: '#E6EEFF',
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 22,
      questionSize: 28,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const countdown = timer({
    id: 'p08-timer',
    name: '快问快答 30 秒倒计时',
    x: 1240,
    y: 270,
    width: 540,
    height: 150,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！看解析后再作答',
    style: { color: C.indigo, bg: C.card, borderColor: C.rule, accent: C.sky, fontSize: 44, radius: 22 },
  });

  const tips = group(
    [
      shape('roundRect', { id: 'p08-tips-bg', name: '解题提示便签底板', x: 0, y: 0, width: 540, height: 226, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p08-tips-icon', name: '解题提示图标', x: 26, y: 22, width: 46, height: 46, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 13 }),
      t({ id: 'p08-tips-title', name: '解题提示标题', x: 86, y: 22, width: 400, height: 44, text: '解题三步走', style: { fontSize: 26, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p08-tips-body', name: '解题提示正文', x: 26, y: 82, width: 490, height: 130, text: '① querySelector 只返回第一个匹配元素；\n② ".card.active" 连写表示同时具备两个 class；\n③ 找不到任何匹配元素时返回 null。', style: { fontSize: 18, fontWeight: 400, color: '#5A4520', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'p08-tips', name: '解题提示便签', x: 1240, y: 438, width: 540, height: 226 },
  );

  const status = t({
    id: 'p08-status',
    x: 1240,
    y: 676,
    width: 540,
    height: 36,
    text: `作答记录：{{js30_quiz_event == "correct" ? "答对" : js30_quiz_event == "wrong" ? "答错" : "待作答"}} ｜ 点击选项查看反馈与解析`,
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });

  const resetBtn = ghostBtn({ id: 'p08-reset', name: '重置本页按钮', label: '重置本页', x: 1240, y: 724, width: 190, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('js30-asset-click', false), act.resetPage()]);
  withClickPop(resetBtn);

  const soundBtn = amberBtn({ id: 'p08-sound', name: '提示音按钮', label: '提示音', x: 1450, y: 724, width: 170, height: 54, icon: 'music', iconPosition: 'left', fontSize: 20 });
  const soundPress = pressClip(soundBtn, '快问快答提示音按压反馈');
  interact(soundBtn, 'click', [act.audio('js30-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio(), act.audio('js30-asset-success', false)]);
  interact(soundBtn, 'pressDown', [act.play('p08-sound', soundPress.id)]);
  interact(soundBtn, 'pressUp', [act.stop('p08-sound', soundPress.id, true)]);

  const hint = t({ id: 'p08-hint', x: 1240, y: 792, width: 540, height: 66, text: '点击计时器开始 30 秒抢答；答错可看解析再试一次；按 R 重置本页，按 F 切换全屏。', style: { fontSize: 18, color: C.muted, lineHeight: 1.55, wrap: true } });
  const navHint = t({ id: 'p08-nav-hint', x: 670, y: 912, width: 680, height: 34, text: '完成作答后继续学习：读与写 textContent、innerHTML 与 dataset。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p08', 'js30-ch-edit', '继续：修改内容');
  const footer = pageFooter('p08-footer', 8, '快问快答：选择器预测');

  add(p, kicker, num, title, sub, mainQuiz, countdown, tips, status, resetBtn, soundBtn, hint, prev, cta, navHint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(mainQuiz, 'slideInLeft', 230, 600);
  enter(countdown, 'riseIn', 300, 560);
  enter(tips, 'slideInRight', 380, 600);
  enter(status, 'fadeIn', 520);
  enter(resetBtn, 'riseIn', 560);
  enter(soundBtn, 'riseIn', 590);
  enter(hint, 'fadeIn', 630);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(navHint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是快问快答。先请学生点击右侧计时器，开始 30 秒倒计时；倒计时结束前独立作答。题目：三个 div 的 class 依次是 "card"、"card active"、"card"，document.querySelector(".card.active") 会选中哪一个？引导学生读解三步：第一步 querySelector 只返回第一个匹配元素；第二步 ".card.active" 连写表示“同时具备 card 与 active 两个类”，是且的关系；第三步只有第二个 div 同时满足，所以选 B。答对后可以点「提示音」听听答对反馈音；答错也没关系，看解析再试一次，系统记录首答。最后带一句追问：如果要选中全部三个 div，该换成哪个方法？——querySelectorAll(".card")。',
    goal: '通过限时抢答训练读选择器的能力：能区分普通选择器、复合选择器以及 querySelector 与 querySelectorAll 的差别，并养成先判空再操作的习惯。',
    points: [
      'querySelector 只返回第一个匹配元素，找不到时返回 null。',
      '".card.active" 是复合选择器，表示同时具备两个 class，而不是任意一个。',
      'querySelectorAll(".card") 才会返回全部匹配元素，length 为 3。',
      '答题时先想清楚“选几个、选哪个”，再动手写代码。',
    ],
    question: '如果想让三个 div 全部变成选中状态，选择器该怎么写？',
    answer: '把 querySelector 换成 querySelectorAll，选择器写成 ".card"，返回的 NodeList 包含全部三个 div；再遍历每个元素做操作。',
    operation: '点击右侧计时器开始 30 秒倒计时；在左侧选择题中选择答案即时判分，答错可看解析重试；点「重置本页」或按 R 重置；点「提示音」播放课堂铃声，双击播放答对反馈音；按 F 切换全屏。',
    transition: '选择器的题做完了，接下来进入第 3 章：选中之后，怎么读出内容和改掉内容？',
  });
  return p;
}

// ---------------------------------------------------------------- 09 第 03 章 修改内容（章节页）

function buildChapterEditPage(): Page {
  const p = page(
    'js30-ch-edit',
    '第三站 · 修改内容',
    { type: 'gradient', color: C.indigoDeep, color2: '#211F58', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p09-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.violet, opacity: 0.16 } });
  const deco = icon({ id: 'p09-deco', name: '章节装饰 · 编辑', x: 1300, y: 120, width: 320, height: 320, icon: 'edit', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p09-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.sky, strokeWidth: 1.8 });

  const kicker = t({ id: 'p09-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 03 · 修改内容', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p09-num', 9, C.onDarkMuted);
  const bigIndex = t({ id: 'p09-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '03', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p09-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '修改内容', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p09-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p09-sub', name: '章节副标题', x: 200, y: 510, width: 800, height: 54, text: '读写内容、属性与样式', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p09-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '找到元素只是第一步。这一站学会“读”：读出文字、属性与状态；再学会“写”：改文字、改属性、改样式，让页面随数据而变化。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p09-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p09-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'edit', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p09-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p09-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 分清 textContent 与 innerHTML 的边界；\n② 用 classList 与 style 切换外观；\n③ 完成记忆翻牌与操作顺序排序两个挑战。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p09-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsText = hotspot({ id: 'p09-hs-text', name: '热点 · textContent', x: 148, y: 752, width: 48, height: 48, label: 'textContent', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: 'textContent 读写纯文本，不解析标签；写入时会把标签当普通文字，是最安全的文本读写方式，写用户输入时优先使用它。' });
  const hsClass = hotspot({ id: 'p09-hs-class', name: '热点 · classList', x: 460, y: 752, width: 48, height: 48, label: 'classList', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: 'classList.add / remove / toggle 用来切换 CSS 类，比直接改 style 更易维护；行内 style 的优先级高于类选择器。' });
  const hsData = hotspot({ id: 'p09-hs-data', name: '热点 · dataset', x: 760, y: 752, width: 48, height: 48, label: 'dataset', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: 'dataset 读写 data-* 自定义属性：data-status 对应 dataset.status，data-user-id 对应 dataset.userId（连字符转驼峰）。' });

  const cta = btn({ id: 'p09-cta', name: '开始读写内容按钮', x: 120, y: 848, width: 430, height: 70, label: '开始：读写内容与属性', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-read-write')]);
  withClickPop(cta);
  const skip = btn({ id: 'p09-skip', name: '直通记忆翻牌按钮', x: 572, y: 854, width: 300, height: 58, label: '直通记忆翻牌', icon: 'layers', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-flips')]);
  withClickPop(skip);

  const hint = t({ id: 'p09-hint', x: 900, y: 866, width: 800, height: 34, text: '点击三个热点先看 textContent、classList、dataset 的要点，再选路线进入本关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p09-footer', 9, '第 03 章 · 修改内容', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsText, hsClass, hsData, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsText, 'pop', 620);
  enter(hsClass, 'pop', 670);
  enter(hsData, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 3 章“修改内容”。先看任务卡：分清 textContent 与 innerHTML、用 classList 与 style 切换外观、完成记忆翻牌与步骤排序。再点左下三个热点：“textContent”强调它只读写纯文本、不解析标签，写用户输入优先用它；“classList”说明切换类比写行内样式更好维护，但行内 style 优先级更高；“dataset”给出 data-status 对应 dataset.status 的映射规则，提醒连字符会转驼峰。可以问学生：为什么不能把用户的昵称直接拼进 innerHTML？——因为昵称里如果带有标签，浏览器会把它当 HTML 执行，可能被注入脚本（XSS）。最后让学生选择路线：进入读写内容与属性，或直通第 12 页记忆翻牌。',
    goal: '明确本关三条主线：文本读写（textContent / innerHTML）、样式切换（classList / style）与自定义数据（dataset），并建立安全意识。',
    points: [
      'textContent 只处理纯文本，最安全；innerHTML 会解析标签，需防 XSS。',
      'classList 的 add / remove / toggle / contains 用于切换状态类；行内 style 优先级最高。',
      'dataset 读写 data-* 属性，连字符命名会转成驼峰命名。',
      '本关路线：读写内容与属性 → 样式实验室 → 记忆翻牌 → 操作顺序排序。',
    ],
    question: '页面要显示用户输入的昵称，应该用 textContent 还是 innerHTML？为什么？',
    answer: '用 textContent。昵称是纯文本，textContent 会把 <script> 之类的字符当普通文字显示；用 innerHTML 会把它们当 HTML 解析，可能被注入脚本（XSS）。',
    operation: '点击三个热点查看要点提示；点击「开始：读写内容与属性」进入第 10 页，或点击「直通记忆翻牌」跳到第 12 页；按 F 切换全屏。',
    transition: '进入第 3 章第一页：先看看怎么把内容读出来、再写回去。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 读写内容与属性

function buildReadWritePage(): Page {
  const p = page(
    'js30-read-write',
    '读写内容与属性',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p10-kicker', '读写节点 · READ & WRITE');
  const num = pageNum('p10-num', 10);
  const title = pageTitle('p10-title', '读与写：textContent、innerHTML 与属性');
  const sub = pageSub('p10-sub', '同一段文字，既能“读”出来，也能“写”回去；三种写法各有适用场景，也各有安全边界。', 1600, 40);

  const code = codeBlock({
    id: 'p10-code',
    name: '读写内容与属性代码块',
    x: 120,
    y: 270,
    width: 840,
    height: 380,
    language: 'javascript',
    filename: 'read-write.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 7, 10, 11],
    code: [
      "const card = document.querySelector('.card');",
      '',
      '// 读：拿到纯文本（不含 HTML 标签）',
      'console.log(card.textContent);',
      '',
      '// 写：替换文字内容',
      "card.textContent = '已送达';",
      '',
      '// 改属性与自定义数据属性',
      "card.setAttribute('data-status', 'done');",
      'console.log(card.dataset.status); // done',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.5, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const tip = group(
    [
      shape('roundRect', { id: 'p10-tip-bg', name: '安全提醒底板', x: 0, y: 0, width: 840, height: 150, radius: 22, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'p10-tip-icon', name: '安全提醒图标', x: 22, y: 28, width: 46, height: 46, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FFE9C4' }, radius: 13 }),
      t({ id: 'p10-tip-title', name: '安全提醒标题', x: 84, y: 22, width: 700, height: 38, text: '安全提醒 · 小心 XSS', style: { fontSize: 24, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p10-tip-body', name: '安全提醒正文', x: 84, y: 62, width: 732, height: 78, text: 'innerHTML 会解析字符串里的标签；把用户输入直接拼进 innerHTML，可能被注入脚本。展示纯文本优先用 textContent，必须渲染 HTML 时先转义或做白名单净化。', style: { fontSize: 18, fontWeight: 400, color: '#6B4A10', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p10-tip', name: 'XSS 安全提醒卡', x: 120, y: 664, width: 840, height: 150 },
  );

  const contentTabs = tabs({
    id: 'p10-tabs',
    name: 'textContent / innerHTML / dataset 对比标签页',
    x: 1010,
    y: 270,
    width: 720,
    height: 290,
    activeIndex: 0,
    layout: 'top',
    items: [
      { id: 'p10-tab-1', label: 'textContent', title: 'textContent：纯文本读写', body: '读：返回元素内所有文本（不含 HTML 标签）；写：把字符串当纯文本，标签会显示成文字。最安全。', icon: 'text' },
      { id: 'p10-tab-2', label: 'innerHTML', title: 'innerHTML：读写 HTML 字符串', body: '读：返回内部 HTML 源码；写：浏览器解析标签并重建子节点。方便但有 XSS 风险，也会重建内部节点。', icon: 'blocks' },
      { id: 'p10-tab-3', label: 'dataset', title: 'dataset：自定义数据属性', body: '读写 data-* 属性：data-status 对应 dataset.status，data-user-id 对应 dataset.userId（连字符转驼峰）。', icon: 'database' },
    ],
    style: { accent: C.indigo, cardBg: C.card, cardBorder: C.rule, tabBg: '#EEF2FF', activeTabColor: C.indigo, tabColor: '#5A6684', titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 22, tabSize: 17 },
    shadow: cardShadow,
  });

  const rwBlank = fillBlank({
    id: 'p10-blank',
    name: '读写内容与属性填空题',
    x: 1010,
    y: 576,
    width: 720,
    height: 400,
    prefix: '填空 · 读写属性',
    question: '把 <div class="card"> 的纯文本改成「已送达」，应写 card.____ = "已送达"；读取 data-status 属性应写 card.____.status。',
    blanks: [
      { id: 'p10-blank-1', label: '第 1 空 · 读写纯文本的属性', placeholder: '如：textContent', answers: ['textContent', 'textcontent'], width: 170 },
      { id: 'p10-blank-2', label: '第 2 空 · 读取 data-* 属性的对象', placeholder: '如：dataset', answers: ['dataset'], width: 150 },
    ],
    explanation: 'textContent 直接读写纯文本，不会解析 HTML；dataset 读写 data-* 自定义属性，data-status 对应 dataset.status。',
    correctText: '两空全对！读写纯文本用 textContent，自定义属性用 dataset。',
    wrongText: '再想想：哪个属性只读写纯文本、不解析标签？哪个对象负责 data-* 属性？',
    variableName: 'js30_blank_content',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F4F7FE',
      inputBorder: '#C7D2E8',
      focusColor: C.skyDeep,
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 18,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const hint = t({ id: 'p10-hint', x: 120, y: 908, width: 840, height: 32, text: '小提示：读纯文本用 textContent，读 HTML 源码用 innerHTML，读 data-* 属性用 dataset；按 R 可重置本页填空。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p10', 'js30-style-lab', '继续：样式实验室', { y: 840 });
  const footer = pageFooter('p10-footer', 10, '读写内容与属性');

  add(p, kicker, num, title, sub, code, tip, contentTabs, rwBlank, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(tip, 'riseIn', 380, 600);
  enter(contentTabs, 'slideInRight', 300, 600);
  enter(rwBlank, 'riseIn', 450, 600);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 790);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先读左侧代码：card.textContent 读出来的是纯文本；给 textContent 赋值，就是替换里面的文字；setAttribute("data-status", "done") 设了一个自定义属性，随后用 card.dataset.status 读出 done。接着切换右侧三个标签页对比：textContent 读写纯文本、最安全；innerHTML 读写 HTML 字符串，会解析标签也会重建内部节点；dataset 专门管 data-* 属性。重点讲左下角的安全提醒：如果用户输入被直接拼进 innerHTML，可能被注入 <script> 或带事件的标签，形成 XSS；展示纯文本优先用 textContent，必须渲染 HTML 时必须转义或做白名单净化。最后完成右侧填空：第一空 textContent，第二空 dataset。',
    goal: '能根据需求选择正确的读写方式：纯文本用 textContent、HTML 用 innerHTML（并知风险）、自定义属性用 dataset，能独立完成读写属性填空。',
    points: [
      'textContent 只读写文本，不解析标签，是最安全的文本读写方式。',
      'innerHTML 会解析 HTML 字符串并重建子节点，直接拼接用户输入有 XSS 风险。',
      'setAttribute / getAttribute 读写任意属性；dataset 专门读写 data-* 属性。',
      'data-user-id 对应 dataset.userId：连字符命名会自动转成驼峰命名。',
    ],
    question: '想把按钮的文字从「提交」改成「已提交」，同时给它一个 data-state="done" 标记，代码怎么写？',
    answer: 'btn.textContent = "已提交"; btn.dataset.state = "done";（等价于 btn.setAttribute("data-state", "done")）。这两句既改了显示文字，也记录了状态，方便后续 CSS 或脚本判断。',
    operation: '切换右侧三个标签页对比三种读写方式；在右侧填空题的两个输入框填写答案并提交；按 R 重置本页填写作答，按 F 切换全屏。',
    transition: '文字能读能写了，样式怎么改？下一页走进样式实验室，拖一拖滑块看看效果。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 样式实验室

function buildStyleLabPage(): Page {
  const p = page(
    'js30-style-lab',
    '样式实验室',
    { type: 'gradient', color: C.paper, color2: '#E8F1FF', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p11-kicker', '样式控制 · STYLE LAB');
  const num = pageNum('p11-num', 11);
  const title = pageTitle('p11-title', '样式实验室：用 classList 与 style 改变外观');
  const sub = pageSub('p11-sub', '操作样式有两条路：用 classList 切换预定义的类（推荐），或用 style 直接改行内样式。拖动右侧滑块，观察动态文本的变化。', 1600, 40);

  const code = codeBlock({
    id: 'p11-code',
    name: 'classList 与 style 代码块',
    x: 120,
    y: 270,
    width: 840,
    height: 390,
    language: 'javascript',
    filename: 'style-lab.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5, 8, 9],
    code: [
      "const bar = document.querySelector('.bar');",
      '',
      '// 推荐：用 classList 增删类，样式交给 CSS',
      "bar.classList.add('is-loading');",
      "bar.classList.toggle('is-done');",
      '',
      '// 临时调整：直接修改行内样式',
      "bar.style.width = '60%';",
      "bar.style.opacity = '0.8';",
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 17, lineHeight: 1.6, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const tip = group(
    [
      shape('roundRect', { id: 'p11-tip-bg', name: '两条路怎么选底板', x: 0, y: 0, width: 840, height: 150, radius: 22, fill: { type: 'solid', color: '#EEF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p11-tip-icon', name: '两条路怎么选图标', x: 22, y: 28, width: 46, height: 46, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#DCEFFF' }, radius: 13 }),
      t({ id: 'p11-tip-title', name: '两条路怎么选标题', x: 84, y: 22, width: 700, height: 38, text: '两条路怎么选？', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p11-tip-body', name: '两条路怎么选正文', x: 84, y: 62, width: 732, height: 78, text: 'classList 把样式写在 CSS 里，可复用、好维护，适合状态切换；style 适合少量动态数值（宽度、透明度、位置），但行内样式优先级最高，容易覆盖类样式。', style: { fontSize: 18, fontWeight: 400, color: '#274569', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p11-tip', name: '两条路怎么选提示卡', x: 120, y: 674, width: 840, height: 150 },
  );

  const alphaSlider = slider({
    id: 'p11-slider',
    name: '模拟透明度滑块',
    x: 1000,
    y: 270,
    width: 700,
    height: 120,
    label: '模拟透明度 opacity（拖动试试）',
    min: 0,
    max: 100,
    step: 5,
    value: 80,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'js30_style_alpha',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.violet,
    thumbColor: C.sky,
    textColor: C.indigo,
    fontSize: 21,
  });

  const preview = t({
    id: 'p11-preview',
    name: '样式实时预览动态文本',
    x: 1000,
    y: 406,
    width: 700,
    height: 66,
    text: `实时预览：bar.style.opacity = "{{js30_style_alpha / 100}}" ｜ 状态类：{{js30_style_alpha >= 50 ? "is-visible" : "is-hidden"}}`,
    background: { type: 'solid', color: '#EEF3FF' },
    radius: 16,
    padding: 12,
    style: { fontSize: 21, fontWeight: 700, color: C.indigo, valign: 'middle' },
  });

  const flipClass = flip({
    id: 'p11-flip-class',
    name: '翻转卡片 · classList 方法',
    x: 1000,
    y: 490,
    width: 340,
    height: 236,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'classList 的四个常用方法', body: 'add / remove / toggle / contains 各做什么？点开看看。', background: C.indigo, color: C.onDark, accent: C.sky },
    back: { title: 'add · remove · toggle · contains', body: 'add(类名) 添加；remove(类名) 删除；toggle(类名) 有则删、无则加；contains(类名) 判断是否存在，返回布尔值。', background: C.card, color: C.ink, accent: C.skyDeep },
  });
  const flipPriority = flip({
    id: 'p11-flip-priority',
    name: '翻转卡片 · style 与 classList 优先级',
    x: 1360,
    y: 490,
    width: 340,
    height: 236,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'style 与 classList 谁优先？', body: '同时写了类样式和行内样式，浏览器听谁的？', background: C.sky, color: '#0B1230', accent: C.indigo },
    back: { title: '行内 style 优先级更高', body: '行内样式优先于类选择器（除非类里用了 !important）；能用类就别写行内，便于统一维护与切换主题。', background: C.indigoSoft, color: C.onDark, accent: C.amber },
  });

  const hint = t({ id: 'p11-hint', x: 1000, y: 742, width: 700, height: 48, text: '拖动上方滑块，动态文本里的 opacity 与状态类会跟着变化；点击两张卡片查看 classList 方法与优先级。', style: { fontSize: 18, color: C.muted, lineHeight: 1.55, wrap: true } });
  const navHint = t({ id: 'p11-nav-hint', x: 680, y: 912, width: 700, height: 34, text: '试试把滑块拖到 50 以下，观察状态类从 is-visible 变成 is-hidden。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p11', 'js30-flips', '继续：记忆翻牌');
  const footer = pageFooter('p11-footer', 11, '样式实验室');

  add(p, kicker, num, title, sub, code, tip, alphaSlider, preview, flipClass, flipPriority, hint, prev, cta, navHint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(tip, 'riseIn', 380, 600);
  enter(alphaSlider, 'slideInRight', 300, 600);
  enter(preview, 'fadeIn', 460);
  enter(flipClass, 'card-flip', 520, 700);
  enter(flipPriority, 'card-flip', 580, 700);
  enter(hint, 'fadeIn', 660);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(navHint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);
  animate(flipClass, 'hoverLift');
  animate(flipPriority, 'hoverLift');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '右边是一个“样式实验室”：拖动滑块，上面的动态文本会立刻显示 bar.style.opacity 的值，并告诉你现在该用 is-visible 还是 is-hidden 这个状态类。可以请学生把滑块拖到 50 以下，观察状态类从 is-visible 切换成 is-hidden，体会“数值驱动状态”的思路。再读左侧代码：classList.add、classList.toggle 是推荐的写法，样式细节交给 CSS 管理；bar.style.width 与 bar.style.opacity 是直接写行内样式，适合少量动态数值。翻两张卡片：classList 的四个常用方法是 add、remove、toggle、contains；行内 style 的优先级高于类选择器，所以能用类就别写行内，便于统一维护与切换主题。',
    goal: '理解 classList 与 style 各自适合的场景与优先级关系，能用动态文本把“数值 → 状态类”的对应关系讲清楚。',
    points: [
      'classList.add / remove / toggle / contains 用于切换 CSS 类，可复用、好维护。',
      'style 直接写行内样式，适合少量动态数值，但优先级高于类选择器。',
      '行内 style 的优先级高于类选择器（除非类中使用 !important）。',
      '拖动滑块：opacity 与状态类实时联动，这就是“数据驱动界面”的雏形。',
    ],
    question: '为什么推荐用 classList.toggle("active")，而不是直接 el.style.background = "red"？',
    answer: '用类切换时，颜色、圆角、过渡等样式都集中在 CSS 里，改样式不用改脚本，还能复用于多个元素并支持主题切换；直接写行内样式会把外观写死在 JS 里，还难以覆盖与清理。',
    operation: '拖动“模拟透明度”滑块，观察动态文本里的 opacity 与状态类变化；点击两张翻转卡片查看 classList 方法与优先级说明；按 F 切换全屏。',
    transition: '样式会改了，接下来翻牌记牢这些属性和方法——第 12 页记忆翻牌挑战开始。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 记忆翻牌（小游戏）

function buildFlipCardsPage(): Page {
  const p = page(
    'js30-flips',
    '记忆翻牌：属性速记',
    { type: 'gradient', color: '#F5F7FE', color2: '#E8EDFB', angle: 160 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('p12-kicker', '玩法闯关 · MEMORY FLIP');
  const num = pageNum('p12-num', 12);
  const title = pageTitle('p12-title', '记忆翻牌：6 张卡，记牢 DOM 的常用属性与方法');
  const sub = pageSub('p12-sub', '先读卡面提示，在脑中想起答案，再点击翻牌核对背面；6 张全部翻开即可解锁「属性速记」通关横幅。', 1600, 40);

  const cardSpecs = [
    {
      frontTitle: 'textContent',
      frontBody: '读 / 写纯文本，不解析 HTML 标签。',
      backTitle: 'textContent · 最安全',
      backBody: '读：返回元素内全部文本；写：字符串里的标签会被当成普通文字显示，不会执行。',
      front: { background: C.indigo, color: C.onDark, accent: C.sky },
      back: { background: C.card, color: C.ink, accent: C.skyDeep },
    },
    {
      frontTitle: 'innerHTML',
      frontBody: '读 / 写 HTML 字符串，会解析标签。',
      backTitle: 'innerHTML · 要防 XSS',
      backBody: '写入时会解析字符串里的 HTML；不要直接拼接用户输入，否则可能被注入恶意脚本。',
      front: { background: C.sky, color: '#0B1230', accent: C.indigo },
      back: { background: C.card, color: C.ink, accent: C.amberDeep },
    },
    {
      frontTitle: 'classList.toggle()',
      frontBody: '有则删、无则加，常用于开关状态。',
      backTitle: 'toggle(类名)',
      backBody: '等价于“有则 remove、无则 add”，并返回布尔值表示最终是否包含该类。',
      front: { background: C.violet, color: C.onDark, accent: C.amber },
      back: { background: C.card, color: C.ink, accent: C.violet },
    },
    {
      frontTitle: 'querySelectorAll()',
      frontBody: '返回全部匹配元素的静态 NodeList。',
      backTitle: '静态 NodeList',
      backBody: '不会随后续 DOM 变化自动更新；可以用 forEach 遍历，但没有 map / filter。',
      front: { background: C.indigoSoft, color: C.onDark, accent: C.sky },
      back: { background: C.card, color: C.ink, accent: C.skyDeep },
    },
    {
      frontTitle: 'dataset',
      frontBody: '读写 data-* 自定义数据属性。',
      backTitle: 'data-status → dataset.status',
      backBody: 'data- 后面的连字符命名会转成驼峰：data-user-id 对应 dataset.userId。',
      front: { background: C.skyDeep, color: C.onDark, accent: C.skyLight },
      back: { background: C.card, color: C.ink, accent: C.amberDeep },
    },
    {
      frontTitle: 'addEventListener()',
      frontBody: '为目标元素绑定事件处理函数。',
      backTitle: '绑定，而不是覆盖',
      backBody: '同一事件可以绑定多个监听器；onclick 赋值会覆盖之前绑定的处理函数。',
      front: { background: '#312E81', color: C.onDark, accent: C.amber },
      back: { background: C.card, color: C.ink, accent: C.emeraldDeep },
    },
  ] as const;

  const flipCards = cardSpecs.map((spec, i) =>
    flip({
      id: `p12-flip-${i + 1}`,
      name: `记忆翻牌 ${i + 1} · ${spec.frontTitle}`,
      x: 150 + (i % 3) * 530,
      y: i < 3 ? 274 : 548,
      width: 460,
      height: 250,
      radius: 24,
      titleSize: 27,
      bodySize: 18,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, ...spec.front },
      back: { title: spec.backTitle, body: spec.backBody, ...spec.back },
    }),
  );

  const status = t({
    id: 'p12-status',
    x: 120,
    y: 812,
    width: 560,
    height: 36,
    text: '已翻开 {{js30_flip_count}} / 6 张 · 每张卡片只计一次',
    style: { fontSize: 21, fontWeight: 600, color: C.indigo, valign: 'middle' },
  });

  const winBanner = group(
    [
      shape('roundRect', { id: 'p12-win-bg', name: '翻牌通关横幅底板', x: 0, y: 0, width: 900, height: 120, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p12-win-icon', name: '翻牌通关横幅图标', x: 26, y: 28, width: 60, height: 60, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p12-win-title', name: '翻牌通关横幅标题', x: 104, y: 20, width: 760, height: 40, text: '6 张全部翻开，属性速记通关！', style: { fontSize: 28, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p12-win-body', name: '翻牌通关横幅正文', x: 104, y: 64, width: 770, height: 40, text: '你已记住 DOM 的核心属性与方法，继续下一关用它们排序。', style: { fontSize: 20, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p12-win', name: '翻牌通关横幅（初始隐藏）', x: 470, y: 366, width: 900, height: 120, visible: false },
  );
  const confettiEffect = effect({ id: 'p12-confetti', name: '翻牌通关彩带特效', x: 120, y: 260, width: 1680, height: 620, kind: 'confetti', colors: [C.sky, C.amber, C.violetLight, '#FFFFFF', C.emerald], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  flipCards.forEach((card, i) => {
    const n = i + 1;
    const flag = `js30_flip_${n}`;
    interact(card, 'click', [
      act.audio('js30-asset-click', false),
      act.branch(
        when(flag, 'eq', '0'),
        [
          act.setVar(flag, '1'),
          act.addVar('js30_flip_count', '1'),
          act.branch(
            when('js30_flip_count', 'gte', '6'),
            [act.show('p12-win', 'pop'), act.show('p12-confetti', 'none'), act.audio('js30-asset-success', false)],
            [],
          ),
        ],
        [],
      ),
    ]);
  });

  const resetFlips = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_flip_count', '0'),
    act.setVar('js30_flip_1', '0'),
    act.setVar('js30_flip_2', '0'),
    act.setVar('js30_flip_3', '0'),
    act.setVar('js30_flip_4', '0'),
    act.setVar('js30_flip_5', '0'),
    act.setVar('js30_flip_6', '0'),
    act.hide('p12-win', 'fade'),
    act.hide('p12-confetti', 'none'),
    act.resetPage(),
  ];
  const resetBtn = amberBtn({ id: 'p12-reset', name: '重新翻牌按钮', label: '重新翻牌', x: 120, y: 860, width: 200, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', resetFlips());
  withClickPop(resetBtn);

  const { prev, cta } = navRow('p12', 'js30-sort-event', '继续：操作顺序排序', { y: 860, prevX: 336, ctaWidth: 400 });
  const hint = t({ id: 'p12-hint', x: 930, y: 872, width: 720, height: 34, text: '每张卡片只计一次；全部翻开自动出现通关横幅，点「重新翻牌」或按 R 可重来。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const footer = pageFooter('p12-footer', 12, '记忆翻牌：属性速记');

  add(p, kicker, num, title, sub, ...flipCards, status, resetBtn, winBanner, confettiEffect, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('js30_flip_count', '0'),
    act.setVar('js30_flip_1', '0'),
    act.setVar('js30_flip_2', '0'),
    act.setVar('js30_flip_3', '0'),
    act.setVar('js30_flip_4', '0'),
    act.setVar('js30_flip_5', '0'),
    act.setVar('js30_flip_6', '0'),
    act.hide('p12-win', 'none'),
    act.hide('p12-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetFlips(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  flipCards.forEach((card, i) => enter(card, 'card-flip', 240 + i * 60, 640));
  enter(status, 'fadeIn', 620);
  enter(resetBtn, 'riseIn', 660);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 790);
  enter(footer, 'fadeIn', 860, 420);
  flipCards.forEach((card) => animate(card, 'hoverLift'));

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是记忆翻牌。六张卡片分别对应六个高频知识点：textContent、innerHTML、classList.toggle、querySelectorAll、dataset、addEventListener。先请学生不要急着点，而是读正面的提示语，在脑子里先回答背面是什么；想好了再点击翻面核对。每翻一张，下方“已翻开 x / 6 张”就会加 1，每张只计一次；六张全部翻开会出现通关横幅并撒彩带。可以请学生接力：每人负责一张卡片，翻面后用自己的话讲出它的要点，例如 innerHTML 会解析标签、要防 XSS；dataset 会把连字符转成驼峰；addEventListener 可以绑定多个监听器，而 onclick 会覆盖。想重玩就点「重新翻牌」或按 R。',
    goal: '通过翻牌自测的方式，记住 6 个高频 DOM 属性 / 方法的核心语义与易错点，为后面的排序与综合应用做准备。',
    points: [
      'textContent 只读写纯文本；innerHTML 会解析 HTML，注意 XSS。',
      'classList.toggle 用来开关状态类，返回布尔值；querySelectorAll 返回静态 NodeList。',
      'dataset 读写 data-* 属性，连字符命名转成驼峰；addEventListener 是“绑定”而不是“覆盖”。',
      '每张卡片只计一次，全部翻开触发通关横幅与彩带，按 R 可重来。',
    ],
    question: '为什么说 addEventListener 比 onclick 更适合复杂页面？',
    answer: 'onclick 赋值只能保留一个处理函数，后写会覆盖前面的；addEventListener 可以给同一个元素、同一个事件绑定多个监听器，还能用 removeEventListener 精确解绑，互不干扰。',
    operation: '点击 6 张卡片翻面核对答案，下方计数自动更新；6 张全开后出现通关横幅；点「重新翻牌」或按 R 可重置翻牌与计数；按 F 切换全屏。',
    transition: '属性记住了，下一页换个玩法：把绑定点击事件的步骤拖成正确顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 操作顺序排序挑战

function buildSortEventPage(): Page {
  const p = page(
    'js30-sort-event',
    '操作顺序排序挑战',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'push', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p13-kicker', '实战挑战 · ORDER THE STEPS');
  const num = pageNum('p13-num', 13);
  const title = pageTitle('p13-title', '操作顺序：给按钮绑定点击事件的正确步骤');
  const sub = pageSub('p13-sub', '把打乱的步骤拖回正确顺序：先选元素、再写函数、然后绑定、最后测试。排序正确会即时结算并记录成绩。', 1600, 40);

  const sortNode = sortable({
    id: 'p13-sort',
    name: '绑定点击事件步骤排序',
    x: 120,
    y: 270,
    width: 860,
    height: 520,
    prompt: '排序：把给按钮绑定点击事件的步骤按正确顺序排好',
    items: [
      { id: 'p13-sort-1', text: "const btn = document.querySelector('#save');" },
      { id: 'p13-sort-2', text: 'function handleClick(event) { /* 处理点击 */ }' },
      { id: 'p13-sort-3', text: "btn.addEventListener('click', handleClick);" },
      { id: 'p13-sort-4', text: '// 点击按钮，在控制台确认回调已触发' },
    ],
    correctOrder: ['p13-sort-1', 'p13-sort-2', 'p13-sort-3', 'p13-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'js30_sort_flow',
    explanation: '先找到要操作的元素，再定义处理函数，然后调用 addEventListener 绑定，最后点击按钮测试。',
    correctText: '顺序正确！选中元素 → 定义处理函数 → addEventListener 绑定 → 点击测试。',
    wrongText: '顺序还不对：绑定之前要先选到元素、写好函数，测试放在最后。',
    style: {
      promptColor: C.indigo,
      itemBg: C.card,
      itemBorder: '#C7D2E8',
      itemTextColor: '#26304A',
      activeBg: '#EEF3FF',
      activeBorder: C.sky,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      accent: C.violet,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const code = codeBlock({
    id: 'p13-code',
    name: '正确写法参考代码块',
    x: 1020,
    y: 270,
    width: 720,
    height: 290,
    language: 'javascript',
    filename: 'bind-click.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 7],
    code: [
      "const btn = document.querySelector('#save');",
      '',
      'function handleClick() {',
      "  console.log('已点击', btn.textContent);",
      '}',
      '',
      "btn.addEventListener('click', handleClick);",
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.55, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const flipArrow = flip({
    id: 'p13-flip-arrow',
    name: '翻转卡片 · 箭头函数回调',
    x: 1020,
    y: 576,
    width: 350,
    height: 246,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '箭头函数能直接当回调吗？', body: 'addEventListener 的第二个参数可以写成箭头函数吗？', background: C.indigo, color: C.onDark, accent: C.sky },
    back: { title: '可以，但不要带括号调用', body: 'btn.addEventListener("click", () => { ... }); 注意别写成 onClick()——带括号会立即执行，而不是“登记”一个回调。', background: C.card, color: C.ink, accent: C.skyDeep },
  });
  const flipOnclick = flip({
    id: 'p13-flip-onclick',
    name: '翻转卡片 · onclick 与 addEventListener',
    x: 1390,
    y: 576,
    width: 350,
    height: 246,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '为什么不要写 btn.onclick = f？', body: '赋值给 onclick 也能绑定事件，为什么教程更推荐 addEventListener？', background: C.sky, color: '#0B1230', accent: C.indigo },
    back: { title: 'onclick 只能绑一个，事件监听可以叠加', body: 'onclick 赋值会覆盖之前的处理函数，且只能绑定一个；addEventListener 可以叠加多个监听器，还支持 removeEventListener。', background: C.indigoSoft, color: C.onDark, accent: C.amber },
  });

  const hint = t({ id: 'p13-hint', x: 680, y: 912, width: 720, height: 34, text: '拖动左侧条目排好顺序后会自动结算；点两张卡片看看箭头函数与 onclick 的注意点，按 R 可重置排序。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p13', 'js30-ch-events', '继续：事件入门');
  const footer = pageFooter('p13-footer', 13, '操作顺序排序挑战');

  add(p, kicker, num, title, sub, sortNode, code, flipArrow, flipOnclick, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(sortNode, 'slideInLeft', 230, 600);
  enter(code, 'slideInRight', 300, 600);
  enter(flipArrow, 'card-flip', 470, 700);
  enter(flipOnclick, 'card-flip', 540, 700);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);
  animate(flipArrow, 'hoverLift');
  animate(flipOnclick, 'hoverLift');

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是排序挑战：给保存按钮绑定点击事件的四个步骤被打乱了，请学生拖成正确顺序。正确顺序是：先用 querySelector 选中按钮 → 定义 handleClick 处理函数 → 调用 addEventListener 把函数登记到 click 事件上 → 最后点击按钮在控制台确认回调已经触发。拖完后系统会自动结算，对错都会给出提示。再读右侧参考代码，强调两个细节：第一，addEventListener 的第二个参数只写函数名 handleClick，不要加括号，加了括号会立即执行；第二，箭头函数也能直接当回调，但同样不能写成调用形式。翻两张卡片巩固易错点：onclick 赋值会覆盖之前的处理函数，addEventListener 则可以叠加多个监听器。',
    goal: '能按“选元素 → 写函数 → 绑定监听 → 点击测试”的顺序写出绑定事件的代码，并避开回调加括号、onclick 覆盖两个常见坑。',
    points: [
      '正确顺序：querySelector 选元素 → 定义处理函数 → addEventListener 绑定 → 点击测试。',
      '回调只写函数名（handleClick），不要写成 handleClick()，否则会立即执行。',
      '箭头函数可以直接当回调：el.addEventListener("click", () => {...})。',
      'onclick 赋值只能绑一个且会覆盖；addEventListener 可叠加多个监听器。',
    ],
    question: '为什么写成 btn.addEventListener("click", handleClick()) 是错的？',
    answer: 'handleClick() 后面带了括号，表示立刻调用函数，addEventListener 收到的其实是函数的返回值（通常是 undefined）；正确写法是只写函数名 handleClick，交给浏览器在事件发生时再调用。',
    operation: '拖动左侧四个条目调整顺序，放对后自动结算；点击右侧两张翻转卡片查看箭头函数与 onclick 的注意点；按 R 重置排序，按 F 切换全屏。',
    transition: '会绑事件了，让我们正式进入第 4 章：事件监听到底是怎么工作的？',
  });
  return p;
}

// ---------------------------------------------------------------- 14 第 04 章 事件入门（章节页）

function buildChapterEventsPage(): Page {
  const p = page(
    'js30-ch-events',
    '第四站 · 事件入门',
    { type: 'gradient', color: C.indigoDeep, color2: '#1D2259', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p14-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.sky, opacity: 0.11 } });
  const deco = icon({ id: 'p14-deco', name: '章节装饰 · 光标', x: 1300, y: 120, width: 320, height: 320, icon: 'cursor', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p14-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });

  const kicker = t({ id: 'p14-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 04 · 事件入门', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p14-num', 14, C.onDarkMuted);
  const bigIndex = t({ id: 'p14-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '04', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p14-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '事件入门', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p14-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p14-sub', name: '章节副标题', x: 200, y: 510, width: 820, height: 54, text: '给页面装上一双会反应的耳朵', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p14-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '网页之所以“活”，是因为它会回应：点击、输入、按键、提交……这一站认识事件监听的三要素，亲手给按钮装上第一只“耳朵”。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p14-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p14-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'zap', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p14-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p14-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 说出 addEventListener 的三要素；\n② 用 click 与 keydown 让计数器动起来；\n③ 完成顺序连点与事件实验室两个挑战。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p14-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsType = hotspot({ id: 'p14-hs-type', name: '热点 · 事件类型', x: 148, y: 752, width: 48, height: 48, label: '事件类型', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: 'addEventListener 的第一个参数是事件类型字符串，如 "click"、"input"、"keydown"；注意不要写成 onclick 这种带 on 前缀的写法。' });
  const hsTarget = hotspot({ id: 'p14-hs-target', name: '热点 · 事件目标', x: 420, y: 752, width: 48, height: 48, label: '事件目标', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: '事件目标是用 querySelector 选中的元素，代表“谁在听”；也可以绑定在 document 或 window 上，监听全局的点击与按键。' });
  const hsHandler = hotspot({ id: 'p14-hs-handler', name: '热点 · 处理函数', x: 692, y: 752, width: 48, height: 48, label: '处理函数', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: '第二个参数是处理函数（回调）：事件发生时浏览器调用它，并传入一个 event 事件对象；绑定时只写函数名，不要加括号。' });

  const cta = btn({ id: 'p14-cta', name: '开始事件监听按钮', x: 120, y: 848, width: 430, height: 70, label: '开始：事件监听入门', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-listen')]);
  withClickPop(cta);
  const skip = btn({ id: 'p14-skip', name: '直通顺序连点按钮', x: 572, y: 854, width: 300, height: 58, label: '直通顺序连点', icon: 'target', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-sequence')]);
  withClickPop(skip);

  const hint = t({ id: 'p14-hint', x: 900, y: 866, width: 800, height: 34, text: '点击三个热点先认识事件三要素，再选路线进入本关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p14-footer', 14, '第 04 章 · 事件入门', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsType, hsTarget, hsHandler, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsType, 'pop', 620);
  enter(hsTarget, 'pop', 670);
  enter(hsHandler, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 4 章“事件入门”。先看任务卡：说出 addEventListener 的三要素、用 click 与 keydown 让计数器动起来、完成顺序连点与事件实验室。再点左下三个热点：第一个是“事件类型”，它是字符串，比如 "click"、"input"、"keydown"，注意不要写成 onclick 这种带 on 前缀的写法；第二个是“事件目标”，也就是 querySelector 选中的元素，代表“谁在听”，也可以是 document 或 window；第三个是“处理函数”，事件发生时浏览器会调用它，并传入一个 event 对象，绑定时只写函数名、不要加括号。可以请学生齐读口诀：目标、类型、函数，三样齐了事件才会响。最后选路线：进入事件监听入门，或直通第 16 页顺序连点。',
    goal: '记住事件监听的三要素：事件目标、事件类型与处理函数，并理解“绑定时不加括号”的原因。',
    points: [
      '事件类型是字符串（"click"、"input"、"keydown"），不带 on 前缀。',
      '事件目标是 querySelector 选出的元素，也可以是 document 或 window。',
      '处理函数是回调函数，事件发生时被调用并收到 event 对象，绑定时不加括号。',
      '本关路线：事件监听入门 → 顺序连点 → 事件实验室 → 第 5 章事件进阶。',
    ],
    question: '为什么 btn.addEventListener("click", handleClick()) 是错的？',
    answer: 'handleClick() 带括号表示立刻执行，addEventListener 收到的是函数的返回值；正确写法只写函数名 handleClick，让浏览器在点击发生时才调用它。',
    operation: '点击三个热点查看事件三要素提示；点击「开始：事件监听入门」进入第 15 页，或点击「直通顺序连点」跳到第 16 页；按 F 切换全屏。',
    transition: '三要素清楚了，进入第 4 章第一页：看一句 addEventListener 怎样让按钮“活”过来。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 事件监听入门

function buildListenPage(): Page {
  const p = page(
    'js30-listen',
    '事件监听入门',
    { type: 'gradient', color: C.paper, color2: '#E8F1FF', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p15-kicker', '事件监听 · LISTEN UP');
  const num = pageNum('p15-num', 15);
  const title = pageTitle('p15-title', 'addEventListener：给元素装上一双“耳朵”');
  const sub = pageSub('p15-sub', 'addEventListener(事件类型, 处理函数) 一句代码，就能在用户点击、输入或按键时执行我们写好的函数。', 1600, 40);

  const code = codeBlock({
    id: 'p15-code',
    name: '点赞按钮事件监听代码块',
    x: 120,
    y: 270,
    width: 840,
    height: 380,
    language: 'javascript',
    filename: 'like-button.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 6, 9],
    code: [
      "const btn = document.querySelector('#like');",
      'let count = 0;',
      '',
      'function onClick() {',
      '  count += 1;',
      "  btn.textContent = '已点赞 ' + count + ' 次';",
      '}',
      '',
      "btn.addEventListener('click', onClick);",
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.6, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const elementCard = group(
    [
      shape('roundRect', { id: 'p15-elem-bg', name: '三要素说明底板', x: 0, y: 0, width: 840, height: 170, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ id: 'p15-elem-icon', name: '三要素说明图标', x: 20, y: 22, width: 44, height: 44, icon: 'info', color: C.violet, strokeWidth: 2.1, background: { type: 'solid', color: '#EEF2FF' }, radius: 12 }),
      t({ id: 'p15-elem-title', name: '三要素说明标题', x: 78, y: 20, width: 720, height: 40, text: 'addEventListener 的三要素', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p15-elem-body', name: '三要素说明正文', x: 78, y: 62, width: 740, height: 98, text: '① 事件类型：字符串，如 "click"、"input"、"keydown"；\n② 事件目标：querySelector 选出的元素，也可以是 document 或 window；\n③ 处理函数：回调函数，事件发生时被调用并收到 event 对象，绑定时不加括号。', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p15-elem-card', name: 'addEventListener 三要素说明卡', x: 120, y: 664, width: 840, height: 170 },
  );

  const flowImg = img({
    id: 'p15-flow-img',
    name: '事件流三阶段示意图',
    x: 1020,
    y: 270,
    width: 700,
    height: 350,
    assetId: 'js30-asset-flow',
    fit: 'contain',
    radius: 24,
    alt: '事件流三阶段示意图：捕获阶段从 document 经 body 到 ul#todo-list 由外向内传递，目标阶段回到真正被点击的 button.del，冒泡阶段由内向外从 ul 经 body、document 到 window',
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });

  const hsCapture = hotspot({ id: 'p15-hs-capture', name: '热点 · 捕获阶段', x: 1040, y: 640, width: 48, height: 48, label: '捕获阶段', labelColor: C.indigo, labelPosition: 'right', color: C.violet, pulse: true, tipWidth: 340, tip: '捕获阶段：事件从 window / document 一路向下传到目标元素；addEventListener 默认不在捕获阶段触发，需要传第三个参数 true 或 { capture: true }。' });
  const hsTarget = hotspot({ id: 'p15-hs-target', name: '热点 · 目标阶段', x: 1300, y: 640, width: 48, height: 48, label: '目标阶段', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: '目标阶段：事件到达真正被触发的元素，event.target 就是它；紧接着执行绑定在它身上的监听器。' });
  const hsBubble = hotspot({ id: 'p15-hs-bubble', name: '热点 · 冒泡阶段', x: 1560, y: 640, width: 48, height: 48, label: '冒泡阶段', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: '冒泡阶段：事件从目标元素一层层向上冒泡到父元素、直到 document；事件委托正是利用这一阶段，在父元素上统一处理子元素的点击。' });

  const hint = t({ id: 'p15-hint', x: 1020, y: 720, width: 740, height: 40, text: '点击上方三个热点，查看事件流每个阶段发生了什么；左侧代码演示了最基础的 click 监听。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const navHint = t({ id: 'p15-nav-hint', x: 670, y: 912, width: 700, height: 34, text: '先读代码再看事件流图，理解“谁触发、经过谁、谁来处理”。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p15', 'js30-sequence', '继续：顺序连点');
  const footer = pageFooter('p15-footer', 15, '事件监听入门');

  add(p, kicker, num, title, sub, code, elementCard, flowImg, hsCapture, hsTarget, hsBubble, hint, prev, cta, navHint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(elementCard, 'riseIn', 380, 600);
  enter(flowImg, 'zoomIn', 300, 620);
  enter(hsCapture, 'pop', 500);
  enter(hsTarget, 'pop', 550);
  enter(hsBubble, 'pop', 600);
  enter(hint, 'fadeIn', 640);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(navHint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先读左侧代码：用 querySelector 选中点赞按钮，定义一个 count 变量；在 onClick 函数里让 count 加 1，并用 textContent 把按钮文字改成“已点赞 x 次”；最后一句 btn.addEventListener("click", onClick) 把函数登记到按钮的 click 事件上。请学生注意三处：第一，click 是字符串，不需要带 on；第二，第二个参数只写函数名 onClick，不加括号；第三，函数里改了 textContent，按钮上的文字就跟着变了。接着看右侧事件流图：点击发生时，事件先走捕获阶段（由外向内），到达目标元素进入目标阶段，再走冒泡阶段（由内向外）回到 document。点击三个热点可以分别查看三个阶段，强调 addEventListener 默认在冒泡阶段触发，为下一章的事件委托埋下伏笔。',
    goal: '读懂并会模仿最基础的 addEventListener 用法，能说出事件处理的三个关键动作（改数据、改文本、绑定监听），并对事件流三阶段建立直观印象。',
    points: [
      'addEventListener(事件类型, 处理函数) 需要事件类型字符串与处理函数两个参数。',
      '处理函数里可以改数据（count += 1）并更新视图（textContent），形成“事件 → 数据 → 视图”。',
      '事件流分三个阶段：捕获（由外向内）→ 目标 → 冒泡（由内向外）。',
      'addEventListener 默认在冒泡阶段触发；第三个参数传 true 时在捕获阶段触发。',
    ],
    question: '代码里不写 event 对象，回调函数仍然能被调用吗？如果写成 onClick(event) 会怎样？',
    answer: '能。浏览器调用回调时会把事件对象作为第一个参数传入，函数不接收也不影响执行；写成 onClick(event) 就能在函数里使用 event.target、event.preventDefault() 等信息与方法。',
    operation: '点击右侧事件流示意图下方的三个热点，分别查看捕获、目标、冒泡三个阶段；左侧代码可对照理解；按 F 切换全屏。',
    transition: '三要素看懂了，下一关用“顺序连点”把事件处理的四步按顺序点亮。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 顺序连点：事件流程（小游戏）

function buildSequencePage(): Page {
  const p = page(
    'js30-sequence',
    '顺序连点：事件流程',
    { type: 'gradient', color: '#F4F8FF', color2: '#E6EFFC', angle: 160 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('p16-kicker', '玩法闯关 · CLICK IN ORDER');
  const num = pageNum('p16-num', 16);
  const title = pageTitle('p16-title', '顺序连点：把事件处理的四步按顺序点亮');
  const sub = pageSub('p16-sub', '四个步骤被打乱了：请按“选元素 → 写函数 → 绑监听 → 触发回调”的正确顺序点击，点对点亮，点错会重置进度。', 1600, 40);

  const stepDefs = [
    { step: 1, id: 'p16-btn-1', badge: 'p16-badge-1', x: 120, y: 300, label: '选中按钮元素', icon: 'search', hint: 'querySelector("#save")' },
    { step: 2, id: 'p16-btn-2', badge: 'p16-badge-2', x: 560, y: 300, label: '写好处理函数', icon: 'edit', hint: 'function handleClick() {}' },
    { step: 3, id: 'p16-btn-3', badge: 'p16-badge-3', x: 120, y: 470, label: '绑定 click 监听', icon: 'link', hint: 'btn.addEventListener(...)' },
    { step: 4, id: 'p16-btn-4', badge: 'p16-badge-4', x: 560, y: 470, label: '用户点击触发', icon: 'cursor', hint: '浏览器调用 handleClick' },
  ];

  // 打乱展示顺序：第 2、4、1、3 步分别放在左上、右上、左下、右下
  const displayLayout: Record<number, { x: number; y: number }> = {
    2: { x: 120, y: 300 },
    4: { x: 560, y: 300 },
    1: { x: 120, y: 470 },
    3: { x: 560, y: 470 },
  };

  const stepButtons: ButtonNode[] = [];
  const stepBadges: SceneNode[] = [];
  stepDefs.forEach((def) => {
    const pos = displayLayout[def.step];
    const button = btn({
      id: def.id,
      name: `步骤按钮 · ${def.label}`,
      x: pos.x,
      y: pos.y,
      width: 400,
      height: 150,
      label: def.label,
      icon: def.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: { background: C.card, hoverBackground: '#EEF3FF', textColor: C.indigo, fontSize: 27, fontWeight: 700, radius: 24, borderColor: '#C7D2E8', borderWidth: 2, paddingX: 24 },
    });
    stepButtons.push(button);
    const badge = icon({
      id: def.badge,
      name: `点亮徽章 ${def.step}`,
      x: pos.x + 336,
      y: pos.y - 22,
      width: 60,
      height: 60,
      icon: 'check',
      color: '#FFFFFF',
      strokeWidth: 2.8,
      background: { type: 'solid', color: C.emeraldDeep },
      radius: 30,
      visible: false,
    });
    stepBadges.push(badge);
  });

  const resetSteps = (): Action[] => [
    act.setVar('js30_seq_step', '0'),
    act.hide('p16-badge-1', 'fade'),
    act.hide('p16-badge-2', 'fade'),
    act.hide('p16-badge-3', 'fade'),
    act.hide('p16-badge-4', 'fade'),
    act.hide('p16-win', 'fade'),
    act.hide('p16-confetti', 'none'),
    act.hide('p16-spark', 'none'),
    act.hide('p16-toast', 'fade'),
  ];

  const wrongActions = (): Action[] => [
    act.setVar('js30_seq_step', '0'),
    act.hide('p16-badge-1', 'fade'),
    act.hide('p16-badge-2', 'fade'),
    act.hide('p16-badge-3', 'fade'),
    act.hide('p16-badge-4', 'fade'),
    act.show('p16-toast', 'rise'),
    act.audio('js30-asset-alert', false),
    act.wait(1800),
    act.hide('p16-toast', 'fade'),
  ];

  stepDefs.forEach((def, index) => {
    const button = stepButtons[index];
    withClickPop(button, 300);
    interact(button, 'click', [
      act.audio('js30-asset-click', false),
      act.branch(
        when('js30_seq_step', 'gte', '4'),
        [],
        [
          act.branch(
            when('js30_seq_step', 'eq', String(def.step - 1)),
            [
              act.setVar('js30_seq_step', String(def.step)),
              act.show(def.badge, 'pop'),
              act.hide('p16-toast', 'fade'),
              act.branch(
                when('js30_seq_step', 'gte', '4'),
                [act.show('p16-win', 'pop'), act.show('p16-confetti', 'none'), act.show('p16-spark', 'none'), act.audio('js30-asset-success', false)],
                [],
              ),
            ],
            wrongActions(),
          ),
        ],
      ),
    ]);
  });

  const status = t({
    id: 'p16-status',
    name: '进度动态文本',
    x: 1020,
    y: 300,
    width: 780,
    height: 80,
    text: '已点亮 {{js30_seq_step}} / 4 步',
    background: { type: 'solid', color: '#EEF3FF' },
    radius: 18,
    padding: 12,
    style: { fontSize: 32, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });

  const rules = group(
    [
      shape('roundRect', { id: 'p16-rules-bg', name: '玩法规则底板', x: 0, y: 0, width: 780, height: 196, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ id: 'p16-rules-icon', name: '玩法规则图标', x: 22, y: 22, width: 44, height: 44, icon: 'info', color: C.violet, strokeWidth: 2.1, background: { type: 'solid', color: '#EEF2FF' }, radius: 12 }),
      t({ id: 'p16-rules-title', name: '玩法规则标题', x: 80, y: 20, width: 600, height: 40, text: '玩法规则', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p16-rules-body', name: '玩法规则正文', x: 24, y: 74, width: 736, height: 106, text: '① 按“选元素 → 写函数 → 绑监听 → 触发回调”的顺序点击；\n② 点对一步亮起一盏绿灯，进度加 1；\n③ 点错会清空进度并提示，从头再来。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'p16-rules', name: '玩法规则卡', x: 1020, y: 400, width: 780, height: 196 },
  );

  const instruction = t({ id: 'p16-instruction', x: 120, y: 636, width: 840, height: 36, text: '顺序正确才点亮：先想清楚每一步的先后，再点击对应卡片。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const resetBtn = amberBtn({ id: 'p16-reset', name: '重新开始按钮', label: '重新开始', x: 120, y: 690, width: 210, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('js30-asset-click', false), ...resetSteps()]);
  withClickPop(resetBtn);
  const tipBtn = ghostBtn({ id: 'p16-tip-btn', name: '看提示按钮', label: '看提示', x: 350, y: 690, width: 180, height: 56, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  interact(tipBtn, 'click', [act.audio('js30-asset-click', false), act.toggle('p16-tip', 'rise')]);
  withClickPop(tipBtn);

  const tipCard = group(
    [
      shape('roundRect', { id: 'p16-tip-bg', name: '顺序提示底板', x: 0, y: 0, width: 840, height: 96, radius: 18, fill: { type: 'solid', color: '#EEF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p16-tip-icon', name: '顺序提示图标', x: 18, y: 28, width: 40, height: 40, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.1 }),
      t({ id: 'p16-tip-text', name: '顺序提示文字', x: 68, y: 14, width: 760, height: 68, text: '正确顺序：先选中元素 → 再定义处理函数 → 然后调用 addEventListener 绑定 → 最后由用户点击触发回调。', style: { fontSize: 18, fontWeight: 500, color: '#1F3A5C', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p16-tip', name: '顺序提示卡（初始隐藏）', x: 120, y: 762, width: 840, height: 96, visible: false },
  );

  const winBanner = group(
    [
      shape('roundRect', { id: 'p16-win-bg', name: '顺序连点通关横幅底板', x: 0, y: 0, width: 780, height: 120, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p16-win-icon', name: '顺序连点通关横幅图标', x: 24, y: 28, width: 60, height: 60, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p16-win-title', name: '顺序连点通关横幅标题', x: 100, y: 20, width: 660, height: 40, text: '四步全部点亮，通关！', style: { fontSize: 28, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p16-win-body', name: '顺序连点通关横幅正文', x: 100, y: 64, width: 660, height: 40, text: '选元素 → 写函数 → 绑监听 → 触发回调，顺序记牢了。', style: { fontSize: 20, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p16-win', name: '顺序连点通关横幅（初始隐藏）', x: 1020, y: 610, width: 780, height: 120, visible: false },
  );
  const toast = group(
    [
      shape('roundRect', { id: 'p16-toast-bg', name: '点错提示底板', x: 0, y: 0, width: 780, height: 68, radius: 18, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'p16-toast-icon', name: '点错提示图标', x: 16, y: 16, width: 36, height: 36, icon: 'warning', color: C.amberDeep, strokeWidth: 2.1 }),
      t({ id: 'p16-toast-text', name: '点错提示文字', x: 62, y: 12, width: 700, height: 44, text: '顺序不对，进度已重置，请从第一步重新开始。', style: { fontSize: 20, fontWeight: 600, color: C.amberInk, valign: 'middle' } }),
    ],
    { id: 'p16-toast', name: '点错提示条（初始隐藏）', x: 1020, y: 744, width: 780, height: 68, visible: false },
  );
  const confettiEffect = effect({ id: 'p16-confetti', name: '顺序连点通关彩带', x: 100, y: 260, width: 1720, height: 600, kind: 'confetti', colors: [C.sky, C.amber, C.violetLight, C.emerald, '#FFFFFF'], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });
  const sparkEffect = effect({ id: 'p16-spark', name: '顺序连点通关星光', x: 100, y: 260, width: 1720, height: 600, kind: 'sparkles', colors: [C.sky, C.amber, '#FFFFFF'], count: 18, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false });

  const hint = t({ id: 'p16-hint', x: 680, y: 912, width: 700, height: 34, text: '按 R 可重置进度，按 F 切换全屏；通关后自动出现横幅并撒彩带。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const rightHint = t({ id: 'p16-right-hint', x: 1020, y: 826, width: 780, height: 40, text: '四个按钮被故意打乱：先想一想每一步在做什么，再点。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p16', 'js30-lab', '继续：事件实验室');
  const footer = pageFooter('p16-footer', 16, '顺序连点：事件流程');

  add(p, kicker, num, title, sub, ...stepButtons, ...stepBadges, status, rules, instruction, resetBtn, tipBtn, tipCard, winBanner, toast, confettiEffect, sparkEffect, prev, cta, hint, rightHint, footer);

  interact(p, 'pageEnter', [act.audio('js30-asset-click', false), ...resetSteps()]);
  interact(p, 'keyDown', [act.audio('js30-asset-click', false), ...resetSteps()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  stepButtons.forEach((button, i) => enter(button, 'zoomIn', 240 + i * 60, 560));
  stepBadges.forEach((badge, i) => enter(badge, 'fadeIn', 300 + i * 50));
  enter(status, 'fadeIn', 420);
  enter(rules, 'slideInRight', 340, 600);
  enter(instruction, 'fadeIn', 500);
  enter(resetBtn, 'riseIn', 540);
  enter(tipBtn, 'riseIn', 570);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是“顺序连点”。四个按钮被故意打乱了，分别写着：写好处理函数、用户点击触发、选中按钮元素、绑定 click 监听。正确的顺序应该是：先选中按钮元素（querySelector）→ 写好处理函数（function handleClick）→ 绑定 click 监听（addEventListener）→ 最后由用户点击触发回调。请学生按顺序点击，点对一步会出现绿灯、上方“已点亮 x / 4 步”加 1；点错会立刻重置进度并弹出提示，需要从头再来。如果卡住了，可以点「看提示」或按 R 重置。全部点对会出现通关横幅和彩带。完成后带学生回看左侧四个按钮上的小字提示，把它们和代码一一对应起来。',
    goal: '通过顺序点击强化“选元素 → 写函数 → 绑监听 → 触发回调”的完整流程，能分清“绑定监听”与“触发回调”的先后关系。',
    points: [
      '正确顺序：选中元素 → 定义处理函数 → addEventListener 绑定 → 用户操作触发回调。',
      '绑定监听只做一次；回调由浏览器在事件发生时调用。',
      '点错会重置进度，说明每一步都依赖前一步的结果，不能跳步。',
      '回调只写函数名，不加括号；带括号会立即执行。',
    ],
    question: '为什么“用户点击触发”一定排在“绑定 click 监听”之后？',
    answer: '只有先把处理函数登记到事件上，浏览器才知道点击时该调用谁；如果还没绑定就点击，按钮不会做任何事。绑定是“预约”，点击触发的回调才是“执行”。',
    operation: '按正确顺序点击四个步骤按钮，点对会点亮绿灯并累加进度；点错会提示并重置；点「重新开始」或按 R 重来；点「看提示」查看顺序；按 F 切换全屏。',
    transition: '流程顺序清楚了，下一页把 click、keydown、input 三种事件都放进实验室亲手试一试。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 事件实验室

function buildEventLabPage(): Page {
  const p = page(
    'js30-lab',
    '事件实验室',
    { type: 'gradient', color: C.paper, color2: '#EAF1FF', angle: 160 },
    { type: 'cube', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('p17-kicker', '动手实验 · EVENT LAB');
  const num = pageNum('p17-num', 17);
  const title = pageTitle('p17-title', '事件实验室：点一点、敲一敲，看计数如何变化');
  const sub = pageSub('p17-sub', '三个小实验分别演示 click、keydown 与 input 事件；每次触发都会立即改写页面上的动态文本。', 1600, 40);

  // 卡片底与图标标题
  const cardSpecs = [
    { x: 120, icon: 'cursor', color: C.violet, tint: '#EEF2FF', title: '实验一 · click 点击', desc: 'click 事件在鼠标按下并松开（完成点击）后触发。' },
    { x: 700, icon: 'keyboard', color: C.skyDeep, tint: '#E3F3FF', title: '实验二 · keydown 按键', desc: '按下键盘任意一个键都会触发 keydown；这里只响应 J 键。' },
    { x: 1280, icon: 'edit', color: C.amberDeep, tint: '#FFF0D2', title: '实验三 · input 输入', desc: 'input 在输入框内容每次变化时触发，适合实时校验与联想搜索。' },
  ] as const;

  const cardNodes: SceneNode[] = cardSpecs.flatMap((spec, i) => [
    shape('roundRect', { id: `p17-card-${i + 1}-bg`, name: `实验卡 ${i + 1} 底板`, x: spec.x, y: 280, width: 520, height: 480, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
    icon({ id: `p17-card-${i + 1}-icon`, name: `实验卡 ${i + 1} 图标`, x: spec.x + 30, y: 304, width: 48, height: 48, icon: spec.icon, color: spec.color, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 14 }),
    t({ id: `p17-card-${i + 1}-title`, name: `实验卡 ${i + 1} 标题`, x: spec.x + 92, y: 304, width: 400, height: 48, text: spec.title, style: { fontSize: 25, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
    t({ id: `p17-card-${i + 1}-desc`, name: `实验卡 ${i + 1} 说明`, x: spec.x + 30, y: 364, width: 460, height: 50, text: spec.desc, style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
  ]);

  // 实验一：click 按钮 + 动态计数
  const clickBtn = primaryBtn({ id: 'p17-click-btn', name: '点击计数按钮', label: '点我 +1', x: 170, y: 424, width: 420, height: 80, icon: 'plus', iconPosition: 'left', fontSize: 26 });
  interact(clickBtn, 'click', [act.audio('js30-asset-click', false), act.addVar('js30_click_count', '1')]);
  withClickPop(clickBtn);
  const clickCount = t({
    id: 'p17-click-count',
    name: '点击次数动态文本',
    x: 150,
    y: 530,
    width: 460,
    height: 60,
    text: '点击次数：{{js30_click_count}}',
    background: { type: 'solid', color: '#EEF3FF' },
    radius: 14,
    padding: 8,
    style: { fontSize: 28, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const clickTip = t({ id: 'p17-click-tip', x: 150, y: 608, width: 460, height: 90, text: '每点一次按钮，变量 js30_click_count 加 1，上面的文本随之刷新；这就是最简单的“事件 → 数据 → 视图”。', style: { fontSize: 17, color: C.muted, lineHeight: 1.55, wrap: true } });

  // 实验二：keydown 按键实验
  const keycap = group(
    [
      shape('roundRect', { id: 'p17-keycap-bg', name: '键帽底板', x: 0, y: 0, width: 130, height: 130, radius: 26, fill: { type: 'linear', color: '#3B3585', color2: '#2B2766', angle: 160, opacity: 1 }, stroke: { color: C.sky, width: 3 }, shadow: cardShadow }),
      t({ id: 'p17-keycap-text', name: '键帽文字 J', x: 0, y: 0, width: 130, height: 130, text: 'J', style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle' } }),
    ],
    { id: 'p17-keycap', name: 'J 键键帽', x: 895, y: 412, width: 130, height: 130 },
  );
  const keyPopClip = animate(keycap, 'pop', { trigger: 'manual' });
  const keyBtn = primaryBtn({ id: 'p17-key-btn', name: '模拟按下 J 键按钮', label: '模拟按下 J', x: 750, y: 556, width: 420, height: 64, icon: 'keyboard', iconPosition: 'left', fontSize: 23 });
  interact(keyBtn, 'click', [act.audio('js30-asset-click', false), act.addVar('js30_key_count', '1'), act.play('p17-keycap', keyPopClip.id)]);
  withClickPop(keyBtn);
  const keyCount = t({
    id: 'p17-key-count',
    name: '按键次数动态文本',
    x: 730,
    y: 630,
    width: 460,
    height: 54,
    text: '按键次数：{{js30_key_count}}',
    background: { type: 'solid', color: '#E7F5FF' },
    radius: 14,
    padding: 6,
    style: { fontSize: 26, fontWeight: 800, color: '#075985', align: 'center', valign: 'middle' },
  });
  const keyTip = t({ id: 'p17-key-tip', x: 730, y: 694, width: 460, height: 56, text: '在键盘上直接按 J 键，或点击上方按钮模拟 keydown 事件。', style: { fontSize: 17, color: C.muted, lineHeight: 1.55, wrap: true } });

  // 实验三：input 练习填空
  const inputBlank = fillBlank({
    id: 'js30-input-blank',
    name: '输入事件练习填空',
    x: 1306,
    y: 414,
    width: 468,
    height: 330,
    prefix: '练习 · 输入事件',
    question: '用户每输入一个字符都会触发 ____ 事件，适合做实时校验与联想搜索。',
    blanks: [
      { id: 'p17-input-blank-1', label: '第 1 空 · 输入事件名', placeholder: '如：input', answers: ['input', 'Input', 'INPUT'], width: 150 },
    ],
    explanation: 'input 事件在输入框内容每次变化时触发，适合做实时校验与联想搜索；change 事件则在失焦或确认时才触发。',
    correctText: '对！每输入一个字符，input 事件就会触发一次。',
    wrongText: '再想想：哪个事件在输入内容每次变化时就会触发？',
    variableName: 'js30_practice_input',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F4F7FE',
      inputBorder: '#C7D2E8',
      focusColor: C.skyDeep,
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 18,
      questionSize: 20,
      radius: 20,
    },
  });

  const summary = t({ id: 'p17-summary', x: 120, y: 786, width: 1680, height: 44, text: '事件三要素：事件类型（如 "click"）+ 事件目标（querySelector 选出的元素）+ 处理函数（回调，绑定时不加括号）', style: { fontSize: 23, fontWeight: 600, color: C.indigo, align: 'center', valign: 'middle' } });

  const resetBtn = ghostBtn({ id: 'p17-reset', name: '清零计数按钮', label: '清零计数', x: 1520, y: 900, width: 240, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('js30-asset-click', false), act.setVar('js30_click_count', '0'), act.setVar('js30_key_count', '0')]);
  withClickPop(resetBtn);

  const hint = t({ id: 'p17-hint', x: 670, y: 912, width: 760, height: 34, text: '按 J 键或点击按钮体验 keydown；把实验三的填空做完提交，看看 input 事件的说明。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p17', 'js30-ch-bubble', '继续：事件进阶');
  const footer = pageFooter('p17-footer', 17, '事件实验室');

  add(
    p, kicker, num, title, sub, ...cardNodes, clickBtn, clickCount, clickTip,
    keycap, keyBtn, keyCount, keyTip, inputBlank, summary, resetBtn, prev, cta, hint, footer,
  );

  interact(p, 'keyDown', [act.addVar('js30_key_count', '1'), act.play('p17-keycap', keyPopClip.id)], { key: 'j' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  cardNodes.forEach((node, i) => enter(node, 'riseIn', 220 + Math.floor(i / 4) * 80 + (i % 4) * 30, 560));
  enter(clickBtn, 'zoomIn', 380);
  enter(clickCount, 'fadeIn', 440);
  enter(clickTip, 'fadeIn', 480);
  enter(keycap, 'pop', 420);
  enter(keyBtn, 'zoomIn', 460);
  enter(keyCount, 'fadeIn', 520);
  enter(keyTip, 'fadeIn', 560);
  enter(inputBlank, 'riseIn', 520, 600);
  enter(summary, 'fadeIn', 620);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(hint, 'fadeIn', 800);
  enter(resetBtn, 'riseIn', 700);
  enter(footer, 'fadeIn', 860, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是事件实验室，三个卡片分别对应三种最常用的事件。实验一点击：请学生点「点我 +1」，观察“点击次数”的数值变化，再解释按钮的点击会触发 click 监听，回调里让变量加 1、文本随之刷新。实验二按键：请学生直接在键盘上按 J 键，或者点击「模拟按下 J」，键帽会弹一下、计数加 1；说明 keydown 在用户按下任意键时触发，可以用 event.key 判断是哪个键。实验三输入：读题并提交填空——用户每输入一个字符都会触发 input 事件，所以实时搜索联想、密码强度提示都用它；change 则在失焦或确认时才触发。最后带读底部总结：事件三要素是事件类型、事件目标与处理函数。',
    goal: '通过三个可操作的实验，把 click、keydown、input 三个事件的触发时机与“变量 → 文本”的联动过程体验清楚。',
    points: [
      'click：鼠标按下并松开（完成点击）后触发。',
      'keydown：按下键盘按键时触发，可用 event.key 判断键名。',
      'input：输入框内容每次变化时触发，适合实时校验与联想搜索；change 在失焦或确认时才触发。',
      '事件 → 数据（变量）→ 视图（动态文本）是最小闭环。',
    ],
    question: '为什么搜索框的“联想建议”一般监听 input 事件，而不是 change？',
    answer: 'input 在用户每输入一个字符时就会触发，可以立刻发起联想；change 要等到输入框失焦或按回车确认才触发，用户必须先点别处，体验就卡住了。',
    operation: '点击「点我 +1」观察点击次数增加；在键盘上按 J 键或点击「模拟按下 J」观察按键次数与键帽弹动；完成实验三的填空并提交；点「清零计数」把两个计数归零；按 F 切换全屏。',
    transition: '三种事件都摸过一遍了，下一章我们把镜头拉远：一次点击的事件对象与冒泡机制。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 第 05 章 事件进阶（章节页）

function buildChapterBubblePage(): Page {
  const p = page(
    'js30-ch-bubble',
    '第五站 · 事件进阶',
    { type: 'gradient', color: C.indigoDeep, color2: '#1A2159', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p18-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.amber, opacity: 0.1 } });
  const deco = icon({ id: 'p18-deco', name: '章节装饰 · 闪电', x: 1300, y: 120, width: 320, height: 320, icon: 'zap', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p18-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.sky, strokeWidth: 1.8 });

  const kicker = t({ id: 'p18-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 05 · 事件进阶', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p18-num', 18, C.onDarkMuted);
  const bigIndex = t({ id: 'p18-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '05', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p18-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '事件进阶', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p18-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p18-sub', name: '章节副标题', x: 200, y: 510, width: 820, height: 54, text: '事件对象、冒泡与事件委托', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p18-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '同一个点击，背后其实有一个事件对象在传递信息：它从哪里来、经过哪些元素、该由谁来处理？这一站把视野从“单个按钮”扩展到“整张页面”。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p18-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p18-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'zap', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p18-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p18-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 读懂 event.target 与 event.currentTarget；\n② 说清捕获、目标、冒泡三个阶段；\n③ 用事件委托写一个监听器管一整列。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p18-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsTarget = hotspot({ id: 'p18-hs-target', name: '热点 · event.target', x: 148, y: 752, width: 48, height: 48, label: 'event.target', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: 'event.target 是真正被点击的元素；被点的可能是 li 里的 span 或 button，所以父元素监听时要先用 closest() 或判断 target 的类型。' });
  const hsBubble = hotspot({ id: 'p18-hs-bubble', name: '热点 · 冒泡', x: 420, y: 752, width: 48, height: 48, label: '冒泡', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: '事件从目标元素向上冒泡到父元素、直到 document；stopPropagation() 可以阻止继续冒泡，addEventListener 默认在冒泡阶段触发。' });
  const hsDelegate = hotspot({ id: 'p18-hs-delegate', name: '热点 · 事件委托', x: 692, y: 752, width: 48, height: 48, label: '事件委托', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: '把监听器绑在父元素上，利用冒泡统一处理子元素事件；动态新增的子元素也能自动生效，大大减少监听器数量。' });

  const cta = btn({ id: 'p18-cta', name: '开始事件对象按钮', x: 120, y: 848, width: 430, height: 70, label: '开始：事件对象与冒泡', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-bubble')]);
  withClickPop(cta);
  const skip = btn({ id: 'p18-skip', name: '直通待办清单按钮', x: 572, y: 854, width: 300, height: 58, label: '直通待办清单', icon: 'list', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-todo')]);
  withClickPop(skip);

  const hint = t({ id: 'p18-hint', x: 900, y: 866, width: 800, height: 34, text: '点击三个热点先看事件对象、冒泡与事件委托的要点，再选路线进入本关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p18-footer', 18, '第 05 章 · 事件进阶', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsTarget, hsBubble, hsDelegate, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsTarget, 'pop', 620);
  enter(hsBubble, 'pop', 670);
  enter(hsDelegate, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 5 章“事件进阶”。先读任务卡：读懂 event.target 与 event.currentTarget、说清捕获 / 目标 / 冒泡三个阶段、用事件委托写一个监听器管一整列。再点左下三个热点：event.target 是真正被点击的元素，可能是 li 里的 span 或按钮，所以父元素监听时要先用 closest() 判断；冒泡是事件从目标元素向上传到父元素直到 document，stopPropagation() 可以中止；事件委托则是把监听器绑在父元素上，利用冒泡统一处理子元素的点击，动态新增的子项也能自动生效。可以先抛一个问题：如果列表有 500 行、每行都有删除按钮，你打算绑多少个监听器？由此引出下一页的对比。最后选择路线：进入事件对象与冒泡，或直通第 21 页待办清单模拟。',
    goal: '明确本关三个关键词：事件对象（target / currentTarget）、冒泡机制与事件委托，并建立“用更少监听器解决更多问题”的性能意识。',
    points: [
      'event.target 是真正触发的元素，event.currentTarget 是当前执行监听器的元素。',
      '事件流三阶段：捕获 → 目标 → 冒泡；默认监听器在冒泡阶段触发。',
      '事件委托把监听器绑在父元素上，靠 event.target + closest() 找到真正被点的子元素。',
      '本关路线：事件对象与冒泡 → 事件委托 → 待办清单模拟 → 第 6 章表单实战。',
    ],
    question: '列表有 500 行、每行一个删除按钮，逐个绑定要 500 个监听器，事件委托要几个？',
    answer: '事件委托只需要 1 个：在列表 ul 上绑一个 click 监听器，用 event.target.closest(".del") 判断点的是不是删除按钮，再找到对应的 li 删除即可；新增的行会自动生效。',
    operation: '点击三个热点查看事件对象、冒泡与事件委托的要点；点击「开始：事件对象与冒泡」进入第 19 页，或点击「直通待办清单」跳到第 21 页；按 F 切换全屏。',
    transition: '进入第 5 章第一页：跟着一次点击，看事件对象和冒泡是怎么走的。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 事件对象与冒泡

function buildBubblePage(): Page {
  const p = page(
    'js30-bubble',
    '事件对象与冒泡',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p19-kicker', '事件进阶 · EVENT OBJECT & BUBBLING');
  const num = pageNum('p19-num', 19);
  const title = pageTitle('p19-title', '事件对象与冒泡：一次点击的完整旅程');
  const sub = pageSub('p19-sub', '监听器收到的 event 对象里，藏着谁被触发、当前在谁身上处理、怎样阻止默认行为等关键信息；事件流则分为捕获、目标、冒泡三个阶段。', 1600, 64);

  const code = codeBlock({
    id: 'p19-code',
    name: '事件对象与冒泡代码块',
    x: 120,
    y: 270,
    width: 880,
    height: 390,
    language: 'javascript',
    filename: 'bubble.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5, 6],
    code: [
      "const list = document.querySelector('#list');",
      '',
      "list.addEventListener('click', (event) => {",
      "  console.log('currentTarget:', event.currentTarget.id);",
      "  console.log('target:', event.target.textContent);",
      '  event.stopPropagation(); // 阻止继续冒泡',
      '});',
      '',
      '// event.target 随点击位置变化，currentTarget 始终是 list',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.6, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const quickRef = group(
    [
      shape('roundRect', { id: 'p19-ref-bg', name: '事件对象速查底板', x: 0, y: 0, width: 880, height: 160, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ id: 'p19-ref-icon', name: '事件对象速查图标', x: 20, y: 22, width: 44, height: 44, icon: 'info', color: C.violet, strokeWidth: 2.1, background: { type: 'solid', color: '#EEF2FF' }, radius: 12 }),
      t({ id: 'p19-ref-title', name: '事件对象速查标题', x: 78, y: 20, width: 700, height: 40, text: '事件对象速查', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p19-ref-body', name: '事件对象速查正文', x: 78, y: 62, width: 780, height: 92, text: 'event.target：真正触发的元素（会随点击位置变化）\nevent.currentTarget：当前执行监听器的元素（绑在谁身上就是谁）\nevent.preventDefault()：阻止浏览器默认行为（链接跳转、表单提交等）', style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p19-ref', name: '事件对象速查卡', x: 120, y: 674, width: 880, height: 160 },
  );

  const bubbleQuiz = quiz({
    id: 'p19-quiz',
    name: '事件对象与冒泡选择题',
    x: 1000,
    y: 270,
    width: 740,
    height: 520,
    prefix: '随堂练习 · 第 1 题',
    question: '点击列表里的第 2 个 li（监听器绑在 ul 上），event.target 与 event.currentTarget 分别是？',
    options: [
      { id: 'p19-opt-a', text: 'target 是 ul，currentTarget 是 li', correct: false },
      { id: 'p19-opt-b', text: 'target 是 li，currentTarget 是 ul', correct: true },
      { id: 'p19-opt-c', text: '两者都是 ul', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'js30_quiz_bubble',
    explanation: '事件从被点击的元素向上冒泡：event.target 是实际触发的元素（li），event.currentTarget 是当前执行监听器的元素（绑在 ul 上）。',
    correctText: '答对了！target 会随点击变化，currentTarget 始终是绑定监听的 ul。',
    wrongText: '再想想：谁真正被点了？监听器又绑在谁身上？',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F4F7FE',
      optionHoverBg: '#E6EEFF',
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 21,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const status = t({
    id: 'p19-status',
    x: 1000,
    y: 806,
    width: 740,
    height: 36,
    text: `作答记录：{{js30_quiz_bubble == "correct" ? "答对" : js30_quiz_bubble == "wrong" ? "答错，可看解析再试" : "待作答"}} ｜ 先读左侧代码再作答`,
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const hint = t({ id: 'p19-hint', x: 1000, y: 846, width: 740, height: 34, text: '想一想：冒泡的方向是从里向外，还是从外向里？', style: { fontSize: 18, color: C.muted, valign: 'middle' } });

  const navHint = t({ id: 'p19-nav-hint', x: 670, y: 912, width: 720, height: 34, text: '答完题后，下一页看事件委托怎样把 500 个监听器变成 1 个。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p19', 'js30-delegate', '继续：事件委托');
  const footer = pageFooter('p19-footer', 19, '事件对象与冒泡');

  add(p, kicker, num, title, sub, code, quickRef, bubbleQuiz, status, hint, prev, cta, navHint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(quickRef, 'riseIn', 400, 600);
  enter(bubbleQuiz, 'slideInRight', 300, 620);
  enter(status, 'fadeIn', 480);
  enter(hint, 'fadeIn', 520);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(navHint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先读左侧代码：把监听器绑在 list（ul）上，点击发生时，event.currentTarget 一定是 list，因为监听器绑在它身上；event.target 则是真正被点到的元素，可能是 li 里的文字或按钮。可以用一句口诀记住：target 是“谁被点”，currentTarget 是“谁在听”。第 6 行 event.stopPropagation() 用来中止继续冒泡；event.preventDefault() 则用于阻止浏览器默认行为，比如表单提交后刷新页面。接着请学生完成右侧选择题：点击第 2 个 li、监听器绑在 ul 上，target 是 li、currentTarget 是 ul，所以选 B。可以顺势强调：正因为子元素的事件会冒泡到父元素，我们才能用事件委托只绑一个监听器。',
    goal: '能区分 event.target 与 event.currentTarget，知道 stopPropagation 与 preventDefault 的作用差别，并理解事件从里向外的冒泡方向。',
    points: [
      'event.target 是实际触发事件的元素，会随点击位置变化。',
      'event.currentTarget 是当前执行监听器的元素，等于监听器绑定时的那个元素。',
      'event.stopPropagation() 阻止事件继续冒泡；event.preventDefault() 阻止默认行为。',
      'addEventListener 默认在冒泡阶段触发，所以子元素的点击能被父元素的监听器收到。',
    ],
    question: '如果要求点击 ul 空白处时不触发任何动作，代码里应该怎么做？',
    answer: '在监听器里先判断 event.target 是不是 li（或 event.target.closest("li") 是否为空），为空就 return；还可以用 list.contains 再确认找到的 li 属于当前列表。',
    operation: '在右侧选择题中选择答案即时判分，答错可看解析重试；对照左侧代码与下方“事件对象速查”卡理解三个属性；按 R 重置本页作答，按 F 切换全屏。',
    transition: '理解了冒泡，下一页我们把它变成利器：事件委托，用一个监听器管住整张列表。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 事件委托

function buildDelegatePage(): Page {
  const p = page(
    'js30-delegate',
    '事件委托',
    { type: 'gradient', color: C.paper, color2: '#E9EFFB', angle: 160 },
    { type: 'slideDown', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p20-kicker', '事件委托 · EVENT DELEGATION');
  const num = pageNum('p20-num', 20);
  const title = pageTitle('p20-title', '事件委托：把监听器挂在共同的父元素上');
  const sub = pageSub('p20-sub', '列表有 100 行就要绑 100 个监听器？不必。利用冒泡，把监听器交给父元素，再用 event.target 判断真正被点的是谁。', 1600, 40);

  const code = codeBlock({
    id: 'p20-code',
    name: '事件委托代码块',
    x: 120,
    y: 270,
    width: 880,
    height: 400,
    language: 'javascript',
    filename: 'delegate.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 6, 7],
    code: [
      '// 监听器只挂在 ul 上，动态新增的 li 会自动生效',
      "const list = document.querySelector('#todo-list');",
      '',
      "list.addEventListener('click', (event) => {",
      "  const item = event.target.closest('li');",
      '  if (!item || !list.contains(item)) return;',
      "  item.classList.toggle('done');",
      "  console.log('点击了：', item.dataset.id);",
      '});',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.6, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const tip = group(
    [
      shape('roundRect', { id: 'p20-tip-bg', name: 'closest 细节底板', x: 0, y: 0, width: 880, height: 150, radius: 22, fill: { type: 'solid', color: '#EEF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p20-tip-icon', name: 'closest 细节图标', x: 22, y: 28, width: 46, height: 46, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#DCEFFF' }, radius: 13 }),
      t({ id: 'p20-tip-title', name: 'closest 细节标题', x: 84, y: 22, width: 700, height: 38, text: 'closest() 的两个细节', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p20-tip-body', name: 'closest 细节正文', x: 84, y: 62, width: 772, height: 78, text: '① closest("li") 从 event.target 开始沿祖先链向上找最近的 li，找不到返回 null；\n② 再用 list.contains(item) 确认它属于当前列表，避免误伤嵌套列表里的项。', style: { fontSize: 17, fontWeight: 400, color: '#274569', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p20-tip', name: 'closest 细节提示卡', x: 120, y: 686, width: 880, height: 150 },
  );

  const listenerChart = chart({
    id: 'p20-chart',
    name: '监听器数量对比柱状图',
    x: 1020,
    y: 270,
    width: 760,
    height: 330,
    chartType: 'bar',
    title: '监听器数量随列表行数的变化（示意）',
    categories: ['10 行', '50 行', '100 行', '500 行'],
    series: [
      { name: '逐个绑定', values: [10, 50, 100, 500], color: C.coral },
      { name: '事件委托', values: [1, 1, 1, 1], color: C.skyDeep },
    ],
    options: {
      showLegend: true,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 520,
      smooth: false,
      titleSize: 22,
      fontSize: 15,
      titleColor: C.indigo,
      textColor: '#4E5A76',
      axisColor: '#B9C4DD',
      gridColor: '#E4E9F6',
      background: C.card,
      radius: 24,
      padding: 22,
      legendPosition: 'top',
      barRadius: 8,
    },
    shadow: cardShadow,
  });

  const flipClosest = flip({
    id: 'p20-flip-closest',
    name: '翻转卡片 · closest 怎么找',
    x: 1020,
    y: 616,
    width: 370,
    height: 226,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: 'closest() 怎么找？', body: '点到 li 里的 span 时，closest("li") 还能找到 li 吗？', background: C.indigo, color: C.onDark, accent: C.sky },
    back: { title: '会：沿祖先链向上找', body: 'closest(选择器) 从当前元素出发，沿祖先链向上找第一个匹配的元素；找不到返回 null。', background: C.card, color: C.ink, accent: C.skyDeep },
  });
  const flipLimit = flip({
    id: 'p20-flip-limit',
    name: '翻转卡片 · 委托的边界',
    x: 1410,
    y: 616,
    width: 370,
    height: 226,
    radius: 22,
    titleSize: 22,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '事件委托是万能的吗？', body: '所有事件都能通过委托处理吗？', background: C.sky, color: '#0B1230', accent: C.indigo },
    back: { title: '不是：不冒泡的事件不能委托', body: 'focus、blur、mouseenter、mouseleave 不冒泡，不能靠父元素接收；可改用捕获阶段或单独绑定。', background: C.indigoSoft, color: C.onDark, accent: C.amber },
  });

  const hint = t({ id: 'p20-hint', x: 670, y: 912, width: 720, height: 34, text: '读代码 + 看柱状图：列表越长，事件委托省下的监听器越多；翻卡认识 closest 与委托的边界。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p20', 'js30-todo', '继续：待办清单模拟');
  const footer = pageFooter('p20-footer', 20, '事件委托');

  add(p, kicker, num, title, sub, code, tip, listenerChart, flipClosest, flipLimit, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(tip, 'riseIn', 400, 600);
  enter(listenerChart, 'slideInRight', 300, 620);
  enter(flipClosest, 'card-flip', 480, 700);
  enter(flipLimit, 'card-flip', 550, 700);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);
  animate(flipClosest, 'hoverLift');
  animate(flipLimit, 'hoverLift');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先看右上角的柱状图：列表 10 行时逐个绑定要 10 个监听器，500 行就要 500 个；而事件委托无论多少行，始终只有 1 个。再看左侧代码：监听器只挂在 ul 上；在回调里用 event.target.closest("li") 从被点的元素向上找最近的 li；如果找不到（点到空白处）或不属于当前列表，直接 return；找到后就用 classList.toggle("done") 切换完成状态，并用 dataset.id 读出这一行的数据。提醒两个细节：第一，closest 会沿祖先链向上找，点在 li 里的 span 也能找到 li；第二，事件委托不是万能的，focus、mouseenter 这类不冒泡的事件就不能靠父元素接收，需要改用捕获阶段或单独绑定。',
    goal: '掌握事件委托的标准写法：父元素绑定 + event.target.closest() + 归属判断 + 业务处理，并能说出它能解决什么问题、什么时候不能用。',
    points: [
      '事件委托三步：父元素 addEventListener → event.target.closest(选择器) → 对找到的元素做处理。',
      'closest 沿祖先链向上找最近的匹配元素，找不到返回 null。',
      '委托让动态新增的子元素自动生效，监听器数量从 N 降到 1。',
      'focus、mouseenter 等不冒泡事件不能委托，需要捕获阶段或单独绑定。',
    ],
    question: '用事件委托时，为什么一定要先写 if (!item || !list.contains(item)) return 这样的判断？',
    answer: '因为父元素上的监听器会收到所有子元素冒泡上来的点击：点列表空白处时 closest("li") 可能返回 null，点到嵌套列表里的 li 时也可能找到不属于当前列表的项；先判断能避免把不该处理的元素误当成目标。',
    operation: '阅读左侧委托代码，对照右上柱状图理解监听器数量的差别；点击两张翻转卡片查看 closest 的作用与委托的边界；按 F 切换全屏。',
    transition: '事件委托的原理清楚了，下一页把它用起来：做一个能点、能计数的待办清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 待办清单模拟（小游戏）

function buildTodoPage(): Page {
  const p = page(
    'js30-todo',
    '待办清单模拟',
    { type: 'gradient', color: '#F4F8FF', color2: '#E8F0FD', angle: 160 },
    { type: 'circle', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('p21-kicker', '实战模拟 · CLICK MINI APP');
  const num = pageNum('p21-num', 21);
  const title = pageTitle('p21-title', '模拟待办清单：点一下，完成状态就切换');
  const sub = pageSub('p21-sub', '真实项目里，列表项常常是动态生成的。这里用 4 个任务模拟 event.target.closest(".task") 的效果：点一下完成，再点一下取消。', 1600, 40);

  const code = codeBlock({
    id: 'p21-code',
    name: '待办清单事件委托代码块',
    x: 120,
    y: 270,
    width: 800,
    height: 350,
    language: 'javascript',
    filename: 'todo.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 7, 8],
    code: [
      '// 只需一个监听器，就能管住所有动态新增的任务',
      "const list = document.querySelector('#todo-list');",
      '',
      "list.addEventListener('click', (event) => {",
      "  const task = event.target.closest('.task');",
      '  if (!task) return;             // 点到空白处直接返回',
      "  task.classList.toggle('done'); // 有则删、无则加",
      '});',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 16, lineHeight: 1.65, radius: 16, padding: 18 },
    shadow: cardShadow,
  });

  const counter = t({
    id: 'p21-counter',
    name: '已完成任务动态计数',
    x: 120,
    y: 636,
    width: 800,
    height: 60,
    text: '已完成 {{js30_todo_done}} / 4 项任务',
    background: { type: 'solid', color: '#EEF3FF' },
    radius: 16,
    padding: 8,
    style: { fontSize: 30, fontWeight: 800, color: C.indigo, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'p21-state',
    name: '通关状态动态提示',
    x: 120,
    y: 706,
    width: 800,
    height: 34,
    text: `{{js30_todo_done >= 3 ? "通关成功！已完成至少 3 项任务" : "继续点击右侧任务，完成 3 项即可通关"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.emeraldDeep, valign: 'middle' },
  });

  const resetBtn = amberBtn({ id: 'p21-reset', name: '重置任务按钮', label: '重置任务', x: 120, y: 754, width: 210, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  const tipBtn = ghostBtn({ id: 'p21-tip-btn', name: '看提示按钮', label: '看提示', x: 350, y: 754, width: 180, height: 56, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  withClickPop(resetBtn);
  withClickPop(tipBtn);

  const tipCard = group(
    [
      shape('roundRect', { id: 'p21-tip-bg', name: '待办提示底板', x: 0, y: 0, width: 800, height: 74, radius: 18, fill: { type: 'solid', color: '#EEF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p21-tip-icon', name: '待办提示图标', x: 14, y: 19, width: 36, height: 36, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.1 }),
      t({ id: 'p21-tip-text', name: '待办提示文字', x: 58, y: 10, width: 730, height: 54, text: '提示：点击右侧任意任务切换完成状态；完成 3 项解锁通关横幅，已完成的任务可以再点一次取消。', style: { fontSize: 17, fontWeight: 500, color: '#1F3A5C', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p21-tip', name: '待办提示卡（初始隐藏）', x: 120, y: 824, width: 800, height: 74, visible: false },
  );

  // 右侧待办清单面板
  const panelBg = shape('roundRect', { id: 'p21-panel-bg', name: '待办清单面板底板', x: 930, y: 270, width: 880, height: 500, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const panelTitle = t({ id: 'p21-panel-title', name: '待办清单面板标题', x: 970, y: 286, width: 640, height: 42, text: '今日待办 · 点击任务卡片切换完成', style: { fontSize: 24, fontWeight: 700, color: C.indigo, valign: 'middle' } });
  const panelIcon = icon({ id: 'p21-panel-icon', name: '待办清单面板图标', x: 1722, y: 284, width: 48, height: 48, icon: 'list', color: C.violet, strokeWidth: 2.1, background: { type: 'solid', color: '#EEF2FF' }, radius: 14 });
  const panelHint = t({ id: 'p21-panel-hint', name: '待办清单面板提示', x: 970, y: 716, width: 800, height: 36, text: '完成 3 项即可通关；再点一次已完成的任务可以取消。', style: { fontSize: 17, color: C.muted, valign: 'middle' } });

  const taskDefs = [
    { label: '① 写出 HTML 列表结构', y: 336 },
    { label: '② 用 querySelector 选中列表', y: 430 },
    { label: '③ 绑定 click 监听', y: 524 },
    { label: '④ 用 classList 切换完成样式', y: 618 },
  ];

  const taskButtons: ButtonNode[] = [];
  const doneBadges: SceneNode[] = [];
  taskDefs.forEach((def, i) => {
    const n = i + 1;
    const button = btn({
      id: `p21-task-${n}`,
      name: `待办任务 ${n}`,
      x: 970,
      y: def.y,
      width: 800,
      height: 80,
      label: def.label,
      icon: '',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: { background: '#F8FAFF', hoverBackground: '#EEF3FF', textColor: C.indigo, fontSize: 24, fontWeight: 600, radius: 18, borderColor: '#C7D2E8', borderWidth: 2, paddingX: 24 },
    });
    taskButtons.push(button);
    doneBadges.push(
      group(
        [
          shape('roundRect', { id: `p21-done-${n}-bg`, name: `已完成徽章 ${n} 底板`, x: 0, y: 0, width: 140, height: 44, radius: 22, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2 } }),
          icon({ id: `p21-done-${n}-icon`, name: `已完成徽章 ${n} 图标`, x: 12, y: 9, width: 26, height: 26, icon: 'check', color: '#15803D', strokeWidth: 2.6 }),
          t({ id: `p21-done-${n}-text`, name: `已完成徽章 ${n} 文字`, x: 44, y: 7, width: 88, height: 30, text: '已完成', style: { fontSize: 18, fontWeight: 700, color: '#166534', valign: 'middle' } }),
        ],
        { id: `p21-done-${n}`, name: `已完成徽章 ${n}（初始隐藏）`, x: 1600, y: def.y + 18, width: 140, height: 44, visible: false },
      ),
    );
  });

  const winBanner = group(
    [
      shape('roundRect', { id: 'p21-win-bg', name: '待办通关横幅底板', x: 0, y: 0, width: 880, height: 110, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p21-win-icon', name: '待办通关横幅图标', x: 24, y: 26, width: 56, height: 56, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p21-win-title', name: '待办通关横幅标题', x: 96, y: 18, width: 760, height: 38, text: '通关成功！已完成至少 3 项任务', style: { fontSize: 26, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p21-win-body', name: '待办通关横幅正文', x: 96, y: 58, width: 760, height: 38, text: '一个监听器 + closest(".task")，就能管住整张待办清单。', style: { fontSize: 19, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p21-win', name: '待办通关横幅（初始隐藏）', x: 930, y: 782, width: 880, height: 110, visible: false },
  );
  const confettiEffect = effect({ id: 'p21-confetti', name: '待办通关彩带特效', x: 120, y: 260, width: 1680, height: 620, kind: 'confetti', colors: [C.sky, C.amber, C.pink, C.emerald, '#FFFFFF'], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  taskDefs.forEach((_, i) => {
    const n = i + 1;
    const flag = `js30_todo_${n}`;
    withClickPop(taskButtons[i], 280);
    interact(taskButtons[i], 'click', [
      act.audio('js30-asset-click', false),
      act.branch(
        when(flag, 'eq', '0'),
        [
          act.setVar(flag, '1'),
          act.addVar('js30_todo_done', '1'),
          act.show(`p21-done-${n}`, 'pop'),
          act.branch(
            when('js30_todo_done', 'gte', '3'),
            [act.show('p21-win', 'pop'), act.show('p21-confetti', 'none'), act.audio('js30-asset-success', false)],
            [],
          ),
        ],
        [
          act.setVar(flag, '0'),
          act.addVar('js30_todo_done', '-1'),
          act.hide(`p21-done-${n}`, 'fade'),
          act.hide('p21-win', 'fade'),
          act.hide('p21-confetti', 'none'),
        ],
      ),
    ]);
  });

  const resetTodos = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_todo_done', '0'),
    act.setVar('js30_todo_1', '0'),
    act.setVar('js30_todo_2', '0'),
    act.setVar('js30_todo_3', '0'),
    act.setVar('js30_todo_4', '0'),
    act.hide('p21-done-1', 'none'),
    act.hide('p21-done-2', 'none'),
    act.hide('p21-done-3', 'none'),
    act.hide('p21-done-4', 'none'),
    act.hide('p21-win', 'fade'),
    act.hide('p21-confetti', 'none'),
    act.hide('p21-tip', 'none'),
  ];
  interact(resetBtn, 'click', resetTodos());
  interact(tipBtn, 'click', [act.audio('js30-asset-click', false), act.toggle('p21-tip', 'rise')]);

  const hint = t({ id: 'p21-hint', x: 670, y: 916, width: 700, height: 34, text: '完成 3 项解锁通关横幅；重置任务或按 R 可清空所有完成状态。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p21', 'js30-ch-form', '继续：表单实战', { y: 904 });
  const footer = pageFooter('p21-footer', 21, '待办清单模拟');

  add(
    p, kicker, num, title, sub, code, counter, stateText, resetBtn, tipBtn, tipCard,
    panelBg, panelTitle, panelIcon, panelHint, ...taskButtons, ...doneBadges, winBanner, confettiEffect, prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', resetTodos());
  interact(p, 'keyDown', resetTodos(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(counter, 'zoomIn', 380);
  enter(stateText, 'fadeIn', 430);
  enter(resetBtn, 'riseIn', 470);
  enter(tipBtn, 'riseIn', 500);
  enter(panelBg, 'slideInRight', 300, 620);
  enter(panelTitle, 'fadeIn', 430);
  enter(panelIcon, 'fadeIn', 450);
  enter(panelHint, 'fadeIn', 470);
  taskButtons.forEach((button, i) => enter(button, 'riseIn', 460 + i * 50, 520));
  doneBadges.forEach((badge) => enter(badge, 'fadeIn', 520));
  enter(prev, 'riseIn', 760);
  enter(cta, 'zoomIn', 800);
  enter(hint, 'fadeIn', 840);
  enter(footer, 'fadeIn', 880, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把事件委托用起来，做一个迷你待办清单。右侧四张任务卡片分别是：写出 HTML 列表结构、用 querySelector 选中列表、绑定 click 监听、用 classList 切换完成样式。请学生点击任意任务：点击后右侧出现“已完成”徽章，左下“已完成 x / 4 项任务”加 1；再点一次可以取消。完成 3 项就会弹出通关横幅并撒彩带。过程中可以对照左侧代码：监听器只绑在列表 ul 上，回调里用 event.target.closest(".task") 找到被点的任务，再用 classList.toggle("done") 切换状态——整个清单只需要 1 个监听器，新增的任务也能自动生效。最后提示：点「重置任务」或按 R 可以清空全部完成状态。',
    goal: '通过可点击的待办清单模拟，把事件委托的四个动作（父元素监听、closest 定位、toggle 切换、计数反馈）完整走一遍。',
    points: [
      '一个监听器绑在列表上，就能处理所有任务的点击——这就是事件委托的威力。',
      'closest(".task") 找到被点的任务，classList.toggle("done") 切换完成状态。',
      '完成 3 项解锁通关横幅；已完成的任务可以再次点击取消。',
      '真实项目中筛选、计数与状态同步都由事件回调驱动，不用逐项绑定。',
    ],
    question: '如果明天要给清单新增第 5 个任务，这段代码需要改吗？为什么？',
    answer: '不需要改。事件委托的监听器绑在父元素上，新增的 li 作为子元素，它的点击同样会冒泡到 ul 被监听器收到；只要新任务带有 .task 类，closest(".task") 就能找到它。',
    operation: '点击右侧 4 张任务卡片切换完成状态，左下计数自动更新；点「看提示」查看规则；点「重置任务」或按 R 清空完成后重新开始；按 F 切换全屏。',
    transition: '点击事件已经很熟练了，下一章我们把输入框和表单也接进来：表单实战。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 第 06 章 表单实战（章节页）

function buildChapterFormPage(): Page {
  const p = page(
    'js30-ch-form',
    '第六站 · 表单实战',
    { type: 'gradient', color: C.indigoDeep, color2: '#1B2458', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p22-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.emerald, opacity: 0.12 } });
  const deco = icon({ id: 'p22-deco', name: '章节装饰 · 文件', x: 1300, y: 120, width: 320, height: 320, icon: 'file', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p22-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });

  const kicker = t({ id: 'p22-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 06 · 表单实战', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p22-num', 22, C.onDarkMuted);
  const bigIndex = t({ id: 'p22-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '06', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p22-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '表单实战', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p22-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p22-sub', name: '章节副标题', x: 200, y: 510, width: 820, height: 54, text: '把输入、提交与交互装进事件里', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p22-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '用户输入文字、提交表单、点选选项，都会触发不同的事件。这一站把 input、change、submit 串起来，再做一个投票器与情景决策练习。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p22-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p22-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'file', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p22-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p22-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 分清 input 与 change 的触发时机；\n② 用 submit 拦截表单并自行校验；\n③ 完成现场投票、情景决策与匹配连线。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p22-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsInput = hotspot({ id: 'p22-hs-input', name: '热点 · input', x: 148, y: 752, width: 48, height: 48, label: 'input', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: 'input 在输入框内容每次变化时触发，适合实时校验；注意使用中文输入法拼写过程中也可能多次触发。' });
  const hsChange = hotspot({ id: 'p22-hs-change', name: '热点 · change', x: 420, y: 752, width: 48, height: 48, label: 'change', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: 'change 在元素失焦且值确实改变后触发，也用于 select、checkbox 等；与 input 相比触发次数更少。' });
  const hsSubmit = hotspot({ id: 'p22-hs-submit', name: '热点 · submit', x: 692, y: 752, width: 48, height: 48, label: 'submit', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: 'submit 监听表单提交，默认会刷新页面或跳转；先调用 event.preventDefault() 拦截默认行为，再自行校验与提交。' });

  const cta = btn({ id: 'p22-cta', name: '开始表单事件按钮', x: 120, y: 848, width: 430, height: 70, label: '开始：表单事件三兄弟', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-form')]);
  withClickPop(cta);
  const skip = btn({ id: 'p22-skip', name: '直通现场投票按钮', x: 572, y: 854, width: 300, height: 58, label: '直通现场投票', icon: 'chartBar', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-vote')]);
  withClickPop(skip);

  const hint = t({ id: 'p22-hint', x: 900, y: 866, width: 800, height: 34, text: '点击三个热点先看 input、change、submit 的触发时机，再选路线进入本关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p22-footer', 22, '第 06 章 · 表单实战', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsInput, hsChange, hsSubmit, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsInput, 'pop', 620);
  enter(hsChange, 'pop', 670);
  enter(hsSubmit, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 6 章“表单实战”。先读任务卡：分清 input 与 change 的触发时机、用 submit 拦截表单并校验、完成投票 / 情景决策 / 匹配连线。再点左下三个热点：input 在输入框内容每次变化时就会触发，适合做实时校验，注意中文输入法拼写过程中也可能多次触发；change 要等失焦且值确实改变后才触发，触发次数少；submit 监听表单提交，默认会让页面刷新或跳转，所以要先 event.preventDefault() 再自己校验与提交。可以请学生想一想：用户注册时“密码强度实时提示”应该用 input 还是 change？答案是 input，因为要跟着输入即时变化。最后选路线：进入表单事件三兄弟，或直通第 24 页现场投票。',
    goal: '分清 input、change、submit 三个表单事件的触发时机与用途，建立“先拦截默认行为，再自行校验提交”的表单处理思路。',
    points: [
      'input：内容每次变化都触发，适合实时校验、联想搜索、字数统计。',
      'change：失焦且值确实改变后触发，适合下拉框、复选框等“确认型”场景。',
      'submit：监听表单提交；默认会刷新或跳转，需 event.preventDefault() 拦截。',
      '本关路线：表单事件三兄弟 → 现场投票 → 情景分支决策 → 综合挑战：匹配与排序。',
    ],
    question: '为什么表单提交时要写 event.preventDefault()？不写会怎样？',
    answer: '表单的默认行为是把数据提交到 action 地址并刷新页面。不写 preventDefault 时，页面会在提交瞬间跳转或刷新，我们写在 submit 回调里的校验与提示根本来不及展示；所以要先拦截默认行为，自己校验通过后再用 fetch 等方式提交。',
    operation: '点击三个热点查看 input、change、submit 的要点；点击「开始：表单事件三兄弟」进入第 23 页，或点击「直通现场投票」跳到第 24 页；按 F 切换全屏。',
    transition: '进入第 6 章第一页：把输入、失焦与提交三种时机一次讲清。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 表单事件三兄弟

function buildFormEventsPage(): Page {
  const p = page(
    'js30-form',
    '表单事件三兄弟',
    { type: 'gradient', color: C.paper, color2: '#E8F0FB', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p23-kicker', '表单事件 · FORM EVENTS');
  const num = pageNum('p23-num', 23);
  const title = pageTitle('p23-title', '表单三兄弟：input、change 与 submit');
  const sub = pageSub('p23-sub', '用户在输入框里每敲一个字、离开输入框、点击提交，触发的并不是同一个事件；选对事件，校验体验才会顺滑。', 1600, 40);

  const code = codeBlock({
    id: 'p23-code',
    name: '表单事件代码块',
    x: 120,
    y: 270,
    width: 840,
    height: 370,
    language: 'javascript',
    filename: 'form.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5, 9, 10],
    code: [
      "const form = document.querySelector('#signup');",
      "const nameInput = form.querySelector('#name');",
      '',
      '// ① 输入时实时校验',
      "nameInput.addEventListener('input', () => {",
      "  nameInput.classList.toggle('is-invalid', nameInput.value.trim().length < 2);",
      '});',
      '',
      '// ② 提交时拦截默认行为',
      "form.addEventListener('submit', (event) => {",
      '  event.preventDefault();',
      "  console.log('提交：', nameInput.value);",
      '});',
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 15, lineHeight: 1.6, radius: 16, padding: 16 },
    shadow: cardShadow,
  });

  const tip = group(
    [
      shape('roundRect', { id: 'p23-tip-bg', name: '选事件口诀底板', x: 0, y: 0, width: 840, height: 140, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'p23-tip-icon', name: '选事件口诀图标', x: 22, y: 26, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'p23-tip-title', name: '选事件口诀标题', x: 82, y: 20, width: 700, height: 38, text: '选事件的口诀', style: { fontSize: 23, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p23-tip-body', name: '选事件口诀正文', x: 82, y: 60, width: 736, height: 72, text: '要“边输入边反馈”用 input；要“改完确认”用 change；要“拦截提交”用 submit + preventDefault；密码强度、搜索联想、字数统计都属于 input 的场景。', style: { fontSize: 17, fontWeight: 400, color: '#5A4520', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p23-tip', name: '选事件口诀提示卡', x: 120, y: 654, width: 840, height: 140 },
  );

  const formTabs = tabs({
    id: 'p23-tabs',
    name: 'input / change / submit 对比标签页',
    x: 1010,
    y: 270,
    width: 720,
    height: 290,
    activeIndex: 0,
    layout: 'top',
    items: [
      { id: 'p23-tab-1', label: 'input', title: 'input：输入即触发', body: '输入框内容每变化一次就触发，适合实时校验、字数统计、联想搜索；中文输入法拼写时可能多次触发，可配合 compositionstart / compositionend 处理。', icon: 'keyboard' },
      { id: 'p23-tab-2', label: 'change', title: 'change：确认才触发', body: '元素失焦且值确实改变后才触发；也用于 select、checkbox、radio，适合“改完再处理”的场景。', icon: 'refresh' },
      { id: 'p23-tab-3', label: 'submit', title: 'submit：提交时触发', body: '监听 form 的提交事件，先 event.preventDefault() 阻止页面刷新，再自行校验与提交；点击提交按钮也会促成 submit。', icon: 'send' },
    ],
    style: { accent: C.indigo, cardBg: C.card, cardBorder: C.rule, tabBg: '#EEF2FF', activeTabColor: C.indigo, tabColor: '#5A6684', titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 22, tabSize: 17 },
    shadow: cardShadow,
  });

  const formBlank = fillBlank({
    id: 'p23-blank',
    name: '表单事件填空题',
    x: 1010,
    y: 576,
    width: 720,
    height: 400,
    prefix: '填空 · 表单事件',
    question: '输入框内容每变化一次都会触发 ____ 事件；提交表单时要阻止浏览器默认跳转，应调用 event.____()。',
    blanks: [
      { id: 'p23-blank-1', label: '第 1 空 · 实时触发的事件名', placeholder: '如：input', answers: ['input', 'Input'], width: 150 },
      { id: 'p23-blank-2', label: '第 2 空 · 阻止默认行为的方法', placeholder: '如：preventDefault', answers: ['preventDefault', 'preventdefault', 'preventDefault()'], width: 200 },
    ],
    explanation: 'input 在每次输入时触发，适合实时校验；change 在失焦且值改变后触发；submit 监听表单提交，用 event.preventDefault() 阻止默认跳转，再自行校验和提交。',
    correctText: '两空全对！input 负责实时，preventDefault 负责拦截提交。',
    wrongText: '再想想：哪个事件每输入一个字符都会触发？阻止默认行为的方法叫什么？',
    variableName: 'js30_blank_form',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F4F7FE',
      inputBorder: '#C7D2E8',
      focusColor: C.skyDeep,
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 18,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const hint = t({ id: 'p23-hint', x: 120, y: 888, width: 840, height: 32, text: '小提示：input 实时、change 确认、submit 提交；按 R 可重置本页填空，按 F 切换全屏。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p23', 'js30-vote', '继续：现场投票', { y: 820 });
  const footer = pageFooter('p23-footer', 23, '表单事件三兄弟');

  add(p, kicker, num, title, sub, code, tip, formTabs, formBlank, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(code, 'slideInLeft', 230, 600);
  enter(tip, 'riseIn', 400, 600);
  enter(formTabs, 'slideInRight', 300, 600);
  enter(formBlank, 'riseIn', 450, 600);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 790);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先读左侧代码：给姓名输入框绑 input 事件，每输入一个字符就执行一次，用 classList.toggle("is-invalid", ...) 实时提示是否合格；再给表单 form 绑 submit 事件，第一句 event.preventDefault() 阻止浏览器默认的刷新跳转，然后才在控制台打印提交内容。接着切换右侧三个标签页：input 输入即触发，适合实时校验、字数统计与搜索联想；change 要等失焦且值改变后才触发，适合下拉框与复选框；submit 在表单提交时触发，务必先 preventDefault。最后完成填空：第一空 input，第二空 preventDefault。可以追问：如果只监听 input 不监听 change，用户用鼠标点下拉框选项会不会触发？答案是 input 也会触发 select 的 input 事件（现代浏览器），但为了兼容与语义清晰，select 仍推荐 change。',
    goal: '能根据场景选对表单事件：实时反馈用 input、确认型用 change、提交用 submit + preventDefault，并完成相关填空。',
    points: [
      'input：内容每次变化都触发，适合实时校验、字数统计、联想搜索。',
      'change：失焦且值确实改变后触发，也用于 select、checkbox、radio。',
      'submit：监听表单提交，先 event.preventDefault() 再自行校验与提交。',
      '口令：input 实时、change 确认、submit 提交；输入法拼写时 input 可能多次触发。',
    ],
    question: '“用户输入密码时实时显示强度条”应该监听哪个事件？为什么？',
    answer: '监听 input 事件。password 输入框每敲一个字符都会触发 input，可以立刻计算强度并更新提示；如果监听 change，要等用户离开输入框才更新，体验会很迟钝。',
    operation: '切换右侧三个标签页对比 input、change、submit；在右侧填空题的两个输入框填写答案并提交；按 R 重置本页作答，按 F 切换全屏。',
    transition: '表单事件理清了，下一页把舞台交给同学：现场投票，实时看票数变化。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 现场投票计票（小游戏）

/** 生成 10 格字符条形图动态文本：票数达到第 i 格就填满 ■，否则 □ */
function voteBar(varName: string): string {
  return Array.from({ length: 10 }, (_, i) => `{{${varName} >= ${i + 1} ? "■" : "□"}}`).join('');
}

function buildVotePage(): Page {
  const p = page(
    'js30-vote',
    '现场投票计票',
    { type: 'gradient', color: '#F5F8FF', color2: '#E7EEFC', angle: 160 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('p24-kicker', '现场投票 · LIVE POLL');
  const num = pageNum('p24-num', 24);
  const title = pageTitle('p24-title', '现场投票：你更愿意用哪种方式绑定事件？');
  const sub = pageSub('p24-sub', '点击你支持的一项投票，票数、占比与条形图会实时刷新；点击「重新投票」可清空结果再来一次。', 1600, 40);

  const options = [
    {
      key: 'a',
      x: 120,
      accent: C.amber,
      accentDeep: C.amberDeep,
      icon: 'cursor',
      title: 'onclick 属性绑定',
      desc: '写法短，但只能绑一个监听器，后写会覆盖前面的。',
      btnLabel: '投这一票 · A',
    },
    {
      key: 'b',
      x: 700,
      accent: C.skyDeep,
      accentDeep: C.skyDeep,
      icon: 'link',
      title: 'addEventListener 写法',
      desc: '可以叠加多个监听器，还能用 removeEventListener 精确解绑。',
      btnLabel: '投这一票 · B',
    },
    {
      key: 'c',
      x: 1280,
      accent: C.violet,
      accentDeep: C.violet,
      icon: 'zap',
      title: '内联箭头函数',
      desc: '写起来顺手，但逻辑一复杂就显得拥挤，也不方便复用。',
      btnLabel: '投这一票 · C',
    },
  ] as const;

  const cardNodes: SceneNode[] = [];
  options.forEach((opt, i) => {
    const n = i + 1;
    const varName = `js30_vote_${opt.key}`;
    cardNodes.push(
      shape('roundRect', { id: `p24-card-${n}-bg`, name: `投票选项 ${n} 底板`, x: opt.x, y: 280, width: 520, height: 420, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('roundRect', { id: `p24-card-${n}-strip`, name: `投票选项 ${n} 色条`, x: opt.x + 30, y: 280, width: 460, height: 10, radius: 5, fill: { type: 'solid', color: opt.accent } }),
      icon({ id: `p24-card-${n}-icon`, name: `投票选项 ${n} 图标`, x: opt.x + 36, y: 316, width: 56, height: 56, icon: opt.icon, color: opt.accentDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#F4F7FE' }, radius: 16 }),
      t({ id: `p24-card-${n}-title`, name: `投票选项 ${n} 标题`, x: opt.x + 108, y: 320, width: 380, height: 50, text: opt.title, style: { fontSize: 28, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: `p24-card-${n}-desc`, name: `投票选项 ${n} 说明`, x: opt.x + 36, y: 392, width: 448, height: 64, text: opt.desc, style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      t({ id: `p24-card-${n}-count`, name: `投票选项 ${n} 票数`, x: opt.x + 36, y: 592, width: 448, height: 46, text: `{{${varName}}} 票`, style: { fontSize: 32, fontWeight: 800, color: opt.accentDeep, align: 'center', valign: 'middle' } }),
      t({ id: `p24-card-${n}-bar`, name: `投票选项 ${n} 票数条形图`, x: opt.x + 36, y: 644, width: 448, height: 38, text: voteBar(varName), style: { fontSize: 26, fontWeight: 700, color: opt.accentDeep, align: 'center', valign: 'middle', letterSpacing: 4 } }),
    );
    const voteBtn = primaryBtn({ id: `p24-vote-${opt.key}`, name: `投票按钮 ${String.fromCharCode(65 + i)}`, label: opt.btnLabel, x: opt.x + 36, y: 516, width: 448, height: 60, icon: 'thumbsUp', iconPosition: 'left', fontSize: 23 });
    interact(voteBtn, 'click', [act.audio('js30-asset-click', false), act.addVar(varName, '1')]);
    withClickPop(voteBtn);
    cardNodes.push(voteBtn);
  });

  const totalText = t({
    id: 'p24-total',
    name: '当前总票数动态文本',
    x: 120,
    y: 720,
    width: 640,
    height: 48,
    text: '当前总票数：{{js30_vote_a + js30_vote_b + js30_vote_c}} 票',
    style: { fontSize: 28, fontWeight: 800, color: C.indigo, valign: 'middle' },
  });
  const leadingText = t({
    id: 'p24-leading',
    name: '领先选项动态文本',
    x: 120,
    y: 774,
    width: 1160,
    height: 40,
    text: `领先选项：{{js30_vote_a >= js30_vote_b && js30_vote_a >= js30_vote_c && js30_vote_a > 0 ? "A · onclick 属性" : js30_vote_b >= js30_vote_a && js30_vote_b >= js30_vote_c && js30_vote_b > 0 ? "B · addEventListener" : js30_vote_c > 0 ? "C · 内联箭头函数" : "暂无（快来投第一票）"}}`,
    style: { fontSize: 22, fontWeight: 600, color: C.skyDeep, valign: 'middle' },
  });

  const resetVotes = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_vote_a', '0'),
    act.setVar('js30_vote_b', '0'),
    act.setVar('js30_vote_c', '0'),
  ];
  const resetBtn = amberBtn({ id: 'p24-reset', name: '重新投票按钮', label: '重新投票', x: 1480, y: 720, width: 300, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 22 });
  interact(resetBtn, 'click', resetVotes());
  withClickPop(resetBtn);

  const hint = t({ id: 'p24-hint', x: 700, y: 868, width: 800, height: 34, text: '点击卡片里的「投这一票」实时计票，可多次投票模拟；按 R 清空票数重新开始。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p24', 'js30-scene', '继续：情景分支决策', { y: 850, ctaWidth: 390 });
  const footer = pageFooter('p24-footer', 24, '现场投票计票');

  add(p, kicker, num, title, sub, ...cardNodes, totalText, leadingText, resetBtn, prev, cta, hint, footer);

  interact(p, 'keyDown', resetVotes(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  cardNodes.forEach((node, i) => {
    enter(node, i % 8 >= 4 ? 'fadeIn' : 'riseIn', 240 + Math.floor(i / 8) * 80 + (i % 8) * 22, 560);
  });
  enter(totalText, 'zoomIn', 560);
  enter(leadingText, 'fadeIn', 620);
  enter(resetBtn, 'riseIn', 660);
  enter(prev, 'riseIn', 720);
  enter(cta, 'zoomIn', 760);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 860, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是一个现场投票器：你更愿意用哪种方式绑定事件——A 给 onclick 属性赋值、B 用 addEventListener、C 写内联箭头函数？请学生举手投票，再请代表上来点击对应的「投这一票」按钮。每点一次，该选项的票数加 1，下面的方块条形图会一格格填满，顶部“当前总票数”和“领先选项”也会实时刷新。可以重复投票（模拟刷票），点击「重新投票」或按 R 就能清空。投完票后带学生点评：A 的 onclick 只能绑一个而且会被覆盖；B 的 addEventListener 可以叠加多个监听器、还能解绑，是推荐写法；C 的内联箭头函数写起来顺手，但逻辑一复杂就不易读。也可以顺势说明：这个投票器本身就是用“点击 → 变量加 1 → 动态文本刷新”实现的。',
    goal: '通过实时计票的投票器，体验“点击事件 → 修改变量 → 动态文本与条形图刷新”的完整数据驱动流程，并投票选出更推荐的绑定方式。',
    points: [
      '每次点击投票按钮，对应变量加 1，票数、总票数与领先选项随之刷新。',
      '方块条形图用 10 格字符（■ / □）表达票数，是动态文本的巧妙用法。',
      'onclick 只能绑一个且会覆盖；addEventListener 可叠加多个监听器、可解绑。',
      '“事件 → 变量 → 视图”的闭环就是所有交互页面的核心。',
    ],
    question: '为什么这个投票器能实时刷新票数？它是靠重新加载页面吗？',
    answer: '不是。点击按钮时，事件回调里让对应变量加 1，运行时会把所有包含 {{变量}} 的文本重新求值，票数、总票数与领先提示就立刻变了，整个过程不需要刷新页面。',
    operation: '点击三张卡片里的「投这一票」按钮实时计票；点击「重新投票」或按 R 清空票数；按 F 切换全屏。',
    transition: '票投完了，下一页我们来做一个“选择题”：面对 50 行删除按钮，监听器该怎么绑？',
  });
  return p;
}

// ---------------------------------------------------------------- 25 情景分支决策（小游戏）

function buildScenePage(): Page {
  const p = page(
    'js30-scene',
    '事件情景分支',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'push', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p25-kicker', '情景决策 · CHOOSE YOUR PATH');
  const num = pageNum('p25-num', 25);
  const title = pageTitle('p25-title', '情景决策：列表有 50 行“删除”按钮，监听器怎么绑？', 1560, 52);
  const sub = pageSub('p25-sub', '面对同一个需求，三种写法带来不同的性能与维护成本。点击你的选择，看看这条分支会发生什么。', 1600, 40);

  const optionSpecs = [
    { key: 'A', x: 120, icon: 'list', badge: '方案 A', title: '逐个绑定', desc: '给 50 个删除按钮各绑一个 click 监听器。', tint: '#FFF0D2', accent: C.amberDeep },
    { key: 'B', x: 700, icon: 'layers', badge: '方案 B', title: '事件委托', desc: '在 ul 上绑 1 个监听器，用 closest(".del") 判断。', tint: '#E3F3FF', accent: C.skyDeep },
    { key: 'C', x: 1280, icon: 'edit', badge: '方案 C', title: 'onclick 属性', desc: '给每个按钮写 btn.onclick = deleteRow。', tint: '#EEF2FF', accent: C.violet },
  ] as const;

  const optionCards = optionSpecs.map((spec) => {
    const card = group(
      [
        shape('roundRect', { id: `p25-opt-${spec.key}-bg`, name: `方案 ${spec.key} 卡片底板`, x: 0, y: 0, width: 520, height: 250, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: '#C7D2E8', width: 2 }, shadow: cardShadow }),
        t({ id: `p25-opt-${spec.key}-badge`, name: `方案 ${spec.key} 徽标`, x: 36, y: 28, width: 140, height: 34, text: spec.badge, background: { type: 'solid', color: spec.tint }, radius: 17, padding: 4, style: { fontSize: 18, fontWeight: 700, color: spec.accent, align: 'center', valign: 'middle' } }),
        icon({ id: `p25-opt-${spec.key}-icon`, name: `方案 ${spec.key} 图标`, x: 36, y: 82, width: 60, height: 60, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 16 }),
        t({ id: `p25-opt-${spec.key}-title`, name: `方案 ${spec.key} 标题`, x: 112, y: 86, width: 380, height: 50, text: spec.title, style: { fontSize: 30, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
        t({ id: `p25-opt-${spec.key}-desc`, name: `方案 ${spec.key} 说明`, x: 36, y: 160, width: 448, height: 66, text: spec.desc, style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
      ],
      { id: `p25-opt-${spec.key}`, name: `方案 ${spec.key} 选择卡`, x: spec.x, y: 280, width: 520, height: 250 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    animate(card, 'hoverLift');
    return card;
  });

  const outcome = t({
    id: 'p25-outcome',
    name: '方案运行结果动态文本',
    x: 120,
    y: 556,
    width: 1680,
    height: 150,
    text: `{{js30_scene_choice == "A" ? "方案 A 的运行结果：能实现，但产生了 50 个监听器；新增行还要补绑、删除前要解绑，容易遗漏，性能与维护成本都高。" : js30_scene_choice == "B" ? "方案 B 的运行结果：只有 1 个监听器！event.target.closest('.del') 精准定位被点的删除按钮，动态新增的行自动生效——推荐做法。" : js30_scene_choice == "C" ? "方案 C 的运行结果：onclick 会被后一次赋值覆盖，同样需要逐个绑定；动态新增的行仍然会漏绑。" : "请点击上方任意一个方案，看看这条分支会产生什么结果。"}}`,
    background: { type: 'solid', color: '#EEF3FF' },
    radius: 22,
    padding: 20,
    style: { fontSize: 23, fontWeight: 500, color: C.indigo, lineHeight: 1.7, wrap: true, valign: 'middle' },
  });

  const successBadge = group(
    [
      shape('roundRect', { id: 'p25-success-bg', name: '最佳选择徽章底板', x: 0, y: 0, width: 1680, height: 100, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p25-success-icon', name: '最佳选择徽章图标', x: 24, y: 22, width: 56, height: 56, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p25-success-title', name: '最佳选择徽章标题', x: 96, y: 14, width: 1500, height: 38, text: '最佳选择！事件委托 = 1 个监听器 + 动态内容自动生效', style: { fontSize: 25, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p25-success-body', name: '最佳选择徽章正文', x: 96, y: 54, width: 1500, height: 36, text: '记住三步：父元素监听 → event.target.closest(".del") 找到按钮 → 找到对应 li 删除。', style: { fontSize: 19, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p25-success', name: '最佳选择徽章（初始隐藏）', x: 120, y: 722, width: 1680, height: 100, visible: false },
  );
  const warnBadge = group(
    [
      shape('roundRect', { id: 'p25-warn-bg', name: '可行但非最优提示底板', x: 0, y: 0, width: 1680, height: 100, radius: 24, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p25-warn-icon', name: '可行但非最优提示图标', x: 24, y: 22, width: 56, height: 56, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2 }),
      t({ id: 'p25-warn-title', name: '可行但非最优提示标题', x: 96, y: 14, width: 1500, height: 38, text: '可以运行，但不是最优解', style: { fontSize: 25, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p25-warn-body', name: '可行但非最优提示正文', x: 96, y: 54, width: 1500, height: 36, text: '点击方案 B（事件委托）看看如何用 1 个监听器解决同样的问题。', style: { fontSize: 19, fontWeight: 500, color: '#6B4A10', valign: 'middle' } }),
    ],
    { id: 'p25-warn', name: '可行但非最优提示（初始隐藏）', x: 120, y: 722, width: 1680, height: 100, visible: false },
  );
  const confettiEffect = effect({ id: 'p25-confetti', name: '最佳选择彩带特效', x: 120, y: 250, width: 1680, height: 560, kind: 'confetti', colors: [C.sky, C.amber, C.emerald, C.violetLight, '#FFFFFF'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  const choose = (key: 'A' | 'B' | 'C'): Action[] => {
    const common: Action[] = [act.audio('js30-asset-click', false), act.setVar('js30_scene_choice', key)];
    if (key === 'B') {
      return [...common, act.show('p25-success', 'pop'), act.hide('p25-warn', 'fade'), act.show('p25-confetti', 'none'), act.audio('js30-asset-success', false)];
    }
    return [...common, act.show('p25-warn', 'rise'), act.hide('p25-success', 'fade'), act.hide('p25-confetti', 'none')];
  };
  optionCards.forEach((card, i) => interact(card, 'click', choose(optionSpecs[i].key)));

  const resetScene = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_scene_choice', ''),
    act.hide('p25-success', 'fade'),
    act.hide('p25-warn', 'fade'),
    act.hide('p25-confetti', 'none'),
  ];
  const resetBtn = amberBtn({ id: 'p25-reset', name: '重新选择按钮', label: '重新选择', x: 1480, y: 862, width: 300, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 22 });
  interact(resetBtn, 'click', resetScene());
  withClickPop(resetBtn);

  const hint = t({ id: 'p25-hint', x: 700, y: 874, width: 740, height: 34, text: '点击任意方案卡片查看分支结果；选择 B 会得到最佳选择徽章与彩带。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p25', 'js30-match', '继续：综合挑战', { y: 862, ctaWidth: 380 });
  const footer = pageFooter('p25-footer', 25, '情景分支决策');

  add(p, kicker, num, title, sub, ...optionCards, outcome, successBadge, warnBadge, confettiEffect, resetBtn, prev, cta, hint, footer);

  interact(p, 'keyDown', resetScene(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  optionCards.forEach((card, i) => enter(card, 'riseIn', 240 + i * 70, 580));
  enter(outcome, 'riseIn', 460, 600);
  enter(resetBtn, 'riseIn', 520);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 780);
  enter(footer, 'fadeIn', 860, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是一个情景决策练习：需求是“列表里有 50 行，每行都有一个删除按钮，点击后删除这一行”，你会怎么绑监听器？请学生先独立想一想，再点击自己支持的方案卡片。方案 A 逐个绑定：能实现，但要绑 50 个监听器，新增行还要补绑、删除前要解绑，容易遗漏；方案 B 事件委托：在 ul 上只绑 1 个监听器，用 event.target.closest(".del") 找到被点的删除按钮，再找到对应的 li 删除，动态新增的行自动生效——这是最佳选择，会弹出最佳选择徽章并撒彩带；方案 C onclick 属性：会被后一次赋值覆盖，同样需要逐个绑定。可以追问：如果页面上有 3 个不同的列表，事件委托的监听器会变成几个？——每个列表一个，仍然是很少的数量。',
    goal: '能在真实需求下比较不同事件绑定方案的优劣，说出事件委托在性能与可维护性上的优势，并写出核心代码思路。',
    points: [
      '逐个绑定：监听器数量随行数线性增长，新增 / 删除行都要维护监听器。',
      '事件委托：父元素 1 个监听器 + event.target.closest(".del")，动态新增行自动生效。',
      'onclick 赋值会被覆盖，也无法叠加多个监听器。',
      '选择 B 会触发分支反馈：最佳选择徽章 + 彩带，其余方案给出改进提示。',
    ],
    question: '用事件委托实现删除时，除了 closest(".del")，还需要做哪一步判断？',
    answer: '还要确认找到的按钮确实属于当前列表（例如用 list.contains(btn)），并找到它所在的行（btn.closest("li")），确认存在后再执行删除；点击列表空白处时 closest 返回 null，应直接 return。',
    operation: '点击三张方案卡片查看不同的分支结果；选择方案 B 会得到最佳选择徽章与彩带；点击「重新选择」或按 R 复位；按 F 切换全屏。',
    transition: '方案选完了，下一页把前面的事件知识串起来做综合挑战：连线配对 + 拖拽排序。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 综合挑战：匹配与排序

function buildMatchPage(): Page {
  const p = page(
    'js30-match',
    '综合挑战：匹配与排序',
    { type: 'gradient', color: C.paper, color2: '#E9EFFB', angle: 160 },
    { type: 'flip', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p26-kicker', '综合挑战 · MATCH & ORDER');
  const num = pageNum('p26-num', 26);
  const title = pageTitle('p26-title', '综合挑战：把事件与触发时机连起来，再排好委托步骤');
  const sub = pageSub('p26-sub', '左边连线：把 4 个常见事件与它们的触发时机配对；右边排序：把事件委托的实现步骤拖成正确顺序。', 1600, 40);

  const eventMatch = matching({
    id: 'p26-match',
    name: '事件与触发时机连线配对',
    x: 120,
    y: 270,
    width: 820,
    height: 480,
    prompt: '连线：把「事件」与对应的「触发时机」连起来',
    leftTitle: '事件',
    rightTitle: '触发时机',
    pairs: [
      { id: 'p26-match-1', left: 'click', right: '鼠标按下并松开时' },
      { id: 'p26-match-2', left: 'input', right: '输入框内容每次变化时' },
      { id: 'p26-match-3', left: 'submit', right: '表单被提交时' },
      { id: 'p26-match-4', left: 'keydown', right: '用户按下键盘按键时' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'js30_match_event',
    explanation: 'click 在点击完成时触发；input 在内容每次变化时触发；submit 在表单提交时触发；keydown 在按下按键时触发；change 则在失焦且值改变后触发。',
    correctText: '四组事件配对全对！事件与触发时机一一对应。',
    wrongText: '还有事件没配对正确，再想想它在什么时机触发。',
    style: {
      promptColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#EEF3FF',
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      accent: C.violet,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const delegateSort = sortable({
    id: 'p26-sort',
    name: '事件委托实现步骤排序',
    x: 980,
    y: 270,
    width: 820,
    height: 480,
    prompt: '排序：事件委托的实现步骤（由先到后）',
    items: [
      { id: 'p26-sort-1', text: '在父元素 ul 上调用 addEventListener("click", handler)' },
      { id: 'p26-sort-2', text: '在 handler 中读取 event.target' },
      { id: 'p26-sort-3', text: '用 closest("li") 找到真正的列表项，找不到就 return' },
      { id: 'p26-sort-4', text: '对目标项执行删除、切换等业务操作' },
    ],
    correctOrder: ['p26-sort-1', 'p26-sort-2', 'p26-sort-3', 'p26-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'js30_sort_delegate',
    explanation: '事件委托四步：父元素监听 → 读取 event.target → closest 定位 → 业务处理。',
    correctText: '顺序正确！父元素监听 → event.target → closest → 业务处理。',
    wrongText: '顺序还不对：先绑监听，再读取事件目标，然后定位，最后处理。',
    style: {
      promptColor: C.indigo,
      itemBg: C.card,
      itemBorder: '#C7D2E8',
      itemTextColor: '#26304A',
      activeBg: '#EEF3FF',
      activeBorder: C.sky,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      accent: C.violet,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const tipBtn = ghostBtn({ id: 'p26-tip-btn', name: '看思路提示按钮', label: '看思路提示', x: 1556, y: 806, width: 244, height: 56, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  interact(tipBtn, 'click', [act.audio('js30-asset-click', false), act.toggle('p26-tip', 'rise')]);
  withClickPop(tipBtn);
  const tipCard = group(
    [
      shape('roundRect', { id: 'p26-tip-bg', name: '思路提示底板', x: 0, y: 0, width: 1410, height: 70, radius: 18, fill: { type: 'solid', color: '#EEF6FF' }, stroke: { color: C.sky, width: 2 } }),
      icon({ id: 'p26-tip-icon', name: '思路提示图标', x: 14, y: 17, width: 36, height: 36, icon: 'lightbulb', color: C.skyDeep, strokeWidth: 2.1 }),
      t({ id: 'p26-tip-text', name: '思路提示文字', x: 58, y: 10, width: 1340, height: 50, text: '思路：委托 = 父元素监听 + event.target + closest 判断 + 业务处理；父元素监听让新增子项自动获得点击响应。', style: { fontSize: 18, fontWeight: 500, color: '#1F3A5C', valign: 'middle', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p26-tip', name: '思路提示卡（初始隐藏）', x: 120, y: 800, width: 1410, height: 70, visible: false },
  );

  const hint = t({ id: 'p26-hint', x: 700, y: 916, width: 700, height: 34, text: '两题做完后，说一说为什么事件委托能减少监听器数量。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p26', 'js30-ch-debug', '继续：调试交付', { y: 904, ctaWidth: 380 });
  const footer = pageFooter('p26-footer', 26, '综合挑战：匹配与排序');

  add(p, kicker, num, title, sub, eventMatch, delegateSort, tipBtn, tipCard, prev, cta, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(eventMatch, 'slideInLeft', 230, 600);
  enter(delegateSort, 'slideInRight', 300, 600);
  enter(tipBtn, 'riseIn', 560);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 740);
  enter(hint, 'fadeIn', 790);
  enter(footer, 'fadeIn', 860, 420);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是综合挑战，左边连线、右边排序。先做连线：click 对应“鼠标按下并松开时”，input 对应“输入框内容每次变化时”，submit 对应“表单被提交时”，keydown 对应“用户按下键盘按键时”。可以提醒：change 是失焦且值改变后才触发，这也是它和 input 最大的区别。再做排序：事件委托的正确步骤是，先在父元素 ul 上调用 addEventListener("click", handler)，在 handler 里读取 event.target，用 closest("li") 找到真正的列表项、找不到就 return，最后对目标项执行业务操作。两题都会即时结算并记录成绩；卡住时可以点「看思路提示」。做完请学生用自己的话说一遍：为什么事件委托能减少监听器数量？',
    goal: '在综合任务中同时检验“事件与触发时机”的对应关系与事件委托的实现步骤，做到能说会写。',
    points: [
      'click、input、submit、keydown 的触发时机各不相同，change 在失焦且值改变后才触发。',
      '事件委托四步：父元素监听 → 读取 event.target → closest 定位 → 业务处理。',
      '父元素监听让动态新增的子元素自动获得点击响应，监听器数量从 N 降到 1。',
      '两题均即时判分并记录成绩，按 R 可以重置重做。',
    ],
    question: '如果把 delete 功能改成“点击后先弹确认，再删除”，事件委托的写法需要大改吗？',
    answer: '不需要大改。在委托回调里找到对应的 li 后，先调用 confirm("确定删除吗？")，用户确认后再执行 li.remove()；监听器仍然只有父元素上的一个，新增逻辑也只是多了一层条件判断。',
    operation: '在左侧连线配对中点选左右项完成配对；在右侧拖拽 4 个步骤排好顺序；点「看思路提示」查看思路；按 R 重置两题，按 F 切换全屏。',
    transition: '综合挑战过关了，最后进入第 7 章：调试与交付，看看写好的代码怎么排错上线。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 第 07 章 调试交付（章节页）

function buildChapterDebugPage(): Page {
  const p = page(
    'js30-ch-debug',
    '第七站 · 调试交付',
    { type: 'gradient', color: C.indigoDeep, color2: '#1B2458', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p27-halo', name: '章节光晕', x: 1120, y: 80, width: 660, height: 660, fill: { type: 'solid', color: C.violet, opacity: 0.16 } });
  const deco = icon({ id: 'p27-deco', name: '章节装饰 · 芯片', x: 1300, y: 120, width: 320, height: 320, icon: 'cpu', color: '#4B45A8', strokeWidth: 1.4 });
  const spark = icon({ id: 'p27-spark', name: '章节星光', x: 1008, y: 704, width: 56, height: 56, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });

  const kicker = t({ id: 'p27-kicker', x: 120, y: 96, width: 760, height: 40, text: 'CHAPTER 07 · 调试交付', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p27-num', 27, C.onDarkMuted);
  const bigIndex = t({ id: 'p27-index', name: '章节大序号', x: 116, y: 176, width: 420, height: 220, text: '07', opacity: 0.3, style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 } });
  const title = t({ id: 'p27-title', name: '章节标题', x: 120, y: 386, width: 760, height: 124, text: '调试交付', style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 } });
  const ruleLine = shape('rect', { id: 'p27-rule', name: '标题引导线', x: 126, y: 536, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.sky } });
  const subtitle = t({ id: 'p27-sub', name: '章节副标题', x: 200, y: 510, width: 820, height: 54, text: '排错、性能与上线前自检', style: { fontSize: 32, fontWeight: 600, color: C.sky, valign: 'middle', letterSpacing: 1 } });
  const desc = t({
    id: 'p27-desc',
    name: '章节导语',
    x: 124,
    y: 584,
    width: 760,
    height: 112,
    text: '代码写完只是开始。这一站学会看控制台报错、用断点定位问题、估算事件绑定的性能成本，再完成一份上线前自检清单，为全课收尾。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFD6F5', lineHeight: 1.78, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', { id: 'p27-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 340, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p27-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'cpu', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 16 }),
      t({ id: 'p27-mission-title', name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: 'DOM 任务 · 三件实操', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p27-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 210, text: '① 找出并修好点赞计数器里的 3 个 bug；\n② 说出逐个绑定与事件委托的性能差距；\n③ 完成上线前自检清单，给全课收个尾。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p27-mission', name: '本关任务卡', x: 1060, y: 292, width: 720, height: 340 },
  );

  const hsConsole = hotspot({ id: 'p27-hs-console', name: '热点 · 控制台', x: 148, y: 752, width: 48, height: 48, label: '控制台', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 340, tip: '控制台（Console）会显示报错信息与所在行号。先看第一条红色报错，再顺着调用栈找到出错的代码行。' });
  const hsBreak = hotspot({ id: 'p27-hs-break', name: '热点 · 断点', x: 420, y: 752, width: 48, height: 48, label: '断点', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 340, tip: '在开发者工具的 Sources 面板点击行号设断点，刷新后逐行执行，可以查看每个变量的实时值，比反复 console.log 更高效。' });
  const hsNetwork = hotspot({ id: 'p27-hs-network', name: '热点 · 网络面板', x: 692, y: 752, width: 48, height: 48, label: '网络面板', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 340, tip: 'Network 面板记录每个请求的状态码、耗时与返回内容；接口 404、500、跨域失败或资源加载慢，都在这里排查。' });

  const cta = btn({ id: 'p27-cta', name: '开始调试闯关按钮', x: 120, y: 848, width: 400, height: 70, label: '开始：调试闯关', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { background: C.amber, hoverBackground: '#FFD166', textColor: '#2A1A00', fontSize: 26, fontWeight: 800, radius: 35, borderColor: C.amber, paddingX: 28 } });
  interact(cta, 'click', [act.goto('js30-debug')]);
  withClickPop(cta);
  const skip = btn({ id: 'p27-skip', name: '直通上线自检按钮', x: 544, y: 854, width: 300, height: 58, label: '直通上线自检', icon: 'shield', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.sky, borderWidth: 2, paddingX: 20 } });
  interact(skip, 'click', [act.goto('js30-quality')]);
  withClickPop(skip);

  const hint = t({ id: 'p27-hint', x: 880, y: 866, width: 860, height: 34, text: '点击三个热点认识控制台、断点与网络面板，再选路线进入最后一关。', style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' } });
  const footer = pageFooter('p27-footer', 27, '第 07 章 · 调试交付', '#8E96C2');

  add(p, halo, deco, spark, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsConsole, hsBreak, hsNetwork, cta, skip, hint, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(bigIndex, 'zoomIn', 110, 620);
  enter(title, 'riseIn', 180, 640);
  enter(ruleLine, 'wipeIn', 330, 520);
  enter(subtitle, 'riseIn', 360);
  enter(desc, 'fadeIn', 420);
  enter(mission, 'slideInRight', 340, 640);
  enter(hsConsole, 'pop', 620);
  enter(hsBreak, 'pop', 670);
  enter(hsNetwork, 'pop', 720);
  enter(cta, 'zoomIn', 700);
  enter(skip, 'zoomIn', 750);
  enter(hint, 'fadeIn', 800);
  enter(footer, 'fadeIn', 900, 420);
  loop(halo, 'pulseLoop', 0, 5200);
  loop(deco, 'sway', 240, 6400);
  loop(spark, 'float', 480, 5600);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入最后一章“调试交付”。先读任务卡：修好点赞计数器的 3 个 bug、说出绑定方式的性能差距、完成上线前自检清单。再依次点开左下三个热点：控制台（Console）会显示报错和所在行号，先看第一条红色报错，再顺着调用栈找代码；断点在开发者工具的 Sources 面板里，点行号即可设置，刷新后能逐行执行、查看每个变量的实时值；网络面板（Network）记录每个请求的状态码、耗时和返回内容，接口 404、500、跨域失败都靠它排查。可以请学生回忆：遇到报错时，第一件事应该是把错误信息读一遍，而不是盲目改代码。最后选路线：进入调试闯关，或直通上线自检。',
    goal: '认识控制台、断点与网络面板三大调试工具的用途与使用顺序，建立“先读报错、再定位、后修改”的排错习惯。',
    points: [
      '控制台显示报错信息与行号，先看第一条红色报错，再顺着调用栈定位代码。',
      '在 Sources 面板点击行号设断点，刷新后逐行执行，查看变量实时值。',
      'Network 面板查看请求状态码、耗时与返回内容，排查 404、500 与跨域问题。',
      '本关路线：调试闯关 → 安全与性能自检 → 课堂小结与行动。',
    ],
    question: '页面点击按钮没反应，而且控制台一片空白，你会先排查什么？',
    answer: '先确认事件是否真的绑上：检查选择器是否选中了元素、addEventListener 是否执行到、事件名拼写是否正确；再在回调第一行加 console.log 或断点验证是否进入回调。控制台没报错不等于代码没问题，也可能根本没执行到。',
    operation: '点击三个热点查看控制台、断点与网络面板的用途；点击「开始：调试闯关」进入第 28 页，或点击「直通上线自检」跳到第 29 页；按 F 切换全屏。',
    transition: '进入第 7 章第一页：动手修好一段带 3 个 bug 的点赞计数器。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 调试闯关

function buildDebugPage(): Page {
  const p = page(
    'js30-debug',
    '调试闯关',
    { type: 'gradient', color: C.paper, color2: '#E9F0FC', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p28-kicker', '调试闯关 · BUG HUNT');
  const num = pageNum('p28-num', 28);
  const title = pageTitle('p28-title', '调试闯关：修好这枚点赞计数器');
  const sub = pageSub('p28-sub', '这段代码藏着 3 个常见 bug：选择器参数写错、计数写成 =+、监听器套在回调里。读完线索，填好两空再点「检查修复」。', 1600, 40);

  const bugCode = codeBlock({
    id: 'p28-code',
    name: '带 Bug 的点赞计数器代码块',
    x: 120,
    y: 270,
    width: 880,
    height: 330,
    language: 'javascript',
    filename: 'like.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 6, 8],
    code: [
      "let count = '0';",
      "const likeBtn = document.getElementById('#like');   // bug ①",
      "const countEl = document.querySelector('#count');",
      '',
      "likeBtn.addEventListener('click', function () {",
      '  count =+ 1;                                        // bug ②',
      '  countEl.textContent = count;',
      "  likeBtn.addEventListener('click', logAgain);       // bug ③",
      '});',
      '',
      "function logAgain() { console.log('又绑了一个监听器'); }",
    ].join('\n'),
    style: { background: C.codeBg, headerBg: C.codeHead, headerColor: '#A9C4E8', textColor: '#E4ECF9', lineNumberColor: '#4E6A91', accent: C.amber, fontSize: 15, lineHeight: 1.6, radius: 16, padding: 14 },
    shadow: cardShadow,
  });

  const bugBlank = fillBlank({
    id: 'p28-blank',
    name: '调试闯关填空题',
    x: 120,
    y: 606,
    width: 880,
    height: 364,
    prefix: '填空 · 修复两处关键 bug',
    question: `Bug ①：把 document.getElementById('#like') 的参数改成 ____（不要带 #）；Bug ②：把 count =+ 1; 改成 count ____ 1; 才能正确累加。`,
    blanks: [
      { id: 'p28-blank-1', label: '第 1 空 · getElementById 的参数', placeholder: '如：like', answers: ['like', "'like'", '"like"'], width: 150 },
      { id: 'p28-blank-2', label: '第 2 空 · 正确的累加运算符', placeholder: '如：+=', answers: ['+=', '= +'], width: 150 },
    ],
    explanation: 'getElementById 接收纯 id 字符串，不要带 #（想写 #like 请改用 querySelector）；count =+ 1 会被解析成 count = +1，永远只赋成 1，正确写法是 count += 1；另外 addEventListener 不能写在点击回调里，否则每点一次都会再绑一个新监听器。',
    correctText: '两空全对！选择器参数不带 #，累加要用 +=，监听器只绑一次。',
    wrongText: '再检查一下：getElementById 的参数要不要带 #？累加运算符是 += 还是 =+？',
    variableName: 'js30_blank_debug',
    style: {
      questionColor: C.indigo,
      textColor: '#26304A',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F4F7FE',
      inputBorder: '#C7D2E8',
      focusColor: C.skyDeep,
      accent: C.violet,
      correctColor: C.emeraldDeep,
      wrongColor: '#D9534F',
      fontSize: 18,
      questionSize: 20,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const hint = t({ id: 'p28-hint', x: 1040, y: 954, width: 760, height: 30, text: '先点右侧三个热点看线索，填好两空后按「检查修复」；按 R 重置本页，按 F 切换全屏。', style: { fontSize: 18, color: C.muted, valign: 'middle' } });

  const bugTimer = timer({
    id: 'p28-timer',
    name: '调试限时 60 秒计时器',
    x: 1040,
    y: 270,
    width: 760,
    height: 140,
    mode: 'countdown',
    duration: 60,
    autoStart: true,
    showControls: true,
    finishedText: '时间到！别急，先看线索再慢慢排查。',
    style: { color: C.indigo, bg: C.card, borderColor: C.rule, accent: C.amber, fontSize: 22, radius: 20 },
  });

  const clueGroup = group(
    [
      shape('roundRect', { id: 'p28-clues-bg', name: '线索卡底板', x: 0, y: 0, width: 760, height: 244, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p28-clues-icon', name: '线索卡图标', x: 22, y: 16, width: 36, height: 36, icon: 'search', color: C.skyDeep, strokeWidth: 2.1 }),
      t({ id: 'p28-clues-title', name: '线索卡标题', x: 66, y: 14, width: 640, height: 40, text: '线索卡 · 点开三个热点排查 bug', style: { fontSize: 22, fontWeight: 700, color: C.indigo, valign: 'middle' } }),
      t({ id: 'p28-clues-html', name: '线索卡 HTML 片段', x: 24, y: 52, width: 712, height: 28, text: 'HTML：<button id="like">点赞</button> <span id="count">0</span>', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' } }),
      t({ id: 'p28-clues-q1', name: '线索问题 1', x: 250, y: 458, width: 470, height: 32, text: 'getElementById 的参数要不要带 #？', style: { fontSize: 17, color: C.body, valign: 'middle' } }),
      t({ id: 'p28-clues-q2', name: '线索问题 2', x: 250, y: 530, width: 470, height: 32, text: 'count =+ 1 与 count += 1 有什么区别？', style: { fontSize: 17, color: C.body, valign: 'middle' } }),
      t({ id: 'p28-clues-q3', name: '线索问题 3', x: 250, y: 602, width: 470, height: 32, text: 'addEventListener 应该写在哪里？', style: { fontSize: 17, color: C.body, valign: 'middle' } }),
    ],
    { id: 'p28-clues', name: '线索卡', x: 1040, y: 424, width: 760, height: 244 },
  );

  const hsBug1 = hotspot({ id: 'p28-hs-1', name: '热点 · bug ① 选择器', x: 1068, y: 452, width: 44, height: 44, label: 'bug ① 选择器', labelColor: C.indigo, labelPosition: 'right', color: C.sky, pulse: true, tipWidth: 420, tip: 'getElementById 接收的是纯 id 字符串，不要带 #；如果想保留 #like 的写法，请改用 querySelector("#like")。' });
  const hsBug2 = hotspot({ id: 'p28-hs-2', name: '热点 · bug ② 计数', x: 1068, y: 524, width: 44, height: 44, label: 'bug ② 计数', labelColor: C.indigo, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 420, tip: 'count =+ 1 会被浏览器解析成 count = +1，每次点击都把 count 赋成 1，而不是累加；正确的累加写法是 count += 1。' });
  const hsBug3 = hotspot({ id: 'p28-hs-3', name: '热点 · bug ③ 监听器', x: 1068, y: 596, width: 44, height: 44, label: 'bug ③ 监听器', labelColor: C.indigo, labelPosition: 'right', color: C.pink, pulse: true, tipWidth: 420, tip: '把 addEventListener 写进点击回调里，每点一次就会再绑一个新监听器；应把它移到回调外面，只在初始化时绑一次。' });

  const bugStatus = t({
    id: 'p28-status',
    name: '修复状态动态文本',
    x: 1040,
    y: 676,
    width: 760,
    height: 38,
    text: `修复状态：{{js30_blank_debug == "1" ? "两处填空已正确，点「检查修复」验证成果" : "还在排查中，填完两空后点「检查修复」"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.skyDeep, valign: 'middle' },
  });

  const checkBtn = primaryBtn({ id: 'p28-check', name: '检查修复按钮', label: '检查修复', x: 1040, y: 720, width: 300, height: 56, icon: 'check', iconPosition: 'left', fontSize: 23 });
  interact(checkBtn, 'click', [
    act.audio('js30-asset-click', false),
    act.branch(
      when('js30_blank_debug', 'eq', '1'),
      [act.audio('js30-asset-success', false), act.hide('p28-toast', 'fade'), act.show('p28-win', 'pop'), act.show('p28-confetti', 'none')],
      [act.audio('js30-asset-alert', false), act.hide('p28-win', 'fade'), act.hide('p28-confetti', 'none'), act.show('p28-toast', 'rise')],
    ),
  ]);
  withClickPop(checkBtn);

  const resetDebug = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_blank_debug', ''),
    act.hide('p28-win', 'fade'),
    act.hide('p28-toast', 'fade'),
    act.hide('p28-confetti', 'none'),
    act.resetPage(),
  ];
  const resetBtn = ghostBtn({ id: 'p28-reset', name: '重置闯关按钮', label: '重置', x: 1360, y: 720, width: 180, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  interact(resetBtn, 'click', resetDebug());
  withClickPop(resetBtn);
  const keyHint = t({ id: 'p28-keyhint', x: 1556, y: 732, width: 244, height: 32, text: 'R 重置 · F 全屏', style: { fontSize: 18, color: C.muted, valign: 'middle' } });

  const winBanner = group(
    [
      shape('roundRect', { id: 'p28-win-bg', name: '修复成功横幅底板', x: 0, y: 0, width: 760, height: 90, radius: 20, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p28-win-icon', name: '修复成功图标', x: 18, y: 17, width: 56, height: 56, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p28-win-title', name: '修复成功标题', x: 88, y: 8, width: 650, height: 34, text: '修复成功！3 个 bug 全部排除', style: { fontSize: 23, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p28-win-body', name: '修复成功要点', x: 88, y: 42, width: 660, height: 38, text: "① getElementById('like') 不带 # ② 用 += 累加 ③ 监听器只绑一次", style: { fontSize: 17, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p28-win', name: '修复成功横幅（初始隐藏）', x: 1040, y: 786, width: 760, height: 90, visible: false },
  );
  const toast = group(
    [
      shape('roundRect', { id: 'p28-toast-bg', name: '未修复提示底板', x: 0, y: 0, width: 760, height: 90, radius: 20, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: C.amber, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p28-toast-icon', name: '未修复提示图标', x: 18, y: 17, width: 56, height: 56, icon: 'warning', color: C.amberDeep, strokeWidth: 2.2 }),
      t({ id: 'p28-toast-title', name: '未修复提示标题', x: 88, y: 8, width: 650, height: 34, text: '还没修对，再排查一下', style: { fontSize: 23, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p28-toast-body', name: '未修复提示正文', x: 88, y: 42, width: 660, height: 38, text: '看看三个热点：参数要不要带 #？=+ 是不是写错了？监听器该放哪？', style: { fontSize: 17, fontWeight: 500, color: '#6B4A10', valign: 'middle' } }),
    ],
    { id: 'p28-toast', name: '未修复提示（初始隐藏）', x: 1040, y: 786, width: 760, height: 90, visible: false },
  );
  const bugConfetti = effect({ id: 'p28-confetti', name: '修复成功彩带', x: 120, y: 250, width: 1680, height: 620, kind: 'confetti', colors: [C.sky, C.amber, C.emerald, C.violetLight, '#FFFFFF'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  const { prev, cta } = navRow('p28', 'js30-quality', '继续：上线自检', { y: 890, ctaWidth: 360, prevX: 1040 });
  const footer = pageFooter('p28-footer', 28, '调试闯关');

  add(p, kicker, num, title, sub, bugCode, bugBlank, hint, bugTimer, clueGroup, hsBug1, hsBug2, hsBug3, bugStatus, checkBtn, resetBtn, keyHint, winBanner, toast, bugConfetti, prev, cta, footer);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  enter(bugCode, 'slideInLeft', 230, 600);
  enter(bugBlank, 'riseIn', 300, 600);
  enter(hint, 'fadeIn', 420);
  enter(bugTimer, 'slideInRight', 240, 600);
  enter(clueGroup, 'slideInRight', 320, 600);
  enter(hsBug1, 'pop', 480);
  enter(hsBug2, 'pop', 530);
  enter(hsBug3, 'pop', 580);
  enter(bugStatus, 'fadeIn', 640);
  enter(checkBtn, 'zoomIn', 660);
  enter(resetBtn, 'riseIn', 680);
  enter(keyHint, 'fadeIn', 700);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 720);
  enter(footer, 'fadeIn', 760, 420);

  interact(p, 'keyDown', resetDebug(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是调试闯关：左边 like.js 里藏着 3 个 bug，请学生对照 HTML——button#like 与 span#count——先自己找一找，再依次点开右侧线索卡里的三个热点。bug ①：document.getElementById("#like") 带上了 #，getElementById 只接收纯 id 字符串，应改成 "like"（或者改用 querySelector("#like")）。bug ②：count =+ 1 被浏览器解析成 count = +1，每次点击都把 count 赋值为 1，而不是累加，应写成 count += 1。bug ③：把 addEventListener 写进了点击回调内部，每点一次都会再绑一个新监听器，应移到回调外面，只在初始化时绑一次。看完线索，把右侧填空题的两空填好——第一空 like（不带 #），第二空 +=——再点「检查修复」：两空都对会出现修复成功横幅和彩带，没对会提示继续排查。页面还有 60 秒倒计时计时器，可以组织小组限时比赛。',
    goal: '能读懂初学者最常见的三类 DOM 与事件 bug（选择器参数、=+ 与 += 混淆、回调内重复绑定监听器），并用填空方式写出正确修复。',
    points: [
      'getElementById 的参数是纯 id，不带 #；带 # 的写法属于 querySelector。',
      'count =+ 1 等价于 count = +1，永远赋值为 1；累加要用 count += 1。',
      'addEventListener 写在点击回调里会重复绑定，应移到回调外只绑一次。',
      '调试顺序：先读代码与 HTML 找线索，再填修复，最后用「检查修复」验证。',
    ],
    question: '如果 bug ③ 没有修，连续点击 5 次点赞按钮，控制台会打印几次“又绑了一个监听器”？',
    answer: '第 1 次点击后绑了第 2 个监听器；第 2 次点击时两个监听器各绑一次，变成 4 个……以此类推，监听器数量翻倍增长；日志会分别打印 0、1、2、3……次，总次数是 0+1+2+3+4=10 次（若从第 1 次点击起算），而且监听器数量会迅速膨胀。',
    operation: '依次点击右侧线索卡上的三个热点查看 bug 原因；在左侧填空题输入两空答案并提交；点击「检查修复」查看结果；点击「重置」或按 R 重置本页，按 F 切换全屏。',
    transition: 'bug 修好了，下一页做上线前的最后一道关：安全与性能自检。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 安全与性能自检

function buildQualityPage(): Page {
  const p = page(
    'js30-quality',
    '安全与性能自检',
    { type: 'gradient', color: C.paper, color2: C.paperDeep, angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p29-kicker', '上线自检 · SHIP CHECKLIST');
  const num = pageNum('p29-num', 29);
  const title = pageTitle('p29-title', '上线前自检：安全、性能与无障碍');
  const sub = pageSub('p29-sub', '功能做完不代表可以上线。点开四张风险卡看避坑要点，再逐项点击确认三条上线自检，进度会记录你的完成度。', 1600, 40);

  const riskSpecs = [
    {
      id: 'p29-flip-xss',
      name: '风险卡 · XSS 注入',
      front: { title: 'XSS 注入', body: '把用户输入直接拼进 innerHTML，会发生什么？', background: C.indigo, color: C.onDark, accent: C.coral },
      back: { title: '改用 textContent', body: '用户输入一律当纯文本渲染；必须插 HTML 时先转义，或用 DOMPurify 等库清洗后再写入。', background: C.card, color: C.ink, accent: C.coral },
    },
    {
      id: 'p29-flip-leak',
      name: '风险卡 · 监听器泄漏',
      front: { title: '监听器泄漏', body: '元素已经删掉了，监听器却还留在内存里？', background: C.indigoSoft, color: C.onDark, accent: C.amber },
      back: { title: '具名函数 + 及时解绑', body: '把回调提成具名函数，removeEventListener 解绑；列表交互优先用事件委托，只留 1 个监听器。', background: C.card, color: C.ink, accent: C.amberDeep },
    },
    {
      id: 'p29-flip-perf',
      name: '风险卡 · 性能抖动',
      front: { title: '性能抖动', body: '每次滚动都查询 DOM、反复改样式，页面会怎样？', background: C.skyDeep, color: C.onDark, accent: C.amber },
      back: { title: '缓存引用 + 批量更新', body: '把查询结果缓存在变量里，多次读取、一次写入，并配合 requestAnimationFrame 合并页面更新。', background: C.card, color: C.ink, accent: C.skyDeep },
    },
    {
      id: 'p29-flip-a11y',
      name: '风险卡 · 无障碍缺失',
      front: { title: '无障碍缺失', body: '只能用鼠标点击，键盘用户按不动怎么办？', background: C.violet, color: C.onDark, accent: C.skyLight },
      back: { title: '键盘可达 + 清晰反馈', body: '用 button 等语义标签并监听 keydown，保留焦点样式，每次操作都有视觉或声音反馈。', background: C.card, color: C.ink, accent: C.violet },
    },
  ];
  const riskFlips = riskSpecs.map((spec, i) =>
    flip({
      id: spec.id,
      name: spec.name,
      x: 120 + i * 420,
      y: 266,
      width: 400,
      height: 300,
      radius: 24,
      titleSize: 26,
      bodySize: 18,
      hint: '点击翻面看避坑要点',
      shadow: cardShadow,
      front: spec.front,
      back: spec.back,
    }),
  );

  const checkDefs = [
    { n: 1, x: 120, badgeX: 588, label: '① 渲染用户输入：textContent', icon: 'shield' },
    { n: 2, x: 680, badgeX: 1148, label: '② 监听器只绑需要的数量', icon: 'link' },
    { n: 3, x: 1240, badgeX: 1708, label: '③ 交互支持键盘 + 有反馈', icon: 'keyboard' },
  ] as const;

  const checkBtns: ButtonNode[] = [];
  const checkBadges: SceneNode[] = [];
  checkDefs.forEach((def) => {
    const varName = `js30_check_${def.n}`;
    const checkButton = ghostBtn({ id: `p29-check-${def.n}`, name: `自检项 ${def.n} 按钮`, label: def.label, x: def.x, y: 590, width: 460, height: 64, icon: def.icon, iconPosition: 'left', fontSize: 21 });
    interact(checkButton, 'click', [
      act.audio('js30-asset-click', false),
      act.branch(
        when(varName, 'eq', '0'),
        [act.setVar(varName, '1'), act.addVar('js30_check_done', '1'), act.show(`p29-badge-${def.n}`, 'pop')],
        [act.setVar(varName, '0'), act.addVar('js30_check_done', '-1'), act.hide(`p29-badge-${def.n}`, 'fade')],
      ),
    ]);
    withClickPop(checkButton);
    checkBtns.push(checkButton);
    checkBadges.push(
      group(
        [
          shape('ellipse', { id: `p29-badge-${def.n}-bg`, name: `自检徽章 ${def.n} 底板`, x: 0, y: 0, width: 52, height: 52, fill: { type: 'solid', color: C.emerald }, stroke: { color: '#FFFFFF', width: 3 }, shadow: softShadow }),
          icon({ id: `p29-badge-${def.n}-icon`, name: `自检徽章 ${def.n} 对勾`, x: 11, y: 11, width: 30, height: 30, icon: 'check', color: '#FFFFFF', strokeWidth: 3 }),
        ],
        { id: `p29-badge-${def.n}`, name: `自检完成徽章 ${def.n}（初始隐藏）`, x: def.badgeX, y: 596, width: 52, height: 52, visible: false },
      ),
    );
  });

  const checkCount = t({
    id: 'p29-count',
    name: '自检确认计数动态文本',
    x: 120,
    y: 682,
    width: 880,
    height: 46,
    text: `已确认 {{js30_check_done}} / 3 项 · {{js30_check_done >= 3 ? "三关全过，可以自信上线！" : "逐项点击确认，别漏项"}}`,
    style: { fontSize: 25, fontWeight: 800, color: C.indigo, valign: 'middle' },
  });

  const readiness = progress({
    id: 'p29-progress',
    name: '上线就绪度进度条',
    x: 120,
    y: 738,
    width: 820,
    height: 34,
    value: 90,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.skyDeep,
    fillColor2: C.sky,
    radius: 17,
    showLabel: false,
    labelColor: C.indigo,
    fontSize: 18,
    labelPosition: 'right',
  });
  const readinessNote = t({ id: 'p29-progress-note', name: '上线就绪度说明', x: 120, y: 782, width: 820, height: 30, text: '上线就绪度 90%（示例值）：核心交互路径全部测试通过后再上线。', style: { fontSize: 17, color: C.muted, valign: 'middle' } });

  const tipCard = group(
    [
      shape('roundRect', { id: 'p29-tip-bg', name: '上线提示底板', x: 0, y: 0, width: 840, height: 150, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'p29-tip-icon', name: '上线提示图标', x: 22, y: 26, width: 44, height: 44, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'p29-tip-title', name: '上线提示标题', x: 82, y: 20, width: 720, height: 38, text: '离上线只差三件事', style: { fontSize: 23, fontWeight: 700, color: C.amberInk, valign: 'middle' } }),
      t({ id: 'p29-tip-body', name: '上线提示正文', x: 82, y: 60, width: 730, height: 76, text: '① 用户输入一律用 textContent 渲染；② 列表交互用事件委托，监听器只绑一次、用完解绑；③ 所有交互都能用键盘完成，并有清晰的视觉或声音反馈。', style: { fontSize: 17, fontWeight: 400, color: '#5A4520', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p29-tip', name: '上线提示卡', x: 960, y: 682, width: 840, height: 150 },
  );

  const hint = t({ id: 'p29-hint', x: 700, y: 902, width: 800, height: 34, text: '逐项点击三个自检按钮，确认完成后计数会记录；按 R 重置本页，按 F 切换全屏。', style: { fontSize: 20, color: C.muted, valign: 'middle' } });
  const { prev, cta } = navRow('p29', 'js30-summary', '继续：课堂小结', { y: 890 });
  const footer = pageFooter('p29-footer', 29, '安全与性能自检');

  add(p, kicker, num, title, sub, ...riskFlips, ...checkBtns, ...checkBadges, checkCount, readiness, readinessNote, tipCard, prev, cta, hint, footer);

  const resetChecks = (): Action[] => [
    act.audio('js30-asset-click', false),
    act.setVar('js30_check_1', '0'),
    act.setVar('js30_check_2', '0'),
    act.setVar('js30_check_3', '0'),
    act.setVar('js30_check_done', '0'),
    act.hide('p29-badge-1', 'fade'),
    act.hide('p29-badge-2', 'fade'),
    act.hide('p29-badge-3', 'fade'),
  ];
  interact(p, 'keyDown', resetChecks(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [
    act.setVar('js30_check_1', '0'),
    act.setVar('js30_check_2', '0'),
    act.setVar('js30_check_3', '0'),
    act.setVar('js30_check_done', '0'),
  ]);

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(sub, 'fadeIn', 170);
  riskFlips.forEach((card, i) => enter(card, 'card-flip', 240 + i * 70, 700));
  checkBtns.forEach((buttonNode, i) => enter(buttonNode, 'riseIn', 400 + i * 60, 560));
  enter(checkCount, 'fadeIn', 560);
  enter(readiness, 'wipeIn', 600, 700);
  enter(readinessNote, 'fadeIn', 660);
  enter(tipCard, 'riseIn', 520, 600);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 720);
  enter(hint, 'fadeIn', 740);
  enter(footer, 'fadeIn', 780, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是上线前的自检清单。先请学生逐张点开四张风险卡：第一张“XSS 注入”——把用户输入直接拼进 innerHTML，恶意脚本可能被执行，对策是改用 textContent，必须插 HTML 时先转义或用 DOMPurify 清洗；第二张“监听器泄漏”——元素删了监听器还在，对策是把回调提成具名函数并用 removeEventListener 解绑，列表交互优先用事件委托只留 1 个监听器；第三张“性能抖动”——频繁查询 DOM、反复改样式会卡顿，对策是缓存查询结果、一次写入，并用 requestAnimationFrame 合并更新；第四张“无障碍缺失”——只能鼠标点会让键盘用户无法使用，要用 button 等语义标签、监听 keydown、保留焦点样式并给出清晰反馈。然后请三位同学上台，分别点击三个自检按钮确认，右上角的对勾和“已确认 N / 3 项”会同步记录；进度条显示上线就绪度 90% 是示例值。三关全过，计数会提示“可以自信上线”。',
    goal: '了解上线前最容易忽略的四类风险（XSS、监听器泄漏、性能抖动、无障碍缺失），并逐项完成三条上线自检确认。',
    points: [
      '用户输入一律用 textContent 渲染，防止 XSS 注入；必须插 HTML 时先清洗。',
      '回调提成具名函数并 removeEventListener 解绑；列表交互优先事件委托。',
      '缓存 DOM 查询结果、多次读取一次写入，用 requestAnimationFrame 合并更新。',
      '语义标签 + keydown 监听 + 焦点样式 + 清晰反馈，让交互键盘可达。',
    ],
    question: '为什么“用事件委托”既能提升性能，又能减少监听器泄漏？',
    answer: '事件委托只在父元素上绑 1 个监听器，子元素动态增删时不需要反复绑定和解绑，监听器数量不随行数增长；页面销毁时也只需要清理这 1 个监听器，不容易遗漏。',
    operation: '点击四张风险卡翻面查看避坑要点；逐项点击三个自检按钮，确认或取消确认并观察对勾与计数变化；按 R 重置本页自检，按 F 切换全屏。',
    transition: '自检做完了，最后一页把全课收个尾：课堂小结与课后三步行动。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结与行动

function buildSummaryPage(): Page {
  const p = page(
    'js30-summary',
    '课堂小结与行动',
    { type: 'gradient', color: C.indigoDeep, color2: C.indigo, angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  const glow = shape('ellipse', { id: 'p30-glow', name: '小结背景光晕', x: 1380, y: 560, width: 460, height: 440, fill: { type: 'solid', color: C.sky, opacity: 0.1 } });
  const sparkA = icon({ id: 'p30-spark-a', name: '小结星光 · 大', x: 1560, y: 742, width: 52, height: 52, icon: 'sparkles', color: C.amber, strokeWidth: 1.8 });
  const sparkB = icon({ id: 'p30-spark-b', name: '小结星光 · 小', x: 1544, y: 110, width: 44, height: 44, icon: 'sparkles', color: C.skyLight, strokeWidth: 1.8 });

  const kicker = t({ id: 'p30-kicker', x: 120, y: 96, width: 760, height: 40, text: '复盘清单 · DOM NOTES', style: { fontSize: 22, fontWeight: 600, color: C.sky, letterSpacing: 4, valign: 'middle' } });
  const num = pageNum('p30-num', 30, C.onDarkMuted);
  const title = t({ id: 'p30-title', name: '小结标题', x: 120, y: 140, width: 1360, height: 86, text: '六句话带走 DOM 与事件', style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 } });
  const subLine = t({ id: 'p30-sub', name: '小结导语', x: 122, y: 230, width: 1400, height: 36, text: '从选中元素到调试上线，这一路我们掌握了六项本领，也完成了十次小挑战。', style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } });

  const recapDefs = [
    { icon: 'search', accent: C.sky, title: '选择器定位', body: 'querySelector / All 精准找到节点' },
    { icon: 'edit', accent: C.amber, title: '读写内容', body: 'textContent、dataset 与 classList' },
    { icon: 'keyboard', accent: C.violetLight, title: '事件监听', body: 'addEventListener("click", fn)' },
    { icon: 'layers', accent: C.emerald, title: '事件委托', body: '父元素监听 + event.target.closest' },
    { icon: 'file', accent: C.pink, title: '表单事件', body: 'input 实时 · change 确认 · submit 拦截' },
    { icon: 'cpu', accent: C.amber, title: '调试自检', body: '控制台排错、性能与安全自检' },
  ];
  const recapCards = recapDefs.map((def, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const card = group(
      [
        shape('roundRect', { id: `p30-recap-${i + 1}-bg`, name: `小结卡 ${i + 1} 底板`, x: 0, y: 0, width: 440, height: 104, radius: 20, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.indigoLine, width: 2 }, shadow: softShadow }),
        icon({ id: `p30-recap-${i + 1}-icon`, name: `小结卡 ${i + 1} 图标`, x: 20, y: 26, width: 52, height: 52, icon: def.icon, color: def.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 14 }),
        t({ id: `p30-recap-${i + 1}-title`, name: `小结卡 ${i + 1} 标题`, x: 88, y: 16, width: 336, height: 36, text: def.title, style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
        t({ id: `p30-recap-${i + 1}-body`, name: `小结卡 ${i + 1} 正文`, x: 88, y: 54, width: 340, height: 34, text: def.body, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' } }),
      ],
      { id: `p30-recap-${i + 1}`, name: `小结卡 ${i + 1}`, x: 120 + col * 460, y: 290 + row * 118, width: 440, height: 104 },
    );
    animate(card, 'pop', { trigger: 'click', duration: 340 });
    animate(card, 'hoverLift');
    interact(card, 'click', [act.audio('js30-asset-click', false)]);
    return card;
  });

  const actionCard = group(
    [
      shape('roundRect', { id: 'p30-action-bg', name: '课后行动卡底板', x: 0, y: 0, width: 720, height: 396, radius: 28, fill: { type: 'solid', color: C.indigoSoft }, stroke: { color: C.sky, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p30-action-icon', name: '课后行动卡图标', x: 32, y: 26, width: 50, height: 50, icon: 'rocket', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1E2A5C' }, radius: 14 }),
      t({ id: 'p30-action-title', name: '课后行动卡标题', x: 96, y: 28, width: 580, height: 46, text: '课后三步行动', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({ id: 'p30-action-1', name: '课后行动 1', x: 32, y: 98, width: 656, height: 72, text: '① 用 querySelector 选中页面上的 3 个元素，分别修改文字、属性与样式。', style: { fontSize: 21, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
      t({ id: 'p30-action-2', name: '课后行动 2', x: 32, y: 182, width: 656, height: 72, text: '② 给一个 10 行的列表加上事件委托，实现点击删除，并新增行验证自动生效。', style: { fontSize: 21, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
      t({ id: 'p30-action-3', name: '课后行动 3', x: 32, y: 266, width: 656, height: 72, text: '③ 打开控制台，亲手制造一次报错并读懂它，再用断点修好它。', style: { fontSize: 21, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p30-action', name: '课后三步行动卡', x: 1080, y: 290, width: 720, height: 396 },
  );

  const likeBtn = btn({ id: 'p30-like', name: '为课堂点赞按钮', x: 120, y: 692, width: 240, height: 58, label: '为课堂点赞', icon: 'thumbsUp', iconPosition: 'left', hoverEffect: 'glow', style: { background: C.indigoSoft, hoverBackground: '#3A3690', textColor: C.onDark, fontSize: 22, fontWeight: 700, radius: 29, borderColor: C.amber, borderWidth: 2, paddingX: 20 } });
  animate(likeBtn, 'pop', { trigger: 'click', duration: 380 });
  interact(likeBtn, 'click', [act.addVar('js30_likes', '1'), act.audio('js30-asset-click', false)]);
  const likesText = t({ id: 'p30-likes', name: '课堂点赞动态计数', x: 378, y: 702, width: 320, height: 38, text: '课堂点赞：{{js30_likes}} 次', style: { fontSize: 21, fontWeight: 600, color: C.amber, valign: 'middle' } });

  const doneBtn = amberBtn({ id: 'p30-done', name: '完成打卡按钮', label: '完成打卡', x: 720, y: 692, width: 260, height: 58, icon: 'check', iconPosition: 'left', fontSize: 23 });
  interact(doneBtn, 'click', [act.audio('js30-asset-success', false), act.show('p30-win', 'pop'), act.show('p30-confetti', 'none')]);
  withClickPop(doneBtn);

  const winBanner = group(
    [
      shape('roundRect', { id: 'p30-win-bg', name: '打卡成功横幅底板', x: 0, y: 0, width: 860, height: 84, radius: 22, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: C.emerald, width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p30-win-icon', name: '打卡成功横幅图标', x: 20, y: 16, width: 52, height: 52, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'p30-win-title', name: '打卡成功横幅标题', x: 86, y: 8, width: 750, height: 34, text: '打卡成功！把这 3 个行动真正动手做一遍', style: { fontSize: 23, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'p30-win-body', name: '打卡成功横幅正文', x: 86, y: 42, width: 750, height: 34, text: '写代码是手艺活：看懂 ≠ 会写，动手跑一遍才算真正学会。', style: { fontSize: 17, fontWeight: 500, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'p30-win', name: '打卡成功横幅（初始隐藏）', x: 120, y: 762, width: 860, height: 84, visible: false },
  );
  const confetti = effect({ id: 'p30-confetti', name: '结课庆祝彩带', x: 120, y: 250, width: 1680, height: 620, kind: 'confetti', colors: [C.sky, C.amber, C.emerald, C.violetLight, '#FFFFFF'], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false });

  const { prev, cta } = navRow('p30', 'js30-cover', '再学一遍', { y: 880, ctaWidth: 300 });
  const hint = t({ id: 'p30-hint', x: 640, y: 892, width: 860, height: 34, text: '点击「完成打卡」记录学习成果；按 R 重新开始整课，按 F 切换全屏。', style: { fontSize: 20, color: C.onDarkMuted, valign: 'middle' } });
  const footer = t({ id: 'p30-footer', x: 120, y: 1002, width: 1680, height: 28, text: 'JavaScript 入门：DOM 与事件 · 本课共 30 页 · 约 60 分钟', style: { fontSize: 17, fontWeight: 400, color: '#8E96C2', align: 'center', valign: 'middle', letterSpacing: 1 } });

  add(p, glow, sparkA, sparkB, kicker, num, title, subLine, ...recapCards, actionCard, likeBtn, likesText, doneBtn, winBanner, confetti, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kicker, 'riseIn', 0);
  enter(num, 'fadeIn', 40);
  enter(title, 'riseIn', 90, 560);
  enter(subLine, 'fadeIn', 180);
  recapCards.forEach((card, i) => enter(card, 'riseIn', 230 + i * 60, 560));
  enter(actionCard, 'slideInRight', 300, 620);
  enter(likeBtn, 'zoomIn', 600);
  enter(likesText, 'fadeIn', 640);
  enter(doneBtn, 'zoomIn', 660);
  enter(prev, 'riseIn', 700);
  enter(cta, 'zoomIn', 720);
  enter(hint, 'fadeIn', 700);
  enter(footer, 'fadeIn', 700, 420);
  loop(glow, 'pulseLoop', 0, 5200);
  loop(sparkA, 'float', 240, 5600);
  loop(sparkB, 'sway', 480, 6400);

  richNotes(p, {
    minutes: 2,
    script:
      '对照左侧六张回顾卡收束全课：选择器定位——querySelector 与 querySelectorAll 帮我们精准找到节点；读写内容——textContent、dataset 与 classList 分别管文本、自定义属性与样式类；事件监听——addEventListener 让元素听见 click、input、keydown；事件委托——父元素监听搭配 event.target.closest，用 1 个监听器管住整个列表；表单事件——input 实时、change 确认、submit 拦截；调试自检——先看控制台，再用断点、网络面板与上线自检清单。可以请学生合上笔记本，用一句话复述“点击按钮后到底发生了什么”。右侧留了课后三步行动，请学生课后真正动手做一遍。点击「为课堂点赞」可以累加点赞数，点击「完成打卡」会弹出打卡成功横幅并撒彩带；点击「再学一遍」回到封面重新开始，按 R 也可以重新开始整课。',
    goal: '用六张回顾卡整合“选择器 → 读写 → 事件 → 委托 → 表单 → 调试”的知识主线，布置课后三步行动并结束课程。',
    points: [
      '选择器定位：querySelector / querySelectorAll 精准找到节点。',
      '读写内容：textContent、dataset 与 classList 各管一件事。',
      '事件与委托：addEventListener 监听，父元素 + event.target.closest 委托。',
      '表单与调试：input 实时、change 确认、submit 拦截；控制台、断点、网络面板与上线自检。',
    ],
    question: '完整说出一次“点击按钮 → 页面数字加 1”的全过程，需要用到本课哪些知识点？',
    answer: '先用 querySelector 选中按钮和数字元素；用 addEventListener 给按钮绑定 click 监听；回调里读取 count 并 += 1，再用 textContent 把新值写回页面；如果列表是动态生成的，还可以用事件委托来统一处理；上线前再检查输入渲染安全、监听器数量与键盘可达性。',
    operation: '点击六张回顾卡有弹动反馈；点击「为课堂点赞」累加点数并观察动态计数；点击「完成打卡」查看打卡成功横幅与彩带；点击「再学一遍」回到封面，或按 R 重新开始整课、按 F 切换全屏。',
    transition: '本课到此结束。课后请完成右侧三步行动，把今天的代码亲手跑一遍。',
  });
  return p;
}

// ================================================================ 模板导出

/** 构建「JavaScript 入门：DOM 与事件」内置模板：30 页、约 60 分钟、覆盖 21 种节点类型 */
export function createJavascriptDomTemplate(): Project {
  const assets: Asset[] = [
    svgAsset({ id: 'js30-asset-hero', name: '封面主视觉-代码窗口与DOM节点.svg', svg: HERO_SVG, width: 760, height: 760 }),
    svgAsset({ id: 'js30-asset-domtree', name: 'DOM 树结构示意图.svg', svg: DOM_TREE_SVG, width: 800, height: 520 }),
    svgAsset({ id: 'js30-asset-flow', name: '事件流三阶段示意图.svg', svg: EVENT_FLOW_SVG, width: 800, height: 400 }),
    chimeAsset({ id: 'js30-asset-chime', name: '提示音-轻提示.wav', variant: 'chime' }),
    chimeAsset({ id: 'js30-asset-success', name: '提示音-答对成功.wav', variant: 'success' }),
    chimeAsset({ id: 'js30-asset-click', name: '提示音-点击.wav', variant: 'click' }),
    chimeAsset({ id: 'js30-asset-alert', name: '提示音-答错提醒.wav', variant: 'alert' }),
  ];

  const variables = vars(
    ['js30_sound', 'off'],
    ['js30_dom_step', '0'],
    ['js30_quiz_select', ''],
    ['js30_whack_hits', '0'],
    ['js30_quiz_event', ''],
    ['js30_blank_content', ''],
    ['js30_style_alpha', '80'],
    ['js30_flip_count', '0'],
    ['js30_flip_1', '0'],
    ['js30_flip_2', '0'],
    ['js30_flip_3', '0'],
    ['js30_flip_4', '0'],
    ['js30_flip_5', '0'],
    ['js30_flip_6', '0'],
    ['js30_sort_flow', ''],
    ['js30_seq_step', '0'],
    ['js30_click_count', '0'],
    ['js30_key_count', '0'],
    ['js30_practice_input', ''],
    ['js30_quiz_bubble', ''],
    ['js30_todo_done', '0'],
    ['js30_todo_1', '0'],
    ['js30_todo_2', '0'],
    ['js30_todo_3', '0'],
    ['js30_todo_4', '0'],
    ['js30_blank_form', ''],
    ['js30_vote_a', '0'],
    ['js30_vote_b', '0'],
    ['js30_vote_c', '0'],
    ['js30_scene_choice', ''],
    ['js30_match_event', ''],
    ['js30_sort_delegate', ''],
    ['js30_blank_debug', ''],
    ['js30_check_1', '0'],
    ['js30_check_2', '0'],
    ['js30_check_3', '0'],
    ['js30_check_done', '0'],
    ['js30_likes', '0'],
  );

  const pages: Page[] = [
    buildCoverPage(),
    buildGoalsPage(),
    buildDomWhatPage(),
    buildNodeTypesPage(),
    buildChapterSelectPage(),
    buildSelectToolsPage(),
    buildWhackPage(),
    buildQuickQuizPage(),
    buildChapterEditPage(),
    buildReadWritePage(),
    buildStyleLabPage(),
    buildFlipCardsPage(),
    buildSortEventPage(),
    buildChapterEventsPage(),
    buildListenPage(),
    buildSequencePage(),
    buildEventLabPage(),
    buildChapterBubblePage(),
    buildBubblePage(),
    buildDelegatePage(),
    buildTodoPage(),
    buildChapterFormPage(),
    buildFormEventsPage(),
    buildVotePage(),
    buildScenePage(),
    buildMatchPage(),
    buildChapterDebugPage(),
    buildDebugPage(),
    buildQualityPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: 'JavaScript 入门：DOM 与事件',
    templateId: 'javascript-dom',
    description:
      '面向编程初学者的 30 页互动课件：从 DOM 树与选择器讲起，经内容与样式修改、事件监听与冒泡、事件委托、表单事件，直到调试排错与上线自检；10 类小游戏与 9 道计分题贯穿全课。',
    width: 1920,
    height: 1080,
    pages,
    variables,
    assets,
  });

  applyTemplateGameFeel(project, {
    theme: 'tech',
    findPages: ['js30-debug'],
    badges: [
      badge('js30-badge-select', '选择器猎手', '连续 2 题首次作答正确', 'search', { kind: 'firstTryStreak', count: 2 }),
      badge('js30-badge-retry', '排错能手', '答错后在本题重试答对', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('js30-badge-score', 'DOM 达人', '累计表现分达到 400', 'trophy', { kind: 'scoreAtLeast', points: 400 }),
      badge('js30-badge-level', '调试工程师', '经验等级达到 Lv.2', 'cpu', { kind: 'levelAtLeast', level: 2 }),
      badge('js30-badge-accuracy', '一步到位', '3 题以上首答正确率 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('js30-badge-combo', '连击选手', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('js30-badge-nohint', '零提示通关', '4 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('js30-badge-complete', '全课通关', '完成全部必答题', 'check', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-js-1', '学习目标', 'js30-goals'),
      pathNode('lp-js-2', '认识 DOM', 'js30-dom-what'),
      pathNode('lp-js-3', '选择元素', 'js30-select-tools'),
      pathNode('lp-js-4', '读写内容', 'js30-read-write'),
      pathNode('lp-js-5', '事件监听', 'js30-listen'),
      pathNode('lp-js-6', '事件委托', 'js30-delegate'),
      pathNode('lp-js-7', '调试交付', 'js30-debug'),
    ],
    chapters: {
      'js30-goals': { index: '01', total: '07', title: '学习目标', subtitle: '本课路线与四项目标一览' },
      'js30-ch-select': { index: '02', total: '07', title: '选择元素', subtitle: '精准找到页面里的目标节点' },
      'js30-ch-edit': { index: '03', total: '07', title: '修改内容', subtitle: '读写内容、属性与样式' },
      'js30-ch-events': { index: '04', total: '07', title: '事件入门', subtitle: '给页面装上一双会反应的耳朵' },
      'js30-ch-bubble': { index: '05', total: '07', title: '事件进阶', subtitle: '事件对象、冒泡与事件委托' },
      'js30-ch-form': { index: '06', total: '07', title: '表单实战', subtitle: '输入、提交与交互小应用' },
      'js30-ch-debug': { index: '07', total: '07', title: '调试交付', subtitle: '排错、性能与上线前自检' },
    },
    transitions: {
      'js30-dom-what': 'zoom',
      'js30-node-types': 'slideLeft',
      'js30-select-tools': 'slideLeft',
      'js30-whack': 'zoom',
      'js30-quiz-event': 'flip',
      'js30-read-write': 'slideLeft',
      'js30-style-lab': 'slideUp',
      'js30-flips': 'blinds',
      'js30-sort-event': 'push',
      'js30-listen': 'slideLeft',
      'js30-sequence': 'wipe',
      'js30-lab': 'cube',
      'js30-bubble': 'slideLeft',
      'js30-delegate': 'slideDown',
      'js30-todo': 'circle',
      'js30-form': 'slideLeft',
      'js30-vote': 'blinds',
      'js30-scene': 'push',
      'js30-match': 'flip',
      'js30-debug': 'zoom',
      'js30-quality': 'slideRight',
    },
    defaultTransition: 'slideLeft',
    goalCard: {
      title: '目标：从零写出会响应的网页',
      points: ['认识 DOM 树与节点类型', '会用选择器读写内容与样式', '能给列表绑定事件委托'],
      minutes: 60,
      rewardPreview: '「DOM 与事件」结课徽章 + 30 页闯关记录',
    },
    hook: { text: '网页按钮怎么知道你点了它？', x: 940, y: 950, width: 780, height: 48 },
    practice: ['js30-input-blank'],
    hints: {
      'p06-quiz': [
        '先分清 querySelector 与 querySelectorAll 的返回值差异。',
        'querySelectorAll 返回所有匹配元素组成的列表（NodeList）。',
        '题目里共有 3 个 class 为 item 的 li，.length 就是列表长度。',
      ],
      'p08-quiz': [
        '注意选择器中间的点：".card.active" 中间没有空格。',
        '没有空格表示同一个元素要同时拥有两个 class。',
        '只有 class="card active" 的第二个 div 同时满足两个条件。',
      ],
      'p10-blank': [
        '第一空只读写纯文本、不解析 HTML；第二空负责 data-* 属性。',
        'textContent 与 innerHTML 的区别在于是否解析 HTML 标签。',
        '提示：第 1 空以 t 开头（Text），第 2 空以 d 开头（Data）。',
      ],
      'p13-sort': [
        '先选到元素，才谈得上给它绑定事件。',
        '处理函数要先定义好，绑定时才有函数名可传。',
        '测试放在最后：一切就绪后再点击按钮确认回调已触发。',
      ],
      'p19-quiz': [
        '先分清 event.target 与 event.currentTarget 的含义。',
        'target 是实际被点中的元素，currentTarget 是监听器所在元素。',
        '监听器绑在 ul 上，而用户点的是里面的第 2 个 li。',
      ],
      'p23-blank': [
        '第一空留心“每变化一次就触发”；第二空是阻止默认行为的方法名。',
        'change 要等失焦后触发；submit 里要先阻止页面刷新跳转。',
        '提示：第 1 空是 5 个字母的 input；第 2 空以 prevent 开头。',
      ],
      'p26-match': [
        '先配最有把握的：submit 一定对应表单被提交。',
        'keydown 是按下键盘按键；input 是内容每次变化时。',
        'click 是鼠标按下并松开时；剩下的一对就是答案。',
      ],
      'p26-sort': [
        '先绑监听，再做判断与处理。',
        '第二步先拿到 event.target，再用 closest 定位列表项。',
        '找不到 li 要 return；业务操作放在找到目标项之后。',
      ],
      'p28-blank': [
        'getElementById 只接收纯 id 字符串，不需要 # 号。',
        'count =+ 1 其实是把 count 赋值为 +1，换成复合赋值运算符。',
        '提示：第 1 空是 4 个字母 like；第 2 空是 += 组合。',
      ],
    },
  });
  return project;
}
