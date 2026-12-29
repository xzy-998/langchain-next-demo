/**
 * 内置模板：编辑器新手引导：5 步做出第一个演示
 *
 * 模板定位：功能演示 / 产品入门 —— 介绍「帧演工坊 Pixi 低代码演示编辑器」的真实功能。
 * 视觉风格：品牌墨绿 + 米纸 + 暖金 + 炭黑，像一本精装使用手册，衬线大标题搭配宋体气质。
 *
 * 页面结构（共 30 页，全部示例文案与数据均为教学演示）：
 * 01 封面 — 编辑器窗口原创插画、标题、开始学习 / 提示音 / 全屏按钮与五步路线速览；
 * 02 界面总览 — 界面示意图 SVG + 6 个热点标注六个区域、四大区域 tabs 与操作占比 chart；
 * 03 第 1 步：从模板或空白开始 — 五步路线 stepper、场景配对 matching、起稿选择 quiz 与翻转卡；
 * 04 第 2 步：拖拽排版与图层 — 对齐与吸附 SVG 热点、属性名 fillBlank、进度 progress 与排版技巧 flip；
 * 05 第 3 步：用时间线添加动画 — 入场 / 强调 / 循环 tabs、时长 slider + 分支建议、动画片段 JSON codeBlock 与时间线热点；
 * 06 第 4 步：配置交互动效 — 事件配对 matching、动作顺序 sortable、交互配置 JSON codeBlock、条件与分支 flip；
 * 07 第 5 步：预览、保存与导出 — 预览 / 导出 / 分发 tabs、60 秒 timer 挑战、iframe 嵌入 codeBlock 与导出流程 SVG；
 * 08 页面布局与我的组件 — 16 套版式 tabs、版式选择 quiz、入口热点与我的组件 / 我的模板 flip；
 * 09 常见问题与排错 — 现象速查 table、现象与检查项 matching、排错小测 quiz、排错口诀热点与提示音；
 * 10 发布检查清单与通关小结 — 检查清单 sortable、要点回顾 fillBlank、通关自测 quiz、进度条、彩带 effect 与操作按钮组。
 *
 * 交互能力：覆盖全部 21 类节点、6 种节点事件 + 4 种页面事件、15 种动作（含 wait 与 branch）、
 * 5 张原创 SVG 图示、3 段内嵌 WAV 提示音、动态文本 {{变量}} 与三元表达式、多种语义转场。
 * 扩展章节（第 10–29 页）：第 5 章效率加餐（翻牌记忆、热点寻宝、打地鼠算术、时间线顺序连点、导出检查清单）、
 * 第 6 章互动工坊（图层排序、功能投票、60 秒编辑竞速、快捷键连线、变量分支预测、素材体积实验室）、
 * 第 7 章转正考核（素材与导出填空、动画节奏滑块、模板改造抉择、编辑器冷知识、跨学科迁移、学习地图复盘）。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  AnimationClip,
  ButtonNode,
  GroupNode,
  ImageNode,
  Page,
  Project,
  SceneNode,
  ShapeKind,
  ShapeNode,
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
/** 精装手册配色：墨绿、米纸、暖金与炭黑 */
const C = {
  pine: '#1D5C54',
  pineDeep: '#123B34',
  pineDark: '#0C2A26',
  pineSoft: '#2A7A6E',
  pineGlow: '#1E564C',
  teal: '#5FD3C4',
  tealSoft: '#DCEEE9',
  paper: '#F6F1E5',
  paperDeep: '#EDE4D2',
  card: '#FFFDF7',
  cardWarm: '#FBF6EA',
  gold: '#C9962E',
  goldDark: '#9A6E1A',
  goldBright: '#E8B84B',
  goldSoft: '#FBF0D6',
  goldLine: '#E7D3A6',
  ink: '#1B2825',
  body: '#3E4E4A',
  muted: '#6B7A75',
  rule: '#DDD3BF',
  track: '#E8DFCC',
  coral: '#C4553A',
  coralSoft: '#FBEAE4',
  green: '#1F8A5C',
  greenSoft: '#DDF3E7',
  red: '#C0392B',
  onDark: '#FBF6EA',
  onDarkSoft: '#CFE3DC',
  onDarkMuted: '#8FB0A8',
} as const;

/** 米纸卡片柔和投影 */
const cardShadow = { enabled: true, color: '#0C2A26', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };

/** 安全边距与页脚常量：左右 96px，页脚 y≈998 */
const SAFE_LEFT = 96;
const SAFE_RIGHT = 1824;
const FOOT_Y = 998;
const FOOTER_TEXT = '帧演工坊 Pixi 低代码演示编辑器 · 编辑器新手引导：5 步做出第一个演示';

type Align = 'left' | 'center' | 'right';
type VAlign = 'top' | 'middle' | 'bottom';

interface TextOpt {
  name?: string;
  size?: number;
  color?: string;
  weight?: number;
  align?: Align;
  valign?: VAlign;
  lineHeight?: number;
  letterSpacing?: number;
  wrap?: boolean;
  italic?: boolean;
  family?: string;
  bg?: string;
  radius?: number;
  padding?: number;
  visible?: boolean;
  opacity?: number;
}

/** 紧凑文本节点工厂：统一字号、颜色、对齐与可选底色 */
function tx(id: string, x: number, y: number, w: number, h: number, text: string, o: TextOpt = {}): TextNode {
  const plain = text.replace(/\{\{[^}]+\}\}/g, '变量').replace(/\n/g, ' ').slice(0, 14);
  return t({
    id,
    name: o.name ?? `文本 · ${plain}`,
    x,
    y,
    width: w,
    height: h,
    visible: o.visible ?? true,
    opacity: o.opacity ?? 1,
    text,
    style: {
      fontSize: o.size ?? 20,
      fontWeight: o.weight ?? 500,
      color: o.color ?? C.body,
      align: o.align ?? 'left',
      valign: o.valign ?? 'top',
      lineHeight: o.lineHeight ?? 1.5,
      letterSpacing: o.letterSpacing ?? 0,
      wrap: o.wrap ?? true,
      italic: o.italic ?? false,
      ...(o.family ? { fontFamily: o.family } : {}),
    },
    ...(o.bg
      ? { background: { type: 'solid' as const, color: o.bg }, radius: o.radius ?? 14, padding: o.padding ?? 12 }
      : {}),
  });
}

interface BoxOpt {
  name?: string;
  kind?: ShapeKind;
  radius?: number;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  shadow?: boolean;
  visible?: boolean;
  opacity?: number;
}

/** 圆角色块 / 装饰形状工厂 */
function box(id: string, x: number, y: number, w: number, h: number, fill: string, o: BoxOpt = {}): ShapeNode {
  return shape(o.kind ?? 'roundRect', {
    id,
    name: o.name ?? '装饰色块',
    x,
    y,
    width: w,
    height: h,
    visible: o.visible ?? true,
    opacity: o.opacity ?? 1,
    shape: o.kind ?? 'roundRect',
    fill: { type: 'solid', color: fill, opacity: o.fillOpacity ?? 1 },
    stroke: o.stroke ? { color: o.stroke, width: o.strokeWidth ?? 1.5, opacity: 1 } : { width: 0 },
    radius: o.radius ?? 18,
    ...(o.shadow ? { shadow: cardShadow } : {}),
  });
}

/** 细分割线（圆角细条） */
function ruleBar(id: string, x: number, y: number, w: number, h = 3, color: string = C.goldLine): ShapeNode {
  return box(id, x, y, w, h, color, { radius: Math.min(h / 2, 4), name: '分割线' });
}

/** 图片节点工厂：按素材原始宽高比放置，统一 contain 展示 */
function pic(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  assetId: string,
  alt: string,
  name: string,
  o: { radius?: number; border?: string; shadow?: boolean } = {},
): ImageNode {
  return img({
    id,
    name,
    x,
    y,
    width: w,
    height: h,
    assetId,
    alt,
    fit: 'contain',
    radius: o.radius ?? 20,
    ...(o.border ? { border: { color: o.border, width: 1.5, opacity: 1 } } : {}),
    ...(o.shadow ? { shadow: cardShadow } : {}),
  });
}

type BtnTone = 'gold' | 'pine' | 'ghost' | 'paper' | 'darkGhost' | 'teal';

const BTN_TONES: Record<
  BtnTone,
  { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }
> = {
  gold: { background: C.goldBright, hoverBackground: '#F4C860', textColor: C.ink, borderColor: C.goldBright, borderWidth: 0 },
  pine: { background: C.pine, hoverBackground: C.pineSoft, textColor: C.onDark, borderColor: C.pine, borderWidth: 0 },
  ghost: { background: C.card, hoverBackground: '#F6F1E5', textColor: C.pine, borderColor: C.pine, borderWidth: 2 },
  paper: { background: C.card, hoverBackground: C.goldSoft, textColor: C.ink, borderColor: C.rule, borderWidth: 1.5 },
  darkGhost: { background: '#17453D', hoverBackground: '#225B50', textColor: C.onDark, borderColor: C.gold, borderWidth: 1.5 },
  teal: { background: C.teal, hoverBackground: '#7BE0D3', textColor: C.pineDark, borderColor: C.teal, borderWidth: 0 },
};

interface ActionBtnInput {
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
  hoverEffect?: ButtonNode['hoverEffect'];
  radius?: number;
}

/** 统一风格的动作按钮（圆角胶囊，默认悬停上浮） */
function actionBtn(input: ActionBtnInput): ButtonNode {
  const height = input.height ?? 56;
  const tone = BTN_TONES[input.tone ?? 'pine'];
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
      ...tone,
      fontSize: input.fontSize ?? 20,
      fontWeight: 700,
      radius: input.radius ?? Math.round(height / 2),
      paddingX: 20,
    },
  });
}

/** 给按钮挂上「按下弹性放大、松开复位」的手动片段与交互，增强按压反馈 */
function addPress(node: SceneNode): ReturnType<typeof animate> {
  const clip = animate(node, 'pop', { trigger: 'manual', duration: 200 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
  return clip;
}

/** 鼠标移入显示提示层、移出收起 */
function hoverTip(node: SceneNode, tipId: string): void {
  interact(node, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(node, 'hoverLeave', [act.hide(tipId, 'fade')]);
}

/** 双击播放提示音 */
function doubleAudio(node: SceneNode, assetId: string): void {
  interact(node, 'doubleClick', [act.audio(assetId, false)]);
}

/** 提示浮层：带底色的文本块，默认隐藏，用于悬停 / 按键 / 分支揭示 */
function notice(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  o: { bg?: string; color?: string; size?: number; visible?: boolean; weight?: number; align?: Align; radius?: number } = {},
): TextNode {
  return tx(id, x, y, w, h, text, {
    name: '提示浮层',
    size: o.size ?? 16,
    weight: o.weight ?? 600,
    color: o.color ?? C.ink,
    bg: o.bg ?? C.goldSoft,
    radius: o.radius ?? 16,
    padding: 12,
    visible: o.visible ?? false,
    align: o.align ?? 'left',
    valign: 'middle',
    lineHeight: 1.5,
  });
}

/** 内容页统一页眉：栏目眉标、衬线主标题、导语、页码与可切换的快捷键提示 */
function pageHeader(
  p: Page,
  key: string,
  o: { num: string; kicker: string; title: string; lead?: string; dark?: boolean; shortcut?: string },
): void {
  const dark = !!o.dark;
  const kick = tx(`onb-${key}-kicker`, SAFE_LEFT, 64, 1100, 24, o.kicker, {
    name: '栏目眉标',
    size: 18,
    weight: 700,
    color: dark ? C.goldBright : C.goldDark,
    letterSpacing: 3,
    valign: 'middle',
    wrap: false,
    family: SERIF_FONT,
  });
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  const title = tx(`onb-${key}-title`, SAFE_LEFT, 88, 1180, 56, o.title, {
    name: '页面标题',
    size: 46,
    weight: 800,
    color: dark ? C.onDark : C.ink,
    valign: 'middle',
    wrap: false,
    lineHeight: 1.2,
    family: SERIF_FONT,
  });
  animate(title, 'riseIn', { delay: 60, duration: 460 });
  add(p, kick, title);
  if (o.lead) {
    const lead = tx(`onb-${key}-lead`, SAFE_LEFT + 2, 148, 1540, 34, o.lead, {
      name: '页面导语',
      size: 19,
      weight: 400,
      color: dark ? C.onDarkSoft : C.muted,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.4,
    });
    animate(lead, 'fadeIn', { delay: 80, duration: 420 });
    add(p, lead);
  }
  add(
    p,
    tx(`onb-${key}-pagenum`, 1620, 64, 204, 28, o.num, {
      name: '页码',
      size: 17,
      weight: 700,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
    }),
  );
  if (o.shortcut) {
    add(
      p,
      notice(`onb-${key}-shortcut`, 1290, 94, 534, 44, o.shortcut, {
        bg: dark ? '#17453D' : C.pineDeep,
        color: dark ? C.goldBright : C.onDark,
        size: 15,
        visible: false,
        align: 'center',
        radius: 22,
      }),
    );
  }
}

/** 统一页脚：左侧手册名，右侧页码 */
function pageFooter(p: Page, key: string, num: string, dark = false): void {
  add(
    p,
    tx(`onb-${key}-footer`, SAFE_LEFT, FOOT_Y, 1400, 28, FOOTER_TEXT, {
      name: '页脚说明',
      size: 14,
      weight: 500,
      color: dark ? C.onDarkMuted : C.muted,
      letterSpacing: 0.5,
      valign: 'middle',
      wrap: false,
    }),
    tx(`onb-${key}-footnum`, 1620, FOOT_Y, 204, 28, `${num} / 30`, {
      name: '页脚页码',
      size: 14,
      weight: 700,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 1,
      wrap: false,
    }),
  );
}

interface NavOpt {
  dark?: boolean;
  hint?: string;
  nextLabel?: string;
  nextIcon?: string;
  nextAction?: Action;
}

/** 内容页底部导航：上一页 + 下一页（可自定义末页动作）+ 中间操作提示 */
function pageNav(p: Page, key: string, o: NavOpt = {}): void {
  const dark = !!o.dark;
  const prev = actionBtn({
    id: `onb-${key}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: SAFE_LEFT,
    y: 908,
    width: 168,
    height: 56,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: dark ? 'darkGhost' : 'ghost',
    fontSize: 19,
  });
  interact(prev, 'click', [act.prev()]);
  addPress(prev);
  const next = actionBtn({
    id: `onb-${key}-next`,
    name: `${o.nextLabel ?? '下一页'}按钮`,
    label: o.nextLabel ?? '下一页',
    x: SAFE_RIGHT - 168,
    y: 908,
    width: 168,
    height: 56,
    icon: o.nextIcon ?? 'arrowRight',
    iconPosition: 'right',
    tone: 'gold',
    fontSize: 19,
  });
  interact(next, 'click', [o.nextAction ?? act.next()]);
  addPress(next);
  const hint = tx(
    `onb-${key}-navhint`,
    284,
    920,
    1352,
    32,
    o.hint ?? '点击「下一页」继续，点击画布空白处收起浮层提示。',
    {
      name: '导航提示',
      size: 17,
      weight: 500,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'center',
      valign: 'middle',
      wrap: false,
    },
  );
  animate(prev, 'fadeIn', { delay: 40, duration: 320 });
  animate(next, 'fadeIn', { delay: 80, duration: 320 });
  add(p, prev, next, hint);
}

/** 标配页面快捷键：F 全屏、H 切换快捷键提示、点击空白收起提示（可追加额外动作） */
function pageKeyBasics(p: Page, key: string, extraBg: Action[] = []): void {
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle(`onb-${key}-shortcut`, 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide(`onb-${key}-shortcut`, 'fade'), ...extraBg]);
}

const SHORTCUT_TIP = '快捷键：F 全屏 · H 显示 / 收起提示 · 点击画布空白处收起';

// ---------------------------------------------------------------- 内嵌原创 SVG 图示
const SVG_FONT = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif";
const SVG_SERIF = "'Source Han Serif SC','Songti SC','SimSun',serif";

/** 原创 SVG ①：封面编辑器窗口插画（840×580），墨绿窗口 + 米纸画布 + 时间线 */
function buildCoverSvg(): string {
  const f = SVG_FONT;
  const railGlyphs = [
    { y: 92, g: 'T' },
    { y: 140, g: '◆' },
    { y: 188, g: '▦' },
    { y: 236, g: '★' },
    { y: 284, g: '▣' },
  ]
    .map(
      (it) =>
        `<g><rect x="26" y="${it.y}" width="34" height="34" rx="10" fill="#1A4B42" stroke="#2E6B60" stroke-width="1.5"/><text x="43" y="${it.y + 23}" text-anchor="middle" font-family="${f}" font-size="16" font-weight="700" fill="#E8B84B">${it.g}</text></g>`,
    )
    .join('');
  const pageThumbs = [0, 1, 2]
    .map((i) => {
      const y = 122 + i * 74;
      const active = i === 1;
      return `<g><rect x="102" y="${y}" width="132" height="62" rx="10" fill="${active ? '#FFFDF7' : '#123B34'}" stroke="${active ? '#E8B84B' : '#2A665C'}" stroke-width="${active ? 2 : 1.2}"/><rect x="112" y="${y + 10}" width="${active ? 64 : 56}" height="8" rx="4" fill="${active ? '#123B34' : '#5B7C73'}"/><rect x="112" y="${y + 26}" width="100" height="5" rx="2.5" fill="${active ? '#B9A98A' : '#31574F'}"/><rect x="112" y="${y + 38}" width="78" height="5" rx="2.5" fill="${active ? '#B9A98A' : '#31574F'}"/></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 580" width="840" height="580">
  <defs>
    <linearGradient id="cvWin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#123B34"/>
      <stop offset="0.55" stop-color="#0E312C"/>
      <stop offset="1" stop-color="#0A2521"/>
    </linearGradient>
    <linearGradient id="cvSlide" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFDF7"/>
      <stop offset="1" stop-color="#F3ECDC"/>
    </linearGradient>
    <pattern id="cvDots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#1E564C"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="840" height="580" rx="28" fill="url(#cvWin)"/>
  <rect x="0" y="0" width="840" height="580" rx="28" fill="url(#cvDots)" opacity="0.55"/>
  <rect x="1.5" y="1.5" width="837" height="577" rx="27" fill="none" stroke="#C9962E" stroke-width="3" stroke-opacity="0.55"/>
  <rect x="0" y="0" width="840" height="58" rx="28" fill="#08201D"/>
  <rect x="0" y="30" width="840" height="28" fill="#08201D"/>
  <circle cx="40" cy="29" r="7" fill="#E8B84B"/>
  <circle cx="64" cy="29" r="7" fill="#5FD3C4"/>
  <circle cx="88" cy="29" r="7" fill="#C4553A"/>
  <text x="116" y="35" font-family="${SVG_SERIF}" font-size="18" font-weight="700" fill="#FBF6EA">帧演工坊 · 编辑器</text>
  <rect x="340" y="17" width="70" height="24" rx="12" fill="#17453D" stroke="#2E6B60"/>
  <text x="375" y="34" text-anchor="middle" font-family="${f}" font-size="12" font-weight="600" fill="#CFE3DC">撤销</text>
  <rect x="420" y="17" width="70" height="24" rx="12" fill="#17453D" stroke="#2E6B60"/>
  <text x="455" y="34" text-anchor="middle" font-family="${f}" font-size="12" font-weight="600" fill="#CFE3DC">重做</text>
  <circle cx="524" cy="29" r="5" fill="#5FD3C4"/>
  <text x="536" y="34" font-family="${f}" font-size="12" fill="#8FB0A8">已保存</text>
  <rect x="636" y="16" width="88" height="26" rx="13" fill="#E8B84B"/>
  <text x="680" y="34" text-anchor="middle" font-family="${f}" font-size="13" font-weight="700" fill="#1B2825">预览</text>
  <rect x="734" y="16" width="88" height="26" rx="13" fill="#1D5C54" stroke="#5FD3C4"/>
  <text x="778" y="34" text-anchor="middle" font-family="${f}" font-size="13" font-weight="700" fill="#FBF6EA">导出</text>
  <rect x="16" y="70" width="54" height="300" rx="16" fill="#0F302B" stroke="#2A665C" stroke-width="1.5"/>
  ${railGlyphs}
  <rect x="82" y="70" width="166" height="300" rx="14" fill="#0F302B" stroke="#2A665C" stroke-width="1.5"/>
  <text x="98" y="96" font-family="${f}" font-size="13" font-weight="700" fill="#FBF6EA">页面</text>
  <text x="142" y="96" font-family="${f}" font-size="13" fill="#6E938A">图层</text>
  <text x="188" y="96" font-family="${f}" font-size="13" fill="#6E938A">素材</text>
  <rect x="96" y="105" width="36" height="3" rx="1.5" fill="#E8B84B"/>
  ${pageThumbs}
  <rect x="100" y="338" width="132" height="24" rx="12" fill="#1A4B42" stroke="#C9962E" stroke-width="1.2"/>
  <text x="166" y="354" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#E8B84B">＋ 新建页面 / 版式</text>
  <rect x="258" y="70" width="382" height="300" rx="14" fill="#F4EFE2" stroke="#DDD3BF" stroke-width="1.5"/>
  <rect x="276" y="86" width="346" height="268" rx="12" fill="url(#cvSlide)" stroke="#E7D3A6" stroke-width="1.5"/>
  <text x="292" y="108" font-family="${f}" font-size="11" font-weight="600" fill="#8A7A5C">画布 · 1920 × 1080</text>
  <rect x="292" y="118" width="196" height="20" rx="6" fill="#123B34"/>
  <rect x="292" y="146" width="270" height="8" rx="4" fill="#A9BEB8"/>
  <rect x="292" y="162" width="220" height="8" rx="4" fill="#C9D6D2"/>
  <rect x="292" y="186" width="96" height="86" rx="12" fill="#E8B84B"/>
  <rect x="400" y="186" width="96" height="86" rx="12" fill="#1D5C54"/>
  <rect x="508" y="186" width="98" height="86" rx="12" fill="#FBF0D6" stroke="#E7D3A6"/>
  <rect x="399" y="185" width="98" height="88" rx="13" fill="none" stroke="#C9962E" stroke-width="2.4" stroke-dasharray="6 5"/>
  <rect x="395" y="181" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="491" y="181" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="395" y="267" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="491" y="267" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <line x1="448" y1="86" x2="448" y2="354" stroke="#C9962E" stroke-width="1.6" stroke-dasharray="5 5"/>
  <rect x="462" y="92" width="86" height="22" rx="11" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="505" y="107" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#9A6E1A">吸附参考线</text>
  <rect x="292" y="296" width="126" height="28" rx="14" fill="#123B34"/>
  <text x="355" y="315" text-anchor="middle" font-family="${f}" font-size="12" font-weight="700" fill="#F4B740">开始学习</text>
  <text x="292" y="342" font-family="${f}" font-size="11" fill="#8A7A5C">双击文字可直接编辑</text>
  <rect x="654" y="70" width="170" height="300" rx="14" fill="#0F302B" stroke="#2A665C" stroke-width="1.5"/>
  <text x="670" y="96" font-family="${f}" font-size="13" font-weight="700" fill="#FBF6EA">属性面板</text>
  <rect x="670" y="106" width="138" height="20" rx="10" fill="#1A4B42"/>
  <text x="678" y="120" font-family="${f}" font-size="10" fill="#8FB0A8">位置 · 尺寸</text>
  <rect x="670" y="134" width="64" height="22" rx="6" fill="#17453D" stroke="#2E6B60"/>
  <text x="680" y="149" font-family="${f}" font-size="10" fill="#CFE3DC">X 286</text>
  <rect x="742" y="134" width="66" height="22" rx="6" fill="#17453D" stroke="#2E6B60"/>
  <text x="752" y="149" font-family="${f}" font-size="10" fill="#CFE3DC">Y 192</text>
  <rect x="670" y="164" width="138" height="20" rx="10" fill="#1A4B42"/>
  <text x="678" y="178" font-family="${f}" font-size="10" fill="#8FB0A8">动画片段</text>
  <rect x="670" y="192" width="60" height="22" rx="11" fill="#E8B84B"/>
  <text x="700" y="207" text-anchor="middle" font-family="${f}" font-size="10" font-weight="700" fill="#1B2825">入场</text>
  <rect x="738" y="192" width="70" height="22" rx="11" fill="#17453D" stroke="#2E6B60"/>
  <text x="773" y="207" text-anchor="middle" font-family="${f}" font-size="10" fill="#CFE3DC">强调</text>
  <rect x="670" y="224" width="138" height="20" rx="10" fill="#1A4B42"/>
  <text x="678" y="238" font-family="${f}" font-size="10" fill="#8FB0A8">交互事件</text>
  <rect x="670" y="252" width="138" height="24" rx="12" fill="#1D5C54"/>
  <text x="739" y="268" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#FBF6EA">＋ 添加交互</text>
  <rect x="670" y="286" width="138" height="20" rx="10" fill="#1A4B42"/>
  <text x="678" y="300" font-family="${f}" font-size="10" fill="#8FB0A8">点击 → 跳转页面</text>
  <rect x="670" y="316" width="138" height="20" rx="10" fill="#1A4B42"/>
  <text x="678" y="330" font-family="${f}" font-size="10" fill="#8FB0A8">变量 → {{onb_step}}</text>
  <text x="670" y="356" font-family="${f}" font-size="10" fill="#6E938A">所见即所得 · 实时预览</text>
  <rect x="82" y="386" width="742" height="176" rx="16" fill="#0F302B" stroke="#2A665C" stroke-width="1.5"/>
  <text x="100" y="412" font-family="${f}" font-size="14" font-weight="700" fill="#FBF6EA">底部时间线</text>
  <rect x="196" y="396" width="84" height="24" rx="12" fill="#1A4B42" stroke="#2E6B60"/>
  <text x="238" y="412" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">动画片段</text>
  <rect x="292" y="396" width="96" height="24" rx="12" fill="#1A4B42" stroke="#2E6B60"/>
  <text x="340" y="412" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">关键帧 0–100%</text>
  <text x="100" y="448" font-family="${f}" font-size="11" fill="#8FB0A8">标题</text>
  <rect x="146" y="434" width="650" height="22" rx="11" fill="#17453D"/>
  <rect x="158" y="436" width="176" height="18" rx="9" fill="#E8B84B"/>
  <text x="168" y="449" font-family="${f}" font-size="10" font-weight="700" fill="#1B2825">上浮进入 · 560ms</text>
  <text x="100" y="482" font-family="${f}" font-size="11" fill="#8FB0A8">副标题</text>
  <rect x="146" y="468" width="650" height="22" rx="11" fill="#17453D"/>
  <rect x="356" y="470" width="128" height="18" rx="9" fill="#5FD3C4"/>
  <text x="366" y="483" font-family="${f}" font-size="10" font-weight="700" fill="#0C2A26">淡入 · 480ms</text>
  <text x="100" y="516" font-family="${f}" font-size="11" fill="#8FB0A8">卡片组</text>
  <rect x="146" y="502" width="650" height="22" rx="11" fill="#17453D"/>
  <rect x="252" y="504" width="196" height="18" rx="9" fill="#C4553A"/>
  <text x="262" y="517" font-family="${f}" font-size="10" font-weight="700" fill="#FBF6EA">依次弹出 · 620ms</text>
  <line x1="456" y1="424" x2="456" y2="544" stroke="#FBF6EA" stroke-width="2"/>
  <path d="M449 424 L456 414 L463 424 Z" fill="#FBF6EA"/>
  <rect x="470" y="448" width="54" height="20" rx="10" fill="#FBF6EA"/>
  <text x="497" y="462" text-anchor="middle" font-family="${f}" font-size="10" font-weight="700" fill="#1B2825">1.2s</text>
  <text x="146" y="550" font-family="${f}" font-size="10" fill="#8FB0A8">拖动片段条改延迟，拖右侧手柄改时长；关键帧可在动画面板拖动或用方向键微调。</text>
</svg>`;
}

/** 原创 SVG ②：编辑器界面示意图（960×560），六个区域均带中文标注 */
function buildMapSvg(): string {
  const f = SVG_FONT;
  const railGlyphs = [
    { y: 66, g: 'T' },
    { y: 112, g: '◆' },
    { y: 158, g: '▦' },
    { y: 204, g: '★' },
    { y: 250, g: '▣' },
  ]
    .map(
      (it) =>
        `<g><rect x="12" y="${it.y}" width="28" height="28" rx="9" fill="#FFFDF7" stroke="#DDD3BF" stroke-width="1.5"/><text x="26" y="${it.y + 19}" text-anchor="middle" font-family="${f}" font-size="13" font-weight="700" fill="#1D5C54">${it.g}</text></g>`,
    )
    .join('');
  const thumbs = [0, 1, 2]
    .map((i) => {
      const y = 92 + i * 72;
      const active = i === 0;
      return `<g><rect x="64" y="${y}" width="140" height="62" rx="9" fill="#FFFDF7" stroke="${active ? '#C9962E' : '#DDD3BF'}" stroke-width="${active ? 2 : 1.2}"/><rect x="74" y="${y + 9}" width="${active ? 58 : 50}" height="8" rx="4" fill="${active ? '#123B34' : '#C9BFA9'}"/><rect x="74" y="${y + 25}" width="112" height="5" rx="2.5" fill="#D8CDB8"/><rect x="74" y="${y + 37}" width="88" height="5" rx="2.5" fill="#E4DBC8"/><rect x="160" y="${y + 9}" width="34" height="14" rx="7" fill="${active ? '#E8B84B' : '#F1EAD9'}"/></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 560" width="960" height="560">
  <defs>
    <linearGradient id="mpBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFDF7"/>
      <stop offset="1" stop-color="#F6F1E5"/>
    </linearGradient>
    <pattern id="mpDots" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#D8CDB8"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="960" height="560" rx="24" fill="url(#mpBg)"/>
  <rect x="1.5" y="1.5" width="957" height="557" rx="23" fill="none" stroke="#DDD3BF" stroke-width="3"/>
  <rect x="0" y="0" width="960" height="46" rx="24" fill="#123B34"/>
  <rect x="0" y="24" width="960" height="22" fill="#123B34"/>
  <circle cx="26" cy="23" r="8" fill="#E8B84B"/>
  <text x="44" y="28" font-family="${SVG_SERIF}" font-size="15" font-weight="700" fill="#FBF6EA">帧演工坊 · 编辑器</text>
  <rect x="210" y="12" width="70" height="24" rx="12" fill="#1A4B42"/>
  <text x="245" y="29" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#CFE3DC">撤销</text>
  <rect x="288" y="12" width="70" height="24" rx="12" fill="#1A4B42"/>
  <text x="323" y="29" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#CFE3DC">重做</text>
  <circle cx="394" cy="24" r="4.5" fill="#5FD3C4"/>
  <text x="404" y="28" font-family="${f}" font-size="11" fill="#8FB0A8">已保存 14:20</text>
  <rect x="760" y="10" width="72" height="26" rx="13" fill="#E8B84B"/>
  <text x="796" y="28" text-anchor="middle" font-family="${f}" font-size="12" font-weight="700" fill="#1B2825">预览</text>
  <rect x="842" y="10" width="80" height="26" rx="13" fill="#1D5C54" stroke="#5FD3C4"/>
  <text x="882" y="28" text-anchor="middle" font-family="${f}" font-size="12" font-weight="700" fill="#FBF6EA">导出</text>
  <rect x="0" y="46" width="52" height="514" fill="#F1EAD9"/>
  <line x1="52" y1="46" x2="52" y2="560" stroke="#DDD3BF" stroke-width="1.5"/>
  ${railGlyphs}
  <text x="26" y="304" text-anchor="middle" font-family="${f}" font-size="10" font-weight="600" fill="#8A7A5C">工具</text>
  <text x="26" y="320" text-anchor="middle" font-family="${f}" font-size="10" font-weight="600" fill="#8A7A5C">轨道</text>
  <rect x="52" y="46" width="164" height="398" fill="#FBF6EA"/>
  <line x1="216" y1="46" x2="216" y2="444" stroke="#DDD3BF" stroke-width="1.5"/>
  <rect x="62" y="56" width="44" height="24" rx="12" fill="#1D5C54"/>
  <text x="84" y="72" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#FBF6EA">页面</text>
  <text x="120" y="72" font-family="${f}" font-size="11" fill="#6B7A75">图层</text>
  <text x="160" y="72" font-family="${f}" font-size="11" fill="#6B7A75">素材</text>
  ${thumbs}
  <rect x="64" y="318" width="140" height="28" rx="14" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="134" y="336" text-anchor="middle" font-family="${f}" font-size="10.5" font-weight="700" fill="#9A6E1A">＋ 新建页面 / 版式</text>
  <text x="64" y="372" font-family="${f}" font-size="11" fill="#6B7A75">页面 · 图层 · 素材</text>
  <text x="64" y="392" font-family="${f}" font-size="11" fill="#6B7A75">16 套版式入口</text>
  <text x="64" y="412" font-family="${f}" font-size="11" fill="#6B7A75">我的模板与我的组件</text>
  <rect x="216" y="46" width="456" height="398" fill="#F4EFE2"/>
  <text x="232" y="70" font-family="${f}" font-size="12" font-weight="700" fill="#6B7A75">画布 · 1920 × 1080</text>
  <rect x="246" y="84" width="396" height="306" rx="14" fill="#FFFDF7" stroke="#E7D3A6" stroke-width="1.5"/>
  <rect x="270" y="104" width="214" height="22" rx="6" fill="#123B34"/>
  <rect x="270" y="136" width="300" height="8" rx="4" fill="#A9BEB8"/>
  <rect x="270" y="150" width="240" height="8" rx="4" fill="#C9D6D2"/>
  <rect x="270" y="178" width="104" height="92" rx="12" fill="#E8B84B"/>
  <rect x="384" y="178" width="104" height="92" rx="12" fill="#1D5C54"/>
  <rect x="498" y="178" width="112" height="92" rx="12" fill="#FBF0D6" stroke="#E7D3A6"/>
  <rect x="378" y="172" width="116" height="104" rx="14" fill="none" stroke="#C9962E" stroke-width="2.4" stroke-dasharray="6 5"/>
  <rect x="374" y="168" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="488" y="168" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="374" y="270" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <rect x="488" y="270" width="10" height="10" rx="2" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>
  <line x1="436" y1="84" x2="436" y2="390" stroke="#C9962E" stroke-width="1.6" stroke-dasharray="5 5"/>
  <line x1="246" y1="224" x2="642" y2="224" stroke="#C9962E" stroke-width="1.6" stroke-dasharray="5 5"/>
  <rect x="528" y="88" width="92" height="22" rx="11" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="574" y="103" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#9A6E1A">吸附参考线</text>
  <text x="246" y="418" font-family="${f}" font-size="12" fill="#6B7A75">画布：拖动移动 · Shift 多选 · 空白处框选</text>
  <rect x="672" y="46" width="288" height="514" fill="#FBF6EA"/>
  <line x1="672" y1="46" x2="672" y2="560" stroke="#DDD3BF" stroke-width="1.5"/>
  <text x="690" y="76" font-family="${f}" font-size="15" font-weight="800" fill="#1B2825">属性面板</text>
  <rect x="690" y="88" width="48" height="24" rx="12" fill="#1D5C54"/>
  <text x="714" y="104" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#FBF6EA">节点</text>
  <text x="762" y="104" font-family="${f}" font-size="11" fill="#6B7A75">页面</text>
  <text x="808" y="104" font-family="${f}" font-size="11" fill="#6B7A75">动画</text>
  <text x="854" y="104" font-family="${f}" font-size="11" fill="#6B7A75">交互</text>
  <rect x="690" y="126" width="250" height="26" rx="8" fill="#F1EAD9"/>
  <text x="700" y="143" font-family="${f}" font-size="11" font-weight="700" fill="#3E4E4A">位置与尺寸</text>
  <rect x="690" y="160" width="118" height="30" rx="8" fill="#FFFDF7" stroke="#DDD3BF"/>
  <text x="702" y="180" font-family="${f}" font-size="11" fill="#3E4E4A">X 286</text>
  <rect x="818" y="160" width="122" height="30" rx="8" fill="#FFFDF7" stroke="#DDD3BF"/>
  <text x="830" y="180" font-family="${f}" font-size="11" fill="#3E4E4A">Y 192</text>
  <rect x="690" y="202" width="250" height="26" rx="8" fill="#F1EAD9"/>
  <text x="700" y="219" font-family="${f}" font-size="11" font-weight="700" fill="#3E4E4A">样式与滤镜</text>
  <rect x="690" y="236" width="250" height="30" rx="8" fill="#FFFDF7" stroke="#DDD3BF"/>
  <text x="702" y="256" font-family="${f}" font-size="11" fill="#3E4E4A">圆角 20 · 阴影 开启</text>
  <rect x="690" y="278" width="250" height="26" rx="8" fill="#F1EAD9"/>
  <text x="700" y="295" font-family="${f}" font-size="11" font-weight="700" fill="#3E4E4A">动画片段</text>
  <rect x="690" y="312" width="64" height="26" rx="13" fill="#E8B84B"/>
  <text x="722" y="329" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#1B2825">入场</text>
  <rect x="762" y="312" width="70" height="26" rx="13" fill="#F1EAD9" stroke="#DDD3BF"/>
  <text x="797" y="329" text-anchor="middle" font-family="${f}" font-size="11" fill="#3E4E4A">强调</text>
  <rect x="840" y="312" width="64" height="26" rx="13" fill="#F1EAD9" stroke="#DDD3BF"/>
  <text x="872" y="329" text-anchor="middle" font-family="${f}" font-size="11" fill="#3E4E4A">循环</text>
  <rect x="690" y="352" width="250" height="26" rx="8" fill="#F1EAD9"/>
  <text x="700" y="369" font-family="${f}" font-size="11" font-weight="700" fill="#3E4E4A">交互事件</text>
  <rect x="690" y="386" width="250" height="32" rx="10" fill="#FFFDF7" stroke="#E7D3A6"/>
  <text x="702" y="407" font-family="${f}" font-size="11" fill="#3E4E4A">click → 跳转页面</text>
  <rect x="690" y="426" width="250" height="32" rx="10" fill="#FFFDF7" stroke="#E7D3A6"/>
  <text x="702" y="447" font-family="${f}" font-size="11" fill="#3E4E4A">hoverEnter → 显示提示</text>
  <rect x="690" y="470" width="250" height="34" rx="17" fill="#1D5C54"/>
  <text x="815" y="492" text-anchor="middle" font-family="${f}" font-size="12" font-weight="700" fill="#FBF6EA">＋ 添加交互</text>
  <text x="690" y="532" font-family="${f}" font-size="11" fill="#6B7A75">选中节点后，位置、样式、动画与交互都在这里配置</text>
  <rect x="52" y="444" width="908" height="116" fill="#123B34"/>
  <text x="70" y="472" font-family="${f}" font-size="14" font-weight="700" fill="#FBF6EA">底部时间线</text>
  <rect x="170" y="458" width="78" height="24" rx="12" fill="#1E564C"/>
  <text x="209" y="474" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">动画片段</text>
  <rect x="256" y="458" width="110" height="24" rx="12" fill="#1E564C"/>
  <text x="311" y="474" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">关键帧时间轴</text>
  <text x="70" y="500" font-family="${f}" font-size="11" fill="#CFE3DC">标题</text>
  <rect x="112" y="488" width="820" height="18" rx="9" fill="#17453D"/>
  <rect x="140" y="490" width="160" height="14" rx="7" fill="#E8B84B"/>
  <text x="148" y="501" font-family="${f}" font-size="9.5" font-weight="700" fill="#1B2825">上浮进入</text>
  <text x="70" y="526" font-family="${f}" font-size="11" fill="#CFE3DC">副标题</text>
  <rect x="112" y="514" width="820" height="18" rx="9" fill="#17453D"/>
  <rect x="320" y="516" width="130" height="14" rx="7" fill="#5FD3C4"/>
  <text x="328" y="527" font-family="${f}" font-size="9.5" font-weight="700" fill="#0C2A26">淡入</text>
  <text x="70" y="552" font-family="${f}" font-size="11" fill="#CFE3DC">卡片组</text>
  <rect x="112" y="540" width="820" height="18" rx="9" fill="#17453D"/>
  <rect x="250" y="542" width="180" height="14" rx="7" fill="#C4553A"/>
  <text x="258" y="553" font-family="${f}" font-size="9.5" font-weight="700" fill="#FBF6EA">依次弹出</text>
  <line x1="430" y1="478" x2="430" y2="556" stroke="#FBF6EA" stroke-width="2"/>
  <path d="M424 478 L430 468 L436 478 Z" fill="#FBF6EA"/>
  <rect x="440" y="480" width="44" height="18" rx="9" fill="#FBF6EA"/>
  <text x="462" y="493" text-anchor="middle" font-family="${f}" font-size="10" font-weight="700" fill="#1B2825">1.2s</text>
  <path d="M520 486 L526 497 L514 497 Z" fill="#FBF6EA"/>
  <path d="M560 486 L566 497 L554 497 Z" fill="#FBF6EA"/>
  <path d="M600 486 L606 497 L594 497 Z" fill="#FBF6EA"/>
</svg>`;
}

/** 原创 SVG ③：对齐与吸附示意（560×380），金色参考线 + 选中手柄 + 对齐按钮 */
function buildAlignSvg(): string {
  const f = SVG_FONT;
  const handles = [
    [300, 116],
    [470, 116],
    [300, 208],
    [470, 208],
  ]
    .map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="#FFFDF7" stroke="#C9962E" stroke-width="2"/>`)
    .join('');
  const chips = [
    { x: 48, w: 100, label: '左对齐' },
    { x: 156, w: 110, label: '水平居中' },
    { x: 274, w: 110, label: '垂直分布' },
    { x: 392, w: 120, label: 'Ctrl+G 成组' },
  ]
    .map(
      (c) =>
        `<g><rect x="${c.x}" y="300" width="${c.w}" height="34" rx="10" fill="#F1EAD9" stroke="#DDD3BF"/><text x="${c.x + c.w / 2}" y="322" text-anchor="middle" font-family="${f}" font-size="12.5" font-weight="600" fill="#3E4E4A">${c.label}</text></g>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 380" width="560" height="380">
  <defs>
    <linearGradient id="alBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFDF7"/>
      <stop offset="1" stop-color="#F6F1E5"/>
    </linearGradient>
    <pattern id="alDots" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#D8CDB8"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="560" height="380" rx="20" fill="url(#alBg)"/>
  <rect x="0" y="0" width="560" height="380" rx="20" fill="none" stroke="#DDD3BF" stroke-width="3"/>
  <rect x="24" y="68" width="512" height="272" rx="14" fill="#FFFDF7" stroke="#E7D3A6" stroke-width="1.5"/>
  <rect x="24" y="68" width="512" height="272" rx="14" fill="url(#alDots)" opacity="0.55"/>
  <rect x="24" y="20" width="6" height="34" rx="3" fill="#C9962E"/>
  <text x="40" y="36" font-family="${SVG_SERIF}" font-size="21" font-weight="800" fill="#1B2825">对齐与吸附</text>
  <text x="40" y="56" font-family="${f}" font-size="12" font-weight="500" fill="#6B7A75">拖动卡片靠近参考线时自动吸附，左右安全边距 96px</text>
  <line x1="60" y1="116" x2="520" y2="116" stroke="#C9962E" stroke-width="2" stroke-dasharray="7 6"/>
  <line x1="385" y1="74" x2="385" y2="286" stroke="#C9962E" stroke-width="2" stroke-dasharray="7 6"/>
  <rect x="398" y="80" width="76" height="22" rx="11" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="436" y="95" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#9A6E1A">居中参考线</text>
  <rect x="120" y="126" width="86" height="22" rx="11" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="163" y="141" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#9A6E1A">顶对齐参考线</text>
  <rect x="84" y="116" width="140" height="92" rx="14" fill="#1D5C54"/>
  <text x="154" y="158" text-anchor="middle" font-family="${f}" font-size="16" font-weight="700" fill="#FBF6EA">标题卡片</text>
  <text x="154" y="180" text-anchor="middle" font-family="${f}" font-size="11" fill="#B7F0E4">x 84 · y 116</text>
  <rect x="300" y="116" width="170" height="92" rx="14" fill="#FFFDF7" stroke="#C9962E" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="385" y="158" text-anchor="middle" font-family="${f}" font-size="16" font-weight="700" fill="#1B2825">选中节点</text>
  <text x="385" y="180" text-anchor="middle" font-family="${f}" font-size="11" fill="#6B7A75">四角手柄可拖动缩放</text>
  ${handles}
  <line x1="224" y1="162" x2="300" y2="162" stroke="#9A6E1A" stroke-width="1.6"/>
  <path d="M232 156 L224 162 L232 168 Z" fill="#9A6E1A"/>
  <path d="M292 156 L300 162 L292 168 Z" fill="#9A6E1A"/>
  <rect x="236" y="172" width="62" height="20" rx="10" fill="#FBF0D6" stroke="#E7D3A6"/>
  <text x="267" y="186" text-anchor="middle" font-family="${f}" font-size="10" font-weight="700" fill="#9A6E1A">间距 76</text>
  <line x1="48" y1="92" x2="48" y2="332" stroke="#B9A98A" stroke-width="1.2" stroke-dasharray="4 4"/>
  <line x1="512" y1="92" x2="512" y2="332" stroke="#B9A98A" stroke-width="1.2" stroke-dasharray="4 4"/>
  <text x="26" y="88" font-family="${f}" font-size="10" fill="#9A8A6C">安全边距 96px</text>
  ${chips}
  <text x="24" y="360" font-family="${f}" font-size="11" fill="#9A8A6C">提示：靠近参考线自动吸附，按住 Alt 可临时忽略吸附；成组后子节点随组移动。</text>
</svg>`;
}

/** 原创 SVG ④：时间线与关键帧插画（700×260），入场片段 + 播放头 + 触发式片段 */
function buildTimelineSvg(): string {
  const f = SVG_FONT;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 260" width="700" height="260">
  <defs>
    <linearGradient id="tlBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16453D"/>
      <stop offset="1" stop-color="#0B2823"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="700" height="260" rx="20" fill="url(#tlBg)"/>
  <rect x="1.5" y="1.5" width="697" height="257" rx="19" fill="none" stroke="#C9962E" stroke-width="2.5" stroke-opacity="0.55"/>
  <rect x="20" y="18" width="5" height="36" rx="2.5" fill="#E8B84B"/>
  <text x="34" y="34" font-family="${SVG_SERIF}" font-size="19" font-weight="800" fill="#FBF6EA">时间线：动画片段与关键帧</text>
  <text x="34" y="53" font-family="${f}" font-size="11.5" fill="#CFE3DC">入场片段按 afterPrev 依次排布 · 播放头停在 1.2s</text>
  <text x="100" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">0s</text>
  <text x="214" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">0.5s</text>
  <text x="328" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">1.0s</text>
  <text x="442" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">1.5s</text>
  <text x="556" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">2.0s</text>
  <text x="668" y="75" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">2.5s</text>
  <line x1="100" y1="82" x2="670" y2="82" stroke="#2E6B60" stroke-width="1"/>
  <text x="88" y="112" text-anchor="end" font-family="${f}" font-size="12" font-weight="600" fill="#CFE3DC">标题</text>
  <rect x="100" y="96" width="570" height="24" rx="12" fill="#17453D"/>
  <rect x="100" y="96" width="150" height="24" rx="12" fill="#E8B84B"/>
  <text x="112" y="112" font-family="${f}" font-size="11" font-weight="700" fill="#1B2825">上浮进入 560ms</text>
  <text x="88" y="146" text-anchor="end" font-family="${f}" font-size="12" font-weight="600" fill="#CFE3DC">副标题</text>
  <rect x="100" y="130" width="570" height="24" rx="12" fill="#17453D"/>
  <rect x="254" y="130" width="120" height="24" rx="12" fill="#5FD3C4"/>
  <text x="266" y="146" font-family="${f}" font-size="11" font-weight="700" fill="#0C2A26">淡入 480ms</text>
  <text x="88" y="180" text-anchor="end" font-family="${f}" font-size="12" font-weight="600" fill="#CFE3DC">卡片组</text>
  <rect x="100" y="164" width="570" height="24" rx="12" fill="#17453D"/>
  <rect x="378" y="164" width="170" height="24" rx="12" fill="#C4553A"/>
  <text x="390" y="180" font-family="${f}" font-size="11" font-weight="700" fill="#FBF6EA">依次弹出 620ms</text>
  <line x1="350" y1="70" x2="350" y2="204" stroke="#FBF6EA" stroke-width="2"/>
  <circle cx="350" cy="70" r="5" fill="#FBF6EA"/>
  <rect x="316" y="56" width="58" height="22" rx="11" fill="#FBF6EA"/>
  <text x="345" y="71" text-anchor="middle" font-family="${f}" font-size="11" font-weight="700" fill="#1B2825">1.2s</text>
  <line x1="100" y1="216" x2="320" y2="216" stroke="#5FD3C4" stroke-width="1.6"/>
  <path d="M100 210 L106 216 L100 222 L94 216 Z" fill="#5FD3C4"/>
  <path d="M210 210 L216 216 L210 222 L204 216 Z" fill="#5FD3C4"/>
  <path d="M320 210 L326 216 L320 222 L314 216 Z" fill="#5FD3C4"/>
  <text x="100" y="242" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">0%</text>
  <text x="210" y="242" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">50%</text>
  <text x="320" y="242" text-anchor="middle" font-family="${f}" font-size="10" fill="#8FB0A8">100%</text>
  <text x="372" y="221" font-family="${f}" font-size="11" font-weight="600" fill="#CFE3DC">触发式片段：</text>
  <rect x="466" y="204" width="62" height="24" rx="12" fill="#1E564C" stroke="#5FD3C4"/>
  <text x="497" y="220" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">click</text>
  <rect x="538" y="204" width="66" height="24" rx="12" fill="#1E564C" stroke="#5FD3C4"/>
  <text x="571" y="220" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">hover</text>
  <rect x="614" y="204" width="72" height="24" rx="12" fill="#1E564C" stroke="#5FD3C4"/>
  <text x="650" y="220" text-anchor="middle" font-family="${f}" font-size="11" font-weight="600" fill="#B7F0E4">manual</text>
</svg>`;
}

/** 原创 SVG ⑤：预览到离线分发流程图（760×260） */
function buildExportSvg(): string {
  const f = SVG_FONT;
  const stations = [
    { x: 24, no: '①', title: '预览', sub: '与导出一致', tint: '#FBF0D6', accent: '#C9962E' },
    { x: 208, no: '②', title: '检查', sub: '交互·音效·对比度', tint: '#EAF4F1', accent: '#1D5C54' },
    { x: 392, no: '③', title: '导出', sub: '标题·控制条·备注', tint: '#FBEAE4', accent: '#C4553A' },
    { x: 576, no: '④', title: '分发', sub: 'U 盘·静态空间·iframe', tint: '#FBF0D6', accent: '#C9962E' },
  ]
    .map(
      (s) =>
        `<g><rect x="${s.x}" y="84" width="160" height="108" rx="16" fill="#FFFDF7" stroke="#DDD3BF" stroke-width="1.5"/><circle cx="${s.x + 34}" cy="116" r="18" fill="${s.tint}" stroke="${s.accent}" stroke-width="1.5"/><text x="${s.x + 34}" y="122" text-anchor="middle" font-family="${f}" font-size="15" font-weight="800" fill="${s.accent}">${s.no}</text><text x="${s.x + 62}" y="122" font-family="${SVG_SERIF}" font-size="20" font-weight="800" fill="#1B2825">${s.title}</text><text x="${s.x + 80}" y="158" text-anchor="middle" font-family="${f}" font-size="12" font-weight="600" fill="#3E4E4A">${s.sub}</text><rect x="${s.x + 28}" y="170" width="104" height="6" rx="3" fill="${s.tint}"/></g>`,
    )
    .join('');
  const arrows = [190, 374, 558]
    .map(
      (x) =>
        `<g><line x1="${x}" y1="138" x2="${x + 12}" y2="138" stroke="#C9962E" stroke-width="2.5"/><path d="M${x + 10} 132 L${x + 20} 138 L${x + 10} 144 Z" fill="#C9962E"/></g>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 260" width="760" height="260">
  <defs>
    <linearGradient id="exBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFDF7"/>
      <stop offset="1" stop-color="#F6F1E5"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="760" height="260" rx="20" fill="url(#exBg)"/>
  <rect x="1.5" y="1.5" width="757" height="257" rx="19" fill="none" stroke="#DDD3BF" stroke-width="3"/>
  <rect x="24" y="20" width="6" height="34" rx="3" fill="#C9962E"/>
  <text x="40" y="36" font-family="${SVG_SERIF}" font-size="21" font-weight="800" fill="#1B2825">从预览到离线分发</text>
  <text x="40" y="56" font-family="${f}" font-size="12" font-weight="500" fill="#6B7A75">导出对话框：设置选项 → 生成单个 HTML → 下载 / 嵌入 iframe</text>
  ${stations}
  ${arrows}
  <rect x="80" y="204" width="600" height="34" rx="17" fill="#123B34"/>
  <text x="380" y="226" text-anchor="middle" font-family="${f}" font-size="12.5" font-weight="600" fill="#F4B740">单个 HTML · 内联播放运行时 + 项目 JSON + Base64 素材</text>
  <text x="24" y="252" font-family="${f}" font-size="11" fill="#9A8A6C">离线可播放，无需服务器与网络；可拷贝到 U 盘、上传静态空间或嵌入任意网页。</text>
</svg>`;
}

/** 生成本模板内嵌的 5 张 SVG 图示与 3 段 WAV 提示音素材 */
function buildOnboardingAssets() {
  return [
    svgAsset({ id: 'onb-asset-cover', name: '封面·编辑器窗口插画.svg', svg: buildCoverSvg(), width: 840, height: 580 }),
    svgAsset({ id: 'onb-asset-map', name: '界面示意图·六个区域.svg', svg: buildMapSvg(), width: 960, height: 560 }),
    svgAsset({ id: 'onb-asset-align', name: '对齐与吸附示意图.svg', svg: buildAlignSvg(), width: 560, height: 380 }),
    svgAsset({ id: 'onb-asset-timeline', name: '时间线与关键帧插画.svg', svg: buildTimelineSvg(), width: 700, height: 260 }),
    svgAsset({ id: 'onb-asset-export', name: '预览到离线分发流程图.svg', svg: buildExportSvg(), width: 760, height: 260 }),
    chimeAsset({ id: 'onb-sfx-chime', name: '手册提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'onb-sfx-click', name: '点击反馈音.wav', variant: 'click' }),
    chimeAsset({ id: 'onb-sfx-success', name: '通关成功提示音.wav', variant: 'success' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'onb-cover',
    '编辑器入职',
    { type: 'gradient', color: '#0B2925', color2: '#17463D', angle: 135 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  // 背景装饰：同心圆环与暖金光晕
  const ring1 = box('onb-cv-ring1', 880, 80, 940, 940, '#000000', {
    kind: 'ellipse',
    name: '装饰外圆环',
    fillOpacity: 0,
    stroke: C.gold,
    strokeWidth: 2,
    opacity: 0.22,
  });
  animate(ring1, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  add(
    p,
    ring1,
    box('onb-cv-ring2', 1010, 210, 680, 680, '#000000', {
      kind: 'ellipse',
      name: '装饰内圆环',
      fillOpacity: 0,
      stroke: C.teal,
      strokeWidth: 2,
      opacity: 0.16,
    }),
    box('onb-cv-glow', 1020, 260, 660, 380, C.gold, { kind: 'ellipse', name: '暖金光晕', fillOpacity: 0.07 }),
  );

  // 顶部手册徽标
  const badge = box('onb-cv-badge', 96, 64, 346, 38, C.pineGlow, { stroke: C.gold, strokeWidth: 1.5, radius: 19, name: '手册徽标底块' });
  animate(badge, 'fadeIn', { delay: 40, duration: 360 });
  const badgeIcon = icon({ id: 'onb-cv-badge-ico', name: '书本图标', icon: 'book', x: 112, y: 72, width: 22, height: 22, color: C.goldBright, strokeWidth: 2 });
  const kicker = tx('onb-cv-kicker', 144, 69, 290, 28, '使用手册 · 功能演示', {
    name: '封面眉标',
    size: 16,
    weight: 700,
    color: C.goldBright,
    letterSpacing: 2,
    valign: 'middle',
    wrap: false,
  });
  animate(kicker, 'riseIn', { delay: 40, duration: 340 });
  add(p, badge, badgeIcon, kicker);

  // 标题区（封面标题 y≤120）
  const title = tx('onb-cv-title', 96, 118, 880, 196, '编辑器新手引导\n5 步做出第一个演示', {
    name: '封面主标题',
    size: 72,
    weight: 900,
    color: C.onDark,
    lineHeight: 1.28,
    family: SERIF_FONT,
    valign: 'middle',
  });
  animate(title, 'riseIn', { delay: 60, duration: 480 });
  const sub = tx('onb-cv-sub', 100, 330, 860, 40, '帧演工坊 · Pixi 低代码演示编辑器', {
    name: '封面副标题',
    size: 27,
    weight: 700,
    color: C.teal,
    valign: 'middle',
    wrap: false,
  });
  animate(sub, 'fadeIn', { delay: 60, duration: 340 });
  const desc = tx(
    'onb-cv-desc',
    100,
    386,
    760,
    114,
    '从模板库或空白项目出发，依次完成排版、动画、交互、预览与导出，亲手做出一个可离线播放的互动演示；手册里的每一页都能点、能试，跟着练一遍就能上手。',
    { name: '封面导语', size: 22, color: C.onDarkSoft, lineHeight: 1.7 },
  );
  animate(desc, 'riseIn', { delay: 60, duration: 380 });
  add(p, title, sub, desc);

  // 三项能力速览（分组节点）
  const statData = [
    { title: '21 类节点组件', sub: '内容与互动一站配齐' },
    { title: '16 种页面布局', sub: '起稿有现成版式' },
    { title: '15 种交互动作', sub: '事件 → 条件 → 动作' },
  ];
  const statChildren: SceneNode[] = [];
  statData.forEach((item, index) => {
    const relX = index * 272;
    statChildren.push(
      box(`onb-cv-stat${index + 1}-bg`, relX, 0, 256, 86, '#17453D', {
        stroke: '#2E6B60',
        strokeWidth: 1.5,
        radius: 16,
        name: `能力卡 ${index + 1} 底块`,
      }),
      tx(`onb-cv-stat${index + 1}-title`, relX + 20, 12, 216, 34, item.title, {
        name: `能力卡 ${index + 1} 标题`,
        size: 21,
        weight: 800,
        color: C.goldBright,
        valign: 'middle',
        wrap: false,
      }),
      tx(`onb-cv-stat${index + 1}-sub`, relX + 20, 48, 220, 26, item.sub, {
        name: `能力卡 ${index + 1} 说明`,
        size: 14,
        color: C.onDarkMuted,
        valign: 'middle',
        wrap: false,
      }),
    );
  });
  const stats = group(statChildren, { id: 'onb-cv-stats', name: '三项能力速览', x: 100, y: 516, width: 800, height: 86 });
  animate(stats, 'riseIn', { delay: 80, duration: 380 });
  add(p, stats);

  // 主操作区
  const start = actionBtn({
    id: 'onb-cv-start',
    name: '开始学习按钮',
    label: '开始学习',
    x: 100,
    y: 630,
    width: 270,
    height: 72,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'gold',
    fontSize: 25,
  });
  const sound = actionBtn({
    id: 'onb-cv-sound',
    name: '提示音按钮',
    label: '提示音',
    x: 386,
    y: 630,
    width: 206,
    height: 72,
    icon: 'music',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 21,
  });
  const full = actionBtn({
    id: 'onb-cv-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 608,
    y: 630,
    width: 222,
    height: 72,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 21,
  });
  animate(start, 'riseIn', { delay: 80, duration: 320 });
  animate(sound, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(full, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  add(p, start, sound, full);

  add(
    p,
    tx(
      'onb-cv-sound-state',
      100,
      712,
      830,
      26,
      '提示音开关：{{onb_sound}}（点击「提示音」按钮可开 / 关提示音，双击「全屏演示」直接试听内嵌提示音）',
      { name: '提示音状态', size: 15, color: C.onDarkMuted, valign: 'middle', wrap: false },
    ),
    tx(
      'onb-cv-hint',
      100,
      744,
      830,
      28,
      '按 1 直达界面总览 · 按 F 全屏 · 按 H 显示 / 收起本页快捷键提示 · 点击画布空白处收起提示与音频浮层',
      { name: '操作提示', size: 16, color: C.onDarkSoft, valign: 'middle', wrap: false },
    ),
    tx(
      'onb-cv-meta',
      100,
      778,
      830,
      28,
      '本课共 30 页，大约 58 分钟 · 适合首次使用的教师、培训师、演示制作者，以及需要带练的团队负责人与自学者',
      { name: '课时与适用人群', size: 16, color: C.onDarkMuted, valign: 'middle', wrap: false },
    ),
  );

  // 五步路线速览（分组节点）
  const roadLabels = ['01 选起点', '02 排版', '03 动画', '04 交互', '05 导出'];
  const roadChildren: SceneNode[] = [];
  roadLabels.forEach((label, index) => {
    const relX = index * 168;
    roadChildren.push(
      box(`onb-cv-road${index + 1}-bg`, relX, 0, 158, 62, '#143F38', {
        stroke: '#2A665C',
        strokeWidth: 1.5,
        radius: 12,
        name: `路线卡 ${index + 1} 底块`,
      }),
      tx(`onb-cv-road${index + 1}-txt`, relX, 0, 158, 62, label, {
        name: `路线卡 ${index + 1}`,
        size: 15,
        weight: 700,
        color: index === 0 ? C.goldBright : C.onDarkSoft,
        align: 'center',
        valign: 'middle',
        wrap: false,
      }),
    );
  });
  const road = group(roadChildren, { id: 'onb-cv-road', name: '五步路线速览', x: 100, y: 826, width: 830, height: 62 });
  add(p, road);
  add(
    p,
    tx(
      'onb-cv-assets',
      100,
      898,
      830,
      62,
      '本手册配套 5 张原创 SVG 图示与 3 段内嵌提示音，全部随模板内嵌，导出离线 HTML 时无需外部素材；五步路线在第 02–09 页，进阶三章在第 10–29 页，可按步骤逐页学习，示例数据均为教学演示，可放心替换。',
      { name: '内嵌素材说明', size: 16, color: C.onDarkMuted, lineHeight: 1.5 },
    ),
  );

  // 右侧封面插画与说明
  const tip = notice('onb-cv-tip', 984, 104, 840, 44, '快捷键：F 全屏 · 1 直达界面总览 · H 显示本页提示 · 点击画布空白处收起', {
    bg: '#17453D',
    color: C.onDark,
    size: 15,
    align: 'center',
    radius: 22,
  });
  const art = pic(
    'onb-cv-art',
    984,
    152,
    840,
    580,
    'onb-asset-cover',
    '封面插画：帧演工坊编辑器窗口，包含顶栏、工具轨、页面列表、画布选区、属性面板与底部时间线',
    '封面插画 · 编辑器窗口',
    { radius: 24, shadow: true },
  );
  animate(art, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  const caption = tx(
    'onb-cv-caption',
    984,
    740,
    840,
    28,
    '编辑器窗口插画：顶栏 · 工具轨 · 左侧面板 · 画布 · 属性面板 · 底部时间线六大区域，一图看清',
    { name: '插画说明', size: 15, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false },
  );
  const cardBg = box('onb-cv-card', 984, 786, 840, 112, '#17453D', { stroke: '#2E6B60', strokeWidth: 1.5, radius: 20, name: '手册说明卡底块' });
  const cardIcon = icon({ id: 'onb-cv-card-ico', name: '手册说明图标', icon: 'lightbulb', x: 1008, y: 806, width: 36, height: 36, color: C.goldBright, strokeWidth: 2 });
  const cardTitle = tx('onb-cv-card-title', 1056, 800, 740, 32, '手册怎么用：边点边学', {
    name: '手册说明标题',
    size: 21,
    weight: 800,
    color: C.goldBright,
    valign: 'middle',
    wrap: false,
  });
  const cardBody = tx(
    'onb-cv-card-body',
    1056,
    836,
    744,
    54,
    '每页都能点、能试：热点看说明、翻转卡看要点、选择与填空即时反馈；演讲者备注里写好了逐页讲稿，放映时按 N 即可查看；所有示例文案与数据均为教学演示。',
    { name: '手册说明正文', size: 16, color: C.onDarkSoft, lineHeight: 1.55 },
  );
  animate(cardBg, 'fadeIn', { delay: 80, duration: 360 });
  add(p, tip, art, caption, cardBg, cardIcon, cardTitle, cardBody);

  pageFooter(p, 'cv', '01', true);

  // 交互：开始学习 / 提示音 / 全屏 / 页面快捷键
  addPress(start);
  interact(start, 'click', [act.setVar('onb_started', 'yes'), act.goto('onb-overview')]);
  hoverTip(start, 'onb-cv-tip');

  addPress(sound);
  interact(sound, 'click', [
    act.toggleVar('onb_sound'),
    act.branch(when('onb_sound', 'eq', 'true'), [act.audio('onb-sfx-chime', false)], [act.stopAudio()]),
  ]);
  hoverTip(sound, 'onb-cv-tip');

  addPress(full);
  interact(full, 'click', [act.fullscreen(false)]);
  doubleAudio(full, 'onb-sfx-chime');
  hoverTip(full, 'onb-cv-tip');

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.setVar('onb_started', 'yes'), act.goto('onb-overview')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('onb-cv-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('onb-cv-tip', 'fade'), act.stopAudio()]);

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '欢迎来到《编辑器新手引导：5 步做出第一个演示》。这是一本可以边点边学的精装使用手册，我们要认识的工具是帧演工坊 Pixi 低代码演示编辑器：它把页面、文字、图表和互动题组装成演示，并能导出成一个可以离线播放的 HTML 文件。本课共 30 页，大约 58 分钟。五步路线之后还有三个进阶章节：效率加餐、互动工坊与转正考核。请看右侧的编辑器窗口插画：顶栏、工具轨、左侧面板、画布、属性面板和底部时间线一目了然。今天要完成五步路线：选起点、排版、动画、交互、导出。点击「开始学习」进入界面总览；也可以先点「提示音」听一下内嵌音效，或点「全屏演示」把画面铺满投影；按 1 直达总览、按 F 全屏、按 H 查看快捷键提示。',
    goal: '建立对本课五步路线与编辑器整体形态的第一印象，明确学习目标与操作入口。',
    points: [
      '工具定位：帧演工坊 Pixi 低代码演示编辑器，产出可编辑项目与单文件离线 HTML。',
      '五步路线：01 选起点、02 排版、03 动画、04 交互、05 导出；本课共 30 页约 58 分钟，另加 3 个进阶章节。',
      '封面插画：编辑器窗口由顶栏、工具轨、左侧面板、画布、属性面板与底部时间线组成。',
      '三个入口：开始学习进入下一页，提示音按钮开关内嵌 WAV，全屏演示铺满投影。',
    ],
    question: '本课要走完哪五步？封面右侧插画里，编辑器最下方的是什么区域？',
    answer: '五步是选起点、排版、动画、交互、导出；编辑器最下方是底部时间线，用来排布动画片段与关键帧。',
    operation: '点击「开始学习」进入界面总览；点击「提示音」开关提示音并观察下方文字变化；点击「全屏演示」或按 F 进入全屏；按 1 直达总览，按 H 显示快捷键提示，点击空白处收起提示。',
    transition: '进入编辑器之前，先把六个区域认全：下一页用一张界面示意图，带你逐个认识它们。',
    board: '口诀：选起点、排好版，动画交互跟着走，预览导出再交付。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 界面总览
function buildOverviewPage(): Page {
  const p = page(
    'onb-overview',
    '界面总览',
    { type: 'gradient', color: '#FBF7EC', color2: '#EFE6D3', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'ov', {
    num: '02 / 30',
    kicker: '02 · 先认识工作台',
    title: '编辑器界面总览：六个区域各司其职',
    lead: '编辑界面分为六个区域：顶栏、工具轨、左侧面板、画布、属性面板与底部时间线；点击红色热点查看说明，右侧标签页与柱状图帮助理解分工，让讲解更有条理。',
    shortcut: SHORTCUT_TIP,
  });

  // 界面示意图（960×560，与热点坐标一一对应）
  const map = pic(
    'onb-ov-map',
    SAFE_LEFT,
    198,
    960,
    560,
    'onb-asset-map',
    '编辑器界面示意图：顶栏、工具轨、左侧面板、画布、属性面板与底部时间线六个区域，画布上有选中节点和吸附参考线',
    '界面示意图 · 六个区域',
    { radius: 24, shadow: true },
  );
  animate(map, 'riseIn', { delay: 80, duration: 520 });
  add(p, map);

  const hotspots: { id: string; x: number; y: number; label: string; pos: 'left' | 'right' | 'top' | 'bottom'; tip: string; width: number }[] = [
    {
      id: 'onb-ov-hs-top',
      x: 694,
      y: 198,
      label: '顶栏',
      pos: 'right',
      width: 330,
      tip: '顶栏从左到右：返回项目库、项目名称、保存状态（自动保存到本机浏览器）、撤销 / 重做、查找替换、帮助与快捷键，以及设置、预览与导出 HTML。',
    },
    {
      id: 'onb-ov-hs-rail',
      x: 100,
      y: 306,
      label: '工具轨',
      pos: 'right',
      width: 330,
      tip: '最左工具轨提供文字、形状、组件、图标、图片五类插入入口；组件飞层内置 5 个示例组件，还能保存与插入「我的组件」。',
    },
    {
      id: 'onb-ov-hs-left',
      x: 208,
      y: 516,
      label: '左侧面板',
      pos: 'right',
      width: 330,
      tip: '左侧面板有页面、图层、素材三个标签：页面管理列表与 16 套版式入口；图层管理层级、显隐与锁定；素材存放图片与音频。',
    },
    {
      id: 'onb-ov-hs-canvas',
      x: 510,
      y: 426,
      label: '画布',
      pos: 'right',
      width: 320,
      tip: '画布按 1920×1080 等比缩放：拖动移动、Shift 多选、空白处框选；靠近参考线自动吸附，双击文字直接编辑。',
    },
    {
      id: 'onb-ov-hs-inspector',
      x: 890,
      y: 426,
      label: '属性面板',
      pos: 'right',
      width: 330,
      tip: '右侧属性面板随选中对象变化：位置尺寸、外观与滤镜、动画片段与关键帧、交互事件与动作都在这里配置。',
    },
    {
      id: 'onb-ov-hs-timeline',
      x: 554,
      y: 688,
      label: '底部时间线',
      pos: 'right',
      width: 340,
      tip: '底部时间线按节点排布入场片段：拖片段条改延迟，拖右侧手柄改时长；触发式片段在下方单独列出，点击即可预览。',
    },
  ];
  hotspots.forEach((item, index) => {
    const hs = hotspot({
      id: item.id,
      name: `热点 · ${item.label}`,
      x: item.x,
      y: item.y,
      width: 44,
      height: 44,
      label: item.label,
      tip: item.tip,
      color: C.coral,
      labelColor: C.ink,
      labelPosition: item.pos,
      pulse: true,
      tipWidth: item.width,
    });
    add(p, hs);
    interact(hs, 'click', [act.addVar('onb_tips', '1')]);
    if (index === 0) doubleAudio(hs, 'onb-sfx-click');
  });

  // 示意图下方：动态统计、自动提示与看图口诀
  add(
    p,
    tx(
      'onb-ov-summary',
      SAFE_LEFT,
      766,
      960,
      30,
      '已读提示 {{onb_tips}} 条（点热点自动累加） · 本页访问 {{onb_visits}} 次 · 开始学习：{{onb_started}} · 提示音：{{onb_sound}}',
      { name: '热点与状态动态文本', size: 17, weight: 600, color: C.body, valign: 'middle', wrap: false },
    ),
    notice(
      'onb-ov-tip',
      SAFE_LEFT,
      804,
      960,
      58,
      '小技巧：顶栏左侧实时显示保存状态，所有编辑自动保存到本机浏览器 IndexedDB，关闭重开后仍可继续编辑。',
      { bg: C.pine, color: C.onDark, size: 17, visible: false },
    ),
    tx(
      'onb-ov-formula',
      SAFE_LEFT,
      868,
      960,
      28,
      '看图口诀：顶栏管文件与放映，工具轨管插入，左侧面板管页面与素材，画布管摆放，右侧面板管属性，底部时间线管节奏。',
      { name: '看图口诀', size: 16, color: C.muted, valign: 'middle', wrap: false },
    ),
  );

  // 右侧：四大区域标签页
  const regionTabs = tabs({
    id: 'onb-ov-tabs',
    name: '四大区域标签页',
    x: 1096,
    y: 198,
    width: 728,
    height: 300,
    activeIndex: 0,
    items: [
      {
        id: 'onb-ov-tab1',
        label: '顶栏',
        icon: 'monitor',
        title: '顶栏：项目名、保存与放映入口',
        body: '左侧是返回项目库、项目名称与保存状态；中间是查找替换、历史版本与帮助；右侧依次是设置、预览与导出 HTML，放映前从这里开始。',
      },
      {
        id: 'onb-ov-tab2',
        label: '左侧面板',
        icon: 'pages',
        title: '左侧面板：页面、图层与素材',
        body: '「页面」支持新建、复制、排序与 16 套版式入口；「图层」管层级、显隐与锁定；「素材」存放图片和音频；组件飞层里还有我的组件。',
      },
      {
        id: 'onb-ov-tab3',
        label: '工具轨',
        icon: 'components',
        title: '工具轨与组件：插入 21 类节点',
        body: '工具轨按文字、形状、组件、图标、图片五类插入；组件飞层提供 5 个示例组件与「我的组件」，插入时自动重映射动画与交互。',
      },
      {
        id: 'onb-ov-tab4',
        label: '属性与时间线',
        icon: 'settings',
        title: '属性面板 + 底部时间线',
        body: '右侧属性面板调整位置、样式、动画与交互；底部时间线按节点排布入场片段，可拖延迟、改时长、看关键帧并按节点预览。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 16,
      fontSize: 16,
      titleSize: 20,
      tabSize: 16,
    },
  });
  animate(regionTabs, 'riseIn', { delay: 100, duration: 440 });
  add(p, regionTabs);

  // 右侧下方：各区操作占比示例柱状图
  const shareChart = chart({
    id: 'onb-ov-chart',
    name: '编辑时各区操作占比图',
    x: 1096,
    y: 512,
    width: 728,
    height: 310,
    chartType: 'bar',
    title: '编辑时各区操作占比（示例数据，%）',
    categories: ['顶栏', '左侧面板', '画布', '属性面板', '时间线'],
    series: [{ name: '操作占比', values: [10, 22, 36, 18, 14], color: C.pine }],
    options: {
      palette: [C.pine, C.goldBright, C.teal, C.coral],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 40,
      valueSuffix: '%',
      fontSize: 13,
      titleSize: 18,
      titleColor: C.ink,
      textColor: C.muted,
      axisColor: C.rule,
      gridColor: '#E8DFCC',
      barRadius: 8,
      background: C.card,
      radius: 18,
      padding: 18,
      legendPosition: 'bottom',
    },
  });
  animate(shareChart, 'chartReveal', { delay: 120, duration: 1000 });
  add(
    p,
    shareChart,
    tx(
      'onb-ov-chartcap',
      1096,
      830,
      728,
      66,
      '读图提示：一次典型编辑中，画布摆放与左侧面板选页调层合计约占 58%，是操作重心；属性面板与时间线各约 18% 与 14%，顶栏约 10%。以上为教学示例数据，仅用来说明操作分布，不代表实际统计。给新手的建议：先把画布与左侧面板用熟，再逐步加入动画与交互，操作占比会自然变化。',
      { name: '柱状图读图提示', size: 14, color: C.muted, lineHeight: 1.45 },
    ),
  );

  pageNav(p, 'ov', { hint: '点击示意图上的热点查看六个区域说明；右侧标签页可切换四大区域要点，按 H 显示快捷键提示，点击画布空白处收起提示。' });

  // 交互：pageEnter 自动提示编排 + 热点计数 + 基础快捷键
  interact(p, 'pageEnter', [
    act.addVar('onb_visits', '1'),
    act.wait(600),
    act.show('onb-ov-tip', 'rise'),
    act.wait(2800),
    act.hide('onb-ov-tip', 'fade'),
  ]);
  pageKeyBasics(p, 'ov', [act.hide('onb-ov-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '先别急着放内容，我们把编辑器认全。整个界面分六个区域：最上面是顶栏，负责项目名、保存状态、撤销重做、预览与导出；最左边是工具轨，用来插入文字、形状、组件、图标和图片；左侧面板有页面、图层、素材三个标签，页面面板里还能新建页面或插入 16 套版式；中间是画布，所见即所得；右侧是属性面板，位置、样式、动画与交互都在这里配置；最下方是底部时间线，用来排布入场动画片段和关键帧。请大家依次点击示意图上的六个红色热点，每点一次，下方的「已读提示」计数就会加一。请注意右侧柱状图是示例数据，用来说明一次典型编辑中，画布与左侧面板是操作最频繁的区域。',
    goal: '准确说出编辑器六个区域的名称、位置与主要职责，并知道每个区域对应哪些常用操作。',
    points: [
      '顶栏：项目名称、保存状态、撤销 / 重做、查找替换、帮助、设置、预览与导出 HTML。',
      '工具轨与左侧面板：工具轨插入五类节点；左侧面板管理页面、图层、素材与 16 套版式入口。',
      '画布与属性面板：画布负责摆放与框选，属性面板负责位置、样式、动画与交互配置。',
      '底部时间线：按节点排布入场片段，可拖延迟、改时长、预览触发式片段。',
      '右侧柱状图为示例数据；热点点击次数与本页访问次数会写入变量并实时显示。',
    ],
    question: '如果想把一个按钮放在页面最上层、并且给它加点击跳转，应该分别在哪个区域操作？',
    answer: '在左侧「图层」面板把它移到最上层；选中按钮后在右侧属性面板添加 click 事件与跳转页面动作。',
    operation: '依次点击六个红色热点查看说明；按 H 显示或收起快捷键提示；点击画布空白处收起提示；按 F 进入全屏；点击「下一页」进入第 1 步。',
    transition: '认全工具台之后，开始第 1 步：面对一个演示任务，我们应该从模板开始，还是从空白项目开始？',
    board: '六个区域口诀：顶栏管文件，左侧管素材，画布管摆放，右侧管属性，底部管时间。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 第 1 步：选择起点
function buildStep1Page(): Page {
  const p = page(
    'onb-step1',
    '第 1 步：选择起点',
    { type: 'gradient', color: '#FBF7EC', color2: '#EDE3CF', angle: 150 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  pageHeader(p, 's1', {
    num: '03 / 30',
    kicker: '第 1 步 · 起点决策',
    title: '从模板或空白开始：先选对起跑线',
    lead: '模板留好页面、动画与交互，适合快速替换内容；空白项目配 16 套页面布局，适合全新设计；已有 .plc.json 备份还能直接导入。先判断时间与版式要求，再动手，少走弯路。',
    shortcut: SHORTCUT_TIP,
  });

  // 五步路线步骤条（绑定变量 onb_step）
  const route = stepper({
    id: 'onb-s1-steps',
    name: '五步学习路线步骤条',
    x: SAFE_LEFT,
    y: 192,
    width: 1728,
    height: 104,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'onb_step',
    steps: [
      { id: 'onb-s1-step-a', title: '选起点', desc: '模板库或空白项目', icon: 'target' },
      { id: 'onb-s1-step-b', title: '排版', desc: '拖拽、对齐与图层', icon: 'alignLeft' },
      { id: 'onb-s1-step-c', title: '动画', desc: '时间线与关键帧', icon: 'play' },
      { id: 'onb-s1-step-d', title: '交互', desc: '事件、条件与动作', icon: 'cursor' },
      { id: 'onb-s1-step-e', title: '导出', desc: '预览并导出 HTML', icon: 'download' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 13,
      radius: 14,
    },
  });
  animate(route, 'riseIn', { delay: 80, duration: 420 });
  add(
    p,
    route,
    tx(
      'onb-s1-stepcap',
      SAFE_LEFT,
      302,
      904,
      24,
      '学习路线共 5 步：点击步骤条切换当前步骤，变量 onb_step 实时写入（当前值：{{onb_step}}），后续按路线展开。',
      { name: '步骤条说明', size: 15, color: C.muted, valign: 'middle', wrap: false },
    ),
  );

  // 左侧：场景与起点配对
  const startMatch = matching({
    id: 'onb-s1-match',
    name: '起稿场景与起点配对',
    x: SAFE_LEFT,
    y: 334,
    width: 904,
    height: 340,
    prompt: '把「起稿场景」与「更合适的起点」连线配对',
    leftTitle: '遇到的场景',
    rightTitle: '更合适的起点',
    pairs: [
      { id: 'onb-s1-pair-1', left: '明早就要上课', right: '选现成模板，先改文案' },
      { id: 'onb-s1-pair-2', left: '固定品牌版式汇报', right: '空白项目 + 页面布局' },
      { id: 'onb-s1-pair-3', left: '想边拆边学配置', right: '复制模板的一页来研究' },
      { id: 'onb-s1-pair-4', left: '已有 .plc.json 备份', right: '首页导入项目继续编辑' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'onb_match_start',
    explanation:
      '第一次上手先跑通流程：应急选模板，统一版式用空白项目加页面布局，学习配置就拆开模板，已有备份直接导入继续编辑。',
    correctText: '配对正确！起稿方式选对了。',
    wrongText: '再想想：先看时间与版式要求，再决定起点。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.paper,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 17,
      radius: 14,
    },
  });
  animate(startMatch, 'riseIn', { delay: 100, duration: 420 });
  add(p, startMatch);

  // 左下：翻转卡 + 空白起稿说明卡
  const flip1 = flip({
    id: 'onb-s1-flip1',
    name: '翻转卡 · 模板起稿',
    x: SAFE_LEFT,
    y: 680,
    width: 442,
    height: 216,
    radius: 18,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '模板起稿',
      body: '适合急用：自带页面、动画与交互，替换文案和数据即可复用。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '模板起稿小贴士',
      body: '先用顶栏「模板快速改造」批量替换文案，再用 Ctrl+F 查找替换零散文字。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flip1, 'riseIn', { delay: 100, duration: 360 });
  add(p, flip1);

  const startCardBg = box('onb-s1-card-bg', 558, 680, 442, 216, C.card, {
    stroke: C.rule,
    strokeWidth: 1.5,
    radius: 18,
    shadow: true,
    name: '空白起稿说明卡底块',
  });
  const startCardBar = box('onb-s1-card-bar', 582, 692, 40, 5, C.gold, { radius: 2.5, name: '空白起稿说明卡装饰条' });
  const startCardTitle = tx('onb-s1-card-title', 582, 706, 394, 30, '空白起稿与导入', {
    name: '空白起稿说明卡标题',
    size: 20,
    weight: 800,
    color: C.ink,
    valign: 'middle',
    wrap: false,
  });
  const startCardBody = tx(
    'onb-s1-card-body',
    582,
    742,
    394,
    142,
    '空白项目：从零开始，用 16 套页面布局起稿，按「内容 → 动画 → 交互」顺序搭建，返工最少。\n已有备份：在首页导入 .plc.json（或直接拖放）继续编辑，适合换设备与版本归档。\n学习建议：先拆开模板的一页研究配置，再改自己的内容。\n提醒：先跑通再优化，是新手最稳的节奏。',
    { name: '空白起稿说明卡正文', size: 15, color: C.body, lineHeight: 1.55 },
  );
  animate(startCardBg, 'riseIn', { delay: 100, duration: 360 });
  add(p, startCardBg, startCardBar, startCardTitle, startCardBody);

  // 右侧：起点选择选择题
  const pickQuiz = quiz({
    id: 'onb-s1-quiz',
    name: '起点判断选择题',
    x: 1028,
    y: 310,
    width: 796,
    height: 500,
    prefix: '随堂选择 · 起点判断',
    question: '离交付只剩一天，手头有一套结构接近的模板，你会怎么开始？',
    options: [
      { id: 'onb-s1-opt1', text: '从空白项目开始，逐页搭结构', correct: false },
      { id: 'onb-s1-opt2', text: '用模板创建，先替换文案与数据', correct: true },
      { id: 'onb-s1-opt3', text: '复制模板的每一页到空白项目', correct: false },
      { id: 'onb-s1-opt4', text: '只改封面，内页保持原样', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'onb_pick',
    explanation: '时间紧、结构接近时，用模板创建后批量替换文案与数据最快；空白项目更适合结构全新、要统一版式的情况。',
    correctText: '对了！先跑通再优化，是新手最稳的节奏。',
    wrongText: '再想想：时间只剩一天，哪种起点返工最少？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(pickQuiz, 'riseIn', { delay: 100, duration: 420 });
  add(p, pickQuiz);

  // 结果条 + 起稿提示按钮 + 隐藏提示
  add(
    p,
    box('onb-s1-bar-bg', 1028, 816, 796, 80, C.pine, { radius: 16, name: '起稿结果条底块' }),
    tx(
      'onb-s1-bar-txt',
      1050,
      822,
      520,
      68,
      '起稿结果：{{onb_pick}}\n下一步：进入第 2 步，把内容摆上画布并排整齐。\n点「起稿提示」看模板与空白的选用建议。',
      {
        name: '起稿结果动态文本',
        size: 16,
        weight: 600,
        color: C.onDark,
        lineHeight: 1.4,
        valign: 'middle',
      },
    ),
  );
  const helpBtn = actionBtn({
    id: 'onb-s1-help',
    name: '起稿提示按钮',
    label: '起稿提示',
    x: 1584,
    y: 828,
    width: 224,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 19,
  });
  add(p, helpBtn);
  add(
    p,
    notice('onb-s1-tip', 1028, 196, 796, 56, '提示：拿不准就先用模板跑通一遍，再决定是否换成空白项目；先完成再完美。', {
      bg: C.goldSoft,
      color: C.ink,
      size: 16,
      visible: false,
    }),
  );

  pageNav(p, 's1', { hint: '配对、选择与翻转卡都能直接操作；完成配对后点「起稿提示」查看建议，再点下一页进入第 2 步排版。' });

  // 交互：起稿提示按钮 + 基础快捷键
  addPress(helpBtn);
  interact(helpBtn, 'click', [act.toggle('onb-s1-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(helpBtn, 'onb-sfx-chime');
  hoverTip(helpBtn, 'onb-s1-tip');
  pageKeyBasics(p, 's1', [act.hide('onb-s1-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 1 步是选起点。打开帧演工坊后，你会看到首页的模板库和「新建空白项目」两个入口。怎么选？先看时间与版式要求：如果明天就要上课、手头有结构接近的模板，就用模板创建，再用顶栏的「模板快速改造」批量替换文案；如果想要统一的品牌版式或完全不同的结构，就新建空白项目，再用左侧页面面板的 16 套页面布局起稿。请大家先完成左边四组连线：明早就要上课对应现成模板，固定品牌版式对应空白项目加页面布局，想边拆边学就复制模板的一页来研究，已有 .plc.json 备份就在首页导入继续编辑。再点开两张翻转卡看小贴士，然后回答右边的选择题。顶部步骤条就是本课的五步路线，点击不同步骤，绑定的变量 onb_step 会实时更新。',
    goal: '能够根据时间、版式与学习目的，在模板库与空白项目之间做出合理选择，并了解导入既有项目的方式。',
    points: [
      '模板库：自带页面、动画与交互，先用「模板快速改造」批量替换文案，再用 Ctrl+F 处理零散文字。',
      '空白项目：配合 16 套页面布局起稿，适合统一版式与全新结构，建议按内容 → 动画 → 交互的顺序搭建。',
      '已有备份：首页支持导入 .plc.json 项目文件继续编辑，也可以拖放导入。',
      '步骤条绑定变量 onb_step：点击步骤会写入索引 0–4，动态文本实时显示当前值。',
    ],
    question: '为什么「先跑通再优化」比一开始就追求完美更适合新手？',
    answer: '先用模板或简单结构走通「替换 → 预览 → 导出」全流程，能尽早发现素材、交互与导出问题，后续再优化内容与动效，返工更少。',
    operation: '点击步骤条切换学习步骤并观察变量文本；完成左侧连线配对；点击两张翻转卡查看小贴士；回答右侧选择题；点击「起稿提示」查看建议，双击可试听提示音。',
    transition: '起点选好之后，进入第 2 步：把文字、图片和卡片摆到画布上，并把它们排得整齐耐看。',
    board: '起稿口诀：急用选模板，统一用布局；学习拆模板，备份直接导。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 第 2 步：拖拽排版与图层
function buildStep2Page(): Page {
  const p = page(
    'onb-step2',
    '第 2 步：拖拽排版与图层',
    { type: 'gradient', color: '#FBF7EC', color2: '#EFE5D0', angle: 160 },
    { type: 'zoom', duration: 480, easing: 'easeOutCubic' },
  );

  pageHeader(p, 's2', {
    num: '04 / 30',
    kicker: '第 2 步 · 排版与图层',
    title: '拖拽排版与图层：把内容摆得整齐耐看',
    lead: '拖动节点改位置，按住 Shift 多选、空白处框选；用对齐、分布、吸附参考线与图层层级整理版面，成组后还能整体移动，所有数值都能在右侧属性面板里微调。',
    shortcut: SHORTCUT_TIP,
  });

  // 左侧：学习进度条 + 重置按钮
  add(
    p,
    tx('onb-s2-prog-label', SAFE_LEFT, 196, 470, 28, '学习进度：第 2 步 / 共 5 步（40%）', {
      name: '进度说明',
      size: 16,
      weight: 600,
      color: C.ink,
      valign: 'middle',
      wrap: false,
    }),
  );
  const stepProgress = progress({
    id: 'onb-s2-progress',
    name: '学习进度条',
    x: SAFE_LEFT,
    y: 230,
    width: 520,
    height: 24,
    value: 40,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.pine,
    fillColor2: C.teal,
    radius: 12,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 15,
    labelPosition: 'right',
  });
  animate(stepProgress, 'barFill', { delay: 80, duration: 1000 });
  add(p, stepProgress);
  const resetBtn = actionBtn({
    id: 'onb-s2-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 636,
    y: 198,
    width: 160,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  add(p, resetBtn);
  add(
    p,
    tx(
      'onb-s2-goal',
      SAFE_LEFT,
      258,
      700,
      24,
      '排版目标：同类元素对齐、间距一致、层级清晰、安全边距足够；先骨架、后装饰，数值可在属性面板精调。',
      { name: '排版目标提示', size: 15, weight: 600, color: C.goldDark, valign: 'middle', wrap: false },
    ),
  );

  // 对齐与吸附示意图 + 4 个热点
  const alignArt = pic(
    'onb-s2-art',
    96,
    286,
    700,
    475,
    'onb-asset-align',
    '对齐与吸附示意图：标题卡片与选中节点在金色参考线下顶对齐，选中框带四角手柄，底部列出左对齐、水平居中、垂直分布与 Ctrl+G 成组',
    '对齐与吸附示意图',
    { radius: 20, shadow: true },
  );
  animate(alignArt, 'riseIn', { delay: 100, duration: 480 });
  add(p, alignArt);

  const alignHotspots: { id: string; x: number; y: number; label: string; pos: 'left' | 'right' | 'top' | 'bottom'; tip: string; width: number }[] = [
    {
      id: 'onb-s2-hs-snap',
      x: 705,
      y: 377,
      label: '吸附与对齐',
      pos: 'bottom',
      width: 330,
      tip: '拖动节点靠近中线、边线或相邻元素时会浮现金色吸附参考线；按住 Alt 可临时忽略吸附，属性面板还能一键对齐与等距分布。',
    },
    {
      id: 'onb-s2-hs-select',
      x: 555,
      y: 466,
      label: '选中与多选',
      pos: 'right',
      width: 320,
      tip: '单击选中节点，按住 Shift 连续多选，在画布空白处拖动可框选；选中后右侧属性面板切换为节点属性、动画与交互。',
    },
    {
      id: 'onb-s2-hs-dist',
      x: 485,
      y: 660,
      label: '对齐与分布',
      pos: 'bottom',
      width: 330,
      tip: '同一行用顶对齐或垂直居中，同一列用左对齐或水平居中；多个元素用水平分布 / 垂直分布一键等距，配合吸附线校准边距。',
    },
    {
      id: 'onb-s2-hs-group',
      x: 639,
      y: 660,
      label: '分组与图层',
      pos: 'right',
      width: 330,
      tip: '选中多个顶层元素按 Ctrl+G 成组，组内子节点随组移动；左侧「图层」面板可上移、下移、置顶、置底，也能隐藏或锁定。',
    },
  ];
  alignHotspots.forEach((item, index) => {
    const hs = hotspot({
      id: item.id,
      name: `热点 · ${item.label}`,
      x: item.x,
      y: item.y,
      width: 44,
      height: 44,
      label: item.label,
      tip: item.tip,
      color: C.coral,
      labelColor: C.ink,
      labelPosition: item.pos,
      pulse: true,
      tipWidth: item.width,
    });
    add(p, hs);
    interact(hs, 'click', [act.addVar('onb_tips', '1')]);
    if (index === 3) doubleAudio(hs, 'onb-sfx-click');
  });

  add(
    p,
    tx('onb-s2-artcap', 96, 766, 700, 26, '示意图：拖动卡片出现金色吸附线；选中后可在属性面板一键对齐、分布，并在图层面板调整层级。', {
      name: '对齐示意图说明',
      size: 15,
      color: C.muted,
      valign: 'middle',
      wrap: false,
    }),
    box('onb-s2-tip-bg', 96, 796, 700, 100, C.goldSoft, { stroke: C.goldLine, strokeWidth: 1.5, radius: 16, name: '排版建议底块' }),
    tx(
      'onb-s2-tip-txt',
      118,
      804,
      660,
      88,
      '排版顺序建议：先定安全边距（左右 96px），再摆主标题与主体卡片，最后补标签与装饰；每加一类元素就对齐一次，避免越摆越乱；完成后切到预览确认小屏也清楚，必要时放大字号或精简装饰，并检查有没有元素超出安全区，最后整体复看一遍，确保无误。',
      { name: '排版建议正文', size: 16, color: C.ink, lineHeight: 1.6 },
    ),
  );

  // 右侧：属性名填空
  const attrBlank = fillBlank({
    id: 'onb-s2-blank',
    name: '属性面板速记填空',
    x: 876,
    y: 198,
    width: 948,
    height: 420,
    prefix: '随堂填空 · 属性面板速记',
    question: '选中节点后，位置、大小、层级与多选都有对应的入口，请把空位填完整。',
    blanks: [
      { id: 'onb-s2-b1', label: '控制左右位置的属性（英文）', placeholder: '如 X', answers: ['X', 'x'], width: 110 },
      { id: 'onb-s2-b2', label: '控制上下位置的属性（英文）', placeholder: '如 Y', answers: ['Y', 'y'], width: 110 },
      { id: 'onb-s2-b3', label: '调整元素前后层级的面板', placeholder: '面板名称', answers: ['图层', '图层面板', '图层树'], width: 140 },
      { id: 'onb-s2-b4', label: '多选节点时按住的按键', placeholder: '按键名', answers: ['Shift', 'shift'], width: 120 },
    ],
    explanation: 'X / Y 是节点左上角坐标；图层顺序在左侧「图层」面板调整；按住 Shift 多选后可一起移动、对齐或按 Ctrl+G 成组。',
    correctText: '全部正确！位置与层级都记牢了。',
    wrongText: '还有空不对，回到属性面板与图层面板再看看。',
    variableName: 'onb_blank',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: C.card,
      inputBorder: '#C9BFA9',
      focusColor: C.pine,
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 21,
      radius: 14,
    },
  });
  animate(attrBlank, 'riseIn', { delay: 100, duration: 420 });
  add(p, attrBlank);

  // 右侧：排版技巧两张翻转卡
  const tipFlip1 = flip({
    id: 'onb-s2-flip1',
    name: '翻转卡 · 先骨架后装饰',
    x: 876,
    y: 634,
    width: 466,
    height: 262,
    radius: 18,
    titleSize: 23,
    bodySize: 15,
    hint: '点击翻转',
    front: {
      title: '先骨架，后装饰',
      body: '先摆大标题与主体卡片并对齐到网格，再补小标签与装饰线；同类元素用「水平分布」一键等距。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '对齐与分布怎么选',
      body: '同一行 → 顶对齐 / 垂直居中；同一列 → 左对齐 / 水平居中；多个元素等距 → 水平分布或垂直分布。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const tipFlip2 = flip({
    id: 'onb-s2-flip2',
    name: '翻转卡 · 层级与锁定',
    x: 1358,
    y: 634,
    width: 466,
    height: 262,
    radius: 18,
    titleSize: 23,
    bodySize: 15,
    hint: '点击翻转',
    front: {
      title: '层级与锁定',
      body: '背景和装饰放最下层并锁定；卡片、图表放中间；按钮与热点放最上层，避免被遮挡或误点。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '分组 Ctrl+G',
      body: '选中多个顶层元素按 Ctrl+G 成组；组内子节点跟随组移动，选中组可在属性面板整体改坐标、透明度与动画。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(tipFlip1, 'riseIn', { delay: 100, duration: 380 });
  animate(tipFlip2, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  add(p, tipFlip1, tipFlip2);

  pageNav(p, 's2', { hint: '拖动示意图上的热点看说明，点击「重置本页」可清空作答；完成右侧填空并翻转两张技巧卡，再点下一页进入第 3 步动画。' });

  // 交互：重置本页（resetPage）+ 基础快捷键
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.resetPage(), act.audio('onb-sfx-click', false)]);
  doubleAudio(resetBtn, 'onb-sfx-chime');
  pageKeyBasics(p, 's2');

  richNotes(p, {
    minutes: 2,
    script:
      '第 2 步是把内容摆上画布。选中一个节点，右侧属性面板里的 X 和 Y 就是它左上角的坐标，宽和高决定大小。摆放时请记住两个习惯：第一，先摆大结构再补小装饰，先让标题和主体卡片对齐到网格，再用「水平分布」把同类元素等距排开；第二，拖动节点靠近中线或相邻边缘时会出现金色吸附参考线，按住 Alt 可以临时忽略吸附。层级问题在左侧「图层」面板解决：背景放最下层并锁定，按钮和热点放最上层。按住 Shift 可以连续多选，框选空白处也能选中多个元素，选中后按 Ctrl+G 成组，组内子节点会跟着组一起移动。请大家先点和拖动四个热点，再完成右侧的四空填空，最后翻开两张排版技巧卡。',
    goal: '掌握节点选中、多选、对齐、分布、吸附、层级与成组等排版操作，并能准确说出 X / Y 与图层面板的作用。',
    points: [
      '位置与尺寸：属性面板的 X、Y 控制左上角坐标，宽和高控制大小，四角手柄可直接缩放。',
      '选中方式：单击选中、Shift 连续多选、画布空白处拖动框选；选中后属性面板随之切换。',
      '对齐与分布：同行顶对齐 / 垂直居中，同列左对齐 / 水平居中，多个元素用水平或垂直分布等距。',
      '吸附参考线：靠近中线与相邻边缘自动吸附，按住 Alt 临时忽略；安全边距建议左右 96px。',
      '图层与分组：图层面板调层级、显隐与锁定；Ctrl+G 成组后子节点随组移动。',
    ],
    question: '为什么建议把背景和装饰放在最下层并锁定？',
    answer: '避免拖拽主体内容时误选或误移背景，也防止装饰遮住文字、按钮与热点；锁定后仍可在图层面板解锁编辑。',
    operation: '点击四个红色热点查看说明；在右侧填空输入 X、Y、图层、Shift 后点「提交检查」；翻转两张技巧卡；点击「重置本页」清空本页作答；按 F 全屏、按 H 查看提示。',
    transition: '版面摆整齐之后，下一步是让画面动起来：第 3 步用底部时间线给节点添加入场与强调动画。',
    board: '排版口诀：先骨架、后装饰；先对齐、再分布；背景锁底层，按钮放顶层。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 第 3 步：用时间线添加动画
function buildStep3Page(): Page {
  const p = page(
    'onb-step3',
    '第 3 步：用时间线添加动画',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 150 },
    { type: 'circle', duration: 520, easing: 'easeInOutCubic' },
  );

  pageHeader(p, 's3', {
    num: '05 / 30',
    kicker: '第 3 步 · 动画与节奏',
    title: '用时间线添加动画：让画面有节奏',
    lead: '底部时间线按节点排布入场片段：拖片段改延迟、拖右侧手柄改时长；触发式片段单独列出，点击即可预览，动画面板还能按 0%–100% 拖动关键帧，让节奏更细腻。',
    shortcut: SHORTCUT_TIP,
  });

  const animSteps = stepper({
    id: 'onb-s3-steps',
    name: '动画制作四步步骤条',
    x: SAFE_LEFT,
    y: 192,
    width: 1728,
    height: 104,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'onb_anim_step',
    steps: [
      { id: 'onb-s3-st-a', title: '选中节点', desc: '在画布或图层选中对象', icon: 'cursor' },
      { id: 'onb-s3-st-b', title: '添加片段', desc: '从预设库挑选动画', icon: 'plus' },
      { id: 'onb-s3-st-c', title: '调整时序', desc: '改延迟、时长与缓动', icon: 'clock' },
      { id: 'onb-s3-st-d', title: '试播检查', desc: '播放时间线核对节奏', icon: 'play' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 13,
      radius: 14,
    },
  });
  animate(animSteps, 'riseIn', { delay: 80, duration: 420 });
  add(p, animSteps);

  // 左侧：三类动画标签页
  const animTabs = tabs({
    id: 'onb-s3-tabs',
    name: '动画类型标签页',
    x: SAFE_LEFT,
    y: 312,
    width: 844,
    height: 266,
    activeIndex: 0,
    items: [
      {
        id: 'onb-s3-tab1',
        label: '入场',
        icon: 'play',
        title: '入场：先来后到，自动接续',
        body: '页面第一个入场片段用「固定延迟」delay 0 起步；后续片段设为 afterPrev 自动接在上一段之后（默认间隔 80ms），或 withPrev 同时开始。',
      },
      {
        id: 'onb-s3-tab2',
        label: '强调',
        icon: 'zap',
        title: '强调：点击、悬停或手动触发',
        body: '脉冲、摇晃、弹性放大可设为 click / hover / manual 触发；manual 片段由交互动作「播放动画」调用，适合按钮反馈与分步揭示。',
      },
      {
        id: 'onb-s3-tab3',
        label: '循环',
        icon: 'refresh',
        title: '循环：repeat = -1 持续播放',
        body: '漂浮、呼吸、旋转等循环片段把重复次数设为 -1，配合 yoyo 往复更有呼吸感；离开页面前记得用「停止动画」收尾。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 21,
      tabSize: 17,
    },
  });
  animate(animTabs, 'riseIn', { delay: 80, duration: 420 });
  add(p, animTabs);

  // 左侧：时间线插画 + 3 个热点
  const timelineArt = pic(
    'onb-s3-art',
    96,
    588,
    700,
    260,
    'onb-asset-timeline',
    '时间线与关键帧插画：标题、副标题、卡片组三条入场片段依次排布，播放头停在 1.2 秒，下方是 0%–100% 关键帧刻度与 click、hover、manual 触发式片段',
    '时间线与关键帧插画',
    { radius: 20, shadow: true },
  );
  animate(timelineArt, 'riseIn', { delay: 100, duration: 480 });
  add(p, timelineArt);

  const tlHotspots: { id: string; x: number; y: number; label: string; pos: 'left' | 'right' | 'top' | 'bottom'; tip: string; width: number }[] = [
    {
      id: 'onb-s3-hs-play',
      x: 424,
      y: 684,
      label: '播放头与片段条',
      pos: 'right',
      width: 330,
      tip: '时间线上每个条是一个动画片段：左缘是延迟起点，条宽是时长；拖动条体改延迟，拖右侧手柄改时长，播放头指示当前播放位置。',
    },
    {
      id: 'onb-s3-hs-key',
      x: 284,
      y: 782,
      label: '关键帧',
      pos: 'left',
      width: 320,
      tip: '在动画面板按 0%–100% 时间刻度拖动关键帧标记，方向键可微调（普通 0.01、Shift 0.05），点击空白处按位置添加关键帧，最多 12 帧。',
    },
    {
      id: 'onb-s3-hs-trigger',
      x: 659,
      y: 785,
      label: '触发式片段',
      pos: 'right',
      width: 320,
      tip: 'click / hover / manual 触发的片段单独列在下方，点击即可在画布上预览；它们不占用入场时间轴，由事件或动作唤起。',
    },
  ];
  tlHotspots.forEach((item, index) => {
    const hs = hotspot({
      id: item.id,
      name: `热点 · ${item.label}`,
      x: item.x,
      y: item.y,
      width: 44,
      height: 44,
      label: item.label,
      tip: item.tip,
      color: C.coral,
      labelColor: C.ink,
      labelPosition: item.pos,
      pulse: true,
      tipWidth: item.width,
    });
    add(p, hs);
    interact(hs, 'click', [act.addVar('onb_tips', '1')]);
    if (index === 0) doubleAudio(hs, 'onb-sfx-click');
  });

  add(
    p,
    tx(
      'onb-s3-artcap',
      96,
      856,
      820,
      42,
      '示意图：入场片段按 afterPrev 依次排布，播放头停在 1.2s；拖片段条改延迟、拖右侧手柄改时长，点击片段可预览。\n当前动画步骤索引 {{onb_anim_step}}，切换顶部步骤条可实时更新，触发式片段单独列在时间线下方，可逐条预览并核对节奏。',
      { name: '时间线示意图说明', size: 14, color: C.muted, lineHeight: 1.45 },
    ),
  );

  // 右侧：时长滑块 + 动态文本 + 按钮组 + 动画片段 JSON
  const durSlider = slider({
    id: 'onb-s3-slider',
    name: '入场动画时长滑块',
    x: 980,
    y: 312,
    width: 844,
    height: 112,
    label: '入场动画时长（毫秒）',
    min: 200,
    max: 1200,
    step: 40,
    value: 560,
    unit: 'ms',
    decimals: 0,
    showValue: true,
    variableName: 'onb_duration',
    syncFromVariable: false,
    trackColor: C.track,
    fillColor: C.pine,
    thumbColor: C.goldBright,
    textColor: C.ink,
    fontSize: 18,
  });
  animate(durSlider, 'riseIn', { delay: 100, duration: 420 });
  add(
    p,
    durSlider,
    tx(
      'onb-s3-dyn',
      980,
      430,
      844,
      54,
      '当前时长：{{onb_duration}} 毫秒 · 节奏建议：{{onb_pace}}\n参考区间：入场 480–640ms · 强调 300–500ms · 循环 1800–3000ms',
      { name: '时长与节奏动态文本', size: 16, weight: 600, color: C.ink, lineHeight: 1.6 },
    ),
  );

  const judgeBtn = actionBtn({
    id: 'onb-s3-judge',
    name: '给出节奏建议按钮',
    label: '给出节奏建议',
    x: 980,
    y: 492,
    width: 236,
    height: 52,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const previewBtn = actionBtn({
    id: 'onb-s3-preview',
    name: '预览强调片段按钮',
    label: '预览强调片段',
    x: 1232,
    y: 492,
    width: 206,
    height: 52,
    icon: 'play',
    iconPosition: 'left',
    tone: 'pine',
    fontSize: 18,
  });
  const stopBtn = actionBtn({
    id: 'onb-s3-stop',
    name: '停止片段按钮',
    label: '停止片段',
    x: 1454,
    y: 492,
    width: 170,
    height: 52,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  const demo = box('onb-s3-demo', 1640, 492, 184, 52, C.goldSoft, {
    stroke: C.gold,
    strokeWidth: 1.5,
    radius: 26,
    name: '动画样张底块',
  });
  const demoClip = animate(demo, 'pop', { trigger: 'manual', duration: 520 });
  const demoTxt = tx('onb-s3-demo-txt', 1640, 492, 184, 52, '动画样张', {
    name: '动画样张文字',
    size: 17,
    weight: 700,
    color: C.goldDark,
    align: 'center',
    valign: 'middle',
    wrap: false,
  });
  add(p, judgeBtn, previewBtn, stopBtn, demo, demoTxt);

  const clipJson = [
    '{',
    '  "name": "标题上浮", "trigger": "enter",',
    '  "startMode": "afterPrev", "delay": 80,',
    '  "duration": 560, "easing": "easeOutCubic",',
    '  "keyframes": [',
    '    { "time": 0, "props": { "opacity": 0, "y": 44 } },',
    '    { "time": 1, "props": { "opacity": 1, "y": 0 } }',
    '  ]',
    '}',
  ].join('\n');
  const clipBlock = codeBlock({
    id: 'onb-s3-code',
    name: '动画片段配置代码块',
    x: 980,
    y: 552,
    width: 844,
    height: 248,
    language: 'json',
    filename: 'clip-title.json',
    code: clipJson,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4, 5],
    style: {
      background: '#0E312C',
      headerBg: '#143F38',
      headerColor: '#B7F0E4',
      textColor: '#EAF3EF',
      lineNumberColor: '#5B7C73',
      accent: C.goldBright,
      fontSize: 13,
      lineHeight: 1.45,
      radius: 16,
      padding: 16,
    },
  });
  animate(clipBlock, 'riseIn', { delay: 100, duration: 420 });
  add(p, clipBlock);

  add(
    p,
    box('onb-s3-tip-bg', 980, 806, 844, 90, C.pineDeep, { radius: 18, name: '节奏建议底块', visible: false }),
    tx(
      'onb-s3-tip-txt',
      1004,
      810,
      796,
      80,
      '节奏建议：{{onb_pace}}。\n参考区间：入场 480–640ms · 强调 300–500ms · 循环 1800–3000ms。\n点击「给出节奏建议」按当前时长分支，并写入变量 onb_pace。',
      { name: '节奏建议文本', size: 17, color: C.onDark, lineHeight: 1.55, valign: 'middle', visible: false },
    ),
  );

  pageNav(p, 's3', { hint: '拖动滑块观察动态文本变化；点击「给出节奏建议」触发条件分支；点击热点查看时间线说明，点「预览强调片段」看样张弹出。' });

  // 交互：节奏建议（branch + wait 语义示例）、播放 / 停止片段、标签与按钮反馈
  addPress(judgeBtn);
  interact(judgeBtn, 'click', [
    act.branch(
      when('onb_duration', 'gte', '800'),
      [act.setVar('onb_pace', '舒缓，900ms 以上只留给主视觉')],
      [act.setVar('onb_pace', '利落，560ms 左右适合内容密集页')],
    ),
    act.show('onb-s3-tip-bg', 'rise'),
    act.show('onb-s3-tip-txt', 'rise'),
    act.audio('onb-sfx-click', false),
  ]);

  addPress(previewBtn);
  interact(previewBtn, 'click', [act.play('onb-s3-demo', demoClip.id), act.audio('onb-sfx-click', false)]);
  doubleAudio(previewBtn, 'onb-sfx-chime');

  addPress(stopBtn);
  interact(stopBtn, 'click', [act.stop('onb-s3-demo', demoClip.id, true), act.stopAudio()]);

  // 动画样张也可直接点击播放 / 停止
  interact(demo, 'click', [act.play('onb-s3-demo', demoClip.id)]);

  pageKeyBasics(p, 's3', [act.hide('onb-s3-tip-bg', 'fade'), act.hide('onb-s3-tip-txt', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 3 步让画面动起来。所有动画都放在底部时间线里：先选中要动的节点，再添加一个动画片段。入场片段有一个重要规则——页面里第一个入场片段用「固定延迟」delay 0 起步；后面的片段设为 afterPrev，就会自动接在上一段之后，默认间隔 80 毫秒；如果希望同时开始，就选 withPrev。强调类片段可以设为 click、hover 或 manual 触发，manual 片段由交互里的「播放动画」动作来调用。循环类片段把重复次数设为 -1，就会持续播放，离开页面前记得用「停止动画」。请大家先拖动右侧滑块改变入场时长，观察动态文本里的数值变化，再点击「给出节奏建议」：当变量 onb_duration 大于等于 800 时，分支会给出舒缓建议，否则给出利落建议。点「预览强调片段」看样张弹出，再点「停止片段」复位。左边的时间线插画上还有三个热点，分别解释播放头、关键帧和触发式片段。',
    goal: '理解入场、强调、循环三类动画片段的配置要点，会用时间线调整延迟与时长，并知道触发方式与关键帧的用法。',
    points: [
      '入场起始方式：首个片段 delay 0，后续 afterPrev 接续（默认 80ms）或 withPrev 同时开始。',
      '触发方式：enter 入场、click / hover 事件触发、manual 由「播放动画」动作调用。',
      '循环片段：repeat = -1 持续播放，可配合 yoyo 往复；离开页面前用「停止动画」收尾。',
      '时间线操作：拖片段条改延迟、拖右侧手柄改时长，播放头指示当前时间；触发式片段单独列出。',
      '关键帧：在 0%–100% 刻度上拖动标记，方向键微调，点击空白处添加，最多 12 帧。',
    ],
    question: '页面里第一张卡片的入场动画应该怎样设置？第二张卡片想紧接着出现又该怎么设？',
    answer: '第一张卡片用固定延迟 delay 0；第二张卡片设为 afterPrev，自动接在第一段之后，可把相对延迟设为 80ms 左右。',
    operation: '拖动滑块到 800 以上与 800 以下，分别点击「给出节奏建议」观察分支结果；点击「预览强调片段」播放样张，再点「停止片段」；点击三个红色热点查看说明；拖动顶部步骤条查看变量 onb_anim_step。',
    transition: '画面动起来之后，还要让观众能点、能选、能反馈：第 4 步配置交互动效，把事件、条件与动作串起来。',
    board: '动画口诀：入场看接续，强调看触发，循环看次数；首个 delay 0，后续 afterPrev。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 第 4 步：配置交互动效
function buildStep4Page(): Page {
  const p = page(
    'onb-step4',
    '第 4 步：配置交互动效',
    { type: 'gradient', color: '#FBF7EC', color2: '#EFE5D0', angle: 155 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  pageHeader(p, 's4', {
    num: '06 / 30',
    kicker: '第 4 步 · 交互编排',
    title: '配置交互动效：事件、条件与动作',
    lead: '交互 = 事件 + 条件 + 动作：在属性面板为节点添加事件，按顺序串起显示、跳转、变量、音频等 15 种动作；条件满足才执行，分支可按结果走两条路，悬停要成对。',
    shortcut: SHORTCUT_TIP,
  });

  // 左侧：事件与用途配对
  const eventMatch = matching({
    id: 'onb-s4-match',
    name: '交互事件与用途配对',
    x: SAFE_LEFT,
    y: 198,
    width: 844,
    height: 384,
    prompt: '把「交互事件」与「典型用途」配对',
    leftTitle: '事件',
    rightTitle: '适合做什么',
    pairs: [
      { id: 'onb-s4-pair-1', left: 'click', right: '点击按钮或选项时执行主流程' },
      { id: 'onb-s4-pair-2', left: 'hoverEnter', right: '鼠标移入时显示提示，移出收起' },
      { id: 'onb-s4-pair-3', left: 'pressDown', right: '按下瞬间播放缩放片段，松开复位' },
      { id: 'onb-s4-pair-4', left: 'doubleClick', right: '双击时播放提示音或触发彩蛋' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'onb_match_fx',
    explanation:
      '节点事件有 click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp；页面事件有 pageEnter、pageLeave、keyDown、backgroundClick；悬停类要成对配置显示与隐藏。',
    correctText: '配对正确！事件选得很准。',
    wrongText: '再检查一下：点击、悬停、按下与双击的触发时机不同。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.paper,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 16,
      radius: 14,
    },
  });
  animate(eventMatch, 'riseIn', { delay: 80, duration: 420 });
  add(p, eventMatch);

  // 左侧：事件口诀 + 两张翻转卡
  add(
    p,
    tx(
      'onb-s4-formula',
      SAFE_LEFT,
      592,
      844,
      84,
      '口诀：先选事件，再串动作；条件与等待，让反馈有先后；先跑通再优化。\n节点事件：click / doubleClick / hoverEnter / hoverLeave / pressDown / pressUp；\n页面事件：pageEnter / pageLeave / keyDown / backgroundClick；\n提示：同一交互里的动作按添加顺序执行，条件不满足时整条交互跳过，悬停要成对；配置前先确认变量已定义。',
      { name: '事件与动作口诀', size: 14, weight: 500, color: C.body, lineHeight: 1.45 },
    ),
  );

  const condFlip = flip({
    id: 'onb-s4-flip1',
    name: '翻转卡 · 条件判断',
    x: SAFE_LEFT,
    y: 680,
    width: 414,
    height: 216,
    radius: 18,
    titleSize: 21,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '条件：只在该触发时',
      body: '交互可附加变量条件：eq、neq、gt、lt、gte、lte、truthy、falsy；不满足时整条交互跳过。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '条件的写法',
      body: '先选变量，再选运算符与比较值；例如只有 onb_fx 等于 correct 时才显示通关卡。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const branchFlip = flip({
    id: 'onb-s4-flip2',
    name: '翻转卡 · 等待与分支',
    x: 526,
    y: 680,
    width: 414,
    height: 216,
    radius: 18,
    titleSize: 21,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '等待与分支',
      body: '「等待」暂停若干毫秒再继续后续动作；「条件分支」按变量走 then 或 else 两条动作链，还能继续嵌套。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '常用组合示例',
      body: '答对 → 等待 300ms → 显示通关卡 → 播放成功音；答错 → 显示提示 → 重置本页重做。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(condFlip, 'riseIn', { delay: 100, duration: 380 });
  animate(branchFlip, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  add(p, condFlip, branchFlip);

  // 右侧：动作执行顺序拖拽排序（横向）
  const orderSort = sortable({
    id: 'onb-s4-order',
    name: '动作配置顺序排序',
    x: 968,
    y: 198,
    width: 856,
    height: 322,
    prompt: '按执行配置的先后顺序排列：给按钮加一段交互动效',
    items: [
      { id: 'onb-s4-sort-1', text: '① 选定触发事件' },
      { id: 'onb-s4-sort-2', text: '② 添加条件判断' },
      { id: 'onb-s4-sort-3', text: '③ 按顺序串动作' },
      { id: 'onb-s4-sort-4', text: '④ 预览并验证' },
    ],
    correctOrder: ['onb-s4-sort-1', 'onb-s4-sort-2', 'onb-s4-sort-3', 'onb-s4-sort-4'],
    orientation: 'horizontal',
    shuffle: true,
    variableName: 'onb_order',
    explanation: '先定事件（何时触发），再设条件（是否执行），然后按顺序配置动作（做什么），最后预览验证反馈。',
    correctText: '动作顺序全对！先事件、再条件、后动作。',
    wrongText: '顺序还不对：先决定何时触发，再决定是否执行。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C9BFA9',
      itemTextColor: C.ink,
      activeBg: C.paper,
      activeBorder: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 15,
      radius: 14,
    },
  });
  animate(orderSort, 'riseIn', { delay: 80, duration: 420 });
  add(p, orderSort);

  // 右侧：交互配置 JSON
  const fxJson = [
    '{',
    '  "event": "click",',
    '  "condition": { "variable": "onb_started", "operator": "eq", "value": "yes" },',
    '  "actions": [',
    '    { "type": "show", "nodeId": "pass-card", "effect": "pop" },',
    '    { "type": "playAudio", "assetId": "onb-sfx-success" },',
    '    { "type": "wait", "duration": 300 }',
    '  ]',
    '}',
  ].join('\n');
  const fxBlock = codeBlock({
    id: 'onb-s4-code',
    name: '交互配置示例代码块',
    x: 968,
    y: 532,
    width: 856,
    height: 296,
    language: 'json',
    filename: 'interaction.json',
    code: fxJson,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 4, 5, 6, 7, 8],
    style: {
      background: '#0E312C',
      headerBg: '#143F38',
      headerColor: '#B7F0E4',
      textColor: '#EAF3EF',
      lineNumberColor: '#5B7C73',
      accent: C.goldBright,
      fontSize: 15,
      lineHeight: 1.55,
      radius: 16,
      padding: 18,
    },
  });
  animate(fxBlock, 'riseIn', { delay: 100, duration: 420 });
  add(p, fxBlock);

  // 代码块上的两个热点
  const hsCond = hotspot({
    id: 'onb-s4-hs-cond',
    name: '热点 · 条件判断',
    x: 976,
    y: 636,
    width: 40,
    height: 40,
    label: '条件判断',
    tip: '每条交互都可附加变量条件，支持 eq、neq、gt、lt、gte、lte、truthy、falsy；条件不满足时整条交互跳过，不执行任何动作。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 330,
  });
  const hsAct = hotspot({
    id: 'onb-s4-hs-act',
    name: '热点 · 动作按顺序执行',
    x: 976,
    y: 776,
    width: 40,
    height: 40,
    label: '动作按顺序执行',
    tip: '同一交互内动作从上到下依次执行：显示 / 隐藏 / 切换、播放 / 停止动画、设置变量、播放 / 停止音频、跳转页面、全屏、重新开始、重置页面、等待与条件分支。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 340,
  });
  add(p, hsCond, hsAct);
  interact(hsCond, 'click', [act.addVar('onb_tips', '1')]);
  interact(hsAct, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsAct, 'onb-sfx-click');

  add(
    p,
    tx(
      'onb-s4-codecap',
      968,
      836,
      856,
      60,
      '读法示例：点击触发后先判断 onb_started 是否等于 yes；满足才依次显示通关卡、播放成功音，等待 300ms 后继续后续动作。\n学以致用：把「显示 / 隐藏 / 切换」与「条件分支」组合，就能实现答对显示、答错重试的反馈链。\n小提示：动作列表从上到下执行；想改顺序，选中动作拖动或删除后重新添加即可。',
      { name: '交互配置说明', size: 14, color: C.muted, lineHeight: 1.4 },
    ),
  );

  pageNav(p, 's4', { hint: '完成事件配对与动作排序，翻看两张条件卡片；点击代码块上的热点查看条件与动作的执行规则，再点下一页进入预览与导出。' });

  pageKeyBasics(p, 's4');

  richNotes(p, {
    minutes: 2,
    script:
      '第 4 步是交互。请记住一个公式：交互等于事件加条件加动作。事件回答「什么时候触发」，节点有 click、doubleClick、hoverEnter、hoverLeave、pressDown、pressUp，页面有 pageEnter、pageLeave、keyDown、backgroundClick；条件回答「要不要执行」，支持等于、不等于、大于、小于、大于等于、小于等于、真、假八种运算符；动作回答「做什么」，一共 15 种：跳转页面、播放或停止动画、显示 / 隐藏 / 切换节点、设置变量、播放或停止音频、打开链接、全屏、重新开始、重置页面，以及等待和条件分支。注意，同一个交互里的动作是从上到下依次执行的，插入「等待」可以停顿后再揭示；「条件分支」则按变量结果走 then 或 else 两条链。请大家先完成左边的事件配对，再把右边四个步骤按「事件 → 条件 → 动作 → 验证」排序，然后对照下方 JSON 示例理解配置结构。',
    goal: '建立「事件 → 条件 → 动作」的交互配置模型，认识 6 种节点事件、4 种页面事件与 15 种动作，理解顺序执行、等待与分支。',
    points: [
      '事件：节点 click / doubleClick / hoverEnter / hoverLeave / pressDown / pressUp；页面 pageEnter / pageLeave / keyDown / backgroundClick。',
      '条件：变量 + 八种运算符（eq、neq、gt、lt、gte、lte、truthy、falsy），不满足时整条交互跳过。',
      '动作：15 种动作可在同一交互内按顺序串联；等待控制节奏，分支按结果走两条路径。',
      '悬停要成对：hoverEnter 显示提示，hoverLeave 收起提示，避免提示残留。',
      '配置前先确认变量已定义、节点在当前页，否则动作不会生效。',
    ],
    question: '想实现「点击按钮后先显示提示，等半秒再播放提示音」，动作列表应该怎样排？',
    answer: '事件用 click；动作依次为：显示提示节点 → 等待 500 毫秒 → 播放音频。必要时可加条件判断变量是否允许执行。',
    operation: '完成左侧四组事件配对；把右侧四个动作配置步骤拖成正确顺序并点「检查」；点击代码块上的两个热点查看条件与动作规则；翻转两张卡片阅读等待与分支示例。',
    transition: '配置好动画与交互后，最后一步是检查与交付：第 5 步用预览逐页走查，再导出单个离线 HTML。',
    board: '交互口诀：事件定时机，条件定是否，动作定结果；先事件、再条件、后动作，最后一定要预览验证。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 第 5 步：预览、保存与导出
function buildStep5Page(): Page {
  const p = page(
    'onb-step5',
    '第 5 步：预览、保存与导出',
    { type: 'gradient', color: '#FBF7EC', color2: '#EDE3CE', angle: 160 },
    { type: 'cube', duration: 600, easing: 'easeOutCubic' },
  );

  pageHeader(p, 's5', {
    num: '07 / 30',
    kicker: '第 5 步 · 预览与交付',
    title: '预览、保存与导出：交付离线 HTML',
    lead: '所有编辑过程自动保存到本机浏览器；点击顶栏「预览」逐页检查，再点「导出 HTML」生成单个自包含文件，双击即可离线播放，也能用 iframe 嵌入网页，导出前可查看体积拆分。',
    shortcut: SHORTCUT_TIP,
  });

  const exportSteps = stepper({
    id: 'onb-s5-steps',
    name: '导出流程步骤条',
    x: SAFE_LEFT,
    y: 192,
    width: 1728,
    height: 104,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'onb_export_step',
    steps: [
      { id: 'onb-s5-st-a', title: '打开预览', desc: '顶栏「预览」逐页走查', icon: 'eye' },
      { id: 'onb-s5-st-b', title: '逐页检查', desc: '交互、跳转、音效与对比度', icon: 'search' },
      { id: 'onb-s5-st-c', title: '导出配置', desc: '标题、控制条、键盘与备注', icon: 'download' },
      { id: 'onb-s5-st-d', title: '离线分发', desc: '单个 HTML 拷贝、上传或嵌入', icon: 'share' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 13,
      radius: 14,
    },
  });
  animate(exportSteps, 'riseIn', { delay: 80, duration: 420 });
  add(p, exportSteps);

  // 左侧：预览 / 导出 / 分发三段标签页
  const exportTabs = tabs({
    id: 'onb-s5-tabs',
    name: '预览与导出标签页',
    x: SAFE_LEFT,
    y: 312,
    width: 844,
    height: 286,
    activeIndex: 0,
    items: [
      {
        id: 'onb-s5-tab1',
        label: '预览',
        icon: 'eye',
        title: '预览：与导出共用同一套播放运行时',
        body: '顶栏「预览」打开的弹窗所见即所得：按 Esc 退出，方向键 / 空格翻页，按 N 查看备注、P 打开演讲者视图，触屏可左右滑动。',
      },
      {
        id: 'onb-s5-tab2',
        label: '导出选项',
        icon: 'download',
        title: '导出选项：标题、控制条与备注',
        body: '可设置页面标题（浏览器标签）、显示控制条、启用键盘操作、显示进度条、循环翻页与包含备注；改动会即时重新生成预览并估算体积。',
      },
      {
        id: 'onb-s5-tab3',
        label: '离线分发',
        icon: 'globe',
        title: '离线分发：一个文件带走全部素材',
        body: '导出文件内联播放运行时、项目 JSON 与 Base64 素材，不依赖网络；可拷贝到 U 盘、上传静态空间，或用 iframe 嵌入网页。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 20,
      tabSize: 16,
    },
  });
  animate(exportTabs, 'riseIn', { delay: 80, duration: 420 });
  add(p, exportTabs);

  // 左侧：导出流程插画
  const exportArt = pic(
    'onb-s5-art',
    138,
    606,
    760,
    260,
    'onb-asset-export',
    '导出流程图：预览、检查、导出、分发四个步骤依次相连，底部说明单个 HTML 内联运行时、项目 JSON 与 Base64 素材，离线可播放',
    '预览到离线分发流程图',
    { radius: 20, shadow: true },
  );
  animate(exportArt, 'riseIn', { delay: 100, duration: 480 });
  add(
    p,
    exportArt,
    tx('onb-s5-artcap', 96, 870, 844, 24, '导出流程：预览 → 检查 → 导出配置 → 离线分发；当前步骤索引 {{onb_export_step}}，点击顶部步骤条可切换，四步走完再发布。', {
      name: '导出流程图说明',
      size: 15,
      color: C.muted,
      align: 'center',
      valign: 'middle',
      wrap: false,
    }),
  );

  // 右侧：60 秒计时挑战
  const challengeTimer = timer({
    id: 'onb-s5-timer',
    name: '60 秒自查计时器',
    x: 968,
    y: 312,
    width: 288,
    height: 130,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！马上出发',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.pine, fontSize: 40, radius: 18 },
  });
  animate(challengeTimer, 'riseIn', { delay: 80, duration: 420 });
  add(p, challengeTimer);

  const tcardBg = box('onb-s5-tcard', 1272, 312, 552, 130, C.card, {
    stroke: C.rule,
    strokeWidth: 1.5,
    radius: 18,
    shadow: true,
    name: '自查挑战卡底块',
  });
  animate(tcardBg, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  add(
    p,
    tcardBg,
    tx('onb-s5-tcard-title', 1296, 326, 500, 32, '60 秒自查挑战', {
      name: '自查挑战标题',
      size: 20,
      weight: 800,
      color: C.ink,
      valign: 'middle',
      wrap: false,
    }),
    tx(
      'onb-s5-tcard-body',
      1296,
      362,
      504,
      68,
      '点下计时器，在 60 秒内确认三件事：标题是否正确、素材是否全部内嵌、是否需要包含备注；检查完再打开导出对话框，勾选控制条、键盘操作与备注选项。',
      { name: '自查挑战正文', size: 15, color: C.body, lineHeight: 1.5 },
    ),
  );

  // 右侧：操作按钮组
  const tipBtn = actionBtn({
    id: 'onb-s5-tipbtn',
    name: '导出前提示按钮',
    label: '导出前提示',
    x: 968,
    y: 454,
    width: 200,
    height: 52,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const fsBtn = actionBtn({
    id: 'onb-s5-fs',
    name: '全屏预览按钮',
    label: '全屏预览',
    x: 1180,
    y: 454,
    width: 190,
    height: 52,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'pine',
    fontSize: 18,
  });
  const exitBtn = actionBtn({
    id: 'onb-s5-exit',
    name: '退出全屏按钮',
    label: '退出全屏',
    x: 1382,
    y: 454,
    width: 172,
    height: 52,
    icon: 'zoomOut',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  const soundBtn = actionBtn({
    id: 'onb-s5-sound',
    name: '试听成功提示音按钮',
    label: '试听成功提示音',
    x: 1566,
    y: 454,
    width: 258,
    height: 52,
    icon: 'music',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  add(p, tipBtn, fsBtn, exitBtn, soundBtn);

  // 隐藏的导出提示浮层
  add(
    p,
    notice('onb-s5-tip', 1130, 346, 680, 56, '导出前提示：先看体积拆分；若提示过大，回素材库压缩图片或减少音频后再导出。', {
      bg: C.goldSoft,
      color: C.ink,
      size: 16,
      visible: false,
    }),
  );

  // 右侧：iframe 嵌入示例代码块
  const embedCode = [
    '<!-- 导出：顶栏「导出 HTML」→ 勾选选项 → 下载单个 HTML 文件 -->',
    '<!-- 产物已内联运行时、项目 JSON 与 Base64 素材，可离线播放 -->',
    '<!-- 方式一：拷贝到 U 盘或静态空间，双击 / 访问即播放 -->',
    '<a href="editor-onboarding.html">打开离线演示</a>',
    '<!-- 方式二：用 iframe 嵌入网页，保持 16:9 比例 -->',
    '<iframe',
    '  src="editor-onboarding.html"',
    '  width="960" height="540"',
    '  style="border:0;border-radius:16px"',
    '  allow="fullscreen"',
    '  title="编辑器新手引导：5 步做出第一个演示">',
    '</iframe>',
  ].join('\n');
  const embedBlock = codeBlock({
    id: 'onb-s5-code',
    name: 'iframe 嵌入示例代码块',
    x: 968,
    y: 520,
    width: 856,
    height: 316,
    language: 'html',
    filename: 'embed.html',
    code: embedCode,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 4, 6],
    style: {
      background: '#0E312C',
      headerBg: '#143F38',
      headerColor: '#B7F0E4',
      textColor: '#EAF3EF',
      lineNumberColor: '#5B7C73',
      accent: C.goldBright,
      fontSize: 13,
      lineHeight: 1.5,
      radius: 16,
      padding: 16,
    },
  });
  animate(embedBlock, 'riseIn', { delay: 100, duration: 420 });
  add(p, embedBlock);

  // 代码块上的两个热点
  const hsOpt = hotspot({
    id: 'onb-s5-hs-opt',
    name: '热点 · 导出选项',
    x: 980,
    y: 574,
    width: 40,
    height: 40,
    label: '导出选项',
    tip: '导出对话框可设置页面标题、显示控制条、启用键盘操作、显示进度条、循环翻页与包含备注；还会显示体积拆分并对过大素材给出提醒。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 340,
  });
  const hsEmbed = hotspot({
    id: 'onb-s5-hs-embed',
    name: '热点 · iframe 嵌入',
    x: 980,
    y: 690,
    width: 40,
    height: 40,
    label: 'iframe 嵌入',
    tip: '导出对话框可生成 iframe 嵌入代码，地址与宽高可调（宽 160–3840、高 90–2160），复制后贴进网页或知识库即可播放。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 330,
  });
  add(p, hsOpt, hsEmbed);
  interact(hsOpt, 'click', [act.addVar('onb_tips', '1')]);
  interact(hsEmbed, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsEmbed, 'onb-sfx-click');

  add(
    p,
    tx(
      'onb-s5-codecap',
      968,
      844,
      600,
      46,
      '示例：把导出的 HTML 放到静态空间后用 iframe 嵌入；宽高 16:9，包含备注时按 N 查看。\n扩展：openUrl 动作可在按钮上打开外部链接，适合跳转到团队知识库或在线表单。',
      { name: '嵌入示例说明', size: 14, color: C.muted, lineHeight: 1.45 },
    ),
  );
  const linkBtn = actionBtn({
    id: 'onb-s5-link',
    name: '打开示例链接按钮',
    label: '打开示例链接',
    x: 1596,
    y: 842,
    width: 228,
    height: 48,
    icon: 'arrowUpRight',
    iconPosition: 'right',
    tone: 'paper',
    fontSize: 17,
  });
  add(p, linkBtn);

  pageNav(p, 's5', { hint: '启动 60 秒计时器做导出前自查；点击「导出前提示」查看体积建议；按 F 进入全屏，按 H 查看提示。' });

  // 交互：按钮组 + 热点 + 页面按键
  addPress(tipBtn);
  interact(tipBtn, 'click', [act.toggle('onb-s5-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  hoverTip(tipBtn, 'onb-s5-tip');

  addPress(linkBtn);
  interact(linkBtn, 'click', [act.url('https://example.com', true), act.audio('onb-sfx-click', false)]);

  addPress(fsBtn);
  interact(fsBtn, 'click', [act.fullscreen(false)]);
  doubleAudio(fsBtn, 'onb-sfx-chime');
  hoverTip(fsBtn, 'onb-s5-shortcut');

  addPress(exitBtn);
  interact(exitBtn, 'click', [act.fullscreen(true)]);

  addPress(soundBtn);
  interact(soundBtn, 'click', [act.audio('onb-sfx-success', false)]);
  interact(soundBtn, 'doubleClick', [act.stopAudio()]);

  pageKeyBasics(p, 's5', [act.hide('onb-s5-tip', 'fade')]);
  interact(p, 'pageLeave', [act.stopAudio()]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 5 步是检查与交付。整个编辑过程都会自动保存到本机浏览器，顶栏会显示「已保存」和时间。先点顶栏的「预览」，它和导出的 HTML 用的是同一套播放运行时，所见即所得：按 Esc 退出，方向键或空格翻页，按 N 看备注，按 P 打开演讲者视图。预览时请按顺序检查：标题与文案、页面转场、交互跳转、音效时机、投影对比度。然后再点顶栏「导出 HTML」打开导出对话框：可以设置页面标题、是否显示控制条、是否启用键盘操作、是否显示进度条、是否循环翻页以及是否包含备注；改动会即时重新生成预览并估算文件体积。如果提示文件过大，就回到素材库压缩图片或减少音频；对话框里的「更多导出」还能导出 PDF 与逐页 PNG。最后导出的是一个自包含的 HTML 文件，运行时、项目 JSON 和 Base64 素材全部内联，双击就能离线播放，也可以拷贝到 U 盘、上传静态空间，或用 iframe 嵌入网页。',
    goal: '掌握预览、保存与导出的完整流程，知道导出对话框中各选项的含义，并能把单个 HTML 文件用于离线分发或 iframe 嵌入。',
    points: [
      '自动保存：编辑自动保存到本机浏览器（IndexedDB），顶栏显示保存状态与时间。',
      '预览：与导出共用同一套播放运行时；Esc 退出，N 备注，P 演讲者视图，方向键 / 空格翻页。',
      '导出选项：页面标题、显示控制条、键盘操作、显示进度条、循环翻页、包含备注；实时估算体积。',
      '离线分发：单个 HTML 内联运行时、项目 JSON 与 Base64 素材，不依赖网络，可拷贝、上传或 iframe 嵌入。',
      'openUrl：打开外部链接动作，可设置是否在新窗口打开；示例按钮指向 https://example.com。',
      '常见排查：素材显示不出来就先检查是否引用了外链资源与专有字体。',
    ],
    question: '导出的 HTML 为什么要先在目标电脑的浏览器里双击打开检查一遍？',
    answer: '导出文件虽然内联了素材，但目标浏览器的字体、插件、全屏策略可能不同；实际打开逐页检查交互、音频与转场，才能确认离线交付没有问题。',
    operation: '点拨计时器开始 60 秒自查；点击「导出前提示」查看体积建议；点击「全屏预览」或按 F 全屏，点击「退出全屏」退出；点击「试听成功提示音」播放，双击停止；点击「打开示例链接」体验 openUrl 动作；点击代码块上的两个热点查看导出选项与 iframe 嵌入说明；按 H 显示快捷键提示，点击空白处收起。',
    transition: '五步已经走完，但想做得更快更好，还可以借助现成的页面布局与我的组件；下一页专门讲「起稿效率」。',
    board: '交付口诀：先预览、再检查；配选项、看体积；单文件、离线测，可拷贝、可嵌入。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 页面布局与我的组件
function buildLayoutsPage(): Page {
  const p = page(
    'onb-layouts',
    '页面布局与我的组件',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE5D1', angle: 150 },
    { type: 'wipe', duration: 500, easing: 'easeInOutCubic' },
  );

  pageHeader(p, 'ly', {
    num: '08 / 30',
    kicker: '进阶 · 起稿效率',
    title: '页面布局与我的组件：起稿快人一步',
    lead: '16 套内置页面布局覆盖封面、目录、对比、时间线、测验、看板、小结等场景；常用组合还能存成「我的组件」，整页可存为「我的模板」，起稿与复用都能省下大量时间。',
    shortcut: SHORTCUT_TIP,
  });

  // 左侧：四类布局标签页
  const layoutTabs = tabs({
    id: 'onb-ly-tabs',
    name: '页面布局分类标签页',
    x: SAFE_LEFT,
    y: 198,
    width: 904,
    height: 340,
    activeIndex: 0,
    items: [
      {
        id: 'onb-ly-tab1',
        label: '基础',
        icon: 'pages',
        title: '基础六式：封面、目录、对比、金句、章节、结束',
        body: '封面定调；议程目录列清路线；双栏对比讲差异；金句引用留记忆点；章节过渡分段；结束页收束并给出下一步行动。',
      },
      {
        id: 'onb-ly-tab2',
        label: '教学',
        icon: 'book',
        title: '教学四式：测验、小结、活动、讨论',
        body: '随堂测验放选择题并绑定变量；课堂小结回顾要点；活动任务拆步骤与分工；互动讨论列正反观点与回应。',
      },
      {
        id: 'onb-ly-tab3',
        label: '汇报',
        icon: 'chartBar',
        title: '汇报五式：时间线、看板、案例、讲师、来源',
        body: '三步时间线讲进程；数据看板摆指标；图文案例讲故事；讲师介绍建立信任；数据来源标注出处，避免无出处数据。',
      },
      {
        id: 'onb-ly-tab4',
        label: '复用',
        icon: 'copy',
        title: '版式入口与我的模板',
        body: '在左侧「页面」面板点击新建页面或插入版式，在版式选择弹窗里可选 16 套内置版式；也可在「我的模板」中保存当前页，下次新建页面时直接套用。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 19,
      tabSize: 16,
    },
  });
  animate(layoutTabs, 'riseIn', { delay: 80, duration: 420 });
  add(p, layoutTabs);

  // 左侧：组件与模板两张翻转卡
  const compFlip = flip({
    id: 'onb-ly-flip1',
    name: '翻转卡 · 我的组件',
    x: SAFE_LEFT,
    y: 550,
    width: 444,
    height: 346,
    radius: 20,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻转',
    front: {
      title: '我的组件：复用组合',
      body: '把常用指标卡、提示条、步骤条等选中，在右侧属性面板「组合与批量操作」点「存为组件」，之后从工具轨「组件」飞层一键插入。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '插入时自动重映射',
      body: '插入组件会复制全部子节点并重新生成 ID，内部动画、显隐与交互引用一并重映射，不会影响原页面。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const tplFlip = flip({
    id: 'onb-ly-flip2',
    name: '翻转卡 · 我的模板',
    x: 556,
    y: 550,
    width: 444,
    height: 346,
    radius: 20,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻转',
    front: {
      title: '我的模板：整页复用',
      body: '在版式选择弹窗的「我的模板」里保存当前页，新建页面或插入版式时可直接选用，适合固定栏目与周报模板。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '组件与模板的差别',
      body: '组件是页面内的一组元素，可插入任意页；我的模板是一整页版式，用于新建页面时直接套用。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(compFlip, 'riseIn', { delay: 100, duration: 380 });
  animate(tplFlip, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  add(p, compFlip, tplFlip);

  // 右侧：版式选择选择题
  const layoutQuiz = quiz({
    id: 'onb-ly-quiz',
    name: '版式判断选择题',
    x: 1024,
    y: 198,
    width: 800,
    height: 490,
    prefix: '随堂选择 · 版式判断',
    question: '要做一页「本周进展 + 下周计划」的双栏汇报，选哪套版式最合适？',
    options: [
      { id: 'onb-ly-opt1', text: '封面', correct: false },
      { id: 'onb-ly-opt2', text: '双栏对比', correct: true },
      { id: 'onb-ly-opt3', text: '结束页', correct: false },
      { id: 'onb-ly-opt4', text: '互动讨论', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'onb_layout',
    explanation: '双栏对比天然适合「左现状 / 右计划」「左问题 / 右方案」这类并列内容；插入后替换标题与要点即可。',
    correctText: '选得准！双栏对比就是为并列内容准备的。',
    wrongText: '再想想：左右并列的两块内容，哪套版式是双栏结构？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(layoutQuiz, 'riseIn', { delay: 100, duration: 420 });
  add(p, layoutQuiz);

  // 右侧：版式入口与我的组件说明卡 + 两个热点
  add(
    p,
    box('onb-ly-card', 1024, 696, 800, 200, C.card, {
      stroke: C.rule,
      strokeWidth: 1.5,
      radius: 20,
      shadow: true,
      name: '版式与复用入口卡底块',
    }),
  );
  const hsLayout = hotspot({
    id: 'onb-ly-hs-layout',
    name: '热点 · 版式入口',
    x: 1040,
    y: 708,
    width: 44,
    height: 44,
    label: '版式入口',
    tip: '左侧「页面」面板 → 新建页面 / 插入版式 → 选择 16 套内置版式；插入版式会追加到当前页并自动选中新增节点，方便整体移动。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  const hsMine = hotspot({
    id: 'onb-ly-hs-mine',
    name: '热点 · 我的组件',
    x: 1040,
    y: 818,
    width: 44,
    height: 44,
    label: '我的组件',
    tip: '左侧工具栏「组件」飞层：5 个内置示例组件（数据指标卡、图文信息卡、章节标题条、四步流程条、金句引用卡）＋「我的组件」，插入时自动复制并重映射动画与交互。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 330,
  });
  add(
    p,
    hsLayout,
    hsMine,
    tx('onb-ly-card-title', 1184, 702, 620, 30, '版式与复用：两个入口', {
      name: '入口卡标题',
      size: 21,
      weight: 800,
      color: C.ink,
      valign: 'middle',
      wrap: false,
    }),
    tx(
      'onb-ly-card-body',
      1184,
      740,
      620,
      144,
      '版式入口：左侧「页面」面板 → 新建页面 / 插入版式 → 16 套内置版式，插入后自动选中新增节点；在「我的模板」里可保存当前页。\n复用入口：工具轨「组件」飞层 → 5 个示例组件 + 「我的组件」一键插入。\n重映射：插入组件会复制全部子节点并重新生成 ID，动画、显隐与交互引用一并重映射，不影响原页面。\n小贴士：改完版式先预览一页，确认层级与安全边距再批量复用。',
      { name: '入口卡正文', size: 15, color: C.body, lineHeight: 1.55 },
    ),
  );
  interact(hsLayout, 'click', [act.addVar('onb_tips', '1')]);
  interact(hsMine, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsMine, 'onb-sfx-click');

  pageNav(p, 'ly', { hint: '切换四类布局标签页、翻转两张卡片，再回答右侧选择题；点击两个热点查看入口位置，双击「我的组件」热点可试听点击音。' });

  pageKeyBasics(p, 'ly');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲两个提升起稿效率的功能。第一是 16 套内置页面布局：基础六套有封面、议程目录、双栏对比、金句引用、章节过渡和结束页；教学四套是随堂测验、课堂小结、活动任务和互动讨论；汇报五套包括三步时间线、数据看板、图文案例、讲师介绍和数据来源；再加一套现场投票，一共 16 套。入口在左侧「页面」面板的新建页面或插入版式按钮里，插入的版式会追加到当前页，并自动选中新增节点，方便整体移动。第二是复用：工具轨的「组件」飞层里有 5 个内置示例组件——数据指标卡、图文信息卡、章节标题条、四步流程条和金句引用卡；你也可以把画布里选中的元素保存为「我的组件」，或者把整页保存为「我的模板」。插入组件时，系统会复制全部子节点、重新生成 ID，并把内部动画、显隐与交互引用一起重映射，不会影响原页面。请切换四个标签页，翻转两张卡片，完成右侧的版式选择题。',
    goal: '了解 16 套内置页面布局的分类与入口，理解「我的组件」与「我的模板」的差别及插入时的引用重映射机制。',
    points: [
      '16 套布局：基础 6 套、教学 4 套、汇报 5 套、互动投票 1 套，覆盖常见课件与汇报结构。',
      '版式入口：左侧「页面」面板 → 新建页面 / 插入版式；插入后会追加到当前页并自动选中新增节点。',
      '我的组件：工具轨「组件」飞层内置 5 个示例组件，也可把选中元素存为自定义组件，插入时重映射 ID、动画与交互。',
      '我的模板：整页保存，新建页面时直接套用；与「组件」的区别是作用范围为一整页。',
      '版式选择原则：并列内容选双栏对比，进程讲三步时间线，回顾用课堂小结或结束页。',
    ],
    question: '「我的组件」和「我的模板」有什么区别？各自适合什么场景？',
    answer: '我的组件是页面内的一组元素，可以插入到任意页面，适合复用指标卡、步骤条等组合；我的模板是一整页版式，在新建页面时套用，适合固定栏目和周报结构。',
    operation: '切换左侧四个布局标签页；翻转两张卡片查看组件重映射与组件 / 模板差别；回答右侧版式选择题；点击「版式入口」「我的组件」两个热点查看位置，双击「我的组件」热点试听点击音。',
    transition: '掌握了版式与复用，最后我们来看常见问题、发布检查清单，并完成通关自测。',
    board: '复用口诀：版式起稿、组件复用、模板整页；插入自动重映射，原页面不受影响。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 常见问题与排错
function buildFaqPage(): Page {
  const p = page(
    'onb-faq',
    '常见问题与排错',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE3CE', angle: 160 },
    { type: 'slideRight', duration: 460, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'fq', {
    num: '09 / 30',
    kicker: '排错手册 · 遇到问题先看这里',
    title: '常见问题与排错：先看现象再找原因',
    lead: '预览或导出后遇到问题，按「现象 → 常见原因 → 处理办法」排查：先看素材是否内嵌，再看动画触发与启用状态，最后核对变量条件与节点引用，并在离开页面时收尾音频。',
    shortcut: SHORTCUT_TIP,
  });

  // 左侧：现象速查表
  const faqTable = table({
    id: 'onb-fq-table',
    name: '常见现象速查表',
    x: SAFE_LEFT,
    y: 198,
    width: 904,
    height: 228,
    columns: ['现象', '常见原因', '处理办法'],
    rows: [
      ['导出后素材不显示', '引用了外链图片或系统专有字体', '改用内嵌素材、内置图标与通用字体，导出后实测'],
      ['动画没有播放', '触发方式不是 enter 或片段被禁用', '检查 trigger 与 enabled，首个入场用 delay 起步'],
      ['条件不生效', '变量未定义，或运算符与值写错', '先在项目设置定义变量，再核对运算符与比较值'],
      ['点击没反应', '引用的节点不在当前页或被遮挡', '确认 nodeId 在当前页，注意层级与初始显隐'],
    ],
    columnWeights: [1.05, 1.35, 1.75],
    style: {
      headerBg: C.pine,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: C.paper,
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 14,
      headerFontSize: 14,
      paddingX: 12,
      rowHeight: 46,
      headerHeight: 44,
      radius: 14,
      align: 'left',
    },
  });
  animate(faqTable, 'riseIn', { delay: 80, duration: 420 });
  add(
    p,
    faqTable,
    tx(
      'onb-fq-tablecap',
      SAFE_LEFT,
      434,
      904,
      42,
      '提示：每次只改一处就预览一次，问题更容易定位；表格可在数据导入弹窗中替换为实际项目记录，先易后难。\n对照法：先按「现象」找到最接近的一行，再按「常见原因」逐条排除，最后执行「处理办法」并复测。',
      { name: '速查表说明', size: 14, color: C.muted, lineHeight: 1.45 },
    ),
  );

  // 左侧：现象与首要检查项配对
  const faqMatch = matching({
    id: 'onb-fq-match',
    name: '排查现象与检查项配对',
    x: SAFE_LEFT,
    y: 480,
    width: 904,
    height: 416,
    prompt: '把「排查现象」与「首要检查项」配对',
    leftTitle: '排查现象',
    rightTitle: '首要检查项',
    pairs: [
      { id: 'onb-fq-pair-1', left: '导出文件很大', right: '检查图片与音频素材体积' },
      { id: 'onb-fq-pair-2', left: '翻页后音效还在响', right: '离开页面时加「停止音频」动作' },
      { id: 'onb-fq-pair-3', left: '热点提示不消失', right: '点击画布空白处或加隐藏动作' },
      { id: 'onb-fq-pair-4', left: '滑块拖完文本不变', right: '核对变量名与动态文本写法' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'onb_match_faq',
    explanation:
      '导出体积看素材；音频要在 pageLeave 停止；浮层提示可加隐藏动作或点击空白收起；动态文本必须写成双大括号变量名，并与滑块绑定的变量一致。',
    correctText: '配对正确！排错思路很清楚。',
    wrongText: '再想想：先定位现象属于素材、音频、显隐还是变量。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.paper,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 16,
      radius: 14,
    },
  });
  animate(faqMatch, 'riseIn', { delay: 100, duration: 420 });
  add(p, faqMatch);

  // 右侧：排错小测
  const faqQuiz = quiz({
    id: 'onb-fq-quiz',
    name: '排错小测选择题',
    x: 1024,
    y: 198,
    width: 800,
    height: 490,
    prefix: '排错小测',
    question: '导出的 HTML 在离线电脑上图片不显示，最可能的原因是？',
    options: [
      { id: 'onb-fq-opt1', text: '动画片段用了 afterPrev', correct: false },
      { id: 'onb-fq-opt2', text: '图片引用了外部链接地址，离线无法访问', correct: true },
      { id: 'onb-fq-opt3', text: '页面转场用了 circle 类型', correct: false },
      { id: 'onb-fq-opt4', text: '没有勾选「包含备注」', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'onb_faq',
    explanation: '离线 HTML 只内联项目里的素材；外链图片、外链音频与系统专有字体在离线环境可能加载失败，请改用内嵌素材与通用字体。',
    correctText: '判断正确！离线交付一定要内嵌素材。',
    wrongText: '再想想：离线环境访问不到什么？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(faqQuiz, 'riseIn', { delay: 100, duration: 420 });
  add(p, faqQuiz);

  // 右侧：排错顺序翻转卡 + 口诀卡（热点 + 提示音按钮）
  const orderFlip = flip({
    id: 'onb-fq-flip',
    name: '翻转卡 · 排错顺序',
    x: 1024,
    y: 694,
    width: 330,
    height: 202,
    radius: 18,
    titleSize: 19,
    bodySize: 13,
    hint: '点击翻转',
    front: {
      title: '排错顺序：由外到内',
      body: '① 素材内嵌 → ② 动画启用 → ③ 变量条件 → ④ 节点引用 → ⑤ 层级显隐。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '两个常见误操作',
      body: '写错「显示 / 切换」会让内容二次点击消失；展示节点忘了初始隐藏，会提前露答案。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(orderFlip, 'riseIn', { delay: 100, duration: 380 });
  add(p, orderFlip);

  add(p, box('onb-fq-card-bg', 1370, 694, 454, 202, C.pineDeep, { radius: 18, name: '排错口诀卡底块' }));
  const hsRule = hotspot({
    id: 'onb-fq-hs',
    name: '热点 · 排查口诀',
    x: 1384,
    y: 704,
    width: 44,
    height: 44,
    label: '排查口诀',
    tip: '排错口诀：素材内嵌、动画启用、变量条件、节点引用、层级显隐；每改一处就预览一次，缩小范围再逐项排除。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });
  const audioBtn = actionBtn({
    id: 'onb-fq-audio',
    name: '试听提示音按钮',
    label: '试听提示音',
    x: 1384,
    y: 846,
    width: 210,
    height: 44,
    icon: 'music',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 16,
  });
  add(
    p,
    hsRule,
    tx('onb-fq-card-title', 1384, 752, 410, 28, '排错口诀：五查一预览', {
      name: '排错口诀标题',
      size: 19,
      weight: 800,
      color: C.goldBright,
      valign: 'middle',
      wrap: false,
    }),
    tx(
      'onb-fq-card-body',
      1384,
      784,
      410,
      60,
      '素材内嵌 → 动画启用 → 变量条件 → 节点引用 → 层级显隐五个检查点；每次只改一处再预览，先用排除法缩小范围，再逐项核对配置与引用，大多数问题两三次预览内就能定位，并把改动记在备注里。',
      { name: '排错口诀正文', size: 13, color: C.onDarkSoft, lineHeight: 1.5 },
    ),
    audioBtn,
  );
  interact(hsRule, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsRule, 'onb-sfx-click');
  addPress(audioBtn);
  interact(audioBtn, 'click', [act.audio('onb-sfx-chime', false), act.setVar('onb_sound', 'true')]);
  interact(audioBtn, 'doubleClick', [act.audio('onb-sfx-success', false)]);

  pageNav(p, 'fq', { hint: '先用表格查现象，再完成配对与排错小测；点击「试听提示音」试听内嵌音效，双击可听成功提示音，点「排查口诀」热点看速记。' });

  pageKeyBasics(p, 'fq');

  richNotes(p, {
    minutes: 1,
    script:
      '这一页是排错手册。遇到问题不要慌，按「现象 → 常见原因 → 处理办法」的顺序排查。最常见的有四类：导出后素材不显示，通常是引用了外链图片或系统专有字体，离线环境访问不到，请改用内嵌素材、内置图标与通用字体；动画没播放，先看触发方式是不是 enter、片段是否被禁用，页面第一个入场片段要用固定延迟起步；条件不生效，多半是变量没定义，或运算符与比较值写错；点击没反应，就检查动作引用的节点是不是在当前页、有没有被遮挡。再记一个顺序：素材、动画、变量、节点引用、层级显隐，每改一处就预览一次。请大家完成左边的现象配对和右边的排错小测，点击热点查看口诀，也可以点「试听提示音」听一下内嵌音效。',
    goal: '掌握「现象 → 原因 → 处理办法」的排错思路，能独立定位导出素材、动画、条件与节点引用四类常见问题。',
    points: [
      '素材问题：离线 HTML 只内联项目素材，外链图片、外链音频与专有字体可能加载失败。',
      '动画问题：检查 trigger 是否为 enter、片段 enabled 是否开启，首个入场片段用 delay 起步。',
      '条件问题：变量必须先在项目设置中定义，运算符与比较值要与实际值一致。',
      '节点引用：显示 / 隐藏与动画动作引用的节点必须在当前页，并注意层级与初始显隐。',
      '音频收尾：循环音效要在 pageLeave 或按钮上添加「停止音频」；浮层提示可加隐藏动作或点击空白收起。',
    ],
    question: '为什么「把显示写成切换」会造成第二次点击后内容消失？',
    answer: '「显示」每次只让节点可见；「切换」会在显示与隐藏之间来回切换，所以第二次点击就把刚显示的内容又藏起来了。',
    operation: '在速查表中找到对应现象；完成左侧四组配对与右侧排错小测；点击「排查口诀」热点、双击试听点击音；点击「试听提示音」播放提示音，双击可听成功提示音。',
    transition: '最后，我们用一个发布检查清单把五步串起来，完成通关自测，并给这次学习画上句号。',
    board: '排错口诀：素材内嵌、动画启用、变量条件、节点引用、层级显隐；一次只改一处。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 发布检查清单与通关小结
function buildSummaryPage(): Page {
  const p = page(
    'onb-summary',
    '通关：发布检查清单与总结',
    { type: 'gradient', color: '#0C2A26', color2: '#17463D', angle: 135 },
    { type: 'zoom', duration: 560, easing: 'easeOutCubic' },
  );

  // 彩带特效置于最底层（不参与入场片段，自动播放）
  const confetti = effect({
    id: 'onb-sm-confetti',
    name: '通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.onDark, '#F4C860'],
    count: 84,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });
  add(p, confetti);

  pageHeader(p, 'sm', {
    num: '30 / 30',
    kicker: '通关 · 发布检查与总结',
    title: '发布检查清单与通关小结',
    lead: '导出前按清单逐项确认：内容、素材、动画、交互、交付；排好顺序、答对回顾，再用彩带庆祝一下，然后返回封面或重新学习一遍，把五步变成自己的习惯，常用常新。',
    dark: true,
    shortcut: SHORTCUT_TIP,
  });

  // 左侧：发布检查清单排序
  const checklist = sortable({
    id: 'onb-sm-order',
    name: '发布检查清单排序',
    x: SAFE_LEFT,
    y: 198,
    width: 844,
    height: 396,
    prompt: '把发布前检查清单按推荐顺序排列',
    items: [
      { id: 'onb-sm-item-1', text: '① 内容：把标题、正文与数据换成真实内容' },
      { id: 'onb-sm-item-2', text: '② 表现：核对素材是否内嵌、动画节奏是否自然' },
      { id: 'onb-sm-item-3', text: '③ 交互：逐项验证事件、条件与跳转' },
      { id: 'onb-sm-item-4', text: '④ 交付：导出 HTML 并在目标浏览器实测' },
    ],
    correctOrder: ['onb-sm-item-1', 'onb-sm-item-2', 'onb-sm-item-3', 'onb-sm-item-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'onb_check_order',
    explanation: '先内容、再表现与交互，最后导出实测；任何一步有改动，都回到预览重新确认。',
    correctText: '排序正确！检查顺序清晰。',
    wrongText: '按「内容 → 表现 → 交互 → 交付」再调整一次。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C9BFA9',
      itemTextColor: C.ink,
      activeBg: C.paper,
      activeBorder: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 16,
      radius: 14,
    },
  });
  animate(checklist, 'riseIn', { delay: 80, duration: 420 });
  add(p, checklist);

  // 左侧：要点回顾填空
  const recap = fillBlank({
    id: 'onb-sm-recap',
    name: '五步路线要点回顾填空',
    x: SAFE_LEFT,
    y: 606,
    width: 844,
    height: 290,
    prefix: '要点回顾',
    question: '五步路线回顾：请补全第 2 步与第 5 步的两个关键词。',
    blanks: [
      { id: 'onb-sm-b1', label: '第 2 步：把内容摆整齐的关键词', placeholder: '两个字', answers: ['排版'], width: 120 },
      { id: 'onb-sm-b2', label: '第 5 步：单文件离线交付格式', placeholder: '英文缩写', answers: ['HTML', 'html'], width: 140 },
    ],
    explanation: '第 2 步是排版与图层，第 5 步导出单个离线 HTML；记住「内容 → 表现 → 交互 → 交付」的顺序，返工最少。',
    correctText: '要点全部答对！',
    wrongText: '再回看第 2 步与第 5 步的关键词。',
    variableName: 'onb_review',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.goldLine,
      inputBg: C.paper,
      inputBorder: '#C9BFA9',
      focusColor: C.pine,
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 16,
      questionSize: 21,
      radius: 16,
    },
  });
  animate(recap, 'riseIn', { delay: 100, duration: 420 });
  add(p, recap);

  // 右侧：通关自测
  const finalQuiz = quiz({
    id: 'onb-sm-quiz',
    name: '通关自测选择题',
    x: 968,
    y: 198,
    width: 856,
    height: 490,
    prefix: '通关自测',
    question: '第一次上手，下面哪种做法最稳妥？',
    options: [
      { id: 'onb-sm-opt1', text: '直接做 20 页原创动画，不做预览', correct: false },
      { id: 'onb-sm-opt2', text: '先用模板走通「替换 → 预览 → 导出」全流程', correct: true },
      { id: 'onb-sm-opt3', text: '只改颜色，不看交互配置', correct: false },
      { id: 'onb-sm-opt4', text: '导出后不回浏览器检查', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'onb_poll',
    explanation: '先跑通全流程，再回头优化内容与动效；预览和导出后的实测不能省。',
    correctText: '回答正确！这就是最稳的上手顺序。',
    wrongText: '再想想：哪种做法能最快发现并解决问题？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(finalQuiz, 'riseIn', { delay: 100, duration: 420 });
  add(p, finalQuiz);

  // 右侧：通关进度
  add(
    p,
    tx('onb-sm-prog-label', 968, 692, 760, 24, '通关进度：五步路线已全部走完，可随时点「重新学习」从头再练一遍，或返回封面重看任意一页。', {
      name: '通关进度说明',
      size: 15,
      weight: 600,
      color: C.onDarkSoft,
      valign: 'middle',
      wrap: false,
    }),
  );
  const doneProgress = progress({
    id: 'onb-sm-progress',
    name: '通关进度条',
    x: 968,
    y: 720,
    width: 856,
    height: 24,
    value: 100,
    orientation: 'horizontal',
    trackColor: '#2E6B60',
    fillColor: C.gold,
    fillColor2: C.goldBright,
    radius: 13,
    showLabel: true,
    labelColor: C.goldBright,
    fontSize: 15,
    labelPosition: 'right',
  });
  animate(doneProgress, 'barFill', { delay: 80, duration: 1100 });
  add(p, doneProgress);

  // 右侧：操作按钮组（两行三列）
  const celebrateBtn = actionBtn({
    id: 'onb-sm-celebrate',
    name: '庆祝一下按钮',
    label: '庆祝一下',
    x: 968,
    y: 752,
    width: 274,
    height: 54,
    icon: 'sparkles',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 20,
  });
  const fullBtn = actionBtn({
    id: 'onb-sm-full',
    name: '全屏演示按钮',
    label: '全屏演示',
    x: 1259,
    y: 752,
    width: 274,
    height: 54,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 20,
  });
  const muteBtn = actionBtn({
    id: 'onb-sm-mute',
    name: '停止音频按钮',
    label: '停止音频',
    x: 1550,
    y: 752,
    width: 274,
    height: 54,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 20,
  });
  const restartBtn = actionBtn({
    id: 'onb-sm-restart',
    name: '重新学习按钮',
    label: '重新学习',
    x: 968,
    y: 812,
    width: 274,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'teal',
    fontSize: 20,
  });
  const homeBtn = actionBtn({
    id: 'onb-sm-home',
    name: '返回封面按钮',
    label: '返回封面',
    x: 1259,
    y: 812,
    width: 274,
    height: 54,
    icon: 'home',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 20,
  });
  const resetBtn = actionBtn({
    id: 'onb-sm-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 1550,
    y: 812,
    width: 274,
    height: 54,
    icon: 'undo',
    iconPosition: 'left',
    tone: 'darkGhost',
    fontSize: 20,
  });
  animate(celebrateBtn, 'fadeIn', { delay: 80, duration: 320 });
  animate(fullBtn, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(muteBtn, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(restartBtn, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(homeBtn, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  add(p, celebrateBtn, fullBtn, muteBtn, restartBtn, homeBtn, resetBtn);
  add(
    p,
    tx('onb-sm-motto', 968, 874, 856, 22, '通关口诀：内容真、素材嵌、动画稳、交互通、导出测；先跑通、再优化，五步走完即可交付，导出后到目标电脑实测一次。', {
      name: '通关口诀',
      size: 15,
      weight: 600,
      color: C.onDarkMuted,
      align: 'center',
      valign: 'middle',
      wrap: false,
    }),
  );

  // 隐藏的彩带祝福与排序提醒（浮层）
  add(
    p,
    box('onb-sm-reward-bg', 1120, 290, 640, 120, C.goldBright, {
      radius: 20,
      shadow: true,
      visible: false,
      name: '通关祝福底块',
    }),
    tx(
      'onb-sm-reward-txt',
      1146,
      302,
      590,
      96,
      '恭喜完成五步学习！\n现在就从模板库或空白项目开始，做出你的第一个离线演示。\n想复习时按 R 重新学习，或回到封面重看任意一页。',
      {
        name: '通关祝福文本',
        size: 19,
        weight: 700,
        color: '#1B2825',
        lineHeight: 1.5,
        valign: 'middle',
        visible: false,
      },
    ),
    notice('onb-sm-hint', 1120, 304, 560, 64, '先把左侧检查清单拖成正确顺序并点检查，再来庆祝吧！', {
      bg: C.goldSoft,
      color: '#6B4A10',
      size: 18,
      weight: 700,
      align: 'center',
      visible: false,
    }),
  );

  pageNav(p, 'sm', {
    dark: true,
    hint: '最后一页：排好左侧清单再点「庆祝一下」；按 F 全屏 · H 提示 · R 重新学习 · 点击空白收起浮层，也可返回封面或重置本页。',
    nextLabel: '重新学习',
    nextIcon: 'refresh',
    nextAction: act.restart(),
  });

  // 交互：庆祝（分支判断排序结果）、按钮组、页面事件
  addPress(celebrateBtn);
  interact(celebrateBtn, 'click', [
    act.hide('onb-sm-hint', 'fade'),
    act.branch(
      when('onb_check_order', 'eq', '1'),
      [act.audio('onb-sfx-success', false), act.show('onb-sm-reward-bg', 'pop'), act.show('onb-sm-reward-txt', 'pop')],
      [act.audio('onb-sfx-chime', false), act.show('onb-sm-hint', 'rise')],
    ),
  ]);
  doubleAudio(celebrateBtn, 'onb-sfx-chime');

  addPress(fullBtn);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  doubleAudio(fullBtn, 'onb-sfx-chime');
  hoverTip(fullBtn, 'onb-sm-shortcut');

  addPress(muteBtn);
  interact(muteBtn, 'click', [act.stopAudio()]);

  addPress(restartBtn);
  interact(restartBtn, 'click', [act.restart()]);

  addPress(homeBtn);
  interact(homeBtn, 'click', [act.stopAudio(), act.goto('onb-cover')]);

  addPress(resetBtn);
  interact(resetBtn, 'click', [
    act.resetPage(),
    act.stopAudio(),
    act.hide('onb-sm-reward-bg', 'fade'),
    act.hide('onb-sm-reward-txt', 'fade'),
    act.hide('onb-sm-hint', 'fade'),
    act.hide('onb-sm-shortcut', 'fade'),
  ]);

  interact(p, 'pageEnter', [
    act.wait(700),
    act.show('onb-sm-shortcut', 'rise'),
    act.wait(3200),
    act.hide('onb-sm-shortcut', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('onb-sm-shortcut', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'backgroundClick', [
    act.hide('onb-sm-reward-bg', 'fade'),
    act.hide('onb-sm-reward-txt', 'fade'),
    act.hide('onb-sm-hint', 'fade'),
    act.hide('onb-sm-shortcut', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '走到最后一页，我们用一张发布检查清单把五步串起来。推荐的检查顺序是：先内容，把标题、正文与数据换成真实内容；再表现，核对图片与音频是否全部内嵌、动画节奏是否自然；然后交互，逐项验证事件、条件与跳转；最后交付，导出 HTML 并在目标电脑的浏览器里实测。请大家先把左边四项拖成正确顺序并点击检查，再完成下方的要点回顾：第 2 步的关键词是排版，第 5 步交付的是单个离线 HTML。接着回答通关自测：第一次上手，最稳妥的是先用模板走通「替换 → 预览 → 导出」全流程。全部完成后，点「庆祝一下」，如果清单排序正确，就会播放成功提示音并弹出通关祝福；排序不对也没关系，会提醒你先把清单排好。还可以点击「全屏演示」「停止音频」「重新学习」「返回封面」或「重置本页」，按 R 也能立刻重新学习。',
    goal: '用发布检查清单串联五步路线，完成要点回顾与通关自测，并掌握本页的收尾操作按钮与快捷键。',
    points: [
      '检查顺序：内容 → 表现 → 交互 → 交付；任何一步改动后都要回到预览重新确认。',
      '要点回顾：第 2 步是排版与图层，第 5 步交付单个离线 HTML，这是本课的两个核心关键词。',
      '最稳上手：先用模板走通「替换 → 预览 → 导出」全流程，再逐步优化内容与动效。',
      '收尾操作：重新学习会回到第一页并重置全部变量；返回封面回到第 1 页；重置本页清空本页作答与浮层。',
      '快捷键：F 全屏、H 提示、R 重新学习；点击画布空白处收起所有浮层。',
    ],
    question: '为什么检查清单要把「导出 HTML 并在目标浏览器实测」放在最后一步？',
    answer: '导出实测依赖前面的内容、素材、动画与交互都已确认；放在最后可以一次性验证离线播放、音效与转场，发现问题再回到对应步骤修正。',
    operation: '拖动左侧四项排出检查顺序并点击检查；在要点回顾填入「排版」「HTML」并提交；完成通关自测；点击「庆祝一下」观察分支结果；依次尝试全屏演示、停止音频、重新学习、返回封面、重置本页；按 F / H / R 快捷键，点击空白处收起浮层。',
    transition: '本次手册到这里就结束了。请回到封面，或从模板库挑一套模板，开始做出你自己的第一个离线演示。',
    board: '通关总口诀：内容真、素材嵌、动画稳、交互通、导出测；先跑通、再优化，五步走完就能交付。',
  });
  return p;
}

// ================================================================ 扩展章节（第 10–29 页）：效率加餐、互动工坊与转正考核

/** 扩展页错误摇晃手动片段：判断错误或重复操作时播放 */
function extShake(node: SceneNode, name = '错误摇晃'): AnimationClip {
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

/** 扩展页结果横幅语义色 */
type ExtTone = 'gold' | 'green' | 'coral' | 'pine';
const EXT_TONES: Record<ExtTone, { bg: string; stroke: string; accent: string; title: string; body: string }> = {
  gold: { bg: '#FFF8E6', stroke: '#E7C77A', accent: C.goldDark, title: '#7A5510', body: '#5F4A22' },
  green: { bg: '#EFFAF3', stroke: '#7BC9A0', accent: C.green, title: '#145C3D', body: '#2C5A47' },
  coral: { bg: '#FDF1ED', stroke: '#E2A28E', accent: C.coral, title: '#8A3A26', body: '#6D4438' },
  pine: { bg: '#17453D', stroke: C.gold, accent: C.goldBright, title: C.onDark, body: C.onDarkSoft },
};

/** 初始隐藏的结果横幅（图标 + 标题 + 正文），由交互或条件分支显示 */
function extBanner(o: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  icon: string;
  title: string;
  body: string;
  tone?: ExtTone;
}): GroupNode {
  const tone = EXT_TONES[o.tone ?? 'green'];
  return group(
    [
      box(`${o.id}-bg`, 0, 0, o.w, o.h, tone.bg, { stroke: tone.stroke, strokeWidth: 2.5, radius: 22, shadow: true, name: `${o.title}底块` }),
      icon({
        id: `${o.id}-icon`,
        name: '横幅图标',
        x: 22,
        y: Math.round((o.h - 54) / 2),
        width: 54,
        height: 54,
        icon: o.icon,
        color: tone.accent,
        strokeWidth: 2.2,
      }),
      tx(`${o.id}-title`, 92, 10, o.w - 112, 40, o.title, {
        name: '横幅标题',
        size: 24,
        weight: 800,
        color: tone.title,
        valign: 'middle',
        wrap: false,
      }),
      tx(`${o.id}-body`, 92, 50, o.w - 114, o.h - 58, o.body, {
        name: '横幅正文',
        size: 16,
        color: tone.body,
        lineHeight: 1.5,
        valign: 'middle',
      }),
    ],
    { id: o.id, name: `结果横幅 · ${o.title}`, x: o.x, y: o.y, width: o.w, height: o.h, visible: false },
  );
}

interface ExtPanelOpt {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  body?: string;
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  bg?: string;
  border?: string;
  titleColor?: string;
  bodyColor?: string;
  titleSize?: number;
  bodySize?: number;
  titleY?: number;
  bodyY?: number;
  bodyH?: number;
  shadow?: boolean;
  name?: string;
}

/** 扩展页通用信息面板：底板 + 可选图标 + 标题 + 正文（组节点） */
function extPanel(o: ExtPanelOpt): GroupNode {
  const hasIcon = !!o.icon;
  const children: SceneNode[] = [
    box(`${o.id}-bg`, 0, 0, o.w, o.h, o.bg ?? C.card, {
      stroke: o.border ?? C.rule,
      strokeWidth: 1.5,
      radius: 20,
      shadow: o.shadow !== false,
      name: `${o.name ?? o.title ?? '面板'}底块`,
    }),
  ];
  if (hasIcon && o.icon) {
    children.push(
      icon({
        id: `${o.id}-icon`,
        name: `${o.name ?? o.title ?? '面板'}图标`,
        x: 24,
        y: (o.titleY ?? 18) + 2,
        width: 44,
        height: 44,
        icon: o.icon,
        color: o.iconColor ?? C.pine,
        strokeWidth: 2.1,
        background: { type: 'solid', color: o.iconBg ?? C.tealSoft },
        radius: 12,
      }),
    );
  }
  const textX = hasIcon ? 82 : 24;
  if (o.title) {
    children.push(
      tx(`${o.id}-title`, textX, o.titleY ?? 18, o.w - textX - 22, 36, o.title, {
        name: `${o.name ?? o.title}标题`,
        size: o.titleSize ?? 20,
        weight: 800,
        color: o.titleColor ?? C.ink,
        valign: 'middle',
        wrap: false,
      }),
    );
  }
  if (o.body) {
    const bodyY = o.bodyY ?? (o.title ? 60 : 24);
    children.push(
      tx(`${o.id}-body`, textX, bodyY, o.w - textX - 22, o.bodyH ?? o.h - bodyY - 14, o.body, {
        name: `${o.name ?? o.title ?? '面板'}正文`,
        size: o.bodySize ?? 15,
        color: o.bodyColor ?? C.body,
        lineHeight: 1.5,
      }),
    );
  }
  return group(children, { id: o.id, name: o.name ?? `面板 · ${o.title ?? ''}`, x: o.x, y: o.y, width: o.w, height: o.h });
}

interface ExtChapterCardSpec {
  icon: string;
  title: string;
  body: string;
}
interface ExtChapterHotspotSpec {
  id: string;
  x: number;
  label: string;
  tip: string;
}
interface ExtChapterNotes {
  script: string;
  goal: string;
  points: string[];
  question: string;
  answer: string;
  operation: string;
  transition: string;
  board: string;
}

/** 章节过场页（深色）：章节序号、任务卡、玩法路线、热点与进入按钮；每页约 2 分钟 */
function buildExtChapterPage(o: {
  pageId: string;
  pageName: string;
  key: string;
  num: string;
  index: string;
  kicker: string;
  title: string;
  lead: string;
  cards: ExtChapterCardSpec[];
  pills: string[];
  hotspots: ExtChapterHotspotSpec[];
  ctaLabel: string;
  ctaTarget: string;
  skipLabel: string;
  skipTarget: string;
  hint: string;
  note: string;
  notes: ExtChapterNotes;
}): Page {
  const p = page(
    o.pageId,
    o.pageName,
    { type: 'gradient', color: '#0B2925', color2: '#17463D', angle: 135 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );
  const rows = Math.ceil(o.cards.length / 3);
  const cardW = 536;
  const cardH = rows > 1 ? 170 : 196;
  const cardsBottom = 336 + rows * cardH + (rows - 1) * 18;
  const pillsY = cardsBottom + 16;
  const hotY = pillsY + (rows > 1 ? 62 : 72);
  const ctaY = hotY + (rows > 1 ? 62 : 82);
  const noteY = ctaY + (rows > 1 ? 76 : 90);

  const ring = box(`onb-${o.key}-ring`, 1320, 96, 560, 560, '#000000', {
    kind: 'ellipse',
    name: '章节装饰圆环',
    fillOpacity: 0,
    stroke: C.gold,
    strokeWidth: 2,
    opacity: 0.2,
  });
  const glow = box(`onb-${o.key}-glow`, 1440, 220, 420, 420, C.gold, { kind: 'ellipse', name: '章节暖金光晕', fillOpacity: 0.07 });
  const bigIndex = tx(`onb-${o.key}-index`, 1440, 196, 360, 104, o.index, {
    name: '章节大序号',
    size: 104,
    weight: 900,
    color: C.goldBright,
    align: 'right',
    valign: 'middle',
    family: SERIF_FONT,
    opacity: 0.28,
    wrap: false,
  });

  pageHeader(p, o.key, {
    num: `${o.num} / 30`,
    kicker: o.kicker,
    title: o.title,
    lead: o.lead,
    dark: true,
    shortcut: SHORTCUT_TIP,
  });
  add(p, ring, glow, bigIndex);

  const cards: GroupNode[] = [];
  o.cards.forEach((c, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = SAFE_LEFT + col * (cardW + 24);
    const y = 336 + row * (cardH + 18);
    const titleY = cardH > 180 ? 88 : 76;
    const bodyY = titleY + 40;
    const card = group(
      [
        box(`onb-${o.key}-card${i + 1}-bg`, 0, 0, cardW, cardH, '#133F38', {
          stroke: '#2E6B60',
          strokeWidth: 1.5,
          radius: 22,
          shadow: true,
          name: `任务卡 ${i + 1} 底块`,
        }),
        icon({
          id: `onb-${o.key}-card${i + 1}-icon`,
          name: `任务卡 ${i + 1} 图标`,
          x: 24,
          y: 20,
          width: 50,
          height: 50,
          icon: c.icon,
          color: C.goldBright,
          strokeWidth: 2.1,
          background: { type: 'solid', color: '#1A4B42' },
          radius: 14,
        }),
        tx(`onb-${o.key}-card${i + 1}-num`, cardW - 92, 20, 66, 32, `0${i + 1}`, {
          name: `任务卡 ${i + 1} 序号`,
          size: 24,
          weight: 800,
          color: '#6E938A',
          align: 'right',
          valign: 'middle',
          family: SERIF_FONT,
          wrap: false,
        }),
        tx(`onb-${o.key}-card${i + 1}-title`, 24, titleY, cardW - 48, 36, c.title, {
          name: `任务卡 ${i + 1} 标题`,
          size: 22,
          weight: 800,
          color: C.onDark,
          valign: 'middle',
          wrap: false,
        }),
        tx(`onb-${o.key}-card${i + 1}-body`, 24, bodyY, cardW - 48, cardH - bodyY - 10, c.body, {
          name: `任务卡 ${i + 1} 说明`,
          size: 15,
          color: C.onDarkSoft,
          lineHeight: 1.45,
        }),
      ],
      { id: `onb-${o.key}-card${i + 1}`, name: `章节任务卡 ${i + 1} · ${c.title}`, x, y, width: cardW, height: cardH },
    );
    animate(card, 'pop', { trigger: 'click', duration: 360 });
    interact(card, 'click', [act.audio('onb-sfx-click', false)]);
    cards.push(card);
  });

  const pillGap = 12;
  const pillW = Math.floor((SAFE_RIGHT - SAFE_LEFT - (o.pills.length - 1) * pillGap) / o.pills.length);
  const pills = o.pills.map((label, i) =>
    tx(`onb-${o.key}-pill${i + 1}`, SAFE_LEFT + i * (pillW + pillGap), pillsY, pillW, 46, label, {
      name: `章节玩法 ${i + 1}`,
      size: 16,
      weight: 700,
      color: C.goldBright,
      bg: '#133F38',
      radius: 14,
      padding: 6,
      align: 'center',
      valign: 'middle',
      wrap: false,
    }),
  );

  const hots = o.hotspots.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `章节热点 · ${spec.label}`,
      x: spec.x,
      y: hotY,
      width: 46,
      height: 46,
      label: spec.label,
      tip: spec.tip,
      color: C.coral,
      labelColor: C.onDark,
      labelPosition: 'right',
      pulse: true,
      tipWidth: 340,
    });
    interact(node, 'click', [act.addVar('onb_tips', '1')]);
    return node;
  });
  if (hots.length > 0) doubleAudio(hots[0], 'onb-sfx-click');

  const cta = actionBtn({
    id: `onb-${o.key}-cta`,
    name: '进入本章按钮',
    label: o.ctaLabel,
    x: SAFE_LEFT,
    y: ctaY,
    width: 430,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'gold',
    fontSize: 22,
  });
  addPress(cta);
  interact(cta, 'click', [act.audio('onb-sfx-click', false), act.goto(o.ctaTarget)]);

  const skip = actionBtn({
    id: `onb-${o.key}-skip`,
    name: '跳过本章按钮',
    label: o.skipLabel,
    x: 548,
    y: ctaY + 4,
    width: 360,
    height: 56,
    icon: 'chevronRight',
    iconPosition: 'right',
    tone: 'darkGhost',
    fontSize: 18,
  });
  interact(skip, 'click', [act.goto(o.skipTarget)]);

  const hint = tx(`onb-${o.key}-hint`, 936, ctaY + 10, 792, 44, o.hint, {
    name: '章节操作提示',
    size: 16,
    color: C.onDarkMuted,
    valign: 'middle',
    wrap: false,
  });

  const note = tx(`onb-${o.key}-note`, SAFE_LEFT, noteY, 1728, 56, o.note, {
    name: '章节路线说明',
    size: 16,
    weight: 600,
    color: C.onDarkSoft,
    bg: '#133F38',
    radius: 16,
    padding: 12,
    valign: 'middle',
    wrap: false,
  });

  add(p, ...cards, ...pills, ...hots, cta, skip, hint, note);
  pageFooter(p, o.key, o.num, true);

  pageKeyBasics(p, o.key);

  animate(ring, 'fadeIn', { startMode: 'delay', delay: 80, duration: 600 });
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 60, duration: 520 }));
  pills.forEach((pill, i) => animate(pill, 'fadeIn', { startMode: 'delay', delay: 420 + i * 40, duration: 360 }));
  hots.forEach((h, i) => animate(h, 'pop', { startMode: 'delay', delay: 520 + i * 40, duration: 420 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 560, duration: 420 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 620, duration: 420 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 660, duration: 360 });
  animate(note, 'riseIn', { startMode: 'delay', delay: 680, duration: 420 });
  animate(ring, 'pulseLoop', { startMode: 'delay', delay: 220, duration: 5200 });
  animate(bigIndex, 'float', { startMode: 'delay', delay: 320, duration: 5600 });

  richNotes(p, {
    minutes: 2,
    script: o.notes.script,
    goal: o.notes.goal,
    points: o.notes.points,
    question: o.notes.question,
    answer: o.notes.answer,
    operation: o.notes.operation,
    transition: o.notes.transition,
    board: o.notes.board,
  });
  return p;
}

// ---------------------------------------------------------------- 10 第 5 章：实习效率加餐（章节过场）
function buildExt10ChapterPage(): Page {
  return buildExtChapterPage({
    pageId: 'onb-ext10',
    pageName: '第 5 章：实习效率加餐',
    key: 'e10',
    num: '10',
    index: '05',
    kicker: '第 5 章 · 效率加餐',
    title: '实习效率加餐：5 个练习把速度提上来',
    lead: '五步走完不算结束：这一章用 5 页小练习，把选页、排版、加动画和改交互的速度再提一档；每一页都能点一点，学完马上用得上。',
    cards: [
      { icon: 'keyboard', title: '快捷键记忆翻牌', body: '6 张翻牌记住 Ctrl+Z、Ctrl+G、Ctrl+E 等高频组合键。' },
      { icon: 'search', title: '界面找入口', body: '5 个热点找出导出、新建版式、添加交互等高频入口。' },
      { icon: 'target', title: '打地鼠算术闯关', body: '30 ÷ 5 = ？算出答案就敲几只地鼠，敲满即通关。' },
    ],
    pills: ['① 快捷键记忆翻牌', '② 界面找入口', '③ 打地鼠算术闯关', '④ 时间线顺序连点', '⑤ 导出检查清单'],
    hotspots: [
      {
        id: 'onb-e10-hs-task',
        x: 120,
        label: '本章任务',
        tip: '本章 5 页：快捷键记忆翻牌 → 界面找入口 → 打地鼠算术闯关 → 时间线操作顺序连点 → 导出检查清单勾选。每页约 2 分钟，边玩边把快捷键与高频入口记牢。',
      },
      {
        id: 'onb-e10-hs-goal',
        x: 420,
        label: '通关目标',
        tip: '学完本章，你能脱口说出 6 组高频快捷键、指出 5 个常用入口的位置，并在 60 秒内完成导出前自查清单；全部完成后进入第 6 章互动工坊。',
      },
    ],
    ctaLabel: '进入：快捷键记忆翻牌',
    ctaTarget: 'onb-ext11',
    skipLabel: '跳过加餐，直接去互动工坊',
    skipTarget: 'onb-ext16',
    hint: '点击任务卡会弹动并播放点击音；点左下热点查看本章任务与通关目标。',
    note: '本章 5 页 · 全课共 30 页，约 58 分钟 · 学完可在最后一页参加通关自测。',
    notes: {
      script:
        '欢迎来到第 5 章“实习效率加餐”。前面五步已经走完，这一章我们把速度提上来：5 页内容分别是快捷键记忆翻牌、界面找入口、打地鼠算术闯关、时间线操作顺序连点与导出检查清单勾选。全课共 30 页，约 58 分钟，本章占 5 页、约 10 分钟。请大家先点右侧三张任务卡听一声点击音，再点左下两个热点看本章任务与通关目标；点「进入：快捷键记忆翻牌」开始，或点「跳过加餐，直接去互动工坊」。',
      goal: '明确第 5 章范围与目标：用 5 个小练习把高频快捷键、常用入口与导出自查变成肌肉记忆。',
      points: [
        '本章 5 页：快捷键翻牌、界面寻宝、打地鼠算术、时间线顺序连点、导出检查清单。',
        '每页都能反复重玩：计数、重置与提示按钮都已备好。',
        '完成本章后继续第 6 章互动工坊与第 7 章转正考核。',
      ],
      question: '学了快捷键，为什么还要练“顺序连点”？',
      answer:
        '快捷键记的是单个动作，顺序连点练的是工作流程：先选节点、再添片段、调时序、设触发、最后预览；顺序对了，动画配置才不会返工。',
      operation:
        '点击右侧任意任务卡；点击左下两个热点查看本章任务与通关目标；点击「进入：快捷键记忆翻牌」进入第 11 页，或点击「跳过加餐，直接去互动工坊」跳到第 16 页；按 F 切换全屏，按 H 查看快捷键提示。',
      transition: '先来热身：6 张快捷键翻牌，翻面核对高频组合键。',
      board: '效率口诀：快捷键要熟、入口要准、顺序要对、清单要全。',
    },
  });
}

// ---------------------------------------------------------------- 11 快捷键记忆翻牌
function buildExt11Page(): Page {
  const p = page(
    'onb-ext11',
    '快捷键记忆翻牌',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 155 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e11', {
    num: '11 / 30',
    kicker: '第 5 章 · 效率加餐 · 翻牌记忆',
    title: '快捷键记忆翻牌：6 组高频键一翻就会',
    lead: '先看正面的操作需求，在心里说出对应快捷键，再点击卡片翻面核对；6 张全对后点「看记忆口诀」把规律串起来，再用 60 秒计时器自测一次。',
    shortcut: SHORTCUT_TIP,
  });

  const flipSpecs = [
    {
      frontTitle: '撤销上一步操作',
      frontBody: '写错了想退回上一步，按什么组合键？',
      backTitle: 'Ctrl + Z',
      backBody: 'Ctrl + Z 撤销；Ctrl + Shift + Z 或 Ctrl + Y 重做，可以连续撤销多步。',
      frontBg: C.card,
      frontAccent: C.pine,
      backBg: C.pine,
      backAccent: C.goldBright,
    },
    {
      frontTitle: '把 3 个节点成组',
      frontBody: '选中三个节点后，怎样一步把它们合成一组？',
      backTitle: 'Ctrl + G',
      backBody: 'Ctrl + G 成组，Ctrl + Shift + G 取消成组；组内子节点会跟着组一起移动。',
      frontBg: C.cardWarm,
      frontAccent: C.goldDark,
      backBg: C.pineDeep,
      backAccent: C.goldBright,
    },
    {
      frontTitle: '原地复制一个节点',
      frontBody: '想马上再得到一个一模一样的节点，按什么？',
      backTitle: 'Ctrl + D',
      backBody: 'Ctrl + D 原地复制；Ctrl + C 复制、Ctrl + V 粘贴、Ctrl + X 剪切。',
      frontBg: C.card,
      frontAccent: C.pine,
      backBg: '#17453D',
      backAccent: C.teal,
    },
    {
      frontTitle: '打开导出对话框',
      frontBody: '不想翻菜单，哪一个键能直接跳到导出？',
      backTitle: 'Ctrl + E',
      backBody: 'Ctrl + E 打开导出；Ctrl + Enter 打开预览；Ctrl + S 手动保存到本地。',
      frontBg: C.cardWarm,
      frontAccent: C.goldDark,
      backBg: C.pine,
      backAccent: C.goldBright,
    },
    {
      frontTitle: '查找并替换文字',
      frontBody: '十几页里要改同一个词，按什么最快？',
      backTitle: 'Ctrl + F',
      backBody: 'Ctrl + F 打开查找替换；选中单个文字节点按 Enter 可直接编辑。',
      frontBg: C.card,
      frontAccent: C.pine,
      backBg: C.pineDeep,
      backAccent: C.goldBright,
    },
    {
      frontTitle: '把节点移动 10 像素',
      frontBody: '方向键一次只动 1px，怎么一次走 10px？',
      backTitle: 'Shift + 方向键',
      backBody: '方向键微调 1px，Shift + 方向键一次 10px；按 ] 上移一层，按 [ 下移一层。',
      frontBg: C.cardWarm,
      frontAccent: C.goldDark,
      backBg: C.pine,
      backAccent: C.goldBright,
    },
  ];

  const flipNodes = flipSpecs.map((spec, i) =>
    flip({
      id: `onb-e11-flip${i + 1}`,
      name: `翻转卡 · ${spec.frontTitle}`,
      x: SAFE_LEFT + (i % 3) * 564,
      y: 204 + Math.floor(i / 3) * 252,
      width: 540,
      height: 236,
      radius: 20,
      titleSize: 23,
      bodySize: 15,
      hint: '点击卡片翻面',
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    }),
  );

  const timerNode = timer({
    id: 'onb-e11-timer',
    name: '60 秒翻牌自测计时器',
    x: SAFE_LEFT,
    y: 720,
    width: 290,
    height: 130,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！再来一轮',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.pine, fontSize: 38, radius: 18 },
  });

  const promptCard = group(
    [
      box('onb-e11-prompt-bg', 0, 0, 626, 130, C.card, {
        stroke: C.rule,
        strokeWidth: 1.5,
        radius: 18,
        shadow: true,
        name: '翻牌自测说明卡底块',
      }),
      tx('onb-e11-prompt-title', 24, 14, 578, 32, '翻牌自测怎么做', {
        name: '翻牌自测说明标题',
        size: 19,
        weight: 800,
        color: C.ink,
        valign: 'middle',
        wrap: false,
      }),
      tx('onb-e11-prompt-body', 24, 48, 578, 72, '① 先读正面需求，心里说出组合键；② 点击卡片翻面核对；③ 记下说错的卡片，再翻一遍直到 6 张全对。', {
        name: '翻牌自测说明正文',
        size: 15,
        color: C.body,
        lineHeight: 1.5,
      }),
    ],
    { id: 'onb-e11-prompt', name: '翻牌自测说明卡', x: 410, y: 720, width: 626, height: 130 },
  );

  const hsTest = hotspot({
    id: 'onb-e11-hs',
    name: '热点 · 翻牌自测法',
    x: 1060,
    y: 730,
    width: 44,
    height: 44,
    label: '翻牌自测法',
    tip: '翻牌自测比看清单更牢：先在正面读需求、心里说出组合键，再翻面核对；说错的卡片对折一次再重来，直到 6 张全对。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  interact(hsTest, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsTest, 'onb-sfx-click');

  const tipBtn = actionBtn({
    id: 'onb-e11-tipbtn',
    name: '看记忆口诀按钮',
    label: '看记忆口诀',
    x: 1360,
    y: 722,
    width: 240,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 19,
  });
  addPress(tipBtn);
  interact(tipBtn, 'click', [act.toggle('onb-e11-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(tipBtn, 'onb-sfx-chime');

  const tip = notice(
    'onb-e11-tip',
    1060,
    792,
    764,
    56,
    '口诀：Ctrl 管文件与编辑，Shift 加量或反做（重做 / 取消成组），方向键微调 1，Shift 加 10，按 ? 看总表。',
    { bg: C.goldSoft, color: C.ink, size: 15, visible: false },
  );

  add(p, ...flipNodes, timerNode, promptCard, hsTest, tipBtn, tip);
  pageFooter(p, 'e11', '11');
  pageNav(p, 'e11', {
    hint: '先读正面需求再点击卡片翻面核对；点「看记忆口诀」展开或收起口诀；点计时器开始 60 秒自测，点击空白处也可收起口诀。',
  });

  flipNodes.forEach((node, i) => animate(node, 'riseIn', { startMode: 'delay', delay: 120 + i * 50, duration: 440 }));
  animate(timerNode, 'riseIn', { startMode: 'delay', delay: 420, duration: 420 });
  animate(promptCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 420 });
  animate(hsTest, 'pop', { startMode: 'delay', delay: 500, duration: 420 });
  animate(tipBtn, 'fadeIn', { startMode: 'delay', delay: 540, duration: 320 });

  pageKeyBasics(p, 'e11', [act.hide('onb-e11-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是快捷键记忆翻牌。屏幕上有 6 张卡，正面是一个操作需求，背面是对应的组合键和补充说明。请学生先读正面，在心里说出答案，再点击卡片翻面核对——比如“把 3 个节点成组”是 Ctrl + G，“打开导出对话框”是 Ctrl + E。说错的卡片可以在心里标记一下，再翻一遍，直到 6 张全对。翻完以后点「看记忆口诀」，把规律串起来：Ctrl 管文件与编辑，Shift 加量或反做，方向键微调 1px、Shift 加 10px。左下角有一个 60 秒计时器，可以给自己定个目标：60 秒内把 6 张卡全部翻对。最后提醒一句：在编辑器里按 ? 可以随时打开快捷键总表。',
    goal: '记住 6 组高频快捷键，并理解 Ctrl、Shift 在编辑、层级与缩放操作中的分工。',
    points: [
      'Ctrl + Z 撤销、Ctrl + Shift + Z / Ctrl + Y 重做。',
      'Ctrl + G 成组、Ctrl + Shift + G 取消成组；Ctrl + D 原地复制。',
      'Ctrl + E 导出、Ctrl + Enter 预览、Ctrl + S 保存、Ctrl + F 查找替换。',
      '方向键微调 1px，Shift + 方向键一次 10px；] / [ 调整层级。',
      '点击卡片翻面核对；计时器可做 60 秒自测，点「看记忆口诀」查看记忆规律。',
    ],
    question: '为什么说“Ctrl 管文件与编辑，Shift 加量或反做”？能各举一个例子吗？',
    answer:
      'Ctrl 对应基础编辑与文件操作，如 Ctrl + Z 撤销、Ctrl + F 查找替换、Ctrl + E 导出、Ctrl + S 保存；Shift 表示加量或反向，如 Shift + 方向键一次移动 10px（加量），Ctrl + Shift + Z 重做、Ctrl + Shift + G 取消成组（反做）。',
    operation:
      '依次点击 6 张卡片翻面核对快捷键；点「看记忆口诀」展开或收起口诀；点击空白处收起口诀；点左下计时器开始 60 秒自测；按 F 全屏、按 H 查看提示。',
    transition: '快捷键记熟了，再来玩一局“界面找入口”，把高频入口的位置找出来。',
    board: '快捷键口诀：Ctrl 管文件与编辑，Shift 加量或反做；方向微调 1，Shift 一次 10。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 界面找入口
function buildExt12Page(): Page {
  const p = page(
    'onb-ext12',
    '界面找入口',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e12', {
    num: '12 / 30',
    kicker: '第 5 章 · 效率加餐 · 热点寻宝',
    title: '界面寻宝：5 个高频入口在哪？',
    lead: '示意图上藏着 5 个高频入口：导出、新建版式、画布吸附、添加交互与时间线片段；每个热点首次点开算找到 1 个，集满 5 个触发通关。',
    shortcut: SHORTCUT_TIP,
  });

  const mapImg = pic(
    'onb-e12-map',
    SAFE_LEFT,
    198,
    960,
    560,
    'onb-asset-map',
    '编辑器界面示意图：顶栏、工具轨、左侧面板、画布、属性面板与底部时间线六个区域，画布上有选中节点和吸附参考线',
    '界面示意图 · 寻宝地图',
    { radius: 24, shadow: true },
  );

  const findSpecs = [
    {
      id: 'onb-e12-hs-export',
      x: 956,
      y: 199,
      label: '导出按钮',
      pos: 'bottom' as const,
      checkX: 922,
      checkY: 205,
      row: '① 顶栏「导出」按钮',
      icon: 'download',
      tip: '顶栏「导出」：打开导出对话框，设置页面标题、控制条、键盘操作、进度条、循环翻页与包含备注，还能看到体积拆分并生成 iframe 嵌入代码。',
    },
    {
      id: 'onb-e12-hs-page',
      x: 208,
      y: 508,
      label: '新建版式',
      pos: 'right' as const,
      checkX: 174,
      checkY: 514,
      row: '② 左侧「新建页面 / 版式」',
      icon: 'pages',
      tip: '左侧「页面」面板里的入口，可选 16 套内置布局，也可以插入「我的模板」；插入后会自动选中新增节点，方便整体移动。',
    },
    {
      id: 'onb-e12-hs-snap',
      x: 510,
      y: 400,
      label: '选中与吸附',
      pos: 'right' as const,
      checkX: 476,
      checkY: 406,
      row: '③ 画布中的选中与吸附',
      icon: 'cursor',
      tip: '画布选中与吸附：单击选中、按住 Shift 多选、空白处框选；靠近参考线会自动吸附（金色虚线），按住 Alt 可以临时忽略吸附。',
    },
    {
      id: 'onb-e12-hs-act',
      x: 889,
      y: 663,
      label: '添加交互',
      pos: 'left' as const,
      checkX: 855,
      checkY: 669,
      row: '④ 属性面板「添加交互」',
      icon: 'settings',
      tip: '属性面板「添加交互」：为选中的节点添加事件（click / hoverEnter / pressDown 等），再按顺序配置条件与动作；悬停类事件要成对配置。',
    },
    {
      id: 'onb-e12-hs-tl',
      x: 283,
      y: 646,
      label: '时间线片段',
      pos: 'right' as const,
      checkX: 249,
      checkY: 652,
      row: '⑤ 底部时间线「动画片段」',
      icon: 'play',
      tip: '底部时间线「动画片段」：按节点排布入场片段，拖片段条改延迟、拖右侧手柄改时长；click / hover / manual 触发式片段单独列出。',
    },
  ];

  const hots: SceneNode[] = [];
  const checks: SceneNode[] = [];
  findSpecs.forEach((spec, i) => {
    const hVar = `ext12_h${i + 1}`;
    const hs = hotspot({
      id: spec.id,
      name: `寻宝热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 44,
      height: 44,
      label: spec.label,
      tip: spec.tip,
      color: C.coral,
      labelColor: C.ink,
      labelPosition: spec.pos,
      pulse: true,
      tipWidth: 330,
    });
    interact(hs, 'click', [
      act.audio('onb-sfx-click', false),
      act.branch(
        when('ext12_found', 'lt', '5'),
        [
          act.addVar('ext12_found', '1'),
          act.setVar(hVar, '1'),
          act.show(`onb-e12-check${i + 1}`, 'pop'),
          act.branch(when('ext12_found', 'gte', '5'), [
            act.audio('onb-sfx-success', false),
            act.show('onb-e12-win', 'pop'),
            act.show('onb-e12-confetti', 'none'),
          ], []),
        ],
        [],
      ),
    ], { condition: when(hVar, 'eq', '0') });
    hots.push(hs);
    checks.push(
      icon({
        id: `onb-e12-check${i + 1}`,
        name: `寻宝对勾 ${i + 1}`,
        x: spec.checkX,
        y: spec.checkY,
        width: 32,
        height: 32,
        icon: 'check',
        color: '#FFFFFF',
        strokeWidth: 2.6,
        background: { type: 'solid', color: C.green },
        radius: 16,
        visible: false,
      }),
    );
  });
  doubleAudio(hots[0], 'onb-sfx-chime');

  // 右侧：寻宝任务卡
  const taskChildren: SceneNode[] = [
    box('onb-e12-task-bg', 0, 0, 728, 356, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: '寻宝任务卡底块' }),
    icon({ id: 'onb-e12-task-icon', name: '寻宝任务图标', x: 24, y: 18, width: 44, height: 44, icon: 'search', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 12 }),
    tx('onb-e12-task-title', 80, 16, 620, 40, '寻宝任务卡：5 个高频入口', { name: '寻宝任务卡标题', size: 21, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
    tx('onb-e12-task-sub', 80, 54, 620, 26, '在示意图上找到并点开对应的红色热点', { name: '寻宝任务卡说明', size: 14, color: C.muted, valign: 'middle', wrap: false }),
  ];
  findSpecs.forEach((spec, i) => {
    const y = 88 + i * 52;
    taskChildren.push(
      icon({ id: `onb-e12-task-row${i + 1}-icon`, name: `任务行 ${i + 1} 图标`, x: 24, y: y + 2, width: 36, height: 36, icon: spec.icon, color: C.pine, strokeWidth: 2, background: { type: 'solid', color: C.tealSoft }, radius: 10 }),
      tx(`onb-e12-task-row${i + 1}`, 72, y, 640, 44, spec.row, { name: `任务行 ${i + 1}`, size: 17, weight: 600, color: C.body, valign: 'middle', wrap: false }),
    );
  });
  const taskCard = group(taskChildren, { id: 'onb-e12-task', name: '寻宝任务卡', x: 1096, y: 198, width: 728, height: 356 });

  const flipWhy = flip({
    id: 'onb-e12-flip',
    name: '翻转卡 · 为什么用热点',
    x: 1096,
    y: 578,
    width: 728,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '为什么用热点做寻宝？',
      body: '热点把说明藏进点击里：页面上只留一个红色圆点，讲到哪里点哪里，不占版面。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '热点三要素',
      body: 'label 是圆点旁的短标签，tip 是点开后的详细说明，pulse 控制呼吸动画；多个热点能在同一页组成任务。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });

  const win = extBanner({
    id: 'onb-e12-win',
    x: 136,
    y: 400,
    w: 880,
    h: 120,
    icon: 'trophy',
    title: '5 个入口全部找到，寻宝通关！',
    body: '导出、新建版式、画布吸附、添加交互、时间线片段：记住它们的位置，编辑效率立刻提升。',
    tone: 'green',
  });

  const confetti = effect({
    id: 'onb-e12-confetti',
    name: '寻宝通关彩带特效',
    x: SAFE_LEFT,
    y: 198,
    width: 960,
    height: 560,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.pine, '#FFFFFF'],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const countText = tx('onb-e12-count', SAFE_LEFT, 772, 420, 56, '已找到 {{ext12_found}} / 5 个入口', {
    name: '寻宝计数',
    size: 22,
    weight: 800,
    color: C.onDark,
    bg: C.pine,
    radius: 16,
    padding: 6,
    align: 'center',
    valign: 'middle',
    wrap: false,
  });

  const resetBtn = actionBtn({
    id: 'onb-e12-reset',
    name: '重新寻宝按钮',
    label: '重新开始',
    x: 532,
    y: 772,
    width: 190,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  addPress(resetBtn);
  doubleAudio(resetBtn, 'onb-sfx-chime');

  const hintBtn = actionBtn({
    id: 'onb-e12-hintbtn',
    name: '寻宝提示按钮',
    label: '寻宝提示',
    x: 736,
    y: 772,
    width: 190,
    height: 56,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  addPress(hintBtn);
  interact(hintBtn, 'click', [act.toggle('onb-e12-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(hintBtn, 'onb-sfx-chime');

  const caption = tx(
    'onb-e12-caption',
    SAFE_LEFT,
    840,
    960,
    56,
    '寻宝规则：每个热点首次点开算 1 个，集满 5 个出现通关横幅与彩带；点「重新开始」清零重来。',
    { name: '寻宝规则说明', size: 16, color: C.muted, lineHeight: 1.5 },
  );

  const tip = notice(
    'onb-e12-tip',
    1096,
    786,
    728,
    78,
    '寻宝提示：先看任务卡记住 5 个目标，再在示意图上找；找不到时先找带文字的按钮，例如「导出」和「添加交互」。',
    { bg: C.goldSoft, color: C.ink, size: 15, visible: false },
  );

  const resetFind = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext12_found', '0'),
    ...findSpecs.map((_, i) => act.setVar(`ext12_h${i + 1}`, '0')),
    act.hide('onb-e12-win', 'none'),
    act.hide('onb-e12-confetti', 'none'),
    ...findSpecs.map((_, i) => act.hide(`onb-e12-check${i + 1}`, 'none')),
  ];
  interact(resetBtn, 'click', resetFind(true));
  interact(p, 'pageEnter', resetFind(false));
  interact(p, 'keyDown', resetFind(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, mapImg, ...hots, ...checks, taskCard, flipWhy, win, confetti, countText, resetBtn, hintBtn, caption, tip);
  pageFooter(p, 'e12', '12');
  pageNav(p, 'e12', {
    hint: '依次点开示意图上的 5 个热点；点「寻宝提示」查看线索，点「重新开始」或按 R 清零；点击空白处收起提示。',
  });
  pageKeyBasics(p, 'e12', [act.hide('onb-e12-tip', 'fade')]);

  animate(mapImg, 'riseIn', { startMode: 'delay', delay: 80, duration: 520 });
  animate(taskCard, 'slideInRight', { startMode: 'delay', delay: 100, duration: 560 });
  animate(flipWhy, 'riseIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(countText, 'riseIn', { startMode: 'delay', delay: 300, duration: 420 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 340, duration: 320 });
  animate(hintBtn, 'fadeIn', { startMode: 'delay', delay: 380, duration: 320 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 420, duration: 320 });
  hots.forEach((hs, i) => animate(hs, 'pop', { startMode: 'delay', delay: 220 + i * 40, duration: 420 }));

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是“界面找入口”。示意图上藏着 5 个高频入口，点击每个红色热点就能弹出说明，同时右上角任务卡会告诉你它是什么。请学生按任务卡逐个找：① 顶栏「导出」按钮，打开导出对话框；② 左侧「新建页面 / 版式」，能选 16 套内置布局或我的模板；③ 画布里的选中与吸附，靠近参考线会出现金色虚线；④ 属性面板的「添加交互」，用来配事件、条件与动作；⑤ 底部时间线的「动画片段」，拖片段条改延迟、拖手柄改时长。每个热点第一次点开时，下方计数“已找到 x / 5 个入口”就加 1，重复点同一个热点不会重复计数；集满 5 个会出现通关横幅并撒下彩带。找不到时可以点「寻宝提示」，想重来点「重新开始」或按 R。',
    goal: '能在地图式的界面里快速指出 5 个高频入口的位置，并说出每个入口的主要用途。',
    points: [
      '5 个入口：顶栏导出、左侧新建版式、画布选中与吸附、属性面板添加交互、底部时间线片段。',
      '每个热点首次点开计数 +1，集满 5 个出现通关横幅与彩带。',
      '热点点击会弹出说明气泡；点「寻宝提示」可查看线索，点「重新开始」或按 R 清零。',
      '记住位置比记住菜单更快：常用入口都在顶栏、左侧面板、属性面板与底部时间线里。',
    ],
    question: '为什么说“导入与导出、页面管理和动画片段都不在画布里”？它们分别在哪个区域？',
    answer:
      '导入导出在顶栏，页面管理与新建版式在左侧「页面」面板，动画片段在底部时间线；画布只负责摆放、选中与对齐，各区域各司其职。',
    operation:
      '依次点击示意图上的 5 个热点；点「寻宝提示」展开提示，点空白处收起；点「重新开始」或按 R 清零计数与对勾；按 F 全屏、按 H 查看提示。',
    transition: '入口都认全了，下一关我们用算术考考你：30 ÷ 5 等于几，就敲几只地鼠。',
    board: '寻宝口诀：顶栏导出、左侧版式、画布吸附、属性加交互、底部排片段。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 打地鼠算术闯关
function buildExt13Page(): Page {
  const p = page(
    'onb-ext13',
    '打地鼠算术闯关',
    { type: 'gradient', color: '#FBF7EC', color2: '#EDE3CF', angle: 160 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e13', {
    num: '13 / 30',
    kicker: '第 5 章 · 效率加餐 · 打地鼠',
    title: '打地鼠算术：算对再敲，敲满就通关',
    lead: '题面：把 30 页平均分给 5 步路线，每一步分到几页？算出答案，答案是多少就敲几只地鼠；敲满即通关，敲多了只会摇晃提醒。',
    shortcut: SHORTCUT_TIP,
  });

  const resetBtn = actionBtn({
    id: 'onb-e13-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: 26,
    y: 368,
    width: 232,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 19,
  });
  const tipBtn = actionBtn({
    id: 'onb-e13-tipbtn',
    name: '看算式提示按钮',
    label: '看算式提示',
    x: 276,
    y: 368,
    width: 234,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 19,
  });
  const tip = notice(
    'onb-e13-tip',
    26,
    440,
    484,
    124,
    '提示：30 ÷ 5 = 6。把 30 页平均分成 5 份，每份就是 6 页；每步 6 页，就敲 6 只地鼠！',
    { bg: C.goldSoft, color: C.ink, size: 16, visible: false },
  );

  const panel = group(
    [
      box('onb-e13-panel-bg', 0, 0, 536, 610, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 24, shadow: true, name: '算一算再敲面板底块' }),
      tx('onb-e13-badge', 26, 22, 240, 34, '闯关 · 算页数再敲', { name: '打地鼠徽标', size: 15, weight: 700, color: C.goldDark, bg: C.goldSoft, radius: 17, padding: 4, align: 'center', valign: 'middle', wrap: false }),
      tx('onb-e13-step1', 26, 74, 484, 40, '① 共 30 页，平均分给 5 步路线', { name: '题面第 1 行', size: 21, weight: 700, color: C.ink, valign: 'middle', wrap: false }),
      tx('onb-e13-step2', 26, 120, 484, 46, '② 30 ÷ 5 = ？页 / 步', { name: '题面第 2 行', size: 25, weight: 800, color: C.pine, valign: 'middle', wrap: false }),
      tx('onb-e13-ask', 26, 174, 484, 58, '问：每一步分到几页？算准每步页数，敲几只地鼠。', { name: '题面提问', size: 17, color: C.body, lineHeight: 1.5 }),
      tx('onb-e13-counter', 26, 244, 484, 60, '已敲击 {{ext13_hits}} / 6 只', { name: '敲击计数', size: 28, weight: 800, color: C.onDark, bg: C.pine, radius: 16, padding: 4, align: 'center', valign: 'middle', wrap: false }),
      tx('onb-e13-state', 26, 316, 484, 32, '{{ext13_hits == "6" ? "达标！每步 6 页全敲中" : ext13_hits == "0" ? "还没有敲击：先算出 30 ÷ 5" : "继续敲，数准每步页数"}}', { name: '敲击状态提示', size: 17, weight: 700, color: C.pineDeep, align: 'center', valign: 'middle', wrap: false }),
      resetBtn,
      tipBtn,
      tip,
      tx('onb-e13-note', 26, 570, 484, 30, '点「重新开始」可重置计数，让 9 只地鼠全部回洞。', { name: '重置说明', size: 13, color: C.muted, valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e13-panel', name: '算一算再敲面板', x: SAFE_LEFT, y: 198, width: 536, height: 610 },
  );

  const boardBg = box('onb-e13-board-bg', 672, 198, 1152, 660, '#FBF6EA', {
    kind: 'roundRect',
    name: '地鼠场底板',
    stroke: C.goldLine,
    strokeWidth: 2,
    radius: 28,
    shadow: true,
  });
  const boardStatus = tx('onb-e13-board-status', 736, 210, 920, 44, '已敲击 {{ext13_hits}} / 6 只 · 敲满 6 只即通关', {
    name: '场地顶部计数',
    size: 24,
    weight: 800,
    color: C.ink,
    align: 'center',
    valign: 'middle',
    wrap: false,
  });
  const boardDeco = icon({ id: 'onb-e13-board-deco', name: '地鼠场装饰靶心', x: 1704, y: 206, width: 56, height: 56, icon: 'target', color: '#C9B78F', strokeWidth: 1.8 });

  const moundLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  const cols = [828, 1148, 1468];
  const rowsY = [296, 494, 692];
  for (let i = 0; i < 9; i += 1) {
    const n = i + 1;
    const x = cols[i % 3];
    const y = rowsY[Math.floor(i / 3)];
    moundLayer.push(
      box(`onb-e13-mound${n}`, x + 8, y + 64, 184, 52, '#D9C6A5', {
        kind: 'ellipse',
        name: `地洞 ${n}`,
        stroke: '#B99C71',
        strokeWidth: 2,
      }),
    );
    const mole = btn({
      id: `onb-e13-mole${n}`,
      name: `地鼠 ${n}`,
      x,
      y,
      width: 200,
      height: 104,
      label: `地鼠 ${n}`,
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: '#8B5E3A',
        hoverBackground: '#A4714A',
        textColor: '#FFF7E6',
        fontSize: 22,
        fontWeight: 700,
        radius: 44,
        borderColor: '#5E3C22',
        borderWidth: 3,
        paddingX: 14,
      },
    });
    const shake = extShake(mole, '敲多摇晃');
    interact(mole, 'click', [
      act.audio('onb-sfx-click', false),
      act.branch(
        when('ext13_hits', 'lt', '6'),
        [
          act.addVar('ext13_hits', '1'),
          act.hide(mole.id, 'pop'),
          act.show('onb-e13-spark', 'none'),
          act.branch(when('ext13_hits', 'gte', '6'), [
            act.show('onb-e13-win', 'pop'),
            act.show('onb-e13-confetti', 'none'),
            act.audio('onb-sfx-success', false),
          ], []),
        ],
        [act.play(mole.id, shake.id)],
      ),
    ]);
    moleButtons.push(mole);
    moundLayer.push(mole);
  }

  const win = extBanner({
    id: 'onb-e13-win',
    x: 720,
    y: 390,
    w: 1056,
    h: 120,
    icon: 'trophy',
    title: '通关成功！6 只地鼠全敲中',
    body: '30 ÷ 5 = 6：把 30 页平均分给 5 步路线，每一步正好 6 页。敲满 6 只，任务完成！',
    tone: 'green',
  });
  const spark = effect({
    id: 'onb-e13-spark',
    name: '敲击星光特效',
    x: 672,
    y: 198,
    width: 1152,
    height: 660,
    kind: 'sparkles',
    colors: [C.goldBright, C.teal, C.coral, '#FFFFFF'],
    count: 18,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'onb-e13-confetti',
    name: '地鼠通关彩带特效',
    x: 672,
    y: 198,
    width: 1152,
    height: 660,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.pine, '#FFFFFF'],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetHits = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext13_hits', '0'),
    act.hide('onb-e13-win', 'none'),
    act.hide('onb-e13-spark', 'none'),
    act.hide('onb-e13-confetti', 'none'),
    act.hide('onb-e13-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ];
  addPress(resetBtn);
  interact(resetBtn, 'click', resetHits(true));
  doubleAudio(resetBtn, 'onb-sfx-chime');
  addPress(tipBtn);
  interact(tipBtn, 'click', [act.toggle('onb-e13-tip', 'rise'), act.audio('onb-sfx-click', false)]);
  doubleAudio(tipBtn, 'onb-sfx-chime');
  interact(p, 'pageEnter', resetHits(false));
  interact(p, 'keyDown', resetHits(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageLeave', [act.stopAudio()]);

  add(p, panel, boardBg, boardStatus, boardDeco, ...moundLayer, win, spark, confetti);
  pageFooter(p, 'e13', '13');
  pageNav(p, 'e13', {
    hint: '先算出 30 ÷ 5 的答案，再点击地鼠敲击；敲满 6 只即通关，点「重新开始」或按 R 可重置计数与地鼠。',
  });
  pageKeyBasics(p, 'e13', [act.hide('onb-e13-tip', 'fade')]);

  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 100, duration: 560 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 120, duration: 560 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 420, duration: 360 });
  animate(boardDeco, 'sway', { startMode: 'delay', delay: 300, duration: 6400 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 440 + i * 36, duration: 440 }));
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 360 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script:
      '来玩一关“打地鼠算术”。先读题：共 30 页，平均分给 5 步路线，每一步分到几页？请学生先自己算：30 ÷ 5 = 6。每步 6 页，就敲 6 只地鼠。每敲一只，面板上的“已敲击 x / 6 只”和场地顶部的计数会同步加 1，同时出现星光；敲满 6 只就会出现通关横幅并撒下彩带。如果算不清，先点「看算式提示」，里面写着 30 ÷ 5 = 6；想重来就点「重新开始」或按 R，计数清零、9 只地鼠全部回洞。敲多了也没关系，再点地鼠只会摇晃提醒，不会扣分。这道题练的是“先算后敲”：遇到大数字先把问题拆成算式，再动手。',
    goal: '能用除法算出“30 页平均分给 5 步路线”的结果，并用打地鼠游戏巩固“先算后敲”的习惯。',
    points: [
      '算式：30 ÷ 5 = 6，每一步平均分到 6 页。',
      '敲击计数实时更新：已敲击 x / 6 只；敲满 6 只出现通关横幅与彩带。',
      '敲多不会扣分，只会摇晃提醒；点「重新开始」或按 R 可重置计数与地鼠。',
      '先算后敲：先把问题变成算式，再动手操作，减少返工。',
    ],
    question: '如果改成“把 30 页平均分给 6 个章节”，每章多少页？答案变了，地鼠该敲几只？',
    answer: '30 ÷ 6 = 5，每章 5 页；答案变成 5，就敲 5 只地鼠。被除数不变时，除数越大，商越小。',
    operation:
      '点击任意地鼠敲击，左侧“已敲击 x / 6 只”与场地顶部计数同步更新；点「看算式提示」查看计算过程；点「重新开始」或按 R 重置；按 F 全屏；点击「下一页」继续。',
    transition: '算对了，下一关考考操作顺序：把「做一条入场动画」的 5 个步骤按顺序点出来。',
    board: '先算后敲：30 ÷ 5 = 6，答案几就敲几只；算清楚再动手，少返工。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 时间线操作顺序连点
function buildExt14Page(): Page {
  const p = page(
    'onb-ext14',
    '时间线操作顺序连点',
    { type: 'gradient', color: '#FBF7EC', color2: '#EFE5D0', angle: 155 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e14', {
    num: '14 / 30',
    kicker: '第 5 章 · 效率加餐 · 顺序连点',
    title: '时间线顺序连点：按对顺序才能通关',
    lead: '把「做一条入场动画」拆成 5 步：依次点击下方卡片，点对出现对勾并推进进度，点错会摇晃提醒；5 步全部完成即通关，点「重新开始」可再练一遍。',
    shortcut: SHORTCUT_TIP,
  });

  const stepSpecs = [
    { title: '选中要动的节点', desc: '在画布或图层面板点选目标节点，右侧属性面板会切换到它的动画与交互。' },
    { title: '添加片段', desc: '从预设库挑选入场动画（如「上浮进入」），首个片段用固定延迟 0 起步。' },
    { title: '调整延迟与时长', desc: '后续片段设为 afterPrev 自动接续；拖片段条改延迟，拖右侧手柄改时长。' },
    { title: '设置触发方式', desc: '入场用 enter；强调可选 click / hover / manual，manual 由「播放动画」调用。' },
    { title: '预览并核对节奏', desc: '点时间线片段预览，或打开顶栏「预览」逐页走查；确认节奏自然再导出。' },
  ];

  const cards: GroupNode[] = [];
  stepSpecs.forEach((spec, i) => {
    const n = i + 1;
    const card = group(
      [
        box(`onb-e14-card${n}-bg`, 0, 0, 320, 190, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: `步骤卡 ${n} 底块` }),
        box(`onb-e14-card${n}-num-bg`, 16, 14, 50, 30, C.pine, { radius: 15, name: `步骤卡 ${n} 序号底块` }),
        tx(`onb-e14-card${n}-num`, 16, 14, 50, 30, `0${n}`, { name: `步骤卡 ${n} 序号`, size: 14, weight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false }),
        icon({ id: `onb-e14-check${n}`, name: `步骤 ${n} 对勾`, x: 264, y: 12, width: 40, height: 40, icon: 'check', color: '#FFFFFF', strokeWidth: 2.6, background: { type: 'solid', color: C.green }, radius: 20, visible: false }),
        tx(`onb-e14-card${n}-title`, 16, 56, 288, 36, spec.title, { name: `步骤卡 ${n} 标题`, size: 21, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
        tx(`onb-e14-card${n}-desc`, 16, 98, 290, 80, spec.desc, { name: `步骤卡 ${n} 说明`, size: 14, color: C.body, lineHeight: 1.45 }),
      ],
      { id: `onb-e14-card${n}`, name: `连点步骤卡 ${n} · ${spec.title}`, x: SAFE_LEFT + i * 334, y: 206, width: 320, height: 190 },
    );
    cards.push(card);

    const shake = extShake(card, '步骤错误摇晃');
    const onRight: Action[] = [
      act.audio('onb-sfx-click', false),
      act.show(`onb-e14-check${n}`, 'pop'),
      act.addVar('ext14_done', '1'),
      act.setVar('ext14_tip', `顺序正确：第 ${n} 步「${spec.title}」已完成。`),
      act.show('onb-e14-feedback', 'pop'),
      act.branch(when('ext14_done', 'gte', '5'), [
        act.setVar('ext14_tip', '5 步全部完成，时间线顺序通关！'),
        act.show('onb-e14-win', 'pop'),
        act.show('onb-e14-confetti', 'none'),
        act.audio('onb-sfx-success', false),
      ], []),
      act.wait(1000),
      act.hide('onb-e14-feedback', 'fade'),
    ];
    const onWrong: Action[] = [
      act.audio('onb-sfx-click', false),
      act.setVar('ext14_tip', '顺序不对：请按 ① → ⑤ 的顺序，先点当前应点的步骤。'),
      act.show('onb-e14-feedback', 'pop'),
      act.play(card.id, shake.id),
      act.wait(900),
      act.hide('onb-e14-feedback', 'fade'),
    ];
    const onDoneTip: Action[] = [
      act.setVar('ext14_tip', '5 步已经全部完成，点「重新开始」可再练一次。'),
      act.show('onb-e14-feedback', 'pop'),
      act.wait(900),
      act.hide('onb-e14-feedback', 'fade'),
    ];
    interact(card, 'click', onRight, { condition: when('ext14_done', 'eq', String(i)) });
    interact(card, 'click', [act.branch(when('ext14_done', 'lt', '5'), onWrong, onDoneTip)], { condition: when('ext14_done', 'neq', String(i)) });
  });

  const statusText = tx(
    'onb-e14-status',
    SAFE_LEFT,
    422,
    940,
    50,
    '{{ext14_done == "0" ? "下一步：① 选中要动的节点" : ext14_done == "1" ? "下一步：② 添加片段" : ext14_done == "2" ? "下一步：③ 调整延迟与时长" : ext14_done == "3" ? "下一步：④ 设置触发方式" : ext14_done == "4" ? "下一步：⑤ 预览并核对节奏" : "5 步全部完成！点「重新开始」再练一遍 5 步。"}}',
    { name: '连点下一步提示', size: 19, weight: 700, color: C.ink, bg: C.goldSoft, radius: 14, padding: 4, valign: 'middle', wrap: false },
  );
  const countText = tx('onb-e14-count', 1056, 422, 260, 50, '已完成 {{ext14_done}} / 5 步', {
    name: '连点进度计数',
    size: 19,
    weight: 700,
    color: C.onDark,
    bg: C.pine,
    radius: 14,
    padding: 4,
    align: 'center',
    valign: 'middle',
    wrap: false,
  });
  const hotSpot = hotspot({
    id: 'onb-e14-hs',
    name: '热点 · 连点小贴士',
    x: 1690,
    y: 424,
    width: 44,
    height: 44,
    label: '连点小贴士',
    tip: '顺序记不清就看这里：先选节点（动画挂在节点上），再加片段，然后调延迟与时长，接着设触发方式，最后预览核对节奏。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(hotSpot, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hotSpot, 'onb-sfx-click');

  const feedback = notice('onb-e14-feedback', SAFE_LEFT, 482, 940, 52, '{{ext14_tip}}', {
    bg: C.pine,
    color: C.onDark,
    size: 17,
    weight: 600,
    align: 'center',
    radius: 14,
    visible: false,
  });

  const win = extBanner({
    id: 'onb-e14-win',
    x: 1080,
    y: 480,
    w: 744,
    h: 112,
    icon: 'trophy',
    title: '5 步全部连对，时间线通关！',
    body: '选节点 → 加片段 → 调时序 → 设触发 → 试播检查：顺序对了，动画配置就顺了。',
    tone: 'green',
  });

  const flip1 = flip({
    id: 'onb-e14-flip1',
    name: '翻转卡 · 为什么先选节点',
    x: SAFE_LEFT,
    y: 600,
    width: 540,
    height: 210,
    radius: 18,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '为什么先选节点？',
      body: '动画片段挂在具体节点上：选中节点后，属性面板才会出现它的动画与交互配置。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '一个节点可以有多个片段',
      body: '入场片段在前，强调与循环由事件或动作触发；它们各管一段，互不冲突。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const flip2 = flip({
    id: 'onb-e14-flip2',
    name: '翻转卡 · afterPrev 与 withPrev',
    x: 660,
    y: 600,
    width: 540,
    height: 210,
    radius: 18,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: 'afterPrev 与 withPrev',
      body: 'afterPrev 自动接在上一段之后（默认间隔 80ms），withPrev 与上一段同时开始。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '节奏小贴士',
      body: '首屏所有入场控制在 800ms 内；想更快可缩短时长，或把首段保持 delay 0。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });

  const resetBtn = actionBtn({
    id: 'onb-e14-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: 24,
    y: 134,
    width: 200,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  const guide = group(
    [
      box('onb-e14-guide-bg', 0, 0, 540, 210, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 18, shadow: true, name: '连点口诀卡底块' }),
      tx('onb-e14-guide-title', 24, 16, 492, 34, '连点口诀', { name: '连点口诀标题', size: 20, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      tx('onb-e14-guide-body', 24, 56, 492, 64, '选节点 → 加片段 → 调时序 → 设触发 → 试播检查；先跑通一条，再复制到其它节点。', { name: '连点口诀正文', size: 15, color: C.body, lineHeight: 1.5 }),
      resetBtn,
      tx('onb-e14-guide-cap', 240, 144, 280, 34, '重置后重新开始连点', { name: '重置说明', size: 14, color: C.muted, valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e14-guide', name: '连点口诀卡', x: 1224, y: 600, width: 540, height: 210 },
  );

  const confetti = effect({
    id: 'onb-e14-confetti',
    name: '连点通关彩带特效',
    x: SAFE_LEFT,
    y: 200,
    width: 1734,
    height: 420,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.pine, '#FFFFFF'],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetFlow = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext14_done', '0'),
    act.setVar('ext14_tip', ''),
    act.hide('onb-e14-feedback', 'none'),
    act.hide('onb-e14-win', 'none'),
    act.hide('onb-e14-confetti', 'none'),
    ...stepSpecs.map((_, i) => act.hide(`onb-e14-check${i + 1}`, 'none')),
  ];
  addPress(resetBtn);
  interact(resetBtn, 'click', resetFlow(true));
  doubleAudio(resetBtn, 'onb-sfx-chime');
  interact(p, 'pageEnter', resetFlow(false));
  interact(p, 'keyDown', resetFlow(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, ...cards, statusText, countText, hotSpot, feedback, win, confetti, flip1, flip2, guide);
  pageFooter(p, 'e14', '14');
  pageNav(p, 'e14', {
    hint: '依次点击 5 张步骤卡（点对出对勾，点错会摇晃）；点「重新开始」或按 R 重置，点热点看顺序口诀。',
  });
  pageKeyBasics(p, 'e14');

  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 120 + i * 60, duration: 460 }));
  animate(statusText, 'riseIn', { startMode: 'delay', delay: 440, duration: 360 });
  animate(countText, 'fadeIn', { startMode: 'delay', delay: 480, duration: 320 });
  animate(hotSpot, 'pop', { startMode: 'delay', delay: 520, duration: 400 });
  animate(flip1, 'riseIn', { startMode: 'delay', delay: 540, duration: 380 });
  animate(flip2, 'riseIn', { startMode: 'delay', delay: 580, duration: 380 });
  animate(guide, 'riseIn', { startMode: 'delay', delay: 620, duration: 380 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 660, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是“时间线顺序连点”。做一条入场动画有 5 个步骤：① 选中要动的节点——动画片段挂在节点上；② 添加片段——从预设库挑一个入场动画，首个片段用固定延迟 0 起步；③ 调整延迟与时长——后续片段设为 afterPrev 自动接续，默认间隔 80 毫秒，拖片段条改延迟、拖右侧手柄改时长；④ 设置触发方式——入场用 enter，强调用 click、hover 或 manual；⑤ 预览并核对节奏——点时间线片段预览，或打开顶栏「预览」走查。请学生按 ① 到 ⑤ 的顺序点击卡片：点对了卡片右上角出现对勾、进度加 1；点错了卡片会摇晃并提示当前应点的步骤。5 步全部完成出现通关横幅和彩带；点「重新开始」或按 R 可以重来。',
    goal: '能按正确顺序说出并操作“做一条入场动画”的 5 个步骤，理解 afterPrev 与触发方式的作用。',
    points: [
      '5 步顺序：选节点 → 加片段 → 调时序 → 设触发 → 试播检查。',
      '首个入场片段用 delay 0；后续用 afterPrev（默认间隔 80ms）或 withPrev。',
      '触发方式：enter 入场、click / hover 事件触发、manual 由「播放动画」动作调用。',
      '点对卡片出现对勾并推进计数；点错会摇晃；5 步完成出现通关横幅与彩带。',
    ],
    question: '为什么“添加片段”必须放在“选中节点”之后？',
    answer: '动画片段是挂在具体节点上的：没有选中节点，系统不知道“谁”要动，属性面板也不会出现这个节点的动画配置。',
    operation:
      '按 ① → ⑤ 的顺序依次点击 5 张步骤卡；点错可以重新点当前应点的卡片；点「重新开始」或按 R 重置；点击热点看顺序口诀；按 F 全屏、按 H 查看提示。',
    transition: '顺序练熟了，下一关是发布前的最后一道关：导出自查清单勾选。',
    board: '连点口诀：选节点、加片段、调时序、设触发、试播检查；首个 delay 0，后续 afterPrev。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 导出检查清单勾选
function buildExt15Page(): Page {
  const p = page(
    'onb-ext15',
    '导出检查清单勾选',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e15', {
    num: '15 / 30',
    kicker: '第 5 章 · 效率加餐 · 清单勾选',
    title: '导出检查清单：5 项打勾再发布',
    lead: '导出前逐项确认，别让一个小疏忽毁掉整场演示；点击左侧 5 张核对卡逐项打勾，5 项全部通过即通关，可点「重新核对」清空重来。',
    shortcut: SHORTCUT_TIP,
  });

  const chkItems = [
    { icon: 'edit', text: '① 内容：标题、正文与数字都换成真实内容', plain: '内容已确认' },
    { icon: 'image', text: '② 素材：图片与音频全部内嵌，没有外链资源', plain: '素材已确认' },
    { icon: 'play', text: '③ 动画：入场节奏自然，首屏 800ms 内完成', plain: '动画已确认' },
    { icon: 'cursor', text: '④ 交互：每个按钮点一遍，跳转与音效都正常', plain: '交互已确认' },
    { icon: 'download', text: '⑤ 交付：导出单个 HTML，在目标电脑离线实测', plain: '交付已确认' },
  ];
  const itemNodes: SceneNode[] = [];
  chkItems.forEach((item, i) => {
    const n = i + 1;
    const y = 198 + i * 96;
    const varName = `ext15_c${n}`;
    const b = actionBtn({
      id: `onb-e15-item${n}`,
      name: `清单项 ${n}`,
      label: item.text,
      x: SAFE_LEFT,
      y,
      width: 940,
      height: 84,
      icon: item.icon,
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 19,
    });
    animate(b, 'pop', { trigger: 'click', duration: 260 });
    const check = icon({
      id: `onb-e15-check${n}`,
      name: `清单项 ${n} 对勾`,
      x: 980,
      y: y + 22,
      width: 40,
      height: 40,
      icon: 'check',
      color: '#FFFFFF',
      strokeWidth: 2.6,
      background: { type: 'solid', color: C.green },
      radius: 20,
      visible: false,
    });
    const seg = box(`onb-e15-seg${n}`, 112 + (n - 1) * 102, 686, 92, 22, C.green, { radius: 11, name: `进度格 ${n}`, visible: false });
    const onCheck: Action[] = [
      act.audio('onb-sfx-click', false),
      act.setVar(varName, '1'),
      act.addVar('ext15_done', '1'),
      act.show(`onb-e15-check${n}`, 'pop'),
      act.show(`onb-e15-seg${n}`, 'pop'),
      act.setVar('ext15_tip', `已核对 ${n} / 5：${item.plain}。`),
      act.show('onb-e15-feedback', 'pop'),
      act.branch(when('ext15_done', 'gte', '5'), [
        act.audio('onb-sfx-success', false),
        act.show('onb-e15-win', 'pop'),
        act.show('onb-e15-confetti', 'none'),
      ], []),
      act.wait(1200),
      act.hide('onb-e15-feedback', 'fade'),
    ];
    const onRepeat: Action[] = [
      act.audio('onb-sfx-click', false),
      act.setVar('ext15_tip', `“${item.plain}”已经核对过啦，继续下一项。`),
      act.show('onb-e15-feedback', 'pop'),
      act.wait(1100),
      act.hide('onb-e15-feedback', 'fade'),
    ];
    interact(b, 'click', onCheck, { condition: when(varName, 'eq', '0') });
    interact(b, 'click', onRepeat, { condition: when(varName, 'eq', '1') });
    itemNodes.push(b, check, seg);
  });

  const segTrack = box('onb-e15-seg-track', SAFE_LEFT, 686, 532, 22, C.track, { radius: 11, name: '清单进度条底轨' });
  const countText = tx('onb-e15-count', 650, 678, 420, 40, '已核对 {{ext15_done}} / 5 项', {
    name: '清单核对计数',
    size: 19,
    weight: 700,
    color: C.onDark,
    bg: C.pine,
    radius: 14,
    padding: 4,
    align: 'center',
    valign: 'middle',
    wrap: false,
  });
  const feedback = notice('onb-e15-feedback', SAFE_LEFT, 722, 940, 52, '{{ext15_tip}}', {
    bg: C.pine,
    color: C.onDark,
    size: 17,
    weight: 600,
    align: 'center',
    radius: 14,
    visible: false,
  });
  const win = extBanner({
    id: 'onb-e15-win',
    x: SAFE_LEFT,
    y: 780,
    w: 940,
    h: 100,
    icon: 'trophy',
    title: '导出检查全部通过，可以发布！',
    body: '5 项都打勾了：内容、素材、动画、交互、交付一个不落。导出后记得在目标电脑上离线实测一次。',
    tone: 'green',
  });
  const confetti = effect({
    id: 'onb-e15-confetti',
    name: '清单通关彩带特效',
    x: SAFE_LEFT,
    y: 190,
    width: 960,
    height: 700,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.green, '#FFFFFF'],
    count: 38,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const resetBtn = actionBtn({
    id: 'onb-e15-reset',
    name: '重新核对按钮',
    label: '重新核对',
    x: 24,
    y: 256,
    width: 220,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  const whyBtn = actionBtn({
    id: 'onb-e15-whybtn',
    name: '为什么要自查按钮',
    label: '为什么要自查',
    x: 262,
    y: 256,
    width: 250,
    height: 52,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const sideCard = group(
    [
      box('onb-e15-side-bg', 0, 0, 728, 330, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: '自查说明卡底块' }),
      icon({ id: 'onb-e15-side-icon', name: '自查说明图标', x: 24, y: 18, width: 44, height: 44, icon: 'file', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 12 }),
      tx('onb-e15-side-title', 82, 16, 620, 40, '为什么导出前要自查？', { name: '自查说明标题', size: 21, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      tx(
        'onb-e15-side-body',
        24,
        76,
        682,
        86,
        '导出对话框会实时估算体积，但内容、交互与离线表现只能靠你自己确认。把 5 项清单过一遍，能避免“打开是空白页”“点了没反应”“离线没声音”这类现场翻车。',
        { name: '自查说明正文', size: 16, color: C.body, lineHeight: 1.55 },
      ),
      tx(
        'onb-e15-side-tip',
        24,
        170,
        682,
        70,
        '最常漏掉的两项：③ 动画节奏（首屏超过 800ms 会显得拖沓）与 ⑤ 离线实测（目标电脑字体与浏览器策略可能不同）。',
        { name: '自查易漏项提示', size: 15, color: C.muted, lineHeight: 1.5 },
      ),
      resetBtn,
      whyBtn,
    ],
    { id: 'onb-e15-side', name: '导出自查说明卡', x: 1096, y: 198, width: 728, height: 330 },
  );

  const why = extBanner({
    id: 'onb-e15-why',
    x: 1096,
    y: 544,
    w: 728,
    h: 140,
    icon: 'lightbulb',
    title: '三个最容易漏的导出选项',
    body: '控制条、进度条与循环翻页会改变现场体验；包含备注会把讲稿一起导出，体积也会变大——按需勾选。',
    tone: 'gold',
  });
  const flipVol = flip({
    id: 'onb-e15-flip',
    name: '翻转卡 · 导出体积怎么办',
    x: 1096,
    y: 700,
    width: 728,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '导出后体积太大怎么办？',
      body: '导出后发现文件太大，先动哪里？先看体积拆分：是不是某几张图片或几段音频占了大头？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '两个办法',
      body: '压缩图片、把长音频换成短提示音；内容特别多时，按模块拆成两套演示分别导出。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });

  const resetChecklist = (withAudio: boolean): Action[] => {
    const actions: Action[] = [];
    if (withAudio) actions.push(act.audio('onb-sfx-click', false));
    actions.push(
      act.setVar('ext15_done', '0'),
      act.setVar('ext15_tip', ''),
      act.hide('onb-e15-feedback', 'none'),
      act.hide('onb-e15-win', 'none'),
      act.hide('onb-e15-confetti', 'none'),
      act.hide('onb-e15-why', 'none'),
    );
    for (let i = 1; i <= 5; i += 1) {
      actions.push(act.setVar(`ext15_c${i}`, '0'), act.hide(`onb-e15-check${i}`, 'none'), act.hide(`onb-e15-seg${i}`, 'none'));
    }
    return actions;
  };
  addPress(resetBtn);
  interact(resetBtn, 'click', resetChecklist(true));
  doubleAudio(resetBtn, 'onb-sfx-chime');
  addPress(whyBtn);
  interact(whyBtn, 'click', [act.toggle('onb-e15-why', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(whyBtn, 'onb-sfx-chime');
  interact(p, 'pageEnter', resetChecklist(false));
  interact(p, 'keyDown', resetChecklist(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, ...itemNodes, segTrack, countText, feedback, win, confetti, sideCard, why, flipVol);
  pageFooter(p, 'e15', '15');
  pageNav(p, 'e15', {
    hint: '依次点击左侧 5 张核对卡；点「为什么要自查」展开提醒；点「重新核对」或按 R 重置全部勾选，点击空白处收起浮层。',
  });
  pageKeyBasics(p, 'e15', [act.hide('onb-e15-why', 'fade'), act.hide('onb-e15-feedback', 'fade')]);

  for (let i = 0; i < 5; i += 1) {
    animate(itemNodes[i * 3] as ButtonNode, 'riseIn', { startMode: 'delay', delay: 100 + i * 55, duration: 460 });
  }
  animate(segTrack, 'fadeIn', { startMode: 'delay', delay: 380, duration: 320 });
  animate(countText, 'riseIn', { startMode: 'delay', delay: 420, duration: 360 });
  animate(sideCard, 'slideInRight', { startMode: 'delay', delay: 120, duration: 560 });
  animate(flipVol, 'riseIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 320, duration: 320 });
  animate(whyBtn, 'fadeIn', { startMode: 'delay', delay: 360, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这是一份“导出前 5 项必查清单”的勾选挑战。左侧 5 张核对卡依次是：① 内容，标题、正文与数字都换成真实内容；② 素材，图片与音频全部内嵌、没有外链；③ 动画，入场节奏自然、首屏 800 毫秒内完成；④ 交互，每个按钮点一遍、跳转与音效正常；⑤ 交付，导出单个 HTML 并在目标电脑离线实测。请学生依次点击卡片：每次点击对应卡片右侧出现绿色对勾，下方进度条和“已核对 x / 5 项”同步更新，并弹出刚才核对的内容。5 项全部勾选后会弹出通关横幅并撒下彩带。右侧说明卡写了为什么自查，点「为什么要自查」可以看到三个最容易漏的导出选项；点「重新核对」或按 R 可以清空重来。',
    goal: '能按 5 项清单逐条检查一份即将发布的演示，并说出最常漏掉的动画节奏与离线实测。',
    points: [
      '5 项清单：内容、素材、动画、交互、交付。',
      '点击卡片即打勾并更新进度；5 项全部完成出现通关横幅与彩带。',
      '最常漏掉：首屏 800ms 的动画节奏，以及导出后在目标电脑离线实测。',
      '点「为什么要自查」查看常漏选项；点「重新核对」或按 R 重置全部勾选。',
    ],
    question: '为什么“导出单个 HTML 在目标电脑离线实测”不能省？',
    answer:
      '导出的 HTML 虽然内联了素材，但目标电脑的字体、浏览器全屏策略与音频自动播放策略可能不同；实际打开逐页检查，才能确认离线播放、音效与转场都没问题。',
    operation:
      '依次点击左侧 5 张核对卡完成打勾；点「为什么要自查」展开说明；点「重新核对」或按 R 重置；按 F 全屏、按 H 查看提示；点击「下一页」进入第 6 章互动工坊。',
    transition: '第 5 章效率加餐到这里结束，下一站是互动工坊：6 个玩法检验你的编辑器手感。',
    board: '导出自查口诀：内容真、素材嵌、动画稳、交互通、离线测。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 第 6 章：试炼互动工坊（章节过场）
function buildExt16ChapterPage(): Page {
  return buildExtChapterPage({
    pageId: 'onb-ext16',
    pageName: '第 6 章：试炼互动工坊',
    key: 'e16',
    num: '16',
    index: '06',
    kicker: '第 6 章 · 试炼互动工坊',
    title: '互动工坊：6 个玩法检验编辑器手感',
    lead: '看懂了不等于会用了。这一章把前五章的知识点做成 6 个可以反复玩的小游戏：排序、投票、限时挑战、连线配对、变量预测与体积实验，边玩边把知识刻进肌肉记忆。',
    cards: [
      { icon: 'layers', title: '图层顺序排一排', body: '把背景到浮层的 5 个图层按顺序排对。' },
      { icon: 'thumbsUp', title: '功能投票', body: '下个版本最想加什么？一票一票看实时结果。' },
      { icon: 'clock', title: '60 秒编辑竞速', body: '计时器一响，4 个常用操作冲起来。' },
      { icon: 'link', title: '快捷键与功能连线', body: '5 组快捷键与功能连对才算过关。' },
      { icon: 'cpu', title: '变量与分支预测', body: '读懂一段交互配置，预测最终结果。' },
      { icon: 'chartBar', title: '素材体积实验室', body: '拖动滑块，看素材数量与导出体积的关系。' },
    ],
    pills: ['① 图层顺序排一排', '② 功能投票', '③ 60 秒编辑竞速', '④ 快捷键连线', '⑤ 变量分支预测', '⑥ 素材体积实验室'],
    hotspots: [
      {
        id: 'onb-e16-hs-rule',
        x: 120,
        label: '玩法规则',
        tip: '每关都能反复重玩：答对与首次通关会计入得分、连击与徽章进度；答错不要紧，重试与三级提示都免费，放心大胆试。',
      },
      {
        id: 'onb-e16-hs-score',
        x: 420,
        label: '计分说明',
        tip: '排序、连线与选择题按计分题处理：3 次机会、答错自动提示、可查看三级提示；投票与滑块探究不计分，可以随意尝试。',
      },
    ],
    ctaLabel: '开始试炼：图层顺序排一排',
    ctaTarget: 'onb-ext17',
    skipLabel: '跳到转正考核',
    skipTarget: 'onb-ext23',
    hint: '点击任意任务卡听一声点击音；点左下热点查看玩法规则与计分说明。',
    note: '本章 6 页 · 含排序、投票、限时挑战、连线、预测与滑块实验 · 全课共 30 页，约 58 分钟。',
    notes: {
      script:
        '欢迎来到第 6 章“试炼互动工坊”。前五章我们学了界面、起稿、排版、动画、交互、预览导出与效率技巧，现在用 6 个玩法检验手感：图层顺序排一排（排序题）、功能投票（实时计票）、60 秒编辑竞速（计时打卡）、快捷键与功能连线（连线配对）、变量与分支预测（读代码做选择）、素材体积实验室（拖滑块看估算体积）。全课共 30 页，约 58 分钟，本章 6 页约 12 分钟。请大家先点右侧任务卡听一声点击音，再点左下热点看玩法规则与计分说明；点「开始试炼：图层顺序排一排」进入第一关，或点「跳到转正考核」直接去第 7 章。',
      goal: '明确第 6 章 6 个玩法的顺序与规则，带着“动手试”的心态进入试炼。',
      points: [
        '6 个玩法：图层排序、功能投票、60 秒编辑竞速、快捷键连线、变量分支预测、素材体积实验室。',
        '计分题 3 次机会、答错自动提示；投票与滑块探究不计分，可随意尝试。',
        '每关都能重玩，答错不扣分，重点是练手感。',
      ],
      question: '为什么“排序题”和“连线题”也属于判题节点？',
      answer:
        '它们和选择题一样都有正确答案与判题行为：排序题按正确顺序排列条目，连线题把左右两侧配对；答错会自动提示、允许重试，并计入得分与徽章进度。',
      operation:
        '点击右侧任意任务卡；点击左下两个热点查看玩法规则与计分说明；点击「开始试炼：图层顺序排一排」进入第 17 页，或点击「跳到转正考核」跳到第 23 页；按 F 切换全屏，按 H 查看快捷键提示。',
      transition: '第一关：把背景到浮层的 5 个图层按“从底层到顶层”排好。',
      board: '工坊口诀：排序看层级、投票看理由、限时看节奏、连线看记忆、预测看条件、体积看素材。',
    },
  });
}

// ---------------------------------------------------------------- 17 图层顺序排一排
function buildExt17Page(): Page {
  const p = page(
    'onb-ext17',
    '图层顺序排一排',
    { type: 'gradient', color: '#FBF7EC', color2: '#EFE5D0', angle: 155 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e17', {
    num: '17 / 30',
    kicker: '第 6 章 · 互动工坊 · 图层排序',
    title: '图层顺序排一排：从底层到顶层',
    lead: '同一页里谁在下面、谁在上面？把 5 个图层按“从底层到顶层”的正确顺序拖好；右侧示意图帮你理解遮挡关系，点热点看层级要点。',
    shortcut: SHORTCUT_TIP,
  });

  const layerSort = sortable({
    id: 'onb-e17-sort',
    name: '图层顺序排序',
    x: SAFE_LEFT,
    y: 198,
    width: 900,
    height: 470,
    prompt: '按「从底层到顶层」排列 5 个图层',
    items: [
      { id: 'onb-e17-item1', text: '① 背景与装饰（锁定）' },
      { id: 'onb-e17-item2', text: '② 主体卡片与图表' },
      { id: 'onb-e17-item3', text: '③ 正文与说明文字' },
      { id: 'onb-e17-item4', text: '④ 按钮与可点击控件' },
      { id: 'onb-e17-item5', text: '⑤ 浮层提示与热点（最上层）' },
    ],
    correctOrder: ['onb-e17-item1', 'onb-e17-item2', 'onb-e17-item3', 'onb-e17-item4', 'onb-e17-item5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'ext17_order',
    explanation:
      '把层级想成叠纸：背景锁最底层并锁定，卡片承托内容，文字叠在卡片上，按钮压在文字上，浮层与热点永远放最顶，才不会被挡住、点不到。',
    correctText: '排序正确！从底层到顶层，层次分明。',
    wrongText: '顺序还不对：先想背景和卡片的关系，再想按钮与浮层。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C9BFA9',
      itemTextColor: C.ink,
      activeBg: C.paper,
      activeBorder: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 16,
      radius: 14,
    },
  });
  animate(layerSort, 'riseIn', { startMode: 'delay', delay: 100, duration: 480 });

  const barSpecs = [
    { key: 'bg', y: 278, w: 660, h: 60, fill: '#E8DFCC', stroke: '#C9BFA9', text: '背景与装饰（锁定）', color: C.body },
    { key: 'card', y: 224, w: 620, h: 60, fill: C.card, stroke: C.rule, text: '主体卡片与图表', color: C.ink },
    { key: 'text', y: 170, w: 580, h: 60, fill: C.tealSoft, stroke: C.teal, text: '正文与说明文字', color: C.ink },
    { key: 'btn', y: 116, w: 540, h: 60, fill: C.goldBright, stroke: C.gold, text: '按钮与可点击控件', color: C.ink },
    { key: 'overlay', y: 62, w: 500, h: 60, fill: C.pine, stroke: C.gold, text: '浮层提示与热点（最上层）', color: C.onDark },
  ];
  const stackChildren: SceneNode[] = [
    box('onb-e17-stack-bg', 0, 0, 780, 360, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: '图层遮挡示意卡底块' }),
    icon({ id: 'onb-e17-stack-icon', name: '图层示意图标', x: 24, y: 18, width: 44, height: 44, icon: 'layers', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 12 }),
    tx('onb-e17-stack-title', 82, 16, 470, 40, '遮挡关系示意', { name: '遮挡关系标题', size: 20, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
    tx('onb-e17-stack-cap', 560, 20, 180, 30, '↑ 越靠上越靠前', { name: '遮挡方向说明', size: 14, weight: 600, color: C.goldDark, align: 'right', valign: 'middle', wrap: false }),
  ];
  barSpecs.forEach((bar, i) => {
    stackChildren.push(
      box(`onb-e17-bar${i + 1}`, 50, bar.y, bar.w, bar.h, bar.fill, { stroke: bar.stroke, strokeWidth: 2, radius: 14, name: `示图层 ${i + 1}` }),
      tx(`onb-e17-bar${i + 1}-txt`, 50, bar.y, bar.w, bar.h, bar.text, { name: `示图层 ${i + 1} 文字`, size: 17, weight: 700, color: bar.color, align: 'center', valign: 'middle', wrap: false }),
    );
  });
  const stackGroup = group(stackChildren, { id: 'onb-e17-stack', name: '图层遮挡示意卡', x: 1044, y: 198, width: 780, height: 360 });
  animate(stackGroup, 'slideInRight', { startMode: 'delay', delay: 120, duration: 560 });

  const hsLayer = hotspot({
    id: 'onb-e17-hs',
    name: '热点 · 层级要点',
    x: 1752,
    y: 204,
    width: 44,
    height: 44,
    label: '层级要点',
    tip: '层级口诀：背景锁最底、卡片承托、文字在上、按钮可点、浮层最高。快捷键：] 上移一层，[ 下移一层，Shift + ] / [ 直接置顶 / 置底。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(hsLayer, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsLayer, 'onb-sfx-click');
  animate(hsLayer, 'pop', { startMode: 'delay', delay: 200, duration: 400 });

  const flip1 = flip({
    id: 'onb-e17-flip1',
    name: '翻转卡 · 背景为什么要锁定',
    x: 1044,
    y: 578,
    width: 356,
    height: 210,
    radius: 18,
    titleSize: 19,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '背景为什么锁定？',
      body: '背景和装饰放最底层并锁定，拖动主体内容时就不会误选或误移。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '取消锁定',
      body: '需要修改时，在左侧「图层」面板点锁图标解锁即可；锁定只影响选择，不影响显示。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const flip2 = flip({
    id: 'onb-e17-flip2',
    name: '翻转卡 · 层级快捷键',
    x: 1408,
    y: 578,
    width: 356,
    height: 210,
    radius: 18,
    titleSize: 19,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '层级快捷键怎么记？',
      body: '选中节点后按 ] 上移一层、[ 下移一层；加 Shift 直接置顶 / 置底。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '成组与层级',
      body: '多个元素一起调层级前先 Ctrl + G 成组；组内子节点跟随组移动，选中组也能整体改坐标。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flip1, 'riseIn', { startMode: 'delay', delay: 180, duration: 380 });
  animate(flip2, 'riseIn', { startMode: 'delay', delay: 240, duration: 380 });

  const caption = tx(
    'onb-e17-cap',
    SAFE_LEFT,
    682,
    900,
    42,
    '提示：卡片压在背景上、文字压在卡片上、按钮与热点永远放最上层；背景记得锁定防误选。',
    { name: '图层排序提示', size: 15, color: C.muted, valign: 'middle', wrap: false },
  );
  const resetBtn = actionBtn({
    id: 'onb-e17-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: SAFE_LEFT,
    y: 734,
    width: 200,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  const helpBtn = actionBtn({
    id: 'onb-e17-help',
    name: '看排序理由按钮',
    label: '看排序理由',
    x: 312,
    y: 734,
    width: 220,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.resetPage(), act.audio('onb-sfx-click', false)]);
  doubleAudio(resetBtn, 'onb-sfx-chime');
  addPress(helpBtn);
  interact(helpBtn, 'click', [act.toggle('onb-e17-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(helpBtn, 'onb-sfx-chime');

  const tip = notice(
    'onb-e17-tip',
    552,
    728,
    444,
    72,
    '排序理由：背景锁最底层 → 卡片承托内容 → 文字叠在卡片上 → 按钮压在文字上 → 浮层与热点放最顶。',
    { bg: C.goldSoft, color: C.ink, size: 14, visible: false },
  );
  const caption2 = tx(
    'onb-e17-cap2',
    SAFE_LEFT,
    808,
    900,
    44,
    '排好后点「检查顺序」：排序结果写入变量 ext17_order，答对后值为 1；想重来点「重置本页」。',
    { name: '排序检查说明', size: 15, color: C.muted, valign: 'middle', wrap: false },
  );

  add(p, layerSort, stackGroup, hsLayer, flip1, flip2, caption, caption2, resetBtn, helpBtn, tip);
  pageFooter(p, 'e17', '17');
  pageNav(p, 'e17', {
    hint: '用鼠标拖动或点击交换，把 5 个图层按“从底层到顶层”排好并点「检查顺序」；点热点看层级要点，点「看排序理由」查看原因。',
  });
  pageKeyBasics(p, 'e17', [act.hide('onb-e17-tip', 'fade')]);

  animate(caption, 'fadeIn', { startMode: 'delay', delay: 300, duration: 320 });
  animate(caption2, 'fadeIn', { startMode: 'delay', delay: 340, duration: 320 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 380, duration: 320 });
  animate(helpBtn, 'fadeIn', { startMode: 'delay', delay: 420, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是“图层顺序排一排”。一个页面里，谁在下面、谁在上面，决定了它会不会被挡住、能不能被点到。请学生把 5 个图层按“从底层到顶层”排好：背景与装饰（锁定）在最底，然后是主体卡片与图表，再是正文与说明文字，然后是按钮与可点击控件，最上面是浮层提示与热点。右侧示意图就是一叠纸：越往上越靠前；也可以点右上热点看层级要点。排好后点「检查顺序」，答对会显示绿色反馈并把变量 ext17_order 置为 1；答错会提示你再想想。两种排法都能用：拖拽条目，或逐个点击交换位置。点「看排序理由」可以看为什么这样排，点「重置本页」或按 R 重新来。',
    goal: '理解图层前后顺序与遮挡、可点击性的关系，能排出“背景—卡片—文字—按钮—浮层”的正确层级。',
    points: [
      '正确层级：背景与装饰（锁定）→ 主体卡片与图表 → 正文与说明文字 → 按钮与可点击控件 → 浮层提示与热点。',
      '背景放最底层并锁定，避免拖拽时误选；按钮与浮层放最上层，避免被遮挡点不到。',
      '快捷键：] 上移一层、[ 下移一层，Shift + ] / [ 置顶 / 置底；Ctrl + G 成组。',
      '排序结果写入变量 ext17_order，答对后为 1；点「重置本页」或按 R 可重来。',
    ],
    question: '如果把“浮层提示与热点”放到最底层，会发生什么？',
    answer: '浮层提示和热点会被卡片、文字或按钮盖住：既看不见提示气泡，也可能点不到热点；所以它们必须放在最上层。',
    operation:
      '拖动或点击交换 5 个图层条目，排好后点「检查顺序」；点击右上热点查看层级要点；点「看排序理由」展开说明；点「重置本页」或按 R 重新开始；按 F 全屏、按 H 查看提示。',
    transition: '层级排好了，下一页来投一票：下个版本最想加哪个功能？',
    board: '层级口诀：背景锁最底、卡片承托、文字在上、按钮可点、浮层最高。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 功能投票
function buildExt18Page(): Page {
  const p = page(
    'onb-ext18',
    '功能投票：下个版本做啥',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e18', {
    num: '18 / 30',
    kicker: '第 6 章 · 互动工坊 · 功能投票',
    title: '功能投票：下个版本最想加哪个？',
    lead: '假如下个版本只能优先做一项功能，你会投给谁？点击选项实时计票，右侧显示总票数、当前领先与「我的一票」；投完点「投票洞察」看看不同角色的理由。',
    shortcut: SHORTCUT_TIP,
  });

  const voteSpecs = [
    { key: 'A', label: '一键批量替换文案', varName: 'ext18_a', icon: 'edit', color: C.pine, tint: C.tealSoft, y: 220 },
    { key: 'B', label: '更多互动小游戏模板', varName: 'ext18_b', icon: 'sparkles', color: C.goldDark, tint: C.goldSoft, y: 318 },
    { key: 'C', label: '协作与评论批注', varName: 'ext18_c', icon: 'users', color: C.coral, tint: C.coralSoft, y: 416 },
    { key: 'D', label: '自动检查发布清单', varName: 'ext18_d', icon: 'shield', color: C.green, tint: C.greenSoft, y: 514 },
  ];

  const voteNodes: SceneNode[] = [];
  const voteBtns: ButtonNode[] = [];
  const voteCounts: TextNode[] = [];
  voteSpecs.forEach((spec) => {
    const b = actionBtn({
      id: `onb-e18-vote-${spec.key.toLowerCase()}`,
      name: `投票选项 ${spec.key}`,
      label: `${spec.key} · ${spec.label}`,
      x: SAFE_LEFT,
      y: spec.y,
      width: 640,
      height: 84,
      icon: spec.icon,
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 22,
    });
    animate(b, 'pop', { trigger: 'click', duration: 280 });
    interact(b, 'click', [act.audio('onb-sfx-click', false), act.addVar(spec.varName, '1'), act.setVar('ext18_choice', spec.key)]);
    const count = tx(`onb-e18-count-${spec.key.toLowerCase()}`, 756, spec.y, 180, 84, `{{${spec.varName}}} 票`, {
      name: `${spec.key} 选项票数`,
      size: 30,
      weight: 900,
      color: spec.color,
      family: SERIF_FONT,
      bg: spec.tint,
      radius: 18,
      padding: 4,
      align: 'center',
      valign: 'middle',
      wrap: false,
    });
    voteBtns.push(b);
    voteCounts.push(count);
    voteNodes.push(b, count);
  });

  const feedback = tx(
    'onb-e18-feedback',
    SAFE_LEFT,
    616,
    840,
    52,
    '{{ext18_choice == "A" ? "已投给 A · 一键批量替换文案，感谢参与！" : ext18_choice == "B" ? "已投给 B · 更多互动小游戏模板，感谢参与！" : ext18_choice == "C" ? "已投给 C · 协作与评论批注，感谢参与！" : ext18_choice == "D" ? "已投给 D · 自动检查发布清单，感谢参与！" : "请点击上方选项投票。"}}',
    { name: '投票反馈提示', size: 18, weight: 600, color: C.onDark, bg: C.pine, radius: 14, padding: 4, align: 'center', valign: 'middle', wrap: false },
  );
  const hint = tx(
    'onb-e18-hint',
    SAFE_LEFT,
    682,
    840,
    32,
    '提示：先独立投票，再请 2–3 位同学说理由；点「清空票数」可以重新投票。',
    { name: '投票提示', size: 16, color: C.muted, valign: 'middle', wrap: false },
  );
  const flipDecide = flip({
    id: 'onb-e18-flip',
    name: '翻转卡 · 投票之后怎么决定',
    x: SAFE_LEFT,
    y: 730,
    width: 840,
    height: 160,
    radius: 18,
    titleSize: 19,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '投票之后，怎么定优先级？',
      body: '把票数和自己角色的权重放在一起看：票数代表需求广度，角色权重代表优先级。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '写清理由',
      body: '最后用一句话写清「为什么选它」：省时间、省沟通、还是少返工？理由比票数更能说服人。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });

  const resetBtn = actionBtn({
    id: 'onb-e18-reset',
    name: '清空票数按钮',
    label: '清空票数',
    x: 24,
    y: 300,
    width: 220,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  const insightBtn = actionBtn({
    id: 'onb-e18-insightbtn',
    name: '投票洞察按钮',
    label: '投票洞察',
    x: 260,
    y: 300,
    width: 220,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const tally = group(
    [
      box('onb-e18-tally-bg', 0, 0, 856, 400, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 24, shadow: true, name: '功能票数板底块' }),
      icon({ id: 'onb-e18-tally-icon', name: '计票板图标', x: 24, y: 18, width: 46, height: 46, icon: 'chartBar', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 13 }),
      tx('onb-e18-tally-title', 84, 16, 620, 48, '功能票数板', { name: '计票板标题', size: 24, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      tx('onb-e18-total', 24, 86, 808, 56, '共收到 {{ext18_a + ext18_b + ext18_c + ext18_d}} 票', {
        name: '总票数动态文本',
        size: 24,
        weight: 800,
        color: C.pine,
        bg: C.tealSoft,
        radius: 16,
        padding: 4,
        align: 'center',
        valign: 'middle',
        wrap: false,
      }),
      tx(
        'onb-e18-leading',
        24,
        154,
        808,
        72,
        '当前领先：{{ext18_a + ext18_b + ext18_c + ext18_d == 0 ? "还没有票数，快去投票吧" : ext18_a >= ext18_b && ext18_a >= ext18_c && ext18_a >= ext18_d ? "A · 一键批量替换文案" : ext18_b >= ext18_c && ext18_b >= ext18_d ? "B · 更多互动小游戏模板" : ext18_c >= ext18_d ? "C · 协作与评论批注" : "D · 自动检查发布清单"}}',
        { name: '领先选项动态文本', size: 21, weight: 700, color: C.goldDark, lineHeight: 1.5, valign: 'middle' },
      ),
      tx(
        'onb-e18-mine',
        24,
        236,
        808,
        40,
        '我的一票：{{ext18_choice == "A" ? "一键批量替换文案" : ext18_choice == "B" ? "更多互动小游戏模板" : ext18_choice == "C" ? "协作与评论批注" : ext18_choice == "D" ? "自动检查发布清单" : "尚未投票"}}',
        { name: '我的一票动态文本', size: 18, weight: 600, color: C.body, valign: 'middle', wrap: false },
      ),
      resetBtn,
      insightBtn,
      tx('onb-e18-tally-note', 500, 310, 332, 34, '投完票点「投票洞察」看理由', { name: '计票板操作提示', size: 14, color: C.muted, align: 'right', valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e18-tally', name: '功能票数板', x: 968, y: 198, width: 856, height: 400 },
  );
  animate(tally, 'slideInRight', { startMode: 'delay', delay: 120, duration: 560 });

  const insight = extBanner({
    id: 'onb-e18-insight',
    x: 968,
    y: 616,
    w: 856,
    h: 168,
    icon: 'lightbulb',
    title: '投票洞察：不同角色的理由',
    body: '想换文案的同事多选 A，做培训的多选 B，常带团队的更关心 C 与 D：批量替换省时间、更多模板省设计、协作批注省沟通、自动检查省返工。没有标准答案，说清理由最重要。',
    tone: 'gold',
  });

  const resetVotes = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext18_a', '0'),
    act.setVar('ext18_b', '0'),
    act.setVar('ext18_c', '0'),
    act.setVar('ext18_d', '0'),
    act.setVar('ext18_choice', ''),
    act.hide('onb-e18-insight', 'none'),
  ];
  addPress(resetBtn);
  interact(resetBtn, 'click', resetVotes(true));
  doubleAudio(resetBtn, 'onb-sfx-chime');
  addPress(insightBtn);
  interact(insightBtn, 'click', [act.toggle('onb-e18-insight', 'rise'), act.audio('onb-sfx-click', false)]);
  doubleAudio(insightBtn, 'onb-sfx-chime');
  interact(p, 'pageEnter', resetVotes(false));
  interact(p, 'keyDown', resetVotes(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, ...voteNodes, feedback, hint, flipDecide, tally, insight);
  pageFooter(p, 'e18', '18');
  pageNav(p, 'e18', {
    hint: '点击 A / B / C / D 选项投票，票数、总票数、领先选项与「我的一票」实时更新；点「投票洞察」看角色差异，点「清空票数」或按 R 重投。',
  });
  pageKeyBasics(p, 'e18', [act.hide('onb-e18-insight', 'fade')]);

  voteBtns.forEach((b, i) => animate(b, 'riseIn', { startMode: 'delay', delay: 100 + i * 60, duration: 420 }));
  voteCounts.forEach((c, i) => animate(c, 'fadeIn', { startMode: 'delay', delay: 380 + i * 30, duration: 320 }));
  animate(feedback, 'fadeIn', { startMode: 'delay', delay: 420, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 460, duration: 320 });
  animate(flipDecide, 'riseIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 300, duration: 320 });
  animate(insightBtn, 'fadeIn', { startMode: 'delay', delay: 340, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这是一个课堂投票活动：假如下个版本只能优先做一项功能，你会投给谁？四个选项是 A 一键批量替换文案、B 更多互动小游戏模板、C 协作与评论批注、D 自动检查发布清单。请学生先独立投票：点击任意选项，右侧“功能票数板”的总票数、当前领先与“我的一票”会立刻更新，选项右边的票数也会实时增加。可以全班一起投，也可以分角色投：常改文案的运营、做课件的老师、带团队的负责人各投一次，看看差异。投完点「投票洞察」，会看到一段解释：想换文案的同事多选 A，做培训的多选 B，常带团队的更关心 C 与 D。投票没有标准答案，重要的是能说出“为什么选它”。点「清空票数」或按 R 可以重新投票。',
    goal: '通过实时计票体验“用变量记录状态”，并理解不同角色的功能优先级差异。',
    points: [
      '四个选项：批量替换文案、更多小游戏模板、协作与评论批注、自动检查发布清单。',
      '点击即计票：票数、总票数、领先选项与「我的一票」由变量与动态文本实时驱动。',
      '不同角色优先级不同：运营重效率、培训重玩法、团队负责人重协作与质检。',
      '点「投票洞察」看解读；点「清空票数」或按 R 重投。',
    ],
    question: '投票结果里 A 票数最高，为什么团队仍可能优先做 D？',
    answer: '票数代表需求广度，但优先级还要看影响面与风险：自动检查清单能减少发布事故、返工成本高，所以即使票数不是最高，也可能因为“收益大、风险小”被优先安排。',
    operation:
      '点击左侧四个选项投票，观察票数与计票板变化；点「投票洞察」展开解读面板；点「清空票数」或按 R 重置；点击「下一页」继续第 19 页。',
    transition: '投完票，来一场计时挑战：60 秒内完成 4 个常用操作打卡。',
    board: '投票口诀：先独立投、再听理由；票数看广度，角色看权重，理由写清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 60 秒限时操作挑战
function buildExt19Page(): Page {
  const p = page(
    'onb-ext19',
    '60 秒限时操作挑战',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e19', {
    num: '19 / 30',
    kicker: '第 6 章 · 互动工坊 · 限时挑战',
    title: '60 秒编辑竞速：4 个操作一气呵成',
    lead: '点下计时器开始 60 秒倒计时，在时间走完前完成 4 个操作打卡：播放动画、查看提示、全屏演示、导出前提醒；每完成一项加 1 分，4 项全部完成即通关。',
    shortcut: SHORTCUT_TIP,
  });

  const timerNode = timer({
    id: 'onb-e19-timer',
    name: '60 秒挑战倒计时',
    x: SAFE_LEFT,
    y: 198,
    width: 320,
    height: 140,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！再来一次',
    style: { color: C.ink, bg: C.card, borderColor: C.rule, accent: C.pine, fontSize: 40, radius: 18 },
  });
  animate(timerNode, 'riseIn', { startMode: 'delay', delay: 80, duration: 420 });

  const rulesCard = extPanel({
    id: 'onb-e19-rules',
    x: 440,
    y: 198,
    w: 576,
    h: 140,
    icon: 'flag',
    title: '挑战规则',
    body: '点计时器开始 → 依次完成下方 4 个操作打卡 → 4/4 显示通关横幅；超时也别慌，点「重新开始」再来一次。',
    titleSize: 20,
    bodySize: 15,
    titleY: 18,
    bodyY: 60,
    bodyH: 70,
  });
  animate(rulesCard, 'riseIn', { startMode: 'delay', delay: 100, duration: 420 });

  const taskSpecs = [
    { label: '① 播放动画样张', icon: 'play' },
    { label: '② 查看操作提示', icon: 'lightbulb' },
    { label: '③ 全屏演示', icon: 'monitor' },
    { label: '④ 导出前提醒', icon: 'download' },
  ];
  const taskNodes: SceneNode[] = [];
  const taskBtns: ButtonNode[] = [];
  taskSpecs.forEach((spec, i) => {
    const n = i + 1;
    const x = SAFE_LEFT + (i % 2) * 470;
    const y = 368 + Math.floor(i / 2) * 108;
    const varName = `ext19_i${n}`;
    const b = actionBtn({
      id: `onb-e19-task${n}`,
      name: `打卡任务 ${n}`,
      label: spec.label,
      x,
      y,
      width: 450,
      height: 92,
      icon: spec.icon,
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 20,
    });
    animate(b, 'pop', { trigger: 'click', duration: 260 });
    const check = icon({
      id: `onb-e19-check${n}`,
      name: `任务 ${n} 对勾`,
      x: x + 396,
      y: y + 26,
      width: 40,
      height: 40,
      icon: 'check',
      color: '#FFFFFF',
      strokeWidth: 2.6,
      background: { type: 'solid', color: C.green },
      radius: 20,
      visible: false,
    });
    interact(b, 'click', [
      act.audio('onb-sfx-click', false),
      act.setVar(varName, '1'),
      act.addVar('ext19_done', '1'),
      act.show(`onb-e19-check${n}`, 'pop'),
      act.branch(when('ext19_done', 'gte', '4'), [
        act.audio('onb-sfx-success', false),
        act.show('onb-e19-win', 'pop'),
        act.show('onb-e19-confetti', 'none'),
      ], []),
    ], { condition: when(varName, 'eq', '0') });
    taskBtns.push(b);
    taskNodes.push(b, check);
  });

  const statusText = tx(
    'onb-e19-status',
    SAFE_LEFT,
    588,
    920,
    46,
    '{{ext19_done == "0" ? "打卡进度 0 / 4：先点计时器，再完成下方操作" : ext19_done == "1" ? "打卡进度 1 / 4：继续完成下一个操作" : ext19_done == "2" ? "打卡进度 2 / 4：加油，还剩 2 项" : ext19_done == "3" ? "打卡进度 3 / 4：只差最后一项" : "4 项全部完成！限时挑战通关，点「重新开始」可再挑战一次。"}}',
    { name: '打卡进度提示', size: 18, weight: 700, color: C.ink, bg: C.goldSoft, radius: 14, padding: 4, align: 'center', valign: 'middle', wrap: false },
  );
  const resetBtn = actionBtn({
    id: 'onb-e19-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: SAFE_LEFT,
    y: 648,
    width: 200,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  const tipBtn = actionBtn({
    id: 'onb-e19-tipbtn',
    name: '看提示按钮',
    label: '看提示',
    x: 312,
    y: 648,
    width: 180,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const tip = notice(
    'onb-e19-tip',
    520,
    640,
    496,
    72,
    '节奏小贴士：先点计时器再操作；全屏可以按 F 切换；时间到就点「重新开始」重置计时与打卡。',
    { bg: C.goldSoft, color: C.ink, size: 15, visible: false },
  );
  const win = extBanner({
    id: 'onb-e19-win',
    x: SAFE_LEFT,
    y: 726,
    w: 920,
    h: 112,
    icon: 'trophy',
    title: '限时挑战通关！4 个操作全部打卡',
    body: '播放动画、看提示、全屏演示、导出提醒——这些正是预览走查时的常用动作，熟练后 60 秒绰绰有余。',
    tone: 'green',
  });
  const confetti = effect({
    id: 'onb-e19-confetti',
    name: '限时挑战彩带特效',
    x: SAFE_LEFT,
    y: 360,
    width: 920,
    height: 480,
    kind: 'confetti',
    colors: [C.goldBright, C.teal, C.coral, C.pine, '#FFFFFF'],
    count: 38,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const whyCard = extPanel({
    id: 'onb-e19-why',
    x: 1060,
    y: 198,
    w: 764,
    h: 250,
    icon: 'search',
    title: '为什么练这 4 个动作？',
    body: '预览走查时的四个高频动作：播放动画确认节奏、看提示核对配置、全屏检查投影效果、导出前确认体积与内嵌。把它们练成肌肉记忆，验收会快很多。',
    titleSize: 21,
    bodySize: 16,
    titleY: 18,
    bodyY: 60,
    bodyH: 160,
  });
  animate(whyCard, 'slideInRight', { startMode: 'delay', delay: 140, duration: 560 });

  const flipTime = flip({
    id: 'onb-e19-flip',
    name: '翻转卡 · 时间不够怎么办',
    x: 1060,
    y: 464,
    width: 764,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '时间不够怎么办？',
      body: '先做最重要的一项：确认核心交互能跑通，再检查动画节奏；装饰与次要页面放到第二轮。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '复盘方法',
      body: '记录超时的是哪一步，把对应快捷键或入口抄在便签上，下次挑战就能省下 10–20 秒。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipTime, 'riseIn', { startMode: 'delay', delay: 220, duration: 380 });

  const timerNote = extPanel({
    id: 'onb-e19-timernote',
    x: 1060,
    y: 670,
    w: 764,
    h: 150,
    icon: 'clock',
    title: '计时器小提示',
    body: '倒计时结束后显示「时间到！再来一次」；点「重新开始」会把页面重新载入，计时与打卡一起归零。',
    titleSize: 19,
    bodySize: 14,
    titleY: 16,
    bodyY: 56,
    bodyH: 82,
  });
  animate(timerNote, 'riseIn', { startMode: 'delay', delay: 280, duration: 380 });

  const resetChallenge = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext19_done', '0'),
    act.setVar('ext19_i1', '0'),
    act.setVar('ext19_i2', '0'),
    act.setVar('ext19_i3', '0'),
    act.setVar('ext19_i4', '0'),
    act.hide('onb-e19-win', 'none'),
    act.hide('onb-e19-confetti', 'none'),
    act.hide('onb-e19-tip', 'none'),
    ...taskSpecs.map((_, i) => act.hide(`onb-e19-check${i + 1}`, 'none')),
  ];
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('onb-sfx-click', false), act.resetPage()]);
  doubleAudio(resetBtn, 'onb-sfx-chime');
  addPress(tipBtn);
  interact(tipBtn, 'click', [act.toggle('onb-e19-tip', 'fade'), act.audio('onb-sfx-click', false)]);
  doubleAudio(tipBtn, 'onb-sfx-chime');
  interact(p, 'pageEnter', resetChallenge(false));
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, timerNode, rulesCard, ...taskNodes, statusText, resetBtn, tipBtn, tip, win, confetti, whyCard, flipTime, timerNote);
  pageFooter(p, 'e19', '19');
  pageNav(p, 'e19', {
    hint: '点计时器开始 60 秒倒计时，再依次完成 4 个操作打卡；点「看提示」看节奏建议，点「重新开始」或按 R 重置计时与打卡。',
  });
  pageKeyBasics(p, 'e19', [act.hide('onb-e19-tip', 'fade')]);

  taskBtns.forEach((b, i) => animate(b, 'riseIn', { startMode: 'delay', delay: 120 + i * 60, duration: 420 }));
  animate(statusText, 'riseIn', { startMode: 'delay', delay: 360, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 400, duration: 360 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 440, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script:
      '这是一场 60 秒限时操作挑战。规则很简单：先点左上角的计时器开始倒计时，然后在时间走完前完成 4 个操作打卡——① 播放动画样张、② 查看操作提示、③ 全屏演示、④ 导出前提醒。每完成一项，按钮右侧会出现绿色对勾，状态栏显示打卡进度；4 项全部完成就会出现通关横幅并撒彩带。请学生先自己试一遍，再请两位同学比一比谁更快。如果超时了别慌，点「重新开始」会把计时与打卡一起归零。可以问一问：哪一步最花时间？下次怎样用快捷键或固定入口省下几秒？这些动作正是预览走查时最常用的。',
    goal: '在 60 秒限时压力下熟练完成 4 个预览走查常用操作，了解计时器与重置的配合。',
    points: [
      '4 个打卡操作：播放动画样张、查看操作提示、全屏演示、导出前提醒。',
      '计时器 60 秒倒计时，结束显示「时间到！再来一次」；点「重新开始」把计时与打卡一起归零。',
      '每完成一项出现绿色对勾，4/4 出现通关横幅与彩带。',
      '复盘超时原因，用快捷键或固定入口提升速度。',
    ],
    question: '如果只能在 60 秒内保留其中一个动作，你会保留哪一个？为什么？',
    answer:
      '保留“导出前提醒 / 离线实测”通常最稳妥：它能避免发布事故；但“全屏演示”能检查投影效果，也建议保留。实际取决于任务风险，关键是先保住影响交付质量的那一项。',
    operation:
      '点计时器开始 60 秒倒计时；依次点击 4 个打卡任务按钮；点「看提示」查看节奏建议；点「重新开始」或按 R 重置；按 F 全屏、按 H 查看提示；点击「下一页」继续。',
    transition: '限时挑战完成，下一页把快捷键和功能连起来：5 组一对，连对通关。',
    board: '限时口诀：先启动、再打卡；先核心、再装饰；超时重置，复盘省秒。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 快捷键与功能连线
function buildExt20Page(): Page {
  const p = page(
    'onb-ext20',
    '快捷键与功能连线',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'slideDown', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e20', {
    num: '20 / 30',
    kicker: '第 6 章 · 互动工坊 · 连线配对',
    title: '快捷键与功能连线：5 组一对，连对通关',
    lead: '把左侧快捷键与右侧功能一一连线：先点左卡再点右卡即可配对；全部连对后会自动判定通过，连错可重试，右侧还有三组分类速查标签页。',
    shortcut: SHORTCUT_TIP,
  });

  const keyMatch = matching({
    id: 'onb-e20-match',
    name: '快捷键与功能连线配对',
    x: SAFE_LEFT,
    y: 198,
    width: 880,
    height: 470,
    prompt: '把「快捷键」与「对应功能」连线配对',
    leftTitle: '快捷键',
    rightTitle: '对应功能',
    pairs: [
      { id: 'onb-e20-pair1', left: 'Ctrl + Z', right: '撤销上一步' },
      { id: 'onb-e20-pair2', left: 'Ctrl + G', right: '把选中节点成组' },
      { id: 'onb-e20-pair3', left: 'Ctrl + F', right: '打开查找替换' },
      { id: 'onb-e20-pair4', left: 'Ctrl + E', right: '打开导出对话框' },
      { id: 'onb-e20-pair5', left: 'Ctrl + 0', right: '缩放回适应窗口' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ext20_match',
    explanation:
      'Ctrl + Z 撤销、Ctrl + G 成组、Ctrl + F 查找替换、Ctrl + E 导出、Ctrl + 0 适应窗口；想重做按 Ctrl + Shift + Z 或 Ctrl + Y。',
    correctText: '全部连对！快捷键记牢了。',
    wrongText: '还有配对不对：想一想每个键名对应的功能。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.paper,
      correctColor: C.green,
      wrongColor: C.coral,
      accent: C.pine,
      fontSize: 16,
      radius: 14,
    },
  });
  animate(keyMatch, 'riseIn', { startMode: 'delay', delay: 100, duration: 480 });

  const flip1 = flip({
    id: 'onb-e20-flip1',
    name: '翻转卡 · 撤销与重做',
    x: SAFE_LEFT,
    y: 690,
    width: 430,
    height: 200,
    radius: 18,
    titleSize: 19,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '撤销 vs 重做',
      body: 'Ctrl + Z 和 Ctrl + Shift + Z 有什么区别？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '记法',
      body: 'Ctrl + Z 往回退一步；Ctrl + Shift + Z 或 Ctrl + Y 把刚才的撤销再做回来。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const flip2 = flip({
    id: 'onb-e20-flip2',
    name: '翻转卡 · 画布缩放三连',
    x: 546,
    y: 690,
    width: 430,
    height: 200,
    radius: 18,
    titleSize: 19,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '画布缩放三连',
      body: 'Ctrl + 0、Ctrl + =、Ctrl + - 分别做什么？',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '缩放与平移',
      body: 'Ctrl + 0 适应窗口、Ctrl + = 放大、Ctrl + - 缩小；滚轮缩放，Shift + 滚轮平移。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flip1, 'riseIn', { startMode: 'delay', delay: 180, duration: 380 });
  animate(flip2, 'riseIn', { startMode: 'delay', delay: 220, duration: 380 });

  const keyTabs = tabs({
    id: 'onb-e20-tabs',
    name: '快捷键分类速查标签页',
    x: 1000,
    y: 198,
    width: 820,
    height: 430,
    activeIndex: 0,
    items: [
      {
        id: 'onb-e20-tab1',
        label: '编辑',
        icon: 'edit',
        title: '编辑：撤销、复制与成组',
        body: 'Ctrl + Z 撤销 · Ctrl + Shift + Z / Ctrl + Y 重做；Ctrl + C / X / V 复制、剪切、粘贴；Ctrl + D 原地复制；Ctrl + G 成组 · Ctrl + Shift + G 取消成组。',
      },
      {
        id: 'onb-e20-tab2',
        label: '画布',
        icon: 'grid',
        title: '画布：缩放、微调与吸附',
        body: 'Ctrl + 0 适应窗口 · Ctrl + = 放大 · Ctrl + - 缩小；方向键微调 1px，Shift + 方向键 10px；滚轮缩放、Shift + 滚轮平移；拖动靠近参考线自动吸附。',
      },
      {
        id: 'onb-e20-tab3',
        label: '文件与放映',
        icon: 'save',
        title: '文件与放映：保存、预览、导出',
        body: 'Ctrl + S 手动保存 · Ctrl + Enter 打开预览 · Ctrl + E 打开导出对话框；Ctrl + F 查找替换；Enter 编辑文字 · Delete 删除 · Esc 取消选择 · ? 查看快捷键总表。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 20,
      tabSize: 16,
    },
  });
  animate(keyTabs, 'slideInRight', { startMode: 'delay', delay: 120, duration: 560 });

  const caption = tx(
    'onb-e20-cap',
    1000,
    646,
    820,
    60,
    '在编辑器里按 ? 可随时打开快捷键总表，F1 打开帮助；导出的 HTML 里方向键 / 空格翻页、N 查看备注、P 打开演讲者视图。',
    { name: '快捷键速查说明', size: 15, color: C.muted, lineHeight: 1.5 },
  );
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 260, duration: 320 });

  add(p, keyMatch, flip1, flip2, keyTabs, caption);
  pageFooter(p, 'e20', '20');
  pageNav(p, 'e20', {
    hint: '先点左侧快捷键卡，再点右侧功能卡完成配对；全部连对自动判定通过；切换右侧标签页查分类速查，翻转两张易混卡。',
  });
  pageKeyBasics(p, 'e20');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是“快捷键与功能连线”。左侧 5 个快捷键，右侧 5 个功能，请学生先点左边再点右边，把每一对连起来：Ctrl + Z 撤销上一步、Ctrl + G 把选中节点成组、Ctrl + F 打开查找替换、Ctrl + E 打开导出对话框、Ctrl + 0 缩放回适应窗口。全部连对会自动判定通过，连错可以重试。右边有三个标签页，可以按“编辑、画布、文件与放映”分类速查其它快捷键，比如 Ctrl + Shift + Z 或 Ctrl + Y 重做、Ctrl + D 原地复制、方向键微调 1px、Shift + 方向键 10px。左下两张翻转卡讲的是最容易混的“撤销与重做”和“画布缩放三连”，点开看看。最后提醒：在编辑器里按 ? 就能随时打开快捷键总表。',
    goal: '把常用快捷键与功能准确配对，并能说出撤销 / 重做、缩放三连与层级调整的快捷键。',
    points: [
      '5 组配对：Ctrl + Z 撤销、Ctrl + G 成组、Ctrl + F 查找替换、Ctrl + E 导出、Ctrl + 0 适应窗口。',
      '易混：Ctrl + Z 撤销，Ctrl + Shift + Z 或 Ctrl + Y 重做。',
      '画布：Ctrl + 0 适应窗口、Ctrl + = 放大、Ctrl + - 缩小；滚轮缩放、Shift + 滚轮平移。',
      '按 ? 打开快捷键总表，F1 打开帮助；提示：Ctrl + S 保存、Ctrl + Enter 预览。',
    ],
    question: '“把节点上移一层”和“把节点移到最顶层”分别用什么键？',
    answer: '选中节点后按 ] 上移一层、按 [ 下移一层；加 Shift 按 } / { 或 Shift + ] / [ 可以直接置顶 / 置底。',
    operation:
      '点左侧快捷键卡再点右侧功能卡完成配对；切换右侧三个标签页查看分类速查；翻转左下两张易混快捷键卡；按 F 全屏、按 H 查看提示。',
    transition: '连线过关，下一页换换脑子：读一段交互配置，预测点击后会发生什么。',
    board: '速记：Ctrl 管编辑与文件，Shift 加量或反做；] / [ 调层级，? 看总表。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 变量与分支：预测输出
function buildExt21Page(): Page {
  const p = page(
    'onb-ext21',
    '变量与分支：预测输出',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e21', {
    num: '21 / 30',
    kicker: '第 6 章 · 互动工坊 · 代码预测',
    title: '变量与分支：先读配置，再预测输出',
    lead: '下面是一段真实的交互配置：点击按钮后先判断变量，再决定显示哪张卡片。先读代码，再回答右侧选择题；最后在模拟器里亲手切换变量、执行配置，验证你的判断。',
    shortcut: SHORTCUT_TIP,
  });

  const fxJson = [
    '{',
    '  "event": "click",',
    '  "condition": { "variable": "ext21_vote", "operator": "eq", "value": "yes" },',
    '  "actions": [',
    '    { "type": "setVariable", "name": "ext21_result", "op": "set", "value": "通过" },',
    '    { "type": "branch",',
    '      "condition": { "variable": "ext21_result", "operator": "eq", "value": "通过" },',
    '      "then": [ { "type": "show", "nodeId": "pass-card", "effect": "pop" } ],',
    '      "else": [ { "type": "show", "nodeId": "retry-card", "effect": "pop" } ] }',
    '  ]',
    '}',
  ].join('\n');
  const fxBlock = codeBlock({
    id: 'onb-e21-code',
    name: '交互条件与分支配置代码块',
    x: SAFE_LEFT,
    y: 198,
    width: 860,
    height: 440,
    language: 'json',
    filename: 'interaction-vote.json',
    code: fxJson,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [3, 5, 8],
    style: {
      background: '#0E312C',
      headerBg: '#143F38',
      headerColor: '#B7F0E4',
      textColor: '#EAF3EF',
      lineNumberColor: '#5B7C73',
      accent: C.goldBright,
      fontSize: 13,
      lineHeight: 1.5,
      radius: 16,
      padding: 16,
    },
  });
  animate(fxBlock, 'riseIn', { startMode: 'delay', delay: 100, duration: 480 });

  const predictQuiz = quiz({
    id: 'onb-e21-quiz',
    name: '判断交互条件的预测选择题',
    x: 988,
    y: 198,
    width: 836,
    height: 470,
    prefix: '随堂选择 · 预测输出',
    question: '如果变量 ext21_vote 的值是 no，点击按钮后会发生什么？',
    options: [
      { id: 'onb-e21-opt1', text: '显示「通过」卡（pass-card）', correct: false },
      { id: 'onb-e21-opt2', text: '整条交互跳过，什么也不会发生', correct: true },
      { id: 'onb-e21-opt3', text: '显示「重试」卡（retry-card）', correct: false },
      { id: 'onb-e21-opt4', text: '自动跳转到下一页', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext21_pick',
    explanation:
      '条件写在交互上：ext21_vote 是 no，不等于 yes，整条交互直接跳过。注意区分：条件写在动作的 branch 里，才会走 else 分支。',
    correctText: '判断正确！交互条件与分支条件的区别记牢了。',
    wrongText: '再想想：条件写在交互上，不满足时里面的动作还会执行吗？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(predictQuiz, 'riseIn', { startMode: 'delay', delay: 120, duration: 420 });

  const simBg = box('onb-e21-simbg', SAFE_LEFT, 660, 860, 230, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 18, shadow: true, name: '预测模拟器底块' });
  const simTitle = tx('onb-e21-simtitle', 120, 672, 560, 30, '动手模拟：先切换变量，再点「执行配置」', { name: '模拟器标题', size: 18, weight: 800, color: C.ink, valign: 'middle', wrap: false });
  const toggleBtn = actionBtn({
    id: 'onb-e21-toggle',
    name: '切换变量按钮',
    label: '切换 ext21_vote',
    x: 120,
    y: 710,
    width: 220,
    height: 48,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 16,
  });
  const execBtn = actionBtn({
    id: 'onb-e21-exec',
    name: '执行配置按钮',
    label: '执行配置',
    x: 356,
    y: 710,
    width: 160,
    height: 48,
    icon: 'play',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 17,
  });
  animate(toggleBtn, 'pop', { trigger: 'click', duration: 220 });
  animate(execBtn, 'pop', { trigger: 'click', duration: 220 });
  const passCard = group(
    [
      box('onb-e21-pass-bg', 0, 0, 188, 76, '#EFFAF3', { stroke: '#7BC9A0', strokeWidth: 2, radius: 16, name: '通过卡底块' }),
      tx('onb-e21-pass-title', 12, 8, 164, 28, '条件成立', { name: '通过卡标题', size: 16, weight: 800, color: '#145C3D', align: 'center', valign: 'middle', wrap: false }),
      tx('onb-e21-pass-body', 12, 38, 164, 28, '显示「通过」卡', { name: '通过卡正文', size: 13, color: '#2C5A47', align: 'center', valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e21-pass', name: '模拟结果 · 通过卡', x: 560, y: 710, width: 188, height: 76, visible: false },
  );
  const skipCard = group(
    [
      box('onb-e21-skip-bg', 0, 0, 186, 76, C.goldSoft, { stroke: C.gold, strokeWidth: 2, radius: 16, name: '跳过卡底块' }),
      tx('onb-e21-skip-title', 12, 8, 162, 28, '整条交互已跳过', { name: '跳过卡标题', size: 15, weight: 800, color: C.goldDark, align: 'center', valign: 'middle', wrap: false }),
      tx('onb-e21-skip-body', 12, 38, 162, 28, '不执行任何动作', { name: '跳过卡正文', size: 13, color: C.ink, align: 'center', valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e21-skip', name: '模拟结果 · 跳过提示卡', x: 762, y: 710, width: 186, height: 76, visible: false },
  );
  const simDyn = tx(
    'onb-e21-simdyn',
    120,
    792,
    812,
    28,
    '当前 ext21_vote：{{ext21_vote}} ｜ 预期：{{ext21_vote == "yes" ? "条件成立 → 显示「通过」卡" : "条件不成立 → 整条交互跳过"}}',
    { name: '模拟器预期文本', size: 16, weight: 600, color: C.body, valign: 'middle', wrap: false },
  );
  const simRes = tx('onb-e21-simres', 120, 822, 812, 40, '执行结果：{{ext21_result}}', { name: '模拟器结果文本', size: 17, weight: 700, color: C.pine, valign: 'middle', wrap: false });

  interact(toggleBtn, 'click', [
    act.audio('onb-sfx-click', false),
    act.setVar('ext21_vote', 'no'),
    act.hide('onb-e21-pass', 'none'),
    act.hide('onb-e21-skip', 'none'),
  ], { condition: when('ext21_vote', 'eq', 'yes') });
  interact(toggleBtn, 'click', [
    act.audio('onb-sfx-click', false),
    act.setVar('ext21_vote', 'yes'),
    act.hide('onb-e21-pass', 'none'),
    act.hide('onb-e21-skip', 'none'),
  ], { condition: when('ext21_vote', 'neq', 'yes') });
  interact(execBtn, 'click', [
    act.branch(
      when('ext21_vote', 'eq', 'yes'),
      [
        act.setVar('ext21_result', '条件成立 → 显示「通过」卡'),
        act.hide('onb-e21-skip', 'none'),
        act.show('onb-e21-pass', 'pop'),
        act.audio('onb-sfx-chime', false),
      ],
      [
        act.setVar('ext21_result', '条件不成立 → 整条交互跳过，不执行动作'),
        act.hide('onb-e21-pass', 'none'),
        act.show('onb-e21-skip', 'pop'),
        act.audio('onb-sfx-click', false),
      ],
    ),
  ]);

  const flipDiff = flip({
    id: 'onb-e21-flip',
    name: '翻转卡 · 条件与分支的区别',
    x: 988,
    y: 688,
    width: 836,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '交互条件 vs 分支条件',
      body: '同样一个“不满足”，交互条件和动作里的 branch 条件，结果一样吗？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '区别',
      body: '交互条件不满足：整条交互跳过，什么都不做；branch 不满足：走 else 分支，仍然可以执行动作。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipDiff, 'riseIn', { startMode: 'delay', delay: 240, duration: 380 });

  const resetSim = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext21_vote', 'no'),
    act.setVar('ext21_result', '尚未执行'),
    act.hide('onb-e21-pass', 'none'),
    act.hide('onb-e21-skip', 'none'),
  ];
  addPress(toggleBtn);
  addPress(execBtn);
  interact(p, 'pageEnter', resetSim(false));
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, fxBlock, predictQuiz, simBg, simTitle, toggleBtn, execBtn, passCard, skipCard, simDyn, simRes, flipDiff);
  pageFooter(p, 'e21', '21');
  pageNav(p, 'e21', {
    hint: '先读左侧 JSON 配置，再完成右上选择题；点「切换 ext21_vote」改变量，点「执行配置」看结果；按 R 可重置模拟。',
  });
  pageKeyBasics(p, 'e21');

  animate(simBg, 'riseIn', { startMode: 'delay', delay: 180, duration: 420 });
  animate(simTitle, 'fadeIn', { startMode: 'delay', delay: 220, duration: 320 });
  animate(toggleBtn, 'riseIn', { startMode: 'delay', delay: 240, duration: 360 });
  animate(execBtn, 'riseIn', { startMode: 'delay', delay: 280, duration: 360 });
  animate(simDyn, 'fadeIn', { startMode: 'delay', delay: 320, duration: 320 });
  animate(simRes, 'fadeIn', { startMode: 'delay', delay: 360, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是“变量与分支：预测输出”。先读左侧的 JSON 配置：点击事件上挂了一个条件 ext21_vote 等于 yes；条件满足时，动作先把 ext21_result 设为“通过”，再用一个 branch 判断 ext21_result 是否等于“通过”，满足就显示 pass-card，不满足就显示 retry-card。请大家回答右上角的问题：如果 ext21_vote 的值是 no，点击按钮后会发生什么？正确答案是“整条交互跳过，什么也不会发生”——因为条件写在交互上，不满足时里面的动作都不执行。注意区别：如果把条件写进动作里的 branch，不满足时就会走 else 分支。答完后到下方模拟器验证：点「切换 ext21_vote」在 yes 和 no 之间切换，再点「执行配置」，看看预期与结果显示是否符合你的判断；按 R 可以重置。',
    goal: '能读懂带条件的交互配置，区分“交互条件不满足则整条跳过”与“branch 不满足走 else”两种行为。',
    points: [
      '交互上的 condition：不满足时整条交互跳过，一个动作都不执行。',
      '动作里的 branch：不满足时走 else 分支，仍然可以执行其他动作。',
      'setVariable 按顺序执行，后面的 branch 能读到刚写入的新值。',
      '在模拟器里切换 ext21_vote 并执行配置，验证预测结果。',
    ],
    question: '如果想让 ext21_vote 为 no 时显示「重试」卡，配置应该怎么改？',
    answer: '把条件从交互上移到动作里的 branch：去掉交互级 condition，改成 branch 判断 ext21_vote 是否等于 yes，then 里走通过流程，else 里 setVariable 并把 retry-card 显示出来。',
    operation:
      '阅读左侧 JSON 并完成右侧选择题；点「切换 ext21_vote」在 yes / no 间切换；点「执行配置」观察通过卡或跳过卡；点「翻转卡」查看条件与分支的区别；按 R 重置模拟。',
    transition: '读懂了配置，下一页去“素材体积实验室”拖滑块，看素材数量怎样影响导出体积。',
    board: '读配置口诀：先看事件，再看条件；条件在交互上，不满足整条跳过；条件在 branch 里，不满足走 else。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 素材体积实验室
function buildExt22Page(): Page {
  const p = page(
    'onb-ext22',
    '素材体积实验室',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e22', {
    num: '22 / 30',
    kicker: '第 6 章 · 互动工坊 · 体积探究',
    title: '素材体积实验室：拖一拖，看看导出有多大',
    lead: '导出体积由三部分组成：播放运行时、项目 JSON 与 Base64 素材。拖动滑块改变「内嵌素材数量」，观察估算体积与导出建议如何变化；下方标签页还有三招压缩素材。',
    shortcut: SHORTCUT_TIP,
  });

  const sliderNode = slider({
    id: 'onb-e22-slider',
    name: '内嵌素材数量滑块',
    x: SAFE_LEFT,
    y: 198,
    width: 860,
    height: 132,
    label: '内嵌素材数量（个）',
    min: 1,
    max: 10,
    step: 1,
    value: 4,
    unit: ' 个',
    decimals: 0,
    showValue: true,
    variableName: 'ext22_assets',
    syncFromVariable: false,
    trackColor: C.track,
    fillColor: C.pine,
    thumbColor: C.goldBright,
    textColor: C.ink,
    fontSize: 18,
  });
  animate(sliderNode, 'riseIn', { startMode: 'delay', delay: 80, duration: 420 });

  const estText = tx('onb-e22-est', SAFE_LEFT, 342, 860, 44, '估算体积：约 {{900 + ext22_assets * 180}} KB', {
    name: '估算体积动态文本',
    size: 26,
    weight: 800,
    color: C.pine,
    valign: 'middle',
    wrap: false,
  });
  const stateText = tx(
    'onb-e22-state',
    SAFE_LEFT,
    392,
    860,
    40,
    '{{900 + ext22_assets * 180 > 2400 ? "体积偏大：建议压缩图片、精简音频" : 900 + ext22_assets * 180 > 1800 ? "体积适中：检查素材是否都需要内嵌" : "体积可控：可以放心导出"}}',
    { name: '体积建议动态文本', size: 18, weight: 700, color: C.goldDark, valign: 'middle', wrap: false },
  );
  const refText = tx('onb-e22-ref', SAFE_LEFT, 438, 860, 28, '参考上限：4096KB（4MB）· 示例估算：运行时 + JSON 约 900KB，每个内嵌素材按 180KB 计。', {
    name: '体积参考说明',
    size: 14,
    color: C.muted,
    valign: 'middle',
    wrap: false,
  });

  const volTabs = tabs({
    id: 'onb-e22-tabs',
    name: '压缩素材三招标签页',
    x: SAFE_LEFT,
    y: 478,
    width: 860,
    height: 388,
    activeIndex: 0,
    items: [
      {
        id: 'onb-e22-tab1',
        label: '压缩图片',
        icon: 'image',
        title: '第一招：压缩图片再入库',
        body: '导出时图片会转成 Base64 内嵌，体积约增大 1/3；先在图像工具里把图片压到目标分辨率，再替换素材库里的原图，导出体积会明显下降。',
      },
      {
        id: 'onb-e22-tab2',
        label: '精简音频',
        icon: 'music',
        title: '第二招：精简音频与提示音',
        body: '每段提示音都是完整 WAV，能用短音效就不要放长音频；重复使用的音效只保留一份资源，避免复制出多份素材。',
      },
      {
        id: 'onb-e22-tab3',
        label: '拆分演示',
        icon: 'duplicate',
        title: '第三招：拆成两套演示分发',
        body: '内容特别多时，按模块拆成两套演示，各自导出 HTML；嵌入网页时一次只加载需要的那一套，打开也更快。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 20,
      tabSize: 16,
    },
  });
  animate(volTabs, 'riseIn', { startMode: 'delay', delay: 120, duration: 440 });

  const breakdownRows = [
    { icon: 'monitor', title: '运行时代码与样式', desc: '约 880KB，内联在单个 HTML 的脚本与样式里' },
    { icon: 'file', title: '项目 JSON', desc: '页面、节点、动画与交互配置，页数越多体积越大' },
    { icon: 'image', title: 'Base64 素材', desc: '图片与音频全部内嵌，体积约增大 1/3' },
  ];
  const breakdownChildren: SceneNode[] = [
    box('onb-e22-bd-bg', 0, 0, 824, 400, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 22, shadow: true, name: '体积构成卡底块' }),
    icon({ id: 'onb-e22-bd-icon', name: '体积构成图标', x: 24, y: 18, width: 44, height: 44, icon: 'database', color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 12 }),
    tx('onb-e22-bd-title', 82, 16, 620, 40, '导出体积由什么组成？', { name: '体积构成标题', size: 22, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
  ];
  breakdownRows.forEach((r, i) => {
    const y = 82 + i * 78;
    breakdownChildren.push(
      icon({ id: `onb-e22-bd-row${i + 1}-icon`, name: `体积构成 ${i + 1} 图标`, x: 24, y, width: 44, height: 44, icon: r.icon, color: C.pine, strokeWidth: 2, background: { type: 'solid', color: C.paperDeep }, radius: 12 }),
      tx(`onb-e22-bd-row${i + 1}-title`, 84, y - 2, 700, 30, r.title, { name: `体积构成 ${i + 1} 标题`, size: 18, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      tx(`onb-e22-bd-row${i + 1}-desc`, 84, y + 26, 700, 28, r.desc, { name: `体积构成 ${i + 1} 说明`, size: 14, color: C.muted, valign: 'middle', wrap: false }),
    );
  });
  breakdownChildren.push(
    tx('onb-e22-bd-note', 24, 338, 776, 44, '参考上限：单文件导出 4096KB（4MB）；超过 3600KB 时导出对话框会提醒精简。', {
      name: '体积上限说明',
      size: 15,
      weight: 600,
      color: C.goldDark,
      valign: 'middle',
      wrap: false,
    }),
  );
  const breakdown = group(breakdownChildren, { id: 'onb-e22-breakdown', name: '体积构成卡', x: 1000, y: 198, width: 824, height: 400 });
  animate(breakdown, 'slideInRight', { startMode: 'delay', delay: 100, duration: 560 });

  const hsLimit = hotspot({
    id: 'onb-e22-hs',
    name: '热点 · 体积上限',
    x: 1756,
    y: 204,
    width: 44,
    height: 44,
    label: '体积上限',
    tip: '导出对话框会估算体积并提示精简；导出前先看体积拆分，必要时压缩图片、精简音频，或按模块拆成两套演示。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(hsLimit, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsLimit, 'onb-sfx-click');
  animate(hsLimit, 'pop', { startMode: 'delay', delay: 200, duration: 400 });

  const flipVol = flip({
    id: 'onb-e22-flip',
    name: '翻转卡 · 体积超标先查什么',
    x: 1000,
    y: 620,
    width: 824,
    height: 240,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻转',
    front: {
      title: '体积超标先查什么？',
      body: '先查素材：有没有重复图片、未压缩的大图、可以用内置图标或简洁形状替代的装饰。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '一个常见误区',
      body: '每多一个不同的素材都会增加体积：同一素材只保留一个资源 ID 多处复用，能复用就别重复导入。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipVol, 'riseIn', { startMode: 'delay', delay: 180, duration: 420 });

  add(p, sliderNode, estText, stateText, refText, volTabs, breakdown, hsLimit, flipVol);
  pageFooter(p, 'e22', '22');
  pageNav(p, 'e22', {
    hint: '拖动滑块观察估算体积与建议变化；切换下方标签页学三招压缩素材；点右上热点看体积上限，点击「下一页」进入第 7 章转正考核。',
  });
  pageKeyBasics(p, 'e22');

  animate(estText, 'riseIn', { startMode: 'delay', delay: 100, duration: 380 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 320 });
  animate(refText, 'fadeIn', { startMode: 'delay', delay: 160, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是“素材体积实验室”。导出的单个 HTML 由三部分组成：运行时代码与样式、项目 JSON，以及转成 Base64 内嵌的图片与音频素材。请学生拖动左侧滑块，改变“内嵌素材数量”，观察估算体积与导出建议怎么变：数量少时体积可控，数量一多就变成“体积适中”甚至“体积偏大”。这里是示例估算——运行时加 JSON 按约 900KB 算，每个内嵌素材按 180KB 算，参考上限是 4096KB（4MB）。接着切换下方三个标签页看压缩素材的三招：压缩图片再入库、精简音频与提示音、内容多时拆成两套演示。最后点一下右上角热点看体积上限说明，并请学生想一想：自己上次导出时，体积最大的是哪一部分？',
    goal: '理解导出体积的三个来源，会用滑块探究素材数量与体积的关系，并知道压缩素材的三种方法。',
    points: [
      '体积三来源：运行时代码与样式、项目 JSON、Base64 素材（体积约增大 1/3）。',
      '滑块改变内嵌素材数量，估算体积与建议由动态文本实时计算。',
      '压缩三招：压缩图片再入库、精简音频与提示音、拆成两套演示分发。',
      '单文件上限 4096KB；超过 3600KB 时导出对话框会提醒精简。',
    ],
    question: '为什么同一张图片导入两次，导出体积会比只导入一次更大？',
    answer: '每次导入都会生成一个新的素材资源 ID，导出时各自内嵌一份 Base64 数据；只导入一次、多处引用同一个资源，就能只内嵌一份。',
    operation:
      '拖动「内嵌素材数量」滑块到 1、4、8、10，观察估算体积与建议文本变化；切换下方三个标签页查看压缩三招；点右上热点看体积上限；点击「下一页」进入第 7 章。',
    transition: '第 6 章互动工坊到这里结束，下一站是最后一章：转正考核。',
    board: '体积口诀：运行时 + JSON + 素材；图片压缩、音频精简、内容拆分；能复用就复用。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 第 7 章：闯关转正考核（章节过场）
function buildExt23ChapterPage(): Page {
  return buildExtChapterPage({
    pageId: 'onb-ext23',
    pageName: '第 7 章：闯关转正考核',
    key: 'e23',
    num: '23',
    index: '07',
    kicker: '第 7 章 · 闯关转正考核',
    title: '转正考核：6 关综合冲刺',
    lead: '最后一章是转正考核：把前面学过的参数、手感、判断与迁移能力串起来。填空、滑块、抉择、选择题逐关击破，最后复盘 7 章学习地图，到第 30 页领取通关小结。',
    cards: [
      { icon: 'file', title: '素材与导出填空', body: '补全 Base64、体积上限与首屏时长等 4 个空。' },
      { icon: 'settings', title: '动画节奏滑块', body: '拖滑块调时长，判断该快还是该稳。' },
      { icon: 'copy', title: '模板改造抉择', body: '时间紧、版式像：改造还是重做？' },
      { icon: 'lightbulb', title: '编辑器冷知识', body: '6 个不常见但好用的操作小技巧。' },
      { icon: 'globe', title: '跨学科迁移', body: '把“找场景→定结构→配节奏→加反馈”带走。' },
      { icon: 'target', title: '学习地图复盘', body: '回看 7 章知识地图，完成最后一道题。' },
    ],
    pills: ['① 素材与导出填空', '② 动画节奏滑块', '③ 模板改造抉择', '④ 编辑器冷知识', '⑤ 跨学科迁移', '⑥ 学习地图复盘'],
    hotspots: [
      {
        id: 'onb-e23-hs-rule',
        x: 120,
        label: '考核规则',
        tip: '第 7 章是转正考核：填空、选择题都会计分；3 次机会、答错自动提示，可查看三级提示。全部完成后到第 30 页领取通关小结。',
      },
      {
        id: 'onb-e23-hs-advice',
        x: 420,
        label: '复盘建议',
        tip: '建议顺序：先做素材与导出填空，再调动画节奏滑块，接着做模板改造抉择，最后看冷知识、跨学科迁移与学习地图复盘；有疑问随时回看前面章节。',
      },
    ],
    ctaLabel: '进入考核：素材与导出填空',
    ctaTarget: 'onb-ext24',
    skipLabel: '直达通关小结',
    skipTarget: 'onb-summary',
    hint: '点击任意任务卡听一声点击音；点左下热点查看考核规则与复盘建议。',
    note: '本章 6 页 · 通关后到第 30 页领取学习小结 · 全课共 30 页，约 58 分钟。',
    notes: {
      script:
        '欢迎来到最后一章：第 7 章“闯关 · 转正考核”。这一章有 6 页：素材与导出填空、动画节奏滑块、模板改造抉择、编辑器冷知识、跨学科迁移与学习地图复盘。第 24 页是填空题，考查素材与导出的关键参数；第 25 页拖滑块判断动画时长，再做一道选择题；第 26 页在“模板改造”和“手工重做”之间做抉择；第 27 页是 6 个编辑器冷知识；第 28 页把编辑器思维迁移到商业汇报、课堂教学与科普演示等场景；第 29 页复盘 7 章学习地图，并完成最后一道结营自测，然后进入第 30 页通关小结。全课共 30 页，约 58 分钟，本章 6 页约 12 分钟。请点右侧任务卡听点击音，点左下热点看考核规则与复盘建议，然后点「进入考核：素材与导出填空」开始最后一轮冲刺。',
      goal: '明确第 7 章 6 项考核内容与顺序，带着查漏补缺的心态完成最后冲刺。',
      points: [
        '考核 6 页：素材与导出填空、动画节奏滑块、模板改造抉择、编辑器冷知识、跨学科迁移、学习地图复盘。',
        '填空题与选择题按计分题处理：3 次机会、答错自动提示、可查看三级提示。',
        '通关后点「前往通关小结」或跳过按钮，到第 30 页领取学习小结。',
      ],
      question: '为什么转正考核既有填空题，也有滑块、抉择和复盘？',
      answer: '真实工作不只考记忆：填空考关键参数，滑块考手感判断，抉择考权衡取舍，冷知识与跨学科迁移考举一反三，复盘则把整门课串成一张地图。',
      operation:
        '点击右侧任意任务卡；点击左下两个热点查看考核规则与复盘建议；点击「进入考核：素材与导出填空」进入第 24 页，或点击「直达通关小结」跳到第 30 页；按 F 切换全屏，按 H 查看快捷键提示。',
      transition: '第一关：4 个空，补全素材与导出的关键参数。',
      board: '考核口诀：参数会填、节奏会调、方案会选、知识会迁移、地图会复盘。',
    },
  });
}

// ---------------------------------------------------------------- 24 素材与导出填空挑战
function buildExt24Page(): Page {
  const p = page(
    'onb-ext24',
    '素材与导出填空挑战',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e24', {
    num: '24 / 30',
    kicker: '第 7 章 · 转正考核 · 填空题',
    title: '素材与导出填空：4 个空补全参数',
    lead: '转正考核第一关：补全素材与导出的 4 个关键参数。输入不区分大小写，答错可看三级提示并重做；下方步骤条还能切换查看通关三步。',
    shortcut: SHORTCUT_TIP,
  });

  const blankNode = fillBlank({
    id: 'onb-e24-blank',
    name: '素材与导出参数填空题',
    x: SAFE_LEFT,
    y: 198,
    width: 900,
    height: 440,
    prefix: '转正考核 · 填空题',
    question: '转正考核填空题：补全素材与导出的 4 个关键参数，全部答对即可通关（不区分大小写，可看三级提示）。',
    blanks: [
      { id: 'onb-e24-b1', label: '① 素材内嵌编码：图片与音频转成什么编码内嵌？', placeholder: '如 Base64', answers: ['Base64', 'base64', 'base64 编码', 'base64编码'], width: 170 },
      { id: 'onb-e24-b2', label: '② 导出单文件大小上限（KB，填纯数字）', placeholder: '如 2048', answers: ['4096', '4096KB', '4096 KB', '4096kb'], width: 170 },
      { id: 'onb-e24-b3', label: '③ 首屏入场动画总时长上限（毫秒，填纯数字）', placeholder: '如 600', answers: ['800', '800ms', '800 ms', '800毫秒'], width: 170 },
      { id: 'onb-e24-b4', label: '④ 浮层提示与热点应放在图层的哪一层？', placeholder: '如 最上层', answers: ['最上层', '最顶层', '顶层', '最上', '最上方'], width: 170 },
    ],
    explanation:
      '导出单文件会把素材转成 Base64 内嵌，大小上限 4096KB（4MB）；首屏入场建议 800ms 内完成；浮层提示与热点永远放最上层，才不会被遮挡、点不到。',
    correctText: '4 个空全部正确，考核通过！',
    wrongText: '还有空没填对：注意数字和专有名词，看看提示再检查。',
    variableName: 'ext24_blank',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: C.paper,
      inputBorder: '#C9BFA9',
      focusColor: C.pine,
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 16,
      questionSize: 19,
      radius: 18,
    },
  });
  animate(blankNode, 'riseIn', { startMode: 'delay', delay: 100, duration: 460 });

  const blankStep = stepper({
    id: 'onb-e24-step',
    name: '考核通关三步步骤条',
    x: SAFE_LEFT,
    y: 660,
    width: 900,
    height: 104,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ext24_step',
    steps: [
      { id: 'onb-e24-st1', title: '预览自查', desc: '逐页走查内容与交互', icon: 'eye' },
      { id: 'onb-e24-st2', title: '导出配置', desc: '确认体积与内嵌开关', icon: 'download' },
      { id: 'onb-e24-st3', title: '离线实测', desc: '目标电脑打开验证', icon: 'monitor' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
  });
  animate(blankStep, 'riseIn', { startMode: 'delay', delay: 140, duration: 420 });

  const stepCaption = tx(
    'onb-e24-stepcap',
    SAFE_LEFT,
    776,
    900,
    50,
    '{{ext24_step == "0" ? "第 1 步 · 预览自查：点顶栏「预览」逐页走查内容、动画与交互。" : ext24_step == "1" ? "第 2 步 · 导出配置：确认体积、循环翻页与备注等开关再导出。" : "第 3 步 · 离线实测：把导出的 HTML 拷到目标电脑双击打开验证。"}}',
    {
      name: '通关三步动态说明',
      size: 16,
      weight: 600,
      color: C.body,
      bg: C.goldSoft,
      radius: 14,
      padding: 8,
      valign: 'middle',
      wrap: false,
    },
  );
  animate(stepCaption, 'fadeIn', { startMode: 'delay', delay: 200, duration: 320 });

  const flip1 = flip({
    id: 'onb-e24-flip1',
    name: '翻转卡 · 素材为什么变大',
    x: 1028,
    y: 198,
    width: 796,
    height: 300,
    radius: 22,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻转',
    front: {
      title: '为什么素材会让体积变大？',
      body: '导出时图片与音频会被转成 Base64 文本内嵌进 HTML，体积大约增大 1/3。',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '怎么给体积减负？',
      body: '压缩图片分辨率、精简音频时长；同一素材只保留一个资源 ID 多处复用，避免重复内嵌。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flip1, 'slideInRight', { startMode: 'delay', delay: 100, duration: 560 });

  const flip2 = flip({
    id: 'onb-e24-flip2',
    name: '翻转卡 · 填空题技巧',
    x: 1028,
    y: 514,
    width: 796,
    height: 300,
    radius: 22,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻转',
    front: {
      title: '填空题怎么拿满分？',
      body: '4 个空全对才算通过：不确定时先点「提示」，三级提示一级比一级具体。',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '答错也没关系',
      body: '提交后会提示哪一空不对；最多 3 次机会，用完后可查看答案与解析，点「重做」还能重新挑战。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flip2, 'riseIn', { startMode: 'delay', delay: 200, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('ext24_step', '0')]);
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, blankNode, blankStep, stepCaption, flip1, flip2);
  pageFooter(p, 'e24', '24');
  pageNav(p, 'e24', {
    hint: '补全 4 个空后点「提交检查」，答错可看提示或重做；点击下方步骤条查看通关三步；右侧翻转卡有体积与填空技巧。',
  });
  pageKeyBasics(p, 'e24');

  richNotes(p, {
    minutes: 2,
    script:
      '转正考核第一关是填空题。请学生补全 4 个空：① 导出单个 HTML 时，图片与音频会转成 Base64 编码内嵌；② 导出单文件大小上限是 4096KB，也就是 4MB；③ 首屏入场动画总时长建议控制在 800 毫秒以内；④ 浮层提示与热点要放在图层的最上层，才不会被遮挡、点不到。输入不区分大小写，点「提交检查」后，全对会显示绿色反馈；有错会提示哪一空不对，最多 3 次机会，可以点「提示」查看三级提示，也可以点「重做」重新填写。下方步骤条把通关流程分成三步：预览自查、导出配置、离线实测，点击步骤可以查看每一步的说明。右侧两张翻转卡分别讲“素材为什么让体积变大”和“填空题拿分技巧”。',
    goal: '能准确填写导出素材与参数的 4 个关键值（Base64、4096KB、800ms、最上层），并说出导出前的三步流程。',
    points: [
      '素材内嵌编码：Base64；单文件大小上限：4096KB（4MB）。',
      '首屏入场总时长上限：800ms；浮层提示与热点放最上层。',
      '通关三步：预览自查 → 导出配置 → 离线实测（可点击步骤条切换说明）。',
      '答错可看三级提示并重做；最多 3 次机会，用完后可查看答案与解析。',
    ],
    question: '为什么“导出单文件大小上限是 4096KB”，但导出对话框在 3600KB 时就提醒精简？',
    answer: '4096KB 是硬上限；提前在 3600KB 附近提醒，是给讲稿备注、额外页面与不同浏览器的缓存留出余量，避免临近上限时再临时删改。',
    operation:
      '在 4 个输入框中填入答案并点「提交检查」；点「提示」查看三级提示；点「重做」清空重填；点击下方步骤条查看通关三步；点击右侧翻转卡翻面；按 R 重置本页。',
    transition: '参数填空过关，下一关拖滑块：用你的手感判断动画时长该快还是该稳。',
    board: '填空答案：Base64 · 4096KB · 800ms · 最上层；导出上限 4MB，提前到 3600KB 就该精简。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 动画节奏滑块实验室
function buildExt25Page(): Page {
  const p = page(
    'onb-ext25',
    '动画节奏滑块实验室',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e25', {
    num: '25 / 30',
    kicker: '第 7 章 · 转正考核 · 滑块题',
    title: '动画节奏实验室：拖出黄金时长',
    lead: '拖动滑块改变入场动画时长，观察动态文本给出的节奏建议；再点「预览样张」感受 manual 触发，最后完成右侧选择题与翻转卡。',
    shortcut: SHORTCUT_TIP,
  });

  const durSlider = slider({
    id: 'onb-e25-slider',
    name: '入场动画时长滑块',
    x: SAFE_LEFT,
    y: 206,
    width: 860,
    height: 132,
    label: '入场动画时长（毫秒）',
    min: 200,
    max: 1200,
    step: 40,
    value: 560,
    unit: 'ms',
    decimals: 0,
    showValue: true,
    variableName: 'ext25_dur',
    syncFromVariable: false,
    trackColor: C.track,
    fillColor: C.pine,
    thumbColor: C.goldBright,
    textColor: C.ink,
    fontSize: 18,
  });
  animate(durSlider, 'riseIn', { startMode: 'delay', delay: 80, duration: 420 });

  const dynText = tx(
    'onb-e25-dyn',
    SAFE_LEFT,
    350,
    860,
    72,
    '当前时长：{{ext25_dur}} ms\n{{ext25_dur < 400 ? "偏快：短促强调可以，入场文字容易看不清。" : ext25_dur <= 640 ? "黄金区间：入场 480–640ms，利落又不拖沓。" : ext25_dur <= 900 ? "略慢：信息多时可接受，注意首屏 800ms 内完成。" : "偏慢：观众会等，建议缩短或把后续片段设为 afterPrev。"}}',
    { name: '时长与节奏动态文本', size: 18, weight: 600, color: C.ink, lineHeight: 1.55, valign: 'top' },
  );
  animate(dynText, 'riseIn', { startMode: 'delay', delay: 100, duration: 380 });

  const refText = tx('onb-e25-ref', SAFE_LEFT, 428, 860, 28, '参考区间：入场 480–640ms · 强调 300–500ms · 循环 1800–3000ms · 首屏总时长 ≤ 800ms', {
    name: '动画时长参考区间',
    size: 14,
    color: C.muted,
    valign: 'middle',
    wrap: false,
  });
  animate(refText, 'fadeIn', { startMode: 'delay', delay: 140, duration: 320 });

  const previewBtn = actionBtn({
    id: 'onb-e25-preview',
    name: '预览样张按钮',
    label: '预览样张',
    x: SAFE_LEFT,
    y: 470,
    width: 210,
    height: 54,
    icon: 'play',
    iconPosition: 'left',
    tone: 'pine',
    fontSize: 18,
  });
  const stopBtn = actionBtn({
    id: 'onb-e25-stop',
    name: '停止样张按钮',
    label: '停止样张',
    x: 322,
    y: 470,
    width: 180,
    height: 54,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  const judgeBtn = actionBtn({
    id: 'onb-e25-judge',
    name: '给出节奏建议按钮',
    label: '给出节奏建议',
    x: 518,
    y: 470,
    width: 240,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'gold',
    fontSize: 18,
  });
  const resetBtn = actionBtn({
    id: 'onb-e25-reset',
    name: '重置滑块按钮',
    label: '重置滑块',
    x: 774,
    y: 470,
    width: 182,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });

  const sample = group(
    [
      box('onb-e25-sample-bg', 0, 0, 300, 92, C.card, { stroke: C.gold, strokeWidth: 2, radius: 16, shadow: true, name: '节奏样张卡底块' }),
      icon({ id: 'onb-e25-sample-icon', name: '节奏样张图标', x: 18, y: 24, width: 44, height: 44, icon: 'play', color: C.goldDark, strokeWidth: 2.1, background: { type: 'solid', color: C.goldSoft }, radius: 12 }),
      tx('onb-e25-sample-title', 74, 16, 212, 30, '样张：上浮卡片', { name: '节奏样张标题', size: 17, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      tx('onb-e25-sample-sub', 74, 48, 212, 26, 'manual · 520ms', { name: '节奏样张说明', size: 13, color: C.muted, valign: 'middle', wrap: false }),
    ],
    { id: 'onb-e25-sample', name: '节奏样张卡片', x: SAFE_LEFT, y: 550, width: 300, height: 92 },
  );
  const sampleClip = animate(sample, 'pop', { trigger: 'manual', duration: 520 });
  animate(sample, 'riseIn', { startMode: 'delay', delay: 200, duration: 380 });

  const sampleNote = tx(
    'onb-e25-samplenote',
    420,
    554,
    536,
    84,
    '样张是一段 manual 触发动画：点「预览样张」由「播放动画」动作触发，点「停止样张」复位；真实项目里，时长由你在时间线里拖动片段手柄调整。',
    { name: '节奏样张说明', size: 15, color: C.muted, lineHeight: 1.5 },
  );
  animate(sampleNote, 'fadeIn', { startMode: 'delay', delay: 260, duration: 320 });

  const tip = notice('onb-e25-tip', SAFE_LEFT, 656, 860, 96, '节奏建议：{{ext25_pace}}', {
    bg: C.goldSoft,
    color: C.ink,
    size: 17,
    visible: false,
  });
  const hint = tx(
    'onb-e25-hint',
    SAFE_LEFT,
    768,
    860,
    56,
    '先拖滑块感受时长变化，再点「给出节奏建议」；右侧选择题作答后，翻卡片看循环动画时长。',
    { name: '滑块练习提示', size: 15, color: C.muted, lineHeight: 1.5 },
  );
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 360, duration: 320 });

  const paceQuiz = quiz({
    id: 'onb-e25-quiz',
    name: '动画时长区间选择题',
    x: 1000,
    y: 198,
    width: 820,
    height: 480,
    prefix: '转正考核 · 选择题',
    question: '一页内容密集的课件，入场动画时长选在哪个区间最合适？',
    options: [
      { id: 'onb-e25-opt1', text: '100–200ms，越快越好', correct: false },
      { id: 'onb-e25-opt2', text: '480–640ms，利落又不拖沓', correct: true },
      { id: 'onb-e25-opt3', text: '900–1200ms，慢一点更稳', correct: false },
      { id: 'onb-e25-opt4', text: '越长越好，至少 1500ms', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext25_quiz',
    explanation:
      '入场 480–640ms 是黄金区间：再快文字容易看不清，再慢会让观众等；信息密集时优先缩短时长、用 afterPrev 接续，保证首屏 800ms 内完成。',
    correctText: '选对了！480–640ms 就是入场动画的黄金区间。',
    wrongText: '再想想：太快看不清、太慢观众会等。',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(paceQuiz, 'riseIn', { startMode: 'delay', delay: 120, duration: 420 });

  const flipLoop = flip({
    id: 'onb-e25-flip',
    name: '翻转卡 · 循环动画时长',
    x: 1000,
    y: 692,
    width: 820,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '循环动画的时长怎么定？',
      body: '循环动画（如光晕呼吸、图标漂浮）应该用快还是慢的节奏？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '1800–3000ms',
      body: '循环动画放慢到 1800–3000ms 更自然；循环片段一页不超过 3 个，避免抢戏。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipLoop, 'riseIn', { startMode: 'delay', delay: 220, duration: 420 });

  const setPace = act.branch(
    when('ext25_dur', 'gte', '800'),
    [act.setVar('ext25_pace', '偏慢：建议缩短到 480–640ms，或把后续片段设为 afterPrev 接续。')],
    [
      act.branch(
        when('ext25_dur', 'lt', '400'),
        [act.setVar('ext25_pace', '偏快：短促强调可以，入场文字建议至少 400ms。')],
        [act.setVar('ext25_pace', '合适：处在 480–640ms 的黄金区间，利落又不拖沓。')],
      ),
    ],
  );

  addPress(previewBtn);
  interact(previewBtn, 'click', [act.audio('onb-sfx-click', false), act.play(sample.id, sampleClip.id)]);
  addPress(stopBtn);
  interact(stopBtn, 'click', [act.audio('onb-sfx-click', false), act.stop(sample.id, sampleClip.id, true)]);
  addPress(judgeBtn);
  interact(judgeBtn, 'click', [act.audio('onb-sfx-click', false), setPace, act.show('onb-e25-tip', 'pop')]);
  doubleAudio(judgeBtn, 'onb-sfx-chime');
  addPress(resetBtn);
  interact(resetBtn, 'click', [act.audio('onb-sfx-click', false), act.resetPage()]);
  doubleAudio(resetBtn, 'onb-sfx-chime');

  const resetLab = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('onb-sfx-click', false)] : []),
    act.setVar('ext25_dur', '560'),
    act.setVar('ext25_pace', '待评估'),
    act.hide('onb-e25-tip', 'none'),
  ];
  interact(p, 'pageEnter', resetLab(false));
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, durSlider, dynText, refText, previewBtn, stopBtn, judgeBtn, resetBtn, sample, sampleNote, tip, hint, paceQuiz, flipLoop);
  pageFooter(p, 'e25', '25');
  pageNav(p, 'e25', {
    hint: '拖动滑块调到 480–640ms 并点「给出节奏建议」；点「预览样张」看 manual 触发；完成右侧选择题并翻卡片；点「重置滑块」或按 R 重置。',
  });
  pageKeyBasics(p, 'e25', [act.hide('onb-e25-tip', 'fade')]);

  animate(previewBtn, 'riseIn', { startMode: 'delay', delay: 160, duration: 360 });
  animate(stopBtn, 'riseIn', { startMode: 'delay', delay: 200, duration: 360 });
  animate(judgeBtn, 'riseIn', { startMode: 'delay', delay: 240, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 280, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是“动画节奏滑块实验室”。请学生拖动滑块，把入场动画时长从 200 到 1200 毫秒之间调一调，观察动态文本给出的建议：低于 400 毫秒偏快，入场文字容易看不清；480–640 毫秒是黄金区间；640 到 900 毫秒略慢，信息多时可接受但要保证首屏 800 毫秒内完成；超过 900 毫秒就偏慢了。点「给出节奏建议」会按当前时长给出结论；点「预览样张」由「播放动画」动作触发一段 manual 动画，点「停止样张」复位。接着完成右侧选择题：内容密集的课件，入场时长选 480–640ms 最合适——太快看不清，太慢观众会等。最后翻看翻转卡：循环动画（光晕呼吸、图标漂浮）放慢到 1800–3000 毫秒更自然，一页的循环片段不超过 3 个。',
    goal: '能根据内容密度选择合适的入场动画时长（黄金区间 480–640ms），并了解循环动画 1800–3000ms 的节奏范围。',
    points: [
      '入场黄金区间 480–640ms；强调 300–500ms；循环 1800–3000ms；首屏总时长 ≤ 800ms。',
      '低于 400ms 偏快、高于 900ms 偏慢；信息密集时优先缩短时长、用 afterPrev 接续。',
      'manual 触发动画由「播放动画」动作调用，「停止动画」可复位。',
      '循环片段一页最多 3 个，避免抢戏与常亮耗电。',
    ],
    question: '为什么“首屏 800ms 内完成”比“单个片段多长”更值得关注？',
    answer: '观众感知的是一整屏内容“多久出齐”。即使每个片段都只有 500ms，若串行 4 段就会超过 2 秒；用 afterPrev 接续或缩短前序时长，把首屏总时长压在 800ms 内，开场才利落。',
    operation:
      '拖动滑块改变时长，观察动态文本与参考区间；点「给出节奏建议」查看结论；点「预览样张」「停止样张」测试 manual 动画；完成右侧选择题；翻看循环动画翻转卡；点「重置滑块」或按 R 重置。',
    transition: '节奏掌握好了，下一关是权衡题：模板改造还是手工重做？',
    board: '节奏口诀：入场 480–640ms、强调 300–500ms、循环 1800–3000ms、首屏 ≤ 800ms。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 模板改造还是手工重做
function buildExt26Page(): Page {
  const p = page(
    'onb-ext26',
    '模板改造还是手工重做',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e26', {
    num: '26 / 30',
    kicker: '第 7 章 · 转正考核 · 抉择题',
    title: '模板改造还是手工重做？',
    lead: '真实项目里，时间、版式与复用价值常常互相拉扯。先切换左侧标签页权衡三点，再在决策台写下你的选择，最后完成右侧抉择题与翻转卡。',
    shortcut: SHORTCUT_TIP,
  });

  const decisionTabs = tabs({
    id: 'onb-e26-tabs',
    name: '改造与重做权衡标签页',
    x: SAFE_LEFT,
    y: 198,
    width: 880,
    height: 420,
    activeIndex: 0,
    items: [
      {
        id: 'onb-e26-tab1',
        label: '时间成本',
        icon: 'clock',
        title: '时间成本：交付日期有多紧？',
        body: '当天就要交：优先复制最接近的模板，删掉多余页面、替换内容与主色，30 分钟内交付第一版；时间充裕再考虑细节重做。',
      },
      {
        id: 'onb-e26-tab2',
        label: '版式要求',
        icon: 'grid',
        title: '版式要求：模板到底像不像？',
        body: '已有模板与目标版式 80% 相似：改造更划算；如果只有 20% 像、需要全新结构或交互逻辑，空白起稿反而更快，也更少返工。',
      },
      {
        id: 'onb-e26-tab3',
        label: '复用价值',
        icon: 'layers',
        title: '复用价值：这套页面还会做几次？',
        body: '一次性小页面：能用就行；要按月复用、长期维护的系列：值得整理成「我的模板」或组件，下一次直接复用，越用越省。',
      },
    ],
    style: {
      accent: C.pine,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#EFE8D8',
      activeTabColor: C.pine,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 10,
      cardRadius: 18,
      fontSize: 16,
      titleSize: 20,
      tabSize: 16,
    },
  });
  animate(decisionTabs, 'riseIn', { startMode: 'delay', delay: 100, duration: 440 });

  const btnA = actionBtn({
    id: 'onb-e26-btnA',
    name: '方案 A 模板改造按钮',
    label: 'A · 模板改造',
    x: 24,
    y: 64,
    width: 250,
    height: 54,
    icon: 'copy',
    iconPosition: 'left',
    tone: 'pine',
    fontSize: 18,
  });
  const btnB = actionBtn({
    id: 'onb-e26-btnB',
    name: '方案 B 空白手工做按钮',
    label: 'B · 空白手工做',
    x: 294,
    y: 64,
    width: 250,
    height: 54,
    icon: 'edit',
    iconPosition: 'left',
    tone: 'paper',
    fontSize: 18,
  });
  animate(btnA, 'pop', { trigger: 'click', duration: 260 });
  animate(btnB, 'pop', { trigger: 'click', duration: 260 });
  const decision = group(
    [
      box('onb-e26-decision-bg', 0, 0, 880, 250, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: '决策台底块' }),
      tx('onb-e26-decision-title', 24, 16, 832, 36, '决策台：时间紧、版式像，你选哪条路？', { name: '决策台标题', size: 20, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
      btnA,
      btnB,
      tx(
        'onb-e26-decision-out',
        24,
        132,
        832,
        96,
        '{{ext26_choice == "A" ? "选 A 有道理：已有 80% 合适的模板时，复制一份再改比空白起稿快得多，还能复用现成的动画与交互。" : ext26_choice == "B" ? "选 B 也合理：版式与交互完全不像、或只做一次性小页面时，空白起稿反而更省心。" : "点上方 A 或 B 做出你的选择，这里会给出对应建议。"}}',
        { name: '决策台动态建议', size: 17, weight: 500, color: C.body, bg: C.paper, radius: 14, padding: 12, lineHeight: 1.55, valign: 'middle' },
      ),
    ],
    { id: 'onb-e26-decision', name: '改造抉择决策台', x: SAFE_LEFT, y: 640, width: 880, height: 250 },
  );
  animate(decision, 'riseIn', { startMode: 'delay', delay: 140, duration: 420 });

  interact(btnA, 'click', [act.audio('onb-sfx-click', false), act.setVar('ext26_choice', 'A')]);
  interact(btnB, 'click', [act.audio('onb-sfx-click', false), act.setVar('ext26_choice', 'B')]);
  addPress(btnA);
  addPress(btnB);

  const pickQuiz = quiz({
    id: 'onb-e26-quiz',
    name: '模板改造抉择选择题',
    x: 1012,
    y: 198,
    width: 808,
    height: 480,
    prefix: '转正考核 · 抉择题',
    question: '团队下午要交一份新版汇报，现有商业汇报模板已有 80% 合适的版式，最合适的做法是？',
    options: [
      { id: 'onb-e26-opt1', text: '从空白项目开始，全部手工重做一遍', correct: false },
      { id: 'onb-e26-opt2', text: '复制模板后快速改造，替换内容并调整品牌元素', correct: true },
      { id: 'onb-e26-opt3', text: '只改封面标题就发布，内容完全不看', correct: false },
      { id: 'onb-e26-opt4', text: '等新模板做出来再开始', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext26_quiz',
    explanation:
      '模板已有 80% 合适时，复制后快速改造效率最高：删掉多余页面、批量替换内容、把主色换成品牌色，并检查动画与交互是否仍然成立。',
    correctText: '选择正确！会改模板的人不会重复造轮子。',
    wrongText: '再想想：模板已经合适了 80%，哪种做法最省时间？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 17,
      questionSize: 22,
      radius: 14,
    },
  });
  animate(pickQuiz, 'riseIn', { startMode: 'delay', delay: 120, duration: 420 });

  const flipRedo = flip({
    id: 'onb-e26-flip',
    name: '翻转卡 · 什么时候该重做',
    x: 1012,
    y: 694,
    width: 808,
    height: 190,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '什么时候该重做而不是改造？',
      body: '模板只有 20% 合适，或者需要全新的交互逻辑时，改造还划算吗？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '三个判断',
      body: '① 合适的部分不到一半；② 模板里的动画与交互大量不适用；③ 页面要长期维护——满足任意两条就更适合空白重做。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipRedo, 'riseIn', { startMode: 'delay', delay: 220, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('ext26_choice', '')]);
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, decisionTabs, decision, pickQuiz, flipRedo);
  pageFooter(p, 'e26', '26');
  pageNav(p, 'e26', {
    hint: '切换左侧三个标签页权衡时间成本、版式要求与复用价值；在决策台点 A 或 B 看建议；完成右侧抉择题并翻看底部的翻转卡。',
  });
  pageKeyBasics(p, 'e26');

  animate(btnA, 'fadeIn', { startMode: 'delay', delay: 260, duration: 320 });
  animate(btnB, 'fadeIn', { startMode: 'delay', delay: 300, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是转正考核的抉择题：模板改造还是手工重做？先看左侧三个标签页。时间成本：当天就要交，优先复制最接近的模板快速改造；版式要求：已有模板与目标 80% 相似，改造更划算，只有 20% 像或要全新交互逻辑，就空白起稿；复用价值：要长期复用的系列，值得整理成“我的模板”。然后到决策台做选择：点 A「模板改造」或 B「空白手工做」，下方会给出对应建议。右侧选择题的场景是：下午要交新版汇报，现有商业汇报模板已有 80% 合适的版式——最合适的做法是 B「复制模板后快速改造，替换内容并调整品牌元素」。最后翻看翻转卡：满足“合适部分不到一半、交互大量不适用、需要长期维护”任意两条，就更适合空白重做。',
    goal: '能根据时间成本、版式相似度与复用价值，在“模板改造”和“手工重做”之间做出合理取舍并说明理由。',
    points: [
      '模板已有 80% 合适且时间紧：复制模板后快速改造（删减、换内容、换主色、检查交互）。',
      '合适部分不到一半、交互不适用、需长期维护：满足两条就适合空白重做。',
      '长期复用的页面可整理成「我的模板」或组件，下次直接复用。',
      '在决策台点 A / B 可看到对应建议；选择题选 B。',
    ],
    question: '复制模板改造时，替换主色为什么要先确认“品牌色”再动手？',
    answer: '先定品牌主色，再统一替换标题、强调色与按钮颜色，能避免东一块西一块反复返工；改完还要检查对比度与悬停状态是否仍然清晰。',
    operation:
      '切换左侧三个标签页查看权衡要点；在决策台点击 A 或 B 看建议；完成右侧选择题；翻转底部卡片查看重做判断；按 R 重置本页。',
    transition: '抉择过关，下一站轻松一下：6 个编辑器冷知识，看看你知道几个。',
    board: '取舍口诀：时间紧看成本、版式像就改造、长期用要复用、不像就重做。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 编辑器冷知识 6 连
function buildExt27Page(): Page {
  const p = page(
    'onb-ext27',
    '编辑器冷知识 6 连',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e27', {
    num: '27 / 30',
    kicker: '第 7 章 · 转正考核 · 冷知识',
    title: '编辑器冷知识 6 连：好用小技巧',
    lead: '6 个不常见却好用的操作技巧：4 张冷知识卡点一点就展开细节，右侧 2 张翻转卡藏着复制与导出的小知识；点左下热点还能把冷知识讲给同桌听。',
    shortcut: SHORTCUT_TIP,
  });

  const cardSpecs = [
    { icon: 'help', num: '01', title: '帮助与总表', body: '按 ? 打开快捷键总表，按 F1 打开帮助面板；记不住快捷键时不用翻文档。', pick: '1' },
    { icon: 'edit', num: '02', title: '双击直接改文字', body: '双击画布上的文字节点（或选中后按 Enter）即可进入编辑状态，改完点击空白处生效。', pick: '2' },
    { icon: 'cursor', num: '03', title: 'Alt 忽略吸附', body: '拖动节点靠近参考线会自动吸附；按住 Alt 可临时忽略吸附，想放任意位置时很好用。', pick: '3' },
    { icon: 'keyboard', num: '04', title: '微调与层级三键', body: '方向键微调 1px，Shift + 方向键 10px；] / [ 调层级，加 Shift 直接置顶 / 置底。', pick: '4' },
  ];
  const cards: GroupNode[] = [];
  cardSpecs.forEach((spec, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const card = group(
      [
        box(`onb-e27-card${i + 1}-bg`, 0, 0, 536, 232, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 20, shadow: true, name: `冷知识卡 ${i + 1} 底块` }),
        icon({ id: `onb-e27-card${i + 1}-icon`, name: `冷知识卡 ${i + 1} 图标`, x: 24, y: 20, width: 52, height: 52, icon: spec.icon, color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 14 }),
        tx(`onb-e27-card${i + 1}-num`, 420, 22, 92, 36, spec.num, { name: `冷知识卡 ${i + 1} 序号`, size: 26, weight: 800, color: '#C9BFA9', align: 'right', valign: 'middle', family: SERIF_FONT, wrap: false }),
        tx(`onb-e27-card${i + 1}-title`, 24, 88, 488, 36, spec.title, { name: `冷知识卡 ${i + 1} 标题`, size: 23, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
        tx(`onb-e27-card${i + 1}-body`, 24, 132, 488, 76, spec.body, { name: `冷知识卡 ${i + 1} 正文`, size: 15, color: C.body, lineHeight: 1.5 }),
        tx(`onb-e27-card${i + 1}-hint`, 24, 204, 488, 22, '点击查看展开说明', { name: `冷知识卡 ${i + 1} 点击提示`, size: 13, color: C.goldDark, valign: 'middle', wrap: false }),
      ],
      { id: `onb-e27-card${i + 1}`, name: `冷知识卡 ${i + 1} · ${spec.title}`, x: SAFE_LEFT + col * 560, y: 204 + row * 252, width: 536, height: 232 },
    );
    addPress(card);
    animate(card, 'pop', { trigger: 'click', duration: 300 });
    interact(card, 'click', [act.audio('onb-sfx-click', false), act.setVar('ext27_pick', spec.pick)]);
    cards.push(card);
  });

  const detail = tx(
    'onb-e27-detail',
    SAFE_LEFT,
    704,
    1100,
    120,
    '{{ext27_pick == "1" ? "展开 · 帮助与总表：按 ? 打开快捷键总表（再按一次或按 Esc 关闭）；按 F1 打开帮助面板，里面有新手五步路线与常见问题入口。" : ext27_pick == "2" ? "展开 · 双击直接改文字：选中文字节点后按 Enter 也能进入编辑；改完点击空白处生效，文字内容支持换行与多行对齐。" : ext27_pick == "3" ? "展开 · Alt 忽略吸附：拖动时按住 Alt 可临时忽略对齐吸附，适合把节点放在参考线附近的任意位置；松开即恢复吸附。" : ext27_pick == "4" ? "展开 · 微调与层级：方向键移动选中节点 1px，Shift + 方向键一次 10px；] 或 } 上移 / 置顶，[ 或 { 下移 / 置底。" : "点击上方任意一张冷知识卡，这里会展开对应的操作细节。"}}',
    { name: '冷知识展开说明', size: 17, weight: 500, color: C.body, bg: C.goldSoft, radius: 16, padding: 12, lineHeight: 1.55, valign: 'middle' },
  );
  const hint = tx(
    'onb-e27-hint',
    SAFE_LEFT,
    836,
    1100,
    30,
    '点上方 4 张冷知识卡查看展开说明 · 右侧翻转卡点击可翻面 · 点热点把冷知识讲给同桌听',
    { name: '冷知识操作提示', size: 15, color: C.muted, valign: 'middle', wrap: false },
  );

  const flip1 = flip({
    id: 'onb-e27-flip1',
    name: '翻转卡 · 复制节点带走什么',
    x: 1252,
    y: 204,
    width: 572,
    height: 232,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '复制节点会带走什么？',
      body: 'Ctrl + C / V 或 Ctrl + D 复制一个节点后，它的动画与交互会一起复制吗？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '会一起复制',
      body: '节点自带的动画片段与交互会随节点复制；变量、跳转目标等引用需要你检查一遍，避免指向不对。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const flip2 = flip({
    id: 'onb-e27-flip2',
    name: '翻转卡 · 导出的 HTML 里有什么',
    x: 1252,
    y: 456,
    width: 572,
    height: 232,
    radius: 20,
    titleSize: 20,
    bodySize: 14,
    hint: '点击翻转',
    front: {
      title: '导出的 HTML 里有什么？',
      body: '一个 HTML 文件为什么能离线播放全部动画与交互？',
      background: C.card,
      color: C.ink,
      accent: C.goldDark,
    },
    back: {
      title: '三部分内联',
      body: '播放运行时（代码与样式）+ 项目 JSON（页面、节点、动画、交互）+ Base64 素材；全部内联，所以单个文件离线可播。',
      background: C.pineDeep,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  const hsAsk = hotspot({
    id: 'onb-e27-hs',
    name: '热点 · 冷知识提问',
    x: 1252,
    y: 712,
    width: 46,
    height: 46,
    label: '冷知识提问',
    tip: '把今天学到的冷知识讲给同桌听：你最先想到哪一条？为什么它有用？讲得出来，才是真的记住了。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  interact(hsAsk, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsAsk, 'onb-sfx-click');

  interact(p, 'pageEnter', [act.setVar('ext27_pick', '')]);
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, ...cards, detail, hint, flip1, flip2, hsAsk);
  pageFooter(p, 'e27', '27');
  pageNav(p, 'e27', {
    hint: '点击左侧 4 张冷知识卡展开下方细节；点击右侧两张翻转卡翻面；点热点并试着把一条冷知识讲给同桌听；按 R 重置。',
  });
  pageKeyBasics(p, 'e27');

  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 120 + i * 60, duration: 460 }));
  animate(detail, 'fadeIn', { startMode: 'delay', delay: 340, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 360, duration: 320 });
  animate(flip1, 'slideInRight', { startMode: 'delay', delay: 120, duration: 560 });
  animate(flip2, 'slideInRight', { startMode: 'delay', delay: 180, duration: 560 });
  animate(hsAsk, 'pop', { startMode: 'delay', delay: 260, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是 6 个编辑器冷知识。左侧 4 张卡片点一点就会在下方展开细节：① 帮助与总表——按 ? 打开快捷键总表，按 F1 打开帮助面板；② 双击直接改文字——双击文字节点或选中后按 Enter 就能编辑，改完点击空白处生效；③ Alt 忽略吸附——拖动时按住 Alt 可以临时忽略对齐吸附，把节点放在参考线附近的任意位置；④ 微调与层级——方向键微调 1px，Shift + 方向键 10px，] 或 } 上移 / 置顶，[ 或 { 下移 / 置底。右侧两张翻转卡是第 5、6 条冷知识：复制节点时自带的动画片段与交互会一起复制，但变量与跳转引用要检查；导出的 HTML 内联了播放运行时、项目 JSON 和 Base64 素材三部分，所以单文件离线可播。最后点一下左下热点，把印象最深的一条冷知识讲给同桌听。',
    goal: '记住 6 个高频小技巧（帮助快捷键、双击编辑、Alt 忽略吸附、微调与层级键、复制带走动画交互、导出三部分内联）并能讲给别人听。',
    points: [
      '按 ? 打开快捷键总表、F1 打开帮助；双击文字节点或按 Enter 直接编辑。',
      '拖动时按住 Alt 临时忽略吸附；方向键 1px、Shift + 方向键 10px；] / [ 调层级，加 Shift 置顶 / 置底。',
      '复制节点会带走动画片段与交互；变量与跳转引用要再检查一遍。',
      '导出 HTML = 播放运行时 + 项目 JSON + Base64 素材，三部分内联。',
    ],
    question: '为什么说“能讲给同桌听”才算记住了一条冷知识？',
    answer: '讲述需要把操作步骤、触发条件和效果重新组织成自己的话；能讲清楚“什么时候用、怎么按、会怎样”，下次遇到真实场景才会想得起来。',
    operation:
      '依次点击左侧 4 张冷知识卡，阅读下方展开说明；点击右侧两张翻转卡翻面；点击热点并口头分享一条冷知识；按 R 重置、按 F 全屏、按 H 查看提示。',
    transition: '冷知识补充完毕，下一页把编辑器思维迁移到各行各业：先选一个场景试试。',
    board: '冷知识速记：? 总表、F1 帮助、双击改字、Alt 忽略吸附、方向键 + Shift 微调、]/[ 调层级。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 跨学科迁移：编辑器思维
function buildExt28Page(): Page {
  const p = page(
    'onb-ext28',
    '跨学科迁移：编辑器思维',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e28', {
    num: '28 / 30',
    kicker: '第 7 章 · 转正考核 · 跨学科迁移',
    title: '跨学科迁移：把编辑器思维带走',
    lead: '同一个编辑器，可以做成商业汇报、课堂教学或科普演示。先点一张场景卡看改造思路，再点步骤条走走四步法：找场景、定结构、配节奏、加反馈。',
    shortcut: SHORTCUT_TIP,
  });

  const sceneSpecs = [
    { key: 'A', icon: 'briefcase', tag: '场景 1 · 商业汇报', title: '季度经营复盘', body: '一页一个结论：数据图表 + 结论卡片 + 行动项。需要翻页节奏稳、图表逐条入场、现场 5 分钟讲完。' },
    { key: 'B', icon: 'graduationCap', tag: '场景 2 · 课堂教学', title: '知识点或实验讲解', body: '需要分步引导、小测与即时反馈、例题可回看；让学生跟着做、答错有提示、能反复练。' },
    { key: 'C', icon: 'flask', tag: '场景 3 · 科普演示', title: '流程与现象演示', body: '把抽象过程拆成阶段、可拖动探究、有对比参照；例如光合作用、水循环、透镜成像。' },
  ];
  const sceneCards: GroupNode[] = [];
  sceneSpecs.forEach((spec, i) => {
    const card = group(
      [
        box(`onb-e28-card${i + 1}-bg`, 0, 0, 540, 240, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 22, shadow: true, name: `场景卡 ${i + 1} 底块` }),
        icon({ id: `onb-e28-card${i + 1}-icon`, name: `场景卡 ${i + 1} 图标`, x: 24, y: 20, width: 52, height: 52, icon: spec.icon, color: C.pine, strokeWidth: 2.1, background: { type: 'solid', color: C.tealSoft }, radius: 14 }),
        tx(`onb-e28-card${i + 1}-tag`, 88, 26, 300, 26, spec.tag, { name: `场景卡 ${i + 1} 标签`, size: 15, weight: 700, color: C.goldDark, valign: 'middle', wrap: false }),
        tx(`onb-e28-card${i + 1}-title`, 24, 86, 492, 36, spec.title, { name: `场景卡 ${i + 1} 标题`, size: 23, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
        tx(`onb-e28-card${i + 1}-body`, 24, 130, 492, 68, spec.body, { name: `场景卡 ${i + 1} 正文`, size: 15, color: C.body, lineHeight: 1.5 }),
        tx(`onb-e28-card${i + 1}-hint`, 24, 206, 492, 24, '点击选用此场景', { name: `场景卡 ${i + 1} 点击提示`, size: 13, color: C.goldDark, valign: 'middle', wrap: false }),
      ],
      { id: `onb-e28-card${i + 1}`, name: `迁移场景卡 ${i + 1} · ${spec.title}`, x: SAFE_LEFT + i * 564, y: 196, width: 540, height: 240 },
    );
    addPress(card);
    animate(card, 'pop', { trigger: 'click', duration: 300 });
    interact(card, 'click', [act.audio('onb-sfx-click', false), act.setVar('ext28_scene', spec.key)]);
    sceneCards.push(card);
  });
  doubleAudio(sceneCards[0], 'onb-sfx-chime');

  const sceneDetail = tx(
    'onb-e28-detail',
    SAFE_LEFT,
    452,
    1728,
    80,
    '{{ext28_scene == "A" ? "商业汇报改造思路：复制商业汇报模板 → 保留“结论 + 数据 + 行动”骨架 → 换成品牌主色 → 用图表让数据分层入场 → 一页只讲一个结论。" : ext28_scene == "B" ? "课堂教学改造思路：复制教学模板 → 拆成“情境 → 探究 → 练习 → 小结” → 每页配一个小测或填空 → 答错给三级提示 → 用计时或排序增加参与感。" : ext28_scene == "C" ? "科普演示改造思路：复制流程 / 实验模板 → 把过程拆成可点击的步骤 → 加一个滑块或热点让学生自己动手 → 用对比卡片呈现“变与不变”。" : "点上方任一场景卡，这里会给出对应的模板改造思路。"}}',
    { name: '场景改造思路动态文本', size: 18, weight: 600, color: C.ink, bg: C.goldSoft, radius: 16, padding: 12, lineHeight: 1.6, valign: 'middle' },
  );

  const thinkStep = stepper({
    id: 'onb-e28-step',
    name: '跨学科迁移四步法步骤条',
    x: SAFE_LEFT,
    y: 552,
    width: 1728,
    height: 110,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ext28_step',
    steps: [
      { id: 'onb-e28-st1', title: '找场景', desc: '先确定场合与受众', icon: 'search' },
      { id: 'onb-e28-st2', title: '定结构', desc: '结论先行或分步引导', icon: 'layers' },
      { id: 'onb-e28-st3', title: '配节奏', desc: '入场 480–640ms，首屏 ≤800ms', icon: 'clock' },
      { id: 'onb-e28-st4', title: '加反馈', desc: '按压、判题、彩带与音效', icon: 'sparkles' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 13,
      radius: 14,
    },
  });
  animate(thinkStep, 'riseIn', { startMode: 'delay', delay: 180, duration: 420 });

  const stepCaption = tx(
    'onb-e28-stepcap',
    SAFE_LEFT,
    672,
    1728,
    44,
    '{{ext28_step == "0" ? "第 1 步 · 找场景：先问“谁看、看完要做什么”，再决定汇报、教学还是科普的表达方式。" : ext28_step == "1" ? "第 2 步 · 定结构：汇报用“结论先行 + 数据 + 行动”，教学用“情境 → 探究 → 练习 → 小结”。" : ext28_step == "2" ? "第 3 步 · 配节奏：首屏 ≤800ms、入场 480–640ms；每页留 1 个互动，让观众动手或思考。" : "第 4 步 · 加反馈：按钮有按压与音效，判题有提示与解析，关键通关给彩带或横幅。"}}',
    { name: '四步法动态说明', size: 17, weight: 600, color: C.body, valign: 'middle', wrap: false },
  );
  animate(stepCaption, 'fadeIn', { startMode: 'delay', delay: 240, duration: 320 });

  const flipWhy = flip({
    id: 'onb-e28-flip',
    name: '翻转卡 · 为什么加反馈',
    x: SAFE_LEFT,
    y: 730,
    width: 820,
    height: 160,
    radius: 20,
    titleSize: 20,
    bodySize: 15,
    hint: '点击翻转',
    front: {
      title: '为什么“加反馈”这么重要？',
      body: '同样的内容，有反馈和没反馈，学习或汇报效果差在哪？',
      background: C.card,
      color: C.ink,
      accent: C.pine,
    },
    back: {
      title: '参与感',
      body: '每一次点击都有可见回应（对勾、横幅、音效），观众才知道“我做对了 / 下一步去哪”。',
      background: C.pine,
      color: C.onDark,
      accent: C.goldBright,
    },
  });
  animate(flipWhy, 'riseIn', { startMode: 'delay', delay: 300, duration: 420 });

  const transferPanel = extPanel({
    id: 'onb-e28-panel',
    x: 940,
    y: 730,
    w: 824,
    h: 160,
    icon: 'lightbulb',
    title: '一句话迁移',
    body: '工具会变，方法不变：找场景 → 定结构 → 配节奏 → 加反馈。换一门学科，也能用这四步快速做出互动的课件。',
    titleSize: 19,
    bodySize: 15,
    titleY: 16,
    bodyY: 56,
    bodyH: 90,
  });
  animate(transferPanel, 'riseIn', { startMode: 'delay', delay: 340, duration: 420 });

  const hsAsk = hotspot({
    id: 'onb-e28-hs',
    name: '热点 · 迁移提问',
    x: 1716,
    y: 742,
    width: 44,
    height: 44,
    label: '迁移提问',
    tip: '选一个你熟悉的教学或汇报场景，用四步法各写一句：场景、结构、节奏、反馈，然后到模板库里挑一个最接近的模板开始改造。',
    color: C.coral,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(hsAsk, 'click', [act.addVar('onb_tips', '1')]);
  doubleAudio(hsAsk, 'onb-sfx-click');
  animate(hsAsk, 'pop', { startMode: 'delay', delay: 420, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('ext28_scene', ''), act.setVar('ext28_step', '0')]);
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, ...sceneCards, sceneDetail, thinkStep, stepCaption, flipWhy, transferPanel, hsAsk);
  pageFooter(p, 'e28', '28');
  pageNav(p, 'e28', {
    hint: '点击上方 3 张场景卡查看对应改造思路；点击步骤条切换四步法说明；翻转底部卡片看“加反馈”的意义；点热点试着写一句迁移方案。',
  });
  pageKeyBasics(p, 'e28');

  sceneCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 100 + i * 60, duration: 460 }));
  animate(sceneDetail, 'fadeIn', { startMode: 'delay', delay: 260, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲跨学科迁移：同一个编辑器，不只做产品入门，还能做商业汇报、课堂教学和科普演示。请学生先点上方三张场景卡：场景 1 商业汇报——季度经营复盘，一页一个结论：数据图表加结论卡片加行动项，翻页节奏稳、现场 5 分钟讲完；场景 2 课堂教学——知识点或实验讲解，分步引导、小测与即时反馈、例题可回看；场景 3 科普演示——流程与现象演示，把抽象过程拆成阶段、可拖动探究、有对比参照。点完卡片，下方会给出对应的模板改造思路。然后点步骤条走一遍四步法：找场景、定结构、配节奏、加反馈。底部翻转卡解释“为什么加反馈这么重要”：每一次点击都有可见回应，观众才知道自己做对了、下一步去哪。最后点热点：选一个你熟悉的场景，用四步法各写一句，再到模板库挑一个最接近的模板开始改造。',
    goal: '能把“找场景 → 定结构 → 配节奏 → 加反馈”四步法迁移到商业汇报、课堂教学、科普演示等不同领域，并选出合适的模板改造思路。',
    points: [
      '三大迁移场景：商业汇报（结论先行）、课堂教学（分步引导与反馈）、科普演示（流程拆解与探究）。',
      '四步法：找场景 → 定结构 → 配节奏 → 加反馈（可点击步骤条逐条查看）。',
      '加反馈：每一次点击都有可见回应（对勾、横幅、音效），观众才有参与感。',
      '迁移提问：场景、结构、节奏、反馈各写一句，再去模板库选最接近的模板。',
    ],
    question: '把一份“商业汇报”改造成“课堂教学”，四步法里哪一步需要改动最大？',
    answer: '通常是“定结构”和“加反馈”：商业汇报是结论先行、数据支撑；课堂教学要拆成分步引导，并在每页加入小测、填空或排序，答错给三级提示，把“看”变成“做”。',
    operation:
      '点击三张场景卡查看改造思路；点击步骤条切换四步法说明；翻转底部卡片；点击热点思考迁移方案；按 R 重置本页、按 F 全屏、按 H 查看提示。',
    transition: '迁移练完，最后一关：复盘 7 章学习地图，完成结营自测，然后去第 30 页领取通关小结。',
    board: '迁移四步：找场景（谁看、要做什么）→ 定结构（结论先行或分步引导）→ 配节奏（480–640ms、首屏 ≤800ms）→ 加反馈（按压、判题、彩带）。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 学习地图复盘
function buildExt29Page(): Page {
  const p = page(
    'onb-ext29',
    '学习地图复盘',
    { type: 'gradient', color: '#FBF7EC', color2: '#EEE4CF', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  pageHeader(p, 'e29', {
    num: '29 / 30',
    kicker: '第 7 章 · 转正考核 · 学习复盘',
    title: '学习地图复盘：7 章一路走来',
    lead: '点击上方路线步骤条回看 7 章内容，左侧会同步显示每一章的知识要点；完成右侧结营自测后，点「前往通关小结」到第 30 页领取你的学习小结。',
    shortcut: SHORTCUT_TIP,
  });

  const mapStep = stepper({
    id: 'onb-e29-step',
    name: '七章学习地图步骤条',
    x: SAFE_LEFT,
    y: 198,
    width: 1728,
    height: 110,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ext29_chapter',
    steps: [
      { id: 'onb-e29-st1', title: '工位总览', desc: '第 1–2 页', icon: 'monitor' },
      { id: 'onb-e29-st2', title: '起稿排版', desc: '第 3–4 页', icon: 'edit' },
      { id: 'onb-e29-st3', title: '动画交互', desc: '第 5–6 页', icon: 'sparkles' },
      { id: 'onb-e29-st4', title: '预览发布', desc: '第 7–9 页', icon: 'download' },
      { id: 'onb-e29-st5', title: '效率加餐', desc: '第 10–15 页', icon: 'clock' },
      { id: 'onb-e29-st6', title: '互动工坊', desc: '第 16–22 页', icon: 'trophy' },
      { id: 'onb-e29-st7', title: '转正考核', desc: '第 23–30 页', icon: 'target' },
    ],
    style: {
      accent: C.pine,
      doneColor: C.green,
      lineColor: '#D8CDB8',
      titleColor: C.ink,
      descColor: C.muted,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 13,
      radius: 14,
    },
  });
  animate(mapStep, 'riseIn', { startMode: 'delay', delay: 100, duration: 460 });

  const summaryText = tx(
    'onb-e29-summary',
    SAFE_LEFT,
    328,
    1000,
    270,
    '{{ext29_chapter == "1" ? "第 2 章 · 任务 1-2（第 03–04 页）：从模板或空白起稿，再练拖拽排版、对齐吸附与图层顺序；口诀：先起稿、再排版。" : ext29_chapter == "2" ? "第 3 章 · 任务 3-4（第 05–06 页）：用时间线做入场与强调动画，再用事件、条件、动作编排交互；记住 afterPrev 与 480–640ms 黄金区间。" : ext29_chapter == "3" ? "第 4 章 · 任务 5 发布（第 07–09 页）：预览逐页走查、保存到本机、导出单个自包含 HTML；另有 16 套版式、我的组件与常见排错清单。" : ext29_chapter == "4" ? "第 5 章 · 效率加餐（第 10–15 页）：快捷键翻牌、界面找入口、打地鼠算术、时间线顺序连点与导出检查清单，把编辑速度翻倍。" : ext29_chapter == "5" ? "第 6 章 · 互动工坊（第 16–22 页）：图层排序、功能投票、60 秒编辑竞速、快捷键连线、变量分支预测、素材体积实验室，6 个玩法检验手感。" : ext29_chapter == "6" ? "第 7 章 · 转正考核（第 23–30 页）：素材与导出填空、动画节奏滑块、模板改造抉择、编辑器冷知识、跨学科迁移与学习地图复盘，通关即领小结。" : "第 1 章 · 入职·工位（第 01–02 页）：封面之后是界面总览——认识顶栏、左侧页面与图层、中间画布、右侧属性面板和底部时间线，60 秒找到你的工位。"}}',
    {
      name: '章节地图动态摘要',
      size: 18,
      weight: 500,
      color: C.body,
      bg: C.card,
      radius: 20,
      padding: 20,
      lineHeight: 1.6,
      valign: 'middle',
    },
  );
  animate(summaryText, 'riseIn', { startMode: 'delay', delay: 140, duration: 420 });

  const statSpecs = [
    { icon: 'file', big: '共 30 页 · 约 58 分钟', label: '五步路线 + 3 个进阶章节', color: C.pine, tint: C.tealSoft },
    { icon: 'layers', big: '7 章 · 3 章进阶', label: '从工位总览到转正考核', color: C.goldDark, tint: C.goldSoft },
    { icon: 'image', big: '5 图示 · 3 段音效', label: '原创 SVG 与内嵌 WAV 提示音', color: C.coral, tint: C.coralSoft },
  ];
  const statCards: GroupNode[] = [];
  statSpecs.forEach((spec, i) => {
    const card = group(
      [
        box(`onb-e29-stat${i + 1}-bg`, 0, 0, 316, 120, C.card, { stroke: C.rule, strokeWidth: 1.5, radius: 18, shadow: true, name: `数据卡 ${i + 1} 底块` }),
        icon({ id: `onb-e29-stat${i + 1}-icon`, name: `数据卡 ${i + 1} 图标`, x: 16, y: 14, width: 38, height: 38, icon: spec.icon, color: spec.color, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 11 }),
        tx(`onb-e29-stat${i + 1}-big`, 60, 12, 242, 40, spec.big, { name: `数据卡 ${i + 1} 主数字`, size: 18, weight: 800, color: C.ink, valign: 'middle', wrap: false }),
        tx(`onb-e29-stat${i + 1}-label`, 16, 62, 284, 40, spec.label, { name: `数据卡 ${i + 1} 说明`, size: 13, color: C.muted, lineHeight: 1.4 }),
      ],
      { id: `onb-e29-stat${i + 1}`, name: `学习数据卡 ${i + 1}`, x: SAFE_LEFT + i * 342, y: 618, width: 316, height: 120 },
    );
    statCards.push(card);
  });

  const finalQuiz = quiz({
    id: 'onb-e29-quiz',
    name: '结营自测选择题',
    x: 1120,
    y: 328,
    width: 704,
    height: 470,
    prefix: '结营自测',
    question: '第 3 章里，一页的“首个入场片段”应该怎么开始？',
    options: [
      { id: 'onb-e29-opt1', text: '固定延迟 delay 0 起步，后面的片段用 afterPrev 接续', correct: true },
      { id: 'onb-e29-opt2', text: '全部设为 afterPrev，让系统自动排顺序', correct: false },
      { id: 'onb-e29-opt3', text: '设为 manual，等观众点击再播放', correct: false },
      { id: 'onb-e29-opt4', text: '越长越好，至少 1200ms', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext29_quiz',
    explanation:
      '首个入场片段用「固定延迟 0」起步，后续片段设为 afterPrev 自动接续（默认间隔 80ms）；整屏首屏在 800ms 内完成，节奏才利落。',
    correctText: '回答正确！首段 delay 0 是整页节奏的锚点。',
    wrongText: '想想第 3 章：首屏要 800ms 内完成，第一段靠什么定位？',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: C.paper,
      optionHoverBg: '#EFE7D6',
      accent: C.pine,
      correctColor: C.green,
      wrongColor: C.coral,
      fontSize: 16,
      questionSize: 21,
      radius: 14,
    },
  });
  animate(finalQuiz, 'riseIn', { startMode: 'delay', delay: 160, duration: 420 });

  const cta = actionBtn({
    id: 'onb-e29-cta',
    name: '前往通关小结按钮',
    label: '前往通关小结',
    x: 1120,
    y: 818,
    width: 360,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'gold',
    fontSize: 20,
  });
  addPress(cta);
  interact(cta, 'click', [act.audio('onb-sfx-click', false), act.goto('onb-summary')]);
  const ctaHint = tx('onb-e29-ctahint', 1496, 826, 328, 40, '点击领取你的通关小结 · 也可以按「下一页」', {
    name: '通关小结入口提示',
    size: 15,
    color: C.muted,
    valign: 'middle',
    wrap: false,
  });
  animate(cta, 'pop', { startMode: 'delay', delay: 320, duration: 420 });
  animate(ctaHint, 'fadeIn', { startMode: 'delay', delay: 340, duration: 320 });

  interact(p, 'pageEnter', [act.setVar('ext29_chapter', '0')]);
  interact(p, 'keyDown', [act.audio('onb-sfx-click', false), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, mapStep, summaryText, ...statCards, finalQuiz, cta, ctaHint);
  pageFooter(p, 'e29', '29');
  pageNav(p, 'e29', {
    hint: '点击上方 7 个步骤回看各章要点；完成右侧结营自测后，点「前往通关小结」或「下一页」进入第 30 页；按 R 可重置本页。',
  });
  pageKeyBasics(p, 'e29');

  statCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 50, duration: 420 }));

  richNotes(p, {
    minutes: 2,
    script:
      '这是最后一道复盘页：7 章学习地图。请点击上方步骤条，一格格回看：第 1 章入职·工位，认识顶栏、左侧页面与图层、中间画布、右侧属性面板和底部时间线；第 2 章任务 1-2，起稿与拖拽排版；第 3 章任务 3-4，动画与交互动效；第 4 章任务 5 发布，预览、保存与导出，还有 16 套版式与排错清单；第 5 章效率加餐，快捷键、热点寻宝、打地鼠算术、顺序连点与导出检查清单；第 6 章互动工坊，图层排序、功能投票、60 秒编辑竞速、快捷键连线、变量分支预测、素材体积实验室；第 7 章转正考核，就是今天做的这一轮。左侧会同步显示每一章的要点；下方三张数据卡总结了全课体量。请完成右侧结营自测：一页的首个入场片段应该用固定延迟 0 起步，后续片段用 afterPrev 接续。答对后点「前往通关小结」到第 30 页领取你的学习小结。',
    goal: '通过 7 章学习地图回顾全课知识脉络，完成结营自测，明确下一步如何继续练习与复用模板。',
    points: [
      '7 章脉络：工位总览 → 起稿排版 → 动画交互 → 预览发布 → 效率加餐 → 互动工坊 → 转正考核。',
      '全课体量：共 30 页约 58 分钟，含 3 个进阶章节、5 张原创图示与 3 段内嵌提示音。',
      '结营自测：首个入场片段 delay 0 起步，后续 afterPrev 接续（默认间隔 80ms）。',
      '点击步骤条或切换下方要点，再点「前往通关小结」进入第 30 页。',
    ],
    question: '回顾 7 章之后，如果让你给新同事只推荐一页先看，你推荐哪一页？为什么？',
    answer: '开放题：推荐第 2 章界面总览可先建立地图；或推荐第 7 页预览导出先跑通全流程；也可推荐第 16 页互动工坊先感受玩法。能说出“对新手最有帮助的点”即可。',
    operation:
      '点击步骤条任意一步查看对应章节摘要；完成右侧结营自测；点「前往通关小结」或「下一页」进入第 30 页；按 R 重置本页、按 F 全屏、按 H 查看提示。',
    transition: '7 章复盘完成！下一页是通关小结：把五步路线和三章进阶装进你的工具箱。',
    board: '全课路线：工位总览 → 起稿排版 → 动画交互 → 预览发布 → 效率加餐 → 互动工坊 → 转正考核。',
  });
  return p;
}

// ---------------------------------------------------------------- 模板工厂
/** 创建「编辑器新手引导：5 步做出第一个演示」内置模板项目 */
export function createEditorOnboardingTemplate(): Project {
  const project = makeProject({
    name: '编辑器新手引导：5 步做出第一个演示',
    description:
      '面向首次使用帧演工坊 Pixi 低代码演示编辑器的用户：以精装手册风格用 30 页完成五步入门与三章进阶——从模板库或空白项目起稿、拖拽排版与图层、时间线动画、事件条件动作交互、预览与导出单文件离线 HTML，并补充 16 套页面布局、我的组件与常见排错清单，新增效率加餐、互动工坊与转正考核三章共 20 页互动内容；含 21 类节点、5 张原创 SVG 图示与 3 段内嵌 WAV 提示音。',
    templateId: 'editor-onboarding',
    pages: [
      buildCoverPage(),
      buildOverviewPage(),
      buildStep1Page(),
      buildStep2Page(),
      buildStep3Page(),
      buildStep4Page(),
      buildStep5Page(),
      buildLayoutsPage(),
      buildFaqPage(),
      buildExt10ChapterPage(),
      buildExt11Page(),
      buildExt12Page(),
      buildExt13Page(),
      buildExt14Page(),
      buildExt15Page(),
      buildExt16ChapterPage(),
      buildExt17Page(),
      buildExt18Page(),
      buildExt19Page(),
      buildExt20Page(),
      buildExt21Page(),
      buildExt22Page(),
      buildExt23ChapterPage(),
      buildExt24Page(),
      buildExt25Page(),
      buildExt26Page(),
      buildExt27Page(),
      buildExt28Page(),
      buildExt29Page(),
      buildSummaryPage(),
    ],
    variables: vars(
      ['onb_started', 'no'],
      ['onb_tips', '0'],
      ['onb_visits', '0'],
      ['onb_sound', 'false'],
      ['onb_step', '0'],
      ['onb_match_start', ''],
      ['onb_pick', ''],
      ['onb_blank', ''],
      ['onb_duration', '560'],
      ['onb_anim_step', '0'],
      ['onb_pace', '待评估'],
      ['onb_match_fx', ''],
      ['onb_order', ''],
      ['onb_export_step', '0'],
      ['onb_layout', ''],
      ['onb_match_faq', ''],
      ['onb_faq', ''],
      ['onb_check_order', ''],
      ['onb_review', ''],
      ['onb_poll', ''],
      ['ext12_found', '0'],
      ['ext12_h1', '0'],
      ['ext12_h2', '0'],
      ['ext12_h3', '0'],
      ['ext12_h4', '0'],
      ['ext12_h5', '0'],
      ['ext13_hits', '0'],
      ['ext14_done', '0'],
      ['ext14_tip', ''],
      ['ext15_done', '0'],
      ['ext15_tip', ''],
      ['ext15_c1', '0'],
      ['ext15_c2', '0'],
      ['ext15_c3', '0'],
      ['ext15_c4', '0'],
      ['ext15_c5', '0'],
      ['ext17_order', ''],
      ['ext18_a', '0'],
      ['ext18_b', '0'],
      ['ext18_c', '0'],
      ['ext18_d', '0'],
      ['ext18_choice', ''],
      ['ext19_done', '0'],
      ['ext19_i1', '0'],
      ['ext19_i2', '0'],
      ['ext19_i3', '0'],
      ['ext19_i4', '0'],
      ['ext20_match', ''],
      ['ext21_vote', 'no'],
      ['ext21_pick', ''],
      ['ext21_result', '尚未执行'],
      ['ext22_assets', '4'],
      ['ext24_blank', ''],
      ['ext24_step', '0'],
      ['ext25_dur', '560'],
      ['ext25_pace', '待评估'],
      ['ext25_quiz', ''],
      ['ext26_choice', ''],
      ['ext26_quiz', ''],
      ['ext27_pick', ''],
      ['ext28_scene', ''],
      ['ext28_step', '0'],
      ['ext29_chapter', '0'],
      ['ext29_quiz', ''],
    ),
    assets: buildOnboardingAssets(),
  });

  // 游戏化后处理：编辑实习生入职训练营玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-onb-intern', '实习编辑', '连续 2 题首次作答正确', 'edit', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-onb-layout', '排版达人', '3 题以上首答正确率 80%', 'layers', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-onb-anim', '动画新手', '2 题无提示全对', 'play', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-onb-interact', '交互拼装', '累计表现分达到 500', 'cursor', { kind: 'scoreAtLeast', points: 500 }),
      badge('badge-onb-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-onb-debug', '排错医生', '经验等级达到 Lv.3', 'help', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-onb-fulltime', '转正编辑', '完成全部必答题', 'graduationCap', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-onb-1', '界面总览', 'onb-overview'),
      pathNode('lp-onb-2', '起稿排版', 'onb-step1'),
      pathNode('lp-onb-3', '动画交互', 'onb-step3'),
      pathNode('lp-onb-4', '预览发布', 'onb-step5'),
      pathNode('lp-onb-5', '效率加餐', 'onb-ext10'),
      pathNode('lp-onb-6', '互动工坊', 'onb-ext16'),
      pathNode('lp-onb-7', '转正考核', 'onb-ext23'),
    ],
    chapters: {
      'onb-overview': { index: '01', total: '07', title: '入职·工位', subtitle: '60 秒找工位与界面总览' },
      'onb-step1': { index: '02', total: '07', title: '任务 1-2', subtitle: '起稿与拖拽排版' },
      'onb-step3': { index: '03', total: '07', title: '任务 3-4', subtitle: '动画与交互动效' },
      'onb-step5': { index: '04', total: '07', title: '任务 5 发布', subtitle: '预览、保存与导出' },
      'onb-ext10': { index: '05', total: '07', title: '实习·效率加餐', subtitle: '5 个练习把编辑速度翻倍' },
      'onb-ext16': { index: '06', total: '07', title: '试炼·互动工坊', subtitle: '6 个玩法检验编辑器手感' },
      'onb-ext23': { index: '07', total: '07', title: '闯关·转正考核', subtitle: '综合挑战：从素材到发布全流程' },
    },
    transitions: {
      'onb-step2': 'zoom',
      'onb-step4': 'blinds',
      'onb-layouts': 'wipe',
      'onb-faq': 'slideRight',
      'onb-ext11': 'flip',
      'onb-ext12': 'zoom',
      'onb-ext13': 'push',
      'onb-ext14': 'slideUp',
      'onb-ext15': 'wipe',
      'onb-ext17': 'cube',
      'onb-ext18': 'circle',
      'onb-ext19': 'blinds',
      'onb-ext20': 'slideDown',
      'onb-ext21': 'flip',
      'onb-ext22': 'zoom',
      'onb-ext24': 'slideLeft',
      'onb-ext25': 'slideRight',
      'onb-ext26': 'wipe',
      'onb-ext27': 'cube',
      'onb-ext28': 'slideUp',
      'onb-ext29': 'slideLeft',
    },
    goalCard: {
      title: '目标：通过编辑实习生上岗考核',
      points: ['认领 6 个工位', '完成 5 项任务与 3 章试炼', '通过转正考核'],
      minutes: 58,
      rewardPreview: '转正编辑徽章',
    },
    hook: { text: '5 步做出第一个演示，第 1 步做什么？', x: 1000, y: 900, width: 680, height: 64 },
  });
  return project;
}

