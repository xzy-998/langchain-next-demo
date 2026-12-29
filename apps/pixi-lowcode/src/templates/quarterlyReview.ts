/**
 * 内置模板：季度经营分析：Q3 复盘与 Q4 冲刺
 * 商业汇报 / 季度经营分析会互动模板（30 页，1920×1080，约 60 分钟）。
 *
 * 视觉语言：深海军蓝 + 香槟金，投行季报式排版——
 * 深蓝封面、章节过场与收尾页 + 雾蓝纸色内容页，宋体标题与数字、白色卡片、细腻描边与投影。
 *
 * 页面结构（共 30 页）：
 * 01 封面 — Q3→Q4 主视觉、开始复盘、全屏与提示音；
 * 02 第 01 章 开篇：读懂这一季（章节页，议程与学习目标）→ 03 Q3 经营全景仪表盘 → 04 玩法① 打地鼠算账；
 * 05 营收趋势 → 06 收入结构；
 * 07 第 02 章 拆解增长：收入桥 → 08 收入桥（代码块 + 填空）→ 09 增长三把尺 → 10 玩法② Q4 情景推演（滑块）→ 11 区域版图 → 12 销售漏斗；
 * 13 第 03 章 经营质量：客户与效率 → 14 客户留存 NRR → 15 费用纪律 → 16 玩法③ 回款闯关（排序）→ 17 交付效率 → 18 玩法④ 术语翻牌配对；
 * 19 第 04 章 Q4 冲刺：目标拆解 → 20 Q4 目标拆解 → 21 玩法⑤ 限时快问快答 → 22 三大战役 → 23 玩法⑥ 预算分配投票；
 * 24 第 05 章 风险与资源保障 → 25 风险雷达（连线）→ 26 玩法⑦ 情景决策分支；
 * 27 第 06 章 最后一公里：90 天路线 → 28 90 天路线图 → 29 玩法⑧ 结业闯关 → 30 收尾：一页带走行动清单。
 *
 * 所有经营数据均为教学示例，公司名「澄明科技」为虚构。
 * 交互能力覆盖 21 类节点与全部动作 / 条件 / 变量类型；游戏化后处理由 applyTemplateGameFeel 统一完成。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, applyTemplateGameFeel, badge, btn, chart, codeBlock, effect, fillBlank, flip, group,
  hotspot, icon, img, interact, makeProject, matching, page, pathNode, progress, quiz, richNotes,
  shape, slider, sortable, stepper, t, table, tabs, timer, vars, when,
} from './helpers';

// ---------------------------------------------------------------- 视觉常量

const C = {
  navy: '#0F2A3F',
  navyDeep: '#081B2B',
  navyCard: '#17405E',
  navySoft: '#1B4665',
  navyLine: '#2C5A7A',
  navyLight: '#3D6F92',
  gold: '#F2B84B',
  goldStrong: '#F7C968',
  goldDark: '#C8921F',
  goldInk: '#7A5510',
  goldTint: '#FDF4E1',
  goldTintLine: '#EBD3A0',
  teal: '#2F8F83',
  tealDark: '#1F6F66',
  tealTint: '#E4F3F0',
  coral: '#D9664C',
  coralInk: '#A8452F',
  coralTint: '#FBEDE8',
  sky: '#3E86B8',
  skyTint: '#E6F0F8',
  violet: '#6B63C7',
  violetTint: '#EEEBF9',
  paper: '#F2F6FA',
  paper2: '#E8EFF6',
  card: '#FFFFFF',
  ink: '#0E2233',
  body: '#3B5063',
  muted: '#6B7F92',
  faint: '#8A9BAC',
  rule: '#D8E2EC',
  ruleSoft: '#E6EDF4',
  onDark: '#F5F9FC',
  onDarkSoft: '#C4D6E4',
  onDarkMuted: '#8FAEC4',
  track: '#E1E9F1',
  positive: '#1F9D6B',
  negative: '#D9554C',
} as const;

/** 深色页面（封面 / 章节 / 收尾）背景渐变 */
const DARK_BG = { type: 'gradient', color: C.navy, color2: C.navySoft, angle: 135 } as const;
/** 浅色内容页背景渐变 */
const LIGHT_BG = { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 } as const;

const cardShadow = { enabled: true, color: C.navy, blur: 26, offsetX: 0, offsetY: 12, opacity: 0.1 };
const darkShadow = { enabled: true, color: '#04121D', blur: 30, offsetX: 0, offsetY: 14, opacity: 0.32 };

const CHART_THEME = [C.navy, C.gold, C.teal, C.sky, C.violet, C.coral];

// ---------------------------------------------------------------- 主题字体

const SANS = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

// ---------------------------------------------------------------- 内嵌原创 SVG 主视觉

/** 封面与收尾页主视觉：Q1→Q4 营收柱形、上升箭头与 Q4 目标靶，900×620 */
const HERO_ART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" width="900" height="620">
  <defs>
    <linearGradient id="qrHeroBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#123A56"/>
      <stop offset="1" stop-color="#0A2235"/>
    </linearGradient>
    <linearGradient id="qrHeroBar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3E7CA6"/>
      <stop offset="1" stop-color="#235677"/>
    </linearGradient>
    <linearGradient id="qrHeroGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFD57A"/>
      <stop offset="1" stop-color="#E0A526"/>
    </linearGradient>
    <marker id="qrHeroArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#F2B84B"/>
    </marker>
  </defs>
  <rect x="3" y="3" width="894" height="614" rx="38" fill="url(#qrHeroBg)" stroke="#2C5A7A" stroke-width="3"/>
  <g stroke="#1C4563" stroke-width="1.5" opacity="0.9">
    <line x1="70" y1="200" x2="846" y2="200"/>
    <line x1="70" y1="290" x2="846" y2="290"/>
    <line x1="70" y1="380" x2="846" y2="380"/>
    <line x1="70" y1="470" x2="846" y2="470"/>
  </g>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="56" y="64" font-size="29" font-weight="800" fill="#F5F9FC">2026 Q3 → Q4 营收冲刺</text>
    <text x="56" y="96" font-size="16" fill="#8FAEC4">澄明科技 · 季度经营分析（示例数据 · 单位：万元）</text>

    <!-- 四季柱形：Q1 5440 / Q2 6120 / Q3 6840 / Q4 目标 7600 -->
    <rect x="110" y="338" width="130" height="172" rx="12" fill="url(#qrHeroBar)"/>
    <rect x="290" y="317" width="130" height="193" rx="12" fill="url(#qrHeroBar)"/>
    <rect x="470" y="294" width="130" height="216" rx="12" fill="url(#qrHeroBar)"/>
    <rect x="650" y="270" width="130" height="240" rx="12" fill="url(#qrHeroGold)"/>
    <g font-size="20" font-weight="800" text-anchor="middle">
      <text x="175" y="324" fill="#BFD8EA">5,440</text>
      <text x="355" y="303" fill="#BFD8EA">6,120</text>
      <text x="535" y="280" fill="#E8F1F8">6,840</text>
      <text x="715" y="256" fill="#F2B84B">7,600</text>
    </g>
    <g font-size="17" font-weight="600" text-anchor="middle" fill="#8FAEC4">
      <text x="175" y="540">Q1</text>
      <text x="355" y="540">Q2</text>
      <text x="535" y="540">Q3</text>
      <text x="715" y="540" fill="#F2B84B">Q4 目标</text>
    </g>
    <line x1="84" y1="510" x2="822" y2="510" stroke="#2C5A7A" stroke-width="2"/>

    <!-- 上升趋势箭头 -->
    <path d="M 152 262 C 336 228 486 190 700 128" fill="none" stroke="#F2B84B" stroke-width="4" stroke-linecap="round" marker-end="url(#qrHeroArrow)"/>
    <circle cx="152" cy="262" r="6" fill="#F2B84B"/>

    <!-- Q4 目标靶 -->
    <g transform="translate(772 132)">
      <circle r="42" fill="#142F45" stroke="#F2B84B" stroke-width="3"/>
      <circle r="26" fill="none" stroke="#F2B84B" stroke-width="2.5" opacity="0.85"/>
      <circle r="11" fill="#F2B84B"/>
      <line x1="30" y1="-30" x2="56" y2="-56" stroke="#F2B84B" stroke-width="3"/>
      <path d="M 56 -70 L 56 -50 L 36 -50 Z" fill="#F2B84B"/>
    </g>

    <!-- 底部三项 KPI 胶囊 -->
    <g>
      <rect x="96" y="560" width="222" height="40" rx="20" fill="#1A4764" stroke="#2C5A7A" stroke-width="1.5"/>
      <text x="207" y="586" font-size="17" font-weight="700" fill="#CFE3F2" text-anchor="middle">毛利率 70.5%</text>
      <rect x="334" y="560" width="250" height="40" rx="20" fill="#1A4764" stroke="#2C5A7A" stroke-width="1.5"/>
      <text x="459" y="586" font-size="17" font-weight="700" fill="#CFE3F2" text-anchor="middle">经营利润率 12.5%</text>
      <rect x="600" y="560" width="204" height="40" rx="20" fill="#1A4764" stroke="#2C5A7A" stroke-width="1.5"/>
      <text x="702" y="586" font-size="17" font-weight="700" fill="#F2B84B" text-anchor="middle">NRR 106%</text>
    </g>
  </g>
</svg>`;

/** 90 天冲刺路线示意图（第 28 页），900×360 */
const ROADMAP_ART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 360" width="900" height="360">
  <defs>
    <linearGradient id="qrRoadBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#EEF4FA"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="896" height="356" rx="28" fill="url(#qrRoadBg)" stroke="#D8E2EC" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="32" y="48" font-size="25" font-weight="800" fill="#0F2A3F">Q4 · 90 天冲刺路线图</text>
    <text x="32" y="74" font-size="15" fill="#6B7F92">10 月打基础 → 11 月放大招 → 12 月收好官，共 13 周</text>

    <!-- 阶段一 -->
    <rect x="32" y="96" width="264" height="228" rx="20" fill="#FDF4E1" stroke="#EBD3A0" stroke-width="1.5"/>
    <circle cx="64" cy="128" r="18" fill="#F2B84B"/>
    <text x="64" y="135" font-size="18" font-weight="800" fill="#0E2233" text-anchor="middle">1</text>
    <text x="94" y="134" font-size="20" font-weight="800" fill="#7A5510">10 月 · 打基础</text>
    <text x="52" y="180" font-size="15" fill="#5C4A22">• Top 30 客户续约盘点</text>
    <text x="52" y="212" font-size="15" fill="#5C4A22">• 华南伙伴签约 6 家</text>
    <text x="52" y="244" font-size="15" fill="#5C4A22">• AI 助手全员培训</text>
    <text x="52" y="296" font-size="13" font-weight="700" fill="#C8921F">第 1–4 周</text>

    <!-- 阶段二 -->
    <rect x="318" y="96" width="264" height="228" rx="20" fill="#E6F0F8" stroke="#C5DAEA" stroke-width="1.5"/>
    <circle cx="350" cy="128" r="18" fill="#0F2A3F"/>
    <text x="350" y="135" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle">2</text>
    <text x="380" y="134" font-size="20" font-weight="800" fill="#0F2A3F">11 月 · 放大招</text>
    <text x="338" y="180" font-size="15" fill="#33485C">• 高管闭门会 2 场</text>
    <text x="338" y="212" font-size="15" fill="#33485C">• 广州深圳行业沙龙</text>
    <text x="338" y="244" font-size="15" fill="#33485C">• 双十一增购活动</text>
    <text x="338" y="296" font-size="13" font-weight="700" fill="#2C5A7A">第 5–8 周</text>

    <!-- 阶段三 -->
    <rect x="604" y="96" width="264" height="228" rx="20" fill="#E4F3F0" stroke="#BFE0D9" stroke-width="1.5"/>
    <circle cx="636" cy="128" r="18" fill="#2F8F83"/>
    <text x="636" y="135" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle">3</text>
    <text x="666" y="134" font-size="20" font-weight="800" fill="#1F6F66">12 月 · 收好官</text>
    <text x="624" y="180" font-size="15" fill="#2B4A45">• 300 万级大单收口</text>
    <text x="624" y="212" font-size="15" fill="#2B4A45">• 回款冲刺：回款率 95%</text>
    <text x="624" y="244" font-size="15" fill="#2B4A45">• 12/20 年度复盘会</text>
    <text x="624" y="296" font-size="13" font-weight="700" fill="#1F6F66">第 9–13 周</text>

    <!-- 底部推进线 -->
    <line x1="42" y1="342" x2="858" y2="342" stroke="#D8E2EC" stroke-width="4" stroke-linecap="round"/>
    <line x1="42" y1="342" x2="682" y2="342" stroke="#F2B84B" stroke-width="4" stroke-linecap="round"/>
    <circle cx="682" cy="342" r="7" fill="#F2B84B"/>
    <text x="858" y="332" font-size="12" font-weight="700" fill="#6B7F92" text-anchor="end">Q4 收官</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 通用辅助

/** 右上角页码角标：统一写 30 页分母，编号按页序传入 */
function pageNum(id: string, index: number, color: string = C.muted): TextNode {
  const label = `${String(index).padStart(2, '0')} / 30`;
  return t({
    id, name: `页码角标 ${label}`, x: 1620, y: 96, width: 180, height: 36, text: label,
    style: { fontSize: 22, fontWeight: 700, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页栏目眉标（左上角，y≈86） */
function kicker(id: string, text: string, color: string = C.navy): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 86, width: 1320, height: 32, text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 内容页主标题（宋体，y≈124） */
function pageTitle(id: string, text: string, color: string = C.ink, fontSize = 50): TextNode {
  return t({
    id, name: '页面标题', x: 120, y: 124, width: 1440, height: 82, text,
    style: { fontFamily: SERIF_FONT, fontSize, fontWeight: 800, color, lineHeight: 1.2, valign: 'middle' },
  });
}

/** 内容页导语（y≈208） */
function pageLead(id: string, text: string, color: string = C.body): TextNode {
  return t({
    id, name: '页面导语', x: 122, y: 208, width: 1620, height: 34, text,
    style: { fontSize: 20, color, valign: 'middle', wrap: false },
  });
}

/** 内容页页脚：统一写 30 页分母与栏目名 */
function pageFooter(id: string, index: number, section: string, dark = false): TextNode {
  return t({
    id, name: '页脚', x: 120, y: 1006, width: 1680, height: 26,
    text: `季度经营分析：Q3 复盘与 Q4 冲刺 · ${String(index).padStart(2, '0')} / 30 · ${section}`,
    style: { fontSize: 16, color: dark ? C.onDarkMuted : C.faint, letterSpacing: 1, valign: 'middle', wrap: false },
  });
}

/** 入场动画快捷写法：统一使用 delay 锚点，便于按拍编排 */
function enter(node: SceneNode, preset: string, delay: number, duration?: number): void {
  animate(node, preset, { startMode: 'delay', delay, ...(duration ? { duration } : {}) });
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

/** 金色主按钮（深蓝文字，悬停提亮） */
function goldButton(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 60;
  return btn({
    id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height,
    label: spec.label, icon: spec.icon ?? 'arrowRight', iconPosition: spec.iconPosition ?? 'right', hoverEffect: 'lift',
    style: {
      background: C.gold, hoverBackground: '#FFD166', textColor: C.navyDeep, fontSize: spec.fontSize ?? 22,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.gold, borderWidth: 0, paddingX: 22,
    },
  });
}

/** 深蓝主按钮（浅色文字） */
function navyButton(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 60;
  return btn({
    id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height,
    label: spec.label, icon: spec.icon ?? 'arrowRight', iconPosition: spec.iconPosition ?? 'right', hoverEffect: 'lift',
    style: {
      background: C.navy, hoverBackground: '#1B4665', textColor: C.onDark, fontSize: spec.fontSize ?? 22,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.navy, borderWidth: 0, paddingX: 22,
    },
  });
}

/** 浅色描边次按钮 */
function ghostButton(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 56;
  return btn({
    id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height,
    label: spec.label, icon: spec.icon ?? '', iconPosition: spec.iconPosition ?? 'left', hoverEffect: 'lift',
    style: {
      background: C.card, hoverBackground: '#E9F0F7', textColor: C.navy, fontSize: spec.fontSize ?? 21,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: '#B9CBDB', borderWidth: 2, paddingX: 20,
    },
  });
}

/** 深色页面用的描边次按钮 */
function darkGhostButton(spec: ButtonSpec): ButtonNode {
  const height = spec.height ?? 56;
  return btn({
    id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height,
    label: spec.label, icon: spec.icon ?? '', iconPosition: spec.iconPosition ?? 'left', hoverEffect: 'lift',
    style: {
      background: '#173E5A', hoverBackground: '#22506F', textColor: C.onDark, fontSize: spec.fontSize ?? 21,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: C.navyLine, borderWidth: 2, paddingX: 20,
    },
  });
}

/** 给可点击节点（按钮 / 分组卡片）追加点击弹跳反馈 */
function popOnClick(node: SceneNode, duration = 380): void {
  animate(node, 'pop', { trigger: 'click', duration });
}

/** 内容页底部导航：上一页 + 继续下一页（统一定位与交互） */
function navButtons(
  prefix: string,
  prevTarget: string,
  nextTarget: string,
  nextLabel: string,
  nextWidth = 400,
): { prev: ButtonNode; next: ButtonNode } {
  const prev = ghostButton({
    id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y: 940, width: 150, height: 56,
    icon: 'arrowLeft', iconPosition: 'left', fontSize: 21,
  });
  interact(prev, 'click', [act.goto(prevTarget)]);
  const next = navyButton({
    id: `${prefix}-next`, name: `下一页：${nextLabel}按钮`, label: nextLabel, x: 286, y: 940, width: nextWidth, height: 56,
    icon: 'arrowRight', iconPosition: 'right', fontSize: 22,
  });
  interact(next, 'click', [act.goto(nextTarget)]);
  interact(next, 'doubleClick', [act.audio('qr-audio-chime', false)]);
  popOnClick(prev);
  popOnClick(next);
  return { prev, next };
}

interface InfoPanelSpec {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  iconName: string;
  accent: string;
  tint: string;
  title: string;
  body: string;
  visible?: boolean;
  titleSize?: number;
  bodySize?: number;
}

/** 可切换的说明面板：图标 + 标题 + 正文，默认叠放并由按钮或分支控制显隐 */
function infoPanel(spec: InfoPanelSpec): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${spec.id}-bg`, name: `${spec.name}底板`, x: 0, y: 0, width: spec.width, height: spec.height, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: `${spec.id}-icon`, name: `${spec.name}图标`, x: 22, y: 20, width: 46, height: 46, icon: spec.iconName,
        color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 14,
      }),
      t({
        id: `${spec.id}-title`, name: `${spec.name}标题`, x: 82, y: 18, width: spec.width - 106, height: 40, text: spec.title,
        style: { fontSize: spec.titleSize ?? 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${spec.id}-body`, name: `${spec.name}正文`, x: 82, y: 62, width: spec.width - 106, height: spec.height - 76, text: spec.body,
        style: { fontSize: spec.bodySize ?? 19, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height: spec.height, visible: spec.visible ?? true },
  );
}

interface BannerSpec {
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
}

/** 初始隐藏的通关 / 结果横幅：图标 + 标题 + 正文，由交互弹出 */
function bannerBox(spec: BannerSpec): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${spec.id}-bg`, name: `${spec.name}底板`, x: 0, y: 0, width: spec.width, height: spec.height, radius: 24,
        fill: { type: 'solid', color: spec.bg }, stroke: { color: spec.stroke, width: 2.5 }, shadow: cardShadow,
      }),
      icon({
        id: `${spec.id}-icon`, name: `${spec.name}图标`, x: 20, y: Math.round(spec.height / 2) - 24, width: 48, height: 48,
        icon: spec.iconName, color: spec.accent, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14,
      }),
      t({
        id: `${spec.id}-title`, name: `${spec.name}标题`, x: 84, y: 12, width: spec.width - 106, height: 40, text: spec.title,
        style: { fontSize: 25, fontWeight: 700, color: spec.titleColor, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${spec.id}-body`, name: `${spec.name}正文`, x: 84, y: 54, width: spec.width - 106, height: spec.height - 64, text: spec.body,
        style: { fontSize: 18, fontWeight: 400, color: spec.bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: spec.width, height: spec.height, visible: false },
  );
}

// ---------------------------------------------------------------- 章节过场页通用构建

interface ChapterSpec {
  id: string;
  name: string;
  index: number;
  displayIndex: string;
  kickerText: string;
  title: string;
  subtitle: string;
  desc: string;
  tasks: { iconName: string; text: string }[];
  hotspots: { id: string; label: string; tip: string; color: string }[];
  ctaLabel: string;
  ctaTarget: string;
  skipLabel: string;
  skipTarget: string;
  footerLabel: string;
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

/** 深蓝章节过场页：大序号 + 标题 + 本章任务卡 + 三个导读热点 + 两条出发路线 */
function buildChapterPage(spec: ChapterSpec): Page {
  const p = page(spec.id, spec.name, { ...DARK_BG });

  const halo = shape('ellipse', {
    id: `${spec.id}-halo`, name: '章节光晕装饰', x: 1210, y: 70, width: 620, height: 620,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });
  const deco = icon({
    id: `${spec.id}-deco`, name: '章节装饰折线', x: 1450, y: 190, width: 300, height: 300,
    icon: 'chartLine', color: C.gold, strokeWidth: 1.3, opacity: 0.4,
  });

  const kick = t({
    id: `${spec.id}-kicker`, name: '章节眉标', x: 120, y: 134, width: 820, height: 42,
    text: `CHAPTER ${spec.displayIndex} · ${spec.kickerText}`,
    style: { fontSize: 24, fontWeight: 600, color: C.gold, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum(`${spec.id}-num`, spec.index, C.onDarkMuted);
  const bigIndex = t({
    id: `${spec.id}-index`, name: '章节大序号', x: 108, y: 176, width: 540, height: 220, text: spec.displayIndex, opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.gold, lineHeight: 1.05 },
  });
  const title = t({
    id: `${spec.id}-title`, name: '章节标题', x: 120, y: 392, width: 880, height: 116, text: spec.title,
    style: { fontFamily: SERIF_FONT, fontSize: 88, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15 },
  });
  const rule = shape('rect', {
    id: `${spec.id}-rule`, name: '标题引导线', x: 126, y: 530, width: 56, height: 6, radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const subtitle = t({
    id: `${spec.id}-sub`, name: '章节副标题', x: 200, y: 508, width: 800, height: 52, text: spec.subtitle,
    style: { fontSize: 30, fontWeight: 600, color: C.gold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: `${spec.id}-desc`, name: '章节导语', x: 124, y: 566, width: 730, height: 120, text: spec.desc,
    style: { fontSize: 22, fontWeight: 400, color: '#C9DCEA', lineHeight: 1.75, wrap: true },
  });

  // 右侧本章任务卡
  const missionChildren: SceneNode[] = [
    shape('roundRect', {
      id: `${spec.id}-mission-bg`, name: '章节任务卡底板', x: 0, y: 0, width: 760, height: 400, radius: 30,
      fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.navyLine, width: 2 }, shadow: darkShadow,
    }),
    icon({
      id: `${spec.id}-mission-icon`, name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'flag',
      color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1F4F70' }, radius: 16,
    }),
    t({
      id: `${spec.id}-mission-title`, name: '章节任务标题', x: 104, y: 30, width: 460, height: 46, text: '本章三件事',
      style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 },
    }),
    t({
      id: `${spec.id}-mission-chip`, name: '章节任务数量标签', x: 572, y: 34, width: 156, height: 36, text: '3 个任务',
      background: { type: 'solid', color: '#1F4F70' }, radius: 18,
      style: { fontSize: 17, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle' },
    }),
    t({
      id: `${spec.id}-mission-note`, name: '章节时间提示', x: 34, y: 354, width: 690, height: 30,
      text: '预计 8–10 分钟 · 互动与示例数据贯穿全章',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle' },
    }),
  ];
  spec.tasks.slice(0, 3).forEach((task, i) => {
    const rowY = 108 + i * 80;
    missionChildren.push(
      t({
        id: `${spec.id}-task-no-${i + 1}`, name: `任务序号 ${i + 1}`, x: 34, y: rowY, width: 46, height: 46,
        text: `0${i + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: 800, color: C.gold, valign: 'middle' },
      }),
      t({
        id: `${spec.id}-task-${i + 1}`, name: `任务 ${i + 1}`, x: 92, y: rowY - 4, width: 620, height: 62, text: task.text,
        style: { fontSize: 22, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    );
  });
  const mission = group(missionChildren, {
    id: `${spec.id}-mission`, name: '本章任务卡', x: 1040, y: 268, width: 760, height: 400,
  });

  const hotspots = spec.hotspots.slice(0, 3).map((item, i) => hotspot({
    id: item.id, name: `导读热点 · ${item.label}`, x: 150 + i * 240, y: 762, width: 46, height: 46,
    label: item.label, labelColor: C.onDark, labelPosition: 'right', color: item.color, pulse: true, tipWidth: 330, tip: item.tip,
  }));

  const cta = goldButton({
    id: `${spec.id}-cta`, name: `开始本节：${spec.ctaLabel}按钮`, label: spec.ctaLabel, x: 120, y: 852, width: 440, height: 68,
    fontSize: 25,
  });
  interact(cta, 'click', [act.audio('qr-audio-click', false), act.goto(spec.ctaTarget)]);
  popOnClick(cta, 420);

  const skip = darkGhostButton({
    id: `${spec.id}-skip`, name: `直接去：${spec.skipLabel}按钮`, label: spec.skipLabel, x: 584, y: 858, width: 350, height: 56,
    icon: 'target', iconPosition: 'left', fontSize: 21,
  });
  interact(skip, 'click', [act.audio('qr-audio-click', false), act.goto(spec.skipTarget)]);
  popOnClick(skip, 420);

  const hint = t({
    id: `${spec.id}-hint`, name: '章节操作提示', x: 950, y: 870, width: 700, height: 34,
    text: '点击三个热点先看导读，再选择学习路线 · 按 F 全屏',
    style: { fontSize: 18, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = pageFooter(`${spec.id}-footer`, spec.index, spec.footerLabel, true);

  add(p, halo, deco, kick, num, bigIndex, title, rule, subtitle, desc, mission, ...hotspots, cta, skip, hint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(bigIndex, 'zoomIn', 120, 620);
  enter(title, 'riseIn', 200, 640);
  enter(rule, 'wipeIn', 340, 500);
  enter(subtitle, 'riseIn', 380);
  enter(desc, 'fadeIn', 460);
  enter(mission, 'slideInRight', 300, 640);
  hotspots.forEach((item, i) => enter(item, 'pop', 620 + i * 60));
  enter(cta, 'zoomIn', 700);
  enter(skip, 'riseIn', 760);
  enter(hint, 'fadeIn', 840);
  enter(footer, 'fadeIn', 900, 420);
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(deco, 'float', { startMode: 'delay', delay: 300, duration: 5600 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.audio('qr-audio-click', false), act.goto(spec.ctaTarget)], { key: '1' });
  interact(p, 'keyDown', [act.audio('qr-audio-click', false), act.goto(spec.skipTarget)], { key: '2' });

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

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page('qr-cover', 'Q3 复盘启幕', { type: 'gradient', color: C.navyDeep, color2: '#143A56', angle: 135 });

  const halo = shape('ellipse', {
    id: 'qr-p1-halo', name: '封面光晕装饰', x: 1150, y: 40, width: 720, height: 720,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 },
  });
  const sparkles = icon({
    id: 'qr-p1-sparkles', name: '封面星光装饰', x: 948, y: 252, width: 64, height: 64,
    icon: 'sparkles', color: C.gold, strokeWidth: 1.8,
  });
  const hero = img({
    id: 'qr-p1-hero', name: 'Q3→Q4 经营冲刺主视觉', x: 1036, y: 148, width: 800, height: 552,
    assetId: 'qr-asset-hero', fit: 'contain', radius: 30, border: { color: '#FFFFFF', width: 0 }, shadow: darkShadow,
    alt: '季度经营主视觉：Q1 至 Q4 营收柱形依次升高，金色箭头指向 Q4 目标 7,600 万元，底部标注毛利率 70.5%、经营利润率 12.5% 与 NRR 106%',
  });

  const kick = t({
    id: 'qr-p1-kicker', name: '封面眉标', x: 120, y: 146, width: 800, height: 42,
    text: '2026 Q3 · 季度经营分析会',
    style: { fontSize: 24, fontWeight: 700, color: C.gold, letterSpacing: 5, valign: 'middle' },
  });
  const titleMain = t({
    id: 'qr-p1-title', name: '封面主标题', x: 120, y: 204, width: 880, height: 118, text: '季度经营分析',
    style: { fontFamily: SERIF_FONT, fontSize: 92, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15 },
  });
  const titleSub = t({
    id: 'qr-p1-subtitle', name: '封面副标题', x: 120, y: 326, width: 880, height: 92, text: 'Q3 复盘与 Q4 冲刺',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 800, color: C.gold, letterSpacing: 3, lineHeight: 1.2 },
  });
  const rule = shape('rect', {
    id: 'qr-p1-rule', name: '封面引导线', x: 124, y: 434, width: 64, height: 6, radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const sub1 = t({
    id: 'qr-p1-org', name: '会议名称', x: 124, y: 458, width: 860, height: 40,
    text: '澄明科技 · 2026 年 Q3 经营分析会',
    style: { fontSize: 26, fontWeight: 600, color: C.onDark, valign: 'middle' },
  });
  const sub2 = t({
    id: 'qr-p1-tagline', name: '封面标语', x: 124, y: 500, width: 880, height: 36,
    text: '用数据回答 Q3 做对了什么，用行动回答 Q4 怎么打',
    style: { fontSize: 21, color: C.onDarkSoft, valign: 'middle' },
  });
  const info = t({
    id: 'qr-p1-info', name: '课时与结构信息', x: 124, y: 550, width: 860, height: 36,
    text: '共 30 页 · 约 60 分钟 · 6 个章节 · 8 个互动玩法',
    style: { fontSize: 20, fontWeight: 600, color: '#F2C775', valign: 'middle', letterSpacing: 1 },
  });

  const startBtn = goldButton({
    id: 'qr-p1-start', name: '开始复盘按钮', label: '开始复盘', x: 124, y: 622, width: 300, height: 68, fontSize: 26,
  });
  interact(startBtn, 'click', [act.audio('qr-audio-click', false), act.goto('qr-ch1')]);
  popOnClick(startBtn, 420);
  const fullBtn = darkGhostButton({
    id: 'qr-p1-full', name: '全屏演示按钮', label: '全屏演示', x: 444, y: 628, width: 210, height: 58,
    icon: 'monitor', iconPosition: 'left', fontSize: 21,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  popOnClick(fullBtn);
  const soundBtn = darkGhostButton({
    id: 'qr-p1-sound', name: '提示音按钮', label: '提示音', x: 674, y: 628, width: 190, height: 58,
    icon: 'music', iconPosition: 'left', fontSize: 21,
  });
  interact(soundBtn, 'click', [act.audio('qr-audio-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);
  popOnClick(soundBtn);

  const hint = t({
    id: 'qr-p1-hint', name: '封面操作提示', x: 124, y: 716, width: 780, height: 34,
    text: '点击「开始复盘」进入第一章 · 按 F 切换全屏 · 按 1 快速开始',
    style: { fontSize: 18, color: C.onDarkMuted, valign: 'middle' },
  });
  const caption = t({
    id: 'qr-p1-caption', name: '封面数据注脚', x: 1040, y: 724, width: 760, height: 40,
    text: 'Q1 5,440 → Q2 6,120 → Q3 6,840 → Q4 目标 7,600（万元）',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, align: 'right', valign: 'middle' },
  });
  const num = pageNum('qr-p1-num', 1, C.onDarkMuted);
  const footer = t({
    id: 'qr-p1-footer', name: '页脚', x: 124, y: 1010, width: 1000, height: 26,
    text: '澄明科技 · 2026 Q3 经营分析 · 全篇为教学示例数据',
    style: { fontSize: 16, color: C.onDarkMuted, letterSpacing: 1, valign: 'middle' },
  });

  add(p, halo, sparkles, hero, kick, titleMain, titleSub, rule, sub1, sub2, info, startBtn, fullBtn, soundBtn, hint, caption, num, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(titleMain, 'riseIn', 100, 620);
  enter(titleSub, 'riseIn', 180, 600);
  enter(rule, 'wipeIn', 250, 500);
  enter(sub1, 'fadeIn', 300);
  enter(sub2, 'fadeIn', 340);
  enter(info, 'fadeIn', 380);
  enter(startBtn, 'zoomIn', 420);
  enter(fullBtn, 'riseIn', 480);
  enter(soundBtn, 'riseIn', 520);
  enter(hint, 'fadeIn', 560);
  enter(hero, 'zoomIn', 200, 680);
  enter(caption, 'fadeIn', 620);
  enter(footer, 'fadeIn', 800, 420);
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(sparkles, 'float', { startMode: 'delay', delay: 300, duration: 3600 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.audio('qr-audio-click', false), act.goto('qr-ch1')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '各位同事，欢迎来到澄明科技 2026 年 Q3 经营分析会。今天不谈感受，只讲数字和动作：前 30 分钟把 Q3 的成绩单拆开——6,840 万元营收、70.5% 毛利率、12.5% 经营利润率、106% 净收入留存率，哪一个数字最硬、哪一个还有水分；后 30 分钟把 Q4 的 7,600 万元目标拆到月、到战役、到负责人。本课共 30 页，大约 60 分钟，中间穿插 8 个互动玩法，每个约 2 分钟。右侧主视觉是一条从 5,440 万元一路上升到 7,600 万元目标的营收曲线。请点击「开始复盘」，或按数字键 1 进入第一章；需要投影时按 F 切换全屏。',
    goal: '用一句话点题：Q3 已收官，用数据复盘做对了什么；Q4 只剩 13 周，用行动回答怎么打。',
    points: [
      '今天的议程：经营全景 → 拆解增长 → 经营质量 → Q4 目标 → 风险与资源 → 90 天路线。',
      '全篇 30 页、约 60 分钟，含 6 个章节过场与 8 个互动玩法，数据均为教学示例。',
      '贯穿全篇的主张：先看结论，再看口径，最后落到可执行的动作。',
    ],
    question: '开场先抛一个悬念：Q3 营收 6,840 万元，比 Q2 多了 720 万元——这 720 万元里，是老客户增购贡献多，还是新签客户贡献多？',
    answer: '老客户增购贡献 808 万元，超过净增量本身；新签 353 万元，同时流失 441 万元。答案将在收入桥一页揭晓。',
    operation: '点击「开始复盘」进入第 2 页第一章；点击「全屏演示」或按 F 切换全屏；点击「提示音」试听，双击播放揭晓音；按数字键 1 可直接开始。',
    transition: '议程清楚了，先进入第一章，用一页仪表盘把 Q3 的四个关键数字和年度目标进度看清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 Q3 经营全景

function buildDashboardPage(): Page {
  const p = page('qr-dashboard', 'Q3 经营全景', { ...LIGHT_BG });

  const kick = kicker('qr-p3-kicker', 'Q3 经营全景 · EXECUTIVE DASHBOARD');
  const num = pageNum('qr-p3-num', 3);
  const title = pageTitle('qr-p3-title', '一页看懂 Q3：四个数字与一条曲线');
  const lead = pageLead('qr-p3-lead', '先看结论：规模稳、质量升、效率提。把鼠标移到 KPI 卡片上看口径，再切换右侧标签换视角。');

  const kpiSpecs = [
    {
      id: 'qr-p3-kpi-1', label: '营业收入 · Q3', valueText: '6,840 万元', to: 6840, decimals: 0, separator: true, suffix: ' 万元',
      delta: '环比 +11.8% · 同比 +23.9%', deltaColor: C.positive, accent: C.gold, iconName: 'chartBar',
      note: '营业收入 6,840 万元：合并口径、不含税、剔除内部交易；Q2 为 6,120 万元，Q3 环比 +11.8%、同比 +23.9%。',
    },
    {
      id: 'qr-p3-kpi-2', label: '毛利率', valueText: '70.5%', to: 70.5, decimals: 1, separator: false, suffix: '%',
      delta: '环比 +2.5pct · Q4 目标 72%', deltaColor: C.positive, accent: C.teal, iconName: 'chartPie',
      note: '毛利率 70.5% =（营业收入 − 营业成本）÷ 营业收入；环比提升 2.5pct，主要来自高毛利订阅业务占比提升。',
    },
    {
      id: 'qr-p3-kpi-3', label: '经营利润率 OPM', valueText: '12.5%', to: 12.5, decimals: 1, separator: false, suffix: '%',
      delta: '环比 +5.5pct · Q4 目标 14%', deltaColor: C.positive, accent: C.sky, iconName: 'target',
      note: '经营利润率 12.5% = 毛利率 70.5% − 经营费用率 58.0%；Q3 经营利润约 855 万元，环比近乎翻倍。',
    },
    {
      id: 'qr-p3-kpi-4', label: '净收入留存率 NRR', valueText: '106%', to: 106, decimals: 0, separator: false, suffix: '%',
      delta: '环比 +8pct · Q4 目标 110%', deltaColor: C.positive, accent: C.violet, iconName: 'refresh',
      note: 'NRR 106% =（期初客户留存收入 5,679 + 增购 808）÷ 期初收入 6,120；同时含增购与流失。',
    },
  ];

  const kpiCards: GroupNode[] = [];
  const counters: TextNode[] = [];
  kpiSpecs.forEach((spec, index) => {
    const value = t({
      id: `${spec.id}-value`, name: `${spec.label} 数值`, x: 24, y: 68, width: 350, height: 76, text: spec.valueText,
      counter: { from: 0, to: spec.to, decimals: spec.decimals, separator: spec.separator, prefix: '', suffix: spec.suffix },
      style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.ink, lineHeight: 1.15, valign: 'middle' },
    });
    counters.push(value);
    const card = group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`, name: `${spec.label} 卡片底板`, x: 0, y: 0, width: 390, height: 196, radius: 24,
          fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
        }),
        shape('rect', {
          id: `${spec.id}-bar`, name: `${spec.label} 强调条`, x: 26, y: 24, width: 42, height: 5, radius: 2.5,
          fill: { type: 'solid', color: spec.accent },
        }),
        icon({
          id: `${spec.id}-icon`, name: `${spec.label} 图标`, x: 326, y: 22, width: 40, height: 40,
          icon: spec.iconName, color: spec.accent, strokeWidth: 2,
        }),
        t({
          id: `${spec.id}-label`, name: `${spec.label} 名称`, x: 26, y: 38, width: 280, height: 30, text: spec.label,
          style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle' },
        }),
        value,
        t({
          id: `${spec.id}-delta`, name: `${spec.label} 变化`, x: 26, y: 146, width: 344, height: 30, text: spec.delta,
          style: { fontSize: 18, fontWeight: 600, color: spec.deltaColor, valign: 'middle' },
        }),
      ],
      { id: spec.id, name: `KPI 卡片 · ${spec.label}`, x: 120 + index * 430, y: 250, width: 390, height: 196 },
    );
    interact(card, 'hoverEnter', [act.setVar('qr_kpi_focus', spec.note)]);
    interact(card, 'click', [act.audio('qr-audio-click', false), act.setVar('qr_kpi_focus', spec.note)]);
    animate(card, 'hoverLift');
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    kpiCards.push(card);
  });

  const revenueChart = chart({
    id: 'qr-p3-chart', name: '季度营收柱状图', x: 120, y: 462, width: 900, height: 348,
    chartType: 'bar', title: '季度营收（万元）· Q4 为目标值',
    categories: ['Q1', 'Q2', 'Q3', 'Q4 目标'],
    series: [{ name: '营收（万元）', values: [5440, 6120, 6840, 7600], color: C.navy }],
    options: {
      palette: [...CHART_THEME], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 8000, smooth: false, fontSize: 15, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#B6C6D6', gridColor: '#E1E9F1', barRadius: 8, background: C.card, radius: 22, padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const viewTabs = tabs({
    id: 'qr-p3-tabs', name: '经营视角标签页', x: 1060, y: 462, width: 740, height: 348,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'qr-p3-tab-scale', label: '规模', icon: 'chartBar', title: '规模：收入稳中有进', body: 'Q3 营收 6,840 万元，环比 +11.8%、同比 +23.9%；前三季度累计 18,400 万元，完成全年 2.6 亿元目标的 70.8%。' },
      { id: 'qr-p3-tab-quality', label: '质量', icon: 'shield', title: '质量：毛利率站上 70%', body: '毛利率 70.5%（环比 +2.5pct），经营利润率 12.5%（+5.5pct），净收入留存率 106%（+8pct）：增长更有含金量。' },
      { id: 'qr-p3-tab-eff', label: '效率', icon: 'zap', title: '效率：费用率降了 3 个点', body: '经营费用率 58.0%（环比 −3.0pct）；人均季度营收 30.3 万元；CAC 回收期从 17 个月缩短到 14 个月。' },
    ],
    style: {
      accent: C.navy, cardBg: C.card, cardBorder: C.rule, tabBg: '#EAF0F7', activeTabColor: C.navy, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 14, cardRadius: 20, fontSize: 17, titleSize: 24, tabSize: 18,
    },
    shadow: cardShadow,
  });

  const scopeText = t({
    id: 'qr-p3-scope', name: '指标口径速查', x: 120, y: 822, width: 1680, height: 38,
    text: '口径速查：{{ qr_kpi_focus|把鼠标移到上方 KPI 卡片，或点击卡片，这里会显示对应指标的口径。 }}',
    background: { type: 'solid', color: C.card }, radius: 12, padding: 6,
    style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false },
  });

  const goalBar = progress({
    id: 'qr-p3-goal-bar', name: '年度目标进度条', x: 330, y: 17, width: 760, height: 22, value: 70.8,
    trackColor: C.track, fillColor: C.navy, fillColor2: C.gold, radius: 11, showLabel: false,
  });
  const goalStrip = group(
    [
      shape('roundRect', {
        id: 'qr-p3-goal-bg', name: '年度目标进度底板', x: 0, y: 0, width: 1680, height: 56, radius: 18,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 1.5 }, shadow: { enabled: true, color: C.navy, blur: 16, offsetX: 0, offsetY: 6, opacity: 0.08 },
      }),
      t({
        id: 'qr-p3-goal-label', name: '年度目标进度标签', x: 24, y: 10, width: 300, height: 36, text: '年度目标进度 70.8%',
        style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      goalBar,
      t({
        id: 'qr-p3-goal-note', name: '年度目标进度说明', x: 1110, y: 10, width: 546, height: 36,
        text: '累计 18,400 / 26,000 万元 · 距全年目标还差 7,600 万元',
        style: { fontSize: 17, color: C.body, align: 'right', valign: 'middle' },
      }),
    ],
    { id: 'qr-p3-goal', name: '年度目标进度条组', x: 120, y: 870, width: 1680, height: 56 },
  );

  const sparkEffect = effect({
    id: 'qr-p3-spark', name: '成绩单星光特效', x: 120, y: 250, width: 1680, height: 196,
    kind: 'sparkles', colors: [C.gold, '#8FD0F0', C.teal], count: 26, speed: 1.1, size: 0.9,
    loop: false, autoPlay: false, visible: false,
  });
  const sparkBtn = ghostButton({
    id: 'qr-p3-spark-btn', name: '点亮成绩单按钮', label: '点亮成绩单', x: 1460, y: 940, width: 250, height: 56,
    icon: 'sparkles', iconPosition: 'left', fontSize: 20,
  });
  interact(sparkBtn, 'click', [act.audio('qr-audio-sparkle', false), act.show('qr-p3-spark', 'none')]);
  popOnClick(sparkBtn);

  const { prev, next } = navButtons('qr-p3', 'qr-ch1', 'qr-whack', '下一关：打地鼠算账', 420);
  const hint = t({
    id: 'qr-p3-hint', name: '操作提示', x: 724, y: 950, width: 700, height: 34,
    text: '悬停或点击 KPI 卡片看口径 · 切换标签换视角 · 点亮成绩单触发星光',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p3-footer', 3, 'Q3 经营全景');

  add(p, kick, num, title, lead, ...kpiCards, revenueChart, viewTabs, scopeText, goalStrip, sparkEffect, sparkBtn, prev, next, hint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  kpiCards.forEach((card, index) => enter(card, 'riseIn', 220 + index * 70, 560));
  counters.forEach((value, index) => animate(value, 'counterUp', { startMode: 'delay', delay: 320 + index * 70, duration: 1500 }));
  enter(revenueChart, 'chartReveal', 380, 1100);
  enter(viewTabs, 'slideInRight', 420, 600);
  enter(scopeText, 'fadeIn', 540);
  enter(goalStrip, 'riseIn', 580, 540);
  animate(goalBar, 'barFill', { startMode: 'delay', delay: 660, duration: 900 });
  enter(sparkBtn, 'riseIn', 720);
  enter(prev, 'riseIn', 800);
  enter(next, 'zoomIn', 840);
  enter(hint, 'fadeIn', 880);
  enter(footer, 'fadeIn', 920, 420);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '先看这一页的四个数字：营业收入 6,840 万元，环比 +11.8%、同比 +23.9%；毛利率 70.5%，环比 +2.5 个百分点；经营利润率 12.5%，环比 +5.5 个百分点；净收入留存率 NRR 106%，环比提升 8 个百分点。请一位同事把鼠标移到四张 KPI 卡片上，下方「口径速查」会显示每个指标的算法与口径。再切换右侧「规模 / 质量 / 效率」三个标签，串起三句结论：规模稳中有进、毛利率站上 70%、费用率降了 3 个点。中间柱状图看季度走势：Q1 5,440 → Q2 6,120 → Q3 6,840 → Q4 目标 7,600 万元；底部进度条显示全年 2.6 亿元目标已完成 70.8%，还差 7,600 万元。最后可以点「点亮成绩单」触发星光。',
    goal: '用四个 KPI、一张趋势图和一条年度进度，让听众在 2 分钟内建立 Q3 的整体印象：增长快、质量升、效率提。',
    points: [
      '规模：Q3 营收 6,840 万元，环比 +11.8%、同比 +23.9%；全年 2.6 亿元已完成 70.8%。',
      '质量：毛利率 70.5%（+2.5pct）、经营利润率 12.5%（+5.5pct）、NRR 106%（+8pct）。',
      '效率：经营费用率 58.0%（−3.0pct），人均季度营收 30.3 万元，CAC 回收期 14 个月。',
      '口径统一：营收为合并口径、不含税、剔除内部交易；四项指标均可在卡片上查看算法。',
    ],
    question: '如果只能选一个指标来判断“增长是否健康”，你会选营收增速还是 NRR？为什么？',
    answer: '选 NRR 更能判断增长质量：106% 说明老客户不但没有流失，还通过增购净增 6%；若 NRR 长期低于 100%，收入增长就只能靠不断烧钱买新客。',
    operation: '把鼠标移到四张 KPI 卡片上，或用鼠标点击卡片，下方「口径速查」会显示对应口径；点击右侧「规模 / 质量 / 效率」标签切换视角；点击「点亮成绩单」触发星光特效；点击「下一关：打地鼠算账」或按「下一页」继续。',
    transition: '数字看完了，接下来玩一局「打地鼠算账」，亲手把净增客户算出来。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 玩法① 打地鼠算账

function buildWhackPage(): Page {
  const p = page('qr-whack', '玩法① 打地鼠算账', { ...LIGHT_BG });

  const kick = kicker('qr-p4-kicker', '玩法① · 打地鼠算账');
  const num = pageNum('qr-p4-num', 4);
  const title = pageTitle('qr-p4-title', '打地鼠算账：净增客户能凑满几组？');
  const lead = pageLead('qr-p4-lead', '先算净增 = 新签 − 流失，再按「每 10 家凑 1 组」凑满整组。结果是几，就敲几只地鼠——敲满即通关！');

  const dataRows: SceneNode[] = [];
  const rowSpecs = [
    { label: '期初付费客户（Q2 末）', value: '1,382 家', color: C.ink },
    { label: 'Q3 新签客户', value: '+104 家', color: C.positive },
    { label: 'Q3 流失客户', value: '−28 家', color: C.negative },
  ];
  rowSpecs.forEach((row, i) => {
    const y = 84 + i * 44;
    dataRows.push(
      t({
        id: `qr-p4-row-label-${i + 1}`, name: `数据行标签 ${i + 1}`, x: 30, y, width: 340, height: 32, text: row.label,
        style: { fontSize: 20, fontWeight: 500, color: C.body, valign: 'middle' },
      }),
      t({
        id: `qr-p4-row-value-${i + 1}`, name: `数据行数值 ${i + 1}`, x: 360, y, width: 170, height: 32, text: row.value,
        style: { fontSize: 22, fontWeight: 700, color: row.color, align: 'right', valign: 'middle' },
      }),
    );
  });

  const tipText = t({
    id: 'qr-p4-tip', name: '配组提示（初始隐藏）', x: 30, y: 528, width: 500, height: 86, visible: false,
    text: '提示：净增 = 104 − 28 = 76 家；76 ÷ 10 = 7 余 6，所以能凑满 7 组，余下 6 家留作下一组。',
    background: { type: 'solid', color: '#EAF1F8' }, radius: 16, padding: 14,
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const resetBtn = goldButton({
    id: 'qr-p4-reset', name: '重新开始按钮', label: '重新开始', x: 30, y: 452, width: 220, height: 56,
    icon: 'refresh', iconPosition: 'left', fontSize: 21,
  });
  const tipBtn = ghostButton({
    id: 'qr-p4-tip-btn', name: '看提示按钮', label: '看提示', x: 270, y: 452, width: 170, height: 56,
    icon: 'lightbulb', iconPosition: 'left', fontSize: 20,
  });

  const card = group(
    [
      shape('roundRect', {
        id: 'qr-p4-card-bg', name: '题面底板', x: 0, y: 0, width: 560, height: 620, radius: 28,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'qr-p4-chip', name: '关卡徽标', x: 30, y: 26, width: 214, height: 36, text: '闯关挑战 · 算数关',
        background: { type: 'solid', color: C.goldTint }, radius: 18,
        style: { fontSize: 17, fontWeight: 700, color: C.goldInk, align: 'center', valign: 'middle' },
      }),
      ...dataRows,
      shape('rect', { id: 'qr-p4-divider', name: '分隔线', x: 30, y: 216, width: 500, height: 2, fill: { type: 'solid', color: C.rule } }),
      t({
        id: 'qr-p4-question', name: '题目', x: 30, y: 232, width: 500, height: 78,
        text: '净增客户按每 10 家凑 1 组，最多能凑满几组？',
        style: { fontSize: 25, fontWeight: 700, color: C.ink, lineHeight: 1.4, wrap: true },
      }),
      t({
        id: 'qr-p4-counter', name: '已敲击动态计数', x: 30, y: 326, width: 500, height: 58, text: '已敲 {{qr_whack_hits}} / 7 只',
        background: { type: 'solid', color: C.paper }, radius: 16, padding: 4,
        style: { fontSize: 30, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' },
      }),
      t({
        id: 'qr-p4-state', name: '通关状态动态提示', x: 30, y: 396, width: 500, height: 34,
        text: '{{ qr_whack_hits == "7" ? "达标！7 组凑满，通关成功" : "继续敲：每只地鼠代表 1 组" }}',
        style: { fontSize: 19, fontWeight: 600, color: C.tealDark, align: 'center', valign: 'middle' },
      }),
      resetBtn,
      tipBtn,
      tipText,
    ],
    { id: 'qr-p4-card', name: '题面与计数面板', x: 120, y: 268, width: 560, height: 620 },
  );

  // 右侧 3×3 地鼠场地
  const boardBg = shape('roundRect', {
    id: 'qr-p4-board-bg', name: '地鼠场地底板', x: 720, y: 264, width: 1080, height: 648, radius: 32,
    fill: { type: 'linear', color: '#EAF1F8', color2: '#D7E5F3', angle: 160, opacity: 1 },
    stroke: { color: '#C5D5E5', width: 2 }, shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'qr-p4-board-status', name: '场地动态计数', x: 900, y: 280, width: 720, height: 44,
    text: '已敲 {{qr_whack_hits}} / 7 只 · 凑满 7 组即通关',
    style: { fontSize: 26, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' },
  });
  const boardDeco = icon({
    id: 'qr-p4-board-deco', name: '场地装饰靶心', x: 1700, y: 280, width: 62, height: 62,
    icon: 'target', color: '#AFC6DA', strokeWidth: 1.8,
  });

  const molePositions = [
    { x: 812, y: 360 }, { x: 1140, y: 360 }, { x: 1468, y: 360 },
    { x: 812, y: 556 }, { x: 1140, y: 556 }, { x: 1468, y: 556 },
    { x: 812, y: 752 }, { x: 1140, y: 752 }, { x: 1468, y: 752 },
  ];
  const boardLayer: SceneNode[] = [];
  const moles: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    boardLayer.push(
      shape('ellipse', {
        id: `qr-p4-mound-${n}`, name: `地鼠洞 ${n}`, x: pos.x + 8, y: pos.y + 62, width: 244, height: 58,
        fill: { type: 'solid', color: '#7A5233' }, stroke: { color: '#5C3C24', width: 2 },
      }),
    );
    const mole = btn({
      id: `qr-p4-mole-${n}`, name: `地鼠 ${n}`, x: pos.x, y: pos.y, width: 260, height: 110,
      label: '地鼠', icon: 'target', iconPosition: 'left', hoverEffect: 'scale',
      style: {
        background: '#A9743F', hoverBackground: '#BE8750', textColor: '#FFF8EC', fontSize: 24, fontWeight: 700,
        radius: 42, borderColor: '#6B4A2A', borderWidth: 3, paddingX: 18,
      },
    });
    const shakeClip = animate(mole, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0 });
    interact(mole, 'click', [
      act.audio('qr-audio-click', false),
      act.branch(when('qr_whack_hits', 'lt', '7'), [
        act.addVar('qr_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('qr-p4-spark', 'none'),
        act.branch(when('qr_whack_hits', 'gte', '7'), [
          act.show('qr-p4-win', 'pop'),
          act.show('qr-p4-confetti', 'none'),
          act.audio('qr-audio-success', false),
        ], []),
      ], [
        act.play(mole.id, shakeClip.id),
      ]),
    ]);
    moles.push(mole);
    boardLayer.push(mole);
  });

  const winBanner = bannerBox({
    id: 'qr-p4-win', name: '通关成功横幅', x: 900, y: 500, width: 720, height: 132,
    iconName: 'trophy', accent: C.positive, bg: '#F2FBF6', stroke: '#6DC79E',
    title: '通关成功！7 组凑满，净增 76 家',
    body: '104 − 28 = 76 家净增，76 ÷ 10 = 7 余 6：能凑满 7 组，余下 6 家留作下一组。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const sparkEffect = effect({
    id: 'qr-p4-spark', name: '敲击星光特效', x: 720, y: 264, width: 1080, height: 648,
    kind: 'sparkles', colors: [C.gold, '#5FA8D3', C.onDark], count: 18, speed: 1.1, size: 0.9,
    loop: false, autoPlay: false, visible: false,
  });
  const confettiEffect = effect({
    id: 'qr-p4-confetti', name: '通关彩带特效', x: 720, y: 264, width: 1080, height: 648,
    kind: 'confetti', colors: [C.gold, '#5FA8D3', C.teal, C.onDark], count: 46, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const resetActions = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_whack_hits', '0'),
    act.hide('qr-p4-win', 'fade'),
    act.hide('qr-p4-spark', 'none'),
    act.hide('qr-p4-confetti', 'none'),
    act.hide('qr-p4-tip', 'none'),
    ...moles.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetActions());
  popOnClick(resetBtn);
  interact(tipBtn, 'click', [act.audio('qr-audio-click', false), act.toggle('qr-p4-tip', 'rise')]);
  popOnClick(tipBtn);

  const { prev, next } = navButtons('qr-p4', 'qr-dashboard', 'qr-trend', '继续：营收趋势', 380);
  const boardHint = t({
    id: 'qr-p4-board-hint', name: '玩法说明', x: 720, y: 944, width: 1000, height: 34,
    text: '敲满 7 只即通关；再点只会让地鼠摇头 · 按 R 重置本页 · 按 F 全屏',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p4-footer', 4, '玩法① 打地鼠算账');

  add(
    p, kick, num, title, lead, card, boardBg, boardStatus, boardDeco, ...boardLayer, winBanner,
    sparkEffect, confettiEffect, prev, next, boardHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_whack_hits', '0'),
    act.hide('qr-p4-win', 'none'),
    act.hide('qr-p4-spark', 'none'),
    act.hide('qr-p4-confetti', 'none'),
    act.hide('qr-p4-tip', 'none'),
    ...moles.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', resetActions(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(card, 'slideInLeft', 200, 620);
  enter(resetBtn, 'riseIn', 600);
  enter(tipBtn, 'riseIn', 640);
  enter(boardBg, 'zoomIn', 220, 620);
  enter(boardStatus, 'fadeIn', 420);
  enter(boardDeco, 'sway', 300, 6000);
  moles.forEach((mole, i) => enter(mole, 'pop', 460 + i * 45, 460));
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(boardHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '现在玩一局「打地鼠算账」。左侧给的是 Q3 客户数据：期初付费客户 1,382 家、Q3 新签 104 家、Q3 流失 28 家。先请一位同学口算：净增 = 104 − 28 = 76 家；题目再问“每 10 家凑 1 组，最多能凑满几组？”——76 ÷ 10 = 7 余 6，最多凑满 7 组。请这位同学上来敲地鼠：每敲一只，左侧「已敲 x / 7 只」和场地上方计数同步加 1；敲满 7 只时会出现通关横幅并撒下彩带。若还没算清，可以先点「看提示」；想重来，点「重新开始」或按 R 键，地鼠会全部回到洞里。敲够 7 只后再点，地鼠只会摇头提醒，不会扣分。',
    goal: '通过“算净增 → 凑整组 → 敲地鼠”的小游戏，巩固“新签 − 流失 = 净增”的口径，并体验 76 ÷ 10 = 7 余 6 的整除判断。',
    points: [
      '净增客户 = 新签 − 流失 = 104 − 28 = 76 家；期初 1,382 + 76 = 期末 1,458 家。',
      '每 10 家凑 1 组：76 ÷ 10 = 7 余 6，能凑满 7 组，余下 6 家留作下一组。',
      '规则：结果是几就敲几只地鼠，动态计数显示“已敲 x / 7 只”；敲满触发通关横幅与彩带。',
      '数据口径：客户按有实付订单的企业去重计数，流失指合同到期未续或无购买 90 天以上。',
    ],
    question: '如果 Q3 新签不是 104 家而是 124 家，流失仍是 28 家，能凑满几组？会多敲几只地鼠？',
    answer: '净增 = 124 − 28 = 96 家，96 ÷ 10 = 9 余 6，能凑满 9 组，比现在多敲 2 只地鼠。',
    operation: '点击 9 只地鼠中的任意一只进行敲击，计数同步更新；点「看提示」查看配组思路；点「重新开始」或按 R 重置计数与地鼠；按 F 切换全屏；点「继续：营收趋势」进入下一页。',
    transition: '把客户账算清楚了，我们再把镜头拉远，看四个季度的营收曲线是怎么走出来的。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 营收趋势

function buildTrendPage(): Page {
  const p = page('qr-trend', '营收趋势：稳步上行的曲线', { ...LIGHT_BG });

  const kick = kicker('qr-p5-kicker', 'Q3 营收趋势 · REVENUE TREND');
  const num = pageNum('qr-p5-num', 5);
  const title = pageTitle('qr-p5-title', '营收趋势：一条稳步上行的曲线');
  const lead = pageLead('qr-p5-lead', '四个季度连续增长：Q1 5,440 → Q2 6,120 → Q3 6,840 → Q4 目标 7,600 万元。点击右侧标签看增速、结构与目标进度。');

  const trendChart = chart({
    id: 'qr-p5-chart', name: '季度营收折线图', x: 120, y: 262, width: 960, height: 396,
    chartType: 'line', title: '季度营收（万元）· Q4 为目标值',
    categories: ['Q1', 'Q2', 'Q3', 'Q4 目标'],
    series: [{ name: '营收（万元）', values: [5440, 6120, 6840, 7600], color: C.navy }],
    options: {
      palette: [...CHART_THEME], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 4000, yMax: 8500, smooth: true, pointRadius: 6, fontSize: 15, titleSize: 21, titleColor: C.ink,
      textColor: C.body, axisColor: '#B6C6D6', gridColor: '#E1E9F1', background: C.card, radius: 22, padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const hsQ3 = hotspot({
    id: 'qr-p5-hs-q3', name: '热点 · Q3 拐点', x: 728, y: 400, width: 46, height: 46,
    label: 'Q3 拐点', labelColor: C.goldInk, labelPosition: 'top', color: C.gold, pulse: true, tipWidth: 320,
    tip: 'Q3 营收 6,840 万元，环比 +11.8%、同比 +23.9%；单季经营利润约 855 万元，环比近乎翻倍。',
  });
  const hsQ4 = hotspot({
    id: 'qr-p5-hs-q4', name: '热点 · Q4 目标', x: 956, y: 326, width: 46, height: 46,
    label: 'Q4 目标', labelColor: C.navy, labelPosition: 'right', color: C.navy, pulse: true, tipWidth: 320,
    tip: 'Q4 目标 7,600 万元：环比 +11.1%、同比 +25.0%；需要新签 120 家与 NRR 110% 一起撑住。',
  });

  const trendTabs = tabs({
    id: 'qr-p5-tabs', name: '趋势解读标签页', x: 1110, y: 262, width: 690, height: 396,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'qr-p5-tab-yoy', label: '同比', icon: 'chartLine', title: '同比：+23.9%，增速逐季抬升', body: 'Q3 营收 6,840 万元，较 2025 年同期 5,520 万元增长 23.9%；Q2 同比 +20.0%，Q4 目标同比 +25.0%。' },
      { id: 'qr-p5-tab-qoq', label: '环比', icon: 'refresh', title: '环比：+11.8%，连续 3 季增长', body: 'Q2 6,120 → Q3 6,840 万元，增量 720 万元：存量增购 +808、新签 +353，抵消流失 −441。' },
      { id: 'qr-p5-tab-goal', label: '目标', icon: 'target', title: '目标：Q4 需跨过 7,600 万', body: '全年 2.6 亿元已完成 70.8%；Q4 月均需 2,533 万元：10 月 2,400、11 月 2,550、12 月 2,650。' },
    ],
    style: {
      accent: C.navy, cardBg: C.card, cardBorder: C.rule, tabBg: '#EAF0F7', activeTabColor: C.navy, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 14, cardRadius: 20, fontSize: 19, titleSize: 25, tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 左下：季度营收占全年目标比重
  const qoqBars: { bar: ReturnType<typeof progress> }[] = [];
  const qoqRows = [
    { label: 'Q2 6,120 万 · 环比 +12.5%', value: 23.5, text: '23.5%', color: C.navy, color2: C.navyLight },
    { label: 'Q3 6,840 万 · 环比 +11.8%', value: 26.3, text: '26.3%', color: C.gold, color2: C.goldStrong },
    { label: 'Q4 目标 7,600 万 · 环比 +11.1%', value: 29.2, text: '29.2%', color: C.teal, color2: '#6BC4B8' },
  ];
  const qoqChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p5-qoq-bg', name: '季度占比底板', x: 0, y: 0, width: 960, height: 244, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({
      id: 'qr-p5-qoq-title', name: '季度占比标题', x: 26, y: 14, width: 820, height: 38,
      text: '季度营收占全年目标比重（全年 26,000 万元）',
      style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle' },
    }),
  ];
  qoqRows.forEach((row, i) => {
    const y = 58 + i * 60;
    const bar = progress({
      id: `qr-p5-qoq-bar-${i + 1}`, name: `季度占比进度 ${i + 1}`, x: 350, y: y + 4, width: 380, height: 20, value: row.value,
      trackColor: C.track, fillColor: row.color, fillColor2: row.color2, radius: 10, showLabel: false,
    });
    qoqBars.push({ bar });
    qoqChildren.push(
      t({
        id: `qr-p5-qoq-label-${i + 1}`, name: `季度占比标签 ${i + 1}`, x: 26, y, width: 310, height: 32, text: row.label,
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' },
      }),
      bar,
      t({
        id: `qr-p5-qoq-value-${i + 1}`, name: `季度占比数值 ${i + 1}`, x: 750, y, width: 180, height: 32, text: row.text,
        style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.ink, align: 'right', valign: 'middle' },
      }),
    );
  });
  const qoqGroup = group(qoqChildren, { id: 'qr-p5-qoq', name: '季度营收占比组', x: 120, y: 678, width: 960, height: 244 });

  // 右下：目标对照与 3 条亮点
  const notesBtn = navyButton({
    id: 'qr-p5-notes-btn', name: '查看 Q3 三条亮点按钮', label: '看 3 条 Q3 亮点', x: 26, y: 148, width: 250, height: 52,
    icon: 'sparkles', iconPosition: 'left', fontSize: 19,
  });
  interact(notesBtn, 'click', [act.audio('qr-audio-click', false), act.toggle('qr-p5-notes', 'rise')]);
  popOnClick(notesBtn);
  const notesText = t({
    id: 'qr-p5-notes', name: 'Q3 三条亮点（初始隐藏）', x: 294, y: 136, width: 372, height: 96, visible: false,
    text: '① 单季经营利润 855 万元，环比 +99.8%\n② 高毛利订阅业务占比 56.0%\n③ 新签客户 104 家，创季度新高',
    style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });
  const hsTarget = hotspot({
    id: 'qr-p5-hs-target', name: '热点 · 全年目标口径', x: 638, y: 20, width: 42, height: 42,
    label: '2.6 亿口径', labelColor: C.navy, labelPosition: 'left', color: C.navy, pulse: true, tipWidth: 320,
    tip: '全年目标 2.6 亿元 = Q1 5,440 + Q2 6,120 + Q3 6,840 + Q4 7,600 = 26,000 万元。',
  });
  const targetGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p5-target-bg', name: '目标对照底板', x: 0, y: 0, width: 690, height: 244, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'qr-p5-target-title', name: '目标对照标题', x: 26, y: 14, width: 520, height: 38,
        text: '目标对照与 Q3 亮点', style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      t({
        id: 'qr-p5-target-body', name: '目标对照正文', x: 26, y: 58, width: 636, height: 74,
        text: '全年目标 2.6 亿元，前三季度累计 18,400 万元（70.8%）；Q4 需完成 7,600 万元，月均约 2,533 万元。',
        style: { fontSize: 18, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      notesBtn,
      notesText,
      hsTarget,
    ],
    { id: 'qr-p5-target', name: '目标对照面板', x: 1110, y: 678, width: 690, height: 244 },
  );

  const { prev, next } = navButtons('qr-p5', 'qr-whack', 'qr-structure', '下一站：收入结构', 400);
  const hint = t({
    id: 'qr-p5-hint', name: '操作提示', x: 724, y: 950, width: 900, height: 34,
    text: '点击图表热点看季度拐点 · 切换右侧标签看同比、环比与目标',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p5-footer', 5, '营收趋势');

  add(p, kick, num, title, lead, trendChart, hsQ3, hsQ4, trendTabs, qoqGroup, targetGroup, prev, next, hint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(trendChart, 'chartReveal', 200, 1100);
  enter(trendTabs, 'slideInRight', 260, 600);
  enter(hsQ3, 'pop', 600);
  enter(hsQ4, 'pop', 660);
  enter(qoqGroup, 'riseIn', 360, 560);
  qoqBars.forEach((item, i) => animate(item.bar, 'barFill', { startMode: 'delay', delay: 460 + i * 80, duration: 800 }));
  enter(targetGroup, 'riseIn', 420, 560);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(hint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  interact(p, 'pageEnter', [act.hide('qr-p5-notes', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看趋势。折线图给出四个季度的营收：Q1 5,440 万元、Q2 6,120 万元、Q3 6,840 万元、Q4 目标 7,600 万元——三个季度环比增速分别是 +12.5%、+11.8%、+11.1%，是一条稳步上行的曲线。请一位同学点击图上的两个热点：「Q3 拐点」说明 Q3 营收 6,840 万元、同比 +23.9%、单季经营利润 855 万元近乎翻倍；「Q4 目标」说明 Q4 需要新签 120 家与 NRR 110% 才能撑住 7,600 万元。再切换右侧「同比 / 环比 / 目标」三个标签，把增速的来源、Q4 的按月节奏讲清楚。左下三条进度条把每个季度放回全年 2.6 亿元目标里看：Q2 占 23.5%、Q3 占 26.3%、Q4 目标占 29.2%。最后点击「看 3 条 Q3 亮点」展开三条总结。',
    goal: '用一条折线和三个标签，讲清 Q3 的增长节奏：同比 +23.9%、环比 +11.8%，以及 Q4 的 7,600 万元目标如何按月落地。',
    points: [
      '季度营收：Q1 5,440 → Q2 6,120 → Q3 6,840 → Q4 目标 7,600 万元，连续三个季度环比两位数增长。',
      '同比：Q3 同比 +23.9%，Q2 同比 +20.0%，Q4 目标同比 +25.0%，增速逐季抬升。',
      '环比：Q3 增量 720 万元 = 增购 808 万 + 新签 353 万 − 流失 441 万。',
      '全年 2.6 亿元目标已完成 70.8%，Q4 月均需 2,533 万元：10 月 2,400 / 11 月 2,550 / 12 月 2,650。',
    ],
    question: '为什么 Q3 营收环比只增长 11.8%，但经营利润却几乎翻倍？',
    answer: '因为毛利率提升 2.5pct 且费用率下降 3.0pct：收入增长同时，毛利端和费用端一起改善，经营利润率从 7.0% 提升到 12.5%，所以利润增速远高于营收增速。',
    operation: '点击折线图上的「Q3 拐点」「Q4 目标」两个热点查看说明；点击右侧「同比 / 环比 / 目标」标签切换解读；点击「看 3 条 Q3 亮点」展开亮点文字；点击「下一站：收入结构」继续。',
    transition: '知道“涨了多少”还不够，下一站看“从哪里涨的”——拆开四条业务线的收入结构。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 收入结构

function buildStructurePage(): Page {
  const p = page('qr-structure', '收入结构：四条业务线', { ...LIGHT_BG });

  const kick = kicker('qr-p6-kicker', '收入结构 · REVENUE MIX');
  const num = pageNum('qr-p6-num', 6);
  const title = pageTitle('qr-p6-title', '收入结构：四条业务线，谁在领跑？');
  const lead = pageLead('qr-p6-lead', 'Q3 营收 6,840 万元拆成四条业务线：点击图表看占比、对照数据表，再翻看两张复盘卡。');

  const mixDonut = chart({
    id: 'qr-p6-donut', name: '业务线营收环形图', x: 120, y: 262, width: 640, height: 428,
    chartType: 'donut', title: 'Q3 营收构成（万元）',
    categories: ['智能办公 SaaS', '行业解决方案', '数据增值服务', '生态合作'],
    series: [{ name: 'Q3 营收', values: [3830, 1780, 860, 370], color: C.navy }],
    options: {
      palette: [C.navy, C.gold, C.teal, C.sky], showLegend: true, showValues: true, showGrid: false, showAxis: false,
      smooth: false, valueSuffix: ' 万', fontSize: 17, titleSize: 22, titleColor: C.ink, textColor: C.body,
      axisColor: '#B6C6D6', gridColor: '#E1E9F1', donutInner: 0.62, background: C.card, radius: 22, padding: 20,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const mixTable = table({
    id: 'qr-p6-table', name: '业务线收入与毛利表', x: 780, y: 262, width: 1020, height: 234,
    columns: ['业务线', 'Q2 收入', 'Q3 收入', '环比', 'Q3 毛利率'],
    rows: [
      ['智能办公 SaaS', '3,370', '3,830', '+13.6%', '84%'],
      ['行业解决方案', '1,650', '1,780', '+7.9%', '45%'],
      ['数据增值服务', '720', '860', '+19.4%', '72%'],
      ['生态合作', '380', '370', '−2.6%', '50%'],
    ],
    columnWeights: [1.45, 0.95, 0.95, 0.85, 0.85],
    style: {
      headerBg: C.navy, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F3F7FB', borderColor: '#E2EAF2',
      borderWidth: 1, textColor: C.ink, fontSize: 17, headerFontSize: 17, paddingX: 16, rowHeight: 46,
      headerHeight: 46, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const flipSaas = flip({
    id: 'qr-p6-flip-saas', name: '复盘卡 · 智能办公 SaaS', x: 780, y: 550, width: 500, height: 280,
    radius: 22, titleSize: 25, bodySize: 17, hint: '点击翻面',
    front: {
      title: '智能办公 SaaS：增长主引擎',
      body: '占比 56.0%，环比 +13.6%，毛利率 84%。点击翻面，看它为什么这么“能打”。',
      background: C.card, color: C.ink, accent: C.navy,
    },
    back: {
      title: '订阅制：可预测的高毛利',
      body: '年费订阅带来高续费与高毛利（84%）；「澄明 Copilot」上线后，增购率提升至 13.2%，NRR 回到 106%。',
      background: C.navy, color: C.onDark, accent: C.gold,
    },
    shadow: cardShadow,
  });
  const flipSolution = flip({
    id: 'qr-p6-flip-solution', name: '复盘卡 · 行业解决方案', x: 1300, y: 550, width: 500, height: 280,
    radius: 22, titleSize: 25, bodySize: 17, hint: '点击翻面',
    front: {
      title: '行业解决方案：规模大、毛利低',
      body: '占比 26.0%，毛利率仅 45%，交付周期 32 天。点击翻面，看提效的关键抓手。',
      background: C.card, color: C.ink, accent: C.goldDark,
    },
    back: {
      title: '项目制：交付人效是关键',
      body: '毛利率 45% 来自项目人力投入；交付周期已从 45 天压到 32 天，Q4 目标：毛利率 48%、交付 24 天。',
      background: C.navyCard, color: C.onDark, accent: C.gold,
    },
    shadow: cardShadow,
  });
  [flipSaas, flipSolution].forEach((card) => {
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);
  });

  const shareBars: { bar: ReturnType<typeof progress> }[] = [];
  const shareChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p6-share-bg', name: '结构速读底板', x: 0, y: 0, width: 620, height: 208, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({
      id: 'qr-p6-share-title', name: '结构速读标题', x: 24, y: 14, width: 540, height: 36, text: '结构速读：高毛利业务占比在提升',
      style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
    }),
  ];
  const shareRows = [
    { label: '订阅收入占比（Q4 目标 60%）', value: 56, color: C.navy, color2: C.gold },
    { label: '高毛利业务占比（SaaS + 数据增值）', value: 68.6, color: C.teal, color2: C.sky },
  ];
  shareRows.forEach((row, i) => {
    const y = 62 + i * 64;
    const bar = progress({
      id: `qr-p6-share-bar-${i + 1}`, name: `结构占比进度 ${i + 1}`, x: 24, y: y + 30, width: 572, height: 20, value: row.value,
      trackColor: C.track, fillColor: row.color, fillColor2: row.color2, radius: 10, showLabel: true, labelColor: C.ink,
      fontSize: 17, labelPosition: 'right',
    });
    shareBars.push({ bar });
    shareChildren.push(
      t({
        id: `qr-p6-share-label-${i + 1}`, name: `结构占比标签 ${i + 1}`, x: 24, y, width: 560, height: 28, text: row.label,
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle' },
      }),
      bar,
    );
  });
  const shareGroup = group(shareChildren, { id: 'qr-p6-share', name: '结构速读面板', x: 120, y: 714, width: 620, height: 208 });

  const { prev, next } = navButtons('qr-p6', 'qr-trend', 'qr-ch2', '进入第 02 章：拆解增长', 430);
  const hint = t({
    id: 'qr-p6-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '点击两张卡片翻面看复盘 · 双击卡片播放提示音 · 切换图表与表格对照四条业务线',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p6-footer', 6, '收入结构');

  add(p, kick, num, title, lead, mixDonut, mixTable, flipSaas, flipSolution, shareGroup, prev, next, hint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(mixDonut, 'chartReveal', 200, 1100);
  enter(mixTable, 'slideInRight', 260, 600);
  enter(flipSaas, 'riseIn', 360, 560);
  enter(flipSolution, 'riseIn', 420, 560);
  enter(shareGroup, 'riseIn', 480, 560);
  shareBars.forEach((item, i) => animate(item.bar, 'barFill', { startMode: 'delay', delay: 560 + i * 80, duration: 800 }));
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(hint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      'Q3 的 6,840 万元由四条业务线组成：智能办公 SaaS 3,830 万元、占 56.0%，环比 +13.6%，毛利率 84%；行业解决方案 1,780 万元、占 26.0%，环比 +7.9%，毛利率 45%；数据增值服务 860 万元、占 12.6%，环比 +19.4%，毛利率 72%；生态合作 370 万元、占 5.4%，环比 −2.6%。请大家先看左侧环形图，再对照右上数据表。请两位同学分别点击两张翻转卡：第一张说明订阅制为什么是“可预测的高毛利”；第二张说明项目制交付的毛利短板，要靠标准化包与 AI 提效把毛利率从 45% 提到 48%、交付周期从 32 天压到 24 天。左下两条进度条提醒我们结构在变好：订阅收入占比 56%（Q4 目标 60%），高毛利业务占比已达 68.6%。',
    goal: '读懂四条业务线的规模、增速与毛利率差异，理解“结构优化”如何把整体毛利率推到 70.5%。',
    points: [
      '智能办公 SaaS：3,830 万元、占 56.0%、环比 +13.6%、毛利率 84%，是增长主引擎。',
      '行业解决方案：1,780 万元、占 26.0%、环比 +7.9%、毛利率 45%，交付人效是关键。',
      '数据增值服务：860 万元、占 12.6%、环比 +19.4%，增速最快；生态合作 370 万元、环比 −2.6%。',
      '高毛利业务（SaaS + 数据增值）合计占比 68.6%，带动整体毛利率环比提升 2.5pct。',
    ],
    question: '如果行业解决方案的占比继续提高，整体毛利率会怎么变化？经营上应该怎么平衡？',
    answer: '行业解决方案毛利率 45%，低于整体 70.5%；若占比提高而毛利率不变，会拉低整体毛利率。平衡做法是先用标准化包与 AI 提效把方案毛利率提升到 48%，同时保持订阅与数据增值的高增长。',
    operation: '先看左侧环形图并读右上数据表；点击两张翻转卡翻面查看复盘结论（双击卡片播放揭晓音）；对照左下两条进度条讲结构变化；点击「进入第 02 章：拆解增长」继续。',
    transition: '结构看清了，接下来进入第 02 章，把 720 万元增量从起点到终点一笔一笔拆开。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 收入桥

function buildBridgePage(): Page {
  const p = page('qr-bridge', '收入桥：四个数字', { ...LIGHT_BG });

  const kick = kicker('qr-p8-kicker', '收入桥 · REVENUE BRIDGE');
  const num = pageNum('qr-p8-num', 8);
  const title = pageTitle('qr-p8-title', '收入桥：6,120 万到 6,840 万的 720 万从哪来？');
  const lead = pageLead('qr-p8-lead', '把 Q2 收入放在起点，按「流失 → 增购 → 新签」三股力量走到 Q3。左侧看桥，右侧读公式，再完成下方填空。');

  // 收入桥瀑布（组内相对坐标，基线 y=274，数值域 5,300–7,000 映射 180px）
  const bridgeChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p8-bridge-bg', name: '收入桥底板', x: 0, y: 0, width: 1000, height: 318, radius: 26,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({
      id: 'qr-p8-bridge-title', name: '收入桥标题', x: 26, y: 14, width: 460, height: 36, text: 'Q3 收入桥（万元）',
      style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
    }),
    t({
      id: 'qr-p8-bridge-sub', name: '收入桥说明', x: 520, y: 16, width: 456, height: 30, text: '起点 6,120 → 终点 6,840，净增 720',
      style: { fontSize: 16, color: C.muted, align: 'right', valign: 'middle' },
    }),
    shape('rect', { id: 'qr-p8-baseline', name: '收入桥基线', x: 40, y: 274, width: 920, height: 2, fill: { type: 'solid', color: '#DCE5EE' } }),
    // 连接水平参考线
    shape('rect', { id: 'qr-p8-conn-1', name: '流失衔接线', x: 168, y: 232, width: 60, height: 2, fill: { type: 'solid', color: '#9FB4C8' } }),
    shape('rect', { id: 'qr-p8-conn-2', name: '增购衔接线', x: 338, y: 148, width: 60, height: 2, fill: { type: 'solid', color: '#9FB4C8' } }),
    shape('rect', { id: 'qr-p8-conn-3', name: '新签衔接线', x: 678, y: 111, width: 60, height: 2, fill: { type: 'solid', color: '#9FB4C8' } }),
    // 五根柱子
    shape('roundRect', { id: 'qr-p8-bar-start', name: '起点柱 · 6,120', x: 50, y: 187, width: 130, height: 87, radius: 8, fill: { type: 'solid', color: C.navy } }),
    shape('roundRect', { id: 'qr-p8-bar-churn', name: '流失柱 · −441', x: 220, y: 187, width: 120, height: 47, radius: 8, fill: { type: 'solid', color: C.coral } }),
    shape('roundRect', { id: 'qr-p8-bar-expand', name: '增购柱 · +808', x: 390, y: 148, width: 120, height: 86, radius: 8, fill: { type: 'solid', color: C.teal } }),
    shape('roundRect', { id: 'qr-p8-bar-new', name: '新签柱 · +353', x: 560, y: 111, width: 120, height: 37, radius: 8, fill: { type: 'solid', color: C.gold } }),
    shape('roundRect', { id: 'qr-p8-bar-end', name: '终点柱 · 6,840', x: 730, y: 111, width: 150, height: 163, radius: 8, fill: { type: 'solid', color: C.navy } }),
    // 数值标签
    t({ id: 'qr-p8-val-start', name: '数值 · 6,120', x: 30, y: 150, width: 170, height: 32, text: '6,120', style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-val-churn', name: '数值 · −441', x: 190, y: 150, width: 180, height: 32, text: '−441', style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.coral, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-val-expand', name: '数值 · +808', x: 360, y: 112, width: 180, height: 32, text: '+808', style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.tealDark, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-val-new', name: '数值 · +353', x: 530, y: 74, width: 180, height: 32, text: '+353', style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.goldInk, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-val-end', name: '数值 · 6,840', x: 715, y: 74, width: 180, height: 32, text: '6,840', style: { fontFamily: SERIF_FONT, fontSize: 24, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle' } }),
    // 类别标签
    t({ id: 'qr-p8-cat-start', name: '类别 · Q2 起点', x: 30, y: 282, width: 170, height: 28, text: 'Q2 起点', style: { fontSize: 17, fontWeight: 600, color: C.body, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-cat-churn', name: '类别 · 客户流失', x: 184, y: 282, width: 192, height: 28, text: '客户流失 −7.2%', style: { fontSize: 17, fontWeight: 600, color: C.coralInk, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-cat-expand', name: '类别 · 存量增购', x: 354, y: 282, width: 192, height: 28, text: '存量增购 +13.2%', style: { fontSize: 17, fontWeight: 600, color: C.tealDark, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-cat-new', name: '类别 · 新签客户', x: 524, y: 282, width: 192, height: 28, text: '新签客户', style: { fontSize: 17, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' } }),
    t({ id: 'qr-p8-cat-end', name: '类别 · Q3 终点', x: 720, y: 282, width: 170, height: 28, text: 'Q3 终点', style: { fontSize: 17, fontWeight: 600, color: C.navy, align: 'center', valign: 'middle' } }),
  ];
  const bridgeGroup = group(bridgeChildren, { id: 'qr-p8-bridge', name: '收入桥瀑布图', x: 120, y: 262, width: 1000, height: 318 });

  const bridgeCode = codeBlock({
    id: 'qr-p8-code', name: '收入桥计算代码块', x: 1150, y: 262, width: 650, height: 318,
    language: 'python', filename: 'revenue_bridge.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [5, 6],
    code: [
      'q2 = 6120                    # Q2 营业收入',
      'churn = round(q2 * 0.072)    # 流失：7.2% → 441',
      'expand = round(q2 * 0.132)   # 增购：13.2% → 808',
      'new_logo = 353               # 新签客户贡献',
      'q3 = q2 - churn + expand + new_logo   # = 6840',
      'nrr = (q2 - churn + expand) / q2      # = 1.06',
    ].join('\n'),
    style: {
      background: C.navy, headerBg: '#173B57', headerColor: '#BFD8EA', textColor: '#E8F1F8',
      lineNumberColor: '#6F8FA8', accent: C.gold, fontSize: 16, lineHeight: 1.55, radius: 18, padding: 18,
    },
    shadow: cardShadow,
  });
  interact(bridgeCode, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);

  const bridgeBlank = fillBlank({
    id: 'qr-bridge-blank', name: '收入桥填空', x: 120, y: 596, width: 900, height: 332,
    prefix: '随堂填空 · 收入桥', question: '补全三个数字（单位：万元 / %）：',
    blanks: [
      { id: 'qr-p8-blank-1', label: '存量增购贡献（万元）', placeholder: '如 800', answers: ['808'], width: 130 },
      { id: 'qr-p8-blank-2', label: '净收入留存率 NRR（%）', placeholder: '如 100', answers: ['106', '106%'], width: 130 },
      { id: 'qr-p8-blank-3', label: '新签客户贡献（万元）', placeholder: '如 300', answers: ['353'], width: 130 },
    ],
    explanation: '增购 808 万 = 6,120 × 13.2%；NRR =（6,120 − 441 + 808）÷ 6,120 = 106%；新签贡献 353 万，四项合计 6,840 万。',
    correctText: '三个空全对！收入桥闭环。', wrongText: '还有空不对：先算 6,120 − 441 = 5,679，再看增购与 NRR。',
    variableName: 'qr_bridge_blank',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, inputBg: C.paper,
      inputBorder: '#C5D5E5', focusColor: C.navy, accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 17, questionSize: 22, radius: 20,
    },
  });

  const grrBar = progress({
    id: 'qr-p8-grr-bar', name: 'GRR 毛留存率进度条', x: 26, y: 168, width: 580, height: 20, value: 92.8,
    trackColor: C.track, fillColor: C.teal, fillColor2: '#6BC4B8', radius: 10, showLabel: false,
  });
  const nrrBar = progress({
    id: 'qr-p8-nrr-bar', name: 'NRR 净收入留存率进度条', x: 26, y: 240, width: 580, height: 20, value: 100,
    trackColor: C.track, fillColor: C.gold, fillColor2: C.goldStrong, radius: 10, showLabel: false,
  });
  const nrrPanel = group(
    [
      shape('roundRect', {
        id: 'qr-p8-nrr-bg', name: '留存指标底板', x: 0, y: 0, width: 750, height: 332, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'qr-p8-nrr-title', name: '留存指标标题', x: 26, y: 16, width: 560, height: 38, text: 'NRR 106% 与 GRR 92.8%',
        style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      t({
        id: 'qr-p8-nrr-body', name: '留存指标正文', x: 26, y: 58, width: 698, height: 68,
        text: '流失 7.2% 使毛留存 GRR 只剩 92.8%；靠 13.2% 的增购，才把净收入留存 NRR 拉回 106%。',
        style: { fontSize: 18, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({ id: 'qr-p8-grr-label', name: 'GRR 标签', x: 26, y: 136, width: 560, height: 28, text: 'GRR 毛留存率（不含增购）', style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle' } }),
      grrBar,
      t({ id: 'qr-p8-grr-value', name: 'GRR 数值', x: 616, y: 162, width: 108, height: 30, text: '92.8%', style: { fontFamily: SERIF_FONT, fontSize: 22, fontWeight: 800, color: C.ink, align: 'right', valign: 'middle' } }),
      t({ id: 'qr-p8-nrr-label', name: 'NRR 标签', x: 26, y: 208, width: 560, height: 28, text: 'NRR 净收入留存率（含增购）', style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle' } }),
      nrrBar,
      t({ id: 'qr-p8-nrr-value', name: 'NRR 数值', x: 616, y: 234, width: 108, height: 30, text: '106%', style: { fontFamily: SERIF_FONT, fontSize: 22, fontWeight: 800, color: C.ink, align: 'right', valign: 'middle' } }),
      t({
        id: 'qr-p8-nrr-note', name: '留存目标注记', x: 26, y: 282, width: 698, height: 32,
        text: 'Q4 目标：金额流失率 ≤ 6%、NRR ≥ 110%、GRR ≥ 94%。',
        style: { fontSize: 16, color: C.muted, valign: 'middle' },
      }),
      hotspot({
        id: 'qr-p8-hs', name: '热点 · NRR 口径', x: 680, y: 20, width: 42, height: 42,
        label: '口径', labelColor: C.navy, labelPosition: 'left', color: C.navy, pulse: true, tipWidth: 320,
        tip: 'NRR =（期初客户本期收入）÷ 期初收入；GRR =（期初客户留存收入）÷ 期初收入。NRR 含增购，GRR 不含。',
      }),
    ],
    { id: 'qr-p8-nrr', name: '留存指标面板', x: 1050, y: 596, width: 750, height: 332 },
  );

  const { prev, next } = navButtons('qr-p8', 'qr-ch2', 'qr-growth-rulers', '继续：增长三把尺', 400);
  const hint = t({
    id: 'qr-p8-hint', name: '操作提示', x: 724, y: 950, width: 900, height: 34,
    text: '在下方填空里补全增购、NRR 与新签三个数字，提交后查看解析',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p8-footer', 8, '收入桥');

  add(p, kick, num, title, lead, bridgeGroup, bridgeCode, bridgeBlank, nrrPanel, prev, next, hint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(bridgeGroup, 'slideInLeft', 200, 620);
  enter(bridgeCode, 'slideInRight', 260, 600);
  enter(bridgeBlank, 'riseIn', 360, 560);
  enter(nrrPanel, 'riseIn', 420, 560);
  animate(grrBar, 'barFill', { startMode: 'delay', delay: 540, duration: 800 });
  animate(nrrBar, 'barFill', { startMode: 'delay', delay: 620, duration: 800 });
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(hint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是 Q3 复盘的核心工具——收入桥。Q2 营收 6,120 万元是起点，走到 Q3 的 6,840 万元，中间经过三股力量：第一，客户流失拿走了 441 万元，正好是 6,120 × 7.2%；第二，存量客户增购带来 808 万元，是 6,120 × 13.2%；第三，新签客户贡献 353 万元。于是 6,120 − 441 + 808 + 353 = 6,840 万元。请一位同学读一读右上角的代码：五行 Python 把这条桥算得明明白白，其中 NRR =（6,120 − 441 + 808）÷ 6,120 = 106%。接着请同学们完成下方填空：存量增购 808 万元、NRR 106%、新签 353 万元，提交后看解析。右下角对比了 GRR 92.8% 与 NRR 106%：流失 7.2% 让毛留存只有 92.8%，是增购把它拉回 106%。',
    goal: '能用收入桥把 720 万元净增量拆成“流失、增购、新签”三项，并理解 NRR 与 GRR 的区别与算法。',
    points: [
      '收入桥：6,120 − 441（流失 7.2%）+ 808（增购 13.2%）+ 353（新签）= 6,840 万元。',
      '最大正向拉动是存量增购 808 万元，占净增量 720 万元的 112%；新签贡献 353 万元。',
      'NRR =（5,679 + 808）÷ 6,120 = 106%；GRR = 5,679 ÷ 6,120 = 92.8%。',
      'Q4 目标：金额流失率 ≤ 6%、NRR ≥ 110%、GRR ≥ 94%。',
    ],
    question: '如果 Q4 想把 NRR 提到 110%、同时把流失率降到 6%，在 6,840 万的基数上增购至少要多少？',
    answer: 'NRR 110% 对应期初客户留存 + 增购 = 6,840 × 110% = 7,524 万元；流失 6% 后留存 = 6,840 × 94% = 6,430 万元；增购至少需要 7,524 − 6,430 = 1,094 万元（约 16% 的增购率）。',
    operation: '对照左侧收入桥与右上代码块理解公式（双击代码块播放揭晓音）；在下方填空输入三个数字后点击「提交检查」；点击右下「口径」热点查看 NRR 与 GRR 的公式；点击「继续：增长三把尺」进入下一页。',
    transition: '桥搭好了，下一站我们把“量、价、结构”三把尺子摆出来，看每一把尺子贡献了多少。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 增长三把尺

function buildGrowthRulersPage(): Page {
  const p = page('qr-growth-rulers', '增长三把尺：量、价、结构', { ...LIGHT_BG });

  const kick = kicker('qr-p9-kicker', '增长拆解 · 量 × 价 × 结构');
  const num = pageNum('qr-p9-num', 9);
  const title = pageTitle('qr-p9-title', '增长三把尺：量、价、结构，各贡献了多少？');
  const lead = pageLead('qr-p9-lead', '营收 = 客户数 × 客单价 × 结构。点击步骤条依次看三把尺，再做一道小题检验你的判断。');

  const rulerStepper = stepper({
    id: 'qr-p9-stepper', name: '增长三把尺步骤条', x: 120, y: 262, width: 760, height: 172,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'qr_ruler_step',
    steps: [
      { id: 'qr-p9-step-1', title: '量 · 客户数', desc: '1,382 → 1,458 家', icon: 'users' },
      { id: 'qr-p9-step-2', title: '价 · 客单价', desc: '季度 ARPU 约 4.7 万元', icon: 'tag' },
      { id: 'qr-p9-step-3', title: '结构 · 业务组合', desc: '高毛利业务占比 68.6%', icon: 'layers' },
    ],
    style: {
      accent: C.navy, doneColor: C.teal, lineColor: '#C7D6E4', titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 20, descSize: 14, radius: 16,
    },
    shadow: cardShadow,
  });

  const panels = [
    infoPanel({
      id: 'qr-p9-panel-1', name: '量 · 客户数解读', x: 120, y: 450, width: 760, height: 236, visible: true,
      iconName: 'users', accent: C.navy, tint: C.skyTint, title: '量：多 76 家客户，贡献约 5% 增量',
      body: '付费客户从 1,382 家增至 1,458 家（+5.5%）：新签 104 家、流失 28 家。若客单价不变，客户数增长本身可带来约 5% 的收入增量。',
    }),
    infoPanel({
      id: 'qr-p9-panel-2', name: '价 · 客单价解读', x: 120, y: 450, width: 760, height: 236, visible: false,
      iconName: 'tag', accent: C.goldDark, tint: C.goldTint, title: '价：ARPU 稳住，结构提价',
      body: '季度 ARPU 约 4.7 万元，年化客单价 18.8 万元；套餐重构后中高配套餐占比提升，订阅收入环比 +13.6%，高于整体 +11.8%。',
    }),
    infoPanel({
      id: 'qr-p9-panel-3', name: '结构 · 业务组合解读', x: 120, y: 450, width: 760, height: 236, visible: false,
      iconName: 'layers', accent: C.teal, tint: C.tealTint, title: '结构：高毛利业务占比提升到 68.6%',
      body: '智能办公 SaaS 占 56.0%、数据增值服务占 12.6%（+19.4%），高毛利业务合计 68.6%，带动整体毛利率环比 +2.5pct。',
    }),
  ];
  const panelIds = panels.map((panel) => panel.id);
  const showRulerPanel = (target: string): Action[] => [
    ...panelIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'rise'),
  ];

  const analyzeBtn = navyButton({
    id: 'qr-p9-analyze', name: '解读当前这把尺按钮', label: '解读当前这把尺', x: 120, y: 702, width: 300, height: 54,
    icon: 'search', iconPosition: 'left', fontSize: 20,
  });
  interact(analyzeBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.branch(
      when('qr_ruler_step', 'eq', '0'),
      showRulerPanel(panelIds[0]),
      [
        act.branch(
          when('qr_ruler_step', 'eq', '1'),
          showRulerPanel(panelIds[1]),
          showRulerPanel(panelIds[2]),
        ),
      ],
    ),
  ]);
  popOnClick(analyzeBtn);

  const rulerHint = t({
    id: 'qr-p9-ruler-hint', name: '三把尺操作提示', x: 440, y: 712, width: 440, height: 34,
    text: '点击步骤条上的任意一把尺，再点「解读当前这把尺」看讲解', style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  const formulaGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p9-formula-bg', name: '公式卡底板', x: 0, y: 0, width: 760, height: 140, radius: 22,
        fill: { type: 'solid', color: C.goldTint }, stroke: { color: C.goldTintLine, width: 2 },
      }),
      icon({ id: 'qr-p9-formula-icon', name: '公式卡图标', x: 22, y: 24, width: 44, height: 44, icon: 'lightbulb', color: C.goldDark, strokeWidth: 2.1 }),
      t({ id: 'qr-p9-formula-title', name: '公式卡标题', x: 82, y: 16, width: 640, height: 34, text: '一个公式记住三把尺', style: { fontSize: 21, fontWeight: 700, color: C.goldInk, valign: 'middle' } }),
      t({
        id: 'qr-p9-formula-body', name: '公式卡正文', x: 82, y: 54, width: 650, height: 72,
        text: '营收 = 客户数 × 客单价；增量 = 新签 + 增购 − 流失。\n量看客户数，价看 ARPU，结构看高毛利业务占比。',
        style: { fontSize: 18, color: '#5C4A22', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'qr-p9-formula', name: '三把尺公式卡', x: 120, y: 776, width: 760, height: 140 },
  );

  const rulerQuiz = quiz({
    id: 'qr-ruler-quiz', name: '增长拆解选择题', x: 920, y: 262, width: 880, height: 560,
    prefix: '随堂练习 · 增长拆解',
    question: 'Q3 营收环比 +11.8%（+720 万元）。按收入桥拆解，最大的拉动来自哪里？',
    options: [
      { id: 'qr-p9-opt-a', text: '新签客户：新增 353 万元', correct: false },
      { id: 'qr-p9-opt-b', text: '存量客户增购：+808 万元', correct: true },
      { id: 'qr-p9-opt-c', text: '提价与套餐重构：+1,200 万元', correct: false },
      { id: 'qr-p9-opt-d', text: '区域扩张：+441 万元', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'qr_ruler_quiz',
    explanation: '收入桥：6,120 − 441（流失）+ 808（增购）+ 353（新签）= 6,840。最大正向拉动是存量增购 808 万元，占净增量的 112%；新签 353 万元；流失是唯一负向项。',
    correctText: '答对了！增购 808 万元是最大拉动。', wrongText: '再对照收入桥：每个数字对应哪股力量？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, optionBg: '#F3F7FB',
      optionHoverBg: '#E7EFF7', accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 19, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  const quizNote = t({
    id: 'qr-p9-quiz-note', name: '答题说明', x: 920, y: 846, width: 880, height: 40,
    text: '答题说明：答错会自动给出下一级提示，最多 3 次尝试；用尽后揭示解析。',
    style: { fontSize: 16, color: C.muted, valign: 'middle' },
  });

  const { prev, next } = navButtons('qr-p9', 'qr-bridge', 'qr-simulator', '下一站：情景推演滑块', 420);
  const hint = t({
    id: 'qr-p9-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '点步骤条选尺子，再点「解读当前这把尺」看讲解 · 在右侧完成选择题',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p9-footer', 9, '增长三把尺');

  add(p, kick, num, title, lead, rulerStepper, ...panels, analyzeBtn, rulerHint, formulaGroup, rulerQuiz, quizNote, prev, next, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('qr_ruler_step', '0'),
    act.show('qr-p9-panel-1', 'none'),
    act.hide('qr-p9-panel-2', 'none'),
    act.hide('qr-p9-panel-3', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(rulerStepper, 'riseIn', 200, 560);
  enter(rulerQuiz, 'slideInRight', 260, 620);
  enter(panels[0], 'riseIn', 360, 560);
  enter(analyzeBtn, 'riseIn', 420);
  enter(rulerHint, 'fadeIn', 460);
  enter(formulaGroup, 'riseIn', 500, 560);
  enter(quizNote, 'fadeIn', 560);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(hint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '把 720 万元增量拆完之后，我们用三把尺子看增长。第一把尺是“量”：付费客户从 1,382 家增到 1,458 家，净增 76 家、+5.5%，如果客单价不变，客户数本身大约能带来 5% 的增量。第二把尺是“价”：季度 ARPU 约 4.7 万元、年化客单价 18.8 万元，套餐重构后中高配套餐占比提升，订阅收入环比 +13.6%。第三把尺是“结构”：高毛利业务占比 68.6%，带动整体毛利率提升 2.5 个百分点。请大家点步骤条依次切换，再点「解读当前这把尺」看每一把尺子的具体解释（步骤条上的三把尺可以反复点击切换）。左下角公式卡请一起读一遍：营收 = 客户数 × 客单价，增量 = 新签 + 增购 − 流失。最后完成右侧选择题：最大的拉动是存量增购 808 万元。',
    goal: '用“量、价、结构”三把尺把收入增长拆解成可管理的驱动因素，并能判断哪一股力量贡献最大。',
    points: [
      '量：付费客户 1,382 → 1,458 家（+5.5%），净增 76 家，约贡献 5% 的增量。',
      '价：季度 ARPU 约 4.7 万元、年化客单价 18.8 万元；套餐重构带动订阅收入环比 +13.6%。',
      '结构：高毛利业务（SaaS + 数据增值）占比 68.6%，带动毛利率 +2.5pct。',
      '最大拉动：存量增购 808 万元，占净增量 720 万元的 112%；新签 353 万元。',
    ],
    question: '如果 Q4 新签客户数不变，想靠“价”多拿 300 万元收入，ARPU 需要提升多少？',
    answer: 'Q3 营收 6,840 万元，提升 300 万元约需 +4.4%；按季度 ARPU 约 4.7 万元计算，相当于整体 ARPU 提高约 0.2 万元，可通过套餐升级或增值模块加购实现。',
    operation: '点击步骤条切换“量 / 价 / 结构”，再点击「解读当前这把尺」查看对应解读；查看左下公式卡；在右侧选择题中选择选项并查看解析；点击「下一站：情景推演滑块」继续。',
    transition: '三把尺看清了增长的来源，接下来就用一个滑块，亲手推演 Q4 的三种情景。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 玩法② Q4 情景推演

function buildSimulatorPage(): Page {
  const p = page('qr-simulator', '玩法② Q4 情景推演', { ...LIGHT_BG });

  const kick = kicker('qr-p10-kicker', '玩法② · Q4 情景推演室');
  const num = pageNum('qr-p10-num', 10);
  const title = pageTitle('qr-p10-title', '玩法②：拖动滑块，推演 Q4 营收情景');
  const lead = pageLead('qr-p10-lead', 'Q4 营收 = 期初客户贡献 6,487 万 + 新签客户数 × 9.3 万（首季贡献）。拖动滑块，看营收与目标达成率实时变化。');

  const panelBg = shape('roundRect', {
    id: 'qr-p10-panel-bg', name: '推演器面板底板', x: 120, y: 262, width: 820, height: 650, radius: 28,
    fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const panelTitle = t({
    id: 'qr-p10-panel-title', name: '推演器标题', x: 152, y: 286, width: 520, height: 44, text: 'Q4 情景推演器',
    style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle' },
  });
  const panelIcon = icon({
    id: 'qr-p10-panel-icon', name: '推演器图标', x: 850, y: 290, width: 44, height: 44, icon: 'settings', color: C.navy, strokeWidth: 2,
  });
  const panelHotspot = hotspot({
    id: 'qr-p10-hs', name: '热点 · 推演假设', x: 792, y: 288, width: 42, height: 42,
    label: '假设口径', labelColor: C.navy, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
    tip: '新签客户首季贡献约 9.3 万元（年化客单价 18.8 万元的 50%）；期初客户贡献按 NRR 106% 估算为 6,487 万元。',
  });
  const caption = t({
    id: 'qr-p10-caption', name: '预测值标签', x: 152, y: 336, width: 500, height: 30, text: 'Q4 营收预测（万元）',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const bigValue = t({
    id: 'qr-p10-big', name: 'Q4 营收预测动态值', x: 152, y: 366, width: 760, height: 86,
    text: '{{ round(6487 + qr_q4_new * 9.3) }} 万元',
    style: { fontFamily: SERIF_FONT, fontSize: 66, fontWeight: 800, color: C.navy, valign: 'middle' },
  });
  const rateText = t({
    id: 'qr-p10-rate', name: '目标达成率动态文本', x: 152, y: 452, width: 760, height: 40,
    text: '目标达成率 {{ round((6487 + qr_q4_new * 9.3) / 7600 * 100) }}% · 目标 7,600 万元',
    style: { fontSize: 24, fontWeight: 700, color: C.tealDark, valign: 'middle' },
  });
  const newSlider = slider({
    id: 'qr-p10-slider', name: 'Q4 新签客户数滑块', x: 150, y: 506, width: 720, height: 140,
    label: 'Q4 新签客户数（家）', min: 80, max: 140, step: 5, value: 120, unit: '家', decimals: 0, showValue: true,
    variableName: 'qr_q4_new', syncFromVariable: true, trackColor: C.track, fillColor: C.navy, thumbColor: C.gold,
    textColor: C.ink, fontSize: 22,
  });
  const scenarioText = t({
    id: 'qr-p10-scenario', name: '当前情景档位', x: 152, y: 654, width: 760, height: 40,
    text: '当前档位：{{ qr_scenario }}', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
  });
  const calcBtn = navyButton({
    id: 'qr-p10-calc', name: '按当前假设推演按钮', label: '按当前假设推演', x: 152, y: 712, width: 310, height: 58,
    icon: 'play', iconPosition: 'left', fontSize: 21,
  });
  const resetBtn = ghostButton({
    id: 'qr-p10-reset', name: '重置假设按钮', label: '重置假设', x: 482, y: 712, width: 210, height: 58,
    icon: 'refresh', iconPosition: 'left', fontSize: 20,
  });
  const simulatorHint = t({
    id: 'qr-p10-hint', name: '推演器操作提示', x: 152, y: 790, width: 760, height: 34,
    text: '拖动滑块后点「按当前假设推演」，右侧对应情景卡会出现「当前假设」标记。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  interact(calcBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.hide('qr-p10-badge-1', 'fade'),
    act.hide('qr-p10-badge-2', 'fade'),
    act.hide('qr-p10-badge-3', 'fade'),
    act.wait(100),
    act.branch(when('qr_q4_new', 'gte', '120'), [
      act.setVar('qr_scenario', '冲刺档 · 达成目标'),
      act.show('qr-p10-badge-1', 'pop'),
      act.audio('qr-audio-success', false),
    ], [
      act.branch(when('qr_q4_new', 'gte', '105'), [
        act.setVar('qr_scenario', '基准档 · 接近目标'),
        act.show('qr-p10-badge-2', 'pop'),
        act.audio('qr-audio-chime', false),
      ], [
        act.setVar('qr_scenario', '保底档 · 存在缺口'),
        act.show('qr-p10-badge-3', 'pop'),
        act.audio('qr-audio-chime', false),
      ]),
    ]),
  ]);
  popOnClick(calcBtn);
  const resetSim = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_q4_new', '120'),
    act.setVar('qr_scenario', '基准档 · 接近目标'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetSim());
  popOnClick(resetBtn);

  // 右侧三张情景卡
  const cardSpecs = [
    {
      id: 'qr-p10-card-1', iconName: 'rocket', accent: C.goldDark, tint: C.goldTint,
      title: '冲刺档 · 新签 ≥ 120 家', body: '对应营收 ≥ 7,600 万元，达成 Q4 目标；需要 NRR 110% 与至少 2 单 300 万元级大单落地。',
      badgeId: 'qr-p10-badge-1', badgeVisible: false,
    },
    {
      id: 'qr-p10-card-2', iconName: 'target', accent: C.teal, tint: C.tealTint,
      title: '基准档 · 新签 105–119 家', body: '营收 7,460–7,590 万元，完成目标 98%–100%；需靠增购与续约补齐缺口。',
      badgeId: 'qr-p10-badge-2', badgeVisible: true,
    },
    {
      id: 'qr-p10-card-3', iconName: 'shield', accent: C.sky, tint: C.skyTint,
      title: '保底档 · 新签 < 105 家', body: '营收低于 7,460 万元，缺口 140 万元以上；启动伙伴转介绍与老客增购专项。',
      badgeId: 'qr-p10-badge-3', badgeVisible: false,
    },
  ];
  const scenarioCards = cardSpecs.map((spec, index) => {
    const badge = t({
      id: spec.badgeId, name: `情景卡标记 ${index + 1}`, x: 560, y: 14, width: 136, height: 32, text: '当前假设', visible: spec.badgeVisible,
      background: { type: 'solid', color: spec.accent }, radius: 16,
      style: { fontSize: 16, fontWeight: 700, color: C.card, align: 'center', valign: 'middle' },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`, name: `情景卡底板 ${index + 1}`, x: 0, y: 0, width: 820, height: 190, radius: 24,
          fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
        }),
        shape('rect', { id: `${spec.id}-bar`, name: `情景卡强调条 ${index + 1}`, x: 26, y: 24, width: 42, height: 5, radius: 2.5, fill: { type: 'solid', color: spec.accent } }),
        icon({
          id: `${spec.id}-icon`, name: `情景卡图标 ${index + 1}`, x: 756, y: 16, width: 44, height: 44, icon: spec.iconName,
          color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 12,
        }),
        t({
          id: `${spec.id}-title`, name: `情景卡标题 ${index + 1}`, x: 26, y: 54, width: 760, height: 42, text: spec.title,
          style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle' },
        }),
        t({
          id: `${spec.id}-body`, name: `情景卡正文 ${index + 1}`, x: 26, y: 102, width: 760, height: 76, text: spec.body,
          style: { fontSize: 18, color: C.body, lineHeight: 1.55, wrap: true },
        }),
        badge,
      ],
      { id: spec.id, name: `情景卡 · ${spec.title.slice(0, 6)}`, x: 980, y: 262 + index * 204, width: 820, height: 190 },
    );
    return { card, badge, badgeVisible: spec.badgeVisible };
  });

  const { prev, next } = navButtons('qr-p10', 'qr-growth-rulers', 'qr-region', '下一站：区域版图', 400);
  const navHint = t({
    id: 'qr-p10-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '拖动滑块看预测值实时变化 · 推演后右侧卡片出现「当前假设」标记 · 按 R 重置',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p10-footer', 10, '玩法② Q4 情景推演');

  add(
    p, kick, num, title, lead, panelBg, panelTitle, panelIcon, panelHotspot, caption, bigValue, rateText, newSlider,
    scenarioText, calcBtn, resetBtn, simulatorHint, ...scenarioCards.map((item) => item.card),
    prev, next, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_q4_new', '120'),
    act.setVar('qr_scenario', '基准档 · 接近目标'),
    act.hide('qr-p10-badge-1', 'none'),
    act.show('qr-p10-badge-2', 'none'),
    act.hide('qr-p10-badge-3', 'none'),
  ]);
  interact(p, 'keyDown', resetSim(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(panelBg, 'slideInLeft', 200, 620);
  enter(panelTitle, 'fadeIn', 280);
  enter(panelIcon, 'zoomIn', 300);
  enter(caption, 'fadeIn', 320);
  enter(bigValue, 'zoomIn', 360, 560);
  enter(rateText, 'fadeIn', 420);
  enter(newSlider, 'riseIn', 460, 560);
  enter(scenarioText, 'fadeIn', 520);
  enter(calcBtn, 'riseIn', 560);
  enter(resetBtn, 'riseIn', 600);
  enter(simulatorHint, 'fadeIn', 640);
  enter(panelHotspot, 'pop', 680);
  scenarioCards.forEach((item, index) => enter(item.card, 'riseIn', 300 + index * 60, 560));
  const defaultBadge = scenarioCards.find((item) => item.badgeVisible);
  if (defaultBadge) enter(defaultBadge.badge, 'fadeIn', 660);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入 Q4 情景推演室。推演公式很简单：Q4 营收 ≈ 期初客户贡献 6,487 万元 + Q4 新签客户数 × 9.3 万元。为什么是 9.3 万？因为年化客单价 18.8 万元，新客首季只贡献约一半。请一位同学上来拖动“Q4 新签客户数”滑块：最小值 80 家、最大值 140 家、步长 5 家；拖到 120 家时，上方营收预测会实时显示约 7,603 万元，达成率约 100%。然后点击「按当前假设推演」：新签 ≥ 120 家触发“冲刺档”，105–119 家是“基准档”，低于 105 家是“保底档”，右侧对应卡片会弹出「当前假设」标记。可以请同学们试一试：把滑块拖到 100 家，营收是多少？——约 7,417 万元，缺口 183 万元，这就是需要增购补上的部分。',
    goal: '理解 Q4 营收的简单推演公式，能用滑块与分支判断体验“新签客户数 → 营收 → 情景档位”的联动关系。',
    points: [
      '推演公式：Q4 营收 ≈ 6,487（期初客户贡献）+ 新签客户数 × 9.3 万元（首季贡献）。',
      '三档情景：新签 ≥ 120 家为冲刺档（≥ 7,600 万）；105–119 家为基准档（7,460–7,590 万）；< 105 家为保底档。',
      '目标达成率 = 预测营收 ÷ 7,600 万元；新签 120 家时达成率约 100%。',
      '假设口径：期初客户贡献按 NRR 106% 估算；新签首季贡献按年化客单价 18.8 万元的 50% 估算。',
    ],
    question: '如果滑动到新签 100 家，预测营收是多少？距离 7,600 万元目标还差多少？该从哪里补？',
    answer: '6,487 + 100 × 9.3 = 7,417 万元，距离目标还差 183 万元；可以靠 Top 50 客户增购、提高商机赢单率，或把新签再提高 20 家来补齐。',
    operation: '拖动“Q4 新签客户数”滑块（80–140 家），观察上方营收预测与达成率实时变化；点击「按当前假设推演」查看右侧哪张情景卡被标记；点击「重置假设」或按 R 恢复 120 家；点击「假设口径」热点看估算依据；按 F 全屏。',
    transition: '把 Q4 的几种可能性推演完，下一站看这些增长来自哪些区域——区域版图。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 区域版图

function buildRegionPage(): Page {
  const p = page('qr-region', '区域版图：五大区域', { ...LIGHT_BG });

  const kick = kicker('qr-p11-kicker', '区域版图 · REGIONAL MIX');
  const num = pageNum('qr-p11-num', 11);
  const title = pageTitle('qr-p11-title', '区域版图：五大区域，谁在领跑？');
  const lead = pageLead('qr-p11-lead', '按区域看 Q3 收入与环比增速：华东仍是基本盘，华南与海外增速领先。点击区域按钮查看洞察。');

  const regionChart = chart({
    id: 'qr-p11-chart', name: '区域营收条形图', x: 120, y: 262, width: 940, height: 428,
    chartType: 'hbar', title: 'Q3 各区域营收（万元）',
    categories: ['华东', '华南', '华北', '西部', '海外'],
    series: [{ name: 'Q3 营收', values: [2940, 1640, 1300, 620, 340], color: C.navy }],
    options: {
      palette: [C.navy, C.gold, C.teal, C.sky, C.violet], showLegend: false, showValues: true, showGrid: true,
      showAxis: true, yMin: 0, yMax: 3200, fontSize: 16, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#B6C6D6', gridColor: '#E1E9F1', barRadius: 8, valueSuffix: ' 万', background: C.card,
      radius: 22, padding: 20, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const hsSouth = hotspot({
    id: 'qr-p11-hs-south', name: '热点 · 华南增速', x: 990, y: 350, width: 46, height: 46,
    label: '华南增速', labelColor: C.tealDark, labelPosition: 'left', color: C.teal, pulse: true, tipWidth: 320,
    tip: '华南 Q3 收入 1,640 万元、占比 24.0%，环比 +14.7%；8 月华南数据中心上线（时延 −40%），带动制造行业新签 18 家。',
  });
  const hsOverseas = hotspot({
    id: 'qr-p11-hs-overseas', name: '热点 · 海外试点', x: 990, y: 540, width: 46, height: 46,
    label: '海外试点', labelColor: C.violet, labelPosition: 'left', color: C.violet, pulse: true, tipWidth: 320,
    tip: '海外 Q3 收入 340 万元、占比 5.0%，环比 +17.2%；以东南亚试点为主，Q4 目标 400 万元，伙伴贡献占比提升到 40%。',
  });

  const regions = [
    {
      name: '华东 · 基本盘 43.0%',
      body: 'Q3 收入 2,940 万元，环比 +12.6%；上海、杭州两家大客户增购 420 万元。Q4 重点：Top 30 客户续约与增购，守住基本盘。',
    },
    {
      name: '华南 · 增速第一梯队 24.0%',
      body: 'Q3 收入 1,640 万元，环比 +14.7%；8 月华南数据中心上线（时延 −40%），制造行业新签 18 家。Q4 目标：环比 +12%。',
    },
    {
      name: '华北 · 增速放缓需加力 19.0%',
      body: 'Q3 收入 1,300 万元，环比 +6.6%，低于整体 11.8%；Q4 启动 3 场行业沙龙与伙伴联合拓客，目标环比 +10%。',
    },
    {
      name: '西部 · 稳扎稳打 9.0%',
      body: 'Q3 收入 620 万元，环比 +8.8%；成都交付中心承接 2 个解决方案项目，交付周期 28 天。Q4 目标：环比 +10%。',
    },
    {
      name: '海外 · 小基数高增长 5.0%',
      body: 'Q3 收入 340 万元，环比 +17.2%；以东南亚试点为主，Q4 目标 400 万元，伙伴贡献占比提升到 40%。',
    },
  ];
  const regionBtns: ButtonNode[] = [];
  regions.forEach((region, index) => {
    const button = btn({
      id: `qr-p11-region-${index + 1}`, name: `区域按钮 · ${region.name.slice(0, 2)}`,
      x: 1100 + index * 140, y: 262, width: 128, height: 52, label: region.name.slice(0, 2),
      icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: index === 0 ? C.gold : C.navy, hoverBackground: index === 0 ? '#FFD166' : '#1B4665',
        textColor: index === 0 ? C.navyDeep : C.onDark, fontSize: 20, fontWeight: 700, radius: 26,
        borderColor: index === 0 ? C.gold : C.navy, borderWidth: 0, paddingX: 10,
      },
    });
    interact(button, 'click', [
      act.audio('qr-audio-click', false),
      act.setVar('qr_region_name', region.name),
      act.setVar('qr_region_body', region.body),
    ]);
    popOnClick(button);
    regionBtns.push(button);
  });

  const insightPanel = group(
    [
      shape('roundRect', {
        id: 'qr-p11-insight-bg', name: '区域洞察底板', x: 0, y: 0, width: 700, height: 358, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'qr-p11-insight-icon', name: '区域洞察图标', x: 24, y: 22, width: 44, height: 44, icon: 'lightbulb',
        color: C.goldDark, strokeWidth: 2.1, background: { type: 'solid', color: C.goldTint }, radius: 12,
      }),
      t({
        id: 'qr-p11-insight-title', name: '区域洞察标题', x: 80, y: 18, width: 520, height: 32, text: '区域洞察',
        style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      t({
        id: 'qr-p11-insight-name', name: '区域洞察 · 区域名称', x: 80, y: 50, width: 594, height: 40, text: '{{ qr_region_name }}',
        style: { fontSize: 25, fontWeight: 800, color: C.navy, valign: 'middle' },
      }),
      t({
        id: 'qr-p11-insight-body', name: '区域洞察 · 正文',
        x: 26, y: 102, width: 648, height: 200, text: '{{ qr_region_body }}',
        style: { fontSize: 19, color: C.body, lineHeight: 1.7, wrap: true },
      }),
      t({
        id: 'qr-p11-insight-hint', name: '区域切换提示', x: 26, y: 312, width: 648, height: 30,
        text: '点击上方区域按钮，或按数字键 1–5 切换', style: { fontSize: 15, color: C.faint, valign: 'middle' },
      }),
    ],
    { id: 'qr-p11-insight', name: '区域洞察面板', x: 1100, y: 332, width: 700, height: 358 },
  );

  // 左下：环比增速 TOP 3
  const growthChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p11-growth-bg', name: '区域增速底板', x: 0, y: 0, width: 940, height: 206, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({
      id: 'qr-p11-growth-title', name: '区域增速标题', x: 26, y: 14, width: 880, height: 36,
      text: '环比增速 TOP 3：海外、华南、华东（条形按 20% 满格示意）',
      style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
    }),
    t({
      id: 'qr-p11-growth-note', name: '区域增速注记', x: 26, y: 166, width: 880, height: 28,
      text: 'Q4 目标：海外 400 万元、华南环比 +12%、华北环比 +10%。',
      style: { fontSize: 16, color: C.muted, valign: 'middle' },
    }),
  ];
  const growthBars: ReturnType<typeof progress>[] = [];
  const growthSpecs = [
    { label: '海外 +17.2%', value: 86, color: C.violet, color2: '#9A93E0', note: 'Q3 340 万 · 占比 5.0%' },
    { label: '华南 +14.7%', value: 73.5, color: C.teal, color2: '#6BC4B8', note: 'Q3 1,640 万 · 占比 24.0%' },
    { label: '华东 +12.6%', value: 63, color: C.navy, color2: C.navyLight, note: 'Q3 2,940 万 · 占比 43.0%' },
  ];
  growthSpecs.forEach((spec, i) => {
    const x = 26 + i * 304;
    const bar = progress({
      id: `qr-p11-growth-bar-${i + 1}`, name: `区域增速进度 ${i + 1}`, x, y: 96, width: 280, height: 20, value: spec.value,
      trackColor: C.track, fillColor: spec.color, fillColor2: spec.color2, radius: 10, showLabel: false,
    });
    growthBars.push(bar);
    growthChildren.push(
      t({
        id: `qr-p11-growth-label-${i + 1}`, name: `区域增速标签 ${i + 1}`, x, y: 58, width: 280, height: 30, text: spec.label,
        style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      bar,
      t({
        id: `qr-p11-growth-note-${i + 1}`, name: `区域增速数值 ${i + 1}`, x, y: 126, width: 280, height: 28, text: spec.note,
        style: { fontSize: 16, color: C.body, valign: 'middle' },
      }),
    );
  });
  const growthGroup = group(growthChildren, { id: 'qr-p11-growth', name: '区域增速 TOP3 面板', x: 120, y: 706, width: 940, height: 206 });

  // 右下：Q4 区域投入优先级（深色卡）
  const priorityGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p11-priority-bg', name: '区域优先级底板', x: 0, y: 0, width: 700, height: 206, radius: 24,
        fill: { type: 'linear', color: C.navy, color2: C.navySoft, angle: 150, opacity: 1 },
        stroke: { color: C.navyLine, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'qr-p11-priority-icon', name: '区域优先级图标', x: 24, y: 20, width: 44, height: 44, icon: 'flag',
        color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1F4F70' }, radius: 12,
      }),
      t({ id: 'qr-p11-priority-title', name: '区域优先级标题', x: 80, y: 18, width: 560, height: 36, text: 'Q4 区域投入优先级', style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle' } }),
      t({
        id: 'qr-p11-priority-body', name: '区域优先级正文', x: 26, y: 76, width: 648, height: 116,
        text: '① 华东守基本盘：Top 30 客户续约与增购\n② 华南放大：制造行业方案包 + 伙伴\n③ 华北补增速：3 场行业沙龙 + 联合拓客\n④ 海外小步试点：伙伴贡献占比做到 40%',
        style: { fontSize: 18, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'qr-p11-priority', name: 'Q4 区域投入优先级卡', x: 1100, y: 706, width: 700, height: 206 },
  );

  const { prev, next } = navButtons('qr-p11', 'qr-simulator', 'qr-funnel', '下一站：销售漏斗', 400);
  const navHint = t({
    id: 'qr-p11-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '点区域按钮或按数字键 1–5 切换洞察 · 点图表热点看华南与海外',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p11-footer', 11, '区域版图');

  add(
    p, kick, num, title, lead, regionChart, hsSouth, hsOverseas, ...regionBtns, insightPanel,
    growthGroup, priorityGroup, prev, next, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_region_name', regions[0].name),
    act.setVar('qr_region_body', regions[0].body),
  ]);
  regions.forEach((region, index) => {
    interact(p, 'keyDown', [
      act.audio('qr-audio-click', false),
      act.setVar('qr_region_name', region.name),
      act.setVar('qr_region_body', region.body),
    ], { key: String(index + 1) });
  });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(regionChart, 'chartReveal', 200, 1100);
  regionBtns.forEach((button, i) => enter(button, 'riseIn', 280 + i * 45, 480));
  enter(insightPanel, 'slideInRight', 340, 620);
  enter(growthGroup, 'riseIn', 460, 560);
  growthBars.forEach((bar, i) => animate(bar, 'barFill', { startMode: 'delay', delay: 560 + i * 70, duration: 800 }));
  enter(priorityGroup, 'riseIn', 540, 560);
  enter(hsSouth, 'pop', 640);
  enter(hsOverseas, 'pop', 700);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '把收入的版图摊开看：华东 2,940 万元、占 43.0%，环比 +12.6%，是基本盘；华南 1,640 万元、占 24.0%，环比 +14.7%，是增速第一梯队；华北 1,300 万元、占 19.0%，环比只有 +6.6%，需要加力；西部 620 万元、占 9.0%，环比 +8.8%；海外 340 万元、占 5.0%，环比 +17.2%，小基数高增长。请同学们点击右侧五个区域按钮（或按数字键 1–5），动态洞察面板会切换出该区域的数据与 Q4 动作。再点图上的「华南增速」与「海外试点」两个热点：华南靠 8 月数据中心上线带动制造行业新签 18 家；海外以东南亚试点为主，Q4 目标 400 万元。最后看右下角的投入优先级：华东守、华南放、华北补、海外试点。',
    goal: '用一张条形图与区域洞察，讲清五大区域的规模、增速差异与 Q4 的差异化打法。',
    points: [
      '华东 2,940 万元（43.0%，+12.6%）：基本盘，Q4 守 Top 30 客户续约与增购。',
      '华南 1,640 万元（24.0%，+14.7%）：增速第一梯队，制造行业新签 18 家。',
      '华北 1,300 万元（19.0%，+6.6%）：增速低于整体，Q4 靠行业沙龙与伙伴联合拓客补速。',
      '西部 620 万元（9.0%，+8.8%）稳扎稳打；海外 340 万元（5.0%，+17.2%）小步试点。',
    ],
    question: '华北环比只有 +6.6%，低于整体 +11.8%，你会先做哪件事把华北的增速拉起来？',
    answer: '先做客户结构与管道诊断：盘点华北 Top 客户续约风险与商机覆盖，再针对本地制造与专业服务客户做 3 场行业沙龙、联合伙伴拓客，并给区域团队配置 1 名解决方案顾问。',
    operation: '点击右侧五个区域按钮或按数字键 1–5 切换洞察面板；点击条形图上的「华南增速」「海外试点」热点看细节；对照左下增速 TOP3 与右下投入优先级；点击「下一站：销售漏斗」继续。',
    transition: '区域地图看清了，下一站看新签客户从哪里来——从 4,200 条线索到 104 家新签的销售漏斗。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 销售漏斗

function buildFunnelPage(): Page {
  const p = page('qr-funnel', '销售漏斗：从线索到签约', { ...LIGHT_BG });

  const kick = kicker('qr-p12-kicker', '增长引擎 · 销售漏斗');
  const num = pageNum('qr-p12-num', 12);
  const title = pageTitle('qr-p12-title', '销售漏斗：从 4,200 条线索到 104 家新签');
  const lead = pageLead('qr-p12-lead', '四层漏斗逐级转化：线索 4,200 → SQL 1,260 → 商机 380 → 新签 104。看看每一层漏掉多少，以及获客效率怎么提升。');

  const funnelSheets = [
    { label: '线索 MQL', count: '4,200 条', value: 100, color: C.navy, color2: C.navyLight, note: '基数 100%' },
    { label: 'SQL 有效线索', count: '1,260 条', value: 30, color: C.sky, color2: '#7DB8DC', note: '线索 → SQL 30.0%' },
    { label: '商机 Opportunity', count: '380 个', value: 9, color: C.gold, color2: C.goldStrong, note: 'SQL → 商机 30.2%' },
    { label: '新签 Customer', count: '104 家', value: 2.5, color: C.teal, color2: '#6BC4B8', note: '线索 → 签约 2.5%' },
  ];
  const funnelChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p12-funnel-bg', name: '销售漏斗底板', x: 0, y: 0, width: 720, height: 428, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p12-funnel-title', name: '销售漏斗标题', x: 26, y: 14, width: 460, height: 36, text: '销售漏斗（Q3）', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
    t({ id: 'qr-p12-funnel-sub', name: '销售漏斗说明', x: 420, y: 16, width: 276, height: 30, text: '自上而下逐级转化', style: { fontSize: 15, color: C.muted, align: 'right', valign: 'middle' } }),
    t({
      id: 'qr-p12-funnel-note', name: '销售漏斗注记', x: 26, y: 394, width: 600, height: 28,
      text: '商机赢单率 27.4%（104 ÷ 380）· 平均销售周期 46 天',
      style: { fontSize: 15, color: C.muted, valign: 'middle' },
    }),
  ];
  const funnelBars: ReturnType<typeof progress>[] = [];
  funnelSheets.forEach((sheet, i) => {
    const y = 58 + i * 84;
    const bar = progress({
      id: `qr-p12-funnel-bar-${i + 1}`, name: `漏斗层级进度 ${i + 1}`, x: 26, y: y + 38, width: 460, height: 20, value: sheet.value,
      trackColor: C.track, fillColor: sheet.color, fillColor2: sheet.color2, radius: 10, showLabel: false,
    });
    funnelBars.push(bar);
    funnelChildren.push(
      t({ id: `qr-p12-funnel-label-${i + 1}`, name: `漏斗层级名称 ${i + 1}`, x: 26, y, width: 300, height: 32, text: sheet.label, style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: `qr-p12-funnel-count-${i + 1}`, name: `漏斗层级数值 ${i + 1}`, x: 470, y, width: 224, height: 32, text: sheet.count, style: { fontSize: 21, fontWeight: 700, color: C.ink, align: 'right', valign: 'middle' } }),
      bar,
      t({ id: `qr-p12-funnel-conv-${i + 1}`, name: `漏斗转化率 ${i + 1}`, x: 502, y: y + 32, width: 192, height: 28, text: sheet.note, style: { fontSize: 14, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
    );
  });
  const funnelGroup = group(funnelChildren, { id: 'qr-p12-funnel', name: '销售漏斗面板', x: 120, y: 262, width: 720, height: 428 });
  const funnelHotspot = hotspot({
    id: 'qr-p12-hs', name: '热点 · 漏斗口径', x: 764, y: 646, width: 42, height: 42,
    label: '转化口径', labelColor: C.navy, labelPosition: 'left', color: C.navy, pulse: true, tipWidth: 330,
    tip: '线索到签约转化率 = 新签 104 ÷ 线索 4,200 ≈ 2.5%；商机赢单率 = 104 ÷ 380 ≈ 27.4%；各层均按去重主体统计。',
  });

  const funnelTabs = tabs({
    id: 'qr-p12-tabs', name: '漏斗四层解读标签页', x: 880, y: 262, width: 920, height: 428,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'qr-p12-tab-1', label: '线索', icon: 'search', title: '线索 4,200 条：渠道结构', body: '自然流量 38%、内容营销 27%、伙伴推荐 20%、付费投放 15%；按 ICP 画像先行筛掉无效线索，SDR 48 小时内完成首触。' },
      { id: 'qr-p12-tab-2', label: 'SQL', icon: 'users', title: 'SQL 1,260 条：线索到 SQL 30.0%', body: 'ICP 画像：200 人以上、制造业与专业服务；线索到 SQL 转化 30.0%，较 Q2 提升 2.5pct。' },
      { id: 'qr-p12-tab-3', label: '商机', icon: 'target', title: '商机 380 个：SQL 到商机 30.2%', body: '商机赢单率 27.4%，平均销售周期 46 天（较 Q2 缩短 8 天）；300 万元以上大单 4 个。' },
      { id: 'qr-p12-tab-4', label: '新签', icon: 'flag', title: '新签 104 家：线索到签约 2.5%', body: 'Q4 目标新签 120 家（+15.4%）：提升伙伴推荐线索占比，并把商机赢单率再提 2pct。' },
    ],
    style: {
      accent: C.navy, cardBg: C.card, cardBorder: C.rule, tabBg: '#EAF0F7', activeTabColor: C.navy, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 14, cardRadius: 20, fontSize: 18, titleSize: 24, tabSize: 18,
    },
    shadow: cardShadow,
  });

  const effMetrics = [
    { value: '15.4 万元', label: 'CAC 获客成本（环比 −1.4 万）', note: '获客相关销售费用 1,600 万 ÷ 新签 104 家' },
    { value: '14 个月', label: 'CAC 回收期（Q2 为 17 个月）', note: '年化客单价 18.8 万 × 毛利率 70.5% ÷ 12' },
    { value: '3.6x', label: 'LTV / CAC（Q2 为 3.1x）', note: '客户终身价值约 55 万元 ÷ CAC 15.4 万元' },
    { value: '27.4%', label: '商机赢单率（环比 +3.2pct）', note: '新签 104 家 ÷ 商机 380 个' },
  ];
  const effChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p12-eff-bg', name: '获客效率底板', x: 0, y: 0, width: 1680, height: 206, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p12-eff-title', name: '获客效率标题', x: 26, y: 14, width: 900, height: 36, text: '获客效率：用 4 个数字看质量', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
  ];
  const effValues: TextNode[] = [];
  effMetrics.forEach((metric, i) => {
    const x = 30 + i * 410;
    const value = t({
      id: `qr-p12-eff-value-${i + 1}`, name: `获客效率数值 ${i + 1}`, x, y: 58, width: 380, height: 60, text: metric.value,
      style: { fontFamily: SERIF_FONT, fontSize: 44, fontWeight: 800, color: C.ink, valign: 'middle' },
    });
    effValues.push(value);
    effChildren.push(
      value,
      t({ id: `qr-p12-eff-label-${i + 1}`, name: `获客效率指标 ${i + 1}`, x, y: 118, width: 380, height: 28, text: metric.label, style: { fontSize: 19, fontWeight: 600, color: C.navy, valign: 'middle' } }),
      t({ id: `qr-p12-eff-note-${i + 1}`, name: `获客效率说明 ${i + 1}`, x, y: 150, width: 380, height: 26, text: metric.note, style: { fontSize: 15, color: C.muted, valign: 'middle' } }),
    );
    if (i > 0) {
      effChildren.push(shape('rect', { id: `qr-p12-eff-div-${i}`, name: `获客效率分隔线 ${i}`, x: x - 16, y: 56, width: 2, height: 118, fill: { type: 'solid', color: C.ruleSoft } }));
    }
  });
  const effGroup = group(effChildren, { id: 'qr-p12-eff', name: '获客效率面板', x: 120, y: 706, width: 1680, height: 206 });
  const effHotspot = hotspot({
    id: 'qr-p12-hs-cac', name: '热点 · 效率口径', x: 1724, y: 720, width: 42, height: 42,
    label: '效率口径', labelColor: C.navy, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
    tip: 'CAC = 获客相关销售费用 ÷ 新签客户数；回收期 = CAC ÷ 月均毛利；LTV 按 5 年生命周期、年化客单价与毛利率估算。',
  });

  const { prev, next } = navButtons('qr-p12', 'qr-region', 'qr-ch3', '进入第 03 章：经营质量', 430);
  const navHint = t({
    id: 'qr-p12-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '切换右侧四个标签看每层结构 · 右下四张效率卡讲获客质量',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p12-footer', 12, '销售漏斗');

  add(p, kick, num, title, lead, funnelGroup, funnelHotspot, funnelTabs, effGroup, effHotspot, prev, next, navHint, footer);

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(funnelGroup, 'slideInLeft', 200, 620);
  funnelBars.forEach((bar, i) => animate(bar, 'barFill', { startMode: 'delay', delay: 320 + i * 90, duration: 800 }));
  enter(funnelTabs, 'slideInRight', 260, 600);
  enter(effGroup, 'riseIn', 420, 560);
  effValues.forEach((value, i) => enter(value, 'riseIn', 500 + i * 60, 480));
  enter(effHotspot, 'pop', 680);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '新签 104 家是怎么来的？看左侧漏斗：Q3 一共 4,200 条线索，经过 ICP 筛选后留下 1,260 条 SQL（有效线索），转化 30.0%；再推进到 380 个商机，转化 30.2%；最终签下 104 家新客，商机赢单率 27.4%，线索到签约的整体转化率约 2.5%。销售周期 46 天，比 Q2 缩短 8 天。请同学们切换右侧“线索 / SQL / 商机 / 新签”四个标签，每一层都给出了渠道结构与 Q4 目标。再看下方获客效率四个数字：CAC 获客成本 15.4 万元（环比下降 1.4 万元），CAC 回收期 14 个月（Q2 是 17 个月），LTV/CAC 3.6 倍，商机赢单率 27.4%。共同读出一个结论：不是线索越多越好，而是转化率和回本周期在变好。',
    goal: '读懂四层销售漏斗的转化率与获客效率指标，理解 Q4 新签 120 家的增长抓手。',
    points: [
      '漏斗四层：线索 4,200 → SQL 1,260（30.0%）→ 商机 380（30.2%）→ 新签 104（赢单率 27.4%）。',
      '整体线索到签约转化率约 2.5%；平均销售周期 46 天，较 Q2 缩短 8 天。',
      '获客效率：CAC 15.4 万元、回收期 14 个月、LTV/CAC 3.6x、商机赢单率 27.4%。',
      'Q4 目标：新签 120 家（+15.4%），提升伙伴推荐线索占比，并让赢单率再提 2pct。',
    ],
    question: '线索数量增加 10%，但 SQL 转化率从 30% 掉到 27%，最终新签会怎么变？哪个更值得优化？',
    answer: '线索 4,620 条 × 27% ≈ 1,247 条 SQL，反而少于现在的 1,260 条，新签不会增加。与其盲目扩线索，不如先把线索质量与转化率（SQL 转化、赢单率）做上去。',
    operation: '点击左侧漏斗上的「转化口径」热点看算法；切换右侧四个标签查看每层结构；对照下方四个获客效率指标；点击「进入第 03 章：经营质量」进入下一章。',
    transition: '增长的量看到了，接下来进入第 03 章，看增长的质量——客户留存、费用纪律、回款与交付效率。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 客户留存

function buildRetentionPage(): Page {
  const p = page('qr-retention', '客户留存：NRR 106% 的两股力量', { ...LIGHT_BG });

  const kick = kicker('qr-p14-kicker', '经营质量 · 客户留存');
  const num = pageNum('qr-p14-num', 14);
  const title = pageTitle('qr-p14-title', '客户留存：NRR 106% 靠哪两股力量拉回来？');
  const lead = pageLead('qr-p14-lead', 'Q2 的 NRR 一度跌到 98%。Q3 靠「流失收窄」和「增购放大」两股力量，把 NRR 拉回 106%。左侧看趋势，下方翻两张卡，右侧做一道题。');

  const nrrChart = chart({
    id: 'qr-p14-chart', name: 'NRR 与 GRR 季度柱状图', x: 120, y: 262, width: 780, height: 368,
    chartType: 'bar', title: 'NRR 与 GRR 的四个季度（%）',
    categories: ['Q1', 'Q2', 'Q3', 'Q4 目标'],
    series: [
      { name: 'NRR 净收入留存率', values: [101, 98, 106, 110], color: C.navy },
      { name: 'GRR 毛留存率', values: [93, 91.5, 92.8, 94], color: C.gold },
    ],
    options: {
      palette: [C.navy, C.gold, C.teal, C.sky], showLegend: true, showValues: true, showGrid: true, showAxis: true,
      yMin: 85, yMax: 115, smooth: false, radarShape: 'polygon', pointRadius: 4, valuePrefix: '', valueSuffix: '%',
      fontSize: 14, titleSize: 20, titleColor: C.ink, textColor: C.body, axisColor: '#B6C6D6', gridColor: '#E1E9F1',
      barRadius: 6, donutInner: 60, background: C.card, radius: 22, padding: 18, legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });
  const hsQ2 = hotspot({
    id: 'qr-p14-hs-q2', name: '热点 · Q2 低谷', x: 836, y: 288, width: 44, height: 44,
    label: 'Q2 低谷', labelColor: C.coralInk, labelPosition: 'left', color: C.coral, pulse: true, tipWidth: 320,
    tip: 'Q2 NRR 只有 98%：两单大客户未续约，流失率升到 7.6%，增购率仅 9.1%。Q3 通过健康分预警与套餐升级，把 NRR 拉回 106%。',
  });

  const flipLoss = flip({
    id: 'qr-p14-flip-1', name: '翻牌 · 力量一 流失收窄', x: 120, y: 648, width: 380, height: 276,
    front: {
      title: '力量一：流失收窄',
      body: '金额流失率从 Q2 的 7.6% 降到 Q3 的 7.2%。每收窄 1 个百分点，约等于守住 68 万元收入。',
      background: C.coralTint, color: C.coralInk, accent: C.coral,
    },
    back: {
      title: '怎么做到的',
      body: '① 客户健康分预警：连续两周活跃度下降自动派单\n② 大客户季度业务复盘 100% 覆盖\n③ 流失追因：价格 38% / 使用不足 27%',
      background: C.coral, color: '#FFFFFF', accent: '#FFE3D9',
    },
    radius: 22, titleSize: 23, bodySize: 16, hint: '点击翻牌看做法',
  });
  const flipExpand = flip({
    id: 'qr-p14-flip-2', name: '翻牌 · 力量二 增购放大', x: 520, y: 648, width: 380, height: 276,
    front: {
      title: '力量二：增购放大',
      body: '增购 808 万元 = 6,120 × 13.2%，较 Q2 的 9.1% 提高 4.1pct，是 NRR 回到 106% 的主力。',
      background: C.tealTint, color: C.tealDark, accent: C.teal,
    },
    back: {
      title: '增购从哪里来',
      body: '① 套餐升级：中高配套餐占比 41% → 48%\n② 模块加购：数据增值服务收入 +19.4%\n③ 席位扩充：Top 50 客户席位 +9.4%',
      background: C.teal, color: '#FFFFFF', accent: '#CDEFE9',
    },
    radius: 22, titleSize: 23, bodySize: 16, hint: '点击翻牌看来源',
  });
  [flipLoss, flipExpand].forEach((card) => {
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);
  });

  const retentionQuiz = quiz({
    id: 'qr-retention-quiz', name: '客户留存选择题', x: 940, y: 262, width: 860, height: 560,
    prefix: '随堂练习 · 留存质量',
    question: 'Q3 NRR 从 Q2 的 98% 回升到 106%。已知金额流失率为 7.2%，如果没有增购，NRR 是多少？',
    options: [
      { id: 'qr-p14-opt-a', text: '98%', correct: false },
      { id: 'qr-p14-opt-b', text: '100%', correct: false },
      { id: 'qr-p14-opt-c', text: '92.8%', correct: true },
      { id: 'qr-p14-opt-d', text: '94.9%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'qr_retention_quiz',
    explanation: 'NRR = 留存 + 增购 = 92.8% + 13.2% = 106%；如果没有增购，NRR 就等于 GRR = 100% − 7.2% = 92.8%。',
    correctText: '答对了！没有增购时，NRR 就是 GRR = 92.8%。', wrongText: '想一想：去掉增购之后，NRR 还剩什么？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, optionBg: '#F3F7FB',
      optionHoverBg: '#E7EFF7', accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 19, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  const stripChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p14-strip-bg', name: '留存指标条底板', x: 0, y: 0, width: 860, height: 64, radius: 18,
      fill: { type: 'solid', color: C.skyTint }, stroke: { color: '#C9DDEE', width: 1.5 },
    }),
    t({ id: 'qr-p14-strip-1', name: 'NPS 指标', x: 18, y: 0, width: 268, height: 64, text: 'NPS 52（Q2 为 44）', style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
    shape('rect', { id: 'qr-p14-strip-div-1', name: '指标条分隔线 1', x: 294, y: 18, width: 1.5, height: 28, fill: { type: 'solid', color: '#B5CEE2' } }),
    t({ id: 'qr-p14-strip-2', name: '流失率指标', x: 298, y: 0, width: 268, height: 64, text: '金额流失率 7.2%', style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
    shape('rect', { id: 'qr-p14-strip-div-2', name: '指标条分隔线 2', x: 574, y: 18, width: 1.5, height: 28, fill: { type: 'solid', color: '#B5CEE2' } }),
    t({ id: 'qr-p14-strip-3', name: '续约率指标', x: 578, y: 0, width: 268, height: 64, text: '续约率 92%', style: { fontSize: 19, fontWeight: 700, color: C.navy, align: 'center', valign: 'middle' } }),
  ];
  const strip = group(stripChildren, { id: 'qr-p14-strip', name: '客户留存指标条', x: 940, y: 846, width: 860, height: 64 });

  const { prev, next } = navButtons('qr-p14', 'qr-ch3', 'qr-expense', '下一站：费用纪律', 400);
  const navHint = t({
    id: 'qr-p14-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '翻两张卡看 NRR 回升的两股力量 · 右侧完成选择题 · 看下方 NPS 与续约率',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p14-footer', 14, '客户留存');

  add(p, kick, num, title, lead, nrrChart, hsQ2, flipLoss, flipExpand, retentionQuiz, strip, prev, next, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(nrrChart, 'chartReveal', 200, 1100);
  enter(retentionQuiz, 'slideInRight', 260, 620);
  enter(flipLoss, 'riseIn', 300, 560);
  enter(flipExpand, 'riseIn', 360, 560);
  enter(strip, 'riseIn', 520, 520);
  enter(hsQ2, 'pop', 660);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '收入增长之外，更要看客户留不留得住。NRR 是净收入留存率，含增购；GRR 是毛留存率，不含增购。看左侧柱状图：Q1 NRR 101%，Q2 一度跌到 98%——两单大客户没续约，流失率升到 7.6%；Q3 我们把它拉回 106%，Q4 目标 110%。怎么拉回来的？点下面前两张翻牌：第一股力量是“流失收窄”，金额流失率从 7.6% 降到 7.2%，每收窄 1 个百分点约守住 68 万元收入，做法是客户健康分预警、大客户季度复盘、流失追因；第二股力量是“增购放大”，增购 808 万元、增购率 13.2%，靠套餐升级、模块加购和席位扩充。再看右侧选择题：已知流失率 7.2%，如果没有增购，NRR 就等于 GRR = 92.8%。',
    goal: '理解 NRR 与 GRR 的差异，能说出 Q3 留存回升的两股力量与三条具体做法。',
    points: [
      'NRR（净收入留存率，含增购）Q3 106%，Q2 98%，Q4 目标 110%。',
      'GRR（毛留存率，不含增购）Q3 92.8% = 100% − 7.2% 流失率。',
      '力量一：流失收窄（7.6% → 7.2%）；力量二：增购放大（808 万元、13.2%）。',
      '配套指标：NPS 52（Q2 44）、续约率 92%、金额流失率 7.2%。',
    ],
    question: '如果 Q4 流失率保持在 7.2%、没有增购，NRR 会是多少？要回到 110% 需要多少增购？',
    answer: '没有增购时 NRR = GRR = 92.8%；要回到 110%，需要增购率约 17.2%（110% − 92.8%），对应约 1,170 万元增购收入。',
    operation: '点击下方两张翻牌卡查看正反面的做法与来源（双击播放揭晓音）；在右侧选择题中选择答案并查看解析；查看下方 NPS、流失率与续约率指标条；点击「下一站：费用纪律」继续。',
    transition: '留住客户还要算清成本，下一站看 58% 的费用率是怎么花、怎么省的。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 费用纪律

function buildExpensePage(): Page {
  const p = page('qr-expense', '费用纪律：58% 的费用率怎么花', { ...LIGHT_BG });

  const kick = kicker('qr-p15-kicker', '经营质量 · 费用纪律');
  const num = pageNum('qr-p15-num', 15);
  const title = pageTitle('qr-p15-title', '费用纪律：58% 的费用率怎么花？');
  const lead = pageLead('qr-p15-lead', 'Q3 经营费用 3,967 万元，费用率从 61.0% 降到 58.0%。看费用结构、环比变化与「Rule of 40」，再体验一次费用杠杆的取舍。');

  const expenseDonut = chart({
    id: 'qr-p15-donut', name: 'Q3 费用结构环形图', x: 120, y: 262, width: 560, height: 468,
    chartType: 'donut', title: 'Q3 经营费用结构（万元）',
    categories: ['研发', '销售与市场', '客户成功', '管理'],
    series: [{ name: 'Q3 费用', values: [1505, 1710, 480, 272], color: C.navy }],
    options: {
      palette: [C.navy, C.gold, C.teal, C.sky], showLegend: true, showValues: true, showGrid: false, showAxis: false,
      yMin: null, yMax: null, smooth: false, radarShape: 'polygon', pointRadius: 4, valuePrefix: '', valueSuffix: ' 万',
      fontSize: 14, titleSize: 20, titleColor: C.ink, textColor: C.body, axisColor: '#B6C6D6', gridColor: '#E1E9F1',
      barRadius: 6, donutInner: 62, background: C.card, radius: 22, padding: 18, legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const expenseTable = table({
    id: 'qr-p15-table', name: '费用结构对比表', x: 700, y: 262, width: 600, height: 248,
    columns: ['费用项', 'Q3 金额（万元）', '占营收', 'Q2 占比'],
    rows: [
      ['研发', '1,505', '22.0%', '21.5%'],
      ['销售与市场', '1,710', '25.0%', '27.0%'],
      ['客户成功', '480', '7.0%', '7.5%'],
      ['管理', '272', '4.0%', '5.0%'],
      ['经营费用合计', '3,967', '58.0%', '61.0%'],
    ],
    columnWeights: [1.5, 1.35, 1, 1.05],
    style: {
      headerBg: C.navy, headerColor: '#FFFFFF', rowBg: '#FFFFFF', altRowBg: '#F5F8FB', borderColor: C.ruleSoft,
      borderWidth: 1, textColor: C.body, fontSize: 17, headerFontSize: 17, paddingX: 14, rowHeight: 40, headerHeight: 44,
      radius: 16, align: 'center',
    },
  });

  const cutGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p15-cut-bg', name: '费用环比变化底板', x: 0, y: 0, width: 600, height: 178, radius: 20,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({ id: 'qr-p15-cut-title', name: '费用环比变化标题', x: 22, y: 12, width: 556, height: 34, text: '环比变化：省在哪、投在哪', style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle' } }),
      t({ id: 'qr-p15-cut-1', name: '费用变化 · 销售与市场', x: 22, y: 52, width: 556, height: 30, text: '↓ 销售与市场 27.0% → 25.0%：停掉 3 场低效赞助、收缩 18% 无效投放', style: { fontSize: 16, color: C.body, valign: 'middle' } }),
      t({ id: 'qr-p15-cut-2', name: '费用变化 · 研发', x: 22, y: 90, width: 556, height: 30, text: '↑ 研发 21.5% → 22.0%：AI 助手与数据平台按预算继续投入', style: { fontSize: 16, color: C.body, valign: 'middle' } }),
      t({ id: 'qr-p15-cut-3', name: '费用变化 · 管理', x: 22, y: 128, width: 556, height: 30, text: '↓ 管理 5.0% → 4.0%：差旅与外包审批线上化，人均行政成本 −12%', style: { fontSize: 16, color: C.body, valign: 'middle' } }),
    ],
    { id: 'qr-p15-cut', name: '费用环比变化卡', x: 700, y: 526, width: 600, height: 178 },
  );

  const rule40Bar1 = progress({
    id: 'qr-p15-r40-bar-1', name: 'Rule of 40 · 增速进度条', x: 30, y: 204, width: 420, height: 18, value: 59.8,
    trackColor: '#1F4A68', fillColor: C.gold, fillColor2: '#FFD98A', radius: 9, showLabel: false,
  });
  const rule40Bar2 = progress({
    id: 'qr-p15-r40-bar-2', name: 'Rule of 40 · 利润率进度条', x: 30, y: 274, width: 420, height: 18, value: 31.3,
    trackColor: '#1F4A68', fillColor: C.teal, fillColor2: '#7ED3C6', radius: 9, showLabel: false,
  });
  const rule40Group = group(
    [
      shape('roundRect', {
        id: 'qr-p15-r40-bg', name: 'Rule of 40 底板', x: 0, y: 0, width: 480, height: 468, radius: 24,
        fill: { type: 'linear', color: C.navy, color2: C.navySoft, angle: 155, opacity: 1 },
        stroke: { color: C.navyLine, width: 2 }, shadow: cardShadow,
      }),
      t({ id: 'qr-p15-r40-eyebrow', name: 'Rule of 40 眉题', x: 30, y: 26, width: 340, height: 28, text: '健康增长标尺', style: { fontSize: 16, fontWeight: 700, color: C.gold, valign: 'middle' } }),
      t({ id: 'qr-p15-r40-title', name: 'Rule of 40 标题', x: 30, y: 54, width: 400, height: 62, text: 'Rule of 40', style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.onDark, valign: 'middle' } }),
      t({ id: 'qr-p15-r40-sub', name: 'Rule of 40 说明', x: 30, y: 120, width: 420, height: 30, text: '增长率 + 利润率 ≥ 40% 即健康', style: { fontSize: 17, color: C.onDarkSoft, valign: 'middle' } }),
      t({ id: 'qr-p15-r40-label-1', name: '营收增速标签', x: 30, y: 170, width: 360, height: 28, text: '营收同比增速 23.9%', style: { fontSize: 18, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
      rule40Bar1,
      t({ id: 'qr-p15-r40-label-2', name: '经营利润率标签', x: 30, y: 240, width: 360, height: 28, text: '经营利润率 12.5%', style: { fontSize: 18, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
      rule40Bar2,
      shape('rect', { id: 'qr-p15-r40-div', name: 'Rule of 40 分隔线', x: 30, y: 310, width: 420, height: 1.5, fill: { type: 'solid', color: C.navyLine } }),
      t({ id: 'qr-p15-r40-total-label', name: '合计标签', x: 30, y: 326, width: 200, height: 56, text: '合计', style: { fontSize: 18, color: C.onDarkSoft, valign: 'middle' } }),
      t({ id: 'qr-p15-r40-total', name: 'Rule of 40 合计值', x: 110, y: 318, width: 340, height: 68, text: '36.4%', style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.gold, align: 'right', valign: 'middle' } }),
      t({
        id: 'qr-p15-r40-note', name: 'Rule of 40 注记', x: 30, y: 394, width: 420, height: 54,
        text: '条形按 40% 满格示意。Q3：23.9% + 12.5% = 36.4%，距 40% 还差 3.6 个百分点；Q4 目标 39.0%。',
        style: { fontSize: 14, color: C.onDarkMuted, lineHeight: 1.5, wrap: true },
      }),
      hotspot({
        id: 'qr-p15-hs-r40', name: '热点 · Rule of 40 口径', x: 404, y: 18, width: 40, height: 40,
        label: '口径', labelColor: C.gold, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 320,
        tip: 'Rule of 40 = 营收同比增速 + 经营利润率。Q3：23.9% + 12.5% = 36.4%；Q4 目标：25.0% + 14.0% = 39.0%。',
      }),
    ],
    { id: 'qr-p15-rule40', name: 'Rule of 40 深色面板', x: 1320, y: 262, width: 480, height: 468 },
  );

  const leverSpecs = [
    { label: '① 砍 20% 无效投放', note: '销售与市场费用率 25.0% → 23.8%，预计新签线索减少 4%，增收约 60 万元。' },
    { label: '② 研发加投 AI 助手', note: '研发费用率 22.0% → 24.0%，AI 助手带动续约与增购，预计 NRR +2pct。' },
    { label: '③ 客户成功加编 6 人', note: '客户成功费用率 7.0% → 8.2%，流失率预计再降 0.8pct，守住约 55 万元收入。' },
    { label: '④ 管理降本 1.0pct', note: '管理 4.0% → 3.0%，行政与差旅线上化，人均行政成本 −12%，释放约 68 万元。' },
  ];
  const leverGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p15-levers-bg', name: '费用杠杆底板', x: 0, y: 0, width: 1680, height: 180, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'qr-p15-levers-title', name: '费用杠杆标题', x: 26, y: 14, width: 1600, height: 36,
        text: '费用杠杆实验：如果要多投 200 万，钱从哪里来？点一个杠杆看它的影响', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
    ],
    { id: 'qr-p15-levers', name: '费用杠杆实验面板', x: 120, y: 744, width: 1680, height: 180 },
  );
  const leverBtns: ButtonNode[] = [];
  leverSpecs.forEach((spec, i) => {
    const button = btn({
      id: `qr-p15-lever-${i + 1}`, name: `费用杠杆 · ${spec.label.slice(2)}`,
      x: 146 + i * 396, y: 806, width: 380, height: 52, label: spec.label, icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: '#EEF3F8', hoverBackground: '#DDE8F3', textColor: C.navy, fontSize: 18, fontWeight: 700, radius: 14,
        borderColor: '#C7D6E4', borderWidth: 1.5, paddingX: 12,
      },
    });
    interact(button, 'click', [act.audio('qr-audio-click', false), act.setVar('qr_expense_note', spec.note)]);
    popOnClick(button);
    leverBtns.push(button);
  });
  const leverNote = t({
    id: 'qr-p15-lever-note', name: '费用杠杆结论文本', x: 146, y: 872, width: 1628, height: 36,
    text: '{{ qr_expense_note }}', style: { fontSize: 18, fontWeight: 600, color: C.navy, valign: 'middle' },
  });

  const { prev, next } = navButtons('qr-p15', 'qr-retention', 'qr-cash', '玩一把：回款闯关', 400);
  const navHint = t({
    id: 'qr-p15-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '看环形图、表格与 Rule of 40 深色卡 · 点四个费用杠杆按钮做一次“调预算”实验',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p15-footer', 15, '费用纪律');

  add(p, kick, num, title, lead, expenseDonut, expenseTable, cutGroup, rule40Group, leverGroup, ...leverBtns, leverNote, prev, next, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(expenseDonut, 'chartReveal', 200, 1100);
  enter(expenseTable, 'riseIn', 260, 560);
  enter(cutGroup, 'riseIn', 340, 560);
  enter(rule40Group, 'slideInRight', 380, 620);
  enter(leverGroup, 'riseIn', 480, 560);
  leverBtns.forEach((button, i) => enter(button, 'riseIn', 540 + i * 40, 480));
  enter(leverNote, 'fadeIn', 700);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);
  animate(rule40Bar1, 'barFill', { startMode: 'delay', delay: 620, duration: 800 });
  animate(rule40Bar2, 'barFill', { startMode: 'delay', delay: 720, duration: 800 });

  richNotes(p, {
    minutes: 2,
    script:
      '费用纪律是利润率的来源。Q3 经营费用 3,967 万元，费用率 58.0%，比 Q2 的 61.0% 降了 3 个百分点。看左侧环形图与表格：研发 1,505 万元、占营收 22.0%（Q2 21.5%）；销售与市场 1,710 万元、25.0%（Q2 27.0%）；客户成功 480 万元、7.0%（Q2 7.5%）；管理 272 万元、4.0%（Q2 5.0%）。省在哪？销售与市场降了 2 个点——停掉 3 场低效赞助、收缩 18% 无效投放；管理降了 1 个点——差旅与外包审批线上化；研发反而加了 0.5 个点，投在 AI 助手与数据平台。右侧深色卡是 Rule of 40：营收同比增速 23.9% 加经营利润率 12.5%，合计 36.4%，离 40% 的健康线还差 3.6 个百分点，Q4 目标 39.0%。最后请大家点下方四个费用杠杆按钮，看看多投 200 万或省 200 万会对费用率、收入与利润产生什么影响。',
    goal: '读懂费用结构与费用率环比变化，理解 Rule of 40 的含义，并能权衡费用杠杆的取舍。',
    points: [
      'Q3 经营费用 3,967 万元，费用率 58.0%（Q2 61.0%，−3.0pct）。',
      '结构：研发 22.0%（+0.5pct）、销售与市场 25.0%（−2.0pct）、客户成功 7.0%（−0.5pct）、管理 4.0%（−1.0pct）。',
      'Rule of 40 = 营收同比增速 23.9% + 经营利润率 12.5% = 36.4%，Q4 目标 39.0%。',
      '省钱优先砍低效投放与行政，研发与客户成功的投入要保。',
    ],
    question: '如果 Q4 把销售与市场费用率再降 1 个百分点，但新签因此少了 8 家，你觉得划算吗？',
    answer: '不一定划算：每少 1 家新签约少 18.8 万元年化收入及后续增购；按 Q3 CAC 15.4 万元计，节省约 68 万元费用但损失约 150 万元收入与 8 个长期客户，应优先砍无效投放而不是砍有效获客。',
    operation: '查看环形图、费用对比表与环比变化卡；点击深色 Rule of 40 面板右上角「口径」热点；依次点击下方四个费用杠杆按钮查看对费用率与收入的影响；点击「玩一把：回款闯关」继续。',
    transition: '利润表好看还不够，现金到账才算数——下一关：回款闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 玩法③ 回款闯关

function buildCashPage(): Page {
  const p = page('qr-cash', '玩法③ 回款闯关', { ...LIGHT_BG });

  const kick = kicker('qr-p16-kicker', '玩法③ · 回款闯关');
  const num = pageNum('qr-p16-num', 16);
  const title = pageTitle('qr-p16-title', '玩法③：回款闯关——把 DSO 从 62 天压到 50 天');
  const lead = pageLead('qr-p16-lead', '有了收入还要有现金。左侧看应收账款账龄与三个现金指标，右侧把回款四步按正确顺序排好，就能把 DSO 压到 50 天以内。');

  const agingChart = chart({
    id: 'qr-p16-chart', name: '应收账款账龄结构柱状图', x: 120, y: 262, width: 760, height: 360,
    chartType: 'bar', title: '应收账款账龄结构（%）',
    categories: ['0–30 天', '31–60 天', '61–90 天', '90 天以上'],
    series: [{ name: '占比', values: [62, 22, 11, 5], color: C.navy }],
    options: {
      palette: [C.navy, C.gold, C.teal, C.coral], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 80, smooth: false, radarShape: 'polygon', pointRadius: 4, valuePrefix: '', valueSuffix: '%',
      fontSize: 15, titleSize: 20, titleColor: C.ink, textColor: C.body, axisColor: '#B6C6D6', gridColor: '#E1E9F1',
      barRadius: 8, donutInner: 60, background: C.card, radius: 22, padding: 18, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const hsDso = hotspot({
    id: 'qr-p16-hs-dso', name: '热点 · DSO 口径', x: 832, y: 288, width: 44, height: 44,
    label: 'DSO 口径', labelColor: C.goldInk, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 320,
    tip: 'DSO（应收账款周转天数）= 平均应收账款 ÷ 营业收入 × 季度天数。Q3 为 62 天，Q2 为 71 天，Q4 目标 ≤ 50 天。',
  });

  const kpiSpecs = [
    { value: '91%', label: '回款率（Q2 为 88%）', note: 'Q4 目标 ≥ 95%' },
    { value: '62 天', label: 'DSO 应收账款周转天数', note: 'Q2 71 天 · Q4 ≤ 50 天' },
    { value: '1,180 万', label: '经营性净现金流', note: 'Q2 为 860 万 · 环比 +37%' },
  ];
  const kpiChildren: SceneNode[] = [];
  kpiSpecs.forEach((spec, i) => {
    const x = i * 258;
    kpiChildren.push(
      shape('roundRect', {
        id: `qr-p16-kpi-${i + 1}-bg`, name: `现金指标卡底板 ${i + 1}`, x, y: 0, width: 244, height: 132, radius: 20,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({ id: `qr-p16-kpi-${i + 1}-value`, name: `现金指标数值 ${i + 1}`, x: x + 18, y: 14, width: 210, height: 44, text: spec.value, style: { fontFamily: SERIF_FONT, fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle' } }),
      t({ id: `qr-p16-kpi-${i + 1}-label`, name: `现金指标名称 ${i + 1}`, x: x + 18, y: 60, width: 214, height: 26, text: spec.label, style: { fontSize: 15, fontWeight: 600, color: C.navy, valign: 'middle' } }),
      t({ id: `qr-p16-kpi-${i + 1}-note`, name: `现金指标注记 ${i + 1}`, x: x + 18, y: 88, width: 212, height: 24, text: spec.note, style: { fontSize: 13, color: C.muted, valign: 'middle' } }),
    );
  });
  const kpiGroup = group(kpiChildren, { id: 'qr-p16-kpis', name: '现金三指标卡', x: 120, y: 640, width: 760, height: 132 });

  const agingNote = t({
    id: 'qr-p16-aging-note', name: '账龄风险注记', x: 120, y: 786, width: 760, height: 60,
    text: '账龄 90 天以上的 5% 是重点：金额约 380 万元，全部进入法务与客户成功联合催收清单；逾期超 60 天暂停新订单授信。',
    style: { fontSize: 16, color: C.body, lineHeight: 1.6, wrap: true },
  });

  const cashSort = sortable({
    id: 'qr-cash-sort', name: '回款四步排序', x: 920, y: 262, width: 880, height: 500,
    prompt: '把回款四步按正确顺序排好（从上到下）：',
    items: [
      { id: 'qr-p16-sort-1', text: '到期前 7 天：客户成功发送账单确认 + 联系人核对' },
      { id: 'qr-p16-sort-2', text: '到期日：财务确认到账，未到账当日标记提醒' },
      { id: 'qr-p16-sort-3', text: '逾期 7 天：销售 + 客户成功联合沟通，了解付款障碍' },
      { id: 'qr-p16-sort-4', text: '逾期 30 天：升级至财务负责人，暂停新订单授信' },
    ],
    correctOrder: ['qr-p16-sort-1', 'qr-p16-sort-2', 'qr-p16-sort-3', 'qr-p16-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'qr_cash_sort',
    explanation: '回款要前置管理：到期前 7 天先确认账单与联系人，到期日当天确认到账，逾期 7 天由销售与客户成功联合沟通，逾期 30 天升级财务负责人并暂停授信。顺序：提醒 → 确认 → 联合沟通 → 升级。',
    correctText: '排序正确！回款四步前置管理。', wrongText: '顺序不对：想一想哪一步应该最早发生？',
    style: {
      promptColor: C.ink, itemBg: '#F3F7FB', itemBorder: '#C7D6E4', itemTextColor: C.ink,
      activeBg: '#E3EDF7', activeBorder: C.navy, correctColor: C.positive, wrongColor: C.negative, accent: C.navy,
      fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const tipBtn = navyButton({
    id: 'qr-p16-tipbtn', name: '回款三招按钮', label: '回款三招', x: 920, y: 790, width: 220, height: 54,
    icon: 'lightbulb', iconPosition: 'left', fontSize: 19,
  });
  const tipGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p16-tip-bg', name: '回款口诀底板', x: 0, y: 0, width: 644, height: 54, radius: 16,
        fill: { type: 'solid', color: C.goldTint }, stroke: { color: C.goldTintLine, width: 2 },
      }),
      t({
        id: 'qr-p16-tip-text', name: '回款口诀文本', x: 16, y: 0, width: 612, height: 54,
        text: '口诀：① 账单前置 ② 联系人双备份 ③ 逾期 30 天升级授信',
        style: { fontSize: 17, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
      }),
    ],
    { id: 'qr-p16-tip', name: '回款三招口诀卡', x: 1156, y: 790, width: 644, height: 54, visible: false },
  );
  interact(tipBtn, 'click', [act.audio('qr-audio-click', false), act.toggle('qr-p16-tip', 'rise')]);
  popOnClick(tipBtn);

  const { prev, next } = navButtons('qr-p16', 'qr-expense', 'qr-delivery', '下一站：交付效率', 400);
  const navHint = t({
    id: 'qr-p16-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '右侧把回款四步排序后提交 · 点「回款三招」看口诀 · 左侧看账龄与 DSO',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p16-footer', 16, '玩法③ 回款闯关');

  add(p, kick, num, title, lead, agingChart, hsDso, kpiGroup, agingNote, cashSort, tipBtn, tipGroup, prev, next, navHint, footer);

  interact(p, 'pageEnter', [act.hide('qr-p16-tip', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(agingChart, 'slideInLeft', 200, 620);
  enter(cashSort, 'slideInRight', 260, 620);
  enter(kpiGroup, 'riseIn', 360, 560);
  enter(agingNote, 'fadeIn', 460);
  enter(tipBtn, 'riseIn', 500);
  enter(hsDso, 'pop', 660);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '收入确认了，钱没到账就不算赢。这一关叫“回款闯关”，目标是把 DSO——应收账款周转天数——从 62 天压到 50 天以内。先看左侧账龄结构：0–30 天占 62%，31–60 天占 22%，61–90 天占 11%，90 天以上占 5%。这 5% 约 380 万元，是重点催收对象。三个现金指标：回款率 91%（Q2 88%，Q4 目标 ≥ 95%）；DSO 62 天（Q2 71 天）；经营性净现金流 1,180 万元（环比 +37%）。接下来请一位同学到右侧，把回款四步按正确顺序排好：到期前 7 天先发账单确认并核对联系人；到期日财务确认到账，未到账当天标记；逾期 7 天销售与客户成功联合沟通；逾期 30 天升级财务负责人并暂停新订单授信。排完点提交，看解析。最后点「回款三招」看口诀。',
    goal: '知道回款前置管理的四步顺序，能把账龄、回款率、DSO 与经营现金流联系起来看现金质量。',
    points: [
      '账龄结构：0–30 天 62%、31–60 天 22%、61–90 天 11%、90 天以上 5%（约 380 万元）。',
      '现金指标：回款率 91%、DSO 62 天（Q2 71 天）、经营性净现金流 1,180 万元（+37%）。',
      '回款四步顺序：到期前 7 天提醒 → 到期日确认 → 逾期 7 天联合沟通 → 逾期 30 天升级授信。',
      '目标：Q4 回款率 ≥ 95%、DSO ≤ 50 天。',
    ],
    question: '为什么“到期前 7 天提醒”比“逾期后再催”更有效？',
    answer: '付款延迟大多源于流程与信息问题（发票未收、联系人变动、审批卡住），提前 7 天确认能把“技术性逾期”消灭在到期前，回款率提升、DSO 下降，也避免伤客户关系。',
    operation: '在右侧排序组件中拖动四步调整顺序并提交（可重试并查看解析）；点击「回款三招」按钮查看口诀；点击账龄图右上角「DSO 口径」热点；点击「下一站：交付效率」继续。',
    transition: '回款要想快，交付必须快，下一站看交付效率的三个里程碑。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 交付效率

function buildDeliveryPage(): Page {
  const p = page('qr-delivery', '交付效率：AI 提效的三个月', { ...LIGHT_BG });

  const kick = kicker('qr-p17-kicker', '经营质量 · 交付与服务');
  const num = pageNum('qr-p17-num', 17);
  const title = pageTitle('qr-p17-title', '交付效率：三个里程碑，把交付周期从 45 天压到 32 天');
  const lead = pageLead('qr-p17-lead', '交付快一天，回款早一天。看 7–9 月的四个服务指标、三个里程碑与三个提效抓手。');

  const metricSpecs = [
    { value: '4.2h → 2.6h', label: '平均工单响应时长（−38%）', note: 'Q2 4.2 小时 → Q3 2.6 小时' },
    { value: '45 → 32 天', label: '平均交付周期（−29%）', note: 'Q4 目标：24 天以内' },
    { value: '38%', label: 'AI 助手渗透率（使用工单占比）', note: 'Q4 目标 55%' },
    { value: '86%', label: '一次解决率（首次咨询即解决）', note: 'Q2 为 79%，+7pct' },
  ];
  const metricChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p17-metrics-bg', name: '服务指标底板', x: 0, y: 0, width: 1680, height: 148, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
  ];
  const metricValues: TextNode[] = [];
  metricSpecs.forEach((spec, i) => {
    const x = 30 + i * 410;
    const value = t({
      id: `qr-p17-metric-value-${i + 1}`, name: `服务指标数值 ${i + 1}`, x, y: 16, width: 380, height: 56, text: spec.value,
      style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.ink, valign: 'middle' },
    });
    metricValues.push(value);
    metricChildren.push(
      value,
      t({ id: `qr-p17-metric-label-${i + 1}`, name: `服务指标名称 ${i + 1}`, x, y: 76, width: 384, height: 28, text: spec.label, style: { fontSize: 18, fontWeight: 600, color: C.navy, valign: 'middle' } }),
      t({ id: `qr-p17-metric-note-${i + 1}`, name: `服务指标注记 ${i + 1}`, x, y: 108, width: 380, height: 24, text: spec.note, style: { fontSize: 14, color: C.muted, valign: 'middle' } }),
    );
    if (i > 0) {
      metricChildren.push(shape('rect', { id: `qr-p17-metric-div-${i}`, name: `服务指标分隔线 ${i}`, x: x - 16, y: 26, width: 2, height: 96, fill: { type: 'solid', color: C.ruleSoft } }));
    }
  });
  const metricsGroup = group(metricChildren, { id: 'qr-p17-metrics', name: '服务指标面板', x: 120, y: 262, width: 1680, height: 148 });
  const hsDelivery = hotspot({
    id: 'qr-p17-hs', name: '热点 · 验收口径', x: 1726, y: 274, width: 42, height: 42,
    label: '验收口径', labelColor: C.navy, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
    tip: '交付周期 = 合同生效到验收通过的自然日；工单响应时长 = 首次响应时间 − 工单创建时间；一次解决率 = 首次解决工单 ÷ 总工单。',
  });

  const milestoneStepper = stepper({
    id: 'qr-p17-stepper', name: '7–9 月里程碑步骤条', x: 120, y: 434, width: 980, height: 210,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'qr_milestone_step',
    steps: [
      { id: 'qr-p17-step-1', title: '7 月 · Copilot', desc: 'AI 工单助手发布', icon: 'sparkles' },
      { id: 'qr-p17-step-2', title: '8 月 · 华南节点', desc: '华南数据中心上线', icon: 'cloud' },
      { id: 'qr-p17-step-3', title: '9 月 · 合规复审', desc: 'ISO 与等保复审通过', icon: 'shield' },
      { id: 'qr-p17-step-4', title: '9 月 · 年度大单', desc: '签下 680 万大单', icon: 'trophy' },
    ],
    style: {
      accent: C.navy, doneColor: C.teal, lineColor: '#C7D6E4', titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 18, descSize: 13, radius: 16,
    },
    shadow: cardShadow,
  });

  const detailText = "{{ qr_milestone_step == 0 ? '7 月：AI 工单助手 Copilot 发布，自动分类准确率 91%、建议回复采纳率 64%，工单响应时长由 4.2 小时降到 2.6 小时。' : qr_milestone_step == 1 ? '8 月：华南数据中心上线，时延下降 40%，制造行业新签 18 家；华北 3 个大客户完成本地化部署。' : qr_milestone_step == 2 ? '9 月：ISO 27001 与等保三级复审通过，投标资质补齐，Q4 金融行业商机增加 12 个。' : '9 月：签下 680 万元年度最大单（华东制造集团），交付周期 28 天；Top 10 客户收入占比升至 28%。' }}";
  const detailGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p17-detail-bg', name: '里程碑详情底板', x: 0, y: 0, width: 980, height: 130, radius: 20,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      shape('rect', { id: 'qr-p17-detail-bar', name: '里程碑详情强调条', x: 22, y: 28, width: 5, height: 74, radius: 2.5, fill: { type: 'solid', color: C.gold } }),
      t({
        id: 'qr-p17-detail-text', name: '里程碑详情动态文本', x: 44, y: 14, width: 912, height: 102, text: detailText,
        style: { fontSize: 19, fontWeight: 500, color: C.ink, lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'qr-p17-detail', name: '里程碑详情卡', x: 120, y: 660, width: 980, height: 130 },
  );

  const deliveryTabs = tabs({
    id: 'qr-p17-tabs', name: '提效三抓手标签页', x: 1130, y: 434, width: 670, height: 356,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'qr-p17-tab-1', label: 'AI 助手', icon: 'sparkles', title: 'AI 助手：响应 4.2h → 2.6h', body: 'Copilot 自动分类工单并给出建议回复；一线工程师采纳率 64%，重复问题直接匹配知识库。' },
      { id: 'qr-p17-tab-2', label: '交付标准化', icon: 'layers', title: '交付标准化：周期 45 → 32 天', body: '行业模板 12 套 + 检查清单 48 项；新项目首周完成蓝图确认，减少返工 2.1 人日。' },
      { id: 'qr-p17-tab-3', label: '服务分级', icon: 'star', title: '服务分级：一次解决率 86%', body: '战略客户 7×24 专属团队；标准客户 2 小时响应 SLA；自助门户解决 31% 的常见问题。' },
    ],
    style: {
      accent: C.navy, cardBg: C.card, cardBorder: C.rule, tabBg: '#EAF0F7', activeTabColor: C.navy, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 14, cardRadius: 20, fontSize: 17, titleSize: 22, tabSize: 17,
    },
    shadow: cardShadow,
  });

  const deliveryNote = t({
    id: 'qr-p17-note', name: '交付效率小结', x: 120, y: 808, width: 1680, height: 34,
    text: '小结：交付周期每缩短 10 天，回款平均提前 8 天，Q3 经营现金流因此多 320 万元。',
    style: { fontSize: 16, color: C.muted, valign: 'middle' },
  });

  const { prev, next } = navButtons('qr-p17', 'qr-cash', 'qr-terms', '玩一把：术语翻牌配对', 420);
  const navHint = t({
    id: 'qr-p17-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '点步骤条切换 7–9 月三个里程碑 · 切换右侧三个标签看提效抓手 · 点「验收口径」热点',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p17-footer', 17, '交付效率');

  add(p, kick, num, title, lead, metricsGroup, hsDelivery, milestoneStepper, detailGroup, deliveryTabs, deliveryNote, prev, next, navHint, footer);

  interact(p, 'pageEnter', [act.setVar('qr_milestone_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(metricsGroup, 'riseIn', 200, 560);
  metricValues.forEach((value, i) => enter(value, 'riseIn', 280 + i * 50, 480));
  enter(milestoneStepper, 'riseIn', 300, 560);
  enter(deliveryTabs, 'slideInRight', 340, 620);
  enter(detailGroup, 'riseIn', 380, 560);
  enter(hsDelivery, 'pop', 640);
  enter(deliveryNote, 'fadeIn', 600);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '交付快一天，回款早一天。先看上方四个服务指标：平均工单响应时长从 Q2 的 4.2 小时降到 2.6 小时，降了 38%；平均交付周期从 45 天降到 32 天，降了 29%，Q4 目标 24 天以内；AI 助手渗透率 38%，Q4 目标 55%；一次解决率 86%，比 Q2 提高 7 个百分点。再看中间的里程碑步骤条，请同学们依次点击四个节点：7 月 AI 工单助手 Copilot 发布，自动分类准确率 91%、建议回复采纳率 64%；8 月华南数据中心上线，时延下降 40%，制造行业新签 18 家；9 月 ISO 27001 与等保三级复审通过；9 月签下 680 万元年度最大单。右侧三个标签是提效的三个抓手：AI 助手、交付标准化、服务分级。',
    goal: '能用四个服务指标与三个里程碑说清交付效率的提升，并理解交付提效对回款与现金流的传导。',
    points: [
      '响应时长 4.2h → 2.6h（−38%）；交付周期 45 → 32 天（−29%，Q4 目标 24 天）。',
      'AI 助手渗透率 38%（Q4 目标 55%）；一次解决率 86%（Q2 79%）。',
      '三个里程碑：7 月 Copilot 发布、8 月华南数据中心上线、9 月合规复审 + 680 万年度大单。',
      '三个抓手：AI 助手、交付标准化（模板 12 套 + 清单 48 项）、服务分级。',
    ],
    question: '如果交付周期从 32 天压到 24 天，对回款和现金流会带来什么连锁影响？',
    answer: '交付周期缩短 8 天，验收与开票随之提前，DSO 有望从 62 天降到 50 天左右；按 Q3 营收 6,840 万元估算，约可提前释放 300 万元以上现金，同时提升客户满意度与续约率。',
    operation: '点击里程碑步骤条的四个节点查看 7–9 月详情；切换右侧“AI 助手 / 交付标准化 / 服务分级”三个标签；点击右上角「验收口径」热点；点击「玩一把：术语翻牌配对」进入下一关。',
    transition: '效率指标里有很多专业术语，下一关我们用翻牌配对把它们一次记住。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 玩法④ 术语翻牌配对

function buildTermsPage(): Page {
  const p = page('qr-terms', '玩法④ 术语翻牌配对', { ...LIGHT_BG });

  const kick = kicker('qr-p18-kicker', '玩法④ · 术语翻牌配对');
  const num = pageNum('qr-p18-num', 18);
  const title = pageTitle('qr-p18-title', '玩法④：术语翻牌配对——把 6 个经营术语和定义配上对');
  const lead = pageLead('qr-p18-lead', '左侧 6 个术语，右侧 6 张定义卡。先点左侧术语，再点右侧对应的定义卡；配对成功的术语会变成绿色已配对卡，全部配完触发庆祝。');

  const terms = [
    { n: 1, short: 'NRR', label: 'NRR · 净收入留存率' },
    { n: 2, short: 'GRR', label: 'GRR · 毛留存率' },
    { n: 3, short: 'CAC', label: 'CAC · 获客成本' },
    { n: 4, short: 'LTV/CAC', label: 'LTV / CAC · 回本倍数' },
    { n: 5, short: 'OPM', label: 'OPM · 经营利润率' },
    { n: 6, short: 'DSO', label: 'DSO · 应收账款周转天数' },
  ];
  const defs: Record<number, string> = {
    1: '净收入留存率：期初客户本期贡献 ÷ 期初收入，含增购；Q3 为 106%。',
    2: '毛留存率：期初客户留存收入 ÷ 期初收入，不含增购；Q3 为 92.8%。',
    3: '获客成本：获客相关销售费用 ÷ 新签客户数；Q3 为 15.4 万元。',
    4: '客户终身价值 ÷ 获客成本；Q3 为 3.6 倍，≥ 3 倍视为健康。',
    5: '经营利润率：经营利润 ÷ 营业收入；Q3 为 12.5%，Q4 目标 14%。',
    6: '应收账款周转天数：开票到回款的平均天数；Q3 为 62 天，Q4 ≤ 50 天。',
  };
  // 定义卡打乱后的位置（从左到右、从上到下）：每个位置放哪个术语的定义
  const posOrder = [6, 1, 4, 5, 2, 3];

  const leftPanel = group(
    [
      shape('roundRect', {
        id: 'qr-p18-left-bg', name: '术语面板底板', x: 0, y: 0, width: 760, height: 560, radius: 24,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({ id: 'qr-p18-left-title', name: '术语面板标题', x: 28, y: 16, width: 420, height: 38, text: '左侧术语（点击选中）', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
      t({ id: 'qr-p18-left-sub', name: '术语面板说明', x: 420, y: 20, width: 312, height: 30, text: '共 6 个 · 配对消除', style: { fontSize: 15, color: C.muted, align: 'right', valign: 'middle' } }),
      t({
        id: 'qr-p18-pick', name: '当前选择状态', x: 28, y: 486, width: 704, height: 44, text: '{{ qr_term_pick_name }}',
        background: { type: 'solid', color: C.skyTint }, radius: 14,
        style: { fontSize: 18, fontWeight: 600, color: C.navy, align: 'center', valign: 'middle' },
      }),
    ],
    { id: 'qr-p18-left', name: '术语选择面板', x: 120, y: 262, width: 760, height: 560 },
  );

  const termButtons: ButtonNode[] = [];
  terms.forEach((term, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const status = `已选：${term.label}，请点右侧对应定义卡`;
    const button = btn({
      id: `qr-p18-term-${term.n}`, name: `术语按钮 · ${term.short}`,
      x: 148 + col * 358, y: 348 + row * 126, width: 340, height: 114, label: term.label,
      icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.navy, hoverBackground: '#1D4B6B', textColor: C.onDark, fontSize: 22, fontWeight: 700,
        radius: 18, borderColor: C.navy, borderWidth: 0, paddingX: 14,
      },
    });
    interact(button, 'click', [
      act.audio('qr-audio-click', false),
      act.setVar('qr_term_pick', String(term.n)),
      act.setVar('qr_term_pick_name', status),
    ]);
    popOnClick(button);
    termButtons.push(button);
  });

  // 右侧面板：标题、计数、提示 + 6 张定义卡 / 6 张已配对卡（组内相对坐标）
  const rightChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p18-right-bg', name: '定义面板底板', x: 0, y: 0, width: 880, height: 560, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p18-right-title', name: '定义面板标题', x: 24, y: 16, width: 480, height: 38, text: '右侧定义卡（点击配对）', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
    t({
      id: 'qr-p18-counter', name: '已配对计数', x: 560, y: 18, width: 296, height: 34, text: '已配对 {{qr_term_matched}} / 6 对',
      style: { fontSize: 18, fontWeight: 700, color: C.tealDark, align: 'right', valign: 'middle' },
    }),
    t({
      id: 'qr-p18-right-hint', name: '配对玩法说明', x: 24, y: 464, width: 832, height: 52,
      text: '玩法：先点左侧一个术语，再点右侧对应的定义卡。配对成功术语会变成绿色已配对卡，配错会有提示音，重新选一个术语即可。',
      style: { fontSize: 16, color: C.muted, lineHeight: 1.5, wrap: true },
    }),
  ];
  const defCards: GroupNode[] = [];
  const tileCards: GroupNode[] = [];
  posOrder.forEach((termId, pos) => {
    const col = pos % 2;
    const row = Math.floor(pos / 2);
    // 定义卡使用页面绝对坐标：面板位于 (920, 262)，卡片在面板内从 (24, 84) 起排
    const rx = 944 + col * 420;
    const ry = 346 + row * 126;
    const term = terms[termId - 1];
    const defCard = group(
      [
        shape('roundRect', {
          id: `qr-p18-def-${termId}-bg`, name: `定义卡底板 · ${term.short}`, x: 0, y: 0, width: 404, height: 114, radius: 18,
          fill: { type: 'solid', color: C.card }, stroke: { color: '#C7D6E4', width: 2 },
        }),
        shape('rect', { id: `qr-p18-def-${termId}-bar`, name: `定义卡强调条 · ${term.short}`, x: 0, y: 18, width: 5, height: 78, radius: 2.5, fill: { type: 'solid', color: C.navy } }),
        t({
          id: `qr-p18-def-${termId}-text`, name: `定义卡文本 · ${term.short}`, x: 22, y: 10, width: 364, height: 94, text: defs[termId],
          style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.5, valign: 'middle', wrap: true },
        }),
      ],
      { id: `qr-p18-def-${termId}`, name: `定义卡 · ${term.short}`, x: rx, y: ry, width: 404, height: 114 },
    );
    const tile = group(
      [
        shape('roundRect', {
          id: `qr-p18-tile-${termId}-bg`, name: `已配对卡底板 · ${term.short}`, x: 0, y: 0, width: 404, height: 114, radius: 18,
          fill: { type: 'solid', color: C.tealTint }, stroke: { color: '#9FD5CB', width: 2 },
        }),
        icon({
          id: `qr-p18-tile-${termId}-icon`, name: `已配对图标 · ${term.short}`, x: 22, y: 37, width: 40, height: 40, icon: 'check',
          color: C.teal, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 20,
        }),
        t({
          id: `qr-p18-tile-${termId}-text`, name: `已配对文本 · ${term.short}`, x: 76, y: 0, width: 310, height: 114, text: `${term.label} · 已配对`,
          style: { fontSize: 20, fontWeight: 700, color: C.tealDark, valign: 'middle' },
        }),
      ],
      { id: `qr-p18-tile-${termId}`, name: `已配对卡 · ${term.short}`, x: rx, y: ry, width: 404, height: 114, visible: false },
    );
    defCards.push(defCard);
    tileCards.push(tile);

    interact(defCard, 'click', [
      act.audio('qr-audio-click', false),
      act.branch(when('qr_term_pick', 'eq', String(termId)), [
        act.hide(`qr-p18-def-${termId}`, 'pop'),
        act.show(`qr-p18-tile-${termId}`, 'pop'),
        act.addVar('qr_term_matched', '1'),
        act.setVar('qr_term_pick', ''),
        act.setVar('qr_term_pick_name', '配对成功！继续：先点左侧术语，再点右侧定义卡'),
        act.show('qr-p18-spark', 'none'),
        act.branch(when('qr_term_matched', 'gte', '6'), [
          act.show('qr-p18-win', 'pop'),
          act.show('qr-p18-confetti', 'none'),
          act.audio('qr-audio-success', false),
        ], [
          act.audio('qr-audio-chime', false),
        ]),
      ], [
        act.branch(when('qr_term_pick', 'eq', ''), [
          act.setVar('qr_term_pick_name', '请先点左侧的术语，再点定义卡'),
        ], [
          act.setVar('qr_term_pick_name', '配错了，换一张定义卡试试（已选术语保持不变）'),
          act.audio('qr-audio-alert', false),
        ]),
      ]),
    ]);
    popOnClick(defCard, 340);
  });

  const rightPanel = group(rightChildren, { id: 'qr-p18-right', name: '定义配对面板', x: 920, y: 262, width: 880, height: 560 });

  const sparkEffect = effect({
    id: 'qr-p18-spark', name: '配对成功星光', x: 900, y: 290, width: 920, height: 560,
    kind: 'sparkles', colors: [C.gold, C.teal, C.sky], count: 16, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });
  const confettiEffect = effect({
    id: 'qr-p18-confetti', name: '全部配对彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 60, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const winBanner = group(
    [
      shape('roundRect', {
        id: 'qr-p18-win-bg', name: '配对通关横幅底板', x: 0, y: 0, width: 1680, height: 62, radius: 31,
        fill: { type: 'linear', color: C.gold, color2: C.goldStrong, angle: 0, opacity: 1 }, shadow: cardShadow,
      }),
      icon({ id: 'qr-p18-win-icon', name: '配对通关图标', x: 30, y: 11, width: 40, height: 40, icon: 'trophy', color: C.navyDeep, strokeWidth: 2.1 }),
      t({
        id: 'qr-p18-win-text', name: '配对通关文本', x: 86, y: 0, width: 1560, height: 62,
        text: '全部配对成功！六个经营术语全部拿下 —— 下一章：Q4 冲刺，把目标拆到月、到战役、到人',
        style: { fontSize: 22, fontWeight: 700, color: C.navyDeep, valign: 'middle' },
      }),
    ],
    { id: 'qr-p18-win', name: '配对通关横幅', x: 120, y: 830, width: 1680, height: 62, visible: false },
  );

  const resetBtn = ghostButton({
    id: 'qr-p18-reset', name: '重新配对按钮', label: '重新配对', x: 1548, y: 940, width: 200, height: 56,
    icon: 'refresh', iconPosition: 'left', fontSize: 18,
  });
  const resetTerms = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_term_matched', '0'),
    act.setVar('qr_term_pick', ''),
    act.setVar('qr_term_pick_name', '先点左侧术语，再点右侧定义卡'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetTerms());
  popOnClick(resetBtn);

  const { prev, next } = navButtons('qr-p18', 'qr-delivery', 'qr-ch4', '进入第 04 章：Q4 冲刺', 430);
  const navHint = t({
    id: 'qr-p18-nav-hint', name: '操作提示', x: 724, y: 950, width: 806, height: 34,
    text: '先点左侧术语，再点右侧定义卡 · 配错不扣分，按 R 可重新配对',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p18-footer', 18, '玩法④ 术语翻牌配对');

  add(
    p, kick, num, title, lead, leftPanel, ...termButtons, rightPanel, ...defCards, ...tileCards,
    sparkEffect, confettiEffect, winBanner, resetBtn, prev, next, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_term_matched', '0'),
    act.setVar('qr_term_pick', ''),
    act.setVar('qr_term_pick_name', '先点左侧术语，再点右侧定义卡'),
    ...termButtons.map((button) => act.show(button.id, 'none')),
    ...defCards.map((card) => act.show(card.id, 'none')),
    ...tileCards.map((tile) => act.hide(tile.id, 'none')),
    act.hide('qr-p18-win', 'none'),
    act.hide('qr-p18-spark', 'none'),
    act.hide('qr-p18-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetTerms(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(leftPanel, 'slideInLeft', 200, 620);
  enter(rightPanel, 'slideInRight', 260, 620);
  enter(resetBtn, 'riseIn', 480);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '经营分析里全是术语，我们用一个配对游戏把它们记住。看左侧六个术语：NRR 净收入留存率、GRR 毛留存率、CAC 获客成本、LTV/CAC 回本倍数、OPM 经营利润率、DSO 应收账款周转天数。右侧六张定义卡是打乱顺序的。玩法：先点左侧一个术语，比如 NRR，再在右侧找它的定义——“期初客户本期贡献 ÷ 期初收入，含增购；Q3 为 106%”，配对成功该卡会变成绿色已配对卡，右上角的计数会加 1。请几位同学轮流上台配对，配错了会有提示音，重新选一个术语再试即可。全部 6 对配完，下方会弹出通关横幅。可以顺手问一句：NRR 和 GRR 差在哪？差在增购。',
    goal: '通过配对游戏准确记住 NRR、GRR、CAC、LTV/CAC、OPM、DSO 六个术语的定义与 Q3 数值。',
    points: [
      'NRR 净收入留存率（含增购）106%；GRR 毛留存率（不含增购）92.8%。',
      'CAC 获客成本 15.4 万元；LTV/CAC 3.6 倍（≥ 3 倍健康）。',
      'OPM 经营利润率 12.5%（Q4 目标 14%）；DSO 62 天（Q4 目标 ≤ 50 天）。',
      '配对完成 6 对后触发通关横幅与彩带。',
    ],
    question: 'NRR 和 GRR 的定义只差两个字（“含增购”与“不含增购”），为什么这个差别很重要？',
    answer: 'GRR 衡量老客户“守得住多少”，NRR 衡量老客户“还长出了多少”。GRR 92.8% 说明流失仍在，NRR 106% 说明增购补回了流失并多出 6 个点；两个一起看才知道留存是靠守还是靠长。',
    operation: '先点击左侧术语按钮选中术语（底部状态条显示已选内容），再点击右侧对应定义卡；配对成功定义卡变为绿色已配对卡并计数 +1；配错有提示音并把定义卡“弹一下”；全部 6 对配完后弹出通关横幅；点「重新配对」或按 R 重来；按 F 全屏。',
    transition: '术语都记牢了，进入第 04 章，看 Q4 的 7,600 万目标怎么拆到月、到战役、到人。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 Q4 目标拆解

function buildQ4PlanPage(): Page {
  const p = page('qr-q4-plan', 'Q4 目标拆解：从 7,600 万到 13 周', { ...LIGHT_BG });

  const kick = kicker('qr-p20-kicker', 'Q4 冲刺 · 目标拆解');
  const num = pageNum('qr-p20-num', 20);
  const title = pageTitle('qr-p20-title', 'Q4 目标拆解：从 7,600 万到 13 周');
  const lead = pageLead('qr-p20-lead', '目标只有拆到月、拆到战役、拆到指标，才可执行。左侧是月度拆分表与校验代码，右侧是四步拆解法、月度节奏与三条底线。');

  const planTable = table({
    id: 'qr-p20-table', name: 'Q4 月度目标拆分表', x: 120, y: 262, width: 860, height: 250,
    columns: ['阶段', '营收目标（万元）', '新签客户', '累计达成'],
    rows: [
      ['10 月', '2,400', '36 家', '31.6%'],
      ['11 月', '2,550', '40 家', '65.1%'],
      ['12 月', '2,650', '44 家', '100%'],
      ['Q4 合计', '7,600', '120 家', '—'],
    ],
    columnWeights: [1, 1.4, 1, 1.1],
    style: {
      headerBg: C.navy, headerColor: '#FFFFFF', rowBg: '#FFFFFF', altRowBg: '#F5F8FB', borderColor: C.ruleSoft,
      borderWidth: 1, textColor: C.body, fontSize: 18, headerFontSize: 18, paddingX: 16, rowHeight: 44, headerHeight: 46,
      radius: 16, align: 'center',
    },
  });

  const planCode = codeBlock({
    id: 'qr-p20-code', name: 'Q4 目标校验代码块', x: 120, y: 528, width: 860, height: 262,
    language: 'python', filename: 'q4_target_plan.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [4, 7],
    code: [
      'quarters = [6120, 6840]                     # Q2、Q3 实际营收',
      'q4_target = 7600                            # Q4 目标',
      'months = {"10月": 2400, "11月": 2550, "12月": 2650}',
      'assert sum(months.values()) == q4_target    # 月度之和 = 7,600',
      'new_logos = [36, 40, 44]                    # 每月新签客户',
      'full_year = 5440 + 6120 + 6840 + q4_target',
      'assert full_year == 26000                   # 全年 2.6 亿元',
      'growth = q4_target / 6080 - 1               # 同比 +25.0%',
    ].join('\n'),
    style: {
      background: C.navy, headerBg: '#173B57', headerColor: '#BFD8EA', textColor: '#E8F1F8',
      lineNumberColor: '#6F8FA8', accent: C.gold, fontSize: 15, lineHeight: 1.52, radius: 18, padding: 16,
    },
    shadow: cardShadow,
  });
  interact(planCode, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);

  const planStepper = stepper({
    id: 'qr-p20-stepper', name: '目标拆解四步步骤条', x: 1020, y: 262, width: 760, height: 236,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'qr_q4_step',
    steps: [
      { id: 'qr-p20-step-1', title: '定目标', desc: '全年 2.6 亿元', icon: 'target' },
      { id: 'qr-p20-step-2', title: '拆到月', desc: '2,400→2,650 万', icon: 'calendar' },
      { id: 'qr-p20-step-3', title: '落到战役', desc: '三大战役 + 区域', icon: 'flag' },
      { id: 'qr-p20-step-4', title: '配上指标', desc: '3 项结果 + 3 项过程', icon: 'chartLine' },
    ],
    style: {
      accent: C.navy, doneColor: C.teal, lineColor: '#C7D6E4', titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 17, descSize: 13, radius: 16,
    },
    shadow: cardShadow,
  });

  const detailText = "{{ qr_q4_step == 0 ? '第 1 步 · 定目标：全年营收 2.6 亿元 = Q1 5,440 + Q2 6,120 + Q3 6,840 + Q4 7,600；Q4 7,600 万元同比 +25.0%、环比 +11.1%。' : qr_q4_step == 1 ? '第 2 步 · 拆到月：10 月 2,400 万（新签 36 家）→ 11 月 2,550 万（40 家）→ 12 月 2,650 万（44 家），累计达成 31.6% → 65.1% → 100%。' : qr_q4_step == 2 ? '第 3 步 · 落到战役：鲲鹏计划打大客户与增购、燎原计划打华南与渠道、提效计划打 AI 与交付；每个战役配区域配额与周检查节拍。' : '第 4 步 · 配上指标：结果指标看营收达成率与 NRR 110%；过程指标看每周新增商机 32 个、每周签约 10 家、回款率 95%。' }}";
  const detailGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p20-detail-bg', name: '拆解步骤详情底板', x: 0, y: 0, width: 760, height: 142, radius: 20,
        fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      shape('rect', { id: 'qr-p20-detail-bar', name: '拆解步骤详情强调条', x: 20, y: 28, width: 5, height: 86, radius: 2.5, fill: { type: 'solid', color: C.gold } }),
      t({
        id: 'qr-p20-detail-text', name: '拆解步骤详情动态文本', x: 42, y: 12, width: 698, height: 118, text: detailText,
        style: { fontSize: 18, fontWeight: 500, color: C.ink, lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'qr-p20-detail', name: '拆解步骤详情卡', x: 1020, y: 516, width: 760, height: 142 },
  );

  const goalRows = [
    { label: '全年营收进度（18,400 / 26,000 万元）', value: 70.8, text: '70.8%', color: C.navy, color2: C.navyLight },
    { label: '续约率底线 ≥ 92%（Q3 实际 92%）', value: 92, text: '92%', color: C.teal, color2: '#6BC4B8' },
    { label: '回款率底线 ≥ 95%（Q3 实际 91%）', value: 95, text: '95%', color: C.gold, color2: C.goldStrong },
  ];
  const goalChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p20-goals-bg', name: '底线与进度底板', x: 0, y: 0, width: 760, height: 240, radius: 20,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p20-goals-title', name: '底线与进度标题', x: 24, y: 12, width: 560, height: 34, text: '三条底线与当前进度（每周五复查）', style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle' } }),
  ];
  const goalBars: ReturnType<typeof progress>[] = [];
  goalRows.forEach((row, i) => {
    const y = 52 + i * 58;
    const bar = progress({
      id: `qr-p20-goal-bar-${i + 1}`, name: `底线进度条 ${i + 1}`, x: 24, y: y + 30, width: 712, height: 16, value: row.value,
      trackColor: C.track, fillColor: row.color, fillColor2: row.color2, radius: 8, showLabel: false,
    });
    goalBars.push(bar);
    goalChildren.push(
      t({ id: `qr-p20-goal-label-${i + 1}`, name: `底线名称 ${i + 1}`, x: 24, y, width: 560, height: 26, text: row.label, style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: `qr-p20-goal-value-${i + 1}`, name: `底线数值 ${i + 1}`, x: 590, y: y - 3, width: 146, height: 30, text: row.text, style: { fontFamily: SERIF_FONT, fontSize: 20, fontWeight: 800, color: C.ink, align: 'right', valign: 'middle' } }),
      bar,
    );
  });
  goalChildren.push(
    hotspot({
      id: 'qr-p20-hs', name: '热点 · 拆分口径', x: 700, y: 10, width: 40, height: 40,
      label: '口径', labelColor: C.navy, labelPosition: 'left', color: C.navy, pulse: true, tipWidth: 330,
      tip: '月度目标按“在手商机 + 续约 + 增购”三项预测汇总：10 月 2,400 万、11 月 2,550 万、12 月 2,650 万；新签目标 36 / 40 / 44 家，合计 120 家。',
    }),
  );
  const goalsGroup = group(goalChildren, { id: 'qr-p20-goals', name: '三条底线与进度卡', x: 1020, y: 674, width: 760, height: 240 });

  const { prev, next } = navButtons('qr-p20', 'qr-ch4', 'qr-quiz-sprint', '玩一把：限时快问快答', 420);
  const navHint = t({
    id: 'qr-p20-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '点步骤条看四步拆解 · 右上角热点看拆分口径 · 左侧看月度表与 Python 校验代码',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p20-footer', 20, 'Q4 目标拆解');

  add(p, kick, num, title, lead, planTable, planCode, planStepper, detailGroup, goalsGroup, prev, next, navHint, footer);

  interact(p, 'pageEnter', [act.setVar('qr_q4_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(planTable, 'riseIn', 200, 560);
  enter(planCode, 'riseIn', 280, 560);
  enter(planStepper, 'slideInRight', 240, 620);
  enter(detailGroup, 'riseIn', 340, 560);
  enter(goalsGroup, 'riseIn', 440, 560);
  goalBars.forEach((bar, i) => animate(bar, 'barFill', { startMode: 'delay', delay: 560 + i * 80, duration: 800 }));
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'riseIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '目标定了 7,600 万，怎么落到 13 周？看右侧四步拆解法，请同学们依次点击步骤条上的四步：第一步定目标——全年 2.6 亿元，Q4 7,600 万元同比 +25.0%、环比 +11.1%；第二步拆到月——10 月 2,400 万、11 月 2,550 万、12 月 2,650 万，新签 36、40、44 家共 120 家，累计达成 31.6%、65.1%、100%；第三步落到战役——鲲鹏、燎原、提效三大战役加区域配额；第四步配上指标——3 项结果指标加 3 项过程指标。左侧表格是月度拆分，左下 Python 代码用两个 assert 做校验：月度之和必须等于 7,600，全年必须等于 26,000。右下三条底线：全年进度 70.8%、续约率 ≥ 92%、回款率 ≥ 95%，每周五复查。',
    goal: '掌握“定目标 → 拆到月 → 落到战役 → 配上指标”的四步拆解法，并能用代码校验目标一致性。',
    points: [
      '全年 2.6 亿元 = 5,440 + 6,120 + 6,840 + 7,600；Q4 同比 +25.0%、环比 +11.1%。',
      '月度：10 月 2,400 万（36 家）、11 月 2,550 万（40 家）、12 月 2,650 万（44 家），合计新签 120 家。',
      '四步拆解：定目标 → 拆到月 → 落到战役 → 配上指标（结果 3 项 + 过程 3 项）。',
      '三条底线：全年进度 70.8%、续约率 ≥ 92%、回款率 ≥ 95%。',
    ],
    question: '如果 11 月只完成了 2,200 万（比目标少 350 万），12 月需要做多少才能保住 7,600 万？',
    answer: '12 月需要 7,600 − 2,400 − 2,200 = 3,000 万元，比原计划 2,650 万多 350 万，环比 11 月实际需增长 36%；这时要提前在 11 月中启动大单与增购预备队，而不是等到 12 月。',
    operation: '点击四步步骤条查看每一步的详细说明；双击左下代码块播放揭晓音；点击右下“三条底线”卡片右上角「口径」热点看拆分依据；点击「玩一把：限时快问快答」进入下一关。',
    transition: '目标拆完了，来一场 60 秒限时快问快答，检验你对数字的熟练度。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 玩法⑤ 限时快问快答

function buildQuizSprintPage(): Page {
  const p = page('qr-quiz-sprint', '玩法⑤ 限时快问快答', { ...LIGHT_BG });

  const kick = kicker('qr-p21-kicker', '玩法⑤ · 限时快问快答');
  const num = pageNum('qr-p21-num', 21);
  const title = pageTitle('qr-p21-title', '玩法⑤：60 秒限时快问快答——Q4 冲刺算术');
  const lead = pageLead('qr-p21-lead', '限时 60 秒独立完成两道题：一道选择题 + 一道两空填空。点「开始计时」再作答；提交后按答对数量给出不同评价。');

  const sprintQuiz = quiz({
    id: 'qr-sprint-quiz', name: '快问快答选择题', x: 120, y: 262, width: 820, height: 560,
    prefix: '快问快答 · 第 1 题',
    question: 'Q3 营收 6,840 万元，若 Q4 目标为 7,600 万元，环比增速约为多少？',
    options: [
      { id: 'qr-p21-opt-a', text: '8.6%', correct: false },
      { id: 'qr-p21-opt-b', text: '10.0%', correct: false },
      { id: 'qr-p21-opt-c', text: '11.1%', correct: true },
      { id: 'qr-p21-opt-d', text: '12.5%', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'qr_sprint_quiz',
    explanation: '（7,600 − 6,840）÷ 6,840 = 760 ÷ 6,840 ≈ 11.1%；同比 +25.0% 是与去年 Q4 的 6,080 万元相比。',
    correctText: '正确！环比约 +11.1%。', wrongText: '再算一次：（7,600 − 6,840）÷ 6,840。',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, optionBg: '#F3F7FB',
      optionHoverBg: '#E7EFF7', accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 19, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  const sprintBlank = fillBlank({
    id: 'qr-sprint-blank', name: '快问快答填空题', x: 980, y: 262, width: 820, height: 340,
    prefix: '快问快答 · 第 2 题', question: '补全 Q4 月度目标：12 月 ___ 万元；Q4 新签 ___ 家。',
    blanks: [
      { id: 'qr-p21-blank-1', label: '12 月营收目标（万元）', placeholder: '如 2600', answers: ['2650'], width: 130 },
      { id: 'qr-p21-blank-2', label: 'Q4 新签客户（家）', placeholder: '如 110', answers: ['120'], width: 130 },
    ],
    explanation: '10 月 2,400 + 11 月 2,550 = 4,950 万元，7,600 − 4,950 = 2,650 万元；新签 36 + 40 + 44 = 120 家。',
    correctText: '两空全对！月度拆分闭环。', wrongText: '还差一点：先算 7,600 − 2,400 − 2,550。',
    variableName: 'qr_sprint_blank',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, inputBg: C.paper,
      inputBorder: '#C5D5E5', focusColor: C.navy, accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 17, questionSize: 22, radius: 20,
    },
  });

  const sprintTimer = timer({
    id: 'qr-p21-timer', name: '60 秒倒计时', x: 980, y: 622, width: 360, height: 190,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！继续作答',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.gold, fontSize: 44, radius: 20 },
  });

  const tipGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p21-tip-bg', name: '答题提示底板', x: 0, y: 0, width: 440, height: 190, radius: 20,
        fill: { type: 'solid', color: C.skyTint }, stroke: { color: '#C9DDEE', width: 1.5 },
      }),
      icon({ id: 'qr-p21-tip-icon', name: '答题提示图标', x: 20, y: 18, width: 40, height: 40, icon: 'info', color: C.navy, strokeWidth: 2 }),
      t({ id: 'qr-p21-tip-title', name: '答题提示标题', x: 72, y: 18, width: 340, height: 40, text: '答题提示', style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle' } }),
      t({
        id: 'qr-p21-tip-text', name: '答题提示正文', x: 24, y: 62, width: 396, height: 112,
        text: '① 先做会做的，选择题提交后即时看到对错\n② 填空题直接输入数字，无需写单位\n③ 60 秒用完后仍可继续作答，计时不影响判分',
        style: { fontSize: 16, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'qr-p21-tip', name: '限时答题提示卡', x: 1360, y: 622, width: 440, height: 190 },
  );

  // 三张结果评价横幅（覆盖计时器与提示卡，提交后按答对情况显示）
  const makeResultBanner = (id: string, iconName: string, accent: string, bg: string, stroke: string, titleText: string, bodyText: string): GroupNode =>
    group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '评价横幅底板', x: 0, y: 0, width: 820, height: 190, radius: 20, fill: { type: 'solid', color: bg }, stroke: { color: stroke, width: 2 } }),
        icon({ id: `${id}-icon`, name: '评价横幅图标', x: 30, y: 30, width: 48, height: 48, icon: iconName, color: accent, strokeWidth: 2.2 }),
        t({ id: `${id}-title`, name: '评价横幅标题', x: 94, y: 34, width: 700, height: 46, text: titleText, style: { fontSize: 27, fontWeight: 800, color: accent, valign: 'middle' } }),
        t({ id: `${id}-body`, name: '评价横幅正文', x: 94, y: 88, width: 700, height: 70, text: bodyText, style: { fontSize: 16, color: C.body, lineHeight: 1.55, wrap: true } }),
      ],
      { id, name: '答题评价横幅', x: 980, y: 622, width: 820, height: 190, visible: false },
    );
  const winBanner = makeResultBanner('qr-p21-win', 'trophy', C.tealDark, C.tealTint, '#9FD5CB', '两题全对，Q4 冲刺算术过关！', '7,600 − 6,840 = 760，环比 +11.1%；12 月 2,650 万元、新签 120 家。');
  const midBanner = makeResultBanner('qr-p21-mid', 'lightbulb', C.goldDark, C.goldTint, C.goldTintLine, '答对 1 题，还差 1 题！', '对照解析再检查：环比约 +11.1%；12 月目标 2,650 万元、新签 120 家。点「重来一次」再挑战。');
  const lowBanner = makeResultBanner('qr-p21-low', 'refresh', C.coralInk, C.coralTint, '#EBC0B5', '两题都错，先看解析再重来', '（7,600 − 6,840）÷ 6,840 ≈ 11.1%；12 月 = 7,600 − 2,400 − 2,550 = 2,650 万；新签 36 + 40 + 44 = 120 家。');

  const confetti = effect({
    id: 'qr-p21-confetti', name: '快问快答通关彩带', x: 900, y: 280, width: 920, height: 560,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const checkBtn = navyButton({
    id: 'qr-p21-check', name: '提交并查看评价按钮', label: '提交并查看评价', x: 980, y: 834, width: 400, height: 58,
    icon: 'check', iconPosition: 'left', fontSize: 20,
  });
  interact(checkBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.hide('qr-p21-win', 'none'),
    act.hide('qr-p21-mid', 'none'),
    act.hide('qr-p21-low', 'none'),
    act.hide('qr-p21-confetti', 'none'),
    act.branch(when('qr_sprint_quiz', 'eq', 'correct'), [
      act.branch(when('qr_sprint_blank', 'eq', '1'), [
        act.show('qr-p21-win', 'pop'),
        act.show('qr-p21-confetti', 'none'),
        act.audio('qr-audio-success', false),
      ], [
        act.show('qr-p21-mid', 'pop'),
        act.audio('qr-audio-chime', false),
      ]),
    ], [
      act.branch(when('qr_sprint_blank', 'eq', '1'), [
        act.show('qr-p21-mid', 'pop'),
        act.audio('qr-audio-chime', false),
      ], [
        act.show('qr-p21-low', 'pop'),
        act.audio('qr-audio-alert', false),
      ]),
    ]),
  ]);
  popOnClick(checkBtn);

  const resetBtn = ghostButton({
    id: 'qr-p21-reset', name: '重来一次按钮', label: '重来一次', x: 1400, y: 834, width: 200, height: 58,
    icon: 'refresh', iconPosition: 'left', fontSize: 19,
  });
  const resetSprint = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_sprint_quiz', ''),
    act.setVar('qr_sprint_blank', ''),
    act.hide('qr-p21-win', 'none'),
    act.hide('qr-p21-mid', 'none'),
    act.hide('qr-p21-low', 'none'),
    act.hide('qr-p21-confetti', 'none'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetSprint());
  popOnClick(resetBtn);

  const { prev, next } = navButtons('qr-p21', 'qr-q4-plan', 'qr-campaigns', '下一站：Q4 三大战役', 400);
  const navHint = t({
    id: 'qr-p21-nav-hint', name: '操作提示', x: 724, y: 950, width: 960, height: 34,
    text: '点计时器上的「开始」限时 60 秒 · 做完两题点「提交并查看评价」 · 点「重来一次」或按 R 重做',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p21-footer', 21, '玩法⑤ 限时快问快答');

  add(
    p, kick, num, title, lead, sprintQuiz, sprintBlank, sprintTimer, tipGroup, winBanner, midBanner, lowBanner,
    confetti, checkBtn, resetBtn, prev, next, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_sprint_quiz', ''),
    act.setVar('qr_sprint_blank', ''),
    act.hide('qr-p21-win', 'none'),
    act.hide('qr-p21-mid', 'none'),
    act.hide('qr-p21-low', 'none'),
    act.hide('qr-p21-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetSprint(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(sprintQuiz, 'slideInLeft', 200, 620);
  enter(sprintBlank, 'slideInRight', 260, 620);
  enter(sprintTimer, 'riseIn', 360, 560);
  enter(tipGroup, 'riseIn', 420, 560);
  enter(checkBtn, 'riseIn', 480);
  enter(resetBtn, 'riseIn', 520);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是 60 秒限时快问快答。请同学们先点计时器上的「开始」，然后独立完成左右两道题。第 1 题：Q3 营收 6,840 万，Q4 目标 7,600 万，环比增速约是多少？——（7,600 − 6,840）÷ 6,840 ≈ 11.1%，注意别和同比 +25.0% 混淆。第 2 题：12 月目标 = 7,600 − 2,400 − 2,550 = 2,650 万元；Q4 新签 = 36 + 40 + 44 = 120 家。做完之后点「提交并查看评价」：两题全对会出现绿色通关横幅与彩带；对 1 题是黄色提示；两题都错是红色提醒，点「重来一次」重新挑战。60 秒只是节奏提醒，时间到也可以继续作答。',
    goal: '在限时压力下熟练完成 Q4 关键数字的环比增速与月度拆分计算。',
    points: [
      '环比增速 =（7,600 − 6,840）÷ 6,840 ≈ 11.1%；同比 +25.0%（对去年 Q4 的 6,080 万）。',
      '12 月目标 = 7,600 − 2,400 − 2,550 = 2,650 万元；Q4 新签 = 36 + 40 + 44 = 120 家。',
      '提交后按答对数量给出三档评价：全对（绿）/ 对 1 题（黄）/ 全错（红）。',
      '「重来一次」或按 R 可清空作答与评价重新挑战。',
    ],
    question: '为什么 11 月目标 2,550 万只比 10 月的 2,400 万多 6.25%，而 12 月 2,650 万只多 3.9%？这样安排合理吗？',
    answer: '合理：11 月有双十一与行业展会节点、12 月受企业年底预算关账影响回款与验收周期更长；把更大的压力放在 10 月开局，同时 12 月靠大单与续约收口，节奏更稳。',
    operation: '点击倒计时组件上的「开始」按钮启动 60 秒；完成左侧选择题与右侧填空题（选择题即时反馈）；点击「提交并查看评价」看结果横幅；点击「重来一次」或按 R 重置；按 F 全屏。',
    transition: '算得又快又准，下一站看这些目标落到哪三场战役上——Q4 三大战役。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 Q4 三大战役

function buildCampaignsPage(): Page {
  const p = page('qr-campaigns', 'Q4 三大战役', { ...LIGHT_BG });

  const kick = kicker('qr-p22-kicker', 'Q4 冲刺 · 三大战役');
  const num = pageNum('qr-p22-num', 22);
  const title = pageTitle('qr-p22-title', 'Q4 三大战役：鲲鹏、燎原、提效，各有各的打法');
  const lead = pageLead('qr-p22-lead', '把 7,600 万拆到三场战役：鲲鹏计划打大客户，燎原计划打华南与渠道，提效计划打 AI 与交付。切换标签看打法，再对照下方三行目标表。');

  const campaignTabs = tabs({
    id: 'qr-p22-tabs', name: '三大战役标签页', x: 120, y: 262, width: 1680, height: 336,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'qr-p22-tab-1', label: '鲲鹏计划', icon: 'target', title: '鲲鹏计划 · 大客户与增购：目标 3,200 万元',
        body: '聚焦 Top 50 客户与 300 万元以上大单：10 月完成 Top 30 续约盘点，11 月落地 2 场高管闭门会，12 月冲刺 2 单 300 万元级大单；责任人：大客户部 陈屿；每周二 30 分钟复盘。',
      },
      {
        id: 'qr-p22-tab-2', label: '燎原计划', icon: 'globe', title: '燎原计划 · 华南与渠道：目标 2,600 万元',
        body: '华南制造行业方案包 + 伙伴转介绍：新增 12 家区域伙伴，伙伴推荐线索占比从 20% 提到 30%；11 月广州、深圳 2 场行业沙龙；责任人：华南区 林知夏；每周三 45 分钟复盘。',
      },
      {
        id: 'qr-p22-tab-3', label: '提效计划', icon: 'sparkles', title: '提效计划 · AI 与交付：目标省出 800 万元',
        body: 'AI 助手渗透率 38% → 55%，交付周期 32 天 → 24 天，一次解决率 86% → 90%；每缩短 1 天交付，约提前释放 40 万元现金；责任人：交付中心 周明；每周四 45 分钟复盘。',
      },
    ],
    style: {
      accent: C.navy, cardBg: C.card, cardBorder: C.rule, tabBg: '#EAF0F7', activeTabColor: C.navy, tabColor: C.muted,
      titleColor: C.ink, bodyColor: C.body, tabRadius: 14, cardRadius: 20, fontSize: 18, titleSize: 24, tabSize: 18,
    },
    shadow: cardShadow,
  });
  const hsCampaign = hotspot({
    id: 'qr-p22-hs', name: '热点 · 战役口径', x: 1726, y: 326, width: 42, height: 42,
    label: '战役口径', labelColor: C.goldInk, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
    tip: '战役覆盖收入按主责归集、已去重：鲲鹏 3,200 万 + 燎原 2,600 万 + 提效间接贡献约 1,800 万 = 7,600 万元；跨战役交叉部分记入主责战役。',
  });

  const campaignTable = table({
    id: 'qr-p22-table', name: '三大战役目标表', x: 120, y: 614, width: 1680, height: 214,
    columns: ['战役', '主责任', 'Q3 现状', 'Q4 目标', '周检查节拍'],
    rows: [
      ['鲲鹏计划 · 大客户', '大客户部 陈屿', 'Top 10 占比 28% · NRR 106%', '3,200 万元 · Top 10 占比 ≤ 25%', '每周二 30 分钟'],
      ['燎原计划 · 华南与渠道', '华南区 林知夏', '华南环比 +14.7% · 伙伴线索 20%', '2,600 万元 · 伙伴线索占比 30%', '每周三 45 分钟'],
      ['提效计划 · AI 与交付', '交付中心 周明', 'AI 渗透 38% · 交付 32 天', '渗透 55% · 交付 ≤ 24 天 · 省 800 万', '每周四 45 分钟'],
    ],
    columnWeights: [1.35, 1.1, 1.5, 1.62, 1.05],
    style: {
      headerBg: C.navy, headerColor: '#FFFFFF', rowBg: '#FFFFFF', altRowBg: '#F5F8FB', borderColor: C.ruleSoft,
      borderWidth: 1, textColor: C.body, fontSize: 17, headerFontSize: 17, paddingX: 14, rowHeight: 50, headerHeight: 44,
      radius: 16, align: 'center',
    },
  });

  const rhythmStrip = t({
    id: 'qr-p22-strip', name: '一周节拍条', x: 120, y: 842, width: 1680, height: 48,
    text: '一周节拍：周一 15 分钟经营例会看 5 个指标 · 周二 / 三 / 四 战役复盘 · 周五 17:00 前提交周报 · 12 月 20 日年度复盘会',
    background: { type: 'solid', color: C.skyTint }, radius: 16,
    style: { fontSize: 17, fontWeight: 600, color: C.navy, align: 'center', valign: 'middle' },
  });

  const { prev, next } = navButtons('qr-p22', 'qr-quiz-sprint', 'qr-budget-vote', '玩一把：预算分配投票', 430);
  const navHint = t({
    id: 'qr-p22-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '切换三个战役标签看打法与责任人 · 对照下方目标表 · 点「战役口径」热点看归集方式',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p22-footer', 22, 'Q4 三大战役');

  add(p, kick, num, title, lead, campaignTabs, hsCampaign, campaignTable, rhythmStrip, prev, next, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(campaignTabs, 'riseIn', 200, 600);
  enter(campaignTable, 'riseIn', 320, 560);
  enter(rhythmStrip, 'riseIn', 440, 520);
  enter(hsCampaign, 'pop', 560);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '7,600 万不是一句口号，要落到三场战役上。第一场，鲲鹏计划，打大客户与增购，覆盖 3,200 万元：10 月盘点 Top 30 续约，11 月两场高管闭门会，12 月冲刺两单 300 万元级大单，责任人陈屿，每周二复盘。第二场，燎原计划，打华南与渠道，覆盖 2,600 万元：新增 12 家区域伙伴，伙伴线索占比从 20% 提到 30%，11 月广州、深圳两场沙龙，责任人林知夏，每周三复盘。第三场，提效计划，打 AI 与交付：AI 渗透率从 38% 提到 55%，交付周期从 32 天压到 24 天，间接贡献约 1,800 万元，责任人周明，每周四复盘。三场加起来 3,200 + 2,600 + 1,800 = 7,600 万。最后看下方的一周节拍：周一经营例会，周二到周四战役复盘，周五交周报，12 月 20 日年度复盘会。',
    goal: '知道三场战役各自的目标、责任人、打法与复盘节拍，理解目标如何落到组织与节奏上。',
    points: [
      '鲲鹏计划：大客户与增购 3,200 万元，责任人陈屿，每周二复盘，Top 10 占比降到 ≤ 25%。',
      '燎原计划：华南与渠道 2,600 万元，责任人林知夏，每周三复盘，伙伴线索占比提到 30%。',
      '提效计划：AI 与交付，间接贡献约 1,800 万元，责任人周明，每周四复盘，交付 ≤ 24 天。',
      '一周节拍：周一经营例会看 5 个指标、周五交周报、12 月 20 日年度复盘会。',
    ],
    question: '三场战役里，哪一场最不该被砍预算？为什么？',
    answer: '鲲鹏与提效都不可砍：鲲鹏覆盖 Top 50 客户续约与增购，直接决定 NRR 110%；提效决定交付周期与回款速度。若必须取舍，应优先压缩低效的销售市场投放，把资源集中到可归因的战役上。',
    operation: '依次点击“鲲鹏计划 / 燎原计划 / 提效计划”三个标签查看打法与责任人；点击标签卡右上角「战役口径」热点看归集方式；对照下方目标表与一周节拍条；点击「玩一把：预算分配投票」进入下一关。',
    transition: '三场战役要花钱——1,500 万增量预算怎么分？下一关，用投票决定。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 玩法⑥ 预算分配投票

function buildBudgetVotePage(): Page {
  const p = page('qr-budget-vote', '玩法⑥ 预算分配投票', { ...LIGHT_BG });

  const kick = kicker('qr-p23-kicker', '玩法⑥ · 预算分配投票');
  const num = pageNum('qr-p23-num', 23);
  const title = pageTitle('qr-p23-title', '玩法⑥：预算分配投票——1,500 万增量预算怎么分？');
  const lead = pageLead('qr-p23-lead', 'Q4 增量预算 1,500 万元。先投票选一个你认同的分配原则，再点「+1 票」给四个方向拉票，最后点「宣布经营会结论」看经营会怎么定。');

  const voteQuiz = quiz({
    id: 'qr-vote-quiz', name: '预算分配原则投票', x: 120, y: 262, width: 760, height: 540,
    prefix: '现场投票 · 不计分',
    question: 'Q4 增量预算 1,500 万元，最该坚持的分配原则是？',
    options: [
      { id: 'qr-p23-opt-a', text: '按产出优先级：研发 40%、销售 30%、客户成功 18%、人才 12%', correct: true },
      { id: 'qr-p23-opt-b', text: '四个方向平均分配，各 25%', correct: false },
      { id: 'qr-p23-opt-c', text: '全部投销售与市场，先把新签拉起来', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'qr_vote_pick',
    explanation: '经营会结论：按产出优先级分配——研发 600 万（40%，保 AI 与数据平台）、销售与市场 450 万（30%，只投可归因渠道）、客户成功 270 万（18%，保续约与增购）、组织与人才 180 万（12%，关键岗位到岗率 95%）。',
    correctText: '你的选择与经营会一致：按产出优先级分配。', wrongText: '再想想各方向的产出弹性与缺口，重新投一次。',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, optionBg: '#F3F7FB',
      optionHoverBg: '#E7EFF7', accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 18, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const voteRows = [
    { key: 'rd', name: '研发 · AI 与数据平台', sub: '600 万元 · 建议占比 40%', value: 40, color: C.navy, color2: C.navyLight, varName: 'qr_vote_rd' },
    { key: 'gtm', name: '销售与市场 · 可归因渠道', sub: '450 万元 · 建议占比 30%', value: 30, color: C.gold, color2: C.goldStrong, varName: 'qr_vote_gtm' },
    { key: 'cs', name: '客户成功 · 续约与增购', sub: '270 万元 · 建议占比 18%', value: 18, color: C.teal, color2: '#6BC4B8', varName: 'qr_vote_cs' },
    { key: 'hr', name: '组织与人才 · 关键岗位', sub: '180 万元 · 建议占比 12%', value: 12, color: C.sky, color2: '#7DB8DC', varName: 'qr_vote_hr' },
  ];
  const boardChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p23-board-bg', name: '投票面板底板', x: 0, y: 0, width: 880, height: 540, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p23-board-title', name: '投票面板标题', x: 26, y: 16, width: 540, height: 38, text: '四个方向的投票与建议比例', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
    t({ id: 'qr-p23-board-sub', name: '投票面板说明', x: 520, y: 20, width: 334, height: 30, text: '点击「+1 票」为方向拉票', style: { fontSize: 15, color: C.muted, align: 'right', valign: 'middle' } }),
    shape('rect', { id: 'qr-p23-board-div', name: '投票面板分隔线', x: 26, y: 442, width: 828, height: 1.5, fill: { type: 'solid', color: C.ruleSoft } }),
    t({
      id: 'qr-p23-total', name: '投票合计数', x: 26, y: 450, width: 828, height: 32,
      text: '累计投票 {{ qr_vote_total }} 票 · 可反复投票 · 点「重开投票」清空',
      style: { fontSize: 16, color: C.muted, valign: 'middle' },
    }),
    t({
      id: 'qr-p23-focus', name: '投票动态点评', x: 26, y: 484, width: 828, height: 48, text: '{{ qr_vote_focus }}',
      style: { fontSize: 17, fontWeight: 600, color: C.navy, lineHeight: 1.45, valign: 'middle', wrap: true },
    }),
  ];
  const voteBars: ReturnType<typeof progress>[] = [];
  const voteBtns: ButtonNode[] = [];
  voteRows.forEach((row, i) => {
    const ry = 68 + i * 92;
    const bar = progress({
      id: `qr-p23-bar-${row.key}`, name: `建议占比条 · ${row.key}`, x: 26, y: ry + 60, width: 420, height: 16, value: row.value,
      trackColor: C.track, fillColor: row.color, fillColor2: row.color2, radius: 8, showLabel: false,
    });
    voteBars.push(bar);
    boardChildren.push(
      t({ id: `qr-p23-name-${row.key}`, name: `投票方向 · ${row.key}`, x: 26, y: ry + 4, width: 420, height: 30, text: row.name, style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle' } }),
      t({ id: `qr-p23-sub-${row.key}`, name: `建议配比 · ${row.key}`, x: 26, y: ry + 34, width: 420, height: 24, text: row.sub, style: { fontSize: 14, color: C.muted, valign: 'middle' } }),
      bar,
      t({
        id: `qr-p23-votes-${row.key}`, name: `票数 · ${row.key}`, x: 456, y: ry + 6, width: 190, height: 30, text: `已投 {{${row.varName}}} 票`,
        style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' },
      }),
    );
    const voteBtn = btn({
      id: `qr-p23-vote-${row.key}`, name: `拉票按钮 · ${row.name.slice(0, 4)}`,
      x: 1580, y: 262 + ry + 2, width: 120, height: 46, label: '+1 票', icon: '', iconPosition: 'left', hoverEffect: 'scale',
      style: {
        background: row.color, hoverBackground: row.color2, textColor: row.key === 'gtm' ? C.navyDeep : C.onDark,
        fontSize: 18, fontWeight: 700, radius: 23, borderColor: row.color, borderWidth: 0, paddingX: 10,
      },
    });
    interact(voteBtn, 'click', [
      act.audio('qr-audio-click', false),
      act.addVar('qr_vote_total', '1'),
      act.addVar(row.varName, '1'),
      act.setVar('qr_vote_focus', `你为「${row.name}」加了 1 票。经营会建议配比：研发 40% / 销售 30% / 客户成功 18% / 人才 12%。`),
    ]);
    popOnClick(voteBtn);
    voteBtns.push(voteBtn);
  });
  const boardGroup = group(boardChildren, { id: 'qr-p23-board', name: '预算投票面板', x: 920, y: 262, width: 880, height: 540 });

  const likeBtn = goldButton({
    id: 'qr-p23-like', name: '赞成方案按钮', label: '我赞成这份方案', x: 120, y: 870, width: 270, height: 54,
    icon: 'thumbsUp', iconPosition: 'left', fontSize: 19,
  });
  interact(likeBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.addVar('qr_vote_total', '1'),
    act.setVar('qr_vote_focus', '你为整份分配方案点了赞：按产出优先级分配是经营会推荐方案，点「宣布经营会结论」查看理由。'),
  ]);
  popOnClick(likeBtn);

  const concludeBtn = navyButton({
    id: 'qr-p23-conclude', name: '宣布经营会结论按钮', label: '宣布经营会结论', x: 406, y: 870, width: 300, height: 54,
    icon: 'flag', iconPosition: 'left', fontSize: 19,
  });
  interact(concludeBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.hide('qr-p23-confetti', 'none'),
    act.branch(when('qr_vote_pick', 'eq', 'correct'), [
      act.setVar('qr_vote_conclusion', '经营会结论：采纳 A 方案——研发 600 万（40%）、销售与市场 450 万（30%）、客户成功 270 万（18%）、组织与人才 180 万（12%），按产出优先级分配。'),
      act.show('qr-p23-confetti', 'none'),
      act.audio('qr-audio-success', false),
    ], [
      act.setVar('qr_vote_conclusion', '投票尚未与经营会一致：请再读一遍三个选项，选择「按产出优先级」方案后再宣布结论。'),
      act.audio('qr-audio-chime', false),
    ]),
  ]);
  popOnClick(concludeBtn);

  const resetBtn = ghostButton({
    id: 'qr-p23-reset', name: '重开投票按钮', label: '重开投票', x: 722, y: 870, width: 200, height: 54,
    icon: 'refresh', iconPosition: 'left', fontSize: 18,
  });
  const conclusionDefault = '结论区：完成投票后点击「宣布经营会结论」，查看最终分配方案与理由。';
  const focusDefault = '四个方向建议配比 40% / 30% / 18% / 12%：先保研发与客户成功，再投可归因的销售增长。';
  const resetVote = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_vote_pick', ''),
    act.setVar('qr_vote_total', '0'),
    act.setVar('qr_vote_rd', '0'),
    act.setVar('qr_vote_gtm', '0'),
    act.setVar('qr_vote_cs', '0'),
    act.setVar('qr_vote_hr', '0'),
    act.setVar('qr_vote_focus', focusDefault),
    act.setVar('qr_vote_conclusion', conclusionDefault),
    act.hide('qr-p23-confetti', 'none'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetVote());
  popOnClick(resetBtn);

  const conclusionText = t({
    id: 'qr-p23-conclusion', name: '经营会结论文本', x: 120, y: 814, width: 1680, height: 44, text: '{{ qr_vote_conclusion }}',
    background: { type: 'solid', color: C.goldTint }, radius: 14,
    style: { fontSize: 18, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle' },
  });

  const confetti = effect({
    id: 'qr-p23-confetti', name: '投票结论彩带', x: 100, y: 250, width: 1720, height: 690,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, next } = navButtons('qr-p23', 'qr-campaigns', 'qr-ch5', '进入第 05 章：风险与保障', 430);
  const navHint = t({
    id: 'qr-p23-nav-hint', name: '操作提示', x: 944, y: 882, width: 820, height: 34,
    text: '投票结果不影响得分 · 点「宣布经营会结论」查看最终分配方案与理由',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p23-footer', 23, '玩法⑥ 预算分配投票');

  add(
    p, kick, num, title, lead, voteQuiz, boardGroup, ...voteBtns, conclusionText, likeBtn, concludeBtn, resetBtn,
    confetti, prev, next, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('qr_vote_pick', ''),
    act.setVar('qr_vote_total', '0'),
    act.setVar('qr_vote_rd', '0'),
    act.setVar('qr_vote_gtm', '0'),
    act.setVar('qr_vote_cs', '0'),
    act.setVar('qr_vote_hr', '0'),
    act.setVar('qr_vote_focus', focusDefault),
    act.setVar('qr_vote_conclusion', conclusionDefault),
    act.hide('qr-p23-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetVote(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(voteQuiz, 'slideInLeft', 200, 620);
  enter(boardGroup, 'slideInRight', 260, 620);
  voteBtns.forEach((button, i) => enter(button, 'zoomIn', 380 + i * 50, 460));
  voteBars.forEach((bar, i) => animate(bar, 'barFill', { startMode: 'delay', delay: 480 + i * 70, duration: 800 }));
  enter(conclusionText, 'riseIn', 540, 520);
  enter(likeBtn, 'riseIn', 600);
  enter(concludeBtn, 'riseIn', 640);
  enter(resetBtn, 'riseIn', 680);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '三场战役要花钱，Q4 增量预算 1,500 万元怎么分？先请同学们在左侧投一票：你认同哪个分配原则？A 是按产出优先级——研发 40%、销售 30%、客户成功 18%、人才 12%；B 是平均分配各 25%；C 是全部投销售。投完看左侧的即时反馈。再看右侧：四个方向的建议配比——研发 600 万占 40%，保 AI 与数据平台；销售与市场 450 万占 30%，只投可归因渠道；客户成功 270 万占 18%，保续约与增购；组织与人才 180 万占 12%，把关键岗位到岗率做到 95%。请同学们点「+1 票」给各自看好的方向拉票，或点「我赞成这份方案」，票数会实时变化。最后点「宣布经营会结论」：选择 A 的同学会看到彩带和经营会的采纳结论；选其他的同学再读一遍三个选项重新投。',
    goal: '在预算分配投票中理解“按产出优先级分配”的经营逻辑，能说出 1,500 万增量预算的四个去向与比例。',
    points: [
      '增量预算 1,500 万元：研发 600 万（40%）、销售与市场 450 万（30%）、客户成功 270 万（18%）、组织与人才 180 万（12%）。',
      '原则：按产出优先级分配，先保研发与客户成功，再投可归因的销售增长。',
      '平均分配或全部投销售都不可取：前者没有重点，后者会让交付与续约失血。',
      '投票游戏不计分；点「宣布经营会结论」查看结论，「重开投票」或按 R 可清空票数。',
    ],
    question: '如果 Q4 中途预算被砍 20%（从 1,500 万变成 1,200 万），你会先动哪一块？',
    answer: '先动销售与市场里不可归因的投放（约占 30% 中的三分之一），再压组织与人才的招聘节奏；研发 AI 与客户成功续约相关的投入尽量保住——因为这两块直接决定 NRR 与交付周期。详见第 05 章的「情景决策分支」。',
    operation: '在左侧单选题中投一票查看即时反馈；点击右侧四个方向的「+1 票」按钮或下方「我赞成这份方案」；点「宣布经营会结论」查看结论横幅（选对触发彩带）；点「重开投票」或按 R 清空；按 F 全屏。',
    transition: '预算分完了，但 Q4 不会一帆风顺——进入第 05 章，看风险雷达与情景决策。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 风险雷达

function buildRisksPage(): Page {
  const p = page('qr-risks', '风险雷达：五项预警与应对', { ...LIGHT_BG });

  const kick = kicker('qr-p25-kicker', '风险与保障 · 风险雷达');
  const num = pageNum('qr-p25-num', 25);
  const title = pageTitle('qr-p25-title', '风险雷达：五项预警，提前一步应对');
  const lead = pageLead('qr-p25-lead', 'Q4 的风险不看运气：看五项关键预警指标，把风险信号与应对动作连上线，再翻两张卡看两条最高优先级风险的预案。');

  const riskMatch = matching({
    id: 'qr-risk-match', name: '风险信号与应对动作配对', x: 120, y: 262, width: 820, height: 520,
    prompt: '把每个风险信号连到对应的应对动作：',
    leftTitle: '风险信号（Q3 现状）', rightTitle: '应对动作（Q4 预案）',
    pairs: [
      { id: 'qr-p25-pair-1', left: '大客户集中度 28%', right: 'Top 10 占比 ≤ 25%' },
      { id: 'qr-p25-pair-2', left: '回款周期 62 天', right: 'DSO ≤ 50 天，逾期停授信' },
      { id: 'qr-p25-pair-3', left: '解决方案毛利率 45%', right: '标准化 + AI 提效到 48%' },
      { id: 'qr-p25-pair-4', left: '核心岗位到岗率 88%', right: '关键岗位补齐到 95%' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'qr_risk_match',
    explanation: '四项对应：大客户集中度 28% → Top 10 占比 ≤ 25%；回款周期 62 天 → DSO ≤ 50 天、逾期暂停授信；解决方案毛利率 45% → 标准化交付 + AI 提效到 48%；核心岗位到岗率 88% → 关键岗位 12 月前补齐到 95%。',
    correctText: '全部连对了！每个风险信号都有对应动作。', wrongText: '还有连错的：再看一遍左边的现状数字与右边动作的对应关系。',
    style: {
      promptColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, activeColor: C.navy,
      correctColor: C.positive, wrongColor: C.negative, accent: C.navy, fontSize: 17, radius: 16,
    },
    shadow: cardShadow,
  });

  const riskNote = t({
    id: 'qr-p25-note', name: '五项预警汇总', x: 120, y: 796, width: 820, height: 60,
    text: '五项预警：大客户集中度 28% · DSO 62 天 · 解决方案毛利率 45% · 核心岗位到岗率 88% · Top 10 续约风险（2 家 12 月到期）。',
    style: { fontSize: 16, color: C.body, lineHeight: 1.6, wrap: true },
  });

  const flipRisk1 = flip({
    id: 'qr-p25-flip-1', name: '翻牌 · 大客户集中度风险', x: 980, y: 262, width: 400, height: 250,
    front: {
      title: '风险① 大客户集中度 28%',
      body: 'Top 10 客户收入占比 28%，预警线 30%；一家 500 万元级客户流失，营收缺口约 7%。',
      background: C.goldTint, color: C.goldInk, accent: C.goldDark,
    },
    back: {
      title: '预案：三条腿走路',
      body: '① Top 10 客户配“客户成功 + 高管”双负责人\n② 12 月前新签 2 单 300 万级大单稀释占比\n③ 前十大客户季度复盘 100% 覆盖',
      background: C.navy, color: C.onDark, accent: C.gold,
    },
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻牌看预案',
  });
  const flipRisk2 = flip({
    id: 'qr-p25-flip-2', name: '翻牌 · 回款与续约风险', x: 1400, y: 262, width: 400, height: 250,
    front: {
      title: '风险② 回款周期 62 天',
      body: 'DSO 62 天高于 Q4 目标 50 天，预警线 70 天；90 天以上应收 380 万元，占 5%。',
      background: C.coralTint, color: C.coralInk, accent: C.coral,
    },
    back: {
      title: '预案：回款三道闸',
      body: '① 到期前 7 天账单确认 + 联系人双备份\n② 逾期 30 天升级财务，逾期 60 天停授信\n③ 回款率写入销售与客户成功共同 KPI',
      background: C.coral, color: '#FFFFFF', accent: '#FFE3D9',
    },
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻牌看预案',
  });
  [flipRisk1, flipRisk2].forEach((card) => {
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);
  });

  const radarRows = [
    { label: 'Top 10 客户收入占比（预警线 30%，目标 ≤ 25%）', value: 28, text: '28%', color: C.navy, color2: C.navyLight },
    { label: '回款率（底线 95%，Q3 实际 91%）', value: 91, text: '91%', color: C.gold, color2: C.goldStrong },
    { label: '核心岗位到岗率（底线 95%，Q3 实际 88%）', value: 88, text: '88%', color: C.teal, color2: '#6BC4B8' },
  ];
  const radarChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p25-radar-bg', name: '风险雷达底板', x: 0, y: 0, width: 820, height: 380, radius: 24,
      fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
    }),
    t({ id: 'qr-p25-radar-title', name: '风险雷达标题', x: 26, y: 14, width: 520, height: 36, text: '三项先行预警指标', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
    t({ id: 'qr-p25-radar-sub', name: '风险雷达说明', x: 520, y: 18, width: 274, height: 30, text: '每周监控 · 触线即启动预案', style: { fontSize: 14, color: C.muted, align: 'right', valign: 'middle' } }),
    t({
      id: 'qr-p25-radar-note', name: '风险雷达补充', x: 26, y: 300, width: 560, height: 64,
      text: '另两项关注：解决方案毛利率 45%（目标 48%）、大客户续约风险（Top 10 中 2 家合同 12 月到期）；对应预案见左侧配对题与上方翻牌卡。',
      style: { fontSize: 15, color: C.muted, lineHeight: 1.6, wrap: true },
    }),
    hotspot({
      id: 'qr-p25-hs', name: '热点 · 预警线口径', x: 752, y: 296, width: 42, height: 42,
      label: '预警线口径', labelColor: C.coralInk, labelPosition: 'left', color: C.coral, pulse: true, tipWidth: 330,
      tip: '预警线 = 触发专项预案的阈值：大客户占比 ≥ 30%、回款率 < 95%、到岗率 < 95%、DSO ≥ 70 天、解决方案毛利率 < 45%；每周经营例会复核一次。',
    }),
  ];
  const radarBars: ReturnType<typeof progress>[] = [];
  radarRows.forEach((row, i) => {
    const y = 58 + i * 80;
    const bar = progress({
      id: `qr-p25-radar-bar-${i + 1}`, name: `风险预警进度条 ${i + 1}`, x: 26, y: y + 32, width: 768, height: 18, value: row.value,
      trackColor: C.track, fillColor: row.color, fillColor2: row.color2, radius: 9, showLabel: false,
    });
    radarBars.push(bar);
    radarChildren.push(
      t({ id: `qr-p25-radar-label-${i + 1}`, name: `风险预警名称 ${i + 1}`, x: 26, y, width: 600, height: 28, text: row.label, style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle' } }),
      t({ id: `qr-p25-radar-value-${i + 1}`, name: `风险预警数值 ${i + 1}`, x: 640, y: y - 4, width: 154, height: 32, text: row.text, style: { fontFamily: SERIF_FONT, fontSize: 22, fontWeight: 800, color: C.ink, align: 'right', valign: 'middle' } }),
      bar,
    );
  });
  const radarGroup = group(radarChildren, { id: 'qr-p25-radar', name: '先行预警指标面板', x: 980, y: 530, width: 820, height: 380 });

  const { prev, next } = navButtons('qr-p25', 'qr-ch5', 'qr-branch', '玩一把：情景决策分支', 420);
  const navHint = t({
    id: 'qr-p25-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '左侧连线配对四个风险信号 · 翻两张卡看最高优先级预案 · 看右下先行预警指标',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p25-footer', 25, '风险雷达');

  add(p, kick, num, title, lead, riskMatch, riskNote, flipRisk1, flipRisk2, radarGroup, prev, next, navHint, footer);

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(riskMatch, 'slideInLeft', 200, 620);
  enter(flipRisk1, 'riseIn', 280, 560);
  enter(flipRisk2, 'riseIn', 340, 560);
  enter(radarGroup, 'slideInRight', 420, 620);
  radarBars.forEach((bar, i) => animate(bar, 'barFill', { startMode: 'delay', delay: 540 + i * 80, duration: 800 }));
  enter(riskNote, 'fadeIn', 640);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      'Q4 冲刺不能只看机会，还要看风险。这一页是风险雷达，共五项预警。左侧请同学们做连线：把四个风险信号连到对应的应对动作——大客户集中度 28% 对 Top 10 占比 ≤ 25%；回款周期 62 天对 DSO ≤ 50 天、逾期停授信；解决方案毛利率 45% 对标准化 + AI 提效到 48%；核心岗位到岗率 88% 对关键岗位补齐到 95%。右上两张翻牌卡是最高优先级的两条风险预案，点一下就能看到正面现状、背面预案：大客户靠“三条腿走路”降占比，回款靠“三道闸”压 DSO。右下是三项先行预警指标：Top 10 客户占比 28%、回款率 91%、到岗率 88%，全都在底线或预警线附近，所以每周例会上都要复核一次。',
    goal: '能识别五项关键风险信号，并把风险与可执行的 Q4 应对动作一一对应。',
    points: [
      '五项预警：大客户集中度 28%、DSO 62 天、解决方案毛利率 45%、核心岗位到岗率 88%、Top 10 续约风险。',
      '大客户风险预案：双负责人、12 月前新签 2 单 300 万级大单、季度复盘全覆盖。',
      '回款风险预案：到期前 7 天确认、逾期升级与停授信、回款率写入共同 KPI。',
      '先行指标：Top 10 占比（预警线 30%）、回款率（底线 95%）、到岗率（底线 95%），每周复核。',
    ],
    question: '五项风险里只能先处理一项，你会先处理哪一个？为什么？',
    answer: '先处理大客户集中度或回款风险：大客户占比 28% 接近 30% 预警线，一旦失去 1 家 500 万级客户营收缺口约 7%；回款直接决定现金流与 DSO。两类风险都要在 10 月内启动预案，不能等到 12 月。',
    operation: '在左侧连线配对中点击左侧风险信号再点击右侧应对动作（可重试并查看解析）；点击右上两张翻牌卡查看预案（双击播放揭晓音）；点击右下「预警线口径」热点；点击「玩一把：情景决策分支」继续。',
    transition: '风险都看清了，现在进入情景决策——如果预算真的被砍了 20%，你选哪一个方案？',
  });
  return p;
}

// ---------------------------------------------------------------- 26 玩法⑦ 情景决策分支

function buildBranchPage(): Page {
  const p = page('qr-branch', '玩法⑦ 情景决策分支', { ...LIGHT_BG });

  const kick = kicker('qr-p26-kicker', '玩法⑦ · 情景决策分支');
  const num = pageNum('qr-p26-num', 26);
  const title = pageTitle('qr-p26-title', '玩法⑦：突发情景——Q4 增量预算被压缩 20%');
  const lead = pageLead('qr-p26-lead', '情景：11 月初经营会通知，Q4 增量预算从 1,500 万压缩 20% 到 1,200 万，缺口 300 万。三位参谋给出 A / B / C 三个方案，点按钮看推演结果。');

  const bannerChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'qr-p26-scenario-bg', name: '突发情景底板', x: 0, y: 0, width: 1680, height: 120, radius: 24,
      fill: { type: 'linear', color: C.navy, color2: C.navySoft, angle: 150, opacity: 1 },
      stroke: { color: C.navyLine, width: 2 }, shadow: cardShadow,
    }),
    shape('rect', { id: 'qr-p26-scenario-bar', name: '突发情景强调条', x: 24, y: 26, width: 6, height: 68, radius: 3, fill: { type: 'solid', color: C.gold } }),
    icon({
      id: 'qr-p26-scenario-icon', name: '突发情景图标', x: 50, y: 34, width: 52, height: 52, icon: 'warning',
      color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1F4F70' }, radius: 14,
    }),
    t({ id: 'qr-p26-scenario-title', name: '突发情景标题', x: 122, y: 20, width: 1180, height: 44, text: '突发情景 · Q4 增量预算被压缩 20%', style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle' } }),
    t({
      id: 'qr-p26-scenario-body', name: '突发情景正文', x: 122, y: 66, width: 1130, height: 38,
      text: '原定 1,500 万元 → 现为 1,200 万元，缺口 300 万元；研发、销售、客户成功、人才四块预算怎么取舍？',
      style: { fontSize: 18, color: C.onDarkSoft, valign: 'middle' },
    }),
    hotspot({
      id: 'qr-p26-hs', name: '热点 · 预算口径', x: 1380, y: 34, width: 42, height: 42,
      label: '预算口径', labelColor: C.onDark, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
      tip: '被压缩的是“增量预算”：原 1,500 万 → 1,200 万；存量编制与已签合同不在此次调整范围内。本情景为课堂假设，用于练习取舍。',
    }),
  ];
  const scenarioBanner = group(bannerChildren, { id: 'qr-p26-scenario', name: '突发情景横幅', x: 120, y: 262, width: 1680, height: 120 });

  const resetBtn = darkGhostButton({
    id: 'qr-p26-reset', name: '重置情景按钮', label: '重置情景', x: 1556, y: 298, width: 196, height: 48,
    icon: 'refresh', iconPosition: 'left', fontSize: 18,
  });

  const optionCards = [
    {
      key: 'a', id: 'qr-p26-card-a', accent: C.sky, letter: 'A', title: '方案 A · 等比削减',
      body: '四个方向一律砍 20%，各减 75 万元；不区分投入产出，一刀切。',
    },
    {
      key: 'b', id: 'qr-p26-card-b', accent: C.goldDark, letter: 'B', title: '方案 B · 砍低效、保核心（推荐）',
      body: '砍低效投放与行政 300 万：销售与市场 −150 万、组织与人才 −100 万、客户成功 −50 万；研发 600 万不动。',
    },
    {
      key: 'c', id: 'qr-p26-card-c', accent: C.coral, letter: 'C', title: '方案 C · 砍研发与客户成功',
      body: '研发 −150 万、客户成功 −100 万、销售与市场 −50 万；短期费用下降，但 AI 与续约投入受损。',
    },
  ];
  const cardGroups: GroupNode[] = optionCards.map((spec, i) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`, name: `方案卡底板 ${spec.letter}`, x: 0, y: 0, width: 540, height: 196, radius: 22,
          fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
        }),
        shape('roundRect', { id: `${spec.id}-chip`, name: `方案字母底板 ${spec.letter}`, x: 22, y: 18, width: 46, height: 46, radius: 14, fill: { type: 'solid', color: spec.accent } }),
        t({ id: `${spec.id}-letter`, name: `方案字母 ${spec.letter}`, x: 22, y: 18, width: 46, height: 46, text: spec.letter, style: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: 800, color: '#FFFFFF', align: 'center', valign: 'middle' } }),
        t({ id: `${spec.id}-title`, name: `方案标题 ${spec.letter}`, x: 82, y: 18, width: 438, height: 46, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' } }),
        t({ id: `${spec.id}-body`, name: `方案正文 ${spec.letter}`, x: 22, y: 74, width: 496, height: 108, text: spec.body, style: { fontSize: 16, color: C.body, lineHeight: 1.55, wrap: true } }),
      ],
      { id: spec.id, name: `方案卡 ${spec.letter}`, x: 120 + i * 570, y: 398, width: 540, height: 196 },
    ),
  );

  const outcomeDefault = '点击上方任一方案按钮，查看推演结果与经营会建议。';
  const branchResults: Record<string, { outcome: string; good: boolean }> = {
    a: {
      outcome: '方案 A · 等比削减（不推荐）：四个方向各砍 20%（各 −75 万），Q4 营收预计 7,100 万元、达成率 93.4%；一刀切让 AI 与续约投入同时缩水，NRR 可能回落至 101%，缺口反而扩大。',
      good: false,
    },
    b: {
      outcome: '方案 B · 砍低效、保核心（推荐）：销售与市场 −150 万、组织与人才 −100 万、客户成功 −50 万，研发 600 万不动；Q4 营收预计 7,480 万元、达成率 98.4%，12 月 2 单 300 万级大单按期落地并补齐 120 万增购即可完成目标。',
      good: true,
    },
    c: {
      outcome: '方案 C · 砍研发与客户成功（不推荐）：研发 −150 万、客户成功 −100 万、销售与市场 −50 万；Q4 营收预计 7,200 万元、达成率 94.7%，AI 助手延期、续约投入不足，NRR 与交付周期同时恶化。',
      good: false,
    },
  };

  const confetti = effect({
    id: 'qr-p26-confetti', name: '情景决策彩带', x: 100, y: 250, width: 1720, height: 700,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 60, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const branchBtns: ButtonNode[] = optionCards.map((spec, i) => {
    const good = spec.key === 'b';
    const label = good ? '选方案 B · 砍低效保核心' : spec.key === 'a' ? '选方案 A · 等比削减' : '选方案 C · 砍研发与客户成功';
    const button = good
      ? navyButton({ id: `qr-p26-btn-${spec.key}`, name: `选择方案 ${spec.letter} 按钮`, label, x: 120 + i * 570, y: 606, width: 540, height: 56, fontSize: 21 })
      : ghostButton({ id: `qr-p26-btn-${spec.key}`, name: `选择方案 ${spec.letter} 按钮`, label, x: 120 + i * 570, y: 606, width: 540, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 21 });
    const result = branchResults[spec.key];
    const actions: Action[] = [
      act.audio('qr-audio-click', false),
      act.setVar('qr_branch_choice', spec.letter),
      act.setVar('qr_branch_outcome', result.outcome),
    ];
    if (result.good) {
      actions.push(act.show('qr-p26-confetti', 'none'), act.audio('qr-audio-success', false));
    } else {
      actions.push(act.hide('qr-p26-confetti', 'none'), act.audio('qr-audio-chime', false));
    }
    interact(button, 'click', actions);
    popOnClick(button);
    return button;
  });

  const outcomeGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p26-outcome-bg', name: '推演结果底板', x: 0, y: 0, width: 1680, height: 146, radius: 22,
        fill: { type: 'solid', color: C.goldTint }, stroke: { color: C.goldTintLine, width: 2 },
      }),
      icon({ id: 'qr-p26-outcome-icon', name: '推演结果图标', x: 26, y: 26, width: 48, height: 48, icon: 'lightbulb', color: C.goldDark, strokeWidth: 2.1 }),
      t({ id: 'qr-p26-outcome-title', name: '推演结果标题', x: 96, y: 18, width: 620, height: 34, text: '推演结果与经营会建议', style: { fontSize: 20, fontWeight: 700, color: C.goldInk, valign: 'middle' } }),
      t({
        id: 'qr-p26-outcome-text', name: '推演结果动态文本', x: 96, y: 56, width: 1550, height: 78, text: '{{ qr_branch_outcome }}',
        style: { fontSize: 18, fontWeight: 500, color: '#5C4A22', lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'qr-p26-outcome', name: '推演结果面板', x: 120, y: 678, width: 1680, height: 146 },
  );

  const resetBranch = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_branch_choice', ''),
    act.setVar('qr_branch_outcome', outcomeDefault),
    act.hide('qr-p26-confetti', 'none'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetBranch());
  popOnClick(resetBtn);

  const { prev, next } = navButtons('qr-p26', 'qr-risks', 'qr-ch6', '进入第 06 章：90 天路线', 430);
  const navHint = t({
    id: 'qr-p26-nav-hint', name: '操作提示', x: 744, y: 950, width: 940, height: 34,
    text: '点 A / B / C 按钮看推演结果 · 每个方案可反复切换 · 按「重置情景」或 R 回到初始状态',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p26-footer', 26, '玩法⑦ 情景决策分支');

  add(p, kick, num, title, lead, scenarioBanner, resetBtn, ...cardGroups, ...branchBtns, outcomeGroup, confetti, prev, next, navHint, footer);

  interact(p, 'pageEnter', [
    act.setVar('qr_branch_choice', ''),
    act.setVar('qr_branch_outcome', outcomeDefault),
    act.hide('qr-p26-confetti', 'none'),
  ]);
  interact(p, 'keyDown', resetBranch(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(scenarioBanner, 'dropIn', 200, 560);
  enter(resetBtn, 'fadeIn', 340);
  cardGroups.forEach((card, i) => enter(card, 'riseIn', 300 + i * 60, 560));
  branchBtns.forEach((button, i) => enter(button, 'riseIn', 480 + i * 40, 480));
  enter(outcomeGroup, 'riseIn', 620, 560);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入一个突发情景：11 月初经营会通知，Q4 增量预算从 1,500 万元压缩 20%，只剩 1,200 万元，缺口 300 万元。三位参谋给出 A、B、C 三个方案，请同学们先心里选一个，再点按钮看推演结果。方案 A 是等比削减，四个方向各砍 20%——Q4 营收预计 7,100 万元，达成率 93.4%，一刀切让 AI 与续约投入同时缩水，NRR 可能回落到 101%，缺口反而扩大。方案 B 是砍低效、保核心：销售与市场减 150 万、组织与人才减 100 万、客户成功减 50 万，研发 600 万不动——营收预计 7,480 万、达成率 98.4%，12 月再追一单 300 万大单就能补齐缺口，这是经营会推荐的方案。方案 C 砍研发与客户成功，营收预计 7,200 万、达成率 94.7%，AI 助手延期、续约失血。请同学们分别点 A、B、C 按钮，比较三段推演结果，再说说你选哪个、为什么。',
    goal: '在“预算被砍 20%”的情景下，用结果推演练习资源取舍：保核心、砍低效，而不是一刀切。',
    points: [
      '方案 A 等比削减：预计 7,100 万元（93.4%），不推荐，一刀切伤及 AI 与续约投入。',
      '方案 B 砍低效、保核心：预计 7,480 万元（98.4%），推荐；研发 600 万不动，12 月 2 单 300 万级大单按期落地并追回 120 万增购即可补齐。',
      '方案 C 砍研发与客户成功：预计 7,200 万元（94.7%），不推荐，NRR 与交付周期会同时恶化。',
      '取舍原则：优先压缩低效投放与行政，保住决定 NRR 与交付周期的投入。',
    ],
    question: '方案 B 只预计达成 98.4%，距离 7,600 万还差 120 万，你会从哪里补这 120 万？',
    answer: '从增购里补：Top 50 客户中挑 8 家做套餐升级或模块加购，平均每家增购 15 万元即约 120 万元；同时把 12 月两单 300 万级大单的签约提前到 12 月中旬，确保确认收入。',
    operation: '依次点击「选方案 A / B / C」按钮查看三种推演结果（选方案 B 触发彩带与成功提示音）；点击突发情景横幅右上角「预算口径」热点；点「重置情景」或按 R 回到初始状态；点击「进入第 06 章：90 天路线」继续。',
    transition: '预算方案定了，接下来进入最后一章：把 Q4 拆成 90 天路线图，完成结业闯关，带走行动清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 90 天路线图

function buildRoadmapPage(): Page {
  const p = page('qr-roadmap', '90 天路线图', { ...LIGHT_BG });

  const kick = kicker('qr-p28-kicker', '最后一公里 · 90 天路线');
  const num = pageNum('qr-p28-num', 28);
  const title = pageTitle('qr-p28-title', '90 天路线图：10 月打基础，11 月放大招，12 月收好官');
  const lead = pageLead('qr-p28-lead', '把 Q4 的 13 周拆成三个阶段：每个阶段有重点动作、负责人与交付物。点左侧路线图或步骤条切换阶段，再看下方阶段交付表。');

  const roadmapImg = img({
    id: 'qr-p28-img', name: '90 天冲刺路线图', x: 120, y: 262, width: 900, height: 360,
    assetId: 'qr-asset-roadmap', fit: 'contain', radius: 24, border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
    alt: '90 天冲刺路线图：10 月打基础（第 1–4 周）、11 月放大招（第 5–8 周）、12 月收好官（第 9–13 周）三个阶段与重点动作',
  });
  interact(roadmapImg, 'doubleClick', [act.audio('qr-audio-sparkle', false)]);

  const roadmapStepper = stepper({
    id: 'qr-p28-stepper', name: '90 天阶段步骤条', x: 1050, y: 262, width: 750, height: 360,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'qr_road_step',
    steps: [
      { id: 'qr-p28-step-1', title: '10 月 · 打基础', desc: '第 1–4 周：Top 30 续约盘点、华南伙伴签约 6 家、AI 助手全员培训', icon: 'flag' },
      { id: 'qr-p28-step-2', title: '11 月 · 放大招', desc: '第 5–8 周：高管闭门会 2 场、广州深圳行业沙龙、双十一增购活动', icon: 'rocket' },
      { id: 'qr-p28-step-3', title: '12 月 · 收好官', desc: '第 9–13 周：大单收口、回款冲刺 95%、12 月 20 日年度复盘会', icon: 'trophy' },
    ],
    style: {
      accent: C.navy, doneColor: C.teal, lineColor: '#C7D6E4', titleColor: C.ink, descColor: C.body,
      cardBg: C.card, borderColor: C.rule, titleSize: 23, descSize: 15, radius: 18,
    },
    shadow: cardShadow,
  });

  const roadmapTable = table({
    id: 'qr-p28-table', name: '90 天阶段交付表', x: 120, y: 648, width: 1680, height: 234,
    columns: ['阶段', '重点动作', '负责人', '交付物 / 验收标准'],
    rows: [
      ['10 月 · 打基础（第 1–4 周）', 'Top 30 续约盘点 · 华南伙伴签约 6 家 · AI 助手全员培训', '陈屿 / 林知夏 / 周明', '续约清单 100% 覆盖 · 伙伴 6 家 · AI 渗透 45%'],
      ['11 月 · 放大招（第 5–8 周）', '高管闭门会 2 场 · 广州深圳行业沙龙 · 双十一增购活动', '陈屿 / 林知夏', '新签 40 家 · 商机 130 个 · 增购 500 万元'],
      ['12 月 · 收好官（第 9–13 周）', '300 万级大单收口 · 回款冲刺 95% · 12 月 20 日年度复盘会', '全员 / 财务 沈岚', '营收 7,600 万元 · DSO ≤ 50 天 · 2027 规划定稿'],
    ],
    columnWeights: [1.35, 2.1, 1.15, 1.8],
    style: {
      headerBg: C.navy, headerColor: '#FFFFFF', rowBg: '#FFFFFF', altRowBg: '#F5F8FB', borderColor: C.ruleSoft,
      borderWidth: 1, textColor: C.body, fontSize: 16, headerFontSize: 17, paddingX: 14, rowHeight: 52, headerHeight: 46,
      radius: 16, align: 'center',
    },
  });

  const hsRoad = hotspot({
    id: 'qr-p28-hs', name: '热点 · 路标说明', x: 958, y: 276, width: 44, height: 44,
    label: '路标说明', labelColor: C.goldInk, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 330,
    tip: '90 天路线图按周推进：10 月第 1–4 周、11 月第 5–8 周、12 月第 9–13 周；每个阶段的交付物在下表逐项验收，阶段最后一周做 Gate 评审。',
  });

  const roadmapNote = t({
    id: 'qr-p28-note', name: '节奏提醒', x: 120, y: 892, width: 1680, height: 34,
    text: '节奏提醒：每阶段最后一周做一次 Gate 评审（数据是否达标 / 偏差是否有对策），不达标就带着对策进下一阶段。',
    style: { fontSize: 16, color: C.muted, valign: 'middle' },
  });

  const { prev, next } = navButtons('qr-p28', 'qr-ch6', 'qr-final-challenge', '玩一把：结业闯关', 400);
  const navHint = t({
    id: 'qr-p28-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '点步骤条切换三个阶段看重点动作 · 对照下方阶段交付表 · 每阶段最后一周做 Gate 评审',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p28-footer', 28, '90 天路线图');

  add(p, kick, num, title, lead, roadmapImg, roadmapStepper, hsRoad, roadmapTable, roadmapNote, prev, next, navHint, footer);

  interact(p, 'pageEnter', [act.setVar('qr_road_step', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(roadmapImg, 'slideInLeft', 200, 620);
  enter(roadmapStepper, 'slideInRight', 260, 620);
  enter(hsRoad, 'pop', 420);
  enter(roadmapTable, 'riseIn', 380, 560);
  enter(roadmapNote, 'fadeIn', 520);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一公里，把 Q4 拆成 90 天路线图。左侧路线图分三个阶段：10 月打基础，第 1–4 周，做 Top 30 续约盘点、华南伙伴签约 6 家、AI 助手全员培训；11 月放大招，第 5–8 周，办 2 场高管闭门会、广州深圳行业沙龙、双十一增购活动；12 月收好官，第 9–13 周，300 万级大单收口、回款冲刺 95%、12 月 20 日年度复盘会。请同学们点击右侧步骤条切换阶段，看每个阶段的重点动作、负责人和交付物：10 月交付续约清单 100% 覆盖、伙伴 6 家、AI 渗透 45%；11 月新签 40 家、商机 130 个、增购 500 万元；12 月营收 7,600 万元、DSO ≤ 50 天、2027 规划定稿。每个阶段最后一周要做一次 Gate 评审：数据达标吗？有偏差有没有对策？带着对策进入下一阶段。',
    goal: '能按周说出 90 天路线图三个阶段的目标、动作、负责人与交付物，并理解 Gate 评审的节奏。',
    points: [
      '10 月打基础（第 1–4 周）：续约盘点、伙伴签约 6 家、AI 渗透 45%，负责人陈屿 / 林知夏 / 周明。',
      '11 月放大招（第 5–8 周）：高管闭门会 2 场、广州深圳沙龙、双十一增购，新签 40 家、增购 500 万元。',
      '12 月收好官（第 9–13 周）：大单收口、回款 95%、12 月 20 日年度复盘会，营收 7,600 万元、DSO ≤ 50 天。',
      '节奏：每阶段最后一周做 Gate 评审，不达标就带着对策进下一阶段。',
    ],
    question: '如果 10 月底 Gate 评审发现 AI 渗透率只有 40%（目标 45%），11 月该怎么补？',
    answer: '11 月第一周安排 2 场专项培训与 1 次“AI 助手使用打卡周”，把渗透率纳入团队周报；同时让交付中心从 Top 20 客户先推，11 月中旬补到 48%，不影响 12 月 55% 的目标节奏。',
    operation: '点击右侧阶段步骤条切换三个阶段；双击左侧路线图播放揭晓音；点击路线图右上角「路标说明」热点；对照下方阶段交付表；点击「玩一把：结业闯关」进入下一关。',
    transition: '路线图有了，最后用两道验证题检验这一趟的学习成果——结业闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 玩法⑧ 结业闯关

function buildFinalChallengePage(): Page {
  const p = page('qr-final-challenge', '玩法⑧ 结业闯关', { ...LIGHT_BG });

  const kick = kicker('qr-p29-kicker', '玩法⑧ · 结业闯关');
  const num = pageNum('qr-p29-num', 29);
  const title = pageTitle('qr-p29-title', '玩法⑧：结业闯关——Q4 冲刺的最后两道验证题');
  const lead = pageLead('qr-p29-lead', '两关都通过才能解锁 Q4 行动令：第 1 关是一道选择题，第 2 关是把冲刺四步排序。全部答对后点「解锁行动令」领取 Q4 行动清单。');

  const gateQuiz = quiz({
    id: 'qr-gate-quiz', name: '结业闯关选择题', x: 120, y: 262, width: 820, height: 540,
    prefix: '第 1 关 · 选择题',
    question: 'Q4 增量预算被砍 20%（1,500 万 → 1,200 万），经营会推荐的方案是哪一条？',
    options: [
      { id: 'qr-p29-opt-a', text: '等比削减：四个方向各砍 20%', correct: false },
      { id: 'qr-p29-opt-b', text: '砍低效投放与行政，保住研发与客户成功', correct: true },
      { id: 'qr-p29-opt-c', text: '砍研发与客户成功，销售不动', correct: false },
      { id: 'qr-p29-opt-d', text: '暂停全部增量投入，Q4 躺平', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'qr_gate_quiz',
    explanation: '方案 B：销售与市场 −150 万、组织与人才 −100 万、客户成功 −50 万，研发 600 万不动；预计营收 7,480 万元（98.4%），12 月 2 单 300 万级大单按期落地并补齐 120 万增购即可达标。一刀切与砍研发都不可取。',
    correctText: '第 1 关定案！砍低效、保核心。', wrongText: '再回看第 26 页三个方案的推演结果。',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: C.card, cardBorder: C.rule, optionBg: '#F3F7FB',
      optionHoverBg: '#E7EFF7', accent: C.navy, correctColor: C.positive, wrongColor: C.negative,
      fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const gateSort = sortable({
    id: 'qr-gate-sort', name: '结业闯关排序题', x: 980, y: 262, width: 820, height: 500,
    prompt: '第 2 关 · 把 Q4 冲刺四步按正确顺序排好：',
    items: [
      { id: 'qr-p29-sort-1', text: '锁定目标：全年 2.6 亿元 / Q4 7,600 万元' },
      { id: 'qr-p29-sort-2', text: '拆到月与战役：2,400 / 2,550 / 2,650 万，三大战役' },
      { id: 'qr-p29-sort-3', text: '周例会推进：周一经营例会 + 周二到周四战役复盘' },
      { id: 'qr-p29-sort-4', text: '年末复盘：12 月 20 日年度复盘会，定稿 2027 规划' },
    ],
    correctOrder: ['qr-p29-sort-1', 'qr-p29-sort-2', 'qr-p29-sort-3', 'qr-p29-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'qr_gate_sort',
    explanation: '冲刺四步：先锁定目标（全年 2.6 亿元、Q4 7,600 万元），再拆到月与战役，然后靠周例会与复盘推进，最后在 12 月 20 日年度复盘会收口并定稿 2027 规划。',
    correctText: '第 2 关排定！冲刺四步闭环。', wrongText: '顺序不对：先有目标，再有拆解，然后靠例会推进，最后复盘。',
    style: {
      promptColor: C.ink, itemBg: '#F3F7FB', itemBorder: '#C7D6E4', itemTextColor: C.ink,
      activeBg: '#E3EDF7', activeBorder: C.navy, correctColor: C.positive, wrongColor: C.negative, accent: C.navy,
      fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const gateTipDefault = '完成两关并全部答对后，点击「解锁行动令」领取 Q4 行动清单。';
  const tipText = t({
    id: 'qr-p29-tip', name: '解锁提示文本', x: 740, y: 822, width: 1060, height: 124, text: '{{ qr_gate_tip }}',
    background: { type: 'solid', color: C.goldTint }, radius: 20,
    style: { fontSize: 18, fontWeight: 600, color: C.goldInk, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
  });

  const decree = group(
    [
      shape('roundRect', {
        id: 'qr-p29-decree-bg', name: 'Q4 行动令底板', x: 0, y: 0, width: 1060, height: 124, radius: 22,
        fill: { type: 'linear', color: C.navy, color2: C.navySoft, angle: 150, opacity: 1 },
        stroke: { color: C.navyLine, width: 2 }, shadow: cardShadow,
      }),
      icon({ id: 'qr-p29-decree-icon', name: 'Q4 行动令图标', x: 22, y: 22, width: 44, height: 44, icon: 'key', color: C.gold, strokeWidth: 2.1 }),
      t({ id: 'qr-p29-decree-title', name: 'Q4 行动令标题', x: 80, y: 14, width: 900, height: 34, text: 'Q4 行动令 · 解锁成功', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle' } }),
      t({
        id: 'qr-p29-decree-body', name: 'Q4 行动令正文', x: 80, y: 50, width: 956, height: 64,
        text: '① 10 月 15 日前完成 Top 30 续约盘点；② 每周一 15 分钟经营例会看 5 个指标；③ 11 月落地 2 场高管闭门会与广州、深圳沙龙；④ 12 月 20 日年度复盘会定稿 2027 规划。',
        style: { fontSize: 16, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'qr-p29-decree', name: 'Q4 行动令卡片', x: 740, y: 822, width: 1060, height: 124, visible: false },
  );

  const confetti = effect({
    id: 'qr-p29-confetti', name: '结业闯关彩带', x: 100, y: 250, width: 1720, height: 700,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 68, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const unlockBtn = goldButton({
    id: 'qr-p29-unlock', name: '解锁行动令按钮', label: '解锁行动令', x: 120, y: 824, width: 340, height: 64,
    icon: 'unlock', iconPosition: 'left', fontSize: 24,
  });
  interact(unlockBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.branch(when('qr_gate_quiz', 'eq', 'correct'), [
      act.branch(when('qr_gate_sort', 'eq', '1'), [
        act.setVar('qr_gate_tip', gateTipDefault),
        act.hide('qr-p29-tip', 'fade'),
        act.show('qr-p29-decree', 'pop'),
        act.show('qr-p29-confetti', 'none'),
        act.audio('qr-audio-success', false),
      ], [
        act.setVar('qr_gate_tip', '第 1 关定案！第 2 关排序还不对：按“目标 → 拆解 → 例会推进 → 年末复盘”调整顺序后再解锁。'),
        act.hide('qr-p29-decree', 'none'),
        act.hide('qr-p29-confetti', 'none'),
        act.show('qr-p29-tip', 'rise'),
        act.audio('qr-audio-alert', false),
      ]),
    ], [
      act.branch(when('qr_gate_sort', 'eq', '1'), [
        act.setVar('qr_gate_tip', '第 2 关排定！第 1 关选择题还没答对：回到左上角重选一次（提示：与“砍低效、保核心”有关）。'),
        act.hide('qr-p29-decree', 'none'),
        act.hide('qr-p29-confetti', 'none'),
        act.show('qr-p29-tip', 'rise'),
        act.audio('qr-audio-alert', false),
      ], [
        act.setVar('qr_gate_tip', '两关都还没通过：先完成第 1 关选择题，再把第 2 关四步排序排好，然后点「解锁行动令」。'),
        act.hide('qr-p29-decree', 'none'),
        act.hide('qr-p29-confetti', 'none'),
        act.show('qr-p29-tip', 'rise'),
        act.audio('qr-audio-alert', false),
      ]),
    ]),
  ]);
  popOnClick(unlockBtn);

  const resetBtn = ghostButton({
    id: 'qr-p29-reset', name: '两关重来按钮', label: '两关重来', x: 480, y: 830, width: 220, height: 54,
    icon: 'refresh', iconPosition: 'left', fontSize: 19,
  });
  const resetGate = (): Action[] => [
    act.audio('qr-audio-click', false),
    act.setVar('qr_gate_quiz', ''),
    act.setVar('qr_gate_sort', ''),
    act.setVar('qr_gate_tip', gateTipDefault),
    act.hide('qr-p29-decree', 'none'),
    act.hide('qr-p29-confetti', 'none'),
    act.show('qr-p29-tip', 'none'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetGate());
  popOnClick(resetBtn);

  const { prev, next } = navButtons('qr-p29', 'qr-roadmap', 'qr-closing', '最后一页：课堂小结', 400);
  const navHint = t({
    id: 'qr-p29-nav-hint', name: '操作提示', x: 724, y: 950, width: 940, height: 34,
    text: '完成两关后点「解锁行动令」· 领取 Q4 行动清单 · 点「两关重来」或按 R 重做',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('qr-p29-footer', 29, '玩法⑧ 结业闯关');

  add(p, kick, num, title, lead, gateQuiz, gateSort, tipText, decree, confetti, unlockBtn, resetBtn, prev, next, navHint, footer);

  interact(p, 'pageEnter', [
    act.setVar('qr_gate_quiz', ''),
    act.setVar('qr_gate_sort', ''),
    act.setVar('qr_gate_tip', gateTipDefault),
    act.hide('qr-p29-decree', 'none'),
    act.hide('qr-p29-confetti', 'none'),
    act.show('qr-p29-tip', 'none'),
  ]);
  interact(p, 'keyDown', resetGate(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 560);
  enter(lead, 'fadeIn', 150);
  enter(gateQuiz, 'slideInLeft', 200, 620);
  enter(gateSort, 'slideInRight', 260, 620);
  enter(unlockBtn, 'zoomIn', 440, 560);
  enter(resetBtn, 'riseIn', 480);
  enter(tipText, 'riseIn', 520, 560);
  enter(prev, 'riseIn', 820);
  enter(next, 'zoomIn', 860);
  enter(navHint, 'fadeIn', 900);
  enter(footer, 'fadeIn', 940, 420);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一关是结业闯关，两关都通过，才能解锁 Q4 行动令。第 1 关选择题：Q4 增量预算被砍 20%，经营会推荐哪条方案？——“砍低效投放与行政，保住研发与客户成功”，也就是第 26 页的方案 B。第 2 关排序题：把 Q4 冲刺四步按正确顺序排好——先锁定目标（全年 2.6 亿元、Q4 7,600 万元），再拆到月与战役（2,400 / 2,550 / 2,650 万，三大战役），然后靠周例会与战役复盘推进，最后在 12 月 20 日年度复盘会收口并定稿 2027 规划。两关都答对后，点「解锁行动令」：会弹出 Q4 行动令卡片和彩带；如果有一关没过，下方提示会告诉你差在哪，也可以点「两关重来」或按 R 重做。',
    goal: '用一道选择题与一道排序题，检验对 Q4 冲刺方案取舍与四步拆解法的掌握程度。',
    points: [
      '第 1 关：预算被砍 20% 时选“砍低效投放与行政，保住研发与客户成功”（预计 7,480 万元、98.4%）。',
      '第 2 关顺序：锁定目标 → 拆到月与战役 → 周例会推进 → 年末复盘。',
      '两关全对后点「解锁行动令」：弹出 Q4 行动令卡片、彩带与成功提示音。',
      '任一关未过：提示条会指出差在哪；点「两关重来」或按 R 重置两关。',
    ],
    question: '结业闯关的四步顺序里，为什么“配上指标 / 周例会推进”要放在“拆到战役”之后？',
    answer: '没有拆解就没有可跟踪的指标与例会内容：先把目标拆到月与战役，才能定义每周看哪些过程指标（新增商机、签约、回款），例会才有议题，复盘才有依据。',
    operation: '完成左上角第 1 关选择题与右上角第 2 关排序题（均可重试）；点击「解锁行动令」查看是否通过（全对弹出 Q4 行动令与彩带）；点击「两关重来」或按 R 重置两关；按 F 全屏；点击「最后一页：课堂小结」继续。',
    transition: '恭喜通关！最后一页，我们把整堂课收成一页带走——Q3 复盘与 Q4 行动清单。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结 · 行动清单

function buildClosingPage(): Page {
  const p = page('qr-closing', '课堂小结 · 行动清单', { type: 'gradient', color: C.navyDeep, color2: '#143A56', angle: 135 });

  const halo = shape('ellipse', {
    id: 'qr-p30-halo', name: '结尾光晕装饰', x: 1160, y: 40, width: 700, height: 700,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 },
  });
  const sparkles = icon({
    id: 'qr-p30-sparkles', name: '结尾星光装饰', x: 1004, y: 176, width: 60, height: 60,
    icon: 'sparkles', color: C.gold, strokeWidth: 1.8,
  });

  const kick = t({
    id: 'qr-p30-kicker', name: '小结眉标', x: 120, y: 78, width: 900, height: 40, text: '季度复盘 · Q3 RECAP',
    style: { fontSize: 22, fontWeight: 700, color: C.gold, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum('qr-p30-num', 30, C.onDarkMuted);
  const title = t({
    id: 'qr-p30-title', name: '小结主标题', x: 120, y: 122, width: 940, height: 86, text: '一页带走：Q3 复盘与 Q4 行动清单',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 900, color: C.onDark, letterSpacing: 2, valign: 'middle', lineHeight: 1.2 },
  });
  const subtitle = t({
    id: 'qr-p30-subtitle', name: '小结副标题', x: 120, y: 214, width: 900, height: 36, text: '把结论变成动作，把动作变成习惯。',
    style: { fontSize: 22, fontWeight: 500, color: C.onDarkSoft, valign: 'middle' },
  });

  const recaps = [
    { title: '复盘 Q3：四个数字', body: '营收 6,840 万（+11.8%）· 毛利率 70.5% · 经营利润率 12.5% · NRR 106%' },
    { title: '拆解增长：收入桥与三把尺', body: '6,120 − 441 + 808 + 353 = 6,840；量、价、结构三把尺，最大拉动是增购 808 万。' },
    { title: '守好质量：留存、费用、现金', body: '费用率 58.0%（−3.0pct）· Rule of 40 合计 36.4% · DSO 62 天 · 交付周期 32 天。' },
    { title: '冲刺 Q4：目标、战役、预算', body: '7,600 万拆到 2,400 / 2,550 / 2,650 万；三大战役；预算被砍 20% 时选“砍低效、保核心”。' },
  ];
  const recapCards: GroupNode[] = recaps.map((item, i) =>
    group(
      [
        shape('roundRect', {
          id: `qr-p30-card-${i + 1}-bg`, name: `小结卡底板 ${i + 1}`, x: 0, y: 0, width: 900, height: 92, radius: 20,
          fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.navyLine, width: 1.5 },
        }),
        t({
          id: `qr-p30-card-${i + 1}-no`, name: `小结序号 ${i + 1}`, x: 22, y: 0, width: 62, height: 92, text: `0${i + 1}`,
          style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 800, color: C.gold, align: 'center', valign: 'middle' },
        }),
        t({
          id: `qr-p30-card-${i + 1}-title`, name: `小结标题 ${i + 1}`, x: 94, y: 12, width: 790, height: 34, text: item.title,
          style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle' },
        }),
        t({
          id: `qr-p30-card-${i + 1}-body`, name: `小结正文 ${i + 1}`, x: 94, y: 48, width: 790, height: 30, text: item.body,
          style: { fontSize: 16, fontWeight: 400, color: C.onDarkSoft, valign: 'middle' },
        }),
      ],
      { id: `qr-p30-card-${i + 1}`, name: `课堂小结卡 ${i + 1}`, x: 120, y: 272 + i * 104, width: 900, height: 92 },
    ),
  );

  const hero = img({
    id: 'qr-p30-hero', name: 'Q3→Q4 经营冲刺主视觉（复用）', x: 1080, y: 148, width: 720, height: 496,
    assetId: 'qr-asset-hero', fit: 'contain', radius: 30, border: { color: '#FFFFFF', width: 0 }, shadow: darkShadow,
    alt: '季度经营主视觉：Q1 至 Q4 营收柱形依次升高，金色箭头指向 Q4 目标 7,600 万元',
  });

  const restartBtn = goldButton({
    id: 'qr-p30-restart', name: '再学一遍按钮', label: '再学一遍', x: 120, y: 700, width: 240, height: 60,
    icon: 'refresh', iconPosition: 'left', fontSize: 21,
  });
  interact(restartBtn, 'click', [act.audio('qr-audio-click', false), act.restart()]);
  popOnClick(restartBtn);

  const coverBtn = darkGhostButton({
    id: 'qr-p30-cover', name: '回到封面按钮', label: '回到封面', x: 376, y: 702, width: 220, height: 56,
    icon: 'home', iconPosition: 'left', fontSize: 19,
  });
  interact(coverBtn, 'click', [act.audio('qr-audio-click', false), act.goto('qr-cover')]);
  popOnClick(coverBtn);

  const celebrateBtn = darkGhostButton({
    id: 'qr-p30-celebrate', name: '点亮庆祝按钮', label: '点亮庆祝', x: 612, y: 702, width: 220, height: 56,
    icon: 'sparkles', iconPosition: 'left', fontSize: 19,
  });
  interact(celebrateBtn, 'click', [
    act.audio('qr-audio-click', false),
    act.show('qr-p30-confetti', 'none'),
    act.show('qr-p30-fireflies', 'none'),
    act.audio('qr-audio-success', false),
  ]);
  popOnClick(celebrateBtn);

  const fullBtn = darkGhostButton({
    id: 'qr-p30-full', name: '全屏按钮', label: '全屏', x: 848, y: 702, width: 160, height: 56,
    icon: 'monitor', iconPosition: 'left', fontSize: 19,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  popOnClick(fullBtn);

  const planGroup = group(
    [
      shape('roundRect', {
        id: 'qr-p30-plan-bg', name: '行动清单底板', x: 0, y: 0, width: 1680, height: 124, radius: 24,
        fill: { type: 'solid', color: C.navyCard }, stroke: { color: C.navyLine, width: 1.5 },
      }),
      icon({ id: 'qr-p30-plan-icon', name: '行动清单图标', x: 24, y: 22, width: 44, height: 44, icon: 'check', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1F4F70' }, radius: 12 }),
      t({ id: 'qr-p30-plan-title', name: '行动清单标题', x: 82, y: 14, width: 800, height: 34, text: '行动清单 · 今晚就能开始', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle' } }),
      t({
        id: 'qr-p30-plan-body', name: '行动清单正文', x: 82, y: 52, width: 1570, height: 62,
        text: '① 明天上午核对 Top 30 客户的续约到期日；② 把 7,600 万拆成你负责的月度数字，写在周报第一行；③ 周五 17:00 前发出第一份 Q4 冲刺周报；④ 在日历里锁定 12 月 20 日年度复盘会。',
        style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'qr-p30-plan', name: '行动清单面板', x: 120, y: 786, width: 1680, height: 124 },
  );

  const confetti = effect({
    id: 'qr-p30-confetti', name: '结课庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.navy, C.teal, C.coral, C.sky], count: 70, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const fireflies = effect({
    id: 'qr-p30-fireflies', name: '结课萤火光点', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'fireflies', colors: [C.gold, '#FFE29A', '#FFF3CF'], count: 26, speed: 0.9, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const footer = t({
    id: 'qr-p30-footer', name: '页脚', x: 120, y: 1006, width: 1680, height: 26,
    text: '季度经营分析：Q3 复盘与 Q4 冲刺 · 30 / 30 · 课堂小结 · 全篇为教学示例数据',
    style: { fontSize: 16, color: C.onDarkMuted, letterSpacing: 1, valign: 'middle' },
  });

  add(
    p, halo, sparkles, kick, num, title, subtitle, ...recapCards, hero, restartBtn, coverBtn, celebrateBtn,
    fullBtn, planGroup, confetti, fireflies, footer,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.audio('qr-audio-click', false), act.restart()], { key: 'r' });

  enter(kick, 'riseIn', 0);
  enter(num, 'fadeIn', 60);
  enter(title, 'riseIn', 80, 620);
  enter(subtitle, 'fadeIn', 160);
  recapCards.forEach((card, i) => enter(card, 'riseIn', 220 + i * 70, 520));
  enter(hero, 'zoomIn', 300, 680);
  enter(restartBtn, 'zoomIn', 520);
  enter(coverBtn, 'riseIn', 560);
  enter(celebrateBtn, 'riseIn', 600);
  enter(fullBtn, 'riseIn', 640);
  enter(planGroup, 'riseIn', 700, 560);
  enter(footer, 'fadeIn', 860, 420);
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(sparkles, 'float', { startMode: 'delay', delay: 300, duration: 3600 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后用 2 分钟收个尾。本课共 30 页，大约 60 分钟，我们从 Q3 的四个数字出发，走过收入桥、增长三把尺、客户留存、费用纪律、回款与交付，最后把 7,600 万拆到月、到战役、到预算，再排成 90 天路线图。请大家一起读左边四条带走：第一，复盘 Q3 的四个数字——营收 6,840 万、毛利率 70.5%、经营利润率 12.5%、NRR 106%；第二，拆解增长用收入桥和三把尺，最大拉动是增购 808 万；第三，守好质量——费用率 58.0%、Rule of 40 合计 36.4%、DSO 62 天、交付周期 32 天；第四，冲刺 Q4——7,600 万拆到 2,400 / 2,550 / 2,650 万，三大战役，预算被砍 20% 时选“砍低效、保核心”。下方是今晚就能开始的行动清单。可以点「点亮庆祝」放一次彩带，点「再学一遍」重温全课。',
    goal: '把 30 页的内容收成一页带走：四段结论 + 一份今晚就能开始的行动清单。',
    points: [
      '复盘 Q3：营收 6,840 万（+11.8%）、毛利率 70.5%、经营利润率 12.5%、NRR 106%。',
      '拆解增长：收入桥 6,120 − 441 + 808 + 353 = 6,840；量、价、结构三把尺。',
      '守好质量：费用率 58.0%（−3.0pct）、Rule of 40 36.4%、DSO 62 天、交付周期 32 天。',
      '冲刺 Q4：7,600 万拆到月、三大战役、预算取舍“砍低效、保核心”、90 天三阶段 Gate 评审。',
    ],
    question: '回到岗位，今天下班前你能完成的最小一步是什么？',
    answer: '任选其一：核对 Top 30 客户续约到期日；把 7,600 万中属于自己负责的月度数字写进周报第一行；把 12 月 20 日年度复盘会锁进日历；或周五 17:00 前发出第一份 Q4 冲刺周报。',
    operation: '点击「再学一遍」或按 R 从封面重新开始；点击「回到封面」回到第 1 页；点击「点亮庆祝」播放彩带与萤火光点；点击「全屏」或按 F 进入全屏演示；阅读四条课堂小结与下方行动清单。',
    transition: '全课结束。感谢参与，祝 Q4 冲刺顺利——我们 12 月 20 日年度复盘会见。',
  });
  return p;
}

// ---------------------------------------------------------------- 六个章节过场配置

const CHAPTERS: ChapterSpec[] = [
  {
    id: 'qr-ch1',
    name: '第01章 开篇：读懂这一季',
    index: 2,
    displayIndex: '01',
    kickerText: '开篇 · 读懂这一季',
    title: '开篇：读懂这一季',
    subtitle: '议程、目标与 Q3 经营全景',
    desc: '先看全景：Q3 营收、利润、客户与现金四个维度一次看全，带着问题进入复盘。',
    tasks: [
      { iconName: 'target', text: '读懂本课目标与六个章节的学习路线图' },
      { iconName: 'chartPie', text: '用四个 KPI 速览 Q3 经营全景与年度进度' },
      { iconName: 'zap', text: '玩「打地鼠算账」认识收入、成本与费用的关系' },
    ],
    hotspots: [
      {
        id: 'qr-ch1-hs-1', label: '本课目标', color: C.gold,
        tip: '本课目标：用 30 页、约 60 分钟完成 Q3 复盘与 Q4 冲刺推演——读懂 Q3 四个关键数字、完成 4 个互动闯关、解锁 Q4 行动令。',
      },
      {
        id: 'qr-ch1-hs-2', label: '学习路线', color: C.teal,
        tip: '六个章节：01 开篇读懂这一季 → 02 拆解增长 → 03 经营质量 → 04 Q4 冲刺 → 05 风险与保障 → 06 最后一公里；共 8 个互动玩法穿插其中。',
      },
      {
        id: 'qr-ch1-hs-3', label: '互动玩法', color: C.sky,
        tip: '8 个玩法：打地鼠算账、Q4 情景推演、回款闯关、术语翻牌配对、限时快问快答、预算分配投票、情景决策分支、结业闯关；答对计分，答错可重试并看三级提示。',
      },
    ],
    ctaLabel: '开始第 01 章：读懂这一季',
    ctaTarget: 'qr-dashboard',
    skipLabel: '直达玩法① 打地鼠算账',
    skipTarget: 'qr-whack',
    footerLabel: '第 01 章 · 开篇',
    notes: {
      script:
        '进入第 01 章，先看全局。这一章只做三件事：第一，明确本课目标——用 30 页、约 60 分钟完成一次完整的 Q3 复盘与 Q4 冲刺推演，右上角「本章三件事」写得清清楚楚；第二，用一页仪表盘速览 Q3 经营全景：营收 6,840 万元、毛利率 70.5%、经营利润率 12.5%、NRR 106%，并可切换看全年进度；第三，玩「打地鼠算账」，在 7 组洞里找出该敲的数字，认识收入、成本、费用之间的关系。请同学们先点下方三个导读热点：「本课目标」说明学完能做什么，「学习路线」展示六个章节的顺序，「互动玩法」列出全课 8 个玩法。然后点「开始第 01 章：读懂这一季」或按数字键 1 进入第 3 页；也可以点「直达玩法① 打地鼠算账」或按 2 直接去玩。',
      goal: '明确本课目标与学习路线，带着“Q3 做对了什么、Q4 怎么打”两个问题进入全课。',
      points: [
        '本课目标：读懂 Q3 四个关键数字、完成 4 个互动闯关、解锁 Q4 行动令。',
        '学习路线：经营全景 → 拆解增长 → 经营质量 → Q4 目标 → 风险与资源 → 90 天路线。',
        '8 个互动玩法：打地鼠算账、情景推演、回款闯关、术语配对、限时快问快答、预算投票、情景决策、结业闯关。',
      ],
      question: '如果只能用一个数字代表 Q3，你选哪一个：6,840 万营收、70.5% 毛利率、12.5% 经营利润率，还是 106% NRR？',
      answer: '没有标准答案：营收看规模、毛利率看产品力、经营利润率看效率、NRR 看客户质量。接下来五章会逐一拆开这四个数字，学完再回来重新选一次。',
      operation: '点击下方三个热点查看导读；点击「开始第 01 章：读懂这一季」或按数字键 1 进入第 3 页；点击「直达玩法① 打地鼠算账」或按数字键 2 直接去玩；按 F 全屏。',
      transition: '目标清楚了，先把 Q3 的成绩单摊开——Q3 经营全景。',
    },
  },
  {
    id: 'qr-ch2',
    name: '第02章 拆解增长：收入桥',
    index: 7,
    displayIndex: '02',
    kickerText: '拆解增长 · 收入桥',
    title: '拆解增长：收入桥',
    subtitle: '量价结构、场景推演与区域版图',
    desc: '720 万净增量从哪里来？用收入桥、增长三把尺、情景推演与区域漏斗，把增长拆到可管理的颗粒度。',
    tasks: [
      { iconName: 'layers', text: '用收入桥拆出流失、增购与新签三股力量' },
      { iconName: 'settings', text: '拖滑块做 Q4 情景推演，判断冲刺、基准、保底三档' },
      { iconName: 'globe', text: '看五大区域版图与 4,200 条线索的销售漏斗' },
    ],
    hotspots: [
      {
        id: 'qr-ch2-hs-1', label: '收入桥', color: C.gold,
        tip: '收入桥：Q2 的 6,120 万，减流失 441 万、加增购 808 万、加新签 353 万，等于 Q3 的 6,840 万；还配一段 Python 代码做校验。',
      },
      {
        id: 'qr-ch2-hs-2', label: '情景推演', color: C.navy,
        tip: '玩法②：拖动“Q4 新签客户数”滑块（80–140 家），看预测营收与达成率实时变化，再点「按当前假设推演」判断冲刺 / 基准 / 保底三档。',
      },
      {
        id: 'qr-ch2-hs-3', label: '区域漏斗', color: C.sky,
        tip: '区域版图：华东 43.0% 守基本盘、华南 +14.7% 领跑增速；销售漏斗：线索 4,200 → SQL 1,260 → 商机 380 → 新签 104。',
      },
    ],
    ctaLabel: '进入第 02 章：拆解增长',
    ctaTarget: 'qr-bridge',
    skipLabel: '直达玩法② 情景推演',
    skipTarget: 'qr-simulator',
    footerLabel: '第 02 章 · 拆解增长',
    notes: {
      script:
        '进入第 02 章「拆解增长：收入桥」。Q3 营收 6,840 万，比 Q2 多了 720 万。这 720 万从哪里来？这一章用四个工具把它拆开：一是收入桥——流失 441 万、增购 808 万、新签 353 万，还可以用一段 Python 代码校验；二是增长三把尺——量、价、结构，看看哪把尺子贡献最大；三是「Q4 情景推演」玩法——拖动新签客户数滑块，看营收与目标达成率的实时变化；四是区域版图与销售漏斗——五大区域谁在领跑、4,200 条线索怎么变成 104 家新签。请同学们先点下方三个热点：「收入桥」告诉你 6,120 与 6,840 之间差了什么，「情景推演」说明滑块怎么玩，「区域漏斗」提示区域与漏斗的看点。然后点「进入第 02 章：拆解增长」或按 1 进入第 8 页，或按 2 直接去玩情景推演。',
      goal: '带着“720 万净增量从哪来”的问题进入第 02 章，知道本章的四个分析工具。',
      points: [
        '收入桥：6,120 − 441（流失）+ 808（增购）+ 353（新签）= 6,840 万元。',
        '三把尺：量（客户数）、价（ARPU）、结构（高毛利业务占比）。',
        '互动玩法②：拖动滑块做 Q4 情景推演，判断冲刺 / 基准 / 保底三档。',
        '区域与漏斗：五大区域、四层销售漏斗与获客效率。',
      ],
      question: '猜一猜：720 万净增量里，新签客户、存量增购、流失各是多少？哪一个最大？',
      answer: '增购 808 万最大，新签 353 万，流失 −441 万。具体算法在第 8 页收入桥揭晓。',
      operation: '点击下方三个热点查看导读；点击「进入第 02 章：拆解增长」或按数字键 1 进入第 8 页；点击「直达玩法② 情景推演」或按数字键 2 直接去玩；按 F 全屏。',
      transition: '带着问题，先把收入桥搭起来——6,120 万是怎么走到 6,840 万的。',
    },
  },
  {
    id: 'qr-ch3',
    name: '第03章 经营质量：客户与效率',
    index: 13,
    displayIndex: '03',
    kickerText: '经营质量 · 客户与效率',
    title: '经营质量：客户与效率',
    subtitle: '留存、费用、回款与交付效率',
    desc: '增长要经得起质量检验：NRR 106% 靠什么拉回？58% 的费用率怎么花？回款与交付怎样提速？',
    tasks: [
      { iconName: 'heart', text: '拆解 NRR 106% 的两股力量，做一道留存小题' },
      { iconName: 'chartPie', text: '读懂费用结构、费用率 58% 与 Rule of 40' },
      { iconName: 'clock', text: '玩回款闯关把 DSO 压到 50 天，再用翻牌记住 6 个术语' },
    ],
    hotspots: [
      {
        id: 'qr-ch3-hs-1', label: '客户留存', color: C.gold,
        tip: '客户留存：NRR 从 Q2 的 98% 拉回 106%，靠流失收窄（7.6% → 7.2%）和增购放大（808 万、13.2%）；NPS 52、续约率 92%。',
      },
      {
        id: 'qr-ch3-hs-2', label: '费用纪律', color: C.teal,
        tip: '费用纪律：经营费用 3,967 万元、费用率 58.0%（Q2 61.0%）；Rule of 40 = 23.9% + 12.5% = 36.4%，Q4 目标 39.0%。',
      },
      {
        id: 'qr-ch3-hs-3', label: '回款与交付', color: C.sky,
        tip: '现金与交付：回款率 91%、DSO 62 天（Q4 目标 ≤ 50 天）；交付周期 45 → 32 天、响应时长 4.2h → 2.6h、一次解决率 86%。',
      },
    ],
    ctaLabel: '进入第 03 章：经营质量',
    ctaTarget: 'qr-retention',
    skipLabel: '直达玩法③ 回款闯关',
    skipTarget: 'qr-cash',
    footerLabel: '第 03 章 · 经营质量',
    notes: {
      script:
        '进入第 03 章「经营质量：客户与效率」。收入增长好看，但要经得起质量检验。这一章回答四个问题：第一，客户留不留得住？NRR 从 Q2 的 98% 拉回 106%，靠的是流失收窄和增购放大两股力量，还有 NPS 52、续约率 92% 作证；第二，费用花得值不值？经营费用 3,967 万、费用率 58.0%，降了 3 个百分点，Rule of 40 合计 36.4%，离 40% 的健康线还差 3.6 个点；第三，现金收得回来吗？回款率 91%、DSO 62 天，还有「回款闯关」玩法让你亲手把回款四步排序；第四，交付快不快？交付周期 45 → 32 天，响应时长 4.2h → 2.6h，最后还有「术语翻牌配对」帮你把 NRR、GRR、CAC、OPM、DSO 一次记牢。点下方三个热点看导读，再点「进入第 03 章：经营质量」或按 1 开始。',
      goal: '带着“增长质量看哪几个指标”的问题进入第 03 章，知道留存、费用、回款、交付四块内容。',
      points: [
        '客户留存：NRR 106%（Q2 98%）、GRR 92.8%、NPS 52、续约率 92%。',
        '费用纪律：费用率 58.0%（−3.0pct）、Rule of 40 合计 36.4%。',
        '回款与交付：回款率 91%、DSO 62 天（Q4 目标 50 天）、交付周期 45 → 32 天。',
        '互动玩法③④：回款闯关、术语翻牌配对。',
      ],
      question: '如果毛利率和 NRR 只能保一个，你保哪个？为什么？',
      answer: '两者其实可以兼得：高毛利的 SaaS 与数据增值业务占比提升（68.6%）既拉高毛利率，又带动增购与 NRR；关键是别用低价换续约，也别为保毛利砍掉客户成功投入。',
      operation: '点击下方三个热点查看导读；点击「进入第 03 章：经营质量」或按数字键 1 进入第 14 页；点击「直达玩法③ 回款闯关」或按数字键 2 直接进入玩法；按 F 全屏。',
      transition: '质量守住之后，进入第 04 章，把 Q4 的 7,600 万目标拆开。',
    },
  },
  {
    id: 'qr-ch4',
    name: '第04章 Q4 冲刺：目标拆解',
    index: 19,
    displayIndex: '04',
    kickerText: 'Q4 冲刺 · 目标拆解',
    title: 'Q4 冲刺：目标拆解',
    subtitle: '把 7,600 万拆到月、到战役、到人',
    desc: '目标不是喊出来的：把 7,600 万拆到 13 周、三场战役与四块预算，再看限时快问快答与预算投票。',
    tasks: [
      { iconName: 'calendar', text: '用四步拆解法把 7,600 万拆到月、战役与指标' },
      { iconName: 'clock', text: '60 秒限时快问快答检验 Q4 冲刺算术' },
      { iconName: 'users', text: '认识三大战役责任人，再投票分 1,500 万预算' },
    ],
    hotspots: [
      {
        id: 'qr-ch4-hs-1', label: '目标拆解', color: C.gold,
        tip: '四步拆解：定目标（全年 2.6 亿、Q4 7,600 万）→ 拆到月（2,400 / 2,550 / 2,650 万，新签 36 / 40 / 44 家）→ 落到战役 → 配上指标。',
      },
      {
        id: 'qr-ch4-hs-2', label: '三大战役', color: C.teal,
        tip: '鲲鹏计划（大客户 3,200 万，陈屿）、燎原计划（华南与渠道 2,600 万，林知夏）、提效计划（AI 与交付约 1,800 万，周明）；周二到周四分别复盘。',
      },
      {
        id: 'qr-ch4-hs-3', label: '预算投票', color: C.sky,
        tip: '玩法⑥：1,500 万增量预算建议按 40% / 30% / 18% / 12% 分配——研发 600 万、销售与市场 450 万、客户成功 270 万、组织与人才 180 万。',
      },
    ],
    ctaLabel: '进入第 04 章：Q4 冲刺',
    ctaTarget: 'qr-q4-plan',
    skipLabel: '直达玩法⑤ 限时快问快答',
    skipTarget: 'qr-quiz-sprint',
    footerLabel: '第 04 章 · Q4 冲刺',
    notes: {
      script:
        '进入第 04 章「Q4 冲刺：目标拆解」。前面三章是复盘，从这一章开始是冲刺。这一章要做三件事：第一，用四步拆解法把 7,600 万拆到月、到战役、到指标——10 月 2,400 万、11 月 2,550 万、12 月 2,650 万，新签 36、40、44 家共 120 家，并用 Python 的 assert 校验目标一致性；第二，玩「限时快问快答」——60 秒完成一道环比选择题和一道月度填空；第三，认识三大战役（鲲鹏计划打大客户、燎原计划打华南与渠道、提效计划打 AI 与交付）及各自的负责人、目标与周复盘节拍，最后再玩「预算分配投票」，给 1,500 万增量预算的四个方向拉票。点下方三个热点了解导读，再点「进入第 04 章：Q4 冲刺」。',
      goal: '带着“7,600 万怎么拆到月、到战役、到预算”的问题进入第 04 章。',
      points: [
        '四步拆解：定目标 → 拆到月 → 落到战役 → 配上指标。',
        '月度：2,400 / 2,550 / 2,650 万，新签 36 / 40 / 44 家，合计 120 家。',
        '三大战役：鲲鹏 3,200 万、燎原 2,600 万、提效间接贡献约 1,800 万。',
        '互动玩法⑤⑥：限时快问快答、预算分配投票。',
      ],
      question: '7,600 万要拆到 13 周，你会先定“月目标”还是先定“战役”？',
      answer: '先定月目标，再把目标落到战役：月度目标是“数”，战役是“事”与“人”；数先定，才知道三场战役各背多少。第 20 页的四步拆解就是这个顺序。',
      operation: '点击下方三个热点查看导读；点击「进入第 04 章：Q4 冲刺」或按数字键 1 进入第 20 页；点击「直达玩法⑤ 限时快问快答」或按数字键 2 直接去玩；按 F 全屏。',
      transition: '目标拆清了，接下来看 Q4 路上的风险与资源取舍——第 05 章。',
    },
  },
  {
    id: 'qr-ch5',
    name: '第05章 风险与资源保障',
    index: 24,
    displayIndex: '05',
    kickerText: '风险与资源 · 底线思维',
    title: '风险与资源保障',
    subtitle: '风险雷达、情景决策与资源取舍',
    desc: 'Q4 不会一帆风顺：用风险雷达盯住五项预警，用情景决策练习“预算被砍 20%”时的取舍。',
    tasks: [
      { iconName: 'shield', text: '用风险雷达识别五项关键预警指标' },
      { iconName: 'link', text: '把风险信号与 Q4 应对动作连上线，翻牌看预案' },
      { iconName: 'zap', text: '做情景决策：预算被砍 20% 时选哪套方案' },
    ],
    hotspots: [
      {
        id: 'qr-ch5-hs-1', label: '风险雷达', color: C.gold,
        tip: '五项预警：大客户集中度 28%（预警线 30%）、DSO 62 天（预警线 70 天）、解决方案毛利率 45%、核心岗位到岗率 88%、Top 10 中 2 家 12 月到期续约风险。',
      },
      {
        id: 'qr-ch5-hs-2', label: '情景决策', color: C.coral,
        tip: '情景：Q4 增量预算被压缩 20%（1,500 万 → 1,200 万）；三个方案 A 等比削减、B 砍低效保核心、C 砍研发与客户成功，推演结果分别是 7,100 万 / 7,480 万 / 7,200 万。',
      },
      {
        id: 'qr-ch5-hs-3', label: '资源取舍', color: C.sky,
        tip: '取舍原则：优先压缩低效投放与行政，保住决定 NRR 与交付周期的研发与客户成功投入；推荐方案 B（7,480 万、98.4%）。',
      },
    ],
    ctaLabel: '进入第 05 章：风险与保障',
    ctaTarget: 'qr-risks',
    skipLabel: '直达玩法⑦ 情景决策',
    skipTarget: 'qr-branch',
    footerLabel: '第 05 章 · 风险保障',
    notes: {
      script:
        '进入第 05 章「风险与资源保障」。Q4 不会一帆风顺，所以这一章讲底线思维。第一件事，用风险雷达盯住五项预警：大客户集中度 28%（预警线 30%）、回款周期 62 天（预警线 70 天）、解决方案毛利率 45%（目标 48%）、核心岗位到岗率 88%（底线 95%）、以及 Top 10 中 2 家 12 月到期合同的续约风险。第二件事，做「风险信号连线配对」：把每个风险信号连到对应的 Q4 应对动作，再翻两张卡看“三条腿走路”和“回款三道闸”的预案。第三件事，玩「情景决策分支」：假设 11 月预算被砍 20%（1,500 万 → 1,200 万），在 A 等比削减、B 砍低效保核心、C 砍研发与客户成功三个方案中选一个，看推演结果——B 方案预计营收 7,480 万、达成率 98.4%，是经营会推荐。点下方热点后点「进入第 05 章：风险与保障」或按 1 开始。',
      goal: '带着“Q4 最可能在哪里翻车、预算被砍怎么办”的问题进入第 05 章。',
      points: [
        '五项预警：大客户集中度 28%、DSO 62 天、解决方案毛利率 45%、到岗率 88%、Top 10 续约风险。',
        '风险预案：大客户“三条腿走路”、回款“三道闸”。',
        '情景决策：预算被砍 20% 时，选“砍低效、保核心”（预计 7,480 万、98.4%）。',
        '互动玩法⑦：风险连线配对 + 情景决策分支。',
      ],
      question: '预警线是提前定好，还是出事后再说？为什么？',
      answer: '必须提前定好并在每周例会复核：例如大客户占比 ≥ 30%、回款率 < 95%、到岗率 < 95% 就触发预案；事前约定能避免“等到有感觉时已经来不及”。',
      operation: '点击下方三个热点查看导读；点击「进入第 05 章：风险与保障」或按数字键 1 进入第 25 页；点击「直达玩法⑦ 情景决策」或按数字键 2 直接去玩；按 F 全屏。',
      transition: '风险想清楚了，进入最后一章，把 Q4 排成 90 天路线图并完成结业闯关。',
    },
  },
  {
    id: 'qr-ch6',
    name: '第06章 最后一公里：90 天路线',
    index: 27,
    displayIndex: '06',
    kickerText: '最后一公里 · 90 天路线',
    title: '最后一公里：90 天路线',
    subtitle: '路线图、结业闯关与行动清单',
    desc: '10 月打基础、11 月放大招、12 月收好官：走过 90 天路线图，完成结业闯关，带走一页行动清单。',
    tasks: [
      { iconName: 'calendar', text: '看 90 天路线图三阶段与阶段交付物' },
      { iconName: 'trophy', text: '完成结业闯关两关，解锁 Q4 行动令' },
      { iconName: 'check', text: '带走课堂小结与今晚就能开始的行动清单' },
    ],
    hotspots: [
      {
        id: 'qr-ch6-hs-1', label: '90 天路线', color: C.gold,
        tip: '90 天三阶段：10 月打基础（第 1–4 周）、11 月放大招（第 5–8 周）、12 月收好官（第 9–13 周）；每阶段最后一周做 Gate 评审。',
      },
      {
        id: 'qr-ch6-hs-2', label: '结业闯关', color: C.teal,
        tip: '玩法⑧：第 1 关选择题（预算被砍 20% 选“砍低效、保核心”）+ 第 2 关排序（锁定目标 → 拆到月与战役 → 周例会推进 → 年末复盘），全对解锁 Q4 行动令。',
      },
      {
        id: 'qr-ch6-hs-3', label: '行动清单', color: C.sky,
        tip: '最后一页的行动清单：核对 Top 30 续约到期日、把 7,600 万写进周报第一行、周五 17:00 发第一份 Q4 周报、锁定 12 月 20 日年度复盘会。',
      },
    ],
    ctaLabel: '进入第 06 章：90 天路线',
    ctaTarget: 'qr-roadmap',
    skipLabel: '直达玩法⑧ 结业闯关',
    skipTarget: 'qr-final-challenge',
    footerLabel: '第 06 章 · 最后一公里',
    notes: {
      script:
        '进入最后一章「最后一公里：90 天路线」。这一章只有三件事：第一，看 90 天路线图——10 月打基础（第 1–4 周：Top 30 续约盘点、华南伙伴签约 6 家、AI 助手全员培训）、11 月放大招（第 5–8 周：两场高管闭门会、广州深圳行业沙龙、双十一增购）、12 月收好官（第 9–13 周：大单收口、回款冲刺 95%、12 月 20 日年度复盘会）；每个阶段最后一周做一次 Gate 评审。第二，完成「结业闯关」两关——一道选择题（预算被砍 20% 选哪条方案）和一道排序题（冲刺四步），两关全对就能点「解锁行动令」领取 Q4 行动清单。第三，最后一页把整堂课收成一页带走：四段结论加一份今晚就能开始的行动清单。点下方三个热点，再点「进入第 06 章：90 天路线」或按 1 开始最后一程。',
      goal: '带着“90 天怎么排、结业闯关考什么、今天能开始做什么”的问题进入第 06 章。',
      points: [
        '90 天三阶段：10 月打基础、11 月放大招、12 月收好官，每阶段末做 Gate 评审。',
        '阶段交付：10 月伙伴 6 家 / AI 渗透 45%；11 月新签 40 家 / 增购 500 万；12 月营收 7,600 万 / DSO ≤ 50 天。',
        '结业闯关：选择题（砍低效、保核心）+ 排序题（锁定目标 → 拆解 → 周例会 → 年末复盘）。',
        '互动玩法⑧：结业闯关，解锁 Q4 行动令。',
      ],
      question: '90 天路线里，哪一周最关键？',
      answer: '第 1 周最关键：10 月第一周把 Top 30 续约盘点与目标拆解做完，后面的放大招与收好官才有依据；同时第 13 周（12 月 20 日前后）的复盘会要提前锁进日历。',
      operation: '点击下方三个热点查看导读；点击「进入第 06 章：90 天路线」或按数字键 1 进入第 28 页；点击「直达玩法⑧ 结业闯关」或按数字键 2 直接去通关；按 F 全屏。',
      transition: '最后一程，先把 90 天路线图铺开。',
    },
  },
];

// ---------------------------------------------------------------- 模板入口

/**
 * 季度经营分析：Q3 复盘与 Q4 冲刺
 * 30 页 · 1920×1080 · 约 60 分钟 · 6 个章节过场 · 8 个互动玩法 · 8 枚徽章 · 7 个学习路径节点
 */
export function createQuarterlyReviewTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildChapterPage(CHAPTERS[0]),
    buildDashboardPage(),
    buildWhackPage(),
    buildTrendPage(),
    buildStructurePage(),
    buildChapterPage(CHAPTERS[1]),
    buildBridgePage(),
    buildGrowthRulersPage(),
    buildSimulatorPage(),
    buildRegionPage(),
    buildFunnelPage(),
    buildChapterPage(CHAPTERS[2]),
    buildRetentionPage(),
    buildExpensePage(),
    buildCashPage(),
    buildDeliveryPage(),
    buildTermsPage(),
    buildChapterPage(CHAPTERS[3]),
    buildQ4PlanPage(),
    buildQuizSprintPage(),
    buildCampaignsPage(),
    buildBudgetVotePage(),
    buildChapterPage(CHAPTERS[4]),
    buildRisksPage(),
    buildBranchPage(),
    buildChapterPage(CHAPTERS[5]),
    buildRoadmapPage(),
    buildFinalChallengePage(),
    buildClosingPage(),
  ];

  const project = makeProject({
    name: '季度经营分析：Q3 复盘与 Q4 冲刺',
    description:
      '30 页商业汇报互动模板：以「澄明科技」2026 年 Q3 经营分析会为情境，用一页仪表盘、收入桥、增长三把尺、客户留存、费用纪律、回款与交付、Q4 目标拆解与三大战役，把 Q3 复盘与 Q4 冲刺讲成 8 个互动玩法（打地鼠算账、情景推演、回款闯关、术语配对、限时快问快答、预算投票、情景决策、结业闯关）；数据均为教学示例，可替换为真实经营数据。',
    templateId: 'quarterly-review',
    pages,
    variables: vars(
      ['qr_kpi_focus', ''],
      ['qr_whack_hits', '0'],
      ['qr_bridge_blank', ''],
      ['qr_ruler_step', '0'],
      ['qr_ruler_quiz', ''],
      ['qr_q4_new', '120'],
      ['qr_scenario', '基准档 · 接近目标'],
      ['qr_region_name', '华东 · 基本盘 43.0%'],
      ['qr_region_body', 'Q3 收入 2,940 万元，环比 +12.6%；上海、杭州两家大客户增购 420 万元。Q4 重点：Top 30 客户续约与增购，守住基本盘。'],
      ['qr_retention_quiz', ''],
      ['qr_expense_note', '点击上方任一杠杆，查看它对费用率、收入与利润的影响。'],
      ['qr_cash_sort', ''],
      ['qr_milestone_step', '0'],
      ['qr_term_matched', '0'],
      ['qr_term_pick', ''],
      ['qr_term_pick_name', '先点左侧术语，再点右侧定义卡'],
      ['qr_q4_step', '0'],
      ['qr_sprint_quiz', ''],
      ['qr_sprint_blank', ''],
      ['qr_vote_pick', ''],
      ['qr_vote_rd', '0'],
      ['qr_vote_gtm', '0'],
      ['qr_vote_cs', '0'],
      ['qr_vote_hr', '0'],
      ['qr_vote_focus', '四个方向建议配比 40% / 30% / 18% / 12%：先保研发与客户成功，再投可归因的销售增长。'],
      ['qr_vote_total', '0'],
      ['qr_vote_conclusion', '结论区：完成投票后点击「宣布经营会结论」，查看最终分配方案与理由。'],
      ['qr_risk_match', ''],
      ['qr_branch_choice', ''],
      ['qr_branch_outcome', '点击上方任一方案按钮，查看推演结果与经营会建议。'],
      ['qr_road_step', '0'],
      ['qr_gate_quiz', ''],
      ['qr_gate_sort', ''],
      ['qr_gate_tip', '完成两关并全部答对后，点击「解锁行动令」领取 Q4 行动清单。'],
    ),
    assets: [
      svgAsset({ id: 'qr-asset-hero', name: 'Q3→Q4 经营冲刺主视觉.svg', svg: HERO_ART_SVG, width: 900, height: 620 }),
      svgAsset({ id: 'qr-asset-roadmap', name: '90 天冲刺路线图.svg', svg: ROADMAP_ART_SVG, width: 900, height: 360 }),
      chimeAsset({ id: 'qr-audio-chime', name: '提示音 · 双音铃声.wav', variant: 'chime' }),
      chimeAsset({ id: 'qr-audio-success', name: '提示音 · 通关成功.wav', variant: 'success' }),
      chimeAsset({ id: 'qr-audio-click', name: '提示音 · 轻点击.wav', variant: 'click' }),
      chimeAsset({ id: 'qr-audio-sparkle', name: '提示音 · 星光揭晓.wav', variant: 'sparkle' }),
      chimeAsset({ id: 'qr-audio-alert', name: '提示音 · 警示提醒.wav', variant: 'alert' }),
    ],
  });

  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('qr-badge-streak', '复盘先锋', '连续 2 题首答正确', 'briefcase', { kind: 'firstTryStreak', count: 2 }),
      badge('qr-badge-accuracy', '数据验真', '首答正确率 ≥ 80%（至少 3 题）', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('qr-badge-nohint', '零提示尖兵', '至少 4 题全程未用提示', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('qr-badge-combo', '连击达人', '最高连对 3 题', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('qr-badge-retry', '纠偏能手', '答错后成功订正 1 题', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('qr-badge-score', '经营算手', '累计得分 ≥ 400 分', 'target', { kind: 'scoreAtLeast', points: 400 }),
      badge('qr-badge-level', '冲刺参谋', '达到等级 2', 'chartLine', { kind: 'levelAtLeast', level: 2 }),
      badge('qr-badge-all', 'Q4 操盘手', '完成全部学习内容', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-qr-1', '经营全景', 'qr-dashboard'),
      pathNode('lp-qr-2', '拆解增长', 'qr-bridge'),
      pathNode('lp-qr-3', '经营质量', 'qr-retention'),
      pathNode('lp-qr-4', '术语配对', 'qr-terms'),
      pathNode('lp-qr-5', 'Q4 目标', 'qr-q4-plan'),
      pathNode('lp-qr-6', '预算投票', 'qr-budget-vote'),
      pathNode('lp-qr-7', '结业闯关', 'qr-final-challenge'),
    ],
    chapters: {
      'qr-ch1': { index: '01', total: '06', title: '开篇：读懂这一季', subtitle: '议程、目标与 Q3 经营全景' },
      'qr-ch2': { index: '02', total: '06', title: '拆解增长：收入桥', subtitle: '量价结构、场景推演与区域版图' },
      'qr-ch3': { index: '03', total: '06', title: '经营质量：客户与效率', subtitle: '留存、费用、回款与交付效率' },
      'qr-ch4': { index: '04', total: '06', title: 'Q4 冲刺：目标拆解', subtitle: '把 7,600 万拆到月、到战役、到人' },
      'qr-ch5': { index: '05', total: '06', title: '风险与资源保障', subtitle: '风险雷达、情景决策与资源取舍' },
      'qr-ch6': { index: '06', total: '06', title: '最后一公里：90 天路线', subtitle: '路线图、结业闯关与行动清单' },
    },
    transitions: {
      'qr-dashboard': 'zoom',
      'qr-whack': 'flip',
      'qr-trend': 'slideLeft',
      'qr-structure': 'slideRight',
      'qr-bridge': 'slideUp',
      'qr-growth-rulers': 'push',
      'qr-simulator': 'wipe',
      'qr-region': 'slideDown',
      'qr-funnel': 'circle',
      'qr-retention': 'slideLeft',
      'qr-expense': 'slideUp',
      'qr-cash': 'blinds',
      'qr-delivery': 'cube',
      'qr-terms': 'flip',
      'qr-q4-plan': 'slideRight',
      'qr-quiz-sprint': 'zoom',
      'qr-campaigns': 'push',
      'qr-budget-vote': 'cube',
      'qr-risks': 'circle',
      'qr-branch': 'slideLeft',
      'qr-roadmap': 'blinds',
      'qr-final-challenge': 'zoom',
    },
    defaultTransition: 'slideLeft',
    goalCard: {
      title: '目标：完成 Q3 复盘与 Q4 冲刺推演',
      points: ['读懂 Q3 四个关键数字', '完成 4 个互动闯关', '解锁 Q4 行动令'],
      minutes: 60,
      rewardPreview: 'Q4 操盘手徽章 · 行动令',
    },
    hook: { text: 'Q3 的 6,840 万，藏着哪三个确定性？', x: 1060, y: 892, width: 760, height: 60 },
    practice: ['qr-vote-quiz'],
    hints: {
      'qr-bridge-blank': [
        '先算流失 441 万（6,120 × 7.2%），再看 6,120 − 441 = 5,679 万。',
        '增购 = 6,120 × 13.2%；NRR =（5,679 + 增购）÷ 6,120。',
        '第 1 空约 808；NRR 的答案在 100 到 110 之间；新签 = 6,840 − 5,679 − 增购。',
      ],
      'qr-ruler-quiz': [
        '回到收入桥：三个变化量里找那个最大的正数。',
        '增购是 6,120 × 13.2%，比新签 353 万更大。',
        '最大正向拉动对应的选项以“存量客户增购”开头。',
      ],
      'qr-retention-quiz': [
        '没有增购时，NRR 就等于 GRR。',
        'GRR = 100% − 金额流失率 7.2%。',
        '计算 100 − 7.2 = 92.8，选择与它一致的选项。',
      ],
      'qr-cash-sort': [
        '回款管理要前置：最早的提醒应在到期之前。',
        '到期日当天只做确认，沟通与升级放在逾期之后。',
        '排在最前面的应是“到期前 7 天”发账单确认的那一步。',
      ],
      'qr-sprint-quiz': [
        '环比增速 =（7,600 − 6,840）÷ 6,840。',
        '分子 760，分母 6,840，先估约 11%。',
        '在 10% 与 12.5% 之间，更接近 11.1%。',
      ],
      'qr-sprint-blank': [
        '12 月 = 7,600 − 2,400 − 2,550。',
        '新签 = 36 + 40 + 44 家。',
        '第 1 空约 2,650；第 2 空 120。',
      ],
      'qr-risk-match': [
        '左边是现状数字，右边是 Q4 目标或动作，数字要对得上。',
        '大客户集中度 28% 对应占比目标；回款 62 天对应 DSO。',
        '“解决方案毛利率 45%”对应“标准化 + AI 提效到 48%”。',
      ],
      'qr-gate-quiz': [
        '回忆第 26 页三个方案的推演结果与推荐标记。',
        '推荐方案保研发 600 万不动，预计达成 98.4%。',
        '正确选项以“砍低效投放与行政”开头。',
      ],
      'qr-gate-sort': [
        '冲刺四步：先有目标，再拆解，再推进，最后复盘。',
        '“周例会推进”应在“拆到月与战役”之后、“年末复盘”之前。',
        '排在最前面的是“锁定目标”。',
      ],
    },
    game: {
      theme: {
        preset: 'classroom',
        accent: '#0F2A3F',
        accent2: '#F2B84B',
        surface: '#FFFFFF',
        text: '#0E2233',
        radius: 16,
        hudStyle: 'pill',
        motionIntensity: 1,
      },
    },
  });

  return project;
}
