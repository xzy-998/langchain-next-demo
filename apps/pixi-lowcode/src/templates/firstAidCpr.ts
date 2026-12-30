/**
 * 内置模板：急救第一课：心肺复苏与 AED 使用
 * 校园生命教育互动课件（急救科普 / 实操训练），以深绯红 #7F1D1D 与琥珀黄 #FBBF24 为核心，
 * 搭配暖纸色内容页与「急救手册 / 临床指南」式的编号眉标、心电图纹理与圆角卡片。
 *
 * 页面结构（共 30 页，1920×1080 · 每页约 2 分钟，合计约 60 分钟）：
 * 01 封面              主视觉、课程标题、开始学习 / 全屏 / 提示音与钩子提问
 * 02 第 1 章 · 认识急救 章节过场：黄金 4 分钟与学习地图
 * 03 生死时速          生存率与时间窗图表、时间窗表格、翻转卡与热点
 * 04 急救生存链        六环步骤条、院外 / 院内标签页与动态解读
 * 05 现场评估          10 秒判断步骤条、计时器、翻转卡与计分选择题
 * 06 第 2 章 · 识别与呼救 章节过场
 * 07 正确拨打 120      四空填空、流程排序、报警话术代码块与提示音
 * 08 呼救之后          标签页、现场分工表与情景分支选择
 * 09 玩法① 呼救敲击    打地鼠计数小游戏：5 个循环 × 30 次按压，敲满 5 只通关
 * 10 第 3 章 · 心肺复苏 章节过场
 * 11 胸外按压要领      原创 SVG 示意、热点与深度 / 频率双滑块条件判断
 * 12 按压质量实验室    不同年龄按压参数表、质量指标进度条与计分选择题
 * 13 玩法② 按压节拍    跟随节拍点按 30 次，计时器 + 动态计数 + 通关彩带
 * 14 开放气道与人工呼吸 翻转卡、标签页与计分选择题
 * 15 玩法③ 高质量 CPR 连点 按正确顺序点击四个步骤，错序摇晃提示
 * 16 第 4 章 · AED 除颤 章节过场
 * 17 认识 AED          原创设备示意、部件热点与标签页
 * 18 电极片定位        前-侧位示意、翻转卡、语音脚本代码块与计分选择题
 * 19 玩法④ AED 四步排序 拖拽排序赛、倒计时与模拟放电庆祝
 * 20 第 5 章 · 其他急症 章节过场
 * 21 玩法⑤ 急救翻牌配对 六张翻牌记忆卡 + 急症处理连线配对
 * 22 情景决策          烫伤 / 骨折 / 中暑三情景切换与计分选择题
 * 23 急救误区大排查    五个误区热点、动态文本与练习投票题
 * 24 第 6 章 · 情景闯关 章节过场
 * 25 玩法⑥ 限时快问快答 90 秒计时器 + 三道计分选择题 + 结算彩带
 * 26 玩法⑦ 课堂投票    四项投票实时计票、结果小结与重置
 * 27 玩法⑧ 情景闯关解锁 三关解锁（选择题 → 填空题 → 选择题）+ 通关庆祝
 * 28 第 7 章 · 复盘与行动 章节过场
 * 29 急救包与行动清单  原创急救包示意、物资表、打卡与场景标签页
 * 30 课堂小结与行动号召 四张小结卡、进度条、承诺打卡与彩带
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  AnimationClip,
  Asset,
  ButtonNode,
  ChartOptions,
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

// ---------------------------------------------------------------- 设计令牌

/** 急救课程配色：深绯红主色 + 琥珀黄辅色 + 暖纸底 + 临床青绿 */
const C = {
  crimson: '#7F1D1D',
  crimsonDeep: '#4A0E10',
  crimsonMid: '#9B2429',
  crimsonSoft: '#8E2A2C',
  crimsonCard: '#6E1619',
  amber: '#FBBF24',
  amberLight: '#FDE68A',
  amberDeep: '#B45309',
  amberInk: '#7C4A03',
  amberPale: '#FEF3C7',
  coral: '#FB7185',
  coralDeep: '#BE123C',
  coralPale: '#FFE4E6',
  teal: '#0F766E',
  tealDeep: '#115E59',
  tealPale: '#CCFBF1',
  blue: '#1D4ED8',
  bluePale: '#DBEAFE',
  paper: '#FDF8F0',
  paper2: '#F6ECDE',
  cream: '#FFFDF8',
  card: '#FFFFFF',
  ink: '#2A1B1C',
  body: '#4B3A38',
  muted: '#8A7A76',
  rule: '#E7DACB',
  track: '#EFE3D3',
  onDark: '#FFF8EC',
  onDarkSoft: '#EFD9C9',
  onDarkMuted: '#C9A59B',
} as const;

/** 内容页卡片柔和投影 */
const cardShadow = { enabled: true, color: '#5E1215', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.12 };
/** 小卡片投影 */
const softShadow = { enabled: true, color: '#5E1215', blur: 16, offsetX: 0, offsetY: 6, opacity: 0.08 };
/** 深色卡片投影 */
const darkShadow = { enabled: true, color: '#000000', blur: 30, offsetX: 0, offsetY: 12, opacity: 0.35 };

/** 浅色图表统一配置 */
const lightChartBase: Partial<ChartOptions> = {
  palette: [C.crimson, C.amber, C.teal, C.coral],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: null,
  smooth: true,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 18,
  titleSize: 24,
  titleColor: C.crimsonDeep,
  textColor: C.body,
  axisColor: '#D9C6B4',
  gridColor: '#F0E3D5',
  barRadius: 10,
  donutInner: 0.58,
  background: '#FFFFFF',
  radius: 24,
  padding: 26,
  legendPosition: 'top',
};

/** 深色图表统一配置 */
const darkChartBase: Partial<ChartOptions> = {
  palette: [C.amber, '#FDBA74', '#FCA5A5', '#5EEAD4'],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: null,
  smooth: true,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 17,
  titleSize: 22,
  titleColor: C.onDark,
  textColor: C.onDarkSoft,
  axisColor: '#8A3B3D',
  gridColor: '#63201F',
  barRadius: 10,
  donutInner: 0.58,
  background: '#6E1619',
  radius: 22,
  padding: 24,
  legendPosition: 'top',
};

// ---------------------------------------------------------------- 通用辅助

/** 右上角页码角标：统一写 30 页分母 */
function pageNum(id: string, index: number, color: string = C.muted): TextNode {
  return t({
    id,
    x: 1620,
    y: 102,
    width: 180,
    height: 36,
    text: `${String(index).padStart(2, '0')} / 30`,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页栏目眉标（左侧） */
function kicker(id: string, text: string, color: string = C.crimson): TextNode {
  return t({
    id,
    x: 120,
    y: 96,
    width: 1160,
    height: 40,
    text,
    style: { fontSize: 22, fontWeight: 600, color, letterSpacing: 4, valign: 'middle' },
  });
}

/** 内容页主标题 */
function pageTitle(id: string, text: string, color: string = C.crimsonDeep, width = 1560, fontSize = 52): TextNode {
  return t({
    id,
    x: 120,
    y: 138,
    width,
    height: 82,
    text,
    style: { fontFamily: SERIF_FONT, fontSize, fontWeight: 800, color, lineHeight: 1.25, valign: 'middle' },
  });
}

/** 内容页导语 */
function pageSub(id: string, text: string, color: string = C.body, width = 1580): TextNode {
  return t({
    id,
    x: 120,
    y: 222,
    width,
    height: 38,
    text,
    style: { fontSize: 22, fontWeight: 400, color, valign: 'middle', wrap: false },
  });
}

/** 页脚：统一带 30 页分母与栏目名 */
function footer(id: string, index: number, label: string, color: string = C.muted): TextNode {
  return t({
    id,
    x: 120,
    y: 1002,
    width: 1680,
    height: 28,
    text: `急救第一课：心肺复苏与 AED 使用 · ${String(index).padStart(2, '0')} / 30 · ${label}`,
    style: { fontSize: 17, fontWeight: 400, color, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 按压反馈手动片段（按下缩放提亮） */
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

/** 点击弹性放大反馈 */
function clickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click', duration: 360 });
}

/** 悬停上浮反馈 */
function hoverLift(node: SceneNode): void {
  animate(node, 'hoverLift');
}

/** 循环类装饰动画统一用固定延迟，避免污染入场接续链 */
function startLoop(node: SceneNode, presetId: string, delay: number, duration: number): void {
  animate(node, presetId, { startMode: 'delay', delay, duration });
}

/** 主操作按钮：深绯红胶囊 */
function primaryBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 58;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.crimson, hoverBackground: C.crimsonMid, textColor: C.onDark, fontSize: input.fontSize ?? 23,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.crimson, borderWidth: 0, paddingX: 26,
    },
  });
}

/** 琥珀强调按钮 */
function amberBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 58;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.amber, hoverBackground: '#FCD34D', textColor: '#40160A', fontSize: input.fontSize ?? 23,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.amber, borderWidth: 0, paddingX: 26,
    },
  });
}

/** 轻量次按钮：纸白底、绯红描边 */
function ghostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 56;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.card, hoverBackground: '#F9EEE2', textColor: C.crimsonDeep, fontSize: input.fontSize ?? 21,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: '#D9BFAE', borderWidth: 2, paddingX: 20,
    },
  });
}

