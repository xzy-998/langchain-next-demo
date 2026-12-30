import { Container, FillGradient, Graphics, Text, TextStyle } from 'pixi.js';
import type { GameConfig } from './types.ts';
import { COLORS, FONT, H, W, mixColor } from './config.ts';
import { resolveAudioTemplateId } from './audio.ts';

/** 标题页场景构建参数：主会话在重写 buildTitle 时传入。 */
export interface TitleSceneOptions {
  config: GameConfig;
  width: number;
  height: number;
  editorEnabled: boolean;
  workspace: boolean;
  buttons: number;
  reducedMotion: boolean;
}

/** 标题页文字与按钮的排版表（所有坐标均为 1440×810 画布绝对坐标）。 */
export interface TitleLayout {
  align: 'left' | 'center' | 'right';
  overline: { x: number; y: number; anchor: 0 | 1 };
  accentLine: { x: number; y: number };
  modePill: { x: number; y: number };
  dailyRow: { x: number; y: number };
  dailyText: { x: number; y: number };
  title: { x: number; y: number; anchor: 0 | 0.5 | 1; sizeMul: number };
  subtitle: { x: number; y: number; anchor: 0 | 0.5 | 1; wrap: number };
  divider: { x: number; y: number; width: number };
  features: { x: number; y: number; cols: 1 | 2; rowHeight: number; colGap: number; itemWidth: number };
  startButton: { x: number; y: number };
  startHint: { x: number; y: number };
  hints: { x: number; y: number; maxWidth: number };
  record: { x: number; y: number; width: number };
  footer: { x: number; y: number; anchor: 0 | 1 };
}

/** 单个模板的标题页场景：背景、徽记主视觉、排版与逐帧动画入口。 */
export interface TitleScene {
  templateId: string;
  layout: TitleLayout;
  backdrop: Container;
  emblem: Container;
  update(time: number, dt: number): void;
}

type Animator = (time: number, dt: number) => void;
type Pt = [number, number];

// 场景构建器的内部上下文：配置供内容微调，尺寸与降级标记由外部传入。
interface SceneBuildArgs {
  config: GameConfig;
  width: number;
  height: number;
  reducedMotion: boolean;
}

// 单个构建器返回的三件套：背景、徽记、动画列表。
interface BuiltScene {
  backdrop: Container;
  emblem: Container;
  animators: Animator[];
}

const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------
// 通用绘图与动画工具：只创建基础 Graphics / Text，并用属性变化驱动动画。
// ---------------------------------------------------------------------------

// 将数字色值转为 TextStyle 使用的 CSS 十六进制字符串。
function hexColor(color: number): string {
  return `#${(color >>> 0).toString(16).padStart(6, '0')}`;
}

// 将数字色值与透明度转为带 alpha 的 CSS 十六进制串，供渐变停靠点使用。
function hexColorAlpha(color: number, alpha: number): string {
  const a = Math.max(0, Math.min(255, Math.round(alpha * 255)));
  return `#${(color >>> 0).toString(16).padStart(6, '0')}${a.toString(16).padStart(2, '0')}`;
}

// 创建径向渐变填充：按 [偏移, 颜色, 透明度] 停靠点由中心向外衰减，outerRadius 控制渐变覆盖范围。
function makeRadialFill(stops: Array<[number, number, number]>, outerRadius = 0.5, textureSize = 128): FillGradient {
  return new FillGradient({
    type: 'radial',
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerRadius,
    textureSpace: 'local',
    textureSize,
    colorStops: stops.map(([offset, color, alpha]) => ({ offset, color: hexColorAlpha(color, alpha) })),
  });
}

// 创建纵向线性渐变填充：按 [偏移, 颜色, 透明度] 停靠点自上而下过渡。
function makeVerticalFill(stops: Array<[number, number, number]>, textureSize = 128): FillGradient {
  return new FillGradient({
    type: 'linear',
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
    textureSpace: 'local',
    textureSize,
    colorStops: stops.map(([offset, color, alpha]) => ({ offset, color: hexColorAlpha(color, alpha) })),
  });
}

// 创建横向线性渐变填充：按 [偏移, 颜色, 透明度] 停靠点自左向右过渡。
function makeHorizontalFill(stops: Array<[number, number, number]>, textureSize = 128): FillGradient {
  return new FillGradient({
    type: 'linear',
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    textureSpace: 'local',
    textureSize,
    colorStops: stops.map(([offset, color, alpha]) => ({ offset, color: hexColorAlpha(color, alpha) })),
  });
}

// 生成可复现的伪随机数，供星点、云纹与粒子分布使用。
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// 将点列展平为 Graphics.poly / stroke 需要的数字数组。
function flatten(points: Pt[]): number[] {
  const out: number[] = [];
  for (const point of points) out.push(point[0], point[1]);
  return out;
}

// 采样二次贝塞尔曲线，用于拱门、眼睑、火焰与彩带等有机轮廓。
function quadPoints(p0: Pt, c: Pt, p1: Pt, steps: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    pts.push([
      u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
    ]);
  }
  return pts;
}

// 采样 Catmull-Rom 曲线，用于蜿蜒道路与缎带。
function sampleCurve(points: Pt[], samplesPerSegment = 12): Pt[] {
  const out: Pt[] = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    for (let s = 0; s < samplesPerSegment; s += 1) {
      const t = s / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(points[n - 1]);
  return out;
}

// 将折线点列写入当前 Graphics 路径，调用方随后自行 stroke。
function tracePolyline(g: Graphics, pts: Pt[]): void {
  if (pts.length === 0) return;
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) g.lineTo(pts[i][0], pts[i][1]);
}

// 生成哥特尖拱外轮廓（底边在 baseY，向上收束到顶点）。
function archOutline(cx: number, baseY: number, halfW: number, height: number): Pt[] {
  const top = baseY - height;
  const shoulder = top + height * 0.42;
  const leftCurve = quadPoints([cx - halfW, shoulder], [cx - halfW * 0.34, top + height * 0.05], [cx, top], 10);
  const rightCurve = quadPoints([cx, top], [cx + halfW * 0.34, top + height * 0.05], [cx + halfW, shoulder], 10);
  return [[cx - halfW, baseY], ...leftCurve, ...rightCurve.slice(1), [cx + halfW, baseY]];
}

// 生成星形顶点，用于徽章、星芒与印章。
function starPoints(cx: number, cy: number, outer: number, inner: number, count: number, rotation = -Math.PI / 2): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < count * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = rotation + (i / (count * 2)) * TAU;
    pts.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return pts;
}

// 生成圆环扇区或扇形（inner 为 0 时即实心扇形），用于轮盘、聚光与扫描波。
function sectorPoints(cx: number, cy: number, inner: number, outer: number, a0: number, a1: number, steps = 14): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
  }
  for (let i = steps; i >= 0; i -= 1) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
  }
  return pts;
}

// 生成正六边形顶点。
function hexPoints(cx: number, cy: number, radius: number, rotation = Math.PI / 6): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = rotation + (i / 6) * TAU;
    pts.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return pts;
}

// 用径向渐变与多层光核模拟柔光：外层扩散衰减、中层暖核与外缘柔环叠加，不依赖纹理或滤镜。
function makeGlow(rx: number, ry: number, color: number, strength = 0.35, layers = 5): Graphics {
  const g = new Graphics();
  const hot = mixColor(color, 0xffffff, 0.34);
  const rim = mixColor(color, 0xffffff, 0.55);
  const count = Math.max(2, Math.round(layers));
  // 外层扩散光：从中心按幂次平滑衰减到透明，layers 控制衰减曲线分段数
  const outerStops: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    outerStops.push([t, color, strength * 0.66 * (1 - t) ** 2.1]);
  }
  g.ellipse(0, 0, rx, ry).fill(makeRadialFill(outerStops, 0.5, 96));
  // 中层暖核：范围约六成、色调更亮，让光晕有中心到边缘的层次
  g.ellipse(0, 0, rx * 0.6, ry * 0.6).fill(makeRadialFill([
    [0, hot, strength * 0.42],
    [0.5, color, strength * 0.18],
    [1, color, 0],
  ], 0.5, 64));
  // 外缘柔环：极淡的一圈高光收边，避免光晕边界发散
  g.ellipse(0, 0, rx * 0.98, ry * 0.98).stroke({ width: Math.max(1.2, Math.min(rx, ry) * 0.018), color: rim, alpha: strength * 0.16 });
  return g;
}

// 创建单个发光微粒（圆形或菱形），带外圈柔光、内描边高光与反光点，位置由调用方或动画驱动。
function makeMote(color: number, radius: number, alpha = 1, diamond = false): Graphics {
  const g = new Graphics();
  const r = radius;
  const hot = mixColor(color, 0xffffff, 0.55);
  // 外圈柔光：小尺寸径向渐变，给微粒一层扩散光晕
  g.circle(0, 0, r * 2.3).fill(makeRadialFill([
    [0, color, alpha * 0.34],
    [0.5, color, alpha * 0.12],
    [1, color, 0],
  ], 0.5, 32));
  if (diamond) {
    const body: Pt[] = [[0, -r * 1.8], [r * 1.05, 0], [0, r * 1.8], [-r * 1.05, 0]];
    g.poly(flatten(body)).fill({ color, alpha: alpha * 0.95 });
    g.poly(flatten(body)).stroke({ width: Math.max(0.9, r * 0.2), color: hot, alpha: alpha * 0.72, join: 'round' });
    g.poly([0, -r * 0.86, r * 0.46, 0, 0, r * 0.86, -r * 0.46, 0]).fill({ color: 0xffffff, alpha: alpha * 0.58 });
    g.circle(0, 0, r * 0.22).fill({ color: 0xffffff, alpha: alpha * 0.9 });
  } else {
    g.circle(0, 0, r).fill({ color, alpha: alpha * 0.95 });
    g.circle(0, 0, r * 0.94).stroke({ width: Math.max(0.8, r * 0.26), color: hot, alpha: alpha * 0.62 });
    g.circle(-r * 0.28, -r * 0.32, r * 0.44).fill({ color: 0xffffff, alpha: alpha * 0.58 });
    g.circle(r * 0.36, r * 0.38, r * 0.2).fill({ color: 0xffffff, alpha: alpha * 0.3 });
  }
  return g;
}

// 生成场景内的小号符号文字（如 A/B/C、花色、数字）。
function sceneText(
  content: string,
  x: number,
  y: number,
  size: number,
  color: number,
  opts: {
    font?: keyof typeof FONT;
    weight?: 'normal' | 'bold';
    anchor?: number;
    alpha?: number;
    letterSpacing?: number;
    stroke?: number;
    strokeWidth?: number;
  } = {},
): Text {
  const style = new TextStyle({
    fontFamily: FONT[opts.font ?? 'num'],
    fontSize: size,
    fill: hexColor(color),
    fontWeight: opts.weight ?? 'bold',
    align: 'center',
    letterSpacing: opts.letterSpacing ?? 0,
    padding: 2,
    ...(opts.stroke !== undefined
      ? { stroke: { color: hexColor(opts.stroke), width: opts.strokeWidth ?? 3, join: 'round' as const } }
      : {}),
  });
  const text = new Text({ text: content, style });
  text.anchor.set(opts.anchor ?? 0.5);
  text.position.set(x, y);
  if (opts.alpha !== undefined) text.alpha = opts.alpha;
  return text;
}

// 在全屏范围撒入星点/尘埃，alpha 始终压在 0.16 以下以免干扰标题文字；间隔星点附带十字星芒。
function addStarDust(
  g: Graphics,
  count: number,
  color: number,
  alpha: number,
  seed: number,
  x0 = 0,
  y0 = 0,
  x1 = W,
  y1 = H,
  maxRadius = 1.7,
): void {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i += 1) {
    const x = x0 + rnd() * (x1 - x0);
    const y = y0 + rnd() * (y1 - y0);
    const r = 0.6 + rnd() * maxRadius;
    const a = alpha * (0.35 + rnd() * 0.65);
    g.circle(x, y, r).fill({ color, alpha: a });
    // 少数较亮的星点补一枚十字星芒与外环，让星尘出现大小与虚实层次
    if (i % 9 === 0) {
      const glint = r * 3.4;
      g.moveTo(x - glint, y).lineTo(x + glint, y).stroke({ width: 0.9, color: 0xffffff, alpha: a * 0.6, cap: 'round' });
      g.moveTo(x, y - glint).lineTo(x, y + glint).stroke({ width: 0.9, color: 0xffffff, alpha: a * 0.6, cap: 'round' });
      g.circle(x, y, r * 2.2).stroke({ width: 0.8, color, alpha: a * 0.45 });
    }
  }
}

// 建立全屏暗色基底：纵向渐变天幕、上下柔光、细微纹理与四周暗角，按各模板场景色轻微染色。
function createBackdropBase(tint: number, depth = 0.14): Graphics {
  const g = new Graphics();
  const base = mixColor(COLORS.void, tint, depth);
  const lifted = mixColor(base, mixColor(tint, 0xffffff, 0.16), 0.14);
  const mid = mixColor(base, tint, 0.06);
  const deep = mixColor(base, 0x000000, 0.6);
  // 纵向渐变天幕：顶部受光略亮，中段回到主色，底部沉入深曜石
  g.rect(0, 0, W, H).fill(makeVerticalFill([
    [0, lifted, 1],
    [0.34, mid, 1],
    [0.7, base, 1],
    [1, deep, 1],
  ], 256));
  // 顶部大气辉光：宽幅椭圆径向渐变，给天幕一层模板色温
  g.ellipse(W / 2, 26, W * 0.62, 300).fill(makeRadialFill([
    [0, mixColor(tint, 0xffffff, 0.12), 0.2],
    [0.5, tint, 0.08],
    [1, tint, 0],
  ], 0.5, 128));
  // 地平线余晖：底部中央的柔和反光，托起前景剪影与地面
  g.ellipse(W / 2, H + 48, W * 0.58, 230).fill(makeRadialFill([
    [0, mixColor(tint, 0xffffff, 0.12), 0.14],
    [0.55, tint, 0.06],
    [1, tint, 0],
  ], 0.5, 128));
  // 细微纹理：极淡的斜向刻线与细颗粒，避免大面积纯色发闷
  const rnd = seeded(9041);
  const hatch = mixColor(tint, 0xffffff, 0.3);
  for (let i = 0; i < 30; i += 1) {
    const x = -520 + i * 70;
    g.moveTo(x, H).lineTo(x + 520, 0).stroke({ width: 1, color: hatch, alpha: 0.016 + rnd() * 0.012 });
  }
  for (let i = 0; i < 140; i += 1) {
    g.circle(rnd() * W, rnd() * H, 0.5 + rnd() * 0.9).fill({ color: hatch, alpha: 0.02 + rnd() * 0.03 });
  }
  // 四周暗角：径向渐变从画面中心透明过渡到四角深黑
  g.rect(0, 0, W, H).fill(makeRadialFill([
    [0, 0x000000, 0],
    [0.45, 0x000000, 0.08],
    [0.8, 0x000000, 0.32],
    [1, 0x000000, 0.56],
  ], 0.74, 128));
  return g;
}

// 在文字块背后叠加羽化暗斑，使用径向渐变分层过渡，保证场景纹理退到文字之后仍清晰可读。
function addTextShade(parent: Container, align: TitleLayout['align']): void {
  const cx = align === 'left' ? 320 : align === 'center' ? 720 : 1060;
  const rx = align === 'left' ? 500 : align === 'center' ? 430 : 440;
  const g = new Graphics();
  const ink = mixColor(COLORS.void, 0x000000, 0.6);
  const cool = mixColor(COLORS.ink, 0x000000, 0.25);
  // 外层宽幅暗幕：略偏藏青，向外平滑渐隐
  g.ellipse(cx, 420, rx * 1.12, 468).fill(makeRadialFill([
    [0, cool, 0.26],
    [0.42, cool, 0.19],
    [0.74, cool, 0.085],
    [1, cool, 0],
  ], 0.5, 128));
  // 内层核心暗斑：更紧更黑，压住标题背后的亮纹理
  g.ellipse(cx, 402, rx * 0.74, 372).fill(makeRadialFill([
    [0, ink, 0.19],
    [0.5, ink, 0.11],
    [1, ink, 0],
  ], 0.5, 96));
  // 底部延伸暗带：托住特征列表与按钮区
  g.ellipse(cx, 600, rx * 0.9, 190).fill(makeRadialFill([
    [0, ink, 0.12],
    [0.6, ink, 0.06],
    [1, ink, 0],
  ], 0.5, 96));
  parent.addChild(g);
}

// 持续旋转现有容器。
function spinNode(node: Container, speed: number, base = 0): Animator {
  return (time) => {
    node.rotation = base + time * speed;
  };
}

// 以基准倍率呼吸缩放现有容器。
function pulseNode(node: Container, base = 1, amp = 0.04, speed = 1, phase = 0): Animator {
  return (time) => {
    const s = base * (1 + amp * Math.sin(time * speed + phase));
    node.scale.set(s);
  };
}

// 以基准透明度呼吸闪烁现有容器。
function pulseAlphaNode(node: Container, base = 1, amp = 0.2, speed = 1, phase = 0): Animator {
  return (time) => {
    node.alpha = base + amp * Math.sin(time * speed + phase);
  };
}

// 漂移粒子参数：沿直线从起点移向终点，中途淡入淡出。
interface DriftSpec {
  node: Container;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  life: number;
  phase: number;
  alpha: number;
  spin?: number;
}

// 驱动一组漂移粒子；初始相位避开 0 与 1，静帧下粒子仍然可见。
function driftAnim(specs: DriftSpec[]): Animator {
  return (time) => {
    for (const spec of specs) {
      const k = (((time / spec.life + spec.phase) % 1) + 1) % 1;
      spec.node.position.set(spec.x0 + spec.dx * k, spec.y0 + spec.dy * k);
      spec.node.alpha = spec.alpha * Math.sin(Math.PI * k);
      if (spec.spin !== undefined) spec.node.rotation = time * spec.spin + spec.phase * 6.28;
    }
  };
}

// 给粒子批量设置初始相位（也用于构建后统一应用 time=0 的静帧状态）。
function spreadPhase(index: number, count: number, offset = 0.08, span = 0.84): number {
  return offset + ((index + 0.5) / count) * span;
}

// 绘制一顶五尖王冠（cx 为中心，baseY 为底边），加入柔光、内嵌暗面、高光描边与宝石反光。
function drawCrown(g: Graphics, cx: number, baseY: number, width: number, height: number, color: number, gem: number): void {
  const hw = width / 2;
  const bright = mixColor(color, 0xffffff, 0.55);
  const dark = mixColor(color, 0x000000, 0.4);
  const crownPts: Pt[] = [
    [cx - hw, baseY - height * 0.34], [cx - hw, baseY - height * 0.9], [cx - hw * 0.55, baseY - height * 0.48],
    [cx, baseY - height], [cx + hw * 0.55, baseY - height * 0.48], [cx + hw, baseY - height * 0.9], [cx + hw, baseY - height * 0.34],
  ];
  // 冠后柔光：给王冠一层淡淡的光晕
  g.circle(cx, baseY - height * 0.5, width * 0.66).fill(makeRadialFill([
    [0, color, 0.2],
    [0.6, color, 0.07],
    [1, color, 0],
  ], 0.5, 48));
  // 冠身主形、内嵌暗面与高光描边
  g.poly(flatten(crownPts)).fill(color);
  const innerPts = crownPts.map(([x, y]) => [cx + (x - cx) * 0.82, baseY - height * 0.34 - (baseY - height * 0.34 - y) * 0.82] as Pt);
  g.poly(flatten(innerPts)).fill({ color: dark, alpha: 0.38 });
  tracePolyline(g, crownPts.slice(1, 6));
  g.stroke({ width: Math.max(1.4, height * 0.035), color: bright, alpha: 0.75, cap: 'round', join: 'round' });
  // 底环：主带、上沿受光与下沿暗边
  g.roundRect(cx - hw * 1.05, baseY - height * 0.4, width * 1.1, height * 0.2, 2).fill({ color, alpha: 0.95 });
  g.roundRect(cx - hw * 1.05, baseY - height * 0.4, width * 1.1, height * 0.07, 2).fill({ color: bright, alpha: 0.55 });
  g.roundRect(cx - hw * 1.05, baseY - height * 0.27, width * 1.1, height * 0.07, 2).fill({ color: dark, alpha: 0.45 });
  // 宝石：外晕、主石、暗边与高光点
  for (const [gx, gy, gr] of [
    [cx - hw * 0.58, baseY - height * 0.18, Math.max(2, height * 0.09)],
    [cx, baseY - height * 0.18, Math.max(2.4, height * 0.11)],
    [cx + hw * 0.58, baseY - height * 0.18, Math.max(2, height * 0.09)],
  ] as Array<[number, number, number]>) {
    g.circle(gx, gy, gr * 2).fill({ color: gem, alpha: 0.22 });
    g.circle(gx, gy, gr).fill(gem);
    g.circle(gx, gy, gr).stroke({ width: Math.max(0.8, gr * 0.28), color: mixColor(gem, 0x000000, 0.35), alpha: 0.7 });
    g.circle(gx - gr * 0.3, gy - gr * 0.3, gr * 0.32).fill({ color: 0xffffff, alpha: 0.6 });
  }
  // 冠尖宝珠：外晕、宝珠本体与高光点
  for (const tipX of [cx - hw, cx, cx + hw]) {
    const tipY = baseY - height * (tipX === cx ? 0.96 : 0.86);
    const tr = Math.max(2, height * 0.07);
    g.circle(tipX, tipY, tr * 1.6).fill({ color: gem, alpha: 0.2 });
    g.circle(tipX, tipY, tr).fill(gem);
    g.circle(tipX - tr * 0.3, tipY - tr * 0.3, tr * 0.36).fill({ color: 0xffffff, alpha: 0.65 });
  }
}

// 沿两点之间绘制交替朝向的锁链环，每节带暗色外扩边、金属主体与高光内描边。
function drawChain(g: Graphics, x1: number, y1: number, x2: number, y2: number, linkLen: number, color: number, alpha = 0.8, width = 2.4): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 1) return;
  const angle = Math.atan2(dy, dx);
  const count = Math.max(1, Math.round(length / linkLen));
  const bright = mixColor(color, 0xffffff, 0.5);
  const dark = mixColor(color, 0x000000, 0.45);
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;
    const along = i % 2 === 0;
    const halfL = linkLen * (along ? 0.5 : 0.28);
    const halfW = linkLen * (along ? 0.24 : 0.42);
    const a = angle + (along ? 0 : Math.PI / 2);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const pts: Pt[] = [
      [-halfL, -halfW], [halfL, -halfW], [halfL, halfW], [-halfL, halfW],
    ].map(([u, v]) => [cx + u * cos - v * sin, cy + u * sin + v * cos] as Pt);
    // 暗色外扩边做体积，主体描边后叠一条高光内描边
    g.poly(flatten(pts)).stroke({ width: width + 1.6, color: dark, alpha: alpha * 0.5, join: 'round' });
    g.poly(flatten(pts)).stroke({ width, color, alpha, join: 'round' });
    g.poly(flatten(pts)).stroke({ width: Math.max(0.8, width * 0.34), color: bright, alpha: alpha * 0.5, join: 'round' });
    // 上侧短高光线，模拟链环受光面的反光
    const hu = halfL * 0.56;
    const hv = -halfW * 0.6;
    g.moveTo(cx + -hu * cos - hv * sin, cy + -hu * sin + hv * cos)
      .lineTo(cx + hu * cos - hv * sin, cy + hu * sin + hv * cos)
      .stroke({ width: Math.max(0.8, width * 0.34), color: bright, alpha: alpha * 0.6, cap: 'round' });
  }
}

// 准星徽记（用于悬赏令周围），加入外圈柔光、虚线外环与四向箭头刻度，返回以中心为原点的容器。
function makeCrosshair(radius: number, color: number): Container {
  const c = new Container();
  const bright = mixColor(color, 0xffffff, 0.55);
  // 外圈柔光：径向渐变光晕，让准星从背景中浮起来
  const halo = new Graphics();
  halo.circle(0, 0, radius * 1.6).fill(makeRadialFill([
    [0, color, 0.18],
    [0.55, color, 0.06],
    [1, color, 0],
  ], 0.5, 64));
  c.addChild(halo);
  const g = new Graphics();
  g.circle(0, 0, radius).stroke({ width: 2, color, alpha: 0.72 });
  g.circle(0, 0, radius * 0.62).stroke({ width: 1.2, color, alpha: 0.46 });
  g.circle(0, 0, radius * 0.62).stroke({ width: 0.8, color: bright, alpha: 0.2 });
  // 外扩虚线环：四段弧线补足精密瞄准镜式的层次
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU + Math.PI / 4;
    g.moveTo(Math.cos(a) * radius * 1.14, Math.sin(a) * radius * 1.14)
      .arc(0, 0, radius * 1.14, a, a + 0.62)
      .stroke({ width: 1.4, color: bright, alpha: 0.36, cap: 'round' });
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    g.moveTo(cos * (radius - 12), sin * (radius - 12)).lineTo(cos * (radius + 14), sin * (radius + 14)).stroke({ width: 2.2, color, alpha: 0.8, cap: 'round' });
    const a0 = a + 0.35;
    g.moveTo(Math.cos(a0) * radius * 0.9, Math.sin(a0) * radius * 0.9)
      .arc(0, 0, radius * 0.9, a0, a0 + 0.55)
      .stroke({ width: 3, color, alpha: 0.35, cap: 'round' });
    // 刻度末端的亮珠，强化四向瞄准点
    g.circle(cos * (radius + 17), sin * (radius + 17), 2.2).fill({ color: bright, alpha: 0.85 });
  }
  // 中心：柔光底、菱星与高光点
  g.circle(0, 0, radius * 0.2).fill({ color, alpha: 0.24 });
  g.poly([0, -radius * 0.17, radius * 0.11, 0, 0, radius * 0.17, -radius * 0.11, 0]).fill({ color: bright, alpha: 0.95 });
  g.circle(0, 0, 3.4).fill(color);
  g.circle(-1.1, -1.1, 1.3).fill({ color: 0xffffff, alpha: 0.8 });
  c.addChild(g);
  return c;
}

// 悬赏令/通缉纸：纸面、画像剪影、悬赏字、红章与图钉。
function makeWantedPoster(
  w: number,
  h: number,
  kind: 'hood' | 'horn' | 'mask',
  paper: number,
  ink: number,
  stamp: number,
  gold: number,
): Container {
  const c = new Container();
  const g = new Graphics();
  const paperPts: Pt[] = [
    [-w / 2 + 7, -h / 2], [w / 2 - 11, -h / 2 + 3], [w / 2, -h / 2 + 18], [w / 2 - 3, h / 2 - 9],
    [w / 2 - 17, h / 2], [-w / 2 + 9, h / 2 - 4], [-w / 2, h / 2 - 22], [-w / 2 + 10, -h / 2 + 5],
  ];
  const paperLight = mixColor(paper, 0xffffff, 0.18);
  const paperShade = mixColor(paper, ink, 0.2);
  // 纸后暖光：让悬赏令从暗墙上浮起
  g.ellipse(0, 4, w * 0.74, h * 0.68).fill(makeRadialFill([
    [0, gold, 0.16],
    [0.6, gold, 0.06],
    [1, gold, 0],
  ], 0.5, 48));
  // 纸面投影
  g.poly(flatten(paperPts.map(([x, y]) => [x + 5, y + 6] as Pt))).fill({ color: 0x000000, alpha: 0.35 });
  // 纸面：自上而下的羊皮纸渐变与描边
  g.poly(flatten(paperPts)).fill(makeVerticalFill([
    [0, paperLight, 1],
    [0.55, paper, 1],
    [1, paperShade, 1],
  ], 64));
  g.poly(flatten(paperPts)).stroke({ width: 1.6, color: ink, alpha: 0.55 });
  // 内描边：沿纸边内缩的双线细框与四角小菱形
  g.poly(flatten(paperPts.map(([x, y]) => [x * 0.94, y * 0.94] as Pt))).stroke({ width: 1, color: ink, alpha: 0.3 });
  g.poly(flatten(paperPts.map(([x, y]) => [x * 0.9, y * 0.9] as Pt))).stroke({ width: 0.8, color: ink, alpha: 0.16 });
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Pt[]) {
    const dx = sx * w * 0.38;
    const dy = sy * h * 0.4;
    g.poly([dx, dy - 3.6, dx + 2.6, dy, dx, dy + 3.6, dx - 2.6, dy]).fill({ color: ink, alpha: 0.34 });
  }
  // 纸张折痕、纤维与污渍
  g.moveTo(-w * 0.38, -h * 0.16).lineTo(w * 0.34, -h * 0.22).stroke({ width: 1, color: ink, alpha: 0.13 });
  g.moveTo(-w * 0.32, h * 0.24).lineTo(w * 0.28, h * 0.19).stroke({ width: 1, color: ink, alpha: 0.1 });
  g.ellipse(w * 0.22, -h * 0.34, w * 0.12, h * 0.05).fill({ color: ink, alpha: 0.08 });
  for (let i = 0; i < 5; i += 1) {
    const fy = -h * 0.3 + i * h * 0.13;
    g.moveTo(-w * 0.34 + (i % 2) * 6, fy).lineTo(-w * 0.12 + (i % 2) * 10, fy + 1.5).stroke({ width: 0.8, color: ink, alpha: 0.06 });
  }

  // 画像窗
  const pw = w * 0.58;
  const ph = h * 0.38;
  const py = -h * 0.02;
  g.roundRect(-pw / 2, py - ph / 2, pw, ph, 3).fill(makeVerticalFill([
    [0, mixColor(paper, ink, 0.62), 1],
    [1, mixColor(paper, ink, 0.84), 1],
  ], 32));
  g.roundRect(-pw / 2, py - ph / 2, pw, ph, 3).stroke({ width: 1.4, color: ink, alpha: 0.6 });
  g.roundRect(-pw / 2 + 3, py - ph / 2 + 3, pw - 6, ph - 6, 2).stroke({ width: 0.8, color: gold, alpha: 0.34 });
  g.moveTo(-pw / 2 + 6, py - ph / 2 + 6).lineTo(-pw * 0.1, py - ph / 2 + 6).stroke({ width: 1, color: 0xffffff, alpha: 0.12 });
  // 肩部与头部剪影
  const sy = py + ph * 0.14;
  g.poly([
    -pw * 0.43, py + ph * 0.5, -pw * 0.3, sy + ph * 0.06, -pw * 0.13, sy - ph * 0.03,
    pw * 0.13, sy - ph * 0.03, pw * 0.3, sy + ph * 0.06, pw * 0.43, py + ph * 0.5,
  ]).fill(ink);
  const hy = py - ph * 0.12;
  if (kind === 'hood') {
    g.poly([-pw * 0.24, hy + ph * 0.2, -pw * 0.22, hy - ph * 0.14, 0, hy - ph * 0.32, pw * 0.22, hy - ph * 0.14, pw * 0.24, hy + ph * 0.2]).fill(ink);
    g.ellipse(0, hy + ph * 0.04, pw * 0.13, ph * 0.16).fill(mixColor(paper, ink, 0.45));
    g.circle(-pw * 0.05, hy + ph * 0.02, 1.7).fill(stamp);
    g.circle(pw * 0.05, hy + ph * 0.02, 1.7).fill(stamp);
  } else if (kind === 'horn') {
    g.poly([-pw * 0.12, hy - ph * 0.28, -pw * 0.36, hy - ph * 0.08, -pw * 0.26, hy + ph * 0.08, -pw * 0.1, hy + ph * 0.02]).fill(ink);
    g.poly([pw * 0.12, hy - ph * 0.28, pw * 0.36, hy - ph * 0.08, pw * 0.26, hy + ph * 0.08, pw * 0.1, hy + ph * 0.02]).fill(ink);
    g.ellipse(0, hy, pw * 0.17, ph * 0.23).fill(ink);
    g.poly([-pw * 0.08, hy + ph * 0.12, 0, hy + ph * 0.24, pw * 0.08, hy + ph * 0.12]).fill(mixColor(paper, ink, 0.5));
    g.circle(-pw * 0.07, hy - ph * 0.02, 2).fill(stamp);
    g.circle(pw * 0.07, hy - ph * 0.02, 2).fill(stamp);
  } else {
    g.ellipse(0, hy, pw * 0.16, ph * 0.26).fill(mixColor(paper, ink, 0.25));
    g.poly([-pw * 0.08, hy - ph * 0.05, -pw * 0.02, hy - ph * 0.08, -pw * 0.04, hy + ph * 0.01]).fill(ink);
    g.poly([pw * 0.08, hy - ph * 0.05, pw * 0.02, hy - ph * 0.08, pw * 0.04, hy + ph * 0.01]).fill(ink);
    g.moveTo(-pw * 0.09, hy + ph * 0.15).lineTo(-pw * 0.03, hy + ph * 0.12).lineTo(0, hy + ph * 0.16).lineTo(pw * 0.03, hy + ph * 0.12).lineTo(pw * 0.09, hy + ph * 0.15).stroke({ width: 1.6, color: ink, alpha: 0.9 });
    g.poly([-pw * 0.22, hy - ph * 0.28, 0, hy - ph * 0.37, pw * 0.22, hy - ph * 0.28, pw * 0.13, hy - ph * 0.19, 0, hy - ph * 0.26, -pw * 0.13, hy - ph * 0.19]).fill(ink);
  }
  // 悬赏标题
  c.addChild(sceneText('悬赏', 0, -h / 2 + 18, 18, ink, { font: 'display', letterSpacing: 2 }));
  c.addChild(sceneText('WANTED', 0, -h / 2 + 32, 8, ink, { font: 'num', letterSpacing: 2, alpha: 0.72 }));
  // 底部赏金线与金币
  const rewardY = h / 2 - 20;
  g.ellipse(0, rewardY + 10, w * 0.34, 18).fill(makeRadialFill([
    [0, gold, 0.24],
    [0.6, gold, 0.08],
    [1, gold, 0],
  ], 0.5, 32));
  g.moveTo(-w * 0.28, rewardY).lineTo(w * 0.28, rewardY).stroke({ width: 1.4, color: ink, alpha: 0.4 });
  for (let i = -1; i <= 1; i += 1) {
    g.circle(i * w * 0.12, rewardY + 10, 5.2).fill(gold);
    g.circle(i * w * 0.12, rewardY + 10, 5.2).stroke({ width: 1, color: ink, alpha: 0.55 });
    g.circle(i * w * 0.12, rewardY + 10, 3).stroke({ width: 0.8, color: ink, alpha: 0.35 });
    g.circle(i * w * 0.12 - 1.2, rewardY + 8.5, 1.2).fill({ color: 0xffffff, alpha: 0.45 });
  }
  // 红色印章
  const stampX = w * 0.27;
  const stampY = h * 0.27;
  const stampR = Math.min(w, h) * 0.115;
  g.circle(stampX, stampY, stampR * 1.9).fill(makeRadialFill([
    [0, stamp, 0.22],
    [0.6, stamp, 0.07],
    [1, stamp, 0],
  ], 0.5, 32));
  g.circle(stampX, stampY, stampR).fill({ color: stamp, alpha: 0.14 });
  g.circle(stampX, stampY, stampR).stroke({ width: 2.6, color: stamp, alpha: 0.85 });
  g.circle(stampX, stampY, stampR * 0.72).stroke({ width: 1.2, color: stamp, alpha: 0.6 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    g.circle(stampX + Math.cos(a) * stampR * 0.86, stampY + Math.sin(a) * stampR * 0.86, 1.1).fill({ color: stamp, alpha: 0.6 });
  }
  g.poly(flatten(starPoints(stampX, stampY, stampR * 0.6, stampR * 0.25, 5))).fill({ color: stamp, alpha: 0.82 });
  g.circle(stampX - stampR * 0.2, stampY - stampR * 0.22, stampR * 0.14).fill({ color: stamp, alpha: 0.9 });
  // 图钉
  g.circle(0, -h / 2 + 7, 4.6).fill(gold);
  g.circle(0, -h / 2 + 7, 4.6).stroke({ width: 1.4, color: ink, alpha: 0.6 });
  g.circle(-1.2, -h / 2 + 5.8, 1.4).fill({ color: 0xffffff, alpha: 0.6 });
  c.addChild(g);
  return c;
}

// 骰子：象牙色渐变骰面、雕花内描边与带反光的点数，返回居中的容器。
function makeDie(size: number, pips: number, faceColor: number, pipColor: number, edgeColor: number): Container {
  const c = new Container();
  const g = new Graphics();
  const r = size / 2;
  const faceLight = mixColor(faceColor, 0xffffff, 0.35);
  const faceDark = mixColor(faceColor, edgeColor, 0.42);
  const bright = mixColor(edgeColor, 0xffffff, 0.45);
  // 骰底投影：让骰子离开背景悬浮
  g.ellipse(0, r * 1.04, r * 0.96, r * 0.26).fill({ color: 0x000000, alpha: 0.4 });
  g.ellipse(0, r * 1.04, r * 0.64, r * 0.16).fill({ color: 0x000000, alpha: 0.35 });
  // 骰面：斜向受光的渐变与厚边描边
  g.roundRect(-r, -r, size, size, size * 0.16).fill(makeVerticalFill([
    [0, faceLight, 1],
    [0.52, faceColor, 1],
    [1, faceDark, 1],
  ], 64));
  g.roundRect(-r, -r, size, size, size * 0.16).stroke({ width: Math.max(2, size * 0.045), color: edgeColor, alpha: 0.92 });
  // 内描边：受光高光沿与内层细框
  g.roundRect(-r + size * 0.055, -r + size * 0.055, size * 0.89, size * 0.89, size * 0.12).stroke({ width: Math.max(1, size * 0.02), color: bright, alpha: 0.5 });
  g.roundRect(-r + size * 0.1, -r + size * 0.1, size * 0.8, size * 0.8, size * 0.1).stroke({ width: 1.2, color: edgeColor, alpha: 0.32 });
  // 四角小刻点，模拟雕花骰面
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Pt[]) {
    g.circle(sx * r * 0.68, sy * r * 0.68, size * 0.018).fill({ color: edgeColor, alpha: 0.5 });
  }
  const d = size * 0.25;
  const spots: Pt[] = pips === 1 ? [[0, 0]]
    : pips === 2 ? [[-d, -d], [d, d]]
      : pips === 3 ? [[-d, -d], [0, 0], [d, d]]
        : pips === 4 ? [[-d, -d], [d, -d], [-d, d], [d, d]]
          : pips === 5 ? [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]]
            : [[-d, -d], [0, -d], [d, -d], [-d, d], [0, d], [d, d]];
  for (const [x, y] of spots) {
    g.circle(x, y, size * 0.088).fill({ color: pipColor, alpha: 0.32 });
    g.circle(x, y, size * 0.075).fill(pipColor);
    g.circle(x, y, size * 0.075).stroke({ width: Math.max(0.8, size * 0.012), color: mixColor(pipColor, 0x000000, 0.4), alpha: 0.6 });
    g.circle(x - size * 0.02, y - size * 0.02, size * 0.025).fill({ color: 0xffffff, alpha: 0.45 });
  }
  // 1 点骰面加一圈雕花金环
  if (pips === 1) {
    g.circle(0, 0, size * 0.21).stroke({ width: Math.max(1.2, size * 0.022), color: edgeColor, alpha: 0.55 });
  }
  c.addChild(g);
  return c;
}

