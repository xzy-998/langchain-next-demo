import { Container, FillGradient, Graphics, Rectangle, Text, TextStyle } from 'pixi.js';
import type { TextStyleFontWeight } from 'pixi.js';
import { COLORS, FONT, mixColor } from './config.ts';

export type FontKey = keyof typeof FONT;

export interface TextOpts {
  size?: number;
  color?: number | string;
  font?: FontKey;
  weight?: TextStyleFontWeight;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  stroke?: number;
  strokeWidth?: number;
  shadow?: boolean;
  wrap?: number;
  lineHeight?: number;
  anchor?: number | [number, number];
}

// 将数字色值转换为 CSS 十六进制颜色字符串。
export function hex(color: number): string {
  return `#${(color >>> 0).toString(16).padStart(6, '0')}`;
}

// 创建统一样式的 Pixi 文本对象。
export function makeText(content: string, opts: TextOpts = {}): Text {
  const style: TextStyle = new TextStyle({
    fontFamily: FONT[opts.font ?? 'body'],
    fontSize: opts.size ?? 18,
    fill: typeof opts.color === 'number' ? hex(opts.color) : (opts.color ?? hex(COLORS.bone)),
    fontWeight: opts.weight ?? 'normal',
    align: opts.align ?? 'left',
    letterSpacing: opts.letterSpacing ?? 0,
    padding: 4,
    ...(opts.stroke !== undefined
      ? { stroke: { color: hex(opts.stroke), width: opts.strokeWidth ?? 4, join: 'round' as const } }
      : {}),
    ...(opts.shadow
      ? { dropShadow: { color: 0x000000, alpha: 0.72, blur: 6, distance: 2, angle: Math.PI / 2 } }
      : {}),
    ...(opts.wrap ? { wordWrap: true, wordWrapWidth: opts.wrap, breakWords: true } : {}),
    ...(opts.lineHeight ? { lineHeight: opts.lineHeight } : {}),
  });
  const text = new Text({ text: content, style });
  const anchor = opts.anchor ?? 0;
  if (typeof anchor === 'number') {
    text.anchor.set(anchor);
  } else {
    text.anchor.set(anchor[0], anchor[1]);
  }
  return text;
}

const fittedTextCache = new WeakMap<Text, { full: string; max: number }>();

// 仅在文本内容改变时写入，避免重复排版；传入 maxWidth 时按可用宽度自动截断并追加省略号。
export function setText(target: Text, value: string, maxWidth?: number): void {
  if (maxWidth === undefined || maxWidth <= 0) {
    fittedTextCache.delete(target);
    if (target.text !== value) target.text = value;
    return;
  }
  const cached = fittedTextCache.get(target);
  if (cached && cached.full === value && cached.max === maxWidth) return;
  fittedTextCache.set(target, { full: value, max: maxWidth });
  if (target.text !== value) target.text = value;
  if (target.width <= maxWidth) return;
  let trimmed = value;
  while (trimmed.length > 1 && target.width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
    target.text = `${trimmed}…`;
  }
}

// 按最大高度适配多行文本：先等比缩小字号与行高，仍超出时从尾部截断并补省略号，避免压住下方按钮与徽标。
export function fitTextHeight(target: Text, value: string, maxHeight: number, baseSize: number, baseLineHeight: number, minSize = 11): void {
  target.style.fontSize = baseSize;
  target.style.lineHeight = baseLineHeight;
  target.text = value;
  if (target.height <= maxHeight) return;
  // 按高度比例同步缩小字号与行高，并保留可读下限。
  const ratio = maxHeight / Math.max(1, target.height);
  const size = Math.max(minSize, Math.floor(baseSize * ratio));
  const lineHeight = Math.max(Math.round(size * 1.25), Math.floor(baseLineHeight * ratio));
  target.style.fontSize = size;
  target.style.lineHeight = lineHeight;
  if (target.height <= maxHeight) return;
  const chars = Array.from(value);
  while (chars.length > 1 && target.height > maxHeight) {
    chars.pop();
    target.text = `${chars.join('')}…`;
  }
}

