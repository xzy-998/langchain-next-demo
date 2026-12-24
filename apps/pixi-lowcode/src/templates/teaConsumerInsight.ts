/**
 * 内置模板：2026 新茶饮消费趋势调研
 * 视觉语言：明黄波普信息图 —— 明黄 #FFD84D、墨绿 #0F3D3E、珊瑚橙 #FF7A59、奶白 #FFF8E7，
 * 波点、贴纸徽章、大色块几何拼贴，奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出。
 * 页面结构（8 页）：封面 → 调研背景与方法 → 市场规模 → 价格带与品类 →
 * 人群画像（互动切换）→ 消费动机与场景 → 竞争格局（雷达图 / 连线配对 / 机会弹层）→ 趋势与建议。
 * 所有调研数据均为示例数据，仅用于教学展示与模板演示。
 */

import type {
  Action,
  ButtonNode,
  ChartOptions,
  GroupNode,
  Page,
  Project,
  SceneNode,
  TextNode,
} from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  chart,
  effect,
  flip,
  group,
  hotspot,
  icon,
  interact,
  makeProject,
  matching,
  notes,
  page,
  progress,
  shape,
  t,
  table,
  tabs,
  vars,
  when,
} from './helpers';

// ---------------- 配色与通用样式 ----------------
const YELLOW = '#FFD84D';
const YELLOW_LIGHT = '#FFE88C';
const YELLOW_PALE = '#FFF3C4';
const GREEN = '#0F3D3E';
const GREEN_DEEP = '#0A2E2F';
const GREEN_CARD = '#0B3233';
const TEAL = '#1F7A70';
const CORAL = '#FF7A59';
const CORAL_DEEP = '#D9532E';
const CREAM = '#FFF8E7';
const PAPER = '#FFFDF6';
const INK = '#12302F';
const MUTED_LIGHT = '#5E6B56';
const MUTED_DARK = '#A9C7BC';
const BORDER = '#E4D8B2';

const SHADOW_CARD = {
  enabled: true,
  color: GREEN,
  blur: 26,
  offsetX: 0,
  offsetY: 10,
  opacity: 0.14,
};
const SHADOW_SOFT = {
  enabled: true,
  color: GREEN,
  blur: 18,
  offsetX: 0,
  offsetY: 8,
  opacity: 0.1,
};

// 浅色页面图表统一配置，各页只覆盖少量字段
const lightChartBase: Partial<ChartOptions> = {
  palette: [GREEN, CORAL, '#D99A00', '#2A9D8F', YELLOW],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: null,
  yMax: null,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 18,
  titleSize: 26,
  titleColor: GREEN,
  textColor: '#3F4F45',
  axisColor: '#C9BC93',
  gridColor: '#E7DDB8',
  barRadius: 10,
  donutInner: 0.6,
  background: PAPER,
  radius: 28,
  padding: 26,
  legendPosition: 'bottom',
};

// 深色页面图表统一配置
const darkChartBase: Partial<ChartOptions> = {
  palette: [YELLOW, CORAL, '#5FD3C4', '#FFE88C'],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: null,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 16,
  titleSize: 24,
  titleColor: CREAM,
  textColor: '#CFE3D8',
  axisColor: '#3E6A65',
  gridColor: '#24524F',
  barRadius: 8,
  donutInner: 0.6,
  background: GREEN_CARD,
  radius: 24,
  padding: 24,
  legendPosition: 'bottom',
};

// ---------------- 通用辅助函数 ----------------

/** 生成波点装饰形状（底层静物，不参与入场动画） */
function polka(
  prefix: string,
  dots: { x: number; y: number; size: number; color: string; opacity?: number }[],
): SceneNode[] {
  return dots.map((dot, index) =>
    shape('ellipse', {
      id: `${prefix}-dot-${index + 1}`,
      name: '波点装饰',
      x: dot.x,
      y: dot.y,
      width: dot.size,
      height: dot.size,
      fill: { type: 'solid', color: dot.color, opacity: dot.opacity ?? 1 },
    }),
  );
}