// 扑克牌：正面显示点数与花色，背面显示菱形格纹与中心徽记；加入投影、渐变卡面与内描边装饰。
function makeSuitCard(rank: string, suit: string, faceUp: boolean): Container {
  const card = new Container();
  const w = 76;
  const h = 108;
  const g = new Graphics();
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const bone = mixColor(COLORS.bone, 0xffffff, 0.25);
  const deep = mixColor(COLORS.violetDeep, COLORS.void, 0.32);
  // 卡牌投影：让牌面从桌面浮起
  g.roundRect(-w / 2 + 3, -h / 2 + 5, w, h, 7).fill({ color: 0x000000, alpha: 0.36 });
  if (!faceUp) {
    g.roundRect(-w / 2, -h / 2, w, h, 7).fill(makeVerticalFill([
      [0, mixColor(deep, COLORS.violet, 0.22), 1],
      [0.55, deep, 1],
      [1, mixColor(deep, 0x000000, 0.35), 1],
    ], 32));
    g.roundRect(-w / 2, -h / 2, w, h, 7).stroke({ width: 2.4, color: gold, alpha: 0.9 });
    g.roundRect(-w / 2 + 1.2, -h / 2 + 1.2, w - 2.4, h - 2.4, 6).stroke({ width: 0.9, color: goldBright, alpha: 0.4 });
    g.roundRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 4).stroke({ width: 1.2, color: goldBright, alpha: 0.45 });
    for (let row = -2; row <= 2; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        const px = col * 20 + (row % 2 === 0 ? 0 : 10);
        const py = row * 20;
        if (Math.abs(px) > w / 2 - 14 || Math.abs(py) > h / 2 - 14) continue;
        g.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: goldDim, alpha: 0.65 });
      }
    }
    // 四角菱形刻饰与中心徽记外晕
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Pt[]) {
      const dx = sx * (w / 2 - 10);
      const dy = sy * (h / 2 - 10);
      g.poly([dx, dy - 3.4, dx + 2.4, dy, dx, dy + 3.4, dx - 2.4, dy]).fill({ color: goldBright, alpha: 0.62 });
    }
    g.circle(0, 0, 32).fill(makeRadialFill([
      [0, gold, 0.3],
      [0.6, gold, 0.1],
      [1, gold, 0],
    ], 0.5, 32));
    g.circle(0, 0, 28).stroke({ width: 1.2, color: gold, alpha: 0.55 });
    g.poly(flatten(starPoints(0, 0, 26, 10, 4))).fill({ color: gold, alpha: 0.92 });
    g.poly(flatten(starPoints(0, 0, 26, 10, 4))).stroke({ width: 0.8, color: goldBright, alpha: 0.7, join: 'round' });
    g.poly(flatten(starPoints(0, 0, 13, 5, 4, Math.PI / 4))).fill({ color: goldBright, alpha: 0.65 });
    g.circle(0, 0, 6).fill({ color: COLORS.crimson, alpha: 0.92 });
    g.circle(-1.6, -1.8, 1.8).fill({ color: 0xffffff, alpha: 0.55 });
    card.addChild(g);
    return card;
  }
  const red = suit === '♥' || suit === '♦';
  const suitColor = red ? mixColor(COLORS.crimson, COLORS.ember, 0.25) : mixColor(COLORS.void, COLORS.violetDeep, 0.4);
  // 正面：羊皮纸渐变卡面、双层描边、四角刻饰与中心花色柔光
  g.roundRect(-w / 2, -h / 2, w, h, 7).fill(makeVerticalFill([
    [0, mixColor(bone, 0xffffff, 0.35), 1],
    [0.5, bone, 1],
    [1, mixColor(bone, gold, 0.16), 1],
  ], 32));
  g.roundRect(-w / 2, -h / 2, w, h, 7).stroke({ width: 2.2, color: gold, alpha: 0.92 });
  g.roundRect(-w / 2 + 1.1, -h / 2 + 1.1, w - 2.2, h - 2.2, 6).stroke({ width: 0.8, color: goldBright, alpha: 0.55 });
  g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 4).stroke({ width: 1, color: goldDim, alpha: 0.6 });
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Pt[]) {
    const dx = sx * (w / 2 - 8.5);
    const dy = sy * (h / 2 - 8.5);
    g.poly([dx, dy - 3, dx + 2, dy, dx, dy + 3, dx - 2, dy]).fill({ color: gold, alpha: 0.55 });
  }
  g.circle(0, 4, 36).fill(makeRadialFill([
    [0, suitColor, 0.2],
    [0.6, suitColor, 0.07],
    [1, suitColor, 0],
  ], 0.5, 32));
  card.addChild(g);
  card.addChild(sceneText(rank, -w / 2 + 15, -h / 2 + 17, 18, suitColor, { font: 'num', weight: 'bold' }));
  const cornerSuit = sceneText(suit, w / 2 - 15, h / 2 - 18, 15, suitColor, { font: 'serif', weight: 'bold', alpha: 0.85 });
  cornerSuit.rotation = Math.PI;
  card.addChild(cornerSuit);
  card.addChild(sceneText(suit, 0, 4, 44, suitColor, { font: 'serif', weight: 'bold' }));
  return card;
}

// ---------------------------------------------------------------------------
// 17 套模板的排版表：left（左文右图）、center（居中）、right（右文左图）。
// ---------------------------------------------------------------------------