// 生成切角八边形顶点序列，供面板与按钮复用同一套切角几何。
function chamferPoints(w: number, h: number, cut: number): number[] {
  return [cut, 0, w - cut, 0, w, cut, w, h - cut, w - cut, h, cut, h, 0, h - cut, 0, cut];
}

// 将切角矩形整体向内收缩指定像素，返回内描边与内高光边使用的八边形顶点。
function insetChamferPoints(w: number, h: number, cut: number, inset: number): number[] {
  const c = Math.max(1, cut - inset * 0.75);
  const x0 = inset;
  const y0 = inset;
  const x1 = w - inset;
  const y1 = h - inset;
  return [x0 + c, y0, x1 - c, y0, x1, y0 + c, x1, y1 - c, x1 - c, y1, x0 + c, y1, x0, y1 - c, x0, y0 + c];
}

// 全局渐变纹理缓存：同一配色只创建一张小尺寸渐变纹理，界面重绘或悬停切换时复用而不销毁，避免显存抖动与渲染绑定告警。
const fillGradientCache = new Map<string, FillGradient>();

// 线性渐变创建参数：只覆盖界面用到的字段，便于按配色缓存并复用纹理。
interface LinearGradientSpec {
  type: 'linear';
  start: { x: number; y: number };
  end: { x: number; y: number };
  colorStops: Array<{ offset: number; color: number }>;
  textureSpace: 'local';
  textureSize: number;
}

// 按缓存键返回可复用的线性渐变纹理；未命中时按给定参数创建并缓存。
function cachedLinearGradient(key: string, spec: LinearGradientSpec): FillGradient {
  const cached = fillGradientCache.get(key);
  if (cached) return cached;
  const gradient = new FillGradient(spec);
  fillGradientCache.set(key, gradient);
  return gradient;
}

// 绘制带切角的暗色面板：竖向渐变底板、细内高光边、顶部强调线与柔光扩散，并可附带清晰的内描边。
export function drawChamferPanel(
  g: Graphics,
  w: number,
  h: number,
  opts: {
    fill?: number;
    fillAlpha?: number;
    line?: number;
    lineAlpha?: number;
    cut?: number;
    accent?: number;
    accentAlpha?: number;
    innerLine?: boolean;
  } = {},
): void {
  const cut = opts.cut ?? 14;
  const fill = opts.fill ?? COLORS.panel;
  const fillAlpha = opts.fillAlpha ?? 0.92;
  const line = opts.line ?? COLORS.gold;
  const lineAlpha = opts.lineAlpha ?? 0.32;
  const points = chamferPoints(w, h, cut);
  // 竖向渐变：顶部略提亮、主体保持原色、底部压暗，浅色变化保持克制；按填充色复用缓存纹理。
  const gradient = cachedLinearGradient(`panel:${fill}`, {
    type: 'linear',
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
    colorStops: [
      { offset: 0, color: mixColor(fill, 0xffffff, 0.1) },
      { offset: 0.44, color: fill },
      { offset: 1, color: mixColor(fill, 0x000000, 0.24) },
    ],
    textureSpace: 'local',
    textureSize: 32,
  });
  g.poly(points).fill({ fill: gradient, alpha: fillAlpha });

  // 顶部薄高光带与底部轻压暗，用低透明度叠出玻璃面与厚度层次。
  if (h > cut * 2 + 10) {
    const glossH = Math.min(h * 0.46, cut + 14);
    g.poly([
      cut + 1.5, 1.5, w - cut - 1.5, 1.5, w - 1.5, cut + 1.5, w - 1.5, glossH,
      1.5, glossH, 1.5, cut + 1.5,
    ]).fill({ color: 0xffffff, alpha: 0.04 });
    const shadeY = Math.max(h * 0.62, h - cut - 14);
    g.poly([
      1.5, shadeY, w - 1.5, shadeY, w - 1.5, h - cut - 1.5, w - cut - 1.5, h - 1.5,
      cut + 1.5, h - 1.5, 1.5, h - cut - 1.5,
    ]).fill({ color: 0x000000, alpha: 0.16 });
  }

  // 细内高光边与上缘高光线。
  if (w > 10 && h > 10) {
    g.poly(insetChamferPoints(w, h, cut, 2.5)).stroke({
      width: 1,
      color: mixColor(line, 0xffffff, 0.38),
      alpha: 0.2,
    });
    g.moveTo(cut + 3, 2.5).lineTo(w - cut - 3, 2.5).stroke({ width: 1, color: 0xffffff, alpha: 0.12 });
  }
  g.poly(points).stroke({ width: 1.5, color: line, alpha: lineAlpha, join: 'miter' });

  if (opts.accent !== undefined) {
    const accentAlpha = opts.accentAlpha ?? 0.85;
    // 顶部强调线：先铺一层柔光扩散线，再叠主线与更亮的核心线。
    g.moveTo(cut + 4, 1.5).lineTo(w - cut - 4, 1.5).stroke({
      width: 5,
      color: opts.accent,
      alpha: accentAlpha * 0.14,
    });
    g.moveTo(cut + 4, 1).lineTo(w - cut - 4, 1).stroke({
      width: 2,
      color: opts.accent,
      alpha: accentAlpha,
    });
    g.moveTo(cut + 8, 1).lineTo(w - cut - 8, 1).stroke({
      width: 1,
      color: mixColor(opts.accent, 0xffffff, 0.55),
      alpha: accentAlpha * 0.65,
    });
  }
  if (opts.innerLine) {
    g.poly(insetChamferPoints(w, h, cut, 4)).stroke({ width: 1, color: line, alpha: 0.26 });
    // 内描边各切角处点缀小菱形，让内框更精致清晰。
    const inner = insetChamferPoints(w, h, cut, 4);
    for (let index = 0; index < inner.length; index += 2) {
      const px = inner[index];
      const py = inner[index + 1];
      g.poly([px, py - 2, px + 2, py, px, py + 2, px - 2, py]).fill({ color: line, alpha: 0.34 });
    }
  }
}

