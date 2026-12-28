/**
 * 内置模板：编辑器新手引导：5 步做出第一个演示
 *
 * 模板定位：功能演示 / 产品入门 —— 介绍「帧演工坊 Pixi 低代码演示编辑器」的真实功能。
 * 视觉风格：品牌墨绿 + 米纸 + 暖金 + 炭黑，像一本精装使用手册，衬线大标题搭配宋体气质。
 *
 * 页面结构（共 10 页，全部示例文案与数据均为教学演示）：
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
 * 5 张原创 SVG 图示、3 段内嵌 WAV 提示音、20 个全局变量与动态文本 {{变量}}、9 种页面转场。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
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
    tx(`onb-${key}-footnum`, 1620, FOOT_Y, 204, 28, `${num} / 10`, {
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
    '封面',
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
      '本课共 10 页，大约 18 分钟 · 适合首次使用的教师、培训师、演示制作者，以及需要带练的团队负责人与自学者',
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
      '本手册配套 5 张原创 SVG 图示与 3 段内嵌提示音，全部随模板内嵌，导出离线 HTML 时无需外部素材；五步路线对应第 02–10 页，可按步骤逐页学习，示例数据均为教学演示，可放心替换。',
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
      '欢迎来到《编辑器新手引导：5 步做出第一个演示》。这是一本可以边点边学的精装使用手册，我们要认识的工具是帧演工坊 Pixi 低代码演示编辑器：它把页面、文字、图表和互动题组装成演示，并能导出成一个可以离线播放的 HTML 文件。本课共 10 页，大约 18 分钟。请看右侧的编辑器窗口插画：顶栏、工具轨、左侧面板、画布、属性面板和底部时间线一目了然。今天要完成五步路线：选起点、排版、动画、交互、导出。点击「开始学习」进入界面总览；也可以先点「提示音」听一下内嵌音效，或点「全屏演示」把画面铺满投影；按 1 直达总览、按 F 全屏、按 H 查看快捷键提示。',
    goal: '建立对本课五步路线与编辑器整体形态的第一印象，明确学习目标与操作入口。',
    points: [
      '工具定位：帧演工坊 Pixi 低代码演示编辑器，产出可编辑项目与单文件离线 HTML。',
      '五步路线：01 选起点、02 排版、03 动画、04 交互、05 导出，本课共 10 页约 18 分钟。',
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
    num: '02 / 10',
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
    num: '03 / 10',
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
    num: '04 / 10',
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
    num: '05 / 10',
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
    num: '06 / 10',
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
    correctText: '顺序完全正确！先事件、再条件、后动作。',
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
    num: '07 / 10',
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
    num: '08 / 10',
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
    num: '09 / 10',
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
    num: '10 / 10',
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

// ---------------------------------------------------------------- 模板工厂
/** 创建「编辑器新手引导：5 步做出第一个演示」内置模板项目 */
export function createEditorOnboardingTemplate(): Project {
  const project = makeProject({
    name: '编辑器新手引导：5 步做出第一个演示',
    description:
      '面向首次使用帧演工坊 Pixi 低代码演示编辑器的用户：以精装手册风格用 10 页完成五步入门——从模板库或空白项目起稿、拖拽排版与图层、时间线动画、事件条件动作交互、预览与导出单文件离线 HTML，并补充 16 套页面布局、我的组件与常见排错清单；含 21 类节点、20 个全局变量、5 张原创 SVG 图示与 3 段内嵌 WAV 提示音。',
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
      pathNode('lp-onb-2', '选择起点', 'onb-step1'),
      pathNode('lp-onb-3', '拖拽排版', 'onb-step2'),
      pathNode('lp-onb-4', '添加动画', 'onb-step3'),
      pathNode('lp-onb-5', '配置交互', 'onb-step4'),
      pathNode('lp-onb-6', '预览导出', 'onb-step5'),
      pathNode('lp-onb-7', '通关考核', 'onb-summary'),
    ],
    chapters: {
      'onb-overview': { index: '01', total: '04', title: '入职·工位', subtitle: '60 秒找工位与界面总览' },
      'onb-step1': { index: '02', total: '04', title: '任务 1-2', subtitle: '起稿与拖拽排版' },
      'onb-step3': { index: '03', total: '04', title: '任务 3-4', subtitle: '动画与交互动效' },
      'onb-step5': { index: '04', total: '04', title: '任务 5 发布', subtitle: '预览、保存与导出' },
    },
    transitions: {
      'onb-step2': 'zoom',
      'onb-step4': 'blinds',
      'onb-layouts': 'wipe',
      'onb-faq': 'slideRight',
    },
    goalCard: {
      title: '目标：通过编辑实习生上岗考核',
      points: ['认领 6 个工位', '完成 5 项入职任务', '通过上岗考核'],
      minutes: 18,
      rewardPreview: '转正编辑徽章',
    },
    hook: { text: '5 步做出第一个演示，第 1 步做什么？', x: 1000, y: 900, width: 680, height: 64 },
  });
  return project;
}