const TITLE_LAYOUTS: Record<string, TitleLayout> = {
  standard: {
    align: 'left',
    overline: { x: 202, y: 127, anchor: 0 }, accentLine: { x: 112, y: 136 },
    modePill: { x: 486, y: 119 }, dailyRow: { x: 708, y: 135 }, dailyText: { x: 708, y: 164 },
    title: { x: 106, y: 156, anchor: 0, sizeMul: 1 }, subtitle: { x: 112, y: 314, anchor: 0, wrap: 548 },
    divider: { x: 112, y: 360, width: 506 },
    features: { x: 112, y: 392, cols: 2, rowHeight: 54, colGap: 44, itemWidth: 218 },
    startButton: { x: 112, y: 552 }, startHint: { x: 112, y: 622 }, hints: { x: 112, y: 648, maxWidth: 540 },
    record: { x: 112, y: 768, width: 588 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  endless: {
    align: 'left',
    overline: { x: 202, y: 127, anchor: 0 }, accentLine: { x: 112, y: 136 },
    modePill: { x: 486, y: 119 }, dailyRow: { x: 708, y: 135 }, dailyText: { x: 708, y: 164 },
    title: { x: 106, y: 150, anchor: 0, sizeMul: 0.96 }, subtitle: { x: 112, y: 306, anchor: 0, wrap: 548 },
    divider: { x: 112, y: 352, width: 506 },
    features: { x: 112, y: 384, cols: 2, rowHeight: 54, colGap: 44, itemWidth: 218 },
    startButton: { x: 112, y: 544 }, startHint: { x: 112, y: 614 }, hints: { x: 112, y: 640, maxWidth: 540 },
    record: { x: 112, y: 764, width: 588 }, footer: { x: 1314, y: 760, anchor: 1 },
  },
  horde: {
    align: 'left',
    overline: { x: 186, y: 127, anchor: 0 }, accentLine: { x: 96, y: 136 },
    modePill: { x: 470, y: 119 }, dailyRow: { x: 690, y: 135 }, dailyText: { x: 690, y: 164 },
    title: { x: 90, y: 156, anchor: 0, sizeMul: 1.05 }, subtitle: { x: 96, y: 322, anchor: 0, wrap: 560 },
    divider: { x: 96, y: 366, width: 540 },
    features: { x: 96, y: 398, cols: 2, rowHeight: 54, colGap: 36, itemWidth: 238 },
    startButton: { x: 96, y: 558 }, startHint: { x: 96, y: 628 }, hints: { x: 96, y: 654, maxWidth: 564 },
    record: { x: 96, y: 768, width: 604 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  bossrush: {
    align: 'left',
    overline: { x: 210, y: 127, anchor: 0 }, accentLine: { x: 120, y: 136 },
    modePill: { x: 494, y: 119 }, dailyRow: { x: 716, y: 135 }, dailyText: { x: 716, y: 164 },
    title: { x: 114, y: 160, anchor: 0, sizeMul: 1.06 }, subtitle: { x: 120, y: 328, anchor: 0, wrap: 540 },
    divider: { x: 120, y: 368, width: 530 },
    features: { x: 120, y: 400, cols: 2, rowHeight: 54, colGap: 40, itemWidth: 214 },
    startButton: { x: 120, y: 558 }, startHint: { x: 120, y: 628 }, hints: { x: 120, y: 654, maxWidth: 528 },
    record: { x: 120, y: 770, width: 570 }, footer: { x: 1314, y: 766, anchor: 1 },
  },
  defense: {
    align: 'left',
    overline: { x: 202, y: 127, anchor: 0 }, accentLine: { x: 112, y: 136 },
    modePill: { x: 486, y: 119 }, dailyRow: { x: 708, y: 135 }, dailyText: { x: 708, y: 164 },
    title: { x: 106, y: 158, anchor: 0, sizeMul: 0.95 }, subtitle: { x: 112, y: 312, anchor: 0, wrap: 540 },
    divider: { x: 112, y: 356, width: 506 },
    features: { x: 112, y: 388, cols: 2, rowHeight: 54, colGap: 40, itemWidth: 224 },
    startButton: { x: 112, y: 548 }, startHint: { x: 112, y: 618 }, hints: { x: 112, y: 644, maxWidth: 548 },
    record: { x: 112, y: 768, width: 588 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  siege: {
    align: 'left',
    overline: { x: 198, y: 127, anchor: 0 }, accentLine: { x: 104, y: 136 },
    modePill: { x: 478, y: 119 }, dailyRow: { x: 700, y: 135 }, dailyText: { x: 700, y: 164 },
    title: { x: 98, y: 158, anchor: 0, sizeMul: 1.08 }, subtitle: { x: 104, y: 328, anchor: 0, wrap: 556 },
    divider: { x: 104, y: 372, width: 540 },
    features: { x: 104, y: 404, cols: 2, rowHeight: 54, colGap: 46, itemWidth: 214 },
    startButton: { x: 104, y: 560 }, startHint: { x: 104, y: 630 }, hints: { x: 104, y: 656, maxWidth: 540 },
    record: { x: 104, y: 770, width: 584 }, footer: { x: 1314, y: 766, anchor: 1 },
  },
  survival: {
    align: 'left',
    overline: { x: 198, y: 127, anchor: 0 }, accentLine: { x: 108, y: 136 },
    modePill: { x: 484, y: 119 }, dailyRow: { x: 704, y: 135 }, dailyText: { x: 704, y: 164 },
    title: { x: 102, y: 156, anchor: 0, sizeMul: 1.02 }, subtitle: { x: 108, y: 318, anchor: 0, wrap: 536 },
    divider: { x: 108, y: 362, width: 514 },
    features: { x: 108, y: 394, cols: 2, rowHeight: 54, colGap: 42, itemWidth: 222 },
    startButton: { x: 108, y: 554 }, startHint: { x: 108, y: 624 }, hints: { x: 108, y: 650, maxWidth: 548 },
    record: { x: 108, y: 768, width: 592 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  escort: {
    align: 'left',
    overline: { x: 202, y: 127, anchor: 0 }, accentLine: { x: 112, y: 136 },
    modePill: { x: 486, y: 119 }, dailyRow: { x: 708, y: 135 }, dailyText: { x: 708, y: 164 },
    title: { x: 104, y: 152, anchor: 0, sizeMul: 0.97 }, subtitle: { x: 112, y: 308, anchor: 0, wrap: 548 },
    divider: { x: 112, y: 354, width: 506 },
    features: { x: 112, y: 386, cols: 2, rowHeight: 54, colGap: 44, itemWidth: 218 },
    startButton: { x: 112, y: 546 }, startHint: { x: 112, y: 616 }, hints: { x: 112, y: 642, maxWidth: 540 },
    record: { x: 112, y: 766, width: 588 }, footer: { x: 1314, y: 762, anchor: 1 },
  },
  capture: {
    align: 'left',
    overline: { x: 190, y: 127, anchor: 0 }, accentLine: { x: 100, y: 136 },
    modePill: { x: 474, y: 119 }, dailyRow: { x: 694, y: 135 }, dailyText: { x: 694, y: 164 },
    title: { x: 94, y: 158, anchor: 0, sizeMul: 1.03 }, subtitle: { x: 100, y: 322, anchor: 0, wrap: 544 },
    divider: { x: 100, y: 362, width: 522 },
    features: { x: 100, y: 394, cols: 2, rowHeight: 54, colGap: 42, itemWidth: 228 },
    startButton: { x: 100, y: 556 }, startHint: { x: 100, y: 626 }, hints: { x: 100, y: 652, maxWidth: 550 },
    record: { x: 100, y: 768, width: 596 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  gate: {
    align: 'left',
    overline: { x: 202, y: 127, anchor: 0 }, accentLine: { x: 112, y: 136 },
    modePill: { x: 486, y: 119 }, dailyRow: { x: 708, y: 135 }, dailyText: { x: 708, y: 164 },
    title: { x: 106, y: 160, anchor: 0, sizeMul: 1 }, subtitle: { x: 112, y: 320, anchor: 0, wrap: 520 },
    divider: { x: 112, y: 360, width: 490 },
    features: { x: 112, y: 392, cols: 2, rowHeight: 54, colGap: 46, itemWidth: 222 },
    startButton: { x: 112, y: 552 }, startHint: { x: 112, y: 622 }, hints: { x: 112, y: 648, maxWidth: 544 },
    record: { x: 112, y: 768, width: 588 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  bounty: {
    align: 'center',
    overline: { x: 686, y: 116, anchor: 0 }, accentLine: { x: 608, y: 125 },
    modePill: { x: 483, y: 44 }, dailyRow: { x: 711, y: 60 }, dailyText: { x: 711, y: 80 },
    title: { x: 720, y: 150, anchor: 0.5, sizeMul: 1.04 }, subtitle: { x: 720, y: 316, anchor: 0.5, wrap: 560 },
    divider: { x: 424, y: 370, width: 592 },
    features: { x: 420, y: 402, cols: 2, rowHeight: 54, colGap: 36, itemWidth: 282 },
    startButton: { x: 582, y: 548 }, startHint: { x: 420, y: 618 }, hints: { x: 424, y: 644, maxWidth: 592 },
    record: { x: 490, y: 768, width: 460 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  challenge: {
    align: 'center',
    overline: { x: 686, y: 116, anchor: 0 }, accentLine: { x: 608, y: 125 },
    modePill: { x: 483, y: 44 }, dailyRow: { x: 711, y: 60 }, dailyText: { x: 711, y: 80 },
    title: { x: 720, y: 148, anchor: 0.5, sizeMul: 1.02 }, subtitle: { x: 720, y: 312, anchor: 0.5, wrap: 540 },
    divider: { x: 428, y: 368, width: 584 },
    features: { x: 428, y: 400, cols: 2, rowHeight: 54, colGap: 40, itemWidth: 272 },
    startButton: { x: 582, y: 548 }, startHint: { x: 428, y: 618 }, hints: { x: 428, y: 644, maxWidth: 584 },
    record: { x: 500, y: 768, width: 440 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  twinboss: {
    align: 'center',
    overline: { x: 686, y: 120, anchor: 0 }, accentLine: { x: 608, y: 129 },
    modePill: { x: 148, y: 34 }, dailyRow: { x: 1046, y: 50 }, dailyText: { x: 1046, y: 72 },
    title: { x: 720, y: 152, anchor: 0.5, sizeMul: 1.04 }, subtitle: { x: 720, y: 318, anchor: 0.5, wrap: 560 },
    divider: { x: 424, y: 372, width: 592 },
    features: { x: 420, y: 404, cols: 2, rowHeight: 54, colGap: 36, itemWidth: 282 },
    startButton: { x: 582, y: 550 }, startHint: { x: 420, y: 620 }, hints: { x: 424, y: 646, maxWidth: 592 },
    record: { x: 490, y: 768, width: 460 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  gamble: {
    align: 'center',
    overline: { x: 686, y: 120, anchor: 0 }, accentLine: { x: 608, y: 129 },
    modePill: { x: 300, y: 42 }, dailyRow: { x: 1050, y: 58 }, dailyText: { x: 1050, y: 78 },
    title: { x: 720, y: 152, anchor: 0.5, sizeMul: 1.04 }, subtitle: { x: 720, y: 318, anchor: 0.5, wrap: 560 },
    divider: { x: 424, y: 374, width: 592 },
    features: { x: 420, y: 406, cols: 2, rowHeight: 54, colGap: 36, itemWidth: 282 },
    startButton: { x: 582, y: 552 }, startHint: { x: 420, y: 622 }, hints: { x: 424, y: 648, maxWidth: 592 },
    record: { x: 490, y: 768, width: 460 }, footer: { x: 1314, y: 764, anchor: 1 },
  },
  elitecarnival: {
    align: 'right',
    overline: { x: 1240, y: 118, anchor: 1 }, accentLine: { x: 1254, y: 127 },
    modePill: { x: 862, y: 36 }, dailyRow: { x: 1096, y: 52 }, dailyText: { x: 1096, y: 72 },
    title: { x: 1330, y: 150, anchor: 1, sizeMul: 1 }, subtitle: { x: 1330, y: 310, anchor: 1, wrap: 540 },
    divider: { x: 770, y: 378, width: 560 },
    features: { x: 770, y: 410, cols: 2, rowHeight: 54, colGap: 34, itemWidth: 245 },
    startButton: { x: 770, y: 542 }, startHint: { x: 770, y: 612 }, hints: { x: 770, y: 638, maxWidth: 560 },
    record: { x: 770, y: 768, width: 560 }, footer: { x: 112, y: 764, anchor: 0 },
  },
  cursetrial: {
    align: 'right',
    overline: { x: 1236, y: 118, anchor: 1 }, accentLine: { x: 1250, y: 127 },
    modePill: { x: 858, y: 36 }, dailyRow: { x: 1092, y: 52 }, dailyText: { x: 1092, y: 72 },
    title: { x: 1332, y: 152, anchor: 1, sizeMul: 1.03 }, subtitle: { x: 1332, y: 316, anchor: 1, wrap: 536 },
    divider: { x: 766, y: 384, width: 566 },
    features: { x: 766, y: 416, cols: 2, rowHeight: 54, colGap: 32, itemWidth: 249 },
    startButton: { x: 766, y: 546 }, startHint: { x: 766, y: 616 }, hints: { x: 766, y: 642, maxWidth: 566 },
    record: { x: 766, y: 768, width: 566 }, footer: { x: 88, y: 764, anchor: 0 },
  },
  deck: {
    align: 'right',
    overline: { x: 1242, y: 118, anchor: 1 }, accentLine: { x: 1256, y: 127 },
    modePill: { x: 866, y: 36 }, dailyRow: { x: 1100, y: 52 }, dailyText: { x: 1100, y: 72 },
    title: { x: 1332, y: 150, anchor: 1, sizeMul: 1.02 }, subtitle: { x: 1332, y: 314, anchor: 1, wrap: 536 },
    divider: { x: 766, y: 380, width: 566 },
    features: { x: 766, y: 412, cols: 2, rowHeight: 54, colGap: 32, itemWidth: 249 },
    startButton: { x: 766, y: 544 }, startHint: { x: 766, y: 614 }, hints: { x: 766, y: 640, maxWidth: 566 },
    record: { x: 766, y: 768, width: 566 }, footer: { x: 104, y: 764, anchor: 0 },
  },
};

// 居中排版时按按钮数量计算主按钮左边缘，使整行按钮在 720 处居中。
function centerStartX(buttons: number): number {
  const count = Math.max(1, Math.min(3, Math.round(buttons)));
  const total = count === 1 ? 276 : count === 2 ? 420 : 564;
  return 720 - total / 2;
}

// 取出模板排版；center 布局按实际按钮数量回填 startButton.x。
function titleLayoutFor(templateId: string, buttons: number): TitleLayout {
  const base = TITLE_LAYOUTS[templateId] ?? TITLE_LAYOUTS.standard;
  if (base.align !== 'center') return base;
  return { ...base, startButton: { ...base.startButton, x: centerStartX(buttons) } };
}

/** 解析作品对应的标题场景编号：复用音频模板推断，空串或未知模板回退 standard。 */
export function resolveTitleTemplateId(config: GameConfig): string {
  const resolved = resolveAudioTemplateId(config);
  return resolved && TITLE_LAYOUTS[resolved] ? resolved : 'standard';
}

// ---------------------------------------------------------------------------
// 场景构建器（每个模板一份独立背景、徽记与动画）。
// ---------------------------------------------------------------------------

// 1. standard 余烬裂隙：旋转法阵环、裂隙与悬浮长剑，余烬火星上升。
function buildStandardScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const cx = 1060;
  const cy = 408;
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const teal = COLORS.teal;
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const emberHot = COLORS.emberHot;
  const violet = COLORS.violet;
  const steel = mixColor(COLORS.bone, COLORS.ice, 0.38);
  const steelDark = mixColor(COLORS.ice, COLORS.violetDeep, 0.48);

  // 背景：熔岩荒原、余烬尘与放射光束
  backdrop.addChild(createBackdropBase(ember, 0.12));
  const dust = new Graphics();
  addStarDust(dust, 68, emberHot, 0.11, 13, 720, 120, 1420, 750, 1.9);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(320, 280, ember, 0.32, 5);
  bgGlow.position.set(cx, cy);
  backdrop.addChild(bgGlow);
  const shafts = new Graphics();
  shafts.poly(flatten([[cx, cy], [1440, 90], [1440, 230]])).fill({ color: ember, alpha: 0.05 });
  shafts.poly(flatten([[cx, cy], [1440, 520], [1440, 700]])).fill({ color: gold, alpha: 0.04 });
  shafts.poly(flatten([[cx, cy], [1250, 0], [1370, 0]])).fill({ color: emberBright, alpha: 0.035 });
  backdrop.addChild(shafts);
  const land = new Graphics();
  land.poly(flatten([[770, 745], [850, 664], [930, 700], [1025, 622], [1105, 674], [1210, 598], [1320, 658], [1425, 606], [1440, 606], [1440, 810], [770, 810]])).fill({ color: mixColor(COLORS.void, ember, 0.17), alpha: 0.9 });
  land.poly(flatten([[820, 735], [892, 684], [944, 706], [906, 738]])).fill({ color: mixColor(COLORS.void, ember, 0.3), alpha: 0.55 });
  land.moveTo(905, 700).lineTo(958, 722).lineTo(1002, 706).lineTo(1054, 734).stroke({ width: 2, color: emberBright, alpha: 0.45, join: 'round' });
  land.moveTo(1140, 672).lineTo(1182, 700).lineTo(1232, 688).stroke({ width: 1.6, color: ember, alpha: 0.4, join: 'round' });
  backdrop.addChild(land);

  // 徽记：外圈法阵、内圈法阵、裂隙与长剑
  const glow = makeGlow(270, 270, ember, 0.62, 6);
  glow.position.set(cx, cy);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.05, 1.25));

  const outer = new Container();
  outer.position.set(cx, cy);
  const og = new Graphics();
  og.circle(0, 0, 232).stroke({ width: 2.4, color: gold, alpha: 0.44 });
  og.circle(0, 0, 216).stroke({ width: 1, color: gold, alpha: 0.25 });
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * TAU;
    const rr = i % 2 === 0 ? 242 : 238;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i % 2 === 0) {
      og.poly([px, py - 6, px + 4.6, py, px, py + 6, px - 4.6, py]).fill({ color: gold, alpha: 0.55 });
    } else {
      og.moveTo(Math.cos(a) * 234, Math.sin(a) * 234).lineTo(Math.cos(a) * 248, Math.sin(a) * 248).stroke({ width: 2, color: teal, alpha: 0.42 });
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    og.moveTo(Math.cos(a) * 206, Math.sin(a) * 206).arc(0, 0, 206, a, a + 0.42).stroke({ width: 3, color: gold, alpha: 0.32, cap: 'round' });
  }
  outer.addChild(og);
  emblem.addChild(outer);
  animators.push(spinNode(outer, 0.13));

  const inner = new Container();
  inner.position.set(cx, cy);
  const ig = new Graphics();
  ig.circle(0, 0, 160).stroke({ width: 1.8, color: teal, alpha: 0.36 });
  ig.poly([0, -160, 160, 0, 0, 160, -160, 0]).stroke({ width: 1.2, color: gold, alpha: 0.32 });
  ig.poly([0, -160, 0, 160]).stroke({ width: 1, color: gold, alpha: 0.14 });
  ig.poly([-160, 0, 160, 0]).stroke({ width: 1, color: gold, alpha: 0.14 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * TAU + Math.PI / 6;
    ig.moveTo(Math.cos(a) * 130, Math.sin(a) * 130).arc(0, 0, 130, a, a + 0.62).stroke({ width: 2.4, color: gold, alpha: 0.36, cap: 'round' });
  }
  inner.addChild(ig);
  emblem.addChild(inner);
  animators.push(spinNode(inner, -0.21));

  const rift = new Container();
  rift.position.set(cx, cy);
  const rg = new Graphics();
  rg.circle(0, 0, 146).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.96 });
  rg.circle(0, 0, 128).fill({ color: mixColor(COLORS.ink, COLORS.violetDeep, 0.32), alpha: 0.97 });
  rg.circle(0, 0, 106).fill({ color: mixColor(COLORS.panel, ember, 0.12), alpha: 0.92 });
  // 裂隙核心的余烬渐光：中心偏亮、向裂缝边缘衰减，让裂口像有岩浆在发光
  rg.circle(0, 0, 106).fill(makeRadialFill([
    [0, emberHot, 0.32],
    [0.45, ember, 0.15],
    [1, ember, 0],
  ], 0.5, 64));
  rg.circle(0, 0, 146).stroke({ width: 2, color: gold, alpha: 0.46 });
  rg.circle(0, 0, 140).stroke({ width: 1, color: emberHot, alpha: 0.28 });
  rg.circle(0, 0, 120).stroke({ width: 1.2, color: teal, alpha: 0.26 });
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * TAU + 0.3;
    let px = Math.cos(a) * 22;
    let py = Math.sin(a) * 22;
    rg.moveTo(px, py);
    for (let s = 1; s <= 4; s += 1) {
      const r = 22 + s * 24;
      const wob = Math.sin(i * 2.3 + s * 2.7) * 0.13;
      px = Math.cos(a + wob) * r;
      py = Math.sin(a + wob) * r;
      rg.lineTo(px, py);
    }
    rg.stroke({ width: 1.7, color: i % 2 === 0 ? ember : violet, alpha: 0.5, cap: 'round', join: 'round' });
  }
  rg.circle(0, 0, 40).fill({ color: mixColor(COLORS.void, 0x000000, 0.3), alpha: 0.86 });
  rg.circle(0, 0, 40).fill(makeRadialFill([
    [0, emberHot, 0.42],
    [0.55, ember, 0.18],
    [1, ember, 0],
  ], 0.5, 48));
  rg.circle(0, 0, 26).stroke({ width: 1.4, color: emberHot, alpha: 0.55 });
  rg.circle(0, 0, 26).stroke({ width: 0.8, color: 0xffffff, alpha: 0.24 });
  rift.addChild(rg);
  emblem.addChild(rift);

  const sword = new Container();
  const sg = new Graphics();
  // 剑刃（剑尖朝下），带冷钢双面与余烬刻痕
  sg.poly([-14, -94, 14, -94, 11, 62, 0, 118, -11, 62]).fill(steel);
  sg.poly([0, -94, 14, -94, 11, 62, 0, 118]).fill({ color: 0xffffff, alpha: 0.55 });
  sg.poly([-14, -94, 0, -94, 0, 118, -11, 62]).fill({ color: steelDark, alpha: 0.58 });
  sg.moveTo(0, -90).lineTo(0, 108).stroke({ width: 2, color: steelDark, alpha: 0.75 });
  sg.moveTo(-9, -84).lineTo(-8, 58).stroke({ width: 2.2, color: emberHot, alpha: 0.95 });
  sg.moveTo(9, -84).lineTo(8, 58).stroke({ width: 1.2, color: 0xffffff, alpha: 0.55 });
  sg.poly([-14, -94, 14, -94, 11, 62, 0, 118, -11, 62]).stroke({ width: 1.8, color: 0xffffff, alpha: 0.72, join: 'round' });
  for (const y of [-38, -8, 22]) sg.poly([0, y - 9, 6, y, 0, y + 9, -6, y]).fill({ color: ember, alpha: 0.88 });
  // 护手、剑柄与配重球
  sg.roundRect(-62, -112, 124, 16, 6).fill(gold);
  sg.roundRect(-62, -112, 124, 16, 6).stroke({ width: 2, color: goldBright, alpha: 0.85 });
  sg.roundRect(-69, -117, 17, 26, 5).fill(gold);
  sg.roundRect(52, -117, 17, 26, 5).fill(gold);
  sg.poly([0, -116, 11, -104, 0, -92, -11, -104]).fill(ember);
  sg.circle(0, -104, 3.6).fill(goldBright);
  sg.roundRect(-7, -170, 14, 58, 4).fill(mixColor(COLORS.crimsonDark, COLORS.void, 0.25));
  for (let i = 0; i < 4; i += 1) {
    sg.moveTo(-7, -160 + i * 12).lineTo(7, -166 + i * 12).stroke({ width: 2, color: gold, alpha: 0.72 });
  }
  sg.poly([0, -194, 16, -178, 0, -163, -16, -178]).fill(gold);
  sg.poly([0, -194, 16, -178, 0, -163]).fill({ color: goldBright, alpha: 0.75 });
  sg.circle(0, -178, 4.2).fill(ember);
  sword.addChild(sg);
  emblem.addChild(sword);
  const swordX = cx + 6;
  const swordY = cy + 10;
  animators.push((time) => {
    sword.position.set(swordX + Math.sin(time * 0.62) * 3, swordY + Math.sin(time * 0.9) * 8);
    sword.rotation = -0.17 + Math.sin(time * 0.7) * 0.025;
  });

  // 上升余烬火星
  const motes: DriftSpec[] = [];
  const rnd = seeded(71);
  for (let i = 0; i < 12; i += 1) {
    const diamond = i % 4 === 0;
    const node = makeMote(diamond ? goldBright : i % 3 === 0 ? emberBright : emberHot, 2.1 + rnd() * 2.1, 0.9, diamond);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 830 + rnd() * 460,
      y0: 560 + rnd() * 90,
      dx: (rnd() - 0.5) * 80,
      dy: -(240 + rnd() * 170),
      life: 4 + rnd() * 2.8,
      phase: spreadPhase(i, 12),
      alpha: 0.85,
      spin: 0.8,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 2. endless 无尽回廊：层层内收的拱门回廊、透视楼梯与漂浮的无穷光环。
function buildEndlessScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const cx = 1060;
  const centerY = 462;
  const cyan = mixColor(COLORS.teal, COLORS.ice, 0.45);
  const cyanBright = mixColor(cyan, 0xffffff, 0.5);
  const violet = COLORS.violet;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.35);
  const baseTint = mixColor(COLORS.violetDeep, COLORS.teal, 0.45);

  // 背景：冷青紫雾气、透视地面线与八重内收拱门
  backdrop.addChild(createBackdropBase(baseTint, 0.26));
  const dust = new Graphics();
  addStarDust(dust, 74, COLORS.ice, 0.11, 23, 0, 80, W, H - 80, 1.7);
  backdrop.addChild(dust);
  const grid = new Graphics();
  for (let i = -3; i <= 3; i += 1) {
    grid.moveTo(cx + i * 112, 810).lineTo(cx + i * 21, 520).stroke({ width: 1, color: cyan, alpha: 0.06 });
  }
  for (let i = 0; i < 4; i += 1) {
    const y = 590 + i * 48;
    grid.moveTo(770, y).lineTo(1420, y).stroke({ width: 1, color: violet, alpha: 0.05 });
  }
  backdrop.addChild(grid);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(320, 300, cyan, 0.24, 5);
  bgGlow.position.set(cx, 430);
  backdrop.addChild(bgGlow);

  const arches = new Graphics();
  for (let i = 0; i < 8; i += 1) {
    const ratio = 0.82 ** i;
    const hw = 270 * ratio;
    const height = 524 * ratio;
    const top = centerY - height / 2;
    const baseY = centerY + height / 2;
    const spring = top + hw;
    const color = i % 2 === 0 ? cyan : violet;
    arches.moveTo(cx - hw, baseY).lineTo(cx - hw, spring).arc(cx, spring, hw, Math.PI, Math.PI * 2).lineTo(cx + hw, baseY)
      .stroke({ width: Math.max(5, 12 * ratio), color: i % 2 === 0 ? violet : cyan, alpha: 0.13 });
    arches.moveTo(cx - hw, baseY).lineTo(cx - hw, spring).arc(cx, spring, hw, Math.PI, Math.PI * 2).lineTo(cx + hw, baseY)
      .stroke({ width: Math.max(1.6, 3.4 * ratio), color, alpha: 0.56 - i * 0.035 });
  }
  backdrop.addChild(arches);

  const haze = new Graphics();
  haze.ellipse(cx, 700, 330, 62).fill({ color: mixColor(COLORS.void, cyan, 0.3), alpha: 0.28 });
  haze.ellipse(cx, 700, 210, 38).fill({ color: mixColor(COLORS.void, violet, 0.4), alpha: 0.35 });
  haze.ellipse(cx, 430, 150, 160).fill({ color: mixColor(COLORS.void, cyan, 0.3), alpha: 0.2 });
  backdrop.addChild(haze);

  // 徽记：∞ 光环、中央光柱与透视旋转楼梯入口
  const glow = makeGlow(250, 260, cyan, 0.55, 6);
  glow.position.set(cx, 420);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.055, 1.1));

  const column = new Graphics();
  column.poly([cx, 170, cx + 34, 265, cx + 26, 700, cx - 26, 700, cx - 34, 265]).fill({ color: cyan, alpha: 0.045 });
  column.poly([cx, 190, cx + 12, 265, cx + 9, 690, cx - 9, 690, cx - 12, 265]).fill({ color: cyanBright, alpha: 0.07 });
  column.circle(cx, 342, 96).stroke({ width: 1.2, color: violetBright, alpha: 0.2 });
  column.circle(cx, 342, 128).stroke({ width: 1, color: cyan, alpha: 0.14 });
  emblem.addChild(column);

  // ∞ 光环外环：椭圆刻度环、菱形标点与分段弧光，给无穷徽记加一层星盘式装饰
  const infHalo = new Container();
  infHalo.position.set(cx, 342);
  const ihg = new Graphics();
  ihg.ellipse(0, 0, 248, 158).stroke({ width: 1.2, color: violetBright, alpha: 0.22 });
  ihg.ellipse(0, 0, 236, 148).stroke({ width: 3.4, color: cyan, alpha: 0.08 });
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * TAU;
    const px = Math.cos(a) * 248;
    const py = Math.sin(a) * 158;
    if (i % 4 === 0) {
      ihg.poly([px, py - 7, px + 5, py, px, py + 7, px - 5, py]).fill({ color: i % 8 === 0 ? COLORS.goldBright : cyanBright, alpha: 0.72 });
      ihg.circle(px, py, 10).fill({ color: cyanBright, alpha: 0.14 });
    } else {
      ihg.circle(px, py, 2.2).fill({ color: i % 2 === 0 ? cyan : violet, alpha: 0.55 });
    }
  }
  for (let i = 0; i < 6; i += 1) {
    const a0 = (i / 6) * TAU + 0.25;
    const seg: Pt[] = [];
    for (let k = 0; k <= 8; k += 1) {
      const a = a0 + (0.42 * k) / 8;
      seg.push([Math.cos(a) * 230, Math.sin(a) * 145]);
    }
    tracePolyline(ihg, seg);
    ihg.stroke({ width: 2.2, color: i % 2 === 0 ? cyanBright : violetBright, alpha: 0.4, cap: 'round', join: 'round' });
  }
  infHalo.addChild(ihg);
  emblem.addChild(infHalo);
  animators.push(spinNode(infHalo, -0.1));

  const infinity = new Container();
  infinity.position.set(cx, 342);
  const infG = new Graphics();
  const loop: number[] = [];
  for (let i = 0; i <= 96; i += 1) {
    const t = (i / 96) * TAU;
    const denom = 1 + Math.sin(t) * Math.sin(t);
    loop.push((Math.cos(t) / denom) * 208, (Math.sin(t) * Math.cos(t) / denom) * 236);
  }
  // 外圈残影环与中心亮芯：让粗描边光环出现冷青到白亮的三层质感
  infG.poly(loop.map((value) => value * 1.14)).stroke({ width: 1.4, color: violetBright, alpha: 0.16, join: 'round' });
  infG.poly(loop).stroke({ width: 26, color: cyan, alpha: 0.13, join: 'round' });
  infG.poly(loop).stroke({ width: 12, color: cyan, alpha: 0.88, join: 'round' });
  infG.poly(loop).stroke({ width: 4.5, color: cyanBright, alpha: 0.95, join: 'round' });
  infG.poly(loop).stroke({ width: 1.5, color: 0xffffff, alpha: 0.72, join: 'round' });
  infG.circle(0, 0, 22).fill(makeRadialFill([
    [0, cyanBright, 0.5],
    [0.6, cyan, 0.16],
    [1, cyan, 0],
  ], 0.5, 48));
  infG.circle(0, 0, 7).fill({ color: cyanBright, alpha: 0.9 });
  infG.circle(-2, -2, 2.4).fill({ color: 0xffffff, alpha: 0.85 });
  infG.circle(0, 0, 18).stroke({ width: 1.6, color: COLORS.ice, alpha: 0.45 });
  infinity.addChild(infG);
  emblem.addChild(infinity);
  animators.push((time) => {
    infinity.position.set(cx + Math.sin(time * 0.5) * 9, 342 + Math.sin(time * 0.8) * 6);
    infinity.rotation = Math.sin(time * 0.55) * 0.045;
    const s = 1 + 0.025 * Math.sin(time * 1.4);
    infinity.scale.set(s);
  });

  // 沿 ∞ 轨迹巡游的光点：五枚小菱形挂在光环容器内沿双环路径前进并随深度呼吸缩放
  const infinityBeads: Array<{ node: Container; phase: number }> = [];
  for (let i = 0; i < 5; i += 1) {
    const node = makeMote(i % 2 === 0 ? cyanBright : violetBright, 2.6, 0.95, i % 2 === 0);
    infinity.addChild(node);
    infinityBeads.push({ node, phase: i / 5 });
  }
  animators.push((time) => {
    for (const bead of infinityBeads) {
      const t = (time * 0.26 + bead.phase) * TAU;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      bead.node.position.set(
        (Math.cos(t) / denom) * 208,
        (Math.sin(t) * Math.cos(t) / denom) * 236,
      );
      const s = 0.75 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + bead.phase * 5));
      bead.node.scale.set(s);
    }
  });

  // 楼梯底部柔光与投影：托住回廊入口的透视层次
  const stairGlow = makeGlow(224, 68, cyan, 0.24, 4);
  stairGlow.position.set(cx, 570);
  emblem.addChild(stairGlow);
  animators.push(pulseNode(stairGlow, 1, 0.06, 1.3, 0.4));

  const stair = new Container();
  stair.position.set(cx, 568);
  const sg = new Graphics();
  const ringRadii: Array<[number, number, number]> = [[196, 56, 0.34], [162, 46, 0.3], [128, 36, 0.26], [94, 26, 0.24], [62, 17, 0.22]];
  ringRadii.forEach(([rx, ry, alpha], index) => {
    sg.ellipse(0, 0, rx, ry).stroke({ width: index === 0 ? 2.4 : 1.5, color: index % 2 === 0 ? cyan : violet, alpha });
  });
  // 最外圈虚线刻环与金色细环，强化透视台阶的纵深
  sg.ellipse(0, 0, 210, 62).stroke({ width: 1.2, color: cyanBright, alpha: 0.24 });
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * TAU;
    sg.moveTo(Math.cos(a) * 204, Math.sin(a) * 60).lineTo(Math.cos(a) * 214, Math.sin(a) * 63).stroke({ width: 1.6, color: i % 5 === 0 ? COLORS.goldBright : cyan, alpha: i % 5 === 0 ? 0.5 : 0.26, cap: 'round' });
  }
  for (let i = 0; i < 14; i += 1) {
    const a0 = (i / 14) * TAU;
    const a1 = a0 + (TAU / 14) * 0.62;
    const r0 = 74 + (i % 4) * 27;
    const r1 = r0 + 25;
    const pts: number[] = [];
    for (let s = 0; s <= 4; s += 1) {
      const a = a0 + ((a1 - a0) * s) / 4;
      pts.push(Math.cos(a) * r1, Math.sin(a) * r1 * 0.29);
    }
    for (let s = 4; s >= 0; s -= 1) {
      const a = a0 + ((a1 - a0) * s) / 4;
      pts.push(Math.cos(a) * r0, Math.sin(a) * r0 * 0.29);
    }
    sg.poly(pts).fill({ color: i % 2 === 0 ? cyan : violet, alpha: 0.26 });
    sg.poly(pts).stroke({ width: 1, color: i % 2 === 0 ? cyanBright : violetBright, alpha: 0.35 });
  }
  // 入口中心：径向亮雾与深色洞口叠加
  sg.ellipse(0, 0, 78, 24).fill(makeRadialFill([
    [0, cyanBright, 0.38],
    [0.55, cyan, 0.14],
    [1, cyan, 0],
  ], 0.5, 48));
  sg.ellipse(0, 0, 44, 13).fill({ color: mixColor(COLORS.void, cyan, 0.35), alpha: 0.75 });
  sg.ellipse(0, 0, 44, 13).stroke({ width: 1.2, color: cyanBright, alpha: 0.5 });
  stair.addChild(sg);
  emblem.addChild(stair);

  const orbiters: Array<{ node: Container; phase: number }> = [];
  for (let i = 0; i < 8; i += 1) {
    const node = makeMote(i % 2 === 0 ? cyanBright : violetBright, i % 3 === 0 ? 3 : 2.2, 0.9, i % 3 === 0);
    emblem.addChild(node);
    orbiters.push({ node, phase: (i / 8) * TAU });
  }
  animators.push((time) => {
    for (const item of orbiters) {
      const a = time * 0.42 + item.phase;
      item.node.position.set(cx + Math.cos(a) * 194, 568 + Math.sin(a) * 54);
      const depth = 0.7 + 0.3 * ((Math.sin(a) + 1) / 2);
      item.node.scale.set(depth);
      item.node.alpha = 0.35 + 0.55 * ((Math.sin(a) + 1) / 2);
    }
  });
  return { backdrop, emblem, animators };
}

// 3. horde 千军割草：巨大弧形刀光、连杀弧线与层叠涌来的小兵剪影。
function buildHordeScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const fx = 1080;
  const fy = 430;
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;

  // 背景：暖红战场、速度线与远处军阵剪影
  backdrop.addChild(createBackdropBase(ember, 0.17));
  const dust = new Graphics();
  addStarDust(dust, 70, emberBright, 0.11, 31, 720, 120, 1420, 740, 1.8);
  backdrop.addChild(dust);
  const rnd = seeded(37);
  const speed = new Graphics();
  for (let i = 0; i < 22; i += 1) {
    const x = 750 + rnd() * 620;
    const y = 130 + rnd() * 600;
    const len = 90 + rnd() * 190;
    speed.moveTo(x, y).lineTo(x + len, y - len * 0.26).stroke({ width: 1 + rnd() * 1.4, color: i % 3 === 0 ? gold : emberBright, alpha: 0.035 + rnd() * 0.055, cap: 'round' });
  }
  backdrop.addChild(speed);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(350, 290, ember, 0.34, 5);
  bgGlow.position.set(fx, 410);
  backdrop.addChild(bgGlow);
  const land = new Graphics();
  land.poly(flatten([[760, 760], [860, 672], [960, 704], [1080, 650], [1200, 692], [1330, 638], [1440, 676], [1440, 810], [760, 810]])).fill({ color: mixColor(COLORS.void, ember, 0.17), alpha: 0.9 });
  const rnd2 = seeded(41);
  for (let i = 0; i < 22; i += 1) {
    const x = 800 + rnd2() * 590;
    const y = 624 + rnd2() * 80;
    const h = 20 + rnd2() * 26;
    land.moveTo(x, y).lineTo(x + 2, y - h).stroke({ width: 2, color: goldDim, alpha: 0.35 });
    land.poly([x + 2, y - h, x + 17, y - h + 8, x + 2, y - h + 13]).fill({ color: i % 3 === 0 ? COLORS.crimson : ember, alpha: 0.35 });
  }
  land.ellipse(1090, 706, 330, 52).fill({ color: ember, alpha: 0.08 });
  backdrop.addChild(land);

  // 徽记：大弧刀光、连杀弧线轨迹与三排小兵
  const glow = makeGlow(260, 240, ember, 0.56, 6);
  glow.position.set(fx, 410);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.055, 1.6));

  const slash = new Container();
  slash.position.set(fx, fy);
  const sg = new Graphics();
  const slashArcs: Array<[number, number, number, number, number, number]> = [
    [296, -2.42, -0.42, 58, 0.13, ember],
    [296, -2.42, -0.42, 27, 0.46, emberBright],
    [292, -2.42, -0.42, 7, 0.95, goldBright],
    [256, -2.16, -0.74, 16, 0.22, emberBright],
    [252, -2.14, -0.76, 3.5, 0.85, goldBright],
    [320, 0.6, 1.16, 16, 0.2, ember],
    [318, 0.62, 1.14, 4, 0.65, emberBright],
  ];
  // 刀光底层：宽幅柔光弧与一圈虚线速度环，让弧刃有体积与旋转势能
  for (const [r, a0, a1, width, alpha, color] of slashArcs.slice(0, 5)) {
    sg.moveTo(Math.cos(a0) * r, Math.sin(a0) * r).arc(0, 0, r, a0, a1).stroke({ width: width * 2.6, color, alpha: alpha * 0.22, cap: 'round' });
  }
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * TAU;
    sg.moveTo(Math.cos(a) * 306, Math.sin(a) * 306).arc(0, 0, 306, a, a + 0.17).stroke({ width: 1.6, color: i % 4 === 0 ? gold : emberBright, alpha: 0.22, cap: 'round' });
  }
  for (const [r, a0, a1, width, alpha, color] of slashArcs) {
    sg.moveTo(Math.cos(a0) * r, Math.sin(a0) * r).arc(0, 0, r, a0, a1).stroke({ width, color, alpha, cap: 'round' });
  }
  // 刃口高光：主弧内侧的细白亮线与弧端星芒
  sg.moveTo(Math.cos(-2.36) * 291, Math.sin(-2.36) * 291).arc(0, 0, 291, -2.36, -0.52).stroke({ width: 1.8, color: 0xffffff, alpha: 0.58, cap: 'round' });
  sg.moveTo(Math.cos(-2.1) * 251, Math.sin(-2.1) * 251).arc(0, 0, 251, -2.1, -0.8).stroke({ width: 1.4, color: 0xffffff, alpha: 0.48, cap: 'round' });
  sg.circle(Math.cos(-2.42) * 296, Math.sin(-2.42) * 296, 5).fill({ color: goldBright, alpha: 0.82 });
  sg.circle(Math.cos(-0.42) * 296, Math.sin(-0.42) * 296, 4).fill({ color: goldBright, alpha: 0.7 });
  slash.addChild(sg);
  emblem.addChild(slash);
  animators.push((time) => {
    slash.rotation = -0.03 + Math.sin(time * 1.35) * 0.035;
    slash.alpha = 0.88 + 0.12 * Math.sin(time * 1.9 + 0.7);
    const s = 1 + 0.012 * Math.sin(time * 1.35);
    slash.scale.set(s);
  });

  // 连杀弧线：沿刀光轨迹排列的五枚菱形刻度，带柔光底与描边高光
  const comboDots: Container[] = [];
  for (let i = 0; i < 5; i += 1) {
    const node = new Container();
    const dg = new Graphics();
    dg.circle(0, 0, 17).fill(makeRadialFill([
      [0, i === 4 ? goldBright : emberBright, 0.4],
      [0.55, ember, 0.14],
      [1, ember, 0],
    ], 0.5, 32));
    dg.poly([0, -10, 5.5, 0, 0, 10, -5.5, 0]).fill(i === 4 ? goldBright : emberBright);
    dg.poly([0, -10, 5.5, 0, 0, 10, -5.5, 0]).stroke({ width: 1.1, color: 0xffffff, alpha: 0.55, join: 'round' });
    dg.poly([0, -5, 2.8, 0, 0, 5, -2.8, 0]).fill({ color: 0xffffff, alpha: 0.7 });
    node.addChild(dg);
    emblem.addChild(node);
    comboDots.push(node);
  }
  animators.push((time) => {
    comboDots.forEach((node, i) => {
      const a = -2.25 + (i / 4) * 1.62;
      const wave = 0.5 + 0.5 * Math.sin(time * 2.2 - i * 0.55);
      node.position.set(fx + Math.cos(a) * 255, fy + Math.sin(a) * 255);
      node.rotation = a + Math.PI / 2;
      node.alpha = 0.35 + wave * 0.65;
      node.scale.set(0.8 + wave * 0.42);
    });
  });

  // 三排小兵剪影：行内绘制到单个 Graphics，整排做轻微起伏
  const buildMarchRow = (rowIndex: number, count: number, hasBanner: boolean): Container => {
    const row = new Container();
    const g = new Graphics();
    const silhouette = mixColor(COLORS.void, ember, 0.15 + rowIndex * 0.045);
    const rim = mixColor(emberBright, gold, 0.22);
    for (let i = 0; i < count; i += 1) {
      const x = (i - (count - 1) / 2) * 52;
      g.poly([x - 12, 0, x - 15, -28, x - 8, -42, x + 8, -42, x + 15, -28, x + 12, 0]).fill(silhouette);
      g.poly([x - 12, 0, x - 15, -28, x - 8, -42, x + 8, -42, x + 15, -28, x + 12, 0]).stroke({ width: 1.3, color: rim, alpha: 0.5, join: 'round' });
      g.circle(x, -49, 9.5).fill(silhouette);
      g.circle(x, -49, 9.5).stroke({ width: 1.3, color: rim, alpha: 0.55 });
      g.poly([x - 7, -54, x - 18, -68, x - 4, -61]).fill(silhouette);
      g.poly([x + 7, -54, x + 18, -68, x + 4, -61]).fill(silhouette);
      g.circle(x - 3.6, -49, 1.5).fill(goldBright);
      g.circle(x + 3.6, -49, 1.5).fill(goldBright);
      g.moveTo(x + 15, 0).lineTo(x + 21, -66).stroke({ width: 2, color: goldDim, alpha: 0.75, cap: 'round' });
      g.poly([x + 21, -72, x + 26, -62, x + 16, -62]).fill({ color: emberBright, alpha: 0.85 });
      if (i % 2 === 0) {
        g.poly([x - 20, 0, x - 20, -30, x - 31, -22, x - 20, -14]).fill({ color: COLORS.crimsonDark, alpha: 0.9 });
      }
    }
    if (hasBanner) {
      const bx = (count - 1) / 2 * 52 + 28;
      g.moveTo(bx, 2).lineTo(bx - 4, -94).stroke({ width: 3, color: gold, alpha: 0.8 });
      g.poly([bx - 4, -94, bx + 38, -84, bx + 20, -72, bx + 42, -60, bx - 4, -64]).fill(COLORS.crimson);
      g.poly([bx - 4, -94, bx + 38, -84, bx + 20, -72, bx + 42, -60, bx - 4, -64]).stroke({ width: 1.4, color: gold, alpha: 0.8, join: 'round' });
      g.poly([bx + 2, -80, bx + 10, -74, bx + 2, -68, bx - 6, -74]).fill({ color: goldBright, alpha: 0.85 });
    }
    row.addChild(g);
    return row;
  };
  const rowSpecs: Array<{ centerX: number; baseY: number; scale: number; count: number; banner: boolean }> = [
    { centerX: 1130, baseY: 604, scale: 0.82, count: 6, banner: false },
    { centerX: 1180, baseY: 662, scale: 0.95, count: 7, banner: true },
    { centerX: 1140, baseY: 716, scale: 1.06, count: 7, banner: true },
  ];
  rowSpecs.forEach((spec, rowIndex) => {
    const row = buildMarchRow(rowIndex, spec.count, spec.banner);
    row.position.set(spec.centerX, spec.baseY);
    row.scale.set(spec.scale);
    emblem.addChild(row);
    animators.push((time) => {
      row.position.set(spec.centerX + Math.sin(time * 0.8 + rowIndex * 1.1) * 6, spec.baseY + Math.sin(time * 2.1 + rowIndex * 1.3) * 3);
    });
  });

  const motes: DriftSpec[] = [];
  const rnd3 = seeded(43);
  for (let i = 0; i < 8; i += 1) {
    const node = makeMote(i % 3 === 0 ? goldBright : emberBright, 2.2 + rnd3() * 2, 0.85, i % 4 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 800 + rnd3() * 560,
      y0: 520 + rnd3() * 120,
      dx: (rnd3() - 0.5) * 70,
      dy: -(120 + rnd3() * 100),
      life: 3.4 + rnd3() * 2.2,
      phase: spreadPhase(i, 8),
      alpha: 0.8,
      spin: 0.6,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 4. bossrush 首领连战：斗兽场王座环、五顶浮动王冠、交叉战旗与锁链。
function buildBossrushScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const fx = 1060;
  const baseTint = mixColor(COLORS.violetDeep, COLORS.crimsonDark, 0.42);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const crimson = COLORS.crimson;
  const crimsonDark = COLORS.crimsonDark;
  const violet = COLORS.violet;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.35);

  // 背景：紫红天幕、竞技场看台与火盆
  backdrop.addChild(createBackdropBase(baseTint, 0.28));
  const dust = new Graphics();
  addStarDust(dust, 64, goldBright, 0.1, 47, 720, 130, 1420, 700, 1.9);
  backdrop.addChild(dust);
  const rays = new Graphics();
  for (let i = 0; i < 6; i += 1) {
    const a = -2.65 + i * 0.27;
    rays.poly(flatten([[fx, 180], [fx + Math.cos(a - 0.085) * 520, 180 + Math.sin(a - 0.085) * 520], [fx + Math.cos(a + 0.085) * 520, 180 + Math.sin(a + 0.085) * 520]])).fill({ color: gold, alpha: 0.035 });
  }
  backdrop.addChild(rays);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(330, 300, crimson, 0.32, 5);
  bgGlow.position.set(fx, 420);
  backdrop.addChild(bgGlow);

  const arena = new Graphics();
  arena.ellipse(fx, 612, 330, 98).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.28), alpha: 0.88 });
  arena.ellipse(fx, 612, 330, 98).stroke({ width: 2.4, color: gold, alpha: 0.35 });
  arena.ellipse(fx, 612, 282, 80).stroke({ width: 1.5, color: violet, alpha: 0.32 });
  arena.ellipse(fx, 612, 228, 61).stroke({ width: 1.2, color: goldDim, alpha: 0.4 });
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * TAU;
    const px = fx + Math.cos(a) * 334;
    const py = 612 + Math.sin(a) * 100;
    arena.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: i % 2 === 0 ? gold : violet, alpha: 0.42 });
  }
  // 两侧火盆立柱
  for (const side of [-1, 1]) {
    const px = fx + side * 242;
    arena.rect(px - 9, 300, 18, 310).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.3), alpha: 0.9 });
    arena.roundRect(px - 15, 292, 30, 14, 4).fill({ color: goldDim, alpha: 0.75 });
    arena.roundRect(px - 14, 602, 28, 12, 3).fill({ color: goldDim, alpha: 0.7 });
    arena.poly([px, 246, px + 14, 278, px + 5, 292, px, 282, px - 6, 292, px - 14, 278]).fill({ color: crimson, alpha: 0.75 });
    arena.poly([px, 260, px + 7, 280, px, 288, px - 7, 280]).fill({ color: goldBright, alpha: 0.8 });
  }
  backdrop.addChild(arena);
  for (const side of [-1, 1]) {
    const torch = makeGlow(70, 70, COLORS.ember, 0.32, 4);
    torch.position.set(fx + side * 242, 272);
    backdrop.addChild(torch);
  }

  // 徽记：交叉王旗、王座守卫、锁链与五顶王冠
  const glow = makeGlow(265, 250, crimson, 0.5, 6);
  glow.position.set(fx, 430);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.05, 1.1));

  const stage = new Graphics();
  stage.ellipse(fx, 620, 208, 44).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.32), alpha: 0.95 });
  stage.ellipse(fx, 620, 208, 44).stroke({ width: 2, color: gold, alpha: 0.42 });
  stage.ellipse(fx, 606, 168, 31).fill({ color: mixColor(COLORS.void, COLORS.crimsonDark, 0.25), alpha: 0.9 });
  stage.ellipse(fx, 606, 168, 31).stroke({ width: 1.4, color: violetBright, alpha: 0.42 });
  emblem.addChild(stage);

  const banners = new Container();
  banners.position.set(fx, 572);
  const bg = new Graphics();
  // 两根交叉旗杆（自王座后方斜向两上角）
  for (const dir of [-1, 1]) {
    bg.moveTo(dir * 182, 0).lineTo(-dir * 178, -362).stroke({ width: 7, color: goldDim, alpha: 0.9, cap: 'round' });
    bg.moveTo(dir * 182, 0).lineTo(-dir * 178, -362).stroke({ width: 2, color: gold, alpha: 0.55, cap: 'round' });
    // 顶端菱形枪头
    const tx = -dir * 178;
    const ty = -362;
    bg.poly([tx, ty - 18, tx + 10, ty, tx, ty + 14, tx - 10, ty]).fill(gold);
    bg.circle(tx, ty, 4).fill(crimson);
    // 三角王旗
    const flagColor = dir < 0 ? violet : crimson;
    const flagAccent = dir < 0 ? violetBright : gold;
    bg.poly([
      tx, ty + 12, tx + dir * 86, ty + 34, tx + dir * 62, ty + 52, tx + dir * 92, ty + 76, tx + dir * 12, ty + 64,
    ]).fill({ color: flagColor, alpha: 0.9 });
    bg.poly([
      tx, ty + 12, tx + dir * 86, ty + 34, tx + dir * 62, ty + 52, tx + dir * 92, ty + 76, tx + dir * 12, ty + 64,
    ]).stroke({ width: 1.8, color: flagAccent, alpha: 0.8, join: 'round' });
    bg.poly(flatten(starPoints(tx + dir * 42, ty + 42, 11, 4, 4))).fill({ color: flagAccent, alpha: 0.85 });
  }
  // 交叉点垂下的两条残破长幡
  bg.poly([-10, -188, 12, -184, 4, -32, -20, -6, -12, -82]).fill({ color: crimsonDark, alpha: 0.82 });
  bg.poly([10, -188, -12, -184, -4, -32, 20, -6, 12, -82]).fill({ color: mixColor(COLORS.violetDeep, COLORS.void, 0.25), alpha: 0.85 });
  bg.circle(0, -188, 15).fill(gold);
  bg.poly(flatten(starPoints(0, -188, 11, 4, 4))).fill(crimson);
  banners.addChild(bg);
  emblem.addChild(banners);
  animators.push((time) => {
    banners.rotation = Math.sin(time * 0.75) * 0.013;
  });

  // 王座与角盔守卫剪影
  const throne = new Container();
  throne.position.set(1060, 502);
  const tg = new Graphics();
  tg.poly([-92, -190, 92, -190, 122, 86, -122, 86]).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.3), alpha: 0.97 });
  tg.poly([-92, -190, 92, -190, 122, 86, -122, 86]).stroke({ width: 2.4, color: gold, alpha: 0.55, join: 'round' });
  tg.poly([-64, -152, 64, -152, 86, 58, -86, 58]).fill({ color: mixColor(COLORS.void, COLORS.crimsonDark, 0.35), alpha: 0.86 });
  tg.poly([-64, -152, 64, -152, 86, 58, -86, 58]).stroke({ width: 1.4, color: goldDim, alpha: 0.65 });
  tg.poly([0, -218, 15, -196, 0, -176, -15, -196]).fill(gold);
  tg.poly([0, -218, 15, -196, 0, -176]).fill({ color: goldBright, alpha: 0.75 });
  tg.circle(0, -196, 4).fill(crimson);
  // 角盔守卫：宽肩、头盔与弯角
  tg.poly([-140, 118, -118, 52, -66, 24, -36, 16, 36, 16, 66, 24, 118, 52, 140, 118]).fill({ color: mixColor(COLORS.void, 0x000000, 0.55), alpha: 0.98 });
  tg.poly([-140, 118, -118, 52, -66, 24, -36, 16, 36, 16, 66, 24, 118, 52, 140, 118]).stroke({ width: 1.8, color: crimson, alpha: 0.5, join: 'round' });
  tg.ellipse(0, -38, 36, 46).fill({ color: mixColor(COLORS.void, 0x000000, 0.5), alpha: 0.98 });
  tg.poly([-26, -62, -64, -92, -88, -138, -75, -150, -46, -108, -18, -82]).fill({ color: mixColor(COLORS.void, 0x000000, 0.45) });
  tg.poly([26, -62, 64, -92, 88, -138, 75, -150, 46, -108, 18, -82]).fill({ color: mixColor(COLORS.void, 0x000000, 0.45) });
  tg.poly([-26, -62, -64, -92, -88, -138, -75, -150, -46, -108, -18, -82]).stroke({ width: 1.6, color: crimson, alpha: 0.6, join: 'round' });
  tg.poly([26, -62, 64, -92, 88, -138, 75, -150, 46, -108, 18, -82]).stroke({ width: 1.6, color: crimson, alpha: 0.6, join: 'round' });
  tg.poly([0, -12, 11, 8, 0, 30, -11, 8]).fill({ color: goldDim, alpha: 0.85 });
  tg.poly([0, 78, 15, 98, 0, 120, -15, 98]).fill({ color: gold, alpha: 0.7 });
  tg.circle(0, 98, 5).fill(crimson);
  throne.addChild(tg);
  emblem.addChild(throne);

  // 锁链横贯王座上方，两端挂环
  const chains = new Graphics();
  const chainPts: Pt[] = [[872, 350], [930, 392], [1060, 418], [1190, 392], [1248, 350]];
  for (let i = 0; i < chainPts.length - 1; i += 1) {
    drawChain(chains, chainPts[i][0], chainPts[i][1], chainPts[i + 1][0], chainPts[i + 1][1], 20, goldDim, 0.62, 2.3);
  }
  for (const [ax, ay] of [chainPts[0], chainPts[chainPts.length - 1]]) {
    chains.circle(ax, ay, 15).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.3), alpha: 0.9 });
    chains.circle(ax, ay, 15).stroke({ width: 2.4, color: gold, alpha: 0.65 });
    chains.circle(ax, ay, 8).stroke({ width: 1.4, color: goldDim, alpha: 0.65 });
  }
  emblem.addChild(chains);

  // 五顶王冠沿斗兽场环上弧浮动
  const crownRing = new Container();
  crownRing.position.set(fx, 440);
  const cg = new Graphics();
  const crownAngles = [-2.5, -2.04, -1.57, -1.1, -0.64];
  crownAngles.forEach((angle, i) => {
    const px = Math.cos(angle) * 240;
    const py = Math.sin(angle) * 240;
    cg.circle(px, py + 8, 34).fill({ color: i % 2 === 0 ? gold : violet, alpha: 0.1 });
    cg.ellipse(px, py + 20, 25, 6).fill({ color: COLORS.crimson, alpha: 0.25 });
    drawCrown(cg, px, py + 17, i === 2 ? 56 : 46, i === 2 ? 42 : 34, i % 2 === 0 ? gold : goldBright, i % 2 === 0 ? crimson : violet);
  });
  crownRing.addChild(cg);
  emblem.addChild(crownRing);
  animators.push((time) => {
    crownRing.rotation = Math.sin(time * 0.55) * 0.055;
    crownRing.position.y = 440 + Math.sin(time * 0.8 + 0.5) * 4;
  });

  const eyes = new Container();
  eyes.position.set(1060, 466);
  const eg = new Graphics();
  eg.ellipse(-17, 0, 20, 8).fill({ color: crimson, alpha: 0.3 });
  eg.ellipse(17, 0, 20, 8).fill({ color: crimson, alpha: 0.3 });
  eg.poly([-28, -2, -8, -6, -5, 2, -24, 4]).fill({ color: goldBright, alpha: 0.95 });
  eg.poly([28, -2, 8, -6, 5, 2, 24, 4]).fill({ color: goldBright, alpha: 0.95 });
  eg.circle(-17, 0, 2.4).fill(crimson);
  eg.circle(17, 0, 2.4).fill(crimson);
  eyes.addChild(eg);
  emblem.addChild(eyes);
  animators.push((time) => {
    eyes.alpha = 0.84 + 0.16 * Math.sin(time * 2.2);
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(53);
  for (let i = 0; i < 8; i += 1) {
    const node = makeMote(i % 2 === 0 ? goldBright : crimson, 2.3 + rnd() * 2, 0.85, i % 3 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 860 + rnd() * 430,
      y0: 540 + rnd() * 100,
      dx: (rnd() - 0.5) * 70,
      dy: -(130 + rnd() * 100),
      life: 3.6 + rnd() * 2.2,
      phase: spreadPhase(i, 8),
      alpha: 0.82,
      spin: 0.5,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 5. defense 核心守卫：俯视塔防沙盘、折回发光路径、中央六边形核心与三座可旋转炮塔。
function buildDefenseScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const coreX = 1080;
  const coreY = 420;
  const teal = COLORS.teal;
  const cyan = mixColor(COLORS.teal, COLORS.ice, 0.45);
  const cyanBright = mixColor(cyan, 0xffffff, 0.45);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const pathCore = mixColor(COLORS.gold, COLORS.teal, 0.35);
  const baseTint = mixColor(COLORS.teal, COLORS.violetDeep, 0.45);

  // 背景：深色战术台面、六边形地砖与角落铆钉
  backdrop.addChild(createBackdropBase(baseTint, 0.24));
  const dust = new Graphics();
  addStarDust(dust, 58, COLORS.ice, 0.1, 61, 0, 70, W, H - 70, 1.6);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(330, 280, teal, 0.24, 5);
  bgGlow.position.set(coreX, 420);
  backdrop.addChild(bgGlow);

  const plate = new Graphics();
  plate.roundRect(792, 202, 548, 450, 22).fill(makeVerticalFill([
    [0, mixColor(COLORS.void, COLORS.panel, 0.78), 0.98],
    [1, mixColor(COLORS.void, 0x000000, 0.2), 0.98],
  ], 48));
  plate.roundRect(800, 210, 532, 434, 16).fill(makeVerticalFill([
    [0, mixColor(COLORS.panel, teal, 0.18), 0.97],
    [0.5, mixColor(mixColor(COLORS.void, teal, 0.1), COLORS.panel, 0.3), 0.97],
    [1, mixColor(COLORS.void, COLORS.panel, 0.7), 0.98],
  ], 64));
  // 台面内暗角与扫描细线：让沙盘面有内凹的纵深感
  plate.roundRect(800, 210, 532, 434, 16).fill(makeRadialFill([
    [0, 0x000000, 0],
    [0.62, 0x000000, 0.06],
    [1, 0x000000, 0.42],
  ], 0.7, 64));
  for (let i = 0; i < 20; i += 1) {
    const ly = 224 + i * 21;
    plate.moveTo(812, ly).lineTo(1320, ly).stroke({ width: 1, color: teal, alpha: 0.035 });
  }
  plate.roundRect(792, 202, 548, 450, 22).stroke({ width: 8, color: teal, alpha: 0.12 });
  plate.roundRect(792, 202, 548, 450, 22).stroke({ width: 2, color: teal, alpha: 0.42 });
  plate.roundRect(800, 210, 532, 434, 16).stroke({ width: 1.2, color: gold, alpha: 0.38 });
  const corners: Array<[number, number, number, number]> = [[814, 224, 1, 1], [1318, 224, -1, 1], [814, 630, 1, -1], [1318, 630, -1, -1]];
  for (const [x, y, sx, sy] of corners) {
    plate.moveTo(x, y + sy * 18).lineTo(x, y).lineTo(x + sx * 18, y).stroke({ width: 2.6, color: gold, alpha: 0.6, cap: 'round' });
    // 角花：内缩细线、弧形饰与菱形宝石
    plate.moveTo(x + sx * 7, y + sy * 28).lineTo(x + sx * 7, y + sy * 7).lineTo(x + sx * 28, y + sy * 7).stroke({ width: 1, color: goldBright, alpha: 0.34, cap: 'round', join: 'round' });
    plate.circle(x + sx * 15, y + sy * 15, 7).fill({ color: teal, alpha: 0.2 });
    plate.poly([x + sx * 15, y + sy * 9, x + sx * 20, y + sy * 15, x + sx * 15, y + sy * 21, x + sx * 10, y + sy * 15]).fill({ color: goldBright, alpha: 0.75 });
    plate.circle(x + sx * 44, y + sy * 2, 2.4).fill({ color: teal, alpha: 0.7 });
    plate.circle(x + sx * 2, y + sy * 44, 2.4).fill({ color: teal, alpha: 0.7 });
  }
  const tileRnd = seeded(67);
  for (let i = 0; i < 18; i += 1) {
    const hx = 842 + tileRnd() * 448;
    const hy = 238 + tileRnd() * 376;
    const pts = hexPoints(hx, hy, 20 + tileRnd() * 12);
    plate.poly(flatten(pts)).stroke({ width: 1, color: i % 3 === 0 ? goldBright : teal, alpha: 0.065 });
  }
  backdrop.addChild(plate);

  // 徽记：炮塔射程虚线、折回路径与沿路径行进的小怪
  const glow = makeGlow(160, 160, teal, 0.48, 5);
  glow.position.set(coreX, coreY);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.08, 2.1));

  const turretSpecs: Array<{ x: number; y: number; tx: number; ty: number; phase: number }> = [
    { x: 1048, y: 278, tx: 1150, ty: 325, phase: 0.2 },
    { x: 1080, y: 545, tx: 980, ty: 585, phase: 1.5 },
    { x: 1172, y: 430, tx: 1230, ty: 430, phase: 2.7 },
  ];
  const rangeG = new Graphics();
  for (const spec of turretSpecs) {
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU + spec.phase;
      rangeG.moveTo(spec.x + Math.cos(a) * 88, spec.y + Math.sin(a) * 88).arc(spec.x, spec.y, 88, a, a + 0.26).stroke({ width: 1.4, color: teal, alpha: 0.13 });
    }
  }
  emblem.addChild(rangeG);

  const tracePath = (g: Graphics): void => {
    g.moveTo(830, 230).lineTo(1264, 230).arc(1264, 266, 36, -Math.PI / 2, 0).lineTo(1300, 554)
      .arc(1264, 554, 36, 0, Math.PI / 2).lineTo(916, 590).arc(916, 554, 36, Math.PI / 2, Math.PI)
      .lineTo(880, 356).arc(916, 356, 36, Math.PI, Math.PI * 1.5).lineTo(1194, 320)
      .arc(1194, 356, 36, Math.PI * 1.5, Math.PI * 2).lineTo(1230, 464).arc(1194, 464, 36, 0, Math.PI / 2)
      .lineTo(1036, 500).arc(1036, 464, 36, Math.PI / 2, Math.PI).lineTo(1000, 420).lineTo(1028, 420);
  };
  const path = new Graphics();
  tracePath(path);
  path.stroke({ width: 50, color: teal, alpha: 0.09, cap: 'round', join: 'round' });
  tracePath(path);
  path.stroke({ width: 28, color: cyan, alpha: 0.25, cap: 'round', join: 'round' });
  tracePath(path);
  path.stroke({ width: 5, color: pathCore, alpha: 0.92, cap: 'round', join: 'round' });
  // 路径方向刻度
  const chevrons: Array<[number, number, number]> = [
    [900, 230, 0], [1150, 230, 0], [1300, 300, Math.PI / 2], [1280, 590, Math.PI], [1020, 590, Math.PI],
    [880, 530, -Math.PI / 2], [900, 320, 0], [1130, 320, 0], [1230, 390, Math.PI / 2], [1210, 500, Math.PI],
    [1010, 470, -Math.PI / 2],
  ];
  for (const [x, y, angle] of chevrons) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const [ux, uy] of [[-7, -6], [-7, 6]] as Pt[]) {
      path.moveTo(x + ux * cos - uy * sin, y + ux * sin + uy * cos).lineTo(x + 2 * cos, y + 2 * sin).stroke({ width: 2.2, color: goldBright, alpha: 0.65, cap: 'round' });
    }
  }
  emblem.addChild(path);

  // 路径采样点：驱动小怪沿整个蛇形回环前进
  const samples: Pt[] = [];
  const addLineSamples = (x0: number, y0: number, x1: number, y1: number, steps = 8): void => {
    for (let i = 0; i < steps; i += 1) {
      const t = i / steps;
      samples.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  };
  const addArcSamples = (ccx: number, ccy: number, r: number, a0: number, a1: number, steps = 5): void => {
    for (let i = 0; i < steps; i += 1) {
      const a = a0 + ((a1 - a0) * i) / steps;
      samples.push([ccx + Math.cos(a) * r, ccy + Math.sin(a) * r]);
    }
  };
  addLineSamples(830, 230, 1264, 230, 16);
  addArcSamples(1264, 266, 36, -Math.PI / 2, 0, 5);
  addLineSamples(1300, 266, 1300, 554, 12);
  addArcSamples(1264, 554, 36, 0, Math.PI / 2, 5);
  addLineSamples(1264, 590, 916, 590, 14);
  addArcSamples(916, 554, 36, Math.PI / 2, Math.PI, 5);
  addLineSamples(880, 554, 880, 356, 8);
  addArcSamples(916, 356, 36, Math.PI, Math.PI * 1.5, 5);
  addLineSamples(916, 320, 1194, 320, 12);
  addArcSamples(1194, 356, 36, Math.PI * 1.5, Math.PI * 2, 5);
  addLineSamples(1230, 356, 1230, 464, 5);
  addArcSamples(1194, 464, 36, 0, Math.PI / 2, 5);
  addLineSamples(1194, 500, 1036, 500, 7);
  addArcSamples(1036, 464, 36, Math.PI / 2, Math.PI, 5);
  addLineSamples(1000, 464, 1000, 420, 3);
  addLineSamples(1000, 420, 1028, 420, 2);
  samples.push([1028, 420]);

  const enemies: Container[] = [];
  for (let i = 0; i < 8; i += 1) {
    const node = new Container();
    const eg = new Graphics();
    eg.ellipse(-2, 0, 8, 5.6).fill(mixColor(COLORS.crimsonDark, COLORS.void, 0.15));
    eg.poly([5, -4.5, 13, 0, 5, 4.5, 2, 0]).fill(COLORS.crimson);
    eg.poly([-4, -5, -8, -8, -5, -3]).fill(COLORS.crimson);
    eg.poly([-4, 5, -8, 8, -5, 3]).fill(COLORS.crimson);
    eg.circle(-3, 0, 2.2).fill({ color: COLORS.goldBright, alpha: 0.9 });
    eg.circle(4, -1.5, 1.4).fill({ color: 0xffffff, alpha: 0.45 });
    node.addChild(eg);
    emblem.addChild(node);
    enemies.push(node);
  }
  animators.push((time) => {
    for (let i = 0; i < enemies.length; i += 1) {
      const node = enemies[i];
      const k = (((time * 0.052 + i / enemies.length) % 1) + 1) % 1;
      const f = k * (samples.length - 1);
      const idx = Math.min(samples.length - 1, Math.floor(f));
      const next = Math.min(samples.length - 1, idx + 1);
      const t = f - idx;
      const x = samples[idx][0] + (samples[next][0] - samples[idx][0]) * t;
      const y = samples[idx][1] + (samples[next][1] - samples[idx][1]) * t;
      node.position.set(x, y);
      node.rotation = Math.atan2(samples[next][1] - samples[idx][1], samples[next][0] - samples[idx][0]);
      const pulse = 0.92 + 0.08 * Math.sin(time * 6 + i);
      node.scale.set(pulse);
    }
  });

  // 三座旋转炮塔
  turretSpecs.forEach((spec) => {
    const base = new Graphics();
    // 炮塔底部柔光：让炮塔在沙盘上更有立体感
    base.circle(spec.x, spec.y, 44).fill(makeRadialFill([
      [0, teal, 0.32],
      [0.55, teal, 0.12],
      [1, teal, 0],
    ], 0.5, 32));
    base.circle(spec.x, spec.y, 27).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.65 });
    base.circle(spec.x, spec.y, 25).fill(mixColor(COLORS.panel, teal, 0.14));
    base.circle(spec.x, spec.y, 25).stroke({ width: 3, color: teal, alpha: 0.88 });
    base.circle(spec.x, spec.y, 25).stroke({ width: 1.1, color: cyanBright, alpha: 0.55 });
    base.circle(spec.x, spec.y, 18).fill(mixColor(COLORS.void, COLORS.panel, 0.9));
    base.circle(spec.x, spec.y, 18).stroke({ width: 1.4, color: gold, alpha: 0.45 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      base.circle(spec.x + Math.cos(a) * 21, spec.y + Math.sin(a) * 21, 2.1).fill(goldBright);
    }
    emblem.addChild(base);

    const barrel = new Container();
    barrel.position.set(spec.x, spec.y);
    const bg = new Graphics();
    bg.roundRect(4, -5, 27, 10, 4).fill(mixColor(teal, COLORS.ice, 0.35));
    bg.roundRect(25, -7, 9, 14, 3).fill(gold);
    bg.circle(4, 0, 9).fill(mixColor(COLORS.void, COLORS.panel, 0.9));
    bg.circle(4, 0, 5).fill(goldBright);
    bg.circle(34, 0, 5).fill({ color: cyanBright, alpha: 0.35 });
    barrel.addChild(bg);
    emblem.addChild(barrel);
    const aim = Math.atan2(spec.ty - spec.y, spec.tx - spec.x);
    animators.push((time) => {
      barrel.rotation = aim + Math.sin(time * 0.85 + spec.phase) * 0.28;
    });
  });

  // 中央六边形核心及旋转符文环
  const core = new Container();
  core.position.set(coreX, coreY);
  const cg = new Graphics();
  const outerHex = hexPoints(0, 0, 56);
  cg.poly(flatten(outerHex)).fill({ color: mixColor(COLORS.void, teal, 0.26), alpha: 0.96 });
  // 核心表面径向受光：中心偏亮、边缘压暗，呈现六边形晶体质感
  cg.poly(flatten(outerHex)).fill(makeRadialFill([
    [0, cyanBright, 0.34],
    [0.55, teal, 0.14],
    [1, teal, 0],
  ], 0.5, 48));
  cg.poly(flatten(outerHex)).stroke({ width: 3, color: gold, alpha: 0.82, join: 'round' });
  cg.poly(flatten(hexPoints(0, 0, 45))).fill({ color: mixColor(teal, COLORS.panel, 0.45), alpha: 0.96 });
  cg.poly(flatten(hexPoints(0, 0, 45))).stroke({ width: 2, color: cyanBright, alpha: 0.85, join: 'round' });
  cg.poly(flatten(hexPoints(0, 0, 30))).fill({ color: mixColor(teal, COLORS.ice, 0.3), alpha: 0.9 });
  cg.poly(flatten(hexPoints(0, 0, 30))).stroke({ width: 1.4, color: goldBright, alpha: 0.7, join: 'round' });
  cg.circle(0, 0, 24).fill(makeRadialFill([
    [0, COLORS.bone, 0.6],
    [0.5, goldBright, 0.24],
    [1, goldBright, 0],
  ], 0.5, 32));
  cg.circle(0, 0, 13).fill(goldBright);
  cg.circle(0, 0, 7).fill(COLORS.bone);
  cg.circle(-2.4, -2.6, 2.2).fill({ color: 0xffffff, alpha: 0.85 });
  core.addChild(cg);
  emblem.addChild(core);
  animators.push(pulseNode(core, 1, 0.045, 2.4, 0.4));

  // 核心外圈：慢速反向旋转的瞄准刻度与弧段，增加精密塔防仪器的层次
  const coreReticle = new Container();
  coreReticle.position.set(coreX, coreY);
  const rt = new Graphics();
  rt.circle(0, 0, 88).stroke({ width: 1.2, color: gold, alpha: 0.26 });
  rt.circle(0, 0, 106).stroke({ width: 1, color: teal, alpha: 0.16 });
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const px = Math.cos(a) * 88;
    const py = Math.sin(a) * 88;
    rt.poly([px, py - 6, px + 4.5, py, px, py + 6, px - 4.5, py]).fill({ color: goldBright, alpha: 0.78 });
    const a0 = a + 0.24;
    rt.moveTo(Math.cos(a0) * 98, Math.sin(a0) * 98).arc(0, 0, 98, a0, a0 + 0.72).stroke({ width: 2, color: cyanBright, alpha: 0.44, cap: 'round' });
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    rt.circle(Math.cos(a) * 106, Math.sin(a) * 106, 1.8).fill({ color: teal, alpha: 0.55 });
  }
  coreReticle.addChild(rt);
  emblem.addChild(coreReticle);
  animators.push(spinNode(coreReticle, -0.24));

  const coreRing = new Container();
  coreRing.position.set(coreX, coreY);
  const cr = new Graphics();
  cr.circle(0, 0, 68).stroke({ width: 1.5, color: gold, alpha: 0.38 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * TAU;
    const px = Math.cos(a) * 68;
    const py = Math.sin(a) * 68;
    cr.poly([px, py - 6, px + 4.5, py, px, py + 6, px - 4.5, py]).fill({ color: i % 2 === 0 ? goldBright : teal, alpha: 0.85 });
  }
  coreRing.addChild(cr);
  emblem.addChild(coreRing);
  animators.push(spinNode(coreRing, 0.5));

  const motes: DriftSpec[] = [];
  const rnd = seeded(71);
  for (let i = 0; i < 6; i += 1) {
    const node = makeMote(i % 2 === 0 ? teal : goldBright, 2 + rnd() * 1.8, 0.75, i % 3 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 850 + rnd() * 420,
      y0: 500 + rnd() * 100,
      dx: (rnd() - 0.5) * 50,
      dy: -(80 + rnd() * 70),
      life: 3.6 + rnd() * 2,
      phase: spreadPhase(i, 6),
      alpha: 0.72,
      spin: 0.4,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 6. siege 攻城塔防：要塞城门、垛口与双塔，前景投石车与攻城锤，火矢划弧落下。
function buildSiegeScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const crimson = COLORS.crimson;
  const crimsonDark = COLORS.crimsonDark;
  const steel = mixColor(COLORS.ice, COLORS.muted, 0.55);
  const stone = mixColor(COLORS.panelLift, COLORS.void, 0.25);
  const stoneDark = mixColor(COLORS.panel, COLORS.void, 0.35);
  const wood = mixColor(COLORS.crimsonDark, COLORS.void, 0.38);
  const woodLight = mixColor(COLORS.crimsonDark, COLORS.ember, 0.22);
  const baseTint = mixColor(crimsonDark, COLORS.panel, 0.5);

  // 背景：硝烟、暗红天幕与焦土
  backdrop.addChild(createBackdropBase(baseTint, 0.27));
  const dust = new Graphics();
  addStarDust(dust, 70, emberBright, 0.11, 73, 760, 150, 1420, 720, 1.8);
  backdrop.addChild(dust);
  const smoke = new Graphics();
  smoke.ellipse(1010, 220, 230, 82).fill({ color: mixColor(COLORS.void, crimsonDark, 0.45), alpha: 0.32 });
  smoke.ellipse(1260, 180, 190, 68).fill({ color: mixColor(COLORS.void, COLORS.panelLift, 0.5), alpha: 0.3 });
  smoke.ellipse(1180, 660, 330, 70).fill({ color: mixColor(COLORS.void, ember, 0.16), alpha: 0.28 });
  backdrop.addChild(smoke);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(340, 270, crimson, 0.3, 5);
  bgGlow.position.set(1085, 430);
  backdrop.addChild(bgGlow);
  const ground = new Graphics();
  ground.poly(flatten([[760, 760], [850, 680], [980, 700], [1110, 668], [1260, 690], [1380, 660], [1440, 680], [1440, 810], [760, 810]])).fill({ color: mixColor(COLORS.void, crimsonDark, 0.26), alpha: 0.92 });
  ground.poly(flatten([[880, 742], [950, 712], [1000, 730], [940, 750]])).fill({ color: stoneDark, alpha: 0.7 });
  ground.poly(flatten([[1230, 730], [1310, 704], [1370, 722], [1300, 744]])).fill({ color: stoneDark, alpha: 0.7 });
  backdrop.addChild(ground);

  // 徽记：城墙、双塔与拱形城门
  const glow = makeGlow(360, 210, ember, 0.32, 5);
  glow.position.set(1100, 540);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.04, 1.2, 0.3));

  const wall = new Graphics();
  // 左、右塔楼
  wall.rect(840, 356, 92, 310).fill(stoneDark);
  wall.rect(840, 356, 92, 310).stroke({ width: 2, color: goldDim, alpha: 0.55 });
  wall.rect(1300, 376, 92, 290).fill(stoneDark);
  wall.rect(1300, 376, 92, 290).stroke({ width: 2, color: goldDim, alpha: 0.55 });
  for (let i = 0; i < 4; i += 1) {
    wall.rect(840 + i * 24, 332, 18, 26).fill(stoneDark);
    wall.rect(1300 + i * 24, 352, 18, 26).fill(stoneDark);
  }
  // 主墙体与垛口
  wall.rect(880, 468, 470, 194).fill(stone);
  wall.rect(880, 468, 470, 194).stroke({ width: 2, color: goldDim, alpha: 0.45 });
  for (let i = 0; i < 10; i += 1) {
    wall.rect(898 + i * 45, 436, 28, 34).fill(stone);
    wall.rect(898 + i * 45, 436, 28, 34).stroke({ width: 1.2, color: goldDim, alpha: 0.35 });
  }
  wall.moveTo(880, 468).lineTo(1350, 468).stroke({ width: 2.2, color: goldDim, alpha: 0.55 });
  // 砖缝
  for (let i = 0; i < 6; i += 1) {
    const y = 492 + i * 28;
    wall.moveTo(932, y).lineTo(1300, y).stroke({ width: 1, color: COLORS.void, alpha: 0.3 });
    for (let j = 0; j < 7; j += 1) {
      const x = 952 + j * 52 + (i % 2 === 0 ? 0 : 24);
      wall.moveTo(x, y).lineTo(x, y + 28).stroke({ width: 1, color: COLORS.void, alpha: 0.22 });
    }
  }
  // 箭窗与壁灯
  for (const [x, y] of [[886, 404], [886, 458], [1346, 424], [1346, 478]] as Pt[]) {
    wall.roundRect(x - 6, y - 16, 12, 30, 5).fill(mixColor(COLORS.void, 0x000000, 0.25));
    wall.roundRect(x - 6, y - 16, 12, 30, 5).stroke({ width: 1.2, color: goldDim, alpha: 0.65 });
    wall.ellipse(x, y + 2, 4, 8).fill({ color: ember, alpha: 0.6 });
  }
  // 城门：外框石拱 + 内层铁栅
  const gateX = 1105;
  const outerGate = archOutline(gateX, 654, 78, 190);
  wall.poly(flatten(outerGate)).fill(mixColor(COLORS.panelLift, COLORS.void, 0.18));
  wall.poly(flatten(outerGate)).stroke({ width: 3, color: goldDim, alpha: 0.75, join: 'round' });
  const innerGate = archOutline(gateX, 650, 58, 162);
  wall.poly(flatten(innerGate)).fill(mixColor(COLORS.void, 0x000000, 0.3));
  wall.poly(flatten(innerGate)).stroke({ width: 2, color: gold, alpha: 0.45, join: 'round' });
  wall.ellipse(gateX, 590, 42, 58).fill({ color: ember, alpha: 0.22 });
  wall.ellipse(gateX, 610, 28, 38).fill({ color: emberBright, alpha: 0.2 });
  for (const x of [1068, 1088, 1108, 1128, 1148]) {
    wall.moveTo(x, 512).lineTo(x, 648).stroke({ width: 5, color: mixColor(COLORS.void, COLORS.panel, 0.55), alpha: 0.92, cap: 'round' });
    wall.moveTo(x - 1, 514).lineTo(x - 1, 644).stroke({ width: 1.2, color: steel, alpha: 0.32 });
  }
  wall.moveTo(1056, 566).lineTo(1158, 566).stroke({ width: 5, color: mixColor(COLORS.void, COLORS.panel, 0.55), alpha: 0.92 });
  wall.moveTo(1056, 614).lineTo(1158, 614).stroke({ width: 5, color: mixColor(COLORS.void, COLORS.panel, 0.55), alpha: 0.92 });
  wall.poly([gateX, 462, gateX + 14, 480, gateX, 498, gateX - 14, 480]).fill(gold);
  wall.circle(gateX, 480, 4.2).fill(crimson);
  // 墙面垂幡
  for (const [bx, color] of [[990, crimson], [1228, mixColor(COLORS.violetDeep, COLORS.void, 0.2)]] as Array<[number, number]>) {
    wall.poly([bx - 18, 488, bx + 18, 488, bx + 18, 586, bx, 604, bx - 18, 586]).fill({ color, alpha: 0.9 });
    wall.poly([bx - 18, 488, bx + 18, 488, bx + 18, 586, bx, 604, bx - 18, 586]).stroke({ width: 1.4, color: gold, alpha: 0.7, join: 'round' });
    wall.poly(flatten(starPoints(bx, 538, 11, 4, 4))).fill({ color: goldBright, alpha: 0.82 });
  }
  // 受损裂口与焦痕
  wall.poly([1190, 474, 1216, 490, 1204, 526, 1230, 556, 1210, 584, 1192, 550, 1178, 520, 1188, 502]).fill({ color: mixColor(COLORS.void, 0x000000, 0.3), alpha: 0.75 });
  wall.moveTo(1192, 478).lineTo(1214, 500).lineTo(1201, 530).lineTo(1226, 558).lineTo(1210, 582).stroke({ width: 2.6, color: emberBright, alpha: 0.9, join: 'round' });
  wall.moveTo(1214, 500).lineTo(1238, 486).lineTo(1262, 498).stroke({ width: 1.8, color: ember, alpha: 0.75, join: 'round' });
  wall.moveTo(948, 588).lineTo(970, 574).lineTo(958, 554).lineTo(978, 538).stroke({ width: 2, color: ember, alpha: 0.8, join: 'round' });
  emblem.addChild(wall);

  // 塔顶旗帜
  const flagSpecs: Array<{ x: number; y: number; color: number; phase: number }> = [
    { x: 886, y: 292, color: crimson, phase: 0.3 },
    { x: 1346, y: 312, color: mixColor(COLORS.violet, COLORS.crimson, 0.35), phase: 1.2 },
  ];
  flagSpecs.forEach((spec) => {
    const flag = new Container();
    flag.position.set(spec.x, spec.y);
    const fg = new Graphics();
    fg.moveTo(0, 26).lineTo(0, -8).stroke({ width: 3, color: goldDim, alpha: 0.85, cap: 'round' });
    fg.poly([0, -6, 46, 2, 32, 10, 46, 20, 0, 16]).fill(spec.color);
    fg.poly([0, -6, 46, 2, 32, 10, 46, 20, 0, 16]).stroke({ width: 1.4, color: gold, alpha: 0.72, join: 'round' });
    fg.circle(12, 6, 3).fill(goldBright);
    flag.addChild(fg);
    emblem.addChild(flag);
    animators.push((time) => {
      flag.rotation = Math.sin(time * 2.3 + spec.phase) * 0.1;
    });
  });

  // 前景左侧：投石车（支架静态、抛臂旋转）
  const trebuchet = new Graphics();
  trebuchet.circle(866, 668, 17).fill(mixColor(COLORS.void, wood, 0.5));
  trebuchet.circle(866, 668, 17).stroke({ width: 3, color: goldDim, alpha: 0.8 });
  trebuchet.circle(928, 668, 17).fill(mixColor(COLORS.void, wood, 0.5));
  trebuchet.circle(928, 668, 17).stroke({ width: 3, color: goldDim, alpha: 0.8 });
  for (const wx of [866, 928]) {
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU + 0.4;
      trebuchet.moveTo(wx - Math.cos(a) * 14, 668 - Math.sin(a) * 14).lineTo(wx + Math.cos(a) * 14, 668 + Math.sin(a) * 14).stroke({ width: 1.8, color: goldDim, alpha: 0.65 });
    }
  }
  trebuchet.moveTo(850, 656).lineTo(954, 656).stroke({ width: 9, color: woodLight, alpha: 0.95, cap: 'round' });
  trebuchet.moveTo(852, 648).lineTo(895, 580).stroke({ width: 9, color: woodLight, alpha: 0.95, cap: 'round' });
  trebuchet.moveTo(938, 648).lineTo(895, 580).stroke({ width: 9, color: wood, alpha: 0.95, cap: 'round' });
  trebuchet.moveTo(868, 614).lineTo(924, 614).stroke({ width: 6, color: woodLight, alpha: 0.9, cap: 'round' });
  trebuchet.circle(895, 580, 7).fill(gold);
  trebuchet.circle(895, 580, 3).fill(COLORS.void);
  emblem.addChild(trebuchet);
  const arm = new Container();
  arm.position.set(895, 580);
  const ag = new Graphics();
  ag.roundRect(-38, -5, 122, 10, 4).fill(woodLight);
  ag.roundRect(-38, -5, 122, 10, 4).stroke({ width: 1.4, color: goldDim, alpha: 0.6 });
  ag.roundRect(-60, -15, 35, 30, 4).fill(mixColor(COLORS.panel, COLORS.void, 0.2));
  ag.roundRect(-60, -15, 35, 30, 4).stroke({ width: 2, color: goldDim, alpha: 0.75 });
  ag.moveTo(82, -4).lineTo(94, 10).stroke({ width: 2, color: goldDim, alpha: 0.8 });
  ag.poly([74, -8, 94, -4, 90, 8, 76, 6]).fill(mixColor(COLORS.panel, COLORS.void, 0.2));
  ag.circle(92, 10, 5).fill({ color: emberBright, alpha: 0.85 });
  arm.addChild(ag);
  emblem.addChild(arm);
  animators.push((time) => {
    arm.rotation = -0.95 + Math.sin(time * 1.15) * 0.3;
  });

  // 前景右侧：攻城锤（整体前后推动）
  const ram = new Container();
  const ramBaseX = 1228;
  const ramBaseY = 632;
  ram.position.set(ramBaseX, ramBaseY);
  const rg = new Graphics();
  rg.poly([-70, -40, 72, -40, 58, -62, -56, -62]).fill(wood);
  rg.poly([-70, -40, 72, -40, 58, -62, -56, -62]).stroke({ width: 1.6, color: goldDim, alpha: 0.65, join: 'round' });
  rg.moveTo(-54, -40).lineTo(-54, -10).stroke({ width: 5, color: woodLight, alpha: 0.9 });
  rg.moveTo(54, -40).lineTo(54, -10).stroke({ width: 5, color: woodLight, alpha: 0.9 });
  rg.roundRect(-74, -20, 124, 16, 5).fill(woodLight);
  rg.roundRect(-74, -20, 124, 16, 5).stroke({ width: 1.4, color: COLORS.void, alpha: 0.5 });
  rg.poly([-104, -27, -74, -27, -64, -12, -74, 4, -104, 4]).fill(steel);
  rg.poly([-104, -27, -74, -27, -64, -12, -74, 4, -104, 4]).stroke({ width: 2, color: goldDim, alpha: 0.75, join: 'round' });
  rg.moveTo(-86, -26).lineTo(-86, 3).stroke({ width: 2, color: mixColor(COLORS.void, 0x000000, 0.3), alpha: 0.6 });
  for (const [wx, wy] of [[-44, 32], [44, 32]] as Pt[]) {
    rg.circle(wx, wy, 16).fill(mixColor(COLORS.void, wood, 0.5));
    rg.circle(wx, wy, 16).stroke({ width: 3, color: goldDim, alpha: 0.8 });
    rg.circle(wx, wy, 5).fill(gold);
  }
  for (const [cx1, cy1, cx2, cy2] of [[-50, -38, -24, -20], [48, -38, 24, -20]] as Array<[number, number, number, number]>) {
    rg.moveTo(cx1, cy1).lineTo(cx2, cy2).stroke({ width: 1.8, color: goldDim, alpha: 0.7 });
  }
  ram.addChild(rg);
  emblem.addChild(ram);
  animators.push((time) => {
    ram.position.set(ramBaseX + Math.sin(time * 2.1) * 8, ramBaseY);
    ram.rotation = Math.sin(time * 2.1) * 0.008;
  });

  // 火矢：沿二次贝塞尔弧线循环飞向城墙
  const arrowSpecs: Array<{ node: Container; sx: number; sy: number; cx: number; cy: number; tx: number; ty: number; life: number; phase: number }> = [
    { node: new Container(), sx: 890, sy: 500, cx: 960, cy: 260, tx: 1045, ty: 480, life: 3.2, phase: 0.05 },
    { node: new Container(), sx: 905, sy: 505, cx: 1030, cy: 230, tx: 1120, ty: 452, life: 3.5, phase: 0.22 },
    { node: new Container(), sx: 880, sy: 515, cx: 1050, cy: 210, tx: 1210, ty: 492, life: 3.8, phase: 0.4 },
    { node: new Container(), sx: 900, sy: 520, cx: 1100, cy: 260, tx: 1270, ty: 556, life: 4, phase: 0.58 },
    { node: new Container(), sx: 870, sy: 530, cx: 930, cy: 400, tx: 1005, ty: 566, life: 2.9, phase: 0.76 },
    { node: new Container(), sx: 895, sy: 525, cx: 1040, cy: 430, tx: 1185, ty: 612, life: 3.3, phase: 0.9 },
  ];
  for (const spec of arrowSpecs) {
    const node = spec.node;
    const ag2 = new Graphics();
    ag2.circle(10, 0, 7).fill({ color: ember, alpha: 0.32 });
    ag2.moveTo(-16, 0).lineTo(10, 0).stroke({ width: 2.2, color: goldDim, alpha: 0.9, cap: 'round' });
    ag2.poly([8, 0, 28, 0, 14, -5, 17, 0, 14, 5]).fill(emberBright);
    ag2.poly([13, 0, 23, 0, 16, -2.5, 17, 0, 16, 2.5]).fill(goldBright);
    node.addChild(ag2);
    emblem.addChild(node);
  }
  animators.push((time) => {
    for (const spec of arrowSpecs) {
      const k = (((time / spec.life + spec.phase) % 1) + 1) % 1;
      const u = 1 - k;
      const x = u * u * spec.sx + 2 * u * k * spec.cx + k * k * spec.tx;
      const y = u * u * spec.sy + 2 * u * k * spec.cy + k * k * spec.ty;
      const dx = 2 * u * (spec.cx - spec.sx) + 2 * k * (spec.tx - spec.cx);
      const dy = 2 * u * (spec.cy - spec.sy) + 2 * k * (spec.ty - spec.cy);
      spec.node.position.set(x, y);
      spec.node.rotation = Math.atan2(dy, dx);
      spec.node.alpha = Math.min(1, k * 7 + 0.15) * Math.min(1, (1 - k) * 7 + 0.1);
    }
  });

  // 撞击点脉冲与飞溅火星
  const impactSpecs: Array<{ x: number; y: number; phase: number }> = [
    { x: 1202, y: 508, phase: 0.4 },
    { x: 960, y: 572, phase: 1.6 },
  ];
  for (const spec of impactSpecs) {
    const impactGlow = makeGlow(42, 38, emberBright, 0.55, 4);
    impactGlow.position.set(spec.x, spec.y);
    emblem.addChild(impactGlow);
    animators.push((time) => {
      const s = 0.85 + 0.25 * Math.sin(time * 2.6 + spec.phase);
      impactGlow.scale.set(s);
      impactGlow.alpha = 0.6 + 0.35 * Math.sin(time * 2.6 + spec.phase + 1);
    });
  }
  const sparks: DriftSpec[] = [];
  const sparkRnd = seeded(79);
  for (let i = 0; i < 8; i += 1) {
    const fromRight = i < 5;
    const ox = fromRight ? 1200 : 960;
    const oy = fromRight ? 510 : 576;
    const node = makeMote(i % 2 === 0 ? emberBright : goldBright, 1.8 + sparkRnd() * 1.8, 0.9, i % 3 === 0);
    emblem.addChild(node);
    sparks.push({
      node,
      x0: ox + (sparkRnd() - 0.5) * 30,
      y0: oy + (sparkRnd() - 0.5) * 24,
      dx: (sparkRnd() - 0.55) * 110,
      dy: -30 + sparkRnd() * 95,
      life: 1.5 + sparkRnd() * 1.4,
      phase: spreadPhase(i, 8),
      alpha: 0.95,
      spin: 0.9,
    });
  }
  animators.push(driftAnim(sparks));
  return { backdrop, emblem, animators };
}