// 在面板四角绘制双线折角、斜切角饰与小菱形点缀。
export function drawCornerOrnaments(
  g: Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  alpha = 0.7,
  size = 14,
): void {
  const corners: Array<[number, number, number, number]> = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];
  const inset = Math.max(3, size * 0.28);
  const diamondR = Math.max(2, size * 0.16);
  for (const [cx, cy, sx, sy] of corners) {
    // 外层折角主线。
    g.moveTo(cx + sx * size, cy).lineTo(cx, cy).lineTo(cx, cy + sy * size).stroke({
      width: 2,
      color,
      alpha,
      cap: 'square',
    });
    // 斜切角饰：在折角外缘切出一小段 45° 斜线。
    g.moveTo(cx + sx * size * 0.42, cy).lineTo(cx, cy + sy * size * 0.42).stroke({
      width: 1.4,
      color,
      alpha: alpha * 0.8,
    });
    // 内层平行细折角，与外线形成双线层次。
    g.moveTo(cx + sx * (size - inset * 0.6), cy + sy * inset)
      .lineTo(cx + sx * inset, cy + sy * inset)
      .lineTo(cx + sx * inset, cy + sy * (size - inset * 0.6))
      .stroke({ width: 1, color, alpha: alpha * 0.5 });
    // 沿斜向点缀一枚小菱形。
    const dx = cx + sx * (inset + size * 0.3);
    const dy = cy + sy * (inset + size * 0.3);
    g.poly([dx, dy - diamondR, dx + diamondR, dy, dx, dy + diamondR, dx - diamondR, dy]).fill({
      color,
      alpha: Math.min(1, alpha * 1.15),
    });
  }
}

