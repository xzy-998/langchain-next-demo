/**
 * 内置模板：排序算法：冒泡、选择与快速排序
 * 算法实验室主题互动公开课：深墨蓝封面与章节页、暖纸色内容页，
 * 以 #1F2937（墨蓝）与 #F59E0B（琥珀）为核心色，配青绿与紫罗兰点缀。
 *
 * 页面结构（共 30 页，1920×1080，约 60 分钟）：
 * 01 封面 — 排序柱状主视觉、开始学习、全屏演示与提示音按钮；
 * 02 章一 · 认识排序 — 章节过场，三枚关键词热点；
 * 03 学习目标与路线图 — 四张目标卡、六章学习路线步骤条与进度；
 * 04 排序为什么无处不在 — 四个生活场景卡片、数据规模对比表与热身选择题；
 * 05 五个核心概念 — 四标签页定义 + 四张对比翻转卡；
 * 06 章二 · 冒泡排序 — 章节过场；
 * 07 冒泡排序的思想 — 五态柱状逐步演示（下一步 / 重来）与翻转卡；
 * 08 一趟冒泡的手工推演 — 推演表格、四趟标签页与累计比较步骤条；
 * 09 冒泡排序代码解读 — Python 代码块 + 循环边界选择题；
 * 10 优化：提前结束的冒泡 — 带标志位的代码块、滑块联动比较次数与对照表；
 * 11 打地鼠 · 比较次数挑战 — 九宫格地鼠、动态计数与通关彩带；
 * 12 冒泡排序快问快答 — 第一趟结果选择题、60 秒倒计时与答题锦囊；
 * 13 章三 · 选择排序 — 章节过场；
 * 14 选择排序：每趟选最小 — 五步步骤条、动态说明与两张翻转卡；
 * 15 冒泡 vs 选择：交换次数对决 — 对比表、柱状图、滑块与进度条；
 * 16 选择排序代码与填空 — 代码块 + 两空填空 + 易错点翻转卡；
 * 17 选择排序 · 找最小连点挑战 — 按选择排序顺序点击最小值；
 * 18 章四 · 快速排序 — 章节过场；
 * 19 快速排序：分而治之 — 划分示意图（原创 SVG）、三枚热点、步骤条与翻转卡；
 * 20 划分过程四步演示 — 四态柱状演示（Lomuto 划分）与要点卡；
 * 21 划分代码逐行解读 — partition 代码块与枢轴归位选择题；
 * 22 快排复杂度与最坏情况 — 增长曲线、数据量滑块、复杂度表与翻转卡；
 * 23 记忆翻牌 · 排序概念卡 — 六张翻转卡与记忆打卡进度；
 * 24 章五 · 对比与实战 — 章节过场；
 * 25 三算法终极对比 — 七行对比表、柱状图、划分流程排序题与选型口诀；
 * 26 情景决策：为业务选排序 — 三场景分支选择与实时建议；
 * 27 算法归类配对赛 — 连线配对 + 拖拽排序双关挑战；
 * 28 限时找错挑战 — 带缺陷的冒泡代码块、60 秒倒计时与找错选择题；
 * 29 章六 · 收官与行动 — 收官投票：三张实时计票卡、领先提示与彩带；
 * 30 课堂小结与行动号召 — 三张总结卡、课后行动步骤条与重新开始。
 *
 * 覆盖全部 21 种节点类型；含打地鼠计数、找最小连点、记忆翻牌、拖拽排序、
 * 连线配对、情景分支、限时找错、实时投票等 8 类互动玩法。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action, AnimationClip, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, applyTemplateGameFeel, badge, btn, chart, codeBlock, effect, fillBlank, flip, group,
  hotspot, icon, img, interact, makeProject, matching, page, pathNode, progress, quiz, richNotes, shape, slider,
  sortable, stepper, t, table, tabs, timer, vars, when,
} from './helpers';
import type { RichNotesInput } from './helpers';

// ---------------------------------------------------------------- 模板配色与通用样式

/** 模板配色：墨蓝主色、琥珀辅色，青绿/紫罗兰/玫瑰用于区分算法与状态 */
const C = {
  ink: '#1F2937',
  inkDeep: '#111827',
  inkNight: '#0B1220',
  inkSoft: '#374151',
  inkPanel: '#273244',
  slate: '#475569',
  slateLight: '#64748B',
  amber: '#F59E0B',
  amberDeep: '#B45309',
  amberInk: '#78350F',
  amberLight: '#FDE68A',
  amberTint: '#FEF3C7',
  teal: '#0D9488',
  tealDeep: '#0F766E',
  tealLight: '#5EEAD4',
  tealTint: '#CCFBF1',
  violet: '#6D28D9',
  violetLight: '#C4B5FD',
  violetTint: '#EDE9FE',
  rose: '#E11D48',
  paper: '#F8F6F1',
  paper2: '#EEEADF',
  cream: '#FFFDF8',
  note: '#FEF7E6',
  noteLine: '#EFD8A6',
  rule: '#E3DED2',
  track: '#E6E1D6',
  body: '#475467',
  muted: '#6B7280',
  onDark: '#F9FAFB',
  onDarkSoft: '#CBD5E1',
  onDarkMuted: '#94A3B8',
  successBg: '#ECFDF5',
  successInk: '#065F46',
  successLine: '#34D399',
  warnBg: '#FFF7E6',
  warnInk: '#92400E',
  warnLine: '#F59E0B',
  codeBg: '#111827',
  codeHead: '#1F2937',
} as const;

/** 内容页卡片柔和投影 */
const cardShadow = { enabled: true, color: '#1F2937', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.12 };
/** 轻量浮起投影（小卡片 / 胶囊） */
const softShadow = { enabled: true, color: '#1F2937', blur: 16, offsetX: 0, offsetY: 6, opacity: 0.1 };

/** 内容页背景：暖纸渐变 */
const PAPER_BG = { type: 'gradient' as const, color: C.paper, color2: C.paper2, angle: 160 };
/** 深色页背景：墨蓝夜空渐变 */
const NIGHT_BG = { type: 'gradient' as const, color: C.inkNight, color2: C.ink, angle: 135 };

/** 页码角标（统一右上角，分母固定 30） */
function pageNum(id: string, index: number, color: string = C.muted): TextNode {
  return t({
    id, x: 1620, y: 102, width: 180, height: 36,
    text: `${String(index).padStart(2, '0')} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页栏目眉标（左侧，y≈96） */
function pageKicker(id: string, text: string, color: string = C.amberDeep): TextNode {
  return t({
    id, x: 120, y: 96, width: 1200, height: 40, text,
    style: { fontSize: 22, fontWeight: 600, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 内容页主标题（宋体，深墨色） */
function pageTitle(id: string, text: string, width = 1400): TextNode {
  return t({
    id, x: 120, y: 134, width, height: 86, text,
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.ink, lineHeight: 1.25 },
  });
}

/** 内容页导语（标题下方一行说明） */
function pageSub(id: string, text: string, width = 1620): TextNode {
  return t({
    id, x: 120, y: 220, width, height: 36, text,
    style: { fontSize: 22, color: C.body, valign: 'middle' },
  });
}

/** 内容页页脚（居中，y≈1002，写 30 页分母） */
function pageFooter(id: string, index: number, label: string): TextNode {
  return t({
    id, x: 120, y: 1002, width: 1680, height: 28,
    text: `排序算法：冒泡、选择与快速排序 · ${String(index).padStart(2, '0')} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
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

/** 主操作按钮：墨蓝底、奶白字、琥珀描边 */
function inkBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number; radius?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.ink, hoverBackground: C.inkSoft, textColor: C.cream, fontSize: input.fontSize ?? 24,
      fontWeight: 700, radius: input.radius ?? Math.round(height / 2), borderColor: C.amber, borderWidth: 0, paddingX: 26,
    },
  });
}

/** 强调操作按钮：琥珀底、墨蓝字 */
function amberBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number; radius?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.amber, hoverBackground: '#FBBF24', textColor: '#1F2937', fontSize: input.fontSize ?? 24,
      fontWeight: 700, radius: input.radius ?? Math.round(height / 2), borderColor: C.amber, paddingX: 26,
    },
  });
}

/** 轻量次按钮：纸白底、墨色描边 */
function ghostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number; radius?: number;
}): ButtonNode {
  const height = input.height ?? 60;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#F1ECE0', textColor: C.ink, fontSize: input.fontSize ?? 22,
      fontWeight: 600, radius: input.radius ?? Math.round(height / 2), borderColor: '#D6CFC0', borderWidth: 2, paddingX: 20,
    },
  });
}

/** 提示音按钮：墨蓝底 + 琥珀描边 + 音乐图标 */
function soundBtn(input: {
  id: string; name: string; x: number; y: number; width: number; height: number;
  label?: string; fontSize?: number; dark?: boolean;
}): ButtonNode {
  const height = input.height;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label ?? '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: input.dark ? C.inkPanel : C.ink,
      hoverBackground: input.dark ? '#334155' : C.inkSoft,
      textColor: C.amberLight, fontSize: input.fontSize ?? 21, fontWeight: 700,
      radius: Math.round(height / 2), borderColor: C.amber, borderWidth: 2, paddingX: 16,
    },
  });
}

/** 底部导航：上一页 + 下一页 CTA（统一位置与交互） */
function navPair(input: {
  prefix: string; nextLabel: string; nextPageId: string; y?: number; ctaWidth?: number;
}): { prev: ButtonNode; cta: ButtonNode } {
  const y = input.y ?? 906;
  const prev = ghostBtn({
    id: `${input.prefix}-prev`, name: '上一页按钮', label: '上一页',
    x: 120, y, width: 148, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20,
  });
  interact(prev, 'click', [act.prev()]);
  const cta = inkBtn({
    id: `${input.prefix}-cta`, name: `继续：${input.nextLabel}按钮`, label: input.nextLabel,
    x: 284, y, width: input.ctaWidth ?? 380, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 22,
  });
  interact(cta, 'click', [act.goto(input.nextPageId)]);
  return { prev, cta };
}