// 7. survival 绝境求生：收缩的红色危险圈、沙漏刻度环与降落伞空投补给箱。
function buildSurvivalScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const cx = 1065;
  const cy = 414;
  const ice = COLORS.ice;
  const iceBlue = mixColor(COLORS.blue, COLORS.ice, 0.5);
  const iceBright = mixColor(COLORS.ice, 0xffffff, 0.45);
  const danger = COLORS.crimson;
  const dangerBright = mixColor(COLORS.crimson, COLORS.emberBright, 0.35);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const sand = mixColor(goldBright, ice, 0.22);
  const baseTint = mixColor(COLORS.blue, COLORS.violetDeep, 0.32);

  // 背景：冰原、斜向雨雪与暗蓝寒雾
  backdrop.addChild(createBackdropBase(baseTint, 0.26));
  const sleet = new Graphics();
  const sleetRnd = seeded(83);
  for (let i = 0; i < 54; i += 1) {
    const x = sleetRnd() * W;
    const y = sleetRnd() * H * 0.92;
    const len = 10 + sleetRnd() * 20;
    sleet.moveTo(x, y).lineTo(x - 7, y + len).stroke({ width: 1, color: ice, alpha: 0.035 + sleetRnd() * 0.045 });
  }
  backdrop.addChild(sleet);
  const dust = new Graphics();
  addStarDust(dust, 64, ice, 0.1, 89, 0, 70, W, H - 70, 1.6);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(320, 300, iceBlue, 0.26, 5);
  bgGlow.position.set(cx, 420);
  backdrop.addChild(bgGlow);
  const ridge = new Graphics();
  ridge.poly(flatten([[760, 748], [840, 636], [922, 672], [1010, 574], [1096, 650], [1200, 590], [1302, 656], [1420, 606], [1440, 606], [1440, 810], [760, 810]])).fill({ color: mixColor(COLORS.void, COLORS.blue, 0.24), alpha: 0.92 });
  ridge.poly(flatten([[1010, 574], [1042, 622], [1026, 646], [1000, 630]])).fill({ color: mixColor(COLORS.void, ice, 0.32), alpha: 0.55 });
  ridge.poly(flatten([[1200, 590], [1236, 636], [1214, 664], [1184, 638]])).fill({ color: mixColor(COLORS.void, ice, 0.32), alpha: 0.5 });
  ridge.poly(flatten([[840, 636], [870, 678], [848, 706], [824, 682]])).fill({ color: mixColor(COLORS.void, ice, 0.27), alpha: 0.45 });
  ridge.ellipse(1080, 722, 330, 48).fill({ color: mixColor(COLORS.void, ice, 0.25), alpha: 0.28 });
  backdrop.addChild(ridge);

  // 徽记：危险圈、倒计时环、沙漏与空投箱
  const aura = makeGlow(250, 250, iceBlue, 0.32, 5);
  aura.position.set(cx, cy);
  emblem.addChild(aura);
  animators.push(pulseNode(aura, 1, 0.05, 1.4));

  const dangerRing = new Container();
  dangerRing.position.set(cx, cy);
  const dg = new Graphics();
  dg.circle(0, 0, 226).stroke({ width: 1.4, color: danger, alpha: 0.4 });
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * TAU;
    dg.moveTo(Math.cos(a) * 238, Math.sin(a) * 238).arc(0, 0, 238, a, a + 0.24).stroke({ width: 3.6, color: danger, alpha: 0.72, cap: 'round' });
  }
  for (let i = 0; i < 4; i += 1) {
    const a = i * (Math.PI / 2) - Math.PI / 2;
    const half = 0.085;
    dg.poly([
      Math.cos(a - half) * 252, Math.sin(a - half) * 252,
      Math.cos(a + half) * 252, Math.sin(a + half) * 252,
      Math.cos(a) * 235, Math.sin(a) * 235,
    ]).fill({ color: dangerBright, alpha: 0.8 });
  }
  dangerRing.addChild(dg);
  emblem.addChild(dangerRing);
  animators.push((time) => {
    dangerRing.rotation = time * 0.08;
    const s = 1 + 0.04 * Math.sin(time * 1.7);
    dangerRing.scale.set(s);
    dangerRing.alpha = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.7 + 0.6));
  });

  const timer = new Container();
  timer.position.set(cx, cy);
  const tg = new Graphics();
  tg.circle(0, 0, 196).stroke({ width: 9, color: mixColor(COLORS.void, ice, 0.28), alpha: 0.55 });
  const arcStart = -Math.PI / 2;
  const arcEnd = arcStart + TAU * 0.72;
  tg.moveTo(Math.cos(arcStart) * 196, Math.sin(arcStart) * 196).arc(0, 0, 196, arcStart, arcEnd).stroke({ width: 7, color: iceBright, alpha: 0.86, cap: 'round' });
  tg.circle(0, 0, 166).stroke({ width: 1.3, color: iceBlue, alpha: 0.34 });
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * TAU;
    const major = i % 6 === 0;
    const r0 = major ? 176 : 184;
    tg.moveTo(Math.cos(a) * r0, Math.sin(a) * r0).lineTo(Math.cos(a) * 191, Math.sin(a) * 191).stroke({ width: major ? 2.4 : 1.4, color: major ? goldBright : ice, alpha: major ? 0.7 : 0.42, cap: 'round' });
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU;
    const px = Math.cos(a) * 162;
    const py = Math.sin(a) * 162;
    tg.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: gold, alpha: 0.6 });
  }
  timer.addChild(tg);
  emblem.addChild(timer);

  const sweep = new Container();
  sweep.position.set(cx, cy);
  const swg = new Graphics();
  swg.circle(0, 0, 8).fill({ color: iceBright, alpha: 0.28 });
  swg.poly([0, -207, 5, -196, 0, -185, -5, -196]).fill(iceBright);
  swg.poly([0, -207, 5, -196, 0, -185, -5, -196]).stroke({ width: 1, color: goldBright, alpha: 0.8 });
  sweep.addChild(swg);
  emblem.addChild(sweep);
  animators.push(spinNode(sweep, 0.68));

  // 沙漏背后的冰蓝光晕与底部投影：托起中央沙漏的悬浮层次
  const hgGlow = makeGlow(96, 126, iceBlue, 0.28, 4);
  hgGlow.position.set(cx, 410);
  emblem.addChild(hgGlow);
  animators.push(pulseNode(hgGlow, 1, 0.05, 1.5, 0.6));
  const hgShadow = new Graphics();
  hgShadow.ellipse(cx, 488, 60, 10).fill({ color: 0x000000, alpha: 0.34 });
  emblem.addChild(hgShadow);

  // 中央沙漏
  const hourglass = new Container();
  const hgBaseX = cx;
  const hgBaseY = 410;
  hourglass.position.set(hgBaseX, hgBaseY);
  const hg = new Graphics();
  hg.roundRect(-49, -74, 98, 12, 4).fill(mixColor(COLORS.panel, gold, 0.24));
  hg.roundRect(-49, -74, 98, 12, 4).stroke({ width: 1.8, color: gold, alpha: 0.82 });
  hg.roundRect(-49, 61, 98, 12, 4).fill(mixColor(COLORS.panel, gold, 0.24));
  hg.roundRect(-49, 61, 98, 12, 4).stroke({ width: 1.8, color: gold, alpha: 0.82 });
  // 端盖高光条与铆钉：让金属框有受光面
  hg.roundRect(-40, -72, 80, 3, 1.5).fill({ color: 0xffffff, alpha: 0.22 });
  hg.roundRect(-40, 63, 80, 3, 1.5).fill({ color: 0xffffff, alpha: 0.18 });
  for (const sx2 of [-36, 36]) {
    hg.circle(sx2, -68, 2.2).fill({ color: goldBright, alpha: 0.9 });
    hg.circle(sx2, 67, 2.2).fill({ color: goldBright, alpha: 0.9 });
  }
  hg.moveTo(-43, -62).lineTo(-43, 61).stroke({ width: 3.4, color: gold, alpha: 0.65, cap: 'round' });
  hg.moveTo(43, -62).lineTo(43, 61).stroke({ width: 3.4, color: gold, alpha: 0.65, cap: 'round' });
  hg.poly([0, -90, 7, -78, 0, -67, -7, -78]).fill(goldBright);
  hg.poly([0, 90, 7, 78, 0, 67, -7, 78]).fill(gold);
  const hgSteps = 20;
  const hgProfile: Pt[] = [];
  for (let i = 0; i <= hgSteps; i += 1) {
    const u = i / hgSteps;
    const v = u <= 0.5 ? u / 0.5 : (1 - u) / 0.5;
    const w = 6 + 34 * Math.sin(Math.PI * (0.16 + 0.84 * v));
    hgProfile.push([w, -60 + u * 120]);
  }
  const glassPts: Pt[] = [...hgProfile.map(([w, y]) => [-w, y] as Pt), ...hgProfile.slice().reverse().map(([w, y]) => [w, y] as Pt)];
  // 玻璃瓶体：纵向渐变 + 描边内的高光细线
  hg.poly(flatten(glassPts)).fill(makeVerticalFill([
    [0, mixColor(COLORS.void, ice, 0.34), 0.88],
    [0.5, mixColor(COLORS.void, ice, 0.2), 0.82],
    [1, mixColor(COLORS.void, iceBlue, 0.32), 0.88],
  ], 48));
  hg.poly(flatten(glassPts)).stroke({ width: 2.2, color: ice, alpha: 0.82, join: 'round' });
  hg.poly(flatten(glassPts)).stroke({ width: 0.9, color: 0xffffff, alpha: 0.25, join: 'round' });
  // 上半沙漏的漏斗沙面与下半沙堆
  const sandTop: Pt[] = [];
  for (let i = 7; i <= 10; i += 1) sandTop.push([-hgProfile[i][0] + 2, hgProfile[i][1]]);
  for (let i = 10; i >= 7; i -= 1) sandTop.push([hgProfile[i][0] - 2, hgProfile[i][1]]);
  hg.poly(flatten(sandTop)).fill({ color: sand, alpha: 0.72 });
  hg.ellipse(0, hgProfile[7][1], hgProfile[7][0] - 4, 3.4).fill({ color: 0xffffff, alpha: 0.26 });
  const sandBottom: Pt[] = [];
  for (let i = 14; i <= 20; i += 1) sandBottom.push([-hgProfile[i][0] + 2, hgProfile[i][1]]);
  for (let i = 20; i >= 14; i -= 1) sandBottom.push([hgProfile[i][0] - 2, hgProfile[i][1]]);
  hg.poly(flatten(sandBottom)).fill({ color: sand, alpha: 0.88 });
  hg.ellipse(0, 25, 31, 5).fill({ color: sand, alpha: 0.92 });
  hg.moveTo(-28, -48).lineTo(-33, -24).stroke({ width: 2.2, color: 0xffffff, alpha: 0.28, cap: 'round' });
  hg.moveTo(27, 38).lineTo(30, 52).stroke({ width: 2, color: 0xffffff, alpha: 0.22, cap: 'round' });
  hourglass.addChild(hg);
  emblem.addChild(hourglass);
  animators.push((time) => {
    hourglass.position.set(hgBaseX + Math.sin(time * 0.7 + 0.3) * 2, hgBaseY + Math.sin(time * 1.2 + 0.4) * 3);
    hourglass.rotation = Math.sin(time * 0.8) * 0.012;
  });
  const sandDots: Array<{ node: Graphics; phase: number }> = [];
  for (let i = 0; i < 4; i += 1) {
    const dot = new Graphics();
    dot.circle(0, 0, 1.8 + (i % 2) * 0.5).fill({ color: sand, alpha: 0.95 });
    hourglass.addChild(dot);
    sandDots.push({ node: dot, phase: i / 4 });
  }
  animators.push((time) => {
    for (const item of sandDots) {
      const k = (((time * 1.15 + item.phase) % 1) + 1) % 1;
      item.node.position.set(Math.sin(time * 5 + item.phase * 7) * 1.6, 2 + k * 28);
      item.node.alpha = 0.9 - k * 0.25;
    }
  });

  // 空投补给箱与降落伞
  const dropGlow = makeGlow(118, 104, ice, 0.38, 5);
  dropGlow.position.set(1198, 486);
  emblem.addChild(dropGlow);
  animators.push(pulseNode(dropGlow, 1, 0.07, 1.3, 0.5));

  const drop = new Container();
  const dropBaseX = 1198;
  const dropBaseY = 486;
  drop.position.set(dropBaseX, dropBaseY);
  const dg2 = new Graphics();
  // 伞绳
  const cordPairs: Array<[number, number, number, number]> = [[-66, -88, -33, -25], [-25, -84, -13, -25], [25, -84, 13, -25], [66, -88, 33, -25]];
  for (const [x1, y1, x2, y2] of cordPairs) dg2.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: 1.5, color: iceBright, alpha: 0.6, cap: 'round' });
  // 伞面五片拼色
  const goreColors = [ice, mixColor(ice, COLORS.bone, 0.55), danger, mixColor(ice, COLORS.bone, 0.55), ice];
  for (let i = 0; i < 5; i += 1) {
    const a0 = Math.PI + (i / 5) * Math.PI;
    const a1 = a0 + Math.PI / 5;
    const pts: Pt[] = [[0, -82]];
    for (let s = 0; s <= 6; s += 1) {
      const a = a0 + ((a1 - a0) * s) / 6;
      pts.push([Math.cos(a) * 82, -82 + Math.sin(a) * 62]);
    }
    dg2.poly(flatten(pts)).fill({ color: goreColors[i], alpha: 0.9 });
    dg2.poly(flatten(pts)).stroke({ width: 1.2, color: mixColor(COLORS.void, COLORS.panel, 0.4), alpha: 0.5, join: 'round' });
  }
  dg2.circle(0, -146, 6).fill(gold);
  dg2.circle(0, -146, 3).fill(goldBright);
  // 木箱
  dg2.roundRect(-38, -25, 76, 54, 5).fill(mixColor(COLORS.panelLift, COLORS.void, 0.22));
  dg2.roundRect(-38, -25, 76, 54, 5).stroke({ width: 2.4, color: ice, alpha: 0.86 });
  dg2.roundRect(-32, -19, 64, 42, 3).stroke({ width: 1.2, color: gold, alpha: 0.55 });
  dg2.rect(-38, -5, 76, 6).fill({ color: goldDim, alpha: 0.85 });
  dg2.rect(-4, -25, 8, 54).fill({ color: goldDim, alpha: 0.85 });
  dg2.rect(-13, -3, 26, 10).fill(goldBright);
  dg2.rect(-5, -10, 10, 24).fill(goldBright);
  dg2.roundRect(-41, -28, 13, 13, 3).fill(mixColor(ice, COLORS.panel, 0.35));
  dg2.roundRect(28, -28, 13, 13, 3).fill(mixColor(ice, COLORS.panel, 0.35));
  dg2.roundRect(-41, 13, 13, 13, 3).fill(mixColor(ice, COLORS.panel, 0.35));
  dg2.roundRect(28, 13, 13, 13, 3).fill(mixColor(ice, COLORS.panel, 0.35));
  drop.addChild(dg2);
  emblem.addChild(drop);
  animators.push((time) => {
    drop.position.set(dropBaseX + Math.sin(time * 0.6 + 0.4) * 5, dropBaseY + Math.sin(time * 1.1 + 0.6) * 8);
    drop.rotation = Math.sin(time * 0.9 + 0.3) * 0.035;
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(97);
  for (let i = 0; i < 6; i += 1) {
    const node = makeMote(i % 2 === 0 ? iceBright : COLORS.bone, 1.8 + rnd() * 1.6, 0.6, false);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 840 + rnd() * 480,
      y0: 210 + rnd() * 210,
      dx: -26 + rnd() * 60,
      dy: 70 + rnd() * 50,
      life: 5 + rnd() * 2.6,
      phase: spreadPhase(i, 6),
      alpha: 0.55,
      spin: 0.4,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 8. escort 灵火护送：夜路蜿蜒，灯笼车上的大团灵火、拖曳火星与持矛守护者剪影。
function buildEscortScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const emberHot = COLORS.emberHot;
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const ice = COLORS.ice;
  const bone = COLORS.bone;
  const violet = COLORS.violet;
  const goldSand = mixColor(goldBright, ice, 0.18);
  const roadLight = mixColor(COLORS.panel, ember, 0.16);
  const wood = mixColor(COLORS.panel, ember, 0.13);
  const woodDark = mixColor(COLORS.void, COLORS.panel, 0.4);
  const baseTint = mixColor(COLORS.blue, COLORS.violetDeep, 0.38);

  // 背景：夜空、新月、丘陵与蜿蜒发光道路
  backdrop.addChild(createBackdropBase(baseTint, 0.26));
  const dust = new Graphics();
  addStarDust(dust, 86, ice, 0.12, 101, 0, 60, W, H - 110, 1.8);
  addStarDust(dust, 26, goldBright, 0.14, 103, 0, 50, W, 520, 2.4);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'left');
  const moonGlow = makeGlow(110, 110, goldBright, 0.24, 5);
  moonGlow.position.set(1285, 225);
  backdrop.addChild(moonGlow);
  const moon = new Graphics();
  moon.circle(1285, 225, 39).fill({ color: mixColor(goldBright, bone, 0.45), alpha: 0.88 });
  moon.circle(1285, 225, 49).stroke({ width: 1.4, color: goldBright, alpha: 0.35 });
  moon.circle(1285, 225, 60).stroke({ width: 1, color: gold, alpha: 0.18 });
  moon.circle(1300, 214, 33).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.42), alpha: 0.96 });
  backdrop.addChild(moon);

  const hills = new Graphics();
  hills.poly(flatten([[760, 742], [850, 660], [955, 694], [1040, 622], [1130, 678], [1230, 618], [1330, 668], [1440, 630], [1440, 810], [760, 810]])).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.32), alpha: 0.92 });
  hills.poly(flatten([[1040, 622], [1070, 662], [1052, 688], [1022, 670]])).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.48), alpha: 0.7 });
  hills.poly(flatten([[1230, 618], [1260, 656], [1240, 684], [1210, 662]])).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.48), alpha: 0.7 });
  hills.ellipse(1100, 730, 330, 44).fill({ color: mixColor(COLORS.void, violet, 0.35), alpha: 0.26 });
  backdrop.addChild(hills);

  const roadPts: Pt[] = [[788, 728], [880, 650], [1010, 618], [1120, 566], [1178, 478], [1218, 388], [1284, 318], [1372, 276]];
  const road = sampleCurve(roadPts, 14);
  const roadG = new Graphics();
  tracePolyline(roadG, road);
  roadG.stroke({ width: 96, color: mixColor(COLORS.void, COLORS.violetDeep, 0.3), alpha: 0.86, cap: 'round', join: 'round' });
  tracePolyline(roadG, road);
  roadG.stroke({ width: 84, color: roadLight, alpha: 0.58, cap: 'round', join: 'round' });
  for (let i = 2; i < road.length - 2; i += 4) {
    roadG.moveTo(road[i][0], road[i][1]).lineTo(road[i + 1][0], road[i + 1][1]).stroke({ width: 3, color: goldSand, alpha: 0.38, cap: 'round' });
  }
  backdrop.addChild(roadG);
  const roadGlowSpecs: Array<[number, number]> = [[900, 642], [1075, 596], [1216, 408]];
  for (const [gx, gy] of roadGlowSpecs) {
    const gl = makeGlow(118, 26, ember, 0.26, 4);
    gl.position.set(gx, gy);
    backdrop.addChild(gl);
  }
  const lanterns: Pt[] = [[864, 622], [1152, 514], [1284, 320]];
  const lanternG = new Graphics();
  for (const [lx, ly] of lanterns) {
    lanternG.moveTo(lx, ly + 36).lineTo(lx, ly - 2).stroke({ width: 3.2, color: goldDim, alpha: 0.85, cap: 'round' });
    lanternG.circle(lx, ly - 8, 14).fill({ color: ember, alpha: 0.18 });
    lanternG.roundRect(lx - 7, ly - 16, 14, 16, 4).fill(mixColor(COLORS.void, COLORS.panel, 0.35));
    lanternG.roundRect(lx - 7, ly - 16, 14, 16, 4).stroke({ width: 1.6, color: gold, alpha: 0.85 });
    lanternG.ellipse(lx, ly - 8, 4, 6).fill(emberHot);
  }
  backdrop.addChild(lanternG);
  for (const [lx, ly] of lanterns) {
    const gl = makeGlow(42, 42, ember, 0.35, 4);
    gl.position.set(lx, ly - 8);
    backdrop.addChild(gl);
  }

  // 徽记：灵火、灯笼车、车轮、守护者与尾焰火星
  const glow = makeGlow(175, 155, ember, 0.64, 6);
  glow.position.set(1060, 382);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.055, 2.1));

  const shadow = new Graphics();
  shadow.ellipse(1060, 604, 98, 17).fill({ color: mixColor(COLORS.void, 0x000000, 0.35), alpha: 0.55 });
  emblem.addChild(shadow);

  // 车轮
  const wheelSpecs: Array<{ x: number; y: number }> = [{ x: 1016, y: 576 }, { x: 1104, y: 576 }];
  const wheels: Container[] = [];
  for (const spec of wheelSpecs) {
    const wheel = new Container();
    wheel.position.set(spec.x, spec.y);
    const wg = new Graphics();
    wg.circle(0, 0, 27).fill(mixColor(COLORS.void, woodDark, 0.5));
    wg.circle(0, 0, 27).stroke({ width: 5, color: goldDim, alpha: 0.95 });
    wg.circle(0, 0, 19).stroke({ width: 2, color: emberBright, alpha: 0.55 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      wg.moveTo(Math.cos(a) * 6, Math.sin(a) * 6).lineTo(Math.cos(a) * 23, Math.sin(a) * 23).stroke({ width: 2.4, color: gold, alpha: 0.72, cap: 'round' });
    }
    wg.circle(0, 0, 6).fill(gold);
    wg.circle(0, 0, 2.4).fill(COLORS.void);
    wheel.addChild(wg);
    emblem.addChild(wheel);
    wheels.push(wheel);
  }
  animators.push(spinNode(wheels[0], 1.35));
  animators.push(spinNode(wheels[1], 1.35));

  // 守护者剪影（持矛）
  const guardian = new Container();
  guardian.position.set(912, 592);
  const gg = new Graphics();
  const guardDark = mixColor(COLORS.void, COLORS.violetDeep, 0.35);
  gg.poly([-27, 0, -24, -54, -14, -78, 12, -80, 27, -56, 33, 0]).fill(guardDark);
  gg.poly([-27, 0, -24, -54, -14, -78, 12, -80, 27, -56, 33, 0]).stroke({ width: 1.6, color: emberBright, alpha: 0.42, join: 'round' });
  gg.poly([-16, -72, -12, -94, 2, -106, 16, -94, 20, -72, 4, -82]).fill(guardDark);
  gg.circle(2, -88, 12).fill(guardDark);
  gg.moveTo(29, 4).lineTo(39, -134).stroke({ width: 3.6, color: goldDim, alpha: 0.92, cap: 'round' });
  gg.poly([39, -150, 47, -130, 39, -122, 31, -130]).fill(gold);
  gg.circle(2, -89, 1.8).fill(emberHot);
  gg.moveTo(-17, -52).lineTo(-10, -45).stroke({ width: 1.8, color: emberBright, alpha: 0.5, cap: 'round' });
  guardian.addChild(gg);
  emblem.addChild(guardian);
  animators.push((time) => {
    guardian.rotation = Math.sin(time * 1.2 + 0.8) * 0.02;
  });

  // 灯笼车车身
  const cart = new Graphics();
  cart.roundRect(986, 500, 148, 76, 9).fill(wood);
  cart.roundRect(986, 500, 148, 76, 9).stroke({ width: 2.4, color: gold, alpha: 0.72 });
  cart.roundRect(982, 490, 156, 12, 5).fill(mixColor(COLORS.panelLift, gold, 0.22));
  cart.roundRect(982, 490, 156, 12, 5).stroke({ width: 1.6, color: goldBright, alpha: 0.65 });
  cart.rect(990, 568, 140, 8).fill({ color: goldDim, alpha: 0.85 });
  for (let i = 0; i < 3; i += 1) {
    const px = 1001 + i * 42;
    cart.roundRect(px, 526, 34, 32, 4).fill({ color: mixColor(COLORS.void, ember, 0.42), alpha: 0.82 });
    cart.roundRect(px, 526, 34, 32, 4).stroke({ width: 1.6, color: goldBright, alpha: 0.78 });
    cart.moveTo(px + 11, 527).lineTo(px + 15, 557).stroke({ width: 1, color: gold, alpha: 0.5 });
    cart.moveTo(px + 23, 527).lineTo(px + 19, 557).stroke({ width: 1, color: gold, alpha: 0.5 });
    cart.moveTo(px + 1, 542).lineTo(px + 33, 542).stroke({ width: 1, color: gold, alpha: 0.5 });
  }
  cart.circle(996, 512, 3).fill(goldBright);
  cart.circle(1124, 512, 3).fill(goldBright);
  // 火盆
  cart.moveTo(1036, 491).lineTo(1030, 476).lineTo(1090, 476).lineTo(1084, 491).stroke({ width: 3, color: goldDim, alpha: 0.85, join: 'round' });
  cart.poly([1024, 466, 1096, 466, 1082, 486, 1038, 486]).fill(mixColor(goldDim, ember, 0.35));
  cart.poly([1024, 466, 1096, 466, 1082, 486, 1038, 486]).stroke({ width: 2, color: goldBright, alpha: 0.85, join: 'round' });
  cart.ellipse(1060, 466, 36, 7).fill({ color: emberBright, alpha: 0.55 });
  emblem.addChild(cart);

  // 灵火：外、中、内、焰心四层，逐层错相摇曳
  const flamePoints = (height: number, width: number): Pt[] => {
    const w = width;
    const h = height;
    const left1 = quadPoints([-w * 0.46, 0], [-w * 0.9, -h * 0.46], [-w * 0.22, -h * 0.72], 8);
    const left2 = quadPoints([-w * 0.22, -h * 0.72], [-w * 0.1, -h * 0.9], [0, -h], 6);
    const right2 = quadPoints([0, -h], [w * 0.14, -h * 0.88], [w * 0.24, -h * 0.7], 6);
    const right1 = quadPoints([w * 0.24, -h * 0.7], [w * 0.82, -h * 0.44], [w * 0.46, 0], 8);
    return [...left1, ...left2.slice(1), ...right2.slice(1), ...right1.slice(1)];
  };
  const flameBaseX = 1060;
  const flameBaseY = 464;
  const flameSpecs: Array<{ height: number; width: number; color: number; alpha: number; sx: number; sy: number; rot: number; phase: number }> = [
    { height: 156, width: 108, color: ember, alpha: 0.62, sx: 4.7, sy: 4.1, rot: 2.3, phase: 0 },
    { height: 120, width: 70, color: emberBright, alpha: 0.9, sx: 5.3, sy: 4.9, rot: 2.8, phase: 0.8 },
    { height: 86, width: 44, color: goldBright, alpha: 0.95, sx: 6.1, sy: 5.7, rot: 3.2, phase: 1.5 },
    { height: 46, width: 22, color: mixColor(COLORS.bone, 0xffffff, 0.45), alpha: 0.95, sx: 7.1, sy: 6.4, rot: 3.8, phase: 2.1 },
  ];
  const flameLayers: Container[] = [];
  for (const spec of flameSpecs) {
    const layer = new Container();
    layer.position.set(flameBaseX, flameBaseY);
    const fg = new Graphics();
    fg.poly(flatten(flamePoints(spec.height, spec.width))).fill({ color: spec.color, alpha: spec.alpha });
    layer.addChild(fg);
    emblem.addChild(layer);
    flameLayers.push(layer);
    animators.push((time) => {
      layer.rotation = Math.sin(time * spec.rot + spec.phase) * 0.06 + Math.sin(time * 0.9 + spec.phase) * 0.025;
      layer.scale.set(1 + 0.055 * Math.sin(time * spec.sx + spec.phase), 1 + 0.085 * Math.sin(time * spec.sy + spec.phase + 0.6));
      layer.position.y = flameBaseY + Math.sin(time * 1.6 + spec.phase * 0.3) * 2;
    });
  }

  // 车后拖曳火星
  const motes: DriftSpec[] = [];
  const rnd = seeded(107);
  for (let i = 0; i < 10; i += 1) {
    const node = makeMote(i % 3 === 0 ? goldBright : i % 3 === 1 ? emberBright : emberHot, 2 + rnd() * 2.2, 0.9, i % 4 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 1000 + rnd() * 95,
      y0: 470 + rnd() * 110,
      dx: -(140 + rnd() * 100),
      dy: 36 + rnd() * 90,
      life: 2.4 + rnd() * 1.8,
      phase: spreadPhase(i, 10),
      alpha: 0.88,
      spin: 0.8,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 9. capture 据点争夺：A/B/C 三处占领圈、进度环、扫描扇面与飘动据点旗。
function buildCaptureScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const clusterX = 1070;
  const clusterY = 430;
  const teal = COLORS.teal;
  const ice = COLORS.ice;
  const violet = COLORS.violet;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.4);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const cyan = mixColor(teal, ice, 0.42);
  const cyanBright = mixColor(cyan, 0xffffff, 0.48);
  const lavender = mixColor(ice, violet, 0.42);
  const lavenderBright = mixColor(lavender, 0xffffff, 0.5);
  const baseTint = mixColor(COLORS.violetDeep, teal, 0.45);

  // 背景：紫青战场、巨大淡环阵地与能量尘埃
  backdrop.addChild(createBackdropBase(baseTint, 0.28));
  const dust = new Graphics();
  addStarDust(dust, 70, ice, 0.1, 109, 0, 70, W, H - 70, 1.6);
  backdrop.addChild(dust);
  const field = new Graphics();
  field.circle(clusterX, clusterY, 342).stroke({ width: 2, color: teal, alpha: 0.08 });
  field.circle(clusterX, clusterY, 294).stroke({ width: 1.4, color: violet, alpha: 0.12 });
  field.circle(clusterX, clusterY, 236).stroke({ width: 1, color: ice, alpha: 0.08 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU + 0.2;
    field.moveTo(clusterX + Math.cos(a) * 90, clusterY + Math.sin(a) * 90).lineTo(clusterX + Math.cos(a) * 390, clusterY + Math.sin(a) * 390).stroke({ width: 1, color: i % 2 === 0 ? teal : violet, alpha: 0.055 });
  }
  backdrop.addChild(field);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(350, 300, mixColor(teal, violet, 0.45), 0.3, 5);
  bgGlow.position.set(clusterX, clusterY);
  backdrop.addChild(bgGlow);
  const fog = new Graphics();
  fog.ellipse(1080, 690, 330, 60).fill({ color: mixColor(COLORS.void, teal, 0.25), alpha: 0.26 });
  fog.ellipse(900, 250, 190, 80).fill({ color: mixColor(COLORS.void, violet, 0.4), alpha: 0.22 });
  backdrop.addChild(fog);

  // 徽记：三角形连接线、三处据点与飘旗
  const glow = makeGlow(280, 270, mixColor(cyan, violet, 0.35), 0.42, 5);
  glow.position.set(clusterX, clusterY);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.05, 1.25));

  const zoneSpecs: Array<{
    id: string; x: number; y: number; r: number; color: number; bright: number; ratio: number; sweep: number; phase: number;
  }> = [
    { id: 'A', x: 960, y: 320, r: 88, color: cyan, bright: cyanBright, ratio: 0.68, sweep: 0.9, phase: 0.2 },
    { id: 'B', x: 1210, y: 390, r: 98, color: violet, bright: violetBright, ratio: 0.46, sweep: -0.72, phase: 1.5 },
    { id: 'C', x: 1050, y: 552, r: 92, color: lavender, bright: lavenderBright, ratio: 0.82, sweep: 1.1, phase: 2.7 },
  ];

  for (const spec of zoneSpecs) {
    const aura = makeGlow(spec.r + 36, spec.r + 36, spec.color, 0.24, 4);
    aura.position.set(spec.x, spec.y);
    emblem.addChild(aura);
  }

  const links = new Graphics();
  const pairLinks: Array<[number, number]> = [[0, 1], [1, 2], [2, 0]];
  for (const [i, j] of pairLinks) {
    const a = zoneSpecs[i];
    const b = zoneSpecs[j];
    links.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 2, color: gold, alpha: 0.2 });
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    links.poly([mx, my - 7, mx + 5, my, mx, my + 7, mx - 5, my]).fill({ color: goldBright, alpha: 0.65 });
    links.circle(mx, my, 12).stroke({ width: 1.2, color: ice, alpha: 0.28 });
  }
  emblem.addChild(links);

  zoneSpecs.forEach((spec) => {
    const R = spec.r;
    const zone = new Container();
    zone.position.set(spec.x, spec.y);
    const g = new Graphics();
    const poleX = R + 28;
    const poleTop = -R * 0.9;
    const poleBottom = R * 0.32;
    // 底盘、进度环、刻度与内环
    g.circle(0, 0, R + 8).fill({ color: mixColor(COLORS.void, 0x000000, 0.2), alpha: 0.5 });
    // 阵盘底色：中心亮、边缘暗的径向渐变，表现据点能量场
    g.circle(0, 0, R).fill(makeRadialFill([
      [0, spec.color, 0.34],
      [0.55, spec.color, 0.2],
      [1, spec.color, 0.06],
    ], 0.5, 64));
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * TAU;
      g.moveTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78).lineTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9).stroke({ width: 1, color: spec.bright, alpha: i % 2 === 0 ? 0.22 : 0.12, cap: 'round' });
    }
    g.circle(0, 0, R).stroke({ width: 10, color: spec.color, alpha: 0.18 });
    // 左上方高光弧：模拟阵盘受光面的反光
    g.moveTo(Math.cos(-2.42) * R * 0.84, Math.sin(-2.42) * R * 0.84).arc(0, 0, R * 0.84, -2.42, -1.2).stroke({ width: 2.4, color: spec.bright, alpha: 0.34, cap: 'round' });
    const a0 = -Math.PI / 2;
    const a1 = a0 + TAU * spec.ratio;
    g.moveTo(Math.cos(a0) * R, Math.sin(a0) * R).arc(0, 0, R, a0, a1).stroke({ width: 8, color: spec.bright, alpha: 0.96, cap: 'round' });
    g.moveTo(Math.cos(a0) * R, Math.sin(a0) * R).arc(0, 0, R, a0, a1).stroke({ width: 2, color: 0xffffff, alpha: 0.4, cap: 'round' });
    const ex = Math.cos(a1) * R;
    const ey = Math.sin(a1) * R;
    g.circle(ex, ey, 16).fill(makeRadialFill([
      [0, spec.bright, 0.55],
      [0.6, spec.bright, 0.2],
      [1, spec.bright, 0],
    ], 0.5, 32));
    g.circle(ex, ey, 4.6).fill(spec.bright);
    g.circle(ex - 1.4, ey - 1.4, 1.6).fill({ color: 0xffffff, alpha: 0.8 });
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      const major = i % 3 === 0;
      g.moveTo(Math.cos(a) * (R + 11), Math.sin(a) * (R + 11)).lineTo(Math.cos(a) * (R + (major ? 18 : 15)), Math.sin(a) * (R + (major ? 18 : 15))).stroke({ width: major ? 2.4 : 1.4, color: spec.bright, alpha: major ? 0.6 : 0.36, cap: 'round' });
    }
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * TAU + 0.08;
      g.circle(Math.cos(a) * (R + 25), Math.sin(a) * (R + 25), 1.7).fill({ color: spec.bright, alpha: 0.26 });
    }
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      g.moveTo(Math.cos(a) * R * 0.73, Math.sin(a) * R * 0.73).arc(0, 0, R * 0.73, a, a + 0.12).stroke({ width: 1.5, color: spec.color, alpha: 0.32, cap: 'round' });
    }
    g.circle(0, 0, R * 0.58).fill(makeRadialFill([
      [0, spec.color, 0.28],
      [0.6, mixColor(COLORS.void, spec.color, 0.12), 0.72],
      [1, mixColor(COLORS.void, spec.color, 0.08), 0.6],
    ], 0.5, 48));
    g.circle(0, 0, R * 0.58).stroke({ width: 1.4, color: spec.color, alpha: 0.5 });
    g.circle(0, 0, R * 0.58).stroke({ width: 0.8, color: spec.bright, alpha: 0.22 });
    // 旗杆（位于圈外右上方）
    g.moveTo(poleX, poleBottom).lineTo(poleX, poleTop).stroke({ width: 3.2, color: gold, alpha: 0.85, cap: 'round' });
    g.circle(poleX, poleBottom, 5).fill(gold);
    g.circle(poleX, poleBottom, 5).stroke({ width: 1.2, color: COLORS.void, alpha: 0.5 });
    zone.addChild(g);

    const sweep = new Container();
    const sg = new Graphics();
    sg.poly(sectorPoints(0, 0, R * 0.58, R - 14, 0, 0.72, 10)).fill({ color: spec.bright, alpha: 0.11 });
    sg.poly(sectorPoints(0, 0, R * 0.58, R - 14, 0.6, 0.72, 4)).fill({ color: spec.bright, alpha: 0.2 });
    sg.moveTo(Math.cos(0.72) * R * 0.58, Math.sin(0.72) * R * 0.58).lineTo(Math.cos(0.72) * (R - 12), Math.sin(0.72) * (R - 12)).stroke({ width: 2.4, color: spec.bright, alpha: 0.58, cap: 'round' });
    sweep.addChild(sg);
    zone.addChild(sweep);

    const badge = new Graphics();
    badge.circle(0, 0, R * 0.4).fill(makeRadialFill([
      [0, spec.color, 0.46],
      [0.55, mixColor(COLORS.void, spec.color, 0.26), 0.9],
      [1, mixColor(COLORS.void, spec.color, 0.12), 0.92],
    ], 0.5, 48));
    badge.circle(0, 0, R * 0.4).stroke({ width: 2.2, color: spec.color, alpha: 0.8 });
    badge.circle(0, 0, R * 0.4).stroke({ width: 1, color: spec.bright, alpha: 0.5 });
    badge.circle(0, 0, R * 0.33).stroke({ width: 1, color: spec.bright, alpha: 0.36 });
    badge.moveTo(Math.cos(-2.4) * R * 0.36, Math.sin(-2.4) * R * 0.36).arc(0, 0, R * 0.36, -2.4, -1.35).stroke({ width: 1.6, color: spec.bright, alpha: 0.42, cap: 'round' });
    badge.poly([0, -R * 0.5 - 5, 5, -R * 0.5, 0, -R * 0.5 + 5, -5, -R * 0.5]).fill({ color: goldBright, alpha: 0.85 });
    zone.addChild(badge);
    zone.addChild(sceneText(spec.id, 0, 2, R * 0.52, spec.bright, { font: 'num', weight: 'bold', stroke: COLORS.void, strokeWidth: 5 }));

    const flag = new Container();
    flag.position.set(poleX, poleTop);
    const fg = new Graphics();
    fg.poly([0, 0, 48, 10, 34, 18, 48, 28, 0, 26]).fill(spec.color);
    fg.poly([0, 0, 48, 10, 34, 18, 48, 28, 0, 26]).stroke({ width: 1.6, color: spec.bright, alpha: 0.9, join: 'round' });
    fg.poly(flatten(starPoints(14, 13, 7, 2.6, 4))).fill({ color: goldBright, alpha: 0.9 });
    flag.addChild(fg);
    zone.addChild(flag);
    emblem.addChild(zone);

    animators.push((time) => {
      zone.position.set(spec.x + Math.sin(time * 0.9 + spec.phase) * 2, spec.y + Math.sin(time * 1.2 + spec.phase) * 5);
      const s = 1 + Math.sin(time * 1.5 + spec.phase) * 0.022;
      zone.scale.set(s);
    });
    animators.push((time) => {
      sweep.rotation = time * spec.sweep + spec.phase;
    });
    animators.push((time) => {
      flag.rotation = Math.sin(time * 2.7 + spec.phase) * 0.11;
    });
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(113);
  for (let i = 0; i < 6; i += 1) {
    const node = makeMote(i % 2 === 0 ? cyanBright : violetBright, 2 + rnd() * 1.8, 0.7, i % 3 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 900 + rnd() * 330,
      y0: 590 + rnd() * 70,
      dx: (rnd() - 0.5) * 50,
      dy: -(80 + rnd() * 70),
      life: 3.6 + rnd() * 2.2,
      phase: spreadPhase(i, 6),
      alpha: 0.7,
      spin: 0.4,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 10. gate 命运之门：金、青、紫三扇高耸尖拱门扉，门内财宝、圣杯与新月旋涡。
function buildGateScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const cyan = mixColor(COLORS.teal, COLORS.ice, 0.42);
  const cyanBright = mixColor(cyan, 0xffffff, 0.45);
  const violet = COLORS.violet;
  const violetBright = mixColor(violet, 0xffffff, 0.42);
  const baseTint = mixColor(COLORS.violetDeep, gold, 0.2);

  // 背景：紫金宇宙、星盘圆环与两侧方尖碑
  backdrop.addChild(createBackdropBase(baseTint, 0.27));
  const dust = new Graphics();
  addStarDust(dust, 92, COLORS.bone, 0.12, 127, 0, 50, W, H - 60, 1.9);
  addStarDust(dust, 30, goldBright, 0.14, 131, 0, 50, W, 560, 2.4);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'left');
  const bgGlow = makeGlow(330, 280, mixColor(gold, violet, 0.42), 0.28, 5);
  bgGlow.position.set(1070, 390);
  backdrop.addChild(bgGlow);

  const astrolabe = new Graphics();
  const ax = 1070;
  const ay = 396;
  astrolabe.circle(ax, ay, 302).stroke({ width: 2, color: gold, alpha: 0.16 });
  astrolabe.circle(ax, ay, 272).stroke({ width: 1.4, color: violet, alpha: 0.2 });
  astrolabe.circle(ax, ay, 236).stroke({ width: 1, color: cyan, alpha: 0.16 });
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * TAU;
    const major = i % 3 === 0;
    astrolabe.moveTo(ax + Math.cos(a) * (major ? 282 : 286), ay + Math.sin(a) * (major ? 282 : 286)).lineTo(ax + Math.cos(a) * 302, ay + Math.sin(a) * 302).stroke({ width: major ? 2.4 : 1.3, color: major ? goldBright : violetBright, alpha: major ? 0.45 : 0.28 });
  }
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * TAU + Math.PI / 6;
    astrolabe.moveTo(ax + Math.cos(a) * 236, ay + Math.sin(a) * 236).lineTo(ax + Math.cos(a + Math.PI) * 236, ay + Math.sin(a + Math.PI) * 236).stroke({ width: 1, color: gold, alpha: 0.12 });
  }
  astrolabe.poly(flatten(starPoints(ax, ay, 70, 28, 8, 0))).stroke({ width: 1.2, color: gold, alpha: 0.16 });
  backdrop.addChild(astrolabe);

  const obelisks = new Graphics();
  for (const side of [-1, 1]) {
    const bx = 828 + side * 242;
    obelisks.poly([bx - 14, 614, bx - 9, 300, bx, 262, bx + 9, 300, bx + 14, 614]).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.34), alpha: 0.84 });
    obelisks.poly([bx - 14, 614, bx - 9, 300, bx, 262, bx + 9, 300, bx + 14, 614]).stroke({ width: 1.4, color: gold, alpha: 0.35, join: 'round' });
    obelisks.circle(bx, 276, 5).fill({ color: side < 0 ? goldBright : violetBright, alpha: 0.8 });
    obelisks.moveTo(bx, 330).lineTo(bx, 560).stroke({ width: 1.2, color: side < 0 ? gold : violet, alpha: 0.35 });
  }
  backdrop.addChild(obelisks);
  const fog = new Graphics();
  fog.ellipse(1070, 672, 300, 54).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.42), alpha: 0.34 });
  fog.ellipse(900, 148, 190, 60).fill({ color: mixColor(COLORS.void, gold, 0.12), alpha: 0.2 });
  backdrop.addChild(fog);

  // 徽记：石台、三扇门扉、旋涡与门内意象
  const glow = makeGlow(300, 230, mixColor(gold, violet, 0.45), 0.3, 5);
  glow.position.set(1070, 380);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.045, 1.05));

  const platform = new Graphics();
  platform.ellipse(1070, 614, 268, 38).fill({ color: mixColor(COLORS.void, COLORS.panelLift, 0.55), alpha: 0.96 });
  platform.ellipse(1070, 614, 268, 38).stroke({ width: 2.4, color: gold, alpha: 0.46 });
  platform.ellipse(1070, 606, 230, 29).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.3), alpha: 0.84 });
  platform.ellipse(1070, 606, 230, 29).stroke({ width: 1.4, color: violetBright, alpha: 0.42 });
  for (let i = 0; i < 9; i += 1) {
    const a = 0.16 * Math.PI + (i / 8) * 0.68 * Math.PI;
    const px = 1070 + Math.cos(a) * 250;
    const py = 614 + Math.sin(a) * 34;
    platform.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: i % 2 === 0 ? gold : cyan, alpha: 0.6 });
  }
  emblem.addChild(platform);

  type GateKind = 'treasure' | 'chalice' | 'crescent';
  const doorSpecs: Array<{
    cx: number; baseY: number; halfW: number; height: number; color: number; bright: number; deep: number; kind: GateKind; speed: number; phase: number;
  }> = [
    { cx: 912, baseY: 584, halfW: 58, height: 338, color: gold, bright: goldBright, deep: mixColor(COLORS.void, gold, 0.2), kind: 'treasure', speed: 0.55, phase: 0.3 },
    { cx: 1070, baseY: 592, halfW: 68, height: 404, color: cyan, bright: cyanBright, deep: mixColor(COLORS.void, cyan, 0.2), kind: 'chalice', speed: -0.72, phase: 1.2 },
    { cx: 1228, baseY: 584, halfW: 58, height: 338, color: violet, bright: violetBright, deep: mixColor(COLORS.void, COLORS.violetDeep, 0.35), kind: 'crescent', speed: 0.65, phase: 2.4 },
  ];

  // 门前三色光池
  doorSpecs.forEach((spec) => {
    const pool = makeGlow(88, 24, spec.color, 0.6, 5);
    pool.position.set(spec.cx, spec.baseY + 12);
    emblem.addChild(pool);
    animators.push((time) => {
      pool.alpha = 0.75 + 0.22 * Math.sin(time * 1.5 + spec.phase);
      pool.scale.set(1 + 0.1 * Math.sin(time * 1.3 + spec.phase), 1);
    });
  });

  const moteSpecs: DriftSpec[] = [];
  doorSpecs.forEach((spec, doorIndex) => {
    const door = new Container();
    door.position.set(spec.cx, spec.baseY);
    const g = new Graphics();
    g.poly(flatten(archOutline(0, 4, spec.halfW + 8, spec.height + 12))).fill({ color: spec.bright, alpha: 0.09 });
    g.poly(flatten(archOutline(0, 0, spec.halfW, spec.height))).fill({ color: mixColor(COLORS.panel, COLORS.violetDeep, 0.34), alpha: 0.97 });
    g.poly(flatten(archOutline(0, 0, spec.halfW, spec.height))).stroke({ width: 3, color: spec.bright, alpha: 0.78, join: 'round' });
    g.poly(flatten(archOutline(0, -6, spec.halfW - 8, spec.height - 16))).stroke({ width: 1.4, color: spec.color, alpha: 0.55, join: 'round' });
    // 侧柱刻线与菱形符文
    for (const side of [-1, 1]) {
      const sx = side * (spec.halfW - 8);
      g.moveTo(sx, -14).lineTo(sx, -spec.height * 0.5).stroke({ width: 3, color: spec.color, alpha: 0.38, cap: 'round' });
      for (let i = 0; i < 3; i += 1) {
        const py = -spec.height * 0.22 - i * (spec.height * 0.16);
        g.poly([sx, py - 7, sx + 5, py, sx, py + 7, sx - 5, py]).fill({ color: spec.bright, alpha: 0.76 });
      }
    }
    // 底座
    g.roundRect(-spec.halfW - 9, -10, (spec.halfW + 9) * 2, 17, 5).fill(mixColor(COLORS.void, COLORS.panelLift, 0.55));
    g.roundRect(-spec.halfW - 9, -10, (spec.halfW + 9) * 2, 17, 5).stroke({ width: 1.8, color: gold, alpha: 0.68 });
    // 门楣星芒
    g.poly(flatten(starPoints(0, -spec.height + 14, 14, 5.5, 4))).fill(spec.bright);
    g.circle(0, -spec.height + 14, 4.5).fill(COLORS.bone);
    // 门内暗底与收缩拱
    g.poly(flatten(archOutline(0, -10, spec.halfW - 14, spec.height - 30))).fill({ color: spec.deep, alpha: 0.96 });
    g.poly(flatten(archOutline(0, -10, spec.halfW - 14, spec.height - 30))).stroke({ width: 2.2, color: spec.bright, alpha: 0.82, join: 'round' });
    g.poly(flatten(archOutline(0, -14, spec.halfW - 25, spec.height - 52))).fill({ color: mixColor(spec.deep, spec.color, 0.38), alpha: 0.68 });
    door.addChild(g);

    const portalY = -spec.height * 0.54;
    const swirl = new Container();
    swirl.position.set(0, portalY);
    const sg = new Graphics();
    // 门内光晕：比门洞更大的径向柔光，让旋涡像从门里透出光来
    sg.circle(0, 0, 108).fill(makeRadialFill([
      [0, spec.bright, 0.26],
      [0.5, spec.color, 0.12],
      [1, spec.color, 0],
    ], 0.5, 48));
    sg.circle(0, 0, 74).stroke({ width: 1.2, color: spec.bright, alpha: 0.3 });
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      sg.circle(Math.cos(a) * 74, Math.sin(a) * 74, 2).fill({ color: i % 3 === 0 ? COLORS.goldBright : spec.bright, alpha: 0.55 });
    }
    sg.circle(0, 0, 64).fill(makeRadialFill([
      [0, spec.color, 0.5],
      [0.6, mixColor(COLORS.void, spec.color, 0.32), 0.86],
      [1, mixColor(COLORS.void, spec.color, 0.2), 0.82],
    ], 0.5, 48));
    sg.circle(0, 0, 64).stroke({ width: 2, color: spec.bright, alpha: 0.62 });
    sg.circle(0, 0, 64).stroke({ width: 0.8, color: 0xffffff, alpha: 0.22 });
    sg.circle(0, 0, 48).stroke({ width: 1.6, color: spec.color, alpha: 0.52 });
    sg.circle(0, 0, 32).stroke({ width: 1.4, color: spec.bright, alpha: 0.42 });
    for (let i = 0; i < 3; i += 1) {
      const r = 58 - i * 13;
      const a0 = i * 2.15;
      sg.moveTo(Math.cos(a0) * r, Math.sin(a0) * r).arc(0, 0, r, a0, a0 + 2.3).stroke({ width: 3.4 - i * 0.5, color: i % 2 === 0 ? spec.bright : spec.color, alpha: 0.72, cap: 'round' });
    }
    sg.circle(0, 0, 18).fill(makeRadialFill([
      [0, COLORS.bone, 0.55],
      [0.55, spec.bright, 0.24],
      [1, spec.bright, 0],
    ], 0.5, 32));
    sg.circle(0, 0, 9).fill({ color: spec.bright, alpha: 0.95 });
    sg.circle(-2.6, -2.6, 2.6).fill({ color: 0xffffff, alpha: 0.85 });
    swirl.addChild(sg);
    door.addChild(swirl);
    animators.push(spinNode(swirl, spec.speed));

    const icon = new Container();
    icon.position.set(0, portalY);
    const ig = new Graphics();
    ig.circle(0, -4, 42).fill({ color: mixColor(COLORS.void, 0x000000, 0.28), alpha: 0.58 });
    if (spec.kind === 'treasure') {
      ig.poly(flatten(starPoints(0, -24, 30, 9, 4))).fill({ color: spec.bright, alpha: 0.96 });
      ig.poly(flatten(starPoints(0, -24, 15, 4.5, 4))).fill({ color: 0xffffff, alpha: 0.72 });
      for (const [px, py, r] of [[-23, 20, 13], [0, 29, 15], [23, 20, 13]] as Array<[number, number, number]>) {
        ig.circle(px, py, r).fill({ color: spec.color, alpha: 0.95 });
        ig.circle(px, py, r).stroke({ width: 2.2, color: spec.bright, alpha: 0.92 });
        ig.circle(px, py, r * 0.48).stroke({ width: 1.3, color: COLORS.void, alpha: 0.45 });
        ig.circle(px - r * 0.28, py - r * 0.3, r * 0.2).fill({ color: 0xffffff, alpha: 0.45 });
      }
    } else if (spec.kind === 'chalice') {
      ig.poly([-25, -32, 25, -32, 19, 0, 0, 14, -19, 0]).fill({ color: spec.bright, alpha: 0.92 });
      ig.poly([-12, -26, 12, -26, 8, -4, 0, 3, -8, -4]).fill({ color: 0xffffff, alpha: 0.42 });
      ig.roundRect(-4, 12, 8, 27, 3).fill(spec.color);
      ig.roundRect(-21, 36, 42, 9, 4).fill(spec.bright);
      ig.circle(0, 38, 4).fill(COLORS.bone);
      ig.poly(flatten(starPoints(0, -54, 14, 4.5, 4))).fill({ color: COLORS.bone, alpha: 0.95 });
      ig.circle(-34, -20, 3).fill({ color: spec.bright, alpha: 0.8 });
      ig.circle(33, 2, 2.4).fill({ color: spec.bright, alpha: 0.7 });
    } else {
      ig.circle(0, -12, 31).fill({ color: spec.bright, alpha: 0.95 });
      ig.circle(10, -18, 27).fill({ color: spec.deep, alpha: 0.98 });
      ig.poly(flatten(starPoints(11, 2, 10, 3.2, 4))).fill({ color: goldBright, alpha: 0.95 });
      ig.circle(-28, 14, 2.6).fill({ color: spec.bright, alpha: 0.8 });
      ig.circle(-16, 30, 2).fill({ color: spec.bright, alpha: 0.65 });
      ig.circle(28, 24, 2.2).fill({ color: spec.bright, alpha: 0.7 });
    }
    icon.addChild(ig);
    door.addChild(icon);
    animators.push((time) => {
      icon.position.y = portalY + Math.sin(time * 1.3 + spec.phase) * 5;
      const s = 1 + 0.03 * Math.sin(time * 1.7 + spec.phase);
      icon.scale.set(s);
    });

    emblem.addChild(door);

    // 每扇门两枚向上升腾的光尘
    for (let i = 0; i < 2; i += 1) {
      const idx = doorIndex * 2 + i;
      const node = makeMote(i === 0 ? spec.bright : spec.color, 2.3 + (idx % 3) * 0.5, 0.85, i === 0);
      emblem.addChild(node);
      const side = i === 0 ? -1 : 1;
      moteSpecs.push({
        node,
        x0: spec.cx + side * (12 + (idx % 4) * 9),
        y0: spec.baseY - 64 - (idx % 5) * 18,
        dx: side * 12,
        dy: -(110 + (idx % 4) * 24),
        life: 3.4 + (idx % 3) * 0.5,
        phase: spreadPhase(idx, 6),
        alpha: 0.85,
        spin: 0.5,
      });
    }
  });
  animators.push(driftAnim(moteSpecs));
  return { backdrop, emblem, animators };
}