// 绘制水平分隔线：两端渐隐分段、中心菱形外的细菱形环与短刻线装饰。
export function drawDivider(g: Graphics, cx: number, y: number, width: number, color: number, alpha = 0.55): void {
  const half = width / 2;
  const innerGap = 14;
  const span = half - innerGap;
  if (span > 4) {
    // 每侧拆成三段，越靠外越淡，形成由中心向两端渐隐的线。
    const cuts = [0, span * 0.42, span * 0.74, span];
    const alphas = [alpha, alpha * 0.6, alpha * 0.3];
    const gap = Math.min(5, span * 0.08);
    for (let side = -1; side <= 1; side += 2) {
      for (let index = 0; index < 3; index += 1) {
        const start = innerGap + cuts[index] + (index === 0 ? 0 : gap * 0.5);
        const end = innerGap + cuts[index + 1] - (index === 2 ? 0 : gap * 0.5);
        if (end <= start) continue;
        g.moveTo(cx + side * start, y).lineTo(cx + side * end, y).stroke({ width: 1.1, color, alpha: alphas[index] });
      }
    }
  }
  // 中心菱形外的细菱形环与两侧短刻线。
  g.poly([cx, y - 7.5, cx + 7.5, y, cx, y + 7.5, cx - 7.5, y]).stroke({ width: 1, color, alpha: alpha * 0.55 });
  g.moveTo(cx - 11, y - 3).lineTo(cx - 11, y + 3).stroke({ width: 1, color, alpha: Math.min(1, alpha * 1.05) });
  g.moveTo(cx + 11, y - 3).lineTo(cx + 11, y + 3).stroke({ width: 1, color, alpha: Math.min(1, alpha * 1.05) });
  // 中心主菱形与内部高光核心。
  g.poly([cx, y - 4, cx + 5, y, cx, y + 4, cx - 5, y]).fill({ color, alpha: Math.min(1, alpha + 0.2) });
  g.poly([cx, y - 1.6, cx + 2, y, cx, y + 1.6, cx - 2, y]).fill({
    color: mixColor(color, 0xffffff, 0.65),
    alpha: Math.min(1, alpha + 0.25),
  });
}

// 创建带稀有度或主题色的菱形印章图标：外轮廓细环、渐变填充、内层高光与双层菱形线。
export function makeGlyphSeal(
  glyph: string,
  color: number,
  size: number,
  options: { filled?: boolean; textColor?: number; dim?: boolean } = {},
): Container {
  const root = new Container();
  const g = new Graphics();
  const r = size / 2;
  const dim = Boolean(options.dim);
  const filled = Boolean(options.filled);
  // 印章底色使用对角向渐变：filled 时由亮色过渡到深色，未填充时保持深曜石底并带一点主题色反光。
  const gradient = cachedLinearGradient(`seal:${filled ? 1 : 0}:${color}`, {
    type: 'linear',
    start: { x: 0.15, y: 0 },
    end: { x: 0.85, y: 1 },
    colorStops: [
      { offset: 0, color: filled ? mixColor(color, 0xffffff, 0.34) : mixColor(COLORS.ink, color, 0.16) },
      { offset: 0.5, color: filled ? color : COLORS.ink },
      { offset: 1, color: filled ? mixColor(color, 0x000000, 0.28) : mixColor(COLORS.ink, 0x000000, 0.42) },
    ],
    textureSpace: 'local',
    textureSize: 32,
  });
  // 菱形主体与贴合外轮廓的极细圆环。
  g.poly([0, -r, r, 0, 0, r, -r, 0]).fill({ fill: gradient, alpha: filled ? 0.94 : 0.95 });
  if (r > 2) {
    g.circle(0, 0, r - 0.75).stroke({ width: 1, color, alpha: dim ? 0.28 : 0.5 });
  }
  // 外圈描边与左上缘高光线。
  g.poly([0, -r + 2, r - 2, 0, 0, r - 2, -r + 2, 0]).stroke({
    width: 1.5,
    color: filled ? mixColor(color, 0xffffff, 0.3) : color,
    alpha: dim ? 0.45 : 0.95,
  });
  g.moveTo(-r + 3.5, -1.5).lineTo(-1.5, -r + 3.5).stroke({ width: 1.2, color: 0xffffff, alpha: dim ? 0.12 : 0.34 });
  // 内层双层菱形线与四角小刻点。
  const innerR = r * 0.62;
  const innerR2 = r * 0.46;
  g.poly([0, -innerR, innerR, 0, 0, innerR, -innerR, 0]).stroke({ width: 1, color, alpha: dim ? 0.22 : 0.42 });
  g.poly([0, -innerR2, innerR2, 0, 0, innerR2, -innerR2, 0]).stroke({ width: 1, color, alpha: dim ? 0.12 : 0.22 });
  const stud = Math.max(1, size * 0.022);
  const studDist = Math.max(0, r - 4.5);
  const studs: Array<[number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const [sx, sy] of studs) {
    g.circle(sx * studDist, sy * studDist, stud).fill({ color: mixColor(color, 0xffffff, 0.4), alpha: dim ? 0.35 : 0.8 });
  }
  root.addChild(g);
  const label = makeText(glyph, {
    size: Math.round(size * 0.4),
    font: 'display',
    color: options.textColor ?? (options.filled ? COLORS.ink : color),
    weight: 'bold',
    anchor: 0.5,
  });
  label.position.set(0, 1);
  root.addChild(label);
  if (options.dim) root.alpha = 0.55;
  return root;
}