/** 初始隐藏的提示横幅：图标 + 标题 + 正文（通关 / 检查结果用） */
function banner(input: {
  id: string; name: string; x: number; y: number; width: number; height: number;
  iconName: string; accent: string; bg: string; stroke: string;
  title: string; body: string; titleColor: string; bodyColor: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height,
        radius: 24, fill: { type: 'solid', color: input.bg }, stroke: { color: input.stroke, width: 2.5 }, shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`, name: `${input.name}图标`, x: 20, y: Math.round(input.height / 2) - 24,
        width: 48, height: 48, icon: input.iconName, color: input.accent, strokeWidth: 2.2,
        background: { type: 'solid', color: '#FFFFFF' }, radius: 14,
      }),
      t({
        id: `${input.id}-title`, name: `${input.name}标题`, x: 84, y: 12, width: input.width - 106, height: 38,
        text: input.title, style: { fontSize: 25, fontWeight: 700, color: input.titleColor, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`, name: `${input.name}正文`, x: 84, y: 52, width: input.width - 106, height: input.height - 64,
        text: input.body, style: { fontSize: 18, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 说明面板卡片：图标 + 标题 + 正文，可切换显隐 */
function panel(input: {
  id: string; name: string; x: number; y: number; width: number; height: number; visible?: boolean;
  iconName: string; accent: string; tint: string; title: string; body: string;
  titleColor?: string; bodyColor?: string; stroke?: string; bg?: string; bodySize?: number;
}): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height,
        radius: 24, fill: { type: 'solid', color: input.bg ?? C.cream }, stroke: { color: input.stroke ?? C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`, name: `${input.name}图标`, x: 22, y: 20, width: 46, height: 46,
        icon: input.iconName, color: input.accent, strokeWidth: 2.1, background: { type: 'solid', color: input.tint }, radius: 14,
      }),
      t({
        id: `${input.id}-title`, name: `${input.name}标题`, x: 82, y: 18, width: input.width - 104, height: 40,
        text: input.title, style: { fontSize: 24, fontWeight: 700, color: input.titleColor ?? C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`, name: `${input.name}正文`, x: 82, y: 62, width: input.width - 104, height: input.height - 76,
        text: input.body, style: { fontSize: input.bodySize ?? 19, fontWeight: 400, color: input.bodyColor ?? C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: input.visible ?? false },
  );
}

/** 柱状演示状态：把一组数值画成带底色的柱（文本节点作柱体），可高亮若干下标并附说明文字 */
function barState(input: {
  id: string; name: string; values: number[]; x: number; y: number;
  barW?: number; gap?: number; baseLine?: number; minH?: number; maxBarH?: number;
  highlight?: number[]; marker?: string; markerIndex?: number;
  caption?: string; visible?: boolean;
}): GroupNode {
  const barW = input.barW ?? 140;
  const gap = input.gap ?? 36;
  const baseLine = input.baseLine ?? 300;
  const minH = input.minH ?? 60;
  const maxBarH = input.maxBarH ?? 176;
  const maxV = Math.max(...input.values, 1);
  const highlight = new Set(input.highlight ?? []);
  const totalW = input.values.length * barW + (input.values.length - 1) * gap;
  const children: SceneNode[] = [];
  input.values.forEach((value, index) => {
    const h = minH + Math.round((value / maxV) * maxBarH);
    const isHi = highlight.has(index);
    children.push(t({
      id: `${input.id}-bar-${index + 1}`,
      name: `${input.name} · 柱 ${index + 1}`,
      x: index * (barW + gap), y: baseLine - h, width: barW, height: h,
      text: String(value),
      background: { type: 'solid', color: isHi ? C.amber : '#334155' },
      radius: 16, padding: 10,
      style: {
        fontSize: Math.min(40, Math.round(barW * 0.3)), fontWeight: 800, color: isHi ? C.ink : C.cream,
        align: 'center', valign: 'top', lineHeight: 1.1,
      },
    }));
  });
  if (input.marker && input.markerIndex !== undefined) {
    const mi = input.markerIndex;
    children.push(t({
      id: `${input.id}-marker`, name: `${input.name} · 标记`,
      x: mi * (barW + gap) - 12, y: Math.max(0, baseLine - minH - maxBarH - 46), width: barW + 24, height: 34,
      text: input.marker,
      style: { fontSize: 18, fontWeight: 700, color: C.amberDeep, align: 'center', valign: 'middle' },
    }));
  }
  if (input.caption) {
    children.push(t({
      id: `${input.id}-caption`, name: `${input.name} · 说明`,
      x: 0, y: baseLine + 16, width: totalW, height: 92,
      text: input.caption,
      style: { fontSize: 21, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
    }));
  }
  return group(children, {
    id: input.id, name: input.name, x: input.x, y: input.y,
    width: totalW, height: baseLine + (input.caption ? 112 : 8),
    visible: input.visible ?? true,
  });
}

// ---------------------------------------------------------------- 内嵌原创 SVG 素材

/** 封面主视觉：五根数值柱与枢轴高亮，呼应“比较 · 交换 · 分区 · 归位” */
const SORT_HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 600" width="760" height="600">
  <defs>
    <linearGradient id="sHeroPanel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1B2434"/>
      <stop offset="1" stop-color="#0F172A"/>
    </linearGradient>
    <linearGradient id="sHeroAmber" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBBF24"/>
      <stop offset="1" stop-color="#F59E0B"/>
    </linearGradient>
    <linearGradient id="sHeroTeal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5EEAD4"/>
      <stop offset="1" stop-color="#0D9488"/>
    </linearGradient>
    <linearGradient id="sHeroSlate" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#64748B"/>
      <stop offset="1" stop-color="#334155"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="752" height="592" rx="36" fill="url(#sHeroPanel)" stroke="#F59E0B" stroke-opacity="0.35" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="44" y="64" font-size="30" font-weight="800" fill="#F9FAFB">排序进行时</text>
    <text x="44" y="96" font-size="17" fill="#94A3B8">比较 · 交换 · 分区 · 归位</text>
    <g stroke="#334155" stroke-width="1.5" stroke-dasharray="6 8">
      <line x1="52" y1="480" x2="708" y2="480"/>
      <line x1="52" y1="380" x2="708" y2="380"/>
      <line x1="52" y1="280" x2="708" y2="280"/>
    </g>
    <rect x="70" y="240" width="100" height="240" rx="18" fill="url(#sHeroSlate)"/>
    <rect x="200" y="372" width="100" height="108" rx="18" fill="url(#sHeroTeal)"/>
    <rect x="330" y="108" width="100" height="372" rx="18" fill="url(#sHeroSlate)"/>
    <rect x="460" y="416" width="100" height="64" rx="18" fill="url(#sHeroTeal)"/>
    <rect x="590" y="284" width="100" height="196" rx="18" fill="url(#sHeroAmber)"/>
    <g font-size="30" font-weight="800" text-anchor="middle">
      <text x="120" y="280" fill="#E2E8F0">5</text>
      <text x="250" y="412" fill="#0B1220">2</text>
      <text x="380" y="148" fill="#E2E8F0">8</text>
      <text x="510" y="456" fill="#0B1220">1</text>
      <text x="640" y="324" fill="#1F2937">4</text>
    </g>
    <g>
      <rect x="578" y="226" width="124" height="34" rx="17" fill="#F59E0B"/>
      <text x="640" y="249" font-size="16" font-weight="800" fill="#1F2937" text-anchor="middle">枢轴 pivot</text>
    </g>
    <g font-size="16" font-weight="700">
      <rect x="70" y="510" width="196" height="42" rx="21" fill="#F59E0B" fill-opacity="0.18" stroke="#F59E0B" stroke-opacity="0.5"/>
      <text x="168" y="537" fill="#FDE68A" text-anchor="middle">冒泡 · O(n²)</text>
      <rect x="282" y="510" width="196" height="42" rx="21" fill="#5EEAD4" fill-opacity="0.14" stroke="#5EEAD4" stroke-opacity="0.45"/>
      <text x="380" y="537" fill="#99F6E4" text-anchor="middle">选择 · O(n²)</text>
      <rect x="494" y="510" width="196" height="42" rx="21" fill="#A78BFA" fill-opacity="0.16" stroke="#A78BFA" stroke-opacity="0.5"/>
      <text x="592" y="537" fill="#DDD6FE" text-anchor="middle">快排 · O(n log n)</text>
    </g>
    <text x="44" y="578" font-size="14" fill="#94A3B8">同一堆数据 · 三种思路 · 六十分钟看懂排序</text>
  </g>
</svg>`;

/** 划分示意图：数组 [5, 2, 8, 1, 4] 以末尾 4 为枢轴，划成左段 [2, 1] 与右段 [5, 8]（供第 19 页图片节点与热点定位） */
const SORT_PARTITION_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 480" width="900" height="480">
  <defs>
    <linearGradient id="sPartBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFDF8"/>
      <stop offset="1" stop-color="#F3EFE4"/>
    </linearGradient>
    <marker id="sPartArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L10 5 L0 10 Z" fill="#B45309"/>
    </marker>
  </defs>
  <rect x="2" y="2" width="896" height="476" rx="26" fill="url(#sPartBg)" stroke="#E3DED2" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="28" y="44" font-size="25" font-weight="800" fill="#1F2937">一次划分：以 4 为枢轴（Lomuto 划分）</text>
    <text x="28" y="72" font-size="14" fill="#6B7280">小于枢轴的放左边，大于枢轴的放右边；枢轴归位后，左右两段继续递归</text>

    <!-- 原始数组 -->
    <g>
      <rect x="144" y="110" width="108" height="84" rx="18" fill="#F1ECE1" stroke="#D6CFC0" stroke-width="2"/>
      <rect x="270" y="110" width="108" height="84" rx="18" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/>
      <rect x="396" y="110" width="108" height="84" rx="18" fill="#F1ECE1" stroke="#D6CFC0" stroke-width="2"/>
      <rect x="522" y="110" width="108" height="84" rx="18" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/>
      <rect x="648" y="110" width="108" height="84" rx="18" fill="#FDE68A" stroke="#F59E0B" stroke-width="3"/>
      <g font-size="38" font-weight="800" text-anchor="middle" fill="#1F2937">
        <text x="198" y="166">5</text>
        <text x="324" y="166">2</text>
        <text x="450" y="166">8</text>
        <text x="576" y="166">1</text>
        <text x="702" y="166">4</text>
      </g>
      <g font-size="15" font-weight="600" text-anchor="middle" fill="#6B7280">
        <text x="198" y="222">a[0]</text>
        <text x="324" y="222">a[1]</text>
        <text x="450" y="222">a[2]</text>
        <text x="576" y="222">a[3]</text>
        <text x="702" y="222">a[4]</text>
      </g>
      <rect x="666" y="86" width="72" height="26" rx="13" fill="#F59E0B"/>
      <text x="702" y="104" font-size="14" font-weight="800" fill="#1F2937" text-anchor="middle">枢轴</text>
    </g>

    <!-- 扫描说明 -->
    <text x="144" y="262" font-size="16" font-weight="600" fill="#475467">扫描：5 &gt; 4 跳过 · 2 &lt; 4 移到左边 · 8 &gt; 4 跳过 · 1 &lt; 4 移到左边 · 最后把 4 换到分界处</text>

    <!-- 划分结果 -->
    <g>
      <rect x="144" y="300" width="240" height="88" rx="20" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/>
      <text x="168" y="342" font-size="30" font-weight="800" fill="#0F766E">[2, 1]</text>
      <text x="168" y="370" font-size="15" font-weight="600" fill="#0F766E">小于 4 · 递归左段</text>
      <rect x="420" y="300" width="120" height="88" rx="20" fill="#F59E0B"/>
      <text x="480" y="346" font-size="32" font-weight="800" fill="#1F2937" text-anchor="middle">4</text>
      <text x="480" y="372" font-size="14" font-weight="700" fill="#1F2937" text-anchor="middle">枢轴归位</text>
      <rect x="576" y="300" width="240" height="88" rx="20" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
      <text x="600" y="342" font-size="30" font-weight="800" fill="#334155">[5, 8]</text>
      <text x="600" y="370" font-size="15" font-weight="600" fill="#334155">大于 4 · 递归右段</text>
    </g>
    <path d="M 480 214 L 480 288" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 7" marker-end="url(#sPartArrow)"/>

    <text x="28" y="444" font-size="15" fill="#6B7280">下一次递归：[2, 1] 与 [5, 8] 各自再选枢轴、再划分，直到区间只剩 1 个数。</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page('sorting-cover', '排序算法开场', NIGHT_BG);

  // 右侧主视觉：琥珀光晕 + 原创排序示意 SVG + 小星光
  const glow = shape('ellipse', {
    id: 'cover-glow', name: '琥珀光晕', x: 1060, y: 40, width: 720, height: 720,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const hero = img({
    id: 'cover-hero', name: '排序柱状主视觉',
    x: 1040, y: 124, width: 760, height: 584,
    assetId: 'sorting-asset-hero', fit: 'contain', radius: 0,
    border: { color: '#F59E0B', width: 0 },
    alt: '排序进行时主视觉：五根数值柱 5、2、8、1、4 立在网格上，末尾的 4 被标为琥珀色枢轴，下方依次列出冒泡 O(n²)、选择 O(n²)、快速 O(n log n) 三种算法',
  });
  const spark = icon({
    id: 'cover-spark', name: '漂浮星光', x: 958, y: 108, width: 64, height: 64,
    icon: 'sparkles', color: C.amberLight, strokeWidth: 1.8, opacity: 0.85,
  });

  // 左侧标题区
  const rule = shape('roundRect', {
    id: 'cover-rule', name: '标题引导线', x: 164, y: 252, width: 56, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const kicker = t({
    id: 'cover-kicker', x: 240, y: 228, width: 620, height: 44, text: '算法实验室 · 互动公开课',
    style: { fontSize: 28, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'cover-title', x: 152, y: 284, width: 840, height: 196, text: '排序算法',
    style: { fontFamily: SERIF_FONT, fontSize: 150, fontWeight: 900, color: C.onDark, letterSpacing: 8, lineHeight: 1.1 },
  });
  const sub = t({
    id: 'cover-sub', x: 160, y: 488, width: 760, height: 78, text: '冒泡 · 选择 · 快速',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 700, color: C.amber, letterSpacing: 2, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'cover-desc', x: 164, y: 582, width: 760, height: 132,
    text: '从相邻交换到分而治之：用逐步演示、闯关小游戏和代码解读，把三种经典排序真正弄懂。本课共 30 页 · 约 60 分钟。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  // 主按钮与辅助按钮
  const cta = amberBtn({ id: 'cover-cta', name: '开始学习按钮', label: '开始学习', x: 164, y: 740, width: 300, height: 76, icon: 'arrowRight', iconPosition: 'right', fontSize: 28, radius: 38 });
  const ctaPress = pressClip(cta, '开始学习按压反馈');
  interact(cta, 'click', [act.goto('sorting-ch01')]);
  interact(cta, 'hoverEnter', [act.show('cover-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('cover-start-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('cover-cta', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('cover-cta', ctaPress.id, true)]);

  const fullBtn = btn({
    id: 'cover-fullscreen', name: '全屏演示按钮', x: 486, y: 752, width: 176, height: 54,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 20, fontWeight: 600,
      radius: 27, borderColor: C.amber, borderWidth: 1.5, paddingX: 14,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundNode = soundBtn({ id: 'cover-sound', name: '提示音按钮', x: 678, y: 752, width: 160, height: 54, fontSize: 20, dark: true });
  const soundPress = pressClip(soundNode, '提示音按钮按压反馈');
  interact(soundNode, 'click', [
    act.toggleVar('sorting_sound'),
    act.branch(when('sorting_sound', 'truthy'), [
      act.audio('sorting-asset-chime', false),
      act.show('cover-sound-tip', 'fade'),
    ], [
      act.stopAudio(),
      act.hide('cover-sound-tip', 'fade'),
    ]),
  ]);
  interact(soundNode, 'doubleClick', [
    act.setVar('sorting_sound', 'on'),
    act.stopAudio(),
    act.audio('sorting-asset-success', false),
    act.show('cover-sound-tip', 'fade'),
  ]);
  interact(soundNode, 'hoverEnter', [act.show('cover-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('cover-sound-tip', 'fade')]);
  interact(soundNode, 'pressDown', [act.play('cover-sound', soundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('cover-sound', soundPress.id, true)]);

  const hint = t({
    id: 'cover-hint', x: 164, y: 846, width: 660, height: 32,
    text: '点击「开始学习」或按数字键 1 进入第 2 页 · 按 F 切换全屏',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('cover-num', 1, C.onDarkMuted);

  // 右下三枚数据胶囊
  const stats = [
    { id: 'cover-stat-1', x: 1040, value: '3 种', label: '经典排序算法', valueColor: C.amberLight },
    { id: 'cover-stat-2', x: 1300, value: '8 关', label: '互动练习与闯关', valueColor: C.tealLight },
    { id: 'cover-stat-3', x: 1560, value: '60′', label: '分钟完整课时', valueColor: C.onDark },
  ].map((item) => group(
    [
      shape('roundRect', {
        id: `${item.id}-bg`, name: `${item.label}胶囊底板`, x: 0, y: 0, width: 240, height: 92,
        radius: 20, fill: { type: 'solid', color: C.inkPanel }, stroke: { color: '#3B4A61', width: 1.5 },
      }),
      t({
        id: `${item.id}-value`, name: `${item.label}数值`, x: 20, y: 10, width: 200, height: 44, text: item.value,
        style: { fontSize: 34, fontWeight: 800, color: item.valueColor, valign: 'middle', lineHeight: 1.2 },
      }),
      t({
        id: `${item.id}-label`, name: `${item.label}文字`, x: 20, y: 56, width: 200, height: 26, text: item.label,
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle' },
      }),
    ],
    { id: item.id, name: `${item.label}胶囊`, x: item.x, y: 742, width: 240, height: 92 },
  ));

  // 两张初始隐藏的操作提示卡
  const startTip = group(
    [
      shape('roundRect', { id: 'cover-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 320, height: 100, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'cover-start-tip-icon', name: '开始学习提示图标', x: 14, y: 16, width: 34, height: 34, icon: 'keyboard', color: C.ink, strokeWidth: 2.1 }),
      t({ id: 'cover-start-tip-text', name: '开始学习提示文字', x: 58, y: 12, width: 248, height: 78, text: '按数字键 1 或点击「开始学习」进入第 2 页；按 F 键可切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'cover-start-tip', name: '开始学习提示卡（初始隐藏）', x: 900, y: 664, width: 320, height: 100, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'cover-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 320, height: 100, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'cover-sound-tip-icon', name: '提示音说明图标', x: 14, y: 16, width: 34, height: 34, icon: 'music', color: C.ink, strokeWidth: 2.1 }),
      t({ id: 'cover-sound-tip-text', name: '提示音说明文字', x: 58, y: 12, width: 248, height: 78, text: '单击切换排序音效，双击试听答对提示音；长按按钮感受缩放回弹。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'cover-sound-tip', name: '提示音说明卡（初始隐藏）', x: 900, y: 776, width: 320, height: 100, visible: false },
  );

  const footer = t({
    id: 'cover-footer', x: 164, y: 1002, width: 1500, height: 28,
    text: '排序算法：冒泡、选择与快速排序 · 算法实验室互动课件 · 共 30 页',
    style: { fontSize: 17, fontWeight: 400, color: '#64748B', valign: 'middle', letterSpacing: 1 },
  });

  add(p, glow, hero, spark, rule, kicker, title, sub, desc, cta, fullBtn, soundNode, hint, num, ...stats, startTip, soundTip, footer);

  // 入场节奏与循环装饰
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(glow, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 140 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 190, duration: 760 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 200, duration: 620 });
  animate(spark, 'sway', { startMode: 'delay', delay: 300, duration: 5200 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 440, duration: 600 });
  animate(stats[0], 'riseIn', { startMode: 'delay', delay: 540 });
  animate(stats[1], 'riseIn', { startMode: 'delay', delay: 600 });
  animate(stats[2], 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 620 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(soundNode, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 880, duration: 420 });

  // 页面级交互：数字键 1 开始、F 全屏、空白处收起提示卡、进入时自动展示提示卡
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('sorting-ch01')], { key: '1' });
  interact(p, 'backgroundClick', [
    act.hide('cover-start-tip', 'fade'),
    act.hide('cover-sound-tip', 'fade'),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('sorting_sound', 'off'),
    act.wait(900),
    act.show('cover-start-tip', 'fade'),
    act.wait(3000),
    act.hide('cover-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '同学们好！先看右边这五根柱子：5、2、8、1、4。同样一堆数字，有人几秒钟就排好，有人却要排上半分钟——差别就在算法。接下来的 30 页、约 60 分钟里，我们会把三种经典排序玩透：冒泡排序、选择排序和快速排序，中间穿插演示、打地鼠、翻牌、配对、找错和投票。请先在心里想一个问题：如果让你把这五个数从小到大排好，你的第一直觉是什么？想好之后，点击「开始学习」，或按数字键 1 进入第 2 页；按 F 可以切换全屏演示。',
    goal: '用“五根柱子”的视觉和“排得快慢差很多”的悬念开场，说明本课 30 页、约 60 分钟的学习路线。',
    points: [
      '开场悬念：同样是 5 个数字，不同排序算法的耗时可能相差成百上千倍。',
      '本课主线：冒泡 → 选择 → 快速排序，每一章都有思想演示、代码解读和互动闯关。',
      '介绍封面按钮：单击「提示音」开关课堂提示音，双击播放答对反馈音。',
      '提醒学生：可以随时按 F 切换全屏，适合投影或小组展示。',
    ],
    question: '把 5 个数字从小到大排好，你的第一直觉会怎么做？',
    answer: '多数同学会说“两两比较，把大的往后换”——这正是冒泡排序的思路；也可以说“每次找最小的放到前面”，那就是选择排序。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击「提示音」开关课堂提示音，双击播放答对反馈音；点击空白处可收起提示卡片。',
    transition: '带着“怎么排更快”的疑问，我们进入第一章：先看看排序在生活中到底有多重要。',
  });
  return p;
}

// ---------------------------------------------------------------- 章节过场页通用构建

interface ChapterPageInput {
  id: string;
  name: string;
  kicker: string;
  /** 章节大序号（两位，如 01） */
  index: string;
  pageNo: number;
  title: string;
  subtitle: string;
  desc: string;
  missionTitle: string;
  missionBody: string;
  hotspots: Array<{ id: string; label: string; tip: string; x: number; y: number; color: string }>;
  decor: SceneNode[];
  ctaLabel: string;
  ctaPageId: string;
  skipLabel: string;
  skipPageId: string;
  hint: string;
  footerLabel: string;
  notes: RichNotesInput;
}

/** 深色章节过场页：大序号 + 章节标题 + 任务卡 + 三枚热点 + 两条路线按钮（章节元数据由 applyTemplateGameFeel 写入） */
function buildChapterPage(input: ChapterPageInput): Page {
  const p = page(input.id, input.name, NIGHT_BG);
  const halo = shape('ellipse', {
    id: `${input.id}-halo`, name: '章节光晕', x: 1120, y: 70, width: 680, height: 680,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const kicker = t({
    id: `${input.id}-kicker`, x: 120, y: 136, width: 820, height: 44, text: input.kicker,
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum(`${input.id}-num`, input.pageNo, C.onDarkMuted);
  const bigIndex = t({
    id: `${input.id}-index`, name: '章节大序号', x: 118, y: 190, width: 420, height: 210, text: input.index, opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1.05 },
  });
  const title = t({
    id: `${input.id}-title`, name: '章节标题', x: 120, y: 398, width: 820, height: 122, text: input.title,
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const rule = shape('roundRect', {
    id: `${input.id}-rule`, name: '标题引导线', x: 126, y: 544, width: 54, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const subtitle = t({
    id: `${input.id}-sub`, name: '章节副标题', x: 200, y: 518, width: 800, height: 54, text: input.subtitle,
    style: { fontSize: 32, fontWeight: 600, color: C.amber, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: `${input.id}-desc`, name: '章节导语', x: 124, y: 596, width: 740, height: 112, text: input.desc,
    style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const mission = group(
    [
      shape('roundRect', {
        id: `${input.id}-mission-bg`, name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 330, radius: 30,
        fill: { type: 'solid', color: C.inkPanel }, stroke: { color: C.amber, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-mission-icon`, name: '章节任务图标', x: 28, y: 26, width: 56, height: 56,
        icon: 'target', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1B2A3F' }, radius: 16,
      }),
      t({
        id: `${input.id}-mission-title`, name: '章节任务标题', x: 100, y: 30, width: 580, height: 48, text: input.missionTitle,
        style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-mission-body`, name: '章节任务正文', x: 32, y: 104, width: 656, height: 206, text: input.missionBody,
        style: { fontSize: 23, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.9, wrap: true },
      }),
    ],
    { id: `${input.id}-mission`, name: '本关任务卡', x: 1060, y: 292, width: 720, height: 330 },
  );

  const hsNodes = input.hotspots.map((spec) => hotspot({
    id: spec.id, name: `热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 48, height: 48,
    label: spec.label, labelColor: C.onDark, labelPosition: 'right', color: spec.color, pulse: true,
    tipWidth: 340, tip: spec.tip,
  }));

  const cta = amberBtn({
    id: `${input.id}-cta`, name: '开始本章按钮', label: input.ctaLabel, x: 120, y: 862, width: 420, height: 68,
    icon: 'arrowRight', iconPosition: 'right', fontSize: 26, radius: 34,
  });
  interact(cta, 'click', [act.goto(input.ctaPageId)]);
  animate(cta, 'pop', { trigger: 'click', duration: 420 });

  const skip = btn({
    id: `${input.id}-skip`, name: '快捷入口按钮', x: 560, y: 868, width: 330, height: 58,
    label: input.skipLabel, icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 21, fontWeight: 600,
      radius: 29, borderColor: C.tealLight, borderWidth: 2, paddingX: 16,
    },
  });
  interact(skip, 'click', [act.goto(input.skipPageId)]);

  const hint = t({
    id: `${input.id}-hint`, x: 120, y: 946, width: 1000, height: 32, text: input.hint,
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = t({
    id: `${input.id}-footer`, x: 120, y: 1002, width: 1680, height: 28,
    text: `排序算法：冒泡、选择与快速排序 · ${String(input.pageNo).padStart(2, '0')} / 30 · ${input.footerLabel}`,
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });

  add(p, halo, ...input.decor, kicker, num, bigIndex, title, rule, subtitle, desc, mission, ...hsNodes, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 340, duration: 640 });
  animate(rule, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520 });
  hsNodes.forEach((node, i) => animate(node, 'pop', { startMode: 'delay', delay: 620 + i * 60 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, input.notes);
  return p;
}

/** 第一章装饰：五根渐次升高的排序柱（琥珀柱最右） */
function ch1BarsDecor(): SceneNode[] {
  const heights = [86, 128, 172, 224, 272];
  return heights.map((h, i) => {
    const node = shape('roundRect', {
      id: `ch1-bar-${i + 1}`, name: `排序柱 ${i + 1}`,
      x: 1240 + i * 100, y: 900 - h, width: 78, height: h, radius: 18,
      fill: { type: 'solid', color: i === 4 ? C.amber : i % 2 === 0 ? '#334155' : C.teal },
    });
    animate(node, 'riseIn', { startMode: 'delay', delay: 180 + i * 70, duration: 520 });
    return node;
  });
}

// ---------------------------------------------------------------- 02 章一 · 认识排序

function buildCh01Page(): Page {
  return buildChapterPage({
    id: 'sorting-ch01',
    name: '章一 · 认识排序',
    kicker: 'CHAPTER 01 · FOUNDATIONS',
    index: '01',
    pageNo: 2,
    title: '认识排序',
    subtitle: '从生活场景走进排序算法',
    desc: '排序不是课本里的抽象游戏：排行榜、搜索、索引、调度，背后都是一次次比较与交换。这一章先弄清楚“为什么学”和“用什么尺子量”。',
    missionTitle: '本章任务 · 三件小事',
    missionBody: '① 从 4 个生活场景里认出排序\n② 记住 5 个评价词：时间、空间、稳定、原地、比较 / 交换\n③ 完成概念自测，拿到“认识排序”入场券',
    hotspots: [
      { id: 'ch1-hs-stable', label: '稳定性', x: 148, y: 760, color: C.amber, tip: '稳定性：排序后关键字相等的元素，相对先后次序保持不变。比如两位同为 90 分的同学，排序后仍按录入顺序排列。' },
      { id: 'ch1-hs-inplace', label: '原地排序', x: 420, y: 760, color: C.tealLight, tip: '原地排序：只借用常数个临时变量，直接在原数组上交换，不额外开一个大数组。冒泡、选择排序都是原地排序。' },
      { id: 'ch1-hs-time', label: '时间复杂度', x: 692, y: 760, color: C.violetLight, tip: '时间复杂度：数据量 n 变大时，比较与交换次数的增长趋势。冒泡、选择是 O(n²)，快速排序平均是 O(n log n)。' },
    ],
    decor: ch1BarsDecor(),
    ctaLabel: '开始本章：学习目标',
    ctaPageId: 'sorting-goals',
    skipLabel: '直接看：五个关键词',
    skipPageId: 'sorting-concepts',
    hint: '先点三枚关键词热点看提示，再选一条路线出发。',
    footerLabel: '章一 · 认识排序（章节过场）',
    notes: {
      minutes: 2,
      script: '欢迎来到第一章“认识排序”。先别急着写代码，我们把镜头拉回生活：手机上“销量最高”的榜单、搜索引擎返回的前十条结果、数据库里按键值排好的索引、外卖系统给骑手的派单顺序，背后都是排序。请两位同学分别点一下左下角的“稳定性”和“时间复杂度”热点，各读一句提示；然后翻开任务卡，这一章要完成三件小事：认出场景、记住五个评价词、完成一次概念自测。想先看概念的同学可以点「直接看：五个关键词」，想按部就班的同学点「开始本章：学习目标」。',
      goal: '建立“排序就在身边”的直观认知，明确本章的三项任务：场景认知、评价指标与概念自测。',
      points: [
        '排序在生活与工程中无处不在：电商榜单、搜索排序、数据库索引、骑手调度。',
        '评价排序算法的五个关键词：时间复杂度、空间复杂度、稳定性、原地排序、比较与交换次数。',
        '本章两个互动：4 个场景卡片切换 + 5 个核心概念标签页与翻转卡。',
        '路径提示：既可以按顺序学，也可以直接跳到概念页先建立框架。',
      ],
      question: '你手机里每天看到的“排行榜”或“推荐列表”，如果完全不排序会是什么样？',
      answer: '打开就是一串杂乱的内容：想买的热销商品翻半天找不到，搜索最相关的结果不在前面——数据几乎没法用。',
      operation: '单击左下三枚圆形热点查看关键词提示；单击「开始本章：学习目标」进入第 3 页，或单击「直接看：五个关键词」跳到第 5 页；按 F 切换全屏。',
      transition: '既然排序这么重要，我们先把这堂课的目标和路线图摆在桌面上。',
    },
  });
}

// ---------------------------------------------------------------- 03 学习目标与路线图

function buildGoalsPage(): Page {
  const p = page('sorting-goals', '学习目标与路线图', PAPER_BG);
  const kicker = pageKicker('p03-kicker', '算法目标 · SORTING ROADMAP');
  const num = pageNum('p03-num', 3);
  const title = pageTitle('p03-title', '这堂课，我们要弄懂三件事');
  const sub = pageSub('p03-sub', '本课共 30 页 · 约 60 分钟：从看懂思想到动手推演，再到为真实场景挑选算法。');

  // 左侧 2×2 目标卡
  const goalSpecs = [
    { key: 'idea', no: '01', iconName: 'lightbulb', title: '说清三种思想', body: '用一句话概括冒泡、选择、快速排序各自的核心动作。', accent: C.amberDeep, tint: C.amberTint },
    { key: 'trace', no: '02', iconName: 'edit', title: '手推关键步骤', body: '对 5 个数据，写出冒泡一趟、选择一趟，并完成一次划分。', accent: C.teal, tint: C.tealTint },
    { key: 'compare', no: '03', iconName: 'chartBar', title: '比较复杂度', body: '说清 O(n²) 与 O(n log n) 的差别，理解稳定性与原地排序。', accent: C.violet, tint: C.violetTint },
    { key: 'apply', no: '04', iconName: 'target', title: '学以致用', body: '面对业务场景，按数据规模与稳定性要求选出合适的算法。', accent: C.rose, tint: '#FFE4E6' },
  ];
  const goalCards = goalSpecs.map((g, i) => group(
    [
      shape('roundRect', {
        id: `p03-goal-${g.key}-bg`, name: `${g.title}卡片底板`, x: 0, y: 0, width: 420, height: 212, radius: 24,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: `p03-goal-${g.key}-no`, name: `${g.title}序号`, x: 24, y: 14, width: 80, height: 46, text: g.no,
        style: { fontFamily: SERIF_FONT, fontSize: 34, fontWeight: 900, color: g.accent, valign: 'middle' },
      }),
      icon({
        id: `p03-goal-${g.key}-icon`, name: `${g.title}图标`, x: 350, y: 16, width: 46, height: 46,
        icon: g.iconName, color: g.accent, strokeWidth: 2.1, background: { type: 'solid', color: g.tint }, radius: 14,
      }),
      t({
        id: `p03-goal-${g.key}-title`, name: `${g.title}标题`, x: 24, y: 66, width: 372, height: 38, text: g.title,
        style: { fontSize: 25, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `p03-goal-${g.key}-body`, name: `${g.title}说明`, x: 24, y: 110, width: 372, height: 88, text: g.body,
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `p03-goal-${i + 1}`, name: `目标卡 ${g.no} · ${g.title}`, x: 120 + (i % 2) * 444, y: 292 + Math.floor(i / 2) * 232, width: 420, height: 212 },
  ));

  // 学习进度：第 1 章 / 共 6 章
  const progressLabel = t({
    id: 'p03-progress-label', x: 120, y: 770, width: 470, height: 30, text: '学习路线进度 · 已到第 1 章 / 共 6 章',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle' },
  });
  const chapterProgress = progress({
    id: 'p03-progress', name: '学习路线进度条', x: 120, y: 808, width: 420, height: 28, value: 17,
    orientation: 'horizontal', trackColor: C.track, fillColor: C.amber, fillColor2: C.tealLight, radius: 14,
    showLabel: true, labelColor: C.ink, fontSize: 20, labelPosition: 'right',
  });

  // 右侧学习路线卡片：六章纵向步骤条 + 动态定位
  const routeTitle = t({
    id: 'p03-route-title', x: 26, y: 16, width: 660, height: 40, text: '学习路线图 · 6 章 30 页',
    style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
  });
  const routeSub = t({
    id: 'p03-route-sub', x: 26, y: 58, width: 660, height: 28, text: '点击任意章节，标记你的当前位置',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const routeStepper = stepper({
    id: 'p03-stepper', name: '六章学习路线步骤条', x: 24, y: 96, width: 672, height: 456,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'sorting_chapter',
    steps: [
      { id: 'p03-step-1', title: '认识排序', desc: '场景 · 概念 · 评价指标', icon: 'book' },
      { id: 'p03-step-2', title: '冒泡排序', desc: '相邻比较，大数上浮', icon: 'refresh' },
      { id: 'p03-step-3', title: '选择排序', desc: '每趟选最小，交换更少', icon: 'target' },
      { id: 'p03-step-4', title: '快速排序', desc: '枢轴分区，分而治之', icon: 'zap' },
      { id: 'p03-step-5', title: '对比与实战', desc: '三算法对比 · 分类 · 找错', icon: 'layers' },
      { id: 'p03-step-6', title: '收官与行动', desc: '投票 · 小结 · 行动清单', icon: 'flag' },
    ],
    style: {
      accent: C.amber, doneColor: C.teal, lineColor: '#D8D2C4', titleColor: C.ink, descColor: C.body,
      cardBg: '#FBF8F1', borderColor: C.rule, titleSize: 20, descSize: 15, radius: 16,
    },
  });
  const routeDynamic = t({
    id: 'p03-route-dynamic', x: 26, y: 566, width: 668, height: 40,
    text: `当前定位：{{sorting_chapter == "0" ? "第 1 章 · 认识排序" : sorting_chapter == "1" ? "第 2 章 · 冒泡排序" : sorting_chapter == "2" ? "第 3 章 · 选择排序" : sorting_chapter == "3" ? "第 4 章 · 快速排序" : sorting_chapter == "4" ? "第 5 章 · 对比与实战" : "第 6 章 · 收官与行动"}}`,
    style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });
  const routeCard = group(
    [
      shape('roundRect', {
        id: 'p03-route-bg', name: '学习路线卡底板', x: 0, y: 0, width: 720, height: 620, radius: 28,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      routeTitle, routeSub, routeStepper, routeDynamic,
    ],
    { id: 'p03-route', name: '学习路线图卡片', x: 1060, y: 292, width: 720, height: 620 },
  );

  const hsRoute = hotspot({
    id: 'p03-hs-route', name: '热点 · 路线图用法', x: 1010, y: 300, width: 42, height: 42,
    label: '怎么用', labelColor: C.ink, labelPosition: 'top', color: C.amber, pulse: true, tipWidth: 340,
    tip: '路线图覆盖 6 章：点任意章节会记录你的当前位置；每一章都配有演示、练习与闯关，学完再回到这里走下一站。',
  });

  const decoFlag = icon({
    id: 'p03-deco-flag', name: '装饰小旗', x: 1752, y: 158, width: 68, height: 68,
    icon: 'flag', color: C.amber, strokeWidth: 1.8, rotation: 8,
  });

  const { prev, cta } = navPair({
    prefix: 'p03', nextLabel: '继续：排序为什么无处不在', nextPageId: 'sorting-why', y: 858, ctaWidth: 400,
  });
  const hint = t({
    id: 'p03-hint', x: 120, y: 924, width: 820, height: 32,
    text: '点路线图上的章节可标记进度；每学完一章，回到这里再走下一站。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p03-footer', 3, '学习目标与路线图');

  add(p, decoFlag, kicker, num, title, sub, ...goalCards, progressLabel, chapterProgress, routeCard, hsRoute, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(decoFlag, 'sway', { startMode: 'delay', delay: 160, duration: 4600 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  goalCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 240 + i * 60 }));
  animate(routeCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(routeStepper, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(routeDynamic, 'fadeIn', { startMode: 'delay', delay: 470 });
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(chapterProgress, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(hsRoute, 'pop', { startMode: 'delay', delay: 580 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页是我们的学习地图。左边四张目标卡，对应四件要带走的能力：说清三种思想、手推关键步骤、比较复杂度、学以致用。右边是 6 章 30 页的学习路线：认识排序 → 冒泡 → 选择 → 快速 → 对比与实战 → 收官与行动。请一位同学上来，点一下路线图里的“快速排序”看看会发生什么——右上会出现“当前定位：第 4 章 · 快速排序”，这就是你的当前位置标记。今天这堂课约 60 分钟，每章都有演示和闯关，进度条会从第 1 章开始往前走。',
    goal: '让学生清楚本课的四个学习目标和六章路线，知道本课 30 页、约 60 分钟的整体节奏。',
    points: [
      '四个目标：说清思想 → 手推步骤 → 比较复杂度 → 学以致用。',
      '六章路线：认识排序、冒泡、选择、快速、对比与实战、收官与行动。',
      '点击路线图步骤条会写入当前位置，动态文本会同步显示“当前定位”。',
      '进度条显示当前处于第 1 章（约 17%），随章节推进逐步走完。',
    ],
    question: '这堂课结束时，你希望自己能独立完成哪一件事？',
    answer: '可以参考目标卡：能对一个数组手推一遍排序过程，并能说出三种算法的复杂度差异与适用场景。',
    operation: '点击右侧路线图的任意章节查看“当前定位”变化；点击「怎么用」热点查看路线图说明；点击「继续：排序为什么无处不在」进入第 4 页，或点「上一页」返回。',
    transition: '目标清楚了，我们先回答第一个问题：排序凭什么无处不在？',
  });
  return p;
}

// ---------------------------------------------------------------- 04 排序为什么无处不在

function buildWhyPage(): Page {
  const p = page('sorting-why', '排序为什么无处不在', PAPER_BG);
  const kicker = pageKicker('p04-kicker', '行业观察 · WHY SORTING MATTERS');
  const num = pageNum('p04-num', 4);
  const title = pageTitle('p04-title', '排序为什么无处不在？');
  const sub = pageSub('p04-sub', '从排行榜到搜索引擎，排序是把数据变成决策的最后一步。点击场景卡片，看看背后的排序难题。');

  // 左侧：四个场景按钮
  const sceneSpecs = [
    { key: 'shop', label: '电商榜单', iconName: 'trophy', accent: C.amberDeep, tint: C.amberTint, title: '电商榜单：让热销排在前面', body: '商品按销量、评分、价格多维排序后展示给用户。列表有 10 万条商品时，排序方式直接决定首屏加载速度，也决定“猜你喜欢”的准确度。' },
    { key: 'search', label: '搜索排序', iconName: 'search', accent: C.teal, tint: C.tealTint, title: '搜索排序：把最相关的放第一', body: '搜索引擎先给网页打分，再按相关性从高到低排序。用户通常只看前 10 条，排序错了，就等于没搜到。' },
    { key: 'db', label: '数据库索引', iconName: 'database', accent: C.violet, tint: C.violetTint, title: '数据库索引：有序才能二分', body: '索引本身是一种有序结构：B+ 树里数据按键值有序存放，查询才能像查字典一样快速定位，而不必全表扫描。' },
    { key: 'rider', label: '骑手调度', iconName: 'zap', accent: C.rose, tint: '#FFE4E6', title: '骑手调度：先送谁后送谁', body: '系统把订单按超时风险、距离、商家出餐时间排序，再依次派单。排序顺序差一点，可能就要多绕好几公里。' },
  ];
  const sceneButtons = sceneSpecs.map((s, i) => {
    const node = btn({
      id: `p04-scene-${s.key}`, name: `场景按钮 · ${s.label}`,
      x: 120 + (i % 2) * 280, y: 292 + Math.floor(i / 2) * 96, width: 250, height: 84,
      label: s.label, icon: s.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: '#F1ECE0', textColor: C.ink, fontSize: 22, fontWeight: 700,
        radius: 22, borderColor: '#D6CFC0', borderWidth: 2, paddingX: 14,
      },
    });
    animate(node, 'pop', { trigger: 'click', duration: 360 });
    return node;
  });
  const scenePanels = sceneSpecs.map((s, i) => panel({
    id: `p04-panel-${s.key}`, name: `场景说明 · ${s.label}`, x: 120, y: 496, width: 530, height: 330,
    visible: i === 0, iconName: s.iconName, accent: s.accent, tint: s.tint, title: s.title, body: s.body, bodySize: 19,
  }));
  const sceneHint = t({
    id: 'p04-scene-hint', x: 120, y: 840, width: 530, height: 32,
    text: '点上方场景卡切换说明：四个场景都离不开排序。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  sceneSpecs.forEach((s, i) => {
    const others = sceneSpecs.filter((other) => other.key !== s.key).map((other) => `p04-panel-${other.key}`);
    interact(sceneButtons[i], 'click', [
      act.audio('sorting-asset-click', false),
      act.hide(`p04-panel-${s.key}`, 'none'),
      ...others.map((id) => act.hide(id, 'fade')),
      act.show(`p04-panel-${s.key}`, 'rise'),
    ]);
  });

  // 右上：数据规模 vs 耗时对比表
  const scaleTable = table({
    id: 'p04-table', name: '数据规模与排序耗时对比表', x: 680, y: 292, width: 1120, height: 264,
    columns: ['数据规模', '冒泡 / 选择（O(n²)）', '快速排序（O(n log n)）', '速度差距'],
    rows: [
      ['1 千条', '约 0.005 秒', '约 0.0001 秒', '约 35 倍'],
      ['1 万条', '约 0.5 秒', '约 0.002 秒', '约 250 倍'],
      ['10 万条', '约 50 秒', '约 0.02 秒', '约 2500 倍'],
      ['100 万条', '约 1.4 小时', '约 0.3 秒', '约 1.8 万倍'],
    ],
    columnWeights: [0.85, 1.55, 1.55, 0.95],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 18, headerFontSize: 18,
      paddingX: 16, rowHeight: 54, headerHeight: 46, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });
  const tableCaption = t({
    id: 'p04-table-caption', x: 680, y: 562, width: 1120, height: 28,
    text: '按每秒 1 亿次基本操作估算（教学示意）：数据量每扩大 10 倍，O(n²) 的耗时约扩大 100 倍。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  // 右下：热身选择题（练习 / 投票，不计分）
  const warmQuiz = quiz({
    id: 'p04-quiz', name: '热身选择题 · 百万订单怎么排', x: 680, y: 600, width: 640, height: 320,
    prefix: '',
    question: '100 万条订单，你会先试哪种思路？',
    options: [
      { id: 'p04-quiz-a', text: '冒泡排序：相邻比较，简单直观', correct: false },
      { id: 'p04-quiz-b', text: '快速排序：分而治之，平均更快', correct: true },
    ],
    multi: false, checkMode: 'instant', variableName: '',
    explanation: '', correctText: '直觉很准！', wrongText: '再想想：百万级数据量下，O(n²) 会慢得多。',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F5F1E8', optionHoverBg: '#EDE7DA', accent: C.amberDeep,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 19, questionSize: 28, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：本质说明卡
  const essenceIcon = icon({
    id: 'p04-essence-icon', name: '排序本质图标', x: 22, y: 20, width: 46, height: 46,
    icon: 'info', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 14,
  });
  const essenceTitle = t({
    id: 'p04-essence-title', x: 80, y: 22, width: 360, height: 40, text: '一句话记住排序',
    style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
  });
  const essenceBody = t({
    id: 'p04-essence-body', x: 24, y: 80, width: 412, height: 220,
    text: '排序的本质：把无序的数据，按某个关键字重新排成有序序列。\n\n它决定了搜索、推荐与调度能不能又快又准——这也是本课要反复追问“为什么快”的原因。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
  });
  const essenceCard = group(
    [
      shape('roundRect', {
        id: 'p04-essence-bg', name: '排序本质卡片底板', x: 0, y: 0, width: 460, height: 320, radius: 24,
        fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow,
      }),
      essenceIcon, essenceTitle, essenceBody,
    ],
    { id: 'p04-essence', name: '一句话记住排序卡片', x: 1340, y: 600, width: 460, height: 320 },
  );

  const decoGlobe = icon({
    id: 'p04-deco-globe', name: '装饰地球', x: 1740, y: 156, width: 66, height: 66,
    icon: 'globe', color: '#D8D2C4', strokeWidth: 1.8,
  });

  const { prev, cta } = navPair({ prefix: 'p04', nextLabel: '继续：五个核心概念', nextPageId: 'sorting-concepts', y: 886, ctaWidth: 380 });
  const hint = t({
    id: 'p04-hint', x: 690, y: 928, width: 700, height: 30,
    text: '左侧场景卡可切换；右侧表格与热身题帮你先建立“规模感”。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p04-footer', 4, '排序为什么无处不在');

  add(p, decoGlobe, kicker, num, title, sub, ...sceneButtons, ...scenePanels, sceneHint, scaleTable, tableCaption, warmQuiz, essenceCard, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoGlobe, 'float', { startMode: 'delay', delay: 200, duration: 5200 });
  sceneButtons.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 240 + i * 50 }));
  animate(scenePanels[0], 'riseIn', { startMode: 'delay', delay: 380 });
  animate(scaleTable, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(tableCaption, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(warmQuiz, 'riseIn', { startMode: 'delay', delay: 520, duration: 600 });
  animate(essenceCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '我们先看四个和每个人都有关的场景。请同学依次点击左侧四张场景卡：电商榜单、搜索排序、数据库索引、骑手调度，每点一张，下面就会出现对应的排序难题。接着看右边的对比表：同样是排序，数据从 1 千条涨到 100 万条，冒泡 / 选择这类 O(n²) 算法会从“几毫秒”涨到“一个多小时”，而快速排序只要 0.3 秒左右——这就是我们要学算法的理由。最后做一道热身题：排序 100 万条订单，你会先试哪种思路？这道题不计分，选完会告诉你直觉对不对。',
    goal: '用四个真实场景和一张规模-耗时对比表，让学生直观感受排序的重要性与 O(n²) 与 O(n log n) 的差距。',
    points: [
      '四个场景：电商榜单、搜索排序、数据库索引、骑手调度，排序都是把数据变成决策的关键一步。',
      '数据规模每扩大 10 倍，O(n²) 的耗时约扩大 100 倍，O(n log n) 只扩大约 10 倍。',
      '排序的本质：按关键字把无序数据重排为有序序列，服务于搜索、推荐与调度。',
      '右侧热身题不计分，用来暴露直觉：百万级数据几乎不会选 O(n²) 的做法。',
    ],
    question: '为什么数据量从 1 万涨到 10 万，冒泡排序的耗时大约会涨 100 倍，而不是 10 倍？',
    answer: '因为冒泡排序的比较次数约为 n(n-1)/2，与 n² 成正比：n 扩大 10 倍，n² 就扩大 100 倍。',
    operation: '点击左侧四张场景卡切换对应说明面板；在右下热身题点选答案查看反馈（不计分）；点击「继续：五个核心概念」进入第 5 页；按 F 切换全屏。',
    transition: '既然排序这么重要，那怎么判断一个算法好不好？下一页先把五个评价关键词立起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 五个核心概念

function buildConceptsPage(): Page {
  const p = page('sorting-concepts', '五个核心概念', PAPER_BG);
  const kicker = pageKicker('p05-kicker', '概念地图 · KEY CONCEPTS');
  const num = pageNum('p05-num', 5);
  const title = pageTitle('p05-title', '读懂排序，先弄清五个关键词');
  const sub = pageSub('p05-sub', '点开标签页看定义，翻卡片查对比；把这五个词记住，后面的复杂度分析就顺了。');

  // 左侧标签页：四个核心定义
  const conceptTabs = tabs({
    id: 'p05-tabs', name: '排序五个核心概念标签页', x: 120, y: 284, width: 860, height: 470,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'p05-tab-time', label: '时间复杂度', icon: 'clock',
        title: '时间复杂度：数据变多，耗时会怎么涨？',
        body: '用大 O 记号描述“数据量 n 增大时，比较与交换次数的增长趋势”。\n\n• 冒泡、选择排序：都是 O(n²)\n• 快速排序：平均 O(n log n)\n\n记法：只保留最高阶项、忽略常数与低阶项，例如 3n² + 2n + 1 记作 O(n²)。',
      },
      {
        id: 'p05-tab-space', label: '空间复杂度', icon: 'database',
        title: '空间复杂度：额外借了多少内存？',
        body: '算法运行过程中额外占用的存储空间随 n 的增长趋势。\n\n• 冒泡、选择排序：只需几个临时变量，O(1)\n• 快速排序：靠递归，平均 O(log n) 递归栈，最坏 O(n)\n\n数据量越大，越要关心“原地排序”。',
      },
      {
        id: 'p05-tab-stable', label: '稳定性', icon: 'layers',
        title: '稳定性：相等元素还保持原来的先后吗？',
        body: '排序后，关键字相等的元素相对次序不变，就叫稳定。\n\n• 冒泡排序只在“严格大于”时交换，稳定\n• 选择排序与经典快速排序会远距离交换，通常不稳定\n\n多关键字排序、成绩同分保序都要用到稳定性。',
      },
      {
        id: 'p05-tab-inplace', label: '原地排序', icon: 'target',
        title: '原地排序：几乎不额外开数组',
        body: '只借助常数级额外空间、直接在原数组上交换的排序，称为原地排序。\n\n• 冒泡、选择、快速排序都在原数组上操作\n• 归并排序需要 O(n) 辅助数组，不是严格原地\n\n工程意义：内存紧张时，原地排序更省资源。',
      },
    ],
    style: {
      accent: C.amberDeep, cardBg: C.cream, cardBorder: C.rule, tabBg: '#F1ECE1',
      activeTabColor: C.amberDeep, tabColor: C.muted, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 24, fontSize: 19, titleSize: 23, tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 右侧 2×2 翻转卡：对比与易错点
  const flipSpecs = [
    {
      key: 'cmp', frontTitle: '比较 ≠ 交换', frontBody: '“看多少次”与“搬多少次”是一回事吗？', frontBg: C.ink, frontColor: C.onDark, frontAccent: C.amber,
      backTitle: '不是一回事', backBody: '比较决定“看”的次数，交换决定“搬”的次数；选择排序比较多、交换少。', backBg: C.cream, backColor: C.ink, backAccent: C.teal,
    },
    {
      key: 'stable', frontTitle: '稳定有什么用？', frontBody: '为什么成绩单要“先按学号、再按分数”？', frontBg: C.amber, frontColor: C.ink, frontAccent: C.ink,
      backTitle: '多关键字排序', backBody: '先按次关键字排，再按主关键字稳定排序，就能保留次关键字的顺序。', backBg: C.cream, backColor: C.ink, backAccent: C.amberDeep,
    },
    {
      key: 'nlogn', frontTitle: 'O(n log n) 一定快？', frontBody: '数据只有 10 个时，还要用快排吗？', frontBg: C.teal, frontColor: C.cream, frontAccent: C.amberLight,
      backTitle: '常数也重要', backBody: '数据很小时常数项影响大，工程上常对小数组改用插入排序。', backBg: C.cream, backColor: C.ink, backAccent: C.teal,
    },
    {
      key: 'quick', frontTitle: '快排一定不稳定？', frontBody: '稳定性由“相等的元素怎么处理”决定吗？', frontBg: C.violet, frontColor: C.cream, frontAccent: C.amberLight,
      backTitle: '可以做到稳定', backBody: '普通交换划分不稳定；若保持相等元素的相对次序，可做稳定版，但更费空间。', backBg: C.cream, backColor: C.ink, backAccent: C.violet,
    },
  ];
  const flipCards = flipSpecs.map((f, i) => flip({
    id: `p05-flip-${f.key}`, name: `概念翻牌 · ${f.frontTitle}`,
    x: 980 + (i % 2) * 420, y: 284 + Math.floor(i / 2) * 252, width: 400, height: 232,
    radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: f.frontTitle, body: f.frontBody, background: f.frontBg, color: f.frontColor, accent: f.frontAccent },
    back: { title: f.backTitle, body: f.backBody, background: f.backBg, color: f.backColor, accent: f.backAccent },
  }));

  // 底部速记条
  const mnemonic = t({
    id: 'p05-mnemonic', x: 120, y: 792, width: 1680, height: 64,
    text: '速记口诀：冒泡稳、选择省交换、快排最快但怕有序；O(n²) 怕数据量，O(n log n) 要防最坏。',
    background: { type: 'solid', color: C.note }, radius: 20, padding: 8,
    style: { fontSize: 21, fontWeight: 600, color: C.amberInk, align: 'center', valign: 'middle' },
  });

  const decoIcon = icon({
    id: 'p05-deco', name: '装饰学士帽', x: 1746, y: 156, width: 64, height: 64,
    icon: 'graduationCap', color: '#D8D2C4', strokeWidth: 1.8, rotation: -6,
  });

  const { prev, cta } = navPair({ prefix: 'p05', nextLabel: '进入第二章：冒泡排序', nextPageId: 'sorting-ch02', y: 878, ctaWidth: 400 });
  const hint = t({
    id: 'p05-hint', x: 704, y: 892, width: 760, height: 32,
    text: '切换标签页读定义，翻四张卡片记对比；记住口诀再进入冒泡排序。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p05-footer', 5, '五个核心概念');

  add(p, decoIcon, kicker, num, title, sub, conceptTabs, ...flipCards, mnemonic, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 220, duration: 5000 });
  animate(conceptTabs, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  flipCards.forEach((card, i) => animate(card, 'card-flip', { startMode: 'delay', delay: 320 + i * 70, duration: 720 }));
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '把排序学明白，靠的是五个评价词。先看左边标签页：时间复杂度讲“数据变多，耗时怎么涨”，用大 O 记号只留最高阶项；空间复杂度讲“额外借了多少内存”；稳定性讲“相等元素还保不保持原来的先后”；原地排序讲“要不要另开数组”。请同学们依次点开四个标签，再翻右边四张卡片：比较不等于交换、稳定性能做多关键字排序、O(n log n) 在小数据上未必更快、快排也能改成稳定版。最后一起读一遍底部的速记口诀。',
    goal: '建立评价排序算法的五个关键词：时间复杂度、空间复杂度、稳定性、原地排序、比较与交换次数的区别。',
    points: [
      '时间复杂度看增长趋势：O(n²) 与 O(n log n) 的差距随 n 增大而放大。',
      '空间复杂度看额外内存：冒泡、选择为 O(1)；快排递归栈平均 O(log n)、最坏 O(n)。',
      '稳定性：相等元素相对次序不变即为稳定；冒泡稳定，选择与经典快排通常不稳定。',
      '比较次数与交换次数是两把尺子：选择排序比较多、交换少，写操作贵时更划算。',
    ],
    question: '同分成绩单上，两位 90 分的同学原来按学号排，排序后希望还按学号先后，这要求排序算法具备什么性质？',
    answer: '要求算法是稳定的：关键字相等的元素相对次序不变。冒泡排序满足这一性质，选择排序则不满足。',
    operation: '点击左侧四个标签切换概念定义；点击右侧四张翻转卡片查看正反对比；按 F 切换全屏；点击「进入第二章：冒泡排序」进入第 6 页。',
    transition: '五个关键词都认识了，现在正式进入第二章：先看最直观的冒泡排序。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 章二 · 冒泡排序

/** 第二章装饰：三个上升的气泡（琥珀 + 青绿描边） */
function ch2BubblesDecor(): SceneNode[] {
  const b1 = shape('ellipse', {
    id: 'ch2-bubble-1', name: '上升气泡 · 大', x: 680, y: 168, width: 92, height: 92,
    fill: { type: 'none', color: C.amber }, stroke: { color: C.amber, width: 3 },
  });
  const b2 = shape('ellipse', {
    id: 'ch2-bubble-2', name: '上升气泡 · 中', x: 800, y: 244, width: 64, height: 64,
    fill: { type: 'none', color: C.tealLight }, stroke: { color: C.tealLight, width: 3 },
  });
  const b3 = shape('ellipse', {
    id: 'ch2-bubble-3', name: '上升气泡 · 小', x: 916, y: 176, width: 44, height: 44,
    fill: { type: 'solid', color: C.amber, opacity: 0.55 },
  });
  animate(b1, 'float', { startMode: 'delay', delay: 260, duration: 5200 });
  animate(b2, 'float-x', { startMode: 'delay', delay: 340, duration: 4600 });
  animate(b3, 'pop', { startMode: 'delay', delay: 420, duration: 520 });
  return [b1, b2, b3];
}

function buildCh02Page(): Page {
  return buildChapterPage({
    id: 'sorting-ch02',
    name: '章二 · 冒泡排序',
    kicker: 'CHAPTER 02 · BUBBLE SORT',
    index: '02',
    pageNo: 6,
    title: '冒泡排序',
    subtitle: '相邻比较、两两交换、大数上浮',
    desc: '冒泡排序是最容易理解的排序：反复比较相邻两个数，前大后小就交换。这一章我们会逐步推演一趟、读代码、做优化，再用地鼠小游戏把比较次数记牢。',
    missionTitle: '本章任务 · 三个标志',
    missionBody: '① 跟着五态演示走完一趟冒泡\n② 手推 [5, 2, 8, 1, 4] 每一趟的结果\n③ 敲对地鼠、答对快问快答，记住“一趟比较 n − 1 次”',
    hotspots: [
      { id: 'ch2-hs-pass', label: '一趟冒泡', x: 148, y: 760, color: C.amber, tip: '一趟冒泡：从最左端开始比较相邻两个数，前一个更大就交换；走到末尾时，整个数组中最大的数就“沉”到了最右端。' },
      { id: 'ch2-hs-swap', label: '比较与交换', x: 420, y: 760, color: C.tealLight, tip: '比较是“看一眼”，交换是“搬一次”。冒泡排序最坏要交换 n(n−1)/2 次，这正是它比选择排序“重”的地方。' },
      { id: 'ch2-hs-exit', label: '提前结束', x: 692, y: 760, color: C.violetLight, tip: '优化：加一个 swapped 标志位。如果某一趟一次交换都没发生，说明数组已经有序，可以直接 break，最好情况降到 O(n)。' },
    ],
    decor: ch2BubblesDecor(),
    ctaLabel: '开始本章：冒泡的思想',
    ctaPageId: 'sorting-bubble-idea',
    skipLabel: '直接去挑战：打地鼠',
    skipPageId: 'sorting-whack',
    hint: '先点三枚关键词热点看提示，再选一条路线出发。',
    footerLabel: '章二 · 冒泡排序（章节过场）',
    notes: {
      minutes: 2,
      script: '第二章我们进入冒泡排序。名字很形象：就像水里的气泡，大的会先“浮”上去——放到数组里，就是每比较一次相邻的两个数，较大的那个往右挪一格，一趟走完，最大的数一定停在最右边。这一章的任务有三个：第一，跟着柱状演示把一趟冒泡走完；第二，手推 [5, 2, 8, 1, 4] 每一趟的结果；第三，玩一关打地鼠，把“一趟要比较 n − 1 次”牢牢记牢。先请一位同学点左下角“一趟冒泡”和“提前结束”两个热点，读一读提示。想直接挑战的同学可以点右侧「直接去挑战：打地鼠」。',
      goal: '明确冒泡排序“相邻比较、大数上浮”的核心思想，以及本章的三个学习任务。',
      points: [
        '一趟冒泡：从左到右比较相邻两数，前大后小就交换，最大值沉到末尾。',
        '一趟需要比较 n − 1 次；n 个数最多需要 n − 1 趟，总计 n(n−1)/2 次比较。',
        '优化：swapped 标志位让“已经有序”的数组在第一趟后提前结束。',
        '本章路线：思想演示 → 手推表格 → 代码解读 → 优化 → 打地鼠闯关 → 快问快答。',
      ],
      question: '冒泡排序的名字为什么叫“冒泡”？气泡是怎么“冒”上去的？',
      answer: '因为每比较一次相邻的两个数，较大的数就向右移动一格；一趟结束后，最大的数会“浮”到数组末尾，就像大气泡浮到水面。',
      operation: '单击左下三枚圆形热点查看关键词提示；单击「开始本章：冒泡的思想」进入第 7 页，或单击「直接去挑战：打地鼠」跳到第 11 页；按 F 切换全屏。',
      transition: '先跟着第 7 页的演示，把一趟冒泡的每一步看清楚。',
    },
  });
}

// ---------------------------------------------------------------- 07 冒泡排序的思想（五态逐步演示）

function buildBubbleIdeaPage(): Page {
  const p = page('sorting-bubble-idea', '冒泡排序的思想', PAPER_BG);
  const kicker = pageKicker('p07-kicker', '算法思想 · IDEA OF BUBBLE SORT');
  const num = pageNum('p07-num', 7);
  const title = pageTitle('p07-title', '冒泡排序：让大数像气泡一样浮到末尾');
  const sub = pageSub('p07-sub', '数组 [5, 2, 8, 1, 4]：反复比较相邻两个数，前大后小就交换；每趟结束，最大的数“浮”到最右边。点「下一步」看完整一趟。');

  // 五个状态：初始 + 4 次相邻比较
  const stateSpecs = [
    { values: [5, 2, 8, 1, 4], highlight: [] as number[], caption: '初始数组 [5, 2, 8, 1, 4]：从最左端开始，依次比较相邻的两个数。' },
    { values: [2, 5, 8, 1, 4], highlight: [0, 1], caption: '第 1 次比较：5 > 2，交换 → [2, 5, 8, 1, 4]。较大的 5 向右“冒”了一格。' },
    { values: [2, 5, 8, 1, 4], highlight: [1, 2], caption: '第 2 次比较：5 < 8，不交换 → [2, 5, 8, 1, 4]。继续把指针向右移一格。' },
    { values: [2, 5, 1, 8, 4], highlight: [2, 3], caption: '第 3 次比较：8 > 1，交换 → [2, 5, 1, 8, 4]。' },
    { values: [2, 5, 1, 4, 8], highlight: [3, 4], caption: '第 4 次比较：8 > 4，交换 → [2, 5, 1, 4, 8]。一趟结束，最大值 8 沉到末尾！' },
  ];
  const stateGroups = stateSpecs.map((spec, i) => barState({
    id: `p07-state-${i}`, name: `冒泡第 ${i} 状态`, values: spec.values, highlight: spec.highlight,
    x: 160, y: 300, barW: 140, gap: 36, baseLine: 300, minH: 60, maxBarH: 176,
    caption: spec.caption, visible: i === 0,
  }));

  // 控制按钮：下一步（嵌套条件分支推进状态）与重来
  const nextBtn = amberBtn({ id: 'p07-next', name: '下一步按钮', label: '下一步', x: 160, y: 738, width: 224, height: 62, icon: 'chevronRight', iconPosition: 'right', fontSize: 24 });
  const nextShake = animate(nextBtn, 'shake', { trigger: 'manual' });
  animate(nextBtn, 'pop', { trigger: 'click', duration: 340 });
  const resetBtn = ghostBtn({ id: 'p07-reset', name: '重来按钮', label: '重来', x: 402, y: 738, width: 168, height: 62, icon: 'refresh', iconPosition: 'left', fontSize: 22 });
  animate(resetBtn, 'pop', { trigger: 'click', duration: 340 });

  const advance = (step: number): Action[] => {
    if (step >= 4) return [act.play('p07-next', nextShake.id)];
    const actions: Action[] = [
      act.setVar('sorting_bubble_step', String(step + 1)),
      act.hide(`p07-state-${step}`, 'none'),
      act.show(`p07-state-${step + 1}`, 'pop'),
    ];
    if (step + 1 === 4) {
      actions.push(act.show('p07-spark', 'none'), act.audio('sorting-asset-success', false));
    }
    return actions;
  };
  const branchAt = (step: number): Action => act.branch(
    when('sorting_bubble_step', 'eq', String(step)),
    advance(step),
    step < 4 ? [branchAt(step + 1)] : [],
  );
  interact(nextBtn, 'click', [act.audio('sorting-asset-click', false), branchAt(0)]);

  const resetDemo = (showEffect: 'none' | 'pop', withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('sorting-asset-click', false)] : []),
    act.setVar('sorting_bubble_step', '0'),
    act.hide('p07-spark', 'none'),
    ...stateSpecs.slice(1).map((_, i) => act.hide(`p07-state-${i + 1}`, 'none')),
    act.show('p07-state-0', showEffect),
  ];
  interact(resetBtn, 'click', resetDemo('pop', true));

  const hint = t({
    id: 'p07-hint', x: 598, y: 750, width: 440, height: 36,
    text: '点「下一步」逐步推演一趟；点「重来」或按 R 回到初始状态。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  const spark = effect({
    id: 'p07-spark', name: '一趟完成星光特效', x: 160, y: 300, width: 844, height: 412,
    kind: 'sparkles', colors: [C.amber, C.tealLight, C.cream], count: 16, speed: 1.1, size: 0.9,
    loop: false, autoPlay: false, visible: false,
  });

  // 右侧说明卡：状态与计数动态联动
  const card = group(
    [
      shape('roundRect', {
        id: 'p07-card-bg', name: '演示说明卡底板', x: 0, y: 0, width: 740, height: 410, radius: 26,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'p07-card-title', x: 26, y: 16, width: 688, height: 40, text: '一趟冒泡 · 4 次比较',
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p07-card-body', x: 26, y: 62, width: 688, height: 86,
        text: '数组长度 n = 5，一趟需要比较 n − 1 = 4 次：每次比较相邻两个数，前者大就交换。',
        style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: 'p07-card-state', x: 26, y: 152, width: 688, height: 40,
        text: `当前状态：{{sorting_bubble_step == "0" ? "初始数组" : sorting_bubble_step == "1" ? "第 1 次比较：5 与 2" : sorting_bubble_step == "2" ? "第 2 次比较：5 与 8" : sorting_bubble_step == "3" ? "第 3 次比较：8 与 1" : "第 4 次比较：8 与 4"}}`,
        style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle' },
      }),
      t({
        id: 'p07-card-count', x: 26, y: 198, width: 688, height: 44,
        text: '已比较 {{sorting_bubble_step}} / 4 次',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle' },
      }),
      t({
        id: 'p07-card-note', x: 26, y: 254, width: 688, height: 132,
        text: '每比较完一对，较大的数就向右“冒”一格；\n一趟结束时，整个数组中最大的数一定停在最右端。\n所以第 2 趟只需要比较前 4 个数，即 3 次。',
        style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'p07-card', name: '冒泡演示说明卡', x: 1060, y: 300, width: 740, height: 410 },
  );

  const explainFlip = flip({
    id: 'p07-flip', name: '翻转卡 · 第 2 趟为什么少比一次', x: 1060, y: 726, width: 740, height: 200,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么第 2 趟只需比较 3 次？', body: '提示：第 1 趟结束时，哪个数已经站在了最后？', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: '最后一位已经就位', body: '第 1 趟把最大值 8 送到末尾，下一趟只需比较前 4 个数，即 3 次。', background: C.cream, color: C.ink, accent: C.teal },
  });

  const { prev, cta } = navPair({ prefix: 'p07', nextLabel: '继续：手推一趟冒泡', nextPageId: 'sorting-bubble-pass', y: 906, ctaWidth: 400 });
  const footer = pageFooter('p07-footer', 7, '冒泡排序的思想');

  add(p, kicker, num, title, sub, ...stateGroups, nextBtn, resetBtn, hint, spark, card, explainFlip, prev, cta, footer);

  interact(p, 'pageEnter', resetDemo('none', false));
  interact(p, 'keyDown', resetDemo('pop', true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(stateGroups[0], 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(card, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(explainFlip, 'card-flip', { startMode: 'delay', delay: 440, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来看一趟冒泡怎么走。数组是 [5, 2, 8, 1, 4]，我们从最左边开始，比较相邻的两个数：5 和 2，5 比 2 大，交换，变成 [2, 5, 8, 1, 4]；接着比较 5 和 8，前小后大，不换；再比较 8 和 1，交换，变成 [2, 5, 1, 8, 4]；最后比较 8 和 4，交换，得到 [2, 5, 1, 4, 8]。请大家点「下一步」一步一步看，右侧会同步显示“当前状态”和“已比较 x / 4 次”。注意：一趟一共比较了 4 次，最大值 8 已经沉到末尾。点「重来」或按 R 可以回到初始状态再走一遍；还可以翻开下面的卡片，想想为什么第 2 趟只需要比较 3 次。',
    goal: '通过五态柱状演示，让学生亲眼看到“相邻比较、前大后小交换、最大值沉底”的完整过程。',
    points: [
      '一趟冒泡 = 从最左端开始比较相邻两数，共比较 n − 1 = 4 次。',
      '每一步只有两种动作：前大后小就交换，否则指针右移。',
      '一趟结束后，最大值 8 到达末尾，下一趟只需比较前 4 个数。',
      '动态文本“已比较 x / 4 次”与右侧说明卡同步更新，用于课堂提问核对进度。',
    ],
    question: '第 1 趟比较了 4 次，交换了 3 次；为什么第 2 趟只需要比较 3 次？',
    answer: '因为第 1 趟已经把最大值 8 放到最右端，它已经就位，不需要再参与比较。',
    operation: '连续点击「下一步」推进 5 个状态，观察左侧柱状图和右侧“当前状态”“已比较”变化；点「重来」或按 R 回到初始；点击下方翻转卡查看第 2 趟的解释；按 F 切换全屏。',
    transition: '演示看完了，接下来动笔：把每一趟的比较与交换写进表格，亲手推一遍。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 一趟冒泡的手工推演

function buildBubblePassPage(): Page {
  const p = page('sorting-bubble-pass', '一趟冒泡的手工推演', PAPER_BG);
  const kicker = pageKicker('p08-kicker', '手推推演 · TRACE BY HAND');
  const num = pageNum('p08-num', 8);
  const title = pageTitle('p08-title', '手推一趟冒泡：每一步都写下来');
  const sub = pageSub('p08-sub', '用表格记录“比较谁、是否交换”，再切换标签页查看每一趟的结果——考试最爱考的，就是这一张表。');

  // 左：推演表格
  const passTable = table({
    id: 'p08-table', name: '一趟冒泡推演表', x: 120, y: 284, width: 860, height: 390,
    columns: ['比较次序', '比较的两个数', '是否交换', '数组状态'],
    rows: [
      ['第 1 次', '5 与 2', '交换', '2 5 8 1 4'],
      ['第 2 次', '5 与 8', '不交换', '2 5 8 1 4'],
      ['第 3 次', '8 与 1', '交换', '2 5 1 8 4'],
      ['第 4 次', '8 与 4', '交换', '2 5 1 4 8'],
    ],
    columnWeights: [0.8, 1.05, 0.8, 1.35],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 20, headerFontSize: 20,
      paddingX: 16, rowHeight: 70, headerHeight: 56, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  // 三枚汇总胶囊
  const chips = [
    { id: 'p08-chip-cmp', text: '本趟比较 4 次', x: 120, w: 270, color: C.amberInk, bg: C.amberTint },
    { id: 'p08-chip-swap', text: '本趟交换 3 次', x: 410, w: 270, color: C.tealDeep, bg: C.tealTint },
    { id: 'p08-chip-lock', text: '锁定最大值 8', x: 700, w: 280, color: C.violet, bg: C.violetTint },
  ].map((chip) => t({
    id: chip.id, name: `推演汇总 · ${chip.text}`, x: chip.x, y: 696, width: chip.w, height: 56, text: chip.text,
    background: { type: 'solid', color: chip.bg }, radius: 18, padding: 6,
    style: { fontSize: 21, fontWeight: 700, color: chip.color, align: 'center', valign: 'middle' },
  }));

  // 右：四趟结果标签页
  const passTabs = tabs({
    id: 'p08-tabs', name: '每一趟冒泡的结果标签页', x: 1020, y: 284, width: 780, height: 384,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'p08-tab-1', label: '第 1 趟', icon: 'refresh', title: '第 1 趟 → [2, 5, 1, 4, 8]', body: '比较 4 次、交换 3 次。最大值 8 已经沉到最右端，下一趟只在前面 4 个数里比较。' },
      { id: 'p08-tab-2', label: '第 2 趟', icon: 'refresh', title: '第 2 趟 → [2, 1, 4, 5, 8]', body: '在前 4 个数中比较 3 次、交换 2 次：5 与 1 交换、5 与 4 交换，5 就位。' },
      { id: 'p08-tab-3', label: '第 3 趟', icon: 'refresh', title: '第 3 趟 → [1, 2, 4, 5, 8]', body: '在前 3 个数中比较 2 次、交换 1 次：2 与 1 交换，接着 2 < 4 不再交换。' },
      { id: 'p08-tab-4', label: '第 4 趟', icon: 'check', title: '第 4 趟 → [1, 2, 4, 5, 8] ✓', body: '只剩前 2 个数：比较 1 次、不交换，数组已有序。总计比较 4 + 3 + 2 + 1 = 10 次。' },
    ],
    style: {
      accent: C.amberDeep, cardBg: C.cream, cardBorder: C.rule, tabBg: '#F1ECE1',
      activeTabColor: C.amberDeep, tabColor: C.muted, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 14, cardRadius: 22, fontSize: 19, titleSize: 23, tabSize: 18,
    },
    shadow: cardShadow,
  });

  // 右下：四趟步骤条（点击写变量）+ 累计比较动态文本
  const passStepper = stepper({
    id: 'p08-stepper', name: '四趟比较次数步骤条', x: 1020, y: 690, width: 780, height: 160,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'sorting_pass',
    steps: [
      { id: 'p08-step-1', title: '第 1 趟', desc: '4 次比较', icon: 'refresh' },
      { id: 'p08-step-2', title: '第 2 趟', desc: '3 次比较', icon: 'refresh' },
      { id: 'p08-step-3', title: '第 3 趟', desc: '2 次比较', icon: 'refresh' },
      { id: 'p08-step-4', title: '第 4 趟', desc: '1 次比较', icon: 'check' },
    ],
    style: {
      accent: C.amber, doneColor: C.teal, lineColor: '#D8D2C4', titleColor: C.ink, descColor: C.body,
      cardBg: '#FBF8F1', borderColor: C.rule, titleSize: 19, descSize: 15, radius: 16,
    },
    shadow: softShadow,
  });
  const passDynamic = t({
    id: 'p08-dynamic', x: 1020, y: 860, width: 780, height: 40,
    text: `累计比较：{{sorting_pass == "0" ? "4" : sorting_pass == "1" ? "7" : sorting_pass == "2" ? "9" : "10"}} 次 · 共 4 趟完成排序（n(n−1)/2 = 10）`,
    style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });

  const decoIcon = icon({
    id: 'p08-deco', name: '装饰清单', x: 1746, y: 156, width: 64, height: 64,
    icon: 'list', color: '#D8D2C4', strokeWidth: 1.8, rotation: 4,
  });

  const { prev, cta } = navPair({ prefix: 'p08', nextLabel: '继续：冒泡排序代码', nextPageId: 'sorting-bubble-code', y: 906, ctaWidth: 380 });
  const hint = t({
    id: 'p08-hint', x: 690, y: 920, width: 760, height: 32,
    text: '切换标签页看每趟结果；点步骤条看累计比较次数如何累加。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p08-footer', 8, '一趟冒泡的手工推演');

  add(p, decoIcon, kicker, num, title, sub, passTable, ...chips, passTabs, passStepper, passDynamic, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 220, duration: 5000 });
  animate(passTable, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 600 });
  animate(passTabs, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  chips.forEach((chip, i) => animate(chip, 'pop', { startMode: 'delay', delay: 420 + i * 60 }));
  animate(passStepper, 'riseIn', { startMode: 'delay', delay: 480, duration: 580 });
  animate(passDynamic, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '现在把刚才的演示变成一张表。数组 [5, 2, 8, 1, 4]：第 1 趟第 1 次比较 5 与 2，交换，数组变成 2 5 8 1 4；第 2 次比较 5 与 8，不交换；第 3 次比较 8 与 1，交换，变成 2 5 1 8 4；第 4 次比较 8 与 4，交换，得到 2 5 1 4 8。所以一趟共比较 4 次、交换 3 次，最大值 8 被锁定在最右边。接着请同学切换右侧四个标签页，看第 2、3、4 趟分别比了几次、交换了几次；再点下面步骤条，右上角“累计比较”会告诉你四趟之后一共比较了 10 次，也就是 n(n − 1) / 2 = 5 × 4 / 2 = 10。',
    goal: '会用表格手推一趟冒泡，并能通过四趟结果与累计比较次数得出 n(n−1)/2 的结论。',
    points: [
      '一趟冒泡：比较 4 次、交换 3 次，最大值 8 就位。',
      '第 2 趟只比前 4 个数（3 次），第 3 趟比前 3 个数（2 次），第 4 趟只比前 2 个数（1 次）。',
      '四趟总比较次数 = 4 + 3 + 2 + 1 = 10 = n(n−1)/2。',
      '手推时先写“比较的两个数”，再判断“是否交换”，最后写“数组状态”，不容易乱。',
    ],
    question: '如果数组一开始就是 [1, 2, 4, 5, 8]（已经有序），按表格规则走完四趟，一共会交换几次？',
    answer: '一次也不会交换，比较次数仍然是 10 次；加上 swapped 标志位后，第 1 趟发现没有交换就能提前结束，只需 4 次比较。',
    operation: '点击右侧四个标签页查看各趟结果；点击下方步骤条查看累计比较次数；按 F 切换全屏；点击「继续：冒泡排序代码」进入第 9 页。',
    transition: '手推没问题了，我们把这张表翻译成真正的代码。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 冒泡排序代码解读

function buildBubbleCodePage(): Page {
  const p = page('sorting-bubble-code', '冒泡排序代码解读', PAPER_BG);
  const kicker = pageKicker('p09-kicker', '代码时间 · CODE READING');
  const num = pageNum('p09-num', 9);
  const title = pageTitle('p09-title', '七行代码看懂冒泡排序', 1000);
  const sub = pageSub('p09-sub', '先读代码、再看循环边界，最后用一道选择题检验：内层循环为什么写成 n − 1 − i？', 1000);

  const code = codeBlock({
    id: 'p09-code', name: '冒泡排序 Python 代码块', x: 120, y: 284, width: 880, height: 400,
    language: 'python', filename: 'bubble_sort.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [5, 6],
    code: [
      'def bubble_sort(arr):',
      '    n = len(arr)',
      '    for i in range(n - 1):          # 共 n - 1 趟',
      '        for j in range(n - 1 - i):  # 每趟比较 n - 1 - i 次',
      '            if arr[j] > arr[j + 1]:',
      '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
      '    return arr',
    ].join('\n'),
    style: {
      background: C.codeBg, headerBg: C.codeHead, headerColor: C.amberLight, textColor: '#E5E7EB',
      lineNumberColor: '#6B7280', accent: C.amber, fontSize: 20, lineHeight: 1.8, radius: 20, padding: 24,
    },
    shadow: cardShadow,
  });

  const hsBound = hotspot({
    id: 'p09-hs-bound', name: '热点 · 循环边界', x: 928, y: 462, width: 40, height: 40,
    label: '边界', labelColor: C.ink, labelPosition: 'left', color: C.amber, pulse: true, tipWidth: 330,
    tip: '为什么是 n − 1 − i？第 i 趟结束后，末尾 i 个元素已经是最大的 i 个数，只需在剩下的前 n − 1 − i 个位置上比较相邻元素。',
  });

  const noteCard = group(
    [
      shape('roundRect', {
        id: 'p09-note-bg', name: '循环边界要点底板', x: 0, y: 0, width: 880, height: 168, radius: 24,
        fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p09-note-icon', name: '循环边界要点图标', x: 22, y: 16, width: 42, height: 42,
        icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p09-note-title', x: 76, y: 16, width: 760, height: 40, text: '三行读懂循环边界',
        style: { fontSize: 24, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p09-note-body', x: 22, y: 60, width: 836, height: 96,
        text: '① 外层 i 从 0 到 n − 2：一共 n − 1 趟，每趟锁定一个最大值；\n② 内层 j 从 0 到 n − 2 − i：末尾 i 个位置已经排好，不必再比；\n③ 只有 arr[j] > arr[j + 1] 才交换：相等不交换，所以冒泡是稳定排序。',
        style: { fontSize: 18, fontWeight: 400, color: '#5B4212', lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'p09-note', name: '循环边界要点卡', x: 120, y: 700, width: 880, height: 168 },
  );

  const codeQuiz = quiz({
    id: 'p09-quiz', name: '循环边界选择题', x: 1060, y: 284, width: 740, height: 590,
    prefix: '代码理解 · 第 1 题',
    question: '冒泡排序的内层循环写成 range(n - 1 - i)，主要目的是什么？',
    options: [
      { id: 'p09-opt-a', text: '只比较尚未排好的前 n − 1 − i 个位置，跳过已就位的最大值', correct: true },
      { id: 'p09-opt-b', text: '减少外层循环的趟数，把复杂度降为 O(n log n)', correct: false },
      { id: 'p09-opt-c', text: '保证排序稳定，跳过所有相等的元素', correct: false },
      { id: 'p09-opt-d', text: '让数组下标从 1 开始计数', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'sorting_bubble_code',
    explanation: '第 i 趟结束后，末尾 i 个元素已经是最大的 i 个数，只需在剩下的前 n − 1 − i 个位置上比较相邻元素。',
    correctText: '答对了！循环边界就是“已排好的不再看”。', wrongText: '再想想：每趟结束后，末尾有几个数已经就位了？',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F5F1E8', optionHoverBg: '#EDE7DA', accent: C.amberDeep,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 20, questionSize: 28, radius: 22,
    },
    shadow: cardShadow,
  });

  const statusText = t({
    id: 'p09-status', x: 1060, y: 886, width: 740, height: 36,
    text: `作答记录：{{sorting_bubble_code == "correct" ? "答对 · 边界理解到位" : sorting_bubble_code == "wrong" ? "再想想：已就位的元素不用再比" : "待作答"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = navPair({ prefix: 'p09', nextLabel: '继续：冒泡的优化', nextPageId: 'sorting-bubble-optimize', y: 906, ctaWidth: 360 });
  const hint = t({
    id: 'p09-hint', x: 660, y: 920, width: 380, height: 32,
    text: '答完题看解析；按 R 可重置本页作答。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p09-footer', 9, '冒泡排序代码解读');

  add(p, kicker, num, title, sub, code, hsBound, noteCard, codeQuiz, statusText, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 620 });
  animate(codeQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(hsBound, 'pop', { startMode: 'delay', delay: 460 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 600 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这段七行代码就是冒泡排序的标准写法。第一行定义函数，第二行取长度 n；第三行外层循环 i 从 0 到 n − 2，一共 n − 1 趟；第四行内层循环 j 从 0 到 n − 2 − i，也就是每趟比较 n − 1 − i 次；第五行判断前一个是否大于后一个，是就交换。请大家注意高亮的第 5、6 行——它们是交换的分支。有同学会问：为什么内层要减去 i？可以点一下代码区右侧的“边界”热点，看提示：第 i 趟结束后，末尾 i 个元素已经是最大的 i 个数。接着做右侧选择题，答错也没关系，看解析再试一次；按 R 可以重置本页重新作答。',
    goal: '读懂冒泡排序的标准代码，理解外层 n − 1 趟与内层 n − 1 − i 次比较的边界含义。',
    points: [
      '外层循环控制“趟数”：i 从 0 到 n − 2，共 n − 1 趟，每趟锁定一个最大值。',
      '内层循环控制“每趟比较次数”：j 从 0 到 n − 2 − i。',
      '交换条件 arr[j] > arr[j + 1] 只在严格逆序时成立，因此冒泡排序稳定。',
      '循环边界是高频考点：可结合“已就位的元素不再比较”来记忆。',
    ],
    question: '如果把内层循环写成 range(n - 1)（不减 i），程序还能排对吗？会多做什么？',
    answer: '仍能排对，但每趟都会把已经就位的末尾元素再比较一次，做无用功，比较次数从 n(n−1)/2 增加到约 n²。',
    operation: '点击代码区右侧「边界」热点查看提示；点击右侧选择题选项即时判题并显示解析；按 R 重置本页作答；按 F 切换全屏；点击「继续：冒泡的优化」进入第 10 页。',
    transition: '能排对还不够——能不能让它更聪明？下一页给冒泡加一个“提前结束”的标志位。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 优化：提前结束的冒泡

function buildBubbleOptimizePage(): Page {
  const p = page('sorting-bubble-optimize', '优化：提前结束的冒泡', PAPER_BG);
  const kicker = pageKicker('p10-kicker', '优化思维 · EARLY EXIT');
  const num = pageNum('p10-num', 10);
  const title = pageTitle('p10-title', '加一个标志位，让冒泡提前收工', 1000);
  const sub = pageSub('p10-sub', '如果某一趟一次交换都没发生，说明数组已经有序，可以直接结束。拖动滑块，看看 n 与比较次数的关系。', 1100);

  const code = codeBlock({
    id: 'p10-code', name: '带标志位的冒泡排序代码块', x: 120, y: 284, width: 800, height: 460,
    language: 'python', filename: 'bubble_sort_opt.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [9, 10],
    code: [
      'def bubble_sort_opt(arr):',
      '    n = len(arr)',
      '    for i in range(n - 1):',
      '        swapped = False',
      '        for j in range(n - 1 - i):',
      '            if arr[j] > arr[j + 1]:',
      '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
      '                swapped = True',
      '        if not swapped:      # 一趟没交换 → 已经有序',
      '            break',
      '    return arr',
    ].join('\n'),
    style: {
      background: C.codeBg, headerBg: C.codeHead, headerColor: C.amberLight, textColor: '#E5E7EB',
      lineNumberColor: '#6B7280', accent: C.amber, fontSize: 18, lineHeight: 1.55, radius: 20, padding: 22,
    },
    shadow: cardShadow,
  });

  const tipsCard = group(
    [
      shape('roundRect', {
        id: 'p10-tips-bg', name: '优化提示卡底板', x: 0, y: 0, width: 800, height: 134, radius: 22,
        fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p10-tips-icon', name: '优化提示图标', x: 18, y: 14, width: 40, height: 40,
        icon: 'zap', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p10-tips-title', x: 70, y: 12, width: 700, height: 36, text: '优化前后差在哪？',
        style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p10-tips-body', x: 18, y: 54, width: 764, height: 76,
        text: '• 最好情况（本来就有序）：只跑 1 趟，比较 n − 1 次就 break，时间 O(n)；\n• 最坏 / 平均：仍是 O(n²)，空间 O(1)，稳定；考点是“利用已有序信息提前结束”。',
        style: { fontSize: 17, fontWeight: 400, color: '#5B4212', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'p10-tips', name: '优化提示卡', x: 120, y: 760, width: 800, height: 134 },
  );

  // 右上：滑块调节数组长度 n
  const nSlider = slider({
    id: 'p10-slider', name: '数组长度 n 滑块', x: 960, y: 284, width: 600, height: 130,
    label: '数组长度 n', min: 5, max: 12, step: 1, value: 6, unit: ' 个元素', decimals: 0, showValue: true,
    variableName: 'sorting_n', syncFromVariable: true,
    trackColor: C.track, fillColor: C.amber, thumbColor: C.ink, textColor: C.ink, fontSize: 21,
  });

  // 右中：比较次数动态计算卡
  const calcCard = group(
    [
      shape('roundRect', {
        id: 'p10-calc-bg', name: '比较次数计算卡底板', x: 0, y: 0, width: 600, height: 216, radius: 24,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      t({
        id: 'p10-calc-title', x: 24, y: 14, width: 552, height: 36, text: '比较次数算一算',
        style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p10-calc-worst', x: 24, y: 58, width: 552, height: 40,
        text: '最坏情况（逆序）：n(n−1)/2 = {{sorting_n * (sorting_n - 1) / 2}} 次',
        style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
      }),
      t({
        id: 'p10-calc-best', x: 24, y: 104, width: 552, height: 40,
        text: '最好情况（已有序）：n − 1 = {{sorting_n - 1}} 次',
        style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, valign: 'middle' },
      }),
      t({
        id: 'p10-calc-note', x: 24, y: 150, width: 552, height: 54,
        text: '拖动滑块试试：n 从 5 变到 12，最坏比较次数从 10 涨到 66。',
        style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'p10-calc', name: '比较次数计算卡', x: 960, y: 430, width: 600, height: 216 },
  );

  // 右下：速查表
  const refTable = table({
    id: 'p10-table', name: '数组长度与比较次数速查表', x: 960, y: 662, width: 600, height: 250,
    columns: ['数组长度 n', '最坏比较', '已有序时比较'],
    rows: [
      ['5', '10 次', '4 次'],
      ['8', '28 次', '7 次'],
      ['10', '45 次', '9 次'],
      ['12', '66 次', '11 次'],
    ],
    columnWeights: [1, 1, 1.1],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 17, headerFontSize: 17,
      paddingX: 14, rowHeight: 42, headerHeight: 42, radius: 18, align: 'left',
    },
    shadow: cardShadow,
  });

  const { prev, cta } = navPair({ prefix: 'p10', nextLabel: '下一关：打地鼠挑战', nextPageId: 'sorting-whack', y: 906, ctaWidth: 380 });
  const hint = t({
    id: 'p10-hint', x: 690, y: 920, width: 760, height: 32,
    text: '拖动滑块看比较次数；速查表的数字可以当考试速算用。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p10-footer', 10, '优化：提前结束的冒泡');

  add(p, kicker, num, title, sub, code, tipsCard, nSlider, calcCard, refTable, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 600 });
  animate(nSlider, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(calcCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(refTable, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '好的算法要会“看情况收工”。看左边这段带标志位的冒泡：每趟开始先把 swapped 设为 False，一旦发生交换就把它设为 True；一趟走完如果 swapped 还是 False，说明一次交换都没发生——数组已经有序，直接 break。右边有一个滑块，请同学拖动“数组长度 n”，观察“最坏情况 n(n−1)/2”和“最好情况 n−1”两个数字同步变化：n = 12 时最坏要 66 次比较，而如果本来就有序，只要 11 次。注意这并不改变最坏复杂度，仍然是 O(n²)，但它把“已经有序”这种常见情况利用起来了。下面的速查表可以课后自己核对。',
    goal: '理解 swapped 标志位的优化原理，能用滑块与公式算出不同 n 下的最坏与最好比较次数。',
    points: [
      'swapped 标志位：一趟没有任何交换就提前 break。',
      '最好情况 O(n)（本来就有序，只跑 1 趟），最坏与平均仍是 O(n²)。',
      '最坏比较次数 n(n−1)/2；最好情况 n−1 次比较、0 次交换。',
      '空间复杂度仍为 O(1)，稳定性保持不变。',
    ],
    question: '数组 [1, 2, 3, 4, 5] 用优化前的冒泡排序会排几趟？优化后呢？',
    answer: '优化前仍要老实走完 n − 1 = 4 趟，共 10 次比较；优化后第 1 趟没有发生交换就直接 break，只比较了 4 次。',
    operation: '拖动右侧「数组长度 n」滑块，观察两个动态公式同步变化；对照下方速查表核对；按 F 切换全屏；点击「下一关：打地鼠挑战」进入第 11 页。',
    transition: '理论讲完了，来一关打地鼠，把“一趟要比较几次”变成肌肉记忆。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 打地鼠 · 比较次数挑战

function buildWhackPage(): Page {
  const p = page('sorting-whack', '打地鼠·比较次数挑战', PAPER_BG);
  const kicker = pageKicker('p11-kicker', '冒泡闯关 · BUBBLE PASS');
  const num = pageNum('p11-num', 11);
  const title = pageTitle('p11-title', '打地鼠：冒泡排序第一趟要比较几次？', 1500);
  const sub = pageSub('p11-sub', '题目：对数组 [7, 4, 9, 2, 6] 做冒泡排序，第一趟需要比较 ____ 次？比较次数是几，就敲几只地鼠。');

  // 左侧题面卡
  const cardBg = shape('roundRect', {
    id: 'p11-card-bg', name: '题面底板', x: 120, y: 280, width: 520, height: 610, radius: 28,
    fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const badgeText = t({
    id: 'p11-badge', x: 150, y: 302, width: 260, height: 36, text: '闯关 01 · 比较次数',
    background: { type: 'solid', color: C.note }, radius: 18, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });
  const arrayText = t({
    id: 'p11-array', x: 150, y: 354, width: 460, height: 62, text: '[7, 4, 9, 2, 6]',
    style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.2 },
  });
  const askText = t({
    id: 'p11-ask', x: 150, y: 424, width: 460, height: 66,
    text: '第一趟从左到右比较相邻两数，要比较几次？',
    style: { fontSize: 21, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
  });
  const counter = t({
    id: 'p11-counter', x: 150, y: 500, width: 460, height: 60, text: '已敲 {{sorting_whack_hits}} / 4 只',
    background: { type: 'solid', color: C.amberTint }, radius: 16, padding: 4,
    style: { fontSize: 30, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'p11-state', x: 150, y: 572, width: 460, height: 36,
    text: `{{sorting_whack_hits == "4" ? "达标！4 次比较 = n − 1" : "继续敲，别超过 4 只"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.tealDeep, align: 'center', valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'p11-reset', name: '重新开始按钮', label: '重新开始', x: 150, y: 630, width: 210, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const tipBtn = ghostBtn({ id: 'p11-tip-btn', name: '看提示按钮', label: '看提示', x: 374, y: 630, width: 180, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipCard = group(
    [
      shape('roundRect', { id: 'p11-tip-bg', name: '比较次数提示底板', x: 0, y: 0, width: 460, height: 104, radius: 18, fill: { type: 'solid', color: '#EAF6F2' }, stroke: { color: '#B7E0D8', width: 2 } }),
      icon({ id: 'p11-tip-icon', name: '比较次数提示图标', x: 14, y: 30, width: 36, height: 36, icon: 'lightbulb', color: C.tealDeep, strokeWidth: 2.1 }),
      t({ id: 'p11-tip-text', name: '比较次数提示文字', x: 58, y: 10, width: 390, height: 84, text: '提示：n = 5 个元素，一趟要比较相邻的 n − 1 = 4 对，从最左端一直比到最右端。', style: { fontSize: 17, fontWeight: 500, color: '#1F4A44', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p11-tip', name: '比较次数提示卡（初始隐藏）', x: 150, y: 700, width: 460, height: 104, visible: false },
  );
  const cardHint = t({
    id: 'p11-card-hint', x: 150, y: 818, width: 460, height: 32,
    text: '敲满即通关；按 R 可重新开始本关。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  // 右侧：3×3 地鼠场地
  const boardBg = shape('roundRect', {
    id: 'p11-board-bg', name: '地鼠场地底板', x: 680, y: 280, width: 1120, height: 610, radius: 32,
    fill: { type: 'linear', color: '#FBF8F1', color2: '#EFE9DC', angle: 160, opacity: 1 },
    stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'p11-board-status', x: 780, y: 296, width: 920, height: 44,
    text: '已敲 {{sorting_whack_hits}} / 4 只 · 敲满即通关',
    style: { fontSize: 26, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle' },
  });
  const boardDeco = icon({
    id: 'p11-board-deco', name: '场地装饰靶心', x: 1730, y: 296, width: 46, height: 46,
    icon: 'target', color: '#C9BFA8', strokeWidth: 1.8, rotation: 12,
  });

  const molePositions = [
    { x: 820, y: 384 }, { x: 1090, y: 384 }, { x: 1360, y: 384 },
    { x: 820, y: 564 }, { x: 1090, y: 564 }, { x: 1360, y: 564 },
    { x: 820, y: 744 }, { x: 1090, y: 744 }, { x: 1360, y: 744 },
  ];
  const holeNodes: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    holeNodes.push(shape('ellipse', {
      id: `p11-hole-${n}`, name: `地鼠洞 ${n}`, x: pos.x - 8, y: pos.y + 62, width: 226, height: 54,
      fill: { type: 'solid', color: '#8B6B45' }, stroke: { color: '#5C4526', width: 2 },
    }));
    moleButtons.push(btn({
      id: `p11-mole-${n}`, name: `地鼠 ${n}`, x: pos.x, y: pos.y, width: 210, height: 100,
      label: '地鼠', icon: 'target', iconPosition: 'left', hoverEffect: 'scale',
      style: {
        background: '#8A5A2B', hoverBackground: '#A8703A', textColor: '#FFF7E6', fontSize: 24,
        fontWeight: 700, radius: 36, borderColor: '#5C3A1A', borderWidth: 3, paddingX: 16,
      },
    }));
  });

  const winBanner = banner({
    id: 'p11-win', name: '通关成功横幅', x: 840, y: 480, width: 800, height: 140,
    iconName: 'trophy', accent: '#047857', bg: '#ECFDF5', stroke: '#34D399',
    title: '通关成功！4 只地鼠 = 4 次比较',
    body: 'n = 5 的一趟冒泡要比较 n − 1 = 4 对相邻元素；敲满 4 只就是 n − 1 次。',
    titleColor: '#065F46', bodyColor: '#1F5B3A',
  });
  const spark = effect({
    id: 'p11-spark', name: '敲击星光特效', x: 680, y: 280, width: 1120, height: 610,
    kind: 'sparkles', colors: [C.amber, C.tealLight, C.cream], count: 16, speed: 1.1, size: 0.9,
    loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'p11-confetti', name: '通关彩带特效', x: 680, y: 280, width: 1120, height: 610,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 44, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  // 地鼠点击：未达标则计数 +1 并缩回；敲满 4 只触发通关横幅与彩带；达标后再点只摇晃提醒
  moleButtons.forEach((mole) => {
    const shakeClip = animate(mole, 'shake', { trigger: 'manual' });
    interact(mole, 'click', [
      act.audio('sorting-asset-click', false),
      act.branch(when('sorting_whack_hits', 'lt', '4'), [
        act.addVar('sorting_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('p11-spark', 'none'),
        act.branch(when('sorting_whack_hits', 'gte', '4'), [
          act.show('p11-win', 'pop'),
          act.show('p11-confetti', 'none'),
          act.audio('sorting-asset-success', false),
        ], []),
      ], [
        act.play(mole.id, shakeClip.id),
      ]),
    ]);
  });

  const resetWhack = (): Action[] => [
    act.audio('sorting-asset-click', false),
    act.setVar('sorting_whack_hits', '0'),
    act.hide('p11-win', 'fade'),
    act.hide('p11-spark', 'none'),
    act.hide('p11-confetti', 'none'),
    act.hide('p11-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetWhack());
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  interact(tipBtn, 'click', [act.audio('sorting-asset-click', false), act.toggle('p11-tip', 'rise')]);
  animate(tipBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = navPair({ prefix: 'p11', nextLabel: '下一关：冒泡快问快答', nextPageId: 'sorting-bubble-quiz', y: 900, ctaWidth: 380 });
  const hint = t({
    id: 'p11-hint', x: 700, y: 912, width: 760, height: 32,
    text: '敲满 4 只即通关；点「重新开始」或按 R 会清空计数并让地鼠全部回洞。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p11-footer', 11, '打地鼠 · 比较次数挑战');

  add(
    p, kicker, num, title, sub, cardBg, badgeText, arrayText, askText, counter, stateText, resetBtn, tipBtn, tipCard, cardHint,
    boardBg, boardStatus, boardDeco, ...holeNodes, ...moleButtons, winBanner, spark, confetti, prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('sorting_whack_hits', '0'),
    act.hide('p11-win', 'none'),
    act.hide('p11-spark', 'none'),
    act.hide('p11-confetti', 'none'),
    act.hide('p11-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', resetWhack(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(cardBg, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 620 });
  animate(badgeText, 'fadeIn', { startMode: 'delay', delay: 340 });
  animate(arrayText, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(askText, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(counter, 'zoomIn', { startMode: 'delay', delay: 460 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(boardDeco, 'sway', { startMode: 'delay', delay: 320, duration: 5600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(cardHint, 'fadeIn', { startMode: 'delay', delay: 620 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 500 + i * 40, duration: 440 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来玩一关打地鼠。题目：对数组 [7, 4, 9, 2, 6] 做冒泡排序，第一趟要比较几次？先请同学想一想：n = 5 个元素，一趟是从最左端开始，相邻两两比较，一直比到最右端，一共比 n − 1 = 4 对，所以答案是 4。规则是：比较次数是几，就敲几只地鼠。请一位同学上来点击地鼠，每敲一只，左边的“已敲 x / 4 只”就加 1；敲满 4 只时会出现通关横幅并撒彩带。如果还没想清楚，可以点「看提示」；想重玩就点「重新开始」或按 R 键，计数清零、地鼠全部回洞。敲多了也没关系，再点地鼠只会摇晃提醒，不会扣分。',
    goal: '通过“数一数、敲一敲”的小游戏巩固“一趟冒泡比较 n − 1 次”，并把它与 n 个元素的规模联系起来。',
    points: [
      '一趟冒泡要比较 n − 1 次；n = 5 时答案是 4。',
      '比较从最左端开始，每对相邻元素只比较一次，最大数沉到末尾。',
      '动态计数“已敲 x / 4 只”实时反馈，敲满 4 只触发通关横幅与彩带。',
      '可点「看提示」查看推理过程，点「重新开始」或按 R 重玩。',
    ],
    question: '如果数组长度变成 8 个元素，冒泡排序第一趟要比较几次？该敲几只地鼠？',
    answer: '一趟比较 n − 1 次，n = 8 时是 7 次，应该敲 7 只地鼠。',
    operation: '依次点击 9 只地鼠中的任意一只，观察左侧“已敲 x / 4 只”和场地顶部计数同步更新；点「看提示」查看推理；点「重新开始」或按 R 重置；按 F 切换全屏。',
    transition: '地鼠敲对了，下一关换成快问快答，看看第 1 趟结束后的数组你算得对不对。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 冒泡排序快问快答

function buildBubbleQuizPage(): Page {
  const p = page('sorting-bubble-quiz', '冒泡排序快问快答', PAPER_BG);
  const kicker = pageKicker('p12-kicker', '限时抢答 · QUICK QUIZ');
  const num = pageNum('p12-num', 12);
  const title = pageTitle('p12-title', '冒泡快问快答：一趟结束数组变成什么？', 1500);
  const sub = pageSub('p12-sub', '对 [7, 4, 9, 2, 6] 执行一趟冒泡排序，第 1 趟结束后数组是什么？先独立想一想，再看选项。');

  const mainQuiz = quiz({
    id: 'p12-quiz', name: '冒泡第一趟结果选择题', x: 120, y: 284, width: 980, height: 580,
    prefix: '快问快答 · 冒泡排序',
    question: '对 [7, 4, 9, 2, 6] 执行一趟冒泡排序（从左到右比较相邻两个数），第 1 趟结束后数组是什么？',
    options: [
      { id: 'p12-opt-a', text: '[4, 7, 2, 6, 9]', correct: true },
      { id: 'p12-opt-b', text: '[4, 2, 6, 7, 9]', correct: false },
      { id: 'p12-opt-c', text: '[7, 4, 2, 6, 9]', correct: false },
      { id: 'p12-opt-d', text: '[2, 4, 6, 7, 9]', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'sorting_bubble_quiz',
    explanation: '第 1 趟：7 与 4 交换 → [4, 7, 9, 2, 6]；7 < 9 不换；9 与 2 交换 → [4, 7, 2, 9, 6]；9 与 6 交换 → [4, 7, 2, 6, 9]。最大值 9 沉到末尾，其余顺序尚未排好。',
    correctText: '答对了！最大值 9 已经沉到末尾。', wrongText: '再沿着数组从左到右走一遍，每一步只比较相邻两个数。',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F5F1E8', optionHoverBg: '#EDE7DA', accent: C.amberDeep,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 22, questionSize: 29, radius: 22,
    },
    shadow: cardShadow,
  });

  const quizTimer = timer({
    id: 'p12-timer', name: '快问快答 60 秒倒计时', x: 1160, y: 284, width: 640, height: 154,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！先写下答案',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.amber, fontSize: 46, radius: 24 },
    shadow: cardShadow,
  });

  const tipsCard = group(
    [
      shape('roundRect', { id: 'p12-tips-bg', name: '答题锦囊底板', x: 0, y: 0, width: 640, height: 200, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p12-tips-icon', name: '答题锦囊图标', x: 20, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12 }),
      t({ id: 'p12-tips-title', x: 74, y: 18, width: 500, height: 40, text: '答题锦囊', style: { fontSize: 24, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p12-tips-body', x: 22, y: 66, width: 596, height: 122, text: '① 一趟只把最大的数送到末尾，其他顺序不动；\n② 比较从最左端开始，相邻两两比较；\n③ 只交换“前大后小”的相邻对。', style: { fontSize: 19, fontWeight: 500, color: '#5B4212', lineHeight: 1.65, wrap: true } }),
    ],
    { id: 'p12-tips', name: '答题锦囊卡', x: 1160, y: 462, width: 640, height: 200 },
  );

  const statusText = t({
    id: 'p12-status', x: 1160, y: 680, width: 640, height: 36,
    text: `作答记录：{{sorting_bubble_quiz == "correct" ? "已答对 · 一趟冒泡过关" : sorting_bubble_quiz == "wrong" ? "再看解析，重试一次" : "待作答"}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.amberInk, valign: 'middle' },
  });

  const nextFlip = flip({
    id: 'p12-flip', name: '翻转卡 · 第 2 趟结果', x: 1160, y: 728, width: 640, height: 220,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '第 2 趟结束是什么？', body: '提示：对第 1 趟结果的前 4 个数再走一遍。', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: '[4, 2, 6, 7, 9]', body: '第 2 趟：7 与 2 换 → [4, 2, 7, 6, 9]；7 与 6 换 → [4, 2, 6, 7, 9]。', background: C.cream, color: C.ink, accent: C.teal },
  });

  const decoIcon = icon({
    id: 'p12-deco', name: '装饰秒表', x: 1738, y: 156, width: 62, height: 62,
    icon: 'clock', color: '#D8D2C4', strokeWidth: 1.8, rotation: 6,
  });

  const { prev, cta } = navPair({ prefix: 'p12', nextLabel: '下一章：选择排序', nextPageId: 'sorting-ch03', y: 906, ctaWidth: 380 });
  const hint = t({
    id: 'p12-hint', x: 690, y: 920, width: 400, height: 32,
    text: '答完看解析；按 R 重置本页作答。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p12-footer', 12, '冒泡排序快问快答');

  add(p, decoIcon, kicker, num, title, sub, mainQuiz, quizTimer, tipsCard, statusText, nextFlip, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 220, duration: 5000 });
  animate(mainQuiz, 'zoomIn', { startMode: 'delay', delay: 240, duration: 620 });
  animate(quizTimer, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 560 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(nextFlip, 'card-flip', { startMode: 'delay', delay: 520, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一关检验冒泡的细节：对 [7, 4, 9, 2, 6] 做一趟冒泡，结果是什么？请学生先独立想，可以点右侧计时器开始 60 秒倒计时。一起推：7 与 4 交换 → [4, 7, 9, 2, 6]；7 与 9 不换；9 与 2 交换 → [4, 7, 2, 9, 6]；9 与 6 交换 → [4, 7, 2, 6, 9]。所以答案是第一个选项。注意易错点：一趟结束只保证最大值 9 到了末尾，前面并没有排好——B 选项 [4, 2, 6, 7, 9] 看上去更“整齐”，但那是多趟排序才有的结果。答完可以翻开下一张卡片，看看第 2 趟结束的数组是什么。',
    goal: '通过一道“一趟结束后的数组状态”选择题，检验学生是否真正掌握冒泡一趟的相邻比较过程。',
    points: [
      '正确答案：[4, 7, 2, 6, 9]；最大值 9 沉到末尾，其余元素尚未排好。',
      '逐项排除：B 是排好序的干扰项；C 第一步就没有交换 7 与 4；D 是最终结果。',
      '易错提醒：一趟结束 ≠ 全部有序，只保证最后一位就位。',
      '可点右侧 60 秒倒计时营造抢答氛围；答完翻转卡片看第 2 趟。',
    ],
    question: '为什么 [4, 2, 6, 7, 9] 不是第 1 趟的结果？它错在哪儿？',
    answer: '一趟冒泡只比较相邻元素并交换逆序对，7 会保留在 4 之后、直到遇到比它大的 9；要把 7 放到 6 之后需要第 2 趟。',
    operation: '点击右侧计时器开始 60 秒倒计时；点击选项即时判题并显示解析；点击下方翻转卡查看第 2 趟结果；按 R 重置本页作答，按 F 切换全屏；点击「下一章：选择排序」进入第 13 页。',
    transition: '冒泡排序的两关都过了。下一章我们换一种思路：不再相邻比较，而是每趟直接选最小。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 章三 · 选择排序

/** 第三章装饰：五枚候选圆点，第四枚（最小值）高亮并呼吸 */
function ch3RingDecor(): SceneNode[] {
  const xs = [620, 706, 792, 878, 964];
  const nodes: SceneNode[] = xs.map((x, i) => {
    const isMin = i === 3;
    const node = shape('ellipse', {
      id: `ch3-ring-${i + 1}`, name: `候选项 ${i + 1}`,
      x, y: 196, width: 68, height: 68,
      fill: { type: 'solid', color: isMin ? C.amber : '#334155' },
      stroke: { color: isMin ? C.amberLight : '#64748B', width: 2 },
    });
    animate(node, 'pop', { startMode: 'delay', delay: 200 + i * 70, duration: 460 });
    return node;
  });
  const label = t({
    id: 'ch3-min-label', x: 846, y: 158, width: 132, height: 28, text: '本轮最小值',
    style: { fontSize: 17, fontWeight: 700, color: C.amberLight, align: 'center', valign: 'middle' },
  });
  animate(label, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(nodes[3], 'breathe', { startMode: 'delay', delay: 560, duration: 2200 });
  return [...nodes, label];
}

function buildCh03Page(): Page {
  return buildChapterPage({
    id: 'sorting-ch03',
    name: '章三 · 选择排序',
    kicker: 'CHAPTER 03 · SELECTION SORT',
    index: '03',
    pageNo: 13,
    title: '选择排序',
    subtitle: '每趟选出最小，放到已排区末尾',
    desc: '选择排序的想法很直接：每一趟都从还没排好的部分里挑出最小的数，与未排序区的第一个位置交换。它比较次数固定，但交换次数极少，写操作昂贵时特别划算。',
    missionTitle: '本章任务 · 三件对比',
    missionBody: '① 跟着步骤条看懂每趟“选最小”的结果\n② 对比冒泡与选择的交换次数差距\n③ 完成找最小连点挑战：按顺序点出 1 → 3 → 5 → 7 → 9',
    hotspots: [
      { id: 'ch3-hs-sorted', label: '已排序区', x: 148, y: 760, color: C.amber, tip: '已排序区：每趟结束后，未排序区的第一个位置就归入已排序区。第 i 趟结束时，前 i + 1 个位置已经排好。' },
      { id: 'ch3-hs-unsorted', label: '未排序区', x: 420, y: 760, color: C.tealLight, tip: '未排序区：每次都在这个区间里找最小值。区间左边界每趟右移一格，直到只剩 1 个数，排序自然完成。' },
      { id: 'ch3-hs-swap', label: '交换次数', x: 692, y: 760, color: C.violetLight, tip: '交换次数：每趟最多交换 1 次，n 个数最多 n − 1 次；而冒泡最坏要交换 n(n−1)/2 次。写 Flash、写数据库页时，选择排序更友好。' },
    ],
    decor: ch3RingDecor(),
    ctaLabel: '开始本章：选择排序思想',
    ctaPageId: 'sorting-select-idea',
    skipLabel: '直接去挑战：找最小',
    skipPageId: 'sorting-min-game',
    hint: '先点三枚关键词热点看提示，再选一条路线出发。',
    footerLabel: '章三 · 选择排序（章节过场）',
    notes: {
      minutes: 2,
      script: '第三章我们换一种思路：选择排序。它不比较相邻的数，而是每一趟都从“还没排好的部分”里挑出最小的那个，直接和未排序区的第一个位置交换。想象一排同学按身高排队：老师每次扫一眼没排好的同学，挑出最矮的站到队伍最前面，然后再挑第二矮的……这一章要完成的三个任务是：看懂每趟“选最小”的结果、对比冒泡与选择的交换次数、完成找最小连点挑战。请一位同学点一下“交换次数”热点：选择排序每趟最多只交换 1 次，这正是它在写操作昂贵的场景里更受欢迎的原因。',
      goal: '明确选择排序“每趟选最小、与首位交换”的核心思想，以及它交换次数极少的优势。',
      points: [
        '每趟在未排序区找最小值，与未排序区第一个位置交换。',
        '比较次数恒为 n(n−1)/2；交换次数最多 n − 1 次。',
        '选择排序不稳定：远距离交换会打乱相等元素的相对次序。',
        '本章路线：步骤条看每趟结果 → 交换次数对比 → 代码与填空 → 找最小连点挑战。',
      ],
      question: '如果要给 1000 条记录排序，但每条记录的“写入”都非常昂贵，你会倾向于冒泡还是选择排序？',
      answer: '倾向于选择排序：它比较次数与冒泡相当，但每趟最多只交换 1 次，总交换次数远少于冒泡。',
      operation: '单击左下三枚圆形热点查看关键词提示；单击「开始本章：选择排序思想」进入第 14 页，或单击「直接去挑战：找最小」跳到第 17 页；按 F 切换全屏。',
      transition: '先跟着第 14 页的步骤条，把每一趟“选最小”的结果看一遍。',
    },
  });
}

// ---------------------------------------------------------------- 14 选择排序：每趟选最小

function buildSelectIdeaPage(): Page {
  const p = page('sorting-select-idea', '选择排序：每趟选最小', PAPER_BG);
  const kicker = pageKicker('p14-kicker', '算法思想 · IDEA OF SELECTION SORT');
  const num = pageNum('p14-num', 14);
  const title = pageTitle('p14-title', '选择排序：每一趟，选出最小的那个', 1500);
  const sub = pageSub('p14-sub', '数组 [7, 3, 9, 1, 5]：第 1 趟在全部数里选最小（1）与首位交换；第 2 趟在剩下 4 个数里选最小……点步骤条查看每趟结果。');

  // 左：五步步骤条（点击写入 sorting_select_pass）
  const passStepper = stepper({
    id: 'p14-stepper', name: '选择排序每趟结果步骤条', x: 120, y: 284, width: 860, height: 210,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'sorting_select_pass',
    steps: [
      { id: 'p14-step-0', title: '初始', desc: '[7, 3, 9, 1, 5]', icon: 'list' },
      { id: 'p14-step-1', title: '第 1 趟', desc: '[1, 3, 9, 7, 5]', icon: 'target' },
      { id: 'p14-step-2', title: '第 2 趟', desc: '[1, 3, 9, 7, 5]', icon: 'target' },
      { id: 'p14-step-3', title: '第 3 趟', desc: '[1, 3, 5, 7, 9]', icon: 'target' },
      { id: 'p14-step-4', title: '第 4 趟', desc: '[1, 3, 5, 7, 9]', icon: 'check' },
    ],
    style: {
      accent: C.amber, doneColor: C.teal, lineColor: '#D8D2C4', titleColor: C.ink, descColor: C.body,
      cardBg: '#FBF8F1', borderColor: C.rule, titleSize: 19, descSize: 15, radius: 16,
    },
    shadow: cardShadow,
  });

  const passDynamic = t({
    id: 'p14-dynamic', x: 120, y: 508, width: 860, height: 46,
    text: `当前查看：{{sorting_select_pass == "0" ? "初始状态：未排序区 = 全部 5 个数" : sorting_select_pass == "1" ? "第 1 趟：选出 1，与 7 交换 → [1, 3, 9, 7, 5]" : sorting_select_pass == "2" ? "第 2 趟：选出 3，已在位，不交换" : sorting_select_pass == "3" ? "第 3 趟：选出 5，与 9 交换 → [1, 3, 5, 7, 9]" : "第 4 趟：选出 7，已在位；排序完成"}}`,
    style: { fontSize: 20, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });

  // 左下：每趟三步说明卡
  const stepCard = group(
    [
      shape('roundRect', {
        id: 'p14-card-bg', name: '每趟三步说明底板', x: 0, y: 0, width: 860, height: 260, radius: 24,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p14-card-icon', name: '每趟三步说明图标', x: 22, y: 18, width: 42, height: 42,
        icon: 'target', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p14-card-title', x: 76, y: 18, width: 760, height: 40, text: '每一趟都在做同样三件事',
        style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p14-card-body', x: 22, y: 68, width: 816, height: 180,
        text: '① 在未排序区里找最小值，记下它的下标；\n② 把最小值与未排序区的第一个位置交换；\n③ 未排序区左边界右移一格，重复 n − 1 趟。\n\n第 2、4 趟最小值已在位，可以跳过交换：比较次数不变，交换次数更少。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'p14-card', name: '每趟三步说明卡', x: 120, y: 568, width: 860, height: 260 },
  );

  // 右：两张翻转卡 + 数据胶囊
  const flipA = flip({
    id: 'p14-flip-a', name: '翻转卡 · 为什么交换更少', x: 1040, y: 284, width: 760, height: 220,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么选择排序交换次数更少？', body: '提示：每一趟一共交换几次？', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: '每趟最多交换 1 次', body: '找到最小值后与未排序区首位交换：n 个数最多 n − 1 次，而冒泡最坏要 n(n−1)/2 次。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipB = flip({
    id: 'p14-flip-b', name: '翻转卡 · 选择排序稳定吗', x: 1040, y: 524, width: 760, height: 220,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '选择排序稳定吗？', body: '提示：看看 [5a, 5b, 2] 的第 1 趟会发生什么。', background: C.amber, color: C.ink, accent: C.ink },
    back: { title: '不稳定：远距离交换会乱序', body: '第 1 趟把 2 与 5a 交换 → [2, 5b, 5a]，两个 5 的相对次序被改变。', background: C.cream, color: C.ink, accent: C.rose },
  });
  const dataChip = t({
    id: 'p14-data-chip', x: 1040, y: 770, width: 760, height: 58,
    text: 'n = 5 时：比较 10 次 · 最多交换 4 次 · 空间 O(1)',
    background: { type: 'solid', color: C.tealTint }, radius: 18, padding: 6,
    style: { fontSize: 22, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle' },
  });

  const decoIcon = icon({
    id: 'p14-deco', name: '装饰靶心', x: 1746, y: 156, width: 62, height: 62,
    icon: 'target', color: '#D8D2C4', strokeWidth: 1.8, rotation: -6,
  });

  const { prev, cta } = navPair({ prefix: 'p14', nextLabel: '继续：交换次数对决', nextPageId: 'sorting-select-compare', y: 906, ctaWidth: 400 });
  const hint = t({
    id: 'p14-hint', x: 700, y: 920, width: 720, height: 32,
    text: '点步骤条看每趟结果；翻两张卡片，记两个结论。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p14-footer', 14, '选择排序：每趟选最小');

  add(p, decoIcon, kicker, num, title, sub, passStepper, passDynamic, stepCard, flipA, flipB, dataChip, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 220, duration: 5000 });
  animate(passStepper, 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(passDynamic, 'fadeIn', { startMode: 'delay', delay: 360 });
  animate(stepCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 580 });
  animate(flipA, 'card-flip', { startMode: 'delay', delay: 320, duration: 700 });
  animate(flipB, 'card-flip', { startMode: 'delay', delay: 420, duration: 700 });
  animate(dataChip, 'pop', { startMode: 'delay', delay: 540 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '看选择排序怎么排 [7, 3, 9, 1, 5]。第 1 趟：在全部 5 个数里找最小，是 1，它和第一个位置的 7 交换，数组变成 [1, 3, 9, 7, 5]；第 2 趟：在剩下的 [3, 9, 7, 5] 里找最小，是 3，它正好已经在第一个位置，不用交换；第 3 趟：在 [9, 7, 5] 里找最小，是 5，和 9 交换，得到 [1, 3, 5, 7, 9]；第 4 趟：剩下 [7, 9]，7 已在位，排序完成。请大家依次点步骤条上的五步，下面的“当前查看”会同步说明每趟做了什么；再翻右边的两张卡片：选择排序每趟最多交换 1 次，但它不稳定——[5a, 5b, 2] 第 1 趟就会把两个 5 的顺序打乱。',
    goal: '通过步骤条看懂选择排序每趟“选最小 → 交换 → 缩小未排序区”的过程，并记住它交换少、不稳定两个特点。',
    points: [
      '[7, 3, 9, 1, 5] 四趟结果：→ [1, 3, 9, 7, 5] → 不变 → [1, 3, 5, 7, 9] → 完成。',
      '每趟在未排序区找最小值，与未排序区首位交换；已在位时可跳过交换。',
      '交换次数最多 n − 1 次，远少于冒泡最坏 n(n−1)/2 次。',
      '选择排序不稳定：远距离交换会改变相等元素的相对顺序。',
    ],
    question: '第 2 趟最小值 3 已经在第一位，还需要执行交换吗？对比较次数有影响吗？',
    answer: '不需要交换，因为最小值本来就在未排序区首位；比较次数不受影响，仍是固定的 n(n−1)/2 次。',
    operation: '点击步骤条上的任意一步查看“当前查看”说明的变化；点击右侧两张翻转卡查看答案；按 F 切换全屏；点击「继续：交换次数对决」进入第 15 页。',
    transition: '比完过程，我们把冒泡和选择摆在一起，比一比谁更省交换。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 冒泡 vs 选择：交换次数对决

function buildSelectComparePage(): Page {
  const p = page('sorting-select-compare', '冒泡 vs 选择：交换次数对决', PAPER_BG);
  const kicker = pageKicker('p15-kicker', '对比分析 · BUBBLE VS SELECTION');
  const num = pageNum('p15-num', 15);
  const title = pageTitle('p15-title', '交换次数对决：同样的 O(n²)，差别在哪？', 1500);
  const sub = pageSub('p15-sub', '两者比较次数都是 n(n−1)/2，但交换次数差很多：冒泡最坏要交换 n(n−1)/2 次，选择排序最多只交换 n−1 次。');

  // 左上：五维对比表
  const compareTable = table({
    id: 'p15-table', name: '冒泡与选择五维对比表', x: 120, y: 284, width: 800, height: 420,
    columns: ['对比项', '冒泡排序', '选择排序'],
    rows: [
      ['核心动作', '相邻比较，逆序就交换', '每趟选最小，与首位交换'],
      ['比较次数', '最坏 n(n−1)/2，最好 n−1', '恒为 n(n−1)/2'],
      ['交换次数', '最坏 n(n−1)/2，最好 0', '最多 n−1 次'],
      ['稳定性', '稳定（只换严格逆序）', '不稳定（远距离交换）'],
      ['适用场景', '近乎有序、数据较小', '写操作昂贵（如 Flash）'],
    ],
    columnWeights: [0.8, 1.45, 1.45],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 18, headerFontSize: 18,
      paddingX: 14, rowHeight: 66, headerHeight: 50, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  // 左下：滑块调节 n，动态算两种排序的交换次数
  const nSlider = slider({
    id: 'p15-slider', name: '数组长度 n 滑块', x: 120, y: 722, width: 460, height: 124,
    label: '数组长度 n', min: 5, max: 12, step: 1, value: 6, unit: ' 个元素', decimals: 0, showValue: true,
    variableName: 'sorting_n', syncFromVariable: true,
    trackColor: C.track, fillColor: C.amber, thumbColor: C.ink, textColor: C.ink, fontSize: 20,
  });
  const dynWorst = t({
    id: 'p15-dyn-worst', x: 600, y: 728, width: 320, height: 44,
    text: '冒泡最坏交换：{{sorting_n * (sorting_n - 1) / 2}} 次',
    style: { fontSize: 20, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });
  const dynBest = t({
    id: 'p15-dyn-best', x: 600, y: 778, width: 320, height: 44,
    text: '选择最多交换：{{sorting_n - 1}} 次',
    style: { fontSize: 20, fontWeight: 700, color: C.tealDeep, valign: 'middle' },
  });

  // 右上：最坏交换次数柱状图
  const swapChart = chart({
    id: 'p15-chart', name: '最坏交换次数对比柱状图', x: 960, y: 284, width: 840, height: 340,
    chartType: 'bar', title: '最坏交换次数对比（n = 5 / 8 / 10）',
    categories: ['n = 5', 'n = 8', 'n = 10'],
    series: [
      { name: '冒泡排序（最坏）', values: [10, 28, 45], color: C.amber },
      { name: '选择排序（最多）', values: [4, 7, 9], color: C.teal },
    ],
    options: {
      showLegend: true, showValues: true, showGrid: true, showAxis: true, yMin: 0, yMax: 50,
      fontSize: 16, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#C9C2B4', gridColor: '#E8E3D8', background: C.cream, radius: 24, padding: 24,
      legendPosition: 'top', barRadius: 8,
    },
    shadow: cardShadow,
  });

  // 右下：进度条（n = 10 时交换次数减少 80%）
  const progressCaption = t({
    id: 'p15-progress-caption', x: 960, y: 634, width: 840, height: 30,
    text: '交换次数对比 · n = 10：选择排序比冒泡少约 80% 的交换',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle' },
  });
  const swapProgress = progress({
    id: 'p15-progress', name: '交换次数减少比例进度条', x: 960, y: 682, width: 600, height: 30, value: 80,
    orientation: 'horizontal', trackColor: C.track, fillColor: C.amber, fillColor2: C.tealLight, radius: 15,
    showLabel: true, labelColor: C.ink, fontSize: 20, labelPosition: 'right',
  });
  const progressNote = t({
    id: 'p15-progress-note', x: 1640, y: 680, width: 170, height: 34, text: '45 次 → 9 次',
    style: { fontSize: 18, fontWeight: 700, color: C.ink, align: 'right', valign: 'middle' },
  });

  // 右下：两张翻转卡
  const flipA = flip({
    id: 'p15-flip-a', name: '翻转卡 · 何时选选择排序', x: 960, y: 728, width: 400, height: 210,
    radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '何时选选择排序？', body: '提示：写操作很贵的时候。', background: C.teal, color: C.cream, accent: C.amberLight },
    back: { title: '写放大最小', body: '每趟最多交换 1 次，适合 Flash、EEPROM 等写入昂贵的场景。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipB = flip({
    id: 'p15-flip-b', name: '翻转卡 · 冒泡什么时候更值', x: 1400, y: 728, width: 400, height: 210,
    radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '冒泡什么时候更值？', body: '提示：数据本来就差不多有序。', background: C.amber, color: C.ink, accent: C.ink },
    back: { title: '近乎有序时 O(n)', body: '加上 swapped 标志位，已有序时一趟就能结束，比选择排序更快。', background: C.cream, color: C.ink, accent: C.amberDeep },
  });

  const { prev, cta } = navPair({ prefix: 'p15', nextLabel: '继续：选择排序代码', nextPageId: 'sorting-select-code', y: 892, ctaWidth: 380 });
  const hint = t({
    id: 'p15-hint', x: 690, y: 952, width: 800, height: 30,
    text: '拖滑块改 n，看两种排序的交换次数差多少；翻卡片记结论。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p15-footer', 15, '冒泡 vs 选择：交换次数对决');

  add(p, kicker, num, title, sub, compareTable, nSlider, dynWorst, dynBest, swapChart, progressCaption, swapProgress, progressNote, flipA, flipB, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(compareTable, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 600 });
  animate(swapChart, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(progressCaption, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(swapProgress, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(progressNote, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(nSlider, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(dynWorst, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(dynBest, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(flipA, 'card-flip', { startMode: 'delay', delay: 520, duration: 700 });
  animate(flipB, 'card-flip', { startMode: 'delay', delay: 580, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一页是两兄弟的正面对决。先看左边的表：冒泡和选择的比较次数都是 n(n−1)/2，区别在交换次数——冒泡最坏要换 45 次（n = 10），选择排序最多只换 9 次。再看右上角的柱状图：n = 5、8、10 三组，琥珀色是冒泡最坏交换次数，青色是选择最多交换次数，差距越拉越大。请一位同学拖动左下的滑块，把 n 从 6 调到 12，看两个动态数字怎么变。然后翻右下两张卡片：写操作很贵（比如写 Flash）时，选择排序更划算；而数据近乎有序时，加了标志位的冒泡反倒更快。',
    goal: '通过表格、柱状图、滑块与进度条，看清两种 O(n²) 排序在交换次数、稳定性与适用场景上的差别。',
    points: [
      '比较次数相同：都是 n(n−1)/2；差别在交换次数。',
      '冒泡最坏交换 n(n−1)/2 次；选择最多交换 n−1 次；n = 10 时少约 80%。',
      '冒泡稳定、适合近乎有序的小数据；选择不稳定、但写放大最小。',
      '滑块联动公式 n(n−1)/2 与 n−1，帮助建立数量级直觉。',
    ],
    question: 'n = 10 时，选择排序比冒泡排序“少约 80% 的交换”是怎么算出来的？',
    answer: '冒泡最坏 45 次交换，选择最多 9 次；(45 − 9) ÷ 45 = 80%。',
    operation: '拖动左下「数组长度 n」滑块，观察两个动态公式变化；查看柱状图与进度条；点击右下两张翻转卡；按 F 切换全屏；点击「继续：选择排序代码」进入第 16 页。',
    transition: '既然选择排序交换这么少，它的代码长什么样？我们去读代码并填空。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 选择排序代码与填空

function buildSelectCodePage(): Page {
  const p = page('sorting-select-code', '选择排序代码与填空', PAPER_BG);
  const kicker = pageKicker('p16-kicker', '代码时间 · SELECTION SORT');
  const num = pageNum('p16-num', 16);
  const title = pageTitle('p16-title', '选择排序：两层循环 + 一次交换', 1100);
  const sub = pageSub('p16-sub', '读代码，找出“找最小值”的内层循环，再把两处关键代码补全。', 1000);

  const code = codeBlock({
    id: 'p16-code', name: '选择排序 Python 代码块', x: 120, y: 284, width: 860, height: 440,
    language: 'python', filename: 'selection_sort.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [4, 8],
    code: [
      'def selection_sort(arr):',
      '    n = len(arr)',
      '    for i in range(n - 1):',
      '        min_idx = i',
      '        for j in range(i + 1, n):',
      '            if arr[j] < arr[min_idx]:',
      '                min_idx = j',
      '        if min_idx != i:',
      '            arr[i], arr[min_idx] = arr[min_idx], arr[i]',
      '    return arr',
    ].join('\n'),
    style: {
      background: C.codeBg, headerBg: C.codeHead, headerColor: C.amberLight, textColor: '#E5E7EB',
      lineNumberColor: '#6B7280', accent: C.amber, fontSize: 19, lineHeight: 1.5, radius: 20, padding: 22,
    },
    shadow: cardShadow,
  });

  const tipsCard = group(
    [
      shape('roundRect', {
        id: 'p16-tips-bg', name: '选排三避坑底板', x: 0, y: 0, width: 860, height: 156, radius: 22,
        fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p16-tips-icon', name: '选排三避坑图标', x: 18, y: 14, width: 40, height: 40,
        icon: 'warning', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p16-tips-title', x: 70, y: 12, width: 760, height: 36, text: '选排三避坑',
        style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p16-tips-body', x: 18, y: 50, width: 826, height: 98,
        text: '① 内层从 i + 1 开始：已排好的前 i 个位置不再参与比较；\n② 记录的是下标 min_idx，而不是一发现更小就交换；\n③ 找到最小值后再交换一次——每趟最多只交换 1 次。',
        style: { fontSize: 18, fontWeight: 400, color: '#5B4212', lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'p16-tips', name: '选排三避坑卡', x: 120, y: 744, width: 860, height: 156 },
  );

  const blankQuiz = fillBlank({
    id: 'p16-blank', name: '选择排序代码填空题', x: 1020, y: 284, width: 780, height: 420,
    prefix: '随堂填空 · 选择排序',
    question: '内层循环从 ____ 开始扫描未排序区；每趟结束时，把最小值与位置 ____ 的元素交换。',
    blanks: [
      { id: 'p16-blank-1', label: '第 1 空 · 内层 j 的起点', placeholder: '如：i + 1', answers: ['i + 1', 'i+1'], width: 150 },
      { id: 'p16-blank-2', label: '第 2 空 · 交换目标位置', placeholder: '如：i', answers: ['i'], width: 120 },
    ],
    explanation: '内层循环 j 从 i + 1 开始，在 arr[i..n-1] 中找最小值；找到后用 min_idx 与 i 交换，前 i 个位置就此固定。',
    correctText: '两空全对！循环边界与交换对象都清楚了。', wrongText: '还有空没填对：想一想内层从哪个下标开始，最小值要和谁交换。',
    variableName: 'sorting_select_blank',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F5F1E8', inputBorder: '#D6CFC0', focusColor: C.amber, accent: C.amberDeep,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 19, questionSize: 23, radius: 22,
    },
    shadow: cardShadow,
  });

  const statusText = t({
    id: 'p16-status', x: 1020, y: 720, width: 780, height: 36,
    text: `检查结果：{{sorting_select_blank == "1" ? "填空正确 · 已掌握循环边界" : sorting_select_blank == "0" ? "还有空不对，看解析再试" : "待提交"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.muted, valign: 'middle' },
  });

  const flipCard = flip({
    id: 'p16-flip', name: '翻转卡 · 为什么记下标再交换', x: 1020, y: 768, width: 780, height: 200,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '小问题：能边比较边交换吗？', body: '如果一遇到更小的数就交换，会发生什么？', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: '交换次数会变多', body: '选择排序先记下标、最后只换一次，这正是它交换少的关键。', background: C.cream, color: C.ink, accent: C.teal },
  });

  const { prev, cta } = navPair({ prefix: 'p16', nextLabel: '继续：找最小连点挑战', nextPageId: 'sorting-min-game', y: 914, ctaWidth: 400 });
  const hint = t({
    id: 'p16-hint', x: 700, y: 928, width: 300, height: 32,
    text: '填空后可看解析；按 R 重置本页。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p16-footer', 16, '选择排序代码与填空');

  add(p, kicker, num, title, sub, code, tipsCard, blankQuiz, statusText, flipCard, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 620 });
  animate(blankQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 580 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(flipCard, 'card-flip', { startMode: 'delay', delay: 540, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '选择排序的代码比冒泡更好记：外层循环 i 从 0 到 n − 2；每趟先假设第 i 个位置就是最小值（min_idx = i）；然后内层 j 从 i + 1 开始扫描，遇到更小的就把下标记下来；一趟扫描结束后，如果 min_idx 不是 i，就交换一次。注意两个易错点：内层循环必须从 i + 1 开始，而不是从 0 开始，因为前面 i 个位置已经排好；每趟只交换一次，而不是边比较边交换。请同学们在右侧填空：第一空是 i + 1，第二空是 i；填完点提交，看看解析。最后可以翻一下卡片思考：为什么先记下标、最后才交换？',
    goal: '读懂选择排序代码，能正确填写内层循环起点与交换位置两处关键空，并理解“先记下标再交换”的意义。',
    points: [
      '外层 i 从 0 到 n − 2；每趟固定一个最小值到位置 i。',
      '内层 j 从 i + 1 开始，在 arr[i..n-1] 中找最小值下标 min_idx。',
      '一趟结束后只交换一次：若 min_idx 不等于 i，交换 arr[i] 与 arr[min_idx]。',
      '易错点：内层起点不是 0；不要边比较边交换。',
    ],
    question: '如果内层循环写成 range(i, n)（从 i 开始），程序结果会受影响吗？',
    answer: '结果不受影响，因为 arr[i] 自己与 arr[min_idx] 比较不会改变 min_idx；但多了一次无意义的比较，所以标准写法从 i + 1 开始。',
    operation: '在右侧两个输入框分别填写“i + 1”和“i”，点击提交检查查看反馈与解析；点击下方翻转卡；按 R 重置本页；按 F 切换全屏；点击「继续：找最小连点挑战」进入第 17 页。',
    transition: '代码读完了，来一关“找最小连点”，用游戏检验你对选择排序顺序的理解。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 选择排序 · 找最小连点挑战

function buildMinGamePage(): Page {
  const p = page('sorting-min-game', '选择排序·找最小连点挑战', PAPER_BG);
  const kicker = pageKicker('p17-kicker', '玩法闯关 · FIND THE MINIMUM');
  const num = pageNum('p17-num', 17);
  const title = pageTitle('p17-title', '找最小连点挑战：按选择排序的顺序点出最小值', 1560);
  const sub = pageSub('p17-sub', '数组 [7, 3, 9, 1, 5]：第 1 趟点出全部数里的最小值，第 2 趟点出剩下 4 个数里的最小值……按正确顺序点完 5 个数即通关！');

  const countText = t({
    id: 'p17-count', x: 120, y: 278, width: 460, height: 46, text: '已选出 {{sorting_min_step}} / 5 个数',
    style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle' },
  });
  const guideText = t({
    id: 'p17-guide', x: 600, y: 278, width: 1200, height: 46,
    text: `{{sorting_min_step == "5" ? "全部选出，通关成功！" : sorting_min_step == "0" ? "第 1 趟：在全部 5 个数里点出最小值" : sorting_min_step == "1" ? "第 2 趟：在剩下的 4 个数里点出最小值" : sorting_min_step == "2" ? "第 3 趟：在剩下的 3 个数里点出最小值" : sorting_min_step == "3" ? "第 4 趟：在剩下的 2 个数里点出最小值" : "第 5 趟：只剩最后一个数"}}`,
    style: { fontSize: 22, fontWeight: 700, color: C.amberInk, align: 'right', valign: 'middle' },
  });

  // 五个数值卡：按数组顺序摆放 [7, 3, 9, 1, 5]
  const slots = [
    { value: 7, expected: 3, rank: 4, x: 150 },
    { value: 3, expected: 1, rank: 2, x: 480 },
    { value: 9, expected: 4, rank: 5, x: 810 },
    { value: 1, expected: 0, rank: 1, x: 1140 },
    { value: 5, expected: 2, rank: 3, x: 1470 },
  ];
  const slotButtons: ButtonNode[] = [];
  const slotBadges: TextNode[] = [];
  const slotLabels: TextNode[] = [];
  slots.forEach((slot, i) => {
    const node = btn({
      id: `p17-slot-${slot.value}`, name: `数值卡 · ${slot.value}`,
      x: slot.x, y: 356, width: 260, height: 190, label: String(slot.value), icon: '', hoverEffect: 'scale',
      style: {
        background: C.ink, hoverBackground: C.inkSoft, textColor: C.amberLight, fontSize: 64, fontWeight: 800,
        radius: 28, borderColor: C.amber, borderWidth: 2, paddingX: 0,
      },
    });
    const shakeClip = animate(node, 'shake', { trigger: 'manual' });
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.branch(when('sorting_min_step', 'eq', String(slot.expected)), [
        act.addVar('sorting_min_step', '1'),
        act.hide(node.id, 'pop'),
        act.show(`p17-badge-${slot.value}`, 'pop'),
        act.show('p17-spark', 'none'),
        act.branch(when('sorting_min_step', 'gte', '5'), [
          act.show('p17-win', 'pop'),
          act.show('p17-confetti', 'none'),
          act.audio('sorting-asset-success', false),
        ], []),
      ], [
        act.play(node.id, shakeClip.id),
      ]),
    ]);
    slotButtons.push(node);
    slotBadges.push(t({
      id: `p17-badge-${slot.value}`, name: `已选出徽标 · ${slot.value}`, x: slot.x, y: 406, width: 260, height: 100, text: `✓ 第 ${slot.rank} 小`,
      visible: false, background: { type: 'solid', color: C.tealTint }, radius: 24, padding: 6,
      style: { fontSize: 28, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle' },
    }));
    slotLabels.push(t({
      id: `p17-label-${i}`, x: slot.x + 70, y: 556, width: 120, height: 30, text: `a[${i}]`,
      style: { fontSize: 20, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle' },
    }));
  });

  const flowCard = group(
    [
      shape('roundRect', {
        id: 'p17-card-bg', name: '选择排序三步底板', x: 0, y: 0, width: 760, height: 200, radius: 24,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p17-card-icon', name: '选择排序三步图标', x: 22, y: 16, width: 42, height: 42,
        icon: 'target', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p17-card-title', x: 76, y: 16, width: 660, height: 40, text: '选择排序的三步',
        style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p17-card-body', x: 22, y: 64, width: 716, height: 126,
        text: '① 在未排序区里找最小值；\n② 与未排序区的第一个位置交换；\n③ 未排序区缩小 1 个，重复到只剩 1 个数。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'p17-card', name: '选择排序三步卡', x: 120, y: 620, width: 760, height: 200 },
  );

  const winBanner = banner({
    id: 'p17-win', name: '找最小通关横幅', x: 900, y: 660, width: 880, height: 140,
    iconName: 'trophy', accent: '#047857', bg: '#ECFDF5', stroke: '#34D399',
    title: '通关成功！顺序 1 → 3 → 5 → 7 → 9',
    body: '这正是选择排序每趟选出的最小值：第 1 趟 1，第 2 趟 3，第 3 趟 5，第 4 趟 7，最后剩下 9。',
    titleColor: '#065F46', bodyColor: '#1F5B3A',
  });
  const spark = effect({
    id: 'p17-spark', name: '选出星光特效', x: 120, y: 340, width: 1680, height: 300,
    kind: 'sparkles', colors: [C.amber, C.tealLight, C.cream], count: 16, speed: 1.1, size: 0.9,
    loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'p17-confetti', name: '通关彩带特效', x: 120, y: 280, width: 1680, height: 640,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 42, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const resetBtn = amberBtn({ id: 'p17-reset', name: '重新开始按钮', label: '重新开始', x: 120, y: 838, width: 230, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const resetAll = (showEffect: 'none' | 'pop', withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('sorting-asset-click', false)] : []),
    act.setVar('sorting_min_step', '0'),
    act.hide('p17-win', 'none'),
    act.hide('p17-spark', 'none'),
    act.hide('p17-confetti', 'none'),
    ...slotBadges.map((badge) => act.hide(badge.id, 'none')),
    ...slotButtons.map((node) => act.show(node.id, showEffect)),
  ];
  interact(resetBtn, 'click', resetAll('pop', true));
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const hint = t({
    id: 'p17-hint', x: 380, y: 850, width: 620, height: 34,
    text: '点错卡片会摇晃提醒，不会扣分；按 R 也可以重新开始。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  const decoIcon = icon({
    id: 'p17-deco', name: '装饰奖杯', x: 1740, y: 150, width: 64, height: 64,
    icon: 'trophy', color: '#D8D2C4', strokeWidth: 1.8, rotation: 6,
  });

  const { prev, cta } = navPair({ prefix: 'p17', nextLabel: '进入第四章：快速排序', nextPageId: 'sorting-ch04', y: 910, ctaWidth: 400 });
  const footer = pageFooter('p17-footer', 17, '选择排序 · 找最小连点挑战');

  add(
    p, decoIcon, kicker, num, title, sub, countText, guideText, ...slotLabels, ...slotButtons, ...slotBadges,
    flowCard, winBanner, spark, confetti, resetBtn, hint, prev, cta, footer,
  );

  interact(p, 'pageEnter', resetAll('none', false));
  interact(p, 'keyDown', resetAll('pop', true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(countText, 'riseIn', { startMode: 'delay', delay: 240 });
  animate(guideText, 'fadeIn', { startMode: 'delay', delay: 280 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 260, duration: 5200 });
  slotButtons.forEach((node, i) => animate(node, 'pop', { startMode: 'delay', delay: 300 + i * 60, duration: 480 }));
  slotLabels.forEach((label, i) => animate(label, 'fadeIn', { startMode: 'delay', delay: 420 + i * 50 }));
  animate(flowCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 580 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '来玩“找最小连点挑战”。数组是 [7, 3, 9, 1, 5]。选择排序第一趟要在全部 5 个数里选最小，是谁？是 1——请点“1”这张卡；第二趟在剩下的 4 个数里选最小，是 3；第三趟在剩下的 3 个数里选最小，是 5；第四趟在剩下的 [7, 9] 里选最小，是 7；最后只剩 9。所以正确顺序是 1 → 3 → 5 → 7 → 9。每点对一张，卡片会“飞走”并显示“第 k 小”，顶部的“已选出 x / 5 个数”会加 1；点错会摇晃提醒，不扣分。点满 5 个数就会出现通关横幅和彩带。想重来可以点「重新开始」或按 R 键。',
    goal: '通过“按选择排序顺序点出最小值”的连点游戏，巩固“每趟在未排序区选最小”的次序感。',
    points: [
      '选择排序每趟选出的最小值顺序：1 → 3 → 5 → 7 → 9。',
      '第 k 趟只在“尚未选出”的数里找最小值，已选出的不再参与。',
      '动态文本“已选出 x / 5 个数”与顶部“第几趟”提示同步变化。',
      '点错会摇晃提醒，不扣分；可重新开始或按 R 重来。',
    ],
    question: '为什么第 2 趟是在“剩下 4 个数”里找最小，而不是在全部 5 个数里找？',
    answer: '第 1 趟已经把最小值 1 放到最前面，它已就位，不再参与后续比较；所以未排序区缩小 1 个，只剩 4 个数。',
    operation: '按 1 → 3 → 5 → 7 → 9 的顺序点击五张数值卡；点「重新开始」或按 R 重置；按 F 切换全屏；点击「进入第四章：快速排序」进入第 18 页。',
    transition: '选择排序闯关完成。第四章我们要学习三种算法里平均最快的快速排序。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 章四 · 快速排序

/** 第四章装饰：左半区 + 枢轴菱形 + 右半区 */
function ch4SplitDecor(): SceneNode[] {
  const left = shape('roundRect', {
    id: 'ch4-half-left', name: '左半区', x: 630, y: 320, width: 150, height: 106, radius: 22,
    fill: { type: 'solid', color: C.teal, opacity: 0.35 }, stroke: { color: C.tealLight, width: 2 },
  });
  const right = shape('roundRect', {
    id: 'ch4-half-right', name: '右半区', x: 900, y: 320, width: 150, height: 106, radius: 22,
    fill: { type: 'solid', color: '#334155' }, stroke: { color: '#94A3B8', width: 2 },
  });
  const pivot = shape('diamond', {
    id: 'ch4-pivot', name: '枢轴菱形', x: 800, y: 344, width: 80, height: 80,
    fill: { type: 'solid', color: C.amber }, stroke: { color: C.amberLight, width: 2 },
  });
  const leftLabel = t({ id: 'ch4-left-label', x: 630, y: 436, width: 150, height: 28, text: '左半 · 更小', style: { fontSize: 17, fontWeight: 600, color: C.tealLight, align: 'center', valign: 'middle' } });
  const rightLabel = t({ id: 'ch4-right-label', x: 900, y: 436, width: 150, height: 28, text: '右半 · 更大', style: { fontSize: 17, fontWeight: 600, color: '#CBD5E1', align: 'center', valign: 'middle' } });
  const pivotLabel = t({ id: 'ch4-pivot-label', x: 790, y: 436, width: 100, height: 28, text: '枢轴', style: { fontSize: 17, fontWeight: 700, color: C.amberLight, align: 'center', valign: 'middle' } });
  animate(left, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 520 });
  animate(right, 'slideInRight', { startMode: 'delay', delay: 240, duration: 520 });
  animate(pivot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(pivot, 'breathe', { startMode: 'delay', delay: 420, duration: 2400 });
  animate(leftLabel, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(rightLabel, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(pivotLabel, 'fadeIn', { startMode: 'delay', delay: 500 });
  return [left, right, pivot, leftLabel, rightLabel, pivotLabel];
}

function buildCh04Page(): Page {
  return buildChapterPage({
    id: 'sorting-ch04',
    name: '章四 · 快速排序',
    kicker: 'CHAPTER 04 · QUICK SORT',
    index: '04',
    pageNo: 18,
    title: '快速排序',
    subtitle: '选枢轴、做划分、递归左右两段',
    desc: '快速排序用“分而治之”把大问题拆成小问题：先选一个枢轴，把数组划成“比它小”和“比它大”两段，再对两段递归。平均 O(n log n)，是工程里最常用的排序思想之一。',
    missionTitle: '本章任务 · 三个关卡',
    missionBody: '① 看懂“选枢轴 → 划分 → 递归”三步\n② 跟着四步演示完成一次 Lomuto 划分\n③ 读懂 partition 代码，说清最坏情况怎么发生',
    hotspots: [
      { id: 'ch4-hs-pivot', label: '枢轴 pivot', x: 148, y: 760, color: C.amber, tip: '枢轴（pivot）是划分的基准。常见做法是取区间最后一个元素；也可以随机选或三数取中，避免最坏情况。' },
      { id: 'ch4-hs-partition', label: '划分', x: 420, y: 760, color: C.tealLight, tip: '划分（partition）：扫描一遍数组，把小于枢轴的数放到左边，大于的放到右边；扫描结束时枢轴归位，返回它的下标。' },
      { id: 'ch4-hs-recursion', label: '递归', x: 692, y: 760, color: C.violetLight, tip: '递归：枢轴左边和右边各自再选枢轴、再划分，直到区间只剩 1 个数——这就是“分而治之”。' },
    ],
    decor: ch4SplitDecor(),
    ctaLabel: '开始本章：分而治之',
    ctaPageId: 'sorting-quick-idea',
    skipLabel: '直接看：划分演示',
    skipPageId: 'sorting-partition-demo',
    hint: '先点三枚关键词热点看提示，再选一条路线出发。',
    footerLabel: '章四 · 快速排序（章节过场）',
    notes: {
      minutes: 2,
      script: '第四章是三种算法里平均最快的快速排序。它的思想叫“分而治之”：先选一个基准（枢轴），把数组划分成“比它小”和“比它大”两部分，然后对左右两段分别再做同样的事，直到每段只剩一个数。右边这个图很直观：中间琥珀色的菱形就是枢轴，左边的青绿色块放更小的数，右边的灰色块放更大的数。这一章的任务有三个：看懂三步走、跟着四步演示完成一次 Lomuto 划分、读懂 partition 代码并说清最坏情况。请同学点一下“划分”热点，读一读划分要做的事。',
      goal: '建立快速排序“选枢轴 → 划分 → 递归”的分治框架，明确本章的三项任务。',
      points: [
        '三步走：选枢轴 → 划分（小的在左、大的在右）→ 对左右两段递归。',
        '枢轴归位后，它的位置就是最终位置，左右两段互不影响。',
        '平均 O(n log n)、最坏 O(n²)，取决于枢轴选得好不好。',
        '本章路线：分治示意 → 四步演示 → 划分代码 → 复杂度 → 记忆翻牌。',
      ],
      question: '如果一次划分后枢轴左边有 3 个数、右边有 1 个数，接下来要对哪两段做什么？',
      answer: '对左边 3 个数和右边 1 个数分别递归：右段只剩 1 个数，已经有序不用处理；左段继续选枢轴、再划分。',
      operation: '单击左下三枚圆形热点查看关键词提示；单击「开始本章：分而治之」进入第 19 页，或单击「直接看：划分演示」跳到第 20 页；按 F 切换全屏。',
      transition: '先看第 19 页的划分示意图，认识枢轴、左右两段和递归。',
    },
  });
}

// ---------------------------------------------------------------- 19 快速排序：分而治之

function buildQuickIdeaPage(): Page {
  const p = page('sorting-quick-idea', '快速排序：分而治之', PAPER_BG);
  const kicker = pageKicker('p19-kicker', '算法思想 · DIVIDE AND CONQUER');
  const num = pageNum('p19-num', 19);
  const title = pageTitle('p19-title', '快速排序：选一个枢轴，把数组分成两半', 1560);
  const sub = pageSub('p19-sub', '三步走：选枢轴 → 划分（小的在左、大的在右）→ 对左右两段递归。点图片上的热点，看清每个角色。');

  const diagram = img({
    id: 'p19-img', name: '快速排序划分示意图', x: 120, y: 284, width: 900, height: 480,
    assetId: 'sorting-asset-flow', fit: 'contain', radius: 24,
    border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
    alt: '快速排序一次划分示意图：数组 [5, 2, 8, 1, 4] 以末尾元素 4 为枢轴，划成左段 [2, 1] 与右段 [5, 8]，枢轴 4 归位',
  });

  // 三个热点叠在示意图上：枢轴（右下角）、递归左段（左框正下方）、递归右段（右框正下方）
  const hsPivot = hotspot({
    id: 'p19-hs-pivot', name: '热点 · 枢轴', x: 840, y: 386, width: 44, height: 44,
    label: '枢轴 pivot', labelColor: C.amberInk, labelPosition: 'right', color: C.amber, pulse: true, tipWidth: 330,
    tip: '枢轴（pivot）：划分的基准。这里选末尾元素 4；选得接近中位数，划分更均衡，递归深度约 log₂ n。',
  });
  const hsLeft = hotspot({
    id: 'p19-hs-left', name: '热点 · 递归左段', x: 362, y: 674, width: 44, height: 44,
    label: '递归左段', labelColor: C.tealDeep, labelPosition: 'right', color: C.teal, pulse: true, tipWidth: 330,
    tip: '递归左段 [2, 1]：都小于 4。下一层会在这 2 个数里再选枢轴、再划分，直到区间只剩 1 个数。',
  });
  const hsRight = hotspot({
    id: 'p19-hs-right', name: '热点 · 递归右段', x: 794, y: 674, width: 44, height: 44,
    label: '递归右段', labelColor: C.ink, labelPosition: 'right', color: C.amberDeep, pulse: true, tipWidth: 330,
    tip: '递归右段 [5, 8]：都大于 4。同样继续选枢轴、做划分；当区间只剩 1 个数时递归结束。',
  });

  const imageCaption = t({
    id: 'p19-caption', x: 120, y: 776, width: 900, height: 32,
    text: '示意图：以末尾元素 4 为枢轴，一次划分后 4 归位，左右两段继续递归。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });

  // 右：三步步骤条
  const quickStepper = stepper({
    id: 'p19-stepper', name: '快速排序三步走步骤条', x: 1060, y: 284, width: 740, height: 300,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'sorting_quick_step',
    steps: [
      { id: 'p19-step-0', title: '选枢轴', desc: '取区间最后一个元素（也可随机选）', icon: 'flag' },
      { id: 'p19-step-1', title: '划分', desc: '小于枢轴的放左边，大于的放右边', icon: 'layers' },
      { id: 'p19-step-2', title: '递归', desc: '对左右两段重复，直到区间剩 1 个数', icon: 'refresh' },
    ],
    style: {
      accent: C.amber, doneColor: C.teal, lineColor: '#D8D2C4', titleColor: C.ink, descColor: C.body,
      cardBg: '#FBF8F1', borderColor: C.rule, titleSize: 21, descSize: 16, radius: 18,
    },
    shadow: cardShadow,
  });
  const quickDynamic = t({
    id: 'p19-dynamic', x: 1060, y: 600, width: 740, height: 40,
    text: `当前步骤：{{sorting_quick_step == "0" ? "第 1 步 · 选枢轴：取末尾元素 4" : sorting_quick_step == "1" ? "第 2 步 · 划分：小的在左，大的在右" : "第 3 步 · 递归：左右两段各自重复"}}`,
    style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });

  const flipGood = flip({
    id: 'p19-flip-good', name: '翻转卡 · 枢轴选得好', x: 1060, y: 656, width: 356, height: 220,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '枢轴选得好会怎样？', body: '提示：每次尽量分成两半。', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: '递归深度 ≈ log₂ n', body: '每次平分区间，总耗时 O(n log n)。', background: C.cream, color: C.ink, accent: C.teal },
  });
  const flipBad = flip({
    id: 'p19-flip-bad', name: '翻转卡 · 枢轴选得差', x: 1444, y: 656, width: 356, height: 220,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '枢轴选得差会怎样？', body: '提示：数组有序还固定取末尾。', background: C.amber, color: C.ink, accent: C.ink },
    back: { title: '退化为 O(n²)', body: '每次只分出 1 个元素，递归深度变成 n。', background: C.cream, color: C.ink, accent: C.rose },
  });

  const { prev, cta } = navPair({ prefix: 'p19', nextLabel: '继续：划分过程四步演示', nextPageId: 'sorting-partition-demo', y: 902, ctaWidth: 440 });
  const hint = t({
    id: 'p19-hint', x: 760, y: 916, width: 800, height: 32,
    text: '点图上的三个热点了解角色；点步骤条看三步走；翻卡片看枢轴好坏。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p19-footer', 19, '快速排序：分而治之');

  add(p, kicker, num, title, sub, diagram, hsPivot, hsLeft, hsRight, imageCaption, quickStepper, quickDynamic, flipGood, flipBad, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(diagram, 'zoomIn', { startMode: 'delay', delay: 240, duration: 620 });
  animate(hsPivot, 'pop', { startMode: 'delay', delay: 480 });
  animate(hsLeft, 'pop', { startMode: 'delay', delay: 540 });
  animate(hsRight, 'pop', { startMode: 'delay', delay: 600 });
  animate(imageCaption, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(quickStepper, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(quickDynamic, 'fadeIn', { startMode: 'delay', delay: 440 });
  animate(flipGood, 'card-flip', { startMode: 'delay', delay: 480, duration: 700 });
  animate(flipBad, 'card-flip', { startMode: 'delay', delay: 540, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '快速排序的第一步是“选枢轴”。看左边的示意图：数组 [5, 2, 8, 1, 4]，我们取末尾的 4 当枢轴，也就是图上被琥珀色标出的那一格。第二步是“划分”：把小于 4 的 2 和 1 放到左边，把大于 4 的 5 和 8 放到右边，4 就被“送回”它最终应该在的位置——下标 2。请同学点一下图上的“枢轴 pivot”热点和“递归左段”热点，读一读提示。第三步是“递归”：左边的 [2, 1] 和右边的 [5, 8] 各自再重复“选枢轴 → 划分”，直到区间只剩一个数。右边的步骤条可以点，右上角会显示当前是哪一步。',
    goal: '借助划示意图与热点，理解快速排序“选枢轴 → 划分 → 递归”的分治结构与枢轴归位的意义。',
    points: [
      '选枢轴：这里取末尾元素 4；也可随机选或三数取中。',
      '划分：一次扫描后，小于 4 的在左、大于 4 的在右，4 归位。',
      '递归：对左段 [2, 1] 与右段 [5, 8] 分别重复，直到区间只剩 1 个数。',
      '枢轴选得均衡，递归深度约 log₂ n；选得极端，退化为 O(n²)。',
    ],
    question: '为什么说“枢轴 4 归位后，它的位置就是最终位置”？',
    answer: '因为划分后左边全是小于 4 的数，右边全是大于 4 的数；4 不会再被移动，所以下标 2 就是它排好序后的最终位置。',
    operation: '点击图上的三个热点查看角色说明；点击右侧步骤条切换步骤，观察“当前步骤”文本；点击两张翻转卡查看枢轴好坏的影响；按 F 切换全屏；点击「继续：划分过程四步演示」进入第 20 页。',
    transition: '知道了三步走，下一页我们把一次划分的四个瞬间放慢来看。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 划分过程四步演示

function buildPartitionDemoPage(): Page {
  const p = page('sorting-partition-demo', '划分过程四步演示', PAPER_BG);
  const kicker = pageKicker('p20-kicker', '逐步演示 · PARTITION STEP BY STEP');
  const num = pageNum('p20-num', 20);
  const title = pageTitle('p20-title', '一次划分的四个瞬间：把 4 送回它的位置', 1560);
  const sub = pageSub('p20-sub', '以数组 [5, 2, 8, 1, 4]、枢轴 4 为例：点四个步骤按钮，看指针 i、j 如何扫描并交换。');

  // 四个状态：初始 / j=1 交换后 / j=3 交换后 / 枢轴归位
  const stateSpecs = [
    {
      values: [5, 2, 8, 1, 4], highlight: [4], marker: 'pivot = 4', markerIndex: 4,
      caption: '初始：l = 0，r = 4，枢轴取末尾元素 4；i = −1，j 从 0 开始扫描。',
    },
    {
      values: [2, 5, 8, 1, 4], highlight: [0, 1], marker: 'pivot = 4', markerIndex: 4,
      caption: 'j = 0：5 > 4，跳过；j = 1：2 < 4，i 前进到 0，交换 a[0] 与 a[1] → [2, 5, 8, 1, 4]。',
    },
    {
      values: [2, 1, 8, 5, 4], highlight: [1, 3], marker: 'pivot = 4', markerIndex: 4,
      caption: 'j = 2：8 > 4，跳过；j = 3：1 < 4，i 前进到 1，交换 a[1] 与 a[3] → [2, 1, 8, 5, 4]。',
    },
    {
      values: [2, 1, 4, 5, 8], highlight: [2], marker: '枢轴归位', markerIndex: 2,
      caption: '扫描结束：交换 a[i + 1] = a[2] 与枢轴 a[4] → [2, 1, 4, 5, 8]。4 就位，左段 [2, 1] 更小，右段 [5, 8] 更大。',
    },
  ];
  const stateGroups = stateSpecs.map((spec, i) => barState({
    id: `p20-state-${i}`, name: `划分第 ${i} 阶段`, values: spec.values, highlight: spec.highlight,
    marker: spec.marker, markerIndex: spec.markerIndex, x: 140, y: 300,
    barW: 140, gap: 36, baseLine: 300, minH: 60, maxBarH: 176, caption: spec.caption, visible: i === 0,
  }));

  // 四个步骤按钮：切换显示的阶段
  const stepLabels = ['① 初始', '② j = 1 交换后', '③ j = 3 交换后', '④ 枢轴归位'];
  const stepButtons = stepLabels.map((label, i) => {
    const node = btn({
      id: `p20-step-btn-${i}`, name: `步骤按钮 · ${label}`,
      x: 140 + i * 284, y: 740, width: 264, height: 62, label, icon: '', hoverEffect: 'lift',
      style: {
        background: C.ink, hoverBackground: C.inkSoft, textColor: C.amberLight, fontSize: 21, fontWeight: 700,
        radius: 31, borderColor: C.amber, borderWidth: 2, paddingX: 14,
      },
    });
    animate(node, 'pop', { trigger: 'click', duration: 340 });
    const others = stateSpecs.map((_, k) => k).filter((k) => k !== i);
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.setVar('sorting_part_step', String(i)),
      ...others.map((k) => act.hide(`p20-state-${k}`, 'none')),
      act.hide(`p20-state-${i}`, 'none'),
      act.show(`p20-state-${i}`, 'pop'),
    ]);
    return node;
  });

  const stepText = t({
    id: 'p20-steptext', x: 140, y: 820, width: 1120, height: 40,
    text: `当前阶段：{{sorting_part_step == "0" ? "初始与枢轴（i = −1，j 从 0 开始）" : sorting_part_step == "1" ? "j = 1 交换后（i = 0）" : sorting_part_step == "2" ? "j = 3 交换后（i = 1）" : "枢轴归位（返回 i + 1 = 2）"}}`,
    style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });

  // 右侧：要点卡 + 翻转卡
  const noteCard = group(
    [
      shape('roundRect', {
        id: 'p20-card-bg', name: 'Lomuto 划分要点底板', x: 0, y: 0, width: 500, height: 360, radius: 24,
        fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p20-card-icon', name: 'Lomuto 划分要点图标', x: 22, y: 16, width: 42, height: 42,
        icon: 'layers', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p20-card-title', x: 76, y: 16, width: 400, height: 40, text: 'Lomuto 划分三件事',
        style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p20-card-body', x: 22, y: 66, width: 456, height: 286,
        text: '① j 从左到右扫描：遇到“小于枢轴”的数，i 先加 1，再交换 a[i] 与 a[j]；\n② 扫描到枢轴前停下；\n③ 把枢轴交换到 a[i + 1]，返回 i + 1。\n\n不变式：i 及其左边永远都小于枢轴。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'p20-card', name: 'Lomuto 划分要点卡', x: 1300, y: 300, width: 500, height: 360 },
  );

  const explainFlip = flip({
    id: 'p20-flip', name: '翻转卡 · 枢轴为什么换到 i + 1', x: 1300, y: 676, width: 500, height: 210,
    radius: 22, titleSize: 21, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么枢轴最后换到 i + 1？', body: '提示：i 左边都是比枢轴小的数。', background: C.ink, color: C.onDark, accent: C.amber },
    back: { title: 'i + 1 正是分界点', body: 'i + 1 是第一个大于枢轴的位置；把枢轴放这里，左边全小、右边全大。', background: C.cream, color: C.ink, accent: C.teal },
  });

  const { prev, cta } = navPair({ prefix: 'p20', nextLabel: '继续：划分代码解读', nextPageId: 'sorting-quick-code', y: 900, ctaWidth: 380 });
  const hint = t({
    id: 'p20-hint', x: 740, y: 914, width: 560, height: 32,
    text: '注意 i 只在遇到“小于枢轴”的数时才前进。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p20-footer', 20, '划分过程四步演示');

  add(p, kicker, num, title, sub, ...stateGroups, ...stepButtons, stepText, noteCard, explainFlip, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('sorting_part_step', '0'),
    ...stateSpecs.map((_, i) => (i === 0 ? act.show('p20-state-0', 'none') : act.hide(`p20-state-${i}`, 'none'))),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(stateGroups[0], 'zoomIn', { startMode: 'delay', delay: 240, duration: 600 });
  animate(noteCard, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  stepButtons.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 380 + i * 60 }));
  animate(stepText, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(explainFlip, 'card-flip', { startMode: 'delay', delay: 480, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '把划分放慢成四个瞬间。初始：[5, 2, 8, 1, 4]，枢轴是末尾的 4，i = −1，j 从 0 开始。第一行扫描：j = 0，5 比 4 大，跳过；j = 1，2 比 4 小，i 前进到 0，交换 a[0] 和 a[1]，数组变成 [2, 5, 8, 1, 4]。继续：j = 2，8 比 4 大，跳过；j = 3，1 比 4 小，i 前进到 1，交换 a[1] 和 a[3]，数组变成 [2, 1, 8, 5, 4]。最后一步：把枢轴 a[4] 与 a[i + 1] = a[2] 交换，得到 [2, 1, 4, 5, 8]，返回 2。请同学按顺序点四个步骤按钮，注意观察 i 只在碰到小于 4 的数时才前进。',
    goal: '通过四态柱状演示完整走一遍 Lomuto 划分，理解 i 与 j 的移动规则和枢轴归位过程。',
    points: [
      '划分 [5, 2, 8, 1, 4] 的四个瞬间：[5,2,8,1,4] → [2,5,8,1,4] → [2,1,8,5,4] → [2,1,4,5,8]。',
      'i 只在 arr[j] < pivot 时前进，并交换 a[i] 与 a[j]。',
      '最后交换 a[i + 1] 与枢轴，返回 i + 1 = 2。',
      '不变式：i 及其左边都小于枢轴；这是代码正确性的关键。',
    ],
    question: '为什么在第 2 步中，j = 2 的 8 不交换，而 j = 3 的 1 要交换？',
    answer: '因为划分规则只把“小于枢轴 4”的数换到左边：8 > 4 跳过，1 < 4 需要把 i 前进并交换到左边。',
    operation: '依次点击四个步骤按钮切换阶段，观察柱状图高亮、标记与“当前阶段”文本；点击下方翻转卡；按 F 切换全屏；点击「继续：划分代码解读」进入第 21 页。',
    transition: '四个瞬间看懂了，下一页把这一过程写成真正的 partition 代码。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 划分代码逐行解读

function buildQuickCodePage(): Page {
  const p = page('sorting-quick-code', '划分代码逐行解读', PAPER_BG);
  const kicker = pageKicker('p21-kicker', '代码时间 · LOMUTO PARTITION');
  const num = pageNum('p21-num', 21);
  const title = pageTitle('p21-title', '划分代码：i 与 j 的双指针舞步', 1100);
  const sub = pageSub('p21-sub', '这段 partition 是快速排序的心脏。先读每一行，再在右侧选题检验：枢轴 4 最终落在下标几？', 1100);

  const code = codeBlock({
    id: 'p21-code', name: 'Lomuto 划分 Python 代码块', x: 120, y: 284, width: 900, height: 420,
    language: 'python', filename: 'partition.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [4, 5, 9],
    code: [
      'def partition(arr, low, high):',
      '    pivot = arr[high]          # 选末尾元素作枢轴',
      '    i = low - 1                # i 指向“小于枢轴区”的末尾',
      '    for j in range(low, high):',
      '        if arr[j] <= pivot:',
      '            i += 1',
      '            arr[i], arr[j] = arr[j], arr[i]',
      '    arr[i + 1], arr[high] = arr[high], arr[i + 1]',
      '    return i + 1',
    ].join('\n'),
    style: {
      background: C.codeBg, headerBg: C.codeHead, headerColor: C.amberLight, textColor: '#E5E7EB',
      lineNumberColor: '#6B7280', accent: C.amber, fontSize: 18, lineHeight: 1.55, radius: 20, padding: 22,
    },
    shadow: cardShadow,
  });

  const noteCard = group(
    [
      shape('roundRect', {
        id: 'p21-note-bg', name: '划分代码要点底板', x: 0, y: 0, width: 900, height: 180, radius: 22,
        fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow,
      }),
      icon({
        id: 'p21-note-icon', name: '划分代码要点图标', x: 18, y: 14, width: 40, height: 40,
        icon: 'key', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12,
      }),
      t({
        id: 'p21-note-title', x: 70, y: 12, width: 800, height: 36, text: '划分三要点',
        style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: 'p21-note-body', x: 18, y: 52, width: 864, height: 120,
        text: '① pivot = arr[high]：末尾元素当枢轴，写法简单，但怕“已经有序”的数据；\n② i 只在 arr[j] <= pivot 时前进，保证 i 左边都 ≤ 枢轴；\n③ 循环结束后交换 a[i + 1] 与枢轴，返回 i + 1——它就是枢轴的最终下标。',
        style: { fontSize: 17, fontWeight: 400, color: '#5B4212', lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'p21-note', name: '划分代码要点卡', x: 120, y: 720, width: 900, height: 180 },
  );

  const codeQuiz = quiz({
    id: 'p21-quiz', name: '枢轴归位位置选择题', x: 1060, y: 284, width: 740, height: 580,
    prefix: '代码理解 · 划分',
    question: '对 [5, 2, 8, 1, 4] 调用 partition(arr, 0, 4)，枢轴 4 最终落在下标几？',
    options: [
      { id: 'p21-opt-a', text: '下标 1', correct: false },
      { id: 'p21-opt-b', text: '下标 2', correct: true },
      { id: 'p21-opt-c', text: '下标 3', correct: false },
      { id: 'p21-opt-d', text: '下标 4', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'sorting_quick_quiz',
    explanation: '划分结束后数组为 [2, 1, 4, 5, 8]，4 的下标是 2，函数返回 i + 1 = 2；左段 [2, 1] 与右段 [5, 8] 继续递归。',
    correctText: '答对了！返回 i + 1 = 2，枢轴就此归位。', wrongText: '再把四步演示走一遍，数一数 i 最后停在哪里。',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F5F1E8', optionHoverBg: '#EDE7DA', accent: C.amberDeep,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 22, questionSize: 30, radius: 22,
    },
    shadow: cardShadow,
  });

  const statusText = t({
    id: 'p21-status', x: 1060, y: 876, width: 740, height: 36,
    text: `作答记录：{{sorting_quick_quiz == "correct" ? "答对！返回 i + 1 = 2" : sorting_quick_quiz == "wrong" ? "再推一遍交换过程" : "待作答"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.muted, valign: 'middle' },
  });

  const { prev, cta } = navPair({ prefix: 'p21', nextLabel: '继续：快排复杂度', nextPageId: 'sorting-quick-complexity', y: 906, ctaWidth: 380 });
  const hint = t({
    id: 'p21-hint', x: 700, y: 920, width: 400, height: 32,
    text: '答完看解析；按 R 可重置本页作答。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p21-footer', 21, '划分代码逐行解读');

  add(p, kicker, num, title, sub, code, noteCard, codeQuiz, statusText, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(code, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 620 });
  animate(codeQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 580 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这段代码就是 Lomuto 划分。第二行取末尾元素作枢轴；第三行 i = low − 1，把 i 看作“小于枢轴区”的末尾；第四行 j 从 low 扫到 high − 1；第五行是关键：只要 arr[j] 小于等于枢轴，就把 i 加 1 并交换 a[i] 与 a[j]。扫描结束后，第九行把枢轴 a[high] 换到 a[i + 1]，最后返回 i + 1。请同学们在右栏选题：对 [5, 2, 8, 1, 4] 调用 partition，4 最终落在下标几？可以对照上一页的四步演示数一数——答案是 2。如果答错了，看解析再试一次；按 R 可以重置本页作答。',
    goal: '读懂 Lomuto 划分代码，能预测枢轴归位后的下标，并理解三行关键语句的作用。',
    points: [
      'pivot = arr[high]：取末尾元素作枢轴。',
      'i = low − 1；当 arr[j] <= pivot 时 i++ 并交换 a[i]、a[j]。',
      '循环结束后交换 a[i + 1] 与 a[high]，返回 i + 1。',
      '[5, 2, 8, 1, 4] 划分后为 [2, 1, 4, 5, 8]，返回 2。',
    ],
    question: '如果第 5 行写成 arr[j] < pivot（去掉等于号），遇到与枢轴相等的元素时结果会怎样？',
    answer: '相等元素会被放到右边；遇到大量重复元素时，划分可能变得极不平衡，性能退化；因此常用 <= 或三路划分处理重复值。',
    operation: '点击右侧选择题选项即时判题并查看解析；按 R 重置本页作答；按 F 切换全屏；点击「继续：快排复杂度」进入第 22 页。',
    transition: '代码会写了，下一页我们来算账：快排什么时候很快，什么时候会“翻车”。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 快排复杂度与最坏情况

function buildQuickComplexityPage(): Page {
  const p = page('sorting-quick-complexity', '快排复杂度与最坏情况', PAPER_BG);
  const kicker = pageKicker('p22-kicker', '复杂度分析 · COMPLEXITY');
  const num = pageNum('p22-num', 22);
  const title = pageTitle('p22-title', '快排为什么快？又会什么时候“翻车”？', 1560);
  const sub = pageSub('p22-sub', '拖动滑块改变数据量 n，看图比较 n² 与 n log₂ n 的增长；再记住最坏情况是怎么发生的。');

  const growthChart = chart({
    id: 'p22-chart', name: 'n² 与 n log₂ n 增长曲线', x: 120, y: 284, width: 900, height: 420,
    chartType: 'line', title: 'n² 与 n log₂ n 的增长（万次基本操作）',
    categories: ['10', '100', '1000', '10000'],
    series: [
      { name: 'n²（冒泡 / 选择）', values: [0.01, 1, 100, 10000], color: C.rose },
      { name: 'n log₂ n（快速排序）', values: [0.0033, 0.066, 1.0, 13.3], color: C.teal },
    ],
    options: {
      showLegend: true, showValues: false, showGrid: true, showAxis: true, yMin: 0, yMax: 10000,
      smooth: false, pointRadius: 5, fontSize: 16, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#C9C2B4', gridColor: '#E8E3D8', background: C.cream, radius: 24, padding: 26,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartCaption = t({
    id: 'p22-caption', x: 120, y: 712, width: 900, height: 30,
    text: '数据量每扩大 10 倍：n² 的运算量约增长 100 倍，n log₂ n 只增长约 10 倍。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const nSlider = slider({
    id: 'p22-slider', name: '数据量 n 滑块', x: 120, y: 756, width: 460, height: 120,
    label: '数据量 n', min: 10, max: 200, step: 10, value: 100, unit: ' 个元素', decimals: 0, showValue: true,
    variableName: 'sorting_quick_n', syncFromVariable: true,
    trackColor: C.track, fillColor: C.amber, thumbColor: C.ink, textColor: C.ink, fontSize: 20,
  });
  const dynSquare = t({
    id: 'p22-dyn-square', x: 600, y: 760, width: 420, height: 44,
    text: 'n = {{sorting_quick_n}} 时：n² = {{sorting_quick_n * sorting_quick_n}} 次运算',
    style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });
  const dynRatio = t({
    id: 'p22-dyn-ratio', x: 600, y: 808, width: 420, height: 44,
    text: 'n² ÷ n = {{sorting_quick_n}} 倍，规模越大差距越大',
    style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle' },
  });

  const complexityTable = table({
    id: 'p22-table', name: '快速排序复杂度分析表', x: 1040, y: 284, width: 760, height: 350,
    columns: ['情况', '时间复杂度', '发生条件'],
    rows: [
      ['最好 / 平均', 'O(n log n)', '枢轴大致平分区间，递归深度 ≈ log₂ n'],
      ['最坏', 'O(n²)', '每次选到极值，只分出 1 个元素'],
      ['空间（递归栈）', '平均 O(log n)，最坏 O(n)', '取决于递归深度'],
      ['稳定性', '不稳定', '远距离交换会打乱相等元素'],
    ],
    columnWeights: [0.9, 1.15, 1.65],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 17, headerFontSize: 17,
      paddingX: 14, rowHeight: 64, headerHeight: 50, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });
  const worstCaption = t({
    id: 'p22-worst-caption', x: 1040, y: 646, width: 760, height: 30,
    text: '已有序数组若固定取末尾为枢轴，就会落入最坏情况。',
    style: { fontSize: 17, fontWeight: 600, color: C.amberInk, valign: 'middle' },
  });

  const flipWorst = flip({
    id: 'p22-flip-worst', name: '翻转卡 · 最坏怎么发生', x: 1040, y: 688, width: 370, height: 210,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '最坏怎么发生？', body: '提示：枢轴每次都选到最大或最小。', background: C.ink, color: C.onDark, accent: C.rose },
    back: { title: '划分极不平衡', body: '每次只分出 1 个元素，递归 n 层，退化为 O(n²)。', background: C.cream, color: C.ink, accent: C.rose },
  });
  const flipAvoid = flip({
    id: 'p22-flip-avoid', name: '翻转卡 · 怎么规避最坏', x: 1430, y: 688, width: 370, height: 210,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '怎么规避最坏？', body: '提示：别固定取末尾当枢轴。', background: C.amber, color: C.ink, accent: C.ink },
    back: { title: '随机 + 三数取中', body: '随机选枢轴或取首中尾的中位数；小区间改用插入排序。', background: C.cream, color: C.ink, accent: C.teal },
  });

  const { prev, cta } = navPair({ prefix: 'p22', nextLabel: '继续：记忆翻牌', nextPageId: 'sorting-flipgame', y: 906, ctaWidth: 360 });
  const hint = t({
    id: 'p22-hint', x: 680, y: 920, width: 720, height: 32,
    text: '拖滑块改数据量，看 n² 涨得多快；翻卡片记最坏与规避。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p22-footer', 22, '快排复杂度与最坏情况');

  add(p, kicker, num, title, sub, growthChart, chartCaption, nSlider, dynSquare, dynRatio, complexityTable, worstCaption, flipWorst, flipAvoid, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(growthChart, 'chartReveal', { startMode: 'delay', delay: 240, duration: 900 });
  animate(chartCaption, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(complexityTable, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(worstCaption, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(nSlider, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(dynSquare, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(dynRatio, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(flipWorst, 'card-flip', { startMode: 'delay', delay: 500, duration: 700 });
  animate(flipAvoid, 'card-flip', { startMode: 'delay', delay: 560, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '为什么说快排平均快？看左边这张增长曲线：横轴是数据量 10、100、1000、10000，玫瑰色是 n²，青色是 n log₂ n。数据量每扩大 10 倍，n² 大约涨 100 倍，n log₂ n 只涨 10 倍——所以数据越大，差距越悬殊。请同学拖动下面的滑块，把 n 从 100 调到 200，看“n² = 40000”这个数字跳得多快。再看右上表格：快排平均 O(n log n)，但如果每次枢轴都选到最大或最小——比如数组本来有序、又固定取末尾元素——就会退化成 O(n²)。右下两张卡片告诉我们怎么规避：随机选枢轴，或者取首、中、尾三数的中位数。',
    goal: '理解快速排序平均 O(n log n) 与最坏 O(n²) 的成因，知道通过随机枢轴或三数取中规避最坏情况。',
    points: [
      '平均 O(n log n)：枢轴把区间大致平分，递归深度约 log₂ n。',
      '最坏 O(n²)：枢轴每次取到极值，递归 n 层（常见于已有序 + 固定取末尾）。',
      '空间：递归栈平均 O(log n)，最坏 O(n)；快速排序不稳定。',
      '规避：随机枢轴、三数取中；小区间改用插入排序。',
    ],
    question: '对已经排好序的数组用“固定取末尾为枢轴”的快排，会发生什么？',
    answer: '每次枢轴都是当前区间最大值，划分后左边 n−1 个、右边 0 个，递归 n 层，总比较次数约 n²/2，退化为 O(n²)。',
    operation: '拖动「数据量 n」滑块观察两个动态公式；查看增长曲线与复杂度表；点击两张翻转卡；按 F 切换全屏；点击「继续：记忆翻牌」进入第 23 页。',
    transition: '复杂度算清楚了，下一页用六张翻牌把三种算法的要点背下来。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 记忆翻牌 · 排序概念卡

function buildFlipGamePage(): Page {
  const p = page('sorting-flipgame', '记忆翻牌·排序概念卡', PAPER_BG);
  const kicker = pageKicker('p23-kicker', '排序翻牌 · SORT RECALL');
  const num = pageNum('p23-num', 23);
  const title = pageTitle('p23-title', '记忆翻牌：六张卡，把排序知识翻出来', 1520);
  const sub = pageSub('p23-sub', '先读正面的问题，心里想好答案再点击翻面核对；再点下面的打卡按钮记录记忆进度，三组都打卡就撒彩带。');

  const cardSpecs = [
    {
      key: 'bubble-pass', frontTitle: '冒泡排序的“一趟”做什么？', frontBody: '提示：看相邻的两个数，谁更大？',
      backTitle: '大数上浮，最大沉底', backBody: '从左到右比较相邻两数，前大后小就交换；一趟结束，最大值沉到末尾，比较 n − 1 次。',
      frontBg: C.ink, frontColor: C.onDark, frontAccent: C.amber, backAccent: C.teal,
    },
    {
      key: 'select-swap', frontTitle: '选择排序每趟交换几次？', frontBody: '提示：找到最小值以后才动手。',
      backTitle: '每趟最多交换 1 次', backBody: '找到最小值后与未排序区首位交换；比较次数恒为 n(n−1)/2，但交换很少。',
      frontBg: C.amber, frontColor: C.ink, frontAccent: C.ink, backAccent: C.amberDeep,
    },
    {
      key: 'quick-steps', frontTitle: '快速排序的三步是什么？', frontBody: '提示：先选基准，再分左右。',
      backTitle: '选枢轴 → 划分 → 递归', backBody: '选枢轴，把小的放左、大的放右，再对左右两段递归，直到区间只剩 1 个数。',
      frontBg: C.teal, frontColor: C.cream, frontAccent: C.amberLight, backAccent: C.teal,
    },
    {
      key: 'stable-one', frontTitle: '哪个排序是稳定的？', frontBody: '提示：只在严格逆序时才交换。',
      backTitle: '冒泡稳定，另两个不稳定', backBody: '冒泡只在严格逆序时交换相邻元素，稳定；选择与经典快排会远距离交换，不稳定。',
      frontBg: C.violet, frontColor: C.cream, frontAccent: C.amberLight, backAccent: C.violet,
    },
    {
      key: 'in-place', frontTitle: '“原地排序”是什么意思？', frontBody: '提示：几乎不额外开数组。',
      backTitle: '额外空间 O(1)', backBody: '只借助常数个临时变量在原数组上交换；冒泡、选择是严格原地，快排有 O(log n) 递归栈。',
      frontBg: C.ink, frontColor: C.onDark, frontAccent: C.tealLight, backAccent: C.amberDeep,
    },
    {
      key: 'quick-worst', frontTitle: '快排的最坏情况？', frontBody: '提示：枢轴每次都选到极值。',
      backTitle: '退化成 O(n²)', backBody: '每次只分出 1 个元素，递归 n 层；用随机枢轴或三数取中可有效规避。',
      frontBg: C.ink, frontColor: C.onDark, frontAccent: C.rose, backAccent: C.rose,
    },
  ];
  const flipCards = cardSpecs.map((spec, i) => flip({
    id: `p23-card-${spec.key}`, name: `记忆翻牌 · ${spec.frontTitle}`,
    x: 120 + (i % 3) * 570, y: 292 + Math.floor(i / 3) * 240, width: 540, height: 220,
    radius: 24, titleSize: 22, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: spec.frontColor, accent: spec.frontAccent },
    back: { title: spec.backTitle, body: spec.backBody, background: C.cream, color: C.ink, accent: spec.backAccent },
  }));

  // 三组打卡按钮：各点一次，累计 3 组即通关
  const checkLabels = ['①-② 已记住', '③-④ 已记住', '⑤-⑥ 已记住'];
  const checkButtons = checkLabels.map((label, i) => {
    const node = btn({
      id: `p23-check-${i + 1}`, name: `记忆打卡按钮 · ${label}`,
      x: 120 + i * 280, y: 770, width: 260, height: 56, label, icon: 'check', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: '#F1ECE0', textColor: C.ink, fontSize: 20, fontWeight: 700,
        radius: 28, borderColor: '#D6CFC0', borderWidth: 2, paddingX: 14,
      },
    });
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.addVar('sorting_flip_done', '1'),
      act.hide(node.id, 'pop'),
      act.branch(when('sorting_flip_done', 'gte', '3'), [
        act.show('p23-win', 'pop'),
        act.show('p23-confetti', 'none'),
        act.audio('sorting-asset-success', false),
      ], []),
    ]);
    return node;
  });

  const progressText = t({
    id: 'p23-progress', x: 960, y: 782, width: 420, height: 36,
    text: '记忆进度 {{sorting_flip_done}} / 3 组',
    style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle' },
  });

  const gameTimer = timer({
    id: 'p23-timer', name: '记忆翻牌 3 分钟计时器', x: 1420, y: 752, width: 380, height: 140,
    mode: 'countdown', duration: 180, autoStart: false, showControls: true, finishedText: '时间到！先盖上卡片',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.amber, fontSize: 36, radius: 22 },
    shadow: cardShadow,
  });

  const resetBtn = ghostBtn({ id: 'p23-reset', name: '重新开始按钮', label: '重新开始', x: 120, y: 838, width: 220, height: 52, icon: 'refresh', iconPosition: 'left', fontSize: 20 });
  interact(resetBtn, 'click', [act.audio('sorting-asset-click', false), act.resetPage()]);

  const winBanner = banner({
    id: 'p23-win', name: '记忆打卡通关横幅', x: 560, y: 380, width: 800, height: 150,
    iconName: 'trophy', accent: '#047857', bg: '#ECFDF5', stroke: '#34D399',
    title: '六张卡片全部打卡！',
    body: '记忆进度 3 / 3：冒泡稳、选择省交换、快排分治 O(n log n)；这些要点会在对比与实战里反复用到。',
    titleColor: '#065F46', bodyColor: '#1F5B3A',
  });
  const confetti = effect({
    id: 'p23-confetti', name: '翻牌通关彩带', x: 120, y: 284, width: 1680, height: 480,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 42, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const decoIcon = icon({
    id: 'p23-deco', name: '装饰卡片图标', x: 1738, y: 152, width: 62, height: 62,
    icon: 'copy', color: '#D8D2C4', strokeWidth: 1.8, rotation: 8,
  });

  const resetMemory = (): Action[] => [
    act.setVar('sorting_flip_done', '0'),
    act.hide('p23-win', 'none'),
    act.hide('p23-confetti', 'none'),
    ...checkButtons.map((node) => act.show(node.id, 'none')),
  ];
  interact(p, 'pageEnter', resetMemory());
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  const { prev, cta } = navPair({ prefix: 'p23', nextLabel: '下一章：对比与实战', nextPageId: 'sorting-ch05', y: 906, ctaWidth: 400 });
  const hint = t({
    id: 'p23-hint', x: 720, y: 920, width: 680, height: 32,
    text: '翻卡核对要点；三组都打卡即可领取彩带；按 R 可整体重来。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p23-footer', 23, '记忆翻牌 · 排序概念卡');

  add(p, decoIcon, kicker, num, title, sub, ...flipCards, ...checkButtons, progressText, gameTimer, resetBtn, winBanner, confetti, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(decoIcon, 'sway', { startMode: 'delay', delay: 220, duration: 5000 });
  flipCards.forEach((card, i) => animate(card, 'card-flip', { startMode: 'delay', delay: 240 + i * 60, duration: 700 }));
  checkButtons.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 540 + i * 50 }));
  animate(progressText, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(gameTimer, 'slideInRight', { startMode: 'delay', delay: 520, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 860, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '我们来玩一局记忆翻牌。六张卡片的正面都是问题：冒泡排序的“一趟”做什么？选择排序每趟交换几次？快速排序的三步是什么？哪个排序是稳定的？“原地排序”是什么意思？快排的最坏情况是什么？请学生先读正面的问题，在心里想好答案，再点击卡片翻面核对。全部翻过之后，点下面的三组打卡按钮：“①-② 已记住”“③-④ 已记住”“⑤-⑥ 已记住”，每点一组“记忆进度”就加 1，三组都打卡就撒彩带。旁边还有一个 3 分钟计时器，可以当作小组挑战。想重来就点「重新开始」或按 R 键。',
    goal: '通过六张翻转卡复习三种排序的关键结论，并用打卡进度和彩带完成自我检测。',
    points: [
      '冒泡一趟：相邻比较、逆序交换，最大数沉底，比较 n − 1 次。',
      '选择排序每趟最多交换 1 次；比较次数恒为 n(n−1)/2。',
      '快速排序三步：选枢轴 → 划分 → 递归；平均 O(n log n)，最坏 O(n²)。',
      '稳定性：冒泡稳定；选择与经典快排不稳定；原地：冒泡、选择 O(1)。',
    ],
    question: '六张卡片里，哪一条最容易被记混？为什么？',
    answer: '常见是“稳定性”：容易把选择排序记成稳定。要记住选择排序会远距离交换，例如 [5a, 5b, 2] 第 1 趟就把两个 5 的顺序打乱。',
    operation: '点击六张翻转卡片查看正反面；点击三个打卡按钮记录记忆进度，满 3 组触发彩带与通关横幅；点击右侧计时器开始 3 分钟挑战；点「重新开始」或按 R 重置；按 F 切换全屏。',
    transition: '要点都记住了，最后一章我们把三种算法放在一起对比，并进入实战。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 章五 · 对比与实战

/** 第五章装饰：三座领奖台与 VS 徽章，呼应三种算法同题竞技 */
function ch5PodiumDecor(): SceneNode[] {
  const bars: Array<{ id: string; label: string; x: number; top: number; color: string; labelColor: string }> = [
    { id: 'ch5-podium-select', label: '选择·交换少', x: 688, top: 352, color: C.teal, labelColor: C.tealLight },
    { id: 'ch5-podium-bubble', label: '冒泡·最稳定', x: 804, top: 300, color: C.amber, labelColor: C.amberLight },
    { id: 'ch5-podium-quick', label: '快速·平均快', x: 920, top: 330, color: C.violet, labelColor: C.violetLight },
  ];
  const nodes: SceneNode[] = [];
  bars.forEach((bar, index) => {
    const podium = shape('roundRect', {
      id: bar.id, name: `领奖台 · ${bar.label}`, x: bar.x, y: bar.top, width: 84, height: 444 - bar.top, radius: 18,
      fill: { type: 'solid', color: bar.color, opacity: 0.9 }, stroke: { color: bar.labelColor, width: 1.5 },
    });
    animate(podium, 'riseIn', { startMode: 'delay', delay: 200 + index * 50, duration: 520 });
    nodes.push(podium);
    const cap = t({
      id: `${bar.id}-label`, name: `领奖台标签 · ${bar.label}`, x: bar.x - 28, y: 454, width: 140, height: 28, text: bar.label,
      style: { fontSize: 16.5, fontWeight: 700, color: bar.labelColor, align: 'center', valign: 'middle' },
    });
    animate(cap, 'fadeIn', { startMode: 'delay', delay: 400 + index * 50 });
    nodes.push(cap);
  });
  const vsCircle = shape('ellipse', {
    id: 'ch5-vs-circle', name: 'VS 徽章圆', x: 796, y: 164, width: 100, height: 100,
    fill: { type: 'solid', color: C.inkPanel }, stroke: { color: C.amber, width: 3 },
  });
  const vsText = t({
    id: 'ch5-vs-text', name: 'VS 文字', x: 796, y: 164, width: 100, height: 100, text: 'VS',
    style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 900, color: C.amber, align: 'center', valign: 'middle', letterSpacing: 2 },
  });
  animate(vsCircle, 'zoomIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(vsCircle, 'breathe', { startMode: 'delay', delay: 480, duration: 2600 });
  animate(vsText, 'zoomIn', { startMode: 'delay', delay: 340, duration: 520 });
  nodes.push(vsCircle, vsText);
  return nodes;
}

function buildCh05Page(): Page {
  return buildChapterPage({
    id: 'sorting-ch05',
    name: '章五 · 对比与实战',
    kicker: 'CHAPTER 05 · COMPARE & CHOOSE',
    index: '05',
    pageNo: 24,
    title: '对比与实战',
    subtitle: '同一道题，三种思路，怎么选？',
    desc: '三种排序到这里都学完了。这一章把它们请上同一张擂台：比时间、比交换、比稳定、比空间，再用三个真实场景、一场归类配对赛和一次限时找错，把“会背”变成“会用”。',
    missionTitle: '本章任务 · 三关实战',
    missionBody: '① 看懂三算法终极对比表与选型口诀\n② 在三个业务场景里做出正确选择并说清理由\n③ 完成归类配对赛与 60 秒限时找错挑战',
    hotspots: [
      { id: 'ch5-hs-swap', label: '交换成本', x: 148, y: 760, color: C.amber, tip: '交换一次数据的代价可能远高于比较：选择排序每趟最多只交换 1 次，是“写入昂贵”场景的首选。' },
      { id: 'ch5-hs-stable', label: '稳定性', x: 420, y: 760, color: C.tealLight, tip: '稳定性：相等的元素排完后保持原来的先后顺序。冒泡稳定；选择与经典快排不稳定。' },
      { id: 'ch5-hs-scale', label: '数据规模', x: 692, y: 760, color: C.violetLight, tip: '数据量越大，O(n log n) 与 O(n²) 的差距越悬殊：1 万条数据时，快排比冒泡、选择约快两个数量级。' },
    ],
    decor: ch5PodiumDecor(),
    ctaLabel: '开始本章：擂台开赛',
    ctaPageId: 'sorting-compare-all',
    skipLabel: '直接去：情景决策',
    skipPageId: 'sorting-scenario',
    hint: '点三枚关键词热点看提示，再选择一条路线出发。',
    footerLabel: '章五 · 对比与实战（章节过场）',
    notes: {
      minutes: 2,
      script: '第五章是“对比与实战”。左边三座领奖台分别站着选择、冒泡和快速排序，中间的 VS 徽章表示它们要同台竞技。右边列出了本章的三个任务：第一，看懂三算法终极对比表与选型口诀；第二，在三个业务场景里做出正确选择并说清理由；第三，完成归类配对赛和 60 秒限时找错挑战。请同学点一下“交换成本”和“稳定性”两个热点：交换一次数据的代价可能远高于比较，这正是选择排序的用武之地；而稳定性在真实业务里常常是硬性要求。这一章不考背诵，考的是“看到场景，能说出为什么选它”。',
      goal: '明确第五章的三关实战任务，建立“按场景选型”的实战意识。',
      points: [
        '对比维度：最好 / 平均 / 最坏时间、交换次数、稳定性、额外空间。',
        '交换成本：写入昂贵的场景优先考虑选择排序（每趟最多交换 1 次）。',
        '稳定性：冒泡稳定，选择与经典快排不稳定。',
        '本章路线：终极对比 → 情景决策 → 归类配对赛 → 限时找错。',
      ],
      question: '如果两个同学成绩相同，老师希望保持他们原来的录入顺序，应该更看重排序的哪个性质？',
      answer: '稳定性。稳定排序能保证相等元素在排序后保持原有相对次序，冒泡排序就是稳定的。',
      operation: '单击左下三枚圆形热点查看关键词提示；单击「开始本章：擂台开赛」进入第 25 页，或单击「直接去：情景决策」跳到第 26 页；按 F 切换全屏。',
      transition: '先看第 25 页的三算法终极对比表和选型口诀。',
    },
  });
}

// ---------------------------------------------------------------- 25 三算法终极对比

function buildCompareAllPage(): Page {
  const p = page('sorting-compare-all', '三算法终极对比', PAPER_BG);
  const kicker = pageKicker('p25-kicker', '对比总结 · HEAD TO HEAD');
  const num = pageNum('p25-num', 25);
  const title = pageTitle('p25-title', '三算法终极对比：一张表看清怎么选', 1560);
  const sub = pageSub('p25-sub', '从最好 / 平均 / 最坏、交换次数、稳定性与额外空间几个维度放在一起看，再用一道拖拽题检验。');
  const deco = icon({ id: 'p25-deco', name: '装饰对比图标', x: 1732, y: 150, width: 64, height: 64, icon: 'chartBar', color: '#D8D2C4', strokeWidth: 1.8, rotation: 6 });

  const compareTable = table({
    id: 'p25-table', name: '三种排序算法终极对比表', x: 120, y: 278, width: 850, height: 400,
    columns: ['对比维度', '冒泡排序', '选择排序', '快速排序'],
    rows: [
      ['最好情况', 'O(n)（带标志）', 'O(n²)', 'O(n log n)'],
      ['平均情况', 'O(n²)', 'O(n²)', 'O(n log n)'],
      ['最坏情况', 'O(n²)', 'O(n²)', 'O(n²)'],
      ['交换次数', '最多 O(n²)', '每趟最多 1 次', '划分时交换'],
      ['稳定性', '稳定', '不稳定', '不稳定'],
      ['额外空间', 'O(1)', 'O(1)', 'O(log n) 栈'],
      ['一句话记忆', '相邻换，大沉底', '选最小，放前面', '选枢轴，分左右'],
    ],
    columnWeights: [0.82, 1.12, 1.12, 1.24],
    style: {
      headerBg: C.ink, headerColor: C.cream, rowBg: C.cream, altRowBg: '#F5F1E8',
      borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 16, headerFontSize: 16.5,
      paddingX: 12, rowHeight: 50, headerHeight: 46, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  const callout = group(
    [
      shape('roundRect', { id: 'p25-callout-bg', name: '选型口诀底板', x: 0, y: 0, width: 850, height: 188, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p25-callout-icon', name: '选型口诀图标', x: 20, y: 16, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12 }),
      t({ id: 'p25-callout-title', x: 70, y: 14, width: 760, height: 40, text: '选型口诀：三看一算', style: { fontSize: 22, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p25-callout-body', x: 20, y: 58, width: 810, height: 120,
        text: '几乎有序 + 要稳定 → 冒泡（加标志位，最好 O(n)）；\n交换很贵 → 选择（每趟最多交换 1 次，比较次数固定）；\n数据量大 + 不要求稳定 → 快速（随机枢轴，平均 O(n log n)）。',
        style: { fontSize: 17, fontWeight: 500, color: '#5B4212', lineHeight: 1.68, wrap: true },
      }),
    ],
    { id: 'p25-callout', name: '选型口诀卡', x: 120, y: 692, width: 850, height: 188 },
  );

  const compareChart = chart({
    id: 'p25-chart', name: '万条数据比较次数柱状图', x: 1000, y: 278, width: 800, height: 280,
    chartType: 'bar', title: 'n = 10000 时比较次数（万次）',
    categories: ['冒泡排序', '选择排序', '快速排序'],
    series: [{ name: '比较次数（万次）', values: [5000, 5000, 13], color: C.amber }],
    options: {
      showLegend: false, showValues: true, showGrid: true, showAxis: true, yMin: 0, yMax: 6500,
      smooth: false, pointRadius: 4, valuePrefix: '', valueSuffix: ' 万次', fontSize: 16, titleSize: 20,
      titleColor: C.ink, textColor: C.body, axisColor: '#C9C2B4', gridColor: '#E8E3D8', barRadius: 12,
      background: C.cream, radius: 24, padding: 24, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartCaption = t({
    id: 'p25-caption', x: 1000, y: 564, width: 800, height: 30,
    text: '冒泡、选择比较次数约 5000 万次；快速排序约 13 万次，少两个数量级。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const sortFlow = sortable({
    id: 'p25-sortable', name: '快速排序划分流程拖拽排序', x: 1000, y: 600, width: 800, height: 378,
    prompt: '拖拽排序：把快速排序的一次划分流程排成正确顺序',
    items: [
      { id: 'p25-s1', text: '选枢轴：pivot = arr[high]' },
      { id: 'p25-s2', text: 'j 从 low 扫到 high − 1' },
      { id: 'p25-s3', text: 'arr[j] <= pivot 时 i++ 并交换 a[i]、a[j]' },
      { id: 'p25-s4', text: '交换 a[i + 1] 与枢轴，返回 i + 1' },
    ],
    correctOrder: ['p25-s1', 'p25-s2', 'p25-s3', 'p25-s4'],
    orientation: 'vertical', shuffle: true, variableName: 'sorting_sort_p25',
    explanation: '划分流程：取末尾元素作枢轴 → j 从左到右扫描 → 遇到 ≤ 枢轴的数就把 i 前进并交换 → 最后交换枢轴归位并返回 i + 1。',
    correctText: '顺序正确！选枢轴 → 扫描 → 交换 → 枢轴归位。',
    wrongText: '顺序还不对：先选枢轴并扫描完，最后才交换枢轴归位。',
    style: {
      promptColor: C.ink, itemBg: C.cream, itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: C.amberTint, activeBorder: C.amber, correctColor: C.teal, wrongColor: C.rose,
      accent: C.amberDeep, fontSize: 17, radius: 16,
    },
    shadow: cardShadow,
  });

  const { prev, cta } = navPair({ prefix: 'p25', nextLabel: '下一站：情景决策', nextPageId: 'sorting-scenario', y: 904, ctaWidth: 410 });
  const hint = t({
    id: 'p25-hint', x: 712, y: 918, width: 262, height: 32,
    text: '拖拽卡片排序，再点检查顺序。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p25-footer', 25, '三算法终极对比');

  add(p, deco, kicker, num, title, sub, compareTable, callout, compareChart, chartCaption, sortFlow, prev, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(deco, 'sway', { startMode: 'delay', delay: 300, duration: 5200 });
  animate(compareTable, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 620 });
  animate(callout, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(compareChart, 'slideInRight', { startMode: 'delay', delay: 280, duration: 620 });
  animate(chartCaption, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(sortFlow, 'slideInRight', { startMode: 'delay', delay: 420, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这是三种排序的终极对比表。先看时间：冒泡带上标志位后，最好情况可以到 O(n)，平均和最坏都是 O(n²)；选择排序三种情况都是 O(n²)；快速排序平均 O(n log n)，但最坏会掉到 O(n²)。再看交换次数：选择排序每趟最多交换 1 次，这是它的最大优势；冒泡在最坏情况下交换 O(n²) 次。稳定性一栏：只有冒泡是稳定的。额外空间：冒泡和选择是 O(1)，快排有递归栈。右边柱状图很直观：1 万条数据时，冒泡和选择要比较约 5000 万次，快排只有约 13 万次。请同学在右下方拖拽卡片，把快速排序的划分流程排成正确顺序，再点检查。最后记住三句口诀：几乎有序要稳定，选冒泡；交换很贵，选选择；数据量大不要求稳定，选快速。',
    goal: '系统对比三种排序的时间、交换次数、稳定性与额外空间，并能用选型口诀按场景选择算法。',
    points: [
      '时间：冒泡最好 O(n)（带标志）、平均/最坏 O(n²)；选择恒为 O(n²)；快排平均 O(n log n)、最坏 O(n²)。',
      '交换：选择每趟最多 1 次；冒泡最坏 O(n²)；快排划分时交换。',
      '稳定性：冒泡稳定；选择、快速不稳定。额外空间：O(1) / O(1) / O(log n)。',
      '划分流程：选枢轴 → j 扫描并交换 → 枢轴归位并返回 i + 1。',
    ],
    question: '为什么说“选择排序的比较次数恒为 n(n−1)/2”，却仍有人愿意用它？',
    answer: '选择排序虽然比较次数固定为 O(n²)，但每趟最多只交换 1 次。在写入昂贵（如闪存、远端存储）或交换代价远大于比较的场景里，它反而更划算。',
    operation: '查看左侧对比表与口诀卡、右上柱状图；在右下拖拽排序卡中调整顺序后点击「检查顺序」验证，可点「重排」重置；按 F 切换全屏；点击「下一站：情景决策」进入第 26 页。',
    transition: '表背下来了，下一页把三种真实的业务场景摆到你面前，看你选谁。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 情景决策：为业务选排序

function buildScenarioPage(): Page {
  const p = page('sorting-scenario', '情景决策：为业务选排序', PAPER_BG);
  const kicker = pageKicker('p26-kicker', '情景决策 · SCENARIO DECISION');
  const num = pageNum('p26-num', 26);
  const title = pageTitle('p26-title', '情景决策：三道业务题，你选哪种排序？', 1560);
  const sub = pageSub('p26-sub', '先点左侧场景按钮读需求，再从右侧三种排序里选出最合适的一个；选对会亮起绿色反馈并说明理由。');
  const deco = icon({ id: 'p26-deco', name: '装饰公文包图标', x: 1732, y: 150, width: 64, height: 64, icon: 'briefcase', color: '#D8D2C4', strokeWidth: 1.8, rotation: 6 });

  // 左侧：三个场景按钮
  const scenes = [
    { key: '0', id: 'p26-scene-0', label: '① 成绩单 · 几乎有序要稳定', icon: 'graduationCap' },
    { key: '1', id: 'p26-scene-1', label: '② 刷卡记录 · 交换代价很高', icon: 'tag' },
    { key: '2', id: 'p26-scene-2', label: '③ 5 万条流水 · 追求平均最快', icon: 'database' },
  ];
  const sceneButtons = scenes.map((scene, index) => {
    const node = btn({
      id: scene.id, name: `场景按钮 · ${scene.label}`, x: 120, y: 288 + index * 96, width: 440, height: 84,
      label: scene.label, icon: scene.icon, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.cream, hoverBackground: C.amberTint, textColor: C.ink, fontSize: 21, fontWeight: 700,
        radius: 42, borderColor: '#D6CFC0', borderWidth: 2, paddingX: 18,
      },
    });
    animate(node, 'pop', { trigger: 'click', duration: 320 });
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.setVar('sorting_scene', scene.key),
      act.setVar('sorting_scene_result', 'pending'),
      act.hide('p26-ok', 'none'),
      act.hide('p26-bad', 'none'),
      act.hide('p26-confetti', 'none'),
    ]);
    return node;
  });

  const currentPill = t({
    id: 'p26-current', x: 120, y: 580, width: 440, height: 52,
    text: `当前场景：{{sorting_scene == "0" ? "① 成绩单" : sorting_scene == "1" ? "② 刷卡记录" : "③ 5 万条流水"}}`,
    background: { type: 'solid', color: C.amberTint }, radius: 26, padding: 8,
    style: { fontSize: 20, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });

  const guide = group(
    [
      shape('roundRect', { id: 'p26-guide-bg', name: '选型三问底板', x: 0, y: 0, width: 440, height: 212, radius: 22, fill: { type: 'solid', color: C.ink }, stroke: { color: C.amber, width: 1.5 }, shadow: cardShadow }),
      t({ id: 'p26-guide-title', x: 22, y: 16, width: 396, height: 36, text: '选型三问', style: { fontSize: 21, fontWeight: 700, color: C.amberLight, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p26-guide-body', x: 22, y: 60, width: 396, height: 136,
        text: '① 数据是否几乎有序、要不要稳定？\n② 交换（写入）一次贵不贵？\n③ 数据量有多大、要不要平均最快？',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
      }),
    ],
    { id: 'p26-guide', name: '选型三问卡', x: 120, y: 644, width: 440, height: 212 },
  );

  // 中间：场景分析卡（动态文本随 sorting_scene 变化）
  const analysisCard = group(
    [
      shape('roundRect', { id: 'p26-card-bg', name: '场景分析卡底板', x: 0, y: 0, width: 580, height: 420, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p26-card-icon', name: '场景分析图标', x: 22, y: 18, width: 42, height: 42, icon: 'search', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 12 }),
      t({ id: 'p26-card-title', x: 76, y: 16, width: 460, height: 44, text: '场景分析', style: { fontSize: 21, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p26-scene-title', x: 24, y: 66, width: 532, height: 36,
        text: `{{sorting_scene == "0" ? "场景 A · 成绩单：几乎有序、要稳定" : sorting_scene == "1" ? "场景 B · 刷卡记录：交换代价高" : "场景 C · 5 万条流水：追求平均最快"}}`,
        style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle' },
      }),
      t({
        id: 'p26-scene-need', x: 24, y: 108, width: 532, height: 112,
        text: `{{sorting_scene == "0" ? "数据：500 条，已基本有序，只差个别记录。约束：同分同学要保持原来的先后顺序（稳定）。额外：希望几乎有序时能很快结束。" : sorting_scene == "1" ? "数据：3000 条刷卡记录，每条都很大。约束：交换一次就要写一次存储，成本很高。额外：不要求稳定，比较次数可以多一点。" : "数据：全校 5 万条消费流水，数据量很大。约束：内存充足，不要求稳定。额外：希望平均情况下最快完成排序。"}}`,
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.68, wrap: true },
      }),
      t({
        id: 'p26-scene-key', x: 24, y: 226, width: 532, height: 58,
        text: `关键约束：{{sorting_scene == "0" ? "稳定 + 几乎有序" : sorting_scene == "1" ? "交换次数极少" : "数据量大、要平均最快"}}`,
        background: { type: 'solid', color: C.amberTint }, radius: 16, padding: 8,
        style: { fontSize: 20, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
      }),
      t({
        id: 'p26-card-tip', x: 24, y: 300, width: 532, height: 100,
        text: '从右侧三种排序中选出最合适的一个。选对了会亮起绿色反馈并给出理由；选错了会收到一条提示。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'p26-card', name: '场景分析卡', x: 596, y: 288, width: 580, height: 420 },
  );

  // 右侧：三个算法选项按钮
  const options = [
    { key: '0', id: 'p26-opt-bubble', label: '冒泡排序 · 稳定，相邻交换', icon: 'refresh' },
    { key: '1', id: 'p26-opt-select', label: '选择排序 · 交换次数最少', icon: 'target' },
    { key: '2', id: 'p26-opt-quick', label: '快速排序 · 平均 O(n log n)', icon: 'zap' },
  ];
  const optionButtons = options.map((opt, index) => {
    const node = btn({
      id: opt.id, name: `算法选项 · ${opt.label}`, x: 1200, y: 288 + index * 96, width: 600, height: 80,
      label: opt.label, icon: opt.icon, iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: C.ink, hoverBackground: C.inkSoft, textColor: C.cream, fontSize: 24, fontWeight: 700,
        radius: 40, borderColor: C.amber, borderWidth: 2, paddingX: 24,
      },
    });
    animate(node, 'pop', { trigger: 'click', duration: 320 });
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.branch(when('sorting_scene', 'eq', opt.key), [
        act.setVar('sorting_scene_result', 'correct'),
        act.hide('p26-bad', 'none'),
        act.show('p26-ok', 'pop'),
        act.show('p26-confetti', 'none'),
        act.audio('sorting-asset-success', false),
      ], [
        act.setVar('sorting_scene_result', 'wrong'),
        act.hide('p26-ok', 'none'),
        act.hide('p26-confetti', 'none'),
        act.show('p26-bad', 'pop'),
        act.audio('sorting-asset-alert', false),
      ]),
    ]);
    return node;
  });

  const okGroup = group(
    [
      shape('roundRect', { id: 'p26-ok-bg', name: '选对反馈底板', x: 0, y: 0, width: 600, height: 124, radius: 22, fill: { type: 'solid', color: C.successBg }, stroke: { color: C.successLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p26-ok-icon', name: '选对图标', x: 18, y: 38, width: 48, height: 48, icon: 'check', color: '#047857', strokeWidth: 2.4, background: { type: 'solid', color: '#D1FAE5' }, radius: 14 }),
      t({ id: 'p26-ok-title', x: 80, y: 14, width: 500, height: 36, text: '选对了！这就是该场景的最佳选择', style: { fontSize: 22, fontWeight: 700, color: C.successInk, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p26-ok-body', x: 80, y: 52, width: 502, height: 62,
        text: `{{sorting_scene == "0" ? "冒泡稳定，带标志位时几乎有序可达 O(n)。" : sorting_scene == "1" ? "选择排序每趟最多交换 1 次，最适合写入昂贵的场景。" : "快速排序平均 O(n log n)，5 万条数据优势最大。"}}`,
        style: { fontSize: 17, fontWeight: 500, color: '#1F5B3A', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'p26-ok', name: '选对反馈卡', x: 1200, y: 584, width: 600, height: 124, visible: false },
  );

  const badGroup = group(
    [
      shape('roundRect', { id: 'p26-bad-bg', name: '选错反馈底板', x: 0, y: 0, width: 600, height: 124, radius: 22, fill: { type: 'solid', color: C.warnBg }, stroke: { color: C.warnLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p26-bad-icon', name: '选错提示图标', x: 18, y: 38, width: 48, height: 48, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FFE8B8' }, radius: 14 }),
      t({ id: 'p26-bad-title', x: 80, y: 14, width: 500, height: 36, text: '再想想：这个场景最看重什么？', style: { fontSize: 22, fontWeight: 700, color: C.warnInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p26-bad-body', x: 80, y: 52, width: 502, height: 62, text: '提示：先看数据是否几乎有序、要不要稳定，再看交换成本与数据量。', style: { fontSize: 17, fontWeight: 500, color: '#7A3B0B', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p26-bad', name: '选错反馈卡', x: 1200, y: 584, width: 600, height: 124, visible: false },
  );

  const confetti = effect({
    id: 'p26-confetti', name: '情景决策选对彩带', x: 1200, y: 280, width: 600, height: 440,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 34, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = navPair({ prefix: 'p26', nextLabel: '继续：算法归类配对赛', nextPageId: 'sorting-classify', y: 906, ctaWidth: 420 });
  const hint = t({
    id: 'p26-hint', x: 724, y: 920, width: 720, height: 32,
    text: '先点左侧场景，读中间需求，再在右侧选出最合适的算法。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p26-footer', 26, '情景决策：为业务选排序');

  add(p, deco, kicker, num, title, sub, ...sceneButtons, currentPill, guide, analysisCard, ...optionButtons, okGroup, badGroup, confetti, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('sorting_scene', '0'),
    act.setVar('sorting_scene_result', 'pending'),
    act.hide('p26-ok', 'none'),
    act.hide('p26-bad', 'none'),
    act.hide('p26-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 5200 });
  sceneButtons.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 240 + i * 50 }));
  animate(currentPill, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(guide, 'riseIn', { startMode: 'delay', delay: 460, duration: 560 });
  animate(analysisCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  optionButtons.forEach((node, i) => animate(node, 'slideInRight', { startMode: 'delay', delay: 400 + i * 50, duration: 560 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在进入实战。左边有三道业务题，请同学先点第一个“成绩单”按钮：500 条成绩已经基本有序，只差个别记录，还要求同分同学保持原来的先后顺序——关键词是“几乎有序”和“稳定”。再看中间卡片分析的需求和关键约束，然后请你在右边三个按钮中选出最合适的算法。点“冒泡排序”试试——绿色反馈亮起，告诉你冒泡稳定，带标志位时几乎有序可达 O(n)。接着点第二个场景“刷卡记录”：3000 条记录每条都很大，交换一次就要写一次存储，成本很高，不要求稳定——这时该选谁？答案是选择排序，它每趟最多只交换 1 次。第三个场景“5 万条流水”，数据量大、不要求稳定、追求平均最快，答案自然是快速排序。选错也不用怕，卡片会给提示，让你重新想一想。',
    goal: '能在三个真实业务场景中，根据有序程度、稳定性、交换成本与数据量选出合适的排序算法并说明理由。',
    points: [
      '成绩单：几乎有序 + 稳定 → 冒泡排序（带标志位最好 O(n)）。',
      '刷卡记录：交换代价高 → 选择排序（每趟最多交换 1 次）。',
      '5 万条流水：数据量大、不要求稳定 → 快速排序（平均 O(n log n)）。',
      '选型三问：是否几乎有序 / 要不要稳定？交换贵不贵？数据量多大？',
    ],
    question: '“刷卡记录”这个场景，为什么不能用快速排序“顺便”解决？',
    answer: '快速排序划分时会大量交换元素；如果每次交换都等于一次昂贵的存储写入，总成本会很高。选择排序交换最多 n−1 次，在写入昂贵的场景更划算。',
    operation: '点击左侧三个场景按钮切换场景（中间卡片与“关键约束”同步变化）；点击右侧三个算法按钮作答，选对出现绿色反馈与彩带，选错出现提示；按 F 切换全屏；点击「继续：算法归类配对赛」进入第 27 页。',
    transition: '三个场景选完了，下一页用配对赛和分类题，把三种算法的特征再巩固一遍。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 算法归类配对赛

function buildClassifyPage(): Page {
  const p = page('sorting-classify', '算法归类配对赛', PAPER_BG);
  const kicker = pageKicker('p27-kicker', '实战挑战 · 归类配对赛');
  const num = pageNum('p27-num', 27);
  const title = pageTitle('p27-title', '算法归类配对赛：配对 + 分类，两关全通才算赢', 1560);
  const sub = pageSub('p27-sub', '第一关：把四种排序与最典型的特征连起来；第二关：把算法特征卡片拖进正确的算法分类框。');
  const deco = icon({ id: 'p27-deco', name: '装饰拖拽图标', x: 1732, y: 150, width: 64, height: 64, icon: 'drag', color: '#D8D2C4', strokeWidth: 1.8, rotation: -6 });

  const matchGame = matching({
    id: 'p27-match', name: '排序算法与特征连线配对', x: 120, y: 284, width: 790, height: 470,
    prompt: '连线配对：把左侧算法与右侧最典型的特征连起来',
    leftTitle: '算法', rightTitle: '标志性特征',
    pairs: [
      { id: 'p27-m1', left: '冒泡排序', right: '相邻逆序才交换，稳定' },
      { id: 'p27-m2', left: '选择排序', right: '每趟最多交换 1 次' },
      { id: 'p27-m3', left: '快速排序', right: '枢轴划分，平均 O(n log n)' },
      { id: 'p27-m4', left: '归并排序', right: '稳定，但需 O(n) 额外空间' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'sorting_match',
    explanation: '冒泡只在相邻逆序时交换，稳定；选择每趟最多交换 1 次；快排靠枢轴划分，平均 O(n log n)；归并稳定但需要 O(n) 额外空间。',
    correctText: '四对全部配对正确！',
    wrongText: '有配对不正确：想一想每种算法最“标志性”的那一个特点。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.cream, cardBorder: C.rule, activeColor: C.amberTint,
      correctColor: C.teal, wrongColor: C.rose, accent: C.amberDeep, fontSize: 18, radius: 20,
    },
    shadow: cardShadow,
  });

  const sortGame = sortable({
    id: 'p27-sort', name: '排序算法特征拖拽分类', x: 940, y: 284, width: 860, height: 470,
    mode: 'classify', instantCheck: true,
    prompt: '拖拽分类：把下面的算法特征放进对应的算法框',
    items: [
      { id: 'p27-s1', text: '比较相邻元素，逆序就交换' },
      { id: 'p27-s2', text: '每轮记住最小值下标，结束才交换' },
      { id: 'p27-s3', text: '选末尾元素作枢轴，扫描并划分' },
      { id: 'p27-s4', text: '带标志位，排好的一趟可提前结束' },
      { id: 'p27-s5', text: '每轮结束，已排序区固定在前面' },
      { id: 'p27-s6', text: '递归划分左右子区间，平均 O(n log n)' },
    ],
    categories: [
      { id: 'p27-cat-bubble', label: '冒泡排序', accepts: ['p27-s1', 'p27-s4'], color: C.teal },
      { id: 'p27-cat-select', label: '选择排序', accepts: ['p27-s2', 'p27-s5'], color: C.amberDeep },
      { id: 'p27-cat-quick', label: '快速排序', accepts: ['p27-s3', 'p27-s6'], color: C.violet },
    ],
    shuffle: true, variableName: 'sorting_sort_classify',
    explanation: '冒泡排序两层循环比较相邻元素，带标志位可提前结束；选择排序每轮只记最小值下标、结束后交换一次，已排序区固定在数组最前面；快速排序选枢轴划分后递归处理左右子区间，平均 O(n log n)。',
    correctText: '分类正确！冒泡比相邻、选择选最小、快速靠划分。',
    wrongText: '有卡片放错了：冒泡和选择都是两层循环，区别在于比较相邻还是选最小值。',
    style: {
      promptColor: C.ink, itemBg: C.cream, itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: C.amberTint, activeBorder: C.amber, correctColor: C.teal, wrongColor: C.rose,
      accent: C.amberDeep, fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const checkBtn = amberBtn({ id: 'p27-check', name: '完成挑战按钮', label: '完成挑战', x: 120, y: 768, width: 290, height: 56, icon: 'check', iconPosition: 'left', fontSize: 22 });
  const resetBtn = ghostBtn({ id: 'p27-reset', name: '重做本页按钮', label: '重做本页', x: 426, y: 768, width: 210, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 20 });

  const statusText = t({
    id: 'p27-status', x: 660, y: 772, width: 760, height: 44,
    text: `配对：{{sorting_match == "1" ? "全部正确" : sorting_match == "0" ? "还有不对" : "未完成"}}　｜　分类：{{sorting_sort_classify == "1" ? "全部分对" : sorting_sort_classify == "0" ? "还有放错" : "未完成"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.ink, valign: 'middle' },
  });

  const winBanner = banner({
    id: 'p27-win', name: '两关全通通关横幅', x: 460, y: 380, width: 1000, height: 160,
    iconName: 'trophy', accent: '#047857', bg: C.successBg, stroke: C.successLine,
    title: '两关全通！归类配对赛完成',
    body: '配对：冒泡稳定、选择换最少、快速靠划分、归并要额外空间；分类：相邻比较归冒泡、选最小归选择、枢轴划分归快速。',
    titleColor: C.successInk, bodyColor: '#1F5B3A',
  });
  const halfBanner = banner({
    id: 'p27-half', name: '已完成一半横幅', x: 500, y: 400, width: 920, height: 140,
    iconName: 'target', accent: C.amberDeep, bg: C.warnBg, stroke: C.warnLine,
    title: '已完成一半！',
    body: '其中一关已经通过，把另一关也做对，再点「完成挑战」领取彩带。',
    titleColor: C.warnInk, bodyColor: '#7A3B0B',
  });
  const retryBanner = banner({
    id: 'p27-retry', name: '尚未通关横幅', x: 500, y: 400, width: 920, height: 140,
    iconName: 'lightbulb', accent: C.amberDeep, bg: C.note, stroke: C.noteLine,
    title: '还没有通关',
    body: '先完成左侧连线配对，再把右侧算法特征卡片放进正确的算法分类框，然后点「完成挑战」。',
    titleColor: C.amberInk, bodyColor: '#5B4212',
  });
  const confetti = effect({
    id: 'p27-confetti', name: '配对赛通关彩带', x: 120, y: 284, width: 1680, height: 470,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 44, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  interact(checkBtn, 'click', [
    act.audio('sorting-asset-click', false),
    act.branch(when('sorting_match', 'eq', '1'), [
      act.branch(when('sorting_sort_classify', 'eq', '1'), [
        act.hide('p27-half', 'none'),
        act.hide('p27-retry', 'none'),
        act.show('p27-win', 'pop'),
        act.show('p27-confetti', 'none'),
        act.audio('sorting-asset-success', false),
      ], [
        act.hide('p27-win', 'none'),
        act.hide('p27-retry', 'none'),
        act.show('p27-half', 'pop'),
        act.audio('sorting-asset-alert', false),
      ]),
    ], [
      act.branch(when('sorting_sort_classify', 'eq', '1'), [
        act.hide('p27-win', 'none'),
        act.hide('p27-retry', 'none'),
        act.show('p27-half', 'pop'),
        act.audio('sorting-asset-alert', false),
      ], [
        act.hide('p27-win', 'none'),
        act.hide('p27-half', 'none'),
        act.show('p27-retry', 'pop'),
        act.audio('sorting-asset-alert', false),
      ]),
    ]),
  ]);
  interact(resetBtn, 'click', [act.audio('sorting-asset-click', false), act.resetPage()]);

  const { prev, cta } = navPair({ prefix: 'p27', nextLabel: '继续：限时找错挑战', nextPageId: 'sorting-debug-challenge', y: 906, ctaWidth: 420 });
  const hint = t({
    id: 'p27-hint', x: 120, y: 842, width: 1000, height: 32,
    text: '先在左侧完成连线配对，再把右侧算法特征分类好，然后点「完成挑战」；按 R 可重做本页。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p27-footer', 27, '算法归类配对赛');

  add(p, deco, kicker, num, title, sub, matchGame, sortGame, checkBtn, resetBtn, statusText, hint, winBanner, halfBanner, retryBanner, confetti, prev, cta, footer);

  interact(p, 'pageEnter', [
    act.hide('p27-win', 'none'),
    act.hide('p27-half', 'none'),
    act.hide('p27-retry', 'none'),
    act.hide('p27-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 5200 });
  animate(matchGame, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 600 });
  animate(sortGame, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页是两关挑战。第一关在左边：连线配对，把四种排序和最典型的特征连起来。点击左侧一个算法，再点击右侧对应的特征即可连线。冒泡排序的特点是什么？只在相邻逆序时才交换，所以稳定；选择排序——每趟最多交换 1 次；快速排序——靠枢轴划分，平均 O(n log n)；归并排序不在本课三种里，但常拿来对比——它稳定，但需要 O(n) 额外空间。配对完成后点“检查配对”。第二关在右边：把算法特征卡片放进对应的算法分类框——比较相邻元素、带标志位提前结束属于冒泡排序；每轮记最小值下标、结束后交换一次、已排序区固定在前面属于选择排序；选枢轴划分、递归处理左右子区间属于快速排序。每放对一张卡片会立即反馈，全部分对后点下方“完成挑战”，绿横幅和彩带就会出现；只过一关会提示“已完成一半”。',
    goal: '通过连线配对与拖拽分类两关，巩固三种排序算法的标志性特征，培养比较与归类能力。',
    points: [
      '冒泡：相邻逆序才交换，稳定，带标志位可在已有序时提前结束。',
      '选择：每轮记录最小值下标、只交换一次，已排序区固定在数组最前面。',
      '快排：选枢轴划分后递归处理左右子区间，平均 O(n log n)；归并：稳定但需 O(n) 额外空间。',
      '两关都通过后点「完成挑战」；任一关未通过会给出对应提示。',
    ],
    question: '为什么归并排序虽然不是本课主角，却常被拿来和快速排序比较？',
    answer: '两者都采用分治思想、平均 O(n log n)；但归并稳定且最坏也是 O(n log n)，代价是需要 O(n) 额外空间；快排原地性更好（O(log n) 栈）但不稳定、最坏 O(n²)。',
    operation: '左侧连线配对：依次点击左侧算法与右侧特征，点节点内置「检查配对」；右侧拖拽分类：把算法特征卡片拖进对应算法框（也可先点卡片再点分类框）；两关通过后点「完成挑战」；点「重做本页」或按 R 重置；按 F 切换全屏。',
    transition: '两关都过了，下一页来当一回“代码医生”——60 秒内找出冒泡排序代码里的 bug。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 限时找错挑战

function buildDebugChallengePage(): Page {
  const p = page('sorting-debug-challenge', '限时找错挑战', PAPER_BG);
  const kicker = pageKicker('p28-kicker', '限时找错 · BUG HUNT · 60 秒');
  const num = pageNum('p28-num', 28);
  const title = pageTitle('p28-title', '限时找错挑战：60 秒找出冒泡排序的 bug', 1560);
  const sub = pageSub('p28-sub', '下面这段 bubble_sort 想把数组升序排列，却排成了降序。先读代码，再在右栏选出“哪一行 + 怎么改”。');
  const deco = icon({ id: 'p28-deco', name: '装饰警告图标', x: 1732, y: 150, width: 64, height: 64, icon: 'warning', color: '#D8D2C4', strokeWidth: 1.8, rotation: 6 });

  const buggyCode = codeBlock({
    id: 'p28-code', name: '带缺陷的冒泡排序代码块', x: 120, y: 284, width: 820, height: 420,
    language: 'python', filename: 'bubble_bug.py', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [],
    code: [
      'def bubble_sort(arr):',
      '    n = len(arr)',
      '    for i in range(n - 1):',
      '        for j in range(n - 1 - i):',
      '            if arr[j] < arr[j + 1]:',
      '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
      '    return arr',
    ].join('\n'),
    style: {
      background: C.codeBg, headerBg: C.codeHead, headerColor: C.amberLight, textColor: '#E5E7EB',
      lineNumberColor: '#6B7280', accent: C.amber, fontSize: 20, lineHeight: 1.6, radius: 20, padding: 22,
    },
    shadow: cardShadow,
  });

  const hsHint = hotspot({
    id: 'p28-hs-tip', name: '热点 · 找错提示', x: 868, y: 288, width: 40, height: 40,
    label: '需要提示？', labelColor: C.amberInk, labelPosition: 'left', color: C.amber, pulse: true, tipWidth: 340,
    tip: '提示：这段代码会把数组排成降序——说明“小的被推到了后面”。逐行看 if 里的比较符号，问自己：究竟应该“前大后小才交换”，还是“前小后大才交换”？',
  });

  const huntTimer = timer({
    id: 'p28-timer', name: '找错挑战 60 秒倒计时', x: 120, y: 724, width: 360, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！看解析',
    style: { color: C.ink, bg: C.cream, borderColor: C.rule, accent: C.amber, fontSize: 36, radius: 22 },
    shadow: cardShadow,
  });

  const tipCard = group(
    [
      shape('roundRect', { id: 'p28-tip-bg', name: '找错三步底板', x: 0, y: 0, width: 440, height: 150, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: softShadow }),
      icon({ id: 'p28-tip-icon', name: '找错三步图标', x: 16, y: 12, width: 38, height: 38, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberTint }, radius: 11 }),
      t({ id: 'p28-tip-title', x: 62, y: 12, width: 356, height: 36, text: '找错三步', style: { fontSize: 20, fontWeight: 700, color: C.amberInk, valign: 'middle', lineHeight: 1.3 } }),
      t({
        id: 'p28-tip-body', x: 18, y: 52, width: 404, height: 90,
        text: '① 读题干：目标升序还是降序？\n② 查比较符号、交换语句与循环边界\n③ 拿不准就点代码右上角「需要提示？」热点',
        style: { fontSize: 16.5, fontWeight: 500, color: '#5B4212', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'p28-tip', name: '找错三步卡', x: 500, y: 724, width: 440, height: 150 },
  );

  const debugQuiz = quiz({
    id: 'p28-quiz', name: '冒泡排序找错选择题', x: 980, y: 284, width: 820, height: 580,
    prefix: '限时找错 · 60 秒',
    question: '这段 bubble_sort 想把数组升序排列，却排成了降序。哪一行出了问题、应该怎么改？',
    options: [
      { id: 'p28-opt-a', text: '第 4 行：内层循环范围多减了 1', correct: false },
      { id: 'p28-opt-b', text: '第 5 行：比较方向反了，应为 arr[j] > arr[j + 1]', correct: true },
      { id: 'p28-opt-c', text: '第 6 行：交换语句写反了', correct: false },
      { id: 'p28-opt-d', text: '第 2 行：n 应改成 n − 1', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'sorting_debug_quiz',
    explanation: '第 5 行写成了 arr[j] < arr[j + 1]：前小后大就交换，把小数一路推向末尾，结果变成降序。改为 if arr[j] > arr[j + 1]: 后，前大后小才交换，大数才能沉底。',
    correctText: '找得准！把 < 改成 >，大数才能沉底。', wrongText: '再逐行读一读：排成降序说明“小的被推到了后面”。',
    style: {
      questionColor: C.ink, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F5F1E8', optionHoverBg: '#EDE7DA', accent: C.rose,
      correctColor: '#059669', wrongColor: C.rose, fontSize: 20, questionSize: 27, radius: 22,
    },
    shadow: cardShadow,
  });

  const statusText = t({
    id: 'p28-status', x: 980, y: 870, width: 820, height: 38,
    text: `找错结果：{{sorting_debug_quiz == "correct" ? "找到了！第 5 行应为 arr[j] > arr[j + 1]" : sorting_debug_quiz == "wrong" ? "还不对，再读读比较与交换" : "待作答：先读代码，再选错因"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle' },
  });

  const { prev, cta } = navPair({ prefix: 'p28', nextLabel: '继续：收官投票', nextPageId: 'sorting-ch06', y: 906, ctaWidth: 400 });
  const hint = t({
    id: 'p28-hint', x: 704, y: 920, width: 640, height: 32,
    text: '读代码 → 选错因；按 R 重置本页作答，按 F 切换全屏。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('p28-footer', 28, '限时找错挑战');

  add(p, deco, kicker, num, title, sub, buggyCode, hsHint, huntTimer, tipCard, debugQuiz, statusText, prev, cta, hint, footer);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  animate(deco, 'sway', { startMode: 'delay', delay: 320, duration: 5200 });
  animate(buggyCode, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 620 });
  animate(hsHint, 'pop', { startMode: 'delay', delay: 500 });
  animate(huntTimer, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 560 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(debugQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到限时找错挑战，时间 60 秒。左边这段 bubble_sort 是想把数组升序排列的，但运行结果却是降序。请同学们先花几秒钟读题干，记住目标：升序——大的数要往右沉。然后逐行读代码：第 2 到第 4 行的循环结构没问题，n 也没错；关键在第 5 行的 if：arr[j] < arr[j + 1] 时交换，也就是“前小后大就换”，结果把小数一路推到了末尾，所以整个数组变成了降序。正确的写法是 arr[j] > arr[j + 1]，前大后小才交换。想不出来可以点代码右上角的“需要提示？”热点，或者用左下角的 60 秒计时器给自己限时。选完后看右侧解析；答错可以再选，按 R 重置本页。',
    goal: '在限时情境下快速定位冒泡排序代码中的比较方向错误，并能说明错误原因与修改方法。',
    points: [
      '降序结果说明“小的数被推到了后面”，问题出在比较方向。',
      '第 5 行 if arr[j] < arr[j + 1]: 应改为 if arr[j] > arr[j + 1]:。',
      '改正后：前大后小才交换，大数沉底，升序实现。',
      '找错方法：先明确目标顺序，再查比较符号、交换语句与循环边界。',
    ],
    question: '如果把第 5 行改成 arr[j] >= arr[j + 1]，排序结果还对吗？稳定性会变化吗？',
    answer: '升序结果仍然正确；但相等元素也会被交换，冒泡排序会因此失去稳定性。所以通常写成严格大于 >。',
    operation: '阅读左侧代码，可用左下角计时器开始 60 秒倒计时；点击代码右上角「需要提示？」热点看提示；在右侧选择题选择错因并查看解析；按 R 重置本页作答，按 F 切换全屏；点「继续：收官投票」进入第 29 页。',
    transition: '找错挑战完成！下一站是最后一章——收官投票，把你心中的最佳排序投出来。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 章六 · 收官投票（自定义深色章节页）

function buildCh06VotePage(): Page {
  const p = page('sorting-ch06', '章六 · 收官投票', NIGHT_BG);
  const halo = shape('ellipse', {
    id: 'p29-halo', name: '投票页光晕', x: 1180, y: 30, width: 660, height: 660,
    fill: { type: 'solid', color: C.amber, opacity: 0.08 },
  });
  const kicker = t({
    id: 'p29-kicker', x: 120, y: 92, width: 900, height: 40, text: 'CHAPTER 06 · CLASS VOTE',
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum('p29-num', 29, C.onDarkMuted);
  const bigIndex = t({
    id: 'p29-index', name: '章节大序号', x: 1408, y: 58, width: 196, height: 92, text: '06', opacity: 0.28,
    style: { fontFamily: SERIF_FONT, fontSize: 84, fontWeight: 900, color: C.amber, align: 'right', valign: 'middle', lineHeight: 1.05 },
  });
  const title = t({
    id: 'p29-title', name: '投票页标题', x: 120, y: 130, width: 1280, height: 90, text: '收官投票：你最想用哪种排序？',
    style: { fontFamily: SERIF_FONT, fontSize: 62, fontWeight: 900, color: C.onDark, letterSpacing: 3, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p29-sub', name: '投票页导语', x: 120, y: 224, width: 1560, height: 40,
    text: '学完三种排序，把票投给你最愿意在项目里用的那一个；点按钮投票，票数与领先提示实时更新。',
    style: { fontSize: 23, color: C.onDarkSoft, valign: 'middle' },
  });

  // 三张票选卡
  const cardSpecs = [
    {
      key: 'a', x: 120, stripe: C.amber, cardStroke: C.amber, iconName: 'refresh', iconColor: C.amberLight, iconBg: '#3A2A10',
      title: '冒泡排序', tag: '稳定 · 每趟把最大值沉底',
      desc: '几乎有序时加一个标志位就能提前结束，最好情况 O(n)；稳定排序，适合数据基本有序的小规模场景。',
      countVar: 'sorting_vote_a', countBg: C.amberTint,
    },
    {
      key: 'b', x: 700, stripe: C.tealLight, cardStroke: C.tealLight, iconName: 'target', iconColor: C.tealLight, iconBg: '#0C3B37',
      title: '选择排序', tag: '每趟最多交换 1 次',
      desc: '比较次数固定为 n(n−1)/2，但交换很少；适合“写一次很贵”的存储场景，不稳定。',
      countVar: 'sorting_vote_b', countBg: C.tealTint,
    },
    {
      key: 'c', x: 1280, stripe: C.violetLight, cardStroke: C.violetLight, iconName: 'zap', iconColor: C.violetLight, iconBg: '#2A1D52',
      title: '快速排序', tag: '平均 O(n log n)，工程最常用',
      desc: '数据量大时优势明显，随机枢轴可避免最坏情况；不稳定，递归栈需要 O(log n) 空间。',
      countVar: 'sorting_vote_c', countBg: C.violetTint,
    },
  ];
  const voteCards = cardSpecs.map((spec) => group(
    [
      shape('roundRect', { id: `p29-card-${spec.key}-bg`, name: `${spec.title}票选卡底板`, x: 0, y: 0, width: 520, height: 400, radius: 28, fill: { type: 'solid', color: C.inkPanel }, stroke: { color: spec.cardStroke, width: 2 }, shadow: cardShadow }),
      shape('roundRect', { id: `p29-card-${spec.key}-stripe`, name: `${spec.title}色条`, x: 28, y: 24, width: 56, height: 8, radius: 4, fill: { type: 'solid', color: spec.stripe } }),
      icon({ id: `p29-card-${spec.key}-icon`, name: `${spec.title}图标`, x: 28, y: 48, width: 60, height: 60, icon: spec.iconName, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.iconBg }, radius: 16 }),
      t({ id: `p29-card-${spec.key}-title`, x: 104, y: 46, width: 390, height: 44, text: spec.title, style: { fontSize: 32, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.25 } }),
      t({ id: `p29-card-${spec.key}-tag`, x: 104, y: 92, width: 396, height: 28, text: spec.tag, style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle' } }),
      t({ id: `p29-card-${spec.key}-desc`, x: 28, y: 146, width: 464, height: 116, text: spec.desc, style: { fontSize: 20, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
      t({
        id: `p29-count-${spec.key}`, name: `${spec.title}票数`, x: 28, y: 282, width: 250, height: 88,
        text: `{{${spec.countVar}}} 票`, background: { type: 'solid', color: spec.countBg }, radius: 22, padding: 8,
        style: { fontSize: 42, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.1 },
      }),
      t({ id: `p29-card-${spec.key}-hint`, x: 296, y: 304, width: 200, height: 44, text: '点下方按钮投票', style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle' } }),
    ],
    { id: `p29-card-${spec.key}`, name: `${spec.title}票选卡`, x: spec.x, y: 290, width: 520, height: 400 },
  ));

  // 三个投票按钮
  const voteSpecs = [
    { key: 'a', x: 180, label: '投冒泡一票', bg: C.amber, hover: '#FBBF24', textColor: C.ink, border: C.amberLight, varName: 'sorting_vote_a' },
    { key: 'b', x: 760, label: '投选择一票', bg: C.teal, hover: '#0F766E', textColor: '#FFFFFF', border: C.tealLight, varName: 'sorting_vote_b' },
    { key: 'c', x: 1340, label: '投快速一票', bg: C.violet, hover: '#5B21B6', textColor: '#FFFFFF', border: C.violetLight, varName: 'sorting_vote_c' },
  ];
  const voteButtons = voteSpecs.map((spec) => {
    const node = btn({
      id: `p29-vote-${spec.key}`, name: `投票按钮 · ${spec.label}`, x: spec.x, y: 706, width: 400, height: 58,
      label: spec.label, icon: 'thumbsUp', iconPosition: 'left', hoverEffect: 'lift',
      style: {
        background: spec.bg, hoverBackground: spec.hover, textColor: spec.textColor, fontSize: 24, fontWeight: 700,
        radius: 29, borderColor: spec.border, borderWidth: 2, paddingX: 22,
      },
    });
    animate(node, 'pop', { trigger: 'click', duration: 320 });
    interact(node, 'click', [
      act.audio('sorting-asset-click', false),
      act.addVar(spec.varName, '1'),
      act.addVar('sorting_vote_total', '1'),
      act.show('p29-spark', 'none'),
      act.branch(when('sorting_vote_total', 'gte', '10'), [
        act.show('p29-win', 'pop'),
        act.show('p29-confetti', 'none'),
        act.audio('sorting-asset-success', false),
      ], []),
    ]);
    return node;
  });

  const lead = t({
    id: 'p29-lead', x: 120, y: 776, width: 940, height: 46,
    text: `{{sorting_vote_total == "0" ? "还没有人投票：点上方按钮投出第一票！" : sorting_vote_a > sorting_vote_b && sorting_vote_a > sorting_vote_c ? "冒泡排序暂时领先 —— 稳定，几乎有序时可达 O(n)。" : sorting_vote_b > sorting_vote_a && sorting_vote_b > sorting_vote_c ? "选择排序暂时领先 —— 交换少，适合写入昂贵的场景。" : sorting_vote_c > sorting_vote_a && sorting_vote_b < sorting_vote_c ? "快速排序暂时领先 —— 平均 O(n log n)，大数据量最快。" : "选情胶着：三种算法票数接近，继续投票！"}}`,
    style: { fontSize: 26, fontWeight: 700, color: C.amberLight, valign: 'middle' },
  });
  const total = t({
    id: 'p29-total', x: 1070, y: 778, width: 440, height: 42,
    text: '已投 {{sorting_vote_total}} 票 · 满 10 票开启彩带',
    style: { fontSize: 21, fontWeight: 500, color: C.onDarkSoft, align: 'right', valign: 'middle' },
  });

  const resetVoteBtn = btn({
    id: 'p29-reset', name: '清空票数按钮', x: 1540, y: 772, width: 250, height: 54,
    label: '清空票数', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 19, fontWeight: 600,
      radius: 27, borderColor: C.onDarkMuted, borderWidth: 2, paddingX: 16,
    },
  });

  const summary = group(
    [
      shape('roundRect', { id: 'p29-summary-bg', name: '投票总结底板', x: 0, y: 0, width: 1670, height: 56, radius: 28, fill: { type: 'solid', color: C.inkPanel }, stroke: { color: C.amber, width: 1.5 } }),
      t({
        id: 'p29-summary-text', x: 24, y: 0, width: 1622, height: 56,
        text: '投票总结：没有“最好”的排序，只有“最合适”的场景 —— 稳定看冒泡，省交换看选择，大数据看快速。',
        style: { fontSize: 21, fontWeight: 600, color: C.amberLight, align: 'center', valign: 'middle' },
      }),
    ],
    { id: 'p29-summary', name: '投票总结条', x: 120, y: 838, width: 1670, height: 56 },
  );

  const winBanner = banner({
    id: 'p29-win', name: '投票满 10 票横幅', x: 520, y: 404, width: 880, height: 150,
    iconName: 'trophy', accent: '#34D399', bg: '#0F3D2E', stroke: '#34D399',
    title: '投票人数达到 10 人！',
    body: '三种算法都有拥趸。记住选型口诀：稳定看冒泡、省交换看选择、大数据看快速。',
    titleColor: '#D1FAE5', bodyColor: '#A7F3D0',
  });
  const spark = effect({
    id: 'p29-spark', name: '投票星光特效', x: 120, y: 280, width: 1680, height: 420,
    kind: 'sparkles', colors: [C.amberLight, C.tealLight, C.violetLight, C.cream], count: 26, speed: 1.2, size: 1,
    loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'p29-confetti', name: '投票满 10 票彩带', x: 120, y: 280, width: 1680, height: 480,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 46, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const prev = btn({
    id: 'p29-prev', name: '上一页按钮', x: 120, y: 904, width: 160, height: 56,
    label: '上一页', icon: 'arrowLeft', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 20, fontWeight: 600,
      radius: 28, borderColor: C.onDarkMuted, borderWidth: 2, paddingX: 16,
    },
  });
  interact(prev, 'click', [act.prev()]);

  const cta = amberBtn({
    id: 'p29-cta', name: '去课堂小结按钮', label: '去课堂小结', x: 300, y: 904, width: 380, height: 56,
    icon: 'arrowRight', iconPosition: 'right', fontSize: 23,
  });
  interact(cta, 'click', [act.goto('sorting-summary')]);

  const hint = t({
    id: 'p29-hint', x: 710, y: 916, width: 900, height: 32,
    text: '点按钮投票；满 10 票触发彩带；点「清空票数」或按 R 可重新投票。',
    style: { fontSize: 18, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = t({
    id: 'p29-footer', x: 120, y: 1002, width: 1680, height: 28,
    text: '排序算法：冒泡、选择与快速排序 · 29 / 30 · 章六 · 收官投票',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });

  const resetVotes = (): Action[] => [
    act.setVar('sorting_vote_a', '0'),
    act.setVar('sorting_vote_b', '0'),
    act.setVar('sorting_vote_c', '0'),
    act.setVar('sorting_vote_total', '0'),
    act.hide('p29-win', 'none'),
    act.hide('p29-confetti', 'none'),
    act.hide('p29-spark', 'none'),
  ];
  interact(p, 'pageEnter', [
    act.branch(when('sorting_vote_total', 'gte', '10'), [act.show('p29-win', 'none')], []),
  ]);
  interact(resetVoteBtn, 'click', [act.audio('sorting-asset-click', false), ...resetVotes()]);
  interact(p, 'keyDown', [act.audio('sorting-asset-click', false), ...resetVotes()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, halo, kicker, num, bigIndex, title, sub, ...voteCards, ...voteButtons, lead, total, resetVoteBtn, summary, winBanner, spark, confetti, prev, cta, hint, footer);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 560 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  voteCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 240 + i * 60, duration: 560 }));
  voteButtons.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 460 + i * 40 }));
  animate(total, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(summary, 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(resetVoteBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '第六章也是最后一章，我们来一场收官投票。屏幕上三张卡片分别是冒泡排序、选择排序和快速排序，每张卡片下面都有一个投票按钮。请同学们想一想：如果只能选一个带进你的项目，你最愿意用哪一种？点一下对应的按钮，票数会实时加 1，上面还会显示“谁暂时领先”。当总票数达到 10 票时，会弹出彩带和横幅。投完票我们一起看结论：其实没有“最好”的排序，只有“最合适”的场景——要稳定，选冒泡；交换很贵，选选择；数据量大，选快速。',
    goal: '通过现场投票回顾三种排序的适用场景，体会“没有最好、只有最合适”的选型观。',
    points: [
      '冒泡：稳定，几乎有序时可提前结束，适合小数据与要求稳定的场景。',
      '选择：比较次数固定、每趟最多交换 1 次，适合写入昂贵的场景。',
      '快速：平均 O(n log n)，数据量越大越有优势，需随机枢轴防最坏。',
      '投票结果不是“谁最强”，而是帮助每个人说出自己的选型理由。',
    ],
    question: '如果把 5 万条订单按金额排序，你会投给谁？为什么？',
    answer: '快速排序：数据量大时 O(n log n) 明显快于 O(n²)；订单金额排序不要求稳定，随机枢轴还能避免最坏情况。',
    operation: '点击三张卡片下方的投票按钮计票，票数、总票数与领先提示实时更新；满 10 票触发横幅与彩带；点「清空票数」或按 R 重新投票；按 F 切换全屏；点「去课堂小结」进入第 30 页。',
    transition: '投票结束，下一页用三张总结卡和课后行动，为这节课收尾。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结与行动号召

function buildSummaryPage(): Page {
  const p = page('sorting-summary', '排序收官行动', NIGHT_BG);
  const halo = shape('ellipse', {
    id: 'p30-halo', name: '小结页光晕', x: 1160, y: 40, width: 680, height: 680,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const kicker = t({
    id: 'p30-kicker', x: 120, y: 92, width: 1000, height: 40, text: 'SUMMARY · 课堂小结与课后行动',
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum('p30-num', 30, C.onDarkMuted);
  const title = t({
    id: 'p30-title', name: '小结页标题', x: 120, y: 130, width: 1400, height: 88, text: '课堂小结：三种排序，三种思路',
    style: { fontFamily: SERIF_FONT, fontSize: 62, fontWeight: 900, color: C.onDark, letterSpacing: 3, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p30-sub', name: '小结页导语', x: 120, y: 224, width: 1600, height: 40,
    text: '冒泡求稳、选择求省、快速求快；理解思想、会看复杂度、能按场景选型，才算真正学会。',
    style: { fontSize: 23, color: C.onDarkSoft, valign: 'middle' },
  });

  // 三张总结卡
  const cardSpecs = [
    {
      key: 'bubble', title: '冒泡排序', tag: '相邻比较 · 大数沉底', iconName: 'refresh', accent: C.amber, iconColor: C.amberLight, iconBg: '#3A2A10',
      items: '• 平均 O(n²)，稳定，额外空间 O(1)\n• 带标志位时几乎有序可达 O(n)\n• 擅长：小数据、几乎有序、要求稳定\n• 记忆：相邻换，大沉底',
    },
    {
      key: 'select', title: '选择排序', tag: '每趟选最小 · 最多换 1 次', iconName: 'target', accent: C.teal, iconColor: C.tealLight, iconBg: '#0C3B37',
      items: '• 比较 n(n−1)/2 次，交换 ≤ n−1 次\n• 不稳定，额外空间 O(1)\n• 擅长：交换代价高、数据量中等\n• 记忆：选最小，放前面',
    },
    {
      key: 'quick', title: '快速排序', tag: '选枢轴 · 划分 · 递归', iconName: 'zap', accent: C.violet, iconColor: C.violetLight, iconBg: '#2A1D52',
      items: '• 平均 O(n log n)，最坏 O(n²)\n• 不稳定，递归栈 O(log n)\n• 擅长：大数据量，随机枢轴防最坏\n• 记忆：选枢轴，分左右',
    },
  ];
  const summaryCards = cardSpecs.map((spec, index) => group(
    [
      shape('roundRect', { id: `p30-card-${spec.key}-bg`, name: `${spec.title}总结卡底板`, x: 0, y: 0, width: 520, height: 316, radius: 28, fill: { type: 'solid', color: C.inkPanel }, stroke: { color: spec.accent, width: 2 }, shadow: cardShadow }),
      icon({ id: `p30-card-${spec.key}-icon`, name: `${spec.title}图标`, x: 26, y: 22, width: 54, height: 54, icon: spec.iconName, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.iconBg }, radius: 15 }),
      t({ id: `p30-card-${spec.key}-title`, x: 94, y: 20, width: 390, height: 44, text: spec.title, style: { fontSize: 29, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.25 } }),
      t({ id: `p30-card-${spec.key}-tag`, x: 96, y: 62, width: 390, height: 26, text: spec.tag, style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle' } }),
      shape('roundRect', { id: `p30-card-${spec.key}-rule`, name: `${spec.title}分隔线`, x: 26, y: 102, width: 468, height: 2, radius: 1, fill: { type: 'solid', color: '#334155' } }),
      t({ id: `p30-card-${spec.key}-items`, x: 26, y: 116, width: 468, height: 184, text: spec.items, style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true } }),
    ],
    { id: `p30-card-${spec.key}`, name: `${spec.title}总结卡`, x: 120 + index * 560, y: 286, width: 520, height: 316 },
  ));

  // 课后行动步骤条（点击切换）
  const actionStepper = stepper({
    id: 'p30-stepper', name: '课后行动步骤条', x: 120, y: 630, width: 1150, height: 196,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'sorting_action',
    steps: [
      { id: 'p30-step-0', title: '动手复现', desc: '把三种排序各写一遍并跑通', icon: 'edit' },
      { id: 'p30-step-1', title: '优化快排', desc: '加入随机枢轴或三数取中', icon: 'shield' },
      { id: 'p30-step-2', title: '对比实测', desc: '用 1 万条数据记录耗时与交换', icon: 'chartBar' },
      { id: 'p30-step-3', title: '写选型笔记', desc: '把稳定性、交换、数据量写成卡片', icon: 'book' },
    ],
    style: {
      accent: C.amber, doneColor: C.tealLight, lineColor: '#334155', titleColor: C.onDark, descColor: C.onDarkSoft,
      cardBg: C.inkPanel, borderColor: '#334155', titleSize: 22, descSize: 16, radius: 18,
    },
    shadow: cardShadow,
  });

  const actionText = t({
    id: 'p30-action', x: 120, y: 838, width: 1150, height: 44,
    text: `课后第 {{sorting_action == "0" ? "1" : sorting_action == "1" ? "2" : sorting_action == "2" ? "3" : "4"}} 步：{{sorting_action == "0" ? "动手复现：把冒泡、选择、快排各写一遍，跑通 [5, 2, 8, 1, 4]。" : sorting_action == "1" ? "优化快排：加入随机枢轴或三数取中，再测已有序数组的耗时。" : sorting_action == "2" ? "对比实测：用 1 万条随机数据记录三种算法的耗时与交换次数。" : "整理选型：把你给成绩单、刷卡记录、5 万条流水的选择写成一张选型卡。"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.amberLight, valign: 'middle' },
  });

  const restartBtn = amberBtn({ id: 'p30-restart', name: '重新学习本课按钮', label: '重新学习本课', x: 120, y: 894, width: 300, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 22 });
  interact(restartBtn, 'click', [act.audio('sorting-asset-click', false), act.restart()]);
  const backBtn = btn({
    id: 'p30-back', name: '回到封面按钮', x: 440, y: 894, width: 220, height: 56,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 28, borderColor: C.onDarkMuted, borderWidth: 2, paddingX: 16 },
  });
  interact(backBtn, 'click', [act.audio('sorting-asset-click', false), act.goto('sorting-cover')]);
  const prevBtn = btn({
    id: 'p30-prev', name: '上一页按钮', x: 680, y: 894, width: 180, height: 56,
    label: '上一页', icon: 'arrowLeft', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.inkPanel, hoverBackground: '#334155', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 28, borderColor: C.onDarkMuted, borderWidth: 2, paddingX: 16 },
  });
  interact(prevBtn, 'click', [act.prev()]);

  const tailCard = group(
    [
      shape('roundRect', { id: 'p30-tail-bg', name: '结业与进度卡底板', x: 0, y: 0, width: 490, height: 310, radius: 26, fill: { type: 'solid', color: C.inkPanel }, stroke: { color: C.amber, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p30-tail-icon', name: '结业图标', x: 24, y: 20, width: 50, height: 50, icon: 'graduationCap', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#1B2A3F' }, radius: 14 }),
      t({ id: 'p30-tail-title', x: 88, y: 22, width: 380, height: 44, text: '把排序带出课堂', style: { fontSize: 26, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.25 } }),
      t({ id: 'p30-tail-body', x: 24, y: 84, width: 442, height: 100, text: '打开任一排序可视化工具，用 1 万条数据对比三种算法的耗时——亲眼看到差距，比背结论更有用。', style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true } }),
      progress({
        id: 'p30-progress', name: '课程完成进度条', x: 24, y: 200, width: 442, height: 22, value: 100,
        orientation: 'horizontal', trackColor: '#334155', fillColor: C.amber, fillColor2: C.tealLight, radius: 11, showLabel: false,
      }),
      t({
        id: 'p30-progress-cap', x: 24, y: 236, width: 442, height: 56,
        text: '课程进度 100% · 共 30 页 · 约 60 分钟\n完成全部 6 章，去结算页领取徽章与成绩单吧！',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'p30-tail', name: '结业与进度卡', x: 1310, y: 630, width: 490, height: 310 },
  );

  const hint = t({
    id: 'p30-hint', x: 880, y: 906, width: 420, height: 32,
    text: '点步骤条看课后行动；可重新学习或回封面。',
    style: { fontSize: 17, color: C.onDarkMuted, valign: 'middle' },
  });

  const confetti = effect({
    id: 'p30-confetti', name: '结课彩带', x: 120, y: 260, width: 1680, height: 480,
    kind: 'confetti', colors: [C.amber, C.tealLight, C.violetLight, C.cream, '#FBBF24'], count: 54, speed: 1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });
  const sparkles = effect({
    id: 'p30-sparkles', name: '结课星光', x: 120, y: 260, width: 1680, height: 480,
    kind: 'sparkles', colors: [C.amberLight, C.tealLight, C.violetLight], count: 26, speed: 1.1, size: 1,
    loop: false, autoPlay: false, visible: false,
  });

  const footer = t({
    id: 'p30-footer', x: 120, y: 1002, width: 1680, height: 28,
    text: '排序算法：冒泡、选择与快速排序 · 30 / 30 · 课堂小结与行动号召',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });

  interact(p, 'pageEnter', [
    act.setVar('sorting_action', '0'),
    act.show('p30-confetti', 'none'),
    act.show('p30-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, halo, kicker, num, title, sub, ...summaryCards, actionStepper, actionText, restartBtn, backBtn, prevBtn, tailCard, hint, footer, confetti, sparkles);

  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5600 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 60 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170 });
  summaryCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 240 + i * 60, duration: 580 }));
  animate(tailCard, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(actionStepper, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(actionText, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 600 });
  animate(backBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一页，我们用三张卡片为这节课收尾。第一张冒泡排序：平均 O(n²)，稳定，额外空间 O(1)，加了标志位后几乎有序时可以到 O(n)——记住“相邻换，大沉底”。第二张选择排序：比较次数固定 n(n−1)/2，但每趟最多交换 1 次，不稳定，适合交换代价高的场景——记住“选最小，放前面”。第三张快速排序：平均 O(n log n)，最坏 O(n²)，不稳定，用随机枢轴防止最坏——记住“选枢轴，分左右”。下方是课后行动四步，请同学点击步骤条，跟着读一遍：第一步动手复现三种排序；第二步给快排加随机枢轴或三数取中；第三步用 1 万条数据对比实测；第四步把今天三道业务题的选择写成一张选型卡。课程进度已经 100%：共 30 页 · 约 60 分钟，完成全部 6 章，可以去结算页领取徽章与成绩单，也可以点“重新学习本课”再来一遍。',
    goal: '回顾三种排序的核心结论与选型口诀，明确课后四步行动，完成课程闭环。',
    points: [
      '冒泡：平均 O(n²)、稳定、O(1)、带标志位最好 O(n)——“相邻换，大沉底”。',
      '选择：比较 n(n−1)/2、每趟最多换 1 次、不稳定、O(1)——“选最小，放前面”。',
      '快速：平均 O(n log n)、最坏 O(n²)、不稳定、栈 O(log n)——“选枢轴，分左右”。',
      '课后四步：动手复现 → 优化快排 → 对比实测 → 写选型笔记。',
    ],
    question: '用一句话向没上过这节课的同学推荐今天的一种排序，并说明适用场景。',
    answer: '示例：数据又多又乱、不要求稳定时用快速排序，平均 O(n log n)；如果数据几乎有序且要求稳定，用带标志位的冒泡排序，最好只要 O(n)。',
    operation: '点击课后行动步骤条切换四步行动，下方文字同步说明；点击「重新学习本课」开始新一轮（按 R 同效），点「回到封面」或「上一页」浏览；按 F 切换全屏；结算页可查看徽章与成绩单。',
    transition: '课程到这里就结束了。祝大家把“会背”变成“会用”，下次项目里见！',
  });
  return p;
}

// ---------------------------------------------------------------- 模板装配

/** 创建「排序算法：冒泡、选择与快速排序」内置模板（30 页 · 约 60 分钟） */
export function createSortingAlgorithmsTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildCh01Page(),
    buildGoalsPage(),
    buildWhyPage(),
    buildConceptsPage(),
    buildCh02Page(),
    buildBubbleIdeaPage(),
    buildBubblePassPage(),
    buildBubbleCodePage(),
    buildBubbleOptimizePage(),
    buildWhackPage(),
    buildBubbleQuizPage(),
    buildCh03Page(),
    buildSelectIdeaPage(),
    buildSelectComparePage(),
    buildSelectCodePage(),
    buildMinGamePage(),
    buildCh04Page(),
    buildQuickIdeaPage(),
    buildPartitionDemoPage(),
    buildQuickCodePage(),
    buildQuickComplexityPage(),
    buildFlipGamePage(),
    buildCh05Page(),
    buildCompareAllPage(),
    buildScenarioPage(),
    buildClassifyPage(),
    buildDebugChallengePage(),
    buildCh06VotePage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '排序算法：冒泡、选择与快速排序',
    description: '算法实验室主题互动公开课（共 30 页 · 约 60 分钟）：从生活场景走进排序，用五态柱状演示、代码解读与复杂度分析讲清冒泡、选择、快速三种排序，配打地鼠计数、找最小连点、记忆翻牌、拖拽排序、连线配对、情景决策、限时找错与实时投票 8 类互动玩法。',
    templateId: 'sorting-algorithms',
    pages,
    variables: vars(
      ['sorting_sound', 'off'],
      ['sorting_chapter', '0'],
      ['sorting_pass', '0'],
      ['sorting_bubble_step', '0'],
      ['sorting_n', '6'],
      ['sorting_bubble_code', ''],
      ['sorting_bubble_quiz', ''],
      ['sorting_whack_hits', '0'],
      ['sorting_select_pass', '0'],
      ['sorting_select_blank', ''],
      ['sorting_min_step', '0'],
      ['sorting_part_step', '0'],
      ['sorting_quick_step', '0'],
      ['sorting_quick_quiz', ''],
      ['sorting_quick_n', '100'],
      ['sorting_flip_done', '0'],
      ['sorting_sort_p25', ''],
      ['sorting_scene', '0'],
      ['sorting_scene_result', 'pending'],
      ['sorting_match', ''],
      ['sorting_sort_classify', ''],
      ['sorting_debug_quiz', ''],
      ['sorting_vote_a', '0'],
      ['sorting_vote_b', '0'],
      ['sorting_vote_c', '0'],
      ['sorting_vote_total', '0'],
      ['sorting_action', '0'],
    ),
    assets: [
      svgAsset({ id: 'sorting-asset-hero', name: '封面主视觉 · 排序柱与枢轴', svg: SORT_HERO_SVG, width: 760, height: 600 }),
      svgAsset({ id: 'sorting-asset-flow', name: '快速排序划分示意图', svg: SORT_PARTITION_SVG, width: 900, height: 480 }),
      chimeAsset({ id: 'sorting-asset-chime', name: '提示音 · 清脆铃声', variant: 'chime' }),
      chimeAsset({ id: 'sorting-asset-success', name: '欢呼音 · 通关成功', variant: 'success' }),
      chimeAsset({ id: 'sorting-asset-click', name: '点击音 · 轻点', variant: 'click' }),
      chimeAsset({ id: 'sorting-asset-alert', name: '提醒音 · 答错提示', variant: 'alert' }),
    ],
  });

  return applyTemplateGameFeel(project, {
    theme: 'playful',
    badges: [
      badge('badge-sort-steady', '稳扎稳打', '连续 2 题首次作答正确', 'check', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-sort-fixer', '纠错达人', '答错后 1 次内改正并答对', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('badge-sort-combo', '连击高手', '最高连击达到 3 连', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-sort-nohint', '独立思辨', '完成 4 题且全程不用提示', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('badge-sort-score', '分数达标', '本课得分达到 400 分', 'trophy', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-sort-first', '首答如流', '至少 3 题首答正确率达 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-sort-level', '等级跃升', '学习等级达到 2 级', 'zap', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-sort-all', '圆满收官', '完成全部 30 页学习', 'graduationCap', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-sort-1', '学习目标', 'sorting-goals'),
      pathNode('lp-sort-2', '冒泡演示', 'sorting-bubble-idea'),
      pathNode('lp-sort-3', '打地鼠', 'sorting-whack'),
      pathNode('lp-sort-4', '选择排序', 'sorting-select-idea'),
      pathNode('lp-sort-5', '快速排序', 'sorting-quick-idea'),
      pathNode('lp-sort-6', '对比实战', 'sorting-compare-all'),
      pathNode('lp-sort-7', '课堂小结', 'sorting-summary'),
    ],
    chapters: {
      'sorting-ch01': { index: '01', total: '06', title: '认识排序', subtitle: '从生活场景走进排序算法' },
      'sorting-ch02': { index: '02', total: '06', title: '冒泡排序', subtitle: '相邻比较、两两交换、大数上浮' },
      'sorting-ch03': { index: '03', total: '06', title: '选择排序', subtitle: '每趟选出最小，放到已排区末尾' },
      'sorting-ch04': { index: '04', total: '06', title: '快速排序', subtitle: '选枢轴、做划分、递归左右两段' },
      'sorting-ch05': { index: '05', total: '06', title: '对比与实战', subtitle: '同一道题，三种思路，怎么选？' },
      'sorting-ch06': { index: '06', total: '06', title: '收官与行动', subtitle: '投出你心中的排序算法，为课程收官' },
    },
    transitions: {
      'sorting-goals': 'zoom',
      'sorting-why': 'slideLeft',
      'sorting-concepts': 'slideUp',
      'sorting-bubble-idea': 'wipe',
      'sorting-bubble-pass': 'slideRight',
      'sorting-bubble-code': 'cube',
      'sorting-bubble-optimize': 'slideUp',
      'sorting-whack': 'zoom',
      'sorting-bubble-quiz': 'flip',
      'sorting-select-idea': 'slideLeft',
      'sorting-select-compare': 'circle',
      'sorting-select-code': 'slideRight',
      'sorting-min-game': 'zoom',
      'sorting-quick-idea': 'wipe',
      'sorting-partition-demo': 'slideDown',
      'sorting-quick-code': 'slideLeft',
      'sorting-quick-complexity': 'blinds',
      'sorting-flipgame': 'flip',
      'sorting-compare-all': 'slideDown',
      'sorting-scenario': 'push',
      'sorting-classify': 'circle',
      'sorting-debug-challenge': 'blinds',
    },
    goalCard: {
      title: '目标：读懂三种排序并能按场景选型',
      points: [
        '说出冒泡、选择、快速排序的思想与步骤',
        '读懂三段核心代码并分析时间与空间复杂度',
        '在真实场景中按稳定性、交换成本与数据量选型',
      ],
      minutes: 60,
      rewardPreview: '集齐 8 枚徽章，解锁「排序算法认证」',
    },
    hook: { text: '同样一堆数字，为什么有人排得快 100 倍？', x: 880, y: 886, width: 860, height: 60 },
    practice: ['p04-quiz'],
    hints: {
      'p09-quiz': [
        '先看外层每趟结束后，数组末尾发生了什么变化。',
        '第 i 趟后末尾 i 个数已就位，不必再参与比较。',
        '这个边界只减少重复比较，不会改变 O(n²) 的复杂度。',
      ],
      'p12-quiz': [
        '从左到右，每次只比较相邻的两个数，逆序就交换。',
        '9 每遇到比它小的数都会向右移动一格。',
        '一趟结束，最大值 9 一定沉到最后一个位置。',
      ],
      'p16-blank': [
        '前 i 个位置已经排好，下一趟从 i + 1 开始。',
        '第 1 空：内层 j 的起点是 i 加 1。',
        '第 2 空：最小值与位置 i 的元素交换。',
      ],
      'p21-quiz': [
        '对照四步演示，数一数小于 4 的数有几个。',
        '划分后数组为 [2, 1, 4, 5, 8]，4 在中间。',
        '函数返回 i + 1，也就是枢轴归位后的下标。',
      ],
      'p25-sortable': [
        '先选枢轴，再扫描，最后把枢轴换到分界点。',
        '扫描要在交换枢轴之前完成。',
        '第一步是选枢轴 pivot = arr[high]，最后才交换枢轴。',
      ],
      'p27-match': [
        '先找最有把握的一对：冒泡只交换相邻元素。',
        '选择排序的特点是交换次数极少。',
        '归并排序稳定但要额外 O(n) 空间；快排靠枢轴划分。',
      ],
      'p27-sort': [
        '先抓关键词：出现“相邻元素”的是冒泡，出现“最小值下标”的是选择。',
        '“带标志位提前结束”和“比较相邻元素”都属于冒泡排序的特征。',
        '选枢轴划分、递归处理左右子区间都是快速排序；每轮只交换一次并形成前端有序区的是选择排序。',
      ],
      'p28-quiz': [
        '结果变成降序，说明小的数被推到了后面。',
        '对照第 5 行的比较符号：前小后大时发生了什么？',
        '升序冒泡应在前大后小时交换，符号应为 >。',
      ],
    },
  });
}