/** 底部导航：上一页 + 继续按钮 */
function nav(prefix: string, nextLabel: string, nextPageId: string, options: { ctaWidth?: number; y?: number } = {}): { prev: ButtonNode; cta: ButtonNode } {
  const y = options.y ?? 926;
  const prev = ghostBtn({ id: `${prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y, width: 150, height: 54, icon: 'arrowLeft', iconPosition: 'left', fontSize: 20 });
  interact(prev, 'click', [act.prev()]);
  clickPop(prev);
  const cta = primaryBtn({ id: `${prefix}-cta`, name: `继续：${nextLabel}按钮`, label: nextLabel, x: 286, y, width: options.ctaWidth ?? 360, height: 54, icon: 'arrowRight', iconPosition: 'right', fontSize: 22 });
  interact(cta, 'click', [act.goto(nextPageId)]);
  clickPop(cta);
  return { prev, cta };
}

/** 初始隐藏的结果横幅：图标 + 标题 + 正文 */
function banner(input: {
  id: string; name: string; x: number; y: number; width: number; height: number;
  iconName: string; accent: string; bg: string; stroke: string;
  title: string; body: string; titleColor: string; bodyColor: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height, radius: 24,
        fill: { type: 'solid', color: input.bg }, stroke: { color: input.stroke, width: 2.5 }, shadow: cardShadow,
      }),
      icon({
        id: `${input.id}-icon`, name: `${input.name}图标`, x: 20, y: Math.round(input.height / 2) - 24, width: 48, height: 48,
        icon: input.iconName, color: input.accent, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14,
      }),
      t({
        id: `${input.id}-title`, name: `${input.name}标题`, x: 84, y: 14, width: input.width - 106, height: 38, text: input.title,
        style: { fontSize: 25, fontWeight: 700, color: input.titleColor, valign: 'middle', lineHeight: 1.3 },
      }),
      t({
        id: `${input.id}-body`, name: `${input.name}正文`, x: 84, y: 54, width: input.width - 106, height: input.height - 66, text: input.body,
        style: { fontSize: 18, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 浅色提示条（初始隐藏），可被按钮 / 快捷键切换显隐 */
function tipPill(id: string, name: string, x: number, y: number, width: number, height: number, text: string, fontSize = 18): TextNode {
  const node = t({
    id, name, x, y, width, height, text, padding: 10, radius: 22,
    background: { type: 'solid', color: C.crimsonDeep },
    style: { fontSize, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  node.visible = false;
  return node;
}

/** 带底色的信息卡文本（单节点卡片） */
function cardText(input: {
  id: string; name: string; x: number; y: number; width: number; height: number; text: string;
  bg?: string; stroke?: string; color?: string; fontSize?: number; lineHeight?: number;
  padding?: number; radius?: number; align?: 'left' | 'center' | 'right'; visible?: boolean; weight?: number;
}): TextNode {
  const node = t({
    id: input.id,
    name: input.name,
    x: input.x, y: input.y, width: input.width, height: input.height,
    text: input.text,
    padding: input.padding ?? 20,
    radius: input.radius ?? 22,
    background: { type: 'solid', color: input.bg ?? C.card },
    style: {
      fontSize: input.fontSize ?? 21,
      fontWeight: input.weight ?? 500,
      color: input.color ?? C.body,
      align: input.align ?? 'left',
      valign: 'middle',
      lineHeight: input.lineHeight ?? 1.6,
      wrap: true,
    },
  });
  node.shadow = { ...cardShadow };
  if (input.stroke) {
    // 文本节点没有描边字段，用略深底色区分边界即可
  }
  if (input.visible === false) node.visible = false;
  return node;
}

/** 悬停 + 点击 + 按下反馈绑定（提示条按钮通用） */
function wireTipButton(button: ButtonNode, tipId: string, audioId: string): void {
  const clip = pressClip(button, '提示按钮按压反馈');
  interact(button, 'click', [act.toggle(tipId, 'rise'), act.audio(audioId, false)]);
  interact(button, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(button, 'hoverLeave', [act.hide(tipId, 'fade')]);
  interact(button, 'pressDown', [act.play(button.id, clip.id)]);
  interact(button, 'pressUp', [act.stop(button.id, clip.id, true)]);
  clickPop(button);
}

// ---------------------------------------------------------------- 内嵌原创 SVG 素材

/** 封面主视觉：发光爱心、心电波形、按压双手、AED 设备与十字徽章 */
const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640">
  <defs>
    <linearGradient id="heroBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8A2327"/>
      <stop offset="1" stop-color="#4E0E10"/>
    </linearGradient>
    <radialGradient id="heroGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FBBF24" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FBBF24" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heroHeart" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FDE68A"/>
      <stop offset="1" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="636" height="636" rx="52" fill="url(#heroBg)" stroke="#FBBF24" stroke-opacity="0.42" stroke-width="2.5"/>
  <circle cx="320" cy="300" r="252" fill="url(#heroGlow)"/>
  <circle cx="320" cy="300" r="196" fill="none" stroke="#FBBF24" stroke-opacity="0.28" stroke-width="2"/>
  <circle cx="320" cy="300" r="146" fill="none" stroke="#FBBF24" stroke-opacity="0.2" stroke-width="2" stroke-dasharray="6 10"/>
  <path d="M320 430 C 214 356 152 280 186 214 C 212 162 288 158 320 214 C 352 158 428 162 454 214 C 488 280 426 356 320 430 Z" fill="url(#heroHeart)" stroke="#FFF7E6" stroke-width="4"/>
  <polyline points="112,304 224,304 250,252 282,358 310,264 334,318 360,304 424,304 448,270 470,304 528,304" fill="none" stroke="#7F1D1D" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="252" y="438" width="136" height="58" rx="29" fill="#F7C9A8" stroke="#D99770" stroke-width="4"/>
  <rect x="268" y="414" width="122" height="54" rx="27" fill="#FBD9BE" stroke="#D99770" stroke-width="4"/>
  <line x1="292" y1="440" x2="292" y2="468" stroke="#E3A982" stroke-width="4" stroke-linecap="round"/>
  <line x1="320" y1="440" x2="320" y2="468" stroke="#E3A982" stroke-width="4" stroke-linecap="round"/>
  <line x1="348" y1="440" x2="348" y2="468" stroke="#E3A982" stroke-width="4" stroke-linecap="round"/>
  <rect x="418" y="436" width="152" height="118" rx="20" fill="#3A0A0C" stroke="#FBBF24" stroke-width="4"/>
  <rect x="436" y="452" width="76" height="48" rx="10" fill="#0F766E"/>
  <polyline points="442,478 458,478 464,464 472,490 480,470 486,478 502,478" fill="none" stroke="#FBBF24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="540" cy="468" r="15" fill="#FBBF24"/>
  <path d="M534 468 h12 M540 462 v12" stroke="#7F1D1D" stroke-width="4" stroke-linecap="round"/>
  <rect x="436" y="510" width="112" height="22" rx="11" fill="#6B1418"/>
  <circle cx="548" cy="512" r="7" fill="#F59E0B"/>
  <circle cx="120" cy="128" r="54" fill="#FBBF24"/>
  <rect x="106" y="96" width="28" height="64" rx="6" fill="#7F1D1D"/>
  <rect x="88" y="114" width="64" height="28" rx="6" fill="#7F1D1D"/>
  <g fill="#FDE68A">
    <circle cx="534" cy="112" r="6"/>
    <circle cx="576" cy="168" r="4"/>
    <circle cx="84" cy="400" r="5"/>
    <circle cx="112" cy="470" r="3"/>
    <circle cx="190" cy="104" r="4"/>
  </g>
  <text x="56" y="592" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="24" font-weight="700" fill="#FDE68A" letter-spacing="2">CPR · AED · 黄金 4 分钟</text>
</svg>`;

/** 胸外按压示意：躯干正面、胸骨与按压点、双手叠放、深度与频率指标 */
const CPR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" width="760" height="460">
  <defs>
    <linearGradient id="cprBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAF2"/>
      <stop offset="1" stop-color="#F7EADB"/>
    </linearGradient>
    <linearGradient id="cprBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBE7DA"/>
      <stop offset="1" stop-color="#F3D2BE"/>
    </linearGradient>
    <marker id="cprArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#7F1D1D"/></marker>
  </defs>
  <rect x="2" y="2" width="756" height="456" rx="26" fill="url(#cprBg)" stroke="#E7DACB" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="28" y="42" font-size="23" font-weight="800" fill="#7F1D1D">胸外按压：位置 · 深度 · 频率</text>
    <text x="28" y="66" font-size="13" fill="#8A7A76">掌根置于胸骨下半部（两乳头连线中点），双臂伸直垂直向下按压</text>
    <path d="M 176 110 Q 286 76 396 110 L 424 372 Q 286 424 148 372 Z" fill="url(#cprBody)" stroke="#C98E72" stroke-width="4"/>
    <path d="M 198 136 Q 286 116 374 136" fill="none" stroke="#C98E72" stroke-width="3" stroke-linecap="round"/>
    <path d="M 206 188 Q 286 166 366 188" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 200 226 Q 286 204 372 226" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 196 266 Q 286 244 376 266" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 194 306 Q 286 284 378 306" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="276" y="128" width="22" height="196" rx="11" fill="#EABCA1" stroke="#C98E72" stroke-width="2"/>
    <line x1="236" y1="256" x2="336" y2="256" stroke="#B45309" stroke-width="2.5" stroke-dasharray="7 6"/>
    <circle cx="287" cy="256" r="44" fill="#FBBF24" fill-opacity="0.28" stroke="#F59E0B" stroke-width="5"/>
    <circle cx="287" cy="256" r="8" fill="#7F1D1D"/>
    <rect x="240" y="246" width="96" height="42" rx="21" fill="#F7C9A8" stroke="#C98E72" stroke-width="3"/>
    <rect x="256" y="226" width="86" height="38" rx="19" fill="#FBD9BE" stroke="#C98E72" stroke-width="3"/>
    <line x1="272" y1="248" x2="272" y2="268" stroke="#DE9F78" stroke-width="3" stroke-linecap="round"/>
    <line x1="292" y1="248" x2="292" y2="268" stroke="#DE9F78" stroke-width="3" stroke-linecap="round"/>
    <line x1="312" y1="248" x2="312" y2="268" stroke="#DE9F78" stroke-width="3" stroke-linecap="round"/>
    <path d="M 332 256 L 452 222" fill="none" stroke="#7F1D1D" stroke-width="2.5"/>
    <circle cx="332" cy="256" r="4" fill="#7F1D1D"/>
    <text x="458" y="208" font-size="15" font-weight="700" fill="#7F1D1D">掌根放在两乳头连线中点</text>
    <text x="458" y="230" font-size="13" fill="#8A7A76">即胸骨下半部，双臂伸直、垂直下压</text>
    <line x1="130" y1="300" x2="130" y2="356" stroke="#7F1D1D" stroke-width="3" marker-start="url(#cprArrow)" marker-end="url(#cprArrow)"/>
    <text x="28" y="332" font-size="14" font-weight="700" fill="#7F1D1D">5–6 cm</text>
    <rect x="458" y="250" width="268" height="82" rx="16" fill="#FFFFFF" stroke="#E7DACB" stroke-width="2"/>
    <circle cx="486" cy="291" r="18" fill="#FEE2E2"/>
    <text x="486" y="296" font-size="15" font-weight="800" fill="#7F1D1D" text-anchor="middle">深</text>
    <text x="514" y="282" font-size="15" font-weight="800" fill="#2A1B1C">深度：5–6 cm</text>
    <text x="514" y="304" font-size="12.5" fill="#8A7A76">按压后让胸廓充分回弹</text>
    <rect x="458" y="342" width="268" height="82" rx="16" fill="#FFFFFF" stroke="#E7DACB" stroke-width="2"/>
    <circle cx="486" cy="383" r="18" fill="#FEF3C7"/>
    <text x="486" y="388" font-size="15" font-weight="800" fill="#B45309" text-anchor="middle">频</text>
    <text x="514" y="374" font-size="15" font-weight="800" fill="#2A1B1C">频率：100–120 次/分</text>
    <text x="514" y="396" font-size="12.5" fill="#8A7A76">约每秒 2 次，尽量减少中断</text>
    <text x="458" y="86" font-size="16" font-weight="800" fill="#7F1D1D">按压四要素</text>
    <text x="458" y="112" font-size="13" fill="#4B3A38">① 位置：胸骨下半部、两乳头连线中点</text>
    <text x="458" y="134" font-size="13" fill="#4B3A38">② 深度：5–6 cm，避免过浅或过深</text>
    <text x="458" y="156" font-size="13" fill="#4B3A38">③ 频率：100–120 次/分</text>
    <text x="458" y="178" font-size="13" fill="#4B3A38">④ 回弹：每次按压后胸廓完全回弹</text>
  </g>
</svg>`;

/** AED 设备结构示意：电源键、心律分析屏、语音扬声器、放电键与电极片接口 */
const AED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" width="760" height="460">
  <defs>
    <linearGradient id="aedBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAF2"/>
      <stop offset="1" stop-color="#F6E9DA"/>
    </linearGradient>
    <linearGradient id="aedBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9E2A2E"/>
      <stop offset="1" stop-color="#6E1619"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="756" height="456" rx="26" fill="url(#aedBg)" stroke="#E7DACB" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="28" y="42" font-size="23" font-weight="800" fill="#7F1D1D">AED 自动体外除颤器：部件与操作面板</text>
    <text x="28" y="66" font-size="13" fill="#8A7A76">开机后全程听语音提示：贴电极片 → 分析心律 → 提示放电时按下放电键</text>
    <rect x="150" y="120" width="286" height="280" rx="34" fill="url(#aedBody)" stroke="#FBBF24" stroke-width="4"/>
    <rect x="316" y="96" width="120" height="26" rx="13" fill="#4A0E10" stroke="#FBBF24" stroke-width="3"/>
    <rect x="184" y="160" width="150" height="92" rx="14" fill="#0F766E" stroke="#FDE68A" stroke-width="3"/>
    <polyline points="196,206 224,206 234,184 248,232 262,192 274,206 302,206 314,190 322,206" fill="none" stroke="#FBBF24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="259" y="244" font-size="11" font-weight="700" fill="#D1FAE5" text-anchor="middle">心律分析屏</text>
    <circle cx="376" cy="186" r="24" fill="#FBBF24" stroke="#FFF7E6" stroke-width="3"/>
    <path d="M370 186 h12 M376 180 v12" stroke="#6E1619" stroke-width="4" stroke-linecap="round"/>
    <rect x="184" y="274" width="112" height="34" rx="17" fill="#4A0E10" stroke="#FBBF24" stroke-width="2.5"/>
    <circle cx="204" cy="291" r="9" fill="#F59E0B"/>
    <text x="222" y="296" font-size="12.5" font-weight="700" fill="#FDE68A">放电键</text>
    <g stroke="#FDE68A" stroke-width="3" stroke-linecap="round">
      <line x1="184" y1="336" x2="288" y2="336"/>
      <line x1="184" y1="350" x2="274" y2="350"/>
      <line x1="184" y1="364" x2="288" y2="364"/>
      <line x1="184" y1="378" x2="260" y2="378"/>
    </g>
    <text x="300" y="360" font-size="12.5" font-weight="700" fill="#FDE68A">语音扬声器</text>
    <circle cx="376" cy="322" r="15" fill="#3A0A0C" stroke="#FBBF24" stroke-width="2.5"/>
    <text x="376" y="327" font-size="11" font-weight="700" fill="#FDE68A" text-anchor="middle">贴片</text>
    <path d="M 376 337 C 376 372 420 372 452 372" fill="none" stroke="#B45309" stroke-width="4" stroke-dasharray="8 6"/>
    <rect x="456" y="342" width="116" height="60" rx="14" fill="#FBD9BE" stroke="#C98E72" stroke-width="3"/>
    <text x="514" y="370" font-size="12.5" font-weight="700" fill="#7F1D1D" text-anchor="middle">电极片 ×2</text>
    <text x="514" y="388" font-size="11" fill="#8A7A76" text-anchor="middle">按图示贴前后位</text>
    <path d="M 468 186 L 352 186" fill="none" stroke="#7F1D1D" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="478" y="182" font-size="14" font-weight="800" fill="#7F1D1D">① 电源键</text>
    <text x="478" y="202" font-size="12.5" fill="#8A7A76">按下开机，听语音提示</text>
    <path d="M 468 250 L 356 240" fill="none" stroke="#7F1D1D" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="478" y="246" font-size="14" font-weight="800" fill="#7F1D1D">② 心律分析屏</text>
    <text x="478" y="266" font-size="12.5" fill="#8A7A76">显示心电波形与语音提示</text>
    <path d="M 468 300 L 352 292" fill="none" stroke="#B45309" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="478" y="300" font-size="14" font-weight="800" fill="#B45309">③ 放电键</text>
    <text x="478" y="320" font-size="12.5" fill="#8A7A76">只有在提示放电且所有人离开时才能按</text>
    <text x="150" y="434" font-size="14" font-weight="700" fill="#7F1D1D">开机 → 贴片 → 分析 → 放电：四步听语音，直到急救人员接手</text>
  </g>
</svg>`;

/** AED 电极片前-侧位示意：右上胸锁骨下 + 左下胸腋前线 */
const PADS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" width="760" height="460">
  <defs>
    <linearGradient id="padBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAF2"/>
      <stop offset="1" stop-color="#F6E9DA"/>
    </linearGradient>
    <linearGradient id="padBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBE7DA"/>
      <stop offset="1" stop-color="#F2CFBB"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="756" height="456" rx="26" fill="url(#padBg)" stroke="#E7DACB" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="28" y="42" font-size="23" font-weight="800" fill="#7F1D1D">AED 电极片贴放：前-侧位贴法</text>
    <text x="28" y="66" font-size="13" fill="#8A7A76">贴前裸露并擦干胸部皮肤，凝胶面紧贴皮肤，不要隔着衣物</text>
    <path d="M 236 122 Q 346 88 456 122 L 482 382 Q 346 430 210 382 Z" fill="url(#padBody)" stroke="#C98E72" stroke-width="4"/>
    <path d="M 258 148 Q 346 128 434 148" fill="none" stroke="#C98E72" stroke-width="3" stroke-linecap="round"/>
    <path d="M 266 204 Q 346 182 426 204" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 262 244 Q 346 222 430 244" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 260 286 Q 346 264 432 286" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 258 328 Q 346 306 434 328" fill="none" stroke="#D6A58C" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="346" cy="232" r="32" fill="#FEE2E2" stroke="#FCA5A5" stroke-width="2"/>
    <path d="M346 252 C 324 236 314 222 322 208 C 328 198 342 198 346 208 C 350 198 364 198 370 208 C 378 222 368 236 346 252 Z" fill="#FB7185"/>
    <rect x="274" y="140" width="62" height="78" rx="12" fill="#FBBF24" stroke="#B45309" stroke-width="3" transform="rotate(-10 305 179)"/>
    <text x="305" y="176" font-size="13" font-weight="800" fill="#7F1D1D" text-anchor="middle" transform="rotate(-10 305 179)">A</text>
    <text x="305" y="196" font-size="10.5" font-weight="700" fill="#7F1D1D" text-anchor="middle" transform="rotate(-10 305 179)">右上胸</text>
    <rect x="388" y="252" width="66" height="82" rx="12" fill="#FBBF24" stroke="#B45309" stroke-width="3" transform="rotate(12 421 293)"/>
    <text x="421" y="288" font-size="13" font-weight="800" fill="#7F1D1D" text-anchor="middle" transform="rotate(12 421 293)">B</text>
    <text x="421" y="308" font-size="10.5" font-weight="700" fill="#7F1D1D" text-anchor="middle" transform="rotate(12 421 293)">左下胸</text>
    <path d="M 284 172 L 92 150" fill="none" stroke="#7F1D1D" stroke-width="2.5"/>
    <circle cx="284" cy="172" r="4" fill="#7F1D1D"/>
    <text x="28" y="136" font-size="15" font-weight="800" fill="#7F1D1D">电极片 A · 右上胸</text>
    <text x="28" y="158" font-size="12.5" fill="#8A7A76">锁骨下方、胸骨右侧</text>
    <path d="M 438 312 L 596 352" fill="none" stroke="#7F1D1D" stroke-width="2.5"/>
    <circle cx="438" cy="312" r="4" fill="#7F1D1D"/>
    <text x="528" y="368" font-size="15" font-weight="800" fill="#7F1D1D">电极片 B · 左下胸</text>
    <text x="528" y="390" font-size="12.5" fill="#8A7A76">左腋前线、第 5 肋间</text>
    <text x="528" y="410" font-size="12.5" fill="#8A7A76">（乳头外侧下方）</text>
    <rect x="502" y="128" width="228" height="136" rx="18" fill="#FFFFFF" stroke="#E7DACB" stroke-width="2"/>
    <text x="518" y="158" font-size="15" font-weight="800" fill="#7F1D1D">贴片三要点</text>
    <text x="518" y="184" font-size="13" fill="#4B3A38">① 裸露胸部，擦干皮肤</text>
    <text x="518" y="208" font-size="13" fill="#4B3A38">② 凝胶面朝下，贴紧压实</text>
    <text x="518" y="232" font-size="13" fill="#4B3A38">③ 避开植入式起搏器（≥ 2.5 cm）</text>
    <text x="518" y="254" font-size="12" fill="#8A7A76">与药物贴片、伤口敷料保持距离</text>
  </g>
</svg>`;

/** 海姆立克急救法示意：成人腹部冲击与婴儿背部拍击 + 胸部冲击 */
const HEIMLICH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" width="760" height="460">
  <defs>
    <linearGradient id="hmBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAF2"/>
      <stop offset="1" stop-color="#F6E9DA"/>
    </linearGradient>
    <marker id="hmArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#7F1D1D"/></marker>
  </defs>
  <rect x="2" y="2" width="756" height="456" rx="26" fill="url(#hmBg)" stroke="#E7DACB" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="28" y="42" font-size="23" font-weight="800" fill="#7F1D1D">海姆立克急救法：异物卡喉怎么办</text>
    <text x="28" y="66" font-size="13" fill="#8A7A76">患者还能咳嗽 → 鼓励用力咳；不能说话、呼吸或咳嗽 → 立即施救并拨打 120</text>
    <ellipse cx="206" cy="128" rx="34" ry="38" fill="#F7C9A8" stroke="#C98E72" stroke-width="3"/>
    <path d="M 162 180 Q 206 160 250 180 L 262 336 Q 206 362 150 336 Z" fill="#FBD9BE" stroke="#C98E72" stroke-width="3"/>
    <path d="M 168 240 Q 128 270 124 320" fill="none" stroke="#C98E72" stroke-width="10" stroke-linecap="round"/>
    <path d="M 244 240 Q 284 270 288 320" fill="none" stroke="#C98E72" stroke-width="10" stroke-linecap="round"/>
    <path d="M 190 296 h 32 M 190 312 h 32" stroke="#C98E72" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="206" cy="322" rx="28" ry="20" fill="#FFFFFF" stroke="#C98E72" stroke-width="2"/>
    <text x="206" y="327" font-size="12" font-weight="700" fill="#7F1D1D" text-anchor="middle">脐上</text>
    <path d="M 348 176 Q 396 154 452 176 L 466 340 Q 400 368 334 340 Z" fill="#FDEFE2" stroke="#C98E72" stroke-width="3" opacity="0.85"/>
    <ellipse cx="398" cy="128" rx="32" ry="36" fill="#F7C9A8" stroke="#C98E72" stroke-width="3"/>
    <path d="M 356 228 Q 398 206 440 228" fill="none" stroke="#7F1D1D" stroke-width="10" stroke-linecap="round"/>
    <circle cx="398" cy="248" r="22" fill="#F7C9A8" stroke="#C98E72" stroke-width="3"/>
    <path d="M 398 270 L 398 316" fill="none" stroke="#7F1D1D" stroke-width="3" stroke-dasharray="5 4"/>
    <line x1="466" y1="330" x2="466" y2="272" stroke="#7F1D1D" stroke-width="4" marker-end="url(#hmArrow)"/>
    <line x1="444" y1="248" x2="486" y2="238" stroke="#7F1D1D" stroke-width="4" marker-end="url(#hmArrow)"/>
    <text x="492" y="240" font-size="13.5" font-weight="800" fill="#7F1D1D">向内、向上快速冲击</text>
    <text x="492" y="320" font-size="13" fill="#4B3A38">施救者站在患者身后</text>
    <text x="492" y="342" font-size="13" fill="#4B3A38">一手握拳，另一手抱拳</text>
    <text x="492" y="364" font-size="13" fill="#4B3A38">脐上两横指、胸骨下方</text>
    <text x="492" y="386" font-size="13" fill="#4B3A38">每次冲击后检查异物是否排出</text>
    <rect x="28" y="376" width="318" height="60" rx="14" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
    <text x="44" y="400" font-size="13.5" font-weight="800" fill="#7C4A03">1 岁以下婴儿：不用腹部冲击</text>
    <text x="44" y="422" font-size="12.5" fill="#7C4A03">5 次背部拍击 + 5 次胸部冲击，交替进行</text>
  </g>
</svg>`;

/** 家庭急救包清单示意：收纳盒、纱布、绷带、冰袋、急救毯与手套 */
const KIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" width="760" height="460">
  <defs>
    <linearGradient id="kitBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFAF2"/>
      <stop offset="1" stop-color="#F6E9DA"/>
    </linearGradient>
    <linearGradient id="kitBox" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9E2A2E"/>
      <stop offset="1" stop-color="#6E1619"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="756" height="456" rx="26" fill="url(#kitBg)" stroke="#E7DACB" stroke-width="2"/>
  <g font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif">
    <text x="28" y="42" font-size="23" font-weight="800" fill="#7F1D1D">家庭急救包：常用物资与用途</text>
    <text x="28" y="66" font-size="13" fill="#8A7A76">放在老人和孩子都知道的位置，每半年检查一次有效期</text>
    <rect x="70" y="156" width="360" height="238" rx="30" fill="url(#kitBox)" stroke="#FBBF24" stroke-width="4"/>
    <rect x="130" y="124" width="240" height="44" rx="18" fill="#4A0E10" stroke="#FBBF24" stroke-width="3"/>
    <rect x="96" y="330" width="118" height="46" rx="12" fill="#F7C9A8" stroke="#C98E72" stroke-width="2.5"/>
    <text x="155" y="358" font-size="12.5" font-weight="700" fill="#7F1D1D" text-anchor="middle">无菌纱布</text>
    <rect x="228" y="318" width="112" height="58" rx="12" fill="#FFF7E6" stroke="#C98E72" stroke-width="2.5"/>
    <text x="284" y="352" font-size="12.5" font-weight="700" fill="#7F1D1D" text-anchor="middle">弹性绷带</text>
    <rect x="356" y="322" width="62" height="54" rx="14" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.5"/>
    <text x="387" y="346" font-size="11.5" font-weight="700" fill="#1D4ED8" text-anchor="middle">冰袋</text>
    <text x="387" y="362" font-size="10.5" fill="#1D4ED8" text-anchor="middle">冷敷</text>
    <rect x="96" y="214" width="92" height="88" rx="14" fill="#CCFBF1" stroke="#0F766E" stroke-width="2.5"/>
    <text x="142" y="254" font-size="12.5" font-weight="700" fill="#0F766E" text-anchor="middle">急救毯</text>
    <text x="142" y="272" font-size="10.5" fill="#0F766E" text-anchor="middle">保温防休克</text>
    <rect x="206" y="214" width="98" height="88" rx="14" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/>
    <text x="255" y="254" font-size="12.5" font-weight="700" fill="#7C4A03" text-anchor="middle">碘伏棉签</text>
    <text x="255" y="272" font-size="10.5" fill="#7C4A03" text-anchor="middle">伤口消毒</text>
    <rect x="322" y="214" width="96" height="88" rx="14" fill="#FFE4E6" stroke="#BE123C" stroke-width="2.5"/>
    <text x="370" y="254" font-size="12.5" font-weight="700" fill="#BE123C" text-anchor="middle">一次性手套</text>
    <text x="370" y="272" font-size="10.5" fill="#BE123C" text-anchor="middle">自我防护</text>
    <path d="M 438 258 L 504 258" fill="none" stroke="#7F1D1D" stroke-width="2.5"/>
    <circle cx="438" cy="258" r="4" fill="#7F1D1D"/>
    <text x="514" y="254" font-size="14.5" font-weight="800" fill="#7F1D1D">无菌纱布</text>
    <text x="514" y="276" font-size="12.5" fill="#8A7A76">出血时覆盖伤口、加压止血</text>
    <path d="M 440 344 L 504 344" fill="none" stroke="#1D4ED8" stroke-width="2.5"/>
    <circle cx="440" cy="344" r="4" fill="#1D4ED8"/>
    <text x="514" y="340" font-size="14.5" font-weight="800" fill="#1D4ED8">冰袋</text>
    <text x="514" y="362" font-size="12.5" fill="#8A7A76">扭伤、挫伤 48 小时内冷敷</text>
    <path d="M 190 220 L 514 152" fill="none" stroke="#0F766E" stroke-width="2.5"/>
    <circle cx="190" cy="220" r="4" fill="#0F766E"/>
    <text x="514" y="138" font-size="14.5" font-weight="800" fill="#0F766E">急救毯</text>
    <text x="514" y="160" font-size="12.5" fill="#8A7A76">为伤者保暖，预防失温与休克</text>
    <text x="514" y="408" font-size="13" fill="#4B3A38">还有：三角巾、创可贴、安全剪刀、</text>
    <text x="514" y="430" font-size="13" fill="#4B3A38">手电筒与急救联系电话卡片</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面

function buildCoverPage(): Page {
  const p = page(
    'fa-cover',
    '急救第一课',
    { type: 'gradient', color: C.crimsonDeep, color2: C.crimson, angle: 135 },
  );

  // 装饰层（先加入，位于文字下层）
  const halo = shape('ellipse', {
    id: 'fa-cv-halo', name: '琥珀光晕', x: 1220, y: 120, width: 560, height: 560,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const ring = shape('ellipse', {
    id: 'fa-cv-ring', name: '心电轨道环', x: 1270, y: 170, width: 460, height: 460,
    fill: { type: 'none', color: C.amber }, stroke: { color: C.amber, width: 2, opacity: 0.32 },
  });
  const hero = img({
    id: 'fa-cv-hero', name: '急救主视觉', x: 1120, y: 150, width: 680, height: 680,
    assetId: 'fa-asset-hero', fit: 'contain', radius: 0, alt: '急救第一课主视觉：金色爱心与心电波形，下方是交叠的按压双手和亮着指示灯与心电线屏幕的 AED 设备，左上角是琥珀色十字徽章。',
    shadow: { enabled: true, color: '#000000', blur: 40, offsetX: 0, offsetY: 18, opacity: 0.35 },
  });

  // 左侧标题区
  const ruleLine = shape('rect', {
    id: 'fa-cv-rule', name: '标题引导线', x: 120, y: 260, width: 56, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const kick = t({
    id: 'fa-cv-kicker', name: '课程栏目', x: 196, y: 240, width: 720, height: 44,
    text: '校园急救 · 生命教育 · FIRST AID 101',
    style: { fontSize: 27, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'fa-cv-title', name: '课程主标题', x: 120, y: 284, width: 980, height: 168,
    text: '急救第一课',
    style: { fontFamily: SERIF_FONT, fontSize: 140, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.15 },
  });
  const sub = t({
    id: 'fa-cv-sub', name: '课程副标题', x: 126, y: 458, width: 900, height: 80,
    text: '心肺复苏与 AED 使用',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 700, color: C.amber, letterSpacing: 2, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'fa-cv-desc', name: '课程简介', x: 126, y: 558, width: 860, height: 154,
    text: '当身边有人突然倒地，前 4 分钟决定生死。本课共 30 页 · 约 60 分钟，从识别、呼救、胸外按压到 AED 除颤，再到烫伤与骨折等常见急症，一步步把能救命的技能练到手上。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.78, wrap: true },
  });

  // 主操作按钮与辅助按钮
  const cta = amberBtn({ id: 'fa-cv-cta', name: '开始学习按钮', label: '开始学习', x: 120, y: 742, width: 264, height: 68, icon: 'arrowRight', iconPosition: 'right', fontSize: 27 });
  const ctaPress = pressClip(cta, '开始学习按压反馈');
  interact(cta, 'click', [act.goto('fa-ch1')]);
  interact(cta, 'hoverEnter', [act.show('fa-cv-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('fa-cv-start-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('fa-cv-cta', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('fa-cv-cta', ctaPress.id, true)]);

  const fullBtn = btn({
    id: 'fa-cv-full', name: '全屏演示按钮', x: 404, y: 748, width: 176, height: 56,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#8E2A2C', hoverBackground: '#A8363A', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 28, borderColor: '#E7B26B', borderWidth: 2, paddingX: 16 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  clickPop(fullBtn);

  const soundBtn = btn({
    id: 'fa-cv-sound', name: '提示音按钮', x: 596, y: 748, width: 168, height: 56,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#8E2A2C', hoverBackground: '#A8363A', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 28, borderColor: '#E7B26B', borderWidth: 2, paddingX: 16 },
  });
  const soundPress = pressClip(soundBtn, '提示音按钮按压反馈');
  interact(soundBtn, 'click', [
    act.toggleVar('fa_sound'),
    act.branch(
      when('fa_sound', 'truthy'),
      [act.audio('fa-audio-chime', false), act.show('fa-cv-sound-tip', 'pop'), act.audio('fa-audio-click', false)],
      [act.stopAudio(), act.hide('fa-cv-sound-tip', 'fade')],
    ),
  ]);
  interact(soundBtn, 'doubleClick', [
    act.setVar('fa_sound', 'on'),
    act.audio('fa-audio-success', false),
    act.show('fa-cv-sound-tip', 'pop'),
  ]);
  interact(soundBtn, 'hoverEnter', [act.show('fa-cv-sound-tip', 'rise')]);
  interact(soundBtn, 'hoverLeave', [act.hide('fa-cv-sound-tip', 'fade')]);
  interact(soundBtn, 'pressDown', [act.play('fa-cv-sound', soundPress.id)]);
  interact(soundBtn, 'pressUp', [act.stop('fa-cv-sound', soundPress.id, true)]);

  const hint = t({
    id: 'fa-cv-hint', name: '封面操作提示', x: 120, y: 824, width: 860, height: 30,
    text: '点击「开始学习」或按 1 进入课程 · F 切换全屏 · 点击空白处收起提示条',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('fa-cv-num', 1, C.onDarkMuted);

  // 两张初始隐藏的操作提示卡（悬停或点击按钮时出现）
  const startTip = group(
    [
      shape('roundRect', { id: 'fa-cv-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 390, height: 96, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'fa-cv-start-tip-icon', name: '开始学习提示图标', x: 14, y: 16, width: 34, height: 34, icon: 'keyboard', color: C.crimson, strokeWidth: 2.1 }),
      t({ id: 'fa-cv-start-tip-text', name: '开始学习提示文字', x: 58, y: 10, width: 318, height: 76, text: '按数字键 1 或点击「开始学习」进入下一屏；按 F 键可切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'fa-cv-start-tip', name: '开始学习提示卡（初始隐藏）', x: 1120, y: 868, width: 390, height: 96, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'fa-cv-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 320, height: 96, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.amber, width: 2 } }),
      icon({ id: 'fa-cv-sound-tip-icon', name: '提示音说明图标', x: 14, y: 16, width: 34, height: 34, icon: 'music', color: C.crimson, strokeWidth: 2.1 }),
      t({ id: 'fa-cv-sound-tip-text', name: '提示音说明文字', x: 58, y: 10, width: 250, height: 76, text: '单击开关急救提示音，双击试听答对反馈音。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'fa-cv-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1530, y: 868, width: 320, height: 96, visible: false },
  );
  const toast = t({
    id: 'fa-cv-toast', name: '空白处点击提示', x: 1120, y: 968, width: 680, height: 28, visible: false,
    text: '已收起提示卡片，点击「开始学习」继续课程。',
    style: { fontSize: 18, fontWeight: 600, color: C.amber, align: 'right', valign: 'middle' },
  });
  const foot = footer('fa-cv-footer', 1, '课程封面', '#A67C72');

  add(p, halo, ring, hero, ruleLine, kick, title, sub, desc, cta, fullBtn, soundBtn, hint, num, startTip, soundTip, toast, foot);

  // 入场节奏与循环装饰
  startLoop(halo, 'pulseLoop', 0, 5200);
  startLoop(ring, 'spinLoop', 0, 48000);
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(hero, 'slideInRight', { startMode: 'delay', delay: 140, duration: 720 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 120, duration: 560 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 760 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 470, duration: 620 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 680 });
  animate(soundBtn, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 900, duration: 440 });

  // 页面级交互：快捷键、空白处收起提示、进入时自动展示提示卡
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fa-ch1')], { key: '1' });
  interact(p, 'backgroundClick', [
    act.hide('fa-cv-start-tip', 'fade'),
    act.hide('fa-cv-sound-tip', 'fade'),
    act.show('fa-cv-toast', 'pop'),
    act.wait(1800),
    act.hide('fa-cv-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('fa_sound', 'off'),
    act.wait(900),
    act.show('fa-cv-start-tip', 'fade'),
    act.wait(3400),
    act.hide('fa-cv-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script: '同学们好！先看屏幕右侧这颗发光的爱心和心电线：如果此刻身边有人突然倒地、没有反应也没有呼吸，最开始的 4 分钟决定了他能不能活下来。本课共 30 页，大约 60 分钟，我们会沿着“识别与呼救 → 心肺复苏 → AED 除颤 → 其他急症 → 情景闯关 → 复盘行动”六站走一遍，每站都有能动手的小游戏和练习题。开始前先问大家一个问题：你身边最近的 AED 放在哪里？点击「开始学习」或按数字键 1 进入第一站；按 F 可以切换全屏演示；点击「提示音」可以开关课堂提示音。',
    goal: '用“身边有人突然倒地”的真实情境开场，点明黄金 4 分钟与“识别—呼救—按压—除颤”的学习主线，说明本课共 30 页 · 约 60 分钟的结构。',
    points: [
      '心脏骤停后，前 4 分钟是抢救的黄金时间，越早开始 CPR 与 AED，存活机会越大。',
      '本课六站：认识急救、识别与呼救、心肺复苏、AED 除颤、其他急症、情景闯关与复盘行动。',
      '每站都有小游戏与练习题：打地鼠计数、按压节拍、AED 排序、翻牌配对、限时抢答与课堂投票。',
      '课程共 30 页、约 60 分钟，建议边听边动手，把每一步练成肌肉记忆。',
    ],
    question: '你身边最近的 AED 放在哪里？如果不知道，回家路上可以先找一找吗？',
    answer: '多数学校、地铁站、商场大厅前台附近都会配置 AED（常带绿色或红色标识）；出门可以留意标识，也可以问前台或物业，知道位置才能在 4 分钟内取到。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击「提示音」开关铃声，双击播放答对反馈音；点击空白处可收起提示卡并看到一条短提示。',
    transition: '带着“先做什么”的问题，我们先走第一站：认识急救，看看为什么是黄金 4 分钟。',
  });
  return p;
}

// ---------------------------------------------------------------- 章节过场页通用构建

interface ChapterSpec {
  id: string;
  name: string;
  pageIndex: number;
  chapterIndex: string;
  title: string;
  subtitle: string;
  desc: string;
  /** 三行本关任务（以 ① ② ③ 开头） */
  missions: string;
  /** 三枚章节关键词标签 */
  tags: string[];
  iconName: string;
  hotspots: { id: string; label: string; tip: string; color: string }[];
  cta: { label: string; pageId: string };
  skip: { label: string; pageId: string };
  bgAngle?: number;
  hint?: string;
}

function buildChapterPage(cfg: ChapterSpec): Page {
  const p = page(
    cfg.id,
    cfg.name,
    { type: 'gradient', color: C.crimsonDeep, color2: C.crimson, angle: cfg.bgAngle ?? 135 },
  );

  // 深色装饰
  const halo = shape('ellipse', {
    id: `${cfg.id}-halo`, name: '章节光晕', x: 1240, y: 96, width: 520, height: 520,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });
  const ring = shape('ellipse', {
    id: `${cfg.id}-ring`, name: '章节装饰环', x: 1540, y: 610, width: 220, height: 220,
    fill: { type: 'none', color: C.amber }, stroke: { color: C.amber, width: 2, opacity: 0.28 },
  });
  const decoIcon = icon({
    id: `${cfg.id}-deco`, name: '章节装饰图标', x: 1372, y: 178, width: 300, height: 300,
    icon: cfg.iconName, color: C.amber, strokeWidth: 1.4, opacity: 0.55,
  });

  // 左侧文字区
  const kick = t({
    id: `${cfg.id}-kicker`, name: '章节眉标', x: 120, y: 120, width: 780, height: 44,
    text: `CHAPTER ${cfg.chapterIndex} · ${cfg.title}`,
    style: { fontSize: 24, fontWeight: 600, color: C.amber, letterSpacing: 5, valign: 'middle' },
  });
  const num = pageNum(`${cfg.id}-num`, cfg.pageIndex, C.onDarkMuted);
  const bigIndex = t({
    id: `${cfg.id}-big`, name: '章节大序号', x: 112, y: 186, width: 480, height: 200, text: cfg.chapterIndex,
    style: { fontFamily: SERIF_FONT, fontSize: 180, fontWeight: 900, color: C.amber, lineHeight: 1.05 },
  });
  bigIndex.opacity = 0.32;
  const title = t({
    id: `${cfg.id}-title`, name: '章节标题', x: 120, y: 392, width: 900, height: 114, text: cfg.title,
    style: { fontFamily: SERIF_FONT, fontSize: 96, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15, valign: 'middle' },
  });
  const ruleLine = shape('rect', {
    id: `${cfg.id}-rule`, name: '章节标题引导线', x: 126, y: 534, width: 56, height: 6, radius: 3,
    fill: { type: 'solid', color: C.amber },
  });
  const subtitle = t({
    id: `${cfg.id}-sub`, name: '章节副标题', x: 196, y: 512, width: 800, height: 50, text: cfg.subtitle,
    style: { fontSize: 30, fontWeight: 600, color: C.amber, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: `${cfg.id}-desc`, name: '章节导语', x: 124, y: 586, width: 760, height: 96, text: cfg.desc,
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  // 右侧任务卡
  const mission = group(
    [
      shape('roundRect', { id: `${cfg.id}-mission-bg`, name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 344, radius: 28, fill: { type: 'solid', color: C.crimsonSoft }, stroke: { color: '#E7B26B', width: 2 }, shadow: darkShadow }),
      icon({ id: `${cfg.id}-mission-icon`, name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'target', color: C.amber, strokeWidth: 2.1, background: { type: 'solid', color: '#5E1215' }, radius: 16 }),
      t({ id: `${cfg.id}-mission-title`, name: '章节任务标题', x: 104, y: 32, width: 560, height: 48, text: '本关目标 · 急救三件事', style: { fontSize: 29, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${cfg.id}-mission-body`, name: '章节任务正文', x: 34, y: 104, width: 652, height: 216, text: cfg.missions, style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: `${cfg.id}-mission`, name: '本关任务卡', x: 1060, y: 296, width: 720, height: 344 },
  );

  // 三枚关键词标签
  const tags = cfg.tags.slice(0, 3).map((label, i) =>
    t({
      id: `${cfg.id}-tag-${i + 1}`, name: `章节关键词 · ${label}`,
      x: 1060 + i * 248, y: 672, width: 224, height: 56, text: label,
      background: { type: 'solid', color: '#8E2A2C' }, radius: 28, padding: 4,
      style: { fontSize: 20, fontWeight: 600, color: C.amberLight, align: 'center', valign: 'middle', wrap: false },
    }),
  );

  // 三个可点击热点
  const hsList = cfg.hotspots.slice(0, 3).map((spec, i) => {
    const node = hotspot({
      id: spec.id, name: `热点 · ${spec.label}`, x: 148 + i * 272, y: 752, width: 48, height: 48,
      label: spec.label, labelColor: C.onDark, labelPosition: 'right', color: spec.color, pulse: true, tipWidth: 330,
      tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });

  // 主 / 次按钮
  const cta = amberBtn({ id: `${cfg.id}-cta`, name: `开始本关：${cfg.cta.label}按钮`, label: cfg.cta.label, x: 120, y: 852, width: 400, height: 68, icon: 'arrowRight', iconPosition: 'right', fontSize: 26 });
  const ctaPress = pressClip(cta, '章节主按钮按压反馈');
  interact(cta, 'click', [act.goto(cfg.cta.pageId)]);
  interact(cta, 'pressDown', [act.play(cta.id, ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop(cta.id, ctaPress.id, true)]);
  clickPop(cta);
  const skip = btn({
    id: `${cfg.id}-skip`, name: `跳过直达：${cfg.skip.label}按钮`, label: cfg.skip.label, x: 546, y: 858, width: 330, height: 56,
    icon: 'chevronRight', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#8E2A2C', hoverBackground: '#A8363A', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 28, borderColor: '#E7B26B', borderWidth: 2, paddingX: 18 },
  });
  interact(skip, 'click', [act.goto(cfg.skip.pageId)]);
  clickPop(skip);

  const hint = t({
    id: `${cfg.id}-hint`, name: '章节操作提示', x: 900, y: 870, width: 820, height: 34,
    text: cfg.hint ?? '点击左下三个圆形热点先看一眼重点，再选一条路线出发。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const foot = footer(`${cfg.id}-footer`, cfg.pageIndex, `第 ${Number(cfg.chapterIndex)} 站 · ${cfg.title}（章节过场）`, C.onDarkMuted);

  add(p, halo, ring, decoIcon, kick, num, bigIndex, title, ruleLine, subtitle, desc, mission, ...tags, ...hsList, cta, skip, hint, foot);

  // 入场节奏与循环装饰
  startLoop(halo, 'pulseLoop', 0, 5600);
  startLoop(decoIcon, 'float', 260, 6400);
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 100, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 180, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 360, duration: 500 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 320, duration: 640 });
  tags.forEach((tag, i) => animate(tag, 'pop', { startMode: 'delay', delay: 640 + i * 70, duration: 420 }));
  hsList.forEach((hs, i) => animate(hs, 'pop', { startMode: 'delay', delay: 700 + i * 60 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 780 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: cfg.desc + ' 这一关有三件小事：' + cfg.missions.replace(/[①②③]/g, '').replace(/\n/g, '；') + '。先点左下三个圆形热点，各读一句要点；再点击「' + cfg.cta.label + '」按顺序学习，或者点右边的「' + cfg.skip.label + '」直接挑战。',
    goal: `明确第 ${Number(cfg.chapterIndex)} 站「${cfg.title}」的学习任务与关键要点（${cfg.subtitle}）。`,
    points: cfg.missions.split('\n').map((line) => line.trim()),
    question: `进入「${cfg.title}」之前，你觉得这一步最容易出错的地方是什么？`,
    answer: '多数同学会忽略环境安全与呼救顺序；记住先确认安全、再判断与呼救，所有操作都要贴着标准流程做。',
    operation: `点击左下三个圆形热点查看关键词提示；点击「${cfg.cta.label}」进入下一页，或点击「${cfg.skip.label}」直接跳到对应内容；按 F 切换全屏。`,
    transition: `内容已经就位，我们出发进入第 ${Number(cfg.chapterIndex)} 站的第一页。`,
  });
  return p;
}

// ---------------------------------------------------------------- 03 生死时速：黄金 4 分钟

function buildGoldenPage(): Page {
  const p = page('fa-golden', '生死时速：黄金 4 分钟', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-gd-kicker', '01 / 认识急救 · GOLDEN 4 MINUTES');
  const num = pageNum('fa-gd-num', 3);
  const title = pageTitle('fa-gd-title', '生死时速：为什么是黄金 4 分钟？');
  const sub = pageSub('fa-gd-sub', '心脏骤停后每延迟 1 分钟，存活率大约下降 7%–10%；4 分钟内开始有效施救，结果完全不同。');

  // 左：时间窗柱状图与三枚数据卡
  const survivalChart = chart({
    id: 'fa-gd-chart', name: '倒地后时间与相对存活率柱状图',
    x: 120, y: 274, width: 860, height: 370,
    chartType: 'bar',
    title: '倒地后开始救援的时间与相对存活率（以倒地时为 100%）',
    categories: ['0 分钟', '1 分钟', '2 分钟', '3 分钟', '4 分钟', '5 分钟'],
    series: [{ name: '相对存活率', values: [100, 92, 84, 76, 68, 60], color: C.crimson }],
    options: { ...lightChartBase, yMax: 110, valueSuffix: '%', titleSize: 21, fontSize: 16 },
    shadow: cardShadow,
  });

  const hsSpecs = [
    { id: 'fa-gd-hs-1', label: '0–4 分钟', tip: '黄金 4 分钟：脑细胞尚能耐受缺氧，立即胸外按压并使用 AED，存活率最高。', color: C.crimson },
    { id: 'fa-gd-hs-2', label: '4–6 分钟', tip: '4–6 分钟：脑细胞开始出现不可逆损伤；仍要坚持高质量按压，等待 AED 与急救人员。', color: C.amber },
    { id: 'fa-gd-hs-3', label: '6–10 分钟', tip: '6–10 分钟：心肌与脑损伤持续加重，抢救难度陡增；早一分钟按压就多一分希望。', color: C.coral },
  ];
  const hsList = hsSpecs.map((spec, i) => {
    const node = hotspot({
      id: spec.id, name: `时间窗热点 · ${spec.label}`, x: 160 + i * 280, y: 650, width: 46, height: 46,
      label: spec.label, labelColor: C.crimsonDeep, labelPosition: 'right', color: spec.color, pulse: true, tipWidth: 260, tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });

  const stat1 = cardText({
    id: 'fa-gd-stat-1', name: '数据卡 · 黄金 4 分钟', x: 120, y: 710, width: 268, height: 104,
    text: '4 分钟\n黄金抢救时间\n越早施救，存活率越高', bg: C.crimsonDeep, color: C.onDark, fontSize: 21, align: 'center', lineHeight: 1.32, padding: 10, radius: 20, weight: 600,
  });
  const stat2 = cardText({
    id: 'fa-gd-stat-2', name: '数据卡 · 每分钟下降', x: 404, y: 710, width: 268, height: 104,
    text: '7%–10%\n每延迟 1 分钟\n存活率下降约 7%–10%', bg: C.amber, color: '#40160A', fontSize: 21, align: 'center', lineHeight: 1.32, padding: 10, radius: 20, weight: 700,
  });
  const stat3 = cardText({
    id: 'fa-gd-stat-3', name: '数据卡 · 旁观者施救', x: 688, y: 710, width: 292, height: 104,
    text: '2–3 倍\n旁观者立即 CPR\n生存率可提高约 2–3 倍', bg: C.tealPale, color: C.tealDeep, fontSize: 21, align: 'center', lineHeight: 1.32, padding: 10, radius: 20, weight: 700,
  });

  const progressLabel = t({
    id: 'fa-gd-progress-label', name: '时间轴占比说明', x: 120, y: 826, width: 860, height: 28,
    text: '黄金 4 分钟窗口：约占 10 分钟救援时间轴的 40%（示意：按每分钟约下降 8% 估算）',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const goldProgress = progress({
    id: 'fa-gd-progress', name: '黄金 4 分钟时间占比进度条', x: 120, y: 858, width: 520, height: 22,
    value: 40, orientation: 'horizontal', trackColor: C.track, fillColor: C.crimson, fillColor2: C.amber,
    radius: 11, showLabel: true, labelColor: C.body, fontSize: 16, labelPosition: 'right',
  });

  // 右：时间窗表格与翻转卡
  const windowTable = table({
    id: 'fa-gd-table', name: '心脏骤停时间窗与损伤表格', x: 1030, y: 274, width: 750, height: 292,
    columns: ['时间窗', '大脑与心脏的变化', '可逆性'],
    rows: [
      ['0–4 分钟', '脑细胞尚可耐受缺氧，立即 CPR 存活率最高', '高'],
      ['4–6 分钟', '脑细胞开始出现不可逆损伤', '明显下降'],
      ['6–10 分钟', '心肌与脑损伤加重，抢救难度陡增', '低'],
      ['10 分钟以上', '脑损伤多不可逆，存活率极低', '极低'],
    ],
    columnWeights: [0.95, 2.5, 0.65],
    style: { headerBg: C.crimson, headerColor: C.onDark, rowBg: '#FFFFFF', altRowBg: '#FBF1E6', borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 17, headerFontSize: 18, paddingX: 14, rowHeight: 52, headerHeight: 52, radius: 18, align: 'left' },
    shadow: cardShadow,
  });

  const flipTime = flip({
    id: 'fa-gd-flip-1', name: '时间就是心肌翻转卡', x: 1030, y: 584, width: 364, height: 232,
    radius: 22, titleSize: 24, bodySize: 17, hint: '点击翻转查看原因',
    front: { title: '时间就是心肌', body: '每延迟 1 分钟除颤，存活率下降约 7%–10%；等待越久，损伤越难挽回。', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '为什么要快', body: '脑细胞对缺氧最敏感，4 分钟后开始出现不可逆损伤；越早按压，越能保住大脑。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const flipBystander = flip({
    id: 'fa-gd-flip-2', name: '旁观者施救翻转卡', x: 1416, y: 584, width: 364, height: 232,
    radius: 22, titleSize: 24, bodySize: 17, hint: '点击翻转查看结局',
    front: { title: '别等救护车', body: '救护车到达前，现场的人就是唯一的救援力量，按压不能停。', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '旁观者能改变结局', body: '目击者立即 CPR 并尽早使用 AED，可使生存率提高约 2–3 倍。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  interact(flipTime, 'doubleClick', [act.audio('fa-audio-chime', false)]);
  interact(flipBystander, 'doubleClick', [act.audio('fa-audio-click', false)]);

  const tipBtn = ghostBtn({ id: 'fa-gd-tip-btn', name: '记忆口诀按钮', label: '记忆口诀', x: 1030, y: 832, width: 220, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tipText = tipPill('fa-gd-tip', '黄金 4 分钟口诀', 1266, 826, 514, 64, '口诀：一看二叫三按压，四取 AED 不等它——4 分钟内动手，就多一分生机。', 18);

  const { prev, cta } = nav('fa-gd', '下一站：急救生存链', 'fa-chain');
  const foot = footer('fa-gd-footer', 3, '生死时速：黄金 4 分钟');

  add(
    p, kick, num, title, sub,
    survivalChart, ...hsList, stat1, stat2, stat3, progressLabel, goldProgress,
    windowTable, flipTime, flipBystander, tipBtn, tipText,
    prev, cta, foot,
  );

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(survivalChart, 'chartReveal', { startMode: 'delay', delay: 200, duration: 1100 });
  animate(windowTable, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(flipTime, 'slideInRight', { startMode: 'delay', delay: 380, duration: 560 });
  animate(flipBystander, 'slideInRight', { startMode: 'delay', delay: 460, duration: 560 });
  hsList.forEach((hs, i) => animate(hs, 'pop', { startMode: 'delay', delay: 640 + i * 60 }));
  animate(stat1, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(stat2, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(stat3, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(goldProgress, 'barFill', { startMode: 'delay', delay: 700, duration: 1100 });
  animate(tipBtn, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 920 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 960 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 990, duration: 420 });

  wireTipButton(tipBtn, 'fa-gd-tip', 'fa-audio-click');
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-gd-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-gd-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '先看左边的柱状图：把倒地那一刻的存活率当作 100%，此后每延迟 1 分钟再开始有效施救，相对存活率大约下降 7%–10%。也就是说，4 分钟是脑细胞还能“撑住”的关键窗口。请三位同学分别点击图表下方的“0–4 分钟”“4–6 分钟”“6–10 分钟”热点，各读一句提示。再看右边的表格：0–4 分钟脑细胞尚可耐受缺氧；4–6 分钟开始出现不可逆损伤；6–10 分钟抢救难度陡增；10 分钟以上存活率极低。翻一翻两张翻转卡，记住两句话：时间就是心肌；救护车到达前，现场的人就是唯一的救援力量。',
    goal: '用时间窗数据说明黄金 4 分钟的意义，理解“越早按压、越早除颤、存活率越高”的因果。',
    points: [
      '以倒地时为 100% 基准，每延迟 1 分钟开始救援，相对存活率下降约 7%–10%。',
      '0–4 分钟是抢救黄金窗口：脑细胞尚可耐受缺氧，立即 CPR 存活率最高。',
      '4 分钟后脑细胞开始不可逆损伤；6–10 分钟抢救难度陡增，10 分钟以上存活率极低。',
      '目击者立即 CPR 并尽早使用 AED，可使生存率提高约 2–3 倍。',
    ],
    question: '为什么说“黄金 4 分钟”一过，抢救难度就明显增加？',
    answer: '因为脑细胞对缺氧最敏感，约 4 分钟后开始出现不可逆损伤；时间越久，受损的脑细胞越多，即使心跳恢复也可能留下严重后遗症。',
    operation: '点击图表下方三个热点查看不同时间窗的提示；点击两张翻转卡翻面查看原因；点击「记忆口诀」或按 H 键切换口诀提示条；按 F 切换全屏。',
    transition: '知道了“为什么快”，下一站我们看看“靠谁救”——急救生存链由哪六环组成。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 急救生存链

function buildChainPage(): Page {
  const p = page('fa-chain', '急救生存链六环', { type: 'gradient', color: C.paper, color2: '#F8EEE0', angle: 160 });

  const kick = kicker('fa-chn-kicker', '01 / 认识急救 · CHAIN OF SURVIVAL');
  const num = pageNum('fa-chn-num', 4);
  const title = pageTitle('fa-chn-title', '急救生存链：六环相扣，缺一不可');
  const sub = pageSub('fa-chn-sub', '从识别到康复，每一环都在和死神抢时间。点击上方步骤条，看看每一环由谁完成、要做什么。');

  const chainStep = stepper({
    id: 'fa-chn-stepper', name: '急救生存链六环步骤条',
    x: 120, y: 280, width: 1680, height: 184,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'fa_chain_step',
    steps: [
      { id: 'fa-chn-st-1', title: '识别与呼救', desc: '确认安全，判断意识与呼吸', icon: 'eye' },
      { id: 'fa-chn-st-2', title: '立即 CPR', desc: '胸外按压，按压通气 30 : 2', icon: 'heart' },
      { id: 'fa-chn-st-3', title: '快速除颤', desc: 'AED 到场，尽早贴片放电', icon: 'zap' },
      { id: 'fa-chn-st-4', title: '高级生命支持', desc: '急救人员接手，专业处置', icon: 'users' },
      { id: 'fa-chn-st-5', title: '综合救治', desc: '院内监护与病因治疗', icon: 'shield' },
      { id: 'fa-chn-st-6', title: '康复随访', desc: '功能康复与长期随访', icon: 'flag' },
    ],
    style: { accent: C.crimson, doneColor: C.teal, lineColor: '#E4D5C4', titleColor: C.crimsonDeep, descColor: C.body, cardBg: '#FFFFFF', borderColor: C.rule, titleSize: 21, descSize: 15, radius: 18 },
    shadow: cardShadow,
  });
  interact(chainStep, 'doubleClick', [act.audio('fa-audio-chime', false)]);

  const stepReadout = t({
    id: 'fa-chn-readout', name: '当前环节动态解读', x: 120, y: 486, width: 1680, height: 48,
    text: `{{fa_chain_step == "0" ? "第 1 环 识别与呼救：确认现场安全，判断意识与呼吸，拨打 120 并取来 AED" : fa_chain_step == "1" ? "第 2 环 立即 CPR：立即胸外按压，按压与人工呼吸 30 : 2，尽量减少中断" : fa_chain_step == "2" ? "第 3 环 快速除颤：AED 到场后开机贴片，语音提示放电时所有人离开" : fa_chain_step == "3" ? "第 4 环 高级生命支持：急救人员接手，建立气道与静脉通路" : fa_chain_step == "4" ? "第 5 环 综合救治：院内监护、病因治疗与体温管理" : "第 6 环 康复随访：神经与心脏功能康复、心理支持与定期随访"}}`,
    background: { type: 'solid', color: '#FFF6E5' }, radius: 16, padding: 4,
    style: { fontSize: 23, fontWeight: 600, color: C.crimsonDeep, align: 'center', valign: 'middle', wrap: false },
  });

  const publicCard = cardText({
    id: 'fa-chn-public', name: '公众版生存链卡片', x: 120, y: 566, width: 500, height: 300,
    text: '公众版生存链 · 你也能做到\n① 早识别：拍肩呼唤，观察胸廓 ≤ 10 秒\n② 早呼救：拨打 120，指定人取 AED\n③ 早 CPR：立即按压，按压通气 30 : 2\n④ 早除颤：AED 到场，尽早贴片放电',
    bg: C.card, color: C.body, fontSize: 22, lineHeight: 1.85, padding: 26, radius: 24, weight: 500,
  });

  const chainTabs = tabs({
    id: 'fa-chn-tabs', name: '院外与院内生存链标签页', x: 660, y: 566, width: 590, height: 300,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'fa-chn-tab-1', label: '院外生存链', title: '院外：第一目击者最关键', body: '从判断、呼救、旁观者 CPR 到 AED 除颤，每一环都依赖现场的人；超过 4 分钟才开始按压，存活率会大幅下降。', icon: 'home' },
      { id: 'fa-chn-tab-2', label: '院内生存链', title: '院内：团队协作接力', body: '急诊与 ICU 团队接手后，进行高级气道、药物与病因治疗，并开展目标体温管理与康复随访，把接力棒稳稳交到终点。', icon: 'shield' },
    ],
    style: { accent: C.crimson, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F4E8DA', activeTabColor: C.crimson, tabColor: C.muted, titleColor: C.crimsonDeep, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 19, titleSize: 24, tabSize: 19 },
  });
  interact(chainTabs, 'doubleClick', [act.audio('fa-audio-click', false)]);

  const soloFlip = flip({
    id: 'fa-chn-flip', name: '单人施救翻转卡', x: 1290, y: 566, width: 510, height: 300,
    radius: 24, titleSize: 26, bodySize: 18, hint: '点击翻转看单人施救要点',
    front: { title: '如果现场只有你一个人？', body: '先大声呼救引起周围注意，立即拨打 120 开免提，马上开始胸外按压；AED 送到后立即使用。', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '一个人也要坚持', body: '单人施救时以高质量按压为主；不要因为害怕做错而不敢开始，按压总比观望好。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  interact(soloFlip, 'doubleClick', [act.audio('fa-audio-chime', false)]);

  const tipBtn = ghostBtn({ id: 'fa-chn-tip-btn', name: '一句话记住生存链按钮', label: '一句话记住生存链', x: 120, y: 872, width: 300, height: 48, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tipText = tipPill('fa-chn-tip', '生存链记忆口诀', 436, 866, 900, 56, '口诀：叫—按—电—接—治—康，六环相扣，环环不能断！', 19);
  wireTipButton(tipBtn, 'fa-chn-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-chn', '下一站：现场评估', 'fa-assess');
  const foot = footer('fa-chn-footer', 4, '急救生存链六环');

  add(p, kick, num, title, sub, chainStep, stepReadout, publicCard, chainTabs, soloFlip, tipBtn, tipText, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(chainStep, 'riseIn', { startMode: 'delay', delay: 200, duration: 580 });
  animate(stepReadout, 'zoomIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(publicCard, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 580 });
  animate(chainTabs, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(soloFlip, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-chn-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-chn-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '急救不是一个人的事，而是一条链。请看上方六步：识别与呼救、立即 CPR、快速除颤、高级生命支持、综合救治、康复随访。请一位同学上来点击步骤条，从第一环点到第六环，下面的动态提示会同步解释每一环要做什么。对于现场第一目击者来说，最关键是前四环：早识别、早呼救、早 CPR、早 AED。中间两张标签页分别介绍院外和院内的接力：院外靠现场的人，院内靠专业团队。右边这张翻转卡回答一个常见的问题：如果现场只有你一个人怎么办？先大声呼救、开免提拨打 120，然后立即按压。',
    goal: '建立“急救是一条链”的整体认识，知道公众能参与的四个关键环节，以及每一环由谁完成。',
    points: [
      '急救生存链六环：识别与呼救 → 立即 CPR → 快速除颤 → 高级生命支持 → 综合救治 → 康复随访。',
      '公众版四环：早识别、早呼救、早 CPR、早除颤，缺一环都会明显降低存活率。',
      '院外靠第一目击者，院内靠急诊与 ICU 团队接力，谁都不能掉链子。',
      '现场只有一个人时：大声呼救、免提拨打 120，立即按压，AED 送到就用。',
    ],
    question: '如果现场有人只做了按压却没人去取 AED，生存链的哪一环断了？可能带来什么后果？',
    answer: '“快速除颤”这一环断了。室颤是心脏骤停最常见的早期心律，只有除颤才能恢复正常心律；每延迟 1 分钟除颤，存活率下降约 7%–10%。',
    operation: '点击上方六步步骤条切换环节，观察下方“当前环节动态解读”；点击中间标签页查看院外与院内生存链；点击右侧翻转卡查看单人施救要点；点击「一句话记住生存链」或按 H 键查看口诀。',
    transition: '第一环就是识别人到底怎么了。下一站我们进入现场评估：10 秒判断意识与呼吸。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 现场评估：10 秒判断

function buildAssessPage(): Page {
  const p = page('fa-assess', '现场评估：10 秒判断', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-as-kicker', '01 / 认识急救 · 10-SECOND CHECK');
  const num = pageNum('fa-as-num', 5);
  const title = pageTitle('fa-as-title', '现场评估：10 秒判断意识与呼吸');
  const sub = pageSub('fa-as-sub', '轻拍双肩、大声呼唤；同时用 5–10 秒看胸廓有没有起伏。无反应且无正常呼吸 → 立即开始 CPR 并让人拨打 120。');

  const assessStep = stepper({
    id: 'fa-as-stepper', name: '现场评估四步步骤条',
    x: 120, y: 280, width: 1680, height: 150,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'fa_assess_step',
    steps: [
      { id: 'fa-as-st-1', title: '确认现场安全', desc: '环顾四周，排除车辆、火源与触电危险', icon: 'shield' },
      { id: 'fa-as-st-2', title: '轻拍双肩呼唤', desc: '拍双肩、大声喊“你怎么了？”', icon: 'bell' },
      { id: 'fa-as-st-3', title: '看胸廓 5–10 秒', desc: '无反应、无正常呼吸或仅濒死喘息', icon: 'eye' },
      { id: 'fa-as-st-4', title: '呼救并取 AED', desc: '拨打 120，指定人取最近 AED', icon: 'send' },
    ],
    style: { accent: C.crimson, doneColor: C.teal, lineColor: '#E4D5C4', titleColor: C.crimsonDeep, descColor: C.body, cardBg: '#FFFFFF', borderColor: C.rule, titleSize: 20, descSize: 15, radius: 18 },
    shadow: cardShadow,
  });
  interact(assessStep, 'doubleClick', [act.audio('fa-audio-chime', false)]);

  const stepHint = t({
    id: 'fa-as-step-hint', name: '步骤条提示', x: 120, y: 440, width: 700, height: 30,
    text: '点击步骤条查看四步流程；10 秒判断可以用左侧计时器练习。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  // 左：计时器与翻转卡
  const breathTimer = timer({
    id: 'fa-as-timer', name: '10 秒呼吸判断倒计时', x: 120, y: 480, width: 370, height: 150,
    mode: 'countdown', duration: 10, autoStart: false, showControls: true, finishedText: '10 秒到！无呼吸 → 立即按压',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.crimson, fontSize: 36, radius: 22 },
    shadow: cardShadow,
  });
  const timerHint = t({
    id: 'fa-as-timer-hint', name: '计时器操作提示', x: 120, y: 638, width: 370, height: 34,
    text: '点击计时器上的 ▶，开始 10 秒呼吸判断',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle' },
  });
  const gaspFlip = flip({
    id: 'fa-as-flip', name: '濒死喘息翻转卡', x: 120, y: 688, width: 370, height: 210,
    radius: 22, titleSize: 23, bodySize: 16, hint: '点击翻转查看答案',
    front: { title: '濒死喘息算正常呼吸吗？', body: '只有叹气样、抽泣样的喘息，看起来像在呼吸……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '不算！按无呼吸处理', body: '濒死喘息是心脏骤停的信号，不要犹豫，立即开始胸外按压并呼救。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  interact(gaspFlip, 'doubleClick', [act.audio('fa-audio-click', false)]);

  // 右：计分选择题
  const assessQuiz = quiz({
    id: 'fa-as-quiz', name: '10 秒判断随堂选择题',
    x: 530, y: 480, width: 1270, height: 408,
    prefix: '',
    question: '轻拍双肩、大声呼唤都没有反应，接下来最正确的做法是？',
    options: [
      { id: 'fa-as-opt-a', text: '立即用力摇晃患者，并喂几口水', correct: false },
      { id: 'fa-as-opt-b', text: '观察胸廓起伏 5–10 秒，同时让人拨打 120 并取来 AED', correct: true },
      { id: 'fa-as-opt-c', text: '先等救护车到达，再一起判断', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_assess_quiz',
    explanation: '判断意识与呼吸要在 10 秒内完成：无反应、无正常呼吸或只有濒死喘息，就按心脏骤停处理，立即开始胸外按压并呼救取 AED。',
    correctText: '判断正确！10 秒内识别并呼救，是生存链的第一环。',
    wrongText: '再想想：拍肩无反应之后，应该先观察什么、同时安排什么？',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });

  const { prev, cta } = nav('fa-as', '下一站：识别与呼救', 'fa-ch2');
  const foot = footer('fa-as-footer', 5, '现场评估：10 秒判断');

  add(p, kick, num, title, sub, assessStep, stepHint, breathTimer, timerHint, gaspFlip, assessQuiz, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(assessStep, 'riseIn', { startMode: 'delay', delay: 200, duration: 560 });
  animate(stepHint, 'fadeIn', { startMode: 'delay', delay: 340 });
  animate(assessQuiz, 'slideInRight', { startMode: 'delay', delay: 340, duration: 620 });
  animate(breathTimer, 'zoomIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(gaspFlip, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '到达现场，第一件事不是冲上去按压，而是先确认安全：车辆、火源、漏电都要先排除。然后走到患者身边，轻拍双肩、在耳边大声喊“你怎么了？”。没有反应，就立即观察胸廓起伏——用 5 到 10 秒，看有没有正常的呼吸，同时让旁边的人拨打 120、去取最近的 AED。这里有一个容易误判的地方：有的人会出现叹气样、抽泣样的“濒死喘息”，那不是正常呼吸，要按无呼吸处理。请大家点击左侧计时器的开始键，用 10 秒练习一次呼吸判断；再完成右边的选择题：正确答案是 B，观察胸廓 5–10 秒，同时呼救取 AED。',
    goal: '掌握现场评估四步：确认安全、轻拍呼唤、5–10 秒看呼吸、呼救取 AED；能识别濒死喘息。',
    points: [
      '先确认现场安全，排除车辆、火源与触电等二次伤害风险。',
      '轻拍双肩、大声呼唤判断意识；用 5–10 秒观察胸廓起伏判断呼吸。',
      '无反应且无正常呼吸（或仅有濒死喘息）→ 立即开始 CPR，并让人拨打 120、取 AED。',
      '濒死喘息不是正常呼吸，是心脏骤停的信号，不能因此犹豫。',
    ],
    question: '为什么判断呼吸只给 5–10 秒，而不是反复观察一分钟？',
    answer: '因为每多等一秒，脑细胞就多受一秒缺氧损伤；10 秒足够判断有没有正常呼吸，犹豫不决会错过黄金抢救时间。',
    operation: '点击上方四步步骤条查看评估流程；点击计时器 ▶ 开始 10 秒倒计时；点击翻转卡查看濒死喘息的知识；完成右侧计分选择题（3 次机会，答错会自动提示）。',
    transition: '确认无反应、无呼吸之后，最要紧的是呼救。下一站我们进入第二站：识别与呼救。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 正确拨打 120

function buildCallPage(): Page {
  const p = page('fa-call', '正确拨打 120', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-call-kicker', '02 / 识别与呼救 · CALL 120');
  const num = pageNum('fa-call-num', 7);
  const title = pageTitle('fa-call-title', '正确拨打 120：把关键信息一次说清');
  const sub = pageSub('fa-call-sub', '报警时别慌：说清地点、患者情况、人数与已做处置，留下联系方式；不要先挂电话，等接线员确认后再挂。');

  // 左：四空填空（计分）
  const callFill = fillBlank({
    id: 'fa-call-fill', name: '120 报警要点填空',
    x: 120, y: 280, width: 800, height: 410,
    prefix: '计分题 · 呼救报警',
    question: '请补全拨打 120 报警时的四个关键要素：',
    blanks: [
      { id: 'fa-call-blank-1', label: '① 急救电话：______', placeholder: '三位数字', answers: ['120'], width: 170 },
      { id: 'fa-call-blank-2', label: '② 说清 ______：街道、门牌、楼层与明显标志', placeholder: '如：详细地址', answers: ['地址', '详细地址', '具体地址', '地点', '位置'], width: 190 },
      { id: 'fa-call-blank-3', label: '③ 患者情况：无 ______、无正常呼吸', placeholder: '如：意识', answers: ['意识', '意识反应', '反应'], width: 170 },
      { id: 'fa-call-blank-4', label: '④ 派人到 ______ 引导急救车', placeholder: '如：路口', answers: ['路口', '门口', '校门口', '大门口', '路口处'], width: 170 },
    ],
    explanation: '拨打 120 说清：电话 120、详细地址、患者情况（意识与呼吸），并派人到路口引导急救车。',
    correctText: '报警四要素填对！地址越具体，救护车来得越快。',
    wrongText: '还有空没填对：电话 120、详细地址、意识、路口引导，再检查一下。',
    variableName: 'fa_call_fill',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, inputBg: '#FBF3E8', inputBorder: '#D9C2A8', focusColor: C.amber, accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 19, questionSize: 22, radius: 22 },
    shadow: cardShadow,
  });

  // 左下：120 报警话术模板代码块
  const scriptCode = codeBlock({
    id: 'fa-call-code', name: '120 报警话术模板代码块',
    x: 120, y: 704, width: 800, height: 196,
    language: 'plaintext', filename: '120 报警话术模板.txt', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [2, 3],
    code: [
      '您好，这里有人突然倒地！',
      '地址：XX 路 XX 号 3 楼大厅（门口有便利店）',
      '情况：约 50 岁男性，无意识、无正常呼吸',
      '已做：正在胸外按压，已派人取 AED',
      '电话：138****0000，我在门口接车',
    ].join('\n'),
    style: { background: '#2E1415', headerBg: '#4A0E10', headerColor: C.amberLight, textColor: '#F7E8DA', lineNumberColor: '#9A7770', accent: C.amber, fontSize: 13.5, lineHeight: 1.5, radius: 18, padding: 16 },
  });

  // 右上：现场三个动作拖拽排序（计分）
  const callSort = sortable({
    id: 'fa-call-sort', name: '现场呼救四步拖拽排序',
    x: 950, y: 280, width: 850, height: 400,
    prompt: '拖拽排序：把现场呼救的四个动作按正确顺序排好',
    items: [
      { id: 'fa-call-s1', text: '确认现场安全，轻拍双肩呼唤' },
      { id: 'fa-call-s2', text: '观察胸廓起伏 5–10 秒' },
      { id: 'fa-call-s3', text: '呼救：拨打 120 并取来 AED' },
      { id: 'fa-call-s4', text: '无正常呼吸，立即胸外按压' },
    ],
    correctOrder: ['fa-call-s1', 'fa-call-s2', 'fa-call-s3', 'fa-call-s4'],
    orientation: 'vertical', shuffle: true, variableName: 'fa_call_sort',
    explanation: '现场顺序：确认安全 → 判断意识与呼吸 → 呼救并取 AED → 立即开始胸外按压。',
    correctText: '顺序正确！确认安全 → 判断 → 呼救取 AED → 立即按压。',
    wrongText: '顺序还不对：先确认安全，再判断意识与呼吸，然后呼救取 AED，最后立即按压。',
    style: { promptColor: C.ink, itemBg: '#FFFFFF', itemBorder: C.rule, itemTextColor: C.ink, activeBg: '#FEF3C7', activeBorder: C.amber, correctColor: C.teal, wrongColor: C.coralDeep, accent: C.crimson, fontSize: 18, radius: 16 },
    shadow: cardShadow,
  });

  const recordText = t({
    id: 'fa-call-record', name: '课堂记录动态文本', x: 950, y: 692, width: 850, height: 34,
    text: '课堂记录：报警填空 {{fa_call_fill|待完成}} ｜ 流程排序 {{fa_call_sort|待检查}}',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const audioBtn = btn({
    id: 'fa-call-audio', name: '播放报警提示音按钮', x: 950, y: 738, width: 268, height: 52,
    label: '播放报警提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.crimson, hoverBackground: C.crimsonMid, textColor: C.onDark, fontSize: 19, fontWeight: 700, radius: 26, borderColor: C.crimson, borderWidth: 0, paddingX: 18 },
  });
  const audioClip = pressClip(audioBtn, '报警提示音按压反馈');
  interact(audioBtn, 'click', [act.audio('fa-audio-alert', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fa-audio-chime', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('fa-call-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('fa-call-tip', 'fade')]);
  interact(audioBtn, 'pressDown', [act.play('fa-call-audio', audioClip.id)]);
  interact(audioBtn, 'pressUp', [act.stop('fa-call-audio', audioClip.id, true)]);
  clickPop(audioBtn);

  const tipBtn = ghostBtn({ id: 'fa-call-tip-btn', name: '报警小贴士按钮', label: '报警小贴士', x: 1234, y: 738, width: 230, height: 52, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tipText = tipPill('fa-call-tip', '报警拨号小贴士', 950, 804, 850, 80, '小贴士：用“在哪里、什么情况、有几个人、已经做了什么、怎么联系你”五句话报警；开免提，等接线员说可以挂再挂。', 19);
  wireTipButton(tipBtn, 'fa-call-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-call', '下一站：分工与协作', 'fa-team');
  const foot = footer('fa-call-footer', 7, '正确拨打 120');

  add(p, kick, num, title, sub, callFill, scriptCode, callSort, recordText, audioBtn, tipBtn, tipText, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(callFill, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(callSort, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(scriptCode, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(recordText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(audioBtn, 'zoomIn', { startMode: 'delay', delay: 620, duration: 440 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-call-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-call-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '确认患者无反应、无正常呼吸，马上呼救。请同学们先完成左边的报警填空：① 急救电话填 120；② 说清地址，越具体越好，比如“教学楼 3 楼大厅，门口有便利店”；③ 说明患者情况，比如无意识、无呼吸；④ 派一个人到路口或大门口引导急救车。填好点「提交检查」，答对会显示绿色反馈。再看右上方：把现场四个动作拖成正确顺序——确认现场安全、轻拍双肩呼唤 → 观察胸廓 5–10 秒 → 呼救拨打 120 并取来 AED → 无正常呼吸立即胸外按压。下方的“课堂记录”会实时显示填空与排序的状态。最后一起读一读左下的 120 报警话术模板，点击「播放报警提示音」听一听警报。',
    goal: '能完整说出拨打 120 的报警要点，并掌握现场呼救与判断的正确先后顺序。',
    points: [
      '报警要说清：急救电话 120、详细地址、患者情况、已做处置与联系电话。',
      '地址要具体到街道、门牌、楼层与明显标志物，并到路口引导急救车。',
      '现场顺序：确认安全 → 判断意识与呼吸 → 呼救并取 AED → 立即胸外按压。',
      '报警后开免提、不要先挂断电话，按接线员提示做。',
    ],
    question: '为什么报警时要说“到路口引导急救车”？',
    answer: '急救人员对校园或小区内部不熟悉，路口有人接应能直接带路，省去寻找楼栋与楼层的时间，为抢救争取宝贵的每一分钟。',
    operation: '在左侧四空填空后点击「提交检查」；把右上四张卡片拖成正确顺序后点击「检查顺序」；点击「播放报警提示音」听警报，双击播放提示音；点击「报警小贴士」或按 H 键查看提示。',
    transition: '电话打完，救援力量正在路上。接下来，现场的人怎么分工协作？',
  });
  return p;
}

// ---------------------------------------------------------------- 08 呼救之后：分工与协作

function buildTeamPage(): Page {
  const p = page('fa-team', '呼救之后：分工协作', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-team-kicker', '02 / 识别与呼救 · TEAMWORK');
  const num = pageNum('fa-team-num', 8);
  const title = pageTitle('fa-team-title', '呼救之后：现场分工与协作');
  const sub = pageSub('fa-team-sub', '一个人很难完成整套急救：报警、取 AED、引导救护车、记录时间，都可以交给身边的人。');

  // 左：四个角色标签页
  const roleTabs = tabs({
    id: 'fa-team-tabs', name: '现场分工角色标签页', x: 120, y: 280, width: 720, height: 360,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'fa-team-tab-1', label: '报警员', title: '报警员：拨打 120', body: '说清地址、患者情况、人数与联系方式；开免提保持通话，按接线员提示操作。', icon: 'message' },
      { id: 'fa-team-tab-2', label: 'AED 员', title: 'AED 员：取来最近的 AED', body: '就近取 AED 并带到患者身边，开机后按语音提示贴片；顺手带回急救箱。', icon: 'zap' },
      { id: 'fa-team-tab-3', label: '引导员', title: '引导员：到路口接车', body: '到校门口或路口等候救护车，提前打开通道，为急救人员带路。', icon: 'flag' },
      { id: 'fa-team-tab-4', label: '记录员', title: '记录员：记下关键时间', body: '记下倒地时间、开始按压时间、AED 到达与放电时间，交接时告诉急救人员。', icon: 'clock' },
    ],
    style: { accent: C.crimson, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F4E8DA', activeTabColor: C.crimson, tabColor: C.muted, titleColor: C.crimsonDeep, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 23, tabSize: 18 },
    shadow: cardShadow,
  });
  interact(roleTabs, 'doubleClick', [act.audio('fa-audio-click', false)]);

  const roleTable = table({
    id: 'fa-team-table', name: '现场分工与关键口令表', x: 120, y: 660, width: 720, height: 236,
    columns: ['角色', '主要任务', '关键口令'],
    rows: [
      ['报警员', '拨打 120 并保持通话', '“我已拨打 120，开免提”'],
      ['AED 员', '取来 AED 并开机贴片', '“AED 到了，正在贴片”'],
      ['引导员', '到路口引导急救车', '“我去门口接车”'],
      ['记录员', '记录时间与处置过程', '“开始按压 10:05”'],
    ],
    columnWeights: [0.72, 1.3, 1.55],
    style: { headerBg: C.crimson, headerColor: C.onDark, rowBg: '#FFFFFF', altRowBg: '#FBF1E6', borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 15.5, headerFontSize: 17, paddingX: 12, rowHeight: 43, headerHeight: 46, radius: 18, align: 'left' },
    shadow: cardShadow,
  });

  // 右：情景分支决策
  const sceneBg = shape('roundRect', {
    id: 'fa-team-scene-bg', name: '情景决策底板', x: 880, y: 280, width: 920, height: 440, radius: 26,
    fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });
  const sceneBadge = t({
    id: 'fa-team-badge', name: '情景决策徽标', x: 908, y: 298, width: 290, height: 38,
    text: '情景决策 · 分工协作', background: { type: 'solid', color: C.amberPale }, radius: 19, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });
  const sceneQuestion = t({
    id: 'fa-team-question', name: '情景决策问题', x: 908, y: 346, width: 860, height: 66,
    text: '患者突然倒地，无意识、无呼吸。现场只有你和一位同事，应该怎么分工？',
    style: { fontSize: 24, fontWeight: 700, color: C.ink, lineHeight: 1.45, wrap: true },
  });
  const choiceDefs = [
    { key: 'a', id: 'fa-team-choice-a', label: '自己去找 AED', x: 906, w: 244, fb: 'fa-team-fb-a' },
    { key: 'b', id: 'fa-team-choice-b', label: '同事报警取 AED，我按压', x: 1168, w: 366, fb: 'fa-team-fb-b' },
    { key: 'c', id: 'fa-team-choice-c', label: '先喂水观察', x: 1552, w: 228, fb: 'fa-team-fb-c' },
  ];
  const choiceButtons = choiceDefs.map((def) => {
    const node = btn({
      id: def.id, name: `情景选择按钮 · ${def.label}`, x: def.x, y: 434, width: def.w, height: 60,
      label: def.label, icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: '#FFF6E5', hoverBackground: C.amberPale, textColor: C.crimsonDeep, fontSize: 19, fontWeight: 700, radius: 30, borderColor: '#E7C48A', borderWidth: 2, paddingX: 14 },
    });
    interact(node, 'click', [
      act.setVar('fa_team_choice', def.key),
      act.hide('fa-team-fb-a', 'fade'),
      act.hide('fa-team-fb-b', 'fade'),
      act.hide('fa-team-fb-c', 'fade'),
      act.show(def.fb, 'rise'),
      act.audio(def.key === 'b' ? 'fa-audio-success' : 'fa-audio-click', false),
    ]);
    clickPop(node);
    return node;
  });
  const choiceReadout = t({
    id: 'fa-team-readout', name: '当前选择动态文本', x: 908, y: 506, width: 860, height: 42,
    text: `{{fa_team_choice == "a" ? "你的选择：自己去找 AED" : fa_team_choice == "b" ? "你的选择：分工协作——同事报警取 AED，我立即按压" : fa_team_choice == "c" ? "你的选择：先喂水观察" : "尚未选择：点击上方一个方案，看看结果"}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.crimsonDeep, valign: 'middle' },
  });
  const fbTexts = [
    cardText({ id: 'fa-team-fb-a', name: '方案 A 反馈（初始隐藏）', x: 908, y: 556, width: 860, height: 80, text: '不推荐：离开患者去找 AED 会耽误按压。正确做法是先安排别人取 AED，自己立即开始胸外按压。', bg: C.amberPale, color: C.amberInk, fontSize: 19, padding: 14, radius: 16, lineHeight: 1.45, visible: false, weight: 600 }),
    cardText({ id: 'fa-team-fb-b', name: '方案 B 反馈（初始隐藏）', x: 908, y: 556, width: 860, height: 80, text: '正确！立即按压 + 同事呼救取 AED，是最优分工：按压不能停，AED 送到就用。', bg: C.tealPale, color: C.tealDeep, fontSize: 19, padding: 14, radius: 16, lineHeight: 1.45, visible: false, weight: 700 }),
    cardText({ id: 'fa-team-fb-c', name: '方案 C 反馈（初始隐藏）', x: 908, y: 556, width: 860, height: 80, text: '错误：无意识、无呼吸的患者不能喂水，会呛入气道。应立即呼救并开始胸外按压。', bg: C.coralPale, color: C.coralDeep, fontSize: 19, padding: 14, radius: 16, lineHeight: 1.45, visible: false, weight: 600 }),
  ];
  const resetChoice = ghostBtn({ id: 'fa-team-reset', name: '重新选择按钮', label: '重新选择', x: 908, y: 650, width: 190, height: 46, icon: 'refresh', iconPosition: 'left', fontSize: 18 });
  interact(resetChoice, 'click', [
    act.setVar('fa_team_choice', ''),
    act.hide('fa-team-fb-a', 'fade'),
    act.hide('fa-team-fb-b', 'fade'),
    act.hide('fa-team-fb-c', 'fade'),
    act.audio('fa-audio-click', false),
  ]);
  clickPop(resetChoice);

  const tipBtn = ghostBtn({ id: 'fa-team-tip-btn', name: '分工口令按钮', label: '记住分工口令', x: 880, y: 748, width: 240, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tipText = tipPill('fa-team-tip', '现场分工口令', 1136, 740, 664, 68, '口令：你报警、他取 AED、我按压、有人接车——各就各位，按压不停！', 19);
  wireTipButton(tipBtn, 'fa-team-tip', 'fa-audio-click');

  // 右下补充说明
  const teamNote = t({
    id: 'fa-team-note', name: '协作提示', x: 880, y: 820, width: 920, height: 66,
    text: '小提醒：每 2 分钟轮换一次按压者，避免疲劳导致按压变浅；换人时中断时间尽量不超过 10 秒。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const { prev, cta } = nav('fa-team', '下一关：呼救敲击挑战', 'fa-whack');
  const foot = footer('fa-team-footer', 8, '呼救之后：分工协作');

  add(p, kick, num, title, sub, roleTabs, roleTable, sceneBg, sceneBadge, sceneQuestion, ...choiceButtons, choiceReadout, ...fbTexts, resetChoice, tipBtn, tipText, teamNote, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(roleTabs, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 560 });
  animate(roleTable, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(sceneBg, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(sceneBadge, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(sceneQuestion, 'riseIn', { startMode: 'delay', delay: 420, duration: 500 });
  choiceButtons.forEach((b, i) => animate(b, 'zoomIn', { startMode: 'delay', delay: 460 + i * 60, duration: 440 }));
  animate(choiceReadout, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(resetChoice, 'riseIn', { startMode: 'delay', delay: 690 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(teamNote, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('fa_team_choice', ''),
    act.hide('fa-team-fb-a', 'none'),
    act.hide('fa-team-fb-b', 'none'),
    act.hide('fa-team-fb-c', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '拨打 120 之后，现场几个人怎么分工？看左上的四张角色卡：报警员负责拨打 120 并开免提；AED 员就近取来 AED，开机贴片；引导员到校门口或路口接救护车；记录员记下倒地、开始按压、AED 到达与放电的时间。下方表格给出了每个角色的关键口令，交接时要能一句话说清。现在看右边的情景：患者突然倒地，现场只有你和一位同事，你会选哪一个？请三位同学分别来点 A、B、C 三个按钮，看看反馈——正确答案是 B：同事报警取 AED，你立即开始按压。选错了也没关系，点「重新选择」再来一次。',
    goal: '理解现场分工的四种角色与关键口令，能在“只有两个人”的情景下做出正确分工决策。',
    points: [
      '四类分工：报警员、AED 员、引导员、记录员，口令清晰、交接顺畅。',
      '同时只有两个人时：一人报警取 AED，另一人立即胸外按压，按压不能停。',
      '每 2 分钟轮换按压者，换人中断尽量不超过 10 秒。',
      '记录关键时间（倒地、开始按压、AED 到达与放电），交接时告诉急救人员。',
    ],
    question: '为什么不能让正在按压的人自己跑去找 AED？',
    answer: '按压一旦中断，脑与心脏的血液灌注立刻下降；取 AED 可以交给身边的人，按压者应坚持“高质量、少中断”。',
    operation: '点击左侧四张角色标签页查看分工；点击右侧 A/B/C 三个方案按钮查看反馈；点击「重新选择」清空选择；点击「记住分工口令」或按 H 键查看口诀。',
    transition: '分工说清了，我们来玩一个小游戏检验：按压 5 个循环，一共要敲几只地鼠？',
  });
  return p;
}

// ---------------------------------------------------------------- 09 玩法① 呼救敲击：打地鼠计数

function buildWhackPage(): Page {
  const p = page('fa-whack', '玩法① 呼救敲击挑战', { type: 'gradient', color: C.paper, color2: '#F8E9D8', angle: 160 });

  const kick = kicker('fa-whack-kicker', '02 / 识别与呼救 · 玩法① 打地鼠计数');
  const num = pageNum('fa-whack-num', 9);
  const title = pageTitle('fa-whack-title', '玩法① 算一算：5 个循环要敲几只地鼠？');
  const sub = pageSub('fa-whack-sub', '每 1 个循环 = 按压 30 次 + 人工呼吸 2 次。完成 5 个循环，累计按压 30 × 5 = ? 次——按结果敲击对应数量的地鼠即可通关。');

  // 左：题面与计数面板
  const cardBg = shape('roundRect', { id: 'fa-wh-card-bg', name: '题面底板', x: 120, y: 280, width: 520, height: 616, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const badgeText = t({
    id: 'fa-wh-badge', name: '关卡徽标', x: 150, y: 300, width: 300, height: 38, text: '玩法闯关 · 打地鼠计数',
    background: { type: 'solid', color: C.amberPale }, radius: 19, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });
  const cycleText = t({
    id: 'fa-wh-cycle', name: '循环说明', x: 150, y: 350, width: 460, height: 56, text: '1 个循环 = 30 次按压 + 2 次人工呼吸',
    style: { fontSize: 21, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true },
  });
  const formulaText = t({
    id: 'fa-wh-formula', name: '算式题面', x: 150, y: 410, width: 460, height: 80, text: '30 × 5 = ?',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.crimson, align: 'center', valign: 'middle', lineHeight: 1.2 },
  });
  const askText = t({
    id: 'fa-wh-ask', name: '提问说明', x: 150, y: 494, width: 460, height: 56, text: '答案除以 30，就是需要敲击的地鼠只数——是几只？',
    style: { fontSize: 20, fontWeight: 500, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true },
  });
  const counter = t({
    id: 'fa-wh-counter', name: '已敲击动态计数', x: 150, y: 562, width: 460, height: 58,
    text: '已敲击 {{fa_whack_hits}} / 5 只',
    background: { type: 'solid', color: '#FFF6E5' }, radius: 16, padding: 4,
    style: { fontSize: 30, fontWeight: 800, color: C.crimson, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'fa-wh-state', name: '通关状态动态提示', x: 150, y: 630, width: 460, height: 36,
    text: `{{fa_whack_hits == "5" ? "达标！5 轮按压全部到位" : "继续敲，按压别超 5 轮"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.teal, align: 'center', valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'fa-wh-reset', name: '重新开始按钮', label: '重新开始', x: 150, y: 682, width: 210, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const tipBtn = ghostBtn({ id: 'fa-wh-tip-btn', name: '看提示按钮', label: '看提示', x: 374, y: 682, width: 200, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipText = t({
    id: 'fa-wh-tip', name: '配平提示（初始隐藏）', x: 150, y: 752, width: 460, height: 76, visible: false,
    text: '提示：5 个循环 × 每循环 30 次 = 150 次按压；150 ÷ 30 = 5，所以应敲 5 只地鼠。',
    padding: 12, radius: 16, background: { type: 'solid', color: C.amberPale },
    style: { fontSize: 17, fontWeight: 600, color: C.amberInk, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  // 右：打地鼠场地
  const boardBg = shape('roundRect', {
    id: 'fa-wh-board-bg', name: '地鼠场地底板', x: 680, y: 280, width: 1120, height: 616, radius: 32,
    fill: { type: 'linear', color: '#FBEFE0', color2: '#F2DCC3', angle: 155, opacity: 1 },
    stroke: { color: '#E3C49F', width: 2 }, shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'fa-wh-board-status', name: '场地动态计数', x: 860, y: 294, width: 760, height: 44,
    text: '已敲击 {{fa_whack_hits}} / 5 只 · 达标即通关',
    style: { fontSize: 26, fontWeight: 800, color: C.crimsonDeep, align: 'center', valign: 'middle' },
  });
  const boardDeco = icon({ id: 'fa-wh-board-deco', name: '场地装饰爱心', x: 1690, y: 292, width: 72, height: 72, icon: 'heart', color: '#D9A778', strokeWidth: 1.8, rotation: 12 });

  const molePositions = [
    { x: 800, y: 364 }, { x: 1140, y: 364 }, { x: 1480, y: 364 },
    { x: 800, y: 584 }, { x: 1140, y: 584 }, { x: 1480, y: 584 },
  ];
  const holeShapes: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    holeShapes.push(shape('ellipse', {
      id: `fa-wh-hole-${n}`, name: `地鼠洞 ${n}`, x: pos.x + 8, y: pos.y + 100, width: 224, height: 60,
      fill: { type: 'solid', color: '#8A5A3C' }, stroke: { color: '#5C3C24', width: 2 },
    }));
    moleButtons.push(btn({
      id: `fa-wh-mole-${n}`, name: `地鼠 ${n}`, x: pos.x, y: pos.y, width: 240, height: 128,
      label: `地鼠 ${n}`, icon: 'heart', iconPosition: 'left', hoverEffect: 'scale',
      style: { background: '#B98E63', hoverBackground: '#C99E72', textColor: '#FFF6E5', fontSize: 24, fontWeight: 700, radius: 44, borderColor: '#7A5233', borderWidth: 3, paddingX: 16 },
    }));
  });

  const winBanner = banner({
    id: 'fa-wh-win', name: '通关成功横幅', x: 880, y: 500, width: 720, height: 122,
    iconName: 'trophy', accent: C.tealDeep, bg: '#E8F8EF', stroke: '#34D399',
    title: '通关成功！5 轮按压全达标', body: '30 × 5 = 150 次按压，150 ÷ 30 = 5 只——5 个循环的按压目标完成！',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const sparkEffect = effect({
    id: 'fa-wh-spark', name: '敲击星光特效', x: 680, y: 280, width: 1120, height: 616,
    kind: 'sparkles', colors: [C.amber, '#FDBA74', '#FFF8EC'], count: 16, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });
  const confettiEffect = effect({
    id: 'fa-wh-confetti', name: '通关彩带特效', x: 680, y: 280, width: 1120, height: 616,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, '#FFF8EC', '#FDBA74'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 每只地鼠：点击 → 计数 +1 并缩回洞中；敲满 5 只 → 通关横幅 + 彩带；已达标后再点则摇晃提醒
  moleButtons.forEach((mole) => {
    const shakeClip = animate(mole, 'shake', { trigger: 'click' });
    interact(mole, 'click', [
      act.audio('fa-audio-click', false),
      act.branch(when('fa_whack_hits', 'lt', '5'), [
        act.addVar('fa_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('fa-wh-spark', 'none'),
        act.branch(when('fa_whack_hits', 'gte', '5'), [
          act.show('fa-wh-win', 'pop'),
          act.show('fa-wh-confetti', 'none'),
          act.audio('fa-audio-success', false),
        ], []),
      ], [
        act.play(mole.id, shakeClip.id),
      ]),
    ]);
  });

  const resetWhack = (): Action[] => [
    act.audio('fa-audio-click', false),
    act.setVar('fa_whack_hits', '0'),
    act.hide('fa-wh-win', 'fade'),
    act.hide('fa-wh-spark', 'none'),
    act.hide('fa-wh-confetti', 'none'),
    act.hide('fa-wh-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetWhack());
  clickPop(resetBtn);
  wireTipButton(tipBtn, 'fa-wh-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-wh', '下一站：心肺复苏', 'fa-ch3', { ctaWidth: 360 });
  const boardHint = t({
    id: 'fa-wh-board-hint', name: '玩法提示', x: 760, y: 828, width: 960, height: 34,
    text: '按压 5 轮即通关；点「重新开始」会清空计数并让地鼠全部回洞，按 R 也可以重置。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, align: 'center', valign: 'middle' },
  });
  const foot = footer('fa-wh-footer', 9, '玩法① 呼救敲击挑战');

  add(
    p, kick, num, title, sub, cardBg, badgeText, cycleText, formulaText, askText, counter, stateText, resetBtn, tipBtn, tipText,
    boardBg, boardStatus, boardDeco, ...holeShapes, ...moleButtons, winBanner, sparkEffect, confettiEffect, boardHint,
    prev, cta, foot,
  );

  interact(p, 'pageEnter', [
    act.setVar('fa_whack_hits', '0'),
    act.hide('fa-wh-win', 'none'),
    act.hide('fa-wh-spark', 'none'),
    act.hide('fa-wh-confetti', 'none'),
    act.hide('fa-wh-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', resetWhack(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(cardBg, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(badgeText, 'fadeIn', { startMode: 'delay', delay: 340 });
  animate(cycleText, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(formulaText, 'zoomIn', { startMode: 'delay', delay: 420 });
  animate(askText, 'fadeIn', { startMode: 'delay', delay: 480 });
  animate(counter, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 220, duration: 600 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(boardHint, 'fadeIn', { startMode: 'delay', delay: 780 });
  startLoop(boardDeco, 'sway', 320, 7000);
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 480 + i * 40, duration: 440 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '同学们，来玩一关“打地鼠计数”。左边给出了一个急救中的小算式：每 1 个循环 = 按压 30 次 + 人工呼吸 2 次；完成 5 个循环，累计按压次数是 30 × 5 = 150 次。规则是：答案除以 30，就是需要敲击的地鼠只数——150 ÷ 30 = 5，所以答案是 5，应该敲 5 只地鼠。请一位同学上来点击右侧的地鼠，每敲一只，题面下方的“已敲击 x / 5 只”就会加 1；敲满 5 只时会出现通关横幅并撒下彩带。没想清楚可以先点「看提示」，想重新挑战就点「重新开始」或按 R 键。已经达标后再敲地鼠只会摇晃提醒，不会扣分。',
    goal: '通过“算一算、敲一敲”的小游戏巩固“1 个循环 = 30 次按压 + 2 次人工呼吸”的数量关系，算出 5 个循环共 150 次按压。',
    points: [
      '1 个循环 = 30 次胸外按压 + 2 次人工呼吸。',
      '5 个循环的按压总数：30 × 5 = 150 次；每只地鼠代表 30 次，150 ÷ 30 = 5 只。',
      '规则：答案等于几就敲几只地鼠；动态计数实时显示“已敲击 x / 5 只”。',
      '达到目标触发通关横幅与彩带；点「重新开始」或按 R 重玩。',
    ],
    question: '如果改成完成 8 个循环，要敲几只地鼠？总按压次数是多少？',
    answer: '8 × 30 = 240 次按压；240 ÷ 30 = 8 只。循环越多，按压次数越多，所以高质量按压要尽量不间断。',
    operation: '点击右侧 6 只地鼠中的任意一只敲击，左侧“已敲击 x / 5 只”和场地顶部计数同步更新；点「看提示」查看算式提示；点「重新开始」或按 R 重置；按 F 切换全屏。',
    transition: '算清了按压次数，下一站进入心肺复苏的核心：胸外按压到底怎么做才算标准？',
  });
  return p;
}

// ---------------------------------------------------------------- 11 胸外按压要领

function buildCompressPage(): Page {
  const p = page('fa-compress', '胸外按压要领', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-cp-kicker', '03 / 心肺复苏 · HIGH-QUALITY CPR');
  const num = pageNum('fa-cp-num', 11);
  const title = pageTitle('fa-cp-title', '胸外按压要领：位置对、压得深、按得快、回弹够');
  const sub = pageSub('fa-cp-sub', '掌根放在胸骨下半部（两乳头连线中点），垂直下压 5–6 cm，频率 100–120 次/分，每次按压后让胸廓完全回弹。');

  // 左：原创按压示意图与四个部件热点
  const cprArt = img({
    id: 'fa-cp-art', name: '胸外按压位置示意插画', x: 120, y: 280, width: 760, height: 460,
    assetId: 'fa-asset-cpr', fit: 'contain', radius: 26, border: { color: '#FFFFFF', width: 0, opacity: 1 },
    alt: '胸外按压示意图：正面躯干上标出胸骨与两乳头连线，掌根叠放在两乳头连线中点的胸骨下半部，左侧双向箭头标注按压深度 5–6 cm，右侧卡片标注频率 100–120 次/分与回弹要求。',
    shadow: cardShadow,
  });
  const spotDefs = [
    { id: 'fa-cp-hs-1', label: '按压位置', x: 384, y: 514, pos: 'top' as const, color: C.crimson, tip: '掌根放在两乳头连线中点（胸骨下半部），双手交扣、手指抬起，避免压到肋骨与剑突。' },
    { id: 'fa-cp-hs-2', label: '按压深度', x: 228, y: 586, pos: 'left' as const, color: C.amber, tip: '成人按压深度 5–6 cm：太浅挤不出血流，太深容易造成肋骨骨折与内脏损伤。' },
    { id: 'fa-cp-hs-3', label: '按压频率', x: 584, y: 641, pos: 'right' as const, color: C.teal, tip: '频率 100–120 次/分，约每秒 2 次；保持节奏，尽量不中断。' },
    { id: 'fa-cp-hs-4', label: '胸廓回弹', x: 385, y: 662, pos: 'bottom' as const, color: C.coral, tip: '每次按压后让胸廓完全回弹，不要倚靠在患者胸口，保证心脏重新充盈。' },
  ];
  const spots = spotDefs.map((spec) => {
    const node = hotspot({
      id: spec.id, name: `按压要点热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 46, height: 46,
      label: spec.label, labelColor: C.crimsonDeep, labelPosition: spec.pos, color: spec.color, pulse: true, tipWidth: 286, tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });
  const compressMnemonic = cardText({
    id: 'fa-cp-mnemonic', name: '按压口诀卡片', x: 120, y: 760, width: 760, height: 84,
    text: '口诀：掌根放中点，双臂垂直压；5–6 厘米深，每秒约两次；回弹要完全，中断要最少。',
    bg: C.crimsonDeep, color: C.onDark, fontSize: 21, align: 'center', lineHeight: 1.5, padding: 16, radius: 20, weight: 600,
  });

  // 右：双滑块参数调校面板
  const panelBg = shape('roundRect', { id: 'fa-cp-panel-bg', name: '参数调校底板', x: 920, y: 280, width: 880, height: 380, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const panelTitle = t({
    id: 'fa-cp-panel-title', name: '参数调校标题', x: 950, y: 296, width: 820, height: 40,
    text: '按压质量调参：拖动两个滑块，再点「检查参数」',
    style: { fontSize: 22, fontWeight: 700, color: C.crimsonDeep, valign: 'middle' },
  });

  const depthSlider = slider({
    id: 'fa-cp-depth', name: '按压深度滑块', x: 950, y: 348, width: 540, height: 112,
    label: '按压深度', min: 3, max: 8, step: 0.5, value: 5, unit: 'cm', decimals: 1, showValue: true,
    variableName: 'fa_depth', syncFromVariable: true, targetMin: 5, targetMax: 6, targetLabel: '目标深度',
    trackColor: C.track, fillColor: C.crimson, thumbColor: C.amber, textColor: C.ink, fontSize: 20,
  });
  const rateSlider = slider({
    id: 'fa-cp-rate', name: '按压频率滑块', x: 950, y: 466, width: 540, height: 112,
    label: '按压频率', min: 60, max: 140, step: 5, value: 100, unit: '次/分', decimals: 0, showValue: true,
    variableName: 'fa_rate', syncFromVariable: true, targetMin: 100, targetMax: 120, targetLabel: '目标频率',
    trackColor: C.track, fillColor: C.teal, thumbColor: C.amber, textColor: C.ink, fontSize: 20,
  });

  const checkBtn = amberBtn({ id: 'fa-cp-check', name: '检查按压参数按钮', label: '检查参数', x: 1512, y: 356, width: 250, height: 56, icon: 'search', iconPosition: 'left', fontSize: 21 });
  const checkClip = pressClip(checkBtn, '检查参数按压反馈');
  const feedbackIds = ['fa-cp-fb-ok', 'fa-cp-fb-low', 'fa-cp-fb-high', 'fa-cp-fb-rate'];
  const hideAllFb = feedbackIds.map((id) => act.hide(id, 'none'));
  interact(checkBtn, 'click', [
    act.audio('fa-audio-click', false),
    ...hideAllFb,
    act.branch(when('fa_depth', 'lt', '5'), [
      act.show('fa-cp-fb-low', 'rise'),
      act.audio('fa-audio-alert', false),
    ], [
      act.branch(when('fa_depth', 'gt', '6'), [
        act.show('fa-cp-fb-high', 'rise'),
        act.audio('fa-audio-alert', false),
      ], [
        act.branch(when('fa_rate', 'lt', '100'), [
          act.show('fa-cp-fb-rate', 'rise'),
          act.audio('fa-audio-alert', false),
        ], [
          act.branch(when('fa_rate', 'gt', '120'), [
            act.show('fa-cp-fb-rate', 'rise'),
            act.audio('fa-audio-alert', false),
          ], [
            act.show('fa-cp-fb-ok', 'pop'),
            act.audio('fa-audio-success', false),
          ]),
        ]),
      ]),
    ]),
  ]);
  interact(checkBtn, 'pressDown', [act.play('fa-cp-check', checkClip.id)]);
  interact(checkBtn, 'pressUp', [act.stop('fa-cp-check', checkClip.id, true)]);
  clickPop(checkBtn);

  const standardBtn = ghostBtn({ id: 'fa-cp-standard', name: '标准参数提示按钮', label: '标准参数', x: 1512, y: 428, width: 250, height: 52, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const standardTip = tipPill('fa-cp-tip', '标准参数提示', 920, 776, 880, 78, '标准：成人按压深度 5–6 cm、频率 100–120 次/分；位置在两乳头连线中点；每次按压后胸廓完全回弹，中断不超过 10 秒。', 19);
  wireTipButton(standardBtn, 'fa-cp-tip', 'fa-audio-click');

  const readout = t({
    id: 'fa-cp-readout', name: '当前参数动态读数', x: 950, y: 592, width: 820, height: 44,
    text: '当前参数：深度 {{fa_depth}} cm · 频率 {{fa_rate}} 次/分（目标 5–6 cm、100–120 次/分）',
    style: { fontSize: 20, fontWeight: 600, color: C.crimsonDeep, valign: 'middle' },
  });

  const fbOk = cardText({ id: 'fa-cp-fb-ok', name: '达标反馈（初始隐藏）', x: 920, y: 678, width: 880, height: 82, text: '✓ 达标！深度 5–6 cm、频率 100–120 次/分；记得每次按压后让胸廓完全回弹，并尽量减少中断。', bg: C.tealPale, color: C.tealDeep, fontSize: 19, padding: 16, radius: 18, lineHeight: 1.45, visible: false, weight: 700 });
  const fbLow = cardText({ id: 'fa-cp-fb-low', name: '深度不足反馈（初始隐藏）', x: 920, y: 678, width: 880, height: 82, text: '深度不足：小于 5 cm 时心脏挤压不够，血流灌注不足。请加深到 5–6 cm，并保持垂直下压。', bg: C.amberPale, color: C.amberInk, fontSize: 19, padding: 16, radius: 18, lineHeight: 1.45, visible: false, weight: 600 });
  const fbHigh = cardText({ id: 'fa-cp-fb-high', name: '深度过大反馈（初始隐藏）', x: 920, y: 678, width: 880, height: 82, text: '压得太深：超过 6 cm 会增加肋骨骨折与内脏损伤风险。请把深度控制在 5–6 cm。', bg: C.coralPale, color: C.coralDeep, fontSize: 19, padding: 16, radius: 18, lineHeight: 1.45, visible: false, weight: 600 });
  const fbRate = cardText({ id: 'fa-cp-fb-rate', name: '频率异常反馈（初始隐藏）', x: 920, y: 678, width: 880, height: 82, text: '频率不在 100–120 次/分：过快胸廓来不及回弹，过慢灌注不足。请调到 100–120 次/分（约每秒 2 次）。', bg: C.amberPale, color: C.amberInk, fontSize: 19, padding: 16, radius: 18, lineHeight: 1.45, visible: false, weight: 600 });

  const { prev, cta } = nav('fa-cp', '下一站：按压质量实验室', 'fa-quality');
  const foot = footer('fa-cp-footer', 11, '胸外按压要领');

  add(p, kick, num, title, sub, cprArt, ...spots, compressMnemonic, panelBg, panelTitle, depthSlider, rateSlider, checkBtn, standardBtn, standardTip, readout, fbOk, fbLow, fbHigh, fbRate, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(cprArt, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  spots.forEach((s, i) => animate(s, 'pop', { startMode: 'delay', delay: 520 + i * 70, duration: 420 }));
  animate(compressMnemonic, 'riseIn', { startMode: 'delay', delay: 660, duration: 520 });
  animate(panelBg, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(panelTitle, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(depthSlider, 'riseIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(rateSlider, 'riseIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(standardBtn, 'riseIn', { startMode: 'delay', delay: 590, duration: 440 });
  animate(readout, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [
    ...feedbackIds.map((id) => act.hide(id, 'none')),
    act.hide('fa-cp-tip', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-cp-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-cp-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '胸外按压是心肺复苏的核心动作。请看左侧示意图：掌根放在两乳头连线中点，也就是胸骨下半部；双臂伸直，垂直向下压。请同学们依次点击图上的四个热点——按压位置、按压深度、按压频率、胸廓回弹——把四个要点读一遍。然后用右侧两个滑块做实验：拖动“按压深度”，再拖动“按压频率”，点「检查参数」看看反馈。深度小于 5 cm 会提示不足，大于 6 cm 会提示过深；频率要在 100–120 次/分之间。注意：每次按压后一定要让胸廓完全回弹，手不要倚着患者胸口。',
    goal: '掌握成人胸外按压的四要素：位置在胸骨下半部、深度 5–6 cm、频率 100–120 次/分、每次按压后胸廓完全回弹。',
    points: [
      '按压位置：两乳头连线中点的胸骨下半部，掌根着力、手指抬起。',
      '按压深度：成人 5–6 cm，过浅灌注不足，过深增加损伤风险。',
      '按压频率：100–120 次/分，约每秒 2 次。',
      '每次按压后让胸廓完全回弹，尽量减少中断时间（不超过 10 秒）。',
    ],
    question: '为什么按压后一定要让胸廓“完全回弹”？',
    answer: '胸廓回弹时胸腔内压力下降，心脏才能重新充盈、把血灌进去；要是手一直压着不回弹，心脏装不满血，下一次按压就挤不出多少血，等于白按。',
    operation: '点击示意图上的四个热点查看按压要点；拖动深度与频率滑块后点击「检查参数」，根据反馈调整到 5–6 cm、100–120 次/分；点击「标准参数」或按 H 键查看标准值提示。',
    transition: '知道了标准参数，下一站我们把不同年龄的按压参数摆在一起比较，再做一轮质量自检。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 按压质量实验室

function buildQualityPage(): Page {
  const p = page('fa-quality', '按压质量实验室', { type: 'gradient', color: C.paper, color2: '#F8EEE0', angle: 160 });

  const kick = kicker('fa-ql-kicker', '03 / 心肺复苏 · QUALITY LAB');
  const num = pageNum('fa-ql-num', 12);
  const title = pageTitle('fa-ql-title', '按压质量实验室：不同年龄怎么按？');
  const sub = pageSub('fa-ql-sub', '高质量 CPR 的五个指标：位置对、压得够深、频率达标、胸廓完全回弹、尽量减少中断；儿童与婴儿的参数略有不同。');

  const qualityTable = table({
    id: 'fa-ql-table', name: '成人与儿童婴儿按压参数对照表', x: 120, y: 280, width: 880, height: 236,
    columns: ['对象', '按压位置', '按压深度', '按压频率', '按压通气比'],
    rows: [
      ['成人', '胸骨下半部（两乳头连线中点）', '5–6 cm', '100–120 次/分', '30 : 2'],
      ['儿童（1 岁至青春期）', '胸骨下半部', '胸廓前后径 1/3（约 5 cm）', '100–120 次/分', '30 : 2（单人）'],
      ['婴儿（1 岁以下）', '两乳头连线中点正下方', '约 4 cm（胸廓 1/3）', '100–120 次/分', '30 : 2（单人）'],
    ],
    columnWeights: [1.5, 2.0, 2.0, 1.05, 1.1],
    style: { headerBg: C.crimson, headerColor: C.onDark, rowBg: '#FFFFFF', altRowBg: '#FBF1E6', borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 14.5, headerFontSize: 16, paddingX: 8, rowHeight: 56, headerHeight: 48, radius: 18, align: 'left' },
    shadow: cardShadow,
  });

  const flipDepth = flip({
    id: 'fa-ql-flip-1', name: '按压深度误区翻转卡', x: 120, y: 540, width: 280, height: 220,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻转',
    front: { title: '按得越深越有效？', body: '有人觉得用力按才有效，甚至压到很深……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '5–6 cm 刚刚好', body: '成人 5–6 cm；超过 6 cm 增加肋骨骨折与内脏损伤风险，过浅则灌注不足。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const flipRate = flip({
    id: 'fa-ql-flip-2', name: '按压频率误区翻转卡', x: 420, y: 540, width: 280, height: 220,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻转',
    front: { title: '按得越快越好？', body: '一口气按到 150 次/分，觉得效率更高……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '100–120 次/分', body: '约每秒 2 次，胸廓才有时间回弹充盈；过快等于白按。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const flipRecoil = flip({
    id: 'fa-ql-flip-3', name: '胸廓回弹误区翻转卡', x: 720, y: 540, width: 280, height: 220,
    radius: 22, titleSize: 22, bodySize: 15.5, hint: '点击翻转',
    front: { title: '累了可以倚着手？', body: '按压累了，靠在患者胸口休息一下……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '必须完全回弹', body: '不要倚靠胸壁，让胸廓每次完全回弹，保证心脏重新充盈。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  [flipDepth, flipRate, flipRecoil].forEach((card) => interact(card, 'doubleClick', [act.audio('fa-audio-click', false)]));

  const qualityMnemonic = cardText({
    id: 'fa-ql-mnemonic', name: '高质量 CPR 口诀卡', x: 120, y: 786, width: 880, height: 100,
    text: '高质量 CPR 口诀：中点、5–6、100–120、全回弹、少中断\n每 2 分钟轮换按压者，换人中断尽量不超过 10 秒。',
    bg: C.crimsonDeep, color: C.onDark, fontSize: 20, align: 'center', lineHeight: 1.65, padding: 16, radius: 22, weight: 600,
  });

  const qualityQuiz = quiz({
    id: 'fa-ql-quiz', name: '高质量 CPR 随堂选择题',
    x: 1030, y: 280, width: 770, height: 420,
    prefix: '',
    question: '关于高质量胸外按压，下列说法正确的是？',
    options: [
      { id: 'fa-ql-opt-a', text: '按压位置在剑突处，可以压得更深', correct: false },
      { id: 'fa-ql-opt-b', text: '按压后让胸廓充分回弹，尽量减少中断', correct: true },
      { id: 'fa-ql-opt-c', text: '按压频率越快越好，最好超过 140 次/分', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_quality_quiz',
    explanation: '高质量按压：位置在两乳头连线中点（胸骨下半部），成人深度 5–6 cm，频率 100–120 次/分，每次按压后胸廓充分回弹，并尽量减少中断。',
    correctText: '选对了！回弹与少中断，是高质量 CPR 的两个关键。',
    wrongText: '再想想：深度、频率、回弹与中断，哪个说法站得住脚？',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });

  const switchBtn = ghostBtn({ id: 'fa-ql-switch-btn', name: '换人小贴士按钮', label: '换人小贴士', x: 1030, y: 724, width: 230, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const switchTip = tipPill('fa-ql-tip', '换人小贴士', 1276, 716, 524, 90, '每 2 分钟轮换按压者；换人时尽量不超过 10 秒；轮换前后都要继续按压，不要停下讨论。', 18);
  wireTipButton(switchBtn, 'fa-ql-tip', 'fa-audio-click');

  const rhythmNote = cardText({
    id: 'fa-ql-note', name: '节律提示卡', x: 1030, y: 816, width: 770, height: 70,
    text: '节律参考：100–120 次/分约等于每秒 2 次；可以跟着约 100 次/分的音乐节拍保持节奏。',
    bg: C.amberPale, color: C.amberInk, fontSize: 18, padding: 14, radius: 16, lineHeight: 1.45, weight: 600,
  });

  const { prev, cta } = nav('fa-ql', '下一关：按压节拍挑战', 'fa-rhythm');
  const foot = footer('fa-ql-footer', 12, '按压质量实验室');

  add(p, kick, num, title, sub, qualityTable, flipDepth, flipRate, flipRecoil, qualityMnemonic, qualityQuiz, switchBtn, switchTip, rhythmNote, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(qualityTable, 'riseIn', { startMode: 'delay', delay: 200, duration: 580 });
  animate(flipDepth, 'pop', { startMode: 'delay', delay: 360, duration: 460 });
  animate(flipRate, 'pop', { startMode: 'delay', delay: 420, duration: 460 });
  animate(flipRecoil, 'pop', { startMode: 'delay', delay: 480, duration: 460 });
  animate(qualityMnemonic, 'riseIn', { startMode: 'delay', delay: 560, duration: 520 });
  animate(qualityQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(switchBtn, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(rhythmNote, 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-ql-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-ql-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '上方的表格把成人、儿童、婴儿的按压参数放在一起：成人按压深度 5–6 cm，儿童约 5 cm（胸廓前后径的 1/3），婴儿约 4 cm，频率都是 100–120 次/分，单人施救的按压通气比都是 30 : 2。请三位同学分别点击下面三张翻转卡，看看三个常见误区：按得越深越有效？按得越快越好？累了可以倚着手？答案都在背面——深度要 5–6 cm，频率 100–120 次/分，每次按压后胸廓必须完全回弹。最后请完成右侧的选择题：正确选项是 B，按压后让胸廓充分回弹、尽量减少中断。',
    goal: '能用表格比较成人、儿童、婴儿的按压参数，识别三个常见按压误区，说出高质量 CPR 的五个指标。',
    points: [
      '成人：深度 5–6 cm；儿童约 5 cm（胸廓前后径 1/3）；婴儿约 4 cm。',
      '频率统一 100–120 次/分；单人施救按压通气比 30 : 2。',
      '误区：不是越深越好、不是越快越好、不能倚着手不回弹。',
      '每 2 分钟轮换按压者，中断尽量不超过 10 秒。',
    ],
    question: '婴儿为什么不能像成人一样压 5–6 cm？',
    answer: '婴儿胸廓小、心脏位置浅，按压过深容易损伤肝脏等内脏；所以只需约 4 cm（胸廓前后径的 1/3），用两指或双拇指按压胸骨下半部。',
    operation: '点击下方三张翻转卡查看误区与纠正；完成右侧计分选择题（3 次机会）；点击「换人小贴士」或按 H 键查看提示。',
    transition: '参数都记住了吗？下一关我们来一场 30 次按压的节拍挑战，把节奏真正练出来。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 玩法② 按压节拍挑战

function buildRhythmPage(): Page {
  const p = page('fa-rhythm', '玩法② 按压节拍挑战', { type: 'gradient', color: C.paper, color2: '#F8E9D8', angle: 160 });

  const kick = kicker('fa-rh-kicker', '03 / 心肺复苏 · 玩法② 按压节拍挑战');
  const num = pageNum('fa-rh-num', 13);
  const title = pageTitle('fa-rh-title', '玩法② 跟着节拍，30 次高质量按压');
  const sub = pageSub('fa-rh-sub', '按压频率 100–120 次/分，约每秒 2 次。点击中间的大按钮模拟按压，完成 30 次即通关；先点计时器开始 45 秒倒计时。');

  // 左列：计时器、规则与成功提示
  const rhythmTimer = timer({
    id: 'fa-rh-timer', name: '45 秒节拍挑战倒计时', x: 120, y: 280, width: 300, height: 150,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！继续按压别停',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.crimson, fontSize: 38, radius: 22 },
    shadow: cardShadow,
  });
  const timerRule = t({
    id: 'fa-rh-timer-rule', name: '计时器说明', x: 120, y: 444, width: 300, height: 56,
    text: '点击计时器上的 ▶ 开始 45 秒倒计时；每点一次大按钮记 1 次按压。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });
  const rhythmTipCard = t({
    id: 'fa-rh-tip-card', name: '节拍换算卡片', x: 120, y: 512, width: 300, height: 122,
    text: '节拍换算\n120 次/分 = 每秒 2 次\n30 次约需 15 秒',
    padding: 16, radius: 18, background: { type: 'solid', color: C.amberPale },
    style: { fontSize: 19, fontWeight: 600, color: C.amberInk, lineHeight: 1.65, wrap: true, valign: 'middle' },
  });
  const successCard = cardText({
    id: 'fa-rh-success', name: '节拍达标提示（初始隐藏）', x: 120, y: 648, width: 300, height: 76,
    text: '✓ 30 次达标！节奏很稳，继续保持', bg: C.tealPale, color: C.tealDeep, fontSize: 19, align: 'center', padding: 14, radius: 18, lineHeight: 1.45, visible: false, weight: 700,
  });
  const heartIcon = icon({ id: 'fa-rh-heart', name: '心跳节拍图标', x: 210, y: 744, width: 120, height: 120, icon: 'heart', color: C.crimson, strokeWidth: 2.2 });
  const heartCaption = t({
    id: 'fa-rh-heart-caption', name: '节拍说明', x: 120, y: 870, width: 350, height: 30,
    text: '节拍：每秒约 2 次（100–120 次/分）',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' },
  });

  // 中列：按压大按钮与计数
  const halo = shape('ellipse', { id: 'fa-rh-halo', name: '按压光晕', x: 500, y: 340, width: 460, height: 200, fill: { type: 'solid', color: C.amber, opacity: 0.14 } });
  const ring = shape('ellipse', { id: 'fa-rh-ring', name: '按压节拍环', x: 480, y: 326, width: 500, height: 228, fill: { type: 'none', color: C.amber }, stroke: { color: C.amber, width: 3, opacity: 0.55 } });
  const pressBtn = btn({
    id: 'fa-rh-press', name: '按压节拍大按钮', x: 520, y: 360, width: 420, height: 180,
    label: '按压一下', icon: 'heart', iconPosition: 'left', hoverEffect: 'scale',
    style: { background: C.crimson, hoverBackground: C.crimsonMid, textColor: C.onDark, fontSize: 38, fontWeight: 800, radius: 90, borderColor: C.amber, borderWidth: 4, paddingX: 34 },
  });
  const pressClipObj = pressClip(pressBtn, '按压大按钮按压反馈');
  interact(pressBtn, 'click', [
    act.audio('fa-audio-click', false),
    act.branch(when('fa_beats', 'lt', '30'), [
      act.addVar('fa_beats', '1'),
      act.branch(when('fa_beats', 'gte', '30'), [
        act.show('fa-rh-success', 'pop'),
        act.show('fa-rh-spark', 'none'),
        act.show('fa-rh-confetti', 'none'),
        act.audio('fa-audio-success', false),
      ], []),
    ], [
      act.show('fa-rh-success', 'pop'),
    ]),
  ]);
  interact(pressBtn, 'pressDown', [act.play('fa-rh-press', pressClipObj.id)]);
  interact(pressBtn, 'pressUp', [act.stop('fa-rh-press', pressClipObj.id, true)]);
  clickPop(pressBtn);

  const beatCounter = t({
    id: 'fa-rh-counter', name: '已按压动态计数', x: 520, y: 572, width: 420, height: 64,
    text: '已按压 {{fa_beats}} / 30 次',
    background: { type: 'solid', color: '#FFF6E5' }, radius: 18, padding: 4,
    style: { fontSize: 34, fontWeight: 800, color: C.crimson, align: 'center', valign: 'middle' },
  });
  const beatState = t({
    id: 'fa-rh-state', name: '节拍状态动态提示', x: 520, y: 648, width: 420, height: 36,
    text: `{{fa_beats == "30" ? "挑战成功！30 次达标，节奏很稳" : (fa_beats >= 20 ? "再坚持一下，快到 30 次了" : "跟着心跳节奏：滴—滴—滴")}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.teal, align: 'center', valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'fa-rh-reset', name: '重新开始按钮', label: '重新开始', x: 520, y: 700, width: 200, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const tipBtn = ghostBtn({ id: 'fa-rh-tip-btn', name: '节拍要点按钮', label: '节拍要点', x: 740, y: 700, width: 200, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipText = tipPill('fa-rh-tip', '节拍要点提示', 520, 770, 420, 84, '要点：双臂伸直垂直下压，深度 5–6 cm；每次按压后让胸廓完全回弹；尽量不中断。', 18);

  // 右列：频率三档对比与歌曲节拍小知识
  const slowCard = cardText({
    id: 'fa-rh-card-slow', name: '频率偏慢说明卡', x: 1000, y: 340, width: 800, height: 112,
    text: '偏慢 ＜ 100 次/分\n每分钟泵出的血量不足，脑与心脏供血不够。', bg: C.card, color: C.body, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.55, weight: 500,
  });
  const goodCard = cardText({
    id: 'fa-rh-card-good', name: '频率达标说明卡', x: 1000, y: 468, width: 800, height: 112,
    text: '达标 100–120 次/分（推荐）\n约每秒 2 次，兼顾胸廓回弹与血流灌注。', bg: C.amberPale, color: C.amberInk, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.55, weight: 700,
  });
  const fastCard = cardText({
    id: 'fa-rh-card-fast', name: '频率偏快说明卡', x: 1000, y: 596, width: 800, height: 112,
    text: '偏快 ＞ 120 次/分\n胸廓来不及回弹，心脏充盈不足，等于白按。', bg: C.card, color: C.body, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.55, weight: 500,
  });
  const songCard = cardText({
    id: 'fa-rh-song', name: '歌曲节拍小知识卡', x: 1000, y: 724, width: 800, height: 112,
    text: "小知识：100–120 次/分的节奏很像歌曲《Stayin' Alive》——练习时可以跟着哼一哼，让按压保持稳定节奏。",
    bg: C.tealPale, color: C.tealDeep, fontSize: 19, padding: 20, radius: 22, lineHeight: 1.55, weight: 600,
  });

  const sparkEffect = effect({
    id: 'fa-rh-spark', name: '达标星光特效', x: 480, y: 320, width: 500, height: 240,
    kind: 'sparkles', colors: [C.amber, '#FDBA74', '#FFF8EC'], count: 14, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });
  const confettiEffect = effect({
    id: 'fa-rh-confetti', name: '达标彩带特效', x: 120, y: 280, width: 1680, height: 630,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, '#FFF8EC'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetRhythm = (): Action[] => [
    act.audio('fa-audio-click', false),
    act.setVar('fa_beats', '0'),
    act.hide('fa-rh-success', 'fade'),
    act.hide('fa-rh-spark', 'none'),
    act.hide('fa-rh-confetti', 'none'),
    act.hide('fa-rh-tip', 'none'),
  ];
  interact(resetBtn, 'click', resetRhythm());
  clickPop(resetBtn);
  wireTipButton(tipBtn, 'fa-rh-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-rh', '下一站：开放气道与人工呼吸', 'fa-breath', { ctaWidth: 420 });
  const foot = footer('fa-rh-footer', 13, '玩法② 按压节拍挑战');

  add(
    p, kick, num, title, sub, rhythmTimer, timerRule, rhythmTipCard, successCard, heartIcon, heartCaption,
    halo, ring, pressBtn, beatCounter, beatState, resetBtn, tipBtn, tipText,
    slowCard, goodCard, fastCard, songCard, sparkEffect, confettiEffect, prev, cta, foot,
  );

  interact(p, 'pageEnter', [
    act.setVar('fa_beats', '0'),
    act.hide('fa-rh-success', 'none'),
    act.hide('fa-rh-spark', 'none'),
    act.hide('fa-rh-confetti', 'none'),
    act.hide('fa-rh-tip', 'none'),
  ]);
  interact(p, 'keyDown', resetRhythm(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(rhythmTimer, 'zoomIn', { startMode: 'delay', delay: 200, duration: 480 });
  animate(timerRule, 'fadeIn', { startMode: 'delay', delay: 320 });
  animate(rhythmTipCard, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(heartIcon, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(heartCaption, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 1100 });
  animate(ring, 'pulseLoop', { startMode: 'delay', delay: 120, duration: 1100 });
  animate(heartIcon, 'heartbeat', { startMode: 'delay', delay: 0, duration: 900, repeat: -1 });
  animate(pressBtn, 'zoomIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(beatCounter, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(beatState, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(slowCard, 'slideInRight', { startMode: 'delay', delay: 360, duration: 560 });
  animate(goodCard, 'slideInRight', { startMode: 'delay', delay: 440, duration: 560 });
  animate(fastCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 560 });
  animate(songCard, 'riseIn', { startMode: 'delay', delay: 600, duration: 520 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在来一场节拍挑战。标准按压频率是 100–120 次/分，也就是每秒约 2 次；完成 30 次按压大约需要 15 秒。请先点左侧计时器的开始键，开始 45 秒倒计时；然后请一位同学上来点击中间的大按钮“按压一下”，每点一次，下方的“已按压 x / 30 次”就加 1。中间的心形图标会跟着节拍跳动，帮助大家找到节奏。点到 30 次时会弹出达标提示并撒下彩带。右侧三张卡片对比了偏慢、达标、偏快三种频率的结果：太慢灌注不足，太快胸廓来不及回弹，等于白按。点「重新开始」或按 R 键可以重新挑战。',
    goal: '通过 30 次点击挑战，感受 100–120 次/分的按压节奏（约每秒 2 次），并理解频率过快或过慢的危害。',
    points: [
      '按压频率 100–120 次/分，约每秒 2 次；30 次约需 15 秒。',
      '偏慢（< 100 次/分）：泵血量不足；偏快（> 120 次/分）：胸廓来不及回弹。',
      '每次按压都要保证深度 5–6 cm 并让胸廓完全回弹。',
      '真实施救时每 2 分钟轮换按压者，尽量减少中断。',
    ],
    question: '为什么说“按得太快”反而会让效果变差？',
    answer: '按压之间需要时间让胸廓回弹、心脏重新充盈；频率超过 120 次/分，回弹时间不够，心脏装不满血，每次挤出的血反而更少。',
    operation: '点击计时器 ▶ 开始 45 秒倒计时；连续点击中间「按压一下」大按钮，观察“已按压 x / 30 次”动态计数；达到 30 次触发达标提示与彩带；点「重新开始」或按 R 键重置；按 F 切换全屏。',
    transition: '按压练熟了，下一步是把开放气道和人工呼吸接上。下一站学 30 : 2 的配合。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 开放气道与人工呼吸

function buildBreathPage(): Page {
  const p = page('fa-breath', '开放气道与人工呼吸', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-br-kicker', '03 / 心肺复苏 · AIRWAY & BREATHING');
  const num = pageNum('fa-br-num', 14);
  const title = pageTitle('fa-br-title', '开放气道与人工呼吸：把 30 : 2 配合好');
  const sub = pageSub('fa-br-sub', '每次按压 30 次后，用仰头抬颏法开放气道，口对口吹气 2 次，每次约 1 秒、看到胸廓抬起即可。');

  const breathTabs = tabs({
    id: 'fa-br-tabs', name: '开放气道与人工呼吸标签页', x: 120, y: 280, width: 760, height: 330,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'fa-br-tab-1', label: '开放气道', title: '仰头抬颏法', body: '一手压前额，一手抬下颌，使耳垂与颏部的连线与地面垂直；怀疑颈椎损伤时改用推举下颌法，避免过度仰头。', icon: 'arrowUp' },
      { id: 'fa-br-tab-2', label: '人工呼吸', title: '口对口吹气 2 次', body: '捏住鼻翼，口对口密闭吹气约 1 秒，看到胸廓抬起即停；吹气后松开鼻翼与口唇，让气体自然呼出。', icon: 'heart' },
      { id: 'fa-br-tab-3', label: '30 : 2', title: '按压与通气 30 : 2', body: '每 30 次按压后给 2 次人工呼吸，按压中断尽量不超过 10 秒；不会或不愿吹气时，持续胸外按压同样有效。', icon: 'refresh' },
    ],
    style: { accent: C.crimson, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F4E8DA', activeTabColor: C.crimson, tabColor: C.muted, titleColor: C.crimsonDeep, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 19, titleSize: 24, tabSize: 19 },
    shadow: cardShadow,
  });
  interact(breathTabs, 'doubleClick', [act.audio('fa-audio-click', false)]);

  const breathFlip1 = flip({
    id: 'fa-br-flip-1', name: '吹气未抬胸翻转卡', x: 120, y: 636, width: 240, height: 250,
    radius: 22, titleSize: 21, bodySize: 15, hint: '点击翻转',
    front: { title: '吹气没看到胸廓抬起？', body: '吹了一口，胸廓没有动，可能是什么原因？', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '先查气道与密闭', body: '重新仰头抬颏，捏紧鼻翼、口对口密闭，再吹 1 秒；仍不抬起要检查口腔有无异物。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const breathFlip2 = flip({
    id: 'fa-br-flip-2', name: '吹气过猛翻转卡', x: 380, y: 636, width: 240, height: 250,
    radius: 22, titleSize: 21, bodySize: 15, hint: '点击翻转',
    front: { title: '吹得越快越深越好？', body: '怕患者缺氧，就用力大口吹气……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '每次约 1 秒即可', body: '以看到胸廓抬起为准；过度通气会让气体进入胃里，引起反流误吸。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const breathFlip3 = flip({
    id: 'fa-br-flip-3', name: '不愿口对口翻转卡', x: 640, y: 636, width: 240, height: 250,
    radius: 22, titleSize: 21, bodySize: 15, hint: '点击翻转',
    front: { title: '不愿意口对口怎么办？', body: '担心卫生问题，不想做人工呼吸……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '持续按压同样有效', body: '可用简易呼吸面罩，或只做持续胸外按压；不要因为犹豫而中断按压。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  [breathFlip1, breathFlip2, breathFlip3].forEach((card) => interact(card, 'doubleClick', [act.audio('fa-audio-click', false)]));

  const breathQuiz = quiz({
    id: 'fa-br-quiz', name: '人工呼吸随堂选择题',
    x: 920, y: 280, width: 880, height: 420,
    prefix: '',
    question: '口对口吹气后，没有看到胸廓抬起，最可能的原因是？',
    options: [
      { id: 'fa-br-opt-a', text: '气道没有充分开放，或口鼻没有密闭好', correct: true },
      { id: 'fa-br-opt-b', text: '吹气次数太多', correct: false },
      { id: 'fa-br-opt-c', text: '按压位置太靠下', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_breath_quiz',
    explanation: '吹气后未见胸廓抬起，最常见的原因是气道未充分开放或口鼻密闭不佳；应重新仰头抬颏、捏紧鼻翼并口对口密闭，再吹气约 1 秒。',
    correctText: '判断正确！先检查气道与密闭，再吹气。',
    wrongText: '再想想：气体要进入肺泡，必须先打开气道并保证不漏气。',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });

  const tipBtn = ghostBtn({ id: 'fa-br-tip-btn', name: '吹气小贴士按钮', label: '吹气小贴士', x: 920, y: 720, width: 230, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const rhythmCard = cardText({
    id: 'fa-br-rhythm-card', name: '30 比 2 节奏卡', x: 1170, y: 712, width: 630, height: 92,
    text: '节奏：30 次按压（约 15–18 秒）+ 2 次吹气；5 个循环后重新评估，AED 到场立即除颤。',
    bg: C.amberPale, color: C.amberInk, fontSize: 18, padding: 16, radius: 18, lineHeight: 1.5, weight: 600,
  });
  const tipText = tipPill('fa-br-tip', '吹气小贴士提示', 920, 818, 880, 74, '小贴士：每次吹气约 1 秒，看到胸廓抬起即可；避免快速、大量吹气，以免气体进入胃内导致反流误吸。', 19);
  wireTipButton(tipBtn, 'fa-br-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-br', '下一关：高质量 CPR 连点', 'fa-cprorder');
  const foot = footer('fa-br-footer', 14, '开放气道与人工呼吸');

  add(p, kick, num, title, sub, breathTabs, breathFlip1, breathFlip2, breathFlip3, breathQuiz, tipBtn, rhythmCard, tipText, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(breathTabs, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 580 });
  animate(breathFlip1, 'riseIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(breathFlip2, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(breathFlip3, 'riseIn', { startMode: 'delay', delay: 480, duration: 520 });
  animate(breathQuiz, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(rhythmCard, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-br-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-br-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '按压 30 次之后，要接上 2 次人工呼吸。第一步是开放气道：一手压前额、一手抬下颌，让耳垂与下巴的连线差不多垂直于地面；如果怀疑颈椎受伤，就改用推举下颌法，不要过度仰头。第二步是吹气：捏住鼻翼，口对口密闭吹气约 1 秒，看到胸廓抬起来就停；吹完松开鼻翼，让气体自己呼出来。三次吹气都失败的常见原因是气道没打开或者漏气。请大家点一点左上标签页看三类要点，翻一翻下面三张翻转卡：吹气没抬胸怎么办、吹气不要过猛、不愿口对口怎么办。最后完成右侧选择题，正确答案是 A。',
    goal: '掌握仰头抬颏法开放气道、口对口吹气 2 次的要点，以及 30 : 2 的按压通气配合。',
    points: [
      '开放气道用仰头抬颏法：压前额、抬下颌；怀疑颈椎损伤用推举下颌法。',
      '口对口吹气：捏鼻翼、口对口密闭、每次约 1 秒、看到胸廓抬起即停。',
      '按压通气比 30 : 2；按压中断尽量不超过 10 秒。',
      '不愿或不会吹气时，持续高质量胸外按压同样有效。',
    ],
    question: '吹气后没有看到胸廓抬起，你会怎么调整？',
    answer: '先重新开放气道（仰头抬颏），确认捏紧鼻翼、口对口密闭，再吹 1 秒；如果仍抬不起来，要检查口腔有没有异物或分泌物，必要时清理后再吹。',
    operation: '点击左上三个标签页查看开放气道、人工呼吸与 30 : 2；点击三张翻转卡查看误区与应对；完成右侧计分选择题；点击「吹气小贴士」或按 H 键查看提示。',
    transition: '分步都学完了，下一关把四个步骤打乱，请你按正确顺序连点通关。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 玩法③ 高质量 CPR 四步连点

function buildCprOrderPage(): Page {
  const p = page('fa-cprorder', '玩法③ 高质量 CPR 连点', { type: 'gradient', color: C.paper, color2: '#F8E9D8', angle: 160 });

  const kick = kicker('fa-co-kicker', '03 / 心肺复苏 · 玩法③ 四步连点挑战');
  const num = pageNum('fa-co-num', 15);
  const title = pageTitle('fa-co-title', '玩法③ 高质量 CPR：按顺序连点四步');
  const sub = pageSub('fa-co-sub', '把四个步骤按正确的急救顺序依次点击：顺序错了会摇晃提醒，完成四步即通关。');

  // 左：状态卡
  const cardBg = shape('roundRect', { id: 'fa-co-card-bg', name: '状态卡底板', x: 120, y: 280, width: 480, height: 560, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const badgeText = t({
    id: 'fa-co-badge', name: '关卡徽标', x: 150, y: 300, width: 300, height: 38, text: '玩法闯关 · 顺序连点',
    background: { type: 'solid', color: C.amberPale }, radius: 19, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.amberInk, align: 'center', valign: 'middle' },
  });
  const counter = t({
    id: 'fa-co-counter', name: '已完成步骤动态计数', x: 150, y: 356, width: 420, height: 64,
    text: '已完成 {{fa_cpr_step}} / 4 步',
    background: { type: 'solid', color: '#FFF6E5' }, radius: 18, padding: 4,
    style: { fontSize: 32, fontWeight: 800, color: C.crimson, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'fa-co-state', name: '连点状态动态提示', x: 150, y: 432, width: 420, height: 44,
    text: `{{fa_cpr_step == "4" ? "四步完成，通关成功！" : (fa_cpr_step == "0" ? "从第一步开始：先确认现场安全" : "继续按正确顺序点击下一张卡片")}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.teal, align: 'center', valign: 'middle', wrap: true },
  });
  const orderHint = t({
    id: 'fa-co-hint', name: '顺序提示（初始隐藏）', x: 150, y: 486, width: 420, height: 154, visible: false,
    text: '正确顺序：\n① 确认现场安全\n② 判断意识与呼吸\n③ 呼救并取 AED\n④ 立即开始胸外按压',
    padding: 10, radius: 16, background: { type: 'solid', color: C.amberPale },
    style: { fontSize: 17, fontWeight: 600, color: C.amberInk, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const resetBtn = amberBtn({ id: 'fa-co-reset', name: '重新挑战按钮', label: '重新挑战', x: 150, y: 648, width: 200, height: 54, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const hintBtn = ghostBtn({ id: 'fa-co-hint-btn', name: '看顺序提示按钮', label: '看顺序提示', x: 366, y: 648, width: 210, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const wrongMsg = t({
    id: 'fa-co-wrong', name: '顺序错误提示（初始隐藏）', x: 150, y: 724, width: 420, height: 72, visible: false,
    text: '顺序不对！再想想：到达现场后第一件事是什么？',
    padding: 12, radius: 16, background: { type: 'solid', color: C.coralPale },
    style: { fontSize: 18, fontWeight: 600, color: C.coralDeep, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });

  // 右：打乱的步骤卡片（2×2）
  const boardBg = shape('roundRect', {
    id: 'fa-co-board-bg', name: '连点盘面底板', x: 660, y: 280, width: 1140, height: 560, radius: 32,
    fill: { type: 'linear', color: '#FBEFE0', color2: '#F2DCC3', angle: 155, opacity: 1 }, stroke: { color: '#E3C49F', width: 2 }, shadow: cardShadow,
  });
  const boardTip = t({
    id: 'fa-co-board-tip', name: '盘面提示', x: 720, y: 296, width: 1000, height: 34,
    text: '打乱顺序的四张卡片 · 按正确顺序依次点击，正确会变绿并锁定', style: { fontSize: 20, fontWeight: 600, color: C.crimsonDeep, valign: 'middle' },
  });
  const boardBottom = t({
    id: 'fa-co-board-bottom', name: '盘面操作提示', x: 720, y: 782, width: 1020, height: 36,
    text: '提示：每张卡片点击后若顺序正确会变绿并锁定；点「重新挑战」或按 R 可重新开始。', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle' },
  });

  const stepDefs = [
    { n: 1, label: '确认现场安全', icon: 'shield', x: 1210, y: 344 },
    { n: 2, label: '判断意识与呼吸', icon: 'eye', x: 720, y: 576 },
    { n: 3, label: '呼救并取 AED', icon: 'zap', x: 1210, y: 576 },
    { n: 4, label: '立即开始胸外按压', icon: 'heart', x: 720, y: 344 },
  ];
  const stepButtons: ButtonNode[] = [];
  const doneTexts: TextNode[] = [];
  stepDefs.forEach((step) => {
    const btnId = `fa-co-btn-${step.n}`;
    const doneId = `fa-co-done-${step.n}`;
    const button = btn({
      id: btnId, name: `步骤卡 · ${step.label}`, x: step.x, y: step.y, width: 480, height: 184,
      label: step.label, icon: step.icon, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: '#FFF6E5', hoverBackground: C.amberPale, textColor: C.crimsonDeep, fontSize: 28, fontWeight: 700, radius: 28, borderColor: '#E3C49F', borderWidth: 3, paddingX: 26 },
    });
    const shake = animate(button, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0 });
    const done = t({
      id: doneId, name: `已完成步骤卡 ${step.n}`, x: step.x, y: step.y, width: 480, height: 184, visible: false,
      text: `✓ 第 ${step.n} 步 · ${step.label}`,
      padding: 16, radius: 28, background: { type: 'solid', color: C.tealPale },
      style: { fontSize: 26, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: true },
    });
    interact(button, 'click', [
      act.audio('fa-audio-click', false),
      act.branch(when('fa_cpr_step', 'eq', String(step.n - 1)), [
        act.addVar('fa_cpr_step', '1'),
        act.hide(btnId, 'zoom'),
        act.show(doneId, 'pop'),
        act.hide('fa-co-wrong', 'fade'),
        act.branch(when('fa_cpr_step', 'gte', '4'), [
          act.show('fa-co-win', 'pop'),
          act.show('fa-co-confetti', 'none'),
          act.audio('fa-audio-success', false),
        ], [act.audio('fa-audio-chime', false)]),
      ], [
        act.show('fa-co-wrong', 'pop'),
        act.play(btnId, shake.id),
        act.audio('fa-audio-alert', false),
      ]),
    ]);
    stepButtons.push(button);
    doneTexts.push(done);
  });

  const winBanner = banner({
    id: 'fa-co-win', name: '通关成功横幅', x: 780, y: 432, width: 720, height: 122,
    iconName: 'trophy', accent: C.tealDeep, bg: '#E8F8EF', stroke: '#34D399',
    title: '通关成功！高质量 CPR 四步完成', body: '确认安全 → 判断意识与呼吸 → 呼救取 AED → 立即胸外按压。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confettiEffect = effect({
    id: 'fa-co-confetti', name: '通关彩带特效', x: 660, y: 280, width: 1140, height: 560,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, '#FFF8EC', '#FDBA74'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetOrder = (withAudio: boolean): Action[] => [
    ...(withAudio ? [act.audio('fa-audio-click', false)] : []),
    act.setVar('fa_cpr_step', '0'),
    act.hide('fa-co-win', 'fade'),
    act.hide('fa-co-confetti', 'none'),
    act.hide('fa-co-wrong', 'none'),
    act.hide('fa-co-hint', 'none'),
    ...stepButtons.map((b) => act.show(b.id, 'pop')),
    ...doneTexts.map((d) => act.hide(d.id, 'none')),
  ];
  interact(resetBtn, 'click', resetOrder(true));
  clickPop(resetBtn);
  wireTipButton(hintBtn, 'fa-co-hint', 'fa-audio-click');

  const { prev, cta } = nav('fa-co', '下一站：AED 除颤', 'fa-ch4', { ctaWidth: 360 });
  const foot = footer('fa-co-footer', 15, '玩法③ 高质量 CPR 连点');

  add(
    p, kick, num, title, sub, cardBg, badgeText, counter, stateText, orderHint, resetBtn, hintBtn, wrongMsg,
    boardBg, boardTip, boardBottom, ...stepButtons, ...doneTexts, winBanner, confettiEffect, prev, cta, foot,
  );

  interact(p, 'pageEnter', resetOrder(false));
  interact(p, 'keyDown', resetOrder(true), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(cardBg, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(badgeText, 'fadeIn', { startMode: 'delay', delay: 340 });
  animate(counter, 'zoomIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 220, duration: 600 });
  animate(boardTip, 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(boardBottom, 'fadeIn', { startMode: 'delay', delay: 720 });
  stepButtons.forEach((b, i) => animate(b, 'pop', { startMode: 'delay', delay: 440 + i * 55, duration: 460 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一关来检验顺序：盘面上有四张打乱的卡片——确认现场安全、判断意识与呼吸、呼救并取 AED、立即开始胸外按压。请一位同学上来，按正确的急救顺序依次点击。如果点对了，卡片会变绿并锁定，左侧“已完成 x / 4 步”会加 1；如果点错了，卡片会摇晃，并提示“顺序不对”。正确的顺序是：先确认现场安全，再判断意识与呼吸，然后呼救并取 AED，最后立即开始胸外按压。四步全部完成会弹出通关横幅并撒下彩带。不确定时可以先点「看顺序提示」，点「重新挑战」或按 R 键可以重新开始。',
    goal: '通过按顺序连点，巩固现场急救四步的先后逻辑：确认安全 → 判断意识与呼吸 → 呼救取 AED → 立即胸外按压。',
    points: [
      '第一步永远是确认现场安全，排除二次伤害风险。',
      '第二步判断意识与呼吸，在 10 秒内完成。',
      '第三步呼救并取 AED，让身边的人参与进来。',
      '第四步立即胸外按压；四步顺序错了会摇晃提醒，需重新挑战。',
    ],
    question: '为什么“确认现场安全”必须排在最前面？',
    answer: '如果现场有车辆、火源或漏电，施救者自己也可能受伤，反而多出一个伤员；先确保环境安全，才能稳定地做判断与按压。',
    operation: '按正确顺序点击右侧四张步骤卡；点对会变绿锁定，点错卡片会摇晃并显示提示；点「重新挑战」或按 R 键重置；点「看顺序提示」或按 H 键查看顺序。',
    transition: '心肺复苏的关键动作练完了，下一站进入 AED 除颤：认识这台能“重启心脏”的设备。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 认识 AED

function buildAedPage(): Page {
  const p = page('fa-aed', '认识 AED：结构与原理', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-aed-kicker', '04 / AED 除颤 · KNOW YOUR AED');
  const num = pageNum('fa-aed-num', 17);
  const title = pageTitle('fa-aed-title', '认识 AED：会自动“说话”的救命设备');
  const sub = pageSub('fa-aed-sub', 'AED 会自动分析心律，并在需要时提示放电；开机后全程听语音提示，按图示贴好电极片即可。');

  const aedArt = img({
    id: 'fa-aed-art', name: 'AED 设备结构示意插画', x: 120, y: 280, width: 760, height: 460,
    assetId: 'fa-asset-aed', fit: 'contain', radius: 26, border: { color: '#FFFFFF', width: 0, opacity: 1 },
    alt: 'AED 自动体外除颤器结构示意：红色机身上有绿色心律分析屏与心电波形、琥珀色电源键与放电键、语音扬声器与电极片接口，右侧标注电源键、心律分析屏、放电键与电极片接口的位置说明。',
    shadow: cardShadow,
  });
  const aedSpots = [
    { id: 'fa-aed-hs-1', label: '电源键', x: 474, y: 444, pos: 'top' as const, color: C.amber, tip: '按下绿色或琥珀色电源键开机，机器会开始语音引导；开机后不用再管其他按钮，听提示做即可。' },
    { id: 'fa-aed-hs-2', label: '心律分析屏', x: 357, y: 464, pos: 'left' as const, color: C.teal, tip: '屏幕显示心电波形与工作状态；AED 会自动判断是否为可除颤心律，不需要你自己读图。' },
    { id: 'fa-aed-hs-3', label: '放电键', x: 338, y: 549, pos: 'left' as const, color: C.coral, tip: '只有语音提示“建议放电”时才能按；按下前必须先确认没有人接触患者，再按下并立即恢复按压。' },
    { id: 'fa-aed-hs-4', label: '语音扬声器', x: 334, y: 614, pos: 'bottom' as const, color: C.crimson, tip: '全程有语音提示：贴电极片、正在分析、建议放电、继续按压；把音量调大，跟着做就好。' },
  ];
  const aedHotspots = aedSpots.map((spec) => {
    const node = hotspot({
      id: spec.id, name: `AED 部件热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 44, height: 44,
      label: spec.label, labelColor: C.crimsonDeep, labelPosition: spec.pos, color: spec.color, pulse: true, tipWidth: 262, tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });

  const aedFact = cardText({
    id: 'fa-aed-fact', name: 'AED 自动判断说明卡', x: 120, y: 760, width: 760, height: 120,
    text: 'AED 会“自己判断”：只有发现可除颤心律（如室颤）才会建议放电；它不会对正常心律放电。所以不要害怕，开机听语音、大胆使用。',
    bg: C.tealPale, color: C.tealDeep, fontSize: 19, padding: 18, radius: 20, lineHeight: 1.55, weight: 600,
  });

  const aedTabs = tabs({
    id: 'fa-aed-tabs', name: 'AED 原理与使用时机标签页', x: 920, y: 280, width: 880, height: 360,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'fa-aed-tab-1', label: '它是什么', title: '自动体外除颤器（AED）', body: '一种便携、智能的急救设备：自动分析心律，只有发现可除颤心律时才建议放电，全程有语音提示，普通人也能使用。', icon: 'zap' },
      { id: 'fa-aed-tab-2', label: '怎么工作', title: '除颤：让紊乱的心律归位', body: '心脏骤停早期最常见的是室颤——心脏在“乱颤”而不是泵血。电击让心肌瞬间同时除极，恢复正常节律，再靠胸外按压把血送到全身。', icon: 'heart' },
      { id: 'fa-aed-tab-3', label: '什么时候用', title: '尽早使用，不等待', body: '发现患者无意识、无正常呼吸，立即开始按压并让人取 AED；AED 一到就开机使用，不必等到“确定是室颤”再用，也不必等救护车。', icon: 'clock' },
    ],
    style: { accent: C.crimson, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F4E8DA', activeTabColor: C.crimson, tabColor: C.muted, titleColor: C.crimsonDeep, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 19, titleSize: 24, tabSize: 19 },
    shadow: cardShadow,
  });
  interact(aedTabs, 'doubleClick', [act.audio('fa-audio-chime', false)]);

  const factChips = [
    { id: 'fa-aed-chip-1', x: 920, text: '开机就听语音提示\n不需要担心操作错误' },
    { id: 'fa-aed-chip-2', x: 1220, text: '分析心律时\n所有人离开患者' },
    { id: 'fa-aed-chip-3', x: 1520, text: '提示放电时\n确认无人接触再按放电键' },
  ].map((chip) => cardText({
    id: chip.id, name: 'AED 使用要点小卡', x: chip.x, y: 664, width: 280, height: 98,
    text: chip.text, bg: C.card, color: C.body, fontSize: 19, padding: 16, radius: 18, lineHeight: 1.55, weight: 600, align: 'center',
  }));

  const tipBtn = ghostBtn({ id: 'fa-aed-tip-btn', name: 'AED 三不要按钮', label: 'AED 使用三不要', x: 920, y: 786, width: 250, height: 50, icon: 'lightbulb', iconPosition: 'left', fontSize: 19 });
  const tipText = tipPill('fa-aed-tip', 'AED 三不要提示', 1188, 778, 612, 68, '三不要：不因害怕而不敢开机；不在分析时接触患者；不在提示前按放电键。', 18);
  wireTipButton(tipBtn, 'fa-aed-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-aed', '下一站：电极片定位', 'fa-pads');
  const foot = footer('fa-aed-footer', 17, '认识 AED：结构与原理');

  add(p, kick, num, title, sub, aedArt, ...aedHotspots, aedFact, aedTabs, ...factChips, tipBtn, tipText, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(aedArt, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  aedHotspots.forEach((h, i) => animate(h, 'pop', { startMode: 'delay', delay: 480 + i * 70, duration: 420 }));
  animate(aedFact, 'riseIn', { startMode: 'delay', delay: 640, duration: 520 });
  animate(aedTabs, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  factChips.forEach((chip, i) => animate(chip, 'riseIn', { startMode: 'delay', delay: 540 + i * 70, duration: 460 }));
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-aed-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-aed-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '很多同学觉得 AED 很神秘，其实它是一台“会说话”的设备。请看左边示意图，请同学们依次点击四个热点：电源键——按开机键后机器开始语音引导；心律分析屏——它会自动判断是不是可除颤心律，不用你自己读图；放电键——只有语音提示“建议放电”且确认没人接触患者时才按；语音扬声器——全程跟着提示做就行。右边三张标签页回答了三个问题：它是什么、怎么工作、什么时候用。记住：AED 只有发现室颤等可除颤心律才会建议放电，不会乱电人，所以不要害怕，开机大胆使用，越早越好。',
    goal: '认识 AED 的主要部件与自动分析心律的原理，明确“尽早使用、听从语音、不害怕开机”的使用原则。',
    points: [
      'AED 是便携智能设备：自动分析心律、语音全程提示，普通人可操作。',
      '心脏骤停早期常为室颤，电击除颤可让心律归位，配合按压恢复循环。',
      'AED 只在发现可除颤心律时建议放电；不做“等待确认”，到场即开机使用。',
      '使用三不要：不害怕不开机、分析时不接触患者、提示前不按放电键。',
    ],
    question: 'AED 会“乱电人”吗？如果患者只是晕倒但心跳正常，它会放电吗？',
    answer: '不会。AED 会自动分析心律，只有发现室颤、无脉性室速等可除颤心律时才建议放电；若心律正常，它会提示“不需要放电，继续按压”。',
    operation: '点击左侧示意图上的四个热点认识 AED 部件；点击右上三个标签页查看原理与使用时机；点击「AED 使用三不要」或按 H 键查看提示；按 F 切换全屏。',
    transition: '认识了设备，下一站动手贴电极片：前-侧位到底贴在哪两块位置？',
  });
  return p;
}

// ---------------------------------------------------------------- 18 AED 电极片定位

function buildPadsPage(): Page {
  const p = page('fa-pads', 'AED 电极片定位', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-pd-kicker', '04 / AED 除颤 · PAD PLACEMENT');
  const num = pageNum('fa-pd-num', 18);
  const title = pageTitle('fa-pd-title', '电极片贴在哪里：记住“前-侧位”');
  const sub = pageSub('fa-pd-sub', '成人用前-侧位：一片贴右上胸（锁骨下方、胸骨右侧），一片贴左下胸（左腋前线、乳头外侧），凝胶面贴紧皮肤。');

  const padsArt = img({
    id: 'fa-pd-art', name: 'AED 电极片前-侧位示意插画', x: 120, y: 280, width: 760, height: 460,
    assetId: 'fa-asset-pads', fit: 'contain', radius: 26, border: { color: '#FFFFFF', width: 0, opacity: 1 },
    alt: 'AED 电极片前-侧位贴放示意：正面躯干上，电极片 A 贴在右上胸锁骨下方、胸骨右侧，电极片 B 贴在左下胸左腋前线第 5 肋间；右侧列出贴片三要点：裸露擦干、凝胶面贴紧、避开起搏器至少 2.5 cm。',
    shadow: cardShadow,
  });
  const padHotspots = [
    { id: 'fa-pd-hs-1', label: '电极片 A · 右上胸', x: 403, y: 437, pos: 'top' as const, color: C.amber, tip: '电极片 A 贴在右上胸：锁骨下方、胸骨右侧。贴前擦干皮肤，凝胶面朝下贴紧压实。' },
    { id: 'fa-pd-hs-2', label: '电极片 B · 左下胸', x: 519, y: 551, pos: 'right' as const, color: C.amber, tip: '电极片 B 贴在左下胸：左腋前线、第 5 肋间（乳头外侧下方），与 A 片形成前-侧位。' },
  ].map((spec) => {
    const node = hotspot({
      id: spec.id, name: `电极片位置热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 44, height: 44,
      label: spec.label, labelColor: C.crimsonDeep, labelPosition: spec.pos, color: spec.color, pulse: true, tipWidth: 270, tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });

  const voiceCode = codeBlock({
    id: 'fa-pd-code', name: 'AED 语音提示脚本代码块', x: 120, y: 756, width: 760, height: 140,
    language: 'plaintext', filename: 'AED 语音提示脚本.txt', showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [3],
    code: [
      '【语音】请将电极片贴于患者裸露的胸部',
      '【语音】右上胸：锁骨下方、胸骨右侧',
      '【语音】左下胸：左腋前线、乳头外侧',
      '【语音】正在分析心律请勿接触；建议放电请离开后按放电键',
    ].join('\n'),
    style: { background: '#2E1415', headerBg: '#4A0E10', headerColor: C.amberLight, textColor: '#F7E8DA', lineNumberColor: '#9A7770', accent: C.amber, fontSize: 13, lineHeight: 1.45, radius: 18, padding: 12 },
  });

  const padFlip1 = flip({
    id: 'fa-pd-flip-1', name: '前后位翻转卡', x: 920, y: 280, width: 430, height: 190,
    radius: 20, titleSize: 21, bodySize: 15, hint: '点击翻转',
    front: { title: '前-侧位 vs 后-前位', body: '成人通常用前-侧位；什么情况要换位置？', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '前胸贴不下时换后-前位', body: '背部两肩胛之间 + 左前胸。胸壁有伤口、植入装置或前位贴片互相冲突时改用后-前位。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  const padFlip2 = flip({
    id: 'fa-pd-flip-2', name: '避开起搏器翻转卡', x: 1370, y: 280, width: 430, height: 190,
    radius: 20, titleSize: 21, bodySize: 15, hint: '点击翻转',
    front: { title: '胸壁有起搏器怎么办？', body: '患者胸口埋着植入式起搏器或除颤器……', background: '#FFFFFF', color: C.ink, accent: C.crimson },
    back: { title: '距离 ≥ 2.5 cm', body: '电极片避开植入装置至少 2.5 cm，也避开药物贴片与伤口敷料，防止电流分流或灼伤皮肤。', background: C.crimson, color: C.onDark, accent: C.amber },
  });
  interact(padFlip1, 'doubleClick', [act.audio('fa-audio-click', false)]);
  interact(padFlip2, 'doubleClick', [act.audio('fa-audio-chime', false)]);

  const padsQuiz = quiz({
    id: 'fa-pd-quiz', name: '电极片贴放随堂选择题',
    x: 920, y: 492, width: 880, height: 408,
    prefix: '',
    question: 'AED 电极片的前-侧位贴放，下列哪一项正确？',
    options: [
      { id: 'fa-pd-opt-a', text: '一片贴右上胸（锁骨下方），一片贴左下胸（左腋前线）', correct: true },
      { id: 'fa-pd-opt-b', text: '两片都贴在左右肩膀上', correct: false },
      { id: 'fa-pd-opt-c', text: '一片贴肚脐上方，一片贴后背正中', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_pads_quiz',
    explanation: '成人采用前-侧位：右上胸锁骨下方、胸骨右侧；左下胸左腋前线第 5 肋间（乳头外侧）。贴前裸露并擦干皮肤，凝胶面贴紧，避开植入式起搏器至少 2.5 cm。',
    correctText: '贴对了！右上 + 左下，前-侧位最常用。',
    wrongText: '再想想：前-侧位分别是哪两个位置？能不能隔着衣服贴？',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 19, questionSize: 23, radius: 22 },
    shadow: cardShadow,
  });

  const { prev, cta } = nav('fa-pd', '下一关：AED 四步排序赛', 'fa-aedgame');
  const foot = footer('fa-pd-footer', 18, 'AED 电极片定位');

  add(p, kick, num, title, sub, padsArt, ...padHotspots, voiceCode, padFlip1, padFlip2, padsQuiz, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(padsArt, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  padHotspots.forEach((h, i) => animate(h, 'pop', { startMode: 'delay', delay: 520 + i * 80, duration: 420 }));
  animate(voiceCode, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(padFlip1, 'slideInRight', { startMode: 'delay', delay: 280, duration: 560 });
  animate(padFlip2, 'slideInRight', { startMode: 'delay', delay: 360, duration: 560 });
  animate(padsQuiz, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '贴电极片是 AED 使用的第二步，也是最容易贴错的一步。请看左侧示意图：成人用前-侧位——电极片 A 贴在右上胸，锁骨下方、胸骨右侧；电极片 B 贴在左下胸，左腋前线、第 5 肋间，大约在乳头外侧。请两位同学分别点击两片电极片上的热点，读一读位置要点。贴片前要裸露胸部、擦干皮肤，凝胶面朝下贴紧压实，不要隔着衣服；胸壁有植入式起搏器时，电极片要距它至少 2.5 cm。下面的代码块是 AED 的语音提示词，读一遍就知道机器会怎么一步步引导你。最后完成右侧选择题，正确答案是 A。',
    goal: '记住 AED 电极片前-侧位的两个位置，理解贴片前裸露擦干、避开植入装置的要求，并能读懂 AED 语音提示流程。',
    points: [
      '前-侧位：右上胸（锁骨下方、胸骨右侧）+ 左下胸（左腋前线第 5 肋间）。',
      '贴前裸露并擦干皮肤，凝胶面朝下贴紧压实，不能隔着衣服。',
      '避开植入式起搏器至少 2.5 cm，避开药物贴片与伤口敷料；必要时改用后-前位。',
      '语音流程：贴电极片 → 正在分析心律（勿接触）→ 建议放电 → 放电后立即继续按压。',
    ],
    question: '为什么 AED 语音提示“正在分析心律，请勿接触患者”时，所有人必须离开？',
    answer: '因为任何人接触患者都会干扰心电信号，导致机器误判或分析失败；如果有人正接触患者，放电时还可能被电击，所以分析时和放电前都必须离开。',
    operation: '点击示意图上两片电极片的热点查看贴放位置；点击两张翻转卡查看后-前位与避开起搏器的要点；阅读左下 AED 语音提示脚本；完成右侧计分选择题。',
    transition: '位置记住了，下一关把 AED 四步打乱——你来拖成正确顺序，并模拟一次放电。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 玩法④ AED 四步排序赛

function buildAedGamePage(): Page {
  const p = page('fa-aedgame', '玩法④ AED 四步排序赛', { type: 'gradient', color: C.paper, color2: '#F8E9D8', angle: 160 });

  const kick = kicker('fa-ag-kicker', '04 / AED 除颤 · 玩法④ 四步排序赛');
  const num = pageNum('fa-ag-num', 19);
  const title = pageTitle('fa-ag-title', '玩法④ AED 四步排序赛：从开机到放电');
  const sub = pageSub('fa-ag-sub', '把 AED 使用四步拖成正确顺序：开机 → 贴片 → 分析 → 放电；完成后点「模拟放电」查看庆祝，60 秒计时可以挑战速度。');

  // 左：倒计时与语音提示
  const aedTimer = timer({
    id: 'fa-ag-timer', name: '60 秒排序挑战倒计时', x: 120, y: 280, width: 300, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '60 秒到！继续完成排序',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.crimson, fontSize: 38, radius: 22 },
    shadow: cardShadow,
  });
  const playRule = t({
    id: 'fa-ag-rule', name: '玩法说明', x: 120, y: 444, width: 300, height: 104,
    text: '玩法：拖拽四张卡片排成正确顺序，点「检查顺序」看反馈；排对后点「模拟放电」。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true },
  });
  const voiceCard = cardText({
    id: 'fa-ag-voice', name: 'AED 语音四句话卡', x: 120, y: 562, width: 300, height: 214,
    text: 'AED 会怎么说？\n① 请贴电极片\n② 正在分析心律\n③ 建议放电\n④ 请继续按压',
    bg: C.amberPale, color: C.amberInk, fontSize: 19, padding: 18, radius: 20, lineHeight: 1.7, weight: 600,
  });
  const useNowNote = cardText({
    id: 'fa-ag-note', name: '尽早使用提示卡', x: 120, y: 796, width: 300, height: 100,
    text: '小提示：AED 一到就开机使用，不要等救护车或等“确定是室颤”。',
    bg: C.tealPale, color: C.tealDeep, fontSize: 18, padding: 14, radius: 18, lineHeight: 1.5, weight: 600,
  });

  // 中：拖拽排序（计分）
  const aedSort = sortable({
    id: 'fa-ag-sort', name: 'AED 使用四步拖拽排序',
    x: 460, y: 280, width: 820, height: 460,
    prompt: '拖拽排序：AED 使用四步，按正确顺序排好',
    items: [
      { id: 'fa-ag-s1', text: '开机，听语音提示' },
      { id: 'fa-ag-s2', text: '贴好两片电极片并插上插头' },
      { id: 'fa-ag-s3', text: '分析心律，所有人离开患者' },
      { id: 'fa-ag-s4', text: '提示放电时按下放电键，随后立即恢复按压' },
    ],
    correctOrder: ['fa-ag-s1', 'fa-ag-s2', 'fa-ag-s3', 'fa-ag-s4'],
    orientation: 'vertical', shuffle: true, variableName: 'fa_aed_sort',
    explanation: 'AED 四步：开机 → 贴电极片 → 分析心律（所有人离开）→ 提示放电时按下放电键，随后立即恢复胸外按压。',
    correctText: '排序正确！开机 → 贴片 → 分析 → 放电，随后立即按压。',
    wrongText: '顺序还不对：把四张卡片拖好后再点一次「检查顺序」。',
    style: { promptColor: C.ink, itemBg: '#FFFFFF', itemBorder: C.rule, itemTextColor: C.ink, activeBg: '#FEF3C7', activeBorder: C.amber, correctColor: C.teal, wrongColor: C.coralDeep, accent: C.crimson, fontSize: 18, radius: 16 },
    shadow: cardShadow,
  });

  // 右：模拟放电面板
  const simBg = shape('roundRect', { id: 'fa-ag-sim-bg', name: '模拟放电面板底板', x: 1300, y: 280, width: 500, height: 460, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const simTitle = t({
    id: 'fa-ag-sim-title', name: '模拟器标题', x: 1330, y: 300, width: 440, height: 42,
    text: 'AED 模拟器 · 点击「模拟放电」', style: { fontSize: 23, fontWeight: 700, color: C.crimsonDeep, valign: 'middle' },
  });
  const simStatus = t({
    id: 'fa-ag-status', name: '模拟器状态动态文本', x: 1330, y: 356, width: 440, height: 96,
    text: `{{fa_aed_sort == "1" ? "✓ 四步顺序正确！可以模拟放电，记得确认所有人离开" : "拖拽排好顺序后，先点「检查顺序」；再回来点「模拟放电」。"}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.crimsonDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const simBtn = amberBtn({ id: 'fa-ag-sim', name: '模拟放电按钮', label: '模拟放电', x: 1330, y: 476, width: 210, height: 60, icon: 'zap', iconPosition: 'left', fontSize: 24 });
  const simTip = t({
    id: 'fa-ag-sim-tip', name: '放电前确认要点', x: 1330, y: 560, width: 440, height: 96,
    text: '放电前确认：所有人离开患者，没有人接触病床或患者身体，再按下放电键；放电后立即恢复胸外按压。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const simToast = t({
    id: 'fa-ag-toast', name: '未排序提示（初始隐藏）', x: 1330, y: 672, width: 440, height: 48, visible: false,
    text: '还没排对：先把四步拖成正确顺序并点「检查顺序」。',
    padding: 10, radius: 14, background: { type: 'solid', color: C.coralPale },
    style: { fontSize: 17, fontWeight: 600, color: C.coralDeep, lineHeight: 1.4, wrap: true, valign: 'middle' },
  });

  interact(simBtn, 'click', [
    act.audio('fa-audio-click', false),
    act.hide('fa-ag-toast', 'fade'),
    act.branch(when('fa_aed_sort', 'eq', '1'), [
      act.show('fa-ag-win', 'pop'),
      act.show('fa-ag-confetti', 'none'),
      act.audio('fa-audio-success', false),
    ], [
      act.show('fa-ag-toast', 'pop'),
      act.audio('fa-audio-alert', false),
    ]),
  ]);
  clickPop(simBtn);

  const winBanner = banner({
    id: 'fa-ag-win', name: '模拟放电成功横幅', x: 560, y: 762, width: 760, height: 122,
    iconName: 'trophy', accent: C.tealDeep, bg: '#E8F8EF', stroke: '#34D399',
    title: '模拟放电成功！AED 四步全部正确', body: '开机 → 贴片 → 分析 → 放电；放电后立即恢复胸外按压。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confettiEffect = effect({
    id: 'fa-ag-confetti', name: '模拟放电彩带特效', x: 460, y: 280, width: 1340, height: 620,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, '#FFF8EC', '#FDBA74'], count: 42, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const { prev, cta } = nav('fa-ag', '下一站：其他急症', 'fa-ch5', { ctaWidth: 360 });
  const foot = footer('fa-ag-footer', 19, '玩法④ AED 四步排序赛');

  add(p, kick, num, title, sub, aedTimer, playRule, voiceCard, useNowNote, aedSort, simBg, simTitle, simStatus, simBtn, simTip, simToast, winBanner, confettiEffect, prev, cta, foot);

  interact(p, 'pageEnter', [
    act.hide('fa-ag-toast', 'none'),
    act.hide('fa-ag-win', 'none'),
    act.hide('fa-ag-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(aedTimer, 'zoomIn', { startMode: 'delay', delay: 200, duration: 480 });
  animate(playRule, 'fadeIn', { startMode: 'delay', delay: 320 });
  animate(voiceCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });
  animate(useNowNote, 'riseIn', { startMode: 'delay', delay: 460, duration: 500 });
  animate(aedSort, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(simBg, 'slideInRight', { startMode: 'delay', delay: 340, duration: 600 });
  animate(simTitle, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(simStatus, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(simBtn, 'zoomIn', { startMode: 'delay', delay: 560, duration: 440 });
  animate(simTip, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关是 AED 四步排序赛。中间四张卡片被打乱了：开机听语音提示、贴好两片电极片并插上插头、分析心律时所有人离开、提示放电时按下放电键并随后立即恢复按压。请一位同学上来拖动卡片，排好后点击「检查顺序」。排对之后，右边“模拟器状态”会变成绿色提示，再点「模拟放电」——记得先确认所有人离开，然后就会弹出通关横幅并撒下彩带。若还没排对就点「模拟放电」，会弹出提醒。左侧的计时器可以开始 60 秒倒计时，看谁排得又快又准。卡片上的语音四句话可以帮助记忆。',
    goal: '掌握 AED 使用的正确四步顺序：开机 → 贴电极片 → 分析心律（所有人离开）→ 提示放电时按下放电键，放电后立即恢复按压。',
    points: [
      'AED 使用四步：开机 → 贴片 → 分析 → 放电。',
      '分析心律和放电前，所有人必须离开患者，避免干扰与触电。',
      '放电后立即恢复胸外按压，不要停下来等观察。',
      'AED 到场就开机使用，不要等到“确定是室颤”或等救护车。',
    ],
    question: '为什么分析心律之前要特别强调“所有人离开患者”？',
    answer: '第一，任何人接触患者都会干扰心电信号，让机器误判；第二，如果机器随后建议放电，接触患者的人可能被电击。所以分析和放电前都要确认所有人离开。',
    operation: '把中间四张卡片拖成正确顺序后点击「检查顺序」；排对后点击右侧「模拟放电」查看通关横幅与彩带；可先点击计时器开始 60 秒倒计时挑战速度；按 F 切换全屏。',
    transition: 'AED 的流程也掌握了。下一站我们看看其他常见急症：卡喉、烫伤、骨折与中暑。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 玩法⑤ 急救翻牌配对

function buildHeimlichPage(): Page {
  const p = page('fa-heimlich', '玩法⑤ 急救翻牌配对', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-hm-kicker', '05 / 其他急症 · 玩法⑤ 翻牌配对');
  const num = pageNum('fa-hm-num', 21);
  const title = pageTitle('fa-hm-title', '玩法⑤ 急救翻牌配对：卡喉与常见急症', C.crimsonDeep, 1180);
  const sub = pageSub('fa-hm-sub', '先点击下方六张翻转卡记忆要点，再把“急症”与“正确处理”连起来；配对正确会即时反馈。', C.body, 1160);

  const cardDefs = [
    { id: 'fa-hm-flip-1', front: '成人异物卡喉', hint: '不能说话、呼吸或咳嗽时……', back: '海姆立克腹部冲击', body: '站身后，拳抵脐上两横指，向内向上快速冲击，反复直到异物排出。' },
    { id: 'fa-hm-flip-2', front: '1 岁以下婴儿卡喉', hint: '婴儿不能用腹部冲击……', back: '背部拍击 + 胸部冲击', body: '5 次背部拍击 + 5 次胸部冲击，交替进行；不要做腹部冲击。' },
    { id: 'fa-hm-flip-3', front: '自己卡喉没人帮', hint: '周围没有人可以求助……', back: '自我腹部冲击', body: '自己握拳冲击脐上部位，或用椅背顶住该处冲击，并示意求救。' },
    { id: 'fa-hm-flip-4', front: '大量出血', hint: '伤口流血不止、染透敷料……', back: '直接压迫 + 加压包扎', body: '戴手套，用无菌纱布直接压迫伤口并加压包扎；四肢大出血可用止血带。' },
    { id: 'fa-hm-flip-5', front: '轻度烫伤', hint: '开水、热油溅到皮肤……', back: '冷水冲 15–20 分钟', body: '流动冷水冲 15–20 分钟，脱去饰品；不涂牙膏酱油，不挑破水泡，严重时就医。' },
    { id: 'fa-hm-flip-6', front: '疑似脊柱损伤', hint: '高处坠落、车祸后腰背痛……', back: '不随意搬动', body: '保持原位、注意保暖并等待救援；必须移动时整体轴线翻身，避免脊柱扭转。' },
  ];
  const flipCards = cardDefs.map((def, i) =>
    flip({
      id: def.id, name: `翻牌记忆卡 · ${def.front}`,
      x: 120 + i * 283, y: 280, width: 265, height: 230,
      radius: 18, titleSize: 20, bodySize: 14.5, hint: '点击翻面',
      front: { title: def.front, body: def.hint, background: '#FFFFFF', color: C.ink, accent: C.crimson },
      back: { title: def.back, body: def.body, background: C.crimson, color: C.onDark, accent: C.amber },
    }),
  );
  flipCards.forEach((card, i) => interact(card, 'click', [act.audio(i % 2 === 0 ? 'fa-audio-click' : 'fa-audio-chime', false)]));

  const heimlichArt = img({
    id: 'fa-hm-art', name: '海姆立克急救法示意插画', x: 1320, y: 86, width: 280, height: 170,
    assetId: 'fa-asset-heimlich', fit: 'contain', radius: 18, border: { color: '#FFFFFF', width: 0, opacity: 1 },
    alt: '海姆立克急救法示意：施救者站在患者身后，一手握拳抵在患者脐上两横指、胸骨下方，另一手抱拳向内向上快速冲击；下方提示 1 岁以下婴儿用 5 次背部拍击加 5 次胸部冲击，不用腹部冲击。',
    shadow: cardShadow,
  });

  const heimlichMatch = matching({
    id: 'fa-hm-match', name: '急症与正确处理连线配对',
    x: 120, y: 526, width: 1680, height: 392,
    prompt: '连线配对：把左侧急症与右侧正确处理连起来',
    leftTitle: '急症', rightTitle: '正确处理',
    pairs: [
      { id: 'fa-hm-p1', left: '成人异物卡喉', right: '海姆立克腹部冲击' },
      { id: 'fa-hm-p2', left: '1 岁以下婴儿卡喉', right: '5 次背部拍击 + 5 次胸部冲击' },
      { id: 'fa-hm-p3', left: '轻度烫伤', right: '流动冷水冲洗 15–20 分钟' },
      { id: 'fa-hm-p4', left: '鼻出血', right: '身体前倾，捏紧鼻翼约 10 分钟' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'fa_heimlich_match',
    explanation: '成人异物卡喉用海姆立克腹部冲击；1 岁以下婴儿用 5 次背部拍击 + 5 次胸部冲击；轻度烫伤用流动冷水冲洗 15–20 分钟；鼻出血身体前倾、捏紧鼻翼约 10 分钟。',
    correctText: '配对正确！急症与处理一一对应。',
    wrongText: '有配对不正确，再想想每种急症最该先做什么。',
    style: { promptColor: C.ink, textColor: C.ink, cardBg: '#FFFFFF', cardBorder: C.rule, activeColor: '#FEF3C7', correctColor: C.teal, wrongColor: C.coralDeep, accent: C.crimson, fontSize: 16, radius: 18 },
    shadow: cardShadow,
  });

  const { prev, cta } = nav('fa-hm', '下一站：情景决策', 'fa-scenario');
  const foot = footer('fa-hm-footer', 21, '玩法⑤ 急救翻牌配对');

  add(p, kick, num, title, sub, heimlichArt, ...flipCards, heimlichMatch, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(heimlichArt, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  flipCards.forEach((card, i) => animate(card, 'pop', { startMode: 'delay', delay: 200 + i * 55, duration: 440 }));
  animate(heimlichMatch, 'riseIn', { startMode: 'delay', delay: 520, duration: 580 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这一关先记再配。页面中间一排六张翻转卡把常见急症的两三句处理要点藏在背面：成人异物卡喉用海姆立克腹部冲击；1 岁以下婴儿不能用腹部冲击，要 5 次背部拍击加 5 次胸部冲击；自己卡喉没人帮可以做自我腹部冲击；大量出血要直接压迫并加压包扎；轻度烫伤用流动冷水冲 15–20 分钟，不涂牙膏酱油；怀疑脊柱损伤不要随意搬动。请大家依次点击六张卡片翻面，每张读一遍。然后把下方四组“急症”和“正确处理”连起来，点击「检查配对」看反馈——注意鼻出血要身体前倾、捏紧鼻翼约 10 分钟，不是仰头。',
    goal: '记住异物卡喉（成人与婴儿）、大量出血、轻度烫伤、鼻出血与脊柱损伤的正确处置，并完成连线配对。',
    points: [
      '成人异物卡喉：海姆立克腹部冲击，脐上两横指、向内向上。',
      '1 岁以下婴儿：5 次背部拍击 + 5 次胸部冲击，不做腹部冲击。',
      '轻度烫伤：流动冷水冲洗 15–20 分钟；不涂牙膏酱油、不挑水泡。',
      '鼻出血身体前倾、捏鼻翼约 10 分钟；疑似脊柱损伤不随意搬动。',
    ],
    question: '为什么 1 岁以下婴儿不能用成人的海姆立克腹部冲击？',
    answer: '婴儿的肝脏等内脏位置较浅、胸腹壁薄弱，腹部冲击容易造成内脏损伤；所以改用 5 次背部拍击加 5 次胸部冲击，交替进行。',
    operation: '点击页面中部六张翻转卡翻面记忆要点；在下方连线配对中点击左侧急症再点击右侧处理完成配对，点击「检查配对」验证；点击「重做」可重新配对。',
    transition: '记完了处理要点，下一站把三种常见情景摆在一起，做一个真实的情景决策。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 情景决策：烫伤·骨折·中暑

function buildScenarioPage(): Page {
  const p = page('fa-scenario', '情景决策：烫伤·骨折·中暑', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-sc-kicker', '05 / 其他急症 · SCENARIO DECISION');
  const num = pageNum('fa-sc-num', 22);
  const title = pageTitle('fa-sc-title', '情景决策：烫伤、骨折、中暑怎么处理？');
  const sub = pageSub('fa-sc-sub', '先判断是哪种急症，再选择最安全的处置：点击上方情景按钮切换，读一读正确做法和常见错误，最后完成右侧选择题。');

  // 三个情景切换按钮
  const sceneDefs = [
    { key: 'burn', id: 'fa-sc-btn-burn', label: '① 开水烫伤', panel: 'fa-sc-panel-burn', x: 120, w: 270 },
    { key: 'fracture', id: 'fa-sc-btn-fracture', label: '② 摔倒疑似骨折', panel: 'fa-sc-panel-fracture', x: 406, w: 290 },
    { key: 'heat', id: 'fa-sc-btn-heat', label: '③ 高温中暑', panel: 'fa-sc-panel-heat', x: 712, w: 270 },
  ];
  const allPanels = sceneDefs.map((d) => d.panel);
  const sceneButtons = sceneDefs.map((def) => {
    const node = btn({
      id: def.id, name: `情景切换按钮 · ${def.label}`, x: def.x, y: 280, width: def.w, height: 62,
      label: def.label, icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: '#FFF6E5', hoverBackground: C.amberPale, textColor: C.crimsonDeep, fontSize: 22, fontWeight: 700, radius: 31, borderColor: '#E7C48A', borderWidth: 2, paddingX: 14 },
    });
    interact(node, 'click', [
      act.setVar('fa_scene_choice', def.key),
      ...allPanels.filter((pid) => pid !== def.panel).map((pid) => act.hide(pid, 'fade')),
      act.show(def.panel, 'rise'),
      act.audio('fa-audio-click', false),
    ]);
    clickPop(node);
    return node;
  });

  const burnPanel = cardText({
    id: 'fa-sc-panel-burn', name: '情景① 开水烫伤处置', x: 120, y: 360, width: 860, height: 340,
    text: '情景① 开水烫伤 · 正确做法\n① 立即脱离热源，用流动冷水持续冲洗 15–20 分钟\n② 小心脱去或剪开伤处衣物与饰品，避免撕破水泡\n③ 用干净纱布或保鲜膜覆盖创面，尽快就医\n常见错误：涂牙膏、酱油、香油；用冰块直接敷；挑破水泡',
    bg: C.card, color: C.body, fontSize: 21, padding: 24, radius: 24, lineHeight: 1.72, weight: 500,
  });
  const fracturePanel = cardText({
    id: 'fa-sc-panel-fracture', name: '情景② 摔倒疑似骨折处置', x: 120, y: 360, width: 860, height: 340,
    text: '情景② 摔倒疑似骨折 · 正确做法\n① 不要随意搬动，或扶患者站起来走动\n② 就地固定伤肢（夹板或健侧肢体），覆盖伤口\n③ 拨打 120 等待专业救援，注意保暖\n常见错误：用力复位、揉搓肿胀处、急性期热敷',
    bg: C.card, color: C.body, fontSize: 21, padding: 24, radius: 24, lineHeight: 1.72, weight: 500, visible: false,
  });
  const heatPanel = cardText({
    id: 'fa-sc-panel-heat', name: '情景③ 高温中暑处置', x: 120, y: 360, width: 860, height: 340,
    text: '情景③ 高温中暑 · 正确做法\n① 迅速转移到阴凉通风处，解开衣物\n② 用湿毛巾、冰袋敷颈部、腋下、大腿根部，并扇风降温\n③ 意识清醒可少量多次喝含盐清凉饮料；意识不清立即拨打 120\n常见错误：给意识不清者灌水、继续留在烈日下',
    bg: C.card, color: C.body, fontSize: 21, padding: 24, radius: 24, lineHeight: 1.72, weight: 500, visible: false,
  });

  const sceneReadout = t({
    id: 'fa-sc-readout', name: '当前情景动态文本', x: 120, y: 716, width: 860, height: 40,
    text: `当前情景：{{fa_scene_choice == "burn" ? "① 开水烫伤" : fa_scene_choice == "fracture" ? "② 摔倒疑似骨折" : "③ 高温中暑"}}`,
    style: { fontSize: 22, fontWeight: 700, color: C.crimsonDeep, valign: 'middle' },
  });
  const commonNote = cardText({
    id: 'fa-sc-note', name: '通用急救原则卡', x: 120, y: 770, width: 860, height: 118,
    text: '通用原则：先脱离危险环境，再判断伤情；出现意识不清、呼吸异常、大出血或剧痛变形，立即拨打 120，不要自行复位或灌水喂食。',
    bg: C.amberPale, color: C.amberInk, fontSize: 19, padding: 18, radius: 20, lineHeight: 1.55, weight: 600,
  });

  const sceneQuiz = quiz({
    id: 'fa-sc-quiz', name: '骨折情景随堂选择题',
    x: 1020, y: 280, width: 780, height: 504,
    prefix: '计分题 · 情景判断',
    question: '同学摔倒后小腿肿胀、畸形、一动就剧痛，最正确的做法是？',
    options: [
      { id: 'fa-sc-opt-a', text: '不要随意搬动，就地固定伤肢并拨打 120', correct: true },
      { id: 'fa-sc-opt-b', text: '立即扶起来走几步，看看还能不能走', correct: false },
      { id: 'fa-sc-opt-c', text: '用力把腿掰直复位', correct: false },
      { id: 'fa-sc-opt-d', text: '先热敷消肿，第二天再去医院', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_scene_quiz',
    explanation: '疑似骨折不要随意搬动或强行复位，应制动、就地固定伤肢（夹板或健侧肢体），覆盖伤口并拨打 120；急性期可隔布冰敷。',
    correctText: '选对了！不随意搬动、就地固定、拨打 120。',
    wrongText: '再想想：骨折后随意搬动或揉搓会带来什么风险？',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });

  const fixCard = cardText({
    id: 'fa-sc-fix', name: '骨折固定四步卡', x: 1020, y: 798, width: 780, height: 98,
    text: '骨折固定四步：制动（不搬动）→ 就地固定（超过上下两个关节）→ 隔布冰敷 → 抬高患肢并尽快就医。',
    bg: C.card, color: C.body, fontSize: 18, padding: 14, radius: 20, lineHeight: 1.5, weight: 500,
  });

  const { prev, cta } = nav('fa-sc', '下一站：急救误区大排查', 'fa-myths');
  const foot = footer('fa-sc-footer', 22, '情景决策：烫伤·骨折·中暑');

  add(p, kick, num, title, sub, ...sceneButtons, burnPanel, fracturePanel, heatPanel, sceneReadout, commonNote, sceneQuiz, fixCard, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  sceneButtons.forEach((b, i) => animate(b, 'pop', { startMode: 'delay', delay: 200 + i * 55, duration: 440 }));
  animate(burnPanel, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(sceneReadout, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(commonNote, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(sceneQuiz, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(fixCard, 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('fa_scene_choice', 'burn'),
    act.show('fa-sc-panel-burn', 'none'),
    act.hide('fa-sc-panel-fracture', 'none'),
    act.hide('fa-sc-panel-heat', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '生活里的急症不止心脏骤停。上面三个按钮分别对应三种常见情景，请三位同学依次点击，我们一起来读正确做法和常见错误。情景①开水烫伤：立即脱离热源，用流动冷水持续冲洗 15 到 20 分钟，小心脱去或剪开衣物饰品，用干净纱布或保鲜膜覆盖创面；不要涂牙膏酱油，不要用冰块直接敷，也不要挑破水泡。情景②摔倒疑似骨折：不要随意搬动或扶着走，就地固定伤肢、覆盖伤口，拨打 120 并保暖；不要揉搓、强行复位或热敷。情景③高温中暑：迅速转移到阴凉通风处，解开衣物，用湿毛巾或冰袋敷颈部、腋下、大腿根并扇风；意识清醒可少量多次喝含盐清凉饮料，意识不清立即拨打 120。最后完成右侧选择题：答案是 A。',
    goal: '能针对烫伤、疑似骨折、中暑三种常见情景说出正确处置与常见错误，并做出安全决策。',
    points: [
      '烫伤：流动冷水冲 15–20 分钟，覆盖创面；不涂牙膏酱油、不挑水泡。',
      '疑似骨折：制动、不搬动、就地固定、拨打 120；不揉搓、不复位、不热敷。',
      '中暑：转移阴凉通风处、解开衣物、物理降温；意识不清立即拨打 120。',
      '通用原则：先脱离危险环境，再判断伤情；意识不清、呼吸异常、大出血立即呼救。',
    ],
    question: '为什么烫伤后要“冲冷水 15–20 分钟”，而不是立刻涂牙膏？',
    answer: '流动冷水能带走余热、减轻组织进一步损伤并缓解疼痛；牙膏、酱油等会覆盖创面、增加感染风险，还会影响医生判断伤情。',
    operation: '点击上方三个情景按钮切换烫伤、骨折、中暑的处置要点；点击右侧选择题作答（3 次机会）；按 F 切换全屏。',
    transition: '正确做法记住了，再来看看那些流传很广的急救传言——下一站急救误区大排查。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 急救误区大排查

function buildMythsPage(): Page {
  const p = page('fa-myths', '急救误区大排查', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-my-kicker', '05 / 其他急症 · MYTH BUSTERS');
  const num = pageNum('fa-my-num', 23);
  const title = pageTitle('fa-my-title', '急救误区大排查：5 个流传很广的传言');
  const sub = pageSub('fa-my-sub', '点击“误区”卡片右下角的圆形热点，看看正确做法是什么；也欢迎完成下面的练习投票题，选出最正确的做法。');

  const mythDefs = [
    { id: 'fa-my-card-1', x: 120, label: '掐人中', text: '误区 01\n晕倒掐人中、喂糖水？\n点圆点看正解', tip: '掐人中不能让心脏重新跳动，还会耽误按压与呼救。无反应、无呼吸时应立即拨打 120、开始胸外按压并取来 AED。', color: C.crimson },
    { id: 'fa-my-card-2', x: 460, label: '涂牙膏', text: '误区 02\n烫伤涂牙膏、抹酱油？\n点圆点看正解', tip: '牙膏、酱油会覆盖创面、增加感染，还影响医生判断伤情。正确做法是流动冷水持续冲洗 15–20 分钟，再用干净纱布覆盖。', color: C.amber },
    { id: 'fa-my-card-3', x: 800, label: '大口喝水', text: '误区 03\n卡喉喝水冲下去？\n点圆点看正解', tip: '喝水冲异物非常危险，可能让异物滑入更深气道。不能说话、呼吸或咳嗽时，立即用海姆立克腹部冲击；1 岁以下婴儿用背部拍击 + 胸部冲击。', color: C.teal },
    { id: 'fa-my-card-4', x: 1140, label: 'AED 很危险', text: '误区 04\nAED 只有医生能用？\n点圆点看正解', tip: 'AED 会自动分析心律，只有可除颤心律才会建议放电，普通人也能使用；开机后听语音提示，越早使用越好。', color: C.coral },
    { id: 'fa-my-card-5', x: 1480, label: '揉一揉', text: '误区 05\n骨折揉一揉正回来？\n点圆点看正解', tip: '揉搓、强行复位可能加重血管与神经损伤。应制动、就地固定、隔布冰敷，并拨打 120 等待专业救援。', color: C.blue },
  ];
  const mythCards = mythDefs.map((def) => {
    const card = cardText({
      id: def.id, name: `误区卡 · ${def.label}`, x: def.x, y: 276, width: 320, height: 150,
      text: def.text, bg: C.card, color: C.ink, fontSize: 18, padding: 18, radius: 22, lineHeight: 1.55, weight: 600,
    });
    const spot = hotspot({
      id: `${def.id}-spot`, name: `误区热点 · ${def.label}`, x: def.x + 258, y: 360, width: 52, height: 52,
      label: '', labelColor: C.crimsonDeep, labelPosition: 'left', color: def.color, pulse: true, tipWidth: 320, tip: def.tip,
    });
    interact(spot, 'click', [
      act.setVar('fa_myth_topic', def.label),
      act.audio('fa-audio-click', false),
    ]);
    return { card, spot };
  });

  const topicCard = cardText({
    id: 'fa-my-topic', name: '当前误区动态解读卡', x: 1050, y: 446, width: 750, height: 132,
    text: '当前误区：{{fa_myth_topic|点击上方误区卡片右下角的圆点，查看正确做法}}',
    bg: C.amberPale, color: C.amberInk, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.6, weight: 600,
  });

  const mythQuiz = quiz({
    id: 'fa-my-quiz', name: '急救误区练习投票题',
    x: 120, y: 446, width: 900, height: 450,
    prefix: '练习投票 · 你会选哪个？',
    question: '下面哪种做法才是正确的急救处理？',
    options: [
      { id: 'fa-my-opt-a', text: '有人晕倒，先掐人中并喂糖水', correct: false },
      { id: 'fa-my-opt-b', text: '无反应、无呼吸时，立即胸外按压并让人取 AED', correct: true },
      { id: 'fa-my-opt-c', text: '烫伤后立刻涂牙膏，能止痛', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_myth_poll',
    explanation: '正确做法是 B：无反应、无正常呼吸时，立即开始胸外按压，并让身边的人拨打 120、取来 AED。掐人中、喂糖水、涂牙膏都不能救命，反而耽误时间。',
    correctText: '选对了！这就是“不犹豫、马上按”。', wrongText: '再想想：哪种做法能真正让心脏重新泵血？',
    style: { questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2', accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 18, questionSize: 22, radius: 22 },
    shadow: cardShadow,
  });

  const tipBtn = ghostBtn({ id: 'fa-my-tip-btn', name: '误区辨别口诀按钮', label: '误区辨别口诀', x: 1050, y: 592, width: 250, height: 52, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const tipCard = cardText({
    id: 'fa-my-tip', name: '辨别口诀卡', x: 1050, y: 656, width: 750, height: 240,
    text: '辨别口诀：先看反应与呼吸，再谈偏方；无反应、无呼吸 → 按压、呼救、取 AED；烫伤只冲冷水，卡喉只做冲击，骨折不动、出血压迫。',
    bg: C.crimsonDeep, color: C.onDark, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.6, weight: 600, visible: false,
  });
  wireTipButton(tipBtn, 'fa-my-tip', 'fa-audio-click');

  const { prev, cta } = nav('fa-my', '下一站：情景闯关', 'fa-ch6');
  const foot = footer('fa-my-footer', 23, '急救误区大排查');

  add(p, kick, num, title, sub, ...mythCards.flatMap((m) => [m.card, m.spot]), topicCard, mythQuiz, tipBtn, tipCard, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  mythCards.forEach((m, i) => {
    animate(m.card, 'pop', { startMode: 'delay', delay: 200 + i * 55, duration: 440 });
    animate(m.spot, 'pop', { startMode: 'delay', delay: 420 + i * 55, duration: 420 });
  });
  animate(topicCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 500 });
  animate(mythQuiz, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [act.setVar('fa_myth_topic', '')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('fa-my-tip', 'rise')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('fa-my-tip', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '生活里流传着不少“急救偏方”，今天我们一起排查五个。请五位同学分别点击五张误区卡片右侧的圆点：误区一，晕倒掐人中喂糖水——掐人中不能恢复心跳呼吸，反而浪费按压时间；误区二，烫伤涂牙膏抹酱油——会覆盖创面、增加感染；误区三，卡喉拍背大口喝水——喝水会把异物冲得更深，不能说话呼吸时要立即腹部冲击；误区四，AED 很危险只有专业人员能用——其实它会自动分析、只有可颤心律才建议放电，普通人也能用；误区五，骨折揉一揉正回来——容易加重血管神经损伤，应该制动、固定、拨打 120。最后请全班投票选出你曾经相信过的误区，并完成下面的练习选择题，正确答案是 B。',
    goal: '识别并纠正五个常见急救误区，形成“先看反应与呼吸、立刻按压呼救取 AED”的正确直觉。',
    points: [
      '晕倒掐人中、喂糖水不能救命，反而耽误按压与呼救。',
      '烫伤涂牙膏酱油、卡喉大口喝水都会加重伤害。',
      'AED 会自动判断，普通人也能用，越早越好。',
      '骨折不揉搓、不复位；先制动、固定、拨打 120。',
    ],
    question: '为什么“掐人中”救不了心脏骤停的人？',
    answer: '掐人中只是强刺激，不能替代胸外按压与除颤，也不会让心脏恢复跳动；真正救命的是尽早按压、尽早除颤，掐人中只会耽误黄金 4 分钟。',
    operation: '依次点击五张误区卡片右下角的圆形热点，查看正确做法并观察右侧“当前误区”动态文本；完成下方练习选择题（不计分，可重做）；点击「误区辨别口诀」或按 H 键查看口诀。',
    transition: '误区都排清了，接下来是综合情景闯关：把整条急救链在限时里跑一遍。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 玩法⑥ 限时快问快答

function buildQuickPage(): Page {
  const p = page('fa-quick', '玩法⑥ 限时快问快答', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-qk-kicker', '06 / 情景闯关 · 玩法⑥ 限时快问快答');
  const num = pageNum('fa-qk-num', 25);
  const title = pageTitle('fa-qk-title', '玩法⑥ 限时快问快答：90 秒急救闪电战');
  const sub = pageSub('fa-qk-sub', '三道关键数字题，90 秒内完成：点击计时器 ▶ 开始计时，全部作答后点「提交成绩，查看结果」；三题全对触发通关庆典。');

  const scoreExpr = '(fa_quick_q1 == "correct" ? 1 : 0) + (fa_quick_q2 == "correct" ? 1 : 0) + (fa_quick_q3 == "correct" ? 1 : 0)';

  const quickTimer = timer({
    id: 'fa-qk-timer', name: '90 秒快问快答倒计时', x: 120, y: 280, width: 300, height: 150,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '90 秒到！点提交看结果',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.crimson, fontSize: 38, radius: 22 },
    shadow: cardShadow,
  });

  const scoreCard = cardText({
    id: 'fa-qk-score', name: '快问快答实时得分卡', x: 440, y: 280, width: 440, height: 150,
    text: `当前得分\n已答对 {{${scoreExpr}}} / 3 题`,
    bg: C.card, color: C.crimsonDeep, fontSize: 24, padding: 20, radius: 22, lineHeight: 1.55, weight: 800, align: 'center',
  });

  const settleBtn = amberBtn({ id: 'fa-qk-settle', name: '提交成绩按钮', label: '提交成绩，查看结果', x: 900, y: 326, width: 300, height: 58, icon: 'check', iconPosition: 'left', fontSize: 20 });

  const winBanner = banner({
    id: 'fa-qk-win', name: '快问快答全对横幅', x: 1220, y: 280, width: 580, height: 150,
    iconName: 'trophy', accent: C.amberDeep, bg: '#FFFFFF', stroke: C.amber,
    title: '三题全对！急救闪电战通关', body: '频率 100–120、分析时离开、按压通气比 30 : 2——三个关键数字都记住了！',
    titleColor: C.crimsonDeep, bodyColor: C.body,
  });

  const partialCard = cardText({
    id: 'fa-qk-partial', name: '快问快答差一点提示卡', x: 1220, y: 280, width: 580, height: 150,
    text: `还差一点：答对 {{${scoreExpr}}} / 3 题。\n要点：按压 100–120；分析时离开；按压通气比 30 : 2。\n点题目里的「再做一次」重新作答，再点提交。`,
    bg: C.amberPale, color: C.amberInk, fontSize: 18, padding: 18, radius: 22, lineHeight: 1.55, weight: 600, visible: false,
  });

  const confetti = effect({
    id: 'fa-qk-confetti', name: '快问快答通关彩带特效', x: 120, y: 280, width: 1680, height: 620,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, C.onDark, '#FDBA74'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const quickStyle = {
    questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2',
    accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 18, questionSize: 22, radius: 22,
  };

  const quiz1 = quiz({
    id: 'fa-qk-quiz-1', name: '快问快答第 1 题 · 按压频率', x: 120, y: 456, width: 540, height: 432,
    prefix: '', question: '成人胸外按压的频率是多少？',
    options: [
      { id: 'fa-qk-1-a', text: '60–80 次/分', correct: false },
      { id: 'fa-qk-1-b', text: '100–120 次/分', correct: true },
      { id: 'fa-qk-1-c', text: '140–160 次/分', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_quick_q1',
    explanation: '高质量胸外按压的频率是 100–120 次/分：太慢泵血不足，太快心脏来不及回弹充盈，同样影响效果。',
    correctText: '答对了！100–120 次/分。', wrongText: '再想想：太快或太慢都不行。',
    style: quickStyle, shadow: cardShadow,
  });
  const quiz2 = quiz({
    id: 'fa-qk-quiz-2', name: '快问快答第 2 题 · AED 分析', x: 680, y: 456, width: 540, height: 432,
    prefix: '', question: 'AED 提示正在分析心律时，应该？',
    options: [
      { id: 'fa-qk-2-a', text: '继续用力按压', correct: false },
      { id: 'fa-qk-2-b', text: '所有人离开、不要接触患者', correct: true },
      { id: 'fa-qk-2-c', text: '扶起患者并大声呼喊', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_quick_q2',
    explanation: 'AED 分析时，接触患者会干扰结果、放电时还会被电击；所有人应立即离开，放电后马上恢复按压。',
    correctText: '答对了！分析和放电时都要离开。', wrongText: '再想想：有人接触患者，AED 还能准确分析吗？',
    style: quickStyle, shadow: cardShadow,
  });
  const quiz3 = quiz({
    id: 'fa-qk-quiz-3', name: '快问快答第 3 题 · 按压通气比', x: 1240, y: 456, width: 540, height: 432,
    prefix: '', question: '单人对成人施救，按压通气比是？',
    options: [
      { id: 'fa-qk-3-a', text: '15 : 2', correct: false },
      { id: 'fa-qk-3-b', text: '30 : 2', correct: true },
      { id: 'fa-qk-3-c', text: '5 : 1', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_quick_q3',
    explanation: '成人单人或双人施救，按压与人工呼吸比都是 30 : 2：每 30 次按压后给予 2 次人工呼吸。',
    correctText: '答对了！30 次按压配 2 次人工呼吸。', wrongText: '再想想：成人单人和双人的按压通气比相同。',
    style: quickStyle, shadow: cardShadow,
  });

  const allCorrectActions = (): Action[] => [
    act.audio('fa-audio-success', false),
    act.hide('fa-qk-partial', 'fade'),
    act.show('fa-qk-win', 'pop'),
    act.show('fa-qk-confetti', 'none'),
  ];
  const partialActions = (): Action[] => [
    act.audio('fa-audio-alert', false),
    act.hide('fa-qk-win', 'fade'),
    act.hide('fa-qk-confetti', 'none'),
    act.show('fa-qk-partial', 'rise'),
  ];
  const settleActions = (): Action[] => [
    act.audio('fa-audio-click', false),
    act.branch(
      when('fa_quick_q1', 'eq', 'correct'),
      [
        act.branch(
          when('fa_quick_q2', 'eq', 'correct'),
          [act.branch(when('fa_quick_q3', 'eq', 'correct'), allCorrectActions(), partialActions())],
          partialActions(),
        ),
      ],
      partialActions(),
    ),
  ];
  interact(settleBtn, 'click', settleActions());
  clickPop(settleBtn);

  const { prev, cta } = nav('fa-qk', '下一站：课堂投票', 'fa-vote');
  const foot = footer('fa-qk-footer', 25, '玩法⑥ 限时快问快答');

  add(p, kick, num, title, sub, quickTimer, scoreCard, settleBtn, partialCard, winBanner, quiz1, quiz2, quiz3, confetti, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(quickTimer, 'zoomIn', { startMode: 'delay', delay: 200, duration: 480 });
  animate(scoreCard, 'zoomIn', { startMode: 'delay', delay: 260, duration: 480 });
  animate(settleBtn, 'pop', { startMode: 'delay', delay: 320, duration: 460 });
  animate(quiz1, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(quiz2, 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  animate(quiz3, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('fa_quick_q1', ''),
    act.setVar('fa_quick_q2', ''),
    act.setVar('fa_quick_q3', ''),
    act.hide('fa-qk-win', 'none'),
    act.hide('fa-qk-partial', 'none'),
    act.hide('fa-qk-confetti', 'none'),
  ]);
  interact(p, 'keyDown', settleActions(), { key: 's' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '最后来一场 90 秒快问快答。请一位同学点击计时器上的播放键开始倒计时，全班一起作答三道题：第一题，成人胸外按压频率——答案是 B，100 到 120 次每分；第二题，AED 提示正在分析心律时应该——答案是 B，所有人离开、不要接触患者，因为有人接触会干扰分析，放电时还可能被电击；第三题，单人对成人施救的按压通气比——答案是 B，30 比 2。三道全部答完后点击「提交成绩，查看结果」，三题全对会弹出通关横幅和彩带；如果不满 3 题，可以点题目里的「再做一次」重做后再提交。',
    goal: '在限时情境中快速回忆并准确判断 CPR 频率、AED 分析时的安全要求和按压通气比三个关键数字。',
    points: [
      '按压频率 100–120 次/分，深度 5–6 cm。',
      'AED 分析与放电时，所有人离开、不要接触患者。',
      '成人单人或双人施救，按压通气比均为 30 : 2。',
      '限时挑战先读题干再选答案，不确定时想想“哪个最救命”。',
    ],
    question: '为什么 AED 分析心律时要求“所有人离开、不要接触患者”？',
    answer: '因为任何人接触患者都会干扰心电信号分析，导致判断不准；若需要放电，接触者还可能被电击。所以听到分析提示要立刻离开，放电结束后马上恢复按压。',
    operation: '点击计时器的 ▶ 开始 90 秒倒计时；依次完成三道选择题（每题可查看解析、可点「再做一次」）；点击「提交成绩，查看结果」或按 S 键查看结果；按 F 切换全屏。',
    transition: '三轮挑战过后，来看看全班同学的第一反应是什么——下一站课堂投票。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 玩法⑦ 课堂投票

function buildVotePage(): Page {
  const p = page('fa-vote', '玩法⑦ 课堂投票', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-vt-kicker', '06 / 情景闯关 · 玩法⑦ 课堂投票');
  const num = pageNum('fa-vt-num', 26);
  const title = pageTitle('fa-vt-title', '玩法⑦ 课堂投票：你的第一反应是什么？');
  const sub = pageSub('fa-vt-sub', '现场只有你一个人，患者无意识、无呼吸。请全班举手投票，由代表点击 A–D 选项按钮实时计票；再看看右侧小结，想一想哪种选择最救命。');

  const leftPanel = shape('roundRect', {
    id: 'fa-vt-left-panel', name: '投票选项面板底板', x: 120, y: 280, width: 1080, height: 520, radius: 28,
    fill: { type: 'solid', color: '#FFFFFF' }, stroke: { color: C.rule, width: 1.5 }, shadow: cardShadow,
  });

  const questionText = t({
    id: 'fa-vt-question', name: '投票问题', x: 150, y: 296, width: 1020, height: 66,
    text: '投票：如果现场只有你一个人，患者无意识、无呼吸，你的第一反应是？',
    style: { fontSize: 26, fontWeight: 700, color: C.ink, lineHeight: 1.35, wrap: true, valign: 'middle' },
  });

  const voteRows = [
    { key: 'a', label: 'A · 先掐人中、喂水，等救护车', y: 384 },
    { key: 'b', label: 'B · 立即按压，同时呼救取 AED', y: 484 },
    { key: 'c', label: 'C · 先做 5 组人工呼吸再按压', y: 584 },
    { key: 'd', label: 'D · 先找家属确认病史再说', y: 684 },
  ];
  const voteParts = voteRows.map((row) => {
    const button = btn({
      id: `fa-vt-btn-${row.key}`, name: `投票选项按钮 ${row.key.toUpperCase()}`, x: 150, y: row.y, width: 640, height: 72,
      label: row.label, icon: '', hoverEffect: 'lift',
      style: { background: '#FFF6E5', hoverBackground: C.amberPale, textColor: C.crimsonDeep, fontSize: 21, fontWeight: 700, radius: 20, borderColor: '#E7C48A', borderWidth: 2, paddingX: 24 },
    });
    const count = t({
      id: `fa-vt-count-${row.key}`, name: `选项 ${row.key.toUpperCase()} 实时票数`, x: 810, y: row.y, width: 300, height: 72,
      text: `{{fa_vote_${row.key}}} 票 · {{if(fa_vote_total == 0, 0, round(fa_vote_${row.key} * 100 / fa_vote_total))}}%`,
      padding: 10, radius: 18, background: { type: 'solid', color: '#FFF6E5' },
      style: { fontSize: 24, fontWeight: 800, color: C.crimsonDeep, align: 'center', valign: 'middle', lineHeight: 1.2 },
    });
    interact(button, 'click', [
      act.audio('fa-audio-click', false),
      act.addVar(`fa_vote_${row.key}`, '1'),
      act.addVar('fa_vote_total', '1'),
      act.setVar('fa_vote_pick', row.key),
    ]);
    clickPop(button);
    return { button, count, row };
  });

  const rightPanel = shape('roundRect', {
    id: 'fa-vt-right-panel', name: '实时票数面板底板', x: 1230, y: 280, width: 570, height: 520, radius: 28,
    fill: { type: 'solid', color: C.crimsonDeep }, stroke: { color: '#8E2A2C', width: 2 }, shadow: darkShadow,
  });
  const rightTitle = t({
    id: 'fa-vt-right-title', name: '实时票数总览标题', x: 1260, y: 298, width: 510, height: 42,
    text: '实时票数总览', style: { fontSize: 27, fontWeight: 800, color: C.amber, valign: 'middle', letterSpacing: 1 },
  });
  const totalText = t({
    id: 'fa-vt-total', name: '总票数动态文本', x: 1260, y: 350, width: 510, height: 56,
    text: '总票数：{{fa_vote_total}} 票', style: { fontSize: 34, fontWeight: 800, color: C.onDark, valign: 'middle' },
  });
  const pickExpr = 'fa_vote_pick == "a" ? "A · 先掐人中、喂水" : fa_vote_pick == "b" ? "B · 立即按压 + 呼救取 AED" : fa_vote_pick == "c" ? "C · 先做 5 组人工呼吸" : fa_vote_pick == "d" ? "D · 先找家属确认病史" : "还没有投票"';
  const pickText = t({
    id: 'fa-vt-pick', name: '我的选择动态文本', x: 1260, y: 416, width: 510, height: 96,
    text: `我的选择：{{${pickExpr}}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.onDarkSoft, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  const summaryBtn = amberBtn({ id: 'fa-vt-summary', name: '查看投票小结按钮', label: '查看投票小结', x: 1260, y: 530, width: 250, height: 56, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });
  const resetBtn = btn({
    id: 'fa-vt-reset', name: '重置投票按钮', x: 1530, y: 530, width: 240, height: 56,
    label: '重置投票', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#8E2A2C', hoverBackground: '#A8363A', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 28, borderColor: '#E7B26B', borderWidth: 2, paddingX: 18 },
  });
  const summaryCard = cardText({
    id: 'fa-vt-summary-card', name: '投票小结卡', x: 1260, y: 606, width: 510, height: 172,
    text: '小结：正确答案是 B——立即胸外按压，同时呼救取 AED。心脏骤停时，按压与除颤越早越好；“掐人中、喂水、先做人工呼吸、等家属”都会耽误黄金 4 分钟。',
    bg: '#8E2A2C', color: C.onDark, fontSize: 18, padding: 16, radius: 20, lineHeight: 1.55, weight: 500, visible: false,
  });

  const voteHintExpr = 'fa_vote_total == 0 ? "还没有人投票：请同学们举手，点击左侧 A–D 任意按钮开始实时计票。" : (fa_vote_pick == "b" ? "你选对了！B 是最救命的第一反应：立即按压 + 呼救取 AED。" : "已记录你的选择。看完右侧小结，再想想正确答案为什么是 B。")';
  const hintText = t({
    id: 'fa-vt-hint', name: '投票结果提示动态文本', x: 120, y: 822, width: 1080, height: 56,
    text: `{{${voteHintExpr}}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.crimsonDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const noteText = t({
    id: 'fa-vt-note', name: '投票规则说明', x: 120, y: 886, width: 1080, height: 28,
    text: '计票规则：每点一次选项按钮记 1 票，右侧百分比实时更新；点「重置投票」可清空全部票数重新开始。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  interact(summaryBtn, 'click', [act.toggle('fa-vt-summary-card', 'rise'), act.audio('fa-audio-click', false)]);
  clickPop(summaryBtn);
  interact(resetBtn, 'click', [
    act.audio('fa-audio-click', false),
    act.setVar('fa_vote_a', '0'),
    act.setVar('fa_vote_b', '0'),
    act.setVar('fa_vote_c', '0'),
    act.setVar('fa_vote_d', '0'),
    act.setVar('fa_vote_total', '0'),
    act.setVar('fa_vote_pick', ''),
    act.hide('fa-vt-summary-card', 'fade'),
  ]);
  clickPop(resetBtn);

  const { prev, cta } = nav('fa-vt', '下一站：情景闯关解锁', 'fa-unlock');
  const foot = footer('fa-vt-footer', 26, '玩法⑦ 课堂投票');

  add(
    p, kick, num, title, sub, leftPanel, questionText,
    ...voteParts.flatMap((part) => [part.button, part.count]),
    rightPanel, rightTitle, totalText, pickText, summaryBtn, resetBtn, summaryCard, hintText, noteText, prev, cta, foot,
  );

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(leftPanel, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 560 });
  animate(questionText, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  voteParts.forEach((part, i) => {
    animate(part.button, 'pop', { startMode: 'delay', delay: 340 + i * 60, duration: 440 });
    animate(part.count, 'fadeIn', { startMode: 'delay', delay: 380 + i * 60 });
  });
  animate(rightPanel, 'slideInRight', { startMode: 'delay', delay: 240, duration: 560 });
  animate(rightTitle, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(totalText, 'zoomIn', { startMode: 'delay', delay: 420 });
  animate(pickText, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(summaryBtn, 'pop', { startMode: 'delay', delay: 520, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(noteText, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [act.hide('fa-vt-summary-card', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('fa-vt-summary-card', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script: '现在把问题交给全班：现场只有你一个人，患者无意识、无呼吸，你的第一反应是什么？A 先掐人中、喂水、等救护车；B 立即按压，同时呼救取 AED；C 先做 5 组人工呼吸再按压；D 先找家属确认病史。请同学们举手，再由代表依次点击对应按钮计票。大家看右侧票数：无论多数人选了什么，最救命的答案都是 B——立即开始胸外按压，同时大声呼救、让人拨打 120 并取来 AED。掐人中、喂水、单纯先吹气、等家属都会耽误黄金 4 分钟。点「查看投票小结」看完整解释，点「重置投票」可以重新投一次。',
    goal: '通过现场投票暴露直觉误区，理解“立即按压 + 呼救取 AED”才是心脏骤停时最正确的第一反应。',
    points: [
      '现场只有一人时：先按压，同时呼救、开免提拨打 120、取 AED。',
      '掐人中、喂水、等家属都不救命，只会耽误黄金 4 分钟。',
      '先做人工呼吸再按压、或只做人工呼吸，都会延长按压中断。',
      '课堂投票实时计票，可重置后再次投票对比。',
    ],
    question: '如果全班多数同学都选了 A（先掐人中、喂水），说明了什么？',
    answer: '说明很多人对心脏骤停的识别和正确反应还不熟悉。掐人中只是刺激，喂水还有误吸风险，都不能恢复心跳循环；正确做法是立即胸外按压并呼救取 AED。',
    operation: '点击左侧 A–D 按钮为对应选项计票（每次 1 票，百分比实时更新）；点击「查看投票小结」或按背景查看答案；点击「重置投票」清空票数；按 F 切换全屏。',
    transition: '投票只是热身，真正的考验来了——下一站，三关情景闯关解锁。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 玩法⑧ 情景闯关解锁

function buildUnlockPage(): Page {
  const p = page('fa-unlock', '玩法⑧ 情景闯关解锁', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-ul-kicker', '06 / 情景闯关 · 玩法⑧ 情景闯关解锁');
  const num = pageNum('fa-ul-num', 27);
  const title = pageTitle('fa-ul-title', '玩法⑧ 情景闯关：三关解锁，跑通生存链');
  const sub = pageSub('fa-ul-sub', '把整节课学到的判断、按压、AED 串成一条线：依次完成三关，每关答对后点「提交本关」解锁下一关；全部通关触发庆典，随时可重新开始。');

  const progressText = t({
    id: 'fa-ul-progress', name: '闯关进度动态文本', x: 120, y: 286, width: 420, height: 42,
    text: '闯关进度：{{fa_unlock_stage}} / 3 关',
    style: { fontSize: 24, fontWeight: 800, color: C.crimsonDeep, valign: 'middle' },
  });
  const captionExpr = 'fa_unlock_stage == "0" ? "当前关卡：第 1 关 · 判断与呼救" : fa_unlock_stage == "1" ? "当前关卡：第 2 关 · 高质量按压" : fa_unlock_stage == "2" ? "当前关卡：第 3 关 · 除颤与交接" : "三关全部完成！"';
  const captionText = t({
    id: 'fa-ul-caption', name: '当前关卡动态文本', x: 560, y: 288, width: 1100, height: 40,
    text: `{{${captionExpr}}}`,
    style: { fontSize: 22, fontWeight: 700, color: C.crimsonDeep, valign: 'middle' },
  });

  // 左侧闯关轨道
  const icon1 = icon({ id: 'fa-ul-icon-1', name: '第 1 关图标', x: 120, y: 360, width: 44, height: 44, icon: 'heart', color: C.crimson, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 });
  const card1 = cardText({ id: 'fa-ul-card-1', name: '第 1 关卡片', x: 176, y: 340, width: 344, height: 84, text: '第 1 关 · 判断与呼救', bg: C.amberPale, color: C.amberInk, fontSize: 21, padding: 18, radius: 20, weight: 700 });
  const lock2 = icon({ id: 'fa-ul-lock-2', name: '第 2 关锁定图标', x: 120, y: 460, width: 44, height: 44, icon: 'lock', color: C.muted, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 });
  const unlock2 = icon({ id: 'fa-ul-unlock-2', name: '第 2 关解锁图标', x: 120, y: 460, width: 44, height: 44, icon: 'unlock', color: C.teal, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14, visible: false });
  const card2 = cardText({ id: 'fa-ul-card-2', name: '第 2 关卡片', x: 176, y: 440, width: 344, height: 84, text: '第 2 关 · 高质量按压', bg: '#F4E8DA', color: C.muted, fontSize: 21, padding: 18, radius: 20, weight: 700 });
  const lock3 = icon({ id: 'fa-ul-lock-3', name: '第 3 关锁定图标', x: 120, y: 560, width: 44, height: 44, icon: 'lock', color: C.muted, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 });
  const unlock3 = icon({ id: 'fa-ul-unlock-3', name: '第 3 关解锁图标', x: 120, y: 560, width: 44, height: 44, icon: 'unlock', color: C.teal, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14, visible: false });
  const card3 = cardText({ id: 'fa-ul-card-3', name: '第 3 关卡片', x: 176, y: 540, width: 344, height: 84, text: '第 3 关 · 除颤与交接', bg: '#F4E8DA', color: C.muted, fontSize: 21, padding: 18, radius: 20, weight: 700 });

  const ruleText = t({
    id: 'fa-ul-rule', name: '闯关规则说明', x: 120, y: 654, width: 400, height: 124,
    text: '规则：每关答对后点「提交本关」才能解锁下一关；三关全部通关出现庆典横幅。点「重新开始闯关」可重置全部进度。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const resetBtn = ghostBtn({ id: 'fa-ul-reset', name: '重新开始闯关按钮', label: '重新开始闯关', x: 120, y: 800, width: 250, height: 50, icon: 'refresh', iconPosition: 'left', fontSize: 19 });

  const unlockStyle = {
    questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, optionBg: '#FBF3E8', optionHoverBg: '#F6E7D2',
    accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22,
  };
  const unlockFillStyle = {
    questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule, inputBg: '#FBF3E8', inputBorder: '#D9C9B2',
    focusColor: C.crimson, accent: C.crimson, correctColor: C.teal, wrongColor: C.coralDeep, fontSize: 20, questionSize: 24, radius: 22,
  };

  // 第 1 关：情景判断
  const quiz1 = quiz({
    id: 'fa-ul-quiz-1', name: '第 1 关 · 判断与呼救选择题', x: 560, y: 340, width: 1240, height: 450,
    prefix: '第 1 关 · 判断与呼救',
    question: '患者突然倒地，拍肩呼唤无反应、无正常呼吸，第一步该怎么做？',
    options: [
      { id: 'fa-ul-1-a', text: '立即胸外按压，同时让人拨打 120 并取 AED', correct: true },
      { id: 'fa-ul-1-b', text: '先掐人中并喂温水，等救护车到来', correct: false },
      { id: 'fa-ul-1-c', text: '先做 5 组人工呼吸，再考虑按压', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_unlock_quiz1',
    explanation: '确认现场安全后，轻拍双肩、大声呼唤，同时观察胸廓 5–10 秒。患者无反应、无正常呼吸时，立即开始胸外按压，并让身边的人拨打 120、取来 AED；如果只有自己，先开免提拨打 120 再按压。',
    correctText: '答对了！先呼救取 AED，同时立即按压。',
    wrongText: '再想想：掐人中、喂水、先吹气都会耽误什么？',
    style: unlockStyle, shadow: cardShadow,
  });
  const submit1 = amberBtn({ id: 'fa-ul-submit-1', name: '提交第 1 关按钮', label: '提交第 1 关', x: 560, y: 800, width: 220, height: 56, icon: 'check', iconPosition: 'left', fontSize: 21 });

  // 第 2 关：三个关键数字填空
  const fill = fillBlank({
    id: 'fa-ul-fill', name: '第 2 关 · 高质量按压填空题', x: 560, y: 340, width: 1240, height: 450,
    visible: false,
    prefix: '第 2 关 · 高质量按压',
    question: '补全高质量胸外按压的三个关键数字：',
    blanks: [
      { id: 'fa-ul-blank-1', label: '① 成人按压深度：______ cm', placeholder: '如 5–6', answers: ['5-6', '5–6', '5—6', '5~6', '5至6', '5到6', '5-6cm', '5~6cm', '5到6厘米', '6'], width: 160 },
      { id: 'fa-ul-blank-2', label: '② 按压频率：______ 次/分', placeholder: '如 100–120', answers: ['100-120', '100–120', '100—120', '100~120', '100至120', '100到120', '100120'], width: 180 },
      { id: 'fa-ul-blank-3', label: '③ 单人施救按压通气比：______', placeholder: '如 30:2', answers: ['30:2', '30：2', '30 : 2', '30比2', '30/2', '30-2'], width: 150 },
    ],
    explanation: '成人高质量 CPR 的三个关键数字：按压深度 5–6 cm，频率 100–120 次/分，单人或双人施救按压通气比均为 30 : 2。',
    correctText: '三个指标全对！5–6 cm、100–120 次/分、30 : 2。',
    wrongText: '有数字还不对：深度 5–6 cm，频率 100–120 次/分，按压通气比 30 : 2。',
    variableName: 'fa_unlock_fill',
    style: unlockFillStyle, shadow: cardShadow,
  });
  const submit2 = amberBtn({ id: 'fa-ul-submit-2', name: '提交第 2 关按钮', label: '提交第 2 关', x: 560, y: 800, width: 220, height: 56, icon: 'check', iconPosition: 'left', fontSize: 21 });
  submit2.visible = false;

  // 第 3 关：除颤与交接
  const quiz3 = quiz({
    id: 'fa-ul-quiz-3', name: '第 3 关 · 除颤与交接选择题', x: 560, y: 340, width: 1240, height: 450, visible: false,
    prefix: '第 3 关 · 除颤与交接',
    question: 'AED 放电结束后，接下来最应该做什么？',
    options: [
      { id: 'fa-ul-3-a', text: '立即恢复胸外按压，不要等待观察', correct: true },
      { id: 'fa-ul-3-b', text: '等患者自己恢复，先观察几分钟', correct: false },
      { id: 'fa-ul-3-c', text: '先撕下电极片，检查皮肤情况', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fa_unlock_quiz3',
    explanation: 'AED 放电后应立即恢复胸外按压，不要等待观察，也不要撕下电极片；约 2 分钟后 AED 会自动再次分析心律，必要时再次放电。',
    correctText: '答对了！放电后马上恢复按压，不等待。',
    wrongText: '再想想：放电后患者的心脏需要按压和血流支持。',
    style: unlockStyle, shadow: cardShadow,
  });
  const submit3 = amberBtn({ id: 'fa-ul-submit-3', name: '提交第 3 关按钮', label: '提交第 3 关', x: 560, y: 800, width: 220, height: 56, icon: 'check', iconPosition: 'left', fontSize: 21 });
  submit3.visible = false;

  const toast = tipPill('fa-ul-toast', '闯关未通过提示', 820, 804, 980, 46, '还没答对：请先完成本关题目，答对后再点「提交本关」。', 19);
  const winBanner = banner({
    id: 'fa-ul-win', name: '三关通关庆典横幅', x: 600, y: 400, width: 1160, height: 150,
    iconName: 'trophy', accent: C.amberDeep, bg: '#FFFFFF', stroke: C.amber,
    title: '三关全部通关！情景闯关完成',
    body: '从判断呼救 → 高质量按压 → AED 除颤与交接，你已经把整条生存链跑通了。真实急救时：先保安全、大声呼救、持续按压、尽早除颤。',
    titleColor: C.crimsonDeep, bodyColor: C.body,
  });
  const confetti = effect({
    id: 'fa-ul-confetti', name: '三关通关彩带特效', x: 120, y: 280, width: 1680, height: 630,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, C.onDark, '#FDBA74'], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  interact(submit1, 'click', [
    act.audio('fa-audio-click', false),
    act.branch(when('fa_unlock_quiz1', 'eq', 'correct'), [
      act.hide('fa-ul-toast', 'fade'),
      act.setVar('fa_unlock_stage', '1'),
      act.hide('fa-ul-quiz-1', 'fade'),
      act.hide('fa-ul-submit-1', 'fade'),
      act.hide('fa-ul-lock-2', 'fade'),
      act.show('fa-ul-unlock-2', 'pop'),
      act.show('fa-ul-fill', 'slideRight'),
      act.show('fa-ul-submit-2', 'pop'),
      act.audio('fa-audio-success', false),
    ], [
      act.show('fa-ul-toast', 'rise'),
      act.audio('fa-audio-alert', false),
    ]),
  ]);
  clickPop(submit1);

  interact(submit2, 'click', [
    act.audio('fa-audio-click', false),
    act.branch(when('fa_unlock_fill', 'eq', '1'), [
      act.hide('fa-ul-toast', 'fade'),
      act.setVar('fa_unlock_stage', '2'),
      act.hide('fa-ul-fill', 'fade'),
      act.hide('fa-ul-submit-2', 'fade'),
      act.hide('fa-ul-lock-3', 'fade'),
      act.show('fa-ul-unlock-3', 'pop'),
      act.show('fa-ul-quiz-3', 'slideRight'),
      act.show('fa-ul-submit-3', 'pop'),
      act.audio('fa-audio-success', false),
    ], [
      act.show('fa-ul-toast', 'rise'),
      act.audio('fa-audio-alert', false),
    ]),
  ]);
  clickPop(submit2);

  interact(submit3, 'click', [
    act.audio('fa-audio-click', false),
    act.branch(when('fa_unlock_quiz3', 'eq', 'correct'), [
      act.hide('fa-ul-toast', 'fade'),
      act.setVar('fa_unlock_stage', '3'),
      act.hide('fa-ul-quiz-3', 'fade'),
      act.hide('fa-ul-submit-3', 'fade'),
      act.show('fa-ul-win', 'pop'),
      act.show('fa-ul-confetti', 'none'),
      act.audio('fa-audio-success', false),
    ], [
      act.show('fa-ul-toast', 'rise'),
      act.audio('fa-audio-alert', false),
    ]),
  ]);
  clickPop(submit3);

  const resetUnlock = (): Action[] => [
    act.audio('fa-audio-click', false),
    act.setVar('fa_unlock_stage', '0'),
    act.setVar('fa_unlock_quiz1', ''),
    act.setVar('fa_unlock_fill', ''),
    act.setVar('fa_unlock_quiz3', ''),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetUnlock());

  const { prev, cta } = nav('fa-ul', '下一站：复盘与行动', 'fa-ch7');
  const foot = footer('fa-ul-footer', 27, '玩法⑧ 情景闯关解锁');

  add(
    p, kick, num, title, sub, progressText, captionText,
    icon1, card1, lock2, unlock2, card2, lock3, unlock3, card3, ruleText, resetBtn,
    quiz1, submit1, fill, submit2, quiz3, submit3, toast, winBanner, confetti, prev, cta, foot,
  );

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(progressText, 'zoomIn', { startMode: 'delay', delay: 200 });
  animate(captionText, 'fadeIn', { startMode: 'delay', delay: 240 });
  animate(icon1, 'pop', { startMode: 'delay', delay: 280 });
  animate(card1, 'riseIn', { startMode: 'delay', delay: 260 });
  animate(lock2, 'pop', { startMode: 'delay', delay: 340 });
  animate(card2, 'riseIn', { startMode: 'delay', delay: 320 });
  animate(lock3, 'pop', { startMode: 'delay', delay: 400 });
  animate(card3, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(ruleText, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(quiz1, 'slideInRight', { startMode: 'delay', delay: 300, duration: 600 });
  animate(submit1, 'pop', { startMode: 'delay', delay: 560, duration: 440 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'pageEnter', [
    act.setVar('fa_unlock_stage', '0'),
    act.setVar('fa_unlock_quiz1', ''),
    act.setVar('fa_unlock_fill', ''),
    act.setVar('fa_unlock_quiz3', ''),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '这是整节课的综合演练：三关解锁，把生存链跑通。第一关，判断与呼救：患者突然倒地，拍肩呼唤无反应、无正常呼吸，第一步应该立即胸外按压，同时让人拨打 120 并取 AED，答案是 A；答对后点「提交第 1 关」。第二关，高质量按压：补全三个关键数字——成人按压深度 5 到 6 厘米，频率 100 到 120 次每分，单人施救按压通气比 30 比 2；填好后点「提交检查」，再点「提交第 2 关」。第三关，除颤与交接：AED 放电结束后应该立即恢复胸外按压，不等待观察、不撕电极片，约 2 分钟后 AED 会自动再次分析，答案是 A；答对后点「提交第 3 关」，就能看到全部通关的庆典横幅。每关答对才能解锁下一关，点「重新开始闯关」可以重置全部进度再来一次。',
    goal: '把判断呼救、高质量按压、AED 除颤三个环节串联起来，在闯关情境中完成完整生存链的决策与关键数字回忆。',
    points: [
      '第 1 关：无反应、无正常呼吸 → 立即按压 + 呼救取 AED。',
      '第 2 关：深度 5–6 cm、频率 100–120 次/分、按压通气比 30 : 2。',
      '第 3 关：放电后立即恢复按压；约 2 分钟后 AED 再次分析。',
      '每关答对并点「提交本关」才能解锁下一关，三关全过触发庆典。',
    ],
    question: '为什么把这三关放在一起练？',
    answer: '因为心脏骤停的抢救是一条环环相扣的生存链：识别呼救、高质量按压、尽早除颤缺一不可，任何一环延误都会降低存活率；串联练习能帮助我们在真实情景中自动按顺序行动。',
    operation: '完成第 1 关选择题后点「提交第 1 关」；第 2 关填空后先点「提交检查」再点「提交第 2 关」；第 3 关选择题后点「提交第 3 关」；未答对时会出现提示条；点「重新开始闯关」可重置三关进度；按 F 切换全屏。',
    transition: '三关都闯过了，最后我们把整节课收个尾：复盘要点，并把行动带回生活。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 急救包与行动清单

function buildKitPage(): Page {
  const p = page('fa-kit', '急救包与行动清单', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const kick = kicker('fa-kt-kicker', '07 / 复盘与行动 · FIRST-AID KIT');
  const num = pageNum('fa-kt-num', 29);
  const title = pageTitle('fa-kt-title', '急救包与行动清单：把准备做在平时');
  const sub = pageSub('fa-kt-sub', '一个随手可取的急救包、一个知道位置的 AED、一条会打的 120——这是你能为身边人做的最好准备。点击图中圆点看物资用途，再完成行动打卡。');

  const kitArt = img({
    id: 'fa-kt-art', name: '家庭急救包物资示意插画', x: 120, y: 280, width: 760, height: 460,
    assetId: 'fa-asset-kit', fit: 'contain', radius: 26,
    alt: '家庭急救包插画：绯红色急救箱上放着无菌纱布、弹性绷带、速冷冰袋，箱体上方是急救毯、碘伏棉签和一次性手套，右侧列出物资用途说明。',
    shadow: cardShadow,
  });

  const kitSpots = [
    { id: 'fa-kt-hs-1', name: '无菌纱布热点', x: 251, y: 609, label: '无菌纱布', color: C.crimson, pos: 'bottom' as const, tip: '无菌纱布用于覆盖伤口、压迫止血；大号敷料至少备 5 包，搭配弹性绷带可做加压包扎与固定。' },
    { id: 'fa-kt-hs-2', name: '速冷冰袋热点', x: 483, y: 604, label: '速冷冰袋', color: C.blue, pos: 'bottom' as const, tip: '速冷冰袋用于扭伤、挫伤急性期冷敷：隔一层布每次 15–20 分钟；也可在发热时辅助物理降温。' },
    { id: 'fa-kt-hs-3', name: '急救毯热点', x: 238, y: 510, label: '急救毯', color: C.teal, pos: 'top' as const, tip: '急救毯能反射体温、减少热量散失，用于预防失温与休克；患者意识不清或伤情较重时，覆盖保暖并尽快送医。' },
  ];
  const kitHotspots = kitSpots.map((spec) => {
    const node = hotspot({
      id: spec.id, name: spec.name, x: spec.x, y: spec.y, width: 48, height: 48,
      label: spec.label, labelColor: C.crimsonDeep, labelPosition: spec.pos, color: spec.color, pulse: true, tipWidth: 320, tip: spec.tip,
    });
    interact(node, 'click', [act.audio('fa-audio-click', false)]);
    return node;
  });

  const maintainCard = cardText({
    id: 'fa-kt-maintain', name: '急救包放置与维护卡', x: 120, y: 756, width: 760, height: 132,
    text: '放置与维护：放在家中显眼、好拿且儿童不易误触的位置；每半年检查一次有效期、药品性状与橡胶制品老化情况；带家人认一遍每件物品的用途。',
    bg: C.tealPale, color: C.tealDeep, fontSize: 19, padding: 18, radius: 20, lineHeight: 1.55, weight: 600,
  });

  const kitTable = table({
    id: 'fa-kt-table', name: '急救包物资与用途表格', x: 920, y: 280, width: 880, height: 250,
    columns: ['物资', '主要用途', '数量建议'],
    rows: [
      ['无菌纱布 / 敷料', '覆盖伤口、压迫止血', '大号 5 包以上'],
      ['弹性绷带', '固定敷料、加压包扎', '2–3 卷'],
      ['速冷冰袋', '扭伤挫伤急性期冷敷', '2 个'],
      ['急救毯', '保暖、预防失温与休克', '1 张'],
    ],
    columnWeights: [1.15, 2.05, 1.0],
    style: { headerBg: C.crimson, headerColor: C.onDark, rowBg: '#FFFFFF', altRowBg: '#FBF1E6', borderColor: C.rule, borderWidth: 1, textColor: C.ink, fontSize: 17, headerFontSize: 18, paddingX: 14, rowHeight: 50, headerHeight: 46, radius: 18, align: 'left' },
    shadow: cardShadow,
  });

  const kitTabs = tabs({
    id: 'fa-kt-tabs', name: '不同场景急救包配置标签页', x: 920, y: 540, width: 880, height: 210,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'fa-kt-tab-1', label: '家庭', title: '家庭：放在显眼好拿处', body: '放在客厅或卧室显眼好拿处，老人小孩都认识；每半年检查有效期与药品。', icon: 'home' },
      { id: 'fa-kt-tab-2', label: '校园', title: '校园：与 AED 一起布点', body: '教室、体育馆、实验室各配一个并贴位置图；每学期清点，并纳入安全演练。', icon: 'graduationCap' },
      { id: 'fa-kt-tab-3', label: '出行', title: '出行：便携小包随身带', body: '自驾或徒步带便携包：创可贴、纱布、消毒棉签、退热贴、常用药与药物清单。', icon: 'briefcase' },
    ],
    style: { accent: C.crimson, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F4E8DA', activeTabColor: C.crimson, tabColor: C.muted, titleColor: C.crimsonDeep, bodyColor: C.body, tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 22, tabSize: 18 },
  });
  interact(kitTabs, 'doubleClick', [act.audio('fa-audio-click', false)]);

  const packDefs = [
    { key: '1', id: 'fa-kt-pack-1', label: '知道 AED 位置' },
    { key: '2', id: 'fa-kt-pack-2', label: '会做 30 次按压' },
    { key: '3', id: 'fa-kt-pack-3', label: '完成一次演练' },
    { key: '4', id: 'fa-kt-pack-4', label: '教会家人急救' },
  ];
  const packButtons = packDefs.map((def, i) => {
    const button = btn({
      id: def.id, name: `行动打卡按钮 · ${def.label}`, x: 920 + i * 225, y: 762, width: 205, height: 52,
      label: def.label, icon: '', hoverEffect: 'lift',
      style: { background: '#FFF6E5', hoverBackground: C.amberPale, textColor: C.crimsonDeep, fontSize: 17, fontWeight: 700, radius: 26, borderColor: '#E7C48A', borderWidth: 2, paddingX: 8 },
    });
    interact(button, 'click', [
      act.audio('fa-audio-click', false),
      act.branch(when(`fa_pack_${def.key}`, 'neq', '1'), [
        act.setVar(`fa_pack_${def.key}`, '1'),
        act.addVar('fa_pack_check', '1'),
        act.audio('fa-audio-success', false),
      ], []),
    ]);
    clickPop(button);
    return button;
  });
  const checkText = t({
    id: 'fa-kt-check', name: '行动打卡动态统计', x: 920, y: 826, width: 880, height: 40,
    text: '已打卡 {{fa_pack_check}} / 4 项行动 · {{fa_pack_check == "4" ? "全部完成，行动力满分！" : "继续打卡，把准备做在平时"}}',
    style: { fontSize: 21, fontWeight: 700, color: C.crimsonDeep, align: 'center', valign: 'middle' },
  });

  const { prev, cta } = nav('fa-kt', '下一站：课堂小结', 'fa-summary');
  const foot = footer('fa-kt-footer', 29, '急救包与行动清单');

  add(p, kick, num, title, sub, kitArt, ...kitHotspots, maintainCard, kitTable, kitTabs, ...packButtons, checkText, prev, cta, foot);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(kitArt, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  kitHotspots.forEach((spot, i) => animate(spot, 'pop', { startMode: 'delay', delay: 500 + i * 70, duration: 420 }));
  animate(maintainCard, 'riseIn', { startMode: 'delay', delay: 620, duration: 520 });
  animate(kitTable, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(kitTabs, 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  packButtons.forEach((b, i) => animate(b, 'pop', { startMode: 'delay', delay: 560 + i * 50, duration: 420 }));
  animate(checkText, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 880 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '救命的本领要配上准备好的工具。左边是家庭急救包，请同学们依次点击图上的三个圆点：无菌纱布用来覆盖伤口、压迫止血，大号敷料至少备 5 包；速冷冰袋用于扭伤挫伤急性期冷敷，隔一层布每次 15 到 20 分钟；急救毯能反射体温、减少热量散失，预防失温与休克。急救包要放在显眼、好拿、儿童不易误触的地方，每半年检查一次有效期和药品性状。右侧表格列出了建议物资和数量，标签页里是家庭、校园、出行三种场景的配置要点。最后请同学们做行动打卡：知道 AED 位置、会做 30 次按压、完成一次演练、教会家人急救，每点一项就多一份准备。',
    goal: '了解家庭急救包的核心物资、放置维护方法与不同场景配置，并完成四项可落地的行动打卡。',
    points: [
      '核心物资：无菌纱布、弹性绷带、速冷冰袋、急救毯、碘伏棉签、一次性手套等。',
      '放置原则：显眼、好拿、儿童不易误触；每半年检查有效期与药品性状。',
      '不同场景：家庭固定存放、校园与 AED 一起布点、出行便携随带。',
      '行动打卡：知道 AED 位置、会做 30 次按压、完成一次演练、教会家人。',
    ],
    question: '为什么急救包里的敷料和绷带要“大号多备”？',
    answer: '大号敷料覆盖面积大、吸液多，能对较大伤口有效压迫止血；多备几包可以应对多处伤或多层加压包扎，避免敷料不够用而延误止血。',
    operation: '点击插画上的三个圆点查看物资用途；点击表格上方的标签切换家庭/校园/出行配置；依次点击四个行动打卡按钮，观察下方动态统计；按 F 切换全屏。',
    transition: '工具和行动都准备好了，最后我们把这节课的要点收拢，并许下一个行动承诺。',
  });
  return p;
}

// ---------------------------------------------------------------- 30 课堂小结与行动号召

function buildSummaryPage(): Page {
  const p = page('fa-summary', '急救复盘与行动', { type: 'gradient', color: '#2E0A0C', color2: '#5C1215', angle: 140 });

  const halo = shape('ellipse', { id: 'fa-sm-halo', name: '暖光光晕', x: 1340, y: 90, width: 520, height: 520, fill: { type: 'solid', color: C.amber, opacity: 0.08 } });
  const ring = shape('ellipse', { id: 'fa-sm-ring', name: '心电轨道环', x: 1390, y: 140, width: 420, height: 420, fill: { type: 'none', color: C.amber }, stroke: { color: C.amber, width: 2, opacity: 0.24 } });
  const heartDeco = icon({ id: 'fa-sm-heart', name: '金色爱心装饰', x: 1600, y: 150, width: 120, height: 120, icon: 'heart', color: C.amber, strokeWidth: 2.4 });

  const kick = kicker('fa-sm-kicker', '07 / 复盘与行动 · SUMMARY', C.amber);
  const num = pageNum('fa-sm-num', 30, C.onDarkMuted);
  const title = pageTitle('fa-sm-title', '课堂小结：生命接力，从你开始', C.onDark, 1460);
  const sub = pageSub('fa-sm-sub', '今天记住四件事：识别与呼救、高质量 CPR、AED 四步、其他急症处理；把该做的准备，从今天开始做起。', C.onDarkSoft, 1560);

  const cardDefs = [
    { id: 'fa-sm-card-1', x: 120, bg: '#8E2A2C', text: '01 识别与呼救\n· 轻拍双肩，观察胸廓 5–10 秒\n· 无反应、无正常呼吸 → 按压\n· 拨打 120，说清地点与情况' },
    { id: 'fa-sm-card-2', x: 540, bg: '#6E1619', text: '02 高质量 CPR\n· 两乳头连线中点、掌根叠放\n· 深度 5–6 cm，频率 100–120\n· 按压通气比 30 : 2，充分回弹' },
    { id: 'fa-sm-card-3', x: 960, bg: '#8E2A2C', text: '03 AED 四步走\n· 开机 → 贴片 → 分析 → 放电\n· 分析、放电时所有人离开\n· 放电后立即恢复按压' },
    { id: 'fa-sm-card-4', x: 1380, bg: '#6E1619', text: '04 其他急症\n· 卡喉：海姆立克腹部冲击\n· 烫伤：流动冷水冲 15–20 分钟\n· 骨折制动固定，中暑降温' },
  ];
  const summaryCards = cardDefs.map((def, i) => cardText({
    id: def.id, name: `课堂小结卡 ${i + 1}`, x: def.x, y: 286, width: 400, height: 220,
    text: def.text, bg: def.bg, color: C.onDark, fontSize: 20, padding: 20, radius: 22, lineHeight: 1.62, weight: 500,
  }));

  const progressLabel = t({
    id: 'fa-sm-progress-label', name: '课程进度说明', x: 120, y: 530, width: 760, height: 34,
    text: '本课共 30 页 · 约 60 分钟 · 已完成全部学习',
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, valign: 'middle' },
  });
  const progressBar = progress({
    id: 'fa-sm-progress', name: '课程完成度进度条', x: 120, y: 576, width: 740, height: 26,
    value: 100, orientation: 'horizontal', trackColor: '#6E1619', fillColor: C.amber, fillColor2: '#FCD34D',
    radius: 13, showLabel: false, labelColor: C.onDark, fontSize: 16, labelPosition: 'right',
  });

  const pledgeBtn = amberBtn({ id: 'fa-sm-pledge', name: '完成行动承诺按钮', label: '完成行动承诺', x: 900, y: 536, width: 260, height: 58, icon: 'heart', iconPosition: 'left', fontSize: 22 });
  const pledgeCount = t({
    id: 'fa-sm-pledge-count', name: '行动承诺动态计数', x: 1180, y: 546, width: 620, height: 40,
    text: '已收到 {{fa_pledge}} 份行动承诺',
    style: { fontSize: 24, fontWeight: 700, color: C.amber, valign: 'middle' },
  });

  const darkGhost = { background: '#8E2A2C', hoverBackground: '#A8363A', textColor: C.onDark, fontSize: 20, fontWeight: 600, radius: 26, borderColor: '#E7B26B', borderWidth: 2, paddingX: 16 };
  const toCh1 = btn({ id: 'fa-sm-to-ch1', name: '回到第 1 章按钮', x: 120, y: 620, width: 210, height: 52, label: '回到第 1 章', icon: 'flag', iconPosition: 'left', hoverEffect: 'lift', style: darkGhost });
  const toCover = btn({ id: 'fa-sm-to-cover', name: '回到封面按钮', x: 350, y: 620, width: 180, height: 52, label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift', style: darkGhost });
  const fullBtn = btn({ id: 'fa-sm-full', name: '全屏演示按钮', x: 550, y: 620, width: 180, height: 52, label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'lift', style: darkGhost });
  const replayBtn = btn({ id: 'fa-sm-replay', name: '再学一遍按钮', x: 750, y: 620, width: 180, height: 52, label: '再学一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift', style: darkGhost });

  const pledgeCard = cardText({
    id: 'fa-sm-pledge-card', name: '行动承诺卡', x: 120, y: 688, width: 1680, height: 84,
    text: '行动承诺：遇到紧急情况时，我将先确认现场安全、大声呼救、拨打 120，并立即开始胸外按压、尽快取来 AED——我愿意成为身边人的“第一目击者”。',
    bg: '#8E2A2C', color: C.onDark, fontSize: 21, padding: 18, radius: 22, lineHeight: 1.55, weight: 500, align: 'center', visible: false,
  });
  const quote = t({
    id: 'fa-sm-quote', name: '结课寄语', x: 120, y: 786, width: 1680, height: 50,
    text: '记住：你不是医生，但你可以是第一个伸出手的人。',
    style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 700, color: C.amber, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
  const homework = t({
    id: 'fa-sm-homework', name: '课后行动任务', x: 120, y: 856, width: 1680, height: 44,
    text: '课后行动：和家人一起找到小区或学校最近的 AED，并把家里的急救包对照清单补全。',
    style: { fontSize: 22, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'middle' },
  });

  const confetti = effect({
    id: 'fa-sm-confetti', name: '行动承诺彩带特效', x: 120, y: 280, width: 1680, height: 640,
    kind: 'confetti', colors: [C.amber, C.coral, C.teal, C.onDark, '#FDBA74'], count: 48, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const foot = footer('fa-sm-footer', 30, '课堂小结与行动号召', '#A67C72');

  interact(pledgeBtn, 'click', [
    act.audio('fa-audio-click', false),
    act.addVar('fa_pledge', '1'),
    act.show('fa-sm-pledge-card', 'rise'),
    act.show('fa-sm-confetti', 'none'),
    act.audio('fa-audio-success', false),
  ]);
  clickPop(pledgeBtn);

  interact(toCh1, 'click', [act.audio('fa-audio-click', false), act.goto('fa-ch1')]);
  clickPop(toCh1);
  interact(toCover, 'click', [act.audio('fa-audio-click', false), act.goto('fa-cover')]);
  clickPop(toCover);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  clickPop(fullBtn);
  interact(replayBtn, 'click', [act.audio('fa-audio-click', false), act.restart()]);
  clickPop(replayBtn);

  add(
    p, halo, ring, heartDeco, kick, num, title, sub,
    ...summaryCards, progressLabel, progressBar, pledgeBtn, pledgeCount,
    toCh1, toCover, fullBtn, replayBtn, pledgeCard, quote, homework, confetti, foot,
  );

  startLoop(halo, 'pulseLoop', 0, 5200);
  startLoop(heartDeco, 'float', 0, 3600);
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  summaryCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 70, duration: 520 }));
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(progressBar, 'barFill', { startMode: 'delay', delay: 520, duration: 900 });
  animate(pledgeBtn, 'zoomIn', { startMode: 'delay', delay: 560 });
  animate(pledgeCount, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(toCh1, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(toCover, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(replayBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(quote, 'riseIn', { startMode: 'delay', delay: 820, duration: 560 });
  animate(homework, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 920, duration: 440 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fa-ch1')], { key: '1' });

  richNotes(p, {
    minutes: 2,
    script: '今天这节急救课，我们记住四件事。第一，识别与呼救：轻拍双肩、大声呼唤，观察胸廓 5 到 10 秒；无反应、无正常呼吸时，立即按压并让人拨打 120、取来 AED。第二，高质量 CPR：两乳头连线中点、掌根叠放，深度 5 到 6 厘米，频率 100 到 120 次每分，按压通气比 30 比 2，保证胸廓充分回弹。第三，AED 四步：开机、贴片、分析、放电；分析和放电时所有人离开，放电后立即恢复按压。第四，其他急症：卡喉用海姆立克腹部冲击，烫伤用流动冷水冲 15 到 20 分钟，骨折制动固定，中暑转移降温。现在请同学们点击「完成行动承诺」，把今天的收获变成一句承诺；也可以回到第 1 章复习、回到封面，或点「再学一遍」重新开始。课后请和家人一起找到最近的 AED，并对照清单补全家里的急救包。',
    goal: '系统回顾全课四大模块的核心知识与关键数字，并通过行动承诺与课后任务把急救意识转化为日常准备。',
    points: [
      '识别与呼救：轻拍双肩、观察胸廓 5–10 秒，无反应无正常呼吸立即按压并呼救。',
      '高质量 CPR：深度 5–6 cm、频率 100–120 次/分、按压通气比 30 : 2、充分回弹。',
      'AED 四步：开机 → 贴片 → 分析 → 放电；分析放电时所有人离开，放电后立即按压。',
      '其他急症：海姆立克、冷水冲烫伤、骨折制动、中暑降温。',
    ],
    question: '如果只让你把今天学到的急救知识教给家人一句话，你会说什么？',
    answer: '示例：看到有人突然倒地无反应、无呼吸，先确保安全、大声呼救并拨打 120，立刻在胸部正中用力快速按压，同时尽快取来 AED——按压和除颤越早越好。',
    operation: '点击「完成行动承诺」查看承诺卡与彩带特效，动态计数会累加；点击下方按钮可回到第 1 章、回到封面、切换全屏或再学一遍；按 1 回到第 1 章，按 F 切换全屏。',
    transition: '课程到这里就结束了。愿你记住的不只是知识，更是那句——你不是医生，但你可以是第一个伸出手的人。',
  });
  return p;
}

// ---------------------------------------------------------------- 模板导出

const CHAPTER_SPECS: ChapterSpec[] = [
  {
    id: 'fa-ch1', name: '第 1 章 · 认识急救', pageIndex: 2, chapterIndex: '01',
    title: '认识急救', subtitle: '为什么黄金 4 分钟决定生死',
    desc: '心脏骤停后的最初几分钟决定生死。先认识黄金 4 分钟与生存链，明白“第一目击者”为什么如此重要。',
    missions: '① 说出黄金 4 分钟的含义\n② 认清急救生存链的六个环节\n③ 说出一名第一目击者能做的三件事',
    tags: ['黄金 4 分钟', '生存链', '第一目击者'], iconName: 'heart',
    hotspots: [
      { id: 'fa-ch1-hs-1', label: '4 分钟', tip: '倒地后 4 分钟内开始有效按压与除颤，存活率最高；之后每延迟 1 分钟，存活率下降约 7%–10%。', color: C.crimson },
      { id: 'fa-ch1-hs-2', label: '六环', tip: '急救生存链六环：早识别与呼救、早 CPR、早除颤、早高级生命支持、早综合治疗、早康复。', color: C.amber },
      { id: 'fa-ch1-hs-3', label: '第一目击者', tip: '第一目击者能做的三件事：确认安全并呼救、立即胸外按压、尽快取来并使用 AED。', color: C.teal },
    ],
    cta: { label: '进入第 1 站：生死时速', pageId: 'fa-golden' },
    skip: { label: '直接挑战小游戏', pageId: 'fa-whack' },
    bgAngle: 135,
  },
  {
    id: 'fa-ch2', name: '第 2 章 · 识别与呼救', pageIndex: 6, chapterIndex: '02',
    title: '识别与呼救', subtitle: '10 秒判断 · 正确拨打 120',
    desc: '呼救前先看清：患者有没有反应？有没有正常呼吸？这一站练就 10 秒判断力，并学会在电话里把关键信息一次说清。',
    missions: '① 10 秒内判断反应与呼吸\n② 说清 120 报警四要素\n③ 学会呼救与分工协作',
    tags: ['10 秒判断', '120 报警', '分工协作'], iconName: 'bell',
    hotspots: [
      { id: 'fa-ch2-hs-1', label: '看反应', tip: '轻拍双肩、大声呼唤；无反应时立即呼救，并观察胸廓起伏 5–10 秒。', color: C.crimson },
      { id: 'fa-ch2-hs-2', label: '看呼吸', tip: '没有呼吸或只有濒死喘息，都按心脏骤停处理：立即胸外按压。', color: C.amber },
      { id: 'fa-ch2-hs-3', label: '打 120', tip: '拨打 120 说清地点、患者情况、人数与联系方式；开免提按接线员指引操作。', color: C.teal },
    ],
    cta: { label: '进入第 2 站：拨打 120', pageId: 'fa-call' },
    skip: { label: '直接挑战小游戏', pageId: 'fa-whack' },
    bgAngle: 125,
  },
  {
    id: 'fa-ch3', name: '第 3 章 · 心肺复苏', pageIndex: 10, chapterIndex: '03',
    title: '心肺复苏', subtitle: '胸外按压与人工呼吸的规范动作',
    desc: '按压位置、深度、频率、回弹、通气——高质量 CPR 的每个细节都关乎成败。这一站，我们把手放对、把节奏稳住。',
    missions: '① 找准按压位置与手势\n② 做到 5–6 cm、100–120 次/分\n③ 掌握 30 : 2 与人工呼吸要点',
    tags: ['高质量按压', '30 : 2', '人工呼吸'], iconName: 'heart',
    hotspots: [
      { id: 'fa-ch3-hs-1', label: '按压位置', tip: '两乳头连线中点、胸骨下半部；掌根叠放、双手交扣、手臂垂直，用上身重量下压。', color: C.crimson },
      { id: 'fa-ch3-hs-2', label: '深度频率', tip: '成人按压深度 5–6 cm，频率 100–120 次/分，每次按压后让胸廓充分回弹。', color: C.amber },
      { id: 'fa-ch3-hs-3', label: '30 : 2', tip: '每 30 次按压给予 2 次人工呼吸；人工呼吸前先开放气道，吹气约 1 秒、见胸廓抬起。', color: C.teal },
    ],
    cta: { label: '进入第 3 站：胸外按压', pageId: 'fa-compress' },
    skip: { label: '直接挑战节拍游戏', pageId: 'fa-rhythm' },
    bgAngle: 140,
  },
  {
    id: 'fa-ch4', name: '第 4 章 · AED 除颤', pageIndex: 16, chapterIndex: '04',
    title: 'AED 除颤', subtitle: '开机、贴片、分析、放电四步走',
    desc: 'AED 是“会说话的生命按钮”。认识它的结构与原理，记住四步操作和电极片位置，关键时刻不犹豫地开机。',
    missions: '① 认识 AED 的组成与原理\n② 找准成人电极片位置\n③ 四步操作：开机—贴片—分析—放电',
    tags: ['AED 四步', '电极片', '尽早除颤'], iconName: 'zap',
    hotspots: [
      { id: 'fa-ch4-hs-1', label: '开机', tip: '发现患者无反应、无呼吸，尽快取来 AED，开机后按语音提示操作。', color: C.crimson },
      { id: 'fa-ch4-hs-2', label: '贴片', tip: '成人电极片：右上胸（右锁骨下）与左下胸（左乳头外侧）；皮肤潮湿先擦干，避开植入装置。', color: C.amber },
      { id: 'fa-ch4-hs-3', label: '分析放电', tip: 'AED 分析心律与放电时，所有人离开、不要接触患者；放电后立即恢复按压。', color: C.teal },
    ],
    cta: { label: '进入第 4 站：认识 AED', pageId: 'fa-aed' },
    skip: { label: '直接挑战排序赛', pageId: 'fa-aedgame' },
    bgAngle: 150,
  },
  {
    id: 'fa-ch5', name: '第 5 章 · 其他急症', pageIndex: 20, chapterIndex: '05',
    title: '其他急症', subtitle: '海姆立克、烫伤、骨折与中暑',
    desc: '除了心脏骤停，生活中还有气道梗阻、烫伤、骨折与中暑。这一站学会识别危险信号，用最简单正确的方法第一时间处理。',
    missions: '① 气道梗阻：识别并做腹部冲击\n② 烫伤冷水冲，骨折先制动\n③ 中暑迅速降温、意识不清呼救',
    tags: ['海姆立克', '烫伤急救', '骨折中暑'], iconName: 'shield',
    hotspots: [
      { id: 'fa-ch5-hs-1', label: '海姆立克', tip: '患者不能说话、咳嗽或呼吸时，立即腹部冲击：握拳置脐上两横指，向内、向上快速冲击。', color: C.crimson },
      { id: 'fa-ch5-hs-2', label: '烫伤骨折', tip: '烫伤：流动冷水冲 15–20 分钟；疑似骨折：制动、不搬动、就地固定并拨打 120。', color: C.amber },
      { id: 'fa-ch5-hs-3', label: '中暑降温', tip: '迅速转移阴凉通风处、解开衣物、物理降温；意识不清立即拨打 120。', color: C.teal },
    ],
    cta: { label: '进入第 5 站：海姆立克', pageId: 'fa-heimlich' },
    skip: { label: '直接挑战情景决策', pageId: 'fa-scenario' },
    bgAngle: 130,
  },
  {
    id: 'fa-ch6', name: '第 6 章 · 情景闯关', pageIndex: 24, chapterIndex: '06',
    title: '情景闯关', subtitle: '综合演练：从倒地到交接',
    desc: '把学到的每一步放进真实情景：限时快答、现场投票、三关解锁。这一站，考验你在压力下还能不能做出最救命的决定。',
    missions: '① 90 秒内完成三道关键数字题\n② 参与课堂投票说出第一反应\n③ 依次解锁三关，跑通生存链',
    tags: ['限时快答', '课堂投票', '三关解锁'], iconName: 'flag',
    hotspots: [
      { id: 'fa-ch6-hs-1', label: '限时快答', tip: '90 秒三道题：按压频率 100–120 次/分，AED 分析时所有人离开，按压通气比 30 : 2。', color: C.crimson },
      { id: 'fa-ch6-hs-2', label: '课堂投票', tip: '现场只有你一个人时，第一反应应是立即按压，同时呼救、开免提拨打 120 并取 AED。', color: C.amber },
      { id: 'fa-ch6-hs-3', label: '三关解锁', tip: '第 1 关判断呼救，第 2 关补全三个关键数字，第 3 关掌握放电后的处理；答对并提交才能解锁下一关。', color: C.teal },
    ],
    cta: { label: '进入第 6 站：快问快答', pageId: 'fa-quick' },
    skip: { label: '直达第三关：通关庆典', pageId: 'fa-unlock' },
    bgAngle: 145,
  },
  {
    id: 'fa-ch7', name: '第 7 章 · 复盘与行动', pageIndex: 28, chapterIndex: '07',
    title: '复盘与行动', subtitle: '把急救技能带回生活与校园',
    desc: '最后一站，把四件事收拢成一张清单：补齐急救包、找到 AED、许下承诺，并把这节课带回你的家庭与校园。',
    missions: '① 补齐家庭急救包的必备物资\n② 找到身边最近的 AED\n③ 完成四项行动打卡与承诺',
    tags: ['急救包', '行动打卡', '行动承诺'], iconName: 'book',
    hotspots: [
      { id: 'fa-ch7-hs-1', label: '急救包', tip: '核心物资：无菌纱布、弹性绷带、速冷冰袋、急救毯、碘伏棉签、一次性手套；每半年检查一次有效期。', color: C.crimson },
      { id: 'fa-ch7-hs-2', label: '找到 AED', tip: '和家人一起找到小区或学校最近的 AED；校园应在教室、体育馆等位置张贴 AED 位置图。', color: C.amber },
      { id: 'fa-ch7-hs-3', label: '行动承诺', tip: '遇到紧急情况：先确认安全、大声呼救、拨打 120、立即胸外按压、尽快取来 AED。', color: C.teal },
    ],
    cta: { label: '进入第 7 站：急救包清单', pageId: 'fa-kit' },
    skip: { label: '直达课堂小结', pageId: 'fa-summary' },
    bgAngle: 135,
  },
];

const FIRST_AID_VARIABLES: [string, string][] = [
  ['fa_sound', 'off'],
  ['fa_chain_step', '0'],
  ['fa_assess_step', '0'],
  ['fa_assess_quiz', ''],
  ['fa_call_fill', ''],
  ['fa_call_sort', ''],
  ['fa_team_choice', ''],
  ['fa_whack_hits', '0'],
  ['fa_depth', '5'],
  ['fa_rate', '100'],
  ['fa_quality_quiz', ''],
  ['fa_beats', '0'],
  ['fa_breath_quiz', ''],
  ['fa_cpr_step', '0'],
  ['fa_pads_quiz', ''],
  ['fa_aed_sort', ''],
  ['fa_heimlich_match', ''],
  ['fa_scene_choice', 'burn'],
  ['fa_scene_quiz', ''],
  ['fa_myth_topic', ''],
  ['fa_myth_poll', ''],
  ['fa_quick_q1', ''],
  ['fa_quick_q2', ''],
  ['fa_quick_q3', ''],
  ['fa_vote_a', '0'],
  ['fa_vote_b', '0'],
  ['fa_vote_c', '0'],
  ['fa_vote_d', '0'],
  ['fa_vote_total', '0'],
  ['fa_vote_pick', ''],
  ['fa_unlock_stage', '0'],
  ['fa_unlock_quiz1', ''],
  ['fa_unlock_fill', ''],
  ['fa_unlock_quiz3', ''],
  ['fa_pack_1', 'no'],
  ['fa_pack_2', 'no'],
  ['fa_pack_3', 'no'],
  ['fa_pack_4', 'no'],
  ['fa_pack_check', '0'],
  ['fa_pledge', '0'],
];

const FIRST_AID_ASSETS: Asset[] = [
  svgAsset({ id: 'fa-asset-hero', name: '急救主视觉.svg', svg: HERO_SVG, width: 640, height: 640 }),
  svgAsset({ id: 'fa-asset-cpr', name: '胸外按压示意.svg', svg: CPR_SVG, width: 760, height: 460 }),
  svgAsset({ id: 'fa-asset-aed', name: 'AED 结构示意.svg', svg: AED_SVG, width: 760, height: 460 }),
  svgAsset({ id: 'fa-asset-pads', name: 'AED 电极片定位.svg', svg: PADS_SVG, width: 760, height: 460 }),
  svgAsset({ id: 'fa-asset-heimlich', name: '海姆立克手法示意.svg', svg: HEIMLICH_SVG, width: 760, height: 460 }),
  svgAsset({ id: 'fa-asset-kit', name: '家庭急救包示意.svg', svg: KIT_SVG, width: 760, height: 460 }),
  chimeAsset({ id: 'fa-audio-chime', name: '轻柔提示音', variant: 'chime' }),
  chimeAsset({ id: 'fa-audio-success', name: '答对反馈音', variant: 'success' }),
  chimeAsset({ id: 'fa-audio-alert', name: '答错提示音', variant: 'alert' }),
  chimeAsset({ id: 'fa-audio-click', name: '点击提示音', variant: 'click' }),
];

export function createFirstAidCprTemplate(): Project {
  const chapterPages = CHAPTER_SPECS.map((spec) => buildChapterPage(spec));

  const pages: Page[] = [
    buildCoverPage(),
    chapterPages[0],
    buildGoldenPage(),
    buildChainPage(),
    buildAssessPage(),
    chapterPages[1],
    buildCallPage(),
    buildTeamPage(),
    buildWhackPage(),
    chapterPages[2],
    buildCompressPage(),
    buildQualityPage(),
    buildRhythmPage(),
    buildBreathPage(),
    buildCprOrderPage(),
    chapterPages[3],
    buildAedPage(),
    buildPadsPage(),
    buildAedGamePage(),
    chapterPages[4],
    buildHeimlichPage(),
    buildScenarioPage(),
    buildMythsPage(),
    chapterPages[5],
    buildQuickPage(),
    buildVotePage(),
    buildUnlockPage(),
    chapterPages[6],
    buildKitPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '急救第一课：心肺复苏与 AED 使用',
    description: '校园生命教育互动课件：围绕黄金 4 分钟、识别与呼救、高质量胸外按压、AED 四步除颤与其他常见急症，用原创图解、情景决策、课堂投票与三关闯关解锁等互动玩法完成急救第一课。',
    templateId: 'first-aid-cpr',
    pages,
    variables: vars(...FIRST_AID_VARIABLES),
    assets: FIRST_AID_ASSETS,
  });

  return applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('fa-badge-first-streak', '火眼金睛', '连续 2 题首次作答正确', 'target', { kind: 'firstTryStreak', count: 2 }),
      badge('fa-badge-combo', '按压达人', '单局连击达到 3 次', 'heart', { kind: 'comboPeak', count: 3 }),
      badge('fa-badge-score', '除颤先锋', '累计表现分达到 400', 'zap', { kind: 'scoreAtLeast', points: 400 }),
      badge('fa-badge-level', '急救新星', '经验等级达到 Lv.2', 'star', { kind: 'levelAtLeast', level: 2 }),
      badge('fa-badge-first-try', '一次做对', '3 题以上首答正确率 80%', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('fa-badge-no-hint', '零提示全对', '4 道题无提示一次答对', 'shield', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('fa-badge-retry', '越挫越勇', '答错后重试并答对 1 题', 'refresh', { kind: 'retryRecovery', count: 1 }),
      badge('fa-badge-all', '生命小卫士', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('fa-path-1', '识别呼救', 'fa-assess'),
      pathNode('fa-path-2', '胸外按压', 'fa-compress'),
      pathNode('fa-path-3', 'AED 除颤', 'fa-aed'),
      pathNode('fa-path-4', '其他急症', 'fa-heimlich'),
      pathNode('fa-path-5', '限时快答', 'fa-quick'),
      pathNode('fa-path-6', '三关闯关', 'fa-unlock'),
      pathNode('fa-path-7', '课堂小结', 'fa-summary'),
    ],
    chapters: Object.fromEntries(
      CHAPTER_SPECS.map((spec) => [spec.id, { index: spec.chapterIndex, total: '07', title: spec.title, subtitle: spec.subtitle }]),
    ),
    transitions: {
      'fa-golden': 'slideLeft',
      'fa-chain': 'slideUp',
      'fa-assess': 'zoom',
      'fa-call': 'slideRight',
      'fa-team': 'wipe',
      'fa-whack': 'zoom',
      'fa-compress': 'slideLeft',
      'fa-quality': 'slideUp',
      'fa-rhythm': 'flip',
      'fa-breath': 'slideRight',
      'fa-cprorder': 'push',
      'fa-aed': 'slideLeft',
      'fa-pads': 'zoom',
      'fa-aedgame': 'cube',
      'fa-heimlich': 'flip',
      'fa-scenario': 'wipe',
      'fa-myths': 'blinds',
      'fa-quick': 'circle',
      'fa-vote': 'push',
      'fa-unlock': 'slideDown',
      'fa-kit': 'slideLeft',
    },
    defaultTransition: 'slideLeft',
    goalCard: {
      title: '学会 CPR 与 AED，关键时刻敢出手',
      points: [
        '10 秒识别危险信号并正确呼救',
        '掌握 30 : 2 的高质量心肺复苏',
        '完成 AED 四步与三关情景闯关',
      ],
      minutes: 60,
      rewardPreview: '通关解锁“生命小卫士”徽章与行动承诺卡',
    },
    hook: {
      text: '如果身边有人突然倒下，你先做什么？',
      x: 120,
      y: 890,
      width: 760,
      height: 54,
      fill: '#FBBF24',
      color: '#40160A',
    },
    practice: ['fa-my-quiz'],
  });
}