// 创建键帽样式的小标签：渐变键面、底部厚度阴影与顶部高光，整体尺寸保持居中。
export function makeKeyCap(label: string, options: { size?: 'sm' | 'md' } = {}): Container {
  const root = new Container();
  const large = options.size !== 'sm';
  const fontSize = large ? 14 : 12;
  const height = large ? 28 : 24;
  const text = makeText(label, {
    size: fontSize,
    font: 'body',
    weight: 'bold',
    color: COLORS.bone,
    anchor: 0.5,
  });
  const width = Math.max(height, Math.ceil(text.width) + 18);
  const radius = 5;
  const depth = 2.5;
  const faceH = height - depth;
  const g = new Graphics();
  // 底层厚度阴影：向下错开形成键帽的立体厚度。
  g.roundRect(-width / 2, -height / 2 + depth, width, faceH, radius).fill({ color: 0x05080f, alpha: 0.95 });
  g.roundRect(-width / 2, -height / 2 + depth, width, faceH, radius).stroke({ width: 1, color: COLORS.goldDim, alpha: 0.4 });
  // 键面竖向渐变与描边。
  const gradient = cachedLinearGradient('keycap:face', {
    type: 'linear',
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
    colorStops: [
      { offset: 0, color: 0x2b3754 },
      { offset: 0.5, color: 0x18223a },
      { offset: 1, color: 0x0f1729 },
    ],
    textureSpace: 'local',
    textureSize: 16,
  });
  g.roundRect(-width / 2, -height / 2, width, faceH, radius).fill(gradient);
  g.roundRect(-width / 2, -height / 2, width, faceH, radius).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.5 });
  // 顶部高光带与上下两条细线，强化键面光泽与底缘层次。
  g.roundRect(-width / 2 + 2, -height / 2 + 1.5, width - 4, Math.max(3, faceH * 0.36), radius - 2).fill({
    color: 0xffffff,
    alpha: 0.07,
  });
  g.moveTo(-width / 2 + 6, -height / 2 + 2.2).lineTo(width / 2 - 6, -height / 2 + 2.2).stroke({
    width: 1,
    color: 0xffffff,
    alpha: 0.22,
  });
  g.moveTo(-width / 2 + 5, height / 2 - depth - 2.4).lineTo(width / 2 - 5, height / 2 - depth - 2.4).stroke({
    width: 1.2,
    color: COLORS.gold,
    alpha: 0.2,
  });
  root.addChild(g, text);
  text.position.set(0, -depth / 2);
  return root;
}

// 创建快捷键加说明文字的组合，用于标题页与帮助提示。
export function makeKeyHint(key: string, label: string, color = COLORS.muted): Container {
  const root = new Container();
  const cap = makeKeyCap(key, { size: 'sm' });
  root.addChild(cap);
  const text = makeText(label, { size: 14, color, anchor: [0, 0.5] });
  text.position.set(cap.width / 2 + 7, 0);
  root.addChild(text);
  return root;
}

export interface ButtonOptions {
  label: string;
  width: number;
  height: number;
  onClick: () => void;
  primary?: boolean;
  fontSize?: number;
  subLabel?: string;
  danger?: boolean;
}