// 11. bounty 悬赏猎人：两侧悬挂的通缉纸、准星，以及左右下方发光的战利品宝箱。
function buildBountyScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const crimson = COLORS.crimson;
  const crimsonDark = COLORS.crimsonDark;
  const ice = COLORS.ice;
  const bone = COLORS.bone;
  const paper = mixColor(gold, bone, 0.48);
  const ink = mixColor(COLORS.void, crimsonDark, 0.22);
  const stamp = mixColor(crimson, crimsonDark, 0.3);
  const baseTint = mixColor(ember, gold, 0.35);

  // 背景：黑琥珀色暗墙、木纹、两侧暖光与纸张纤维尘
  backdrop.addChild(createBackdropBase(baseTint, 0.16));
  const dust = new Graphics();
  addStarDust(dust, 72, goldBright, 0.1, 137, 0, 40, W, H - 40, 1.6);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'center');
  for (const [lx, ly] of [[80, 52], [1360, 52]] as Pt[]) {
    const lamp = makeGlow(190, 140, ember, 0.24, 4);
    lamp.position.set(lx, ly);
    backdrop.addChild(lamp);
  }
  const wall = new Graphics();
  for (const baseX of [30, 1090]) {
    for (let i = 0; i < 8; i += 1) {
      const x = baseX + i * 44;
      wall.moveTo(x, 96).lineTo(x, 744).stroke({ width: 1.4, color: goldDim, alpha: 0.1 });
      for (let j = 0; j < 6; j += 1) {
        const y = 120 + j * 104 + (i % 2 === 0 ? 0 : 30);
        wall.moveTo(x - 4, y).lineTo(x + 38, y).stroke({ width: 1, color: goldDim, alpha: 0.07 });
      }
    }
  }
  wall.moveTo(30, 110).lineTo(360, 110).stroke({ width: 2, color: goldDim, alpha: 0.22 });
  wall.moveTo(1080, 110).lineTo(1410, 110).stroke({ width: 2, color: goldDim, alpha: 0.22 });
  backdrop.addChild(wall);
  const cones = new Graphics();
  cones.poly(flatten([[30, -20], [110, -20], [392, 632], [224, 680]])).fill({ color: ember, alpha: 0.055 });
  cones.poly(flatten([[1410, -20], [1330, -20], [1048, 632], [1216, 680]])).fill({ color: gold, alpha: 0.05 });
  backdrop.addChild(cones);
  const glows = new Graphics();
  glows.ellipse(230, 656, 165, 86).fill({ color: mixColor(COLORS.void, gold, 0.2), alpha: 0.32 });
  glows.ellipse(1220, 656, 165, 86).fill({ color: mixColor(COLORS.void, gold, 0.2), alpha: 0.32 });
  backdrop.addChild(glows);

  // 徽记：六张悬赏令、两枚准星、宝箱与浮起的金币
  const posterSpecs: Array<{ x: number; y: number; w: number; h: number; rot: number; kind: 'hood' | 'horn' | 'mask'; tone: number; phase: number }> = [
    { x: 152, y: 286, w: 138, h: 182, rot: -0.11, kind: 'hood', tone: 0.02, phase: 0.2 },
    { x: 260, y: 466, w: 154, h: 200, rot: 0.09, kind: 'horn', tone: 0.08, phase: 1.1 },
    { x: 114, y: 592, w: 128, h: 164, rot: 0.06, kind: 'mask', tone: 0.0, phase: 2.2 },
    { x: 1252, y: 272, w: 144, h: 188, rot: 0.1, kind: 'horn', tone: 0.04, phase: 0.7 },
    { x: 1174, y: 462, w: 152, h: 194, rot: -0.08, kind: 'hood', tone: 0.09, phase: 1.7 },
    { x: 1308, y: 600, w: 130, h: 168, rot: -0.1, kind: 'mask', tone: 0.03, phase: 2.8 },
  ];
  posterSpecs.forEach((spec) => {
    const paperTone = mixColor(paper, spec.tone > 0.05 ? bone : emberBright, spec.tone);
    const poster = makeWantedPoster(spec.w, spec.h, spec.kind, paperTone, ink, stamp, gold);
    poster.position.set(spec.x, spec.y);
    poster.rotation = spec.rot;
    emblem.addChild(poster);
    animators.push((time) => {
      poster.rotation = spec.rot + Math.sin(time * 0.75 + spec.phase) * 0.014;
      poster.position.y = spec.y + Math.sin(time * 1.1 + spec.phase) * 2.6;
    });
  });

  const crossA = makeCrosshair(48, gold);
  crossA.position.set(318, 244);
  emblem.addChild(crossA);
  animators.push(spinNode(crossA, 0.35, 0.2));
  const crossB = makeCrosshair(42, mixColor(gold, ice, 0.28));
  crossB.position.set(1114, 320);
  emblem.addChild(crossB);
  animators.push(spinNode(crossB, -0.28, 0.6));

  // 宝箱：静态箱体 + 呼吸的箱内暖光
  const makeChest = (): Container => {
    const c = new Container();
    const g = new Graphics();
    const chestWood = mixColor(COLORS.crimsonDark, COLORS.void, 0.42);
    const chestWoodLight = mixColor(COLORS.crimsonDark, ember, 0.1);
    g.ellipse(0, 6, 68, 15).fill({ color: 0x000000, alpha: 0.42 });
    // 箱盖（向后打开）与内衬
    g.poly([-57, -46, -50, -82, 0, -94, 50, -82, 57, -46]).fill(chestWoodLight);
    g.poly([-57, -46, -50, -82, 0, -94, 50, -82, 57, -46]).stroke({ width: 2.2, color: gold, alpha: 0.8, join: 'round' });
    g.poly([-45, -52, -40, -78, 0, -86, 40, -78, 45, -52]).fill({ color: goldDim, alpha: 0.7 });
    // 向上溢出的微光
    g.poly([-34, -48, 0, -132, 34, -48]).fill({ color: goldBright, alpha: 0.08 });
    g.poly([-18, -48, 0, -108, 18, -48]).fill({ color: goldBright, alpha: 0.1 });
    // 箱内金币与金币堆
    g.ellipse(0, -44, 48, 11).fill({ color: mixColor(COLORS.void, gold, 0.36), alpha: 0.9 });
    for (const [cx, cy, r] of [[-24, -50, 8], [-7, -57, 10], [12, -54, 9], [27, -48, 7]] as Array<[number, number, number]>) {
      g.circle(cx, cy, r).fill(gold);
      g.circle(cx, cy, r).stroke({ width: 1.4, color: goldBright, alpha: 0.9 });
      g.circle(cx - r * 0.25, cy - r * 0.25, r * 0.25).fill({ color: 0xffffff, alpha: 0.45 });
    }
    // 箱体
    g.roundRect(-54, -46, 108, 50, 6).fill(chestWood);
    g.roundRect(-54, -46, 108, 50, 6).stroke({ width: 2.4, color: gold, alpha: 0.84 });
    for (const x of [-34, 0, 34]) {
      g.rect(x - 4, -46, 8, 50).fill({ color: goldDim, alpha: 0.85 });
    }
    g.rect(-54, -10, 108, 5).fill({ color: goldDim, alpha: 0.7 });
    for (const x of [-45, 37]) {
      g.roundRect(x, -44, 8, 46, 2).fill({ color: gold, alpha: 0.7 });
    }
    g.roundRect(-9, -30, 18, 16, 3).fill(gold);
    g.circle(0, -23, 3.4).fill(mixColor(COLORS.void, 0x000000, 0.25));
    g.rect(0, -23, 2, 7).fill(mixColor(COLORS.void, 0x000000, 0.25));
    // 散落金币
    for (const [cx, cy, r] of [[-66, 2, 6], [-52, 11, 5], [58, 6, 6], [70, 0, 4.5], [46, 12, 4.5]] as Array<[number, number, number]>) {
      g.circle(cx, cy, r).fill(gold);
      g.circle(cx, cy, r).stroke({ width: 1.2, color: goldBright, alpha: 0.8 });
    }
    c.addChild(g);
    return c;
  };

  const chestSpecs: Array<{ x: number; y: number; scale: number; phase: number }> = [
    { x: 228, y: 676, scale: 1, phase: 0.4 },
    { x: 1222, y: 676, scale: 0.92, phase: 1.7 },
  ];
  chestSpecs.forEach((spec) => {
    const chestGlow = makeGlow(105, 88, gold, 0.42, 5);
    chestGlow.position.set(spec.x, spec.y - 28);
    emblem.addChild(chestGlow);
    animators.push((time) => {
      const s = 1 + 0.07 * Math.sin(time * 1.6 + spec.phase);
      chestGlow.scale.set(s);
      chestGlow.alpha = 0.72 + 0.26 * Math.sin(time * 1.6 + spec.phase + 0.8);
    });
    const chest = makeChest();
    chest.position.set(spec.x, spec.y);
    chest.scale.set(spec.scale);
    emblem.addChild(chest);
  });

  const coinSpecs: DriftSpec[] = [];
  const rnd = seeded(139);
  for (let i = 0; i < 6; i += 1) {
    const left = i < 3;
    const node = makeMote(i % 2 === 0 ? goldBright : gold, 2.8 + rnd() * 1.2, 0.95, false);
    emblem.addChild(node);
    coinSpecs.push({
      node,
      x0: (left ? 196 : 1190) + rnd() * 64,
      y0: 628 + rnd() * 34,
      dx: (rnd() - 0.5) * 36,
      dy: -(64 + rnd() * 46),
      life: 2.8 + rnd() * 1.6,
      phase: spreadPhase(i, 6),
      alpha: 0.9,
      spin: 0.6,
    });
  }
  animators.push(driftAnim(coinSpecs));
  return { backdrop, emblem, animators };
}