/** 页面横幅页眉：眉标、主标题、装饰条与可选贴纸；首个入场片段固定为 delay 0 */
function addHeader(
  p: Page,
  prefix: string,
  kickerText: string,
  titleText: string,
  options: {
    dark?: boolean;
    titleWidth?: number;
    kickerWidth?: number;
    accent?: string;
    sticker?: {
      text: string;
      x: number;
      y: number;
      width: number;
      bg: string;
      color: string;
      rotation?: number;
    };
  } = {},
): void {
  const dark = !!options.dark;
  const kicker = t({
    id: `${prefix}-kicker`,
    name: '栏目眉标',
    x: 120,
    y: 72,
    width: options.kickerWidth ?? 1040,
    height: 36,
    text: kickerText,
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: dark ? YELLOW : GREEN,
      letterSpacing: 3,
      lineHeight: 1.3,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 280 });

  const title = t({
    id: `${prefix}-title`,
    name: '页面主标题',
    x: 120,
    y: 106,
    width: options.titleWidth ?? 1320,
    height: 72,
    text: titleText,
    style: {
      fontSize: 54,
      fontWeight: 900,
      color: dark ? CREAM : GREEN,
      lineHeight: 1.2,
      letterSpacing: 1,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(title, 'riseIn', { duration: 420 });

  const rule = shape('roundRect', {
    id: `${prefix}-rule`,
    name: '标题装饰条',
    x: 120,
    y: 184,
    width: 120,
    height: 10,
    radius: 5,
    fill: { type: 'solid', color: options.accent ?? (dark ? YELLOW : CORAL), opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  const nodes: SceneNode[] = [kicker, title, rule];

  if (options.sticker) {
    const spec = options.sticker;
    const sticker = t({
      id: `${prefix}-sticker`,
      name: '数据贴纸',
      x: spec.x,
      y: spec.y,
      width: spec.width,
      height: 44,
      text: spec.text,
      rotation: spec.rotation ?? 0,
      padding: 8,
      radius: 22,
      background: { type: 'solid', color: spec.bg, opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 800,
        color: spec.color,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    });
    animate(sticker, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 320 });
    nodes.push(sticker);
  }

  add(p, ...nodes);
}

type NavTone = 'green' | 'yellow' | 'coral' | 'outline' | 'ghostDark';

const NAV_TONES: Record<
  NavTone,
  { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }
> = {
  green: {
    background: GREEN,
    hoverBackground: '#1A5656',
    textColor: CREAM,
    borderColor: GREEN,
    borderWidth: 0,
  },
  yellow: {
    background: YELLOW,
    hoverBackground: '#FFE88C',
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 2,
  },
  coral: {
    background: CORAL,
    hoverBackground: '#FF967E',
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 2,
  },
  outline: {
    background: PAPER,
    hoverBackground: YELLOW_LIGHT,
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 3,
  },
  ghostDark: {
    background: GREEN_CARD,
    hoverBackground: '#174C49',
    textColor: CREAM,
    borderColor: '#7FB0A5',
    borderWidth: 2,
  },
};

/** 统一风格的胶囊按钮 */
function pillButton(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: NavTone;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fontSize?: number;
  radius?: number;
  paddingX?: number;
}): ButtonNode {
  const tone = NAV_TONES[input.tone];
  const height = input.height;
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
    hoverEffect: 'lift',
    style: {
      background: tone.background,
      hoverBackground: tone.hoverBackground,
      textColor: tone.textColor,
      fontSize: input.fontSize ?? 24,
      fontWeight: 800,
      radius: input.radius ?? Math.min(36, Math.round(height / 2)),
      borderColor: tone.borderColor,
      borderWidth: tone.borderWidth,
      paddingX: input.paddingX ?? 26,
    },
  });
}

/** 统一底部导航：左侧页码/章节，右侧上一页、下一页 */
function addFooter(
  p: Page,
  prefix: string,
  label: string,
  options: {
    dark?: boolean;
    prevPageId?: string;
    nextPageId?: string;
    nextLabel?: string;
    nextTone?: NavTone;
    prevTone?: NavTone;
    nextIcon?: string;
  } = {},
): void {
  const dark = !!options.dark;
  const footer = t({
    id: `${prefix}-footer`,
    name: '页码',
    x: 120,
    y: 950,
    width: 1050,
    height: 40,
    text: label,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? '#9FC2B8' : '#5C6546',
      letterSpacing: 1.5,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const nodes: SceneNode[] = [footer];

  if (options.prevPageId) {
    const prev = pillButton({
      id: `${prefix}-prev`,
      name: '上一页按钮',
      label: '上一页',
      x: 1270,
      y: 938,
      width: 180,
      height: 64,
      tone: options.prevTone ?? (dark ? 'ghostDark' : 'outline'),
      icon: 'arrowLeft',
      iconPosition: 'left',
      fontSize: 23,
    });
    interact(prev, 'click', [act.goto(options.prevPageId)]);
    nodes.push(prev);
  }

  if (options.nextPageId) {
    const next = pillButton({
      id: `${prefix}-next`,
      name: '下一页按钮',
      label: options.nextLabel ?? '下一页',
      x: 1470,
      y: 938,
      width: 330,
      height: 64,
      tone: options.nextTone ?? (dark ? 'yellow' : 'green'),
      icon: options.nextIcon ?? 'arrowRight',
      iconPosition: 'right',
      fontSize: 24,
    });
    interact(next, 'click', [act.goto(options.nextPageId)]);
    nodes.push(next);
  }

  add(p, ...nodes);
}

// ================================================================
// 01 封面
// ================================================================
function coverPage(): Page {
  const p = page(
    'tea-cover',
    '封面',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层波点与大色块
  const bgDots = polka('cv', [
    { x: 70, y: 70, size: 34, color: GREEN, opacity: 0.16 },
    { x: 250, y: 96, size: 22, color: CORAL, opacity: 0.3 },
    { x: 1010, y: 62, size: 26, color: GREEN, opacity: 0.16 },
    { x: 1160, y: 112, size: 44, color: CORAL, opacity: 0.28 },
    { x: 1830, y: 300, size: 32, color: GREEN, opacity: 0.18 },
    { x: 1850, y: 670, size: 26, color: CORAL, opacity: 0.28 },
    { x: 1080, y: 1000, size: 30, color: GREEN, opacity: 0.16 },
    { x: 700, y: 1010, size: 22, color: CORAL, opacity: 0.26 },
    { x: 58, y: 480, size: 28, color: CORAL, opacity: 0.22 },
    { x: 42, y: 900, size: 36, color: GREEN, opacity: 0.14 },
    { x: 960, y: 944, size: 18, color: CORAL, opacity: 0.22 },
    { x: 1650, y: 1000, size: 24, color: GREEN, opacity: 0.15 },
  ]);
  const backdrop = shape('ellipse', {
    id: 'cv-backdrop',
    name: '奶白背景圆',
    x: 1390,
    y: 560,
    width: 500,
    height: 500,
    fill: { type: 'solid', color: CREAM, opacity: 0.36 },
  });
  const bigRing = shape('ellipse', {
    id: 'cv-big-ring',
    name: '波普圆环',
    x: 1080,
    y: 760,
    width: 300,
    height: 300,
    fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
    stroke: { color: GREEN, width: 14, opacity: 0.16 },
  });
  add(p, ...bgDots, backdrop, bigRing);

  // 左侧贴纸标题区
  const kicker = t({
    id: 'cv-kicker',
    name: '报告贴纸',
    x: 20,
    y: 12,
    width: 600,
    height: 48,
    text: '2026 TREND REPORT · 新茶饮',
    rotation: -2,
    padding: 10,
    radius: 24,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: YELLOW,
      letterSpacing: 2,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });

  const titleCard = group(
    [
      shape('roundRect', {
        id: 'cv-title-bg',
        name: '标题贴纸底',
        x: 0,
        y: 0,
        width: 860,
        height: 236,
        radius: 34,
        fill: { type: 'solid', color: CREAM, opacity: 1 },
        stroke: { color: GREEN, width: 5, opacity: 1 },
        shadow: SHADOW_CARD,
      }),
      t({
        id: 'cv-title',
        name: '主标题',
        x: 36,
        y: 44,
        width: 720,
        height: 148,
        text: '一杯茶的生意',
        style: {
          fontSize: 112,
          fontWeight: 900,
          color: GREEN,
          lineHeight: 1.12,
          letterSpacing: 2,
          valign: 'middle',
          wrap: false,
        },
      }),
      shape('star', {
        id: 'cv-title-star',
        name: '标题星形贴纸',
        x: 772,
        y: 26,
        width: 58,
        height: 58,
        sides: 5,
        innerRadius: 0.45,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
      }),
    ],
    {
      id: 'cv-title-card',
      name: '标题贴纸卡',
      x: 0,
      y: 96,
      width: 860,
      height: 236,
      rotation: -2,
    },
  );

  const subtitle = t({
    id: 'cv-sub',
    name: '副标题贴纸',
    x: 20,
    y: 364,
    width: 720,
    height: 76,
    text: '2026 新茶饮消费趋势调研',
    rotation: 1.5,
    padding: 14,
    radius: 24,
    background: { type: 'solid', color: CORAL, opacity: 1 },
    style: {
      fontSize: 36,
      fontWeight: 800,
      color: GREEN,
      letterSpacing: 1,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
  });

  const desc = t({
    id: 'cv-desc',
    name: '报告导语',
    x: 24,
    y: 470,
    width: 700,
    height: 94,
    text: '基于 2,400 份消费者问卷与 12 座城市样本，\n拆解一杯新茶饮背后的价格、人群、场景与机会。',
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: '#173D38',
      lineHeight: 1.6,
      wrap: true,
    },
  });

  const badges = [
    t({
      id: 'cv-badge-1',
      name: '速读贴纸',
      x: 24,
      y: 600,
      width: 180,
      height: 46,
      text: '8 页速读',
      rotation: -1.5,
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: GREEN, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: YELLOW, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-badge-2',
      name: '人群贴纸',
      x: 224,
      y: 600,
      width: 180,
      height: 46,
      text: '4 类人群',
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: CORAL, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: GREEN, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-badge-3',
      name: '趋势贴纸',
      x: 424,
      y: 600,
      width: 180,
      height: 46,
      text: '3 大趋势',
      rotation: 1.5,
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: PAPER, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: GREEN, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
  ];

  const caption = t({
    id: 'cv-caption',
    name: '报告定位说明',
    x: 24,
    y: 676,
    width: 700,
    height: 40,
    text: '一份写给品牌、门店与投资人的趋势速读',
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: '#1C3F37',
      valign: 'middle',
      wrap: false,
    },
  });

  const cta = pillButton({
    id: 'cv-cta',
    name: '翻开报告按钮',
    label: '翻开报告',
    x: 20,
    y: 800,
    width: 310,
    height: 76,
    tone: 'green',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 28,
    radius: 38,
  });
  interact(cta, 'click', [act.goto('tea-method')]);

  const hero = group([kicker, titleCard, subtitle, desc, ...badges, caption, cta], {
    id: 'cv-hero',
    name: '封面标题与按钮',
    x: 130,
    y: 100,
    width: 860,
    height: 880,
  });
  animate(hero, 'riseIn', { startMode: 'delay', delay: 0, duration: 620 });

  // 右侧几何奶茶杯：杯身、杯盖、吸管、珍珠圆点全部由形状拼出
  const cup = group(
    [
      shape('ellipse', {
        id: 'cv-cup-backdrop',
        name: '杯后珊瑚圆',
        x: 150,
        y: 30,
        width: 440,
        height: 440,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-greenblock',
        name: '墨绿几何块',
        x: 70,
        y: 380,
        width: 300,
        height: 300,
        radius: 54,
        rotation: 12,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-straw',
        name: '吸管',
        x: 392,
        y: 16,
        width: 42,
        height: 310,
        radius: 21,
        rotation: 16,
        fill: { type: 'solid', color: YELLOW, opacity: 1 },
        stroke: { color: GREEN, width: 8, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-body',
        name: '杯身',
        x: 180,
        y: 320,
        width: 350,
        height: 430,
        radius: 46,
        fill: { type: 'linear', color: CREAM, color2: '#FFE3A0', angle: 90, opacity: 1 },
        stroke: { color: GREEN, width: 10, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-liquid',
        name: '奶茶液面',
        x: 196,
        y: 458,
        width: 318,
        height: 276,
        radius: 40,
        fill: { type: 'solid', color: '#F2BE66', opacity: 1 },
      }),
      shape('ellipse', {
        id: 'cv-cup-foam',
        name: '奶盖泡沫',
        x: 196,
        y: 422,
        width: 318,
        height: 104,
        fill: { type: 'solid', color: '#FFF4D6', opacity: 1 },
      }),
      shape('ellipse', { id: 'cv-pearl-1', name: '珍珠 1', x: 222, y: 620, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-2', name: '珍珠 2', x: 292, y: 648, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-3', name: '珍珠 3', x: 368, y: 616, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-4', name: '珍珠 4', x: 438, y: 650, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-5', name: '珍珠 5', x: 250, y: 676, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-6', name: '珍珠 6', x: 324, y: 686, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-7', name: '珍珠 7', x: 400, y: 676, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-1', name: '珍珠高光 1', x: 232, y: 630, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-2', name: '珍珠高光 2', x: 302, y: 658, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-3', name: '珍珠高光 3', x: 378, y: 626, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('roundRect', {
        id: 'cv-cup-lid',
        name: '杯盖',
        x: 156,
        y: 288,
        width: 398,
        height: 64,
        radius: 32,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-lid-top',
        name: '杯盖顶',
        x: 236,
        y: 254,
        width: 238,
        height: 48,
        radius: 24,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
        stroke: { color: GREEN, width: 8, opacity: 1 },
      }),
      t({
        id: 'cv-cup-label',
        name: '杯身贴纸',
        x: 270,
        y: 520,
        width: 170,
        height: 72,
        text: '续命水',
        rotation: -7,
        padding: 6,
        radius: 20,
        background: { type: 'solid', color: CORAL, opacity: 1 },
        style: {
          fontSize: 30,
          fontWeight: 900,
          color: GREEN,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.2,
          wrap: false,
        },
      }),
      shape('ellipse', { id: 'cv-cup-bubble-1', name: '气泡 1', x: 540, y: 310, width: 36, height: 36, fill: { type: 'solid', color: CREAM, opacity: 0.85 } }),
      shape('ellipse', { id: 'cv-cup-bubble-2', name: '气泡 2', x: 44, y: 270, width: 26, height: 26, fill: { type: 'solid', color: CREAM, opacity: 0.9 } }),
      shape('ellipse', { id: 'cv-cup-bubble-3', name: '气泡 3', x: 558, y: 600, width: 22, height: 22, fill: { type: 'solid', color: YELLOW, opacity: 1 } }),
      shape('star', {
        id: 'cv-cup-star',
        name: '奶茶星标',
        x: 94,
        y: 470,
        width: 56,
        height: 56,
        sides: 5,
        innerRadius: 0.45,
        fill: { type: 'solid', color: CREAM, opacity: 1 },
      }),
    ],
    {
      id: 'cv-cup',
      name: '几何奶茶杯',
      x: 1190,
      y: 130,
      width: 620,
      height: 800,
    },
  );
  animate(cup, 'bounce-entrance', { startMode: 'withPrev', delay: 180, duration: 900 });

  const reportBadge = t({
    id: 'cv-report-badge',
    name: '示例调研贴纸',
    x: 1540,
    y: 84,
    width: 280,
    height: 46,
    text: '示例调研 · 教学示意',
    rotation: 2,
    padding: 8,
    radius: 23,
    background: { type: 'solid', color: CREAM, opacity: 1 },
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
  });
  animate(reportBadge, 'zoomIn', { delay: 80, duration: 420 });

  const footer = t({
    id: 'cv-footer',
    name: '页码',
    x: 150,
    y: 994,
    width: 800,
    height: 40,
    text: '01 / 08 · 新茶饮消费趋势调研 · 示例数据',
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: '#36441C',
      letterSpacing: 1.2,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(footer, 'fadeIn', { duration: 260 });

  // 最后放置的脉冲星形（无限循环片段位于节点顺序末尾，不影响入场总时长）
  const sparkStar = shape('star', {
    id: 'cv-spark-star',
    name: '漂浮星标',
    x: 1700,
    y: 136,
    width: 66,
    height: 66,
    sides: 5,
    innerRadius: 0.45,
    rotation: 10,
    fill: { type: 'solid', color: CREAM, opacity: 1 },
    stroke: { color: CORAL, width: 5, opacity: 1 },
  });
  animate(sparkStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1600 });

  add(p, hero, cup, reportBadge, footer, sparkStar);

  notes(
    p,
    '欢迎来到《2026 新茶饮消费趋势调研》。本次分享以 2,400 份消费者问卷与 12 座城市样本为基础，所有数据均为教学示例，用于演示如何从价格、人群、场景与竞争四个角度读懂一杯茶的生意。点击“翻开报告”进入下一页，右侧的几何奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出，可作为形状拼贴版式的参考。',
  );
  return p;
}

// ================================================================
// 02 调研背景与方法
// ================================================================
function methodPage(): Page {
  const p = page(
    'tea-method',
    '调研背景与方法',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    ...polka('m', [
      { x: 1580, y: 40, size: 46, color: YELLOW, opacity: 0.75 },
      { x: 1730, y: 330, size: 30, color: CORAL, opacity: 0.28 },
      { x: 70, y: 820, size: 60, color: CORAL, opacity: 0.2 },
      { x: 56, y: 180, size: 22, color: GREEN, opacity: 0.16 },
      { x: 1840, y: 720, size: 26, color: GREEN, opacity: 0.18 },
    ]),
  );

  addHeader(p, 'm', '01 / METHODOLOGY', '调研背景与方法：2,400 份样本怎么来', {
    sticker: { text: '示例调研 · 教学示意', x: 1470, y: 84, width: 330, bg: YELLOW, color: GREEN, rotation: -1.5 },
  });

  // 三张数字卡（counterUp）
  const kpis = [
    {
      id: 'm-kpi-1',
      label: '有效问卷',
      counterText: '2,400 份',
      to: 2400,
      suffix: ' 份',
      decimals: 0,
      separator: true,
      note: '线上回收 2,680 份，剔除无效 280 份',
      bg: YELLOW,
      border: GREEN,
      labelColor: GREEN,
      valueColor: GREEN,
      noteColor: '#24443A',
      iconName: 'file',
      iconColor: GREEN,
    },
    {
      id: 'm-kpi-2',
      label: '覆盖城市',
      counterText: '12 座城市',
      to: 12,
      suffix: ' 座城市',
      decimals: 0,
      separator: false,
      note: '一线到三线及以下，按线级分层抽样',
      bg: CORAL,
      border: GREEN,
      labelColor: GREEN,
      valueColor: GREEN,
      noteColor: '#24443A',
      iconName: 'globe',
      iconColor: GREEN,
    },
    {
      id: 'm-kpi-3',
      label: '调研周期',
      counterText: '4 周',
      to: 4,
      suffix: ' 周',
      decimals: 0,
      separator: false,
      note: '2026 年 3—4 月滚动投放与回收',
      bg: GREEN,
      border: '#2E7770',
      labelColor: YELLOW,
      valueColor: CREAM,
      noteColor: '#CFE6D8',
      iconName: 'calendar',
      iconColor: YELLOW,
    },
  ];

  kpis.forEach((kpi, index) => {
    const counter = t({
      id: `${kpi.id}-counter`,
      name: `${kpi.label}数字`,
      x: 30,
      y: 54,
      width: 400,
      height: 88,
      text: kpi.counterText,
      counter: {
        from: 0,
        to: kpi.to,
        decimals: kpi.decimals,
        separator: kpi.separator,
        prefix: '',
        suffix: kpi.suffix,
      },
      style: {
        fontSize: 68,
        fontWeight: 900,
        color: kpi.valueColor,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${kpi.id}-bg`,
          name: `${kpi.label}卡片底`,
          x: 0,
          y: 0,
          width: 520,
          height: 180,
          radius: 26,
          fill: { type: 'solid', color: kpi.bg, opacity: 1 },
          stroke: { color: kpi.border, width: 3, opacity: 1 },
          shadow: SHADOW_SOFT,
        }),
        t({
          id: `${kpi.id}-label`,
          name: `${kpi.label}标签`,
          x: 30,
          y: 14,
          width: 320,
          height: 38,
          text: kpi.label,
          style: { fontSize: 24, fontWeight: 800, color: kpi.labelColor, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        icon({
          id: `${kpi.id}-icon`,
          name: `${kpi.label}图标`,
          x: 444,
          y: 18,
          width: 44,
          height: 44,
          icon: kpi.iconName,
          color: kpi.iconColor,
          strokeWidth: 2,
        }),
        counter,
        t({
          id: `${kpi.id}-note`,
          name: `${kpi.label}说明`,
          x: 30,
          y: 142,
          width: 460,
          height: 34,
          text: kpi.note,
          style: { fontSize: 20, fontWeight: 600, color: kpi.noteColor, lineHeight: 1.3, valign: 'middle', wrap: false },
        }),
      ],
      {
        id: kpi.id,
        name: `${kpi.label}数字卡`,
        x: 120 + index * 580,
        y: 220,
        width: 520,
        height: 180,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { duration: 380 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 400 });
    }
    animate(counter, 'counterUp', { startMode: 'delay', delay: 900 + index * 180, duration: 1100 });
    add(p, card);
  });

  // 样本城市线级分布环形图
  const tierDonut = chart({
    id: 'm-donut',
    name: '城市线级分布环形图',
    x: 120,
    y: 428,
    width: 860,
    height: 440,
    chartType: 'donut',
    title: '样本城市线级分布（份，示例）',
    categories: ['一线城市', '新一线', '二线', '三线及以下'],
    series: [
      {
        name: '样本数',
        values: [528, 744, 648, 480],
        color: GREEN,
      },
    ],
    options: {
      ...lightChartBase,
      palette: [GREEN, CORAL, '#D99A00', '#1F8A84'],
      showGrid: false,
      showAxis: false,
      smooth: false,
      valueSuffix: ' 份',
      fontSize: 18,
      titleSize: 26,
      padding: 26,
      donutInner: 0.6,
      background: PAPER,
      radius: 28,
    },
  });
  animate(tierDonut, 'chartReveal', { startMode: 'delay', delay: 1050, duration: 950 });

  const tierHotspot = hotspot({
    id: 'm-hs-tier',
    name: '线级口径热点',
    x: 888,
    y: 440,
    width: 52,
    height: 52,
    label: '线级口径',
    tip: '城市线级参考商业资源集聚度、城市枢纽性、城市人活跃度等维度划分；三线及以下城市合并统计（示例口径）。',
    color: GREEN,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(tierHotspot, 'zoomIn', { startMode: 'withPrev', delay: 800, duration: 320 });

  // 右侧调研方法面板（含方法局限热点）
  const methodHotspot = hotspot({
    id: 'm-hs-method',
    name: '方法与局限热点',
    x: 684,
    y: 22,
    width: 56,
    height: 56,
    label: '方法与局限',
    tip: '本次调研为教学示意：线上问卷投放 4 周，回收有效样本 2,400 份，覆盖 12 座城市；样本以线上活跃用户为主，不完全代表线下消费者，结论仅供趋势参考。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  const methodItems = [
    {
      y: 100,
      iconName: 'edit',
      badgeBg: '#E7F1EA',
      iconColor: GREEN,
      title: '线上问卷 · 4 周滚动投放',
      desc: '通过社交平台与会员社群招募，覆盖 12 座城市与 4 个年龄层。',
    },
    {
      y: 190,
      iconName: 'users',
      badgeBg: '#FFE4D9',
      iconColor: '#B35A3E',
      title: '分层配额 · 城市线级均衡',
      desc: '一线 22%、新一线 31%、二线 27%、三线及以下 20%。',
    },
    {
      y: 280,
      iconName: 'shield',
      badgeBg: '#FFF0BF',
      iconColor: '#7A5B00',
      title: '质量校验 · 剔除无效作答',
      desc: '逻辑校验 + 重复设备过滤，最终保留 2,400 份有效样本。',
    },
  ];

  const methodChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'm-method-bg',
      name: '方法面板底',
      x: 0,
      y: 0,
      width: 780,
      height: 440,
      radius: 28,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: BORDER, width: 2, opacity: 1 },
      shadow: SHADOW_SOFT,
    }),
    t({
      id: 'm-method-title',
      name: '方法面板标题',
      x: 32,
      y: 20,
      width: 520,
      height: 46,
      text: '调研怎么做的',
      style: { fontSize: 28, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    methodHotspot,
  ];

  methodItems.forEach((item, index) => {
    methodChildren.push(
      shape('roundRect', {
        id: `m-item-${index + 1}-badge`,
        name: '方法图标底',
        x: 32,
        y: item.y,
        width: 56,
        height: 56,
        radius: 16,
        fill: { type: 'solid', color: item.badgeBg, opacity: 1 },
      }),
      icon({
        id: `m-item-${index + 1}-icon`,
        name: '方法图标',
        x: 42,
        y: item.y + 10,
        width: 36,
        height: 36,
        icon: item.iconName,
        color: item.iconColor,
        strokeWidth: 2,
      }),
      t({
        id: `m-item-${index + 1}-title`,
        name: '方法标题',
        x: 108,
        y: item.y,
        width: 620,
        height: 40,
        text: item.title,
        style: { fontSize: 24, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `m-item-${index + 1}-desc`,
        name: '方法说明',
        x: 108,
        y: item.y + 40,
        width: 640,
        height: 36,
        text: item.desc,
        style: { fontSize: 20, fontWeight: 500, color: '#41534A', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    );
  });

  methodChildren.push(
    t({
      id: 'm-method-limit',
      name: '局限提示',
      x: 32,
      y: 372,
      width: 716,
      height: 48,
      text: '局限：线上样本偏年轻、高线城市居多，结论仅供趋势参考（教学示意）。',
      padding: 8,
      radius: 14,
      background: { type: 'solid', color: '#FFEDB5', opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 700,
        color: '#5B4A00',
        align: 'center',
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
    }),
  );

  const methodPanel = group(methodChildren, {
    id: 'm-method',
    name: '调研方法面板',
    x: 1020,
    y: 428,
    width: 780,
    height: 440,
  });
  animate(methodPanel, 'riseIn', { duration: 380 });
  animate(methodHotspot, 'zoomIn', { duration: 320 });

  add(p, tierDonut, tierHotspot, methodPanel);
  addFooter(p, 'm', '02 / 08 · 调研背景与方法', {
    prevPageId: 'tea-cover',
    nextPageId: 'tea-market',
    nextLabel: '下一页：市场规模',
  });

  notes(
    p,
    '第二页先交代调研口径：本次示例调研在 2026 年 3—4 月通过线上问卷回收 2,680 份，经过逻辑校验与重复设备过滤后保留 2,400 份有效样本，覆盖 12 座城市。样本按城市线级分层：一线 22%、新一线 31%、二线 27%、三线及以下 20%。需要向听众强调，这是线上样本为主的教学示意数据，结论用于理解调研方法，不代表全量线下消费者。可点击右侧两个热点查看口径与局限说明。',
  );
  return p;
}

// ================================================================
// 03 市场规模
// ================================================================
function marketPage(): Page {
  const p = page(
    'tea-market',
    '市场规模',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'slideUp', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层几何装饰
  add(
    p,
    ...polka('mk', [
      { x: 60, y: 260, size: 40, color: YELLOW, opacity: 0.12 },
      { x: 1830, y: 520, size: 34, color: CORAL, opacity: 0.22 },
      { x: 1710, y: 930, size: 52, color: YELLOW, opacity: 0.12 },
    ]),
    shape('ellipse', {
      id: 'mk-bg-circle',
      name: '背景圆',
      x: 1500,
      y: 650,
      width: 380,
      height: 380,
      fill: { type: 'solid', color: '#1A5653', opacity: 0.45 },
    }),
  );

  addHeader(p, 'mk', '02 / MARKET SIZE', '市场规模：一杯茶的长坡厚雪', {
    dark: true,
    titleWidth: 860,
    kickerWidth: 640,
    accent: YELLOW,
  });

  // 右上角两个关键数字
  const kpiSpecs = [
    {
      id: 'mk-kpi-1',
      x: 1020,
      width: 360,
      label: '2026E 市场规模',
      counterText: '5,250 亿元',
      to: 5250,
      suffix: ' 亿元',
      bg: YELLOW,
      iconName: 'chartLine',
    },
    {
      id: 'mk-kpi-2',
      x: 1420,
      width: 380,
      label: '2026E 同比增速',
      counterText: '7.4%',
      to: 7.4,
      suffix: '%',
      decimals: 1,
      separator: false,
      bg: CORAL,
      iconName: 'zap',
    },
  ];

  const counters: TextNode[] = [];
  kpiSpecs.forEach((spec, index) => {
    const counter = t({
      id: `${spec.id}-counter`,
      name: `${spec.label}数字`,
      x: 16,
      y: 42,
      width: spec.width - 32,
      height: 60,
      text: spec.counterText,
      counter: {
        from: 0,
        to: spec.to,
        decimals: spec.decimals ?? 0,
        separator: spec.separator ?? true,
        prefix: '',
        suffix: spec.suffix,
      },
      style: {
        fontSize: 42,
        fontWeight: 900,
        color: GREEN,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    });
    counters.push(counter);
    const card = group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '关键数字底',
          x: 0,
          y: 0,
          width: spec.width,
          height: 108,
          radius: 24,
          fill: { type: 'solid', color: spec.bg, opacity: 1 },
          stroke: { color: GREEN, width: 2, opacity: 0.35 },
          shadow: { enabled: true, color: GREEN_DEEP, blur: 18, offsetX: 0, offsetY: 8, opacity: 0.3 },
        }),
        t({
          id: `${spec.id}-label`,
          name: '关键数字标签',
          x: 18,
          y: 8,
          width: spec.width - 90,
          height: 32,
          text: spec.label,
          style: { fontSize: 20, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        icon({
          id: `${spec.id}-icon`,
          name: '关键数字图标',
          x: spec.width - 54,
          y: 14,
          width: 36,
          height: 36,
          icon: spec.iconName,
          color: GREEN,
          strokeWidth: 2,
        }),
        counter,
      ],
      {
        id: spec.id,
        name: spec.label,
        x: spec.x,
        y: 76,
        width: spec.width,
        height: 108,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 360 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 360 });
    }
    animate(counter, 'counterUp', { startMode: 'delay', delay: 800 + index * 180, duration: 1100 });
    add(p, card);
  });

  // 2019—2026 市场规模面积图
  const area = chart({
    id: 'mk-area',
    name: '市场规模面积图',
    x: 120,
    y: 212,
    width: 940,
    height: 430,
    chartType: 'area',
    title: '2019—2026 市场规模（亿元，示例）',
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026E'],
    series: [
      {
        name: '市场规模',
        values: [2150, 2360, 2780, 3080, 3560, 4120, 4890, 5250],
        color: YELLOW,
      },
    ],
    options: {
      ...darkChartBase,
      showLegend: false,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 6000,
      smooth: true,
      fontSize: 16,
      titleSize: 24,
      pointRadius: 4,
      valueSuffix: ' 亿',
      background: GREEN_CARD,
      radius: 24,
      padding: 24,
    },
  });
  animate(area, 'chartReveal', { startMode: 'delay', delay: 880, duration: 1000 });

  // 年度增速柱状图
  const growth = chart({
    id: 'mk-bar',
    name: '年度增速柱状图',
    x: 1100,
    y: 212,
    width: 700,
    height: 430,
    chartType: 'bar',
    title: '年度增速（%，示例）',
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026E'],
    series: [
      {
        name: '同比增速',
        values: [9.3, 8.5, 7.2, 6.7, 7.3, 7.8, 7.4, 7.2],
        color: CORAL,
      },
    ],
    options: {
      ...darkChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 12,
      smooth: false,
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 24,
      pointRadius: 4,
      barRadius: 8,
      background: GREEN_CARD,
      radius: 24,
      padding: 24,
    },
  });
  animate(growth, 'chartReveal', { startMode: 'delay', delay: 980, duration: 1000 });

  // 三种统计口径标签页
  const scopeTabs = tabs({
    id: 'mk-tabs',
    name: '茶饮口径标签页',
    x: 120,
    y: 660,
    width: 1680,
    height: 242,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'mk-tab-1',
        label: '现制茶饮',
        icon: 'fire',
        title: '现制茶饮：5,250 亿元，增长主引擎',
        body: '2026E 规模约 5,250 亿元，同比 +7.4%；鲜果鲜奶、季节上新与联名营销驱动客单价与频次双升。',
      },
      {
        id: 'mk-tab-2',
        label: '瓶装茶饮',
        icon: 'layers',
        title: '瓶装茶饮：1,180 亿元，健康化换挡',
        body: '2026E 规模约 1,180 亿元，同比 +4.6%；无糖茶与低糖果茶成为增长主力，即饮场景持续扩容。',
      },
      {
        id: 'mk-tab-3',
        label: '即时零售',
        icon: 'smartphone',
        title: '即时零售：680 亿元，最快增长渠道',
        body: '2026E 规模约 680 亿元，同比 +21.5%；外卖与即时配送让“线上下单、30 分钟到杯”成为日常。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: CREAM,
      cardBorder: '#E8D9A6',
      tabBg: '#1A5250',
      activeTabColor: GREEN,
      tabColor: '#DCEBE2',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
  });
  animate(scopeTabs, 'riseIn', { duration: 400 });

  add(p, area, growth, scopeTabs);
  addFooter(p, 'mk', '03 / 08 · 市场规模（示例数据）', {
    dark: true,
    prevPageId: 'tea-method',
    nextPageId: 'tea-price',
    nextLabel: '下一页：价格带与品类',
    nextTone: 'yellow',
    prevTone: 'ghostDark',
  });

  notes(
    p,
    '市场规模部分用两张图对照：左侧面积图展示 2019—2026 年现制茶饮市场规模从约 2,150 亿元增长到 5,250 亿元的示例轨迹，右侧柱状图展示年度增速在 6.7%—9.3% 区间波动。需要提醒听众，这里所有数字均为示例数据。下方三个标签页区分现制茶饮、瓶装茶饮与即时零售三种口径：现制茶饮规模最大，即时零售增速最快。可点击标签逐一展开讲解。',
  );
  return p;
}

// ================================================================
// 04 价格带与品类
// ================================================================
function pricePage(): Page {
  const p = page(
    'tea-price',
    '价格带与品类',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'pr-bg-circle',
      name: '奶白背景圆',
      x: 1470,
      y: 20,
      width: 420,
      height: 420,
      fill: { type: 'solid', color: CREAM, opacity: 0.5 },
    }),
    ...polka('pr', [
      { x: 60, y: 120, size: 34, color: GREEN, opacity: 0.16 },
      { x: 64, y: 880, size: 48, color: CORAL, opacity: 0.24 },
      { x: 1050, y: 80, size: 26, color: CORAL, opacity: 0.28 },
      { x: 1830, y: 610, size: 28, color: GREEN, opacity: 0.18 },
      { x: 1090, y: 930, size: 24, color: GREEN, opacity: 0.16 },
    ]),
  );

  addHeader(p, 'pr', '03 / PRICE & CATEGORY', '价格带与品类：谁在为好茶买单', {
    titleWidth: 1280,
    accent: GREEN,
    sticker: { text: '示例数据 · 教学示意', x: 1480, y: 84, width: 320, bg: GREEN, color: YELLOW, rotation: 1.5 },
  });

  // 主流价格带分布环形图
  const priceDonut = chart({
    id: 'pr-donut',
    name: '价格带分布环形图',
    x: 120,
    y: 204,
    width: 720,
    height: 420,
    chartType: 'donut',
    title: '主流价格带分布（份，示例）',
    categories: ['10 元以下', '10-15 元', '15-20 元', '20 元以上'],
    series: [
      {
        name: '样本数',
        values: [384, 816, 744, 456],
        color: GREEN,
      },
    ],
    options: {
      ...lightChartBase,
      palette: [GREEN, CORAL, '#D99A00', '#1F8A84'],
      showGrid: false,
      showAxis: false,
      smooth: false,
      valueSuffix: ' 份',
      fontSize: 18,
      titleSize: 26,
      padding: 26,
      donutInner: 0.6,
      background: PAPER,
      radius: 28,
    },
  });
  animate(priceDonut, 'chartReveal', { startMode: 'delay', delay: 650, duration: 950 });

  // 品类偏好横向条形图
  const categoryBar = chart({
    id: 'pr-hbar',
    name: '品类偏好横向条形图',
    x: 880,
    y: 204,
    width: 920,
    height: 420,
    chartType: 'hbar',
    title: '品类偏好（选择率 %，多选，示例）',
    categories: ['水果茶', '原叶纯茶', '轻乳茶', '茶咖混搭', '经典奶茶'],
    series: [
      {
        name: '选择率',
        values: [68, 56, 52, 41, 37],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 80,
      smooth: false,
      valueSuffix: '%',
      fontSize: 18,
      titleSize: 26,
      barRadius: 10,
      background: PAPER,
      radius: 28,
      padding: 26,
    },
  });
  animate(categoryBar, 'chartReveal', { startMode: 'delay', delay: 750, duration: 950 });

  // 两张翻转卡片：高端策略 / 平价策略
  const premiumFlip = flip({
    id: 'pr-flip-premium',
    name: '高端策略翻转卡',
    x: 120,
    y: 650,
    width: 470,
    height: 262,
    radius: 26,
    titleSize: 29,
    bodySize: 20,
    hint: '点击翻看高端打法',
    front: {
      title: '高端策略 · 价值感优先',
      body: '20 元以上：真材实料、联名限定与第三空间，把茶做成生活方式。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '高端打法拆解',
      body: '客单价 24~32 元；靠会员体系、限定联名与空间体验支撑复购。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });
  animate(premiumFlip, 'riseIn', { duration: 540 });

  const valueFlip = flip({
    id: 'pr-flip-value',
    name: '平价策略翻转卡',
    x: 620,
    y: 650,
    width: 470,
    height: 262,
    radius: 26,
    titleSize: 29,
    bodySize: 20,
    hint: '点击翻看平价打法',
    front: {
      title: '平价策略 · 规模优先',
      body: '8~14 元：标准化供应链、高频上新与外卖密度，把性价比做到极致。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
    back: {
      title: '平价打法拆解',
      body: '客单价 8~14 元；靠出杯效率、门店密度与校园商圈高频复购盈利。',
      background: CORAL,
      color: GREEN,
      accent: GREEN,
    },
  });
  animate(valueFlip, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 540 });

  // 代表性产品价格锚点面板（含热点标注）
  const productHotspot = hotspot({
    id: 'pr-hs-product',
    name: '代表产品热点',
    x: 600,
    y: 16,
    width: 52,
    height: 52,
    label: '代表产品',
    tip: '高端代表：鲜果茶 / 茶咖 24~32 元；平价代表：柠檬水 / 轻乳茶 8~14 元；健康代表：无糖原叶纯茶 12~18 元。价格为 12 城示例调研均价。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const products = [
    { name: '鲜果茶 / 茶咖', price: '24~32 元', tag: '高端 · 真果现制', color: CORAL },
    { name: '轻乳茶', price: '16~22 元', tag: '中端 · 奶香清爽', color: YELLOW },
    { name: '柠檬水 / 原叶纯茶', price: '8~14 元', tag: '平价 · 高频解渴', color: GREEN },
  ];

  const productChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'pr-products-bg',
      name: '代表产品面板底',
      x: 0,
      y: 0,
      width: 680,
      height: 262,
      radius: 26,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: GREEN, width: 3, opacity: 1 },
      shadow: SHADOW_CARD,
    }),
    t({
      id: 'pr-products-title',
      name: '代表产品标题',
      x: 28,
      y: 18,
      width: 420,
      height: 44,
      text: '代表性产品 · 价格锚点',
      style: { fontSize: 26, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    productHotspot,
  ];

  products.forEach((item, index) => {
    const y = 74 + index * 48;
    productChildren.push(
      shape('roundRect', {
        id: `pr-product-${index + 1}-dot`,
        name: '产品色条',
        x: 28,
        y: y + 6,
        width: 8,
        height: 24,
        radius: 4,
        fill: { type: 'solid', color: item.color, opacity: 1 },
      }),
      t({
        id: `pr-product-${index + 1}-name`,
        name: '产品名称',
        x: 52,
        y,
        width: 230,
        height: 40,
        text: item.name,
        style: { fontSize: 22, fontWeight: 700, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `pr-product-${index + 1}-price`,
        name: '产品价格',
        x: 290,
        y,
        width: 170,
        height: 40,
        text: item.price,
        style: { fontSize: 22, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `pr-product-${index + 1}-tag`,
        name: '产品定位',
        x: 468,
        y,
        width: 190,
        height: 40,
        text: item.tag,
        style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
    );
  });

  productChildren.push(
    t({
      id: 'pr-products-note',
      name: '价格口径说明',
      x: 28,
      y: 216,
      width: 624,
      height: 34,
      text: '注：价格为 12 城样本均价，仅用于教学示意。',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
  );

  const productPanel = group(productChildren, {
    id: 'pr-products',
    name: '代表产品面板',
    x: 1120,
    y: 650,
    width: 680,
    height: 262,
  });
  animate(productPanel, 'riseIn', { duration: 400 });

  add(p, priceDonut, categoryBar, premiumFlip, valueFlip, productPanel);
  addFooter(p, 'pr', '04 / 08 · 价格带与品类', {
    prevPageId: 'tea-market',
    nextPageId: 'tea-persona',
    nextLabel: '下一页：人群画像',
  });

  notes(
    p,
    '价格带与品类这一页回答“消费者愿意花多少钱、爱喝什么”。环形图显示 10—15 元与 15—20 元是主流价格带，合计约占 65%；横向条形图显示水果茶、原叶纯茶与轻乳茶是最受欢迎的三大品类。两张翻转卡片对比高端策略与平价策略，点击可翻面查看各自打法；右侧面板用热点标注了高端、平价与健康三类代表产品的价格锚点。以上数据均为示例调研。',
  );
  return p;
}

// ================================================================
// 05 人群画像（核心互动）
// ================================================================
interface PersonaSpec {
  key: string;
  name: string;
  tag: string;
  accent: string;
  accentInk: string;
  iconName: string;
  share: string;
  price: string;
  freq: string;
  motive: string;
  motiveNote: string;
  quote: string;
  repurchase: number;
  barColor: string;
  barColor2: string;
  toast: string;
}

const PERSONAS: PersonaSpec[] = [
  {
    key: 'student',
    name: '学生党',
    tag: '校园里的快乐水',
    accent: CORAL,
    accentInk: GREEN,
    iconName: 'graduationCap',
    share: '26%',
    price: '15~20 元',
    freq: '每周 2.4 杯',
    motive: '好喝不贵',
    motiveNote: '拍照分享，同学拼单',
    quote: '“下课和室友拼单，颜值高、价格不心疼。”',
    repurchase: 78,
    barColor: CORAL,
    barColor2: YELLOW,
    toast: '已切换到 学生党 · 关键词：好喝不贵、能拍照',
  },
  {
    key: 'white',
    name: '白领',
    tag: '续命提神的刚需',
    accent: GREEN,
    accentInk: CREAM,
    iconName: 'briefcase',
    share: '34%',
    price: '22~28 元',
    freq: '每周 3.1 杯',
    motive: '提神解压',
    motiveNote: '品质稳定，出杯要快',
    quote: '“上午一杯茶咖，是进入工作状态的开关。”',
    repurchase: 86,
    barColor: GREEN,
    barColor2: '#2A8C7F',
    toast: '已切换到 白领 · 关键词：提神、品质、出杯快',
  },
  {
    key: 'mom',
    name: '宝妈',
    tag: '少糖也要好喝',
    accent: YELLOW,
    accentInk: GREEN,
    iconName: 'heart',
    share: '22%',
    price: '16~22 元',
    freq: '每周 1.6 杯',
    motive: '少糖安心',
    motiveNote: '亲子共享，配料干净',
    quote: '“带娃逛街来一杯少糖鲜果茶，解渴没负担。”',
    repurchase: 74,
    barColor: '#D99A00',
    barColor2: CORAL,
    toast: '已切换到 宝妈 · 关键词：少糖、安心、可分享',
  },
  {
    key: 'health',
    name: '健康控',
    tag: '成分党与轻负担',
    accent: TEAL,
    accentInk: CREAM,
    iconName: 'leaf',
    share: '18%',
    price: '18~24 元',
    freq: '每周 2.0 杯',
    motive: '原叶控糖',
    motiveNote: '0 卡糖，真茶底',
    quote: '“先看配料表，0 卡糖和原叶茶底才愿意复购。”',
    repurchase: 81,
    barColor: TEAL,
    barColor2: GREEN,
    toast: '已切换到 健康控 · 关键词：原叶、控糖、看配料',
  },
];

function personaCardNode(spec: PersonaSpec, index: number): { group: GroupNode; progressClipId: string } {
  const progressId = `ps-card-${index + 1}-bar`;
  const bar = progress({
    id: progressId,
    name: `${spec.name}复购意愿进度条`,
    x: 520,
    y: 410,
    width: 1120,
    height: 36,
    value: spec.repurchase,
    orientation: 'horizontal',
    trackColor: '#EDE4C7',
    fillColor: spec.barColor,
    fillColor2: spec.barColor2,
    radius: 18,
    showLabel: true,
    labelColor: GREEN,
    fontSize: 28,
    labelPosition: 'right',
  });
  const clip = animate(bar, 'barFill', { trigger: 'manual', duration: 900 });

  const statBlocks = [
    { label: '客单价', value: spec.price, note: '单杯实付均价', tint: '#FFF1BF' },
    { label: '消费频次', value: spec.freq, note: '近 30 天购买频次', tint: '#FFE2D6' },
    { label: '核心动机', value: spec.motive, note: spec.motiveNote, tint: '#E4F2EC' },
  ];

  const children: SceneNode[] = [
    shape('roundRect', {
      id: `ps-card-${index + 1}-bg`,
      name: '画像卡底',
      x: 0,
      y: 0,
      width: 1680,
      height: 544,
      radius: 36,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: GREEN, width: 4, opacity: 1 },
      shadow: SHADOW_CARD,
    }),
    shape('roundRect', {
      id: `ps-card-${index + 1}-panel`,
      name: '画像色块',
      x: 0,
      y: 0,
      width: 460,
      height: 544,
      radius: 36,
      fill: { type: 'solid', color: spec.accent, opacity: 1 },
    }),
    shape('rect', {
      id: `ps-card-${index + 1}-panel-flat`,
      name: '画像色块平边',
      x: 400,
      y: 0,
      width: 60,
      height: 544,
      fill: { type: 'solid', color: spec.accent, opacity: 1 },
    }),
    shape('ellipse', {
      id: `ps-card-${index + 1}-orb`,
      name: '色块装饰圆',
      x: 280,
      y: 24,
      width: 220,
      height: 220,
      fill: { type: 'solid', color: CREAM, opacity: 0.18 },
    }),
    icon({
      id: `ps-card-${index + 1}-icon`,
      name: '人群图标',
      x: 44,
      y: 44,
      width: 84,
      height: 84,
      icon: spec.iconName,
      color: GREEN,
      strokeWidth: 2,
      background: { type: 'solid', color: CREAM, opacity: 1 },
      radius: 26,
    }),
    t({
      id: `ps-card-${index + 1}-name`,
      name: '人群名称',
      x: 44,
      y: 156,
      width: 380,
      height: 92,
      text: spec.name,
      style: {
        fontSize: 64,
        fontWeight: 900,
        color: spec.accentInk,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    }),
    t({
      id: `ps-card-${index + 1}-tag`,
      name: '人群标签',
      x: 44,
      y: 258,
      width: 380,
      height: 76,
      text: spec.tag,
      style: {
        fontSize: 26,
        fontWeight: 700,
        color: spec.accentInk,
        lineHeight: 1.45,
        wrap: true,
      },
    }),
    t({
      id: `ps-card-${index + 1}-share`,
      name: '样本占比',
      x: 44,
      y: 452,
      width: 300,
      height: 50,
      text: `样本占比 ${spec.share}`,
      padding: 8,
      radius: 25,
      background: { type: 'solid', color: CREAM, opacity: 1 },
      style: {
        fontSize: 24,
        fontWeight: 800,
        color: GREEN,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    }),
  ];

  statBlocks.forEach((stat, statIndex) => {
    const x = 520 + statIndex * 384;
    children.push(
      shape('roundRect', {
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-bg`,
        name: '指标块底',
        x,
        y: 44,
        width: 352,
        height: 140,
        radius: 24,
        fill: { type: 'solid', color: stat.tint, opacity: 1 },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-label`,
        name: '指标名称',
        x: x + 24,
        y: 54,
        width: 304,
        height: 34,
        text: stat.label,
        style: { fontSize: 20, fontWeight: 700, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-value`,
        name: '指标数值',
        x: x + 24,
        y: 88,
        width: 304,
        height: 54,
        text: stat.value,
        style: { fontSize: 36, fontWeight: 900, color: GREEN, lineHeight: 1.2, valign: 'middle', wrap: false },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-note`,
        name: '指标说明',
        x: x + 24,
        y: 142,
        width: 304,
        height: 32,
        text: stat.note,
        style: { fontSize: 20, fontWeight: 600, color: '#6B7861', lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
    );
  });

  children.push(
    shape('roundRect', {
      id: `ps-card-${index + 1}-quote-bg`,
      name: '用户原话底',
      x: 520,
      y: 206,
      width: 1120,
      height: 136,
      radius: 24,
      fill: { type: 'solid', color: '#FFF2CC', opacity: 1 },
    }),
    shape('roundRect', {
      id: `ps-card-${index + 1}-quote-bar`,
      name: '用户原话强调条',
      x: 520,
      y: 226,
      width: 8,
      height: 96,
      radius: 4,
      fill: { type: 'solid', color: CORAL, opacity: 1 },
    }),
    t({
      id: `ps-card-${index + 1}-quote-label`,
      name: '用户原话标签',
      x: 552,
      y: 216,
      width: 200,
      height: 32,
      text: '用户原话',
      style: { fontSize: 20, fontWeight: 800, color: '#A85338', lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    t({
      id: `ps-card-${index + 1}-quote`,
      name: '用户原话',
      x: 552,
      y: 250,
      width: 1040,
      height: 78,
      text: spec.quote,
      style: {
        fontSize: 28,
        fontWeight: 600,
        color: GREEN,
        lineHeight: 1.45,
        wrap: true,
      },
    }),
    t({
      id: `ps-card-${index + 1}-repurchase-label`,
      name: '复购意愿标签',
      x: 520,
      y: 358,
      width: 220,
      height: 42,
      text: '复购意愿',
      style: { fontSize: 26, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    t({
      id: `ps-card-${index + 1}-repurchase-caption`,
      name: '复购意愿说明',
      x: 744,
      y: 362,
      width: 420,
      height: 34,
      text: '未来 3 个月仍会购买',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    bar,
    t({
      id: `ps-card-${index + 1}-repurchase-note`,
      name: '复购意愿口径',
      x: 520,
      y: 458,
      width: 1120,
      height: 34,
      text: '复购意愿 = 很愿意 + 比较愿意的比例（示例调研，每类约 600 份）',
      style: { fontSize: 20, fontWeight: 600, color: '#6B7861', lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
  );

  const card = group(children, {
    id: `ps-card-${index + 1}`,
    name: `${spec.name}画像卡`,
    x: 120,
    y: 282,
    width: 1680,
    height: 544,
    visible: false,
  });

  return { group: card, progressClipId: clip.id };
}

function personaPage(): Page {
  const p = page(
    'tea-persona',
    '人群画像',
    { type: 'gradient', color: CREAM, color2: '#FFF6DE', angle: 135 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'ps-bg-circle',
      name: '明黄背景圆',
      x: 1460,
      y: 20,
      width: 360,
      height: 360,
      fill: { type: 'solid', color: YELLOW, opacity: 0.6 },
    }),
    ...polka('ps', [
      { x: 64, y: 120, size: 32, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 30, color: GREEN, opacity: 0.18 },
      { x: 54, y: 880, size: 42, color: GREEN, opacity: 0.16 },
      { x: 990, y: 70, size: 22, color: CORAL, opacity: 0.25 },
    ]),
  );

  addHeader(p, 'ps', '04 / PERSONA LAB', '人群画像：一杯茶背后的四种理由', {
    titleWidth: 1320,
    sticker: { text: '示例调研 · 教学示意', x: 1480, y: 84, width: 320, bg: CORAL, color: GREEN, rotation: -1.5 },
  });

  // 动态文本：随变量显示当前人群
  const currentPill = t({
    id: 'ps-current',
    name: '当前人群动态文本',
    x: 1180,
    y: 204,
    width: 620,
    height: 64,
    text: '当前人群：{{personaName|学生党}} · {{personaTag|校园里的快乐水}}',
    padding: 16,
    radius: 32,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 24,
      fontWeight: 800,
      color: CREAM,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  animate(currentPill, 'riseIn', { duration: 400 });

  // 四个人群切换按钮
  const personaButtons: ButtonNode[] = PERSONAS.map((spec, index) =>
    pillButton({
      id: `ps-btn-${spec.key}`,
      name: `切换${spec.name}按钮`,
      label: spec.name,
      x: 120 + index * 258,
      y: 204,
      width: 240,
      height: 64,
      tone: 'outline',
      icon: spec.iconName,
      iconPosition: 'left',
      fontSize: 26,
      radius: 32,
      paddingX: 18,
    }),
  );
  personaButtons.forEach((button, index) => {
    if (index === 0) {
      animate(button, 'riseIn', { duration: 400 });
    } else {
      animate(button, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 400 });
    }
  });

  // 初始占位卡
  const placeholder = group(
    [
      shape('roundRect', {
        id: 'ps-placeholder-bg',
        name: '占位卡底',
        x: 0,
        y: 0,
        width: 1680,
        height: 544,
        radius: 36,
        fill: { type: 'solid', color: '#FFF6D8', opacity: 1 },
        stroke: { color: '#D9C16F', width: 3, opacity: 1 },
      }),
      icon({
        id: 'ps-placeholder-icon',
        name: '占位图标',
        x: 792,
        y: 118,
        width: 96,
        height: 96,
        icon: 'users',
        color: GREEN,
        strokeWidth: 2,
        background: { type: 'solid', color: YELLOW, opacity: 1 },
        radius: 28,
      }),
      t({
        id: 'ps-placeholder-title',
        name: '占位标题',
        x: 140,
        y: 252,
        width: 1400,
        height: 66,
        text: '选一个人群，看看他们为什么为一杯茶买单',
        style: {
          fontSize: 40,
          fontWeight: 900,
          color: GREEN,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.25,
          wrap: false,
        },
      }),
      t({
        id: 'ps-placeholder-sub',
        name: '占位说明',
        x: 140,
        y: 340,
        width: 1400,
        height: 44,
        text: '点击上方四个按钮，切换学生党 / 白领 / 宝妈 / 健康控的画像卡',
        style: {
          fontSize: 24,
          fontWeight: 600,
          color: MUTED_LIGHT,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.3,
          wrap: false,
        },
      }),
    ],
    {
      id: 'ps-placeholder',
      name: '人群画像占位卡',
      x: 120,
      y: 282,
      width: 1680,
      height: 544,
    },
  );
  animate(placeholder, 'riseIn', { duration: 440 });

  // 四张画像卡初始隐藏
  const cards = PERSONAS.map((spec, index) => personaCardNode(spec, index));

  // 四张切换反馈贴纸初始隐藏
  const toasts = PERSONAS.map((spec, index) => {
    const toast = t({
      id: `ps-toast-${spec.key}`,
      name: `${spec.name}切换反馈`,
      x: 340,
      y: 842,
      width: 1240,
      height: 50,
      text: spec.toast,
      padding: 8,
      radius: 25,
      background: { type: 'solid', color: YELLOW, opacity: 1 },
      style: {
        fontSize: 22,
        fontWeight: 800,
        color: GREEN,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
      visible: false,
    });
    return toast;
  });

  const cardIds = cards.map((item) => item.group.id);
  const toastIds = toasts.map((item) => item.id);

  // 按钮交互：setVar + 显隐画像卡 + 播放进度条 + wait/branch 切换反馈
  personaButtons.forEach((button, index) => {
    const spec = PERSONAS[index];
    const card = cards[index];
    const toast = toasts[index];
    const actions: Action[] = [
      act.setVar('persona', spec.key),
      act.setVar('personaName', spec.name),
      act.setVar('personaTag', spec.tag),
      ...cardIds.map((id) => act.hide(id, 'fade')),
      act.show(card.group.id, 'rise'),
      act.play(`ps-card-${index + 1}-bar`, card.progressClipId),
      ...toastIds.map((id) => act.hide(id, 'fade')),
      act.hide('ps-placeholder', 'fade'),
      act.wait(200),
      act.branch(when('persona', 'eq', spec.key), [act.show(toast.id, 'pop')], [act.hide(toast.id, 'fade')]),
    ];
    interact(button, 'click', actions);
  });

  add(p, currentPill, ...personaButtons, placeholder, ...cards.map((item) => item.group), ...toasts);
  addFooter(p, 'ps', '05 / 08 · 人群画像', {
    prevPageId: 'tea-price',
    nextPageId: 'tea-scene',
    nextLabel: '下一页：消费动机与场景',
  });

  notes(
    p,
    '这一页是互动核心：四类典型人群分别对应不同的价格敏感度、消费频次与复购理由。请依次点击“学生党、白领、宝妈、健康控”四个按钮，观察顶部动态文本、画像卡与复购意愿进度条的变化。每次切换会写入 persona 变量，并在等待 200 毫秒后通过条件分支显示对应的切换反馈贴纸。讲解时重点对比白领的高频高客单与宝妈的少糖安心诉求，所有数据均为示例调研。',
  );
  return p;
}

// ================================================================
// 06 消费动机与场景
// ================================================================
function scenePage(): Page {
  const p = page(
    'tea-scene',
    '消费动机与场景',
    { type: 'gradient', color: CREAM, color2: '#FFF2CC', angle: 135 },
    { type: 'slideRight', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'sc-bg-circle',
      name: '明黄背景圆',
      x: 1510,
      y: 24,
      width: 340,
      height: 340,
      fill: { type: 'solid', color: YELLOW, opacity: 0.55 },
    }),
    shape('ellipse', {
      id: 'sc-bg-ring',
      name: '装饰圆环',
      x: 44,
      y: 760,
      width: 200,
      height: 200,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: GREEN, width: 10, opacity: 0.16 },
    }),
    ...polka('sc', [
      { x: 66, y: 120, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1020, y: 84, size: 22, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 28, color: GREEN, opacity: 0.16 },
      { x: 1080, y: 932, size: 26, color: CORAL, opacity: 0.22 },
    ]),
  );

  addHeader(p, 'sc', '05 / MOTIVATION & OCCASION', '消费动机与场景：一杯茶在什么时刻被需要', {
    titleWidth: 1320,
    sticker: { text: '示例调研 · 教学示意', x: 1460, y: 84, width: 340, bg: GREEN, color: YELLOW, rotation: 1.5 },
  });

  // 购买动机横向条形图
  const motiveBar = chart({
    id: 'sc-hbar',
    name: '购买动机横向条形图',
    x: 120,
    y: 204,
    width: 800,
    height: 400,
    chartType: 'hbar',
    title: '购买动机 Top 6（选择率 %，示例）',
    categories: ['口味好喝', '提神醒脑', '社交分享', '情绪疗愈', '健康低糖', '性价比'],
    series: [
      {
        name: '选择率',
        values: [72, 48, 41, 38, 35, 30],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 80,
      smooth: false,
      valueSuffix: '%',
      fontSize: 17,
      titleSize: 24,
      barRadius: 10,
      background: PAPER,
      radius: 28,
      padding: 24,
    },
  });
  animate(motiveBar, 'chartReveal', { startMode: 'delay', delay: 600, duration: 1000 });

  // 健康低糖热点
  const healthHotspot = hotspot({
    id: 'sc-hs-health',
    name: '健康低糖热点',
    x: 856,
    y: 216,
    width: 52,
    height: 52,
    label: '健康低糖',
    tip: '健康低糖选择率 35%，在 25~35 岁女性中升至 52%；无糖 / 少糖选项已成为点单标配（示例数据）。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(healthHotspot, 'zoomIn', { startMode: 'withPrev', delay: 800, duration: 320 });

  // 场景对比表格
  const sceneTable = table({
    id: 'sc-table',
    name: '消费场景对比表',
    x: 960,
    y: 204,
    width: 840,
    height: 400,
    columns: ['场景', '频次', '客单价', '偏好品类', '备注'],
    rows: [
      ['办公室', '2.8 次/周', '18~25 元', '茶咖/轻乳茶', '上午提神'],
      ['逛街', '1.9 次/周', '15~22 元', '鲜果茶', '边走边喝'],
      ['社交', '1.5 次/周', '20~28 元', '联名限定', '拍照分享'],
      ['居家', '1.2 次/周', '12~18 元', '瓶装/袋泡', '囤货到家'],
    ],
    columnWeights: [0.85, 1.0, 1.0, 1.2, 1.25],
    style: {
      headerBg: GREEN,
      headerColor: YELLOW,
      rowBg: PAPER,
      altRowBg: '#FFF4D6',
      borderColor: '#E8DDB8',
      borderWidth: 1,
      textColor: INK,
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 14,
      rowHeight: 86,
      headerHeight: 56,
      radius: 22,
      align: 'left',
    },
  });
  animate(sceneTable, 'riseIn', { duration: 440 });

  // 场景洞察标签页
  const sceneTabs = tabs({
    id: 'sc-tabs',
    name: '场景洞察标签页',
    x: 120,
    y: 618,
    width: 1680,
    height: 286,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'sc-tab-1',
        label: '办公室',
        icon: 'briefcase',
        title: '办公室：上午 10 点的续命刚需',
        body: '茶咖与轻乳茶最受欢迎，客单价 18~25 元；拼单免配送费与会员券显著提升工作日复购。',
      },
      {
        id: 'sc-tab-2',
        label: '社交打卡',
        icon: 'share',
        title: '社交场景：一杯茶也是社交货币',
        body: '联名杯套、限定周边与高颜值包装带动拍照分享；周末下午 2—5 点是社交订单高峰。',
      },
      {
        id: 'sc-tab-3',
        label: '即时到家',
        icon: 'send',
        title: '即时零售：把茶馆搬进客厅',
        body: '外卖与即时配送占比升至 31%；居家场景偏爱瓶装、袋泡与大容量分享装，囤货属性明显。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: '#E6D9B5',
      tabBg: '#F3E8C6',
      activeTabColor: GREEN,
      tabColor: '#6E7558',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
  });
  animate(sceneTabs, 'riseIn', { duration: 440 });

  add(p, motiveBar, healthHotspot, sceneTable, sceneTabs);
  addFooter(p, 'sc', '06 / 08 · 消费动机与场景', {
    prevPageId: 'tea-persona',
    nextPageId: 'tea-rival',
    nextLabel: '下一页：竞争格局',
  });

  notes(
    p,
    '消费动机与场景页先看“为什么买”：口味好喝仍是第一动机，选择率约 72%，提神醒脑与社交分享紧随其后；健康低糖虽排第五，但在年轻女性中快速上升，可点击热点查看。右侧表格横向对比办公室、逛街、社交、居家四类场景的频次、客单价与偏好品类。下方标签页补充三类场景洞察：办公室看重效率与拼单，社交场景看重颜值与限定，即时到家则带来瓶装与分享装机会。',
  );
  return p;
}

// ================================================================
// 07 竞争格局
// ================================================================
function rivalPage(): Page {
  const p = page(
    'tea-rival',
    '竞争格局',
    { type: 'gradient', color: CREAM, color2: '#FFF0C2', angle: 135 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('roundRect', {
      id: 'rv-bg-block',
      name: '背景色块',
      x: 1480,
      y: 34,
      width: 320,
      height: 320,
      radius: 64,
      rotation: -8,
      fill: { type: 'solid', color: YELLOW, opacity: 0.4 },
    }),
    ...polka('rv', [
      { x: 62, y: 120, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1030, y: 82, size: 24, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 28, color: CORAL, opacity: 0.24 },
      { x: 58, y: 900, size: 40, color: GREEN, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'rv', '06 / COMPETITIVE LANDSCAPE', '竞争格局：头部品牌如何占据心智', {
    titleWidth: 1280,
    sticker: { text: '匿名化对比 · 示例数据', x: 1450, y: 84, width: 350, bg: YELLOW, color: GREEN, rotation: -1.5 },
  });

  // 头部品牌对比表格（匿名化 + 示例）
  const rivalTable = table({
    id: 'rv-table',
    name: '头部品牌对比表',
    x: 120,
    y: 204,
    width: 1000,
    height: 280,
    columns: ['品牌类型', '价格带', '门店规模', '招牌品类', '城市布局'],
    rows: [
      ['A · 鲜果高端', '22~32 元', '6,800 家', '鲜果茶/茶咖', '一二线为主'],
      ['B · 轻乳茶新贵', '15~22 元', '4,200 家', '轻乳茶', '新一线扩张'],
      ['C · 平价街边', '8~14 元', '12,500 家', '柠檬茶/奶茶', '下沉市场'],
      ['D · 区域深耕', '12~20 元', '3,600 家', '地方特色茶', '区域密集'],
    ],
    columnWeights: [1.2, 0.9, 0.9, 1.1, 1.2],
    style: {
      headerBg: GREEN,
      headerColor: YELLOW,
      rowBg: PAPER,
      altRowBg: '#FFF4D6',
      borderColor: '#E8DDB8',
      borderWidth: 1,
      textColor: INK,
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 14,
      rowHeight: 58,
      headerHeight: 48,
      radius: 20,
      align: 'left',
    },
  });
  animate(rivalTable, 'riseIn', { duration: 440 });

  // 门店规模柱状图
  const storeBar = chart({
    id: 'rv-bar',
    name: '门店规模柱状图',
    x: 1140,
    y: 204,
    width: 660,
    height: 280,
    chartType: 'bar',
    title: '门店规模（家，示例）',
    categories: ['C 平价', 'A 高端', 'B 轻乳茶', 'D 区域'],
    series: [
      {
        name: '门店数',
        values: [12500, 6800, 4200, 3600],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: false,
      fontSize: 15,
      titleSize: 22,
      padding: 20,
      barRadius: 10,
      background: PAPER,
      radius: 24,
    },
  });
  animate(storeBar, 'chartReveal', { duration: 1000 });

  // 品牌 / 人群心智雷达图
  const radarChart = chart({
    id: 'rv-radar',
    name: '品牌心智雷达图',
    x: 120,
    y: 500,
    width: 480,
    height: 414,
    chartType: 'radar',
    title: '品牌心智雷达（示例）',
    categories: ['口味', '价格', '健康', '社交', '便利'],
    series: [
      { name: '高端 A', values: [8.6, 5.8, 7.2, 8.9, 7.8], color: CORAL },
      { name: '平价 C', values: [7.2, 9.3, 6.1, 7.4, 8.8], color: GREEN },
    ],
    options: {
      ...lightChartBase,
      palette: [CORAL, GREEN],
      showValues: false,
      showLegend: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 10,
      smooth: false,
      radarShape: 'polygon',
      fontSize: 16,
      titleSize: 22,
      padding: 20,
      background: PAPER,
      radius: 24,
    },
  });
  animate(radarChart, 'chartReveal', { startMode: 'delay', delay: 950, duration: 1000 });

  // 人群 ↔ 核心需求连线配对
  const demandMatching = matching({
    id: 'rv-matching',
    name: '人群需求连线配对',
    x: 616,
    y: 500,
    width: 704,
    height: 414,
    prompt: '把人群与他们的核心需求连起来',
    leftTitle: '人群',
    rightTitle: '核心需求',
    pairs: [
      { id: 'rv-pair-1', left: '学生党', right: '好喝不贵，拍照能出片' },
      { id: 'rv-pair-2', left: '白领', right: '提神稳品质，出杯要快' },
      { id: 'rv-pair-3', left: '宝妈', right: '少糖少添加，亲子能共享' },
      { id: 'rv-pair-4', left: '健康控', right: '原叶真茶底，控糖看配料' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: '',
    explanation: '学生党重性价比与分享，白领重效率与品质，宝妈重少糖与安心，健康控重配料与控糖。',
    correctText: '配对全部正确！',
    wrongText: '有配对不正确，再想想各类人群的核心诉求。',
    style: {
      promptColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      activeColor: YELLOW_LIGHT,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: GREEN,
      fontSize: 20,
      radius: 16,
    },
  });
  animate(demandMatching, 'riseIn', { startMode: 'delay', delay: 1050, duration: 480 });

  // 品牌打法速读卡（含热点）
  const brandHotspot = hotspot({
    id: 'rv-hs-brand',
    name: '品牌打法热点',
    x: 384,
    y: 18,
    width: 52,
    height: 52,
    label: '品牌打法',
    tip: '高端 A 以联名与空间体验锚定 22~32 元价格带；平价 C 用 8~14 元与 12,500 家门店密度筑起规模壁垒；轻乳茶 B 靠大单品与高频上新抢占新一线。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  const insightGroup = group(
    [
      shape('roundRect', {
        id: 'rv-insight-bg',
        name: '打法速读卡底',
        x: 0,
        y: 0,
        width: 460,
        height: 200,
        radius: 26,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
        stroke: { color: '#2D6B65', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'rv-insight-title',
        name: '打法速读标题',
        x: 28,
        y: 18,
        width: 300,
        height: 44,
        text: '品牌打法速读',
        style: { fontSize: 26, fontWeight: 900, color: YELLOW, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      brandHotspot,
      t({
        id: 'rv-insight-line-1',
        name: '高端打法',
        x: 28,
        y: 78,
        width: 408,
        height: 34,
        text: '· 高端系：联名 + 空间体验守住高价带',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'rv-insight-line-2',
        name: '平价打法',
        x: 28,
        y: 112,
        width: 408,
        height: 34,
        text: '· 平价系：低价 + 门店密度做规模',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'rv-insight-line-3',
        name: '新贵打法',
        x: 28,
        y: 146,
        width: 408,
        height: 34,
        text: '· 新贵系：大单品 + 高频上新抢心智',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    ],
    {
      id: 'rv-insight',
      name: '品牌打法速读卡',
      x: 1340,
      y: 500,
      width: 460,
      height: 200,
    },
  );
  animate(insightGroup, 'riseIn', { duration: 440 });

  // 展开机会按钮与提示
  const openButton = pillButton({
    id: 'rv-open',
    name: '展开机会按钮',
    label: '展开我们的机会',
    x: 1340,
    y: 714,
    width: 460,
    height: 64,
    tone: 'coral',
    icon: 'sparkles',
    iconPosition: 'left',
    fontSize: 25,
  });
  animate(openButton, 'riseIn', { duration: 360 });

  const openHint = t({
    id: 'rv-open-hint',
    name: '机会提示',
    x: 1340,
    y: 792,
    width: 460,
    height: 48,
    text: '点击展开：人群 × 需求 × 场景的 3 个切入位',
    style: {
      fontSize: 20,
      fontWeight: 600,
      color: MUTED_LIGHT,
      lineHeight: 1.4,
      wrap: true,
    },
  });
  animate(openHint, 'fadeIn', { duration: 260 });

  // 隐藏结论卡：遮罩 + 机会弹层
  const oppBackdrop = shape('rect', {
    id: 'rv-opp-backdrop',
    name: '机会弹层遮罩',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    fill: { type: 'solid', color: GREEN_DEEP, opacity: 0.66 },
    visible: false,
  });

  const closeButton = pillButton({
    id: 'rv-opp-close',
    name: '收起机会弹层按钮',
    label: '收起',
    x: 968,
    y: 34,
    width: 180,
    height: 52,
    tone: 'green',
    icon: 'close',
    iconPosition: 'left',
    fontSize: 22,
  });
  interact(closeButton, 'click', [act.hide('rv-opp', 'zoom'), act.hide('rv-opp-backdrop', 'fade')]);

  const opportunities = [
    {
      badge: CORAL,
      ink: GREEN,
      title: '健康化产品线：把“少糖”做成标准选项',
      desc: '无糖原叶 + 真果现制，覆盖健康控与白领，预计提升复购 6~8 个百分点（示例测算）。',
    },
    {
      badge: YELLOW,
      ink: GREEN,
      title: '校园与下沉市场：用平价小杯型做高频',
      desc: '8~14 元价格带叠加校园与社区网点，承接学生党与价格敏感人群的增量（示例测算）。',
    },
    {
      badge: GREEN,
      ink: CREAM,
      title: '即时零售：把“30 分钟到杯”做成第二门店',
      desc: '上线外卖专属小瓶装与拼单套餐，抓住办公室与居家场景，提升非堂食时段销量（示例测算）。',
    },
  ];

  const oppChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'rv-opp-bg',
      name: '机会弹层底',
      x: 0,
      y: 0,
      width: 1200,
      height: 620,
      radius: 32,
      fill: { type: 'solid', color: CREAM, opacity: 1 },
      stroke: { color: YELLOW, width: 6, opacity: 1 },
      shadow: { enabled: true, color: GREEN_DEEP, blur: 40, offsetX: 0, offsetY: 18, opacity: 0.35 },
    }),
    t({
      id: 'rv-opp-kicker',
      name: '机会弹层眉标',
      x: 52,
      y: 38,
      width: 430,
      height: 42,
      text: 'OUR OPPORTUNITY · 机会清单',
      padding: 8,
      radius: 21,
      background: { type: 'solid', color: CORAL, opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 800,
        color: GREEN,
        letterSpacing: 1.5,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    }),
    closeButton,
    t({
      id: 'rv-opp-title',
      name: '机会弹层标题',
      x: 52,
      y: 98,
      width: 1080,
      height: 58,
      text: '我们的机会：3 个可落地的切入位',
      style: {
        fontSize: 38,
        fontWeight: 900,
        color: GREEN,
        lineHeight: 1.25,
        valign: 'middle',
        wrap: false,
      },
    }),
  ];

  opportunities.forEach((item, index) => {
    const y = 176 + index * 110;
    oppChildren.push(
      shape('roundRect', {
        id: `rv-opp-num-${index + 1}-bg`,
        name: '机会序号底',
        x: 52,
        y: y + 8,
        width: 60,
        height: 60,
        radius: 18,
        fill: { type: 'solid', color: item.badge, opacity: 1 },
      }),
      t({
        id: `rv-opp-num-${index + 1}`,
        name: '机会序号',
        x: 52,
        y: y + 8,
        width: 60,
        height: 60,
        text: `0${index + 1}`,
        style: {
          fontSize: 26,
          fontWeight: 900,
          color: item.ink,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.2,
          wrap: false,
        },
      }),
      t({
        id: `rv-opp-title-${index + 1}`,
        name: '机会标题',
        x: 136,
        y,
        width: 1000,
        height: 46,
        text: item.title,
        style: { fontSize: 27, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `rv-opp-desc-${index + 1}`,
        name: '机会说明',
        x: 136,
        y: y + 46,
        width: 1010,
        height: 36,
        text: item.desc,
        style: { fontSize: 20, fontWeight: 600, color: '#40523F', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    );
  });

  oppChildren.push(
    t({
      id: 'rv-opp-note',
      name: '机会测算说明',
      x: 52,
      y: 514,
      width: 1090,
      height: 34,
      text: '注：以上测算为教学示意，用于说明“人群—需求—场景”的匹配方法。',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, valign: 'middle', wrap: false },
    }),
  );

  const oppGroup = group(oppChildren, {
    id: 'rv-opp',
    name: '机会结论弹层',
    x: 360,
    y: 230,
    width: 1200,
    height: 620,
    visible: false,
  });
  interact(openButton, 'click', [act.show('rv-opp-backdrop', 'fade'), act.show('rv-opp', 'zoom')]);

  add(
    p,
    rivalTable,
    storeBar,
    radarChart,
    demandMatching,
    insightGroup,
    openButton,
    openHint,
    oppBackdrop,
    oppGroup,
  );
  addFooter(p, 'rv', '07 / 08 · 竞争格局（数据匿名化示意）', {
    prevPageId: 'tea-scene',
    nextPageId: 'tea-trends',
    nextLabel: '下一页：趋势与建议',
  });

  notes(
    p,
    '竞争格局页用四种匿名化品牌类型做对比：高端鲜果系、轻乳茶新贵、平价街边系与区域深耕系，表格给出价格带、门店规模、招牌品类与城市布局，门店柱状图直观显示平价系的规模优势。左下雷达图从口味、价格、健康、社交、便利五个维度对比高端 A 与平价 C；中间连线配对把四类人群和核心需求连起来，可让现场听众尝试作答。右侧热点解读品牌打法，点击“展开我们的机会”可查看三条行动机会。以上品牌与数据均为教学示例，不代表真实企业。',
  );
  return p;
}

// ================================================================
// 08 趋势与建议
// ================================================================
function trendPage(): Page {
  const p = page(
    'tea-trends',
    '趋势与建议',
    { type: 'gradient', color: GREEN, color2: '#14504C', angle: 135 },
    { type: 'cube', duration: 640, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'tr-bg-circle-1',
      name: '背景圆 1',
      x: 1500,
      y: 20,
      width: 360,
      height: 360,
      fill: { type: 'solid', color: YELLOW, opacity: 0.14 },
    }),
    shape('ellipse', {
      id: 'tr-bg-circle-2',
      name: '背景圆 2',
      x: 40,
      y: 760,
      width: 240,
      height: 240,
      fill: { type: 'solid', color: CORAL, opacity: 0.18 },
    }),
    ...polka('tr', [
      { x: 64, y: 260, size: 34, color: YELLOW, opacity: 0.14 },
      { x: 1030, y: 80, size: 22, color: CREAM, opacity: 0.16 },
      { x: 1840, y: 640, size: 30, color: CORAL, opacity: 0.24 },
      { x: 1100, y: 930, size: 24, color: YELLOW, opacity: 0.16 },
    ]),
  );

  addHeader(p, 'tr', '07 / TRENDS & ACTIONS', '趋势与建议：下一杯茶的机会在哪', {
    dark: true,
    titleWidth: 1320,
    accent: CORAL,
    sticker: { text: '示例调研 · 行动清单', x: 1470, y: 84, width: 330, bg: CORAL, color: GREEN, rotation: 1.5 },
  });

  // 四大趋势翻转卡片
  const trendCards = [
    flip({
      id: 'tr-flip-1',
      name: '健康化趋势卡',
      x: 120,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '健康化',
        body: '无糖、少糖、原叶真茶底成为点单标配，配料表走进决策。',
        background: YELLOW,
        color: GREEN,
        accent: CORAL,
      },
      back: {
        title: '应对动作',
        body: '建立“无糖可选 + 热量标示”的产品矩阵，把健康写进菜单。',
        background: GREEN,
        color: CREAM,
        accent: YELLOW,
      },
    }),
    flip({
      id: 'tr-flip-2',
      name: '联名社交趋势卡',
      x: 545,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '联名社交',
        body: 'IP 联名与限定包装制造话题，一杯茶成为社交内容。',
        background: CORAL,
        color: GREEN,
        accent: GREEN,
      },
      back: {
        title: '应对动作',
        body: '围绕节令与圈层做小步快跑联名，配可拍照的杯套与话题。',
        background: CREAM,
        color: GREEN,
        accent: CORAL,
      },
    }),
    flip({
      id: 'tr-flip-3',
      name: '下沉市场趋势卡',
      x: 970,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '下沉市场',
        body: '县域与校园成为增量市场，平价高频是核心逻辑。',
        background: CREAM,
        color: GREEN,
        accent: CORAL,
      },
      back: {
        title: '应对动作',
        body: '用 8~14 元小杯型与轻门店模型，进入县域和校园商圈。',
        background: YELLOW,
        color: GREEN,
        accent: CORAL,
      },
    }),
    flip({
      id: 'tr-flip-4',
      name: '即时零售趋势卡',
      x: 1395,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '即时零售',
        body: '外卖与即时配送持续渗透，30 分钟到杯成为日常。',
        background: TEAL,
        color: CREAM,
        accent: YELLOW,
      },
      back: {
        title: '应对动作',
        body: '上线外卖专属小瓶装与拼单套餐，抓住办公室与居家场景。',
        background: CORAL,
        color: GREEN,
        accent: GREEN,
      },
    }),
  ];
  trendCards.forEach((card, index) => {
    if (index === 0) {
      animate(card, 'riseIn', { duration: 540 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 540 });
    }
  });

  // 三条行动建议卡
  const advices = [
    {
      id: 'tr-advice-1',
      x: 120,
      badge: CORAL,
      badgeInk: GREEN,
      num: '01',
      title: '产品：把健康做成默认选项',
      desc: '无糖/少糖不加价，原叶茶底与热量标示上菜单，让健康控与白领一眼看懂。',
    },
    {
      id: 'tr-advice-2',
      x: 690,
      badge: YELLOW,
      badgeInk: GREEN,
      num: '02',
      title: '价格：双价格带卡位',
      desc: '8~14 元小杯型负责高频拉新，20 元以上鲜果与联名款负责利润与话题。',
    },
    {
      id: 'tr-advice-3',
      x: 1260,
      badge: GREEN,
      badgeInk: CREAM,
      num: '03',
      title: '渠道：门店 + 即时零售双轮',
      desc: '校园与县域做门店密度，办公室与居家做即时配送，30 分钟到杯提升复购。',
    },
  ];

  const adviceGroups: GroupNode[] = advices.map((item, index) => {
    const card = group(
      [
        shape('roundRect', {
          id: `${item.id}-bg`,
          name: '行动建议卡底',
          x: 0,
          y: 0,
          width: 540,
          height: 208,
          radius: 26,
          fill: { type: 'solid', color: PAPER, opacity: 1 },
          stroke: { color: '#E6D9B5', width: 2, opacity: 1 },
          shadow: SHADOW_SOFT,
        }),
        shape('roundRect', {
          id: `${item.id}-bar`,
          name: '行动建议装饰条',
          x: 28,
          y: 28,
          width: 44,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: item.badge, opacity: 1 },
        }),
        shape('roundRect', {
          id: `${item.id}-num-bg`,
          name: '行动建议序号底',
          x: 28,
          y: 54,
          width: 62,
          height: 62,
          radius: 18,
          fill: { type: 'solid', color: item.badge, opacity: 1 },
        }),
        t({
          id: `${item.id}-num`,
          name: '行动建议序号',
          x: 28,
          y: 54,
          width: 62,
          height: 62,
          text: item.num,
          style: {
            fontSize: 30,
            fontWeight: 900,
            color: item.badgeInk,
            align: 'center',
            valign: 'middle',
            lineHeight: 1.2,
            wrap: false,
          },
        }),
        t({
          id: `${item.id}-title`,
          name: '行动建议标题',
          x: 110,
          y: 54,
          width: 404,
          height: 46,
          text: item.title,
          style: { fontSize: 27, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        t({
          id: `${item.id}-desc`,
          name: '行动建议说明',
          x: 28,
          y: 126,
          width: 484,
          height: 68,
          text: item.desc,
          style: { fontSize: 20, fontWeight: 500, color: '#40523F', lineHeight: 1.5, wrap: true },
        }),
      ],
      {
        id: item.id,
        name: `行动建议 ${item.num}`,
        x: item.x,
        y: 496,
        width: 540,
        height: 208,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { duration: 420 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 420 });
    }
    return card;
  });

  // 结语金句
  const quote = t({
    id: 'tr-quote',
    name: '结语金句',
    x: 260,
    y: 722,
    width: 1400,
    height: 64,
    text: '“好喝是入场券，健康与场景是复购的理由。”',
    style: {
      fontSize: 40,
      fontWeight: 900,
      color: YELLOW,
      letterSpacing: 1.5,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  animate(quote, 'wipeIn', { startMode: 'withPrev', delay: 360, duration: 460 });

  // 结尾按钮：重新阅读 → 第 2 页；重新开始 → restart
  const replay = pillButton({
    id: 'tr-replay',
    name: '重新阅读按钮',
    label: '重新阅读',
    x: 650,
    y: 820,
    width: 280,
    height: 68,
    tone: 'coral',
    icon: 'book',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(replay, 'click', [act.goto('tea-method')]);
  animate(replay, 'riseIn', { duration: 360 });

  const restart = pillButton({
    id: 'tr-restart',
    name: '重新开始按钮',
    label: '重新开始',
    x: 970,
    y: 820,
    width: 300,
    height: 68,
    tone: 'yellow',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(restart, 'click', [act.restart()]);
  animate(restart, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  // 底部页码与上一页
  const footer = t({
    id: 'tr-footer',
    name: '页码',
    x: 120,
    y: 950,
    width: 1050,
    height: 40,
    text: '08 / 08 · 趋势与建议',
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: '#9FC2B8',
      letterSpacing: 1.5,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const prev = pillButton({
    id: 'tr-prev',
    name: '上一页按钮',
    label: '上一页',
    x: 1590,
    y: 938,
    width: 210,
    height: 64,
    tone: 'ghostDark',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 23,
  });
  interact(prev, 'click', [act.goto('tea-rival')]);

  // 彩带粒子特效（自动播放一次，置于最上层）
  const confetti = effect({
    id: 'tr-confetti',
    name: '结语彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  add(p, ...trendCards, ...adviceGroups, quote, replay, restart, footer, prev, confetti);
  notes(
    p,
    '最后一页把前面的洞察收束为四大趋势与三条行动建议：健康化、联名社交、下沉市场与即时零售。四张翻转卡片正面是趋势判断，点击翻面可看到对应的应对动作；下方三条建议分别从产品、价格与渠道落地。结语“好喝是入场券，健康与场景是复购的理由”可作为收束金句。点击“重新阅读”回到方法页，点击“重新开始”重置变量并回到封面；本页所有判断与数据均为教学示意。',
  );
  return p;
}

/** 创建「2026 新茶饮消费趋势调研」内置模板项目 */
export function createTeaConsumerInsightTemplate(): Project {
  const variables = vars(
    ['persona', 'student'],
    ['personaName', '学生党'],
    ['personaTag', '校园里的快乐水'],
  );
  return makeProject({
    name: '2026 新茶饮消费趋势调研',
    description:
      '明黄波普信息图风格的内容汇报模板：用几何奶茶杯、波点贴纸与高饱和色块，依次呈现调研方法、市场规模、价格带与品类、四类人群互动画像、消费动机与场景、竞争格局与趋势建议。',
    templateId: 'tea-consumer-insight',
    pages: [
      coverPage(),
      methodPage(),
      marketPage(),
      pricePage(),
      personaPage(),
      scenePage(),
      rivalPage(),
      trendPage(),
    ],
    variables,
  });
}