export interface UiButton {
  view: Container;
  setLabel: (label: string) => void;
  setSubLabel: (label: string) => void;
  setEnabled: (enabled: boolean) => void;
}

// 创建可点击按钮，支持主按钮、次按钮、危险按钮、悬停高亮与禁用状态。
export function makeButton(opts: ButtonOptions): UiButton {
  const root = new Container();
  root.eventMode = 'static';
  // 显式命中区域，避免周围装饰元素的包围盒覆盖按钮时拦截点击。
  root.hitArea = new Rectangle(0, 0, opts.width, opts.height);
  root.cursor = 'pointer';
  const { width, height } = opts;
  const cut = Math.min(14, height * 0.28);
  const points = chamferPoints(width, height, cut);
  // 底部投影轮廓：将按钮形状沿 y 轴下移形成底板厚度。
  const shadowPoints: number[] = [];
  for (let index = 0; index < points.length; index += 2) {
    shadowPoints.push(points[index], points[index + 1] + 2.4);
  }
  const bg = new Graphics();
  const glow = new Graphics();
  glow.blendMode = 'add';
  const primary = Boolean(opts.primary);
  const danger = Boolean(opts.danger);
  const labelColor = primary ? '#1b1207' : hex(danger ? 0xffb4aa : COLORS.goldBright);
  const label = makeText(opts.label, {
    size: opts.fontSize ?? 20,
    font: 'body',
    weight: 'bold',
    color: labelColor,
    anchor: 0.5,
    letterSpacing: 2,
  });
  root.addChild(bg, glow, label);

  let sub: Container | null = null;
  let subText = opts.subLabel ?? '';
  // 根据主标签与副键帽宽度重新居中排布按钮内容。
  const layout = (): void => {
    if (sub) {
      root.removeChild(sub);
      sub.destroy({ children: true });
      sub = null;
    }
    if (!subText.trim()) {
      label.anchor.set(0.5);
      label.position.set(width / 2, height / 2);
      return;
    }
    const cap = makeKeyCap(subText, { size: 'sm' });
    const gap = 12;
    const total = label.width + gap + cap.width;
    const startX = (width - total) / 2;
    label.anchor.set(0, 0.5);
    label.position.set(startX, height / 2);
    cap.position.set(startX + label.width + gap + cap.width / 2, height / 2);
    cap.alpha = opts.primary ? 0.85 : 0.7;
    sub = cap;
    root.addChild(cap);
  };
  layout();

  let enabled = true;
  let hovered = false;

  // 根据悬停与禁用状态重绘按钮底板：渐变底色、高光带、内描边、底部投影与悬停柔光。
  const redraw = (): void => {
    bg.clear();
    glow.clear();
    const stops: Array<{ offset: number; color: number }> = !enabled
      ? [
          { offset: 0, color: 0x2b3448 },
          { offset: 0.55, color: 0x232b3e },
          { offset: 1, color: 0x171d2c },
        ]
      : primary
        ? danger
          ? [
              { offset: 0, color: hovered ? 0xffd8cf : 0xffb0a2 },
              { offset: 0.55, color: 0xff6b5e },
              { offset: 1, color: hovered ? 0xd24a40 : 0xc83c33 },
            ]
          : [
              { offset: 0, color: hovered ? 0xfff5dc : 0xffe3ab },
              { offset: 0.55, color: COLORS.gold },
              { offset: 1, color: hovered ? 0xd8923c : 0xc78334 },
            ]
        : danger
          ? [
              { offset: 0, color: hovered ? 0x5a2428 : 0x4a1d20 },
              { offset: 0.55, color: 0x3a1719 },
              { offset: 1, color: hovered ? 0x301114 : 0x260d10 },
            ]
          : [
              { offset: 0, color: hovered ? 0x2c3d63 : 0x1c2740 },
              { offset: 0.55, color: hovered ? 0x1c2946 : 0x141c30 },
              { offset: 1, color: hovered ? 0x141d34 : 0x0f1626 },
            ];
    const gradientKey = `button:${stops.map((stop) => `${stop.offset}-${stop.color}`).join('|')}`;
    const gradient = cachedLinearGradient(gradientKey, {
      type: 'linear',
      start: { x: 0.5, y: 0 },
      end: { x: 0.5, y: 1 },
      colorStops: stops,
      textureSpace: 'local',
      textureSize: 32,
    });
    // 底部投影与主底板渐变。
    bg.poly(shadowPoints).fill({ color: 0x02030a, alpha: enabled ? 0.42 : 0.26 });
    bg.poly(points).fill(gradient);
    // 顶部高光带与底部内压暗。
    if (height > cut * 2 + 10) {
      const bandY = Math.min(height * 0.5, cut + 10);
      bg.poly([
        cut + 1.5, 1.2, width - cut - 1.5, 1.2, width - 1.2, cut + 1.5, width - 1.2, bandY,
        1.2, bandY, 1.2, cut + 1.5,
      ]).fill({ color: 0xffffff, alpha: enabled ? (primary ? 0.16 : 0.08) : 0.05 });
      const shadeY = Math.max(height * 0.62, height - cut - 10);
      bg.poly([
        1.2, shadeY, width - 1.2, shadeY, width - 1.2, height - cut - 1.5, width - cut - 1.5, height - 1.5,
        cut + 1.5, height - 1.5, 1.2, height - cut - 1.5,
      ]).fill({ color: 0x000000, alpha: primary ? 0.16 : 0.22 });
    }
    // 内描边：主按钮偏暖白、次按钮偏冷光、危险按钮偏暖红。
    const innerColor = primary ? (danger ? 0xffe0d8 : 0xfff5dc) : danger ? 0xffb0a6 : 0x9fb4dc;
    if (height > cut * 2 + 8) {
      bg.poly(insetChamferPoints(width, height, cut, 3)).stroke({
        width: 1,
        color: innerColor,
        alpha: enabled ? (hovered ? 0.5 : 0.26) : 0.12,
      });
    }
    bg.poly(points).stroke({
      width: hovered && enabled ? 2.2 : 1.4,
      color: primary ? (danger ? 0xffc1b8 : 0xffe9bd) : danger ? 0xff7a6e : COLORS.gold,
      alpha: enabled ? (hovered ? 1 : 0.62) : 0.25,
    });
    if (hovered && enabled) {
      // 悬停时叠加两层加色柔光与一条内侧亮线，让按钮更通透。
      const glowColor = primary ? (danger ? 0xff9a8a : COLORS.emberBright) : danger ? 0xff7a6e : COLORS.gold;
      glow.poly(points).stroke({ width: 9, color: glowColor, alpha: 0.12 });
      glow.poly(points).stroke({ width: 5, color: glowColor, alpha: 0.26 });
      if (height > cut * 2 + 8) {
        glow.poly(insetChamferPoints(width, height, cut, 3)).stroke({ width: 1.2, color: 0xffffff, alpha: 0.22 });
      }
    }
    // 禁用态改用浅灰文字与较柔和的整体透明度，保证暗底上的可读性。
    label.style.fill = enabled ? labelColor : hex(0x9ea9bd);
    root.alpha = enabled ? 1 : 0.8;
    if (sub) sub.alpha = enabled ? (primary ? 0.85 : 0.7) : 0.55;
  };

  root.on('pointerover', () => {
    hovered = true;
    redraw();
  });
  root.on('pointerout', () => {
    hovered = false;
    root.scale.set(1);
    redraw();
  });
  root.on('pointerdown', (event) => {
    event.stopPropagation();
    if (enabled) root.scale.set(0.975);
  });
  root.on('pointerup', () => {
    root.scale.set(1);
  });
  root.on('pointerupoutside', () => {
    root.scale.set(1);
  });
  root.on('pointertap', (event) => {
    event.stopPropagation();
    if (enabled) opts.onClick();
  });
  redraw();
  return {
    view: root,
    setLabel(next: string) {
      setText(label, next);
      layout();
      redraw();
    },
    setSubLabel(next: string) {
      subText = next;
      layout();
      redraw();
    },
    setEnabled(next: boolean) {
      enabled = next;
      root.cursor = next ? 'pointer' : 'default';
      redraw();
    },
  };
}