// 12. challenge 沙漏试炼：左右两只巨型沙漏、细沙流动、刻度环与连击计量条。
function buildChallengeScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const violet = COLORS.violet;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.4);
  const ice = COLORS.ice;
  const baseTint = mixColor(COLORS.violetDeep, gold, 0.22);

  // 背景：紫金时钟神殿、中央暗表盘与两侧齿轮环
  backdrop.addChild(createBackdropBase(baseTint, 0.27));
  const dust = new Graphics();
  addStarDust(dust, 84, goldBright, 0.11, 149, 0, 50, W, H - 60, 1.8);
  addStarDust(dust, 24, ice, 0.1, 151, 0, 50, W, 560, 2.4);
  backdrop.addChild(dust);
  const dial = new Graphics();
  dial.circle(720, 405, 360).stroke({ width: 2, color: gold, alpha: 0.06 });
  dial.circle(720, 405, 312).stroke({ width: 1.2, color: violet, alpha: 0.07 });
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    dial.moveTo(720 + Math.cos(a) * 332, 405 + Math.sin(a) * 332).lineTo(720 + Math.cos(a) * 356, 405 + Math.sin(a) * 356).stroke({ width: i % 3 === 0 ? 2.4 : 1.2, color: gold, alpha: 0.055 });
  }
  backdrop.addChild(dial);
  addTextShade(backdrop, 'center');
  for (const [gx, gy, color] of [[200, 405, gold], [1240, 405, violet]] as Array<[number, number, number]>) {
    const sideGlow = makeGlow(225, 240, color, 0.24, 4);
    sideGlow.position.set(gx, gy);
    backdrop.addChild(sideGlow);
  }
  const gears = new Graphics();
  for (const [gx, gy, color, bright] of [[200, 405, gold, goldBright], [1240, 405, violet, violetBright]] as Array<[number, number, number, number]>) {
    gears.circle(gx, gy, 212).stroke({ width: 1.4, color, alpha: 0.16 });
    gears.circle(gx, gy, 200).stroke({ width: 1, color, alpha: 0.1 });
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * TAU;
      const major = i % 2 === 0;
      gears.moveTo(gx + Math.cos(a) * 200, gy + Math.sin(a) * 200).lineTo(gx + Math.cos(a) * (major ? 220 : 212), gy + Math.sin(a) * (major ? 220 : 212)).stroke({ width: major ? 3 : 2, color: bright, alpha: 0.18 });
    }
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU + 0.3;
      gears.moveTo(gx + Math.cos(a) * 224, gy + Math.sin(a) * 224).arc(gx, gy, 224, a, a + 0.72).stroke({ width: 3, color, alpha: 0.16, cap: 'round' });
    }
  }
  backdrop.addChild(gears);

  const sideSpecs: Array<{ cx: number; color: number; bright: number; ringSpeed: number; phase: number; sand: number; markerPhase: number }> = [
    { cx: 200, color: gold, bright: goldBright, ringSpeed: 0.12, phase: 0.3, sand: mixColor(goldBright, 0xffffff, 0.2), markerPhase: 0.2 },
    { cx: 1240, color: violet, bright: violetBright, ringSpeed: -0.1, phase: 1.7, sand: mixColor(violetBright, 0xffffff, 0.25), markerPhase: 1.5 },
  ];

  sideSpecs.forEach((spec) => {
    const cy = 405;
    const glow = makeGlow(175, 195, spec.color, 0.32, 5);
    glow.position.set(spec.cx, cy);
    emblem.addChild(glow);
    animators.push(pulseNode(glow, 1, 0.055, 1.2, spec.phase));

    // 刻度环
    const ring = new Container();
    ring.position.set(spec.cx, cy);
    const rg = new Graphics();
    rg.circle(0, 0, 166).stroke({ width: 1.4, color: spec.color, alpha: 0.22 });
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * TAU;
      const major = i % 6 === 0;
      rg.moveTo(Math.cos(a) * (major ? 160 : 163), Math.sin(a) * (major ? 160 : 163)).lineTo(Math.cos(a) * 173, Math.sin(a) * 173).stroke({ width: major ? 2.6 : 1.4, color: major ? spec.bright : spec.color, alpha: major ? 0.68 : 0.34, cap: 'round' });
    }
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU + 0.3;
      rg.moveTo(Math.cos(a) * 154, Math.sin(a) * 154).arc(0, 0, 154, a, a + 0.86).stroke({ width: 2.4, color: spec.bright, alpha: 0.42, cap: 'round' });
    }
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU + Math.PI / 8;
      const px = Math.cos(a) * 166;
      const py = Math.sin(a) * 166;
      rg.poly([px, py - 4.5, px + 3.4, py, px, py + 4.5, px - 3.4, py]).fill({ color: i % 2 === 0 ? spec.bright : spec.color, alpha: 0.55 });
    }
    ring.addChild(rg);
    emblem.addChild(ring);
    animators.push(spinNode(ring, spec.ringSpeed));

    // 沙漏本体
    const hourglass = new Container();
    hourglass.position.set(spec.cx, 406);
    const hg = new Graphics();
    hg.roundRect(-98, -170, 196, 22, 8).fill(mixColor(COLORS.panel, spec.color, 0.28));
    hg.roundRect(-98, -170, 196, 22, 8).stroke({ width: 2.4, color: spec.bright, alpha: 0.86 });
    hg.roundRect(-98, 148, 196, 22, 8).fill(mixColor(COLORS.panel, spec.color, 0.28));
    hg.roundRect(-98, 148, 196, 22, 8).stroke({ width: 2.4, color: spec.bright, alpha: 0.86 });
    hg.moveTo(-106, -150).lineTo(-106, 150).stroke({ width: 5, color: goldDim, alpha: 0.85, cap: 'round' });
    hg.moveTo(106, -150).lineTo(106, 150).stroke({ width: 5, color: goldDim, alpha: 0.85, cap: 'round' });
    hg.circle(-106, -150, 5).fill(spec.bright);
    hg.circle(106, -150, 5).fill(spec.bright);
    hg.circle(-106, 150, 5).fill(spec.bright);
    hg.circle(106, 150, 5).fill(spec.bright);
    hg.poly([0, -192, 10, -178, 0, -164, -10, -178]).fill(spec.bright);
    hg.poly([0, 192, 10, 178, 0, 164, -10, 178]).fill(spec.color);
    for (const sideX of [-106, 106]) {
      hg.poly([sideX, -128, sideX + 6, -118, sideX, -108, sideX - 6, -118]).fill(spec.color);
      hg.poly([sideX, 128, sideX + 6, 118, sideX, 108, sideX - 6, 118]).fill(spec.color);
    }
    // 玻璃轮廓与沙面
    const steps = 24;
    const profile: Pt[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const v = u <= 0.5 ? u / 0.5 : (1 - u) / 0.5;
      const w = 12 + 72 * Math.sin(Math.PI * (0.16 + 0.84 * v));
      profile.push([w, -140 + u * 280]);
    }
    const glassPts: Pt[] = [...profile.map(([w, y]) => [-w, y] as Pt), ...profile.slice().reverse().map(([w, y]) => [w, y] as Pt)];
    hg.poly(flatten(glassPts)).fill({ color: mixColor(COLORS.void, spec.color, 0.16), alpha: 0.8 });
    hg.poly(flatten(glassPts)).stroke({ width: 2.4, color: spec.bright, alpha: 0.82, join: 'round' });
    // 上半漏斗沙与下半沙堆
    const idxTop = 8;
    const idxNeck = 12;
    const idxBottom = 18;
    const topSand: Pt[] = [];
    for (let i = idxTop; i <= idxNeck; i += 1) topSand.push([-profile[i][0] + 2, profile[i][1]]);
    for (let i = idxNeck; i >= idxTop; i -= 1) topSand.push([profile[i][0] - 2, profile[i][1]]);
    hg.poly(flatten(topSand)).fill({ color: spec.sand, alpha: 0.7 });
    hg.ellipse(0, profile[idxTop][1], profile[idxTop][0] - 3, 6).fill({ color: spec.sand, alpha: 0.82 });
    const bottomSand: Pt[] = [];
    for (let i = idxBottom; i <= steps; i += 1) bottomSand.push([-profile[i][0] + 2, profile[i][1]]);
    for (let i = steps; i >= idxBottom; i -= 1) bottomSand.push([profile[i][0] - 2, profile[i][1]]);
    hg.poly(flatten(bottomSand)).fill({ color: spec.sand, alpha: 0.86 });
    hg.ellipse(0, profile[idxBottom][1], profile[idxBottom][0] - 3, 7).fill({ color: spec.sand, alpha: 0.9 });
    // 玻璃反光
    hg.moveTo(-54, -100).lineTo(-66, -58).stroke({ width: 3, color: 0xffffff, alpha: 0.28, cap: 'round' });
    hg.moveTo(56, 72).lineTo(64, 112).stroke({ width: 3, color: 0xffffff, alpha: 0.2, cap: 'round' });
    hourglass.addChild(hg);
    emblem.addChild(hourglass);
    animators.push((time) => {
      hourglass.position.set(spec.cx + Math.sin(time * 0.7 + spec.phase) * 1.5, 406 + Math.sin(time * 1.1 + spec.phase) * 3);
      hourglass.rotation = Math.sin(time * 0.7 + spec.phase) * 0.015;
    });
    const streamDots: Array<{ node: Graphics; phase: number }> = [];
    for (let i = 0; i < 5; i += 1) {
      const dot = new Graphics();
      dot.circle(0, 0, 2 + (i % 2) * 0.5).fill({ color: spec.sand, alpha: 0.95 });
      hourglass.addChild(dot);
      streamDots.push({ node: dot, phase: i / 5 });
    }
    animators.push((time) => {
      for (const item of streamDots) {
        const k = (((time * 0.95 + item.phase) % 1) + 1) % 1;
        item.node.position.set(Math.sin(time * 4.5 + item.phase * 8) * 1.7, 2 + k * 66);
        item.node.alpha = 0.92 - k * 0.25;
      }
    });

    // 底部连击计量条刻度
    const meterY = 646;
    const meter = new Graphics();
    meter.moveTo(spec.cx - 88, meterY + 2).lineTo(spec.cx + 88, meterY + 2).stroke({ width: 1.4, color: spec.color, alpha: 0.3 });
    for (let i = 0; i < 12; i += 1) {
      const tx = spec.cx - 88 + i * 16;
      const lit = i < 8;
      meter.moveTo(tx, meterY - 6).lineTo(tx, meterY + 9).stroke({ width: i % 4 === 0 ? 2.6 : 1.5, color: lit ? spec.bright : spec.color, alpha: lit ? 0.85 : 0.24, cap: 'round' });
    }
    meter.poly([spec.cx - 96, meterY + 2, spec.cx - 88, meterY - 4, spec.cx - 80, meterY + 2, spec.cx - 88, meterY + 8]).fill({ color: spec.bright, alpha: 0.7 });
    meter.poly([spec.cx + 96, meterY + 2, spec.cx + 88, meterY - 4, spec.cx + 80, meterY + 2, spec.cx + 88, meterY + 8]).fill({ color: spec.bright, alpha: 0.7 });
    emblem.addChild(meter);
    const marker = new Container();
    const mg = new Graphics();
    mg.circle(0, 0, 13).fill({ color: spec.bright, alpha: 0.18 });
    mg.poly([0, -8, 5, 0, 0, 8, -5, 0]).fill(spec.bright);
    marker.addChild(mg);
    emblem.addChild(marker);
    animators.push((time) => {
      const t = 0.5 + 0.5 * Math.sin(time * 0.75 + spec.markerPhase);
      marker.position.set(spec.cx - 88 + t * 176, meterY);
    });
  });

  return { backdrop, emblem, animators };
}

// 13. twinboss 双王轮影：左右对称的红蓝双王剪影、血条，以及顶部交叉双刃与轮盘。
function buildTwinbossScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const crimson = COLORS.crimson;
  const red = mixColor(COLORS.crimson, COLORS.ember, 0.35);
  const redBright = mixColor(COLORS.emberBright, 0xffffff, 0.22);
  const blue = mixColor(COLORS.blue, COLORS.violetDeep, 0.45);
  const blueBright = mixColor(COLORS.blue, 0xffffff, 0.48);
  const baseTint = mixColor(COLORS.violetDeep, COLORS.crimsonDark, 0.5);
  const steel = mixColor(COLORS.bone, COLORS.ice, 0.4);

  // 背景：左红右蓝的暗色天幕、中央淡轮盘、地面倒影
  backdrop.addChild(createBackdropBase(baseTint, 0.28));
  const dust = new Graphics();
  addStarDust(dust, 44, redBright, 0.1, 157, 0, 70, 720, 740, 1.7);
  addStarDust(dust, 44, blueBright, 0.1, 163, 720, 70, 1440, 740, 1.7);
  backdrop.addChild(dust);
  const wheelBack = new Graphics();
  wheelBack.circle(720, 430, 314).stroke({ width: 2, color: gold, alpha: 0.06 });
  wheelBack.circle(720, 430, 276).stroke({ width: 1.4, color: COLORS.violet, alpha: 0.07 });
  wheelBack.circle(720, 430, 238).stroke({ width: 1.2, color: COLORS.teal, alpha: 0.055 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    wheelBack.moveTo(720 + Math.cos(a) * 238, 430 + Math.sin(a) * 238).lineTo(720 + Math.cos(a) * 314, 430 + Math.sin(a) * 314).stroke({ width: 1, color: gold, alpha: 0.05 });
    const a0 = a + 0.12;
    wheelBack.moveTo(720 + Math.cos(a0) * 294, 430 + Math.sin(a0) * 294).arc(720, 430, 294, a0, a0 + 0.5).stroke({ width: 2.4, color: i % 2 === 0 ? red : blue, alpha: 0.07, cap: 'round' });
  }
  backdrop.addChild(wheelBack);
  addTextShade(backdrop, 'center');
  const leftGlow = makeGlow(275, 330, red, 0.33, 5);
  leftGlow.position.set(198, 430);
  backdrop.addChild(leftGlow);
  const rightGlow = makeGlow(275, 330, blue, 0.33, 5);
  rightGlow.position.set(1242, 430);
  backdrop.addChild(rightGlow);
  const reflect = new Graphics();
  for (const [rx, ry, color] of [[198, 652, red], [1242, 652, blue]] as Array<[number, number, number]>) {
    for (let i = 0; i < 3; i += 1) {
      reflect.ellipse(rx, ry, 124 - i * 18, 25 - i * 4).stroke({ width: i === 0 ? 2.2 : 1.4, color, alpha: 0.3 - i * 0.06 });
    }
    reflect.ellipse(rx, ry, 100, 18).fill({ color, alpha: 0.08 });
  }
  backdrop.addChild(reflect);

  // 徽记：双王本体（由左右镜像的单个构建函数生成）
  const makeBoss = (x: number, color: number, bright: number, gem: number, flip: number, phase: number): void => {
    const root = new Container();
    root.position.set(x, 418);
    const dark = mixColor(COLORS.void, color, 0.17);
    const darker = mixColor(COLORS.void, color, 0.07);
    const baseGlow = makeGlow(138, 150, color, 0.4, 4);
    baseGlow.position.set(0, 10);
    root.addChild(baseGlow);

    const shadow = new Graphics();
    shadow.ellipse(0, 198, 132, 24).fill({ color: 0x000000, alpha: 0.4 });
    root.addChild(shadow);

    const g = new Graphics();
    // 宽肩铠甲
    const bodyPts: Pt[] = [[-126, 196], [-112, 104], [-72, 62], [-36, 44], [36, 44], [72, 62], [112, 104], [126, 196]];
    g.poly(flatten(bodyPts)).fill(dark);
    g.poly(flatten(bodyPts)).stroke({ width: 2.6, color: bright, alpha: 0.55, join: 'round' });
    g.poly([-112, 104, -140, 56, -94, 64]).fill(dark);
    g.poly([-112, 104, -140, 56, -94, 64]).stroke({ width: 2, color: bright, alpha: 0.62, join: 'round' });
    g.poly([112, 104, 140, 56, 94, 64]).fill(dark);
    g.poly([112, 104, 140, 56, 94, 64]).stroke({ width: 2, color: bright, alpha: 0.62, join: 'round' });
    g.poly([-62, 82, -31, 104, 0, 80, 31, 104, 62, 82]).stroke({ width: 2.2, color, alpha: 0.55, join: 'round' });
    g.moveTo(-98, 118).lineTo(-54, 166).lineTo(-22, 150).stroke({ width: 2, color: bright, alpha: 0.25, join: 'round' });
    g.moveTo(98, 118).lineTo(54, 166).lineTo(22, 150).stroke({ width: 2, color: bright, alpha: 0.25, join: 'round' });
    // 胸口徽印
    g.poly([0, 112, 15, 133, 0, 156, -15, 133]).fill(bright);
    g.poly([0, 112, 15, 133, 0, 156, -15, 133]).stroke({ width: 1.4, color: COLORS.void, alpha: 0.5 });
    g.poly([0, 123, 7, 133, 0, 145, -7, 133]).fill({ color: darker, alpha: 0.9 });
    // 颈部与头盔
    g.roundRect(-18, 26, 36, 30, 5).fill(darker);
    g.ellipse(0, -26, 38, 48).fill(darker);
    g.ellipse(0, -26, 38, 48).stroke({ width: 2.2, color: bright, alpha: 0.52 });
    g.poly([-27, -16, -14, -36, 14, -36, 27, -16, 17, 16, 0, 30, -17, 16]).fill(dark);
    g.poly([-27, -16, -14, -36, 14, -36, 27, -16, 17, 16, 0, 30, -17, 16]).stroke({ width: 1.6, color, alpha: 0.45, join: 'round' });
    g.moveTo(0, -34).lineTo(0, 24).stroke({ width: 1.8, color: bright, alpha: 0.35 });
    // 弯角
    const hornL: Pt[] = [[-27, -60], [-68, -92], [-95, -140], [-81, -152], [-48, -110], [-20, -82]];
    const hornR: Pt[] = hornL.map(([px, py]) => [-px, py] as Pt);
    g.poly(flatten(hornL)).fill(darker);
    g.poly(flatten(hornL)).stroke({ width: 2, color: bright, alpha: 0.66, join: 'round' });
    g.poly(flatten(hornR)).fill(darker);
    g.poly(flatten(hornR)).stroke({ width: 2, color: bright, alpha: 0.66, join: 'round' });
    // 王冠
    drawCrown(g, 0, -100, 90, 58, gold, gem);
    g.poly(flatten(starPoints(0, -142, 9, 3.4, 4))).fill(bright);
    g.circle(0, -142, 3).fill(goldBright);
    root.addChild(g);

    // 发光双眼
    const eyes = new Container();
    const eg = new Graphics();
    eg.ellipse(-17, -25, 20, 9).fill({ color, alpha: 0.34 });
    eg.ellipse(17, -25, 20, 9).fill({ color, alpha: 0.34 });
    eg.poly([-29, -29, -8, -34, -5, -22, -25, -19]).fill(bright);
    eg.poly([29, -29, 8, -34, 5, -22, 25, -19]).fill(bright);
    eg.circle(-17, -26, 2.2).fill(COLORS.void);
    eg.circle(17, -26, 2.2).fill(COLORS.void);
    eyes.addChild(eg);
    root.addChild(eyes);

    root.scale.set(flip, 1);
    emblem.addChild(root);
    animators.push((time) => {
      root.position.set(x, 418 + Math.sin(time * 1.05 + phase) * 4);
      root.scale.set(flip, 1 + 0.008 * Math.sin(time * 1.3 + phase + 0.5));
      eyes.alpha = 0.78 + 0.22 * Math.sin(time * 2 + phase);
    });
  };
  makeBoss(198, red, redBright, crimson, 1, 0.2);
  makeBoss(1242, blue, blueBright, COLORS.teal, -1, 1.6);

  // 血条：位于双王头顶
  const drawHealthBar = (x: number, y: number, width: number, color: number, bright: number, ratio: number): void => {
    const g = new Graphics();
    g.roundRect(x - 4, y - 4, width + 8, 24, 7).fill({ color: mixColor(COLORS.void, 0x000000, 0.3), alpha: 0.74 });
    g.roundRect(x, y, width, 16, 4).fill(mixColor(COLORS.void, color, 0.22));
    const fillW = Math.max(4, (width - 4) * ratio);
    g.roundRect(x + 2, y + 2, fillW, 12, 3).fill(color);
    g.roundRect(x + 2, y + 2, fillW, 5, 2).fill({ color: bright, alpha: 0.9 });
    g.roundRect(x, y, width, 16, 4).stroke({ width: 2, color: bright, alpha: 0.72 });
    for (let i = 1; i < 4; i += 1) {
      const tx = x + (width * i) / 4;
      g.moveTo(tx, y + 2).lineTo(tx, y + 14).stroke({ width: 1, color: COLORS.void, alpha: 0.36 });
    }
    const ex = x + 2 + fillW;
    g.poly([ex, y + 1, ex + 7, y + 8, ex, y + 15, ex - 7, y + 8]).fill(bright);
    g.poly([ex, y + 3, ex + 4, y + 8, ex, y + 13, ex - 4, y + 8]).fill(COLORS.void);
    g.poly([x - 24, y + 8, x - 15, y, x - 6, y + 8, x - 15, y + 16]).fill(color);
    g.poly([x - 24, y + 8, x - 15, y, x - 6, y + 8, x - 15, y + 16]).stroke({ width: 1.4, color: bright, alpha: 0.8 });
    emblem.addChild(g);
  };
  drawHealthBar(96, 202, 204, red, redBright, 0.67);
  drawHealthBar(1140, 202, 204, blue, blueBright, 0.58);

  // 顶部中央：交叉双刃与轮盘
  const crossed = new Container();
  crossed.position.set(720, 62);
  const cg = new Graphics();
  cg.circle(0, 0, 49).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.72 });
  cg.circle(0, 0, 49).stroke({ width: 2.2, color: gold, alpha: 0.56 });
  cg.circle(0, 0, 41).stroke({ width: 1.2, color: goldBright, alpha: 0.28 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    cg.moveTo(Math.cos(a) * 50, Math.sin(a) * 50).lineTo(Math.cos(a) * 56, Math.sin(a) * 56).stroke({ width: 2, color: i % 2 === 0 ? redBright : blueBright, alpha: 0.7, cap: 'round' });
  }
  const addBlade = (angle: number, hiltColor: number, gem: number): void => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const pt = (u: number, v: number): Pt => [u * cos - v * sin, u * sin + v * cos];
    const blade: Pt[] = [pt(-34, -6.5), pt(34, -7), pt(48, 0), pt(34, 7), pt(-34, 6.5)];
    cg.poly(flatten(blade)).fill(steel);
    cg.poly(flatten(blade)).stroke({ width: 1.5, color: 0xffffff, alpha: 0.72, join: 'round' });
    cg.moveTo(...pt(-30, 0)).lineTo(...pt(36, 0)).stroke({ width: 1.8, color: COLORS.void, alpha: 0.36, cap: 'round' });
    cg.poly(flatten([pt(-40, -13), pt(-34, -13), pt(-34, 13), pt(-40, 13)])).fill(gold);
    cg.poly(flatten([pt(-40, -13), pt(-34, -13), pt(-34, 13), pt(-40, 13)])).stroke({ width: 1.2, color: goldBright, alpha: 0.8 });
    cg.poly(flatten([pt(-44, -4.5), pt(-34, -4.5), pt(-34, 4.5), pt(-44, 4.5)])).fill(hiltColor);
    cg.circle(...pt(-48, 0), 4.2).fill(gold);
    cg.poly(flatten([pt(-37, 0), pt(-33, 6), pt(-29, 0), pt(-33, -6)])).fill(gem);
  };
  addBlade(-0.78, red, redBright);
  addBlade(-Math.PI + 0.78, blue, blueBright);
  cg.poly(flatten(starPoints(0, 0, 8, 3, 4))).fill(goldBright);
  crossed.addChild(cg);
  emblem.addChild(crossed);
  animators.push((time) => {
    crossed.rotation = Math.sin(time * 1.1) * 0.045;
    const s = 1 + 0.02 * Math.sin(time * 1.5 + 0.4);
    crossed.scale.set(s);
  });

  // 轮盘上环绕的进攻令牌
  const token = new Container();
  const tg = new Graphics();
  tg.circle(0, 0, 12).fill({ color: goldBright, alpha: 0.2 });
  tg.poly([0, -10, 6, 0, 0, 10, -6, 0]).fill(goldBright);
  tg.poly([0, -5, 3, 0, 0, 5, -3, 0]).fill(crimson);
  token.addChild(tg);
  emblem.addChild(token);
  animators.push((time) => {
    const a = time * 1.35;
    token.position.set(720 + Math.cos(a) * 56, 62 + Math.sin(a) * 44);
    token.rotation = a + Math.PI / 2;
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(167);
  for (let i = 0; i < 8; i += 1) {
    const left = i < 4;
    const node = makeMote(left ? redBright : blueBright, 2.2 + rnd() * 1.8, 0.82, i % 3 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: (left ? 86 : 1136) + rnd() * 230,
      y0: 560 + rnd() * 86,
      dx: (rnd() - 0.5) * 44,
      dy: -(120 + rnd() * 90),
      life: 3.5 + rnd() * 2.2,
      phase: spreadPhase(i, 8),
      alpha: 0.8,
      spin: 0.5,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 14. gamble 命运赌坊：顶部三滚轮老虎机、跳动骰子、扑克牌与筹码散落，红金灯牌放射光与墨绿赌桌。
function buildGambleScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const crimson = COLORS.crimson;
  const crimsonDark = COLORS.crimsonDark;
  const crimsonBright = mixColor(COLORS.crimson, COLORS.emberBright, 0.45);
  const green = COLORS.green;
  const teal = COLORS.teal;
  const violet = COLORS.violet;
  const ice = COLORS.ice;
  const bone = COLORS.bone;
  const baseTint = mixColor(crimsonDark, green, 0.38);

  // 背景：红金灯牌放射光、暗绿赌桌与薄雾
  backdrop.addChild(createBackdropBase(baseTint, 0.24));
  const dust = new Graphics();
  addStarDust(dust, 58, goldBright, 0.1, 173, 0, 40, W, H - 40, 1.6);
  backdrop.addChild(dust);
  const rays = new Graphics();
  for (let i = 0; i < 16; i += 1) {
    const a0 = 0.1 + (i / 16) * (Math.PI - 0.2);
    const a1 = a0 + ((Math.PI - 0.2) / 16) * 0.52;
    rays.poly(sectorPoints(720, 70, 64, 560, a0, a1, 2)).fill({ color: i % 2 === 0 ? gold : COLORS.emberBright, alpha: i % 2 === 0 ? 0.055 : 0.035 });
  }
  backdrop.addChild(rays);
  addTextShade(backdrop, 'center');
  const topGlow = makeGlow(260, 160, gold, 0.2, 4);
  topGlow.position.set(720, 78);
  backdrop.addChild(topGlow);
  const sideGlowL = makeGlow(220, 220, gold, 0.16, 4);
  sideGlowL.position.set(180, 420);
  backdrop.addChild(sideGlowL);
  const sideGlowR = makeGlow(220, 220, crimson, 0.16, 4);
  sideGlowR.position.set(1260, 420);
  backdrop.addChild(sideGlowR);
  const felt = new Graphics();
  felt.ellipse(720, 818, 910, 252).fill({ color: mixColor(COLORS.void, green, 0.19), alpha: 0.78 });
  felt.ellipse(720, 818, 910, 252).stroke({ width: 2.4, color: gold, alpha: 0.2 });
  felt.ellipse(720, 788, 640, 154).stroke({ width: 1.2, color: gold, alpha: 0.12 });
  felt.ellipse(720, 818, 560, 120).fill({ color: mixColor(COLORS.void, green, 0.26), alpha: 0.35 });
  backdrop.addChild(felt);

  // 徽记：顶部老虎机
  const slotY = 68;
  const slotGlow = makeGlow(240, 108, gold, 0.46, 5);
  slotGlow.position.set(720, slotY);
  emblem.addChild(slotGlow);
  animators.push(pulseNode(slotGlow, 1, 0.055, 1.7));

  const slot = new Container();
  slot.position.set(720, slotY);
  const sg = new Graphics();
  sg.roundRect(-162, -46, 324, 92, 16).fill(mixColor(crimsonDark, COLORS.void, 0.26));
  sg.roundRect(-162, -46, 324, 92, 16).stroke({ width: 12, color: gold, alpha: 0.16 });
  sg.roundRect(-162, -46, 324, 92, 16).stroke({ width: 4.5, color: gold, alpha: 0.9 });
  sg.roundRect(-151, -37, 302, 76, 10).stroke({ width: 1.3, color: goldDim, alpha: 0.7 });
  sg.roundRect(-148, -36, 296, 16, 6).fill(mixColor(COLORS.void, crimsonDark, 0.35));
  sg.roundRect(-148, -36, 296, 16, 6).stroke({ width: 1.2, color: gold, alpha: 0.55 });
  // 顶部小皇冠
  drawCrown(sg, 0, -44, 54, 22, gold, crimson);
  // 三个滚轮窗
  for (const rx of [-80, 0, 80]) {
    sg.roundRect(rx - 32, -25, 64, 54, 7).fill({ color: mixColor(COLORS.void, 0x000000, 0.35), alpha: 0.96 });
    sg.roundRect(rx - 32, -25, 64, 54, 7).stroke({ width: 2.4, color: gold, alpha: 0.86 });
    sg.roundRect(rx - 27, -20, 54, 44, 4).stroke({ width: 1, color: goldDim, alpha: 0.45 });
  }
  for (const cx of [-132, -40, 40, 132]) {
    sg.poly([cx, -40, cx + 4, -35, cx, -30, cx - 4, -35]).fill({ color: goldBright, alpha: 0.85 });
    sg.poly([cx, 34, cx + 4, 39, cx, 44, cx - 4, 39]).fill({ color: goldBright, alpha: 0.85 });
  }
  // 右侧拉杆
  sg.moveTo(160, 24).lineTo(190, -18).stroke({ width: 5, color: goldDim, alpha: 0.95, cap: 'round' });
  sg.circle(192, -25, 9.5).fill(crimson);
  sg.circle(192, -25, 9.5).stroke({ width: 2, color: goldBright, alpha: 0.85 });
  sg.circle(190, -28, 3).fill({ color: 0xffffff, alpha: 0.5 });
  sg.circle(160, 24, 7).fill(gold);
  sg.circle(160, 24, 3).fill(COLORS.void);
  slot.addChild(sg);

  const bulbs = new Graphics();
  for (let i = 0; i < 9; i += 1) {
    const bx = -104 + i * 26;
    bulbs.circle(bx, -28, 3.2).fill({ color: i % 2 === 0 ? goldBright : crimsonBright, alpha: 0.95 });
  }
  slot.addChild(bulbs);
  animators.push((time) => {
    bulbs.alpha = 0.55 + 0.45 * Math.abs(Math.sin(time * 3.2));
  });

  const symbolColor = (sym: string): number => {
    if (sym === '7') return crimsonBright;
    if (sym === '★') return goldBright;
    if (sym === '♦') return mixColor(crimson, COLORS.ember, 0.3);
    if (sym === '♥') return crimsonBright;
    if (sym === '♣') return green;
    return ice;
  };
  const reelSpecs: Array<{ symbols: string[]; period: number; offset: number }> = [
    { symbols: ['7', '★', '♦', '♣', '♥'], period: 0.3, offset: 0.45 },
    { symbols: ['★', '7', '♥', '♦', '♣'], period: 0.34, offset: 0.62 },
    { symbols: ['♦', '♣', '7', '★', '♥'], period: 0.27, offset: 0.3 },
  ];
  const reelXs = [-80, 0, 80];
  reelSpecs.forEach((spec, i) => {
    const colors = spec.symbols.map(symbolColor);
    const startIndex = 0;
    const text = sceneText(spec.symbols[startIndex], reelXs[i], 2, 38, colors[startIndex], {
      font: 'num', weight: 'bold', stroke: COLORS.void, strokeWidth: 4,
    });
    slot.addChild(text);
    let lastIndex = startIndex;
    animators.push((time) => {
      const step = Math.floor(time / spec.period + spec.offset);
      const idx = ((step % spec.symbols.length) + spec.symbols.length) % spec.symbols.length;
      if (idx !== lastIndex) {
        lastIndex = idx;
        text.text = spec.symbols[idx];
        text.style.fill = hexColor(colors[idx]);
      }
      const cycle = (((time / spec.period + spec.offset) % 1) + 1) % 1;
      let offsetY = 0;
      if (cycle < 0.22) offsetY = 8 * (1 - cycle / 0.22);
      else if (cycle > 0.78) offsetY = -8 * ((cycle - 0.78) / 0.22);
      text.position.y = 2 + offsetY;
      text.scale.y = 0.94 + 0.06 * Math.abs(Math.cos(cycle * Math.PI));
    });
  });
  emblem.addChild(slot);

  // 骰子：左右各一枚，上下跳动并小幅翻滚
  const dieFace = mixColor(bone, gold, 0.22);
  const diePip = mixColor(crimsonDark, COLORS.void, 0.25);
  const leftDie = makeDie(66, 5, dieFace, diePip, goldDim);
  emblem.addChild(leftDie);
  animators.push((time) => {
    leftDie.position.set(236 + Math.sin(time * 0.7) * 3, 540 - Math.abs(Math.sin(time * 1.8 + 0.2)) * 26);
    leftDie.rotation = 0.28 + Math.sin(time * 1.8 + 0.2) * 0.32;
  });
  const rightDie = makeDie(58, 3, dieFace, diePip, goldDim);
  emblem.addChild(rightDie);
  animators.push((time) => {
    rightDie.position.set(1218 + Math.sin(time * 0.65 + 1.1) * 3, 520 - Math.abs(Math.sin(time * 1.7 + 1.4)) * 24);
    rightDie.rotation = -0.22 + Math.sin(time * 1.7 + 1.4) * 0.3;
  });

  // 扑克牌：左右两簇，缓慢浮动
  const makeCardCluster = (x: number, y: number, phase: number, cards: Array<{ rank: string; suit: string; faceUp: boolean; dx: number; dy: number; rot: number }>): void => {
    const cluster = new Container();
    cluster.position.set(x, y);
    for (const spec of cards) {
      const card = makeSuitCard(spec.rank, spec.suit, spec.faceUp);
      card.position.set(spec.dx, spec.dy);
      card.rotation = spec.rot;
      cluster.addChild(card);
    }
    emblem.addChild(cluster);
    animators.push((time) => {
      cluster.position.set(x + Math.sin(time * 0.6 + phase) * 2, y + Math.sin(time * 1.1 + phase) * 5);
      cluster.rotation = Math.sin(time * 0.8 + phase) * 0.025;
    });
  };
  makeCardCluster(160, 316, 0.3, [
    { rank: 'A', suit: '♠', faceUp: true, dx: -12, dy: 8, rot: -0.32 },
    { rank: 'K', suit: '♥', faceUp: true, dx: 16, dy: -4, rot: 0.12 },
  ]);
  makeCardCluster(1276, 344, 1.5, [
    { rank: 'Q', suit: '♦', faceUp: true, dx: -16, dy: -2, rot: -0.18 },
    { rank: 'J', suit: '♣', faceUp: false, dx: 14, dy: 8, rot: 0.26 },
  ]);

  // 筹码堆：左右下角
  const chips = new Graphics();
  const chipColors = [crimson, gold, violet, teal];
  const drawChipStack = (sx: number, sy: number, count: number, flip: number): void => {
    for (let i = 0; i < count; i += 1) {
      const cy = sy - i * 9;
      const color = chipColors[(i + (flip > 0 ? 0 : 1)) % chipColors.length];
      const bright = mixColor(color, 0xffffff, 0.45);
      chips.ellipse(sx, cy + 3, 33, 11.5).fill({ color: 0x000000, alpha: 0.26 });
      chips.ellipse(sx, cy, 32, 11).fill(mixColor(COLORS.void, color, 0.35));
      chips.ellipse(sx, cy, 32, 11).stroke({ width: 3, color: bright, alpha: 0.86 });
      chips.ellipse(sx, cy - 1, 23, 7.5).fill({ color, alpha: 0.95 });
      chips.ellipse(sx, cy - 1, 12, 4).fill({ color: mixColor(COLORS.void, color, 0.4), alpha: 0.68 });
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * TAU + 0.2;
        chips.circle(sx + Math.cos(a) * 28, cy + Math.sin(a) * 9.2, 1.8).fill({ color: bright, alpha: 0.8 });
      }
    }
  };
  drawChipStack(116, 674, 4, 1);
  drawChipStack(184, 694, 2, -1);
  drawChipStack(1302, 674, 4, -1);
  drawChipStack(1236, 694, 2, 1);
  emblem.addChild(chips);

  // 零散金币微光
  const coinSpecs: DriftSpec[] = [];
  const rnd = seeded(179);
  for (let i = 0; i < 4; i += 1) {
    const left = i < 2;
    const node = makeMote(i % 2 === 0 ? goldBright : gold, 3 + rnd() * 1.4, 0.9, false);
    emblem.addChild(node);
    coinSpecs.push({
      node,
      x0: (left ? 120 : 1190) + rnd() * 140,
      y0: 620 + rnd() * 34,
      dx: (rnd() - 0.5) * 32,
      dy: -(64 + rnd() * 46),
      life: 2.8 + rnd() * 1.4,
      phase: spreadPhase(i, 4),
      alpha: 0.88,
      spin: 0.6,
    });
  }
  animators.push(driftAnim(coinSpecs));
  return { backdrop, emblem, animators };
}

// 15. elitecarnival 精英狂欢：旋转的假面纹章轮盘、彩带、聚光灯与彩纸屑。
function buildEliteCarnivalScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const violet = COLORS.violet;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.42);
  const violetDeep = COLORS.violetDeep;
  const teal = COLORS.teal;
  const ice = COLORS.ice;
  const crimson = COLORS.crimson;
  const crimsonBright = mixColor(COLORS.crimson, COLORS.emberBright, 0.4);
  const crimsonDark = COLORS.crimsonDark;
  const bone = COLORS.bone;
  const baseTint = mixColor(COLORS.violetDeep, crimsonDark, 0.35);
  const wheelX = 390;
  const wheelY = 410;

  // 背景：紫金马戏舞台、彩旗帷幔与飘落纸屑
  backdrop.addChild(createBackdropBase(baseTint, 0.27));
  const dust = new Graphics();
  addStarDust(dust, 70, goldBright, 0.1, 181, 0, 40, W, H - 40, 1.6);
  backdrop.addChild(dust);
  const staticConfetti = new Graphics();
  const scRnd = seeded(191);
  const scColors = [goldBright, violetBright, teal, crimsonBright];
  for (let i = 0; i < 26; i += 1) {
    const x = 40 + scRnd() * 690;
    const y = 90 + scRnd() * 620;
    staticConfetti.poly([x, y - 3, x + 3, y, x, y + 3, x - 3, y]).fill({ color: scColors[i % scColors.length], alpha: 0.12 });
  }
  backdrop.addChild(staticConfetti);
  addTextShade(backdrop, 'right');
  const stageGlow = makeGlow(300, 280, mixColor(gold, violet, 0.5), 0.24, 5);
  stageGlow.position.set(wheelX, wheelY);
  backdrop.addChild(stageGlow);

  // 顶部扇形帷幔
  const valance = new Graphics();
  for (let i = 0; i < 8; i += 1) {
    const cx = 46 + i * 96;
    const r = 50;
    valance.moveTo(cx + r, 0).arc(cx, 0, r, 0, Math.PI).lineTo(cx + r, 0)
      .fill({ color: i % 2 === 0 ? violetDeep : crimsonDark, alpha: 0.62 });
    valance.moveTo(cx + r, 0).arc(cx, 0, r, 0, Math.PI).lineTo(cx + r, 0)
      .stroke({ width: 1.8, color: i % 2 === 0 ? gold : violetBright, alpha: 0.46 });
    valance.circle(cx, r - 9, 4).fill({ color: i % 2 === 0 ? goldBright : violetBright, alpha: 0.72 });
  }
  backdrop.addChild(valance);
  // 彩旗串
  const buntingLine = sampleCurve([[22, 78], [150, 106], [290, 112], [430, 102], [570, 110], [728, 86]], 8);
  const bunting = new Graphics();
  tracePolyline(bunting, buntingLine);
  bunting.stroke({ width: 2, color: goldDim, alpha: 0.6 });
  for (let i = 6; i < buntingLine.length - 2; i += 7) {
    const [px, py] = buntingLine[i];
    const [nx, ny] = buntingLine[i + 1];
    const angle = Math.atan2(ny - py, nx - px);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const pt = (u: number, v: number): Pt => [px + u * cos - v * sin, py + u * sin + v * cos];
    bunting.poly(flatten([pt(-9, 0), pt(9, 0), pt(0, 21)])).fill({ color: [violet, gold, crimsonBright, teal][(i / 7) % 4 | 0], alpha: 0.78 });
  }
  backdrop.addChild(bunting);
  // 左侧幕布
  const curtain = new Graphics();
  curtain.poly(flatten([[0, 46], [84, 46], [68, 660], [34, 718], [0, 676]])).fill({ color: mixColor(violetDeep, COLORS.void, 0.24), alpha: 0.74 });
  for (let i = 0; i < 3; i += 1) {
    curtain.moveTo(16 + i * 22, 52).lineTo(18 + i * 13, 676).stroke({ width: 2, color: i === 1 ? gold : violetBright, alpha: 0.26 });
  }
  backdrop.addChild(curtain);

  // 徽记：聚光灯、旋转轮盘、假面、彩带与纸屑
  const glow = makeGlow(260, 260, mixColor(gold, violet, 0.42), 0.44, 6);
  glow.position.set(wheelX, wheelY);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.055, 1.2));

  const makeBeam = (x: number, y: number, dir: number, color: number, phase: number): void => {
    const beam = new Container();
    beam.position.set(x, y);
    const g = new Graphics();
    g.poly(flatten(dir > 0 ? [[0, 0], [64, 0], [520, 530], [360, 640]] : [[0, 0], [-64, 0], [-520, 530], [-360, 640]])).fill({ color, alpha: 0.055 });
    g.poly(flatten(dir > 0 ? [[0, 0], [28, 0], [430, 562], [350, 598]] : [[0, 0], [-28, 0], [-430, 562], [-350, 598]])).fill({ color, alpha: 0.04 });
    beam.addChild(g);
    emblem.addChild(beam);
    animators.push((time) => {
      beam.rotation = Math.sin(time * 0.5 + phase) * 0.045;
    });
  };
  makeBeam(18, -8, 1, gold, 0.2);
  makeBeam(742, -8, -1, violetBright, 1.4);

  // 轮盘
  const wheel = new Container();
  wheel.position.set(wheelX, wheelY);
  const wg = new Graphics();
  for (let i = 0; i < 8; i += 1) {
    const a0 = (i / 8) * TAU;
    const a1 = a0 + TAU / 8;
    wg.poly(sectorPoints(0, 0, 62, 198, a0, a1, 10)).fill({ color: i % 2 === 0 ? gold : violet, alpha: i % 2 === 0 ? 0.16 : 0.23 });
    wg.poly(sectorPoints(0, 0, 62, 198, a0 + 0.04, a1 - 0.04, 10)).fill({ color: i % 3 === 0 ? crimsonDark : violetDeep, alpha: 0.16 });
    const midA = (a0 + a1) / 2;
    wg.moveTo(Math.cos(a0) * 62, Math.sin(a0) * 62).lineTo(Math.cos(a0) * 198, Math.sin(a0) * 198).stroke({ width: 1.6, color: goldDim, alpha: 0.45 });
    const mx = Math.cos(midA) * 142;
    const my = Math.sin(midA) * 142;
    const plaqueColor = [gold, violetBright, teal, crimsonBright][i % 4];
    wg.circle(mx, my, 25).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.8 });
    wg.circle(mx, my, 25).stroke({ width: 2.2, color: plaqueColor, alpha: 0.8 });
    if (i % 4 === 0) {
      wg.poly([mx, my - 13, mx + 8, my, mx, my + 13, mx - 8, my]).fill(plaqueColor);
      wg.circle(mx, my, 4).fill(COLORS.void);
    } else if (i % 4 === 1) {
      wg.poly(flatten(starPoints(mx, my, 13, 5, 4, midA))).fill(plaqueColor);
    } else if (i % 4 === 2) {
      wg.poly([mx - 12, my + 8, mx, my - 12, mx + 12, my + 8]).stroke({ width: 2.6, color: plaqueColor, alpha: 0.9, join: 'round' });
      wg.circle(mx, my + 2, 3.4).fill(plaqueColor);
    } else {
      wg.circle(mx, my, 11).stroke({ width: 3, color: plaqueColor, alpha: 0.9 });
      wg.circle(mx, my, 3.4).fill(plaqueColor);
    }
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * TAU + 0.4;
    wg.moveTo(Math.cos(a) * 166, Math.sin(a) * 166).arc(0, 0, 166, a, a + 0.74).stroke({ width: 3, color: goldBright, alpha: 0.5, cap: 'round' });
  }
  wg.circle(0, 0, 200).stroke({ width: 11, color: gold, alpha: 0.5 });
  wg.circle(0, 0, 210).stroke({ width: 2, color: goldBright, alpha: 0.34 });
  wg.circle(0, 0, 181).stroke({ width: 1.2, color: violetBright, alpha: 0.35 });
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * TAU;
    const bx = Math.cos(a) * 204;
    const by = Math.sin(a) * 204;
    wg.circle(bx, by, 9).fill({ color: i % 2 === 0 ? goldBright : violetBright, alpha: 0.16 });
    wg.circle(bx, by, 4.4).fill({ color: i % 2 === 0 ? goldBright : violetBright, alpha: 0.95 });
  }
  wg.circle(0, 0, 62).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.88 });
  wg.circle(0, 0, 62).stroke({ width: 2.4, color: gold, alpha: 0.62 });
  wheel.addChild(wg);
  emblem.addChild(wheel);
  animators.push(spinNode(wheel, 0.16));

  // 假面与羽饰
  const mask = new Container();
  mask.position.set(wheelX, 405);
  const mg = new Graphics();
  // 三根羽饰
  mg.poly(flatten([[32, -92], [62, -122], [108, -168], [90, -128], [58, -98]])).fill(gold);
  mg.poly(flatten([[32, -92], [62, -122], [108, -168], [90, -128], [58, -98]])).stroke({ width: 1.6, color: goldBright, alpha: 0.8, join: 'round' });
  mg.poly(flatten([[20, -102], [66, -120], [128, -136], [82, -104], [40, -86]])).fill(violet);
  mg.poly(flatten([[20, -102], [66, -120], [128, -136], [82, -104], [40, -86]])).stroke({ width: 1.6, color: violetBright, alpha: 0.8, join: 'round' });
  mg.poly(flatten([[14, -106], [48, -140], [68, -192], [42, -148], [16, -120]])).fill(teal);
  mg.poly(flatten([[14, -106], [48, -140], [68, -192], [42, -148], [16, -120]])).stroke({ width: 1.6, color: ice, alpha: 0.8, join: 'round' });
  mg.moveTo(48, -110).lineTo(84, -154).stroke({ width: 1.2, color: COLORS.void, alpha: 0.3 });
  mg.moveTo(34, -102).lineTo(94, -128).stroke({ width: 1.2, color: COLORS.void, alpha: 0.3 });
  // 面具脸型
  const facePts: Pt[] = [[0, -96], [42, -88], [74, -56], [82, -10], [62, 44], [24, 86], [0, 102], [-24, 86], [-62, 44], [-82, -10], [-74, -56], [-42, -88]];
  mg.poly(flatten(facePts)).fill(mixColor(violetDeep, COLORS.void, 0.24));
  mg.poly(flatten(facePts)).stroke({ width: 3.4, color: gold, alpha: 0.92, join: 'round' });
  mg.poly(flatten(facePts.map(([x, y]) => [x * 0.86, y * 0.88 - 2] as Pt))).stroke({ width: 1.2, color: goldDim, alpha: 0.6, join: 'round' });
  // 眉弓与眼洞
  for (const side of [-1, 1]) {
    const brow = quadPoints([side * 62, -32], [side * 38, -52], [side * 10, -40], 8);
    tracePolyline(mg, brow);
    mg.stroke({ width: 3, color: goldBright, alpha: 0.85, cap: 'round' });
    const eyePts: Pt[] = side < 0
      ? [[-62, -16], [-44, -30], [-16, -24], [-22, -4], [-46, 2]]
      : [[62, -16], [44, -30], [16, -24], [22, -4], [46, 2]];
    mg.poly(flatten(eyePts)).fill({ color: mixColor(COLORS.void, 0x000000, 0.4), alpha: 0.96 });
    mg.poly(flatten(eyePts)).stroke({ width: 1.6, color: gold, alpha: 0.6, join: 'round' });
    mg.ellipse(side * 37, -14, 8, 4).fill({ color: teal, alpha: 0.95 });
    mg.circle(side * 37 - 2, -15, 1.6).fill({ color: 0xffffff, alpha: 0.8 });
  }
  // 鼻梁、额饰与唇线
  mg.moveTo(-4, -12).lineTo(-9, 22).lineTo(0, 34).lineTo(9, 22).lineTo(4, -12).stroke({ width: 2, color: gold, alpha: 0.55, join: 'round' });
  mg.poly([0, -78, 13, -61, 0, -44, -13, -61]).fill(goldBright);
  mg.poly([0, -70, 7, -61, 0, -52, -7, -61]).fill(crimson);
  mg.circle(0, -61, 2.4).fill({ color: 0xffffff, alpha: 0.65 });
  mg.poly([-17, 55, 0, 47, 17, 55, 0, 67]).fill(mixColor(violetDeep, COLORS.void, 0.1));
  mg.poly([-17, 55, 0, 47, 17, 55, 0, 67]).stroke({ width: 1.8, color: gold, alpha: 0.6, join: 'round' });
  for (const side of [-1, 1]) {
    mg.moveTo(side * 56, 30).arc(side * 48, 30, 8, 0, Math.PI).stroke({ width: 1.8, color: goldBright, alpha: 0.55, cap: 'round' });
    mg.circle(side * 67, 17, 2.4).fill({ color: goldBright, alpha: 0.8 });
  }
  mask.addChild(mg);
  emblem.addChild(mask);
  animators.push((time) => {
    mask.position.set(wheelX + Math.sin(time * 0.55 + 0.4) * 4, 405 + Math.sin(time * 0.95) * 6);
    mask.rotation = Math.sin(time * 0.8 + 0.2) * 0.05;
    mask.scale.set(1 + 0.015 * Math.sin(time * 1.4));
  });

  // 彩带
  const makeStreamer = (x: number, y: number, dir: number, color: number, bright: number, phase: number): void => {
    const streamer = new Container();
    streamer.position.set(x, y);
    const pts = sampleCurve([[0, 0], [26 * dir, 22], [-4 * dir, 48], [30 * dir, 78], [6 * dir, 108], [-8 * dir, 134]], 8);
    const g = new Graphics();
    tracePolyline(g, pts);
    g.stroke({ width: 8, color, alpha: 0.86, cap: 'round', join: 'round' });
    tracePolyline(g, pts);
    g.stroke({ width: 2.4, color: bright, alpha: 0.72, cap: 'round', join: 'round' });
    g.poly([pts[pts.length - 1][0] - 5, pts[pts.length - 1][1] - 2, pts[pts.length - 1][0] + 5, pts[pts.length - 1][1] + 2, pts[pts.length - 1][0] - 1, pts[pts.length - 1][1] + 8]).fill({ color: bright, alpha: 0.8 });
    streamer.addChild(g);
    emblem.addChild(streamer);
    animators.push((time) => {
      streamer.rotation = Math.sin(time * 1.1 + phase) * 0.07;
      streamer.position.y = y + Math.sin(time * 0.9 + phase) * 4;
    });
  };
  makeStreamer(112, 502, 1, teal, ice, 0.4);
  makeStreamer(662, 474, -1, gold, goldBright, 1.7);

  // 飘落彩纸屑
  const confettiColors = [goldBright, violetBright, teal, crimsonBright, bone];
  const confetti: Array<{ node: Container; x0: number; y0: number; dx: number; dy: number; life: number; phase: number; spin: number }> = [];
  const cfRnd = seeded(193);
  for (let i = 0; i < 10; i += 1) {
    const node = new Container();
    const g = new Graphics();
    const color = confettiColors[i % confettiColors.length];
    if (i % 3 === 0) {
      g.poly([0, -6, 4, 0, 0, 6, -4, 0]).fill(color);
    } else {
      g.roundRect(-2.6, -5.5, 5.2, 11, 1.5).fill(color);
    }
    node.addChild(g);
    emblem.addChild(node);
    confetti.push({
      node,
      x0: 90 + cfRnd() * 590,
      y0: 140 + cfRnd() * 470,
      dx: (cfRnd() - 0.5) * 36,
      dy: 64 + cfRnd() * 56,
      life: 5 + cfRnd() * 3,
      phase: spreadPhase(i, 10),
      spin: 1.2 + cfRnd() * 1.5,
    });
  }
  animators.push((time) => {
    for (const c of confetti) {
      const k = (((time / c.life + c.phase) % 1) + 1) % 1;
      c.node.position.set(c.x0 + Math.sin(time * 1.2 + c.phase * 9) * 14 + c.dx * k, c.y0 + c.dy * k);
      c.node.rotation = time * c.spin + c.phase * 6;
      c.node.alpha = Math.sin(Math.PI * k) * 0.92;
    }
  });
  return { backdrop, emblem, animators };
}

// 16. cursetrial 诅咒试炼：巨大诅咒之眼、四向锁链、环绕的八枚诅咒符文与枯枝毒雾。
function buildCursetrialScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const green = COLORS.green;
  const greenBright = mixColor(COLORS.green, COLORS.ice, 0.42);
  const violet = COLORS.violet;
  const violetDeep = COLORS.violetDeep;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.42);
  const gold = COLORS.gold;
  const goldBright = mixColor(COLORS.gold, 0xffffff, 0.45);
  const goldDim = COLORS.goldDim;
  const bone = COLORS.bone;
  const eyeX = 390;
  const eyeY = 408;
  const baseTint = mixColor(COLORS.violetDeep, green, 0.26);

  // 背景：暗紫毒雾、枯树剪影、蚀月与地面法阵
  backdrop.addChild(createBackdropBase(baseTint, 0.3));
  const dust = new Graphics();
  addStarDust(dust, 66, greenBright, 0.09, 197, 0, 50, 760, 740, 1.8);
  addStarDust(dust, 26, violetBright, 0.08, 199, 40, 120, 740, 700, 2.2);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'right');
  const moonGlow = makeGlow(90, 90, violet, 0.22, 4);
  moonGlow.position.set(106, 166);
  backdrop.addChild(moonGlow);
  const moon = new Graphics();
  moon.circle(106, 166, 46).fill({ color: mixColor(COLORS.void, COLORS.violetDeep, 0.24), alpha: 0.96 });
  moon.circle(106, 166, 46).stroke({ width: 2.2, color: greenBright, alpha: 0.55 });
  moon.circle(106, 166, 57).stroke({ width: 1.2, color: violetBright, alpha: 0.3 });
  moon.moveTo(80, 137).arc(106, 166, 43, Math.PI * 1.08, Math.PI * 1.48).stroke({ width: 3, color: greenBright, alpha: 0.55, cap: 'round' });
  backdrop.addChild(moon);

  const floor = new Graphics();
  floor.ellipse(eyeX, 580, 315, 86).fill({ color: mixColor(COLORS.void, green, 0.13), alpha: 0.34 });
  floor.ellipse(eyeX, 580, 315, 86).stroke({ width: 2, color: green, alpha: 0.18 });
  floor.ellipse(eyeX, 580, 265, 72).stroke({ width: 1.4, color: violetBright, alpha: 0.2 });
  floor.ellipse(eyeX, 580, 208, 56).stroke({ width: 1.2, color: greenBright, alpha: 0.15 });
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * TAU;
    const px = eyeX + Math.cos(a) * 310;
    const py = 580 + Math.sin(a) * 84;
    floor.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: i % 2 === 0 ? violetBright : greenBright, alpha: 0.45 });
  }
  backdrop.addChild(floor);

  const tree = new Graphics();
  const bark = mixColor(COLORS.void, 0x000000, 0.42);
  tree.poly(flatten([[0, 810], [8, 640], [28, 560], [52, 520], [44, 640], [36, 810]])).fill(bark);
  const branchSpecs: Array<[number, number, number, number, number]> = [
    [30, 570, 150, 470, 9], [150, 470, 260, 448, 6], [150, 470, 196, 380, 5], [196, 380, 236, 342, 3.4],
    [42, 620, 190, 596, 7], [190, 596, 300, 540, 4], [20, 470, 100, 390, 6], [100, 390, 180, 360, 4],
    [0, 260, 90, 300, 6], [90, 300, 170, 260, 4], [0, 180, 70, 200, 5], [70, 200, 126, 168, 3],
  ];
  for (const [x1, y1, x2, y2, w] of branchSpecs) {
    tree.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: w, color: bark, alpha: 0.9, cap: 'round' });
    tree.moveTo(x1 + 1.5, y1 - 2).lineTo(x2 + 1.5, y2 - 2).stroke({ width: Math.max(1, w * 0.22), color: green, alpha: 0.28, cap: 'round' });
  }
  backdrop.addChild(tree);

  const fog = new Graphics();
  fog.ellipse(180, 694, 220, 58).fill({ color: mixColor(COLORS.void, green, 0.28), alpha: 0.28 });
  fog.ellipse(560, 702, 190, 48).fill({ color: mixColor(COLORS.void, green, 0.28), alpha: 0.24 });
  fog.ellipse(640, 250, 130, 80).fill({ color: mixColor(COLORS.void, violet, 0.35), alpha: 0.22 });
  backdrop.addChild(fog);
  const sideGlow = makeGlow(250, 220, green, 0.22, 4);
  sideGlow.position.set(eyeX, eyeY);
  backdrop.addChild(sideGlow);

  // 徽记：符文环、四向锁链、巨眼与毒雾光尘
  const glow = makeGlow(290, 195, mixColor(green, violet, 0.32), 0.36, 5);
  glow.position.set(eyeX, eyeY);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.055, 1.25));

  // 八枚诅咒符文
  const runeRing = new Container();
  runeRing.position.set(eyeX, eyeY);
  const rg = new Graphics();
  const runeRadius = 252;
  for (let i = 0; i < 8; i += 1) {
    const a = -Math.PI / 2 + (i / 8) * TAU;
    const px = Math.cos(a) * runeRadius;
    const py = Math.sin(a) * runeRadius;
    const color = i % 2 === 0 ? green : violet;
    const bright = i % 2 === 0 ? greenBright : violetBright;
    rg.circle(px, py + 5, 31).fill({ color, alpha: 0.09 });
    rg.circle(px, py, 25).fill({ color: mixColor(COLORS.void, violetDeep, 0.28), alpha: 0.86 });
    rg.circle(px, py, 25).stroke({ width: 2.2, color, alpha: 0.82 });
    rg.circle(px, py, 19).stroke({ width: 1, color: bright, alpha: 0.34 });
    const line = (x1: number, y1: number, x2: number, y2: number): void => {
      rg.moveTo(px + x1, py + y1).lineTo(px + x2, py + y2).stroke({ width: 2.2, color: bright, alpha: 0.86, cap: 'round' });
    };
    if (i === 0 || i === 4) {
      rg.poly([px, py - 12, px + 9, py, px, py + 12, px - 9, py]).stroke({ width: 2.2, color: bright, alpha: 0.88, join: 'round' });
      rg.circle(px, py, 3).fill(bright);
    } else if (i === 1 || i === 5) {
      line(-7, -10, -7, 10);
      line(7, -10, 7, 10);
      line(-7, -8, 7, -8);
      rg.circle(px, py + 2, 3).fill(bright);
    } else if (i === 2 || i === 6) {
      rg.poly([px, py - 12, px + 11, py + 9, px - 11, py + 9]).stroke({ width: 2.2, color: bright, alpha: 0.88, join: 'round' });
      rg.circle(px, py + 2, 3).fill(bright);
    } else {
      line(-10, -8, 10, 8);
      line(10, -8, -10, 8);
      rg.circle(px, py - 12, 2.6).fill(bright);
      rg.circle(px, py + 12, 2.6).fill(bright);
    }
  }
  runeRing.addChild(rg);
  emblem.addChild(runeRing);
  animators.push(spinNode(runeRing, 0.07, 0.12));

  // 锁链与锚环
  const chains = new Graphics();
  const anchors: Pt[] = [[84, 210], [84, 606], [696, 210], [696, 606]];
  const attaches: Pt[] = [[222, 360], [222, 456], [558, 360], [558, 456]];
  for (let i = 0; i < 4; i += 1) {
    drawChain(chains, anchors[i][0], anchors[i][1], attaches[i][0], attaches[i][1], 21, mixColor(goldDim, green, 0.25), 0.72, 2.7);
    chains.circle(anchors[i][0], anchors[i][1], 16).fill({ color: mixColor(COLORS.void, violetDeep, 0.3), alpha: 0.92 });
    chains.circle(anchors[i][0], anchors[i][1], 16).stroke({ width: 2.6, color: mixColor(goldDim, green, 0.25), alpha: 0.85 });
    chains.circle(anchors[i][0], anchors[i][1], 8).stroke({ width: 1.5, color: greenBright, alpha: 0.55 });
  }
  emblem.addChild(chains);

  // 巨眼本体
  const eye = new Container();
  eye.position.set(eyeX, eyeY);
  const eg = new Graphics();
  eg.ellipse(0, 0, 234, 140).fill({ color: mixColor(COLORS.void, 0x000000, 0.25), alpha: 0.46 });
  eg.ellipse(0, 0, 234, 140).stroke({ width: 2, color: violet, alpha: 0.28 });
  const upper = quadPoints([-210, 0], [0, -200], [210, 0], 20);
  const lower = quadPoints([210, 0], [0, 195], [-210, 0], 20);
  const eyePts: Pt[] = [...upper, ...lower.slice(1)];
  const sclera = mixColor(mixColor(COLORS.void, green, 0.44), bone, 0.28);
  eg.poly(flatten(eyePts)).fill(sclera);
  // 上眼睑阴影
  const lidShadow: Pt[] = [...upper, ...upper.slice().reverse().map(([x, y]) => [x, y + 24] as Pt)];
  eg.poly(flatten(lidShadow)).fill({ color: mixColor(COLORS.void, violetDeep, 0.15), alpha: 0.34 });
  // 眼白血丝
  for (const [x1, y1, x2, y2, x3, y3] of [
    [-196, 2, -132, -22, -96, -12], [196, 2, 132, -22, 96, -12],
    [-190, 10, -146, 34, -110, 26], [190, 10, 146, 34, 110, 26],
  ] as Array<[number, number, number, number, number, number]>) {
    eg.moveTo(x1, y1).lineTo(x2, y2).lineTo(x3, y3).stroke({ width: 1.6, color: x1 < 0 ? green : violet, alpha: 0.42, cap: 'round', join: 'round' });
  }
  // 眼睑轮廓与睫毛状尖刺
  eg.poly(flatten(eyePts)).stroke({ width: 9, color: mixColor(COLORS.void, violetDeep, 0.22), alpha: 0.96, join: 'round' });
  eg.poly(flatten(eyePts)).stroke({ width: 2.4, color: greenBright, alpha: 0.7, join: 'round' });
  for (const [x1, y1, x2, y2, x3, y3] of [
    [-132, -76, -108, -84, -122, -106], [-14, -99, 14, -99, 0, -128], [108, -84, 132, -76, 122, -106],
  ] as Array<[number, number, number, number, number, number]>) {
    eg.poly([x1, y1, x2, y2, x3, y3]).fill(mixColor(COLORS.void, violetDeep, 0.2));
    eg.poly([x1, y1, x2, y2, x3, y3]).stroke({ width: 1.6, color: greenBright, alpha: 0.42, join: 'round' });
  }
  eye.addChild(eg);

  const iris = new Container();
  const ig = new Graphics();
  ig.circle(0, 0, 80).fill({ color: mixColor(COLORS.void, green, 0.5), alpha: 0.96 });
  ig.circle(0, 0, 72).fill(mixColor(green, COLORS.teal, 0.28));
  ig.circle(0, 0, 56).fill(mixColor(green, gold, 0.26));
  ig.circle(0, 0, 38).fill({ color: mixColor(COLORS.void, green, 0.4), alpha: 0.95 });
  ig.circle(0, 0, 80).stroke({ width: 3, color: greenBright, alpha: 0.86 });
  ig.circle(0, 0, 56).stroke({ width: 1.4, color: goldBright, alpha: 0.6 });
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * TAU;
    ig.moveTo(Math.cos(a) * 36, Math.sin(a) * 36).lineTo(Math.cos(a) * 66, Math.sin(a) * 66).stroke({ width: 1.5, color: i % 2 === 0 ? greenBright : violetBright, alpha: 0.5, cap: 'round' });
  }
  ig.ellipse(0, 0, 11, 58).fill({ color: mixColor(COLORS.void, 0x000000, 0.35), alpha: 0.98 });
  ig.ellipse(0, 0, 5, 48).fill({ color: 0x000000, alpha: 0.96 });
  ig.ellipse(-17, -24, 7, 11).fill({ color: 0xffffff, alpha: 0.72 });
  ig.ellipse(15, 25, 3.5, 6).fill({ color: 0xffffff, alpha: 0.4 });
  iris.addChild(ig);
  eye.addChild(iris);
  emblem.addChild(eye);
  animators.push((time) => {
    const blink = Math.pow(Math.max(0, Math.sin(time * 0.78 + 0.4)), 26);
    eye.scale.set(1, 1 - 0.16 * blink);
  });
  animators.push((time) => {
    iris.position.set(Math.sin(time * 0.7) * 11, Math.cos(time * 0.53) * 4);
    const s = 1 + 0.025 * Math.sin(time * 1.8);
    iris.scale.set(s);
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(211);
  for (let i = 0; i < 8; i += 1) {
    const node = makeMote(i % 2 === 0 ? greenBright : violetBright, 2.1 + rnd() * 2, 0.8, i % 3 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 150 + rnd() * 480,
      y0: 560 + rnd() * 86,
      dx: (rnd() - 0.5) * 70,
      dy: -(100 + rnd() * 70),
      life: 3.6 + rnd() * 2.4,
      phase: spreadPhase(i, 8),
      alpha: 0.78,
      spin: 0.5,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 17. deck 尖塔牌组：左侧高耸尖塔与发光窗，塔前扇形手牌与环绕旋绕的小卡牌。
function buildDeckScene(ctx: SceneBuildArgs): BuiltScene {
  const backdrop = new Container();
  const emblem = new Container();
  const animators: Animator[] = [];
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const goldDim = COLORS.goldDim;
  const violet = COLORS.violet;
  const violetDeep = COLORS.violetDeep;
  const violetBright = mixColor(COLORS.violet, 0xffffff, 0.42);
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const teal = COLORS.teal;
  const ice = COLORS.ice;
  const bone = COLORS.bone;
  const baseTint = mixColor(COLORS.blue, COLORS.violetDeep, 0.45);
  const spireX = 360;
  const orbitItems: Array<{ node: Container; phase: number; rx: number; ry: number; tilt: number; speed: number; front: boolean }> = [];

  // 背景：深蓝紫夜空、星点、月亮光环、云层与远处屋顶剪影
  backdrop.addChild(createBackdropBase(baseTint, 0.3));
  const dust = new Graphics();
  addStarDust(dust, 96, bone, 0.12, 223, 0, 40, W, H - 100, 1.8);
  addStarDust(dust, 28, goldBright, 0.14, 227, 0, 40, W, 540, 2.5);
  backdrop.addChild(dust);
  addTextShade(backdrop, 'right');
  const moonGlow = makeGlow(170, 170, mixColor(COLORS.violet, COLORS.ice, 0.45), 0.24, 5);
  moonGlow.position.set(spireX, 262);
  backdrop.addChild(moonGlow);
  const moon = new Graphics();
  moon.circle(spireX, 262, 120).fill({ color: mixColor(bone, violet, 0.36), alpha: 0.2 });
  moon.circle(spireX, 262, 120).stroke({ width: 2, color: bone, alpha: 0.24 });
  moon.circle(spireX, 262, 144).stroke({ width: 1.2, color: violetBright, alpha: 0.22 });
  moon.circle(spireX, 262, 160).stroke({ width: 1, color: ice, alpha: 0.12 });
  moon.ellipse(spireX - 36, 234, 26, 36).fill({ color: violetDeep, alpha: 0.12 });
  moon.ellipse(spireX + 30, 286, 20, 28).fill({ color: violetDeep, alpha: 0.1 });
  backdrop.addChild(moon);
  const rays = new Graphics();
  rays.poly(flatten([[spireX, 150], [80, 0], [220, 0]])).fill({ color: gold, alpha: 0.04 });
  rays.poly(flatten([[spireX, 150], [500, 0], [650, 0]])).fill({ color: violetBright, alpha: 0.035 });
  backdrop.addChild(rays);
  const constel = new Graphics();
  const stars: Pt[] = [[86, 122], [168, 170], [252, 132], [330, 106], [432, 166], [512, 112]];
  for (let i = 0; i < stars.length - 1; i += 1) {
    constel.moveTo(stars[i][0], stars[i][1]).lineTo(stars[i + 1][0], stars[i + 1][1]).stroke({ width: 1.2, color: i % 2 === 0 ? gold : ice, alpha: 0.16 });
  }
  for (const [sx, sy] of stars) {
    constel.circle(sx, sy, 2.6).fill({ color: goldBright, alpha: 0.65 });
    constel.circle(sx, sy, 7).stroke({ width: 1, color: gold, alpha: 0.2 });
  }
  backdrop.addChild(constel);
  const clouds = new Graphics();
  clouds.ellipse(220, 690, 250, 46).fill({ color: mixColor(COLORS.void, violet, 0.4), alpha: 0.3 });
  clouds.ellipse(540, 700, 220, 42).fill({ color: mixColor(COLORS.void, COLORS.blue, 0.36), alpha: 0.26 });
  clouds.ellipse(430, 656, 150, 28).fill({ color: mixColor(COLORS.void, ice, 0.24), alpha: 0.18 });
  backdrop.addChild(clouds);
  const skyline = new Graphics();
  skyline.poly(flatten([[0, 810], [0, 716], [54, 716], [54, 690], [76, 676], [98, 690], [98, 726], [148, 726], [148, 704], [176, 680], [204, 704], [204, 736], [268, 736], [268, 712], [300, 688], [332, 712], [332, 744], [430, 744], [430, 722], [472, 696], [514, 722], [514, 750], [610, 750], [610, 726], [652, 704], [694, 726], [694, 760], [760, 760], [760, 810]])).fill({ color: mixColor(COLORS.void, violetDeep, 0.36), alpha: 0.88 });
  for (const [wx, wy] of [[58, 704], [164, 708], [286, 720], [452, 718], [636, 724]] as Pt[]) {
    skyline.roundRect(wx, wy, 5, 8, 1).fill({ color: emberBright, alpha: 0.45 });
  }
  backdrop.addChild(skyline);

  // 徽记：星辉、环绕小卡、尖塔、发光窗与扇形手牌
  const glow = makeGlow(250, 320, mixColor(violet, gold, 0.36), 0.4, 5);
  glow.position.set(spireX, 392);
  emblem.addChild(glow);
  animators.push(pulseNode(glow, 1, 0.045, 1.05));

  const makeMiniCard = (accent: number, bright: number, variant: number): Container => {
    const c = new Container();
    const g = new Graphics();
    const deep = mixColor(violetDeep, COLORS.void, 0.34);
    g.roundRect(-17, -24, 34, 48, 5).fill(deep);
    g.roundRect(-17, -24, 34, 48, 5).stroke({ width: 2.2, color: accent, alpha: 0.9 });
    g.roundRect(-12, -19, 24, 38, 3).stroke({ width: 1, color: bright, alpha: 0.42 });
    if (variant % 2 === 0) {
      g.poly(flatten(starPoints(0, 0, 11, 4, 4))).fill(bright);
      g.circle(0, 0, 3).fill(deep);
    } else {
      g.poly([0, -11, 8, 0, 0, 11, -8, 0]).fill({ color: accent, alpha: 0.9 });
      g.poly([0, -6, 4.5, 0, 0, 6, -4.5, 0]).fill({ color: bright, alpha: 0.85 });
    }
    g.poly([-11, -18, -7, -18, -11, -14, -15, -14]).fill(accent);
    c.addChild(g);
    return c;
  };
  const orbitSpecs: Array<{ phase: number; rx: number; ry: number; tilt: number; speed: number; front: boolean; accent: number; bright: number; variant: number }> = [
    { phase: 0.3, rx: 206, ry: 195, tilt: -0.25, speed: -0.3, front: false, accent: gold, bright: goldBright, variant: 0 },
    { phase: 1.2, rx: 222, ry: 205, tilt: 0.15, speed: 0.27, front: false, accent: violetBright, bright: ice, variant: 1 },
    { phase: 2.1, rx: 198, ry: 214, tilt: -0.1, speed: -0.33, front: false, accent: teal, bright: ice, variant: 0 },
    { phase: 3.0, rx: 228, ry: 190, tilt: 0.32, speed: 0.29, front: false, accent: gold, bright: bone, variant: 1 },
    { phase: 3.9, rx: 210, ry: 200, tilt: -0.32, speed: -0.28, front: true, accent: teal, bright: ice, variant: 1 },
    { phase: 4.8, rx: 220, ry: 210, tilt: 0.2, speed: 0.31, front: true, accent: gold, bright: goldBright, variant: 0 },
    { phase: 5.6, rx: 200, ry: 190, tilt: -0.12, speed: -0.35, front: true, accent: violetBright, bright: ice, variant: 1 },
  ];
  orbitSpecs.forEach((spec) => {
    const node = makeMiniCard(spec.accent, spec.bright, spec.variant);
    if (!spec.front) emblem.addChild(node);
    orbitItems.push({ node, phase: spec.phase, rx: spec.rx, ry: spec.ry, tilt: spec.tilt, speed: spec.speed, front: spec.front });
  });
  animators.push((time) => {
    for (const item of orbitItems) {
      const a = time * item.speed + item.phase;
      const depth = (Math.sin(a) + 1) / 2;
      item.node.position.set(spireX + Math.cos(a) * item.rx, 420 + Math.sin(a) * item.ry);
      item.node.rotation = item.tilt + Math.sin(a) * 0.36;
      const s = 0.72 + 0.28 * depth;
      item.node.scale.set(s);
      item.node.alpha = 0.68 + 0.32 * depth;
    }
  });

  // 尖塔本体
  const shadow = new Graphics();
  shadow.ellipse(spireX, 712, 138, 23).fill({ color: 0x000000, alpha: 0.5 });
  emblem.addChild(shadow);
  const spire = new Graphics();
  const tiers: Array<{ y0: number; y1: number; w0: number; w1: number }> = [
    { y0: 704, y1: 642, w0: 122, w1: 110 },
    { y0: 642, y1: 580, w0: 104, w1: 92 },
    { y0: 580, y1: 524, w0: 86, w1: 74 },
    { y0: 524, y1: 472, w0: 68, w1: 56 },
    { y0: 472, y1: 424, w0: 50, w1: 38 },
    { y0: 424, y1: 382, w0: 34, w1: 24 },
  ];
  tiers.forEach((tier, index) => {
    const color = index % 2 === 0 ? mixColor(COLORS.panel, violetDeep, 0.34) : mixColor(COLORS.panel, COLORS.void, 0.3);
    const pts: Pt[] = [[spireX - tier.w0, tier.y0], [spireX - tier.w1, tier.y1], [spireX + tier.w1, tier.y1], [spireX + tier.w0, tier.y0]];
    spire.poly(flatten(pts)).fill(color);
    spire.poly(flatten(pts)).stroke({ width: 2, color: goldDim, alpha: 0.62, join: 'round' });
    // 受光侧高光
    spire.poly(flatten([[spireX - tier.w0, tier.y0], [spireX - tier.w1, tier.y1], [spireX - tier.w1 * 0.55, tier.y1], [spireX - tier.w0 * 0.55, tier.y0]])).fill({ color: violetBright, alpha: 0.13 });
    // 层檐
    spire.roundRect(spireX - tier.w1 - 7, tier.y1 - 4, (tier.w1 + 7) * 2, 8, 3).fill({ color: index % 2 === 0 ? goldDim : mixColor(goldDim, violet, 0.3), alpha: 0.82 });
    spire.roundRect(spireX - tier.w1 - 7, tier.y1 - 4, (tier.w1 + 7) * 2, 8, 3).stroke({ width: 1.4, color: gold, alpha: 0.55 });
  });
  // 底层台基与拱门
  spire.roundRect(spireX - 142, 704, 284, 14, 5).fill(mixColor(COLORS.void, COLORS.panelLift, 0.55));
  spire.roundRect(spireX - 142, 704, 284, 14, 5).stroke({ width: 1.8, color: gold, alpha: 0.55 });
  spire.roundRect(spireX - 118, 714, 236, 10, 4).fill(mixColor(COLORS.void, COLORS.panel, 0.5));
  spire.roundRect(spireX - 118, 714, 236, 10, 4).stroke({ width: 1.2, color: goldDim, alpha: 0.55 });
  spire.poly(flatten(archOutline(spireX, 704, 28, 58))).fill(mixColor(COLORS.void, COLORS.panel, 0.3));
  spire.poly(flatten(archOutline(spireX, 704, 28, 58))).stroke({ width: 2.4, color: gold, alpha: 0.78, join: 'round' });
  spire.ellipse(spireX, 680, 16, 25).fill({ color: ember, alpha: 0.5 });
  spire.ellipse(spireX, 688, 9, 14).fill({ color: goldBright, alpha: 0.6 });
  // 尖顶与檐口
  spire.poly([spireX - 31, 392, spireX, 150, spireX + 31, 392]).fill(mixColor(COLORS.panel, violetDeep, 0.28));
  spire.poly([spireX - 31, 392, spireX, 150, spireX + 31, 392]).stroke({ width: 2.2, color: gold, alpha: 0.7, join: 'round' });
  spire.moveTo(spireX, 164).lineTo(spireX, 388).stroke({ width: 1.8, color: gold, alpha: 0.35 });
  for (const [ry, half] of [[370, 23], [330, 18], [286, 12], [236, 6]] as Array<[number, number]>) {
    spire.moveTo(spireX - half, ry).lineTo(spireX + half, ry).stroke({ width: 1.6, color: goldDim, alpha: 0.45 });
  }
  spire.poly([spireX - 39, 394, spireX, 376, spireX + 39, 394, spireX + 32, 404, spireX - 32, 404]).fill(goldDim);
  spire.poly([spireX - 39, 394, spireX, 376, spireX + 39, 394, spireX + 32, 404, spireX - 32, 404]).stroke({ width: 1.4, color: gold, alpha: 0.7, join: 'round' });
  // 各层发光窗
  const windows: Array<[number, number, number, number]> = [
    [-42, 666, 10, 22], [0, 662, 13, 26], [42, 666, 10, 22],
    [-30, 602, 9, 18], [0, 598, 10, 20], [30, 602, 9, 18],
    [-22, 546, 8, 15], [22, 546, 8, 15],
    [-13, 492, 7, 13], [13, 492, 7, 13],
    [-7, 440, 6, 11], [7, 440, 6, 11],
    [0, 398, 8, 13],
  ];
  for (const [wx, wy, ww, wh] of windows) {
    const cx = spireX + wx;
    spire.ellipse(cx, wy + wh / 2, ww + 7, wh / 2 + 9).fill({ color: ember, alpha: 0.12 });
    spire.roundRect(cx - ww / 2, wy, ww, wh, ww / 2).fill({ color: ember, alpha: 0.78 });
    spire.roundRect(cx - ww / 2 + 1.6, wy + 2, ww - 3.2, wh - 4, ww / 2).fill({ color: goldBright, alpha: 0.85 });
  }
  emblem.addChild(spire);

  // 将塔前的小卡补到徽记上层
  for (const item of orbitItems) {
    if (item.front) emblem.addChild(item.node);
  }

  // 窗光呼吸与塔尖星芒
  const windowGlow = makeGlow(74, 118, ember, 0.34, 4);
  windowGlow.position.set(spireX, 592);
  emblem.addChild(windowGlow);
  animators.push((time) => {
    windowGlow.alpha = 0.7 + 0.24 * Math.sin(time * 1.6 + 0.3);
    windowGlow.scale.set(1 + 0.05 * Math.sin(time * 1.3), 1 + 0.03 * Math.sin(time * 1.1 + 0.6));
  });

  const tip = new Container();
  tip.position.set(spireX, 140);
  const tipGlow = makeGlow(42, 42, goldBright, 0.62, 4);
  tip.addChild(tipGlow);
  const tipG = new Graphics();
  tipG.poly(flatten(starPoints(0, 0, 26, 5, 4, Math.PI / 4))).fill({ color: bone, alpha: 0.65 });
  tipG.poly(flatten(starPoints(0, 0, 18, 5, 4, 0))).fill(goldBright);
  tipG.circle(0, 0, 5).fill({ color: 0xffffff, alpha: 0.9 });
  tip.addChild(tipG);
  emblem.addChild(tip);
  animators.push((time) => {
    tip.rotation = time * 0.28;
    const s = 1 + 0.08 * Math.sin(time * 1.8 + 0.4);
    tip.scale.set(s);
  });

  // 塔前扇形展开的五张手牌
  const makeDeckCard = (faceUp: boolean, accent: number, bright: number): Container => {
    const c = new Container();
    const w = 84;
    const h = 120;
    const g = new Graphics();
    const deep = mixColor(violetDeep, COLORS.void, 0.34);
    if (!faceUp) {
      g.roundRect(-w / 2, -h / 2, w, h, 8).fill(deep);
      g.roundRect(-w / 2, -h / 2, w, h, 8).stroke({ width: 2.8, color: gold, alpha: 0.9 });
      g.roundRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 5).stroke({ width: 1.2, color: goldBright, alpha: 0.42 });
      g.circle(0, 0, 27).fill({ color: mixColor(COLORS.void, accent, 0.2), alpha: 0.7 });
      g.circle(0, 0, 27).stroke({ width: 1.6, color: accent, alpha: 0.75 });
      g.poly(flatten(starPoints(0, 0, 23, 8, 4))).fill(gold);
      g.poly(flatten(starPoints(0, 0, 11, 4, 4, Math.PI / 4))).fill({ color: bright, alpha: 0.85 });
      g.circle(0, 0, 4.5).fill(deep);
      for (const [dx, dy] of [[-26, -38], [26, -38], [-26, 38], [26, 38]] as Pt[]) {
        g.poly([dx, dy - 4, dx + 3.2, dy, dx, dy + 4, dx - 3.2, dy]).fill({ color: accent, alpha: 0.75 });
      }
      c.addChild(g);
      return c;
    }
    const parchment = mixColor(bone, 0xffffff, 0.18);
    g.roundRect(-w / 2, -h / 2, w, h, 8).fill(parchment);
    g.roundRect(-w / 2, -h / 2, w, h, 8).stroke({ width: 3, color: gold, alpha: 0.95 });
    g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5).stroke({ width: 1.2, color: accent, alpha: 0.72 });
    // 卡图区
    g.roundRect(-30, -43, 60, 62, 5).fill(deep);
    g.roundRect(-30, -43, 60, 62, 5).stroke({ width: 1.8, color: accent, alpha: 0.9 });
    g.ellipse(0, -12, 24, 26).fill({ color: accent, alpha: 0.14 });
    // 剑与星芒卡图
    g.poly([-3.2, -36, 3.2, -36, 2.6, 2, 0, 12, -2.6, 2]).fill(bright);
    g.poly([-3.2, -36, 0, -36, 0, 12, -2.6, 2]).fill({ color: 0xffffff, alpha: 0.5 });
    g.roundRect(-13, 0, 26, 5, 2).fill(gold);
    g.roundRect(-2, 5, 4, 10, 1.5).fill(goldDim);
    g.poly(flatten(starPoints(0, -22, 10, 3.2, 4))).fill(goldBright);
    g.circle(-3.5, -22, 1.8).fill({ color: 0xffffff, alpha: 0.85 });
    // 费用宝珠
    g.circle(-27, -45, 11.5).fill(accent);
    g.circle(-27, -45, 11.5).stroke({ width: 2, color: goldBright, alpha: 0.95 });
    g.poly([-27, -51, -21.5, -45, -27, -39, -32.5, -45]).fill({ color: COLORS.void, alpha: 0.72 });
    // 底部名牌
    g.roundRect(-23, 28, 46, 6, 2.5).fill(mixColor(COLORS.void, violetDeep, 0.25));
    g.roundRect(-14, 39, 28, 3.4, 1.7).fill({ color: accent, alpha: 0.85 });
    g.poly([30, 40, 35, 45, 30, 50, 25, 45]).fill(accent);
    g.poly([0, -50, 5, -44, 0, -38, -5, -44]).fill(accent);
    c.addChild(g);
    return c;
  };
  const fanSpecs: Array<{ dx: number; y: number; rot: number; faceUp: boolean; accent: number; bright: number }> = [
    { dx: -150, y: 646, rot: -0.55, faceUp: false, accent: violetBright, bright: ice },
    { dx: -76, y: 622, rot: -0.28, faceUp: true, accent: teal, bright: ice },
    { dx: 0, y: 606, rot: 0, faceUp: true, accent: emberBright, bright: goldBright },
    { dx: 76, y: 622, rot: 0.28, faceUp: true, accent: gold, bright: goldBright },
    { dx: 150, y: 646, rot: 0.55, faceUp: false, accent: violetBright, bright: ice },
  ];
  fanSpecs.forEach((spec, i) => {
    const card = makeDeckCard(spec.faceUp, spec.accent, spec.bright);
    const baseX = spireX + spec.dx;
    card.position.set(baseX, spec.y);
    card.rotation = spec.rot;
    emblem.addChild(card);
    animators.push((time) => {
      card.position.set(baseX, spec.y + Math.sin(time * 1.4 + i * 0.7) * 3.5);
      card.rotation = spec.rot + Math.sin(time * 1.1 + i * 0.5) * 0.025;
    });
  });

  const motes: DriftSpec[] = [];
  const rnd = seeded(229);
  for (let i = 0; i < 5; i += 1) {
    const node = makeMote(i % 2 === 0 ? goldBright : ice, 2 + rnd() * 1.8, 0.75, i % 2 === 0);
    emblem.addChild(node);
    motes.push({
      node,
      x0: 190 + rnd() * 330,
      y0: 300 + rnd() * 180,
      dx: (rnd() - 0.5) * 44,
      dy: -(70 + rnd() * 70),
      life: 4 + rnd() * 2.4,
      phase: spreadPhase(i, 5),
      alpha: 0.72,
      spin: 0.4,
    });
  }
  animators.push(driftAnim(motes));
  return { backdrop, emblem, animators };
}

// 按模板编号返回统一精修层的主色（沿用各场景主题色，构建时读取当前主题值以免固化）。
function sceneAccentFor(templateId: string): number {
  switch (templateId) {
    case 'standard':
    case 'siege':
    case 'escort':
      return COLORS.ember;
    case 'endless':
      return mixColor(COLORS.teal, COLORS.ice, 0.45);
    case 'horde':
      return COLORS.emberBright;
    case 'bossrush':
      return COLORS.crimson;
    case 'defense':
      return COLORS.teal;
    case 'survival':
      return COLORS.ice;
    case 'capture':
    case 'elitecarnival':
    case 'deck':
      return COLORS.violet;
    case 'cursetrial':
      return COLORS.green;
    default:
      return COLORS.gold;
  }
}

// 绘制细金线角花：双层直角线、内弧饰、菱形宝石与渐隐延伸线，sx/sy 控制朝向。
function drawCornerFlourish(g: Graphics, x: number, y: number, sx: number, sy: number, gold: number, goldBright: number, accent: number): void {
  // 外层直角主线与内层细线
  g.moveTo(x + sx * 3, y + sy * 42).lineTo(x + sx * 3, y + sy * 3).lineTo(x + sx * 42, y + sy * 3)
    .stroke({ width: 1.6, color: gold, alpha: 0.58, cap: 'round', join: 'round' });
  g.moveTo(x + sx * 9, y + sy * 36).lineTo(x + sx * 9, y + sy * 9).lineTo(x + sx * 36, y + sy * 9)
    .stroke({ width: 1, color: goldBright, alpha: 0.3, cap: 'round', join: 'round' });
  // 内弧饰：两道向角落收拢的贝塞尔弧
  tracePolyline(g, quadPoints([x + sx * 9, y + sy * 34], [x + sx * 9, y + sy * 9], [x + sx * 34, y + sy * 9], 10));
  g.stroke({ width: 1.2, color: goldBright, alpha: 0.42, cap: 'round' });
  tracePolyline(g, quadPoints([x + sx * 9, y + sy * 24], [x + sx * 13, y + sy * 13], [x + sx * 24, y + sy * 9], 8));
  g.stroke({ width: 1, color: gold, alpha: 0.32, cap: 'round' });
  // 菱形宝石与柔光
  const gx = x + sx * 21;
  const gy = y + sy * 21;
  g.circle(gx, gy, 10).fill({ color: accent, alpha: 0.16 });
  g.poly([gx, gy - 6, gx + 4, gy, gx, gy + 6, gx - 4, gy]).fill({ color: accent, alpha: 0.95 });
  g.poly([gx, gy - 6, gx + 4, gy, gx, gy + 6, gx - 4, gy]).stroke({ width: 1, color: goldBright, alpha: 0.8, join: 'round' });
  g.circle(gx - 1.1, gy - 1.4, 1.3).fill({ color: 0xffffff, alpha: 0.82 });
  // 沿画框方向渐隐的延伸线与末端小珠
  const stretches: Array<[number, number, number]> = [[48, 56, 0.34], [58, 65, 0.2], [67, 72, 0.1]];
  for (const [start, end, alpha] of stretches) {
    g.moveTo(x + sx * start, y + sy * 3).lineTo(x + sx * end, y + sy * 3).stroke({ width: 1.2, color: gold, alpha, cap: 'round' });
    g.moveTo(x + sx * 3, y + sy * start).lineTo(x + sx * 3, y + sy * end).stroke({ width: 1.2, color: gold, alpha, cap: 'round' });
  }
  g.circle(x + sx * 75, y + sy * 3, 1.8).fill({ color: goldBright, alpha: 0.55 });
  g.circle(x + sx * 3, y + sy * 75, 1.8).fill({ color: goldBright, alpha: 0.55 });
}

// 为所有模板叠加统一精修层：暗角、顶底微光带、细金线边框与角花、顶部纹章及漂浮余烬，置于背景最上层且不拦截事件。
function addScenePolish(backdrop: Container, templateId: string, animators: Animator[]): void {
  const accent = sceneAccentFor(templateId);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const layer = new Container();
  layer.eventMode = 'none';
  const frame = new Graphics();

  // 1) 四周暗角：径向渐变压暗边缘，让视线收束到画面中央
  frame.rect(0, 0, W, H).fill(makeRadialFill([
    [0, 0x000000, 0],
    [0.52, 0x000000, 0.06],
    [0.82, 0x000000, 0.26],
    [1, 0x000000, 0.54],
  ], 0.74, 128));
  // 2) 顶部天光与底部压暗：顶部落下一层模板色微光，底部收暗托住页脚
  frame.rect(0, 0, W, 132).fill(makeVerticalFill([
    [0, accent, 0.16],
    [0.45, accent, 0.055],
    [1, accent, 0],
  ], 64));
  frame.rect(0, H - 150, W, 150).fill(makeVerticalFill([
    [0, 0x000000, 0],
    [0.55, 0x000000, 0.22],
    [1, 0x000000, 0.62],
  ], 64));
  frame.ellipse(W / 2, 0, 460, 96).fill(makeRadialFill([
    [0, accent, 0.22],
    [0.6, accent, 0.08],
    [1, accent, 0],
  ], 0.5, 64));
  // 3) 细金线边框：外框、内框与顶部横向渐隐发丝线
  frame.roundRect(16, 16, W - 32, H - 32, 20).stroke({ width: 1.4, color: gold, alpha: 0.24 });
  frame.roundRect(23, 23, W - 46, H - 46, 15).stroke({ width: 1, color: goldBright, alpha: 0.09 });
  frame.rect(120, 17, W - 240, 1.4).fill(makeHorizontalFill([
    [0, goldBright, 0],
    [0.18, gold, 0.36],
    [0.5, goldBright, 0.55],
    [0.82, gold, 0.36],
    [1, goldBright, 0],
  ], 128));
  // 4) 四角角花
  drawCornerFlourish(frame, 16, 16, 1, 1, gold, goldBright, accent);
  drawCornerFlourish(frame, W - 16, 16, -1, 1, gold, goldBright, accent);
  drawCornerFlourish(frame, 16, H - 16, 1, -1, gold, goldBright, accent);
  drawCornerFlourish(frame, W - 16, H - 16, -1, -1, gold, goldBright, accent);
  // 5) 顶部居中小纹章与两侧中点菱形
  const midX = W / 2;
  frame.circle(midX, 16, 16).fill({ color: accent, alpha: 0.14 });
  frame.poly([midX, 8, midX + 7, 16, midX, 24, midX - 7, 16]).fill({ color: gold, alpha: 0.85 });
  frame.poly([midX, 11.5, midX + 3.4, 16, midX, 20.5, midX - 3.4, 16]).fill({ color: goldBright, alpha: 0.95 });
  frame.moveTo(midX - 84, 16).lineTo(midX - 26, 16).stroke({ width: 1.2, color: gold, alpha: 0.42, cap: 'round' });
  frame.moveTo(midX + 26, 16).lineTo(midX + 84, 16).stroke({ width: 1.2, color: gold, alpha: 0.42, cap: 'round' });
  frame.circle(midX - 90, 16, 1.8).fill({ color: goldBright, alpha: 0.55 });
  frame.circle(midX + 90, 16, 1.8).fill({ color: goldBright, alpha: 0.55 });
  for (const sx of [16, W - 16]) {
    frame.circle(sx, H / 2, 12).fill({ color: accent, alpha: 0.14 });
    frame.poly([sx, H / 2 - 7, sx + 5, H / 2, sx, H / 2 + 7, sx - 5, H / 2]).fill({ color: gold, alpha: 0.78 });
    frame.poly([sx, H / 2 - 3.4, sx + 2.4, H / 2, sx, H / 2 + 3.4, sx - 2.4, H / 2]).fill({ color: goldBright, alpha: 0.9 });
  }
  layer.addChild(frame);

  // 6) 漂浮余烬：按模板编号播种的固定位置微粒，time=0 时按相位可见，沿缓弧上浮
  const specs: DriftSpec[] = [];
  let seed = 7411;
  for (let i = 0; i < templateId.length; i += 1) seed = (seed * 31 + templateId.charCodeAt(i)) >>> 0;
  const rnd = seeded(seed);
  for (let i = 0; i < 14; i += 1) {
    const tint = i % 4 === 0 ? goldBright : i % 4 === 1 ? accent : i % 4 === 2 ? mixColor(accent, 0xffffff, 0.45) : gold;
    const node = makeMote(tint, 1.5 + rnd() * 1.5, 0.85, i % 5 === 0);
    layer.addChild(node);
    const x = 46 + rnd() * (W - 92);
    const y = 40 + rnd() * (H - 80);
    const dx = (rnd() - 0.5) * 76;
    const dy = -(40 + rnd() * 96);
    specs.push({
      node,
      x0: x - dx * 0.5,
      y0: y - dy * 0.5,
      dx,
      dy,
      life: 6 + rnd() * 5,
      phase: spreadPhase(i, 14, 0.14, 0.72),
      alpha: 0.4 + rnd() * 0.22,
      spin: (rnd() - 0.5) * 0.9,
    });
  }
  backdrop.addChild(layer);
  animators.push(driftAnim(specs));
}

const SCENE_BUILDERS: Record<string, (ctx: SceneBuildArgs) => BuiltScene> = {
  standard: buildStandardScene,
  endless: buildEndlessScene,
  horde: buildHordeScene,
  bossrush: buildBossrushScene,
  defense: buildDefenseScene,
  siege: buildSiegeScene,
  survival: buildSurvivalScene,
  bounty: buildBountyScene,
  escort: buildEscortScene,
  capture: buildCaptureScene,
  gate: buildGateScene,
  challenge: buildChallengeScene,
  twinboss: buildTwinbossScene,
  elitecarnival: buildEliteCarnivalScene,
  cursetrial: buildCursetrialScene,
  gamble: buildGambleScene,
  deck: buildDeckScene,
};

/** 构建标题页场景：返回排版表、背景容器、徽记容器与逐帧更新函数。 */
export function buildTitleScene(options: TitleSceneOptions): TitleScene {
  const templateId = resolveTitleTemplateId(options.config);
  const builder = SCENE_BUILDERS[templateId] ?? buildStandardScene;
  const built = builder({
    config: options.config,
    width: options.width,
    height: options.height,
    reducedMotion: options.reducedMotion,
  });
  // 所有模板统一叠加精修层（暗角、细金线边框与角花、漂浮余烬），再统一应用 time=0 静帧状态。
  addScenePolish(built.backdrop, templateId, built.animators);
  built.backdrop.eventMode = 'none';
  built.emblem.eventMode = 'none';
  // 先应用 time=0 的帧状态，保证 reducedMotion 下不调用 update 也有完整画面。
  for (const animator of built.animators) animator(0, 0);
  return {
    templateId,
    layout: titleLayoutFor(templateId, options.buttons),
    backdrop: built.backdrop,
    emblem: built.emblem,
    update(time: number, dt: number): void {
      for (const animator of built.animators) animator(time, dt);
    },
  };
}
